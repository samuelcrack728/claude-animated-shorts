// Shared props for the 2026-12-10 "¿Qué pasaría si…?" batch (congelar, acelerar, crecer):
// 2D billboard animals (pigeon, mosquito, giraffe), F1 car, food truck, basketball hoop, Eiffel tower,
// Everest, a bed, a snap burst, a heart icon, lungs/oxygen bar and a speedometer.
import * as E from './engine.js';
import * as L from './look.js';
import * as TK from './toonkit.js';
import { INK, CARD_LAYER } from './toon.js';
const { THREE, ctx, W, H, clamp, lerp, backOut, ss } = E;

// ---------- billboard cards (always face the camera, drawn on the character layer) ----------
export function spriteCard(wm, cw, ch, draw) {
  const x = TK.canvasTex(cw, ch); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: x.t, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  sp.layers.set(CARD_LAYER); sp.renderOrder = 6; sp.scale.set(wm, wm * ch / cw, 1);
  sp.userData.redraw = (...a) => { x.g.setTransform(1, 0, 0, 1, 0, 0); x.g.clearRect(0, 0, cw, ch); draw(x.g, cw, ch, ...a); x.t.needsUpdate = true; };
  sp.userData.redraw(0); return sp;
}
const ink = (g, w) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; };
// pigeon in flight: flap 0..1 (0 = wings up). frozen = icy tint
export function pigeon() {
  return spriteCard(.7, 300, 220, (g, cw, ch, flap = 0, frozen = 0) => {
    g.translate(cw / 2, ch / 2 + 10); ink(g, 7);
    const wing = (s) => { g.save(); g.scale(s, 1); g.rotate(lerp(-1.0, .5, flap)); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(60, -70, 130, -60); g.quadraticCurveTo(100, -20, 0, 10); g.closePath(); g.fillStyle = frozen ? '#b8d4ec' : '#8a93a6'; g.fill(); g.stroke();
      g.beginPath(); g.moveTo(70, -45); g.lineTo(110, -50); g.moveTo(55, -25); g.lineTo(95, -30); g.stroke(); g.restore(); };
    wing(-1);
    g.beginPath(); g.ellipse(0, 12, 62, 34, -.1, 0, 7); g.fillStyle = frozen ? '#d8e8f8' : '#a9b0c0'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-58, 10); g.lineTo(-100, 0); g.lineTo(-96, 30); g.closePath(); g.fillStyle = frozen ? '#9ec0e0' : '#6a7080'; g.fill(); g.stroke();
    g.beginPath(); g.arc(58, -14, 26, 0, 7); g.fillStyle = frozen ? '#c8dcf0' : '#7a8aa0'; g.fill(); g.stroke();
    g.beginPath(); g.arc(46, 6, 16, 0, Math.PI); g.fillStyle = frozen ? '#a8d8d0' : '#4aa890'; g.fill();
    g.beginPath(); g.moveTo(82, -16); g.lineTo(104, -8); g.lineTo(82, -4); g.closePath(); g.fillStyle = '#f0b040'; g.fill(); g.stroke();
    g.beginPath(); g.arc(64, -20, 5.5, 0, 7); g.fillStyle = INK; g.fill();
    wing(1);
  });
}
// mosquito (big, cartoon) — splat > 0 turns it into a splat
export function mosquito() {
  return spriteCard(.5, 240, 200, (g, cw, ch, k = 0, splat = 0) => {
    g.translate(cw / 2, ch / 2); ink(g, 6);
    if (splat > 0) { g.fillStyle = '#c0283a'; g.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * 7, r = (i % 2 ? 40 : 80) * splat; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); return; }
    for (const s of [-1, 1]) { g.save(); g.rotate(s * (.4 + Math.sin(k * 60) * .25)); g.beginPath(); g.ellipse(s * 10, -46, 20, 46, s * .3, 0, 7); g.fillStyle = 'rgba(220,240,255,.75)'; g.fill(); g.stroke(); g.restore(); }
    g.beginPath(); g.ellipse(-20, 8, 48, 18, .15, 0, 7); g.fillStyle = '#5a4a3a'; g.fill(); g.stroke();
    g.beginPath(); g.arc(40, 0, 20, 0, 7); g.fillStyle = '#6a5a48'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(58, 4); g.lineTo(108, 20); g.stroke();
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-10 + i * 18, 20); g.lineTo(-30 + i * 18, 62); g.lineTo(-40 + i * 18, 80); g.stroke(); }
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(46, -6, 9, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(49, -6, 4, 0, 7); g.fill();
  });
}
// cartoon giraffe (side view, facing +x), height wm*1.6
export function giraffe() {
  return spriteCard(3.4, 400, 640, (g, cw, ch, t = 0, look = 0) => {
    g.translate(0, 0); ink(g, 7); const Y = '#f2b23a', S = '#b8621e';
    // legs
    for (const x of [120, 150, 250, 280]) { g.beginPath(); g.moveTo(x, 440); g.lineTo(x + (x % 3) * 2, 620); g.lineWidth = 18; g.strokeStyle = INK; g.stroke(); g.lineWidth = 11; g.strokeStyle = Y; g.stroke(); }
    ink(g, 7);
    // body
    g.beginPath(); g.ellipse(200, 420, 120, 62, -.12, 0, 7); g.fillStyle = Y; g.fill(); g.stroke();
    // neck
    g.beginPath(); g.moveTo(255, 400); g.quadraticCurveTo(300, 250, 300 + look * 6, 110); g.lineTo(340 + look * 6, 112); g.quadraticCurveTo(330, 260, 315, 420); g.closePath(); g.fillStyle = Y; g.fill(); g.stroke();
    g.fillStyle = S; E.srand(4); for (let i = 0; i < 14; i++) { const x = E.rr(110, 290), y = E.rr(380, 450); g.beginPath(); g.ellipse(x, y, 14, 11, E.rr(0, 3), 0, 7); g.fill(); }
    for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(300 + i * 2 + look * 3, 150 + i * 38, 10, 8, 0, 0, 7); g.fill(); }
    // tail
    g.beginPath(); g.moveTo(82, 410); g.quadraticCurveTo(60, 450, 66, 500); g.stroke();
    // head
    g.save(); g.translate(330 + look * 6, 95); g.rotate(.15 + Math.sin(t * 1.5) * .05);
    g.beginPath(); g.ellipse(14, 0, 50, 28, .1, 0, 7); g.fillStyle = Y; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(52, 8, 20, 18, 0, 0, 7); g.fillStyle = '#f6cf7a'; g.fill(); g.stroke();
    for (const x of [-12, 6]) { g.beginPath(); g.moveTo(x, -22); g.lineTo(x - 4, -52); g.stroke(); g.beginPath(); g.arc(x - 4, -56, 8, 0, 7); g.fillStyle = S; g.fill(); g.stroke(); }
    g.beginPath(); g.ellipse(-30, -10, 18, 8, -.5, 0, 7); g.fillStyle = Y; g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(18, -6, 13, 15, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(22 + look * 3, -6, 6, 0, 7); g.fill();
    g.restore();
  });
}
// ---------- 3D props ----------
export function f1(col = '#e8263a') {
  const g = new THREE.Group(); const P = { rough: .3, metal: .2, scale: .5 };
  const body = L.rbox(.9, .32, 4.2, .14, col, 'metal', P); body.position.y = .36; g.add(body);
  const nose = L.rbox(.5, .2, 1.2, .08, col, 'metal', P); nose.position.set(0, .28, 2.5); g.add(nose);
  const fw = L.rbox(1.9, .06, .45, .02, '#1e2026', 'metal', P); fw.position.set(0, .16, 2.95); g.add(fw);
  const rw = L.rbox(1.4, .08, .45, .02, '#1e2026', 'metal', P); rw.position.set(0, .95, -1.9); g.add(rw);
  for (const s of [-1, 1]) { const p = L.rbox(.06, .6, .5, .02, col, 'metal', P); p.position.set(s * .68, .7, -1.9); g.add(p); }
  const pod = L.rbox(1.6, .3, 1.7, .12, col, 'metal', P); pod.position.set(0, .38, -.3); g.add(pod);
  const air = L.rbox(.4, .45, .9, .1, col, 'metal', P); air.position.set(0, .7, -.6); g.add(air);
  const helm = L.pmesh(new THREE.SphereGeometry(.2, 16, 12), L.paint('#ffd23f', 'metal', { rough: .2 })); helm.position.set(0, .72, .45); g.add(helm);
  const wg = new THREE.CylinderGeometry(.36, .36, .38, 24); wg.rotateZ(Math.PI / 2); const tire = L.paint('#1a1c22', 'grain', { rough: .9 });
  g.userData.wheels = [];
  for (const [x, z] of [[-.85, 1.6], [.85, 1.6], [-.85, -1.4], [.85, -1.4]]) { const w = L.pmesh(wg, tire); w.position.set(x, .36, z); g.add(w); g.userData.wheels.push(w); }
  const num = TK.board(128, 128, .5, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); TK.text(c, '1', 64, 70, 90, '#111'); }); num.rotation.x = -Math.PI / 2; num.position.set(0, .53, 1.2); g.add(num);
  return g;
}
export function foodTruck() {
  const g = new THREE.Group(); const P = { rough: .4, metal: .1, scale: .5 };
  const box = L.rbox(2.4, 2.4, 4.6, .15, '#f4f0e6', 'metal', P); box.position.set(0, 1.9, -.6); g.add(box);
  const cab = L.rbox(2.3, 1.7, 1.6, .2, '#e8453c', 'metal', P); cab.position.set(0, 1.4, 2.4); g.add(cab);
  const sign = TK.board(512, 128, 2.3, (c) => { c.fillStyle = '#ffd23f'; c.fillRect(0, 0, 512, 128); TK.text(c, 'COMIDA', 256, 72, 86, '#c0281c'); }); sign.rotation.y = Math.PI / 2; sign.position.set(1.22, 2.5, -.6); g.add(sign);
  const s2 = sign.clone(); s2.rotation.y = -Math.PI / 2; s2.position.x = -1.22; g.add(s2);
  const wg = new THREE.CylinderGeometry(.45, .45, .35, 20); wg.rotateZ(Math.PI / 2); const tire = L.paint('#1a1c22', 'grain', { rough: .9 });
  for (const [x, z] of [[-1.1, 2.3], [1.1, 2.3], [-1.1, -1.8], [1.1, -1.8]]) { const w = L.pmesh(wg, tire); w.position.set(x, .45, z); g.add(w); }
  return g;
}
export function hoop() {
  const g = new THREE.Group();
  const pole = L.pmesh(new THREE.CylinderGeometry(.08, .1, 3.3, 12), L.paint('#3a4050', 'metal')); pole.position.set(0, 1.65, -.6); g.add(pole);
  const arm = L.rbox(.1, .1, .65, .03, '#3a4050', 'metal'); arm.position.set(0, 3.2, -.3); g.add(arm);
  const bb = TK.board(360, 240, 1.8, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 360, 240); c.lineWidth = 14; c.strokeStyle = '#e8453c'; c.strokeRect(8, 8, 344, 224); c.strokeRect(120, 110, 120, 100); }); bb.position.set(0, 3.45, 0); g.add(bb);
  const ring = L.pmesh(new THREE.TorusGeometry(.23, .025, 8, 32), L.paint('#ff6a1a', 'metal', { rough: .3 })); ring.rotation.x = Math.PI / 2; ring.position.set(0, 3.05, .3); g.add(ring);
  const net = new THREE.Mesh(new THREE.CylinderGeometry(.23, .16, .4, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true })); net.position.set(0, 2.84, .3); g.add(net);
  return g;
}
export function eiffel(h = 30) {
  const g = new THREE.Group(); const m = L.paint('#8a5a3a', 'metal', { rough: .6, scale: .5 }), d = L.paint('#6a4028', 'metal', { rough: .6 });
  const leg = (x, z) => { const l = L.pmesh(new THREE.CylinderGeometry(.05 * h, .09 * h, .42 * h, 4), m); l.position.set(x * .16 * h, .2 * h, z * .16 * h); l.rotation.z = -x * .38; l.rotation.x = z * .38; l.rotation.y = Math.PI / 4; g.add(l); };
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) leg(x, z);
  const p1 = L.pmesh(new THREE.BoxGeometry(.42 * h, .03 * h, .42 * h), d); p1.position.y = .36 * h; g.add(p1);
  const mid = L.pmesh(new THREE.CylinderGeometry(.06 * h, .16 * h, .3 * h, 4), m); mid.rotation.y = Math.PI / 4; mid.position.y = .52 * h; g.add(mid);
  const p2 = L.pmesh(new THREE.BoxGeometry(.18 * h, .025 * h, .18 * h), d); p2.position.y = .67 * h; g.add(p2);
  const top = L.pmesh(new THREE.CylinderGeometry(.012 * h, .06 * h, .3 * h, 4), m); top.rotation.y = Math.PI / 4; top.position.y = .83 * h; g.add(top);
  const ant = L.pmesh(new THREE.CylinderGeometry(.004 * h, .006 * h, .06 * h, 6), d); ant.position.y = 1.0 * h; g.add(ant);
  // arch between the legs
  const arch = L.pmesh(new THREE.TorusGeometry(.13 * h, .012 * h, 6, 24, Math.PI), d); arch.position.set(0, .2 * h, .17 * h); g.add(arch);
  const a2 = arch.clone(); a2.rotation.y = Math.PI / 2; a2.position.set(.17 * h, .2 * h, 0); g.add(a2);
  return g;
}
export function mountain(h = 40, r = 30, seed = 3) {
  const g = new THREE.Group();
  const geo = new THREE.ConeGeometry(r, h, 9, 6); const p = geo.attributes.position; E.srand(seed);
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < h / 2 - .1) { p.setX(i, p.getX(i) * E.rr(.85, 1.12)); p.setZ(i, p.getZ(i) * E.rr(.85, 1.12)); p.setY(i, y + E.rr(-1, 1) * h * .03); } }
  geo.computeVertexNormals();
  const rock = L.pmesh(geo, L.paint('#7a6e74', 'rockStrata', { scale: .08 })); rock.position.y = h / 2; g.add(rock);
  const sg = new THREE.ConeGeometry(r * .42, h * .42, 9, 2); const snow = L.pmesh(sg, L.paint('#f8fbff', 'grain', { rough: .6 })); snow.position.y = h * .79 + .2; g.add(snow);
  return g;
}
export function bed() {
  const g = new THREE.Group();
  const fr = L.rbox(1.1, .35, 2.1, .06, '#8a5634', 'wood'); fr.position.y = .25; g.add(fr);
  const mat = L.rbox(1.0, .2, 2.0, .08, '#f4f4f8', 'grain'); mat.position.y = .52; g.add(mat);
  const bl = L.rbox(1.04, .08, 1.3, .06, '#3a7fd8', 'grain'); bl.position.set(0, .64, .35); g.add(bl);
  const pil = L.rbox(.7, .14, .35, .07, '#ffffff', 'grain'); pil.position.set(0, .68, -.75); g.add(pil);
  const hb = L.rbox(1.1, .8, .08, .04, '#8a5634', 'wood'); hb.position.set(0, .6, -1.03); g.add(hb);
  return g;
}

