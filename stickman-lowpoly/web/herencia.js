// LA HERENCIA DEL ABUELO — guion del usuario (historia con giro), cartoon 3D, 60 fps,
// cámara y grado RicksClips medidos (planos ~1,4 s, lomas suaves, L.RICKS), narrador Jorge.
// Escenarios: cuarto del abuelo, oficina del notario, barrio europeo con la mansión, su cuartico de noche,
// bóveda del banco (el cofre), la mansión embargada.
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
const { T, CUT, SEG, END, WD } = await K.timing('herencia');

// =============== sets ===============
const RB = TK.room({ wall: '#e8d8b8', wall2: '#dccaa8', floor: '#9a6a44', blanket: '#c84a4a', lampI: 7 }); const BED = RB.G;
const nightstand = L.rbox(.6, .6, .5, .04, '#7a4e2c', 'wood'); nightstand.position.set(1.0, .3, -2.2); BED.add(nightstand);
const RO = TK.room({ wall: '#6a5a8a', wall2: '#5e5080', floor: '#7a5a3c', lampI: 3 }); const CUA = RO.G; RO.bed.visible = false;
{ const { g, t } = RO.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#060a20'); gr.addColorStop(1, '#1a2850'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(180, 70, 24, 0, 7); g.fill(); t.needsUpdate = true; }
const deskLamp = new THREE.PointLight('#ffc070', 12, 5, 1.4); deskLamp.position.set(-2.4, 1.9, -1.8); CUA.add(deskLamp);
const OF = TK.room({ wall: '#7a4a2a', wall2: '#6a3e22', floor: '#5a3a24', lampI: 7 }); const OFI = OF.G; OF.bed.visible = false; OF.desk.position.set(0, 0, -1.4); OF.desk.scale.set(1.3, 1, 1.2);
for (let i = 0; i < 3; i++) { const sh = L.rbox(1.4, 2.6, .4, .03, '#4a2a16', 'wood'); sh.position.set(-3.6 + i * 1.5, 1.3, -2.75); OFI.add(sh); E.srand(i + 3);
  for (let r = 0; r < 4; r++) for (let b = 0; b < 6; b++) { const bk = L.pbox(.16, E.rr(.4, .55), .3, ['#a83a2a', '#2a5a8a', '#3a7a4a', '#c89a3a'][(r + b + i) % 4], 'grain'); bk.position.set(-4.1 + i * 1.5 + b * .2, .32 + r * .62, -2.6); OFI.add(bk); } }
const smallBox = new THREE.Group(); OFI.add(smallBox);
{ const b = L.rbox(.34, .16, .26, .02, '#6a3a1e', 'wood'); b.position.y = .08; smallBox.add(b); const lid = L.rbox(.36, .05, .28, .02, '#7a4424', 'wood'); lid.position.y = .18; lid.name = 'lid'; smallBox.add(lid); }
const CE = TK.city({ kind: 'europea', seed: 8 }); const EU = CE.G;
const near = CE.blds.filter(b => b.side < 0).sort((a, b) => Math.abs(a.x) - Math.abs(b.x))[0]; near.b.visible = false;
const MX = near.x, MZ = -7.6;
const mansion = new THREE.Group(); mansion.position.set(MX, 0, MZ - 4); EU.add(mansion);
{ const b = L.rbox(9, 7, 8, .1, '#f2ead8', 'plaster', { scale: .5 }); b.position.y = 3.5; mansion.add(b);
  const rf = L.pmesh(new THREE.CylinderGeometry(5.6, 5.6, 9.4, 3, 1), L.paint('#4a5468', 'stone', { scale: .4 })); rf.rotation.z = Math.PI / 2; rf.scale.set(1, .5, 1.25); rf.position.y = 7.6; mansion.add(rf);
  for (let i = 0; i < 4; i++) { const c = L.pmesh(new THREE.CylinderGeometry(.22, .25, 4.2, 14), L.paint('#ffffff', 'stone')); c.position.set(-2.4 + i * 1.6, 2.1, 4.4); mansion.add(c); }
  const ped = L.pbox(6.4, .5, 1.2, '#f8f4ea', 'stone'); ped.position.set(0, 4.4, 4.3); mansion.add(ped);
  for (const sx of [-1, 1]) for (const y of [2, 5.2]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.5), new THREE.MeshBasicMaterial({ color: '#3a4660', toneMapped: false })); w.position.set(sx * 3.3, y, 4.02); mansion.add(w); }
  const st = L.pbox(4, .3, 1.4, '#e8e0d0', 'stone'); st.position.set(0, .15, 4.7); mansion.add(st); }
