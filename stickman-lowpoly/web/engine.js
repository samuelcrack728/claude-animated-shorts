// Shared engine: low-poly 3D world + 2D stickman billboards + overlays + subtitles.
import * as THREE from '/node_modules/three/build/three.module.js';
export { THREE };

export const W = 1080, H = 1920, FPS = +(new URLSearchParams(location.search).get('fps') || 30);

// ---------- math helpers ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const sss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
export const easeOut = (a, b, x) => { const t = clamp((x - a) / (b - a)); return 1 - Math.pow(1 - t, 3); };
export const easeIn = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t; };
export const backOut = (a, b, x) => { const t = clamp((x - a) / (b - a)); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const lv = (a, b, t) => new THREE.Vector3(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
let _seed = 1;
export const srand = (s) => { _seed = s >>> 0 || 1; };
export const rnd = () => { _seed ^= _seed << 13; _seed ^= _seed >>> 17; _seed ^= _seed << 5; return ((_seed >>> 0) % 100000) / 100000; };
export const rr = (a, b) => a + (b - a) * rnd();
const hash3 = (x, y, z) => { let h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return h - Math.floor(h); };
export function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  let r = 0;
  for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) for (let dz = 0; dz < 2; dz++)
    r += hash3(xi + dx, yi + dy, zi + dz) * (dx ? u : 1 - u) * (dy ? v : 1 - v) * (dz ? w : 1 - w);
  return r;
}
// impact shake: flips sign every frame, decays
export function shake(t, t0, amp = 0.3, dur = 0.5) {
  if (t < t0 || t > t0 + dur) return 0;
  const f = Math.floor((t - t0) * 30);
  return amp * (f % 2 ? -1 : 1) * Math.pow(1 - (t - t0) / dur, 2);
}
export function rumble(t, amp) { return amp * (noise3(t * 9, 1.3, 0) - 0.5) * 2; }

// ---------- renderer ----------
export const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 3000);

const out = document.createElement('canvas');
out.width = W; out.height = H;
export const ctx = out.getContext('2d');
document.body.appendChild(out);

// lights (shared, configured per set)
export const hemi = new THREE.HemisphereLight(0xbfdcff, 0x6b5a48, 1.1);
export const sun = new THREE.DirectionalLight(0xfff2dd, 2.2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.03;
const sc = sun.shadow.camera; sc.left = -40; sc.right = 40; sc.top = 40; sc.bottom = -40; sc.near = 1; sc.far = 300;
scene.add(hemi, sun, sun.target);

// sky dome
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color('#3b7bd8') }, bot: { value: new THREE.Color('#bfe0ff') }, mid: { value: 0.0 } },
  vertexShader: `varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top; uniform vec3 bot; uniform float mid; varying vec3 vp;
    void main(){ float h = clamp(vp.y*1.6+0.12+mid,0.,1.); vec3 c = mix(bot, top, pow(h,0.8)); gl_FragColor = vec4(c,1.);
    #include <colorspace_fragment>
    }`,
});
export const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 24, 16), skyMat);
sky.renderOrder = -10;
scene.add(sky);

// stars
export const stars = (() => {
  srand(77); const p = [];
  for (let i = 0; i < 1500; i++) { const v = new THREE.Vector3(rr(-1, 1), rr(-1, 1), rr(-1, 1)).normalize().multiplyScalar(1400); p.push(v.x, v.y, v.z); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  const s = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 3.2, sizeAttenuation: false, fog: false }));
  s.visible = false; scene.add(s); return s;
})();

export function setEnv(e) {
  skyMat.uniforms.top.value.set(e.skyTop); skyMat.uniforms.bot.value.set(e.skyBot);
  skyMat.uniforms.mid.value = e.skyMid ?? 0;
  if (e.fog) { scene.fog = scene.fog || new THREE.Fog(0xffffff, 10, 100); scene.fog.color.set(e.fog[0]); scene.fog.near = e.fog[1]; scene.fog.far = e.fog[2]; }
  else scene.fog = null;
  hemi.color.set(e.hemiSky ?? '#bfdcff'); hemi.groundColor.set(e.hemiGround ?? '#6b5a48'); hemi.intensity = e.hemiI ?? 1.1;
  sun.color.set(e.sunColor ?? '#fff2dd'); sun.intensity = e.sunI ?? 2.2;
  const d = e.sunDir ?? [30, 50, 20];
  sun.userData.dir = new THREE.Vector3(...d).normalize();
  sky.visible = e.sky !== false; stars.visible = !!e.stars;
  renderer.toneMappingExposure = (e.exposure ?? 1.05) * (DRIFT && DRIFT.ricks ? (DRIFT.ricks.exposure ?? 1) : 1);
  scene.background = e.bg ? new THREE.Color(e.bg) : null;
}
// keep the shadow frustum centred on what the camera looks at
export function aimSun(center, size = 40) {
  const d = sun.userData.dir || new THREE.Vector3(0.5, 1, 0.3).normalize();
  sun.position.copy(center).addScaledVector(d, 120); sun.target.position.copy(center);
  sc.left = -size; sc.right = size; sc.top = size; sc.bottom = -size; sc.updateProjectionMatrix();
}

// ---------- materials & low-poly builders ----------
const matCache = new Map();
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: o.rough ?? 0.85, metalness: o.metal ?? 0, emissive: o.emissive ?? 0x000000, emissiveIntensity: o.ei ?? 1, transparent: !!o.opacity, opacity: o.opacity ?? 1, side: o.side ?? THREE.FrontSide }));
  return matCache.get(k);
}
export function facet(geo, jitter = 0, seed = 1) {
  let g = geo.index ? geo.toNonIndexed() : geo;
  if (jitter) {
    const p = g.attributes.position, m = new Map();
    for (let i = 0; i < p.count; i++) {
      const key = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
      if (!m.has(key)) { const h = hash3(p.getX(i) * 3 + seed, p.getY(i) * 3, p.getZ(i) * 3); m.set(key, [(hash3(h, 1, seed) - .5) * jitter, (hash3(h, 2, seed) - .5) * jitter, (hash3(h, 3, seed) - .5) * jitter]); }
      const d = m.get(key); p.setXYZ(i, p.getX(i) + d[0], p.getY(i) + d[1], p.getZ(i) + d[2]);
    }
  }
  g.computeVertexNormals();
  return g;
}
export function mesh(geo, material, shadow = true) {
  const m = new THREE.Mesh(geo, material); m.castShadow = shadow; m.receiveShadow = true; return m;
}
export function box(w, h, d, color, o) { const m = mesh(new THREE.BoxGeometry(w, h, d), typeof color === 'object' ? color : mat(color, o)); return m; }
export function at(o, x, y, z, ry = 0) { o.position.set(x, y, z); o.rotation.y = ry; return o; }

