// UN PRESO ALIMENTÓ A UNA PALOMA DURANTE 20 AÑOS — guion del usuario (historia con giro), cartoon 3D, 60 fps,
// cámara y grado RicksClips medidos (planos ~1,4 s, cámara que nunca para con lomas suaves, L.RICKS), narrador Jorge.
// Escenarios: celda con ventanita de barrotes, muro de la cárcel en el desierto, ciudad colonial (casa azul de la mamá).
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as G3 from './giro3.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
L.cine(L.RICKS);
const { T, CUT, SEG, END, WD } = await K.timing('paloma');

// =============== sets ===============
const CL = G3.cell({ blanket: '#7a5a3a', wall: '#c8bfac', wall2: '#bcb3a0', lampI: 9, beam: 70 }); const CEL = CL.G;
const PW = G3.prisonWall({ seed: 4 }); const PRI = PW.G;
const CT = TK.city({ kind: 'colonial', seed: 12 }); const CIU = CT.G;
// the mother's house: replace the row building nearest x=0 (back row) with a small blue house + a door that opens
const near = CT.blds.filter(b => b.side < 0).sort((a, b) => Math.abs(a.x) - Math.abs(b.x))[0]; near.b.visible = false;
const HX = near.x, HZ = -7.6;
const casa = new THREE.Group(); casa.position.set(HX, 0, HZ - 3); CIU.add(casa);
{ const b = L.rbox(5.6, 4.6, 6, .1, '#6ab0e0', 'plaster', { scale: .5 }); b.position.y = 2.3; casa.add(b);
  const cor = L.pbox(5.8, .3, 6.3, '#f4ecd8', 'plaster'); cor.position.y = 4.6; casa.add(cor);
  const tile = L.pbox(5.8, .25, 1, '#b85a36', 'stone', { scale: .3 }); tile.position.set(0, 4.85, 3.1); tile.rotation.x = .35; casa.add(tile);
  for (const sx of [-1, 1]) { const w = L.rbox(1.1, 1.4, .12, .3, '#f4ecd8', 'wood'); w.position.set(sx * 1.8, 2.6, 3.02); casa.add(w);
    const wi = new THREE.Mesh(new THREE.PlaneGeometry(.85, 1.15), new THREE.MeshBasicMaterial({ color: '#3a2a1e', toneMapped: false })); wi.position.set(sx * 1.8, 2.6, 3.09); casa.add(wi);
    const box = L.pbox(1.2, .25, .35, '#8a5634', 'wood'); box.position.set(sx * 1.8, 1.8, 3.2); casa.add(box);
    for (let k = 0; k < 4; k++) { const fl = L.pmesh(new THREE.IcosahedronGeometry(.16, 1), L.paint(k % 2 ? '#ff5ab8' : '#ffd23f', 'grain')); fl.position.set(sx * 1.8 - .45 + k * .3, 2.0, 3.25); casa.add(fl); } }
  const lampP = L.pbox(.1, .5, .1, '#2a2a2a', 'metal'); lampP.position.set(1.0, 3.3, 3.1); casa.add(lampP); }
const DOOR = G3.doorway('#2f6a5a', { inside: '#4a2a18' }); DOOR.position.set(0, 0, 3.01); casa.add(DOOR);
const BOX = G3.rollBox(64); CIU.add(BOX);

