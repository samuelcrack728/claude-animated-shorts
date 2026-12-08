// ¿QUÉ PASARÍA SI CADA VEZ QUE BOSTEZAS, TODOS A TU ALREDEDOR SE DURMIERAN? — guion del usuario (canal curiosidades),
// cartoon 3D, grado cine, 60 fps, voz narrador Jorge, ~45 s. Formato "Día 1, Día 2…": clase, cine, casa, hospital,
// el carro (frenazo y negro) y el giro: todo era un sueño… y la profesora bosteza.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.3, contrast: .35, split: .6, grain: .035, ca: 1.5 });
const { T, CUT, SEG, END, WD } = await K.timing('bostezo');

// ---------- PLAZA (hook) ----------
const CT = TK.city({ seed: 9 }); const PL = CT.G;
// ---------- CLASSROOM ----------
const CR = TK.room({ wall: '#9ad0a8', wall2: '#8ac49a', floor: '#c8a070', lampI: 9 }); const CL = CR.G; CR.bed.visible = false; CR.desk.visible = false; CR.win.position.x = 3.2;
const bboard = TK.board(640, 300, 4.2, (g, w, h) => { g.fillStyle = '#2a4a3a'; g.fillRect(0, 0, w, h); g.lineWidth = 18; g.strokeStyle = '#8a5a34'; g.strokeRect(9, 9, w - 18, h - 18);
  TK.text(g, 'EXAMEN', w / 2, 90, 86, '#f4f4e8'); g.strokeStyle = '#f4f4e8'; g.lineWidth = 5; g.font = '700 44px CapFont'; g.fillStyle = '#f4f4e8'; g.textAlign = 'left'; g.fillText('1) 2x + 5 = 17', 70, 180); g.fillText('2) ¿Capital de Perú?', 70, 245); });
bboard.position.set(-.6, 2.6, -2.88); CL.add(bboard);
const desks = [];
for (const z of [-.2, 1.2, 2.6]) for (const x of [-2.4, -.8, .8, 2.4]) { const d = new THREE.Group(); d.position.set(x, 0, z); CL.add(d); desks.push(d);
  const top = L.rbox(1.1, .08, .62, .03, '#d8a870', 'wood'); top.position.y = .78; d.add(top);
  for (const sx of [-1, 1]) { const lg = L.pbox(.06, .78, .06, '#4a4a55', 'metal'); lg.position.set(sx * .45, .39, 0); d.add(lg); }
  const paper = L.pbox(.34, .01, .44, '#ffffff', 'grain'); paper.position.set(.1, .83, 0); paper.rotation.y = .2; d.add(paper); }
const tdesk = L.rbox(1.8, .9, .8, .05, '#8a5634', 'wood'); tdesk.position.set(2.2, .45, -2.1); CL.add(tdesk);
// ---------- CINEMA ----------
const CI = new THREE.Group();
{ const fl = L.pbox(14, .2, 14, '#3a1a22', 'grain', { scale: .5 }); fl.position.set(0, -.1, 2); CI.add(fl);
  const bw = L.pbox(14, 7, .2, '#1a1018', 'plaster'); bw.position.set(0, 3.5, -4); CI.add(bw);
  for (const s of [-1, 1]) { const sw = L.pbox(.2, 7, 14, '#4a1820', 'plaster'); sw.position.set(s * 6, 3.5, 2); CI.add(sw);
    for (let z = -2; z < 8; z += 2.5) { const sc = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffb060', toneMapped: false })); sc.position.set(s * 5.85, 3.2, z); CI.add(sc); } }
  for (const z of [0, 1.5, 3, 4.5]) for (let x = -4.2; x <= 4.2; x += .85) { const s = new THREE.Group(); s.position.set(x, z * .12, z); CI.add(s);
    const b = L.rbox(.74, .2, .6, .08, '#c8262c', 'grain'); b.position.y = .5; s.add(b); const bk = L.rbox(.74, .8, .14, .08, '#c8262c', 'grain'); bk.position.set(0, .95, .3); s.add(bk); }
  for (const z of [0, 1.5, 3, 4.5]) { const st = L.pbox(10, z * .12 + .01, 1.5, '#3a1a22', 'grain'); st.position.set(0, (z * .12) / 2, z); CI.add(st); } }
const movie = TK.board(640, 280, 8.4, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); }, { glow: true }); movie.position.set(0, 3.9, -3.85); CI.add(movie);
const drawMovie = (t, fin) => { const { g, t: tx } = movie.userData; const w = 640, h = 280; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff9a50'); gr.addColorStop(1, '#ffe0a0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (fin) { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); TK.text(g, 'FIN', w / 2, h / 2, 120, '#ffffff'); tx.needsUpdate = true; return; }
  g.fillStyle = '#6a3a5a'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 20) g.lineTo(x, h - 70 - 40 * Math.sin(x * .02 + 1)); g.lineTo(w, h); g.fill();
  const hx = 200 + ((t * 120) % 300); g.fillStyle = '#1a1416'; g.beginPath(); g.arc(hx, h - 130, 20, 0, 7); g.fill(); g.fillRect(hx - 10, h - 110, 20, 40); g.beginPath(); g.arc(w - 150, 70, 34, 0, 7); g.fillStyle = '#fff6c0'; g.fill(); tx.needsUpdate = true; };
