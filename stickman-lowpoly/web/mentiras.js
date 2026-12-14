// LAS TRES MENTIRAS — guion del usuario (historia con giro), cartoon 3D, cuerpo v2, 60 fps,
// cámara y grado RicksClips medidos, narrador Jorge. Escenarios: barrio europeo de día (todos con su contador),
// la cocina humilde (recuerdos en sepia), el cuarto de mamá (el certificado), una cafetería de noche (doble turno).
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as G3 from './giro3.js';
import * as G5 from './giro5.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
L.cine(L.RICKS);
const { T, CUT, SEG, END, WD } = await K.timing('mentiras');

// =============== sets ===============
const CE = TK.city({ kind: 'europea', seed: 12 }); const CALLE = CE.G;
const RO = TK.room({ wall: '#d8c09a', wall2: '#c8b08a', floor: '#8a6444', lampI: 5 }); const CASA = RO.G; RO.desk.visible = false; RO.win.position.y = 2.4;
{ const { g, t } = RO.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0a1030'); gr.addColorStop(1, '#2a3a6a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(180, 70, 22, 0, 7); g.fill(); t.needsUpdate = true; }
const kit = new THREE.Group(); CASA.add(kit);
const table = new THREE.Group(); table.position.set(-.6, 0, -1.0); kit.add(table);
{ const top = L.rbox(1.8, .08, 1.0, .03, '#a8743e', 'wood'); top.position.y = .82; table.add(top); for (const x of [-.8, .8]) for (const z of [-.4, .4]) { const lg = L.pbox(.07, .8, .07, '#7a4e2a', 'wood'); lg.position.set(x, .4, z); table.add(lg); } }
const plate = L.pmesh(new THREE.CylinderGeometry(.2, .15, .04, 20), L.paint('#f4f4f0', 'grain')); plate.position.set(-.3, .88, .15); table.add(plate);
const food = L.pmesh(new THREE.SphereGeometry(.13, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), L.paint('#e8b040', 'grain')); food.position.set(-.3, .9, .15); food.scale.y = .5; table.add(food);
const stove = L.rbox(1.0, .9, .7, .05, '#e8e4dc', 'metal'); stove.position.set(2.6, .45, -2.5); kit.add(stove);
const pot = L.pmesh(new THREE.CylinderGeometry(.24, .2, .3, 20, 1, true), L.paint('#8a8e96', 'metal', { metal: .6, rough: .4, side: THREE.DoubleSide })); pot.position.set(2.45, 1.06, -2.45); kit.add(pot);
const chairs = []; for (const x of [-1.1, -.3]) { const c = new THREE.Group(); c.position.set(x, 0, -1.95); c.rotation.y = Math.PI; kit.add(c); chairs.push(c); const s = L.rbox(.5, .06, .5, .02, '#8a5a34', 'wood'); s.position.y = .48; c.add(s); const b = L.rbox(.5, .6, .05, .02, '#8a5a34', 'wood'); b.position.set(0, .8, .24); c.add(b); for (const dx of [-.2, .2]) for (const dz of [-.2, .2]) { const lg = L.pbox(.04, .48, .04, '#6a4024', 'wood'); lg.position.set(dx, .24, dz); c.add(lg); } }
const box = L.rbox(.8, .45, .55, .04, '#b88a5a', 'grain'); box.position.set(1.7, .95, -.5); CASA.add(box);
// diner (night shift)
const RD = TK.room({ wall: '#2a6a7a', wall2: '#225a68', floor: '#e8e2d6', lampI: 7 }); const CAFE = RD.G; RD.bed.visible = false; RD.desk.visible = false; RD.win.position.set(-2.4, 2.6, -2.88);
{ const { g, t } = RD.sky.userData; g.fillStyle = '#0a0c20'; g.fillRect(0, 0, 256, 256); for (const [x, y, c] of [[60, 80, '#ff3ad1'], [180, 150, '#3ad1ff'], [110, 210, '#ffd23f']]) { g.fillStyle = c; g.fillRect(x - 30, y - 8, 60, 16); } t.needsUpdate = true; }
const bar = L.rbox(6, 1.05, .8, .05, '#d8262c', 'metal', { rough: .4 }); bar.position.set(.6, .52, -1.2); CAFE.add(bar);
const barTop = L.rbox(6.2, .07, 1.0, .03, '#f4f0e8', 'stone'); barTop.position.set(.6, 1.08, -1.2); CAFE.add(barTop);
const neon = TK.board(512, 160, 2.4, (g, w, h) => { g.fillStyle = '#0c0c18'; g.fillRect(0, 0, w, h); g.shadowColor = '#ff3ad1'; g.shadowBlur = 20; TK.text(g, 'ABIERTO 24 H', w / 2, h / 2 + 4, 76, '#ff7ae0'); }, { glow: true }); neon.position.set(1.6, 3.2, -2.86); CAFE.add(neon);
const clk = TK.board(256, 256, .8, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 50, 128 - 30); g.stroke(); g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 40); g.stroke(); TK.text(g, '2 AM', 128, 190, 34, '#d8262c'); });
clk.position.set(-.6, 3.3, -2.86); CAFE.add(clk);
for (const x of [-1.2, 0, 1.2, 2.4]) { const st = L.pmesh(new THREE.CylinderGeometry(.22, .22, .08, 16), L.paint('#d8262c', 'grain')); st.position.set(x, .75, -.3); CAFE.add(st); const pl = L.pbox(.06, .75, .06, '#c8ccd4', 'metal'); pl.position.set(x, .37, -.3); CAFE.add(pl); }

