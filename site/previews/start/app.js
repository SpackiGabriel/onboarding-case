// Unfold, phase 4: "Start with what you have". A contact list is read in front of you.
// The plate is a pure function of (handle position, answers). The page tunes the handle itself (autopilot);
// any input on the handle takes over within one frame. Reaching the result needs three answers, nothing else.
// All visible strings come from copy.json. All numbers on screen are computed in model.js.
import {
  ROWS, NROWS, LIVE_IDX, DUP_IDX, PERSON_LINES, STOPS, DOUBT_ORDER, OPTIONS, DOUBTS, HEADERS, FIELDS, LETTERS,
  weights, dominant, geom, peopleX, ledger, reading, sheetRow
} from './model.js';
import { createPlateSafe, makeParams, stateOf } from './plate.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const LANG = root.dataset.copy === 'pt' ? 'pt' : 'en';
const LOCALE = LANG === 'pt' ? 'pt-BR' : 'en';
const T0 = performance.now();

// ---------- copy ----------
let C;
try { C = (await (await fetch('copy.json')).json())[LANG]; } catch (e) { C = null; }
if (!C) { document.body.dataset.copy = 'missing'; throw new Error('copy.json missing'); }
const get = (path, o = C) => path.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
const t = (path, vars = {}) => String(get(path) ?? '').replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
const plural = (path, n) => t(path + '.' + (new Intl.PluralRules(LOCALE).select(n) === 'one' ? 'one' : 'other'), { n });
const list = a => new Intl.ListFormat(LOCALE, { style: 'long', type: 'conjunction' }).format(a);
const CITY = { 'São Paulo': 'sao_paulo', Curitiba: 'curitiba', Berlin: 'berlin' };
const cityName = c => (CITY[c] ? t('cities.' + CITY[c]) : c);

// ---------- environment ----------
const rmQuery = matchMedia('(prefers-reduced-motion: reduce)');
const darkQuery = matchMedia('(prefers-color-scheme: dark)');
const coarse = matchMedia('(pointer: coarse)');
let reduced = rmQuery.matches;
const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : darkQuery.matches);
const GRAINS = (coarse.matches || innerWidth < 700) ? 18000 : 34000;
let { sim, canvas } = createPlateSafe($('#sand'), { count: GRAINS });
const params = makeParams();
const MAST = 48;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ease = u => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);

// ---------- state: everything the plate shows is derived from h and answers ----------
const S = {
  h: STOPS.columns, answers: { birthday: null, city: null, person: null },
  merge: 0, qReady: false, ack: '', handoff: 'offer', railOpen: false,
  auto: null, script: null, userMoved: false, userTook: 0, firstQuestionMs: null, firstChangeAfterInput: null,
  trail: [], draws: 0, lastDraw: 0
};
const openQ = () => DOUBT_ORDER.find(k => !S.answers[k]) || null;
const allAnswered = () => !openQ();
let L = null, G = null, narrow = false, vlab = false;
const els = {
  title: $('#title'), flow: $('#flow'), rail: $('#rail'), doubt: $('#doubt'), q: $('#doubt-q'), ev: $('#doubt-ev'), opts: $('#opts'), ref: $('#doubt-ref'),
  ack: $('#ack'), result: $('#result'), caption: $('#caption'), dial: $('#dial'), track: $('#track'), knob: $('#knob'), freq: $('#freq'), raw: $('#raw'),
  mCols: $('#m-cols'), mRows: $('#m-rows'), mPpl: $('#m-ppl'), mCells: $('#m-cells'), gLine: $('#g-line'), gX: $('#g-x'), strike: $('#strike'), live: $('#live')
};
const say = m => { els.live.textContent = ''; requestAnimationFrame(() => { els.live.textContent = m; }); };

