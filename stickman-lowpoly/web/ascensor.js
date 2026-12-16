// EL PISO SIETE — guion del usuario (historia de terror con giro, 2026-12-15), cartoon 3D, cuerpo v2 con ropa variada,
// cámara y grado RicksClips medidos (encuadre keep), narrador Jorge, 60 fps. Hotel en una ciudad de neón de noche: el
// ascensor (botonera, pantalla de piso), el pasillo oscuro del siete, la señora que susurra, la recepción y la tarjeta 704.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
const { T, CUT, SEG, END, WD } = await K.timing('ascensor');

// ---------- CITY: neon night, the hotel ----------
const CT = TK.city({ kind: 'neon', seed: 7, signs: ['HOTEL', 'BAR', '24H', 'RAMEN', 'HOTEL', 'TAXI', 'CAFÉ', 'CLUB'] }); const CIU = CT.G;
const hotelSign = TK.board(512, 128, 6, (g) => { g.fillStyle = '#14101e'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#ff2a4a'; g.lineWidth = 8; g.strokeRect(6, 6, 500, 116); TK.text(g, 'HOTEL MIRADOR', 256, 70, 62, '#ff4a6a'); }, { glow: true });
hotelSign.position.set(0, 7.2, -7.3); CIU.add(hotelSign);

// ---------- HOTEL: elevator car at the origin, corridor in front (+z) ----------
const HOT = new THREE.Group();
const steel = '#8a8e98', wood = '#5a3a2a';
{ const fl = L.pbox(2.2, .1, 2, '#3a3440', 'tiles'); fl.position.set(0, -.05, 0); HOT.add(fl);
  const back = L.pbox(2.2, 2.6, .08, '#6a6460', 'metal', { metal: .25, rough: .6 }); back.position.set(0, 1.3, -1); HOT.add(back);
  for (const s of [-1, 1]) { const w = L.pbox(.08, 2.6, 2, '#6a6460', 'metal', { metal: .25, rough: .6 }); w.position.set(s * 1.1, 1.3, 0); HOT.add(w); const rail = L.pbox(.06, .06, 1.8, '#c8a050', 'metal', { metal: .8, rough: .2 }); rail.position.set(s * 1.02, .95, 0); HOT.add(rail); }
  const ceil = L.pbox(2.2, .08, 2, '#2a2630', 'grain'); ceil.position.set(0, 2.62, 0); HOT.add(ceil);
  const mirror = L.pbox(1.6, 1.2, .02, '#9ab0c0', 'grain', { rough: .05, metal: .7 }); mirror.position.set(0, 1.5, -.95); HOT.add(mirror);
  for (const s of [-1, 1]) { const c = L.pbox(.5, 2.8, .12, '#4a3a30', 'wood'); c.position.set(s * 1.15, 1.4, 1.0); HOT.add(c); }
  const head = L.pbox(2.8, .5, .12, '#4a3a30', 'wood'); head.position.set(0, 2.55, 1.0); HOT.add(head);
  const pan = TK.board(128, 256, .3, (g) => { g.fillStyle = '#c8ccd4'; g.fillRect(0, 0, 128, 256); g.strokeStyle = '#6a6e78'; g.lineWidth = 6; g.strokeRect(3, 3, 122, 250);
    [[5, 6], [3, 4], [1, 2]].forEach((r, i) => r.forEach((n, j) => { g.beginPath(); g.arc(40 + j * 48, 64 + i * 66, 20, 0, 7); g.fillStyle = '#f4f4f4'; g.fill(); g.lineWidth = 4; g.stroke(); TK.text(g, String(n), 40 + j * 48, 68 + i * 66, 22, '#2a2a30'); })); });
  pan.position.set(1.05, 1.3, .55); pan.rotation.y = -Math.PI / 2; HOT.add(pan); }
const lampM = new THREE.MeshBasicMaterial({ color: '#d8ccb0', toneMapped: false }); const elLamp = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .5), lampM); elLamp.rotation.x = Math.PI / 2; elLamp.position.set(0, 2.57, 0); HOT.add(elLamp);
const elLight = new THREE.PointLight('#fff0d8', 3, 6, 1.6); elLight.position.set(0, 2.3, 0); HOT.add(elLight);
const doors = [-1, 1].map(s => { const d = L.pbox(.92, 2.3, .06, '#7a7e88', 'metal', { metal: .3, rough: .5 }); d.position.set(s * .46, 1.15, 1.06); HOT.add(d); return d; });
const openDoors = (k) => doors.forEach((d, i) => { d.position.x = (i ? 1 : -1) * (.46 + .95 * k); });
// corridor
const COR = new THREE.Group(); HOT.add(COR);
{ const fl = L.pbox(2.8, .1, 14, '#5a1e24', 'grain', { scale: .5 }); fl.position.set(0, -.05, 8); COR.add(fl); const run = L.pbox(1.2, .02, 14, '#8a2a30', 'grain'); run.position.set(0, .01, 8); COR.add(run);
  for (const s of [-1, 1]) { const w = L.pbox(.1, 2.9, 14, '#6a5a48', 'plaster', { scale: .5 }); w.position.set(s * 1.4, 1.45, 8); COR.add(w); const wain = L.pbox(.12, .9, 14, wood, 'wood'); wain.position.set(s * 1.38, .45, 8); COR.add(wain);
    for (let i = 0; i < 3; i++) { const z = 3.5 + i * 4; const dr = L.pbox(.06, 2.1, 1, '#3a2418', 'wood'); dr.position.set(s * 1.34, 1.05, z); COR.add(dr); } }
  const ce = L.pbox(2.8, .1, 14, '#2a2228', 'grain'); ce.position.set(0, 2.9, 8); COR.add(ce); const end = L.pbox(2.8, 2.9, .1, '#6a5a48', 'plaster'); end.position.set(0, 1.45, 15); COR.add(end); }
