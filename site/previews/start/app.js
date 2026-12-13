// Unfold, phase 4 round 2: "Start with what you have". The sand is the page.
// The equilibrium is a pure function of (handle position, answers); the visual wake is independent.
// The page tunes the handle itself (autopilot);
// any input on the handle takes over within one frame. Reaching the result needs three answers, nothing else.
// All visible strings come from copy.json. All numbers on screen are computed in model.js.
import {
  ROWS, LIVE_IDX, DUP_IDX, PERSON_LINES, MARINA_LINES, STOPS, DOUBT_ORDER, OPTIONS, DOUBTS, HEADERS, FIELDS, LETTERS,
  weights, dominant, geom, peopleX, ledger, reading, sheetRow
} from './model.js';
import { createPlateSafe, makeParams, stateOf } from './plate.js';
import { createWake, createPose } from './motion.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const LANG = root.dataset.copy === 'pt' ? 'pt' : 'en';
const LOCALE = LANG === 'pt' ? 'pt-BR' : 'en-GB';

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
const GROUP = { Work: 'work', Friend: 'friend', Family: 'family' };

// ---------- environment ----------
const rmQuery = matchMedia('(prefers-reduced-motion: reduce)');
const darkQuery = matchMedia('(prefers-color-scheme: dark)');
const coarse = matchMedia('(pointer: coarse)');
let paused = false, reduced = rmQuery.matches;
const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : darkQuery.matches);
const GRAINS = (coarse.matches || innerWidth < 700) ? 22000 : 40000;
let { sim, canvas } = createPlateSafe($('#sand'), { count: GRAINS });
const params = makeParams();
const wake = createWake();
const mergePose = createPose([0], 75);
const questionPose = createPose([0,0,0,0], 42);
const pulsePose = createPose([1], 55);
const pointerPose = createPose([0,0,0], 45);
const manualPose = createPose([0], 55);
let cardPose = null, cardTarget = 0, cardValue = 0, cardShift = 0, cardMax = Infinity;
let clockOffset = 0, frameTrace = null;
const maskLayers = new Map();
let pointerTarget = [0,0,0], pointerAt = -Infinity;
const MAST = 48, DIAL = 96;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ease = u => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);

// ---------- state: everything the plate shows is derived from h and answers ----------
const S = {
  h: STOPS.raw, answers: { birthday: null, city: null, person: null },
  merge: 0, qReady: false, ack: '', handoff: 'offer', railOpen: false,
  auto: null, script: null, userMoved: false, userTook: 0, firstQuestionMs: null, readyMs: null,
  motionAt: performance.now(), trail: [], draws: 0, lastDraw: 0, titleN: 0, titleBg: 0, pointerSeen: false
};
const openQ = () => DOUBT_ORDER.find(k => !S.answers[k]) || null;
let L = null, G = null, narrow = false, vlab = false, anchor = null;
let markRects = [], cardBox = null, labelSafety = [], lastClipKey = '', lastAnnotationKey = '';
const annotationLayers = new Map();
const els = {
  rail: $('#rail'), doubt: $('#doubt'), q: $('#doubt-q'), ev: $('#doubt-ev'), opts: $('#opts'), ref: $('#doubt-ref'), ack: $('#ack'), result: $('#result'), rawcap: $('#rawcap'),
  dial: $('#dial'), track: $('#track'), knob: $('#knob'), freq: $('#freq'), ticks: $('#ticks'), raw: $('#raw'), tagline: $('#tagline'),
  mCols: $('#m-cols'), mRows: $('#m-rows'), mPpl: $('#m-ppl'), mCells: $('#m-cells'), mGuess: $('#m-guess'),
  gridCols: $('#grid-columns'), gridRows: $('#grid-rows'),
  gLine: $('#g-line'), gX: $('#g-x'), strike: $('#strike'), ring: $('#ring'), leader: $('#leader'), live: $('#live')
};
const say = m => { els.live.textContent = ''; requestAnimationFrame(() => { els.live.textContent = m; }); };
const dlgOpen = () => !!document.querySelector('dialog[open]');
const TICKS = [['raw', STOPS.raw, 'dial_value.raw'], ['columns', STOPS.columns, 'dial_value.columns'], ['rows', STOPS.rows, 'dial_value.people'], ['people', STOPS.people, 'dial_value.settled']];

// ---------- static copy ----------
function mk(ol, text) { const li = document.createElement('li'); li.textContent = text; ol.append(li); return li; }
function applyCopy() {
  document.title = `${t('masthead.wordmark')} · ${t('title')}`;
  $('#title').textContent = t('title'); els.tagline.textContent = t('masthead.tagline');
  els.freq.setAttribute('aria-label', t('dial_aria'));
  $('#h-keep').textContent = t('handoff.keep'); $('#r-work').textContent = t('masthead.work'); $('#r-why').textContent = t('masthead.why');
  $('#panel-close').textContent = t('close'); $('#about-close').textContent = t('close');
  $('#about-h').textContent = t('about.title'); $('#about-purpose').textContent = t('about.purpose'); $('#about-author').textContent = t('about.author');
  $('#about-comp').textContent = t('about.competencies'); $('#about-prov').textContent = t('about.provenance'); $('#about-repo').textContent = t('about.repo');
  $('#doubt-ref summary').textContent = t('work.ref_label');
  els.rawcap.textContent = t('captions.raw');
  els.mCols.textContent = ''; els.mRows.textContent = ''; els.mPpl.textContent = ''; els.mCells.textContent = ''; els.mGuess.textContent = '';
  FIELDS.forEach(f => mk(els.mCols, t('columns.' + f)));
  ROWS.forEach((r, i) => { const li = mk(els.mRows, ''); li.dataset.i = i; if (DUP_IDX.includes(i)) li.className = 'merged'; });
  PERSON_LINES.forEach((p, k) => { const li = mk(els.mPpl, p.person.split(' ')[0]); li.dataset.k = k; });
  PERSON_LINES.forEach((p, k) => { if (MARINA_LINES.includes(k)) { const li = mk(els.mPpl, ROWS[p.rows[0]][1]); li.className = 'em'; li.dataset.k = k; } });
  [0, 4].forEach(i => { const li = document.createElement('li'); li.dataset.i = i; li.innerHTML = '<span class="n"></span><span class="v"></span>'; els.mCells.append(li); });
  mk(els.mGuess, t('refusal'));
  buildRaw(); themeLabel(); motionLabel();
  $('#stops').textContent = ''; $('#ghosts').textContent = ''; els.ticks.textContent = '';
  for (const [k, stop, key] of TICKS) {
    const a = document.createElement('i'); a.className = 'stop'; a.style.setProperty('--v', stop); $('#stops').append(a);
    const g = document.createElement('i'); g.className = 'ghost'; g.style.setProperty('--v', stop); $('#ghosts').append(g);
    const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.style.setProperty('--v', stop); b.textContent = t(key);
    b.addEventListener('pointerdown', () => { cancelAuto(); S.userMoved = true; });
    b.addEventListener('click', () => userSet(k === 'raw' ? STOPS.raw : STOPS[k])); els.ticks.append(b);
  }
}
function motionLabel() {
  const b = $('#b-motion'); b.hidden = rmQuery.matches;
  const label = t(paused ? 'masthead.motion_resume' : 'masthead.motion_pause');
  b.setAttribute('aria-label', label); b.title = label;
  document.body.dataset.motion = paused ? 'paused' : 'playing';
}
function themeLabel() { $('#b-theme').textContent = isDark() ? t('masthead.theme_light') : t('masthead.theme_dark'); }

