// Small 2D/3D helpers shared by saturno, agua, cubo and dolor (cartoon 3D, Álvaro voice).
import * as E from './engine.js';
import * as L from './look.js';
import * as TK from './toonkit.js';
import { INK } from './toon.js';
const { THREE, ctx, W, H, clamp, lerp, backOut } = E;

// glass space-helmet bubble around a Toon head (use as draw({extra}))
export function bubble(g, J) {
  const [x, y] = J.head, r = (J.chin - y) * 1.32;
  g.save(); g.beginPath(); g.arc(x, y + r * .05, r, 0, 7); g.fillStyle = 'rgba(190,230,255,.22)'; g.fill();
  g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(x - r * .1, y - r * .05, r * .78, Math.PI * 1.1, Math.PI * 1.45); g.lineWidth = 12; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineCap = 'round'; g.stroke();
  g.beginPath(); g.ellipse(x, J.chin + r * .1, r * .72, r * .16, 0, 0, 7); g.fillStyle = '#c8ccd6'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.restore();
}
// jagged glowing lightning bolt between two screen points
export function bolt(x0, y0, x1, y1, seed, a = 1, w = 1) {
  if (a <= 0) return; E.srand(seed); const pts = [[x0, y0]]; const n = 9;
  for (let i = 1; i < n; i++) { const f = i / n; pts.push([lerp(x0, x1, f) + E.rr(-60, 60) * w, lerp(y0, y1, f) + E.rr(-20, 20)]); } pts.push([x1, y1]);
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter';
  for (const [lw, c] of [[46 * w, 'rgba(140,170,255,.25)'], [20 * w, 'rgba(190,210,255,.7)'], [7 * w, '#ffffff']]) { ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); }
  // a branch
  const b = pts[4]; ctx.lineWidth = 6 * w; ctx.strokeStyle = '#e8eeff'; ctx.beginPath(); ctx.moveTo(...b); ctx.lineTo(b[0] + E.rr(-160, 160), b[1] + E.rr(80, 200)); ctx.stroke();
  ctx.restore();
}
// horizontal wind streaks
export function wind(t, a = 1, dir = 1, n = 40, col = '255,255,255') {
  if (a <= 0) return; ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { E.srand(i * 7 + 3); const sp = E.rr(1400, 2600), len = E.rr(120, 420), y = E.rr(0, H);
    const x = ((E.rr(0, W + 800) + t * sp) % (W + 800)) - 400; const xx = dir > 0 ? x : W - x;
    ctx.globalAlpha = a * E.rr(.25, .7); ctx.strokeStyle = `rgba(${col},1)`; ctx.lineWidth = E.rr(3, 9); ctx.beginPath(); ctx.moveTo(xx, y); ctx.lineTo(xx - len * dir, y + E.rr(-10, 10)); ctx.stroke(); }
  ctx.restore();
}
// vertical streaks (falling fast)
export function fallLines(t, a = 1, n = 36, col = '255,255,255') {
  if (a <= 0) return; ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { E.srand(i * 11 + 5); const sp = E.rr(2200, 3600), len = E.rr(160, 520), x = E.rr(0, W);
    const y = H + 600 - ((E.rr(0, H + 1200) + t * sp) % (H + 1200)); ctx.globalAlpha = a * E.rr(.2, .6); ctx.strokeStyle = `rgba(${col},1)`; ctx.lineWidth = E.rr(3, 8);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + len); ctx.stroke(); }
  ctx.restore();
}
// round dial gauge (k 0..1), label under it
export function gauge(x, y, r, k, label, a = 1, col = '#e8453c') {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(a, a);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 14;
  ctx.beginPath(); ctx.arc(0, 0, r * 1.1, 0, 7); ctx.fillStyle = '#3a3f4a'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#fbf6ea'; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
  const a0 = Math.PI * .75, a1 = Math.PI * 2.25;
  ctx.lineWidth = r * .14; ctx.lineCap = 'butt'; for (const [f0, f1, c] of [[0, .55, '#7fd07a'], [.55, .8, '#ffc23a'], [.8, 1, '#e8453c']]) { ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(0, 0, r * .8, lerp(a0, a1, f0), lerp(a0, a1, f1)); ctx.stroke(); }
  for (let i = 0; i <= 10; i++) { const an = lerp(a0, a1, i / 10); ctx.beginPath(); ctx.moveTo(Math.cos(an) * r * .62, Math.sin(an) * r * .62); ctx.lineTo(Math.cos(an) * r * .7, Math.sin(an) * r * .7); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
  const an = lerp(a0, a1, clamp(k)) + (k > .95 ? Math.sin(E.now() * 60) * .04 : 0); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an) * r * .78, Math.sin(an) * r * .78); ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.strokeStyle = col; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * .09, 0, 7); ctx.fillStyle = INK; ctx.fill();
  ctx.restore(); if (label) E.bigText(label, x, y + r * 1.45 * a, r * .42 * a, { color: '#ffffff' });
}
// sparkle star (4 points)
export function spark(x, y, s, a = 1, col = '#ffffff') {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.globalAlpha = clamp(a); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col;
  ctx.beginPath(); for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4, r = i % 2 ? s * .22 : s; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath(); ctx.fill(); ctx.restore();
}
// red pulse warning ring
export function pulse(x, y, t, t0, col = '255,58,58', r0 = 30, r1 = 160) {
  if (t < t0) return; ctx.save(); for (let j = 0; j < 2; j++) { const k = ((t - t0) * 1.3 + j * .5) % 1; ctx.strokeStyle = `rgba(${col},${1 - k})`; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(x, y, lerp(r0, r1, k), 0, 7); ctx.stroke(); } ctx.restore();
}
// red alarm vignette blinking
export function alarm(t, a = 1) { if (a <= 0) return; const k = .5 + .5 * Math.sin(t * 12); ctx.save(); const gr = ctx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); gr.addColorStop(0, 'rgba(255,0,0,0)'); gr.addColorStop(1, `rgba(255,20,20,${.55 * a * k})`); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.restore(); }
// label pill in screen space
export function pill(s, x, y, size, bg, t0, t, fg = '#ffffff', rot = 0) {
  if (t < t0) return; const k = backOut(t0, t0 + .22, t); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  ctx.font = `900 ${size}px CapFont, Inter`; const w = ctx.measureText(s).width + size * .9;
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; E.roundRect(-w / 2, -size * .75, w, size * 1.5, size * .75); ctx.fillStyle = bg; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = size * .12; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, size * .06); ctx.restore();
}
// banded gas-giant texture
export function bands(g, w, h, cols, seed = 3) {
  E.srand(seed); let y = 0; while (y < h) { const bh = E.rr(h * .02, h * .07); g.fillStyle = cols[Math.floor(E.rnd() * cols.length)]; g.fillRect(0, y, w, bh + 2); y += bh; }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${E.rnd() < .5 ? '255,250,230' : '120,80,40'},${E.rr(.03, .09)})`; g.beginPath(); g.ellipse(E.rr(0, w), E.rr(0, h), E.rr(20, 120) * w / 2048, E.rr(2, 8) * w / 2048, 0, 0, 7); g.fill(); }
}
// a radial-textured ring (RingGeometry with u = radius)
export function ringMesh(r0, r1, draw) {
  const geo = new THREE.RingGeometry(r0, r1, 256, 1); const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)); uv.setXY(i, (r - r0) / (r1 - r0), .5); }
  const x = TK.canvasTex(1024, 4, draw);
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: x.t, transparent: true, side: THREE.DoubleSide, roughness: 1, depthWrite: false }));
}