const MDOOR = G3.doorway('#2a2a34', { frame: '#e8e0d0', inside: '#20202a' }); MDOOR.scale.setScalar(1.3); MDOOR.position.set(0, .3, 4.02); mansion.add(MDOOR);
const seal = TK.board(400, 220, 1.7, (g) => { g.fillStyle = '#fff8e8'; g.fillRect(0, 0, 400, 220); g.lineWidth = 14; g.strokeStyle = '#e0261c'; g.strokeRect(10, 10, 380, 200); TK.text(g, 'EMBARGADO', 200, 115, 72, '#e0261c'); });
seal.position.set(0, 2.0, 4.12); seal.rotation.z = -.08; mansion.add(seal);
const carL = X.makeCar('#d8b040', { stripe: '#1a1a1a' }); carL.rotation.y = Math.PI / 2 + .2; carL.position.set(MX + 4.5, 0, MZ + 3.6); EU.add(carL);
const carL2 = X.makeCar('#1a1c24'); carL2.rotation.y = Math.PI / 2 + .2; carL2.position.set(MX - 5.5, 0, MZ + 3.4); EU.add(carL2);
// bank vault
const VAU = new THREE.Group();
{ const fl = L.pbox(12, .2, 10, '#8a8c94', 'stone', { scale: .3 }); fl.position.y = -.1; VAU.add(fl);
  const wall = TK.board(512, 384, 8, (g) => { g.fillStyle = '#a8acb4'; g.fillRect(0, 0, 512, 384); for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) { const x = 8 + c * 63, y = 8 + r * 62; g.fillStyle = '#c8ccd4'; g.fillRect(x, y, 57, 56); g.strokeStyle = '#5a5e66'; g.lineWidth = 3; g.strokeRect(x, y, 57, 56); g.fillStyle = '#e0b040'; g.beginPath(); g.arc(x + 46, y + 28, 4, 0, 7); g.fill(); g.fillStyle = '#3a3e46'; g.font = '700 14px Inter'; g.fillText(String(100 + r * 8 + c), x + 8, y + 20); } });
  wall.position.set(0, 3, -3); VAU.add(wall);
  for (const sx of [-1, 1]) { const s = L.pbox(.2, 6, 10, '#8a8e98', 'metal', { metal: .4, rough: .5 }); s.position.set(sx * 4, 3, 2); VAU.add(s); }
  const tab = L.rbox(2.2, .1, 1.1, .03, '#4a4c54', 'metal'); tab.position.set(0, .9, -.6); VAU.add(tab); for (const sx of [-1, 1]) { const l = L.pbox(.1, .9, .9, '#3a3c44', 'metal'); l.position.set(sx * .95, .45, -.6); VAU.add(l); }
  const li = new THREE.PointLight('#fff2d8', 10, 9, 1.4); li.position.set(0, 3.5, 1); VAU.add(li); }
const CH = G3.chest(); CH.position.set(0, .95, -.65); VAU.add(CH);

