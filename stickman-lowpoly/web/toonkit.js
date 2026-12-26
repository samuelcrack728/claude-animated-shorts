// Shared cartoon-3D building blocks for the story shorts (despertar, mensaje, isla, avion, mentira):
// painted props, card-layer effects, a bedroom, city streets of several kinds (CITY_KINDS), the sea, an airliner and 2D phone screens.
import * as E from './engine.js';
import * as L from './look.js';
import { INK, CARD_LAYER } from './toon.js';
const { THREE, ctx, W, H, clamp, lerp, backOut } = E;
export { INK };

// ---------- cards (2D things living in the 3D world) ----------
export function canvasTex(cw, ch, draw) {
  const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d'); if (draw) draw(g, cw, ch);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, g, t };
}
// lit painted board (signs, screens, posters); returns mesh with .userData {g,t,c}
export function board(cw, ch, wm, draw, o = {}) {
  const x = canvasTex(cw, ch, draw);
  const m = L.pmesh(new THREE.PlaneGeometry(wm, wm * ch / cw), o.glow ? new THREE.MeshBasicMaterial({ map: x.t, toneMapped: false, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ map: x.t, roughness: .8, side: THREE.DoubleSide }), false);
  m.userData = x; return m;
}
export function cardPlane(w, h, tex, o = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, opacity: o.opacity ?? 1, side: THREE.DoubleSide, fog: false }));
  m.layers.set(CARD_LAYER); return m;
}

// ---------- nature ----------
const leafM = ['#3f8f3c', '#4fa046', '#2f7a3a', '#5cae4a'].map(c => L.paint(c, 'grain', { scale: 1.2 }));
export function tree(s = 1, seed = 1) {
  const g = new THREE.Group(); E.srand(seed * 7 + 3);
  const tr = L.pmesh(new THREE.CylinderGeometry(.12 * s, .2 * s, 2.2 * s, 10), L.paint('#6b4a30', 'wood', { scale: 3 })); tr.position.y = 1.1 * s; g.add(tr);
  for (let i = 0; i < 5; i++) { const b = L.pmesh(new THREE.IcosahedronGeometry(E.rr(.7, 1.05) * s, 5), leafM[i % 4]); b.position.set(E.rr(-.7, .7) * s, E.rr(2.1, 3.0) * s, E.rr(-.6, .6) * s); g.add(b); }
  return g;
}
export function bush(s = 1, seed = 1) {
  const g = new THREE.Group(); E.srand(seed * 13 + 1);
  for (let i = 0; i < 4; i++) { const b = L.pmesh(new THREE.IcosahedronGeometry(E.rr(.35, .55) * s, 5), leafM[(i + seed) % 4]); b.scale.y = .7; b.position.set(E.rr(-.5, .5) * s, .25 * s, E.rr(-.4, .4) * s); g.add(b); }
  return g;
}
export function palm(s = 1, seed = 1) {
  const g = new THREE.Group(); E.srand(seed * 17 + 2); const lean = E.rr(-.25, .25);
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(lean * 2 * s, 2.5 * s, 0), new THREE.Vector3(lean * 3 * s, 5 * s, 0));
  const tr = L.pmesh(new THREE.TubeGeometry(curve, 12, .16 * s, 8), L.paint('#8a6a44', 'wood', { scale: 2 })); g.add(tr);
  const top = curve.getPoint(1); const fm = L.paint('#3f9a42', 'grain', { scale: 1.5, side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const f = L.pmesh(new THREE.SphereGeometry(1.6 * s, 10, 6, 0, Math.PI * 2, 0, .5), fm); f.scale.set(.35, .6, 1.6); f.position.copy(top); f.rotation.set(.9, a, 0); g.add(f); }
  return g;
}
const cloudM = L.paint('#f2f4f7', 'plaster', { rough: 1, scale: .3 }), cloudDark = L.paint('#8f99a6', 'plaster', { rough: 1, scale: .3 });
export function cloud(s = 1, seed = 1, dark = false) {
  const g = new THREE.Group(); E.srand(seed * 31 + 5);
  for (let i = 0; i < 7; i++) { const r = E.rr(.7, 1.25) * s; const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 5), dark && i < 4 ? cloudDark : cloudM); b.position.set(E.rr(-1.8, 1.8) * s, E.rr(-.2, .6) * s + (i < 4 ? -.3 * s : 0), E.rr(-.8, .8) * s); g.add(b); }
  return g;
}
// animated sea (call wave(t) every frame)
export function sea(size = 500, color = '#2a7fc4') {
  const geo = new THREE.PlaneGeometry(size, size, 90, 90); geo.rotateX(-Math.PI / 2); const base = geo.attributes.position.array.slice();
  const m = L.pmesh(geo, L.paint(color, 'grain', { rough: .25, scale: .06 }), false);
  m.userData.wave = (t, amp = 1) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; p.setY(i, (Math.sin(x * .25 + t * 1.6) * .3 + Math.sin(z * .31 - t * 1.2) * .22) * amp); } p.needsUpdate = true; geo.computeVertexNormals(); };
  return m;
}

