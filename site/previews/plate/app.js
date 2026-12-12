// Unfold, phase 3: "Quiet". The plate is the page. One thing asks for attention at a time.
// All visible strings come from copy.json. All numbers on screen are computed in model.js.
import {
  HEADERS, ROWS, LETTERS, COL_C, COL_EDGE, NROW, OWN_NAMES, F_MIN, F_MAX, RES, KEYS, DOUBTS, DOUBT_KEYS,
  geom, weights, ownerSplit, ownLines, checks, ledger, reading
} from './model.js';
import { createPlateSafe, makeParams } from './plate.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const LANG = root.dataset.copy === 'pt' ? 'pt' : 'en';
const LOCALE = LANG === 'pt' ? 'pt-BR' : 'en';

// ---------- copy ----------
let C;
try { C = (await (await fetch('copy.json')).json())[LANG]; } catch (e) { C = null; }
if (!C) { document.body.dataset.copy = 'missing'; throw new Error('copy.json missing'); }
const get = (path, o = C) => path.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
const t = (path, vars = {}) => String(get(path) ?? '').replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
const plural = (path, n) => t(path + '.' + (new Intl.PluralRules(LOCALE).select(n) === 'one' ? 'one' : 'other'), { n });
const nf = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });

// ---------- environment ----------
const rmQuery = matchMedia('(prefers-reduced-motion: reduce)');
const darkQuery = matchMedia('(prefers-color-scheme: dark)');
const coarse = matchMedia('(pointer: coarse)');
let reduced = rmQuery.matches;
const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : darkQuery.matches);
const sandEl0 = $('#sand');
const GRAINS = (coarse.matches || innerWidth < 700) ? 24000 : 48000;
let { sim, canvas } = createPlateSafe(sandEl0, { count: GRAINS });
const params = makeParams();
const MAST = 48;

// ---------- state ----------
const S = {
  f: 112, raw: 112, vel: 0, k: 0.04, c: 0.28,
  found: { columns: false, decoy: false, rows: false, owners: false }, seenDecoy: false,
  rev: { cols: 0, rows: 0, own: 0 },
  answers: { fee: null, due: null, owner: null },
  engine: false, handoff: 'offer', beat: 0, dom: -1, msg: null, engOpener: null,
  quiet: 1, quietT: 1, merge: 0, mergeT: 0, acc: 0, accT: 0, g: 0, gT: 0, out: 1, outT: 1,
  hotAmp: { fee: 0, due: 0, owner: 0 }, ptr: { x: 0, y: 0, s: 0, t: 0 }, touched: false, sound: false,
  t0: performance.now(), firstSettleMs: null, ack: { n: 0, last: 0 }
};
const FEE_CELL = DOUBTS.fee.cells[0];
let L = { W: 1, H: 1, sx: 0, sy: 0, sw: 1, sh: 1 }, G = geom(L), narrow = false, vlab = false;
const els = {
  title: $('#title'), sheetwrap: $('#sheetwrap'), sheet: $('#sheet'), mCols: $('#m-cols'), mRows: $('#m-rows'), mOwn: $('#m-own'),
  draw: $('#draw'), eng: $('#eng'), ring: $('#ring'), leader: $('#leader'), xmark: $('#xmark'),
  raw: $('#raw'), mnote: $('#mnote'), doubt: $('#doubt'), q: $('#doubt-q'), opts: $('#opts'), tags: $('#tags'), answer: $('#answer'), account: $('#account'), ledger: $('#ledger'),
  status: $('#status'), dial: $('#dial'), track: $('#track'), knob: $('#knob'), freq: $('#freq'), hz: $('#hz'), notches: $('#notches')
};
const live = Object.assign(document.createElement('p'), { className: 'sr', id: 'live' });
live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite'); document.body.append(live);
const say = m => { live.textContent = ''; requestAnimationFrame(() => { live.textContent = m; }); };

// A beat is one stable state between two steps of the visitor. Each introduces at most three new things.
function intro(...list) { S.beat++; document.body.dataset.beat = S.beat; list.forEach(el => { if (!el) return; el.dataset.new = ''; el.dataset.beat = S.beat; }); }

// ---------- static copy ----------
function applyCopy() {
  document.title = `${t('masthead.wordmark')} · ${t('title')}`;
  $('.mk').textContent = t('masthead.wordmark'); $('.by').textContent = t('masthead.author'); $('.gh').firstChild.textContent = t('masthead.github');
  $('#b-about').textContent = t('masthead.about'); $('#b-engine').textContent = t('masthead.engine'); $('#b-research').textContent = t('masthead.investigation');
  $('.lang').textContent = t('masthead.lang');
  $('#b-more').setAttribute('aria-label', [t('masthead.github'), t('masthead.investigation'), t('masthead.lang'), t('masthead.theme_light'), t('masthead.sound_on')].join(', '));
  if (C.table_headers) $$('#sheet thead th[data-ref]').forEach((th, i) => { th.textContent = C.table_headers[LETTERS[i]]; });
  els.title.textContent = t('title'); $('.sheet caption').textContent = t('table_caption');
  $('#freq-d').textContent = t('dial_aria');
  $('#a-engine').textContent = t('masthead.engine');
  $('#h-keep').textContent = t('handoff.keep'); $('#h-no').textContent = t('handoff.cancel');
  $('#led-h').textContent = t('engine_room.title'); $('#led-close').textContent = t('engine_room.close');
  $('#about-h').textContent = t('about.title'); $('#about-purpose').textContent = t('about.purpose'); $('#about-author').textContent = t('about.author');
  $('#about-comp').textContent = t('about.competencies'); $('#about-prov').textContent = t('about.provenance'); $('#about-repo').textContent = t('about.repo');
  $('#about-research').textContent = t('masthead.investigation'); $('#about-close').textContent = t('about.close');
  $('#res-h').textContent = t('investigation.title'); $('#res-close').textContent = t('about.close');
  const body = $('#res-body'); body.textContent = '';
  for (const e of C.investigation.entries) {
    const d = document.createElement('details'); d.className = 'ent';
    const s = document.createElement('summary'); s.textContent = e.topic;
    const meta = document.createElement('p'); meta.className = 'meta';
    for (const x of [t('evidence.' + e.kind), `${t('investigation.strength')}: ${t('investigation.strengths.' + e.strength)}`, `${t('investigation.source')}: ${e.source}`]) { const sp = document.createElement('span'); sp.textContent = x; meta.append(sp); }
    const p = document.createElement('p'); p.textContent = e.finding;
    d.append(s, meta, p); body.append(d);
  }
  const not = document.createElement('div'); not.className = 'not';
  const h = document.createElement('h2'); h.textContent = t('investigation.not_title');
  const ul = document.createElement('ul'); C.investigation.not_items.forEach(x => { const li = document.createElement('li'); li.textContent = x; ul.append(li); });
  not.append(h, ul); body.append(not);
  // marks at their referents
  els.mCols.textContent = ''; els.mRows.textContent = ''; els.mOwn.textContent = '';
  LETTERS.forEach((l, i) => { const li = document.createElement('li'); li.innerHTML = '<span class="t"></span>'; li.firstChild.textContent = t('columns.' + l); if (i > 0) li.dataset.again = ''; els.mCols.append(li); });
  ROWS.forEach((_, i) => { const li = document.createElement('li'); li.innerHTML = '<span class="t"></span>'; li.firstChild.textContent = String(i + 2); li.dataset.again = ''; els.mRows.append(li); });
  OWN_NAMES.forEach((n, i) => { const li = document.createElement('li'); li.innerHTML = '<span class="t"></span>'; li.firstChild.textContent = n; if (i > 0) li.dataset.again = ''; els.mOwn.append(li); });
  ['4471', '9026'].forEach(k => { const li = document.createElement('li'); li.innerHTML = '<span class="k"></span>'; li.firstChild.textContent = 'PK-' + k; li.dataset.k = ''; els.mOwn.append(li); });
  buildRaw(); themeLabel(); soundLabel();
}
function themeLabel() { $('#b-theme').textContent = isDark() ? t('masthead.theme_light') : t('masthead.theme_dark'); }
function soundLabel() { const b = $('#b-sound'); b.textContent = S.sound ? t('masthead.sound_on') : t('masthead.sound_off'); b.setAttribute('aria-pressed', String(S.sound)); }

