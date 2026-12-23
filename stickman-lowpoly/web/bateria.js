// ¿QUÉ PASARÍA SI LLEVAS UN CELULAR CON 100 % DE BATERÍA A LA ANTIGUA ROMA? — guion del usuario (2026-12-20), cartoon 3D,
// cuerpo v2, cámara y grado RicksClips medidos (encuadre keep), narrador Jorge, 60 fps. Escenario propio: mercado del foro
// romano (templo, Coliseo al fondo, puestos de fruta), calle al anochecer (linterna), salón del César con trono y estandartes.
// Protagonista: chico con hoodie (el mismo de «pizzeria»).
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as HK from './histkit.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
const { T, CUT, SEG, END, WD } = await K.timing('bateria');

// ---------- FORUM MARKET ----------
const FO = new THREE.Group();
{ const g = L.pmesh(new THREE.PlaneGeometry(300, 300), L.paint('#dcc8a2', 'stone', { scale: .35 }), false); g.rotation.x = -Math.PI / 2; FO.add(g);
  const tp = HK.temple(11, 5.5); tp.position.set(-1, 0, -14); FO.add(tp);
  const co = HK.colosseum(16, 10); co.position.set(28, 0, -58); FO.add(co);
  for (const [x, z, w, d, col] of [[-12, -7, 5, 5, '#f0d8b0'], [11, -8, 6, 5, '#e8c8a0'], [-15, -19, 7, 6, '#f4e0c0'], [14, -19, 6, 6, '#ecd0a8'], [-21, -31, 8, 6, '#e8c8a0'], [19, -30, 7, 6, '#f2d4ae']]) {
    const h = TK.house(w, d, col, '#c8603a', 0, { h: 3.4 }); h.position.set(x, 0, z); FO.add(h); }
  for (const [x, z] of [[-6, -5], [6, -5], [-6.5, -9.5], [6.5, -9.5]]) { const c = HK.column(4.4, .3); c.position.set(x, 0, z); FO.add(c); }
  for (const [x, z, s] of [[-9, -3.5, 1.3], [9.5, -3.8, 1.4], [-17, -12, 1.6], [17, -12, 1.5]]) { const p = TK.tree(s, x); p.position.set(x, 0, z); FO.add(p); }
  // fruit stalls with striped awnings
  const stall = (x, z, ry, c1, fruit) => { const st = new THREE.Group(); st.position.set(x, 0, z); st.rotation.y = ry; FO.add(st);
    const ct = L.rbox(2.4, 1.0, .9, .05, '#9a6a3a', 'wood'); ct.position.y = .5; st.add(ct);
    const aw = TK.canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4f0e6' : c1; c.fillRect(i * w / 8, 0, w / 8, h); } });
    const awn = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.2), new THREE.MeshStandardMaterial({ map: aw.t, side: THREE.DoubleSide })); awn.position.set(0, 2.5, .1); awn.rotation.x = -1.0; st.add(awn);
    for (const sx of [-1.2, 1.2]) { const p = L.pbox(.08, 2.6, .08, '#6a4024', 'wood'); p.position.set(sx, 1.3, .4); st.add(p); }
    for (let i = 0; i < 12; i++) { const b = L.pmesh(new THREE.SphereGeometry(.12, 12, 8), L.paint(fruit[i % fruit.length], 'grain', { rough: .6 })); b.position.set(-.95 + (i % 6) * .38, 1.1 + Math.floor(i / 6) * .12, (i % 2) * .18 - .1); st.add(b); } };
  stall(-3.6, -3.4, .3, '#c8262c', ['#e8453c', '#f2a23a', '#7ac83a']); stall(3.8, -3.6, -.3, '#3a7fd8', ['#7a3ad8', '#9a4ad8', '#f2c230']);
  // amphorae
  for (let i = 0; i < 4; i++) { const a = L.pmesh(new THREE.SphereGeometry(.28, 14, 10), L.paint('#c8743a', 'grain')); a.scale.set(1, 1.5, 1); a.position.set(-5.6 + (i % 2) * .5, .42, -1.6 - Math.floor(i / 2) * .5); FO.add(a); }
}
// ---------- STREET AT DUSK (flashlight) : same forum, lit differently — reuse FO with a torch light
const torchL = new THREE.PointLight('#ffb060', 0, 14, 1.6); torchL.position.set(-3, 2.6, -2); FO.add(torchL);
// ---------- CAESAR'S HALL ----------
const PA = new THREE.Group();
{ const fl = L.pbox(24, .2, 26, '#e8e0d0', 'stone', { scale: .5 }); fl.position.y = -.1; PA.add(fl);
  const carpet = L.pbox(2.4, .02, 14, '#9a1a22', 'grain'); carpet.position.set(0, .01, 0); PA.add(carpet);
  const wall = L.pbox(26, 10, .4, '#c8a878', 'plaster'); wall.position.set(0, 5, -8); PA.add(wall);
  for (const x of [-8, -4.5, 4.5, 8]) for (const z of [-5, 0, 5]) { const c = HK.column(7, .5); c.position.set(x, 0, z); PA.add(c); }
  for (const x of [-3, 3]) { const b = TK.board(256, 640, 2.2, (c, w, h) => { c.fillStyle = '#9a1a22'; c.fillRect(0, 0, w, h); c.lineWidth = 12; c.strokeStyle = '#e8c23a'; c.strokeRect(14, 14, w - 28, h - 28); TK.text(c, 'SPQR', w / 2, h * .35, 70, '#ffd23f');
      c.fillStyle = '#e8c23a'; c.beginPath(); c.moveTo(w / 2, h * .5); c.lineTo(w / 2 - 60, h * .62); c.lineTo(w / 2 + 60, h * .62); c.closePath(); c.fill(); }); b.position.set(x, 4.4, -7.7); PA.add(b); }
  for (let i = 0; i < 3; i++) { const s = L.rbox(6 - i * 1.2, .3, 3 - i * .5, .04, '#efe6d2', 'stone'); s.position.set(0, .15 + i * .3, -5.8 + i * .25); PA.add(s); }
  const throne = new THREE.Group(); const seat = L.rbox(1.4, .6, 1, .06, '#f2c230', 'metal', { metal: .6, rough: .3 }); seat.position.y = 1.2; throne.add(seat); const bk = L.rbox(1.4, 2.2, .2, .06, '#7a2a8a', 'grain'); bk.position.set(0, 2.0, -.45); throne.add(bk);
  throne.position.set(0, .3, -5.7); PA.add(throne);
  const pl = new THREE.PointLight('#ffd8a0', 14, 22, 1.4); pl.position.set(0, 5, 1); PA.add(pl); }
