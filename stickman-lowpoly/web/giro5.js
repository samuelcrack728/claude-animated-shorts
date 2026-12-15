// Shared kit for the 2026-12-14 twist-story batch (lampara, mentiras, cajera):
// a mountain hairpin road with a cliff and a log cabin whose window lamp marks the curve, trucks with headlights,
// an oil lamp, a bank hall (counter, glass, queue ropes, wall clock, manager door), a scammer's den,
// and 2D overlays: the wrist with the lie counter, floating number tags, a birth certificate,
// a bank monitor (account / "SISTEMA CAÍDO" / fraud alert), a phone call screen, a warning sign, handcuffs.
import * as E from './engine.js';
import * as L from './look.js';
import * as TK from './toonkit.js';
import * as X from './twistkit.js';
import { pine, cabin } from './natkit.js';
import { mountain } from './ifkit.js';
import { INK } from './toon.js';
const { THREE, ss, easeOut, backOut, lerp, clamp, ctx, W, H } = E;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const ink = (g, w) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; };

// ================= LAMPARA =================
// hairpin: straight along z=+6 heading +x, half circle around (0,-2) radius 8 through x=8, back along z=-10 heading -x.
export const CURVE = { cx: 0, cz: -2, R: 8 };
export function roadPt(s) { // s: metres along the road (0 at x=-60 on the lower leg); returns {p, dir}
  const R = CURVE.R, A = 60, arc = Math.PI * R;
  if (s < A) return { p: v3(-60 + s, 0, 6), dir: v3(1, 0, 0) };
  if (s < A + arc) { const a = Math.PI / 2 - (s - A) / R; return { p: v3(Math.cos(a) * R, 0, CURVE.cz + Math.sin(a) * R), dir: v3(Math.sin(a), 0, -Math.cos(a)) }; }
  const k = s - A - arc; return { p: v3(-k, 0, -10), dir: v3(-1, 0, 0) };
}
export const ROAD_LEN = 120 + Math.PI * 8;
export function mountainSet(o = {}) {
  const G = new THREE.Group(); E.srand(o.seed ?? 5);
  // plateau ending in a cliff at x ≈ 11.5 (beyond: the valley 60 m below)
  const top = L.terrain(160, 60, '#3d5a3a', .35, 'grass', { scale: .35, freq: .05, seed: 3 }); top.position.set(-68.5, -.05, 0); top.scale.set(1, 1, 1); G.add(top);
  const cliff = L.rockMass(1, '#6a5a52', 'rockStrata', { scale: .12, rough: .25 }); cliff.scale.set(3, 32, 90); cliff.position.set(11.6, -32, 0); G.add(cliff);
  const valley = L.terrain(500, 60, '#24382c', 3, 'grass', { scale: .2, freq: .02, seed: 9 }); valley.position.set(150, -62, 0); G.add(valley);
  // village lights far below
  const dots = new THREE.Group(); G.add(dots); E.srand(11);
  for (let i = 0; i < 90; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(E.rr(.25, .5), 6, 4), new THREE.MeshBasicMaterial({ color: E.rnd() < .7 ? '#ffd27a' : '#fff0c0', toneMapped: false })); m.position.set(E.rr(60, 140), -61, E.rr(-60, 60)); dots.add(m); }
  for (const [x, z, h, r] of [[160, -90, 70, 50], [190, 40, 90, 60], [130, 120, 60, 45], [220, -20, 110, 70], [-20, -140, 80, 60], [-90, -110, 60, 50]]) { const m = mountain(h, r, x + z); m.position.set(x, -62, z); G.add(m); }
  // road ribbon
  const N = 260, pos = [], idx = [], wd = 3.4;
  for (let i = 0; i <= N; i++) { const { p, dir } = roadPt(ROAD_LEN * i / N); const n = v3(-dir.z, 0, dir.x); for (const s of [-1, 1]) pos.push(p.x + n.x * wd * s, .04, p.z + n.z * wd * s); if (i) { const a = 2 * i - 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setIndex(idx); rg.computeVertexNormals();
  const road = L.pmesh(rg, L.paint('#3c3e44', 'gravel', { scale: .5, rough: .8 }), false); road.receiveShadow = true; G.add(road);
  for (let s = 2; s < ROAD_LEN; s += 4.5) { const { p, dir } = roadPt(s); const d = L.pbox(1.8, .03, .18, '#f4d24a', 'grain'); d.position.set(p.x, .07, p.z); d.rotation.y = Math.atan2(-dir.z, dir.x); G.add(d); }
  // guardrail on the outside of the curve (cliff side)
  for (let s = 52; s < 60 + Math.PI * 8 + 8; s += 1.6) { const { p, dir } = roadPt(s); const n = v3(dir.z, 0, -dir.x); const q = p.clone().addScaledVector(n, -4.3);
    const post = L.pbox(.12, .8, .12, '#c8ccd4', 'metal'); post.position.set(q.x, .4, q.z); G.add(post);
    const rail = L.pbox(1.7, .22, .06, '#e0e4ea', 'metal', { metal: .5, rough: .35 }); rail.position.set(q.x, .7, q.z); rail.rotation.y = Math.atan2(-dir.z, dir.x); G.add(rail); }
  // the knoll inside the hairpin with the cabin on top
  const knoll = L.rockMass(1, '#4a6a3e', 'grass', { rough: .22, scale: .4, seed: 4 }); knoll.scale.set(5.2, 2.6, 4.4); knoll.position.set(-1.2, -.2, -2); G.add(knoll);
  const CB = cabin(); CB.g.position.set(-1.0, 2.15, -2); CB.g.rotation.y = Math.PI / 2; CB.g.scale.setScalar(.9); G.add(CB.g);
  const lampGlow = new THREE.PointLight('#ffb860', 0, 14, 1.3); lampGlow.position.set(1.5, 3.5, -1.2); G.add(lampGlow);
  // pines on the plateau, warning sign before the curve
  E.srand(21);
  for (let i = 0; i < 70; i++) { const x = E.rr(-70, 9), z = E.rr(-40, 30); if (Math.abs(z - 6) < 5 || Math.abs(z + 10) < 5) continue; if (Math.hypot(x + 1, z + 2) < 6.5) continue; if (x > -48 && z > -15 && z < 12) continue;
    const p = pine(E.rr(1.3, 2.4), i); p.position.set(x, 0, z); G.add(p); }
  const sign = new THREE.Group(); sign.position.set(-15, 0, 9.8); G.add(sign);
  const pole = L.pbox(.1, 2.4, .1, '#9aa0a8', 'metal'); pole.position.y = 1.2; sign.add(pole);
  const plate = TK.board(256, 256, 1.1, (g) => warnDraw(g, 256)); plate.position.set(0, 2.5, .06); plate.rotation.z = Math.PI / 4; sign.add(plate);
  const setLamp = (on) => { CB.win.material.emissiveIntensity = on * 1.8; CB.win.material.color.set(on > .5 ? '#ffd27a' : '#4a5470'); lampGlow.intensity = 14 * on; CB.lamp.intensity = 6 * on; };
  const winWorld = () => { const p = new THREE.Vector3(); CB.win.getWorldPosition(p); return p; };
  return { G, cabin: CB, setLamp, winWorld, sign };
}
function warnDraw(g, s) { g.fillStyle = '#f6c21a'; g.fillRect(0, 0, s, s); g.lineWidth = 16; g.strokeStyle = INK; g.strokeRect(8, 8, s - 16, s - 16);
  g.save(); g.translate(s / 2, s / 2); g.rotate(-Math.PI / 4); g.lineWidth = 22; g.beginPath(); g.moveTo(-50, 60); g.lineTo(-50, -10); g.quadraticCurveTo(-50, -50, -10, -50); g.lineTo(40, -50); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.moveTo(40, -85); g.lineTo(85, -50); g.lineTo(40, -15); g.fill(); g.restore(); }
// truck: cab at +z (local), trailer behind; headlights emissive; ~11 m long
export function truck(col = '#d8262c', o = {}) {
  const g = new THREE.Group(); const pm = { rough: .35, metal: .2, scale: .5 };
  const cab = L.rbox(2.4, 2.3, 2.3, .25, col, 'metal', pm); cab.position.set(0, 1.75, 4.2); g.add(cab);
  const hood = L.rbox(2.3, 1.2, 1.3, .2, col, 'metal', pm); hood.position.set(0, 1.25, 5.8); g.add(hood);
  const glass = L.rbox(2.1, .9, .05, .05, '#9ec8e8', 'metal', { emissive: '#203040', ei: .4 }); glass.position.set(0, 2.35, 5.36); glass.rotation.x = -.15; g.add(glass);
  const grille = L.pbox(1.4, .7, .05, '#c8ccd4', 'metal', { metal: .7, rough: .3 }); grille.position.set(0, 1.2, 6.46); g.add(grille);
  const hl = [];
  for (const s of [-1, 1]) { const l = L.rbox(.42, .3, .06, .06, '#fff6c8', 'metal', { emissive: '#fff2a0', ei: 1.4 }); l.position.set(s * .85, 1.1, 6.47); g.add(l); hl.push(l);
    const mr = L.pbox(.08, .5, .3, '#222', 'metal'); mr.position.set(s * 1.32, 2.4, 5.1); g.add(mr); }
  const trailer = L.rbox(2.5, 3.0, 8.4, .12, o.box ?? '#e8e4dc', 'metal', { scale: .4, rough: .5 }); trailer.position.set(0, 2.25, -1.4); g.add(trailer);
  if (o.stripe) { const st = L.pbox(2.52, .35, 8.2, o.stripe, 'metal'); st.position.set(0, 1.7, -1.4); g.add(st); }
  const chassis = L.pbox(1.6, .4, 11, '#26282e', 'metal'); chassis.position.set(0, .7, .6); g.add(chassis);
  const wg = new THREE.CylinderGeometry(.5, .5, .4, 20).rotateZ(Math.PI / 2), tire = L.paint('#1a1c22', 'grain', { rough: .9 });
  for (const z of [5.4, 1.6, -3.2, -4.4]) for (const x of [-1.05, 1.05]) { const w = L.pmesh(wg, tire); w.position.set(x, .5, z); g.add(w); }
  for (const s of [-1, 1]) { const tl = L.rbox(.3, .18, .05, .05, '#ff3a2a', 'metal', { emissive: '#ff2a1a', ei: 1 }); tl.position.set(s * 1.0, 1.0, -5.62); g.add(tl); }
  g.userData.lights = (on) => hl.forEach(l => l.material.emissiveIntensity = 1.4 * on);
  g.userData.front = () => { const p = new THREE.Vector3(); grille.getWorldPosition(p); return p; };
  return g;
}
export function placeOnRoad(obj, s, lane = 1.6) { const { p, dir } = roadPt(s); const n = v3(-dir.z, 0, dir.x); obj.position.set(p.x - n.x * lane, 0, p.z - n.z * lane); obj.rotation.y = Math.atan2(dir.x, dir.z); return obj; }
// oil lamp (window sill): glass chimney + flame card; setOn(k)
export function oilLamp() {
  const g = new THREE.Group();
  const base = L.pmesh(new THREE.CylinderGeometry(.11, .14, .12, 16), L.paint('#b8862a', 'metal', { metal: .7, rough: .3 })); base.position.y = .06; g.add(base);
  const tank = L.pmesh(new THREE.SphereGeometry(.12, 16, 10), L.paint('#c8962e', 'metal', { metal: .7, rough: .3 })); tank.position.y = .17; tank.scale.y = .7; g.add(tank);
  const chM = new THREE.MeshBasicMaterial({ color: '#fff0c0', transparent: true, opacity: .55, depthWrite: false, toneMapped: false });
  const ch = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 12), chM); ch.position.y = .34; ch.scale.y = 1.6; g.add(ch);
  const cap = L.pmesh(new THREE.CylinderGeometry(.05, .07, .05, 12), L.paint('#3a3026', 'metal')); cap.position.y = .5; g.add(cap);
  const fl = new THREE.PointLight('#ffb860', 0, 6, 1.4); fl.position.y = .34; g.add(fl);
  g.userData.setOn = (k) => { chM.color.set(k > .5 ? '#fff0c0' : '#5a5650'); chM.opacity = k > .5 ? .85 : .4; fl.intensity = 5 * k; };
  g.userData.flame = () => { const p = new THREE.Vector3(); ch.getWorldPosition(p); return p; };
  return g;
}
// warning sign 2D (curve) + "CURVA PELIGROSA" plate
export function warnSign2d(x, y, s, k, t) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k * s, k * s); ctx.rotate(Math.PI / 4 + .04 * Math.sin(t * 6));
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; ctx.fillStyle = '#f6c21a'; ctx.beginPath(); ctx.roundRect(-110, -110, 220, 220, 18); ctx.fill(); ctx.shadowColor = 'transparent'; ink(ctx, 12); ctx.stroke();
  ctx.rotate(-Math.PI / 4); ink(ctx, 20); ctx.beginPath(); ctx.moveTo(-40, 60); ctx.lineTo(-40, 0); ctx.quadraticCurveTo(-40, -40, 0, -40); ctx.lineTo(30, -40); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(30, -72); ctx.lineTo(70, -40); ctx.lineTo(30, -8); ctx.fill(); ctx.restore();
}