// ---------- the before: the visitor's own typed cells, faint under the sand ----------
function buildRaw() {
  els.raw.textContent = '';
  $$('#sheet tr').forEach((tr, r) => $$('th,td', tr).forEach((c, ci) => {
    const txt = c.textContent.trim(); if (!txt || c.querySelector('.sr')) return;
    const sp = document.createElement('span'); sp.textContent = txt; sp.dataset.r = r; sp.dataset.c = ci; els.raw.append(sp);
  }));
}
function placeRaw() {
  const h = (a, b) => { let x = (a * 374761393 + b * 668265263) | 0; x = (x ^ (x >>> 13)) * 1274126177 | 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
  const edges = [0, ...COL_EDGE.slice(1, 7)];
  $$('span', els.raw).forEach(sp => {
    const r = +sp.dataset.r, c = +sp.dataset.c, jx = (h(r, c) - 0.5) * 14, jy = (h(c, r + 9) - 0.5) * 8, jr = (h(r + 3, c + 5) - 0.5) * 1.6;
    sp.style.translate = `${(L.sx + L.sw * COL_EDGE[c] + 6 + jx).toFixed(1)}px ${(L.sy + L.sh * (r + 0.5) / NROW - 7 + jy).toFixed(1)}px`; sp.style.rotate = jr.toFixed(2) + 'deg';
  });
}
// ---------- layout ----------
const cellPx = (c, r) => ({ x: L.sx + L.sw * COL_C[c], y: L.sy + L.sh * (r + 1.5) / NROW });
let doubtH = 150;
function computeL() {
  const W = innerWidth, H = innerHeight, wide = W >= 900, eng = S.engine, pad = Math.max(14, Math.min(44, W * 0.034));
  narrow = !wide; vlab = W <= 620;
  const bottom = 132;
  let sx, sy, sw, sh;
  if (wide) {
    sy = MAST + (eng ? 60 : 34);
    if (eng) { sx = Math.round(W * 0.04); sw = Math.round(Math.min(W * 0.54, W - sx - 500)); sh = H - sy - 70; }
    else { sw = Math.round(Math.min(W * 0.7, 1180)); sx = Math.round((W - sw) / 2); sh = H - sy - bottom; }
  } else {
    sx = Math.round(pad); sw = W - sx - 34; sy = MAST + (vlab ? 112 : 44); sh = H - sy - bottom;
    if (openDoubt() && !allAnswered()) sh = Math.max(204, sh - doubtH - 32);
  }
  L = { W, H, sx, sy, sw, sh, pad, stw: wide ? Math.round(Math.min(240, (W - sw) / 2 - 6)) : 24 };
  G = geom(L);
}
function placeStatic() {
  const r = root.style;
  r.setProperty('--sx', L.sx); r.setProperty('--sy', L.sy); r.setProperty('--sw', L.sw); r.setProperty('--sh', L.sh);
  // marks
  const hy = vlab ? L.sy + L.sh / NROW - 10 : L.sy + L.sh * 0.5 / NROW;
  $$('li', els.mCols).forEach((li, i) => { li.style.setProperty('--x', (L.sx + L.sw * COL_C[i]).toFixed(1)); li.style.setProperty('--y', hy.toFixed(1)); });
  $$('li', els.mRows).forEach((li, i) => { li.style.setProperty('--x', (L.sx + L.sw * COL_EDGE[1] / 2).toFixed(1)); li.style.setProperty('--y', (L.sy + L.sh * (i + 1.5) / NROW).toFixed(1)); });
  placeRaw(); placeOwn();
  if (vlab) { const avail = hy - MAST - 52; for (const ol of [els.mCols, els.mOwn]) $$('.t', ol).forEach(e => { e.style.fontSize = ''; const h = e.getBoundingClientRect().height; if (h > avail) e.style.fontSize = Math.max(11, Math.floor(15 * avail / h)) + 'px'; }); }
  // doubt, answer, account, ledger
  placeDoubt(); placeAnswer(); placeTags(); placeLedger(); drawEngine();
  els.sheetwrap.style.height = L.sh + 'px';
}
function placeOwn() {
  const own = ownLines(S.f, S.merge), sp = ownerSplit(S.f) * (1 - S.merge), hy = vlab ? L.sy + L.sh / NROW - 10 : L.sy + L.sh * 0.5 / NROW;
  const names = $$('li:not([data-k])', els.mOwn), keys = $$('li[data-k]', els.mOwn);
  const xs = [(own[0] + own[1]) / 2, own[2], own[3], own[4], own[5]];
  names.forEach((li, i) => { li.style.setProperty('--x', (L.sx + L.sw * xs[i]).toFixed(1)); li.style.setProperty('--y', hy.toFixed(1)); });
  keys.forEach((li, i) => { li.style.setProperty('--x', (L.sx + L.sw * own[i]).toFixed(1)); li.style.setProperty('--y', (hy + 22).toFixed(1)); li.classList.toggle('on', S.rev.own >= 1 && sp > 0.55 && !vlab && !openDoubt()); li.style.setProperty('--o', 1); });
}
const DBOX = 340;
function doubtGeom() {
  const k = openDoubt(); if (!k) return null;
  const cells = DOUBTS[k].cells.map(([c, r]) => cellPx(c, r));
  let x = cells[0].x; if (k === 'owner') x = L.sx + L.sw * ownLines(S.f, S.merge)[1];
  const y0 = cells[0].y, y1 = cells[cells.length - 1].y, cy = (y0 + y1) / 2, r = 22;
  const right = x < L.sx + L.sw * 0.5, left = right ? L.sx + L.sw - DBOX : L.sx + 6; // two fixed slots, far from the probe
  const top = Math.min(Math.max(MAST + 30, cy - doubtH / 2), L.H - 150 - doubtH);
  return { k, x, y0, y1, cy, r, left, right, top, side: right };
}
function placeDoubt() {
  const g = doubtGeom(); if (!g || S.engine) return;
  const d = els.doubt.style;
  if (!narrow) { d.setProperty('--dx', g.left); d.setProperty('--dw', DBOX); d.setProperty('--dy', Math.round(g.top)); }
  else d.setProperty('--dy', Math.round(L.H - 160 - doubtH));
}
function placeAnswer() {
  const a = els.answer; if (a.hidden) return;
  const h = a.offsetHeight;
  if (!narrow) { const aw = Math.min(560, L.sw); a.style.setProperty('--ax', Math.round(L.sx + (L.sw - aw) / 2)); a.style.setProperty('--aw', aw); a.style.setProperty('--ay', Math.max(MAST + 40, L.H - 150 - h)); }
  else { a.style.setProperty('--ax', L.pad); a.style.setProperty('--aw', L.W - L.pad * 2 - 28); a.style.setProperty('--ay', Math.max(MAST + 20, L.H - 150 - h)); }
  root.style.setProperty('--stw', L.stw);
}
function placeTags() { // a quiet persistent rail under the masthead, aligned to the sheet
  const r = els.tags.style; r.setProperty('--rl', narrow ? L.pad : L.sx); r.setProperty('--rt', MAST + 10); r.setProperty('--rw', (narrow ? L.W - L.pad * 2 : L.sw));
}
function placeLedger() {
  const e = els.ledger; if (e.hidden) return; requestAnimationFrame(moreCue);
  if (!narrow) { const x0 = L.sx + L.sw + Math.round(L.sw * 0.17) + 28; e.style.setProperty('--lx', x0); e.style.setProperty('--ly', L.sy - 14); e.style.setProperty('--lw', L.W - x0 - L.pad); e.style.setProperty('--lh', L.H - L.sy + 4); }
  else { const y = Math.round(els.sheetwrap.getBoundingClientRect().bottom + 14); e.style.setProperty('--lx', L.pad); e.style.setProperty('--ly', y); e.style.setProperty('--lw', L.W - L.pad * 2); e.style.setProperty('--lh', L.H - y - 8); }
}

// ---------- svg overlay: ring, leader, engine drawing ----------
const NS = 'http://www.w3.org/2000/svg';
const showSvg = (el, on) => { if (on) el.removeAttribute('hidden'); else el.setAttribute('hidden', ''); };
const svg = (tag, attrs = {}, text) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; };
const parseRef = r => ({ c: r.charCodeAt(0) - 65, row: parseInt(r.slice(1), 10) });
const expandCells = tok => {
  const [a, b] = tok.split(':'); const A = parseRef(a), B = b ? parseRef(b) : A, out = [];
  for (let c = Math.min(A.c, B.c); c <= Math.max(A.c, B.c); c++) for (let r = Math.min(A.row, B.row); r <= Math.max(A.row, B.row); r++) out.push(LETTERS[c] + r);
  return out;
};
const cellRect = ref => { const { c, row } = parseRef(ref); return { x: L.sx + L.sw * COL_EDGE[c + 1], w: L.sw * (COL_EDGE[c + 2] - COL_EDGE[c + 1]), y: L.sy + L.sh * (row - 1) / NROW, h: L.sh / NROW }; };
let LED = ledger();
function drawEngine() {
  const g = els.eng; g.textContent = '';
  if (!S.engine || narrow) { showSvg(g, false); return; }
  showSvg(g, true);
  LETTERS.forEach((l, i) => g.append(svg('text', { x: L.sx + L.sw * COL_C[i], y: L.sy - 8, 'text-anchor': 'middle' }, l)));
  g.append(svg('text', { x: L.sx + L.sw, y: L.sy + L.sh + 22, 'text-anchor': 'end' }, t('engine_room.source_cells') || ''));
  for (const a of LED.asked) for (const tok of a.cells.split(' ')) for (const ref of expandCells(tok)) { const r = cellRect(ref); g.append(svg('rect', { class: 'cell', x: r.x + 1, y: r.y + 1, width: r.w - 2, height: r.h - 2 })); }
  for (const m of LED.merged) { const r = cellRect('A' + m.row); const y = r.y + r.h / 2; g.append(svg('line', { class: 'hatch', x1: L.sx, x2: L.sx + L.sw, y1: y, y2: y })); }
  if (!narrow && LED.refused.length) {
    const gw = Math.round(L.sw * 0.14), gx = L.sx + L.sw + 10;
    g.append(svg('rect', { class: 'ghost', x: gx, y: L.sy, width: gw, height: L.sh }));
    g.append(svg('text', { x: gx + gw / 2, y: L.sy - 8, 'text-anchor': 'middle' }, LED.refused[0].cells.split(' ')[0]));
    const cx = gx + gw / 2, cy = L.sy + L.sh / 2;
    g.append(svg('line', { class: 'x', x1: cx - 10, y1: cy - 10, x2: cx + 10, y2: cy + 10 })); g.append(svg('line', { class: 'x', x1: cx - 10, y1: cy + 10, x2: cx + 10, y2: cy - 10 }));
  }
}
function drawDoubtRing() {
  const k = openDoubt(), ring = els.ring, lead = els.leader;
  const vis = k && !S.engine ? Math.min(1, (k === 'fee' ? params.w[0] : k === 'due' ? params.w[2] : params.w[3]) * 1.5) : 0;
  if (!k || S.engine || vis < 0.05) { showSvg(ring, false); showSvg(lead, false); return; }
  const cells = DOUBTS[k].cells.map(([c, r]) => cellPx(c, r)); let x = cells[0].x; if (k === 'owner') x = L.sx + L.sw * ownLines(S.f, S.merge)[1];
  const y0 = cells[0].y, y1 = cells[cells.length - 1].y, r = 22;
  showSvg(ring, true); showSvg(lead, true);
  ring.setAttribute('x', x - r); ring.setAttribute('y', y0 - r); ring.setAttribute('width', r * 2); ring.setAttribute('height', y1 - y0 + r * 2); ring.setAttribute('rx', r); ring.style.opacity = vis;
  const g = doubtGeom(); let d;
  if (!narrow) { const bx = g.side ? g.left - 14 : g.left + DBOX + 14, x0 = g.side ? x + r : x - r; d = `M${x0},${g.cy} L${bx},${g.cy}`; }
  else { const by = Math.round(els.doubt.getBoundingClientRect().top - 12); d = `M${x},${y1 + r} L${x},${Math.max(by, y1 + r)}`; }
  lead.setAttribute('d', d); lead.style.opacity = vis;
}
const xmark = els.xmark;
const ghost = svg('g', { id: 'ghost', hidden: '' }); els.draw.prepend(ghost);
function ghostBox() { const gx = L.sx + L.sw + 8, gw = Math.max(16, Math.min(L.sw * 0.14, L.W - L.pad - gx)); return { gx, gw }; }
function drawX() { // the refusal as an image: the real grid stays faintly underneath, a dashed seventh column forms, then it is struck out
  const w1 = params.w[1], vis = S.engine ? 0 : smooth(0.3, 0.8, w1);
  if (vis < 0.03) { showSvg(ghost, false); showSvg(xmark, false); return; }
  showSvg(ghost, true); ghost.style.opacity = vis;
  if (ghost.dataset.k !== `${L.sx}|${L.sy}|${L.sw}|${L.sh}`) {
    ghost.dataset.k = `${L.sx}|${L.sy}|${L.sw}|${L.sh}`; ghost.textContent = '';
    const ln = (x1, y1, x2, y2) => ghost.append(svg('line', { x1, y1, x2, y2, class: 'gl' }));
    COL_EDGE.forEach(f => ln(L.sx + L.sw * f, L.sy, L.sx + L.sw * f, L.sy + L.sh));
    for (let i = 0; i <= NROW; i++) ln(L.sx, L.sy + L.sh * i / NROW, L.sx + L.sw, L.sy + L.sh * i / NROW);
    const { gx, gw } = ghostBox(); ghost.append(svg('rect', { class: 'gd', x: gx, y: L.sy, width: gw, height: L.sh }));
  }
  const on = S.found.decoy && S.xOn; showSvg(xmark, on); if (!on) return;
  const { gx, gw } = ghostBox(), cx = gx + gw / 2, cy = L.sy + L.sh / 2, s = Math.min(16, gw / 2 - 2);
  if (!xmark.firstChild) xmark.append(svg('line', {}), svg('line', {}));
  const [a, b] = xmark.children; a.setAttribute('x1', cx - s); a.setAttribute('y1', cy - s); a.setAttribute('x2', cx + s); a.setAttribute('y2', cy + s); b.setAttribute('x1', cx - s); b.setAttribute('y1', cy + s); b.setAttribute('x2', cx + s); b.setAttribute('y2', cy - s);
  xmark.style.opacity = Math.min(1, smooth(0.3, 0.8, w1));
}
// ---------- doubts ----------
const allAnswered = () => DOUBT_KEYS.every(k => S.answers[k]);
const nAnswered = () => DOUBT_KEYS.filter(k => S.answers[k]).length;
function openDoubt() { return DOUBT_KEYS.find(k => S.found[DOUBTS[k].needs] && !S.answers[k] && (k !== 'due' || S.mergeDone)) || null; }
let shownDoubt = null;
function renderDoubt() {
  const k = S.engine ? null : openDoubt();
  const first = k && !shownDoubt;
  if (k === shownDoubt && !S.engineJustClosed) { placeDoubt(); return; }
  shownDoubt = k;
  if (!k) { els.doubt.hidden = true; els.opts.textContent = ''; return; }
  const d = C.doubts[k];
  els.opts.style.setProperty('--n', DOUBTS[k].options.length); els.q.textContent = ''; d.prompt.split(/(PK-\d{4}|\b[A-F]\d{1,2}\b|\d+,\d+)/).forEach((part, i) => { if (i % 2) { const sp = document.createElement('span'); sp.className = 'nb'; sp.textContent = part; els.q.append(sp); } else els.q.append(part); }); els.opts.textContent = '';
  for (const o of DOUBTS[k].options) {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.v = o; b.textContent = d.options[o];
    b.addEventListener('click', () => answer(k, o)); els.opts.append(b);
  }
  els.doubt.setAttribute('aria-labelledby', 'doubt-q'); els.doubt.hidden = false;
  placeDoubt(); doubtH = els.doubt.offsetHeight || 150; if (narrow) relayout(); else placeDoubt();
  intro(els.q, els.opts);
  say(t('live.doubt', { prompt: d.prompt }));
}
function answer(k, v) {
  S.ack = { n: S.ack.n + 1, last: performance.now() };
  S.answers[k] = v;
  const d = C.doubts[k];
  S.msg = { text: d.result[v], dom: S.dom }; setStatus(d.result[v]);
  if (k === 'owner') S.mergeT = v === 'one' ? 1 : 0;
  renderTags(k); relayout(); renderDoubt(); renderAnswer();
  els.freq.focus({ preventScroll: true }); // the next act is the dial; a stray Space must not undo the answer
  if (allAnswered()) { if (Math.abs(S.raw - RES.owners.f) > 14) tuneTo(RES.owners.f); }
  if (reduced) requestSettle();
}
function undo(k) {
  S.answers[k] = null; S.lock = false; S.gT = 0; S.handoff = 'offer';
  S.msg = { text: t('live.undone'), dom: S.dom }; setStatus(t('live.undone'));
  if (k === 'owner') S.mergeT = 0;
  renderTags(); relayout(); shownDoubt = '__';
  renderDoubt(); renderAnswer();
  $('button', els.opts)?.focus({ preventScroll: true });
  if (reduced) requestSettle();
}
const REFS = { fee: 'E7', due: 'F7', owner: 'C4' };
function renderTags(newKey) {
  els.tags.textContent = '';
  for (const k of DOUBT_KEYS) {
    const v = S.answers[k]; if (!v) continue;
    const li = document.createElement('li'); li.dataset.item = k;
    const b = document.createElement('button'); b.type = 'button';
    const lab = C.doubts[k].options[v], chip = t('undo_chip', { answer: lab });
    b.innerHTML = '<span class="r"></span><span class="c"></span>'; $('.r', b).textContent = REFS[k]; $('.c', b).textContent = chip;
    b.setAttribute('aria-label', `${chip}. ${C.doubts[k].undo}`);
    b.addEventListener('click', () => undo(k)); li.append(b); els.tags.append(li);
    if (k === newKey) intro(li);
  }
  const n = els.tags.children.length, collapse = narrow && n >= 2;
  els.tags.dataset.collapse = collapse ? '1' : '0'; els.tags.classList.toggle('open', collapse && !!S.railOpen);
  if (collapse) {
    const li = document.createElement('li'); li.className = 'sum'; const b = document.createElement('button'); b.type = 'button';
    const txt = (C.answers_summary ?? (LANG === 'pt' ? '{n} respostas · desfazer' : '{n} answers · undo')).replace('{n}', n); // TEMP fallback until the editor's key lands
    b.textContent = txt; b.setAttribute('aria-expanded', String(!!S.railOpen)); b.setAttribute('aria-label', txt + ': ' + [...els.tags.querySelectorAll('li:not(.sum) button')].map(x => x.getAttribute('aria-label')).join('; '));
    b.addEventListener('click', () => { S.railOpen = !S.railOpen; els.tags.classList.toggle('open', S.railOpen); b.setAttribute('aria-expanded', String(S.railOpen)); updateMasks(); });
    li.append(b); els.tags.prepend(li);
  }
  placeTags();
}
function premiseText() { return t('result_line', { asked: LED.asked.length, checked: LED.checks.n }); }
function renderAnswer() {
  const show = allAnswered() && !S.engine; const was = !els.answer.hidden;
  els.answer.hidden = !show; const kept = show && S.handoff === 'kept'; els.account.hidden = !kept;
  if (!show) { S.accT = 0; return; }
  const r = reading(S.answers);
  const tpl = C.answer.template.split('{rent}'), fill = s => s.replace('{owners}', r.owners).replace('{units}', r.units).replace('{fee}', nf.format(r.fee));
  $('#ans-pre').textContent = fill(tpl[0]); $('#ans-num').textContent = nf.format(r.rent); $('#ans-post').textContent = fill(tpl[1] || '').replace(/^[.,:;\s]+/, '');
  $('#premise-t').textContent = premiseText();
  const off = $('#offer'); off.dataset.kept = kept ? '1' : '0';
  $('#h-no').hidden = S.handoff === 'declined';
  if (!was) intro(els.answer, $('#ans-num'), $('#premise-t'));
  els.answer.dataset.kept = kept ? '1' : '0'; $('#acc-t').textContent = kept ? t('handoff.kept') : ''; S.accT = 0;
  placeAnswer(); placeTags();
}
$('#h-keep').addEventListener('click', () => {
  S.handoff = 'kept'; S.msg = null; S.dom = -2; S.lock = true; S.gT = 1;
  els.account.classList.add('pre'); renderAnswer(); intro(els.account); els.freq.focus({ preventScroll: true }); requestAnimationFrame(() => requestAnimationFrame(() => els.account.classList.remove('pre')));
});
$('#h-no').addEventListener('click', () => { S.handoff = 'declined'; renderAnswer(); $('#h-keep').focus({ preventScroll: true }); });
$('#a-engine').addEventListener('click', () => openEngine($('#a-engine')));

