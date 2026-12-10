// EL LADRÓN QUE DEJABA DINERO — guion del usuario (canal historias con giro), cartoon 3D, grado cine, 60 fps, voz narrador Jorge, ~64 s.
// La casa de Rosa de noche, la cocina con billetes que aparecen (lunes 100, martes 200, miércoles 500), puertas y ventanas
// cerradas, cerraduras nuevas, la cámara escondida, el video de las 3:00 (vista CCTV), la sombra que es ella misma
// sonámbula, el cuadro viejo con el hueco en la pared, la fortuna y la carta del esposo.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as Q from './quekit.js';
import * as X from './twistkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
L.cine({ sat: 1.3, contrast: .42, split: 1, grain: .05, ca: 1.5 });
const { T, CUT, END, WD } = await K.timing('rosa');

// ---------- textures ----------
const billDraw = (v) => (g, w, h) => { g.fillStyle = '#7fb27a'; g.fillRect(0, 0, w, h); g.lineWidth = 6; g.strokeStyle = '#2f5a34'; g.strokeRect(5, 5, w - 10, h - 10);
  g.fillStyle = '#e8f0dc'; g.beginPath(); g.ellipse(w / 2, h / 2, h * .32, h * .36, 0, 0, 7); g.fill(); g.strokeStyle = '#2f5a34'; g.lineWidth = 4; g.stroke();
  TK.text(g, String(v), 34, 26, 26, '#1f3a22'); TK.text(g, String(v), w - 34, h - 24, 26, '#1f3a22'); TK.text(g, '$', w / 2, h / 2 + 2, 44, '#2f5a34'); };
const bill = (v = 100, s = .34) => { const b = TK.board(220, 100, s, billDraw(v)); b.rotation.x = -Math.PI / 2; return b; };
const stack = (n, v = 100) => { const g = new THREE.Group(); const body = L.rbox(.3, .012 * n, .14, .004, '#7fb27a', 'grain'); body.position.y = .006 * n; g.add(body); const top = bill(v, .3); top.position.y = .012 * n + .002; g.add(top);
  const band = L.pbox(.06, .012 * n + .004, .145, '#f4e2b8', 'grain'); band.position.y = .006 * n; g.add(band); return g; };
const photoDraw = (g, w, h) => { g.fillStyle = '#e8d6b0'; g.fillRect(0, 0, w, h); g.lineWidth = 18; g.strokeStyle = '#8a5a2a'; g.strokeRect(9, 9, w - 18, h - 18); g.strokeStyle = '#c8a040'; g.lineWidth = 5; g.strokeRect(22, 22, w - 44, h - 44);
  const gr = g.createLinearGradient(0, 30, 0, h - 30); gr.addColorStop(0, '#9cb8c8'); gr.addColorStop(1, '#d8c89a'); g.fillStyle = gr; g.fillRect(28, 28, w - 56, h - 56);
  g.fillStyle = '#4a6a3a'; g.beginPath(); g.moveTo(28, h - 70); g.quadraticCurveTo(w * .4, h - 130, w - 28, h - 90); g.lineTo(w - 28, h - 28); g.lineTo(28, h - 28); g.fill();
  g.fillStyle = '#f4ead8'; g.beginPath(); g.ellipse(w / 2, h * .42, 42, 48, 0, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; for (const dx of [-14, 14]) { g.beginPath(); g.arc(w / 2 + dx, h * .4, 5, 0, 7); g.fill(); }
  g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2 - 18, h * .5); g.quadraticCurveTo(w / 2, h * .46, w / 2 + 18, h * .5); g.stroke(); g.fillStyle = '#ececf0'; g.fillRect(w / 2 - 44, h * .32, 88, 8);
  g.fillStyle = '#5a6aa8'; g.beginPath(); g.ellipse(w / 2, h * .7, 60, 46, 0, Math.PI, 0); g.fill(); g.stroke(); };

// =============== HOUSE EXTERIOR (night) ===============
const EX = new THREE.Group();
{ const gnd = L.terrain(160, 40, '#2e4a3a', .1, 'grass', { scale: .5, flatR: 20, freq: .05, seed: 3 }); EX.add(gnd);
  const path = L.pbox(1.4, .03, 8, '#8a8070', 'gravel'); path.position.set(0, .02, 3.5); EX.add(path);
  for (const [x, z, s] of [[-5, -2, 1.3], [5.4, -1, 1.1], [-8, -6, 1.6], [8, -7, 1.5]]) { const tr = TK.tree(s, x * 3); tr.position.set(x, 0, z); EX.add(tr); }
  for (const x of [-2.6, 2.6]) { const b = TK.bush(.8, x); b.position.set(x, 0, .6); EX.add(b); }
  for (let i = -6; i <= 6; i++) { if (Math.abs(i) < 1) continue; const p = L.pbox(.08, .7, .08, '#e8e0d0', 'wood'); p.position.set(i * .62, .35, 3.4); EX.add(p); }
  const rail = L.pbox(8, .06, .05, '#e8e0d0', 'wood'); rail.position.set(0, .6, 3.4); EX.add(rail); }
const hs = TK.house(5.2, 4, '#c8a8d8', '#5a3a4a', 0, { h: 2.8 }); hs.position.set(0, 0, -1.5); EX.add(hs);
const frontDoor = L.pbox(.9, 1.9, .08, '#5a3020', 'wood'); frontDoor.position.set(0, .95, .52); EX.add(frontDoor);
const exWin = []; for (const x of [-1.6, 1.6]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(.9, .8), new THREE.MeshBasicMaterial({ color: '#ffc878', toneMapped: false })); w.position.set(x, 1.5, .52); EX.add(w); exWin.push(w);
  const fr = L.pbox(1.0, .9, .04, '#f4f0e8', 'wood'); fr.position.set(x, 1.5, .5); EX.add(fr); }
