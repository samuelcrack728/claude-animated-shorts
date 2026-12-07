// ¿QUÉ PASARÍA SI LE DIERAS UN ENCENDEDOR A UN HOMBRE DE LAS CAVERNAS? — guion del usuario, cartoon 3D, grado cine, 60 fps, ~27 s.
// Cueva con antorchas y pinturas rupestres, el encendedor en la tierra, la llama en cámara lenta, la tribu frotando palos,
// jefe con corona, carne, miedo, trono de huesos, clic-clic-clic… nada, sin gas, y la tribu mirándolo en la penumbra.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as SPK from './space.js';
import * as F from './fx2d.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.32, contrast: .45, split: 1, grain: .05, ca: 2 });
const { T, CUT, SEG, END, WD } = await K.timing('encendedor');

// =============== CAVE ===============
const CV = new THREE.Group();
CV.add(L.terrain(120, 80, '#8a6a4a', .35, 'gravel', { scale: .6, flatR: 6, freq: .08, seed: 4 }));
for (const [x, z, r, sy, c] of [[-7.5, -3, 4.5, 1.4, '#7a5a40'], [7.5, -3, 4.8, 1.5, '#6e5038'], [0, -10, 6.5, 1.1, '#7a5a40'], [-5.5, -8.5, 4, 1.6, '#6a4c36'], [6, -8.5, 4.2, 1.6, '#806048'], [-9, 2, 4, 1.5, '#6e5038'], [9.5, 2, 4.2, 1.5, '#7a5a40'], [0, 3, 9, .5, '#5a4030']]) {
  const m = L.rockMass(r, c, 'rockStrata', { seed: x * 3 + z, sy, rough: .25 }); m.position.set(x, z === 3 ? 10.5 : r * .4, z); CV.add(m); }
for (let i = 0; i < 14; i++) { E.srand(i * 7 + 2); const r = E.rr(.15, .45); const m = L.rockMass(r, '#6a5038', 'rockStrata', { seed: i + 9, sy: .6 }); m.position.set(E.rr(-4, 4), r * .2, E.rr(-3.5, 2.5)); if (Math.abs(m.position.x) < 1.6 && m.position.z > -1.5) m.position.x += 2.8 * Math.sign(m.position.x || 1); CV.add(m); }
// cave paintings on the back wall
const paint1 = TK.board(512, 256, 3.2, (g, w, h) => { g.fillStyle = '#7a5a40'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b8401c'; g.fillStyle = '#b8401c'; g.lineWidth = 9; g.lineCap = 'round'; g.globalAlpha = .85;
  const deer = (x, y, s) => { g.beginPath(); g.ellipse(x, y, 38 * s, 18 * s, 0, 0, 7); g.fill(); for (const dx of [-25, -10, 15, 28]) { g.beginPath(); g.moveTo(x + dx * s, y + 10 * s); g.lineTo(x + dx * s, y + 45 * s); g.stroke(); } g.beginPath(); g.moveTo(x + 32 * s, y - 8 * s); g.lineTo(x + 52 * s, y - 30 * s); g.lineTo(x + 50 * s, y - 55 * s); g.moveTo(x + 50 * s, y - 40 * s); g.lineTo(x + 66 * s, y - 52 * s); g.stroke(); g.beginPath(); g.arc(x + 54 * s, y - 28 * s, 9 * s, 0, 7); g.fill(); };
  deer(150, 130, 1.1); deer(330, 150, .8);
  for (const x of [60, 460]) { g.beginPath(); g.arc(x, 70, 12, 0, 7); g.fill(); g.beginPath(); g.moveTo(x, 82); g.lineTo(x, 130); g.moveTo(x - 22, 100); g.lineTo(x + 22, 95); g.moveTo(x, 130); g.lineTo(x - 15, 165); g.moveTo(x, 130); g.lineTo(x + 15, 165); g.stroke(); }
  g.fillStyle = '#e8d0a0'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(200 + i * 40, 40, 10, 0, 7); g.fill(); } });
paint1.position.set(0, 2.7, -2.75); CV.add(paint1);
// torches (3D stick, 2D flame drawn on top in screen space) + their lights
const TORCH = [[-2.9, 2.2, -1.6], [3.0, 2.3, -1.4], [-1.9, 2.4, -2.6], [2.2, 2.3, -2.6]];
const torchL = TORCH.map(([x, y, z]) => { const st = L.pmesh(new THREE.CylinderGeometry(.05, .07, 1.1, 8), L.paint('#5a3a1c', 'wood')); st.position.set(x, y - .55, z); st.rotation.z = x < 0 ? -.25 : .25; CV.add(st);
  const l = new THREE.PointLight('#ff9a3a', 14, 9, 1.4); l.position.set(x, y + .2, z + .4); CV.add(l); return l; });
