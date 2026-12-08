// MI ABUELO NUNCA DEJÓ QUE NADIE ARREGLARA SU RELOJ… — guion del usuario (fórmula "el objeto que esconde algo"),
// cartoon 3D, grado cine, 60 fps, voz narrador Jorge, ~32 s.
// La muñeca arrugada con el reloj en 4:17, la familia ofreciendo relojes nuevos y él negando con la cabeza, el funeral
// con luz gris, el taller del relojero lleno de engranajes, la cara del relojero, el papelito doblado… y la foto antigua
// de los abuelos jóvenes: la hora en que ella dijo que sí.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
L.cine({ sat: 1.3, contrast: .42, split: 1, grain: .05, ca: 1.5 });
const { T, CUT, SEG, END, WD } = await K.timing('abuelo');

// =============== LIVING ROOM (grandpa's, warm) ===============
const R = TK.room({ wall: '#c8885a', wall2: '#d4966a', floor: '#8a5a3a', door: '#6a3a22', lampI: 8 }); const LV = R.G;
R.bed.visible = false; R.desk.visible = false;
{ const { g, t } = R.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#ff9a5a'); gr.addColorStop(1, '#ffe0a0'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t.needsUpdate = true; }
const chair = new THREE.Group(); chair.position.set(0, 0, -1.6); LV.add(chair);
{ const s = L.rbox(1.5, .55, 1.2, .2, '#3a7a5a', 'grain'); s.position.y = .42; chair.add(s); const b = L.rbox(1.5, 1.5, .35, .2, '#3a7a5a', 'grain'); b.position.set(0, 1.2, -.5); chair.add(b);
  for (const x of [-.8, .8]) { const a = L.rbox(.3, .85, 1.2, .14, '#2e6a4a', 'grain'); a.position.set(x, .6, 0); chair.add(a); } }
const sideT = L.rbox(.8, .8, .8, .05, '#6a3e22', 'wood'); sideT.position.set(1.6, .4, -1.6); LV.add(sideT);
const boxes = new THREE.Group(); boxes.position.set(1.6, .8, -1.6); LV.add(boxes);
for (let i = 0; i < 5; i++) { const b = L.rbox(.36, .2, .3, .04, ['#e8453c', '#3a8aff', '#ffd23f', '#3fd88a', '#b48aff'][i], 'grain'); b.position.set((i % 2) * .12 - .06, .1 + i * .2, (i % 3) * .05); b.rotation.y = i * .4; boxes.add(b); const r = L.rbox(.38, .04, .06, .01, '#ffffff', 'grain'); r.position.copy(b.position); r.position.y += .0; r.rotation.y = b.rotation.y; boxes.add(r); }
const pend = TK.board(220, 400, 1.1, (g, w, h) => { g.fillStyle = '#6a3e22'; g.beginPath(); g.roundRect(10, 10, w - 20, h - 20, 30); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(110, 110, 70, 0, 7); g.fill(); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(110, 110); g.lineTo(110, 60); g.moveTo(110, 110); g.lineTo(145, 125); g.stroke(); });
pend.position.set(-2.6, 2.6, -2.88); LV.add(pend);
const photoW = TK.board(260, 200, .9, (g, w, h) => { g.fillStyle = '#e8d0a0'; g.fillRect(0, 0, w, h); g.lineWidth = 16; g.strokeStyle = '#8a5a34'; g.strokeRect(8, 8, w - 16, h - 16); for (const [x, c] of [[100, '#7a5a3a'], [160, '#a87a5a']]) { g.fillStyle = '#f4ead8'; g.beginPath(); g.arc(x, 80, 20, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.fillStyle = c; g.beginPath(); g.ellipse(x, 140, 22, 40, 0, 0, 7); g.fill(); g.stroke(); } });
photoW.position.set(1.4, 3.3, -2.88); LV.add(photoW);

// =============== FUNERAL (grey, rain) ===============
const FN = new THREE.Group();
{ const g = L.terrain(160, 60, '#5a7a5a', .4, 'grass', { scale: .4, flatR: 6, freq: .06, seed: 3 }); FN.add(g);
  for (let i = 0; i < 14; i++) { E.srand(i * 11 + 3); const st = L.rbox(.7, 1.0, .18, .2, '#9a9aa4', 'stone', { scale: 1.2 }); st.position.set(E.rr(-9, 9), .5, E.rr(-14, -3)); st.rotation.y = E.rr(-.2, .2); if (Math.abs(st.position.x) < 1.6 && st.position.z > -5) st.position.x += 3.5; FN.add(st); }
  for (const [x, z, s] of [[-7, -8, 1.6], [8, -10, 1.8], [-12, -16, 2], [3, -20, 2.2]]) { const t = TK.tree(s, x); t.position.set(x, 0, z); FN.add(t); } }
const grave = L.rbox(1.0, 1.35, .25, .3, '#b4b4be', 'stone', { scale: 1.2 }); grave.position.set(.3, .68, -1.4); FN.add(grave);
const flowers = new THREE.Group(); flowers.position.set(.3, 0, -1.0); FN.add(flowers);
for (let i = 0; i < 9; i++) { const f = L.pmesh(new THREE.SphereGeometry(.07, 10, 8), L.paint(['#ffffff', '#ffd23f', '#e8608a'][i % 3], 'grain')); f.position.set((i % 3 - 1) * .14, .12 + Math.floor(i / 3) * .06, (Math.floor(i / 3) - 1) * .08); flowers.add(f); }

// =============== WATCHMAKER'S SHOP ===============
const SR = TK.room({ wall: '#6a4a3a', wall2: '#7a5a46', floor: '#5a3a26', door: '#3a2416', lampI: 0 }); const SH = SR.G;
SR.bed.visible = false; SR.desk.visible = false; SR.win.visible = false;
const bench = L.rbox(3.4, .12, 1.2, .04, '#a8784a', 'wood'); bench.position.set(0, 1.05, -1.6); SH.add(bench);
for (const x of [-1.5, 1.5]) { const lg = L.rbox(.12, 1.05, 1.1, .03, '#6a3e22', 'wood'); lg.position.set(x, .52, -1.6); SH.add(lg); }
const clocks = [];
for (let i = 0; i < 9; i++) { const r = .28 + (i % 3) * .08; const c = TK.board(160, 160, r * 2, (g) => { g.fillStyle = ['#fffaf0', '#ffe9a0', '#e8f0ff'][i % 3]; g.beginPath(); g.arc(80, 80, 72, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = ['#8a5a34', '#c8a040', '#3a3a44'][i % 3]; g.stroke(); g.fillStyle = INK; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.beginPath(); g.arc(80 + Math.cos(a) * 56, 80 + Math.sin(a) * 56, 4, 0, 7); g.fill(); } });
  c.position.set(-2.6 + (i % 5) * 1.3, 2.4 + Math.floor(i / 5) * 1.1 + (i % 2) * .2, -2.88); SH.add(c); clocks.push(c); }
const gearBoard = TK.board(512, 512, 2.6, (g) => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, 512, 512); for (const [x, y, r] of [[130, 140, 90], [300, 220, 120], [420, 90, 60], [200, 380, 80], [400, 400, 70]]) gear(g, x, y, r, 0, '#c8a040'); });
gearBoard.position.set(2.3, 2.9, -2.86); SH.add(gearBoard);
const benchLamp = new THREE.PointLight('#ffd890', 18, 7, 1.4); benchLamp.position.set(0, 2.6, -1.0); SH.add(benchLamp);
const shopLt = new THREE.PointLight('#ffc890', 6, 14, 1.3); shopLt.position.set(0, 4, 2); SH.add(shopLt);

