// ¿QUÉ PASARÍA SI EXISTIERA OTRO TÚ EN EL UNIVERSO? — guion del usuario (canal curiosidades, PDF 2026-12-11), cartoon 3D,
// grado cine, 60 fps, voz narrador Jorge, ~48 s. Cuarto con celular → zoom out a la galaxia → mismo cuarto en otra galaxia,
// pizarra que se escribe sola, el personaje se desarma en bolitas, pasillo de planetas idénticos, fila de ceros alrededor
// de la galaxia, fila infinita de versiones, dos islas separadas por el vacío.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as HK from './histkit.js';
import * as SPK from './space.js';
import * as C from './cosmos.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.34, contrast: .36, split: .6, grain: .03, ca: 1.6 });
const { T, CUT, SEG, END, WD } = await K.timing('otro');

// ---------- ROOM (night, galaxy in the window) ----------
const R = TK.room({ wall: '#5a6ad8', wall2: '#6a7ae0', floor: '#8a5a3a', blanket: '#ffc23a', bedFrame: '#5a3a26', door: '#3a2a6a', lampI: 9 }); const RM = R.G;
const paintWin = (kind) => { const { g, t } = R.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, kind ? '#1a0630' : '#060a24'); gr.addColorStop(1, kind ? '#4a1a6a' : '#1a2a5a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  E.srand(kind ? 9 : 3); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${E.rr(.3, 1)})`; g.fillRect(E.rr(0, 256), E.rr(0, 256), 2, 2); }
  C.paintGalaxy(g, kind ? 120 : 160, kind ? 130 : 90, kind ? 110 : 40, kind ? { seed: 41, arm: '255,140,220', core: '255,220,255', tilt: .6, rot: .7, n: 900 } : { seed: 5, n: 300, tilt: .4 });
  if (kind) { g.fillStyle = '#ffb040'; g.beginPath(); g.arc(50, 60, 16, 0, 7); g.fill(); g.fillStyle = '#7ad0ff'; g.beginPath(); g.arc(210, 200, 10, 0, 7); g.fill(); }
  t.needsUpdate = true; };
const poster = TK.board(256, 360, 1.0, (g) => { g.fillStyle = '#1a1a3a'; g.fillRect(0, 0, 256, 360); C.paintGalaxy(g, 128, 150, 110, { seed: 12, n: 500 }); g.font = '900 34px CapFont, Inter'; g.fillStyle = '#ffd23f'; g.textAlign = 'center'; g.fillText('COSMOS', 128, 320); });
poster.position.set(1.0, 3.0, -2.87); RM.add(poster);
// ---------- LAB (blackboard) ----------
const LR = TK.room({ wall: '#2a5a5a', wall2: '#336a6a', floor: '#6a4a32', door: '#2a2a2a', lampI: 8 }); const LAB = LR.G; LR.bed.visible = false; LR.win.visible = false;
const board = C.chalkboard(['N = 10^(10^118)', 'partículas → estados', 'd ≈ 10^(10^28) m', 'universo = ∞ ?'], { w: 3.0 }); board.position.set(-.1, 2.3, -2.82); LAB.add(board);
const desk2 = L.rbox(1.6, .1, .8, .03, '#c8b08a', 'wood'); desk2.position.set(1.8, 1, -1.6); LAB.add(desk2);
{ const globe = L.pmesh(new THREE.SphereGeometry(.28, 24, 16), L.paint('#3a7fd8', 'grain')); globe.position.set(1.9, 1.4, -1.6); LAB.add(globe); }
// ---------- SPACE (earth, galaxy, corridor of identical planets, mini planet) ----------
const SP = new THREE.Group(); SP.add(C.deepSky(5));
const earth = SPK.makeEarth(6); SP.add(earth.G);
const bigGal = C.galaxy(1600, 21, { tilt: .45, rot: .4, n: 4000 }); bigGal.position.set(260, -60, -900); bigGal.lookAt(0, 0, 0); SP.add(bigGal);
const corridor = []; for (let i = 0; i < 16; i++) { const p = earth.G.clone(); p.scale.setScalar(.5); p.position.set(i % 2 ? 9 : -9, 0, -200 - i * 22); SP.add(p); corridor.push(p); }
const mini = L.pmesh(new THREE.SphereGeometry(3, 64, 48), L.paint('#5fae4a', 'grass', { scale: .6 })); mini.position.set(0, -3, -60); SP.add(mini);
{ for (let i = 0; i < 8; i++) { const tr = TK.tree(.5, i); const a = (i < 4 ? -1.3 : .55) + (i % 4) * .22; tr.position.set(Math.sin(a) * 2.95, -3 + Math.cos(a) * 2.95, -61.2 - (i % 2) * .5); tr.rotation.z = -a; SP.add(tr); } }
// ---------- STAGE (round platform floating in space) ----------
const ST = new THREE.Group(); ST.add(C.deepSky(8, { galaxies: 30 }));
{ const p = L.pmesh(new THREE.CylinderGeometry(3.2, 2.6, .6, 64), L.paint('#3a3f6a', 'metal', { rough: .5 })); p.position.y = -.3; ST.add(p);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(3.2, .06, 8, 64), new THREE.MeshBasicMaterial({ color: '#7ad0ff', toneMapped: false })); rim.rotation.x = Math.PI / 2; ST.add(rim);
  const gal = C.galaxy(90, 33, { arm: '200,150,255', tilt: .5 }); gal.position.set(-20, 18, -80); ST.add(gal); }
