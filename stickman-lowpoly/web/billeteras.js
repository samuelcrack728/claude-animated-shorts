// EL LADRÓN QUE DEVOLVÍA LAS BILLETERAS — guion del usuario (canal historias con giro), cartoon 3D, grado cine,
// 60 fps, voz narrador Jorge, ~33 s.
// El chico de capucha en el metro lleno, el reloj de la estación a las 7:15, el detective frente al tablero de fotos,
// la mujer que abre la billetera y encuentra una notita, las esposas, la sala de interrogatorio, la foto en sepia del
// papá en ese mismo vagón, el flashback de la gente que no miró… y la nota: «Mira a tu alrededor».
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
L.cine({ sat: 1.3, contrast: .42, split: 1, grain: .05, ca: 1.5 });
const { T, CUT, SEG, END, WD } = await K.timing('billeteras');

// =============== METRO CAR (interior, along z) ===============
const MT = new THREE.Group();
{ const fl = L.pbox(3.2, .2, 18, '#5a6270', 'gravel', { scale: .6 }); fl.position.set(0, -.1, -2); MT.add(fl);
  const ce = L.pbox(3.2, .15, 18, '#e8ecf0', 'plaster'); ce.position.set(0, 2.75, -2); MT.add(ce);
  for (const s of [-1, 1]) {
    const lo = L.pbox(.12, 1.0, 18, '#c8d0da', 'metal', { rough: .4 }); lo.position.set(s * 1.6, .5, -2); MT.add(lo);
    const hi = L.pbox(.12, .55, 18, '#c8d0da', 'metal', { rough: .4 }); hi.position.set(s * 1.6, 2.5, -2); MT.add(hi);
    const stripe = L.pbox(.13, .14, 18, '#e8453c', 'metal'); stripe.position.set(s * 1.6, 1.02, -2); MT.add(stripe);
    const seat = L.rbox(.55, .45, 16, .1, '#2f6ad0', 'grain'); seat.position.set(s * 1.28, .3, -2); MT.add(seat);
    const back = L.rbox(.15, .55, 16, .06, '#2f6ad0', 'grain'); back.position.set(s * 1.5, .75, -2); MT.add(back);
    for (let i = 0; i < 6; i++) { const pf = L.pbox(.14, 1.0, .12, '#a8b0ba', 'metal'); pf.position.set(s * 1.6, 1.55, 5 - i * 2.6); MT.add(pf); }
    const rail = L.pmesh(new THREE.CylinderGeometry(.025, .025, 18, 8).rotateX(Math.PI / 2), L.paint('#e0e4ea', 'metal', { metal: .7, rough: .2 })); rail.position.set(s * .75, 2.3, -2); MT.add(rail);
  }
  for (let i = 0; i < 5; i++) { const p = L.pmesh(new THREE.CylinderGeometry(.035, .035, 2.8, 10), L.paint('#ffd23f', 'metal', { metal: .5, rough: .3 })); p.position.set(i % 2 ? .62 : -.62, 1.4, 3.5 - i * 2.8); MT.add(p); }
  for (let i = 0; i < 6; i++) { const lt = new THREE.Mesh(new THREE.BoxGeometry(.5, .04, 1.6), new THREE.MeshBasicMaterial({ color: '#fffaf0', toneMapped: false })); lt.position.set(0, 2.66, 4 - i * 3); MT.add(lt); }
  const endW = L.pbox(3.2, 2.9, .12, '#b8c0ca', 'metal'); endW.position.set(0, 1.4, -10.5); MT.add(endW);
  const endD = L.rbox(1.0, 2.1, .08, .05, '#8a929c', 'metal'); endD.position.set(0, 1.05, -10.42); MT.add(endD); }
// tunnel lights streaking past the windows
const tunnel = []; for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.06, .08, .9), new THREE.MeshBasicMaterial({ color: '#ffd890', toneMapped: false })); m.position.set(s * 2.6, 1.7 + (i % 2) * .3, 0); MT.add(m); tunnel.push(m); }
const tunBg = []; for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(18, 1.6), new THREE.MeshBasicMaterial({ color: '#141822', toneMapped: false })); m.rotation.y = s * Math.PI / 2 * -1; m.position.set(s * 2.9, 1.75, -2); MT.add(m); tunBg.push(m); }
const carLt = new THREE.PointLight('#f0f4ff', 10, 14, 1.2); carLt.position.set(0, 2.4, 1); MT.add(carLt);
const runTunnel = (t, sp = 14) => tunnel.forEach((m, i) => { m.position.z = 7 - (((t * sp) + i * 2.3) % 23); });

