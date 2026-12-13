// Start: synthetic contact list, deterministic checks, plate geometry, ledger, reading.
// DEMONSTRATION data, independently invented. Nothing here is from a real product or person.
// Everything the work panel and the result show is computed here, from the cells below. No typed counts.

export const HEADERS = ['Name', 'Email', 'Phone', 'City', 'Birthday', 'Group'];
export const FIELDS = ['name', 'email', 'phone', 'city', 'birthday', 'group'];
export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
export const G_CITY = 3, G_BDAY = 4;

// Sheet rows 2..10 (row 1 is the header). null = empty cell. Birthdays are typed day/month exactly as they appear.
export const ROWS = Object.freeze([
  ['Marina Duarte', 'marina@studio.com', '+55 11 91234-5678', 'São Paulo', '03/04', 'Work'],
  ['Caio Mendes', 'caio.m@mail.com', '+55 11 98765-4321', null, '25/12', 'Friend'],
  ['Lia Ferraz', 'lia@ferraz.net', '+55 11 99876-1234', null, '14/07', 'Family'],
  ['Beto Reis', 'beto.reis@mail.com', '+55 11 97654-3210', null, '31/01', 'Friend'],
  ['Marina Duarte', 'marina.d@mail.com', '+55 11 91234-5678', 'São Paulo', '03/04', 'Friend'],
  ['Tomás Prado', 'tomas@prado.io', '+55 11 93456-7890', 'São Paulo', '18/09', 'Work'],
  ['Tomás Prado', 'tomas@prado.io', '+55 11 93456-7890', 'São Paulo', '18/09', 'Work'],
  ['Iris Costa', 'iris.costa@mail.com', '+55 41 92345-6789', 'Curitiba', '19/11', 'Family'],
  ['Otto Klein', 'otto@klein.de', '+49 30 1234567', 'Berlin', '22/02', 'Work']
].map(r => Object.freeze(r)));
export const NROWS = ROWS.length; // 9 sheet rows
export const sheetRow = i => i + 2;
export const ref = (col, i) => LETTERS[col] + sheetRow(i);
const first = n => n.split(' ')[0];
export const firstName = i => first(ROWS[i][0]);

// the exact repeat (silent work, no question)
export function mergeExactRows() {
  const seen = new Map(), dup = [];
  ROWS.forEach((r, i) => { const k = r.join('|'); if (seen.has(k)) dup.push({ i, of: seen.get(k) }); else seen.set(k, i); });
  return dup;
}
export const DUP_IDX = mergeExactRows().map(d => d.i);
export const LIVE_IDX = ROWS.map((_, i) => i).filter(i => !DUP_IDX.includes(i)); // 8 rows

// ---- structures the handle moves between ----
// raw = the title written in sand over the faint list; then columns, rows (people as lines), people.
export const STRUCT = Object.freeze(['columns', 'rows', 'people']);
export const STOPS = Object.freeze({ raw: 0.12, columns: 0.38, rows: 0.64, people: 0.9 });
const PLATEAU = 0.05, RAMP = 0.09;
const ss = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
// weights of [columns, rows, people, title]; always sum to 1, so no position is empty or broken.
// Left of the first stop and right of the last one the sand stays on that structure.
export function weights(h) {
  const keys = ['columns', 'rows', 'people', 'raw'];
  const w = keys.map(k => 1 - ss(PLATEAU, PLATEAU + RAMP, Math.abs(h - STOPS[k])));
  if (h <= STOPS.raw) return [0, 0, 0, 1];
  if (h >= STOPS.people) return [0, 0, 1, 0];
  const s = w.reduce((a, b) => a + b, 0);
  return s > 0 ? w.map(x => x / s) : [0, 0, 0, 1];
}
export function dominant(h) {
  const w = weights(h), names = ['columns', 'rows', 'people', 'raw'];
  let k = 0; for (let i = 1; i < 4; i++) if (w[i] > w[k]) k = i;
  return names[k];
}

