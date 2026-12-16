// LAS NOTAS DEL ALMUERZO — guion del usuario (historia con giro, 2026-12-15), cartoon 3D, cuerpo v2 con ropa variada,
// cámara y grado RicksClips medidos (encuadre keep), narrador Jorge, 60 fps. Escenarios: la cocina por la mañana (la
// lonchera con la nota), el salón del colegio, el cuarto con la caja de zapatos llena de notas, la cocina de luto, el
// flashback sepia del papá enfermo escribiendo mil notas, la graduación en un pueblo nevado.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as G3 from './giro3.js';
import * as G4 from './giro4.js';
import * as Q from './quekit.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
const { T, CUT, SEG, END, WD } = await K.timing('notas');

// ---------- KITCHEN ----------
const RO = TK.room({ wall: '#f6d48a', wall2: '#eec47a', floor: '#b07a4a', door: '#3a7a5a', lampI: 6 }); const COC = RO.G; RO.bed.visible = false;
{ const { g, t } = RO.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#6ac0ff'); gr.addColorStop(1, '#ffe8b0'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(70, 90, 30, 0, 7); g.fill(); t.needsUpdate = true; }
const table = new THREE.Group(); { const top = L.rbox(2.4, .1, 1.3, .04, '#d8a060', 'wood'); top.position.y = .9; table.add(top); for (const [x, z] of [[-1.05, -.5], [1.05, -.5], [-1.05, .5], [1.05, .5]]) { const l = L.rbox(.08, .88, .08, .02, '#8a5a34', 'wood'); l.position.set(x, .44, z); table.add(l); } } table.position.set(.2, 0, -.6); COC.add(table);
const box = new THREE.Group(); { const b = L.rbox(.62, .3, .4, .05, '#e8453c', 'grain'); b.position.y = .15; box.add(b); const h = L.pmesh(new THREE.TorusGeometry(.12, .025, 8, 16, Math.PI), L.paint('#2a2f3a', 'grain')); h.position.y = .36; box.add(h); } box.position.set(.3, .95, -.4); COC.add(box);
const lid = L.rbox(.64, .06, .42, .03, '#ff6a5a', 'grain'); lid.position.set(.3, 1.28, -.4); COC.add(lid);
const paper = L.pbox(.24, .005, .18, '#fbf1d6', 'grain'); paper.position.set(.3, 1.26, -.4); COC.add(paper);
const mugs = [0, 1].map(i => { const m = L.pmesh(new THREE.CylinderGeometry(.06, .05, .13, 14), L.paint(['#3a7fd8', '#ffd23a'][i], 'grain')); m.position.set(-.5 + i * .3, 1.01, -.7); COC.add(m); return m; });
const photo = TK.board(256, 220, .9, (g) => { g.fillStyle = '#5a3a24'; g.fillRect(0, 0, 256, 220); g.fillStyle = '#e8d8b8'; g.fillRect(14, 14, 228, 192); g.fillStyle = '#7a5a3a'; g.beginPath(); g.ellipse(100, 150, 40, 50, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(100, 85, 36, 0, 7); g.fill(); g.fillStyle = '#7a5a3a'; g.beginPath(); g.ellipse(170, 165, 26, 34, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(170, 118, 24, 0, 7); g.fill(); });
photo.position.set(2.2, 2.3, -2.88); COC.add(photo);
const candle = new THREE.Group(); { const c = L.pmesh(new THREE.CylinderGeometry(.05, .05, .22, 12), L.paint('#f8f0e0', 'grain')); c.position.y = .11; candle.add(c); const f = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd27a', toneMapped: false })); f.scale.y = 1.8; f.position.y = .27; candle.add(f); } candle.position.set(1.0, .95, -.9); COC.add(candle);
// ---------- CLASSROOM ----------
const RS = TK.room({ wall: '#9fd0c8', wall2: '#8fc0b8', floor: '#c89a6a', door: '#7a4a2a', lampI: 7 }); const CLASE = RS.G; RS.bed.visible = false; RS.desk.visible = false;
const chalk = L.pbox(4.2, 1.8, .06, '#2f5a46', 'grain'); chalk.position.set(.5, 2.6, -2.85); CLASE.add(chalk);
const desks = [[-1.6, .2], [.6, .2], [-1.6, 2], [.6, 2]].map(([x, z]) => { const d = new THREE.Group(); const top = L.rbox(1.2, .07, .7, .02, '#e0b070', 'wood'); top.position.y = .75; d.add(top); for (const sx of [-.5, .5]) for (const sz of [-.28, .28]) { const l = L.pbox(.05, .74, .05, '#6a6e78', 'metal'); l.position.set(sx, .37, sz); d.add(l); } d.position.set(x, 0, z); CLASE.add(d); return d; });
const box2 = box.clone(); box2.position.set(.6, .79, .2); CLASE.add(box2);
// ---------- BEDROOM (shoebox) ----------
const RB = TK.room({ wall: '#b8c8f0', wall2: '#a8b8e0', floor: '#9a6a4a', blanket: '#3fb39b', lampI: 5 }); const CUARTO = RB.G;
const shoe = new THREE.Group(); { const b = L.rbox(.8, .35, .5, .03, '#f2a03a', 'grain'); b.position.y = .175; shoe.add(b); E.srand(4); for (let i = 0; i < 22; i++) { const p = L.pbox(.16, .01, .12, ['#fbf1d6', '#fff8e8', '#ffe8b8'][i % 3], 'grain'); p.position.set(E.rr(-.3, .3), .33 + i * .006, E.rr(-.18, .18)); p.rotation.y = E.rr(0, 3); shoe.add(p); } } shoe.position.set(-2.6, 1.1, -2.2); CUARTO.add(shoe);
// ---------- DESK, FLASHBACK (sepia) ----------
const RD = TK.room({ wall: '#c8a878', wall2: '#b89868', floor: '#7a5a3a', lampI: 4 }); const ESTUDIO = RD.G; RD.bed.visible = false;
const stacks = []; E.srand(9); for (let i = 0; i < 6; i++) { const s = new THREE.Group(); const n = 4 + i * 2; for (let j = 0; j < n; j++) { const p = L.pbox(.24, .012, .18, j % 2 ? '#fbf1d6' : '#fff4dc', 'grain'); p.position.y = j * .014; p.rotation.y = E.rr(-.2, .2); s.add(p); } s.position.set(-3.4 + i * .25, 1.11, -2.2 + (i % 2) * .15); ESTUDIO.add(s); stacks.push(s); }
const pills = L.pmesh(new THREE.CylinderGeometry(.05, .05, .14, 12), L.paint('#ff8a3a', 'grain')); pills.position.set(-1.8, 1.17, -2.3); ESTUDIO.add(pills);
// ---------- GRADUATION: snowy mountain town ----------
const CT = TK.city({ kind: 'nieve', seed: 6 }); const PUEBLO = CT.G;
const banner = TK.board(512, 128, 5, (g) => { g.fillStyle = '#1f3a8a'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#ffd23a'; g.lineWidth = 10; g.strokeRect(8, 8, 496, 112); TK.text(g, '¡FELICIDADES PROMOCIÓN!', 256, 66, 40, '#ffffff'); });
banner.position.set(7, 4.2, 0); banner.rotation.y = -Math.PI / 2; PUEBLO.add(banner); for (const z of [-2.6, 2.6]) { const p = L.pbox(.12, 4.4, .12, '#f4f4f4', 'wood'); p.position.set(7.1, 2.2, z); PUEBLO.add(p); }

// ---------- cast ----------
const LK = castLooks('notas', [{ g: 'm', hat: 0, outfit: 'sweater' }, { g: 'm', age: 'kid', hat: 0, outfit: 'tee' }, { g: 'f', hat: 0 }, { g: 'm', age: 'kid', hat: 1 }, { g: 'f', age: 'kid', hat: 0 }]);
const papa = new Toon({ shirt: '#3a7fd8', pants: '#2a2f3a', ...LK[0], beard: '#4a2a1a', h: 1.82, seed: 21 });
const nino = new Toon({ shirt: '#ffd23a', pants: '#2a3a6a', ...LK[1], build: 'kid', seed: 23 });
const teen = new Toon({ shirt: '#3fb39b', pants: '#2a3a6a', ...LK[1], outfit: 'hoodie', outfitColor: '#3fb39b', h: 1.68, seed: 23 });
const mama = new Toon({ shirt: '#c84a8a', pants: '#3a2a3a', ...LK[2], h: 1.66, seed: 25 });
const ami1 = new Toon({ shirt: '#ff7a1a', pants: '#2a2a34', ...LK[3], build: 'kid', seed: 27 }), ami2 = new Toon({ shirt: '#7a3ad8', pants: '#3a3a5a', ...LK[4], build: 'kid', seed: 29 });
const cast = [papa, nino, teen, mama, ami1, ami2];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const SIT = { legL: [85, -10], legR: [80, -10] };
// 2D bits
const mortar = (c, t, a = 1) => { if (a <= 0) return; const [x, y] = Q.headTop(c, -.02); ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y + 10); ctx.rotate(-.08); ctx.fillStyle = '#1a1a22'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-110, 0); ctx.lineTo(0, -40); ctx.lineTo(110, 0); ctx.lineTo(0, 40); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(-55, 10, 110, 40);
  ctx.strokeStyle = '#ffd23a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(70, 10, 85, 60 + Math.sin(t * 4) * 6); ctx.stroke(); ctx.fillStyle = '#ffd23a'; ctx.fillRect(78, 58, 14, 30); ctx.restore(); };
const confetti = (t, a = 1) => { ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 70; i++) { E.srand(i + 5); const x = (E.rr(0, W) + Math.sin(t * 2 + i) * 40), y = ((E.rr(0, H) + t * E.rr(120, 260)) % (H + 40)) - 20; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 3 + i); ctx.fillStyle = ['#ff5a5a', '#ffd23a', '#3fb3ff', '#3fd88a', '#ff7ad8'][i % 5]; ctx.fillRect(-9, -5, 18, 10); ctx.restore(); } ctx.restore(); };
const doodle = (x, y, s, kind, k = 1) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); ctx.lineWidth = 6; ctx.strokeStyle = '#2a2a6a'; ctx.lineCap = 'round';
  if (kind === 'sun') { ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.stroke(); for (let i = 0; i < 8; i++) { const a = i / 8 * 7; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 55, Math.sin(a) * 55); ctx.lineTo(Math.cos(a) * 80, Math.sin(a) * 80); ctx.stroke(); } ctx.beginPath(); ctx.arc(0, 5, 20, .2, Math.PI - .2); ctx.stroke(); ctx.fillStyle = '#2a2a6a'; ctx.fillRect(-15, -14, 7, 9); ctx.fillRect(9, -14, 7, 9); }
  if (kind === 'heart') { ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-70, -20, -30, -60, 0, -25); ctx.bezierCurveTo(30, -60, 70, -20, 0, 30); ctx.fillStyle = '#e8453c'; ctx.fill(); ctx.stroke(); }
  ctx.restore(); };
