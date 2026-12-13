// ¿QUÉ PASARÍA SI TODOS LOS MOSQUITOS DESAPARECIERAN MAÑANA? — guion del usuario (canal curiosidades), cartoon 3D,
// cámara/cortes/grado RicksClips medidos (ricksMove + L.RICKS), 60 fps, narrador Jorge, ~36 s.
// Malecón de playa de noche (el último mosquito gigante hace ¡puf!), cuarto con la ventana abierta, la Tierra con
// África y Asia, hospital que se vacía, bajo el agua (larvas, peces, rana), tundra del Ártico con flores y aves
// migratorias, laboratorio del científico y el último mosquito sobre la mesa.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as Q from './quekit.js';
import * as X from './twistkit.js';
import * as IF from './ifkit.js';
import * as N from './natkit.js';
import * as SP from './space.js';
import * as H from './histkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, clamp, ctx, W } = E;
await L.loadFont();
L.cine(L.RICKS);
const { T, CUT, SEG, END, WD } = await K.timing('mosquitos');

// ================= CHARACTERS =================
const YO = new Toon({ shirt: '#ff8a2a', pants: '#2a3a6a', hair: { color: '#2a1a12', style: 'spiky' }, seed: 7 });
const SCI = new Toon({ shirt: '#ffffff', pants: '#3a3a4a', collar: '#3a9ad8', tie: '#3a9ad8', hair: { color: '#d8d8d8', style: 'side' }, glasses: true, build: 'stout', seed: 17 });
const PAT = [0, 1, 2].map(i => new Toon({ shirt: ['#9ad0ff', '#9ad0ff', '#9ad0ff'][i], pants: '#9ad0ff', hair: { color: ['#1a1010', '#e0a040', '#5a2a14'][i], style: ['bun', 'side', 'bowl'][i] }, build: i === 2 ? 'kid' : 'adult', seed: 27 + i * 2, h: 1.7 }));
const ALL = [YO, SCI, ...PAT];
const glassK = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y - 10); g.rotate(-.5); g.lineWidth = 12; g.strokeStyle = '#6a4a2a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 60); g.stroke();
  g.beginPath(); g.arc(0, -40, 40, 0, 7); g.fillStyle = 'rgba(180,230,255,.55)'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); g.restore(); };
const swatter = (k = 0) => (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y); g.rotate(-.4 - k * .9); g.lineWidth = 9; g.strokeStyle = '#e8453c'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -110); g.stroke();
  g.beginPath(); g.roundRect(-36, -190, 72, 84, 10); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.lineWidth = 2; for (let i = -24; i <= 24; i += 12) { g.beginPath(); g.moveTo(i, -186); g.lineTo(i, -110); g.stroke(); g.beginPath(); g.moveTo(-32, -148 + i); g.lineTo(32, -148 + i); g.stroke(); } g.restore(); };

