// Shared props for the 2026-12-11 batch (pajaro, gomitas, carrito): a 2D songbird card (flap / sing / colour),
// forest + log cabin, farm (fence, barn, pond, hay), soapbox karts, frogs and their life stages (2D), a glass jar overlay,
// sound waves, a dawn sun and a race banner.
import * as E from './engine.js';
import * as L from './look.js';
import * as TK from './toonkit.js';
import { spriteCard } from './ifkit.js';
import { INK } from './toon.js';
const { THREE, ctx, W, H, clamp, lerp, backOut } = E;
const ink = (g, w) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; };

// ---------- songbird (billboard). redraw(flap 0..1, sing 0..1, facing ±1) ----------
export function songbird(o = {}) {
  const body = o.body ?? '#3a7ad8', belly = o.belly ?? '#ff9a3a', wingC = o.wing ?? '#2a5aa8';
  return spriteCard(o.size ?? .55, 320, 260, (g, cw, ch, flap = 0, sing = 0, face = 1) => {
    g.translate(cw / 2, ch / 2 + 20); g.scale(face, 1); ink(g, 7);
    const wing = (s, back) => { g.save(); g.translate(-8, -6); g.rotate(back ? lerp(-1.4, .25, flap) : lerp(-1.1, .45, flap)); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-30, -80, -95, -70); g.quadraticCurveTo(-70, -20, 0, 14); g.closePath(); g.fillStyle = back ? '#1e3e78' : wingC; g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-50, -48); g.lineTo(-80, -58); g.moveTo(-36, -26); g.lineTo(-66, -34); g.stroke(); g.restore(); };
    wing(1, true);
    g.beginPath(); g.moveTo(-60, 10); g.lineTo(-120, -10); g.lineTo(-118, 22); g.lineTo(-62, 30); g.closePath(); g.fillStyle = wingC; g.fill(); g.stroke(); // tail
    g.beginPath(); g.ellipse(0, 18, 66, 44, -.15, 0, 7); g.fillStyle = body; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(18, 34, 42, 28, -.2, 0, 7); g.fillStyle = belly; g.fill();
    g.beginPath(); g.arc(52, -22, 36, 0, 7); g.fillStyle = body; g.fill(); g.stroke(); // head
    const op = sing * 18; // beak opens when singing
    g.fillStyle = '#ffc83a'; g.beginPath(); g.moveTo(82, -30); g.lineTo(122, -26 - op * .5); g.lineTo(84, -18); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(84, -16); g.lineTo(118, -12 + op * .6); g.lineTo(82, -8); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.arc(62, -30, 9, 0, 7); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(64, -30, 5.5, 0, 7); g.fillStyle = INK; g.fill();
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(-6, 60); g.lineTo(-10, 80); g.moveTo(16, 60); g.lineTo(14, 80); g.stroke(); // legs
    wing(1, false);
  });
}
// a branch for the bird to perch on (3D)
export function branch(len = 2.4) {
  const g = new THREE.Group(); const m = L.paint('#6b4a30', 'wood', { scale: 3 });
  const b = L.pmesh(new THREE.CylinderGeometry(.05, .09, len, 10), m); b.rotation.z = Math.PI / 2 - .08; g.add(b);
  for (const [x, a] of [[-.5, .6], [.4, -.7]]) { const s = L.pmesh(new THREE.CylinderGeometry(.02, .04, .7, 8), m); s.position.set(x, .2, 0); s.rotation.z = a; g.add(s);
    const lf = L.pmesh(new THREE.IcosahedronGeometry(.28, 2), L.paint('#4fa046', 'grain', { scale: 1.2 })); lf.position.set(x + Math.sign(-a) * .25, .5, 0); lf.scale.y = .7; g.add(lf); }
  return g;
}

