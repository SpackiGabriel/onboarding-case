/* Darkroom renderer: one fragment shader over the tray.
   It paints the developer tray (or, in the light world, a lightbox) around the print and,
   over the print itself, a translucent layer of silver grain, developer mottle and the
   fog that tightens into crisp ink as each row develops. The rows are real DOM text beneath;
   this layer is decoration and carries no information that the table does not. */
(() => {
  'use strict';
  const N = 20;
  const VERT = `#version 300 es
void main(){ vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

  const FRAG = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes; uniform float uDpr, uTime, uSeed, uAgit, uLights, uTheme;
uniform vec4 uPaper;   // x, y, w, h in css px
uniform vec4 uRows;    // first row top, pitch, count, -
uniform float uDev[${N}];
uniform float uHeld[${N}];
const int NR = ${N};

float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h12(i), h12(i + vec2(1,0)), f.x), mix(h12(i + vec2(0,1)), h12(i + vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for(int i = 0; i < 4; i++){ s += a * vn(p); p = m * p; a *= .5; } return s; }
float sdBox(vec2 q, vec2 hs){ vec2 d = abs(q) - hs; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
vec4 ov(vec4 top, vec4 bot){ return top + bot * (1. - top.a); }   // premultiplied "over"

void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  vec2 size = uRes / uDpr;
  vec2 hs = .5 * uPaper.zw, pc = uPaper.xy + hs;
  float sd = sdBox(p - pc, hs);
  float t = uTime;
  float ag = .25 + .75 * uAgit;
  float dark = 1. - uTheme;

  // ---------- the surround: developer tray (dark) or lightbox (light) ----------
  vec3 tray = vec3(0.);
  vec2 lamp = vec2(size.x * .12, -60.);
  float L = exp(-length((p - lamp) / vec2(1000., 820.)) * 1.5);
  if (sd > -1.5) {
  if (dark > .5) {
    // the dish: a rounded tray set into a dark bench, with a lit lip
    float inset = min(14., size.x * .028);
    float td = sdBox(p - .5 * size, .5 * size - vec2(inset + 22.)) - 22.;
    float inDish = smoothstep(.8, -.8, td);
    vec2 w = p * .0042;
    float f1 = fbm(w * 2. + vec2(t * .045 * ag, -t * .037 * ag) + 2.4 * fbm(w * 1.4 - t * .028 * ag));
    float ridge = pow(1. - abs(f1 * 2. - 1.), 7.);
    float f2 = fbm(w * 4.2 + vec2(9. - t * .06 * ag, t * .05 * ag));
    float ridge2 = pow(1. - abs(f2 * 2. - 1.), 12.);
    vec3 amber = vec3(1., .43, .11);
    vec3 liquid = vec3(.020, .0095, .006) + amber * L * (.045 + .17 * ridge + .11 * ridge2 * ag);
    float out_ = max(sd, 0.);
    liquid += vec3(1., .6, .3) * exp(-abs(sd - 2.) / 3.) * (.07 + .18 * uAgit) * (.35 + L);
    liquid += amber * uAgit * .07 * (.3 + L) * (sin(out_ * .2 - t * 5.2) * .5 + .5) * exp(-out_ / 75.);
    liquid *= 1. - .8 * exp(-max(sdBox(p - pc - vec2(0., 6.), hs), 0.) / 20.);
    liquid *= .55 + .45 * smoothstep(0., -26., td);               // walls fall into shade
    vec3 bench = vec3(.011, .0065, .005) + amber * L * .012;
    tray = mix(bench, liquid, inDish);
    tray += vec3(1., .62, .32) * exp(-abs(td) / 2.2) * (.05 + .22 * L);  // lit lip
    tray += vec3(1., .5, .2) * .05 * exp(-abs(td + 9.) / 5.) * L;     // inner wall edge
    tray = mix(tray, vec3(.95, .9, .8) * (.5 + .5 * L), uLights * .55);
  } else {
    float cL = exp(-length((p - pc) / vec2(980., 760.)) * 1.05);
    tray = mix(vec3(.775, .77, .74), vec3(.935, .93, .915), cL);
    tray += (sin(p.y * 1.3) * .5 + .5) * .006;
    float sweep = exp(-pow((p.x - (size.x * fract(t * .16 + .2))) / 120., 2.));
    tray += vec3(.04) * sweep * uAgit;
    tray *= 1. - .17 * exp(-max(sdBox(p - pc - vec2(0., 12.), hs + 2.), 0.) / 36.);
    tray *= 1. - .08 * exp(-max(sd, 0.) / 5.);
    tray = mix(tray, vec3(1.), uLights * .5);
  }
  tray += (h12(p * 1.37) - .5) / 140.;
  }

  // ---------- the print: grain, mottle, fog ----------
  vec4 acc = vec4(0.);
  if (sd < 1.5) {
  float ri = (p.y - uRows.x) / uRows.y;
  int k = int(floor(ri));
  int n = int(uRows.z);
  float fog = 0., heldv = 0., anyDev = 0.;
  for (int j = -1; j <= 1; j++) {
    int kk = k + j;
    if (kk < 0 || kk >= n || kk >= NR) continue;
    float d = uDev[kk];
    float dy = abs(ri - (float(kk) + .5));
    float spread = .56 + (1. - d) * 1.15;
    float m = exp(-dy * dy / (spread * spread) * 1.35);
    float env = pow(sin(3.14159 * clamp(d, 0., 1.)), .9);
    fog += m * (env + .03);
    heldv += m * uHeld[kk];
    anyDev += m * d;
  }
  vec2 q = vec2(p.x * .0062, p.y * .042);
  float wv = fbm(q + vec2(0., t * .02 * ag));
  float mott = .5 + 1.05 * (fbm(q + wv * 2.2 + vec2(t * .014 * ag, 0.)) - .42);
  float fogA = clamp(fog * mott, 0., 1.);
  float lit = 1. - uLights * .92;

  if (dark > .5) {
    float Lp = exp(-length((p - lamp) / vec2(1300., 1050.)) * 1.0);
    float vig = (1. - smoothstep(0., 1., Lp * 1.35)) * .56 * lit;
    acc = ov(vec4(vec3(.035, .012, .002) * vig, vig), acc);
    float edge = smoothstep(-34., 0., sd) * .26 * lit;
    acc = ov(vec4(vec3(.05, .02, .005) * edge, edge), acc);
    float hv = clamp(heldv, 0., 1.);
    vec3 fc = mix(vec3(.13, .07, .03), vec3(.24, .045, .025), hv * .6);
    float fa = fogA * .66 * lit;
    acc = ov(vec4(fc * fa, fa), acc);
    float ra = hv * .09 * (.78 + .22 * sin(t * 1.7 + ri)) * lit;
    acc = ov(vec4(vec3(.95, .12, .05) * ra, ra), acc);
  } else {
    float edge = smoothstep(-26., 0., sd) * .1;
    acc = ov(vec4(vec3(.1) * edge, edge), acc);
    float cry = .72 + .5 * vn(p * .85);
    float fa = clamp(fogA * .88 * cry, 0., 1.) * lit;
    acc = ov(vec4(vec3(.84, .83, .81) * fa, fa), acc);
    float ra = clamp(heldv, 0., 1.) * .05;
    acc = ov(vec4(vec3(.85, .15, .08) * ra, ra), acc);
  }
  // paper fibre: faint long strands, only visible under the lamp
  { float fib = vn(vec2(p.x * .35, p.y * 2.4)) * .6 + vn(vec2(p.x * 1.7, p.y * .5)) * .4; float fa2 = (fib - .5) * .09 * lit; acc = ov(vec4(fa2 > 0. ? vec3(0.) : vec3(1., .95, .85) * -fa2, abs(fa2)), acc); }
  // silver grain: fine specks plus larger clumps, re-seeded a few times a second
  vec2 s2 = vec2(uSeed * 13.7, uSeed * 7.3);
  float g = mix(h12(floor(p * 1.15) + s2), h12(floor(p * .5) + s2 * .7 + 100.), .38) - .5;
  float amp = .05 + .36 * fogA + .045 * clamp(anyDev, 0., 1.);
  vec3 gc = g > 0. ? (dark > .5 ? vec3(1., .93, .78) : vec3(1.)) : (dark > .5 ? vec3(.04, .02, .01) : vec3(.16, .15, .14));
  float ga = abs(g) * 2. * amp * (dark > .5 ? 1. : .55);
  acc = ov(vec4(gc * ga, ga), acc);
  }

  float inside = smoothstep(.6, -.6, sd);
  o = mix(vec4(tray, 1.), acc, inside);
}`;

  function create(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'default' });
    if (!gl) return null;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    let prog;
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (e) { console.warn('darkroom shader unavailable, using CSS layer', e.message); return null; }
    gl.useProgram(prog);
    const U = {}; for (const name of ['uRes', 'uDpr', 'uTime', 'uSeed', 'uAgit', 'uLights', 'uTheme', 'uPaper', 'uRows', 'uDev', 'uHeld']) U[name] = gl.getUniformLocation(prog, name);
    const dev = new Float32Array(N), held = new Float32Array(N);
    let dpr = 1;
    function resize(cssW, cssH, ratio) {
      dpr = ratio; const w = Math.max(1, Math.round(cssW * dpr)), h = Math.max(1, Math.round(cssH * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
    }
    function draw(s) {
      gl.uniform2f(U.uRes, canvas.width, canvas.height); gl.uniform1f(U.uDpr, dpr);
      gl.uniform1f(U.uTime, s.time); gl.uniform1f(U.uSeed, s.seed); gl.uniform1f(U.uAgit, s.agit); gl.uniform1f(U.uLights, s.lights); gl.uniform1f(U.uTheme, s.theme);
      gl.uniform4f(U.uPaper, s.paper[0], s.paper[1], s.paper[2], s.paper[3]);
      gl.uniform4f(U.uRows, s.rowTop, s.pitch, Math.min(N, s.devs.length), 0);
      dev.fill(0); held.fill(0);
      for (let i = 0; i < Math.min(N, s.devs.length); i++) { dev[i] = s.devs[i]; held[i] = s.helds[i]; }
      gl.uniform1fv(U.uDev, dev); gl.uniform1fv(U.uHeld, held);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    return { resize, draw, lost: () => gl.isContextLost() };
  }
  window.DarkroomGL = { create, MAX_ROWS: N };
})();