// ================= SETS =================
// beach town at night (the last giant mosquito)
const CP = TK.city({ kind: 'playa', seed: 4, lit: true }); const PL = CP.G;
const MOSQ = IF.mosquito(); MOSQ.scale.multiplyScalar(5); PL.add(MOSQ);
// bedroom with the window open (night)
const BR = TK.room({ wall: '#8fb8e0', floor: '#b9875a' }); const BD = BR.G; BR.desk.visible = false; BR.bed.visible = false;
{ const { g, t } = BR.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0a1440'); gr.addColorStop(1, '#2a3a7a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#fff4c0'; g.beginPath(); g.arc(180, 70, 30, 0, 7); g.fill(); g.fillStyle = '#ffffff'; for (let i = 0; i < 24; i++) g.fillRect((i * 71) % 256, (i * 37) % 200, 3, 3); t.needsUpdate = true; }
const BEDP = IF.bed(); BEDP.scale.setScalar(1.25); BEDP.rotation.y = -Math.PI / 2; BEDP.position.set(.4, 0, -1.2); BD.add(BEDP);
const BLAMP = new THREE.PointLight('#9ab8ff', 4, 9, 1.6); BLAMP.position.set(-1.6, 3, -1.8); BD.add(BLAMP);
// the Earth (Africa + Asia)
const SPc = new THREE.Group(); const EARTH = SP.makeEarth(6); SPc.add(EARTH.G);
// hospital ward
const HR = TK.room({ wall: '#e8f4f4', wall2: '#d8ecec', floor: '#c8d8dc' }); const HO = HR.G; HR.desk.visible = false; HR.bed.visible = false;
const HBEDS = [-2.6, 0, 2.6].map(x => { const b = IF.bed(); b.position.set(x, 0, -1.4); HO.add(b); return b; });
{ const cross = TK.board(256, 256, .9, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8263a'; g.fillRect(w * .38, h * .12, w * .24, h * .76); g.fillRect(w * .12, h * .38, w * .76, h * .24); }); cross.position.set(0, 4.0, -2.88); HO.add(cross); }
// under water (pond): sand floor, weeds, rocks, light rays; fish + frog + larvae as cards / 2D
const UW = new THREE.Group();
{ const fl = L.terrain(60, 40, '#d8c08a', .4, 'sand'); UW.add(fl);
  E.srand(5); for (let i = 0; i < 40; i++) { const h = E.rr(1, 3.2); const w = L.pmesh(new THREE.CylinderGeometry(.03, .06, h, 6), L.paint(['#2f9a4a', '#4ab85a', '#1f7a3a'][i % 3], 'grain')); w.position.set(E.rr(-9, 9), h / 2, E.rr(-10, 1)); w.rotation.z = E.rr(-.3, .3); w.userData.ph = E.rr(0, 6); UW.add(w); }
  for (let i = 0; i < 9; i++) { const r = L.rockMass(E.rr(.4, 1.0), '#8a8a7a'); r.position.set(E.rr(-8, 8), .1, E.rr(-9, -1)); UW.add(r); } }
const fishCard = (col) => IF.spriteCard(.8, 300, 200, (g, cw, ch, sw = 0, sad = 0) => { g.translate(cw / 2, ch / 2); g.lineWidth = 7; g.strokeStyle = INK; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-70, 0); g.lineTo(-125, -45 + sw * 10); g.lineTo(-125, 45 + sw * 10); g.closePath(); g.fillStyle = col; g.fill(); g.stroke();
  g.beginPath(); g.ellipse(10, 0, 90, 55, 0, 0, 7); g.fillStyle = col; g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -50); g.quadraticCurveTo(20, -85, 50, -48); g.fillStyle = col; g.fill(); g.stroke();
  g.beginPath(); g.arc(55, -12, 16, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.stroke(); g.beginPath(); g.arc(59, -10, 7, 0, 7); g.fillStyle = INK; g.fill();
  if (sad) { g.lineWidth = 5; g.beginPath(); g.moveTo(40, -36); g.lineTo(68, -28); g.stroke(); g.beginPath(); g.arc(78, 30, 12, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } else { g.lineWidth = 5; g.beginPath(); g.arc(78, 18, 12, .2, 1.6); g.stroke(); } });
const FISH = ['#ffa02a', '#3ab0e8', '#ff5a7a'].map(c => { const f = fishCard(c); UW.add(f); return f; });
const FROG = N.frog({ size: .7 }); UW.add(FROG);
const BIRD = N.songbird({ size: .7 }); UW.add(BIRD);
// arctic tundra: mossy ground with snow patches, white mountains, little flowers
const AR = new THREE.Group();
{ const fl = L.terrain(220, 60, '#8a9a5a', .6, 'grass'); AR.add(fl);
  E.srand(8); for (let i = 0; i < 26; i++) { const p = L.pmesh(new THREE.CircleGeometry(E.rr(1, 3.5), 18), L.paint('#f4f8ff', 'grain'), false); p.rotation.x = -Math.PI / 2; p.position.set(E.rr(-40, 40), .06, E.rr(-60, -4)); AR.add(p); }
  for (const [x, z, s] of [[-50, -110, 34], [10, -130, 46], [70, -100, 30]]) { const m = L.pmesh(new THREE.ConeGeometry(s, s * .8, 7), L.paint('#e8f0ff', 'rockStrata', { scale: .05 })); m.position.set(x, s * .35, z); AR.add(m); }
  for (let i = 0; i < 70; i++) { const g = new THREE.Group(); const st = L.pmesh(new THREE.CylinderGeometry(.012, .015, .28, 5), L.paint('#4a8a3a', 'grain')); st.position.y = .14; g.add(st);
    const fl2 = L.pmesh(new THREE.SphereGeometry(.07, 10, 8), L.paint(['#fff4a0', '#ffffff', '#ffd23f', '#e8a0ff'][i % 4], 'grain')); fl2.position.y = .3; fl2.scale.y = .5; g.add(fl2); g.position.set(E.rr(-6, 6), 0, E.rr(-6, 3)); AR.add(g); } }
const BIRDS = [0, 1, 2, 3, 4].map(i => { const b = N.songbird({ size: .9, body: '#6a6a7a', belly: '#f4f4f4', wing: '#3a3a4a' }); AR.add(b); return b; });
// lab
const LR = TK.room({ wall: '#e0e8f4', floor: '#a8b8c8' }); const LB = LR.G; LR.bed.visible = false;
{ const bench = L.rbox(3.4, .08, 1.0, .03, '#ffffff', 'grain'); bench.position.set(0, .9, -1.6); LB.add(bench); const bb = L.pbox(3.4, .9, .9, '#5a8ab8', 'metal'); bb.position.set(0, .45, -1.6); LB.add(bb);
  for (let i = 0; i < 5; i++) { const f = L.pmesh(new THREE.CylinderGeometry(.08, .12, .32, 12), new THREE.MeshStandardMaterial({ color: ['#5aff9a', '#ff5a9a', '#5ab0ff', '#ffd23f', '#b05aff'][i], transparent: true, opacity: .75, roughness: .2 })); f.position.set(-1.3 + i * .55, 1.1, -1.7); LB.add(f); }
  const board = TK.board(512, 320, 2.2, (g, w, h) => { g.fillStyle = '#1f3a2a'; g.fillRect(0, 0, w, h); g.lineWidth = 12; g.strokeStyle = '#8a5634'; g.strokeRect(6, 6, w - 12, h - 12); TK.text(g, '🦟 = ?', w / 2, 120, 90, '#ffffff'); TK.text(g, 'ECOSISTEMA', w / 2, 230, 56, '#ffd23f'); }); board.position.set(1.8, 3.0, -2.88); LB.add(board); }
const LMOSQ = IF.mosquito(); LMOSQ.scale.multiplyScalar(.9); LB.add(LMOSQ);

// ================= ENVS + helpers =================
const ENV = {
  beach: { ...CP.env, exposure: 1.1 },
  bed: { ...K.ENV.indoor, hemiSky: '#8aa8ff', hemiGround: '#2a2440', hemiI: .7, sunI: .6, sunColor: '#a8c0ff', exposure: 1.1, tint: '#dce4ff' },
  space: { skyTop: '#03040c', skyBot: '#0a0f28', stars: true, fog: null, hemiSky: '#9fb8ff', hemiGround: '#101020', hemiI: .55, sunI: 2.4, sunColor: '#fff4e0', sunDir: [-1, .35, .8], exposure: 1.05, tint: '#ffffff' },
  hosp: { ...K.ENV.indoor, hemiSky: '#f0fbff', hemiI: 1.1, sunI: 1.1, sunColor: '#ffffff', exposure: 1.04, tint: '#f4fcff' },
  water: { skyTop: '#0a5a8a', skyBot: '#2ab0d0', fog: ['#1a8ab0', 4, 26], hemiSky: '#9ae8ff', hemiGround: '#2a5a4a', hemiI: 1.1, sunI: 1.6, sunColor: '#c8f4ff', sunDir: [.2, 1, .3], exposure: 1.08, tint: '#d8f6ff' },
  arctic: { skyTop: '#5a9ae0', skyBot: '#fff0d8', fog: ['#f0eadc', 40, 220], hemiSky: '#e0f0ff', hemiGround: '#6a6a4a', hemiI: 1.1, sunI: 2.2, sunColor: '#ffe8c0', sunDir: [-.9, .35, .5], exposure: 1.05, tint: '#fff6ec' },
  lab: { ...K.ENV.indoor, hemiSky: '#eef4ff', hemiI: 1.05, sunI: 1.15, sunColor: '#f4f8ff', exposure: 1.04, tint: '#f4f8ff' },
};
const shots = []; let lens = {}, fx = () => {};
const S = (a, b, env, set, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; ALL.forEach(c => { c.group.visible = false; c.shadow && (c.shadow.visible = true); }); update(t, lt); }, hard: !!o.hard });
const put = (set, ...cs) => cs.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = true; });
const scr = (x, y, z) => TK.toScreen(x, y, z);
const head = (c, x, z, h = 1) => scr(x, (c.o.h ?? (c.o.build === 'kid' ? 1.15 : 1.8)) * .86 * h, z);
const camC = (p, l, f) => E.cam(p, v3(l.x, l.y - (f <= 36 ? .34 : .14), l.z), f);
const flap = (t, hz = 9) => (Math.sin(t * hz * Math.PI * 2) + 1) / 2;
// 2D: crossed-out mosquito, bumps, disease labels, larvae, mosquito cloud
const mosq2d = (x, y, s, t, a = 1) => { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 6; ctx.strokeStyle = INK; const w = Math.sin(t * 60) * .3;
  for (const sd of [-1, 1]) { ctx.save(); ctx.rotate(sd * (.4 + w)); ctx.beginPath(); ctx.ellipse(sd * 10, -40, 16, 40, sd * .3, 0, 7); ctx.fillStyle = 'rgba(220,240,255,.8)'; ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.beginPath(); ctx.ellipse(-18, 8, 42, 15, .15, 0, 7); ctx.fillStyle = '#5a4a3a'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(34, 0, 17, 0, 7); ctx.fillStyle = '#6a5a48'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(48, 4); ctx.lineTo(90, 20); ctx.stroke(); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-10 + i * 14, 20); ctx.lineTo(-30 + i * 16, 60); ctx.stroke(); } ctx.restore(); };
