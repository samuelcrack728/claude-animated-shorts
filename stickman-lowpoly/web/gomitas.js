// ENCONTRÓ DOS "GOMITAS" EN EL CAMPO… Y CASI SE LAS COME — guion del usuario, cartoon 3D, grado cine, 60 fps, narrador Jorge, ~40 s.
// Escenario: finca (campo, cerca, granero, charco). Sofi encuentra dos huevos de rana, el abuelo grita desde la cerca,
// el puntito negro que se mueve, el frasco en la ventana, colitas, patitas, las ranitas que saltan, los años junto al charco
// y, veinte años después, la laguna llena de ranas que ella protege como bióloga.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as N from './natkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
L.cine({ sat: 1.32, contrast: .4, split: 1, grain: .05, ca: 1.4 });
const { T, CUT, SEG, END, WD } = await K.timing('gomitas');

// =============== FARM ===============
const FA = new THREE.Group();
FA.add(L.terrain(260, 70, '#6aaa3a', .5, 'grass', { scale: .4, flatR: 16, freq: .04, seed: 9 }));
const fen = N.fence(16); fen.position.set(-1, 0, -4.2); FA.add(fen);
const fen2 = N.fence(10); fen2.position.set(-9, 0, 1); fen2.rotation.y = Math.PI / 2; FA.add(fen2);
const brn = N.barn(); brn.position.set(-9, 0, -14); brn.rotation.y = .35; FA.add(brn);
const hs = TK.house(5, 4, '#f4ecdc', '#c8362a', 0, { h: 2.8 }); hs.position.set(7, 0, -13); hs.rotation.y = -.3; FA.add(hs);
for (const [x, z] of [[-4, -8], [-2.6, -9], [3.5, -7.5]]) { const hb = N.hay(); hb.position.set(x, 0, z); hb.rotation.y = x; FA.add(hb); }
E.srand(12); for (let i = 0; i < 40; i++) { const x = E.rr(-60, 60), z = E.rr(-70, -18); const t = i % 2 ? TK.tree(E.rr(1.5, 2.4), i) : N.pine(E.rr(1.6, 2.4), i); t.position.set(x, 0, z); FA.add(t); }
for (let i = 0; i < 6; i++) { const m = L.rockMass(E.rr(14, 22), '#5a9a4a', 'grass', { seed: i, rough: .2, sy: .45 }); m.position.set(-70 + i * 28, -3, -90); FA.add(m); }
for (let i = 0; i < 40; i++) { const f = L.pmesh(new THREE.SphereGeometry(.07, 8, 6), L.paint(['#ff5a8a', '#ffd23f', '#ffffff', '#b07aff'][i % 4], 'grain')); f.position.set(E.rr(-7, 7), .1, E.rr(-3.6, 5)); FA.add(f); }
const pondS = N.pond(1.3); pondS.position.set(1.2, 0, -1.4); FA.add(pondS);
const lago = N.pond(7, { reeds: 30, pads: 16 }); lago.position.set(1, 0, -9); lago.visible = false; FA.add(lago);
const sign = TK.board(420, 220, 1.6, (g, w, h) => { g.fillStyle = '#7a4c2a'; g.fillRect(0, 0, w, h); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, w - 10, h - 10); TK.text(g, 'RESERVA', w / 2, 70, 66, '#ffe8a0'); TK.text(g, 'LAS RANITAS', w / 2, 150, 56, '#ffffff'); });
const signPost = new THREE.Group(); signPost.add(sign); sign.position.y = 1.6; { const p = L.pbox(.12, 1.6, .12, '#5a3a20', 'wood'); p.position.y = .8; signPost.add(p); } signPost.position.set(-3.9, 0, -4.6); signPost.rotation.y = .5; signPost.visible = false; FA.add(signPost);
const frogs = []; for (let i = 0; i < 14; i++) { const f = N.frog({ size: .32, color: ['#4fc04a', '#7ad04a', '#3aa85a'][i % 3] }); f.visible = false; FA.add(f); frogs.push(f); }

