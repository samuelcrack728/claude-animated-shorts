// EL VASO DE AGUA — guion del usuario (historia con giro, 2026-12-19), cartoon 3D, cuerpo v2 con ropa variada,
// cámara y grado RicksClips medidos (encuadre keep), narrador Jorge, 60 fps. Escenarios: el malecón de playa con un
// calor terrible, la mansión blanca junto al mar (puerta, vaso, plato, billete), la mansión embargada veinte años
// después, la habitación del hospital (cama, monitor), la recepción que lo rechaza y la cuenta «PAGADA».
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as G3 from './giro3.js';
import * as Q from './quekit.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
const { T, CUT, SEG, SEGE, END, WD } = await K.timing('vaso');

// ---------- hot beach promenade ----------
const CT = TK.city({ kind: 'playa', seed: 11 }); const CI = CT.G; const SY = .25, SW = -5.8;
// ---------- the mansion by the sea ----------
const MS = new THREE.Group();
{ const g = L.pmesh(new THREE.PlaneGeometry(400, 400), L.paint('#7cc85a', 'grass', { scale: .4 }), false); g.rotation.x = -Math.PI / 2; MS.add(g);
  const sea = TK.sea(600, '#2a9fd8'); sea.position.set(0, -.05, -150); MS.add(sea);
  const path = L.pbox(2.6, .06, 14, '#efe6d6', 'stone', { scale: .3 }); path.position.set(0, .03, 4); MS.add(path); }
const man = new THREE.Group(); MS.add(man);
{ const main = L.rbox(14, 6.4, 7, .2, '#f6f1e6', 'plaster', { scale: .5 }); main.position.set(0, 3.2, -6.5); man.add(main);
  const roof = L.rbox(14.8, .5, 7.8, .2, '#3a4a6a', 'stone'); roof.position.set(0, 6.6, -6.5); man.add(roof);
  const porch = L.rbox(8, .3, 2.6, .08, '#e8e0d0', 'stone'); porch.position.set(0, .15, -1.9); man.add(porch);
  const step = L.rbox(4, .15, .8, .05, '#e8e0d0', 'stone'); step.position.set(0, .075, -.3); man.add(step);
  for (let i = 0; i < 4; i++) { const c = L.pmesh(new THREE.CylinderGeometry(.22, .26, 5.6, 18), L.paint('#ffffff', 'plaster')); c.position.set([-4.4, -2.3, 2.3, 4.4][i], 3.1, -1.0); man.add(c); }
  const lintel = L.rbox(8.4, .5, 1.2, .08, '#ffffff', 'plaster'); lintel.position.set(0, 6.0, -1.3); man.add(lintel);
  for (const x of [-5.6, -3.2, 3.2, 5.6]) for (const y of [1.6, 4.4]) { const w = L.rbox(1.2, 1.6, .1, .04, '#7fb8e8', 'grain', { rough: .1, metal: .3 }); w.position.set(x, y, -2.96); man.add(w); const f = L.pbox(1.4, .12, .2, '#ffffff', 'wood'); f.position.set(x, y - .86, -2.9); man.add(f); }
  const frame = L.rbox(1.9, 3.0, .2, .04, '#ffffff', 'wood'); frame.position.set(0, 1.5, -3.02); man.add(frame);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.7), new THREE.MeshBasicMaterial({ color: '#3a2a20' })); dark.position.set(0, 1.42, -2.9); man.add(dark);
  for (const x of [-4.6, 4.6]) { const p = TK.palm(1.3, x > 0 ? 3 : 5); p.position.set(x * 1.9, 0, -1); MS.add(p); }
  for (const x of [-3.2, 3.2]) { const b = TK.bush(.9, 4); b.position.set(x, .3, .6); MS.add(b); }
  for (const x of [-14, -10, 10, 14]) { const b = TK.bush(1.3, 7); b.position.set(x, .5, -3); MS.add(b); } }
// door hinged on its left edge (x = -.75)
const door = new THREE.Group(); door.position.set(-.75, 0, -2.88); man.add(door);
{ const leaf = L.rbox(1.5, 2.7, .1, .03, '#7a3a22', 'wood', { scale: 1.2 }); leaf.position.set(.75, 1.42, 0); door.add(leaf);
  for (const y of [.8, 2.0]) { const pn = L.rbox(1.1, .8, .04, .02, '#8a4a2a', 'wood'); pn.position.set(.75, y, .06); door.add(pn); }
  const knob = L.pmesh(new THREE.SphereGeometry(.07, 10, 8), L.paint('#e0b040', 'metal', { metal: .7, rough: .3 })); knob.position.set(1.3, 1.3, .1); door.add(knob); }
const setDoor = (k) => { door.rotation.y = k * 1.5; };
const embargo = TK.board(512, 200, 2.2, (g, w, h) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.lineWidth = 16; g.strokeStyle = '#e0261c'; g.strokeRect(10, 10, w - 20, h - 20); TK.text(g, 'EMBARGADO', w / 2, h / 2 + 4, 96, '#e0261c'); });
embargo.position.set(0, 3.7, -2.8); embargo.rotation.z = -.08; MS.add(embargo);
const tape = []; for (const [x, r] of [[-.2, .35], [.2, -.35]]) { const s = L.pbox(2.2, .14, .02, '#f2c230', 'grain'); s.position.set(x, 1.5, -2.78); s.rotation.z = r; man.add(s); tape.push(s); }

