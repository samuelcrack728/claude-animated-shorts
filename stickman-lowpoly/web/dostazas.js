// EL SEGUNDO CAFÉ — guion del usuario (historia con giro, 2026-12-23), cartoon 3D, cuerpo v2, cámara y grado RicksClips
// medidos (encuadre keep), narrador Jorge, 60 fps.
// Escenarios: café de esquina verde y ladrillo con ventanal a la ciudad nevada, el mismo café en sepia 30 años antes, y la calle con nieve.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as G3 from './giro3.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
const { T, CUT, SEG, SEGE, WD, WJ } = await K.timing('dostazas'); const END = WJ.duration + .5;

// ---------- snowy street ----------
const CT = TK.city({ kind: 'nieve', seed: 11, pal: ['#e0604a', '#4a86d0', '#f4cc80', '#e08a4a', '#8a6ac0', '#3aa8a0'] }), CI = CT.G; const SY = .25, SW = -5.8;
// ---------- the corner café ----------
const CF = new THREE.Group();
{ const fl = L.pbox(14, .2, 12, '#b87a48', 'wood', { scale: .8 }); fl.position.y = -.1; CF.add(fl);
  const br = '#d8745a'; for (const [w, h, x, y] of [[4.2, 6, -4.7, 3], [5.2, 6, 4.2, 3], [4.2, 1.3, -.5, .65], [4.2, 1.7, -.5, 5.15]]) { const b = L.pbox(w, h, .2, br, 'brick', { scale: .35 }); b.position.set(x, y, -3); CF.add(b); }
  for (const s of [-1, 1]) { const b = L.pbox(.2, 6, 12, '#2f8f7c', 'plaster', { scale: .5 }); b.position.set(s * 5.4, 3, 2); CF.add(b); }
  const wn = L.pbox(14, 1.15, .1, '#1f7a68', 'wood', { scale: .6 }); wn.position.set(0, .57, -2.86); CF.add(wn); const rl = L.pbox(14, .1, .16, '#f4e8d0', 'wood'); rl.position.set(0, 1.2, -2.84); CF.add(rl);
  const fr = '#f4e8d0'; for (const [w, h, x, y] of [[4.4, .14, -.5, 1.32], [4.4, .14, -.5, 4.3], [.14, 3, -2.6, 2.8], [.14, 3, 1.6, 2.8], [.09, 3, -.5, 2.8], [4.2, .09, -.5, 3.3]]) { const b = L.pbox(w, h, .16, fr, 'wood'); b.position.set(x, y, -2.88); CF.add(b); } }
const winB = TK.board(512, 360, 4.4, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8fbce8'); gr.addColorStop(1, '#f0f6ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); E.srand(4);
  for (let i = 0; i < 8; i++) { const x = i * 68 - 14, hh = E.rr(120, 230); g.fillStyle = ['#7a94c0', '#c88a8a', '#8ab0a8', '#d8b888'][i % 4]; g.fillRect(x, h - hh, 60, hh); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(x - 5, h - hh - 12, 70, 20, 9); g.fill(); for (let a = 0; a < 2; a++) for (let c = 0; c < 4; c++) { g.fillStyle = (a + c + i) % 3 ? '#ffe9a0' : '#5a6a8a'; g.fillRect(x + 10 + a * 26, h - hh + 24 + c * 38, 15, 20); } }
  g.fillStyle = '#ffffff'; g.fillRect(0, h - 34, w, 34); for (let i = 0; i < 90; i++) { g.beginPath(); g.arc(E.rr(0, w), E.rr(0, h), E.rr(2, 5), 0, 7); g.fill(); } }, { glow: true });
winB.position.set(-.5, 2.8, -3.05); CF.add(winB);
const counter = new THREE.Group(); counter.position.set(3.4, 0, -1.7); CF.add(counter);
{ const b = L.rbox(3.4, 1.05, .8, .04, '#1f6a7a', 'wood'); b.position.y = .52; counter.add(b); const tp = L.rbox(3.6, .08, .95, .03, '#f4e8d0', 'stone'); tp.position.y = 1.09; counter.add(tp);
  const mc = L.rbox(.8, .7, .5, .08, '#d8363a', 'metal', { metal: .2, rough: .3 }); mc.position.set(.7, 1.48, -.1); counter.add(mc); const m2 = L.rbox(.86, .12, .56, .04, '#e8ecf2', 'metal', { metal: .3 }); m2.position.set(.7, 1.86, -.1); counter.add(m2);
  for (let i = 0; i < 4; i++) { const c = L.pmesh(new THREE.CylinderGeometry(.07, .05, .1, 14), L.paint('#ffffff', 'grain')); c.position.set(-.9 + i * .2, 1.18, .1); counter.add(c); } }
