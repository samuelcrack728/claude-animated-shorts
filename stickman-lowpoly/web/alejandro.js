// ALEJANDRO MAGNO EN GAUGAMELA (331 a.C.) — cartoon 3D, look y cámara RicksClips medidos (2026-12-12):
// planos de ~1,4 s, cámara que nunca para con lomas que entran y salen suave, grado L.RICKS.
// Llanura aplanada, ejército persa 5x mayor, carros con cuchillas, campamento de noche ("yo no robo victorias"),
// el giro a la derecha, los carros que pasan por los pasillos, la línea persa que se rompe, la cuña hacia Darío, la huida.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import { Toon, INK, CARD_LAYER } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine(L.RICKS);
const { T, CUT, SEG, END, WD } = await K.timing('alejandro');

// ================= FIELD (llanura de Gaugamela) =================
const FD = new THREE.Group();
{ const g = L.terrain(900, 90, '#cdb07a', 0, 'sand'); FD.add(g);
  // flattened strip for the chariots (lighter, raked)
  const strip = L.pbox(26, .04, 220, '#e2c894', 'grain'); strip.position.set(10, .02, 0); strip.receiveShadow = true; FD.add(strip);
  E.srand(5);
  for (let i = 0; i < 40; i++) { const s = E.rr(.3, .9), m = L.pmesh(new THREE.DodecahedronGeometry(s, 0), L.paint('#9a8460', 'rockStrata')); m.position.set(E.rr(-60, 60), s * .3, E.rr(-80, 80)); FD.add(m); }
}
// ---------- card helpers (shared textures: one drawing, many sprites) ----------
const cardFrom = (toon, n) => { const out = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(toon.sprite.material); s.layers.set(CARD_LAYER); s.center.copy(toon.sprite.center); s.scale.copy(toon.sprite.scale); s.renderOrder = 5; out.push(s); } return out; };
const spear = (len, ang, col = '#8a6a3a') => (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y); g.rotate(ang * Math.PI / 180); g.lineCap = 'round'; g.lineWidth = 12; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, len * .25); g.lineTo(0, -len); g.stroke(); g.lineWidth = 7; g.strokeStyle = col; g.stroke(); g.fillStyle = '#d8d8e0'; g.beginPath(); g.moveTo(-9, -len); g.lineTo(0, -len - 38); g.lineTo(9, -len); g.closePath(); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.restore(); };
const shield = (col, rim) => (g, J) => { const x = J.arms[0][2][0] + 10, y = (J.tTop + J.tBot) / 2 + 20; g.beginPath(); g.arc(x, y, 72, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 14; g.strokeStyle = rim; g.stroke(); g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.arc(x, y, 79, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, 20, 0, 7); g.fillStyle = rim; g.fill(); g.stroke(); };
const both = (...fs) => (g, J) => fs.forEach(f => f(g, J));
// Macedonian phalangite (red tunic, bronze helmet, long sarissa) and Persian infantry (purple, gold cap, wicker shield)
const MAC = new Toon({ shirt: '#c0362c', pants: '#6a3a22', hat: 'galea', hatColor: '#c99a3a', hair: { color: '#4a2a14', style: 'short' }, seed: 51 });
MAC.draw({ face: 'determined', facing: 1, armR: [150, 20], armL: [40, -60], extra: both(spear(560, 70), shield('#c99a3a', '#8a2a20')) });
const MAC2 = new Toon({ shirt: '#a82e26', pants: '#5a321e', hat: 'galea', hatColor: '#b88a32', hair: { color: '#2a1a10', style: 'short' }, seed: 57 });
MAC2.draw({ face: 'stern', facing: 1, armR: [150, 20], armL: [40, -60], extra: both(spear(560, 75), shield('#b88a32', '#3a3a6a')) });
const PER = new Toon({ shirt: '#6a3aa8', pants: '#e0b84a', hat: 'cap', hatColor: '#e0b84a', hair: { color: '#1a1010', style: 'short' }, beard: '#1a1010', seed: 61 });
PER.draw({ face: 'neutral', facing: -1, armR: [160, 10], armL: [30, -50], extra: both(spear(300, 20, '#6a4a2a'), shield('#c8a46a', '#7a4a9a')) });
const PER2 = new Toon({ shirt: '#3a5aa8', pants: '#d8a43a', hat: 'cap', hatColor: '#d84a3a', hair: { color: '#1a1010', style: 'short' }, beard: '#2a1a10', seed: 67 });
PER2.draw({ face: 'stern', facing: -1, armR: [160, 10], armL: [30, -50], extra: both(spear(300, 15, '#6a4a2a'), shield('#b8945a', '#3a5aa8')) });
const PERS = [PER, PER2], MACS = [MAC, MAC2];
// armies: grid of sprites, with a per-sprite base position; .place(fn) moves them
function army(toons, rows, cols, dx, dz, n0 = 0) {
  const sp = [], G = new THREE.Group(); FD.add(G);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const t = toons[(r * 7 + c * 3 + n0) % toons.length]; const s = cardFrom(t, 1)[0]; s.userData = { r, c, ph: ((r * 13 + c * 7) % 17) / 17 }; G.add(s); sp.push(s); }
  return { G, sp, place(f) { for (const s of sp) { const p = f(s.userData.r, s.userData.c, s.userData); s.position.set(p[0], p[1] ?? 0, p[2]); s.visible = p[3] !== false; } } };
}
const MACA = army(MACS, 6, 30, 1.1, 1.4);
const PERA = army(PERS, 12, 75, 1.1, 1.4, 3);
// formation state (k: 0..1 timings)
const macPos = (shiftZ = 0, march = 0) => MACA.place((r, c, u) => [-10 - r * 1.15 + march, 0, -21 + c * 1.45 + shiftZ + (r % 2) * .7]);
const perPos = (stretch = 0, gap = 0, t = 0, flee = 0) => PERA.place((r, c, u) => {
  let z = -55 + c * 1.5 + (r % 2) * .75; // follows to the right (+z), the left end stays: the centre gets torn open
  z += stretch * clamp((z + 55) / 110) * 30;
  const nearGap = Math.abs(z - (-6 + stretch * 14)) < gap * 7;
  let x = 8 + r * 1.15; if (nearGap) x += gap * 40; // the centre empties
  x += flee * (16 + u.ph * 30); z += flee * (u.ph - .5) * 20;
  return [x, Math.abs(Math.sin(t * 7 + u.ph * 9)) * .04 * (1 + flee * 4), z, !(nearGap && gap > .6)];
});
// ---------- horse card (drawn per frame; shared by the whole cavalry) ----------
function horseCard(coat = '#7a4a2a', mane = '#2a1a10', o = {}) {
  const c = document.createElement('canvas'); c.width = 900; c.height = 700; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, toneMapped: false });
  const ink = (path, fill, lw = 10) => { path(); g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); };
  const leg = (x, y, a1, a2, col) => { const l1 = 120, l2 = 125, A = a1 * Math.PI / 180, B = (a1 + a2) * Math.PI / 180; const j = [x + Math.sin(A) * l1, y + Math.cos(A) * l1], e = [j[0] + Math.sin(B) * l2, j[1] + Math.cos(B) * l2];
    g.lineCap = 'round'; g.lineWidth = 34; g.strokeStyle = INK; g.beginPath(); g.moveTo(x, y); g.lineTo(...j); g.lineTo(...e); g.stroke(); g.lineWidth = 22; g.strokeStyle = col; g.stroke(); g.fillStyle = INK; g.fillRect(e[0] - 18, e[1] - 6, 36, 20); };
  const draw = (ph, gallop = 1) => { g.clearRect(0, 0, 900, 700); const s = Math.sin(ph * Math.PI * 2), c2 = Math.cos(ph * Math.PI * 2), by = 330 - Math.abs(s) * 18 * gallop;
    const dark = '#000'; const coatD = o.dark || '#5a3418';
    leg(560, by + 40, (30 * s - 5) * gallop, (-40 - 30 * c2) * gallop, coatD); leg(300, by + 50, (-30 * s + 10) * gallop, (30 + 25 * c2) * gallop, coatD);
    if (o.under) o.under(g, by);
    ink(() => { g.beginPath(); g.ellipse(430, by, 210, 92, -.04 * s * gallop, 0, 7); }, coat, 12); // barrel
    ink(() => { g.beginPath(); g.moveTo(560, by - 50); g.quadraticCurveTo(640, by - 150, 660, by - 230); g.lineTo(740, by - 210); g.quadraticCurveTo(700, by - 120, 640, by + 20); g.closePath(); }, coat, 12); // neck
    ink(() => { g.beginPath(); g.ellipse(735, by - 200, 82, 44, .45, 0, 7); }, coat, 11); // head
    ink(() => { g.beginPath(); g.moveTo(660, by - 250); g.quadraticCurveTo(600, by - 150, 555, by - 70); g.lineTo(585, by - 60); g.quadraticCurveTo(630, by - 150, 690, by - 240); g.closePath(); }, mane, 8);
    ink(() => { g.beginPath(); g.moveTo(230, by - 30); g.quadraticCurveTo(140 - 20 * s, by + 20, 150 - 30 * c2, by + 170); g.lineTo(190, by + 160); g.quadraticCurveTo(190, by + 40, 245, by + 10); g.closePath(); }, mane, 8); // tail
    g.fillStyle = INK; g.beginPath(); g.arc(748, by - 222, 9, 0, 7); g.fill(); // eye
    leg(590, by + 40, (-25 * s + 5) * gallop, (-30 + 30 * c2) * gallop, coat); leg(270, by + 50, (25 * s - 10) * gallop, (25 - 25 * c2) * gallop, coat);
    if (o.over) o.over(g, by, ph);
    tex.needsUpdate = true; };
  draw(0, 0);
  const make = (h = 2.0) => { const sp = new THREE.Sprite(mat); sp.layers.set(CARD_LAYER); sp.center.set(.5, .05); sp.scale.set(h * 900 / 560, h * 700 / 560, 1); sp.renderOrder = 4; return sp; };
  return { draw, make, mat };
}
const HORSE = horseCard('#7a4a2a', '#2a1a10');
const BUCEF = horseCard('#1e1a1e', '#0a0608', { dark: '#100c10' }); // Bucéfalo
const CAV = new Toon({ shirt: '#c0362c', pants: '#c99a3a', hat: 'galea', hatColor: '#c99a3a', seed: 71 });
CAV.draw({ face: 'determined', facing: 1, legL: [-60, 70], legR: [-55, 60], armR: [110, 30], armL: [60, -40], extra: spear(380, 95) });
// cavalry wedge sprites: horse + rider (rider shares one static drawing)
const WEDGE = []; const WG = new THREE.Group(); FD.add(WG);
for (let i = 0; i < 28; i++) { const h = HORSE.make(2.1), r = cardFrom(CAV, 1)[0]; WG.add(h, r); WEDGE.push({ h, r, row: Math.floor((Math.sqrt(8 * i + 1) - 1) / 2) }); }
WEDGE.forEach((w, i) => { const row = w.row, first = row * (row + 1) / 2; w.col = i - first - row / 2; });
const placeWedge = (x, z, t, vis = true, spread = 1) => WEDGE.forEach((w, i) => { const px = x - w.row * 2.6, pz = z + w.col * 2.2 * spread, b = Math.abs(Math.sin(t * 9 + i)) * .12; w.h.position.set(px, b, pz); w.r.position.set(px - .1, 1.05 + b, pz + .05); w.h.visible = w.r.visible = vis; });
// scythed chariot card (horse + car + bladed wheel + driver)
const DRV = new Toon({ shirt: '#6a3aa8', pants: '#e0b84a', hat: 'cap', hatColor: '#e0b84a', beard: '#1a1010', seed: 77, h: 1.5 });
DRV.draw({ face: 'evil', facing: -1, armR: [100, 30], armL: [90, 20] });
const chariotOver = (g, by, ph) => { // car behind the horse (drawn mirrored: horse faces right in canvas)
  const cx = 160, cy = by + 30, R = 92, a = ph * Math.PI * 2 * 3;
  g.save(); g.lineJoin = 'round';
  g.fillStyle = '#8a5a2a'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(40, by - 90); g.lineTo(260, by - 90); g.lineTo(240, by + 20); g.lineTo(60, by + 20); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#e0b84a'; g.fillRect(50, by - 80, 200, 16);
  g.lineWidth = 8; g.beginPath(); g.moveTo(250, by - 20); g.lineTo(420, by + 10); g.stroke();
  g.translate(cx, cy + 20); g.rotate(a);
  for (let i = 0; i < 2; i++) { g.save(); g.rotate(i * Math.PI); g.fillStyle = '#d8dce4'; g.beginPath(); g.moveTo(R - 10, -10); g.lineTo(R + 120, -26); g.lineTo(R + 140, 0); g.lineTo(R - 10, 12); g.closePath(); g.fill(); g.lineWidth = 6; g.stroke(); g.restore(); }
  g.beginPath(); g.arc(0, 0, R, 0, 7); g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); g.lineWidth = 9; g.strokeStyle = '#6a4220'; g.stroke();
  for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(i * 1.047) * R, Math.sin(i * 1.047) * R); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); }
  g.restore(); };
