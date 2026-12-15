"""Prelude · Gabriel Spacki · independent SQLite reconstruction.

Run with python3 claim_test.py. All records are fictional. This isolates
transaction semantics. It does not exercise the private service, HTTP
cookies, storage relocation or the production database engine.
"""
import hashlib
import sqlite3
import tempfile
import threading
import unittest
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from pathlib import Path


def digest(value):
    return hashlib.sha256(value.encode()).digest()


class ClaimTest(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.path = Path(directory.name) / "example.db"
        with closing(sqlite3.connect(self.path)) as db, db:
            db.executescript("""
                CREATE TABLE account (id TEXT PRIMARY KEY);
                CREATE TABLE analysis (
                    token_digest BLOB UNIQUE, expires INTEGER,
                    owner TEXT REFERENCES account(id)
                );
            """)
            db.execute("INSERT INTO analysis VALUES (?, 100, NULL)",
                       (digest("fictional-token"),))

    def claim(self, account, token="fictional-token", now=99, fail=False):
        with closing(sqlite3.connect(self.path, timeout=5)) as db:
            db.execute("PRAGMA foreign_keys = ON")
            with db:
                db.execute("BEGIN IMMEDIATE")
                db.execute("INSERT INTO account VALUES (?)", (account,))
                changed = db.execute("""
                    UPDATE analysis SET owner = ?
                    WHERE token_digest = ? AND owner IS NULL AND expires > ?
                """, (account, digest(token), now)).rowcount
                if changed != 1:
                    db.rollback()
                    return False
                if fail:
                    raise RuntimeError("simulated interruption")
                return True

    def state(self):
        with closing(sqlite3.connect(self.path)) as db:
            return db.execute("""
                SELECT owner, (SELECT count(*) FROM account) FROM analysis
            """).fetchone()

    def test_two_requests(self):
        gate = threading.Barrier(2, timeout=5)

        def submit(name):
            gate.wait()
            return self.claim(name)

        with ThreadPoolExecutor(2) as workers:
            results = list(workers.map(submit, ["A", "B"]))
        self.assertEqual(sum(results), 1)
        self.assertEqual(self.state(), ("A" if results[0] else "B", 1))

    def test_expiry_boundary(self):
        self.assertFalse(self.claim("A", now=100))
        self.assertEqual(self.state(), (None, 0))

    def test_wrong_token(self):
        self.assertFalse(self.claim("A", token="other"))
        self.assertEqual(self.state(), (None, 0))

    def test_rollback_then_retry(self):
        with self.assertRaises(RuntimeError):
            self.claim("A", fail=True)
        self.assertEqual(self.state(), (None, 0))
        self.assertTrue(self.claim("B"))
        self.assertEqual(self.state(), ("B", 1))


if __name__ == "__main__":
    unittest.main(verbosity=2)