// =============== cast ===============
const LK = castLooks('mentiras', [{ g: 'm', hat: .3, outfit: 'hoodie' }, { g: 'f', hat: 0, outfit: 'sweater' }, 'm', { g: 'f', hat: 0 }, { g: 'm', hat: 1 }, { g: 'f', hat: 1 }]);
const yo = new Toon({ shirt: '#3a6ab8', pants: '#2a2a34', ...LK[0], h: 1.8, seed: 71 });
const nino = new Toon({ shirt: '#3a6ab8', pants: '#2a2a34', hair: { ...LK[0].hair, style: ['bowl', 'spiky', 'curly', 'messy', 'side'].includes(LK[0].hair.style) ? LK[0].hair.style : 'messy' }, outfit: 'tee', print: 'star', printCol: '#ffd23f', build: 'kid', seed: 71 });
const mama = new Toon({ shirt: '#c84a6a', pants: '#3a2a3a', ...LK[1], h: 1.68, seed: 73 });
const mamaT = new Toon({ shirt: '#c84a6a', pants: '#3a2a3a', ...LK[1], outfit: 'apron', h: 1.68, seed: 73 });
const mamaV = new Toon({ shirt: '#a85a7a', pants: '#3a2a3a', ...LK[1], hair: { ...LK[1].hair, color: '#d8d4cc' }, h: 1.62, seed: 73 });
const p1 = new Toon({ shirt: '#2a9a5a', pants: '#2a2a2a', ...LK[2], h: 1.82, seed: 75 }), p2 = new Toon({ shirt: '#f2a020', pants: '#3a3a5a', ...LK[3], h: 1.68, seed: 77 });
const p3 = new Toon({ shirt: '#7a3fd8', pants: '#2a2a34', ...LK[4], h: 1.76, seed: 79 }), p4 = new Toon({ shirt: '#e8453c', pants: '#2f3a5a', ...LK[5], outfit: 'puffer', h: 1.66, seed: 81 });
const cast = [yo, nino, mama, mamaT, mamaV, p1, p2, p3, p4];
const only = (set, ...vis) => { cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); }); };
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 8)) : 0;
const bl = E.blinkAt;
const SIT = { legL: [85, -10], legR: [80, -10] };
const kitchen = (on) => { kit.visible = on; RO.bed.visible = !on; box.visible = !on; };
const tagAt = (c, num, a = 1, o = {}) => { const p = c.sprite.position; const [x, y] = TK.toScreen(p.x + (o.dx ?? .25), p.y + (o.dy ?? .75), p.z); G5.numTag(x, y, num, a, o); };