const CHAR = horseCard('#d8cbb8', '#6a5a4a', { dark: '#a8987e', over: chariotOver });
const CHS = []; const CG = new THREE.Group(); FD.add(CG);
for (let i = 0; i < 6; i++) { const s = CHAR.make(2.4); const d = cardFrom(DRV, 1)[0]; CG.add(s, d); CHS.push({ s, d }); }
const placeChariots = (x0, t, vis = true, drop = 0) => CHS.forEach((c, i) => { const x = x0 + (i % 2) * 6, z = -14 + i * 6.5, b = Math.abs(Math.sin(t * 8 + i)) * .1;
  c.s.position.set(x, b, z); c.s.material.rotation = 0; c.d.position.set(x + 1.6, .9 + b - drop * .9, z); c.d.material.rotation = drop * 1.3; c.s.visible = c.d.visible = vis; });
// flip helper: horse canvases face right; sprites mirror with negative x scale
const face = (sp, dir) => { sp.scale.x = Math.abs(sp.scale.x) * dir; };
// javelins (thin boxes)
const JAV = []; for (let i = 0; i < 10; i++) { const m = L.pbox(.04, .04, 2.2, '#6a4a2a', 'wood'); m.castShadow = false; FD.add(m); JAV.push(m); }
const flyJav = (t, t0, x0, x1, vis) => JAV.forEach((m, i) => { const k = clamp((t - t0 - i * .05) / .6); const z = -14 + (i % 6) * 6.5 + (i > 5 ? 3 : 0);
  m.visible = vis && k > 0 && k < 1; m.position.set(lerp(x0, x1, k), 1.6 + Math.sin(k * Math.PI) * 2.4, z); m.rotation.set(0, Math.PI / 2, -Math.cos(k * Math.PI) * .6); });