// ---------- buildings ----------
export function house(w, d, wall, roof, rot = 0, o = {}) {
  const g = new THREE.Group(); const h = o.h ?? 2.4;
  const b = L.rbox(w, h, d, .12, wall, 'plaster', { scale: .6 }); b.position.y = h / 2; g.add(b);
  const rf = L.pmesh(new THREE.CylinderGeometry(d * .62, d * .62, w + .5, 3, 1), L.paint(roof, 'metal', { scale: .8, rough: .5 }));
  rf.rotation.z = Math.PI / 2; rf.rotation.x = Math.PI / 2; rf.scale.set(1, 1, .55); rf.position.y = h + d * .17; g.add(rf);
  const door = L.pbox(.7, 1.3, .05, '#7a4c2e', 'wood'); door.position.set(-w * .2, .65, d / 2 + .01); g.add(door);
  const win = L.pbox(.6, .55, .05, o.lit ? '#ffd27a' : '#bfe3ff', 'grain', { emissive: o.lit ? 0xffb030 : 0x1a2a3a, ei: o.lit ? 1.4 : 1 }); win.position.set(w * .22, 1.4, d / 2 + .01); g.add(win);
  g.rotation.y = rot; return g;
}
// rounded tower with a painted window facade (lit at night)
const facadeCache = new Map();
function facade(col, lit, seed) {
  const k = col + lit + seed; if (facadeCache.has(k)) return facadeCache.get(k);
  const x = canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = col; g.fillRect(0, 0, w, h); E.srand(seed);
    for (let r = 0; r < 10; r++) for (let c = 0; c < 4; c++) { const on = lit && E.rnd() < .6; g.fillStyle = on ? (E.rnd() < .5 ? '#ffd98a' : '#ffeec2') : 'rgba(30,50,80,.55)'; g.beginPath(); g.roundRect(18 + c * 60, 20 + r * 49, 40, 32, 6); g.fill(); }
  }); x.t.wrapS = x.t.wrapT = THREE.RepeatWrapping; facadeCache.set(k, x.t); return x.t;
}
export function tower(w, h, d, col, o = {}) {
  const g = new THREE.Group();
  const tex = facade(col, !!o.lit, o.seed ?? 1).clone(); tex.needsUpdate = true; tex.repeat.set(Math.max(1, Math.round(w / 3)), Math.max(1, Math.round(h / 6)));
  const geo = new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: .85, emissive: o.lit ? 0xffffff : 0, emissiveMap: o.lit ? tex : null, emissiveIntensity: o.lit ? .55 : 0 }));
  m.castShadow = m.receiveShadow = true; m.position.y = h / 2; g.add(m);
  const cap = L.rbox(w + .4, .5, d + .4, .15, E.shade(col, -.15), 'plaster'); cap.position.y = h + .25; g.add(cap);
  return g;
}
// a street running along X (road at z=0), towers behind (z<-7) and in front far away.
// o.kind picks the kind of city (see CITY_KINDS); every kind keeps the same layout (road along X at z=0,
// sidewalks at z=±5.8, back row from z≈-8, far front row from z≈26) so shots can swap kinds freely.
// Returns { G, towers, lamps, blds, env } — env is a suggested sky/light preset for that kind.
export function city(o = {}) {
  const kind = o.kind ?? 'moderna';
  if (kind !== 'moderna') { const f = CITY_BUILDERS[kind]; if (!f) throw new Error('city kind ' + kind + ' (use one of ' + CITY_KINDS.join(', ') + ')'); return f(o); }
  const G = new THREE.Group(); E.srand(o.seed ?? 4);
  const gnd = L.pmesh(new THREE.PlaneGeometry(600, 600), L.paint(o.ground ?? '#9aa39a', 'grain', { scale: .3 }), false); gnd.rotation.x = -Math.PI / 2; G.add(gnd);
  const road = L.pmesh(new THREE.PlaneGeometry(400, 8), L.paint('#4a4d55', 'gravel', { scale: .5, rough: .7 }), false); road.rotation.x = -Math.PI / 2; road.position.y = .02; G.add(road);
  for (let x = -200; x < 200; x += 5) { const d = L.pbox(2.2, .03, .25, '#f4efe0', 'grain'); d.position.set(x, .04, 0); G.add(d); }
  for (const z of [-5.8, 5.8]) { const s = L.rbox(400, .25, 3.4, .08, '#d8d0c2', 'tiles', { scale: .5 }); s.position.set(0, .12, z); G.add(s); }
  const PAL = o.pal ?? ['#f2b48a', '#e9806a', '#8fc0e0', '#f4dca8', '#b9a0d9', '#f0a0a0', '#9fd4b0', '#ffd27a'];
  const towers = [];
  for (const side of [-1, 1]) for (let x = -120; x < 120;) {
    const w = E.rr(6, 10), d = E.rr(6, 9), h = side < 0 ? E.rr(8, o.tall ?? 30) : E.rr(6, 18);
    const t = tower(w, h, d, PAL[Math.floor(E.rnd() * PAL.length)], { lit: o.lit, seed: Math.floor(E.rnd() * 99) });
    t.position.set(x + w / 2, 0, side < 0 ? -8 - d / 2 : 26 + d / 2); G.add(t); towers.push(t); x += w + E.rr(.6, 2.5);
  }
  const lamps = [];
  for (let x = -110; x < 110; x += 9) {
    const l = new THREE.Group(); const p = L.pmesh(new THREE.CylinderGeometry(.06, .08, 4, 8), L.paint('#2f3540', 'metal')); p.position.y = 2; l.add(p);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 8), new THREE.MeshBasicMaterial({ color: o.lit ? '#ffe2a0' : '#e8e8e8', toneMapped: false })); bulb.position.set(0, 4.05, 0); l.add(bulb);
    l.position.set(x, 0, -4.6); G.add(l); lamps.push(l);
    if (x % 18 === 0) { const t = tree(.8, x); t.position.set(x + 4, 0, -4.8); G.add(t); }
  }
  return { G, towers, lamps, env: CITY_ENV.moderna(o) };
}

// ---------- other kinds of city (so the videos don't all happen in the same street) ----------
export const CITY_KINDS = ['moderna', 'colonial', 'neon', 'nieve', 'playa', 'pueblo', 'rascacielos', 'europea'];
// suggested light per kind (same fields as the ENV presets the videos use)
export const CITY_ENV = {
  moderna: (o) => o.lit ? CITY_NIGHT : CITY_DAY,
  colonial: (o) => o.lit ? CITY_NIGHT_WARM : ({ ...CITY_DAY, skyTop: '#2f8fe8', skyBot: '#fff0d0', fog: ['#fff0d8', 60, 240], sunColor: '#fff0d0', tint: '#fff6e8' }),
  neon: () => ({ ...CITY_NIGHT, skyTop: '#0a0820', skyBot: '#3a1a5a', fog: ['#2a1640', 30, 170], hemiSky: '#a080ff', hemiGround: '#200a30', tint: '#f6ecff' }),
  nieve: (o) => o.lit ? { ...CITY_NIGHT, skyBot: '#2a3a5a', fog: ['#2a3450', 40, 200], hemiGround: '#8090a8' } : ({ ...CITY_DAY, skyTop: '#8fb4d8', skyBot: '#eef4fa', fog: ['#e8f0f8', 40, 200], hemiSky: '#eaf2ff', hemiGround: '#c8d4e0', sunI: 1.8, sunColor: '#fff6ee', tint: '#f4f8ff' }),
  playa: (o) => o.lit ? { ...CITY_NIGHT_WARM, skyBot: '#ff8a5a', fog: ['#c06a5a', 60, 260] } : ({ ...CITY_DAY, skyTop: '#1f9be8', skyBot: '#c8f0ff', fog: ['#d0f0ff', 80, 320], sunI: 2.7, tint: '#fffaf0' }),
  pueblo: (o) => o.lit ? CITY_NIGHT_WARM : ({ ...CITY_DAY, skyTop: '#3a86d8', skyBot: '#ffe2b0', fog: ['#f4d8b0', 60, 260], hemiGround: '#a0704a', sunColor: '#ffe6c0', tint: '#fff2e0' }),
  rascacielos: (o) => o.lit ? { ...CITY_NIGHT, skyBot: '#1a3a6a' } : { ...CITY_DAY, skyTop: '#2a78d8', skyBot: '#e0f0ff', fog: ['#dceaf8', 70, 300] },
  europea: (o) => o.lit ? CITY_NIGHT_WARM : ({ ...CITY_DAY, skyTop: '#5a96d0', skyBot: '#f2e8de', fog: ['#efe4da', 50, 220], sunColor: '#fff2e0', tint: '#fff8f0' }),
};
const CITY_DAY = { skyTop: '#3a8ae8', skyBot: '#d8eeff', fog: ['#d8eeff', 60, 260], hemiSky: '#d0e6ff', hemiGround: '#7a6a50', hemiI: 1.2, sunI: 2.4, sunDir: [-.5, 1, .7], exposure: 1.12, tint: '#ffffff' };
const CITY_NIGHT_WARM = { skyTop: '#0c1028', skyBot: '#3a2a4a', fog: ['#2a2238', 40, 200], hemiSky: '#ffc890', hemiGround: '#2a1a20', hemiI: .8, sunI: .6, sunColor: '#a0b4ff', sunDir: [-.4, 1, .6], exposure: 1.2, tint: '#fff0e0' };
const CITY_NIGHT = { skyTop: '#060a1c', skyBot: '#1a2448', fog: ['#141c38', 40, 200], hemiSky: '#6a80c0', hemiGround: '#1a1420', hemiI: .7, sunI: .5, sunColor: '#a0b4ff', sunDir: [-.4, 1, .6], exposure: 1.2, tint: '#e8eeff' };

