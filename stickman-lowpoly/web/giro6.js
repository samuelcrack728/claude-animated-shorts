// Shared props for the 2026-12-23 twist-story batch (boveda, dostazas, reflejo):
// medieval village, round-door vault with a hole in the floor, cross-section tunnel, gold (piles, sacks, coin rain), cannon,
// snowy café, apartment with a "real" mirror (a hole in the wall with a mirrored room behind it) and a peephole mask.
import * as E from './engine.js';
import * as L from './look.js';
import * as TK from './toonkit.js';
import * as X from './twistkit.js';
import { INK } from './toon.js';
const { THREE, ctx, W, H, clamp, lerp, backOut, ss, easeOut } = E;
const ink = (g, w) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; };
const GOLD = () => L.paint('#ffd040', 'metal', { metal: .15, rough: .3, emissive: '#c88a10', ei: .42 });

// ---------- gold ----------
export function goldPile(r = 1, n = 120, seed = 5) { // mound of coins + a few bars
  const G = new THREE.Group(), gold = GOLD(); E.srand(seed);
  const m = L.pmesh(new THREE.SphereGeometry(r, 32, 12, 0, 7, 0, 1.5708), gold); m.scale.y = .72; G.add(m);
  const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(.085, .085, .022, 14), gold, n * 3); const o = new THREE.Object3D();
  for (let i = 0; i < n * 3; i++) { const a = E.rr(0, 7), q = Math.sqrt(E.rnd()) * 1.12, y = q < 1 ? .72 * r * Math.sqrt(1 - q * q) : 0; o.position.set(Math.cos(a) * r * q, y + .02, Math.sin(a) * r * q); const tl = q < 1 ? q * .8 : 0; o.rotation.set(Math.sin(a) * tl + E.rr(-.3, .3), 0, -Math.cos(a) * tl + E.rr(-.3, .3)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
  im.castShadow = true; G.add(im);
  for (let i = 0; i < 4; i++) { const b = L.rbox(.34, .12, .16, .02, '#ffd048', 'metal', { metal: .6, rough: .25, emissive: '#b87808', ei: .4 }); const a = i * 1.6 + .4; b.position.set(Math.cos(a) * r * .75, r * .24, Math.sin(a) * r * .75); b.rotation.set(.3, a, .2); G.add(b); }
  return G;
}
export function coin2d(x, y, r, spin = 0, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(Math.max(.12, Math.abs(Math.cos(spin))), 1); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = r * .16; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * .68, 0, 7); ctx.lineWidth = r * .12; ctx.strokeStyle = '#d8930a'; ctx.stroke(); ctx.restore(); }
export function coinRain(t, t0, a = 1, n = 26, seed = 7) { if (t < t0 || a <= 0) return; E.srand(seed); ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < n; i++) { const x = E.rr(0, W), v = E.rr(700, 1300), d = E.rr(0, .9), r = E.rr(20, 44), y = (t - t0 - d) * v - 60; if (y > -60 && y < H + 60) coin2d(x, y, r, t * 7 + i); } ctx.restore(); }
// sack of gold drawn at a hand (Toon extra)
export function sack2d(g, x, y, s = 1, open = false) { g.save(); g.translate(x, y); g.scale(s, s); ink(g, 7);
  g.beginPath(); g.moveTo(-16, -8); g.bezierCurveTo(-74, 40, -66, 112, 0, 112); g.bezierCurveTo(66, 112, 74, 40, 16, -8); g.closePath(); g.fillStyle = '#b8864a'; g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-24, -30); g.lineTo(24, -30); g.lineTo(15, -6); g.lineTo(-15, -6); g.closePath(); g.fillStyle = '#d8a868'; g.fill(); g.stroke();
  g.beginPath(); g.arc(0, 56, 24, 0, 7); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 5; g.stroke(); if (open) for (const [dx, dy] of [[-12, -38], [4, -46], [16, -36]]) { g.beginPath(); g.arc(dx, dy, 13, 0, 7); g.fill(); g.stroke(); } g.restore(); }