const menu = TK.board(420, 300, 1.7, (g, w, h) => { g.fillStyle = '#1c2a2a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e0b060'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); TK.text(g, 'LA ESQUINA', w / 2, 80, 52, '#ffffff'); TK.text(g, 'café · pan', w / 2, 165, 44, '#ffd23f'); g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, 235, 24, 0, 3.14); g.closePath(); g.stroke(); });
menu.position.set(3.3, 3.1, -2.86); CF.add(menu);
for (const x of [-1.9, .0, 2.6]) { const c = L.pmesh(new THREE.CylinderGeometry(.012, .012, 1.9, 6), L.paint('#2a2a30', 'metal')); c.position.set(x, 4.9, -1.3); CF.add(c); const s = L.pmesh(new THREE.ConeGeometry(.42, .36, 24, 1, true), L.paint('#f2a93a', 'metal', { side: THREE.DoubleSide, metal: .1, emissive: '#c86a10', ei: .35 })); s.position.set(x, 3.95, -1.3); CF.add(s); const b = new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff2c0', toneMapped: false })); b.position.set(x, 3.8, -1.3); CF.add(b); }
const lt = new THREE.PointLight('#ffd8a0', 9, 12, 1.4); lt.position.set(0, 3.6, .9); CF.add(lt);
// the table and its two chairs
const tb = L.pmesh(new THREE.CylinderGeometry(.82, .82, .08, 40), L.paint('#f4e4c4', 'wood', { scale: .8 })); tb.position.y = .8; CF.add(tb); const rim = L.pmesh(new THREE.TorusGeometry(.82, .045, 8, 48), L.paint('#8a4a28', 'wood')); rim.rotation.x = Math.PI / 2; rim.position.y = .8; CF.add(rim);
{ const l = L.pmesh(new THREE.CylinderGeometry(.07, .1, .78, 16), L.paint('#3a3a44', 'metal')); l.position.y = .39; CF.add(l); const f = L.pmesh(new THREE.CylinderGeometry(.42, .46, .06, 28), L.paint('#3a3a44', 'metal')); f.position.y = .03; CF.add(f); }
const chair = (x) => { const g = new THREE.Group(); g.position.set(x, 0, -.5); CF.add(g); const s = L.rbox(.62, .08, .56, .04, '#d8363a', 'grain'); s.position.y = .5; g.add(s); for (const a of [-1, 1]) for (const b of [-1, 1]) { const l = L.pmesh(new THREE.CylinderGeometry(.03, .03, .5, 8), L.paint('#6a3a20', 'wood')); l.position.set(a * .25, .25, b * .22); g.add(l); }
  const bk = L.rbox(.62, .5, .07, .05, '#d8363a', 'grain'); bk.position.set(0, 1.18, -.26); g.add(bk); for (const a of [-1, 1]) { const l = L.pmesh(new THREE.CylinderGeometry(.03, .03, .95, 8), L.paint('#6a3a20', 'wood')); l.position.set(a * .26, .95, -.28); g.add(l); } return g; };
chair(-1.0); const chR = chair(1.0);
const mkCup = (x, z = .1) => { const g = new THREE.Group(); g.position.set(x, .85, z); CF.add(g); const w = L.paint('#ffffff', 'grain'), p = L.pmesh(new THREE.CylinderGeometry(.2, .15, .02, 28), w); p.position.y = .01; g.add(p); const c = L.pmesh(new THREE.CylinderGeometry(.13, .09, .17, 24), w); c.position.y = .11; g.add(c); const band = L.pmesh(new THREE.CylinderGeometry(.124, .112, .04, 24), L.paint('#d8363a', 'grain')); band.position.y = .13; band.scale.setScalar(1.02); g.add(band); const k = new THREE.Mesh(new THREE.CircleGeometry(.112, 24), new THREE.MeshBasicMaterial({ color: '#5a2e14' })); k.rotation.x = -Math.PI / 2; k.position.y = .197; g.add(k); const h = L.pmesh(new THREE.TorusGeometry(.05, .017, 8, 18), w); h.position.set(.15, .11, 0); g.add(h); return g; };
const cA = mkCup(-.4), cB = mkCup(.4);
const env3 = TK.board(320, 200, .72, (g, w, h) => { g.fillStyle = '#fbf1d6'; g.fillRect(0, 0, w, h); g.lineWidth = 9; g.strokeStyle = INK; g.strokeRect(5, 5, w - 10, h - 10); g.lineWidth = 5; g.beginPath(); g.moveTo(8, 8); g.lineTo(w / 2, 84); g.lineTo(w - 8, 8); g.stroke(); X.hand(g, 'Laura', w / 2, 142, 70, 1); });
env3.rotation.set(-Math.PI / 2 + .02, 0, .08); env3.position.set(0, .87, .15); CF.add(env3);

// ---------- cast ----------
const hL = '#b8502a';
const viejo = new Toon({ cw: 760, shirt: '#4a6a9a', pants: '#5a5048', outfit: 'sweater', outfitColor: '#e8c060', hat: 'fedora', hatColor: '#7a5a3a', hair: { color: '#f0ece4', style: 'short' }, glasses: true, beard: '#f0ece4', h: 1.7, seed: 41 });
const joven = new Toon({ cw: 760, shirt: '#7a7a84', pants: '#4a4a54', outfit: 'hoodie', hair: { color: '#5a3a24', style: 'messy' }, glasses: true, h: 1.76, seed: 41 }); // the same man, 30 years earlier
const laura = new Toon({ cw: 760, shirt: '#ffcf4a', pants: '#3a4a6a', outfit: 'apron', outfitColor: '#1f7a68', hair: { color: hL, style: 'pigtails' }, h: 1.66, seed: 43 });
const mama = new Toon({ cw: 760, shirt: '#f4f0e8', pants: '#5a3a4a', outfit: 'apron', outfitColor: '#d8363a', hair: { color: hL, style: 'bun' }, hairPin: '#ffd23f', h: 1.68, seed: 47 });
const cast = [viejo, joven, laura, mama];
const only = (set, ...vis) => { chR.visible = true; cA.visible = cB.visible = env3.visible = false; cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); c.sprite.material.opacity = 1; c.shadow.visible = true; }); };
const sit = (c, x, p) => { c.set(x, -.1, -.36); c.shadow.visible = false; c.draw({ legL: [80, -80], legR: [70, -74], ...p }); };
const talk = (t, a, b) => t > a && t < b ? .35 + .65 * Math.abs(Math.sin(t * 27)) : 0;
const mug = (arm = 1) => (g, J) => { const [x, y] = J.arms[arm][2]; g.save(); g.translate(x, y - 10); g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = '#fff'; g.beginPath(); g.arc(34, 0, 17, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-32, -34); g.lineTo(32, -34); g.lineTo(23, 34); g.lineTo(-23, 34); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d8363a'; g.fillRect(-28, -12, 56, 13); g.restore(); };
const letter = (g, J) => { const [x, y] = J.arms[1][2], [a, b] = J.arms[0][2], mx = (x + a) / 2, my = (y + b) / 2; g.save(); g.translate(mx, my + 22); g.fillStyle = '#fbf1d6'; g.lineWidth = 7; g.strokeStyle = INK; g.beginPath(); g.roundRect(-72, -62, 144, 120, 6); g.fill(); g.stroke(); g.lineWidth = 5; g.strokeStyle = '#2a2a6a'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-50, -36 + i * 23); g.lineTo(i === 3 ? 10 : 50, -36 + i * 23); g.stroke(); } g.restore(); };
const tray = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y - 6); g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = '#c8ced8'; g.beginPath(); g.ellipse(0, 0, 86, 14, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; for (const d of [-34, 34]) { g.beginPath(); g.moveTo(d - 24, -54); g.lineTo(d + 24, -54); g.lineTo(d + 17, -8); g.lineTo(d - 17, -8); g.closePath(); g.fill(); g.stroke(); } g.restore(); };
function steam(x, y, t, a = 1, s = 1) { if (a <= 0) return; ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const q = (t * .6 + i * .33) % 1; ctx.globalAlpha = a * Math.sin(q * Math.PI) * .85; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 13 * s; ctx.beginPath(); for (let j = 0; j <= 10; j++) { const yy = -j * 13 * s - q * 90 * s; ctx.lineTo(x + (i - 1) * 32 * s + Math.sin(j * .7 + t * 3 + i * 2) * 13 * s, y + yy); } ctx.stroke(); } ctx.restore(); }
const steamAt = (c, t, a, s) => { const p = c.position, [x, y] = TK.toScreen(p.x, p.y + .22, p.z); steam(x, y, t, a, s); };
function snow(t, a = 1, n = 60) { E.srand(21); ctx.save(); ctx.fillStyle = '#ffffff'; for (let i = 0; i < n; i++) { const v = E.rr(160, 420), x = E.rr(0, W) + Math.sin(t * 1.4 + i) * 40, y = (E.rr(0, H + 80) + t * v) % (H + 80) - 40; ctx.globalAlpha = a * E.rr(.5, 1); ctx.beginPath(); ctx.arc(x, y, E.rr(5, 15), 0, 7); ctx.fill(); } ctx.restore(); }
function receipt(x, y, s, k, t, tPaid) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(.03 + .012 * Math.sin(t * 2)); ctx.scale(s * k, s * k); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.beginPath(); ctx.moveTo(-370, -440); ctx.lineTo(370, -440); ctx.lineTo(370, 420); for (let i = 0; i < 10; i++) { ctx.lineTo(370 - i * 74 - 37, 455); ctx.lineTo(370 - (i + 1) * 74, 420); } ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 11; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#2a4a9a'; ctx.beginPath(); ctx.moveTo(0, -405); ctx.lineTo(90, -365); ctx.lineTo(0, -325); ctx.lineTo(-90, -365); ctx.closePath(); ctx.fill(); ctx.fillRect(-46, -345, 92, 40); TK.text(ctx, 'UNIVERSIDAD', 0, -245, 84, '#1c2a5a');
  ctx.strokeStyle = '#b8bcc8'; ctx.lineWidth = 6; ctx.setLineDash([18, 14]); ctx.beginPath(); ctx.moveTo(-320, -185); ctx.lineTo(320, -185); ctx.stroke(); ctx.setLineDash([]);
  [['Alumna', 'Laura'], ['Carrera', 'completa'], ['Debe', '$ 0']].forEach(([a, b], i) => { TK.text(ctx, a, -320, -120 + i * 92, 56, '#5a6072', { align: 'left', weight: 700 }); TK.text(ctx, b, 320, -120 + i * 92, 62, INK, { align: 'right' }); }); ctx.restore(); if (t > tPaid) TK.stamp('PAGADA', x, y + 270 * s, 150 * s, tPaid, t, -.1, '#1f9a4a'); }