const fireL = new THREE.PointLight('#ffb050', 0, 6, 1.4); CV.add(fireL); // the lighter's flame
// throne of bones
const throne = new THREE.Group(); throne.position.set(0, 0, -1.4); CV.add(throne);
{ const bone = L.paint('#f2ead8', 'grain', { scale: 2 }); const seat = L.rbox(1.5, .55, 1, .15, '#8a6a4a', 'stone'); seat.position.y = .28; throne.add(seat);
  for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 1.5; const b = L.pmesh(new THREE.CylinderGeometry(.06, .06, 1.6 + Math.cos(a) * .8, 8), bone); b.position.set(Math.sin(a) * .8, .9 + Math.cos(a) * .4, -.45); b.rotation.z = -a * .5; throne.add(b);
    for (const s of [-1, 1]) { const k = L.pmesh(new THREE.SphereGeometry(.1, 10, 8), bone); k.position.set(b.position.x - Math.sin(a * .5) * s * .8 * (s > 0 ? 1 : 0), b.position.y + s * (.8 + Math.cos(a) * .4), -.45); throne.add(k); } }
  const skull = L.pmesh(new THREE.SphereGeometry(.22, 16, 12), bone); skull.position.set(0, 2.2, -.45); skull.scale.set(1, .9, .9); throne.add(skull);
  for (const s of [-1, 1]) { const arm = L.pmesh(new THREE.CylinderGeometry(.07, .07, 1, 8), bone); arm.rotation.x = Math.PI / 2; arm.position.set(s * .72, .75, 0); throne.add(arm); } }
// the lighter itself (3D, on the ground)
const lighter = new THREE.Group(); lighter.position.set(.3, .07, .9); lighter.rotation.set(0, .5, Math.PI / 2 - .2); lighter.scale.setScalar(1.6); CV.add(lighter);
{ const body = L.rbox(.08, .2, .035, .012, '#e8263a', 'metal', { rough: .3, metal: .2 }); lighter.add(body); const hood = L.rbox(.08, .05, .036, .006, '#d8dce4', 'metal', { metal: .8, rough: .25 }); hood.position.y = .125; lighter.add(hood);
  const wheel = L.pmesh(new THREE.CylinderGeometry(.016, .016, .02, 14), L.paint('#8a8e96', 'metal', { metal: .9 })); wheel.rotation.x = Math.PI / 2; wheel.position.set(-.015, .16, 0); lighter.add(wheel); }

