// EL LUGAR DONDE NUNCA DEJA DE LLOVER — Mawsynram. Estilo cartoon 3D: personajes 2D en un mundo 3D pintado.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import { Toon, INK, CARD_LAYER } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
const { WD, T, CUT, SEG, END } = await K.timing('lluvia');
const DEG = Math.PI / 180;

// ---------- shared props ----------
const leafM = ['#3f8f3c', '#4fa046', '#2f7a3a', '#5cae4a'].map(c => L.paint(c, 'grain', { scale: 1.2 }));
function lushTree(s = 1, seed = 1) {
  const g = new THREE.Group(); E.srand(seed * 7 + 3);
  const tr = L.pmesh(new THREE.CylinderGeometry(.12 * s, .2 * s, 2.2 * s, 10), L.paint('#6b4a30', 'wood', { scale: 3 })); tr.position.y = 1.1 * s; g.add(tr);
  for (let i = 0; i < 5; i++) { const b = L.pmesh(new THREE.IcosahedronGeometry(E.rr(.7, 1.05) * s, 3), leafM[i % 4]); b.position.set(E.rr(-.7, .7) * s, E.rr(2.1, 3.0) * s, E.rr(-.6, .6) * s); g.add(b); }
  return g;
}
function fern(s = 1, seed = 1) { // low leafy bush
  const g = new THREE.Group(); E.srand(seed * 13 + 1);
  for (let i = 0; i < 4; i++) { const b = L.pmesh(new THREE.IcosahedronGeometry(E.rr(.35, .55) * s, 2), leafM[(i + seed) % 4]); b.scale.y = .7; b.position.set(E.rr(-.5, .5) * s, .25 * s, E.rr(-.4, .4) * s); g.add(b); }
  return g;
}
const cloudM = L.paint('#eef1f4', 'plaster', { rough: 1, scale: .3 }), cloudDark = L.paint('#9aa5b1', 'plaster', { rough: 1, scale: .3 });
function cloud(s = 1, seed = 1, dark = false) {
  const g = new THREE.Group(); E.srand(seed * 31 + 5);
  for (let i = 0; i < 7; i++) { const r = E.rr(.7, 1.25) * s; const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 3), dark && i < 4 ? cloudDark : cloudM); b.position.set(E.rr(-1.8, 1.8) * s, E.rr(-.2, .6) * s + (i < 4 ? -.3 * s : 0), E.rr(-.8, .8) * s); b.receiveShadow = false; g.add(b); }
  return g;
}
function house(w, d, wall, roof, seed) {
  const g = new THREE.Group();
  const b = L.rbox(w, 2.3, d, .12, wall, 'plaster', { scale: .6 }); b.position.y = 1.15; g.add(b);
  const rf = L.pmesh(new THREE.CylinderGeometry(d * .62, d * .62, w + .5, 3, 1), L.paint(roof, 'metal', { scale: .8, rough: .5 }));
  rf.rotation.z = Math.PI / 2; rf.rotation.x = Math.PI / 2; rf.scale.set(1, 1, .55); rf.position.y = 2.3 + d * .17; g.add(rf);
  const door = L.pbox(.7, 1.3, .05, '#7a4c2e', 'wood'); door.position.set(-w * .2, .65, d / 2 + .01); g.add(door);
  const win = L.pbox(.6, .55, .05, '#ffe7a3', 'grain', { emissive: 0x6a5420 }); win.position.set(w * .22, 1.4, d / 2 + .01); g.add(win);
  g.rotation.y = seed; return g;
}
// card-layer textures (2D effects living in the world, drawn after the post like the characters)
function streakTex(cols, n, w = 256, h = 512, a = .55) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); E.srand(n);
  for (let i = 0; i < n; i++) { g.strokeStyle = cols[i % cols.length]; g.globalAlpha = E.rr(.25, a); g.lineWidth = E.rr(1.5, 4); const x = E.rr(0, w), y = E.rr(0, h), l = E.rr(30, 90); g.beginPath(); g.moveTo(x, y); g.lineTo(x - l * .08, y + l); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
function cardPlane(w, h, tex, o = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, opacity: o.opacity ?? 1, side: THREE.DoubleSide, fog: false }));
  m.layers.set(CARD_LAYER); return m;
}
function canvasCard(cw, ch, wm, draw) {
  const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d'); draw(g, cw, ch);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return L.pmesh(new THREE.PlaneGeometry(wm, wm * ch / cw), new THREE.MeshStandardMaterial({ map: t, roughness: .8 }));
}

