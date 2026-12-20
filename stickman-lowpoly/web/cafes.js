// ¿POR QUÉ COMPRABA DOS CAFÉS CADA MAÑANA? — guion del usuario (historia con giro, 2026-12-20), cartoon 3D, cuerpo v2 con
// ropa variada, cámara y grado RicksClips medidos (encuadre keep), narrador Jorge, 60 fps.
// Escenarios: la cafetería de barrio (mostrador, máquina, pizarra), el centro colonial por la mañana (los vecinos, la
// esquina del edificio con el guardia) y el recuerdo en sepia de 2006: el carro en llamas en esa misma esquina.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
const { T, CUT, SEG, SEGE, END, WD } = await K.timing('cafes');

// ---------- colonial street (the corner) ----------
const CT = TK.city({ kind: 'colonial', seed: 6 }); const CI = CT.G; const SY = .25, SW = -5.8;
const bsign = TK.board(512, 140, 2.6, (g, w, h) => { g.fillStyle = '#1f3a5a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); TK.text(g, 'EDIFICIO SOL', w / 2, h / 2 + 5, 62, '#ffffff'); });
bsign.position.set(2.6, 3.4, -7.45); CI.add(bsign);
const booth = new THREE.Group(); booth.position.set(3.9, SY, SW - .9); CI.add(booth);
{ const b = L.rbox(1.0, 2.1, 1.0, .06, '#e8e4d8', 'plaster'); b.position.y = 1.05; booth.add(b); const r = L.rbox(1.2, .1, 1.2, .04, '#1f3a5a', 'metal'); r.position.y = 2.15; booth.add(r);
  const wdw = L.pbox(.7, .5, .02, '#9fd0f0', 'grain', { rough: .1 }); wdw.position.set(0, 1.4, .51); booth.add(wdw); }
const pole = new THREE.Group(); pole.position.set(-1.6, SY, SW + 1.3); CI.add(pole);
{ const p = L.pmesh(new THREE.CylinderGeometry(.08, .1, 4.2, 12), L.paint('#3a3e46', 'metal')); p.position.y = 2.1; pole.add(p); const a = L.pbox(.9, .06, .06, '#3a3e46', 'metal'); a.position.set(.4, 4.1, 0); pole.add(a);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff4c8', toneMapped: false })); bulb.position.set(.8, 4.0, 0); pole.add(bulb); }
const wreck = X.makeCar('#b8342a'); wreck.position.set(-2.6, 0, SW + 3.6); wreck.rotation.y = .5; wreck.rotation.z = .05; CI.add(wreck); wreck.visible = false;

// ---------- the neighbourhood café ----------
const RO = TK.room({ wall: '#f0d8b0', wall2: '#e8c89a', floor: '#6a4a30', door: '#3a6a5a', lampI: 6 }); const CF = RO.G; RO.bed.visible = false; RO.desk.visible = false;
{ const { g, t } = RO.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#ffd8a0'); gr.addColorStop(1, '#fff4e0'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  E.srand(9); for (let i = 0; i < 7; i++) { const x = i * 38 - 4, h = E.rr(80, 140); g.fillStyle = ['#f2a65a', '#5ab8c8', '#f4d23a', '#e8604a', '#8ac84a'][i % 5]; g.fillRect(x, 256 - h, 34, h); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x + 8, 256 - h + 20, 16, 22); } t.needsUpdate = true; }
RO.win.position.x = -2.6;
const counter = new THREE.Group(); counter.position.set(1.2, 0, -1.6); CF.add(counter);
{ const b = L.rbox(4.4, 1.0, .8, .04, '#8a5a34', 'wood'); b.position.y = .5; counter.add(b); const tp = L.rbox(4.5, .06, .9, .02, '#e8e0d0', 'stone'); tp.position.y = 1.03; counter.add(tp);
  const reg = L.rbox(.45, .3, .35, .04, '#2a2c34', 'metal'); reg.position.set(-1.2, 1.2, .05); counter.add(reg); const scr = L.pbox(.36, .14, .01, '#7fe0a0', 'grain', { rough: .1 }); scr.position.set(-1.2, 1.28, .225); counter.add(scr);
  const mc = L.rbox(.7, .7, .5, .06, '#c8ced6', 'metal', { metal: .6, rough: .3 }); mc.position.set(1.3, 1.4, -.1); counter.add(mc);
  for (let i = 0; i < 5; i++) { const c = L.pmesh(new THREE.CylinderGeometry(.05, .04, .12, 12), L.paint('#ffffff', 'grain')); c.position.set(.2 + i * .14, 1.12, .2); counter.add(c); } }
const menu = TK.board(512, 360, 2.4, (g, w, h) => { g.fillStyle = '#20282a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a5a34'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); TK.text(g, 'CAFÉ', w / 2, 70, 64, '#ffffff');
  [['Tinto', '1,50'], ['Con leche', '2,00'], ['Pan', '1,00']].forEach(([a, b], i) => { TK.text(g, a, 150, 160 + i * 70, 40, '#f4e8c8'); TK.text(g, b, 400, 160 + i * 70, 40, '#ffd23f'); }); });
menu.position.set(1.4, 3.3, -2.86); CF.add(menu);
const cfLt = new THREE.PointLight('#ffe2b0', 8, 12, 1.3); cfLt.position.set(0, 4, .8); CF.add(cfLt);

// ---------- cast ----------
const LK = castLooks('cafes', [{ g: 'm', age: 'old', hat: 1, hatKind: 'bucket', outfit: 'sweater' }, { g: 'f', hat: 1, hatKind: 'visor', outfit: 'apron' }, { g: 'm', hat: 1, hatKind: 'cap', outfit: 'police' },
  { g: 'f', age: 'old', hat: 0, outfit: 'dress' }, { g: 'm', age: 'old', hat: 1, outfit: 'polo' }]);
const abuelo = new Toon({ shirt: '#7a9a6a', pants: '#5a5048', ...LK[0], hatColor: '#c8b890', glasses: true, beard: LK[0].hair.color, h: 1.68, seed: 51 });
const abueloJ = new Toon({ shirt: '#6a7a9a', pants: '#3a3a44', hair: { color: '#4a3424', style: LK[0].hair.style === 'bald' ? 'short' : LK[0].hair.style }, glasses: true, h: 1.74, seed: 51 }); // the same man in 2006
const cajera = new Toon({ shirt: '#e86a8a', pants: '#3a3a4a', ...LK[1], outfitColor: '#5a3a24', h: 1.64, seed: 53 });
const guardia = new Toon({ shirt: '#5a6a8a', pants: '#2a3044', ...LK[2], hatColor: '#1f2a44', outfitColor: '#3a4a6a', h: 1.82, seed: 55 });
const guardiaJ = new Toon({ shirt: '#e8a03a', pants: '#3a4a6a', hair: LK[2].hair, outfit: 'tee', print: 'star', printCol: '#ffffff', h: 1.82, seed: 55 }); // the young man in 2006
const vec1 = new Toon({ shirt: '#a86ac8', pants: '#3a3a44', ...LK[3], outfitColor: '#a86ac8', h: 1.6, seed: 57 });
const vec2 = new Toon({ shirt: '#3fb39b', pants: '#4a4a3a', ...LK[4], beard: LK[4].hair.color, h: 1.72, seed: 59 });
const cast = [abuelo, abueloJ, cajera, guardia, guardiaJ, vec1, vec2];
const only = (set, ...vis) => { wreck.visible = false; cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); }); };
// paper cups (J.arms[0] = armR, J.arms[1] = armL)
function cup2d(g, x, y, s = 1, rot = 0, label = null) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.lineWidth = 6; g.strokeStyle = INK;
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-20, -30); g.lineTo(20, -30); g.lineTo(15, 30); g.lineTo(-15, 30); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#8a5a34'; g.fillRect(-19, -8, 38, 16); g.strokeRect(-19, -8, 38, 16); g.fillStyle = '#3a2a1a'; g.beginPath(); g.roundRect(-24, -40, 48, 12, 4); g.fill(); g.stroke();
  if (label) TK.text(g, label, 0, 0, 14, '#ffffff'); g.restore(); }