// ---------- engine room ----------
function openEngine(from) {
  if (S.engine) return; S.engine = true; S.engOpener = from || document.activeElement;
  document.body.dataset.view = 'engine'; $('#b-engine').setAttribute('aria-pressed', 'true');
  S.gT = 1; S.outT = 0.16; S.quietT = 1; S.accT = 0; S.dom = -2;
  renderLedger(); els.ledger.hidden = false; intro(els.ledger, els.sheetwrap, els.eng);
  els.doubt.hidden = true; els.answer.hidden = true; els.account.hidden = true;
  setStatus(t('live.engine_open')); say(t('live.engine_open'));
  relayout(); els.ledger.focus({ preventScroll: true }); moreCue();
  if (reduced) requestSettle();
}
function closeEngine() {
  if (!S.engine) return; S.engine = false;
  document.body.dataset.view = allAnswered() ? 'answer' : 'plate'; $('#b-engine').setAttribute('aria-pressed', 'false');
  S.gT = S.lock ? 1 : 0; S.outT = 1; els.ledger.hidden = true; $$('.hl').forEach(e => e.classList.remove('hl'));
  S.engineJustClosed = true; shownDoubt = '__'; relayout(); renderDoubt(); S.engineJustClosed = false; renderAnswer(); renderTags();
  setStatus(t('live.engine_closed')); say(t('live.engine_closed')); S.dom = -2;
  const o = S.engOpener && document.contains(S.engOpener) && !S.engOpener.closest('[hidden]') ? S.engOpener : $('#b-engine'); o.focus({ preventScroll: true });
  if (reduced) requestSettle();
}
const toggleEngine = () => (S.engine ? closeEngine() : openEngine($('#b-engine')));
$('#b-engine').addEventListener('click', toggleEngine);
$('#led-close').addEventListener('click', closeEngine);
function renderLedger() {
  LED = ledger();
  const ul = $('#tally'); ul.textContent = '';
  const lab = (step, vars = {}, asked = false) => t((asked ? 'engine_room.steps_asked.' : 'engine_room.steps.') + step, vars) || step;
  const kinds = [['checks', LED.checks.n, LED.checks.steps.map(s => ({ step: s.step, n: s.n, cells: s.cells.join(' '), label: lab(s.step) }))],
    ['refused', LED.refused.length, LED.refused.map(r => ({ step: r.step, n: 1, cells: r.cells, note: r.reason, label: lab(r.step, { cell: r.cells }) }))],
    ['merged', LED.merged.length, LED.merged.map(m => ({ step: m.step, n: 1, cells: m.cells, note: m.of, label: lab(m.step, { row: 'A' + m.row, of: 'A' + m.of.match(/\d+/)[0] }) }))],
    ['asked', LED.asked.length, LED.asked.map(a => ({ step: a.step, n: 1, cells: a.cells, label: lab(a.step, {}, true) }))]];
  for (const [kind, n, list] of kinds) {
    const li = document.createElement('li'); li.dataset.k = kind;
    const line = document.createElement('div'); line.className = 'ln';
    const b = document.createElement('b'); b.textContent = n; const sp = document.createElement('span'); sp.textContent = plural('engine_room.ledger.' + kind, n).replace(String(n), '').trim();
    line.append(b, sp); li.append(line);
    const sl = document.createElement('ul'); sl.className = 'steps';
    for (const s of list) {
      const i = document.createElement('li'), btn = document.createElement('button'); btn.type = 'button'; btn.setAttribute('aria-pressed', 'false');
      btn.dataset.cells = s.cells;
      btn.innerHTML = '<span class="s"></span><span class="c"></span><span class="k"></span>';
      $('.s', btn).textContent = s.label + (s.n > 1 ? ' ×' + s.n : ''); $('.c', btn).textContent = s.cells; $('.k', btn).textContent = s.step + (s.note ? ' · ' + s.note : '');
      btn.setAttribute('aria-label', `${s.label} ${s.cells}`);
      btn.addEventListener('click', () => { const on = btn.getAttribute('aria-pressed') !== 'true'; $$('.steps button', ul).forEach(x => x.setAttribute('aria-pressed', 'false')); $$('.hl').forEach(e => e.classList.remove('hl')); btn.setAttribute('aria-pressed', String(on)); $$('.sheet tr.pick').forEach(e => e.classList.remove('pick')); if (on) for (const tok of s.cells.split(' ')) for (const r of expandCells(tok)) { const c = $(`[data-ref="${r}"]`, els.sheet); c?.classList.add('hl'); c?.closest('tr')?.classList.add('pick'); } placeLedger(); });
      i.append(btn); sl.append(i);
    }
    li.append(sl); ul.append(li);
  }
  $$('.sheet tr').forEach(tr => tr.classList.remove('flag')); $$('.sheet td').forEach(td => td.classList.remove('ask'));
  for (const m of LED.merged) $(`.sheet tr[data-row="${m.row}"]`)?.classList.add('flag');
  for (const a of LED.asked) for (const tok of a.cells.split(' ')) for (const r of expandCells(tok)) { const td = $(`td[data-ref="${r}"]`, els.sheet); td?.classList.add('ask'); td?.parentElement.classList.add('flag'); }
}