// =============== PLATFORM ===============
const PL = new THREE.Group();
{ const fl = L.pbox(30, .3, 5, '#b8b0a4', 'tiles', { scale: .5 }); fl.position.set(0, -.15, 1); PL.add(fl);
  const edge = L.pbox(30, .02, .3, '#ffd23f', 'grain'); edge.position.set(0, .01, -1.3); PL.add(edge);
  const pit = L.pbox(30, .1, 3.4, '#2a2a30', 'gravel'); pit.position.set(0, -1.1, -3.1); PL.add(pit);
  const wall = L.pbox(30, 6, .3, '#e8e0cc', 'tiles', { scale: .35 }); wall.position.set(0, 2.5, -7); PL.add(wall);
  const band = L.pbox(30, .5, .32, '#2f6ad0', 'tiles'); band.position.set(0, 2.2, -6.98); PL.add(band);
  for (const x of [-6, 0, 6]) { const c = L.pbox(.5, 4, .5, '#c8c0b0', 'stone'); c.position.set(x, 2, 2.6); PL.add(c); } }
const clockB = TK.board(400, 400, 1.3, null, { glow: true }); clockB.position.set(.4, 3.1, -1.0); PL.add(clockB);
const drawClock = (h, m) => { const { g, t } = clockB.userData; g.clearRect(0, 0, 400, 400); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(200, 200, 186, 0, 7); g.fill(); g.lineWidth = 22; g.strokeStyle = INK; g.stroke();
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.beginPath(); g.moveTo(200 + Math.sin(a) * 150, 200 - Math.cos(a) * 150); g.lineTo(200 + Math.sin(a) * 168, 200 - Math.cos(a) * 168); g.lineWidth = k % 3 ? 6 : 14; g.stroke(); }
  const ha = (h % 12 + m / 60) / 12 * Math.PI * 2, ma = m / 60 * Math.PI * 2; g.lineCap = 'round';
  g.beginPath(); g.moveTo(200, 200); g.lineTo(200 + Math.sin(ha) * 90, 200 - Math.cos(ha) * 90); g.lineWidth = 18; g.stroke();
  g.beginPath(); g.moveTo(200, 200); g.lineTo(200 + Math.sin(ma) * 135, 200 - Math.cos(ma) * 135); g.lineWidth = 11; g.stroke();
  g.fillStyle = '#e8263a'; g.beginPath(); g.arc(200, 200, 14, 0, 7); g.fill(); t.needsUpdate = true; };
drawClock(7, 15);
const clockPole = L.pbox(.08, 1.2, .08, '#2a2a30', 'metal'); clockPole.position.set(.4, 4.3, -1.0); PL.add(clockPole);
const train = new THREE.Group(); PL.add(train);
{ const body = L.rbox(28, 3.0, 3.0, .35, '#d8dde4', 'metal', { metal: .4, rough: .3 }); body.position.set(0, 1.4, -3.2); train.add(body);
  const st = L.rbox(28.1, .3, 3.05, .05, '#e8453c', 'metal'); st.position.set(0, 1.0, -3.2); train.add(st);
  for (let i = 0; i < 9; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .9), new THREE.MeshBasicMaterial({ color: '#fff2c8', toneMapped: false })); w.position.set(-12 + i * 3, 2.0, -1.69); train.add(w); } }
const plLt = new THREE.PointLight('#fff0d0', 12, 16, 1.2); plLt.position.set(0, 4, 1.5); PL.add(plLt);

// =============== POLICE OFFICE (pinboard) ===============
const OR = TK.room({ wall: '#5a6a7a', wall2: '#66768a', floor: '#4a4038', door: '#3a2a20', lampI: 4 }); const OF = OR.G;
OR.bed.visible = false; OR.win.visible = false; OR.desk.position.set(1.8, 0, -1.6);
const pin = TK.board(900, 600, 4.2, (g, w, h) => { g.fillStyle = '#b8864a'; g.fillRect(0, 0, w, h); g.lineWidth = 26; g.strokeStyle = '#6a4424'; g.strokeRect(13, 13, w - 26, h - 26);
  const P = [[150, 150], [430, 120], [720, 170], [220, 420], [520, 400], [760, 440]];
  g.strokeStyle = '#e8263a'; g.lineWidth = 6; g.beginPath(); for (const [a, b] of [[0, 1], [1, 2], [1, 4], [3, 4], [4, 5], [0, 3]]) { g.moveTo(...P[a]); g.lineTo(...P[b]); } g.stroke();
  P.forEach(([x, y], i) => { g.save(); g.translate(x, y); g.rotate((i % 3 - 1) * .08); g.fillStyle = '#f4f0e6'; g.fillRect(-80, -70, 160, 140); g.fillStyle = i % 2 ? '#8a9aa8' : '#a8b4bc'; g.fillRect(-66, -58, 132, 100);
    g.fillStyle = '#2a2a34'; g.beginPath(); g.ellipse(0, -14, 30, 34, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, 40, 52, 34, 0, Math.PI, 0); g.fill(); g.fillStyle = '#e8e2d6'; g.beginPath(); g.ellipse(3, -8, 17, 20, 0, 0, 7); g.fill();
    g.fillStyle = '#e8263a'; g.beginPath(); g.arc(0, -66, 9, 0, 7); g.fill(); g.restore(); });
  TK.text(g, '¿?', w - 110, h - 90, 90, '#e8263a'); });
pin.position.set(-.6, 2.4, -2.86); OF.add(pin);

