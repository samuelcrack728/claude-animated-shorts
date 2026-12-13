// ¿QUÉ PASARÍA SI TODOS LOS HUMANOS DESAPARECIERAN MAÑANA? — guion del usuario (canal curiosidades), cartoon 3D,
// cámara/cortes/grado RicksClips medidos (ricksMove + L.RICKS), 60 fps, narrador Jorge, ~37 s.
// Distrito de rascacielos a las 8:00 (la gente se esfuma), autos quietos, fábrica y planta eléctrica que se apagan,
// ciudad que se queda a oscuras, perros, palomas y una jirafa por la avenida, la selva que se traga los edificios,
// botellas de plástico siglos después, la Tierra desde el espacio y una niña que riega un árbol.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as Q from './quekit.js';
import * as X from './twistkit.js';
import * as IF from './ifkit.js';
import * as SP from './space.js';
import * as H from './histkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, clamp, ctx, W } = E;
await L.loadFont();
L.cine(L.RICKS);
const { T, CUT, SEG, END, WD } = await K.timing('sinhumanos');

// ================= CITIES (same street: day, lit night, dark night, jungle) =================
const CD = TK.city({ kind: 'rascacielos', seed: 12 }); const CDG = CD.G;
const CL = TK.city({ kind: 'rascacielos', seed: 12, lit: true }); const CLG = CL.G;
const CK = TK.city({ kind: 'rascacielos', seed: 12 }); const CKG = CK.G;
const CJ = TK.city({ kind: 'rascacielos', seed: 12 }); const CJG = CJ.G;
// jungle: green vine curtains over every tower + trees and bushes breaking the asphalt (grow with k)
const VINES = [], JTREES = [];
{ const vineTex = TK.canvasTex(256, 512, (g, w, h) => { g.clearRect(0, 0, w, h); E.srand(3); for (let i = 0; i < 26; i++) { const x = E.rr(0, w), len = E.rr(.4, 1) * h; g.strokeStyle = ['#2f7a2a', '#3f9a3a', '#256a24'][i % 3]; g.lineWidth = E.rr(10, 22); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 20, len * .3, x - 20, len * .6, x + 6, len); g.stroke();
    for (let y = 10; y < len; y += 26) { g.fillStyle = ['#4fb04a', '#3a9a3a', '#6ac05a'][(i + y) % 3]; g.beginPath(); g.ellipse(x + Math.sin(y) * 14, y, 16, 10, Math.sin(y * 3), 0, 7); g.fill(); } } }).t;
  CJ.towers.forEach((tw, i) => { const b = new THREE.Box3().setFromObject(tw), sz = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()); if (!isFinite(sz.x) || sz.y < 3) return;
    const front = c.z < 0 ? b.max.z + .15 : b.min.z - .15; const m = new THREE.Mesh(new THREE.PlaneGeometry(sz.x * 1.02, sz.y), new THREE.MeshStandardMaterial({ map: vineTex, transparent: true, alphaTest: .3, roughness: .9, side: THREE.DoubleSide }));
    m.position.set(c.x, sz.y / 2, front); m.userData.h = sz.y; m.userData.ph = (i * .37) % 1; CJG.add(m); VINES.push(m);
    tw.traverse(o => { if (o.material && o.material.color) { o.material = o.material.clone(); o.material.color.lerp(new THREE.Color('#5a7a4a'), .45); } }); });
  E.srand(21); for (let i = 0; i < 46; i++) { const big = i % 3 === 0; const tr = big ? TK.tree(E.rr(1.2, 2.2), i) : TK.bush(E.rr(.8, 1.6), i); tr.position.set(E.rr(-60, 60), 0, E.rr(-5.5, 5.5)); if (Math.abs(tr.position.x) < 5 && tr.position.z > -1) tr.position.x += 9; tr.userData.ph = E.rnd(); CJG.add(tr); JTREES.push(tr); }
  const crack = TK.canvasTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#1a1a1e'; g.lineWidth = 7; E.srand(9); for (let i = 0; i < 9; i++) { let x = w / 2, y = h / 2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += E.rr(-60, 60); y += E.rr(-60, 60); g.lineTo(x, y); } g.stroke(); } }).t;
  for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ map: crack, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.rotation.z = i; m.position.set(-40 + i * 7.3, .05, (i % 3 - 1) * 2); CJG.add(m); } }
{ const hb = TK.bush(1.3, 5), ht = TK.tree(1.4, 8); hb.position.set(1.0, 0, -1.0); ht.position.set(-1.6, 0, -1.8); hb.userData.ph = 0; ht.userData.ph = .15; CJG.add(hb, ht); JTREES.push(hb, ht); }
const grow = (k) => { VINES.forEach(m => { const q = clamp(k * 1.4 - m.userData.ph * .4); m.scale.y = Math.max(.001, q); m.position.y = m.userData.h * q / 2; m.visible = q > .01; });
  JTREES.forEach(tr => { const q = clamp(k * 1.5 - tr.userData.ph * .5); tr.scale.setScalar(Math.max(.001, q)); tr.visible = q > .01; }); };
