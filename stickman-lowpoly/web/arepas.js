// ¿QUÉ PASARÍA SI VENDIERAS AREPAS EN LA ANTIGUA ROMA? — guion del usuario (canal curiosidades), cartoon 3D,
// grado cine, 60 fps, voz narrador Jorge, ~34 s. Foro romano con carrito de arepas, mapa antiguo (el maíz es de
// América), soldado que prueba, fila alrededor del Coliseo, panaderos furiosos, Senado, orden del César.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as HK from './histkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.32, contrast: .34, split: .55, grain: .03, ca: 1.4 });
const { T, CUT, SEG, END, WD } = await K.timing('arepas');

// ---------- FORUM (Roman street, Colosseum behind) ----------
const FO = new THREE.Group();
{ const g = L.pmesh(new THREE.PlaneGeometry(300, 300), L.paint('#d8c4a0', 'stone', { scale: .35 }), false); g.rotation.x = -Math.PI / 2; FO.add(g);
  const tp = HK.temple(10, 5); tp.position.set(-1, 0, -12); FO.add(tp);
  const co = HK.colosseum(16, 10); co.position.set(26, 0, -55); FO.add(co);
  for (const [x, z, w, d, col] of [[-12, -6, 5, 5, '#f0d8b0'], [11, -7, 6, 5, '#e8c8a0'], [-14, -18, 7, 6, '#f4e0c0'], [13, -18, 6, 6, '#ecd0a8'], [-20, -30, 8, 6, '#e8c8a0']]) {
    const h = TK.house(w, d, col, '#c8603a', 0, { h: 3.2 }); h.position.set(x, 0, z); FO.add(h); }
  for (const [x, z] of [[-6, -4.5], [6, -4.5], [-6.5, -9], [6.5, -9]]) { const c = HK.column(4.2, .3); c.position.set(x, 0, z); FO.add(c); }
  for (const [x, z, s] of [[-9, -3, 1.3], [9, -3.5, 1.4], [-17, -12, 1.6], [17, -12, 1.5]]) { const p = TK.tree(s, x); p.position.set(x, 0, z); FO.add(p); }
  // bread stall (right) with round loaves
  const st = new THREE.Group(); st.position.set(4.2, 0, -3.2); FO.add(st);
  const ct = L.rbox(2.4, 1.0, .9, .05, '#9a6a3a', 'wood'); ct.position.y = .5; st.add(ct);
  const aw = TK.canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4f0e6' : '#3a7fd8'; c.fillRect(i * w / 8, 0, w / 8, h); } });
  const awn = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.2), new THREE.MeshStandardMaterial({ map: aw.t, side: THREE.DoubleSide })); awn.position.set(0, 2.5, .1); awn.rotation.x = -1.0; st.add(awn);
  for (const sx of [-1.2, 1.2]) { const p = L.pbox(.08, 2.6, .08, '#6a4024', 'wood'); p.position.set(sx, 1.3, .4); st.add(p); }
  for (let i = 0; i < 9; i++) { const b = L.pmesh(new THREE.SphereGeometry(.17, 14, 10), L.paint('#c8843a', 'grain', { rough: .8 })); b.scale.y = .62; b.position.set(-.9 + (i % 5) * .42, 1.08 + Math.floor(i / 5) * .14, (i % 2) * .2 - .1); st.add(b); }
}
const cart = HK.arepaCart(); cart.position.set(2.0, 0, -3.0); cart.rotation.y = -.35; FO.add(cart);
// ---------- ARENA (aerial: Colosseum + queue) ----------
const AR = new THREE.Group();
{ const g = L.pmesh(new THREE.PlaneGeometry(400, 400), L.paint('#c8b890', 'grain', { scale: .3 }), false); g.rotation.x = -Math.PI / 2; AR.add(g);
  const co = HK.colosseum(16, 10); AR.add(co);
  const pts = []; for (let i = 0; i < 260; i++) { const a = i * .045 - 1.3, r = 18.2 + (i % 2) * .7; pts.push([Math.cos(a) * r, Math.sin(a) * r * .84]); }
  for (let i = 0; i < 30; i++) pts.push([18.6 + i * .7, -16 - i * .05]);
  AR.add(HK.miniCrowd(pts, 5));
  const c2 = HK.arepaCart(); c2.position.set(16, 0, -19); c2.scale.setScalar(1.4); AR.add(c2);
  for (const [x, z] of [[-30, 10], [32, 18], [-26, -28], [36, -26]]) { const h = TK.house(9, 7, '#f0d8b0', '#c8603a', 0, { h: 3.5 }); h.position.set(x, 0, z); AR.add(h); }
  for (let i = 0; i < 14; i++) { const p = TK.tree(1.6, i); p.position.set(Math.cos(i * .45) * 27, 0, Math.sin(i * .45) * 24 + (i % 2) * 2); AR.add(p); } }