const ENV = {
  cafe: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffeed8', hemiGround: '#7a5a48', hemiI: .92, sunI: 1.4, sunColor: '#fff0d8', sunDir: [.4, 1, .8], exposure: 1.0, tint: '#fff6ea' },
  frio: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#d8e4ff', hemiGround: '#5a5868', hemiI: .9, sunI: 1.1, sunColor: '#e4ecff', sunDir: [.4, 1, .8], exposure: .98, tint: '#eef2ff' },
  nieve: { ...CT.env },
  sepia: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe8c8', hemiGround: '#8a7050', hemiI: .92, sunI: 1.4, sunColor: '#ffd8a0', sunDir: [-.6, .8, .7], exposure: 1.0, tint: '#ffe8c8' },
  sepiaN: { ...CT.env, skyTop: '#8a7a64', skyBot: '#e8d4b0', fog: ['#dcc8a4', 40, 200], hemiSky: '#ffe8c8', hemiGround: '#a89070', sunI: 1.4, sunColor: '#ffd8a0', tint: '#ffe8c8' },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], day: env === 'nieve' || env === 'sepiaN', sepia: env.startsWith('sepia'), update: (t, lt) => { fx = () => {}; update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 42, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
const walk = (t, s = 1, a = 1) => E.walkPose(t, s, a);
const K01 = (a, b, t) => easeOut(a, b, t);

// ===================== SHOTS =====================
// 0 — "Este anciano pedía dos cafés todos los días," Laura serves them; then the two cups
const tDos = T(0, 'dos'), tTo = T(0, 'todos');
S(0, tDos - .1, 'CF', 'cafe', (t) => { only(CF, viejo, laura); cA.visible = true; sit(viejo, -.62, { face: 'content', facing: 1, look: [.4, 0], armL: [60, 40], armR: [30, 40], t });
  chR.visible = false; laura.set(.62, 0, -.75); laura.draw({ face: 'smile', facing: -1, look: [-.4, .2], armL: [62, 30], extra: tray, t }); const k = K01(0, tDos, t); cam(v3(lerp(.5, .1, k), 1.55, lerp(6.0, 5.5, k)), v3(0, 1.4, -.4)); lens = { focus: 4.6, blur: 7 };
  fx = (t) => { steamAt(cA, t, .9, .8); TK.title(t, ['¿PARA QUIÉN ES', 'EL OTRO CAFÉ?'], tDos + 1, ['#ffffff', '#ffd23f'], 200, 96); }; });
S(tDos - .1, tTo - .05, 'CF', 'cafe', (t) => { only(CF); cA.visible = cB.visible = true; const k = K01(tDos - .1, tTo, t); cam(v3(lerp(.5, -.1, k), 1.55, lerp(2.9, 2.5, k)), v3(0, 1.0, .1), 44); lens = { focus: 1.9, blur: 9 };
  fx = (t) => { steamAt(cA, t, 1, 1.1); steamAt(cB, t, 1, 1.1); E.bigText('2', W / 2, 360, 300, { color: '#ffd23f', stroke: INK, scale: backOut(tDos - .05, tDos + .2, t), rot: -.06 }); }; });
S(tTo - .05, CUT(1), 'CF', 'cafe', (t) => { only(CF, viejo); cA.visible = cB.visible = true; sit(viejo, -.75, { face: 'smile', facing: 1, look: [.8, 0], armL: [55, 40], armR: [30, 40], t }); const k = K01(tTo, CUT(1), t); cam(v3(lerp(-.5, .1, k), 1.6, 5.2), v3(0, 1.3, -.4)); lens = { focus: 4.8, blur: 6 };
  fx = (t) => { steamAt(cA, t, .9, .8); steamAt(cB, t, .9, .8); const d = ['LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES'][Math.min(4, Math.floor((t - tTo) / .16))]; F.pill(d, W / 2, 330, 104, '#1f7a68', tTo - .05, t); }; });
// 1 — he drinks only one
S(CUT(1), CUT(2), 'CF', 'cafe', (t) => { only(CF, viejo); cB.visible = true; const d = ss(SEG(1) + .2, SEG(1) + .7, t); sit(viejo, -.35, { face: d > .6 ? 'blissful' : 'content', facing: 1, look: [.3, .2], armL: [lerp(60, 118, d), lerp(40, 52, d)], armR: [30, 40], extra: mug(), t }); const k = K01(CUT(1), CUT(2), t); cam(v3(.15, 1.4, lerp(2.7, 2.2, k)), v3(-.2, 1.24, -.36)); lens = { focus: 2.8, blur: 11 }; });
// 2 — the other one gets cold / the empty chair
const tSil = T(2, 'frente');
S(CUT(2), tSil - .1, 'CF', 'cafe', (t) => { only(CF); cB.visible = true; const k = K01(CUT(2), tSil, t); cam(v3(lerp(1.0, .6, k), 1.45, lerp(1.75, 1.35, k)), v3(.4, .98, .1), 42); lens = { focus: 1.6, blur: 12 };
  fx = (t) => { const c = ss(CUT(2) + .1, tSil - .2, t); steamAt(cB, t, 1 - c, 1.8); ctx.fillStyle = `rgba(90,150,255,${.16 * c})`; ctx.fillRect(0, 0, W, H); }; });
S(tSil - .1, CUT(3), 'CF', 'frio', (t) => { only(CF, viejo); cA.visible = cB.visible = true; sit(viejo, -.78, { face: 'sad', facing: 1, look: [.8, .1], armL: [55, 40], armR: [30, 40], t }); const k = K01(tSil, CUT(3), t); cam(v3(lerp(-.7, .35, k), 1.65, lerp(5.7, 5.3, k)), v3(lerp(.0, .08, k), 1.3, -.4)); lens = { focus: 4.6, blur: 6 };
  fx = (t) => { const [x, y] = TK.toScreen(1.0, 1.6, -.5); ctx.save(); ctx.globalAlpha = ss(T(2, 'silla') - .1, T(2, 'silla') + .15, t); ctx.setLineDash([26, 18]); ctx.lineWidth = 9; ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, 118, 0, 7); ctx.stroke(); ctx.restore(); E.bigText('?', x, y + 5, 170, { color: '#ffffff', stroke: INK, scale: backOut(T(2, 'silla'), T(2, 'silla') + .2, t) }); }; });
