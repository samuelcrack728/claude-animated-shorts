// Shared kit for the 2026-12-13 twist-story batch (porche, mapache, celular):
// a pueblo house with a porch and a hanging bulb, 2D rain, bulb glow with moths, the electricity bill,
// a 2D raccoon card, cookies (3D and 2D), a night-vision security-camera HUD, a phone video-player HUD,
// a pale hand coming from the dark, and a date card.
import * as E from './engine.js';
import * as L from './look.js';
import * as TK from './toonkit.js';
import * as G3 from './giro3.js';
import { INK } from './toon.js';
import { spriteCard } from './ifkit.js';
const { THREE, ss, easeOut, backOut, lerp, clamp, ctx, W, H } = E;
const ink = (g, w) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; };

// ---------- adobe house with a covered porch; front wall at z = 0 (local), porch deck z 0..2.6, top y .4 ----------
export function porchHouse(o = {}) {
  const G = new THREE.Group(); const w = o.w ?? 7.5, h = o.h ?? 3.8, d = 6;
  const b = L.rbox(w, h, d, .35, o.wall ?? '#e8b888', 'plaster', { scale: .4 }); b.position.set(0, h / 2, -d / 2); G.add(b);
  const rf = L.rbox(w + .8, .3, d + 3.2, .1, o.roof ?? '#8a4a32', 'stone', { scale: .4 }); rf.position.set(0, h + .15, -d / 2 + 1.6); G.add(rf);
  const deck = L.rbox(w, .4, 2.6, .05, '#8a5a3a', 'wood', { scale: .8 }); deck.position.set(0, .2, 1.3); G.add(deck);
  const step = L.pbox(1.8, .2, .5, '#7a4e30', 'wood'); step.position.set(-1.2, .1, 2.85); G.add(step);
  for (const x of [-w / 2 + .3, w / 2 - .3]) { const p = L.pbox(.22, h - .4, .22, '#6a4228', 'wood'); p.position.set(x, .4 + (h - .4) / 2, 2.4); G.add(p); }
  for (const x of [-w / 2 + .3, w / 2 - .3]) { const r = L.pbox(.08, .7, 2.2, '#6a4228', 'wood'); r.position.set(x, .75, 1.3); G.add(r); }
  const door = G3.doorway(o.door ?? '#2f6a5a', { frame: '#f4ecd8', inside: '#2a1a10' }); door.position.set(-1.2, .4, .02); G.add(door);
  const win = new THREE.Group(); win.position.set(1.7, 2.1, .03); G.add(win);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), new THREE.MeshBasicMaterial({ color: '#ffd27a', toneMapped: false })); win.add(glass);
  const fr = L.pbox(1.5, .1, .08, '#f4ecd8', 'wood'); fr.position.y = .6; win.add(fr); const fr2 = fr.clone(); fr2.position.y = -.6; win.add(fr2);
  const fr3 = L.pbox(.08, 1.2, .08, '#f4ecd8', 'wood'); win.add(fr3);
  // hanging bulb
  const bulb = new THREE.Group(); bulb.position.set(0, h - .05, 1.0); G.add(bulb);
  const wire = L.pmesh(new THREE.CylinderGeometry(.015, .015, .45, 6), L.paint('#222222', 'grain')); wire.position.y = -.22; bulb.add(wire);
  const sock = L.pmesh(new THREE.CylinderGeometry(.06, .06, .1, 10), L.paint('#3a3a3a', 'metal')); sock.position.y = -.47; bulb.add(sock);
  const glassM = new THREE.MeshBasicMaterial({ color: '#fff2b0', toneMapped: false });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.11, 16, 12), glassM); ball.position.y = -.6; bulb.add(ball);
  const light = new THREE.PointLight('#ffc868', 7, 9, 1.5); light.position.set(0, -.7, .2); bulb.add(light);
  // rocking chair
  const chair = new THREE.Group(); chair.position.set(2.3, .4, 1.3); G.add(chair);
  const seat = L.rbox(.7, .08, .65, .02, '#9a6a3a', 'wood'); seat.position.y = .45; chair.add(seat);
  const back = L.rbox(.7, .9, .08, .02, '#9a6a3a', 'wood'); back.position.set(0, .9, -.3); back.rotation.x = -.15; chair.add(back);
  for (const sx of [-1, 1]) { const rk = L.rbox(.05, .06, 1.0, .02, '#7a4a2a', 'wood'); rk.position.set(sx * .3, .03, 0); chair.add(rk);
    for (const z of [-.25, .2]) { const lg = L.pbox(.05, .42, .05, '#7a4a2a', 'wood'); lg.position.set(sx * .3, .25, z); chair.add(lg); } }
  const setBulb = (on) => { glassM.color.set(on > .5 ? '#fff4c0' : '#6a6458'); light.intensity = 7 * on; };
  const bulbWorld = () => { const p = new THREE.Vector3(); ball.getWorldPosition(p); return p; };
  return { G, door, bulb, light, chair, win, glass, setBulb, bulbWorld };
}