// ================= MENTIRAS =================
// forearm coming from the left edge to a hand near (x,y); a glowing counter on the wrist
export function wrist(x, y, s, num, o = {}) {
  const a = o.a ?? 1; if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot ?? -.12);
  const skin = o.skin ?? '#f7f1ea', sl = o.sleeve ?? '#3a6ab8';
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
  ctx.fillStyle = skin; ctx.beginPath(); ctx.moveTo(-900, -95); ctx.quadraticCurveTo(-200, -115, 150, -80); ctx.quadraticCurveTo(330, -90, 360, -10); ctx.quadraticCurveTo(370, 60, 300, 85); ctx.quadraticCurveTo(-200, 120, -900, 105); ctx.closePath(); ctx.fill();
  ctx.shadowColor = 'transparent'; ink(ctx, 10); ctx.stroke();
  // fingers hint
  ink(ctx, 7); for (const yy of [-35, 0, 35]) { ctx.beginPath(); ctx.moveTo(250, yy); ctx.quadraticCurveTo(330, yy - 8, 350, yy + 6); ctx.stroke(); }
  ctx.fillStyle = sl; ctx.beginPath(); ctx.moveTo(-900, -110); ctx.lineTo(-420, -120); ctx.quadraticCurveTo(-390, 0, -410, 125); ctx.lineTo(-900, 120); ctx.closePath(); ctx.fill(); ink(ctx, 10); ctx.stroke();
  // the counter
  const col = o.col ?? '#3ad1ff', glow = o.glow ?? 1, str = String(num);
  ctx.save(); ctx.translate(-60, 6); ctx.rotate(.02);
  ctx.fillStyle = '#16202e'; ctx.beginPath(); ctx.roundRect(-150, -62, 300, 124, 30); ctx.fill(); ink(ctx, 8); ctx.stroke();
  ctx.shadowColor = col; ctx.shadowBlur = 30 * glow; ctx.font = '900 96px CapFont, Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col;
  ctx.fillText(str, 0, 6 + (o.dy ?? 0)); ctx.restore();
  ctx.restore();
}
// small floating counter tag (above a character's wrist)
export function numTag(x, y, num, a = 1, o = {}) {
  if (a <= 0) return; const s = o.s ?? 1, col = o.col ?? '#3ad1ff'; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.font = '900 46px CapFont, Inter'; const w = ctx.measureText(String(num)).width + 40;
  ctx.fillStyle = 'rgba(16,24,40,.9)'; ctx.beginPath(); ctx.roundRect(-w / 2, -32, w, 64, 32); ctx.fill(); ink(ctx, 5); ctx.stroke();
  ctx.shadowColor = col; ctx.shadowBlur = 18; ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(num), 0, 3); ctx.restore();
}
// counter that ticks down from a to b during [t0, t0+.4]: returns the shown value and a 0..1 "drop" pulse
export function tick(a, b, t0, t) { if (t < t0) return [a, 0]; const k = clamp((t - t0) / .35); return [k < .5 ? a : b, Math.max(0, 1 - Math.abs(k - .5) * 4)]; }
// birth certificate; val = the "mentiras al nacer" value, cross = strike the printed 0
export function certificate(x, y, k, t, o = {}) {
  if (k <= 0) return; const w = 780, h = 980; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -.04); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 22; ctx.fillStyle = '#f6edd4'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
  ink(ctx, 9); ctx.strokeRect(-w / 2, -h / 2, w, h); ctx.lineWidth = 3; ctx.strokeStyle = '#b89a5a'; ctx.strokeRect(-w / 2 + 26, -h / 2 + 26, w - 52, h - 52);
  TK.text(ctx, 'CERTIFICADO', 0, -h / 2 + 100, 62, '#6a4a2a'); TK.text(ctx, 'DE NACIMIENTO', 0, -h / 2 + 168, 44, '#6a4a2a');
  ctx.fillStyle = '#b89a5a'; ctx.fillRect(-250, -h / 2 + 210, 500, 4);
  const rows = [['Nombre:', o.name ?? 'Rosa Elena'], ['Fecha:', o.date ?? '3 de mayo'], ['Peso:', '3,1 kg']];
  rows.forEach(([a, b], i) => { TK.text(ctx, a, -300, -170 + i * 100, 40, '#6a4a2a', { align: 'left' }); ctx.fillStyle = '#c8b890'; ctx.fillRect(-90, -140 + i * 100, 380, 3); X.hand(ctx, b, -80, -178 + i * 100, 54, 1, '#2a2a6a', 'left'); });
  TK.text(ctx, 'MENTIRAS AL NACER:', 0, 170, 46, '#a8261c');
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(-120, 220, 240, 170, 20); ctx.fill(); ink(ctx, 8); ctx.stroke();
  if (o.val != null) { const vk = backOut(o.valT ?? -9, (o.valT ?? -9) + .25, t); ctx.save(); ctx.translate(0, 310); ctx.scale(vk, vk); TK.text(ctx, String(o.val), 0, 0, 150, '#e0261c'); ctx.restore(); }
  if (o.q) TK.text(ctx, '?', 0, 310, 150, '#c8b890');
  if (o.seal !== false) { ctx.save(); ctx.translate(270, 380); ctx.rotate(.3); ctx.fillStyle = 'rgba(200,40,40,.25)'; ctx.beginPath(); ctx.arc(0, 0, 70, 0, 7); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(170,30,30,.7)'; ctx.stroke(); TK.text(ctx, 'OFICIAL', 0, 0, 26, 'rgba(170,30,30,.8)'); ctx.restore(); }
  ctx.restore();
}
// three little flames (lives) — n lit
export function lies3(x, y, s, n, t, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 3; i++) { const on = i < n; ctx.save(); ctx.translate((i - 1) * 170, 0); ctx.fillStyle = on ? '#ff5a7a' : '#4a4450'; ink(ctx, 8);
    const b = on ? 1 + .06 * Math.sin(t * 8 + i) : 1; ctx.scale(b, b);
    ctx.beginPath(); ctx.moveTo(0, 50); ctx.bezierCurveTo(-90, -10, -40, -80, 0, -38); ctx.bezierCurveTo(40, -80, 90, -10, 0, 50); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}