const moon = TK.board(256, 256, 3, (g) => { const gr = g.createRadialGradient(128, 128, 40, 128, 128, 128); gr.addColorStop(0, 'rgba(255,248,220,1)'); gr.addColorStop(.42, 'rgba(255,248,220,1)'); gr.addColorStop(.45, 'rgba(255,240,200,.35)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, { glow: true });
moon.material.transparent = true; moon.position.set(3.5, 9, -18); EX.add(moon);
const porch = new THREE.PointLight('#ffc070', 8, 6, 1.5); porch.position.set(0, 2.3, 1.4); EX.add(porch);

// =============== KITCHEN ===============
const R = TK.room({ wall: '#e8c88a', wall2: '#d8b478', floor: '#9a6a44', door: '#7a4a2a', lampI: 5 }); const KI = R.G;
R.bed.visible = false; R.desk.visible = false;
{ const { g, t } = R.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0a1030'); gr.addColorStop(1, '#24346a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(70, 70, 20, 0, 7); g.fill(); t.needsUpdate = true; }
const skyDay = () => { const { g, t } = R.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5aa8f0'); gr.addColorStop(1, '#d8f0ff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t.needsUpdate = true; };
const skyNight = () => { const { g, t } = R.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0a1030'); gr.addColorStop(1, '#24346a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(70, 70, 20, 0, 7); g.fill(); t.needsUpdate = true; };
let skyMode = 'night'; const setSky = (m) => { if (m !== skyMode) { (m === 'day' ? skyDay : skyNight)(); skyMode = m; } };
const tbl = new THREE.Group(); tbl.position.set(0, 0, -.9); KI.add(tbl);
{ const top = L.rbox(1.7, .08, 1.0, .03, '#b8804a', 'wood'); top.position.y = .82; tbl.add(top); const cloth = L.rbox(1.74, .01, .6, .005, '#ffffff', 'grain'); cloth.position.y = .87; tbl.add(cloth);
  for (const x of [-.75, .75]) for (const z of [-.4, .4]) { const lg = L.pbox(.07, .82, .07, '#6a3e22', 'wood'); lg.position.set(x, .41, z); tbl.add(lg); }
  const vase = L.pmesh(new THREE.CylinderGeometry(.07, .09, .22, 16), L.paint('#4a8ad8', 'grain')); vase.position.set(-.6, .98, -.25); tbl.add(vase);
  for (let i = 0; i < 3; i++) { const fl = L.pmesh(new THREE.SphereGeometry(.05, 10, 8), L.paint(['#e8453c', '#ffd23f', '#ff8ab0'][i], 'grain')); fl.position.set(-.6 + (i - 1) * .05, 1.14 + (i % 2) * .04, -.25); tbl.add(fl); } }
const chair = new THREE.Group(); chair.position.set(1.1, 0, -.9); KI.add(chair);
{ const seat = L.rbox(.5, .06, .5, .02, '#8a5634', 'wood'); seat.position.y = .48; chair.add(seat); const back = L.rbox(.06, .6, .5, .02, '#8a5634', 'wood'); back.position.set(.25, .8, 0); chair.add(back);
  for (const x of [-.2, .2]) for (const z of [-.2, .2]) { const lg = L.pbox(.04, .48, .04, '#6a3e22', 'wood'); lg.position.set(x, .24, z); chair.add(lg); } }
// counter + fridge along the back wall (left)
{ const ctr = L.rbox(2.2, .9, .7, .04, '#f4f0e8', 'plaster'); ctr.position.set(-3.2, .45, -2.5); KI.add(ctr); const ctop = L.rbox(2.3, .06, .76, .02, '#5a6a7a', 'stone'); ctop.position.set(-3.2, .93, -2.5); KI.add(ctop);
  const fr = L.rbox(.9, 2.1, .8, .08, '#e8f0f4', 'metal', { metal: .2, rough: .4 }); fr.position.set(4.2, 1.05, -2.4); KI.add(fr);
  const kettle = L.pmesh(new THREE.SphereGeometry(.16, 16, 12), L.paint('#e8453c', 'metal', { metal: .3, rough: .3 })); kettle.position.set(-3.4, 1.1, -2.5); KI.add(kettle);
  const shelf = L.rbox(1.4, .05, .3, .01, '#8a5634', 'wood'); shelf.position.set(-2.6, 2.05, -2.82); KI.add(shelf);
  for (let i = 0; i < 4; i++) { const j = L.pmesh(new THREE.CylinderGeometry(.07, .07, .18, 12), L.paint(['#e8a03a', '#c8e0f0', '#e86a5a', '#f4e2b8'][i], 'grain')); j.position.set(-3.1 + i * .3, 2.17, -2.8); KI.add(j); } }
// the hidden camera on the shelf
const camG = new THREE.Group(); camG.position.set(-2.05, 2.16, -2.78); KI.add(camG);
{ const b = L.rbox(.22, .14, .14, .02, '#2a2a30', 'metal', { metal: .4, rough: .4 }); camG.add(b); const lens = L.pmesh(new THREE.CylinderGeometry(.045, .05, .06, 16), L.paint('#111118', 'metal', { metal: .6, rough: .2 })); lens.rotation.x = Math.PI / 2; lens.position.z = .09; camG.add(lens); }
const led = L.pmesh(new THREE.SphereGeometry(.02, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff2a2a', toneMapped: false }), false); led.position.set(.07, .04, .08); camG.add(led);
// the old picture (cuadro) + the hole behind it
const PIC = { x: 1.7, y: 1.75, z: -2.86 };
const hole = L.pbox(.7, .5, .06, '#1a120c', 'plaster'); hole.position.set(PIC.x, PIC.y, -2.9); KI.add(hole);
const fortune = new THREE.Group(); fortune.position.set(PIC.x, PIC.y - .2, -2.86); KI.add(fortune);
for (let i = 0; i < 6; i++) { const s = stack(7 + (i % 3) * 3); s.rotation.x = Math.PI / 2; s.rotation.z = 0; s.position.set(-.22 + (i % 3) * .22, .06 + Math.floor(i / 3) * .17, .02); fortune.add(s); }
const env = TK.board(160, 110, .26, (g, w, h) => { g.fillStyle = '#f4ead0'; g.fillRect(0, 0, w, h); g.lineWidth = 5; g.strokeStyle = '#8a6a3a'; g.strokeRect(3, 3, w - 6, h - 6); g.beginPath(); g.moveTo(3, 3); g.lineTo(w / 2, h * .55); g.lineTo(w - 3, 3); g.stroke(); g.fillStyle = '#c8283a'; g.beginPath(); g.arc(w / 2, h * .55, 12, 0, 7); g.fill(); });
env.position.set(.12, .3, .1); env.rotation.z = -.1; fortune.add(env);
const glowL = new THREE.PointLight('#ffd890', 0, 3, 1.5); glowL.position.set(PIC.x, PIC.y, -2.4); KI.add(glowL);
const pic = new THREE.Group(); KI.add(pic);
{ const p = TK.board(300, 240, .9, photoDraw); pic.add(p); const back = L.pbox(.92, .74, .04, '#6a4220', 'wood'); back.position.z = -.03; pic.add(back);
  const rib = TK.board(80, 80, .16, (g) => { g.fillStyle = INK; g.beginPath(); g.moveTo(0, 0); g.lineTo(80, 0); g.lineTo(80, 80); g.fill(); }); rib.position.set(.37, .27, .01); pic.add(rib); }
const resetPic = () => { pic.position.set(PIC.x, PIC.y, PIC.z + .04); pic.rotation.set(0, 0, 0); pic.visible = true; };
// money on the table (per day)
const cash = new THREE.Group(); cash.position.set(0, .885, -.75); KI.add(cash);
const loose = []; for (let i = 0; i < 9; i++) { E.srand(i * 7 + 2); const b = bill(i < 1 ? 100 : i < 3 ? 100 : 100); b.position.set(E.rr(-.45, .45), i * .003, E.rr(-.18, .18)); b.rotation.z = E.rr(-.6, .6); cash.add(b); loose.push(b); }
const piles = []; for (let i = 0; i < 4; i++) { const s = stack(6 + i * 2); s.position.set(-.3 + i * .2, 0, .02); s.rotation.y = (i - 1.5) * .3; cash.add(s); piles.push(s); }
const showCash = (n, p = 0) => { loose.forEach((b, i) => b.visible = i < n); piles.forEach((s, i) => s.visible = i < p); };
// mug (taza)
const mug = new THREE.Group(); KI.add(mug);
{ const c = L.pmesh(new THREE.CylinderGeometry(.06, .055, .12, 16), L.paint('#ffffff', 'grain')); mug.add(c); const hdl = L.pmesh(new THREE.TorusGeometry(.035, .012, 8, 16), L.paint('#ffffff', 'grain')); hdl.position.x = .065; mug.add(hdl);
  const cof = L.pmesh(new THREE.CylinderGeometry(.052, .052, .01, 16), L.paint('#5a3218', 'grain')); cof.position.y = .055; mug.add(cof); const rd = L.pmesh(new THREE.TorusGeometry(.061, .008, 6, 20), L.paint('#e8453c', 'grain')); rd.rotation.x = Math.PI / 2; rd.position.y = .02; mug.add(rd); }
const tablet = TK.board(320, 220, .5, (g, w, h) => { g.fillStyle = '#1a1a20'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a7a6a'; g.fillRect(14, 14, w - 28, h - 28); g.fillStyle = '#ff2a2a'; g.beginPath(); g.arc(40, 40, 10, 0, 7); g.fill(); TK.text(g, 'REC', 80, 40, 22, '#ffffff'); }, { glow: true });
tablet.position.set(.15, 1.02, -.6); tablet.rotation.x = -.5; KI.add(tablet);

// =============== BEDROOM (night) ===============
const RB = TK.room({ wall: '#8aa0d8', wall2: '#7a90c8', floor: '#7a5a44', door: '#5a3a22', lampI: 2, blanket: '#c86a8a' }); const BD = RB.G; RB.desk.visible = false;
{ const { g, t } = RB.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#060a20'); gr.addColorStop(1, '#1a2450'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(160, 80, 18, 0, 7); g.fill(); t.needsUpdate = true; }
const nightT = L.rbox(.5, .55, .45, .03, '#8a5634', 'wood'); nightT.position.set(1.0, .28, -2.3); BD.add(nightT);
const clock = TK.board(200, 120, .36, (g, w, h) => { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); TK.text(g, '3:00', w / 2, h / 2 + 4, 70, '#ff3a3a'); }, { glow: true }); clock.position.set(1.0, .7, -2.15); BD.add(clock);
const doorShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 2.3), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0, toneMapped: false })); doorShadow.position.set(4.86, 1.15, 1.2); doorShadow.rotation.y = -Math.PI / 2; BD.add(doorShadow);

// =============== cast ===============
const rosa = new Toon({ shirt: '#b88ad8', pants: '#6a4a8a', collar: '#f4e8f8', hair: { color: '#e4e4ea', style: 'bun' }, glasses: true, h: 1.6, seed: 13 });
const rosaN = new Toon({ shirt: '#f0e4f4', pants: '#e0d0e8', pattern: 'stripes', patternColor: '#d8b8e8', hair: { color: '#e4e4ea', style: 'bun' }, h: 1.6, seed: 13 });
const sombra = new Toon({ shirt: '#16141c', pants: '#121018', head: '#24222c', hair: { color: '#14121a', style: 'bun' }, h: 1.6, seed: 13 });
const cast = [rosa, rosaN, sombra];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); X.lie(c, false); c.sprite.material.opacity = 1; });
const bl = E.blinkAt;
const holdMug = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y - 10); g.fillStyle = '#ffffff'; g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.roundRect(-26, -30, 52, 58, 8); g.fill(); g.stroke(); g.beginPath(); g.arc(30, 0, 14, -1.4, 1.4); g.stroke(); g.fillStyle = '#e8453c'; g.fillRect(-24, 4, 48, 8); g.restore(); };
const holdTool = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y); g.rotate(-.6); g.fillStyle = '#e8453c'; g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.roundRect(-12, -40, 24, 46, 6); g.fill(); g.stroke(); g.fillStyle = '#c8ccd4'; g.fillRect(-4, -96, 8, 58); g.strokeRect(-4, -96, 8, 58); g.restore(); };
const holdLetter = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x - 20, y - 30); g.rotate(-.15); g.fillStyle = '#fbf3df'; g.lineWidth = 5; g.strokeStyle = INK; g.fillRect(-50, -66, 100, 132); g.strokeRect(-50, -66, 100, 132); g.strokeStyle = '#4a4a7a'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-36, -44 + i * 18); g.lineTo(36, -44 + i * 18); g.stroke(); } g.restore(); };

