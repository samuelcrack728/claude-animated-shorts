// Shared helpers for the 2026-12-09 "¿Qué pasaría si…?" shorts (arepas, azteca, gravedad5): cartoon 3D, 60 fps.
// Ancient Rome props, Tenochtitlan props, 2D overlays (arepa, corn, parchment map, scroll, battery, notes, ruler).
import * as E from './engine.js';
import * as L from './look.js';
import * as TK from './toonkit.js';
import { INK } from './toon.js';
const { THREE, ctx, W, H, clamp, lerp, backOut, easeOut, ss } = E;

// ---------- 3D props ----------
export function arepa(r = .13) { // golden disc with toasted spots
  const tex = TK.canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#f2c45a'; g.fillRect(0, 0, w, h); E.srand(9); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(150,80,20,${E.rr(.25, .6)})`; g.beginPath(); g.arc(E.rr(0, w), E.rr(0, h), E.rr(3, 9), 0, 7); g.fill(); } });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * .38, 24), [new THREE.MeshStandardMaterial({ color: '#e8b048', roughness: .8 }), new THREE.MeshStandardMaterial({ map: tex.t, roughness: .8 }), new THREE.MeshStandardMaterial({ map: tex.t, roughness: .8 })]);
  m.castShadow = true; return m;
}
export function column(h = 4, r = .32, col = '#f4ecd8') {
  const g = new THREE.Group(); const sh = L.pmesh(new THREE.CylinderGeometry(r * .92, r, h, 16), L.paint(col, 'stone', { scale: .8 })); sh.position.y = h / 2; g.add(sh);
  const base = L.rbox(r * 2.6, .22, r * 2.6, .04, col, 'stone'); base.position.y = .11; g.add(base);
  const cap = L.rbox(r * 2.7, .26, r * 2.7, .05, E.shade(col, -.04), 'stone'); cap.position.y = h + .13; g.add(cap);
  return g;
}
export function temple(w = 10, h = 5, col = '#f4ecd8') {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) { const st = L.rbox(w + 1.6 - i * .5, .3, 5 - i * .4, .03, E.shade(col, -.05), 'stone'); st.position.set(0, .15 + i * .3, 0); g.add(st); }
  const n = 6; for (let i = 0; i < n; i++) { const c = column(h, .34, col); c.position.set(-w / 2 + .6 + i * (w - 1.2) / (n - 1), .9, 1.2); g.add(c); }
  const beam = L.rbox(w + .6, .7, 4.2, .05, col, 'stone'); beam.position.set(0, h + 1.3, .3); g.add(beam);
  const ped = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-w / 2 - .3, 0, 0), new THREE.Vector3(w / 2 + .3, 0, 0), new THREE.Vector3(0, 1.4, 0)]), L.paint(col, 'stone'));
  ped.geometry.computeVertexNormals(); ped.position.set(0, h + 1.65, 2.42); g.add(ped);
  const back = L.pbox(w - .4, h, .3, E.shade(col, -.08), 'plaster'); back.position.set(0, .9 + h / 2, -1.2); g.add(back);
  return g;
}
// Colosseum: two rings of arches (canvas texture on an open cylinder), ragged top on one side
export function colosseum(R = 14, h = 9) {
  const g = new THREE.Group();
  const tex = TK.canvasTex(2048, 512, (c, w, hh) => { c.fillStyle = '#e8c890'; c.fillRect(0, 0, w, hh); const rows = 3, cols = 40;
    for (let r = 0; r < rows; r++) { const y0 = r * hh / rows; c.fillStyle = '#c8a46a'; c.fillRect(0, y0, w, 14);
      for (let i = 0; i < cols; i++) { const x = (i + .5) * w / cols, aw = w / cols * .55, ah = hh / rows * .62; c.fillStyle = '#4a3020'; c.beginPath(); c.moveTo(x - aw / 2, y0 + hh / rows - 8); c.lineTo(x - aw / 2, y0 + hh / rows - ah); c.arc(x, y0 + hh / rows - ah, aw / 2, Math.PI, 0); c.lineTo(x + aw / 2, y0 + hh / rows - 8); c.fill();
        c.fillStyle = '#d8b67a'; c.fillRect(x + w / cols / 2 - 6, y0 + 16, 12, hh / rows - 20); } }
    E.srand(4); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(120,80,40,${E.rr(.05, .18)})`; c.fillRect(E.rr(0, w), E.rr(0, hh), E.rr(4, 30), E.rr(2, 8)); } });
  tex.t.wrapS = THREE.RepeatWrapping;
  const mat = new THREE.MeshStandardMaterial({ map: tex.t, roughness: .9, side: THREE.DoubleSide });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(R, R, h, 64, 1, true), mat); wall.position.y = h / 2; wall.scale.z = .8; wall.castShadow = true; wall.receiveShadow = true; g.add(wall);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(R * .72, R * .72, h * .7, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#c8a070', roughness: 1, side: THREE.DoubleSide })); inner.position.y = h * .35; inner.scale.z = .8; g.add(inner);
  const seats = new THREE.Mesh(new THREE.RingGeometry(R * .72, R, 64), new THREE.MeshStandardMaterial({ color: '#b89060', roughness: 1, side: THREE.DoubleSide })); seats.rotation.x = -Math.PI / 2; seats.position.y = h * .7; seats.scale.y = .8; g.add(seats);
  const arena = L.pmesh(new THREE.CircleGeometry(R * .72, 48), L.paint('#e8c890', 'sand', { scale: .5 }), false); arena.rotation.x = -Math.PI / 2; arena.position.y = .05; arena.scale.y = .8; g.add(arena);
  return g;
}
// wooden cart with a griddle, a pile of arepas and a striped umbrella
export function arepaCart() {
  const g = new THREE.Group();
  const box = L.rbox(1.6, .7, .8, .06, '#a8683a', 'wood', { scale: 1.2 }); box.position.y = .75; g.add(box);
  const top = L.rbox(1.7, .08, .9, .03, '#6a4024', 'wood'); top.position.y = 1.14; g.add(top);
  for (const sx of [-1, 1]) { const wh = L.pmesh(new THREE.TorusGeometry(.32, .07, 8, 18), L.paint('#5a3a1e', 'wood')); wh.position.set(sx * .55, .34, .45); g.add(wh);
    const hub = L.pmesh(new THREE.CylinderGeometry(.06, .06, .1, 8), L.paint('#3a2414', 'wood')); hub.rotation.x = Math.PI / 2; hub.position.set(sx * .55, .34, .45); g.add(hub); }
  const grill = L.rbox(.8, .05, .6, .02, '#2a2a30', 'metal', { metal: .6 }); grill.position.set(-.3, 1.21, 0); g.add(grill);
  const pile = new THREE.Group(); pile.position.set(.45, 1.18, 0); g.add(pile);
  for (let i = 0; i < 7; i++) { const a = arepa(.14); a.position.set(Math.sin(i * 2.1) * .05, .03 + i * .055, Math.cos(i * 1.3) * .05); pile.add(a); }
  for (let i = 0; i < 3; i++) { const a = arepa(.12); a.position.set(-.5 + i * .22, 1.25, Math.sin(i) * .1); g.add(a); }
  const pole = L.pmesh(new THREE.CylinderGeometry(.03, .03, 1.7, 8), L.paint('#d8d8d8', 'metal')); pole.position.set(.7, 1.9, -.3); g.add(pole);
  const utex = TK.canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffd23f' : '#e8453c'; c.fillRect(i * w / 8, 0, w / 8, h); } });
  const umb = new THREE.Mesh(new THREE.ConeGeometry(1.2, .5, 16, 1, true), new THREE.MeshStandardMaterial({ map: utex.t, side: THREE.DoubleSide, roughness: .8 })); umb.position.set(.7, 2.85, -.3); umb.castShadow = true; g.add(umb);
  const sign = TK.board(512, 160, 1.4, (c, w, h) => { c.fillStyle = '#fff6e0'; c.fillRect(0, 0, w, h); c.lineWidth = 12; c.strokeStyle = '#e8453c'; c.strokeRect(6, 6, w - 12, h - 12); TK.text(c, 'AREPAS', w / 2, h / 2 + 6, 92, '#e8453c'); });
  sign.position.set(0, .75, .42); g.add(sign);
  return g;
}
// cheap crowd: little painted capsule people (for aerial shots, where Toon cards would be too many)
export function miniCrowd(points, seed = 3) {
  const g = new THREE.Group(); E.srand(seed); const cols = ['#e8453c', '#3a7fd8', '#ffc23a', '#3fb39b', '#f4f0e6', '#ff8a2a', '#7a3ad8', '#c86a90'];
  const bodyG = new THREE.CapsuleGeometry(.16, .5, 4, 8), headG = new THREE.SphereGeometry(.13, 10, 8), headM = new THREE.MeshStandardMaterial({ color: '#f7f1ea', roughness: .7 });
  const mats = cols.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .8 }));
  for (const [x, z] of points) { const p = new THREE.Group(); p.position.set(x + E.rr(-.1, .1), 0, z + E.rr(-.1, .1)); const b = new THREE.Mesh(bodyG, mats[Math.floor(E.rnd() * mats.length)]); b.position.y = .45; b.castShadow = true; p.add(b); const hd = new THREE.Mesh(headG, headM); hd.position.y = .95; p.add(hd); p.userData.ph = E.rnd() * 6; g.add(p); }
  return g;
}
// stepped pyramid with twin shrines (Templo Mayor style)
export function pyramid(s = 1) {
  const g = new THREE.Group(); const cols = ['#e8dcc0', '#e0d2b2', '#d8c8a4', '#e8dcc0', '#e0d2b2'];
  for (let i = 0; i < 5; i++) { const w = (12 - i * 2) * s, h = 1.6 * s; const b = L.rbox(w, h, w * .9, .05, cols[i], 'stone', { scale: .6 }); b.position.y = h / 2 + i * h; g.add(b); }
  const stair = L.pbox(2.4 * s, 8.2 * s, 6 * s, '#c8b48a', 'stone'); stair.position.set(0, 3.6 * s, 4.2 * s); stair.rotation.x = -.62; g.add(stair);
  for (const [sx, col] of [[-1, '#3a7fd8'], [1, '#d8262c']]) { const sh = L.rbox(1.8 * s, 1.8 * s, 1.8 * s, .05, '#f4f0e6', 'plaster'); sh.position.set(sx * 1.1 * s, 8 * s + .9 * s, 0); g.add(sh);
    const rf = L.rbox(2 * s, .5 * s, 2 * s, .05, col, 'plaster'); rf.position.set(sx * 1.1 * s, 8 * s + 2 * s, 0); g.add(rf); }
  return g;
}
export function flatHouse(w = 3, d = 3, h = 2.2, col = '#f4ecdc') {
  const g = new THREE.Group(); const b = L.rbox(w, h, d, .06, col, 'plaster', { scale: .6 }); b.position.y = h / 2; g.add(b);
  const rim = L.rbox(w + .2, .2, d + .2, .04, E.shade(col, -.12), 'plaster'); rim.position.y = h; g.add(rim);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(.7, 1.3), new THREE.MeshBasicMaterial({ color: '#3a2414' })); door.position.set(0, .65, d / 2 + .01); g.add(door);
  return g;
}
export function canoe(col = '#8a5634') { const g = new THREE.Group(); const b = L.pmesh(new THREE.CapsuleGeometry(.35, 2.4, 4, 12), L.paint(col, 'wood')); b.rotation.z = Math.PI / 2; b.scale.set(1, 1, .7); b.position.y = .05; g.add(b); return g; }

// ---------- 2D overlays ----------
export function arepa2d(x, y, r, a = 1, rot = 0, glow = 0) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a;
  if (glow > 0) { const gr = ctx.createRadialGradient(0, 0, r * .5, 0, 0, r * 2.6); gr.addColorStop(0, `rgba(255,220,90,${.75 * glow})`); gr.addColorStop(1, 'rgba(255,220,90,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r * 2.6, 0, 7); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * .92, 0, 0, 7); ctx.fillStyle = '#f2c45a'; ctx.fill(); ctx.lineWidth = r * .12; ctx.strokeStyle = INK; ctx.stroke();
  E.srand(7); for (let i = 0; i < 12; i++) { const a2 = E.rr(0, 7), d = E.rr(0, r * .75); ctx.fillStyle = 'rgba(160,80,20,.55)'; ctx.beginPath(); ctx.arc(Math.cos(a2) * d, Math.sin(a2) * d, E.rr(.04, .1) * r, 0, 7); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(-r * .3, -r * .35, r * .3, r * .12, -.5, 0, 7); ctx.fillStyle = 'rgba(255,255,230,.6)'; ctx.fill(); ctx.restore();
}
export function corn2d(x, y, s, a = 1, rot = 0) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = a; ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 90); ctx.quadraticCurveTo(sx * 90, 40, sx * 50, -80); ctx.quadraticCurveTo(sx * 30, 10, 0, 90); ctx.fillStyle = '#5ab048'; ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, -10, 34, 92, 0, 0, 7); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f0b020'; for (let r = -5; r <= 5; r++) for (let c = -1; c <= 1; c++) { ctx.beginPath(); ctx.arc(c * 18, -10 + r * 15, 6, 0, 7); ctx.fill(); }
  ctx.restore();
}
// red "no" ring with a bar
export function noSign(x, y, r, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineWidth = r * .16; ctx.strokeStyle = '#e8263a'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-r * .7, -r * .7); ctx.lineTo(r * .7, r * .7); ctx.stroke(); ctx.restore(); }
// parchment world map: Europe (Rome) on the right, America on the left, ocean between; corn sits in America
export function oldMap(t, t0, o = {}) {
  if (t < t0) return; const k = backOut(t0, t0 + .3, t), y = o.y ?? 760, w = 960, h = 760;
  ctx.save(); ctx.translate(W / 2, y); ctx.scale(k, k); ctx.rotate(-.02);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; E.roundRect(-w / 2, -h / 2, w, h, 26); ctx.fillStyle = '#f0dcae'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 12; ctx.strokeStyle = '#7a5530'; ctx.stroke();
  ctx.save(); E.roundRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40, 16); ctx.clip(); ctx.fillStyle = '#7fc0d8'; ctx.fillRect(-w / 2, -h / 2, w, h);
  for (let i = 0; i < 14; i++) { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 4; ctx.beginPath(); const wy = -h / 2 + 60 + i * 50, wx = -60 + Math.sin(i) * 60 + Math.sin(t * 2 + i) * 8; ctx.arc(wx, wy, 18, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  const land = (pts, col) => { ctx.beginPath(); pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#5a4020'; ctx.stroke(); };
  land([[-470, -330], [-260, -340], [-230, -230], [-280, -120], [-230, -60], [-300, 0], [-240, 60], [-230, 160], [-290, 330], [-360, 330], [-380, 160], [-430, 60], [-470, -60]], '#9ac870'); // America
  land([[200, -330], [470, -330], [470, -60], [390, -20], [380, 60], [300, 20], [250, 80], [210, -20], [160, -60], [180, -200]], '#c8d890'); // Europe
  land([[220, 110], [470, 110], [470, 330], [240, 330], [200, 220]], '#e0c080'); // Africa
  ctx.restore();
  ctx.lineWidth = 12; ctx.strokeStyle = '#7a5530'; E.roundRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40, 16); ctx.stroke();
  TK.text(ctx, 'AMÉRICA', -345, -270, 40, '#2a4a1a'); TK.text(ctx, 'ROMA', 330, -190, 44, '#7a1a10');
  ctx.beginPath(); ctx.arc(300, -110, 14, 0, 7); ctx.fillStyle = '#e8263a'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  corn2d(-350, 60, .9 * backOut(t0 + .35, t0 + .6, t), 1, Math.sin(t * 2) * .05);
  if (o.arrow != null && o.arrow > 0) { const q = clamp(o.arrow); ctx.save(); ctx.setLineDash([26, 20]); ctx.lineDashOffset = -t * 60; ctx.lineWidth = 12; ctx.strokeStyle = '#e8263a'; ctx.lineCap = 'round';
    ctx.beginPath(); const P = (u) => [lerp(-250, 260, u), -60 - Math.sin(u * Math.PI) * 220]; for (let i = 0; i <= 40 * q; i++) { const [px, py] = P(i / 40); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
// imperial order: a scroll unrolls (k 0..1) with a red wax seal
export function scroll(x, y, k, lines, o = {}) {
  if (k <= 0) return; const w = 760, h = lerp(40, o.h ?? 620, easeOut(0, 1, k));
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -.03);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.fillStyle = '#f2e2b8'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip();
  lines.forEach(([s, size, col], i) => TK.text(ctx, s, 0, -(o.h ?? 620) / 2 + 110 + i * (size * 1.35), size, col ?? '#4a2a10'));
  if (o.seal) { ctx.beginPath(); ctx.arc(0, (o.h ?? 620) / 2 - 110, 62, 0, 7); ctx.fillStyle = '#b8202a'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#6a1018'; ctx.stroke(); TK.text(ctx, 'SPQR', 0, (o.h ?? 620) / 2 - 108, 34, '#ffd8c0'); }
  ctx.restore();
  for (const sy of [-1, 1]) { ctx.save(); ctx.translate(0, sy * h / 2); E.roundRect(-w / 2 - 30, -26, w + 60, 52, 26); ctx.fillStyle = '#c8a46a'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#6a4a24'; ctx.stroke();
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * (w / 2 + 34), 0, 24, 0, 7); ctx.fillStyle = '#8a5a2a'; ctx.fill(); ctx.stroke(); } ctx.restore(); }
  ctx.restore();
}
// battery icon: k 0..1 charge
export function battery(x, y, w, k, o = {}) {
  const h = w * .48; ctx.save(); ctx.translate(x, y); if (o.scale) ctx.scale(o.scale, o.scale);
  E.roundRect(-w / 2, -h / 2, w, h, h * .2); ctx.fillStyle = o.bg ?? '#1a1a22'; ctx.fill(); ctx.lineWidth = w * .05; ctx.strokeStyle = o.frame ?? '#ffffff'; ctx.stroke();
  E.roundRect(w / 2 + w * .02, -h * .22, w * .07, h * .44, w * .02); ctx.fillStyle = o.frame ?? '#ffffff'; ctx.fill();
  const col = k > .5 ? '#3fdc6a' : k > .2 ? '#ffc23a' : '#ff2a2a'; const m = w * .07; const fw = Math.max(w * .035, (w - 2 * m) * k);
  E.roundRect(-w / 2 + m, -h / 2 + m, fw, h - 2 * m, h * .1); ctx.fillStyle = col; ctx.fill();
  if (o.label) TK.text(ctx, o.label, 0, h * .9, w * .3, col, { stroke: w * .04 });
  ctx.restore();
}
export function notes(x, y, t, t0, a = 1, n = 7) {
  if (t < t0 || a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < n; i++) { const ph = ((t - t0) * .55 + i / n) % 1, px = x + Math.sin(ph * 6 + i * 2) * 120 + (i - n / 2) * 40, py = y - ph * 520, s = 1 - ph * .3;
    ctx.save(); ctx.translate(px, py); ctx.scale(s, s); ctx.rotate(Math.sin(t * 4 + i) * .2); ctx.globalAlpha = a * (1 - ph) * clamp(ph * 6);
    ctx.fillStyle = ['#ffd23f', '#ff5a8a', '#5ad0ff', '#7aff8a'][i % 4]; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(0, 0, 22, 16, -.4, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillRect(16, -70, 9, 70); ctx.strokeRect(16, -70, 9, 70);
    if (i % 2) { ctx.beginPath(); ctx.moveTo(25, -70); ctx.quadraticCurveTo(60, -50, 44, -20); ctx.lineWidth = 9; ctx.strokeStyle = ctx.fillStyle; ctx.stroke(); }
    ctx.restore(); }
  ctx.restore();
}
// ruler standing next to the feet: k = fill 0..1 of 40 cm
export function ruler(x, yBot, hPx, k, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, yBot); const w = 110;
  ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 20; E.roundRect(-w / 2, -hPx, w, hPx, 10); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  for (let i = 0; i <= 40; i++) { const y = -i / 40 * hPx; ctx.lineWidth = i % 10 ? 3 : 6; ctx.beginPath(); ctx.moveTo(-w / 2, y); ctx.lineTo(-w / 2 + (i % 10 ? 22 : i % 5 ? 30 : 44), y); ctx.stroke(); if (i % 10 === 0 && i) TK.text(ctx, String(i), 12, y, 30, INK); }
  const yk = -k * hPx; ctx.fillStyle = 'rgba(232,38,58,.35)'; ctx.fillRect(-w / 2 + 4, yk, w - 8, -yk);
  ctx.lineWidth = 9; ctx.strokeStyle = '#e8263a'; ctx.beginPath(); ctx.moveTo(-w / 2 - 30, yk); ctx.lineTo(w / 2 + 10, yk); ctx.stroke();
  TK.text(ctx, `${Math.round(k * 40)} cm`, -w / 2 - 150, yk, 80, '#ffd23f', { stroke: 16 });
  ctx.restore();
}
// big countdown digit card ("SEGUNDO 3")
export function secCard(n, t0, t, o = {}) {
  if (t < t0) return; const k = backOut(t0, t0 + .22, t); ctx.save(); ctx.translate(W / 2, o.y ?? 330); ctx.scale(k, k); ctx.rotate(o.rot ?? -.04);
  const w = 640, h = 170; ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; E.roundRect(-w / 2, -h / 2, w, h, 40); ctx.fillStyle = o.bg ?? '#e8263a'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
  TK.text(ctx, 'SEGUNDO', -90, 6, 76, '#ffffff'); ctx.beginPath(); ctx.arc(225, 0, 64, 0, 7); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 9; ctx.stroke(); TK.text(ctx, String(n), 225, 6, 100, INK);
  ctx.restore();
}
// comment call-to-action with a bouncing arrow pointing down
export function commentCTA(s, t0, t, y = 1560) {
  if (t < t0) return; const k = backOut(t0, t0 + .25, t); ctx.save(); ctx.translate(W / 2, y); ctx.scale(k, k);
  ctx.font = '900 70px CapFont, Inter'; const w = ctx.measureText(s).width + 120; E.roundRect(-w / 2, -60, w, 120, 60); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); TK.text(ctx, s, 0, 4, 70, INK);
  const by = 120 + Math.abs(Math.sin(t * 6)) * 30; ctx.beginPath(); ctx.moveTo(-40, by); ctx.lineTo(40, by); ctx.lineTo(40, by + 50); ctx.lineTo(80, by + 50); ctx.lineTo(0, by + 120); ctx.lineTo(-80, by + 50); ctx.lineTo(-40, by + 50); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
  ctx.restore();
}