// ---------- SENATE ----------
const SE = new THREE.Group();
{ const fl = L.pmesh(new THREE.PlaneGeometry(40, 40), L.paint('#e8e0d0', 'tiles', { scale: .4 }), false); fl.rotation.x = -Math.PI / 2; SE.add(fl);
  for (const [z, h] of [[-2.2, .45], [-3.6, .9], [-4.4, 1.35]]) { const b = L.rbox(12, h, 1.1, .05, h > 1 ? '#d8c8a8' : '#e4d6b8', 'stone', { scale: .6 }); b.position.set(0, h / 2, z - .1); SE.add(b); }
  const wall = L.pbox(26, 10, .4, '#c8a878', 'plaster'); wall.position.set(0, 5, -10); SE.add(wall);
  for (let i = 0; i < 8; i++) { const c = HK.column(7, .4); c.position.set(-10.5 + i * 3, 0, -9.3); SE.add(c); }
  const ped = L.pmesh(new THREE.CylinderGeometry(.45, .55, 1.1, 20), L.paint('#f4ecd8', 'stone')); ped.position.set(0, .55, -.6); SE.add(ped);
  const ar = HK.arepa(.32); ar.position.set(0, 1.4, -.6); ar.rotation.x = .9; SE.add(ar); SE.userData.ar = ar;
  const banner = TK.board(512, 220, 4, (c, w, h) => { c.fillStyle = '#9a1a22'; c.fillRect(0, 0, w, h); c.lineWidth = 10; c.strokeStyle = '#e8c23a'; c.strokeRect(10, 10, w - 20, h - 20); TK.text(c, 'SPQR', w / 2, h / 2 + 6, 120, '#ffd23f'); });
  banner.position.set(0, 7.2, -9.7); SE.add(banner);
  const sl = new THREE.PointLight('#fff0d0', 16, 30, 1.2); sl.position.set(0, 7, 4); SE.add(sl);
}