const plaques = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const n = 700 + i * 2 + (s > 0 ? 2 : 1); const p = TK.board(128, 64, .32, (g) => { g.fillStyle = '#c8a050'; g.fillRect(0, 0, 128, 64); TK.text(g, String(n), 64, 36, 34, '#2a1a10'); }); p.position.set(s * 1.3, 1.75, 3.5 + i * 4 - .7); p.rotation.y = -s * Math.PI / 2; COR.add(p); plaques.push(p); }
const bulbs = [3, 7, 11].map(z => { const b = new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffd8a0', toneMapped: false })); b.position.set(0, 2.7, z); COR.add(b); const l = new THREE.PointLight('#ffc890', 7, 9, 1.4); l.position.set(0, 2.5, z); COR.add(l); return { b, l }; });
const exitS = TK.board(128, 48, .5, (g) => { g.fillStyle = '#1a8a3a'; g.fillRect(0, 0, 128, 48); TK.text(g, 'SALIDA', 64, 26, 26, '#ffffff'); }, { glow: true }); exitS.position.set(0, 2.55, 14.9); exitS.rotation.y = Math.PI; COR.add(exitS);
const redL = new THREE.PointLight('#ff1a2a', 0, 7, 1.4); redL.position.set(0, 1.8, 0); HOT.add(redL);
const lightsCorr = (i, flick = 0, t = 0) => bulbs.forEach((B, j) => { const f = flick ? (Math.sin(t * 37 + j * 3) > .6 ? .15 : 1) : 1; B.l.intensity = 7 * i * f; B.b.material.color.set(i * f > .3 ? '#ffd8a0' : '#2a2420'); });
const plaq = (floor) => plaques.forEach((p, i) => p.visible = floor === 7);

// ---------- LOBBY ----------
const RO = TK.room({ wall: '#2a4a48', wall2: '#244240', floor: '#6a4a34', door: '#3a2418', lampI: 5 }); const LOB = RO.G; RO.bed.visible = false;
{ const { g, t } = RO.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#8ac0e8'); gr.addColorStop(1, '#ffe8c8'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t.needsUpdate = true; }
const desk = L.rbox(3.2, 1.1, .8, .08, '#7a3a24', 'wood'); desk.position.set(.6, .55, -1.4); LOB.add(desk); const top = L.rbox(3.3, .08, .9, .03, '#e8d8b8', 'grain'); top.position.set(.6, 1.12, -1.4); LOB.add(top);
const bell = new THREE.Group(); { const b = L.pmesh(new THREE.SphereGeometry(.09, 16, 8, 0, 7, 0, Math.PI / 2), L.paint('#e0b040', 'metal', { metal: .8, rough: .25 })); bell.add(b); const bs = L.pmesh(new THREE.CylinderGeometry(.11, .11, .02, 16), L.paint('#2a2a30', 'grain')); bell.add(bs); } bell.position.set(-.5, 1.17, -1.2); LOB.add(bell);
const dir = TK.board(256, 360, 1.2, (g) => { g.fillStyle = '#1a1418'; g.fillRect(0, 0, 256, 360); g.strokeStyle = '#c8a050'; g.lineWidth = 8; g.strokeRect(6, 6, 244, 348); TK.text(g, 'PISOS', 128, 44, 34, '#c8a050');
  for (let i = 6; i >= 1; i--) TK.text(g, `${i}  ·  ${['RECEPCIÓN', 'SALÓN', 'HAB. 300', 'HAB. 400', 'HAB. 500', 'HAB. 600'][i - 1]}`, 128, 90 + (6 - i) * 44, 24, '#f4ecd8'); });
dir.position.set(-2.4, 2.1, -2.88); LOB.add(dir);
const keys = TK.board(256, 200, 1.4, (g) => { g.fillStyle = '#5a3a24'; g.fillRect(0, 0, 256, 200); for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { g.fillStyle = '#c8a050'; g.beginPath(); g.arc(30 + c * 48, 40 + r * 60, 8, 0, 7); g.fill(); g.fillRect(27 + c * 48, 48 + r * 60, 6, 22); } });
keys.position.set(1.6, 2.2, -2.88); LOB.add(keys);

// ---------- cast ----------
const LK = castLooks('ascensor', [{ g: 'm', hat: 0, outfit: 'polo' }, { g: 'f', age: 'old', hat: 1, hatKind: 'bucket' }, { g: 'm', hat: 0, outfit: 'sweater' }]);
const yo = new Toon({ shirt: '#3a5a8a', pants: '#2a2a34', ...LK[0], h: 1.8, seed: 41 });
const sra = new Toon({ shirt: '#3a2a4a', pants: '#2a2030', ...LK[1], h: 1.6, seed: 43 });
const rec = new Toon({ shirt: '#8a1e2a', pants: '#1a1a22', ...LK[2], h: 1.78, seed: 45 });
const cast = [yo, sra, rec];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });

// 2D bits
const display = (x, y, s, n, a = 1, red = false) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#0a0808'; ctx.strokeStyle = '#6a6e78'; ctx.lineWidth = 10; E.roundRect(-110, -80, 220, 160, 18); ctx.fill(); ctx.stroke();
  ctx.font = '900 120px CapFont, Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = red ? '#ff1a2a' : '#ff8a2a'; ctx.shadowBlur = 30; ctx.fillStyle = red ? '#ff2a3a' : '#ffa040'; ctx.fillText(String(n), 0, 8); ctx.restore(); };
const panel2d = (x, y, s, lit, press, a = 1) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#c8ccd4'; ctx.strokeStyle = INK; ctx.lineWidth = 10; E.roundRect(-200, -330, 400, 660, 30); ctx.fill(); ctx.stroke();
  [[5, 6], [3, 4], [1, 2]].forEach((r, i) => r.forEach((n, j) => { const bx = -85 + j * 170, by = -190 + i * 190; ctx.beginPath(); ctx.arc(bx, by, 64, 0, 7); ctx.fillStyle = lit.includes(n) ? '#ffd23a' : '#f4f4f4'; if (lit.includes(n)) { ctx.shadowColor = '#ffb020'; ctx.shadowBlur = 40; } ctx.fill(); ctx.shadowBlur = 0; ctx.lineWidth = 8; ctx.stroke();
    ctx.font = '900 70px CapFont, Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#2a2a30'; ctx.fillText(String(n), bx, by + 4); }));
  if (press > 0) { const px = -85, py = -190 + 190 + 40 * (1 - press); ctx.fillStyle = '#f2c8a0'; ctx.lineWidth = 9; ctx.beginPath(); E.roundRect(px - 42, py, 84, 420, 40); ctx.fill(); ctx.stroke(); }
  ctx.restore(); };
