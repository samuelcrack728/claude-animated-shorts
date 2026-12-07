// EL PILOTO QUE NO DESPEGÓ — guion del usuario (canal historias con giro), cartoon 3D cinematográfico, ~33 s.
// El piloto suelta los mandos, pasajeros furiosos, «no vamos a despegar», insultos y un celular grabando, el flashback
// de la inspección, la pieza rota en el motor, el mecánico pálido y el pasajero que borra el video.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.2, contrast: .55, split: 1.4, grain: .07, ca: 2.5 });
const { T, CUT, END, WD } = await K.timing('piloto');

// =============== COCKPIT ===============
const CK = new THREE.Group();
{ const fl = L.pbox(6, .2, 6, '#2a2e38', 'grain'); fl.position.y = -.1; CK.add(fl);
  const back = L.pbox(6, 4, .2, '#3a3f4c', 'plaster'); back.position.set(0, 2, 2.6); CK.add(back);
  for (const s of [-1, 1]) { const w = L.pbox(.2, 4, 6, '#3a3f4c', 'plaster'); w.position.set(s * 2.2, 2, 0); CK.add(w); }
  const roof = L.pbox(6, .2, 6, '#2e323c', 'plaster'); roof.position.y = 3.2; CK.add(roof);
  const ws = TK.board(800, 360, 4.2, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a3a6a'); gr.addColorStop(.55, '#e8846a'); gr.addColorStop(.62, '#3a3a44'); gr.addColorStop(1, '#22242c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f4e8a0'; for (let i = 0; i < 9; i++) { const y = h * .64 + i * i * 3.2, ww = 6 + i * 6; g.fillRect(w / 2 - ww / 2, y, ww, 4 + i); } g.fillStyle = '#ffd23f'; for (let i = 0; i < 18; i++) g.fillRect(i * 46, h * .63, 6, 4);
    g.lineWidth = 26; g.strokeStyle = '#1a1c22'; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); }, { glow: true });
  ws.position.set(0, 2.15, -2.05); CK.add(ws);
  const dash = L.rbox(4.2, .9, .9, .08, '#1e2128', 'metal'); dash.position.set(0, 1.0, -1.6); dash.rotation.x = -.35; CK.add(dash);
  for (let i = 0; i < 4; i++) { const sc = TK.board(200, 160, .55, (g, w, h) => { g.fillStyle = '#081420'; g.fillRect(0, 0, w, h); g.strokeStyle = i % 2 ? '#3aff8a' : '#3ac8ff'; g.lineWidth = 6; g.beginPath(); for (let x = 0; x < w; x += 10) g.lineTo(x, h / 2 + Math.sin(x * .05 + i) * 30); g.stroke(); g.fillStyle = '#ffd23f'; g.fillRect(14, 14, 40, 10); }, { glow: true });
    sc.position.set(-1.35 + i * .9, 1.32, -1.38); sc.rotation.x = -.35; CK.add(sc); }
  const thr = L.rbox(.4, .25, .5, .04, '#2a2d34', 'metal'); thr.position.set(0, .95, -.9); CK.add(thr);
  for (const s of [-1, 1]) { const lv = L.pmesh(new THREE.CylinderGeometry(.03, .03, .35, 8), L.paint('#c8ccd4', 'metal')); lv.position.set(s * .08, 1.2, -.9); lv.rotation.x = .4; CK.add(lv); }
  for (const s of [-1, 1]) { const st = L.rbox(.8, 1.4, .3, .1, '#4a3a2a', 'leather'); st.position.set(s * .95, .9, 1.75); CK.add(st); }
  const lt = new THREE.PointLight('#8ac8ff', 6, 6, 1.4); lt.position.set(0, 1.6, -1.2); CK.add(lt); const lt2 = new THREE.PointLight('#ffd8b0', 7, 8, 1.2); lt2.position.set(0, 2.8, 1.5); CK.add(lt2); }

