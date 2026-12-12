// Sand on a plate, aspect-aware. WebGL2 transform-feedback particle sim (one buffer pair, no CPU in the loop)
// with a Canvas2D fallback that runs the same physics on fewer grains. Seeded start, fixed 60 Hz step.
// Sim coordinates are fractions of the canvas; every distance is measured in "S units" (fractions of the
// shorter side) so lines keep the same pixel width on any aspect ratio.

const SEED = 0xC1AD21;
const PI = Math.PI;
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// px values are converted to S units per frame (see unitsFor)
export const PHYS = { kickPx: 2.1, damp: 0.8, pull: 0.011, floor: 0.13, linePx: 12, hotPx: 33, ptrPx: 78, padPx: 14, haloPx: 30 };
export const unitsFor = S => ({ kick: PHYS.kickPx / S, lineW: PHYS.linePx / S, hotR: PHYS.hotPx / S, ptrR: PHYS.ptrPx / S, pad: PHYS.padPx / S, halo: PHYS.haloPx / S });

function seedState(n) {
  const r = mulberry32(SEED), a = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { a[i * 4] = r(); a[i * 4 + 1] = r(); }
  return a;
}

export function makeParams() {
  return {
    A: [1, 1], S: 900, f: 112, w: [0, 0, 0, 0], g: 0,
    cols: new Array(6).fill(0.5), rows: new Array(11).fill(0.5), own: new Array(6).fill(0.5), colE: new Array(8).fill(0.5), rowE: new Array(13).fill(0.5),
    rule: [0.1, 0.1, 0.3, 0.9], mix: [0.1, 0.1, 0.1, 0.5], acc: 0, rect: [0, 0, 1, 1],
    hot: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], ptr: [0, 0, 0],
    masks: new Array(64).fill(0), quiet: 1, out: 1, inA: 1, kick: 1, dark: true, px: 1.5
  };
}

