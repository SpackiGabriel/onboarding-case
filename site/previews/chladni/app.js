import { PX, PY, COL_X, ROW_Y, F_MIN, F_MAX, RES, KEYS, ITEMS, ITEM_KEYS, ITEM_NEEDS, weights, ownLines, ownerSplit, reading, checks, OWN_NAMES } from './model.js';
import { createPlateSafe, makeParams, orderOf } from './plate.js';

const S = JSON.parse(document.getElementById('i18n').textContent);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const rmQuery = matchMedia('(prefers-reduced-motion: reduce)');
const darkQuery = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : darkQuery.matches;

// ---------- state ----------
const state = {
  f: 120, found: { columns: false, decoy: false, rows: false, owners: false },
  answers: { fee: null, due: null, owner: null }, sel: null, view: 'ask', hotAmp: { fee: 1, due: 1, owner: 1 }, order: 0, mode: -1
};
const plateEl = $('#plate'), freq = $('#freq'), hzOut = $('#hz');
const GRAINS = (matchMedia('(pointer:coarse)').matches || innerWidth < 600) ? 24000 : 48000;
let { sim, canvas } = createPlateSafe(plateEl, { count: GRAINS });
// if the GPU context is ever lost, carry on with the Canvas2D fallback instead of going blank
function watchLost() { canvas.addEventListener('webglcontextlost', () => { ({ sim, canvas } = createPlateSafe(plateEl, { count: GRAINS }, true)); window.__plate.sim = sim; resize(); if (reduced) settle(); }); }
if (sim.kind === 'webgl2') watchLost();
const params = makeParams();
let reduced = rmQuery.matches;
let dpr = 1, px = 1.5;

// ---------- layout ----------
function resize() {
  const r = canvas.getBoundingClientRect(); if (!r.width) return;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  px = dpr * Math.max(0.9, Math.min(1.35, r.width / 640)) * 1.5;
  draw();
}
new ResizeObserver(resize).observe(plateEl);

// ---------- helpers ----------
const live = $('#live');
function say(msg) { live.textContent = ''; requestAnimationFrame(() => { live.textContent = msg; }); }
const fmt = new Intl.NumberFormat(S.locale, { maximumFractionDigits: 0 });
const resName = k => ({ columns: S.res_names[0], rows: S.res_names[1], owners: S.res_names[2] }[k]);
const narrow = matchMedia('(max-width:560px)');
const OWN_KEYS = ['PK-4471', 'PK-9026', 'PK-2208', 'PK-3157', 'PK-6640', 'PK-1893'];
let showRent = false, rentBy = {};
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------- params ----------
function syncParams(dt = 1) {
  const f = state.f;
  params.f = f; params.dark = isDark();
  params.w = weights(f);
  params.own = ownLines(f);
  params.red = [COL_X[2], ROW_Y[5], params.own[0], params.own[1]];
  const wSum = params.w[0] + params.w[2] + params.w[3];
  const present = Math.min(1, wSum * 1.4);
  for (const k of ITEM_KEYS) {
    const target = state.answers[k] ? 0 : 1;
    const a = state.hotAmp[k];
    state.hotAmp[k] = reduced ? target : a + (target - a) * Math.min(1, 0.045 * dt);
    if (Math.abs(state.hotAmp[k] - target) < 0.004) state.hotAmp[k] = target;
  }
  const calm = 1 - params.w[3];
  const hx = (cell, own) => own ? COL_X[2] * (1 - params.w[3]) + params.own[1] * params.w[3] : COL_X[cell.col];
  const h = [];
  const feeA = state.hotAmp.fee * present * calm, dueA = state.hotAmp.due * present * calm, ownA = state.hotAmp.owner * present;
  h.push([COL_X[4], ROW_Y[5], feeA]);
  for (const r of [5, 6, 9]) h.push([COL_X[5], ROW_Y[r], dueA]);
  h.push([hx(null, true), ROW_Y[2], ownA]);
  params.hot = h;
}