// the list as it arrived, faint under the sand (Name and Birthday only on a phone)
function buildRaw() {
  els.raw.textContent = '';
  ROWS.forEach((r, i) => r.forEach((v, c) => { if (v == null) return; const sp = document.createElement('span'); sp.textContent = c === 3 ? cityName(v) : (c === 5 ? t('groups.' + GROUP[v]) : (vlab && c === 0 ? v.split(' ')[0] : v)); sp.dataset.i = i; sp.dataset.c = c; els.raw.append(sp); }));
}
function placeRaw() {
  const hash = (a, b) => { let x = (a * 374761393 + b * 668265263) | 0; x = (x ^ (x >>> 13)) * 1274126177 | 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
  $$('span', els.raw).forEach(sp => {
    const i = +sp.dataset.i, c = +sp.dataset.c; sp.hidden = vlab && c !== 0 && c !== 4;
    const jx = (hash(i, c) - 0.5) * 4, jy = (hash(c, i + 9) - 0.5) * 3;
    sp.style.translate = `${(G.colX[c] + (vlab ? 17 : 13) + jx).toFixed(1)}px ${(G.rowMid[i] - 6 + jy).toFixed(1)}px`; sp.style.maxWidth = Math.max(20, G.colW - 18) + 'px';
  });
  S.rawRects = $$('span', els.raw).map(sp => { const r = sp.getBoundingClientRect(); return [sp, r.left, r.top, r.right, r.bottom]; });
}

// ---------- layout: the stage is the whole viewport; the plate rectangle is where the structures form ----------
function computeL() {
  const W = innerWidth, H = innerHeight, wide = W >= 900;
  narrow = !wide; vlab = W <= 620;
  const pad = wide ? clamp(W * 0.035, 24, 56) : 14, zone = wide ? clamp(W * 0.27, 300, 400) : 0;
  const headH = wide ? 40 : (vlab ? (H < 700 ? 58 : 72) : 40);
  const R = { x0: pad, x1: Math.round(W - pad - zone), y0: MAST + 36 + headH, y1: H - DIAL - 6 - 16 };
  if (R.y1 - R.y0 < 150) R.y1 = R.y0 + 150;
  const pw = R.x1 - R.x0, dw = wide ? Math.min(W - 2 * pad, 880) : W - 2 * pad, dx = Math.round((W - dw) / 2);
  L = { W, H, R, pad, wide, dw, dx, zone, haze: !vlab, T: { x0: pad, x1: W - pad, y0: R.y0, y1: R.y1 } };
  G = geom(R, L.haze);
  els.dial.style.setProperty('--dx', dx); els.dial.style.setProperty('--dw', dw);
  els.rawcap.style.setProperty('--cx', 0); els.rawcap.style.setProperty('--cw', W); els.rawcap.style.setProperty('--cy', H - DIAL - 6 - 30);
  els.rail.style.setProperty('--rl', R.x0); els.rail.style.setProperty('--rt', MAST - 2); els.rail.style.setProperty('--rw', W - R.x0 - pad);
}
const pplX = () => peopleX(L.R, S.merge);
function placeStatic() {
  const R = L.R, ys = (el, x, y) => { el.style.setProperty('--x', x.toFixed(1)); el.style.setProperty('--y', y.toFixed(1)); };
  $$('li', els.mCols).forEach((li, j) => ys(li, G.colX[j], R.y0 - 6));
  $$('li', els.mRows).forEach(li => { const i = +li.dataset.i; ys(li, R.x0, G.rowY[i] - 2); li.textContent = DUP_IDX.includes(i) ? t('merge_caption', { name: ROWS[i][0] }) : (vlab ? ROWS[i][0].split(' ')[0] : ROWS[i][0]); });
  placePeople();
  $$('li', els.mCells).forEach(li => { const i = +li.dataset.i; ys(li, G.colX[4] + 4, G.rowMid[i]); $('.n', li).textContent = vlab ? ROWS[i][0].split(' ')[0] : ROWS[i][0]; $('.v', li).textContent = ROWS[i][4]; });
  for (const e of [els.gLine, els.gX, els.mGuess]) e.style.display = L.haze ? '' : 'none';
  els.gLine.setAttribute('x1', G.guessX + 2); els.gLine.setAttribute('x2', G.guessX + 2); els.gLine.setAttribute('y1', R.y0); els.gLine.setAttribute('y2', R.y1);
  const gx = (G.guessX + R.x1) / 2, gy = R.y0 + (R.y1 - R.y0) * 0.14, s = Math.min(10, (R.x1 - G.guessX) / 2 - 2), [a, b] = els.gX.children;
  a.setAttribute('x1', gx - s); a.setAttribute('y1', gy - s); a.setAttribute('x2', gx + s); a.setAttribute('y2', gy + s); b.setAttribute('x1', gx - s); b.setAttribute('y1', gy + s); b.setAttribute('x2', gx + s); b.setAttribute('y2', gy - s);
  ys($('li', els.mGuess), gx, gy + s + 8);
  // Hairline traces are derived from the same sheet geometry as the particles.
  // They provide continuity when sand changes from columns to rows, not extra UI.
  const colEdges = [...G.colX, L.haze ? G.guessX : R.x1];
  els.gridCols.setAttribute('d', colEdges.map(x => `M${x},${R.y0}V${R.y1}`).join(' '));
  els.gridRows.setAttribute('d', [R.y0, ...G.rowY].map(y => `M${R.x0},${y}H${L.haze ? G.guessX : R.x1}`).join(' '));
  const sy = G.rowY[DUP_IDX[0]]; els.strike.setAttribute('x1', R.x0); els.strike.setAttribute('x2', R.x1); els.strike.setAttribute('y1', sy); els.strike.setAttribute('y2', sy);
  placeRaw(); cacheMarks(); renderKnob(); placeOver();
}
function placePeople() {
  const xs = pplX();
  $$('li:not(.em)', els.mPpl).forEach(li => { const k = +li.dataset.k; li.style.setProperty('--x', xs[k].toFixed(1)); li.style.setProperty('--y', (L.R.y0 - 6).toFixed(1)); });
  $$('li.em', els.mPpl).forEach(li => { const k = +li.dataset.k; li.style.setProperty('--x', xs[k].toFixed(1)); li.style.setProperty('--y', (L.R.y0 + 8).toFixed(1)); });
}

// the card over the sand sits in clear sand beside its doubt, with a short hairline leader that touches both; one ring on the exact people
function bbox(rs) { return rs.length ? [Math.min(...rs.map(r => r[0])), Math.min(...rs.map(r => r[1])), Math.max(...rs.map(r => r[2])), Math.max(...rs.map(r => r[3]))] : null; }
function placeOver() {
  const R=L.R,W=L.W,H=L.H,dialTop=H-DIAL-6,k=S.qReady?openQ():null;
  const setBox=(el,x,y,w)=>{el.style.setProperty('--ox',Math.round(x));el.style.setProperty('--oy',Math.round(y));el.style.setProperty('--ow',Math.round(w));};
  anchor=null;
  if(!els.result.hidden){
    const w=L.wide?Math.min(640,W*.46):W-2*L.pad;
    setBox(els.result,(W-w)/2,0,w);
    const h=els.result.offsetHeight,y=L.wide?R.y0+((R.y1-R.y0)-h)/2-6:dialTop-h-16;
    setBox(els.result,(W-w)/2,Math.max(MAST+40,y),w);
  }
  if(!els.doubt.hidden){
    const w=L.wide?L.zone-40:W-2*L.pad;
    setBox(els.doubt,0,0,w);
    const h=els.doubt.offsetHeight,poster=k==='birthday'&&weights(S.h)[3]>.5&&!Object.values(S.answers).some(Boolean);
    const x=L.wide?R.x1+40:L.pad,y=L.wide?clamp(R.y1-h+6,MAST+36,H-DIAL-6-h-6):dialTop-h-10;
    setBox(els.doubt,x,y,w);
    cardTarget=Math.round(y);cardMax=H-DIAL-6-h-6;S.cardPoster=poster;
    if(!cardPose||!L.wide||reduced){cardPose=createPose([cardTarget],45);cardValue=cardTarget;}
    cardShift=L.wide?clamp(cardValue,MAST+36,Math.max(MAST+36,cardMax))-cardTarget:0;
    els.doubt.style.transform=`translateY(${cardShift}px)`;
    cardBox=[Math.round(x),cardTarget,Math.round(x)+w,cardTarget+h];
    const hot=poster?[]:hotRects(k,weights(STOPS[DOUBTS[k].struct]));
    anchor={bb:bbox(hot),box:cardBox.slice(),k};
  }
  updateMasks();
}

// Each semantic referent owns a stable SVG layer. Outgoing evidence fades in
// place; the incoming layer cannot borrow its geometry and jump.
function annotationLayer(k){
  if(annotationLayers.has(k))return annotationLayers.get(k);
  const ring=els.ring.cloneNode(false),leader=els.leader.cloneNode(false);
  for(const el of [ring,leader]){
    el.removeAttribute('id');el.removeAttribute('hidden');el.dataset.question=k;
    el.style.opacity=0;els.ring.parentNode.append(el);
  }
  const layer={ring,leader};annotationLayers.set(k,layer);return layer;
}
function syncAnnotations(){
  if(!cardBox)return;
  const [x,y0,x1,y1]=cardBox,y=y0+cardShift,h=y1-y0,R=L.R;
  const vw=params.visualW,qw=params.questionW;
  const key=[L.W,L.H,...cardBox,y.toFixed(2),S.merge.toFixed(4),...vw.map(v=>v.toFixed(4)),...qw.map(v=>v.toFixed(4))].join('|');
  if(key===lastAnnotationKey)return;lastAnnotationKey=key;
  for(let j=0;j<DOUBT_ORDER.length;j++){
    const k=DOUBT_ORDER[j],idx={columns:0,rows:1,people:2}[DOUBTS[k].struct];
    const layer=annotationLayer(k),hot=hotRects(k,weights(STOPS[DOUBTS[k].struct])),bb=bbox(hot);
    const opacity=qw[j]*smooth(.5,.9,vw[idx]);
    if(!bb){layer.ring.style.opacity=0;layer.leader.style.opacity=0;continue;}
    const [l,t,r,b]=bb,pad=12;
    // The ring scales continuously with the actual referent, including merge.
    const small=(1-smooth(.45,.55,(b-t)/(R.y1-R.y0)))*(1-smooth(.85,.95,(r-l)/(R.x1-R.x0)));
    for(const [a,v] of Object.entries({x:l-pad,y:t-pad,width:r-l+2*pad,height:b-t+2*pad,rx:18}))layer.ring.setAttribute(a,v);
    layer.ring.style.opacity=opacity*small;
    let sx,sy,ex,ey,allowed;
    if(L.wide){
      const near=hot.reduce((a,b)=>b[2]>a[2]||(b[2]===a[2]&&b[3]>a[3])?b:a);
      // Connect at the closest point along the actual highlighted strand,
      // so an anchored lower card can still have a short valid leader.
      sy=clamp(y+h/2,near[1],near[3]);
      sx=near[2]+3+9*small;ex=x-6;ey=clamp(sy,y+16,y+h-16);
      allowed=(1-smooth(145,180,Math.abs(ey-sy)))*smooth(0,12,ex-sx);
    }else{
      // Stable referent for the question; fade rather than reselect on crossing.
      const near=hot.reduce((a,b)=>b[3]>a[3]?b:a);
      sx=clamp(L.W/2,near[0],near[2]);sy=near[3]+4+8*small;ex=sx;ey=y+2;
      allowed=smooth(0,22,ey-sy);
    }
    const mx=(sx+ex)/2,my=(sy+ey)/2;
    layer.leader.setAttribute('d',L.wide?`M${sx},${sy} C${mx},${sy} ${mx},${ey} ${ex},${ey}`:`M${sx},${sy} C${sx},${my} ${ex},${my} ${ex},${ey}`);
    layer.leader.style.opacity=opacity*allowed;
  }
}
// clearing halos behind type: the sand parts around everything that must be read
function updateMasks() {
  const out = [], targets = new Map(), add = (key,r,pad=12) => {
    if (!r || r.width<=2 || r.height<=2) return;
    const visible=[r.left-pad,r.top-pad,r.right+pad,r.bottom+pad];
    out.push(visible);
    const shift=key==='doubt'?cardTarget+cardShift:0;
    targets.set(key,[visible[0],visible[1]-shift,visible[2],visible[3]-shift]);
  };
  const vis = e => (e && !e.hidden ? e.getBoundingClientRect() : null);
  const mast=[-10,-40,L.W+10,MAST-6];
  out.push(mast); targets.set('mast',mast);
  add('doubt',vis(els.doubt),16); add('ack',vis(els.ack),12); add('result',vis(els.result),16);
  add('rail',vis(els.rail),8);
  if (!els.rawcap.hidden) add('cap',els.rawcap.getBoundingClientRect(),10);
  add('dial',els.dial.getBoundingClientRect(),4);
  const base = out.slice();
  for (const [key,layer] of maskLayers) layer.on = targets.has(key);
  for (const [key,r] of targets) {
    const old=maskLayers.get(key);
    if(old) { old.rect=r; old.on=true; }
    else maskLayers.set(key,{rect:r,rectPose:createPose(r,35),on:true,pose:createPose([key==='mast'||key==='dial'||(key==='doubt'&&!Object.values(S.answers).some(Boolean))?1:0],35)});
  }
  S.maskRects = out;
  // Immediate exclusion is only a readability safeguard. Visual fade/reveal
  // uses the continuously moving presentation masks every draw.
  labelSafety=[];
  for(const [key,r] of targets){
    if(key==='mast'||key==='dial'||key==='cap'||key==='rail'||key==='doubt'||key==='ack'||key==='result')
      labelSafety.push({key,rect:r});
  }
  syncLabelClipping(true);

}

function cacheMarks(){
  const xs=pplX();
  markRects=$$('.marks li').map(el=>{
    const r=el.getBoundingClientRect(),person=el.parentNode===els.mPpl?+el.dataset.k:null;
    return {el,rect:[r.left,r.top,r.right,r.bottom],person,x:person===null?0:xs[person]};
  });
  lastClipKey='';
}
function gapBetween(a,b){
  return Math.hypot(Math.max(b[0]-a[2],a[0]-b[2],0),Math.max(b[1]-a[3],a[1]-b[3],0));
}
function syncLabelClipping(force=false){
  if(!L)return;
  const y=cardTarget+cardShift,mask=params.masks, xs=pplX();
  const key=[S.merge.toFixed(3),y.toFixed(2),...mask.flat().map(v=>v.toFixed(2))].join('|');
  if(!force&&key===lastClipKey)return;lastClipKey=key;
  const safe=labelSafety.map(({key,rect:r})=>key==='doubt'?[r[0],r[1]+y,r[2],r[3]+y]:r);
  const apply=(el,r)=>{
    if(el.hidden)return;
    const blocked=safe.some(m=>gapBetween(r,m)===0);
    let vis=1;
    for(const m of mask){
      const d=gapBetween(r,m);
      vis*=1-m[4]*(1-smooth(0,22,d));
    }
    for(const m of safe)vis*=smooth(0,16,gapBetween(r,m));
    el.classList.toggle('cl',blocked);el.style.setProperty('--clip',blocked?'0':vis.toFixed(3));
  };
  for(const m of markRects){
    const dx=m.person===null?0:xs[m.person]-m.x;
    apply(m.el,[m.rect[0]+dx,m.rect[1],m.rect[2]+dx,m.rect[3]]);
  }
  for(const [el,l,t,r,b] of S.rawRects||[])apply(el,[l,t,r,b]);
  const sy=G.rowY[DUP_IDX[0]],sr=[L.R.x0,sy-1,L.R.x1,sy+1];
  S.strikeHide=safe.some(m=>gapBetween(sr,m)===0);
  let strike=1;for(const m of mask)strike*=1-m[4]*(1-smooth(0,16,gapBetween(sr,m)));
  S.strikeAlpha=S.strikeHide?0:strike;
}
function syncOver(now) {
  if(cardPose) {
    cardValue=cardPose.sample([cardTarget],now,reduced).value[0];
    cardShift=L.wide?clamp(cardValue,MAST+36,Math.max(MAST+36,cardMax))-cardTarget:0;
    els.doubt.style.transform=`translateY(${cardShift.toFixed(3)}px)`;
  }
  params.masks=[]; params.maskKeys=[];
  for(const [key,layer] of maskLayers) {
    const amp=layer.pose.sample([layer.on?1:0],now,reduced).value[0];
    const r=layer.rectPose.sample(layer.rect,now,reduced).value;
    if(amp>1e-6) {
      const shift=key==='doubt'?cardTarget+cardShift:0;
      params.masks.push([r[0],r[1]+shift,r[2],r[3]+shift,amp]);params.maskKeys.push(key);
    }
  }
  syncAnnotations(); syncLabelClipping();
}

// ---------- handle ----------
function renderKnob() { const tw = els.track.clientWidth, x = 30 + S.h * (tw - 60) - 28; els.knob.style.transform = `translate3d(${x.toFixed(2)}px,2px,0)`; }
function syncRange() { const v = Math.round(S.h * 100); if (+els.freq.value !== v && (document.activeElement !== els.freq || S.auto)) els.freq.value = v; }
function cancelAuto() { if (S.auto || S.script) { S.auto = null; S.script = null; S.userTook++; settleReady(); } }
function settleReady() { if (!S.qReady) { S.qReady = true; S.ack = ''; renderFlow(); } }
function userSet(h) { cancelAuto(); S.userMoved = true; S.h = clamp(h, 0, 1); S.inputAt = S.motionAt = performance.now(); if(L&&S.qReady&&openQ()==='birthday'&&!Object.values(S.answers).some(Boolean)&&S.cardPoster!==(weights(S.h)[3]>.5))placeOver(); renderKnob(); syncRange(); if(reduced){if(drawQ){cancelAnimationFrame(drawQ);drawQ=0;}renderFrame(performance.now());}else requestDraw(); }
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
  S.auto = { from: S.h, to: st.hold ? S.h : st.to, t0: performance.now(), ms: st.hold || st.ms, then: nextStep };
}
function stepAuto(now) {
  const a = S.auto; if (!a) return;
  const u = clamp((now - a.t0) / a.ms, 0, 1); S.h = a.from + (a.to - a.from) * ease(u);
  if (u >= 1) { S.h = a.to; S.auto = null; a.then?.(); }
}
// Space, Enter or a tap on a neutral area: jump to the settled state
function skip() {
  if (!S.auto && !S.script && S.qReady) return;
  const to = S.script ? STOPS.raw : (S.auto ? S.auto.to : S.h);
  S.script = null; S.auto = null; S.h = to; settleReady(); requestDraw();
}
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || dlgOpen()) return;
  const tg = e.target, neutral = tg === document.body || tg === document.documentElement || tg === canvas;
  if (neutral && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); skip(); }
});