function streetBase(G, o, gnd, road, roadKind, walk, walkKind, dashes = '#f4efe0', roadW = 8) {
  const g = L.pmesh(new THREE.PlaneGeometry(600, 600), L.paint(gnd, 'grain', { scale: .3 }), false); g.rotation.x = -Math.PI / 2; G.add(g);
  const r = L.pmesh(new THREE.PlaneGeometry(400, roadW), L.paint(road, roadKind, { scale: .5, rough: o.wet ? .15 : .7, metal: o.wet ? .3 : 0 }), false); r.rotation.x = -Math.PI / 2; r.position.y = .02; G.add(r);
  if (dashes) for (let x = -200; x < 200; x += 5) { const d = L.pbox(2.2, .03, .25, dashes, 'grain'); d.position.set(x, .04, 0); G.add(d); }
  if (walk) for (const z of [-5.8, 5.8]) { const s = L.rbox(400, .25, 3.4, .08, walk, walkKind, { scale: .5 }); s.position.set(0, .12, z); G.add(s); }
}
// a row of buildings along X; make(x, side) returns { g, w } and is placed at the back (z<-7) or far front (z>26)
function rowOf(G, make, gap = [.6, 2.5], span = 120, sides = [-1, 1]) {
  const blds = [];
  for (const side of sides) for (let x = -span; x < span;) {
    const { g, w, d } = make(x, side); g.position.set(x + w / 2, 0, side < 0 ? -7.6 - d / 2 : 26 + d / 2); if (side > 0) g.rotation.y = Math.PI;
    G.add(g); blds.push({ b: g, x: x + w / 2, side }); x += w + E.rr(gap[0], gap[1]);
  }
  return blds;
}
const pickC = (pal) => pal[Math.floor(E.rnd() * pal.length)];
function glow(color, i = 2) { return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: i, roughness: .5 }); }
function windowGrid(g, w, h, d, rows, cols, col, o = {}) {
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const lit = o.lit && E.rnd() < .65; const ww = o.ww ?? .7, wh = o.wh ?? 1.0;
    const m = L.pbox(ww, wh, .06, lit ? '#ffd98a' : col, 'grain', lit ? { emissive: 0xffb040, ei: 1.3 } : {});
    m.position.set(-w / 2 + (c + .5) * w / cols, (o.y0 ?? 1.6) + r * (o.dy ?? 2.6), d / 2 + .03); g.add(m);
  }
}
function lantern(lit) {
  const l = new THREE.Group(); const arm = L.pbox(.06, .06, .5, '#1e1e24', 'metal'); arm.position.set(0, 3.2, .25); l.add(arm);
  const box = L.rbox(.3, .42, .3, .05, '#1e1e24', 'metal'); box.position.set(0, 3.0, .5); l.add(box);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), new THREE.MeshBasicMaterial({ color: lit ? '#ffcf70' : '#f4ead0', toneMapped: false })); bulb.position.set(0, 3.0, .5); l.add(bulb);
  return l;
}
function pine(s = 1, snow = false) {
  const g = new THREE.Group(); const tr = L.pmesh(new THREE.CylinderGeometry(.12 * s, .16 * s, 1 * s, 8), L.paint('#5a3c26', 'wood')); tr.position.y = .5 * s; g.add(tr);
  for (let i = 0; i < 3; i++) {
    const c = L.pmesh(new THREE.ConeGeometry((1.3 - i * .32) * s, 1.5 * s, 12), L.paint(E.shade('#2f6a44', i * .03), 'grain')); c.position.y = (1.3 + i * .85) * s; g.add(c);
    if (snow) { const sc = L.pmesh(new THREE.ConeGeometry((.75 - i * .18) * s, .7 * s, 12), L.paint('#f6faff', 'plaster')); sc.position.y = (1.3 + i * .85 + .45) * s; g.add(sc); }
  }
  return g;
}
function cactus(s = 1, seed = 1) {
  const g = new THREE.Group(); E.srand(seed * 11 + 7); const m = L.paint('#4a9a5a', 'grain', { scale: 1.5 });
  const b = L.pmesh(new THREE.CapsuleGeometry(.35 * s, 2.4 * s, 6, 12), m); b.position.y = 1.5 * s; g.add(b);
  for (const sd of [-1, 1]) {
    const h = E.rr(1.1, 1.8) * s; const a = L.pmesh(new THREE.CapsuleGeometry(.22 * s, .5 * s, 6, 10), m); a.rotation.z = Math.PI / 2; a.position.set(sd * .55 * s, h, 0); g.add(a);
    const u = L.pmesh(new THREE.CapsuleGeometry(.22 * s, .8 * s, 6, 10), m); u.position.set(sd * .85 * s, h + .5 * s, 0); g.add(u);
  }
  return g;
}
function neonSign(text, col, wm = 2.4) {
  const b = board(512, 160, wm, (g, w, h) => {
    g.fillStyle = 'rgba(10,6,20,.92)'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 26); g.fill();
    g.strokeStyle = col; g.lineWidth = 10; g.shadowColor = col; g.shadowBlur = 24; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 20); g.stroke();
    g.font = '900 92px Montserrat, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.shadowBlur = 30; g.fillText(text, w / 2, h / 2 + 4);
  }, { glow: true });
  return b;
}