// =============== cast ===============
const fur = (col, spot) => (g, b) => { g.save(); g.fillStyle = spot; for (const [dx, dy, r] of [[-.4, .25, .18], [.3, .5, .14], [.1, .1, .12], [-.2, .7, .15], [.5, .2, .1]]) { g.beginPath(); g.ellipse(b.cx + dx * b.Ta, b.tTop + dy * (b.tBot - b.tTop), r * b.Ta, r * b.Ta * .7, .3, 0, 7); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(b.cx - b.Ta * 1.05, b.tTop + (b.tBot - b.tTop) * .15); g.lineTo(b.cx + b.Ta * .9, b.tTop + (b.tBot - b.tTop) * .05); g.stroke(); g.restore(); };
const hero = new Toon({ shirt: '#c8843a', pants: '#6a4428', hair: { color: '#3a2214', style: 'spiky' }, beard: '#3a2214', build: 'stout', seed: 3 });
const tribe = [
  new Toon({ shirt: '#a8683a', pants: '#5a3a22', hair: { color: '#1e140e', style: 'spiky' }, beard: '#1e140e', seed: 5 }),
  new Toon({ shirt: '#d8a060', pants: '#6a4428', hair: { color: '#5a3018', style: 'bun' }, seed: 8, h: 1.65 }),
  new Toon({ shirt: '#8a5a32', pants: '#4a3020', hair: { color: '#2a1a10', style: 'bowl' }, beard: '#2a1a10', build: 'stout', seed: 12 }),
  new Toon({ shirt: '#b87848', pants: '#5a3a22', hair: { color: '#7a4a22', style: 'side' }, build: 'kid', seed: 14 }),
];
const FUR = [fur('#c8843a', '#8a5226'), fur('#a8683a', '#6a3e1e'), fur('#d8a060', '#a06a30'), fur('#8a5a32', '#5a3418'), fur('#b87848', '#7a4a26')];
const cast = [hero, ...tribe];
const only = (...vis) => cast.forEach(c => { if (c.group.parent !== CV) CV.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt;
// --- 2D props drawn on the cards ---
function drawLighter(g, x, y, s, rot = 0, o = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.moveTo(-14, -40); g.lineTo(14, -40); g.arcTo(26, -40, 26, -28, 12); g.lineTo(26, 68); g.arcTo(26, 80, 14, 80, 12); g.lineTo(-14, 80); g.arcTo(-26, 80, -26, 68, 12); g.lineTo(-26, -28); g.arcTo(-26, -40, -14, -40, 12); g.closePath();
  g.fillStyle = '#e8263a'; g.fill(); g.stroke();
  if (o.tank != null) { g.fillStyle = 'rgba(220,240,255,.7)'; g.fillRect(-14, -18, 28, 80); g.strokeRect(-14, -18, 28, 80); const lv = clamp(o.tank); g.fillStyle = 'rgba(80,170,255,.85)'; g.fillRect(-14, 62 - 80 * lv, 28, 80 * lv); }
  else { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-18, -30, 6, 90); }
  g.fillStyle = '#d8dce4'; g.fillRect(-26, -66, 52, 26); g.strokeRect(-26, -66, 52, 26); g.fillStyle = INK; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { g.beginPath(); g.arc(-14 + i * 14, -58 + j * 10, 2.5, 0, 7); g.fill(); }
  g.beginPath(); g.arc(-8, -76, 11, 0, 7); g.fillStyle = '#8a8e96'; g.fill(); g.stroke(); g.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = i + (o.spin || 0); g.beginPath(); g.moveTo(-8 + Math.cos(a) * 4, -76 + Math.sin(a) * 4); g.lineTo(-8 + Math.cos(a) * 10, -76 + Math.sin(a) * 10); g.stroke(); }
  g.lineWidth = 6; g.fillStyle = '#3a3f4a'; g.fillRect(8, -84, 16, 18); g.strokeRect(8, -84, 16, 18);
  if (o.flame > 0) flame(g, 2, -88, o.flame, o.t ?? 0);
  if (o.spark > 0) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { E.srand(i * 5 + Math.floor((o.t ?? 0) * 60)); const a = E.rr(-2.6, -.5), r = E.rr(10, 50) * o.spark; g.strokeStyle = i % 2 ? '#ffe08a' : '#ffffff'; g.lineWidth = 3; g.beginPath(); g.moveTo(-6, -82); g.lineTo(-6 + Math.cos(a) * r, -82 + Math.sin(a) * r); g.stroke(); } g.restore(); }
  g.restore();
}
function flame(g, x, y, s, t) {
  g.save(); g.translate(x, y); g.scale(s, s); const f = 1 + .08 * Math.sin(t * 31) + .05 * Math.sin(t * 47);
  g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(0, -30, 4, 0, -30, 120); gr.addColorStop(0, 'rgba(255,200,90,.55)'); gr.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, -30, 120, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
  for (const [w, h, c] of [[26, 78, '#ff7a1a'], [17, 56, '#ffc23a'], [9, 32, '#fff4c0']]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-w * 1.3, -h * .35, -Math.sin(t * 9) * 4, -h * f); g.quadraticCurveTo(w * 1.3, -h * .35, 0, 0); g.fillStyle = c; g.fill(); }
  g.lineWidth = 4; g.strokeStyle = 'rgba(28,21,25,.85)'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-26 * 1.3, -78 * .35, -Math.sin(t * 9) * 4, -78 * f); g.quadraticCurveTo(26 * 1.3, -78 * .35, 0, 0); g.stroke(); g.restore();
}
const inHand = (o, side = 1) => (g, J) => { const [x, y] = J.arms[side][2]; drawLighter(g, x, y - 30, .85, o.rot ?? -.15, o); };
const crown = (k) => (g, J) => { if (k <= 0) return; const [x, y] = J.head; g.save(); g.translate(x + 10, y - 230 + (1 - k) * -120); g.rotate((1 - k) * .4); g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = INK;
  g.beginPath(); g.moveTo(-95, 40); for (let i = 0; i <= 6; i++) g.lineTo(-95 + i * 31.6, i % 2 ? -10 : 30); g.lineTo(95, 40); g.closePath(); g.fillStyle = '#f2ead8'; g.fill(); g.stroke();
  for (let i = 0; i < 4; i++) { g.save(); g.translate(-75 + i * 50, 0); g.rotate(-.3 + i * .2); g.beginPath(); g.ellipse(0, -45, 14, 50, 0, 0, 7); g.fillStyle = ['#e8453c', '#3fb39b', '#ffd23f', '#3a6ad8'][i]; g.fill(); g.stroke(); g.restore(); } g.restore(); };
const sticks = (t, k) => (g, J) => { const [a, b] = [J.arms[0][2], J.arms[1][2]]; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; g.save(); g.lineCap = 'round';
  g.strokeStyle = INK; g.lineWidth = 22; g.beginPath(); g.moveTo(mx - 120, my + 40); g.lineTo(mx + 120, my + 40); g.stroke(); g.strokeStyle = '#8a5a2a'; g.lineWidth = 13; g.stroke();
  const dx = Math.sin(t * 40) * 30 * k; g.strokeStyle = INK; g.lineWidth = 20; g.beginPath(); g.moveTo(mx + dx, my - 100); g.lineTo(mx + dx * .3, my + 36); g.stroke(); g.strokeStyle = '#a8703a'; g.lineWidth = 11; g.stroke();
  for (let i = 0; i < 4; i++) { const ph = (t * 1.2 + i * .25) % 1; g.globalAlpha = (1 - ph) * .5; g.fillStyle = '#d8d0c8'; g.beginPath(); g.arc(mx + Math.sin(i + t * 3) * 20, my + 30 - ph * 160, 14 + ph * 26, 0, 7); g.fill(); } g.restore(); };
const meat = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x + 30, y - 40); g.rotate(-.5); g.lineWidth = 7; g.strokeStyle = INK;
  g.beginPath(); g.ellipse(0, -40, 62, 48, 0, 0, 7); g.fillStyle = '#b8482a'; g.fill(); g.stroke(); g.beginPath(); g.ellipse(-12, -52, 30, 18, -.3, 0, 7); g.fillStyle = '#e06a3a'; g.fill();
  g.fillStyle = '#f2ead8'; g.fillRect(-10, 0, 20, 60); g.strokeRect(-10, 0, 20, 60); for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 14, 66, 14, 0, 7); g.fill(); g.stroke(); } g.restore(); };