// ---------- VILLAGE set (green hills, tin roofs, low clouds) ----------
const V = new THREE.Group();
V.add(L.terrain(500, 150, '#5aa64a', 2.2, 'grass', { flatR: 16, freq: .03, scale: .5, rough: .6 }));
const path = L.pmesh(new THREE.PlaneGeometry(2.6, 60), L.paint('#9b7a58', 'gravel', { scale: .9, rough: .45 }), false); path.rotation.x = -Math.PI / 2; path.position.set(-.4, .03, -20); V.add(path);
for (const [x, z, w, d, wall, roof, r] of [[-5.5, -7, 3.4, 3, '#f3e3c0', '#2f6fc4', .3], [5.2, -10, 3.8, 3.2, '#e9b9a2', '#c9443a', -.4], [-6.5, -16, 3.2, 3, '#cfe3d9', '#3a8c7a', .6], [6, -19, 3.4, 3, '#f6d27a', '#5a5fb8', -.2], [-4.5, -26, 3, 2.8, '#f0c8d8', '#d0702e', .2], [5, -30, 3.6, 3, '#e6eef6', '#2f6fc4', -.5]]) { const h = house(w, d, wall, roof, r); h.position.set(x, 0, z); V.add(h); }
for (const [x, z, s] of [[-9, -3, 1.2], [9, -5, 1.3], [-10.5, -11, 1.4], [10, -14, 1.1], [-9, -21, 1.3], [9.5, -24, 1.5], [-8, -33, 1.6], [8, -36, 1.4], [-13, 2, 1.5], [12.5, 1, 1.2], [3, -42, 1.7], [-3, -45, 1.5]]) { const tr = lushTree(s, x * 3 + z); tr.position.set(x, 0, z); V.add(tr); }
for (let i = 0; i < 26; i++) { E.srand(i * 5 + 77); const f = fern(E.rr(.8, 1.3), i); const sx = i % 2 ? 1 : -1; f.position.set(sx * E.rr(2, 8), 0, E.rr(-34, 5)); V.add(f); }
const hills = [];
for (let i = 0; i < 12; i++) { E.srand(i * 11 + 2); const a = (i / 12) * Math.PI * 1.1 + Math.PI * .95, R = E.rr(60, 130); const hm = L.rockMass(E.rr(22, 38), ['#4f9a45', '#5aa84c', '#3f8a40'][i % 3], 'grass', { sy: .75, seed: i * 2.3, scale: .08, rough: .5 }); hm.position.set(Math.cos(a) * R * .8, -6, Math.sin(a) * R * .9 - 30); V.add(hm); hills.push(hm); }
const lowClouds = [];
for (let i = 0; i < 9; i++) { E.srand(i * 19 + 4); const c = cloud(E.rr(2.4, 4), i); c.position.set(E.rr(-45, 45), E.rr(5, 12), E.rr(-110, -45)); V.add(c); lowClouds.push(c); }
const skyClouds = [];
for (let i = 0; i < 8; i++) { E.srand(i * 23 + 8); const c = cloud(E.rr(4, 6.5), i + 30, true); c.position.set(E.rr(-30, 30), E.rr(22, 34), E.rr(-70, -20)); V.add(c); skyClouds.push(c); }
// welcome sign
const sign = new THREE.Group(); sign.position.set(-2.1, 0, -1.4); sign.rotation.y = .35; V.add(sign);
for (const x of [-1.05, 1.05]) { const p = L.pmesh(new THREE.CylinderGeometry(.07, .08, 2.4, 8), L.paint('#6b4a30', 'wood', { scale: 3 })); p.position.set(x, 1.2, 0); sign.add(p); }
const board = canvasCard(1024, 460, 2.5, (g, w, h) => {
  g.fillStyle = '#7b5433'; g.beginPath(); g.roundRect(0, 0, w, h, 40); g.fill(); g.fillStyle = '#a3754a'; g.beginPath(); g.roundRect(18, 18, w - 36, h - 36, 30); g.fill();
  g.strokeStyle = 'rgba(80,50,30,.4)'; g.lineWidth = 3; for (let y = 60; y < h - 30; y += 52) { g.beginPath(); g.moveTo(30, y); g.lineTo(w - 30, y + 6); g.stroke(); }
  g.fillStyle = '#fff6e2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 140px CapFont, Inter'; g.fillText('MAWSYNRAM', w / 2, h * .42);
  g.font = '800 58px CapFont, Inter'; g.fillStyle = '#ffe08a'; g.fillText('Meghalaya · India', w / 2, h * .78);
}); board.position.set(0, 1.85, .06); sign.add(board);
// Indian flag on a pole (waving cloth)
const flagPole = L.pmesh(new THREE.CylinderGeometry(.05, .06, 5.5, 8), L.paint('#d8d8d8', 'metal')); flagPole.position.set(2.8, 2.75, -5); V.add(flagPole);
const fc = document.createElement('canvas'); fc.width = 300; fc.height = 200; { const g = fc.getContext('2d'); g.fillStyle = '#ff9933'; g.fillRect(0, 0, 300, 67); g.fillStyle = '#ffffff'; g.fillRect(0, 67, 300, 66); g.fillStyle = '#138808'; g.fillRect(0, 133, 300, 67); g.strokeStyle = '#000080'; g.lineWidth = 4; g.beginPath(); g.arc(150, 100, 26, 0, 7); g.stroke(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.beginPath(); g.moveTo(150, 100); g.lineTo(150 + Math.cos(a) * 26, 100 + Math.sin(a) * 26); g.lineWidth = 1.5; g.stroke(); } }
const ftx = new THREE.CanvasTexture(fc); ftx.colorSpace = THREE.SRGBColorSpace;
const flagGeo = new THREE.PlaneGeometry(1.8, 1.2, 24, 6); const flagBase = flagGeo.attributes.position.array.slice();
const flag = new THREE.Mesh(flagGeo, new THREE.MeshStandardMaterial({ map: ftx, side: THREE.DoubleSide, roughness: .8 })); flag.position.set(2.8 + .92, 4.8, -5); V.add(flag);
function waveFlag(t) { const p = flagGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = flagBase[i * 3], u = (x + .9) / 1.8; p.setZ(i, Math.sin(x * 4 - t * 7) * .14 * u); p.setY(i, flagBase[i * 3 + 1] - u * u * .1 + Math.sin(x * 3 - t * 5) * .03 * u); } p.needsUpdate = true; flagGeo.computeVertexNormals(); }
// giant rain gauge (11 m) with a ruler
const gauge = new THREE.Group(); gauge.position.set(2.6, 0, -2.6); V.add(gauge);
const GH = 11.5;
const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, GH, 32, 1, true), new THREE.MeshStandardMaterial({ color: '#d8f0ff', transparent: true, opacity: .28, roughness: .15, side: THREE.DoubleSide, depthWrite: false })); glass.position.y = GH / 2 + .3; gauge.add(glass);
const gbase = L.rbox(2.8, .4, 2.8, .1, '#5b6b7a', 'metal'); gbase.position.y = .2; gauge.add(gbase);
const rim = L.pmesh(new THREE.TorusGeometry(1.08, .09, 10, 36), L.paint('#c3ccd6', 'metal', { rough: .4 })); rim.rotation.x = Math.PI / 2; rim.position.y = GH + .3; gauge.add(rim);
const water = L.pmesh(new THREE.CylinderGeometry(.98, .98, 1, 32), L.paint('#2f8fe0', 'grain', { rough: .2, scale: .3, emissive: 0x0a2a55 })); water.position.y = .3; gauge.add(water);
const ruler = canvasCard(160, 1880, 1.0, (g, w, h) => {
  g.fillStyle = '#fff4cf'; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = INK; g.textAlign = 'left'; g.textBaseline = 'middle';
  for (let m = 0; m <= 11; m++) { const y = h - 12 - m * (h - 24) / GH; g.fillRect(0, y - 3, 60, 6); g.font = '900 44px CapFont, Inter'; if (m) g.fillText(m + 'm', 70, y); for (let k = 1; k < 4 && m < 11; k++) g.fillRect(0, y - k * (h - 24) / GH / 4 - 2, 32, 4); }
}); ruler.position.set(-1.6, GH / 2 + .32, .3); gauge.add(ruler);

