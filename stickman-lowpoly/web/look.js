// Cartoon-3D look: painted (textured, smooth-shaded) world materials, ink outlines on the 3D geometry,
// lens blur on what is out of focus, a light grade, then the 2D cards on top, then one-word captions.
import * as E from './engine.js';
import { CARD_LAYER, setCardTint } from './toon.js';
const { THREE, renderer, scene, camera, ctx, W, H, clamp, backOut } = E;

// ---------- painted textures (canvas, tiling) ----------
const texCache = new Map();
function canvasTex(key, size, paint) {
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  E.srand(key.length * 977 + size); paint(g, size);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  texCache.set(key, t); return t;
}
const speck = (g, s, n, r0, r1, cols) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(E.rnd() * cols.length)]; g.beginPath(); g.ellipse(E.rnd() * s, E.rnd() * s, E.rr(r0, r1), E.rr(r0, r1) * E.rr(.5, 1), E.rnd() * 3, 0, 7); g.fill(); } };
// grey-ish albedo multipliers around 1.0 (mean ~0.9) so the material colour stays the colour
export const PAINT = {
  grain: (g, s) => { g.fillStyle = '#e6e6e6'; g.fillRect(0, 0, s, s); speck(g, s, 900, 2, 9, ['#d4d4d4', '#f2f2f2', '#dcdcdc', '#ececec']); },
  plaster: (g, s) => { g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, s, s); speck(g, s, 260, 8, 40, ['rgba(200,200,200,.35)', 'rgba(255,255,255,.35)']); speck(g, s, 500, 1, 3, ['#cfcfcf']); },
  wood: (g, s) => { g.fillStyle = '#dedede'; g.fillRect(0, 0, s, s); const n = 6; for (let i = 0; i < n; i++) { const y = i * s / n; g.fillStyle = ['#e6e6e6', '#d2d2d2', '#dcdcdc'][i % 3]; g.fillRect(0, y, s, s / n); g.strokeStyle = 'rgba(120,120,120,.35)'; g.lineWidth = 1.5; for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(0, y + E.rr(4, s / n - 4)); g.bezierCurveTo(s * .3, y + E.rr(4, s / n - 4), s * .6, y + E.rr(4, s / n - 4), s, y + E.rr(4, s / n - 4)); g.stroke(); } g.fillStyle = '#5a5a5a'; g.fillRect(0, y, s, 3); } },
  stone: (g, s) => { g.fillStyle = '#7c7c7c'; g.fillRect(0, 0, s, s); const rows = 6; for (let r = 0; r < rows; r++) { let x = r % 2 ? -s / 8 : 0; const h = s / rows; while (x < s) { const w = E.rr(s / 6, s / 3.5); g.fillStyle = `hsl(0,0%,${E.rr(80, 94)}%)`; g.beginPath(); g.roundRect(x + 3, r * h + 3, w - 6, h - 6, 8); g.fill(); x += w; } } speck(g, s, 400, 1, 3, ['rgba(90,90,90,.4)']); },
  gravel: (g, s) => { g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, s, s); speck(g, s, 1400, 4, 13, ['#c8c8c8', '#e4e4e4', '#b0b0b0', '#f0f0f0', '#8a8a8a']); },
  rockStrata: (g, s) => { for (let y = 0; y < s; y += 4) { const v = 82 + 10 * Math.sin(y * .07) + 6 * Math.sin(y * .23) + E.rr(-3, 3); g.fillStyle = `hsl(0,0%,${v}%)`; g.fillRect(0, y, s, 4); } g.strokeStyle = 'rgba(60,60,60,.35)'; g.lineWidth = 2; for (let i = 0; i < 26; i++) { let x = E.rnd() * s, y = E.rnd() * s; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += E.rr(-10, 10); y += E.rr(8, 22); g.lineTo(x, y); } g.stroke(); } },
  grass: (g, s) => { g.fillStyle = '#dadada'; g.fillRect(0, 0, s, s); for (let i = 0; i < 2600; i++) { const x = E.rnd() * s, y = E.rnd() * s; g.strokeStyle = `hsl(0,0%,${E.rr(70, 100)}%)`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + E.rr(-3, 3), y - E.rr(6, 14)); g.stroke(); } },
  tiles: (g, s) => { const n = 4; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? '#f4f4f4' : '#2c2c2c'; g.fillRect(i * s / n, j * s / n, s / n, s / n); } speck(g, s, 300, 2, 8, ['rgba(255,255,255,.05)', 'rgba(0,0,0,.05)']); },
  metal: (g, s) => { g.fillStyle = '#d0d0d0'; g.fillRect(0, 0, s, s); for (let y = 0; y < s; y += 2) { g.fillStyle = `rgba(255,255,255,${E.rr(0, .12)})`; g.fillRect(0, y, s, 1); } g.strokeStyle = '#7a7a7a'; g.lineWidth = 3; g.strokeRect(2, 2, s - 4, s - 4); g.fillStyle = '#8a8a8a'; for (const [x, y] of [[14, 14], [s - 14, 14], [14, s - 14], [s - 14, s - 14]]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } },
  sand: (g, s) => { g.fillStyle = '#e2e2e2'; g.fillRect(0, 0, s, s); for (let y = 0; y < s; y += 3) { g.fillStyle = `rgba(150,150,150,${.08 + .06 * Math.sin(y * .09 + Math.sin(y * .02) * 3)})`; g.fillRect(0, y, s, 3); } speck(g, s, 900, 1, 3, ['#c8c8c8', '#f6f6f6']); },
};

