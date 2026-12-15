// LA LÁMPARA DE DON ERNESTO — guion del usuario (historia con giro), cartoon 3D, cuerpo v2, 60 fps,
// cámara y grado RicksClips medidos, narrador Jorge. Escenarios: la montaña de noche (curva en horquilla con
// barranco, cabaña con la lámpara en la ventana, camiones), el pueblo colonial de noche, el cuarto de don Ernesto.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as G3 from './giro3.js';
import * as G4 from './giro4.js';
import * as G5 from './giro5.js';
import * as Q from './quekit.js';
import { mountain } from './ifkit.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
L.cine(L.RICKS);
const { T, CUT, SEG, END, WD } = await K.timing('lampara');

// =============== sets ===============
const MS = G5.mountainSet(); const MONT = MS.G;
const trucks = [['#d8262c', '#f2c230'], ['#1f7fd8', null], ['#f2a020', '#1c1519'], ['#2a9a5a', null], ['#7a3fd8', '#ffffff'], ['#e8e4dc', '#d8262c']].map(([c, s], i) => { const tr = G5.truck(c, { stripe: s, box: i % 2 ? '#d8d4cc' : '#f4f0e8' }); MONT.add(tr); return tr; });
const CE = TK.city({ kind: 'colonial', seed: 14, lit: true }); const PUEBLO = CE.G;
const bigM = mountain(70, 60, 7); bigM.position.set(-190, -2, -14); PUEBLO.add(bigM);
const peakLamp = new THREE.Mesh(new THREE.SphereGeometry(1.2, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd27a', toneMapped: false })); peakLamp.position.set(-190, 64, -14); PUEBLO.add(peakLamp);
const RO = TK.room({ wall: '#b8865a', wall2: '#a8764a', floor: '#6a4a30', lampI: 2.5 }); const CASA = RO.G; RO.bed.visible = false; RO.desk.visible = false; RO.win.position.y = 2.0;
const winSky = (g, on) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#060a20'); gr.addColorStop(1, '#1a2850'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); E.srand(3); g.fillStyle = '#fff';
  for (let i = 0; i < 40; i++) g.fillRect(E.rr(0, 256), E.rr(0, 140), 2, 2); g.fillStyle = '#1a2030'; g.beginPath(); g.moveTo(0, 256); g.lineTo(0, 170); g.lineTo(90, 120); g.lineTo(170, 165); g.lineTo(256, 130); g.lineTo(256, 256); g.fill();
  g.strokeStyle = '#3a3e48'; g.lineWidth = 10; g.beginPath(); g.moveTo(0, 230); g.quadraticCurveTo(200, 240, 210, 205); g.quadraticCurveTo(220, 180, 60, 185); g.stroke();
  if (on) { g.fillStyle = '#fff6c8'; for (const [x, y] of [[40, 228], [56, 229]]) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } } };
{ const { g, t } = RO.sky.userData; winSky(g, 1); t.needsUpdate = true; }
const sill = L.rbox(2.3, .12, .5, .03, '#8a5a34', 'wood'); sill.position.set(-1.6, .98, -2.7); CASA.add(sill);
const LAMP = G5.oilLamp(); LAMP.position.set(-1.2, 1.04, -2.72); LAMP.scale.setScalar(1.4); CASA.add(LAMP);
const chair = new THREE.Group(); chair.position.set(1.2, 0, -1.6); chair.rotation.y = -.5; CASA.add(chair);
{ const seat = L.rbox(.7, .08, .65, .02, '#9a6a3a', 'wood'); seat.position.y = .45; chair.add(seat); const back = L.rbox(.7, .9, .08, .02, '#9a6a3a', 'wood'); back.position.set(0, .9, -.3); back.rotation.x = -.15; chair.add(back);
  for (const sx of [-1, 1]) { const rk = L.rbox(.05, .06, 1.0, .02, '#7a4a2a', 'wood'); rk.position.set(sx * .3, .03, 0); chair.add(rk); for (const z of [-.25, .2]) { const lg = L.pbox(.05, .42, .05, '#7a4a2a', 'wood'); lg.position.set(sx * .3, .25, z); chair.add(lg); } } }