// ---------- draw & loop ----------
function draw() { if (!sim.lost.v) sim.draw(params, px); }
let running = false, last = 0, acc = 0, slow = 0, frameN = 0, ticks = 0;
const STEP = 1000 / 60;
function loop(t) {
  if (!running) return;
  requestAnimationFrame(loop);
  const dt = Math.min(50, t - last); last = t; acc += dt;
  let n = 0;
  while (acc >= STEP && n < 2) { syncParams(1); sim.step(params); acc -= STEP; n++; }
  if (acc > STEP * 3) acc = 0;
  if (n) { draw(); frameN++; if (frameN % 24 === 0) measure(); }
  // adapt grain count if the GPU cannot keep up
  slow = slow * 0.95 + dt * 0.05;
  if (frameN > 90 && slow > 26 && sim.count > 8000) { sim.count = sim.count * 0.7; slow = 16; }
}
function start() { if (running || reduced || document.hidden || sim.lost.v) return; running = true; last = performance.now(); requestAnimationFrame(loop); }
function stop() { running = false; }
document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
new IntersectionObserver(es => { es[0].isIntersecting ? start() : stop(); }, { threshold: 0 }).observe(plateEl);

// fast-forward the physics and draw the settled plate: the no-motion equivalent
function settle(steps = 300) {
  syncParams(1);
  for (let i = 0; i < steps; i++) { syncParams(1); sim.step(params); }
  draw(); measure(true);
}

// ---------- measurement ----------
function measure(sync = false) {
  const m = Math.min(sim.count, 2400);
  let o;
  if (sync) { o = { mode: params.w.indexOf(Math.max(...params.w)), order: 1 }; if (params.w[o.mode] < 0.3) o = { mode: -1, order: 0 }; } // settled by construction
  else { const buf = sim.readAsync(m); if (!buf) return; o = orderOf(buf, m, params); }
  state.order = o.order; state.mode = o.mode;
  const k = KEYS[o.mode];
  if (k && params.w[o.mode] > 0.82 && o.order > 0.5) {
    if (k === 'decoy') {
      if (!state.found.decoy) { state.found.decoy = true; say(S.live_refused); renderUI(); }
    } else if (!state.found[k]) {
      state.found[k] = true; say(S.live_found.replace('{x}', resName(k))); renderUI();
    }
  }
}

// ---------- UI ----------
const modeEl = $('#mode'), readingEl = $('#reading'), checkEl = $('#check');
function currentKey() {
  const w = params.w; let k = 0, m = 0; for (let i = 0; i < 4; i++) if (w[i] > m) { m = w[i]; k = i; }
  return m > 0.72 ? KEYS[k] : (m > 0.22 ? 'near' : 'idle');
}
let lastKey = '', lastHz = -1;
function renderMode() {
  const key = currentKey();
  if (key !== lastKey) {
    lastKey = key;
    const [a, b, c, v] = S.modes[key];
    const nx = ['columns', 'rows', 'owners'].find(k => !state.found[k]);
    modeEl.textContent = a; readingEl.textContent = (key === 'idle' && nx) ? S.find.replace('{res}', resName(nx).toLowerCase()) : b;
    checkEl.textContent = '';
    if (c) { const t = document.createElement('b'); t.className = 'verdict'; t.dataset.v = v; t.textContent = S.verdicts[v]; checkEl.append(t, ' ' + c); }
    modeEl.style.visibility = 'visible';
  }
  const f = Math.round(state.f);
  if (f !== lastHz) {
    lastHz = f; hzOut.textContent = f;
    freq.setAttribute('aria-valuetext', `${f} ${S.fmt_hz}, ${S.modes[key][0]}`);
  }
  const w = params.w;
  plateEl.style.setProperty('--wc', w[0].toFixed(2)); plateEl.style.setProperty('--wr', w[2].toFixed(2)); plateEl.style.setProperty('--wo', w[3].toFixed(2));
  // owner labels follow the split
  const sp = ownerSplit(state.f), own = params.own;
  showRent = !narrow.matches && ITEM_KEYS.every(k => state.answers[k]) && state.view === 'insight';
  if (showRent) { rentBy = {}; reading(state.answers).keys.forEach(k => { rentBy[k.key] = k.rent; }); }
  $$('.lab.own li').forEach((li, i) => {
    const okafor = i < 2, ni = i < 2 ? 0 : i - 1;
    li.hidden = okafor && i === 1 && sp < 0.5;
    li.classList.toggle('lft', i === 0 && sp >= 0.5 || i === 5);
    li.classList.toggle('low', i === 4);
    li.style.left = (PX(own[i]) * 100) + '%';
    const b = $('b', li), s = $('span', li);
    const nm = OWN_NAMES[ni];
    b.textContent = i === 1 ? '' : (narrow.matches ? (s => s.length > 6 ? s.slice(0, 5) + '.' : s)(nm.split(' ').pop()) : nm);
    s.textContent = okafor ? (sp < 0.5 ? '' : (i === 0 ? '·4471' : '·9026')) : '';
    if (i >= 2) s.textContent = '';
    if (showRent) { const r = rentBy[OWN_KEYS[i]]; s.textContent = r ? fmt.format(r) : ''; s.classList.add('rent'); } else s.classList.remove('rent');
  });
  positionHot();
}
function positionHot() {
  const set = (el, x, y) => { el.style.setProperty('--x', (PX(x) * 100) + '%'); el.style.setProperty('--y', (PY(y) * 100) + '%'); };
  const w3 = params.w[3];
  set($('.hot[data-item=fee]'), COL_X[4], ROW_Y[5]);
  set($('.hot[data-item=due]'), COL_X[5], ROW_Y[6]);
  set($('.hot[data-item=owner]'), COL_X[2] * (1 - w3) + params.own[1] * w3, ROW_Y[2]);
}
const avail = k => state.found[ITEM_NEEDS[k]];
const nextLocked = () => ITEM_KEYS.find(k => !avail(k));

