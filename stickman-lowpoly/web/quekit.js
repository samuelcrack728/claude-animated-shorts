// Shared helpers for the 2026-12-08 "¿Qué pasaría si…?" shorts (mente, bostezo, grito): cartoon 3D, 60 fps.
import * as E from './engine.js';
import * as L from './look.js';
import * as TK from './toonkit.js';
import { INK } from './toon.js';
const { THREE, ctx, W, H, clamp, lerp, backOut, easeOut, ss } = E;

// cloud-shaped thought bubble with text; o.from = [x, y] screen point of the thinker's head (trail of dots);
// o.loud draws sound arcs around it (everybody can hear it)
export function thinkText(s, x, y, size, t0, t, o = {}) {
  if (t < t0 || (o.until && t > o.until + .2)) return;
  const k = backOut(t0, t0 + .22, t) * (o.until ? 1 - ss(o.until, o.until + .2, t) : 1); if (k <= 0) return;
  ctx.save(); ctx.font = `900 ${size}px CapFont, Inter`;
  const lines = s.split('\n'); const tw = Math.max(...lines.map(l => ctx.measureText(l).width)), th = lines.length * size * 1.12;
  const w = tw + size * 1.3, h = th + size * 1.1;
  x = clamp(x, w / 2 + 40, W - w / 2 - 40); y = Math.max(y, h / 2 + 200);
  if (o.from) { const [fx, fy] = o.from; for (let i = 0; i < 3; i++) { const q = (i + 1) / 4, r = size * (.14 + i * .07) * k; ctx.beginPath(); ctx.arc(lerp(fx, x, q), lerp(fy, y + h * .4, q), r, 0, 7); ctx.fillStyle = o.bg ?? '#fff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); } }
  ctx.translate(x, y + Math.sin(t * 2.4 + x) * 6); ctx.scale(k, k); if (o.rot) ctx.rotate(o.rot);
  const bumps = []; const nx = Math.max(3, Math.round(w / (size * 1.0)));
  for (let i = 0; i <= nx; i++) { bumps.push([-w / 2 + w * i / nx, -h / 2]); bumps.push([-w / 2 + w * i / nx, h / 2]); }
  for (const sy of [-1, 1]) bumps.push([sy * w / 2, 0]);
  const r = Math.min(h * .42, size * .78);
  const path = () => { ctx.beginPath(); E.roundRect(-w / 2, -h / 2, w, h, h * .45); for (const [bx, by] of bumps) { ctx.moveTo(bx + r, by); ctx.arc(bx, by, r, 0, 7); } };
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10;
  ctx.lineWidth = 16; ctx.strokeStyle = INK; path(); ctx.stroke(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = o.bg ?? '#ffffff'; path(); ctx.fill();
  lines.forEach((l, i) => TK.text(ctx, l, 0, -th / 2 + size * 1.12 * (i + .5), size, o.col ?? INK));
  if (o.loud) { ctx.strokeStyle = o.loudCol ?? '#ffd23f'; ctx.lineCap = 'round'; for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const ph = ((t * 2.2 + i / 3) % 1); ctx.globalAlpha = 1 - ph; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(sx * (w / 2 + 20), 0, 40 + ph * 90, sx > 0 ? -.7 : Math.PI - .7, sx > 0 ? .7 : Math.PI + .7); ctx.stroke(); } ctx.globalAlpha = 1; }
  ctx.restore();
}
// thought bubble with a little icon instead of words (bus heads)
export function thinkIcon(kind, x, y, s, t0, t) {
  if (t < t0) return; const k = backOut(t0, t0 + .2, t) * s; ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x * .01) * 7); ctx.scale(k, k);
  ctx.beginPath(); for (const [dx, dy, r] of [[-42, 6, 42], [0, -18, 52], [42, 6, 42], [0, 26, 42]]) { ctx.moveTo(dx + r, dy); ctx.arc(dx, dy, r, 0, 7); }
  ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (kind === 'food') { // burger
    ctx.fillStyle = '#f0a040'; ctx.beginPath(); ctx.ellipse(0, -14, 38, 22, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5ac040'; ctx.fillRect(-40, -12, 80, 8); ctx.fillStyle = '#7a3a1a'; ctx.fillRect(-38, -4, 76, 14); ctx.strokeRect(-38, -4, 76, 14);
    ctx.fillStyle = '#f0a040'; ctx.beginPath(); ctx.roundRect(-38, 12, 76, 14, 7); ctx.fill(); ctx.stroke();
  } else if (kind === 'sleep') { TK.text(ctx, 'Zz', 0, 4, 70, '#3a5ad8'); }
  else if (kind === 'gossip') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 2, 40, 22, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3a7fd8'; ctx.beginPath(); ctx.arc(10 * Math.sin(t * 4), 2, 14, 0, 7); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(10 * Math.sin(t * 4), 2, 6, 0, 7); ctx.fill(); }
  else if (kind === 'heart') { ctx.beginPath(); ctx.moveTo(0, 34); ctx.bezierCurveTo(-60, -4, -30, -46, 0, -16); ctx.bezierCurveTo(30, -46, 60, -4, 0, 34); ctx.fillStyle = '#ff4a6a'; ctx.fill(); ctx.stroke(); }
  else if (kind === 'money') { TK.text(ctx, '$', 0, 4, 80, '#2a9a3a'); }
  else if (kind === 'bone') { ctx.fillStyle = '#fff6e0'; ctx.beginPath(); ctx.roundRect(-30, -9, 60, 18, 9); for (const [bx, by] of [[-32, -10], [-32, 10], [32, -10], [32, 10]]) { ctx.moveTo(bx + 13, by); ctx.arc(bx, by, 13, 0, 7); } ctx.fill(); ctx.stroke(); }
  else TK.text(ctx, kind, 0, 4, 46, INK);
  ctx.restore();
}
// "7:00 AM" card: a round clock face + time label, pops in at t0
export function timeCard(label, t0, t, o = {}) {
  if (t < t0) return; const k = backOut(t0, t0 + .22, t); const y = o.y ?? 330, size = o.size ?? 88; const hh = o.h ?? 7;
  ctx.save(); ctx.translate(W / 2, y); ctx.scale(k, k); ctx.rotate(o.rot ?? -.04);
  ctx.font = `900 ${size}px CapFont, Inter`; const tw = ctx.measureText(label).width; const w = tw + size * 2.4;
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; E.roundRect(-w / 2, -size * .8, w, size * 1.6, size * .8); ctx.fillStyle = o.bg ?? '#1e2a5a'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = size * .12; ctx.strokeStyle = INK; ctx.stroke();
  const cx = -w / 2 + size * .95; ctx.beginPath(); ctx.arc(cx, 0, size * .55, 0, 7); ctx.fillStyle = '#fff8e0'; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
  const spin = (t - t0) * 14 * (1 - ss(t0, t0 + .5, t)); ctx.lineCap = 'round'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(cx, 0); const a1 = (hh % 12) / 12 * Math.PI * 2 - Math.PI / 2 + spin * .2; ctx.lineTo(cx + Math.cos(a1) * size * .3, Math.sin(a1) * size * .3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, 0); const a2 = -Math.PI / 2 + spin; ctx.lineTo(cx + Math.cos(a2) * size * .44, Math.sin(a2) * size * .44); ctx.stroke();
  ctx.fillStyle = o.fg ?? '#ffd23f'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, cx + size * .7 + tw / 2, size * .06); ctx.restore();
}
// "DÍA 3" badge, slammed in
export function dayCard(n, t0, t, o = {}) {
  if (t < t0) return; const k = lerp(1.9, 1, easeOut(t0, t0 + .16, t)); ctx.save(); ctx.translate(W / 2, o.y ?? 330); ctx.rotate(o.rot ?? -.06); ctx.scale(k, k); ctx.globalAlpha = clamp((t - t0) / .08);
  const size = o.size ?? 120; ctx.font = `900 ${size}px CapFont, Inter`; const s = `DÍA ${n}`; const w = ctx.measureText(s).width + size * .9;
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12; E.roundRect(-w / 2, -size * .72, w, size * 1.44, size * .3); ctx.fillStyle = o.bg ?? '#7a3ad8'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = size * .1; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, size * .06); ctx.restore();
}
// the yawn shockwave: wobbly lilac rings racing out of a mouth, with little z's riding them
export function yawnWave(x, y, t, t0, o = {}) {
  const life = o.life ?? 1.4; const d = t - t0; if (d < 0 || d > life) return; const R = o.r ?? 1500;
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < (o.n ?? 4); i++) {
    const q = clamp((d - i * .12) / (life - .3)); if (q <= 0 || q >= 1) continue; const r = easeOut(0, 1, q) * R;
    ctx.globalAlpha = (1 - q) * .9; ctx.lineWidth = 34 * (1 - q) + 6; ctx.strokeStyle = o.col ?? '#c8a8ff';
    ctx.beginPath(); for (let a = 0; a <= 64; a++) { const th = a / 64 * Math.PI * 2, rr = r * (1 + .05 * Math.sin(th * 7 + t * 9 + i)); ctx.lineTo(x + Math.cos(th) * rr, y + Math.sin(th) * rr * (o.flat ?? .8)); } ctx.stroke();
    ctx.globalAlpha = (1 - q); ctx.fillStyle = '#fff'; ctx.font = `900 ${60 * (1 - q * .4)}px CapFont, Inter`; ctx.textAlign = 'center';
    for (let j = 0; j < 6; j++) { const th = j / 6 * Math.PI * 2 + i; ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeText('z', x + Math.cos(th) * r, y + Math.sin(th) * r * (o.flat ?? .8)); ctx.fillText('z', x + Math.cos(th) * r, y + Math.sin(th) * r * (o.flat ?? .8)); }
  }
  if (d < .25) { ctx.globalAlpha = (1 - d / .25) * .35; ctx.fillStyle = '#e8d8ff'; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}