// bottles (plastic) on the jungle floor
const BOT = []; { const bm = new THREE.MeshStandardMaterial({ color: '#8ad0ff', transparent: true, opacity: .75, roughness: .15, metalness: .05 }), cap = L.paint('#2a6ad8', 'grain'), lab = L.paint('#e8453c', 'grain');
  E.srand(31); for (let i = 0; i < 14; i++) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .42, 16), bm); g.add(b); const n = new THREE.Mesh(new THREE.CylinderGeometry(.035, .085, .1, 12), bm); n.position.y = .26; g.add(n);
    const c = L.pmesh(new THREE.CylinderGeometry(.04, .04, .05, 12), cap); c.position.y = .33; g.add(c); const l = L.pmesh(new THREE.CylinderGeometry(.093, .093, .12, 16, 1, true), lab); g.add(l);
    g.rotation.set(Math.PI / 2, E.rr(0, 6), 0); g.position.set(E.rr(-3, 3), .09, E.rr(1.2, 3.8)); if (i === 0) g.position.set(0, .09, 3.0); CJG.add(g); BOT.push(g); } }

// ================= PEOPLE + CARS + LEFTOVERS (day city) =================
const PEOPLE = [
  new Toon({ shirt: '#2a2a3a', pants: '#2a2a34', tie: '#e8453c', collar: '#ffffff', hair: { color: '#2a1a10', style: 'side' }, seed: 51 }),
  new Toon({ shirt: '#ff6a9a', pants: '#3a3a6a', hair: { color: '#e0a040', style: 'bun' }, seed: 53, h: 1.7 }),
  new Toon({ shirt: '#3fb39b', pants: '#4a3a2a', hat: 'cap', hatColor: '#e8453c', seed: 55 }),
  new Toon({ shirt: '#ffc23a', pants: '#2a3a6a', hair: { color: '#1a1010', style: 'spiky' }, seed: 57, build: 'kid' }),
  new Toon({ shirt: '#7a3ad8', pants: '#2a2a3a', hair: { color: '#d8d8d8', style: 'side' }, glasses: true, seed: 59, build: 'stout' }),
  new Toon({ shirt: '#e8453c', pants: '#2a2a3a', hair: { color: '#5a2a14', style: 'bowl' }, seed: 61, h: 1.75 }),
];
PEOPLE.forEach(p => CDG.add(p.group));
const cup = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x - 20, y - 50); g.lineTo(x + 20, y - 50); g.lineTo(x + 15, y + 10); g.lineTo(x - 15, y + 10); g.closePath(); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#8a5634'; g.fillRect(x - 21, y - 34, 42, 14); g.restore(); };
const CARS = [['#e8453c', -4, -2], ['#ffd23f', -12, 2], ['#3a7fd8', 14, 2], ['#3fb39b', 10, -2], ['#ffffff', 26, 2]].map(([c, x, z], i) => { const car = X.makeCar(c); car.rotation.y = z > 0 ? -Math.PI / 2 : Math.PI / 2; car.position.set(x, 0, z); car.userData = { x0: x, dir: z > 0 ? -1 : 1, z }; CDG.add(car); CKG.add(car.clone()); return car; });
const placeCars = (t, stopT) => CARS.forEach((c, i) => { const d = c.userData.dir; c.position.x = t < stopT ? c.userData.x0 - d * (3 + ((stopT - t) * 7) % 70) : c.userData.x0 - d * 3 * (1 - easeOut(stopT, stopT + 1.2, t)); });
// leftovers where people vanished
const LEFT = new THREE.Group(); CDG.add(LEFT);
{ const brief = L.rbox(.5, .36, .14, .03, '#5a3420', 'grain'); brief.position.set(-.45, .43, -5.3); brief.rotation.y = .3; LEFT.add(brief);
  const c = L.pmesh(new THREE.CylinderGeometry(.06, .05, .16, 12), L.paint('#ffffff', 'grain')); c.rotation.z = Math.PI / 2; c.position.set(.35, .31, -4.85); LEFT.add(c);
  const cap = L.pmesh(new THREE.SphereGeometry(.16, 14, 8, 0, 7, 0, 1.6), L.paint('#e8453c', 'grain')); cap.position.set(.8, .27, -5.6); LEFT.add(cap);
  const ph = L.rbox(.16, .02, .3, .02, '#1a1a1e', 'metal'); ph.position.set(-.05, .27, -4.6); ph.rotation.y = 1; LEFT.add(ph); }