// facade texture with windows
const facadeCache = new Map();
export function facadeTex(base, win, lit, cols, rows, seed = 1, night = false) {
  const k = [base, win, lit, cols, rows, seed, night].join();
  if (facadeCache.has(k)) return facadeCache.get(k);
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 512);
  const e = document.createElement('canvas'); e.width = 256; e.height = 512; const ge = e.getContext('2d');
  ge.fillStyle = '#000'; ge.fillRect(0, 0, 256, 512);
  srand(seed * 31 + 7);
  const cw = 256 / cols, rh = 512 / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const on = rnd() < (night ? 0.55 : 0.25);
    g.fillStyle = on ? lit : win; g.fillRect(i * cw + cw * .2, j * rh + rh * .22, cw * .6, rh * .56);
    if (on && night) { ge.fillStyle = lit; ge.fillRect(i * cw + cw * .2, j * rh + rh * .22, cw * .6, rh * .56); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const te = new THREE.CanvasTexture(e); te.colorSpace = THREE.SRGBColorSpace;
  const r = { map: t, emissiveMap: night ? te : null };
  facadeCache.set(k, r); return r;
}
export function building(w, h, d, o = {}) {
  const grp = new THREE.Group();
  const floors = Math.max(2, Math.round(h / 3.2)), cols = Math.max(2, Math.round(w / 2.6));
  const ft = facadeTex(o.color || '#e8d3b0', o.win || '#5b7fa6', o.lit || '#ffe6a0', cols, floors, o.seed || 1, o.night);
  const m = new THREE.MeshStandardMaterial({ map: ft.map, flatShading: true, roughness: .9, emissive: o.night ? 0xffffff : 0, emissiveMap: ft.emissiveMap, emissiveIntensity: o.night ? 1.4 : 0 });
  const top = mat(o.roof || shade(o.color || '#e8d3b0', -0.25));
  const b = mesh(new THREE.BoxGeometry(w, h, d), [m, m, top, top, m, m]);
  b.position.y = h / 2; grp.add(b);
  // roof cap
  const cap = box(w * 1.04, 0.5, d * 1.04, shade(o.color || '#e8d3b0', -0.35)); cap.position.y = h + 0.25; grp.add(cap);
  if (o.antenna) { const a = box(0.2, 3, 0.2, '#777'); a.position.set(w * .2, h + 2, 0); grp.add(a); }
  grp.userData.h = h; return grp;
}
export function shade(hex, k) { const c = new THREE.Color(hex); const hsl = {}; c.getHSL(hsl); c.setHSL(hsl.h, hsl.s, clamp(hsl.l + k)); return '#' + c.getHexString(); }