// ---------- static copy ----------
function applyCopy() {
  document.title = `${t('masthead.wordmark')} · ${t('title')}`;
  els.title.textContent = t('title');
  $('#dlab').textContent = t('dial_aria'); els.freq.setAttribute('aria-label', t('dial_aria'));
  $('#h-keep').textContent = t('handoff.keep'); $('#h-no').textContent = t('handoff.cancel'); $('#r-work').textContent = t('masthead.work');
  $('#panel-close').textContent = t('close'); $('#about-close').textContent = t('close');
  $('#about-h').textContent = t('about.title'); $('#about-purpose').textContent = t('about.purpose'); $('#about-author').textContent = t('about.author');
  $('#about-comp').textContent = t('about.competencies'); $('#about-prov').textContent = t('about.provenance'); $('#about-repo').textContent = t('about.repo');
  $('#doubt-ref summary').textContent = t('work.ref_label');
  // labels at their referents
  els.mCols.textContent = ''; els.mRows.textContent = ''; els.mPpl.textContent = ''; els.mCells.textContent = '';
  FIELDS.forEach(f => mk(els.mCols, t('columns.' + f)));
  ROWS.forEach((r, i) => { const li = mk(els.mRows, DUP_IDX.includes(i) ? t('merge_caption', { name: r[0] }) : (vlab ? r[0].split(' ')[0] : r[0])); li.dataset.i = i; if (DUP_IDX.includes(i)) li.className = 'merged'; });
  PERSON_LINES.forEach((p, k) => { const li = mk(els.mPpl, p.person.split(' ')[0]); li.dataset.k = k; });
  PERSON_LINES.forEach((p, k) => { if (k < 2) { const li = mk(els.mPpl, ROWS[p.rows[0]][1]); li.className = 'em'; li.dataset.k = k; } });
  [0, 4].forEach(i => { const li = mk(els.mCells, ROWS[i][4]); li.dataset.i = i; });
  buildRaw(); themeLabel();
  $('#stops').textContent = ''; $('#ghosts').textContent = '';
  for (const k of ['columns', 'guess', 'rows', 'people']) {
    const a = document.createElement('i'); a.className = 'stop'; a.style.setProperty('--v', STOPS[k]); $('#stops').append(a);
    const g = document.createElement('i'); g.className = 'ghost'; g.style.setProperty('--v', STOPS[k]); $('#ghosts').append(g);
  }
}
function mk(ol, text) { const li = document.createElement('li'); li.textContent = text; ol.append(li); return li; }
function themeLabel() { $('#b-theme').textContent = isDark() ? t('masthead.theme_light') : t('masthead.theme_dark'); }

