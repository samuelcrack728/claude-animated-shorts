// shared kit for the 2026-12-15 "¿qué pasaría si…?" batch (sinpeso, ano3026, cucharada):
// earth cross-section 2D (layers, squeeze/expand arrows, falling path), germs, future glyph speech, constellation,
// hologram card, 3D spoon with glowing matter, neutron star with beams, balance scale, butter + knife, explosion
import * as E from './engine.js';
import * as L from './look.js';
import * as TK from './toonkit.js';
import { INK } from './toon.js';
const { THREE, ss, backOut, easeOut, lerp, clamp, ctx, W, H } = E;

// ---------- 2D: earth cut in half (crust, mantle, outer core, inner core) ----------
// o.exp 0..1 grows the planet + cracks; o.squeeze shows inward arrows; o.path 0..1 draws a falling line to the core
export function earthCut(x, y, r, a, t, o = {}) {
  if (a <= 0) return; const R = r * (1 + .18 * (o.exp ?? 0));
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(backOut(0, 1, a), backOut(0, 1, a));
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
  const layers = [[1, '#3a8ad8'], [.96, '#7a5a3a'], [.9, '#e8682a'], [.55, '#ffb020'], [.25, '#fff2b0']];
  layers.forEach(([k, c], i) => { ctx.beginPath(); ctx.arc(0, 0, R * k, 0, 7); ctx.fillStyle = c; ctx.fill(); if (i === 0) ctx.shadowColor = 'transparent'; ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); });
  // green continents on the crust rim
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.arc(0, 0, R * .96, 0, 7, true); ctx.clip(); ctx.fillStyle = '#3aa84a'; for (const a0 of [.3, 1.6, 2.6, 4.1, 5.2]) { ctx.beginPath(); ctx.arc(0, 0, R + 4, a0, a0 + .5); ctx.arc(0, 0, R * .9, a0 + .5, a0, true); ctx.fill(); } ctx.restore();
  const core = R * .25; const g = ctx.createRadialGradient(0, 0, 0, 0, 0, core * 1.8); g.addColorStop(0, `rgba(255,255,230,${.6 + .3 * Math.sin(t * 8)})`); g.addColorStop(1, 'rgba(255,200,80,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, core * 1.8, 0, 7); ctx.fill();
  if (o.squeeze) { const k = o.squeeze; ctx.strokeStyle = '#ffffff'; ctx.fillStyle = '#ffffff'; ctx.lineWidth = 12; for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4 + .2, r0 = R * (1.25 - .12 * Math.sin(t * 6) * k), r1 = R * .62; arrow(Math.cos(an) * r0, Math.sin(an) * r0, Math.cos(an) * r1, Math.sin(an) * r1, k); } }
  if (o.exp) { const k = o.exp; ctx.strokeStyle = '#ff3a2a'; ctx.fillStyle = '#ff3a2a'; ctx.lineWidth = 12; for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4, r0 = R * .4, r1 = R * (1.1 + .25 * k); arrow(Math.cos(an) * r0, Math.sin(an) * r0, Math.cos(an) * r1, Math.sin(an) * r1, ss(0, .3, k)); }
    ctx.strokeStyle = INK; ctx.lineWidth = 6; E.srand(5); for (let i = 0; i < 9; i++) { const an = E.rr(0, 6.28); let px = Math.cos(an) * R, py = Math.sin(an) * R; ctx.beginPath(); ctx.moveTo(px, py); for (let j = 0; j < 4; j++) { const rr = R * (1 - (j + 1) * .09 * k); const aa = an + E.rr(-.12, .12); px = Math.cos(aa) * rr; py = Math.sin(aa) * rr; ctx.lineTo(px, py); } ctx.stroke(); } }
  if (o.path != null) { const k = o.path; ctx.save(); ctx.strokeStyle = '#7af0ff'; ctx.lineWidth = 16; ctx.setLineDash([26, 16]); ctx.lineDashOffset = -t * 120; ctx.beginPath(); ctx.moveTo(0, -R * 1.25); ctx.lineTo(0, lerp(-R * 1.25, 0, k)); ctx.stroke(); ctx.restore();
    glowDot(0, lerp(-R * 1.25, 0, k), 30, t); }
  ctx.restore();
}
function arrow(x0, y0, x1, y1, k) { if (k <= 0) return; const x = lerp(x0, x1, k), y = lerp(y0, y1, k), an = Math.atan2(y1 - y0, x1 - x0); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * 26, y + Math.sin(an) * 26); ctx.lineTo(x + Math.cos(an + 2.4) * 26, y + Math.sin(an + 2.4) * 26); ctx.lineTo(x + Math.cos(an - 2.4) * 26, y + Math.sin(an - 2.4) * 26); ctx.closePath(); ctx.fill(); }
export function glowDot(x, y, r, t, col = '140,240,255') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4); g.addColorStop(0, `rgba(255,255,255,1)`); g.addColorStop(.25, `rgba(${col},.9)`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 4 * (1 + .08 * Math.sin(t * 20)), 0, 7); ctx.fill(); ctx.restore(); }

