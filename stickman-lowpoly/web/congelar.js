// SI DETUVIERAS EL TIEMPO 5 SEGUNDOS — guion del usuario (canal curiosidades), cartoon 3D, grado cine, 60 fps,
// voz narrador Jorge, ~56 s. Chasquido → el mundo se congela (carros, gente, paloma en el aire), te sientes un dios,
// luego segundo a segundo: ciego (la luz quieta), sin sonido (el aire quieto), atrapado en "cemento", sin aire… y todo vuelve.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as HK from './histkit.js';
import * as SPK from './space.js';
import * as I from './ifkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.3, contrast: .34, split: .55, grain: .03, ca: 1.4 });
const { T, CUT, SEG, END, WD } = await K.timing('congelar');

// ---------- STREET ----------
const CT = TK.city({ seed: 21 }); const ST = CT.G;
const cars = [['#e8453c', -6, 2.0, 1], ['#3a7fd8', 5, -2.1, -1], ['#ffc23a', 14, 2.2, 1]].map(([c, x, z, dir]) => { const m = X.makeCar(c); m.position.set(x, 0, z); m.rotation.y = dir * Math.PI / 2; m.scale.setScalar(.9); m.userData.x0 = x; m.userData.dir = dir; ST.add(m); return m; });
const bird = I.pigeon(); bird.position.set(1.2, 2.6, -2.2); ST.add(bird);
const cafeTable = new THREE.Group(); { const tp = L.pmesh(new THREE.CylinderGeometry(.45, .45, .05, 24), L.paint('#f4f0e6', 'grain')); tp.position.y = .78; cafeTable.add(tp); const lg = L.pmesh(new THREE.CylinderGeometry(.05, .05, .78, 8), L.paint('#3a4050', 'metal')); lg.position.y = .39; cafeTable.add(lg); } cafeTable.position.set(-2.6, .25, -5.2); ST.add(cafeTable);
// concrete shell (segundo cuatro): translucent grey box around you
const shell = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.3, 1.0), new THREE.MeshStandardMaterial({ color: '#9a9690', roughness: 1, transparent: true, opacity: 0 })); shell.position.set(0, 1.4, -3.2); shell.visible = false; ST.add(shell);

// ---------- cast ----------
const yo = new Toon({ shirt: '#7a3ad8', pants: '#2a2f4a', pattern: 'stripes', patternColor: '#b89aff', hair: { color: '#2a1a12', style: 'spiky' }, seed: 7 });
const pas = [
  new Toon({ shirt: '#3fb39b', pants: '#2a3a4a', hair: { color: '#6a3a1e', style: 'bun' }, h: 1.7, seed: 31 }),
  new Toon({ shirt: '#ffc23a', pants: '#3a3138', hat: 'cap', hatColor: '#e8453c', hair: { color: '#1a1410', style: 'side' }, h: 1.78, seed: 32 }),
  new Toon({ shirt: '#e98a6b', pants: '#2a2f3a', tie: '#3a5aa8', hair: { color: '#4a3020', style: 'bowl' }, h: 1.82, seed: 33 }),
  new Toon({ shirt: '#4a8ad8', pants: '#2a2a30', build: 'kid', hair: { color: '#2a1a12', style: 'spiky' }, seed: 34 }),
];
const cast = [yo, ...pas];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const hd = Q.headTop;
// frozen pedestrians: each keeps a walking pose sampled at a fixed phase
const PED = [[-1.6, -4.4, .3, 1], [2.0, -5.0, .55, -1], [-3.4, -5.6, .1, 1], [3.2, -3.6, .8, -1]];
const peds = (t, frozen, o = {}) => pas.forEach((p, i) => {
  const [x, z, ph, f] = PED[i]; const tt = frozen ? ph : t + ph; const dx = frozen ? 0 : (t - (o.t0 ?? 0)) * .9 * f;
  p.set(x + dx, .25, z, .25); p.draw(Object.assign(E.walkPose(tt, 1), { face: o.face?.[i] ?? (frozen ? 'neutral' : 'neutral'), facing: o.facing?.[i] ?? f, look: o.look?.[i] ?? [0, 0], blink: false, sticker: o.sticker?.[i] ?? null, stickerK: 1.2, t: frozen ? 0 : t }));
});
const carsAt = (t, frozen, t0 = 0) => cars.forEach(c => { c.position.x = c.userData.x0 + (frozen ? 0 : (t - t0) * 9 * c.userData.dir); });
const snapPose = (k) => ({ armL: [lerp(20, 112, k), lerp(10, 55, k)] });