function renderUI() {
  const unanswered = ITEM_KEYS.filter(k => !state.answers[k]);
  const answered = ITEM_KEYS.length - unanswered.length;
  // tune buttons
  const nextRes = ['columns', 'rows', 'owners'].find(k => !state.found[k]);
  $$('.tune button').forEach(b => { const k = b.dataset.res; b.dataset.next = String(k === nextRes); b.dataset.found = String(state.found[k]); b.setAttribute('aria-pressed', String(currentKey() === k)); });
  // notches
  const nh = $('#notches');
  nh.innerHTML = KEYS.filter(k => state.found[k]).map(k => `<i class="${k === 'decoy' ? 'no' : ''}" style="--v:${((RES[k].f - F_MIN) / (F_MAX - F_MIN)).toFixed(4)}"></i>`).join('');
  // chips + hot spots
  if (state.sel && (!avail(state.sel))) state.sel = null;
  const open = ITEM_KEYS.find(k => avail(k) && !state.answers[k]);
  if (!state.sel || (!state.manual && state.answers[state.sel] && open)) state.sel = open || ITEM_KEYS.find(k => avail(k)) || null;
  for (const k of ITEM_KEYS) {
    const chip = $(`.chips button[data-item=${k}]`), a = avail(k);
    chip.textContent = S.chips[k];
    chip.setAttribute('aria-disabled', String(!a));
    chip.dataset.done = String(!!state.answers[k]);
    chip.toggleAttribute('aria-current', state.sel === k);
    if (state.sel === k) chip.setAttribute('aria-current', 'true');
    chip.title = a ? '' : S.q_locked.replace('{res}', resName(ITEM_NEEDS[k]));
    const hot = $(`.hot[data-item=${k}]`);
    hot.classList.toggle('locked', !a); hot.setAttribute('aria-disabled', String(!a));
    hot.title = a ? '' : S.q_locked.replace('{res}', resName(ITEM_NEEDS[k]));
    hot.setAttribute('aria-label', S.q[k].legend);
    hot.dataset.done = String(!!state.answers[k]);
    hot.dataset.ans = state.answers[k] ? (S.q[k].ovl[state.answers[k]] || S.chips[k].split(' · ')[1]) : '';
    if (k === 'owner' && state.answers.owner) hot.dataset.ans = state.answers.owner === 'one' ? '1×' : '2×';
    hot.toggleAttribute('aria-current', state.sel === k);
    $(`.qf[data-item=${k}]`).hidden = state.sel !== k || !a;
    $(`.undo[data-undo=${k}]`).hidden = !state.answers[k];
  }
  $('#qcount').textContent = unanswered.filter(avail).length + '/' + ITEM_KEYS.length;
  const nl = nextLocked();
  $('#qhint').textContent = answered === 3 ? S.q_done_all : (nl ? S.q_next.replace('{res}', resName(ITEM_NEEDS[nl])) : '');
  // table
  $('.sheetsec').dataset.sel = state.sel || '';
  $$('.sheet-table td[data-item]').forEach(td => {
    const k = td.dataset.item, ans = state.answers[k];
    td.classList.toggle('is-sel', state.sel === k && avail(k));
    td.dataset.done = String(!!ans);
    const ov = $('.ovl', td);
    if (ov) { ov.hidden = !ans; if (ans) ov.textContent = S.q[k].ovl[ans] || ''; ov.setAttribute('aria-label', S.ovl_label); }
  });
  // insight
  const all = answered === 3;
  const showIns = all && state.view === 'insight';
  $('#insight').hidden = !showIns; $('.view-read').hidden = showIns; $('.ask').hidden = showIns || !state.found.columns;
  if (showIns) renderInsight();
  renderMode();
}