// ---------- 2D overlays ----------
function cctv(t, o = {}) {
  ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = .85; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#9ad8a8'; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.save(); ctx.globalAlpha = .12; ctx.fillStyle = '#000'; for (let y = (t * 120) % 6; y < H; y += 6) ctx.fillRect(0, y, W, 2); ctx.restore();
  E.srand(Math.floor(t * 30)); ctx.save(); ctx.globalAlpha = .08; ctx.fillStyle = '#fff'; for (let i = 0; i < 400; i++) ctx.fillRect(E.rr(0, W), E.rr(0, H), 2, 2); ctx.restore();
  ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,.8)'; const m = 60, c = 80;
  for (const [x, y, sx, sy] of [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x, y + sy * c); ctx.lineTo(x, y); ctx.lineTo(x + sx * c, y); ctx.stroke(); }
  if (Math.floor(t * 2) % 2 === 0) { ctx.fillStyle = '#ff2a2a'; ctx.beginPath(); ctx.arc(110, 150, 16, 0, 7); ctx.fill(); }
  ctx.font = '900 46px CapFont, Inter'; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('REC', 140, 152);
  const s = Math.floor((o.sec ?? 0) + Math.max(0, t - (o.t0 ?? t))); ctx.textAlign = 'right'; ctx.fillText(`03:00:${String(s % 60).padStart(2, '0')}`, W - 90, 152);
  ctx.font = '900 36px CapFont, Inter'; ctx.textAlign = 'left'; ctx.fillText('CAM 1 · COCINA', 90, H - 120); ctx.restore();
}
function bankLetter(t, t0) {
  if (t < t0) return; const k = backOut(t0, t0 + .25, t); ctx.save(); ctx.translate(W - 300, 620); ctx.rotate(.07); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; ctx.fillStyle = '#fbf8f0'; ctx.fillRect(-220, -280, 440, 560); ctx.shadowColor = 'transparent'; ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.strokeRect(-220, -280, 440, 560);
  ctx.fillStyle = '#1e3a7a'; ctx.fillRect(-220, -280, 440, 90); TK.text(ctx, 'BANCO', 0, -236, 54, '#ffffff');
  TK.text(ctx, 'AVISO DE', 0, -140, 50, INK); TK.text(ctx, 'DESALOJO', 0, -84, 58, '#c8283a');
  ctx.fillStyle = '#c8ccd4'; for (let i = 0; i < 5; i++) ctx.fillRect(-170, -20 + i * 34, 340 - (i % 2) * 80, 14);
  ctx.restore(); if (t > t0 + .35) TK.stamp('30 DÍAS', W - 300, 880, 74, t0 + .35, t, -.15);
}
function bigNote(t, t0, lines, o = {}) {
  if (t < t0) return; const pop = backOut(t0, t0 + .25, t), k = easeOut(t0 + .1, t0 + .45, t); ctx.save(); ctx.translate(W / 2, o.y ?? 700); ctx.rotate(-.03); ctx.scale(pop * (o.s ?? 1), pop * (o.s ?? 1));
  const w = 860, h = lerp(120, o.h ?? 560, k); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16; ctx.fillStyle = '#fbf3df'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 10); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(120,90,50,.3)'; ctx.lineWidth = 3; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-w / 2 + 30, -h / 2 + h * i / 5); ctx.lineTo(w / 2 - 30, -h / 2 + h * i / 5); ctx.stroke(); }
  if (k > .9) lines.forEach(([s, size, kk, col], i) => X.hand(ctx, s, 0, -h / 2 + 100 + i * size * 1.3, size, kk, col ?? '#2a2a5a'));
  ctx.restore();
}
const money = (x, y, t, t0, n = 8) => { if (t < t0) return; for (let i = 0; i < n; i++) { E.srand(i * 11 + 5); const q = clamp((t - t0 - i * .05) / 1.2); if (q <= 0 || q >= 1) continue; const px = x + E.rr(-260, 260) * q, py = y - 380 * q + 520 * q * q, r = E.rr(-3, 3) * q;
  ctx.save(); ctx.translate(px, py); ctx.rotate(r); ctx.globalAlpha = 1 - q * q; ctx.fillStyle = '#7fb27a'; ctx.lineWidth = 5; ctx.strokeStyle = '#2f5a34'; ctx.fillRect(-60, -28, 120, 56); ctx.strokeRect(-60, -28, 120, 56); TK.text(ctx, '$', 0, 2, 40, '#2f5a34'); ctx.restore(); } };
