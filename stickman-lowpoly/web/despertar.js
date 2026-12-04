// EL HOMBRE QUE DESPERTÓ DESPUÉS DE 19 AÑOS — cartoon 3D. Hospital room (1969 → 1988), time-lapse, modern street.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
const { WD, T, CUT, SEG, END } = await K.timing('despertar');

// ---------- HOSPITAL ROOM ----------
const R = TK.room({ wall: '#a9d6c8', wall2: '#b8ddd1', floor: '#d9d3c4', blanket: '#e9f1f4', bedFrame: '#c8ccd2', door: '#7fa6b8', lampI: 7 });
const HS = R.G;
R.bed.rotation.y = Math.PI / 2; R.bed.position.set(.2, 0, -1.7); R.desk.visible = false;
// heart monitor on a stand (canvas redrawn each frame)
const mon = new THREE.Group(); mon.position.set(-2.3, 0, -2.0); HS.add(mon);
{ const p = L.pmesh(new THREE.CylinderGeometry(.04, .05, 1.8, 8), L.paint('#c8ccd2', 'metal')); p.position.y = .9; mon.add(p);
  const box = L.rbox(1.15, .85, .3, .06, '#4a5560', 'metal'); box.position.y = 2.1; mon.add(box); }
const ecg = TK.board(400, 290, 1.0, null, { glow: true }); ecg.position.set(0, 2.1, .16); mon.add(ecg);
let ecgMode = 'slow';
function drawEcg(t) {
  const { g, t: tx } = ecg.userData; g.fillStyle = '#071812'; g.fillRect(0, 0, 400, 290);
  g.strokeStyle = 'rgba(80,255,160,.15)'; g.lineWidth = 1; for (let x = 0; x < 400; x += 25) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 290); g.stroke(); }
  g.strokeStyle = '#4dff9a'; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath();
  const bpm = ecgMode === 'fast' ? 2.6 : ecgMode === 'wild' ? 3.4 : 1.1;
  for (let x = 0; x <= 400; x += 3) {
    const ph = ((x / 400) * 2 - t * bpm) % 1, q = ph < 0 ? ph + 1 : ph;
    let y = 160; if (q > .4 && q < .44) y = 160 - (q - .4) * 2400; else if (q >= .44 && q < .48) y = 64 + (q - .44) * 4200; else if (q >= .48 && q < .52) y = 232 - (q - .48) * 1800;
    if (ecgMode === 'wild') y += Math.sin(x * .3 + t * 20) * 18;
    x ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.stroke(); TK.text(g, ecgMode === 'slow' ? '42' : '128', 360, 36, 34, '#4dff9a'); tx.needsUpdate = true;
}
// wall clock (hands spin in the time-lapse)
const clock = TK.board(256, 256, .9, null); clock.position.set(1.9, 3.9, -2.88); HS.add(clock);
function drawClock(h) {
  const { g, t } = clock.userData; g.clearRect(0, 0, 256, 256);
  g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.arc(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96, 7, 0, 7); g.fill(); }
  const hand = (a, l, w) => { g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); g.stroke(); };
  hand(h / 12 * Math.PI * 2, 58, 12); hand(h * Math.PI * 2, 88, 7); t.needsUpdate = true;
}
// window sky: day ↔ night mix
function drawSky(night, t) {
  const { g, t: tx } = R.sky.userData; const c1 = new THREE.Color('#6fb6ff').lerp(new THREE.Color('#0b1238'), night), c2 = new THREE.Color('#d8f0ff').lerp(new THREE.Color('#25306a'), night);
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#' + c1.getHexString()); gr.addColorStop(1, '#' + c2.getHexString()); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  if (night > .5) { g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(180, 70, 26, 0, 7); g.fill(); g.fillStyle = '#' + c1.getHexString(); g.beginPath(); g.arc(192, 62, 22, 0, 7); g.fill(); }
  else { g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(70 + (t * 40) % 120, 80, 30, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(170, 170, 60, 22, 0, 0, 7); g.fill(); }
  tx.needsUpdate = true;
}
const flowers = new THREE.Group(); flowers.position.set(-3.3, 0, -2.3); HS.add(flowers);
{ const tb = L.rbox(.9, .8, .7, .05, '#d8d0c4', 'wood'); tb.position.y = .4; flowers.add(tb);
  const vase = L.pmesh(new THREE.CylinderGeometry(.14, .1, .36, 14), L.paint('#5aa0d8', 'grain')); vase.position.y = .98; flowers.add(vase);
  for (let i = 0; i < 5; i++) { const f = L.pmesh(new THREE.IcosahedronGeometry(.09, 2), L.paint(['#ff6a8a', '#ffd23f', '#ff9a3a'][i % 3], 'grain')); f.position.set(Math.cos(i) * .12, 1.3 + (i % 2) * .08, Math.sin(i) * .1); flowers.add(f); } }

// ---------- MODERN STREET ----------
const C = TK.city({ seed: 7, tall: 34 });
const ST = C.G;
const ad = TK.board(600, 800, 4.2, null, { glow: true }); ad.position.set(3, 7.5, -7.9); ST.add(ad);
function drawAd(t) {
  const { g, t: tx } = ad.userData; const gr = g.createLinearGradient(0, 0, 0, 800); gr.addColorStop(0, '#7b3cff'); gr.addColorStop(1, '#ff3c8a'); g.fillStyle = gr; g.fillRect(0, 0, 600, 800);
  g.save(); g.translate(300, 380); g.rotate(Math.sin(t * 2) * .12); g.fillStyle = '#111'; g.beginPath(); g.roundRect(-110, -220, 220, 440, 34); g.fill(); g.fillStyle = '#5ad0ff'; g.beginPath(); g.roundRect(-96, -200, 192, 400, 24); g.fill(); g.restore();
  TK.text(g, 'NUEVO', 300, 690, 90, '#fff', { stroke: 10 }); tx.needsUpdate = true;
}
const drone = new THREE.Group(); ST.add(drone);
{ const b = L.rbox(.6, .2, .6, .08, '#2f3540', 'metal'); drone.add(b); for (const [x, z] of [[-.45, -.45], [.45, -.45], [-.45, .45], [.45, .45]]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .02, 16), new THREE.MeshBasicMaterial({ color: '#cfd6e0', transparent: true, opacity: .55 })); r.position.set(x, .14, z); drone.add(r); }
  const box = L.rbox(.4, .35, .4, .05, '#c89a66', 'grain'); box.position.y = -.35; drone.add(box); }