// ---------- forest (clearing at the origin) ----------
export function forest(o = {}) {
  const G = new THREE.Group(); E.srand(o.seed ?? 4);
  G.add(L.terrain(220, 70, o.ground ?? '#5a9a3a', .35, 'grass', { scale: .4, flatR: 9, freq: .06, seed: o.seed ?? 4 }));
  const trees = [];
  for (let i = 0; i < (o.n ?? 70); i++) { const a = E.rr(0, Math.PI * 2), r = E.rr(7, 48); const x = Math.cos(a) * r, z = Math.sin(a) * r - 4; if (z > 6 && Math.abs(x) < 8) continue;
    const s = E.rr(1.4, 2.6); const t = i % 3 ? TK.tree(s, i) : pine(s * 1.3, i); t.position.set(x, 0, z); t.rotation.y = E.rr(0, 6); G.add(t); trees.push(t); }
  for (let i = 0; i < 26; i++) { const b = TK.bush(E.rr(.8, 1.4), i); b.position.set(E.rr(-14, 14), 0, E.rr(-10, 4)); if (Math.hypot(b.position.x, b.position.z) > 4.5) G.add(b); }
  for (let i = 0; i < 30; i++) { const f = L.pmesh(new THREE.SphereGeometry(.07, 8, 6), L.paint(['#ff5a8a', '#ffd23f', '#ffffff', '#b07aff'][i % 4], 'grain')); f.position.set(E.rr(-6, 6), .12, E.rr(-5, 4)); G.add(f); }
  return { G, trees };
}
export function pine(s = 1, seed = 1) {
  const g = new THREE.Group(); const tr = L.pmesh(new THREE.CylinderGeometry(.1 * s, .16 * s, 1.4 * s, 8), L.paint('#6b4a30', 'wood', { scale: 3 })); tr.position.y = .7 * s; g.add(tr);
  for (let i = 0; i < 3; i++) { const c = L.pmesh(new THREE.ConeGeometry((1.3 - i * .3) * s, 1.5 * s, 14), L.paint(['#2f7a3a', '#3f8f3c', '#357f3e'][(i + seed) % 3], 'grain', { scale: 1.2 })); c.position.y = (1.6 + i * .75) * s; g.add(c); }
  return g;
}
// log cabin facing +z, door at x=-.6; returns { g, win, lamp, porch }
export function cabin(o = {}) {
  const g = new THREE.Group(); const w = o.w ?? 4.2, d = o.d ?? 3.4, h = 2.4; const logM = L.paint('#9a6438', 'wood', { scale: 1.5 });
  for (let i = 0; i < 9; i++) { const y = .14 + i * .27; for (const z of [-d / 2, d / 2]) { const l = L.pmesh(new THREE.CylinderGeometry(.15, .15, w + .4, 12), logM); l.rotation.z = Math.PI / 2; l.position.set(0, y, z); g.add(l); }
    for (const x of [-w / 2, w / 2]) { const l = L.pmesh(new THREE.CylinderGeometry(.15, .15, d + .4, 12), logM); l.rotation.x = Math.PI / 2; l.position.set(x, y + .13, 0); g.add(l); } }
  const fill = L.pbox(w - .1, h, d - .1, '#7a4c2a', 'wood'); fill.position.y = h / 2; g.add(fill);
  const rf = L.pmesh(new THREE.CylinderGeometry(d * .72, d * .72, w + 1, 3, 1), L.paint('#8a3a2a', 'wood', { scale: .8 })); rf.rotation.z = Math.PI / 2; rf.rotation.x = Math.PI / 2; rf.scale.set(1, 1, .6); rf.position.y = h + d * .2; g.add(rf);
  const door = L.pbox(.8, 1.7, .06, '#5a3218', 'wood'); door.position.set(-.6, .85, d / 2 + .17); g.add(door);
  const win = L.pbox(.8, .7, .06, '#ffd27a', 'grain', { emissive: 0xffb030, ei: 0 }); win.position.set(.9, 1.35, d / 2 + .17); g.add(win);
  const frame = L.pbox(.95, .85, .04, '#4a2a14', 'wood'); frame.position.set(.9, 1.35, d / 2 + .15); g.add(frame);
  const chim = L.pbox(.5, 1.6, .5, '#8a8a8a', 'stone'); chim.position.set(w / 2 - .6, h + 1.2, -.4); g.add(chim);
  const porch = L.pbox(w + .6, .12, 1.4, '#a8743e', 'wood'); porch.position.set(0, .06, d / 2 + .85); g.add(porch);
  const lamp = new THREE.PointLight('#ffb860', 0, 7, 1.4); lamp.position.set(.9, 1.4, d / 2 + .8); g.add(lamp);
  return { g, win, lamp, porch, chim };
}

