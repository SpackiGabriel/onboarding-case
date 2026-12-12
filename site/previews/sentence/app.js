/* Weighted Sentence: pure DOM + CSS font axes. No network, no storage except the theme choice. All data synthetic. */
(() => {
  'use strict';
  const T = window.UNFOLD_T;
  const $ = (s, r = document) => r.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;

  /* ---------- theme (auto -> light -> dark), the choice is the only thing stored ---------- */
  const themeBtn = $('#theme');
  const sys = matchMedia('(prefers-color-scheme: dark)');
  let explicit = null;
  try { const v = localStorage.getItem('unfold-sentence-theme'); if (v === 'light' || v === 'dark') explicit = v; } catch (e) {}
  const paintTheme = () => {
    const th = explicit || (sys.matches ? 'dark' : 'light');
    root.dataset.theme = th;
    themeBtn.textContent = th === 'dark' ? T.ui.toLight : T.ui.toDark;
    themeBtn.setAttribute('aria-label', th === 'dark' ? T.ui.toLightLong : T.ui.toDarkLong);
  };
  themeBtn.addEventListener('click', () => {
    explicit = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('unfold-sentence-theme', explicit); } catch (e) {}
    paintTheme();
  });
  sys.addEventListener('change', paintTheme);
  paintTheme();

  /* ---------- synthetic model (mirrors the DOM table; rows are sheet rows 2..8) ---------- */
  const RENT = [1850, 1920, 1920, 2400, 2150, 1700, 1580];
  const OWNER = ['O', 'O', 'O', 'W', 'W', 'O', 'W'];
  const KEY = ['4471', '4471', '4471', '9022', '7310', '4471', '9022'];
  const cells = (col, ...rs) => rs.map(r => col + r);
  const allRows = [2, 3, 4, 5, 6, 7, 8];
  const money = n => new Intl.NumberFormat(T.fmt.locale, { style: 'currency', currency: T.fmt.cur, maximumFractionDigits: 0 }).format(n);

  const S = { focus: 'all', fee: null, dup: null, due: null, whit: null, q: 'fee', trace: null, step: 'idle' };
  const ORDER = ['fee', 'dup', 'due', 'whit'];
  const open = k => S[k] === null;
  const rowsUsed = () => (S.dup === 'drop' ? [0, 1, 3, 4, 5, 6] : [0, 1, 2, 3, 4, 5, 6]);
  const totalRent = () => rowsUsed().reduce((a, i) => a + RENT[i], 0);
  const rate = () => (S.fee === 'tiny' ? 0.0008 : 0.08);

  /* token = a phrase of the sentence. u = which question it waits on; t = which questions it answers */
  const TOK = [
    { id: 'units', t: 'money trust', u: 'dup', v: () => S.dup || 'raw', src: () => cells('a', ...allRows) },
    { id: 'p1', p: 1 },
    { id: 'amount', t: 'money trust', u: 'dup', v: () => S.dup || 'raw', src: () => cells('e', ...allRows), fill: () => money(totalRent()) },
    { id: 'p2', p: 1 },
    { id: 'owners', t: 'owner trust', u: 'whit', v: () => S.whit || 'raw', src: () => cells('c', ...allRows) },
    { id: 'p3', p: 1 },
    { id: 'okonjo', t: 'owner', src: () => cells('c', 2, 3, 4, 7) },
    { id: 'p4', p: 1 },
    { id: 'onekey', t: 'owner', src: () => cells('d', 2, 3, 4, 7) },
    { id: 'p5', p: 1 },
    { id: 'whit', t: 'owner trust', u: 'whit', src: () => cells('c', 5, 6, 8) },
    { id: 'p6', p: 1 },
    { id: 'twokeys', t: 'owner trust', u: 'whit', v: () => S.whit || 'raw', src: () => cells('d', 5, 6, 8) },
    { id: 'p7', p: 1, t: 'cost' },
    { id: 'fee', t: 'cost trust', u: 'fee', v: () => S.fee || 'raw', src: () => cells('f', ...allRows), fill: () => money(totalRent() * rate()) },
    { id: 'p8', p: 1 },
    { id: 'dupc', t: 'trust', u: 'dup', v: () => S.dup || 'raw', src: () => cells('a', 3, 4).concat(cells('e', 3, 4)) },
    { id: 'p9', p: 1 },
    { id: 'due', t: 'trust', u: 'due', v: () => S.due || 'raw', src: () => cells('g', 6, 7, 8) },
    { id: 'p10', p: 1 }
  ];

  const sent = $('#sentence');
  TOK.forEach((k, i) => {
    const el = document.createElement(k.p ? 'span' : 'a');
    el.className = k.p ? 'p' : 'w';
    if (!k.p) el.href = '#trace';
    if (k.t) el.dataset.t = k.t;
    el.style.setProperty('--i', i);
    k.el = el;
    if (!k.p) {
      k.hint = document.createElement('span');
      k.hint.className = 'sr';
      k.txt = document.createTextNode('');
      el.append(k.txt, k.hint);
      el.addEventListener('click', e => { e.preventDefault(); pick(k); });
    } else k.txt = el;
    sent.append(el);
  });

  const phrase = k => {
    const raw = T.tok[k.id];
    let s = typeof raw === 'string' ? raw : raw[k.v()];
    return s.replace('{amount}', money(totalRent())).replace('{fee}', money(totalRent() * rate())).replace('{due}', T.due[S.due] || '');
  };

  function paintSentence() {
    TOK.forEach(k => {
      const s = phrase(k);
      if (k.p) k.el.textContent = s; else k.txt.nodeValue = s;
      if (!k.p) {
        const unresolved = k.u && open(k.u);
        if (unresolved) k.el.dataset.u = '1'; else delete k.el.dataset.u;
        k.hint.textContent = unresolved ? ' ' + T.ui.unresolvedHint : '';
        if (S.trace === k) k.el.setAttribute('aria-current', 'true'); else k.el.removeAttribute('aria-current');
      }
    });
    sent.dataset.focus = S.focus;
  }

  /* ---------- trace: every word to its source cells ---------- */
  const traceBox = $('#trace');
  const tCap = $('.cap', traceBox), tTxt = $('#trace-text'), tCells = $('#trace-cells');
  function clearHot() { document.querySelectorAll('.sheet .tr').forEach(c => c.classList.remove('tr')); }
  function paintTrace() {
    clearHot();
    tCells.textContent = '';
    if (!S.trace) { tCap.textContent = T.ui.traceCap; tTxt.textContent = T.ui.traceIdle; return; }
    const k = S.trace;
    const list = k.src();
    tCap.textContent = T.ui.traceCap;
    tTxt.textContent = '“' + phrase(k).replace(/\s+/g, ' ') + '” ' + T.ui.traceFrom + ' ' + list.length + ' ' + T.ui.traceCells;
    list.forEach(id => {
      const c = document.getElementById('c-' + id);
      if (!c) return;
      c.classList.add('tr');
      const o = $('.o', c);
      const span = document.createElement('span');
      const b = document.createElement('b'); b.textContent = id.toUpperCase();
      span.append(b, ' ', (o ? o.textContent : c.textContent).trim() || T.ui.emptyCell);
      tCells.append(span);
    });
  }
  function pick(k) {
    S.trace = S.trace === k ? null : k;
    if (k.u && open(k.u)) { S.q = k.u; paintResolver(); }
    paintTrace(); paintSentence();
  }

  /* ---------- question list (native radio group) ---------- */
  document.querySelectorAll('input[name=focus]').forEach(r => r.addEventListener('change', () => {
    S.focus = r.value; paintSentence();
    say(T.focus[r.value]);
  }));

  /* ---------- resolver: one question at a time, bulk for the empty field ---------- */
  const chips = $('#chips'), qbox = $('#qbox'), left = $('#left');
  function paintResolver() {
    const openN = ORDER.filter(open).length;
    left.textContent = openN ? T.ui.openN.replace('{n}', openN) : T.ui.allDone;
    chips.textContent = '';
    ORDER.forEach((k, i) => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.textContent = (i + 1) + ' · ' + T.q[k].chip;
      if (!open(k)) { b.dataset.done = '1'; b.textContent += ' · ' + T.ui.done; }
      if (S.q === k) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', () => { S.q = k; paintResolver(); });
      li.append(b); chips.append(li);
    });
    qbox.textContent = '';
    const Q = T.q[S.q];
    const fs = document.createElement('fieldset'); fs.className = 'q';
    const lg = document.createElement('legend'); lg.textContent = Q.title; fs.append(lg);
    const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = Q.tag; fs.append(tag);
    const why = document.createElement('p'); why.className = 'why'; why.textContent = Q.why; fs.append(why);
    const cur = S[S.q] || Q.proposed;
    Q.opts.forEach(([val, label]) => {
      const l = document.createElement('label'); l.className = 'ans';
      const i = document.createElement('input'); i.type = 'radio'; i.name = 'answer'; i.value = val; i.checked = val === cur;
      l.append(i, label); fs.append(l);
    });
    const row = document.createElement('div'); row.className = 'btns';
    const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'btn';
    ok.textContent = open(S.q) ? T.ui.use : T.ui.change;
    ok.addEventListener('click', () => resolve(S.q, fs.querySelector('input:checked').value));
    row.append(ok);
    if (!open(S.q)) {
      const un = document.createElement('button'); un.type = 'button'; un.className = 'btn ghost'; un.textContent = T.ui.reopen;
      un.addEventListener('click', () => { S[S.q] = null; afterChange(T.ui.reopened); });
      row.append(un);
    }
    fs.append(row);
    qbox.append(fs);
  }
  function resolve(k, v) {
    S[k] = v;
    S.focus = 'trust';
    document.querySelector('input[name=focus][value=trust]').checked = true;
    const nxt = ORDER.find(open); if (nxt) S.q = nxt;
    afterChange(T.q[k].said[v]);
  }
  $('#accept').addEventListener('click', () => {
    ORDER.forEach(k => S[k] = T.q[k].proposed);
    S.focus = 'trust'; document.querySelector('input[name=focus][value=trust]').checked = true;
    afterChange(T.ui.acceptedAll);
  });
  $('#undo').addEventListener('click', () => {
    ORDER.forEach(k => S[k] = null); S.q = 'fee'; S.step = 'idle'; S.trace = null;
    sent.classList.remove('kept');
    afterChange(T.ui.undone);
  });

  /* ---------- overlay on the unchanged sheet ---------- */
  function paintSheet() {
    document.querySelectorAll('.sheet .ov').forEach(n => n.remove());
    document.querySelectorAll('.sheet tr.struck').forEach(n => n.classList.remove('struck'));
    const ov = (id, txt) => { const c = document.getElementById('c-' + id); if (!c) return; const s = document.createElement('span'); s.className = 'ov'; s.textContent = txt; c.append(s); };
    if (S.fee) allRows.forEach(r => ov('f' + r, S.fee === 'pct' ? '= 8 %' : '= 0.08 %'));
    if (S.dup === 'drop') { document.getElementById('r4').classList.add('struck'); ov('a4', T.ui.countedOnce); }
    if (S.due) [6, 7, 8].forEach(r => ov('g' + r, T.due[S.due]));
    if (S.whit) [5, 6, 8].forEach(r => ov('c' + r, T.whitOv[S.whit]));
    $('#overlay-n').textContent = ORDER.filter(k => !open(k)).length;
  }

  /* ---------- insight (a model on synthetic data) ---------- */
  const insight = $('#insight');
  function paintInsight() {
    const done = ORDER.every(k => !open(k));
    insight.hidden = !done;
    $('#hand').hidden = !done;
    if (!done) return;
    const r = rate(), used = rowsUsed();
    const net = i => RENT[i] * (1 - r);
    const sum = f => used.filter(f).reduce((a, i) => a + net(i), 0);
    $('#ins-num').textContent = money(totalRent() * (1 - r));
    $('#ins-fee').textContent = money(totalRent() * r);
    const ul = $('#ins-list'); ul.textContent = '';
    const add = (a, b) => { const li = document.createElement('li'); const x = document.createElement('span'), y = document.createElement('span'); x.textContent = a; y.textContent = b; li.append(x, y); ul.append(li); };
    add('Okonjo Holdings · PK-4471', money(sum(i => OWNER[i] === 'O')));
    if (S.whit === 'two') {
      add('J. Whitlock · PK-9022', money(sum(i => KEY[i] === '9022')));
      add('J. Whitlock · PK-7310', money(sum(i => KEY[i] === '7310')));
    } else add('J. Whitlock · PK-9022 + PK-7310', money(sum(i => OWNER[i] === 'W')));
  }

  /* ---------- handoff: simulated, typographic ---------- */
  const hand = { idle: $('#h-idle'), ask: $('#h-ask'), kept: $('#h-kept') };
  const vt = fn => (document.startViewTransition && !reduce.matches) ? document.startViewTransition(fn) : fn();
  function paintHand() { Object.keys(hand).forEach(k => { hand[k].hidden = S.step !== k; }); }
  $('#keep').addEventListener('click', () => { vt(() => { S.step = 'ask'; paintHand(); }); setTimeout(() => $('#mail').focus(), 60); });
  $('#h-ask').addEventListener('submit', e => {
    e.preventDefault();
    const v = $('#mail').value.trim();
    const who = v.split('@')[0] || T.ui.you;
    $('#kept-name').textContent = who;
    $('#kept-n').textContent = ORDER.filter(k => !open(k)).length;
    vt(() => { S.step = 'kept'; S.focus = 'all'; document.querySelector('input[name=focus][value=all]').checked = true; paintSentence(); paintHand(); });
    sent.scrollIntoView({ block: 'center', behavior: reduce.matches ? 'auto' : 'smooth' });
    setTimeout(() => sent.classList.add('kept'), reduce.matches ? 0 : 450);
    say(T.ui.keptSay);
    setTimeout(() => $('#back').focus({ preventScroll: true }), 900);
  });
  $('#back').addEventListener('click', () => {
    sent.classList.remove('kept'); S.step = 'idle'; paintHand(); $('#keep').focus();
  });

  /* ---------- status line for assistive tech ---------- */
  const status = $('#status');
  function say(msg) { status.textContent = ''; setTimeout(() => { status.textContent = msg; }, 30); }

  function afterChange(msg) {
    paintSentence(); paintResolver(); paintSheet(); paintInsight(); paintTrace(); paintHand();
    if (msg) say(msg);
  }

  /* ---------- arrival: the sentence collapses into place once it is on screen ---------- */
  if (!reduce.matches && 'IntersectionObserver' in window) {
    sent.classList.add('pre');
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { requestAnimationFrame(() => sent.classList.remove('pre')); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(sent);
    setTimeout(() => sent.classList.remove('pre'), 6000);
  }
  afterChange();
})();