// =============== PARK at sunset (the old photograph) ===============
const PK = new THREE.Group();
{ const g = L.terrain(200, 60, '#6ab84a', .5, 'grass', { scale: .4, flatR: 6, freq: .05, seed: 8 }); PK.add(g);
  for (const [x, z, s] of [[-3.5, -4, 1.7], [4.5, -6, 2], [-9, -12, 2.4], [10, -15, 2.6], [0, -18, 2.2]]) { const t = TK.tree(s, x * 3); t.position.set(x, 0, z); PK.add(t); }
  const bnch = L.rbox(2.2, .1, .6, .04, '#8a5a34', 'wood'); bnch.position.set(-.2, .55, -1.6); PK.add(bnch); const back = L.rbox(2.2, .5, .08, .04, '#8a5a34', 'wood'); back.position.set(-.2, .95, -1.88); PK.add(back);
  for (const x of [-1.1, .7]) { const l = L.pbox(.08, .55, .5, '#2a2a30', 'metal'); l.position.set(x, .27, -1.6); PK.add(l); }
  const sunM = new THREE.Mesh(new THREE.SphereGeometry(6, 24, 16), new THREE.MeshBasicMaterial({ color: '#ffd890', toneMapped: false })); sunM.position.set(20, 10, -90); PK.add(sunM); }

// =============== cast ===============
const abuelo = new Toon({ shirt: '#a8784a', pants: '#4a3a30', pattern: 'vstripes', patternColor: '#c89a6a', hair: { color: '#ececf0', style: 'side' }, beard: '#ececf0', glasses: true, build: 'stout', h: 1.7, seed: 11 });
const nieto = new Toon({ shirt: '#3a6ad8', pants: '#2a2f3a', hair: { color: '#3a2214', style: 'side' }, seed: 4 });
const nietoN = new Toon({ shirt: '#1e1e26', pants: '#141418', tie: '#0a0a0e', hair: { color: '#3a2214', style: 'side' }, seed: 4 });
const papa = new Toon({ shirt: '#e8853a', pants: '#3a3a4a', hair: { color: '#5a3a22', style: 'bowl' }, beard: '#5a3a22', seed: 7 });
const relojero = new Toon({ shirt: '#e8e2d0', pants: '#4a3a30', tie: '#8a2a2a', hair: { color: '#d8d8dc', style: 'none' }, glasses: true, build: 'stout', h: 1.68, seed: 19 });
const joven = new Toon({ shirt: '#c8a070', pants: '#4a3a30', tie: '#7a3a2a', hair: { color: '#2a1a12', style: 'side' }, seed: 11 });
const abuela = new Toon({ shirt: '#e86a8a', pants: '#a83a5a', pattern: 'stripes', patternColor: '#ffd0dc', hair: { color: '#3a2214', style: 'bun' }, h: 1.65, seed: 25 });
const cast = [abuelo, nieto, nietoN, papa, relojero, joven, abuela];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;