function moreCue() { const e = els.ledger; e.dataset.more = (!e.hidden && e.scrollTop + e.clientHeight < e.scrollHeight - 6) ? '1' : '0'; }
els.ledger.addEventListener('scroll', moreCue);
// ---------- the dial: inertia, magnetic detents, direct manipulation ----------
const SNAP = 11;
const active = () => KEYS.filter(k => !(k === 'decoy' && S.seenDecoy));
function magnet(raw) {
  let out = raw;
  for (const k of active()) { const d = raw - RES[k].f; if (Math.abs(d) < SNAP) { out = RES[k].f + d * Math.pow(Math.abs(d) / SNAP, 1.5); break; } }
  return out;
}
const clampF = f => Math.min(F_MAX, Math.max(F_MIN, f));
function setRaw(v, fromUser = true) {
  S.raw = clampF(v); S.k = 0.04; S.c = 0.28;
  if (fromUser) { S.touched = true; S.ack = { n: S.ack.n + 1, last: performance.now() }; els.dial.dataset.invite = '0'; }
  if (reduced) { S.f = magnet(S.raw); S.vel = 0; if (!dragging) els.freq.value = Math.round(S.f); requestSettle(); }
  renderKnob(); frameDom();
}
function tuneTo(f, slow = false) { S.raw = f; if (slow) { S.k = 0.032; S.c = 0.25; } else { S.k = 0.04; S.c = 0.28; } if (reduced) { S.f = f; S.vel = 0; els.freq.value = Math.round(f); requestSettle(); } renderKnob(); }
function stepSpring() {
  const te = magnet(S.raw); S.vel += (te - S.f) * S.k - S.vel * S.c; S.f += S.vel;
  if (Math.abs(te - S.f) < 0.02 && Math.abs(S.vel) < 0.02) { S.f = te; S.vel = 0; }
}
let dragging = false;
els.freq.addEventListener('pointerdown', () => { dragging = true; });
addEventListener('pointerup', () => { dragging = false; els.freq.value = Math.round(S.raw); });
els.freq.addEventListener('input', () => setRaw(+els.freq.value));
function nextRes(dir) {
  const fs = active().map(k => RES[k].f).sort((a, b) => a - b); const cur = magnet(S.raw);
  const c = dir > 0 ? fs.find(f => f > cur + 2) : [...fs].reverse().find(f => f < cur - 2);
  if (c != null) { setRaw(c); els.freq.value = c; }
}
function nextStructure() {
  const order = ['columns', 'decoy', 'rows', 'owners'].filter(k => k === 'decoy' ? !S.seenDecoy : true);
  const visited = k => (k === 'decoy' ? S.seenDecoy : S.found[k]);
  let tgt = order.find(k => !visited(k));
  if (!tgt) { const fs = ['columns', 'rows', 'owners'].map(k => RES[k].f); const f = fs.find(x => x > S.raw + 6) ?? fs[0]; setRaw(f); els.freq.value = f; return; }
  setRaw(RES[tgt].f); els.freq.value = RES[tgt].f;
}
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
  if (document.querySelector('dialog[open]')) return;
  const tg = e.target, inDial = tg === els.freq, isBody = tg === document || tg === document.body || tg === document.documentElement || tg === canvas;
  if ((e.key === 'q' || e.key === 'Q') && !/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName) || ((e.key === 'q' || e.key === 'Q') && inDial)) { e.preventDefault(); toggleEngine(); return; }
  if (S.engine) { if (e.key === 'Escape') { e.preventDefault(); closeEngine(); } return; }
  if (!(inDial || isBody)) return;
  const step = 6;
  switch (e.key) {
    case 'ArrowRight': case 'ArrowUp': setRaw(S.raw + step); break;
    case 'ArrowLeft': case 'ArrowDown': setRaw(S.raw - step); break;
    case 'PageUp': nextRes(1); break;
    case 'PageDown': nextRes(-1); break;
    case 'Home': setRaw(F_MIN); break;
    case 'End': setRaw(F_MAX); break;
    case ' ': nextStructure(); break;
    default: return;
  }
  e.preventDefault(); if (inDial) els.freq.value = Math.round(S.raw);
});
// drag on the plate tunes; hover or touch pushes grains
let drag = null;
const toSim = e => [e.clientX / L.W, e.clientY / L.H];
canvas.addEventListener('pointerdown', e => { if (S.engine) return; drag = { x: e.clientX, raw: S.raw, id: e.pointerId, moved: false }; S.ptr.t = 1.3; [S.ptr.x, S.ptr.y] = toSim(e); try { canvas.setPointerCapture(e.pointerId); } catch {} });
canvas.addEventListener('pointermove', e => {
  [S.ptr.x, S.ptr.y] = toSim(e);
  if (!drag) { S.ptr.t = e.pointerType === 'mouse' ? 0.8 : 0; return; }
  const dx = e.clientX - drag.x;
  if (!drag.moved && Math.abs(dx) < 4) return;
  drag.moved = true; setRaw(drag.raw + dx / L.W * (F_MAX - F_MIN) * 0.9); els.freq.value = Math.round(S.raw);
});
const endDrag = e => { if (drag && e.pointerId === drag.id) drag = null; S.ptr.t = 0; };
canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag); canvas.addEventListener('pointerleave', () => { if (!drag) S.ptr.t = 0; });
function renderKnob() {
  const tw = els.track.clientWidth - 44, x = (S.f - F_MIN) / (F_MAX - F_MIN) * tw;
  els.knob.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
}
function renderNotches() {
  const n = els.notches; n.textContent = '';
  const mk = (k, no) => { const i = document.createElement('i'); i.className = 'notch' + (no ? ' no' : ''); i.style.setProperty('--v', ((RES[k].f - F_MIN) / (F_MAX - F_MIN)).toFixed(4)); n.append(i); };
  KEYS.forEach(k => { if (k === 'decoy') { if (S.seenDecoy) mk(k, true); } else if (S.found[k]) mk(k, false); });
}

