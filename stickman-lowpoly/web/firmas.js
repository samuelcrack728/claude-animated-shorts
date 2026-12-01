// CÓMO CARGAR FIRMAS — versión cartoon 3D: personajes 2D en una plaza pintada de pueblo antioqueño,
// junto a un celular gigante que muestra las pantallas reales (recreadas, datos de ejemplo).
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as U from './firmas_ui.js';
import { Toon, CARD_LAYER } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, clamp, shake, ctx, W, H } = E;
await L.loadFont();
const { WD, T, SEG, CUT, END } = await K.timing('firmas');
const TL = U.makeTimeline({ T, SEG });

// ---------- plaza set ----------
const P = new THREE.Group();
P.add(L.terrain(500, 150, '#5aa64a', 2.4, 'grass', { flatR: 22, freq: .03, scale: .5, rough: .6 }));
const plaza = L.pmesh(new THREE.PlaneGeometry(30, 22), L.paint('#cdb79a', 'stone', { scale: .35, rough: .6 }), false); plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, .02, -4); P.add(plaza);
function casa(w, wall, trim, seed) { // colonial house: plaster walls, coloured doors/windows, wooden balcony, tile roof
  const g = new THREE.Group();
  const b = L.rbox(w, 5.4, 4, .1, wall, 'plaster', { scale: .6 }); b.position.y = 2.7; g.add(b);
  const rf = L.pmesh(new THREE.CylinderGeometry(2.6, 2.6, w + .6, 3, 1), L.paint('#b8563a', 'tiles', { scale: .7, rough: .6 }));
  rf.rotation.z = Math.PI / 2; rf.rotation.x = Math.PI / 2; rf.scale.set(1, 1, .45); rf.position.y = 5.4 + .55; g.add(rf);
  for (let i = 0; i < Math.round(w / 2.2); i++) {
    const x = -w / 2 + 1.1 + i * 2.2;
    const d = L.pbox(.9, 1.9, .08, trim, 'wood'); d.position.set(x, .95, 2.02); g.add(d);
    const wn = L.pbox(.8, 1.1, .08, trim, 'wood'); wn.position.set(x, 3.6, 2.02); g.add(wn);
  }
  const bal = L.pbox(w - .4, .12, .7, '#6b4630', 'wood'); bal.position.set(0, 3.0, 2.3); g.add(bal);
  const rail = L.pbox(w - .4, .6, .06, trim, 'wood'); rail.position.set(0, 3.35, 2.62); g.add(rail);
  g.rotation.y = seed * .05; return g;
}
for (const [x, z, w, wall, trim, s] of [[-13, -14, 6, '#f4efe4', '#2f8a4c', 1], [-6.5, -15, 6, '#f6d27a', '#b3302d', -1], [0, -15.5, 6, '#e9f0f5', '#2f6fc4', 0], [6.5, -15, 6, '#f0b8a2', '#2f8a4c', 1], [13, -14, 6, '#cfe6d2', '#c9442f', -1]]) { const c = casa(w, wall, trim, s); c.position.set(x, 0, z); P.add(c); }
const leafM = ['#3f8f3c', '#4fa046', '#2f7a3a', '#5cae4a'].map(c => L.paint(c, 'grain', { scale: 1.2 }));
function lushTree(s = 1, seed = 1) {
  const g = new THREE.Group(); E.srand(seed * 7 + 3);
  const tr = L.pmesh(new THREE.CylinderGeometry(.12 * s, .2 * s, 2.2 * s, 10), L.paint('#6b4a30', 'wood', { scale: 3 })); tr.position.y = 1.1 * s; g.add(tr);
  for (let i = 0; i < 5; i++) { const b = L.pmesh(new THREE.IcosahedronGeometry(E.rr(.7, 1.05) * s, 3), leafM[i % 4]); b.position.set(E.rr(-.7, .7) * s, E.rr(2.1, 3.0) * s, E.rr(-.6, .6) * s); g.add(b); }
  return g;
}
for (const [x, z, s] of [[-8, -7, 1.3], [8.5, -8, 1.4], [-11, -2, 1.2], [11, -1, 1.3], [-16, -8, 1.5], [16, -9, 1.5]]) { const t = lushTree(s, x + z); t.position.set(x, 0, z); P.add(t); }
for (const [x, z, s, c] of [[-60, -120, 38, '#4e9a52'], [10, -140, 46, '#3f8a4a'], [70, -115, 36, '#5aa64a'], [-20, -170, 50, '#5f9e78']]) { const m = L.rockMass(s, c, 'grass', { sy: .7, seed: x, rough: .3, scale: .2 }); m.position.set(x, -4, z); P.add(m); }
// bench + flower pots
const bench = L.rbox(2.4, .15, .6, .05, '#7a4c2e', 'wood'); bench.position.set(-4.5, .5, -4); P.add(bench);
for (const x of [-5.4, -3.6]) { const l = L.pbox(.12, .5, .5, '#3a3138', 'metal'); l.position.set(x, .25, -4); P.add(l); }
for (const [x, z, c] of [[4.6, -3.5, '#e8453c'], [5.4, -4.2, '#ffc23a'], [-6.4, -3.4, '#d86ab0']]) {
  const pot = L.pmesh(new THREE.CylinderGeometry(.35, .28, .55, 14), L.paint('#b8653a', 'plaster')); pot.position.set(x, .28, z); P.add(pot);
  const fl = L.pmesh(new THREE.IcosahedronGeometry(.4, 2), L.paint(c, 'grain')); fl.position.set(x, .75, z); fl.scale.y = .7; P.add(fl);
}