// =============== CABIN ===============
const CB = new THREE.Group(); CB.position.x = 40;
{ const fl = L.pbox(5, .2, 24, '#3a4a6a', 'grain'); fl.position.set(0, -.1, 1); CB.add(fl);
  const hull = L.pmesh(new THREE.CylinderGeometry(2.3, 2.3, 24, 28, 1, true).rotateX(Math.PI / 2), L.paint('#eceae4', 'plaster', { side: THREE.BackSide })); hull.position.set(0, 1.1, 1); CB.add(hull);
  const endW = L.pbox(5, 4, .2, '#d8d4cc', 'plaster'); endW.position.set(0, 1.6, -10.5); CB.add(endW);
  for (const s of [-1, 1]) { const bin = L.rbox(1.0, .55, 15, .1, '#f4f2ec', 'plaster'); bin.position.set(s * 1.55, 2.55, 1); bin.scale.z = 1.5; CB.add(bin); }
  const winM = new THREE.MeshBasicMaterial({ color: '#9ad0ff', toneMapped: false });
  for (let i = 0; i < 16; i++) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(.16, 14), winM); w.scale.y = 1.4; w.position.set(s * 2.12, 1.55, 8 - i * 1.15); w.rotation.y = -s * Math.PI / 2 + s * .35; CB.add(w); }
  const lt = new THREE.PointLight('#fff2dc', 16, 14, 1.1); lt.position.set(0, 2.6, 0); CB.add(lt); const lt2 = new THREE.PointLight('#fff2dc', 10, 12, 1.2); lt2.position.set(0, 2.6, -5); CB.add(lt2); }
const ROWS = [1.6, .5, -.6, -1.7, -2.8, -3.9];
for (const z of ROWS) for (const x of [-1.25, -.7, .7, 1.25]) { const seatG = L.rbox(.52, .14, .5, .05, '#2a4a8a', 'fabric'); seatG.position.set(x, .5, z); CB.add(seatG); const bk = L.rbox(.52, .9, .14, .06, '#2a4a8a', 'fabric'); bk.position.set(x, .95, z - .3); CB.add(bk); const hr = L.rbox(.4, .14, .15, .05, '#f4f2ec', 'fabric'); hr.position.set(x, 1.42, z - .3); CB.add(hr); }