const screenLt = new THREE.PointLight('#ffc080', 14, 16, 1.2); screenLt.position.set(0, 3.5, -1.5); CI.add(screenLt);
// ---------- HOME ----------
const HR = TK.room({ wall: '#ffb36a', wall2: '#ffa458', floor: '#9a6a44', lampI: 3 }); const HO = HR.G; HR.bed.visible = false; HR.desk.visible = false;
{ const { g, t } = HR.sky.userData; g.fillStyle = '#0a1030'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff4d8'; g.beginPath(); g.arc(80, 70, 24, 0, 7); g.fill(); t.needsUpdate = true; }
const sofa = new THREE.Group(); sofa.position.set(.4, 0, -1.9); HO.add(sofa);
{ const s = L.rbox(3.0, .55, 1.1, .2, '#3f7fd8', 'grain'); s.position.y = .45; sofa.add(s); const b = L.rbox(3.0, 1.0, .35, .15, '#3f7fd8', 'grain'); b.position.set(0, 1.0, -.45); sofa.add(b); for (const x of [-1.5, 1.5]) { const a = L.rbox(.3, .8, 1.1, .12, '#3570c8', 'grain'); a.position.set(x, .6, 0); sofa.add(a); } }
const tv = L.rbox(1.6, .95, .1, .04, '#1a1a22', 'metal'); tv.position.set(-3, 1.6, -2.8); HO.add(tv);
const homeLt = new THREE.PointLight('#ffd8a0', 12, 12, 1.3); homeLt.position.set(0, 3.6, 1.5); HO.add(homeLt);
// ---------- HOSPITAL ----------
const PR = TK.room({ wall: '#e8f4f4', wall2: '#d8ecec', floor: '#b8d0d4', lampI: 10, bedFrame: '#c8ccd4', blanket: '#8ac8e8' }); const HS = PR.G; PR.desk.visible = false; PR.bed.visible = false;
const beds = [];
for (const x of [-2.6, 0, 2.6]) { const b = PR.bed.clone(); b.visible = true; b.position.set(x, 0, -1.2); b.scale.set(.9, 1, .9); HS.add(b); beds.push(b); }
{ const cross = TK.board(200, 200, .9, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8262c'; g.fillRect(70, 20, 60, 160); g.fillRect(20, 70, 160, 60); }); cross.position.set(-1.3, 3.8, -2.88); HS.add(cross); }
const mon = new THREE.Group(); mon.position.set(4.1, 0, -1.8); HS.add(mon);
{ const p = L.pbox(.08, 1.8, .08, '#9a9aa4', 'metal'); p.position.y = .9; mon.add(p); const sc = TK.board(200, 140, .7, (g, w, h) => { g.fillStyle = '#0a1a10'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3aff6a'; g.lineWidth = 6; g.beginPath(); for (let x = 0; x < w; x += 4) g.lineTo(x, 70 + ((x % 60) < 8 ? -40 : 0)); g.stroke(); }, { glow: true }); sc.position.y = 1.9; mon.add(sc); }
const motm = TK.board(300, 360, 1.1, (g, w, h) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h); g.lineWidth = 16; g.strokeStyle = '#8a5a14'; g.strokeRect(8, 8, w - 16, h - 16); TK.text(g, 'EMPLEADO', w / 2, 50, 40, '#5a3a0a'); TK.text(g, 'DEL MES', w / 2, 92, 40, '#5a3a0a');
  g.fillStyle = '#ff8a2a'; g.beginPath(); g.ellipse(w / 2, 300, 70, 60, 0, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#f7f1ea'; g.beginPath(); g.ellipse(w / 2, 190, 70, 64, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; for (const dx of [-22, 22]) { g.beginPath(); g.arc(w / 2 + dx, 185, 7, 0, 7); g.fill(); } g.lineWidth = 6; g.beginPath(); g.arc(w / 2, 205, 20, .2, Math.PI - .2); g.stroke(); });
motm.position.set(1.4, 3.3, -2.88); HS.add(motm);
// ---------- NIGHT ROAD ----------
const RD = new THREE.Group();
{ const g = L.pmesh(new THREE.PlaneGeometry(600, 300), L.paint('#2a4a2a', 'grass', { scale: .4 }), false); g.rotation.x = -Math.PI / 2; RD.add(g);
  const road = L.pmesh(new THREE.PlaneGeometry(600, 8), L.paint('#26282f', 'gravel', { scale: .5, rough: .4 }), false); road.rotation.x = -Math.PI / 2; road.position.y = .02; RD.add(road);
  for (let x = -300; x < 300; x += 6) { const d = L.pbox(2.6, .02, .2, '#f4e8a0', 'grain'); d.position.set(x, .04, 0); RD.add(d); }
  for (let x = -300; x < 300; x += 18) { const l = new THREE.Group(); const p = L.pmesh(new THREE.CylinderGeometry(.07, .09, 4.6, 8), L.paint('#2f3540', 'metal')); p.position.y = 2.3; l.add(p);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.24, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffd890', toneMapped: false })); bulb.position.y = 4.6; l.add(bulb); l.position.set(x, 0, -5.4); RD.add(l); }
  for (let x = -300; x < 300; x += 13) { const t = TK.tree(1.4, Math.abs(x) % 7 + 1); t.position.set(x + 5, 0, -9 - (Math.abs(x) % 3)); RD.add(t); } }
const car = X.makeCar('#e8453c'); car.rotation.y = Math.PI / 2; RD.add(car);
const carLt = new THREE.SpotLight('#fff2c0', 60, 30, .5, .5, 1.2); RD.add(carLt); RD.add(carLt.target);
const roadLt = new THREE.PointLight('#ffc878', 30, 40, 1.2); RD.add(roadLt);

// ---------- cast ----------
const yo = new Toon({ shirt: '#7a3ad8', pants: '#2a3a6a', pattern: 'stripes', patternColor: '#c8a8ff', hair: { color: '#2a1a12', style: 'spiky' }, h: 1.65, seed: 3 });
const profe = new Toon({ shirt: '#3fb39b', pants: '#2a3a4a', collar: true, glasses: true, hair: { color: '#5a3a1a', style: 'bun' }, h: 1.72, seed: 11 });
const herm = new Toon({ shirt: '#ffd23f', pants: '#3a6ad8', pattern: 'stripes', patternColor: '#ffffff', hair: { color: '#3a2214', style: 'bowl' }, build: 'kid', seed: 15 });
const mama = new Toon({ shirt: '#f0a0c0', pants: '#c86a90', hair: { color: '#6a3a1e', style: 'bun' }, h: 1.72, seed: 13 });
const pas = Array.from({ length: 12 }, (_, i) => new Toon({ shirt: ['#3fb39b', '#e8453c', '#ff8a2a', '#ffc23a', '#3a7fd8', '#e8b040', '#9ad0a8', '#c86a90', '#5a9a70', '#7a8ad8', '#ff5a7a', '#8a6a4a'][i], pants: '#2a2f3a', hat: [null, 'cap', null, 'beanie', null, null, null, null, 'cap', null, null, null][i], hatColor: '#1a2440', hair: { color: ['#2a1a12', '#6a3a1e', '#1a1410', '#8a5a2a'][i % 4], style: ['side', 'bowl', 'bun', 'spiky'][i % 4] }, h: 1.5 + (i % 3) * .06, seed: 60 + i }));
const cast = [yo, profe, herm, mama, ...pas];
const reset = (c) => { c.sprite.material.rotation = 0; c.sprite.center.set(.5, .025); c.shadow.visible = true; };
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); reset(c); });
const fall = (c, k, dir = 1) => { c.shadow.visible = k < .5; return dir * easeIn(0, 1, k) * 86; };
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
const hd = Q.headTop;
// a yawn: face + mouth open curve; returns {face, mouthOpen, arms} pieces to merge into a pose
const yawn = (t, t0, dur = 1.0) => { const k = ss(t0 - .25, t0 + .1, t) * (1 - ss(t0 + dur - .2, t0 + dur, t)); return k > .05 ? { face: 'yawn', mouthOpen: k, armL: [lerp(10, 165, k), lerp(10, 40, k)], armR: [lerp(-10, -165, k), lerp(-10, -40, k)], lean: -6 * k } : null; };
const mouth = (c) => { const [x, y] = hd(c, -.42); return [x + 10, y]; };

const ENV = {
  day: { skyTop: '#3a8ae8', skyBot: '#d8eeff', fog: ['#d8eeff', 60, 260], hemiSky: '#d0e6ff', hemiGround: '#7a6a50', hemiI: 1.2, sunI: 2.4, sunDir: [-.5, 1, .7], exposure: 1.12, tint: '#ffffff' },
  indoor: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff0dc', hemiGround: '#6a5040', hemiI: 1.15, sunI: 1.4, sunColor: '#fff2dd', sunDir: [.4, .9, .9], exposure: 1.15, tint: '#fff8f0' },
  cine: { skyTop: '#050308', skyBot: '#0a0610', fog: ['#0a0610', 10, 30], hemiSky: '#8a6a9a', hemiGround: '#1a0a10', hemiI: .45, sunI: .3, sunColor: '#ffc080', sunDir: [0, .5, -1], exposure: 1.1, tint: '#ffd8b8' },
  eve: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffc890', hemiGround: '#3a2a20', hemiI: .85, sunI: .8, sunColor: '#ffb070', sunDir: [.4, .9, .9], exposure: 1.12, tint: '#ffe8d0' },
  night: { skyTop: '#070d2e', skyBot: '#1e2c60', fog: ['#141e44', 30, 140], stars: true, hemiSky: '#7a8ad8', hemiGround: '#20202e', hemiI: .9, sunI: 1.0, sunColor: '#a8b8ff', sunDir: [-.5, .9, .7], exposure: 1.2, tint: '#d4dcff' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};

// ===================== SHOTS =====================
// 0-1 — hook: you in a busy plaza, the yawn, a lilac shockwave, and every passer-by drops like a domino
const C2 = CUT(2), tArm = T(0, 'arma?'), tBos = T(1, 'bostezas,'), tDor = T(1, 'dormidos.');
const plazaPos = [[-1.5, -4.2], [1.5, -4.4], [-.9, -6.4], [1.1, -6.6], [-2.4, -6], [2.5, -5.6]];
S(0, C2, 'PL', 'day', (t, lt) => {
  only(PL, yo, ...pas.slice(0, 6)); const y0 = yawn(t, tBos, 1.1);
  yo.set(0, .25, -5); yo.draw(Object.assign({ face: t > tDor ? 'cheeky' : t < tArm + .2 ? 'smile' : 'neutral', facing: 1, look: [0, 0], armL: [15, 10], armR: [-15, -10], blink: bl(t, 1), t }, y0 || {}));
  plazaPos.forEach(([x, z], i) => { const p = pas[i]; const ta = tBos + .25 + Math.hypot(x, z + 5) * .12; const k = clamp((t - ta) / .5);
    p.set(x, .25, z); const rr = fall(p, k, x < 0 ? -1 : 1); p.draw(Object.assign({ rot: rr }, k > 0 ? { face: k > .4 ? 'sleep' : 'shock' } : E.walkPose(t + i * .4, 1, .6), { face: k > .4 ? 'sleep' : k > 0 ? 'shock' : 'neutral', facing: x < 0 ? 1 : -1, t })); });
  const k = easeOut(0, C2, lt); E.cam(v3(lerp(.4, .2, k), lerp(1.6, 2.6, k), lerp(-1.4, 1.4, k)), v3(0, lerp(1.3, 1.0, k), -5.4), 46, lerp(-3, 0, k) + shake(t, tBos + .1, .2, .4)); lens = { focus: 5, blur: 6 };
  fx = (t) => { TK.title(t, ['¿Y SI TU', 'BOSTEZO FUERA', 'UN ARMA?'], SEG(1) - .05, ['#ffffff', '#ffffff', '#c8a8ff'], 250, 108);
    const [mx, my] = mouth(yo); Q.yawnWave(mx, my, t, tBos + .05); if (t > tDor) X.zzz(W / 2 - 260, 760, t, 1, 1.2); E.vignette(.4); };
}, { hard: true });
// 2-3 — "Día uno. Bostezas en clase, y se duermen treinta alumnos y la profesora."
const C4 = CUT(4), tBc = T(3, 'bostezas'), tTre = T(3, 'treinta'), tPro = T(3, 'profesora.');
const seatOf = (i) => { const d = desks[i]; return [d.position.x, d.position.z - .35]; };
const classroom = (t, sleepAt, o = {}) => { pas.forEach((p, i) => { if (i === 9) return; const [x, z] = seatOf(i); const k = clamp((t - sleepAt - (i % 4) * .06 - Math.floor(i / 4) * .1) / .35);
  p.set(x, 0, z); p.draw({ face: k > .5 ? 'sleep' : (o.face ?? ['neutral', 'bored', 'think', 'smile'][i % 4]), facing: x < 0 ? 1 : -1, lean: 48 * easeIn(0, 1, k), armL: [lerp(20, 60, k), 40], armR: [-20, -40], blink: bl(t, i), t }); }); };
S(C2, C4, 'CL', 'indoor', (t, lt) => {
  only(CL, yo, profe, ...pas.slice(0, 9), pas[10], pas[11]); const y0 = yawn(t, tBc + .1, 1.0);
  classroom(t, tBc + .4); const [hx, hz] = seatOf(9); yo.set(hx, 0, hz); yo.draw(Object.assign({ face: t > tPro ? 'cheeky' : 'bored', facing: 1, look: [.3, 0], armL: [30, 40], armR: [-30, -40], t }, y0 || {}));
  const pk = clamp((t - tPro) / .5); profe.set(2.2, 0, -2.6); const rr = fall(profe, pk, 1); profe.draw({ rot: rr,  face: pk > .3 ? 'sleep' : 'stern', facing: -1, look: [-.6, 0], armL: [20, 10], armR: [-120, -20], t });
  const k = easeOut(0, C4 - C2, lt); E.cam(v3(lerp(.6, .2, k), lerp(2.6, 2.9, k), lerp(7.4, 8.0, k)), v3(0, .95, .6), 50, 0); lens = { focus: 6.6, blur: 4 };
  fx = (t) => { Q.dayCard(1, C2 + .05, t); const [mx, my] = mouth(yo); Q.yawnWave(mx, my, t, tBc + .15, { r: 1700 }); if (t > tTre - .05) F.pill('30 ALUMNOS + LA PROFE', W / 2, 520, 62, '#7a3ad8', tTre - .05, t);
    if (t > tPro + .3) X.zzz(W / 2 + 200, 640, t, 1, 1.3); E.vignette(.35); };
}, { hard: true });
// 4 — "Nadie hace el examen." close on an untouched exam, a snoring head on it
const C5 = CUT(5), tExa = T(4, 'examen.');
S(C4, C5, 'CL', 'indoor', (t, lt) => {
  only(CL, ...pas.slice(0, 9), pas[10], pas[11]); classroom(t, -1);
  E.cam(v3(lerp(-.6, -.8, lt), lerp(2.0, 1.9, lt), lerp(4.4, 4.0, lt)), v3(-.8, .95, .9), 44, -3); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { if (t > tExa - .05) TK.stamp('0 / 30', W / 2, 360, 140, tExa - .05, t, -.1, '#e8453c'); X.zzz(W / 2 + 120, 700, t, 1, 1.4); E.vignette(.45); };
}, { hard: true });
// 5 — "Te vuelves una leyenda." you standing on your desk among the sleepers, sparkles, a crown
const C6 = CUT(6), tLey = T(5, 'leyenda.');
S(C5, C6, 'CL', 'indoor', (t, lt) => {
  only(CL, yo, ...pas.slice(0, 9), pas[10], pas[11]); classroom(t, -1); const [hx, hz] = seatOf(9);
  yo.set(hx, .82, hz + .35, 0); yo.draw({ face: 'blissful', facing: 1, armL: [160, 10], armR: [-160, -10], sticker: 'sparkle', stickerK: 1.3, t });
  const k = easeOut(0, C6 - C5, lt); E.cam(v3(lerp(hx + .6, hx + .3, k), lerp(1.4, 1.2, k), hz + lerp(4.2, 3.6, k)), v3(hx, 1.9, hz), 50, 3); lens = { focus: 3.8, blur: 8 };
  fx = (t) => { X.rays(t, ss(C5, C5 + .4, t), W / 2, 200, '255,214,150'); if (t > tLey - .05) TK.stamp('¡LEYENDA!', W / 2, 340, 130, tLey - .05, t, -.08, '#ffd23f'); E.vignette(.35); };
}, { hard: true });
// 6-7 — "Día dos. Bostezas en el cine." the dark theatre, faces lit by the screen
const C8 = CUT(8), tCin = T(7, 'cine.');
const cineRow = [[-1.65, 0], [-.8, 0], [.9, 0], [1.75, 0], [-2.1, 1.5], [-1.2, 1.5], [-.35, 1.5], [.5, 1.5], [1.35, 1.5], [2.2, 1.5]];
const audience = (t, sleepAt, o = {}) => cineRow.forEach(([x, z], i) => { const p = pas[i]; const k = clamp((t - sleepAt - Math.abs(x) * .06) / .35);
  p.set(x, z * .12 + .1, z - .32); p.draw({ face: k > .5 ? 'sleep' : ['awe', 'grin', 'shock', 'smile'][i % 4], facing: x < 0 ? 1 : -1, look: [0, -.4], lean: (x < 0 ? -1 : 1) * 0 + 20 * k, armL: [20, 30], armR: [-20, -30], blink: bl(t, i), t }); });
S(C6, C8, 'CI', 'cine', (t, lt) => {
  only(CI, yo, ...pas.slice(0, 10)); drawMovie(t, false); const y0 = yawn(t, tCin - .1, .9);
  audience(t, 99); yo.set(.05, .1, -.32); yo.draw(Object.assign({ face: 'awe', facing: 1, look: [0, -.4], armL: [20, 30], armR: [-20, -30], t }, y0 || {}));
  const k = easeOut(0, C8 - C6, lt); E.cam(v3(lerp(.3, .1, k), lerp(1.9, 1.75, k), lerp(-2.6, -2.0, k)), v3(0, 1.15, 1.2), 48, 0); lens = { focus: 2.6, blur: 7 };
  fx = (t) => { Q.dayCard(2, C6 + .05, t, { bg: '#c8262c' }); const [mx, my] = mouth(yo); Q.yawnWave(mx, my, t, tCin); E.vignette(.5); };
}, { hard: true });
// 8 — "Se duerme toda la sala…" from behind: the whole audience slumps in silhouette against the movie
const C9 = CUT(9), tSal = T(8, 'sala…');
S(C8, C9, 'CI', 'cine', (t, lt) => {
  only(CI, yo, ...pas.slice(0, 10)); drawMovie(t, false); audience(t, C8);
  yo.set(.05, .1, -.32); yo.draw({ back: true, face: 'neutral', facing: 1, armL: [20, 30], armR: [-20, -30], t });
  const k = easeOut(0, C9 - C8, lt); E.cam(v3(0, lerp(2.3, 2.5, k), lerp(5.6, 6.2, k)), v3(0, 1.9, -2), 46, 0); lens = { focus: 5, blur: 3 };
  fx = (t) => { X.zzz(W / 2 - 300, 760, t, ss(C8 + .2, C8 + .6, t), 1); X.zzz(W / 2 + 260, 820, t + .5, ss(C8 + .4, C8 + .8, t), 1); if (t > tSal - .05) F.pill('TODA LA SALA', W / 2, 330, 72, '#3a3a5a', tSal - .05, t); E.vignette(.45); };
});
// 9 — "…y tú también te pierdes el final." your head nods… the screen says FIN
const C10 = CUT(10), tFin = T(9, 'final.');
S(C9, C10, 'CI', 'cine', (t, lt) => {
  only(CI, yo, pas[2], pas[3]); drawMovie(t, t > tFin - .1); audience(t, -1); const k = clamp((t - C9 - .2) / .5);
  yo.set(.05, .1, -.32); yo.draw({ face: k > .6 ? 'sleep' : 'bored', facing: 1, look: [0, -.4], lean: 30 * k, armL: [20, 30], armR: [-20, -30], blink: k > .2, t });
  E.cam(v3(lerp(.8, .6, lt), 1.6, lerp(-2.9, -2.5, lt)), v3(0, 1.3, -.3), 42, 3); lens = { focus: 1.7, blur: 12 };
  fx = (t) => { if (k > .6) X.zzz(W / 2 + 120, 640, t, 1, 1.2); if (t > tFin - .05) TK.stamp('FIN', W / 2, 360, 150, tFin - .05, t, -.06, '#ffffff'); E.vignette(.5); };
}, { hard: true });
// 10-11 — "Día tres. Tu hermano no deja de gritar." the living room, a tiny screaming tornado
const C12 = CUT(12), tGri = T(11, 'gritar.');
S(C10, C12, 'HO', 'eve', (t, lt) => {
  only(HO, yo, herm); herm.set(-.6, 0, -.4); herm.draw({ face: 'scream', facing: 1, mouthOpen: 1, lean: Math.sin(t * 16) * 8, armL: [150 + Math.sin(t * 20) * 25, 30], armR: [-150 - Math.sin(t * 20) * 25, -30], legL: [20 + Math.sin(t * 18) * 15, 0], legR: [-20, 0], t });
  yo.set(1.0, 0, -.6); yo.draw({ face: 'strain', facing: -1, armL: [150, 70], armR: [-150, -70], sticker: 'vein', stickerK: 1.3, t });
  const k = easeOut(0, C12 - C10, lt); E.cam(v3(lerp(.4, .2, k), 1.6, lerp(4.6, 3.8, k)), v3(.2, 1.05, -.5), 46, shake(t, C10 + .3, .15, 3)); lens = { focus: 4.2, blur: 7 };
  fx = (t) => { Q.dayCard(3, C10 + .05, t, { bg: '#ff8a2a' }); const [x, y] = hd(herm); Q.soundRings(x, y + 60, t, 1, { r: 320, col: '#ff5a5a', speed: 2.4 }); X.speech('¡AAAAAAH!', x + 30, y - 150, 80, SEG(11), t, { tail: -1 }); E.vignette(.4); };
}, { hard: true });
// 12 — "Un bostezo, y paz absoluta." yawn → he drops onto the sofa, out cold
const C13 = CUT(13), tByz = T(12, 'bostezo,'), tPaz = T(12, 'paz');
S(C12, C13, 'HO', 'eve', (t, lt) => {
  only(HO, yo, herm); const y0 = yawn(t, tByz, .9); const k = clamp((t - tByz - .3) / .4);
  herm.set(-.6, 0, -.4); const rr = fall(herm, k, -1); herm.draw({ rot: rr,  face: k > .3 ? 'sleep' : 'scream', facing: 1, mouthOpen: 1, armL: k > 0 ? [20, 10] : [150, 30], armR: k > 0 ? [-20, -10] : [-150, -30], t });
  yo.set(1.0, 0, -.6); yo.draw(Object.assign({ face: t > tPaz ? 'blissful' : 'neutral', facing: -1, armL: [20, 10], armR: [-20, -10], t }, y0 || {}));
  E.cam(v3(.2, 1.6, lerp(3.8, 3.6, lt)), v3(.2, 1.05, -.5), 46, 0); lens = { focus: 4, blur: 7 };
  fx = (t) => { const [mx, my] = mouth(yo); Q.yawnWave(mx, my, t, tByz + .05); if (t > tPaz) { X.zzz(W / 2 - 230, 860, t, 1, 1.2); F.pill('PAZ ABSOLUTA', W / 2, 330, 76, '#3fb39b', tPaz, t); } E.vignette(.4); };
}, { hard: true });
// 13 — "Tu mamá te ofrece dinero por cada noche." mom with a fan of bills, money raining
const C14 = CUT(14), tDin = T(13, 'dinero'), tNoc = T(13, 'noche.');
S(C13, C14, 'HO', 'eve', (t, lt) => {
  only(HO, yo, mama); mama.set(-.6, 0, -.5); mama.draw({ face: 'happy', facing: 1, look: [.8, 0], armL: [100, 20], armR: [-30, -10], talk: talk(t, SEG(13), tNoc + .3), extra: (g, J) => { if (t > tDin - .2) { const [x, y] = J.arms[1][2]; for (let i = 0; i < 4; i++) K.drawBill(g, x + 10, y - 20 - i * 6, .9, -.5 + i * .25); } }, t });
  yo.set(1.0, 0, -.6); yo.draw({ face: t > tDin ? 'love' : 'smile', facing: -1, look: [-.8, 0], armL: [20, 10], armR: [-20, -10], t });
  const k = easeOut(0, C14 - C13, lt); E.cam(v3(lerp(.2, 0, k), 1.6, lerp(3.6, 3.1, k)), v3(.2, 1.15, -.5), 44, 0); lens = { focus: 3.6, blur: 8 };
  fx = (t) => { K.moneyRain(t, tDin, ss(tDin, tDin + .3, t), 26); if (t > tNoc - .05) F.pill('$ POR NOCHE', W / 2, 330, 80, '#2a9a3a', tNoc - .05, t); E.vignette(.35); };
}, { hard: true });
// 14-15 — "Día cuatro. Te contratan en un hospital para dormir a los pacientes nerviosos."
const C16 = CUT(16), tHos = T(15, 'hospital'), tNer = T(15, 'nerviosos.');
const patients = [pas[0], pas[4], pas[7]];
const drawPatients = (t, sleepAt) => patients.forEach((p, i) => { const k = clamp((t - sleepAt - i * .12) / .35); X.lie(p, true, Math.PI / 2); p.set(beds[i].position.x, 1.0, -1.3);
  p.draw({ rot: -90, face: k > .5 ? 'sleep' : ['terror', 'worried', 'scared'][i], facing: 1, armL: k > .5 ? [10, 0] : [40 + Math.sin(t * 20 + i) * 20, 20], armR: [-10, 0], sticker: k > .5 ? null : 'shiver', stickerK: 1, t }); });
S(C14, C16, 'HS', 'indoor', (t, lt) => {
  only(HS, yo, ...patients); const y0 = yawn(t, tNer + .05, .9); drawPatients(t, tNer + .35);
  yo.set(.4, 0, .9); yo.draw(Object.assign({ face: 'determined', facing: -1, look: [-.4, 0], armL: [20, 10], armR: [-20, -10], extraBody: (g, b) => { g.save(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(b.cx - b.Ta * 1.05, b.tTop + 30); g.lineTo(b.cx - b.Ta * .2, b.tTop); g.lineTo(b.cx - b.Ta * .2, b.tBot + 40); g.lineTo(b.cx - b.Ta * 1.1, b.tBot + 40); g.closePath(); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(b.cx + b.Ta * 1.1, b.tTop + 30); g.lineTo(b.cx + b.Ta * .3, b.tTop); g.lineTo(b.cx + b.Ta * .3, b.tBot + 40); g.lineTo(b.cx + b.Ta * 1.15, b.tBot + 40); g.closePath(); g.fill(); g.stroke(); g.restore(); }, t }, y0 || {}));
  const k = easeOut(0, C16 - C14, lt); E.cam(v3(lerp(-1.2, -1.0, k), lerp(3.2, 3.0, k), lerp(6.0, 5.2, k)), v3(0, .9, -.8), 48, 0); lens = { focus: 5.4, blur: 5 };
  fx = (t) => { Q.dayCard(4, C14 + .05, t, { bg: '#3a7fd8' }); if (t > tHos - .05) F.pill('HOSPITAL', W / 2, 520, 66, '#e8262c', tHos - .05, t); const [mx, my] = mouth(yo); Q.yawnWave(mx, my, t, tNer + .1); E.vignette(.35); };
}, { hard: true });
// 16 — "Eres el empleado del mes." the gold frame on the wall, your proud grin beside it
const C17 = CUT(17), tMes = T(16, 'mes.');
S(C16, C17, 'HS', 'indoor', (t, lt) => {
  only(HS, yo, ...patients); drawPatients(t, -1);
  yo.set(.6, 0, -2.3); yo.draw({ face: 'blissful', facing: -1, look: [-.5, 0], armL: [20, 10], armR: [-150, -20], sticker: 'sparkle', stickerK: 1.2, t });
  E.cam(v3(lerp(1.2, 1.0, lt), 2.0, lerp(2.2, 1.8, lt)), v3(1.0, 2.0, -2.6), 46, 2); lens = { focus: 4, blur: 6 };
  fx = (t) => { X.rays(t, ss(C16, C16 + .4, t), W / 2, 300, '255,214,120'); if (t > tMes - .1) TK.stamp('EMPLEADO DEL MES', W / 2, 900, 80, tMes - .1, t, -.06, '#e8a020'); E.vignette(.35); };
}, { hard: true });
// 17-18 — "Día cinco. Error grave: bostezas en el carro…" night road, the red car, you at the wheel, the yawn
const C19 = CUT(19), tErr = T(18, 'error'), tBca = T(18, 'bostezas');
const carX = (t) => -40 + (t - C17) * 14;
const drive = (t, swerve = 0) => { const x = carX(t); car.position.set(x, 0, -1.6 + swerve * 1.6); car.rotation.y = Math.PI / 2 - swerve * .5; carLt.position.set(x + 2, 1, car.position.z); carLt.target.position.set(x + 20, 0, car.position.z + swerve * 6); roadLt.position.set(x + 3, 5, 4); };
S(C17, C19, 'RD', 'night', (t, lt) => {
  only(RD, yo); drive(t); const x = carX(t); const y0 = yawn(t, tBca, 1.0);
  yo.set(x + .15, -.15, -1.95); yo.draw(Object.assign({ face: t > tErr ? 'bored' : 'neutral', facing: 1, look: [.6, 0], armL: [70, 40], armR: [60, 40], t }, y0 || {}));
  const k = easeOut(0, C19 - C17, lt); E.cam(v3(x + lerp(4.5, 2.6, k), lerp(1.8, 1.55, k), lerp(5.6, 3.2, k)), v3(x + .2, 1.2, -1.8), 44, 0); lens = { focus: lerp(7, 5, k), blur: 6 };
  fx = (t) => { Q.dayCard(5, C17 + .05, t, { bg: '#e8262c' }); if (t > tErr - .05) TK.stamp('ERROR GRAVE', W / 2, 520, 100, tErr - .05, t, -.08, '#e8262c'); const [mx, my] = mouth(yo); Q.yawnWave(mx, my, t, tBca + .05, { r: 900 }); E.vignette(.45); };
}, { hard: true });
// 19 — "…y el chofer eras tú." your head drops, the car drifts across the line, screech, white glare, BLACK
const C20 = CUT(20), tCho = T(19, 'chofer'), tTu = T(19, 'tú.');
S(C19, C20, 'RD', 'night', (t, lt) => {
  only(RD, yo); const sw = easeIn(C19 + .1, tTu + .3, t); drive(t, sw); const x = carX(t);
  yo.set(x + .15, -.15, car.position.z - .35); yo.draw({ face: 'sleep', facing: 1, lean: 35, armL: [60, 30], armR: [50, 30], t });
  E.cam(v3(x + 10, 1.4, -1.4), v3(x + .5, 1.1, car.position.z), 40, shake(t, tCho, .4, 1) + 6 * sw); lens = { focus: 9, blur: 5 };
  fx = (t) => { X.zzz(W / 2 + 60, 760, t, 1 - ss(tCho, tCho + .2, t), 1); if (t > tCho) { E.speedLines(t, .5, 'radial'); TK.stamp('¡ÑIIIIIC!', W / 2, 420, 110, tCho, t, -.1, '#ffffff'); }
    E.flash(ss(tTu - .1, tTu + .15, t) * .9); TK.blackout(ss(tTu + .15, tTu + .25, t)); };
}, { hard: true });
// 20 — "Despiertas." black… then the classroom snaps back: you jerk up from your desk
const C21 = CUT(21), tDes = T(20, 'despiertas.');
S(C20, C21, 'CL', 'indoor', (t, lt) => {
  only(CL, yo, ...pas.slice(0, 9), pas[10], pas[11]); classroom(t, 99, { face: 'neutral' }); const [hx, hz] = seatOf(9); const up = easeOut(tDes, tDes + .3, t);
  yo.set(hx, 0, hz); yo.draw({ face: up > .3 ? 'terror' : 'sleep', facing: 1, lean: lerp(48, -6, up), armL: [lerp(60, 150, up), 30], armR: [-lerp(40, 150, up), -30], sticker: up > .3 ? 'exclaim' : null, stickerK: backOut(tDes + .1, tDes + .3, t), t });
  E.cam(v3(hx + .9, 1.4, hz + 2.0), v3(hx, 1.2, hz), 42, shake(t, tDes, .3, .4)); lens = { focus: 2.2, blur: 11 };
  fx = (t) => { TK.blackout(1 - ss(tDes - .15, tDes + .1, t)); E.vignette(.4); };
}, { hard: true });
// 21 — "Estás en clase." wide: everyone awake, staring at you
const C22 = CUT(22), tCla = T(21, 'clase.');
S(C21, C22, 'CL', 'indoor', (t, lt) => {
  only(CL, yo, profe, ...pas.slice(0, 9), pas[10], pas[11]); classroom(t, 99, { face: 'suspicious' }); const [hx, hz] = seatOf(9);
  yo.set(hx, 0, hz); yo.draw({ face: 'scared', facing: 1, look: [.3, -.2], armL: [20, 30], armR: [-20, -30], sticker: 'sweat', stickerK: 1.2, t });
  profe.set(2.2, 0, -2.6); profe.draw({ face: 'stern', facing: -1, look: [-.8, 0], armL: [20, 10], armR: [-20, -10], t });
  const k = easeOut(0, C22 - C21, lt); E.cam(v3(lerp(.4, .2, k), lerp(2.8, 2.6, k), lerp(8.2, 7.4, k)), v3(0, .95, .6), 50, 0); lens = { focus: 6.6, blur: 4 };
  fx = (t) => { if (t > tCla - .05) F.pill('TODO FUE UN SUEÑO', W / 2, 330, 68, '#7a3ad8', tCla - .05, t); E.vignette(.35); };
}, { hard: true });
// 22 — "La profesora te mira y te dice: «¿Otra vez dormido?»" over her shoulder… her glare
const C23 = CUT(23), tOtr = T(22, '«¿otra');
S(C22, C23, 'CL', 'indoor', (t, lt) => {
  only(CL, profe); profe.set(2.2, 0, -2.6); profe.draw({ face: 'stern', facing: -1, look: [-.8, 0], armL: [20, 10], armR: [-130, -40], talk: talk(t, tOtr, C23 - .1), t });
  E.cam(v3(lerp(.9, 1.1, lt), 1.85, lerp(.2, -.3, lt)), v3(2.2, 1.6, -2.6), 40, -2); lens = { focus: 3, blur: 11 };
  fx = (t) => { const [x, y] = hd(profe); X.speech('¿OTRA VEZ\nDORMIDO?', x - 160, y - 160, 66, tOtr - .05, t, { tail: 1 }); E.vignette(.45); };
}, { hard: true });
// 23 — "Y en ese momento… ella bosteza." her huge yawn, the wave, and the whole class (you too) goes down
const tElla = T(23, 'ella'), tBoz = T(23, 'bosteza.');
S(C23, END, 'CL', 'indoor', (t, lt) => {
  only(CL, yo, profe, ...pas.slice(0, 9), pas[10], pas[11]); const y0 = yawn(t, tBoz - .05, 1.2);
  classroom(t, tBoz + .35); const [hx, hz] = seatOf(9); const k = clamp((t - tBoz - .55) / .35);
  yo.set(hx, 0, hz); yo.draw({ face: k > .4 ? 'sleep' : 'shock', facing: 1, lean: 48 * k, armL: [20, 30], armR: [-20, -30], t });
  profe.set(2.2, 0, -2.6); profe.draw(Object.assign({ face: t > tElla - .1 ? 'bored' : 'stern', facing: -1, look: [-.8, 0], armL: [20, 10], armR: [-20, -10], t }, y0 || {}));
  const kk = easeOut(0, END - C23, lt); E.cam(v3(lerp(1.6, .4, kk), lerp(1.9, 2.8, kk), lerp(1.6, 7.6, kk)), v3(lerp(2.0, 0, kk), lerp(1.5, .95, kk), lerp(-2.4, .4, kk)), 48, 0); lens = { focus: lerp(4, 6.6, kk), blur: 5 };
  fx = (t) => { const [mx, my] = mouth(profe); Q.yawnWave(mx, my, t, tBoz, { r: 1900 }); if (t > tBoz + .8) X.zzz(W / 2, 700, t, 1, 1.5); TK.blackout(ss(END - .45, END, t)); E.vignette(.4); };
}, { hard: true });

E.run({
  duration: END, sets: { PL, CL, CI, HO, HS, RD }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(shot.set === 'RD' ? carX(t) : 0, 0, 0), 24); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.2, push: .05, kick: .14 }, xfade: 4 / 30,
});