// ---------- giant phone ----------
const PX = .9, PY = 2.85, PZ = -1.6, SWm = 2.1, SHm = SWm * U.SH / U.SW;
const phone = new THREE.Group(); phone.position.set(PX, PY, PZ); P.add(phone);
const body = L.rbox(SWm + .26, SHm + .3, .24, .1, '#171a24', 'metal', { rough: .35 }); phone.add(body);
const stand = L.rbox(1.2, .3, .9, .08, '#2a2e3a', 'metal'); stand.position.set(0, -SHm / 2 - .3, .1); phone.add(stand);
const sc = document.createElement('canvas'); sc.width = 660; sc.height = Math.round(660 * U.SH / U.SW); const sg = sc.getContext('2d');
const stex = new THREE.CanvasTexture(sc); stex.colorSpace = THREE.SRGBColorSpace; stex.anisotropy = 8;
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SWm, SHm), new THREE.MeshBasicMaterial({ map: stex, toneMapped: false, fog: false }));
screen.position.z = .125; screen.layers.set(CARD_LAYER); screen.renderOrder = 2; phone.add(screen);
const sw = (lx, ly) => v3(PX + (lx / U.SW - .5) * SWm, PY - (ly / U.SH - .5) * SHm, PZ + .13);
const proj = (p) => { const q = p.clone().project(E.camera); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; };
function drawPhone(t) { sg.setTransform(sc.width / U.SW, 0, 0, sc.width / U.SW, 0, 0); U.drawScreen(sg, TL.state(t)); stex.needsUpdate = true; }

// ---------- cast ----------
const hero = new Toon({ shirt: '#f2c230', pants: '#2e3c64', hair: { color: '#2a2024', style: 'side' }, collar: '#fff1c4', pattern: 'stripes', patternColor: '#f7d66a', seed: 5 });
const lady = new Toon({ shirt: '#d8435c', pants: '#3a3340', hair: { color: '#1e1a1c', style: 'bun' }, hairPin: '#e0b040', pattern: 'vstripes', patternColor: '#f08a9a', seed: 7, build: 'stout' });
const kid = new Toon({ shirt: '#3fb3a0', pants: '#4a3b30', hair: { color: '#2a2024', style: 'bowl' }, seed: 2, build: 'kid' });
const old = new Toon({ shirt: '#6a5fc4', pants: '#3a3138', hair: { color: '#e8e8e8', style: 'side' }, hat: 'cowboy', hatColor: '#d9c08a', seed: 9 });
const cast = [hero, lady, kid, old]; cast.forEach(c => P.add(c.group));
const only = (...vis) => cast.forEach(c => c.group.visible = vis.includes(c));