// ---------- 2D overlays ----------
export function bulbGlow(x, y, r, a, t, moths = 0) {
  if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,236,170,${.75 * a})`); gr.addColorStop(.25, `rgba(255,200,110,${.35 * a})`); gr.addColorStop(1, 'rgba(255,160,60,0)');
  ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
  if (moths > 0) { ctx.save(); ctx.fillStyle = '#3a3026'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    for (let i = 0; i < moths; i++) { const ph = i * 2.1, rr = 50 + 30 * (i % 3), px = x + Math.cos(t * (3 + i * .7) + ph) * rr, py = y + Math.sin(t * (4.2 + i * .5) + ph) * rr * .6;
      const fl = Math.abs(Math.sin(t * 40 + i)); ctx.beginPath(); ctx.ellipse(px - 6, py, 9, 5 + fl * 4, -.5, 0, 7); ctx.ellipse(px + 6, py, 9, 5 + fl * 4, .5, 0, 7); ctx.fill(); } ctx.restore(); }
}
export function rain(t, a = 1, n = 150, col = '210,225,255') {
  if (a <= 0) return; ctx.save(); ctx.strokeStyle = `rgba(${col},${.5 * a})`; ctx.lineWidth = 3; ctx.lineCap = 'round'; E.srand(7);
  for (let i = 0; i < n; i++) { const x0 = E.rr(-100, W + 300), sp = E.rr(1900, 2700), y = ((E.rr(0, H + 200) + t * sp) % (H + 200)) - 100, x = x0 - y * .2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 15, y + 75); ctx.stroke(); }
  ctx.restore();
}
// electricity bill: k = pop-in, total grows with g (0..1)
export function bill(x, y, s, k, g = 1, rot = -.06) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * k, s * k);
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
  E.roundRect(-230, -300, 460, 600, 18); ctx.fillStyle = '#fffdf6'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(-226, -296, 452, 110); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-226, -186); ctx.lineTo(226, -186); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(-170, -280); ctx.lineTo(-200, -230); ctx.lineTo(-178, -230); ctx.lineTo(-196, -196); ctx.lineTo(-150, -246); ctx.lineTo(-172, -246); ctx.closePath(); ctx.fill();
  TK.text(ctx, 'RECIBO DE LUZ', 30, -241, 50, INK);
  ctx.fillStyle = '#c8c2b4'; for (let l = 0; l < 5; l++) ctx.fillRect(-190, -140 + l * 42, 380 - (l % 2) * 90, 14);
  TK.text(ctx, 'TOTAL A PAGAR', 0, 110, 40, '#555');
  const v = Math.round(lerp(12, 980, g)); TK.text(ctx, '$' + v + '.000', 0, 195, 92, '#e0261c', { stroke: 0 });
  ctx.restore();
}
// cookie (2D) with chips and an optional bite
export function cookie(x, y, r, rot = 0, bite = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  if (bite > 0) { ctx.beginPath(); ctx.rect(-r * 2, -r * 2, r * 4, r * 4); ctx.arc(r * .85, -r * .55, r * .55 * bite, 0, 7, true); ctx.clip('evenodd'); }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#d99a52'; ctx.fill(); ctx.lineWidth = Math.max(3, r * .09); ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#4a2a18'; E.srand(11); for (let i = 0; i < 7; i++) { const a = E.rr(0, 7), d = E.rr(0, r * .7); ctx.beginPath(); ctx.ellipse(Math.cos(a) * d, Math.sin(a) * d, r * .12, r * .09, a, 0, 7); ctx.fill(); }
  ctx.restore();
}
export function cookie3d(r = .09) {
  const g = new THREE.Group(); const c = L.pmesh(new THREE.CylinderGeometry(r, r * .95, r * .3, 18), L.paint('#d99a52', 'grain', { scale: 2 })); c.position.y = r * .15; g.add(c);
  E.srand(5); for (let i = 0; i < 6; i++) { const ch = L.pmesh(new THREE.SphereGeometry(r * .13, 6, 5), L.paint('#4a2a18', 'grain')); const a = E.rr(0, 7), d = E.rr(0, r * .7); ch.position.set(Math.cos(a) * d, r * .31, Math.sin(a) * d); g.add(ch); }
  return g;
}
// raccoon (2D, front view standing on hind legs). o: { wag, tongue, cookie, glow, shadow, arms, look, blink, step }
export function raccoon2d(g, x, y, s, o = {}) {
  const t = o.t ?? E.now(), dark = !!o.shadow;
  const C = (c) => dark ? '#121418' : c;
  g.save(); g.translate(x, y); g.scale(s * (o.flip ? -1 : 1), s); ink(g, 7);
  // tail (ringed) behind the body
  g.save(); g.translate(46, 70); g.rotate(-.9 + Math.sin(t * 5) * .25 * (o.wag ?? 1));
  for (let i = 5; i >= 0; i--) { g.beginPath(); g.ellipse(0, -18 - i * 24, 26 - i * 1.5, 18, 0, 0, 7); g.fillStyle = C(i % 2 ? '#d0d0d6' : '#34343c'); g.fill(); g.stroke(); }
  g.restore();
  const st = o.step ?? 0;
  for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 28, 112 - (sx > 0 ? st : -st) * 8, 20, 16, 0, 0, 7); g.fillStyle = C('#3a3a42'); g.fill(); g.stroke(); }
  g.beginPath(); g.ellipse(0, 46, 64, 72, 0, 0, 7); g.fillStyle = C('#9a9aa6'); g.fill(); g.stroke();
  if (!dark) { g.beginPath(); g.ellipse(0, 60, 38, 46, 0, 0, 7); g.fillStyle = '#dcdce2'; g.fill(); }
  // arms
  const arm = (sx, ex, ey) => { g.beginPath(); g.moveTo(sx * 40, 0); g.quadraticCurveTo(sx * 58, ey * .5, ex, ey); g.lineWidth = 22; g.strokeStyle = INK; g.stroke(); g.lineWidth = 12; g.strokeStyle = C('#3a3a42'); g.stroke(); ink(g, 7);
    g.beginPath(); g.arc(ex, ey, 13, 0, 7); g.fillStyle = C('#3a3a42'); g.fill(); g.stroke(); };
  if (o.cookie) { arm(-1, -18, 34); arm(1, 18, 34); }
  else if (o.arms === 'up') { arm(-1, -78, -60); arm(1, 78, -60); }
  else if (o.arms === 'wave') { arm(-1, -50, 60); arm(1, 86, -50 + Math.sin(t * 14) * 20); }
  else { arm(-1, -50, 64); arm(1, 50, 64); }
  // head
  for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 22, -88); g.lineTo(sx * 58, -128); g.lineTo(sx * 64, -70); g.closePath(); g.fillStyle = C('#8a8a96'); g.fill(); g.stroke(); }
  g.beginPath(); g.ellipse(0, -58, 74, 58, 0, 0, 7); g.fillStyle = C('#a8a8b4'); g.fill(); g.stroke();
  if (!dark) {
    for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 30, -36, 30, 22, sx * .2, 0, 7); g.fillStyle = '#f2f2f6'; g.fill(); }
    g.beginPath(); g.moveTo(-70, -64); g.quadraticCurveTo(-40, -92, 0, -70); g.quadraticCurveTo(40, -92, 70, -64); g.quadraticCurveTo(44, -40, 0, -52); g.quadraticCurveTo(-44, -40, -70, -64); g.fillStyle = '#26262e'; g.fill();
    g.beginPath(); g.moveTo(0, -112); g.lineTo(0, -78); g.lineWidth = 9; g.strokeStyle = '#26262e'; g.stroke(); ink(g, 7);
  }
  const lx = (o.look?.[0] ?? 0) * 5, ly = (o.look?.[1] ?? 0) * 4;
  for (const sx of [-1, 1]) {
    if (o.glow || dark) { g.save(); g.shadowColor = '#d8ff60'; g.shadowBlur = 30; g.beginPath(); g.ellipse(sx * 26, -66, 13, 11, 0, 0, 7); g.fillStyle = '#e8ff8a'; g.fill(); g.restore(); continue; }
    if (o.blink) { g.beginPath(); g.moveTo(sx * 26 - 10, -66); g.lineTo(sx * 26 + 10, -66); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); ink(g, 7); continue; }
    g.beginPath(); g.arc(sx * 26, -66, 13, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.beginPath(); g.arc(sx * 26 + 3 + lx, -65 + ly, 7, 0, 7); g.fillStyle = INK; g.fill();
    g.beginPath(); g.arc(sx * 26 + 6 + lx, -69 + ly, 2.5, 0, 7); g.fillStyle = '#fff'; g.fill();
  }
  if (!dark) {
    g.beginPath(); g.ellipse(0, -34, 11, 8, 0, 0, 7); g.fillStyle = INK; g.fill();
    if (o.tongue) { g.beginPath(); g.ellipse(4, -12, 11, 15, .15, 0, 7); g.fillStyle = '#ff7a9a'; g.fill(); g.lineWidth = 5; g.stroke(); g.beginPath(); g.moveTo(4, -20); g.lineTo(5, -4); g.lineWidth = 3; g.stroke(); ink(g, 7); }
    g.beginPath(); g.moveTo(-14, -24); g.quadraticCurveTo(-7, -16, 0, -24); g.quadraticCurveTo(7, -16, 14, -24); g.lineWidth = 5; g.stroke();
  }
  if (o.cookie) { g.save(); g.translate(0, 30); g.beginPath(); g.arc(0, 0, 26, 0, 7); g.fillStyle = dark ? '#121418' : '#d99a52'; g.fill(); ink(g, 5); g.stroke(); if (!dark) { g.fillStyle = '#4a2a18'; for (const [cx, cy] of [[-8, -6], [9, -2], [-2, 10], [10, 11]]) { g.beginPath(); g.arc(cx, cy, 3.5, 0, 7); g.fill(); } } g.restore();
    for (const sx of [-1, 1]) { g.beginPath(); g.arc(sx * 18, 34, 13, 0, 7); g.fillStyle = C('#3a3a42'); g.fill(); ink(g, 7); g.stroke(); } }
  g.restore();
}
export function raccoon(wm = .8) {
  const sp = spriteCard(wm, 320, 360, (g, cw, ch, o = {}) => { if (o && typeof o === 'object') raccoon2d(g, cw / 2, ch / 2 + 30, 1, o); });
  sp.center.set(.5, .03); return sp;
}
// night-vision security camera HUD (green). time: string; rec: blink
export function camFeed(t, o = {}) {
  const a = o.a ?? 1; if (a <= 0) return; ctx.save();
  ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = .8 * a; ctx.fillStyle = '#2aff6a'; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = .35 * a; ctx.fillStyle = '#7aff9a'; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = .16 * a; ctx.fillStyle = '#000'; for (let y = (t * 120) % 6; y < H; y += 6) ctx.fillRect(0, y, W, 2);
  E.srand(Math.floor(t * 30) + 3); ctx.globalAlpha = .22 * a; ctx.fillStyle = '#d8ffd8'; for (let i = 0; i < 700; i++) ctx.fillRect(E.rr(0, W), E.rr(0, H), 2, 2);
  ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(220,255,220,.9)'; ctx.lineWidth = 6; const m = 70, l = 90;
  for (const [x, y, sx, sy] of [[m, 170, 1, 1], [W - m, 170, -1, 1], [m, H - 120, 1, -1], [W - m, H - 120, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x, y + sy * l); ctx.lineTo(x, y); ctx.lineTo(x + sx * l, y); ctx.stroke(); }
  ctx.font = '800 52px CapFont, Inter'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(220,255,220,.95)';
  ctx.textAlign = 'left'; ctx.fillText(o.label ?? 'CAM 01', m + 30, 225);
  if (Math.floor(t * 2) % 2 === 0) { ctx.fillStyle = '#ff3a2a'; ctx.beginPath(); ctx.arc(W - m - 190, 225, 16, 0, 7); ctx.fill(); }
  ctx.fillStyle = 'rgba(220,255,220,.95)'; ctx.textAlign = 'right'; ctx.fillText('REC', W - m - 30, 225);
  ctx.textAlign = 'left'; ctx.font = '700 46px CapFont, Inter'; ctx.fillText(o.time ?? '03:00:00', m + 30, H - 175);
  ctx.restore(); E.vignette(.5 * a);
}
// phone video playback chrome over the frame (the 3D scene is the "video")
export function videoUI(t, o = {}) {
  const a = o.a ?? 1; if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = .55 * a; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  E.srand(Math.floor(t * 24) + 9); ctx.globalAlpha = .18 * a; ctx.fillStyle = '#fff'; for (let i = 0; i < 600; i++) ctx.fillRect(E.rr(0, W), E.rr(0, H), 2, 2);
  ctx.globalAlpha = a; const g1 = ctx.createLinearGradient(0, 0, 0, 260); g1.addColorStop(0, 'rgba(0,0,0,.7)'); g1.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g1; ctx.fillRect(0, 0, W, 260);
  const g2 = ctx.createLinearGradient(0, H - 300, 0, H); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,.75)'); ctx.fillStyle = g2; ctx.fillRect(0, H - 300, W, 300);
  ctx.font = '800 50px CapFont, Inter'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText('‹  ' + (o.title ?? 'Video'), 60, 170);
  ctx.textAlign = 'right'; ctx.font = '700 44px CapFont, Inter'; ctx.fillStyle = o.dateCol ?? '#ffffff'; ctx.fillText(o.date ?? '3:17 a. m.', W - 60, 170);
  const p = clamp(o.progress ?? 0), y = H - 150; ctx.fillStyle = 'rgba(255,255,255,.35)'; E.roundRect(60, y - 6, W - 120, 12, 6); ctx.fill(); ctx.fillStyle = '#ff3a3a'; E.roundRect(60, y - 6, (W - 120) * p, 12, 6); ctx.fill();
  ctx.beginPath(); ctx.arc(60 + (W - 120) * p, y, 18, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.font = '700 40px CapFont, Inter'; ctx.fillText(o.clock ?? '00:00', 60, y + 60); ctx.textAlign = 'right'; ctx.fillText(o.total ?? '03:41', W - 60, y + 60);
  ctx.restore();
}
// pale hand with a dark sleeve reaching in from screen edge (dir = -1 from the left, 1 from the right)
export function hand(x, y, s, rot = 0, grip = 0, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ink(ctx, 8);
  ctx.fillStyle = '#1a1a22'; ctx.beginPath(); ctx.rect(-900, -60, 820, 120); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ece6dc';
  ctx.beginPath(); ctx.ellipse(0, 0, 95, 75, 0, 0, 7); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 4; i++) { const fy = -48 + i * 32, cl = grip * 1.3; ctx.save(); ctx.translate(70, fy); ctx.rotate(cl * (.6 + i * .05)); ctx.beginPath(); E.roundRect(0, -14, 120 - i * 10, 28, 14); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.translate(20, -60); ctx.rotate(-1.1 + grip * .8); ctx.beginPath(); E.roundRect(0, -15, 90, 30, 15); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.restore();
}
// two date chips: today vs the video's date
export function dateCards(t, t0, today, vid, x = W / 2, y = 560) {
  if (t < t0) return; const k1 = backOut(t0, t0 + .25, t), k2 = backOut(t0 + .45, t0 + .7, t);
  const chip = (lbl, val, yy, k, col) => { if (k <= 0) return; ctx.save(); ctx.translate(x, yy); ctx.scale(k, k); E.roundRect(-330, -80, 660, 160, 30); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
    TK.text(ctx, lbl, -170, 0, 54, '#555'); TK.text(ctx, val, 150, 2, 84, col); ctx.restore(); };
  chip('HOY', today, y, k1, INK); chip('VIDEO', vid, y + 200, k2, '#e0261c');
}

// ---------- mapache: house facade with a window and an outside ledge (front at z = 0 local) ----------
export function windowHouse(o = {}) {
  const G = new THREE.Group(); const w = o.w ?? 8, h = o.h ?? 4.2, d = 6;
  const b = L.rbox(w, h, d, .2, o.wall ?? '#3a6aa8', 'plaster', { scale: .4 }); b.position.set(0, h / 2, -d / 2); G.add(b);
  const rf = L.rbox(w + .8, .5, d + 1, .2, '#f6faff', 'plaster', { rough: 1 }); rf.position.set(0, h + .2, -d / 2); G.add(rf);
  const door = G3.doorway(o.door ?? '#a83a2a', { frame: '#f4f0e8' }); door.position.set(-2.4, 0, .02); G.add(door);
  const win = new THREE.Group(); win.position.set(1.0, 1.75, .02); G.add(win);
  const glassM = new THREE.MeshBasicMaterial({ color: o.glass ?? '#ffd88a', toneMapped: false }); const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.2), glassM); win.add(glass);
  for (const [x, y, ww, hh] of [[0, .65, 1.75, .12], [0, -.65, 1.75, .12], [-.8, 0, .12, 1.4], [.8, 0, .12, 1.4], [0, 0, .07, 1.2], [0, 0, 1.5, .07]]) { const f = L.pbox(ww, hh, .08, '#f4f0e8', 'wood'); f.position.set(x, y, .03); win.add(f); }
  const ledge = L.rbox(1.9, .1, .4, .03, '#f4f0e8', 'wood'); ledge.position.set(1.0, 1.08, .2); G.add(ledge);
  const snow = L.rbox(1.8, .06, .3, .03, '#ffffff', 'plaster', { rough: 1 }); snow.position.set(1.0, 1.15, .2); G.add(snow);
  const cookies = []; for (let i = 0; i < 4; i++) { const c = cookie3d(.075); c.position.set(.55 + i * .3, 1.18, .24); c.rotation.y = i; G.add(c); cookies.push(c); }
  const pot = new THREE.Group(); pot.position.set(2.9, 0, .7); G.add(pot);
  { const p = L.pmesh(new THREE.CylinderGeometry(.32, .24, .6, 14), L.paint('#c8603a', 'grain')); p.position.y = .3; pot.add(p);
    for (let i = 0; i < 7; i++) { const lf = L.pmesh(new THREE.SphereGeometry(.28, 10, 8), L.paint(i % 2 ? '#3f8f3c' : '#2f7a3a', 'grain')); lf.scale.set(.6, 1.4, .6); const a = i / 7 * 6.28; lf.position.set(Math.cos(a) * .18, .85 + (i % 3) * .12, Math.sin(a) * .18); lf.rotation.z = Math.cos(a) * .5; pot.add(lf); } }
  const camG = new THREE.Group(); camG.position.set(-.05, 1.05, .1); camG.rotation.y = -.55; pot.add(camG);
  { const bx = L.rbox(.2, .14, .26, .03, '#f4f4f4', 'metal'); camG.add(bx); const ln = L.pmesh(new THREE.CylinderGeometry(.05, .05, .06, 14).rotateX(Math.PI / 2), L.paint('#111111', 'metal')); ln.position.z = .15; camG.add(ln);
    const led = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff2a2a', toneMapped: false })); led.position.set(.06, .04, .14); camG.add(led); }
  const bin = new THREE.Group(); bin.position.set(-.6, 0, 1.2); G.add(bin);
  { const c = L.pmesh(new THREE.CylinderGeometry(.3, .26, .8, 14), L.paint('#5a6a7a', 'metal')); c.position.y = .4; bin.add(c); const lid = L.pmesh(new THREE.CylinderGeometry(.33, .33, .06, 14), L.paint('#4a5a6a', 'metal')); lid.position.y = .83; lid.name = 'lid'; bin.add(lid); }
  const setCookies = (n) => cookies.forEach((c, i) => { c.visible = i < n; });
  return { G, win, glass, glassM, ledge, cookies, setCookies, pot, camG, bin, door };
}
// tiny raccoon paws (2D) setting a cookie down; k 0..1 = reach
export function paws(x, y, s, k, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, o.fromTop ? -s : s); ink(ctx, 7); const dark = !!o.shadow;
  const reach = lerp(320, 0, easeOut(0, 1, k));
  for (const sx of [-1, 1]) { ctx.save(); ctx.translate(sx * 95, reach); ctx.fillStyle = dark ? '#0c140c' : '#3a3a42'; ctx.strokeStyle = dark ? '#6aff8a' : INK;
    ctx.beginPath(); ctx.moveTo(-34, 10); ctx.lineTo(-44, 320); ctx.lineTo(44, 320); ctx.lineTo(34, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 62, 52, 0, 0, 7); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 5; i++) { const a = -Math.PI * .92 + i * Math.PI * .21; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 60, Math.sin(a) * 52 - 6, 13, 22, a + Math.PI / 2, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.restore(); }
  if (!o.noCookie) { ctx.save(); ctx.translate(0, reach - 60); if (dark) { ctx.beginPath(); ctx.arc(0, 0, 95, 0, 7); ctx.fillStyle = '#0c140c'; ctx.fill(); ctx.strokeStyle = '#6aff8a'; ctx.stroke(); } else cookie(0, 0, 95, .2, 0); ctx.restore(); }
  ctx.restore();
}
// glass cookie jar (2D) with fill 0..1 and a label
export function jar(x, y, s, fill, t, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ink(ctx, 9);
  ctx.beginPath(); E.roundRect(-170, -200, 340, 400, 60); ctx.fillStyle = 'rgba(210,235,255,.35)'; ctx.fill(); ctx.stroke();
  const n = Math.round(fill * 10); for (let i = 0; i < n; i++) cookie(-90 + (i % 3) * 90 + (Math.floor(i / 3) % 2) * 40, 150 - Math.floor(i / 3) * 70, 50, i, 0);
  ctx.fillStyle = '#e8453c'; ctx.beginPath(); E.roundRect(-150, -250, 300, 70, 20); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fffaf0'; ctx.beginPath(); E.roundRect(-120, -60, 240, 90, 14); ctx.fill(); ctx.stroke(); TK.text(ctx, 'GALLETAS', 0, -14, 44, INK);
  ctx.restore();
}
