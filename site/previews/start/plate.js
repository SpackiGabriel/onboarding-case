// Sand on a plate, as a pure function. No simulation, no inertia, no time-to-settle:
// every grain has a fixed random identity and a target on each structure (a column line, a row line, a person line).
// Its position is the weighted sum of those targets, so the first frame after any input is already the equilibrium.
// Decorative extras (micro-jitter, the pointer's trail) are added on top and never carry information.
// A Canvas2D fallback computes the same function for fewer grains.

const SEED = 0xC1AD21;
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const fract = x => x - Math.floor(x);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

export const THICK = 4.2, NHOT = 8, NTRAIL = 8, NMASK = 6, TRAIL_R = 64;

export function makeParams() {
  return {
    res: [1, 1], dpr: 1, time: 0, jit: 0, w: [1, 0, 0, 0], loose: 0,
    rect: [0, 0, 1, 1], colX: new Array(6).fill(0), guessX: 0, rowY: new Array(8).fill(0), pplX: new Array(8).fill(0),
    hot: [], hotAmp: 0, trail: [], quiet: 1, masks: [], dark: true
  };
}
// the part of the parameters that defines the plate's state (no time, no pointer)
export function stateOf(p) {
  const r = v => (Array.isArray(v) ? v.map(r) : typeof v === 'number' ? Math.round(v * 1000) / 1000 : v);
  return r({ w: p.w, loose: p.loose, rect: p.rect, colX: p.colX, guessX: p.guessX, rowY: p.rowY, pplX: p.pplX, hot: p.hot, hotAmp: p.hotAmp, quiet: p.quiet, masks: p.masks });
}