// ---------- LINE (infinite checker floor with a row of you) ----------
const LN = new THREE.Group(); LN.add(C.deepSky(11, { galaxies: 20, bg: '#0a0620' }));
{ const fl = L.pmesh(new THREE.PlaneGeometry(40, 600), L.paint('#8a7ad8', 'tiles', { scale: .5 }), false); fl.rotation.x = -Math.PI / 2; fl.position.z = -280; LN.add(fl); }
// ---------- VOID (two floating islands) ----------
const VD = new THREE.Group(); VD.add(C.deepSky(14, { galaxies: 34 }));
const island = (col) => { const g = new THREE.Group(); const top = L.pmesh(new THREE.CylinderGeometry(1.6, 1.4, .4, 40), L.paint(col, 'grass', { scale: .8 })); g.add(top);
  const rock = L.pmesh(new THREE.ConeGeometry(1.4, 2.6, 24), L.paint('#8a6a5a', 'rockStrata', { scale: .6 })); rock.rotation.x = Math.PI; rock.position.y = -1.5; g.add(rock); const tr = TK.tree(.45, 3); tr.position.set(-.8, .2, -.6); g.add(tr); return g; };
const isA = island('#5fae4a'), isB = island('#c86ad8'); VD.add(isA, isB);
const voidGal = C.galaxy(120, 52, { tilt: .4 }); voidGal.position.set(0, -10, -160); VD.add(voidGal);

// ---------- cast ----------
const look = { shirt: '#ff7a1a', pants: '#2a2f5a', pattern: 'stripes', patternColor: '#ffd23f', hair: { color: '#2a1a12', style: 'spiky' }, seed: 5 };
const yo = new Toon(look), twin = new Toon(Object.assign({}, look, { seed: 6 }));
const sci = new Toon({ shirt: '#f4f6fa', pants: '#3a3f4a', tie: '#e8453c', glasses: true, hair: { color: '#dcdcdc', style: 'spiky' }, h: 1.75, seed: 21 });
const vers = [
  new Toon(Object.assign({}, look, { shirt: '#f2f4f8', pants: '#dfe3ea', pattern: 'stripes', patternColor: '#ff7a1a', seed: 30 })),         // astronaut
  new Toon(Object.assign({}, look, { shirt: '#ffffff', pants: '#2a2a2a', pattern: null, hat: 'chef', seed: 31 })),                             // chef
  new Toon(Object.assign({}, look, { shirt: '#3a7fd8', pants: '#2a2f5a', pattern: null, hat: 'cowboy', hatColor: '#8a5634', seed: 32 })),       // cowboy
  new Toon(Object.assign({}, look, { shirt: '#e8263a', pants: '#1a1a1a', pattern: null, hat: 'tophat', hatColor: '#1a1a1a', seed: 33 })),       // magician
  new Toon(Object.assign({}, look, { shirt: '#3fb39b', pants: '#2a2f5a', pattern: null, seed: 34 })),                                           // sleeper
];
const crowd = []; for (let i = 0; i < 14; i++) crowd.push(new Toon(Object.assign({}, look, { seed: 40 + i, shirt: ['#ff7a1a', '#3a7fd8', '#e8453c', '#3fb39b', '#7a3ad8', '#ffd23f'][i % 6] })));
const cast = [yo, twin, sci, ...vers, ...crowd];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const hd = Q.headTop;
const helm = (g, J) => F.bubble(g, J);
// phone in the right hand (screen glows)
const phoneHand = (glow = 1, i = 1) => (g, J) => { const [x, y] = J.arms[i][2]; g.save(); g.translate(x, y - 20); g.rotate(-.15);
  if (glow > 0) { const gr = g.createRadialGradient(0, 0, 5, 0, 0, 140); gr.addColorStop(0, `rgba(160,220,255,${.6 * glow})`); gr.addColorStop(1, 'rgba(160,220,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 140, 0, 7); g.fill(); }
  g.beginPath(); g.roundRect(-22, -44, 44, 88, 10); g.fillStyle = '#1e1b24'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.roundRect(-16, -37, 32, 74, 6); g.fillStyle = `rgba(120,200,255,${.4 + .6 * glow})`; g.fill(); g.restore(); };
const pencil = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y); g.rotate(-.6); g.fillStyle = '#ffd23f'; g.fillRect(-6, -60, 12, 60); g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(-6, -60, 12, 60); g.fillStyle = '#f4c890'; g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, 0); g.lineTo(0, 16); g.fill(); g.restore(); };
const bl = (t, s = 0) => E.blinkAt(t, s);
// screen-space body centre + height of a Toon (for the particle break-up)
const bodyScreen = (c) => { const p = c.sprite.position; const [x0, y0] = TK.toScreen(p.x, p.y, p.z), [x1, y1] = TK.toScreen(p.x, p.y + 1.8, p.z); return [x0, (y0 + y1) / 2, y0 - y1]; };
// 10^(10^28) with stacked exponents
const power = (x, y, s, a, rot = -.04) => { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(a, a); ctx.rotate(rot); ctx.lineJoin = 'round'; ctx.textBaseline = 'alphabetic';
  const part = (str, px, py, sz, col) => { ctx.font = `900 ${sz}px CapFont, Inter`; ctx.lineWidth = sz * .14; ctx.strokeStyle = INK; ctx.strokeText(str, px, py); ctx.fillStyle = col; ctx.fillText(str, px, py); return ctx.measureText(str).width; };
  ctx.font = `900 ${s}px CapFont, Inter`; const w1 = ctx.measureText('10').width; ctx.font = `900 ${s * .6}px CapFont, Inter`; const w2 = ctx.measureText('10').width; ctx.font = `900 ${s * .38}px CapFont, Inter`; const w3 = ctx.measureText('28').width;
  ctx.font = `900 ${s * .5}px CapFont, Inter`; const w4 = ctx.measureText(' m').width; let px = -(w1 + w2 + w3 + w4) / 2;
  px += part('10', px, 0, s, '#ffffff'); px += part('10', px, -s * .55, s * .6, '#ffd23f'); px += part('28', px, -s * .95, s * .38, '#ff7ac0'); part(' m', px, 0, s * .5, '#8fd8ff'); ctx.restore(); };