// smooth-shaded painted material; the texture is sampled in world space (triplanar), so any geometry works
const pmCache = new Map();
export function paint(color, kind = 'grain', o = {}) {
  const key = color + kind + JSON.stringify(o);
  if (pmCache.has(key)) return pmCache.get(key);
  const map = PAINT[kind] ? canvasTex(kind, o.res || 512, PAINT[kind]) : null;
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.9, metalness: o.metal ?? 0, map, emissive: o.emissive ?? 0x000000, emissiveIntensity: o.ei ?? 1, side: o.side ?? THREE.FrontSide, transparent: !!o.opacity, opacity: o.opacity ?? 1 });
  const scale = o.scale ?? 0.5; // texture repeats per metre
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTri = { value: scale };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP = (modelMatrix * vec4(transformed,1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; uniform float uTri;')
      .replace('#include <map_fragment>', `
#ifdef USE_MAP
  vec3 bw = pow(abs(vWN), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
  vec4 tx = texture2D(map, vWP.zy * uTri) * bw.x + texture2D(map, vWP.xz * uTri) * bw.y + texture2D(map, vWP.xy * uTri) * bw.z;
  diffuseColor *= tx;
#endif`);
  };
  m.customProgramCacheKey = () => 'tri' + scale;
  pmCache.set(key, m); return m;
}
export function pmesh(geo, material, shadow = true) { const m = new THREE.Mesh(geo, material); m.castShadow = shadow; m.receiveShadow = true; return m; }
export function pbox(w, h, d, color, kind, o) { return pmesh(new THREE.BoxGeometry(w, h, d), paint(color, kind, o)); }
// bevelled box (rounded edges read as "toon 3D", not low poly)
export function rbox(w, h, d, r, color, kind, o) {
  const s = new THREE.Shape(); const x = -w / 2 + r, y = -h / 2 + r;
  s.moveTo(x, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, y); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(x, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, y); s.quadraticCurveTo(-w / 2, -h / 2, x, -h / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r * .6, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, -(d - 2 * r) / 2); return pmesh(g, paint(color, kind, o));
}
// smooth noisy terrain / rock mass
export function terrain(size, seg, color, amp, kind = 'grain', o = {}) {
  const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position; const fr = o.flatR ?? 0, f = o.freq ?? 0.04, seed = o.seed ?? 1;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const d = Math.hypot(x - (o.cx ?? 0), z - (o.cz ?? 0)); const k = fr ? E.ss(fr, fr * 1.8, d) : 1; p.setY(i, (E.noise3(x * f, z * f, seed) - .5) * 2 * amp * k + (E.noise3(x * f * 3, z * f * 3, seed + 5) - .5) * amp * .3 * k); }
  g.computeVertexNormals(); const m = pmesh(g, paint(color, kind, o), false); m.receiveShadow = true; return m;
}
export function rockMass(r, color, kind = 'rockStrata', o = {}) {
  const g = new THREE.IcosahedronGeometry(r, 5); const p = g.attributes.position; const seed = o.seed ?? 1;
  for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); const n = E.noise3(v.x * .35 / r * 3 + seed, v.y * .35 / r * 3, v.z * .35 / r * 3) - .5; v.multiplyScalar(1 + n * (o.rough ?? .45)); v.y *= o.sy ?? 1; p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return pmesh(g, paint(color, kind, o));
}

