// The equilibrium is a pure function of the contact model and the handle.
// Presentation adds two continuous, interruptible tracks: each stable grain identity
// blends their displayed poses, without reading the raw target.
// Settling time never gates interaction.
// WebGL and Canvas2D share the same choreography.

const SEED = 0xC1AD21;
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const fract = x => x - Math.floor(x);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

export const THICK = 4.2, NHOT = 24, NTRAIL = 8, NMASK = 12, TRAIL_R = 64;
const NOT = -9999;

export function makeParams() {
  return {
    res: [1, 1], dpr: 1, time: 0, jit: 0, w: [0, 0, 0, 1], visualW: [0, 0, 0, 1], fastW: [0, 0, 0, 1], slowW: [0, 0, 0, 1], energy: 0, pulse: 0,
    rect: [0, 0, 1, 1], colX: new Array(6).fill(0), guessX: 0, rowY: new Array(8).fill(0), pplX: new Array(8).fill(0),
    hot: [], hotAmp: 0, trail: [], quiet: 1, masks: [], dark: true, haze: true, titleBg: 0
  };
}
// the part of the parameters that defines the plate's state (no time, no pointer)
export function stateOf(p) {
  const r = v => (Array.isArray(v) ? v.map(r) : typeof v === 'number' ? Math.round(v * 1000) / 1000 : v);
  return r({ titleBg: p.titleBg, haze: p.haze, w: p.w, rect: p.rect, colX: p.colX, guessX: p.guessX, rowY: p.rowY, pplX: p.pplX, hot: p.hot, hotAmp: p.hotAmp, quiet: p.quiet, masks: p.masks });
}