const UPDATE_VS = `#version 300 es
precision highp float;
layout(location=0) in vec4 aState;
uniform vec2 uA; uniform vec4 uW; uniform float uG;
uniform float uCols[6]; uniform float uRows[11]; uniform float uOwn[6]; uniform float uColE[8]; uniform float uRowE[13];
uniform vec4 uRule; uniform vec4 uMix; uniform float uAcc; uniform vec4 uRect; uniform vec4 uHot[5]; uniform vec3 uPtr; uniform vec4 uMask[16];
uniform uint uFrame; uniform float uF; uniform vec4 uPhys; uniform vec4 uPhys2; uniform float uHotMask;
out vec4 vState;
const float PI = 3.14159265;
float n6(float x, float a[6]) { float b = 9.0; for (int i = 0; i < 6; i++) { float d = a[i] - x; if (abs(d) < abs(b)) b = d; } return b; }
float n8(float x, float a[8]) { float b = 9.0; for (int i = 0; i < 8; i++) { float d = a[i] - x; if (abs(d) < abs(b)) b = d; } return b; }
float n11(float x, float a[11]) { float b = 9.0; for (int i = 0; i < 11; i++) { float d = a[i] - x; if (abs(d) < abs(b)) b = d; } return b; }
float n13(float x, float a[13]) { float b = 9.0; for (int i = 0; i < 13; i++) { float d = a[i] - x; if (abs(d) < abs(b)) b = d; } return b; }
uint hh(uint x) { x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; x ^= x >> 16; return x; }
void main() {
  vec2 p = aState.xy, v = aState.zw, A = uA;
  float L = uPhys2.x;
  // the off-resonance figure: (m,n) = (3,5) exactly at the refused resonance, morphing with frequency
  float fm = 3.0 + (uF - 301.0) / 70.0, fn = 5.0 + (uF - 301.0) / 45.0;
  float cxm = cos(fm*PI*p.x), cxn = cos(fn*PI*p.x), cym = cos(fm*PI*p.y), cyn = cos(fn*PI*p.y);
  float u = cxm*cyn - cxn*cym;
  vec2 g = vec2(-fm*PI*sin(fm*PI*p.x)*cyn + fn*PI*sin(fn*PI*p.x)*cym, -fn*PI*cxm*sin(fn*PI*p.y) + fm*PI*cxn*sin(fm*PI*p.y));
  vec2 gS = g / A;
  vec2 tdS = -u * gS / max(dot(gS, gS), 1.0);
  float tl = length(tdS); if (tl > 0.1) { tdS *= 0.1 / tl; tl = 0.1; }
  uint id = uint(gl_VertexID);
  float hu = float(hh(id * 2654435761u + 12345u) & 0xffffu) / 65535.0;
  float hv = float(hh(id * 1597334677u + 999u) & 0xffffu) / 65535.0;
  // every grain keeps a home line per structure, so lines fill evenly wherever the sand started
  bool vc = hv >= uMix.x;
  int jc = int(min(5.0, floor(hu * 6.0)));
  vec2 tc = vc ? vec2((uCols[jc] - p.x) * A.x, 0.0) : vec2(0.0, (uRule.x - p.y) * A.y);
  bool hr = hv >= uMix.y;
  int jr = int(min(10.0, floor(hu * 11.0)));
  vec2 tr = hr ? vec2(0.0, (uRows[jr] - p.y) * A.y) : vec2((uRule.y - p.x) * A.x, 0.0);
  bool vo = hv >= uMix.z;
  int jo = int(min(5.0, floor(hu * 6.0)));
  vec2 to = vo ? vec2((uOwn[jo] - p.x) * A.x, 0.0) : vec2(0.0, (uRule.z - p.y) * A.y);
  bool vg = hv < uMix.w;
  int jv = int(min(7.0, floor(hu * 8.0))), jh = int(min(12.0, floor(hu * 13.0)));
  vec2 tg = vg ? vec2((uColE[jv] - p.x) * A.x, 0.0) : vec2(0.0, (uRowE[jh] - p.y) * A.y);
  // along a line the sand may wander freely: tangent diffusion spreads clumps without thickening the line
  vec2 tan = uW.x * (vc ? vec2(0.0, 1.0) : vec2(1.0, 0.0)) + uW.z * (hr ? vec2(1.0, 0.0) : vec2(0.0, 1.0)) + uW.w * (vo ? vec2(0.0, 1.0) : vec2(1.0, 0.0)) + uG * (vg ? vec2(0.0, 1.0) : vec2(1.0, 0.0));
  float wS = uW.x + uW.z + uW.w + uG, wOff = max(0.0, 1.0 - wS);
  vec2 padv = vec2(uPhys2.w) / A;
  float inR = step(uRect.x - padv.x, p.x) * step(p.x, uRect.z + padv.x) * step(uRect.y - padv.y, p.y) * step(p.y, uRect.w + padv.y);
  vec2 inS = (clamp(p, uRect.xy + padv * 0.6, uRect.zw - padv * 0.6) - p) * A;
  float cF = 0.72 + 0.28 * clamp(uW.y, 0.0, 1.0);
  float aOff = 0.78 + 0.22 * sin(uF * 0.05 + p.x * 11.0) * sin(uF * 0.037 - p.y * 9.0);
  float aFig = mix(aOff, 1.0 - exp(-tl / L), cF);
  float As = uW.x * (1.0 - exp(-length(tc) / L)) + uW.z * (1.0 - exp(-length(tr) / L)) + uW.w * (1.0 - exp(-length(to) / L)) + uG * (1.0 - exp(-length(tg) / L));
  float Aval = wOff * aFig + inR * As;
  vec2 pull = wOff * cF * tdS + inR * (uW.x * tc + uW.z * tr + uW.w * to + uG * tg) + (1.0 - inR) * clamp(wS, 0.0, 1.0) * inS * 2.0;
  // a few grains belong to the account line in the margin
  float idr = float(hh(id * 2246822519u + 77u) & 0xffffu) / 65535.0;
  float isAcc = step(idr, 0.055) * uAcc;
  vec2 accT = vec2((uRule.w - p.x) * A.x, (clamp(p.y, uRect.y, uRect.w) - p.y) * A.y);
  pull = mix(pull, accT, isAcc);
  Aval = mix(Aval, 1.0 - exp(-length(accT) / L), isAcc);
  Aval = max(Aval, uPhys.w);
  float hot = 0.0;
  for (int i = 0; i < 5; i++) { vec2 q = (p - uHot[i].xy) * A; hot += uHot[i].z * exp(-dot(q, q) / (uPhys2.y * uPhys2.y)); }
  Aval += hot * 1.9;
  pull *= 1.0 - clamp(hot, 0.0, 0.85);
  float pl = length(pull); if (pl > 0.12) pull *= 0.12 / pl;
  // direct manipulation: the pointer pushes grains away
  vec2 qp = (p - uPtr.xy) * A; float d2 = dot(qp, qp);
  vec2 push = uPtr.z * exp(-d2 / (uPhys2.z * uPhys2.z)) * qp / (sqrt(d2) + 0.003) * uPhys.x * 2.6;
  uint a = hh(id * 747796405u + uFrame * 2891336453u + 0x1234567u);
  uint b = hh(a ^ 0x9e3779b9u);
  vec2 r = vec2(float(a & 0xffffu), float(b & 0xffffu)) / 32767.5 - 1.0;
  r = r * abs(r);
  float rt = float((b >> 8) & 0xffffu) / 32767.5 - 1.0;
  // sand parts around type: a soft clearing halo behind every text block
  vec2 mpush = vec2(0.0);
  for (int i = 0; i < 16; i++) { vec4 m = uMask[i]; if (m.z > m.x) { vec2 dd = vec2(max(max(m.x - p.x, p.x - m.z), 0.0), max(max(m.y - p.y, p.y - m.w), 0.0)) * A; float dm = length(dd); float fm2 = 1.0 - smoothstep(0.0, uHotMask, dm); if (fm2 > 0.0) { vec2 c = (p - vec2(0.5 * (m.x + m.z), 0.5 * (m.y + m.w))) * A; mpush += normalize(c + vec2(1e-5)) * fm2; } } }
  vec2 dvS = mpush * uPhys.x * 3.2 + pull * uPhys.z + r * Aval * uPhys.x + push + tan * rt * inR * uPhys.x * 1.7;
  v = v * uPhys.y + dvS / A;
  p += v;
  if (p.x < 0.0 || p.x > 1.0) { p.x = clamp(p.x, 0.0, 1.0); v.x *= -0.4; }
  if (p.y < 0.0 || p.y > 1.0) { p.y = clamp(p.y, 0.0, 1.0); v.y *= -0.4; }
  vState = vec4(p, v);
}`;
const UPDATE_FS = `#version 300 es
precision lowp float; out vec4 o; void main() { o = vec4(0.0); }`;