const CITY_BUILDERS = {
  // Latin-American colonial old town: cobbles, two-storey bright houses wall to wall, balconies, bougainvillea, a church
  colonial(o) {
    const G = new THREE.Group(); E.srand(o.seed ?? 4);
    streetBase(G, o, o.ground ?? '#c9a880', '#9a8a78', 'stone', '#d8c8b0', 'stone', null, 7);
    const PAL = o.pal ?? ['#ffcf3f', '#3f9fe0', '#ff7a5a', '#5ac08a', '#ff9ad0', '#f4f0e4', '#ffa040', '#8a7ae0'];
    const blds = rowOf(G, (x, side) => {
      const w = E.rr(4.5, 7), d = 6, h = E.rr(6.2, 7.6), col = pickC(PAL); const g = new THREE.Group();
      const b = L.rbox(w, h, d, .1, col, 'plaster', { scale: .5 }); b.position.y = h / 2; g.add(b);
      const cor = L.pbox(w + .1, .35, d + .4, E.shade(col, .18), 'plaster'); cor.position.y = h; g.add(cor);
      const tile = L.pbox(w + .1, .25, .9, '#b85a36', 'stone', { scale: .3 }); tile.position.set(0, h + .25, d / 2 + .1); tile.rotation.x = .35; g.add(tile);
      const n = Math.max(1, Math.round(w / 2.4));
      for (let i = 0; i < n; i++) {
        const cx = -w / 2 + (i + .5) * w / n;
        const dr = L.rbox(1.05, 2.3, .1, .3, i % 2 ? '#7a4a2a' : '#2f6a5a', 'wood'); dr.position.set(cx, 1.15, d / 2 + .04); g.add(dr);
        const win = L.rbox(1.0, 1.6, .1, .3, o.lit ? '#ffd27a' : '#5a3a26', 'wood', o.lit ? { emissive: 0xffa030, ei: 1.2 } : {}); win.position.set(cx, h - 2.2, d / 2 + .04); g.add(win);
        const bal = L.pbox(1.6, .15, .8, '#6a4228', 'wood'); bal.position.set(cx, h - 3.05, d / 2 + .4); g.add(bal);
        for (let k = 0; k < 6; k++) { const rail = L.pbox(.06, .8, .06, '#4a2e1c', 'wood'); rail.position.set(cx - .7 + k * .28, h - 2.62, d / 2 + .76); g.add(rail); }
        const top = L.pbox(1.6, .08, .08, '#4a2e1c', 'wood'); top.position.set(cx, h - 2.22, d / 2 + .78); g.add(top);
        if (E.rnd() < .45) { for (let k = 0; k < 5; k++) { const fr = E.rr(.25, .4), fm = L.paint(E.rnd() < .5 ? '#e83a9a' : '#ff5ab8', 'grain'), fl = new THREE.Group(), lf = L.paint('#3f9a3a', 'grain'); for (let j = 0; j < 9; j++) { const a = j * 2.4, q = j ? .75 : 0, b = L.pmesh(new THREE.SphereGeometry(fr * (j ? .42 : .8), 16, 12), j % 4 === 3 ? lf : fm); b.position.set(Math.cos(a) * fr * q, Math.sin(a) * fr * q, fr * (j ? .35 + .2 * (j % 2) : 0)); fl.add(b); } fl.position.set(cx + E.rr(-.8, .8), h - 3.2 - E.rr(0, .9), d / 2 + .7); g.add(fl); } }
      }
      return { g, w, d };
    }, [0, .05]);
    // church at the end of the street
    const ch = new THREE.Group(); ch.position.set(o.churchX ?? 34, 0, -22); G.add(ch);
    const nave = L.rbox(12, 11, 10, .2, '#f4ecd8', 'plaster'); nave.position.y = 5.5; ch.add(nave);
    for (const sx of [-4.2, 4.2]) {
      const t = L.rbox(3.2, 18, 3.2, .1, '#f4ecd8', 'plaster'); t.position.set(sx, 9, 3.6); ch.add(t);
      const dome = L.pmesh(new THREE.SphereGeometry(1.7, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), L.paint('#d8603a', 'stone', { scale: .4 })); dome.position.set(sx, 18, 3.6); ch.add(dome);
      const bell = L.rbox(1.4, 2, .2, .6, '#3a2a20', 'grain'); bell.position.set(sx, 15, 5.25); ch.add(bell);
    }
    const portal = L.rbox(3, 5, .2, 1.2, '#6a3e22', 'wood'); portal.position.set(0, 2.5, 5.05); ch.add(portal);
    const lamps = []; for (let x = -110; x < 110; x += 8) { const l = lantern(o.lit); l.position.set(x, 0, -7.6); G.add(l); lamps.push(l); }
    return { G, towers: blds.map(b => b.b), lamps, blds, church: ch, env: CITY_ENV.colonial(o) };
  },
  // night city with neon signs and a wet, shiny road (always lit)
  neon(o) {
    const G = new THREE.Group(); E.srand(o.seed ?? 4); o = { ...o, lit: true, wet: o.wet ?? true };
    streetBase(G, o, '#1a1824', '#22222c', 'gravel', '#3a3646', 'tiles', '#ff3ab8');
    const PAL = ['#2a2440', '#1e2a40', '#34283c', '#202034', '#2c1e2e'];
    const SIGNS = o.signs ?? ['RAMEN', 'HOTEL', '24H', 'BAR', 'KARAOKE', 'CAFÉ', 'GAMES', 'SUSHI', 'TAXI', 'CLUB'];
    const NEON = ['#ff2ad0', '#2af0ff', '#ffe23a', '#7a5aff', '#3aff8a', '#ff5a3a'];
    let si = Math.floor(E.rnd() * SIGNS.length);
    const blds = rowOf(G, (x, side) => {
      const w = E.rr(6, 9), d = E.rr(6, 9), h = side < 0 ? E.rr(10, o.tall ?? 34) : E.rr(8, 20);
      const t = tower(w, h, d, pickC(PAL), { lit: true, seed: Math.floor(E.rnd() * 99) });
      for (let k = 0; k < 2; k++) {
        const col = pickC(NEON); const vertical = E.rnd() < .4;
        const s = neonSign(SIGNS[si++ % SIGNS.length], col, vertical ? 4.2 : E.rr(3.4, 4.6)); if (vertical) s.rotation.z = Math.PI / 2;
        s.position.set(E.rr(-w / 2 + 2, w / 2 - 2), k ? E.rr(7, Math.min(h - 2.5, 12)) : E.rr(3.6, 5), d / 2 + .12); t.add(s);
      }
      const strip = new THREE.Mesh(new THREE.BoxGeometry(w, .12, .12), glow(pickC(NEON), 3)); strip.position.set(0, 2.9, d / 2 + .1); t.add(strip);
      return { g: t, w, d };
    });
    const lamps = []; for (let x = -110; x < 110; x += 9) { const l = new THREE.Group(); const p = L.pmesh(new THREE.CylinderGeometry(.06, .08, 4, 8), L.paint('#14141c', 'metal')); p.position.y = 2; l.add(p); const b = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 8), new THREE.MeshBasicMaterial({ color: '#b8f4ff', toneMapped: false })); b.position.y = 4.05; l.add(b); l.position.set(x, 0, -4.6); G.add(l); lamps.push(l); }
    for (let i = 0; i < 12; i++) { const c = new THREE.PointLight(pickC(NEON), 6, 14, 1.6); c.position.set(-60 + i * 11, 4, -7); G.add(c); }
    return { G, towers: blds.map(b => b.b), lamps, blds, env: CITY_ENV.neon(o) };
  },
  // snowy mountain town: white ground, gabled houses with snowy roofs, pines
  nieve(o) {
    const G = new THREE.Group(); E.srand(o.seed ?? 4);
    streetBase(G, o, '#f4f8fc', '#8a929e', 'gravel', '#e8eef6', 'plaster', null);
    for (const z of [-4.2, 4.2]) { const bank = L.pmesh(new THREE.CapsuleGeometry(.45, 380, 4, 10).rotateZ(Math.PI / 2), L.paint('#ffffff', 'plaster', { rough: 1 })); bank.scale.z = .7; bank.position.set(0, .2, z); G.add(bank); }
    const PAL = o.pal ?? ['#c8503a', '#3a6aa8', '#e8c890', '#5a8a5a', '#a8603a', '#f0e8d8'];
    const blds = rowOf(G, (x, side) => {
      const w = E.rr(5, 7.5), d = 5.5; const g = house(w, d, pickC(PAL), '#f6faff', 0, { h: E.rr(3.2, 4.4), lit: o.lit ?? true });
      g.scale.setScalar(1.25); const ch = L.pbox(.6, 1.6, .6, '#6a4a3a', 'stone', { scale: .5 }); ch.position.set(w * .25, 4.6, -.6); g.add(ch);
      return { g, w: w * 1.25, d: d * 1.25 };
    }, [1.5, 4]);
    for (let x = -110; x < 110; x += 6) { const p = pine(E.rr(.9, 1.4), true); p.position.set(x + E.rr(-1, 1), 0, -15 - E.rr(0, 4)); G.add(p); }
    const mts = []; for (let i = 0; i < 7; i++) { const m = L.pmesh(new THREE.ConeGeometry(E.rr(25, 40), E.rr(35, 55), 7), L.paint('#dfe8f2', 'rockStrata', { scale: .2 })); m.position.set(-150 + i * 50, 15, -120 - E.rr(0, 30)); G.add(m); mts.push(m); }
    const lamps = []; for (let x = -110; x < 110; x += 9) { const l = lantern(true); l.position.set(x, 0, -7.4); G.add(l); lamps.push(l); }
    return { G, towers: blds.map(b => b.b), lamps, blds, env: CITY_ENV.nieve(o) };
  },
  // seaside promenade: the back side opens onto sand, palms and the sea; low white/pastel houses in front
  playa(o) {
    const G = new THREE.Group(); E.srand(o.seed ?? 4);
    streetBase(G, o, '#f0dcaa', '#5a5e66', 'gravel', '#f4ece0', 'tiles', '#ffffff');
    const sand = L.pmesh(new THREE.PlaneGeometry(400, 40), L.paint('#f2dca0', 'sand', { scale: .4 }), false); sand.rotation.x = -Math.PI / 2; sand.position.set(0, .03, -27); G.add(sand);
    const water = sea(600, o.sea ?? '#1fa8d8'); water.position.set(0, -.15, -340); G.add(water);
    const palms = []; for (let x = -110; x < 110; x += 7) { const p = palm(E.rr(.9, 1.3), x + 200); p.position.set(x + E.rr(-1, 1), 0, -8.5 - E.rr(0, 6)); G.add(p); palms.push(p); }
    for (let x = -100; x < 100; x += 23) { const u = new THREE.Group(); const pole = L.pbox(.08, 2.4, .08, '#f4f4f4', 'wood'); pole.position.y = 1.2; u.add(pole); const top = L.pmesh(new THREE.ConeGeometry(1.6, .6, 10), L.paint(E.rnd() < .5 ? '#ff5a5a' : '#ffd23a', 'grain')); top.position.y = 2.5; u.add(top); u.position.set(x, 0, -20); G.add(u); }
    const PAL = o.pal ?? ['#ffffff', '#f4f0e6', '#8fd8e8', '#ffd0a0', '#f8b0b0', '#c0e8c0'];
    const blds = rowOf(G, (x, side) => {
      const w = E.rr(6, 9), d = 6, h = E.rr(4, 9), col = pickC(PAL); const g = new THREE.Group();
      const b = L.rbox(w, h, d, .2, col, 'plaster', { scale: .5 }); b.position.y = h / 2; g.add(b);
      windowGrid(g, w, h, d, Math.floor((h - 1) / 2.6), Math.max(2, Math.round(w / 2.2)), '#2a7fc4', { lit: o.lit, ww: .9, wh: 1.1 });
      const aw = L.pbox(w * .7, .1, 1.2, E.rnd() < .5 ? '#2a8ad8' : '#ff7a5a', 'grain'); aw.position.set(0, 2.7, d / 2 + .6); aw.rotation.x = .25; g.add(aw);
      return { g, w, d };
    }, [1, 3], 120, [1]);
    const lamps = palms;
    return { G, towers: blds.map(b => b.b), lamps, blds, sea: water, palms, env: CITY_ENV.playa(o) };
  },
  // desert town: dirt road, adobe houses with rounded edges, cacti, a water tower and red mesas
  pueblo(o) {
    const G = new THREE.Group(); E.srand(o.seed ?? 4);
    streetBase(G, o, '#e0b882', '#c89a6a', 'sand', '#d8b088', 'sand', null);
    const PAL = o.pal ?? ['#e8a878', '#d88a5a', '#f0cfa0', '#c8704a', '#f4e0c0', '#6ab0c0'];
    const blds = rowOf(G, (x, side) => {
      const w = E.rr(4.5, 7), d = 5.5, h = E.rr(3, 4.6), col = pickC(PAL); const g = new THREE.Group();
      const b = L.rbox(w, h, d, .45, col, 'plaster', { scale: .4 }); b.position.y = h / 2; g.add(b);
      for (let k = 0; k < Math.round(w / 1.2); k++) { const v = L.pmesh(new THREE.CylinderGeometry(.1, .1, .8, 8).rotateX(Math.PI / 2), L.paint('#7a5232', 'wood')); v.position.set(-w / 2 + .5 + k * 1.2, h - .5, d / 2 + .3); g.add(v); }
      const dr = L.rbox(1.1, 2.1, .1, .45, E.rnd() < .5 ? '#3a7ab0' : '#7a4a2a', 'wood'); dr.position.set(-w * .2, 1.05, d / 2 + .04); g.add(dr);
      const wi = L.rbox(.9, .9, .1, .3, o.lit ? '#ffd27a' : '#3a2a20', 'grain', o.lit ? { emissive: 0xffa030, ei: 1.2 } : {}); wi.position.set(w * .22, 1.9, d / 2 + .04); g.add(wi);
      return { g, w, d };
    }, [1.5, 4.5]);
    for (let x = -110; x < 110; x += 9) { const c = cactus(E.rr(.8, 1.2), x); c.position.set(x + E.rr(-2, 2), 0, -18 - E.rr(0, 6)); G.add(c); }
    const wt = new THREE.Group(); wt.position.set(o.towerX ?? -26, 0, -24); G.add(wt);
    for (const sx of [-1.4, 1.4]) for (const sz of [-1.4, 1.4]) { const lg = L.pbox(.2, 9, .2, '#7a5a3a', 'wood'); lg.position.set(sx, 4.5, sz); wt.add(lg); }
    const tank = L.pmesh(new THREE.CylinderGeometry(2.2, 2.2, 3, 16), L.paint('#b8b0a0', 'metal')); tank.position.y = 10.5; wt.add(tank);
    for (let i = 0; i < 6; i++) { const m = L.rbox(E.rr(30, 60), E.rr(14, 26), 20, 3, '#c8603a', 'rockStrata', { scale: .15 }); m.position.set(-150 + i * 55, 6, -130 - E.rr(0, 30)); G.add(m); }
    return { G, towers: blds.map(b => b.b), lamps: [], blds, waterTower: wt, env: CITY_ENV.pueblo(o) };
  },
  // financial district: very tall glass towers, wide avenue
  rascacielos(o) {
    const G = new THREE.Group(); E.srand(o.seed ?? 4);
    streetBase(G, o, '#8a929a', '#3e4250', 'gravel', '#c8ccd4', 'tiles');
    const PAL = o.pal ?? (o.lit ? ['#2a4a7a', '#2a5a7a', '#24406a', '#3a5a8a'] : ['#8ac4ee', '#a6d8ee', '#7cb0dc', '#bcdcf4', '#94bcd8', '#9ad4e0']);
    const blds = rowOf(G, (x, side) => {
      const w = E.rr(8, 13), d = E.rr(8, 12), h = side < 0 ? E.rr(30, o.tall ?? 90) : E.rr(20, 45), col = pickC(PAL);
      const g = new THREE.Group();
      const glass = L.pmesh(new THREE.BoxGeometry(w, h, d), L.paint(col, 'metal', { metal: .2, rough: .25, scale: .15, emissive: o.lit ? 0x203050 : 0, ei: .6 })); glass.position.y = h / 2; g.add(glass);
      for (let y = 3.2; y < h; y += 3.2) { const band = L.pbox(w + .08, .22, d + .08, E.shade(col, -.25), 'metal'); band.position.y = y; g.add(band); }
      for (let k = -1; k <= 1; k++) { const fin = L.pbox(.25, h, .25, E.shade(col, .2), 'metal'); fin.position.set(k * w / 3, h / 2, d / 2 + .1); g.add(fin); }
      if (o.lit) windowGrid(g, w, h, d, Math.floor(h / 3.2) - 1, 4, '#203040', { lit: true, ww: 1.6, wh: 1.8, y0: 1.6, dy: 3.2 });
      if (E.rnd() < .4) { const sp = L.pmesh(new THREE.ConeGeometry(.3, 8, 6), L.paint('#d8dce4', 'metal')); sp.position.y = h + 4; g.add(sp); }
      return { g, w, d };
    }, [.8, 2]);
    const lamps = []; for (let x = -110; x < 110; x += 9) { const l = new THREE.Group(); const p = L.pmesh(new THREE.CylinderGeometry(.06, .08, 5, 8), L.paint('#5a606a', 'metal')); p.position.y = 2.5; l.add(p); const h2 = L.pbox(1.4, .12, .3, '#5a606a', 'metal'); h2.position.set(.6, 5, 0); l.add(h2); const b = new THREE.Mesh(new THREE.BoxGeometry(.8, .06, .2), new THREE.MeshBasicMaterial({ color: '#f4f8ff', toneMapped: false })); b.position.set(.9, 4.92, 0); l.add(b); l.position.set(x, 0, -4.6); G.add(l); lamps.push(l); }
    return { G, towers: blds.map(b => b.b), lamps, blds, env: CITY_ENV.rascacielos(o) };
  },
  // old European quarter: narrow cobbled lane, tall stone and plaster houses with steep slate roofs, café awnings
  europea(o) {
    const G = new THREE.Group(); E.srand(o.seed ?? 4);
    streetBase(G, o, '#a8a098', '#8a8478', 'stone', '#c8beb0', 'stone', null, 7);
    const PAL = o.pal ?? ['#e8dcc4', '#d8b890', '#c8d0d8', '#e8c8b8', '#b8c8b0', '#f0e4d0'];
    const blds = rowOf(G, (x, side) => {
      const w = E.rr(5, 7.5), d = 7, h = E.rr(10, 15), col = pickC(PAL); const g = new THREE.Group();
      const b = L.pbox(w, h, d, col, 'plaster', { scale: .4 }); b.position.y = h / 2; g.add(b);
      const base = L.pbox(w + .05, 3, d + .05, '#8a8278', 'stone', { scale: .6 }); base.position.y = 1.5; g.add(base);
      const rf = L.pmesh(new THREE.CylinderGeometry(d * .58, d * .58, w, 3, 1), L.paint('#4a5260', 'stone', { scale: .25 })); rf.rotation.z = Math.PI / 2; rf.rotation.x = Math.PI / 2; rf.scale.set(1, 1, .9); rf.position.y = h + d * .25; g.add(rf);
      windowGrid(g, w, h, d, Math.floor((h - 4) / 2.8), Math.max(2, Math.round(w / 2)), '#3a4a5a', { lit: o.lit, ww: .8, wh: 1.5, y0: 4.6, dy: 2.8 });
      if (E.rnd() < .5) { const aw = L.pbox(w * .8, .1, 1.6, E.rnd() < .5 ? '#a8302a' : '#2a5a3a', 'grain'); aw.position.set(0, 2.9, d / 2 + .8); aw.rotation.x = .3; g.add(aw); }
      return { g, w, d };
    }, [0, .05]);
    const lamps = []; for (let x = -110; x < 110; x += 8) { const l = lantern(o.lit); l.position.set(x, 0, -7.6); G.add(l); lamps.push(l); }
    return { G, towers: blds.map(b => b.b), lamps, blds, env: CITY_ENV.europea(o) };
  },
};