const keyCard = (x, y, s, k, glitchA = 0, t = 0) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); ctx.rotate(-.06); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
  ctx.fillStyle = '#1a1424'; E.roundRect(-300, -190, 600, 380, 36); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 10; ctx.strokeStyle = '#c8a050'; ctx.stroke();
  TK.text(ctx, 'HOTEL MIRADOR', 0, -110, 52, '#c8a050'); ctx.fillStyle = '#c8a050'; ctx.fillRect(-240, -60, 480, 6); TK.text(ctx, 'HABITACIÓN', 0, -6, 46, '#f4ecd8');
  const gx = glitchA > 0 ? Math.sin(t * 90) * 14 * glitchA : 0; if (glitchA > 0) { TK.text(ctx, '704', gx - 8, 100, 140, 'rgba(0,255,255,.7)'); TK.text(ctx, '704', -gx + 8, 100, 140, 'rgba(255,0,60,.8)'); } TK.text(ctx, '704', gx, 100, 140, '#ff2a3a', { stroke: 10 }); ctx.restore(); };
const glow = (x, y, r, a, col = '255,40,60') => { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${.6 * a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); };
const dark = (a) => { if (a <= 0) return; ctx.save(); ctx.fillStyle = `rgba(4,2,8,${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); };
const scan = (t, a) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a * .25; ctx.fillStyle = '#000'; for (let y = (t * 120) % 8; y < H; y += 8) ctx.fillRect(0, y, W, 3); ctx.restore(); };
const dispAt = (n, a = 1, red = false, s = .8) => { const [x, y] = TK.toScreen(0, 2.42, .96); display(x, y, s, n, a, red); };

const ENV = {
  city: { ...CT.env },
  ele: { skyTop: '#111', skyBot: '#222', fog: null, hemiSky: '#d8d0c0', hemiGround: '#3a3040', hemiI: .7, sunI: .4, sunColor: '#fff0d8', sunDir: [.2, 1, .3], exposure: 1.1, tint: '#f8f0e8', sky: false },
  siete: { skyTop: '#050308', skyBot: '#0a0610', fog: ['#06040a', 6, 18], hemiSky: '#7a8aaa', hemiGround: '#181018', hemiI: .8, sunI: .15, sunColor: '#8090c0', sunDir: [.2, 1, .3], exposure: 1.05, tint: '#dce4ff', sky: false },
  dos: { skyTop: '#111', skyBot: '#222', fog: null, hemiSky: '#fff0d8', hemiGround: '#5a4030', hemiI: 1.0, sunI: .6, sunColor: '#fff0d8', sunDir: [.2, 1, .3], exposure: 1.12, tint: '#fff4e8', sky: false },
  lobby: { skyTop: '#8ac0e8', skyBot: '#ffe8c8', fog: null, hemiSky: '#fff4e0', hemiGround: '#5a3a28', hemiI: 1.2, sunI: 1.8, sunColor: '#fff0d8', sunDir: [.4, .9, .8], exposure: 1.12, tint: '#fff8f0', sky: false, day: true },
  tres: { skyTop: '#050308', skyBot: '#0a0610', fog: ['#120a0c', 6, 20], hemiSky: '#c8a080', hemiGround: '#2a1410', hemiI: .7, sunI: .3, sunColor: '#ffc890', sunDir: [.2, 1, .3], exposure: 1.08, tint: '#fff0e4', sky: false },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; openDoors(0); doors.forEach(d => d.visible = true); lightsCorr(1); plaq(7); redL.intensity = 0; elLight.intensity = 3; lampM.color.set('#d8ccb0'); update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };

// ===================== SHOTS =====================
// 0a — the hotel at night, neon
const tTre = T(0, 'tres');
S(0, .85, 'CIU', 'city', (t) => {
  only(CIU); const k = easeOut(0, .85, t); cam(v3(-2, lerp(1.6, 2.4, k), 8), v3(0, 5.5, -7), 52); lens = { focus: 14, blur: 1 };
  fx = (t) => TK.title(t, ['EL PISO', 'SIETE'], .85, ['#ffffff', '#ff2a3a'], 760, 150);
});
// 0b — "Yo marqué el piso tres." the button panel: a finger presses 3
S(.85, CUT(1), 'HOT', 'ele', (t) => {
  only(HOT, yo); yo.set(.2, 0, .2); yo.draw({ face: 'bored', facing: 1, armR: [-70, -40], t });
  cam(v3(.2, 1.4, .9), v3(1.0, 1.3, .5), 44); lens = { focus: .9, blur: 12 };
  fx = (t) => { dark(.6); const p = ss(tTre - .25, tTre, t) * (1 - ss(tTre + .3, tTre + .5, t)); panel2d(W / 2, 880, 1.45, t > tTre ? [3] : [], 1 - p * .35, 1); };
});
// 1 — "El ascensor se detuvo en el siete." inside, the display counts … 3 → 7
const tSie = T(1, 'siete');
S(CUT(1), CUT(2), 'HOT', 'ele', (t) => {
  only(HOT, yo); yo.set(.55, 0, .2); yo.draw({ face: t > tSie ? 'worried' : 'bored', facing: 1, look: [0, -.7], t });
  cam(v3(-.35, 1.2, -.85), v3(-.1, 2.2, .9), 50, shake(t, tSie, .25, .4)); lens = { focus: 1.9, blur: 6 };
  fx = (t) => { const n = t < tSie - .5 ? 1 + Math.min(2, Math.floor((t - CUT(1)) / .4)) : (t < tSie ? 3 : 7); display(W / 2, 470, 1.1, n, 1, t > tSie); if (t > tSie) { E.flash(.5 * (1 - ss(tSie, tSie + .25, t)), '255,30,40'); } };
});
// 2 — "Las puertas se abrieron a un pasillo oscuro." from behind him: the doors slide, darkness
const tAbr = T(2, 'abrieron');
S(CUT(2), CUT(3), 'HOT', 'siete', (t) => {
  only(HOT, yo); lightsCorr(.6, 1, t); const k = ss(tAbr - .1, tAbr + .9, t); openDoors(k); yo.set(.3, 0, .2); yo.draw({ face: 'scared', facing: 1, back: true, t });
  cam(v3(-.15, 1.85, -.9), v3(.15, 1.2, 4), 60); lens = { focus: 2, blur: 5 };
  fx = (t) => { dispAt(7, 1, true, .55); F.pill('PASILLO OSCURO', W / 2, 360, 66, '#141018', T(2, 'oscuro'), t); };
});
// 3 — "Nadie." POV down the empty corridor, flickering bulbs
S(CUT(3), CUT(4), 'HOT', 'siete', (t) => {
  only(HOT); lightsCorr(.65, 1, t); openDoors(1); const k = easeOut(CUT(3), CUT(4), t); cam(v3(0, 1.6, lerp(.6, 1.6, k)), v3(0, 1.4, 12), 46); lens = { focus: 8, blur: 2 };
  fx = (t) => { scan(t, 1); E.bigText('NADIE', W / 2, 380, 130, { color: '#ffffff', stroke: INK, scale: backOut(SEG(3), SEG(3) + .2, t) }); };
});
// 4 — "Silencio total." close-up: sweat, frozen
S(CUT(4), CUT(5), 'HOT', 'siete', (t) => {
  only(HOT, yo); lightsCorr(.6, 1, t); openDoors(1); yo.set(0, 0, -.2); yo.draw({ face: 'frozen', facing: 1, sticker: 'sweat', stickerK: 1, t });
  const k = easeOut(CUT(4), CUT(5), t); cam(v3(.1, 1.62, lerp(1.6, 1.1, k)), v3(0, 1.62, -.2), 40); lens = { focus: 1.3, blur: 12 };
  fx = (t) => { dark(.25); F.pill('SILENCIO TOTAL', W / 2, 360, 66, '#141018', SEG(4), t); };
});
// 5 — "Pensé que era una falla…" he jabs the close button; glitch
const tFal = T(5, 'falla');
S(CUT(5), CUT(6), 'HOT', 'ele', (t) => {
  only(HOT, yo); const k = ss(SEG(5) + .4, SEG(5) + 1.0, t); openDoors(1 - k); yo.set(.3, 0, .1); yo.draw({ face: 'strain', facing: 1, armR: [-80 + Math.sin(t * 30) * 12, -30], t });
  cam(v3(-.8, 1.5, -.85), v3(.8, 1.3, .6), 58); lens = { focus: 1.8, blur: 7 };
  fx = (t) => { F.pill('¿UNA FALLA?', W / 2, 360, 76, '#e8a020', tFal - .1, t); if (t > tFal) E.glitch(t, .4 * (1 - ss(tFal, tFal + .4, t))); };
});
// 6 — "hasta que pasó la noche siguiente." night 2: the display jumps to 7 again
const tSig = T(6, 'siguiente');
S(CUT(6), CUT(7), 'HOT', 'ele', (t) => {
  only(HOT, yo); yo.set(.55, 0, .2); yo.draw({ face: t > tSig ? 'scared' : 'bored', facing: 1, look: [0, -.7], t });
  cam(v3(-.35, 1.3, -.85), v3(-.1, 2.1, .9), 48); lens = { focus: 1.9, blur: 6 };
  fx = (t) => { Q.timeCard('NOCHE 2', SEG(6), t, { y: 340, bg: '#2a1a4a', h: 11 }); display(W / 2, 700, 1.0, t > tSig ? 7 : 3, 1, t > tSig); if (t > tSig) E.flash(.4 * (1 - ss(tSig, tSig + .2, t)), '255,30,40'); };
});
// 7 — "Y la otra." night 3: doors open on the dark corridor again
S(CUT(7), CUT(8), 'HOT', 'siete', (t) => {
  only(HOT, yo); lightsCorr(.6, 1, t); openDoors(ss(SEG(7), SEG(7) + .5, t)); yo.set(-.3, 0, .2); yo.draw({ face: 'terror', facing: 1, back: true, t });
  cam(v3(.15, 1.85, -.9), v3(-.15, 1.2, 4), 60); lens = { focus: 2, blur: 5 };
  fx = (t) => { Q.timeCard('NOCHE 3', SEG(7) - .05, t, { y: 340, bg: '#4a1a2a', h: 11 }); dispAt(7, 1, true, .55); };
});
// 8 — "La tercera noche, una señora entró conmigo." the lady steps in, stands beside him (cutaway view, no doors)
const tSen = T(8, 'señora');
S(CUT(8), CUT(9), 'HOT', 'ele', (t) => {
  only(HOT, yo, sra); doors.forEach(d => d.visible = false); const k = ss(tSen - .2, tSen + .7, t); sra.set(lerp(.6, .45, k), 0, lerp(1.9, -.3, k)); sra.draw({ face: 'stern', facing: -1, ...(k < 1 ? E.walkPose(t, .7) : {}), t });
  yo.set(-.45, 0, -.3); yo.draw({ face: t > tSen ? 'worried' : 'bored', facing: 1, look: [.6, 0], t });
  cam(v3(0, 1.6, 3.2), v3(0, 1.3, -.3), 44); lens = { focus: 3.4, blur: 6 };
  fx = (t) => F.pill('UNA SEÑORA', W / 2, 360, 72, '#3a2a4a', tSen, t);
});
// 9 — "Sin mirarme, susurró:" close on her profile, eyes forward; he glances
S(CUT(9), CUT(10), 'HOT', 'ele', (t) => {
  only(HOT, yo, sra); doors.forEach(d => d.visible = false); elLight.intensity = 3 + Math.sin(t * 40) * 1.5; sra.set(.45, 0, -.3); sra.draw({ face: 'stern', facing: 1, look: [0, 0], t }); yo.set(-.45, 0, -.3); yo.draw({ face: 'scared', facing: 1, look: [.8, 0], t });
  const k = easeOut(CUT(9), CUT(10), t); cam(v3(lerp(.9, .6, k), 1.55, 1.9), v3(.35, 1.45, -.3), 40); lens = { focus: 2.2, blur: 10 };
  fx = (t) => { dark(.2); X.hand(ctx, 'susurró…', W / 2, 380, 70, ss(T(9, 'susurró'), T(9, 'susurró') + .4, t), '#f4ecd8'); };
});
// 10 — «No te bajes en el siete» extreme close, the warning in red hand letters
S(CUT(10), CUT(11), 'HOT', 'ele', (t) => {
  only(HOT, sra); doors.forEach(d => d.visible = false); elLight.intensity = 2; lampM.color.set('#ffb0a0'); sra.set(.45, 0, -.3); sra.draw({ face: 'creepy', facing: 1, t });
  const k = easeIn(CUT(10), CUT(11), t); cam(v3(.45, 1.55, lerp(1.4, .9, k)), v3(.45, 1.5, -.3), 40); lens = { focus: 1.4, blur: 12 };
  fx = (t) => { dark(.3); scan(t, .6); X.hand(ctx, 'No te bajes', W / 2, 420, 130, ss(SEG(10), SEG(10) + .5, t), '#ff3a4a'); X.hand(ctx, 'en el SIETE', W / 2, 580, 130, ss(T(10, 'siete') - .2, T(10, 'siete') + .2, t), '#ff3a4a'); };
});
// 11 — "Y salió en el piso dos." doors open on a lit floor; she walks out; he stares
const tDos = T(11, 'dos');
S(CUT(11), CUT(12), 'HOT', 'dos', (t) => {
  only(HOT, yo, sra); plaq(2); openDoors(ss(SEG(11) - .1, SEG(11) + .5, t)); const k = ss(SEG(11) + .2, CUT(12), t); sra.set(.3, 0, lerp(-.2, 2.4, k)); sra.draw({ face: 'stern', facing: 1, ...E.walkPose(t, .7), t });
  yo.set(-.5, 0, -.4); yo.draw({ face: 'shock', facing: 1, look: [.6, 0], t });
  cam(v3(.5, 1.6, 5.2), v3(0, 1.4, 0), 46); lens = { focus: 3, blur: 4 };
  fx = (t) => { dispAt(2, 1, false, .55); TK.stamp('PISO 2', W / 2, 360, 100, tDos, t, -.06, '#e8a020'); };
});
// 12 — "A la mañana fui a quejarme." lobby, morning: he storms to the desk
S(CUT(12), CUT(13), 'LOB', 'lobby', (t) => {
  only(LOB, yo, rec); const k = ss(SEG(12), CUT(13), t); yo.set(lerp(-3, -.6, k), 0, lerp(1.6, -.5, k)); yo.draw({ face: 'angry', facing: 1, ...(k < 1 ? E.walkPose(t, 1.1) : {}), t }); rec.set(.8, 0, -2.2); rec.draw({ face: 'smile', facing: -1, t });
  cam(v3(-1.6, 1.8, 4.2), v3(-.3, 1.3, -1.2), 48); lens = { focus: 4.4, blur: 5 };
  fx = (t) => { Q.timeCard('A LA MAÑANA', SEG(12) - .05, t, { y: 340, bg: '#e8a020', h: 8 }); X.speech('¡Su ascensor!', W / 2 - 160, 620, 60, T(12, 'quejarme'), t); };
});
// 13 — "El recepcionista me miró confundido y dijo:" his puzzled face
S(CUT(13), CUT(14), 'LOB', 'lobby', (t) => {
  only(LOB, yo, rec); yo.set(-.6, 0, -.5); yo.draw({ face: 'angry', facing: 1, back: true, t }); rec.set(.8, 0, -2.2); rec.draw({ face: 'think', facing: -1, look: [-.5, 0], headTilt: 12, t });
  cam(v3(-1.0, 1.75, .6), v3(.7, 1.6, -2.2), 44); lens = { focus: 3, blur: 7 };
  fx = (t) => { TK.sticker('?', W / 2 + 160, 560, 120, '#ffd23f', T(13, 'confundido'), t, .1); TK.sticker('?', W / 2 + 260, 650, 90, '#ffd23f', T(13, 'confundido') + .15, t, -.1); };
});
// 14 — «Señor… este hotel solo tiene seis pisos.» the floor directory: 1-6
const tSei = T(14, 'seis');
S(CUT(14), CUT(15), 'LOB', 'lobby', (t) => {
  only(LOB, yo, rec); yo.set(-.6, 0, -.5); yo.draw({ face: t > tSei ? 'shock' : 'angry', facing: 1, sticker: t > tSei ? 'exclaim' : null, stickerK: 1, t }); rec.set(.8, 0, -2.2); rec.draw({ face: 'worried', facing: -1, armL: [130, -20], t });
  const k = easeOut(CUT(14), CUT(15), t); cam(v3(lerp(.4, -.4, k), 1.9, lerp(2.4, 1.6, k)), v3(-1.6, 1.9, -2.6), 46); lens = { focus: 3.4, blur: 6 };
  fx = (t) => { X.speech('Señor… solo hay 6 pisos', W / 2, 560, 64, SEG(14), t); TK.stamp('6 PISOS', W / 2, 340, 120, tSei, t, -.06, '#e0261c'); };
});
// 15 — "Bajé la vista hacia mi tarjeta." top-down over his shoulder, the card in his hand
const tTar = T(15, 'tarjeta');
S(CUT(15), CUT(16), 'LOB', 'lobby', (t) => {
  only(LOB, yo); yo.set(-.6, 0, -.5); yo.draw({ face: 'worried', facing: 1, look: [0, -.8], armR: [-40, -60], t });
  cam(v3(-.3, 2.6, .5), v3(-.6, .9, -.6), 46); lens = { focus: 2, blur: 8 };
  fx = (t) => keyCard(W / 2, 960, .9, backOut(tTar - .2, tTar + .1, t), 0, t);
});
// 16 — "Habitación setecientos cuatro." the card fills the frame, 704 glitches red
const tSet = T(16, 'setecientos');
S(CUT(16), CUT(17), 'LOB', 'lobby', (t) => {
  only(LOB, yo); yo.set(-.6, 0, -.5); yo.draw({ face: 'terror', facing: 1, look: [0, -.8], t });
  const k = easeIn(CUT(16), CUT(17), t); cam(v3(-.3, 2.6, lerp(.5, .1, k)), v3(-.6, .9, -.6), 46); lens = { focus: 2, blur: 12 };
  fx = (t) => { dark(.35); keyCard(W / 2, 900, lerp(1.1, 1.3, k), 1, ss(tSet, tSet + .2, t), t); if (t > tSet) { E.glitch(t, .35); E.flash(.4 * (1 - ss(tSet, tSet + .2, t)), '255,30,40'); } };
});
// 17 — "Y esa noche…" the third-floor corridor at night, he walks to his room
S(CUT(17), CUT(18), 'HOT', 'tres', (t) => {
  only(HOT, yo); plaq(3); lightsCorr(.5, 0, t); const k = ss(SEG(17), CUT(18), t); yo.set(.3, 0, lerp(6.5, 7.6, k)); yo.draw({ face: 'worried', facing: 1, back: true, ...E.walkPose(t, .6), t });
  cam(v3(-.5, 1.6, 2.2), v3(.3, 1.3, 9), 46); lens = { focus: 5, blur: 4 };
  fx = (t) => { dark(.15); F.pill('ESA NOCHE…', W / 2, 360, 70, '#141018', SEG(17), t); };
});
// 18 — "el ascensor vino a buscarme." the doors open by themselves at the end of the hall: red light, 7
const tBus = T(18, 'buscarme'), tAsc = T(18, 'ascensor');
S(CUT(18), END, 'HOT', 'tres', (t) => {
  only(HOT, yo); plaq(3); lightsCorr(.5, t > tAsc ? 1 : 0, t); const k = ss(tAsc, tBus, t); openDoors(k); redL.intensity = 9 * k; elLight.intensity = 0; lampM.color.set('#ff2a3a');
  yo.set(.5, 0, 5.4); yo.draw({ face: t > tBus ? 'terror' : 'scared', facing: -1, sticker: 'shiver', stickerK: 1, t });
  const e = easeIn(CUT(18), END, t); cam(v3(lerp(-.7, -.5, e), 1.5, lerp(9.8, 8.6, e)), v3(.3, 1.3, 0), 46); lens = { focus: 3, blur: 5 };
  fx = (t) => { const [x, y] = TK.toScreen(0, 1.3, .9); glow(x, y, 420, k); dispAt(7, k, true, .6); if (t > tBus) { E.glitch(t, .25); E.bigText('7', W / 2, 430, 260, { color: '#ff2a3a', stroke: INK, scale: backOut(tBus, tBus + .2, t) }); } TK.blackout(ss(END - .45, END, t)); };
});

E.run({
  duration: END, sets: { CIU, HOT, LOB }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 30); L.cine(shot.env.day ? L.RICKS_DAY : L.RICKS); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.4); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true, amp: 2.2, period: 1.2 } }, xfade: 3 / 30,
});