// ---------- 2D overlays ----------
// finger-snap burst: white star lines + yellow ring at (x,y)
export function snap(x, y, t, t0, s = 1) {
  if (t < t0 || t > t0 + .6) return; const k = (t - t0) / .6; ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round';
  ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 14 * s; ctx.beginPath(); ctx.arc(0, 0, (30 + k * 160) * s, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10 * s; for (let i = 0; i < 8; i++) { const a = i / 8 * 7 + .2, r0 = (40 + k * 90) * s, r1 = r0 + 50 * s * (1 - k); ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke(); }
  ctx.restore(); TK.sticker('¡CHAS!', x + 40, y - 170 * s, 90 * s, '#ffffff', t0, t, -.1);
}
// a freeze shockwave: an icy ring racing out of (x,y)
export function freezeWave(x, y, t, t0) {
  if (t < t0 || t > t0 + 1.1) return; const k = (t - t0) / 1.1, r = 40 + k * 1900; ctx.save();
  const gr = ctx.createRadialGradient(x, y, r * .8, x, y, r); gr.addColorStop(0, 'rgba(160,220,255,0)'); gr.addColorStop(.8, `rgba(200,240,255,${.55 * (1 - k)})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.lineWidth = 10; ctx.strokeStyle = `rgba(255,255,255,${.9 * (1 - k)})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore();
}
// cartoon heart (pumping) with an optional struggle sweat
export function heart(x, y, s, t, beat = 1.2, a = 1, col = '#e8263a') {
  if (a <= 0) return; const p = 1 + .12 * Math.pow(Math.max(0, Math.sin(t * beat * Math.PI * 2)), 6); ctx.save(); ctx.translate(x, y); ctx.scale(s * p * a, s * p * a);
  ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-70, -20, -40, -80, 0, -45); ctx.bezierCurveTo(40, -80, 70, -20, 0, 30); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-22, -42, 10, 6, -.6, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill(); ctx.restore();
}
// a vertical blood path: dots climbing from (x,y0) to (x,y1) slowly (k = flow 0..1)
export function bloodClimb(x, y0, y1, t, k) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 30; ctx.strokeStyle = 'rgba(30,10,20,.55)'; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke();
  ctx.lineWidth = 18; ctx.strokeStyle = '#7a1424'; ctx.stroke();
  for (let i = 0; i < 9; i++) { const f = ((i / 9 + t * .25 * k) % 1); ctx.beginPath(); ctx.arc(x, lerp(y0, y1, f * (.35 + .65 * k)), 11, 0, 7); ctx.fillStyle = '#ff3a4a'; ctx.fill(); }
  ctx.restore();
}
// oxygen / air bar: label + emptying bar
export function airBar(x, y, k, label, a = 1, col = '#3fb3ff') {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(a, a); const w = 560, h = 70;
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; E.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = '#1a1a22'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); if (k > .01) { E.roundRect(-w / 2 + 10, -h / 2 + 10, (w - 20) * k, h - 20, (h - 20) / 2); ctx.fillStyle = k < .3 ? '#e8263a' : col; ctx.fill(); }
  TK.text(ctx, label, 0, -h, 54, '#ffffff', { stroke: INK }); ctx.restore();
}
// speedometer readout (big number + unit) — used as the running HUD in "acelerar"
export function speedo(x, y, kmh, a = 1, o = {}) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(a, a); const r = o.r ?? 150;
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; ctx.beginPath(); ctx.arc(0, 0, r, Math.PI * .8, Math.PI * 2.2); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = '#16182a'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); const max = o.max ?? 2000, f = clamp(Math.log10(1 + kmh) / Math.log10(1 + max));
  ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.strokeStyle = '#2a2e48'; ctx.beginPath(); ctx.arc(0, 0, r * .78, Math.PI * .85, Math.PI * 2.15); ctx.stroke();
  const col = f < .5 ? '#3fe08a' : f < .8 ? '#ffd23f' : '#ff3a2a'; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(0, 0, r * .78, Math.PI * .85, Math.PI * (.85 + 1.3 * f)); ctx.stroke();
  const n = Math.round(kmh).toLocaleString('es-ES'); TK.text(ctx, n, 0, 6, r * (n.length > 5 ? .42 : .55), '#ffffff'); TK.text(ctx, 'KM/H', 0, r * .48, r * .24, col); ctx.restore();
}
// heat shimmer + orange glow (0..1)
export function heat(t, k) {
  if (k <= 0) return; ctx.save(); const gr = ctx.createRadialGradient(W / 2, H * .45, 50, W / 2, H * .45, H * .8); gr.addColorStop(0, `rgba(255,220,120,${.25 * k})`); gr.addColorStop(1, `rgba(255,70,0,${.55 * k})`); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = .35 * k; ctx.strokeStyle = '#fff0c0'; ctx.lineWidth = 5; for (let i = 0; i < 16; i++) { E.srand(i + 9); const x = E.rr(0, W), y = (E.rr(0, H) - t * 700) % H + H; ctx.beginPath(); for (let j = 0; j < 8; j++) ctx.lineTo(x + Math.sin(j + t * 9 + i) * 14, (y % H) - j * 30); ctx.stroke(); }
  ctx.restore();
}
// a big label with a dashed line pointing at a screen point
export function callout(s, x, y, tx, ty, t0, t, col = '#ffd23f', size = 62) {
  if (t < t0) return; const k = ss(t0, t0 + .25, t); ctx.save(); ctx.globalAlpha = k; ctx.setLineDash([18, 12]); ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(lerp(x, tx, k), lerp(y, ty, k)); ctx.stroke(); ctx.restore();
  TK.sticker(s, x, y, size, col, t0, t, -.04);
}
