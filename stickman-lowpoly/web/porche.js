// LA LUZ DEL PORCHE — guion del usuario (historia con giro), cartoon 3D, 60 fps,
// cámara y grado RicksClips medidos, narrador Jorge. Escenarios: pueblo de noche (casa de adobe con porche y foco),
// la sala (tíos con el recibo, el abuelo que no contesta, flashback sepia del niño espiando), noche de lluvia.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as G3 from './giro3.js';
import * as G4 from './giro4.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
L.cine(L.RICKS);
const { T, CUT, SEG, END, WD } = await K.timing('porche');

// =============== sets ===============
const CE = TK.city({ kind: 'pueblo', seed: 6, lit: true }); const EXT = CE.G;
const near = CE.blds.filter(b => b.side < 0).sort((a, b) => Math.abs(a.x) - Math.abs(b.x))[0]; near.b.visible = false;
const MX = near.x, MZ = -7.6;
const PH = G4.porchHouse({ wall: '#e8b07a', roof: '#7a3e2a', door: '#2f6a8a' }); PH.G.position.set(MX, 0, MZ); EXT.add(PH.G);
const PZ = MZ, DX = MX - 1.2; // door world x
const bulbW = () => PH.bulbWorld();
const RO = TK.room({ wall: '#e8c89a', wall2: '#dcb888', floor: '#8a5a3a', lampI: 6 }); const SALA = RO.G; RO.bed.visible = false; RO.win.position.y = 2.1;
const nightSky = (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#060a20'); gr.addColorStop(1, '#1a2850'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(70, 60, 18, 0, 7); g.fill(); g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(190, 200, 10, 0, 7); g.fill(); };
{ const { g, t } = RO.sky.userData; nightSky(g); t.needsUpdate = true; }
const sofa = new THREE.Group(); sofa.position.set(-1.4, 0, -.9); SALA.add(sofa);
{ const base = L.rbox(2.6, .45, 1.0, .12, '#7a3a4a', 'grain'); base.position.y = .32; sofa.add(base); const bk = L.rbox(2.6, .7, .3, .12, '#6a2e3e', 'grain'); bk.position.set(0, .8, -.4); sofa.add(bk);
  for (const sx of [-1, 1]) { const ar = L.rbox(.3, .55, 1.0, .1, '#6a2e3e', 'grain'); ar.position.set(sx * 1.3, .55, 0); sofa.add(ar); } }
const arm = new THREE.Group(); arm.position.set(1.6, 0, -1.6); SALA.add(arm);
{ const base = L.rbox(1.0, .45, .95, .12, '#3a6a5a', 'grain'); base.position.y = .32; arm.add(base); const bk = L.rbox(1.0, .9, .25, .1, '#2e5a4a', 'grain'); bk.position.set(0, .9, -.38); arm.add(bk);
  for (const sx of [-1, 1]) { const ar = L.rbox(.2, .55, .95, .08, '#2e5a4a', 'grain'); ar.position.set(sx * .5, .55, 0); arm.add(ar); } }
const lampF = new THREE.PointLight('#ffc070', 6, 6, 1.4); lampF.position.set(2.6, 1.9, -1.4); SALA.add(lampF);
const photo = TK.board(256, 200, .9, (g) => { g.fillStyle = '#5a3a24'; g.fillRect(0, 0, 256, 200); g.fillStyle = '#f4ecd8'; g.fillRect(14, 14, 228, 172); g.fillStyle = '#c8d8e8'; g.fillRect(24, 24, 208, 152);
  for (const [x, c] of [[70, '#4a7fd8'], [128, '#c84a8a'], [186, '#e8743a']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, 150, 22, 30, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, 98, 20, 0, 7); g.fill(); } });
photo.position.set(1.4, 2.0, -2.88); SALA.add(photo);

// =============== cast ===============
const abuelo = new Toon({ shirt: '#8a6a4a', pants: '#5a4a3a', collar: '#f0e8d8', pattern: 'plaid', patternColor: '#6a4e34', hair: { color: '#f2f2f4', style: 'side' }, beard: '#f4f4f6', h: 1.68, seed: 41 });
const abueloJ = new Toon({ shirt: '#8a6a4a', pants: '#5a4a3a', collar: '#f0e8d8', pattern: 'plaid', patternColor: '#6a4e34', hair: { color: '#8a8a8a', style: 'side' }, h: 1.74, seed: 41 });
const nieto = new Toon({ shirt: '#e8743a', pants: '#2f3a5a', hat: 'hood', hatColor: '#e8743a', hair: { color: '#4a2a14', style: 'bowl' }, h: 1.78, seed: 43 });
const nino = new Toon({ shirt: '#e8743a', pants: '#2f3a5a', hair: { color: '#4a2a14', style: 'bowl' }, build: 'kid', seed: 43 });
const tio = new Toon({ shirt: '#4a7fd8', pants: '#2a2a34', collar: '#ffffff', hair: { color: '#2a1a14', style: 'short' }, build: 'stout', h: 1.8, seed: 47 });
const tia = new Toon({ shirt: '#c84a8a', pants: '#3a2a3a', hair: { color: '#3a1a14', style: 'bun' }, h: 1.66, seed: 49 });
const hijo = new Toon({ shirt: '#4a5a3a', pants: '#2a2a2a', collar: '#8a8a7a', hair: { color: '#2a1a14', style: 'side' }, beard: '#3a2a20', h: 1.82, seed: 41 });
const cast = [abuelo, abueloJ, nieto, nino, tio, tia, hijo];
const only = (set, ...vis) => { sofa.visible = true; cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); }); };
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 8)) : 0;
const bl = E.blinkAt;
const SIT = { legL: [85, -10], legR: [80, -10] };
const cup = (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x, y - 20); g.fillStyle = '#f4f4f0'; g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.rect(-22, -30, 44, 46); g.fill(); g.stroke(); g.beginPath(); g.arc(26, -8, 12, -1.4, 1.4); g.stroke(); g.restore(); };
const keyHand = (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x + 10, y - 10); g.rotate(-.5); g.fillStyle = '#f0c848'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(-26, 0, 15, 0, 7); g.fill(); g.stroke(); g.fillRect(-12, -6, 50, 12); g.strokeRect(-12, -6, 50, 12); g.restore(); };