// ---------- post: ink + lens blur + grade, cards and contact shadows composited after ----------
const opt = { type: THREE.HalfFloatType };
const rtCol = new THREE.WebGLRenderTarget(W, H, { ...opt, samples: 0 });
rtCol.depthTexture = new THREE.DepthTexture(W, H); rtCol.depthTexture.type = THREE.FloatType;
const rtNor = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
rtNor.depthTexture = new THREE.DepthTexture(W, H); rtNor.depthTexture.type = THREE.FloatType;
const rtInk = new THREE.WebGLRenderTarget(W, H, opt);
const norMat = new THREE.MeshNormalMaterial();
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quadGeo = new THREE.PlaneGeometry(2, 2);
const common = `
#include <packing>
uniform sampler2D tDepth; uniform float near, far; uniform vec2 px;
float lin(vec2 uv){ float d = texture2D(tDepth, uv).x; return -perspectiveDepthToViewZ(d, near, far); }
varying vec2 vUv;`;
const vs = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const inkMat = new THREE.ShaderMaterial({
  uniforms: { tCol: { value: null }, tDepth: { value: null }, tNor: { value: null }, near: { value: .1 }, far: { value: 3000 }, px: { value: new THREE.Vector2(1 / W, 1 / H) }, width: { value: 2.6 }, ink: { value: new THREE.Color('#0b090c') }, fadeNear: { value: 20 }, fadeFar: { value: 160 }, strength: { value: 1 }, dbg: { value: 0 } },
  vertexShader: vs,
  fragmentShader: common + `
uniform sampler2D tCol, tNor; uniform float width, fadeNear, fadeFar, strength, dbg; uniform vec3 ink;
void main(){
  vec4 c = texture2D(tCol, vUv);
  float z = lin(vUv); vec3 n = texture2D(tNor, vUv).xyz * 2. - 1.;
  float e = 0.;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.785398;
    vec2 o = vec2(cos(a), sin(a)) * px * width;
    float zz = lin(vUv + o);
    vec3 nn = texture2D(tNor, vUv + o).xyz * 2. - 1.;
    // depth jump relative to distance (silhouettes), only where the neighbour is farther
    float dj = (zz - z) / z; e = max(e, smoothstep(0.035, 0.08, dj));
    // creases: normal change
    e = max(e, smoothstep(0.55, 0.8, 1. - dot(n, nn)) * step(z, 900.));
  }
  float bg = step(2900., z); // sky
  float fade = 1. - smoothstep(fadeNear, fadeFar, z);
  e *= mix(0.25, 1., fade) * (1. - bg) * strength;
  gl_FragColor = vec4(mix(c.rgb, dbg < -0.5 ? vec3(1.,0.,0.) : ink, e), 1.);
  if (dbg > 0.5) gl_FragColor = vec4(dbg > 1.5 ? vec3(z / 40.) : (dbg > 2.5 ? n*.5+.5 : vec3(e)), 1.);
}`,
  depthTest: false, depthWrite: false,
});
const dofMat = new THREE.ShaderMaterial({
  uniforms: { tCol: { value: null }, tDepth: { value: null }, near: { value: .1 }, far: { value: 3000 }, px: { value: new THREE.Vector2(1 / W, 1 / H) }, focus: { value: 5 }, blur: { value: 0 }, sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, vig: { value: .22 }, contrast: { value: 0 }, split: { value: 0 }, blk: { value: 0 }, gain: { value: 1 }, shTint: { value: new THREE.Vector3() }, grain: { value: 0 }, ca: { value: 0 }, time: { value: 0 } },
  vertexShader: vs,
  fragmentShader: common + `
uniform sampler2D tCol; uniform float focus, blur, sat, vig, contrast, split, grain, ca, time, blk, gain; uniform vec3 lift, shTint;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float coc(float z){ return clamp(blur * abs(1. - focus / z), 0., blur); }
void main(){
  float z = lin(vUv); float r = coc(z);
  vec3 acc = texture2D(tCol, vUv).rgb; float wsum = 1.;
  if (r > 0.6) {
    for (int i = 0; i < 24; i++) {
      float fi = float(i); float a = fi * 2.39996; float rr = sqrt((fi + .5) / 24.) * r;
      vec2 uv = vUv + vec2(cos(a), sin(a)) * rr * px;
      float rz = coc(lin(uv)); float w = clamp(rz / max(rr, 0.001), 0., 1.); // don't pull sharp foreground into blur
      w = max(w, 0.15);
      acc += texture2D(tCol, uv).rgb * w; wsum += w;
    }
  }
  vec3 c = acc / wsum;
  if (ca > 0.) { vec2 d = (vUv - .5) * ca * px * 1.0; c.r = mix(c.r, texture2D(tCol, vUv + d).r, .85); c.b = mix(c.b, texture2D(tCol, vUv - d).b, .85); }
  float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, sat) + lift;
  // cinematic grade (opt-in): teal shadows / warm highlights, then a soft S-curve
  if (split > 0.) { float t = smoothstep(.05, .9, l); c += split * mix(vec3(-.02, .025, .06), vec3(.07, .025, -.045), t); }
  if (contrast > 0.) { vec3 s = c / (1. + c); vec3 sc = s * s * (3. - 2. * s); c = mix(c, sc / max(1. - sc, .02), contrast); }
  // RicksClips-measured levels (opt-in): brighter highlights, lifted blacks, warm shadows
  if (gain != 1.) c *= gain;
  if (blk > 0.) c = c * (1. - blk) + blk;
  if (dot(shTint, shTint) > 0.) { float lw = dot(c, vec3(.2126, .7152, .0722)); c += shTint * (1. - smoothstep(.0, .35, lw)); }
  if (grain > 0.) c *= 1. + (hash(vUv * vec2(1080., 1920.) + fract(time * 7.13) * 91.) - .5) * grain;
  vec2 q = vUv - .5; c *= 1. - vig * dot(q * vec2(1., 1.3), q * vec2(1., 1.3)) * 1.6;
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragDepth = texture2D(tDepth, vUv).x;
}`,
  depthTest: true, depthWrite: true, depthFunc: THREE.AlwaysDepth, toneMapped: true,
});
const inkQuad = new THREE.Mesh(quadGeo, inkMat), dofQuad = new THREE.Mesh(quadGeo, dofMat);
const quadScene1 = new THREE.Scene(); quadScene1.add(inkQuad);
const quadScene2 = new THREE.Scene(); quadScene2.add(dofQuad);