// dust
const dustTex = TK.canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(235,215,170,.85)'); gr.addColorStop(1, 'rgba(235,215,170,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }).t;
const DUST = []; for (let i = 0; i < 60; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex, transparent: true, depthWrite: false, opacity: 0, fog: false })); s.renderOrder = 6; s.layers.set(CARD_LAYER); FD.add(s); DUST.push(s); } // card layer: no ink outlines around the quads
const dust = (t, cx, cz, a, spread = 8, h = 1) => DUST.forEach((s, i) => { const ph = (t * .6 + i * .137) % 1; s.position.set(cx - ph * 6 + Math.sin(i * 3.1) * spread * .3, .5 + ph * 2 * h, cz + Math.sin(i * 7.7) * spread); const sc = (1.5 + ph * 4) * h; s.scale.set(sc, sc, 1); s.material.opacity = a * .55 * Math.sin(ph * Math.PI); s.visible = a > 0; });
// Persian royal standard + Darío's golden chariot (centre of his line)
const DAR = new Toon({ shirt: '#5a2a8a', pants: '#e0b84a', hat: 'kidaris', hatColor: '#e8c04a', crest: '#5a2a8a', hair: { color: '#120a0a', style: 'short' }, beard: '#120a0a', seed: 81, h: 1.85 });
const DCH = horseCard('#f2ece0', '#c8a040', { dark: '#d8cbb0', over: (g, by, ph) => { chariotOver(g, by, ph); g.fillStyle = '#e8c04a'; g.fillRect(40, by - 96, 220, 22); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(40, by - 96, 220, 22); } });
const dch = DCH.make(2.7); FD.add(dch);
const std = new THREE.Group(); { const p = L.pmesh(new THREE.CylinderGeometry(.06, .06, 6, 8), L.paint('#6a4a2a', 'wood')); p.position.y = 3; std.add(p);
  const fl = TK.canvasTex(256, 256, (g) => { g.fillStyle = '#7a2a9a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#e8c04a'; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 40 : 100, a = i * Math.PI / 8; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.closePath(); g.fill(); g.lineWidth = 10; g.strokeStyle = '#1c1519'; g.strokeRect(5, 5, 246, 246); });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: fl.t, side: THREE.DoubleSide, toneMapped: false })); f.position.set(.85, 5.2, 0); f.rotation.y = Math.PI / 2; std.add(f); }
FD.add(std);
// heroes
const ALE = new Toon({ shirt: '#d8382c', pants: '#e8c04a', hat: 'galea', hatColor: '#e0b040', hair: { color: '#e0b060', style: 'side' }, seed: 91, h: 1.8 });
const PAR = new Toon({ shirt: '#8a2a24', pants: '#c99a3a', hat: 'galea', hatColor: '#9a8a7a', hair: { color: '#d8d8d8', style: 'short' }, beard: '#e8e8e8', seed: 93, h: 1.78 });
const aleHorse = BUCEF.make(2.2); FD.add(aleHorse);
const heroes = [ALE, PAR, DAR];
heroes.forEach(h => FD.add(h.group));
const hideAll = () => { heroes.forEach(h => h.group.visible = false); aleHorse.visible = false; dch.visible = false; std.visible = false; placeWedge(0, 0, 0, false); placeChariots(0, 0, false); JAV.forEach(m => m.visible = false); dust(0, 0, 0, 0); MACA.G.visible = PERA.G.visible = true; };

// ================= CAMP (noche antes) =================
const CP = new THREE.Group();
{ CP.add(L.terrain(300, 40, '#6a5a3e', 0, 'grain'));
  const tent = (x, z, s = 1, col = '#e8dcc0') => { const m = L.pmesh(new THREE.ConeGeometry(2.2 * s, 2.8 * s, 6), L.paint(col, 'plaster')); m.position.set(x, 1.4 * s, z); CP.add(m);
    const door = L.pmesh(new THREE.PlaneGeometry(.9 * s, 1.4 * s), L.paint('#3a2a1a', 'plaster')); door.position.set(x, .7 * s, z + 1.55 * s); door.rotation.x = -.5; CP.add(door); };
  tent(0, -4, 1.4, '#e8d0a8'); tent(-6, -9); tent(6, -10, 1.1); tent(-12, -6, .9); tent(11, -4, .9); tent(-3, -16); tent(5, -18, 1.2);
  E.srand(9); for (let i = 0; i < 30; i++) tent(E.rr(-60, 60), E.rr(-80, -25), E.rr(.7, 1.1), i % 2 ? '#d8c8a0' : '#c8b890');
}
const TORCH = []; for (const [x, z] of [[-2.6, -.8], [2.8, -1.2], [-8, -4], [7.5, -5]]) { const g = new THREE.Group(); const p = L.pmesh(new THREE.CylinderGeometry(.05, .07, 2, 8), L.paint('#4a3020', 'wood')); p.position.y = 1; g.add(p);
  const fl = new THREE.Mesh(new THREE.ConeGeometry(.16, .5, 10), new THREE.MeshBasicMaterial({ color: '#ffb030', toneMapped: false })); fl.position.y = 2.2; g.add(fl);
  const li = new THREE.PointLight('#ff9a40', 9, 12, 1.5); li.position.y = 2.4; g.add(li); g.position.set(x, 0, z); CP.add(g); TORCH.push({ fl, li }); }