// a note card: lines of hand text + optional doodle, with a "— Papá" signature
const note = (x, y, wdt, lines, k, w = 1, o = {}) => { G3.noteCard(x, y, wdt, lines, k, w, Object.assign({ size: o.size ?? 58, ratio: o.ratio ?? .7, rot: o.rot ?? -.04 }, o)); if (k > .9 && o.sign !== false && w > .95) { ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -.04); X.hand(ctx, '— Papá', wdt * .22, wdt * (o.ratio ?? .7) * .36, 46, 1, '#c8263a'); ctx.restore(); } };
const glow = (x, y, r, a, col = '255,230,160') => { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${.6 * a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); };

const ENV = {
  coc: { skyTop: '#6ac0ff', skyBot: '#ffe8b0', fog: null, hemiSky: '#fff0d0', hemiGround: '#7a4a2a', hemiI: 1.2, sunI: 2.0, sunColor: '#fff0d0', sunDir: [.5, .9, .8], exposure: 1.12, tint: '#fff6e8', sky: false, day: true },
  luto: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#a8b0d0', hemiGround: '#2a2430', hemiI: .85, sunI: .8, sunColor: '#c0c8f0', sunDir: [.4, .9, .8], exposure: 1.05, tint: '#e4e4f4', sky: false },
  clase: { skyTop: '#6ac0ff', skyBot: '#ffe8b0', fog: null, hemiSky: '#fff4e0', hemiGround: '#6a5a3a', hemiI: 1.25, sunI: 2.0, sunColor: '#fff4e0', sunDir: [.4, .9, .8], exposure: 1.12, tint: '#fffaf0', sky: false, day: true },
  cuarto: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffd8b0', hemiGround: '#4a2a18', hemiI: 1.0, sunI: 1.2, sunColor: '#ffe0b0', sunDir: [.4, .9, .8], exposure: 1.1, tint: '#fff0e0', sky: false },
  sepia: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffd8a8', hemiGround: '#4a2a18', hemiI: .9, sunI: 1.0, sunColor: '#ffd8a0', sunDir: [.4, .9, .8], exposure: 1.05, tint: '#ffe8c8', sky: false },
  grad: { ...CT.env, day: true },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
const lidOpen = (k) => { lid.position.set(.3 + .35 * k, 1.28 - .25 * k, -.4 + .1 * k); lid.rotation.z = -1.2 * k; };

// ===================== SHOTS =====================
// 0a — "Durante años, mi papá…" sunny kitchen, dad slips a folded note into the lunchbox
const tPap = T(0, 'papá'), tNot = T(0, 'nota'), tAlm = T(0, 'almuerzo');
S(0, tNot - .1, 'COC', 'coc', (t) => {
  only(COC, papa, nino); lidOpen(1); candle.visible = false; paper.visible = true; const k = ss(tPap, tNot, t); paper.position.set(.3, 1.6 - .34 * k, -.4 + (1 - k) * .3);
  papa.set(.9, 0, -.2); papa.draw({ face: 'smile', facing: -1, look: [-.6, -.4], armR: [-60, -70], t }); nino.set(-1.1, 0, .4); nino.draw({ face: 'sleep', facing: 1, armL: [20, 10], t });
  cam(v3(.2, 1.7, 3.6), v3(.2, 1.3, -.4), 44); lens = { focus: 3.8, blur: 6 };
  fx = (t) => TK.title(t, ['LA NOTA', 'DEL ALMUERZO'], tNot - .1, ['#ffffff', '#ffd23f'], 280, 110);
});
// 0b — "…una nota en el almuerzo." close-up: the note lands in the box, dad winks
S(tNot - .1, CUT(1), 'COC', 'coc', (t) => {
  only(COC, papa); lidOpen(1 - ss(tAlm, CUT(1), t)); paper.position.set(.3, 1.26, -.4);
  papa.set(.9, 0, -.2); papa.draw({ face: t > tAlm ? 'cheeky' : 'smile', facing: -1, look: [-.6, -.3], armR: [-60, -70], t });
  cam(v3(.7, 1.6, 1.4), v3(.4, 1.2, -.4), 40); lens = { focus: 1.9, blur: 10 };
  fx = (t) => note(W / 2 - 120, 560, 420, ['¡Que tengas', 'un gran día!'], backOut(tNot, tNot + .25, t), ss(tNot + .1, tAlm + .4, t), { size: 52, rot: -.06 });
});
// 1 — "Todos los días." calendar pages fly, each with a note
S(CUT(1), CUT(2), 'COC', 'coc', (t) => {
  only(COC, nino); lidOpen(0); nino.set(-.4, 0, .3); nino.draw({ face: 'happy', facing: 1, armR: [-40, -60], t });
  cam(v3(-.2, 1.4, 3.2), v3(-.2, 1.0, .1), 44); lens = { focus: 3.2, blur: 8 };
  fx = (t) => { TK.calendarRain(t, SEG(1) - .1, ['LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES']); F.pill('TODOS LOS DÍAS', W / 2, 360, 76, '#e8453c', SEG(1), t); };
});
// 2 — "Sin fallar uno." school desk: the kid opens his lunchbox, the note is there
const tFal = T(2, 'fallar');
S(CUT(2), CUT(3), 'CLASE', 'clase', (t) => {
  only(CLASE, nino, ami1); nino.set(.6, .22, .75); nino.draw({ face: 'smile', facing: -1, look: [0, -.6], ...SIT, armL: [70, 20], armR: [-70, -20], t }); ami1.set(-1.6, .22, .75); ami1.draw({ face: 'happy', facing: 1, ...SIT, t });
  cam(v3(.4, 1.5, 2.8), v3(.4, 1.0, .3), 44); lens = { focus: 2.6, blur: 8 };
  fx = (t) => { note(W / 2, 600, 360, ['¡Come todo,', 'campeón!'], backOut(SEG(2), SEG(2) + .25, t), 1, { size: 48, rot: .05 }); TK.stamp('SIN FALLAR UNO', W / 2, 340, 96, tFal, t, -.06, '#1fa86a'); };
});
// 3 — "Chistes malos, dibujitos, frases de ánimo." three notes fan in
const tChi = T(3, 'chistes'), tDib = T(3, 'dibujitos'), tAni = T(3, 'ánimo');
S(CUT(3), CUT(4), 'CLASE', 'clase', (t) => {
  only(CLASE, nino); nino.set(.6, .22, .75); nino.draw({ face: t > tAni ? 'smile' : 'bored', facing: -1, look: [0, -.4], ...SIT, t });
  cam(v3(1.2, 1.3, 2.6), v3(.6, 1.1, .6), 46); lens = { focus: 2, blur: 12 };
  fx = (t) => { note(300, 520, 380, ['¿Qué le dijo un pez', 'a otro? ¡NADA!'], backOut(tChi, tChi + .25, t), 1, { size: 36, rot: -.12, sign: false });
    if (t > tDib) { note(W - 300, 760, 360, [' ', ' '], backOut(tDib, tDib + .25, t), 1, { size: 40, rot: .1, sign: false }); doodle(W - 300, 750, .9, 'sun', backOut(tDib + .1, tDib + .3, t)); }
    note(W / 2, 1000, 400, ['¡Tú puedes', 'con todo!'], backOut(tAni - .05, tAni + .2, t), 1, { size: 52, rot: -.03 }); };
});
// 4 — "Yo me burlaba…" eye-roll with the friends
S(CUT(4), CUT(5), 'CLASE', 'clase', (t) => {
  only(CLASE, nino, ami1, ami2); nino.set(.6, .22, .75); nino.draw({ face: 'smug', facing: -1, look: [-.5, .2], ...SIT, armR: [-150, -40], t });
  ami1.set(-1.6, .22, .75); ami1.draw({ face: 'grin', facing: 1, ...SIT, t }); ami2.set(-.5, 0, -.4); ami2.draw({ face: 'happy', facing: 1, armL: [40, 30], t });
  cam(v3(-.4, 1.6, 3.6), v3(-.4, 1.0, .3), 46); lens = { focus: 3.6, blur: 6 };
  fx = (t) => { F.pill('JA, JA', 230, 560, 66, '#ff7a1a', SEG(4) + .1, t); F.pill('¿UNA NOTITA?', W - 270, 640, 58, '#7a3ad8', SEG(4) + .35, t); };
});
// 5 — "pero las guardaba todas." bedroom at night: the note goes into a shoebox full of them
const tGua = T(5, 'guardaba');
S(CUT(5), CUT(6), 'CUARTO', 'cuarto', (t) => {
  only(CUARTO, nino); nino.set(-2.1, 0, -1.2); nino.draw({ face: 'content', facing: -1, look: [-.6, -.5], armL: [70, 30], t });
  cam(v3(-1.6, 1.5, 1.2), v3(-2.5, 1.1, -2.0), 44); lens = { focus: 2.3, blur: 9 };
  fx = (t) => { const [x, y] = TK.toScreen(-2.6, 1.5, -2.2); glow(x, y, 300, ss(tGua, tGua + .4, t)); F.pill('LAS GUARDABA TODAS', W / 2, 360, 64, '#f2a03a', tGua, t); TK.sticker('♥', x + 150, y - 160, 110, '#e8453c', T(5, 'todas'), t, .1); };
});
// 6a — "Cuando cumplí quince," candles, a cake with 15
const tQui = T(6, 'quince'), tMur = T(6, 'murió');
S(CUT(6), tMur - .25, 'COC', 'luto', (t) => {
  only(COC, teen, papa); lidOpen(0); candle.visible = true; teen.set(-.6, 0, .3); teen.draw({ face: 'happy', facing: 1, t }); papa.set(.9, 0, -.2); papa.draw({ face: 'sad', facing: -1, look: [-.6, 0], t });
  cam(v3(0, 1.7, 3.8), v3(.1, 1.3, -.2), 44); lens = { focus: 3.8, blur: 6 };
  fx = (t) => TK.stamp('15', W / 2, 400, 200, tQui - .05, t, -.08, '#ff5fa2');
});
// 6b — "…mi papá murió." the same kitchen, dark, only the photo and the candle
S(tMur - .25, CUT(7), 'COC', 'luto', (t) => {
  only(COC, teen); candle.visible = true; teen.set(1.6, 0, -1.6); teen.draw({ face: 'crying', facing: 1, look: [.5, .5], sticker: 'tear', stickerK: 1, t });
  cam(v3(1.3, 2.0, 1.4), v3(2.0, 2.0, -2.8), 42); lens = { focus: 3.2, blur: 8 };
  fx = (t) => { const [x, y] = TK.toScreen(1.0, 1.25, -.9); glow(x, y, 160, .8 + .2 * Math.sin(t * 13)); ctx.save(); ctx.fillStyle = 'rgba(10,10,30,.35)'; ctx.fillRect(0, 0, W, H); ctx.restore(); };
});
// 7 — "Pero a la mañana siguiente…" empty sunny kitchen, the teen alone with the lunchbox
S(CUT(7), CUT(8), 'COC', 'coc', (t) => {
  only(COC, teen); lidOpen(0); candle.visible = false; teen.set(-.2, 0, .5); teen.draw({ face: 'sad', facing: 1, look: [.4, -.6], armR: [-40, -50], t });
  cam(v3(-.9, 1.6, 3.2), v3(.1, 1.2, -.2), 44); lens = { focus: 3.4, blur: 6 };
  fx = (t) => Q.timeCard('A LA MAÑANA SIGUIENTE', SEG(7), t, { size: 60 });
});
// 8 — "había una nota." the lid opens: a note, glowing
const tHab = T(8, 'nota');
S(CUT(8), CUT(9), 'COC', 'coc', (t) => {
  only(COC, teen); const k = ss(SEG(8) - .2, SEG(8) + .3, t); lidOpen(k); paper.position.set(.3, 1.04, -.4);
  teen.set(-.3, 0, .2); teen.draw({ face: t > tHab ? 'shock' : 'sad', facing: 1, look: [.6, -.5], sticker: t > tHab ? 'exclaim' : null, stickerK: 1.2, t });
  cam(v3(.5, 1.75, 1.1), v3(.25, 1.0, -.4), 42); lens = { focus: 1.6, blur: 12 };
  fx = (t) => { const [x, y] = TK.toScreen(.3, 1.1, -.4); glow(x, y, 320, k); note(W / 2, 600, 380, ['¡Buenos días,', 'campeón!'], backOut(tHab, tHab + .25, t), 1, { size: 50 }); };
});
// 9 — "Y al otro día también." day cards flip: another note
S(CUT(9), CUT(10), 'COC', 'coc', (t) => {
  only(COC, teen); lidOpen(1); teen.set(-.3, 0, .2); teen.draw({ face: 'worried', facing: 1, look: [.6, -.5], t });
  cam(v3(-.6, 1.6, 2.4), v3(.1, 1.1, -.3), 44); lens = { focus: 2.6, blur: 8 };
  fx = (t) => { Q.dayCard(2, SEG(9) - .05, t, { y: 340, bg: '#3a7fd8' }); note(W / 2, 760, 380, ['¡Hoy va a ser', 'un día genial!'], backOut(SEG(9) + .3, SEG(9) + .55, t), 1, { size: 46, rot: .05 }); };
});
// 10 — "Misma letra." two notes side by side, the same handwriting circled
S(CUT(10), CUT(11), 'COC', 'coc', (t) => {
  only(COC, teen); lidOpen(1); teen.set(-.3, 0, .2); teen.draw({ face: 'suspicious', facing: 1, look: [.6, -.5], t });
  cam(v3(-.2, 1.9, 1.6), v3(-.3, 1.7, .2), 40); lens = { focus: 1.5, blur: 12 };
  fx = (t) => { ctx.save(); ctx.fillStyle = 'rgba(20,15,10,.35)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    note(W / 2 - 220, 640, 380, ['¡Come todo,', 'campeón!'], backOut(SEG(10) - .1, SEG(10) + .15, t), 1, { size: 44, rot: -.08, paper: '#efe2c0' }); note(W / 2 + 220, 700, 380, ['¡Buenos días,', 'campeón!'], backOut(SEG(10), SEG(10) + .25, t), 1, { size: 44, rot: .07 });
    const a = ss(SEG(10) + .3, SEG(10) + .6, t); if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = 9; ctx.strokeStyle = '#e8263a'; for (const [x, y] of [[W / 2 - 220, 680], [W / 2 + 220, 740]]) { ctx.beginPath(); ctx.ellipse(x, y, 170, 50, 0, 0, 7); ctx.stroke(); } ctx.restore(); }
    F.pill('MISMA LETRA', W / 2, 360, 80, '#e8263a', SEG(10) + .2, t); };
});
// 11 — "Pensé que era mi mamá imitándolo." mom at the stove; teen looks at her sideways, thought bubble
const tMam = T(11, 'mamá');
S(CUT(11), CUT(12), 'COC', 'coc', (t) => {
  only(COC, teen, mama); lidOpen(0); mama.set(-1.9, 0, -1.2); mama.draw({ face: 'content', facing: 1, look: [.4, -.3], armR: [-60, -40], t }); teen.set(-.4, 0, 1.3); teen.draw({ face: 'suspicious', facing: -1, look: [-.8, 0], t });
  cam(v3(-.9, 1.8, 5.8), v3(-1.1, 1.3, -.5), 50); lens = { focus: 5.4, blur: 5 };
  fx = (t) => { if (t > tMam - .2) { const [x, y] = Q.headTop(teen, .3); TK.thought('', x - 60, y - 140, .9 * backOut(tMam - .2, tMam + .1, t), t); X.hand(ctx, '¿mamá?', x - 60, y - 140, 50, ss(tMam, tMam + .4, t)); } F.pill('IMITÁNDOLO', W / 2, 360, 70, '#c84a8a', T(11, 'imitándolo'), t); };
});
// 12 — "Nunca le pregunté." the teen turns away; the mom watches him go
S(CUT(12), CUT(13), 'COC', 'coc', (t) => {
  only(COC, teen, mama); lidOpen(0); const k = ss(SEG(12), CUT(13), t); teen.set(.6 + k * 2.2, 0, .4 + k * .8); teen.draw({ face: 'sad', facing: 1, ...E.walkPose(t), t }); mama.set(-2.4, 0, -1.4); mama.draw({ face: 'sad', facing: 1, look: [.8, 0], t });
  cam(v3(-2.0, 1.7, 2.6), v3(-1.6, 1.4, -1.0), 44); lens = { focus: 2.8, blur: 7 };
  fx = (t) => F.pill('NUNCA LE PREGUNTÉ', W / 2, 360, 66, '#1a1a22', SEG(12), t);
});
// 13 — "El día de mi graduación encontré la última." snowy town, banner, caps, confetti
const tGra = T(13, 'graduación'), tUlt = T(13, 'última');
S(CUT(13), CUT(14), 'PUEBLO', 'grad', (t) => {
  only(PUEBLO, teen, mama, ami1, ami2); teen.set(0, 0, 0); teen.draw({ face: 'happy', facing: 1, armR: [-150, -20], t }); mama.set(-.6, 0, 1.4); mama.draw({ face: 'love', facing: 1, armL: [100, 20], t });
  ami1.set(1.2, 0, -1.3); ami1.draw({ face: 'grin', facing: -1, armL: [150, 10], t }); ami2.set(.9, 0, 1.9); ami2.draw({ face: 'happy', facing: -1, t });
  cam(v3(-7, 2.4, .6), v3(2, 2.3, -.1), 50); lens = { focus: 7, blur: 3 };
  fx = (t) => { confetti(t, 1); for (const c of [teen, ami1, ami2]) mortar(c, t); if (t > tUlt - .15) note(W / 2, 640, 340, ['La última'], backOut(tUlt - .15, tUlt + .1, t), 1, { size: 50, sign: false, ratio: .5 }); };
});
// 14 — "Decía:" close-up of the teen unfolding the note
S(CUT(14), CUT(15), 'PUEBLO', 'grad', (t) => {
  only(PUEBLO, teen); teen.set(0, 0, 0); teen.draw({ face: 'awe', facing: 1, look: [0, -.6], armL: [70, 20], armR: [-70, -20], t });
  cam(v3(-2.0, 1.9, .3), v3(0, 1.85, 0), 40); lens = { focus: 2, blur: 12 };
  fx = (t) => { mortar(teen, t); };
});
// 15-18 — the note writes itself; flashback cuts to dad, ill, writing a thousand notes
const LTR = ['Si lees esto, ya', 'terminaste el colegio.', 'Escribí mil notas', 'antes de irme.', 'Esta es la última.', 'Estoy orgulloso', 'de ti.'];
const tMil = T(16, 'mil'), tEnf = T(16, 'enfermo');
S(CUT(15), CUT(16), 'PUEBLO', 'grad', (t) => {
  only(PUEBLO, teen); teen.set(0, 0, 0); teen.draw({ face: 'awe', facing: 1, look: [0, -.6], armL: [70, 20], armR: [-70, -20], t });
  cam(v3(-2.6, 2.05, .4), v3(0, 2.15, 0), 40); lens = { focus: 2.6, blur: 14 };
  fx = (t) => { ctx.save(); ctx.fillStyle = 'rgba(20,15,10,.4)'; ctx.fillRect(0, 0, W, H); ctx.restore(); note(W / 2, 560, 820, LTR.slice(0, 2), 1, ss(SEG(15), CUT(16), t), { size: 64, ratio: .5, sign: false }); };
});
S(CUT(16), CUT(17), 'ESTUDIO', 'sepia', (t) => {
  only(ESTUDIO, papa); const k = ss(SEG(16), CUT(17), t); stacks.forEach((s, i) => s.visible = i < 2 + k * 5);
  papa.set(-2.6, .22, -1.4); papa.draw({ face: t > tEnf ? 'sad' : 'content', facing: -1, look: [-.3, -.6], ...SIT, armL: [70, 10], armR: [-60 + Math.sin(t * 14) * 10, -30], sticker: 'sweat', stickerK: 1, t });
  cam(v3(-1.3, 1.9, 1.7), v3(-2.8, 1.7, -1.8), 44); lens = { focus: 2.8, blur: 8 };
  fx = (t) => { TK.sepiaFrame(t); F.pill('ENFERMO', 260, 520, 64, '#8a5a2a', tEnf, t); if (t > tMil - .1) E.bigText('1.000 NOTAS', W / 2, 360, 120, { color: '#ffd23f', stroke: INK, scale: backOut(tMil - .1, tMil + .15, t), rot: -.04 }); };
});
S(CUT(17), CUT(19), 'PUEBLO', 'grad', (t) => {
  only(PUEBLO, teen, mama); teen.set(0, 0, 0); const tOrg = T(18, 'orgulloso'); teen.draw({ face: t > tOrg ? 'crying' : 'awe', facing: 1, look: [0, -.5], armL: [70, 20], armR: [-70, -20], sticker: t > tOrg ? 'tear' : null, stickerK: 1, t });
  mama.set(.9, 0, 1.2); mama.draw({ face: 'crying', facing: -1, look: [-.6, 0], t });
  const k = easeOut(CUT(17), CUT(19), t); cam(v3(lerp(-2.4, -3.0, k), 2.0, lerp(.2, .6, k)), v3(.3, 2.05, .4), 44); lens = { focus: 3.4, blur: 10 };
  fx = (t) => { ctx.save(); ctx.fillStyle = 'rgba(20,15,10,.4)'; ctx.fillRect(0, 0, W, H); ctx.restore(); note(W / 2, 560, 820, LTR.slice(4), 1, ss(SEG(17), T(18, 'ti') + .3, t), { size: 70, ratio: .55 }); if (t > tOrg) doodle(W / 2 - 280, 720, .7, 'heart', backOut(tOrg, tOrg + .2, t)); };
});
// 19 — "Él nunca se perdió un solo día." the shoebox, a thousand notes; teen holds the last one to his chest
const tSol = T(19, 'solo');
S(CUT(19), END, 'CUARTO', 'cuarto', (t) => {
  only(CUARTO, teen); teen.set(-2.0, 0, -1.0); teen.draw({ face: 'content', facing: -1, look: [-.6, -.5], armL: [140, -40], armR: [-140, 40], t });
  const k = easeOut(CUT(19), END, t); cam(v3(lerp(-1.4, -1.0, k), lerp(1.5, 2.0, k), lerp(1.4, 2.4, k)), v3(-2.4, 1.2, -1.8), 44); lens = { focus: 3, blur: 8 };
  fx = (t) => { const [x, y] = TK.toScreen(-2.6, 1.5, -2.2); glow(x, y, 380, 1); X.rays(t, .2, W / 2, -100); E.bigText('NI UN SOLO DÍA', W / 2, 360, 110, { color: '#ffffff', stroke: INK, scale: backOut(tSol - .1, tSol + .15, t), rot: -.03 }); TK.blackout(ss(END - .5, END, t)); };
});

E.run({
  duration: END, sets: { COC, CLASE, CUARTO, ESTUDIO, PUEBLO }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 30); L.cine(shot.env.day ? L.RICKS_DAY : L.RICKS); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true, amp: 2.4, period: 1.2 } }, xfade: 3 / 30,
});