const ENV = { sunny: { skyTop: '#3a8ee6', skyBot: '#d8ecff', fog: ['#cfe6f5', 80, 420], hemiSky: '#cfe4ff', hemiGround: '#6d8a4a', hemiI: 1.2, sunI: 2.9, sunColor: '#fff0d4', sunDir: [-.7, 1, .8], exposure: 1.0, tint: '#fff6ea' } };

// ---------- 2D overlays ----------
let lens = {}, fx = () => {}, capY = 1215, handOn = false;
function confetti(t, t0) {
  if (t < t0 || t > t0 + 3) return; E.srand(77); const cols = ['#ffc23a', '#e8453c', '#3b8cf5', '#3fb3a0', '#d86ab0', '#ffffff'];
  for (let i = 0; i < 90; i++) {
    const x0 = E.rr(0, W), vy = E.rr(500, 900), sp = E.rr(-3, 3), dt = t - t0 - E.rr(0, .5); if (dt < 0) continue;
    const x = x0 + Math.sin(dt * 3 + i) * 40, y = -40 + dt * vy;
    ctx.save(); ctx.translate(x, y); ctx.rotate(dt * sp * 3); ctx.fillStyle = cols[i % 6]; ctx.fillRect(-9, -15, 18, 30); ctx.restore();
  }
}
function bubble(x, y, s, a = 1) { // generic green chat bubble
  if (s <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, 0, 60, 0, 7); ctx.moveTo(-34, 44); ctx.lineTo(-56, 72); ctx.lineTo(-8, 56); ctx.fillStyle = '#25d366'; ctx.fill();
  ctx.lineWidth = 8; ctx.strokeStyle = '#1c1519'; ctx.stroke();
  ctx.fillStyle = '#fff'; for (const dx of [-22, 0, 22]) { ctx.beginPath(); ctx.arc(dx, 0, 8, 0, 7); ctx.fill(); }
  ctx.restore();
}
const headPt = (c, dy = 2.1) => v3(c.sprite.position.x, c.sprite.position.y + dy * (c.o.build === 'kid' ? .64 : 1), c.sprite.position.z);

// ---------- shots ----------
const shots = []; const S = (a, b, update) => shots.push({ a, b, set: 'P', env: ENV.sunny, update });
const point = (c, t, ph = 0, o = {}) => c.draw(Object.assign({ face: 'smile', facing: 1, armL: [118 + Math.sin(t * 3 + ph) * 4, -8], armR: [-14, -12], blink: E.blinkAt(t, ph * 3 + 1) }, o));
// close-up on the screen, following a logical focus-y
function closeUp(t, fy, o = {}) {
  const p = sw(U.SW / 2, fy), d = o.d ?? 5.6;
  E.cam(v3(p.x + (o.dx ?? -.25), p.y + .15, PZ + d), v3(p.x, p.y - .35, PZ), 40, o.roll ?? 0);
  lens = { focus: d, blur: 0 }; capY = 1730; handOn = true;
}
const segLerp = (t, pts) => { let y = pts[0][1]; for (let i = 1; i < pts.length; i++) y = lerp(y, pts[i][1], sss(pts[i][0] - .35, pts[i][0] + .25, t)); return y; };

