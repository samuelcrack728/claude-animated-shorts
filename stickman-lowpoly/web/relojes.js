// EL PUEBLO SIN RELOJES — historia inventada. Nuestro estilo (estudio Ricks, 2026-12): cámara siempre en movimiento,
// fundidos de 8 f, cortes secos solo en golpes, caras que cambian en la palabra clave, bocas que hablan, pegatinas de emoción.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
// version 3 (2026-12-03): cinematic grade, faster edit, Álvaro voice
L.cine({ sat: 1.22, contrast: .35, split: 1, grain: .07, ca: 2.2 });
const { T, CUT, SEG, END, WD } = await K.timing('relojes');
const DEG = Math.PI / 180;
const FX = v3(0, 0, -4); // fountain centre

// ---------- props ----------
const leafM = ['#3f8f3c', '#4fa046', '#2f7a3a', '#5cae4a'].map(c => L.paint(c, 'grain', { scale: 1.2 }));
function lushTree(s = 1, seed = 1) {
  const g = new THREE.Group(); E.srand(seed * 7 + 3);
  const tr = L.pmesh(new THREE.CylinderGeometry(.12 * s, .2 * s, 2.2 * s, 10), L.paint('#6b4a30', 'wood', { scale: 3 })); tr.position.y = 1.1 * s; g.add(tr);
  for (let i = 0; i < 5; i++) { const b = L.pmesh(new THREE.IcosahedronGeometry(E.rr(.7, 1.05) * s, 3), leafM[i % 4]); b.position.set(E.rr(-.7, .7) * s, E.rr(2.1, 3.0) * s, E.rr(-.6, .6) * s); g.add(b); }
  return g;
}
function house(w, h, d, wall, roof, ry) {
  const g = new THREE.Group();
  const b = L.rbox(w, h, d, .12, wall, 'plaster', { scale: .6 }); b.position.y = h / 2; g.add(b);
  const rf = L.pmesh(new THREE.CylinderGeometry(d * .66, d * .66, w + .5, 3, 1), L.paint(roof, 'plaster', { scale: .8, rough: .6 }));
  rf.rotation.z = Math.PI / 2; rf.rotation.x = Math.PI / 2; rf.scale.set(1, 1, .6); rf.position.y = h + d * .2; g.add(rf);
  const door = L.pbox(.8, 1.5, .06, '#7a4c2e', 'wood'); door.position.set(-w * .22, .75, d / 2 + .02); g.add(door);
  for (const x of [w * .22]) for (const y of h > 3 ? [1.4, 2.9] : [1.4]) { const wn = L.pbox(.7, .7, .06, '#ffe7a3', 'grain', { emissive: 0x6a5420 }); wn.position.set(x, y, d / 2 + .02); g.add(wn); const sh = L.pbox(.95, .12, .1, '#5a3a24', 'wood'); sh.position.set(x, y - .42, d / 2 + .05); g.add(sh); }
  g.rotation.y = ry; return g;
}
function canvasCard(cw, ch, wm, draw) {
  const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d'); draw(g, cw, ch);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = L.pmesh(new THREE.PlaneGeometry(wm, wm * ch / cw), new THREE.MeshStandardMaterial({ map: t, roughness: .8, transparent: true }));
  m.userData = { c, g, t }; return m;
}

