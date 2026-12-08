// ¿QUÉ PASARÍA SI TODOS GRITÁRAMOS AL MISMO TIEMPO? — guion del usuario (canal curiosidades), cartoon 3D, grado cine,
// 60 fps, voz narrador Jorge, ~39 s. Expectativa (rugido gigante) → "pues no": el sonido se apaga con la distancia,
// en el espacio no hay aire… y el verdadero problema: bebés, perros, alarmas y gargantas destrozadas.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as SPK from './space.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.3, contrast: .35, split: .6, grain: .035, ca: 1.5 });
const { T, CUT, SEG, END, WD } = await K.timing('grito');

// ---------- SPACE: the Earth ----------
const SP = new THREE.Group();
const earth = SPK.makeEarth(6); earth.paint({}); SP.add(earth.G); earth.G.rotation.set(.35, 1.2, .1);
// ---------- PLAZA with a clock tower ----------
const CT = TK.city({ seed: 12 }); const PL = CT.G;
const tower = new THREE.Group(); tower.position.set(0, 0, -11); PL.add(tower);
{ const b = L.rbox(4, 16, 4, .1, '#e8c890', 'stone', { scale: .6 }); b.position.y = 8; tower.add(b); const r = L.pmesh(new THREE.ConeGeometry(3.2, 3.5, 4), L.paint('#c8453c', 'metal')); r.position.y = 17.7; r.rotation.y = Math.PI / 4; tower.add(r); }
const clock = TK.board(300, 300, 3.0, null, { glow: true }); clock.position.set(0, 12.5, -8.95); PL.add(clock);
const drawClock = (min) => { const { g, t } = clock.userData; g.clearRect(0, 0, 300, 300); g.fillStyle = '#e8c890'; g.fillRect(0, 0, 300, 300); g.fillStyle = '#fff8e0'; g.beginPath(); g.arc(150, 150, 140, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = 8; g.beginPath(); g.moveTo(150 + Math.sin(a) * 110, 150 - Math.cos(a) * 110); g.lineTo(150 + Math.sin(a) * 128, 150 - Math.cos(a) * 128); g.stroke(); }
  g.lineCap = 'round'; g.lineWidth = 14; g.beginPath(); g.moveTo(150, 150); g.lineTo(150 + Math.sin(min / 720 * Math.PI * 2) * 70, 150 - Math.cos(min / 720 * Math.PI * 2) * 70); g.stroke();
  g.lineWidth = 9; g.beginPath(); g.moveTo(150, 150); g.lineTo(150 + Math.sin(min / 60 * Math.PI * 2) * 112, 150 - Math.cos(min / 60 * Math.PI * 2) * 112); g.stroke(); t.needsUpdate = true; };
// stroller, dog and cars for the chaos street
const stroller = new THREE.Group(); stroller.position.set(-4.5, 0, -4.6); PL.add(stroller);
{ const b = L.pmesh(new THREE.SphereGeometry(.45, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), L.paint('#5ab0ff', 'grain')); b.rotation.x = Math.PI; b.position.y = .9; stroller.add(b);
  const hood = L.pmesh(new THREE.SphereGeometry(.46, 20, 14, 0, Math.PI, 0, Math.PI / 2), L.paint('#3a7fd8', 'grain')); hood.rotation.set(0, Math.PI / 2, 0); hood.position.set(-.05, .92, 0); stroller.add(hood);
  for (const [x, z] of [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]]) { const w = L.pmesh(new THREE.TorusGeometry(.13, .04, 8, 16), L.paint('#2a2a30', 'grain')); w.position.set(x, .14, z); stroller.add(w); }
  const h = L.pmesh(new THREE.CylinderGeometry(.03, .03, .9, 8), L.paint('#2a2a30', 'metal')); h.position.set(.5, 1.1, 0); h.rotation.z = -.5; stroller.add(h); }