const larva2d = (x, y, s, t, a = 1) => { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 6 + x) * .5); ctx.lineWidth = 12; ctx.strokeStyle = '#3a2a1a'; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -40); for (let i = 1; i <= 6; i++) ctx.lineTo(Math.sin(i * 1.4 + t * 8) * 8, -40 + i * 14); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -46, 12, 0, 7); ctx.fillStyle = '#3a2a1a'; ctx.fill(); ctx.restore(); };
const swarm = (cx, cy, r, t, n = 60, a = 1, s = .22) => { for (let i = 0; i < n; i++) { const ang = i * 2.4 + t * (1 + (i % 5) * .3), rr = r * Math.sqrt(((i * 37) % 100) / 100); mosq2d(cx + Math.cos(ang) * rr * 1.3, cy + Math.sin(ang * 1.3) * rr * .7, s, t + i, a); } };
const bump = (x, y, r, a = 1) => { ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = '#ff7a7a'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(x - r * .3, y - r * .3, r * .25, 0, 7); ctx.fillStyle = '#ffc0c0'; ctx.fill(); ctx.restore(); };
const dots = (t, k, pts) => { pts.forEach(([x, y], i) => { const [sx, sy] = [x, y]; ctx.save(); ctx.globalAlpha = 1 - k; const r = 28 + 10 * Math.sin(t * 6 + i); const gr = ctx.createRadialGradient(sx, sy, 2, sx, sy, r * 2); gr.addColorStop(0, 'rgba(255,40,40,.9)'); gr.addColorStop(1, 'rgba(255,40,40,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(sx, sy, r * 2, 0, 7); ctx.fill(); ctx.restore(); }); };

const poof = (x, y, t, t0) => { if (t < t0 || t > t0 + 1.1) return; const k = easeOut(t0, t0 + 1.1, t); ctx.save(); ctx.globalAlpha = 1 - ss(t0 + .5, t0 + 1.1, t);
  for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2, r = 60 + k * 260; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * .7, 70 * (1 - k * .5) + (i % 3) * 14, 0, 7); ctx.fillStyle = i % 2 ? '#f4f4f8' : '#dcdce8'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); } ctx.restore(); };
// ===================== SHOTS =====================
// 0 — hook: the last giant mosquito in slow motion… ¡puf!
const tNo = T(0, 'NO'), tMos = T(0, 'MOSQUITO'), tTie = T(0, 'tierra.');
S(0, tMos + .15, 'beach', 'PL', (t, lt) => { MOSQ.visible = true; const k = ss(tMos - .05, tMos + .12, t); MOSQ.position.set(0, 1.9 + Math.sin(t * 2) * .08, 3.2); MOSQ.userData.redraw(t * .12, 0); MOSQ.scale.set(2.5 * (1 - k * .9), 2.08 * (1 - k * .9), 1);
  camC(v3(-.5, 1.8, 8.6), v3(0, 1.75, 3.2), 36); lens = { focus: 5.4, blur: 7 };
  fx = (t) => { TK.title(t, ['ADIÓS', 'MOSQUITOS 🦟❌'], 2.0, ['#ffffff', '#ff3a3a'], 300, 112); if (t > tNo) F.pill('NO QUEDA NI UNO', W / 2, 640, 76, '#e8263a', tNo + .3, t, '#fff', -.04); }; }, { hard: true });
S(tMos + .15, CUT(1), 'beach', 'PL', (t) => { MOSQ.visible = false; put(PL, YO); YO.set(.2, 0, 3.6); YO.draw({ face: 'awe', facing: 1, look: [0, -.6], t, armL: [150, -40] });
  camC(v3(-2.4, 2.6, 11.5), v3(0, 1.6, 1), 44); lens = { focus: 10, blur: 3 };
  fx = (t) => { poof(W / 2, 760, t, tMos + .1); TK.stamp('¡PUF!', W / 2, 520, 140, tMos + .15, t, -.1, '#e8263a'); F.pill('0 MOSQUITOS EN LA TIERRA', W / 2, 1560, 56, '#2a2a3a', tTie - .1, t); }; });
// 1 — "La primera noche duermes como un bebé." window open, YO asleep
const tNoc = T(1, 'noche'), tBeb = T(1, 'bebé.');
S(CUT(1), CUT(2), 'bed', 'BD', (t) => { put(BD, YO); YO.set(1.55, .86, -.5); YO.shadow && (YO.shadow.visible = false); YO.draw({ rot: -86, face: 'sleep', facing: -1, t, armL: [20, 10], armR: [-20, -10], headTilt: Math.sin(t * 2) * 3 });
  camC(v3(.2, 2.1, 3.6), v3(.6, 1.0, -.8), 40); lens = { focus: 4.4, blur: 5 };
  fx = (t) => { const [x, y] = scr(-.1, 1.3, -1.2); X.zzz(x, y - 120, t, 1, 1.2); Q.timeCard('1ª NOCHE', tNoc - .05, t, { y: 330, bg: '#2a3a7a' }); if (t > tBeb) F.pill('👶', W - 200, 560, 120, '#ffd0e0', tBeb, t, '#fff', .1); }; });
// 2 — "Sin zumbidos, sin ronchas."
const tZum = T(2, 'zumbidos,'), tRon = T(2, 'ronchas.');
S(CUT(2), CUT(3), 'bed', 'BD', (t) => { put(BD, YO); YO.set(1.55, .86, -.5); YO.shadow && (YO.shadow.visible = false); YO.draw({ rot: -86, face: 'blissful', facing: -1, t, armL: [20, 10], armR: [-20, -10] });
  camC(v3(.6, 1.6, 2.9), v3(.15, 1.15, -.5), 36); lens = { focus: 3.4, blur: 9 };
  fx = (t) => { const [x, y] = scr(-.1, 1.3, -1.2); X.zzz(x, y - 120, t, 1, 1.2);
    if (t > tZum - .1) { const k = backOut(tZum - .1, tZum + .1, t); ctx.save(); ctx.translate(W / 2 - 220, 480); ctx.scale(k, k); mosq2d(0, 0, 1.1, t); H.noSign(0, 0, 130, 1); ctx.restore(); TK.text(ctx, 'BZZZ', W / 2 - 220, 650, 64, '#ffffff', { stroke: 14 }); }
    if (t > tRon - .1) { const k = backOut(tRon - .1, tRon + .1, t); ctx.save(); ctx.translate(W / 2 + 220, 480); ctx.scale(k, k); bump(-30, 10, 40); bump(30, -20, 30); bump(20, 40, 24); H.noSign(0, 0, 130, 1); ctx.restore(); TK.text(ctx, 'RONCHAS', W / 2 + 220, 650, 56, '#ffffff', { stroke: 14 }); } }; });
// 3 — "Y lo mejor: la malaria, el dengue y el zika SE DERRUMBAN." Africa + Asia: red hotspots fade, three diseases crossed out
const tMal = T(3, 'malaria,'), tDen = T(3, 'dengue'), tZik = T(3, 'zika'), tDer = T(3, 'DERRUMBAN.');
S(CUT(3), CUT(4), 'space', 'SPc', (t) => { EARTH.G.rotation.y = -1.9 + (t - CUT(3)) * .05; EARTH.lights(0); E.cam(v3(0, 1.5, 20), v3(0, .3, 0), 38); lens = {};
  fx = (t) => { dots(t, ss(tDer, tDer + .5, t), [[470, 620], [560, 760], [520, 880], [700, 560], [760, 700], [640, 520]]);
    [['MALARIA', tMal, '#e8263a'], ['DENGUE', tDen, '#ff8a2a'], ['ZIKA', tZik, '#7a3ad8']].forEach(([s, t0, c], i) => { if (t < t0) return; F.pill(s, W / 2 + (i - 1) * 60, 1420 + i * 130, 72, c, t0, t, '#fff', i % 2 ? .05 : -.05); });
    if (t > tDer) { ctx.save(); const k = easeOut(tDer, tDer + .2, t); ctx.lineWidth = 20; ctx.strokeStyle = '#2a2a2a'; ctx.beginPath(); ctx.moveTo(W / 2 - 300 * k, 1720); ctx.lineTo(W / 2 + 300 * k, 1380); ctx.stroke(); ctx.restore(); TK.stamp('SE DERRUMBAN', W / 2, 360, 92, tDer, t, -.08, '#3fb39b'); } }; });
// 4 — "Se salvan cientos de miles de vidas cada año." hospital ward empties, patients leave happy
const tSal = T(4, 'salvan'), tVid = T(4, 'vidas');
S(CUT(4), CUT(5), 'hosp', 'HO', (t) => { put(HO, ...PAT); const k = easeOut(tSal, CUT(5), t);
  PAT.forEach((p, i) => { const x = -2.6 + i * 2.6; p.set(lerp(x, x * .4, k), 0, lerp(-.4, 1.6, k)); p.draw(Object.assign(k > 0 && k < 1 ? E.walkPose(t + i * .3, 1.2, .8) : {}, { face: i === 1 ? 'grin' : 'happy', facing: 1, t, armL: [160, 20], sticker: 'sparkle' })); });
  camC(v3(0, 2.2, 8.4), v3(0, 1.2, 0), 44); lens = { focus: 7.5, blur: 3 };
  fx = (t) => { F.pill('+ CIENTOS DE MILES', W / 2, 380, 80, '#3fb39b', T(4, 'cientos'), t, '#fff', -.04); F.pill('DE VIDAS CADA AÑO', W / 2, 520, 70, '#2a2a3a', tVid, t, '#fff', .03); }; });
// 5 — "Pero espera…"
S(CUT(5), CUT(6), 'hosp', 'HO', (t) => { put(HO, YO); YO.set(0, 0, 1.4); YO.draw({ face: 'suspicious', facing: 1, look: [.3, -.2], t, armL: [170, -10] });
  camC(v3(.4, 1.5, 4.2), v3(0, 1.55, 1.4), 32); lens = { focus: 2.8, blur: 11 }; fx = (t) => { E.flash(.35, '0,0,0'); TK.stamp('PERO ESPERA…', W / 2, 420, 100, SEG(5), t, -.08, '#ff8a2a'); }; });
// 6 — "las larvas de mosquito alimentan a PECES, RANAS Y AVES." under the water
const tLar = T(6, 'larvas'), tPec = T(6, 'PECES,'), tRan = T(6, 'RANAS'), tAve = T(6, 'AVES.');
const uwPlace = (t, sad = 0) => { UW.children.forEach(o => { if (o.userData.ph !== undefined) o.rotation.z = Math.sin(t * 1.3 + o.userData.ph) * .18; });
  FISH.forEach((f, i) => { f.position.set(-1.6 + i * 1.5 + Math.sin(t * .8 + i) * .3, 1.4 + i * .35 + Math.sin(t * 2 + i) * .08, -1 - i * .6); f.userData.redraw(Math.sin(t * 8 + i), sad); }); };
S(CUT(6), tPec - .1, 'water', 'UW', (t) => { uwPlace(t); FROG.visible = false; BIRD.visible = false; FISH.forEach(f => f.visible = true);
  camC(v3(0, 1.4, 4.6), v3(0, 1.4, -1), 40); lens = { focus: 5.2, blur: 5 };
  fx = (t) => { X.rays(t, .35, W / 2, -100, '200,255,255'); for (let i = 0; i < 9; i++) larva2d(240 + (i * 97) % 600, 500 + (i * 151) % 500 + Math.sin(t * 2 + i) * 20, .9, t + i, ss(tLar - .2, tLar, t)); F.pill('LARVAS', W / 2, 360, 90, '#8a5634', tLar, t); }; });
S(tPec - .1, CUT(7), 'water', 'UW', (t) => { uwPlace(t); FISH.forEach(f => f.visible = true); FROG.visible = t > tRan - .1; FROG.position.set(1.2, .5, .6); FROG.userData.redraw(0, Math.abs(Math.sin(t * 6)) * .6);
  BIRD.visible = t > tAve - .1; BIRD.position.set(-.45, 1.85, 1.4); BIRD.userData.redraw(flap(t, 6), 0, 1);
  camC(v3(0, 1.7, 5.6), v3(0, 1.7, -.4), 42); lens = { focus: 6, blur: 4 };
  fx = (t) => { X.rays(t, .35, W / 2, -100, '200,255,255'); F.pill('PECES', 220, 380, 78, '#3ab0e8', tPec, t, '#fff', -.06); F.pill('RANAS', W / 2, 300, 78, '#4fc04a', tRan, t, '#fff', .05); F.pill('AVES', W - 220, 380, 78, '#ff8a2a', tAve, t, '#fff', -.04); }; });
// 7 — "De repente, a algunos se les acaba la comida." the larvae are gone: sad fish, empty plate
const tAca = T(7, 'acaba'), tCom = T(7, 'comida.');
S(CUT(7), CUT(8), 'water', 'UW', (t) => { uwPlace(t, t > tAca ? 1 : 0); FISH.forEach(f => f.visible = true); FROG.visible = true; FROG.position.set(1.0, .45, 1.6); FROG.userData.redraw(0, 0); BIRD.visible = false;
  camC(v3(.4, 1.2, 4.2), v3(.2, 1.3, -.6), 38); lens = { focus: 4.6, blur: 6 };
  fx = (t) => { X.rays(t, .3, W / 2, -100, '200,255,255'); if (t > tCom - .1) { const k = backOut(tCom - .1, tCom + .1, t); ctx.save(); ctx.translate(W / 2, 520); ctx.scale(k, k); ctx.beginPath(); ctx.ellipse(0, 0, 170, 60, 0, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -6, 110, 34, 0, 0, 7); ctx.stroke(); ctx.restore(); TK.text(ctx, '¿Y LA COMIDA?', W / 2, 380, 72, '#ffffff', { stroke: 14 }); }
    F.pill('DE REPENTE', W / 2, 1520, 70, '#e8263a', SEG(7), t, '#fff', -.04); }; });
// 8 — "En el Ártico, nubes enormes de mosquitos POLINIZAN PLANTAS"
const tArt = T(8, 'Ártico,'), tNub = T(8, 'nubes'), tPol = T(8, 'POLINIZAN');
S(CUT(8), tNub - .1, 'arctic', 'AR', (t) => { BIRDS.forEach(b => b.visible = false); camC(v3(-3, 3.2, 12), v3(0, 1.4, -6), 46); lens = { focus: 16, blur: 2 }; fx = (t) => Q.timeCard('ÁRTICO', tArt - .05, t, { y: 330, bg: '#3a9ad8' }); });
S(tNub - .1, CUT(9), 'arctic', 'AR', (t) => { BIRDS.forEach(b => b.visible = false); camC(v3(.3, .9, 3.6), v3(0, .4, 0), 38); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { swarm(W / 2, 640, 300, t, 46, ss(tNub - .1, tNub + .3, t), .26); if (t > tPol) { for (let i = 0; i < 12; i++) { const q = ((t - tPol) * .9 + i / 12) % 1; ctx.save(); ctx.globalAlpha = 1 - q; ctx.fillStyle = '#ffe060'; ctx.beginPath(); ctx.arc(W / 2 + Math.sin(i * 2.1) * 300, 1100 - q * 400, 10, 0, 7); ctx.fill(); ctx.restore(); } }
    F.pill('POLINIZAN PLANTAS', W / 2, 1520, 76, '#4fc04a', tPol, t, '#fff', -.04); }; });
// 9 — "y alimentan a aves migratorias." a flock arrives and snaps them up
const tMig = T(9, 'migratorias.');
S(CUT(9), CUT(10), 'arctic', 'AR', (t) => { const k = t - CUT(9); BIRDS.forEach((b, i) => { b.visible = true; const row = Math.abs(i - 2); b.position.set(-3.6 + k * 3.6 - row * .9, 3.0 + row * .45 + Math.sin(t * 3 + i) * .1, -2 - row * .3); b.userData.redraw(flap(t + i * .1, 5), 0, 1); });
  camC(v3(0, 2.6, 6.8), v3(0, 2.8, -2), 44); lens = { focus: 8.5, blur: 3 };
  fx = (t) => { swarm(W / 2 + 160, 900, 220, t, 24, 1 - ss(CUT(9), CUT(10), t) * .8, .22); F.pill('AVES MIGRATORIAS', W / 2, 380, 76, '#ff8a2a', tMig - .3, t, '#fff', -.04); }; });
// 10 — "Los científicos creen que la naturaleza se ADAPTARÍA…" the lab
const tCie = T(10, 'científicos'), tAda = T(10, 'ADAPTARÍA…');
S(CUT(10), CUT(11), 'lab', 'LB', (t) => { put(LB, SCI); LMOSQ.visible = false; SCI.set(-.4, 0, .4); SCI.draw({ face: 'think', facing: 1, look: [.5, 0], t, extra: glassK, armL: [130, -90] });
  camC(v3(.2, 1.6, 5.2), v3(.1, 1.4, .2), 38); lens = { focus: 4.9, blur: 6 };
  fx = (t) => { F.pill('CIENTÍFICOS', W / 2, 360, 80, '#3a9ad8', tCie, t, '#fff', -.04); if (t > tAda) { F.pill('¿SE ADAPTARÍA?', W / 2, 520, 72, '#3fb39b', tAda, t, '#fff', .04); } }; });
// 11 — "pero nadie está cien por ciento seguro." scientist shrugs, 100 % ? meter
const tNad = T(11, 'nadie'), tCien = T(11, 'cien');
S(CUT(11), CUT(12), 'lab', 'LB', (t) => { put(LB, SCI); LMOSQ.visible = false; SCI.set(-.2, 0, .4); SCI.draw({ face: 'worried', facing: 1, look: [0, 0], t, armL: [100, 60], armR: [-100, -60], sticker: 'sweat', stickerK: 1.2 });
  camC(v3(-.2, 1.5, 3.7), v3(-.2, 1.6, .4), 34); lens = { focus: 3.3, blur: 10 };
  fx = (t) => { if (t > tCien - .1) { F.gauge(W / 2, 560, 170, .62 + Math.sin(t * 5) * .05, '¿100 %?', backOut(tCien - .1, tCien + .1, t), '#e8263a'); } }; });
// 12 — "¿Tú los borrarías?" YO with a swatter over the last mosquito… hesitates
const tBor = T(12, 'borrarías?');
S(CUT(12), CUT(13), 'lab', 'LB', (t) => { put(LB, YO); LMOSQ.visible = true; LMOSQ.position.set(.55, 1.05, -1.3); LMOSQ.userData.redraw(t * .1, 0); const k = ss(SEG(12), tBor, t) * (1 - ss(tBor + .2, tBor + .5, t) * .5);
  YO.set(-.35, 0, -.6); YO.draw({ face: t > tBor + .2 ? 'worried' : 'determined', facing: 1, look: [.6, .6], t, extra: swatter(k), armL: [170 - k * 40, -20] });
  camC(v3(.5, 1.6, 3.2), v3(.1, 1.3, -1.0), 38); lens = { focus: 3.3, blur: 9 };
  fx = (t) => { F.pill('EL ÚLTIMO', W / 2, 380, 84, '#e8263a', SEG(12), t, '#fff', -.05); if (t > tBor) F.pill('¿LO BORRARÍAS?', W / 2, 520, 76, '#7a3ad8', tBor, t, '#fff', .04); }; });
// 13 — "SÍ O NO, en comentarios."
S(CUT(13), END, 'lab', 'LB', (t) => { put(LB, YO); LMOSQ.visible = true; LMOSQ.position.set(.55, 1.05, -1.3); LMOSQ.userData.redraw(t * .1, 0); YO.set(-.35, 0, -.6); YO.draw({ face: 'think', facing: 1, look: [0, 0], t, extra: swatter(.3), armL: [150, -20] });
  camC(v3(0, 1.5, 4.6), v3(0, 1.3, -.8), 40); lens = { focus: 5.2, blur: 6 };
  fx = (t) => { F.pill('SÍ', W / 2 - 170, 420, 120, '#3fb39b', T(13, 'SÍ'), t, '#fff', -.06); F.pill('NO', W / 2 + 170, 420, 120, '#e8263a', T(13, 'NO,'), t, '#fff', .06); H.commentCTA('¡COMENTA!', T(13, 'comentarios.'), t, 620); TK.blackout(ss(END - .35, END, t)); }; }, { hard: true });

E.run({
  duration: END, sets: { PL, BD, SPc, HO, UW, AR, LB }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 40); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.3); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: true }, xfade: 3 / 30,
});