// ---------- params ----------
const smooth = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
function easeTo(key, tgt, rate = 0.12) { const v = S[key]; S[key] = reduced ? tgt : v + (tgt - v) * rate; if (Math.abs(S[key] - tgt) < 0.003) S[key] = tgt; }
function syncParams() {
  const f = S.f;
  params.f = f; params.dark = isDark(); params.A = [L.W / Math.min(L.W, L.H), L.H / Math.min(L.W, L.H)]; params.S = Math.min(L.W, L.H);
  params.w = S.engine ? [0, 0, 0, 0] : weights(f); params.wSim = S.g > 0.5 ? [0, 0, 0, 0] : params.w;
  easeTo('merge', S.mergeT); easeTo('quiet', S.quietT, 0.1); easeTo('acc', S.accT, 0.06); easeTo('g', S.gT, 0.09); easeTo('out', S.outT, 0.1);
  params.g = S.g; params.acc = S.acc; params.out = S.out; params.inA = 1 - 0.55 * S.g; params.kick = 1 - 0.5 * S.g;
  const sp = ownLines(f, S.merge); params.own = sp.map(G.X);
  params.cols = G.colX; params.rows = G.rowY; params.colE = G.colE; params.rowE = G.rowE;
  params.rule = [G.topY, G.leftX, G.barY, (L.W - L.stw + 2) / L.W]; params.rect = G.rect;
  params.mix = [L.sw / (L.sw + 6 * L.sh), L.sh / (L.sh + 11 * L.sw), L.sw / (L.sw + 6 * L.sh), 8 * L.sh / (8 * L.sh + 13 * L.sw)];
  // hot cells: unsettled grains. Only the open doubt is bright; pending ones are quieter and inert.
  const open = S.engine ? null : openDoubt();
  const present = { fee: Math.min(1, params.w[0] * 1.4), due: Math.min(1, params.w[2] * 1.4), owner: Math.min(1, params.w[3] * 1.4) };
  const hot = []; const hs = narrow ? 0.62 : 1;
  const target = { fee: 0, due: 0, owner: 0 };
  for (const k of DOUBT_KEYS) {
    if (S.answers[k]) target[k] = 0; else if (S.found[DOUBTS[k].needs] || (k === 'fee' && false)) target[k] = k === open ? 1 : 0.4; else target[k] = 0;
    S.hotAmp[k] = reduced ? target[k] : S.hotAmp[k] + (target[k] - S.hotAmp[k]) * 0.2; if (Math.abs(S.hotAmp[k] - target[k]) < 0.004) S.hotAmp[k] = target[k];
  }
  const cx = (c, r, k) => [G.colX[c], G.rowY[r]];
  const o = (k) => (k === open && !els.doubt.hidden && shownDoubt === k ? 1 : 0);
  const [fc, fr] = FEE_CELL; hot.push([G.colX[fc], G.rowY[fr], S.hotAmp.fee * present.fee * hs, o('fee') * present.fee]);
  DOUBTS.due.cells.forEach(([c, r], i) => hot.push([G.colX[c], G.rowY[r], S.hotAmp.due * present.due * hs, o('due') * present.due]));
  const ox = G.colX[2] * (1 - params.w[3]) + params.own[1] * params.w[3];
  hot.push([ox, G.rowY[2], S.hotAmp.owner * present.owner * hs, o('owner') * present.owner]);
  params.hot = hot;
  params.quiet = S.quiet; if (!S.touched && !S.found.columns) params.quiet = 1;
  // pointer
  const p = S.ptr; p.s = reduced ? 0 : p.s + (p.t - p.s) * 0.2; params.ptr = [p.x, p.y, p.s];
  params.px = Math.min(devicePixelRatio || 1, 2) * (L.W < 700 ? 1.35 : 1.6) * (isDark() ? 1.05 : 1.2);
}
S.quietTarget = () => (openDoubt() && !S.engine ? 0.35 : (allAnswered() && !S.engine ? 0.55 : 1));