// the list as it arrived, faint under the sand
function buildRaw() {
  els.raw.textContent = '';
  ROWS.forEach((r, i) => r.forEach((v, c) => { if (v == null) return; const sp = document.createElement('span'); sp.textContent = v; sp.dataset.i = i; sp.dataset.c = c; els.raw.append(sp); }));
}
function placeRaw() {
  const hash = (a, b) => { let x = (a * 374761393 + b * 668265263) | 0; x = (x ^ (x >>> 13)) * 1274126177 | 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
  $$('span', els.raw).forEach(sp => {
    const i = +sp.dataset.i, c = +sp.dataset.c, jx = (hash(i, c) - 0.5) * 6, jy = (hash(c, i + 9) - 0.5) * 4;
    sp.style.translate = `${(G.colX[c] + 6 + jx).toFixed(1)}px ${(G.rowMid[i] - 5 + jy).toFixed(1)}px`; sp.style.maxWidth = Math.max(20, G.colW - 9) + 'px';
  });
}

// ---------- layout ----------
function computeL() {
  const W = innerWidth, H = innerHeight, wide = W >= 900;
  narrow = !wide; vlab = W <= 620;
  const dialH = narrow && H < 700 ? 70 : 78, capH = 30, pad = wide ? clamp(W * 0.03, 24, 44) : 14, headH = wide ? 40 : (vlab ? (H < 700 ? 56 : 72) : 38);
  const R = {}; let tx, ty, tw, fx, fy, fw, cx, cy, cw, dx, dw;
  if (wide) {
    const sideW = clamp(W * 0.3, 340, 460), gap = 36, sx = pad, sw = W - 2 * pad - sideW - gap;
    R.x0 = sx; R.x1 = sx + sw; R.y0 = MAST + 30 + headH; R.y1 = H - 10 - dialH - capH - 12;
    tx = sx + sw + gap; ty = MAST + 26; tw = sideW; fx = tx; fw = sideW; cx = sx; cw = sw; dx = sx; dw = sw;
    els.title.style.fontSize = ''; 
    els.title.style.setProperty('--tx', tx); els.title.style.setProperty('--ty', ty); els.title.style.setProperty('--tw', tw);
    fy = ty + els.title.offsetHeight + 18; cy = R.y1 + 8;
  } else {
    tx = pad; ty = MAST + (H < 700 ? 4 : 8); tw = W - 2 * pad; fx = pad; fw = W - 2 * pad; cx = pad; cw = fw; dx = pad; dw = fw;
    els.title.style.fontSize = vlab ? (H < 700 ? '26px' : '32px') : '40px';
    els.title.style.setProperty('--tx', tx); els.title.style.setProperty('--ty', ty); els.title.style.setProperty('--tw', tw);
    const tH = els.title.offsetHeight, reserve = H < 700 ? 196 : 214;
    els.flow.style.setProperty('--fw', fw); els.flow.style.setProperty('--fx', fx);
    const fh = Math.max(els.flow.offsetHeight, reserve), bottom = H - 10 - dialH - 6;
    fy = bottom - fh; R.x0 = pad; R.x1 = W - pad; R.y0 = ty + tH + 10 + headH; R.y1 = fy - capH - 6; cy = R.y1 + 6;
    if (R.y1 - R.y0 < 110) R.y1 = R.y0 + 110;
  }
  L = { W, H, R, pad, wide };
  G = geom(R);
  const r = root.style;
  els.flow.style.setProperty('--fx', fx); els.flow.style.setProperty('--fy', fy); els.flow.style.setProperty('--fw', fw);
  els.caption.style.setProperty('--cx', cx); els.caption.style.setProperty('--cy', cy); els.caption.style.setProperty('--cw', cw);
  els.dial.style.setProperty('--dx', dx); els.dial.style.setProperty('--dw', dw);
}
function placeStatic() {
  const R = L.R, ys = (el, x, y) => { el.style.setProperty('--x', x.toFixed(1)); el.style.setProperty('--y', y.toFixed(1)); };
  $$('li', els.mCols).forEach((li, j) => ys(li, G.colX[j], R.y0 - 6));
  $$('li', els.mRows).forEach(li => { const i = +li.dataset.i; ys(li, R.x0, G.rowY[i] - 2); li.textContent = DUP_IDX.includes(i) ? t('merge_caption', { name: ROWS[i][0] }) : (vlab ? ROWS[i][0].split(' ')[0] : ROWS[i][0]); });
  placePeople();
  $$('li', els.mCells).forEach(li => ys(li, G.colX[4] + 4, G.rowMid[+li.dataset.i]));
  els.gLine.setAttribute('x1', G.guessX); els.gLine.setAttribute('x2', G.guessX); els.gLine.setAttribute('y1', R.y0); els.gLine.setAttribute('y2', R.y1);
  const gx = (G.guessX + R.x1) / 2, gy = (R.y0 + R.y1) / 2, s = Math.min(14, (R.x1 - G.guessX) / 2 - 3), [a, b] = els.gX.children;
  a.setAttribute('x1', gx - s); a.setAttribute('y1', gy - s); a.setAttribute('x2', gx + s); a.setAttribute('y2', gy + s); b.setAttribute('x1', gx - s); b.setAttribute('y1', gy + s); b.setAttribute('x2', gx + s); b.setAttribute('y2', gy - s);
  const sy = G.rowY[DUP_IDX[0]]; els.strike.setAttribute('x1', R.x0); els.strike.setAttribute('x2', R.x1); els.strike.setAttribute('y1', sy); els.strike.setAttribute('y2', sy);
  placeRaw(); renderKnob();
}
const pplX = () => peopleX(L.R, S.merge);
function placePeople() {
  const xs = pplX();
  $$('li:not(.em)', els.mPpl).forEach(li => { const k = +li.dataset.k; li.style.setProperty('--x', xs[k].toFixed(1)); li.style.setProperty('--y', (L.R.y0 - 6).toFixed(1)); });
  $$('li.em', els.mPpl).forEach(li => { const k = +li.dataset.k; li.style.setProperty('--x', xs[k].toFixed(1)); li.style.setProperty('--y', (L.R.y0 + 8).toFixed(1)); });
}

// ---------- handle ----------
function renderKnob() {
  const tw = els.track.clientWidth, x = 30 + S.h * (tw - 60) - 28;
  els.knob.style.transform = `translate3d(${x.toFixed(2)}px,2px,0)`;
}
function syncRange() { const v = Math.round(S.h * 100); if (+els.freq.value !== v && document.activeElement !== els.freq) els.freq.value = v; else if (+els.freq.value !== v && S.auto) els.freq.value = v; }
function cancelAuto() { if (S.auto || S.script) { S.auto = null; S.script = null; S.userTook++; settleReady(); } }
function settleReady() { if (!S.qReady) { S.qReady = true; S.ack = ''; renderFlow(); } }
function userSet(h) { cancelAuto(); S.userMoved = true; S.h = clamp(h, 0, 1); S.inputAt = performance.now(); renderFrame(performance.now(), true); }
els.track.addEventListener('pointerdown', () => { cancelAuto(); S.userMoved = true; }, true);
els.freq.addEventListener('keydown', () => { cancelAuto(); S.userMoved = true; }, true);
els.freq.addEventListener('input', () => userSet(+els.freq.value / 100));

function glide(to, ms, then) {
  if (reduced || ms <= 0 || Math.abs(to - S.h) < 0.004) { S.h = to; S.auto = null; then?.(); requestDraw(); return; }
  S.auto = { from: S.h, to, t0: performance.now(), ms, then };
}
function runScript(steps, done) { S.script = { steps, i: -1, done }; nextStep(); }
function nextStep() {
  const sc = S.script; if (!sc) return;
  sc.i++; const st = sc.steps[sc.i];
  if (!st) { S.script = null; sc.done?.(); return; }
  if (st.hold) { S.auto = { from: S.h, to: S.h, t0: performance.now(), ms: st.hold, then: nextStep }; return; }
  S.auto = { from: S.h, to: st.to, t0: performance.now(), ms: st.ms, then: nextStep };
}
function stepAuto(now) {
  const a = S.auto; if (!a) return;
  const u = clamp((now - a.t0) / a.ms, 0, 1); S.h = a.from + (a.to - a.from) * ease(u);
  if (u >= 1) { S.h = a.to; S.auto = null; a.then?.(); }
}
// Space, Enter or a tap on a neutral area: jump to the settled state
function skip() {
  if (!S.auto && !S.script && S.qReady) return;
  const sc = S.script; let to = S.auto ? S.auto.to : S.h;
  if (sc) to = STOPS.columns;
  S.script = null; S.auto = null; S.h = to; settleReady(); requestDraw();
}
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
  const tg = e.target, neutral = tg === document.body || tg === document.documentElement || tg === canvas;
  if (neutral && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); skip(); }
});