const DRAW_VS = `#version 300 es
precision highp float;
layout(location=0) in vec4 aState;
uniform float uPx; uniform vec2 uA; uniform vec4 uRect; uniform vec4 uHot[5]; uniform float uHotR;
uniform float uQuiet; uniform float uOut; uniform float uIn; uniform float uS; uniform vec4 uMask[16]; uniform float uHalo; uniform vec3 uInk; uniform vec3 uRedC; uniform float uDark;
out vec4 vC;
void main() {
  vec2 p = aState.xy;
  gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);
  float sp = length(aState.zw * uA);
  float calm = 1.0 - smoothstep(0.0004, 0.006, sp);
  float rr = fract(sin(float(gl_VertexID) * 12.9898) * 43758.5453);
  float ring = 0.0;
  for (int i = 0; i < 5; i++) { vec2 q = (p - uHot[i].xy) * uA; ring = max(ring, exp(-dot(q, q) / (uHotR * uHotR * 1.9)) * uHot[i].w); }
  float red = smoothstep(0.22, 0.5, ring);
  float inside = step(uRect.x, p.x) * step(p.x, uRect.z) * step(uRect.y, p.y) * step(p.y, uRect.w);
  float dim = mix(uQuiet, 1.0, smoothstep(0.12, 0.55, ring)) * mix(uOut, uIn, inside);
  float clear = 1.0;
  for (int i = 0; i < 16; i++) { vec4 m = uMask[i]; if (m.z > m.x) { vec2 dd = vec2(max(max(m.x - p.x, p.x - m.z), 0.0), max(max(m.y - p.y, p.y - m.w), 0.0)) * uA; clear *= smoothstep(0.0, uHalo, length(dd)); } }
  dim *= clear;
  float eb = min(min(p.x, 1.0 - p.x) * uA.x, min(p.y, 1.0 - p.y) * uA.y) * uS;
  dim *= smoothstep(5.0, 22.0, eb);
  gl_PointSize = uPx * (0.8 + 0.9 * rr) * mix(mix(1.25, 1.0, uDark), 1.35, red);
  vec3 col = mix(uInk, uRedC, red);
  float a = mix(0.42, 0.97, calm) * (0.64 + 0.36 * rr);
  a = mix(a, 1.0, red) * dim;
  vC = vec4(col * a, a);
}`;
const DRAW_FS = `#version 300 es
precision mediump float; in vec4 vC; out vec4 o;
void main() { float d = length(gl_PointCoord - 0.5); float k = smoothstep(0.5, 0.2, d); o = vC * k; }`;