const brazier = []; for (const x of [-2.4, 2.4]) { const g = new THREE.Group(); const p = L.pmesh(new THREE.CylinderGeometry(.06, .09, 1.4, 8), L.paint('#6a4a2a', 'wood')); p.position.y = .7; g.add(p); const bowl = L.pmesh(new THREE.CylinderGeometry(.3, .14, .28, 12), L.paint('#f2c230', 'metal', { metal: .6 })); bowl.position.y = 1.5; g.add(bowl); g.position.set(x, 0, -3.2); PA.add(g); brazier.push(g); }

// ---------- cast (body v2) ----------
const yo = new Toon({ shirt: '#2a8ae0', pants: '#2a2f3a', outfit: 'hoodie', hair: { color: '#3a2212', style: 'quiff' }, backpack: '#ffd23f', seed: 3 });
const LK = castLooks('bateria', [{ g: 'f', hat: 0, outfit: false }, { g: 'm', hat: 0, outfit: false }, { g: 'm', age: 'old', hat: 0, outfit: false }, { g: 'f', hat: 0, outfit: false }, { g: 'm', age: 'kid', hat: 0, outfit: false }]);
const ROM = (i, o = {}) => new Toon({ shirt: ['#f4f0e6', '#e8d8b0', '#f0e4c8', '#c8d8f0', '#f4ead0'][i], pants: ['#a8743a', '#7a3a8a', '#4a6a3a', '#c8453c', '#3a5aa8'][i], belt: ['#7a2a8a', '#c8453c', '#3a5aa8', '#e8c23a', '#1fa86a'][i], ...LK[i], build: i === 4 ? 'kid' : 'adult', seed: 80 + i, ...o });
const rom = [0, 1, 2, 3, 4].map(i => ROM(i));
const sold = [0, 1, 2].map(i => new Toon({ shirt: '#c8262c', pants: '#6a4024', hat: 'galea', hatColor: '#c8c8d0', crest: '#d8262c', belt: '#e8c23a', hair: { color: ['#2a1a12', '#6a3a1a', '#1a1410'][i], style: ['short', 'buzz', 'curly'][i] }, beard: i === 1 ? '#3a2214' : null, build: i === 1 ? 'stout' : 'adult', seed: 70 + i }));
const cesar = new Toon({ shirt: '#7a2a8a', pants: '#f4f0e6', collar: '#f4f0e6', belt: '#e8c23a', hat: 'laurel', hatColor: '#6aa83a', hair: { color: '#8a7a6a', style: 'short' }, build: 'stout', h: 1.82, seed: 120 });
const cast = [yo, ...rom, ...sold, cesar];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt, hd = Q.headTop;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
// phone in the front hand (card coords); glow 0..1 lights the screen; beam = flashlight cone
const phoneHand = (glow = 1, beam = 0, i = 1) => (g, J) => { const [x, y] = J.arms[i][2]; g.save(); g.translate(x, y - 20); g.rotate(-.15);
  if (beam > 0) { const gr = g.createLinearGradient(0, 0, 520, -60); gr.addColorStop(0, `rgba(255,250,210,${.85 * beam})`); gr.addColorStop(1, 'rgba(255,250,210,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(10, -10); g.lineTo(560, -220); g.lineTo(560, 120); g.closePath(); g.fill(); }
  if (glow > 0) { const gr = g.createRadialGradient(0, 0, 5, 0, 0, 140); gr.addColorStop(0, `rgba(160,220,255,${.6 * glow})`); gr.addColorStop(1, 'rgba(160,220,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 140, 0, 7); g.fill(); }
  g.beginPath(); g.roundRect(-22, -44, 44, 88, 10); g.fillStyle = '#1e1b24'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.roundRect(-16, -37, 32, 74, 6); g.fillStyle = glow > 0 ? `rgba(120,200,255,${.4 + .6 * glow})` : '#0a0a10'; g.fill(); g.restore(); };
const spear = (up = 1) => (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 15; g.beginPath(); g.moveTo(x - 10 * up, y + 150); g.lineTo(x + 40 * up, y - 330 * up); g.stroke(); g.strokeStyle = '#8a5634'; g.lineWidth = 9; g.stroke();
  const tx = x + 40 * up, ty = y - 330 * up; g.beginPath(); g.moveTo(tx - 16, ty + 8 * up); g.lineTo(tx + 4 * up, ty - 52 * up); g.lineTo(tx + 20, ty + 4 * up); g.closePath(); g.fillStyle = '#d8d8e0'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore(); };
// spear levelled forward (pointing at the hero)
const spearFwd = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 15; g.beginPath(); g.moveTo(x - 160, y + 20); g.lineTo(x + 300, y - 40); g.stroke(); g.strokeStyle = '#8a5634'; g.lineWidth = 9; g.stroke();
  g.beginPath(); g.moveTo(x + 290, y - 58); g.lineTo(x + 360, y - 48); g.lineTo(x + 292, y - 22); g.closePath(); g.fillStyle = '#d8d8e0'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore(); };
const kneel = (k, t, i) => ({ legL: [95 * k, -150 * k], legR: [85 * k, -145 * k], lean: 30 * k, armL: [60 + 70 * k + Math.sin(t * 5 + i) * 15 * k, 30], armR: [-60 - 70 * k - Math.sin(t * 5 + i) * 15 * k, -30] });
const KNEEL_Y = -.42;

// ---------- phone screens ----------
const statusBar = (g, w, k) => { g.fillStyle = '#10131c'; g.fillRect(0, 0, w, 70); TK.text(g, '12:00', 70, 38, 30, '#ffffff'); HK.battery(w - 70, 36, 60, k, { frame: '#ffffff' }); TK.text(g, `${Math.round(k * 100)}%`, w - 150, 38, 28, k > .2 ? '#ffffff' : '#ff3a3a'); };
const homeScr = (k) => (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a2ad8'); gr.addColorStop(1, '#ff5fa2'); g.fillStyle = gr; g.fillRect(0, 0, w, h); statusBar(g, w, k);
  const cols = ['#3fdc6a', '#ffd23f', '#ff3a4a', '#3ad1ff', '#ff8a1a', '#ffffff', '#7a3ad8', '#1fa86a']; for (let i = 0; i < 8; i++) { const x = 70 + (i % 4) * (w - 140) / 3, y = 200 + Math.floor(i / 4) * 140; g.beginPath(); g.roundRect(x - 42, y - 42, 84, 84, 20); g.fillStyle = cols[i]; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
  TK.text(g, `${Math.round(k * 100)}%`, w / 2, h * .66, 120, '#ffffff', { stroke: 10 }); HK.battery(w / 2, h * .8, 200, k, { frame: '#ffffff' }); };
const musicScr = (t) => (g, w, h) => { g.fillStyle = '#1a1030'; g.fillRect(0, 0, w, h); statusBar(g, w, .97); g.beginPath(); g.roundRect(w * .15, 130, w * .7, w * .7, 30); const gr = g.createLinearGradient(0, 130, 0, 130 + w * .7); gr.addColorStop(0, '#ff3a8a'); gr.addColorStop(1, '#ffb020'); g.fillStyle = gr; g.fill();
  TK.text(g, '♪', w / 2, 130 + w * .35, 160, '#ffffff', { stroke: 10 }); for (let i = 0; i < 9; i++) { const bh = 30 + 70 * Math.abs(Math.sin(t * 8 + i * 1.3)); g.fillStyle = '#ffd23f'; g.fillRect(w * .14 + i * w * .08, h * .82 - bh, w * .05, bh); } TK.text(g, '▶ PLAY', w / 2, h * .9, 50, '#ffffff'); };
const lightScr = (on) => (g, w, h) => { g.fillStyle = '#10131c'; g.fillRect(0, 0, w, h); statusBar(g, w, .94); g.beginPath(); g.arc(w / 2, h * .52, w * .26, 0, 7); g.fillStyle = on ? '#ffd23f' : '#3a3f50'; g.fill(); g.lineWidth = 10; g.strokeStyle = '#ffffff'; g.stroke(); TK.text(g, '🔦', w / 2, h * .52, 120, '#ffffff'); TK.text(g, on ? 'ON' : 'OFF', w / 2, h * .8, 60, '#ffffff'); };
const selfieScr = (who, hd, k) => (g, w, h) => { g.fillStyle = '#d8c8a8'; g.fillRect(0, 0, w, h); const B = who.B, sz = 2.0 * B.b; g.drawImage(who.c, who.c.width / 2 - sz / 2, who.top - .25 * B.b, sz, sz, -w * .1, h * .12, w * 1.2, w * 1.2);
  statusBar(g, w, k); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; for (const f of [1 / 3, 2 / 3]) { g.beginPath(); g.moveTo(w * f, 70); g.lineTo(w * f, h); g.stroke(); g.beginPath(); g.moveTo(0, h * f); g.lineTo(w, h * f); g.stroke(); }
  if (hd) { g.beginPath(); g.roundRect(w - 150, 100, 120, 70, 14); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); TK.text(g, 'HD', w - 90, 136, 46, INK); }
  g.beginPath(); g.arc(w / 2, h - 110, 56, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 8; g.strokeStyle = 'rgba(0,0,0,.3)'; g.stroke(); };
const batScr = (k, t) => (g, w, h) => { g.fillStyle = '#0c0e16'; g.fillRect(0, 0, w, h); statusBar(g, w, k); const blink = k < .06 ? (Math.sin(t * 12) > 0 ? 1 : .35) : 1; g.globalAlpha = blink; HK.battery(w / 2, h * .45, w * .6, k, { frame: '#ffffff' }); TK.text(g, `${Math.max(1, Math.round(k * 100))}%`, w / 2, h * .66, 140, k > .2 ? '#ffd23f' : '#ff3a3a', { stroke: 10 }); g.globalAlpha = 1; TK.text(g, 'BATERÍA BAJA', w / 2, h * .8, 46, '#ff3a3a'); };
const dioses = (x, y, s, a, t) => { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; for (let i = 0; i < 3; i++) { const dx = (i - 1) * 120, by = Math.sin(t * 6 + i) * 10; ctx.beginPath(); ctx.arc(dx, -40 + by, 42, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(dx - 30, -70 + by); ctx.lineTo(dx - 15, -100 + by); ctx.lineTo(dx, -78 + by); ctx.lineTo(dx + 15, -100 + by); ctx.lineTo(dx + 30, -70 + by); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.stroke(); for (const ex of [-14, 14]) { ctx.beginPath(); ctx.arc(dx + ex, -44 + by, 6, 0, 7); ctx.fillStyle = INK; ctx.fill(); } ctx.beginPath(); ctx.arc(dx, -28 + by, 12, 0, Math.PI); ctx.lineWidth = 5; ctx.stroke(); } ctx.restore(); };
const outlet = (x, y, s, k) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); E.roundRect(-110, -150, 220, 300, 30); ctx.fillStyle = '#f4f0e6'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); for (const oy of [-60, 60]) { ctx.beginPath(); ctx.arc(0, oy, 50, 0, 7); ctx.fillStyle = '#e4ded0'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); for (const ox of [-18, 18]) { E.roundRect(ox - 6, oy - 20, 12, 30, 5); ctx.fillStyle = INK; ctx.fill(); } } ctx.restore(); };
const rays = (x, y, a, t, col = '255,214,120') => { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.rotate(t * .15); for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI * 2 / 14); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-70, -900); ctx.lineTo(70, -900); ctx.closePath(); ctx.fillStyle = `rgba(${col},${.16 * a})`; ctx.fill(); } ctx.restore(); };
const flame = (x, y, s, t) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, -20, 0, 0, -20, 140); g.addColorStop(0, 'rgba(255,190,90,.6)'); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.fillRect(-140, -160, 280, 280); ctx.globalCompositeOperation = 'source-over';
  for (const [c, k] of [['#ff6a1a', 1], ['#ffd23f', .6]]) { ctx.beginPath(); ctx.moveTo(-28 * k, 0); ctx.bezierCurveTo(-34 * k, -40 * k, -6 * k + Math.sin(t * 14) * 6, -60 * k, 0, -95 * k + Math.sin(t * 11) * 8); ctx.bezierCurveTo(10 * k, -60 * k, 34 * k, -40 * k, 28 * k, 0); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); } ctx.restore(); };