const cap3 = new THREE.Group(); cap3.position.set(0, .52, .05); chair.add(cap3);
{ const cr = L.pmesh(new THREE.SphereGeometry(.14, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), L.paint('#5a4a3a', 'grain')); cr.scale.y = .6; cap3.add(cr); const br = L.pmesh(new THREE.CylinderGeometry(.16, .16, .02, 16), L.paint('#4a3a2a', 'grain')); br.position.set(0, 0, .06); br.scale.z = 1.3; cap3.add(br); }
const photo = TK.board(256, 200, .8, (g) => { g.fillStyle = '#5a3a24'; g.fillRect(0, 0, 256, 200); g.fillStyle = '#e8d8b8'; g.fillRect(14, 14, 228, 172); g.fillStyle = '#7a5a3a'; g.beginPath(); g.ellipse(128, 140, 42, 50, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 82, 34, 0, 7); g.fill(); });
photo.position.set(1.4, 2.2, -2.88); CASA.add(photo);

// =============== cast ===============
const LK = castLooks('lampara', [{ g: 'm', age: 'old', hat: false, outfit: 'sweater' }, { g: 'f', hat: 0 }, { g: 'm', hat: 0 }, { g: 'm', hat: 1, outfit: 'overalls' }, { g: 'm', hat: 1, outfit: 'puffer' }, { g: 'f', hat: 1, outfit: 'hoodie' }, { g: 'f', age: 'kid', hat: 1, outfit: 'puffer' }]);
const ernesto = new Toon({ shirt: '#7a5a3a', pants: '#4a3a2e', ...LK[0], beard: '#eeeeee', h: 1.7, seed: 51 });
const vecina = new Toon({ shirt: '#c84a8a', pants: '#3a2a3a', ...LK[1], h: 1.66, seed: 53 });
const vecino = new Toon({ shirt: '#4a7fd8', pants: '#2a2a34', ...LK[2], build: 'stout', h: 1.8, seed: 55 });
const chofer1 = new Toon({ shirt: '#e8743a', pants: '#2f3a5a', ...LK[3], beard: '#3a2418', h: 1.84, seed: 57 });
const chofer2 = new Toon({ shirt: '#2a9a5a', pants: '#2a2a2a', ...LK[4], h: 1.78, seed: 59 });
const chofer3 = new Toon({ shirt: '#f2c230', pants: '#3a3a4a', ...LK[5], h: 1.7, seed: 61 });
const nina = new Toon({ shirt: '#ff5fa2', pants: '#3a3a5a', ...LK[6], build: 'kid', seed: 63 });
const cast = [ernesto, vecina, vecino, chofer1, chofer2, chofer3, nina];
const only = (set, ...vis) => { cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); }); };
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 8)) : 0;
const bl = E.blinkAt;
const SIT = { legL: [85, -10], legR: [80, -10] };
const match = (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x, y - 10); g.rotate(-.6); g.fillStyle = '#f4e0b0'; g.fillRect(-4, -30, 8, 34); g.fillStyle = '#ff7a2a'; g.beginPath(); g.ellipse(0, -38, 9, 14, 0, 0, 7); g.fill(); g.fillStyle = '#ffe07a'; g.beginPath(); g.ellipse(0, -36, 4, 8, 0, 0, 7); g.fill(); g.restore(); };

