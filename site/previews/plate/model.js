// Plate model: synthetic sheet, deterministic checks, plate geometry, ledger.
// DEMONSTRATION data, independently authored. Nothing here is from a real product or person.
// Everything the engine room shows is computed here, from the cells below. No typed counts.

export const HEADERS = ['Unit #', 'owner name', 'payout_key', 'Rent/mo', 'Fee', 'due day'];
export const FIELDS = ['unit', 'owner', 'payoutKey', 'rent', 'feeRate', 'dueDay'];
export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

// Sheet rows 2..12 (row 1 is the header). null = empty cell. "0,08" is typed exactly as it appears.
export const ROWS = Object.freeze([
  ['101', 'M. Okafor', 'PK-4471', 1450, '8%', 1],
  ['102', 'R. Lindqvist', 'PK-2208', 1320, '8%', 1],
  ['103', 'M. Okafor', 'PK-9026', 1610, '8%', 5],
  ['104', 'T. Haddad', 'PK-3157', 1280, '10%', 1],
  ['104', 'T. Haddad', 'PK-3157', 1280, '10%', 1],
  ['201', 'R. Lindqvist', 'PK-2208', 1375, '0,08', null],
  ['202', 'S. Varga', 'PK-6640', 1500, '8%', null],
  ['203', 'T. Haddad', 'PK-3157', 1195, '10%', 5],
  ['204', 'M. Okafor', 'PK-4471', 1720, '8%', 1],
  ['301', 'S. Varga', 'PK-6640', 1640, '8%', null],
  ['302', 'J. Moreau', 'PK-1893', 1405, '8%', 5]
].map(r => Object.freeze(r)));

export const ref = (col, i) => LETTERS[col] + (i + 2); // data row index -> sheet row number

// ---- geometry ----
// Table column widths in % of the sheet width: row-number column + 6 data columns.
export const TABLE_WIDTHS = [7, 12, 21, 17, 15, 13, 15];
const EDGES = TABLE_WIDTHS.reduce((a, w) => (a.push(a[a.length - 1] + w), a), [0]);
export const COL_EDGE = Object.freeze(EDGES.map(e => e / 100)); // 8 vertical boundaries, sheet fractions
export const COL_C = Object.freeze([1, 2, 3, 4, 5, 6].map(i => (EDGES[i] + TABLE_WIDTHS[i] / 2) / 100));
export const NROW = ROWS.length + 1; // header + data
export const OWN_BASE = Object.freeze([0.16, 0.37, 0.57, 0.76, 0.93]); // Okafor, Lindqvist, Haddad, Varga, Moreau (sheet fractions)
export const OWN_NAMES = Object.freeze(['M. Okafor', 'R. Lindqvist', 'T. Haddad', 'S. Varga', 'J. Moreau']);
export const OWN_SPLIT = 0.085;

// L = { W, H, sx, sy, sw, sh } in CSS px. Returns positions in sim coordinates (fractions of the canvas).
export function geom(L) {
  const X = f => (L.sx + L.sw * f) / L.W, Y = f => (L.sy + L.sh * f) / L.H;
  return {
    X, Y,
    colX: COL_C.map(X), colE: COL_EDGE.map(X),
    rowY: ROWS.map((_, i) => Y((i + 1.5) / NROW)), rowE: Array.from({ length: NROW + 1 }, (_, i) => Y(i / NROW)),
    topY: Y(1 / NROW), leftX: X(COL_EDGE[1]), barY: Y((2 + 1.5) / NROW),
    rect: [X(0), Y(0), X(1), Y(1)]
  };
}