// ---------- the sand answers the hand from the first frame (decorative, never required) ----------
canvas.addEventListener('pointerdown', e => { skip(); pushTrail(e); });
canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' && e.buttons === 0) return; pushTrail(e); });
function pushTrail(e) { if (reduced) return; S.trail.push({ x: e.clientX, y: e.clientY, t: performance.now() }); if (S.trail.length > 8) S.trail.shift(); requestDraw(); }
function trailParams(now) {
  S.trail = S.trail.filter(p => now - p.t < 1000);
  return S.trail.map(p => [p.x, p.y, Math.pow(1 - (now - p.t) / 1000, 1.5)]);
}

// ---------- doubts, answers, result ----------
function questionNames(k) { return DOUBTS[k].rows.map(i => ROWS[i][0].split(' ')[0]); }
function renderFlow() {
  renderRail();
  const k = openQ(), prevFocusInFlow = els.flow.contains(document.activeElement);
  const showQ = S.qReady && k, showR = S.qReady && !k, showAck = !S.qReady && S.ack;
  els.ack.hidden = !showAck; els.ack.textContent = showAck ? S.ack : '';
  els.doubt.hidden = !showQ; els.result.hidden = !showR;
  if (showQ) {
    const d = C.doubts[k];
    els.q.textContent = d.prompt; els.ev.textContent = d.evidence; $('p', els.ref).textContent = d.ref; els.ref.open = false;
    els.opts.textContent = '';
    for (const o of OPTIONS[k]) { const b = document.createElement('button'); b.type = 'button'; b.dataset.v = o; b.textContent = d.options[o]; b.addEventListener('click', () => answer(k, o)); els.opts.append(b); }
    if (S.firstQuestionMs == null) S.firstQuestionMs = Math.round(performance.now());
    if (S.lastAnnounced !== k) { S.lastAnnounced = k; say(t('live.doubt', { prompt: d.prompt + ' ' + d.evidence })); }
    if (prevFocusInFlow || S.focusNext) { $('button', els.opts)?.focus({ preventScroll: true }); S.focusNext = false; }
  }
  if (showR) {
    const r = reading(S.answers), n = r.people;
    $('#res-n').textContent = n; $('#res-u').textContent = plural('value.unit', n);
    const cities = list(r.cityList.map(cityName)), withCity = n - r.withoutCity.length;
    const places = r.withoutCity.length ? t('value.places.some', { n: withCity, cities }) : t('value.places.all', { cities });
    const march = r.march.length === 0 ? t('value.march.none') : r.march.length === 1 ? t('value.march.one', { name: r.march[0] }) : t('value.march.many', { n: r.march.length });
    $('#res-s').textContent = `${places} ${march}`;
    $('#offer-t').textContent = t('handoff.text', { n }); const kept = S.handoff === 'kept';
    $('#offer').dataset.kept = kept ? '1' : '0'; if (kept) $('#offer-t').textContent = t('handoff.kept');
    $('#h-no').hidden = S.handoff === 'declined';
    if (S.lastAnnounced !== 'result') { S.lastAnnounced = 'result'; say(t('live.value', { n, sentence: `${places} ${march}` })); }
    if (prevFocusInFlow || S.focusNext) { $('#r-work').focus({ preventScroll: true }); S.focusNext = false; }
  }
  if (!showQ && !showR) S.lastAnnounced = S.lastAnnounced === 'result' || S.lastAnnounced ? S.lastAnnounced : null;
  relayout();
}
function renderRail() {
  els.rail.textContent = '';
  const ks = DOUBT_ORDER.filter(k => S.answers[k]); if (!ks.length) return;
  const collapse = narrow && ks.length >= 2;
  if (collapse) {
    const li = document.createElement('li'); li.className = 'sum'; const b = document.createElement('button'); b.type = 'button';
    b.textContent = plural('rail.count', ks.length) + (S.railOpen ? '' : ' · ' + t('rail.undo')); b.setAttribute('aria-expanded', String(S.railOpen));
    b.addEventListener('click', () => { S.railOpen = !S.railOpen; renderRail(); relayout(); }); li.append(b); els.rail.append(li);
    if (!S.railOpen) return;
  }
  for (const k of ks) {
    const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button';
    const name = C.doubts[k].undo_name[S.answers[k]];
    b.innerHTML = '<span class="a"></span><span class="u"></span>'; $('.a', b).textContent = name; $('.u', b).textContent = '· ' + t('rail.undo');
    b.setAttribute('aria-label', `${t('rail.undo')}: ${name}`); b.addEventListener('click', () => undo(k)); li.append(b); els.rail.append(li);
  }
}
function targetFor() { const k = openQ(); return k ? STOPS[DOUBTS[k].struct] : STOPS.people; }
function answer(k, v) {
  S.answers[k] = v; S.focusNext = true; S.lastAnnounced = null;
  const r = reading(S.answers);
  S.ack = t('doubts.' + k + '.result.' + v, { n: r.people }); S.qReady = false; renderFlow(); say(S.ack);
  const target = targetFor();
  S.merge = S.merge; // eased in the frame loop
  glide(target, 650, () => { S.qReady = true; S.ack = ''; renderFlow(); });
}
function undo(k) {
  S.answers[k] = null; S.focusNext = true; S.lastAnnounced = null; S.handoff = 'offer';
  S.ack = t('live.undone'); S.qReady = false; renderFlow(); say(S.ack);
  glide(targetFor(), 650, () => { S.qReady = true; S.ack = ''; renderFlow(); });
}
$('#h-keep').addEventListener('click', () => { S.handoff = 'kept'; renderFlow(); $('#r-work').focus({ preventScroll: true }); });
$('#h-no').addEventListener('click', () => { S.handoff = 'declined'; renderFlow(); $('#h-keep').focus({ preventScroll: true }); });

