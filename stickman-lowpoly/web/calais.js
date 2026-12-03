// EL ENGAÑO QUE CAMBIÓ LA GUERRA — Normandía vs. Calais (Operation Fortitude), cartoon 3D, playful but accurate.
// War room, landing craft on the sea, lookouts on the wrong coast, inflatable tanks and fake messages, the real landing.
// No real symbols or insignia: generic grey vs. olive uniforms.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
const { WD, T, CUT, SEG, END } = await K.timing('calais');

// ---------- WAR ROOM ----------
const R = TK.room({ wall: '#7a8a6a', floor: '#5a4a3a', lampI: 6 }); const WR = R.G; R.bed.visible = false; R.win.visible = false; R.desk.visible = false;
const mapTable = new THREE.Group(); mapTable.position.set(0, 0, -.6); WR.add(mapTable);
{ const top = L.rbox(3.4, .14, 2.2, .05, '#6b4428', 'wood'); top.position.y = 1.0; mapTable.add(top);
  for (const x of [-1.5, 1.5]) for (const z of [-.9, .9]) { const lg = L.pbox(.12, 1.0, .12, '#4a3020', 'wood'); lg.position.set(x, .5, z); mapTable.add(lg); } }
const tmap = TK.board(900, 600, 3.1, null); tmap.rotation.x = -Math.PI / 2; tmap.position.set(0, 1.08, -.6); WR.add(tmap);
const wmap = TK.board(900, 600, 4.4, null); wmap.position.set(0, 3.0, -2.86); WR.add(wmap);
const hang = new THREE.PointLight('#ffd8a0', 0, 7, 1.4); hang.position.set(0, 3.4, -.4); WR.add(hang);
{ const lampShade = L.pmesh(new THREE.ConeGeometry(.5, .4, 20, 1, true), L.paint('#2a5a3a', 'metal', { side: THREE.DoubleSide })); lampShade.position.set(0, 3.7, -.4); WR.add(lampShade); }

// schematic English Channel: England on top, France below, Calais at the narrowest point (right), Normandy (left)
function channel(g, w, h, o = {}) {
  g.save(); g.scale(w / 900, h / 600);
  g.fillStyle = '#4aa8e0'; g.fillRect(0, 0, 900, 600);
  g.fillStyle = '#c8e090'; g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(900, 0); g.lineTo(900, 120); g.lineTo(780, 170); g.lineTo(700, 210); g.lineTo(560, 200); g.lineTo(420, 230); g.lineTo(260, 220); g.lineTo(120, 250); g.lineTo(0, 240); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#f2d08a';
  g.beginPath(); g.moveTo(0, 600); g.lineTo(0, 470); g.lineTo(120, 450); g.lineTo(200, 400); g.lineTo(250, 330); g.lineTo(300, 390); g.lineTo(420, 400); g.lineTo(560, 380); g.lineTo(680, 330); g.lineTo(760, 280); g.lineTo(820, 240); g.lineTo(900, 230); g.lineTo(900, 600); g.closePath(); g.fill(); g.stroke();
  TK.text(g, 'INGLATERRA', 420, 100, 52, INK); TK.text(g, 'FRANCIA', 560, 520, 56, INK); TK.text(g, 'CANAL DE LA MANCHA', 470, 300, 30, '#eaf6ff');
  const pin = (x, y, lb, col, ty) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); TK.text(g, lb, x, y + ty, 38, col, { stroke: 8, strokeCol: '#fff' }); };
  pin(800, 255, 'CALAIS', '#e0261c', 50); pin(300, 400, 'NORMANDÍA', '#2a4aa0', 52);
  const arrowTo = (x0, y0, x1, y1, col, k, dash) => { if (k <= 0) return; const x = lerp(x0, x1, k), y = lerp(y0, y1, k); g.strokeStyle = col; g.lineWidth = 16; g.lineCap = 'round'; if (dash) g.setLineDash([26, 18]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke(); g.setLineDash([]);
    const a = Math.atan2(y1 - y0, x1 - x0); g.fillStyle = col; g.beginPath(); g.moveTo(x + Math.cos(a) * 34, y + Math.sin(a) * 34); g.lineTo(x + Math.cos(a + 2.4) * 34, y + Math.sin(a + 2.4) * 34); g.lineTo(x + Math.cos(a - 2.4) * 34, y + Math.sin(a - 2.4) * 34); g.fill(); };
  arrowTo(760, 140, 800, 225, '#e0261c', o.fake ?? 0, true);   // fake attack (Calais)
  arrowTo(300, 230, 300, 370, '#2a4aa0', o.real ?? 0, false);  // real landing (Normandy)
  if (o.q) TK.text(g, '?', 820, 170, 90, '#ffd23f', { stroke: 10 });
  g.restore();
}
function drawMaps(o) { for (const b of [tmap, wmap]) { const { g, t: tx } = b.userData; channel(g, 900, 600, o); g.lineWidth = 20; g.strokeStyle = '#4a3020'; g.strokeRect(0, 0, 900, 600); tx.needsUpdate = true; } }
drawMaps({});