function renderInsight() {
  const r = reading(state.answers), el = $('#insight');
  const dueList = [...r.due].sort((a, b) => (a[0] == null) - (b[0] == null) || a[0] - b[0])
    .map(([d, n]) => d == null ? S.ins_due_unknown.replace('{n}', n) : S.ins_due_item.replace('{d}', d).replace('{n}', n)).join(', ');
  const rows = r.keys.map(k => `<tr${k.owner === 'M. Okafor' ? ' class="okf"' : ''}><th scope="row">${k.key}</th><td>${k.owner}</td><td>${k.units}</td><td>${fmt.format(k.rent)}</td></tr>`).join('');
  const top = r.keys[0];
  el.innerHTML = `<h2>${S.ins_h}</h2>
  <p class="big"><b>${fmt.format(r.rent)}</b> <span>${S.ins_rent}</span></p>
  <p class="sub">${S.ins_line.replace('{units}', r.units).replace('{keys}', r.merged ? checksOwners() : r.owners).replace('{top}', top.key).replace('{amt}', fmt.format(top.rent))}</p>
  <p class="ins-line">${S.ins_due.replace('{list}', dueList)}</p>
  <p class="ins-line">${S.ins_fee.replace('{fee}', fmt.format(r.fee))}</p>
  ${r.merged ? `<p class="ins-line">${S.ins_merge}</p>` : ''}
  <details class="more"><summary>${S.ins_cap}</summary><table class="keytable"><thead><tr><th scope="col">${S.ins_th[0]}</th><th scope="col">${S.ins_th[1]}</th><th scope="col">${S.ins_th[2]}</th><th scope="col">${S.ins_th[3]}</th></tr></thead><tbody>${rows}</tbody></table></details>
  <div class="actions"><button type="button" class="btn" id="keep">${S.keep}</button><button type="button" class="btn ghost" id="revisit">${S.revisit}</button></div>`;
  $('#keep').onclick = () => $('#handoff').showModal();
  $('#revisit').onclick = () => { state.view = 'ask'; renderUI(); $(`.chips button[data-item=${state.sel}]`)?.focus(); };
}
const checksOwners = () => reading({ ...state.answers, owner: 'one' }).owners;

// ---------- controls ----------
function setFreq(v, fromUser = true) {
  state.f = Math.min(F_MAX, Math.max(F_MIN, v));
  if (+freq.value !== Math.round(state.f)) freq.value = Math.round(state.f);
  if (fromUser) cancelTween();
  if (reduced) scheduleSettle();
  syncParams(); renderMode();
}
freq.addEventListener('input', () => setFreq(+freq.value));
let settleT = 0;
function scheduleSettle() { clearTimeout(settleT); settleT = setTimeout(() => { settle(); renderUI(); }, 90); }

// drag across the plate
let drag = null;
plateEl.addEventListener('pointerdown', e => {
  if (e.target.closest('.hot')) return;
  drag = { x: e.clientX, f: state.f, id: e.pointerId, moved: false };
});
plateEl.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x;
  if (!drag.moved && Math.abs(dx) < 4) return;
  if (!drag.moved) { drag.moved = true; retireHint(); try { plateEl.setPointerCapture(e.pointerId); } catch {} }
  setFreq(drag.f + dx / plateEl.clientWidth * (F_MAX - F_MIN) * 0.9);
});
const endDrag = e => { if (drag && e.pointerId === drag.id) drag = null; };
plateEl.addEventListener('pointerup', endDrag); plateEl.addEventListener('pointercancel', endDrag);

// tween the dial (instant under reduced motion)
let tween = 0;
function cancelTween() { cancelAnimationFrame(tween); tween = 0; }
function tuneTo(f, ms = 900) {
  cancelTween();
  if (reduced || ms === 0) { setFreq(f, false); return; }
  const f0 = state.f, t0 = performance.now();
  const stepT = now => { const t = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - t, 3); setFreq(f0 + (f - f0) * e, false); if (t < 1) tween = requestAnimationFrame(stepT); else tween = 0; };
  tween = requestAnimationFrame(stepT);
}
const resFreq = k => RES[k].f;
$$('.tune button').forEach(b => b.addEventListener('click', () => { tuneTo(resFreq(b.dataset.res)); }));