// ---------- interior: a room (back wall z=-3, floor y=0, door on the right wall) ----------
export function room(o = {}) {
  const G = new THREE.Group();
  const floor = L.pbox(12, .2, 10, o.floor ?? '#b9875a', 'wood', { scale: .8 }); floor.position.y = -.1; G.add(floor);
  const back = L.pbox(12, 6, .2, o.wall ?? '#9fc2d9', 'plaster', { scale: .5 }); back.position.set(0, 3, -3); G.add(back);
  const left = L.pbox(.2, 6, 10, o.wall2 ?? E.shade(o.wall ?? '#9fc2d9', .05), 'plaster', { scale: .5 }); left.position.set(-5, 3, 2); G.add(left);
  const right = L.pbox(.2, 6, 10, o.wall2 ?? E.shade(o.wall ?? '#9fc2d9', .05), 'plaster', { scale: .5 }); right.position.set(5, 3, 2); G.add(right);
  const skirt = L.pbox(12, .25, .05, '#f4f0e8', 'grain'); skirt.position.set(0, .12, -2.88); G.add(skirt);
  // window with a sky card behind it
  const win = new THREE.Group(); win.position.set(-1.6, 3.1, -2.88); G.add(win);
  const sky = board(256, 256, 1.8, null, { glow: true }); sky.position.z = -.02; win.add(sky);
  const frame = L.pmesh(new THREE.TorusGeometry(1.0, .07, 6, 4), L.paint('#f4f0e8', 'wood')); frame.rotation.z = Math.PI / 4; frame.scale.set(1.25, 1.25, 1); win.add(frame);
  const bar = L.pbox(.07, 1.8, .06, '#f4f0e8', 'wood'); win.add(bar); const bar2 = L.pbox(1.8, .07, .06, '#f4f0e8', 'wood'); win.add(bar2);
  // door on the right wall
  const door = new THREE.Group(); door.position.set(4.88, 0, 1.2); door.rotation.y = -Math.PI / 2; G.add(door);
  const dframe = L.pbox(1.4, 2.5, .08, '#f4f0e8', 'wood'); dframe.position.y = 1.25; door.add(dframe);
  const leaf = L.pbox(1.15, 2.3, .1, o.door ?? '#8a5634', 'wood', { scale: 1.2 }); leaf.position.set(0, 1.15, .05); door.add(leaf);
  const knob = L.pmesh(new THREE.SphereGeometry(.06, 10, 8), L.paint('#e0b040', 'metal', { metal: .6, rough: .3 })); knob.position.set(-.45, 1.15, .14); door.add(knob);
  const gap = new THREE.Mesh(new THREE.PlaneGeometry(1.15, .06), new THREE.MeshBasicMaterial({ color: '#000', toneMapped: false })); gap.position.set(0, .03, .11); door.add(gap);
  // bed
  const bed = new THREE.Group(); bed.position.set(2.4, 0, -1.4); G.add(bed);
  const bf = L.rbox(2.2, .5, 3.4, .1, o.bedFrame ?? '#7a4e2c', 'wood'); bf.position.y = .25; bed.add(bf);
  const mt = L.rbox(2.0, .3, 3.2, .12, '#f6f4ee', 'grain'); mt.position.y = .62; bed.add(mt);
  const bl = L.rbox(2.08, .16, 2.0, .08, o.blanket ?? '#4a7fd8', 'grain', { scale: 1 }); bl.position.set(0, .8, .6); bed.add(bl);
  const pil = L.rbox(1.3, .25, .6, .12, '#ffffff', 'grain'); pil.position.set(0, .86, -1.2); bed.add(pil);
  const head = L.rbox(2.2, 1.4, .15, .07, o.bedFrame ?? '#7a4e2c', 'wood'); head.position.set(0, .9, -1.7); bed.add(head);
  // desk + lamp
  const desk = new THREE.Group(); desk.position.set(-2.6, 0, -2.2); G.add(desk);
  const top = L.rbox(2.2, .1, 1.0, .04, '#c89a66', 'wood'); top.position.y = 1.05; desk.add(top);
  for (const x of [-1, 1]) for (const z of [-.4, .4]) { const lg = L.pbox(.08, 1.05, .08, '#5a3a22', 'wood'); lg.position.set(x, .52, z); desk.add(lg); }
  const lampLight = new THREE.PointLight('#ffd8a0', o.lampI ?? 6, 9, 1.6); lampLight.position.set(0, 3.8, 1.2); G.add(lampLight);
  return { G, sky, door, leaf, gap, bed, desk, lampLight, win };
}