const beam2d = (x, y, z, a) => { const [sx, sy] = TK.toScreen(x, y, z); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createLinearGradient(sx, sy, sx + 900, sy - 120); gr.addColorStop(0, `rgba(255,248,210,${.75 * a})`); gr.addColorStop(1, 'rgba(255,248,210,0)');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 1000, sy - 420); ctx.lineTo(sx + 1000, sy + 260); ctx.closePath(); ctx.fill(); const g2 = ctx.createRadialGradient(sx, sy, 0, sx, sy, 70); g2.addColorStop(0, `rgba(255,255,240,${a})`); g2.addColorStop(1, 'rgba(255,255,240,0)'); ctx.fillStyle = g2; ctx.fillRect(sx - 70, sy - 70, 140, 140); ctx.restore(); };
const blurBg = (a = .55) => { ctx.fillStyle = `rgba(10,8,20,${a})`; ctx.fillRect(0, 0, W, H); };
// battery level over time (100 % at start → 1 % at the question)
const BAT = (t) => t < CUT(9) ? 1 - .06 * (t / CUT(9)) : t < CUT(11) ? .10 : t < CUT(13) ? .05 : .01;

const ENV = {
  day: { skyTop: '#2f86e8', skyBot: '#cfe8ff', fog: ['#e8dcc8', 60, 240], hemiSky: '#d8eaff', hemiGround: '#8a7050', hemiI: 1.2, sunI: 2.6, sunColor: '#fff0d8', sunDir: [-.5, 1, .7], exposure: 1.08, tint: '#ffffff', day: true },
  gold: { skyTop: '#3a6ad8', skyBot: '#ffd8a0', fog: ['#f0c890', 60, 260], hemiSky: '#ffe0b0', hemiGround: '#7a5a3a', hemiI: 1.15, sunI: 2.5, sunColor: '#ffd090', sunDir: [-.7, .7, .6], exposure: 1.1, tint: '#fff4e0' },
  dusk: { skyTop: '#141a4a', skyBot: '#a85a6a', fog: ['#5a3a5a', 40, 200], hemiSky: '#8a7ab8', hemiGround: '#3a2a20', hemiI: .7, sunI: .6, sunColor: '#ff9a6a', sunDir: [-.8, .3, .4], stars: true, exposure: 1.1, tint: '#ffe8e0' },
  hall: { skyTop: '#1a120a', skyBot: '#2a1a0e', fog: null, hemiSky: '#ffd8a0', hemiGround: '#6a4a2a', hemiI: .95, sunI: 1.4, sunColor: '#ffd8a0', sunDir: [.3, .9, .7], exposure: 1.12, tint: '#fff0dc', sky: false },
  dim: { skyTop: '#0a0806', skyBot: '#140c08', fog: null, hemiSky: '#c08a60', hemiGround: '#3a2010', hemiI: .55, sunI: .7, sunColor: '#ff9a50', sunDir: [.3, .9, .7], exposure: 1.0, tint: '#ffd8c0', sky: false },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; torchL.intensity = 0; update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => E.cam(p, l, fov, roll);

// ===================== SHOTS =====================
// 0a — hook: close on the glowing phone in the middle of the market — 100 %
const tRom = T(0, 'roma'), tCel = T(0, 'celular'), tCien = T(0, 'cien');
S(0, tCel + .1, 'FO', 'day', (t) => {
  only(FO, yo, rom[0], rom[1]); yo.set(0, 0, -1.6); yo.draw({ face: 'grin', facing: 1, look: [.4, .4], armL: [120, -70], extra: phoneHand(1), t });
  rom[0].set(-1.2, 0, -2.4); rom[0].draw({ face: 'shock', facing: 1, t }); rom[1].set(1.3, 0, -2.6); rom[1].draw({ face: 'terror', facing: -1, t });
  cam(v3(.3, 1.4, 1.6), v3(0, 1.3, -1.8), 46); lens = { focus: 3.4, blur: 9 };
  fx = (t) => { blurBg(.2); TK.phone(W / 2, 820, 430, homeScr(1), { rot: -.05, scale: backOut(.0, .3, t) }); TK.stamp('ROMA', W / 2, 300, 140, tRom, t, -.08, '#c8262c'); };
});
// 0b — "al cien por ciento…" the Romans gather around, stunned; 100 % pill
S(tCel + .1, CUT(1), 'FO', 'day', (t) => {
  only(FO, yo, rom[0], rom[1], rom[2], rom[3]); yo.set(0, 0, -1.6); yo.draw({ face: 'smug', facing: 1, look: [.4, .2], armL: [150, -40], extra: phoneHand(1), sticker: 'sparkle', stickerK: 1.2, t });
  [[rom[0], -1.3, -2.2, 1], [rom[1], 1.3, -2.4, -1], [rom[2], -.7, -3.2, 1], [rom[3], .8, -3.3, -1]].forEach(([c, x, z, f], i) => { c.set(x, 0, z); c.draw({ face: ['shock', 'awe', 'terror', 'shock'][i], facing: f, look: [-f * .5, .2], blink: bl(t, i), t }); });
  const k = easeOut(tCel + .1, CUT(1), t); cam(v3(lerp(-2.2, -1.4, k), 1.5, lerp(3.4, 2.6, k)), v3(0, 1.4, -2.2), 48); lens = { focus: 4, blur: 6 };
  fx = (t) => { const [x, y] = hd(yo, .2); HK.battery(x + 150, y - 120, 150, 1, { frame: '#ffffff', label: '100%' }); };
});
// 1 — "y en cinco minutos te quieren arrestar!" soldiers march in, 5:00 timer
const tCin = T(1, 'cinco'), tArr = T(1, 'arrestar!');
S(CUT(1), CUT(2), 'FO', 'day', (t) => {
  only(FO, yo, ...sold); yo.set(-.4, 0, -1.4); yo.draw({ face: t > tArr ? 'terror' : 'worried', facing: 1, armL: [120, -70], extra: phoneHand(1), sticker: t > tArr ? 'sweat' : null, stickerK: 1.3, t });
  sold.forEach((s, i) => { const k = (t - CUT(1)) * 1.4; s.set(2.6 + i * .9 - Math.min(k, 1.6), 0, -1.8 - i * .5); s.draw({ face: 'furious', facing: -1, ...E.walkPose(t + i * .2), extra: spear(1), t }); });
  const k = easeOut(CUT(1), CUT(2), t); cam(v3(lerp(.2, .6, k), 1.6, lerp(5.0, 4.4, k)), v3(.2, 1.4, -1.8), 50); lens = { focus: 4, blur: 5 };
  fx = (t) => { Q.stopwatch(220, 560, 110, '5:00', 1 - ss(tCin, CUT(2), t), tCin - .1, t); TK.stamp('¡ARRESTO!', W / 2 + 60, 330, 120, tArr, t, -.08, '#e0261c'); };
});
// 2 — "Pones música…" he taps the screen: music player, notes pour out
S(CUT(2), CUT(3), 'FO', 'day', (t) => {
  only(FO, yo); yo.set(0, 0, -1.4); yo.draw({ face: 'grin', facing: 1, look: [.4, .4], armL: [120, -70], extra: phoneHand(1), t });
  cam(v3(.5, 1.5, 1.4), v3(0, 1.35, -1.4), 44); lens = { focus: 2.8, blur: 10 };
  fx = (t) => { blurBg(.25); TK.phone(W / 2, 800, 420, musicScr(t), { rot: .04, scale: backOut(CUT(2), CUT(2) + .25, t) }); HK.notes(W / 2, 520, t, CUT(2) + .2, 1, 9); F.pill('MÚSICA', W / 2, 1460, 66, '#ff3a8a', CUT(2) + .1, t); };
});
// 3a — "y todos piensan que tienes a los dioses" the whole market falls to its knees
const tDio = T(3, 'dioses'), tPie = T(3, 'piedra.');
S(CUT(3), tPie - .3, 'FO', 'gold', (t) => {
  only(FO, yo, ...rom); yo.set(0, 0, -2.2); yo.draw({ face: 'shock', facing: 1, look: [0, .2], armL: [160, -30], extra: phoneHand(1), t });
  rom.forEach((c, i) => { const k = ss(CUT(3) + .1 + i * .08, CUT(3) + .45 + i * .08, t); const x = [-1.5, -.6, .6, 1.5, 0][i], z = [-.8, -.2, -.3, -.9, .4][i]; c.set(x, KNEEL_Y * k * (i === 4 ? .6 : 1), z); c.draw({ face: 'awe', facing: x < 0 ? 1 : -1, look: [0, -.4], ...kneel(k, t, i), blink: bl(t, i), t }); });
  const k = easeOut(CUT(3), tPie, t); cam(v3(0, lerp(1.2, 1.7, k), lerp(5.4, 4.6, k)), v3(0, 1.1, -1), 52); lens = { focus: 4.4, blur: 5 };
  fx = (t) => { const [x, y] = hd(yo, .4); HK.notes(x + 30, y + 120, t, CUT(3) - .4, .8, 6); rays(x, y + 150, ss(CUT(3), CUT(3) + .4, t), t); };
});
// 3b — "atrapados en una piedra." the phone as a stone with tiny gods trapped inside
S(tPie - .3, CUT(4), 'FO', 'gold', (t) => {
  only(FO, yo, rom[1], rom[2]); yo.set(0, 0, -1.6); yo.draw({ face: 'smug', facing: 1, armL: [150, -30], extra: phoneHand(1), t });
  rom[1].set(-1.0, KNEEL_Y, -1.0); rom[1].draw({ face: 'blissful', facing: 1, ...kneel(1, t, 1), t }); rom[2].set(1.0, KNEEL_Y, -1.1); rom[2].draw({ face: 'awe', facing: -1, ...kneel(1, t, 2), t });
  cam(v3(.2, 1.1, 2.6), v3(0, 1.3, -1.4), 48); lens = { focus: 4, blur: 7 };
  fx = (t) => { blurBg(.2); TK.phone(W / 2, 800, 380, (g, w, h) => { g.fillStyle = '#ffe9a8'; g.fillRect(0, 0, w, h); statusBar(g, w, .96); }, { rot: -.06, scale: backOut(tPie - .3, tPie, t) }); dioses(W / 2, 860, 1.1, ss(tPie - .2, tPie + .1, t), t); TK.stamp('DIOSES EN UNA PIEDRA', W / 2, 330, 80, tPie - .1, t, -.05, '#7a3ad8'); };
});
// 4 — "Prendes la linterna…" dusk alley, the phone's flashlight blazes on
const tLin = T(4, 'linterna…');
S(CUT(4), CUT(5), 'FO', 'dusk', (t) => {
  only(FO, yo); torchL.intensity = 4; const on = t > tLin; yo.set(-1.2, 0, -1.4); yo.draw({ face: on ? 'evil' : 'think', facing: 1, look: [.6, 0], armL: [100, -10], extra: phoneHand(1, on ? 1 : 0), t });
  cam(v3(-.6, 1.5, 2.6), v3(-.4, 1.4, -1.4), 46); lens = { focus: 4, blur: 6 };
  fx = (t) => { if (on) { E.flash(.6 * (1 - ss(tLin, tLin + .25, t)), '255,250,220'); beam2d(-.75, 1.25, -1.4, 1); } TK.phone(W - 260, 640, 260, lightScr(on), { rot: .1, scale: backOut(CUT(4), CUT(4) + .25, t) }); F.pill('LINTERNA', 300, 330, 64, '#1a1a22', CUT(4) + .1, t); };
});
// 5a — "y los soldados creen que robaste" soldiers blinded by the beam, spears levelled
const tSol = T(5, 'soldados'), tFue = T(5, 'fuego'), tJup = T(5, 'júpiter.');
S(CUT(5), tFue - .1, 'FO', 'dusk', (t) => {
  only(FO, yo, sold[0], sold[1]); torchL.intensity = 4; yo.set(-1.3, 0, -1.4); yo.draw({ face: 'scared', facing: 1, armL: [100, -10], extra: phoneHand(1, 1), t });
  sold[0].set(.4, 0, -1.7); sold[0].draw({ face: 'furious', facing: -1, armR: [-90, 40], extra: spearFwd, t }); sold[1].set(1.2, 0, -2.3); sold[1].draw({ face: 'scream', facing: -1, armR: [-90, 40], extra: spearFwd, t });
  const k = easeOut(CUT(5), tFue, t); cam(v3(lerp(2.2, 1.6, k), 1.5, lerp(3.6, 3.0, k)), v3(-.2, 1.4, -1.8), 50); lens = { focus: 3.8, blur: 6 };
  fx = (t) => { beam2d(-.85, 1.25, -1.4, 1); TK.stamp('¡LADRÓN!', W / 2, 330, 120, tSol + .2, t, -.06, '#e0261c'); };
});
// 5b — "el fuego de Júpiter." lightning cracks over the temple, FUEGO DE JÚPITER
S(tFue - .1, CUT(6), 'FO', 'dusk', (t) => {
  only(FO, yo, sold[0], sold[1], sold[2]); torchL.intensity = 4; yo.set(0, 0, -1.8); yo.draw({ face: 'terror', facing: 1, armL: [100, -10], ...{ armR: [-160, -20] }, extra: phoneHand(1, 1), sticker: 'sweat', stickerK: 1.3, t });
  sold.forEach((s, i) => { s.set(-1.6 + i * 1.6 + (i === 1 ? 0 : 0), 0, -.6 + (i === 1 ? .5 : 0)); s.draw({ face: 'furious', facing: i < 1 ? 1 : -1, armR: [-90, 40], extra: spearFwd, t }); });
  cam(v3(0, .9, 4.4), v3(0, 2.2, -4), 56, shake(t, tJup, .8, .5)); lens = { focus: 4.6, blur: 3 };
  fx = (t) => { if (t > tJup - .1) { const a = 1 - ss(tJup, tJup + .5, t); F.bolt(W / 2 - 200, 0, W / 2 + 60, 760, 7, a, 1.4); F.bolt(W / 2 + 260, 0, W / 2 + 120, 640, 3, a * .8, 1); E.flash(.5 * a, '220,230,255'); } TK.stamp('FUEGO DE JÚPITER', W / 2, 330, 88, tFue, t, -.05, '#ffb020'); };
});
// 6 — "Te llevan con el César." escorted down the purple carpet to the throne
const tCes = T(6, 'césar.');
S(CUT(6), CUT(7), 'PA', 'hall', (t) => {
  only(PA, yo, sold[0], sold[1], cesar); const k = (t - CUT(6)); yo.set(0, 0, 2.6 - k * .7); yo.draw({ face: 'worried', facing: -1, look: [0, -.2], ...E.walkPose(t, .8), extra: phoneHand(.6), t });
  sold[0].set(-.9, 0, 3.0 - k * .7); sold[0].draw({ face: 'furious', facing: 1, ...E.walkPose(t + .3, .8), extra: spear(1), t }); sold[1].set(.9, 0, 3.0 - k * .7); sold[1].draw({ face: 'furious', facing: -1, ...E.walkPose(t + .6, .8), extra: spear(1), t });
  cesar.set(0, .75, -5.4); cesar.draw({ face: 'suspicious', facing: 1, look: [0, .3], legL: [80, -80], legR: [70, -80], t });
  cam(v3(.4, 2.2, 7.6), v3(0, 1.6, -1.5), 46); lens = { focus: 7, blur: 3 };
  fx = (t) => { flame(...TK.toScreen(-2.4, 1.75, -3.2), .7, t); flame(...TK.toScreen(2.4, 1.75, -3.2), .7, t); TK.stamp('EL CÉSAR', W / 2, 330, 120, tCes - .1, t, -.06, '#7a2a8a'); };
});
// 7 — "Le haces una selfie…" side by side; flash
const tSel = T(7, 'selfie…');
S(CUT(7), CUT(8), 'PA', 'hall', (t) => {
  only(PA, yo, cesar); yo.set(-.45, .9, -4.6); yo.draw({ face: 'grin', facing: 1, look: [.2, -.3], armR: [-160, -10], armL: [170, 10], extra: phoneHand(1, 0, 0), t });
  cesar.set(.45, .9, -4.8); cesar.draw({ face: t > tSel ? 'shock' : 'suspicious', facing: -1, look: [-.3, -.3], t });
  cam(v3(0, 2.4, -1.6), v3(0, 2.3, -4.7), 50); lens = { focus: 3, blur: 7 };
  fx = (t) => { if (t > tSel + .15) E.flash(.9 * (1 - ss(tSel + .15, tSel + .45, t))); F.pill('SELFIE', W / 2, 330, 72, '#ff3a8a', CUT(7) + .1, t); };
});
// 8a — "¡y se ve la cara por primera vez" the phone screen with Caesar's face, HD
const tCar = T(8, 'cara'), tAlt = T(8, 'alta'), tDef = T(8, 'definición!');
S(CUT(8), tAlt - .1, 'PA', 'hall', (t) => {
  only(PA, cesar); cesar.set(0, .9, -4.8); cesar.draw({ face: 'awe', facing: 1, look: [0, -.2], t });
  cam(v3(.3, 2.2, -1.8), v3(0, 2.2, -4.8), 48); lens = { focus: 3, blur: 10 };
  fx = (t) => { blurBg(.3); TK.phone(W / 2, 820, 470, selfieScr(cesar, false, BAT(t)), { rot: -.04, scale: backOut(CUT(8), CUT(8) + .25, t) }); F.pill('PRIMERA VEZ', W / 2, 330, 70, '#3a7fd8', tCar, t); };
});
// 8b — "en alta definición!" Caesar falls in love with his own face; HD stamp, hearts
S(tAlt - .1, CUT(9), 'PA', 'gold', (t) => {
  only(PA, yo, cesar); cesar.set(.3, .9, -4.7); cesar.draw({ face: 'love', facing: -1, look: [-.3, .3], armL: [150, -50], armR: [-150, 50], sticker: 'hearts', stickerK: 1.4, t }); yo.set(-.8, .9, -4.4); yo.draw({ face: 'smug', facing: 1, armL: [130, -60], extra: phoneHand(1), t });
  const k = easeOut(tAlt, CUT(9), t); cam(v3(lerp(-.6, 0, k), 2.0, lerp(-.8, -1.4, k)), v3(-.1, 2.0, -4.6), 50); lens = { focus: 3.4, blur: 7 };
  fx = (t) => { const [x, y] = hd(cesar, .2); rays(x, y + 120, 1, t); TK.stamp('HD', W / 2 + 230, 520, 150, tAlt, t, -.1, '#ffd23f'); E.bigText('ALTA DEFINICIÓN', W / 2, 330, 84, { color: '#ffffff', stroke: INK, scale: backOut(tDef - .1, tDef + .15, t), rot: -.03 }); };
});
// 9 — "Pero hay un problema:" the battery icon drops to 10 %, red
S(CUT(9), CUT(10), 'PA', 'dim', (t) => {
  only(PA, yo); yo.set(0, .9, -4.4); yo.draw({ face: 'worried', facing: 1, look: [.4, .5], armL: [120, -80], extra: phoneHand(.7), sticker: 'sweat', stickerK: 1.2, t });
  cam(v3(.3, 2.0, -2.6), v3(0, 2.0, -4.4), 44); lens = { focus: 1.8, blur: 10 };
  fx = (t) => { blurBg(.35); TK.phone(W / 2, 820, 430, batScr(BAT(t), t), { rot: .04, scale: backOut(CUT(9), CUT(9) + .2, t) }); TK.stamp('PROBLEMA', W / 2, 330, 120, CUT(9) + .2, t, -.06, '#e0261c'); };
});
// 10 — "no hay enchufes." an outlet with a big NO sign over the marble wall
S(CUT(10), CUT(11), 'PA', 'dim', (t) => {
  only(PA, yo); yo.set(-.6, 0, 1.6); yo.draw({ face: 'crying', facing: 1, look: [.6, 0], armL: [140, -40], extra: phoneHand(.5), t });
  const k = easeOut(CUT(10), CUT(11), t); cam(v3(lerp(-1.6, -1.0, k), 1.6, lerp(5.2, 4.4, k)), v3(.2, 1.6, 1.2), 46); lens = { focus: 3.6, blur: 6 };
  fx = (t) => { outlet(W / 2 + 200, 760, .9, backOut(CUT(10), CUT(10) + .25, t)); HK.noSign(W / 2 + 200, 760, 210, backOut(T(10, 'enchufes.'), T(10, 'enchufes.') + .25, t)); F.pill('SIN ENCHUFES', W / 2, 330, 72, '#e0261c', T(10, 'enchufes.'), t); };
});
// 11 — "Y cuando la pantalla se apague…" Caesar stares, serious; 5 % blinking
S(CUT(11), CUT(12), 'PA', 'dim', (t) => {
  only(PA, yo, cesar); cesar.set(0, .75, -5.4); cesar.draw({ face: 'suspicious', facing: 1, look: [0, .2], legL: [80, -80], legR: [70, -80], t }); yo.set(-.7, 0, -2.8); yo.draw({ face: 'scared', facing: 1, armL: [120, -60], extra: phoneHand(.3 + .3 * Math.sin(t * 14)), sticker: 'sweat', stickerK: 1.3, t });
  const k = easeOut(CUT(11), CUT(12), t); cam(v3(-1.6, lerp(1.5, 1.4, k), lerp(1.6, .8, k)), v3(-.2, 1.8, -4.2), 46); lens = { focus: 4.5, blur: 5 };
  fx = (t) => { flame(...TK.toScreen(-2.4, 1.75, -3.2), .6, t); flame(...TK.toScreen(2.4, 1.75, -3.2), .6, t); const [x, y] = hd(yo, .25); HK.battery(x + 140, y - 100, 140, BAT(t), { frame: '#ffffff', label: `${Math.round(BAT(t) * 100)}%` }); };
});
// 12 — "ya no eres un dios." the screen goes black; Caesar furious, soldiers close in
const tNoD = T(12, 'dios.');
S(CUT(12), CUT(13), 'PA', 'dim', (t) => {
  only(PA, yo, cesar, sold[0], sold[1]); cesar.set(0, .9, -4.6); cesar.draw({ face: 'furious', facing: 1, armR: [-150, 60], t });
  yo.set(-.2, 0, -2.0); yo.draw({ face: 'terror', facing: 1, look: [.2, .5], armL: [120, -60], extra: phoneHand(0), t });
  sold[0].set(-1.4, 0, -1.6); sold[0].draw({ face: 'furious', facing: 1, armR: [-90, 40], extra: spearFwd, t }); sold[1].set(1.2, 0, -1.8); sold[1].draw({ face: 'furious', facing: -1, armR: [-90, 40], extra: spearFwd, t });
  cam(v3(0, 1.8, 2.8), v3(0, 1.6, -2.6), 50, shake(t, tNoD, .6, .4)); lens = { focus: 4.8, blur: 4 };
  fx = (t) => { TK.stamp('YA NO ERES UN DIOS', W / 2, 330, 84, tNoD - .1, t, -.05, '#e0261c'); E.vignette(.6); };
});
// 13 — "¿Tú qué harías con el último uno por ciento?" the phone: 1 %, blinking red
const tUlt = T(13, 'último');
S(CUT(13), CUT(14), 'PA', 'dim', (t) => {
  only(PA, yo); yo.set(0, 0, -2.0); yo.draw({ face: 'think', facing: 1, look: [.4, .5], armL: [120, -80], extra: phoneHand(.3), t });
  cam(v3(.2, 1.4, .2), v3(0, 1.35, -2.0), 44); lens = { focus: 2.2, blur: 10 };
  fx = (t) => { blurBg(.4); TK.phone(W / 2, 820, 450, batScr(.01, t), { rot: -.03, scale: backOut(CUT(13), CUT(13) + .25, t) }); E.bigText('¿QUÉ HARÍAS?', W / 2, 330, 100, { color: '#ffd23f', stroke: INK, scale: backOut(tUlt - .1, tUlt + .15, t), rot: -.03 }); };
});
// 14 — "Te leo en comentarios." the screen dies → black, comment call-to-action
S(CUT(14), END, 'PA', 'dim', (t) => {
  only(PA, yo); yo.set(0, 0, -2.0); yo.draw({ face: 'shock', facing: 1, look: [.4, .5], armL: [120, -80], extra: phoneHand(0), t });
  cam(v3(.2, 1.4, .2), v3(0, 1.35, -2.0), 44); lens = { focus: 2.2, blur: 10 };
  fx = (t) => { blurBg(.4); const off = ss(CUT(14), CUT(14) + .15, t); TK.phone(W / 2, 820, 450, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); if (off < 1) { g.globalAlpha = 1 - off; batScr(.01, t)(g, w, h); g.globalAlpha = 1; } }, { rot: -.03 });
    TK.blackout(.92 * ss(CUT(14) + .2, CUT(14) + .6, t)); HK.commentCTA('TE LEO EN COMENTARIOS', CUT(14) + .3, t, 900); TK.blackout(ss(END - .35, END, t)); };
});

E.run({
  duration: END, sets: { FO, PA }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 34); L.cine(shot.env.day ? L.RICKS_DAY : L.RICKS); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true, amp: 2.4, period: 1.2 } }, xfade: 3 / 30,
});