// =============== ROOM (window sill with the jar) ===============
const R = TK.room({ wall: '#f4d8a0', wall2: '#e8c890', floor: '#b9875a', door: '#6a3a22', lampI: 3 }); const RM = R.G;
R.bed.visible = false;
const sill = L.rbox(2.2, .1, .5, .03, '#f4f0e8', 'wood'); sill.position.set(-1.6, .95, -2.7); RM.add(sill);
const jarG = new THREE.Group(); jarG.position.set(-1.6, 1.0, -2.62); RM.add(jarG);
{ const gl = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .36, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: .35, roughness: .1, side: THREE.DoubleSide, depthWrite: false })); gl.position.y = .18; jarG.add(gl);
  const wa = L.pmesh(new THREE.CylinderGeometry(.15, .15, .22, 24), L.paint('#7aa86a', 'grain', { rough: .2 }), false); wa.position.y = .11; jarG.add(wa);
  const lid = L.pmesh(new THREE.CylinderGeometry(.17, .17, .05, 24), L.paint('#c8a040', 'metal')); lid.position.y = .39; jarG.add(lid); jarG.userData.lid = lid; }
const jarFrogs = [N.frog({ size: .22 }), N.frog({ size: .22, color: '#7ad04a' })]; jarFrogs.forEach(f => RM.add(f));

// =============== cast ===============
const sofi = new Toon({ shirt: '#ff6a9a', pants: '#3a6ad8', pattern: 'stripes', patternColor: '#ffffff', hair: { color: '#5a3018', style: 'bun' }, build: 'kid', seed: 4 });
const abuelo = new Toon({ shirt: '#e8e0c8', pants: '#5a7aa8', collar: '#c8362a', hat: 'cowboy', hatColor: '#e8c060', hair: { color: '#e8e8ec', style: 'side' }, beard: '#ececf0', build: 'stout', h: 1.74, seed: 7 });
const sofiA = new Toon({ shirt: '#5a8a3a', pants: '#4a4030', collar: '#e8e0c8', hat: 'cap', hatColor: '#3a6a2a', hair: { color: '#5a3018', style: 'bun' }, glasses: true, h: 1.66, seed: 4 });
const cast = [sofi, abuelo, sofiA];
const grow = (c, f) => { if (!c._b) c._b = c.sprite.scale.clone(); c.sprite.scale.set(c._b.x * f, c._b.y * f, 1); };
const only = (set, ...vis) => { grow(sofi, 1); cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); }); frogs.forEach(f => f.visible = false); };
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
const eggOn = (g, x, y, r, t) => { const gr = g.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.4, 'rgba(190,240,200,.8)'); gr.addColorStop(1, 'rgba(90,180,120,.7)'); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = gr; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.arc(x + Math.sin(t * 5) * 2, y, r * .22, 0, 7); g.fill(); };
const eggsHand = (t, up = 0) => (g, J) => { const [x, y] = J.arms[0][2]; eggOn(g, x - 14, y - 16 - up, 17, t); eggOn(g, x + 16, y - 10 - up, 17, t + 1); };
const jarHand = (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x, y - 40); g.beginPath(); g.roundRect(-38, -50, 76, 100, 16); g.fillStyle = 'rgba(200,230,255,.55)'; g.fill(); g.fillStyle = 'rgba(110,150,90,.8)'; g.fillRect(-36, -8, 72, 56); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(-38, -50, 76, 100); g.restore(); };
const backpack = (g, J) => { const x = J.cx, y = J.chin; g.save(); g.translate(x - 70, y + 70); g.beginPath(); g.roundRect(-34, -40, 68, 90, 18); g.fillStyle = '#ffb02a'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore(); };
const clip = (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x, y - 30); g.rotate(-.15); g.fillStyle = '#a8743e'; g.fillRect(-40, -54, 80, 108); g.fillStyle = '#fff'; g.fillRect(-32, -40, 64, 86); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(-40, -54, 80, 108); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-24, -26 + i * 18); g.lineTo(22, -26 + i * 18); g.stroke(); } g.restore(); };
const placeFrog = (f, x, z, t, ph = 0, y0 = 0) => { const j = Math.max(0, Math.sin(t * 3 + ph)); f.position.set(x, y0 + .14 + j * .35, z); f.userData.redraw(j > .2 ? 1 : 0, j > .2 ? 0 : clamp(Math.sin(t * 5 + ph))); f.visible = true; };