// 3 — Laura thought he waited for his wife
const tEsp = T(3, 'esperaba');
S(CUT(3), tEsp - .1, 'CF', 'cafe', (t) => { only(CF, laura); laura.set(2.6, 0, -.95); laura.draw({ face: 'think', facing: -1, look: [-.7, -.1], headTilt: 6, armL: [70, 95], armR: [40, 50], t }); const k = K01(CUT(3), tEsp, t); cam(v3(lerp(3.0, 2.6, k), 1.6, lerp(2.7, 2.3, k)), v3(2.6, 1.5, -.95)); lens = { focus: 3.1, blur: 8 }; fx = (t) => F.pill('LAURA', W / 2, 330, 96, '#1f7a68', T(3, 'laura') - .05, t); });
S(tEsp - .1, CUT(4), 'CF', 'cafe', (t) => { only(CF, viejo); cA.visible = cB.visible = true; sit(viejo, -.62, { face: 'content', facing: 1, look: [.7, 0], armL: [55, 40], armR: [30, 40], t }); const k = K01(tEsp, CUT(4), t); cam(v3(.1, 1.5, lerp(5.5, 5.0, k)), v3(-.06, 1.4, -.4)); lens = { focus: 4.2, blur: 7 };
  fx = (t) => { steamAt(cA, t, .8, .9); TK.thought('heart', W / 2 + 140, 400, 1.5 * backOut(tEsp, tEsp + .25, t), t); }; });