const drool = (k) => (g, J) => { if (k <= 0) return; const [x, y] = J.head; g.fillStyle = 'rgba(150,215,255,.9)'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(x + 30, y + 95 + k * 30, 8, 14 + k * 20, 0, 0, 7); g.fill(); g.stroke(); };
const both = (...fs) => (g, J) => fs.forEach(f => f && f(g, J));
const kneel = (t, i) => ({ armL: [120 + Math.sin(t * 5 + i) * 15, 30], armR: [-120 - Math.sin(t * 5 + i) * 15, -30], legL: [90, -100], legR: [80, -95], lean: 28 + Math.sin(t * 5 + i) * 6 });
// screen-space flames for the torches
const torches = (t, a = 1) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; TORCH.forEach(([x, y, z], i) => { const [sx, sy] = TK.toScreen(x + (x < 0 ? .14 : -.14), y + .05, z); const d = E.camera.position.distanceTo(v3(x, y, z)); if (sx < -200 || sx > W + 200) return; flame(ctx, sx, sy, 3.2 / d, t + i); }); ctx.restore(); };
const flick = (t) => { torchL.forEach((l, i) => { l.intensity = (14 + 3 * Math.sin(t * 17 + i * 2) + 2 * Math.sin(t * 29 + i)) * TORCHK; }); };
let TORCHK = 1;
const godRays = (t, a) => { if (a <= 0) return; ctx.save(); ctx.translate(W / 2, 560); ctx.rotate(t * .2); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { ctx.rotate(Math.PI / 9); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-70, -1300); ctx.lineTo(70, -1300); ctx.closePath(); ctx.fillStyle = `rgba(255,214,120,${a * (i % 2 ? .06 : .13)})`; ctx.fill(); } ctx.restore(); };
const bigLighter = (x, y, s, o) => drawLighter(ctx, x, y, s, o.rot ?? .08, o);
const clicText = (t, t0, x, y) => { if (t < t0 || t > t0 + .6) return; E.bigText('CLIC', x, y, 120, { scale: backOut(t0, t0 + .12, t), color: '#ffffff', rot: -.08, alpha: 1 - ss(t0 + .4, t0 + .6, t) }); };