// ---------- airliner (smooth) ----------
export function airliner(livery = '#d8262c') {
  const g = new THREE.Group(); const white = L.paint('#f6f7fa', 'metal', { rough: .35, scale: .3 }), grey = L.paint('#c9ced8', 'metal', { rough: .4 });
  const body = L.pmesh(new THREE.CapsuleGeometry(1.1, 10, 8, 20).rotateX(Math.PI / 2), white); g.add(body);
  const nose = L.pmesh(new THREE.SphereGeometry(1.1, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2), white); nose.position.z = 5; nose.scale.set(1, 1, 1.4); g.add(nose);
  const wingShape = new THREE.Shape(); wingShape.moveTo(0, 1.6); wingShape.lineTo(8, -1.4); wingShape.lineTo(8, -2.2); wingShape.lineTo(0, -1.2);
  for (const s of [-1, 1]) { const wg = L.pmesh(new THREE.ExtrudeGeometry(wingShape, { depth: .18, bevelEnabled: false }), grey); wg.rotation.x = -Math.PI / 2; wg.scale.x = s; wg.position.y = -.5; g.add(wg);
    const eng = L.pmesh(new THREE.CylinderGeometry(.45, .4, 1.6, 16).rotateX(Math.PI / 2), grey); eng.position.set(s * 3.2, -.95, .9); g.add(eng); }
  const fin = new THREE.Shape(); fin.moveTo(0, 0); fin.lineTo(2.4, 0); fin.lineTo(3.4, 3.2); fin.lineTo(2.4, 3.2);
  const tail = L.pmesh(new THREE.ExtrudeGeometry(fin, { depth: .14, bevelEnabled: false }), L.paint(livery, 'metal', { rough: .4 })); tail.rotation.y = Math.PI / 2; tail.position.set(-.07, .6, -3.6); g.add(tail);
  const hs = new THREE.Shape(); hs.moveTo(0, .6); hs.lineTo(3, -.4); hs.lineTo(3, -1); hs.lineTo(0, -.6);
  for (const s of [-1, 1]) { const h = L.pmesh(new THREE.ExtrudeGeometry(hs, { depth: .1, bevelEnabled: false }), grey); h.rotation.x = -Math.PI / 2; h.scale.x = s; h.position.set(0, .3, -5.2); g.add(h); }
  const stripe = L.pmesh(new THREE.CylinderGeometry(1.12, 1.12, 10, 20, 1, true, Math.PI * .62, Math.PI * .1).rotateX(Math.PI / 2), L.paint(livery, 'metal', { side: THREE.DoubleSide })); g.add(stripe);
  const winM = new THREE.MeshBasicMaterial({ color: '#2a3550', toneMapped: false });
  for (let i = 0; i < 14; i++) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(.1, 8), winM); w.position.set(s * 1.11, .35, 3.6 - i * .6); w.rotation.y = s * Math.PI / 2; g.add(w); }
  const blink = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff3030', toneMapped: false })); blink.position.set(0, 1.25, 0); g.add(blink); g.userData.blink = blink;
  return g;
}