// ---- geometry. R = { x0, y0, x1, y1 } grain rectangle in CSS px ----
export const COL_N = 6, GUESS_FRAC = 0.4; // the refused seventh column is half a column wide
export function geom(R, haze = true) {
  const rw = R.x1 - R.x0, rh = R.y1 - R.y0, colW = rw / (COL_N + (haze ? GUESS_FRAC : 0)), rowH = rh / NROWS;
  const colX = Array.from({ length: COL_N }, (_, j) => R.x0 + j * colW + 1);
  const rowY = Array.from({ length: NROWS }, (_, i) => R.y0 + (i + 1) * rowH - 3); // lines sit under their row's text
  const rowMid = Array.from({ length: NROWS }, (_, i) => R.y0 + (i + 0.5) * rowH);
  const guessX = R.x0 + COL_N * colW;
  return { rw, rh, colW, rowH, colX, rowY, rowMid, guessX, R };
}
// person lines. people = distinct persons in sheet order; Marina has two lines until the visitor says "one person".
export const PERSON_LINES = Object.freeze([
  { person: 'Caio Mendes', rows: [1] }, { person: 'Lia Ferraz', rows: [2] }, { person: 'Beto Reis', rows: [3] }, { person: 'Tomás Prado', rows: [5, 6] },
  { person: 'Iris Costa', rows: [7] }, { person: 'Otto Klein', rows: [8] }, { person: 'Marina Duarte', rows: [0] }, { person: 'Marina Duarte', rows: [4] }
]);
export const MARINA_LINES = Object.freeze([6, 7]); // the pair that can merge, nearest the question card
export function peopleX(R, merge) { // merge 0..1
  const rw = R.x1 - R.x0, n8 = PERSON_LINES.length, p8 = rw / n8, p7 = rw / (n8 - 1);
  const a = PERSON_LINES.map((_, k) => R.x0 + (k + 0.5) * p8);
  const b = PERSON_LINES.map((_, k) => R.x0 + (Math.min(k, 6) + 0.5) * p7);
  return a.map((x, k) => x + (b[k] - x) * merge);
}

// ---- the three doubts ----
export const DOUBT_ORDER = Object.freeze(['birthday', 'city', 'person']);
export const OPTIONS = Object.freeze({ birthday: ['mar4', 'apr3'], city: ['sp', 'empty'], person: ['same', 'two'] });
const MARINA = [0, 4], BLANKS = [1, 2, 3];
export const DOUBTS = Object.freeze({
  birthday: { rows: MARINA, col: G_BDAY, struct: 'columns' },
  city: { rows: BLANKS, col: G_CITY, struct: 'rows' },
  person: { rows: MARINA, col: 1, struct: 'people' }
});

// ---- the refused proposal (the seventh column) ----
export const GUESS_PLAN = Object.freeze({ columns: ['A', 'B', 'C', 'D', 'E', 'F', 'G'] });
export function validatePlan(plan) {
  const missing = plan.columns.filter(c => !LETTERS.includes(c));
  return missing.length ? { ok: false, reason: 'no-header-cell', cells: missing.map(c => c + '1'), n: plan.columns.length } : { ok: true, n: plan.columns.length };
}

// ---- deterministic checks, plain code against the source cells ----
const ALIAS = { name: ['name', 'fullname'], email: ['email', 'mail'], phone: ['phone', 'mobile'], city: ['city', 'town'], birthday: ['birthday', 'birthdate', 'dob'], group: ['group', 'tag'] };
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
export function matchHeader(h) { const n = norm(h); return Object.keys(ALIAS).find(f => ALIAS[f].includes(n)) || null; }
const col = (c, a = 0, b = NROWS - 1) => `${LETTERS[c]}${sheetRow(a)}:${LETTERS[c]}${sheetRow(b)}`;
const dmy = s => { const m = /^(\d{2})\/(\d{2})$/.exec(s); return m ? [+m[1], +m[2]] : null; };
const bothReadable = s => { const d = dmy(s); return !!d && d[0] <= 12 && d[1] <= 12 && d[0] !== d[1]; }; // reads two ways
export const dayFirstEvidence = () => ROWS.map((r, i) => ({ i, d: dmy(r[G_BDAY]) })).filter(x => x.d && x.d[0] > 12).map(x => ({ i: x.i, text: ROWS[x.i][G_BDAY] }));
export const prefix = p => p.split(' ').slice(0, 2).join(' ');
export function cityByPrefix() { // prefix -> city from rows that have both (deterministic evidence)
  const m = new Map();
  ROWS.forEach(r => { if (r[G_CITY]) { const k = prefix(r[2]), s = m.get(k) || { cities: new Set(), rows: 0 }; s.cities.add(r[G_CITY]); s.rows++; m.set(k, s); } });
  return m;
}
export function sharedPersonEvidence() { // the two Marina lines share phone and birthday
  const a = ROWS[0], b = ROWS[4];
  return { phone: a[2] === b[2], birthday: a[G_BDAY] === b[G_BDAY], emails: [a[1], b[1]] };
}