const fire = new THREE.PointLight('#ff8a30', 14, 16, 1.4); fire.position.set(0, 1, -.2); CP.add(fire);
{ const pit = L.pmesh(new THREE.TorusGeometry(.6, .16, 8, 16), L.paint('#5a5048', 'rockStrata')); pit.rotation.x = -Math.PI / 2; pit.position.set(0, .1, -.2); CP.add(pit); }
const flames = new THREE.Mesh(new THREE.ConeGeometry(.3, .8, 12), new THREE.MeshBasicMaterial({ color: '#ff9a2a', toneMapped: false })); flames.position.set(0, .4, -.2); CP.add(flames);
const campHeroes = [new Toon(ALE.o), new Toon(PAR.o)]; campHeroes.forEach(h => CP.add(h.group));
const flick = (t) => { TORCH.forEach((o, i) => { const k = .85 + .15 * Math.sin(t * 19 + i * 3) + .08 * Math.sin(t * 31 + i); o.li.intensity = 9 * k; o.fl.scale.set(1, k, 1); }); fire.intensity = 14 * (.85 + .15 * Math.sin(t * 23)); flames.scale.set(1, .85 + .25 * Math.sin(t * 17), 1); };

// ================= ENVS =================
const ENV = {
  dawn: { ...K.ENV.day, skyTop: '#4a7ad0', skyBot: '#ffd8a0', fog: ['#f0d0a0', 70, 360], hemiSky: '#ffe0c0', hemiGround: '#a07848', hemiI: 1.15, sunI: 2.6, sunColor: '#ffd8a0', sunDir: [-.7, .55, .6], exposure: 1.12, tint: '#fff0e0' },
  day: { ...K.ENV.day, skyTop: '#3a80d8', skyBot: '#f8e0b0', fog: ['#f0dcb0', 80, 420], hemiSky: '#e0ecff', hemiGround: '#a88050', hemiI: 1.2, sunI: 2.7, sunColor: '#fff0d0', sunDir: [-.5, 1, .6], exposure: 1.12, tint: '#fff4e4' },
  night: { ...K.ENV.night, hemiI: .5, sunI: .35, exposure: 1.1, tint: '#ffd8b8' },
  map: { ...K.ENV.day, exposure: .9, tint: '#e0d0b0' },
};
const shots = []; const S = (a, b, env, set, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; update(t, lt); }, hard: !!o.hard });
let lens = {}, fx = () => {};

// ----- 2D map (parchment) -----
const mapCol = { mac: '#c0362c', per: '#6a3aa8', ink: '#3a2614' };
function parchMap(t, k, st) { // st: {mac:[x,y], macShift, per stretch, gap, wedge (0..1), arrow}
  const a = clamp(k); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  const x0 = 70, y0 = 330, w = W - 140, h = 980;
  ctx.fillStyle = '#ecd8a8'; ctx.fillRect(x0, y0, w, h); ctx.lineWidth = 14; ctx.strokeStyle = '#7a5a30'; ctx.strokeRect(x0, y0, w, h);
  ctx.globalAlpha = a * .25; for (let i = 0; i < 9; i++) { ctx.fillStyle = '#b89858'; ctx.beginPath(); ctx.arc(x0 + ((i * 271) % w), y0 + ((i * 397) % h), 30 + i * 9, 0, 7); ctx.fill(); } ctx.globalAlpha = a;
  // Persian line (top), many small purple blocks; stretched toward the right, broken in the centre
  const py = y0 + 250, n = 18;
  for (let i = 0; i < n; i++) { let x = x0 + 60 + i * (w - 120) / n; x += (st.stretch || 0) * (i / n) * 160; if (x > x0 + w - 80) x = x0 + w - 80 - (n - i) * 6; const inGap = st.gap && i >= 7 && i <= 9; const dy = inGap ? -st.gap * 60 : 0;
    ctx.globalAlpha = a * (inGap ? 1 - st.gap * .6 : 1); ctx.fillStyle = mapCol.per; ctx.fillRect(x, py + dy, (w - 120) / n - 8, 70); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(x, py + dy, (w - 120) / n - 8, 70); }
  ctx.globalAlpha = a;
  // Darío (crown)
  const dx = x0 + w * .5 + (st.stretch || 0) * 40, dy = py - 90 - (st.flee || 0) * 200;
  ctx.fillStyle = '#e8c04a'; ctx.beginPath(); ctx.moveTo(dx - 40, dy + 30); ctx.lineTo(dx - 40, dy - 10); ctx.lineTo(dx - 20, dy + 8); ctx.lineTo(dx, dy - 22); ctx.lineTo(dx + 20, dy + 8); ctx.lineTo(dx + 40, dy - 10); ctx.lineTo(dx + 40, dy + 30); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  // Macedonian line (bottom), fewer red blocks, sliding right
  const my = y0 + h - 300, m = 8;
  for (let i = 0; i < m; i++) { const x = x0 + 180 + i * 70 + (st.shift || 0) * 220; ctx.fillStyle = mapCol.mac; ctx.fillRect(x, my, 58, 70); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(x, my, 58, 70); }
  // arrows
  const arrow = (x1, y1, x2, y2, k, col) => { if (k <= 0) return; const xe = lerp(x1, x2, k), ye = lerp(y1, y2, k); ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(xe, ye); ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = col; ctx.stroke();
    const ang = Math.atan2(ye - y1, xe - x1); ctx.save(); ctx.translate(xe, ye); ctx.rotate(ang); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(40, 0); ctx.lineTo(-20, -34); ctx.lineTo(-20, 34); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); };
  if (st.right) arrow(x0 + 300, my + 120, x0 + 300 + 320, my + 120, st.right, mapCol.mac);
  if (st.follow) arrow(x0 + 300, py - 40, x0 + 300 + 320, py - 40, st.follow, mapCol.per);
  if (st.wedge) { const wx = x0 + w * .5 - 20, k2 = st.wedge; arrow(wx, my - 20, wx + 10, lerp(my - 20, py - 60, 1), k2, '#ffd23f'); }
  ctx.restore();
}

// ===================== SHOTS =====================
// 0 — "Alejandro Magno tenía 25 años…" hero intro on Bucéfalo, then the huge army
const s0 = SEG(0), tVein = T(0, 'veinticinco'), tPel = T(0, 'pelear'), tEj = T(0, 'ejército');
S(0, tVein - .1, 'dawn', 'FD', (t, lt) => { hideAll(); macPos(); perPos(); ALE.group.visible = true; aleHorse.visible = true; BUCEF.draw(t * .3, .15); face(aleHorse, 1);
  aleHorse.position.set(-6, 0, 6); ALE.set(-6.1, 1.05, 6.05); ALE.draw({ face: 'determined', facing: 1, legL: [-60, 70], legR: [-55, 60], armR: [150, 10], armL: [60, -40], look: [.6, 0], t });
  E.cam(v3(-3.8, 1.8, 10.5), v3(-6, 2.2, 6), 40); lens = { focus: 5, blur: 6 }; fx = (t) => F.pill('ALEJANDRO MAGNO', W / 2, 360, 70, '#d8382c', .25, t); });