// ---------- COAST (sea + beach + bunker on a dune) ----------
const CO = new THREE.Group();
const water = TK.sea(700, '#2a7fb4'); water.position.z = -330; CO.add(water);
const beach = L.terrain(300, 80, '#e8d08a', .3, 'sand', { scale: .4 }); beach.position.set(0, .15, 170); CO.add(beach);
const dune = L.rockMass(9, '#c8b070', 'sand', { sy: .35, seed: 4, scale: .3 }); dune.position.set(6, -1, 26); CO.add(dune);
const bunker = L.rbox(4, 1.6, 3, .4, '#9a9a96', 'stone', { scale: .6 }); bunker.position.set(5, 1.8, 24); CO.add(bunker);
{ const slit = L.pbox(2.6, .25, .1, '#1a1a1e', 'grain'); slit.position.set(5, 2.0, 22.48); CO.add(slit); }
for (let i = 0; i < 8; i++) { E.srand(i + 11); const hh = new THREE.Group(); for (const r of [0, Math.PI / 2, Math.PI / 4]) { const b = L.pbox(1.2, .1, .1, '#4a4a50', 'metal'); b.rotation.set(r, 0, .6); hh.add(b); } hh.position.set(-14 + i * 4, .4, 21 - (i % 2) * 1.5); CO.add(hh); }
function craft(col = '#6b7a4a') {
  const g = new THREE.Group();
  const hull = L.rbox(3, 1.2, 6, .2, col, 'metal', { scale: .6 }); hull.position.y = .4; g.add(hull);
  const ramp = L.rbox(2.8, 1.3, .2, .05, E.shade(col, -.08), 'metal'); ramp.position.set(0, .5, 3.05); g.add(ramp); g.userData.ramp = ramp;
  const cab = L.rbox(1.2, .9, 1.0, .1, E.shade(col, .06), 'metal'); cab.position.set(0, 1.3, -2.4); g.add(cab);
  return g;
}
const crafts = []; for (let i = 0; i < 9; i++) { const c = craft(); E.srand(i * 5 + 1); c.userData.p = [E.rr(-24, 24), E.rr(-60, -10)]; CO.add(c); crafts.push(c); }
const ships = []; for (let i = 0; i < 4; i++) { const s = new THREE.Group(); const h = L.rbox(5, 2.4, 22, .5, '#6a7078', 'metal', { scale: .4 }); h.position.y = 1; s.add(h); const tw = L.rbox(3, 3, 5, .3, '#7a8088', 'metal'); tw.position.set(0, 3.2, -2); s.add(tw); s.position.set(-50 + i * 32, 0, -110 - (i % 2) * 30); s.rotation.y = .3; CO.add(s); ships.push(s); }