// ---------- the sand answers the hand from the first frame (decorative, never required) ----------
function bindCanvas() {
  canvas.addEventListener('pointerdown', e => { skip(); pushTrail(e); });
  canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' && e.buttons === 0) return; pushTrail(e); });
}
bindCanvas();
function pushTrail(e) {
  if (reduced) return;
  const now=performance.now();
  if(now-pointerAt>1800&&(!params.trail.length||params.trail[0][2]<1e-6)) pointerPose.reset([e.clientX,e.clientY,0],now);
  S.motionAt=pointerAt=now; pointerTarget=[e.clientX,e.clientY,1]; requestDraw();
}
function trailParams(now) {
  const age=Math.max(0,now-pointerAt);
  const r=pointerPose.sample([pointerTarget[0],pointerTarget[1],reduced?0:1-smooth(80,750,age)],now,reduced).value;
  return r[2]>1e-6?[r]:[];
}

// ---------- the title, written in sand: glyph pixels become grain targets at the raw handle position ----------
let titleKey = '';
async function buildTitle() {
  try { await document.fonts.load('700 120px "Big Shoulders"'); } catch {}
  const R = L.T, W = L.W, H = L.H, key = [W, H, R.x0, R.y0, R.x1, R.y1, LANG].join();
  if (key === titleKey) return; titleKey = key;
  const words = t('title').split(' '), boxW = (R.x1 - R.x0) * (L.wide ? 0.94 : 1), lowTop = L.wide ? R.y0 + (R.y1 - R.y0) * 0.64 : H - DIAL - 6 - (H < 700 ? (W <= 360 ? 252 : 226) : 236) - 14, boxH = Math.min((R.y1 - R.y0) * 0.6, lowTop - R.y0 - 6);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d', { willReadFrequently: true });
  const split = n => { const per = Math.ceil(words.length / n), out = []; for (let i = 0; i < words.length; i += per) out.push(words.slice(i, i + per).join(' ')); return out; };
  let best = null;
  for (const n of L.wide ? [2, 3] : [3, 2]) {
    const lines = split(n); let fs = 300;
    for (; fs > 24; fs -= 4) { ctx.font = `700 ${fs}px "Big Shoulders", "Arial Narrow", sans-serif`; const w = Math.max(...lines.map(l => ctx.measureText(l).width)); if (w <= boxW && lines.length * fs * 0.9 <= boxH) break; }
    if (!best || fs > best.fs) best = { lines, fs };
  }
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#000'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.font = `700 ${best.fs}px "Big Shoulders", "Arial Narrow", sans-serif`;
  const lh = best.fs * 0.9, top = R.y0 + ((lowTop - R.y0) - best.lines.length * lh) / 2 + best.fs * 0.78 + 4;
  best.lines.forEach((l, i) => ctx.fillText(l, (R.x0 + R.x1) / 2, top + i * lh));
  const d = ctx.getImageData(0, 0, W, H).data, pts = []; let area = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] > 128) area++;
  const target = Math.min(sim.count * 0.88, 34000), st = Math.max(L.W <= 620 ? 1.15 : 1.5, Math.sqrt(area / target));
  for (let y = 0; y < H; y += st) for (let x = 0; x < W; x += st) { const jx = Math.min(W - 1, Math.floor(x + (((x * 7 + y * 13) % 5) - 2) * 0.3)), jy = Math.floor(y); if (d[(jy * W + jx) * 4 + 3] > 128) pts.push(x, y); }
  sim.setTitle(new Float32Array(pts)); S.titleN = pts.length / 2; requestDraw();
}