// every run: { step, cells, clean, item? }. clean = passed without asking; item names the doubt it raised.
export function runChecks() {
  const live = LIVE_IDX, runs = [];
  runs.push({ step: 'namedRanges', cells: HEADERS.map((_, c) => col(c)).join(' '), clean: HEADERS.every((h, c) => matchHeader(h) === FIELDS[c]) });
  runs.push({ step: 'matchHeader', cells: `A1:F1`, clean: HEADERS.every((h, c) => matchHeader(h) === FIELDS[c]) });
  runs.push({ step: 'shapeEmail', cells: col(1), clean: ROWS.every(r => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(r[1])) });
  runs.push({ step: 'shapePhone', cells: col(2), clean: ROWS.every(r => /^\+\d{2} \d{2} [\d-]{7,}$/.test(r[2])) });
  runs.push({ step: 'validDates', cells: col(G_BDAY), clean: ROWS.every(r => { const d = dmy(r[G_BDAY]); return d && d[0] >= 1 && d[0] <= 31 && d[1] >= 1 && d[1] <= 12 || (d && d[1] > 12 && d[0] <= 12); }) });
  runs.push({ step: 'knownGroups', cells: col(5), clean: ROWS.every(r => ['Work', 'Friend', 'Family'].includes(r[5])) });
  runs.push({ step: 'rowWidth', cells: `A2:F${sheetRow(NROWS - 1)}`, clean: ROWS.every(r => r.length === HEADERS.length) });
  const ambiguous = live.filter(i => bothReadable(ROWS[i][G_BDAY]));
  runs.push({ step: 'askBirthday', cells: ambiguous.map(i => ref(G_BDAY, i)).join(' ') || col(G_BDAY), clean: ambiguous.length === 0, item: 'birthday' });
  const blank = live.filter(i => ROWS[i][G_CITY] == null);
  runs.push({ step: 'askCity', cells: blank.map(i => ref(G_CITY, i)).join(' ') || col(G_CITY), clean: blank.length === 0, item: 'city' });
  const byName = new Map();
  live.forEach(i => { const n = ROWS[i][0]; (byName.get(n) || byName.set(n, []).get(n)).push(i); });
  const twoEmails = [...byName.values()].filter(is => new Set(is.map(i => ROWS[i][1])).size > 1);
  runs.push({ step: 'askPerson', cells: twoEmails.flatMap(is => is.map(i => ref(1, i))).join(' ') || col(1), clean: twoEmails.length === 0, item: 'person' });
  return runs;
}

// The ledger the work panel prints. Counts are derived from the runs above.
export function ledger() {
  const runs = runChecks(), dup = mergeExactRows(), plan = validatePlan(GUESS_PLAN);
  const passed = runs.filter(r => r.clean), asked = runs.filter(r => !r.clean);
  const steps = [];
  passed.forEach(r => { const s = steps.find(x => x.step === r.step); if (s) { s.n++; s.cells.push(r.cells); } else steps.push({ step: r.step, n: 1, cells: [r.cells] }); });
  return {
    checks: { n: passed.length, steps },
    refused: plan.ok ? [] : [{ step: 'validatePlan', reason: plan.reason, cells: plan.cells.join(' '), n: plan.n }],
    merged: dup.map(d => ({ step: 'mergeExactRows', name: ROWS[d.i][0], cells: `A${sheetRow(d.i)}:F${sheetRow(d.i)}`, of: `A${sheetRow(d.of)}:F${sheetRow(d.of)}`, row: sheetRow(d.i), ofRow: sheetRow(d.of) })),
    asked: asked.map(r => ({ step: r.step, cells: r.cells, item: r.item }))
  };
}

// ---- reading, computed from the sheet plus the visitor's answers (all three change the result) ----
// answers: { birthday: 'mar4'|'apr3'|null, city: 'sp'|'empty'|null, person: 'same'|'two'|null }
export function reading(answers) {
  const people = new Map(); // key -> { name, city, month }
  LIVE_IDX.forEach(i => {
    const r = ROWS[i], key = answers.person === 'same' ? r[0] : r[0] + '#' + (i === 4 ? 'b' : 'a');
    const d = dmy(r[G_BDAY]);
    // 03/04 reads two ways: March 4 is month 3, April 3 is month 4; unanswered it has no month yet
    const month = bothReadable(r[G_BDAY]) ? (answers.birthday === 'mar4' ? 3 : answers.birthday === 'apr3' ? 4 : null) : d[1];
    const city = r[G_CITY] ?? (BLANKS.includes(i) && answers.city === 'sp' ? 'São Paulo' : null);
    if (!people.has(key)) people.set(key, { name: r[0], first: first(r[0]), city, month });
  });
  const list = [...people.values()], cities = [...new Set(list.map(p => p.city).filter(Boolean))];
  return {
    people: list.length, cities: cities.length, cityList: cities,
    withoutCity: list.filter(p => !p.city).map(p => p.first),
    march: list.filter(p => p.month === 3).map(p => p.first), april: list.filter(p => p.month === 4).map(p => p.first)
  };
}