// =============== cast ===============
const prota = new Toon({ shirt: '#3a9a6a', pants: '#3a3a4a', collar: '#e8e4dc', pattern: 'stripes', patternColor: '#2e8058', hair: { color: '#4a2a14', style: 'bowl' }, h: 1.78, seed: 81 });
const hermano = new Toon({ shirt: '#2a2a34', pants: '#22222a', collar: '#ffffff', tie: '#d8262c', hair: { color: '#1a1414', style: 'side' }, h: 1.82, seed: 87 });
const abuelo = new Toon({ shirt: '#8ab0d8', pants: '#7aa0c8', pattern: 'stripes', patternColor: '#a8c8e8', hair: { color: '#f2f2f4', style: 'side' }, beard: '#f4f4f6', glasses: true, h: 1.7, seed: 91 });
const notario = new Toon({ shirt: '#5a4a3a', pants: '#3a3028', collar: '#ffffff', tie: '#2a3a6a', hair: { color: '#9a9a9a', style: 'side' }, glasses: true, build: 'stout', h: 1.75, seed: 95 });
const cob1 = new Toon({ shirt: '#1e1e24', pants: '#18181e', collar: '#ffffff', tie: '#1a1a1a', hair: { color: '#1a1414', style: 'short' }, build: 'stout', h: 1.9, seed: 97 });
const cob2 = new Toon({ shirt: '#1e1e24', pants: '#18181e', collar: '#ffffff', tie: '#1a1a1a', hat: 'fedora', hatColor: '#1a1a20', build: 'stout', h: 1.88, seed: 99 });
const cast = [prota, hermano, abuelo, notario, cob1, cob2];
const only = (set, ...vis) => { cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); }); };
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 8)) : 0;
const bl = E.blinkAt;
const spoon = (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x, y); g.rotate(-.6); g.lineWidth = 10; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, 0); g.lineTo(70, 0); g.stroke(); g.lineWidth = 5; g.strokeStyle = '#c8ccd4'; g.stroke(); g.beginPath(); g.ellipse(84, 0, 18, 11, 0, 0, 7); g.fillStyle = '#c8ccd4'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.restore(); };
const paper = (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x + 10, y - 40); g.rotate(-.1); g.fillStyle = '#fbf6ea'; g.fillRect(-55, -75, 110, 150); g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(-55, -75, 110, 150); g.fillStyle = '#b8b4ac'; for (let l = 0; l < 6; l++) g.fillRect(-40, -55 + l * 20, 80 - (l % 2) * 20, 7); g.restore(); };
const keys = (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x, y - 20); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 16, 0, 7); g.stroke(); g.fillStyle = '#f0c848'; for (const a of [-.5, .3]) { g.save(); g.rotate(a); g.fillRect(-6, 10, 12, 46); g.strokeRect(-6, 10, 12, 46); g.restore(); } g.restore(); };
const fanCash = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y - 10); for (let i = 0; i < 5; i++) { g.save(); g.rotate(-.6 + i * .3); g.fillStyle = '#7ac070'; g.fillRect(-14, -90, 28, 90); g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(-14, -90, 28, 90); g.fillStyle = '#3a7a34'; g.font = '900 22px Inter'; g.textAlign = 'center'; g.fillText('$', 0, -40); g.restore(); } g.restore(); };
const watchHand = (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x, y - 10); g.beginPath(); g.arc(0, 0, 26, 0, 7); g.fillStyle = '#d8aa40'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fillStyle = '#f6eedc'; g.fill(); g.lineWidth = 3; g.stroke(); g.restore(); };

const ENV = {
  room: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff0dc', hemiGround: '#6a4a34', hemiI: 1.0, sunI: 1.1, sunColor: '#fff0d8', sunDir: [.4, .9, .8], exposure: 1.08, tint: '#fff4e8' },
  office: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe4c4', hemiGround: '#4a3020', hemiI: .95, sunI: 1.0, sunColor: '#ffe8c8', sunDir: [.4, .9, .8], exposure: 1.1, tint: '#fff0e0' },
  night: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#8a90d0', hemiGround: '#2a2030', hemiI: .55, sunI: .4, sunColor: '#9aa8ff', sunDir: [.4, .9, .8], exposure: 1.15, tint: '#f0e8ff' },
  city: { ...CE.env, exposure: 1.02 },
  gray: { ...CE.env, skyTop: '#6a7280', skyBot: '#c4c8cc', fog: ['#b8bcc0', 40, 200], hemiSky: '#c8ccd4', hemiI: 1.0, sunI: 1.0, sunColor: '#e8eef4', exposure: 1.02, tint: '#e8ecf0' },
  vault: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#e8f0ff', hemiGround: '#4a4c54', hemiI: .9, sunI: .9, sunColor: '#fff2dd', sunDir: [.3, .9, .8], exposure: 1.08, tint: '#fff4e8' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; update(t, lt); }, hard: !!o.hard });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
const sitBed = (c, x, z) => c.set(x, .5, z);
const SIT = { legL: [85, -10], legR: [80, -10] };
const dim = (a) => { ctx.save(); ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); };
const NOTE = ['La herencia era una prueba.', 'Todo lo que le dejé a tu', 'hermano… son mis deudas.', 'Lo verdadero lo guardé para', 'quien estuvo conmigo.'];