// 4 — she never dared to ask
S(CUT(4), CUT(5), 'CF', 'cafe', (t) => { only(CF, viejo, laura); cA.visible = cB.visible = true; const b = ss(T(4, 'preguntar') - .25, T(4, 'preguntar') + .1, t); sit(viejo, -.72, { face: 'content', facing: 1, look: [.2, .5], armL: [55, 40], armR: [30, 40], t }); chR.visible = false; laura.set(lerp(.5, .72, b), 0, -.95); laura.draw({ face: b > .5 ? 'worried' : 'awe', facing: b > .5 ? 1 : -1, look: [-.5, .2], armL: [lerp(75, 30, b), 40], armR: [20, 110], sticker: b > .5 ? 'sweat' : null, talk: b < .3 ? talk(t, CUT(4), CUT(5)) * .4 : 0, t }); const k = K01(CUT(4), CUT(5), t); cam(v3(lerp(-.4, .1, k), 1.6, lerp(5.6, 5.2, k)), v3(0, 1.4, -.5)); lens = { focus: 4.6, blur: 6 };
  fx = (t) => X.speech('¿Y… su…?', W / 2 + 60, 360, 84, CUT(4) + .15, t, { tail: 1 }); });
// 5 — one Monday he did not come
const tLu = T(5, 'lunes'), tNo = T(5, 'no');
S(CUT(5), tNo - .3, 'CF', 'frio', (t) => { only(CF); const k = K01(CUT(5), tNo, t); cam(v3(lerp(-.7, .1, k), 1.8, lerp(6.4, 5.4, k)), v3(0, 1.4, -.4)); lens = { focus: 5.4, blur: 4 }; fx = (t) => F.pill('LUNES', W / 2, 330, 130, '#2a5a9a', tLu - .1, t); });
S(tNo - .3, CUT(6), 'CF', 'frio', (t) => { only(CF, laura); laura.set(.0, 0, -1.6); laura.draw({ face: 'worried', facing: -1, look: [-.6, .2], armL: [50, 95], armR: [40, 95], sticker: 'sweat', t }); const k = K01(tNo - .3, CUT(6), t); cam(v3(lerp(.6, .1, k), 1.7, lerp(4.6, 3.7, k)), v3(0, 1.28, -.8)); lens = { focus: 5, blur: 4 }; });
// 6 — the envelope with her name
const tNom = T(6, 'nombre');
S(CUT(6), tNom - .3, 'CF', 'cafe', (t) => { only(CF); env3.visible = true; const k = K01(CUT(6), tNom, t); cam(v3(lerp(.5, .05, k), lerp(2.7, 2.35, k), lerp(2.0, 1.4, k)), v3(0, .85, .15), 44); lens = { focus: 1.6, blur: 7 };
  fx = (t) => { const [x, y] = TK.toScreen(0, .9, .15); for (let i = 0; i < 4; i++) F.spark(x + Math.cos(i * 1.7 + .6) * 400, y + Math.sin(i * 1.7 + .6) * 230, 40 * (.6 + .4 * Math.sin(t * 9 + i)), .9, '#fff6c0'); }; });