// ---------- params: the pure function of (h, answers) ----------
const rowsOfQ = k => DOUBTS[k].rows;
function hotRects(k, w) {
  if (!k) return [];
  const R = L.R, out = [], rows = rowsOfQ(k), col = DOUBTS[k].col, xs = pplX();
  if (w[0] + w[1] > 0.25) rows.forEach(i => out.push([G.colX[col] - 4, G.rowMid[i] - G.rowH * 0.42, G.colX[col] + 4, G.rowMid[i] + G.rowH * 0.42]));
  if (w[2] > 0.25) rows.forEach(i => out.push([R.x0, G.rowY[i] - 4, R.x1, G.rowY[i] + 4]));
  if (w[3] > 0.25) { const lines = new Set(rows.map(i => PERSON_LINES.findIndex(p => p.rows.includes(i)))); if (k === 'birthday' || k === 'person') lines.add(1); lines.forEach(j => out.push([xs[j] - 5, R.y0, xs[j] + 5, R.y1])); }
  return out;
}
function syncParams(now) {
  const w = weights(S.h), sum = w[0] + w[1] + w[2] + w[3];
  const k = S.qReady && !dlgOpen() ? openQ() : null;
  Object.assign(params, {
    res: [L.W, L.H], dpr: Math.min(devicePixelRatio || 1, 2) * (L.W < 700 ? 1.1 : 1.15), time: reduced ? 0 : now / 1000, jit: reduced ? 0 : 1, w, loose: Math.max(0, 1 - sum),
    rect: [L.R.x0, L.R.y0, L.R.x1, L.R.y1], colX: G.colX, guessX: G.guessX, rowY: LIVE_IDX.map(i => G.rowY[i]), pplX: pplX(),
    hot: hotRects(k, w), hotAmp: k ? 1 : 0, quiet: k ? 0.6 : 1, masks: [], dark: isDark(), trail: trailParams(now)
  });
  return w;
}
const dlgOpen = () => !!document.querySelector('dialog[open]');