// =============== TARMAC ===============
const RW = new THREE.Group(); RW.position.x = -60;
{ const gr = L.pbox(120, .2, 120, '#5a5e66', 'grain', { scale: 4 }); gr.position.y = -.1; RW.add(gr);
  for (let i = 0; i < 12; i++) { const l = L.pbox(.25, .03, 2.2, '#f4e8a0', 'grain'); l.position.set(-6, .01, 10 - i * 4); RW.add(l); }
  const term = L.pbox(40, 7, 6, '#c8ccd4', 'plaster'); term.position.set(0, 3.5, -30); RW.add(term);
  const glass = TK.board(800, 120, 38, (g, w, h) => { g.fillStyle = '#5a8ac8'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8e0ff'; for (let x = 0; x < w; x += 40) g.fillRect(x, 0, 4, h); }, { glow: true }); glass.position.set(0, 4.5, -26.9); RW.add(glass);
  for (let i = 0; i < 4; i++) { const c = TK.cloud(1.6, 10 + i); c.position.set(-20 + i * 14, 18 + i % 2 * 3, -45); RW.add(c); } }
const plane = TK.airliner('#1a5ac8'); plane.position.set(0, 2.25, -1); RW.add(plane);
const cone = (x, z) => { const c = L.pmesh(new THREE.ConeGeometry(.18, .5, 14), L.paint('#ff7a1a', 'grain')); c.position.set(x, .25, z); RW.add(c); }; cone(2, 3); cone(4.6, 2.6);
const ladder = L.rbox(.6, 1.6, .5, .04, '#ffd23f', 'metal'); ladder.position.set(6.2, .8, .2); RW.add(ladder);

// =============== cast ===============
const pilot = new Toon({ shirt: '#f4f4f0', pants: '#1a2340', collar: '#ffffff', tie: '#1a2340', hat: 'cap', hatColor: '#1a2340', hair: { color: '#3a2a1a', style: 'side' }, seed: 4, h: 1.8 });
const mech = new Toon({ shirt: '#ff8a1a', pants: '#2a3a5a', pattern: 'stripes', patternColor: '#f4f0a0', hat: 'cap', hatColor: '#ff8a1a', hair: { color: '#1a1a1a', style: 'side' }, beard: '#3a2a1a', seed: 9 });
const mech2 = new Toon({ shirt: '#ff8a1a', pants: '#2a3a5a', hat: 'cap', hatColor: '#3a3a44', hair: { color: '#6a4a2a', style: 'side' }, seed: 12, build: 'stout' });
const filmer = new Toon({ shirt: '#e8453c', pants: '#2a2a34', hair: { color: '#2a1a12', style: 'spiky' }, build: 'stout', seed: 21 });
const pax = [['#ffcf3a', 'bun', '#5a2a14', null], ['#3fb3c8', 'side', '#c8a040', 'plaid'], ['#9a6ae8', 'bowl', '#1a1a1a', null], ['#2aa84a', 'side', '#8a8a90', 'stripes'], ['#e85a8a', 'bun', '#2a1a12', null]].map(([s, st, hc, pat], i) => new Toon({ shirt: s, pants: '#2a3a5a', hair: { color: hc, style: st }, pattern: pat, seed: 40 + i, glasses: i === 3 }));
const cast = [pilot, mech, mech2, filmer, ...pax];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
const SEATED = [[filmer, .7, 1.6], [pax[0], -.7, 1.6], [pax[1], -1.25, .5], [pax[2], 1.25, .5], [pax[3], .7, -.6], [pax[4], -.7, -1.7]];
const seatAll = (t, f) => SEATED.forEach(([c, x, z], i) => { c.set(x, .22, z); c.draw(Object.assign({}, E.POSES.sit, f(c, i))); });

function say(s, x, y, t0, t, o = {}) {
  if (t < t0) return; const k = backOut(t0, t0 + .22, t); const size = o.size ?? 64; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(o.rot ?? -.03);
  ctx.font = `900 ${size}px CapFont, Inter`; const lines = s.split('\n'); const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 100, h = size * (lines.length * 1.15 + .7);
  E.roundRect(-w / 2, -h / 2, w, h, h * .35); ctx.fillStyle = o.bg ?? '#ffffff'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  const tx = o.tail ?? -1; ctx.beginPath(); ctx.moveTo(tx * 50, h / 2 - 4); ctx.lineTo(tx * 110, h / 2 + 70); ctx.lineTo(0, h / 2 - 4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(Math.min(0, tx * 50) + 4, h / 2 - 14, 44, 12);
  lines.forEach((l, i) => TK.text(ctx, l, 0, (i - (lines.length - 1) / 2) * size * 1.15 + 4, size, o.col ?? INK)); ctx.restore();
}
function speaker(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-60, -30); ctx.lineTo(-20, -30); ctx.lineTo(30, -75); ctx.lineTo(30, 75); ctx.lineTo(-20, 30); ctx.lineTo(-60, 30); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 3; i++) { ctx.globalAlpha = .4 + .6 * Math.abs(Math.sin(t * 6 - i)); ctx.beginPath(); ctx.arc(30, 0, 40 + i * 28, -.7, .7); ctx.stroke(); } ctx.restore(); }
function part(x, y, s, t, t0, crack) { if (t < t0) return; const k = backOut(t0, t0 + .25, t) * s; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-.06);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.fillStyle = '#1a1e26'; E.roundRect(-330, -230, 660, 460, 50); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  const gr = ctx.createLinearGradient(-200, -100, 200, 100); gr.addColorStop(0, '#d8dce4'); gr.addColorStop(.5, '#8a909c'); gr.addColorStop(1, '#c8ccd4'); ctx.fillStyle = gr;
  ctx.beginPath(); ctx.moveTo(-250, -60); ctx.lineTo(120, -60); ctx.arc(170, 0, 90, -Math.PI / 2 - .6, Math.PI / 2 + .6); ctx.lineTo(-250, 60); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (const bx of [-190, -60]) { ctx.fillStyle = '#5a606c'; ctx.beginPath(); ctx.arc(bx, 0, 26, 0, 7); ctx.fill(); ctx.stroke(); } ctx.fillStyle = '#1a1e26'; ctx.beginPath(); ctx.arc(170, 0, 40, 0, 7); ctx.fill(); ctx.stroke();
  if (crack > 0) { ctx.strokeStyle = '#e0261c'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); const pts = [[60, -64], [40, -30], [70, -5], [45, 25], [75, 62]]; const n = Math.ceil(pts.length * crack); pts.slice(0, n).forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.stroke();
    ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(58, 0, 120, 0, Math.PI * 2 * crack); ctx.stroke(); }
  ctx.restore(); }