// ---------- measurement: what the sand is actually doing ----------
function lineStats(buf, m, xs, axis, tol0) {
  const R = G.rect, lo = axis === 'x' ? R[0] : R[1], hi = axis === 'x' ? R[2] : R[3], scale = axis === 'x' ? L.W : L.H;
  let pitch = 1e9; for (let j = 1; j < xs.length; j++) pitch = Math.min(pitch, (xs[j] - xs[j - 1]) * scale);
  const tol = Math.min(12, Math.max(tol0, 0.14 * pitch));
  const cnt = new Array(xs.length).fill(0); let nIn = 0;
  for (let i = 0; i < m; i++) {
    const x = buf[i * 4], y = buf[i * 4 + 1]; if (x < R[0] || x > R[2] || y < R[1] || y > R[3]) continue; nIn++;
    const v = axis === 'x' ? x : y; let b = 0, bd = 9; for (let j = 0; j < xs.length; j++) { const d = Math.abs(v - xs[j]); if (d < bd) { bd = d; b = j; } }
    if (bd * scale < tol) cnt[b]++;
  }
  return xs.map((x, j) => { const a = j === 0 ? lo : (xs[j - 1] + x) / 2, z = j === xs.length - 1 ? hi : (x + xs[j + 1]) / 2; return nIn > 150 && cnt[j] >= 0.45 * nIn * (z - a) / (hi - lo); });
}
function figureStable(buf, m) {
  const f = params.f, fm = 3 + (f - 301) / 70, fn = 5 + (f - 301) / 45, [ax, ay] = params.A; let on = 0;
  for (let i = 0; i < m; i++) {
    const x = buf[i * 4], y = buf[i * 4 + 1], PI = Math.PI;
    const u = Math.cos(fm * PI * x) * Math.cos(fn * PI * y) - Math.cos(fn * PI * x) * Math.cos(fm * PI * y);
    const gx = (-fm * PI * Math.sin(fm * PI * x) * Math.cos(fn * PI * y) + fn * PI * Math.sin(fn * PI * x) * Math.cos(fm * PI * y)) / ax, gy = (-fn * PI * Math.cos(fm * PI * x) * Math.sin(fn * PI * y) + fm * PI * Math.cos(fn * PI * x) * Math.sin(fm * PI * y)) / ay;
    if (Math.abs(u) / Math.max(Math.hypot(gx, gy), 1) < 5 / params.S) on++;
  }
  return on / m > 0.5;
}
function measure(sync = false) {
  if (S.engine) return;
  const w = params.w; let k = 0; for (let i = 1; i < 4; i++) if (w[i] > w[k]) k = i;
  if (w[k] < 0.8) return;
  const m = Math.min(sim.count, 2600), buf = sync ? sim.read(m) : sim.readAsync(m); if (!buf) return;
  const name = KEYS[k];
  if (name === 'decoy') {
    if (!S.found.decoy && figureStable(buf, m)) { S.found.decoy = true; S.seenDecoy = true; S.xOn = true; intro($('#xmark')); S.msg = null; renderNotches(); onStructure(); }
    return;
  }
  const flag = { columns: 'cols', rows: 'rows', owners: 'own' }[name], total = { cols: 6, rows: ROWS.length, own: 5 }[flag];
  if (S.found[name]) return;
  let stable;
  if (name === 'columns') stable = lineStats(buf, m, G.colX, 'x', 6);
  else if (name === 'rows') stable = lineStats(buf, m, G.rowY, 'y', 5);
  else { const s = lineStats(buf, m, params.own, 'x', 6); stable = [s[0] && s[1], s[2], s[3], s[4], s[5]]; }
  let n = S.rev[flag];
  if (sync) { while (n < total && stable[n]) n++; } else if (n < total && stable[n]) n++;
  if (n !== S.rev[flag]) {
    const first = S.rev[flag] === 0; S.rev[flag] = n;
    const list = flag === 'cols' ? els.mCols : flag === 'rows' ? els.mRows : els.mOwn;
    $$('li:not([data-k])', list).forEach((li, i) => li.classList.toggle('on', i < n));
    if (first) intro($('li', list));
    if (n === total) { S.found[name] = true; renderNotches(); onStructure(name); }
    frameDom(true);
  }
}
function onStructure(name) {
  if (S.firstSettleMs == null && name === 'columns') S.firstSettleMs = Math.round(performance.now() - S.t0);
  if (name) { els.dial.dataset.invite = '0'; }
  S.dom = -2; shownDoubt = shownDoubt === '__' ? '__' : shownDoubt;
  relayout(); renderDoubt(); renderAnswer();
  if (name === 'columns') settleTitle();
}
function settleTitle() { els.title.classList.add('gone'); }
function placeTitle() {
  const tt = els.title; tt.style.transform = 'none'; tt.style.fontSize = '';
  let fs = parseFloat(getComputedStyle(tt).fontSize);
  if (L.W < 700) { // two lines at most, never below 40px
    tt.style.maxWidth = Math.round(L.W - 2 * L.pad) + 'px';
    while (fs > 40 && tt.getBoundingClientRect().height > fs * 0.95 * 2 + 6) { fs -= 2; tt.style.fontSize = fs + 'px'; }
  }
  const r = tt.getBoundingClientRect();
  const x = Math.round(Math.max(L.pad, (L.W - r.width) / 2)), y = Math.round(Math.max(MAST + 16, L.H * 0.42 - r.height / 2)); tt.style.transform = `translate(${x}px,${y}px)`;
}