// ---------- OCEAN → MOUNTAINS set ----------
const O = new THREE.Group();
const seaGeo = new THREE.PlaneGeometry(400, 400, 90, 90); seaGeo.rotateX(-Math.PI / 2); const seaBase = seaGeo.attributes.position.array.slice();
const sea = L.pmesh(seaGeo, L.paint('#2a7fc4', 'grain', { rough: .3, scale: .06 }), false); sea.position.set(-180, -.3, 0); O.add(sea);
function waveSea(t) { const p = seaGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = seaBase[i * 3], z = seaBase[i * 3 + 2]; p.setY(i, Math.sin(x * .25 + t * 1.6) * .35 + Math.sin(z * .31 - t * 1.2) * .25); } p.needsUpdate = true; seaGeo.computeVertexNormals(); }
const beach = L.terrain(60, 40, '#e8cf98', .3, 'sand', { scale: .4 }); beach.position.set(8, -.1, 0); beach.scale.set(.35, 1, 6); O.add(beach);
const land = L.terrain(300, 80, '#4f9a45', 1.5, 'grass', { scale: .2 }); land.position.set(170, 0, 0); O.add(land);
const ridge = [];
for (let i = 0; i < 9; i++) { E.srand(i * 7 + 40); const m = L.rockMass(E.rr(13, 19), ['#4a9442', '#3f8a40', '#56a24a'][i % 3], 'grass', { sy: 1.35, seed: i * 1.7, scale: .1, rough: .45 }); m.position.set(26 + E.rr(-3, 6), 2, -70 + i * 17); O.add(m); ridge.push(m); }
const seaClouds = [];
for (let i = 0; i < 7; i++) { E.srand(i * 29 + 6); const c = cloud(E.rr(3.4, 5), i + 60, i % 2 === 0); c.userData.z = E.rr(-30, 30); c.userData.x0 = E.rr(-70, -25); c.userData.y = E.rr(11, 17); O.add(c); seaClouds.push(c); }
const curtTex = streakTex(['#dfe9f5', '#b8c8da', '#ffffff'], 240);
const curtains = seaClouds.map((c, i) => { const p = cardPlane(9, 16, curtTex, { opacity: 0 }); O.add(p); return p; });

