// Sand on a plate. WebGL2 transform-feedback particle sim (one buffer pair, no CPU in the loop) with a
// Canvas2D fallback that runs the same physics on fewer grains. Seeded start, fixed 60 Hz step.
import { COL_X, ROW_Y } from './model.js';
const BAR_Y = ROW_Y[2];

const SEED = 0xC1AD21;
const PI = Math.PI;

function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export const PHYS = { kick: 0.0036, damp: 0.80, pull: 0.0024, floor: 0.13, lineW: 0.034, hotR: 0.042 };

function seedState(n) {
  const r = mulberry32(SEED), a = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { a[i * 4] = r(); a[i * 4 + 1] = r(); }
  return a;
}

const nearest = (x, arr) => { let b = 9; for (const v of arr) { const d = v - x; if (Math.abs(d) < Math.abs(b)) b = d; } return b; };
// The off-resonance figure morphs with frequency: (m,n) = (3,5) exactly at the refused-proposal resonance.
const mn = f => [3 + (f - 301) / 70, 5 + (f - 301) / 45];
const chl = (x, y, m = 3, n = 5) => Math.cos(m * PI * x) * Math.cos(n * PI * y) - Math.cos(n * PI * x) * Math.cos(m * PI * y);
function chlGrad(x, y, m = 3, n = 5) {
  return [-m * PI * Math.sin(m * PI * x) * Math.cos(n * PI * y) + n * PI * Math.sin(n * PI * x) * Math.cos(m * PI * y),
          -n * PI * Math.cos(m * PI * x) * Math.sin(n * PI * y) + m * PI * Math.cos(n * PI * x) * Math.sin(m * PI * y)];
}
// extra 2D structure: columns get a header rule on top, rows a left rule, owners a cross-bar on the conflict row
const TOPY = 0.012, LEFTX = 0.012;

// order = share of sampled grains sitting on a line of the dominant structure (measured, not scripted)
export function orderOf(buf, n, p) {
  const w = p.w; let k = 0, m = 0; for (let i = 0; i < 4; i++) if (w[i] > m) { m = w[i]; k = i; }
  if (m < 0.3) return { order: 0, mode: -1 };
  let on = 0;
  for (let i = 0; i < n; i++) {
    const x = buf[i * 4], y = buf[i * 4 + 1];
    let ok;
    if (k === 0) ok = Math.min(Math.abs(nearest(x, COL_X)), Math.abs(y - TOPY)) < 0.014;
    else if (k === 2) ok = Math.min(Math.abs(nearest(y, ROW_Y)), Math.abs(x - LEFTX)) < 0.014;
    else if (k === 3) ok = Math.min(Math.abs(nearest(x, p.own)), Math.abs(y - BAR_Y)) < 0.014;
    else { const g = chlGrad(x, y); ok = Math.abs(chl(x, y)) / Math.max(Math.hypot(g[0], g[1]), 1) < 0.008; }
    if (ok) on++;
  }
  return { order: on / n, mode: k };
}