const cups = (n = 2) => (g, J) => { const [x, y] = J.arms[0][2]; cup2d(g, x, y - 26); if (n > 1) { const [x2, y2] = J.arms[1][2]; cup2d(g, x2, y2 - 26); } };
const cupL = (g, J) => { const [x, y] = J.arms[1][2]; cup2d(g, x, y - 26); };
// the big cup in close-up: rotates to show the handwriting on its back
function bigCup(x, y, s, turn, write, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const sx = Math.cos(turn * Math.PI);
  ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.save(); ctx.scale(1, 1);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(-210, -300); ctx.lineTo(210, -300); ctx.lineTo(160, 300); ctx.lineTo(-160, 300); ctx.closePath(); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#2a1e14'; E.roundRect(-240, -380, 480, 90, 24); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.scale(Math.abs(sx), 1);
  if (sx > 0) { ctx.fillStyle = '#8a5a34'; ctx.fillRect(-195, -80, 390, 150); ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.strokeRect(-195, -80, 390, 150); TK.text(ctx, 'CAFÉ', 0, 0, 70, '#ffffff'); }
  else { X.hand(ctx, 'Gracias', 0, -110, 96, clamp(write * 2), '#2a2a6a'); X.hand(ctx, 'por 2006', 0, 30, 96, clamp(write * 2 - 1), '#a8262c');
    if (write > .95) { ctx.fillStyle = '#e8263a'; ctx.beginPath(); const hx = 0, hy = 170, r = 34 * (1 + .08 * Math.sin(t * 8)); ctx.moveTo(hx, hy + r); ctx.bezierCurveTo(hx - 2 * r, hy - .2 * r, hx - r, hy - 1.6 * r, hx, hy - .6 * r); ctx.bezierCurveTo(hx + r, hy - 1.6 * r, hx + 2 * r, hy - .2 * r, hx, hy + r); ctx.fill(); } }
  ctx.restore(); ctx.restore(); }