// ================= CAJERA =================
// bank hall: back wall z=-4, counter along x at z=-1.4 (teller behind it, customers in front), queue to +z
export function bank(o = {}) {
  const G = new THREE.Group();
  const floor = L.pbox(30, .2, 24, '#e8e2d6', 'tiles', { scale: .25 }); floor.position.set(0, -.1, 4); G.add(floor);
  const back = L.pbox(30, 7, .3, '#cfd8e0', 'plaster', { scale: .5 }); back.position.set(0, 3.5, -4.2); G.add(back);
  for (const sx of [-1, 1]) { const w = L.pbox(.3, 7, 24, '#c4ced8', 'plaster', { scale: .5 }); w.position.set(sx * 9, 3.5, 4); G.add(w); }
  for (let x = -7; x <= 7; x += 3.5) { const c = L.pmesh(new THREE.CylinderGeometry(.3, .34, 7, 20), L.paint('#f2eee6', 'stone', { scale: .5 })); c.position.set(x, 3.5, -3.7); G.add(c); }
  const logo = TK.board(1024, 200, 6, (g, w, h) => { g.fillStyle = '#16365e'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(110, 100, 60, 0, 7); g.fill(); TK.text(g, '$', 110, 102, 80, '#16365e'); TK.text(g, 'BANCO DEL PUEBLO', 580, 104, 92, '#ffffff'); });
  logo.position.set(0, 5.2, -4.0); G.add(logo);
  // counter + glass partition + monitors
  const counter = L.rbox(10, 1.15, 1.0, .06, '#7a4a2e', 'wood', { scale: .8 }); counter.position.set(0, .575, -1.4); G.add(counter);
  const ctop = L.rbox(10.2, .08, 1.2, .03, '#e8e4dc', 'stone'); ctop.position.set(0, 1.19, -1.4); G.add(ctop);
  const gm = new THREE.MeshBasicMaterial({ color: '#cfe8f8', transparent: true, opacity: .14, depthWrite: false, toneMapped: false });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.3), gm); glass.position.set(0, 1.9, -1.45); G.add(glass);
  for (let x = -5; x <= 5; x += 2.5) { const f = L.pbox(.06, 1.4, .06, '#c8ccd4', 'metal'); f.position.set(x, 1.9, -1.45); G.add(f); }
  const mon = new THREE.Group(); mon.position.set(.9, 1.23, -1.7); G.add(mon);
  const mb = L.rbox(.8, .5, .06, .02, '#22252c', 'metal'); mb.position.y = .45; mb.rotation.y = Math.PI + .5; mon.add(mb);
  const ms = L.pbox(.06, .3, .06, '#22252c', 'metal'); ms.position.y = .15; mon.add(ms);
  // queue posts + ropes from the counter toward +z
  for (const z of [1.2, 3.4, 5.6, 7.8]) for (const x of [-2.3, -.9]) { const p = L.pmesh(new THREE.CylinderGeometry(.05, .05, 1, 10), L.paint('#d8b040', 'metal', { metal: .7, rough: .3 })); p.position.set(x, .5, z); G.add(p);
    const b = L.pmesh(new THREE.CylinderGeometry(.18, .2, .05, 16), L.paint('#d8b040', 'metal', { metal: .7, rough: .3 })); b.position.set(x, .03, z); G.add(b); }
  for (const x of [-2.3, -.9]) for (const z of [2.3, 4.5, 6.7]) { const r = L.pmesh(new THREE.CylinderGeometry(.03, .03, 2.2, 6).rotateX(Math.PI / 2), L.paint('#a8262c', 'grain')); r.position.set(x, .85, z); G.add(r); }
  // wall clock (redrawable) + manager door
  const clk = TK.board(256, 256, 1.2, null); clk.position.set(-5.2, 4.3, -4.02); G.add(clk);
  const setClock = (min) => { const { g } = clk.userData; g.clearRect(0, 0, 256, 256); g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); ink(g, 12); g.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = 6; g.beginPath(); g.moveTo(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); g.lineTo(128 + Math.sin(a) * 106, 128 - Math.cos(a) * 106); g.stroke(); }
    const am = min / 60 * Math.PI * 2, ah = (10 + min / 60) / 12 * Math.PI * 2; g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ah) * 55, 128 - Math.cos(ah) * 55); g.stroke();
    g.lineWidth = 6; g.strokeStyle = '#e0261c'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(am) * 88, 128 - Math.cos(am) * 88); g.stroke(); clk.userData.t.needsUpdate = true; };
  setClock(5);
  const door = new THREE.Group(); door.position.set(5.6, 0, -4.02); G.add(door);
  const leaf = L.pbox(1.3, 2.6, .08, '#5a3a24', 'wood'); leaf.position.y = 1.3; door.add(leaf);
  const plate = TK.board(256, 64, .9, (g) => { g.fillStyle = '#d8b040'; g.fillRect(0, 0, 256, 64); TK.text(g, 'GERENTE', 128, 34, 40, INK); }); plate.position.set(0, 2.0, .06); door.add(plate);
  // entrance glass doors on the right wall
  const ent = new THREE.Group(); ent.position.set(8.85, 0, 7); ent.rotation.y = -Math.PI / 2; G.add(ent);
  const dfr = L.pbox(3, 3, .1, '#9aa0a8', 'metal'); dfr.position.y = 1.5; ent.add(dfr);
  const dgl = TK.board(256, 256, 2.6, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#bfe0ff'); gr.addColorStop(1, '#f4f8ff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#9aa0a8'; g.fillRect(124, 0, 8, 256); }, { glow: true }); dgl.position.set(0, 1.5, .07); ent.add(dgl);
  const light = new THREE.PointLight('#fff4e0', 5, 18, 1.2); light.position.set(0, 5.5, 1); G.add(light);
  return { G, setClock, mon, door, ent };
}
// teller monitor 2D (close-ups): mode 'cuenta' | 'caido' | 'alerta'
export function monitor2d(x, y, w, mode, t, o = {}) {
  const k = o.k ?? 1; if (k <= 0) return; const h = w * .62; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(o.rot ?? 0);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.fillStyle = '#22252c'; ctx.beginPath(); ctx.roundRect(-w / 2 - 22, -h / 2 - 22, w + 44, h + 44, 22); ctx.fill(); ctx.shadowColor = 'transparent'; ink(ctx, 8); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip();
  if (mode === 'cuenta') { ctx.fillStyle = '#eef3f8'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.fillStyle = '#16365e'; ctx.fillRect(-w / 2, -h / 2, w, 80); TK.text(ctx, 'CUENTA DE AHORROS', 0, -h / 2 + 42, 40, '#ffffff');
    TK.text(ctx, 'Titular: M. Torres (70 años)', -w / 2 + 40, -h / 2 + 140, 34, '#334', { align: 'left', weight: 700 });
    TK.text(ctx, 'Saldo:', -w / 2 + 40, -h / 2 + 220, 40, '#334', { align: 'left' }); TK.text(ctx, o.amount ?? '$ 86.400', w / 2 - 40, -h / 2 + 220, 54, '#1a8a4a', { align: 'right' });
    ctx.fillStyle = '#ffe2a0'; ctx.fillRect(-w / 2 + 30, -h / 2 + 270, w - 60, 70); TK.text(ctx, 'RETIRO SOLICITADO: TOTAL', 0, -h / 2 + 306, 36, '#a8261c'); }
  if (mode === 'caido') { ctx.fillStyle = '#1c4a9a'; ctx.fillRect(-w / 2, -h / 2, w, h); const bl = Math.floor(t * 3) % 2; TK.text(ctx, ':(', -w / 2 + 70, -h / 2 + 90, 90, '#ffffff', { align: 'left' });
    TK.text(ctx, 'SISTEMA CAÍDO', 0, 10, 70, '#ffffff'); TK.text(ctx, bl ? 'reintentando…' : 'reintentando', 0, 90, 34, '#bcd0f0', { weight: 700 }); }
  if (mode === 'alerta') { ctx.fillStyle = '#2a0e10'; ctx.fillRect(-w / 2, -h / 2, w, h); const p = .6 + .4 * Math.abs(Math.sin(t * 5)); ctx.fillStyle = `rgba(232,38,44,${p})`; ctx.fillRect(-w / 2, -h / 2, w, 90);
    TK.text(ctx, '¡POSIBLE ESTAFA!', 0, -h / 2 + 46, 50, '#ffffff');
    const lines = ['• Retiro TOTAL urgente', '• Llamada activa: «nieto»', '• Cliente: 70 años, nerviosa'];
    lines.forEach((l, i) => TK.text(ctx, l, -w / 2 + 40, -h / 2 + 140 + i * 56, 36, '#ffd0d0', { align: 'left', weight: 700 }));
    if (o.sent) { const sk = backOut(o.sent, o.sent + .25, t); ctx.save(); ctx.translate(0, h / 2 - 60); ctx.scale(sk, sk); ctx.fillStyle = '#1fa86a'; ctx.beginPath(); ctx.roundRect(-280, -36, 560, 72, 36); ctx.fill(); TK.text(ctx, 'POLICÍA AVISADA', 0, 2, 40, '#ffffff'); ctx.restore(); } }
  ctx.restore(); ctx.restore();
}
// phone call screen for TK.phone
export function callScreen(name, sub, t, o = {}) {
  return (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, o.top ?? '#2a3a5a'); gr.addColorStop(1, o.bot ?? '#101624'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f7f1ea'; g.beginPath(); g.arc(w / 2, h * .26, w * .17, 0, 7); g.fill(); ink(g, 6); g.stroke(); TK.text(g, o.avatar ?? '?', w / 2, h * .26, w * .17, '#6a7a9a');
    TK.text(g, name, w / 2, h * .44, w * .1, '#ffffff'); TK.text(g, sub, w / 2, h * .5, w * .058, '#bcd0f0', { weight: 700 });
    if (o.msg) { const lines = o.msg.split('\n'); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(w * .08, h * .58, w * .84, h * (.05 + .045 * lines.length), 22); g.fill(); lines.forEach((l, i) => TK.text(g, l, w / 2, h * (.615 + .045 * i), w * .052, '#222', { weight: 800 })); }
    g.fillStyle = '#e8262c'; g.beginPath(); g.arc(w / 2, h * .88, w * .1, 0, 7); g.fill(); g.save(); g.translate(w / 2, h * .88); g.rotate(2.3); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-w * .055, -w * .018, w * .11, w * .036, w * .018); g.fill(); g.restore(); };
}
// handcuffs (2D)
export function cuffs(x, y, s, k, t) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); ctx.rotate(-.2 + .05 * Math.sin(t * 5));
  ink(ctx, 14); ctx.strokeStyle = '#c8ccd4'; for (const dx of [-90, 90]) { ctx.beginPath(); ctx.arc(dx, 0, 62, 0, 7); ctx.stroke(); }
  ctx.lineWidth = 26; ctx.strokeStyle = INK; for (const dx of [-90, 90]) { ctx.globalCompositeOperation = 'destination-over'; ctx.beginPath(); ctx.arc(dx, 0, 62, 0, 7); ctx.stroke(); } ctx.globalCompositeOperation = 'source-over';
  ctx.lineWidth = 10; ctx.strokeStyle = '#9aa0a8'; ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(30, 0); ctx.stroke(); ctx.restore();
}
// held phone for Toon extra (in the right hand)
export const phoneHand = (scr = '#3ad1ff') => (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x, y - 16); g.rotate(-.15); g.fillStyle = '#1e1b24'; g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.roundRect(-16, -32, 32, 60, 7); g.fill(); g.stroke(); g.fillStyle = scr; g.fillRect(-11, -26, 22, 44); g.restore(); };
export const paperHand = (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x + 8, y - 30); g.rotate(-.1); g.fillStyle = '#f6edd4'; g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.rect(-30, -40, 60, 78); g.fill(); g.stroke(); g.fillStyle = '#b89a5a'; for (let i = 0; i < 4; i++) g.fillRect(-20, -26 + i * 16, 40, 4); g.restore(); };