// ---------- FIELD (inflatable army) ----------
const FI = new THREE.Group();
FI.add(L.terrain(400, 100, '#7cbf5a', .6, 'grass', { scale: .2 }));
for (let i = 0; i < 16; i++) { E.srand(i + 70); const t = TK.tree(E.rr(1.2, 1.8), i); t.position.set(E.rr(-40, 40), 0, E.rr(-50, -18)); FI.add(t); }
function tank() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const col = '#6b7a4a';
  const hull = L.rbox(3.0, .9, 5.0, .35, col, 'plaster', { scale: .5, rough: .35 }); hull.position.y = .9; body.add(hull);
  for (const s of [-1, 1]) { const tr = L.rbox(.7, .9, 5.3, .4, '#3a3a34', 'plaster', { rough: .4 }); tr.position.set(s * 1.55, .5, 0); body.add(tr); }
  const tur = L.rbox(1.9, .75, 2.2, .35, E.shade(col, .05), 'plaster', { rough: .35 }); tur.position.set(0, 1.75, -.3); body.add(tur);
  const gun = L.pmesh(new THREE.CylinderGeometry(.14, .16, 2.8, 12).rotateX(Math.PI / 2), L.paint(col, 'plaster', { rough: .35 })); gun.position.set(0, 1.8, 1.9); body.add(gun); g.userData.gun = gun;
  const star = L.pmesh(new THREE.CircleGeometry(.35, 5), new THREE.MeshStandardMaterial({ color: '#f4f0e0', roughness: .6 })); star.position.set(1.91, 1.0, 0); star.rotation.y = Math.PI / 2; body.add(star);
  g.userData.body = body; return g;
}
const tanks = [0, 1, 2].map(i => { const tk = tank(); tk.position.set(-4 + i * 4.6, 0, -2 - i * 1.6); tk.rotation.y = .5; FI.add(tk); return tk; });
const inflate = (tk, k, t) => { const b = tk.userData.body; const w = 1 + Math.sin(t * 9) * .03 * (1 - k); b.scale.set(lerp(1, 1, k) * w, Math.max(.04, k), w); tk.userData.gun.scale.set(1, 1, Math.max(.05, k)); };
const radio = TK.board(256, 256, .8, null); radio.position.set(2.4, .4, 3.2);
{ const { g, t: tx } = radio.userData; g.fillStyle = '#4a5a3a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#222'; g.fillRect(30, 30, 196, 80); for (let i = 0; i < 4; i++) { g.fillStyle = '#ddd'; g.beginPath(); g.arc(50 + i * 52, 170, 18, 0, 7); g.fill(); } tx.needsUpdate = true; }

// ---------- cast ----------
const gen = new Toon({ shirt: '#6a7078', pants: '#4a5058', collar: '#d8d8d0', hat: 'cap', hatColor: '#3a4048', build: 'stout', seed: 6 });
const ally = new Toon({ shirt: '#7a8a4a', pants: '#5a6a3a', hat: 'helmet', hatColor: '#5a6a30', seed: 3 });
const ally2 = new Toon({ shirt: '#7a8a4a', pants: '#5a6a3a', hat: 'helmet', hatColor: '#5a6a30', seed: 8 });
const ger = new Toon({ shirt: '#7a8088', pants: '#5a6068', hat: 'helmet', hatColor: '#4a5058', seed: 5 });
const ger2 = new Toon({ shirt: '#7a8088', pants: '#5a6068', hat: 'helmet', hatColor: '#4a5058', seed: 10 });
const cast = [gen, ally, ally2, ger, ger2];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const binoc = (g, J) => { const [x, y] = J.arms[1][2]; g.fillStyle = '#2a2a30'; for (const dx of [-14, 14]) { g.beginPath(); g.roundRect(x + dx - 12, y - 40, 24, 40, 6); g.fill(); } };
const paper = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x + 6, y - 40); g.rotate(-.1); g.fillStyle = '#fffaf0'; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(-36, -48, 72, 96); g.strokeRect(-36, -48, 72, 96); g.fillStyle = '#bbb'; for (let i = 0; i < 5; i++) g.fillRect(-28, -36 + i * 16, 50 - i * 5, 6); g.restore(); };
const pump = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = '#c8c8c8'; g.fillRect(x - 12, y, 24, 110); g.strokeRect(x - 12, y, 24, 110); g.beginPath(); g.moveTo(x - 30, y); g.lineTo(x + 30, y); g.lineWidth = 9; g.stroke(); g.restore(); };