S(tVein - .1, tPel - .1, 'dawn', 'FD', (t, lt) => { hideAll(); macPos(); perPos(); ALE.group.visible = true; aleHorse.visible = true; BUCEF.draw(t * .3, .15); face(aleHorse, 1);
  aleHorse.position.set(-6, 0, 6); ALE.set(-6.1, 1.05, 6.05); ALE.draw({ face: 'cool', facing: 1, legL: [-60, 70], legR: [-55, 60], armR: [150, 10], armL: [60, -40], t });
  E.cam(v3(-4.6, 2.9, 8.2), v3(-6, 2.9, 6), 30); lens = { focus: 2.5, blur: 8 }; fx = (t) => F.pill('25 AÑOS', W / 2 + 160, 520, 96, '#ffd23f', tVein, t, INK, -.06); });
S(tPel - .1, CUT(1), 'dawn', 'FD', (t, lt) => { hideAll(); macPos(); perPos(0, 0, t);
  E.cam(v3(-14, 9, 30), v3(14, 1, -5), 44); lens = { focus: 30, blur: 2 }; fx = (t) => F.pill('EL EJÉRCITO MÁS GRANDE', W / 2, 380, 62, '#6a3aa8', tEj, t); });
// 1 — "331 a.C., en Gaugamela" aerial over the plain
const tGau = T(1, 'gaugamela');
S(CUT(1), tGau - .15, 'dawn', 'FD', (t, lt) => { hideAll(); macPos(); perPos();
  E.cam(v3(-40, 32, 46), v3(0, 0, 0), 46); lens = { focus: 60, blur: 1 }; fx = (t) => F.pill('331 a.C.', W / 2, 420, 110, '#ffd23f', SEG(1) + .1, t, INK, -.04); });
S(tGau - .15, CUT(2), 'dawn', 'FD', (t, lt) => { hideAll(); macPos(); perPos(); std.visible = true; std.position.set(14, 0, -6);
  E.cam(v3(2, 2.2, 22), v3(4, 2, 0), 50); lens = { focus: 22, blur: 2 }; fx = (t) => F.pill('GAUGAMELA', W / 2, 420, 104, '#c0362c', tGau, t); });
// 2 — "Del otro lado, el rey persa Darío."
const tRey = T(2, 'rey');
S(CUT(2), tRey - .1, 'day', 'FD', (t, lt) => { hideAll(); macPos(); perPos(0, 0, t);
  E.cam(v3(-2, 1.7, 8), v3(9, 1.6, 4), 36); lens = { focus: 11, blur: 5 }; });
S(tRey - .1, CUT(3), 'day', 'FD', (t, lt) => { hideAll(); macPos(); perPos(0, 0, t); DAR.group.visible = true; dch.visible = true; DCH.draw(0, 0); face(dch, -1); std.visible = true; std.position.set(24, 0, -8.5);
  dch.position.set(24, 0, -6); DAR.set(22.8, .95, -6); DAR.draw({ face: 'smug', facing: -1, armR: [140, 20], armL: [30, -30], t });
  E.cam(v3(20.4, 2.4, -2.4), v3(23, 2.5, -6), 34); lens = { focus: 4.5, blur: 9 }; fx = (t) => F.pill('DARÍO III', W / 2, 400, 92, '#6a3aa8', tRey + .1, t); });
// 3 — "hasta cinco veces más soldados"
const tCin = T(3, 'cinco');
S(CUT(3), tCin - .1, 'day', 'FD', (t, lt) => { hideAll(); macPos(); perPos(0, 0, t);
  E.cam(v3(4, 16, 40), v3(4, 0, 0), 42); lens = { focus: 40, blur: 1 }; });
S(tCin - .1, CUT(4), 'day', 'FD', (t, lt) => { hideAll(); macPos(); perPos(0, 0, t);
  E.cam(v3(60, 10, 0), v3(0, 1, 0), 40); lens = { focus: 50, blur: 1 };
  fx = (t) => { F.pill('x5', W / 2, 520, 220, '#ffd23f', tCin, t, INK, -.08); }; });
// 4 — flattened ground + scythed chariots
const tApl = T(4, 'aplanar'), tCar = T(4, 'carros'), tCuc = T(4, 'cuchillas');
S(CUT(4), tApl - .05, 'day', 'FD', (t, lt) => { hideAll(); MACA.G.visible = false; PERA.G.visible = false; DAR.group.visible = true; dch.visible = true; DCH.draw(0, 0); face(dch, -1); dch.position.set(24, 0, -6); DAR.set(22.8, .95, -6);
  DAR.draw({ face: 'evil', facing: -1, armR: [100, 40], armL: [-120, 20], t }); E.cam(v3(18.5, 1.8, -1.5), v3(22.8, 2.2, -6), 32); lens = { focus: 6, blur: 8 }; });
S(tApl - .05, tCar - .1, 'day', 'FD', (t, lt) => { hideAll(); MACA.G.visible = false; PERA.G.visible = false; dust(t, 10, 0, .7, 12, .6);
  E.cam(v3(10, 1.1, 18), v3(10, 0, -20), 40); lens = { focus: 15, blur: 2 }; fx = (t) => { F.pill('SUELO PLANO', W / 2, 420, 84, '#e0b84a', tApl, t, INK); }; });
S(tCar - .1, CUT(5), 'day', 'FD', (t, lt) => { hideAll(); MACA.G.visible = false; PERA.G.visible = false; CHAR.draw(t * 2.2, 1); CHS.forEach(c => face(c.s, -1)); placeChariots(16 - (t - tCar) * 3, t); dust(t, 18, 0, .5, 14);
  E.cam(v3(9, 1.3, -5), v3(14, 1.2, -12), 38); lens = { focus: 7, blur: 6 }; fx = (t) => F.pill('CUCHILLAS', W / 2, 400, 92, '#e8453c', tCuc, t); });
// 5–7 — night camp: Parmenio "ataquemos en la oscuridad" / "yo no robo victorias" / se fue a dormir
const tGen = T(5, 'general'), tAta = T(5, 'ataquemos'), tYo = T(6, 'yo'), tVic = T(6, 'victorias');
const camp = (t, talk) => { flick(t); const [a, p] = campHeroes; a.set(-1.1, 0, 2.2); p.set(1.2, 0, 2.0); a.group.visible = p.group.visible = true;
  a.draw({ face: talk === 'a' ? 'stern' : 'think', facing: 1, armR: [20, -10], armL: [-20, 10], look: [.4, 0], t, mouth: talk === 'a' ? 1 : 0 });
  p.draw({ face: talk === 'p' ? 'evil' : 'shock', facing: -1, armR: talk === 'p' ? [140, 20] : [20, -10], armL: [-20, 10], look: [-.4, 0], t }); };