S(tNom - .3, CUT(7), 'CF', 'cafe', (t) => { only(CF, laura); laura.set(0, 0, -.7); laura.draw({ face: 'shock', facing: 1, look: [0, .7], armL: [38, 84], armR: [-38, -84], extra: (g, J) => { const x = (J.arms[1][2][0] + J.arms[0][2][0]) / 2, y = (J.arms[1][2][1] + J.arms[0][2][1]) / 2; g.save(); g.translate(x, y + 30); g.fillStyle = '#fbf1d6'; g.lineWidth = 7; g.strokeStyle = INK; g.fillRect(-88, -56, 176, 112); g.strokeRect(-88, -56, 176, 112); X.hand(g, 'Laura', 0, 10, 50, 1); g.restore(); }, t }); const k = K01(tNom - .3, CUT(7), t); cam(v3(.1, 1.45, lerp(2.2, 1.7, k)), v3(0, 1.24, -.7)); lens = { focus: 2.6, blur: 11 }; });
// 7 — inside, a letter
S(CUT(7), CUT(8), 'CF', 'cafe', (t) => { only(CF, laura); laura.set(0, 0, -.7); laura.draw({ face: 'awe', facing: 1, look: [0, .7], armL: [38, 84], armR: [-38, -84], extra: letter, t }); const k = K01(CUT(7), CUT(8), t); cam(v3(-.35, 1.5, lerp(2.9, 2.3, k)), v3(0, 1.22, -.7)); lens = { focus: 3.2, blur: 9 }; });
// 8 — thirty years ago he lost everything
const tPer = T(8, 'perdí');
S(CUT(8), tPer - .3, 'CI', 'sepiaN', (t) => { only(CI, joven); joven.set(0, SY, SW + 1.2, SY); joven.draw({ ...walk(t, .9, .7), face: 'sad', facing: 1, look: [.2, .8], headTilt: 8, lean: 6, armL: [15, 10], armR: [-10, 10], t }); const k = K01(CUT(8), tPer, t); cam(v3(lerp(-5.2, -4.6, k), 1.9, -3.2), v3(.2, 1.75, SW + 1.0), 44); lens = { focus: 5, blur: 5 }; fx = (t) => { snow(t, .8, 60); TK.sepiaFrame(t, CUT(8), .8); F.pill('HACE 30 AÑOS', W / 2, 300, 104, '#7a3a14', CUT(8) + .1, t); }; });
S(tPer - .3, CUT(9), 'CF', 'sepia', (t) => { only(CF, joven); sit(joven, 0, { face: 'crying', facing: 1, look: [0, .8], headTilt: 7, armL: [48, 110], armR: [-48, -110], sticker: 'tear', t }); const k = K01(tPer - .3, CUT(9), t); cam(v3(.15, 1.4, lerp(3.2, 2.7, k)), v3(0, 1.25, -.36)); lens = { focus: 3.3, blur: 9 }; fx = (t) => TK.sepiaFrame(t, -1, .8); });
// 9 — a waitress gave him a coffee
S(CUT(9), CUT(10), 'CF', 'sepia', (t) => { only(CF, joven, mama); const g = ss(T(9, 'regaló') - .15, T(9, 'regaló') + .3, t); sit(joven, -.62, { face: g > .6 ? 'awe' : 'sad', facing: 1, look: [.7, -.2], armL: [55, 40], armR: [30, 40], t }); chR.visible = false; mama.set(lerp(1.1, .6, ss(CUT(9), CUT(9) + .6, t)), 0, -.75); mama.draw({ ...(t < CUT(9) + .6 ? walk(t, 1.3, .6) : {}), face: 'smile', facing: -1, look: [-.4, .2], armL: [lerp(40, 82, g), 10], armR: [10, 20], extra: mug(), t }); const k = K01(CUT(9), CUT(10), t); cam(v3(lerp(.5, 0, k), 1.6, lerp(5.5, 4.9, k)), v3(0, 1.38, -.45)); lens = { focus: 4.6, blur: 6 }; fx = (t) => TK.sepiaFrame(t, -1, .7); });
// 10 — "mañana será mejor"
S(CUT(10), CUT(11), 'CF', 'sepia', (t) => { only(CF, mama); mama.set(0, 0, -.8); mama.draw({ face: 'happy', facing: -1, look: [-.2, .1], armL: [40, 100], armR: [30, 40], talk: talk(t, T(10, 'mañana'), CUT(11) - .2), sticker: 'sparkle', t }); const k = K01(CUT(10), CUT(11), t); cam(v3(-.15, 1.45, lerp(3.3, 2.8, k)), v3(0, 1.58, -.8)); lens = { focus: 2.9, blur: 11 }; fx = (t) => { TK.sepiaFrame(t, -1, .6); X.speech('Mañana será\nmejor', W / 2 + 60, 300, 92, T(10, 'mañana') - .1, t); }; });
// 11 — he came back to thank her, but she was gone
const tPero = T(11, 'pero');
S(CUT(11), tPero - .1, 'CF', 'cafe', (t) => { only(CF, viejo); const k = K01(CUT(11), tPero, t); viejo.set(lerp(-.6, 0, k), 0, -.9); viejo.draw({ ...walk(t, 1, .6), face: 'happy', facing: 1, look: [.4, 0], armL: [70, 40], extra: (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y); g.lineWidth = 6; g.strokeStyle = INK; for (const [dx, dy, c] of [[-26, -62, '#ff5a7a'], [24, -66, '#ffd23f'], [0, -88, '#ff8ac0']]) { g.strokeStyle = '#2a8a4a'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 20); g.lineTo(dx, dy); g.stroke(); g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = c; g.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.257; g.moveTo(dx + Math.cos(a) * 14 + 13, dy + Math.sin(a) * 14); g.arc(dx + Math.cos(a) * 14, dy + Math.sin(a) * 14, 13, 0, 7); } g.stroke(); g.fill(); } g.restore(); }, t }); cam(v3(.2, 1.55, lerp(3.2, 2.8, k)), v3(.1, 1.45, -.9)); lens = { focus: 3.6, blur: 8 }; });
S(tPero - .1, CUT(12), 'CF', 'frio', (t) => { only(CF, viejo, mama); const o = 1 - ss(T(11, 'ya') - .15, T(11, 'ya') + .45, t); viejo.set(-.42, 0, -.35); viejo.draw({ face: o < .5 ? 'sad' : 'awe', facing: 1, look: [.8, 0], armL: [20, 10], armR: [-10, 10], t }); mama.set(.55, 0, -1.2); mama.draw({ face: 'smile', facing: -1, look: [-.4, 0], armL: [30, 80], armR: [20, 30], t }); mama.sprite.material.opacity = o * .75; mama.shadow.visible = false; const k = K01(tPero, CUT(12), t); cam(v3(lerp(-.3, .2, k), 1.6, lerp(5.0, 5.3, k)), v3(0, 1.42, -.9)); lens = { focus: 4.8, blur: 6 }; });
// 12 — Laura keeps reading, shaking
S(CUT(12), CUT(13), 'CF', 'cafe', (t) => { only(CF, laura); laura.set(Math.sin(t * 41) * .012, 0, -.7); laura.draw({ face: 'worried', facing: 1, look: [0, .7], armL: [38, 84 + Math.sin(t * 38) * 4], armR: [-38, -84 - Math.sin(t * 38) * 4], extra: letter, sticker: 'shiver', t }); const k = K01(CUT(12), CUT(13), t); cam(v3(.3, 1.45, lerp(2.9, 2.2, k)), v3(0, 1.24, -.7)); lens = { focus: 2.7, blur: 11 }; });
// 13 — the second coffee was always for her
const tPe = T(13, 'para');
S(CUT(13), tPe - .1, 'CF', 'cafe', (t) => { only(CF); cB.visible = true; const k = K01(CUT(13), tPe, t); cam(v3(lerp(.7, .45, k), 1.35, lerp(1.7, 1.25, k)), v3(.4, .98, .1), 42); lens = { focus: 1.5, blur: 12 }; fx = (t) => { steamAt(cB, t, 1, 1.8); const [x, y] = TK.toScreen(.4, 1.05, .1); F.pulse(x, y, t, CUT(13) + .3, '255,210,63', 120, 420); }; });
S(tPe - .1, CUT(14), 'CF', 'cafe', (t) => { only(CF, viejo, mama); cA.visible = cB.visible = true; sit(viejo, -.75, { face: 'blissful', facing: 1, look: [.7, 0], armL: [55, 40], armR: [30, 40], t }); sit(mama, .75, { face: 'happy', facing: -1, look: [-.6, 0], armL: [55, 40], armR: [30, 40], t }); mama.sprite.material.opacity = .72 * ss(tPe - .1, tPe + .45, t); const k = K01(tPe, CUT(14), t); cam(v3(lerp(-.3, 0, k), 1.55, lerp(5.7, 5.2, k)), v3(0, 1.3, -.4)); lens = { focus: 4.5, blur: 6 };
  fx = (t) => { steamAt(cA, t, 1, .8); steamAt(cB, t, 1, .8); const [x, y] = TK.toScreen(.75, 1.3, -.4), a = ss(tPe, tPe + .5, t); const gr = ctx.createRadialGradient(x, y, 30, x, y, 360); gr.addColorStop(0, `rgba(255,230,150,${.45 * a})`); gr.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) F.spark(x + Math.cos(i * 1.3 + t) * 190, y + Math.sin(i * 1.3 + t) * 220, 30 * a, a, '#fff2b0'); }; });