// fallen cup in the vanish close-up
const FCUP = L.pmesh(new THREE.CylinderGeometry(.06, .05, .16, 12), L.paint('#ffffff', 'grain')); CDG.add(FCUP);
// animals
const DOG1 = Q.dog('#c8873a'), DOG2 = Q.dog('#3a3a3a', { ear: '#1a1a1a' }); CKG.add(DOG1, DOG2);
const DOGd1 = Q.dog('#c8873a'), DOGd2 = Q.dog('#e8e0d0', { ear: '#8a6a4a' }); CDG.add(DOGd1, DOGd2);
const GIR = IF.giraffe(); CDG.add(GIR);
const PIG = [IF.pigeon(), IF.pigeon(), IF.pigeon()]; PIG.forEach(p => CDG.add(p));

// ================= INDUSTRY (factory + power plant) =================
const IN = new THREE.Group();
{ IN.add(L.terrain(500, 40, '#8a9a6a', 0, 'grass'));
  const fac = L.rbox(16, 7, 10, .1, '#b8b0a8', 'metal', { scale: .3 }); fac.position.set(0, 3.5, -8); IN.add(fac);
  const saw = L.rbox(16.4, 1.4, 10.4, .1, '#7a7470', 'metal'); saw.position.set(0, 7.6, -8); IN.add(saw);
  for (const x of [-5, -1, 3]) { const ch = L.pmesh(new THREE.CylinderGeometry(.55, .75, 9, 16), L.paint('#c0503a', 'stone')); ch.position.set(x, 8.5, -10); IN.add(ch);
    const ring = L.pmesh(new THREE.CylinderGeometry(.6, .6, .5, 16), L.paint('#f4f0e8', 'grain')); ring.position.set(x, 11.5, -10); IN.add(ring); }
  const sign = TK.board(512, 128, 6, (g, w, h) => { g.fillStyle = '#2a3a6a'; g.fillRect(0, 0, w, h); TK.text(g, 'FÁBRICA', w / 2, h / 2 + 4, 80, '#ffd23f'); }, { glow: true }); sign.position.set(0, 5.6, -2.95); IN.add(sign);
  const door = L.rbox(4, 4, .2, .05, '#5a6a7a', 'metal'); door.position.set(-4, 2, -2.95); IN.add(door);
  // power plant at x = 60: two cooling towers + a block with lit windows
  const prof = []; for (let i = 0; i <= 12; i++) { const y = i / 12; prof.push(new THREE.Vector2(5 - 2.2 * Math.sin(y * Math.PI * .85), y * 16)); }
  for (const [x, z] of [[54, -14], [66, -16]]) { const tw = L.pmesh(new THREE.LatheGeometry(prof, 36), L.paint('#d8d4cc', 'plaster', { scale: .3 })); tw.position.set(x, 0, z); IN.add(tw); }
  const blk = L.rbox(12, 6, 6, .1, '#8a929a', 'metal'); blk.position.set(60, 3, -5); IN.add(blk);
  for (let i = 0; i < 6; i++) { const p = L.pmesh(new THREE.CylinderGeometry(.12, .16, 10, 8), L.paint('#6a6a70', 'metal')); p.position.set(48 + i * 5, 5, 4); IN.add(p); const arm = L.pbox(2.4, .15, .15, '#6a6a70', 'metal'); arm.position.set(48 + i * 5, 9.4, 4); IN.add(arm); } }