// ---------- per-frame DOM: labels and caption are functions of the same state ----------
let lastKey = '', lastCap = '';
const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function captionFor(d) {
  const r = reading(S.answers);
  if (d === 'loose') return t('captions.raw');
  if (d === 'columns') return t('captions.columns', { n: HEADERS.length });
  if (d === 'guess') return t('refusal');
  if (d === 'rows') return t('merge_caption', { name: ROWS[DUP_IDX[0]][0] });
  return t('captions.people', { n: r.people });
}
function frameDom(w) {
  const k = S.qReady && !dlgOpen() ? openQ() : null;
  const o = [smooth(0.2, 0.7, w[0] + w[1]), smooth(0.3, 0.8, w[2]), smooth(0.3, 0.8, w[3]), smooth(0.3, 0.8, w[1])].map(v => v.toFixed(2));
  const key = [o.join(), k, S.merge.toFixed(2), S.h.toFixed(3)].join('|');
  const d = dominant(S.h), cap = captionFor(d);
  if (cap !== lastCap) { lastCap = cap; els.caption.textContent = cap; els.freq.setAttribute('aria-valuetext', cap); }
  if (key === lastKey) return; lastKey = key;
  $$('li', els.mCols).forEach(li => li.style.setProperty('--o', o[0]));
  $$('li', els.mRows).forEach(li => { const i = +li.dataset.i, hot = k && rowsOfQ(k).includes(i); li.classList.toggle('hot', !!hot); li.style.setProperty('--o', o[1]); });
  placePeople();
  $$('li', els.mPpl).forEach(li => { const kk = +li.dataset.k, em = li.classList.contains('em'), hot = k && rowsOfQ(k).some(i => PERSON_LINES[kk].rows.includes(i)); li.classList.toggle('hot', !em && !!hot); li.style.setProperty('--o', em ? (+o[2] * (1 - S.merge)).toFixed(2) : (kk === 1 ? (+o[2] * (1 - S.merge)).toFixed(2) : o[2])); });
  $$('li', els.mCells).forEach(li => li.style.setProperty('--o', k === 'birthday' ? o[0] : '0'));
  els.gLine.style.opacity = (+o[3] * 0.9).toFixed(2); els.gX.style.opacity = o[3];
  els.strike.style.opacity = o[1];
  els.raw.style.setProperty('--ro', (0.12 + 0.6 * (1 - smooth(0.3, 0.9, w[2] + w[3]))).toFixed(2));
}

// ---------- loop ----------
let running = false, drawQ = 0, slow = 0, last = 0, frameN = 0;
function renderFrame(now, sync) {
  stepAuto(now);
  const tgt = S.answers.person === 'same' ? 1 : 0; S.merge = reduced ? tgt : S.merge + (tgt - S.merge) * 0.18; if (Math.abs(S.merge - tgt) < 0.004) S.merge = tgt;
  const w = syncParams(now); frameDom(w); renderKnob(); syncRange();
  sim.draw(params); S.draws++; S.lastDraw = performance.now();
}
function loop(now) { if (!running) return; requestAnimationFrame(loop); const dt = now - last; last = now; renderFrame(now); frameN++; slow = slow * 0.95 + dt * 0.05; if (frameN > 90 && slow > 34 && sim.count > 10000) { sim.count = sim.count * 0.8; slow = 16; } }
function start() { if (running || reduced || document.hidden || sim.lost.v) return; running = true; last = performance.now(); requestAnimationFrame(loop); }
function stop() { running = false; }
function requestDraw() { if (running) return; if (drawQ) return; drawQ = requestAnimationFrame(() => { drawQ = 0; renderFrame(performance.now()); }); }
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });

// ---------- resize / relayout ----------
function relayout() { computeL(); placeStatic(); if (!running) requestDraw(); }
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  computeL(); applyLabelsForSize(); placeStatic(); computeL(); placeStatic(); requestDraw();
}
let lastVlab = null;
function applyLabelsForSize() { if (lastVlab !== vlab) { lastVlab = vlab; } }
addEventListener('resize', resize);
new ResizeObserver(() => renderKnob()).observe(els.track);
canvas.addEventListener('webglcontextlost', () => { ({ sim, canvas } = createPlateSafe(canvas, { count: GRAINS }, true)); resize(); });