// =============== INTERROGATION ROOM ===============
const IRm = TK.room({ wall: '#6a7076', wall2: '#5e646a', floor: '#3a3c40', door: '#2a2c30', lampI: 0 }); const IR = IRm.G;
IRm.bed.visible = false; IRm.desk.visible = false; IRm.win.visible = false;
const table = L.rbox(2.2, .1, 1.1, .03, '#8a8e94', 'metal', { metal: .4, rough: .4 }); table.position.set(0, .9, -.6); IR.add(table);
for (const x of [-1, 1]) for (const z of [-1, -.2]) { const lg = L.pbox(.06, .9, .06, '#4a4c50', 'metal'); lg.position.set(x, .45, z); IR.add(lg); }
const mirror = L.rbox(3, 1.4, .05, .03, '#20242c', 'metal', { metal: .6, rough: .1 }); mirror.position.set(0, 2.4, -2.86); IR.add(mirror);
const irLamp = new THREE.PointLight('#fff4d8', 16, 6, 1.6); irLamp.position.set(0, 2.4, -.6); IR.add(irLamp);
const shade = L.pmesh(new THREE.ConeGeometry(.35, .3, 20, 1, true), L.paint('#2a2c30', 'metal')); shade.position.set(0, 2.55, -.6); IR.add(shade);

// =============== cast ===============
const ladron = new Toon({ shirt: '#3a3e4a', pants: '#2a2c34', hat: 'hood', hatColor: '#3a3e4a', hair: { color: '#2a1a12', style: 'side' }, seed: 8 });
const senor = new Toon({ shirt: '#26304a', pants: '#1e2236', tie: '#e8453c', collar: '#f4f4f4', hair: { color: '#3a2a20', style: 'side' }, build: 'stout', seed: 2 });
const mujer = new Toon({ shirt: '#e86a8a', pants: '#5a3a6a', hair: { color: '#6a3a1e', style: 'bun' }, h: 1.68, seed: 13 });
const p1 = new Toon({ shirt: '#3fb39b', pants: '#2a3a3a', hair: { color: '#1a1410', style: 'spiky' }, seed: 5 });
const p2 = new Toon({ shirt: '#ffb23a', pants: '#4a3a30', pattern: 'stripes', hair: { color: '#8a5a2a', style: 'bowl' }, h: 1.7, seed: 17 });
const p3 = new Toon({ shirt: '#8a6ad8', pants: '#2a2440', hat: 'beanie', hatColor: '#ffd23f', seed: 23 });
const detect = new Toon({ shirt: '#c8a46a', pants: '#4a3a2a', collar: '#f4f0e0', tie: '#5a2a1a', hat: 'flatcap', hatColor: '#6a5a44', hair: { color: '#3a2a1a', style: 'side' }, beard: '#3a2a1a', build: 'stout', seed: 19 });
const papa = new Toon({ shirt: '#7a6a5a', pants: '#3a3430', collar: '#f0e8d8', hair: { color: '#5a4a3a', style: 'side' }, beard: '#5a4a3a', build: 'stout', seed: 6 });
const nino = new Toon({ shirt: '#3a6ad8', pants: '#2a2a3a', hair: { color: '#2a1a12', style: 'side' }, build: 'kid', seed: 8 });
const cast = [ladron, senor, mujer, p1, p2, p3, detect, papa, nino];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); X.lie(c, false); });
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
const sway = (t, s = 1) => Math.sin(t * 2.1 + s) * 1.5;

