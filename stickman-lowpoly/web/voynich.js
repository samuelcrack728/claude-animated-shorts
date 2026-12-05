// EL LIBRO QUE NADIE HA CONSEGUIDO DESCIFRAR (manuscrito Voynich) — cartoon 3D, voz Álvaro, ~48 s.
// Biblioteca de noche con el libro abierto en 3D (páginas pintadas a mano: plantas, diagramas, escritura
// inventada — nunca copiada del original), vitrina de museo, celda del escriba en sepia, tablero de teorías.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.22, contrast: .4, split: 1, grain: .07, ca: 2.2 });
const { T, CUT, SEG, END, WD } = await K.timing('voynich');
const BROWN = '#5a3a1e';

// =============== page painter (invented script + herbal drawings) ===============
function glyph(g, x, y, s, r) {
  g.beginPath(); const k = Math.floor(r() * 7);
  if (k === 0) { g.arc(x, y, s * .35, 0, 7); }
  else if (k === 1) { g.arc(x, y, s * .35, .6, 5.7); }
  else if (k === 2) { g.moveTo(x - s * .3, y + s * .4); g.lineTo(x - s * .3, y - s * .9); g.bezierCurveTo(x + s * .5, y - s * .9, x + s * .5, y - s * .1, x, y - s * .1); g.moveTo(x + s * .3, y + s * .4); g.lineTo(x + s * .3, y - s * .5); }
  else if (k === 3) { g.moveTo(x - s * .35, y - s * .2); g.quadraticCurveTo(x, y + s * .6, x + s * .35, y - s * .2); g.moveTo(x + s * .35, y - s * .2); g.lineTo(x + s * .35, y + s * .5); g.quadraticCurveTo(x + s * .35, y + s * .8, x + s * .05, y + s * .7); }
  else if (k === 4) { g.arc(x - s * .18, y, s * .2, 0, 7); g.moveTo(x + s * .42, y); g.arc(x + s * .22, y, s * .2, 0, 7); }
  else if (k === 5) { g.moveTo(x - s * .3, y + s * .4); g.bezierCurveTo(x - s * .3, y - s * .6, x + s * .4, y - s * .6, x + s * .2, y + s * .1); g.lineTo(x + s * .45, y + s * .4); }
  else { g.moveTo(x, y - s * .4); g.lineTo(x, y + s * .4); g.moveTo(x - s * .3, y); g.quadraticCurveTo(x, y - s * .4, x + s * .3, y); }
  g.stroke();
}
function rng(seed) { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
function scriptLines(g, x0, y0, w, rows, s, seed, lim) {
  const r = rng(seed); g.strokeStyle = BROWN; g.lineWidth = s * .12; g.lineCap = 'round'; let n = 0;
  for (let j = 0; j < rows; j++) { let x = x0; while (x < x0 + w - s) { const wl = 2 + Math.floor(r() * 5); for (let i = 0; i < wl && x < x0 + w - s; i++) { if (lim != null && n++ > lim) return; glyph(g, x, y0 + j * s * 1.6, s, r); x += s * .78; } x += s * .7; } }
}
function plant(g, cx, cy, s, seed, weird = 0) {
  const r = rng(seed + 3); g.lineWidth = s * .03; g.strokeStyle = INK; g.lineJoin = 'round';
  // roots
  g.strokeStyle = '#7a4a24'; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(cx, cy); g.bezierCurveTo(cx + (r() - .5) * s, cy + s * .3, cx + (r() - .5) * s * 1.2, cy + s * .45, cx + (r() - .5) * s * 1.4, cy + s * .6); g.lineWidth = s * (.05 - i * .005); g.stroke(); }
  g.beginPath(); g.ellipse(cx, cy, s * .2, s * .14, 0, 0, 7); g.fillStyle = '#c0703a'; g.fill(); g.lineWidth = s * .025; g.strokeStyle = INK; g.stroke();
  // stem + leaves
  g.beginPath(); g.moveTo(cx, cy); g.bezierCurveTo(cx - s * .1, cy - s * .4, cx + s * .1, cy - s * .7, cx, cy - s); g.lineWidth = s * .04; g.strokeStyle = '#3f7a3c'; g.stroke();
  for (let i = 0; i < 6; i++) { const y = cy - s * (.25 + i * .12), sd = i % 2 ? 1 : -1; g.save(); g.translate(cx, y); g.rotate(sd * (.7 + r() * .4)); g.beginPath(); g.ellipse(sd * s * .2, 0, s * .22, s * .08, 0, 0, 7); g.fillStyle = ['#4f9a4a', '#3f8a5a', '#6aa84a'][i % 3]; g.fill(); g.lineWidth = s * .02; g.strokeStyle = INK; g.stroke(); g.restore(); }
  // bloom
  const fc = weird ? '#d8262c' : '#e8453c'; for (let i = 0; i < (weird ? 9 : 6); i++) { g.save(); g.translate(cx, cy - s); g.rotate(i / (weird ? 9 : 6) * Math.PI * 2); g.beginPath(); g.ellipse(0, -s * .12, s * .06, s * .13, 0, 0, 7); g.fillStyle = fc; g.fill(); g.strokeStyle = INK; g.stroke(); g.restore(); }
  g.beginPath(); g.arc(cx, cy - s, s * .07, 0, 7); g.fillStyle = '#2f5aa8'; g.fill(); g.stroke();
  if (weird) { for (const dx of [-.025, .025]) { g.beginPath(); g.arc(cx + dx * s, cy - s, s * .018, 0, 7); g.fillStyle = '#fff'; g.fill(); } }
}
function diagram(g, cx, cy, R, seed) {
  g.lineWidth = R * .02; g.strokeStyle = INK;
  for (const [k, c] of [[1, '#e9d9a8'], [.78, '#9fc4e0'], [.56, '#e9d9a8'], [.3, '#e8c060']]) { g.beginPath(); g.arc(cx, cy, R * k, 0, 7); g.fillStyle = c; g.fill(); g.stroke(); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * R * .3, cy + Math.sin(a) * R * .3); g.lineTo(cx + Math.cos(a) * R * .56, cy + Math.sin(a) * R * .56); g.stroke();
    g.save(); g.translate(cx + Math.cos(a + .26) * R * .67, cy + Math.sin(a + .26) * R * .67); g.fillStyle = '#d8262c'; g.beginPath(); for (let j = 0; j < 10; j++) { const rr = j % 2 ? R * .025 : R * .06, b = j / 10 * Math.PI * 2; g.lineTo(Math.cos(b) * rr, Math.sin(b) * rr); } g.closePath(); g.fill(); g.restore(); }
  g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr = i % 2 ? R * .12 : R * .26; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fillStyle = '#ffb02a'; g.fill(); g.stroke();
  g.save(); g.translate(cx, cy); const r = rng(seed); g.strokeStyle = BROWN; g.lineWidth = R * .015; for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; glyph(g, Math.cos(a) * R * .89, Math.sin(a) * R * .89, R * .08, r); } g.restore();
}
export function paintPage(g, w, h, kind, seed) {
  const gr = g.createRadialGradient(w / 2, h / 2, w * .2, w / 2, h / 2, w * .8); gr.addColorStop(0, '#f2e4c0'); gr.addColorStop(1, '#d9c08a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = rng(seed + 11); for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(140,100,50,${.04 + r() * .06})`; g.beginPath(); g.ellipse(r() * w, r() * h, r() * w * .15, r() * h * .1, r() * 3, 0, 7); g.fill(); }
  const s = w / 26;
  if (kind === 'plant') { plant(g, w * .5, h * .62, w * .5, seed); scriptLines(g, w * .08, h * .07, w * .84, 3, s, seed); scriptLines(g, w * .08, h * .86, w * .84, 2, s, seed + 5); }
  else if (kind === 'weird') { plant(g, w * .32, h * .7, w * .38, seed, 1); plant(g, w * .7, h * .68, w * .34, seed + 9, 1); scriptLines(g, w * .08, h * .07, w * .84, 4, s, seed); }
  else if (kind === 'diagram') { diagram(g, w / 2, h * .5, w * .4, seed); scriptLines(g, w * .08, h * .06, w * .84, 2, s, seed); scriptLines(g, w * .08, h * .88, w * .84, 2, s, seed + 2); }
  else scriptLines(g, w * .08, h * .07, w * .84, 15, s, seed);
  g.strokeStyle = 'rgba(90,60,30,.35)'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
}

// =============== the book ===============
function makeBook(pages = ['plant', 'diagram']) {
  const G = new THREE.Group();
  const cover = L.rbox(2.3, .12, 1.6, .04, '#8a5a32', 'wood', { scale: 2 }); cover.position.y = .06; G.add(cover);
  for (const s of [-1, 1]) { const blk = L.rbox(1.08, .1, 1.5, .03, '#efe2bc', 'grain'); blk.position.set(s * .56, .17, 0); G.add(blk); }
  const mk = (kind, seed) => { const p = TK.board(512, 720, 1.04, (g, w, h) => paintPage(g, w, h, kind, seed), { glow: true }); p.material.color.set('#d8ccb4'); p.rotation.x = -Math.PI / 2; return p; };
  const L1 = mk(pages[0], 3), R1 = mk(pages[1], 8); L1.position.set(-.55, .26, 0); R1.position.set(.55, .26, 0); G.add(L1, R1);
  const flip = new THREE.Group(); flip.position.y = .27; G.add(flip);
  const fp = new THREE.Group(); flip.add(fp);
  const fa = mk('text', 21), fb = mk('weird', 22); fa.position.set(.54, 0, 0); fb.position.set(.54, -.003, 0); fb.rotation.y = Math.PI; fp.add(fa, fb);
  return { G, L1, R1, flip, fa, fb, setFlip(k) { flip.rotation.z = k * Math.PI; flip.visible = k > .001 && k < .999; } };
}

// =============== LIBRARY ===============
const LIB = new THREE.Group();
{ const fl = L.pbox(30, .2, 24, '#7a4e2c', 'wood', { scale: .8 }); fl.position.y = -.1; LIB.add(fl);
  const bw = L.pbox(30, 9, .3, '#5a3a2a', 'plaster', { scale: .4 }); bw.position.set(0, 4.5, -6); LIB.add(bw);
  const PAL = ['#a83a2a', '#2f5a8a', '#3f7a4a', '#c99a3a', '#6a3a7a', '#8a5a2a', '#2a6a6a'];
  for (const [x0, z0, ry] of [[-6.5, -5.5, 0], [6.5, -5.5, 0], [-10, -1, Math.PI / 2], [10, -1, -Math.PI / 2]]) {
    const sh = new THREE.Group(); sh.position.set(x0, 0, z0); sh.rotation.y = ry; LIB.add(sh);
    const fr = L.pbox(6, 6.4, .9, '#4a2e1a', 'wood'); fr.position.y = 3.2; fr.position.z = -.2; sh.add(fr);
    E.srand(x0 * 7 + 3);
    for (let r = 0; r < 5; r++) { const pl = L.pbox(5.8, .12, .9, '#6a4428', 'wood'); pl.position.set(0, .5 + r * 1.2, .1); sh.add(pl);
      for (let x = -2.75; x < 2.6;) { const bwid = E.rr(.14, .3), bh = E.rr(.7, 1.05); const b = L.rbox(bwid, bh, .66, .02, PAL[Math.floor(E.rnd() * PAL.length)], 'grain'); b.position.set(x + bwid / 2, .56 + r * 1.2 + bh / 2, .18); b.rotation.z = E.rnd() < .08 ? .2 : 0; sh.add(b); x += bwid + .02; } } }
  const tb = L.rbox(4.4, .16, 2.2, .06, '#6a3e22', 'wood'); tb.position.set(0, 1.05, 0); LIB.add(tb);
  for (const x of [-1.9, 1.9]) for (const z of [-.8, .8]) { const lg = L.pmesh(new THREE.CylinderGeometry(.07, .09, 1.05, 10), L.paint('#4a2a16', 'wood')); lg.position.set(x, .52, z); LIB.add(lg); }
  const rug = L.pmesh(new THREE.CircleGeometry(4.2, 64), L.paint('#8a2a2a', 'grain', { scale: .6 }), false); rug.rotation.x = -Math.PI / 2; rug.position.y = .01; rug.scale.y = .7; LIB.add(rug);
  // candle + lamp
  const cs = L.pmesh(new THREE.CylinderGeometry(.06, .07, .4, 12), L.paint('#f4ecd8', 'grain')); cs.position.set(-1.5, 1.33, -.4); LIB.add(cs);
  const fl2 = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd27a', toneMapped: false })); fl2.scale.y = 1.8; fl2.position.set(-1.5, 1.6, -.4); LIB.add(fl2);
  const lamp = L.pmesh(new THREE.ConeGeometry(.6, .5, 32, 1, true), L.paint('#2f5a3a', 'metal', { side: THREE.DoubleSide })); lamp.position.set(0, 4.8, 0); LIB.add(lamp);
  const cord = L.pmesh(new THREE.CylinderGeometry(.02, .02, 5, 6), L.paint('#222', 'metal')); cord.position.set(0, 7.5, 0); LIB.add(cord); }
const book = makeBook(['plant', 'diagram']); book.G.position.set(.2, 1.13, .1); LIB.add(book.G);
const candle = new THREE.PointLight('#ffb860', 6, 7, 1.6); candle.position.set(-1.5, 1.8, -.2); LIB.add(candle);
const lampL = new THREE.PointLight('#ffe0a8', 14, 10, 1.4); lampL.position.set(0, 3.8, .2); LIB.add(lampL);
const glowPt = new THREE.PointLight('#ffd27a', 0, 5, 1.2); glowPt.position.set(.2, 1.8, .1); LIB.add(glowPt);
// corkboard on the back wall (theories)
const cork = TK.board(1100, 700, 5.4, null); cork.position.set(0, 3.3, -5.82); LIB.add(cork);
function drawCork(o = {}) { const { g } = cork.userData; g.fillStyle = '#c8955a'; g.fillRect(0, 0, 1100, 700); E.srand(3); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(90,50,20,${E.rr(.05, .2)})`; g.fillRect(E.rr(0, 1100), E.rr(0, 700), 4, 4); }
  g.lineWidth = 26; g.strokeStyle = '#6a3e22'; g.strokeRect(13, 13, 1074, 674);
  const P = [[200, 220], [550, 180], [900, 230], [550, 520]]; g.strokeStyle = '#d8141c'; g.lineWidth = 6; for (const i of [0, 1, 2]) { g.beginPath(); g.moveTo(...P[i]); g.lineTo(...P[3]); g.stroke(); }
  [['CÓDIGO', '#ffd23f'], ['IDIOMA', '#9fd8ff'], ['INVENTO', '#ff9ac0']].forEach(([s, c], i) => { if (!(o.n > i)) return; const [x, y] = P[i]; g.save(); g.translate(x, y); g.rotate((i - 1) * .06); g.fillStyle = c; g.fillRect(-150, -90, 300, 180); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(-150, -90, 300, 180); TK.text(g, s, 0, 0, 62, INK); if (o.x) { g.strokeStyle = '#d8141c'; g.lineWidth = 18; g.beginPath(); g.moveTo(-120, -70); g.lineTo(120, 70); g.moveTo(120, -70); g.lineTo(-120, 70); g.stroke(); } g.restore(); });
  g.save(); g.translate(...P[3]); g.fillStyle = '#f2e4c0'; g.fillRect(-120, -80, 240, 160); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(-120, -80, 240, 160); TK.text(g, '?', 0, 0, 120, '#d8141c'); g.restore();
  cork.userData.t.needsUpdate = true; }
drawCork({ n: 0 });

// =============== MUSEUM: glass case under a spotlight ===============
const MUS = new THREE.Group();
{ const fl = L.pbox(30, .2, 30, '#2a2630', 'tiles', { scale: .5 }); fl.position.y = -.1; MUS.add(fl);
  const bw = L.pbox(30, 9, .3, '#1e1a26', 'plaster', { scale: .4 }); bw.position.set(0, 4.5, -6); MUS.add(bw);
  const ped = L.rbox(2.8, 1.1, 2, .06, '#e8e2d6', 'stone'); ped.position.set(0, .55, 0); MUS.add(ped);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.3, 1.9), new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: .14, roughness: .05, metalness: .2, depthWrite: false })); glass.position.set(0, 1.76, 0); MUS.add(glass);
  const plate = TK.board(800, 200, 1.6, (g, w, h) => { g.fillStyle = '#c9a24a'; g.fillRect(0, 0, w, h); g.lineWidth = 12; g.strokeStyle = '#6a4a14'; g.strokeRect(8, 8, w - 16, h - 16); TK.text(g, 'MS 408', w / 2, h * .36, 62, '#3a2410'); TK.text(g, 'MANUSCRITO VOYNICH', w / 2, h * .7, 54, '#3a2410'); });
  plate.position.set(0, .7, 1.02); plate.rotation.x = -.35; MUS.add(plate);
  for (const x of [-7, 7]) { const p = L.pmesh(new THREE.CylinderGeometry(.5, .5, 9, 24), L.paint('#3a3440', 'stone')); p.position.set(x, 4.5, -4); MUS.add(p); } }
const book2 = makeBook(['weird', 'text']); book2.G.position.set(0, 1.12, 0); book2.G.rotation.x = .25; MUS.add(book2.G);
const spot = new THREE.SpotLight('#fff0d0', 120, 18, .38, .5, 1.4); spot.position.set(0, 8, 2); spot.target.position.set(0, 1, 0); MUS.add(spot, spot.target);

// =============== SCRIBE cell (sepia flashback) ===============
const CELL = new THREE.Group();
{ const fl = L.pbox(14, .2, 12, '#7a6a5a', 'stone', { scale: .5 }); fl.position.y = -.1; CELL.add(fl);
  const bw = L.pbox(14, 7, .3, '#8a7a6a', 'stone', { scale: .35 }); bw.position.set(0, 3.5, -3); CELL.add(bw);
  const win = L.pmesh(new THREE.CircleGeometry(.6, 32), new THREE.MeshBasicMaterial({ color: '#ffe8b0', toneMapped: false })); win.position.set(1.8, 3.6, -2.84); win.scale.y = 1.5; CELL.add(win);
  const desk = L.rbox(2.4, .12, 1.2, .04, '#6a4428', 'wood'); desk.position.set(-.4, 1.2, -1.2); desk.rotation.x = .25; CELL.add(desk);
  for (const x of [-1.4, .6]) { const lg = L.pbox(.12, 1.1, .12, '#4a2e1a', 'wood'); lg.position.set(x, .55, -1.2); CELL.add(lg); }
  const cand = L.pmesh(new THREE.CylinderGeometry(.06, .07, .35, 12), L.paint('#f4ecd8', 'grain')); cand.position.set(-1.4, 1.45, -1.4); CELL.add(cand);
  const f = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd27a', toneMapped: false })); f.scale.y = 1.8; f.position.set(-1.4, 1.7, -1.4); CELL.add(f);
  const cl = new THREE.PointLight('#ffb860', 8, 7, 1.5); cl.position.set(-1.4, 2, -1); CELL.add(cl); }
const page3 = TK.board(512, 720, .7, null); page3.rotation.x = -Math.PI / 2 + .25; page3.position.set(-.3, 1.28, -1.1); CELL.add(page3);

// =============== cast ===============
const crypto = new Toon({ shirt: '#2a3a5a', pants: '#1e2638', collar: '#ffffff', tie: '#d8262c', glasses: true, hair: { color: '#2a2024', style: 'side' }, seed: 4 });
const ling = new Toon({ shirt: '#c9563a', pants: '#3a3340', hair: { color: '#1e1a1c', style: 'bun' }, glasses: true, seed: 3 });
const spec = new Toon({ shirt: '#f4f4f4', pants: '#3a4a6a', collar: '#9fd8ff', hair: { color: '#8a3a1e', style: 'spiky' }, seed: 11 });
const old = new Toon({ shirt: '#6a5a8a', pants: '#2a2a30', hair: { color: '#e8e8e8', style: 'side' }, beard: '#e8e8e8', glasses: true, seed: 12, build: 'stout' });
const scribe = new Toon({ shirt: '#7a5a3a', pants: '#5a4028', hair: { color: '#4a2e1a', style: 'bowl' }, seed: 9 });
const cast = [crypto, ling, spec, old, scribe];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
const lupa = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y); g.lineWidth = 10; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, 0); g.lineTo(18, 30); g.stroke(); g.beginPath(); g.arc(-10, -22, 26, 0, 7); g.fillStyle = 'rgba(190,230,255,.6)'; g.fill(); g.lineWidth = 7; g.stroke(); g.restore(); };
const quill = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y); g.rotate(-.5); g.beginPath(); g.moveTo(0, 10); g.quadraticCurveTo(20, -40, 6, -80); g.quadraticCurveTo(-8, -40, 0, 10); g.fillStyle = '#f4f0e6'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.restore(); };

// =============== environments ===============
const ENV = {
  lib: { skyTop: '#111', skyBot: '#111', fog: null, hemiSky: '#ffd8b0', hemiGround: '#3a2418', hemiI: .7, sunI: .7, sunColor: '#ffd8a8', sunDir: [.4, 1, .8], exposure: 1.05, tint: '#ffe6cc' },
  libDark: { skyTop: '#050505', skyBot: '#050505', fog: null, hemiSky: '#8a6a50', hemiGround: '#1a100a', hemiI: .35, sunI: .25, sunColor: '#ffd8a8', sunDir: [.4, 1, .8], exposure: 1.1, tint: '#d8b8a0' },
  mus: { skyTop: '#060508', skyBot: '#060508', fog: null, hemiSky: '#8a90b0', hemiGround: '#1a1820', hemiI: .35, sunI: .2, sunColor: '#c0c8ff', sunDir: [.3, 1, .6], exposure: 1.1, tint: '#e8e0f0' },
  cell: { skyTop: '#111', skyBot: '#111', fog: null, hemiSky: '#ffe0b8', hemiGround: '#4a3a2a', hemiI: .9, sunI: 1.4, sunColor: '#ffe0b0', sunDir: [.6, .8, .7], exposure: 1.05, tint: '#ffe8cc', sat: .55 },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const SUNC = { LIB: v3(0, 0, 0), MUS: v3(0, 0, 0), CELL: v3(0, 0, -1) };
const BOOKP = v3(.2, 1.2, .1);
// glyphs rising from the book (screen space)
function glyphStorm(t, a, x0 = W / 2, y0 = 1100, n = 26) { if (a <= 0) return; ctx.save(); ctx.strokeStyle = '#ffe2a0'; ctx.shadowColor = '#ffb040'; ctx.shadowBlur = 20;
  for (let i = 0; i < n; i++) { const r = rng(i + 1); const sp = 120 + r() * 220, k = ((t * sp / 900) + r()) % 1; const x = x0 + (r() - .5) * 900 * k + Math.sin(t * 2 + i) * 30, y = y0 - k * 900; ctx.globalAlpha = a * Math.sin(k * Math.PI); ctx.lineWidth = 7; glyph(ctx, x, y, 40 + r() * 30, rng(i * 7 + Math.floor(t * 2))); }
  ctx.restore(); }
// full-screen page card (2D) zooming in
const pageCv = {}; function pageCard(kind, seed) { const k = kind + seed; if (!pageCv[k]) { const c = document.createElement('canvas'); c.width = 720; c.height = 1000; paintPage(c.getContext('2d'), 720, 1000, kind, seed); pageCv[k] = c; } return pageCv[k]; }
function showPage(kind, seed, t0, t, x = W / 2, y = 700, w = 760, rot = 0) { if (t < t0) return; const s = backOut(t0, t0 + .3, t) * (1 + .04 * (t - t0)); const c = pageCard(kind, seed);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20; ctx.drawImage(c, -w / 2, -w * 1.39 / 2, w, w * 1.39); ctx.shadowColor = 'transparent'; ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.strokeRect(-w / 2, -w * 1.39 / 2, w, w * 1.39); ctx.restore(); }
function dim(a) { if (a <= 0) return; ctx.fillStyle = `rgba(8,4,2,${a})`; ctx.fillRect(0, 0, W, H); }
function dustMotes(t, a = 1) { ctx.save(); for (let i = 0; i < 40; i++) { E.srand(i * 11 + 2); const x = E.rr(0, W) + Math.sin(t * .6 + i) * 40, y = (E.rr(0, H) - t * E.rr(10, 30)) % H; ctx.globalAlpha = a * E.rr(.2, .6); ctx.fillStyle = '#ffe2b0'; ctx.beginPath(); ctx.arc(x, y < 0 ? y + H : y, E.rr(2, 5), 0, 7); ctx.fill(); } ctx.restore(); }

// ===================== SHOTS =====================
// 0 — HOOK "El libro que nadie ha conseguido descifrar." dark library, the book bursts open in golden light
const C1 = CUT(1), tDesc0 = T(0, 'descifrar');
S(0, C1, 'LIB', 'libDark', (t, lt) => {
  only(LIB); drawCork({ n: 0 }); lampL.intensity = 1; candle.intensity = 3; glowPt.intensity = 4 + 1.5 * Math.sin(t * 13); book.setFlip(clamp(lt * 1.6 % 1)); book.fa.visible = true;
  E.cam(v3(lerp(.8, .2, easeOut(0, C1, lt)), lerp(3.2, 2.5, easeOut(0, C1, lt)), lerp(3.4, 2.2, easeOut(0, C1, lt))), BOOKP, 42, lerp(-6, -1, easeOut(0, C1, lt)) + shake(t, .05, .5, .4));
  lens = { focus: 2.3, blur: 10 };
  fx = (t) => { glyphStorm(t, 1, W / 2, 1150); TK.title(t, ['EL LIBRO QUE', 'NADIE HA PODIDO', 'DESCIFRAR'], C1 - .05, ['#ffffff', '#ffd23f', '#ff7a3a'], 260, 100); if (t > tDesc0) TK.stamp('???', W / 2, 640, 110, tDesc0, t, .08); E.flash(.6 * Math.exp(-t * 8), '255,220,150'); };
});
// 1a — "Existe un libro que lleva siglos desafiando a los expertos..." experts around the table, puzzled
const tY1 = T(1, 'y'), C2 = CUT(2), tSig = T(1, 'siglos');
S(C1, tY1 - .05, 'LIB', 'lib', (t, lt) => {
  only(LIB, crypto, ling, old); lampL.intensity = 14; candle.intensity = 6; glowPt.intensity = 0; book.setFlip(0);
  crypto.set(-.75, 0, 1.7); crypto.draw({ face: 'think', facing: 1, look: [.5, .7], extra: lupa, armL: [100, 40], blink: bl(t, 1) });
  ling.set(1.05, 0, 1.5); ling.draw({ face: 'worried', facing: -1, look: [-.5, .7], armR: [-150, -140], blink: bl(t, 2) });
  old.set(.2, 0, -1.4); old.draw({ face: 'stern', facing: 1, look: [0, .8], armL: [140, 120], blink: bl(t, 3), sticker: t > T(1, 'desafiando') ? 'sweat' : null, stickerK: backOut(T(1, 'desafiando'), T(1, 'desafiando') + .3, t) });
  E.cam(v3(lerp(-.6, .6, sss(0, tY1 - C1, lt)), 3, lerp(7.4, 6.6, easeOut(0, tY1 - C1, lt))), v3(.15, 1.3, 0), 44, 0);
  lens = { focus: 5.6, blur: 6 };
  fx = (t) => { if (t > tSig - .05) E.bigText('SIGLOS', W / 2, 330, 140, { scale: backOut(tSig - .05, tSig + .2, t), color: '#ffd23f', rot: -.04 }); dustMotes(t, .7); };
});
// 1b — "y nadie sabe con certeza qué significa." close-up, the cryptographer gives up, question marks
S(tY1 - .05, C2, 'LIB', 'lib', (t, lt) => {
  only(LIB, crypto); lampL.intensity = 14; const k = backOut(T(1, 'sabe'), T(1, 'sabe') + .3, t);
  crypto.set(-.2, 0, 1.6); crypto.draw({ face: 'worried', facing: 1, look: [-1, 0], armL: [lerp(10, 120, k), lerp(10, -90, k)], armR: [lerp(-10, -120, k), lerp(-10, 90, k)], blink: bl(t, 2), headTilt: 8 * k });
  E.cam(v3(.2, 1.6, lerp(4.8, 4.2, easeOut(0, C2 - tY1, lt))), v3(-.2, 1.35, 1.6), 40, 0);
  lens = { focus: 2.7, blur: 13 };
  fx = (t) => { TK.sticker('?', W / 2 - 330, 540, 150, '#ffd23f', T(1, 'nadie'), t, -.15); TK.sticker('?', W / 2 + 320, 480, 120, '#ffffff', T(1, 'certeza'), t, .12);
    if (t > T(1, 'qué') - .05) E.bigText('¿QUÉ SIGNIFICA?', W / 2, 300, 110, { scale: backOut(T(1, 'qué') - .05, T(1, 'qué') + .2, t), color: '#ffffff', rot: .03 }); };
});
// 2 — "Se llama manuscrito Voynich." the museum case, spotlight snaps on
const C3 = CUT(3), tVoy = T(2, 'voynich');
S(C2, C3, 'MUS', 'mus', (t, lt) => {
  only(MUS); spot.intensity = 120 * ss(C2, C2 + .25, t); book2.setFlip(0);
  E.cam(v3(lerp(-1.6, -.5, easeOut(0, C3 - C2, lt)), 2.6, lerp(5.4, 4.4, easeOut(0, C3 - C2, lt))), v3(0, 1.4, 0), 42, lerp(-4, 0, easeOut(0, 1, lt)));
  lens = { focus: 4.6, blur: 7 };
  fx = (t) => { if (t > T(2, 'manuscrito') - .05) E.bigText('MANUSCRITO', W / 2, 300, 120, { scale: backOut(T(2, 'manuscrito') - .05, T(2, 'manuscrito') + .2, t), color: '#ffffff', rot: -.03 });
    if (t > tVoy - .05) E.bigText('VOYNICH', W / 2, 440, 170, { scale: backOut(tVoy - .05, tVoy + .22, t), color: '#ffd23f', rot: .03, glow: '#ffb040' }); dustMotes(t, .5); };
});
// 3 — "Fue escrito hace aproximadamente 600 años," sepia: a scribe writes by candlelight
const C4 = CUT(4), t600 = T(3, '600');
S(C3, C4, 'CELL', 'cell', (t, lt) => {
  only(CELL, scribe); { const { g, t: tx } = page3.userData; g.clearRect(0, 0, 512, 720); const gr = g.createLinearGradient(0, 0, 0, 720); gr.addColorStop(0, '#f2e4c0'); gr.addColorStop(1, '#e0cc98'); g.fillStyle = gr; g.fillRect(0, 0, 512, 720); scriptLines(g, 40, 50, 432, 14, 20, 5, Math.floor(lt * 60)); tx.needsUpdate = true; }
  scribe.set(-.4, 0, -.2); scribe.draw({ face: 'think', facing: 1, look: [.3, .9], extra: quill, armL: [70, 40 + Math.sin(t * 14) * 8], blink: bl(t, 1) });
  E.cam(v3(lerp(1.6, 1, easeOut(0, C4 - C3, lt)), 2.1, lerp(3.6, 3, easeOut(0, C4 - C3, lt))), v3(-.4, 1.35, -.8), 40, 0);
  lens = { focus: 3.3, blur: 10, sat: .5 };
  fx = (t) => { TK.sepiaFrame(t, C3, 1); if (t > t600 - .05) { E.bigText('600 AÑOS', W / 2, 330, 150, { scale: backOut(t600 - .05, t600 + .22, t), color: '#ffd23f', rot: -.03 }); TK.stampYear('SIGLO XV', W / 2, 520, t600 + .3, t); } };
});
// 4a — "y contiene cientos de páginas llenas de símbolos," pages flip fast, symbols fly
const tPl = T(4, 'plantas'), tSim = T(4, 'símbolos');
S(C4, tPl - .05, 'LIB', 'lib', (t, lt) => {
  only(LIB); lampL.intensity = 4; glowPt.intensity = 1.5; book.setFlip(clamp((lt * 2.4) % 1));
  E.cam(v3(.2, lerp(2.9, 2.5, easeOut(0, tPl - C4, lt)), lerp(1.9, 1.5, easeOut(0, tPl - C4, lt))), BOOKP, 42, 3);
  lens = { focus: 1.6, blur: 9 };
  fx = (t) => { if (t > T(4, 'cientos') - .05) E.bigText('CIENTOS DE PÁGINAS', W / 2, 300, 88, { scale: backOut(T(4, 'cientos') - .05, T(4, 'cientos') + .2, t), color: '#ffffff', rot: -.02 }); if (t > tSim - .1) glyphStorm(t, ss(tSim - .1, tSim + .2, t), W / 2, 1200, 30); };
});
// 4b — "plantas extrañas, diagramas y dibujos que parecen sacados de otro mundo." page close-ups pop in
const tDia = T(4, 'diagramas'), tDib = T(4, 'dibujos'), tOtro = T(4, 'otro'), C5 = CUT(5);
S(tPl - .05, C5, 'LIB', 'libDark', (t, lt) => {
  only(LIB); lampL.intensity = 3; book.setFlip(0);
  E.cam(v3(lerp(-.8, .8, sss(0, C5 - tPl, lt)), 2.8, 2.6), BOOKP, 42, 0); lens = { focus: 1, blur: 14 };
  fx = (t) => { dim(.35); showPage('plant', 3, tPl, t, W / 2 - 60, 690, 640, -.06); showPage('diagram', 8, tDia, t, W / 2 + 70, 700, 640, .05); showPage('weird', 22, tDib, t, W / 2, 690, 680, -.02);
    if (t > tOtro - .05) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .35 + .2 * Math.sin(t * 8); const gr = ctx.createRadialGradient(W / 2, 690, 50, W / 2, 690, 700); gr.addColorStop(0, 'rgba(120,255,160,.8)'); gr.addColorStop(1, 'rgba(120,255,160,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.restore(); E.bigText('¿DE OTRO MUNDO?', W / 2, 200, 100, { scale: backOut(tOtro - .05, tOtro + .2, t), color: '#7fffb0', rot: -.03 }); }
    else if (t > tPl - .05) E.bigText(t > tDib - .05 ? 'DIBUJOS' : t > tDia - .05 ? 'DIAGRAMAS' : 'PLANTAS EXTRAÑAS', W / 2, 200, 100, { scale: backOut(t > tDib - .05 ? tDib - .05 : t > tDia - .05 ? tDia - .05 : tPl - .05, (t > tDib - .05 ? tDib : t > tDia - .05 ? tDia : tPl) + .2, t), color: '#ffd23f', rot: -.03 }); };
});
// 5 — "Lo más extraño es que su escritura no corresponde a ningún idioma identificado." the linguist compares alphabets: no match
const C6 = CUT(6), tNo5 = T(5, 'no'), tNing = T(5, 'ningún');
S(C5, C6, 'LIB', 'lib', (t, lt) => {
  only(LIB, ling); lampL.intensity = 14; book.setFlip(0);
  ling.set(-.45, 0, 1.4); ling.draw({ face: t > tNing ? 'shock' : 'think', facing: 1, look: [1, .2], extra: lupa, armL: [110, 30], blink: t > tNing ? false : bl(t, 2) });
  E.cam(v3(0, 1.7, lerp(5.2, 4.6, easeOut(0, C6 - C5, lt))), v3(-.2, 1.25, 1.2), 40, 0); lens = { focus: 3.4, blur: 12 };
  fx = (t) => { const names = ['LATÍN', 'GRIEGO', 'HEBREO', 'ÁRABE']; const t0 = T(5, 'escritura');
    { const a = backOut(t0 - .1, t0 + .2, t); if (a > 0) { ctx.save(); ctx.translate(W / 2 + 230, 300); ctx.scale(a, a); E.roundRect(-230, -80, 460, 160, 20); ctx.fillStyle = '#f2e4c0'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.strokeStyle = BROWN; ctx.lineWidth = 6; scriptLines(ctx, -200, -20, 400, 1, 36, 4); ctx.restore(); } }
    names.forEach((n, i) => { const ti = lerp(tNo5 - .3, tNing + .4, i / 3); if (t < ti) return; const y = 480 + i * 105, s = backOut(ti, ti + .2, t); E.bigText(n, W / 2 + 200, y, 64, { scale: s, color: '#ffffff' }); if (t > ti + .15) E.bigText('✗', W / 2 + 420, y, 80, { scale: backOut(ti + .15, ti + .3, t), color: '#ff3a3a' }); });
    if (t > T(5, 'identificado') - .05) TK.stamp('SIN COINCIDENCIAS', W / 2, 960, 74, T(5, 'identificado') - .05, t, -.06); };
});
// 6 — "Criptógrafos, lingüistas y especialistas han intentado descifrarlo durante generaciones." each expert pops in; years spin
const C7 = CUT(7), tCri = T(6, 'criptógrafos'), tLin = T(6, 'lingüistas'), tEsp = T(6, 'especialistas'), tGen = T(6, 'generaciones');
S(C6, C7, 'LIB', 'lib', (t, lt) => {
  only(LIB, crypto, ling, spec); lampL.intensity = 14; book.setFlip(t > tGen ? clamp(((t - tGen) * 2) % 1) : 0);
  const pop = (c, t0, x, f, o) => { const k = backOut(t0, t0 + .3, t); c.group.visible = t > t0; c.set(x, 0, x ? 1.9 : 1.2); c.draw(Object.assign({ facing: f, blink: bl(t, x * 3 + 5), squash: (1 - Math.min(1, k)) * .3 }, o)); };
  pop(crypto, tCri - .1, -.95, 1, { face: 'think', extra: lupa, look: [.4, .6] }); pop(ling, tLin - .1, 0, 1, { face: 'stern', look: [0, .7], armL: [140, 110] }); pop(spec, tEsp - .1, .95, -1, { face: 'worried', look: [-.4, .6], armR: [-150, -130], sticker: t > tGen ? 'sweat' : null, stickerK: 1 });
  E.cam(v3(0, 2.2, lerp(8.4, 7.6, easeOut(0, C7 - C6, lt))), v3(0, 1.25, .6), 44, 0); lens = { focus: 6.4, blur: 5 };
  fx = (t) => { for (const [w, s, x, y] of [[tCri, 'CRIPTÓGRAFOS', W / 2, 300], [tLin, 'LINGÜISTAS', W / 2 - 40, 410], [tEsp, 'ESPECIALISTAS', W / 2 + 40, 520]]) if (t > w - .05) E.bigText(s, x, y, 70, { scale: backOut(w - .05, w + .2, t), color: '#ffd23f', rot: x < W / 2 ? -.05 : x > W / 2 ? .05 : 0 });
    if (t > tGen - .1) { const y = Math.round(lerp(1912, 2025, ss(tGen - .1, C7, t))); TK.counterYear(String(y), W / 2, 230, backOut(tGen - .1, tGen + .2, t), .9); } };
});
// 7 — "Incluso se ha propuesto que podría ser un código, un idioma desconocido o una obra inventada." theories pinned on the corkboard
const C8 = CUT(8), tCod = T(7, 'código'), tIdi = T(7, 'idioma'), tObra = T(7, 'obra');
S(C7, C8, 'LIB', 'lib', (t, lt) => {
  only(LIB, old); lampL.intensity = 14; book.setFlip(0); drawCork({ n: (t > tCod - .1) + (t > tIdi - .1) + (t > tObra - .1) });
  old.set(-1.7, 0, -4.4); old.draw({ face: 'smug', facing: 1, look: [.6, -.5], armL: [150, -20], blink: bl(t, 3), talk: talk(t, T(7, 'incluso'), C8 - .3) });
  E.cam(v3(lerp(.4, -.2, easeOut(0, C8 - C7, lt)), 2.7, lerp(3.8, 3, easeOut(0, C8 - C7, lt))), v3(-.3, 3.5, -5.8), 44, 0); lens = { focus: 8, blur: 4 };
  fx = (t) => { for (const [w, x] of [[tCod, 0], [tIdi, 1], [tObra, 2]]) if (t > w - .1 && t < w + .25) E.flash(.18 * (1 - (t - w + .1) / .35)); };
});
// 8 — "Pero ninguna explicación ha conseguido demostrar de forma definitiva qué significa." theories crossed out, the old scholar sighs
const C9 = CUT(9), tNin = T(8, 'ninguna'), tDef = T(8, 'definitiva');
S(C8, C9, 'LIB', 'lib', (t, lt) => {
  only(LIB, old); lampL.intensity = 12; book.setFlip(0); drawCork({ n: 3, x: t > tNin + .2 });
  old.set(-1.2, 0, -4.2); old.draw({ face: t > tDef ? 'sad' : 'worried', facing: 1, look: [.6, -.4], armL: [20, 10], armR: [-20, -10], blink: bl(t, 2), lean: t > tDef ? 6 : 0 });
  E.cam(v3(lerp(-.4, .2, easeOut(0, C9 - C8, lt)), 2.6, lerp(3.4, 2.6, easeOut(0, C9 - C8, lt))), v3(-.4, 3.3, -5.6), 44, shake(t, tNin + .2, .5, .3)); lens = { focus: 6.6, blur: 6 };
  fx = (t) => { if (t > tDef - .05) TK.stamp('SIN PRUEBAS', W / 2, 1000, 96, tDef - .05, t, -.08); };
});
// 9 — "Y aquí viene la pregunta:" lights drop, slow push into the book
const C10 = CUT(10);
S(C9, C10, 'LIB', 'libDark', (t, lt) => {
  only(LIB); lampL.intensity = lerp(5, .8, ss(C9, C9 + .6, t)); candle.intensity = 4; glowPt.intensity = 1; book.setFlip(0);
  E.cam(v3(0, lerp(3.4, 2.7, easeOut(0, C10 - C9, lt)), lerp(3.6, 2.4, easeOut(0, C10 - C9, lt))), BOOKP, 42, 0); lens = { focus: 2.5, blur: 10, lift: '#060302' };
  fx = (t) => { if (t > T(9, 'pregunta') - .05) E.bigText('LA PREGUNTA…', W / 2, 330, 120, { scale: backOut(T(9, 'pregunta') - .05, T(9, 'pregunta') + .2, t), color: '#ffffff', rot: -.03 }); dustMotes(t, .8); };
});
// 10a — "¿esconde un conocimiento perdido..." the book glows gold, glyphs rise like sparks
const tO = T(10, 'o'), tEng = T(10, 'engaño');
S(C10, tO - .1, 'LIB', 'libDark', (t, lt) => {
  only(LIB); lampL.intensity = .8; glowPt.intensity = 5 + 2 * Math.sin(t * 9); book.setFlip(clamp((lt * .8) % 1));
  E.cam(v3(lerp(-.6, -.2, easeOut(0, tO - C10, lt)), 2.3, lerp(2.2, 1.8, easeOut(0, tO - C10, lt))), BOOKP, 42, -3); lens = { focus: 1.5, blur: 11 };
  fx = (t) => { glyphStorm(t, 1, W / 2, 1200, 30); if (t > T(10, 'conocimiento') - .05) { E.bigText('¿CONOCIMIENTO', W / 2, 280, 104, { scale: backOut(T(10, 'conocimiento') - .05, T(10, 'conocimiento') + .2, t), color: '#ffd23f', rot: -.03, glow: '#ffb040' }); E.bigText('PERDIDO…', W / 2, 400, 104, { scale: backOut(T(10, 'perdido') - .05, T(10, 'perdido') + .2, t), color: '#ffd23f', rot: .03, glow: '#ffb040' }); } };
});
// 10b — "o es el engaño más elaborado de la historia?" cold light, the book snaps shut, a joker grin on the cover
S(tO - .1, END, 'MUS', 'mus', (t, lt) => {
  only(MUS); spot.intensity = 90; book2.setFlip(0);
  E.cam(v3(lerp(.8, 0, easeOut(0, END - tO, lt)), 2.2, lerp(4.4, 3.2, easeOut(0, END - tO, lt))), v3(0, 1.4, 0), 42, lerp(3, -2, sss(0, END - tO, lt))); lens = { focus: 3.6, blur: 9, lift: '#04020a' };
  fx = (t) => { if (t > tEng - .05) { const k = backOut(tEng - .05, tEng + .25, t); ctx.save(); ctx.translate(W / 2, 640); ctx.scale(k, k); ctx.rotate(Math.sin(t * 3) * .05);
      ctx.beginPath(); ctx.ellipse(0, 0, 230, 150, 0, 0, 7); ctx.fillStyle = '#7a3ad8'; ctx.fill(); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.stroke();
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 90, -30, 60, 34, s * .3, 0, 7); ctx.fillStyle = '#16101e'; ctx.fill(); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0, 30, 120, .25, Math.PI - .25); ctx.lineWidth = 16; ctx.stroke(); ctx.restore();
      E.bigText('¿O EL MAYOR', W / 2, 300, 100, { scale: backOut(tO - .05, tO + .2, t), color: '#ffffff', rot: -.03 }); E.bigText('ENGAÑO?', W / 2, 420, 130, { scale: k, color: '#ff4a6a', rot: .03 }); }
    else if (t > tO - .05) E.bigText('¿O EL MAYOR', W / 2, 300, 100, { scale: backOut(tO - .05, tO + .2, t), color: '#ffffff', rot: -.03 });
    if (t > T(10, 'historia') - .05) TK.stamp('DE LA HISTORIA', W / 2, 920, 80, T(10, 'historia') - .05, t, -.06, '#ffd23f');
    TK.blackout(ss(END - .45, END, t)); };
});

E.run({
  duration: END, sets: { LIB, MUS, CELL }, shots, words: WD,
  render: (t, shot) => { E.aimSun(SUNC[shot.set] || v3(0, 0, 0), 14); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.4, push: .045, kick: .12 }, xfade: 4 / 30,
});