// ---------- CAST ----------
const ed = new Toon({ shirt: '#9cc7e6', pants: '#9cc7e6', pattern: 'vstripes', patternColor: '#c4def0', hair: { color: '#9a9a9a', style: 'side' }, beard: '#9a9a9a', seed: 6 });
const edYoung = new Toon({ shirt: '#9cc7e6', pants: '#9cc7e6', pattern: 'vstripes', patternColor: '#c4def0', hair: { color: '#4a3020', style: 'side' }, seed: 6 });
const doc = new Toon({ shirt: '#f2f5f8', pants: '#5a6470', collar: '#ffffff', tie: '#3a7bd5', glasses: true, hair: { color: '#d8d8d8', style: 'side' }, seed: 11 });
const nurse = new Toon({ shirt: '#ffffff', pants: '#ffffff', hat: 'band', hatColor: '#ff5a6a', hair: { color: '#3a2418', style: 'bun' }, seed: 8, build: 'stout' });
const p1 = new Toon({ shirt: '#ff7a3a', pants: '#2e3c64', hair: { color: '#1e1a1c', style: 'spiky' }, seed: 2 });
const p2 = new Toon({ shirt: '#3fb3a0', pants: '#3a3340', hair: { color: '#5a3a24', style: 'bun' }, seed: 7, build: 'stout' });
const p3 = new Toon({ shirt: '#f2c230', pants: '#4a3b30', hat: 'cap', hatColor: '#d8323c', seed: 4, build: 'kid' });
const cast = [ed, edYoung, doc, nurse, p1, p2, p3];
const phoneInHand = (side = 1) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y - 20); g.fillStyle = '#16141c'; g.beginPath(); g.roundRect(-18, -34, 36, 62, 8); g.fill(); g.fillStyle = '#5ad0ff'; g.beginPath(); g.roundRect(-13, -28, 26, 48, 5); g.fill(); g.restore(); };
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });

const ENV = {
  room: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff4e6', hemiGround: '#8a9a90', hemiI: 1.35, sunI: 1.6, sunColor: '#fff2dd', sunDir: [.5, .9, .9], exposure: 1.0, tint: '#fff8f0' },
  night: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#8fa0d8', hemiGround: '#3a4050', hemiI: .9, sunI: .7, sunColor: '#a8b8ff', sunDir: [.5, .9, .9], exposure: 1.05, tint: '#c8d0f0' },
  day: { skyTop: '#3a8ee6', skyBot: '#d8ecff', fog: ['#cfe6f5', 60, 300], hemiSky: '#cfe4ff', hemiGround: '#8a8a7a', hemiI: 1.2, sunI: 2.9, sunColor: '#fff0d4', sunDir: [-.6, 1, .8], exposure: 1.0, tint: '#fff6ea' },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update });