// 14 — "Para tu mamá"
S(CUT(14), CUT(15), 'CF', 'cafe', (t) => { only(CF, laura, mama); laura.set(-.12, 0, -.6); laura.draw({ face: 'crying', facing: 1, look: [0, .3], armL: [40, 120], armR: [-40, -120], sticker: 'tear', stickerK: 1.2, t }); chR.visible = false; mama.set(.5, .1, -1.3); mama.draw({ face: 'content', facing: -1, look: [-.4, .2], armL: [70, 30], armR: [20, 20], t }); mama.sprite.material.opacity = .7 * ss(T(14, 'mamá') - .2, T(14, 'mamá') + .3, t); mama.shadow.visible = false; const k = K01(CUT(14), CUT(15), t); cam(v3(.1, 1.5, lerp(3.1, 2.5, k)), v3(.12, 1.4, -.7)); lens = { focus: 3.3, blur: 9 };
  fx = (t) => { const [x, y] = TK.toScreen(.5, 1.45, -1.3), a = ss(T(14, 'mamá') - .2, T(14, 'mamá') + .3, t); const gr = ctx.createRadialGradient(x, y, 30, x, y, 420); gr.addColorStop(0, `rgba(255,230,150,${.4 * a})`); gr.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); }; });
// 15/16 — the receipt: her university, fully paid
const tPag = T(16, 'pagada'), backd = (t) => { only(CF); cA.visible = cB.visible = true; cam(v3(.2, 1.9, 2.8), v3(0, 1.5, -.6)); lens = { focus: 1.2, blur: 16 }; };
S(CUT(15), CUT(16), 'CF', 'cafe', (t) => { backd(t); fx = (t) => receipt(W / 2, 640, .92 + .04 * (t - CUT(15)), backOut(CUT(15), CUT(15) + .28, t), t, 99); });
S(CUT(16), tPag + .75, 'CF', 'cafe', (t) => { backd(t); fx = (t) => { const z = 1 + .05 * (t - CUT(16)); ctx.save(); ctx.translate(W / 2, 640); ctx.scale(z, z); ctx.translate(-W / 2, -640); receipt(W / 2, 640, 1.0, 1, t, tPag - .05); ctx.restore(); }; });
S(tPag + .75, CUT(17), 'CF', 'cafe', (t) => { only(CF, laura); laura.set(0, Math.abs(Math.sin(t * 9)) * .06, -.7); laura.draw({ face: 'stars', facing: 1, armL: [150, 20], armR: [-150, -20], sticker: 'tear', t }); const k = K01(tPag + .7, CUT(17), t); cam(v3(-.1, 1.4, lerp(3.4, 2.8, k)), v3(0, 1.5, -.7)); lens = { focus: 3.7, blur: 8 }; });
// 17 — "Y una última línea:"
S(CUT(17), CUT(18), 'CF', 'cafe', (t) => { only(CF, laura); laura.set(0, 0, -.7); laura.draw({ face: 'awe', facing: 1, look: [0, .7], armL: [38, 84], armR: [-38, -84], extra: letter, sticker: 'tear', t }); const k = K01(CUT(17), CUT(18), t); cam(v3(.25, 1.5, lerp(2.4, 1.9, k)), v3(0, 1.22, -.7)); lens = { focus: 2.7, blur: 11 }; });
// 18 — "Mañana será mejor": handwriting, then she sits with two coffees
const tEnd = SEGE(18) + .12;
S(CUT(18), tEnd, 'CF', 'cafe', (t) => { backd(t); fx = (t) => G3.noteCard(W / 2, 640, 900 + 40 * (t - CUT(18)), ['Mañana', 'será mejor.'], backOut(CUT(18), CUT(18) + .22, t) * .98, ss(SEG(18), SEGE(18), t), { size: 150, ratio: .72, rot: -.03 + .012 * Math.sin(t * 2) }); });
S(tEnd, END, 'CF', 'cafe', (t) => { only(CF, laura); cA.visible = cB.visible = true; sit(laura, -.6, { face: 'blissful', facing: 1, look: [.6, 0], armL: [55, 40], armR: [30, 40], t }); const k = K01(tEnd, END, t); cam(v3(lerp(.1, -.1, k), 1.55, lerp(5.2, 5.8, k)), v3(-.08, 1.3, -.4)); lens = { focus: 4.6, blur: 5 }; fx = (t) => { steamAt(cA, t, 1, .8); steamAt(cB, t, 1, .8); TK.blackout(ss(END - .3, END, t)); }; });

E.run({
  duration: END, sets: { CF, CI }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, shot.set === 'CF' ? -.5 : p.z - 6), 20); L.cine(shot.day ? L.RICKS_DAY : L.RICKS); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.32); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true, amp: 2.4, period: 1.2 } }, xfade: 3 / 30,
});