function phoneRec(g, w, h, t) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f4ead8'); gr.addColorStop(1, '#3a4a6a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#1a2340'; g.beginPath(); g.ellipse(w / 2, h * .62, w * .22, h * .3, 0, 0, 7); g.fill(); g.fillStyle = '#f7e1c9'; g.beginPath(); g.arc(w / 2, h * .32, w * .17, 0, 7); g.fill(); g.fillStyle = '#1a2340'; g.fillRect(w * .3, h * .2, w * .4, h * .06);
  if (Math.sin(t * 8) > -.3) { g.fillStyle = '#e0261c'; g.beginPath(); g.arc(34, 40, 13, 0, 7); g.fill(); } TK.text(g, 'REC', 90, 41, 26, '#e0261c'); TK.text(g, '#PILOTOINÚTIL', w / 2, h - 50, 22, '#ffffff'); }

const ENV = {
  cock: { skyTop: '#111', skyBot: '#222', fog: null, hemiSky: '#c8d8ff', hemiGround: '#3a3040', hemiI: .95, sunI: .9, sunColor: '#ffc8a0', sunDir: [0, .5, -1], exposure: 1.1, tint: '#f4f6ff' },
  cabin: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff8ec', hemiGround: '#6a6a7a', hemiI: 1.3, sunI: 1.0, sunColor: '#fff4e0', sunDir: [.3, 1, .6], exposure: 1.12, tint: '#fffaf2' },
  dusk: { skyTop: '#2a3a7a', skyBot: '#f0a070', fog: ['#e8a890', 30, 120], hemiSky: '#ffd8c0', hemiGround: '#4a4a5a', hemiI: 1.15, sunI: 2.0, sunColor: '#ffb070', sunDir: [-.6, .35, .5], exposure: 1.1, tint: '#fff2e4' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const flash = (t) => { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgba(128,128,128,.75)'; ctx.fillRect(0, 0, W, H); ctx.restore(); TK.sepiaFrame(t); };

// ===================== SHOTS =====================
// 0 — "Este piloto se negó a despegar... y doscientos pasajeros lo odiaron." cockpit, his hand pulls back from the throttle
const C1 = CUT(1), tNeg = T(0, 'negó'), tDos = T(0, 'doscientos');
S(0, C1, 'CK', 'cock', (t, lt) => {
  only(CK, pilot); pilot.set(-.95, .25, 1.4); const off = ss(tNeg, tNeg + .4, t);
  pilot.draw(Object.assign({}, E.POSES.sit, { face: t > tNeg ? 'stern' : 'neutral', facing: 1, look: [.6, -.3], armR: [lerp(-80, -20, off), lerp(-60, -20, off)], armL: [60, 20], blink: bl(t, 2) }));
  const k = easeOut(0, C1, lt); E.cam(v3(lerp(-.6, -.8, k), 1.6, lerp(-1.4, -1.2, k)), v3(-.95, 1.25, 1.4), 54, lerp(-3, 0, k)); lens = { focus: 1.5, blur: 10 };
  fx = (t) => { if (t > tNeg) TK.stamp('NO DESPEGÓ', W / 2, 300, 120, tNeg, t, -.07, '#e0261c'); if (t > tDos - .05) F.pill('200 PASAJEROS LO ODIARON', W / 2, 1060, 60, '#1a2340', tDos - .05, t); };
});
// 1 — "El vuelo ya llevaba una hora de retraso. Todos estaban furiosos." angry passengers checking their watches
const C2 = CUT(2), tHor = T(1, 'hora'), tFur = T(1, 'furiosos.');
S(C1, C2, 'CB', 'cabin', (t, lt) => {
  only(CB, filmer, ...pax); seatAll(t, (c, i) => ({ face: t > tFur ? 'angry' : (i % 2 ? 'worried' : 'stern'), facing: i % 2 ? -1 : 1, look: [0, -.4], armL: [80, 20], armR: i % 3 === 0 ? [-110, -120] : [-20, -30], blink: bl(t, i), sticker: t > tFur && i < 2 ? 'vein' : null }));
  const k = easeOut(0, C2 - C1, lt); E.cam(v3(40 + lerp(-.2, .2, k), 1.8, lerp(7.4, 6.6, k)), v3(40, 1.2, -.5), 46, Math.sin(t) * 1.5); lens = { focus: 3.4, blur: 6 };
  fx = (t) => { if (t > tHor - .1) { TK.stamp('+1 HORA', W / 2, 260, 130, tHor - .1, t, -.05, '#e0261c'); F.pill('RETRASO', W / 2, 400, 60, '#5a5a6a', tHor, t); } };
});
// 2 — "«Damas y caballeros, no vamos a despegar.» No dio ninguna explicación." the pilot on the PA, serious
const C3 = CUT(3), tNo = T(2, 'no'), tNin = T(2, 'ninguna');
S(C2, C3, 'CK', 'cock', (t, lt) => {
  only(CK, pilot); pilot.set(-.95, .25, 1.4); pilot.draw(Object.assign({}, E.POSES.sit, { face: 'stern', facing: 1, look: [.9, 0], armR: [-150, 30], armL: [60, 20], blink: bl(t, 3), talk: talk(t, C2, tNin - .2) }));
  E.cam(v3(-.75, 1.6, lerp(-1.4, -1.15, easeOut(0, C3 - C2, lt))), v3(-.95, 1.3, 1.4), 50, 0); lens = { focus: 1.4, blur: 11 };
  fx = (t) => { speaker(220, 360, backOut(C2, C2 + .2, t) * .9, t); say('NO VAMOS\nA DESPEGAR.', W / 2 + 90, 330, tNo - .1, t, { tail: -1, size: 62 }); if (t > tNin - .05) F.pill('SIN NINGUNA EXPLICACIÓN', W / 2, 1060, 56, '#5a5a6a', tNin - .05, t); };
});
// 3 — "Lo insultaron. Lo grabaron. Lo llamaron incompetente." passengers leave past him, insulting; one films
const C4 = CUT(3) + (CUT(4) - CUT(3)) * .0, C4b = CUT(4), tIns = T(3, 'insultaron.'), tGra = T(3, 'grabaron.'), tInc = T(3, 'incompetente.');
S(C3, C4b, 'CB', 'cabin', (t, lt) => {
  only(CB, pilot, filmer, pax[1], pax[3]); const k = easeOut(0, C4b - C3, lt);
  pilot.set(-.55, 0, 2.8); pilot.draw({ face: 'stern', facing: 1, back: true, armL: [10, 10], armR: [-10, -10] });
  [[filmer, .25, 1.2], [pax[1], -.25, .1], [pax[3], .3, -1.0]].forEach(([c, x, z], i) => { c.set(x, 0, z + k * .6); c.draw(Object.assign(E.walkPose(lt + i, .6, .5), { face: 'angry', facing: -1, look: [-.4, .2], armR: c === filmer ? [-110, -60] : [-40, -40], blink: bl(t, i), talk: talk(t, C3 + i * .3, C4b) })); });
  E.cam(v3(40 - .2, 1.8, 6.6), v3(40, 1.25, .5), 46, shake(t, tIns, .3, .4)); lens = { focus: 3.4, blur: 6 };
  fx = (t) => { say('¡INÚTIL!', 300, 330, tIns - .1, t, { tail: 1, size: 70, rot: -.08 }); if (t > tGra - .05) TK.phone(W - 230, 640, 300, (g, w, h) => phoneRec(g, w, h, t), { rot: .1, scale: backOut(tGra - .05, tGra + .2, t) }); if (t > tInc - .05) say('¡INCOMPETENTE!', W / 2 - 60, 1020, tInc - .05, t, { tail: 1, size: 64, bg: '#ffe0dc', rot: .04 }); };
});
// 4 — "Pero minutos antes, él había notado algo que nadie más vio..." FLASHBACK: walkaround with flashlight, he frowns at the engine
const C5 = CUT(5), tAlg = T(4, 'algo');
S(C4b, C5, 'RW', 'dusk', (t, lt) => {
  only(RW, pilot); const k = easeOut(C4b, C5, t); pilot.set(lerp(4.8, 3.9, k), 0, 2.4);
  pilot.draw(Object.assign(t < tAlg ? E.walkPose(lt, .5, .5) : {}, { face: t > tAlg ? 'worried' : 'neutral', facing: -1, look: [-.4, .9], armR: [-130, 20], armL: [40, 20], blink: bl(t, 1), headTilt: t > tAlg ? -8 : 0 }));
  E.cam(v3(-60 + lerp(7.4, 6.8, k), 1.7, lerp(8.2, 7.6, k)), v3(-60 + 3.6, 1.45, 1.6), 44, 0); lens = { focus: 4.2, blur: 7 };
  fx = (t) => { const [ex, ey] = TK.toScreen(-60 + 3.2, 1.3, -.1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(ex, ey, 0, ex, ey, 200); gr.addColorStop(0, 'rgba(255,240,180,.55)'); gr.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.restore();
    flash(t); F.pill('MINUTOS ANTES', W / 2, 250, 64, '#7a3a14', C4b + .05, t); if (t > tAlg) TK.sticker('?', ex + 40, ey - 160, 170, '#ffd23f', tAlg, t, .15); };
});
// 5 — "Los mecánicos revisaron el motor... y encontraron una pieza a punto de romperse." mechanics at the engine + the cracked part
const C6 = CUT(6), tMot = T(5, 'motor...'), tPie = T(5, 'pieza'), tRom = T(5, 'romperse.');
S(C5, C6, 'RW', 'dusk', (t, lt) => {
  only(RW, mech, mech2); mech.set(3.0, 0, 2.0); mech.draw({ face: t > tPie ? 'shock' : 'think', facing: -1, look: [-.2, .9], armR: [-150, 30], armL: [40, 20], blink: bl(t, 2) });
  mech2.set(4.4, 0, 2.3); mech2.draw({ face: t > tPie ? 'scared' : 'neutral', facing: -1, look: [-1, .4], armR: [-60, -40], armL: [40, 20], blink: bl(t, 3) });
  const k = easeOut(0, C6 - C5, lt); E.cam(v3(-60 + lerp(4.6, 4.2, k), 1.8, lerp(9.0, 8.2, k)), v3(-60 + 3.6, 1.35, 1.4), 44, 0); lens = { focus: 4.3, blur: 7 };
  fx = (t) => { if (t > tPie - .1) { ctx.fillStyle = `rgba(0,0,0,${.45 * ss(tPie - .1, tPie + .2, t)})`; ctx.fillRect(0, 0, W, H); part(W / 2, 560, .95, t, tPie - .1, ss(tPie + .1, tRom + .3, t)); }
    if (t > tRom - .05) TK.stamp('A PUNTO DE ROMPERSE', W / 2, 900, 76, tRom - .05, t, -.05, '#e0261c'); };
});
// 6 — "«Si hubieras despegado... ese avión no habría llegado.»" twist: the pale mechanic looks at the pilot
const C7 = CUT(7), tLle = T(6, 'llegado.»');
S(C6, C7, 'RW', 'dusk', (t, lt) => {
  only(RW, mech, pilot); mech.set(3.7, 0, 2.6); mech.draw({ face: 'scared', facing: -1, look: [-1, 0], armR: [-20, -20], armL: [20, 20], blink: bl(t, 2), sticker: 'sweat', talk: talk(t, C6, C7 - .2) });
  pilot.set(2.4, 0, 2.6); pilot.draw({ face: 'stern', facing: 1, look: [1, 0], armR: [-10, -10], armL: [10, 10], blink: bl(t, 3) });
  E.cam(v3(-60 + 3.05, 1.7, lerp(8.8, 8.0, easeOut(0, C7 - C6, lt))), v3(-60 + 3.05, 1.45, 2.4), 40, 0); lens = { focus: 4.3, blur: 8 };
  fx = (t) => { say('SI HUBIERAS\nDESPEGADO...', W / 2 + 120, 300, C6 + .1, t, { tail: 1, size: 60 }); if (t > tLle - .3) F.pill('NO HABRÍA LLEGADO', W / 2, 560, 68, '#e0261c', tLle - .3, t); };
});
// 7 — "Los que lo insultaron... le debían la vida. ¿Tú qué hubieras hecho?" the filmer deletes the video, ashamed
const tVid = T(7, 'vida.'), tTu = T(7, '¿tú');
S(C7, END, 'CB', 'cabin', (t, lt) => {
  only(CB, filmer); filmer.set(.7, .22, 1.6); filmer.draw(Object.assign({}, E.POSES.sit, { face: 'sad', facing: 1, look: [.4, -.6], armL: [60, 30], armR: [-60, -90], blink: bl(t, 2), headTilt: -6 }));
  const k = easeOut(0, END - C7, lt); E.cam(v3(40 + lerp(-.1, .1, k), 1.6, lerp(5.8, 5.3, k)), v3(40 + .95, 1.15, 1.6), 42, 0); lens = { focus: 2.2, blur: 9 };
  fx = (t) => { const del = ss(tVid - .4, tVid, t);
    TK.phone(W - 240, 620, 300, (g, w, h) => { phoneRec(g, w, h, -1); if (del > 0) { g.fillStyle = `rgba(0,0,0,${.6 * del})`; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.fillRect(20, h / 2 - 90, w - 40, 180); TK.text(g, '¿Eliminar video?', w / 2, h / 2 - 40, 26, '#1a2030'); g.fillStyle = '#e0261c'; g.fillRect(40, h / 2 + 10, w - 80, 56); TK.text(g, 'ELIMINAR', w / 2, h / 2 + 38, 26, '#ffffff'); } }, { rot: .08, scale: backOut(C7, C7 + .2, t) });
    if (t > tVid) TK.stamp('ELIMINADO', W - 240, 620, 70, tVid, t, -.12, '#e0261c');
    if (t > T(7, 'debían') - .05) F.pill('LE DEBÍAN LA VIDA', W / 2, 260, 70, '#2aa84a', T(7, 'debían') - .05, t);
    if (t > tTu - .05) TK.sticker('¿TÚ QUÉ HUBIERAS HECHO?', W / 2, 1040, 60, '#ffffff', tTu - .05, t, -.03); TK.blackout(ss(END - .35, END, t)); };
});

E.run({
  duration: END, sets: { CK, CB, RW }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(shot.set === 'RW' ? -60 : 0, 0, 0), 30); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.6, push: .06, kick: .16 }, xfade: 4 / 30,
});