// sound arcs radiating from a point (screams, barks, alarms); a = strength, o.r = max radius
export function soundRings(x, y, t, a = 1, o = {}) {
  if (a <= 0) return; ctx.save(); ctx.lineCap = 'round'; const n = o.n ?? 3, R = o.r ?? 260, sp = o.speed ?? 1.6;
  for (let i = 0; i < n; i++) { const q = ((t * sp + i / n + (o.ph ?? 0)) % 1); ctx.globalAlpha = a * (1 - q); ctx.strokeStyle = o.col ?? '#ffd23f'; ctx.lineWidth = (o.w ?? 12) * (1 - q * .5);
    for (const [a0, a1] of o.full ? [[0, 7]] : [[-.75, .75], [Math.PI - .75, Math.PI + .75]]) { ctx.beginPath(); ctx.arc(x, y, 30 + q * R, a0 + (o.rot ?? 0), a1 + (o.rot ?? 0)); ctx.stroke(); } }
  ctx.restore();
}
// a painted 3D dog (built from smooth shapes): userData.anim(t, {wag, bark, sit, look})
export function dog(col = '#c8873a', o = {}) {
  const G = new THREE.Group(), fur = L.paint(col, 'grain', { scale: .6, rough: .8 }), dark = L.paint(o.ear ?? '#7a4a22', 'grain', { rough: .8 });
  const body = L.pmesh(new THREE.SphereGeometry(.5, 24, 16), fur); body.scale.set(1.0, .72, 1.5); body.position.set(0, .62, 0); G.add(body);
  const legs = []; for (const [x, z] of [[-.24, .42], [.24, .42], [-.24, -.42], [.24, -.42]]) { const l = L.pmesh(new THREE.CylinderGeometry(.09, .08, .5, 10), fur); l.position.set(x, .25, z); G.add(l); legs.push(l); const p = L.pmesh(new THREE.SphereGeometry(.1, 10, 8), fur); p.scale.set(1, .6, 1.3); p.position.set(x, .03, z + .03); G.add(p); }
  const neck = new THREE.Group(); neck.position.set(0, .95, .62); G.add(neck);
  const head = L.pmesh(new THREE.SphereGeometry(.36, 24, 16), fur); head.scale.set(1, .95, 1); neck.add(head);
  const snout = L.pmesh(new THREE.SphereGeometry(.2, 18, 12), L.paint(o.snout ?? '#f0d0a0', 'grain', { rough: .8 })); snout.scale.set(1.05, .8, 1.25); snout.position.set(0, -.1, .3); neck.add(snout);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 8), new THREE.MeshStandardMaterial({ color: '#1a1416', roughness: .3 })); nose.position.set(0, -.03, .52); neck.add(nose);
  const eyeM = new THREE.MeshStandardMaterial({ color: '#141016', roughness: .15 }); const eyes = [];
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.06, 12, 8), eyeM); e.position.set(s * .14, .08, .3); neck.add(e); eyes.push(e); const w = new THREE.Mesh(new THREE.SphereGeometry(.02, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); w.position.set(s * .14 + .02, .11, .355); neck.add(w); }
  const ears = []; for (const s of [-1, 1]) { const ep = new THREE.Group(); ep.position.set(s * .27, .2, -.02); neck.add(ep); const e = L.pmesh(new THREE.SphereGeometry(.16, 14, 10), dark); e.scale.set(.5, 1.25, .9); e.position.set(s * .05, -.16, 0); ep.add(e); ears.push(ep); }
  const tongue = L.pmesh(new THREE.SphereGeometry(.08, 12, 8), L.paint('#ff6a7a', 'grain')); tongue.scale.set(1, .4, 1.3); tongue.position.set(0, -.24, .38); neck.add(tongue);
  const tailP = new THREE.Group(); tailP.position.set(0, .82, -.7); G.add(tailP); const tail = L.pmesh(new THREE.CylinderGeometry(.05, .08, .5, 10), fur); tail.position.y = .22; tailP.add(tail);
  const collar = L.pmesh(new THREE.TorusGeometry(.26, .04, 8, 20), L.paint(o.collar ?? '#e8453c', 'grain')); collar.rotation.x = Math.PI / 2 - .3; collar.position.set(0, -.22, -.02); neck.add(collar);
  G.userData.anim = (t, p = {}) => {
    tailP.rotation.set(-.5, 0, Math.sin(t * (p.wag ?? 1) * 18) * .7 * Math.min(1, p.wag ?? 1));
    const b = p.bark ? Math.max(0, Math.sin(t * 16)) : 0; neck.rotation.x = -b * .25 + (p.look ?? 0); neck.rotation.y = p.turn ?? 0; snout.position.y = -.1 - b * .03; tongue.visible = !p.bark || b < .3;
    for (const e of ears) e.rotation.x = -b * .6 + Math.sin(t * 6) * .05;
    const sit = p.sit ?? 0; body.rotation.x = -sit * .55; body.position.y = .62 - sit * .08; body.position.z = -sit * .1; legs[2].position.y = legs[3].position.y = .25 - sit * .12;
    G.position.y = p.hop ? Math.abs(Math.sin(t * 8)) * .15 : 0;
    for (const e of eyes) e.scale.y = p.blink ? .15 : 1;
  };
  G.userData.anim(0); return G;
}
// small stopwatch with a sweeping hand and a big number
export function stopwatch(x, y, r, label, k, t0, t, col = '#e8453c') {
  if (t < t0) return; const s = backOut(t0, t0 + .2, t); ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#ffffff'; ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillRect(-18, -r - 34, 36, 26); ctx.strokeRect(-18, -r - 34, 36, 26);
  ctx.fillStyle = col; ctx.globalAlpha = .85; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r - 14, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-Math.PI / 2 + k * Math.PI * 2) * (r - 22), Math.sin(-Math.PI / 2 + k * Math.PI * 2) * (r - 22)); ctx.stroke();
  TK.text(ctx, label, 0, r + 70, 80, '#ffffff', { stroke: 16 }); ctx.restore();
}
// screen-space point above a Toon's head (its card is ~1.8 m tall by default)
export const headTop = (c, dy = 0) => { const p = c.sprite.position, h = (c.o.h ?? (c.o.build === 'kid' ? 1.15 : 1.8)); return TK.toScreen(p.x, p.y + h + dy, p.z); };