// ===================== SHOTS =====================
// 0a — hook: five years caring for grandpa: soup spoon by the bed
const tAno = T(0, 'años…'), tAbu = T(0, 'abuelo'), tHer = T(0, 'herencia'), tHno = T(0, 'hermano.');
S(0, tAbu - .1, 'BED', 'room', (t, lt) => {
  only(BED, prota, abuelo); sitBed(abuelo, 2.4, -2.2); abuelo.draw({ ...SIT, face: 'content', facing: -1, t, blink: bl(t, 2), talk: Math.sin(t * 6) > .3 ? .4 : 0 });
  prota.set(1.0, 0, -.9); prota.draw({ face: 'smile', facing: 1, look: [1, .2], t, armR: [100, 30], extra: spoon, blink: bl(t, 1) });
  cam(v3(2.0, 1.7, 2.9), v3(1.7, 1.2, -1.6), 40); lens = { focus: 3.6, blur: 6 };
  fx = (t) => { TK.title(t, ['LO CUIDÓ', '5 AÑOS'], tAbu - .15, ['#ffffff', '#ffd23f'], 300, 124); };
});
// 0b — "y el abuelo le dejó toda la herencia" the notary reads the will
S(tAbu - .1, tHer + .3, 'OFI', 'office', (t, lt) => {
  only(OFI, notario, prota, hermano); smallBox.visible = false;
  notario.set(0, 0, -2.0); notario.draw({ face: 'stern', facing: 1, t, extra: paper, armR: [90, 30], talk: talk(t, tAbu, tHer + .3) * .5 });
  prota.set(-.6, 0, .2); prota.draw({ face: 'neutral', facing: 1, look: [.5, .2], t, back: true });
  hermano.set(.6, 0, .3); hermano.draw({ face: 'smug', facing: -1, look: [-.5, .2], t, back: true });
  cam(v3(.1, 1.9, 4.4), v3(0, 1.4, -1.6), 42); lens = { focus: 5.2, blur: 4 };
  fx = (t) => { F.pill('EL TESTAMENTO', W / 2, 330, 84, '#7a4a2a', tAbu, t); };
}, { hard: true });
// 0c — "a su hermano." the brother's grin, the hero's shock
S(tHer + .3, CUT(1), 'OFI', 'office', (t, lt) => {
  only(OFI, prota, hermano); prota.set(-.55, 0, .2); prota.draw({ face: 'shock', facing: 1, look: [1, 0], t });
  hermano.set(.55, 0, .3); hermano.draw({ face: 'evil', facing: -1, look: [-1, 0], t, armR: [60, 110], sticker: 'sparkle', stickerK: 1 });
  cam(v3(.2, 1.5, 4.0), v3(.1, 1.5, .25), 38); lens = { focus: 3.8, blur: 7 };
  fx = (t) => { F.pill('TODO PARA SU HERMANO', W / 2, 300, 66, '#d8262c', tHno - .05, t); };
}, { hard: true });
// 1a — "Su hermano, el que nunca lo visitó," sepia: grandpa alone, the empty chair
const tNun = T(1, 'nunca'), tCas = T(1, 'casa,'), tAut = T(1, 'autos'), tCue = T(1, 'cuentas.');
S(CUT(1), T(1, 'se') - .15, 'BED', 'room', (t, lt) => {
  only(BED, abuelo); sitBed(abuelo, 2.4, -2.2); abuelo.draw({ ...SIT, face: 'sad', facing: -1, look: [-1, 0], t });
  cam(v3(1.2, 1.7, 1.2), v3(2.4, 1.3, -2.2), 40); lens = { focus: 3.6, blur: 5 };
  fx = (t) => { TK.sepiaFrame(t, CUT(1), .85); TK.stamp('NUNCA LO VISITÓ', W / 2, 330, 80, tNun, t, -.07); };
}, { hard: true });
// 1b — "se quedó con la casa," the brother on the steps of the mansion, jingling keys
S(T(1, 'se') - .15, tAut - .1, 'EU', 'city', (t, lt) => {
  only(EU, hermano); MDOOR.userData.open(0); seal.visible = false;
  hermano.set(MX, .3, MZ + 1.6); hermano.draw({ face: 'grin', facing: 1, t, armR: [130, 40 + 20 * Math.sin(t * 10)], extra: keys });
  cam(v3(MX + 2.2, 1.6, MZ + 9), v3(MX, 3.0, MZ), 46); lens = { focus: 7.5, blur: 2 };
  fx = (t) => { F.pill('LA CASA', W / 2, 330, 100, '#3a7ac8', tCas - .1, t); };
}, { hard: true });
// 1c — "los autos" leaning on the gold car
S(tAut - .1, tCue - .1, 'EU', 'city', (t, lt) => {
  only(EU, hermano); seal.visible = false; hermano.set(MX + 3.3, 0, MZ + 5.0); hermano.draw({ face: 'smug', facing: 1, t, lean: -8, armR: [-30, 30], armL: [40, 120] });
  cam(v3(MX + 1.0, 1.3, MZ + 9), v3(MX + 4.0, 1.0, MZ + 4.2), 38); lens = { focus: 5, blur: 5 };
  fx = (t) => { F.pill('LOS AUTOS', W / 2, 330, 100, '#d8a020', tAut - .1, t, INK); };
}, { hard: true });
// 1d — "y las cuentas." fanning a wad of cash
S(tCue - .1, CUT(2), 'EU', 'city', (t, lt) => {
  only(EU, hermano); seal.visible = false; hermano.set(MX + 1.2, 0, MZ + 6.2); hermano.draw({ face: 'evil', facing: -1, t, armL: [120, 20], extra: fanCash, sticker: 'sparkle', stickerK: 1 });
  cam(v3(MX + .6, 1.45, MZ + 9.6), v3(MX + 1.2, 1.5, MZ + 6.2), 32); lens = { focus: 3.4, blur: 10 };
  fx = (t) => { F.pill('LAS CUENTAS', W / 2, 300, 100, '#3a9a5a', tCue - .1, t); };
}, { hard: true });
// 2 — "¿Y a él?" alone in the office, small
S(CUT(2), CUT(3), 'OFI', 'office', (t, lt) => {
  only(OFI, prota); smallBox.visible = false; prota.set(0, 0, .2); prota.draw({ face: 'sad', facing: 1, look: [0, -.4], t, armL: [10, 10], armR: [-10, -10] });
  cam(v3(-.3, 2.7, 4.6), v3(.25, 1.1, .2), 44); lens = { focus: 5, blur: 4 };
  fx = (t) => { TK.sticker('?', W / 2 + 200, 560, 170, '#ffd23f', SEG(2) + .1, t, .1); };
}, { hard: true });
// 3a — "Una caja…" the notary pushes a small box across the desk; the lid lifts
const tRel = T(3, 'reloj'), tVie = T(3, 'viejo.');
S(CUT(3), tRel - .1, 'OFI', 'office', (t, lt) => {
  only(OFI, prota, notario); smallBox.visible = true; const k = easeOut(CUT(3), CUT(3) + .7, t); smallBox.position.set(lerp(.4, -.1, k), 1.14, -1.4 + k * .4);
  smallBox.getObjectByName('lid').position.set(0, .18 + easeOut(tRel - .5, tRel - .1, t) * .1, 0);
  notario.set(.6, 0, -2.2); notario.draw({ face: 'smug', facing: -1, t, armR: [80, 30] });
  prota.set(-.5, 0, -.1); prota.draw({ face: 'think', facing: 1, look: [.5, -.6], t, back: true });
  cam(v3(.6, 1.9, 1.4), v3(-.1, 1.15, -1.1), 38); lens = { focus: 1.7, blur: 10 };
  fx = (t) => { F.pill('UNA CAJA', W / 2, 330, 96, '#7a4a2a', SEG(3) + .05, t); };
});
// 3b — "con un reloj viejo." the pocket watch, close (2D), ticking
S(tRel - .1, CUT(4), 'OFI', 'office', (t, lt) => {
  only(OFI, prota); smallBox.visible = true; prota.set(-.5, 0, -.1); prota.draw({ face: 'sad', facing: 1, t });
  cam(v3(.6, 1.9, 1.4), v3(-.1, 1.15, -1.1), 38); lens = { focus: .3, blur: 16 };
  fx = (t) => { dim(.35); G3.pocketWatch(W / 2, 760, 250 * backOut(tRel - .1, tRel + .25, t), t, { rot: -.08 }); F.pill('UN RELOJ VIEJO', W / 2, 330, 84, '#8a6a3a', tVie - .05, t); };
}, { hard: true });
// 4 — "Todos se burlaron." brother and notary laughing
const tBur = T(4, 'burlaron.');
S(CUT(4), CUT(5), 'OFI', 'office', (t, lt) => {
  only(OFI, hermano, notario); smallBox.visible = false;
  hermano.set(-.4, 0, -.6); hermano.draw({ face: 'cheeky', facing: 1, t, lean: 6 * Math.sin(t * 12), armL: [40, 100], talk: .6 + .4 * Math.sin(t * 17) });
  notario.set(.5, 0, -.9); notario.draw({ face: 'grin', facing: -1, t, lean: -5 * Math.sin(t * 11), talk: .5 + .5 * Math.sin(t * 15) });
  cam(v3(.05, 1.5, 3.6), v3(.05, 1.5, -.75), 38); lens = { focus: 4.3, blur: 6 };
  fx = (t) => { for (let i = 0; i < 3; i++) TK.sticker('JA', W / 2 + (i - 1) * 250, 330 + (i % 2) * 90 + Math.sin(t * 9 + i) * 14, 110, '#ffd23f', SEG(4) + i * .12, t, (i - 1) * .2); };
}, { hard: true });
// 5a — "Esa noche," his little room, desk lamp, the watch in his hand
const tAbr = T(5, 'abrió'), tDet = T(5, 'detrás.');
S(CUT(5), tAbr - .2, 'CUA', 'night', (t, lt) => {
  only(CUA, prota); prota.set(-2.0, 0, -1.2); prota.draw({ face: 'sad', facing: -1, look: [-.4, -.5], t, armR: [80, 40], extra: watchHand, blink: bl(t, 2) });
  cam(v3(-.4, 1.6, 1.6), v3(-2.1, 1.3, -1.4), 38); lens = { focus: 2.5, blur: 8 };
  fx = (t) => { F.pill('ESA NOCHE', W / 2, 330, 90, '#3a3a6a', SEG(5), t); };
});
// 5b — "el reloj se abrió por detrás." click: the back lid swings open, a glow
S(tAbr - .2, CUT(6), 'CUA', 'night', (t, lt) => {
  only(CUA, prota); prota.set(-2.0, 0, -1.2); prota.draw({ face: 'shock', facing: -1, t, armR: [80, 40], extra: watchHand });
  cam(v3(-.4, 1.6, 1.6), v3(-2.1, 1.3, -1.4), 38); lens = { focus: .3, blur: 16 };
  fx = (t) => { dim(.45); G3.pocketWatch(W / 2, 760, 260, t, { back: easeOut(tAbr - .05, tDet + .3, t) * .55 + (t > tAbr - .05 ? .05 : 0) }); if (t > tAbr) TK.sticker('¡CLIC!', W / 2 + 220, 420, 100, '#ffd23f', tAbr, t, .1); };
}, { hard: true });
// 6 — "Adentro había una llave… y una nota." inside: the key rises, then the folded note
const tLla = T(6, 'llave…'), tNot = T(6, 'nota.');
S(CUT(6), CUT(7), 'CUA', 'night', (t, lt) => {
  only(CUA, prota); prota.set(-2.0, 0, -1.2); prota.draw({ face: 'awe', facing: -1, t, armR: [80, 40] });
  cam(v3(-.5, 1.65, 1.5), v3(-2.1, 1.3, -1.4), 36); lens = { focus: .3, blur: 16 };
  fx = (t) => { dim(.5); G3.pocketWatch(W / 2, 820, 260, t, { back: 1 }); const k = easeOut(tLla - .1, tLla + .5, t);
    G3.keyIcon(W / 2 - 40, lerp(800, 480, k), lerp(.6, 1.4, k), -.3 + k * .3, k); F.pill('UNA LLAVE', W / 2, 300, 84, '#d8a020', tLla, t, INK);
    if (t > tNot - .1) { const n = easeOut(tNot - .1, tNot + .4, t); G3.noteCard(W / 2 + 60, 1450, 420 * n + 1, ['…'], n, 1, { size: 60, rot: .06 }); F.pill('UNA NOTA', W / 2, 1640, 76, '#5a4a3a', tNot, t); } };
}, { hard: true });
// 7–9 — the note, in grandpa's handwriting (with the old man smiling, faded, behind)
const tPru = T(7, 'prueba.'), tDeu = T(8, 'deudas.'), tVer = T(9, 'verdadero'), tCon = T(9, 'conmigo».');
const noteShot = (t, w, a) => { dim(.55); const [x, y] = TK.toScreen(abuelo.sprite.position.x, abuelo.sprite.position.y + 1.4, abuelo.sprite.position.z);
  G3.ghostGlow(x, y, 520, .4 * a, '255,220,170'); G3.noteCard(W / 2, 640, 900, NOTE, 1, w, { size: 52, ratio: .62 }); };