const dogP = Q.dog('#e8e0d0', { ear: '#8a6a4a', collar: '#3a7fd8' }); dogP.position.set(0, 0, -4.4); dogP.rotation.y = .6; PL.add(dogP);
const cars = [X.makeCar('#ffc23a'), X.makeCar('#3fb39b')]; cars.forEach((c, i) => { c.rotation.y = Math.PI / 2; c.position.set(4.5 + i * 5.5, 0, -2.2); PL.add(c); });
const alarmLt = new THREE.PointLight('#ff9a20', 0, 12, 1.3); alarmLt.position.set(5, 1.8, -.5); PL.add(alarmLt);
// ---------- PHARMACY ----------
const FR = TK.room({ wall: '#d8f0e0', wall2: '#c8e8d4', floor: '#e8e8ec', lampI: 10 }); const FA = FR.G; FR.bed.visible = false; FR.desk.visible = false; FR.win.visible = false;
const shelf = new THREE.Group(); shelf.position.set(0, 0, -2.6); FA.add(shelf);
{ for (const y of [.5, 1.3, 2.1, 2.9]) { const b = L.rbox(5, .08, .6, .02, '#ffffff', 'grain'); b.position.y = y; shelf.add(b); }
  for (let i = 0; i < 26; i++) { const y = [.5, 1.3, 2.1, 2.9][i % 4]; const x = -2.3 + Math.floor(i / 4) * .75 + (i % 2) * .2; if (y === 1.3) continue; const bx = L.rbox(.3, .4, .25, .03, ['#e8453c', '#3a7fd8', '#ffc23a', '#3fb39b', '#ff8a2a'][i % 5], 'grain'); bx.position.set(x, y + .24, 0); shelf.add(bx); } }
const fsign = TK.board(640, 160, 4.2, (g, w, h) => { g.fillStyle = '#3fb39b'; g.fillRect(0, 0, w, h); g.lineWidth = 12; g.strokeStyle = '#ffffff'; g.strokeRect(10, 10, w - 20, h - 20); TK.text(g, '+ FARMACIA', w / 2, h / 2 + 4, 80, '#ffffff'); });
fsign.position.set(0, 4.3, -2.88); FA.add(fsign);
const label = TK.board(512, 110, 2.6, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(4, 4, w - 8, h - 8); TK.text(g, 'PASTILLAS GARGANTA', w / 2, h / 2 + 4, 44, '#e8453c'); });
label.position.set(0, 1.62, -2.25); FA.add(label);