// ---------- cast ----------
const hero = new Toon({ shirt: '#f2c230', pants: '#2e3c64', hair: { color: '#2a2024', style: 'side' }, collar: '#fff1c4', pattern: 'stripes', patternColor: '#f7d66a', seed: 5 });
const lady = new Toon({ shirt: '#d8435c', pants: '#3a3340', hair: { color: '#1e1a1c', style: 'bun' }, hairPin: '#e0b040', pattern: 'vstripes', patternColor: '#f08a9a', seed: 7, build: 'stout' });
const kid = new Toon({ shirt: '#3fb3a0', pants: '#4a3b30', hair: { color: '#2a2024', style: 'bowl' }, seed: 2, build: 'kid' });
const old = new Toon({ shirt: '#6a5fc4', pants: '#3a3138', hair: { color: '#e8e8e8', style: 'side' }, hat: 'flatcap', hatColor: '#4a4a52', seed: 9 });
const cast = [hero, lady, kid, old]; cast.forEach(c => V.add(c.group));
// umbrella drawn on the card before the head (the head hides the shaft): arm angles mirror Toon.limb
function umbrellaDraw(toon, col, open = 1, armA = [165, 8]) {
  return (g, b) => {
    const B = toon.B, HH = 2 * B.b, shY = b.chin + .12 * HH, sx = b.cx + .8 * b.Ta;
    const a1 = armA[0] * DEG, a2 = (armA[0] + armA[1]) * DEG;
    const j = [sx + Math.sin(a1) * .5 * HH, shY + Math.cos(a1) * .5 * HH], hnd = [j[0] + Math.sin(a2) * .52 * HH, j[1] + Math.cos(a2) * .52 * HH];
    const top = [b.cx - 6, 70 + (1 - open) * 40], ang = clamp(Math.atan2(top[0] - hnd[0], hnd[1] - top[1]), -.12, .12);
    g.save(); g.lineCap = 'round';
    g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(hnd[0], hnd[1] + 26); g.arc(hnd[0] - 14, hnd[1] + 26, 14, 0, Math.PI); g.stroke(); // hook
    g.beginPath(); g.moveTo(hnd[0], hnd[1] + 26); g.lineTo(top[0], top[1]); g.stroke();
    g.translate(top[0], top[1] + 8); g.rotate(ang);
    const R = 165 * open + 36 * (1 - open), Hc = 105;
    const n = 5, canopy = () => { g.beginPath(); g.moveTo(-R, Hc); g.quadraticCurveTo(-R * .95, -Hc * .2, 0, -10); g.quadraticCurveTo(R * .95, -Hc * .2, R, Hc);
      for (let i = n; i > 0; i--) { const x0 = -R + (i / n) * 2 * R, x1 = -R + ((i - 1) / n) * 2 * R; g.quadraticCurveTo((x0 + x1) / 2, Hc - 34, x1, Hc); } g.closePath(); };
    canopy(); g.fillStyle = col; g.fill();
    g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i < n; i += 2) { g.beginPath(); g.moveTo(0, -10); g.lineTo(-R + (i / n) * 2 * R, Hc); g.lineTo(-R + ((i + 1) / n) * 2 * R, Hc); g.closePath(); g.fill(); } g.fillStyle = 'rgba(20,30,60,.22)'; g.fillRect(-R, Hc * .55, 2 * R, Hc); g.restore();
    canopy(); g.lineWidth = 9; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
    g.lineWidth = 6; g.beginPath(); g.moveTo(0, -10); g.lineTo(0, -34); g.stroke();
    g.restore();
  };
}

// ---------- environments ----------
const ENV = {
  rain: { skyTop: '#4d5b6c', skyBot: '#a8b8c4', fog: ['#93a4b0', 30, 240], hemiSky: '#c8d6e2', hemiGround: '#4d6a45', hemiI: 1.45, sunI: 1.3, sunColor: '#e6eef6', sunDir: [-.5, 1, .7], exposure: 1.02, tint: '#e2e8ef' },
  storm: { skyTop: '#2a3442', skyBot: '#6d7e8d', fog: ['#5f707d', 20, 190], hemiSky: '#b0c0d0', hemiGround: '#3a5238', hemiI: 1.35, sunI: .8, sunColor: '#c8d4e4', sunDir: [.4, 1, .6], exposure: 1.05, tint: '#cfd8e3' },
  sea: { skyTop: '#55687e', skyBot: '#c3d0da', fog: ['#aab9c4', 60, 420], hemiSky: '#d6e2ec', hemiGround: '#4d6a45', hemiI: 1.4, sunI: 1.6, sunColor: '#eef3f8', sunDir: [-.6, 1, .4], exposure: 1.02, tint: '#e8edf2' },
  sunny: { skyTop: '#3a8ee6', skyBot: '#d8ecff', fog: ['#cfe6f5', 80, 420], hemiSky: '#cfe4ff', hemiGround: '#6d8a4a', hemiI: 1.2, sunI: 2.9, sunColor: '#fff0d4', sunDir: [-.7, 1, .8], exposure: 1.0, tint: '#fff6ea' },
};