// ---------- 2D props ----------
const walletAt = (g, x, y, s = 1, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.beginPath(); g.roundRect(-34, -24, 68, 48, 8); g.fillStyle = '#7a4a26'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(-34, -6); g.lineTo(34, -6); g.lineWidth = 3; g.stroke(); g.fillStyle = '#c8a040'; g.beginPath(); g.arc(22, 4, 5, 0, 7); g.fill(); g.restore(); };
const walletHand = (side = 1, s = 1) => (g, J) => { const [x, y] = J.arms[side][2]; walletAt(g, x, y - 18, s, -.2); };
const phoneHand = (side = 1) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y - 24); g.rotate(-.15); g.fillStyle = '#1e1b24'; g.beginPath(); g.roundRect(-20, -40, 40, 80, 9); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#7fd0ff'; g.fillRect(-14, -31, 28, 56); g.restore(); };
const photoHand = (side = 1) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y - 50); g.rotate(-.1); g.fillStyle = '#e8d4a8'; g.fillRect(-56, -44, 112, 88); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(-56, -44, 112, 88); g.fillStyle = '#a88a5a'; g.fillRect(-46, -34, 92, 64); g.restore(); };
const cuffs = (g, J) => { const [a, b] = [J.arms[0][2], J.arms[1][2]]; g.save(); g.lineWidth = 9; g.strokeStyle = '#c8ccd4'; for (const [x, y] of [a, b]) { g.beginPath(); g.arc(x, y - 6, 20, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(a[0], a[1] - 6); g.lineTo(b[0], b[1] - 6); g.lineWidth = 5; g.stroke(); g.restore(); };
// handwritten note unfolding at screen centre
function note(t, t0, lines, o = {}) {
  if (t < t0) return; const pop = backOut(t0, t0 + .25, t), k = easeOut(t0 + .1, t0 + .45, t); ctx.save(); ctx.translate(o.x ?? W / 2, o.y ?? 720); ctx.rotate(o.rot ?? -.04); ctx.scale(pop * (o.s ?? 1), pop * (o.s ?? 1));
  const w = 760, h = lerp(120, o.h ?? 420, k); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16; ctx.fillStyle = '#fbf3df'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 10); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(120,90,50,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.stroke();
  if (k > .9) lines.forEach(([s, size, kk, col], i) => X.hand(ctx, s, 0, -h / 2 + 110 + i * size * 1.3, size, kk, col ?? '#2a2a5a'));
  ctx.restore();
}
// open wallet (2D macro) with cards, bills and a folded note sticking out
function openWallet(t, t0, x, y, s, noteK) {
  const k = backOut(t0, t0 + .3, t); ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.beginPath(); ctx.roundRect(-330, -200, 660, 400, 30); ctx.fillStyle = '#7a4a26'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -200); ctx.lineTo(0, 200); ctx.lineWidth = 8; ctx.stroke();
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.roundRect(-300, -150 + i * 70, 260, 120, 12); ctx.fillStyle = ['#3a8aff', '#ffd23f', '#e8453c'][i]; ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); }
  for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.rect(30 + i * 20, -170 + i * 16, 260, 140); ctx.fillStyle = '#7ab86a'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); TK.text(ctx, '$', 160 + i * 20, -100 + i * 16, 70, '#3a6a2a'); }
  if (noteK > 0) { ctx.save(); ctx.translate(160, lerp(80, -60, noteK)); ctx.rotate(lerp(.1, -.15, noteK)); ctx.beginPath(); ctx.roundRect(-110, -70, 220, 140, 8); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -70); ctx.lineTo(0, 70); ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