// ---------- cast ----------
const yo = new Toon({ shirt: '#ffc23a', pants: '#2a3a6a', pattern: 'stripes', patternColor: '#ffe6a0', hat: 'cap', hatColor: '#e8453c', hair: { color: '#2a1a12', style: 'spiky' }, seed: 3 });
const yoChef = new Toon({ shirt: '#ffc23a', pants: '#2a3a6a', pattern: 'stripes', patternColor: '#ffe6a0', hat: 'chef', hatColor: '#ffffff', hair: { color: '#2a1a12', style: 'spiky' }, seed: 3 });
const sold = [0, 1, 2].map(i => new Toon({ shirt: '#c8262c', pants: '#6a4024', hat: 'galea', hatColor: '#c8c8d0', crest: '#d8262c', belt: '#e8c23a', hair: { color: '#2a1a12', style: 'side' }, build: i === 1 ? 'stout' : 'adult', seed: 70 + i }));
const rom = [0, 1, 2].map(i => new Toon({ shirt: ['#f4f0e6', '#e8d8b0', '#c8d8f0'][i], pants: ['#a8743a', '#7a3a8a', '#4a6a3a'][i], belt: ['#7a2a8a', '#c8453c', '#3a5aa8'][i], hair: { color: ['#5a3a1e', '#1a1410', '#8a5a2a'][i], style: ['bun', 'side', 'bowl'][i] }, h: 1.7 + i * .05, seed: 80 + i }));
const pan = [0, 1].map(i => new Toon({ shirt: '#f4ead0', pants: '#8a5634', hat: 'band', hatColor: '#e8453c', belt: '#c89a66', build: i ? 'stout' : 'adult', hair: { color: '#3a2214', style: 'side' }, beard: i ? '#3a2214' : null, seed: 90 + i }));
const sen = [0, 1, 2, 3, 4].map(i => new Toon({ shirt: '#f4f0e6', pants: '#e8e0d0', belt: '#7a2a8a', hair: { color: ['#9a9a9a', '#c8c8c8', '#5a3a1e', '#8a8a8a', '#d8d8d8'][i], style: ['side', 'bowl', 'side', 'bun', 'bowl'][i] }, beard: i % 2 ? '#a8a8a8' : null, build: i === 2 ? 'stout' : 'adult', seed: 100 + i }));
const cesar = new Toon({ shirt: '#7a2a8a', pants: '#f4f0e6', collar: '#f4f0e6', belt: '#e8c23a', hat: 'laurel', hatColor: '#6aa83a', hair: { color: '#6a5a4a', style: 'bowl' }, build: 'stout', seed: 120 });
const cast = [yo, yoChef, ...sold, ...rom, ...pan, ...sen, cesar];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt, hd = Q.headTop;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
// held items (card coordinates; arms[1] = front hand)
const spear = (up = 1) => (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 15; g.beginPath(); g.moveTo(x - 10 * up, y + 150); g.lineTo(x + 40 * up, y - 330 * up); g.stroke(); g.strokeStyle = '#8a5634'; g.lineWidth = 9; g.stroke();
  const tx = x + 40 * up, ty = y - 330 * up; g.beginPath(); g.moveTo(tx - 16, ty + 8 * up); g.lineTo(tx + 4 * up, ty - 52 * up); g.lineTo(tx + 20, ty + 4 * up); g.closePath(); g.fillStyle = '#d8d8e0'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore(); };
const arepaHand = (i = 1, glow = 0, r = 30) => (g, J) => { const [x, y] = J.arms[i][2]; g.save(); if (glow > 0) { const gr = g.createRadialGradient(x, y, 5, x, y, r * 3); gr.addColorStop(0, `rgba(255,220,90,${.8 * glow})`); gr.addColorStop(1, 'rgba(255,220,90,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 3, 0, 7); g.fill(); }
  g.beginPath(); g.ellipse(x, y - 6, r, r * .85, .2, 0, 7); g.fillStyle = '#f2c45a'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.fillStyle = 'rgba(160,80,20,.6)'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 2.3) * r * .5, y - 6 + Math.sin(k * 2.3) * r * .45, 4, 0, 7); g.fill(); } g.restore(); };
const both = (...fs) => (g, J) => fs.forEach(f => f && f(g, J));

const ENV = {
  day: { skyTop: '#2f86e8', skyBot: '#cfe8ff', fog: ['#e8dcc8', 60, 240], hemiSky: '#d8eaff', hemiGround: '#8a7050', hemiI: 1.2, sunI: 2.6, sunColor: '#fff0d8', sunDir: [-.5, 1, .7], exposure: 1.12, tint: '#ffffff' },
  gold: { skyTop: '#3a6ad8', skyBot: '#ffd8a0', fog: ['#f0c890', 60, 260], hemiSky: '#ffe0b0', hemiGround: '#7a5a3a', hemiI: 1.15, sunI: 2.5, sunColor: '#ffd090', sunDir: [-.7, .7, .6], exposure: 1.15, tint: '#fff4e0' },
  aerial: { skyTop: '#2f86e8', skyBot: '#d8ecff', fog: ['#e0e8f0', 90, 320], hemiSky: '#d8eaff', hemiGround: '#8a7050', hemiI: 1.25, sunI: 2.6, sunDir: [-.6, 1, .4], exposure: 1.1, tint: '#ffffff' },
  hall: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff0dc', hemiGround: '#6a5040', hemiI: 1.1, sunI: 1.6, sunColor: '#fff2dd', sunDir: [.3, .9, .8], exposure: 1.15, tint: '#fff6ea' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const soldiers = (t, mode, o = {}) => { const P = o.pos ?? [[-1.9, -1.0], [1.7, -.8], [-.2, -3.6]];
  sold.forEach((c, i) => { const [x, z] = P[i]; c.set(x, 0, z); const f = x < 0 ? 1 : -1; const aim = mode === 'aim';
    c.draw({ face: o.face?.[i] ?? (aim ? 'furious' : 'stern'), facing: o.facing?.[i] ?? f, look: [f * .8, 0], armL: aim ? [100, -20] : [30, -40], armR: [-20, -30], extra: spear(aim ? .55 : 1), blink: bl(t, i + 4), sticker: o.sticker?.[i] ?? null, stickerK: 1.2, t }); }); };