S(CUT(7), CUT(8) + .5, 'CUA', 'night', (t, lt) => {
  only(CUA, prota, abuelo); prota.set(-1.95, 0, -1.0); prota.draw({ face: 'awe', facing: -1, t, armR: [90, 30], extra: paper });
  abuelo.set(-2.9, 0, -2.0); abuelo.draw({ face: 'smile', facing: 1, t }); abuelo.sprite.material.opacity = .55; abuelo.sprite.material.transparent = true;
  cam(v3(-1.4, 1.5, 2.2), v3(-2.4, 1.4, -1.4), 38); lens = { focus: 3.4, blur: 9 };
  fx = (t) => { noteShot(t, easeOut(SEG(7) - .1, tPru + .4, t) * (27 / 120) + easeOut(SEG(8), tDeu + .2, t) * (48 / 120), 1); };
}, { hard: true });
// 8b — "son mis deudas." cut to the brother: bills rain on him
S(CUT(8) + .5, CUT(9), 'EU', 'gray', (t, lt) => {
  only(EU, hermano); seal.visible = false; hermano.set(MX, .3, MZ + 1.6); hermano.draw({ face: 'terror', facing: 1, t, armL: [150, 30], armR: [-150, -30], sticker: 'sweat', stickerK: 1.2 });
  cam(v3(MX + .5, 1.6, MZ + 5.6), v3(MX, 1.9, MZ + 1.6), 38, shake(t, tDeu, .4, .8)); lens = { focus: 4, blur: 6 };
  fx = (t) => { G3.bills(t, CUT(8) + .45, 18); TK.stamp('DEUDAS', W / 2, 330, 130, tDeu, t, -.08); };
}, { hard: true });
// 9a — «Lo verdadero lo guardé…» the bank vault: the key turns, the chest opens, gold light
S(CUT(9), tCon - .05, 'VAU', 'vault', (t, lt) => {
  only(VAU, prota); const k = easeOut(tVer, tVer + 1.0, t); CH.userData.open(k);
  prota.set(-.85, 0, .7); prota.draw({ face: k > .3 ? 'awe' : 'think', facing: 1, look: [.3, -.6], t, armR: [70, 30] });
  cam(v3(-.3, 1.9, 3.3), v3(-.3, 1.2, -.3), 44); lens = { focus: 3, blur: 6 };
  fx = (t) => { X.rays(t, .5 * k, W / 2, 900, '255,214,120'); G3.motes(t, k, '255,220,140'); F.pill('LO VERDADERO', W / 2, 320, 92, '#d8a020', tVer, t, INK); };
});
// 9b — "para quien estuvo conmigo." his face lit gold, crying and smiling; the watch on his chest
S(tCon - .05, CUT(10), 'VAU', 'vault', (t, lt) => {
  only(VAU, prota); CH.userData.open(1); prota.set(-.3, 0, .35); prota.draw({ face: 'blissful', facing: 1, t, armR: [100, 30], extra: watchHand, sticker: 'tear', stickerK: 1 });
  cam(v3(.5, 1.5, 2.8), v3(-.3, 1.45, .35), 32); lens = { focus: 2.6, blur: 10 };
  fx = (t) => { G3.motes(t, 1, '255,220,140'); F.pill('PARA QUIEN ESTUVO CON ÉL', W / 2, 300, 60, '#3a9a6a', tCon - .1, t); };
}, { hard: true });
// 10 — "Su hermano heredó la casa…" the mansion, door sealed EMBARGADO, two collectors
S(CUT(10), CUT(11), 'EU', 'gray', (t, lt) => {
  only(EU, hermano, cob1, cob2); MDOOR.userData.open(0); seal.visible = true;
  hermano.set(MX + .2, .3, MZ + 1.8); hermano.draw({ face: 'shock', facing: 1, t, armL: [40, 30] });
  cob1.set(MX - 1.0, 0, MZ + 3.0); cob1.draw({ face: 'stern', facing: 1, t, extra: paper, armR: [90, 30] }); cob2.set(MX + 1.4, 0, MZ + 3.1); cob2.draw({ face: 'stern', facing: -1, t });
  cam(v3(MX + .9, 1.8, MZ + 9.6), v3(MX + .2, 2.0, MZ + 2.2), 44); lens = { focus: 7.4, blur: 3 };
  fx = (t) => { F.pill('LA CASA…', W / 2, 300, 90, '#4a5468', T(10, 'casa…'), t); };
}, { hard: true });
// 11 — "y también todo lo que debía." bills rain, he sinks to his knees; stamp; fade
const tDeb = T(11, 'debía.');
S(CUT(11), END, 'EU', 'gray', (t, lt) => {
  only(EU, hermano, cob1, cob2); seal.visible = true; const kn = easeOut(CUT(11), CUT(11) + .6, t);
  hermano.set(MX + .2, .3, MZ + 1.8); hermano.draw({ face: 'crying', facing: 1, t, armL: [150, 30], armR: [-150, -30], legL: [lerp(6, 90, kn), lerp(0, -100, kn)], legR: [lerp(-6, 80, kn), lerp(0, -95, kn)], bob: -kn * 1.4, sticker: 'tear', stickerK: 1 });
  cob1.set(MX - 1.0, 0, MZ + 3.0); cob1.draw({ face: 'stern', facing: 1, t, extra: paper, armR: [90, 30] }); cob2.set(MX + 1.4, 0, MZ + 3.1); cob2.draw({ face: 'smug', facing: -1, t });
  const k = easeOut(CUT(11), END, t); cam(v3(MX + .3, 2.2 + k * 2, MZ + 6 + k * 3.5), v3(MX + .2, 1.3, MZ + 2), 42); lens = { focus: 4.5 + k * 3, blur: 4 };
  fx = (t) => { G3.bills(t, CUT(11) - .2, 9); TK.stamp('Y TODAS SUS DEUDAS', W / 2, 330, 70, tDeb - .1, t, -.06); TK.blackout(ss(END - .4, END, t)); };
}, { hard: true });

E.run({
  duration: END, sets: { BED, OFI, EU, CUA, VAU }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 40); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: true }, xfade: 3 / 30,
});