const PWIN = []; for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.1), new THREE.MeshBasicMaterial({ color: '#ffe08a', toneMapped: false })); m.position.set(55.2 + i * 1.35, 3.6, -1.95); IN.add(m); PWIN.push(m); }
const PLIGHT = new THREE.PointLight('#ffd890', 30, 30, 1.4); PLIGHT.position.set(60, 4, 1); IN.add(PLIGHT);
const BELT = []; { const belt = L.pbox(10, .5, 1.2, '#3a3a40', 'metal'); belt.position.set(0, .8, -1); IN.add(belt); for (let i = 0; i < 6; i++) { const b = L.rbox(.7, .6, .7, .05, '#c89a5a', 'grain'); b.position.set(-4 + i * 1.6, 1.35, -1); IN.add(b); BELT.push(b); } }

// ================= SPACE + PARK =================
const SPc = new THREE.Group(); const EARTH = SP.makeEarth(6); SPc.add(EARTH.G);
const PK = new THREE.Group();
{ PK.add(L.terrain(300, 30, '#5aa83a', 0, 'grass')); E.srand(7); for (let i = 0; i < 14; i++) { const tr = TK.tree(E.rr(1, 1.6), i + 3); tr.position.set(E.rr(-30, 30), 0, E.rr(-30, -6)); PK.add(tr); } }
const SAP = new THREE.Group(); PK.add(SAP); { const st = L.pmesh(new THREE.CylinderGeometry(.03, .05, .6, 8), L.paint('#7a4a22', 'wood')); st.position.y = .3; SAP.add(st); for (let i = 0; i < 5; i++) { const lf = L.pmesh(new THREE.SphereGeometry(.13, 10, 8), L.paint('#5ac04a', 'grain')); lf.scale.set(1, .5, .7); lf.position.set(Math.cos(i * 1.26) * .14, .55 + (i % 2) * .08, Math.sin(i * 1.26) * .14); SAP.add(lf); } }
SAP.position.set(.5, 0, 0);
const GIRL = new Toon({ build: 'kid', shirt: '#ffd23f', pants: '#3a7fd8', hair: { color: '#5a2a14', style: 'bun' }, seed: 71 }); PK.add(GIRL.group);
const can = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y); g.fillStyle = '#3fb39b'; g.beginPath(); g.roundRect(-30, -30, 60, 56, 10); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(26, -10); g.lineTo(80, -40); g.lineWidth = 12; g.stroke(); g.lineWidth = 7; g.strokeStyle = '#3fb39b'; g.stroke(); g.restore(); };