function compile(gl, type, src) {
  const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}
function program(gl, vs, fs, varyings) {
  const p = gl.createProgram(); gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
  if (varyings) gl.transformFeedbackVaryings(p, varyings, gl.SEPARATE_ATTRIBS);
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  return p;
}
const INK = d => (d ? [0.93, 0.89, 0.8] : [0.045, 0.04, 0.035]);
const RED = d => (d ? [1.0, 0.29, 0.19] : [0.78, 0.07, 0.03]);
const F32 = a => new Float32Array(a);

function createGL(canvas, count) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) throw new Error('no webgl2');
  const up = program(gl, UPDATE_VS, UPDATE_FS, ['vState']);
  const dr = program(gl, DRAW_VS, DRAW_FS);
  const U = {}, D = {};
  for (const n of ['uA', 'uW', 'uG', 'uCols', 'uRows', 'uOwn', 'uColE', 'uRowE', 'uRule', 'uMix', 'uAcc', 'uRect', 'uHot', 'uPtr', 'uFrame', 'uF', 'uPhys', 'uPhys2', 'uMask', 'uHotMask']) U[n] = gl.getUniformLocation(up, n);
  for (const n of ['uPx', 'uA', 'uRect', 'uHot', 'uHotR', 'uQuiet', 'uOut', 'uIn', 'uS', 'uMask', 'uHalo', 'uInk', 'uRedC', 'uDark']) D[n] = gl.getUniformLocation(dr, n);
  const data = seedState(count);
  const bufs = [gl.createBuffer(), gl.createBuffer()], vaos = [gl.createVertexArray(), gl.createVertexArray()], tfs = [gl.createTransformFeedback(), gl.createTransformFeedback()];
  bufs.forEach((b, i) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_COPY);
    gl.bindVertexArray(vaos[i]); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, tfs[i]); gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, b);
  });
  gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, null); gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER, null);
  let cur = 0, frame = 0, n = count, pend = null; const rb = gl.createBuffer();
  const lost = { v: false };
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost.v = true; });
  return {
    kind: 'webgl2', get count() { return n; }, set count(v) { n = Math.min(count, Math.max(2000, v | 0)); }, lost,
    step(p) {
      const u = unitsFor(p.S);
      gl.useProgram(up);
      gl.uniform2f(U.uA, p.A[0], p.A[1]); { const w = p.wSim || p.w; gl.uniform4f(U.uW, w[0], w[1], w[2], w[3]); } gl.uniform1f(U.uG, p.g);
      gl.uniform1fv(U.uCols, F32(p.cols)); gl.uniform1fv(U.uRows, F32(p.rows)); gl.uniform1fv(U.uOwn, F32(p.own)); gl.uniform1fv(U.uColE, F32(p.colE)); gl.uniform1fv(U.uRowE, F32(p.rowE));
      gl.uniform4f(U.uRule, ...p.rule); gl.uniform4f(U.uMix, ...p.mix); gl.uniform1f(U.uAcc, p.acc); gl.uniform4f(U.uRect, ...p.rect);
      gl.uniform4fv(U.uHot, F32(p.hot.flat())); gl.uniform3f(U.uPtr, ...p.ptr);
      gl.uniform1ui(U.uFrame, frame++ >>> 0); gl.uniform1f(U.uF, p.f);
      gl.uniform4f(U.uPhys, u.kick * p.kick, PHYS.damp, PHYS.pull, PHYS.floor); gl.uniform4f(U.uPhys2, u.lineW, u.hotR, u.ptrR, u.pad); gl.uniform4fv(U.uMask, F32(p.masks)); gl.uniform1f(U.uHotMask, u.halo);
      gl.enable(gl.RASTERIZER_DISCARD);
      gl.bindVertexArray(vaos[cur]); gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, tfs[1 - cur]);
      gl.beginTransformFeedback(gl.POINTS); gl.drawArrays(gl.POINTS, 0, n); gl.endTransformFeedback();
      gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null); gl.bindVertexArray(null);
      gl.disable(gl.RASTERIZER_DISCARD);
      cur = 1 - cur;
    },
    draw(p) {
      const u = unitsFor(p.S), ink = INK(p.dark), red = RED(p.dark);
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(dr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1f(D.uPx, p.px); gl.uniform2f(D.uA, p.A[0], p.A[1]); gl.uniform4f(D.uRect, ...p.rect); gl.uniform4fv(D.uHot, F32(p.hot.flat())); gl.uniform1f(D.uHotR, u.hotR); gl.uniform4fv(D.uMask, F32(p.masks)); gl.uniform1f(D.uHalo, u.halo * 0.8);
      gl.uniform1f(D.uQuiet, p.quiet); gl.uniform1f(D.uS, p.S); gl.uniform1f(D.uOut, p.out); gl.uniform1f(D.uIn, p.inA); gl.uniform3f(D.uInk, ...ink); gl.uniform3f(D.uRedC, ...red); gl.uniform1f(D.uDark, p.dark ? 1 : 0);
      gl.bindVertexArray(vaos[cur]); gl.drawArrays(gl.POINTS, 0, n); gl.bindVertexArray(null);
      gl.disable(gl.BLEND);
    },
    read(m) {
      const out = new Float32Array(m * 4);
      gl.bindBuffer(gl.COPY_READ_BUFFER, bufs[cur]); gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, out); gl.bindBuffer(gl.COPY_READ_BUFFER, null);
      return out;
    },
    // non-blocking sample: copy to a side buffer, fence, read back once the GPU has passed the fence
    readAsync(m) {
      let res = null;
      if (pend) {
        const st = gl.clientWaitSync(pend.sync, 0, 0);
        if (st === gl.ALREADY_SIGNALED || st === gl.CONDITION_SATISFIED) {
          const out = new Float32Array(pend.m * 4);
          gl.bindBuffer(gl.COPY_READ_BUFFER, rb); gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, out); gl.bindBuffer(gl.COPY_READ_BUFFER, null);
          gl.deleteSync(pend.sync); pend = null; res = out;
        } else if (st === gl.WAIT_FAILED) pend = null;
      }
      if (!pend) {
        gl.bindBuffer(gl.COPY_WRITE_BUFFER, rb); gl.bufferData(gl.COPY_WRITE_BUFFER, m * 16, gl.STREAM_READ);
        gl.bindBuffer(gl.COPY_READ_BUFFER, bufs[cur]); gl.copyBufferSubData(gl.COPY_READ_BUFFER, gl.COPY_WRITE_BUFFER, 0, 0, m * 16);
        gl.bindBuffer(gl.COPY_READ_BUFFER, null); gl.bindBuffer(gl.COPY_WRITE_BUFFER, null);
        pend = { sync: gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), m }; gl.flush();
      }
      return res;
    }
  };
}