// ---------- 2D helpers (screen overlays) ----------
// phone in screen space: centre (x,y), width w, tilt rot; screen(g, sw, sh) draws in local coords (0,0 top-left)
export function phone(x, y, w, screen, o = {}) {
  const h = w * 2.05, r = w * .14;
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.scale) ctx.scale(o.scale, o.scale); ctx.globalAlpha = o.alpha ?? 1;
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 20;
  E.roundRect(-w / 2, -h / 2, w, h, r); ctx.fillStyle = o.body ?? '#1e1b24'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  const m = w * .055, sw = w - 2 * m, sh = h - 2 * m;
  ctx.save(); E.roundRect(-sw / 2, -sh / 2, sw, sh, r * .7); ctx.clip(); ctx.translate(-sw / 2, -sh / 2);
  ctx.fillStyle = o.bg ?? '#f3f5fa'; ctx.fillRect(0, 0, sw, sh); screen(ctx, sw, sh); ctx.restore();
  E.roundRect(-w * .14, -h / 2 + m * 1.4, w * .28, w * .07, w * .035); ctx.fillStyle = '#0c0b10'; ctx.fill();
  ctx.restore();
}
export function text(g, s, x, y, size, col = '#111', o = {}) {
  g.font = `${o.weight ?? 900} ${size}px CapFont, Inter`; g.fillStyle = col; g.textAlign = o.align ?? 'center'; g.textBaseline = 'middle';
  if (o.stroke) { g.lineJoin = 'round'; g.lineWidth = o.stroke; g.strokeStyle = o.strokeCol ?? INK; g.strokeText(s, x, y); }
  g.fillText(s, x, y);
}
// inked "?" / "!" sticker
export function sticker(s, x, y, size, col, t0, t, rot = 0) {
  if (t < t0) return; E.bigText(s, x, y, size, { scale: backOut(t0, t0 + .22, t) * (1 + .04 * Math.sin(t * 7)), color: col, rot, stroke: INK });
}
// red stamp ("CANCELADO", "PROHIBIDO")
export function stamp(s, x, y, size, t0, t, rot = -.12, col = '#e0261c') {
  if (t < t0) return; const k = lerp(2.2, 1, E.easeOut(t0, t0 + .16, t));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.globalAlpha = clamp((t - t0) / .08);
  ctx.font = `900 ${size}px CapFont, Inter`; const w = ctx.measureText(s).width + size * .6;
  ctx.lineWidth = size * .12; ctx.strokeStyle = col; E.roundRect(-w / 2, -size * .7, w, size * 1.4, size * .2); ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, size * .05); ctx.restore();
}
// big title for the hook: lines pop in one after another, fade before `until`
export function title(t, lines, until, colors = ['#ffffff', '#ffd23f'], y0 = 300, size = 112) {
  if (t > until) return; const o = 1 - E.ss(until - .25, until, t);
  lines.forEach((ln, i) => E.bigText(ln, W / 2, y0 + i * size * 1.12, size, { scale: backOut(i * .14, i * .14 + .25, t), alpha: o, color: colors[i % colors.length], rot: i % 2 ? .03 : -.03 }));
}
export function blackout(a) { if (a <= 0) return; ctx.fillStyle = `rgba(0,0,0,${clamp(a)})`; ctx.fillRect(0, 0, W, H); }
export function eyesInDark(t, y = 860) {
  const blink = Math.floor(t * 3) % 4 === 0; ctx.fillStyle = '#fff';
  for (const dx of [-55, 55]) { ctx.beginPath(); ctx.ellipse(W / 2 + dx, y, 34, blink ? 4 : 44, 0, 0, 7); ctx.fill(); }
  if (!blink) { ctx.fillStyle = '#000'; for (const dx of [-55, 55]) { ctx.beginPath(); ctx.arc(W / 2 + dx + 10 * Math.sin(t * 2), y + 8, 14, 0, 7); ctx.fill(); } }
}