export const sackHand = (arm = 0, s = .9, more = null) => (g, J) => { const [x, y] = J.arms[arm][2]; sack2d(g, x, y + 14, s); if (more) more(g, J); };
export function lantern2d(g, x, y) { g.save(); g.translate(x, y); const gr = g.createRadialGradient(0, 40, 5, 0, 40, 170); gr.addColorStop(0, 'rgba(255,210,100,.75)'); gr.addColorStop(1, 'rgba(255,180,60,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 40, 170, 0, 7); g.fill(); ink(g, 6);
  g.beginPath(); g.arc(0, 8, 14, Math.PI, 0); g.stroke(); g.fillStyle = '#3a3a44'; g.fillRect(-20, 8, 40, 10); g.strokeRect(-20, 8, 40, 10); g.fillStyle = '#ffe890'; g.fillRect(-16, 18, 32, 42); g.strokeRect(-16, 18, 32, 42); g.fillStyle = '#3a3a44'; g.fillRect(-20, 60, 40, 9); g.strokeRect(-20, 60, 40, 9); g.restore(); }
export function flames(x, y, s, t, a = 1) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s * a); ctx.lineJoin = 'round'; // inked cartoon fire: three solid layers
  const lay = (k, dy) => { ctx.beginPath(); const n = 7, w = 400 * k; ctx.moveTo(-w / 2, dy); for (let i = 0; i < n; i++) { const x0 = -w / 2 + w * i / n, x1 = x0 + w / n, c = 1 - Math.abs(i - 3) / 5, hh = (150 + 170 * c + 40 * Math.sin(t * 12 + i * 2.1)) * k; const px = (x0 + x1) / 2 + Math.sin(t * 9 + i) * 14; ctx.quadraticCurveTo(x0 + 4, dy - hh * .55, px, dy - hh); ctx.quadraticCurveTo(x1 - 2, dy - hh * .6, x1, dy - hh * .28); } ctx.quadraticCurveTo(w / 2 + 26, dy + 34 * k, 0, dy + 40 * k); ctx.quadraticCurveTo(-w / 2 - 26, dy + 34 * k, -w / 2, dy); ctx.closePath(); };
  lay(1, 0); ctx.fillStyle = '#f4511e'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); lay(.72, 14); ctx.fillStyle = '#ff9a1a'; ctx.fill(); lay(.44, 22); ctx.fillStyle = '#ffe873'; ctx.fill(); ctx.restore(); }
export function impact(x, y, t, t0, s = 1, col = '#ffd23f') { const k = (t - t0) / .28; if (k < 0 || k > 1) return; ctx.save(); ctx.translate(x, y); ctx.rotate(t0 * 9); const r = 190 * s * easeOut(0, .6, k); ctx.globalAlpha = 1 - ss(.6, 1, k); ctx.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, q = i % 2 ? r * .45 : r; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }

// cartoon gunpowder smoke: a cluster of growing white puffs with ink outline
export function puffs(x, y, t, t0, s = 1, dur = 1.1, seed = 3) { const k = (t - t0) / dur; if (k < 0 || k > 1) return; E.srand(seed); ctx.save(); const P = []; for (let i = 0; i < 11; i++) { const a = E.rr(0, 7), d = E.rr(30, 210) * s * easeOut(0, 1, k), r = E.rr(60, 120) * s * (.5 + .6 * easeOut(0, .5, k)) * (1 - ss(.45, 1, k)); P.push([x + Math.cos(a) * d, y + Math.sin(a) * d * .7 - k * 90 * s, r]); }
  ctx.fillStyle = INK; for (const [a, b, r] of P) { ctx.beginPath(); ctx.arc(a, b, r + 6, 0, 7); ctx.fill(); } ctx.fillStyle = '#f4f0ec'; for (const [a, b, r] of P) { ctx.beginPath(); ctx.arc(a, b, r, 0, 7); ctx.fill(); } ctx.fillStyle = 'rgba(190,180,200,.45)'; for (const [a, b, r] of P) { ctx.beginPath(); ctx.arc(a + r * .15, b + r * .3, r * .65, 0, 7); ctx.fill(); } ctx.restore(); }