const ENV = {
  mont: { ...K.ENV.night, skyTop: '#0a1030', skyBot: '#2a3a70', fog: ['#22305a', 60, 320], hemiSky: '#8a9ae0', hemiGround: '#2a3040', hemiI: 1.25, sunI: 1.1, sunColor: '#b8c8ff', exposure: 1.5, tint: '#e4e8ff', stars: true },
  dark: { ...K.ENV.night, skyTop: '#060a22', skyBot: '#1a2650', fog: ['#182448', 50, 280], hemiSky: '#6a7ac0', hemiGround: '#1a2030', hemiI: 1.0, sunI: .8, sunColor: '#a0b0f0', exposure: 1.4, tint: '#d8e0ff', stars: true },
  pueblo: { ...CE.env, skyTop: '#060918', skyBot: '#1e2448', fog: ['#151a30', 40, 220], hemiI: .7, sunI: .45, sunColor: '#8aa0ff', exposure: 1.12, tint: '#ece8ff', stars: true },
  casa: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffd8a8', hemiGround: '#4a2a18', hemiI: .8, sunI: .7, sunColor: '#ffe0b0', sunDir: [.4, .9, .8], exposure: 1.1, tint: '#fff0e0' },
  casaN: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#a8b0e0', hemiGround: '#2a2430', hemiI: .9, sunI: .75, sunColor: '#a0a8e0', sunDir: [.4, .9, .8], exposure: 1.15, tint: '#dcdcf0' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; update(t, lt); }, hard: !!o.hard });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
const winScreen = () => { const w = MS.winWorld(); return TK.toScreen(w.x, w.y, w.z); };
const glowWin = (t, r = 200, a = 1) => { const [x, y] = winScreen(); G4.bulbGlow(x, y, r, a * (.92 + .08 * Math.sin(t * 9)), t, 0); };
const flameScreen = () => { const f = LAMP.userData.flame(); return TK.toScreen(f.x, f.y, f.z); };
const glowFlame = (t, r = 220, a = 1) => { const [x, y] = flameScreen(); G4.bulbGlow(x, y, r, a * (.9 + .1 * Math.sin(t * 13)), t, 0); };
const parkTrucks = (n = 6) => trucks.forEach((tr, i) => { tr.visible = i < n; G5.placeOnRoad(tr, 44 - i * 13.5); tr.userData.lights(1); });
const hideTrucks = () => trucks.forEach(tr => tr.visible = false);
const peak = (t, a = 1) => { const p = TK.toScreen(-190, 64, -14); G4.bulbGlow(p[0], p[1], 90, a, t, 0); };

// ===================== SHOTS =====================
// 0a — hook: the mountain at night, one window lit at the top. Title.
const tDon = T(0, 'don'), tLam = T(0, 'lámpara');
S(0, tDon - .1, 'MONT', 'mont', (t, lt) => {
  only(MONT); hideTrucks(); MS.setLamp(1);
  cam(v3(-15, 6.5, 17), v3(-1.2, 3.6, -2), 42); lens = { focus: 21, blur: 2 };
  fx = (t) => { glowWin(t, 160); TK.title(t, ['30 AÑOS', 'UNA LUZ', 'ENCENDIDA…'], tDon - .15, ['#ffffff', '#ffffff', '#ffd23f'], 290, 104); };
});
// 0b — "don Ernesto dejó encendida…" he strikes a match at the window
S(tDon - .1, tLam - .1, 'CASA', 'casa', (t, lt) => {
  only(CASA, ernesto); LAMP.userData.setOn(t > tLam - .4 ? 1 : 0); ernesto.set(-.55, 0, -2.0); ernesto.draw({ face: 'content', facing: -1, t, armR: [150, 20], extra: match, blink: bl(t, 2) });
  cam(v3(.6, 1.5, 1.4), v3(-.8, 1.4, -2.2), 38); lens = { focus: 2.6, blur: 8 };
  fx = (t) => { glowFlame(t, 70 + 30 * (t > tLam - .4), 1); F.pill('DON ERNESTO', W / 2, 320, 88, '#8a5a2a', tDon, t); };
}, { hard: true });
// 0c — "una lámpara en la ventana de su casa," the lamp lights up, close
S(tLam - .1, CUT(1), 'CASA', 'casa', (t, lt) => {
  only(CASA); LAMP.userData.setOn(1);
  const f = LAMP.userData.flame(); cam(v3(f.x + .5, f.y + .2, f.z + 1.4), v3(f.x, f.y - .05, f.z), 32); lens = { focus: 1.4, blur: 14 };
  fx = (t) => { glowFlame(t, 380, 1.1); };
}, { hard: true });
// 1 — "en lo alto de la montaña." crane up from the road: the cabin on the peak, the valley below
S(CUT(1), CUT(2), 'MONT', 'mont', (t, lt) => {
  only(MONT); hideTrucks(); MS.setLamp(1); const k = easeOut(CUT(1), CUT(2), t);
  cam(v3(26, lerp(-14, 6, k), 14), v3(1, 3, -2), 46); lens = { focus: 30, blur: 2 };
  fx = (t) => { glowWin(t, 170); F.pill('EN LO ALTO DE LA MONTAÑA', W / 2, 320, 70, '#3a4a7a', SEG(1), t); };
}, { hard: true });
// 2 — "Todas las noches, sin falta." nights fly by, the window always lit
const tSin = T(2, 'sin');
S(CUT(2), CUT(3), 'MONT', 'mont', (t, lt) => {
  only(MONT); hideTrucks(); MS.setLamp(1);
  cam(v3(-6, 4.4, 9), v3(-.6, 3.4, -2), 40); lens = { focus: 10, blur: 4 };
  fx = (t) => { glowWin(t, 230); TK.calendarRain(t, SEG(2) - .1, ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB']); TK.stamp('SIN FALTA', W / 2, 1520, 120, tSin, t, -.08, '#ffd23f'); };
}, { hard: true });
// 3 — "El pueblo decía que estaba LOCO." two neighbours in the plaza, finger at the temple, the light on the peak
const tLoco = T(3, 'LOCO.');
S(CUT(3), CUT(4), 'PUEBLO', 'pueblo', (t, lt) => {
  only(PUEBLO, vecina, vecino); vecina.set(-.65, .25, -5.2); vecina.draw({ face: 'cheeky', facing: 1, t, armR: [160, -40], talk: talk(t, SEG(3), tLoco + .3) });
  vecino.set(.65, .25, -5.0); vecino.draw({ face: 'smug', facing: -1, t, armL: [150 + 10 * Math.sin(t * 16), 40] });
  cam(v3(.3, 1.25, -.4), v3(0, 2.0, -5.1), 46); lens = { focus: 4.7, blur: 5 };
  fx = (t) => { peak(t); TK.stamp('¡LOCO!', W / 2, 1540, 140, tLoco, t, -.1); };
}, { hard: true });
// 4 — "Que esperaba a una esposa que nunca volvió." the rumour: an old sepia photo with a question mark
const tNun = T(4, 'nunca');
S(CUT(4), CUT(5), 'CASA', 'casaN', (t, lt) => {
  only(CASA, ernesto); LAMP.userData.setOn(1); ernesto.set(-.55, 0, -2.0); ernesto.draw({ face: 'neutral', facing: -1, t, back: true });
  cam(v3(.9, 1.6, 1.6), v3(-.9, 1.6, -2.4), 36); lens = { focus: 3.4, blur: 7 };
  fx = (t) => { glowFlame(t, 260, .9); TK.sepiaFrame(t, CUT(4), .7); weddingPhoto(W / 2 + 150, 700, backOut(SEG(4) + .1, SEG(4) + .4, t), t); TK.sticker('?', W / 2 + 330, 470, 130, '#ffd23f', tNun, t, .12); };
}, { hard: true });
// 5 — "Los vecinos se quejaban," neighbours at the door, steam
S(CUT(5), CUT(6), 'MONT', 'mont', (t, lt) => {
  only(MONT, vecina, vecino); hideTrucks(); MS.setLamp(1);
  vecina.set(2.1, 2.3, -2.7); vecina.draw({ face: 'furious', facing: -1, t, armL: [150, 20], sticker: 'steam', stickerK: 1, talk: talk(t, SEG(5), CUT(6)) });
  vecino.set(2.9, 2.2, -1.4); vecino.draw({ face: 'angry', facing: -1, t, armR: [-140, -20], armL: [140, 20] });
  cam(v3(8.2, 3.9, -.6), v3(1.6, 3.4, -2.1), 38); lens = { focus: 5.6, blur: 4 };
  fx = (t) => { glowWin(t, 160, .8); X.speech('¡Ya basta!', W / 2 - 60, 440, 70, SEG(5) + .1, t, { tail: 1 }); };
}, { hard: true });
// 6 — "le pedían que la apagara," finger pointing at the lamp, "¡APÁGUELA!"
S(CUT(6), CUT(7), 'CASA', 'casaN', (t, lt) => {
  only(CASA, vecino); LAMP.userData.setOn(1); vecino.set(.4, 0, -1.4); vecino.draw({ face: 'furious', facing: -1, t, armL: [160, 10], talk: talk(t, SEG(6), CUT(7)), sticker: 'vein', stickerK: 1 });
  cam(v3(1.4, 1.5, 1.6), v3(-.6, 1.4, -2.2), 38); lens = { focus: 2.6, blur: 8 };
  fx = (t) => { glowFlame(t, 240, 1); TK.stamp('¡APÁGUELA!', W / 2, 1520, 120, T(6, 'apagara,'), t, -.06); };
}, { hard: true });
// 7 — "pero él solo sonreía." Ernesto's calm smile, warm glow
S(CUT(7), CUT(8), 'CASA', 'casa', (t, lt) => {
  only(CASA, ernesto); LAMP.userData.setOn(1); ernesto.set(-.35, 0, -1.9); ernesto.draw({ face: t > T(7, 'sonreía.') - .1 ? 'content' : 'smile', facing: 1, t, blink: bl(t, 1) });
  cam(v3(.4, 1.85, .9), v3(-.3, 1.75, -1.9), 30); lens = { focus: 2.9, blur: 11 };
  fx = (t) => { glowFlame(t, 300, .8); };
}, { hard: true });
// 8 — "Un día, don Ernesto murió…" the empty rocking chair with his cap, lamp unlit, grey
S(CUT(8), CUT(9), 'CASA', 'casa', (t, lt) => {
  only(CASA); LAMP.userData.setOn(0); chair.rotation.x = Math.sin(t * 1.6) * .05 * (1 - ss(CUT(8), CUT(9), t));
  cam(v3(2.4, 1.4, 1.2), v3(1.2, .75, -1.6), 36); lens = { focus: 3.2, blur: 7 };
  fx = (t) => { ctx.save(); ctx.fillStyle = 'rgba(20,24,40,.3)'; ctx.fillRect(0, 0, W, H); ctx.restore(); G3.motes(t, .6, '200,210,255'); };
}, { hard: true });
// 9a — "y por primera vez en treinta años," the mountain, the window dark
S(CUT(9), T(9, 'lámpara') - .1, 'MONT', 'dark', (t, lt) => {
  only(MONT); hideTrucks(); MS.setLamp(0);
  cam(v3(-16, 6, 15), v3(-1.2, 3.4, -2), 42); lens = { focus: 21, blur: 2 };
  fx = (t) => { F.pill('POR PRIMERA VEZ', W / 2, 320, 84, '#3a4a7a', SEG(9), t); };
}, { hard: true });
// 9b — "la lámpara quedó APAGADA." close on the dark window, stamp
const tApa = T(9, 'APAGADA.');
S(T(9, 'lámpara') - .1, CUT(10), 'MONT', 'dark', (t, lt) => {
  only(MONT); hideTrucks(); const fl = t < tApa ? (Math.sin(t * 40) > 0 ? .6 : .1) * (1 - ss(tApa - .6, tApa, t)) : 0; MS.setLamp(fl);
  const w = MS.winWorld(); cam(v3(w.x + 4.2, w.y + .2, w.z + 1.8), v3(w.x, w.y, w.z), 34); lens = { focus: 4.6, blur: 4 };
  fx = (t) => { if (fl > 0) glowWin(t, 200, fl); TK.stamp('APAGADA', W / 2, 1520, 140, tApa, t, -.08, '#7a8aa8'); };
}, { hard: true });
// 10 — "Esa misma noche, el pueblo escuchó MOTORES." the village wakes, sound rings from the mountain
const tMot = T(10, 'MOTORES.');
S(CUT(10), CUT(11), 'PUEBLO', 'pueblo', (t, lt) => {
  only(PUEBLO, vecina, vecino, nina); vecina.set(-.8, .25, -5.2); vecina.draw({ face: t > tMot ? 'shock' : 'worried', facing: -1, t, look: [-.6, -.8] });
  vecino.set(.8, .25, -5.0); vecino.draw({ face: t > tMot ? 'awe' : 'think', facing: -1, t, look: [-.6, -.8], armL: [160, 10] }); nina.set(0, .25, -4.5); nina.draw({ face: 'scared', facing: -1, t, look: [-.6, -1] });
  cam(v3(.2, .9, -.6), v3(0, 2.4, -5.1), 48, shake(t, tMot, .15, .5)); lens = { focus: 4.3, blur: 5 };
  fx = (t) => { const p = TK.toScreen(-190, 64, -14); Q.soundRings(p[0], p[1] + 60, t, ss(tMot - .3, tMot, t), { full: 1, r: 320, col: '#ffd23f' }); TK.stamp('¡MOTORES!', W / 2, 1520, 130, tMot, t, -.07, '#ffd23f'); };
}, { hard: true });
// 11 — "Decenas de camiones se detuvieron frente a su casa." trucks roll up the road and stop, headlights
S(CUT(11), CUT(12), 'MONT', 'dark', (t, lt) => {
  only(MONT); MS.setLamp(0); const k = easeOut(CUT(11), T(11, 'detuvieron') + .6, t);
  trucks.forEach((tr, i) => { tr.visible = true; G5.placeOnRoad(tr, 44 - i * 13.5 - (1 - k) * 40); tr.userData.lights(1); });
  cam(v3(3, 3.6, 11), v3(-30, 1.2, 4.6), 42); lens = { focus: 22, blur: 2 };
  fx = (t) => { trucks.forEach(tr => { const f = tr.userData.front(); const [x, y] = TK.toScreen(f.x, f.y, f.z); G4.bulbGlow(x, y, 120, .7, t, 0); }); F.pill('DECENAS DE CAMIONES', W / 2, 320, 74, '#c8541c', SEG(11), t); };
}, { hard: true });
// 12 — "Los conductores bajaron preocupados," three drivers step down, worried
S(CUT(12), CUT(13), 'MONT', 'dark', (t, lt) => {
  only(MONT, chofer1, chofer2, chofer3); MS.setLamp(0); parkTrucks();
  chofer1.set(-6.2, 0, 3.6); chofer1.draw({ face: 'worried', facing: 1, t, look: [.6, -.6], blink: bl(t, 2) });
  chofer2.set(-5.0, 0, 3.0); chofer2.draw({ face: 'scared', facing: 1, t, armR: [40, 60], look: [.6, -.6] });
  chofer3.set(-7.2, 0, 3.5); chofer3.draw({ face: 'worried', facing: 1, t, look: [.8, -.5] });
  cam(v3(-3.8, 1.7, 9.4), v3(-6, 1.7, 3.2), 40); lens = { focus: 6.4, blur: 5 };
  fx = (t) => { G4.rain(t, 0); };
}, { hard: true });
// 13 — "preguntando qué había pasado con la luz." a driver points up at the dark window, "¿Y LA LUZ?"
S(CUT(13), CUT(14), 'MONT', 'dark', (t, lt) => {
  only(MONT, chofer1, vecina); MS.setLamp(0); parkTrucks();
  chofer1.set(-2.4, 0, 3.4); chofer1.draw({ face: 'worried', facing: 1, t, armL: [165, 10], talk: talk(t, SEG(13), CUT(14)) });
  vecina.set(-1.2, 0, 4.2); vecina.draw({ face: 'shock', facing: -1, t, look: [.5, -.8] });
  cam(v3(-5.4, 1.2, 8), v3(-1.4, 2.6, 1.2), 42); lens = { focus: 5.6, blur: 5 };
  fx = (t) => { X.speech('¿Y la luz?', W / 2 - 100, 470, 78, SEG(13) + .1, t, { tail: -1 }); };
}, { hard: true });
// 14 — "Durante años, esa lámpara había sido la ÚNICA señal" flashback POV from a cab: the light ahead in the dark
const tUni = T(14, 'ÚNICA');
S(CUT(14), CUT(15), 'MONT', 'mont', (t, lt) => {
  only(MONT); MS.setLamp(1); hideTrucks(); const s = lerp(20, 34, (t - CUT(14)) / (CUT(15) - CUT(14))); const { p, dir } = G5.roadPt(s);
  const n = v3(-dir.z, 0, dir.x); const c = p.clone().addScaledVector(n, -1.6); const w = MS.winWorld(); E.cam(v3(c.x, 2.5, c.z), v3(w.x, w.y - 1.5, w.z), 44, Math.sin(t * 3) * .4); lens = { focus: 30, blur: 0 };
  fx = (t) => { glowWin(t, 260, 1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(W / 2, H * .9, 50, W / 2, H * .9, 700); gr.addColorStop(0, 'rgba(255,240,190,.35)'); gr.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.restore();
    F.pill('LA ÚNICA SEÑAL', W / 2, 320, 84, '#d8a020', tUni, t, INK); };
}, { hard: true });
// 15 — "que les avisaba de la curva más PELIGROSA de la montaña." top view of the hairpin, a truck turns, sign
const tPel = T(15, 'PELIGROSA');
S(CUT(15), CUT(16), 'MONT', 'mont', (t, lt) => {
  only(MONT); MS.setLamp(1); hideTrucks(); const tr = trucks[0]; tr.visible = true; tr.userData.lights(1); G5.placeOnRoad(tr, lerp(48, 78, (t - CUT(15)) / (CUT(16) - CUT(15))));
  cam(v3(8, 34, 26), v3(3, 0, -1), 42); lens = { focus: 40, blur: 0 };
  fx = (t) => { glowWin(t, 200, 1); const f = tr.userData.front(); const [x, y] = TK.toScreen(f.x, f.y, f.z); G4.bulbGlow(x, y, 110, .8, t, 0);
    const e = TK.toScreen(12.5, 0, -2); ctx.save(); ctx.strokeStyle = 'rgba(232,38,44,.85)'; ctx.lineWidth = 14; ctx.setLineDash([30, 22]); ctx.lineDashOffset = -t * 80; ctx.beginPath(); ctx.moveTo(e[0], e[1] - 260); ctx.lineTo(e[0], e[1] + 260); ctx.stroke(); ctx.restore();
    G5.warnSign2d(W / 2 + 270, 540, .9, backOut(T(15, 'curva'), T(15, 'curva') + .3, t), t); TK.stamp('PELIGROSA', W / 2, 1520, 130, tPel, t, -.07); };
}, { hard: true });
// 16 — "Don Ernesto nunca estuvo esperando a nadie." Ernesto at the window, truck lights sweep past outside
S(CUT(16), CUT(17), 'CASA', 'casaN', (t, lt) => {
  only(CASA, ernesto); LAMP.userData.setOn(1); ernesto.set(-.55, 0, -2.0); ernesto.draw({ face: 'content', facing: -1, t, back: true, armL: [130 + 15 * Math.sin(t * 7), 10] });
  cam(v3(.5, 1.6, 1.5), v3(-1.4, 1.9, -2.6), 38); lens = { focus: 3.3, blur: 6 };
  fx = (t) => { glowFlame(t, 260, .9); TK.sepiaFrame(t, CUT(16), .5); const k = ((t - CUT(16)) * .45) % 1; const p = TK.toScreen(-1.6 - .9 + k * 1.8, 1.4, -2.9); G4.bulbGlow(p[0], p[1], 90, .9, t, 0); };
}, { hard: true });
// 17 — "Estuvo CUIDANDO a todos." the hairpin with trucks passing safely under the lit window, rays + heart
const tCui = T(17, 'CUIDANDO');
S(CUT(17), CUT(18), 'MONT', 'mont', (t, lt) => {
  only(MONT); MS.setLamp(1); trucks.forEach((tr, i) => { tr.visible = i < 3; tr.userData.lights(1); G5.placeOnRoad(tr, 50 + i * 16 + (t - CUT(17)) * 9); });
  cam(v3(-9, 15, 21), v3(0, 2.6, -2), 44); lens = { focus: 26, blur: 1 };
  fx = (t) => { const [x, y] = winScreen(); X.rays(t, .5, x, y, '255,214,120'); glowWin(t, 320, 1.1); trucks.slice(0, 3).forEach(tr => { const f = tr.userData.front(); const [a, b] = TK.toScreen(f.x, f.y, f.z); G4.bulbGlow(a, b, 100, .7, t, 0); });
    TK.sticker('♥', W / 2 + 230, 520, 130, '#ff3d6a', tCui, t, .1); F.pill('CUIDANDO A TODOS', W / 2, 320, 80, '#1fa86a', tCui, t); };
}, { hard: true });
// 18a — "Hoy, el pueblo la enciende" the girl lights the lamp in the window
const tEnc = T(18, 'enciende');
S(CUT(18), tEnc + .5, 'CASA', 'casa', (t, lt) => {
  only(CASA, nina, vecina); LAMP.userData.setOn(t > tEnc ? 1 : 0); nina.set(-.6, 0, -1.9); nina.draw({ face: t > tEnc ? 'happy' : 'determined', facing: -1, t, armR: [150, 20], extra: match });
  vecina.set(.7, 0, -1.6); vecina.draw({ face: 'blissful', facing: -1, t, armL: [-20, -10] });
  cam(v3(.5, 1.3, 1.5), v3(-.6, 1.15, -2.2), 38); lens = { focus: 2.8, blur: 8 };
  fx = (t) => { glowFlame(t, t > tEnc ? 320 : 60, 1); F.pill('HOY', W / 2, 320, 100, '#d8a020', SEG(18), t, INK); };
}, { hard: true });
// 18b — "cada noche." final wide: the lit window on the mountain, trucks pass, the whole valley lit
S(tEnc + .5, END, 'MONT', 'mont', (t, lt) => {
  only(MONT); MS.setLamp(1); trucks.forEach((tr, i) => { tr.visible = i < 2; tr.userData.lights(1); G5.placeOnRoad(tr, 30 + i * 18 + (t - tEnc) * 8); });
  const k = easeOut(tEnc + .5, END, t); cam(v3(lerp(-24, -40, k), lerp(7, 12, k), lerp(22, 34, k)), v3(-1, 3.2, -2), 44); lens = { focus: 40, blur: 1 };
  fx = (t) => { glowWin(t, 230, 1.1); TK.stamp('CADA NOCHE', W / 2, 1520, 120, T(18, 'cada'), t, -.06, '#ffd23f'); TK.blackout(ss(END - .45, END, t)); };
}, { hard: true });

// wedding photo (2D, sepia) — the village rumour
function weddingPhoto(x, y, k, t) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(.06); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.fillStyle = '#f0e2c0'; ctx.fillRect(-250, -300, 500, 600); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(-250, -300, 500, 600); ctx.fillStyle = '#b8945c'; ctx.fillRect(-220, -270, 440, 480);
  for (const [px, sh, hr] of [[-90, '#4a3a2e', '#2a1a10'], [90, '#f4ecd8', '#5a3018']]) { ctx.fillStyle = sh; ctx.beginPath(); ctx.ellipse(px, 110, 70, 110, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff6e8'; ctx.beginPath(); ctx.arc(px, -70, 62, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = hr; ctx.beginPath(); ctx.arc(px, -94, 56, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    ctx.fillStyle = INK; for (const dx of [-17, 17]) { ctx.beginPath(); ctx.arc(px + dx, -64, 6, 0, 7); ctx.fill(); } ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(px, -48, 15, .3, Math.PI - .3); ctx.stroke(); ctx.lineWidth = 8; }
  X.hand(ctx, 'Ernesto y Lucía', 0, 255, 48, 1, '#5a3a1a'); ctx.restore();
}

E.run({
  duration: END, sets: { MONT, PUEBLO, CASA }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 40); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: true }, xfade: 3 / 30,
});