// ---------- doubts, answers, result ----------
function renderFlow() {
  renderRail();
  const k = openQ(), prevFocusInFlow = els.doubt.contains(document.activeElement) || els.result.contains(document.activeElement) || els.rail.contains(document.activeElement);
  const showQ = S.qReady && k, showR = S.qReady && !k, wasQ = !els.doubt.hidden, wasR = !els.result.hidden;
  els.ack.hidden = true; const pre = S.ack ? S.ack + ' ' : ''; S.ack = '';
  els.doubt.hidden = !showQ; els.result.hidden = !showR; document.body.dataset.result = showR ? '1' : '0';
  const fade = (e, on) => { e.classList.remove('in'); if (on && !reduced) { void e.offsetWidth; e.classList.add('in'); } };
  if (showQ) {
    const d = C.doubts[k];
    els.q.textContent = d.prompt; els.ev.textContent = d.evidence; $('p', els.ref).textContent = d.ref; els.ref.open = false;
    els.opts.textContent = '';
    for (const o of OPTIONS[k]) { const b = document.createElement('button'); b.type = 'button'; b.dataset.v = o; b.textContent = d.options[o]; b.addEventListener('click', () => answer(k, o)); els.opts.append(b); }
    if (S.firstQuestionMs == null) S.firstQuestionMs = Math.round(performance.now());
    fade(els.doubt, true); S.shownAt = performance.now();
    if (S.lastAnnounced !== k) { S.lastAnnounced = k; say(pre + t('live.question', { i: DOUBT_ORDER.indexOf(k) + 1, total: DOUBT_ORDER.length, prompt: d.prompt + ' ' + d.evidence })); }
    if ((prevFocusInFlow || S.focusNext) && document.body.classList.contains('kbd')) { $('button', els.opts)?.focus({ preventScroll: true }); } S.focusNext = false;
  }
  if (showR) {
    const r = reading(S.answers), n = r.people, LED = ledger();
    $('#res-n').textContent = n; $('#res-u').textContent = plural('value.unit', n);
    const cities = list(r.cityList.map(cityName)), nc = r.cityList.length;
    const places = r.withoutCity.length ? t('value.places.some', { n: nc, cities, missing: r.withoutCity.length }) : t('value.places.all', { n: nc, cities });
    const march = r.march.length === 0 ? t('value.march.none') : r.march.length === 1 ? t('value.march.one', { name: r.march[0] }) : t('value.march.many', { n: r.march.length });
    $('#res-s').textContent = `${places} ${march}`;
    $('#res-c').textContent = t('result.counter', { asked: LED.asked.length, handled: LED.checks.n + LED.refused.length + LED.merged.length }); $('#res-l').textContent = t('result.line');
    const kept = S.handoff === 'kept'; $('#offer-t').textContent = kept ? t('handoff.kept') : t('handoff.text', { n }); $('#h-keep').hidden = kept;
    if (S.lastAnnounced !== 'result') { S.lastAnnounced = 'result'; say(pre + t('live.value', { n, sentence: `${places} ${march}` }) + ' ' + t('live.result', { counter: $('#res-c').textContent, line: $('#res-l').textContent })); }
    if (!wasR) fade(els.result, true);
    if ((prevFocusInFlow || S.focusNext) && document.body.classList.contains('kbd')) $('#r-why').focus({ preventScroll: true }); S.focusNext = false;
  }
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
  S.motionAt = performance.now();
  S.answers[k] = v; S.focusNext = true; S.lastAnnounced = null;
  const r = reading(S.answers);
  S.ack = t('doubts.' + k + '.result.' + v, { n: r.people }); S.lastAnnounced = null; renderFlow(); 
  // The visitor may already answer the next question; the scene unfolds independently.
  // On the first transition show the column reading before moving to the rows.
  if (k === 'birthday' && !reduced && S.h < STOPS.columns - 0.05 && !S.userMoved)
    glide(STOPS.columns, 560, () => glide(targetFor(), 540));
  else glide(targetFor(), 540);
}
function undo(k) {
  S.motionAt = performance.now();
  S.answers[k] = null; S.focusNext = true; S.lastAnnounced = null; S.handoff = 'offer';
  S.ack = t('live.undone'); S.lastAnnounced = null; renderFlow();
  glide(targetFor(), 480);
}
$('#h-keep').addEventListener('click', () => { S.handoff = 'kept'; renderFlow(); $('#r-why').focus({ preventScroll: true }); });