const ENV = {
  room: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe8d0', hemiGround: '#5a4a3a', hemiI: 1.0, sunI: 1.2, sunColor: '#fff2dd', sunDir: [.4, .9, .9], exposure: 1.0, tint: '#fff2e0' },
  dark: { skyTop: '#05060c', skyBot: '#101828', fog: null, hemiSky: '#6a7090', hemiGround: '#141018', hemiI: .5, sunI: .4, sunColor: '#8aa0ff', sunDir: [.4, .9, .9], exposure: 1.0, tint: '#d8d0c0' },
  dawn: { skyTop: '#4a5a9a', skyBot: '#ffc090', fog: ['#e8b090', 70, 420], hemiSky: '#ffd8b8', hemiGround: '#4a4a5a', hemiI: 1.15, sunI: 2.4, sunColor: '#ffc080', sunDir: [-.8, .35, -.6], exposure: 1.0, tint: '#ffe8d8' },
  grey: { skyTop: '#6a7a8c', skyBot: '#c8d0d8', fog: ['#b8c0c8', 60, 380], hemiSky: '#d0d8e0', hemiGround: '#5a5a50', hemiI: 1.25, sunI: 1.5, sunColor: '#e8ecf0', sunDir: [.4, 1, .6], exposure: 1.02, tint: '#eef0f2' },
  day: { skyTop: '#3a8ee6', skyBot: '#d8ecff', fog: ['#cfe6f5', 60, 340], hemiSky: '#cfe4ff', hemiGround: '#6a8a5a', hemiI: 1.2, sunI: 2.8, sunColor: '#fff0d4', sunDir: [-.6, 1, .8], exposure: 1.0, tint: '#fff6ea' },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update });
let lens = {}, fx = () => {};
const moveCrafts = (t, k0, k1) => crafts.forEach((c, i) => { const [x, z0] = c.userData.p; const z = lerp(z0, z0 + 40, clamp(k0 + (k1 - k0) * ((t * .2 + i * .07) % 1))); c.position.set(x, Math.sin(t * 1.6 + i) * .15, Math.min(z, 18)); c.rotation.z = Math.sin(t * 1.3 + i) * .03; });
const mapOverlay = (t, t0, o, y = 640, s0 = .9) => { const s = backOut(t0, t0 + .3, t); if (s <= 0) return; ctx.save(); ctx.translate(W / 2, y); ctx.rotate(-.03); ctx.scale(s * s0, s * s0); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40;
  E.roundRect(-470, -320, 940, 640, 36); ctx.fillStyle = '#4a3020'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.translate(-450, -300); channel(ctx, 900, 600, o); ctx.restore(); };