// ---------- 2D drawing ----------
function gear(g, x, y, r, a, col) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); const n = Math.max(8, Math.round(r / 9)); for (let i = 0; i < n * 2; i++) { const an = i / (n * 2) * Math.PI * 2, rr = i % 2 ? r * .82 : r; g.lineTo(Math.cos(an - .08) * rr, Math.sin(an - .08) * rr); g.lineTo(Math.cos(an + .08) * rr, Math.sin(an + .08) * rr); } g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = Math.max(3, r * .06); g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(0, 0, r * .3, 0, 7); g.fillStyle = '#5a4a30'; g.fill(); g.stroke(); g.restore(); }
// wristwatch: centre x,y, radius r; h/m hands; o: {strap, wrist (wrinkled arm behind), open (back open with gears), paper (0..1 visible), sec}
function watch(x, y, r, h, m, o = {}) {
  const g = ctx; g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.lineJoin = 'round';
  if (o.wrist) { g.save(); g.beginPath(); g.moveTo(-W, -r * 1.05); g.quadraticCurveTo(0, -r * 1.25, W, -r * .95); g.lineTo(W, r * 1.05); g.quadraticCurveTo(0, r * 1.25, -W, r * 1.0); g.closePath(); g.fillStyle = '#f2e6da'; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
    g.strokeStyle = 'rgba(120,80,60,.45)'; g.lineWidth = 5; for (let i = 0; i < 14; i++) { E.srand(i * 7 + 1); const xx = E.rr(-W * .5, W * .5); if (Math.abs(xx) < r * 1.3) continue; g.beginPath(); g.moveTo(xx, -r * .8); g.quadraticCurveTo(xx + 20, 0, xx - 6, r * .8); g.stroke(); }
    g.fillStyle = 'rgba(160,110,80,.35)'; for (let i = 0; i < 10; i++) { E.srand(i * 3 + 9); g.beginPath(); g.arc(E.rr(-W * .45, W * .45), E.rr(-r * .7, r * .7), E.rr(6, 14), 0, 7); g.fill(); } g.restore(); }
  if (o.strap !== false) { g.fillStyle = '#6a3e22'; for (const s of [-1, 1]) { g.beginPath(); g.roundRect(-r * .55, s > 0 ? r * .7 : -r * 1.6, r * 1.1, r * .9, 14); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); } }
  g.beginPath(); g.roundRect(r * .95, -r * .16, r * .2, r * .32, 6); g.fillStyle = '#c8a040'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); // crown
  g.beginPath(); g.arc(0, 0, r * 1.02, 0, 7); g.fillStyle = '#d8b04a'; g.fill(); g.lineWidth = 12; g.stroke();
  if (o.open) { g.beginPath(); g.arc(0, 0, r * .9, 0, 7); g.fillStyle = '#3a3026'; g.fill(); g.save(); g.clip();
    gear(g, -r * .35, -r * .25, r * .42, o.gearA ?? 0, '#d8b04a'); gear(g, r * .38, -r * .1, r * .34, -(o.gearA ?? 0) * 1.3, '#c89a3a'); gear(g, -r * .05, r * .45, r * .3, (o.gearA ?? 0) * 1.5, '#e8c860'); gear(g, r * .5, r * .5, r * .2, 0, '#b88a30');
    if (o.paper > 0) { g.save(); g.translate(lerp(0, r * .2, o.pull ?? 0), lerp(0, -r * 2.2, o.pull ?? 0)); g.rotate(-.3 + (o.pull ?? 0) * .5); g.beginPath(); g.roundRect(-r * .28, -r * .16, r * .56, r * .32, 6); g.fillStyle = '#fffaf0'; g.globalAlpha = o.paper; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(0, -r * .16); g.lineTo(0, r * .16); g.lineWidth = 3; g.stroke(); g.restore(); }
    g.restore(); g.beginPath(); g.arc(0, 0, r * .9, 0, 7); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.restore(); return; }
  g.beginPath(); g.arc(0, 0, r * .88, 0, 7); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 6; g.stroke();
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.beginPath(); g.moveTo(Math.sin(a) * r * .72, -Math.cos(a) * r * .72); g.lineTo(Math.sin(a) * r * (k % 3 ? .8 : .66), -Math.cos(a) * r * (k % 3 ? .8 : .66)); g.lineWidth = k % 3 ? 4 : 9; g.strokeStyle = INK; g.stroke(); }
  if (o.glass !== false) { g.save(); g.globalAlpha = .18; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-r * .3, -r * .4, r * .45, r * .2, -.6, 0, 7); g.fill(); g.restore(); }
  const ha = (h % 12 + m / 60) / 12 * Math.PI * 2, ma = m / 60 * Math.PI * 2; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(ha) * r * .45, -Math.cos(ha) * r * .45); g.lineWidth = r * .09; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(ma) * r * .68, -Math.cos(ma) * r * .68); g.lineWidth = r * .06; g.stroke();
  if (o.sec != null) { const sa = o.sec / 60 * Math.PI * 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(sa) * r * .74, -Math.cos(sa) * r * .74); g.lineWidth = r * .025; g.strokeStyle = '#e8263a'; g.stroke(); }
  g.beginPath(); g.arc(0, 0, r * .06, 0, 7); g.fillStyle = INK; g.fill(); g.restore();
}
const onWrist = (s = .55) => (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y - 30); g.beginPath(); g.arc(0, 0, 26 * s * 2, 0, 7); g.fillStyle = '#d8b04a'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(0, 0, 20 * s * 2, 0, 7); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(18 * s, 6 * s); g.moveTo(0, 0); g.lineTo(-10 * s, 30 * s); g.stroke(); g.restore(); };
const giftHand = (open = 0, side = 1) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y - 40); g.lineWidth = 7; g.strokeStyle = INK; g.beginPath(); g.roundRect(-60, -40, 120, 90, 10); g.fillStyle = '#3a8aff'; g.fill(); g.stroke();
  g.fillStyle = '#ffd23f'; g.fillRect(-10, -40, 20, 90); g.strokeRect(-10, -40, 20, 90); g.save(); g.translate(0, -40 - open * 70); g.rotate(-open * .6); g.beginPath(); g.roundRect(-66, -22, 132, 26, 8); g.fillStyle = '#3a8aff'; g.fill(); g.stroke(); g.beginPath(); g.ellipse(-22, -32, 22, 14, .4, 0, 7); g.ellipse(22, -32, 22, 14, -.4, 0, 7); g.fillStyle = '#ffd23f'; g.fill(); g.stroke(); g.restore();
  if (open > .5) { g.beginPath(); g.arc(0, -46, 30, 0, 7); g.fillStyle = '#e8e8f0'; g.fill(); g.stroke(); g.beginPath(); g.arc(0, -46, 22, 0, 7); g.fillStyle = '#1c1c24'; g.fill(); g.fillStyle = '#5ae8ff'; TK.text(g, '12:00', 0, -45, 16, '#5ae8ff'); } g.restore(); };