// ---------- hospital room ----------
const HR = TK.room({ wall: '#cfe6f0', wall2: '#dceef5', floor: '#e6ecf0', blanket: '#ffffff', bedFrame: '#c8ccd2', door: '#7fb8d0', lampI: 7 }); const HP = HR.G;
HR.desk.visible = false; HR.bed.position.set(.6, 0, -1.2); HR.bed.scale.set(.9, 1, .9);
{ const { g, t } = HR.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5aaef0'); gr.addColorStop(1, '#d8f0ff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t.needsUpdate = true; }
const cross = TK.board(200, 200, .7, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8262c'; g.fillRect(70, 20, 60, 160); g.fillRect(20, 70, 160, 60); }); cross.position.set(2.6, 3.9, -2.88); HP.add(cross);
const monitor = new THREE.Group(); monitor.position.set(-1.6, 0, -2.0); HP.add(monitor);
{ const pole = L.pmesh(new THREE.CylinderGeometry(.04, .04, 2.0, 10), L.paint('#c8ccd2', 'metal')); pole.position.y = 1.0; monitor.add(pole);
  const box = L.rbox(1.0, .74, .25, .06, '#e8ecf0', 'plaster'); box.position.y = 2.05; monitor.add(box); }
const ecg = TK.board(400, 290, .9, null, { glow: true }); ecg.position.set(0, 2.05, .14); monitor.add(ecg);
function drawEcg(t, weak) { const { g, t: tx } = ecg.userData; g.fillStyle = '#06140c'; g.fillRect(0, 0, 400, 290);
  g.strokeStyle = weak ? '#ffb03a' : '#5aff8a'; g.lineWidth = 6; g.beginPath(); for (let x = 0; x < 400; x += 4) { const ph = (x / 400 * 3 + t * 1.1) % 1; let y = 150; if (ph > .4 && ph < .44) y = weak ? 100 : 40; else if (ph > .44 && ph < .48) y = weak ? 190 : 230; else if (ph > .55 && ph < .65) y = 135; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.fillStyle = weak ? '#ffb03a' : '#5aff8a'; g.font = '900 54px CapFont'; g.fillText(weak ? '48' : '72', 300, 64); tx.needsUpdate = true; }
const drip = new THREE.Group(); drip.position.set(2.2, 0, -1.9); HP.add(drip);
{ const p = L.pmesh(new THREE.CylinderGeometry(.03, .03, 2.2, 8), L.paint('#c8ccd2', 'metal')); p.position.y = 1.1; drip.add(p); const b = L.rbox(.26, .4, .1, .05, '#d8f0ff', 'grain', { rough: .1 }); b.position.y = 2.0; drip.add(b); }
const tray = new THREE.Group(); tray.position.set(-.6, 0, .5); HP.add(tray);
{ const tp = L.rbox(1.0, .06, .6, .02, '#e8ecf0', 'metal'); tp.position.y = 1.0; tray.add(tp); const lg = L.pbox(.06, 1.0, .06, '#a8acb4', 'metal'); lg.position.set(-.4, .5, 0); tray.add(lg);
  const env = L.pbox(.36, .01, .26, '#fbf6ea', 'grain'); env.position.set(.1, 1.04, 0); env.rotation.y = .2; tray.add(env); }
const hospLt = new THREE.PointLight('#ffffff', 9, 14, 1.4); hospLt.position.set(0, 3.8, 3); HP.add(hospLt);
// ---------- hospital reception (corridor) ----------
const RR = TK.room({ wall: '#e6f0f4', wall2: '#d8e8ee', floor: '#dfe6ea', door: '#7fb8d0', lampI: 8 }); const REC = RR.G; RR.bed.visible = false; RR.desk.visible = false;
{ const desk = L.rbox(3.6, 1.1, .8, .06, '#5ab0c8', 'plaster'); desk.position.set(.3, .55, -1.2); REC.add(desk); const top = L.rbox(3.8, .08, 1.0, .03, '#f4f4f4', 'stone'); top.position.set(.3, 1.14, -1.2); REC.add(top);
  const sign = TK.board(512, 120, 3.2, (g, w, h) => { g.fillStyle = '#1f6fa8'; g.fillRect(0, 0, w, h); TK.text(g, 'URGENCIAS', w / 2, h / 2 + 4, 70, '#ffffff'); }); sign.position.set(.3, 3.7, -2.86); REC.add(sign);
  for (let i = 0; i < 4; i++) { const ch = L.rbox(.6, .5, .5, .1, '#3a7fd8', 'grain'); ch.position.set(-3.8 + i * .7, .25, 1.6); REC.add(ch); }
  const cs = TK.board(200, 200, .6, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8262c'; g.fillRect(70, 20, 60, 160); g.fillRect(20, 70, 160, 60); }); cs.position.set(-3, 3.7, -2.86); REC.add(cs); }

// ---------- cast ----------
const LK = castLooks('vaso', [{ g: 'm', hat: 0, outfit: 'suit', style: 'slick' }, { g: 'm', hat: 0, outfit: false, style: 'messy' }, { g: 'm', age: 'old', hat: 0, outfit: false, style: 'slick' }, { g: 'f', hat: 0, outfit: 'polo' }, { g: 'f', hat: 1, outfit: 'sweater' }, { g: 'm', hat: 0, outfit: 'polo' }]);
const rico = new Toon({ shirt: '#f4f1ea', pants: '#2a2f3a', ...LK[0], outfitColor: '#2a2f3a', necklace: '#e8c23a', h: 1.84, seed: 41 });
const mend = new Toon({ shirt: '#8a7a5a', pants: '#5a4a3a', ...LK[1], beard: LK[1].hair.color, h: 1.78, seed: 43 });
const viejo = new Toon({ shirt: '#bcd8f0', pants: '#bcd8f0', ...LK[2], h: 1.74, seed: 45 });
const doc = new Toon({ shirt: '#9ad8e8', pants: '#3a5a7a', hair: { color: LK[1].hair.color, style: 'parted' }, outfit: 'labcoat', beard: LK[1].hair.color, h: 1.8, seed: 47 });
const enf = new Toon({ shirt: '#5ac8b0', pants: '#5ac8b0', ...LK[3], h: 1.66, seed: 49 });
const recep = new Toon({ shirt: '#e8743a', pants: '#3a3a4a', ...LK[4], h: 1.64, seed: 51 });
const transe = new Toon({ shirt: '#3a7fd8', pants: '#2a2f3a', ...LK[5], seed: 53 });
const cast = [rico, mend, viejo, doc, enf, recep, transe];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
// dirt smudges + torn patches on the beggar's card
const dirty = (g, J) => { g.save(); g.fillStyle = 'rgba(90,60,30,.45)'; for (const [dx, dy, r] of [[-20, 40, 16], [26, 90, 12], [-8, 150, 14], [30, 20, 9]]) { g.beginPath(); g.ellipse(J.cx + dx, J.chin + dy, r * 1.4, r, .4, 0, 7); g.fill(); } g.restore(); };
const glassHand = (k = 1) => (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x, y - 24); g.fillStyle = 'rgba(210,240,255,.9)'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(-20, -40); g.lineTo(20, -40); g.lineTo(15, 24); g.lineTo(-15, 24); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#5ac0f0'; g.fillRect(-16, -40 + 64 * (1 - k * .8), 32, 64 * k * .8 - 4); g.restore(); };
const plateHand = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y - 8); g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, 44, 13, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e8a040'; g.beginPath(); g.ellipse(-8, -10, 18, 11, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#5ab04a'; g.beginPath(); g.arc(16, -8, 9, 0, 7); g.fill(); g.stroke(); g.restore(); };
const both = (...fs) => (g, J) => fs.forEach(f => f && f(g, J));
// 2D bits
function glass2d(x, y, s, fill, t, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; ctx.fillStyle = 'rgba(225,245,255,.85)'; ctx.beginPath(); ctx.moveTo(-90, -150); ctx.lineTo(90, -150); ctx.lineTo(70, 150); ctx.lineTo(-70, 150); ctx.closePath(); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); ctx.clip(); const top = 150 - 290 * fill; ctx.fillStyle = '#4ab4ee'; ctx.beginPath(); ctx.moveTo(-100, top); for (let i = 0; i <= 20; i++) ctx.lineTo(-100 + i * 10, top + Math.sin(i * .8 + t * 6) * 5); ctx.lineTo(100, 160); ctx.lineTo(-100, 160); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(-60, top + 14, 18, 130); for (let i = 0; i < 5; i++) { const by = 140 - ((t * 60 + i * 50) % (280 * fill)); ctx.beginPath(); ctx.arc(-30 + i * 15, by, 5, 0, 7); ctx.fill(); } ctx.restore();
  ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-90, -150); ctx.lineTo(90, -150); ctx.lineTo(70, 150); ctx.lineTo(-70, 150); ctx.closePath(); ctx.stroke(); ctx.restore(); }
function billete(x, y, s, k, rot = -.1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * k, s * k); ctx.fillStyle = '#7ad08a'; ctx.strokeStyle = INK; ctx.lineWidth = 8; E.roundRect(-160, -75, 320, 150, 14); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 48, 0, 7); ctx.fillStyle = '#a8e8b0'; ctx.fill(); ctx.stroke(); TK.text(ctx, '$', 0, 4, 70, '#1a6a3a'); TK.text(ctx, '100', -110, -42, 34, '#1a6a3a'); TK.text(ctx, '100', 110, 44, 34, '#1a6a3a'); ctx.restore(); }
function sunHot(t, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(W - 210, 300); ctx.rotate(t * .4); ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
  for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i / 12 * Math.PI * 2); ctx.beginPath(); ctx.moveTo(-18, -120); ctx.lineTo(0, -175); ctx.lineTo(18, -120); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.beginPath(); ctx.arc(0, 0, 105, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
function heat(t, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = .22 * a; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; for (let i = 0; i < 9; i++) { const x0 = 80 + i * 120; ctx.beginPath(); for (let y = 0; y < 500; y += 10) ctx.lineTo(x0 + Math.sin(y * .04 + t * 6 + i) * 14, 1500 - y - ((t * 120 + i * 40) % 200)); ctx.stroke(); }
  ctx.globalAlpha = .12 * a; ctx.fillStyle = '#ff8a2a'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function thermo(x, y, k, t, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 9; E.roundRect(-34, -260, 68, 300, 34); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 60, 58, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e8262c'; ctx.beginPath(); ctx.arc(0, 60, 42, 0, 7); ctx.fill(); const hh = 240 * k; ctx.fillRect(-16, 30 - hh, 32, hh); TK.text(ctx, Math.round(lerp(25, 42, k)) + '°', 120, -200 + 220 * (1 - k), 74, '#ffffff', { stroke: 12 }); ctx.restore(); }
// the young millionaire's face as a memory polaroid (drawn from his live card)
function polaroid(c, x, y, s, k, rot = -.06, sep = 0) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * k, s * k);
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 16; ctx.fillStyle = '#fffdf6'; ctx.fillRect(-180, -200, 360, 420); ctx.shadowColor = 'transparent'; ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.strokeRect(-180, -200, 360, 420);
  ctx.fillStyle = sep ? '#c8a878' : '#9fd8f0'; ctx.fillRect(-150, -170, 300, 300); ctx.save(); ctx.beginPath(); ctx.rect(-150, -170, 300, 300); ctx.clip();
  const B = c.B, hs = 300 / (2.4 * B.b); ctx.filter = sep ? 'sepia(.8)' : 'none'; ctx.drawImage(c.c, c.c.width / 2 - 1.2 * B.b, c.top - .25 * B.b, 2.4 * B.b, 2.4 * B.b, -150, -170, 300, 300); ctx.filter = 'none'; ctx.restore();
  ctx.lineWidth = 5; ctx.strokeRect(-150, -170, 300, 300); X.hand(ctx, 'nunca olvidar', 0, 175, 40, 1); ctx.restore(); }
function hospBill(x, y, s, k, paid, t) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(-.04); ctx.scale(s * k, s * k);
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; E.roundRect(-250, -330, 500, 660, 18); ctx.fillStyle = '#fffdf6'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#1f6fa8'; ctx.fillRect(-246, -326, 492, 100); TK.text(ctx, 'HOSPITAL', 0, -274, 56, '#ffffff');
  const rows = ['Urgencias', 'Cirugía', 'Habitación × 12 días', 'Medicamentos']; rows.forEach((r, i) => { TK.text(ctx, r, -210, -170 + i * 58, 32, '#556', { align: 'left', weight: 700 }); TK.text(ctx, '$ ' + [3, 18, 21, 6][i] + '.400', 210, -170 + i * 58, 32, '#334', { align: 'right', weight: 700 }); });
  ctx.fillStyle = INK; ctx.fillRect(-210, 70, 420, 5); TK.text(ctx, 'TOTAL', -210, 130, 44, '#334', { align: 'left' }); TK.text(ctx, '$ 48.600', 210, 130, 60, '#e0261c', { align: 'right' });
  if (paid > 0) { ctx.save(); ctx.translate(0, 240); ctx.rotate(-.14); const sk = 1 + 1.4 * (1 - backOut(0, 1, paid)); ctx.scale(sk, sk); ctx.globalAlpha = clamp(paid * 3); ctx.lineWidth = 14; ctx.strokeStyle = '#1fa86a'; E.roundRect(-210, -62, 420, 124, 20); ctx.stroke(); TK.text(ctx, 'PAGADA', 0, 4, 100, '#1fa86a', { stroke: 0 }); ctx.restore(); }
  ctx.restore(); }