S(CUT(5), tGen - .05, 'night', 'CP', (t, lt) => { camp(t, '');
  E.cam(v3(0, 6, 16), v3(0, 1.5, -2), 42); lens = { focus: 13, blur: 2 }; fx = (t) => F.pill('LA NOCHE ANTES', W / 2, 400, 80, '#2a3a6a', SEG(5), t); });
S(tGen - .05, tAta - .05, 'night', 'CP', (t, lt) => { camp(t, 'p');
  E.cam(v3(-.4, 1.9, 5.4), v3(1.2, 1.6, 2), 32); lens = { focus: 3.4, blur: 9 }; fx = (t) => F.pill('PARMENIÓN', W / 2, 400, 80, '#8a2a24', tGen, t); });
S(tAta - .05, CUT(6), 'night', 'CP', (t, lt) => { camp(t, 'p');
  E.cam(v3(2.6, 1.6, 4.8), v3(.6, 1.5, 2), 38); lens = { focus: 3.5, blur: 7 }; fx = (t) => F.pill('¡ATAQUEMOS DE NOCHE!', W / 2, 400, 66, '#2a2a4a', tAta, t); });
S(CUT(6), tYo - .05, 'night', 'CP', (t, lt) => { camp(t, '');
  E.cam(v3(1.8, 1.7, 5.6), v3(-1.1, 1.5, 2.2), 30); lens = { focus: 3.6, blur: 9 }; });
S(tYo - .05, CUT(7), 'night', 'CP', (t, lt) => { camp(t, 'a');
  E.cam(v3(.4, 1.6, 4.2), v3(-1.1, 1.6, 2.2), 26); lens = { focus: 2.2, blur: 10 }; fx = (t) => F.pill('YO NO ROBO VICTORIAS', W / 2, 420, 64, '#d8382c', tYo, t); });
S(CUT(7), CUT(8), 'night', 'CP', (t, lt) => { flick(t); const [a, p] = campHeroes; p.group.visible = false; a.group.visible = true;
  a.set(lerp(-1.1, -.1, easeOut(CUT(7), CUT(7) + 1.2, t)), 0, lerp(2.2, -2.2, easeOut(CUT(7), CUT(7) + 1.2, t))); a.draw(Object.assign(E.runPose(t, .7), { face: 'sleep', facing: 1, back: true, t }));
  E.cam(v3(-3, 1.8, 7), v3(0, 1.4, -2), 40); lens = { focus: 7, blur: 4 }; fx = (t) => F.pill('Zzz', W / 2 + 180, 560, 110, '#ffffff', T(7, 'dormir'), t, '#2a3a6a', .1); });
// 8 — dawn: "hizo algo rarísimo"
const tRar = T(8, 'rarísimo');
S(CUT(8), tRar - .1, 'dawn', 'FD', (t, lt) => { hideAll(); macPos(); perPos(0, 0, t);
  E.cam(v3(-30, 3, 10), v3(0, 3, -5), 42); lens = { focus: 30, blur: 1 }; fx = (t) => F.pill('AL AMANECER', W / 2, 400, 84, '#e8843a', SEG(8), t); });
S(tRar - .1, CUT(9), 'dawn', 'FD', (t, lt) => { hideAll(); macPos(); perPos(); ALE.group.visible = true; aleHorse.visible = true; BUCEF.draw(0, 0); face(aleHorse, 1); aleHorse.position.set(-6, 0, 6); ALE.set(-6.1, 1.05, 6.05);
  ALE.draw({ face: 'cheeky', facing: 1, legL: [-60, 70], legR: [-55, 60], armR: [150, 10], armL: [60, -40], t, sticker: 'sparkle', stickerK: 1 });
  E.cam(v3(-4.2, 2.6, 8.6), v3(-6, 2.8, 6), 30); lens = { focus: 3, blur: 9 }; });
// 9 — "En vez de atacar de frente, movió su ejército hacia la derecha" (map + field)
const tMov = T(9, 'movió'), tDer = T(9, 'derecha');
S(CUT(9), tMov - .05, 'map', 'FD', (t, lt) => { hideAll(); macPos(); perPos(); E.cam(v3(0, 40, 2), v3(0, 0, 0), 40); lens = { focus: 40, blur: 14 };
  fx = (t) => { parchMap(t, ss(CUT(9), CUT(9) + .25, t), {}); F.pill('DE FRENTE: NO', W / 2, 1420, 70, '#e8453c', T(9, 'frente'), t); }; });
S(tMov - .05, tDer + .3, 'map', 'FD', (t, lt) => { hideAll(); macPos(); perPos(); E.cam(v3(0, 40, 2), v3(0, 0, 0), 40); lens = { focus: 40, blur: 14 };
  fx = (t) => { const k = easeOut(tMov, tDer + .2, t); parchMap(t, 1, { shift: k, right: k }); F.pill('➜ A LA DERECHA', W / 2, 1420, 70, '#c0362c', tDer, t); }; });
S(tDer + .3, CUT(10), 'day', 'FD', (t, lt) => { hideAll(); const k = easeOut(tMov, CUT(10) + 3, t); macPos(k * 14, 0); perPos(0, 0, t); dust(t, -12, k * 14, .5, 14);
  E.cam(v3(-22, 4, 14 + k * 14), v3(-10, 1, k * 14), 40); lens = { focus: 15, blur: 2 }; });
// 10 — "Los persas lo siguieron para no quedar rodeados"
const tSig = T(10, 'siguieron'), tRod = T(10, 'rodeados');
S(CUT(10), tRod - .05, 'day', 'FD', (t, lt) => { hideAll(); macPos(14 + 6 * easeOut(CUT(10), CUT(11), t)); const k = easeOut(tSig - .2, CUT(11) + 1, t); perPos(k * .6, 0, t); dust(t, 12, 10 + k * 10, .5, 16);
  E.cam(v3(30, 7, 30), v3(10, 1, 6), 40); lens = { focus: 30, blur: 1 }; });
S(tRod - .05, CUT(11), 'map', 'FD', (t, lt) => { hideAll(); E.cam(v3(0, 40, 2), v3(0, 0, 0), 40); lens = { focus: 40, blur: 14 };
  fx = (t) => { parchMap(t, 1, { shift: 1, right: 1, stretch: easeOut(tRod - .1, CUT(11), t), follow: easeOut(tRod - .1, CUT(11), t) }); }; });
// 11 — "Darío soltó los carros con cuchillas"
const tSol = T(11, 'soltó');
S(CUT(11), tSol + .2, 'day', 'FD', (t, lt) => { hideAll(); MACA.G.visible = false; PERA.G.visible = false; DAR.group.visible = true; dch.visible = true; DCH.draw(0, 0); face(dch, -1); dch.position.set(24, 0, -2); DAR.set(22.8, .95, -2);
  DAR.draw({ face: 'furious', facing: -1, armR: [100, -20], armL: [-140, 10], t, sticker: 'vein' }); E.cam(v3(20.6, 1.6, 1.8), v3(23, 2.4, -2), 30); lens = { focus: 4.5, blur: 9 }; });
