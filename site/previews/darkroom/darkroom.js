/* Darkroom: a synthetic rent roll develops in order of certainty.
   Certainty here is not a model's confidence. It is the number of six deterministic checks a row
   passes against its own cells. Rows that fail a check never develop on their own: a person answers. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const T = JSON.parse($('#i18n').textContent);
  const lang = root.lang;
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  const fmt = (n) => n.toLocaleString(lang === 'pt-BR' ? 'pt-BR' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? ''));
  const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

  /* ---------- theme ---------- */
  const themeBtn = $('#theme'); const sysDark = matchMedia('(prefers-color-scheme: dark)');
  const valid = (v) => v === 'light' || v === 'dark';
  let stored = null; try { stored = localStorage.getItem('unfold-theme'); } catch {}
  const qTheme = new URL(location.href).searchParams.get('theme');
  let explicit = valid(qTheme) ? qTheme : valid(stored) ? stored : null;
  function renderTheme() {
    const th = explicit ?? (sysDark.matches ? 'dark' : 'light'); root.dataset.theme = th;
    themeBtn.textContent = th === 'dark' ? T.ui.toLight : T.ui.toDark; themeBtn.setAttribute('aria-label', th === 'dark' ? T.ui.toLightA : T.ui.toDarkA);
    requestFrame();
  }
  themeBtn.addEventListener('click', () => { explicit = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('unfold-theme', explicit); } catch {} renderTheme(); renderStage(false); });
  sysDark.addEventListener('change', renderTheme);
  $$('a[data-lang]').forEach((a) => a.addEventListener('click', () => { try { if (explicit) localStorage.setItem('unfold-theme', explicit); } catch {} }));

  /* ---------- the sheet is the model: read it back out of the DOM table ---------- */
  const tray = $('#tray'), paper = $('#sheet'), canvas = $('#gl');
  const trs = $$('tbody tr', paper), tfoot = $('tfoot tr', paper);
  const rows = trs.map((tr, i) => {
    const c = [...tr.cells].map((td) => td.textContent.trim());
    return { i, tr, unit: c[0], owner: c[1], rent: c[2], fee: c[3], key: c[4], dev: 0, res: 0, cur: -1 };
  });
  const keysByOwner = new Map();
  rows.forEach((r) => { if (r.owner && r.key) { if (!keysByOwner.has(r.owner)) keysByOwner.set(r.owner, new Set()); keysByOwner.get(r.owner).add(r.key); } });
  const seen = new Set();
  const stag = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  rows.forEach((r) => {
    const std = /^\d{1,3}(,\d{3})*\.\d{2}$/.test(r.rent), eu = /^\d{1,3}(\.\d{3})*,\d{2}$/.test(r.rent);
    const nu = r.unit.toUpperCase(); const dupFree = !seen.has(nu); seen.add(nu);
    r.checks = {
      unit: /^[A-D]-\d{3}$/.test(r.unit), owner: !!r.owner, rent: std ? 1 : eu ? 0.5 : 0,
      fee: /^\d+(\.\d+)?%$/.test(r.fee), key: !!r.key && keysByOwner.get(r.owner)?.size === 1, dup: dupFree,
    };
    r.score = (r.checks.unit ? 1 : 0) + (r.checks.owner ? 1 : 0) + r.checks.rent + (r.checks.fee ? 1 : 0) + (r.checks.key ? 1 : 0) + (r.checks.dup ? 1 : 0);
    r.group = !r.checks.fee ? (r.fee === '' ? 'fee' : 'ambig') : !r.checks.key ? 'okafor' : (!r.checks.dup || !r.checks.unit) ? 'dup' : null;
    r.rentN = std ? parseFloat(r.rent.replace(/,/g, '')) : parseFloat(r.rent.replace(/\./g, '').replace(',', '.'));
    r.thr = r.group ? 0.44 + stag(r.i) * 0.24 : r.score < 6 ? 0.42 + stag(r.i) * 0.28 : 0.02 + stag(r.i) * 0.22;
    // the evidence column is written by the code that checked it
    r.scoreText = (Number.isInteger(r.score) ? r.score : r.score.toFixed(1)) + '/6'; r.tr.cells[5].textContent = r.scoreText;
  });
  const ORDER = ['fee', 'ambig', 'okafor', 'dup'].filter((g) => rows.some((r) => r.group === g));
  const groupRows = Object.fromEntries(ORDER.map((g) => [g, rows.filter((r) => r.group === g)]));
  const GHOST = 0.3, READY = 0.86;

  /* ---------- state ---------- */
  let D = 0, answers = {}, fixed = false, plain = false, focusG = null;
  const gres = Object.fromEntries(ORDER.map((g) => [g, 0]));
  let agit = 0, agitKick = 0, lights = 0, holding = false, holdStart = 0, holdD0 = 0, autoTo = null, lastInteract = 0, raf = 0, lastT = 0, lastDraw = 0, seedN = 0;
  const range = $('#dev'), out = $('#dev-out'), dial = $('#hold'), status = $('#status');

  const devOf = (r) => {
    if (plain) return 1;
    const base = sm(r.thr, r.thr + 0.14, D);
    return r.group ? base * (GHOST + (1 - GHOST) * gres[r.group]) : base;
  };
  const unresolved = () => ORDER.filter((g) => !answers[g]);
  const ready = () => D >= READY || plain;

  /* ---------- tabs: the safelight-red question on each held row ---------- */
  rows.forEach((r) => {
    if (!r.group) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'q'; b.hidden = true; b.dataset.g = r.group;
    b.setAttribute('aria-label', fill(T.ui.askRow, { unit: r.unit })); b.innerHTML = '<span aria-hidden="true">?</span>';
    b.addEventListener('click', () => { focusG = r.group; renderStage(true); });
    r.tr.cells[0].prepend(b); r.q = b; r.tr.dataset.g = r.group;
  });

  /* ---------- totals / insight, computed from the sheet and the answers ---------- */
  function totals() {
    let rent = 0, fees = 0, leases = 0; const keys = new Set(), owners = new Set();
    rows.forEach((r) => {
      if (r.group === 'dup' && answers.dup === 'once') return;
      let rate = r.checks.fee ? parseFloat(r.fee) / 100 : 0;
      if (r.group === 'fee') rate = { '8': .08, '10': .10, none: 0 }[answers.fee] ?? 0;
      if (r.group === 'ambig') rate = { '8': .08, '0.08': .0008 }[answers.ambig] ?? 0;
      rent += r.rentN; fees += r.rentN * rate; leases++;
      let key = r.key; if (r.group === 'okafor' && answers.okafor === 'same') key = rows.find((x) => x.group === 'okafor').key;
      keys.add(key); owners.add(r.owner);
    });
    return { rent, fees, leases, keys: keys.size, owners: owners.size };
  }

  /* ---------- stage (the left column / the mobile sheet) ---------- */
  const stage = $('#stage'), panes = Object.fromEntries($$('[data-phase]', stage).map((e) => [e.dataset.phase, e]));
  let phaseNow = '';
  const unitsOf = (g) => groupRows[g].map((r) => r.unit);
  function qInfo(g) {
    const R = groupRows[g], q = T.q[g];
    const okRows = rows.filter((r) => r.checks.fee && r.fee === '8%').length;
    const nb = (s) => s.replace(/-/g, '-\u2060');
    const vars = { n: R.length, units: nb(unitsOf(g).join(', ')), unit: nb(R[0].unit), m: okRows, k1: nb(R[0].key), k2: nb(R[R.length - 1].key), u1: nb(R[0].unit), u2: nb(R[R.length - 1].unit) };
    return { prompt: fill(q.prompt, vars), why: fill(q.why, vars), cells: R.map((r) => `${r.unit} · ${r.owner} · ${fill(q.cell, { fee: r.fee, key: r.key, unit: r.unit })}`), opts: q.opts.map((o) => ({ id: o.id, rec: o.rec, label: fill(o.label, vars) })) };
  }
  function answer(g, id) {
    answers[g] = id; agitKick = 1;
    if (rm.matches) gres[g] = 1;
    const nxt = unresolved(); focusG = nxt[0] || null; renderStage(true); requestFrame();
  }
  function undo(g) { delete answers[g]; focusG = g; fixed = false; agitKick = .6; if (rm.matches) gres[g] = 0; renderStage(true); requestFrame(); }
  function renderStage(moveFocus) {
    const un = unresolved();
    root.classList.toggle('lit', fixed && root.dataset.theme === 'dark');
    const phase = fixed ? 'fixed' : !ready() ? 'hint' : un.length ? 'ask' : 'insight';
    Object.entries(panes).forEach(([k, el]) => { el.hidden = k !== phase; });
    $('main').dataset.phase = phase;
    const dd = phase === 'hint'; const sp = $$('span', dial); sp[0].textContent = dd ? T.dock.d1 : T.ui.dial1; sp[1].textContent = dd ? T.dock.d2 : T.ui.dial2; $('.cap').textContent = dd ? T.dock.cap : T.ui.capDone;
    if (phase === 'ask') {
      const g = un.includes(focusG) ? focusG : un[0]; focusG = g;
      const info = qInfo(g), el = panes.ask, idx = ORDER.indexOf(g) + 1;
      $('.qno', el).textContent = fill(T.ui.qOf, { i: idx, n: ORDER.length }) + ' · ' + T.q[g].kind;
      $('.qprompt', el).textContent = info.prompt;
      $('.qcells', el).innerHTML = info.cells.map((c) => `<li>${c.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</li>`).join('');
      $('.qwhy', el).textContent = info.why;
      const box = $('.qopts', el); box.replaceChildren(...info.opts.map((o) => { const b = document.createElement('button'); b.type = 'button'; b.className = o.rec ? 'opt rec' : 'opt'; const s1 = document.createElement('span'); s1.textContent = o.label; b.append(s1); if (o.rec) { const tg = document.createElement('small'); tg.textContent = T.ui.suggested; b.append(tg); } b.addEventListener('click', () => answer(g, o.id)); return b; }));
      const st = $('.steps', el); st.replaceChildren(...ORDER.map((x, xi) => { const li = document.createElement('li'); const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', (xi + 1) + ' ' + T.q[x].short); const nn = document.createElement('b'); nn.textContent = xi + 1; const lb = document.createElement('span'); lb.className = 'lb'; lb.textContent = ' ' + T.q[x].short; b.append(nn, lb); const done = !!answers[x]; li.className = done ? 'done' : x === g ? 'cur' : ''; if (x === g) b.setAttribute('aria-current', 'step'); b.disabled = done; b.addEventListener('click', () => { focusG = x; renderStage(true); }); li.append(b); return li; }));
    }
    if (phase === 'insight') {
      const t = totals(), el = panes.insight;
      $('.n-fees', el).textContent = fmt(t.fees); $('.n-rent', el).textContent = fmt(t.rent);
      $('.n-line', el).textContent = fill(T.ui.line, { l: t.leases, k: t.keys, o: t.owners });
      $('.n-foot', el).textContent = fill(T.ui.foot, { a: ORDER.length });
    }
    if (phase === 'fixed') $('.n-fixed', panes.fixed).textContent = fill(T.ui.fixedText, { a: ORDER.length });
    // answers overlay with undo
    const list = $('#answers'), made = ORDER.filter((g) => answers[g]);
    $('#answers-wrap').hidden = !made.length || phase === 'fixed';
    list.replaceChildren(...made.map((g) => {
      const li = document.createElement('li'); const o = T.q[g].opts.find((x) => x.id === answers[g]);
      const span = document.createElement('span'); span.textContent = T.q[g].short + ' → ' + fill(o.short, {}); const b = document.createElement('button'); b.type = 'button'; b.className = 'lnk'; b.textContent = T.ui.undo; b.setAttribute('aria-label', T.ui.undo + ': ' + T.q[g].short); b.addEventListener('click', () => undo(g));
      li.append(span, b); return li;
    }));
    $('#again').hidden = !(D > 0.3 || made.length);
    // tabs & overlay marks
    rows.forEach((r) => {
      if (!r.group) return;
      const open = ready() && !answers[r.group] && !fixed; if (r.q) r.q.hidden = !open;
      r.tr.classList.toggle('answered', !!answers[r.group]); r.tr.classList.toggle('held-open', open);
    });
    // totals row text
    const tt = totals();
    tfoot.cells[1].textContent = fill(T.ui.leases, { l: tt.leases }); tfoot.cells[2].textContent = fmt(tt.rent); tfoot.cells[4].textContent = fill(T.ui.keys, { k: tt.keys });
    // overlay: the answer is drawn over the cell, the original stays in the DOM (<del>) and is never edited
    const k1 = (groupRows.okafor || [{}])[0].key;
    const paint = (cell, orig, shown) => {
      cell.textContent = '';
      if (shown) {
        const ins = document.createElement('ins'); ins.textContent = shown;
        const del = document.createElement('del'); del.textContent = orig || T.ui.empty;
        const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = ' (' + T.ui.originalWas + ' ' + (orig || T.ui.empty) + ')';
        cell.append(ins, del, sr);
      } else cell.append(document.createTextNode(orig));
    };
    rows.forEach((r) => {
      if (!r.group) return; const a = answers[r.group];
      const m = a ? T.q[r.group].marks?.[a] : null; const shown = m ? fill(m, { k1 }) : null;
      if (r.group === 'fee' || r.group === 'ambig') paint(r.tr.cells[3], r.fee, shown);
      if (r.group === 'okafor') paint(r.tr.cells[4], r.key, shown);
      paint(r.tr.cells[5], r.scoreText, a ? T.ui.you : null);
      r.tr.classList.toggle('merged', r.group === 'dup' && a === 'once');
    });
    updateStatus(true);
    if (phaseNow !== phase) { if (mq.matches && phaseNow === 'hint' && phase === 'ask') paper.scrollIntoView({ block: 'start', behavior: rm.matches ? 'auto' : 'smooth' }); if (mq.matches && phase === 'insight') setTimeout(() => { const d = tfoot.getBoundingClientRect().bottom - (innerHeight - dock.offsetHeight - 12); if (d > 0) window.scrollBy({ top: d, behavior: 'auto' }); }, 250); phaseNow = phase; }
    if (moveFocus) { const h = $('h2', panes[phase]); if (h) { h.tabIndex = -1; h.focus({ preventScroll: mq.matches }); } }
  }

  /* ---------- status line (polite, debounced) ---------- */
  let stT = 0, stLast = '', lastTxt = '';
  function updateStatus(now) {
    const read = rows.filter((r) => r.dev > 0.85).length, held = rows.filter((r) => r.group && !answers[r.group]).length;
    const txt = ready() ? fill(T.ui.statusReady, { n: read, t: rows.length, h: held }) : fill(T.ui.status, { n: read, t: rows.length });
    if (txt === lastTxt) return; lastTxt = txt; $('#count').textContent = txt;
    clearTimeout(stT); stT = setTimeout(() => { if (txt !== stLast) { status.textContent = txt; stLast = txt; } }, now ? 200 : 900);
  }

  /* ---------- layout measurement for the shader ---------- */
  let geo = { paper: [0, 0, 1, 1], rowTop: 0, pitch: 1, w: 1, h: 1 };
  function measure() {
    const tr = tray.getBoundingClientRect(), pr = paper.getBoundingClientRect();
    const first = trs[0].getBoundingClientRect(), last = tfoot.getBoundingClientRect();
    geo = { paper: [pr.left - tr.left, pr.top - tr.top, pr.width, pr.height], rowTop: first.top - tr.top, pitch: (last.top - first.top) / trs.length, w: tr.width, h: tr.height };
    if (gl) gl.resize(geo.w, geo.h, Math.min(devicePixelRatio || 1, geo.w < 520 ? 2 : 1.5));
    paper.style.setProperty('--paper-h', pr.height + 'px');
  }

  /* ---------- renderer ---------- */
  const gl = (() => { try { const g = window.DarkroomGL?.create(canvas); if (g) { root.classList.add('gl'); } else root.classList.add('nogl'); return g; } catch { root.classList.add('nogl'); return null; } })();
  let visible = true; new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) requestFrame(); }).observe(tray);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) requestFrame(); });

  function requestFrame() { if (!raf && visible && !document.hidden) { lastT = performance.now(); raf = requestAnimationFrame(frame); } }
  const eps = 0.0015;
  function frame(now) {
    raf = 0; const dt = Math.min(0.25, (now - lastT) / 1000); lastT = now;
    const still = rm.matches;
    let busy = false;
    // hold: advance development
    if (holding) {
      if (still) { if (now - lastStep > 350) { setD(D + 0.07); lastStep = now; } } else setD(D + dt / 5.2);
      busy = D < 1;
    } else if (autoTo !== null) {
      setD(Math.min(autoTo, D + dt / 2.6)); if (D >= autoTo) autoTo = null; else busy = true;
    }
    // answers develop the held rows
    ORDER.forEach((g) => { const tgt = answers[g] ? 1 : 0; if (Math.abs(gres[g] - tgt) > eps) { const sp = still ? 99 : dt / 1.2; gres[g] += Math.sign(tgt - gres[g]) * Math.min(Math.abs(tgt - gres[g]), sp); busy = true; } else gres[g] = tgt; });
    // agitation of the tray
    const tgtA = (holding ? 1 : 0) + agitKick; agitKick = Math.max(0, agitKick - dt * 1.3);
    agit += (Math.min(1, tgtA) - agit) * Math.min(1, dt * 4); if (agit > 0.01) busy = true;
    const tl = fixed ? 1 : 0; if (Math.abs(lights - tl) > eps) { lights += Math.sign(tl - lights) * Math.min(Math.abs(tl - lights), still ? 9 : dt / 1.4); busy = true; }
    applyDev();
    // draw: continuous while busy, otherwise a slow idle shimmer (grain re-seeds ~10/s)
    if (busy || still || now - lastDraw >= 90) { seedN = Math.floor(now / 83) % 997; lastDraw = now; drawGL(now); }
    if (busy) raf = requestAnimationFrame(frame);
    else if (!still && gl) setTimeout(requestFrame, 90);
  }
  let lastStep = 0;
  function applyDev() {
    rows.forEach((r) => { const d = devOf(r); if (Math.abs(d - r.cur) > 0.004) { r.cur = d; r.dev = d; r.tr.style.setProperty('--dev', d.toFixed(3)); } });
    const allRes = ORDER.every((g) => answers[g]) ? Math.min(...ORDER.map((g) => gres[g]), 1) : 0;
    const allAns = ORDER.every((g) => answers[g]); const td = plain ? (allAns ? 1 : 0) : sm(0.8, 0.98, D) * allRes * allRes; if (Math.abs(td - (tfoot.__d ?? -1)) > 0.004) { tfoot.__d = td; tfoot.style.setProperty('--dev', td.toFixed(3)); }
    range.value = Math.round(D * 100); out.textContent = String(Math.round(D * 100)).padStart(2, '0');
    range.setAttribute('aria-valuetext', fill(T.ui.valuetext, { p: Math.round(D * 100), n: rows.filter((r) => r.dev > 0.85).length, t: rows.length }));
    dial.style.setProperty('--p', (D * 100).toFixed(1)); paper.style.setProperty('--d', D.toFixed(3));
    const rd = ready(); if (rd !== readyShown) { readyShown = rd; renderStage(false); } else updateStatus(false);
  }
  let readyShown = false;
  function drawGL(now) {
    if (!gl || plain) return;
    if (gl.lost()) { root.classList.add('nogl'); root.classList.remove('gl'); return; }
    const devs = rows.map((r) => r.dev); devs.push(parseFloat(tfoot.style.getPropertyValue('--dev')) || 0);
    const helds = rows.map((r) => (r.group && !answers[r.group] ? sm(r.thr, r.thr + 0.14, D) * (1 - gres[r.group]) : r.group ? (1 - gres[r.group]) * sm(r.thr, r.thr + .14, D) : 0)); helds.push(0);
    gl.draw({ time: rm.matches ? 3.7 : (now / 1000) % 600, seed: rm.matches ? 3 : seedN, agit, lights, theme: root.dataset.theme === 'light' ? 1 : 0, paper: geo.paper, rowTop: geo.rowTop, pitch: geo.pitch, devs, helds });
  }

  function setD(v) { D = Math.min(1, Math.max(0, v)); }

  /* ---------- controls: hold, tap, range, keyboard ---------- */
  function begin() { if (holding) return; dial.classList.add('touched'); autoTo = null; holding = true; holdStart = performance.now(); holdD0 = D; lastStep = 0; dial.classList.add('on'); requestFrame(); }
  function end() { if (!holding) return; holding = false; dial.classList.remove('on'); if (performance.now() - holdStart < 260) setD(Math.max(D, holdD0 + 0.12)); afterChange(); requestFrame(); }
  function afterChange() { renderStage(false); }
  dial.addEventListener('pointerdown', (e) => { if (e.button > 0) return; lastInteract = performance.now(); try { dial.setPointerCapture(e.pointerId); } catch {} begin(); e.preventDefault(); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => dial.addEventListener(ev, () => { lastInteract = performance.now(); end(); }));
  dial.addEventListener('contextmenu', (e) => e.preventDefault());
  dial.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); lastInteract = performance.now(); if (!e.repeat) begin(); } });
  dial.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); lastInteract = performance.now(); end(); } });
  dial.addEventListener('blur', end);
  dial.addEventListener('click', () => { if (performance.now() - lastInteract > 600) { setD(D + 0.2); afterChange(); requestFrame(); } }); // assistive-technology activation
  range.addEventListener('input', () => { autoTo = null; setD(range.value / 100); requestFrame(); });
  range.addEventListener('change', afterChange);

  $('#plain').addEventListener('click', (e) => {
    plain = !plain; e.currentTarget.setAttribute('aria-pressed', String(plain)); root.classList.toggle('plain', plain);
    if (plain) setD(1); renderStage(false); rows.forEach((r) => { r.cur = -1; }); requestFrame();
  });
  $('#again').addEventListener('click', () => { answers = {}; fixed = false; focusG = null; ORDER.forEach((g) => { gres[g] = 0; }); plain = false; root.classList.remove('plain'); $('#plain').setAttribute('aria-pressed', 'false'); setD(0); rows.forEach((r) => { r.cur = -1; }); readyShown = false; renderStage(false); requestFrame(); $('#hold').focus(); });
  $('#keep').addEventListener('click', () => { fixed = true; agitKick = 1; renderStage(true); requestFrame(); });
  $('#reopen').addEventListener('click', () => { fixed = false; renderStage(true); requestFrame(); });

  /* ---------- investigation dialog ---------- */
  const inv = $('#inv'); let invOpener = null;
  $('#open-inv').addEventListener('click', (e) => { invOpener = e.currentTarget; inv.showModal(); });
  $$('[data-close]', inv).forEach((b) => b.addEventListener('click', () => inv.close()));
  inv.addEventListener('click', (e) => { if (e.target === inv) inv.close(); });
  inv.addEventListener('close', () => invOpener?.focus());

  /* ---------- where the stage lives: left column on desktop, a bottom sheet with the dial on small screens ---------- */
  const mq = matchMedia('(max-width: 899px)'), dock = $('#dock'), slot = $('#stage-slot');
  function place() { if (mq.matches) { tray.append(dock); dock.append(stage); } else { slot.prepend(dock); slot.append(stage); } measure(); requestFrame(); }
  mq.addEventListener('change', place);

  /* ---------- boot ---------- */
  new ResizeObserver(() => { measure(); requestFrame(); }).observe(tray);
  new ResizeObserver(() => { measure(); requestFrame(); }).observe(paper);
  (document.fonts?.ready ?? Promise.resolve()).then(() => { measure(); requestFrame(); });
  addEventListener('resize', () => { measure(); requestFrame(); });
  renderTheme(); place(); renderStage(false); measure();
  if (rm.matches) { $('#step').hidden = false; $('.alt').open = true; }
  $('#step').addEventListener('click', () => { setD(D + 0.1); afterChange(); requestFrame(); });
  const menu = $('#menu'); const syncMenu = () => { menu.open = !mq.matches; menu.classList.toggle('inline', !mq.matches); }; syncMenu(); mq.addEventListener('change', syncMenu);
  setD(0);
  applyDev(); requestFrame();
  window.__darkroom = { setD: (v) => { setD(v); applyDev(); requestFrame(); }, get D() { return D; } };
})();