let lens = {}, fx = () => {}, sepia = 0;

// lying in bed: the card rotates around the soles, so put the feet at the foot of the bed
const lie = (c, p) => { c.set(1.45, 1.12, -1.25); c.draw(Object.assign({ rot: -90, armL: [20, 10], armR: [-20, -10] }, p)); };

// A — HOOK: he opens his eyes after 19 years
const tDesp = T(0, 'despertó'), t19 = T(0, '19'), A2 = CUT(1);
S(0, A2, 'HS', 'room', (t, lt) => {
  only(HS, ed, nurse); R.lampLight.intensity = 7; drawSky(0, t); drawClock(10.2); ecgMode = t > tDesp ? 'fast' : 'slow'; drawEcg(t);
  const awake = t > tDesp;
  lie(ed, { face: awake ? (t > t19 ? 'shock' : 'awe') : 'sleep', look: [-1, -1], squash: shake(t, t19, .06, .3), mouthOpen: t > t19 ? .7 : 0, blink: awake && E.blinkAt(t, 2) });
  nurse.set(-1.4, 0, -.2); nurse.draw({ face: t > t19 ? 'shock' : 'content', facing: 1, armL: t > t19 ? [160, 10] : [40, 60], armR: t > t19 ? [-160, -10] : [-10, -10], blink: E.blinkAt(t, 3) });
  const k = easeOut(0, 1.6, lt), punch = ss(t19, t19 + .2, t);
  E.cam(v3(lerp(-.6, -.3, k), lerp(2.2, 1.9, k) - punch * .15, lerp(4.6, 3.6, k) - punch * .8), v3(lerp(-.1, -.2, punch), .78, -1.25), 42, shake(t, t19, 1.5, .4));
  lens = { focus: lerp(5.4, 3.6, k), blur: 9 };
  fx = (t) => { TK.title(t, ['EL HOMBRE QUE', 'DESPERTÓ', 'DESPUÉS DE 19 AÑOS'], A2, ['#ffffff', '#ffd23f', '#7fe3ff'], 260, 92); E.flash(.7 - t * 3); if (t > t19 && t < t19 + .15) E.flash(.4); };
});
// B — "Imagina dormirte y despertar cuando el mundo ya no es el mismo": time-lapse of years
const B2 = CUT(2), tDsp1 = T(1, 'despertar'), tMis = T(1, 'mismo');
S(A2, B2, 'HS', 'room', (t, lt) => {
  only(HS, ed); ecgMode = 'slow'; drawEcg(t);
  const sp = ss(A2, A2 + 1, t) * (1 - ss(tMis, tMis + .3, t)); const cyc = (t - A2) * (1 + sp * 5);
  const night = .5 + .5 * Math.sin(cyc * 6 * sp + 1.6 * (1 - sp)); drawSky(night * sp, t); drawClock(cyc * 4);
  R.lampLight.intensity = lerp(7, 3, night * sp);
  lie(ed, { face: t > tMis ? 'shock' : t > tDsp1 ? 'awe' : 'sleep', look: [-1, -1], blink: false });
  const k = sss(0, B2 - A2, lt);
  E.cam(v3(lerp(2.4, 1.6, k), lerp(2.1, 2.3, k), lerp(5.0, 4.2, k)), v3(lerp(.3, .5, k), lerp(1.0, 1.6, k), -1.8), 44, 2);
  lens = { focus: 5.5, blur: lerp(4, 8, k) };
  fx = (t) => {
    const y = Math.round(lerp(1969, 1988, ss(A2 + .2, tMis, t)));
    TK.counterYear(y, W / 2, 330, ss(A2, A2 + .25, t), t > tMis ? 1 + .1 * Math.exp(-(t - tMis) * 6) : 1);
  };
});
// C1 — 1969: Edward and the doctor before the operation (sepia)
const C2 = CUT(3), tOp = T(2, 'operación'), tPaso = T(2, 'pasó'), tProb = T(2, 'problemas');
S(B2, tPaso - .1, 'HS', 'room', (t, lt) => {
  only(HS, edYoung, doc); ecgMode = 'slow'; drawEcg(t); drawSky(0, t); drawClock(9); R.lampLight.intensity = 7;
  edYoung.set(-.6, 0, -.3); edYoung.draw({ face: t > tOp ? 'worried' : 'smile', facing: 1, armL: [20, 10], armR: [-10, -10], blink: E.blinkAt(t, 1) });
  const clip = (g, J) => { const [x, y] = J.arms[1][2]; g.fillStyle = '#c89a66'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(x - 40, y - 70, 80, 100, 8); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(x - 30, y - 56, 60, 76); g.fillStyle = '#999'; for (let i = 0; i < 4; i++) g.fillRect(x - 24, y - 46 + i * 16, 48 - i * 6, 5); };
  doc.set(.9, 0, -.5); doc.draw({ face: t > tOp ? 'stern' : 'smile', facing: -1, armL: [60, 70], armR: [-10, -10], extra: clip, blink: E.blinkAt(t, 4) });
  const k = easeOut(0, 1.5, lt), op = ss(tOp - .1, tOp + .3, t);
  E.cam(v3(lerp(.6, .2, k), 1.55, lerp(6.4, 5.2, k) - op * 1.2), v3(lerp(.15, -.3, op), lerp(1.2, 1.3, op), -.4), 42, op * 3);
  lens = { focus: lerp(6.4, 4, op), blur: 9, sat: .35, lift: '#120a00' }; sepia = 1;
  fx = (t) => { TK.sepiaFrame(t, B2); TK.stampYear('1969', W / 2, 330, B2 + .05, t); if (t > tOp) TK.sticker('!', W / 2 + 260, 640, 180, '#ff5a3a', tOp, t, .15); };
});
// C2 — "...pasó años enfrentando graves problemas de salud": in bed, calendar pages flying
S(tPaso - .1, C2, 'HS', 'night', (t, lt) => {
  only(HS, edYoung); ecgMode = t > tProb ? 'wild' : 'fast'; drawEcg(t); drawSky(1, t); drawClock(t * 3); R.lampLight.intensity = 3.5;
  lie(edYoung, { face: t > tProb ? 'pain' : 'sad', look: [-1, 0], squash: Math.sin(t * 30) * .01 * (t > tProb ? 1 : 0), blink: E.blinkAt(t, 2) });
  const k = easeOut(0, 1.5, lt);
  E.cam(v3(lerp(-1.4, -.9, k), lerp(2.1, 1.8, k), lerp(4.0, 3.4, k)), v3(-.2, .8, -1.3), 42, -3);
  lens = { focus: 4, blur: 10, sat: .45, lift: '#0a0612' };
  fx = (t) => { TK.sepiaFrame(t, -1, .5); TK.calendarRain(t, tPaso - .1, ['1970', '1972', '1975', '1978', '1981', '1984']); if (t > tProb) TK.sticker('+', W / 2 - 300, 560, 170, '#ff3a4a', tProb, t, -.1); };
});
// D1 — "Pero imagina despertar después de casi dos décadas y descubrir que todo ha cambiado": out in the street
const D3 = T(3, 'la') - .12, tDec = T(3, 'décadas'), tCamb = T(3, 'cambiado');
S(C2, D3, 'ST', 'day', (t, lt) => {
  only(ST, ed, p1, p2); drawAd(t);
  const stop = tCamb - .4, x = t < stop ? -3 + (t - C2) * 1.1 : -3 + (stop - C2) * 1.1;
  ed.set(x, 0, 2.2);
  if (t < stop) ed.draw(Object.assign(E.walkPose(t, 1.1), { face: 'smile', blink: E.blinkAt(t) }));
  else ed.draw({ face: 'shock', look: [1, -1], armL: [150, 20], armR: [-150, -20], mouthOpen: .8, squash: shake(t, stop, .07, .35) });
  p1.set(x + 3.2 - (t - C2) * .8, 0, -.6); p1.draw(Object.assign(E.walkPose(t + .3, 1.2), { face: 'smile', facing: -1, look: [0, 1], extra: phoneInHand(1), armL: [70, 70] }));
  p2.set(x - 2 + (t - C2) * 1.2, 0, -2.8); p2.draw(Object.assign(E.walkPose(t + .7, 1.2), { face: 'happy', facing: 1, look: [0, 1], extra: phoneInHand(1), armL: [70, 70] }));
  const punch = ss(stop, stop + .2, t);
  E.cam(v3(x + .6, lerp(1.6, 1.7, punch), lerp(7.5, 4.8, punch)), v3(x + .2, lerp(1.45, 1.3, punch), 1.2), 42, shake(t, stop, 2, .4));
  lens = { focus: lerp(5.4, 2.7, punch), blur: lerp(5, 11, punch) }; sepia = 0;
  fx = (t) => { if (t > tDec) TK.sticker('20 AÑOS', W / 2, 330, 110, '#7fe3ff', tDec, t, -.04); if (t > stop) TK.sticker('¡¿?!', W / 2 + 230, 600, 150, '#ffd23f', stop, t, .1); };
});
// D2 — "la tecnología, las personas y hasta la forma de vivir": the street fills with new things
const D4 = CUT(4), tTec = T(3, 'tecnología'), tPer = T(3, 'personas'), tViv = T(3, 'vivir');
S(D3, D4, 'ST', 'day', (t, lt) => {
  only(ST, ed, p1, p2, p3); drawAd(t);
  ed.set(0, 0, 2.4); ed.draw({ face: t > tViv ? 'shock' : 'awe', look: [Math.sin(t * 2.5), -.6], armL: [60, 90], armR: [-60, -90], headTilt: Math.sin(t * 3) * 4, blink: E.blinkAt(t, 3) });
  const walk = (c, x0, z, dir, ph) => { c.set(x0 + dir * (t - D3) * 1.3, 0, z); c.draw(Object.assign(E.walkPose(t + ph, 1.2), { face: 'smile', facing: dir, look: [0, 1], extra: phoneInHand(1), armL: [70, 70] })); };
  walk(p1, -3, -.2, 1, 0); walk(p2, 3.4, -1.6, -1, .5); walk(p3, -4.5, -3.2, 1, .2); p3.group.visible = t > tPer - .3;
  drone.visible = t > tViv - .6; drone.position.set(lerp(-6, 6, ss(tViv - .6, D4 + .4, t)), 3.4 + Math.sin(t * 5) * .1, .8);
  const k = sss(0, D4 - D3, lt);
  E.cam(v3(lerp(-1.4, 1.2, k), lerp(1.4, 1.1, k), lerp(6.2, 6.8, k)), v3(0, lerp(1.5, 2.0, k), 0), 46, 0);
  lens = { focus: 3.8, blur: 7 };
  fx = (t) => {
    if (t > tTec) TK.phone(W / 2 - 300, 470, 170, (g, w, h) => { g.fillStyle = '#5ad0ff'; g.fillRect(0, 0, w, h); TK.text(g, 'Wi-Fi', w / 2, h * .45, 40, '#fff', { stroke: 6 }); }, { rot: -.2, scale: backOut(tTec, tTec + .2, t) });
    if (t > tPer) TK.sticker('?', W / 2 + 300, 470, 190, '#ffd23f', tPer, t, .15);
  };
});
// E — "¿qué sería lo primero que intentarías recuperar si perdieras 19 años de tu vida?"
const tRec = T(4, 'recuperar'), t19b = T(4, '19');
S(D4, END, 'HS', 'room', (t, lt) => {
  only(HS, ed); drawSky(0, t); drawClock(10.5); ecgMode = 'slow'; drawEcg(t); R.lampLight.intensity = 7;
  ed.set(-.2, 0, -.2); ed.draw({ face: t > t19b ? 'sad' : 'think', facing: 1, look: [.6, -1], armL: [150, 60], armR: [-12, -20], headTilt: -6, blink: E.blinkAt(t, 5) });
  const k = easeOut(0, 2.2, lt);
  E.cam(v3(lerp(.6, .3, k), lerp(1.5, 1.7, k), lerp(4.8, 3.4, k)), v3(-.1, lerp(1.25, 1.35, k), -.4), 42, 0);
  lens = { focus: lerp(4.8, 3.3, k), blur: 11 };
  fx = (t) => {
    TK.sticker('?', W / 2 + 290, 520, 180, '#ffd23f', D4 + .3, t, .15);
    const items = [['family', W / 2 - 280, 380], ['clock', W / 2, 300], ['heart', W / 2 + 280, 380]];
    items.forEach(([kind, x, y], i) => { const t0 = tRec + i * .22; if (t > t0) TK.thought(kind, x, y, backOut(t0, t0 + .25, t), t); });
    if (t > t19b) TK.sticker('19 AÑOS', W / 2, 640, 120, '#ff5a5a', t19b, t, -.05);
  };
});

E.run({
  duration: END, sets: { HS, ST }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, -1), shot.set === 'ST' ? 30 : 12); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.28); if (t > END - .35) E.flash((t - (END - .35)) / .35, '0,0,0'); },
  caption: (t) => L.drawWord(WD, t, 1215),
});