// ---------- farm ----------
export function fence(len = 10, o = {}) {
  const g = new THREE.Group(); const m = L.paint(o.color ?? '#c8a070', 'wood', { scale: 2 }); const n = Math.round(len / 1.6);
  for (let i = 0; i <= n; i++) { const p = L.rbox(.14, 1.1, .14, .03, o.color ?? '#c8a070', 'wood'); p.position.set(-len / 2 + i * len / n, .55, 0); g.add(p); }
  for (const y of [.45, .85]) { const r = L.pmesh(new THREE.BoxGeometry(len, .1, .06), m); r.position.y = y; g.add(r); }
  return g;
}
export function barn() {
  const g = new THREE.Group(); const b = L.rbox(5, 3.4, 4, .1, '#c8362a', 'wood', { scale: .8 }); b.position.y = 1.7; g.add(b);
  const rf = L.pmesh(new THREE.CylinderGeometry(2.6, 2.6, 5.4, 3, 1), L.paint('#5a3a2a', 'wood', { scale: .8 })); rf.rotation.z = Math.PI / 2; rf.rotation.x = Math.PI / 2; rf.scale.set(1, 1, .5); rf.position.y = 3.4 + .65; g.add(rf);
  const dr = L.pbox(1.8, 2.2, .06, '#f4ecdc', 'wood'); dr.position.set(0, 1.1, 2.04); g.add(dr); const x1 = L.pbox(2.5, .12, .03, '#c8362a', 'wood'); x1.rotation.z = .88; x1.position.set(0, 1.1, 2.08); g.add(x1); const x2 = x1.clone(); x2.rotation.z = -.88; g.add(x2);
  return g;
}
export function hay(s = 1) { const h = L.pmesh(new THREE.CylinderGeometry(.6 * s, .6 * s, 1 * s, 20), L.paint('#e8c060', 'grass', { scale: 1 })); h.rotation.z = Math.PI / 2; h.position.y = .6 * s; return h; }
// pond: flat water disc with a muddy rim; r grows (charco → laguna)
export function pond(r = 1.4, o = {}) {
  const g = new THREE.Group(); const rim = L.pmesh(new THREE.CylinderGeometry(r * 1.12, r * 1.18, .06, 48), L.paint(o.mud ?? '#7a5a3a', 'gravel', { scale: 1 }), false); rim.position.y = .02; g.add(rim);
  const wt = L.pmesh(new THREE.CylinderGeometry(r, r, .05, 48), L.paint(o.water ?? '#3a8ab8', 'grain', { rough: .12, metal: .2, scale: .2 }), false); wt.position.y = .05; g.add(wt);
  for (let i = 0; i < (o.reeds ?? 8); i++) { const a = i / (o.reeds ?? 8) * Math.PI * 2 + .3; const rd = L.pmesh(new THREE.CylinderGeometry(.02, .03, E.rr(.6, 1.1), 6), L.paint('#4f8a3a', 'grain')); rd.position.set(Math.cos(a) * r * 1.1, .4, Math.sin(a) * r * 1.1); rd.rotation.z = E.rr(-.2, .2); g.add(rd); }
  for (let i = 0; i < (o.pads ?? 4); i++) { const a = i * 2.3; const p = L.pmesh(new THREE.CylinderGeometry(.22, .22, .02, 16, 1, false, 0, Math.PI * 1.8), L.paint('#5cae4a', 'grain'), false); p.position.set(Math.cos(a) * r * .6, .09, Math.sin(a) * r * .55); g.add(p); }
  return g;
}
// 3D frog billboard; redraw(jump 0..1, croak 0..1)
export function frog(o = {}) {
  return spriteCard(o.size ?? .35, 260, 220, (g, cw, ch, jump = 0, croak = 0) => { g.translate(cw / 2, ch / 2 + 20); frog2d(g, 0, 0, 1, jump, croak, o.color); });
}
export function frog2d(g, x, y, s, jump = 0, croak = 0, col = '#4fc04a') {
  g.save(); g.translate(x, y); g.scale(s, s); ink(g, 7);
  const leg = (sx) => { g.save(); g.scale(sx, 1); g.beginPath(); if (jump > .3) { g.moveTo(-40, 30); g.lineTo(-90, 70); g.lineTo(-120, 64); } else { g.moveTo(-40, 30); g.quadraticCurveTo(-85, 30, -70, 58); g.lineTo(-96, 64); } g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); g.lineWidth = 9; g.strokeStyle = col; g.stroke(); g.restore(); };
  leg(1); leg(-1);
  g.beginPath(); g.ellipse(0, 20, 62, 44, 0, 0, 7); g.fillStyle = col; g.fill(); ink(g, 7); g.stroke();
  g.beginPath(); g.ellipse(0, 34, 40, 24, 0, 0, 7); g.fillStyle = '#d8f0a0'; g.fill();
  if (croak > 0) { g.beginPath(); g.arc(0, 44, 18 + croak * 22, 0, 7); g.fillStyle = '#e8f8c0'; g.fill(); g.stroke(); }
  for (const sx of [-1, 1]) { g.beginPath(); g.arc(sx * 30, -24, 22, 0, 7); g.fillStyle = col; g.fill(); g.stroke(); g.beginPath(); g.arc(sx * 30, -26, 13, 0, 7); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(sx * 30 + 3, -25, 7, 0, 7); g.fillStyle = INK; g.fill(); }
  g.beginPath(); g.moveTo(-26, 12); g.quadraticCurveTo(0, 26, 26, 12); g.lineWidth = 5; g.stroke();
  g.restore();
}
// frog egg ("gomita"): translucent jelly ball with a black dot; wiggle moves the dot; stage 0 egg,1 tail,2 legs
export function egg2d(x, y, r, t, stage = 0, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
  const gr = ctx.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.35, 'rgba(190,240,200,.75)'); gr.addColorStop(1, 'rgba(90,180,120,.55)');
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = gr; ctx.fill(); ctx.lineWidth = r * .07; ctx.strokeStyle = 'rgba(30,60,40,.8)'; ctx.stroke();
  const wx = Math.sin(t * 5) * r * .08, wy = Math.cos(t * 4) * r * .05;
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(wx, wy, r * .2, r * .17, Math.sin(t * 3) * .4, 0, 7); ctx.fill();
  if (stage >= 1) { ctx.strokeStyle = '#111'; ctx.lineWidth = r * .08; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(wx - r * .18, wy); ctx.quadraticCurveTo(wx - r * .4, wy + Math.sin(t * 14) * r * .15, wx - r * .58, wy); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(-r * .35, -r * .4, r * .18, r * .1, -.6, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill();
  ctx.restore();
}
export function tadpole2d(x, y, s, t, legs = 0, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ink(ctx, 6);
  ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(-80, Math.sin(t * 16) * 30, -130, Math.sin(t * 16 + 1) * 14); ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = '#5a5a3a'; ctx.stroke();
  if (legs > 0) for (const sy of [-1, 1]) { ctx.save(); ctx.globalAlpha = a * clamp(legs); ctx.beginPath(); ctx.moveTo(-34, sy * 20); ctx.lineTo(-54, sy * (36 + 10 * legs)); ctx.lineTo(-70, sy * (36 + 10 * legs)); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = '#6a8a3a'; ctx.stroke(); ctx.restore(); }
  ctx.beginPath(); ctx.ellipse(0, 0, 44, 34, 0, 0, 7); ctx.fillStyle = '#5a5a3a'; ctx.fill(); ink(ctx, 6); ctx.stroke();
  ctx.beginPath(); ctx.arc(20, -12, 8, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.beginPath(); ctx.arc(22, -12, 4, 0, 7); ctx.fillStyle = INK; ctx.fill();
  ctx.restore();
}
// big glass jar overlay; inner(g) draws the contents (in jar coordinates, origin = jar centre, water from y=-h*.25)
export function jar2d(x, y, w, h, t, inner, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(o.s ?? 1, o.s ?? 1); ctx.rotate(o.rot ?? 0);
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
  const body = () => { ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2 + 40, w, h - 40, 50); };
  body(); ctx.fillStyle = 'rgba(220,240,255,.28)'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); body(); ctx.clip(); const wl = -h * .22 + Math.sin(t * 2) * 6; ctx.fillStyle = 'rgba(110,150,90,.55)'; ctx.fillRect(-w / 2, wl, w, h); ctx.fillStyle = 'rgba(160,200,130,.6)'; ctx.fillRect(-w / 2, wl, w, 10);
  ctx.fillStyle = 'rgba(90,70,40,.6)'; ctx.beginPath(); ctx.ellipse(0, h / 2 - 10, w * .5, 40, 0, 0, 7); ctx.fill();
  for (let i = 0; i < 6; i++) { const ph = ((t * .4 + i / 6) % 1); ctx.beginPath(); ctx.arc(-w * .3 + i * w * .12, h / 2 - 40 - ph * (h * .6), 6, 0, 7); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 3; ctx.stroke(); }
  inner(ctx, wl); ctx.restore();
  body(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 26, -h / 2 + 90, 26, h - 200, 13); ctx.fill();
  if (!o.open) { ctx.beginPath(); ctx.roundRect(-w / 2 + 20, -h / 2, w - 40, 56, 12); ctx.fillStyle = '#c8a040'; ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

// ---------- soapbox kart (3D). Driver sits at y≈.25 just behind z=0 ----------
export function kart(o = {}) {
  const g = new THREE.Group(); const old = !!o.old; const col = o.color ?? '#e8263a';
  if (old) { for (let i = 0; i < 4; i++) { const p = L.rbox(.7, .06, 1.9, .02, ['#b8875a', '#a07448', '#c89a6a', '#9a6a40'][i], 'wood', { scale: 1.5 }); p.position.set(0, .22 + (i % 2) * .005, 0); p.scale.x = .26; p.position.x = -.27 + i * .18; p.rotation.y = (i - 1.5) * .015; g.add(p); }
    const box = L.pbox(.7, .28, .45, '#a07448', 'wood', { scale: 1.5 }); box.position.set(0, .38, .7); g.add(box);
    const rope = L.pmesh(new THREE.TorusGeometry(.18, .02, 6, 16, Math.PI), L.paint('#d8c08a', 'grain')); rope.position.set(0, .28, 1.0); rope.rotation.x = -Math.PI / 2; g.add(rope);
  } else {
    const b = L.rbox(.78, .32, 2.0, .12, col, 'metal', { rough: .3, metal: .2 }); b.position.y = .32; g.add(b);
    const nose = L.pmesh(new THREE.SphereGeometry(.4, 20, 14), L.paint(col, 'metal', { rough: .3, metal: .2 })); nose.scale.set(.95, .5, 1.1); nose.position.set(0, .32, .95); g.add(nose);
    if (o.stripe) { const s = L.rbox(.2, .33, 2.02, .04, o.stripe, 'metal', { rough: .3 }); s.position.y = .33; g.add(s); }
    const fin = L.rbox(.06, .4, .5, .03, o.stripe ?? '#ffffff', 'metal'); fin.position.set(0, .62, -.85); g.add(fin);
    if (o.num) { const n = TK.board(120, 120, .34, (gg) => { gg.fillStyle = '#fff'; gg.beginPath(); gg.arc(60, 60, 56, 0, 7); gg.fill(); TK.text(gg, String(o.num), 60, 64, 72, INK); }); n.position.set(.4, .36, .1); n.rotation.y = Math.PI / 2; g.add(n); const n2 = n.clone(); n2.position.x = -.4; n2.rotation.y = -Math.PI / 2; g.add(n2); }
  }
  const wg = new THREE.CylinderGeometry(old ? .15 : .2, old ? .15 : .2, old ? .08 : .14, 18); wg.rotateZ(Math.PI / 2);
  const tire = L.paint(old ? '#8a8a90' : '#1e2026', old ? 'metal' : 'grain', { rough: old ? .4 : .9, metal: old ? .6 : 0 });
  const wheels = []; for (const [x, z] of [[-.42, .75], [.42, .75], [-.42, -.75], [.42, -.75]]) { const w = L.pmesh(wg, tire); w.position.set(x, old ? .15 : .2, z); g.add(w); wheels.push(w); }
  g.userData.roll = (d) => wheels.forEach(w => w.rotation.x = d / (old ? .15 : .2));
  return g;
}
// sound waves coming out of (x,y) toward dir (±1): concentric arcs
export function waves(x, y, t, a = 1, dir = 1, col = '255,255,255') {
  if (a <= 0) return; ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const ph = (t * 1.3 + i / 4) % 1; ctx.globalAlpha = a * (1 - ph); ctx.strokeStyle = `rgb(${col})`; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(x, y, 40 + ph * 220, dir > 0 ? -.6 : Math.PI - .6, dir > 0 ? .6 : Math.PI + .6); ctx.stroke(); }
  ctx.restore();
}
// "half a song" bar: left half (his) and right half (hers), k = fill of each
export function duoBar(x, y, kL, kR, t, a = 1, o = {}) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); const w = 760, h = 70;
  ctx.fillStyle = 'rgba(20,24,40,.7)'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 35); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.stroke();
  const bars = (x0, k, col, seed) => { for (let i = 0; i < 16; i++) { if (i / 16 > k) break; const hh = 14 + 34 * Math.abs(Math.sin(i * 1.7 + seed + t * 6)); ctx.fillStyle = col; ctx.fillRect(x0 + i * 22, -hh / 2, 14, hh); } };
  bars(-w / 2 + 26, kL, '#5ad0ff', 1); bars(14, kR, '#ff8ac8', 4);
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.moveTo(0, -h / 2 - 10); ctx.lineTo(0, h / 2 + 10); ctx.stroke(); ctx.setLineDash([]);
  TK.text(ctx, o.l ?? 'ÉL', -w / 4, -h / 2 - 34, 44, '#5ad0ff', { stroke: 8 }); TK.text(ctx, o.r ?? 'ELLA', w / 4, -h / 2 - 34, 44, '#ff8ac8', { stroke: 8 });
  if (o.q && kR <= 0) TK.text(ctx, '?', w / 4, 6, 70, '#ffffff', { stroke: 8 });
  ctx.restore();
}
// banner across the street (3D board between two posts)
export function banner(text, w = 8, o = {}) {
  const g = new THREE.Group(); for (const s of [-1, 1]) { const p = L.pbox(.16, 4, .16, '#ececf0', 'metal'); p.position.set(s * w / 2, 2, 0); g.add(p); }
  const b = TK.board(1024, 160, w - .3, (gg, cw, ch) => { const n = 16; for (let i = 0; i < n; i++) { gg.fillStyle = (i % 2) ? '#111' : '#fff'; gg.fillRect(i * cw / n, 0, cw / n, 26); gg.fillStyle = (i % 2) ? '#fff' : '#111'; gg.fillRect(i * cw / n, ch - 26, cw / n, 26); } gg.fillStyle = o.bg ?? '#e8263a'; gg.fillRect(0, 26, cw, ch - 52); TK.text(gg, text, cw / 2, ch / 2 + 4, 86, '#ffffff'); });
  b.position.y = 3.4; g.add(b); const b2 = b.clone(); b2.rotation.y = Math.PI; b2.position.z = -.03; g.add(b2); b.position.z = .03; return g;
}