function seedGrains(n) {
  const r = mulberry32(SEED), a = new Float32Array(n * 4);
  for (let i = 0; i < n * 4; i++) a[i] = r();
  return a;
}

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec4 aG;
uniform vec2 uRes; uniform float uDpr, uTime, uJit, uLoose, uGuessX, uHotAmp, uQuiet, uDark;
uniform vec4 uW, uR; uniform float uColX[6]; uniform float uRowY[8]; uniform float uPplX[8];
uniform vec4 uHot[${NHOT}]; uniform vec3 uTrail[${NTRAIL}]; uniform vec4 uMask[${NMASK}];
uniform vec3 uInk, uRedC;
out vec4 vC;
float fr(float x) { return x - floor(x); }
void main() {
  float hu = aG.x, hv = aG.y, hw = aG.z, hz = aG.w;
  float pe = hw + hz - 1.0;
  float stray = step(0.93, fr(hu * 517.3 + hw * 91.7));
  float off = pe * ${THICK.toFixed(1)} * (1.0 + stray * 4.0);
  float ly = mix(uR.y, uR.w, hv);
  // columns
  int jc = int(min(5.0, floor(hu * 6.0)));
  vec2 tCol = vec2(uColX[jc] + off, ly);
  // the guess: a seventh haze of sand with no line in it
  int j7 = int(min(6.0, floor(hu * 7.0)));
  vec2 tGuess = j7 < 6 ? vec2(uColX[j7] + off, ly) : vec2(mix(uGuessX, uR.z, fr(hz * 3.7 + hu * 11.0)), ly);
  // rows
  int jr = int(min(7.0, floor(hu * 8.0)));
  vec2 tRow = vec2(mix(uR.x, uR.z, hv), uRowY[jr] + off);
  // people
  int jp = int(min(7.0, floor(hu * 8.0)));
  vec2 tPpl = vec2(uPplX[jp] + off, ly);
  // loose: the list as it arrived
  vec2 tLoose = vec2(mix(uR.x, uR.z, fr(hw * 7.31 + hu)), ly);
  vec2 p = uW.x * tCol + uW.y * tGuess + uW.z * tRow + uW.w * tPpl + uLoose * tLoose;
  // red: the cells in question, from the equilibrium position
  float red = 0.0;
  for (int i = 0; i < ${NHOT}; i++) { vec4 h = uHot[i]; if (h.z > h.x) { vec2 d = max(max(h.xy - p, p - h.zw), vec2(0.0)); red = max(red, 1.0 - smoothstep(0.0, 5.0, length(d))); } }
  red *= uHotAmp;
  // decorative micro-jitter, bigger while the sand is loose
  p += uJit * vec2(sin(uTime * (0.7 + hz) + hu * 50.0), cos(uTime * (0.6 + hw) + hv * 40.0)) * (0.55 + 3.5 * uLoose);
  // the pointer stirs grains from its trail, from the first frame
  for (int i = 0; i < ${NTRAIL}; i++) {
    vec3 t = uTrail[i]; if (t.z > 0.0) {
      vec2 d = p - t.xy; float r2 = dot(d, d), k = t.z * exp(-r2 / (${TRAIL_R.toFixed(1)} * ${TRAIL_R.toFixed(1)})), l = sqrt(r2) + 1.0;
      p += d / l * k * 30.0 + vec2(-d.y, d.x) / l * k * 14.0 * (hw - 0.5) * 2.0;
    }
  }
  gl_Position = vec4(p.x / uRes.x * 2.0 - 1.0, 1.0 - p.y / uRes.y * 2.0, 0.0, 1.0);
  float a = (0.34 + 0.5 * hz) * (uDark > 0.5 ? 0.92 : 1.0);
  float clear = 1.0;
  for (int i = 0; i < ${NMASK}; i++) { vec4 m = uMask[i]; if (m.z > m.x) { vec2 d = max(max(m.xy - p, p - m.zw), vec2(0.0)); clear *= mix(0.1, 1.0, smoothstep(0.0, 26.0, length(d))); } }
  a = mix(a * mix(uQuiet, 1.0, 0.0), 1.0, red) * clear;
  a *= mix(uQuiet, 1.0, red);
  gl_PointSize = uDpr * (0.9 + hw * 0.9) * (1.0 + 0.4 * red) * 1.35;
  vec3 col = mix(uInk, uRedC, red);
  vC = vec4(col * a, a);
}`;
const FS = `#version 300 es
precision mediump float; in vec4 vC; out vec4 o;
void main() { float d = length(gl_PointCoord - 0.5); o = vC * smoothstep(0.5, 0.2, d); }`;

const INK = d => (d ? [0.93, 0.89, 0.8] : [0.045, 0.04, 0.035]);
const RED = d => (d ? [1.0, 0.29, 0.19] : [0.78, 0.07, 0.03]);
const F32 = a => new Float32Array(a);
const pad = (list, n, w) => { const o = []; for (let i = 0; i < n; i++) o.push(...(list[i] || new Array(w).fill(0))); return o; };

function compile(gl, type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }

function createGL(canvas, count) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('no webgl2');
  const pr = gl.createProgram(); gl.attachShader(pr, compile(gl, gl.VERTEX_SHADER, VS)); gl.attachShader(pr, compile(gl, gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  const U = {}; for (const n of ['uRes', 'uDpr', 'uTime', 'uJit', 'uLoose', 'uGuessX', 'uHotAmp', 'uQuiet', 'uDark', 'uW', 'uR', 'uColX', 'uRowY', 'uPplX', 'uHot', 'uTrail', 'uMask', 'uInk', 'uRedC']) U[n] = gl.getUniformLocation(pr, n);
  const buf = gl.createBuffer(), vao = gl.createVertexArray();
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, seedGrains(count), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
  let n = count; const lost = { v: false };
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost.v = true; });
  return {
    kind: 'webgl2', get count() { return n; }, set count(v) { n = Math.min(count, Math.max(4000, v | 0)); }, lost,
    draw(p) {
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(pr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform2f(U.uRes, p.res[0], p.res[1]); gl.uniform1f(U.uDpr, p.dpr); gl.uniform1f(U.uTime, p.time); gl.uniform1f(U.uJit, p.jit); gl.uniform1f(U.uLoose, p.loose);
      gl.uniform1f(U.uGuessX, p.guessX); gl.uniform1f(U.uHotAmp, p.hotAmp); gl.uniform1f(U.uQuiet, p.quiet); gl.uniform1f(U.uDark, p.dark ? 1 : 0);
      gl.uniform4f(U.uW, ...p.w); gl.uniform4f(U.uR, ...p.rect); gl.uniform1fv(U.uColX, F32(p.colX)); gl.uniform1fv(U.uRowY, F32(p.rowY)); gl.uniform1fv(U.uPplX, F32(p.pplX));
      gl.uniform4fv(U.uHot, F32(pad(p.hot, NHOT, 4))); gl.uniform3fv(U.uTrail, F32(pad(p.trail, NTRAIL, 3))); gl.uniform4fv(U.uMask, F32(pad(p.masks, NMASK, 4)));
      gl.uniform3f(U.uInk, ...INK(p.dark)); gl.uniform3f(U.uRedC, ...RED(p.dark));
      gl.bindVertexArray(vao); gl.drawArrays(gl.POINTS, 0, n); gl.bindVertexArray(null); gl.disable(gl.BLEND);
    },
    // checksum of what the canvas shows, read in the same task as draw (test hook)
    checksum() {
      const w = canvas.width, h = canvas.height, px = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      let s = 0, nz = 0; for (let i = 0; i < px.length; i += 4) { if (px[i + 3]) { nz++; s = (s * 31 + px[i] * 3 + px[i + 1] * 5 + px[i + 2] * 7 + px[i + 3] + (i >> 2)) % 2147483629; } }
      return { sum: s, lit: nz };
    }
  };
}

function create2D(canvas, count) {
  const ctx = canvas.getContext('2d'), g = seedGrains(count); let n = count;
  return {
    kind: 'canvas2d', get count() { return n; }, set count(v) { n = Math.min(count, Math.max(2000, v | 0)); }, lost: { v: false },
    draw(p) {
      const W = canvas.width, H = canvas.height, k = W / p.res[0]; ctx.clearRect(0, 0, W, H);
      const ink = INK(p.dark).map(c => Math.round(c * 255)), red = RED(p.dark).map(c => Math.round(c * 255)), R = p.rect, [wc, wg, wr, wp] = p.w, sz = Math.max(1.6, p.dpr * 1.5);
      const buckets = new Map();
      for (let i = 0; i < n; i++) {
        const hu = g[i * 4], hv = g[i * 4 + 1], hw = g[i * 4 + 2], hz = g[i * 4 + 3], pe = hw + hz - 1, stray = fract(hu * 517.3 + hw * 91.7) >= 0.93 ? 4 : 0, off = pe * THICK * (1 + stray);
        const ly = R[1] + (R[3] - R[1]) * hv, jc = Math.min(5, Math.floor(hu * 6)), j7 = Math.min(6, Math.floor(hu * 7)), jr = Math.min(7, Math.floor(hu * 8));
        const gx = j7 < 6 ? p.colX[j7] + off : p.guessX + (R[2] - p.guessX) * fract(hz * 3.7 + hu * 11), lx = R[0] + (R[2] - R[0]) * fract(hw * 7.31 + hu);
        let x = wc * (p.colX[jc] + off) + wg * gx + wr * (R[0] + (R[2] - R[0]) * hv) + wp * (p.pplX[jr] + off) + p.loose * lx;
        let y = wc * ly + wg * ly + wr * (p.rowY[jr] + off) + wp * ly + p.loose * ly;
        let r = 0; for (const h of p.hot) if (h[2] > h[0] && x >= h[0] - 3 && x <= h[2] + 3 && y >= h[1] - 3 && y <= h[3] + 3) { r = p.hotAmp; break; }
        for (const t of p.trail) if (t[2] > 0) { const dx = x - t[0], dy = y - t[1], r2 = dx * dx + dy * dy, kk = t[2] * Math.exp(-r2 / (TRAIL_R * TRAIL_R)), l = Math.sqrt(r2) + 1; x += dx / l * kk * 30; y += dy / l * kk * 30; }
        let a = (0.34 + 0.5 * hz) * (r ? 1 : p.quiet), clear = 1;
        for (const m of p.masks) if (m[2] > m[0] && x > m[0] && x < m[2] && y > m[1] && y < m[3]) clear = 0.1;
        a = Math.round(a * clear * 10) / 10; if (a <= 0) continue;
        const key = (r ? 'r' : 'i') + a; (buckets.get(key) || buckets.set(key, []).get(key)).push(x * k, y * k);
      }
      for (const [key, pts] of buckets) { const c = key[0] === 'r' ? red : ink; ctx.fillStyle = `rgba(${c.join(',')},${key.slice(1)})`; for (let i = 0; i < pts.length; i += 2) ctx.fillRect(pts[i] - sz / 2, pts[i + 1] - sz / 2, sz, sz); }
    },
    checksum() { const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data; let s = 0, nz = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) { nz++; s = (s * 31 + d[i - 3] + (i >> 2)) % 2147483629; } return { sum: s, lit: nz }; }
  };
}

// A canvas that already holds a webgl2 context cannot give a 2d one, so the caller recreates the node on failure.
export function createPlateSafe(canvas, opts, force2d = false) {
  let sim = null;
  if (!force2d) { try { sim = createGL(canvas, opts.count); } catch (e) { sim = null; } }
  if (!sim) {
    const c2 = document.createElement('canvas'); c2.id = canvas.id; c2.className = canvas.className; c2.setAttribute('aria-hidden', 'true'); canvas.replaceWith(c2); canvas = c2;
    sim = create2D(canvas, Math.min(9000, Math.round(opts.count / 4)));
  }
  return { sim, canvas };
}
export { smooth };