// ---- dial / resonances (model hertz) ----
export const F_MIN = 100, F_MAX = 740;
export const RES = Object.freeze({
  columns: { f: 188, sigma: 15 },
  decoy:   { f: 301, sigma: 15 },
  rows:    { f: 410, sigma: 15 },
  owners:  { f: 628, sigma: 24 }
});
export const KEYS = ['columns', 'decoy', 'rows', 'owners'];
export function weights(f) {
  const w = KEYS.map(k => Math.exp(-(((f - RES[k].f) / RES[k].sigma) ** 2)));
  const s = w.reduce((a, b) => a + b, 0);
  return s > 1 ? w.map(x => x / s) : w;
}
// how far the same-name owner line has split in two (0..1). `merged` closes it when the visitor says one person.
export function ownerSplit(f) { const t = Math.min(1, Math.max(0, (f - (RES.owners.f - 36)) / 30)); return t * t * (3 - 2 * t); }
export function ownLines(f, merge = 0) { // sheet fractions; merge 0..1 pulls the Okafor pair together
  const sep = ownerSplit(f) * OWN_SPLIT * (1 - merge);
  return [OWN_BASE[0] - sep / 2, OWN_BASE[0] + sep / 2, OWN_BASE[1], OWN_BASE[2], OWN_BASE[3], OWN_BASE[4]];
}

// ---- the three doubts ----
// cells: [col index, row index]. `needs` is the resonance that must have settled before the question exists.
export const DOUBTS = Object.freeze({
  fee:   { cells: [[4, 5]], ref: 'E7', needs: 'columns', options: ['8', '0.08'] },
  due:   { cells: [[5, 5], [5, 6], [5, 9]], ref: 'F7', needs: 'rows', options: ['1', '5', 'empty'] },
  owner: { cells: [[2, 2]], ref: 'C4', needs: 'owners', options: ['one', 'two'] }
});
export const DOUBT_KEYS = Object.keys(DOUBTS);

// ---- the refused proposal (the pretty figure) ----
// A plan is a list of columns it claims to read. validatePlan is plain code: it refuses a plan that points at a header cell that is not there.
export const DECOY_PLAN = Object.freeze({ columns: ['A', 'B', 'C', 'D', 'E', 'F', 'G'] });
export function validatePlan(plan) {
  const missing = plan.columns.filter(c => !LETTERS.includes(c));
  return missing.length ? { ok: false, reason: 'no-header-cell', cells: missing.map(c => c + '1'), n: plan.columns.length } : { ok: true, n: plan.columns.length };
}

// ---- deterministic checks (plain code against the source cells) ----
const ALIAS = { unit: ['unit', 'unitno', 'apt'], owner: ['owner', 'ownername', 'landlord'], payoutKey: ['payoutkey', 'payout'], rent: ['rent', 'rentmo'], feeRate: ['fee', 'feerate'], dueDay: ['dueday', 'due'] };
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
export function matchHeader(h) { const n = norm(h); return Object.keys(ALIAS).find(f => ALIAS[f].includes(n)) || null; }

export function mergeExactRows() { // rows identical to an earlier row (sheet row numbers)
  const seen = new Map(), dup = [];
  ROWS.forEach((r, i) => { const k = r.join('|'); if (seen.has(k)) dup.push({ row: i + 2, of: seen.get(k) }); else seen.set(k, i + 2); });
  return dup;
}
const colRange = (c, rows) => `${LETTERS[c]}${rows[0]}:${LETTERS[c]}${rows[1]}`;