// ---------- cast ----------
const yo = new Toon({ shirt: '#3a7fd8', pants: '#2a2f3a', pattern: 'stripes', patternColor: '#a8d0ff', hair: { color: '#2a1a12', style: 'spiky' }, seed: 3 });
const astro = new Toon({ shirt: '#f2f4f8', pants: '#dfe3ea', collar: '#ff7a1a', pattern: 'stripes', patternColor: '#ff7a1a', belt: '#3a3f4a', badge: '#3a6ad8', hair: { color: '#3a2418', style: 'side' }, seed: 9 });
const baby = new Toon({ shirt: '#ffd8e8', pants: '#ffd8e8', head: '#fff4ee', hair: { color: '#6a4a2a', style: 'spiky' }, build: 'kid', h: .7, seed: 19 });
const pas = Array.from({ length: 9 }, (_, i) => new Toon({ shirt: ['#3fb39b', '#e8453c', '#ff8a2a', '#ffc23a', '#7a3ad8', '#e8b040', '#9ad0a8', '#c86a90', '#5a9a70'][i], pants: '#2a2f3a', hat: [null, 'cap', null, 'beanie', null, null, 'flatcap', null, null][i], hatColor: '#1a2440', hair: { color: ['#2a1a12', '#6a3a1e', '#1a1410', '#8a5a2a'][i % 4], style: ['side', 'bowl', 'bun', 'spiky'][i % 4] }, build: i === 4 ? 'stout' : i === 7 ? 'kid' : 'adult', h: i === 7 ? null : 1.68 + (i % 3) * .06, seed: 70 + i }));
const cast = [yo, astro, baby, ...pas];
const only = (set, ...vis) => { dogP.visible = false; stroller.visible = false; cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); }); };
const bl = E.blinkAt;
const hd = Q.headTop;
const scarf = (col) => (g, b) => { g.save(); g.fillStyle = col; g.beginPath(); g.ellipse(b.cx, b.tTop + 14, b.Ta * .95, 34, 0, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.roundRect(b.cx + b.Ta * .2, b.tTop + 20, 46, 150, 14); g.fill(); g.stroke(); g.restore(); };
const throat = { armL: [150, 150], armR: [-150, -150] };
const helm = F.bubble;
const crowdPos = [[-1.6, -4.4], [1.7, -4.6], [-.7, -5.8], [.9, -6.0], [-2.6, -5.6], [2.7, -5.4], [-1.8, -7], [1.8, -7.2], [0, -7.6]];
const crowd = (t, mode, n = 9) => crowdPos.slice(0, n).forEach(([x, z], i) => { const p = pas[i]; p.set(x, .25, z);
  const sc = mode === 'scream'; p.draw(Object.assign(sc ? { armL: [150 + Math.sin(t * 18 + i) * 15, 40], armR: [-150 - Math.sin(t * 18 + i) * 15, -40] } : mode === 'sore' ? throat : { armL: [15, 10], armR: [-15, -10] },
    { face: sc ? 'scream' : mode === 'sore' ? 'pain' : mode === 'tired' ? 'dizzy' : ['neutral', 'smile', 'think'][i % 3], mouthOpen: 1, facing: x < 0 ? 1 : -1, look: [0, -.3], lean: sc ? -8 : mode === 'sore' ? 10 : 0, blink: bl(t, i), extraBody: mode === 'sore' && i % 2 ? scarf(['#e8453c', '#3a7fd8', '#ffc23a'][i % 3]) : null, sticker: mode === 'sore' && i % 3 === 0 ? 'sweat' : null, t })); });
// points on the visible face of the Earth (the 8 billion, very spread out)
const dots = []; { E.srand(7); for (let i = 0; i < 70; i++) { const u = E.rr(-1, 1), a = E.rr(0, Math.PI * 2), r = Math.sqrt(1 - u * u); dots.push(new THREE.Vector3(r * Math.cos(a), u, r * Math.sin(a))); } }
const _w = new THREE.Vector3(), _n = new THREE.Vector3();
const earthDots = (t, draw) => { earth.G.updateMatrixWorld(); dots.forEach((d, i) => { _w.copy(d).multiplyScalar(earth.R * 1.01).applyMatrix4(earth.G.matrixWorld); _n.copy(_w).sub(earth.G.position).normalize(); const vc = E.camera.position.clone().sub(_w).normalize(); if (_n.dot(vc) < .25) return; const [x, y] = TK.toScreen(_w.x, _w.y, _w.z); draw(x, y, i); }); };

const ENV = {
  space: { skyTop: '#02030a', skyBot: '#0a0c22', stars: true, fog: null, hemiSky: '#9fb0e8', hemiGround: '#151020', hemiI: .9, sunI: 2.8, sunColor: '#fff0d8', sunDir: [-1, .5, .7], exposure: 1.1, tint: '#ffffff' },
  noon: { skyTop: '#2a7ae8', skyBot: '#d0ecff', fog: ['#d0ecff', 60, 260], hemiSky: '#d0e6ff', hemiGround: '#7a6a50', hemiI: 1.25, sunI: 2.6, sunDir: [-.3, 1, .5], exposure: 1.12, tint: '#ffffff' },
  indoor: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff0dc', hemiGround: '#6a5040', hemiI: 1.15, sunI: 1.4, sunColor: '#fff2dd', sunDir: [.4, .9, .9], exposure: 1.15, tint: '#fff8f0' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};

// ===================== SHOTS =====================
// 0 — hook: the Earth from space, a counter racing to 8.000.000.000, faint rings pulsing out of it
const C1 = CUT(1), tEsp = T(0, 'espacio?'), tGri = T(0, 'gritando');
S(0, C1, 'SP', 'space', (t, lt) => {
  only(SP); earth.G.rotation.y = 1.2 + t * .05;
  const k = easeOut(0, C1, lt); E.cam(v3(lerp(-3, -1, k), lerp(2, 1, k), lerp(52, 40, k)), v3(0, lerp(-1.5, -1, k), 0), 46, lerp(-6, -2, k)); lens = { focus: 40, blur: 0 };
  fx = (t) => { const n = Math.round(8e9 * easeOut(0, tGri, t)); const s = n.toLocaleString('es-ES').replace(/,/g, '.'); F.pill(s, W / 2, 1010, 74, '#e8453c', .05, t);
    TK.title(t, ['¿Y SI TODOS', 'GRITÁRAMOS', 'A LA VEZ?'], C1 - .1, ['#ffffff', '#ffd23f', '#ffffff'], 250, 108);
    const [ex, ey] = TK.toScreen(0, 0, 0); if (t > tGri) Q.soundRings(ex, ey, t, .55, { r: 700, full: true, col: '#ffd23f', speed: 1.2 });
    if (t > tEsp - .1) { ctx.save(); ctx.globalAlpha = ss(tEsp - .1, tEsp + .1, t); TK.text(ctx, '?', W - 180, 860, 200, '#ffd23f', { stroke: 18 }); ctx.restore(); } E.vignette(.35); };
}, { hard: true });
// 1 — "Imagina que a las doce en punto todo el planeta grita con todas sus fuerzas." the plaza clock hits 12:00 — AAAAH
const C2 = CUT(2), tDoc = T(1, 'doce'), tGrt = T(1, 'grita'), tFue = T(1, 'fuerzas.');
S(C1, C2, 'PL', 'noon', (t, lt) => {
  only(PL, yo, ...pas); drawClock(t < tDoc + .2 ? 719 + ss(tDoc - .3, tDoc + .2, t) : 720); const sc = t > tGrt - .05;
  crowd(t, sc ? 'scream' : 'calm'); yo.set(0, .25, -4.2); yo.draw(Object.assign(sc ? { armL: [160, 40], armR: [-160, -40] } : {}, { face: sc ? 'scream' : 'think', mouthOpen: 1, facing: 1, look: [0, -.6], lean: sc ? -10 : 0, t }));
  const k = easeOut(0, C2 - C1, lt); const up = 1 - easeOut(C1, tGrt - .1, t);
  E.cam(v3(lerp(.4, .2, k), lerp(1.8, 1.9, k) + up * .4, lerp(2.4, 1.6, k)), v3(0, lerp(4.5, 1.4, easeIn(C1, tGrt - .1, t)), -5.4), 48, sc ? shake(t, tGrt, .6, 2.5) : 0); lens = { focus: 6, blur: 5 };
  fx = (t) => { if (t > tDoc - .1) Q.timeCard('12:00', tDoc - .1, t, { h: 12, bg: '#e8453c' });
    if (sc) { Q.soundRings(W / 2, 820, t, 1, { r: 700, full: true, col: '#ffd23f', w: 20, speed: 2.2 }); TK.stamp('¡AAAAAH!', W / 2, 560, 130, tGrt, t, -.08, '#ffd23f'); } E.vignette(.35); };
}, { hard: true });
// 2 — "Lo lógico sería que el grito se sumara y se volviera un rugido gigante." the imagined version: a monster shockwave off the planet
const C3 = CUT(3), tSum = T(2, 'sumara'), tRug = T(2, 'rugido');
S(C2, C3, 'SP', 'space', (t, lt) => {
  only(SP); earth.G.rotation.y = 1.2 + t * .05; earth.glow(1 + 2 * ss(tSum, tRug, t), '#ffd23f');
  const k = easeOut(0, C3 - C2, lt); E.cam(v3(0, 0, lerp(44, 38, k)), v3(0, 0, 0), 46, shake(t, tRug, .5, 1.5)); lens = { focus: 38, blur: 0 };
  fx = (t) => { F.pill('LO LÓGICO…', W / 2, 330, 72, '#3a3a5a', C2 + .05, t); const [ex, ey] = TK.toScreen(0, 0, 0);
    Q.soundRings(ex, ey, t, ss(tSum - .3, tSum, t), { r: 900, full: true, col: '#ffd23f', w: 30 + 30 * ss(tSum, tRug, t), speed: 1.6, n: 4 });
    if (t > tRug - .05) { TK.stamp('¡RUGIDO GIGANTE!', W / 2, 1000, 92, tRug - .05, t, -.06, '#ff7a1a'); E.flash(.25 * (1 - ss(tRug, tRug + .3, t)), '255,220,120'); } E.vignette(.3); };
});
// 3 — "Pues no." record scratch: freeze, grey, a big red X
const C4 = CUT(4), tNo = T(3, 'no.');
S(C3, C4, 'SP', 'space', (t, lt) => {
  only(SP); earth.G.rotation.y = 1.2 + C3 * .05; earth.glow(1, '#5ab4ff');
  E.cam(v3(0, 0, 36), v3(0, 0, 0), 46, -4); lens = { focus: 36, blur: 0 };
  fx = (t) => { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgba(128,128,128,.85)'; ctx.fillRect(0, 0, W, H); ctx.restore(); E.glitch(t, 1 - ss(C3, C3 + .25, t));
    if (t > tNo - .15) { const k = backOut(tNo - .15, tNo + .05, t); ctx.save(); ctx.translate(W / 2, 820); ctx.scale(k, k); ctx.strokeStyle = '#e8262c'; ctx.lineWidth = 60; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-260, -260); ctx.lineTo(260, 260); ctx.moveTo(260, -260); ctx.lineTo(-260, 260); ctx.stroke(); ctx.restore(); }
    TK.stamp('¡PUES NO!', W / 2, 330, 130, C3 + .05, t, -.08, '#e8262c'); };
}, { hard: true });
// 4 — "Estamos repartidos por todo el mundo, y el sonido se apaga rápido con la distancia." tiny screams dotting the globe, each fading fast
const C5 = CUT(5), tRep = T(4, 'repartidos'), tApa = T(4, 'apaga'), tDis = T(4, 'distancia.');
S(C4, C5, 'SP', 'space', (t, lt) => {
  only(SP); earth.G.rotation.y = 1.2 + t * .05; earth.glow(1, '#5ab4ff');
  const k = easeOut(0, C5 - C4, lt); E.cam(v3(lerp(-2, 0, k), lerp(3, 1.5, k), lerp(34, 30, k)), v3(0, .5, 0), 46, 0); lens = { focus: 30, blur: 0 };
  fx = (t) => { earthDots(t, (x, y, i) => { if (t < tRep + i * .01) return; ctx.save(); ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); Q.soundRings(x, y, t, ss(tApa - .5, tApa, t) * .9, { r: 70, full: true, w: 6, speed: 1.4, ph: i * .13, n: 2 }); });
    if (t > tRep) F.pill('REPARTIDOS', W / 2, 330, 72, '#3a7fd8', tRep, t);
    if (t > tApa) F.gauge(W / 2, 1000, 120, 1 - ss(tApa, tDis + .3, t), 'VOLUMEN', 1, '#e8453c'); E.vignette(.3); };
}, { hard: true });
// 5 — "Solo escucharías a tus vecinos." your street: you yell, two neighbours wince; down the block nobody notices
const C6 = CUT(6), tVec = T(5, 'vecinos.');
S(C5, C6, 'PL', 'noon', (t, lt) => {
  only(PL, yo, pas[0], pas[1], pas[6], pas[7], pas[8]); drawClock(720);
  yo.set(0, .25, -4.5); yo.draw({ face: 'scream', mouthOpen: 1, facing: 1, look: [0, -.4], armL: [160, 40], armR: [-160, -40], lean: -8, t });
  for (const [p, x, f] of [[pas[0], -1.1, 1], [pas[1], 1.15, -1]]) { p.set(x, .25, -4.7); p.draw({ face: 'strain', facing: f, armL: [150, 70], armR: [-150, -70], sticker: 'vein', stickerK: 1.1, t }); }
  for (const [p, x, z] of [[pas[6], -3, -14], [pas[7], 2.5, -15], [pas[8], -.5, -17]]) { p.set(x, .25, z); p.draw(Object.assign(E.walkPose(t + x, 1, .6), { face: 'smile', facing: x < 0 ? 1 : -1, t })); }
  const k = easeOut(0, C6 - C5, lt); E.cam(v3(lerp(.6, .3, k), lerp(1.9, 2.3, k), lerp(1.4, 3.0, k)), v3(0, 1.4, -8), 44, 0); lens = { focus: 6, blur: 4 };
  fx = (t) => { const [x, y] = hd(yo, -.4); Q.soundRings(x, y, t, 1, { r: 260, full: true, col: '#ffd23f', w: 14, speed: 2 }); if (t > tVec - .1) F.pill('SOLO TUS VECINOS', W / 2, 330, 70, '#e8453c', tVec - .1, t);
    const [fx2, fy2] = TK.toScreen(0, 2, -15); if (t > tVec) { TK.text(ctx, '¿eh?', fx2 + 140, fy2 - 40, 50, '#ffffff', { stroke: 12 }); } E.vignette(.35); };
}, { hard: true });
// 6 — "Y desde el espacio no se oye nada de nada, porque allí no hay aire que lleve el sonido." the astronaut, in perfect silence
const C7 = CUT(7), tNad = T(6, 'nada', 0), tAir = T(6, 'aire');
S(C6, C7, 'SP', 'space', (t, lt) => {
  only(SP, astro); earth.G.rotation.y = 1.2 + t * .05; earth.glow(1, '#5ab4ff');
  astro.set(-1.2 + Math.sin(t * .6) * .1, 1.2 + Math.sin(t * .9) * .15, 10.5, -50); astro.draw({ face: t > tNad ? 'content' : 'think', facing: 1, look: [.4, .2], armL: [70 + Math.sin(t) * 10, 30], armR: [-60, -30], legL: [20, -20], legR: [-10, -10], extra: helm, blink: bl(t, 2), t });
  const k = easeOut(0, C7 - C6, lt); E.cam(v3(lerp(-.4, -.8, k), lerp(2.3, 2.1, k), lerp(16.6, 15.9, k)), v3(-1.0, 2.1, 10.5), 44, Math.sin(t * .7) * 3); lens = { focus: 5, blur: 4 };
  fx = (t) => { const x = W - 220, y = 560; if (t > tNad - .2) { const s = backOut(tNad - .2, tNad, t); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-70, -30); ctx.lineTo(-30, -30); ctx.lineTo(20, -75); ctx.lineTo(20, 75); ctx.lineTo(-30, 30); ctx.lineTo(-70, 30); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#e8262c'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(45, -35); ctx.lineTo(105, 35); ctx.moveTo(105, -35); ctx.lineTo(45, 35); ctx.stroke(); ctx.restore(); }
    if (t > tAir - .1) F.pill('SIN AIRE = SIN SONIDO', W / 2, 330, 64, '#1e2a5a', tAir - .1, t); E.vignette(.3); };
}, { hard: true });
// 7 — "Pero el verdadero problema viene después:" back in the plaza at 12:01, everybody gasping… a beat of silence
const C8 = CUT(8), tPrb = T(7, 'problema');
S(C7, C8, 'PL', 'noon', (t, lt) => {
  only(PL, yo, ...pas); drawClock(721); crowd(t, 'tired'); yo.set(0, .25, -4.2); yo.draw({ face: 'dizzy', facing: 1, armL: [30, 20], armR: [-30, -20], lean: 14, sticker: 'sweat', stickerK: 1.2, t });
  const k = easeOut(0, C8 - C7, lt); E.cam(v3(lerp(.2, .4, k), 1.8, lerp(1.4, .8, k)), v3(0, 1.35, -5.4), 46, 0); lens = { focus: 5, blur: 6 };
  fx = (t) => { Q.timeCard('12:01', C7 + .05, t, { h: 12, bg: '#3a3a5a' }); if (t > tPrb - .1) TK.stamp('EL VERDADERO PROBLEMA', W / 2, 560, 54, tPrb - .1, t, -.06, '#e8453c'); E.vignette(.4); };
}, { hard: true });
// 8 — "millones de bebés despertando, perros ladrando, alarmas de carro sonando…" whip-pan down the street: stroller, dog, cars
const C9 = CUT(9), tBeb = T(8, 'bebés'), tPer = T(8, 'perros'), tAla = T(8, 'alarmas');
S(C8, C9, 'PL', 'noon', (t, lt) => {
  only(PL, baby); dogP.visible = stroller.visible = true; drawClock(721); const alarm = t > tAla - .1, fl = Math.floor(t * 6) % 2;
  baby.set(-4.5, .85, -4.6); baby.draw({ face: 'crying', mouthOpen: 1, facing: 1, armL: [150 + Math.sin(t * 20) * 20, 40], armR: [-150 - Math.sin(t * 20) * 20, -40], t });
  dogP.userData.anim(t, { bark: t > tPer - .1, wag: 0, look: -.1 });
  alarmLt.intensity = alarm ? (fl ? 30 : 0) : 0; for (const c of cars) c.position.y = alarm ? Math.abs(Math.sin(t * 30)) * .02 : 0;
  const px = t < tPer - .15 ? -4.5 : t < tAla - .15 ? 0 : 6.5; const sm = easeOut(0, .18, t < tPer - .15 ? t - C8 : t < tAla - .15 ? t - tPer + .15 : t - tAla + .15);
  const prev = t < tPer - .15 ? -4.5 : t < tAla - .15 ? -4.5 : 0; const cx = lerp(prev, px, sm);
  const carPh = t >= tAla - .15; E.cam(v3(cx + .3, carPh ? 1.9 : 1.5, carPh ? 5 : 1.4), v3(cx, .9, carPh ? -2.2 : -4.4), 44, (1 - sm) * 6); lens = { focus: 5.5, blur: 6 };
  fx = (t) => { E.speedLines(t, (1 - sm) * .5, 'radial'); const [bx, by] = TK.toScreen(-4.5, 1.6, -4.6), [dx, dy] = TK.toScreen(0, 1.3, -3.8), [cx2, cy2] = TK.toScreen(5, 1.6, -2.2);
    if (t > tBeb - .1) { Q.soundRings(bx, by, t, 1, { r: 240, col: '#ff8ab0', speed: 2.2 }); X.speech('¡BUAAA!', bx + 60, by - 160, 64, tBeb - .1, t, { tail: -1 }); }
    if (t > tPer - .1) { Q.soundRings(dx, dy, t, 1, { r: 240, col: '#ffffff', speed: 2.6 }); X.speech('¡GUAU!', dx + 40, dy - 220, 70, tPer - .1, t, { tail: -1 }); }
    if (alarm) { Q.soundRings(cx2, cy2, t, 1, { r: 280, col: '#ff9a20', speed: 3 }); if (fl) E.flash(.12, '255,150,40'); TK.stamp('¡UIU UIU!', W / 2, 560, 110, tAla - .1, t, -.06, '#ff9a20'); }
    F.pill('MILLONES', W / 2, 330, 74, '#7a3ad8', C8 + .05, t); E.vignette(.35); };
}, { hard: true });
// 9 — "y todo el mundo con la garganta destrozada." the crowd holding their throats, scarves, croaking
const C10 = CUT(10), tGar = T(9, 'garganta'), tDst = T(9, 'destrozada.');
S(C9, C10, 'PL', 'noon', (t, lt) => {
  only(PL, yo, ...pas); drawClock(721); crowd(t, 'sore'); yo.set(0, .25, -4.2); yo.draw(Object.assign({}, throat, { face: 'pain', facing: 1, lean: 12, extraBody: scarf('#e8453c'), sticker: 'sweat', stickerK: 1.3, t }));
  const k = easeOut(0, C10 - C9, lt); E.cam(v3(lerp(.6, .3, k), lerp(1.7, 1.75, k), lerp(-.4, -1.4, k)), v3(0, 1.3, -5.4), 46, 2); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { const [x, y] = hd(yo); X.speech('*cof cof*', x + 200, y - 120, 56, C9 + .2, t, { tail: -1 }); if (t > tDst - .05) TK.stamp('GARGANTA DESTROZADA', W / 2, 330, 72, tDst - .05, t, -.06, '#e8453c'); E.vignette(.4); };
}, { hard: true });
// 10 — "El día del grito mundial no se acabaría el mundo…" the Earth, calm, turning as always
const C11 = CUT(11), tMun = T(10, 'mundial'), tAca = T(10, 'acabaría');
S(C10, C11, 'SP', 'space', (t, lt) => {
  only(SP); earth.G.rotation.y = 1.2 + t * .08; earth.glow(1, '#5ab4ff');
  const k = easeOut(0, C11 - C10, lt); E.cam(v3(lerp(3, 1, k), lerp(-1, .5, k), lerp(36, 44, k)), v3(0, 0, 0), 46, lerp(4, 0, k)); lens = { focus: 40, blur: 0 };
  fx = (t) => { if (t > tMun - .1) F.pill('GRITO MUNDIAL', W / 2, 330, 76, '#e8453c', tMun - .1, t); if (t > tAca + .2) TK.stamp('EL MUNDO SIGUE', W / 2, 1000, 90, tAca + .2, t, -.05, '#3fb39b'); E.vignette(.3); };
}, { hard: true });
// 11 — "…solo se acabarían las pastillas para la garganta." the pharmacy: an empty shelf, AGOTADO, a queue of croaking customers
const tPas = T(11, 'pastillas'), tGg = T(11, 'garganta.');
S(C11, END, 'FA', 'indoor', (t, lt) => {
  only(FA, yo, pas[0], pas[2], pas[4]);
  [[yo, -.2, -.9], [pas[0], .9, .1], [pas[2], 1.9, 1.0], [pas[4], 2.9, 1.9]].forEach(([c, x, z], i) => { c.set(x, 0, z); c.draw(Object.assign({}, i ? throat : t > tPas ? { armL: [20, 10], armR: [-150, -20] } : throat, { face: i === 0 && t > tGg ? 'crying' : 'pain', facing: -1, look: [-.6, -.2], lean: 8, extraBody: scarf(['#e8453c', '#3a7fd8', '#ffc23a', '#3fb39b'][i]), sticker: i === 0 && t > tGg ? 'tear' : null, t })); });
  const k = easeOut(0, END - C11, lt); E.cam(v3(lerp(-.9, -.6, k), lerp(1.7, 1.9, k), lerp(3.8, 4.8, k)), v3(.6, 1.3, -1.2), 46, 0); lens = { focus: 4.4, blur: 6 };
  fx = (t) => { const [lx, ly] = TK.toScreen(0, 1.62, -2.25); if (t > tPas) TK.stamp('AGOTADO', lx, ly - 30, 110, tPas, t, -.12, '#e8262c'); TK.blackout(ss(END - .4, END, t)); E.vignette(.35); };
}, { hard: true });

E.run({
  duration: END, sets: { SP, PL, FA }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, 0), 24); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.2, push: .05, kick: .14 }, xfade: 4 / 30,
});