function flames(x, y, s, t, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 7; i++) { const fx = (i - 3) * 46, hh = 150 + 60 * Math.sin(t * 13 + i * 2) + (3 - Math.abs(i - 3)) * 40; const gr = ctx.createLinearGradient(0, 0, 0, -hh);
    gr.addColorStop(0, '#ffef80'); gr.addColorStop(.45, '#ff8a2a'); gr.addColorStop(1, 'rgba(255,40,10,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(fx - 36, 0); ctx.quadraticCurveTo(fx - 30, -hh * .6, fx + Math.sin(t * 9 + i) * 14, -hh); ctx.quadraticCurveTo(fx + 30, -hh * .6, fx + 36, 0); ctx.closePath(); ctx.fill(); }
  ctx.restore(); }

const ENV = {
  calle: { ...CT.env, exposure: 1.06 },
  cafe: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe8c8', hemiGround: '#6a4a30', hemiI: 1.1, sunI: 1.3, sunColor: '#fff0d8', sunDir: [.4, 1, .8], exposure: 1.1, tint: '#fff4e6' },
  sepia: { ...CT.env, skyTop: '#6a5a4a', skyBot: '#e0c8a0', fog: ['#d0b890', 40, 200], hemiSky: '#ffe8c8', hemiGround: '#8a7050', hemiI: 1.05, sunI: 1.3, sunColor: '#ffd8a0', sunDir: [-.7, .5, .6], exposure: 1.08, tint: '#ffe8c8' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], sepia: !!o.sepia, update: (t, lt) => { fx = () => {}; update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
const GX = 3.0, GZ = SW - .4; // the guard's spot by the building door

// ===================== SHOTS =====================
// 0 — "Durante quince años compró dos cafés cada mañana…" at the counter, the cashier hands him two cups
const tQui = T(0, 'quince'), tDos = T(0, 'dos');
S(0, CUT(1), 'CF', 'cafe', (t) => {
  only(CF, abuelo, cajera); cajera.set(.4, 0, -2.3); cajera.draw({ face: 'smile', facing: 1, look: [.4, 0], armR: [-80, -60], t });
  abuelo.set(1.0, 0, -.5); abuelo.draw({ face: 'content', facing: -1, look: [-.4, 0], armR: [-60, -50], armL: [60, 50], extra: t > tDos ? cups(2) : null, back: false, t });
  const k = easeOut(0, CUT(1), t); cam(v3(lerp(.2, .5, k), lerp(2.2, 1.9, k), lerp(5.4, 4.4, k)), v3(.7, 1.5, -1.3), 46); lens = { focus: 4, blur: 6 };
  fx = (t) => { TK.title(t, ['¿POR QUÉ', 'DOS CAFÉS?'], SEG(1) + .3, ['#ffffff', '#ffd23f'], 280, 112); if (t > tQui) F.pill('15 AÑOS', W / 2, 560, 70, '#8a5a34', tQui, t); };
});
// 1 — "¡y nadie sabía para quién era el segundo!" two cups in close-up, the second one with a question mark
S(CUT(1), CUT(2), 'CF', 'cafe', (t) => {
  only(CF, abuelo); abuelo.set(1.0, 0, -.5); abuelo.draw({ face: 'smile', facing: -1, look: [0, .5], t });
  const k = easeOut(CUT(1), CUT(2), t); cam(v3(1.0, 1.5, lerp(3.0, 2.5, k)), v3(1.0, 1.3, -.5), 42); lens = { focus: 2.8, blur: 10 };
  fx = (t) => { { const k = backOut(SEG(1) - .1, SEG(1) + .2, t); cup2d(ctx, W / 2 - 200, 820, 4 * k, -.08); cup2d(ctx, W / 2 + 200, 820, 4 * backOut(T(1, 'segundo') - .3, T(1, 'segundo'), t), .08); } F.pill('CAFÉ 1', W / 2 - 220, 330, 64, '#1fa86a', SEG(1), t); F.pill('CAFÉ 2', W / 2 + 220, 330, 64, '#e8453c', T(1, 'segundo') - .2, t); E.bigText('?', W / 2 + 300, 560, 200, { color: '#ffd23f', stroke: INK, scale: backOut(T(1, 'segundo'), T(1, 'segundo') + .25, t), rot: .1 }); };
});
// 2 — "La cajera pensaba que era para su esposa fallecida." the cashier dreaming up a sad story
const tEsp = T(2, 'esposa');
S(CUT(2), CUT(3), 'CF', 'cafe', (t) => {
  only(CF, cajera); cajera.set(-.9, 0, -2.3); cajera.draw({ face: 'sad', facing: 1, look: [.5, -.4], armL: [130, 60], t });
  const k = easeOut(CUT(2), CUT(3), t); cam(v3(lerp(-1.4, -1.1, k), 2.0, lerp(.6, 0, k)), v3(-.9, 1.75, -2.3), 42); lens = { focus: 2, blur: 12 };
  fx = (t) => { Q.thinkText('¿PARA SU\nESPOSA?', W / 2 + 170, 430, 58, SEG(2) + .1, t); if (t > tEsp) { ctx.save(); ctx.globalAlpha = ss(tEsp, tEsp + .3, t); E.bigText('♥', W / 2 + 170, 610, 120, { color: '#8a8a9a', stroke: INK, rot: .1 }); ctx.restore(); } };
});
// 3 — "Los vecinos decían que estaba perdiendo la memoria." neighbours whispering on the sidewalk
S(CUT(3), CUT(4), 'CI', 'calle', (t) => {
  only(CI, vec1, vec2); vec1.set(-.5, SY, SW + .4); vec1.draw({ face: 'cheeky', facing: 1, look: [.5, 0], armL: [120, 60], headTilt: 8, t }); vec2.set(.4, SY, SW + .4); vec2.draw({ face: 'suspicious', facing: -1, look: [-.5, 0], armR: [-60, -80], t });
  cam(v3(.1, 1.7, SW + 4.6), v3(0, 1.6, SW + .4), 44); lens = { focus: 4.2, blur: 6 };
  fx = (t) => { X.speech('…PERDIENDO\nLA MEMORIA', W / 2, 420, 60, T(3, 'perdiendo') - .1, t, { tail: -1 }); const k = ss(T(3, 'memoria'), T(3, 'memoria') + .3, t); if (k > 0) { ctx.save(); ctx.translate(W / 2 + 300, 640); ctx.rotate(t * 4); ctx.globalAlpha = k; ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 12; ctx.beginPath(); for (let a = 0; a < 18; a += .2) ctx.lineTo(Math.cos(a) * a * 4, Math.sin(a) * a * 4); ctx.stroke(); ctx.restore(); } };
});
// 4 — "Pero un día lo siguió." the cashier peeks from behind the lamp post; he walks ahead with the cups
S(CUT(4), CUT(5), 'CI', 'calle', (t) => {
  only(CI, cajera, abuelo); const k = ss(SEG(4) - .2, CUT(5) + .3, t);
  abuelo.set(lerp(.2, 1.4, k), SY, SW + .5); abuelo.draw({ face: 'content', facing: 1, back: true, ...E.walkPose(t, .6), armR: [-60, -50], armL: [60, 50], extra: cups(2), t });
  cajera.set(-1.85, SY, SW + 1.4); cajera.draw({ face: 'suspicious', facing: 1, look: [.8, 0], lean: 10, t });
  cam(v3(-3.0, 1.5, SW + 4.4), v3(-.4, 1.5, SW + .8), 46); lens = { focus: 3.6, blur: 7 };
  fx = (t) => F.pill('LO SIGUIÓ', W / 2, 330, 80, '#e86a8a', T(4, 'siguió') - .05, t);
});
// 5 — "El abuelo le dio el café a un guardia de seguridad…" the corner: he hands a cup to the guard
const tCaf = T(5, 'café'), tGua = T(5, 'guardia');
S(CUT(5), CUT(6), 'CI', 'calle', (t) => {
  only(CI, abuelo, guardia); const give = ss(tCaf - .1, tCaf + .3, t);
  abuelo.set(GX - 1.05, SY, GZ + .1); abuelo.draw({ face: 'smile', facing: 1, look: [.5, 0], armR: [-60, -50], armL: [lerp(60, 85, give), lerp(50, 70, give)], extra: give < .7 ? cups(2) : cups(1), t });
  guardia.set(GX, SY, GZ); guardia.draw({ face: 'think', facing: -1, look: [-.5, 0], armR: [-80, -60], extra: give > .7 ? (g, J) => cup2d(g, J.arms[0][2][0], J.arms[0][2][1] - 26) : null, t });
  const k = easeOut(CUT(5), CUT(6), t); cam(v3(lerp(2.4, 2.6, k), 1.9, GZ + lerp(6.0, 5.2, k)), v3(GX - .5, 1.55, GZ), 46); lens = { focus: 4.4, blur: 6 };
  fx = (t) => { if (t > tGua) { const [x, y] = Q.headTop(guardia, .35); F.pill('GUARDIA', x, y - 30, 56, '#1f2a44', tGua, t); } };
});
// 6 — "que ni siquiera sabía su nombre." the guard puzzled, question marks
S(CUT(6), CUT(7), 'CI', 'calle', (t) => {
  only(CI, guardia); guardia.set(GX, SY, GZ); guardia.draw({ face: 'think', facing: -1, look: [-.6, .1], armR: [-80, -60], extra: (g, J) => cup2d(g, J.arms[0][2][0], J.arms[0][2][1] - 26), headTilt: 8, t });
  const k = easeOut(CUT(6), CUT(7), t); cam(v3(GX - .5, 1.85, GZ + lerp(2.8, 2.2, k)), v3(GX, 1.9, GZ), 42); lens = { focus: 2.2, blur: 12 };
  fx = (t) => { X.speech('¿Y USTED\nQUIÉN ES?', W / 2 - 160, 420, 56, T(6, 'nombre') - .3, t, { tail: 1 }); E.bigText('?', W / 2 + 270, 560, 180, { color: '#ffd23f', stroke: INK, scale: backOut(SEG(6), SEG(6) + .25, t), rot: .12 }); };
});
// 7 — "Veinte años atrás, en esa misma esquina," sepia: the same corner, a red car crashed against the lamp post, smoke
const tVei = T(7, 'veinte');
S(CUT(7), CUT(8), 'CI', 'sepia', (t) => {
  only(CI); wreck.visible = true; const k = easeOut(CUT(7), CUT(8), t);
  cam(v3(lerp(2.6, 1.8, k), 3.0, SW + lerp(14.0, 12.4, k)), v3(-2.0, 1.4, SW + 3.0), 48); lens = { focus: 6, blur: 4 };
  fx = (t) => { const [x, y] = TK.toScreen(-2.6, 1.4, SW + 3.6); TK.smoke(x, y - 60, t, 1.2); TK.sepiaFrame(t, CUT(7)); TK.stampYear('HACE 20 AÑOS', W / 2, 380, tVei - .05, t); F.pill('LA MISMA ESQUINA', W / 2, 560, 58, '#7a3a14', T(7, 'esquina') - .1, t); };
}, { sepia: 1 });
// 8 — "alguien sacó a un hombre de un carro en llamas…" sepia: the young man drags the man away from the flames
const tLla = T(8, 'llamas');
S(CUT(8), CUT(9), 'CI', 'sepia', (t) => {
  only(CI, guardiaJ, abueloJ); wreck.visible = true; const k = ss(SEG(8), CUT(9), t);
  guardiaJ.set(lerp(-.9, .7, k), SY - .25, SW + 4.3); guardiaJ.draw({ face: 'strain', facing: -1, look: [-.5, .3], lean: 8, armR: [-120, -100], armL: [120, 100], ...E.walkPose(t, .4, .5), t });
  abueloJ.set(lerp(-1.6, 0, k), SY - .25, SW + 4.0); abueloJ.draw({ face: 'dizzy', facing: 1, lean: 18, armL: [150, 40], ...E.walkPose(t + .3, .4, .4), t });
  cam(v3(1.6, 1.7, SW + 10.4), v3(-.6, 1.1, SW + 3.8), 48, shake(t, SEG(8), .3, .4)); lens = { focus: 4.3, blur: 6 };
  fx = (t) => { let [x, y] = TK.toScreen(-2.6, 1.2, SW + 3.6); x = clamp(x, 180, W - 180); y = clamp(y, 500, 1100); flames(x, y + 60, 1.4, t); TK.smoke(x, y - 160, t, 1.4); TK.sepiaFrame(t, CUT(8)); if (t > tLla) F.pill('EN LLAMAS', W / 2, 330, 80, '#c84a1a', tLla, t); };
}, { sepia: 1 });
// 9 — "y se fue sin decir nada." sepia: the young man walks away down the street, back turned
S(CUT(9), CUT(10), 'CI', 'sepia', (t) => {
  only(CI, guardiaJ, abueloJ); wreck.visible = true; const k = ss(SEG(9) - .2, CUT(10) + .3, t);
  guardiaJ.set(lerp(1.0, 3.6, k), SY - .25, SW + 2.6); guardiaJ.draw({ face: 'neutral', facing: 1, back: true, ...E.walkPose(t, .7), t });
  abueloJ.set(-.2, SY + .2, SW + 3.6); abueloJ.draw({ face: 'sad', facing: 1, look: [.7, 0], legL: [85, -10], legR: [80, -10], t });
  cam(v3(-1.4, 1.5, SW + 7.2), v3(1.2, 1.3, SW + 2.8), 48); lens = { focus: 4.8, blur: 5 };
  fx = (t) => { TK.sepiaFrame(t, CUT(9)); F.pill('SIN DECIR NADA', W / 2, 330, 66, '#7a3a14', T(9, 'nada') - .15, t); };
}, { sepia: 1 });
// 10 — "Ese día, el guardia por fin giró el vaso." present: the big cup turns in his hand
const tGir = T(10, 'giró');
S(CUT(10), CUT(11), 'CI', 'calle', (t) => {
  only(CI, guardia); guardia.set(GX, SY, GZ); guardia.draw({ face: 'think', facing: -1, look: [0, .5], armR: [-80, -60], t });
  cam(v3(GX - .3, 1.9, GZ + 2.4), v3(GX, 1.8, GZ), 42); lens = { focus: 2.4, blur: 12 };
  fx = (t) => bigCup(W / 2, 780, .8 * backOut(SEG(10) - .05, SEG(10) + .2, t), ss(tGir, SEGE(10) + .2, t), 0, t);
});
// 11 — "Y leyó:" extreme close on his eyes
S(CUT(11), CUT(12), 'CI', 'calle', (t) => {
  only(CI, guardia); guardia.set(GX, SY, GZ); guardia.draw({ face: 'awe', facing: -1, look: [0, .6], t });
  const k = easeOut(CUT(11), CUT(12), t); cam(v3(GX - .1, 1.95, GZ + lerp(1.6, 1.2, k)), v3(GX, 2.0, GZ), 38); lens = { focus: 1.3, blur: 14 };
});
// 12 — "«Gracias por 2006»." the handwriting appears on the cup; the guard cries
const tGra = T(12, 'gracias');
S(CUT(12), CUT(13), 'CI', 'calle', (t) => {
  only(CI, guardia); guardia.set(GX, SY, GZ); guardia.draw({ face: 'crying', facing: -1, look: [0, .5], sticker: 'tear', stickerK: 1, t });
  cam(v3(GX - .3, 1.9, GZ + 2.6), v3(GX, 1.8, GZ), 42); lens = { focus: 2.6, blur: 12 };
  fx = (t) => bigCup(W / 2, 800, 1.0, 1, ss(tGra - .05, SEGE(12) + .1, t), t);
});
// 13 — "¿Tú habrías hecho lo mismo?" wide: the old man and the guard side by side with their coffees
S(CUT(13), END, 'CI', 'calle', (t) => {
  only(CI, abuelo, guardia); abuelo.set(GX - 1.0, SY, GZ + .1); abuelo.draw({ face: 'happy', facing: 1, look: [.5, 0], armL: [70, 60], extra: cupL, t });
  guardia.set(GX, SY, GZ); guardia.draw({ face: 'blissful', facing: -1, look: [-.5, 0], armR: [-80, -60], extra: (g, J) => cup2d(g, J.arms[0][2][0], J.arms[0][2][1] - 26), sticker: 'tear', stickerK: 1, t });
  const e = easeOut(CUT(13), END, t); cam(v3(lerp(2.4, 2.0, e), lerp(1.8, 2.6, e), GZ + lerp(4.4, 6.6, e)), v3(GX - .5, 1.6, GZ), 46); lens = { focus: 5, blur: 5 };
  fx = (t) => { F.pill('¿TÚ HABRÍAS HECHO', W / 2, 330, 62, '#141a3a', SEG(13), t); F.pill('LO MISMO?', W / 2, 440, 76, '#e8453c', T(13, 'mismo') - .1, t); TK.blackout(ss(END - .5, END, t)); };
});

E.run({
  duration: END, sets: { CI, CF }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 30); L.cine(shot.set === 'CI' && !shot.sepia ? L.RICKS_DAY : L.RICKS); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true, amp: 2.4, period: 1.2 } }, xfade: 3 / 30,
});