// A — HOOK: "Una decisión equivocada pudo cambiar el destino de una guerra... y todo dependía de un solo hombre."
const A2 = CUT(1), tDec = T(0, 'decisión'), tGue = T(0, 'guerra'), tSol = T(0, 'solo'), tHom = T(0, 'hombre');
S(0, A2, 'WR', 'room', (t, lt) => {
  only(WR, gen); drawMaps({ fake: ss(.2, 1.2, t), q: true }); const spot = ss(tSol - .2, tHom, t);
  R.lampLight.intensity = lerp(4, .3, spot); hang.intensity = lerp(0, 9, spot);
  gen.set(0, 0, .8); gen.draw({ face: t > tHom ? 'stern' : t > tGue ? 'think' : 'smug', facing: 1, look: [0, -.8], armL: [40, 60], armR: [-40, -60], lean: t < tHom ? 8 : 0, blink: E.blinkAt(t, 2), squash: shake(t, .1, .07, .3) });
  const k = easeOut(0, A2, t); E.cam(v3(lerp(.8, .2, k), lerp(3.2, 2.4, k), lerp(5.4, 4.2, k)), v3(0, 1.3, .2), 42, t > tHom ? 3 : 0);
  lens = { focus: 4.4, blur: 8, sat: lerp(1, .8, spot) };
  fx = (t) => {
    if (t < .15) E.flash(1 - t / .15);
    TK.title(t, ['EL ENGAÑO QUE', 'CAMBIÓ LA', 'GUERRA'], tSol - .3, ['#ffffff', '#ffd23f', '#ff5a5a'], 280, 110);
    if (t > tSol - .3) { const gr = ctx.createRadialGradient(W / 2, 900, 160, W / 2, 900, 760); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${.8 * spot})`); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); }
    if (t > tHom) TK.sticker('1 HOMBRE', W / 2, 360, 120, '#ffd23f', tHom, t, -.06);
  };
});
// B — "Durante la Segunda Guerra Mundial, los Aliados preparaban … el desembarco de Normandía.": landing craft fleet at dawn
const B2 = CUT(2), tSeg = T(1, 'segunda'), tAli = T(1, 'aliados'), tImp = T(1, 'importantes'), tNor = T(1, 'normandía');
S(A2, B2, 'CO', 'dawn', (t, lt) => {
  only(CO, ally, ally2); dune.visible = bunker.visible = true; water.userData.wave(t, .8); moveCrafts(t, 0, .2);
  crafts[0].position.set(.4, Math.sin(t * 1.6) * .15, 6); crafts[0].rotation.set(0, 0, Math.sin(t * 1.3) * .03);
  ally.set(-.3, crafts[0].position.y + 1.0, 6.4, -10); ally.draw({ face: t > tImp ? 'stern' : 'smile', facing: 1, armL: t > tAli ? [160, 10] : [20, 20], armR: [-20, -20], blink: E.blinkAt(t, 1) });
  ally2.set(1.1, crafts[0].position.y + 1.0, 5.6, -10); ally2.draw({ face: 'grin', facing: -1, armL: [20, 20], armR: [-160, -10], blink: E.blinkAt(t, 3) });
  const wide = t > tImp - .1, k = sss(A2, tImp, t), k2 = sss(tImp, B2, t);
  if (!wide) E.cam(v3(lerp(-1.2, -.4, k), lerp(3.0, 2.7, k), lerp(11.5, 10.2, k)), v3(.4, 1.9, 6), 42, 0);
  else E.cam(v3(lerp(-14, -8, k2), lerp(9, 7, k2), lerp(24, 20, k2)), v3(0, 0, -15), 44, -2);
  lens = wide ? { focus: 30, blur: 2 } : { focus: 4.4, blur: 7 };
  fx = (t) => {
    if (t > tSeg) TK.stampYear('1944', W / 2, 320, tSeg, t);
    if (t > tNor) mapOverlay(t, tNor - .05, { real: ss(tNor, tNor + .6, t) }, 640, .95);
    if (t > tNor + .3) TK.stamp('6 · JUNIO', W / 2, 1060, 80, tNor + .3, t, .05, '#2a4aa0');
  };
});
// C — "Pero había un problema: los alemanes esperaban una invasión en otro lugar.": lookouts at the bunker scan the WRONG way
const C3 = CUT(3), tPro = T(2, 'problema'), tAle = T(2, 'alemanes'), tOtr = T(2, 'otro');
S(B2, C3, 'CO', 'grey', (t, lt) => {
  only(CO, ger, ger2); dune.visible = bunker.visible = true; water.userData.wave(t, 1); crafts.forEach(c => c.position.set(0, -50, 0));
  ger.set(4.2, 2.62, 25.6, 2.6); ger.draw({ face: 'stern', facing: 1, armL: [70, 80], armR: [-20, -20], extra: binoc, blink: false });
  ger2.set(6.2, 2.62, 25.0, 2.6); ger2.draw({ face: t > tOtr ? 'smug' : 'neutral', facing: 1, look: [1, 0], armL: t > tOtr ? [100, -10] : [20, 20], armR: [-20, -20], blink: E.blinkAt(t, 2) });
  const k = sss(B2, C3, t); E.cam(v3(lerp(3.6, 4.4, k), 3.9, lerp(31.5, 30.2, k)), v3(5.2, 3.6, 25.3), 42, 0);
  lens = { focus: 8, blur: 6 };
  fx = (t) => {
    if (t > tPro) TK.sticker('¡PROBLEMA!', W / 2, 330, 110, '#ff5a5a', tPro, t, -.06);
    if (t > tOtr) { const [sx, sy] = TK.toScreen(6.2, 5, 25); E.bigText('→ CALAIS', sx - 40, sy - 80, 70, { scale: backOut(tOtr, tOtr + .25, t), color: '#ffd23f', stroke: INK, rot: -.05 }); }
  };
});
// D1 — "Los Aliados utilizaron engaños, información falsa y estrategias…": inflatable tanks pumped up in a field
const tEng = T(3, 'engaños'), tInf = T(3, 'información'), tFal = T(3, 'falsa'), tEst = T(3, 'estrategias'), tConv = T(3, 'convencer'), tHit = T(3, 'hitler');
S(C3, tConv - .12, 'FI', 'day', (t, lt) => {
  only(FI, ally, ally2);
  tanks.forEach((tk, i) => inflate(tk, easeOut(C3 + i * .45, C3 + i * .45 + 1.1, t), t));
  ally.set(-.2, 0, 3.6); ally.draw({ face: 'grin', facing: 1, armL: [70, 70 + Math.sin(t * 14) * 25], armR: [-20, -20], extra: pump, bob: Math.abs(Math.sin(t * 7)) * .15, blink: E.blinkAt(t, 1) });
  ally2.set(2.0, 0, 3.0); ally2.draw({ face: t > tInf ? 'smug' : 'content', facing: -1, armL: [70, 70], armR: [-20, -20], extra: t > tInf ? paper : null, mouthOpen: t > tInf && t < tEst ? .5 + .5 * Math.sin(t * 20) : 0, blink: E.blinkAt(t, 4) });
  const k = sss(C3, tConv, t); E.cam(v3(lerp(-.6, 1.2, k), lerp(2.6, 2.2, k), lerp(10.5, 8.6, k)), v3(.9, 1.3, 2), 42, 0);
  lens = { focus: 6.8, blur: 6 };
  fx = (t) => {
    if (t > tEng) TK.sticker('¡TANQUES INFLABLES!', W / 2, 320, 84, '#ffd23f', tEng, t, -.05);
    if (t > tInf) { const s = backOut(tInf, tInf + .25, t); ctx.save(); ctx.translate(W / 2 + 120, 640); ctx.rotate(.05); ctx.scale(s, s); E.roundRect(-300, -150, 600, 300, 20); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
      TK.text(ctx, 'MENSAJE SECRETO', 0, -100, 40, '#2a4aa0'); TK.text(ctx, 'ATACAREMOS', 0, -20, 66, INK); TK.text(ctx, 'EN CALAIS', 0, 60, 66, '#e0261c'); ctx.restore();
      if (t > tFal) TK.stamp('FALSO', W / 2 + 160, 760, 90, tFal, t, -.15); }
  };
});
// D2 — "…para convencer a Hitler de que el ataque principal ocurriría en el paso de Calais.": the commander reads the report and points at Calais
const D4 = CUT(4), tAta = T(3, 'ataque'), tCal = T(3, 'calais');
S(tConv - .12, D4, 'WR', 'room', (t, lt) => {
  only(WR, gen); R.lampLight.intensity = 4; hang.intensity = 4; drawMaps({ fake: ss(tAta, tCal + .3, t) });
  gen.set(-.1, 0, .9); gen.draw({ face: t > tCal ? 'grin' : 'smug', facing: 1, look: [.5, -.6], armL: t > tCal ? [110, 0] : [60, 70], armR: [-20, -20], extra: t < tCal ? paper : null, blink: E.blinkAt(t, 3) });
  const k = sss(tConv, D4, t); E.cam(v3(lerp(-1.4, -.6, k), lerp(2.0, 3.2, k), lerp(5.4, 4.6, k)), v3(lerp(-.2, .3, k), lerp(1.5, 1.6, k), lerp(.5, -.2, k)), 44, 0);
  lens = { focus: 4.6, blur: 7 };
  fx = (t) => { if (t > tHit) TK.sticker('¡CREÍDO!', W / 2 - 220, 330, 96, '#ffd23f', tHit + .3, t, -.1); if (t > tCal) TK.stamp('CALAIS', W / 2 + 160, 520, 100, tCal, t, .1); };
});
// E — "Los alemanes mantuvieron fuerzas esperando allí, mientras el desembarco real se desarrollaba en Normandía.": bored guards at Calais vs. the real landing
const E5 = CUT(5), tEsp = T(4, 'esperando'), tMie = T(4, 'mientras'), tReal = T(4, 'real'), tNor2 = T(4, 'normandía');
S(D4, tMie - .1, 'CO', 'grey', (t, lt) => {   // Calais: waiting… and waiting
  only(CO, ger, ger2); dune.visible = bunker.visible = true; water.userData.wave(t, .6); crafts.forEach(c => c.position.set(0, -50, 0));
  ger.set(4.4, 2.62, 25.6, 2.6); ger.draw({ face: t > tEsp ? 'sleep' : 'neutral', facing: 1, armL: [10, 10], armR: [-10, -10], squash: t > tEsp ? Math.sin(t * 3) * .02 : 0, blink: false });
  ger2.set(6.0, 2.62, 25.0, 2.6); ger2.draw({ face: 'sad', facing: -1, armL: [20, 20], armR: [-20, -20], headTilt: 10, blink: E.blinkAt(t, 5) });
  E.cam(v3(3.0, 3.6, 31.5 - lt * .3), v3(5.2, 3.4, 25.2), 42, 0); lens = { focus: 6.4, blur: 7, sat: .7 };
  fx = (t) => { TK.text(ctx, 'CALAIS', W / 2, 330, 90, '#ffffff', { stroke: 14 }); TK.thought('clock', W / 2 + 200, 560, .9, t * 4); if (t > tEsp) TK.sticker('Zzz', W / 2 - 230, 600, 100, '#ffffff', tEsp, t, -.1); };
});
S(tMie - .1, E5, 'CO', 'dawn', (t, lt) => {   // Normandy: ramps drop, the real landing
  only(CO, ally); dune.visible = bunker.visible = false; water.userData.wave(t, .8); moveCrafts(t, .5, .9);
  crafts.forEach((c, i) => { c.userData.ramp.rotation.x = lerp(0, 1.2, ss(tReal + i * .1, tReal + i * .1 + .5, t)); c.userData.ramp.position.y = lerp(.5, .2, ss(tReal, tReal + .5, t)); });
  ally.set(-.3 + (t - tMie) * .4, .1, 23); ally.draw(Object.assign(E.runPose(t, 1.4), { face: 'stern', facing: 1, blink: false }));
  const k = sss(tMie, E5, t); E.cam(v3(lerp(-2.4, -1, k), lerp(3.2, 2.6, k), lerp(31.5, 30, k)), v3(.3, 1.3, 16), 44, 0);
  lens = { focus: 7, blur: 5 };
  fx = (t) => { TK.text(ctx, 'NORMANDÍA', W / 2, 330, 90, '#ffd23f', { stroke: 14 }); if (t > tNor2) mapOverlay(t, tNor2 - .05, { fake: 1, real: ss(tNor2, tNor2 + .5, t) }, 760, .8); };
});
// F — "Una operación de engaño que ayudó a cambiar el rumbo de la guerra.": the inflatable tank deflates, operation name
const tOpe = T(5, 'operación'), tCam = T(5, 'cambiar'), tGue2 = T(5, 'guerra');
S(E5, END, 'FI', 'day', (t, lt) => {
  only(FI, ally); tanks.forEach((tk, i) => inflate(tk, i === 1 ? 1 - easeOut(tOpe + .3, tCam, t) : 1, t));
  ally.set(1.2, 0, 2.2); ally.draw({ face: t > tCam ? 'grin' : 'smug', facing: -1, armL: t > tGue2 ? [160, 10] : [20, 20], armR: t > tGue2 ? [-160, -10] : [-20, -20], blink: E.blinkAt(t, 2) });
  const k = sss(E5, END, t); E.cam(v3(lerp(2.6, 1.8, k), 2.2, lerp(9.5, 7.6, k)), v3(.8, 1.3, 0.6), 42, 0);
  lens = { focus: 8, blur: 5 };
  fx = (t) => {
    if (t > tOpe + .3 && t < tCam + .3) TK.sticker('PFFFF…', W / 2 - 200, 620, 90, '#ffffff', tOpe + .3, t, -.1);
    if (t > tOpe) TK.stamp('OPERACIÓN FORTITUDE', W / 2, 330, 72, tOpe, t, -.06, '#2a4aa0');
    if (t > tGue2) TK.sticker('¡ENGAÑO MAESTRO!', W / 2, 1500, 84, '#ffd23f', tGue2, t, .04);
  };
});

E.run({
  duration: END, sets: { WR, CO, FI }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, 0), shot.set === 'WR' ? 12 : 40); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.3); if (t > END - .35) E.flash((t - (END - .35)) / .35, '0,0,0'); },
  caption: (t) => L.drawWord(WD, t, 1215),
});