// 0 — wide: plaza, hero waves next to the giant phone
S(0, CUT(1), (t, lt) => {
  only(hero); handOn = false; capY = 1215;
  hero.set(-.75, 0, 1.1); hero.draw({ face: 'happy', facing: 1, look: 1, armL: [150 + Math.sin(t * 9) * 18, 20], armR: [-12, -10], blink: E.blinkAt(t, 1), bob: Math.abs(Math.sin(t * 4.5)) * .25 });
  const k = easeOut(0, CUT(1), lt);
  E.cam(v3(lerp(-.2, .2, k), lerp(1.7, 1.8, k), lerp(9.2, 8.2, k)), v3(.3, 2.45, -1), 44, 0);
  lens = { focus: lerp(8.1, 7.1, k), blur: 7 };
  fx = (t) => { if (t > T(0, 'firma') - .05) E.bigText('¡TU FIRMA CUENTA!', W / 2, 300, 96, { scale: backOut(T(0, 'firma') - .05, T(0, 'firma') + .25, t), color: '#ffd23a' }); };
});
// 1a — hero walks up and points at the phone
const tEsc = T(1, 'escribe') - .15;
S(CUT(1), tEsc, (t, lt) => {
  only(hero); handOn = false; capY = 1215;
  const k = easeOut(0, tEsc - CUT(1), lt);
  hero.set(lerp(-2.2, -.55, k), 0, .4); point(hero, t, 0, { face: 'grin', ...(k < .9 ? E.walkPose(t, 1.3) : {}), armL: k < .9 ? E.walkPose(t, 1.3).armL : [118, -8] });
  E.cam(v3(-.3, 1.9, lerp(7.6, 6.6, k)), v3(.3, 2.6, -1.2), 44, 0);
  lens = { focus: 6.4, blur: 8 }; fx = () => {};
});
// 1b..3 — close-ups following the form
const fy1 = [[tEsc, 880]], fy2 = [[CUT(2), 830], [T(2, 'teléfono'), 960], [T(2, 'municipio'), 1250], [CUT(3), 1250], [T(3, 'registrarme') - .1, 1370]];
S(tEsc, CUT(2), (t) => { only(); closeUp(t, segLerp(t, fy1)); fx = () => {}; });
const tWin = T(3, 'empezar') + .45;
S(CUT(2), tWin, (t) => { only(); closeUp(t, segLerp(t, fy2)); fx = () => {}; });
// 4 — "¡Listo!": hero celebrates, the phone shows the panel; Laura... (the visitor) walks in
const tLady = T(4, 'cargar') - .4;
S(tWin, CUT(5), (t, lt) => {
  only(hero, lady); handOn = false; capY = 1215;
  const j = Math.abs(Math.sin((t - tWin) * 6)) * (1 - ss(tWin + 1.2, tWin + 1.6, t));
  hero.set(-.7, j * .5, 1.0); hero.draw({ face: 'grin', facing: 1, armL: [160, 15], armR: [-160, -15], squash: 0, blink: E.blinkAt(t, 2), bob: 0 });
  const w = easeOut(tLady, tLady + 1.6, t);
  lady.set(lerp(3.6, 1.55, w), 0, 1.0); lady.draw({ face: 'smile', facing: -1, ...(w < .95 && t > tLady ? E.walkPose(t, 1.2) : {}), blink: E.blinkAt(t, 5) });
  const k = easeOut(0, 2.5, lt);
  E.cam(v3(.4, lerp(1.7, 1.9, k), lerp(8.0, 8.8, k)), v3(.4, 2.35, -1), 44, shake(t, tWin, .25, .4));
  lens = { focus: 7.5, blur: 7 };
  fx = (t) => { confetti(t, tWin); };
});
// 5 — close-up: typing the visitor's data and saving
const fy5 = [[CUT(5), 760], [T(5, 'nombre'), 900], [T(5, 'municipio'), 1150], [T(5, 'teléfono'), 1250], [T(5, 'guardar') - .2, 1450]];
const tSv = T(5, 'guardar') + .55;
S(CUT(5), tSv, (t) => { only(); closeUp(t, segLerp(t, fy5)); fx = () => {}; });
// 6 — counter +1: close-up on the top card
S(tSv, CUT(7), (t) => {
  only(); closeUp(t, segLerp(t, [[tSv, 1100], [T(6, 'suma') - .2, 560]]));
  const pop = T(6, 'suma');
  fx = (t) => { if (t > pop) { const q = proj(sw(560, 355)); E.bigText('+1', q[0] + 150, q[1] - 40, 170, { scale: backOut(pop, pop + .3, t), color: '#3ddc6a' }); } };
});
// 7a — close-up: copy the referral link
const tShare = T(7, 'compartes') - .1;
S(CUT(7), tShare, (t) => { only(); closeUp(t, 560); fx = () => {}; });
// 7b — wide: chat bubbles fly from the phone to the neighbours
S(tShare, CUT(8), (t, lt) => {
  only(hero, kid, old); handOn = false; capY = 1215;
  hero.set(-.5, 0, 1.2); hero.draw({ face: 'smug', facing: 1, armL: [118, -8], blink: E.blinkAt(t, 2) });
  kid.set(-1.7, 0, .3); kid.draw({ face: t > tShare + .9 ? 'happy' : 'neutral', facing: 1, armL: [40, 40], blink: E.blinkAt(t, 4) });
  old.set(2.2, 0, -.1); old.draw({ face: t > tShare + 1.1 ? 'grin' : 'neutral', facing: -1, armL: [40, 40], blink: E.blinkAt(t, 7) });
  const k = easeOut(0, CUT(8) - tShare, lt);
  E.cam(v3(.3, 1.9, lerp(10.4, 9.6, k)), v3(.3, 2.4, -1), 46, 0);
  lens = { focus: 8.8, blur: 5 };
  fx = (t) => {
    const src = proj(sw(550, 450));
    [[kid, .0], [old, .25], [hero, .5]].forEach(([c, d]) => {
      const p = ss(tShare + d, tShare + d + .8, t); if (p <= 0) return;
      const dst = proj(headPt(c, c === hero ? 2.3 : 2.2)); const x = lerp(src[0], dst[0], p), y = lerp(src[1], dst[1], p) - Math.sin(p * Math.PI) * 220;
      bubble(x, y, backOut(tShare + d, tShare + d + .3, t) * (c === hero ? .0 : .9));
    });
    if (t > T(7, 'whatsapp') - .05) E.bigText('¡COMPÁRTELO!', W / 2, 300, 92, { scale: backOut(T(7, 'whatsapp') - .05, T(7, 'whatsapp') + .25, t), color: '#3ddc6a' });
  };
});
// 8 — everybody cheers: ¡súmate!
S(CUT(8), END, (t, lt) => {
  only(hero, lady, kid, old); handOn = false; capY = 1215;
  const j = (ph) => Math.abs(Math.sin(t * 5.5 + ph)) * .35;
  hero.set(-.5, j(0), 1.3); hero.draw({ face: 'grin', facing: 1, armL: [165, 10], armR: [-165, -10], blink: E.blinkAt(t, 1) });
  lady.set(1.5, j(1), 1.1); lady.draw({ face: 'happy', facing: -1, armL: [160, 10], armR: [-150, -10], blink: E.blinkAt(t, 3) });
  kid.set(-1.6, j(2), .5); kid.draw({ face: 'happy', facing: 1, armL: [160, 10], armR: [-160, -10], blink: E.blinkAt(t, 5) });
  old.set(2.4, j(.5), .1); old.draw({ face: 'grin', facing: -1, armL: [150, 10], blink: E.blinkAt(t, 6) });
  const k = easeOut(0, 2.4, lt);
  E.cam(v3(.4, lerp(2.0, 1.8, k), lerp(11, 9.6, k)), v3(.4, 2.4, -1), 46, 0);
  lens = { focus: 8.4, blur: 6 };
  fx = (t) => { confetti(t, CUT(8) + .1); E.bigText('¡SÚMATE!', W / 2, 320, 130, { scale: backOut(CUT(8), CUT(8) + .3, t), color: '#ffd23a' }); };
});

E.run({
  duration: END, sets: { P }, shots, words: WD,
  render: (t) => { E.aimSun(v3(0, 0, -3), 30); L.tint(ENV.sunny.tint); drawPhone(t); L.render(lens); },
  overlay: (t) => {
    fx(t);
    if (handOn) { const f = TL.finger(t); const q = proj(sw(f.x, f.y)); const s0 = proj(sw(0, 0)), s1 = proj(sw(U.SW, 0)); U.drawHand(ctx, q[0], q[1], (s1[0] - s0[0]) / U.SW * 1.05, f.press, f.vis); }
  },
  caption: (t) => L.drawWord(WD, t, capY),
});