function seedGrains(n) {
  const r = mulberry32(SEED), a = new Float32Array(n * 4);
  for (let i = 0; i < n * 4; i++) a[i] = r();
  return a;
}
// title points: shuffled deterministically, assigned to the first grains; the rest have no glyph target
function titleAttr(pts, n) {
  const a = new Float32Array(n * 2).fill(NOT); if (!pts) return a;
  const m = Math.min(n, pts.length / 2), r = mulberry32(SEED ^ 0x7177), idx = Array.from({ length: pts.length / 2 }, (_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  for (let i = 0; i < m; i++) { a[i * 2] = pts[idx[i] * 2]; a[i * 2 + 1] = pts[idx[i] * 2 + 1]; }
  return a;
}

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec4 aG;
layout(location=1) in vec2 aT;
uniform vec2 uRes; uniform float uDpr, uTime, uJit, uGuessX, uQuiet, uDark, uHaze, uTitleBg;
uniform vec4 uFastW, uSlowW, uR; uniform float uPulse; uniform float uColX[6]; uniform float uRowY[8]; uniform float uPplX[8];
uniform vec4 uHot[${NHOT}]; uniform float uHotA[${NHOT}]; uniform vec3 uTrail[${NTRAIL}]; uniform vec4 uMask[${NMASK}]; uniform float uMaskA[${NMASK}]; uniform int uHotN, uMaskN, uTrailN;
uniform vec3 uInk, uRedC;
out vec4 vC;
float fr(float x) { return x - floor(x); }
void main() {
  float hu = aG.x, hv = aG.y, hw = aG.z, hz = aG.w;
  float pe = hw + hz - 1.0;
  float stray = step(0.93, fr(hu * 517.3 + hw * 91.7));
  float off = pe * ${THICK.toFixed(1)} * (1.0 + stray * 4.0);
  float ly = mix(uR.y, uR.w, hv);
  float dust = step(0.86, fr(hv * 313.7 + hz * 71.3));
  vec2 tDust = vec2(fr(hv * 7.7 + hu * 3.1) * uRes.x, fr(hw * 5.3 + hz * 9.7 + hu) * uRes.y);
  // columns: six lines and a narrow haze where the refused seventh column would be
  int jc = int(min(uHaze > 0.5 ? 6.0 : 5.0, floor(hu * (uHaze > 0.5 ? 6.5 : 6.0))));
  vec2 tCol = jc < 6 ? vec2(uColX[jc] + off, ly) : vec2(mix(uGuessX, uR.z, fr(hz * 3.7 + hu * 11.0)), ly);
  int jr = int(min(7.0, floor(hu * 8.0)));
  vec2 tRow = vec2(mix(uR.x, uR.z, hv), uRowY[jr] + off);
  vec2 tPpl = vec2(uPplX[jr] + off, ly);
  bool hasT = aT.x > -1000.0;
  vec2 tTitle = hasT ? aT : tDust;
  if (dust > 0.5) { tCol = tDust; tRow = tDust; tPpl = tDust; }
  // Both tracks are continuous presentation poses, never the raw target.
  float memory = 0.18 + 0.68 * hw;
  vec4 vw = mix(uFastW, uSlowW, memory);
  vec2 p = vw.x * tCol + vw.y * tRow + vw.z * tPpl + vw.w * tTitle;
  // Curvature comes from two continuous tracks (zero at equilibrium).
  vec2 delta = (uFastW.x - uSlowW.x) * tCol + (uFastW.y - uSlowW.y) * tRow
             + (uFastW.z - uSlowW.z) * tPpl + (uFastW.w - uSlowW.w) * tTitle;
  float curl = sin(hu * 37.0 + hv * 19.0 + uTime * 1.8) * 0.34;
  p += vec2(-delta.y, delta.x) * curl / sqrt(1.0 + dot(delta, delta) / 10000.0);
  // until the first answer a dim copy of the title stays behind the structure (half of the title grains)
  float bgk = (hasT ? step(0.4, fr(hu * 91.7 + hw * 13.1)) : 0.0) * uTitleBg * (1.0 - vw.w);
  p = mix(p, tTitle, bgk);
  float red = 0.0;
  for (int i = 0; i < uHotN; i++) { vec4 h = uHot[i]; if (h.z > h.x) { vec2 d = max(max(h.xy - p, p - h.zw), vec2(0.0)); red = max(red, uHotA[i] * (1.0 - smoothstep(0.0, 5.0, length(d)))); } }
  red *= (1.0 - dust) * (1.0 - bgk);
  float onTitle = (hasT ? 1.0 : 0.0) * vw.w;
  // Only unresolved strands tremble. Resolved information remains calm.
  float agitation = red * uPulse * (4.5 + 9.5 * hw);
  p += agitation * vec2(sin(uTime * (5.0 + hz * 5.0) + hu * 42.0),
                       cos(uTime * (4.0 + hw * 4.0) + hv * 39.0));
  // Loose grains have a low-frequency circulating field; glyphs and settled lines stay legible.
  float drift = dust * (1.0 - onTitle) * (8.0 + 17.0 * hw);
  p += uJit * vec2(sin(uTime * (0.7 + hz) + hu * 50.0), cos(uTime * (0.6 + hw) + hv * 40.0)) * (0.5 + drift);
  for (int i = 0; i < uTrailN; i++) {
    vec3 t = uTrail[i]; if (t.z > 0.0) {
      vec2 d = p - t.xy; float r2 = dot(d, d), k = t.z * exp(-r2 / (${TRAIL_R.toFixed(1)} * ${TRAIL_R.toFixed(1)})), l = sqrt(r2) + 1.0;
      p += d / l * k * 30.0 + vec2(-d.y, d.x) / l * k * 14.0 * (hw - 0.5) * 2.0;
    }
  }
  gl_Position = vec4(p.x / uRes.x * 2.0 - 1.0, 1.0 - p.y / uRes.y * 2.0, 0.0, 1.0);
  float a = (0.34 + 0.5 * hz) * (uDark > 0.5 ? 0.92 : 1.0);
  a *= mix(1.0, 0.5, dust * (1.0 - onTitle)) * (1.0 + 0.5 * onTitle) * mix(1.0, 0.26, bgk);
  float clear = 1.0;
  for (int i = 0; i < uMaskN; i++) { vec4 m = uMask[i]; if (m.z > m.x) { vec2 d = max(max(m.xy - p, p - m.zw), vec2(0.0)); clear *= 1.0 - uMaskA[i] * 0.96 * (1.0 - smoothstep(0.0, 26.0, length(d))); } }
  a = mix(a, 1.0, red) * clear * mix(uQuiet, 1.0, red);
  gl_PointSize = uDpr * (0.9 + hw * 0.9) * (1.0 + 0.4 * red + 0.15 * onTitle) * 1.3;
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
  const U = {}; for (const n of ['uRes', 'uDpr', 'uTime', 'uJit', 'uGuessX', 'uQuiet', 'uDark', 'uHaze', 'uTitleBg', 'uFastW', 'uSlowW', 'uPulse', 'uR', 'uColX', 'uRowY', 'uPplX', 'uHot', 'uHotA', 'uHotN', 'uTrail', 'uTrailN', 'uMask', 'uMaskA', 'uMaskN', 'uInk', 'uRedC']) U[n] = gl.getUniformLocation(pr, n);
  const buf = gl.createBuffer(), vao = gl.createVertexArray();
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, seedGrains(count), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  const tbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, tbuf); gl.bufferData(gl.ARRAY_BUFFER, titleAttr(null, count), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
  let n = count; const lost = { v: false };
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost.v = true; });
  return {
    setTitle(pts) { gl.bindBuffer(gl.ARRAY_BUFFER, tbuf); gl.bufferData(gl.ARRAY_BUFFER, titleAttr(pts, count), gl.STATIC_DRAW); },
    litIn(r) { const x = Math.max(0, Math.round(r[0] * canvas.width / (innerWidth || 1))), y0 = Math.round(r[1] * canvas.height / (innerHeight || 1)), w = Math.max(1, Math.round((r[2] - r[0]) * canvas.width / (innerWidth || 1))), h = Math.max(1, Math.round((r[3] - r[1]) * canvas.height / (innerHeight || 1))), y = canvas.height - y0 - h, px = new Uint8Array(w * h * 4); gl.readPixels(x, Math.max(0, y), w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); let n = 0; for (let i = 3; i < px.length; i += 4) if (px[i] > 70) n++; return n / (w * h); },
    kind: 'webgl2', get count() { return n; }, set count(v) { n = Math.min(count, Math.max(4000, v | 0)); }, lost,
    draw(p) {
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(pr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform2f(U.uRes, p.res[0], p.res[1]); gl.uniform1f(U.uDpr, p.dpr); gl.uniform1f(U.uTime, p.time); gl.uniform1f(U.uJit, p.jit);
      gl.uniform1f(U.uGuessX, p.guessX); gl.uniform1f(U.uHaze, p.haze ? 1 : 0); gl.uniform1f(U.uTitleBg, p.titleBg || 0); gl.uniform1f(U.uQuiet, p.quiet); gl.uniform1f(U.uDark, p.dark ? 1 : 0);
      gl.uniform4f(U.uFastW, ...p.fastW); gl.uniform4f(U.uSlowW, ...p.slowW); gl.uniform1f(U.uPulse, p.pulse); gl.uniform4f(U.uR, ...p.rect); gl.uniform1fv(U.uColX, F32(p.colX)); gl.uniform1fv(U.uRowY, F32(p.rowY)); gl.uniform1fv(U.uPplX, F32(p.pplX));
      gl.uniform1i(U.uHotN,Math.min(NHOT,p.hot.length)); gl.uniform1i(U.uMaskN,Math.min(NMASK,p.masks.length)); gl.uniform1i(U.uTrailN,Math.min(NTRAIL,p.trail.length));
      gl.uniform4fv(U.uHot, F32(pad(p.hot.map(h=>h.slice(0,4)), NHOT, 4)));
      gl.uniform1fv(U.uHotA, F32(Array.from({length:NHOT},(_,i)=>p.hot[i]?.[4]||0)));
      gl.uniform3fv(U.uTrail, F32(pad(p.trail, NTRAIL, 3)));
      gl.uniform4fv(U.uMask, F32(pad(p.masks.map(m=>m.slice(0,4)), NMASK, 4)));
      gl.uniform1fv(U.uMaskA, F32(Array.from({length:NMASK},(_,i)=>p.masks[i]?.[4]||0)));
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
  const ctx = canvas.getContext('2d'), g = seedGrains(count); let n = count, tt = titleAttr(null, count);
  return {
    kind: 'canvas2d', get count() { return n; }, set count(v) { n = Math.min(count, Math.max(2000, v | 0)); }, lost: { v: false },
    setTitle(pts) { tt = titleAttr(pts, count); },
    litIn() { return 0; },
    draw(p) {
      const W = canvas.width, H = canvas.height, k = W / p.res[0]; ctx.clearRect(0, 0, W, H);
      const ink = INK(p.dark).map(c => Math.round(c * 255)), red = RED(p.dark).map(c => Math.round(c * 255)), R = p.rect, sz = Math.max(1.6, p.dpr * 1.5);
      const buckets = new Map();
      for (let i = 0; i < n; i++) {
        const hu = g[i * 4], hv = g[i * 4 + 1], hw = g[i * 4 + 2], hz = g[i * 4 + 3], pe = hw + hz - 1, stray = fract(hu * 517.3 + hw * 91.7) >= 0.93 ? 4 : 0, off = pe * THICK * (1 + stray);
        const dust = fract(hv * 313.7 + hz * 71.3) >= 0.86, dx = fract(hv * 7.7 + hu * 3.1) * p.res[0], dy = fract(hw * 5.3 + hz * 9.7 + hu) * p.res[1];
        const ly = R[1] + (R[3] - R[1]) * hv, jc = Math.min(p.haze ? 6 : 5, Math.floor(hu * (p.haze ? 6.5 : 6))), jr = Math.min(7, Math.floor(hu * 8)), hasT = tt[i * 2] > -1000;
        const cx = jc < 6 ? p.colX[jc] + off : p.guessX + (R[2] - p.guessX) * fract(hz * 3.7 + hu * 11);
        const memory = 0.18 + 0.68 * hw;
        const w = p.fastW, v = p.slowW;
        const wc = w[0] + (v[0]-w[0])*memory, wr = w[1] + (v[1]-w[1])*memory,
              wp = w[2] + (v[2]-w[2])*memory, wt = w[3] + (v[3]-w[3])*memory;
        const tx = hasT ? tt[i * 2] : dx, ty = hasT ? tt[i * 2 + 1] : dy;
        const xc = dust ? dx : cx, yc = dust ? dy : ly,
              xr = dust ? dx : R[0]+(R[2]-R[0])*hv, yr = dust ? dy : p.rowY[jr]+off,
              xp = dust ? dx : p.pplX[jr]+off, yp = dust ? dy : ly;
        let x = wc*xc+wr*xr+wp*xp+wt*tx, y = wc*yc+wr*yr+wp*yp+wt*ty;
        const ddx = (w[0]-v[0])*xc+(w[1]-v[1])*xr+(w[2]-v[2])*xp+(w[3]-v[3])*tx;
        const ddy = (w[0]-v[0])*yc+(w[1]-v[1])*yr+(w[2]-v[2])*yp+(w[3]-v[3])*ty;
        const curl = Math.sin(hu*37 + hv*19 + p.time*1.8) * 0.34 / Math.sqrt(1+(ddx*ddx+ddy*ddy)/10000);
        x -= ddy * curl; y += ddx * curl;
        const bgk = (hasT && fract(hu*91.7 + hw*13.1) >= 0.4 ? 1 : 0) * p.titleBg * (1-wt);
        x += (tx-x)*bgk; y += (ty-y)*bgk;
        let r = 0;
        if (!dust) for (const h of p.hot) {
          const dx=Math.max(h[0]-x,x-h[2],0), dy=Math.max(h[1]-y,y-h[3],0);
          r=Math.max(r,h[4]*(1-smooth(0,5,Math.hypot(dx,dy))));
        }
        r *= 1-bgk;
        const agitation = r*p.pulse*(4.5+9.5*hw), onTitle = hasT ? wt : 0;
        const drift = Number(dust)*(1-onTitle)*(8+17*hw);
        x += agitation*Math.sin(p.time*(5+hz*5)+hu*42) + p.jit*Math.sin(p.time*(0.7+hz)+hu*50)*(0.5+drift);
        y += agitation*Math.cos(p.time*(4+hw*4)+hv*39) + p.jit*Math.cos(p.time*(0.6+hw)+hv*40)*(0.5+drift);
        for (const t of p.trail) if (t[2] > 0) { const ddx = x - t[0], ddy = y - t[1], r2 = ddx * ddx + ddy * ddy, kk = t[2] * Math.exp(-r2 / (TRAIL_R * TRAIL_R)), l = Math.sqrt(r2) + 1; x += (ddx * 30 - ddy * 14 * (hw - 0.5) * 2) / l * kk; y += (ddy * 30 + ddx * 14 * (hw - 0.5) * 2) / l * kk; }
        let a = (0.34 + 0.5 * hz) * (p.dark ? .92 : 1) * (1-.5*Number(dust)*(1-onTitle)) * (1+.5*onTitle) * (1-.74*bgk);
        a = (a+(1-a)*r) * (p.quiet+(1-p.quiet)*r);
        for (const m of p.masks) {
          const dx=Math.max(m[0]-x,x-m[2],0),dy=Math.max(m[1]-y,y-m[3],0);
          a *= 1-.96*m[4]*(1-smooth(0,26,Math.hypot(dx,dy)));
        }
        a = Math.round(clamp(a,0,1)*40)/40; if (a <= 0) continue;
        const key = Math.round(r*24) + ':' + a;
        (buckets.get(key) || buckets.set(key, []).get(key)).push(x * k, y * k);
      }
      for (const [key, pts] of buckets) {
        const [rr,aa]=key.split(':'), mix=+rr/24, c=ink.map((v,i)=>Math.round(v+(red[i]-v)*mix));
        ctx.fillStyle = `rgba(${c.join(',')},${aa})`;
        for (let i = 0; i < pts.length; i += 2) ctx.fillRect(pts[i] - sz / 2, pts[i + 1] - sz / 2, sz, sz);
      }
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