const ENV = {
  cave: { skyTop: '#140c08', skyBot: '#2a1a10', fog: ['#1a100a', 10, 40], hemiSky: '#ffb070', hemiGround: '#2a1a10', hemiI: .7, sunI: .9, sunColor: '#ffb070', sunDir: [.3, 1, .8], exposure: 1.2, tint: '#ffd8b0' },
  glow: { skyTop: '#140c08', skyBot: '#2a1a10', fog: ['#1a100a', 10, 40], hemiSky: '#ffc890', hemiGround: '#3a2414', hemiI: 1.0, sunI: 1.3, sunColor: '#ffc080', sunDir: [.3, 1, .8], exposure: 1.25, tint: '#ffe4c4' },
  blue: { skyTop: '#05080f', skyBot: '#0a1020', fog: ['#060a14', 8, 34], hemiSky: '#7a90d0', hemiGround: '#10141e', hemiI: .55, sunI: .5, sunColor: '#90a8ff', sunDir: [.3, 1, .8], exposure: 1.15, tint: '#b8c4ff' },
};
const shots = []; const S = (a, b, env, update, o = {}) => shots.push({ a, b, set: 'CV', env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const pre = (t, k = 1) => { TORCHK = k; flick(t); fireL.intensity = 0; lighter.visible = false; throne.visible = t >= SEG(7) - .3; };

// ===================== SHOTS =====================
// 0a — "Hace 50 mil años, un hombre de las cavernas…" the cave by torchlight; he shuffles in, sniffing around
const t50 = T(0, '50'), tEnc = T(0, 'encuentra'), C1 = CUT(1);
S(0, tEnc - .1, 'cave', (t, lt) => {
  pre(t); only(hero); lighter.visible = true; const k = easeOut(0, tEnc, t);
  hero.set(lerp(-2.2, -.2, k), 0, .6); hero.draw(Object.assign(E.walkPose(t, 1.1, .7), { face: 'suspicious', facing: 1, look: [1, .4], lean: 18, extraBody: FUR[0], blink: bl(t, 1) }));
  E.cam(v3(lerp(-.6, .4, k), 1.8, lerp(7.4, 6.2, k)), v3(lerp(-1, .1, k), 1.3, 0), 44, lerp(-4, -1, k)); lens = { focus: 6.4, blur: 7 };
  fx = (t) => { torches(t); TK.title(t, ['UN ENCENDEDOR', 'EN LA EDAD', 'DE PIEDRA'], tEnc - .2, ['#ffffff', '#ffd23f', '#ff7a1a'], 260, 108); if (t > t50 - .05) F.pill('HACE 50 000 AÑOS', W / 2, 720, 70, '#7a4a22', t50 - .05, t); };
});
// 0b — "…encuentra esto." macro on the red lighter in the dirt, he leans in behind it, out of focus
S(tEnc - .1, C1, 'cave', (t, lt) => {
  pre(t); only(hero); lighter.visible = true;
  hero.set(.15, -.3, -.35); hero.draw({ face: 'think', facing: -1, look: [-.3, 1], lean: 30, armL: [30, 40], armR: [-60, -60], legL: [40, -60], legR: [-10, -30], extraBody: FUR[0], sticker: 'exclaim', stickerK: backOut(tEnc + .3, tEnc + .5, t), blink: bl(t, 2) });
  E.cam(v3(lerp(.75, .6, lt), .5, lerp(3.0, 2.6, easeOut(0, C1 - tEnc, lt))), v3(.28, .32, .6), 50, 2); lens = { focus: 1.9, blur: 11 };
  fx = (t) => { const [sx, sy] = TK.toScreen(.3, .16, .9); for (let i = 0; i < 3; i++) F.spark(sx - 20 + i * 30, sy - 60 + i * 20, 60 * (.6 + .4 * Math.sin(t * 6 + i * 2)), .9); TK.sticker('?', W / 2 + 270, 520, 150, '#ffd23f', tEnc + .2, t, .1); };
});
// 1 — "Lo aprieta sin querer… y aparece fuego." close on his face + the lighter; the flame blooms in slow motion
const C2 = CUT(2), tApr = T(1, 'aprieta'), tFue = T(1, 'fuego.');
S(C1, C2, 'cave', (t, lt) => {
  pre(t); only(hero); const fl = easeOut(tFue - .15, tFue + .6, t);
  fireL.intensity = 26 * fl; fireL.position.set(.55, 1.65, 1.0);
  hero.set(0, 0, 0); hero.draw({ face: t > tFue + .45 ? 'stars' : t > tFue - .2 ? 'terror' : 'suspicious', facing: 1, look: [1, -.4], armL: [30, 20], armR: [-80, -100], extra: inHand({ flame: fl * 1.6, t, spin: t > tApr ? (t - tApr) * 9 : 0 }), extraBody: FUR[0], mouthOpen: 1, sticker: t > tFue + .45 ? 'sparkle' : null, stickerK: 1, blink: t < tApr && bl(t, 3) });
  const k = sss(C1, C2, t); E.cam(v3(lerp(.9, .55, k), 1.45, lerp(3.2, 2.3, k)), v3(.25, 1.18, 0), 40, lerp(2, -2, k) + shake(t, tFue, .7, .3)); lens = { focus: 2.4, blur: 13 };
  fx = (t) => { torches(t, .7); E.flash(fl * (1 - ss(tFue + .2, tFue + .9, t)) * .55, '255,190,90'); if (t > tFue - .05) TK.stamp('¡FUEGO!', W / 2, 330, 130, tFue - .05, t, -.08, '#ff7a1a'); };
});
// 2 — "Para su tribu, hacer fuego toma horas frotando palos." two tribesmen sweating over sticks, smoke, a clock spinning
const C3 = CUT(3), tHor = T(2, 'horas'), tFro = T(2, 'frotando');
S(C2, C3, 'cave', (t, lt) => {
  pre(t); only(tribe[0], tribe[2]);
  tribe[0].set(-.75, .3, 0); tribe[0].draw(Object.assign({}, E.POSES.sit, { face: 'strain', facing: 1, look: [.5, .8], armL: [70, 40], armR: [-40, -60], extra: sticks(t, 1), extraBody: FUR[1], sticker: 'sweat', stickerK: 1 + .2 * Math.sin(t * 8) }));
  tribe[2].set(.8, .3, -.3); tribe[2].draw(Object.assign({}, E.POSES.sit, { face: t > tHor ? 'crying' : 'sad', facing: -1, look: [-.5, .5], armL: [60, 40], armR: [-30, -50], extra: sticks(t + .3, .8), extraBody: FUR[3], headTilt: Math.sin(t * 3) * 6 }));
  const k = easeOut(0, C3 - C2, lt); E.cam(v3(lerp(-.4, .3, k), 1.6, lerp(4.8, 4.0, k)), v3(0, 1.0, 0), 44, lerp(-3, 2, k)); lens = { focus: 4.2, blur: 9 };
  fx = (t) => { torches(t); SPK.stopwatch(W / 2, 400, 140, ((t - C2) * 2400) % 3600, backOut(tHor - .25, tHor, t), { total: 3600 }); if (t > tHor - .05) F.pill('¡HORAS!', W / 2, 610, 76, '#e8453c', tHor - .05, t); };
}, { hard: true });
// 3 — "Él lo hace en un segundo." click — flame — cool face; the tribe's jaws drop behind him
const C4 = CUT(4), tSeg = T(3, 'segundo.'), tHac = T(3, 'hace');
S(C3, C4, 'cave', (t, lt) => {
  pre(t); only(hero, tribe[0], tribe[2]); const fl = easeOut(tHac, tHac + .15, t); fireL.intensity = 20 * fl; fireL.position.set(.4, 1.6, .9);
  hero.set(0, 0, .5); hero.draw({ face: t > tHac ? 'cool' : 'smug', facing: 1, look: [-.2, 0], armL: [20, 20], armR: [-100, -70], extra: inHand({ flame: fl * 1.4, t, spin: fl * 6 }), extraBody: FUR[0], sticker: 'sparkle', stickerK: fl });
  tribe[0].set(-1.5, 0, -1.2); tribe[0].draw({ face: 'shock', facing: 1, look: [1, 0], armL: [140, 20], armR: [-140, -20], mouthOpen: 1, extraBody: FUR[1] });
  tribe[2].set(1.5, 0, -1.3); tribe[2].draw({ face: 'awe', facing: -1, look: [-1, 0], armL: [150, 20], armR: [-150, -20], mouthOpen: 1, extraBody: FUR[3] });
  E.cam(v3(.2, 1.7, lerp(5.2, 4.4, easeOut(0, C4 - C3, lt))), v3(0, 1.05, -.2), 44, 0); lens = { focus: 4.6, blur: 8 };
  fx = (t) => { torches(t); if (t > tSeg - .05) { SPK.stopwatch(W / 2 + 250, 380, 120, 1, backOut(tSeg - .05, tSeg + .15, t), { total: 60 }); TK.stamp('1 SEGUNDO', W / 2 - 120, 380, 90, tSeg - .05, t, -.08, '#ffd23f'); } };
});
// 4 — "Lo vuelven jefe." the bone crown drops onto his head, the tribe cheers
const C5 = CUT(5), tJef = T(4, 'jefe.');
S(C4, C5, 'glow', (t, lt) => {
  pre(t); only(hero, ...tribe.slice(0, 3)); const ck = easeOut(tJef - .5, tJef + .05, t);
  hero.set(0, 0, 0); hero.draw({ face: 'grin', facing: 1, look: [0, -.6], armL: [150, 20], armR: [-150, -20], extra: crown(ck), extraBody: FUR[0], squash: t > tJef ? .08 * Math.exp(-(t - tJef) * 8) : 0, sticker: 'sparkle', stickerK: 1 });
  tribe.slice(0, 3).forEach((c, i) => { c.set([-1.7, 1.7, -1][i], 0, [-.8, -.9, -2][i]); c.draw({ face: ['happy', 'grin', 'stars'][i], facing: i === 1 ? -1 : 1, armL: [160 - Math.abs(Math.sin(t * 9 + i)) * 40, 10], armR: [-160 + Math.abs(Math.sin(t * 9 + i)) * 40, -10], bob: Math.abs(Math.sin(t * 9 + i)) * .3, extraBody: FUR[i + 1], mouthOpen: 1 }); });
  E.cam(v3(0, 1.4, lerp(6, 5.2, easeOut(0, C5 - C4, lt))), v3(0, 1.4, -.5), 46, 0); lens = { focus: 5.2, blur: 7 };
  fx = (t) => { torches(t); if (t > tJef - .05) TK.stamp('¡JEFE!', W / 2, 330, 150, tJef - .05, t, .06, '#ffd23f'); };
});
// 5 — "Le traen la mejor carne." a giant drumstick offered; heart eyes and drool
const C6 = CUT(6), tCar = T(5, 'carne.');
S(C5, C6, 'glow', (t, lt) => {
  pre(t); only(hero, tribe[1]);
  hero.set(-.5, 0, 0); hero.draw({ face: t > tCar - .3 ? 'love' : 'grin', facing: 1, look: [1, .2], armL: [60, 40], armR: [-30, -20], extra: both(crown(1), drool(ss(tCar, C6, t))), extraBody: FUR[0], sticker: t > tCar - .3 ? 'hearts' : null, stickerK: backOut(tCar - .3, tCar, t) });
  tribe[1].set(.8, 0, .1); tribe[1].draw({ face: 'smile', facing: -1, look: [-1, 0], lean: 22, armL: [40, 20], armR: [-110, -20], extra: meat, extraBody: FUR[2], blink: bl(t, 2) });
  E.cam(v3(lerp(.6, .2, easeOut(0, C6 - C5, lt)), 1.55, lerp(4.2, 3.4, easeOut(0, C6 - C5, lt))), v3(.1, 1.15, 0), 42, -2); lens = { focus: 3.6, blur: 10 };
  fx = (t) => { torches(t); if (t > tCar - .05) F.pill('LA MEJOR CARNE', W / 2, 330, 80, '#b8482a', tCar - .05, t); };
}, { hard: true });
// 6 — "Le temen." he thrusts the flame at them; they cower
const C7 = CUT(7), tTem = T(6, 'temen.');
S(C6, C7, 'glow', (t, lt) => {
  pre(t); only(hero, tribe[0], tribe[3]); fireL.intensity = 30; fireL.position.set(.7, 1.6, .6);
  hero.set(-.6, 0, .3); hero.draw({ face: 'evil', facing: 1, look: [1, 0], lean: -8, armL: [20, 20], armR: [-100, -10], extra: both(crown(1), inHand({ flame: 1.7, t, rot: .2 })), extraBody: FUR[0] });
  tribe[0].set(1.1, 0, -.3); tribe[0].draw({ face: 'terror', facing: -1, look: [-1, 0], lean: -25, armL: [120, -60], armR: [-120, 60], legL: [30, 0], legR: [-20, 0], extraBody: FUR[1], sticker: 'gasp', stickerK: 1, headTilt: Math.sin(t * 50) * 3 });
  tribe[3].set(1.9, 0, -.6); tribe[3].draw({ face: 'scared', facing: -1, look: [-1, 0], lean: -18, armL: [130, -40], armR: [-60, 90], extraBody: FUR[4], sticker: 'sweat', stickerK: 1 });
  E.cam(v3(.5, 1.4, 4.4), v3(.5, 1.15, 0), 44, shake(t, tTem, .6, .3) - 4); lens = { focus: 4.3, blur: 8 };
  fx = (t) => { torches(t); if (t > tTem - .05) TK.stamp('LE TEMEN', W / 2, 330, 130, tTem - .05, t, -.08, '#e0261c'); };
}, { hard: true });
// 7 — "Lo adoran como a un dios." the throne of bones, flame held high, the tribe kneeling, god rays
const C8 = CUT(8), tDio = T(7, 'dios.');
S(C7, C8, 'glow', (t, lt) => {
  pre(t); only(hero, ...tribe); fireL.intensity = 30; fireL.position.set(.5, 3, -.6);
  hero.set(0, .55, -1.3); hero.draw(Object.assign({}, E.POSES.sit, { face: 'smug', facing: 1, look: [0, .3], armL: [30, 30], armR: [-165, 10], extra: both(crown(1), inHand({ flame: 1.9, t, rot: -.1 })), extraBody: FUR[0] }));
  tribe.forEach((c, i) => { c.set([-1.6, -.55, .6, 1.7][i], 0, [.7, 1.2, 1.15, .75][i]); c.draw(Object.assign(kneel(t, i), { back: true, facing: i < 2 ? 1 : -1, extraBody: FUR[i + 1] })); });
  const k = easeOut(0, C8 - C7, lt); E.cam(v3(0, lerp(.7, 1.1, k), lerp(6.4, 5.6, k)), v3(0, 1.75, -1), 46, 0); lens = { focus: 6, blur: 5 };
  fx = (t) => { godRays(t, ss(C7, C7 + .4, t)); torches(t); if (t > tDio - .05) TK.stamp('UN DIOS', W / 2, 300, 140, tDio - .05, t, .06, '#ffd23f'); };
});
// 8 — "Pero un día…" the light goes blue and cold; bored on the throne
const C9 = CUT(9);
S(C8, C9, 'blue', (t, lt) => {
  pre(t, .35); only(hero);
  hero.set(0, .55, -1.3); hero.draw(Object.assign({}, E.POSES.sit, { face: 'neutral', facing: 1, look: [.6, .4], armL: [30, 30], armR: [-60, -60], extra: both(crown(1), inHand({ t })), extraBody: FUR[0], blink: bl(t, 1) }));
  E.cam(v3(.3, 1.6, lerp(4.2, 3.4, easeOut(0, C9 - C8, lt))), v3(0, 1.45, -1.3), 42, 0); lens = { focus: 3.6, blur: 9 };
  fx = (t) => { torches(t, .5); E.vignette(.5); };
}, { hard: true });
// 9-11 — "Clic. Clic. Clic." his face on the left, the lighter huge on the right; sparks… nothing; panic grows
const tK1 = T(9, 'clic.'), tK2 = T(10, 'clic.'), tK3 = T(11, 'clic.'), C12 = CUT(12);
S(C9, C12, 'blue', (t, lt) => {
  pre(t, .35); only(hero); const n = (t > tK3) + (t > tK2) + (t > tK1);
  hero.set(0, .55, -1.3); hero.draw(Object.assign({}, E.POSES.sit, { face: ['neutral', 'worried', 'terror', 'terror'][n], facing: 1, look: [1, .3], armL: [30, 30], armR: [-70, -80], extra: crown(1), extraBody: FUR[0], sticker: n > 1 ? 'sweat' : null, stickerK: 1 + .3 * n, headTilt: n > 2 ? Math.sin(t * 45) * 2 : 0, mouthOpen: .6 }));
  const kick = [tK1, tK2, tK3].reduce((a, c) => a + (t > c ? .1 * Math.exp(-(t - c) * 10) : 0), 0);
  E.cam(v3(.6, 1.65, 3.0), v3(.6, 1.6, -1.3), 40 * (1 - kick), 0); lens = { focus: 3, blur: 10 };
  fx = (t) => { torches(t, .4); const sp = [tK1, tK2, tK3].reduce((a, c) => a + (t > c && t < c + .25 ? 1 - (t - c) / .25 : 0), 0); const thumb = [tK1, tK2, tK3].reduce((a, c) => a + (t > c - .06 && t < c + .1 ? 1 : 0), 0);
    bigLighter(W - 300, 1000, 3.3, { t, spark: sp, spin: n * 2 + thumb * .6, rot: .12 });
    [tK1, tK2, tK3].forEach((c, i) => clicText(t, c, W - 300 + (i - 1) * 60, 500 + i * 40)); E.vignette(.55); };
}, { hard: true });
// 12 — "Nada." silence; push into tiny-pupil terror
const C13 = CUT(13), tNad = T(12, 'nada.');
S(C12, C13, 'blue', (t, lt) => {
  pre(t, .3); only(hero);
  hero.set(0, .55, -1.3); hero.draw(Object.assign({}, E.POSES.sit, { face: 'frozen', facing: 1, look: [0, .1], armL: [30, 30], armR: [-70, -80], extra: crown(1), extraBody: FUR[0], sticker: 'shiver', stickerK: 1 }));
  E.cam(v3(0, 2.05, lerp(2.8, 2.0, easeIn(C12, C13, t))), v3(0, 1.85, -1.3), 40, 0); lens = { focus: 2.6, blur: 12 };
  fx = (t) => { E.vignette(.7); if (t > tNad - .05) TK.stamp('NADA', W / 2, 330, 150, tNad - .05, t, -.06, '#8aa8ff'); };
});
// 13 — "El gas se acabó." the lighter's window: empty tank, wheel spinning uselessly
const C14 = CUT(14), tGas = T(13, 'gas'), tAca = T(13, 'acabó.');
S(C13, C14, 'blue', (t, lt) => {
  pre(t, .3); only(hero);
  hero.set(0, .55, -1.3); hero.draw(Object.assign({}, E.POSES.sit, { face: 'crying', facing: 1, armL: [30, 30], armR: [-70, -80], extra: crown(1), extraBody: FUR[0] }));
  E.cam(v3(0, 1.8, 3.6), v3(0, 1.6, -1.3), 42, 0); lens = { focus: 3.6, blur: 14 };
  fx = (t) => { ctx.save(); ctx.globalAlpha = .45; ctx.fillStyle = '#05070f'; ctx.fillRect(0, 0, W, H); ctx.restore(); bigLighter(W / 2, 820, 4.2, { t, tank: lerp(.12, 0, easeOut(C13, tGas + .3, t)), spin: t * 3, rot: Math.sin(t * 2) * .05 });
    if (t > tAca - .05) TK.stamp('SIN GAS', W / 2, 330, 140, tAca - .05, t, .07, '#e0261c'); };
}, { hard: true });
// 14a — "Y esa misma noche, la tribu entera descubre…" one weak torch, the tribe rising around him, glares
const tNoc = T(14, 'noche,'), tTri = T(14, 'tribu'), tDes = T(14, 'descubre'), tDios = T(14, 'dios…'), tEra = T(14, 'era');
S(C14, tEra - .08, 'blue', (t, lt) => {
  pre(t, .25 + .2 * ss(tTri, tDes, t)); only(hero, ...tribe);
  hero.set(0, .55, -1.3); hero.draw(Object.assign({}, E.POSES.sit, { face: 'terror', facing: 1, look: [Math.sin(t * 2), .1], armL: [40, 40], armR: [-40, -40], extra: crown(1), extraBody: FUR[0], sticker: 'sweat', stickerK: 1.4 }));
  const up = easeOut(tTri - .3, tDes + .3, t);
  tribe.forEach((c, i) => { c.set([-1.6, -.65, .65, 1.6][i], 0, [.4, .9, .9, .4][i]); c.draw(Object.assign(up < .99 ? kneel(t, i) : { armL: [10, 10], armR: [-10, -10] }, { face: i % 2 ? 'furious' : 'suspicious', facing: i < 2 ? 1 : -1, look: [i < 2 ? .6 : -.6, -.2], lean: lerp(28, 0, up), extraBody: FUR[i + 1], sticker: i === 0 ? 'steam' : null, stickerK: 1 })); });
  const k = easeOut(0, tEra - C14, lt); E.cam(v3(0, lerp(2.2, 1.6, k), lerp(6.6, 5.6, k)), v3(0, 1.3, -.6), 46, 0); lens = { focus: 5.6, blur: 6 };
  fx = (t) => { torches(t, .4); E.vignette(.65); };
});
// 14b — "…era solo un hombre con suerte." the crown slides off, he gulps; dark closes in
const tSol = T(14, 'solo'), tSue = T(14, 'suerte.');
S(tEra - .08, END, 'blue', (t, lt) => {
  pre(t, .2); only(hero); const fall = easeIn(tSol, tSol + .5, t);
  hero.set(0, .55, -1.3); hero.draw(Object.assign({}, E.POSES.sit, { face: t > tSue ? 'crying' : 'terror', facing: 1, armL: [40, 40], armR: [-40, -40], extra: (g, J) => { if (fall < 1) { g.save(); g.translate(fall * 160, fall * 420); g.rotate(fall * 1.2); crown(1)(g, J); g.restore(); } }, extraBody: FUR[0], sticker: 'sweat', stickerK: 1.5 }));
  E.cam(v3(0, 1.9, lerp(3.0, 2.4, easeOut(0, END - tEra, lt))), v3(0, 1.62, -1.3), 40, 0); lens = { focus: 2.8, blur: 12 };
  fx = (t) => { torches(t, .3); TK.eyesInDark(t, 1550); ctx.save(); ctx.translate(-260, 0); TK.eyesInDark(t + .4, 1600); ctx.restore(); ctx.save(); ctx.translate(260, 0); TK.eyesInDark(t + .8, 1590); ctx.restore();
    if (t > tSue - .05) F.pill('SOLO TENÍA SUERTE', W / 2, 330, 80, '#3a4a8a', tSue - .05, t); E.vignette(.8); TK.blackout(ss(END - .4, END, t)); };
}, { hard: true });

E.run({
  duration: END, sets: { CV }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, 0), 12); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.2, push: .05, kick: .14 }, xfade: 4 / 30,
});