const ENV = {
  calle: { ...CE.env, exposure: 1.05 },
  casa: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe8c8', hemiGround: '#5a3a24', hemiI: 1.0, sunI: 1.1, sunColor: '#fff0d8', sunDir: [.4, .9, .8], exposure: 1.1, tint: '#fff2e4' },
  noche: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#c0b8e0', hemiGround: '#2a2030', hemiI: .85, sunI: .7, sunColor: '#d0d0ff', sunDir: [.4, .9, .8], exposure: 1.15, tint: '#f0ecff' },
  cafe: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#d8f0ff', hemiGround: '#3a2a3a', hemiI: 1.0, sunI: 1.0, sunColor: '#f0f4ff', sunDir: [.4, .9, .8], exposure: 1.1, tint: '#f4f8ff' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; update(t, lt); }, hard: !!o.hard });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
const dim = (a = .35) => { ctx.save(); ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); };
const walkers = (t) => { const P = [[p1, -3, 1], [p2, 2.5, -1], [p3, -1.2, -1], [p4, 4, 1]]; P.forEach(([c, x0, d], i) => { const x = x0 + d * ((t * .9) % 6); c.set(x, .25, -4.9 - (i % 2) * .7); c.draw({ ...E.walkPose(t + i * .3, 1.6), face: ['smile', 'neutral', 'happy', 'smug'][i], facing: d, t }); }); return P; };