// ---------- 2D: germs swarming around a point ----------
export function germs(x, y, t, a = 1, n = 10, rad = 260) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < n; i++) { const an = i / n * 6.28 + t * (.6 + (i % 3) * .2), rr = rad * (.7 + .3 * Math.sin(t * 2 + i)), px = x + Math.cos(an) * rr, py = y + Math.sin(an) * rr * .8, s = 34 + (i % 4) * 10;
    const col = ['#7ad84a', '#d84ab8', '#ffb020', '#4ad8c8'][i % 4]; ctx.save(); ctx.translate(px, py); ctx.rotate(t * 2 + i); ctx.strokeStyle = INK; ctx.lineWidth = 5;
    for (let j = 0; j < 8; j++) { const b = j * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(b) * s, Math.sin(b) * s); ctx.lineTo(Math.cos(b) * s * 1.4, Math.sin(b) * s * 1.4); ctx.stroke(); ctx.beginPath(); ctx.arc(Math.cos(b) * s * 1.45, Math.sin(b) * s * 1.45, 6, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, 0, s, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; for (const dx of [-.35, .35]) { ctx.beginPath(); ctx.arc(dx * s, -s * .15, s * .26, 0, 7); ctx.fill(); ctx.stroke(); } ctx.fillStyle = INK; for (const dx of [-.3, .4]) { ctx.beginPath(); ctx.arc(dx * s, -s * .12, s * .11, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(-s * .4, s * .35); ctx.lineTo(-s * .15, s * .25); ctx.lineTo(0, s * .4); ctx.lineTo(s * .2, s * .25); ctx.lineTo(s * .4, s * .38); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
// ---------- 2D: speech bubble in an unknown future script ----------
const GLY = '⟟⟒⏃⌰⟊⏁⍀⎍⟒⋏⏚⟟⟒⋔⌇⍜';
export function glyphSpeech(x, y, n, t0, t, o = {}) {
  if (t < t0) return; const k = backOut(t0, t0 + .25, t); let s = ''; for (let i = 0; i < n; i++) s += GLY[(i * 7 + (o.seed ?? 1) * 3) % GLY.length] + (i % 4 === 3 ? ' ' : '');
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.font = `700 ${o.size ?? 64}px sans-serif`; const w = ctx.measureText(s).width + 70, h = (o.size ?? 64) * 1.7;
  E.roundRect(-w / 2, -h / 2, w, h, 34); ctx.fillStyle = o.bg ?? '#ffffff'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  const tl = o.tail ?? 1; ctx.beginPath(); ctx.moveTo(tl * 30, h / 2 - 4); ctx.lineTo(tl * 70, h / 2 + 50); ctx.lineTo(tl * 80, h / 2 - 4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = ctx.fillStyle; ctx.fillRect(tl * 26, h / 2 - 12, tl * 58, 12);
  ctx.fillStyle = o.col ?? '#7a3ad8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, 4); ctx.restore();
}
// ---------- 2D: constellation (Orion) ----------
const ORION = [[0, 0], [150, 20], [40, 210], [75, 205], [110, 200], [-10, 400], [170, 380], [70, 110]];
export function orion(x, y, s, k, t, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  const E2 = [[0, 7], [1, 7], [7, 3], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]];
  ctx.strokeStyle = 'rgba(160,210,255,.85)'; ctx.lineWidth = 5 / s; ctx.setLineDash([14 / s, 10 / s]);
  E2.forEach(([i, j], n) => { const kk = clamp(k * E2.length - n); if (kk <= 0) return; const [x0, y0] = ORION[i], [x1, y1] = ORION[j]; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, kk), lerp(y0, y1, kk)); ctx.stroke(); });
  ctx.setLineDash([]); ORION.forEach(([px, py], i) => glowDot(px, py, (i === 0 ? 14 : 10) / s * (1 + .15 * Math.sin(t * 5 + i)), t, i === 0 ? '255,170,120' : '200,225,255'));
  ctx.restore();
}
// ---------- 2D: hologram card (future UI) ----------
export function holo(x, y, w, h, title, lines, t0, t, o = {}) {
  if (t < t0) return; const k = ss(t0, t0 + .3, t); ctx.save(); ctx.translate(x, y); ctx.scale(1, k); ctx.globalAlpha = .92;
  E.roundRect(-w / 2, -h / 2, w, h, 26); ctx.fillStyle = 'rgba(20,40,80,.82)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = o.col ?? '#3ad1ff'; ctx.stroke();
  ctx.save(); ctx.clip(); ctx.globalAlpha = .18; ctx.fillStyle = o.col ?? '#3ad1ff'; for (let yy = -h / 2 + ((t * 80) % 16); yy < h / 2; yy += 16) ctx.fillRect(-w / 2, yy, w, 3); ctx.restore();
  ctx.globalAlpha = 1; TK.text(ctx, title, 0, -h / 2 + 70, 60, o.col ?? '#3ad1ff');
  lines.forEach((ln, i) => TK.text(ctx, ln, 0, -h / 2 + 160 + i * 82, ln.size ?? 66, i === lines.length - 1 && o.alert ? (Math.sin(t * 12) > 0 ? '#ff3a4a' : '#ffffff') : '#ffffff'));
  ctx.restore();
}
// ---------- 3D: teaspoon with glowing neutron-star matter ----------
export function spoon() {
  const G = new THREE.Group(), steel = L.paint('#d8dce4', 'metal', { metal: .9, rough: .25 });
  const bowl = L.pmesh(new THREE.SphereGeometry(.2, 28, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), steel); bowl.scale.set(1, .45, 1.35); G.add(bowl);
  const handle = L.pmesh(new THREE.CylinderGeometry(.025, .04, 1.0, 12), steel); handle.rotation.x = Math.PI / 2 - .25; handle.position.set(0, .1, .74); G.add(handle);
  const tip = L.pmesh(new THREE.SphereGeometry(.06, 14, 10), steel); tip.scale.set(1, .4, 1.4); tip.position.set(0, .22, 1.22); G.add(tip);
  const matter = new THREE.Mesh(new THREE.SphereGeometry(.16, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#9ae8ff', toneMapped: false })); matter.scale.set(1, .5, 1.3); matter.position.y = -.02; G.add(matter);
  const light = new THREE.PointLight('#7ad8ff', 6, 6, 1.6); light.position.y = .3; G.add(light);
  return { G, matter, light };
}
// ---------- 3D: neutron star: small white-blue sphere with two spinning beams ----------
export function neutronStar() {
  const G = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshBasicMaterial({ color: '#e8f8ff', toneMapped: false })); G.add(core);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.6, 32, 24), new THREE.MeshBasicMaterial({ color: '#5ab8ff', transparent: true, opacity: .25, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); G.add(halo);
  const beams = new THREE.Group(); G.add(beams);
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.4, 18, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#9ad8ff', transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); c.position.y = s * 9.6; c.rotation.z = s > 0 ? Math.PI : 0; beams.add(c); }
  beams.rotation.z = .5; return { G, core, halo, beams };
}
// ---------- 2D: balance scale: left pan (spoon) heavier than the right (crowd) ----------
export function balance(x, y, s, tilt, a, t) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s * backOut(0, 1, a), s * backOut(0, 1, a)); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineJoin = 'round';
  ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(-90, 260); ctx.lineTo(90, 260); ctx.lineTo(20, 200); ctx.lineTo(-20, 200); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(-12, -40, 24, 240); ctx.strokeRect(-12, -40, 24, 240);
  const an = tilt * .32; ctx.save(); ctx.translate(0, -40); ctx.rotate(-an); ctx.fillRect(-330, -10, 660, 20); ctx.strokeRect(-330, -10, 660, 20); ctx.restore();
  for (const sd of [-1, 1]) { const px = sd * 320 * Math.cos(an), py = -40 + sd * 320 * Math.sin(an); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 90, py + 130); ctx.moveTo(px, py); ctx.lineTo(px + 90, py + 130); ctx.lineWidth = 5; ctx.stroke(); ctx.lineWidth = 9;
    ctx.beginPath(); ctx.ellipse(px, py + 135, 120, 24, 0, 0, Math.PI); ctx.fillStyle = '#c8ccd4'; ctx.fill(); ctx.stroke();
    if (sd < 0) { glowDot(px, py + 112, 14, t); ctx.fillStyle = '#d8dce4'; ctx.beginPath(); ctx.ellipse(px - 10, py + 112, 34, 16, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(px + 20, py + 110); ctx.lineTo(px + 110, py + 80); ctx.stroke(); }
    else { const cols = ['#e8402c', '#3a7fd8', '#ffd23f', '#2a9a5a', '#ff5fa2', '#7a3ad8']; for (let i = 0; i < 18; i++) { const cx = px - 95 + (i % 6) * 38, cy = py + 118 - Math.floor(i / 6) * 40; ctx.fillStyle = cols[i % 6]; ctx.beginPath(); ctx.arc(cx, cy, 16, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#fff6e8'; ctx.beginPath(); ctx.arc(cx, cy - 20, 11, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineWidth = 9; } } }
  ctx.restore();
}
// ---------- 2D: hot knife through butter ----------
export function butter(x, y, s, k, t, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.lineJoin = 'round';
  ctx.fillStyle = '#e8e4dc'; ctx.beginPath(); ctx.ellipse(0, 120, 360, 60, 0, 0, 7); ctx.fill(); ctx.stroke();
  const cut = 260 * k; ctx.fillStyle = '#ffe07a';
  ctx.beginPath(); ctx.moveTo(-240, 110); ctx.lineTo(-240, -40); ctx.lineTo(-20, -90); ctx.lineTo(-20, 60); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20, 60); ctx.lineTo(20, -90); ctx.lineTo(240, -40); ctx.lineTo(240, 110); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd040'; ctx.beginPath(); ctx.moveTo(-240, 110); ctx.lineTo(240, 110); ctx.lineTo(240, -40); ctx.lineTo(20, -90); ctx.lineTo(-20, -90); ctx.lineTo(-240, -40); ctx.closePath(); ctx.globalAlpha = a * (1 - k); ctx.fill(); ctx.globalAlpha = a;
  ctx.save(); ctx.translate(0, -230 + cut); ctx.rotate(.05); ctx.fillStyle = '#d8dce4'; ctx.beginPath(); ctx.moveTo(-14, -40); ctx.lineTo(14, -40); ctx.lineTo(10, 150); ctx.lineTo(-14, 120); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#5a3a22'; ctx.fillRect(-20, -220, 40, 180); ctx.strokeRect(-20, -220, 40, 180);
  ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, 60, 0, 0, 60, 120); g.addColorStop(0, 'rgba(255,120,40,.7)'); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.fillRect(-120, -60, 240, 240); ctx.restore();
  for (let i = 0; i < 4; i++) { const py = -120 - ((t * 60 + i * 40) % 160); ctx.globalAlpha = a * .5; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-40 + i * 25, py); ctx.quadraticCurveTo(-20 + i * 25, py - 20, -40 + i * 25, py - 40); ctx.stroke(); }
  ctx.restore();
}
// ---------- 2D: explosion burst (screen space) ----------
export function burst(x, y, k, t) {
  if (k <= 0 || k >= 1.2) return; const r = 60 + k * 1400; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${1 - k * .6})`); g.addColorStop(.35, `rgba(150,230,255,${.8 * (1 - k * .7)})`); g.addColorStop(.7, `rgba(255,140,60,${.5 * (1 - k)})`); g.addColorStop(1, 'rgba(255,100,40,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${clamp(1 - k)})`; ctx.lineWidth = 20 * (1 - k * .7); ctx.beginPath(); ctx.arc(x, y, r * .8, 0, 7); ctx.stroke(); ctx.restore();
}
// ---------- 2D: banknote ----------
export function banknote(x, y, s, k, rot = -.06) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * k, s * k); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
  E.roundRect(-300, -140, 600, 280, 20); ctx.fillStyle = '#9ad89a'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  E.roundRect(-270, -110, 540, 220, 14); ctx.lineWidth = 5; ctx.strokeStyle = '#3a7a3a'; ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, 0, 80, 92, 0, 0, 7); ctx.fillStyle = '#c8ecc8'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a7a3a'; ctx.beginPath(); ctx.arc(0, -20, 30, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 50, 48, 34, 0, Math.PI, 0); ctx.fill();
  for (const sx of [-1, 1]) TK.text(ctx, '100', sx * 190, 10, 72, '#2a5a2a'); ctx.restore();
}