// ---------- presentation: continuous tracks from immediate logical targets ----------
function hotRegions(k,w,amp=1) {
  if(!k) return [];
  const R=L.R,out=[],rows=DOUBTS[k].rows,col=DOUBTS[k].col,xs=pplX();
  const add=(idx,r)=>{ const a=amp*smooth(.08,.85,w[idx]); if(a>1e-6)out.push([...r,a]); };
  rows.forEach(i=>add(0,[G.colX[col]-4,G.rowMid[i]-G.rowH*.42,G.colX[col]+4,G.rowMid[i]+G.rowH*.42]));
  rows.forEach(i=>add(1,[R.x0,G.rowY[i]-4,R.x1,G.rowY[i]+4]));
  const lines=new Set(rows.map(i=>PERSON_LINES.findIndex(p=>p.rows.includes(i))));
  if(k==='birthday'||k==='person')MARINA_LINES.forEach(j=>lines.add(j));
  lines.forEach(j=>add(2,[xs[j]-5,R.y0,xs[j]+5,R.y1]));
  return out;
}
function hotRects(k,w) { return hotRegions(k,w).map(r=>r.slice(0,4)); }
function syncParams(now) {
  const w = weights(S.h), k = S.qReady && !dlgOpen() ? openQ() : null;
  const age = Math.max(0, now - S.motionAt);
  // Unresolved questions stay alive; after the result, the ambient motion decays.
  // The visible pause control and reduced-motion preference can snap at any time.
  const pulseTarget = reduced ? 0 : k ? .72 + .28*(1-smooth(900,3100,age)) : 1-smooth(1900,4100,age);
  const pulse=pulsePose.sample([pulseTarget],now,reduced).value[0];
  const motion = wake.sample(w, now, reduced), vw=motion.visualW;
  const questionW=questionPose.sample([...DOUBT_ORDER.map(q=>q===k?1:0),S.qReady&&!openQ()?1:0],now,reduced).value;
  const hotAmp=questionW.slice(0,3).reduce((s,v)=>s+v,0),manual=manualPose.sample([S.userMoved?1:0],now,reduced).value[0];
  Object.assign(params, motion, { pulse, questionW });
  Object.assign(params, {
    res: [L.W, L.H], dpr: Math.min(devicePixelRatio || 1, 2) * (L.W < 700 ? 1.1 : 1.15), time: reduced ? 0 : (now-clockOffset) / 1000, jit: pulse, w,
    rect: [L.R.x0, L.R.y0, L.R.x1, L.R.y1], colX: G.colX, guessX: G.guessX, rowY: LIVE_IDX.map(i => G.rowY[i]), pplX: pplX(),
    hot: DOUBT_ORDER.flatMap((q,i)=>{const idx={columns:0,rows:1,people:2}[DOUBTS[q].struct];return hotRegions(q,vw.map((v,j)=>j===idx?v:v*manual),questionW[i]);}), hotAmp, quiet: 1-.38*hotAmp*(1-vw[3]), dark: isDark(), trail: trailParams(now), haze: L.haze, titleBg: S.titleBg
  });
  return w;
}