const ENV = {
  night: { ...CE.env, skyTop: '#060918', skyBot: '#1e2448', fog: ['#151a30', 30, 160], hemiSky: '#5a6aa8', hemiGround: '#1a1420', hemiI: .6, sunI: .4, sunColor: '#8aa0ff', exposure: 1.12, tint: '#e4e8ff' },
  rain: { ...CE.env, skyTop: '#04060e', skyBot: '#141a2c', fog: ['#10141f', 20, 110], hemiSky: '#6a78a8', hemiGround: '#120e16', hemiI: .5, sunI: .3, sunColor: '#9ab0ff', exposure: 1.1, tint: '#d8e0ff' },
  sala: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe8c8', hemiGround: '#5a3a24', hemiI: .95, sunI: 1.0, sunColor: '#fff0d8', sunDir: [.4, .9, .8], exposure: 1.1, tint: '#fff2e4' },
  salaN: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#b8b0e0', hemiGround: '#2a2030', hemiI: .7, sunI: .6, sunColor: '#c0c8ff', sunDir: [.4, .9, .8], exposure: 1.15, tint: '#f0ecff' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; update(t, lt); }, hard: !!o.hard });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
const bulbScreen = () => { const b = bulbW(); return TK.toScreen(b.x, b.y, b.z); };
const glowFx = (t, r = 260, a = 1, moths = 4) => { const [x, y] = bulbScreen(); G4.bulbGlow(x, y, r, a, t, moths); };
const rock = (t) => { PH.chair.rotation.x = Math.sin(t * 2.2) * .07; };

// ===================== SHOTS =====================
// 0a — hook: the house at night, the porch bulb on. Title.
const tEnc = T(0, 'ENCENDIDA'), tNoc = T(0, 'noches.');
S(0, tEnc - .1, 'EXT', 'night', (t, lt) => {
  only(EXT, abuelo); PH.setBulb(1); PH.door.userData.open(0); rock(t);
  abuelo.set(MX + 2.3, .6, PZ + 1.3); abuelo.draw({ ...SIT, face: 'content', facing: -1, t, blink: bl(t, 1), extra: cup, armR: [70, 40] });
  cam(v3(MX - 1.2, 1.7, PZ + 12), v3(MX + .3, 2.9, PZ + .8), 50); lens = { focus: 11.5, blur: 2 };
  fx = (t) => { glowFx(t, 160, .8, 3); TK.title(t, ['20 AÑOS', 'CON LA LUZ', 'ENCENDIDA…'], 2.1, ['#ffffff', '#ffffff', '#ffd23f'], 290, 104); };
});
// 0b — "ENCENDIDA todas las noches." close on the bulb, moths
S(tEnc - .1, CUT(1), 'EXT', 'night', (t, lt) => {
  only(EXT, abuelo); PH.setBulb(1); rock(t); abuelo.set(MX + 2.3, .6, PZ + 1.3); abuelo.draw({ ...SIT, face: 'content', facing: -1, t, extra: cup, armR: [70, 40] });
  const b = bulbW(); cam(v3(b.x + .9, b.y - .5, b.z + 2.4), v3(b.x + .2, b.y - .25, b.z), 34); lens = { focus: 2.5, blur: 10 };
  fx = (t) => { glowFx(t, 260, .7, 6); F.pill('TODAS LAS NOCHES', W / 2, 320, 80, '#e8a020', tNoc - .25, t, INK); };
}, { hard: true });
// 1 — "Desde hace VEINTE AÑOS." years fly, counter stamp
const tVei = T(1, 'VEINTE');
S(CUT(1), CUT(2), 'EXT', 'night', (t, lt) => {
  only(EXT, abuelo); PH.setBulb(1); rock(t); abuelo.set(MX + 2.3, .6, PZ + 1.3); abuelo.draw({ ...SIT, face: 'sleep', facing: -1, t });
  cam(v3(MX + .2, 1.8, PZ + 6.5), v3(MX + .6, 1.9, PZ + 1), 42); lens = { focus: 5.5, blur: 4 };
  fx = (t) => { glowFx(t, 300, 1, 3); TK.calendarRain(t, SEG(1) - .1, ['2006', '2010', '2014', '2018', '2022', '2026']); TK.stamp('20 AÑOS', W / 2, 1520, 150, tVei, t, -.08); };
}, { hard: true });
// 2 — "Nadie sabe por qué." the uncle and aunt shrug in the living room
S(CUT(2), CUT(3), 'SALA', 'salaN', (t, lt) => {
  only(SALA, tio, tia); tio.set(-.6, 0, -.2); tio.draw({ face: 'think', facing: 1, t, armL: [120, 60], armR: [-120, -60], look: [.2, -.5] });
  tia.set(.6, 0, -.4); tia.draw({ face: 'suspicious', facing: -1, t, armL: [110, 60], armR: [-110, -60] });
  cam(v3(0, 1.5, 3.6), v3(0, 1.5, -.3), 38); lens = { focus: 3.9, blur: 6 };
  fx = (t) => { TK.sticker('?', W / 2 - 230, 520, 160, '#ffd23f', SEG(2) + .05, t, -.15); TK.sticker('?', W / 2 + 230, 480, 140, '#ffd23f', SEG(2) + .2, t, .15); };
}, { hard: true });
// 3a — "Mis tíos le dicen…" the uncle waves the electricity bill
const tGas = T(3, 'gasta'), tPla = T(3, 'plata.');
S(CUT(3), tGas - .05, 'SALA', 'salaN', (t, lt) => {
  only(SALA, tio); tio.set(.2, 0, -.4); tio.draw({ face: 'furious', facing: 1, t, armR: [140 + 15 * Math.sin(t * 14), 40], sticker: 'vein', stickerK: 1, talk: talk(t, SEG(3), tGas) });
  cam(v3(-.5, 1.6, 2.6), v3(.3, 1.6, -.4), 38); lens = { focus: 3, blur: 8 };
  fx = (t) => { G4.bill(W / 2 + 160, 640, .95, backOut(SEG(3), SEG(3) + .3, t), 0, -.1 + Math.sin(t * 14) * .04); };
}, { hard: true });
// 3b — "que gasta mucha plata." total climbs, the aunt points at the light, money flies
S(tGas - .05, CUT(4), 'SALA', 'salaN', (t, lt) => {
  only(SALA, tio, tia); tio.set(-.5, 0, -.3); tio.draw({ face: 'furious', facing: 1, t, armR: [140, 40], sticker: 'steam', stickerK: 1, talk: .6 });
  tia.set(.5, 0, -.5); tia.draw({ face: 'scream', facing: -1, t, armL: [150, 10], talk: talk(t, tGas, tPla + .4) });
  cam(v3(.1, 1.55, 3.6), v3(0, 1.55, -.4), 38, shake(t, tPla, .3, .5)); lens = { focus: 3.9, blur: 6 };
  fx = (t) => { K.moneyRain(t, tGas, 1, 30); G4.bill(W / 2, 700, .85, 1, easeOut(tGas, tPla + .2, t), -.06); };
}, { hard: true });
// 4 — "Él ni contesta." grandpa sips his coffee, eyes closed; crickets
S(CUT(4), CUT(5), 'SALA', 'salaN', (t, lt) => {
  only(SALA, abuelo, tio); abuelo.set(1.6, .22, -1.55); abuelo.draw({ ...SIT, face: 'content', facing: -1, t, extra: cup, armR: [70 + 10 * Math.sin(t * 2), 40] });
  tio.set(-.2, 0, .3); tio.draw({ face: 'furious', facing: 1, t, back: true, armR: [130, 40], lean: 6 * Math.sin(t * 9) });
  cam(v3(.2, 1.4, 2.4), v3(1.5, 1.15, -1.5), 36); lens = { focus: 2.2, blur: 10 };
  fx = (t) => { TK.sticker('…', W / 2 + 170, 520, 150, '#ffffff', SEG(4) + .2, t, 0); };
}, { hard: true });
// 5a — flashback: the boy peeks over the armchair
const tMir = T(5, 'mirar'), tCad = T(5, 'CADA');
S(CUT(5), tMir - .1, 'SALA', 'salaN', (t, lt) => {
  only(SALA, nino, abueloJ); sofa.visible = false; nino.set(.9, 0, .3); nino.draw({ face: 'think', facing: -1, t, look: [-1, -.2], blink: bl(t, 3) });
  abueloJ.set(-1.6, 0, -2.3); abueloJ.draw({ face: 'neutral', facing: 1, t, back: true });
  cam(v3(2.0, 1.0, 2.6), v3(.4, .95, .1), 36); lens = { focus: 2.4, blur: 10 };
  fx = (t) => { TK.sepiaFrame(t, CUT(5), .9); F.pill('DE NIÑO', W / 2, 320, 90, '#8a6a3a', SEG(5), t); };
}, { hard: true });
// 5b — "lo veía mirar hacia la calle CADA NOCHE…" grandpa at the window, back to us
S(tMir - .1, CUT(6), 'SALA', 'salaN', (t, lt) => {
  only(SALA, nino, abueloJ); sofa.visible = false; nino.set(.9, 0, .3); nino.draw({ face: 'awe', facing: -1, t, back: true });
  abueloJ.set(-1.6, 0, -2.3); abueloJ.draw({ face: 'neutral', facing: 1, t, back: true, armL: [20, 10] });
  cam(v3(1.6, 1.4, 2.6), v3(-1.5, 1.8, -2.4), 38); lens = { focus: 5.5, blur: 4 };
  fx = (t) => { TK.sepiaFrame(t, -1, .9); TK.stamp('CADA NOCHE', W / 2, 360, 110, tCad, t, -.06); };
}, { hard: true });
// 6 — "como esperando a alguien." over his shoulder: the empty street, the bulb on
S(CUT(6), CUT(7), 'EXT', 'night', (t, lt) => {
  only(EXT, abueloJ); PH.setBulb(1); rock(t); abueloJ.set(MX + 2.3, .6, PZ + 1.3); abueloJ.draw({ ...SIT, face: 'worried', facing: -1, t, look: [-.3, .1], blink: bl(t, 2) });
  cam(v3(MX + 2.3, 1.4, PZ + 4.6), v3(MX + 2.75, 1.55, PZ + 1.3), 40); lens = { focus: 3.3, blur: 5 };
  fx = (t) => { TK.sepiaFrame(t, -1, .9); TK.sticker('?', W / 2 + 300, 430, 130, '#ffd23f', SEG(6) + .3, t, .1); };
}, { hard: true });
// 7a — present: "Este año me dio una llave" grandpa (older) in the armchair, grandson in front
const tLla = T(7, 'llave'), tDij = T(7, 'dijo:');
S(CUT(7), tLla - .1, 'SALA', 'sala', (t, lt) => {
  only(SALA, abuelo, nieto); abuelo.set(1.6, .22, -1.55); abuelo.draw({ ...SIT, face: 'smile', facing: -1, t, armR: [100, 30], extra: keyHand, blink: bl(t, 2) });
  nieto.set(.3, 0, -.6); nieto.draw({ face: 'neutral', facing: 1, t, look: [1, .2] });
  cam(v3(-.4, 1.5, 3.2), v3(.9, 1.3, -1.1), 40); lens = { focus: 4, blur: 5 };
  fx = (t) => { F.pill('ESTE AÑO', W / 2, 320, 90, '#3a7ac8', SEG(7), t); };
});
// 7b — the key, close (2D)
S(tLla - .1, CUT(8), 'SALA', 'sala', (t, lt) => {
  only(SALA, abuelo, nieto); abuelo.set(1.6, .22, -1.55); abuelo.draw({ ...SIT, face: 'smile', facing: -1, t, armR: [100, 30] });
  nieto.set(.3, 0, -.6); nieto.draw({ face: 'think', facing: 1, t, armR: [70, 50] });
  cam(v3(.5, 1.35, 1.2), v3(1.1, 1.2, -1.2), 36); lens = { focus: .3, blur: 16 };
  fx = (t) => { const k = backOut(tLla - .1, tLla + .3, t); ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, W, H); ctx.restore(); X.rays(t, .5 * k, W / 2, 760, '255,214,120');
    G3.keyIcon(W / 2 + 30, 760 - 20 * Math.sin(t * 3), 2.6 * k, -.25 + .05 * Math.sin(t * 2), 1); F.pill('UNA LLAVE', W / 2, 320, 90, '#d8a020', tLla, t, INK); };
}, { hard: true });
// 8 — «Si un día llega… ÁBRELE». grandpa serious, speech bubble; grandson puzzled
const tAbr = T(8, 'ÁBRELE».');
S(CUT(8), CUT(9), 'SALA', 'sala', (t, lt) => {
  only(SALA, abuelo, nieto); abuelo.set(1.6, .22, -1.55); abuelo.draw({ ...SIT, face: t > tAbr ? 'determined' : 'sad', facing: -1, t, talk: talk(t, SEG(8), tAbr + .5), armR: [60, 40] });
  nieto.set(.55, 0, -.4); nieto.draw({ face: t > tAbr ? 'shock' : 'think', facing: 1, t, back: false, look: [1, 0] });
  cam(v3(.8, 1.35, 1.8), v3(1.4, 1.2, -1.4), 34); lens = { focus: 3.3, blur: 9 };
  fx = (t) => { X.speech('Si un día llega…', W / 2 + 60, 470, 64, SEG(8) + .05, t, { tail: 1 }); if (t > tAbr - .05) TK.stamp('¡ÁBRELE!', W / 2, 650, 120, tAbr - .05, t, -.07); };
}, { hard: true });
// 9a — "Anoche," storm, the house in the rain, lightning
const tToc = T(9, 'tocó');
S(CUT(9), tToc - .1, 'EXT', 'rain', (t, lt) => {
  only(EXT); PH.setBulb(1); PH.door.userData.open(0); rock(t * .3);
  cam(v3(MX + 1.5, 2.6, PZ + 12), v3(MX, 2.0, PZ + .5), 48); lens = { focus: 11, blur: 2 };
  fx = (t) => { glowFx(t, 220, 1, 0); G4.rain(t, 1); const fl = Math.max(0, 1 - Math.abs(t - (SEG(9) + .35)) * 9); E.flash(fl * .7, '220,230,255'); F.pill('ANOCHE', W / 2, 320, 100, '#3a4a7a', SEG(9), t); };
}, { hard: true });
// 9b — "alguien tocó la puerta." inside: he jumps off the sofa, TOC TOC
S(tToc - .1, CUT(10), 'SALA', 'salaN', (t, lt) => {
  only(SALA, nieto); const j = Math.max(0, Math.sin(clamp((t - tToc) / .4) * Math.PI)); nieto.set(2.9, j * .25, .9); nieto.draw({ face: 'terror', facing: 1, t, armL: [150, 30], armR: [-150, -30], sticker: 'exclaim', stickerK: 1 });
  cam(v3(2.1, 1.5, 4.1), v3(3.3, 1.3, .9), 40, shake(t, tToc, .3, .6)); lens = { focus: 3.8, blur: 6 };
  fx = (t) => { for (let i = 0; i < 2; i++) TK.sticker(i ? 'TOC' : 'TOC', W / 2 + 160 + i * 60, 520 + i * 150, 120, '#ffffff', tToc + i * .22, t, (i ? .12 : -.1)); G4.rain(t, .25, 40); };
}, { hard: true });
// 10a — "Un hombre…" the door opens: a drenched man on the porch under the bulb
const tOjo = T(10, 'OJOS');
S(CUT(10), tOjo - .1, 'EXT', 'rain', (t, lt) => {
  only(EXT, hijo, nieto); PH.setBulb(1); PH.door.userData.open(easeOut(CUT(10), CUT(10) + .6, t));
  hijo.set(DX + .2, .4, PZ + 1.7); hijo.draw({ face: 'sad', facing: -1, t, sticker: 'shiver', stickerK: 1, armL: [20, 10], armR: [-20, -10] });
  nieto.set(DX - .3, .4, PZ + .2); nieto.draw({ face: 'shock', facing: 1, t });
  cam(v3(DX + 2.4, 1.7, PZ + 4.4), v3(DX, 1.7, PZ + 1.0), 40); lens = { focus: 3.4, blur: 7 };
  fx = (t) => { glowFx(t, 260, 1, 0); G4.rain(t, 1); };
}, { hard: true });
// 10b — "con los mismos OJOS de mi abuelo." the eyes: man / grandpa insets
S(tOjo - .1, CUT(11), 'EXT', 'rain', (t, lt) => {
  only(EXT, hijo); PH.setBulb(1); PH.door.userData.open(1); hijo.set(DX + .2, .4, PZ + 1.7); hijo.draw({ face: 'sad', facing: -1, t, look: [-.2, 0] });
  cam(v3(DX + .7, 2.05, PZ + 3.3), v3(DX + .2, 2.0, PZ + 1.7), 26); lens = { focus: 1.7, blur: 12 };
  fx = (t) => { G4.rain(t, .8); F.pill('LOS MISMOS OJOS', W / 2, 320, 90, '#d8262c', tOjo, t); };
}, { hard: true });
// 11 — "Mi abuelo susurró:" grandpa appears in the doorway behind, crying and smiling
S(CUT(11), CUT(12), 'EXT', 'rain', (t, lt) => {
  only(EXT, hijo, abuelo, nieto); PH.setBulb(1); PH.door.userData.open(1);
  abuelo.set(DX - .1, .4, PZ + .8); abuelo.draw({ face: 'blissful', facing: 1, t, sticker: 'tear', stickerK: 1, armL: [40, 20], talk: talk(t, T(11, 'susurró:'), CUT(12)) * .4 });
  nieto.set(DX - 1.0, .4, PZ + 1.1); nieto.draw({ face: 'shock', facing: 1, t, look: [1, 0] });
  hijo.set(DX + .8, .4, PZ + 1.9); hijo.draw({ face: 'awe', facing: -1, t, back: false });
  cam(v3(DX + 1.9, 1.6, PZ + 4.6), v3(DX, 1.5, PZ + 1.0), 40); lens = { focus: 4.0, blur: 6 };
  fx = (t) => { glowFx(t, 240, 1, 0); G4.rain(t, .9); };
}, { hard: true });
// 12a — «HIJO…» the man's face, tears
const tSab = T(12, 'sabía'), tLuz = T(12, 'luz».');
S(CUT(12), tSab - .05, 'EXT', 'rain', (t, lt) => {
  only(EXT, hijo); PH.setBulb(1); hijo.set(DX + .8, .4, PZ + 1.9); hijo.draw({ face: 'crying', facing: -1, t, sticker: 'tear', stickerK: 1 });
  cam(v3(DX + .3, 2.0, PZ + 4.0), v3(DX + .75, 1.85, PZ + 1.9), 32); lens = { focus: 1.7, blur: 12 };
  fx = (t) => { G4.rain(t, .8); TK.stamp('«HIJO…»', W / 2, 1500, 130, SEG(12) + .05, t, -.06, '#ffd23f'); };
}, { hard: true });
// 12b — "sabía que verías la luz" the hug under the bulb, rays
S(tSab - .05, CUT(13), 'EXT', 'rain', (t, lt) => {
  only(EXT, hijo, abuelo); PH.setBulb(1); PH.door.userData.open(1);
  abuelo.set(DX + .15, .4, PZ + 1.2); abuelo.draw({ face: 'blissful', facing: 1, t, armL: [-100, -40], armR: [110, 40], sticker: 'tear', stickerK: 1, talk: talk(t, tSab, tLuz + .3) * .4 });
  hijo.set(DX + .6, .4, PZ + 1.35); hijo.draw({ face: 'crying', facing: -1, t, armL: [110, 40], armR: [-100, -40] });
  const k = easeOut(tSab, CUT(13), t); cam(v3(DX + .9, 1.7 + k * .5, PZ + 4.6 + k * .8), v3(DX + .35, 1.8, PZ + 1.2), 36); lens = { focus: 3.6, blur: 7 };
  fx = (t) => { const [x, y] = bulbScreen(); X.rays(t, .55, x, y, '255,214,120'); glowFx(t, 420, 1.2, 3); G4.rain(t, .6); TK.sticker('♥', W / 2 + 200, 600, 120, '#ff3d6a', tLuz, t, .1); };
}, { hard: true });
// 13a — "Era el tío…" the grandson, stunned
const tNad = T(13, 'NADIE');
S(CUT(13), tNad - .1, 'EXT', 'rain', (t, lt) => {
  only(EXT, nieto); PH.setBulb(1); nieto.set(DX - 1.0, .4, PZ + 1.1); nieto.draw({ face: 'shock', facing: 1, t, mouthOpen: 1, sticker: 'exclaim', stickerK: 1 });
  cam(v3(DX - .6, 2.0, PZ + 3.3), v3(DX - 1.0, 1.95, PZ + 1.1), 32); lens = { focus: 2.2, blur: 11 };
  fx = (t) => { G4.rain(t, .5); };
}, { hard: true });
// 13b — "del que NADIE me había hablado." the family photo: one face torn out
S(tNad - .1, END, 'SALA', 'salaN', (t, lt) => {
  only(SALA);
  cam(v3(.9, 2.0, 1.2), v3(1.3, 2.0, -2.9), 30); lens = { focus: 3.9, blur: 6 };
  fx = (t) => { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 0, W, H); ctx.restore(); familyPhoto(W / 2, 700, backOut(tNad - .1, tNad + .2, t), t);
    TK.stamp('EL TÍO SECRETO', W / 2, 1520, 92, tNad + .25, t, -.06); TK.blackout(ss(END - .45, END, t)); };
}, { hard: true });
// family photo (2D) with a torn-out fourth face
function familyPhoto(x, y, k, t) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(-.05); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.fillStyle = '#f4ecd8'; ctx.fillRect(-380, -290, 760, 580); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.strokeRect(-380, -290, 760, 580); ctx.fillStyle = '#c0a070'; ctx.fillRect(-350, -260, 700, 470);
  const ppl = [[-250, '#8a6a4a', '#8a8a8a'], [-90, '#4a7fd8', '#2a1a14'], [70, '#c84a8a', '#3a1a14'], [230, '#4a5a3a', null]];
  for (const [px, sh, hr] of ppl) { ctx.fillStyle = sh; ctx.beginPath(); ctx.ellipse(px, 130, 62, 95, 0, 0, 7); ctx.fill(); ctx.stroke();
    if (hr === null) { ctx.fillStyle = '#2a2420'; ctx.beginPath(); for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2, r = 64 + (i % 2 ? 10 : -6); ctx.lineTo(px + Math.cos(a) * r, -40 + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); TK.text(ctx, '?', px, -40, 90, '#ffd23f'); continue; }
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px, -40, 58, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = hr; ctx.beginPath(); ctx.arc(px, -62, 52, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    ctx.fillStyle = INK; for (const dx of [-16, 16]) { ctx.beginPath(); ctx.arc(px + dx, -36, 6, 0, 7); ctx.fill(); } ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(px, -22, 14, .3, Math.PI - .3); ctx.stroke(); ctx.lineWidth = 9; }
  TK.text(ctx, 'FAMILIA · 2005', 0, 250, 40, '#5a4a3a'); ctx.restore();
}

E.run({
  duration: END, sets: { EXT, SALA }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 40); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: true }, xfade: 3 / 30,
});