// ---------- clearing halos: sand parts around type ----------
function updateMasks() {
  const out = []; const add = (r, pad = 8) => { if (r && r.width > 2 && r.height > 2 && out.length < 16) out.push([(r.left - pad) / L.W, (r.top - pad) / L.H, (r.right + pad) / L.W, (r.bottom + pad) / L.H]); };
  const el = e => (e && !e.hidden ? e.getBoundingClientRect() : null);
  out.push([0, -0.2, 1, (MAST - 4) / L.H]); // no sand under the masthead
  if (L.W < 700 && !els.title.classList.contains('gone')) add(els.title.getBoundingClientRect(), 2);
  if (S.engine) { add(el(els.ledger), 4); }
  else {
    add(el(els.doubt)); add(el(els.answer)); add(el(els.account), 0); add(el(els.mnote));
    const sr = document.createRange(); sr.selectNodeContents(els.status); const st = sr.getBoundingClientRect(); if (els.status.textContent) add(st, 10);
    add(els.track.getBoundingClientRect(), 4);
    $$('li button', els.tags).forEach(b => add(b.getBoundingClientRect(), 4));
  }
  const m = new Array(64).fill(0); out.forEach((r, i) => { m[i * 4] = r[0]; m[i * 4 + 1] = r[1]; m[i * 4 + 2] = r[2]; m[i * 4 + 3] = r[3]; });
  params.masks = m;
}
// the silent beat made visible: the repeated row is struck, with a caption at the row
const strike = svg('g', { id: 'strike', class: 'strike', hidden: '' }); strike.append(svg('line', {}), svg('path', {})); els.draw.append(strike);
function mergeNote() { const m = LED.merged[0]; if (!m) return ''; return t('merge_caption', { row: 'A' + m.row, of: 'A' + m.of.match(/\d+/)[0] }); }
function drawMerge() {
  const m = LED.merged[0], vis = m && S.found.rows && !S.engine ? smooth(0.5, 0.85, params.w[2]) : 0, note = els.mnote;
  if (vis < 0.05) { showSvg(strike, false); note.hidden = true; return; }
  const i = m.row - 2, y = L.sy + L.sh * (i + 1.5) / NROW, x0 = L.sx + L.sw * COL_EDGE[1], x1 = L.sx + L.sw, rh = L.sh / NROW;
  showSvg(strike, true); strike.style.opacity = vis;
  const [ln, pa] = strike.children; ln.setAttribute('x1', x0); ln.setAttribute('x2', x1); ln.setAttribute('y1', y); ln.setAttribute('y2', y);
  if (!strike.dataset.armed) { // the merge draws itself; the question waits for the drawing to finish (an event, not a timer)
    strike.dataset.armed = '1'; const len = x1 - x0; ln.style.strokeDasharray = len; ln.style.strokeDashoffset = reduced ? 0 : len; void ln.getBoundingClientRect(); ln.style.strokeDashoffset = 0;
    Promise.allSettled(ln.getAnimations().map(an => an.finished)).then(() => { S.mergeDone = true; shownDoubt = '__'; relayout(); renderDoubt(); });
  }
  pa.setAttribute('d', `M${x0 - 8},${y - rh} h-8 v${rh} h8`);
  const first = note.hidden; note.hidden = false; note.textContent = mergeNote(); note.style.opacity = vis;
  note.style.setProperty('--mx', Math.round(x0 + 14)); note.style.setProperty('--my', Math.round(y - rh * 0.62 - 12));
  if (first && !note.dataset.new) intro(note);
}
// ---------- the persistent echo ----------
let lastStatus = '';
function setStatus(txt) { if (txt !== lastStatus) { lastStatus = txt; els.status.textContent = txt; } }
function dominant() {
  const w = params.w; let k = 0; for (let i = 1; i < 4; i++) if (w[i] > w[k]) k = i;
  const enter = S.dom >= 0 ? 0.55 : 0.82; return w[k] > enter ? k : -1;
}
function updateStatus() {
  if (S.engine) return;
  const d = dominant();
  if (d !== S.dom) {
    const prev = S.dom; S.dom = d; if (S.msg && prev !== -2) S.msg = null; if (prev === 1 && d !== 1) S.xOn = false;
    if (d >= 0 && d !== 1 && coarse.matches && navigator.vibrate && S.found[KEYS[d]]) { try { navigator.vibrate(12); } catch {} }
  }
  if (S.msg) { setStatus(S.msg.text); return; }
  const anyFound = S.found.columns || S.found.rows || S.found.owners || S.found.decoy;
  let txt;
  const ans = k => (S.answers[k] ? C.doubts[k].result[S.answers[k]] : null);
  if (S.dom === 0 && S.found.columns) txt = ans('fee') ?? t('readout.columns', { n: checks().columns });
  else if (S.dom === 1 && S.found.decoy) txt = S.xOn ? t('decoy_refused', { n: 7 }) : t('live.noise');
  else if (S.dom === 2 && S.found.rows) txt = ans('due') ?? t('readout.rows', { n: checks().rows });
  else if (S.dom === 3 && S.found.owners) txt = (S.answers.owner ? t('readout.owners_answered', { n: reading(S.answers).owners }) : null) ?? t('readout.owners', { names: checks().owners, keys: 6, n: checks().owners });
  else if (S.dom >= 0) txt = ''; // a structure is forming: nothing to say until it has settled
  else txt = anyFound ? t('live.noise') : t('first_screen_hint');
  setStatus(txt);
}