// ---------- panel: work, why, case, research (one native dialog, four tabs) ----------
const panel = $('#panel'), about = $('#about');
const TABS = ['work', 'why', 'case', 'research'];
let curTab = 'work';
function buildTabs() {
  const tl = $('#tabs'); tl.textContent = '';
  TABS.forEach(id => {
    const b = document.createElement('button'); b.type = 'button'; b.role = 'tab'; b.id = 'tab-' + id; b.textContent = t('masthead.' + id); b.setAttribute('aria-selected', 'false'); b.tabIndex = -1;
    b.addEventListener('click', () => selectTab(id));
    b.addEventListener('keydown', e => {
      const i = TABS.indexOf(id); let j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % 4; else if (e.key === 'ArrowLeft') j = (i + 3) % 4; else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = 3;
      if (j != null) { e.preventDefault(); selectTab(TABS[j]); $('#tab-' + TABS[j]).focus(); }
    });
    tl.append(b);
  });
}
function selectTab(id) {
  curTab = id; fillPanel(id);
  TABS.forEach(x => { const sel = x === id, b = $('#tab-' + x); b.setAttribute('aria-selected', String(sel)); b.tabIndex = sel ? 0 : -1; $('#tp-' + x).hidden = !sel; });
  $('#panel-h').textContent = t('masthead.' + id);
}
function openPanel(id, from) { if (dlgOpen()) return; selectTab(id); panel.showModal(); say(t('live.panel_open', { panel: t('masthead.' + id) })); S.panelFrom = from; requestDraw(); }
panel.addEventListener('close', () => { say(t('live.panel_closed')); requestDraw(); });
for (const d of [panel, about]) d.addEventListener('click', e => { if (e.target === d) d.close(); });
$('#b-work').addEventListener('click', e => openPanel('work', e.currentTarget));
$('#r-work').addEventListener('click', e => openPanel('work', e.currentTarget));
for (const id of ['why', 'case', 'research']) $('#b-' + id).addEventListener('click', e => { $('#more')?.hidePopover?.(); openPanel(id, e.currentTarget); });
$('#b-about').addEventListener('click', () => { $('#more')?.hidePopover?.(); about.showModal(); });
$('#more').addEventListener('toggle', e => $('#b-more').setAttribute('aria-expanded', String(e.newState === 'open')));
$('#b-theme').addEventListener('click', () => { const next = isDark() ? 'light' : 'dark'; root.dataset.theme = next; try { localStorage.setItem('unfold-start-theme', next); } catch {} themeLabel(); requestDraw(); });
darkQuery.addEventListener('change', () => { themeLabel(); requestDraw(); });

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const parseRef = r => ({ c: r.charCodeAt(0) - 65, row: parseInt(r.slice(1), 10) });
const expandCells = tok => { const [a, b] = tok.split(':'); const A = parseRef(a), B = b ? parseRef(b) : A, out = []; for (let c = Math.min(A.c, B.c); c <= Math.max(A.c, B.c); c++) for (let r = Math.min(A.row, B.row); r <= Math.max(A.row, B.row); r++) out.push(LETTERS[c] + r); return out; };
function fillPanel(id) {
  const host = $('#tp-' + id); host.textContent = '';
  if (id === 'work') {
    const LED = ledger();
    host.append(el('p', 'sec', t('work.title')));
    const tally = el('ul', 'tally');
    for (const [kind, n] of [['checks', LED.checks.n], ['refused', LED.refused.length], ['merged', LED.merged.length], ['asked', LED.asked.length]]) {
      const li = el('li'); li.dataset.k = kind; li.append(el('b', '', n), el('span', '', plural('work.ledger.' + kind, n).replace(String(n), '').trim())); tally.append(li);
    }
    host.append(tally);
    const rows = [
      ...LED.checks.steps.map(s => ({ label: t('work.steps.' + s.step + '.label'), ref: t('work.steps.' + s.step + '.ref'), cells: s.cells.join(' ') })),
      ...LED.refused.map(r => ({ label: t('work.steps.validatePlan.label'), ref: t('work.steps.validatePlan.ref'), cells: '' })),
      ...LED.merged.map(m => ({ label: t('work.steps.mergeExactRows.label', { name: m.name }), ref: t('work.steps.mergeExactRows.ref', { row: m.row, of: m.ofRow }), cells: m.cells, merged: m.row })),
      ...LED.asked.map(a => ({ label: t('work.steps_asked.' + a.step + '.label'), ref: t('work.steps_asked.' + a.step + '.ref'), cells: a.cells, ask: true }))
    ];
    const ul = el('ul', 'steps');
    for (const r of rows) {
      const li = el('li'), b = el('button'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.dataset.cells = r.cells;
      b.append(el('span', 's', r.label), el('span', 'c', r.ref));
      b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; $$('button', ul).forEach(x => x.setAttribute('aria-pressed', 'false')); $$('.sheet .hl', host).forEach(c => c.classList.remove('hl')); b.setAttribute('aria-pressed', String(on)); if (on && r.cells) for (const tok of r.cells.split(' ')) for (const ref of expandCells(tok)) $(`[data-ref="${ref}"]`, host)?.classList.add('hl'); });
      li.append(b); ul.append(li);
    }
    host.append(ul);
    // the real sheet, as typed, with the cells that raised a question marked
    const wrap = el('div', 'sheetscroll'), tb = el('table', 'sheet'); tb.append(el('caption', '', t('table_caption')));
    const th = el('tr'); th.append(el('th', '', '')); FIELDS.forEach((f, c) => { const h = el('th', '', t('table_headers.' + f)); h.scope = 'col'; th.append(h); }); const tbh = el('thead'); tbh.append(th); tb.append(tbh);
    const body = el('tbody'), askCells = new Set(LED.asked.flatMap(a => a.cells.split(' ').flatMap(expandCells)));
    ROWS.forEach((r, i) => { const tr = el('tr', DUP_IDX.includes(i) ? 'dup' : ''); const rh = el('th', '', sheetRow(i)); rh.scope = 'row'; tr.append(rh); r.forEach((v, c) => { const td = el('td', askCells.has(LETTERS[c] + sheetRow(i)) ? 'ask' : '', v ?? ''); td.dataset.ref = LETTERS[c] + sheetRow(i); tr.append(td); }); body.append(tr); });
    tb.append(body); wrap.append(tb); host.append(wrap, el('p', 'sec', t('work.note')));
  } else if (id === 'why') {
    for (const e of C.why.entries) {
      const d = el('div', 'ent'); d.append(el('h2', '', e.principle));
      const p = el('p'); p.append(el('span', 'tag', t('why.moment_label')), ' ', e.moment); d.append(p);
      if (e.id === 'overrule') { const ks = DOUBT_ORDER.filter(k => S.answers[k]); if (ks.length) { const q = el('p', 'lived'); q.textContent = `${t('evidence.from_list')}: ${list(ks.map(k => C.doubts[k].undo_name[S.answers[k]]))}`; d.append(q); } }
      const m = el('p', 'meta'); m.append(el('span', '', `${t('investigation.strength')}: ${t('investigation.strengths.' + e.strength)}`), el('span', '', `${t('investigation.source')}: ${e.source}`)); d.append(m); host.append(d);
    }
  } else if (id === 'case') {
    host.append(el('span', 'tag', t('evidence.application')), el('p', '', C.case.lede));
    for (const p of C.case.pairs) { const r = el('div', 'pair'); r.append(el('b', '', p.demo), el('span', '', p.app)); host.append(r); }
    host.append(el('p', 'sec', C.case.provenance));
  } else {
    for (const e of C.investigation.entries) {
      const d = el('div', 'ent'); d.append(el('h2', '', e.topic));
      const m = el('p', 'meta'); for (const x of [t('evidence.' + e.kind), `${t('investigation.strength')}: ${t('investigation.strengths.' + e.strength)}`, `${t('investigation.source')}: ${e.source}`]) m.append(el('span', '', x));
      d.append(m, el('p', '', e.finding)); host.append(d);
    }
    const nb = el('div', 'not'); nb.append(el('h2', '', C.investigation.not_title)); const ul = el('ul'); C.investigation.not_items.forEach(x => ul.append(el('li', '', x))); nb.append(ul); host.append(nb);
  }
}