// ===================== SHOTS =====================
// 0 — hook: "Llegas a Roma con arepas… y te arrestan en diez segundos." you push the cart in; soldiers close in, spears down
const C1 = CUT(1), tAre = T(0, 'arepas…'), tArr = T(0, 'arrestan'), tDie = T(0, 'diez');
S(0, C1, 'FO', 'day', (t, lt) => {
  only(FO, yo, ...sold); const aim = t > tArr; const walk = 1 - ss(.0, tAre, t);
  yo.set(lerp(-1.0, -.3, ss(0, tAre, t)), 0, -1.6); yo.draw(Object.assign(walk > .05 ? E.walkPose(t, 1.2, walk) : {}, { face: aim ? 'terror' : 'grin', facing: 1, look: [aim ? -.6 : .6, 0], armL: aim ? [150, 20] : [70, 30], armR: aim ? [-150, -20] : [-20, -30], sticker: aim ? 'sweat' : 'sparkle', stickerK: 1.3, t }));
  soldiers(t, aim ? 'aim' : 'idle', { pos: [[lerp(-3.4, -1.6, ss(tArr - .3, tArr + .3, t)), -1.0], [lerp(3.4, 1.3, ss(tArr - .3, tArr + .3, t)), -.8], [.6, -3.6]] });
  const k = easeOut(0, C1, lt); E.cam(v3(lerp(.5, .0, k), lerp(1.8, 1.65, k), lerp(4.8, 4.0, k)), v3(0, 1.4, -1.8), 50, lerp(-3, 0, k) + shake(t, tArr, .25, .4)); lens = { focus: 6.4, blur: 6 };
  fx = (t) => { TK.title(t, ['¿Y SI VENDIERAS', 'AREPAS EN', 'LA ANTIGUA ROMA?'], tArr - .05, ['#ffffff', '#ffd23f', '#ffffff'], 250, 100);
    if (t > tArr - .05) { Q.stopwatch(W - 190, 420, 92, '10 s', clamp((t - tArr) / (C1 - tArr)), tArr - .05, t); TK.stamp('¡ARRESTADO!', W / 2, 300, 110, tDie, t, -.08, '#e8263a'); }
    E.vignette(.4); };
}, { hard: true });
// 1-2 — "¿Por qué? Porque en Roma el maíz no existía." close on the arepa in your hand, corn crossed out
const C3 = CUT(3), tPor = T(1, '¿por'), tMai = T(2, 'maíz'), tNo = T(2, 'no');
S(C1, C3, 'FO', 'day', (t, lt) => {
  only(FO, yo, sold[0]); yo.set(-.4, 0, -1.6); yo.draw({ face: t > tMai ? 'scared' : 'think', facing: 1, look: [.5, .5], armL: [110, -60], armR: [-20, -30], extra: arepaHand(1, .6, 34), t });
  sold[0].set(-1.6, 0, -2.0); sold[0].draw({ face: 'suspicious', facing: 1, look: [.8, 0], armL: [30, -40], extra: spear(1), t });
  E.cam(v3(lerp(.6, .45, lt), 1.75, lerp(2.4, 2.0, lt)), v3(-.4, 1.45, -1.6), 42, 2); lens = { focus: 3.2, blur: 12 };
  fx = (t) => { if (t > tPor - .05 && t < tMai - .1) TK.sticker('?', W - 220, 520, 260, '#ffd23f', tPor - .05, t, .15);
    if (t > tMai - .1) { const k = backOut(tMai - .1, tMai + .15, t); HK.corn2d(W / 2, 520, 1.5 * k, 1, Math.sin(t * 3) * .06); HK.noSign(W / 2, 510, 190, backOut(tNo, tNo + .2, t)); }
    if (t > tNo + .1) F.pill('NO EXISTÍA', W / 2, 820, 78, '#e8263a', tNo + .1, t); E.vignette(.4); };
}, { hard: true });
// 3 — "Venía de América, y faltaban más de mil años para que llegara a Europa." the parchment map
const C4 = CUT(4), tAme = T(3, 'américa,'), tMil = T(3, 'mil'), tEur = T(3, 'europa.');
S(C3, C4, 'FO', 'gold', (t, lt) => {
  only(FO); E.cam(v3(0, 4, 14 - lt * .3), v3(0, 3, -10), 46, 0); lens = { focus: 30, blur: 14 };
  fx = (t) => { E.flash(.35, '20,10,0'); HK.oldMap(t, C3 + .02, { arrow: ss(tMil, tEur + .4, t) });
    if (t > tMil - .05) { const n = Math.round(lerp(0, 1400, ss(tMil, tEur + .2, t))); E.bigText(`+${n} AÑOS`, W / 2, 1290, 104, { color: '#ffd23f', stroke: INK, scale: backOut(tMil - .05, tMil + .2, t) }); }
    E.vignette(.45); };
}, { hard: true });
// 4 — "Para ellos eres un brujo con comida amarilla y misteriosa." Romans pointing, terrified; your arepa glows
const C5 = CUT(5), tBru = T(4, 'brujo'), tAma = T(4, 'amarilla');
S(C4, C5, 'FO', 'day', (t, lt) => {
  only(FO, yo, ...rom); yo.set(0, 0, -2.4); yo.draw({ face: 'grin', facing: 1, look: [0, 0], armL: [140, -20], armR: [-20, -30], extra: arepaHand(1, .5 + .5 * Math.sin(t * 6), 34), sticker: 'sparkle', t });
  [[rom[0], -1.0, -1.0, 1], [rom[1], 1.0, -.9, -1], [rom[2], 1.0, -3.0, -1]].forEach(([c, x, z, f], i) => { c.set(x, 0, z); c.draw({ face: i === 1 ? 'terror' : 'scared', facing: f, look: [f * .8, 0], armL: [95, 0], armR: [-40, -60], lean: -8, sticker: 'sweat', stickerK: 1.2, blink: bl(t, i), t }); });
  const k = easeOut(0, C5 - C4, lt); E.cam(v3(lerp(.3, 0, k), 1.7, lerp(4.8, 4.2, k)), v3(0, 1.45, -1.8), 50, Math.sin(t * 2) * 1.5); lens = { focus: 5.4, blur: 6 };
  fx = (t) => { const [x, y] = hd(rom[1]); if (t > tBru - .1) X.speech('¡BRUJO!', clamp(x - 40, 230, W - 230), y - 140, 80, tBru - .1, t, { tail: 1 }); if (t > tAma) F.pill('COMIDA MISTERIOSA', W / 2, 330, 66, '#7a3ad8', tAma, t); E.vignette(.4); };
}, { hard: true });
// 5 — "Un soldado se atreve a probarla…" a soldier, suspicious, lifts the arepa to his mouth
const C6 = CUT(6), tAtr = T(5, 'atreve'), tPro = T(5, 'probarla…');
S(C5, C6, 'FO', 'day', (t, lt) => {
  only(FO, sold[1], yo); const lift = ss(tAtr, tPro + .2, t);
  sold[1].set(.4, 0, -1.4); sold[1].draw({ face: t > tPro ? 'puffed' : 'suspicious', facing: -1, look: [-.4, .3], armL: [lerp(40, 150, lift), lerp(-20, -125, lift)], armR: [-20, -30], extra: arepaHand(1, 0, 30), sticker: t > tPro ? null : 'sweat', t });
  yo.set(-.9, 0, -1.8); yo.draw({ face: 'worried', facing: 1, look: [.8, 0], armL: [20, 10], armR: [-20, -10], t });
  E.cam(v3(lerp(-.2, .1, lt), lerp(1.8, 1.7, lt), lerp(3.4, 2.8, lt)), v3(.1, 1.5, -1.5), 42, -2); lens = { focus: 3.4, blur: 10 };
  fx = (t) => { F.pulse(W / 2, 700, t, tPro, '255,210,90', 40, 220); E.vignette(.5); };
}, { hard: true });
// 6 — "y se le iluminan los ojos." extreme close-up: star eyes, golden glow
const C7 = CUT(7), tIlu = T(6, 'iluminan');
S(C6, C7, 'FO', 'gold', (t, lt) => {
  only(FO, sold[1]); const on = t > tIlu;
  sold[1].set(.4, 0, -1.4); sold[1].draw({ face: on ? 'love' : 'puffed', facing: -1, look: [-.3, 0], armL: [150, -125], armR: on ? [-150, -20] : [-20, -30], extra: arepaHand(1, on ? 1 : 0, 30), sticker: on ? 'sparkle' : null, stickerK: 1.4, t });
  E.cam(v3(.4, lerp(2.05, 2.1, lt), lerp(1.8, 1.4, lt)), v3(.4, 1.95, -1.4), 38, 0); lens = { focus: 3, blur: 14 };
  fx = (t) => { if (on) { X.rays(t, .65 * ss(tIlu, tIlu + .3, t), W / 2, 560, '255,214,120'); for (let i = 0; i < 6; i++) F.spark(W / 2 + Math.cos(i + t * 2) * 300, 640 + Math.sin(i * 2 + t) * 200, 26, .8); } E.vignette(.45); };
}, { hard: true });
// 7 — "Al día siguiente la fila le da la vuelta al Coliseo." aerial: the queue wraps the Colosseum
const C8 = CUT(8), tFil = T(7, 'fila'), tCol = T(7, 'coliseo.');
S(C7, C8, 'AR', 'aerial', (t, lt) => {
  only(AR); const k = easeOut(0, C8 - C7, lt);
  E.cam(v3(lerp(14, 10, k), lerp(52, 60, k), lerp(46, 40, k)), v3(2, 0, -2), 50, lerp(-6, 4, k)); lens = { focus: 70, blur: 0 };
  fx = (t) => { F.pill('AL DÍA SIGUIENTE…', W / 2, 330, 70, '#3a7fd8', C7 + .05, t); if (t > tCol - .1) E.bigText('¡FILA GIGANTE!', W / 2, 1060, 96, { color: '#ffd23f', stroke: INK, scale: backOut(tCol - .1, tCol + .15, t), rot: -.04 }); E.vignette(.35); };
}, { hard: true });
// 8 — "Los vendedores de pan te odian." two bakers glare from their empty stall, loaves in hand
const C9 = CUT(9), tOdi = T(8, 'odian.');
S(C8, C9, 'FO', 'day', (t, lt) => {
  only(FO, ...pan); const mad = t > tOdi - .2;
  pan.forEach((c, i) => { c.set(3.6 + i * 1.2, 0, -2.0 + i * .2); c.draw({ face: mad ? 'furious' : 'stern', facing: -1, look: [-.8, 0], armL: i ? [140, -40] : [90, -100], armR: [-30, -30], extra: (g, J) => { const [x, y] = J.arms[1][2]; g.beginPath(); g.ellipse(x, y - 10, 40, 24, .3, 0, 7); g.fillStyle = '#c8843a'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); },
    sticker: mad ? (i ? 'vein' : 'steam') : null, stickerK: 1.3, t }); });
  E.cam(v3(lerp(3.4, 3.8, lt), 1.7, lerp(2.8, 2.4, lt)), v3(4.2, 1.35, -2), 44, 3 + shake(t, tOdi, .2, .3)); lens = { focus: 4.6, blur: 8 };
  fx = (t) => { if (t > tOdi - .1) TK.stamp('TE ODIAN', W / 2, 340, 120, tOdi - .1, t, -.08, '#e8263a'); E.vignette(.4); };
}, { hard: true });
// 9 — "El Senado discute si tus arepas son legales." senators shout over an arepa on a pedestal
const C10 = CUT(10), tSen = T(9, 'senado'), tLeg = T(9, 'legales.');
S(C9, C10, 'SE', 'hall', (t, lt) => {
  only(SE, ...sen); SE.userData.ar.rotation.z = t * 1.5;
  const pos = [[-1.7, .45, -2.2], [-.8, .9, -3.6], [0, 1.35, -4.4], [.9, .9, -3.6], [1.7, .45, -2.2]];
  sen.forEach((c, i) => { const [x, y, z] = pos[i]; c.set(x, y, z, y); const yell = Math.floor(t * 3 + i) % 2 === 0;
    c.draw({ face: i % 2 ? 'furious' : (yell ? 'shock' : 'stern'), facing: x < 0 ? 1 : x > 0 ? -1 : 1, look: [0, .3], armL: yell ? [150, -10] : [100, -40], armR: [-30, -20], talk: talk(t, C9, C10), sticker: i === 1 ? 'vein' : i === 3 ? 'steam' : null, stickerK: 1.2, t }); });
  const k = easeOut(0, C10 - C9, lt); E.cam(v3(lerp(.4, 0, k), lerp(2.3, 2.2, k), lerp(5.6, 4.8, k)), v3(0, 1.75, -2.4), 52, Math.sin(t * 2.4) * 1.2); lens = { focus: 6.5, blur: 4 };
  fx = (t) => { const [x1, y1] = hd(sen[0]), [x2, y2] = hd(sen[4]);
    X.speech('¡PROHIBIDAS!', clamp(x1 + 80, 260, W - 260), y1 - 130, 54, tSen + .1, t, { tail: -1 }); X.speech('¡LEGALES!', clamp(x2 - 60, 230, W - 230), y2 - 260, 54, tSen + .45, t, { tail: 1 });
    if (t > tLeg - .1) F.pill('¿SON LEGALES?', W / 2, 330, 80, '#7a2a8a', tLeg - .1, t); E.vignette(.4); };
}, { hard: true });
// 10 — "Pero entonces llega una orden directa del César…" a messenger's scroll unrolls; the room goes quiet
const C11 = CUT(11), tOrd = T(10, 'orden'), tCes = T(10, 'césar…');
S(C10, C11, 'FO', 'gold', (t, lt) => {
  only(FO, yo, sold[0], sold[1]); yo.set(-.2, 0, -1.8); yo.draw({ face: 'terror', facing: 1, look: [0, -.6], armL: [20, 10], armR: [-20, -10], sticker: 'sweat', stickerK: 1.4, t });
  sold[0].set(-1.7, 0, -1.5); sold[0].draw({ face: 'stern', facing: 1, look: [.8, 0], armL: [30, -40], extra: spear(1), t }); sold[1].set(1.5, 0, -1.4); sold[1].draw({ face: 'stern', facing: -1, look: [-.8, 0], armL: [30, -40], extra: spear(1), t });
  E.cam(v3(0, 1.8, lerp(5.6, 5.0, lt)), v3(0, 1.3, -1.7), 46, 0); lens = { focus: 5.6, blur: 9 };
  fx = (t) => { E.flash(.3 * ss(tOrd - .2, tOrd, t), '20,10,0'); HK.scroll(W / 2, 760, ss(tOrd - .15, tOrd + .5, t), [['ORDEN DIRECTA', 70, '#7a1a10'], ['DEL CÉSAR', 96, '#4a2a10']], { seal: t > tCes, h: 560 });
    if (t > tCes) TK.sticker('!', W - 180, 400, 200, '#e8263a', tCes, t, .1); E.vignette(.5); };
}, { hard: true });
// 11 — "No viene a arrestarte." spears go up, the soldiers relax; you breathe
const C12 = CUT(12), tArr2 = T(11, 'arrestarte.');
S(C11, C12, 'FO', 'day', (t, lt) => {
  only(FO, yo, sold[0], sold[1]); yo.set(-.2, 0, -1.8); yo.draw({ face: t > tArr2 ? 'blissful' : 'shock', facing: 1, look: [0, 0], armL: [20, 10], armR: [-20, -10], lean: t > tArr2 ? -6 : 0, t });
  sold[0].set(-1.15, 0, -1.5); sold[0].draw({ face: 'smile', facing: 1, look: [.8, 0], armL: [20, -10], extra: spear(1), t }); sold[1].set(1.1, 0, -1.4); sold[1].draw({ face: 'content', facing: -1, look: [-.8, 0], armL: [20, -10], extra: spear(1), t });
  E.cam(v3(lerp(.2, 0, lt), 1.7, lerp(4.6, 4.2, lt)), v3(0, 1.35, -1.7), 46, 0); lens = { focus: 4.8, blur: 8 };
  fx = (t) => { HK.noSign(W / 2, 400, 120, backOut(SEG(11), SEG(11) + .2, t)); E.bigText('ARRESTO', W / 2, 400, 54, { color: '#ffffff', stroke: INK, alpha: ss(SEG(11), SEG(11) + .1, t) }); E.vignette(.35); };
}, { hard: true });
// 12 — "Te quiere como su cocinero personal." the Emperor himself, an arepa in each hand; you get the chef hat
const C13 = CUT(13), tCoc = T(12, 'cocinero'), tPer = T(12, 'personal.');
S(C12, C13, 'FO', 'gold', (t, lt) => {
  only(FO, cesar, yoChef); const ent = easeOut(C12, C12 + .5, t);
  cesar.set(lerp(3.5, .9, ent), 0, -1.6); cesar.draw(Object.assign(ent < 1 ? E.walkPose(t, 1.4, 1 - ent) : {}, { face: 'blissful', facing: -1, look: [-.8, 0], armL: [130, -30], armR: [-130, 30], extra: both(arepaHand(1, .7, 32), arepaHand(0, .7, 32)), sticker: 'sparkle', t }));
  yoChef.set(-.8, 0, -1.6); yoChef.draw({ face: t > tCoc ? 'stars' : 'shock', facing: 1, look: [.8, 0], armL: [150, 20], armR: [-150, -20], sticker: t > tCoc ? 'sparkle' : null, t });
  const k = easeOut(0, C13 - C12, lt); E.cam(v3(lerp(.4, .1, k), lerp(1.8, 1.65, k), lerp(5.0, 4.2, k)), v3(0, 1.35, -1.6), 46, lerp(3, 0, k)); lens = { focus: 4.8, blur: 8 };
  fx = (t) => { F.pill('EL CÉSAR', W / 2, 330, 80, '#7a2a8a', C12 + .1, t); if (t > tCoc - .05) TK.stamp('COCINERO PERSONAL', W / 2, 500, 78, tCoc - .05, t, -.06, '#e8a020'); X.rays(t, .25, W / 2, 200, '255,214,120'); E.vignette(.4); };
}, { hard: true });
// 13 — "¿Y tú qué llevarías a Roma? Comenta." Caesar chewing happily; question + comment arrow
const tCom = T(13, 'comenta.');
S(C13, END, 'FO', 'gold', (t, lt) => {
  only(FO, cesar, yoChef); cesar.set(.9, 0, -1.6); cesar.draw({ face: Math.floor(t * 4) % 2 ? 'puffed' : 'blissful', facing: -1, look: [-.8, 0], armL: [140, -120], armR: [-30, -20], extra: arepaHand(1, .4, 32), t });
  yoChef.set(-.8, 0, -1.6); yoChef.draw({ face: 'grin', facing: 1, look: [.3, -.2], armL: [150, -30], armR: [-20, -10], extra: arepaHand(1, .3, 30), t });
  E.cam(v3(0, 1.75, lerp(4.4, 5.2, easeOut(0, END - C13, lt))), v3(0, 1.4, -1.6), 46, 0); lens = { focus: 5, blur: 8 };
  fx = (t) => { E.bigText('¿Y TÚ QUÉ', W / 2, 330, 104, { color: '#ffffff', stroke: INK, scale: backOut(C13, C13 + .25, t), rot: -.03 }); E.bigText('LLEVARÍAS A ROMA?', W / 2, 450, 88, { color: '#ffd23f', stroke: INK, scale: backOut(C13 + .12, C13 + .37, t), rot: .03 });
    HK.commentCTA('COMENTA', tCom - .1, t, 1520); TK.blackout(ss(END - .35, END, t)); E.vignette(.35); };
}, { hard: true });

E.run({
  duration: END, sets: { FO, AR, SE }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, 0), shot.set === 'AR' ? 60 : 24); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.2, push: .05, kick: .14 }, xfade: 4 / 30,
});
