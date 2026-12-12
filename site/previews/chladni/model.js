// Chladni plate: synthetic sheet, deterministic checks and plate geometry.
// DEMONSTRATION data, independently authored. Nothing here is from a real product or person.

export const HEADERS = ['Unit #', 'owner name', 'payout_key', 'Rent/mo', 'Fee', 'due day'];
// Normalised names of the proposed reading (the plate's labels). Per-language names live in the HTML strings.
export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

// Sheet rows 2..12 (row 1 is the header). null = empty cell. "0,08" is typed exactly as it appears in the source.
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

// ---- plate geometry (unit square) ----
// Table column widths in % of table width: row-number col + 6 data cols. Plate lines sit at the
// column centres so a line lines up with the same column of the real table beneath the plate.
export const TABLE_WIDTHS = [7, 12, 21, 17, 15, 13, 15];
const edges = TABLE_WIDTHS.reduce((a, w) => (a.push(a[a.length - 1] + w), a), [0]);
// The grain field is the plate minus a label gutter: 7% on the left (the row-number column) and 8.5% on top.
// Sim coordinates are field fractions; PX/PY map them back to plate fractions for labels and overlays.
export const GUT_X = 0.07, GUT_Y = 0.085;
export const PX = fx => GUT_X + (1 - GUT_X) * fx;
export const PY = fy => GUT_Y + (1 - GUT_Y) * fy;
export const COL_X = Object.freeze([1, 2, 3, 4, 5, 6].map(i => ((edges[i] + TABLE_WIDTHS[i] / 2) / 100 - GUT_X) / (1 - GUT_X)));
export const ROW_Y = Object.freeze(ROWS.map((_, i) => 0.06 + i * 0.088));
export const OWN_BASE = Object.freeze([0.14, 0.35, 0.55, 0.75, 0.93]); // Okafor, Lindqvist, Haddad, Varga, Moreau
export const OWN_NAMES = Object.freeze(['M. Okafor', 'R. Lindqvist', 'T. Haddad', 'S. Varga', 'J. Moreau']);
export const OWN_SPLIT = 0.10; // max separation of the two same-name lines

// Resonances on the dial (model hertz). Order along the dial: columns, refused proposal, rows, owners.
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
// how far the same-name owner line has split into two (0..1), driven by frequency
export function ownerSplit(f) { const t = Math.min(1, Math.max(0, (f - (RES.owners.f - 36)) / 30)); return t * t * (3 - 2 * t); }
export function ownLines(f) {
  const sep = ownerSplit(f) * OWN_SPLIT;
  return [OWN_BASE[0] - sep / 2, OWN_BASE[0] + sep / 2, OWN_BASE[1], OWN_BASE[2], OWN_BASE[3], OWN_BASE[4]];
}

// Uncertain cells. Each is a place on the plate where grains refuse to settle until a human answers.
// x/y are cell centres (column line x, row line y); `ownerMode` x follows the split Okafor line.
export const ITEMS = Object.freeze({
  fee:   { cells: [{ col: 4, row: 5 }], ref: 'E7', kind: 'value',  options: ['8', '0.08'] },
  due:   { cells: [{ col: 5, row: 5 }, { col: 5, row: 6 }, { col: 5, row: 9 }], ref: 'F7, F8, F11', kind: 'blank', options: ['1', '5', 'empty'] },
  owner: { cells: [{ col: 2, row: 2 }], ref: 'C4', kind: 'warning', options: ['two', 'one'] }
});
export const ITEM_KEYS = Object.keys(ITEMS);
export const ITEM_NEEDS = { fee: 'columns', due: 'rows', owner: 'owners' }; // resonance that reveals the question

// ---- deterministic checks (plain code against the source cells) ----
export function checks() {
  const dupRows = [];
  const seen = new Map();
  ROWS.forEach((r, i) => { const k = r.join('|'); if (seen.has(k)) dupRows.push(i + 2); else seen.set(k, i + 2); });
  const names = new Map();
  ROWS.forEach((r, i) => { if (!dupRows.includes(i + 2)) { if (!names.has(r[1])) names.set(r[1], new Set()); names.get(r[1]).add(r[2]); } });
  const multiKey = [...names].filter(([, s]) => s.size > 1).map(([n]) => n);
  const keys = new Set(ROWS.map(r => r[2]));
  const blanks = ROWS.map((r, i) => (r[5] == null ? i + 2 : 0)).filter(Boolean);
  const ambiguous = ROWS.map((r, i) => (/^0[,.]\d+$/.test(r[4]) ? i + 2 : 0)).filter(Boolean);
  return { columns: HEADERS.length, rows: ROWS.length, dupRows, names: names.size, keys: keys.size, multiKey, blanks, ambiguous };
}

// ---- first reading, computed from the sheet plus the human overlay ----
// answers: {fee: '8'|'0.08'|null, due: '1'|'5'|'empty'|null, owner: 'two'|'one'|null}
export function reading(answers) {
  const c = checks();
  const unique = ROWS.map((r, i) => ({ r, row: i + 2 })).filter(x => !c.dupRows.includes(x.row));
  const rate = x => {
    const cell = x.r[4];
    if (/%$/.test(cell)) return parseFloat(cell) / 100;
    return answers.fee === '0.08' ? 0.0008 : 0.08; // "0,08" under the overlay
  };
  let rent = 0, fee = 0;
  const byKey = new Map();
  for (const x of unique) {
    rent += x.r[3]; fee += x.r[3] * rate(x);
    const k = x.r[2];
    if (!byKey.has(k)) byKey.set(k, { key: k, owner: x.r[1], units: 0, rent: 0 });
    const e = byKey.get(k); e.units++; e.rent += x.r[3];
  }
  const due = new Map();
  for (const x of unique) {
    const d = x.r[5] != null ? x.r[5] : (answers.due && answers.due !== 'empty' ? +answers.due : null);
    due.set(d, (due.get(d) || 0) + 1);
  }
  const owners = answers.owner === 'one' ? new Set(unique.map(x => x.r[1])).size : new Set(unique.map(x => x.r[2])).size;
  return { units: unique.length, owners, rent, fee, keys: [...byKey.values()].sort((a, b) => b.rent - a.rent), due, merged: answers.owner === 'one' };
}