// ---------- boot ----------
applyCopy(); buildTabs();
els.freq.value = Math.round(S.h * 100);
resize();
S.lastVlabApplied = vlab;
if (reduced) { S.qReady = true; renderFlow(); requestDraw(); }
else {
  start(); renderKnob();
  // one short ghost demonstration: the handle moves by itself, the plate re-forms, then the first question arrives.
  runScript([{ hold: 450 }, { to: STOPS.guess, ms: 620 }, { hold: 650 }, { to: STOPS.columns, ms: 620 }], () => { S.qReady = true; renderFlow(); });
}
rmQuery.addEventListener('change', () => { reduced = rmQuery.matches; if (reduced) { stop(); S.script = null; S.auto = null; settleReady(); requestDraw(); } else start(); });
requestAnimationFrame(() => requestAnimationFrame(() => { root.dataset.ready = '1'; }));

window.__start = {
  S, params, get sim() { return sim; }, get G() { return G; }, get L() { return L; }, STOPS,
  state: () => JSON.stringify({ h: Math.round(S.h * 1000) / 1000, answers: S.answers, merge: S.merge, plate: stateOf(params) }),
  checksum: () => { renderFrame(performance.now()); return sim.checksum(); },
  setH: h => userSet(h), answer, undo, skip, reading, openPanel,
  get kind() { return sim.kind; }, get running() { return running; }
};