// ---------- per-frame DOM: labels, ticks and the faint list are functions of the same state ----------
let lastKey = '';
const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function frameDom(w) {
  const k = S.qReady && !dlgOpen() ? openQ() : null, d = dominant(S.h);
  const o = [smooth(0.2, 0.7, w[0]), smooth(0.3, 0.8, w[1]), smooth(0.3, 0.8, w[2]), 1 - smooth(0.2, 0.8, w[3])].map(v => v.toFixed(2));
  const vw = params.visualW, qw=params.questionW, key = [o.join(), vw.map(v=>v.toFixed(2)).join(), qw.map(v=>v.toFixed(2)).join(), k, d, S.merge.toFixed(3), S.h.toFixed(3), cardShift.toFixed(1), els.result.hidden, S.strikeHide, S.strikeAlpha?.toFixed(3), !!anchor].join('|');
  if (key === lastKey) return; lastKey = key;
  $$('li', els.mCols).forEach(li => li.style.setProperty('--o', o[0]));
  $$('li', els.mRows).forEach(li => { const i = +li.dataset.i, hot = DOUBT_ORDER.reduce((a,q,j)=>a+(DOUBTS[q].rows.includes(i)?qw[j]:0),0); li.classList.toggle('hot',hot>.5); li.style.setProperty('--hot',hot.toFixed(3)); li.style.setProperty('--o', o[1]); });
  placePeople();
  $$('li', els.mPpl).forEach(li => { const kk = +li.dataset.k, em = li.classList.contains('em'), hot = DOUBT_ORDER.reduce((a,q,j)=>a+(DOUBTS[q].rows.some(i=>PERSON_LINES[kk].rows.includes(i))?qw[j]:0),0); li.classList.toggle('hot', !em && hot>.5); li.style.setProperty('--hot',em?'0':hot.toFixed(3)); li.style.setProperty('--o', em ? (+o[2] * (1 - S.merge)).toFixed(2) : (kk === MARINA_LINES[1] ? (+o[2] * (1 - S.merge)).toFixed(2) : o[2])); });
  $$('li', els.mCells).forEach(li => li.style.setProperty('--o', (+o[0]*qw[0]).toFixed(3)));
  const gridC = Math.min(1, vw[0] * 1.4 + vw[1] * 0.8 + vw[2] * 0.12);
  const gridR = Math.min(1, vw[0] * 0.28 + vw[1] * 1.2 + vw[2] * 0.12);
  els.gridCols.style.opacity = (gridC*.18*(1-.7*qw[3])).toFixed(3);
  els.gridRows.style.opacity = (gridR*.18*(1-.7*qw[3])).toFixed(3);
  els.gridCols.style.strokeDashoffset = (1 - gridC).toFixed(3);
  els.gridRows.style.strokeDashoffset = (1 - gridR).toFixed(3);
  const refuse = +o[0] * (k === 'city' || k === 'person' ? 1 : 1);
  els.gLine.style.opacity = (refuse * 0.9).toFixed(2); els.gX.style.opacity = refuse.toFixed(2); $('li', els.mGuess).style.setProperty('--o', refuse.toFixed(2));
  els.strike.style.opacity = (+o[1]*(S.strikeAlpha??1)).toFixed(3);
  const base = (0.18 * w[3] + 0.64 * vw[0] + 0.52 * vw[1] + 0.07 * vw[2]) * (vlab ? 1.05 : 1);
  els.raw.style.setProperty('--ra', (base*(1-.25*params.hotAmp*(1-w[3]))*52).toFixed(1));
  // Keep the two source rows recognizable, but don't make them compete with the poster.
  const hlOn=qw[0]*smooth(.1,.85,w[3]);
  for(const sp of $$('span',els.raw)){
    const a=DOUBTS.birthday.rows.includes(+sp.dataset.i)&&(+sp.dataset.c===0||+sp.dataset.c===4)?hlOn:0;
    sp.classList.toggle('hl',a>.5); sp.style.setProperty('--hl',a.toFixed(3));
  }
  root.style.setProperty('--to', o[3]);
  // the ticks name where the handle is; the sentence at the raw position is the only caption
  const state = d === 'raw' ? 'raw' : d;
  $$('button', els.ticks).forEach(b => { const on = b.dataset.k === state; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  const nm = t(TICKS.find(x => x[0] === state)[2]); els.freq.setAttribute('aria-valuetext', state === 'raw' ? t('captions.raw') : nm);
  const wantCap = state === 'raw' && els.doubt.hidden; if (els.rawcap.hidden === wantCap) { els.rawcap.hidden = !wantCap; updateMasks(); }
}

// ---------- loop ----------
let running = false, drawQ = 0, loopId = 0, last = 0;
function renderFrame(now) {
  stepAuto(now);
  const tgt = S.answers.person === 'same' ? 1 : 0; S.merge = mergePose.sample([tgt], now, reduced).value[0];
  syncParams(now); syncOver(now); frameDom(params.visualW); renderKnob(); syncRange();
  sim.draw(params); S.draws++; S.lastDraw = performance.now();
  if(frameTrace&&frameTrace.length<1800)frameTrace.push({
    now,h:S.h,draw:S.draws,rawW:[...params.w],visualW:[...params.visualW],fastW:[...params.fastW],slowW:[...params.slowW],
    questionW:[...params.questionW],question:els.doubt.hidden?null:openQ(),result:!els.result.hidden,
    merge:S.merge,hot:params.hot.map(r=>[...r]),masks:params.masks.map((r,i)=>({key:params.maskKeys[i],rect:[...r]})),cardShift,
    pulse:params.pulse,quiet:params.quiet,trail:params.trail.map(r=>[...r]),energy:params.energy,renderer:sim.kind,count:sim.count,
    annotations:[...annotationLayers].map(([key,{ring,leader}])=>({key,ring:+ring.style.opacity,leader:+leader.style.opacity,path:leader.getAttribute('d')}))
  });
}
function loop(now) { if (!running) return; loopId = requestAnimationFrame(loop); last=now; renderFrame(now);  }
function start() { if (running || reduced || document.hidden || sim.lost.v) return; running = true; last = performance.now(); wake.rebaseTime(last); mergePose.rebaseTime(last); questionPose.rebaseTime(last); pulsePose.rebaseTime(last); pointerPose.rebaseTime(last); manualPose.rebaseTime(last); cardPose?.rebaseTime(last); for(const layer of maskLayers.values()){layer.pose.rebaseTime(last);layer.rectPose.rebaseTime(last);} loopId = requestAnimationFrame(loop); }
function stop() { running = false; cancelAnimationFrame(loopId); }
function requestDraw() { if (running || document.hidden) return; if (drawQ) return; drawQ = requestAnimationFrame(() => { drawQ = 0; renderFrame(performance.now()); }); }
let hiddenAt = null;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = performance.now(); stop(); if(drawQ){cancelAnimationFrame(drawQ);drawQ=0;} }
  else { if(hiddenAt!==null){
    const elapsed=performance.now()-hiddenAt;
    if(S.auto)S.auto.t0+=elapsed;
    S.motionAt+=elapsed; if(Number.isFinite(pointerAt))pointerAt+=elapsed; clockOffset+=elapsed;
  } hiddenAt=null; if(reduced)requestDraw();else start(); }
});