// ---------- PLAZA set ----------
const P = new THREE.Group();
P.add(L.terrain(400, 120, '#6fae4e', 1.8, 'grass', { flatR: 24, freq: .03, scale: .5, rough: .6 }));
const pave = L.pmesh(new THREE.CylinderGeometry(11, 11, .12, 64), L.paint('#dcc9a2', 'stone', { scale: .9, rough: .8 }), false); pave.position.y = .02; P.add(pave);
const road = L.pmesh(new THREE.PlaneGeometry(40, 3), L.paint('#b9986a', 'gravel', { scale: .9 }), false); road.rotation.x = -Math.PI / 2; road.position.set(30, .04, 1.2); P.add(road);
// fountain
const fount = new THREE.Group(); fount.position.copy(FX); P.add(fount);
const stoneM = L.paint('#d6cdbd', 'stone', { scale: 1.6 });
const fbase = L.pmesh(new THREE.CylinderGeometry(1.75, 1.85, .65, 40), stoneM); fbase.position.y = .33; fount.add(fbase);
const fwater = L.pmesh(new THREE.CylinderGeometry(1.55, 1.55, .1, 40), L.paint('#4fb0e8', 'grain', { rough: .15, scale: .3, emissive: 0x0a2a55 })); fwater.position.y = .6; fount.add(fwater);
const fcol = L.pmesh(new THREE.CylinderGeometry(.22, .3, 1.5, 16), stoneM); fcol.position.y = 1.2; fount.add(fcol);
const fbowl = L.pmesh(new THREE.CylinderGeometry(.75, .35, .3, 32), stoneM); fbowl.position.y = 1.95; fount.add(fbowl);
const fball = L.pmesh(new THREE.SphereGeometry(.22, 20, 14), stoneM); fball.position.y = 2.3; fount.add(fball);
// bakery
const bak = new THREE.Group(); bak.position.set(-5.2, 0, -8.2); bak.rotation.y = .42; P.add(bak);
bak.add(house(4.4, 3.4, 3.4, '#f6d9a8', '#c9543a', 0));
const awn = canvasCard(512, 200, 4, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e2483d'; g.fillRect(i * w / 8, 0, w / 8, h * .8); g.beginPath(); g.arc(i * w / 8 + w / 16, h * .8, w / 16, 0, Math.PI); g.fill(); } });
awn.position.set(0, 2.35, 2.05); awn.rotation.x = -.55; bak.add(awn);
const bsign = canvasCard(1024, 240, 3.2, (g, w, h) => { g.fillStyle = '#7b5433'; g.beginPath(); g.roundRect(0, 0, w, h, 40); g.fill(); g.fillStyle = '#a3754a'; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 30); g.fill(); g.fillStyle = '#fff6e2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 140px CapFont, Inter'; g.fillText('PANADERÍA', w / 2, h / 2 + 6); });
bsign.position.set(0, 3.05, 1.76); bak.add(bsign);
// bread table + loaves (each loaf owns its material so it can turn to stone)
const table = new THREE.Group(); table.position.set(-3.2, 0, -5.6); table.rotation.y = .42; P.add(table);
const ttop = L.rbox(2.2, .1, .9, .04, '#9a6a3a', 'wood'); ttop.position.y = .92; table.add(ttop);
for (const [x, z] of [[-1, -.35], [1, -.35], [-1, .35], [1, .35]]) { const l = L.pbox(.08, .9, .08, '#6b4a30', 'wood'); l.position.set(x, .45, z); table.add(l); }
const loaves = [];
for (let i = 0; i < 6; i++) { const m = L.paint('#d99a4e', 'grain', { scale: 2.5, rough: .7, id: i }); const lf = L.pmesh(new THREE.CapsuleGeometry(.11, .24, 6, 14), m); lf.rotation.z = Math.PI / 2; lf.rotation.y = (i % 3 - 1) * .3; lf.position.set(-.8 + (i % 3) * .55 + (i > 2 ? .25 : 0), 1.07, i > 2 ? .15 : -.18); table.add(lf); loaves.push(lf); }
const BREAD = new THREE.Color('#d99a4e'), STONE = new THREE.Color('#8d8a86');
function setStone(k, drop = 0) { loaves.forEach((l, i) => { l.material.color.copy(BREAD).lerp(STONE, clamp(k * 1.3 - i * .06)); }); loaves[1].position.y = 1.07 - drop * 1.0; loaves[1].rotation.x = drop * 1.2; }
// clock tower (its clock hole boarded up)
const tower = new THREE.Group(); tower.position.set(4.6, 0, -12); tower.rotation.y = -.3; P.add(tower);
const tw = L.rbox(2.6, 9, 2.6, .1, '#ece2cf', 'plaster', { scale: .6 }); tw.position.y = 4.5; tower.add(tw);
const troof = L.pmesh(new THREE.ConeGeometry(2.1, 3, 4), L.paint('#3a6fc4', 'plaster', { scale: .8, rough: .6 })); troof.rotation.y = Math.PI / 4; troof.position.y = 10.5; tower.add(troof);
const hole = new THREE.Mesh(new THREE.CircleGeometry(.85, 40), new THREE.MeshStandardMaterial({ color: '#2a2024', roughness: 1 })); hole.position.set(0, 7.2, 1.32); tower.add(hole);
const ring = L.pmesh(new THREE.TorusGeometry(.9, .08, 10, 40), L.paint('#c8b48a', 'stone')); ring.position.set(0, 7.2, 1.33); tower.add(ring);
for (const [r, y] of [[.5, .25], [-.45, -.1], [.15, -.42]]) { const pl = L.pbox(2.1, .26, .08, '#9a6a3a', 'wood'); pl.rotation.z = r; pl.position.set(0, 7.2 + y, 1.4); tower.add(pl); }
const bellWin = L.pbox(1, 1.2, .05, '#2a2024', 'grain'); bellWin.position.set(0, 5.4, 1.32); tower.add(bellWin);
// houses, trees, mountains
for (const [x, z, w, h, wall, roof, r] of [[-10, -3, 3.6, 3.2, '#cfe3d9', '#3a8c7a', 1.2], [-11, -11, 3.8, 4.4, '#f0c8d8', '#d0702e', .8], [-1.5, -15, 3.6, 3.4, '#f6d27a', '#5a5fb8', .05], [10, -6, 3.6, 3.6, '#e9b9a2', '#c9443a', -1.1], [11, 3, 3.2, 3, '#e6eef6', '#2f6fc4', -1.4], [-10.5, 5, 3.2, 3, '#f3e3c0', '#2f6fc4', 1.6], [9.5, -15, 3.4, 4, '#d8c8f0', '#c9443a', -.6]]) { const hs = house(w, h, 3.2, wall, roof, r); hs.position.set(x, 0, z); P.add(hs); }
for (const [x, z, s] of [[-7.5, -1, 1.1], [7.5, -2, 1.2], [-13, -7, 1.4], [13, -10, 1.3], [-6, -16, 1.5], [7, -18, 1.4], [-14, 9, 1.4], [14, 8, 1.3], [0, -22, 1.7], [-4, -24, 1.5]]) { const tr = lushTree(s, x * 3 + z); tr.position.set(x, 0, z); P.add(tr); }
for (let i = 0; i < 11; i++) { E.srand(i * 11 + 2); const a = (i / 11) * Math.PI * 1.3 + Math.PI * .85, R = E.rr(70, 120); const hm = L.rockMass(E.rr(24, 40), ['#4f9a45', '#5aa84c', '#3f8a40'][i % 3], 'grass', { sy: .8, seed: i * 2.3, scale: .08, rough: .5 }); hm.position.set(Math.cos(a) * R, -7, Math.sin(a) * R - 20); P.add(hm); }
// flower planters (each flower: pivot at the base so it can droop)
const flowers = [], FCOL = ['#ff5a7a', '#ffc23a', '#ff8a3a', '#c86aff', '#ff6ab0', '#ffffff'];
for (const px of [-2.6, 2.6]) {
  const pl = L.rbox(1.6, .55, .7, .06, '#9a6a3a', 'wood'); pl.position.set(px, .28, -1.9); P.add(pl);
  const soil = L.pbox(1.45, .05, .55, '#4a3324', 'gravel'); soil.position.set(px, .56, -1.9); P.add(soil);
  for (let i = 0; i < 6; i++) {
    const piv = new THREE.Group(); piv.position.set(px - .6 + i * .24, .56, -1.9 + (i % 2 ? .12 : -.12)); P.add(piv);
    const sm = L.paint('#3f9a3c', 'grain', { id: 'st' + px + i }); const st = L.pmesh(new THREE.CylinderGeometry(.025, .03, .6, 8), sm); st.position.y = .3; piv.add(st);
    const hm = L.paint(FCOL[(i + (px > 0 ? 3 : 0)) % 6], 'grain', { id: 'fl' + px + i, rough: .7 }); const head = new THREE.Group(); head.position.y = .62; piv.add(head);
    for (let k = 0; k < 5; k++) { const pt = L.pmesh(new THREE.SphereGeometry(.07, 10, 8), hm); pt.scale.set(1, .5, 1); const a = k / 5 * Math.PI * 2; pt.position.set(Math.cos(a) * .07, 0, Math.sin(a) * .07); head.add(pt); }
    const ctr = L.pmesh(new THREE.SphereGeometry(.045, 10, 8), L.paint('#ffd84a', 'grain')); ctr.position.y = .02; head.add(ctr);
    flowers.push({ piv, head, sm, hm, c0: new THREE.Color(FCOL[(i + (px > 0 ? 3 : 0)) % 6]), dir: i % 2 ? 1 : -1 });
  }
}
const DEAD = new THREE.Color('#7a5a3a'), STEM = new THREE.Color('#3f9a3c'), STEMD = new THREE.Color('#8a7a4a');
function setWilt(k) { flowers.forEach((f, i) => { const q = clamp(k * 1.25 - (i % 6) * .05); f.piv.rotation.z = f.dir * q * 1.3; f.piv.rotation.x = q * .3; f.head.scale.setScalar(1 - q * .35); f.hm.color.copy(f.c0).lerp(DEAD, q); f.sm.color.copy(STEM).lerp(STEMD, q); }); }
// welcome sign
const sign = new THREE.Group(); sign.position.set(7.2, 0, 2.6); sign.rotation.y = -.5; P.add(sign);
for (const x of [-1.05, 1.05]) { const p = L.pmesh(new THREE.CylinderGeometry(.07, .08, 2.4, 8), L.paint('#6b4a30', 'wood', { scale: 3 })); p.position.set(x, 1.2, 0); sign.add(p); }
const board = canvasCard(1024, 380, 2.5, (g, w, h) => { g.fillStyle = '#7b5433'; g.beginPath(); g.roundRect(0, 0, w, h, 40); g.fill(); g.fillStyle = '#a3754a'; g.beginPath(); g.roundRect(18, 18, w - 36, h - 36, 30); g.fill(); g.fillStyle = '#fff6e2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 128px CapFont, Inter'; g.fillText('VILLAQUIETA', w / 2, h * .42); g.font = '800 56px CapFont, Inter'; g.fillStyle = '#ffe08a'; g.fillText('prohibido saber la hora', w / 2, h * .76); });
board.position.set(0, 1.9, .06); sign.add(board);
// the pocket watch lying on the fountain rim (face redrawn every frame)
const pw = new THREE.Group(); P.add(pw); pw.position.set(.35, .74, FX.z + 1.66); pw.rotation.x = -.5;
const pwCase = L.pmesh(new THREE.CylinderGeometry(.17, .17, .05, 32), L.paint('#f2c230', 'metal', { rough: .3, metal: .4 })); pwCase.rotation.x = Math.PI / 2; pw.add(pwCase);
const pwBow = L.pmesh(new THREE.TorusGeometry(.05, .014, 8, 20), L.paint('#f2c230', 'metal', { rough: .3, metal: .4 })); pwBow.position.y = .22; pw.add(pwBow);
const pwc = document.createElement('canvas'); pwc.width = pwc.height = 512; const pwg = pwc.getContext('2d'); const pwt = new THREE.CanvasTexture(pwc); pwt.colorSpace = THREE.SRGBColorSpace;
const pwFace = new THREE.Mesh(new THREE.CircleGeometry(.145, 40), new THREE.MeshStandardMaterial({ map: pwt, roughness: .5 })); pwFace.position.z = .027; pw.add(pwFace);