// video-wide cinematic grade, merged under each lens: {contrast, split, grain, ca}
// RicksClips grade, measured 2026-12-12 (references/MEDICION_CAMARA_RICKS_vs_NUESTRO_2026-12-12.md):
// targets L5 14 / L50 49 / L95 86, shadow area ~26%, warm shadows (a +14, b -3), sat ~45%.
export const RICKS = { sat: 1.25, contrast: .3, grain: .02, ca: 1.0, blk: .02, gain: 1.28, shTint: [.025, 0, -.02] };
// daylight scenes: the same grade over a bright world measured L50 70 / shadow 11 % (Gaugamela) — use this one outdoors at midday
export const RICKS_DAY = { ...RICKS, gain: 1.0, contrast: .38, blk: .01, shTint: [.035, 0, -.015] };
let CINE = {}; export function cine(o) { CINE = o || {}; }
// lens: {focus: metres (distance to subject), blur: max px at 1080 wide, ink: 0..1, sat, lift: '#hex' added, vig}
export function render(lens = {}) {
  const near = camera.near, far = camera.far;
  for (const m of [inkMat, dofMat]) { m.uniforms.near.value = near; m.uniforms.far.value = far; }
  const bgColor = scene.background;
  // 1) world colour + depth (layer 0 = world, layer 2 = contact shadows)
  camera.layers.set(0); camera.layers.enable(2);
  renderer.setRenderTarget(rtCol); renderer.clear(); renderer.render(scene, camera);
  // 2) world normals (layer 0 only, sky excluded)
  camera.layers.set(0);
  const skyVis = E.sky.visible, starsVis = E.stars.visible; E.sky.visible = false; E.stars.visible = false; scene.background = null;
  scene.overrideMaterial = norMat; renderer.setRenderTarget(rtNor); renderer.setClearColor(0x8080ff, 1); renderer.clear(); renderer.render(scene, camera);
  scene.overrideMaterial = null; renderer.setClearColor(0x000000, 0); E.sky.visible = skyVis; E.stars.visible = starsVis; scene.background = bgColor;
  // 3) ink
  inkMat.uniforms.tCol.value = rtCol.texture; inkMat.uniforms.tDepth.value = rtNor.depthTexture; inkMat.uniforms.tNor.value = rtNor.texture;
  inkMat.uniforms.strength.value = lens.ink ?? 1; inkMat.uniforms.dbg.value = window.__inkDbg || 0; inkMat.uniforms.fadeFar.value = lens.inkFar ?? 160;
  renderer.setRenderTarget(rtInk); renderer.render(quadScene1, quadCam);
  // 4) lens blur + grade to screen, writing the world depth so the cards are occluded correctly
  dofMat.uniforms.tCol.value = rtInk.texture; dofMat.uniforms.tDepth.value = rtCol.depthTexture;
  dofMat.uniforms.focus.value = lens.focus ?? 6; dofMat.uniforms.blur.value = (lens.blur ?? 0) * W / 1080;
  dofMat.uniforms.sat.value = lens.sat ?? CINE.sat ?? 1.08; dofMat.uniforms.vig.value = lens.vig ?? .22; dofMat.uniforms.lift.value.set(lens.lift ?? '#000000');
  const cg = Object.assign({}, CINE, lens); for (const k of ['contrast', 'split', 'grain', 'ca', 'blk']) dofMat.uniforms[k].value = cg[k] ?? 0; dofMat.uniforms.gain.value = cg.gain ?? 1; dofMat.uniforms.shTint.value.set(...(cg.shTint ?? [0, 0, 0])); dofMat.uniforms.time.value = E.now();
  renderer.setRenderTarget(null); renderer.clear(); renderer.render(quadScene2, quadCam);
  // 5) 2D cards on top (depth-tested against the world)
  const ac = renderer.autoClear; renderer.autoClear = false;
  camera.layers.set(CARD_LAYER); renderer.render(scene, camera);
  renderer.autoClear = ac; camera.layers.set(0); camera.layers.enable(CARD_LAYER); camera.layers.enable(2);
}
export function tint(c) { setCardTint(c); }