// questions
function select(k, focus) {
  if (!avail(k)) return;
  state.sel = k; state.manual = true; renderUI();
  if (focus) { const r = $(`.qf[data-item=${k}] input:checked`) || $(`.qf[data-item=${k}] input`); r?.focus(); }
}
$$('.chips button').forEach(b => b.addEventListener('click', () => { if (b.getAttribute('aria-disabled') === 'true') { say(b.title); return; } select(b.dataset.item, true); }));
$$('.hot').forEach(b => b.addEventListener('click', () => { if (b.classList.contains('locked')) { say(b.title); return; } select(b.dataset.item, true); }));
$$('.qf input').forEach(inp => inp.addEventListener('change', () => {
  const k = inp.name.slice(2); state.answers[k] = inp.value; state.manual = false;
  say(S.live_answer);
  const nxt = ITEM_KEYS.find(x => avail(x) && !state.answers[x]);
  if (nxt) { state.sel = nxt; }
  if (ITEM_KEYS.every(x => state.answers[x])) { say(S.live_all); state.view = 'insight'; if (Math.abs(state.f - RES.owners.f) > 12) tuneTo(RES.owners.f, 1100); }
  if (reduced) { syncParams(); settle(); }
  const delay = reduced ? 0 : 1300;
  renderUI();
  if (state.view === 'insight' && !reduced) { $('#insight').hidden = true; $('.view-read').hidden = false; $('.ask').hidden = false; clearTimeout(insT); insT = setTimeout(renderUI, delay); }
  else if (nxt) $(`.qf[data-item=${nxt}] input`)?.focus({ preventScroll: true });
  else $(`.qf[data-item=${k}] .undo`)?.focus({ preventScroll: true });
  if (state.view === 'insight' && reduced) $('#keep')?.focus();
}));
let insT = 0;
$$('.undo').forEach(b => b.addEventListener('click', () => {
  const k = b.dataset.undo; state.answers[k] = null; state.view = 'ask'; state.sel = k;
  $$(`.qf[data-item=${k}] input`).forEach(i => (i.checked = false));
  say(S.live_undo); if (reduced) { syncParams(); settle(); } renderUI(); $(`.qf[data-item=${k}] input`)?.focus();
}));

// masthead
const det = $('#investigation');
$('#open-inv').addEventListener('click', () => { det.open = true; det.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); $('summary', det).focus({ preventScroll: true }); });
if (location.hash === '#investigation') det.open = true;
const mast = $('#mast'), menuBtn = $('#menu');
menuBtn.addEventListener('click', () => { const o = mast.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', String(o)); });
const themeBtn = $('#theme');
function themeLabel() { const d = isDark(); themeBtn.textContent = d ? S.theme_to_light : S.theme_to_dark; themeBtn.setAttribute('aria-label', d ? S.theme_aria_light : S.theme_aria_dark); }
themeBtn.addEventListener('click', () => {
  const next = isDark() ? 'light' : 'dark'; root.dataset.theme = next;
  try { localStorage.setItem('unfold-chladni-theme', next); } catch {}
  themeLabel(); syncParams(); draw();
});
darkQuery.addEventListener('change', () => { themeLabel(); syncParams(); draw(); });
rmQuery.addEventListener('change', () => { reduced = rmQuery.matches; if (reduced) { stop(); settle(); } else start(); });
$('#handoff').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close(); });

// first interaction: retire the drag hint, never leave focus parked on the skip link
let touched = false;
['pointerdown', 'keydown'].forEach(ev => plateEl.closest('.stage').addEventListener(ev, () => { touched = true; }, { capture: true }));
const hintEl = $('.drag-hint');
const retireHint = () => hintEl.classList.add('gone');
freq.addEventListener('input', retireHint);
document.addEventListener('pointerdown', () => { if (document.activeElement?.classList.contains('skip')) document.activeElement.blur(); });
$('.skip').addEventListener('click', () => setTimeout(() => document.activeElement?.blur?.(), 0));
// ---------- boot ----------
themeLabel();
resize();
if (reduced) {
  state.f = RES.columns.f; freq.value = state.f; syncParams(); settle(); renderUI();
} else {
  state.f = 112; freq.value = 112; syncParams(); renderUI();
  start();
  // a first, noisy look. If nobody touches the dial, demonstrate one settle after a few seconds.
  setTimeout(() => { if (!touched && !tween && !drag) { retireHint(); tuneTo(RES.columns.f, 2200); } }, 4200);
}
window.__plate = { state, params, sim, settle, tuneTo, setFreq, renderUI, get order() { return state.order; }, kind: sim.kind, checks: checks() };