// ---------- cast ----------
const martin = new Toon({ shirt: '#2f9fe0', pants: '#c9a56a', hair: { color: '#4a2e1c', style: 'side' }, hat: 'cap', hatColor: '#e8453c', pattern: 'stripes', patternColor: '#6cc0f0', seed: 6 });
const pana = new Toon({ shirt: '#f08a5a', pants: '#4a3b30', hair: { color: '#5a3a24', style: 'bun' }, hat: 'chef', hatColor: '#ffffff', collar: '#ffffff', seed: 7, build: 'stout' });
const alc = new Toon({ shirt: '#5a3f8f', pants: '#2a2430', hair: { color: '#221a1e', style: 'spiky' }, beard: '#221a1e', tie: '#d03a3a', collar: '#ffffff', seed: 4, build: 'stout' });
const kid = new Toon({ shirt: '#3fb3a0', pants: '#4a3b30', hair: { color: '#2a2024', style: 'bowl' }, seed: 2, build: 'kid' });
const old = new Toon({ shirt: '#c9a23a', pants: '#3a3138', hair: { color: '#5a4a40', style: 'side' }, hat: 'flatcap', hatColor: '#4a4a52', seed: 9 });
const lady = new Toon({ shirt: '#d8435c', pants: '#3a3340', hair: { color: '#1e1a1c', style: 'bun' }, pattern: 'vstripes', patternColor: '#f08a9a', seed: 3 });
const cast = [martin, pana, alc, kid, old, lady]; cast.forEach(c => P.add(c.group));
const only = (...vis) => cast.forEach(c => c.group.visible = vis.includes(c));
const BLACK = new THREE.Color('#221a1e'), WHITE = new THREE.Color('#f2f2f2'), BROWN = new THREE.Color('#5a3a24'), GREY = new THREE.Color('#b8b4b0');
const hexOf = (c) => '#' + c.getHexString();
function alcHair(k) { const c = hexOf(BLACK.clone().lerp(WHITE, k)); alc.o.hair.color = c; alc.o.beard = c; }
function panaAge(k) { pana.o.hair.color = hexOf(BROWN.clone().lerp(GREY, k)); }
function martinChef(on) { martin.o.hat = on ? 'chef' : 'cap'; martin.o.hatColor = on ? '#ffffff' : '#e8453c'; martin.o.collar = on ? '#ffffff' : null; }
// wrinkles drawn on the baker's head (card space)
const wrinkles = (k) => (g, b) => {
  if (k <= 0) return; const [x, y] = b.head; g.save(); g.strokeStyle = `rgba(28,21,25,${.85 * k})`; g.lineCap = 'round'; g.lineWidth = 5;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x + 14, y - 22 + i * 15, 48 - i * 8, Math.PI * 1.25, Math.PI * 1.75); g.stroke(); }
  for (const s of [-1, 1]) { const ex = x + 21 + s * 46; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(ex, y + 64); g.lineTo(ex + s * 18, y + 64 + i * 10); g.stroke(); } }
  for (const s of [-1, 1]) { g.beginPath(); g.arc(x + 23 + s * 40, y + 128, 22, s > 0 ? Math.PI * .9 : Math.PI * 1.6, s > 0 ? Math.PI * 1.4 : Math.PI * 2.1); g.stroke(); }
  g.restore();
};
// golden watch in Martín's hand (card space, at the left-arm hand)
const handWatch = (t, a = 1, swing = 0) => (g, b) => {
  if (a <= 0) return; const [hx, hy] = b.arms[1][2]; g.save(); g.globalAlpha = a; g.translate(hx, hy); g.rotate(swing);
  g.strokeStyle = '#d9a520'; g.lineWidth = 5; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 46); g.stroke(); g.setLineDash([]);
  g.translate(0, 78); g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fillStyle = '#f2c230'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(0, 0, 25, 0, 7); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 3; g.stroke();
  g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(t * 6) * 20, -Math.cos(t * 6) * 20); g.moveTo(0, 0); g.lineTo(10, -8); g.stroke();
  g.restore();
};