// ================= ENVS + helpers =================
const ENV = {
  day: { ...CD.env, exposure: 1.05 },
  morning: { ...CD.env, skyTop: '#4a8ad8', skyBot: '#ffe0b8', sunColor: '#ffe8c8', exposure: 1.05, tint: '#fff4e8' },
  quiet: { ...CD.env, skyTop: '#6a8ab0', skyBot: '#dce4ea', fog: ['#d8e0e6', 40, 260], exposure: 1.0, tint: '#eef2f4' },
  lit: { ...CL.env, exposure: 1.1 },
  dark: { ...CL.env, hemiI: .55, sunI: .4, exposure: 1.05, tint: '#b8c4ff' },
  jungle: { ...CD.env, skyTop: '#5a9ad0', skyBot: '#e8f4d8', fog: ['#c8dcb0', 30, 200], hemiSky: '#e0ffd0', hemiGround: '#4a6a3a', exposure: 1.05, tint: '#f4fff0' },
  ind: { ...K.ENV.day, skyTop: '#5a8ac0', skyBot: '#e8e0d0', fog: ['#e0dcd0', 80, 400], exposure: 1.02, tint: '#fff4ec' },
  indDark: { ...K.ENV.night, hemiI: .45, sunI: .35, exposure: 1.1, tint: '#c8d0ff' },
  space: { ...K.ENV.space, exposure: 1.1, tint: '#ffffff' },
  park: { ...K.ENV.day, skyTop: '#3a8ae8', skyBot: '#fff0c8', sunColor: '#fff0c8', exposure: 1.06, tint: '#fff8ec' },
};
const shots = []; let lens = {}, fx = () => {};
const S = (a, b, env, set, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; BOT.forEach(b => b.visible = a >= CUT(9) - .01); PEOPLE.forEach(p => p.group.visible = false); [DOGd1, DOGd2, GIR, ...PIG].forEach(o => o.visible = false); LEFT.visible = false; FCUP.visible = false; update(t, lt); }, hard: !!o.hard });
const scr = (x, y, z) => TK.toScreen(x, y, z);
const tDes = T(1, 'desaparecen');
// crowd: a walking lane on each sidewalk + crossing; vanish with a puff at tDes
const crowd = (t, gone = tDes + .1) => { PEOPLE.forEach((p, i) => { const lane = i % 2 ? -5.0 : -6.2, dir = i % 2 ? -1 : 1, x = (i - 2.5) * 1.7 + dir * (t - 3) * 1.1; p.set(x, .25, lane, .25);
  p.group.visible = t < gone; if (p.group.visible) p.draw(Object.assign(E.walkPose(t + i * .37, 1.05, .9), { face: ['neutral', 'smile', 'bored', 'happy', 'neutral', 'content'][i], facing: dir, extra: i === 0 ? cup : null })); }); };