const ENV = {
  day: { skyTop: '#2a86ea', skyBot: '#d0ecff', fog: ['#d8eeff', 60, 260], hemiSky: '#d0e6ff', hemiGround: '#7a6a50', hemiI: 1.2, sunI: 2.5, sunDir: [-.5, 1, .7], exposure: 1.12, tint: '#ffffff' },
  frozen: { skyTop: '#3a6ab8', skyBot: '#cfe6ff', fog: ['#c8dcf0', 50, 240], hemiSky: '#d8ecff', hemiGround: '#5a6a80', hemiI: 1.25, sunI: 2.0, sunColor: '#e8f4ff', sunDir: [-.5, 1, .7], exposure: 1.1, tint: '#d8eaff' },
  gold: { skyTop: '#c86a1a', skyBot: '#ffe0a0', fog: ['#ffd8a0', 50, 240], hemiSky: '#ffe8c0', hemiGround: '#7a5a3a', hemiI: 1.25, sunI: 2.8, sunColor: '#ffd890', sunDir: [-.6, .7, .7], exposure: 1.15, tint: '#fff0d0' },
  void: { skyTop: '#03050c', skyBot: '#0a1028', fog: ['#060a18', 14, 70], hemiSky: '#4a6ab0', hemiGround: '#101018', hemiI: .55, sunI: .9, sunColor: '#8aa8ff', sunDir: [.4, .8, .9], exposure: 1.05, tint: '#9ab8ff' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {}, K16 = 0;
const blueVeil = (a) => { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'color'; ctx.fillStyle = `rgba(150,190,230,${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); };

// ===================== SHOTS =====================
// 0 — hook: "Si detuvieras el tiempo cinco segundos, desearías no haberlo hecho."
const C1 = CUT(1), tCin = T(0, 'cinco'), tDes = T(0, 'desearías');
S(0, C1, 'ST', 'day', (t, lt) => {
  only(ST, yo, ...pas); carsAt(t, false); peds(t, false); bird.position.set(1.2 + t * 1.2, 2.6 + Math.sin(t * 2) * .2, -2.2); bird.userData.redraw((Math.sin(t * 14) + 1) / 2, 0);
  const k = ss(tCin - .2, tCin + .3, t);
  yo.set(0, .25, -3.2, .25); yo.draw(Object.assign(snapPose(k), { face: t > tDes ? 'scared' : k > .5 ? 'smug' : 'neutral', facing: 1, look: [.3, -.3], sticker: t > tDes ? 'sweat' : null, stickerK: 1.3, t }));
  const kk = easeOut(0, C1, lt); E.cam(v3(lerp(1.2, .4, kk), lerp(1.4, 1.7, kk), lerp(4.6, 2.4, kk)), v3(0, 1.45, -3.2), 50, lerp(-4, 2, kk)); lens = { focus: 5, blur: 7 };
  fx = (t) => { TK.title(t, ['¿Y SI DETUVIERAS', 'EL TIEMPO', '5 SEGUNDOS?'], tDes - .1, ['#ffffff', '#7fd4ff', '#ffd23f'], 260, 96);
    if (t > tCin) SPK.stopwatch(W - 170, 600, 100, 5, backOut(tCin, tCin + .25, t), { total: 60 });
    TK.stamp('TE ARREPENTIRÍAS', W / 2, 360, 76, tDes, t, -.06, '#e8263a'); E.vignette(.4); };
}, { hard: true });
// 1 — "Chasqueas los dedos y el mundo entero se congela." close on the snap, an icy wave, colours drain
const C2 = CUT(2), tCha = T(1, 'Chasqueas'), tCon = T(1, 'congela.');
S(C1, C2, 'ST', 'frozen', (t, lt) => {
  const fr = t > tCon; only(ST, yo, ...pas); carsAt(t, fr, C1); peds(t, fr, { t0: C1 }); bird.position.set(fr ? 2.4 : 1.2 + (t - C1) * 1.2, 2.6, -2.2); bird.userData.redraw(fr ? .2 : (Math.sin(t * 14) + 1) / 2, fr ? 1 : 0);
  yo.set(0, .25, -3.2, .25); yo.draw(Object.assign(snapPose(1), { face: fr ? 'evil' : 'determined', facing: 1, look: [.5, -.4], t }));
  const k = easeOut(C1, tCha + .2, t), wide = ss(tCon - .1, tCon + .5, t);
  E.cam(v3(lerp(1.5, 1.0, k) + wide * 1.2, lerp(1.7, 1.9, k) + wide * .4, lerp(.7, -.3, k) + wide * 3), v3(.2, lerp(1.55, 1.5, wide), -3.2), 46, shake(t, tCha, .6, .3) * 2 + wide * -3); lens = { focus: lerp(3.4, 6, wide), blur: lerp(9, 4, wide) };
  fx = (t) => { const [x, y] = hd(yo, -.05); I.snap(x + 190, y + 30, t, tCha, 1); if (t > tCon - .1) I.freezeWave(W / 2, 900, t, tCon - .1); blueVeil(.35 * ss(tCon, tCon + .5, t)); if (t > tCon) SPK.frost(.4 * ss(tCon, tCon + .6, t)); E.vignette(.4); };
}, { hard: true });
// 2 — "Los carros, la gente, hasta una paloma en pleno vuelo." frozen street; bullet-time orbit around the pigeon
const C3 = CUT(3), tCar = T(2, 'carros,'), tGen = T(2, 'gente,'), tPal = T(2, 'paloma');
S(C2, C3, 'ST', 'frozen', (t, lt) => {
  only(ST, ...pas); carsAt(t, true); peds(t, true); bird.position.set(2.4, 2.6, -2.2); bird.userData.redraw(.2, 1);
  let cam;
  if (t < tGen) { const k = easeOut(C2, tGen, t); cam = [v3(lerp(-6, -3, k), 1.4, lerp(7, 6, k)), v3(5, .8, -2.1)]; }
  else if (t < tPal - .1) { const k = easeOut(tGen, tPal, t); cam = [v3(lerp(-1.4, -2.0, k), 1.6, lerp(1.2, .6, k)), v3(-2.4, 1.3, -5.0)]; }
  else { const a = lerp(-.9, 1.2, easeOut(tPal - .1, C3 + .2, t)); cam = [v3(2.4 + Math.sin(a) * 2.4, 2.5, -2.2 + Math.cos(a) * 2.4), v3(2.4, 2.6, -2.2)]; }
  E.cam(cam[0], cam[1], 46, 0); lens = { focus: cam[0].distanceTo(cam[1]), blur: 7 };
  fx = (t) => { blueVeil(.35); SPK.frost(.4);
    if (t > tCar && t < tGen) F.pill('CARROS', W / 2, 560, 90, '#e8453c', tCar, t); if (t > tGen && t < tPal) F.pill('GENTE', W / 2, 560, 90, '#3fb39b', tGen, t);
    if (t > tPal) { F.pill('¡LA PALOMA!', W / 2, 560, 90, '#7a3ad8', tPal, t); } E.vignette(.4); };
}, { hard: true });
// 3 — "Todo, menos tú." you stroll between the frozen people, the only thing still in colour
const C4 = CUT(4), tTu = T(3, 'tú.');
S(C3, C4, 'ST', 'frozen', (t, lt) => {
  only(ST, yo, ...pas); carsAt(t, true); peds(t, true); bird.userData.redraw(.2, 1);
  yo.set(lerp(-1.2, -.2, ss(C3, C4, t)), .25, -4.0, .25); yo.draw(Object.assign(E.walkPose(t, 1.1), { face: 'cheeky', facing: 1, look: [-.4, 0], sticker: t > tTu ? 'sparkle' : null, stickerK: 1.2, t }));
  E.cam(v3(lerp(-2.6, -1.6, lt), 1.6, lerp(1.0, .4, lt)), v3(-.6, 1.3, -4.2), 48, 2); lens = { focus: 4.6, blur: 8 };
  fx = (t) => { blueVeil(.3); SPK.frost(.35); if (t > tTu - .05) E.bigText('MENOS TÚ', W / 2, 480, 120, { color: '#ffd23f', stroke: INK, scale: backOut(tTu - .05, tTu + .2, t), rot: -.04 }); E.vignette(.4); };
}, { hard: true });
// 4-6 — "Segundo uno: te sientes un dios. Podrías hacer lo que quisieras." golden god rays; you tug a frozen man's tie
const C7 = CUT(7), tDio = T(5, 'dios.'), tQui = T(6, 'quisieras.');
S(C4, C7, 'ST', 'gold', (t, lt) => {
  only(ST, yo, ...pas); carsAt(t, true); peds(t, true, { face: [, , t > SEG(6) ? 'shock' : 'neutral'] }); bird.userData.redraw(.2, 1);
  const god = t < SEG(6);
  if (god) { yo.set(0, .25 + Math.sin(t * 3) * .03, -3.2, .25); yo.draw({ armL: [150, 20], armR: [-150, -20], face: 'blissful', facing: 1, sticker: 'sparkle', stickerK: 1.4, t }); }
  else { const k = ss(SEG(6), SEG(6) + .4, t); yo.set(lerp(1.9, 2.5, k), .25, -5.0, .25); yo.draw({ armL: [lerp(20, 95, k), 0], face: 'evil', facing: 1, look: [.6, 0], t }); pas[1].set(3.4, .25, -5.0, .25); pas[1].draw(Object.assign(E.walkPose(.55, 1), { face: 'neutral', facing: -1, t: 0 })); }
  const cam = god ? [v3(lerp(.3, .1, lt), lerp(.6, .8, lt), lerp(1.2, .4, lt)), v3(0, 2.0, -3.2)] : [v3(2.9, 1.6, -1.6), v3(2.9, 1.5, -5.0)];
  E.cam(cam[0], cam[1], god ? 54 : 46, god ? 4 : -2); lens = { focus: cam[0].distanceTo(cam[1]), blur: 6 };
  fx = (t) => { HK.secCard(1, C4 + .05, t, { bg: '#1e88e5' }); if (god) { X.rays(t, .9 * ss(SEG(5), SEG(5) + .4, t), W / 2, -60); if (t > tDio - .1) E.bigText('MODO DIOS', W / 2, 560, 118, { color: '#ffd23f', stroke: INK, scale: backOut(tDio - .1, tDio + .15, t), rot: -.04 }); }
    else { if (t > tQui - .2) F.pill('LO QUE QUISIERAS', W / 2, 560, 76, '#e8453c', tQui - .2, t); }
    blueVeil(.18); E.vignette(.4); };
}, { hard: true });
// 7-8 — "Segundo dos: todo se pone negro." the lights die around you
const C9 = CUT(9), tNeg = T(8, 'negro.');
S(C7, C9, 'ST', 'frozen', (t, lt) => {
  only(ST, yo, ...pas); carsAt(t, true); peds(t, true); bird.userData.redraw(.2, 1);
  const d = ss(tNeg - .4, tNeg + .3, t);
  yo.set(0, .25, -3.2, .25); yo.draw({ face: t > tNeg - .2 ? 'scared' : 'smile', facing: 1, look: [t > tNeg ? Math.sin(t * 5) * .6 : 0, -.2], sticker: t > tNeg ? 'exclaim' : null, stickerK: 1.3, t });
  E.cam(v3(.2, 1.8, lerp(.2, -.6, lt)), v3(0, 1.75, -3.2), 46, 0); lens = { focus: 3, blur: 9 };
  fx = (t) => { HK.secCard(2, C7 + .05, t, { bg: '#1e88e5' }); blueVeil(.3); TK.blackout(.92 * d); if (d > .5) { const [x, y] = hd(yo, -.32); TK.eyesInDark(t, y); } if (t > tNeg) F.pill('TODO NEGRO', W / 2, 1500, 80, '#1a1a22', tNeg, t); E.vignette(.5); };
}, { hard: true });
// 9 — "La luz también se detuvo y ya no llega a tus ojos." diagram in the dark: frozen photons stop short of the eye
const C10 = CUT(10), tLuz = T(9, 'luz'), tOjo = T(9, 'ojos.');
S(C9, C10, 'ST', 'void', (t, lt) => {
  only(ST, yo); carsAt(t, true);
  yo.set(0, .25, -3.2, .25); yo.draw({ face: 'scared', facing: 1, look: [-.6, -.5], t });
  E.cam(v3(lerp(.6, .4, lt), 1.85, lerp(-.4, -.9, lt)), v3(.1, 1.85, -3.2), 46, -2); lens = { focus: 2.4, blur: 10 };
  fx = (t) => { const [x, y] = hd(yo, -.3); const sx = 80, sy = 150;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(sx, sy, 10, sx, sy, 260); g.addColorStop(0, 'rgba(255,230,150,.9)'); g.addColorStop(1, 'rgba(255,200,80,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 600); ctx.restore();
    const k = ss(tLuz, tLuz + .5, t); for (let j = 0; j < 3; j++) SPK.photons(sx, sy + j * 30, lerp(sx, x - 40, .7), lerp(sy, y, .7), 1.1 + j * .2, k, 6); // t frozen = photons do not move
    if (t > tOjo - .1) { HK.noSign(lerp(sx, x - 40, .78), lerp(sy, y, .78), 70, backOut(tOjo - .1, tOjo + .15, t)); F.pill('LA LUZ NO LLEGA', W / 2, 1520, 70, '#e8263a', tOjo - .1, t); }
    E.vignette(.6); };
}, { hard: true });
// 10 — "Estás ciego." pure black, only your eyes
const C11 = CUT(11), tCie = T(10, 'ciego.');
S(C10, C11, 'ST', 'void', (t, lt) => {
  only(ST, yo); E.cam(v3(0, 1.8, -.8), v3(0, 1.8, -3.2), 46, 0); lens = {};
  fx = (t) => { TK.blackout(1); TK.eyesInDark(t, 860); if (t > tCie - .05) E.bigText('CIEGO', W / 2, 1060, 150, { color: '#ffffff', stroke: INK, scale: backOut(tCie - .05, tCie + .15, t), rot: -.03 }); };
}, { hard: true });
// 11-12 — "Segundo tres: gritas pidiendo ayuda, pero no se oye nada." you scream; the sound rings die at your mouth
const C13 = CUT(13), tGri = T(12, 'gritas'), tNad = T(12, 'nada.');
S(C11, C13, 'ST', 'void', (t, lt) => {
  only(ST, yo); carsAt(t, true); const scr = t > tGri;
  yo.set(0, .25, -3.2, .25); yo.draw({ face: scr ? 'scream' : 'scared', armL: scr ? [140, 30] : [20, 10], armR: scr ? [-140, -30] : [-20, -10], facing: 1, headTilt: scr ? Math.sin(t * 40) * 3 : 0, t });
  E.cam(v3(lerp(-.4, -.2, lt), 1.9, lerp(.6, -.2, lt)), v3(0, 1.8, -3.2), 48, scr ? Math.sin(t * 30) * .6 : 0); lens = { focus: 3, blur: 8 };
  fx = (t) => { HK.secCard(3, C11 + .05, t, { bg: '#1e88e5' }); const [x, y] = hd(yo, -.5);
    if (scr) { const a = 1 - ss(tNad - .2, tNad + .2, t); ctx.save(); ctx.lineWidth = 12; for (let i = 0; i < 3; i++) { const r = 60 + ((t * 3 + i / 3) % 1) * 50; ctx.strokeStyle = `rgba(255,255,255,${.8 * a * (1 - ((t * 3 + i / 3) % 1))})`; ctx.beginPath(); ctx.arc(x, y + 40, r, -1, 1); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y + 40, r, Math.PI - 1, Math.PI + 1); ctx.stroke(); } ctx.restore();
      TK.sticker('¡AYUDA!', W / 2, 520, 120, '#ffffff', tGri + .2, t, -.06); }
    if (t > tNad) { HK.noSign(W / 2, 520, 110, backOut(tNad, tNad + .2, t)); F.pill('SILENCIO TOTAL', W / 2, 1520, 72, '#1a1a22', tNad, t); }
    E.vignette(.6); };
}, { hard: true });
// 13 — "El sonido necesita aire que se mueva, y el aire está quieto." air molecules: wiggling (normal) vs frozen
const C14 = CUT(14), tSon = T(13, 'sonido'), tQui2 = T(13, 'quieto.');
S(C13, C14, 'ST', 'void', (t, lt) => {
  only(ST, yo); yo.set(-.6, .25, -3.2, .25); yo.draw({ face: 'scream', armL: [140, 30], armR: [-140, -30], facing: 1, t: 0 });
  E.cam(v3(.4, 1.6, 1.4), v3(.3, 1.6, -3.2), 46, 0); lens = { focus: 4.6, blur: 6 };
  fx = (t) => { const [x, y] = hd(yo, -.5); const frozen = t > tQui2 - .4;
    ctx.save(); for (let i = 0; i < 46; i++) { E.srand(i + 70); const bx = E.rr(x + 80, W - 40), by = E.rr(y - 260, y + 300), j = frozen ? 0 : 1; const px = bx + Math.sin(t * 22 + bx * .05) * 18 * j * (1 - ss(tSon, tSon + 4, t) * 0), py = by;
      ctx.beginPath(); ctx.arc(px, py, 14, 0, 7); ctx.fillStyle = frozen ? '#9fd4ff' : '#ffffff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); } ctx.restore();
    F.pill('AIRE', W - 220, y - 330, 70, '#3a7fd8', tSon, t);
    if (frozen) { TK.stamp('QUIETO', W / 2 + 120, y + 380, 110, tQui2 - .4, t, -.08, '#1e88e5'); }
    E.vignette(.55); };
}, { hard: true });
// 14-15 — "Segundo cuatro: intentas correr, pero no puedes mover ni un dedo." running pose, locked solid, straining
const C16 = CUT(16), tCor = T(15, 'correr,'), tDed = T(15, 'dedo.');
S(C14, C16, 'ST', 'void', (t, lt) => {
  only(ST, yo); const pose = E.runPose(.12, 1.6);
  yo.set(0, .25, -3.2, .25); yo.draw(Object.assign(pose, { face: t > tCor ? 'strain' : 'scared', facing: 1, headTilt: t > tCor ? Math.sin(t * 50) * 1.5 : 0, sticker: t > tCor ? 'vein' : null, stickerK: 1.2, t }));
  const tight = t > tDed - .3; E.cam(v3(tight ? .4 : lerp(2.2, 1.6, lt), tight ? 1.0 : 1.3, tight ? -1.6 : lerp(1.6, 1.0, lt)), tight ? v3(.25, 1.0, -3.2) : v3(0, 1.2, -3.2), 46, t > tCor ? shake(t, tCor, .25, 3) : 0); lens = { focus: tight ? 1.6 : 4.5, blur: 8 };
  fx = (t) => { HK.secCard(4, C14 + .05, t, { bg: '#1e88e5' }); if (t > tCor) F.pill('¡CORRE!', W / 2, 560, 90, '#e8453c', tCor, t); if (t > tDed - .1) TK.stamp('NI UN DEDO', W / 2, 560, 100, tDed - .1, t, -.07); E.vignette(.55); };
}, { hard: true });
// 16 — "El aire congelado te encierra como si fuera cemento." a grey concrete block grows around you, cracks
const C17 = CUT(17), tCem = T(16, 'cemento.');
S(C16, C17, 'ST', 'void', (t, lt) => {
  only(ST, yo); const pose = E.runPose(.12, 1.6); const k = ss(SEG(16), tCem + .2, t); K16 = k;
  
  yo.set(0, .25, -3.2, .25); yo.draw(Object.assign(pose, { face: 'strain', facing: 1, t: 0 }));
  E.cam(v3(lerp(2.4, 2.0, lt), 1.6, lerp(1.4, .8, lt)), v3(0, 1.3, -3.2), 46, -3); lens = { focus: 4.5, blur: 6 };
  fx = (t) => { const k = K16; const [x0, y0] = TK.toScreen(0, 2.35, -3.2), [, y1] = TK.toScreen(0, .2, -3.2), hw = (y1 - y0) * .36 * k;
    if (k > .01) { ctx.save(); ctx.globalAlpha = .62; E.roundRect(x0 - hw, lerp(y1, y0, k), hw * 2, (y1 - y0) * k, 30); ctx.fillStyle = '#a8a49c'; ctx.fill(); ctx.globalAlpha = .9; ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
      ctx.globalAlpha = .35; E.srand(3); for (let i = 0; i < 60; i++) { ctx.beginPath(); ctx.arc(E.rr(x0 - hw, x0 + hw), E.rr(lerp(y1, y0, k), y1), E.rr(3, 9), 0, 7); ctx.fillStyle = '#5a5650'; ctx.fill(); } ctx.restore(); }
    if (t > tCem) { E.bigText('CEMENTO', W / 2, 520, 130, { color: '#c8c4bc', stroke: INK, scale: backOut(tCem, tCem + .2, t), rot: -.04 }); X.cracks(W / 2, 1000, 280, ss(tCem, tCem + .3, t)); } E.vignette(.55); };
});
// 17-19 — "Segundo cinco: intentas respirar y nada entra a tus pulmones. Estás atrapado, ciego y sin aire."
const C20 = CUT(20), tRes = T(18, 'respirar'), tPul = T(18, 'pulmones.'), tAtr = T(19, 'atrapado,'), tCi2 = T(19, 'ciego'), tSin = T(19, 'aire.');
S(C17, C20, 'ST', 'void', (t, lt) => {
  only(ST, yo); const pose = E.runPose(.12, 1.6);
  yo.set(0, .25, -3.2, .25); yo.draw(Object.assign(pose, { face: t > tAtr ? 'terror' : t > tRes ? 'puffed' : 'strain', facing: 1, sticker: t > tAtr ? 'sweat' : null, stickerK: 1.3, t }));
  const k = easeOut(C17, C20, t); E.cam(v3(lerp(.5, .25, k), 1.9, lerp(-.6, -1.6, k)), v3(0, 1.85, -3.2), 46, lerp(0, -5, ss(tAtr, C20, t))); lens = { focus: lerp(2.6, 1.6, k), blur: 11 };
  fx = (t) => { HK.secCard(5, C17 + .05, t, { bg: '#e8263a' }); I.airBar(W / 2, 1520, 1 - ss(tRes, tPul + .4, t), 'AIRE', ss(tRes - .2, tRes, t));
    if (t > tAtr) TK.stamp('ATRAPADO', W / 2, 420, 86, tAtr, t, -.08); if (t > tCi2) TK.stamp('CIEGO', W / 2 - 160, 560, 80, tCi2, t, .06, '#1a1a22'); if (t > tSin) TK.stamp('SIN AIRE', W / 2 + 140, 700, 84, tSin, t, -.05, '#1e88e5');
    E.vignette(.55 + .3 * ss(tRes, C20, t)); };
}, { hard: true });
// 20 — "Y de golpe, ¡todo vuelve!" white flash, colour and motion return, the pigeon flies off
const C21 = CUT(21), tVue = T(20, 'vuelve!');
S(C20, C21, 'ST', 'day', (t, lt) => {
  const on = t > tVue - .1; only(ST, yo, ...pas); carsAt(t, !on, tVue); peds(t, !on, { t0: tVue }); bird.position.set(2.4 + (on ? (t - tVue) * 4 : 0), 2.6 + (on ? (t - tVue) * 2 : 0), -2.2); bird.userData.redraw(on ? (Math.sin(t * 16) + 1) / 2 : .2, on ? 0 : 1);
  yo.set(0, .25, -3.2, .25); yo.draw(Object.assign(on ? { armL: [120, 40], armR: [-120, -40] } : E.runPose(.12, 1.6), { face: on ? 'terror' : 'puffed', facing: 1, sticker: on ? 'exclaim' : null, stickerK: 1.4, t }));
  E.cam(v3(lerp(-1.0, -.7, lt), 1.8, lerp(2.4, 1.8, lt)), v3(.1, 1.45, -3.3), 50, shake(t, tVue, 1.2, .6) * 2); lens = { focus: 6, blur: 4 };
  fx = (t) => { if (!on) blueVeil(.35); if (t > tVue - .1) { E.flash(1 - ss(tVue - .1, tVue + .35, t)); E.bigText('¡TODO VUELVE!', W / 2, 480, 124, { color: '#ffd23f', stroke: INK, scale: backOut(tVue, tVue + .2, t), rot: -.05 }); } E.vignette(.4); };
}, { hard: true });
// 21 — "Caes al suelo, temblando." you drop flat, shivering
const C22 = CUT(22), tSue = T(21, 'suelo,');
S(C21, C22, 'ST', 'day', (t, lt) => {
  only(ST, yo, ...pas); carsAt(t, false, tVue); peds(t, false, { t0: tVue }); bird.visible = false;
  const down = t > tSue - .15; X.lie(yo, down, Math.PI / 2); yo.set(0 + (down ? Math.sin(t * 60) * .01 : 0), .25, -3.2, .25);
  yo.draw(Object.assign(down ? { armL: [150, 0], armR: [-150, 0] } : { armL: [60, 20] }, { rot: down ? -90 : -20, face: down ? 'crying' : 'dizzy', facing: 1, sticker: down ? 'shiver' : null, stickerK: 1.4, t }));
  E.cam(v3(.6, lerp(2.4, 2.8, lt), lerp(-.8, -.6, lt)), v3(0, .45, -3.2), 48, shake(t, tSue, .8, .4)); lens = { focus: 3, blur: 6 };
  fx = (t) => { if (t > tSue) TK.sticker('¡PUM!', W / 2, 520, 160, '#ffffff', tSue - .1, t, -.08); E.vignette(.4); };
}, { hard: true });
// 22 — "La gente te mira raro, porque para ellos no pasó absolutamente nada." two passers-by stare; their clock reads 0:00
const C23 = CUT(23), tRar = T(22, 'raro,'), tNad2 = T(22, 'nada.');
S(C22, C23, 'ST', 'day', (t, lt) => {
  only(ST, yo, pas[0], pas[1]); bird.visible = false; carsAt(t, false, tVue);
  X.lie(yo, true, Math.PI / 2); yo.set(0, .25, -3.2, .25); yo.draw({ rot: -90, armL: [150, 0], armR: [-150, 0], face: 'crying', facing: 1, sticker: 'shiver', stickerK: 1.2, t });
  pas[0].set(-.9, .25, -3.9, .25); pas[0].draw({ face: 'suspicious', facing: 1, look: [.5, .6], armL: [40, 60], sticker: t > tRar ? 'question' : null, stickerK: 1.2, t });
  pas[1].set(1.0, .25, -4.0, .25); pas[1].draw({ face: t > tRar ? 'suspicious' : 'neutral', facing: -1, look: [-.5, .6], armR: [-20, -100], t });
  E.cam(v3(lerp(.4, .2, lt), lerp(3.3, 3.1, lt), lerp(1.9, 1.5, lt)), v3(0, .3, -3.2), 50, 0); lens = { focus: 4.6, blur: 5 };
  fx = (t) => { if (t > tNad2 - .3) { SPK.stopwatch(W / 2, 560, 120, 0, backOut(tNad2 - .3, tNad2, t), { total: 60 }); F.pill('PARA ELLOS: 0 SEGUNDOS', W / 2, 760, 58, '#3fb39b', tNad2 - .1, t); } E.vignette(.4); };
}, { hard: true });
// 23 — "Pero para ti fueron los cinco segundos más largos de tu vida." close-up of your shaken face; 0:05 on a giant clock
const C24 = CUT(24), tLar = T(23, 'largos');
S(C23, C24, 'ST', 'day', (t, lt) => {
  only(ST, yo); X.lie(yo, false); carsAt(t, false, tVue);
  yo.set(0, .25, -3.2, .25); yo.draw({ armL: [30, 90], armR: [-30, -90], face: 'frozen', facing: 1, look: [0, -.2], sticker: 'shiver', stickerK: 1.2, t });
  const k = easeOut(C23, C24, t); E.cam(v3(lerp(.4, .15, k), 1.85, lerp(-.2, -1.3, k)), v3(0, 1.85, -3.2), 46, lerp(-3, 3, k)); lens = { focus: lerp(3, 1.9, k), blur: 12 };
  fx = (t) => { SPK.stopwatch(W / 2, 520, 150, 5 * ss(C23, tLar, t), ss(C23, C23 + .3, t), { total: 5 }); if (t > tLar) E.bigText('LOS 5 SEGUNDOS MÁS LARGOS', W / 2, 1560, 64, { color: '#ffd23f', stroke: INK, scale: backOut(tLar, tLar + .2, t), rot: -.03 }); E.vignette(.5); };
}, { hard: true });
// 24 — "Ahora dime: ¿volverías a chasquear los dedos?" you raise your hand… and hesitate
S(C24, END, 'ST', 'day', (t, lt) => {
  only(ST, yo, ...pas); carsAt(t, false, tVue); peds(t, false, { t0: tVue });
  const k = ss(C24 + .3, C24 + 1.2, t) * (1 - .25 * (Math.sin(t * 3) + 1) / 2);
  yo.set(0, .25, -3.2, .25); yo.draw(Object.assign(snapPose(k), { face: 'suspicious', facing: 1, look: [.5, -.4], sticker: 'sweat', stickerK: 1.2, t }));
  E.cam(v3(lerp(.9, .5, lt), 1.7, lerp(1.6, 1.0, lt)), v3(.1, 1.55, -3.2), 48, 0); lens = { focus: 4.2, blur: 7 };
  fx = (t) => { E.bigText('¿VOLVERÍAS A', W / 2, 330, 100, { color: '#ffffff', stroke: INK, scale: backOut(C24, C24 + .25, t), rot: -.03 }); E.bigText('CHASQUEAR?', W / 2, 460, 120, { color: '#7fd4ff', stroke: INK, scale: backOut(C24 + .12, C24 + .37, t), rot: .03 });
    HK.commentCTA('COMENTA', C24 + .5, t, 1540); TK.blackout(ss(END - .35, END, t)); E.vignette(.4); };
}, { hard: true });

E.run({
  duration: END, sets: { ST }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, -3), 24); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.2, push: .05, kick: .14 }, xfade: 4 / 30,
});