// ---------- per-frame DOM ----------
let lastHz = -1, lastVis = '';
function frameDom(force) {
  const hz = Math.round(S.f);
  if (hz !== lastHz) { lastHz = hz; els.hz.textContent = hz; els.freq.setAttribute('aria-valuetext', `${hz}, ${lastStatus}`); }
  const w = params.w, vis = [smooth(0.3, 0.8, w[0]), smooth(0.3, 0.8, w[2]), smooth(0.3, 0.8, w[3])];
  const key = vis.map(v => v.toFixed(2)).join();
  if (key !== lastVis || force) {
    lastVis = key;
    [[els.mCols, vis[0]], [els.mRows, vis[1]], [els.mOwn, vis[2]]].forEach(([ol, v]) => { const o = S.engine ? 0 : v; ol.style.setProperty('--o', o.toFixed(2)); $$('li', ol).forEach(li => li.style.setProperty('--o', o.toFixed(2))); });
  }
  if (params.w[3] > 0.02 || S.merge > 0.01) { placeOwn(); }
  drawDoubtRing(); drawX(); drawMerge();
  const rv = (S.engine || S.g > 0.5) ? 0 : 1 - Math.max(vis[0], vis[1], vis[2], smooth(0.3, 0.8, w[1]));
  els.raw.style.opacity = rv.toFixed(3); els.raw.style.setProperty('--lift', (1 - rv).toFixed(3));
}
function renderKnobFrame() { renderKnob(); }

// ---------- loop ----------
let running = false, last = 0, acc = 0, frameN = 0, slow = 0, lastMeasure = 0; const STEP = 1000 / 60;
function loop(tm) {
  if (!running) return; requestAnimationFrame(loop);
  const dt = Math.min(50, tm - last); last = tm; acc += dt; let n = 0;
  S.quietT = S.quietTarget();
  while (acc >= STEP && n < 4) { stepSpring(); syncParams(); sim.step(params); acc -= STEP; n++; }
  if (acc > STEP * 5) acc = 0;
  if (n) {
    sim.draw(params); frameN++; renderKnob(); frameDom(); updateStatus(); updateAudio();
    if (tm - lastMeasure >= 105) { lastMeasure = tm; measure(false); }
    if (frameN % 6 === 0) updateMasks();
    if (!dragging && Math.abs(+els.freq.value - Math.round(S.raw)) > 1 && !drag) els.freq.value = Math.round(S.raw);
  }
  slow = slow * 0.95 + dt * 0.05;
  if (frameN > 90 && slow > 30 && sim.count > 12000) { sim.count = sim.count * 0.8; slow = 16; }
}
function start() { if (running || reduced || document.hidden || sim.lost.v) return; running = true; last = performance.now(); requestAnimationFrame(loop); }
function stop() { running = false; }
document.addEventListener('visibilitychange', () => { if (document.hidden) { stop(); suspendAudio(); } else { start(); resumeAudio(); } });

// still states: fast-forward the physics and draw the settled plate
let settleQ = 0;
function requestSettle() { if (settleQ) return; settleQ = requestAnimationFrame(() => { settleQ = 0; settle(); }); }
function settle(steps = 420) {
  S.quietT = S.quietTarget(); for (const k of ['quiet', 'merge', 'acc', 'g', 'out']) S[k] = S[k.length ? k + 'T' : k];
  S.f = magnet(S.raw); S.vel = 0;
  updateMasks(); syncParams(); for (let i = 0; i < steps; i++) sim.step(params);
  sim.draw(params); measure(true); renderKnob(); frameDom(true); updateStatus(); placeOwn(); drawDoubtRing(); drawX();
}

// ---------- resize / relayout ----------
function relayout() { computeL(); placeStatic(); placeTitle(); updateMasks(); if (reduced) requestSettle(); }
function resize() {
  if (narrow !== (innerWidth < 900)) { narrow = innerWidth < 900; renderTags(); }
  const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  relayout(); renderKnob(); if (!running && !sim.lost.v) { syncParams(); sim.draw(params); }
}
addEventListener('resize', resize);
new ResizeObserver(() => renderKnob()).observe(els.track);
canvas.addEventListener('webglcontextlost', () => { ({ sim, canvas } = createPlateSafe(canvas, { count: GRAINS }, true)); resize(); if (reduced) requestSettle(); });

// ---------- audio (default off, user-toggled) and haptics ----------
let AC = null, osc = null, osc2 = null, gain = null;
function ensureAudio() {
  if (AC) return; const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
  AC = new Ctx(); gain = AC.createGain(); gain.gain.value = 0; osc = AC.createOscillator(); osc2 = AC.createOscillator(); osc.type = 'sine'; osc2.type = 'sine';
  osc.connect(gain); osc2.connect(gain); gain.connect(AC.destination); osc.start(); osc2.start();
}
const hzOf = f => 110 * Math.pow(2, (f - F_MIN) / (F_MAX - F_MIN) * 2.2);
function updateAudio() {
  if (!S.sound || !AC) return;
  const w = Math.max(...params.w), speed = Math.min(1, Math.abs(S.vel) * 6);
  const now = AC.currentTime; osc.frequency.setTargetAtTime(hzOf(S.f), now, 0.03); osc2.frequency.setTargetAtTime(hzOf(S.f) * 1.5, now, 0.03);
  gain.gain.setTargetAtTime(0.012 + 0.03 * speed + 0.05 * w * w, now, 0.08);
}
function suspendAudio() { if (AC && AC.state === 'running') AC.suspend(); }
function resumeAudio() { if (AC && S.sound && AC.state === 'suspended') AC.resume(); }
$('#b-sound').addEventListener('click', () => {
  S.sound = !S.sound; soundLabel();
  if (S.sound) { ensureAudio(); AC?.resume(); } else if (AC) { gain.gain.setTargetAtTime(0, AC.currentTime, 0.05); }
});

// ---------- masthead, dialogs, theme ----------
$('#b-theme').addEventListener('click', () => {
  const next = isDark() ? 'light' : 'dark'; root.dataset.theme = next; try { localStorage.setItem('unfold-plate-theme', next); } catch {}
  themeLabel(); syncParams(); if (!running) sim.draw(params);
});
darkQuery.addEventListener('change', () => { themeLabel(); syncParams(); if (!running) sim.draw(params); });
rmQuery.addEventListener('change', () => { reduced = rmQuery.matches; if (reduced) { stop(); requestSettle(); } else start(); });
const about = $('#about'), research = $('#research');
$('#b-about').addEventListener('click', () => about.showModal());
$('#b-research').addEventListener('click', () => { $('#more')?.hidePopover?.(); research.showModal(); });
$('#about-research').addEventListener('click', () => { about.close(); research.showModal(); });
$('#b-more').addEventListener('click', () => {});
$('#more').addEventListener('toggle', e => $('#b-more').setAttribute('aria-expanded', String(e.newState === 'open')));
for (const d of [about, research]) d.addEventListener('click', e => { if (e.target === d) d.close(); });
document.addEventListener('pointerdown', () => { if (document.activeElement?.classList?.contains('skip')) document.activeElement.blur(); });

// ---------- boot ----------
applyCopy(); renderNotches();
els.freq.value = 112;
resize();
if (reduced) {
  // still states: no autonomous motion. The first beat is shown settled and every later beat is reached by keys or buttons.
  placeTitle(); settle(); // the raw sheet and the noise, still. Keys bring every later beat.
} else {
  placeTitle(); start();
  // rule 10: the structure offers itself. If nobody has touched the handle, it tunes to the first resonance once.
  const offer = tm => { if (S.touched) return; if (tm - S.t0 < 900) { requestAnimationFrame(offer); return; } tuneTo(RES.columns.f, true); }; requestAnimationFrame(offer);
}
requestAnimationFrame(() => requestAnimationFrame(() => root.dataset.ready = '1'));

window.__plate = {
  S, params, get sim() { return sim; }, lineStats, get G() { return G; }, intro, tuneTo, setRaw, openEngine, closeEngine, answer, undo, ledger, reading, settle,
  overlay: () => JSON.stringify({ answers: S.answers, tags: $$('.tags button').map(b => b.textContent), answer: els.answer.hidden ? null : $('#ans-s').textContent }),
  get running() { return running; }, get beat() { return S.beat; }, get kind() { return sim.kind; }
};