// =============== cast ===============
const preso = new Toon({ shirt: '#f07a2a', pants: '#e06a22', collar: '#d05a18', hair: { color: '#8a8a8a', style: 'side' }, beard: '#9a9a9a', h: 1.8, seed: 21 });
const libre = new Toon({ shirt: '#c8b896', pants: '#5a4a3a', collar: '#a89878', hair: { color: '#b8b8b8', style: 'side' }, beard: '#c8c8c8', h: 1.8, seed: 21 });
const g1 = new Toon({ shirt: '#3a4a6a', pants: '#2a3248', hat: 'cap', hatColor: '#24304a', tie: '#1a1a24', hair: { color: '#2a1a10', style: 'short' }, build: 'stout', h: 1.85, seed: 31 });
const g2 = new Toon({ shirt: '#3a4a6a', pants: '#2a3248', hat: 'cap', hatColor: '#24304a', tie: '#1a1a24', hair: { color: '#4a2a14', style: 'short' }, beard: '#3a2210', h: 1.8, seed: 37 });
const mama = new Toon({ shirt: '#9a5aa8', pants: '#6a3a7a', collar: '#f4ecd8', hair: { color: '#f2f2f4', style: 'bun' }, glasses: true, h: 1.55, seed: 43 });
const cast = [preso, libre, g1, g2, mama];
const pal = G3.pigeon(.6), pal2 = G3.pigeon(.6);
const only = (set, ...vis) => { cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
  for (const p of [pal, pal2]) { if (p.parent !== set) set.add(p); p.visible = false; } BOX.visible = false; };
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 8)) : 0;
const bl = E.blinkAt;
const peck = (t) => Math.max(0, Math.sin(t * 9)) ** 3;
const flap = (t, sp = 4) => .5 + .5 * Math.sin(t * sp * 2 * Math.PI);
const crumbs = (g, J) => { const [x, y] = J.arms[0][2]; g.fillStyle = '#e8c890'; g.strokeStyle = INK; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x - 18 + i * 9, y - 8 - (i % 2) * 8, 6, 0, 7); g.fill(); g.stroke(); } };
const bundle = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y + 30); g.beginPath(); g.ellipse(0, 0, 46, 36, 0, 0, 7); g.fillStyle = '#c8a070'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(-10, -34); g.lineTo(0, -60); g.lineTo(10, -34); g.stroke(); g.restore(); };
const fingerHead = (g, J) => { const [x, y] = J.head; g.save(); g.lineWidth = 5; g.strokeStyle = '#ffffff'; for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(x + 120, y - 20, 22 + i * 16, 0, 5); g.stroke(); } g.restore(); };

const ENV = {
  cell: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe8cc', hemiGround: '#4a4440', hemiI: .8, sunI: .9, sunColor: '#fff2dd', sunDir: [.3, .9, .7], exposure: 1.1, tint: '#fff0e0' },
  out: { ...K.ENV.day, skyTop: '#3a84d8', skyBot: '#f4e4c0', fog: ['#f0dcb4', 60, 300], hemiSky: '#e8f0ff', hemiGround: '#a8845a', hemiI: 1.1, sunI: 2.5, sunColor: '#fff0d0', sunDir: [-.6, .9, .6], exposure: 1.05, tint: '#fff4e4' },
  city: { ...CT.env, exposure: 1.02 },
  gold: { ...CT.env, skyTop: '#5a6ac8', skyBot: '#ffc890', fog: ['#f8c898', 50, 240], hemiSky: '#ffd8b0', hemiGround: '#8a6040', hemiI: 1.05, sunI: 2.6, sunColor: '#ffc080', sunDir: [.8, .45, .7], exposure: 1.05, tint: '#ffe8d0' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; update(t, lt); }, hard: !!o.hard });