const tool = (side = 1) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y); g.rotate(-.6); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 26; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -40); g.stroke(); g.strokeStyle = '#e8453c'; g.lineWidth = 18; g.stroke(); g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(0, -40); g.lineTo(0, -110); g.stroke(); g.strokeStyle = '#c8ccd4'; g.lineWidth = 5; g.stroke(); g.restore(); };
const umbrella = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y); g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(-20, -420); g.stroke(); g.translate(-20, -420); g.beginPath(); g.moveTo(-230, 50); g.quadraticCurveTo(0, -130, 230, 50); for (let i = 0; i < 4; i++) g.quadraticCurveTo(230 - i * 115 - 57, 20, 230 - (i + 1) * 115, 50); g.closePath(); g.fillStyle = '#1e1e26'; g.fill(); g.stroke(); g.restore(); };
const loupe = (g, J) => { const [x, y] = J.head; g.save(); g.translate(x + 40, y - 6); g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fillStyle = 'rgba(180,220,255,.5)'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#2a2a30'; g.stroke(); g.restore(); };
const sepiaCard = (t, a) => { if (a <= 0) return; TK.sepiaFrame(t, -1, a); };
function note(t, t0, k, lines, o = {}) { // unfolding paper in the centre with handwriting
  if (t < t0) return; const pop = backOut(t0, t0 + .25, t); ctx.save(); ctx.translate(W / 2, o.y ?? 760); ctx.rotate(-.03); ctx.scale(pop * (o.s ?? 1), pop * (o.s ?? 1));
  const w = 720, h = lerp(140, 520, clamp(k)); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16; ctx.fillStyle = '#fbf3df'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 10); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(120,90,50,.35)'; ctx.lineWidth = 3; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 + h * i / 4); ctx.lineTo(w / 2, -h / 2 + h * i / 4); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.lineTo(0, h / 2); ctx.stroke();
  if (k > .9) lines.forEach(([s, size, kk, col], i) => X.hand(ctx, s, 0, -h / 2 + 120 + i * (size * 1.25), size, kk, col ?? '#2a2a5a'));
  ctx.restore();
}