S(tSol + .2, CUT(12), 'day', 'FD', (t, lt) => { hideAll(); macPos(20); perPos(.6, 0, t); CHAR.draw(t * 2.6, 1); CHS.forEach(c => face(c.s, -1)); const x = 12 - (t - tSol) * 7; placeChariots(x, t); dust(t, x + 2, 2, .8, 16);
  E.cam(v3(x - 9, 1.2, 12), v3(x, 1.2, 2), 36); lens = { focus: 11, blur: 4 }; fx = (t) => E.speedLines(t, .25, 'left'); });
// 12 — lanes open, javelins knock the drivers down
const tAbr = T(12, 'abrieron'), tTum = T(12, 'tumbaron'), tJab = T(12, 'jabalinas');
S(CUT(12), tTum - .1, 'day', 'FD', (t, lt) => { hideAll(); PERA.G.visible = false; const open = easeOut(tAbr - .2, tAbr + .5, t);
  MACA.place((r, c) => { const z = -21 + c * 1.45 + (r % 2) * .7; const lane = Math.round((z + 14) / 6.5); const zc = -14 + lane * 6.5; const dz = z - zc; return [-10 - r * 1.15, 0, z + Math.sign(dz || 1) * open * clamp(1.6 - Math.abs(dz)) * 1.2]; });
  CHAR.draw(t * 2.6, 1); CHS.forEach(c => face(c.s, -1)); const x = 2 - (t - CUT(12)) * 6; placeChariots(x, t); dust(t, x, 2, .6, 16);
  E.cam(v3(-6, 6, 22), v3(-6, 0, 2), 42); lens = { focus: 21, blur: 1 }; fx = (t) => F.pill('¡ABRAN PASO!', W / 2, 400, 84, '#c0362c', tAbr, t); });
S(tTum - .1, CUT(13), 'day', 'FD', (t, lt) => { hideAll(); PERA.G.visible = false; macPos(); CHAR.draw(t * 2.6, 1); CHS.forEach(c => face(c.s, -1)); const x = -1 - (t - tTum) * 5; placeChariots(x, t, true, easeOut(tJab, tJab + .4, t)); flyJav(t, tTum - .1, -12, x + 1, true);
  E.cam(v3(x + 11, 2.4, 13), v3(x - 2, 1.3, 0), 38); lens = { focus: 15, blur: 4 }; fx = (t) => F.pill('JABALINAS', W / 2, 400, 90, '#e0b84a', tJab, t, INK); });
// 13 — "Y entonces pasó lo que Alejandro estaba esperando"
const tAle13 = T(13, 'alejandro');
S(CUT(13), tAle13 - .1, 'day', 'FD', (t, lt) => { hideAll(); macPos(20); perPos(.85, 0, t);
  E.cam(v3(40, 14, 6), v3(10, 0, 0), 44); lens = { focus: 30, blur: 1 }; });
S(tAle13 - .1, CUT(14), 'day', 'FD', (t, lt) => { hideAll(); MACA.G.visible = false; perPos(.85, 0, t); ALE.group.visible = true; aleHorse.visible = true; BUCEF.draw(t * .4, .2); face(aleHorse, 1); aleHorse.position.set(-6, 0, 18); ALE.set(-6.1, 1.05, 18.05);
  ALE.draw({ face: 'suspicious', facing: 1, legL: [-60, 70], legR: [-55, 60], armR: [150, 10], armL: [60, -40], look: [.7, 0], t }); E.cam(v3(-7.4, 2.5, 21.2), v3(-6.1, 2.5, 18), 30); lens = { focus: 3.2, blur: 10 }; });
// 14 — the Persian line stretches and breaks in the centre
const tEst = T(14, 'estirarse'), tRom = T(14, 'rompió'), tCen = T(14, 'centro');
S(CUT(14), tRom - .1, 'map', 'FD', (t, lt) => { hideAll(); E.cam(v3(0, 40, 2), v3(0, 0, 0), 40); lens = { focus: 40, blur: 14 };
  fx = (t) => { parchMap(t, 1, { shift: 1, stretch: 1 + easeOut(tEst, tRom, t) * .6 }); }; });
S(tRom - .1, CUT(15), 'map', 'FD', (t, lt) => { hideAll(); E.cam(v3(0, 40, 2), v3(0, 0, 0), 40); lens = { focus: 40, blur: 14 };
  fx = (t) => { parchMap(t, 1, { shift: 1, stretch: 1.6, gap: easeOut(tRom, tCen + .2, t) }); F.pill('¡SE ROMPIÓ!', W / 2, 1420, 80, '#e8453c', tRom, t); }; });
// 15 — "Un hueco." ground-level view through the gap
S(CUT(15), CUT(16), 'day', 'FD', (t, lt) => { hideAll(); macPos(20); perPos(.85, 1, t); DAR.group.visible = true; dch.visible = true; DCH.draw(0, 0); face(dch, -1); dch.position.set(34, 0, 6); DAR.set(32.8, .95, 6); DAR.draw({ face: 'neutral', facing: -1, t }); std.visible = true; std.position.set(35, 0, 3.5);
  E.cam(v3(-2, 1.6, 6), v3(30, 1.6, 6), 30); lens = { focus: 30, blur: 3 }; fx = (t) => F.pill('UN HUECO', W / 2, 420, 110, '#ffd23f', T(15, 'hueco'), t, INK); });
// 16 — cavalry wedge into the gap, straight at Darío
const tAga = T(16, 'agarró'), tCun = T(16, 'cuña'), tEnt = T(16, 'entró'), tDir = T(16, 'directo');
S(CUT(16), tCun - .1, 'day', 'FD', (t, lt) => { hideAll(); macPos(20); perPos(.85, 1, t); HORSE.draw(t * 1.8, .7); WEDGE.forEach(w => face(w.h, 1)); placeWedge(-8 + (t - CUT(16)) * 2, 6, t, true, 2.2 - 1.2 * easeOut(tAga, tCun, t));
  ALE.group.visible = true; aleHorse.visible = true; BUCEF.draw(t * 1.8, .7); face(aleHorse, 1); const ax = -6 + (t - CUT(16)) * 2; aleHorse.position.set(ax + 2.4, 0, 6); ALE.set(ax + 2.3, 1.05, 6.05);
  ALE.draw({ face: 'determined', facing: 1, legL: [-60, 70], legR: [-55, 60], armR: [175, 0], armL: [60, -40], t, extra: spear(380, 60) });
  E.cam(v3(ax - 6, 4, 16), v3(ax, 1.4, 6), 40); lens = { focus: 12, blur: 3 }; fx = (t) => F.pill('CABALLERÍA', W / 2, 400, 84, '#c0362c', tAga + .1, t); });