// ---------- one-word captions (lower-middle, white, black outline) ----------
let fontReady = false;
export async function loadFont() {
  if (fontReady) return; const f = new FontFace('CapFont', 'url(/node_modules/@fontsource/nunito/files/nunito-latin-900-normal.woff2)', { weight: '900' });
  await f.load(); document.fonts.add(f);
  const m = new FontFace('SubFont', 'url(/node_modules/@fontsource/montserrat/files/montserrat-latin-800-normal.woff2)', { weight: '800' });
  await m.load(); document.fonts.add(m); fontReady = true;
}
const capClean = (w) => w.replace(/[«»"“”]/g, '').replace(/[.,:;]+$/, '');
export function drawWord(words, t, y = 1210, o = {}) {
  let i = -1; for (let k = 0; k < words.length; k++) if (t >= words[k].s - 0.02) i = k; else break;
  if (i < 0) return; const w = words[i]; const next = words[i + 1];
  if (t > (next ? next.s : w.e + 0.4) || t > w.e + 0.6) return;
  const s = capClean(w.w); if (!s) return;
  const size = o.size || 118; const pop = backOut(w.s - 0.02, w.s + 0.1, t);
  ctx.save(); ctx.translate(W / 2, y); ctx.scale(0.86 + 0.14 * pop, 0.86 + 0.14 * pop);
  ctx.font = `900 ${size}px CapFont, Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  let fs = size; while (ctx.measureText(s).width > 940 && fs > 60) { fs -= 6; ctx.font = `900 ${fs}px CapFont, Inter`; }
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.lineWidth = fs * 0.2; ctx.strokeStyle = '#0a0a0a'; ctx.strokeText(s, 0, 0);
  ctx.shadowColor = 'transparent'; ctx.fillStyle = '#ffffff'; ctx.fillText(s, 0, 0);
  ctx.restore();
}

// ---------- studied-style captions: 1-3 words, sentence case, punctuation kept, white Montserrat ExtraBold,
// thin black outline + soft shadow, centred at y≈1200 (the reference shorts) ----------
let capChunks = null, capSrc = null;
export function drawCaption(words, t, y = 1200, o = {}) {
  if (capSrc !== words) { capSrc = words; capChunks = E.buildChunks(words); }
  const c = capChunks.find(c => t >= c.s && t < c.e); if (!c) return;
  const s = c.words.map(w => w.w.replace(/[«»"“”]/g, '').replace(/([!?…])\.$/, '$1')).join(' ');
  let fs = o.size || 80; ctx.save(); ctx.font = `800 ${fs}px SubFont, Inter`;
  while (ctx.measureText(s).width > 900 && fs > 54) { fs -= 4; ctx.font = `800 ${fs}px SubFont, Inter`; }
  const pop = backOut(c.s, c.s + 0.12, t);
  ctx.translate(W / 2, y); ctx.scale(0.9 + 0.1 * pop, 0.9 + 0.1 * pop);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
  ctx.lineWidth = fs * 0.15; ctx.strokeStyle = '#000'; ctx.strokeText(s, 0, 0);
  ctx.shadowColor = 'transparent'; ctx.fillStyle = '#fff'; ctx.fillText(s, 0, 0);
  ctx.restore();
}