const ENV = {
  home: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe0c0', hemiGround: '#7a5a3a', hemiI: 1.15, sunI: 1.5, sunColor: '#ffd8a8', sunDir: [.4, .9, .9], exposure: 1.12, tint: '#fff2e4' },
  grey: { skyTop: '#5a6270', skyBot: '#a8b0b8', fog: ['#8a929c', 12, 60], hemiSky: '#b8c0cc', hemiGround: '#3a3e44', hemiI: 1.0, sunI: .7, sunColor: '#c8d0dc', sunDir: [-.3, 1, .5], exposure: 1.05, tint: '#d8dce4' },
  shop: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffd8a8', hemiGround: '#3a2a1e', hemiI: .9, sunI: 1.0, sunColor: '#ffd090', sunDir: [.4, .9, .9], exposure: 1.12, tint: '#ffeedd' },
  park: { skyTop: '#ff8a5a', skyBot: '#ffe0a0', fog: ['#ffc890', 30, 140], hemiSky: '#ffe0b0', hemiGround: '#6a4a2a', hemiI: 1.3, sunI: 2.2, sunColor: '#ffb070', sunDir: [.6, .4, -.5], exposure: 1.15, tint: '#fff0dc' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};

// ===================== SHOTS =====================
// 0 — "Mi abuelo nunca dejó que nadie arreglara su reloj…" macro: the wrinkled wrist, the watch frozen at 4:17
const C1 = CUT(1), tRel = T(0, 'reloj…');
S(0, C1, 'LV', 'home', (t, lt) => {
  only(LV, abuelo); abuelo.set(0, .45, -1.4); abuelo.draw(Object.assign({}, E.POSES.sit, { face: 'content', facing: 1, armL: [30, 30], armR: [-30, -30] }));
  E.cam(v3(0, 1.6, lerp(3.2, 2.8, lt)), v3(0, 1.2, -1.4), 42, 0); lens = { focus: .6, blur: 16 };
  fx = (t) => { const k = easeOut(0, 1.2, t); watch(W / 2, 1020 + (1 - k) * 80, 230 * lerp(1.08, 1, k), 4, 17, { wrist: true, rot: -.08 }); TK.title(t, ['NUNCA DEJÓ', 'QUE ARREGLARAN', 'SU RELOJ'], tRel + .4, ['#ffffff', '#ffffff', '#ffd23f'], 250, 104); };
});
// 1 — "El reloj de mi abuelo llevaba 40 años marcando las 4:17." in his armchair, looking at it; years fly by
const C2 = CUT(2), t40 = T(1, '40'), tMar = T(1, 'marcando'), t417 = T(1, '4:17.');
S(C1, C2, 'LV', 'home', (t, lt) => {
  only(LV, abuelo); abuelo.set(0, .45, -1.4); abuelo.draw(Object.assign({}, E.POSES.sit, { face: 'content', facing: 1, look: [.4, .7], armL: [30, 30], armR: [-80, -100], extra: onWrist(), blink: bl(t, 1) }));
  const k = easeOut(0, C2 - C1, lt); E.cam(v3(lerp(.8, .4, k), 1.8, lerp(4.8, 4.0, k)), v3(0, 1.3, -1.4), 44, 0); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { TK.calendarRain(t, t40 - .1, ['1984', '1992', '2001', '2010', '2018', '2024']); if (t > t40 - .05) F.pill('40 AÑOS', W / 2, 330, 90, '#8a5a34', t40 - .05, t);
    if (t > t417 - .2) { const p = backOut(t417 - .2, t417 + .05, t); ctx.save(); ctx.translate(W - 230, 620); ctx.scale(p, p); watch(0, 0, 120, 4, 17, { strap: false }); ctx.restore(); TK.stamp('4:17', W - 230, 820, 80, t417, t, -.08, '#e8453c'); } };
});
// 2 — "Le ofrecimos arreglarlo mil veces." dad with a screwdriver, the grandson with an open hand; grandpa shakes his head
const C3 = CUT(3), tMil = T(2, 'mil');
S(C2, C3, 'LV', 'home', (t, lt) => {
  only(LV, abuelo, papa, nieto);
  abuelo.set(0, .45, -1.4); abuelo.draw(Object.assign({}, E.POSES.sit, { face: 'stern', facing: 1, look: [Math.sin(t * 9), .1], armL: [30, 30], armR: [-80, -100], extra: onWrist(), headTilt: Math.sin(t * 9) * 8 }));
  papa.set(-1.3, 0, -.6); papa.draw({ face: 'smile', facing: 1, look: [1, .2], lean: 10, armL: [90, 10], armR: [-20, -20], extra: tool(1), talk: talk(t, C2, tMil) });
  nieto.set(1.3, 0, -.5); nieto.draw({ face: 'happy', facing: -1, look: [-1, .2], lean: 10, armL: [85, 10], armR: [-20, -20] });
  E.cam(v3(0, 1.7, lerp(5.6, 5.0, lt)), v3(0, 1.2, -1), 46, 0); lens = { focus: 5, blur: 6 };
  fx = (t) => { const n = Math.min(1000, Math.round(Math.pow(ss(C2, C3 - .2, t), 2) * 1000)); F.pill(`${n} VECES`, W / 2, 330, 84, '#e8853a', C2 + .05, t); if (t > tMil) TK.sticker('NO', W / 2, 560, 110, '#e8453c', tMil, t, .08); };
}, { hard: true });
// 3 — "Le regalamos relojes nuevos." the grandson opens a gift: a shiny new watch
const C4 = CUT(4), tNue = T(3, 'nuevos.'), tReg = T(3, 'regalamos');
S(C3, C4, 'LV', 'home', (t, lt) => {
  only(LV, abuelo, nieto); const op = easeOut(tReg + .2, tNue - .1, t);
  abuelo.set(0, .45, -1.4); abuelo.draw(Object.assign({}, E.POSES.sit, { face: 'suspicious', facing: 1, look: [1, .3], armL: [30, 30], armR: [-80, -100], extra: onWrist() }));
  nieto.set(.85, 0, -.6); nieto.draw({ face: 'grin', facing: -1, look: [-1, .2], lean: 14, armL: [80, 10], armR: [-80, -10], extra: giftHand(op, 0) });
  E.cam(v3(lerp(.9, .6, lt), 1.6, lerp(3.8, 3.3, lt)), v3(.4, 1.25, -1), 42, 2); lens = { focus: 3.4, blur: 9 };
  fx = (t) => { if (t > tNue - .05) { F.pill('RELOJES NUEVOS', W / 2, 330, 78, '#3a8aff', tNue - .05, t); const [sx, sy] = [W / 2 + 120, 700]; F.spark(sx, sy, 60, .9 * Math.abs(Math.sin(t * 6))); } };
}, { hard: true });
// 4 — "Nunca se los puso." the pile of unopened boxes on the side table; arms crossed
const C5 = CUT(5), tPus = T(4, 'puso.');
S(C4, C5, 'LV', 'home', (t, lt) => {
  only(LV, abuelo);
  abuelo.set(0, .45, -1.4); abuelo.draw(Object.assign({}, E.POSES.sit, { face: 'smug', facing: 1, look: [.8, .2], armL: [120, -110], armR: [-120, 110], extra: null }));
  E.cam(v3(lerp(2.2, 1.9, lt), 1.5, lerp(2.4, 2.0, lt)), v3(1.1, 1.1, -1.6), 44, -3); lens = { focus: 2.2, blur: 8 };
  fx = (t) => { if (t > tPus - .1) TK.stamp('NUNCA', W / 2, 330, 140, tPus - .1, t, -.08, '#e8453c'); };
}, { hard: true });
// 5 — "«Así está bien», decía." close: the soft smile, his hand on the watch
const C6 = CUT(6), tAsi = T(5, '«así');
S(C5, C6, 'LV', 'home', (t, lt) => {
  only(LV, abuelo);
  abuelo.set(0, .45, -1.4); abuelo.draw(Object.assign({}, E.POSES.sit, { face: 'blissful', facing: 1, look: [.3, .6], armL: [60, -100], armR: [-80, -100], extra: onWrist(), talk: talk(t, tAsi, T(5, 'decía.')), headTilt: -5 }));
  E.cam(v3(.2, 1.85, lerp(2.6, 2.2, lt)), v3(0, 1.65, -1.4), 38, 0); lens = { focus: 2.4, blur: 12 };
  fx = (t) => { X.speech('Así está bien', W / 2 + 130, 380, 76, tAsi - .05, t, { tail: -1 }); };
});
// 6 — "Cuando murió, me lo dejaron a mí." grey rain, the grave, the grandson in black; a small box in his hands
const C7 = CUT(7), tMur = T(6, 'murió,'), tMi = T(6, 'mí.');
S(C6, C7, 'FN', 'grey', (t, lt) => {
  only(FN, nietoN);
  nietoN.set(-.55, 0, -.4); nietoN.draw({ face: 'sad', facing: 1, look: [1, .4], armL: [20, 20], armR: [-150, -10], extra: umbrella, sticker: 'tear', stickerK: 1, headTilt: 6 });
  const k = easeOut(0, C7 - C6, lt); E.cam(v3(lerp(1.6, 1.0, k), 1.6, lerp(6.2, 5.2, k)), v3(-.1, 1.2, -.9), 44, 0); lens = { focus: 5, blur: 7 };
  fx = (t) => { ctx.save(); ctx.globalAlpha = .4; ctx.strokeStyle = '#dfe8f0'; ctx.lineWidth = 3; for (let i = 0; i < 70; i++) { E.srand(i * 7); const x = E.rr(0, W), y = (E.rr(0, H) + t * 1800) % H; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 12, y + 60); ctx.stroke(); } ctx.restore();
    if (t > tMi - .2) { const p = backOut(tMi - .2, tMi + .1, t); ctx.save(); ctx.translate(W / 2 + 200, 640); ctx.scale(p, p); ctx.beginPath(); ctx.roundRect(-150, -110, 300, 220, 20); ctx.fillStyle = '#3a2416'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.roundRect(-130, -90, 260, 180, 14); ctx.fillStyle = '#a8283a'; ctx.fill(); watch(0, 0, 70, 4, 17, { strap: false }); ctx.restore(); F.pill('PARA TI', W / 2 + 200, 820, 64, '#3a2416', tMi, t); } E.vignette(.45); };
}, { hard: true });
// 7 — "Lo llevé a un relojero para por fin repararlo." the shop full of clocks, the old watchmaker at his bench
const C8 = CUT(8), tRlj = T(7, 'relojero'), tRep = T(7, 'repararlo.');
S(C7, C8, 'SH', 'shop', (t, lt) => {
  only(SH, nieto, relojero); const w = easeOut(C7, tRlj + .4, t);
  nieto.set(lerp(2.6, 1.0, w), 0, lerp(.6, -.4, w)); nieto.draw(Object.assign(w < .98 ? E.walkPose(t, 1, .7) : {}, { face: 'smile', facing: -1, look: [-1, .1], armL: [20, 20], armR: [-70, -60], extra: onWrist(.4) }));
  relojero.set(-.6, 0, -.95); relojero.draw({ face: 'neutral', facing: 1, look: [1, .2], armL: [60, 40], armR: [-60, -40], extra: loupe, blink: bl(t, 3) });
  const k = easeOut(0, C8 - C7, lt); E.cam(v3(lerp(1.2, .4, k), 1.9, lerp(6.4, 5.4, k)), v3(0, 1.6, -1.2), 46, 0); lens = { focus: 5.6, blur: 6 };
  fx = (t) => { if (t > tRlj - .05) F.pill('EL RELOJERO', W / 2, 330, 80, '#8a5a34', tRlj - .05, t); TK.sticker('TIC TAC', W / 2 - 200, 560, 64, '#ffd23f', C7 + .3, t, -.1); };
}, { hard: true });
// 8 — "El relojero lo abrió… y me miró raro." macro: the back pops open, gears; then his eyes lift over the loupe
const C9 = CUT(9), tAbr = T(8, 'abrió…'), tRar = T(8, 'raro.');
S(C8, C9, 'SH', 'shop', (t, lt) => {
  only(SH, relojero); const look = t > T(8, 'y');
  relojero.set(0, 0, -.95); relojero.draw({ face: look ? 'suspicious' : 'think', facing: 1, look: look ? [0, -.3] : [.2, .9], armL: [70, 50], armR: [-70, -50], extra: loupe, headTilt: look ? 6 : 0 });
  E.cam(v3(0, 1.65, lerp(2.6, 2.2, lt)), v3(0, 1.2, -.95), 40, 0); lens = { focus: 2.1, blur: 10 };
  fx = (t) => { const a = 1 - ss(T(8, 'y') - .1, T(8, 'y') + .2, t); if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(20,12,6,.55)'; ctx.fillRect(0, 0, W, H); watch(W / 2, 820, 300, 4, 17, { open: t > tAbr - .1, strap: false, gearA: 0 }); if (t < tAbr - .1) watch(W / 2, 820, 300, 4, 17, { strap: false }); ctx.restore(); }
    if (t > tRar - .1) TK.sticker('?', W / 2 + 260, 520, 150, '#ffd23f', tRar - .1, t, .12); };
}, { hard: true });
// 9 — "«Este reloj no está dañado.»" he talks straight to us
const C10 = CUT(10), tDan = T(9, 'dañado.');
S(C9, C10, 'SH', 'shop', (t, lt) => {
  only(SH, relojero);
  relojero.set(0, 0, -.95); relojero.draw({ face: 'stern', facing: 1, look: [0, 0], armL: [70, 50], armR: [-140, -40], talk: talk(t, C9, tDan + .3) });
  E.cam(v3(.3, 1.7, lerp(3.2, 2.9, lt)), v3(0, 1.05, -.95), 42, -2); lens = { focus: 3.0, blur: 10 };
  fx = (t) => { if (t > tDan - .05) TK.stamp('NO ESTÁ DAÑADO', W / 2, 330, 96, tDan - .05, t, -.06, '#2a8a4a'); };
}, { hard: true });
// 10 — "Alguien lo detiene a mano." flashback: grandpa's fingers pull the crown, the second hand stops dead
const C11 = CUT(11), tMan = T(10, 'mano.'), tDet = T(10, 'detiene');
S(C10, C11, 'LV', 'home', (t, lt) => {
  only(LV, abuelo); abuelo.set(0, .45, -1.4); abuelo.draw(Object.assign({}, E.POSES.sit, { face: 'content', facing: 1, armL: [30, 30], armR: [-80, -100] }));
  E.cam(v3(0, 1.6, 3.0), v3(0, 1.3, -1.4), 42, 0); lens = { focus: .6, blur: 16 };
  fx = (t) => { const pull = easeOut(tDet - .1, tDet + .2, t); const sec = t < tDet + .1 ? 12 + (t - C10) * 60 : 12 + (tDet + .1 - C10) * 60;
    watch(W / 2, 1000, 260, 4, 17, { wrist: true, sec }); const [cx, cy] = [W / 2 + 260 * 1.05 + pull * 40, 1000];
    ctx.save(); ctx.translate(cx + 40, cy); ctx.fillStyle = '#f2e6da'; ctx.lineWidth = 10; ctx.strokeStyle = INK; for (const dy of [-50, 50]) { ctx.beginPath(); ctx.ellipse(40, dy * .6, 80, 34, dy > 0 ? .3 : -.3, 0, 7); ctx.fill(); ctx.stroke(); } ctx.restore();
    TK.sepiaFrame(t, C10, .9); if (t > tMan - .05) F.pill('A MANO', W / 2, 330, 90, '#7a4a1a', tMan - .05, t); };
}, { hard: true });
// 11 — "Todos los días." calendar pages tearing past; every morning, the same 4:17
const C12 = CUT(12), tDia = T(11, 'días.»');
S(C11, C12, 'LV', 'home', (t, lt) => {
  only(LV, abuelo); abuelo.set(0, .45, -1.4); abuelo.draw(Object.assign({}, E.POSES.sit, { face: 'blissful', facing: 1, look: [.4, .7], armL: [60, -100], armR: [-80, -100], extra: onWrist() }));
  E.cam(v3(0, 1.7, lerp(3.8, 3.4, lt)), v3(0, 1.3, -1.4), 44, 0); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { TK.sepiaFrame(t, -1, .9); TK.calendarRain(t, C11, ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM']); if (t > tDia - .05) F.pill('TODOS LOS DÍAS', W / 2, 330, 84, '#7a4a1a', tDia - .05, t); };
});
// 12 — "Adentro había un papelito doblado." macro: under the gears, a tiny folded paper
const C13 = CUT(13), tPap = T(12, 'papelito');
S(C12, C13, 'SH', 'shop', (t, lt) => {
  only(SH, relojero); relojero.set(0, 0, -.95); relojero.draw({ face: 'awe', facing: 1, look: [0, .9], armL: [70, 50], armR: [-70, -50], extra: loupe });
  E.cam(v3(0, 1.65, 2.4), v3(0, 1.2, -.95), 40, 0); lens = { focus: .5, blur: 16 };
  fx = (t) => { ctx.save(); ctx.fillStyle = 'rgba(20,12,6,.45)'; ctx.fillRect(0, 0, W, H); ctx.restore(); const z = lerp(300, 380, easeOut(C12, C13, t)); watch(W / 2, 860, z, 4, 17, { open: true, strap: false, paper: ss(tPap - .3, tPap, t) });
    if (t > tPap) { const [px, py] = [W / 2, 860]; F.pulse(px, py, t, tPap, '255,214,90', 40, 160); } if (t > T(12, 'doblado.') - .05) F.pill('UN PAPELITO', W / 2, 330, 84, '#8a5a34', T(12, 'doblado.') - .05, t); };
}, { hard: true });
// 13 — "Decía:" the paper slides out and starts to unfold
const C14 = CUT(14);
S(C13, C14, 'SH', 'shop', (t, lt) => {
  only(SH, nieto); nieto.set(0, 0, -.6); nieto.draw({ face: 'shock', facing: 1, look: [0, .5], armL: [80, 50], armR: [-80, -50] });
  E.cam(v3(0, 1.7, 2.6), v3(0, 1.15, -.6), 40, 0); lens = { focus: .5, blur: 16 };
  fx = (t) => { ctx.save(); ctx.fillStyle = 'rgba(20,12,6,.45)'; ctx.fillRect(0, 0, W, H); ctx.restore(); note(t, C13, ss(C13 + .1, C14, t) * .8, []); };
});
// 14 — "«4:17." the note, fully open: 4:17 in his handwriting
const C15 = CUT(15), t4 = T(14, '«4:17.');
S(C14, C15, 'SH', 'shop', (t, lt) => {
  only(SH, nieto); nieto.set(0, 0, -.6); nieto.draw({ face: 'awe', facing: 1, look: [0, .5], armL: [80, 50], armR: [-80, -50], sticker: 'tear', stickerK: ss(C14, C15, t) });
  E.cam(v3(0, 1.7, 2.6), v3(0, 1.15, -.6), 40, 0); lens = { focus: .5, blur: 16 };
  fx = (t) => { ctx.save(); ctx.fillStyle = 'rgba(20,12,6,.45)'; ctx.fillRect(0, 0, W, H); ctx.restore(); note(t, C13, 1, [['4:17', 190, (t - t4 + .1) / .4, '#a8283a']], { y: 800 }); };
});
// 15 — "La hora en que tu abuela me dijo que sí.»" the old photograph: a park at sunset, he kneels, she says yes
const tAbu = T(15, 'abuela'), tSi = T(15, 'sí.»');
S(C15, END, 'PK', 'park', (t, lt) => {
  only(PK, joven, abuela); const kn = easeOut(C15, C15 + .5, t);
  joven.set(-.45, 0, -.4); joven.draw({ face: t > tSi ? 'blissful' : 'determined', facing: 1, look: [1, -.5], armL: [100, 10], armR: [-30, -20], legL: [lerp(6, 90, kn), lerp(0, -100, kn)], legR: [lerp(-6, -20, kn), lerp(0, 0, kn)], bob: -kn * 1.0, extra: onWrist(.5), sticker: t > tSi ? 'sparkle' : 'sweat', stickerK: 1 });
  abuela.set(.55, 0, -.6); abuela.draw({ face: t > tSi ? 'love' : 'shock', facing: -1, look: [-1, .5], armL: t > tSi ? [140, 20] : [150, -150], armR: t > tSi ? [-140, -20] : [-150, 150], mouthOpen: t < tSi ? 1 : 0, sticker: t > tSi ? 'hearts' : null, stickerK: backOut(tSi, tSi + .3, t), squash: t > tSi ? .06 * Math.exp(-(t - tSi) * 6) : 0 });
  const k = easeOut(0, END - C15, lt); E.cam(v3(lerp(.4, 0, k), 1.3, lerp(5.6, 4.6, k)), v3(0, 1.1, -.5), 44, 0); lens = { focus: 4.8, blur: 7 };
  fx = (t) => { TK.sepiaFrame(t, C15, .75); X.rays(t, .8, W * .85, -60);
    // photo border
    ctx.save(); ctx.lineWidth = 60; ctx.strokeStyle = '#f4ead4'; ctx.strokeRect(30, 30, W - 60, H - 60); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(60, 60, W - 120, H - 120); ctx.restore();
    note(t, C15, 1, [['4:17', 90, 1, '#a8283a'], ['La hora en que tu abuela', 46, (t - C15) / .9], ['me dijo que sí.', 46, (t - tAbu) / .6]], { y: 330, s: .62 });
    if (t > tSi) watch(W - 200, 1560, 90, 4, 17, { strap: false }); TK.blackout(ss(END - .5, END, t)); };
}, { hard: true });

E.run({
  duration: END, sets: { LV, FN, SH, PK }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, 0), 22); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.1, push: .045, kick: .12 }, xfade: 4 / 30,
});