S(tCun - .1, tDir - .1, 'day', 'FD', (t, lt) => { hideAll(); macPos(20); perPos(.85, 1, t); HORSE.draw(t * 2.6, 1); WEDGE.forEach(w => face(w.h, 1)); const x = 2 + (t - tCun) * 9; placeWedge(x, 6, t); dust(t, x - 6, 6, .8, 8);
  E.cam(v3(x - 4, 14, 14), v3(x - 4, 0, 6), 42); lens = { focus: 16, blur: 2 }; fx = (t) => { F.pill('CUÑA', W / 2, 400, 110, '#ffd23f', tCun, t, INK); E.speedLines(t, .2, 'right'); }; });
S(tDir - .1, CUT(17), 'day', 'FD', (t, lt) => { hideAll(); macPos(20); perPos(.85, 1, t); HORSE.draw(t * 2.6, 1); WEDGE.forEach(w => face(w.h, 1)); const x = 18 + (t - tDir) * 9; placeWedge(x, 6, t); dust(t, x - 6, 6, .8, 8);
  ALE.group.visible = true; aleHorse.visible = true; BUCEF.draw(t * 2.6, 1); face(aleHorse, 1); aleHorse.position.set(x + 2.6, 0, 6); ALE.set(x + 2.5, 1.05, 6.05);
  ALE.draw({ face: 'furious', facing: 1, legL: [-60, 70], legR: [-55, 60], armR: [175, 0], armL: [60, -40], t, extra: spear(380, 75) });
  E.cam(v3(x + 9, 1.6, 9), v3(x + 2, 2, 6), 32); lens = { focus: 7, blur: 6 }; fx = (t) => E.speedLines(t, .35, 'radial'); });
// 17 — Darío sees it coming and turns around
const tVio = T(17, 'vio'), tMed = T(17, 'media');
S(CUT(17), tMed - .1, 'day', 'FD', (t, lt) => { hideAll(); perPos(.85, 1, t); DAR.group.visible = true; dch.visible = true; DCH.draw(0, 0); face(dch, -1); dch.position.set(34, 0, 6); DAR.set(32.8, .95, 6);
  DAR.draw({ face: 'terror', facing: -1, armR: [160, 20], armL: [-160, -20], t, sticker: 'sweat', stickerK: 1.3 }); E.cam(v3(30.2, 1.9, 9.4), v3(33, 2.4, 6), 28); lens = { focus: 4.3, blur: 10 }; });
S(tMed - .1, CUT(18), 'day', 'FD', (t, lt) => { hideAll(); perPos(.85, 1, t); DAR.group.visible = true; dch.visible = true; const k = easeOut(tMed - .1, CUT(18), t); DCH.draw(t * 2.2, k); face(dch, k > .3 ? 1 : -1);
  dch.position.set(34 + k * 4, 0, 6); DAR.set(32.8 + k * 6, .95, 6); DAR.draw({ face: 'scream', facing: k > .3 ? 1 : -1, armR: [160, 20], armL: [-160, -20], t }); dust(t, 36, 6, .6 * k, 6);
  E.cam(v3(28, 3, 12), v3(35, 1.6, 6), 36); lens = { focus: 9, blur: 5 }; });
// 18 — "El rey huyó." chariot racing away, tiny
S(CUT(18), CUT(19), 'day', 'FD', (t, lt) => { hideAll(); perPos(.85, 1, t); DAR.group.visible = true; dch.visible = true; DCH.draw(t * 2.6, 1); face(dch, 1); const x = 40 + (t - CUT(18)) * 10; dch.position.set(x, 0, 6); DAR.set(x - 1.2, .95, 6);
  DAR.draw({ face: 'scream', facing: 1, armR: [160, 20], armL: [-160, -20], t }); dust(t, x - 3, 6, .8, 5);
  E.cam(v3(x - 14, 3, 14), v3(x, 1.4, 6), 38); lens = { focus: 15, blur: 2 }; fx = (t) => F.pill('¡HUYÓ!', W / 2, 420, 120, '#6a3aa8', T(18, 'huyó'), t); });
// 19 — the army collapses
const tAba = T(19, 'abajo'), tEj19 = T(19, 'ejército');
S(CUT(19), tEj19 - .1, 'day', 'FD', (t, lt) => { hideAll(); macPos(20); perPos(.85, 0, t); E.cam(v3(16, 2, 18), v3(14, 2, 0), 40); lens = { focus: 16, blur: 2 }; });
S(tEj19 - .1, CUT(20), 'day', 'FD', (t, lt) => { hideAll(); macPos(20, easeIn(tEj19, CUT(20), t) * 10); perPos(.85, 0, t, easeIn(tEj19, CUT(20) + .5, t)); dust(t, 16, 0, .7, 30, 1.4);
  E.cam(v3(-20, 18, 40), v3(14, 0, 0), 46); lens = { focus: 40, blur: 1 }; fx = (t) => F.pill('SE VINO ABAJO', W / 2, 420, 80, '#e8453c', tAba, t); });
// 20 — "Con un solo movimiento, Alejandro se quedó con el Imperio persa."
const tAle20 = T(20, 'alejandro'), tImp = T(20, 'imperio');
S(CUT(20), tAle20 - .1, 'map', 'FD', (t, lt) => { hideAll(); E.cam(v3(0, 40, 2), v3(0, 0, 0), 40); lens = { focus: 40, blur: 14 };
  fx = (t) => { parchMap(t, 1, { shift: 1, stretch: 1.6, gap: 1, wedge: easeOut(CUT(20), tAle20 - .1, t), flee: easeIn(CUT(20) + .3, tAle20, t) }); F.pill('UN SOLO MOVIMIENTO', W / 2, 1420, 66, '#ffd23f', SEG(20) + .1, t, INK); }; });
S(tAle20 - .1, END, 'dawn', 'FD', (t, lt) => { hideAll(); MACA.G.visible = false; PERA.G.visible = false; ALE.group.visible = true; aleHorse.visible = true; BUCEF.draw(t * .3, .15); face(aleHorse, 1); std.visible = true; std.position.set(-9, 0, 2.5);
  aleHorse.position.set(-6, 0, 6); ALE.set(-6.1, 1.05, 6.05); ALE.draw({ face: 'grin', facing: 1, legL: [-60, 70], legR: [-55, 60], armR: [175, -10], armL: [60, -40], t, sticker: 'sparkle', extra: spear(380, 10) });
  E.cam(v3(-2.4, 1.7, 12.5), v3(-6, 2.1, 6), 40); lens = { focus: 7.4, blur: 5 };
  fx = (t) => { F.pill('IMPERIO PERSA', W / 2, 400, 86, '#e0b040', tImp, t, INK); TK.blackout(ss(END - .4, END, t)); }; }, { hard: true });

E.run({
  duration: END, sets: { FD, CP }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 40); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.3); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: true }, xfade: 3 / 30,
});