const ENV = {
  day: { skyTop: '#3a8ae0', skyBot: '#d8f0ff', fog: ['#cfe8f0', 30, 140], hemiSky: '#d0ecff', hemiGround: '#5a7a30', hemiI: 1.15, sunI: 2.4, sunColor: '#fff0d0', sunDir: [-.5, 1, .6], exposure: 1.1, tint: '#ffffff' },
  gold: { skyTop: '#4a6ac8', skyBot: '#ffd08a', fog: ['#f4d0a0', 30, 140], hemiSky: '#ffe0b8', hemiGround: '#4a6a2a', hemiI: 1.1, sunI: 2.4, sunColor: '#ffc880', sunDir: [.7, .5, .6], exposure: 1.12, tint: '#fff4e4' },
  room: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff0d8', hemiGround: '#7a5a3a', hemiI: 1.15, sunI: 1.4, sunColor: '#fff2dd', sunDir: [.4, .9, .9], exposure: 1.12, tint: '#fff6ea' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const reset = () => { pondS.visible = true; lago.visible = false; signPost.visible = false; };

// ===================== SHOTS =====================
// 0 — hook: Sofi crouched in the grass, two jelly "gummies" in her hand, mouth wide open
const C1 = CUT(1), tGom = T(0, 'gomitas'), tSeg = T(0, 'segundo'), tCom = T(0, 'comérselas.');
S(0, C1, 'FA', 'day', (t, lt) => {
  only(FA, sofi); reset(); const up = ss(tSeg - .3, tCom, t) * 90;
  sofi.set(.2, 0, .4); sofi.draw({ face: t > tSeg - .2 ? 'grin' : 'awe', facing: 1, look: [.6, .4], armL: [10, 10], armR: [-60 - up * .9, -60], talk: t > tCom ? .9 : 0, blink: bl(t, 1) });
  const k = easeOut(0, C1, lt); E.cam(v3(lerp(.9, 1.0, k), lerp(1.4, 1.15, k), lerp(3.0, 2.1, k)), v3(.3, .78, .4), 42, lerp(-3, 0, k)); lens = { focus: lerp(2.8, 1.9, k), blur: 12 };
  fx = (t) => { { const up = ss(tSeg - .3, tCom, t); const [hx, hy] = TK.toScreen(.42, .62, .4); N.egg2d(hx - 40, hy - up * 330, 46, t, 0); N.egg2d(hx + 50, hy + 10 - up * 330, 44, t + 2, 0); } TK.title(t, ['¡CASI SE COME', 'DOS GOMITAS!'], tSeg - .1, ['#ffffff', '#7ad04a'], 270, 112); if (t > tSeg - .05) TK.stamp('A UN SEGUNDO', W / 2, 330, 100, tSeg - .05, t, -.07, '#ff4a4a'); E.vignette(.45); };
});
// 1 — "«¡Sofi, NO!», gritó el abuelo desde la cerca." the grandpa at the fence, screaming
const C2 = CUT(2), tNo = T(1, 'NO!»,'), tCer = T(1, 'cerca.');
S(C1, C2, 'FA', 'day', (t, lt) => {
  only(FA, abuelo); reset();
  abuelo.set(-.6, 0, -3.8); abuelo.draw({ face: 'scream', facing: 1, look: [.6, 0], lean: 12, armL: [150, 10], armR: [-120, -30], talk: talk(t, C1 + .05, tNo + .4) });
  E.cam(v3(lerp(.4, .1, lt), 1.6, lerp(-.6, -1.2, lt)), v3(-.5, 1.25, -3.8), 44, shake(t, tNo, .5, .5) - 2); lens = { focus: 2.6, blur: 10 };
  fx = (t) => { X.speech('¡SOFI, NO!', W / 2 + 40, 380, 100, C1 + .05, t, { tail: -1 }); if (t > tCer - .1) F.pill('EL ABUELO', W / 2, 1650, 70, '#c8362a', tCer - .1, t); E.vignette(.5); };
}, { hard: true });
// 2 — "Las miraron de cerca:" both crouched over her open hand
const C3 = CUT(3);
S(C2, C3, 'FA', 'day', (t, lt) => {
  only(FA, sofi, abuelo); reset();
  sofi.set(-.25, 0, .3); sofi.draw({ face: 'think', facing: 1, look: [.5, .7], armL: [10, 10], armR: [-70, -40], extra: eggsHand(t) });
  abuelo.set(.6, 0, 0); abuelo.draw({ face: 'suspicious', facing: -1, look: [-.6, .8], lean: 18, armL: [10, 10], armR: [-30, -110] });
  E.cam(v3(.2, 1.5, lerp(3.2, 2.8, lt)), v3(.15, 1.0, .1), 42, 1); lens = { focus: 2.8, blur: 10 };
  fx = (t) => { E.vignette(.45); };
}, { hard: true });
// 3 — "dentro de cada gomita había un puntito negro que se movía." giant 2D close-up of the two eggs
const C4 = CUT(4), tPun = T(3, 'puntito'), tMov = T(3, 'movía.');
S(C3, C4, 'FA', 'day', (t, lt) => {
  only(FA, sofi); reset(); sofi.set(-.25, 0, .3); sofi.draw({ face: 'awe', facing: 1, look: [.5, .7], armR: [-70, -40] });
  E.cam(v3(.1, 1.1, 1.6), v3(0, .9, .3), 40, 0); lens = { focus: .6, blur: 22 };
  fx = (t) => { const z = 1 + .08 * easeOut(C3, C4, t); { const gr = ctx.createRadialGradient(W / 2, 700, 100, W / 2, 700, 1200); gr.addColorStop(0, 'rgba(150,210,110,.9)'); gr.addColorStop(1, 'rgba(40,90,40,.95)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); } ctx.save(); ctx.translate(W / 2, 700); ctx.scale(z, z);
    ctx.fillStyle = 'rgba(244,210,180,.95)'; ctx.beginPath(); ctx.ellipse(0, 120, 420, 220, 0, 0, 7); ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore(); N.egg2d(W / 2 - 180 * z, 640, 170 * z, t, 0); N.egg2d(W / 2 + 190 * z, 670, 160 * z, t + 2, 0);
    if (t > tPun - .05) { F.pill('UN PUNTITO NEGRO', W / 2, 330, 76, '#2a2a3a', tPun - .05, t); } if (t > tMov - .05) TK.stamp('¡SE MOVÍA!', W / 2, 1000, 100, tMov - .05, t, -.06, '#ff4a4a'); E.vignette(.5); };
}, { hard: true });
// 4 — "Sofi las puso en un frasco con agua del charco." at the puddle, scooping water into a jar
const C5 = CUT(5), tFra = T(4, 'frasco'), tCha = T(4, 'charco.');
S(C4, C5, 'FA', 'gold', (t, lt) => {
  only(FA, sofi); reset();
  sofi.set(-.2, 0, -.6); sofi.draw({ face: 'determined', facing: 1, look: [.7, .6], lean: 14, armL: [30, 20], armR: [-70, -30], extra: t > tFra - .2 ? jarHand : null });
  E.cam(v3(lerp(.2, .5, lt), 1.5, lerp(2.6, 2.3, lt)), v3(.4, .8, -1.0), 42, -2); lens = { focus: 2.8, blur: 9 };
  fx = (t) => { if (t > tFra - .05) F.pill('UN FRASCO', W / 2, 330, 82, '#3a8ab8', tFra - .05, t); if (t > tCha - .05) F.pill('+ AGUA DEL CHARCO', W / 2, 450, 64, '#7a5a3a', tCha - .05, t); E.vignette(.45); };
}, { hard: true });
// 5 — "Todos los días, antes de ir a la escuela, las revisaba." the window sill, backpack on, days flying
const C6 = CUT(6), tDia = T(5, 'días,'), tEsc = T(5, 'escuela,'), tRev = T(5, 'revisaba.');
S(C5, C6, 'RM', 'room', (t, lt) => {
  only(RM, sofi); jarFrogs.forEach(f => f.visible = false); jarG.userData.lid.visible = true;
  sofi.set(-.75, 0, -1.7); sofi.draw({ face: t > tRev - .2 ? 'love' : 'happy', facing: -1, look: [-.6, .9], lean: 8, armL: [10, 10], armR: [-20, -20], extraBody: backpack, blink: bl(t, 2) });
  E.cam(v3(lerp(.5, .3, lt), 1.3, lerp(1.6, 1.2, lt)), v3(-1.2, .85, -2.0), 42, 2); lens = { focus: 2.4, blur: 10 };
  fx = (t) => { TK.calendarRain(t, tDia - .1, ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'LUN', 'MAR']); if (t > tEsc - .05) F.pill('ANTES DE LA ESCUELA', W / 2, 330, 66, '#ffb02a', tEsc - .05, t); E.vignette(.45); };
}, { hard: true });
// 6 — "Un día salieron colitas." the jar in close-up: tadpoles with tails
const C7 = CUT(7), tCol = T(6, 'colitas.');
const jarShot = (stage) => (t, lt) => { only(RM); E.cam(v3(-1.6, 1.2, 1.0), v3(-1.6, 1.1, -2.6), 40, 0); lens = { focus: 3.6, blur: 14 }; };
S(C6, C7, 'RM', 'room', jarShot(1));
const jarFx = (t, legs, t0) => N.jar2d(W / 2, 760, 520, 720, t, (g, wl) => { const sw = (i) => [Math.sin(t * 1.3 + i * 2) * 140, wl + 140 + i * 140 + Math.cos(t * 1.7 + i) * 40]; for (let i = 0; i < 2; i++) { const [x, y] = sw(i); if (legs < 0) N.egg2d(x * .4, wl + 300 + i * 60, 70, t + i, 1); else N.tadpole2d(x, y, .9, t + i, legs); } });
shots[shots.length - 1].fx = (t) => { jarFx(t, 0, C6); if (t > tCol - .05) TK.stamp('¡COLITAS!', W / 2, 300, 110, tCol - .05, t, -.06, '#3a8ab8'); E.vignette(.5); };
// 7 — "Después, patitas." legs sprout
const C8 = CUT(8), tPat = T(7, 'patitas.');
S(C7, C8, 'RM', 'room', jarShot(2), { hard: true });
shots[shots.length - 1].fx = (t) => { jarFx(t, clamp((t - tPat + .3) / .5), C7); if (t > tPat - .05) TK.stamp('¡PATITAS!', W / 2, 300, 110, tPat - .05, t, .06, '#3fa85a'); E.vignette(.5); };
// 8 — "Y una mañana, dos ranitas saltaron del frasco." the lid pops, two froglets leap out; Sofi shocked
const C9 = CUT(9), tSal = T(8, 'saltaron'), tRan = T(8, 'ranitas');
S(C8, C9, 'RM', 'room', (t, lt) => {
  only(RM, sofi); const j = clamp((t - tSal + .1) / .9); jarG.userData.lid.visible = j <= 0;
  jarFrogs.forEach((f, i) => { const s = i ? 1 : -1; f.position.set(-1.6 + s * j * .9, 1.22 + Math.sin(j * Math.PI) * .7 - j * .25, -2.5 + j * .4); f.userData.redraw(j > 0 && j < 1 ? 1 : 0, 0); f.visible = t > tRan - .2; });
  sofi.set(-.85, 0, -1.6); sofi.draw({ face: t > tSal ? 'shock' : 'happy', facing: -1, look: [-.8, .9], armL: t > tSal ? [150, 20] : [10, 10], armR: t > tSal ? [-150, -20] : [-10, -10] });
  E.cam(v3(lerp(-.4, -.6, lt), 1.4, lerp(1.6, 1.3, lt)), v3(-1.25, .95, -2.2), 42, shake(t, tSal, .3, .5)); lens = { focus: 3.0, blur: 9 };
  fx = (t) => { if (t > tSal) { for (const [x, s] of [[W / 2 - 280, -1], [W / 2 + 280, 1]]) E.bigText('¡BOING!', x, 420, 74, { scale: backOut(tSal, tSal + .2, t), color: '#7ad04a', rot: s * .15 }); } if (t > tRan - .05 && t < tSal) F.pill('UNA MAÑANA…', W / 2, 330, 72, '#e8853a', tRan - .3, t); E.vignette(.45); };
}, { hard: true });
// 9 — "Las devolvió al charco, y cada año volvía a ver si seguían ahí." frogs hop into the puddle; years pass, she grows
const C10 = CUT(10), tDev = T(9, 'devolvió'), tAno = T(9, 'año'), tAhi = T(9, 'ahí.');
S(C9, C10, 'FA', 'gold', (t, lt) => {
  only(FA, sofi); reset(); const yrs = clamp((t - tAno) / (C10 - tAno)); grow(sofi, 1 + yrs * .35);
  sofi.set(.05, 0, -.1); sofi.draw({ face: 'happy', facing: 1, look: [.7, .6], armL: [10, 10], armR: [-60, -40], blink: bl(t, 3) });
  for (let i = 0; i < 2; i++) { const j = clamp((t - tDev - i * .25) / .9); frogs[i].position.set(lerp(-.1, .9 + i * .6, j), .14 + Math.sin(j * Math.PI) * .6, lerp(-.2, -1.2 - i * .3, j)); frogs[i].userData.redraw(j < 1 ? 1 : 0, 0); frogs[i].visible = true; }
  E.cam(v3(lerp(.7, .9, lt), 1.5, lerp(3.4, 3.0, lt)), v3(.45, .75, -.7), 42, -2); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { if (t > tAno - .1) { const yr = Math.floor(lerp(1, 6, yrs)); TK.stamp(`AÑO ${yr}`, W / 2, 330, 104, tAno - .1, t, -.06, '#ffd23f'); } X.rays(t, .4, W * .85, -60); E.vignette(.45); };
}, { hard: true });
// 10 — "Siempre había más." more and more frogs pop up around the puddle
const C11 = CUT(11), tMas = T(10, 'más.');
S(C10, C11, 'FA', 'gold', (t, lt) => {
  only(FA); reset();
  const n = Math.floor(clamp((t - C10) / (C11 - C10 - .2)) * 10) + 2; for (let i = 0; i < n; i++) { const a = i * 2.4; placeFrog(frogs[i], 1.2 + Math.cos(a) * (1.4 + (i % 3) * .2), -1.4 + Math.sin(a) * (1.4 + (i % 2) * .3), t, i); }
  E.cam(v3(1.2, lerp(3.6, 3.2, lt), lerp(2.2, 1.6, lt)), v3(1.2, 0, -1.4), 44, 3); lens = { focus: 3.6, blur: 6 };
  fx = (t) => { if (t > tMas - .1) TK.stamp('¡SIEMPRE MÁS!', W / 2, 330, 100, tMas - .1, t, -.06, '#7ad04a'); E.vignette(.45); };
}, { hard: true });
// 11 — "Veinte años después, Sofi volvió a la finca." adult Sofi walks back along the fence
const C12 = CUT(12), tVei = T(11, 'veinte'), tFin = T(11, 'finca.');
S(C11, C12, 'FA', 'day', (t, lt) => {
  only(FA, sofiA); reset(); const w = clamp((t - C11) / (C12 - C11));
  sofiA.set(lerp(-5.5, -2.5, w), 0, lerp(-2.8, -2.4, w)); sofiA.draw(Object.assign(E.walkPose(t, 1.1, .9), { face: 'content', facing: 1, look: [.6, .2], armR: [-10, -10], blink: bl(t, 2) }));
  const jx = lerp(-5.5, -2.5, w); E.cam(v3(jx + 1.2, 1.6, lerp(1.8, 1.4, lt)), v3(jx + .3, 1.25, -2.6), 42, -1); lens = { focus: 4.2, blur: 7 };
  fx = (t) => { if (t > tVei - .05) TK.stamp('20 AÑOS DESPUÉS', W / 2, 330, 96, tVei - .05, t, -.06, '#ffd23f'); if (t > tFin - .05) F.pill('LA FINCA', W / 2, 460, 72, '#c8362a', tFin - .05, t); E.vignette(.45); };
}, { hard: true });
// 12 — "El charco ahora era una laguna llena de ranas…" high wide: the big pond, frogs everywhere
const C13 = CUT(13), tLag = T(12, 'laguna'), tRas = T(12, 'ranas…');
S(C12, C13, 'FA', 'gold', (t, lt) => {
  only(FA); pondS.visible = false; lago.visible = true; signPost.visible = false;
  for (let i = 0; i < 14; i++) { const a = i * 2.39, r = 4 + (i % 4) * .9; placeFrog(frogs[i], 1 + Math.cos(a) * r, -9 + Math.sin(a) * r * .8, t, i, 0); }
  const k = easeOut(0, C13 - C12, lt); E.cam(v3(lerp(1, 1.5, k), lerp(9, 6.5, k), lerp(5, 3.5, k)), v3(1, 0, -8), 46, 2); lens = { focus: 10, blur: 4 };
  fx = (t) => { X.rays(t, .45, W * .85, -60); if (t > tLag - .05) TK.stamp('UNA LAGUNA', W / 2, 330, 104, tLag - .05, t, -.06, '#3a8ab8'); if (t > tRas - .05) F.pill('LLENA DE RANAS', W / 2, 460, 72, '#3fa85a', tRas - .05, t); E.vignette(.45); };
}, { hard: true });
// 13 — "y ella, la bióloga que la protege." adult Sofi with a clipboard by the RESERVA sign
const C14 = CUT(14), tBio = T(13, 'bióloga'), tPro = T(13, 'protege.');
S(C13, C14, 'FA', 'gold', (t, lt) => {
  only(FA, sofiA); pondS.visible = false; lago.visible = true; signPost.visible = true;
  sofiA.set(-2.0, 0, -2.6); sofiA.draw({ face: 'smile', facing: 1, look: [.4, .2], armL: [10, 10], armR: [-60, -50], extra: clip, blink: bl(t, 4) });
  placeFrog(frogs[0], -1.4, -2.4, t, 0); placeFrog(frogs[1], -2.6, -2.2, t, 2);
  E.cam(v3(lerp(-1.0, -1.3, lt), 1.7, lerp(.6, .1, lt)), v3(-2.3, 1.35, -2.8), 42, 2); lens = { focus: 2.9, blur: 9 };
  fx = (t) => { if (t > tBio - .05) TK.stamp('LA BIÓLOGA', W / 2, 330, 104, tBio - .05, t, -.06, '#3a6a2a'); if (t > tPro - .05) F.pill('QUE LA PROTEGE', W / 2, 460, 70, '#3fa85a', tPro - .05, t); E.vignette(.45); };
}, { hard: true });
// 14 — "Todo empezó por dos gomitas que casi se come." she smiles at a frog in her palm; the two gummies flash back
const tDos = T(14, 'gomitas'), tCas = T(14, 'casi');
S(C14, END, 'FA', 'gold', (t, lt) => {
  only(FA, sofiA); pondS.visible = false; lago.visible = true; signPost.visible = true;
  sofiA.set(-2.0, 0, -2.6); sofiA.draw({ face: t > tCas ? 'grin' : 'blissful', facing: 1, look: [.6, .5], armL: [10, 10], armR: [-80, -20] });
  const hp = [-1.62, 1.08, -2.55]; frogs[0].position.set(...hp); frogs[0].userData.redraw(0, clamp(Math.sin(t * 5))); frogs[0].visible = true;
  const k = easeOut(tCas, END, t); E.cam(v3(lerp(-1.3, -.4, k), lerp(1.55, 2.6, k), lerp(-.6, 2.4, k)), v3(-1.9, lerp(1.2, 1.4, k), -2.6), 42, lerp(1, -2, k)); lens = { focus: lerp(2.1, 5.4, k), blur: lerp(12, 6, k) };
  fx = (t) => { X.rays(t, .55, W * .85, -60); if (t > tDos - .2) { const a = clamp((t - tDos + .2) / .3) * (1 - ss(END - 1.2, END - .7, t)); N.egg2d(W / 2 - 130, 420, 100, t, 0, a); N.egg2d(W / 2 + 130, 440, 95, t + 2, 0, a); }
    TK.blackout(ss(END - .5, END, t)); E.vignette(.45); };
}, { hard: true });

// shots 6/7 use a per-shot fx (2D jar)
for (const s of shots) if (s.fx) { const up = s.update; const f = s.fx; s.update = (t, lt) => { up(t, lt); fx = f; }; }

E.run({
  duration: END, sets: { FA, RM }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, -2), 26); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.1, push: .045, kick: .12 }, xfade: 4 / 30,
});