// ---------- 2D overlays ----------
function watch2D(x, y, r, t, o = {}) {
  if ((o.alpha ?? 1) <= 0) return; ctx.save(); ctx.globalAlpha = o.alpha ?? 1; ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(o.scale ?? 1, o.scale ?? 1);
  if (o.chain !== false) { ctx.strokeStyle = '#e0ae2a'; ctx.lineWidth = r * .06; ctx.setLineDash([r * .1, r * .07]); ctx.beginPath(); ctx.moveTo(0, -r * 1.25); ctx.lineTo(0, -r * 3); ctx.stroke(); ctx.setLineDash([]); }
  ctx.lineWidth = r * .07; ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.arc(0, -r * 1.2, r * .16, 0, 7); ctx.lineWidth = r * .07; ctx.strokeStyle = '#f2c230'; ctx.stroke();
  E.roundRect(-r * .14, -r * 1.12, r * .28, r * .18, r * .04); ctx.fillStyle = '#f2c230'; ctx.fill(); ctx.lineWidth = r * .04; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#f2c230'; ctx.fill(); ctx.lineWidth = r * .08; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * .88, 0, 7); ctx.fillStyle = '#ffe27a'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r * .78, 0, 7); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = r * .03; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = INK; for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, big = i % 5 === 0; ctx.save(); ctx.rotate(a); ctx.fillRect(-r * (big ? .02 : .008), -r * .74, r * (big ? .04 : .016), r * (big ? .1 : .05)); ctx.restore(); }
  ctx.font = `900 ${r * .2}px CapFont, Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const [n, a] of [['12', 0], ['3', .5], ['6', 1], ['9', 1.5]]) ctx.fillText(n, Math.sin(a * Math.PI) * r * .54, -Math.cos(a * Math.PI) * r * .54);
  const ma = o.min ?? t * 2.2, ha = o.hour ?? t * .2;
  ctx.lineCap = 'round'; ctx.strokeStyle = INK;
  ctx.lineWidth = r * .06; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ha) * r * .38, -Math.cos(ha) * r * .38); ctx.stroke();
  ctx.lineWidth = r * .04; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ma) * r * .6, -Math.cos(ma) * r * .6); ctx.stroke();
  const sa = o.sec ?? Math.floor(t * 2) * Math.PI / 30; ctx.strokeStyle = '#e2483d'; ctx.lineWidth = r * .018; ctx.beginPath(); ctx.moveTo(-Math.sin(sa) * r * .12, Math.cos(sa) * r * .12); ctx.lineTo(Math.sin(sa) * r * .66, -Math.cos(sa) * r * .66); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * .05, 0, 7); ctx.fillStyle = INK; ctx.fill();
  if (o.crack) { ctx.strokeStyle = INK; ctx.lineWidth = r * .02; E.srand(5); for (let i = 0; i < 7; i++) { let px = E.rr(-.1, .1) * r, py = E.rr(-.1, .1) * r; const a = i / 7 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(px, py); for (let k = 1; k < 5; k++) { px += Math.cos(a + E.rr(-.4, .4)) * r * .19 * o.crack; py += Math.sin(a + E.rr(-.4, .4)) * r * .19 * o.crack; ctx.lineTo(px, py); } ctx.stroke(); } }
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(-r * .3, -r * .35, r * .3, r * .14, -.6, 0, 7); ctx.fill();
  ctx.restore();
}
function noSign(x, y, r, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.strokeStyle = '#e8263a'; ctx.lineWidth = r * .16; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-r * .7, -r * .7); ctx.lineTo(r * .7, r * .7); ctx.stroke(); ctx.restore(); }
function bellIcon(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-60, 40); ctx.quadraticCurveTo(-55, -55, 0, -60); ctx.quadraticCurveTo(55, -55, 60, 40); ctx.lineTo(72, 55); ctx.lineTo(-72, 55); ctx.closePath(); ctx.fillStyle = '#f2c230'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 66, 14, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -66, 10, 0, 7); ctx.stroke(); ctx.restore(); }
function calIcon(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); E.roundRect(-62, -60, 124, 124, 14); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#e2483d'; ctx.fillRect(-58, -56, 116, 32); ctx.fillStyle = INK; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) ctx.fillRect(-46 + j * 26, -8 + i * 22, 14, 12); for (const xx of [-30, 30]) ctx.fillRect(xx - 5, -74, 10, 26); ctx.restore(); }
function iconRow(t, ts) { // relojes · campanas · calendarios, each crossed out on its word
  const xs = [W / 2 - 300, W / 2, W / 2 + 300], y = 420;
  ts.forEach((t0, i) => { if (t < t0 - .05) return; const k = backOut(t0 - .05, t0 + .22, t), n = backOut(t0 + .12, t0 + .35, t);
    ctx.save(); ctx.translate(xs[i], y); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 120, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(xs[i], y); ctx.scale(k, k);
    if (i === 0) watch2D(0, 8, 62, t, { chain: false }); else if (i === 1) bellIcon(0, 0, .8); else calIcon(0, 4, .78);
    ctx.restore(); noSign(xs[i], y, 108, n); });
}
function bubble(x, y, text, k, o = {}) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(o.rot || 0);
  const fs = o.size || 66; ctx.font = `900 ${fs}px CapFont, Inter`; const w = ctx.measureText(text).width + fs * 1.3, h = fs * 1.85, tx = o.tail ?? 0;
  ctx.beginPath(); ctx.moveTo(tx - 34, h / 2 - 6); ctx.lineTo(tx + (o.tailX ?? 20), h / 2 + 70); ctx.lineTo(tx + 34, h / 2 - 6); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
  E.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.fillRect(tx - 28, h / 2 - 12, 56, 14);
  ctx.fillStyle = o.color || INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4);
  ctx.restore();
}
function shards(t, t0, freeze = null) {
  const dt = (freeze ?? t) - t0; if (dt < 0) return; E.srand(77); ctx.save();
  for (let i = 0; i < 26; i++) { const a = E.rr(-Math.PI, 0), sp = E.rr(500, 1300), x = W / 2 + Math.cos(a) * sp * dt, y = 1120 + Math.sin(a) * sp * dt + 900 * dt * dt, s = E.rr(14, 34), rot = dt * E.rr(-12, 12);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); ctx.moveTo(-s, -s * .4); ctx.lineTo(s * .6, -s); ctx.lineTo(s, s * .7); ctx.closePath();
    ctx.fillStyle = i % 3 ? 'rgba(220,240,255,.9)' : '#f2c230'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
function counter(t, t0, t1, to, y, label, color) { if (t < t0 - .05) return; const v = Math.round(lerp(0, to, easeOut(t0, t1, t))); E.bigText(v + label, W / 2, y, 150, { scale: backOut(t0 - .05, t0 + .25, t) * (t > t1 ? 1 + .12 * Math.exp(-(t - t1) * 7) : 1), color }); }
function petals(t, a) { if (a <= 0) return; ctx.save(); for (let i = 0; i < 18; i++) { E.srand(i * 13 + 5); const x0 = E.rr(150, W - 150), sp = E.rr(120, 260), ph = E.rr(0, 6), y = ((E.rr(0, 900) + t * sp) % 1100) + 300, x = x0 + Math.sin(t * 2 + ph) * 60; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2 + ph); ctx.globalAlpha = a * .9; ctx.beginPath(); ctx.ellipse(0, 0, 18, 9, 0, 0, 7); ctx.fillStyle = ['#a8704a', '#8a5a3a', '#c48a5a'][i % 3]; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); } ctx.restore(); }
function floatNums(t, a) { if (a <= 0) return; ctx.save(); ctx.font = '900 90px CapFont, Inter'; ctx.textAlign = 'center'; for (let i = 0; i < 12; i++) { const ang = i / 12 * Math.PI * 2 + t * .6, r = 330 + Math.sin(t * 2 + i) * 30; const x = W / 2 + Math.cos(ang) * r, y = 820 + Math.sin(ang) * r * 1.1; ctx.globalAlpha = a * (.55 + .45 * Math.sin(t * 3 + i)); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.strokeText(String(i === 0 ? 12 : i), x, y); ctx.fillStyle = '#ffe27a'; ctx.fillText(String(i === 0 ? 12 : i), x, y); } ctx.restore(); }
function pauseIcon(a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; for (const dx of [-55, 25]) { E.roundRect(W / 2 + dx, 330, 40, 150, 12); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); } ctx.restore(); }
function drawPwFace(t, stopped) {
  const g = pwg; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 512, 512); g.translate(256, 256);
  g.fillStyle = INK; for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * Math.PI * 2); g.fillRect(-6, -230, 12, 46); g.restore(); }
  g.font = '900 70px CapFont, Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [n, a] of [['12', 0], ['3', .5], ['6', 1], ['9', 1.5]]) g.fillText(n, Math.sin(a * Math.PI) * 140, -Math.cos(a * Math.PI) * 140);
  const ma = stopped ? 1.1 : t * 2.2, ha = stopped ? 3.6 : t * .2, sa = stopped ? .4 : Math.floor(t * 2) * Math.PI / 30;
  g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 22; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(ha) * 100, -Math.cos(ha) * 100); g.stroke();
  g.lineWidth = 14; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(ma) * 170, -Math.cos(ma) * 170); g.stroke();
  g.strokeStyle = '#e2483d'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(sa) * 190, -Math.cos(sa) * 190); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill(); pwt.needsUpdate = true;
}

// ---------- environments ----------
const ENV = {
  day: { skyTop: '#3f8fe8', skyBot: '#d4ecff', fog: ['#cfe6f5', 60, 380], hemiSky: '#cfe4ff', hemiGround: '#7a6a4a', hemiI: 1.25, sunI: 2.8, sunColor: '#fff0d4', sunDir: [-.7, 1, .8], exposure: 1.0, tint: '#fff6ea' },
  gloom: { skyTop: '#55708a', skyBot: '#c9d3c4', fog: ['#b8c2b4', 50, 320], hemiSky: '#d8e0d0', hemiGround: '#5a5a48', hemiI: 1.2, sunI: 1.8, sunColor: '#f0ead0', sunDir: [-.5, 1, .7], exposure: 1.0, tint: '#eceee0' },
  dusk: { skyTop: '#4a3a8a', skyBot: '#ffa8a0', fog: ['#e0a0b0', 50, 300], hemiSky: '#d8c8ff', hemiGround: '#5a4a60', hemiI: 1.25, sunI: 2.0, sunColor: '#ffc0a0', sunDir: [.8, .5, .6], exposure: 1.05, tint: '#ffe4e0' },
};

// ---------- shots ----------
const shots = []; const S = (a, b, env, update, o = {}) => shots.push({ a, b, set: 'P', env: ENV[env], update, hard: !!o.hard });
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0; // mouth flap ~3 f
let lens = {}, fx = () => {};
const vis = (o = {}) => { pw.visible = !!o.watch; drawPwFace(o.t ?? 0, !!o.stopped); };
const state = (o = {}) => { setWilt(o.wilt ?? 0); setStone(o.stone ?? 0, o.drop ?? 0); alcHair(o.hair ?? 0); panaAge(o.age ?? 0); martinChef(!!o.chef); };
const bl = E.blinkAt;

// 1 — "En este pueblo, saber la hora estaba prohibido." dive from the sky into the plaza, giant watch gets stamped
const C1 = CUT(1), tHora = T(0, 'hora'), tProh = T(0, 'prohibido');
S(0, C1, 'day', (t, lt) => {
  only(alc, pana, kid, old, lady); vis(); state();
  alc.set(-1.3, 0, -1); alc.draw({ face: 'stern', facing: 1, blink: bl(t) });
  pana.set(-3.4, 0, -4.6); pana.draw({ face: 'neutral', facing: 1, blink: bl(t, 2) });
  kid.set(1.5, 0, -1.2); kid.draw({ face: 'smile', facing: -1, blink: bl(t, 3) });
  old.set(3, 0, -3); old.draw({ face: 'content', facing: -1, blink: bl(t, 4) });
  lady.set(-.2, 0, -6.4); lady.draw({ face: 'smile', facing: 1, blink: bl(t, 5) });
  const k = sss(0, C1 - .2, lt), r = lerp(1.1, 0, k);
  E.cam(v3(Math.sin(r) * lerp(26, 9, k), lerp(30, 3.2, k), Math.cos(r) * lerp(26, 9, k)), v3(0, lerp(0, 1.6, k), lerp(-6, -2.5, k)), lerp(52, 44, k), lerp(-12, 0, k) + shake(t, tProh, 1.2, .5));
  lens = { focus: lerp(40, 9, k), blur: lerp(0, 6, k), inkFar: 260 };
  fx = (t) => {
    const out = ss(C1 - .45, C1 - .05, t);
    watch2D(W / 2, 560 - out * 900, 230, t * 9, { scale: backOut(0, .3, t), rot: Math.sin(t * 5) * .12, min: t * 14, hour: t * 2.5, alpha: 1 });
    if (t > tProh - .04) { noSign(W / 2, 560 - out * 900, 250, backOut(tProh - .04, tProh + .14, t)); E.bigText('¡PROHIBIDO!', W / 2, 900 - out * 900, 130, { scale: backOut(tProh, tProh + .25, t), rot: -.08, color: '#ff4a5a' }); }
    E.flash(tProh < t ? .55 * Math.exp(-(t - tProh) * 12) : 0);
  };
});
// 2 — "Y tenían una muy buena razón." mayor close-up, finger up, sly
const C2 = CUT(2);
S(C1, C2, 'day', (t, lt) => {
  only(alc); vis(); state();
  alc.set(0, 0, 0); const up = backOut(C1 + .1, C1 + .4, t);
  alc.draw({ face: t > T(1, 'buena') ? 'smug' : 'stern', facing: 1, look: [1, 0], armL: [lerp(10, 168, up), lerp(10, -10, up)], headTilt: -6, blink: bl(t, 1) });
  E.cam(v3(.5, 1.45, lerp(4, 3.2, easeOut(0, C2 - C1, lt))), v3(.15, 1.15, -.5), 40, -4);
  lens = { focus: 3.4, blur: 12 }; fx = () => {};
});
// 3 — "En Villaquieta no había relojes, ni campanas, ni calendarios." tilt down the boarded clock tower
const C3 = CUT(3);
S(C2, C3, 'day', (t, lt) => {
  only(old, kid); vis(); state();
  old.set(2.2, 0, -4.5); old.draw({ face: 'content', facing: 1, blink: bl(t, 2) }); kid.set(3.4, 0, -5.2); kid.draw({ face: 'smile', facing: -1, blink: bl(t, 4) });
  const k = sss(0, C3 - C2, lt);
  E.cam(v3(lerp(.5, -1.2, k), lerp(8, 2.4, k), lerp(2, 5.8, k)), v3(lerp(4.4, 3, k), lerp(7.6, 2.2, k), lerp(-10.5, -6, k)), 46, lerp(3, 0, k));
  lens = { focus: lerp(13, 11, k), blur: 5, inkFar: 200 };
  fx = (t) => { iconRow(t, [T(2, 'relojes'), T(2, 'campanas'), T(2, 'calendarios')]); if (t > T(2, 'Villaquieta') - .05 && t < T(2, 'relojes') + .2) E.bigText('VILLAQUIETA', W / 2, 1500, 120, { scale: backOut(T(2, 'Villaquieta') - .05, T(2, 'Villaquieta') + .25, t), color: '#ffd23f', alpha: 1 - ss(T(2, 'relojes'), T(2, 'relojes') + .2, t) }); };
});
// 4 — "Si le preguntabas la hora a alguien, siempre te respondía lo mismo: «Es temprano»." kid asks, old man answers
const C4 = CUT(4), tPreg = T(3, 'preguntabas'), tEs = T(3, 'es');
S(C3, C4, 'day', (t, lt) => {
  only(kid, old); vis(); state();
  kid.set(-.8, 0, 0); kid.draw({ face: t > tEs ? 'think' : 'smile', facing: 1, armL: t > tPreg ? [120, 30] : [10, 10], blink: bl(t, 3), talk: talk(t, tPreg, tEs - .25), bob: Math.abs(Math.sin(t * 8)) * .2 * (t < tEs ? 1 : 0) });
  old.set(.8, 0, -.2); old.draw({ face: t > tEs - .1 ? 'happy' : 'content', facing: -1, armL: t > tEs ? [70, 40] : [8, 10], headTilt: t > tEs ? 6 : 0, blink: bl(t, 6), talk: talk(t, tEs, C4 - .1) });
  const k = easeOut(0, C4 - C3, lt);
  E.cam(v3(lerp(.6, .2, k), 1.5, lerp(5.6, 4.6, k)), v3(0, 1.45, -.2), 42, 0);
  lens = { focus: lerp(5.6, 4.7, k), blur: 10 };
  fx = (t) => { bubble(W / 2 - 200, 860, '¿Qué hora es?', backOut(tPreg, tPreg + .25, t) * (1 - ss(tEs - .2, tEs, t)), { tail: -60, tailX: -20, size: 62 }); bubble(W / 2 + 150, 640, '¡Es temprano!', backOut(tEs, tEs + .25, t), { tail: 80, tailX: 30, size: 72, rot: .04 }); };
});
// 5a — "Un día llegó Martín, un turista," walks in from the road
const tReloj4 = T(4, 'reloj') - .25, C5 = CUT(5);
S(C4, tReloj4, 'day', (t, lt) => {
  only(martin, kid, old); vis(); state();
  const x = lerp(6, 1.6, easeOut(0, tReloj4 - C4 + .3, lt)), w = E.walkPose(t, 1.5);
  martin.set(x, Math.abs(Math.sin(t * 9.4)) * .03, -.6); martin.draw(Object.assign({}, w, { face: 'grin', facing: -1, blink: bl(t, 2) }));
  kid.set(-1.6, 0, -2.2); kid.draw({ face: 'shock', facing: 1, blink: false }); old.set(-2.6, 0, -2.8); old.draw({ face: 'worried', facing: 1, blink: bl(t, 5), sticker: 'sweat' });
  E.cam(v3(lerp(2.5, 1.2, lt / (tReloj4 - C4)), 1.6, 7.5), v3(lerp(2.8, 1, lt / (tReloj4 - C4)), 1.5, -1.2), 44, 0);
  lens = { focus: 8, blur: 7 };
  fx = (t) => { if (t > T(4, 'Martín') - .05) E.bigText('MARTÍN', W / 2, 400, 120, { scale: backOut(T(4, 'Martín') - .05, T(4, 'Martín') + .25, t), color: '#6cc8ff' }); if (t > T(4, 'turista') - .05) E.bigText('el turista', W / 2, 520, 72, { scale: backOut(T(4, 'turista') - .05, T(4, 'turista') + .25, t), color: '#ffffff' }); };
});
// 5b — "con un reloj de bolsillo." pulls the golden watch out, it glints
S(tReloj4, C5, 'day', (t, lt) => {
  only(martin); vis(); state();
  const up = backOut(tReloj4, tReloj4 + .35, t);
  martin.set(0, 0, 0); martin.draw({ face: 'grin', facing: -1, armL: [lerp(10, 110, up), lerp(10, -60, up)], blink: bl(t, 1), extra: handWatch(t, up, Math.sin(t * 5) * .15) });
  E.cam(v3(-.3, 1.45, lerp(3.7, 3.2, easeOut(0, C5 - tReloj4, lt))), v3(-.3, 1.15, -.5), 40, 3);
  lens = { focus: 3.4, blur: 12 };
  fx = (t) => { const g = backOut(T(4, 'bolsillo'), T(4, 'bolsillo') + .2, t) * (1 - ss(T(4, 'bolsillo') + .3, T(4, 'bolsillo') + .7, t)); if (g > 0) { ctx.save(); ctx.translate(W / 2 - 230, 980); ctx.rotate(t * 3); ctx.scale(g, g); ctx.fillStyle = '#fff6b0'; for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, -90); ctx.lineTo(14, 0); ctx.lineTo(-14, 0); ctx.closePath(); ctx.fill(); } ctx.restore(); } };
});
// 6 — "Tic, tac." giant swinging watch over the blurred plaza
const C6 = CUT(6), tTic = T(5, 'tic'), tTac = T(5, 'tac');
S(C5, C6, 'day', (t, lt) => {
  only(martin, kid, old, lady); vis(); state();
  martin.set(1.2, 0, -.8); martin.draw({ face: 'grin', facing: -1, blink: false });
  kid.set(-1, 0, -2.4); kid.draw({ face: 'shock', facing: 1 }); old.set(-2.2, 0, -3); old.draw({ face: 'shock', facing: 1 }); lady.set(0, 0, -4.2); lady.draw({ face: 'shock', facing: 1 });
  E.cam(v3(lerp(.4, -.3, sss(0, C6 - C5, lt)), 1.6, lerp(6.4, 5.4, sss(0, C6 - C5, lt))), v3(0, 1.4, -1), 44, shake(t, tTic, .8, .3) + shake(t, tTac, .8, .3));
  lens = { focus: 30, blur: 16 };
  fx = (t) => {
    const sw = t < tTac ? lerp(0, -.35, easeOut(tTic - .1, tTic + .15, t)) : lerp(-.35, .35, easeOut(tTac - .1, tTac + .15, t));
    ctx.save(); ctx.fillStyle = 'rgba(10,8,20,.25)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.save(); ctx.translate(W / 2, 80); ctx.rotate(sw); watch2D(0, 720, 290, t, { scale: backOut(C5, C5 + .3, t), chain: true, sec: (t > tTac ? 2 : t > tTic ? 1 : 0) * Math.PI / 30 }); ctx.restore();
    if (t > tTic - .03) E.bigText('TIC', W / 2 - 250, 1450, 170, { scale: backOut(tTic - .03, tTic + .2, t), rot: -.15, color: '#ffd23f' });
    if (t > tTac - .03) E.bigText('TAC', W / 2 + 250, 1450, 170, { scale: backOut(tTac - .03, tTac + .2, t), rot: .15, color: '#ff8a3a' });
  };
}, { hard: true });
// 7 — "Toda la plaza se quedó en silencio." everyone frozen, staring; crickets
const C7 = CUT(7), tSil = T(6, 'silencio');
S(C6, C7, 'day', (t, lt) => {
  only(martin, kid, old, lady, alc, pana); vis(); state();
  martin.set(2.4, 0, -.4); martin.draw({ face: 'smile', facing: -1, armL: [100, -50], blink: bl(t, 1), extra: handWatch(t, 1) });
  for (const [c, x, z, f] of [[kid, -.7, -1.6, 1], [old, -1.8, -2.2, 1], [lady, -.2, -3.2, 1], [alc, -2.8, -.9, 1], [pana, -3.6, -4.6, 1]]) { c.set(x, 0, z); c.draw({ face: 'shock', facing: f, blink: false, look: [1, 0] }); }
  const k = sss(0, C7 - C6, lt);
  E.cam(v3(lerp(-2, .4, k), lerp(2.6, 2.1, k), lerp(7.5, 7, k)), v3(lerp(-1.2, 0, k), 1.3, -2), 46, 0);
  lens = { focus: 8, blur: 6, sat: lerp(1.08, .85, k) };
  fx = (t) => { if (t > tSil - .1) { ctx.save(); ctx.font = 'italic 900 64px CapFont, Inter'; ctx.textAlign = 'center'; ctx.globalAlpha = ss(tSil - .1, tSil + .2, t); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.fillStyle = '#d8ffd0'; for (const [x, y, a] of [[W - 220, 470, 0], [W - 300, 600, .5]]) { if (t > tSil + a) { ctx.strokeText('cri...', x, y); ctx.fillText('cri...', x, y); } } ctx.restore(); } };
});
// 8 — "La panadera le suplicó: «Guárdelo, por favor»." baker close-up, begging
const C8 = CUT(8), tGua = T(7, 'guárdelo');
S(C7, C8, 'day', (t, lt) => {
  only(pana); vis(); state();
  pana.set(0, 0, 0); const beg = ss(T(7, 'suplicó') - .2, T(7, 'suplicó') + .2, t);
  pana.draw({ face: 'scared', facing: 1, armL: [lerp(10, 75, beg), lerp(10, 75, beg)], armR: [lerp(-8, 75, beg), lerp(-10, 80, beg)], headTilt: 8, bob: Math.abs(Math.sin(t * 9)) * .15 * beg, blink: bl(t, 2), talk: talk(t, tGua, C8 - .1), sticker: 'sweat', stickerK: backOut(T(7, 'suplicó'), T(7, 'suplicó') + .2, t) });
  E.cam(v3(.4, 1.45, lerp(3.9, 3.2, easeOut(0, C8 - C7, lt))), v3(.1, 1.15, -.5), 40, 4 + shake(t, tGua, .5, .4));
  lens = { focus: 3.4, blur: 12 };
  fx = (t) => bubble(W / 2 + 40, 360, '¡Guárdelo, por favor!', backOut(tGua - .05, tGua + .25, t), { tail: -40, tailX: -30, size: 60 });
});
// 9 — "Martín se rió y lo dejó sobre la fuente." laughs, sets the watch on the fountain rim
const C9 = CUT(9), tRio = T(8, 'rió'), tDejo = T(8, 'dejó');
S(C8, C9, 'day', (t, lt) => {
  only(martin); const placed = t > tDejo + .25; vis({ watch: placed, t }); state();
  const reach = ss(tDejo - .3, tDejo + .2, t) * (1 - ss(tDejo + .4, tDejo + .8, t));
  martin.set(.75, 0, FX.z + 2.2); martin.draw({ face: t > tRio ? 'happy' : 'grin', facing: -1, armL: [lerp(30, 95, reach), lerp(20, 30, reach)], armR: [-150, -30], mouthOpen: t > tRio && t < tDejo ? Math.abs(Math.sin(t * 16)) : 0, bob: t > tRio && t < tDejo ? Math.abs(Math.sin(t * 14)) * .25 : 0, blink: bl(t, 3), extra: placed ? null : handWatch(t, 1) });
  pana.set(-2.2, 0, FX.z + .6); pana.draw({ face: 'scared', facing: 1, armL: [75, 75], armR: [75, 80], blink: bl(t, 5) });
  const k = easeOut(0, C9 - C8, lt);
  E.cam(v3(lerp(-.2, .3, k), lerp(1.6, 1.25, k), lerp(FX.z + 6.4, FX.z + 4.8, k)), v3(.45, lerp(1.4, 1.0, k), FX.z + 1.4), 42, 0);
  lens = { focus: lerp(5, 3.4, k), blur: 9 };
  fx = (t) => { if (t > tRio - .05 && t < tDejo + .2) bubble(W / 2 + 230, 520, '¡ja, ja!', backOut(tRio - .05, tRio + .2, t), { size: 58, tail: 30, rot: .08 }); };
});
// 10 — "Y entonces, las flores se marchitaron." flowers droop around the ticking watch
const C10 = CUT(10), tFlo = T(9, 'flores'), tMar = T(9, 'marchitaron');
S(C9, C10, 'gloom', (t, lt) => {
  only(); vis({ watch: true, t }); const w = ss(tFlo - .2, tMar + .7, t); state({ wilt: w });
  const k = easeOut(0, C10 - C9, lt);
  E.cam(v3(lerp(-1.3, -1.0, k), 1.25, lerp(1.0, .6, k)), v3(-2.5, .75, -1.9), 40, -3 + shake(t, tMar, .4, .4));
  lens = { focus: 2.9, blur: 12, sat: lerp(1.05, .7, w) };
  fx = (t) => { petals(t, ss(tMar - .1, tMar + .3, t)); if (t > tMar - .05) E.bigText('¡¿QUÉ?!', W / 2, 420, 140, { scale: backOut(tMar - .05, tMar + .2, t), rot: -.06, color: '#c8ff6a' }); };
});
// 11 — "Al alcalde se le puso el pelo blanco." mayor's hair and beard turn white
const C11 = CUT(11), tPelo = T(10, 'pelo'), tBlan = T(10, 'blanco');
S(C10, C11, 'gloom', (t, lt) => {
  only(alc); vis(); const hk = ss(tPelo - .2, tBlan + .3, t); state({ wilt: 1, hair: hk });
  alc.set(0, 0, 0); alc.draw({ face: hk > .4 ? 'shock' : 'worried', facing: 1, armL: [lerp(10, 165, ss(tBlan, tBlan + .2, t)), 30], armR: [lerp(-8, -165, ss(tBlan, tBlan + .2, t)), -30], squash: t > tBlan && t < tBlan + .2 ? .06 : 0, blink: false, sticker: 'sweat', stickerK: backOut(tBlan, tBlan + .2, t) });
  E.cam(v3(.45, 1.45, lerp(3.7, 3.1, easeOut(0, C11 - C10, lt))), v3(.15, 1.15, -.5), 40, -5 + shake(t, tBlan, .6, .5));
  lens = { focus: 3.3, blur: 12, sat: .85 };
  fx = (t) => { E.flash(t > tBlan ? .5 * Math.exp(-(t - tBlan) * 10) : 0); if (t > tBlan) { ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 12; ctx.lineCap = 'round'; const k = backOut(tBlan, tBlan + .2, t); for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * .28; ctx.beginPath(); ctx.moveTo(W / 2 + 40 + Math.cos(a) * 360 * k, 690 + Math.sin(a) * 300 * k); ctx.lineTo(W / 2 + 40 + Math.cos(a) * 440 * k, 690 + Math.sin(a) * 380 * k); ctx.stroke(); } ctx.restore(); } };
});
// 12 — "El pan de la panadera se volvió piedra." bread turns grey, one loaf drops: CLONK
const C12 = CUT(12), tPie = T(11, 'piedra');
S(C11, C12, 'gloom', (t, lt) => {
  only(pana); vis(); const sk = ss(T(11, 'volvió') - .2, tPie + .2, t), drop = easeOut(tPie + .1, tPie + .35, t) ** 2; state({ wilt: 1, hair: 1, stone: sk, drop });
  pana.set(-3.6, 0, -6.5); pana.draw({ face: sk > .6 ? 'shock' : 'worried', facing: 1, armL: [60, 40], blink: false, sticker: sk > .6 ? 'sweat' : null, stickerK: backOut(tPie, tPie + .2, t) });
  const k = easeOut(0, C12 - C11, lt);
  E.cam(v3(lerp(-1.6, -1.9, k), 1.6, lerp(-1.8, -2.4, k)), v3(-3.4, 1.15, -5.9), 40, 2 + shake(t, tPie + .33, 1, .5));
  lens = { focus: 3.6, blur: 11, sat: .85 };
  fx = (t) => { if (t > tPie + .3) E.bigText('¡CLONK!', W / 2, 1520, 140, { scale: backOut(tPie + .3, tPie + .5, t), rot: .08, color: '#c8c8c8' }); };
});
// 13 — "Porque en Villaquieta nadie había envejecido en trescientos años." dusk, slow orbit, counter to 300
const C13 = CUT(13), tNad = T(12, 'nadie'), tAn = T(12, 'años');
S(C12, C13, 'dusk', (t, lt) => {
  only(alc, pana, kid, old, lady); vis({ watch: true, t }); state({ wilt: 1, hair: 1, stone: 1, drop: 1 });
  for (const [c, x, z, f, face] of [[alc, -1.6, -.6, 1, 'sad'], [pana, -2.8, -2.6, 1, 'sad'], [kid, 1.4, -.8, -1, 'worried'], [old, 2.6, -2.2, -1, 'sad'], [lady, .1, -6.4, 1, 'worried']]) { c.set(x, 0, z); c.draw({ face, facing: f, blink: bl(t, x * 3) }); }
  const k = sss(0, C13 - C12, lt), a = lerp(-.5, .5, k);
  E.cam(v3(Math.sin(a) * 11, lerp(7.5, 5, k), FX.z + 4 + Math.cos(a) * 11), v3(0, 1, FX.z + 2.5), 44, 0);
  lens = { focus: 9, blur: 5 };
  fx = (t) => { counter(t, tNad, tAn, 300, 380, ' AÑOS', '#ffb347'); if (t > T(12, 'envejecido') - .05) E.bigText('sin envejecer', W / 2, 520, 76, { scale: backOut(T(12, 'envejecido') - .05, T(12, 'envejecido') + .2, t), color: '#ffffff' }); };
});
// 14 — "El tiempo solo existe donde alguien lo cuenta." close on the ticking watch, numbers orbit
const C14 = CUT(14);
S(C13, C14, 'dusk', (t, lt) => {
  only(); vis({ watch: true, t }); state({ wilt: 1, hair: 1, stone: 1, drop: 1 });
  const k = sss(0, C14 - C13, lt), wp = pw.position;
  E.cam(v3(wp.x + lerp(.55, .2, k), wp.y + lerp(.35, .22, k), wp.z + lerp(1.4, .75, k)), v3(wp.x, wp.y + .02, wp.z), 40, lerp(-6, 4, k));
  lens = { focus: lerp(1.45, .8, k), blur: 14 };
  fx = (t) => { floatNums(t, ss(C13, C13 + .5, t)); if (t > T(13, 'cuenta') - .05) E.bigText('lo cuenta', W / 2, 1520, 110, { scale: backOut(T(13, 'cuenta') - .05, T(13, 'cuenta') + .2, t), color: '#ffe27a' }); };
});
// 15 — "Y la panadera... tenía trescientos doce." the baker ages before our eyes
const C15 = CUT(15), tTen = T(14, 'tenía'), tDoce = T(14, 'doce');
S(C14, C15, 'dusk', (t, lt) => {
  only(pana); vis(); const ag = ss(T(14, 'panadera'), tDoce + .2, t); state({ wilt: 1, hair: 1, stone: 1, drop: 1, age: ag });
  pana.set(0, 0, 0); pana.draw({ face: t > tDoce ? 'shock' : 'sad', facing: 1, headTilt: lerp(0, 10, ag), lean: lerp(0, 8, ag), armL: [20, 40], blink: bl(t, 1), extra: wrinkles(ag), sticker: t > tDoce ? 'sweat' : null, stickerK: backOut(tDoce, tDoce + .2, t) });
  const k = sss(0, C15 - C14, lt), a = lerp(-.35, .25, k);
  E.cam(v3(Math.sin(a) * 3.3 + .1, lerp(1.55, 1.45, k), Math.cos(a) * 3.3), v3(.1, 1.15, -.4), 40, lerp(5, -4, k));
  lens = { focus: 3.2, blur: 12 };
  fx = (t) => { if (t > tTen) { const v = Math.round(lerp(25, 312, easeOut(tTen, tDoce + .1, t))); E.bigText(String(v), W / 2, 400, 230, { scale: backOut(tTen, tTen + .25, t) * (t > tDoce ? 1 + .15 * Math.exp(-(t - tDoce) * 7) : 1), color: '#ff6a6a' }); if (t > tDoce) E.bigText('AÑOS', W / 2, 560, 96, { scale: backOut(tDoce, tDoce + .2, t) }); } };
});
// 16 — "Martín rompió el reloj." raises it and smashes it: CRASH
const C16 = CUT(16), tRomp = T(15, 'rompió'), tHit = T(15, 'rompió') + .12;
S(C15, C16, 'dusk', (t, lt) => {
  only(martin); vis(); state({ wilt: 1, hair: 1, stone: 1, drop: 1, age: 1 });
  const up = ss(C15, tRomp - .05, t), down = easeOut(tRomp - .05, tHit, t);
  martin.set(0, 0, 0); martin.draw({ face: t < tHit ? 'stern' : 'grin', facing: -1, armL: [lerp(lerp(30, 175, up), 50, down), lerp(-20, 10, down)], lean: lerp(-6, 14, down), squash: t > tHit && t < tHit + .15 ? .07 : 0, blink: false, extra: t < tHit ? handWatch(t, 1) : null });
  E.cam(v3(-.6, lerp(1.1, .95, lt / (C16 - C15)), 3.4), v3(-.1, 1.45, -.4), 44, -6 + shake(t, tHit, 1.6, .6));
  lens = { focus: 3.5, blur: 11 };
  fx = (t) => { if (t > tHit) { watch2D(W / 2, 1150, 120, t, { crack: 1, chain: false, alpha: 1 - ss(tHit + .1, tHit + .3, t), min: 1.1, hour: 3.6, sec: .4 }); shards(t, tHit); E.bigText('¡CRASH!', W / 2, 430, 160, { scale: backOut(tHit, tHit + .2, t), rot: -.1, color: '#ffd23f' }); } E.flash(t > tHit ? .8 * Math.exp(-(t - tHit) * 9) : 0); };
}, { hard: true });
// 17 — "Todo se detuvo." everything freezes: grey frame, shards hang in the air
const C17 = CUT(17);
S(C16, C17, 'dusk', (t, lt) => {
  only(martin, pana, alc, kid); vis(); state({ wilt: 1, hair: 1, stone: 1, drop: 1, age: 1 });
  martin.set(0, 0, -1); martin.draw({ face: 'grin', facing: -1, armL: [50, 10], lean: 14, blink: false });
  pana.set(-1.8, 0, -3); pana.draw({ face: 'shock', facing: 1, blink: false, extra: wrinkles(1) }); alc.set(1.6, 0, -2.8); alc.draw({ face: 'shock', facing: -1, blink: false }); kid.set(-3, 0, -4); kid.draw({ face: 'shock', facing: 1, blink: false });
  const k = lt / (C17 - C16);
  E.cam(v3(lerp(-1.2, 1.2, k), 1.6, 5.4), v3(0, 1.4, -1.8), 42, lerp(-3, 3, k));
  lens = { focus: 5.6, blur: 7, sat: .12, lift: '#101830' };
  fx = (t) => { shards(t, tHit, tHit + .28); pauseIcon(backOut(C16, C16 + .25, t)); };
}, { hard: true });
// 18 — "Y se quedó a vivir ahí." colour floods back, flowers rise, Martín now the baker's helper
const C18 = CUT(18), tViv = T(17, 'vivir');
S(C17, C18, 'day', (t, lt) => {
  only(martin, pana, alc, kid, old); vis(); const back = ss(C17, C17 + .6, t); state({ wilt: 1 - back, hair: 1 - back, age: 1 - back, chef: true });
  martin.set(-1.6, 0, -4.4); martin.draw({ face: 'happy', facing: 1, armL: [165, 10], bob: Math.abs(Math.sin(t * 7)) * .3, blink: bl(t, 1), sticker: 'sparkle', stickerK: backOut(C17 + .3, C17 + .5, t) });
  pana.set(-3.4, 0, -4.9); pana.draw({ face: 'happy', facing: 1, armR: [-150, -20], blink: bl(t, 2) });
  alc.set(1.2, 0, -3.2); alc.draw({ face: 'happy', facing: -1, armL: [150, 20], blink: bl(t, 3) }); kid.set(-.4, 0, -1.6); kid.draw({ face: 'happy', facing: -1, bob: Math.abs(Math.sin(t * 9)) * .5, armL: [160, 10], armR: [-160, -10] }); old.set(2.4, 0, -4.2); old.draw({ face: 'content', facing: -1, blink: bl(t, 4) });
  const k = easeOut(0, C18 - C17, lt);
  E.cam(v3(lerp(1.5, .6, k), lerp(2.4, 1.9, k), lerp(5, 3.6, k)), v3(-1.2, 1.5, -4.2), 44, 0);
  lens = { focus: lerp(6.5, 5, k), blur: 8, sat: lerp(.3, 1.15, back) };
  fx = (t) => { E.flash(.6 * (1 - ss(C17, C17 + .4, t))); };
});
// 19 — "¿Que cuánto tiempo lleva?" Martín kneads at the bread table, question mark
const C19 = CUT(19), tCuan = T(18, 'cuánto');
S(C18, C19, 'day', (t, lt) => {
  only(martin); vis(); state({ chef: true });
  martin.set(-3.5, 0, -6.5); martin.draw({ face: 'think', facing: 1, armL: [80 + Math.sin(t * 10) * 15, 40], armR: [70 + Math.cos(t * 10) * 15, 50], blink: bl(t, 2), look: [1, -.4] });
  E.cam(v3(-1.9, 1.6, lerp(-1.7, -2.3, easeOut(0, C19 - C18, lt))), v3(-3.3, 1.15, -5.9), 40, 3);
  lens = { focus: 3.4, blur: 11 };
  fx = (t) => { if (t > tCuan - .05) E.bigText('?', W / 2 + 260, 560, 260, { scale: backOut(tCuan - .05, tCuan + .25, t), rot: .2, color: '#ffd23f' }); };
});
// 20 — "Es temprano." sly look to camera, bubble, push-in
S(C19, END, 'day', (t, lt) => {
  only(martin); vis(); state({ chef: true });
  martin.set(0, 0, 0); const tEs20 = T(19, 'es'); martin.draw({ face: t > T(19, 'temprano') + .35 ? 'smug' : 'smile', facing: -1, look: [-1, 0], armL: [25, 30], armR: [-20, -30], blink: bl(t, 1), talk: talk(t, tEs20, T(19, 'temprano') + .35), sticker: t > T(19, 'temprano') + .35 ? 'sparkle' : null, stickerK: backOut(T(19, 'temprano') + .35, T(19, 'temprano') + .55, t) });
  E.cam(v3(-.2, 1.45, lerp(3.8, 3.0, easeOut(0, END - C19, lt))), v3(-.2, 1.15, -.5), 40, 0);
  lens = { focus: 3.2, blur: 12 };
  fx = (t) => bubble(W / 2 - 170, 330, 'Es temprano.', backOut(T(19, 'es'), T(19, 'es') + .25, t), { tail: 120, tailX: 60, size: 92, rot: -.04 });
});

E.run({
  duration: END, sets: { P }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, -4), 30); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.4, push: .045, kick: .12 }, xfade: 4 / 30,
});