// ---------- medieval village (square at the origin, castle in the background) ----------
export function village(lit = false) {
  const G = new THREE.Group(), doors = [];
  { const rd = L.pmesh(new THREE.CircleGeometry(4.6, 40), L.paint('#f0cc94', 'sand', { scale: .3 }), false); rd.rotation.x = -Math.PI / 2; rd.scale.y = .8; rd.position.set(0, .03, -.6); G.add(rd); const r2 = L.pmesh(new THREE.PlaneGeometry(2.6, 44), rd.material, false); r2.rotation.x = -Math.PI / 2; r2.position.set(0, .025, -24); G.add(r2); }
  G.add(L.terrain(200, 50, '#7cc043', .2, 'grass', { flatR: 14 })); E.srand(3);
  const beams = TK.canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#f2e2bc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5a3418'; g.lineWidth = 22; g.strokeRect(10, 10, w - 20, h - 20); g.beginPath(); g.moveTo(0, h * .36); g.lineTo(w, h * .36); for (const x of [.28, .7]) { g.moveTo(w * x, 0); g.lineTo(w * x, h); } g.moveTo(0, h * .36); g.lineTo(w * .28, 0); g.moveTo(w, h * .36); g.lineTo(w * .7, 0); g.stroke();
    g.fillStyle = lit ? '#ffc860' : '#8fc4e0'; for (const x of [.14, .85]) { g.fillRect(w * x - 40, h * .5, 80, 86); g.lineWidth = 12; g.strokeRect(w * x - 40, h * .5, 80, 86); g.beginPath(); g.moveTo(w * x, h * .5); g.lineTo(w * x, h * .5 + 86); g.stroke(); } }).t;
  const cols = ['#c8502a', '#3a7a9a', '#c89a3a', '#8a4a8a', '#4a8a4a', '#b83a3a'];
  const mh = (x, z, w, rot, i) => { const hs = TK.house(w, 3.4, '#f2e2bc', cols[i % 6], 0, { h: 3 }); hs.position.set(x, 0, z); hs.rotation.y = rot; G.add(hs);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w * .97, 2.9), new THREE.MeshStandardMaterial({ map: beams, roughness: .9, emissiveMap: lit ? beams : null, emissive: lit ? '#4a3418' : '#000' })); f.position.set(0, 1.46, 1.78); hs.add(f);
    const d = L.rbox(1.05, 2.05, .12, .04, '#6a3a1c', 'wood'); d.position.set(0, 1.02, 1.84); hs.add(d); const kn = L.pmesh(new THREE.SphereGeometry(.06, 10, 8), GOLD()); kn.position.set(.35, 1, 1.93); hs.add(kn); doors.push([x, z]); };
  [[-3.7, -5.4, 4, .32], [3.7, -5.4, 4, -.32], [-8, -3.4, 4.2, .7], [8, -3.4, 4.2, -.7], [-4.4, -11.5, 4, .2], [4.4, -11.5, 4, -.2], [-9.6, .6, 4.2, 1.25], [9.6, .6, 4.2, -1.25]].forEach((a, i) => mh(...a, i));
  const well = L.pmesh(new THREE.CylinderGeometry(.7, .75, .8, 20), L.paint('#a8a094', 'stone', { scale: .4 })); well.position.set(-2.9, .4, -2.3); G.add(well);
  for (const s of [-1, 1]) { const p = L.pbox(.1, 1.7, .1, '#5a3a22', 'wood'); p.position.set(-2.9 + s * .6, 1.2, -2.3); G.add(p); } const rf = L.pmesh(new THREE.ConeGeometry(1.0, .6, 4), L.paint('#c8502a', 'metal')); rf.position.set(-2.9, 2.3, -2.3); rf.rotation.y = .78; G.add(rf);
  for (const [x, z, s] of [[-16, -24, 2], [18, -26, 2.2], [-26, -16, 1.8], [27, -14, 2], [-7, -26, 1.6]]) { const tr = TK.tree(s, x + 40); tr.position.set(x, 0, z); G.add(tr); }
  const cs = new THREE.Group(); cs.position.set(0, 3, -58); G.add(cs);
  const keep = L.pbox(16, 14, 10, '#e0d8e8', 'stone', { scale: .25 }); keep.position.y = 7; cs.add(keep);
  for (const s of [-1, 0, 1]) { const h = s ? 20 : 26; const tw = L.pmesh(new THREE.CylinderGeometry(3, 3.3, h, 18), L.paint('#ece4f0', 'stone', { scale: .25 })); tw.position.set(s * 9, h / 2, s ? 0 : -3); cs.add(tw); const cn = L.pmesh(new THREE.ConeGeometry(3.9, 7, 18), L.paint('#8a2a9a', 'metal')); cn.position.set(s * 9, h + 3.4, s ? 0 : -3); cs.add(cn); }
  if (lit) for (const [x, z] of [[-3.4, -2.6], [3.4, -2.6], [0, -5]]) { const l = new THREE.PointLight('#ffb050', 14, 9, 1.4); l.position.set(x, 2.2, z); G.add(l); }
  return { G, doors };
}