// ===================== SHOTS =====================
// 0a — "En mi mundo, todos nacemos con un…" a street where everyone has a glowing number at the wrist
const tNum = T(0, 'NÚMERO');
S(0, tNum - .1, 'CALLE', 'calle', (t, lt) => {
  only(CALLE, p1, p2, p3, p4); walkers(t);
  cam(v3(.6, 1.9, 3.2), v3(.4, 1.6, -5.2), 44); lens = { focus: 8.2, blur: 3 };
  fx = (t) => { [p1, p2, p3, p4].forEach((c, i) => tagAt(c, [57, 233, 4, 120][i], ss(.2 + i * .1, .5 + i * .1, t))); F.pill('EN MI MUNDO', W / 2, 320, 96, '#3a6ab8', 0, t); };
});
// 0b — "NÚMERO en la muñeca." the wrist close-up
S(tNum - .1, CUT(1), 'CALLE', 'calle', (t, lt) => {
  only(CALLE, p1, p2, p3, p4); walkers(t);
  cam(v3(.6, 1.6, 1.8), v3(.2, 1.4, -5.2), 40); lens = { focus: 1, blur: 18 };
  fx = (t) => { dim(.25); G5.wrist(W / 2 + 120, 820, 1.25 * backOut(tNum - .1, tNum + .2, t), 57, { sleeve: '#2a9a5a' }); };
}, { hard: true });
// 1a — "Es la cantidad de MENTIRAS…" a man compliments a terrible haircut; his counter drops 57 → 56
const tMen = T(1, 'MENTIRAS');
S(CUT(1), T(1, 'podemos') - .05, 'CALLE', 'calle', (t, lt) => {
  only(CALLE, p1, p4); p1.set(-.55, .25, -4.9); p1.draw({ face: 'grin', facing: 1, t, armL: [120, 40], talk: talk(t, SEG(1), tMen) });
  p4.set(.55, .25, -5.0); p4.draw({ face: 'blissful', facing: -1, t, armR: [150, -30] });
  cam(v3(0, 1.75, -1.6), v3(0, 1.75, -5), 40); lens = { focus: 3.4, blur: 7 };
  fx = (t) => { X.speech('¡Qué lindo\ntu corte!', W / 2 - 170, 470, 60, SEG(1) + .05, t, { tail: -1 }); const [n, pulse] = G5.tick(57, 56, tMen, t); tagAt(p1, n, 1, { s: 1.3 + pulse * .5, col: pulse ? '#ff5a5a' : '#3ad1ff' }); TK.sticker('-1', W / 2 - 330, 1000, 90, '#ff5a5a', tMen + .2, t, -.1); };
}, { hard: true });
// 1b — "que podemos decir en toda la vida." many counters, "DE POR VIDA"
S(T(1, 'podemos') - .05, CUT(2), 'CALLE', 'calle', (t, lt) => {
  only(CALLE, p1, p2, p3, p4); walkers(t + 3);
  cam(v3(-1.5, 2.6, 4.4), v3(.4, 1.4, -5.2), 46); lens = { focus: 10, blur: 2 };
  fx = (t) => { [p1, p2, p3, p4].forEach((c, i) => tagAt(c, [56, 233, 4, 120][i], 1)); TK.stamp('PARA TODA LA VIDA', W / 2, 1520, 90, T(1, 'toda'), t, -.06); };
}, { hard: true });
// 2 — "Yo tengo novecientas doce." me, smug, my wrist: 912
S(CUT(2), CUT(3), 'CALLE', 'calle', (t, lt) => {
  only(CALLE, yo); yo.set(0, .25, -4.9); yo.draw({ face: 'smug', facing: 1, t, armR: [100, 60], blink: bl(t, 1) });
  cam(v3(.5, 1.85, -2.2), v3(0, 1.75, -4.9), 36); lens = { focus: 2.8, blur: 9 };
  fx = (t) => { G5.wrist(W / 2 + 160, 1580, .95 * backOut(T(2, 'novecientas'), T(2, 'novecientas') + .25, t), 912, { sleeve: '#3a6ab8', rot: -.18 }); F.pill('YO', W / 2, 320, 100, '#3a6ab8', SEG(2), t); };
}, { hard: true });
// 3 — "Mi mamá siempre tuvo CERO." mom in the kitchen, smiling, her wrist: 0 (gold)
const tCer = T(3, 'CERO.');
S(CUT(3), CUT(4), 'CASA', 'casa', (t, lt) => {
  only(CASA, mama); kitchen(true); mama.set(1.9, 0, -1.9); mama.draw({ face: 'smile', facing: -1, t, armL: [40, 20], blink: bl(t, 2) });
  cam(v3(1.7, 1.6, 1.5), v3(1.9, 1.5, -1.9), 38); lens = { focus: 3.4, blur: 7 };
  fx = (t) => { G5.wrist(W / 2 + 160, 1560, .95 * backOut(tCer - .15, tCer + .15, t), 0, { sleeve: '#c84a6a', col: '#ffd23f', rot: -.18 }); F.pill('MI MAMÁ', W / 2, 320, 96, '#c84a6a', SEG(3), t); };
}, { hard: true });
// 4 — "Desde niño la admiré por eso." the kid looks up at her, love eyes (warm sepia)
S(CUT(4), CUT(5), 'CASA', 'casa', (t, lt) => {
  only(CASA, nino, mama); kitchen(true); mama.set(1.2, 0, -1.4); mama.draw({ face: 'happy', facing: -1, t, armL: [-30, -20] });
  nino.set(.3, 0, -1.0); nino.draw({ face: 'love', facing: 1, t, look: [.5, -.6] });
  cam(v3(.5, 1.0, 2.4), v3(.75, 1.1, -1.2), 40); lens = { focus: 3.5, blur: 7 };
  fx = (t) => { TK.sepiaFrame(t, CUT(4), .6); TK.sticker('♥', W / 2 - 160, 600, 110, '#ff3d6a', SEG(4) + .3, t, -.1); };
}, { hard: true });
// 5 — "Pensaba que era la persona más honesta del mundo." the kid gives her a paper medal
const tHon = T(5, 'honesta');
S(CUT(5), CUT(6), 'CASA', 'casa', (t, lt) => {
  only(CASA, nino, mama); kitchen(true); mama.set(1.2, 0, -1.4); mama.draw({ face: 'blissful', facing: -1, t, armL: [-60, -30] });
  nino.set(.4, 0, -1.0); nino.draw({ face: 'grin', facing: 1, t, armR: [150, 0] });
  cam(v3(.6, 1.3, 1.6), v3(.9, 1.3, -1.3), 36); lens = { focus: 2.9, blur: 9 };
  fx = (t) => { TK.sepiaFrame(t, -1, .6); medal(W / 2 - 230, 800, backOut(tHon - .2, tHon + .1, t), t); F.pill('LA MÁS HONESTA DEL MUNDO', W / 2, 320, 64, '#d8a020', tHon, t, INK); };
}, { hard: true });
// 6 — "Nunca había mentido ni una sola vez." her wrist 0, stamp
S(CUT(6), CUT(7), 'CASA', 'casa', (t, lt) => {
  only(CASA, mama); kitchen(true); mama.set(1.2, 0, -1.4); mama.draw({ face: 'content', facing: -1, t });
  cam(v3(.2, 1.4, 1.2), v3(1.2, 1.2, -1.4), 38); lens = { focus: .4, blur: 16 };
  fx = (t) => { TK.sepiaFrame(t, -1, .6); dim(.2); G5.wrist(W / 2 + 120, 860, 1.2, 0, { sleeve: '#c84a6a', col: '#ffd23f' }); TK.stamp('NI UNA SOLA VEZ', W / 2, 1520, 100, T(6, 'sola'), t, -.06); };
}, { hard: true });
// 7 — "Hasta que un día encontré su certificado de nacimiento." grown up, in her room, a box of papers
const tCer2 = T(7, 'certificado');
S(CUT(7), CUT(8), 'CASA', 'noche', (t, lt) => {
  only(CASA, yo); kitchen(false); yo.set(1.0, 0, -.2); yo.draw({ face: t > tCer2 ? 'think' : 'neutral', facing: 1, t, armR: [130, 10], extra: t > tCer2 - .3 ? G5.paperHand : null, look: [.6, .3] });
  cam(v3(-.6, 1.7, 2.6), v3(1.3, 1.25, -.5), 38); lens = { focus: 3.3, blur: 6 };
  fx = (t) => { F.pill('UN DÍA', W / 2, 320, 100, '#3a4a7a', SEG(7), t); };
}, { hard: true });
// 8 — "Ella no nació con cero." the certificate, the box hidden
S(CUT(8), CUT(9), 'CASA', 'noche', (t, lt) => {
  only(CASA, yo); kitchen(false); yo.set(1.0, 0, -.2); yo.draw({ face: 'think', facing: 1, t });
  cam(v3(.2, 1.5, 1.6), v3(1.1, 1.4, -.4), 36); lens = { focus: .4, blur: 18 };
  fx = (t) => { dim(.35); G5.certificate(W / 2, 730, .9 * backOut(CUT(8), CUT(8) + .3, t), t, { q: true }); TK.stamp('¿NO ERA CERO?', W / 2, 1520, 96, T(8, 'cero.'), t, -.05, '#3a4a7a'); };
}, { hard: true });
// 9 — "Nació con TRES." the 3 slams in, flash
const tTres = T(9, 'TRES.');
S(CUT(9), CUT(10), 'CASA', 'noche', (t, lt) => {
  only(CASA, yo); kitchen(false); yo.set(1.0, 0, -.2); yo.draw({ face: 'shock', facing: 1, t });
  cam(v3(.2, 1.5, 1.4), v3(1.1, 1.4, -.4), 34, shake(t, tTres, .25, .4)); lens = { focus: .4, blur: 18 };
  fx = (t) => { dim(.35); G5.certificate(W / 2, 730, .92, t, { val: 3, valT: tTres - .05 }); if (t > tTres) E.flash(1 - ss(tTres, tTres + .25, t), '255,255,255'); };
}, { hard: true });
// 10 — "Solo tres mentiras para toda la vida." three little hearts, his shocked face
S(CUT(10), CUT(11), 'CASA', 'noche', (t, lt) => {
  only(CASA, yo); kitchen(false); yo.set(1.0, 0, -.2); yo.draw({ face: 'awe', facing: 1, t, extra: G5.paperHand, armR: [100, 30], sticker: 'sweat', stickerK: 1 });
  cam(v3(.5, 1.85, 1.3), v3(1.0, 1.75, -.2), 32); lens = { focus: 1.6, blur: 12 };
  fx = (t) => { G5.lies3(W / 2, 520, .9 * backOut(SEG(10) + .1, SEG(10) + .4, t), 3, t); F.pill('SOLO 3 MENTIRAS', W / 2, 320, 84, '#e8453c', T(10, 'tres'), t); };
}, { hard: true });
// 11 — "Y entonces lo recordé." push into his eyes, memory flash
S(CUT(11), CUT(12), 'CASA', 'noche', (t, lt) => {
  only(CASA, yo); kitchen(false); yo.set(1.0, 0, -.2); yo.draw({ face: t > T(11, 'recordé.') ? 'sad' : 'shock', facing: 1, t });
  const k = easeIn(CUT(11), CUT(12), t); cam(v3(lerp(.8, 1.0, k), 1.87, lerp(1.6, .5, k)), v3(1.05, 1.85, -.2), 32); lens = { focus: lerp(1.8, .7, k), blur: 12 };
  fx = (t) => { E.flash(ss(CUT(12) - .3, CUT(12), t) * .9, '255,236,200'); };
}, { hard: true });
// 12 — "Aquella noche que no había comida y me dijo:" sepia kitchen: one plate for the kid, an empty pot
S(CUT(12), CUT(13), 'CASA', 'casa', (t, lt) => {
  only(CASA, nino, mama); kitchen(true); nino.set(-.3, .22, -1.95); nino.draw({ ...SIT, face: 'sad', facing: 1, t, look: [.6, -.3] });
  mama.set(1.0, 0, -1.9); mama.draw({ face: 'smile', facing: -1, t, armL: [-30, -20] });
  cam(v3(-.2, 1.5, 2.0), v3(.25, 1.1, -1.4), 40); lens = { focus: 3.6, blur: 6 };
  fx = (t) => { TK.sepiaFrame(t, CUT(12), .8); const p = TK.toScreen(2.45, 1.2, -2.45); TK.sticker('VACÍA', p[0] + 20, p[1] - 90, 54, '#ffffff', T(12, 'comida'), t, .06); F.pill('SIN COMIDA', W / 2, 320, 90, '#8a6a3a', T(12, 'comida'), t); };
}, { hard: true });
// 13 — «Yo ya comí». her counter: 3 → 2
const tCom = T(13, 'comí».');
S(CUT(13), CUT(14), 'CASA', 'casa', (t, lt) => {
  only(CASA, mama, nino); kitchen(true); mama.set(1.0, 0, -1.9); mama.draw({ face: 'happy', facing: -1, t, talk: talk(t, SEG(13), tCom + .3), armL: [30, 20] });
  nino.set(-.3, .22, -1.95); nino.draw({ ...SIT, face: 'smile', facing: 1, t });
  cam(v3(.4, 1.6, 1.0), v3(.95, 1.55, -1.9), 34); lens = { focus: 2.9, blur: 10 };
  fx = (t) => { TK.sepiaFrame(t, -1, .8); X.speech('Yo ya comí', W / 2 - 60, 430, 76, SEG(13), t, { tail: 1 }); const [n, pl] = G5.tick(3, 2, tCom, t); tagAt(mama, n, 1, { s: 1.2 + pl * .6, col: '#ffd23f' }); };
}, { hard: true });
// 14 — "El día que la vi llorando y me dijo:" she cries at the table; the kid peeks from the door
S(CUT(14), CUT(15), 'CASA', 'noche', (t, lt) => {
  only(CASA, mama, nino); kitchen(true); mama.set(-1.1, .22, -1.95); mama.draw({ ...SIT, face: 'crying', facing: 1, t, sticker: 'tear', stickerK: 1, armL: [150, 60], armR: [-150, -60] });
  nino.set(.9, 0, -.1); nino.draw({ face: 'worried', facing: -1, t, look: [-.6, 0] });
  cam(v3(-.2, 1.75, 1.4), v3(-.8, 1.55, -1.9), 36); lens = { focus: 3.4, blur: 7 };
  fx = (t) => { TK.sepiaFrame(t, CUT(14), .8); };
}, { hard: true });
// 15 — «Estoy bien». she wipes her tears and smiles; 2 → 1
const tBien = T(15, 'bien».');
S(CUT(15), CUT(16), 'CASA', 'noche', (t, lt) => {
  only(CASA, mama); kitchen(true); mama.set(-1.1, .22, -1.95); mama.draw({ ...SIT, face: 'smile', facing: 1, t, sticker: 'tear', stickerK: 1, armR: [160, 20], talk: talk(t, SEG(15), tBien + .3) });
  cam(v3(-.6, 1.55, .9), v3(-1.1, 1.45, -1.95), 32); lens = { focus: 2.7, blur: 11 };
  fx = (t) => { TK.sepiaFrame(t, -1, .8); X.speech('Estoy bien', W / 2 + 80, 430, 76, SEG(15), t, { tail: -1 }); const [n, pl] = G5.tick(2, 1, tBien, t); tagAt(mama, n, 1, { s: 1.2 + pl * .6, col: '#ffd23f' }); };
}, { hard: true });
// 16 — "Y cuando trabajaba doble turno y me dijo:" the diner at 2 a.m., apron, tray, exhausted
S(CUT(16), CUT(17), 'CAFE', 'cafe', (t, lt) => {
  only(CAFE, mamaT); mamaT.set(1.6, 0, .3); mamaT.draw({ face: 'bored', facing: 1, t, armR: [100, 70], armL: [100, 70], lean: 4 * Math.sin(t * 1.5), sticker: 'sweat', stickerK: 1 });
  cam(v3(.5, 1.5, 3.2), v3(1.3, 1.4, -.4), 40); lens = { focus: 3.1, blur: 6 };
  fx = (t) => { TK.sepiaFrame(t, CUT(16), .6); F.pill('DOBLE TURNO', W / 2, 320, 96, '#d8262c', T(16, 'doble'), t); X.zzz(W / 2 + 180, 520, t, .8); };
}, { hard: true });
// 17 — «No estoy cansada». home, late: she hugs the kid, eyes half closed; 1 → 0
const tCan = T(17, 'cansada».');
S(CUT(17), CUT(18), 'CASA', 'noche', (t, lt) => {
  only(CASA, mamaT, nino); kitchen(true); mamaT.set(.55, 0, -.9); mamaT.draw({ face: 'content', facing: -1, t, armL: [-110, -40], armR: [110, 40], talk: talk(t, SEG(17), tCan + .3) });
  nino.set(.15, 0, -.75); nino.draw({ face: 'blissful', facing: 1, t, armL: [110, 40], armR: [-100, -40] });
  cam(v3(-.1, 1.35, 3.0), v3(.35, 1.25, -.85), 38); lens = { focus: 3.9, blur: 7 };
  fx = (t) => { TK.sepiaFrame(t, -1, .8); X.speech('No estoy cansada', W / 2, 400, 66, SEG(17), t, { tail: 1 }); const [n, pl] = G5.tick(1, 0, tCan, t); tagAt(mamaT, n, 1, { s: 1.2 + pl * .6, col: '#ffd23f', dx: .1 }); };
}, { hard: true });
// 18 — "Gastó todas sus mentiras…" the three hearts go out one by one, sepia fades
S(CUT(18), CUT(19), 'CASA', 'noche', (t, lt) => {
  only(CASA, mamaT, nino); kitchen(true); mamaT.set(.55, 0, -.9); mamaT.draw({ face: 'sleep', facing: -1, t, armL: [-110, -40], armR: [110, 40] });
  nino.set(.15, 0, -.75); nino.draw({ face: 'sleep', facing: 1, t, armL: [110, 40], armR: [-100, -40] });
  cam(v3(-.2, 1.9, 3.2), v3(.35, 1.2, -.85), 40); lens = { focus: 4.1, blur: 6 };
  fx = (t) => { TK.sepiaFrame(t, -1, .8 * (1 - ss(CUT(19) - .4, CUT(19), t))); const k = (t - SEG(18)) / .35; G5.lies3(W / 2, 520, .8, clamp(3 - Math.floor(Math.max(0, k)), 0, 3), t); TK.stamp('TODAS', W / 2, 1520, 120, T(18, 'todas'), t, -.06); };
}, { hard: true });
// 19 — "en MÍ." today: he hugs his mother (grey hair), both crying; wrist 0 shines gold
const tMi = T(19, 'MÍ.');
S(CUT(19), END, 'CASA', 'casa', (t, lt) => {
  only(CASA, yo, mamaV); kitchen(true); mamaV.set(.6, 0, -.9); mamaV.draw({ face: 'blissful', facing: -1, t, armL: [-110, -40], armR: [110, 40], sticker: 'tear', stickerK: 1 });
  yo.set(.15, 0, -.75); yo.draw({ face: 'crying', facing: 1, t, armL: [110, 40], armR: [-100, -40], sticker: 'tear', stickerK: 1 });
  const k = easeOut(CUT(19), END, t); cam(v3(-.2, 1.5, lerp(2.5, 3.2, k)), v3(.38, 1.45, -.85), 38); lens = { focus: 3.6, blur: 7 };
  fx = (t) => { X.rays(t, .45, W / 2, 300, '255,214,150'); TK.sticker('♥', W / 2 + 220, 560, 120, '#ff3d6a', tMi, t, .1); TK.stamp('EN MÍ', W / 2, 1520, 150, tMi, t, -.06, '#ff3d6a'); TK.blackout(ss(END - .45, END, t)); };
}, { hard: true });

// paper medal (2D) the kid made
function medal(x, y, k, t) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(.08 * Math.sin(t * 3));
  ctx.fillStyle = '#3a6ab8'; ctx.beginPath(); ctx.moveTo(-60, -260); ctx.lineTo(-10, -60); ctx.lineTo(10, -60); ctx.lineTo(60, -260); ctx.closePath(); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#ffd23f'; ctx.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, r = i % 2 ? 120 : 140; ctx.lineTo(Math.cos(a) * r, 40 + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke();
  X.hand(ctx, 'MAMÁ', 0, 20, 58, 1, '#8a3a1a'); X.hand(ctx, '#1', 0, 80, 54, 1, '#8a3a1a'); ctx.restore();
}

E.run({
  duration: END, sets: { CALLE, CASA, CAFE }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 40); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true } }, xfade: 3 / 30,
});