const UPDATE_VS = `#version 300 es
precision highp float;
layout(location=0) in vec4 aState;
uniform vec4 uW; uniform float uCols[6]; uniform float uRows[11]; uniform float uOwn[6]; uniform vec3 uHot[5];
uniform uint uFrame; uniform float uF; uniform float uBar; uniform vec4 uPhys; uniform vec2 uPhys2;
out vec4 vState;
const float PI = 3.14159265;
float nearArr6(float x, float a[6]) { float b = 9.0; for (int i = 0; i < 6; i++) { float d = a[i] - x; if (abs(d) < abs(b)) b = d; } return b; }
float nearRows(float y) { float b = 9.0; for (int i = 0; i < 11; i++) { float d = uRows[i] - y; if (abs(d) < abs(b)) b = d; } return b; }
uint hh(uint x) { x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; x ^= x >> 16; return x; }
void main() {
  vec2 p = aState.xy, v = aState.zw;
  float dc = nearArr6(p.x, uCols), dr = nearRows(p.y), dw = nearArr6(p.x, uOwn);
  float fm = 3.0 + (uF - 301.0) / 70.0, fn = 5.0 + (uF - 301.0) / 45.0;
  float cxm = cos(fm*PI*p.x), cxn = cos(fn*PI*p.x), cym = cos(fm*PI*p.y), cyn = cos(fn*PI*p.y);
  float u = cxm*cyn - cxn*cym;
  vec2 g = vec2(-fm*PI*sin(fm*PI*p.x)*cyn + fn*PI*sin(fn*PI*p.x)*cym, -fn*PI*cxm*sin(fn*PI*p.y) + fm*PI*cxn*sin(fm*PI*p.y));
  vec2 td = -u * g / max(dot(g, g), 1.0);
  float tl = length(td); if (tl > 0.1) td *= 0.1 / tl;
  float lw = uPhys2.x;
  float cdy = 0.012 - p.y, rdx = 0.012 - p.x, ody = uBar - p.y;
  vec2 tc = abs(dc) <= abs(cdy) ? vec2(dc, 0.0) : vec2(0.0, cdy);
  vec2 tr = abs(dr) <= abs(rdx) ? vec2(0.0, dr) : vec2(rdx, 0.0);
  vec2 to = abs(dw) <= abs(ody) ? vec2(dw, 0.0) : vec2(0.0, ody);
  float wOff = max(0.0, 1.0 - (uW.x + uW.z + uW.w));
  float cF = 0.72 + 0.28 * clamp(uW.y, 0.0, 1.0);
  float aOff = 0.78 + 0.22 * sin(uF * 0.05 + p.x * 11.0) * sin(uF * 0.037 - p.y * 9.0);
  float aFig = mix(aOff, 1.0 - exp(-tl / lw), cF);
  float A = wOff * aFig + uW.x * (1.0 - exp(-length(tc) / lw)) + uW.z * (1.0 - exp(-length(tr) / lw)) + uW.w * (1.0 - exp(-length(to) / lw));
  A = max(A, uPhys.w);
  float hot = 0.0;
  for (int i = 0; i < 5; i++) { vec2 q = p - uHot[i].xy; hot += uHot[i].z * exp(-dot(q, q) / (uPhys2.y * uPhys2.y)); }
  A += hot * 1.9;
  vec2 pull = wOff * cF * td + uW.x * tc + uW.z * tr + uW.w * to;
  pull *= 1.0 - clamp(hot, 0.0, 0.85);
  uint id = uint(gl_VertexID);
  uint a = hh(id * 747796405u + uFrame * 2891336453u + 0x1234567u);
  uint b = hh(a ^ 0x9e3779b9u);
  vec2 r = vec2(float(a & 0xffffu), float(b & 0xffffu)) / 32767.5 - 1.0;
  r = r * abs(r);
  v = v * uPhys.y + pull * uPhys.z + r * A * uPhys.x;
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
uniform float uPx; uniform vec4 uW; uniform vec4 uRed; uniform vec3 uInk; uniform vec3 uRedC; uniform float uDark;
out vec4 vC;
void main() {
  vec2 p = aState.xy;
  gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);
  float sp = length(aState.zw);
  float calm = 1.0 - smoothstep(0.0006, 0.007, sp);
  float rr = fract(sin(float(gl_VertexID) * 12.9898) * 43758.5453);
  float t = 0.0085;
  float red = uW.x * step(abs(p.x - uRed.x), t) + uW.z * step(abs(p.y - uRed.y), t) + uW.w * (step(abs(p.x - uRed.z), t) + step(abs(p.x - uRed.w), t));
  red = clamp(red, 0.0, 1.0);
  gl_PointSize = uPx * (0.8 + 0.85 * rr) * mix(mix(0.8, 1.0, uDark), 1.4, red);
  vec3 col = mix(uInk, uRedC, red);
  float a = mix(0.4, 0.95, calm) * (0.62 + 0.38 * rr) * mix(0.62, 1.0, uDark);
  a = mix(a, 1.0, red);
  vC = vec4(col * a, a);
}`;
const DRAW_FS = `#version 300 es
precision mediump float; in vec4 vC; out vec4 o;
void main() { float d = length(gl_PointCoord - 0.5); float k = smoothstep(0.5, 0.18, d); o = vC * k; }`;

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

export function makeParams() {
  return { f: 120, w: [0, 0, 0, 0], own: [0.17, 0.17, 0.37, 0.56, 0.74, 0.91], hot: [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]],
           red: [COL_X[2], ROW_Y[5], 0.17, 0.27], dark: true };
}