// ---------- time / memory overlays ----------
// rolling year counter in an inked pill
export function counterYear(y, x, yy, a = 1, s = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, yy); ctx.scale(s, s);
  E.roundRect(-250, -95, 500, 190, 50); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, String(y), 0, 8, 150, '#e0402c'); ctx.restore();
}
// old-film look: warm wash, grain, scratches, vignette
export function sepiaFrame(t, t0 = -1, a = 1) {
  ctx.save(); ctx.globalAlpha = .22 * a; ctx.fillStyle = '#c08a40'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = a;
  E.srand(Math.floor(t * 24) * 13 + 5); ctx.fillStyle = 'rgba(40,25,10,.35)';
  for (let i = 0; i < 90; i++) ctx.fillRect(E.rr(0, W), E.rr(0, H), E.rr(1, 4), E.rr(1, 4));
  ctx.strokeStyle = 'rgba(255,240,210,.3)'; ctx.lineWidth = 2; for (let i = 0; i < 2; i++) { const x = E.rr(0, W); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + E.rr(-20, 20), H); ctx.stroke(); }
  ctx.restore(); E.vignette(.5 * a);
  if (t0 >= 0 && t < t0 + .2) E.flash(1 - (t - t0) / .2);
}
export function stampYear(s, x, y, t0, t) { stamp(s, x, y, 130, t0, t, -.08, '#7a3a14'); }
// torn calendar pages flying across the screen
export function calendarRain(t, t0, labels) {
  labels.forEach((lb, i) => {
    const s0 = t0 + i * .3; if (t < s0) return; const k = (t - s0) / 1.4; if (k > 1) return;
    const x = lerp(W * .2 + (i % 3) * 260, W * .9 + (i % 2) * 200, k), y = lerp(500 + (i % 2) * 220, 140 - (i % 3) * 60, k) + Math.sin(k * 9) * 40;
    ctx.save(); ctx.translate(x, y); ctx.rotate(k * 4 * (i % 2 ? 1 : -1)); ctx.globalAlpha = 1 - ss(.7, 1, k);
    E.roundRect(-90, -100, 180, 200, 16); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#e0402c'; ctx.fillRect(-86, -96, 172, 50); text(ctx, lb, 0, 30, 62, INK); ctx.restore();
  });
}
const ss = E.ss;
// thought bubble with a simple inked icon (family | clock | heart | house)
export function thought(kind, x, y, s, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2 + x) * 8); ctx.scale(s, s);
  ctx.beginPath(); for (const [dx, dy, r] of [[-60, 10, 60], [0, -30, 75], [60, 10, 60], [0, 40, 60]]) { ctx.moveTo(dx + r, dy); ctx.arc(dx, dy, r, 0, 7); }
  ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.fill();
  ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (kind === 'clock') { ctx.beginPath(); ctx.arc(0, 5, 52, 0, 7); ctx.fillStyle = '#ffe9a0'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 5); ctx.lineTo(0, -30); ctx.moveTo(0, 5); ctx.lineTo(26 * Math.cos(t * 3), 5 + 26 * Math.sin(t * 3)); ctx.stroke(); }
  if (kind === 'heart') { ctx.beginPath(); ctx.moveTo(0, 50); ctx.bezierCurveTo(-80, -5, -40, -60, 0, -20); ctx.bezierCurveTo(40, -60, 80, -5, 0, 50); ctx.fillStyle = '#ff4a6a'; ctx.fill(); ctx.stroke(); }
  if (kind === 'family') for (const [dx, h, c] of [[-38, 1, '#4a7fd8'], [0, .7, '#ffc23a'], [38, .95, '#e8453c']]) { ctx.beginPath(); ctx.arc(dx, -22 * h - 5, 15, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(dx, 30 - 10 * (1 - h), 16, 30 * h, 0, 0, 7); ctx.fillStyle = c; ctx.fill(); ctx.stroke(); }
  if (kind === 'house') { ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(0, -45); ctx.lineTo(50, 0); ctx.lineTo(40, 0); ctx.lineTo(40, 45); ctx.lineTo(-40, 45); ctx.lineTo(-40, 0); ctx.closePath(); ctx.fillStyle = '#ffb36a'; ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
// project a world point to screen pixels
const _pv = new THREE.Vector3();
export function toScreen(x, y, z) { _pv.set(x, y, z).project(E.camera); return [(_pv.x * .5 + .5) * W, (-_pv.y * .5 + .5) * H]; }
// notification bubble (phone alert) at screen pos
export function notif(x, y, s, label = '¡ALERTA!', col = '#e0261c') {
  if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  E.roundRect(-120, -48, 240, 96, 30); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, 46); ctx.lineTo(0, 74); ctx.lineTo(14, 46); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(-74, 0, 28, 0, 7); ctx.fillStyle = col; ctx.fill(); text(ctx, '!', -74, 2, 44, '#fff');
  text(ctx, label, 30, 2, 34, INK); ctx.restore();
}
// cartoon map card: India → Andaman islands → North Sentinel (schematic)
export function mapAndaman(t, t0, tPin, x, y) {
  const s = backOut(t0, t0 + .3, t); if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  E.roundRect(-430, -380, 860, 760, 40); ctx.fillStyle = '#7fd0f0'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); E.roundRect(-424, -374, 848, 748, 36); ctx.clip();
  const india = [[-430, -380], [-80, -380], [-60, -300], [-150, -230], [-170, -120], [-230, 20], [-290, 160], [-330, 200], [-370, 120], [-430, 60]];
  ctx.beginPath(); india.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); ctx.fillStyle = '#f2d08a'; ctx.fill(); ctx.lineWidth = 8; ctx.stroke();
  const mya = [[430, -380], [120, -380], [160, -250], [200, -120], [260, 40], [300, 200], [430, 260]];
  ctx.beginPath(); mya.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); ctx.fillStyle = '#c8e090'; ctx.fill(); ctx.stroke();
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(40 + Math.sin(i) * 14, -150 + i * 40, 18 - (i % 3) * 3, 22, .3, 0, 7); ctx.fillStyle = '#9ad06a'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); }
  text(ctx, 'INDIA', -300, -230, 52, INK); text(ctx, 'ISLAS ANDAMÁN', 60, 260, 40, INK);
  ctx.restore();
  if (t > tPin) { const k = backOut(tPin, tPin + .25, t), px = -20, py = -40; ctx.save(); ctx.translate(px, py); ctx.scale(k, k);
    for (let r = 0; r < 2; r++) { const q = ((t * 1.2 + r * .5) % 1); ctx.beginPath(); ctx.arc(0, 0, 20 + q * 70, 0, 7); ctx.lineWidth = 6; ctx.strokeStyle = `rgba(224,38,28,${1 - q})`; ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fillStyle = '#e0261c'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    E.roundRect(-250, -150, 500, 90, 26); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); text(ctx, 'SENTINEL DEL NORTE', 0, -104, 44, '#e0261c'); ctx.restore(); }
  ctx.restore();
}
export function smoke(x, y, t, s = 1) {
  ctx.save(); for (let i = 0; i < 6; i++) { const q = ((t * .35 + i / 6) % 1); const r = (14 + q * 40) * s; ctx.globalAlpha = .55 * (1 - q); ctx.beginPath(); ctx.arc(x + Math.sin(q * 6 + i) * 18 * s, y - q * 260 * s, r, 0, 7); ctx.fillStyle = '#eef0f2'; ctx.fill(); } ctx.restore();
}
export function binoculars() {
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); for (const dx of [-215, 215]) { ctx.moveTo(W / 2 + dx + 300, 820); ctx.arc(W / 2 + dx, 820, 300, 0, Math.PI * 2, true); }
  ctx.fillStyle = '#0a0a0e'; ctx.fill('evenodd'); ctx.lineWidth = 14; ctx.strokeStyle = '#2a2a30'; for (const dx of [-215, 215]) { ctx.beginPath(); ctx.arc(W / 2 + dx, 820, 300, 0, 7); ctx.stroke(); } ctx.restore();
}
// green radar scope with sweep; blip visible while `on`
export function radar(x, y, r, t, on) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.arc(0, 0, r + 24, 0, 7); ctx.fillStyle = '#2a2f38'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#04200f'; ctx.fill();
  ctx.strokeStyle = 'rgba(80,255,140,.35)'; ctx.lineWidth = 3; for (const k of [.33, .66, 1]) { ctx.beginPath(); ctx.arc(0, 0, r * k, 0, 7); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke();
  const a = t * 2.4; const gr = ctx.createConicGradient ? ctx.createConicGradient(a - 1.2, 0, 0) : null;
  if (gr) { gr.addColorStop(0, 'rgba(80,255,140,0)'); gr.addColorStop(.19, 'rgba(80,255,140,.45)'); gr.addColorStop(.191, 'rgba(80,255,140,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); }
  ctx.strokeStyle = '#6aff9a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke();
  if (on) { const bx = r * .45, by = -r * .3; ctx.fillStyle = '#b0ffc8'; ctx.beginPath(); ctx.arc(bx, by, 14, 0, 7); ctx.fill(); text(ctx, 'MH370', bx, by - 40, 34, '#b0ffc8'); }
  else { ctx.strokeStyle = 'rgba(255,90,90,.9)'; ctx.setLineDash([12, 10]); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(r * .45, -r * .3, 40, 0, 7); ctx.stroke(); ctx.setLineDash([]); text(ctx, '?', r * .45, -r * .3, 50, '#ff5a5a'); }
  ctx.restore();
}
// schematic Indian Ocean map with the last known route and a huge question zone
export function oceanMap(t, t0, x, y) {
  const s = backOut(t0, t0 + .3, t); if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  E.roundRect(-440, -400, 880, 800, 40); ctx.fillStyle = '#4aa8e0'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); E.roundRect(-434, -394, 868, 788, 36); ctx.clip();
  ctx.fillStyle = '#c8e090'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-440, -400); ctx.lineTo(80, -400); ctx.lineTo(40, -300); ctx.lineTo(90, -200); ctx.lineTo(60, -150); ctx.lineTo(-440, -150); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(300, 200); ctx.quadraticCurveTo(380, 120, 440, 140); ctx.lineTo(440, 400); ctx.lineTo(260, 400); ctx.closePath(); ctx.fill(); ctx.stroke();
  text(ctx, 'MALASIA', -120, -260, 40, INK); text(ctx, 'AUSTRALIA', 360, 330, 34, INK); text(ctx, 'OCÉANO ÍNDICO', -160, 60, 46, '#eaf6ff');
  const k = ss(t0 + .2, t0 + 1.8, t); ctx.setLineDash([18, 14]); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(60, -180); ctx.quadraticCurveTo(-120, -40, lerp(60, 80, k), lerp(-180, 230, k)); ctx.stroke(); ctx.setLineDash([]);
  const z = ss(t0 + 1, t0 + 1.6, t); if (z > 0) { ctx.save(); ctx.translate(90, 230); ctx.scale(z, z); ctx.beginPath(); ctx.ellipse(0, 0, 200, 120, -.3, 0, 7); ctx.fillStyle = 'rgba(224,38,28,.35)'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#e0261c'; ctx.setLineDash([16, 12]); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
  ctx.restore(); ctx.restore();
  if (z > .5) sticker('?', x + 90, y + 230, 200, '#ffd23f', t0 + 1.3, t, .1);
}