// ---------- resize / relayout ----------
function relayout() { computeL(); placeStatic(); if (!running) requestDraw(); }
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  const was = vlab; computeL(); if (was !== vlab) buildRaw(); placeStatic(); computeL(); placeStatic(); buildTitle(); requestDraw();
}
addEventListener('resize', resize);
new ResizeObserver(() => renderKnob()).observe(els.track);
const overObserver=new ResizeObserver(()=>{if(L) {placeOver(); requestDraw();}});
for(const e of [els.doubt,els.result,els.rail])overObserver.observe(e);
canvas.addEventListener('webglcontextlost', () => { ({ sim, canvas } = createPlateSafe(canvas, { count: GRAINS }, true)); bindCanvas(); titleKey = ''; resize(); });

// ---------- panel: why, work, case, research (one native dialog, four tabs) ----------
const panel = $('#panel'), about = $('#about');
const TABS = ['work', 'why', 'case', 'research'];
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
  fillPanel(id);
  TABS.forEach(x => { const sel = x === id, b = $('#tab-' + x); b.setAttribute('aria-selected', String(sel)); b.tabIndex = sel ? 0 : -1; $('#tp-' + x).hidden = !sel; });
  $('#panel-h').textContent = t('masthead.' + id);
}
function openPanel(id) { if (dlgOpen()) return; selectTab(id); panel.showModal(); say(t('live.panel_open', { panel: t('masthead.' + id) })); requestDraw(); }
panel.addEventListener('close', () => { say(t('live.panel_closed')); requestDraw(); });
for (const d of [panel, about]) d.addEventListener('click', e => { if (e.target === d) d.close(); });
$('#b-work').addEventListener('click', () => { $('#more')?.hidePopover?.(); openPanel('work'); });
$('#r-work').addEventListener('click', () => openPanel('work'));
$('#r-why').addEventListener('click', () => openPanel('why'));
for (const id of ['why', 'case', 'research']) $('#b-' + id).addEventListener('click', () => { $('#more')?.hidePopover?.(); openPanel(id); });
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
      ...LED.refused.map(() => ({ label: t('work.steps.validatePlan.label'), ref: t('work.steps.validatePlan.ref'), cells: '' })),
      ...LED.merged.map(m => ({ label: t('work.steps.mergeExactRows.label', { name: m.name }), ref: t('work.steps.mergeExactRows.ref', { row: m.row, of: m.ofRow }), cells: m.cells })),
      ...LED.asked.map(a => ({ label: t('work.steps_asked.' + a.step + '.label'), ref: t('work.steps_asked.' + a.step + '.ref'), cells: a.cells, asked: true }))
    ];
    const mkList = rs => {
    const ul = el('ul', 'steps');
    for (const r of rs) {
      const li = el('li'), line = el('div', 'stepw'), b = el('button', 'where', t('work.ref_label')), c = el('p', 'c', r.ref); c.hidden = true;
      b.type = 'button'; b.setAttribute('aria-expanded', 'false');
      b.addEventListener('click', () => { const on = b.getAttribute('aria-expanded') !== 'true'; $$('.where', host).forEach(x => x.setAttribute('aria-expanded', 'false')); $$('.steps .c', host).forEach(x => { x.hidden = true; }); $$('.sheet .hl', host).forEach(x => x.classList.remove('hl')); b.setAttribute('aria-expanded', String(on)); c.hidden = !on; if (on && r.cells) for (const tok of r.cells.split(' ')) for (const ref of expandCells(tok)) $(`[data-ref="${ref}"]`, host)?.classList.add('hl'); });
      line.append(el('p', 's', r.label), b); li.append(line, c); ul.append(li);
    }
    return ul; };
    const decided = rows.filter(r => !r.asked), askedRows = rows.filter(r => r.asked);
    host.append(el('h2', 'grp', t('work.group_decided')), mkList(decided), el('h2', 'grp', t('work.group_asked')), mkList(askedRows));
    const ul = host;
    const wrap = el('div', 'sheetscroll'), tb = el('table', 'sheet'); tb.append(el('caption', '', t('table_caption')));
    const th = el('tr'); th.append(el('th', '', '')); FIELDS.forEach(f => { const h = el('th', '', t('table_headers.' + f)); h.scope = 'col'; th.append(h); }); const tbh = el('thead'); tbh.append(th); tb.append(tbh);
    const body = el('tbody'), askCells = new Set(LED.asked.flatMap(a => a.cells.split(' ').flatMap(expandCells)));
    ROWS.forEach((r, i) => { const tr = el('tr', DUP_IDX.includes(i) ? 'dup' : ''); const rh = el('th', '', sheetRow(i)); rh.scope = 'row'; tr.append(rh); r.forEach((v, c) => { const shown = v == null ? '' : c === 3 ? cityName(v) : c === 5 ? t('groups.' + GROUP[v]) : v; const td = el('td', askCells.has(LETTERS[c] + sheetRow(i)) ? 'ask' : '', shown); td.dataset.ref = LETTERS[c] + sheetRow(i); tr.append(td); }); body.append(tr); });
    tb.append(body); wrap.append(tb); host.append(wrap, el('p', 'sec', t('work.note')));
  } else if (id === 'why') {
    for (const e of C.why.entries) {
      const d = el('div', 'ent'); d.append(el('h2', '', e.why));
      const p = el('p'); p.append(el('span', 'tag', t('why.moment_label')), ' ', e.moment); d.append(p);
      if (e.id === 'overrule') { const ks = DOUBT_ORDER.filter(k => S.answers[k]); if (ks.length) { const q = el('p', 'lived'); q.textContent = `${t('evidence.from_list')}: ${list(ks.map(k => C.doubts[k].undo_name[S.answers[k]]))}`; d.append(q); } }
      const ds = el('details', 'why-src'); ds.append(el('summary', '', t('why.cite_toggle')), el('p', '', e.cite)); d.append(ds); host.append(d);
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

// ---------- keyboard: modality flag, skip link, Escape ----------
addEventListener('keydown', e => { if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key !== 'Shift') document.body.classList.add('kbd'); }, true);
addEventListener('pointerdown', () => { S.pointerSeen = true; document.body.classList.remove('kbd'); }, true);
function focusMain() { const t = !els.doubt.hidden ? $('button', els.opts) : (!els.result.hidden ? $('#r-why') : null); (t || els.freq).focus(); }
$('#skip').addEventListener('click', e => { e.preventDefault(); skip(); focusMain(); });
addEventListener('keydown', e => {
  if (e.key !== 'Escape' || dlgOpen()) return;
  const open = [...document.querySelectorAll('details[open]')][0]; if (open) { e.preventDefault(); open.open = false; $('summary', open)?.focus(); }
});

// ---------- boot ----------
applyCopy(); buildTabs();
els.freq.value = Math.round(S.h * 100);
resize();
await buildTitle();
// Font metrics may have changed while preparing the initial sand title.
document.fonts.ready.then(()=>{if(L){placeRaw();cacheMarks();updateMasks();requestDraw();}});
S.readyMs = Math.round(performance.now());
S.motionAt = performance.now();
if (reduced) { S.qReady = true; renderFlow(); requestDraw(); }
else {
  start(); renderKnob();
  // the page tunes itself: the handle moves, the title dissolves into columns, the first question arrives.
  runScript([{ hold: 380 }], () => { S.qReady = true; renderFlow(); });
}
function updateMotionPreference() {
  reduced = rmQuery.matches || paused; motionLabel();
  if (reduced) {
    stop();
    if (S.auto && Object.values(S.answers).some(Boolean)) S.h = targetFor();
    S.script = null; S.auto = null; S.trail = []; pointerAt=-Infinity; wake.reset(weights(S.h), performance.now());
    settleReady(); requestDraw();
  } else { S.motionAt = performance.now(); start(); }
}
$('#b-motion').addEventListener('click', () => { paused = !paused; updateMotionPreference(); });
rmQuery.addEventListener('change', updateMotionPreference);
requestAnimationFrame(() => requestAnimationFrame(() => { root.dataset.ready = '1'; }));

window.__start = {
  S, params, get sim() { return sim; }, get G() { return G; }, get L() { return L; }, STOPS, get anchor() { return anchor; },
  state: () => JSON.stringify({ h: Math.round(S.h * 1000) / 1000, answers: S.answers, merge: S.merge, plate: stateOf(params) }),
  checksum: () => { sim.draw(params); return sim.checksum(); },
  setH: h => userSet(h), answer, undo, skip, reading, openPanel,
  beginTrace:()=>{frameTrace=[];}, endTrace:()=>{const out=frameTrace;frameTrace=null;return out||[];},
  get kind() { return sim.kind; }, get running() { return running; }
};