// ---------- 2D overlays: rain, wind, calendar, counter ----------
function rain2D(t, a, slant = .18) {
  if (a <= 0) return; ctx.save(); ctx.lineCap = 'round';
  for (const [n, len, wd, al, sp, seed] of [[150, 46, 2, .28, 1900, 1], [70, 90, 3.2, .38, 2600, 2], [18, 170, 5, .32, 3400, 3]]) {
    E.srand(seed * 101); ctx.strokeStyle = `rgba(225,235,250,${al * a})`; ctx.lineWidth = wd;
    ctx.beginPath(); const N = Math.round(n * Math.min(1.6, a + .2));
    for (let i = 0; i < N; i++) { const x0 = E.rr(-200, W + 100), y0 = E.rr(0, H + 300), v = sp * E.rr(.85, 1.15); const y = ((y0 + t * v) % (H + 300)) - 150; const x = x0 + (y + 150) * slant; ctx.moveTo(x, y); ctx.lineTo(x - len * slant, y - len); }
    ctx.stroke();
  }
  // splashes on the lower third
  E.srand(Math.floor(t * 30) * 3 + 7); ctx.strokeStyle = `rgba(235,242,255,${.45 * a})`; ctx.lineWidth = 3;
  for (let i = 0; i < 10 * a; i++) { const x = E.rr(0, W), y = E.rr(H * .72, H), r = E.rr(8, 20); ctx.beginPath(); ctx.ellipse(x, y, r, r * .32, 0, Math.PI, 0); ctx.stroke(); }
  ctx.restore();
}
function wind2D(t, a) {
  if (a <= 0) return; ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(255,255,255,${.75 * a})`; ctx.lineWidth = 9;
  for (let i = 0; i < 6; i++) { E.srand(i * 17 + 3); const y = E.rr(500, 1100), sp = E.rr(500, 800), x = ((E.rr(0, W) + t * sp) % (W + 600)) - 300, l = E.rr(160, 280);
    ctx.beginPath(); ctx.moveTo(x - l, y); ctx.bezierCurveTo(x - l * .4, y - 20, x - 40, y + 10, x, y); ctx.arc(x - 6, y - 30, 30, Math.PI * .5, -Math.PI * .6, true); ctx.stroke(); }
  ctx.restore();
}
const MONTHS = ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
function calendar(t, a, mon) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; const y0 = 250, bw = 72, gap = 10, x0 = (W - (12 * bw + 11 * gap)) / 2;
  E.roundRect(x0 - 24, y0 - 30, 12 * bw + 11 * gap + 48, 200, 34); ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const on = i >= 5 && i <= 8, k = on ? backOut(.1 * (i - 5), .1 * (i - 5) + .35, mon) : 0, x = x0 + i * (bw + gap);
    E.roundRect(x, y0, bw, 140, 16); ctx.fillStyle = k > .02 ? `rgb(${lerp(236, 47, k)},${lerp(236, 128, k)},${lerp(236, 224, k)})` : '#ececec'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = k > .5 ? '#fff' : INK; ctx.font = '900 46px CapFont, Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(MONTHS[i], x + bw / 2, y0 + 40);
    if (k > .05) { ctx.save(); ctx.translate(x + bw / 2, y0 + 100); ctx.scale(k, k); ctx.fillStyle = '#fff'; for (const [dx, r] of [[-12, 13], [4, 17], [16, 11]]) { ctx.beginPath(); ctx.arc(dx, -4, r, 0, 7); ctx.fill(); } ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; for (const dx of [-12, 2, 16]) { ctx.beginPath(); ctx.moveTo(dx, 14); ctx.lineTo(dx - 4, 26); ctx.stroke(); } ctx.restore(); }
    else { ctx.save(); ctx.translate(x + bw / 2, y0 + 100); ctx.fillStyle = '#ffc23a'; ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.fill(); ctx.strokeStyle = '#ffc23a'; ctx.lineWidth = 4; for (let r = 0; r < 8; r++) { const q = r * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(q) * 18, Math.sin(q) * 18); ctx.lineTo(Math.cos(q) * 25, Math.sin(q) * 25); ctx.stroke(); } ctx.restore(); }
  }
  if (mon > .3) E.bigText('MONZÓN', W / 2, y0 + 250, 96, { color: '#7fc8ff', scale: backOut(.3, .6, mon) });
  ctx.restore();
}
function sunCard(x, y, r, a, face = 'smile') {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
  ctx.strokeStyle = '#ffc23a'; ctx.lineWidth = 16; ctx.lineCap = 'round'; for (let i = 0; i < 10; i++) { const q = i * Math.PI / 5; ctx.beginPath(); ctx.moveTo(Math.cos(q) * r * 1.25, Math.sin(q) * r * 1.25); ctx.lineTo(Math.cos(q) * r * 1.55, Math.sin(q) * r * 1.55); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#ffd84a'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = INK; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * r * .3, -r * .12, r * .07, r * .11, 0, 0, 7); ctx.fill(); }
  ctx.lineWidth = 8; ctx.beginPath(); if (face === 'sad') ctx.arc(0, r * .42, r * .25, Math.PI * 1.2, Math.PI * 1.8); else ctx.arc(0, r * .1, r * .28, Math.PI * .2, Math.PI * .8); ctx.stroke();
  ctx.restore();
}
function flatCloud(x, y, s, col = '#eef1f5') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath();
  for (const [dx, dy, r] of [[-150, 20, 80], [-60, -30, 110], [60, -20, 100], [150, 25, 75], [0, 40, 95]]) { ctx.moveTo(dx + r, dy); ctx.arc(dx, dy, r, 0, 7); }
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 10 / s; ctx.strokeStyle = INK; ctx.stroke(); ctx.fill(); ctx.restore();
}

// ---------- shots ----------
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update });
let lens = {}, rainA = 0, slant = .18, fx = () => {};
const only = (...vis) => cast.forEach(c => c.group.visible = vis.includes(c));
const hideProps = (o = {}) => { gauge.visible = !!o.gauge; sign.visible = o.sign !== false; };
const thunderAt = (t, t0) => (t > t0 && t < t0 + .5) ? (.75 * Math.exp(-(t - t0) * 9) + (t > t0 + .16 ? .4 * Math.exp(-(t - t0 - .16) * 12) : 0)) : 0;
const drift = (t) => { lowClouds.forEach((c, i) => c.position.x += Math.sin(t * .2 + i) * .01); };

// 1 — "¿Te imaginas vivir en un lugar donde puede llover durante días enteros y el sol parece desaparecer?"
const C1 = CUT(1), tSol = T(0, 'sol');
S(0, C1, 'V', 'rain', (t, lt) => {
  only(hero); hideProps();
  hero.set(0, 0, 0); hero.draw({ face: t > tSol + .2 ? 'sad' : t > T(0, 'llover') ? 'worried' : 'think', facing: 1, armL: [165, 8], armR: [-12, -20], headTilt: t > tSol - .4 ? -8 : 0, blink: E.blinkAt(t), extraBody: umbrellaDraw(hero, '#2f8fe0', backOut(0, .35, lt)) });
  const up = sss(tSol - 1.2, tSol - .2, t); // tilt up to the sky to watch the sun vanish
  E.cam(v3(lerp(-.6, -.2, lt / C1), lerp(1.3, .9, up), lerp(5.4, 4.6, lt / C1)), v3(.2, lerp(1.45, 5.5, up), -1), 42, -3 + shake(t, 0, .4, .5));
  lens = { focus: 5, blur: lerp(10, 4, up) }; rainA = lerp(.55, 1, ss(T(0, 'llover'), T(0, 'durante'), t)); slant = .18;
  fx = (t) => { if (up > .05) { const sy = lerp(1500, 420, up), hide = ss(tSol + .25, tSol + 1.3, t); sunCard(W / 2 + 140, sy + hide * 90, 120, up * (1 - hide * .85), hide > .3 ? 'sad' : 'smile'); flatCloud(W / 2 + 60 + hide * 30 - (1 - hide) * 160, sy + 40, .95, '#c9d2dc'); } };
});
// 2 — "Pues este lugar existe y se encuentra en India." aerial push to the flag
const C2 = CUT(2), tIndia = T(1, 'India');
S(C1, C2, 'V', 'rain', (t, lt) => {
  only(); hideProps(); waveFlag(t); drift(t);
  const k = sss(0, C2 - C1, lt);
  E.cam(v3(lerp(16, 6.5, k), lerp(26, 5.6, k), lerp(34, 6, k)), v3(lerp(0, 3.2, k), lerp(0, 4.6, k), lerp(-25, -5, k)), 44, 0);
  lens = { focus: lerp(40, 8, k), blur: lerp(0, 8, k), inkFar: 220 }; rainA = .7; slant = .12;
  fx = (t) => { if (t > tIndia - .05) E.bigText('INDIA', W / 2, 430, 170, { scale: backOut(tIndia - .05, tIndia + .25, t), color: '#ffb347' }); };
});
// 3 — "Se llama Mawsynram y es considerado uno de los lugares más lluviosos del planeta."
const C3 = CUT(3), tLluv = T(2, 'lluviosos');
S(C2, C3, 'V', 'rain', (t, lt) => {
  only(hero); hideProps(); waveFlag(t);
  hero.set(.4, 0, -.6); const heavy = ss(tLluv - .1, tLluv + .4, t);
  hero.draw({ face: heavy > .5 ? 'shock' : 'grin', facing: -1, armL: heavy > .5 ? [165, 8] : [95, -10], armR: [-12, -20], blink: E.blinkAt(t, 2), squash: heavy > 0 && heavy < 1 ? .05 : 0, extraBody: heavy > .3 ? umbrellaDraw(hero, '#2f8fe0', backOut(tLluv, tLluv + .3, t)) : null });
  const k = easeOut(0, 1.2, lt);
  E.cam(v3(lerp(1.8, .9, k) - lt * .05, 1.55, lerp(7.5, 6.4, k)), v3(-.9, 1.75, -1.2), 42, 2 + shake(t, tLluv, .5, .5));
  lens = { focus: 6.6, blur: 9 }; rainA = lerp(.6, 1.5, heavy); slant = .2;
  fx = () => {};
});
// 4 — "Pero, ¿por qué llueve tanto?" close-up, thunder
const C4 = CUT(4), tPero = SEG(3);
S(C3, C4, 'V', 'storm', (t, lt) => {
  only(hero); hideProps({ sign: false });
  hero.set(0, 0, 0); hero.draw({ face: t > T(3, 'qué') ? 'think' : 'scared', facing: 1, armL: [165, 8], armR: [40, 120], headTilt: 6, blink: E.blinkAt(t, 1), extraBody: umbrellaDraw(hero, '#2f8fe0') });
  E.cam(v3(.5, 1.95 - lt * .04, 3.3 - lt * .15), v3(.1, 2.0, -.5), 40, -4 + shake(t, tPero, .9, .6));
  lens = { focus: 3.4, blur: 12 }; rainA = 1.2; slant = .22;
  fx = (t) => { E.flash(thunderAt(t, tPero)); if (t > T(3, 'qué')) E.bigText('?', W / 2 + 250, 560, 220, { scale: backOut(T(3, 'qué'), T(3, 'qué') + .25, t), rot: .2, color: '#ffd23f' }); };
});
// 5 — winds from the Indian Ocean hit the mountains
const C5 = CUT(5), tVien = T(4, 'vientos'), tChoc = T(4, 'chocan'), tLl4 = T(4, 'lluvias');
S(C4, C5, 'O', 'sea', (t, lt) => {
  waveSea(t);
  seaClouds.forEach((c, i) => {
    const prog = easeOut(tVien - .6 + i * .12, tChoc + .2 + i * .08, t), x = lerp(c.userData.x0, 14 + (i % 3) * 2, prog);
    const hit = ss(tChoc + i * .08, tChoc + .5 + i * .08, t);
    c.position.set(x, c.userData.y + hit * 2.5, c.userData.z); c.scale.setScalar(1 + hit * .25 + Math.sin(t * 3 + i) * .02);
    const cp = curtains[i]; cp.position.set(x, c.userData.y / 2 - .5, c.userData.z); cp.lookAt(E.camera.position.x, cp.position.y, E.camera.position.z);
    cp.material.opacity = ss(tLl4 - .3 + i * .05, tLl4 + .4 + i * .05, t) * .9; cp.material.map.offset.y = t * 2.2;
  });
  const k = sss(0, C5 - C4, lt);
  E.cam(v3(lerp(-62, -48, k), lerp(26, 20, k), lerp(54, 44, k)), v3(lerp(-6, 10, k), 7, 0), 46, -2 + shake(t, tChoc, .8, .7));
  lens = { focus: 60, blur: 0, inkFar: 400 }; rainA = lerp(.1, .5, ss(tLl4, tLl4 + .6, t)); slant = .1;
  fx = (t) => {
    wind2D(t, ss(tVien - .3, tVien + .2, t) * (1 - ss(tChoc + .4, tChoc + 1, t)));
    if (t > T(4, 'océano') - .05 && t < tChoc) E.bigText('OCÉANO ÍNDICO', W / 2 - 60, 1500, 84, { scale: backOut(T(4, 'océano') - .05, T(4, 'océano') + .25, t), color: '#8fd3ff' });
    if (t > T(4, 'montañas') - .05) E.bigText('MONTAÑAS', W / 2 + 120, 420, 90, { scale: backOut(T(4, 'montañas') - .05, T(4, 'montañas') + .25, t), color: '#9ff08a' });
    E.flash(thunderAt(t, T(4, 'extraordinarias')) * .7);
  };
});
// 6 — 11.000 mm: the giant rain gauge fills up, camera cranes with the water
const C6 = CUT(6), tOnce = T(5, 'once'), tMm = T(5, 'milímetros');
S(C5, C6, 'V', 'rain', (t, lt) => {
  only(hero); hideProps({ gauge: true, sign: false });
  const fill = sss(C5 + .3, tMm + .5, t), lvl = .05 + fill * 11;
  water.scale.y = lvl; water.position.y = .3 + lvl / 2;
  hero.set(0, 0, .2); hero.draw({ face: fill > .55 ? 'shock' : 'smile', facing: 1, look: 1, armL: [165, 8], armR: [-30, -40], headTilt: -12 * fill, blink: E.blinkAt(t, 3), extraBody: umbrellaDraw(hero, '#2f8fe0') });
  const up = sss(C5 + .2, tMm + .6, t), back = easeOut(tMm, C6, t);
  const ly = lerp(1.4, Math.min(lvl, 9), up);
  E.cam(v3(lerp(-1.6, -3.5, up) - back * 2.5, lerp(1.3, 4, up) + back * 1.5, lerp(5.2, 10, up) + back * 6), v3(1.2, lerp(ly, 6, back), -1.3), 44, 2 * (1 - up));
  lens = { focus: lerp(5.2, 12, up) + back * 7, blur: lerp(9, 3, up) * (1 - back) }; rainA = 1; slant = .15;
  fx = (t) => {
    if (t > SEG(5) - .05) { const v = Math.round(lerp(0, 11000, ss(C5 + .3, tMm + .4, t)) / 10) * 10; E.bigText(v.toLocaleString('es-ES').replace(/,/g, '.') + ' mm', W / 2, 330, 140, { scale: backOut(SEG(5) - .05, SEG(5) + .25, t) * (1 + .12 * Math.exp(-Math.max(0, t - tMm) * 6) * (t > tMm ? 1 : 0)), color: '#7fd4ff' }); }
    if (t > T(5, 'año') - .05) E.bigText('al año', W / 2, 470, 80, { scale: backOut(T(5, 'año') - .05, T(5, 'año') + .2, t), color: '#ffffff' });
  };
});
// 7 — "una cantidad impresionante de agua cayendo sobre una misma región": stormy aerial
const C7 = CUT(7), tAgua = T(6, 'agua');
S(C6, C7, 'V', 'storm', (t, lt) => {
  only(); hideProps({ sign: false }); drift(t);
  skyClouds.forEach((c, i) => { c.position.y = 20 + (i % 3) * 3 - ss(C6, C7, t) * 4; });
  const k = sss(0, C7 - C6, lt);
  E.cam(v3(lerp(-40, 30, k), lerp(42, 36, k), lerp(30, 40, k)), v3(0, 2, -30), 50, lerp(-4, 4, k));
  lens = { focus: 70, blur: 0, inkFar: 400 }; rainA = lerp(1.1, 1.7, ss(tAgua - .3, tAgua + .5, t)); slant = lerp(.05, .25, k);
  fx = (t) => { E.flash(thunderAt(t, tAgua + .1) * .6); flatCloud(W * .2 + lt * 30, 140, 1.4, '#8995a2'); flatCloud(W * .85 - lt * 25, 90, 1.6, '#7b8794'); };
});
// 8 — inhabitants walking under the rain, lush vegetation, clouds
const C8 = CUT(8);
S(C7, C8, 'V', 'rain', (t, lt) => {
  only(lady, kid, old, hero); hideProps({ sign: false }); drift(t);
  const wk = (c, x, z, sp, ph, col, face, f = 1) => { const w = E.walkPose(t + ph, 1.2); c.set(x + Math.sin(t) * 0, Math.abs(Math.sin((t + ph) * 7.5)) * .03, z - lt * sp * 0); c.draw(Object.assign({}, w, { face, facing: f, armL: [165, 8], blink: E.blinkAt(t, ph * 3), extraBody: umbrellaDraw(c, col) })); };
  const walkZ = (z0, sp) => z0 + lt * sp;
  wk(lady, -.9, walkZ(-8, .9), 0, 0, '#e8453c', 'smile');
  wk(kid, .1, walkZ(-6.6, .9), 0, .4, '#ffc23a', 'happy');
  wk(old, -.2, walkZ(-12, .8), 0, .9, '#3a3f4a', 'content');
  hero.set(1.6, 0, walkZ(-3.2, .6)); hero.draw({ face: t > T(7, 'nubes') ? 'happy' : 'smile', facing: -1, armL: [165, 8], blink: E.blinkAt(t, 5), extraBody: umbrellaDraw(hero, '#2f8fe0') });
  const k = easeOut(0, C8 - C7, lt);
  E.cam(v3(lerp(5.5, 4.2, k), lerp(2.2, 1.7, k), lerp(4, 6.5, k)), v3(-.6, 1.6, lerp(-9, -5, k)), 42, 0);
  lens = { focus: lerp(12, 10, k), blur: 7 }; rainA = .8; slant = .12; fx = () => {};
});
// 9a — "no llueve así durante todo el año": sunny day, calendar
const tLa = T(8, 'la') - .1, C9 = CUT(9), tMon = T(8, 'monzón');
S(C8, tLa, 'V', 'sunny', (t, lt) => {
  only(hero); hideProps({ sign: false });
  hero.set(0, 0, 0); hero.draw({ face: 'happy', facing: 1, armL: [150, 20], armR: [-150, -20], bob: Math.abs(Math.sin(t * 6)) * .4, blink: E.blinkAt(t, 1) });
  const k = easeOut(0, tLa - C8, lt);
  E.cam(v3(-.4, 1.4, lerp(6.6, 5.8, k)), v3(.2, 1.7, -1), 42, 0);
  lens = { focus: 6.2, blur: 10 }; rainA = 0;
  fx = (t) => { calendar(t, ss(SEG(8) + .2, SEG(8) + .5, t), 0); sunCard(W / 2 + 280, 820, 90, ss(C8, C8 + .4, t)); };
});
// 9b — "la mayor parte ... durante la temporada del monzón": storm returns, Jun-Sep light up
S(tLa, C9, 'V', 'storm', (t, lt) => {
  only(hero); hideProps({ sign: false });
  const open = backOut(tLa + .15, tLa + .5, t);
  hero.set(0, 0, 0); hero.draw({ face: t < tLa + .5 ? 'shock' : 'grin', facing: 1, armL: [165, 8], armR: [-20, -30], blink: E.blinkAt(t, 2), extraBody: umbrellaDraw(hero, '#2f8fe0', open) });
  const k = easeOut(0, C9 - tLa, lt);
  E.cam(v3(.3, 1.6, lerp(6.4, 5.4, k)), v3(.2, 1.8, -1), 42, 3 + shake(t, tLa, .8, .6));
  lens = { focus: 5.8, blur: 10 }; rainA = lerp(.2, 1.6, ss(tLa, tLa + .5, t)); slant = .25;
  fx = (t) => { E.flash(thunderAt(t, tLa) + thunderAt(t, tMon)); calendar(t, 1, ss(T(8, 'temporada') - .3, tMon + .2, t)); };
});
// 10 — "¿Podrías vivir en un lugar donde la lluvia forma parte de casi todos tus días?"
S(C9, END, 'V', 'rain', (t, lt) => {
  only(hero, lady, kid); hideProps(); drift(t);
  hero.set(0, 0, 0); hero.draw({ face: t > T(9, 'casi') ? 'happy' : 'smile', facing: 1, look: 1, armL: [165, 8], armR: [70, 60], blink: E.blinkAt(t, 4), extraBody: umbrellaDraw(hero, '#2f8fe0') });
  lady.set(-1.8, 0, -3.5); lady.draw({ face: 'content', facing: 1, armL: [165, 8], blink: E.blinkAt(t, 6), extraBody: umbrellaDraw(lady, '#e8453c') });
  kid.set(1.6, 0, -3); kid.draw({ face: 'happy', facing: -1, armL: [165, 8], blink: E.blinkAt(t, 7), extraBody: umbrellaDraw(kid, '#ffc23a') });
  const k = easeOut(0, 2.5, lt);
  E.cam(v3(0, lerp(1.6, 1.85, k), lerp(7, 3.9, k)), v3(0, lerp(1.6, 1.95, k), -1), 42, 0);
  lens = { focus: lerp(7, 3.9, k), blur: 11 }; rainA = .9; slant = .15; fx = () => {};
});

E.run({
  duration: END, sets: { V, O }, shots, words: WD,
  render: (t, shot) => {
    E.aimSun(v3(0, 0, -4), shot.set === 'O' ? 90 : 30); L.tint(shot.env.tint);
    L.render(lens);
  },
  overlay: (t) => { rain2D(t, rainA, slant); fx(t); },
  caption: (t) => L.drawWord(WD, t, 1215),
});