// ---------- vault: chamber (z -4..5) + round steel door in the wall z=-4 + strong-room behind (z -4.4..-10) with an optional hole ----------
export const HOLE = { x: .2, z: -6.7, r: .8 };
export function vault() {
  const G = new THREE.Group(); const stone = (c, s = .35) => L.paint(c, 'stone', { scale: s });
  const fl = L.pbox(12, .2, 9, '#a8b4d0', 'stone', { scale: .4 }); fl.position.set(0, -.1, .3); G.add(fl);
  const rug = L.pbox(2.2, .02, 7, '#b02a34', 'grain'); rug.position.set(0, .012, .6); G.add(rug);
  const R = 1.75, cy = 1.72; const sh = new THREE.Shape(); sh.moveTo(-7, 0); sh.lineTo(7, 0); sh.lineTo(7, 8); sh.lineTo(-7, 8); sh.closePath(); const ho = new THREE.Path(); ho.absarc(0, cy + .06, R, 0, Math.PI * 2, true); sh.holes.push(ho);
  const wall = L.pmesh(new THREE.ExtrudeGeometry(sh, { depth: .5, bevelEnabled: false, curveSegments: 48 }), stone('#8c9cc4')); wall.position.z = -4.5; G.add(wall);
  const ring = L.pmesh(new THREE.TorusGeometry(R + .08, .16, 12, 56), L.paint('#c8963a', 'metal', { metal: .6, rough: .3 })); ring.position.set(0, cy + .06, -3.98); G.add(ring);
  for (const s of [-1, 1]) { const w = L.pbox(.3, 8, 9.4, '#7c8cb4', 'stone', { scale: .35 }); w.position.set(s * 5, 4, .3); G.add(w); const c = L.pmesh(new THREE.CylinderGeometry(.34, .4, 6, 18), stone('#c4cce4')); c.position.set(s * 3.1, 3, -3.2); G.add(c); }
  const torch = [[-2.35, 2.7, -3.85], [2.35, 2.7, -3.85]]; for (const [x, y, z] of torch) { const st = L.pmesh(new THREE.CylinderGeometry(.05, .07, .7, 8), L.paint('#5a3a1c', 'wood')); st.position.set(x, y - .35, z); G.add(st); const l = new THREE.PointLight('#ffb468', 8, 7, 1.6); l.position.set(x, y + .4, z + .6); G.add(l); }
  // door leaf: hinge on the left edge
  const hinge = new THREE.Group(); hinge.position.set(-R, cy + .06, -3.9); G.add(hinge); const leaf = new THREE.Group(); leaf.position.x = R; hinge.add(leaf);
  const steel = L.paint('#a4c4ec', 'metal', { metal: .12, rough: .35 }), dark = L.paint('#4a6a9c', 'metal', { metal: .1, rough: .4 }), brass = L.paint('#e0a83a', 'metal', { metal: .6, rough: .28 });
  const disc = (r, d, m, z) => { const c = L.pmesh(new THREE.CylinderGeometry(r, r, d, 56), m); c.rotation.x = Math.PI / 2; c.position.z = z; leaf.add(c); return c; };
  disc(R - .03, .36, steel, 0); disc(R - .32, .1, dark, .2); disc(R - .42, .1, steel, .24); disc(.36, .16, brass, .32);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, b = L.pmesh(new THREE.SphereGeometry(.075, 12, 8), brass); b.position.set(Math.cos(a) * (R - .17), Math.sin(a) * (R - .17), .2); leaf.add(b); }
  const wheel = new THREE.Group(); wheel.position.z = .46; leaf.add(wheel); wheel.add(L.pmesh(new THREE.TorusGeometry(.62, .06, 10, 40), brass)); for (let i = 0; i < 3; i++) { const b = L.pmesh(new THREE.CylinderGeometry(.045, .045, 1.5, 10), brass); b.rotation.z = i * Math.PI / 3; wheel.add(b); }
  const kh = new THREE.Mesh(new THREE.CircleGeometry(.09, 20), new THREE.MeshBasicMaterial({ color: '#14101a' })); kh.position.set(.0, -.98, .335); leaf.add(kh); const kh2 = new THREE.Mesh(new THREE.PlaneGeometry(.08, .22), kh.material); kh2.position.set(0, -1.1, .335); leaf.add(kh2); const pl = disc(.24, .06, brass, .29); pl.position.y = -1.02;
  // strong-room
  const RM = new THREE.Group(); G.add(RM); const zc = -7.3;
  const fs = new THREE.Shape(); fs.moveTo(-3, -5.8 + 0); fs.lineTo(3, -5.8); fs.lineTo(3, 0); fs.lineTo(-3, 0); fs.closePath(); const mkFloor = (hole) => { const s = fs.clone(); if (hole) { const p = new THREE.Path(); p.absarc(HOLE.x, HOLE.z + 4.45, HOLE.r, 0, Math.PI * 2, true); s.holes.push(p); } const m = L.pmesh(new THREE.ExtrudeGeometry(s, { depth: .25, bevelEnabled: false, curveSegments: 30 }), L.paint('#8a8494', 'tiles', { scale: .5 })); m.rotation.x = Math.PI / 2; m.scale.y = 1; m.position.set(0, .0, -4.45); return m; };
  // shape y maps to world z (rotation +90° about x: y -> z), depth goes down
  const f0 = mkFloor(false), f1 = mkFloor(true); RM.add(f0, f1);
  const wl = (w, h, d, x, y, z) => { const m = L.pbox(w, h, d, '#7a7488', 'stone', { scale: .4 }); m.position.set(x, y, z); RM.add(m); }; wl(6, 4.4, .2, 0, 2.2, -10.3); wl(.2, 4.4, 6, -3, 2.2, zc); wl(.2, 4.4, 6, 3, 2.2, zc);
  const shaft = L.pmesh(new THREE.CylinderGeometry(HOLE.r * 1.02, HOLE.r * .9, 3.4, 26, 1, true), L.paint('#5a3a22', 'rockStrata', { side: THREE.BackSide })); shaft.position.set(HOLE.x, -1.75, HOLE.z); RM.add(shaft); const bot = new THREE.Mesh(new THREE.CircleGeometry(HOLE.r, 26), new THREE.MeshBasicMaterial({ color: '#0c0608' })); bot.rotation.x = -Math.PI / 2; bot.position.set(HOLE.x, -3.3, HOLE.z); RM.add(bot);
  const deb = new THREE.Group(); RM.add(deb); E.srand(8); for (let i = 0; i < 16; i++) { const a = E.rr(0, 7), r = L.rockMass(E.rr(.06, .16), '#7a5a3a', 'rockStrata', { rough: .25 }); r.position.set(HOLE.x + Math.cos(a) * (HOLE.r + .12), .05, HOLE.z + Math.sin(a) * (HOLE.r + .12)); deb.add(r); }
  const gold = new THREE.Group(); RM.add(gold); [[-1.7, -8.6, 1.25], [1.6, -8.8, 1.35], [0, -9.2, 1.5], [-2, -6.4, .8], [2, -6.6, .85]].forEach(([x, z, r], i) => { const p = goldPile(r, 90, 20 + i); p.position.set(x, 0, z); gold.add(p); });
  const rl = new THREE.PointLight('#ffd890', 10, 9, 1.2); rl.position.set(0, 3.4, -7); RM.add(rl);
  const set = (open = 0, mode = 'gold', spin = 0) => { hinge.rotation.y = -open * 2.0; wheel.rotation.z = spin; const h = mode === 'hole'; f0.visible = !h; f1.visible = h; shaft.visible = bot.visible = deb.visible = h; gold.visible = mode === 'gold'; rl.color.set(mode === 'gold' ? '#ffc850' : '#b8c8ff'); rl.intensity = mode === 'gold' ? 26 : 12; };
  set(); return { G, set, torch, leaf, cy };
}
export const torches = (list, t, a = 1) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; list.forEach(([x, y, z], i) => { const v = new THREE.Vector3(x, y, z).project(E.camera); if (v.z > 1) return; const [sx, sy] = [(v.x * .5 + .5) * W, (-v.y * .5 + .5) * H]; if (sx < -150 || sx > W + 150) return; const d = E.camera.position.distanceTo(new THREE.Vector3(x, y, z)), s = clamp(6 / d, .4, 2.4), fl = 1 + .15 * Math.sin(t * 17 + i * 3); ctx.save(); ctx.translate(sx, sy); ctx.scale(s, s);
  const gr = ctx.createRadialGradient(0, -30, 5, 0, -30, 170); gr.addColorStop(0, 'rgba(255,200,90,.55)'); gr.addColorStop(1, 'rgba(255,140,40,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, -30, 170, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-24, 0); ctx.quadraticCurveTo(-26, -50 * fl, Math.sin(t * 9 + i) * 8, -90 * fl); ctx.quadraticCurveTo(26, -50 * fl, 24, 0); ctx.closePath(); ctx.fillStyle = '#ff9a2a'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -25, 10, 22 * fl, 0, 0, 7); ctx.fillStyle = '#fff0a0'; ctx.fill(); ctx.restore(); }); ctx.restore(); };
export function cannon() { const G = new THREE.Group(); const br = L.pmesh(new THREE.CylinderGeometry(.24, .34, 1.7, 22), L.paint('#3a3e4a', 'metal', { metal: .5, rough: .35 })); br.rotation.x = -Math.PI / 2 + .12; br.position.set(0, .85, -.2); G.add(br); for (const z of [-.9, -.2, .5]) { const r = L.pmesh(new THREE.TorusGeometry(.32, .05, 8, 24), L.paint('#c8963a', 'metal', { metal: .6, rough: .3 })); r.position.set(0, .85 - z * .11, z); G.add(r); }
  for (const s of [-1, 1]) { const w = L.pmesh(new THREE.TorusGeometry(.46, .08, 10, 26), L.paint('#7a4a22', 'wood')); w.rotation.y = Math.PI / 2; w.position.set(s * .46, .5, .1); G.add(w); for (let i = 0; i < 4; i++) { const b = L.pbox(.05, .9, .07, '#7a4a22', 'wood'); b.position.set(s * .46, .5, .1); b.rotation.x = i * Math.PI / 4; G.add(b); } } const ax = L.pbox(.9, .2, 1.4, '#7a4a22', 'wood'); ax.position.set(0, .5, .4); G.add(ax); return G; }

// ---------- cross-section: vault (left) — tunnel — village houses (right). Ground level y=0, tunnel floor y=-3.1 ----------
export const TUN = { x0: -8, x1: 8, y: -3.1 };
export function crossSection() {
  const G = new THREE.Group(); const s = new THREE.Shape(); s.moveTo(-26, -14); s.lineTo(26, -14); s.lineTo(26, 0); s.lineTo(-26, 0); s.closePath();
  const p = new THREE.Path(), hy = TUN.y + 2.35; p.moveTo(-8.9, TUN.y); p.lineTo(8.9, TUN.y); p.lineTo(8.9, -.01); p.lineTo(7.3, -.01); p.lineTo(7.3, hy - .2); p.quadraticCurveTo(7.2, hy, 6.8, hy); p.quadraticCurveTo(3, hy + .22, 0, hy); p.quadraticCurveTo(-3, hy - .15, -6.8, hy); p.quadraticCurveTo(-7.2, hy, -7.3, hy - .2); p.lineTo(-7.3, -.01); p.lineTo(-8.9, -.01); p.closePath(); s.holes.push(p);
  const m = L.pmesh(new THREE.ExtrudeGeometry(s, { depth: 2.4, bevelEnabled: false, curveSegments: 12 }), L.paint('#c88a50', 'rockStrata', { scale: .22 })); m.position.z = -1.2; G.add(m);
  const back = L.pbox(52, 14, .3, '#d89a5c', 'rockStrata', { scale: .3 }); back.position.set(0, -7, -1.5); G.add(back);
  const gr = L.pbox(52, .22, 2.7, '#6aa83a', 'grass'); gr.position.set(0, -.02, 0); for (const [a, b] of [[-26, -8.9], [-7.3, 7.3], [8.9, 26]]) { const q = L.pbox(b - a, .24, 2.6, '#6aa83a', 'grass'); q.position.set((a + b) / 2, .06, 0); G.add(q); }
  E.srand(4); for (let i = 0; i < 40; i++) { const x = E.rr(-20, 20), y = E.rr(-9, -.6); if (y > TUN.y - .5 && y < TUN.y + 2.8) continue; const r = L.rockMass(E.rr(.12, .4), '#c0a080', 'rockStrata', { rough: .25 }); r.position.set(x, y, 1.15); G.add(r); }
  for (let x = -6; x <= 6; x += 3) { for (const z of [-1.0]) { const b = L.pbox(.18, 2.3, .18, '#7a4a22', 'wood'); b.position.set(x, TUN.y + 1.15, z); G.add(b); } const b = L.pbox(.2, .18, 2.2, '#7a4a22', 'wood'); b.position.set(x, hy - .1, 0); G.add(b); const l = new THREE.PointLight('#ffb050', 7, 5, 1.4); l.position.set(x + 1.5, TUN.y + 1.7, .8); G.add(l); }
  // vault box (cut open)
  const vb = new THREE.Group(); vb.position.set(-8.1, 0, 0); G.add(vb); const bx = (w, h, d, x, y, z, c = '#8a8494') => { const q = L.pbox(w, h, d, c, 'stone', { scale: .4 }); q.position.set(x, y, z); vb.add(q); }; bx(6, 3.4, .3, 0, 1.7, -1.1); bx(.35, 3.4, 2.4, -3, 1.7, 0); bx(.35, 3.4, 2.4, 3, 1.7, 0); bx(6.6, .4, 2.6, 0, 3.6, 0, '#6a6474');
  const gold = new THREE.Group(); vb.add(gold); [[-1.9, 1.0], [2.0, .8]].forEach(([x, r], i) => { const g = goldPile(r, 80, 50 + i); g.position.set(x, .15, 0); gold.add(g); });
  const vl = new THREE.PointLight('#ffd060', 12, 7, 1.2); vl.position.set(0, 2.4, 1); vb.add(vl);
  const hs = [[8.1, '#c8502a'], [13, '#3a7a9a'], [2.6, '#4a8a4a'], [-2, '#c89a3a']]; hs.forEach(([x, c], i) => { const h = TK.house(3.6, 2.2, '#f2e2bc', c, 0, { h: 2.6, lit: true }); h.position.set(x, .1, -.6 - (i > 1 ? .4 : 0)); G.add(h); });
  const mlit = new THREE.PointLight('#a0b8ff', 20, 40, 1); mlit.position.set(0, 8, 8); G.add(mlit);
  return { G, gold };
}

// ---------- peephole mask: everything outside a circle is black, fisheye rim ----------
export function peephole(t, k = 1, r = 440, x = W / 2, y = 760) { if (k <= 0) return; const R = r * k; ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(x, y, R, 0, Math.PI * 2, true); ctx.fillStyle = '#060509'; ctx.fill('evenodd');
  const gr = ctx.createRadialGradient(x, y, R * .55, x, y, R); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.8, 'rgba(10,6,20,.55)'); gr.addColorStop(1, 'rgba(5,3,10,1)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, R + 2, 0, 7); ctx.fill();
  ctx.lineWidth = 34; ctx.strokeStyle = '#b8863a'; ctx.beginPath(); ctx.arc(x, y, R + 16, 0, 7); ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = '#1c1519'; ctx.beginPath(); ctx.arc(x, y, R + 34, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.stroke();
  ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(x, y, R * .88, Math.PI * 1.12, Math.PI * 1.42); ctx.stroke(); ctx.restore(); }
// phone chat between "Yo" and "Yo": msgs [{ text, k (0..1), me, red, dots }]
export function selfChat(msgs, t, o = {}) { return (g, w, h) => { const u = w / 480; g.fillStyle = '#121826'; g.fillRect(0, 0, w, h); g.fillStyle = '#1e2a44'; g.fillRect(0, 0, w, 150 * u);
  g.beginPath(); g.arc(78 * u, 96 * u, 36 * u, 0, 7); g.fillStyle = '#f7f1ea'; g.fill(); g.lineWidth = 5 * u; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; for (const d of [-11, 13]) { g.beginPath(); g.arc((78 + d) * u, 94 * u, 5 * u, 0, 7); g.fill(); }
  TK.text(g, o.name ?? 'Mi número', 130 * u, 82 * u, 38 * u, '#ffffff', { align: 'left' }); TK.text(g, o.time ?? '3:00 a. m.', 130 * u, 122 * u, 26 * u, '#7fd0ff', { align: 'left', weight: 700 });
  let y = 185 * u; msgs.forEach(m => { const s = (m.size ?? 44) * u, lines = m.dots ? ['      '] : m.text.split('\n'); g.font = `900 ${s}px CapFont, Inter`; const bw = Math.max(...lines.map(l => g.measureText(l).width), m.dots ? 150 * u : 0) + 48 * u, bh = lines.length * s * 1.18 + 34 * u; if (m.k > 0) { const x = m.me ? w - bw - 22 * u : 22 * u; g.save(); g.translate(x + bw / 2, y + bh / 2); const k = .6 + .4 * m.k; g.scale(k, k); g.globalAlpha = clamp(m.k); g.translate(-bw / 2, -bh / 2); g.beginPath(); g.roundRect(0, 0, bw, bh, 26 * u); g.fillStyle = m.red ? '#e8263a' : m.me ? '#2a7ae8' : '#f2f4fa'; g.fill(); g.lineWidth = 5 * u; g.strokeStyle = INK; g.stroke();
      if (m.dots) for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(bw / 2 + (i - 1) * 40 * u, bh / 2 - Math.max(0, Math.sin(t * 8 - i * .9)) * 12 * u, 12 * u, 0, 7); g.fillStyle = '#6a7488'; g.fill(); }
      else lines.forEach((l, i) => TK.text(g, l, bw / 2, 17 * u + s * 1.18 * (i + .5) + 3 * u, s, m.red || m.me ? '#ffffff' : '#141a2a')); g.restore(); y += bh + 24 * u; } }); }; }