const puffs = (t, t0) => { if (t < t0 || t > t0 + .9) return; PEOPLE.forEach((p, i) => { const s = p.sprite.position; const [x, y] = scr(s.x, (p.o.h ?? 1.5) * .55, s.z); const k = (t - t0) / .9;
  ctx.save(); for (let j = 0; j < 9; j++) { const a = j * .7 + i; ctx.globalAlpha = (1 - k) * .9; ctx.fillStyle = j % 2 ? '#ffffff' : '#e8f0ff'; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 90 * k, y + Math.sin(a) * 120 * k, 40 * (1 - k * .5), 0, 7); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(28,21,25,' + (1 - k) * .6 + ')'; ctx.stroke(); } ctx.restore(); }); };

// ===================== SHOTS =====================
// 0 — hook: busy street at rush hour
const tHum0 = T(0, 'humanos'), tMan0 = T(0, 'mañana');
S(0, tHum0 - .1, 'morning', 'CDG', (t) => { crowd(t, 99); placeCars(t, tDes + .1); E.cam(v3(-2.4, 1.2, 5.4), v3(0, .85, -5.6), 32); lens = { focus: 11.3, blur: 2 }; });
S(tHum0 - .1, CUT(1), 'morning', 'CDG', (t) => { crowd(t, 99); placeCars(t, tDes + .1); E.cam(v3(10, 24, 16), v3(0, 0, -4), 44); lens = { focus: 30, blur: 1 };
  fx = (t) => { F.pill('TODOS LOS HUMANOS', W / 2, 400, 72, '#e8453c', T(0, 'todos'), t); F.pill('¿DESAPARECEN?', W / 2 + 60, 540, 80, '#1e2a5a', tMan0, t, '#fff', -.05); }; });
// 1 — "Mañana a las ocho de la mañana, todos los humanos desaparecen."
const tOch = T(1, 'ocho'), tTod1 = T(1, 'todos');
S(CUT(1), tTod1 - .1, 'morning', 'CDG', (t) => { crowd(t, 99); placeCars(t, tDes + .1); E.cam(v3(.8, 1.35, -3.35), v3(-.4, 1.3, -5.8), 58); lens = { focus: 2.6, blur: 4 }; fx = (t) => Q.timeCard('8:00 AM', tOch - .1, t, { y: 380, bg: '#ff8a2a' }); });
S(tTod1 - .1, CUT(2), 'morning', 'CDG', (t) => { crowd(t, tDes + .1); placeCars(t, tDes + .1); const k = clamp((t - tDes - .1) / .5); FCUP.visible = true; FCUP.position.set(PEOPLE[0].sprite.position.x + .3, Math.max(.31, 1.35 - k * k * 1.1), -6.0); FCUP.rotation.z = k * 1.57;
  E.cam(v3(-1, 4.2, -1.2), v3(-.6, .9, -5.8), 62); lens = { focus: 5.6, blur: 2 }; fx = (t) => { puffs(t, tDes + .1); E.flash(.5 * (1 - ss(tDes + .1, tDes + .4, t)) * (t > tDes + .1 ? 1 : 0)); }; });
// 2 — "Esto es lo que queda." empty street, leftovers
S(CUT(2), CUT(3), 'quiet', 'CDG', (t) => { LEFT.visible = true; placeCars(6, 4); E.cam(v3(.15, 1.0, -3.3), v3(.15, .2, -5.2), 62); lens = { focus: 2.2, blur: 5 }; fx = (t) => F.pill('LO QUE QUEDA', W / 2, 400, 86, '#5a5a7a', T(2, 'queda'), t); });
// 3 — "Primeras horas: los autos se quedan quietos, las fábricas se detienen."
const tAut = T(3, 'autos'), tFab = T(3, 'fábricas'), tDet = T(3, 'detienen');
S(CUT(3), tFab - .1, 'quiet', 'CDG', (t) => { LEFT.visible = true; placeCars(6, 4); E.cam(v3(-10, 2.6, 8), v3(3, .9, -.5), 40); lens = { focus: 14, blur: 2 }; fx = (t) => { F.pill('PRIMERAS HORAS', W / 2, 400, 76, '#1e2a5a', SEG(3), t); TK.stamp('QUIETOS', W / 2, 560, 100, tAut + .3, t, -.08); }; });
S(tFab - .1, CUT(4), 'ind', 'IN', (t) => { const k = ss(tDet, tDet + .6, t); BELT.forEach((b, i) => { b.position.x = -4 + ((i * 1.6 + Math.min(t, tDet) * 1.4) % 9.6); });
  E.cam(v3(9, 3, 14), v3(-1, 4.5, -6), 44); lens = { focus: 16, blur: 2 };
  fx = (t) => { for (const x of [-5, -1, 3]) { const [sx, sy] = scr(x, 12, -10); ctx.save(); ctx.globalAlpha = 1 - k; TK.smoke(sx, sy, t, 2.2); ctx.restore(); } TK.stamp('DETENIDAS', W / 2, 420, 100, tDet + .1, t, -.08); }; });
// 4 — "En pocos días, sin nadie que las controle, las plantas eléctricas se apagan."
const tPoc = T(4, 'pocos'), tNad = T(4, 'nadie'), tPla = T(4, 'plantas'), tApa = T(4, 'apagan');
S(CUT(4), tPla - .1, 'ind', 'IN', (t) => { PWIN.forEach(m => m.material.color.set('#ffe08a')); PLIGHT.intensity = 30; E.cam(v3(44, 4, 26), v3(60, 6, -8), 42); lens = { focus: 30, blur: 1 };
  fx = (t) => { Q.dayCard('3', tPoc - .1, t, { y: 360 }); F.gauge(W / 2, 700, 150, lerp(.85, .35, ss(tNad, tPla, t)), 'ENERGÍA', backOut(tNad, tNad + .25, t)); }; });
S(tPla - .1, CUT(5), 'ind', 'IN', (t) => { const k = ss(tApa, tApa + .3, t); PWIN.forEach((m, i) => m.material.color.set(t > tApa + i * .04 ? '#1a1e2a' : '#ffe08a')); PLIGHT.intensity = 30 * (1 - k);
  E.cam(v3(58, 2.2, 9), v3(60, 4, -2), 40); lens = { focus: 11, blur: 2 }; fx = (t) => { F.gauge(W / 2, 700, 150, lerp(.35, 0, k), 'ENERGÍA', 1); E.flash(k * .55 * (1 - k) * 2, '0,0,0'); TK.stamp('APAGADAS', W / 2, 420, 100, tApa + .1, t, -.08); }; });
// 5 — "Las ciudades quedan a oscuras."
const tOsc = T(5, 'oscuras');
S(CUT(5), tOsc - .05, 'lit', 'CLG', (t) => { E.cam(v3(-30, 12, 3), v3(20, 9, -5), 46); lens = { focus: 40, blur: 1 }; });
S(tOsc - .05, CUT(6), 'dark', 'CKG', (t) => { CKG.children.forEach(() => {}); DOG1.visible = DOG2.visible = false; E.cam(v3(-30, 12, 3), v3(20, 9, -5), 46); lens = { focus: 40, blur: 1 }; fx = (t) => { E.flash(.8 * (1 - ss(tOsc - .05, tOsc + .25, t)), '0,0,0'); F.pill('A OSCURAS', W / 2, 400, 96, '#1e2a5a', tOsc, t); }; });
// 6 — "Los animales empiezan a recuperar las calles." dogs, pigeons and a giraffe on the avenue
const tAni = T(6, 'animales'), tRec = T(6, 'recuperar');
S(CUT(6), tRec - .1, 'quiet', 'CDG', (t) => { placeCars(6, 4); DOGd1.visible = DOGd2.visible = true; const k = t - CUT(6); DOGd1.position.set(-2 + k * 1.6, 0, 3.6); DOGd1.rotation.y = Math.PI / 2; DOGd1.userData.anim(t * 1.6);
  DOGd2.position.set(-3.4 + k * 1.6, 0, 2.4); DOGd2.rotation.y = Math.PI / 2; DOGd2.userData.anim(t * 1.6 + .3); PIG.forEach((p, i) => { p.visible = true; p.position.set(1.3 + i * .7, .25 + Math.abs(Math.sin(t * 3 + i)) * .1, 4.9 + (i % 2) * .4); p.userData.redraw(Math.sin(t * 9 + i) * .5 + .5); });
  E.cam(v3(1.6, 1.0, 6.6), v3(-.2, .5, 2.8), 42); lens = { focus: 4.2, blur: 4 }; fx = (t) => F.pill('ANIMALES', W / 2, 400, 96, '#3fb39b', tAni, t); });
S(tRec - .1, CUT(7), 'quiet', 'CDG', (t) => { placeCars(6, 4); GIR.visible = true; const k = t - tRec; GIR.position.set(-3 + k * 1.4, 0, 0); GIR.userData.redraw(t, 0);
  E.cam(v3(2.6, 1.3, 5.8), v3(0, 1.4, 0), 48); lens = { focus: 6.3, blur: 2 }; fx = (t) => TK.stamp('¡LAS CALLES!', W / 2, 420, 100, T(6, 'calles'), t, -.08); });
// 7 — "Con los años, las plantas rompen el asfalto y la selva se traga los edificios."
const tAno = T(7, 'años'), tRom = T(7, 'rompen'), tSel = T(7, 'selva'), tTra = T(7, 'traga'), tEnd7 = CUT(8);
const g7 = (t) => ss(CUT(7), tEnd7, t);
S(CUT(7), tSel - .1, 'jungle', 'CJG', (t) => { grow(g7(t) * .7); E.cam(v3(2.2, .8, 3.6), v3(.4, .6, -1.2), 46); lens = { focus: 5, blur: 4 };
  fx = (t) => { F.pill('AÑOS DESPUÉS', W / 2, 400, 80, '#3a9a3a', tAno - .1, t); TK.stamp('¡CRACK!', W / 2 + 150, 560, 90, tRom + .2, t, .1, '#5a3418'); }; });
S(tSel - .1, CUT(8), 'jungle', 'CJG', (t) => { grow(.45 + g7(t) * .55); E.cam(v3(-12, 4, 15), v3(4, 15, -12), 46); lens = { focus: 26, blur: 1 }; fx = (t) => F.pill('LA SELVA', W / 2, 400, 96, '#3a9a3a', tSel, t); });
// 8 — "Y siglos después, lo que más dura de nosotros…"
S(CUT(8), CUT(9), 'jungle', 'CJG', (t) => { grow(1); E.cam(v3(-6, 12, 17), v3(2, 6, -4), 44); lens = { focus: 22, blur: 1 }; fx = (t) => F.pill('SIGLOS DESPUÉS', W / 2, 400, 80, '#7a5a3a', T(8, 'siglos'), t); });
// 9 — "es la basura plástica."
S(CUT(9), CUT(10), 'jungle', 'CJG', (t) => { grow(1); E.cam(v3(-.6, .75, 4.9), v3(-.2, .15, 2.8), 42); lens = { focus: 2.2, blur: 7 };
  fx = (t) => { F.pill('BASURA PLÁSTICA', W / 2, 400, 84, '#2a6ad8', T(9, 'basura'), t); TK.stamp('SIGUE AQUÍ', W / 2, 560, 90, T(9, 'plástica') + .2, t, -.08); }; });
// 10 — "La Tierra no nos necesita…"
S(CUT(10), CUT(11), 'space', 'SPc', (t) => { EARTH.G.rotation.y = t * .25; EARTH.lights(0); E.cam(v3(0, 2, 22), v3(0, 0, 0), 40); lens = {}; fx = (t) => F.pill('LA TIERRA', W / 2, 400, 96, '#3a9a3a', T(10, 'tierra'), t); });
// 11 — "pero nosotros sí la necesitamos a ella." a girl waters a sapling
const tNec = T(11, 'necesitamos');
S(CUT(11), END - 3.1, 'park', 'PK', (t) => { GIRL.set(-.1, 0, 0); GIRL.draw({ face: 'blissful', facing: 1, look: [.5, -.4], t, armL: [70, -20], extra: can });
  E.cam(v3(.6, .9, 3.4), v3(.15, .6, 0), 38); lens = { focus: 3.3, blur: 7 };
  fx = (t) => { const [x, y] = scr(.62, .62, 0); ctx.save(); ctx.fillStyle = '#7fd0ff'; for (let i = 0; i < 10; i++) { const q = (t * 2 + i / 10) % 1; ctx.globalAlpha = 1 - q; ctx.beginPath(); ctx.ellipse(x + Math.sin(i) * 14, y - 60 + q * 120, 7, 12, 0, 0, 7); ctx.fill(); } ctx.restore();
    F.pill('LA NECESITAMOS', W / 2, 400, 80, '#3fb39b', tNec, t); }; });
// 12–13 — "¿Qué crees que pasaría primero? Comenta."
S(END - 3.1, END, 'park', 'PK', (t) => { GIRL.set(-.1, 0, 0); GIRL.draw({ face: 'happy', facing: 1, t, armL: [150, 20] });
  E.cam(v3(.2, 1.4, 5.6), v3(.1, .6, 0), 40); lens = { focus: 5.6, blur: 5 };
  fx = (t) => { const t0 = SEG(12); F.pill('¿AUTOS?', W / 2 - 230, 400, 64, '#e8453c', t0 + .1, t, '#fff', -.06); F.pill('¿LUZ?', W / 2 + 10, 520, 64, '#1e2a5a', t0 + .3, t, '#ffd23f', .04); F.pill('¿SELVA?', W / 2 + 240, 400, 64, '#3a9a3a', t0 + .5, t, '#fff', .06);
    H.commentCTA('¡COMENTA!', T(13, 'comenta'), t, 660); TK.blackout(ss(END - .35, END, t)); }; }, { hard: true });

E.run({
  duration: END, sets: { CDG, CLG, CKG, CJG, IN, SPc, PK }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 40); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.3); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: true }, xfade: 3 / 30,
});