let lens = {}, fx = () => {};
// framing rule: faces sit above the caption (y≈1200) — aim a bit below the subject so it rides ~15 % higher in frame
const cam = (p, l, fov = 40, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
const pxy = (p, dy = 0) => TK.toScreen(p.position.x, p.position.y + .25 + dy, p.position.z);
const [SX, SY, SZ] = CL.sill;

// ===================== SHOTS =====================
// 0a — hook: the cell, the prisoner on tiptoe feeding the pigeon at the barred window; title
const tVei = T(0, 'veinte'), tPre = T(0, 'preso'), tMis = T(0, 'misma');
S(0, tPre - .15, 'CEL', 'cell', (t, lt) => {
  only(CEL, preso); pal.visible = true; pal.position.set(SX + .12, SY, SZ); pal.userData.face(-1); pal.userData.draw('sit', peck(t), false, bl(t, 2));
  preso.set(.45, 0, -1.05); preso.draw({ face: 'content', facing: 1, look: [1, 1], armR: [165, 0], armL: [-20, -10], t, blink: bl(t, 1), extra: crumbs });
  cam(v3(-1.0, 1.45, 1.6), v3(.55, 1.75, -1.3), 44); lens = { focus: 3.0, blur: 5 };
  fx = (t) => { TK.title(t, ['20 AÑOS', 'LA MISMA', 'PALOMA'], tPre - .2, ['#ffd23f', '#ffffff', '#ffffff'], 300, 120); };
});
// 0b — "este preso alimentó a la misma paloma…" close on the sill: crumbs in the palm, pecking
S(tPre - .15, CUT(1), 'CEL', 'cell', (t, lt) => {
  only(CEL, preso); pal.visible = true; pal.position.set(SX + .12, SY, SZ); pal.userData.face(-1); pal.userData.draw('sit', peck(t * 1.3), false, bl(t, 2));
  preso.set(.45, 0, -1.05); preso.draw({ face: 'smile', facing: 1, look: [1, 1], armR: [165, 0], armL: [-20, -10], t, blink: bl(t, 1), extra: crumbs });
  cam(v3(.05, 2.0, .3), v3(.8, 2.5, -1.7), 38); lens = { focus: 2.1, blur: 9 };
  fx = (t) => { F.pill('LA MISMA PALOMA', W / 2, 360, 76, '#5a7aa8', tMis - .05, t); TK.stampYear('20 AÑOS', W / 2, 520, tVei + .05, t); };
});
// 1 — "y los guardias se burlaban de él." two guards behind the bars, laughing
const tBur = T(1, 'burlaban');
S(CUT(1), tBur + .1, 'CEL', 'cell', (t, lt) => {
  only(CEL, preso, g1, g2); preso.set(.45, 0, -1.05); preso.draw({ face: 'neutral', facing: -1, look: [-1, 0], armR: [-10, 10], armL: [-20, -10], t, blink: bl(t, 1), back: false });
  g1.set(-.6, 0, 2.55); g1.draw({ face: 'grin', facing: 1, armR: [-20, -10], armL: [60, 90], t, talk: talk(t, SEG(1), tBur + .3) });
  g2.set(.55, 0, 2.75); g2.draw({ face: 'smug', facing: -1, armR: [30, 120], armL: [-20, -10], t, blink: bl(t, 4) });
  cam(v3(.2, 1.45, .2), v3(0, 1.5, 2.6), 44); lens = { focus: 2.5, blur: 6 };
});
S(tBur + .1, CUT(2), 'CEL', 'cell', (t, lt) => {
  only(CEL, g1, g2); g1.set(-.6, 0, 2.55); g1.draw({ face: 'cheeky', facing: 1, armR: [-30, -10], armL: [70, 100], t, lean: -6 + 4 * Math.sin(t * 14), talk: .6 + .4 * Math.sin(t * 18) });
  g2.set(.55, 0, 2.75); g2.draw({ face: 'grin', facing: -1, armR: [40, 130], armL: [-20, -10], t, lean: 6 * Math.sin(t * 12), talk: .5 + .5 * Math.sin(t * 16) });
  cam(v3(-.3, 1.45, .5), v3(0, 1.55, 2.6), 38); lens = { focus: 2.2, blur: 8 };
  fx = (t) => { for (let i = 0; i < 3; i++) TK.sticker('JA', W / 2 + (i - 1) * 260, 420 + (i % 2) * 90 + Math.sin(t * 9 + i) * 14, 110, '#ffd23f', tBur + .1 + i * .12, t, (i - 1) * .2); };
}, { hard: true });
// 2 — «Está loco», decían. guard twirls a finger at his temple
const tLoc = T(2, 'loco»,');
S(CUT(2), CUT(3), 'CEL', 'cell', (t, lt) => {
  only(CEL, g1); g1.set(-.38, 0, 2.5); g1.draw({ face: 'evil', facing: 1, armR: [-20, -10], armL: [160, 140 + 20 * Math.sin(t * 14)], t, talk: talk(t, SEG(2), CUT(3) - .2), extra: t > tLoc ? fingerHead : null });
  cam(v3(.3, 1.5, .5), v3(-.35, 1.62, 2.5), 32); lens = { focus: 2.1, blur: 10 };
  fx = (t) => { X.speech('¡ESTÁ LOCO!', W / 2 + 40, 360, 84, SEG(2) + .05, t, { tail: -1 }); };
}, { hard: true });
// 3 — «Habla con un pájaro». the prisoner whispers to the pigeon; the guards laugh out of focus behind the bars
const tPaj = T(3, 'pájaro».');
S(CUT(3), CUT(4), 'CEL', 'cell', (t, lt) => {
  only(CEL, preso, g1, g2); pal.visible = true; pal.position.set(SX + .12, SY, SZ); pal.userData.face(-1); pal.userData.draw('sit', t > tPaj ? .25 : 0, false, bl(t, 3));
  preso.set(.55, 0, -1.25); preso.draw({ face: 'smile', facing: 1, look: [1, 1], armR: [140, 20], armL: [-20, -10], t, talk: talk(t, SEG(3), tPaj + .3) * .4, headTilt: 6 });
  g1.set(-.8, 0, 2.6); g1.draw({ face: 'grin', facing: 1, t, talk: .5 }); g2.set(.3, 0, 2.8); g2.draw({ face: 'cheeky', facing: -1, t });
  cam(v3(1.2, 1.75, .45), v3(.6, 1.85, -1.5), 40); lens = { focus: 1.9, blur: 9 };
  fx = (t) => { X.speech('HABLA CON\nUN PÁJARO', W / 2, 330, 66, SEG(3), t, { tail: -1 }); };
}, { hard: true });
// 4a — "El día que salió libre," the steel gate opens; older, grey beard, a bundle
const tLib = T(4, 'libre,'), tNad = T(4, 'nadie');
S(CUT(4), tNad - .1, 'PRI', 'out', (t, lt) => {
  only(PRI, libre); const k = easeOut(SEG(4), tLib + .3, t); PW.gate.rotation.y = -k * 1.5;
  const w = easeOut(tLib - .1, tNad + .3, t); libre.set(.2, 0, lerp(-3.2, -1.4, w)); libre.draw(Object.assign(E.walkPose(t, .9, w > 0 && w < 1 ? 1 : 0), { face: 'neutral', facing: 1, look: [0, 0], t, blink: bl(t, 2), extra: bundle }));
  cam(v3(2.6, 1.6, 6.0), v3(0, 2.0, -3.0), 46); lens = { focus: 7.5, blur: 3 };
  fx = (t) => { F.pill('LIBRE', W / 2, 380, 110, '#3a9a5a', tLib, t); };
});
// 4b — "nadie lo vino a buscar." high wide: the empty dirt road, him tiny in front of the wall
S(tNad - .1, CUT(5), 'PRI', 'out', (t, lt) => {
  only(PRI, libre); PW.gate.rotation.y = -1.5; libre.set(.2, 0, -1.5 + (t - tNad) * .3); libre.draw(Object.assign(E.walkPose(t, .7, .6), { face: 'sad', facing: 1, t, extra: bundle }));
  cam(v3(-6, 11, 22), v3(0, 1, 2), 44); lens = { focus: 24, blur: 1 };
  fx = (t) => { TK.stamp('NADIE', W / 2, 360, 140, tNad + .05, t, -.08, '#ffffff'); };
}, { hard: true });
// 5 — "Ni una sola persona." close: he looks left and right, nobody
S(CUT(5), CUT(6), 'PRI', 'out', (t, lt) => {
  only(PRI, libre); PW.gate.rotation.y = -1.5; libre.set(.2, 0, -.6);
  const lk = Math.sin((t - CUT(5)) * 3.2); libre.draw({ face: 'sad', facing: lk > 0 ? 1 : -1, look: [lk > 0 ? 1 : -1, 0], t, blink: bl(t, 2), extra: bundle, sticker: 'sweat', stickerK: .6 });
  cam(v3(1.0, 1.5, 3.2), v3(.2, 1.3, -.6), 34); lens = { focus: 3.8, blur: 9 };
}, { hard: true });
// 6 — "Bueno… casi nadie." a wing flap above: he looks up, the pigeon circles down onto the wall top
const tCas = T(6, 'casi');
S(CUT(6), CUT(7), 'PRI', 'out', (t, lt) => {
  only(PRI, libre); PW.gate.rotation.y = -1.5; libre.set(.2, 0, -.6);
  libre.draw({ face: t > tCas ? 'awe' : 'shock', facing: 1, look: [.3, 1], t, extra: bundle, headTilt: -8 });
  const k = easeOut(CUT(6), tCas + .4, t); pal.visible = true; pal.userData.face(-1); pal.position.set(lerp(4, .6, k), lerp(5.5, 2.6, k) + Math.sin(t * 3) * .1, lerp(-2, -.4, k)); pal.userData.draw('fly', flap(t), false);
  cam(v3(.6, .95, 3.0), v3(.3, 1.95, -.5), 48); lens = { focus: 3.2, blur: 6 };
  fx = (t) => { TK.sticker('!', W / 2 - 190, 640, 160, '#ffd23f', tCas, t, -.1); };
}, { hard: true });
// 7a — "La paloma voló sobre él" colonial street from above, the pigeon flies ahead, he follows
const tGui = T(7, 'guió'), tCal = T(7, 'calle');
S(CUT(7), tGui - .1, 'CIU', 'city', (t, lt) => {
  only(CIU, libre); const x = -18 + (t - CUT(7)) * 2.2; libre.set(x, 0, 2.2); libre.draw(Object.assign(E.walkPose(t, 1.3), { face: 'awe', facing: 1, look: [.6, .8], t, extra: bundle }));
  pal.visible = true; pal.userData.face(1); pal.position.set(x + 2.4, 3.3 + Math.sin(t * 4) * .2, 2.2); pal.userData.draw('fly', flap(t));
  cam(v3(x - 3.6, 2.4, 6.0), v3(x + 1.2, 2.3, 2.2), 44); lens = { focus: 6, blur: 3 };
});
// 7b — "y lo guió calle por calle." low fast travel along the street, pigeon leading, dashed path
S(tGui - .1, CUT(8), 'CIU', 'city', (t, lt) => {
  only(CIU, libre); const x = -8 + (t - tGui) * 2.6; libre.set(x, 0, 1.2); libre.draw(Object.assign(E.walkPose(t, 1.5), { face: 'smile', facing: 1, look: [.6, .6], t, extra: bundle }));
  pal.visible = true; pal.userData.face(1); pal.position.set(x + 3.2, 3.2 + Math.sin(t * 4) * .15, 1.0); pal.userData.draw('fly', flap(t, 4.5));
  cam(v3(x + 6.5, 1.3, 4.2), v3(x + 1.5, 2.0, 1.2), 42); lens = { focus: 5.6, blur: 4 };
  fx = (t) => { F.pill('CALLE POR CALLE', W / 2, 360, 76, '#e8843a', tCal - .05, t); };
}, { hard: true });
// 8 — "Hasta llegar a una casa." the pigeon lands on the blue house's lamp, he stops at the door
const tCasa = T(8, 'casa.');
S(CUT(8), CUT(9), 'CIU', 'city', (t, lt) => {
  only(CIU, libre); DOOR.userData.open(0); const w = easeOut(CUT(8), tCasa + .2, t); libre.set(HX - 2.2 + w * 1.6, 0, HZ + 1.6); libre.draw(Object.assign(E.walkPose(t, 1.1, 1 - w), { face: 'think', facing: 1, look: [.3, .6], t, extra: bundle }));
  const k = easeOut(CUT(8), tCasa, t); pal.visible = true; pal.userData.face(-1); pal.position.set(HX + lerp(3, 1.0, k), lerp(4.6, 3.38, k), HZ + .2); pal.userData.draw(k < .98 ? 'fly' : 'sit', k < .98 ? flap(t) : 0);
  cam(v3(HX - 2.4, 1.6, HZ + 5.8), v3(HX - .2, 1.9, HZ + .8), 46); lens = { focus: 5.4, blur: 3 };
  fx = (t) => { if (t > tCasa) F.pill('UNA CASA', W / 2, 380, 90, '#3a8ac8', tCasa, t); };
}, { hard: true });
// 9a — "Una anciana abrió la puerta," the door opens, the old woman
const tAbr = T(9, 'abrió'), tCaj = T(9, 'caja'), tPap = T(9, 'papelitos');
S(CUT(9), tCaj - .25, 'CIU', 'city', (t, lt) => {
  only(CIU, libre, mama); const k = easeOut(tAbr - .1, tAbr + .5, t); DOOR.userData.open(k);
  mama.set(HX + .1, 0, HZ + lerp(-.3, .45, k)); mama.draw({ face: 'shock', facing: -1, look: [-1, .2], t, armR: [30, 40], armL: [-30, -40] });
  libre.set(HX - 1.0, 0, HZ + 1.7); libre.draw({ face: 'shock', facing: 1, t, extra: bundle });
  pal.visible = true; pal.userData.face(-1); pal.position.set(HX + 1.0, 3.38, HZ + .2); pal.userData.draw('sit', peck(t) * .3);
  cam(v3(HX + 1.6, 1.45, HZ + 5.2), v3(HX - .1, 1.45, HZ + .9), 38); lens = { focus: 4.6, blur: 6 };
});
// 9b — "con una caja llena de papelitos enrollados." close on the box: dozens of tiny rolled notes
S(tCaj - .25, CUT(10), 'CIU', 'city', (t, lt) => {
  only(CIU, mama); DOOR.userData.open(1); BOX.visible = true; BOX.position.set(HX + .1, 1.0, HZ + .82); BOX.userData.overflow(easeOut(tCaj - .25, tPap + .4, t) * .7 + .3);
  mama.set(HX + .1, 0, HZ + .45); mama.draw({ face: 'sad', facing: -1, t, armR: [70, 20], armL: [-70, -20], sticker: 'tear', stickerK: .7 });
  cam(v3(HX + .6, 1.75, HZ + 2.9), v3(HX + .1, 1.3, HZ + .8), 30); lens = { focus: 2.2, blur: 10 };
  fx = (t) => { F.pill('PAPELITOS ENROLLADOS', W / 2, 360, 64, '#c83a2a', tPap, t); };
}, { hard: true });
// 10a — «Hijo… llevo veinte años leyendo tus cartas». her face, crying and smiling
const tLle = T(10, 'llevo'), tCar = T(10, 'cartas».');
S(CUT(10), tLle + .5, 'CIU', 'city', (t, lt) => {
  only(CIU, mama, libre); DOOR.userData.open(1);
  mama.set(HX + .1, 0, HZ + .45); mama.draw({ face: 'smile', facing: -1, look: [-1, .5], t, armR: [70, 20], armL: [-110, -40], talk: talk(t, SEG(10), tLle + .6), sticker: 'tear', stickerK: 1 });
  libre.set(HX - .95, 0, HZ + 1.4); libre.draw({ face: 'shock', facing: 1, t, extra: bundle });
  cam(v3(HX - .7, 1.35, HZ + 3.2), v3(HX + .1, 1.15, HZ + .45), 32); lens = { focus: 2.6, blur: 11 };
  fx = (t) => { X.speech('HIJO…', W / 2 + 120, 400, 92, SEG(10) + .05, t, { tail: 1 }); };
}, { hard: true });
// 10b — "tus cartas" the unrolled note: «Mamá: sigo vivo. Te quiero.»
S(tLle + .5, CUT(11), 'CIU', 'city', (t, lt) => {
  only(CIU, libre); DOOR.userData.open(1); libre.set(HX - .95, 0, HZ + 1.4); libre.draw({ face: 'crying', facing: 1, look: [1, -.3], t, sticker: 'tear', stickerK: 1, extra: bundle });
  cam(v3(HX - .2, 1.6, HZ + 3.6), v3(HX - .9, 1.55, HZ + 1.4), 34); lens = { focus: 2.3, blur: 12 };
  fx = (t) => { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    G3.noteCard(W / 2, 600, 760, ['Mamá:', 'sigo vivo.', 'Te quiero.'], easeOut(tLle + .5, tLle + .85, t), easeOut(tLle + .85, tCar + .4, t), { size: 78 }); };
}, { hard: true });
// 11 — "Nunca estuvo loco." the hug; the pigeon lands on her shoulder; stamp
const tNun = T(11, 'nunca');
S(CUT(11), CUT(12), 'CIU', 'gold', (t, lt) => {
  only(CIU, libre, mama); DOOR.userData.open(1);
  mama.set(HX - .05, 0, HZ + .95); mama.draw({ face: 'blissful', facing: -1, t, armR: [120, 30], armL: [-120, -30], sticker: 'hearts', stickerK: 1 });
  libre.set(HX - .5, 0, HZ + 1.15); libre.draw({ face: 'crying', facing: 1, t, armR: [115, 30], armL: [-115, -30], sticker: 'tear', stickerK: 1 });
  pal.visible = true; pal.userData.face(-1); pal.position.set(HX + .35, 1.36, HZ + 1.0); pal.userData.draw('sit', 0, false, bl(t, 5));
  cam(v3(HX - .2, 1.5, HZ + 4.4), v3(HX - .25, 1.2, HZ + 1.0), 34); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { TK.stamp('NUNCA ESTUVO LOCO', W / 2, 250, 72, tNun + .05, t, -.06, '#ffd23f'); };
}, { hard: true });
// 12a — flashback (sepia): in the cell he ties a rolled note to the pigeon's leg
const tUni = T(12, 'única'), tMad = T(12, 'madre'), tViv = T(12, 'vivo.');
S(CUT(12), tUni + .3, 'CEL', 'cell', (t, lt) => {
  only(CEL, preso); pal.visible = true; pal.position.set(SX + .12, SY, SZ); pal.userData.face(-1); pal.userData.draw('sit', 0, true, bl(t, 2));
  preso.set(.5, 0, -1.15); preso.draw({ face: 'determined', facing: 1, look: [1, .8], armR: [150, 30], armL: [130, 40], t });
  cam(v3(.05, 1.85, .4), v3(.7, 2.0, -1.6), 40); lens = { focus: 2.1, blur: 9 };
  fx = (t) => { TK.sepiaFrame(t, CUT(12), .9); };
});
// 12b — "de decirle a su madre" the pigeon flies out of the window into the sky (outside the prison wall)
S(tUni + .3, tMad + .25, 'PRI', 'out', (t, lt) => {
  only(PRI); PW.gate.rotation.y = 0; const k = (t - tUni - .3); pal.visible = true; pal.userData.face(1); const px = -3 + k * 3, py = 7.6 + k * 1.4; pal.position.set(px, py, -3); pal.userData.draw('fly', flap(t, 5), true);
  cam(v3(px - 1.6, py - .6, -.4), v3(px + .3, py + .4, -3), 46); lens = { focus: 5, blur: 4 };
  fx = (t) => { TK.sepiaFrame(t, tUni, .7); };
}, { hard: true });
// 12c — "que seguía vivo." back to today: son and mother in the doorway, the pigeon on the roof, golden light, pull-out
S(tMad + .25, END, 'CIU', 'gold', (t, lt) => {
  only(CIU, libre, mama); DOOR.userData.open(1);
  mama.set(HX - .05, 0, HZ + .95); mama.draw({ face: 'blissful', facing: -1, t, armR: [120, 30], armL: [-120, -30] });
  libre.set(HX - .5, 0, HZ + 1.15); libre.draw({ face: 'smile', facing: 1, t, armR: [115, 30], armL: [-115, -30], blink: bl(t, 2) });
  pal.visible = true; pal.userData.face(-1); pal.position.set(HX + 1.0, 3.38, HZ + .2); pal.userData.draw('sit', 0, false, bl(t, 4));
  const k = easeOut(tMad + .25, END, t); cam(v3(HX - .4 - k * 1.5, 1.7 + k * 2.4, HZ + 5 + k * 5), v3(HX, 1.9, HZ + .6), 42); lens = { focus: 5 + k * 5, blur: 4 };
  fx = (t) => { X.rays(t, .5, W * .9, -60); F.pill('SEGUÍA VIVO', W / 2, 360, 92, '#3a9a5a', tViv - .05, t); TK.blackout(ss(END - .4, END, t)); };
}, { hard: true });

E.run({
  duration: END, sets: { CEL, PRI, CIU }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 40); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: true }, xfade: 3 / 30,
});