export function tree(s = 1, color = '#4f9b3a', seed = 1) {
  const g = new THREE.Group();
  const trunk = mesh(facet(new THREE.CylinderGeometry(0.12 * s, 0.2 * s, 1.6 * s, 6)), mat('#7a5233'));
  trunk.position.y = 0.8 * s; g.add(trunk);
  const f = mesh(facet(new THREE.IcosahedronGeometry(1.2 * s, 0), 0.35 * s, seed), mat(color));
  f.position.y = 2.3 * s; f.scale.y = 1.15; g.add(f);
  const f2 = mesh(facet(new THREE.IcosahedronGeometry(0.8 * s, 0), 0.3 * s, seed + 3), mat(shade(color, 0.06)));
  f2.position.set(0.3 * s, 3.2 * s, 0.1 * s); g.add(f2);
  return g;
}
export function pine(s = 1, color = '#2f7d4a') {
  const g = new THREE.Group();
  const t = mesh(new THREE.CylinderGeometry(.12 * s, .16 * s, 1 * s, 5), mat('#6b4426')); t.position.y = .5 * s; g.add(t);
  for (let i = 0; i < 3; i++) { const c = mesh(new THREE.ConeGeometry((1.3 - i * .3) * s, 1.6 * s, 7), mat(shade(color, i * .04))); c.position.y = (1.4 + i * .9) * s; g.add(c); }
  return g;
}
export function palm(s = 1, seed = 1) {
  const g = new THREE.Group();
  srand(seed);
  const segs = 7; let y = 0, x = 0; const bend = rr(0.1, 0.25);
  for (let i = 0; i < segs; i++) {
    const c = mesh(new THREE.CylinderGeometry(0.16 * s, 0.2 * s, 0.75 * s, 6), mat(i % 2 ? '#8a6440' : '#7a5636'));
    x += bend * i * 0.12 * s; c.position.set(x, y + 0.37 * s, 0); c.rotation.z = -bend * 0.5; g.add(c); y += 0.72 * s;
  }
  for (let i = 0; i < 7; i++) {
    const leaf = mesh(facet(new THREE.ConeGeometry(0.35 * s, 2.6 * s, 4)), mat(i % 2 ? '#2f9a4a' : '#3cb357'));
    const a = i / 7 * Math.PI * 2;
    leaf.geometry.translate(0, 1.3 * s, 0);
    leaf.scale.set(1, 1, 0.25);
    leaf.position.set(x, y, 0);
    leaf.rotation.set(0, a, 1.9 + (i % 2) * 0.2);
    leaf.rotation.order = 'YZX';
    g.add(leaf);
  }
  const co = mesh(new THREE.IcosahedronGeometry(0.28 * s, 0), mat('#5a3d22')); co.position.set(x, y - 0.15, 0); g.add(co);
  return g;
}
export function car(color = '#e2483d', o = {}) {
  const g = new THREE.Group();
  const body = box(1.9, 0.7, 4.0, color, { rough: .5 }); body.position.y = 0.65; g.add(body);
  if (!o.convertible) {
    const cab = mesh(facet(new THREE.CylinderGeometry(0.75, 0.95, 0.7, 4, 1)), mat(shade(color, -0.05), { rough: .5 }));
    cab.rotation.y = Math.PI / 4; cab.scale.set(1.25, 1, 1.8); cab.position.set(0, 1.35, -0.2); g.add(cab);
    const gl = mesh(facet(new THREE.CylinderGeometry(0.72, 0.92, 0.5, 4, 1)), mat('#2a3a55', { rough: .2, metal: .3 }));
    gl.rotation.y = Math.PI / 4; gl.scale.set(1.27, 1, 1.82); gl.position.set(0, 1.33, -0.2); g.add(gl);
  } else {
    const ws = box(1.7, 0.45, 0.08, '#2a3a55'); ws.position.set(0, 1.2, 0.5); ws.rotation.x = -0.4; g.add(ws);
  }
  const wheelG = new THREE.CylinderGeometry(0.42, 0.42, 0.3, 8); wheelG.rotateZ(Math.PI / 2);
  const wheels = [];
  for (const [x, z] of [[-0.95, 1.3], [0.95, 1.3], [-0.95, -1.3], [0.95, -1.3]]) { const w = mesh(wheelG, mat('#222')); w.position.set(x, 0.42, z); g.add(w); wheels.push(w); }
  const hl = box(0.4, 0.2, 0.05, '#fff7c0', { emissive: '#fff2a0', ei: o.night ? 2 : .4 }); hl.position.set(-0.6, 0.75, 2.01); g.add(hl);
  const hr = hl.clone(); hr.position.x = 0.6; g.add(hr);
  g.userData.wheels = wheels;
  return g;
}
export function cloud(s = 1, seed = 1) {
  const g = new THREE.Group(); srand(seed);
  const n = 4 + Math.floor(rnd() * 3);
  for (let i = 0; i < n; i++) {
    const c = mesh(facet(new THREE.IcosahedronGeometry(rr(1.2, 2.2) * s, 0), 0.4 * s, seed + i), mat('#ffffff', { rough: 1 }), false);
    c.position.set((i - n / 2) * 1.6 * s, rr(-.3, .6) * s, rr(-.8, .8) * s); g.add(c);
  }
  return g;
}
export function rock(s = 1, color = '#8d8a84', seed = 1) { return mesh(facet(new THREE.DodecahedronGeometry(s, 0), s * .4, seed), mat(color)); }
export function ground(size, color, y = 0) { const m = mesh(facet(new THREE.PlaneGeometry(size, size, 1, 1)), mat(color), false); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; }
export function lowGround(size, seg, color, amp, seed = 1, flatR = 0) {
  const geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const r = Math.hypot(x, z); const k = flatR ? ss(flatR, flatR * 1.8, r) : 1; p.setY(i, (noise3(x * .05, z * .05, seed) - .4) * amp * k); }
  const m = mesh(facet(geo), mat(color), false); m.receiveShadow = true; return m;
}
export function lamp(night = false) {
  const g = new THREE.Group();
  const p = box(0.15, 4.2, 0.15, '#3a3f48'); p.position.y = 2.1; g.add(p);
  const arm = box(0.1, 0.1, 1.1, '#3a3f48'); arm.position.set(0, 4.15, 0.5); g.add(arm);
  const l = box(0.45, 0.2, 0.6, '#fff1b8', { emissive: '#ffe9a0', ei: night ? 3 : 0.3 }); l.position.set(0, 4.05, 1.0); g.add(l);
  return g;
}
export function text3d(str, o = {}) {
  // flat sign with painted text (unlit so it stays readable)
  const c = document.createElement('canvas'); c.width = o.cw || 1024; c.height = o.ch || 256; const g = c.getContext('2d');
  if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, c.width, c.height); }
  g.font = `${o.weight || 900} ${o.size || 170}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (o.glow) { g.shadowColor = o.glow; g.shadowBlur = 40; }
  if (o.stroke) { g.lineWidth = o.strokeW || 16; g.strokeStyle = o.stroke; g.lineJoin = 'round'; g.strokeText(str, c.width / 2, c.height / 2 + 6); }
  g.fillStyle = o.color || '#fff'; g.fillText(str, c.width / 2, c.height / 2 + 6);
  if (o.glow) { g.shadowBlur = 0; g.fillText(str, c.width / 2, c.height / 2 + 6); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(o.w || 4, (o.w || 4) * c.height / c.width), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, side: THREE.DoubleSide, fog: false }));
  return m;
}
export function globe(r = 10, o = {}) {
  const geo = new THREE.IcosahedronGeometry(r, o.detail ?? 4).toNonIndexed();
  const p = geo.attributes.position; const cols = [];
  const FQ = o.fq ?? 3.2; const ocean = new THREE.Color('#2f7fd0'), deep = new THREE.Color('#2563b8'), land = new THREE.Color('#4fb054'), land2 = new THREE.Color('#8ab84f'), sand = new THREE.Color('#e6cf8a'), ice = new THREE.Color('#f4f8ff'), mtn = new THREE.Color('#8c7a5e');
  for (let i = 0; i < p.count; i += 3) {
    const cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3 / r, cy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3 / r, cz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3 / r;
    const n = noise3(cx * FQ + 5, cy * FQ, cz * FQ) * 0.65 + noise3(cx * FQ * 2.4, cy * FQ * 2.4, cz * FQ * 2.4 + 3) * 0.35;
    let c; let h = 0;
    if (Math.abs(cy) > 0.86) { c = ice; h = .02; }
    else if (n > 0.6) { c = n > 0.7 ? mtn : (n > 0.64 ? land2 : land); h = (n - 0.6) * 0.25; }
    else if (n > 0.575) { c = sand; h = 0.004; }
    else c = n < 0.45 ? deep : ocean;
    for (let k = 0; k < 3; k++) { cols.push(c.r, c.g, c.b); const v = new THREE.Vector3(p.getX(i + k), p.getY(i + k), p.getZ(i + k)); v.multiplyScalar(1 + h); p.setXYZ(i + k, v.x, v.y, v.z); }
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .8 }));
  const atm = new THREE.Mesh(new THREE.IcosahedronGeometry(r * 1.06, 3), new THREE.MeshBasicMaterial({ color: '#8fd0ff', transparent: true, opacity: .18, side: THREE.BackSide }));
  const g = new THREE.Group(); g.add(m, atm);
  // a few low-poly clouds hugging the surface
  srand(5); const cl = new THREE.Group();
  for (let i = 0; i < 22; i++) {
    const v = new THREE.Vector3(rr(-1, 1), rr(-.8, .8), rr(-1, 1)).normalize();
    const c = new THREE.Mesh(facet(new THREE.IcosahedronGeometry(r * rr(.05, .09), 0)), mat('#ffffff', { rough: 1 }));
    c.position.copy(v.multiplyScalar(r * 1.04)); c.scale.set(1.8, .5, 1); c.lookAt(0, 0, 0); cl.add(c);
  }
  g.add(cl); g.userData.planet = m; g.userData.clouds = cl;
  return g;
}

// ---------- stickman (2D card in the 3D world) ----------
const DEG = Math.PI / 180;
export const POSES = {
  stand: { armL: [8, 10], armR: [-8, -10], legL: [6, 0], legR: [-6, 0] },
  hips: { armL: [40, -120], armR: [-40, 120], legL: [8, 0], legR: [-8, 0] },
  shock: { armL: [150, 20], armR: [-150, -20], legL: [14, 0], legR: [-14, 0], face: 'shock' },
  cheer: { armL: [160, 10], armR: [-160, -10], legL: [12, 0], legR: [-12, 0], face: 'happy' },
  think: { armL: [10, 10], armR: [-30, -140], legL: [5, 0], legR: [-5, 0] },
  point: { armL: [10, 10], armR: [-95, 0], legL: [8, 0], legR: [-8, 0] },
  sit: { armL: [20, 40], armR: [-20, -40], legL: [85, -85], legR: [80, -80] },
  lie: { armL: [5, 0], armR: [-5, 0], legL: [2, 0], legR: [-2, 0] },
  phone: { armL: [10, 10], armR: [-25, -130], legL: [5, 0], legR: [-5, 0] },
  wave: { armL: [10, 10], armR: [-150, 25], legL: [6, 0], legR: [-6, 0], face: 'happy' },
  facepalm: { armL: [10, 10], armR: [-40, -150], legL: [6, 0], legR: [-6, 0], face: 'sad' },
  cross: { armL: [60, -110], armR: [-60, 110], legL: [9, 0], legR: [-9, 0], face: 'angry' },
};
// angles: 0 = hanging straight down, positive = toward the facing side (+x when facing right)
export class Stick {
  constructor(o = {}) {
    this.o = Object.assign({ accent: null, hat: null, h: 1.8, ink: '#111', head: '#ffffff', glasses: false, hair: null, tie: null }, o);
    this.c = document.createElement('canvas'); this.c.width = 512; this.c.height = 768;
    this.g = this.c.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    this.sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex, transparent: true, depthWrite: false, fog: false }));
    this.sprite.center.set(0.5, 28 / 768);
    const k = this.o.h / 1.8; this.sprite.scale.set(1.69 * k, 2.53 * k, 1);
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(0.45 * k, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2; this.shadow.scale.y = 0.55;
    this.group = new THREE.Group(); this.group.add(this.sprite, this.shadow);
    this.sprite.renderOrder = 5;
  }
  set(x, y, z, groundY = 0) {
    this.sprite.position.set(x, y, z); this.shadow.position.set(x, groundY + 0.02, z);
    const hgt = Math.max(0, y - groundY); this.shadow.material.opacity = 0.28 * Math.max(0, 1 - hgt / 4); const s = Math.max(0.3, 1 - hgt / 6); this.shadow.scale.set(s, s * .55, 1);
    return this;
  }
  // pose: {facing:1|-1, lean, armL, armR, legL, legR, face, headTilt, rot, bob, look:[x,y], squash, mouthOpen, zzz, extra(g)}
  draw(p = {}) {
    const g = this.g, o = this.o; const f = p.facing ?? 1;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 512, 768);
    g.translate(256, 740); g.scale(f, 1);
    if (p.squash) g.scale(1 + p.squash * .5, 1 - p.squash);
    const bob = (p.bob || 0) * 30;
    const hip = [0, -240 - bob];
    const lean = (p.lean || 0) * DEG;
    const neck = [hip[0] + Math.sin(lean) * 170, hip[1] - Math.cos(lean) * 170];
    const sh = [hip[0] + Math.sin(lean) * 150, hip[1] - Math.cos(lean) * 150];
    const ht = (p.headTilt || 0) * DEG + lean * 0.6;
    const head = [neck[0] + Math.sin(ht) * 72, neck[1] - Math.cos(ht) * 72];
    const limb = (base, a1, a2, l1, l2, fromLean = 0) => {
      const A = (a1 + fromLean) * DEG, B = (a1 + a2 + fromLean) * DEG;
      const j = [base[0] + Math.sin(A) * l1, base[1] + Math.cos(A) * l1];
      const e = [j[0] + Math.sin(B) * l2, j[1] + Math.cos(B) * l2];
      return [base, j, e];
    };
    const P = Object.assign({}, POSES.stand, p);
    const aL = limb(sh, P.armL[0], P.armL[1], 105, 100, lean / DEG * .3), aR = limb(sh, P.armR[0], P.armR[1], 105, 100, lean / DEG * .3);
    const lL = limb(hip, P.legL[0], P.legL[1], 118, 118), lR = limb(hip, P.legR[0], P.legR[1], 118, 118);
    const ink = o.ink;
    const stroke = (pts, w, col) => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) g.lineTo(...pts[i]); g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
    // back limbs drawn first, slightly grey for depth
    const back = '#3a3a3a';
    const all = [[aR, true], [lR, true], [[hip, neck], false], [lL, false], [aL, false]];
    for (const [pts] of all) stroke(pts, 34, 'rgba(255,255,255,0.95)');
    for (const [pts, b] of all) stroke(pts, 20, b ? back : ink);
    if (o.accent) { // shirt band across torso
      const m1 = [lerp(hip[0], neck[0], .25), lerp(hip[1], neck[1], .25)], m2 = [lerp(hip[0], neck[0], .92), lerp(hip[1], neck[1], .92)];
      stroke([m1, m2], 30, ink); stroke([m1, m2], 18, o.accent);
    }
    if (o.tie) { const m1 = [lerp(hip[0], neck[0], .55), lerp(hip[1], neck[1], .55)], m2 = [lerp(hip[0], neck[0], .95), lerp(hip[1], neck[1], .95)]; stroke([m1, m2], 14, o.tie); }
    // hands & feet dots
    for (const L of [aL, aR]) { g.beginPath(); g.arc(...L[2], 13, 0, 7); g.fillStyle = ink; g.fill(); }
    if (p.extra) p.extra(g, { aL, aR, lL, lR, hip, neck, head });
    // head
    g.save(); g.translate(...head); g.rotate(ht);
    g.beginPath(); g.ellipse(0, 0, 68, 64, 0, 0, 7); g.fillStyle = 'rgba(255,255,255,0.95)'; g.fill();
    g.beginPath(); g.ellipse(0, 0, 60, 57, 0, 0, 7); g.fillStyle = o.head; g.fill(); g.lineWidth = 13; g.strokeStyle = ink; g.stroke();
    if (o.hair) { g.fillStyle = o.hair; g.beginPath(); g.ellipse(-4, -40, 52, 22, -0.15, Math.PI, 2 * Math.PI); g.fill(); g.lineWidth = 8; g.stroke(); }
    if (!p.back) this.face(g, p.face || 'neutral', p);
    if (o.hat === 'cap') {
      g.fillStyle = o.accent || '#2f6fe0'; g.lineWidth = 10; g.strokeStyle = ink;
      g.beginPath(); g.arc(0, -18, 58, Math.PI * 1.04, Math.PI * 1.96); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(40, -24); g.lineTo(96, -22); g.lineTo(92, -12); g.lineTo(36, -14); g.closePath(); g.fill(); g.stroke();
    }
    if (o.hat === 'helmet') { g.fillStyle = '#ffc62e'; g.lineWidth = 10; g.strokeStyle = ink; g.beginPath(); g.arc(0, -14, 64, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); }
    if (o.glasses || p.glasses) { g.fillStyle = '#111'; g.fillRect(-6, -14, 60, 22); g.fillRect(-54, -14, 44, 22); g.fillRect(-56, -12, 112, 6); }
    g.restore();
    if (p.zzz) { g.setTransform(1, 0, 0, 1, 0, 0); g.font = '900 64px Inter'; g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 10; const s = p.zzz; for (let i = 0; i < 3; i++) { const yy = 200 - i * 60 - (s * 60) % 60; g.globalAlpha = clamp(1 - i * .25); g.strokeText('Z', 330 + i * 40, yy); g.fillText('Z', 330 + i * 40, yy); } g.globalAlpha = 1; }
    this.tex.needsUpdate = true;
    this.sprite.material.rotation = (p.rot || 0) * DEG * -1 * 1;
  }
  face(g, kind, p) {
    const ink = this.o.ink; g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = 'round';
    const lx = (p.look?.[0] || 0) * 6 + 14, ly = (p.look?.[1] || 0) * 6 - 6;
    const blink = p.blink;
    const eye = (x, r = 8.5, h = 1) => { if (blink) { g.lineWidth = 6; g.beginPath(); g.moveTo(x - 8, ly); g.lineTo(x + 8, ly); g.stroke(); return; } g.beginPath(); g.ellipse(x, ly, r, r * 1.25 * h, 0, 0, 7); g.fill(); };
    g.lineWidth = 7;
    const mouth = (fn) => { g.beginPath(); fn(); g.stroke(); };
    const mo = p.mouthOpen || 0;
    switch (kind) {
      case 'happy': eye(lx - 18); eye(lx + 18); g.beginPath(); g.arc(lx, 14, 18, 0.15, Math.PI - 0.15); g.fill(); break;
      case 'smile': eye(lx - 18); eye(lx + 18); mouth(() => g.arc(lx, 10, 14, 0.3, Math.PI - 0.3)); break;
      case 'shock': g.fillStyle = '#fff'; g.lineWidth = 5; for (const x of [lx - 20, lx + 18]) { g.beginPath(); g.arc(x, ly - 2, 13, 0, 7); g.fill(); g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(x, ly - 2, 5, 0, 7); g.fill(); g.fillStyle = '#fff'; } g.fillStyle = ink; g.beginPath(); g.ellipse(lx, 26, 10, 14 + mo * 6, 0, 0, 7); g.fill(); break;
      case 'scared': g.fillStyle = '#fff'; g.lineWidth = 5; for (const x of [lx - 20, lx + 18]) { g.beginPath(); g.arc(x, ly - 2, 12, 0, 7); g.fill(); g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(x, ly - 2, 4, 0, 7); g.fill(); g.fillStyle = '#fff'; } g.fillStyle = ink; g.lineWidth = 6; mouth(() => { g.moveTo(lx - 16, 30); for (let i = 0; i < 5; i++) g.lineTo(lx - 16 + i * 8, 30 + (i % 2 ? -6 : 0)); }); g.beginPath(); g.ellipse(-42, -20, 5, 9, 0, 0, 7); g.fillStyle = '#6cc6ff'; g.fill(); break;
      case 'sad': eye(lx - 18, 7); eye(lx + 18, 7); g.lineWidth = 5; mouth(() => { g.moveTo(lx - 30, ly - 22); g.lineTo(lx - 10, ly - 16); }); mouth(() => { g.moveTo(lx + 30, ly - 22); g.lineTo(lx + 10, ly - 16); }); g.lineWidth = 7; mouth(() => g.arc(lx, 36, 14, Math.PI + 0.4, -0.4)); break;
      case 'angry': eye(lx - 18, 7); eye(lx + 18, 7); g.lineWidth = 7; mouth(() => { g.moveTo(lx - 32, ly - 24); g.lineTo(lx - 8, ly - 12); }); mouth(() => { g.moveTo(lx + 32, ly - 24); g.lineTo(lx + 8, ly - 12); }); mouth(() => { g.moveTo(lx - 14, 28); g.lineTo(lx + 14, 26); }); break;
      case 'pain': g.lineWidth = 7; mouth(() => { g.moveTo(lx - 28, ly - 8); g.lineTo(lx - 12, ly); g.lineTo(lx - 28, ly + 8); }); mouth(() => { g.moveTo(lx + 28, ly - 8); g.lineTo(lx + 12, ly); g.lineTo(lx + 28, ly + 8); }); g.beginPath(); g.ellipse(lx, 28, 14, 10 + mo * 6, 0, 0, 7); g.fill(); break;
      case 'sleep': g.lineWidth = 6; mouth(() => g.arc(lx - 18, ly, 8, 0.2, Math.PI - .2)); mouth(() => g.arc(lx + 18, ly, 8, 0.2, Math.PI - .2)); mouth(() => g.arc(lx, 26, 6, 0, 7)); break;
      case 'awe': eye(lx - 18, 10); eye(lx + 18, 10); g.beginPath(); g.ellipse(lx, 26, 9, 11 + mo * 4, 0, 0, 7); g.fill(); break;
      case 'worried': eye(lx - 18, 8); eye(lx + 18, 8); g.lineWidth = 5; mouth(() => { g.moveTo(lx - 30, ly - 20); g.lineTo(lx - 10, ly - 24); }); mouth(() => { g.moveTo(lx + 30, ly - 20); g.lineTo(lx + 10, ly - 24); }); g.lineWidth = 6; mouth(() => { g.moveTo(lx - 12, 30); g.quadraticCurveTo(lx, 22, lx + 12, 30); }); break;
      case 'cool': eye(lx - 18); eye(lx + 18); g.lineWidth = 7; mouth(() => { g.moveTo(lx - 14, 22); g.quadraticCurveTo(lx + 4, 32, lx + 18, 16); }); break;
      default: eye(lx - 18); eye(lx + 18); g.lineWidth = 6; mouth(() => { g.moveTo(lx - 10, 26); g.lineTo(lx + 10, 26); });
    }
  }
}
// gait helpers -> partial pose
export function walkPose(t, speed = 1, amp = 1) {
  const ph = t * speed * 2 * Math.PI; const s = Math.sin(ph);
  return { legL: [s * 28 * amp, Math.max(0, -Math.cos(ph)) * -35 * amp], legR: [-s * 28 * amp, Math.max(0, Math.cos(ph)) * -35 * amp], armL: [-s * 25 * amp, 25], armR: [s * 25 * amp, 25], bob: Math.abs(Math.cos(ph)) * 0.08 * amp, lean: 4 };
}
export function runPose(t, speed = 1.6) {
  const ph = t * speed * 2 * Math.PI; const s = Math.sin(ph);
  return { legL: [s * 50, -40 - Math.max(0, -Math.cos(ph)) * 60], legR: [-s * 50, -40 - Math.max(0, Math.cos(ph)) * 60], armL: [-s * 60, 80], armR: [s * 60, 80], bob: Math.abs(Math.cos(ph)) * 0.18, lean: 14 };
}
export function flailPose(t) {
  const a = Math.sin(t * 20), b = Math.cos(t * 17);
  return { armL: [130 + a * 30, 30 * b], armR: [-130 - b * 30, -30 * a], legL: [30 + a * 25, -30], legR: [-30 + b * 25, -40], face: 'scared' };
}
export const blinkAt = (t, seed = 0) => { const T = 2.3 + (seed % 3) * 0.4; return ((t + seed * 0.71) % T) < 0.12; };

// ---------- camera ----------
// studied style: the camera never stops — slow hand-held drift, roll drift and a constant push-in (video.drift)
let DRIFT = null, NOW = 0, LT = 0;
export const now = () => NOW;
export function cam(pos, look, fov = 40, roll = 0) {
  if (DRIFT) {
    const t = NOW; pos = pos.clone();
    pos.x += Math.sin(t * .9) * .035 + Math.sin(t * 2.3 + 1) * .008; pos.y += Math.sin(t * .7 + 1) * .025 + Math.sin(t * 1.9) * .006;
    roll += Math.sin(t * .37) * (DRIFT.roll ?? 1.2) + Math.sin(t * 1.3 + 2) * .15;
    if (DRIFT.ricks) { const o = ricksMove(pos, look, fov); pos = o.pos; look = o.look; fov = o.fov; }
    else {
      fov *= 1 - Math.min(LT * (DRIFT.push ?? .03), .12);
      // cut kick: every new shot lands slightly wide and snaps in (energetic, fast-edit feel)
      if (DRIFT.kick) fov *= 1 + DRIFT.kick * Math.exp(-LT * 11);
    }
  }
  camera.position.copy(pos); camera.up.set(0, 1, 0); camera.lookAt(look);
  if (roll) camera.rotateZ(roll * DEG);
  if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
}

// ---------- 2D overlays ----------

// ---------- RicksClips-measured camera (2026-12-12, references/MEDICION_CAMARA_RICKS_vs_NUESTRO_2026-12-12.md) ----------
// Never still, never constant: each shot chains ease-in/ease-out "bumps" (~0.8-1.4 s, accelerate/brake ~.2-.3 s),
// overlapping 25 % so speed never reaches zero; the shot starts inside the first bump (~0.6-0.7x typical speed,
// no zoom snap on cuts). Bump types: orbit around the look point (background slides, subject stays framed),
// push-in (fov), short pan of the look point, crane. Amplitude ≈ 20 % of the frame width per move.
let SHOT_SEED = 1;
export function setShotSeed(a) { SHOT_SEED = Math.floor(a * 977 + 13) % 100000 + 1; }
const bumpD = (u) => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); }; // smootherstep: bell-shaped velocity
function ricksMove(pos, look, fov) {
  const R = DRIFT.ricks === true ? {} : DRIFT.ricks, amp = R.amp ?? 1.6, per = R.period ?? 1.3; // calibrated on web/camcal.js 2026-12-12 (v2): median ~22-25 %w/s, ramp-in ~0.2 s, shot start ~0.55x, 60 % smooth starts
  let h = SHOT_SEED; const rnd = () => (h = (h * 16807) % 2147483647) / 2147483647;
  const types = R.types ?? ['push', 'truck', 'push', 'pan', 'push', 'orbit', 'push', 'crane']; // Ricks: ~46 % slides/pans, ~54 % zoom-like (push is under-measured, so weighted up)
  let t0 = -.05 * per, th = 0, push = 0, pan = 0, crane = 0, truck = 0, sgn = rnd() < .5 ? -1 : 1, sgP = 1, pushF = 0, panF = 0, truckF = 0;
  // keep (opt-in, 2026-12-14): pans/trucks still move as much, but once the full planned offset passes a limit the next one
  // heads back, so the subject never random-walks out of a tight portrait frame
  const side0 = (f, lim) => R.keep && Math.abs(f) > lim ? -Math.sign(f) : (rnd() < .5 ? -1 : 1);
  const t = LT;
  for (let i = 0; i < 12 && t0 < t; i++) {
    const p = per * (.75 + .5 * rnd()), ty0 = types[Math.floor(rnd() * types.length)], ty = R.keep && ty0 === 'truck' ? 'orbit' : ty0, A = amp * (.4 + 1.2 * rnd()), k = bumpD((t - t0) / p) * A;
    if (ty === 'orbit') { th += sgn * 6.5 * k; sgn = -sgn; }
    else if (ty === 'push') { push += sgP * .2 * k; pushF += sgP * .2 * A; if (Math.abs(pushF) > .22) sgP = -Math.sign(pushF); } // in/out decided on full amplitude (no jumps)
    else if (ty === 'pan') { const sd = side0(panF, 2.5), pa = R.keep ? 1.4 : 3.2; pan += sd * pa * k; panF += sd * pa * A; }
    else if (ty === 'truck') { const sd = side0(truckF, .07); truck += sd * .09 * k; truckF += sd * .09 * A; }
    else crane += (rnd() < .5 ? -1 : 1) * .06 * k;
    t0 += p * .75;
  }
  const d = pos.clone().sub(look), dist = d.length(), a = th * DEG;
  const np = look.clone().add(new THREE.Vector3(d.x * Math.cos(a) - d.z * Math.sin(a), d.y, d.x * Math.sin(a) + d.z * Math.cos(a)));
  const side = new THREE.Vector3(-d.z, 0, d.x).normalize(), nl = look.clone().addScaledVector(side, Math.tan(pan * DEG) * dist);
  np.y += crane * dist; nl.y += crane * dist * .6;
  np.addScaledVector(side, truck * dist); nl.addScaledVector(side, truck * dist);
  return { pos: np, look: nl, fov: fov * (1 - Math.max(-.3, Math.min(push, .4))) };
}
export function vignette(a = 0.45) {
  const gr = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
}
export function flash(a, color = '255,255,255') { if (a <= 0) return; ctx.fillStyle = `rgba(${color},${clamp(a)})`; ctx.fillRect(0, 0, W, H); }
export function speedLines(t, a, dir = 'radial', color = '255,255,255') {
  if (a <= 0) return; srand(Math.floor(t * 30) + 3); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = `rgba(${color},0.8)`;
  for (let i = 0; i < 46; i++) {
    ctx.lineWidth = rr(2, 7);
    if (dir === 'radial') { const ang = rr(0, Math.PI * 2), r0 = rr(420, 700), r1 = r0 + rr(300, 800); ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(ang) * r0, H / 2 + Math.sin(ang) * r0 * 1.4); ctx.lineTo(W / 2 + Math.cos(ang) * r1, H / 2 + Math.sin(ang) * r1 * 1.4); ctx.stroke(); }
    else { const y = rr(0, H), x = rr(-200, W), l = rr(200, 700); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l * (dir === 'left' ? -1 : 1), y); ctx.stroke(); }
  }
  ctx.restore();
}
export function glitch(t, a) {
  if (a <= 0) return; srand(Math.floor(t * 30) * 7 + 1);
  const n = Math.floor(6 + a * 14);
  for (let i = 0; i < n; i++) {
    const y = Math.floor(rr(0, H)), h = Math.floor(rr(10, 120 * a + 20)), dx = Math.floor(rr(-80, 80) * a);
    ctx.drawImage(ctx.canvas, 0, y, W, h, dx, y, W, h);
  }
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.35 * a;
  ctx.fillStyle = '#ff004c'; ctx.fillRect(rr(-20, 20), Math.floor(rr(0, H)), W, rr(4, 40));
  ctx.fillStyle = '#00e1ff'; ctx.fillRect(rr(-20, 20), Math.floor(rr(0, H)), W, rr(4, 40));
  ctx.restore();
}
export function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
export function bigText(str, x, y, size, o = {}) {
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.scale) ctx.scale(o.scale, o.scale);
  ctx.font = `900 ${size}px Inter`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = o.alpha ?? 1;
  ctx.lineJoin = 'round'; ctx.lineWidth = o.strokeW ?? size * 0.2; ctx.strokeStyle = o.stroke || '#000';
  if (o.shadow !== false) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowOffsetY = size * 0.08; ctx.shadowBlur = 0; }
  ctx.strokeText(str, 0, 0); ctx.shadowColor = 'transparent';
  if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = 30; }
  ctx.fillStyle = o.color || '#fff'; ctx.fillText(str, 0, 0);
  ctx.restore();
}

// ---------- subtitles ----------
export function buildChunks(words) {
  const chunks = []; let cur = [];
  const flush = () => { if (cur.length) chunks.push(cur); cur = []; };
  words.forEach((w, i) => {
    const prev = words[i - 1];
    if (cur.length && (prev.seg !== w.seg || cur.length >= 3 || (cur.map(x => x.w).join(' ') + ' ' + w.w).length > 16)) flush();
    cur.push(w);
    if (/[,.:!?…»]$/.test(w.w)) flush();
  });
  flush();
  return chunks.map((c, i) => ({ words: c, s: c[0].s - 0.04, e: Math.min(c[c.length - 1].e + 0.35, chunks[i + 1] ? chunks[i + 1][0].s - 0.04 : 1e9) }));
}
const clean = (w) => w.replace(/[«»"]/g, '').replace(/\.\.\.$/, '…').toUpperCase();
export function drawSubs(chunks, t, y = 1330, opts = {}) {
  const c = chunks.find(c => t >= c.s && t < c.e); if (!c) return;
  const size = opts.size || 92;
  ctx.save(); ctx.font = `900 ${size}px Inter`; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const toks = c.words.map(w => clean(w.w)); const sp = size * 0.42;
  const widths = toks.map(s => ctx.measureText(s).width);
  // wrap to max width
  const lines = [[]]; let lw = 0; const maxW = 920;
  toks.forEach((s, i) => { if (lw + widths[i] > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(i); lw += widths[i] + sp; });
  const pop = backOut(c.s, c.s + 0.16, t);
  lines.forEach((ln, li) => {
    const total = ln.reduce((a, i) => a + widths[i], 0) + sp * (ln.length - 1);
    let x = W / 2 - total / 2; const yy = y + (li - (lines.length - 1) / 2) * size * 1.12;
    ln.forEach(i => {
      const w = c.words[i]; const active = t >= w.s - 0.03 && t < (c.words[i + 1]?.s ?? c.e);
      const sc = (0.82 + 0.18 * pop) * (active ? 1.08 : 1);
      ctx.save(); ctx.translate(x + widths[i] / 2, yy); ctx.scale(sc, sc);
      ctx.textAlign = 'center';
      ctx.lineWidth = size * 0.24; ctx.strokeStyle = '#000'; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowOffsetY = 8; ctx.strokeText(toks[i], 0, 0); ctx.shadowColor = 'transparent';
      ctx.fillStyle = active ? (opts.hi || '#ffe14a') : '#ffffff'; ctx.fillText(toks[i], 0, 0);
      ctx.restore();
      x += widths[i] + sp;
    });
  });
  ctx.restore();
}

// ---------- frame loop ----------
// video = { duration, sets:{name:Group}, shots:[{a,b,set,env,update(t,lt,p)}], overlay(t,shot), words,
//          render(t,shot)? (cartoon look: look.render), caption(t,shot)? (cartoon look: look.drawWord) }
export function run(video) {
  for (const k in video.sets) { scene.add(video.sets[k]); video.sets[k].visible = false; }
  const chunks = buildChunks(video.words);
  let lastSet = null;
  window.__video = { duration: video.duration, frames: Math.ceil(video.duration * FPS), cuts: video.shots.map(s => [s.a, s.b]) };
  DRIFT = video.drift || null;
  if (DRIFT && DRIFT.ricks && DRIFT.ricks.neutral) renderer.toneMapping = THREE.NeutralToneMapping; // opt-in; ACES measured closer to RicksClips
  const xf = video.xfade || 0; let tmp = null;
  const drawShot = (shot, t) => {
    if (shot.set !== lastSet) { for (const k in video.sets) video.sets[k].visible = k === shot.set; lastSet = shot.set; }
    if (shot.env) setEnv(shot.env);
    NOW = t; LT = t - shot.a; setShotSeed(shot.a);
    shot.update(t, t - shot.a, clamp((t - shot.a) / (shot.b - shot.a)));
    if (video.render) video.render(t, shot); else renderer.render(scene, camera);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    ctx.drawImage(renderer.domElement, 0, 0);
    if (video.overlay) video.overlay(t, shot);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  };
  window.renderFrame = (i, quality = 0.9) => {
    const t = i / FPS;
    let si = video.shots.findIndex(s => t >= s.a && t < s.b); if (si < 0) si = video.shots.length - 1;
    const shot = video.shots[si], nx = video.shots[si + 1], pv = video.shots[si - 1];
    let A = null, B = shot, k = 1;
    if (xf && nx && !nx.hard && t >= shot.b - xf / 2) { A = shot; B = nx; k = (t - (shot.b - xf / 2)) / xf; }
    else if (xf && pv && !shot.hard && t < shot.a + xf / 2) { A = pv; k = (t - (shot.a - xf / 2)) / xf; }
    if (A) {
      drawShot(A, t);
      if (!tmp) { tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; }
      const tg = tmp.getContext('2d'); tg.clearRect(0, 0, W, H); tg.drawImage(out, 0, 0);
      drawShot(B, t); k = k * k * (3 - 2 * k);
      ctx.globalAlpha = 1 - k; ctx.drawImage(tmp, 0, 0); ctx.globalAlpha = 1;
    } else drawShot(B, t);
    if (video.caption) video.caption(t, B); else drawSubs(chunks, t, video.subY || 1330);
    return out.toDataURL('image/jpeg', quality);
  };
  window.__ready = true;
}