// every run: { step, cells, clean }. clean = passed without asking; not clean = a question for the visitor.
export function runChecks() {
  const dup = mergeExactRows().map(d => d.row);
  const live = ROWS.map((r, i) => ({ r, row: i + 2 })).filter(x => !dup.includes(x.row));
  const runs = [];
  HEADERS.forEach((h, c) => runs.push({ step: 'matchHeader', cells: LETTERS[c] + '1', clean: matchHeader(h) === FIELDS[c] }));
  runs.push({ step: 'typeRent', cells: colRange(3, [2, ROWS.length + 1]), clean: ROWS.every(r => typeof r[3] === 'number') });
  runs.push({ step: 'shapeKey', cells: colRange(2, [2, ROWS.length + 1]), clean: ROWS.every(r => /^PK-\d{4}$/.test(r[2])) });
  runs.push({ step: 'uniqueUnit', cells: colRange(0, [2, ROWS.length + 1]), clean: new Set(live.map(x => x.r[0])).size === live.length });
  runs.push({ step: 'rangeDueDay', cells: colRange(5, [2, ROWS.length + 1]), clean: ROWS.every(r => r[5] == null || (r[5] >= 1 && r[5] <= 28)) });
  runs.push({ step: 'rowWidth', cells: `A2:F${ROWS.length + 1}`, clean: ROWS.every(r => r.length === HEADERS.length) });
  const bad = live.filter(x => !/^\d+%$/.test(x.r[4]));
  runs.push({ step: 'shapeFee', cells: bad.map(x => 'E' + x.row).join(' ') || colRange(4, [2, ROWS.length + 1]), clean: bad.length === 0, item: 'fee' });
  const blank = live.filter(x => x.r[5] == null);
  runs.push({ step: 'blankDueDay', cells: blank.map(x => 'F' + x.row).join(' ') || colRange(5, [2, ROWS.length + 1]), clean: blank.length === 0, item: 'due' });
  const byName = new Map();
  live.forEach(x => { if (!byName.has(x.r[1])) byName.set(x.r[1], []); byName.get(x.r[1]).push(x); });
  byName.forEach((xs, name) => {
    const keys = [...new Set(xs.map(x => x.r[2]))];
    runs.push({ step: 'oneKeyPerOwner', cells: keys.length > 1 ? keys.map(k => 'C' + xs.find(x => x.r[2] === k).row).join(' ') : 'C' + xs[0].row, clean: keys.length === 1, item: keys.length > 1 ? 'owner' : undefined, scope: name });
  });
  return runs;
}

// The ledger the engine room prints. Counts are derived from the runs above.
export function ledger() {
  const runs = runChecks(), dup = mergeExactRows(), plan = validatePlan(DECOY_PLAN);
  const passed = runs.filter(r => r.clean), asked = runs.filter(r => !r.clean);
  const steps = [];
  passed.forEach(r => { const s = steps.find(x => x.step === r.step); if (s) { s.n++; s.cells.push(r.cells); } else steps.push({ step: r.step, n: 1, cells: [r.cells] }); });
  return {
    checks: { n: passed.length, steps },
    refused: plan.ok ? [] : [{ step: 'validatePlan', reason: plan.reason, cells: plan.cells.join(' '), n: plan.n }],
    merged: dup.map(d => ({ step: 'mergeExactRows', cells: `A${d.row}:F${d.row}`, of: `A${d.of}:F${d.of}`, row: d.row })),
    asked: asked.map(r => ({ step: r.step, cells: r.cells, item: r.item }))
  };
}

export function checks() {
  const dup = mergeExactRows().map(d => d.row), live = ROWS.filter((_, i) => !dup.includes(i + 2));
  return { columns: HEADERS.length, rows: ROWS.length, owners: new Set(live.map(r => r[1])).size, dupRows: dup };
}

// ---- reading, computed from the sheet plus the visitor's overlay ----
// answers: {fee: '8'|'0.08'|null, due: '1'|'5'|'empty'|null, owner: 'two'|'one'|null}
export function reading(answers) {
  const dup = mergeExactRows().map(d => d.row);
  const unique = ROWS.map((r, i) => ({ r, row: i + 2 })).filter(x => !dup.includes(x.row));
  const rate = x => /%$/.test(x.r[4]) ? parseFloat(x.r[4]) / 100 : (answers.fee === '0.08' ? 0.0008 : 0.08);
  let rent = 0, fee = 0;
  const byKey = new Map();
  for (const x of unique) {
    rent += x.r[3]; fee += x.r[3] * rate(x);
    if (!byKey.has(x.r[2])) byKey.set(x.r[2], { key: x.r[2], owner: x.r[1], units: 0, rent: 0 });
    const e = byKey.get(x.r[2]); e.units++; e.rent += x.r[3];
  }
  const owners = answers.owner === 'one' ? new Set(unique.map(x => x.r[1])).size : new Set(unique.map(x => x.r[2])).size;
  return { units: unique.length, owners, rent, fee };
}