const ENV = {
  hot: { ...CT.env, skyTop: '#2a9be8', skyBot: '#fff0c0', fog: ['#ffe8c0', 70, 300], sunI: 3.0, sunColor: '#fff0c8', exposure: 1.08, tint: '#fff4e0' },
  mansion: { ...CT.env, skyTop: '#2a9be8', skyBot: '#ffefc8', fog: ['#ffe8c8', 80, 340], hemiSky: '#e0f0ff', hemiGround: '#6a8a40', hemiI: 1.15, sunI: 2.6, sunColor: '#fff2d0', sunDir: [-.6, 1, .8], exposure: 1.08, tint: '#fff6e6' },
  gris: { ...CT.env, skyTop: '#5a6a80', skyBot: '#c0c8d0', fog: ['#b8c0c8', 50, 260], hemiSky: '#c8d0dc', hemiGround: '#4a5048', hemiI: 1.0, sunI: 1.0, sunColor: '#e0e4ec', sunDir: [-.4, 1, .6], exposure: 1.1, tint: '#e8eef4' },
  hosp: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#eaf4ff', hemiGround: '#8a98a8', hemiI: 1.15, sunI: 1.1, sunColor: '#ffffff', sunDir: [.4, 1, .8], exposure: 1.1, tint: '#f2f8ff' },
  hospN: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#a8c0e0', hemiGround: '#3a4050', hemiI: .8, sunI: .7, sunColor: '#c8d8ff', sunDir: [.4, 1, .8], exposure: 1.1, tint: '#e0e8ff' },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; setDoor(0); embargo.visible = false; tape.forEach(s => s.visible = false); update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
const DZ = -2.6; // stand at the door

// ===================== SHOTS =====================
// 0a — "Un mendigo le pidió a un millonario…" beggar at the mansion door, the rich man in the doorway
const tMil = T(0, 'millonario'), tVas = T(0, 'vaso');
S(0, tVas - .15, 'MS', 'mansion', (t) => {
  only(MS, mend, rico); setDoor(1); mend.set(-.45, .3, DZ + .5); mend.draw({ face: 'sad', facing: 1, look: [.6, .2], armR: [-70, -80], extra: dirty, t });
  rico.set(.45, .3, DZ - .1); rico.draw({ face: 'suspicious', facing: -1, look: [-.6, 0], armL: [20, 10], t });
  cam(v3(0, 1.8, 4.6), v3(0, 1.45, DZ + .2), 46); lens = { focus: 6.8, blur: 4 };
  fx = (t) => { TK.title(t, ['EL VASO', 'DE AGUA'], tVas - .2, ['#ffffff', '#5ac8ff'], 270, 120); F.pill('UN MENDIGO', W / 2 - 170, 600, 58, '#8a6a3a', SEG(0) + .1, t, '#fff', -.05); F.pill('UN MILLONARIO', W / 2 + 160, 700, 58, '#1a2a4a', tMil, t, '#ffd23f', .05); };
});
// 0b — "…solo un vaso de agua…" giant glass close-up
S(tVas - .15, CUT(1), 'MS', 'mansion', (t) => {
  only(MS, mend); mend.set(-.3, .3, DZ + .5); mend.draw({ face: 'worried', facing: 1, look: [.3, .4], armL: [70, 60], armR: [-70, -60], extra: dirty, sticker: 'sweat', stickerK: 1, t });
  cam(v3(-.1, 1.7, DZ + 3.6), v3(-.3, 1.6, DZ + .5), 42); lens = { focus: 3.1, blur: 9 };
  fx = (t) => { glass2d(W / 2 + 230, 780, .9, .75, t, ss(tVas - .1, tVas + .1, t)); X.rays(t, .4 * ss(tVas, tVas + .3, t), W / 2 + 230, 600, '200,235,255'); };
});
// 1a — "y veinte años después," flash-forward: hospital monitor
const tVei = T(1, 'veinte'), tSal = T(1, 'salvó');
S(CUT(1), tSal - .3, 'HP', 'hospN', (t) => {
  only(HP, viejo); drawEcg(t, 1); X.lie(viejo, true, Math.PI / 2); viejo.set(.6, 1.0, -1.3); viejo.draw({ rot: -90, face: 'sleep', facing: 1, armL: [10, 0], armR: [-10, 0], t });
  const k = easeOut(CUT(1), tSal, t); cam(v3(lerp(-2.6, -2.2, k), 2.3, lerp(2.4, 1.6, k)), v3(-1.3, 1.7, -1.6), 44); lens = { focus: 3.2, blur: 6 };
  fx = (t) => { TK.stamp('20 AÑOS DESPUÉS', W / 2, 360, 86, tVei - .05, t, -.05, '#1f6fa8'); };
});
// 1b — "eso le salvó la vida." a glass of water glowing on the hospital tray
S(tSal - .3, CUT(2), 'HP', 'hospN', (t) => {
  only(HP, viejo); drawEcg(t, 1); X.lie(viejo, true, Math.PI / 2); viejo.set(.6, 1.0, -1.3); viejo.draw({ rot: -90, face: 'sleep', facing: 1, t });
  cam(v3(.2, 2.6, 2.2), v3(.4, 1.2, -1.2), 42); lens = { focus: 3.6, blur: 6 };
  fx = (t) => { glass2d(W / 2 + 250, 620, .6, .7, t, ss(tSal - .2, tSal + .1, t)); X.rays(t, .5 * ss(tSal, tSal + .3, t), W / 2 + 250, 460, '200,235,255'); F.pill('LE SALVÓ LA VIDA', W / 2, 360, 70, '#1fa86a', tSal, t); };
});
// 2 — "Era un día de calor terrible." beach promenade, melting heat, thermometer climbing
const tCal = T(2, 'calor');
S(CUT(2), CUT(3), 'CI', 'hot', (t) => {
  only(CI, mend, transe); const k = ss(CUT(2), CUT(3), t), x = lerp(-.7, -.25, k);
  mend.set(x, SY, SW - .2); mend.draw({ face: 'pain', facing: 1, ...E.walkPose(t, .5, .6), lean: 8, extra: dirty, sticker: 'sweat', stickerK: 1, t });
  transe.set(.6, SY, SW + .5); transe.draw({ face: 'puffed', facing: -1, armR: [-150, -40], sticker: 'sweat', stickerK: 1, t });
  cam(v3(lerp(-.3, 0, k), 1.15, SW + 5.4), v3(-.1, 1.75, SW - .4), 46); lens = { focus: 4.6, blur: 6 };
  fx = (t) => { heat(t, 1); sunHot(t, backOut(SEG(2), SEG(2) + .3, t)); thermo(150, 760, ss(SEG(2), tCal + .4, t), t, ss(SEG(2), SEG(2) + .2, t)); F.pill('CALOR TERRIBLE', W / 2, 360, 72, '#e8452c', tCal, t); };
});
// 3a — "El hombre, sucio y cansado," close: dirt, flies, sweat
const tSuc = T(3, 'sucio'), tCan = T(3, 'cansado'), tToc = T(3, 'tocó'), tMan = T(3, 'mansión');
S(CUT(3), tToc - .15, 'CI', 'hot', (t) => {
  only(CI, mend); mend.set(-.4, SY, SW - .2); mend.draw({ face: t > tCan ? 'sad' : 'pain', facing: 1, look: [.2, .4], lean: 10, extra: dirty, sticker: 'sweat', stickerK: 1, blink: t > tCan, t });
  cam(v3(.4, 1.4, SW + 3.0), v3(-.3, 1.85, SW - .2), 42); lens = { focus: 3.1, blur: 10 };
  fx = (t) => { heat(t, .6); F.pill('SUCIO', W / 2 - 180, 400, 66, '#8a6a3a', tSuc, t, '#fff', -.06); F.pill('CANSADO', W / 2 + 170, 520, 66, '#6a5a8a', tCan, t, '#fff', .06);
    for (let i = 0; i < 3; i++) { const [hx, hy] = Q.headTop(mend, .2); const a = t * 5 + i * 2.1; ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx + Math.cos(a) * 110, hy + 60 + Math.sin(a * 1.3) * 50, 7, 0, 7); ctx.fill(); } };
});
// 3b — "tocó la puerta de la mansión." knocking on the big wooden door
S(tToc - .15, CUT(4), 'MS', 'mansion', (t) => {
  only(MS, mend); const kn = Math.max(0, Math.sin((t - tToc) * 22)) * (t > tToc && t < tToc + .8 ? 1 : 0);
  mend.set(-.3, .3, DZ + .6); mend.draw({ back: true, facing: 1, armR: [-150 + kn * 30, -40], armL: [10, 10], t });
  const k = easeOut(tToc - .15, CUT(4), t); cam(v3(lerp(.6, .2, k), lerp(1.4, 2.2, k), lerp(6.4, 4.8, k)), v3(0, 2.4, -2.6), 50); lens = { focus: 5, blur: 4 };
  fx = (t) => { for (let i = 0; i < 3; i++) if (t > tToc + i * .14) TK.sticker('TOC', W / 2 + 140 + i * 40, 820 - i * 90, 70, '#ffffff', tToc + i * .14, t, .1 * (i - 1)); F.pill('LA MANSIÓN', W / 2, 360, 72, '#1a2a4a', tMan, t, '#ffd23f'); };
});
// 4a — "El millonario lo miró de arriba…" the door opens; low angle on the rich man
const tArr = T(4, 'arriba'), tAba = T(4, 'abajo');
S(CUT(4), tAba - .1, 'MS', 'mansion', (t) => {
  only(MS, rico); setDoor(ss(CUT(4) - .2, CUT(4) + .5, t)); rico.set(.1, .3, DZ - .1); rico.draw({ face: 'suspicious', facing: -1, look: [-.3, -.4], armL: [30, 20], armR: [-30, -20], t });
  cam(v3(-.5, .9, DZ + 3.4), v3(.1, 2.0, DZ), 46); lens = { focus: 3.3, blur: 8 };
  fx = (t) => F.pill('EL MILLONARIO', W / 2, 360, 70, '#1a2a4a', SEG(4), t, '#ffd23f');
});
// 4b — "…abajo" tilt down the beggar: bare feet, torn trousers
S(tAba - .1, CUT(5), 'MS', 'mansion', (t) => {
  only(MS, mend); setDoor(1); mend.set(-.3, .3, DZ + .6); mend.draw({ face: 'worried', facing: 1, look: [.4, .3], armL: [30, 30], armR: [-30, -30], extra: dirty, t });
  const k = easeOut(tAba - .2, CUT(5), t); cam(v3(-.1, lerp(2.4, 1.3, k), DZ + 4.0), v3(-.3, lerp(2.1, .9, k), DZ + .6), 44); lens = { focus: 3, blur: 9 };
  fx = (t) => { const [x, y] = TK.toScreen(-.3, 1.1, DZ + .6); ctx.save(); ctx.globalAlpha = .9 * ss(tAba, tAba + .3, t); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10; ctx.setLineDash([24, 18]); ctx.beginPath(); ctx.moveTo(x + 220, y - 420 + (t - tAba) * 300); ctx.lineTo(x + 220, y + 200); ctx.stroke(); ctx.restore(); };
});
// 5 — "y en vez de cerrarle la puerta," door starts closing… and stops
const tCer = T(5, 'cerrarle'), tPue5 = T(5, 'puerta');
S(CUT(5), CUT(6), 'MS', 'mansion', (t) => {
  only(MS, rico, mend); const cl = ss(SEG(5), tPue5, t) * .3 - ss(tPue5 + .1, tPue5 + .4, t) * .3; setDoor(1 - cl);
  rico.set(.4, .3, DZ - .1); rico.draw({ face: t > tPue5 + .1 ? 'think' : 'stern', facing: -1, look: [-.6, 0], armR: [-70, -60], t });
  mend.set(-.5, .3, DZ + .5); mend.draw({ face: 'sad', facing: 1, look: [.6, 0], extra: dirty, t });
  cam(v3(1.6, 1.7, DZ + 5.2), v3(-.1, 1.5, DZ + .1), 44); lens = { focus: 5, blur: 5 };
  fx = (t) => { if (t > tPue5 + .1) TK.sticker('...', W / 2 + 160, 640, 100, '#ffffff', tPue5 + .1, t, .05); F.pill('¿CERRAR LA PUERTA?', W / 2, 360, 62, '#e0261c', tCer - .05, t); };
});
// 6 — "le dio agua, comida y un billete." the gifts pop one by one
const tAgu = T(6, 'agua'), tCom = T(6, 'comida'), tBil = T(6, 'billete');
S(CUT(6), CUT(7), 'MS', 'mansion', (t) => {
  only(MS, rico, mend); setDoor(1); rico.set(.4, .3, DZ - .1); rico.draw({ face: 'smile', facing: -1, look: [-.6, 0], armR: [-70, -70], armL: [70, 70], extra: both(t > tAgu ? glassHand(1) : null, t > tCom ? plateHand : null), t });
  mend.set(-.45, .3, DZ + .5); mend.draw({ face: t > tBil ? 'awe' : 'happy', facing: 1, look: [.6, 0], extra: dirty, t });
  const k = easeOut(CUT(6), CUT(7), t); cam(v3(lerp(-.2, .1, k), 1.6, lerp(DZ + 4.6, DZ + 4.0, k)), v3(0, 1.55, DZ + .2), 44); lens = { focus: 4, blur: 8 };
  fx = (t) => { glass2d(190, 520, .55, 1, t, backOut(tAgu, tAgu + .2, t)); if (t > tCom) { ctx.save(); const k2 = backOut(tCom, tCom + .2, t); ctx.translate(W / 2, 440); ctx.scale(k2, k2); ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(0, 0, 130, 40, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e8a040'; ctx.beginPath(); ctx.ellipse(-30, -24, 60, 32, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#5ab04a'; ctx.beginPath(); ctx.arc(50, -22, 26, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
    billete(W - 200, 560, .8, backOut(tBil, tBil + .2, t), .12); };
});
// 7 — "El mendigo solo le dijo:" close on the beggar, glass in hand
S(CUT(7), CUT(8), 'MS', 'mansion', (t) => {
  only(MS, mend); setDoor(1); mend.set(-.5, .3, DZ + .5); mend.draw({ face: 'sad', facing: 1, look: [.6, .2], armR: [-80, -70], extra: both(dirty, glassHand(.3)), t });
  cam(v3(-1.0, 1.7, DZ + 3.4), v3(-.4, 1.75, DZ + .5), 40); lens = { focus: 3, blur: 10 };
});
// 8 — "«Nunca voy a olvidar su cara»." speech bubble + memory polaroid of the rich man's face
const tNun = T(8, 'nunca'), tCar = T(8, 'cara');
S(CUT(8), CUT(9), 'MS', 'mansion', (t) => {
  only(MS, mend, rico); setDoor(1); rico.set(.45, .3, DZ - .1); rico.draw({ face: 'content', facing: -1, look: [-.5, 0], t });
  mend.set(-.45, .3, DZ + .5); mend.draw({ face: 'determined', facing: 1, look: [.6, 0], armR: [-80, -70], extra: both(dirty, glassHand(.1)), sticker: 'tear', stickerK: 1, t });
  cam(v3(-.4, 1.8, DZ + 4.6), v3(0, 1.6, DZ + .2), 44); lens = { focus: 4.5, blur: 8 };
  fx = (t) => { X.speech('NUNCA VOY A OLVIDAR\nSU CARA', W / 2, 400, 58, tNun - .05, t, { tail: -1 }); polaroid(rico, W / 2 + 250, 760, .6, backOut(tCar, tCar + .25, t), .08); };
});
// 9 — "Pasaron veinte años." years flying on the mansion; palms grow; the beggar is gone
const tPas = T(9, 'pasaron'), tA20 = T(9, 'años');
S(CUT(9), CUT(10), 'MS', 'mansion', (t) => {
  only(MS); const k = ss(SEG(9), SEGE(9) + .1, t); setDoor(0);
  cam(v3(lerp(-3, 3, k), lerp(2, 4.5, k), 10.5), v3(0, 3, -3), 50); lens = { focus: 12, blur: 2 };
  fx = (t) => { TK.counterYear(Math.round(lerp(2005, 2025, k)), W / 2, 520, ss(SEG(9) - .1, SEG(9) + .1, t), 1 + .06 * Math.sin(t * 20) * (k < 1)); F.wind(t, .5 * (1 - k * .5), 1, 30); F.pill('20 AÑOS DESPUÉS', W / 2, 340, 70, '#1f6fa8', tA20, t); };
});
// 10 — "El millonario lo perdió todo" the mansion seized, grey sky, money blowing away
const tTod = T(10, 'todo');
S(CUT(10), CUT(11), 'MS', 'gris', (t) => {
  only(MS, viejo); X.lie(viejo, false); embargo.visible = true; tape.forEach(s => s.visible = true);
  viejo.set(.2, .3, .6); viejo.draw({ face: 'crying', facing: -1, look: [-.2, -.5], armL: [150, -20], armR: [-150, 20], t });
  const k = easeOut(CUT(10), CUT(11), t); cam(v3(lerp(1.2, .8, k), 1.9, lerp(6.4, 5.4, k)), v3(0, 2.3, -.6), 48); lens = { focus: 5, blur: 4 };
  fx = (t) => { G3.bills(t, SEG(10) + .1, 14, { up: true }); TK.stamp('LO PERDIÓ TODO', W / 2, 360, 84, tTod - .05, t, -.06, '#e0261c'); };
});
// 11 — "y cayó gravemente enfermo." in the hospital bed, monitor weak
const tEnf = T(11, 'enfermo');
S(CUT(11), CUT(12), 'HP', 'hosp', (t) => {
  only(HP, viejo); drawEcg(t, 1); X.lie(viejo, true, Math.PI / 2); viejo.set(.6, 1.0, -1.3); viejo.draw({ rot: -90, face: 'pain', facing: 1, armL: [30, 10], armR: [-10, 0], sticker: 'sweat', stickerK: 1, t });
  const k = easeOut(CUT(11), CUT(12), t); cam(v3(lerp(2.6, 2.0, k), 2.4, lerp(3.4, 2.8, k)), v3(.4, 1.2, -1.3), 44); lens = { focus: 3.6, blur: 6 };
  fx = (t) => { F.pill('GRAVEMENTE ENFERMO', W / 2, 360, 62, '#e0261c', tEnf - .1, t); };
});
// 12 — "Nadie quería atenderlo." reception: the receptionist and the nurse turn away
S(CUT(12), CUT(13), 'REC', 'hosp', (t) => {
  only(REC, viejo, recep, enf); X.lie(viejo, false); viejo.set(-.75, 0, .7); viejo.draw({ face: 'worried', facing: 1, look: [.6, 0], lean: 12, armR: [-90, -40], t });
  recep.set(.5, 0, -1.8); recep.draw({ face: 'bored', facing: -1, back: t > SEG(12) + .5, armL: [20, 10], t }); enf.set(1.0, 0, .2); enf.draw({ face: 'stern', facing: -1, back: t > SEG(12) + .2, t });
  cam(v3(-.2, 1.9, 4.6), v3(.1, 1.45, -.2), 46); lens = { focus: 4.4, blur: 5 };
  fx = (t) => { TK.stamp('NADIE', W / 2, 360, 120, T(12, 'nadie') - .05, t, -.06, '#3a3e48'); for (const [i, x] of [[0, 760], [1, 900]]) TK.sticker('✗', x, 620 + i * 80, 90, '#e0261c', SEG(12) + .3 + i * .2, t, .1); };
});
// 13 — "No tenía cómo pagar." the empty wallet + the bill total
const tPag = T(13, 'pagar');
S(CUT(13), CUT(14), 'REC', 'hosp', (t) => {
  only(REC, viejo); viejo.set(-.3, 0, .2); viejo.draw({ face: 'sad', facing: 1, look: [.2, .7], armL: [60, 60], armR: [-60, -60], t });
  cam(v3(.3, 1.7, 2.9), v3(-.2, 1.5, .2), 42); lens = { focus: 2.8, blur: 10 };
  fx = (t) => { ctx.save(); const k = backOut(SEG(13), SEG(13) + .25, t); ctx.translate(W / 2 + 200, 720); ctx.rotate(.1); ctx.scale(k, k); ctx.fillStyle = '#6a3a22'; ctx.strokeStyle = INK; ctx.lineWidth = 9; E.roundRect(-150, -100, 300, 200, 26); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3a1a10'; E.roundRect(-120, -70, 240, 60, 14); ctx.fill(); ctx.restore(); if (t > SEG(13) + .3) { for (let i = 0; i < 3; i++) { const y = 700 + ((t - SEG(13)) * 120 + i * 30) % 140; ctx.fillStyle = 'rgba(200,190,170,.7)'; ctx.beginPath(); ctx.arc(W / 2 + 160 + i * 40, y, 8, 0, 7); ctx.fill(); } }
    F.pill('$ 48.600', W / 2, 360, 80, '#e0261c', tPag - .05, t); };
});
// 14a — "Hasta que entró el médico jefe…" the door swings open, backlight, the chief doctor steps in
const tMed = T(14, 'médico'), tJef = T(14, 'jefe'), tHos = T(14, 'hospital');
S(CUT(14), tJef + .1, 'HP', 'hosp', (t) => {
  only(HP, doc); drawEcg(t, 1); const op = ss(CUT(14), SEG(14) + .4, t); HR.door.rotation.y = -Math.PI / 2 - op * 1.2;
  const k = ss(SEG(14) + .2, tJef, t); doc.set(lerp(5.4, 3.8, k), 0, 1.3); doc.draw({ face: 'stern', facing: -1, ...E.walkPose(t, .6, k < 1 ? .6 : 0), t });
  cam(v3(-.6, 1.5, 4.6), v3(3.6, 1.6, 1.2), 44); lens = { focus: 5.6, blur: 5 };
  fx = (t) => { const [x, y] = TK.toScreen(4.9, 1.4, 1.2); X.rays(t, .55 * op, x, y - 300, '255,250,230'); F.pill('EL MÉDICO JEFE', W / 2, 360, 70, '#1f6fa8', tMed, t); };
});
// 14b — "…del hospital." hero shot: labcoat, badge
S(tJef + .1, CUT(15), 'HP', 'hosp', (t) => {
  only(HP, doc); drawEcg(t, 1); HR.door.rotation.y = -Math.PI / 2 - 1.2; doc.set(3.2, 0, 1.1); doc.draw({ face: 'determined', facing: -1, look: [-.5, 0], armL: [20, 10], armR: [-20, -10], t });
  cam(v3(2.6, .9, 3.6), v3(3.2, 1.9, 1.1), 44); lens = { focus: 2.6, blur: 10 };
  fx = (t) => { const [x, y] = TK.toScreen(3.0, 1.5, 1.15); ctx.save(); const k = backOut(tHos - .1, tHos + .15, t); ctx.translate(x - 40, y); ctx.scale(k, k); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 6; E.roundRect(-70, -30, 140, 60, 10); ctx.fill(); ctx.stroke(); TK.text(ctx, 'JEFE', 0, 2, 34, '#1f6fa8'); ctx.restore(); };
});
// 15 — "Lo miró fijamente…" eye-line close-ups: doctor → patient
S(CUT(15), CUT(16), 'HP', 'hosp', (t) => {
  only(HP, doc, viejo); drawEcg(t, 1); X.lie(viejo, true, Math.PI / 2); viejo.set(.6, 1.0, -1.3); viejo.draw({ rot: -90, face: 'worried', facing: 1, look: [.5, 0], t });
  doc.set(1.6, 0, .2); doc.draw({ face: 'suspicious', facing: -1, look: [-.6, -.4], t });
  cam(v3(2.4, 2.0, 2.4), v3(1.4, 1.75, .2), 40); lens = { focus: 2.2, blur: 12 };
  fx = (t) => { const [x, y] = Q.headTop(doc, .3); ctx.save(); ctx.globalAlpha = ss(SEG(15), SEG(15) + .3, t) * .8; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.setLineDash([18, 16]); ctx.lineDashOffset = -t * 120; ctx.beginPath(); ctx.moveTo(x - 60, y + 40); ctx.lineTo(x - 520, y + 320); ctx.stroke(); ctx.restore(); };
});
// 16 — "y le dijo:" two-shot at the bed
S(CUT(16), CUT(17), 'HP', 'hosp', (t) => {
  only(HP, doc, viejo); drawEcg(t, 1); X.lie(viejo, true, Math.PI / 2); viejo.set(.6, 1.0, -1.3); viejo.draw({ rot: -90, face: 'worried', facing: 1, t });
  doc.set(1.5, 0, .2); doc.draw({ face: 'content', facing: -1, look: [-.6, -.4], armL: [40, 30], t });
  cam(v3(.2, 2.2, 4.2), v3(.9, 1.35, -.5), 46); lens = { focus: 4, blur: 6 };
});
// 17a — "«Usted me dio agua…" the sepia memory: the young rich man handing the glass
const tUst = T(17, 'usted'), tCua = T(17, 'cuando'), tAbr = T(17, 'abría');
S(CUT(17), tCua - .1, 'MS', 'mansion', (t) => {
  only(MS, rico, mend); setDoor(1); rico.set(.4, .3, DZ - .1); rico.draw({ face: 'smile', facing: -1, look: [-.6, 0], armR: [-70, -70], extra: glassHand(1), t });
  mend.set(-.45, .3, DZ + .5); mend.draw({ face: 'awe', facing: 1, look: [.6, 0], extra: dirty, t });
  const k = easeOut(CUT(17), tCua, t); cam(v3(lerp(.3, 0, k), 1.6, lerp(DZ + 4.8, DZ + 4.1, k)), v3(0, 1.55, DZ + .2), 44); lens = { focus: 3.2, blur: 9 };
  fx = (t) => { TK.sepiaFrame(t, CUT(17)); X.speech('USTED ME DIO AGUA…', W / 2, 380, 60, tUst - .05, t, { tail: 1 }); };
});
// 17b — "…cuando nadie me abría la puerta»." back in the room; the patient recognises him; door slams in memory
S(tCua - .1, CUT(18), 'HP', 'hosp', (t) => {
  only(HP, doc, viejo); drawEcg(t, 0); X.lie(viejo, true, Math.PI / 2); viejo.set(.6, 1.0, -1.3); viejo.draw({ rot: -90, face: t > tAbr ? 'shock' : 'worried', facing: 1, mouthOpen: t > tAbr ? .6 : 0, sticker: t > tAbr ? 'tear' : null, stickerK: 1, t });
  doc.set(1.5, 0, .2); doc.draw({ face: 'content', facing: -1, look: [-.6, -.4], sticker: 'tear', stickerK: ss(tAbr, tAbr + .4, t), t });
  const k = easeOut(tCua - .1, CUT(18), t); cam(v3(lerp(.4, .7, k), lerp(2.3, 2.1, k), lerp(3.9, 3.3, k)), v3(.9, 1.35, -.6), 46); lens = { focus: 3, blur: 8 };
  fx = (t) => { X.speech('…CUANDO NADIE ME\nABRÍA LA PUERTA', W / 2, 380, 56, tCua - .05, t, { tail: 1 }); polaroid(rico, 230, 820, .55, backOut(tAbr - .1, tAbr + .2, t), -.1, 1); };
});
// 18 — "Y la cuenta del hospital apareció con una nota:" the bill on the tray, a folded note on top
const tCue = T(18, 'cuenta'), tNot = T(18, 'nota');
S(CUT(18), CUT(19), 'HP', 'hosp', (t) => {
  only(HP, viejo); drawEcg(t, 0); X.lie(viejo, true, Math.PI / 2); viejo.set(.6, 1.0, -1.3); viejo.draw({ rot: -90, face: 'awe', facing: 1, t });
  const k = easeOut(CUT(18), CUT(19), t); cam(v3(-.3, lerp(2.6, 2.4, k), lerp(2.4, 1.9, k)), v3(-.5, 1.0, .5), 42); lens = { focus: 1.8, blur: 10 };
  fx = (t) => { hospBill(W / 2, 820, .9, backOut(tCue - .05, tCue + .25, t), 0, t); G3.noteCard(W / 2 + 120, 640, 400, ['Para usted'], backOut(tNot, tNot + .25, t), 1, { size: 56, rot: .08 }); };
});
// 19 — "«Pagada hace veinte años…" PAGADA stamp slams on the bill
const tPga = T(19, 'pagada');
S(CUT(19), CUT(20), 'HP', 'hosp', (t) => {
  only(HP); drawEcg(t, 0); cam(v3(-.5, 2.5, 1.9), v3(-.6, 1.0, .5), 42); lens = { focus: 1.6, blur: 12 };
  fx = (t) => { hospBill(W / 2, 800, .92, 1, ss(tPga - .05, tPga + .15, t), t); if (t > tPga && t < tPga + .12) E.flash(.4); G3.noteCard(W / 2, 300, 600, ['Pagada hace', '20 años…'], 1, ss(SEG(19), SEGE(19), t), { size: 56, rot: -.03, ratio: .5 }); };
});
// 20 — "con un vaso de agua»." the glass of water on top of the paid bill; warm rays; end
const tVa2 = T(20, 'vaso');
S(CUT(20), END, 'HP', 'hosp', (t) => {
  only(HP, viejo, doc); drawEcg(t, 0); X.lie(viejo, true, Math.PI / 2); viejo.set(.6, 1.0, -1.3); viejo.draw({ rot: -90, face: 'crying', facing: 1, sticker: 'tear', stickerK: 1, t });
  doc.set(1.5, 0, .2); doc.draw({ face: 'content', facing: -1, look: [-.6, -.4], armL: [60, 40], t });
  const e = easeOut(CUT(20), END, t); cam(v3(lerp(-.4, -1.0, e), lerp(2.4, 2.9, e), lerp(3.6, 5.0, e)), v3(.8, 1.3, -.8), 46); lens = { focus: 4.4, blur: 6 };
  fx = (t) => { X.rays(t, .6 * ss(tVa2, tVa2 + .4, t), W / 2 + 240, 300, '200,235,255'); glass2d(W / 2 + 240, 560, .7 * backOut(tVa2 - .1, tVa2 + .2, t), .8, t, ss(tVa2 - .1, tVa2 + .05, t)); G3.noteCard(W / 2 - 60, 950, 560, ['…con un vaso', 'de agua'], ss(SEG(20) - .1, SEG(20) + .1, t), ss(SEG(20), SEGE(20), t), { size: 60, rot: .03 }); TK.blackout(ss(END - .5, END, t)); };
});

E.run({
  duration: END, sets: { CI, MS, HP, REC }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 30); L.cine(shot.set === 'CI' || shot.set === 'MS' ? L.RICKS_DAY : L.RICKS); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true, amp: 2.4, period: 1.2 } }, xfade: 3 / 30,
});