// greyscale + warm tint for the flashback
const flashback = (a) => { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = .85 * a; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = .14 * a; ctx.fillStyle = '#a06a30'; ctx.fillRect(0, 0, W, H); ctx.restore(); };
function oldPhoto(t, t0, x, y, s) { // sepia photo: the father standing in the same metro car
  if (t < t0) return; const k = backOut(t0, t0 + .3, t); ctx.save(); ctx.translate(x, y); ctx.rotate(-.05); ctx.scale(s * k, s * k);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16; ctx.fillStyle = '#efe2c4'; ctx.fillRect(-300, -380, 600, 700); ctx.shadowColor = 'transparent'; ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(-300, -380, 600, 700);
  ctx.fillStyle = '#b08a58'; ctx.fillRect(-260, -340, 520, 540);
  ctx.fillStyle = '#c8a470'; for (let i = 0; i < 3; i++) ctx.fillRect(-240 + i * 170, -310, 140, 110); // windows
  ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 12; for (const px of [-150, 150]) { ctx.beginPath(); ctx.moveTo(px, -340); ctx.lineTo(px, 200); ctx.stroke(); }
  ctx.fillStyle = '#6a4a2a'; ctx.beginPath(); ctx.ellipse(0, 80, 110, 150, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#efe0c0'; ctx.beginPath(); ctx.ellipse(0, -110, 75, 70, 0, 0, 7); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#4a3a20'; ctx.stroke();
  ctx.fillStyle = '#4a3a20'; for (const ex of [-24, 24]) { ctx.beginPath(); ctx.arc(ex, -112, 7, 0, 7); ctx.fill(); } ctx.beginPath(); ctx.arc(0, -86, 18, .2, Math.PI - .2); ctx.stroke();
  X.hand(ctx, 'Papá · línea 3', 0, 262, 52, 1, '#4a3a20');
  E.srand(Math.floor(t * 24) * 7 + 1); ctx.fillStyle = 'rgba(60,40,20,.25)'; for (let i = 0; i < 60; i++) ctx.fillRect(E.rr(-300, 300), E.rr(-380, 320), 3, 3);
  ctx.restore();
}

const ENV = {
  metro: { skyTop: '#223', skyBot: '#334', fog: ['#c8ccd8', 10, 30], hemiSky: '#e8f0ff', hemiGround: '#4a4c58', hemiI: 1.2, sunI: 1.0, sunColor: '#f0f4ff', sunDir: [.3, 1, .6], exposure: 1.12, tint: '#f2f4ff' },
  station: { skyTop: '#223', skyBot: '#334', fog: ['#a89a84', 14, 40], hemiSky: '#ffe8c8', hemiGround: '#4a4030', hemiI: 1.15, sunI: 1.2, sunColor: '#ffe0b0', sunDir: [.3, 1, .8], exposure: 1.12, tint: '#fff2e0' },
  office: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#c8d8ff', hemiGround: '#3a3430', hemiI: 1.0, sunI: .9, sunColor: '#ffe0b0', sunDir: [.4, .9, .9], exposure: 1.1, tint: '#eef0ff' },
  inter: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#8a98b0', hemiGround: '#1a1a20', hemiI: .55, sunI: .4, sunColor: '#ffe8c0', sunDir: [.2, 1, .4], exposure: 1.08, tint: '#e8eaf0' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};

// ===================== SHOTS =====================
// 0a — "Robaba una billetera cada día…" crowded metro; the hooded kid behind the businessman lifts the wallet
const tBil = T(0, 'billetera'), tY = T(0, 'y'), tDev = T(0, 'devolvía.'), C1 = CUT(1);
S(0, tY - .1, 'MT', 'metro', (t, lt) => {
  only(MT, ladron, senor, p1, p2); runTunnel(t); const lift = easeOut(tBil - .2, tBil + .5, t);
  senor.set(.15, 0, .2); senor.draw({ face: 'bored', facing: 1, look: [1, 0], armL: [175, 0], armR: [-15, -60], extra: phoneHand(0), lean: sway(t) });
  ladron.set(-.45, 0, .55); ladron.draw({ face: 'suspicious', facing: 1, look: [.6, .7], armL: [lerp(20, 60, lift), lerp(10, 60, lift)], armR: [-10, -10], extra: lift > .5 ? walletHand(1, 1.1) : null, lean: 4 + sway(t, 2), blink: bl(t, 2) });
  p1.set(.9, 0, -1.6); p1.draw({ face: 'neutral', facing: -1, armL: [10, 10], armR: [-25, -130], extra: phoneHand(0) });
  p2.set(-.9, 0, -2.4); p2.draw({ face: 'bored', facing: 1, armL: [175, 0], armR: [-10, -10] });
  const k = easeOut(0, tY, lt); E.cam(v3(lerp(.9, .5, k), lerp(1.5, 1.3, k), lerp(4.6, 3.6, k)), v3(-.05, lerp(1.25, 1.0, k), .3), 44, shake(t, 0, .05, 99)); lens = { focus: 3.4, blur: 10 };
  fx = (t) => { TK.title(t, ['ROBABA UNA', 'BILLETERA', 'CADA DÍA…'], tY - .2, ['#ffffff', '#ffd23f', '#ffffff'], 250, 106); E.vignette(.45); };
});
// 0b — "…y al día siguiente la devolvía." next morning: he slides it back into the same pocket, a little wink
S(tY - .1, C1, 'MT', 'metro', (t, lt) => {
  only(MT, ladron, senor, p3); runTunnel(t); const back = easeOut(tDev - .1, tDev + .4, t);
  senor.set(.15, 0, .2); senor.draw({ face: 'neutral', facing: 1, look: [1, .2], armL: [175, 0], armR: [-12, -10], lean: sway(t) });
  ladron.set(-.45, 0, .55); ladron.draw({ face: back > .6 ? 'cheeky' : 'suspicious', facing: 1, look: [.6, .7], armL: [lerp(60, 25, back), lerp(60, 15, back)], armR: [-10, -10], extra: back < .6 ? walletHand(1, 1.1) : null, sticker: back > .6 ? 'sparkle' : null, stickerK: backOut(tDev + .3, tDev + .5, t) });
  p3.set(-.8, 0, -2.2); p3.draw({ face: 'sleep', facing: 1, armL: [175, 0], armR: [-10, -10] });
  E.cam(v3(lerp(-.6, -.3, lt), 1.15, lerp(3.2, 2.9, lt)), v3(-.1, 1.0, .4), 42, -3); lens = { focus: 2.7, blur: 13 };
  fx = (t) => { F.pill('AL DÍA SIGUIENTE', W / 2, 330, 72, '#2a4aa8', tY - .05, t); if (t > tDev) TK.stamp('¡LA DEVOLVÍA!', W / 2, 470, 100, tDev + .05, t, -.08, '#3fd88a'); E.vignette(.45); };
}, { hard: true });
// 1 — "Siempre en el mismo vagón, siempre a la misma hora." the platform clock 7:15, the train rolls in, he steps aboard
const C2 = CUT(2), tHor = T(1, 'hora.'), tVag = T(1, 'vagón,');
S(C1, C2, 'PL', 'station', (t, lt) => {
  only(PL, ladron); const arr = easeOut(C1 - .3, tVag + .2, t); train.position.x = lerp(-30, 2, arr);
  ladron.set(1.2, 0, -.1); ladron.draw({ back: true, facing: -1, armL: [8, 10], armR: [-8, -10] });
  const k = easeOut(0, C2 - C1, lt); E.cam(v3(lerp(2.4, 1.6, k), lerp(1.7, 2.0, k), lerp(6.4, 5.2, k)), v3(lerp(1.2, .8, k), lerp(1.9, 2.3, k), -1), 46, lerp(-3, 0, k)); lens = { focus: lerp(6, 5.2, k), blur: 5 };
  fx = (t) => { if (t > tVag - .05) F.pill('MISMO VAGÓN', W / 2, 330, 76, '#e8453c', tVag - .05, t); if (t > tHor - .1) TK.stamp('7:15', W / 2, 1600, 150, tHor - .1, t, -.06, '#ffd23f'); E.vignette(.4); };
}, { hard: true });
// 2 — "La policía lo estuvo siguiendo durante semanas." the detective at the pinboard, red strings, coffee
const C3 = CUT(3), tSem = T(2, 'semanas.'), tPol = T(2, 'policía');
S(C2, C3, 'OF', 'office', (t, lt) => {
  only(OF, detect); detect.set(.9, 0, -.6); detect.draw({ face: 'stern', facing: -1, look: [-1, -.3], armL: [10, 10], armR: [-60, -110], blink: bl(t, 3) });
  const k = easeOut(0, C3 - C2, lt); E.cam(v3(lerp(.9, .5, k), 1.9, lerp(5.6, 4.6, k)), v3(0, 2.0, -1.8), 46, -2); lens = { focus: 4.4, blur: 6 };
  fx = (t) => { if (t > tPol) F.pill('POLICÍA', W / 2, 330, 80, '#1a2a6a', tPol, t); if (t > tSem - .1) TK.calendarRain(t, tSem - .1, ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE']); E.vignette(.5); };
});
// 3 — "No entendían nada." the detective scratches his head; question marks pop
const C4 = CUT(4), tNad = T(3, 'nada.');
S(C3, C4, 'OF', 'office', (t, lt) => {
  only(OF, detect); detect.set(.3, 0, -.4); detect.draw({ face: 'dizzy', facing: 1, look: [0, -.5], armL: [10, 10], armR: [-150, -60 + Math.sin(t * 20) * 15], headTilt: 8, sticker: 'dizzystars', stickerK: (t - C3) * .6 });
  E.cam(v3(.3, 1.75, lerp(3.4, 3.0, lt)), v3(.3, 1.55, -.4), 40, 3); lens = { focus: 3.3, blur: 12 };
  fx = (t) => { for (const [i, x, y] of [[0, 260, 460], [1, 820, 420], [2, 540, 300]]) if (t > C3 + i * .18) E.bigText('?', x, y, 150, { scale: backOut(C3 + i * .18, C3 + i * .18 + .2, t), color: '#ffd23f', rot: (i - 1) * .2 }); E.vignette(.5); };
}, { hard: true });
// 4 — "Las víctimas tampoco: les volvía la billetera completa, con una notita adentro." the woman opens it; a folded note
const C5 = CUT(5), tVic = T(4, 'víctimas'), tCom = T(4, 'completa,'), tNot = T(4, 'notita');
S(C4, C5, 'PL', 'station', (t, lt) => {
  only(PL, mujer); train.position.x = 40; const open = t > tCom - .2;
  mujer.set(-.2, 0, .6); mujer.draw({ face: t > tNot ? 'shock' : 'suspicious', facing: 1, look: [.4, .7], armL: [60, 70], armR: [-60, -70], mouthOpen: t > tNot ? .7 : 0, sticker: t > tNot ? 'exclaim' : null, stickerK: backOut(tNot, tNot + .2, t), extra: !open ? walletHand(1, 1.2) : null });
  E.cam(v3(lerp(.5, .3, lt), 1.5, lerp(3.6, 3.2, lt)), v3(-.1, 1.3, .6), 42, 0); lens = { focus: 2.8, blur: 12 };
  fx = (t) => { if (t > tVic - .05 && t < tCom) F.pill('LAS VÍCTIMAS', W / 2, 330, 76, '#e8608a', tVic - .05, t);
    if (open) openWallet(t, tCom - .2, W / 2, 1520, .72, easeOut(tNot - .1, tNot + .4, t)); if (t > tCom) F.pill('¡COMPLETA!', W / 2, 330, 80, '#3fa85a', tCom, t); E.vignette(.45); };
}, { hard: true });
// 5 — "Hasta que un día lo atrapan." the metro door: a hand on his shoulder, cuffs snap, his face
const C6 = CUT(6), tAtr = T(5, 'atrapan.');
S(C5, C6, 'MT', 'metro', (t, lt) => {
  only(MT, ladron, detect); runTunnel(t, 4); const got = t > tAtr;
  ladron.set(0, 0, .3); ladron.draw({ face: got ? 'terror' : 'neutral', facing: -1, look: got ? [1, 0] : [-.5, .3], armL: got ? [40, 60] : [10, 10], armR: got ? [-40, -60] : [-10, -10], extra: got ? cuffs : null, sticker: got ? 'sweat' : null, stickerK: 1.3, squash: got ? .08 * Math.exp(-(t - tAtr) * 8) : 0 });
  detect.set(.75, 0, -.4); detect.draw({ face: 'determined', facing: -1, look: [-1, 0], armL: [10, 10], armR: [-70, -20] });
  E.cam(v3(lerp(-.3, -.1, lt), 1.62, lerp(2.9, 2.3, easeOut(C5, tAtr + .3, t))), v3(.15, 1.5, .1), 40, shake(t, tAtr, .7, .4) - 2); lens = { focus: 2.3, blur: 13 };
  fx = (t) => { if (got) { E.flash((1 - (t - tAtr) / .2) * .6); TK.stamp('¡ATRAPADO!', W / 2, 360, 120, tAtr, t, -.1); } E.vignette(.5); };
}, { hard: true });
// 6 — "¿Por qué robas si lo devuelves todo?" interrogation: the lamp, the detective leaning on the table
const C7 = CUT(7);
S(C6, C7, 'IR', 'inter', (t, lt) => {
  only(IR, detect, ladron); irLamp.intensity = 16 + Math.sin(t * 30) * .6;
  ladron.set(-.55, .45, -1.1); ladron.draw(Object.assign({}, E.POSES.sit, { face: 'sad', facing: 1, look: [.5, .5], armL: [40, 60], armR: [-40, -60], extra: cuffs }));
  detect.set(.65, 0, -.4); detect.draw({ face: 'suspicious', facing: -1, look: [-1, .2], lean: 18, armL: [40, 40], armR: [-40, -40], talk: talk(t, C6 + .1, C7 - .1) });
  E.cam(v3(lerp(.2, .05, lt), 1.8, lerp(4.2, 3.7, lt)), v3(.05, 1.5, -.7), 44, 2); lens = { focus: 3.3, blur: 8 };
  fx = (t) => { X.speech('¿POR QUÉ ROBAS\nSI LO DEVUELVES TODO?', W / 2, 360, 62, C6 + .05, t, { tail: 1 }); E.vignette(.62); };
}, { hard: true });
// 7 — "Él saca una foto vieja: un hombre en ese mismo vagón." he slides an old photo across the table → sepia photo
const C8 = CUT(8), tFot = T(7, 'foto'), tHom = T(7, 'hombre');
S(C7, C8, 'IR', 'inter', (t, lt) => {
  only(IR, ladron); ladron.set(-.1, .45, -1.1); ladron.draw(Object.assign({}, E.POSES.sit, { face: 'sad', facing: 1, look: [0, .7], armL: [70, 40], armR: [-30, -50], extra: photoHand(1) }));
  E.cam(v3(.0, 1.7, lerp(2.6, 2.3, lt)), v3(-.1, 1.2, -1.0), 40, 0); lens = { focus: 2.3, blur: 12 };
  fx = (t) => { if (t > tFot) oldPhoto(t, tFot, W / 2, 780, lerp(.9, 1.0, easeOut(tFot, C8, t))); if (t > tHom) F.pill('ESE MISMO VAGÓN', W / 2, 1640, 70, '#7a4a20', tHom, t); E.vignette(.55); };
});
// 8 — "Mi papá se murió ahí de un infarto." flashback, desaturated: the father collapses in the car, the kid by the door
const C9 = CUT(9), tInf = T(8, 'infarto.');
S(C8, C9, 'MT', 'metro', (t, lt) => {
  only(MT, papa, p1, p2, p3); runTunnel(t, 10); const fall = easeOut(tInf - .25, tInf + .25, t);
  X.lie(papa, fall > 0); papa.set(.1, fall > 0 ? lerp(1.1, .35, fall) : 0, .4); papa.draw({ rot: fall * 90, face: fall > .3 ? 'pain' : 'strain', facing: -1, look: [0, .5], armL: [10, 10], armR: [-120, -40], lean: fall * 25, sticker: 'sweat', stickerK: 1.2 });
  p1.set(.85, 0, -.6); p1.draw({ face: 'bored', facing: -1, look: [-.2, .9], armL: [10, 10], armR: [-25, -130], extra: phoneHand(0) });
  p2.set(-.85, 0, -.4); p2.draw({ face: 'neutral', facing: 1, look: [.2, .9], armL: [10, 10], armR: [-25, -130], extra: phoneHand(0) });
  p3.set(-.3, 0, -2.0); p3.draw({ back: true, facing: 1 });
  E.cam(v3(lerp(.5, .3, lt), 1.55, lerp(4.2, 3.8, lt)), v3(0, 1.0, .1), 44, shake(t, tInf, .3, .4) - 2); lens = { focus: 3.7, blur: 8 };
  fx = (t) => { flashback(1); if (t > tInf) F.pill('INFARTO', W / 2, 330, 84, '#a8283a', tInf, t); F.pulse(W / 2, 760, t, tInf, '255,58,58', 40, 260); E.vignette(.6); };
}, { hard: true });
// 9 — "Nadie lo ayudó porque nadie lo miró." on the floor; everyone's eyes glued to their phones, the little boy alone
const C10 = CUT(10), tMir = T(9, 'miró.');
S(C9, C10, 'MT', 'metro', (t, lt) => {
  only(MT, papa, p1, p2, nino); runTunnel(t, 10); X.lie(papa, true); papa.set(.0, .35, .6); papa.draw({ rot: 90, face: 'sleep', facing: -1, armL: [10, 10], armR: [-10, -10] });
  p1.set(.8, 0, -.4); p1.draw({ face: 'bored', facing: -1, look: [-.2, .9], armR: [-25, -130], extra: phoneHand(0) });
  p2.set(-.8, 0, -.5); p2.draw({ face: 'bored', facing: 1, look: [.2, .9], armR: [-25, -130], extra: phoneHand(0) });
  nino.set(-.25, 0, -1.6); nino.draw({ face: 'crying', facing: 1, look: [.3, .6], armL: [120, 30], armR: [-120, -30], sticker: 'tear', stickerK: 1.2 });
  const k = easeOut(0, C10 - C9, lt); E.cam(v3(0, lerp(3.0, 2.6, k), lerp(4.2, 3.6, k)), v3(0, .7, -.3), 46, 0); lens = { focus: 3.8, blur: 6 };
  fx = (t) => { flashback(1); if (t > SEG(9)) F.pill('NADIE LO AYUDÓ', W / 2, 330, 74, '#3a3a44', SEG(9), t); if (t > tMir) TK.stamp('NADIE LO MIRÓ', W / 2, 470, 92, tMir, t, -.06); E.vignette(.62); };
}, { hard: true });
// 10 — "Yo solo quería que, por un día, la gente revisara sus bolsillos…" today: passengers pat pockets, find the note
const C11 = CUT(11), tBol = T(10, 'bolsillos…'), tGen = T(10, 'gente');
S(C10, C11, 'MT', 'metro', (t, lt) => {
  only(MT, senor, mujer, p1); runTunnel(t); const chk = easeOut(tGen, tBol, t);
  senor.set(-.45, 0, .3); senor.draw({ face: chk > .5 ? 'shock' : 'neutral', facing: 1, look: [0, .8], armL: [lerp(10, 40, chk), lerp(10, 80, chk)], armR: [-10, -10], extra: chk > .7 ? walletHand(1, 1) : null });
  mujer.set(.5, 0, -.1); mujer.draw({ face: chk > .5 ? 'think' : 'neutral', facing: -1, look: [0, .8], armL: [lerp(10, 50, chk), lerp(10, 70, chk)], armR: [-10, -10] });
  p1.set(.1, 0, -1.8); p1.draw({ face: 'neutral', facing: 1, armR: [-25, -130], extra: phoneHand(0) });
  E.cam(v3(lerp(.3, .1, lt), 1.5, lerp(4.0, 3.5, lt)), v3(0, 1.2, -.1), 44, 0); lens = { focus: 3.6, blur: 9 };
  fx = (t) => { if (t > SEG(10)) F.pill('POR UN DÍA', W / 2, 330, 76, '#2a4aa8', SEG(10), t); if (t > tBol - .1) TK.stamp('REVISA TUS BOLSILLOS', W / 2, 470, 70, tBol - .1, t, -.05, '#ffd23f'); E.vignette(.45); };
}, { hard: true });
// 11 — "…y se diera cuenta de que hay alguien al lado." the note «Mira a tu alrededor»; heads lift, strangers smile
const tAlg = T(11, 'alguien'), tLad = T(11, 'lado.»');
S(C11, END, 'MT', 'metro', (t, lt) => {
  only(MT, senor, mujer, p1, p2); runTunnel(t, 8); const up = easeOut(tAlg - .2, tAlg + .5, t);
  senor.set(-.5, 0, .3); senor.draw({ face: up > .5 ? 'smile' : 'think', facing: 1, look: [lerp(0, 1, up), lerp(.8, 0, up)], armL: [30, 60], armR: [-10, -10], extra: walletHand(1, .9) });
  mujer.set(.5, 0, .0); mujer.draw({ face: up > .5 ? 'happy' : 'neutral', facing: -1, look: [lerp(0, 1, up), lerp(.8, 0, up)], armL: [10, 10], armR: [-10, -10] });
  p1.set(.15, 0, -1.6); p1.draw({ face: up > .6 ? 'smile' : 'bored', facing: 1, look: [lerp(0, 1, up), lerp(.8, 0, up)], armL: [10, 10], armR: [-10, -10] });
  p2.set(-.7, 0, -2.6); p2.draw({ face: up > .7 ? 'content' : 'bored', facing: 1, armL: [175, 0], armR: [-10, -10] });
  const k = easeOut(tAlg - .3, END, t); E.cam(v3(lerp(.1, .3, k), lerp(1.5, 1.7, k), lerp(3.3, 4.4, k)), v3(0, 1.4, -.3), 44, 0); lens = { focus: 3.6, blur: lerp(11, 6, k) };
  fx = (t) => { note(t, C11 - .05, [['Mira a tu', 96, (t - C11) / .5], ['alrededor', 96, (t - C11 - .4) / .5, '#a8283a']], { y: 560, s: lerp(1, .75, up), h: 380 });
    X.rays(t, .5 * up, W / 2, -80); if (t > tLad) F.pill('HAY ALGUIEN AL LADO', W / 2, 1640, 66, '#3fa85a', tLad, t); TK.blackout(ss(END - .5, END, t)); E.vignette(.4); };
}, { hard: true });

E.run({
  duration: END, sets: { MT, PL, OF, IR }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, 0), 22); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.1, push: .045, kick: .12 }, xfade: 4 / 30,
});