function createGL(canvas, count) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) throw new Error('no webgl2');
  const up = program(gl, UPDATE_VS, UPDATE_FS, ['vState']);
  const dr = program(gl, DRAW_VS, DRAW_FS);
  const U = {}, D = {};
  for (const n of ['uW', 'uCols', 'uRows', 'uOwn', 'uHot', 'uFrame', 'uF', 'uPhys', 'uPhys2', 'uBar']) U[n] = gl.getUniformLocation(up, n);
  for (const n of ['uPx', 'uW', 'uRed', 'uInk', 'uRedC', 'uDark']) D[n] = gl.getUniformLocation(dr, n);
  const data = seedState(count);
  const bufs = [gl.createBuffer(), gl.createBuffer()];
  const vaos = [gl.createVertexArray(), gl.createVertexArray()];
  const tfs = [gl.createTransformFeedback(), gl.createTransformFeedback()];
  bufs.forEach((b, i) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_COPY);
    gl.bindVertexArray(vaos[i]); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, tfs[i]); gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, b);
  });
  gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, null); gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER, null);
  let cur = 0, frame = 0, n = count, pend = null; const rb = gl.createBuffer();
  const colsA = new Float32Array(COL_X), rowsA = new Float32Array(ROW_Y);
  const fxLost = { v: false };
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); fxLost.v = true; });
  return {
    kind: 'webgl2', get count() { return n; }, set count(v) { n = Math.min(count, Math.max(2000, v | 0)); },
    lost: fxLost,
    step(p) {
      gl.useProgram(up);
      gl.uniform4f(U.uW, p.w[0], p.w[1], p.w[2], p.w[3]);
      gl.uniform1fv(U.uCols, colsA); gl.uniform1fv(U.uRows, rowsA); gl.uniform1fv(U.uOwn, new Float32Array(p.own));
      gl.uniform3fv(U.uHot, new Float32Array(p.hot.flat()));
      gl.uniform1ui(U.uFrame, frame++ >>> 0); gl.uniform1f(U.uF, p.f); gl.uniform1f(U.uBar, BAR_Y);
      gl.uniform4f(U.uPhys, PHYS.kick, PHYS.damp, PHYS.pull, PHYS.floor); gl.uniform2f(U.uPhys2, PHYS.lineW, PHYS.hotR);
      gl.enable(gl.RASTERIZER_DISCARD);
      gl.bindVertexArray(vaos[cur]); gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, tfs[1 - cur]);
      gl.beginTransformFeedback(gl.POINTS); gl.drawArrays(gl.POINTS, 0, n); gl.endTransformFeedback();
      gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null); gl.bindVertexArray(null);
      gl.disable(gl.RASTERIZER_DISCARD);
      cur = 1 - cur;
    },
    draw(p, px) {
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(dr); gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1f(D.uPx, px); gl.uniform4f(D.uW, p.w[0], p.w[1], p.w[2], p.w[3]); gl.uniform4f(D.uRed, p.red[0], p.red[1], p.red[2], p.red[3]);
      if (p.dark) { gl.uniform3f(D.uInk, 0.93, 0.89, 0.80); gl.uniform3f(D.uRedC, 1.0, 0.27, 0.17); }
      else { gl.uniform3f(D.uInk, 0.05, 0.05, 0.06); gl.uniform3f(D.uRedC, 0.86, 0.06, 0.02); }
      gl.uniform1f(D.uDark, p.dark ? 1 : 0);
      gl.bindVertexArray(vaos[cur]); gl.drawArrays(gl.POINTS, 0, p.dark ? n : (n * 0.78) | 0); gl.bindVertexArray(null);
      gl.disable(gl.BLEND);
    },
    read(m) {
      const out = new Float32Array(m * 4);
      gl.bindBuffer(gl.COPY_READ_BUFFER, bufs[cur]); gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, out); gl.bindBuffer(gl.COPY_READ_BUFFER, null);
      return out;
    },
    // non-blocking sample: copy to a side buffer, fence, and read it back once the GPU has passed the fence
    readAsync(m) {
      let res = null;
      if (pend) {
        const st = gl.clientWaitSync(pend.sync, 0, 0);
        if (st === gl.ALREADY_SIGNALED || st === gl.CONDITION_SATISFIED) {
          const out = new Float32Array(pend.m * 4);
          gl.bindBuffer(gl.COPY_READ_BUFFER, rb); gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, out); gl.bindBuffer(gl.COPY_READ_BUFFER, null);
          gl.deleteSync(pend.sync); pend = null; res = out;
        } else if (st === gl.WAIT_FAILED) { pend = null; }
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

function create2D(canvas, count) {
  const ctx = canvas.getContext('2d');
  const s = seedState(count); let n = count, frame = 0;
  const rnd = mulberry32(SEED ^ 0x55);
  return {
    kind: 'canvas2d', get count() { return n; }, set count(v) { n = Math.min(count, Math.max(1000, v | 0)); },
    lost: { v: false },
    step(p) {
      const [wc, wd, wr, wo] = p.w, wOff = Math.max(0, 1 - (wc + wr + wo)), lw = PHYS.lineW;
      frame++;
      for (let i = 0; i < n; i++) {
        let x = s[i * 4], y = s[i * 4 + 1], vx = s[i * 4 + 2], vy = s[i * 4 + 3];
        const dc = nearest(x, COL_X), dr = nearest(y, ROW_Y), dw = nearest(x, p.own);
        const [fm, fn] = mn(p.f);
        const u = chl(x, y, fm, fn), g = chlGrad(x, y, fm, fn), gg = Math.max(g[0] * g[0] + g[1] * g[1], 1);
        const cdy = TOPY - y, rdx = LEFTX - x, ody = BAR_Y - y;
        const tc = Math.abs(dc) <= Math.abs(cdy) ? [dc, 0] : [0, cdy], tr = Math.abs(dr) <= Math.abs(rdx) ? [0, dr] : [rdx, 0], to = Math.abs(dw) <= Math.abs(ody) ? [dw, 0] : [0, ody];
        const cF = 0.72 + 0.28 * Math.min(1, Math.max(0, wd));
        let tdx = -u * g[0] / gg, tdy = -u * g[1] / gg; const tl = Math.hypot(tdx, tdy); if (tl > 0.1) { tdx *= 0.1 / tl; tdy *= 0.1 / tl; }
        const aOff = 0.78 + 0.22 * Math.sin(p.f * 0.05 + x * 11) * Math.sin(p.f * 0.037 - y * 9);
        let A = wOff * (aOff + (1 - Math.exp(-tl / lw) - aOff) * cF) + wc * (1 - Math.exp(-Math.hypot(...tc) / lw)) + wr * (1 - Math.exp(-Math.hypot(...tr) / lw)) + wo * (1 - Math.exp(-Math.hypot(...to) / lw));
        A = Math.max(A, PHYS.floor);
        let hot = 0;
        for (const h of p.hot) { if (h[2] > 0) { const qx = x - h[0], qy = y - h[1]; hot += h[2] * Math.exp(-(qx * qx + qy * qy) / (PHYS.hotR * PHYS.hotR)); } }
        A += hot * 1.9;
        const k = 1 - Math.min(hot, 0.85);
        const fw = wOff * cF, px = (fw * tdx + wc * tc[0] + wr * tr[0] + wo * to[0]) * k, py = (fw * tdy + wc * tc[1] + wr * tr[1] + wo * to[1]) * k;
        let rx = rnd() * 2 - 1, ry = rnd() * 2 - 1; rx *= Math.abs(rx); ry *= Math.abs(ry);
        vx = vx * PHYS.damp + px * PHYS.pull + rx * A * PHYS.kick;
        vy = vy * PHYS.damp + py * PHYS.pull + ry * A * PHYS.kick;
        x += vx; y += vy;
        if (x < 0 || x > 1) { x = Math.min(1, Math.max(0, x)); vx *= -0.4; }
        if (y < 0 || y > 1) { y = Math.min(1, Math.max(0, y)); vy *= -0.4; }
        s[i * 4] = x; s[i * 4 + 1] = y; s[i * 4 + 2] = vx; s[i * 4 + 3] = vy;
      }
    },
    draw(p, px) {
      const W = canvas.width, H = canvas.height; ctx.clearRect(0, 0, W, H);
      const ink = p.dark ? '236,226,204' : '14,14,16', red = p.dark ? '255,69,43' : '204,26,15';
      const sz = Math.max(1.4, px * (p.dark ? 1.1 : 0.95)); ctx.globalCompositeOperation = 'source-over';
      const [wc, , wr, wo] = p.w;
      const buckets = [[], []];
      for (let i = 0; i < n; i++) {
        const x = s[i * 4], y = s[i * 4 + 1];
        const isRed = (wc * (Math.abs(x - p.red[0]) < 0.0085) + wr * (Math.abs(y - p.red[1]) < 0.0065) + wo * (Math.abs(x - p.red[2]) < 0.0065 || Math.abs(x - p.red[3]) < 0.0065)) > 0.5;
        buckets[isRed ? 1 : 0].push(i);
      }
      for (let b = 0; b < 2; b++) {
        ctx.fillStyle = `rgba(${b ? red : ink},${b ? 1 : (p.dark ? 0.7 : 0.55)})`;
        for (const i of buckets[b]) ctx.fillRect(s[i * 4] * W - sz / 2, s[i * 4 + 1] * H - sz / 2, sz, sz);
      }
      ctx.globalCompositeOperation = 'source-over';
    },
    read(m) { return s.subarray(0, m * 4); },
    readAsync(m) { return s.subarray(0, m * 4); }
  };
}

// A canvas that already holds a webgl2 context cannot give a 2d one, so the caller recreates the node on failure.
export function createPlateSafe(host, opts, force2d = false) {
  let canvas = host.querySelector('canvas'), sim = null;
  if (!force2d) { try { sim = createGL(canvas, opts.count); } catch (e) { sim = null; } }
  if (!sim) {
    const c2 = document.createElement('canvas'); c2.className = canvas.className; c2.setAttribute('aria-hidden', 'true'); canvas.replaceWith(c2); canvas = c2;
    sim = create2D(canvas, Math.min(6000, Math.round(opts.count / 6)));
  }
  return { sim, canvas };
}