const lockIcon = (x, y, t, t0, s = 1) => { if (t < t0) return; const k = backOut(t0, t0 + .22, t) * s; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.fillStyle = '#ffd23f';
  ctx.beginPath(); ctx.arc(0, -40, 40, Math.PI, 0); ctx.lineWidth = 22; ctx.strokeStyle = '#c8ccd4'; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.roundRect(-62, -40, 124, 100, 16); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 4, 12, 0, 7); ctx.fill(); ctx.fillRect(-5, 4, 10, 28); ctx.restore(); };

const ENV = {
  night: { skyTop: '#060a1e', skyBot: '#1c2550', fog: ['#141a38', 18, 80], hemiSky: '#6a7ab8', hemiGround: '#1a1a24', hemiI: .7, sunI: .6, sunColor: '#a8b8f0', sunDir: [.4, .9, .6], stars: true, exposure: 1.12, tint: '#c8d0f0' },
  kitchen: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe8c8', hemiGround: '#6a4a2a', hemiI: 1.15, sunI: 1.3, sunColor: '#fff0d8', sunDir: [.4, .9, .9], exposure: 1.14, tint: '#fff4e4' },
  kitNight: { skyTop: '#223', skyBot: '#334', fog: ['#101626', 8, 22], hemiSky: '#8a9ae0', hemiGround: '#24242c', hemiI: 1.0, sunI: .8, sunColor: '#a8b8e0', sunDir: [.3, 1, .6], exposure: 1.08, tint: '#c8d4f0' },
  cctv: { skyTop: '#223', skyBot: '#334', fog: ['#101418', 6, 16], hemiSky: '#c8d8c8', hemiGround: '#20241e', hemiI: .9, sunI: .6, sunColor: '#d8e8d8', sunDir: [.3, 1, .6], exposure: 1.25, tint: '#e0e8e0' },
  bed: { skyTop: '#223', skyBot: '#334', fog: ['#0c1024', 8, 20], hemiSky: '#7a8ae0', hemiGround: '#20202a', hemiI: .95, sunI: .7, sunColor: '#a8b8f0', sunDir: [.3, 1, .6], exposure: 1.1, tint: '#b8c4f0' },
  warm: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffd8a8', hemiGround: '#6a4a2a', hemiI: 1.15, sunI: 1.3, sunColor: '#ffc890', sunDir: [.4, .9, .9], exposure: 1.16, tint: '#fff0de' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const resetKI = (day = false) => { setSky(day ? 'day' : 'night'); resetPic(); showCash(0); fortune.visible = false; glowL.intensity = 0; mug.visible = false; tablet.visible = false; R.lampLight.intensity = day ? 5 : 3.5; led.visible = true; chair.visible = false; };

// ===================== SHOTS =====================
// 0 — "Cada noche alguien entraba a la casa de Rosa." the lilac house at night, a shadow slips past the window
const C1 = CUT(1), tAlg = T(0, 'alguien'), tRos = T(0, 'rosa.');
S(0, C1, 'EX', 'night', (t, lt) => {
  only(EX, sombra); exWin.forEach((w, i) => w.material.color.set(i === 1 && Math.sin(t * 3) > .3 ? '#8a6a44' : '#ffc878'));
  const k = clamp((t - tAlg) / 1.4); sombra.set(lerp(-2.8, -.5, k), 0, 2.2); sombra.draw({ back: true, facing: 1, ...E.walkPose(t, .7, .5) }); sombra.group.visible = t > tAlg - .2 && t < tRos + .4;
  const kk = easeOut(0, C1, lt); E.cam(v3(lerp(1.2, .4, kk), lerp(3.4, 2.4, kk), lerp(19, 14, kk)), v3(0, 2.2, 0), 46, lerp(-3, 0, kk)); lens = { focus: lerp(18, 13, kk), blur: 4 };
  fx = (t) => { TK.title(t, ['CADA NOCHE', 'ALGUIEN ENTRABA…'], tRos + .1, ['#ffffff', '#ffd23f'], 300, 104); if (t > tRos) F.pill('LA CASA DE ROSA', W / 2, 330, 72, '#8a5ad8', tRos, t); E.vignette(.6); };
});
// 1 — "Pero no robaba nada: le dejaba dinero." the kitchen table: bills glowing
const C2 = CUT(2), tNada = T(1, 'nada:'), tDin = T(1, 'dinero.');
S(C1, C2, 'KI', 'kitNight', (t, lt) => {
  only(KI); resetKI(); showCash(t > tDin - .1 ? 9 : 0, t > tDin ? 2 : 0);
  E.cam(v3(lerp(.4, .2, lt), lerp(2.0, 1.8, lt), lerp(2.4, 2.0, lt)), v3(0, .95, -.75), 42, 2); lens = { focus: 2.4, blur: 10 };
  fx = (t) => { if (t > tNada - .1) TK.stamp('NO ROBABA NADA', W / 2, 330, 84, tNada - .1, t, -.08, '#ffffff'); if (t > tDin - .1) { X.rays(t, .5, W / 2, 900, '200,255,200'); money(W / 2, 900, t, tDin - .1, 10); F.pill('LE DEJABA DINERO', W / 2, 470, 70, '#2f8a4a', tDin, t); } E.vignette(.55); };
}, { hard: true });
// 2 — "Rosa tenía setenta años, acababa de perder a su esposo y el banco estaba a punto de quitarle la casa."
const C3 = CUT(3), tSet = T(2, 'setenta'), tEsp = T(2, 'esposo'), tBan = T(2, 'banco');
S(C2, C3, 'KI', 'kitchen', (t, lt) => {
  only(KI, rosa); resetKI(true); const look = t > tEsp && t < tBan;
  rosa.set(2.45, 0, -2.0); rosa.draw({ face: t > tBan ? 'worried' : t > tEsp ? 'sad' : 'content', facing: look ? -1 : 1, look: look ? [-1, .2] : [.4, 0], back: false, armL: [10, 10], armR: [-10, -10], headTilt: t > tEsp ? -8 : 0, sticker: t > tBan ? 'sweat' : t > tEsp + .3 ? 'tear' : null, stickerK: 1.1, blink: bl(t, 3) });
  const k = easeOut(0, C3 - C2, lt); E.cam(v3(lerp(1.7, 2.0, k), 1.55, lerp(2.4, 1.8, k)), v3(lerp(2.3, 2.05, ss(tEsp - .2, tEsp + .4, t)), 1.5, -2.2), 44, -1); lens = { focus: 4, blur: 7 };
  fx = (t) => { if (t > tSet - .05) F.pill('70 AÑOS', W / 2 - 220, 330, 76, '#8a5ad8', tSet - .05, t); if (t > tEsp) F.pill('VIUDA', W / 2 + 220, 330, 76, '#3a3a5a', tEsp, t, '#ffffff', .05); bankLetter(t, tBan); E.vignette(.5); };
}, { hard: true });
// 3 — "Un lunes encontró cien dólares en la mesa de la cocina. Pensó que los había olvidado ahí."
const C5 = CUT(5), tCien = T(3, 'cien'), tPen = T(4, 'pensó');
S(C3, C5, 'KI', 'kitchen', (t, lt) => {
  only(KI, rosa); resetKI(true); showCash(1); mug.visible = false;
  rosa.set(.55, 0, -.25); rosa.draw({ face: t > tPen ? 'think' : t > tCien ? 'shock' : 'neutral', facing: -1, look: [-.7, .8], lean: 12, armL: [10, 10], armR: t > tPen ? [-30, -140] : [-60, -30], sticker: t > tPen ? 'sweat' : null, blink: bl(t, 1) });
  E.cam(v3(lerp(-.7, -.5, lt / 4), lerp(1.95, 1.85, lt / 4), lerp(3.5, 3.2, lt / 4)), v3(.3, 1.15, -.6), 42, 1); lens = { focus: 2.5, blur: 11 };
  fx = (t) => { Q.timeCard('LUNES', C3, t, { bg: '#2a6ad8' }); if (t > tCien) TK.stamp('$100', W / 2, 500, 120, tCien, t, -.1, '#2f8a4a'); if (t > tPen) Q.thinkText('¿LOS OLVIDÉ?', W / 2 + 120, 760, 56, tPen, t); E.vignette(.5); };
}, { hard: true });
// 4 — "El martes aparecieron doscientos."
const C6 = CUT(6), tDos = T(5, 'doscientos.');
S(C5, C6, 'KI', 'kitchen', (t, lt) => {
  only(KI, rosa); resetKI(true); showCash(t > tDos - .1 ? 2 : 0);
  rosa.set(-.6, 0, -.2); rosa.draw({ face: t > tDos ? 'awe' : 'suspicious', facing: 1, look: [.6, .8], lean: 8, armL: [150, 20], armR: [-10, -10] });
  E.cam(v3(.5, lerp(2.0, 1.85, lt), lerp(3.4, 3.1, lt)), v3(-.3, 1.15, -.6), 42, -2); lens = { focus: 2.5, blur: 11 };
  fx = (t) => { Q.timeCard('MARTES', C5, t, { bg: '#e8853a' }); if (t > tDos - .05) { TK.stamp('$200', W / 2, 500, 130, tDos - .05, t, .08, '#2f8a4a'); money(W / 2, 900, t, tDos, 6); } E.vignette(.5); };
}, { hard: true });
// 5 — "El miércoles, quinientos." piles of bills, Rosa terrified
const C7 = CUT(7), tQui = T(6, 'quinientos.');
S(C6, C7, 'KI', 'kitchen', (t, lt) => {
  only(KI, rosa); resetKI(true); showCash(t > tQui - .1 ? 9 : 2, t > tQui - .1 ? 3 : 0);
  rosa.set(.0, 0, .2); rosa.draw({ face: t > tQui ? 'terror' : 'shock', facing: -1, look: [0, .9], armL: [150, 30], armR: [-150, -30], sticker: 'shiver', stickerK: t > tQui ? 1 : 0, t });
  E.cam(v3(0, lerp(2.4, 2.2, lt), lerp(2.8, 2.4, lt)), v3(0, 1.05, -.5), 44, shake(t, tQui, .4, .5)); lens = { focus: 2.6, blur: 9 };
  fx = (t) => { Q.timeCard('MIÉRCOLES', C6, t, { bg: '#c8283a' }); if (t > tQui - .05) { TK.stamp('$500', W / 2, 500, 150, tQui - .05, t, -.1, '#2f8a4a'); money(W / 2 + 280, 1000, t, tQui - .05, 10); E.flash((1 - (t - tQui) / .15) * .5); } E.vignette(.5); };
}, { hard: true });
// 6 — "Revisó las puertas. Cerradas." Rosa tugs the door handle; a padlock pops
const C9 = CUT(9), tCer = T(8, 'cerradas.');
S(C7, C9, 'KI', 'kitNight', (t, lt) => {
  only(KI, rosa); resetKI(); R.lampLight.intensity = 3;
  rosa.set(4.2, 0, 1.4); rosa.draw({ face: t > tCer ? 'suspicious' : 'determined', facing: 1, look: [1, 0], lean: -6 + Math.sin(t * 22) * 4 * (t < tCer ? 1 : 0), armL: [80, 0], armR: [-60, -20] });
  E.cam(v3(2.6, 1.6, lerp(3.4, 3.0, lt)), v3(4.4, 1.3, 1.2), 44, 2); lens = { focus: 2.6, blur: 9 };
  fx = (t) => { F.pill('PUERTAS', W / 2, 330, 80, '#5a3020', C7 + .05, t); lockIcon(W / 2 + 230, 720, t, tCer); if (t > tCer) TK.stamp('CERRADAS', W / 2, 470, 96, tCer, t, -.1); E.vignette(.55); };
}, { hard: true });
// 7 — "Revisó las ventanas. Cerradas también." at the window, pushing it, moon outside
const C11 = CUT(11), tTam = T(10, 'cerradas');
S(C9, C11, 'KI', 'kitNight', (t, lt) => {
  only(KI, rosa); resetKI(); R.lampLight.intensity = 3;
  rosa.set(-1.6, 0, -2.25); rosa.draw({ back: true, facing: 1, armL: [150, 30], armR: [-150, -30], lean: Math.sin(t * 18) * 3 * (t < tTam ? 1 : 0) });
  E.cam(v3(-1.0, 1.9, lerp(2.6, 2.2, lt)), v3(-1.6, 2.15, -2.8), 50, -2); lens = { focus: 3.4, blur: 6 };
  fx = (t) => { F.pill('VENTANAS', W / 2, 330, 80, '#2a4a8a', C9 + .05, t); lockIcon(W / 2 - 240, 760, t, tTam); if (t > tTam) TK.stamp('CERRADAS TAMBIÉN', W / 2, 470, 84, tTam, t, .06); E.vignette(.55); };
}, { hard: true });
// 8 — "Cambió las cerraduras, pero al día siguiente había más dinero." screwdriver at the door, then the cash pile again
const C12 = CUT(12), tPero = T(11, 'pero'), tMas = T(11, 'más');
S(C11, C12, 'KI', 'kitchen', (t, lt) => {
  only(KI, rosa); resetKI(t > tPero); const after = t > tPero;
  if (!after) { rosa.set(4.2, 0, 1.4); rosa.draw({ face: 'strain', facing: 1, look: [1, 0], lean: 4, armL: [10, 10], armR: [-80 + Math.sin(t * 16) * 15, -30], extra: holdTool }); E.cam(v3(2.7, 1.5, 3.0), v3(4.4, 1.2, 1.2), 44, 2); lens = { focus: 2.6, blur: 9 }; }
  else { showCash(9, 4); rosa.set(.55, 0, -.2); rosa.draw({ face: t > tMas ? 'furious' : 'shock', facing: -1, look: [-.6, .8], armL: [40, -120], armR: [-40, 120], sticker: t > tMas ? 'vein' : 'exclaim', stickerK: 1.1 });
    E.cam(v3(-.6, 2.0, 3.3), v3(.25, 1.15, -.6), 42, shake(t, tMas, .3, .4)); lens = { focus: 2.5, blur: 10 }; }
  fx = (t) => { if (!after) { F.pill('CERRADURAS NUEVAS', W / 2, 330, 70, '#4a5a6a', C11 + .05, t); F.spark(W / 2 + 260, 820, 40 + 10 * Math.sin(t * 30), .9, '#ffd23f'); }
    else { Q.timeCard('AL DÍA SIGUIENTE', tPero, t, { bg: '#2a6ad8', size: 70 }); if (t > tMas) { TK.stamp('¡MÁS DINERO!', W / 2, 500, 100, tMas, t, -.08, '#2f8a4a'); money(W / 2, 900, t, tMas, 10); } } E.vignette(.5); };
}, { hard: true });
// 9 — "Alguien estaba entrando mientras ella dormía." Rosa asleep, the clock 3:00, a shadow across the door
const C13 = CUT(13), tEnt = T(12, 'entrando'), tDor = T(12, 'dormía.');
S(C12, C13, 'BD', 'bed', (t, lt) => {
  only(BD, rosaN); X.lie(rosaN, true, Math.PI / 2); rosaN.set(2.4, 1.0, -1.85); rosaN.draw({ rot: -90, face: t > tDor + .2 ? 'worried' : 'sleep', facing: 1, armL: [10, 0], armR: [-10, 0] });
  doorShadow.material.opacity = .55 * ss(tEnt, tEnt + .8, t); RB.leaf.rotation.y = -.5 * ss(tEnt - .2, tEnt + .6, t);
  E.cam(v3(lerp(-.9, -.5, lt / 2.5), 1.9, lerp(-1.2, -1.4, lt / 2.5)), v3(2.4, 1.15, -1.95), 46, -3); lens = { focus: 3.2, blur: 7 };
  fx = (t) => { const [zx, zy] = TK.toScreen(2.4, 1.3, -2.6); X.zzz(zx + 40, zy - 60, t, 1, 1); if (t > tEnt) { E.vignette(.75); ctx.save(); ctx.globalAlpha = .7 * ss(tEnt, tEnt + .6, t); ctx.fillStyle = '#05050a'; ctx.beginPath(); ctx.ellipse(W - 140, 1450, 150, 520, -.15, 0, 7); ctx.fill(); ctx.restore(); } if (t > tDor - .1) F.pill('MIENTRAS DORMÍA', W / 2, 330, 72, '#2a2a5a', tDor - .1, t); E.vignette(.55); };
}, { hard: true });
// 10 — "Muerta de miedo, escondió una cámara en la cocina y se fue a dormir." she hides a camera on the shelf, red LED
const C14 = CUT(14), tCam = T(13, 'cámara'), tFue = T(13, 'fue');
S(C13, C14, 'KI', 'kitNight', (t, lt) => {
  only(KI, rosaN); resetKI(); R.lampLight.intensity = 2.5; led.visible = t > tCam && Math.floor(t * 3) % 2 === 0;
  const go = easeOut(tFue - .1, C14, t); rosaN.set(lerp(-2.0, -.2, go), 0, lerp(-2.1, -.6, go)); rosaN.draw(Object.assign(go > .05 ? E.walkPose(t, 1.2, .7) : {}, { face: 'scared', facing: go > .05 ? 1 : -1, look: [-.6, -.8], armL: go > .05 ? [10, 10] : [150, -30], armR: go > .05 ? [-10, -10] : [-150, 30], sticker: 'sweat', stickerK: 1 }));
  E.cam(v3(-.6, 2.0, lerp(1.6, 1.3, lt / 3)), v3(-1.8, 1.8, -2.4), 44, 2); lens = { focus: 2.6, blur: 9 };
  fx = (t) => { if (t > C13) F.pill('MUERTA DE MIEDO', W / 2, 330, 70, '#5a2a8a', C13 + .05, t); if (t > tCam) { const [x, y] = TK.toScreen(camG.position.x, camG.position.y, camG.position.z); F.pulse(x, y, t, tCam, '255,58,58'); TK.stamp('CÁMARA OCULTA', W / 2, 470, 80, tCam, t, .06); } E.vignette(.6); };
}, { hard: true });
// 11 — "A la mañana siguiente, puso el video." morning, coffee mug, the tablet
const C15 = CUT(15), tVid = T(14, 'video.');
S(C14, C15, 'KI', 'kitchen', (t, lt) => {
  only(KI, rosa); resetKI(true); tablet.visible = true; chair.visible = true;
  rosa.set(1.05, .22, -.9); rosa.draw(Object.assign({}, E.POSES.sit, { face: t > tVid ? 'suspicious' : 'worried', facing: -1, look: [-1, .6], armR: [-60, -90], extra: holdMug }));
  E.cam(v3(lerp(.0, .3, lt), 1.8, lerp(3.8, 3.4, lt)), v3(.7, 1.2, -.8), 42, 1); lens = { focus: 2.8, blur: 10 };
  fx = (t) => { Q.timeCard('A LA MAÑANA', C14, t, { bg: '#e8853a', size: 76 }); if (t > tVid) F.pill('▶ PUSO EL VIDEO', W / 2, 480, 70, '#c8283a', tVid, t); E.vignette(.5); };
}, { hard: true });
// 12 — "A las tres en punto apareció una sombra. La sombra caminó despacio, se acercó a la luz…" CCTV
const tTres = T(15, 'tres'), tSom = T(15, 'sombra.'), tLuz = T(16, 'luz'), tRosa16 = T(16, 'rosa'), C17 = CUT(17);
S(C15, tRosa16 - .1, 'KI', 'cctv', (t, lt) => {
  only(KI, sombra, rosaN); resetKI(); R.lampLight.intensity = 1.8; led.visible = false;
  const w = clamp((t - tSom) / (tLuz - tSom + .3)); const x = lerp(3.8, 1.2, w), z = lerp(1.6, -.3, w);
  const lit = ss(tLuz - .15, tLuz + .25, t); sombra.group.visible = t > tSom - .3 && lit < 1; rosaN.group.visible = lit > 0;
  for (const c of [sombra, rosaN]) { c.set(x, 0, z); c.draw(Object.assign(E.walkPose(t, .5, .35), { face: 'sleep', facing: -1, look: [-1, 0], armL: [80, 0], armR: [-80, 0] })); }
  sombra.sprite.material.opacity = 1 - lit; rosaN.sprite.material.opacity = lit;
  E.cam(v3(-2.05, 2.05, -2.4), v3(lerp(3.2, 1.3, w), 1.0, lerp(1.2, -.2, w)), 50, 0); lens = { focus: 3, blur: 0 };
  fx = (t) => { cctv(t, { sec: 0, t0: C15 }); if (t > tTres - .05 && t < tSom) TK.stamp('3:00 A.M.', W / 2, 520, 110, tTres - .05, t, -.06, '#ffffff'); if (t > tSom && t < tLuz) F.pill('UNA SOMBRA', W / 2, 520, 76, '#111118', tSom, t); };
}, { hard: true });
// 13 — "…y Rosa soltó la taza." Rosa at the table, mug falls and shatters
const tSol = T(16, 'soltó');
S(tRosa16 - .1, C17, 'KI', 'kitchen', (t, lt) => {
  only(KI, rosa); resetKI(true); tablet.visible = true; chair.visible = true; const f = clamp((t - tSol) / .4);
  rosa.set(1.05, .22, -.9); rosa.draw(Object.assign({}, E.POSES.sit, { face: 'terror', facing: -1, look: [-1, .6], armR: [-60 + f * 50, -90 + f * 80], extra: f > 0 ? null : holdMug, sticker: 'shiver', stickerK: 1, t }));
  mug.visible = f > 0 && f < 1; mug.position.set(.65 - f * .1, 1.15 - f * f * 1.1, -.55); mug.rotation.z = f * 2.4;
  E.cam(v3(.1, 1.75, 3.0), v3(.7, 1.2, -.7), 42, shake(t, tSol + .4, .3, .4)); lens = { focus: 2.4, blur: 11 };
  fx = (t) => { if (t > tSol + .38) { const [x, y] = TK.toScreen(.55, .05, -.55); X.shards(t, tSol + .38, x, y, { n: 20, speed: 700 }); TK.stamp('¡CRASH!', W / 2 - 160, 1500, 110, tSol + .38, t, -.12, '#ffffff'); } E.vignette(.55); };
}, { hard: true });
// 14 — "¡Era ella misma!" CCTV zoom on the face in the light
const C18 = CUT(18), tMis = T(17, 'misma!');
S(C17, C18, 'KI', 'cctv', (t, lt) => {
  only(KI, rosaN); resetKI(); R.lampLight.intensity = 1.8; led.visible = false;
  rosaN.set(1.2, 0, -.3); rosaN.draw({ face: 'sleep', facing: -1, look: [-1, 0], armL: [80, 0], armR: [-80, 0], blink: false });
  const k = easeOut(0, .5, lt); E.cam(v3(lerp(-2.05, -.2, k), lerp(2.05, 1.6, k), lerp(-2.4, 1.6, k)), v3(1.2, 1.3, -.3), lerp(64, 40, k), 0); lens = { focus: 3, blur: 0 };
  fx = (t) => { cctv(t, { sec: 9, t0: C17 }); E.glitch(t, (1 - lt / .3) * .8); if (t > C17 + .15) TK.stamp('¡ERA ELLA MISMA!', W / 2, 470, 96, C17 + .15, t, -.08, '#ffd23f'); };
}, { hard: true });
// 15 — "Caminaba dormida." sleepwalking, arms out, eyes shut, zzz
const C19 = CUT(19);
S(C18, C19, 'KI', 'cctv', (t, lt) => {
  only(KI, rosaN); resetKI(); R.lampLight.intensity = 1.8; led.visible = false;
  rosaN.set(lerp(1.4, 1.6, lt), 0, lerp(-.6, -1.6, lt / 1.2)); rosaN.draw(Object.assign(E.walkPose(t, .45, .3), { face: 'sleep', facing: 1, look: [1, 0], armL: [85, 0], armR: [-85, 0] }));
  E.cam(v3(-.8, 2.0, .9), v3(1.4, 1.1, -1.2), 44, 0); lens = { focus: 3, blur: 0 };
  fx = (t) => { cctv(t, { sec: 14, t0: C18 }); const [x, y] = TK.toScreen(1.5, 1.75, -1); X.zzz(x + 60, y - 30, t, 1, 1); F.pill('SONÁMBULA', W / 2, 470, 80, '#5a2a8a', C18 + .05, t); };
}, { hard: true });
// 16 — "Movía un cuadro viejo, metía la mano en la pared y sacaba los billetes."
const C20 = CUT(20), tCua = T(19, 'cuadro'), tMan = T(19, 'mano'), tSac = T(19, 'sacaba');
S(C19, C20, 'KI', 'cctv', (t, lt) => {
  only(KI, rosaN); resetKI(); R.lampLight.intensity = 1.8; led.visible = false;
  const mv = ss(tCua, tCua + .5, t); pic.position.set(PIC.x - mv * .75, PIC.y - mv * .1, PIC.z + .12); pic.rotation.z = mv * .2; fortune.visible = mv > .5; glowL.intensity = mv * 4;
  const reach = ss(tMan - .1, tMan + .3, t) * (1 - ss(tSac + .3, tSac + .6, t));
  rosaN.set(PIC.x + .1, 0, -2.25); rosaN.draw({ back: true, facing: -1, armL: [10, 10], armR: [-140 - reach * 20, 0], lean: reach * 4, extra: t > tSac + .3 ? (g, J) => { const [x, y] = J.arms[0][2]; g.fillStyle = '#7fb27a'; g.lineWidth = 5; g.strokeStyle = '#2f5a34'; g.fillRect(x - 40, y - 20, 80, 38); g.strokeRect(x - 40, y - 20, 80, 38); } : null });
  E.cam(v3(.2, 2.0, 1.4), v3(PIC.x - .2, 1.45, -2.5), 46, 0); lens = { focus: 3, blur: 0 };
  fx = (t) => { cctv(t, { sec: 31, t0: C19 }); if (t > tCua) F.pill('UN CUADRO VIEJO', W / 2, 470, 70, '#8a5a2a', tCua, t); if (t > tSac) F.pill('¡LOS BILLETES!', W / 2, 590, 70, '#2f8a4a', tSac, t); };
}, { hard: true });
// 17 — "Rosa corrió a quitar el cuadro." daylight, Rosa runs to the picture, lifts it off
const C21 = CUT(21), tQui2 = T(20, 'quitar');
S(C20, C21, 'KI', 'kitchen', (t, lt) => {
  only(KI, rosa); resetKI(true); const run = clamp((t - C20) / (tQui2 - C20)); const off = ss(tQui2, tQui2 + .5, t);
  pic.position.set(PIC.x - off * .9, PIC.y - off * .3, PIC.z + .25 * off); pic.rotation.z = off * .3; fortune.visible = off > .4; glowL.intensity = off * 6;
  rosa.set(lerp(-1.2, 1.4, run), 0, lerp(.4, -2.1, run)); rosa.draw(Object.assign(run < 1 ? E.runPose(t, 1.6) : { armL: [150, 10], armR: [-150, -10] }, { face: 'determined', facing: 1, look: [1, .2], back: run > .9 }));
  E.cam(v3(lerp(-1.0, .2, run), 1.7, lerp(3.2, 1.2, run)), v3(lerp(.2, 1.5, run), 1.5, -2.3), 46, 0); lens = { focus: lerp(4, 3, run), blur: 6 };
  fx = (t) => { E.speedLines(t, .35 * (1 - run)); E.vignette(.5); };
}, { hard: true });
// 18 — "Adentro había una fortuna y una carta de su esposo." the glowing hole
const C22 = CUT(22), tFor = T(21, 'fortuna'), tCar = T(21, 'carta');
S(C21, C22, 'KI', 'warm', (t, lt) => {
  only(KI, rosa); resetKI(true); pic.visible = false; fortune.visible = true; glowL.intensity = 7;
  rosa.set(PIC.x - .6, 0, -1.9); rosa.draw({ face: t > tCar ? 'crying' : 'awe', facing: 1, look: [1, .2], armL: [10, 10], armR: [-30, -140], sticker: t > tCar ? 'tear' : 'sparkle', stickerK: 1.2 });
  const k = easeOut(0, C22 - C21, lt); E.cam(v3(lerp(1.3, 1.2, k), 1.65, lerp(1.6, .9, k)), v3(PIC.x - .3, 1.5, -2.5), 46, 0); lens = { focus: lerp(3, 2.6, k), blur: 9 };
  fx = (t) => { X.rays(t, .55, W * .62, 760, '255,220,140'); if (t > tFor) TK.stamp('UNA FORTUNA', W / 2, 330, 96, tFor, t, -.08, '#ffd23f'); if (t > tCar) F.pill('Y UNA CARTA DE SU ESPOSO', W / 2, 470, 62, '#c8283a', tCar, t); E.vignette(.5); };
}, { hard: true });
// 19 — the letter: «Mi amor, ahorré toda la vida para ti. Quería que fuera una sorpresa.»
const C24 = CUT(24), tAho = T(22, 'ahorré'), tSor = T(23, 'sorpresa.');
S(C22, C24, 'KI', 'warm', (t, lt) => {
  only(KI, rosa); resetKI(true); pic.visible = false; fortune.visible = true; glowL.intensity = 5;
  rosa.set(.6, 0, -1.6); rosa.draw({ face: 'crying', facing: -1, look: [-.4, .6], armL: [10, 10], armR: [-70, -60], extra: holdLetter, sticker: 'tear', stickerK: 1.2 });
  E.cam(v3(.2, 1.7, lerp(3.2, 2.9, lt / 3)), v3(.4, 1.3, -1.6), 44, 1); lens = { focus: 3, blur: 12 };
  fx = (t) => { bigNote(t, C22, [['Mi amor,', 84, (t - C22 - .1) / .4], ['ahorré toda la', 72, (t - tAho) / .5], ['vida para ti.', 72, (t - tAho - .5) / .5], ['Quería que fuera', 64, (t - T(23, 'quería')) / .5], ['una sorpresa.', 72, (t - tSor) / .4, '#a8283a']], { y: 620, s: .95, h: 620 }); E.vignette(.5); };
}, { hard: true });
// 20 — «Por eso, cada noche, mientras dormías, te susurré dónde estaba.» flashback: the husband whispering at her bedside (sepia)
const C25 = CUT(25), tSus = T(24, 'susurré');
const esposo = new Toon({ shirt: '#5a6aa8', pants: '#3a3a4a', collar: '#f4f0e8', hair: { color: '#ececf0', style: 'side' }, beard: null, glasses: false, build: 'stout', h: 1.72, seed: 21 });
cast.push(esposo);
S(C24, C25, 'BD', 'bed', (t, lt) => {
  only(BD, rosaN, esposo); doorShadow.material.opacity = 0; RB.leaf.rotation.y = 0;
  X.lie(rosaN, true, Math.PI / 2); rosaN.set(2.4, 1.0, -1.85); rosaN.draw({ rot: -90, face: 'blissful', facing: 1, armL: [10, 0], armR: [-10, 0] });
  esposo.set(1.1, 0, -1.0); esposo.draw({ face: 'blissful', facing: 1, look: [1, .5], lean: 18, armL: [10, 10], armR: [-60, -40], talk: t > tSus ? .3 + .3 * Math.abs(Math.sin(t * 10)) : 0 });
  E.cam(v3(lerp(.4, .7, lt / 3), 2.0, lerp(4.4, 4.0, lt / 3)), v3(1.8, 1.25, -1.5), 44, -2); lens = { focus: 3.2, blur: 9 };
  fx = (t) => { TK.sepiaFrame(t, C24, 1); if (t > tSus) { const [x, y] = TK.toScreen(1.9, 1.5, -1.3); X.speech('«detrás del cuadro…»', x + 40, y - 120, 46, tSus, t, { tail: -1 }); } F.pill('CADA NOCHE', W / 2, 330, 76, '#8a5a2a', C24 + .05, t); E.vignette(.6); };
}, { hard: true });
// 21 — «Por si algún día yo te faltaba.» Rosa hugs the letter, the husband's picture, warm rays, blackout
S(C25, END, 'KI', 'warm', (t, lt) => {
  only(KI, rosa); resetKI(true); pic.visible = true; pic.position.set(PIC.x - .2, 1.35, -1.5); pic.rotation.set(-.15, -.35, 0); fortune.visible = true; glowL.intensity = 4;
  rosa.set(.6, 0, -1.6); rosa.draw({ face: 'crying', facing: 1, look: [1, .2], armL: [60, -110], armR: [-60, 110], extra: holdLetter, sticker: 'hearts', stickerK: 1 });
  const k = easeOut(0, END - C25, lt); E.cam(v3(lerp(.3, .6, k), lerp(1.6, 2.0, k), lerp(2.4, 3.8, k)), v3(.9, 1.35, -1.6), 44, 0); lens = { focus: lerp(2.6, 3.6, k), blur: lerp(10, 6, k) };
  fx = (t) => { X.rays(t, .55, W * .7, -80); bigNote(t, C25, [['Por si algún día', 80, (t - C25 - .1) / .5], ['yo te faltaba.', 84, (t - T(25, 'faltaba.»')) / .5, '#a8283a']], { y: 470, s: .75, h: 360 });
    TK.blackout(ss(END - .5, END, t)); E.vignette(.45); };
}, { hard: true });

E.run({
  duration: END, sets: { EX, KI, BD }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, 0), 22); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.1, push: .045, kick: .12 }, xfade: 4 / 30,
});