const ENV = {
  room: { skyTop: '#1a2a5a', skyBot: '#3a4a8a', fog: null, hemiSky: '#c0c8ff', hemiGround: '#5a4a60', hemiI: 1.15, sunI: 1.6, sunColor: '#c8d0ff', sunDir: [-.6, .8, .7], exposure: 1.12, tint: '#f4f0ff', sky: false },
  room2: { skyTop: '#2a0a3a', skyBot: '#5a2a7a', fog: null, hemiSky: '#ffc8f0', hemiGround: '#5a3a60', hemiI: 1.15, sunI: 1.6, sunColor: '#ffc0e8', sunDir: [.6, .8, .7], exposure: 1.12, tint: '#fff0fa', sky: false },
  lab: { skyTop: '#203030', skyBot: '#304040', fog: null, hemiSky: '#e0fff0', hemiGround: '#5a4a40', hemiI: 1.2, sunI: 2.0, sunColor: '#fff0d8', sunDir: [-.5, 1, .8], exposure: 1.12, tint: '#fffaf0', sky: false },
  space: { skyTop: '#02030a', skyBot: '#050714', fog: null, hemiSky: '#8090d0', hemiGround: '#101020', hemiI: .7, sunI: 2.8, sunColor: '#fff0d8', sunDir: [-1, .4, .7], exposure: 1.05, tint: '#ffffff', sky: false },
  stage: { skyTop: '#02030a', skyBot: '#050714', fog: null, hemiSky: '#a0b0ff', hemiGround: '#302040', hemiI: 1.1, sunI: 2.6, sunColor: '#ffe8d0', sunDir: [-.6, 1, .9], exposure: 1.1, tint: '#ffffff', sky: false },
  line: { skyTop: '#0a0620', skyBot: '#1a1040', fog: ['#1a1040', 20, 140], hemiSky: '#c0b0ff', hemiGround: '#3a2a60', hemiI: 1.2, sunI: 2.4, sunColor: '#ffe0f0', sunDir: [-.5, 1, .8], exposure: 1.12, tint: '#fff4ff', sky: false },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};