const near = (x, a) => { let b = 9; for (let i = 0; i < a.length; i++) { const d = a[i] - x; if (Math.abs(d) < Math.abs(b)) b = d; } return b; };
const hash32 = x => { x = Math.imul(x ^ x >>> 16, 0x7feb352d); x = Math.imul(x ^ x >>> 15, 0x846ca68b); return (x ^ x >>> 16) >>> 0; };

function create2D(canvas, count) {
  const ctx = canvas.getContext('2d');
  const s = seedState(count); let n = count;
  const rnd = mulberry32(SEED ^ 0x55);
  const HU = new Float32Array(count), HV = new Float32Array(count);
  for (let i = 0; i < count; i++) { HU[i] = (hash32(Math.imul(i, 2654435761) + 12345 | 0) & 0xffff) / 65535; HV[i] = (hash32(Math.imul(i, 1597334677) + 999 | 0) & 0xffff) / 65535; }
  const accId = new Float32Array(count); for (let i = 0; i < count; i++) accId[i] = (hash32(Math.imul(i, 2246822519) + 77 | 0) & 0xffff) / 65535;
  return {
    kind: 'canvas2d', get count() { return n; }, set count(v) { n = Math.min(count, Math.max(1000, v | 0)); }, lost: { v: false },
    step(p) {
      const u = unitsFor(p.S); u.kick *= p.kick; const [ax, ay] = p.A, [wc, wd, wr, wo] = (p.wSim || p.w), g = p.g, L = u.lineW;
      const wS = wc + wr + wo + g, wOff = Math.max(0, 1 - wS), cF = 0.72 + 0.28 * Math.min(1, Math.max(0, wd));
      const [fm, fn] = [3 + (p.f - 301) / 70, 5 + (p.f - 301) / 45];
      const R = p.rect, padx = u.pad / ax, pady = u.pad / ay;
      for (let i = 0; i < n; i++) {
        let x = s[i * 4], y = s[i * 4 + 1], vx = s[i * 4 + 2], vy = s[i * 4 + 3];
        const cxm = Math.cos(fm * PI * x), cxn = Math.cos(fn * PI * x), cym = Math.cos(fm * PI * y), cyn = Math.cos(fn * PI * y);
        const uu = cxm * cyn - cxn * cym;
        const gx = (-fm * PI * Math.sin(fm * PI * x) * cyn + fn * PI * Math.sin(fn * PI * x) * cym) / ax, gy = (-fn * PI * cxm * Math.sin(fn * PI * y) + fm * PI * cxn * Math.sin(fm * PI * y)) / ay;
        const gg = Math.max(gx * gx + gy * gy, 1);
        let tdx = -uu * gx / gg, tdy = -uu * gy / gg, tl = Math.hypot(tdx, tdy); if (tl > 0.1) { tdx *= 0.1 / tl; tdy *= 0.1 / tl; tl = 0.1; }
        const hu = HU[i], hv = HV[i];
        const vc = hv >= p.mix[0], tc = vc ? [(p.cols[Math.min(5, Math.floor(hu * 6))] - x) * ax, 0] : [0, (p.rule[0] - y) * ay];
        const hr = hv >= p.mix[1], tr = hr ? [0, (p.rows[Math.min(10, Math.floor(hu * 11))] - y) * ay] : [(p.rule[1] - x) * ax, 0];
        const vo = hv >= p.mix[2], to = vo ? [(p.own[Math.min(5, Math.floor(hu * 6))] - x) * ax, 0] : [0, (p.rule[2] - y) * ay];
        const vg = hv < p.mix[3], tg = vg ? [(p.colE[Math.min(7, Math.floor(hu * 8))] - x) * ax, 0] : [0, (p.rowE[Math.min(12, Math.floor(hu * 13))] - y) * ay];
        const tnx = wc * (vc ? 0 : 1) + wr * (hr ? 1 : 0) + wo * (vo ? 0 : 1) + g * (vg ? 0 : 1), tny = wc * (vc ? 1 : 0) + wr * (hr ? 0 : 1) + wo * (vo ? 1 : 0) + g * (vg ? 1 : 0);
        const inR = (x >= R[0] - padx && x <= R[2] + padx && y >= R[1] - pady && y <= R[3] + pady) ? 1 : 0;
        const inx = (Math.min(R[2] - padx * 0.6, Math.max(R[0] + padx * 0.6, x)) - x) * ax, iny = (Math.min(R[3] - pady * 0.6, Math.max(R[1] + pady * 0.6, y)) - y) * ay;
        const aOff = 0.78 + 0.22 * Math.sin(p.f * 0.05 + x * 11) * Math.sin(p.f * 0.037 - y * 9);
        const aFig = aOff + ((1 - Math.exp(-tl / L)) - aOff) * cF;
        const As = wc * (1 - Math.exp(-Math.hypot(...tc) / L)) + wr * (1 - Math.exp(-Math.hypot(...tr) / L)) + wo * (1 - Math.exp(-Math.hypot(...to) / L)) + g * (1 - Math.exp(-Math.hypot(...tg) / L));
        let A = wOff * aFig + inR * As;
        let px = wOff * cF * tdx + inR * (wc * tc[0] + wr * tr[0] + wo * to[0] + g * tg[0]) + (1 - inR) * Math.min(1, wS) * inx * 2;
        let py = wOff * cF * tdy + inR * (wc * tc[1] + wr * tr[1] + wo * to[1] + g * tg[1]) + (1 - inR) * Math.min(1, wS) * iny * 2;
        if (p.acc > 0 && accId[i] < 0.055) {
          const ax2 = (p.rule[3] - x) * ax, ay2 = (Math.min(R[3], Math.max(R[1], y)) - y) * ay;
          px += (ax2 - px) * p.acc; py += (ay2 - py) * p.acc; A += (1 - Math.exp(-Math.hypot(ax2, ay2) / L) - A) * p.acc;
        }
        A = Math.max(A, PHYS.floor);
        let hot = 0;
        for (const h of p.hot) { if (h[2] > 0) { const qx = (x - h[0]) * ax, qy = (y - h[1]) * ay; hot += h[2] * Math.exp(-(qx * qx + qy * qy) / (u.hotR * u.hotR)); } }
        A += hot * 1.9;
        const k = 1 - Math.min(hot, 0.85); px *= k; py *= k;
        const pl = Math.hypot(px, py); if (pl > 0.12) { px *= 0.12 / pl; py *= 0.12 / pl; }
        let pushx = 0, pushy = 0;
        if (p.ptr[2] > 0) { const qx = (x - p.ptr[0]) * ax, qy = (y - p.ptr[1]) * ay, d2 = qx * qx + qy * qy, e = p.ptr[2] * Math.exp(-d2 / (u.ptrR * u.ptrR)) / (Math.sqrt(d2) + 0.003) * u.kick * 2.6; pushx = qx * e; pushy = qy * e; }
        let rx = rnd() * 2 - 1, ry = rnd() * 2 - 1; rx *= Math.abs(rx); ry *= Math.abs(ry);
        const rt = (rnd() * 2 - 1) * inR * u.kick * 1.7;
        vx = vx * PHYS.damp + (px * PHYS.pull + rx * A * u.kick + pushx + tnx * rt) / ax;
        vy = vy * PHYS.damp + (py * PHYS.pull + ry * A * u.kick + pushy + tny * rt) / ay;
        x += vx; y += vy;
        if (x < 0 || x > 1) { x = Math.min(1, Math.max(0, x)); vx *= -0.4; }
        if (y < 0 || y > 1) { y = Math.min(1, Math.max(0, y)); vy *= -0.4; }
        s[i * 4] = x; s[i * 4 + 1] = y; s[i * 4 + 2] = vx; s[i * 4 + 3] = vy;
      }
    },
    draw(p) {
      const W = canvas.width, H = canvas.height, u = unitsFor(p.S); ctx.clearRect(0, 0, W, H);
      const ink = INK(p.dark).map(c => Math.round(c * 255)), red = RED(p.dark).map(c => Math.round(c * 255));
      const sz = Math.max(1.4, p.px * 1.1), R = p.rect;
      const bk = [[], [], [], []]; // ink full, ink dim, red, outside-dim
      for (let i = 0; i < n; i++) {
        const x = s[i * 4], y = s[i * 4 + 1]; let ring = 0;
        for (const h of p.hot) { if (h[3] > 0) { const qx = (x - h[0]) * p.A[0], qy = (y - h[1]) * p.A[1]; ring = Math.max(ring, Math.exp(-(qx * qx + qy * qy) / (u.hotR * u.hotR * 1.9)) * h[3]); } }
        let masked = false; for (let k = 0; k < 64; k += 4) { const m = p.masks.slice(k, k + 4); if (m[2] > m[0] && x > m[0] - 0.012 && x < m[2] + 0.012 && y > m[1] - 0.02 && y < m[3] + 0.02) { masked = true; break; } } if (masked) continue;
        const inside = x >= R[0] && x <= R[2] && y >= R[1] && y <= R[3];
        bk[ring > 0.36 ? 2 : (!inside && p.out < 1 ? 3 : (p.quiet < 1 && ring < 0.3 ? 1 : 0))].push(i);
      }
      const base = p.dark ? 0.72 : 0.85, cols = [[ink, base], [ink, base * p.quiet], [red, 1], [ink, base * p.quiet * p.out]];
      if (p.inA < 1) cols[0][1] = base * p.inA, cols[1][1] = base * p.quiet * p.inA;
      bk.forEach((list, b) => { ctx.fillStyle = `rgba(${cols[b][0].join(',')},${cols[b][1]})`; for (const i of list) ctx.fillRect(s[i * 4] * W - sz / 2, s[i * 4 + 1] * H - sz / 2, sz, sz); });
    },
    read(m) { return s.subarray(0, m * 4); },
    readAsync(m) { return s.subarray(0, m * 4); }
  };
}

// A canvas that already holds a webgl2 context cannot give a 2d one, so the caller recreates the node on failure.
export function createPlateSafe(canvas, opts, force2d = false) {
  let sim = null;
  if (!force2d) { try { sim = createGL(canvas, opts.count); } catch (e) { sim = null; } }
  if (!sim) {
    const c2 = document.createElement('canvas'); c2.id = canvas.id; c2.className = canvas.className; c2.setAttribute('aria-hidden', 'true'); canvas.replaceWith(c2); canvas = c2;
    sim = create2D(canvas, Math.min(7000, Math.round(opts.count / 6)));
  }
  return { sim, canvas };
}