// ===================== SHOTS =====================
// 0a — "Ahora mismo," you in your room at night, scrolling the phone
const tEn = T(0, 'en'), tHay = T(0, 'hay'), tIde = T(0, 'idéntico'), tVie = T(0, 'viendo'), C1 = CUT(1);
S(0, tEn - .05, 'RM', 'room', (t, lt) => {
  only(RM, yo); paintWin(0); yo.set(-1.2, 0, -1.5); yo.draw({ face: 'smile', facing: 1, look: [.4, .6], armL: [120, -80], armR: [-20, -20], extra: phoneHand(1), blink: bl(t), t });
  E.cam(v3(lerp(-.6, -.8, lt), 1.55, lerp(2.6, 2.2, lt)), v3(-1.3, 1.2, -1.5), 46, -2); lens = { focus: 3.6, blur: 9 };
  fx = (t) => { TK.title(t, ['¿EXISTE', 'OTRO TÚ?'], tEn + 2, ['#ffffff', '#ffd23f'], 300, 120); E.vignette(.45); };
}, { hard: true });
// 0b — "en algún lugar del universo," the camera rockets out: Earth shrinks, the whole galaxy appears
S(tEn - .05, tHay - .05, 'SP', 'space', (t, lt) => {
  only(SP); earth.G.visible = true; corridor.forEach(p => p.visible = false); mini.visible = false; earth.planet.rotation.y = t * .1; earth.clouds.rotation.y = t * .12;
  const k = easeIn(tEn - .05, tHay - .05, t); E.cam(v3(lerp(2, 60, k), lerp(4, 120, k), lerp(12, 520, k)), v3(lerp(0, 120, k), lerp(0, -30, k), lerp(0, -400, k)), 50, lerp(0, -20, k)); lens = { focus: 30, blur: 0 };
  fx = (t) => { E.speedLines(t, .5 * ss(tEn, tEn + .4, t), 'radial'); if (t > tEn + .4) F.pill('EN ALGÚN LUGAR DEL UNIVERSO', W / 2, 360, 58, '#7a3ad8', tEn + .4, t); E.vignette(.3); };
}, { hard: true });
// 0c — "hay alguien idéntico a ti," CUT: the same room, the same you… another galaxy in the window
S(tHay - .05, tVie - .05, 'RM', 'room2', (t, lt) => {
  only(RM, twin); paintWin(1); twin.set(-1.2, 0, -1.5); twin.draw({ face: 'smile', facing: 1, look: [.4, .6], armL: [120, -80], armR: [-20, -20], extra: phoneHand(1), blink: bl(t), t });
  E.cam(v3(lerp(.2, -.1, lt), 1.9, lerp(3.6, 3.2, lt)), v3(-1.4, 1.7, -1.8), 46, 3); lens = { focus: 4.2, blur: 6 };
  fx = (t) => { E.flash(.8 * (1 - ss(tHay - .05, tHay + .15, t)));
    if (t > tIde - .1) TK.stamp('IDÉNTICO', W / 2, 330, 96, tIde - .1, t, -.06, '#ff3aa0');
    const [wx, wy] = TK.toScreen(-1.6, 3.1, -2.88); if (t > tHay + .3) I_callout('OTRA GALAXIA', W / 2 + 120, 560, wx + 40, wy + 30, tHay + .3, t); E.vignette(.45); };
}, { hard: true });
function I_callout(s, x, y, tx, ty, t0, t) { ctx.save(); ctx.globalAlpha = ss(t0, t0 + .2, t); ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff'; ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); F.pill(s, x, y, 58, '#ff3aa0', t0, t); }
// 0d — "viendo este mismo video." close on the twin's phone: this very video is playing
S(tVie - .05, C1, 'RM', 'room2', (t, lt) => {
  only(RM, twin); paintWin(1); twin.set(-1.2, 0, -1.5); twin.draw({ face: 'shock', facing: 1, look: [.4, .6], armL: [120, -80], armR: [-20, -20], extra: phoneHand(1), sticker: 'exclaim', stickerK: 1.2, t });
  E.cam(v3(-.7, 1.7, lerp(1.6, 1.4, lt)), v3(-1.25, 1.25, -1.5), 44, -3); lens = { focus: 2.9, blur: 11 };
  fx = (t) => { const k = backOut(tVie, tVie + .25, t); TK.phone(W / 2 + 230, 1480, 300 * k + 1, (g, sw, sh) => { g.fillStyle = '#05060f'; g.fillRect(0, 0, sw, sh); C.paintGalaxy(g, sw / 2, sh * .42, sw * .45, { seed: 7, n: 500 });
      g.font = '900 36px CapFont, Inter'; g.textAlign = 'center'; g.fillStyle = '#ffd23f'; g.fillText('¿EXISTE', sw / 2, sh * .72); g.fillText('OTRO TÚ?', sw / 2, sh * .72 + 40);
      g.fillStyle = '#e8263a'; g.fillRect(14, sh - 30, (sw - 28) * ((t * .2) % 1), 8); }, { rot: .06 });
    if (t > tVie + .3) F.pill('¡ESTE MISMO VIDEO!', W / 2, 330, 66, '#e8263a', tVie + .3, t); E.vignette(.45); };
}, { hard: true });
// 1-2 — "Y no es ciencia ficción. Hay físicos que lo calcularon." the lab: a blackboard writes itself, numbers glowing
const C3 = CUT(3), tCie = T(1, 'ciencia'), tFis = T(2, 'físicos'), tCal = T(2, 'calcularon.');
S(C1, C3, 'LAB', 'lab', (t, lt) => {
  only(LAB, sci); board.userData.write(ss(C1, C3 - .2, t), t); sci.set(1.05, 0, -1.4);
  sci.draw({ face: t > tCal ? 'smug' : t > tFis ? 'determined' : 'think', facing: -1, look: [-.6, .3], armL: t > tFis ? [-100, 10] : [20, 30], armR: [-30, -140], extra: pencil, blink: bl(t, 2), t });
  E.cam(v3(lerp(.7, .4, lt), 1.8, lerp(5.6, 5.0, lt)), v3(.35, 1.55, -2.0), 48, lerp(-3, 2, lt)); lens = { focus: 5, blur: 4 };
  fx = (t) => { if (t > tCie - .1) TK.stamp('NO ES CIENCIA FICCIÓN', W / 2, 330, 66, tCie - .1, t, -.06, '#e8263a');
    if (t > tFis) { const [x, y] = hd(sci, .15); F.pill('FÍSICOS', x - 40, y - 70, 60, '#1e88e5', tFis, t); }
    if (t > tCal - .1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) F.spark(E.rr(200, 900), E.rr(500, 900), 30 + 20 * Math.sin(t * 8 + i), .7); ctx.restore(); } E.vignette(.4); };
}, { hard: true });
// 3 — "Todo lo que existe, incluido tú, está hecho de partículas." you pop into hundreds of coloured balls
const C4 = CUT(4), tInc = T(3, 'incluido'), tPar = T(3, 'partículas.'), C5 = CUT(5), tLim = T(4, 'limitado'), tOrd = T(4, 'ordenarlas.');
S(C3, C5, 'ST', 'stage', (t, lt) => {
  only(ST, yo); const brk = t > tPar - .15; yo.group.visible = !brk; yo.set(0, 0, 0);
  yo.draw({ face: t > tInc ? 'shock' : 'smile', facing: 1, look: [.3, .2], armL: t > tInc ? [150, 20] : [10, 10], armR: t > tInc ? [-150, -20] : [-10, -10], sticker: t > tInc ? 'exclaim' : null, stickerK: 1.2, t });
  E.cam(v3(lerp(.4, 0, lt), 1.3, lerp(4.4, 4.0, lt)), v3(0, 1.1, 0), 48, lerp(-2, 2, lt)); lens = { focus: 4, blur: 6 };
  fx = (t) => { if (t < C4 && t > SEG(3)) F.pill('TODO LO QUE EXISTE', W / 2, 330, 62, '#7a3ad8', SEG(3), t);
    if (brk) { const [x, y, h] = bodyScreen(yo); C.particles(x, y, h, ss(tPar - .15, tPar + .5, t) * .5 + .5 * ss(tLim - .2, tOrd, t), t); if (t < tPar + .25) E.flash(.5 * (1 - ss(tPar - .15, tPar + .2, t))); }
    if (t > tPar && t < C4 + .1) TK.sticker('¡PARTÍCULAS!', W / 2, 420, 110, '#ffd23f', tPar, t, -.06);
    if (t > tLim - .1) C.counter('FORMAS DE ORDENARLAS', 'LIMITADAS', 400, tLim - .1, t, { size: 96, bg: '#3a1a5a' }); E.vignette(.4); };
}, { hard: true });
// 5 — "Si el universo es infinito, y esto todavía nadie lo sabe, tarde o temprano esas combinaciones se repiten."
const C6 = CUT(6), tInf = T(5, 'infinito,'), tNad = T(5, 'nadie'), tTar = T(5, 'tarde'), tRep = T(5, 'repiten.');
S(C5, C6, 'SP', 'space', (t, lt) => {
  only(SP); earth.G.visible = false; corridor.forEach(p => { p.visible = true; p.rotation.y = t * .2; }); mini.visible = false;
  const z = lerp(-150, -330, easeOut(C5, C6 + 1, t)); E.cam(v3(0, 3 + Math.sin(t) * .5, z), v3(0, 0, z - 60), 52, Math.sin(t * .6) * 4); lens = { focus: 30, blur: 0 };
  fx = (t) => { if (t > tInf - .1) { TK.stamp('TEORÍA', W / 2, 320, 100, tInf - .1, t, -.07, '#ffd23f'); E.bigText('¿INFINITO?', W / 2, 470, 110, { color: '#8fd8ff', stroke: INK, scale: backOut(tInf - .1, tInf + .15, t), rot: .03 }); }
    if (t > tNad - .1 && t < tTar) F.pill('NADIE LO SABE TODAVÍA', W / 2, 640, 60, '#e8263a', tNad - .1, t);
    if (t > tRep - .2) TK.sticker('SE REPITEN', W / 2, 650, 110, '#ffd23f', tRep - .2, t, -.06); E.speedLines(t, .15, 'radial'); E.vignette(.35); };
}, { hard: true });
// 6 — "Y una de ellas eres tú." on one tiny planet, there you are, waving
const C7 = CUT(7), tEre = T(6, 'eres');
S(C6, C7, 'SP', 'space', (t, lt) => {
  only(SP, twin); earth.G.visible = false; corridor.forEach(p => p.visible = false); mini.visible = true; mini.rotation.z = Math.sin(t) * .02;
  twin.set(0, 0, -60); twin.draw({ face: t > tEre ? 'grin' : 'smile', facing: 1, look: [.2, .1], armL: [10, 10], armR: [-150 + Math.sin(t * 12) * 20, 25], blink: bl(t, 4), t });
  const k = easeOut(C6, tEre + .3, t); E.cam(v3(lerp(6, .8, k), lerp(8, 1.4, k), lerp(-40, -55.6, k)), v3(0, lerp(-1, 1.1, k), -60), 48, lerp(-10, 0, k)); lens = { focus: lerp(20, 4.4, k), blur: 6 * k };
  fx = (t) => { if (t > tEre - .1) TK.stamp('ERES TÚ', W / 2, 360, 120, tEre - .1, t, -.06, '#ff3aa0'); E.vignette(.4); };
}, { hard: true });
// 7 — "El físico Max Tegmark calculó a qué distancia estaría:" back at the board: the number
const C8 = CUT(8), tMax = T(7, 'Max'), tDis = T(7, 'distancia');
S(C7, C8, 'LAB', 'lab', (t, lt) => {
  only(LAB, sci); board.userData.write(1, t); sci.set(1.05, 0, -1.3); sci.draw({ face: t > tDis ? 'determined' : 'smug', facing: -1, look: [-.6, .3], armL: [-110, 10], armR: [-30, -140], extra: pencil, blink: bl(t, 2), t });
  E.cam(v3(lerp(.1, .3, lt), 1.8, lerp(5.0, 4.5, lt)), v3(.3, 1.6, -2.2), 48, 2); lens = { focus: 3.8, blur: 6 };
  fx = (t) => { if (t > tMax - .1) F.pill('MAX TEGMARK · FÍSICO', W / 2, 330, 58, '#1e88e5', tMax - .1, t);
    if (t > tDis - .1) { C.counter('DISTANCIA AL OTRO TÚ', ' ', 1520, tDis - .1, t, { size: 150, bg: '#141a3a' }); power(W / 2, 1580, 150, backOut(tDis, tDis + .25, t)); } E.vignette(.4); };
}, { hard: true });
// 8 — "un uno seguido de tantos ceros que, escribiendo uno por segundo, tardarías unas veinte mil millones de veces la edad del universo."
const C9 = CUT(9), tCer = T(8, 'ceros'), tSeg = T(8, 'segundo,'), tVei = T(8, 'veinte'), tEda = T(8, 'edad');
S(C8, C9, 'ST', 'stage', (t, lt) => {
  only(ST, yo); yo.group.visible = true; yo.set(0, 0, 0); yo.draw({ face: t > tVei ? 'dizzy' : 'strain', facing: 1, look: [.4, .4], armL: [60, -60], armR: [-70, -40], extra: pencil, sticker: 'sweat', stickerK: 1.3, t });
  const k = easeOut(C8, C9, t); E.cam(v3(lerp(.3, -1.5, k), lerp(1.4, 5, k), lerp(3.8, 12, k)), v3(0, lerp(.75, 1.6, k), 0), 48, lerp(0, -6, k)); lens = { focus: lerp(3.4, 12, k), blur: lerp(6, 0, k) };
  fx = (t) => { const [x, y] = hd(yo, -.6); C.galaxy2d(W / 2, 760, 260 * ss(tCer, tSeg, t), 61, { tilt: .5 }, .8, t * .2);
    C.zeros(W / 2, 760, 120, ss(SEG(8), tSeg + .6, t), t, { n: 90, spiral: 3.4 });
    if (t > tSeg - .1) SPK.stopwatch(220, 380, 110, (t - tSeg) * 40, backOut(tSeg - .1, tSeg + .15, t)); if (t > tSeg - .1) F.pill('1 CERO / SEGUNDO', W / 2 + 120, 340, 54, '#1a1a22', tSeg - .1, t);
    if (t > tVei - .1) C.counter('VECES LA EDAD DEL UNIVERSO', '× 20.000 MILLONES', 1500, tVei - .1, t, { size: 92, bg: '#5a1a3a' }); E.vignette(.4); };
}, { hard: true });
// 9 — "Y no habría solo uno: habría infinitos tú." an endless row of you on a checker floor
const C10 = CUT(10), tSol = T(9, 'solo'), tInf2 = T(9, 'infinitos');
S(C9, C10, 'LN', 'line', (t, lt) => {
  only(LN, ...crowd); crowd.forEach((c, i) => { c.set((i % 2 ? 1 : -1) * 1.2, 0, -i * 4); c.draw({ face: ['smile', 'grin', 'cheeky', 'happy', 'smug'][i % 5], facing: i % 2 ? -1 : 1, armR: t > tInf2 ? [-150, 20] : [-10, -10], blink: bl(t, i), t }); });
  const k = easeOut(C9, C10, t); E.cam(v3(0, lerp(1.7, 3.2, k), lerp(4, 6, k)), v3(0, lerp(1.4, .6, k), -30), 46, lerp(3, -3, k)); lens = { focus: 6, blur: 0 };
  fx = (t) => { if (t > tSol - .1 && t < tInf2) F.pill('NO SOLO UNO…', W / 2, 340, 66, '#7a3ad8', tSol - .1, t);
    if (t > tInf2 - .1) E.bigText('INFINITOS TÚ', W / 2, 360, 128, { color: '#ffd23f', stroke: INK, scale: backOut(tInf2 - .1, tInf2 + .15, t), rot: -.04 }); E.vignette(.4); };
}, { hard: true });
// 10 — "Uno que eligió otra carrera." astronaut you and chef you
const C11 = CUT(11), tCar = T(10, 'carrera.');
S(C10, C11, 'LN', 'line', (t, lt) => {
  only(LN, vers[0], vers[1], vers[2], vers[3]);
  vers[0].set(-.75, 0, 0); vers[0].draw({ face: 'determined', facing: 1, look: [.3, .2], armL: [10, 10], armR: [-120, 20], extra: helm, t });
  vers[1].set(.75, 0, -.4); vers[1].draw({ face: 'happy', facing: -1, look: [-.3, .2], armL: [100, -60], armR: [-10, -10], t });
  vers[2].set(-1.6, 0, -4); vers[2].draw({ face: 'cool', facing: 1, t }); vers[3].set(1.8, 0, -6); vers[3].draw({ face: 'evil', facing: -1, armL: [120, -40], t });
  E.cam(v3(lerp(.4, 0, lt), 1.5, lerp(5.4, 4.8, lt)), v3(0, .85, -.2), 48, -2); lens = { focus: 4, blur: 7 };
  fx = (t) => { if (t > tCar - .2) F.pill('OTRA CARRERA', W / 2, 330, 72, '#1e88e5', tCar - .2, t);
    const [ax, ay] = hd(vers[0], .1), [cx, cy] = hd(vers[1], .45); F.pill('ASTRONAUTA', ax, ay - 40, 44, '#3a3f4a', C10 + .2, t); F.pill('CHEF', cx, cy - 30, 44, '#e8453c', C10 + .4, t); E.vignette(.4); };
}, { hard: true });
// 11 — "Uno que nunca vio este video." one of you, fast asleep
const C12 = CUT(12), tNun = T(11, 'nunca');
S(C11, C12, 'LN', 'line', (t, lt) => {
  only(LN, vers[4]); X.lie(vers[4], true, Math.PI / 2); vers[4].set(0, .35, 0); vers[4].draw({ face: 'sleep', facing: 1, rot: 90, t });
  E.cam(v3(lerp(.5, .2, lt), 1.9, lerp(4.4, 3.8, lt)), v3(0, .05, 0), 46, 3); lens = { focus: 2.6, blur: 9 };
  fx = (t) => { const [x, y] = TK.toScreen(.6, .6, 0); X.zzz(x, y - 60, t, 1, 1.4);
    if (t > tNun - .1) { TK.phone(W / 2 - 260, 600, 150, (g, sw, sh) => { g.fillStyle = '#05060f'; g.fillRect(0, 0, sw, sh); C.paintGalaxy(g, sw / 2, sh * .45, sw * .4, { seed: 7, n: 300 }); }, { rot: -.08, scale: backOut(tNun - .1, tNun + .15, t) }); HK.noSign(W / 2 - 260, 600, 150, backOut(tNun + .1, tNun + .3, t)); }
    if (t > tNun + .3) F.pill('NUNCA LO VIO', W / 2, 330, 64, '#e8263a', tNun + .3, t); E.vignette(.4); };
}, { hard: true });
// 12 — "Así que sí: si el universo es infinito, existe otro tú." two islands, two of you, face to face across the void
const C13 = CUT(13), tExi = T(12, 'existe'), tJam = T(13, 'jamás'), C14 = CUT(14);
S(C12, C14, 'VD', 'stage', (t, lt) => {
  only(VD, yo, twin); X.lie(vers[4], false); const sep = 4.8 + 12 * easeIn(tJam - .2, C14 + .6, t);
  isA.position.set(-sep / 2, -.2 + Math.sin(t * 1.2) * .1, 0); isB.position.set(sep / 2, -.2 + Math.sin(t * 1.2 + 1) * .1, 0);
  yo.set(isA.position.x + .5, isA.position.y + .2, .3); twin.set(isB.position.x + .35, isB.position.y + .2, .3);
  const sad = t > tJam; yo.draw({ face: sad ? 'sad' : t > tExi ? 'awe' : 'think', facing: 1, look: [1, 0], armR: sad ? [-60, -40] : [-10, -10], armL: t > tExi && !sad ? [60, -30] : [10, 10], blink: bl(t, 1), t });
  twin.draw({ face: sad ? 'sad' : t > tExi ? 'awe' : 'think', facing: -1, look: [1, 0], armR: sad ? [-60, -40] : [-10, -10], armL: t > tExi && !sad ? [60, -30] : [10, 10], blink: bl(t, 3), t });
  const k = easeOut(C12, C14, t); E.cam(v3(0, lerp(1.4, 4, k), lerp(8.5, 34, k)), v3(0, lerp(.7, .6, k), 0), 46, Math.sin(t * .5) * 2); lens = { focus: lerp(8.5, 34, k), blur: 0 };
  fx = (t) => { if (t > tExi - .1 && t < tJam) TK.title(t, ['EXISTE', 'OTRO TÚ'], tJam, ['#ffffff', '#ff3aa0'], 320, 110);
    const [ax, ay] = hd(yo, .2), [bx, by] = hd(twin, .2); if (t > tExi && t < tJam) { ctx.save(); ctx.setLineDash([18, 14]); ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.moveTo(ax + 40, ay + 60); ctx.lineTo(bx - 40, by + 60); ctx.stroke(); ctx.restore(); }
    if (t > tJam - .1) E.bigText('JAMÁS LO CONOCERÁS', W / 2, 360, 76, { color: '#8fd8ff', stroke: INK, scale: backOut(tJam - .1, tJam + .15, t), rot: -.03 }); E.vignette(.45); };
}, { hard: true });
// 14-15 — "¿Qué le preguntarías? Te leo en los comentarios." close on you, thinking… fade to black
S(C14, END, 'VD', 'stage', (t, lt) => {
  only(VD, yo); isA.position.set(0, -.2 + Math.sin(t * 1.2) * .1, 0); isB.position.set(60, -.2, -40);
  yo.set(.2, isA.position.y + .2, .3); yo.draw({ face: 'think', facing: 1, look: [.6, .5], armL: [10, 10], armR: [-30, -140], blink: bl(t, 1), t });
  E.cam(v3(lerp(.9, .6, lt), 1.8, lerp(3.4, 2.8, lt)), v3(.4, 1.6, .3), 46, 2); lens = { focus: 3, blur: 8 };
  fx = (t) => { E.bigText('¿QUÉ LE', W / 2, 330, 120, { color: '#ffffff', stroke: INK, scale: backOut(C14, C14 + .25, t), rot: -.03 }); E.bigText('PREGUNTARÍAS?', W / 2, 470, 112, { color: '#ffd23f', stroke: INK, scale: backOut(C14 + .12, C14 + .37, t), rot: .03 });
    const [x, y] = hd(yo, .3); C.qmarks(x, y - 40, t, ss(C14, C14 + .4, t), 4);
    HK.commentCTA('COMENTA', SEG(15), t, 1540); TK.blackout(ss(END - .45, END, t)); E.vignette(.4); };
}, { hard: true });

E.run({
  duration: END, sets: { RM, LAB, SP, ST, LN, VD }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 4), 20); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.2, push: .05, kick: .14 }, xfade: 4 / 30,
});
