// ¿QUÉ PASARÍA SI LA FRICCIÓN DESAPARECIERA SOLO 5 SEGUNDOS? — guion del usuario (2026-12-14), cartoon 3D, cuerpo v2
// con ropa variada (castLooks), cámara y grado RicksClips medidos, narrador Jorge, 60 fps. Avenida de rascacielos
// (pies que resbalan, deslizarse sin control, autos que no frenan, el frenazo de golpe), un taller (tornillos que
// giran solos, clavos que saltan), la sala (muebles, platos y personas resbalando al punto más bajo).
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as HK from './histkit.js';
import * as SPK from './space.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
const { T, CUT, SEG, END, WD } = await K.timing('friccion');

// ---------- STREET (rascacielos) ----------
const CT = TK.city({ kind: 'rascacielos', seed: 5 }); const ST = CT.G;
const wheelsOf = (car) => { const w = []; car.traverse(m => { const p = m.geometry?.parameters; if (m.isMesh && p && p.radiusTop === .4) w.push(m); }); return w; };
const mkCar = (c, x, z) => { const m = X.makeCar(c); m.position.set(x, 0, z); m.rotation.y = Math.PI / 2; ST.add(m); m.userData.wheels = wheelsOf(m); return m; };
const carA = mkCar('#e8453c', -10, 2), carB = mkCar('#ffc23a', -22, -2), carC = mkCar('#3a7fd8', 6, 2.2);
const hydrant = L.rbox(.35, .8, .35, .08, '#e8263a', 'metal'); hydrant.position.set(4, .65, -5); ST.add(hydrant);
const stOb = []; // aftermath clutter (sofa in the street, boxes)
{ const so = L.rbox(2.2, .7, .9, .12, '#7a3a8a', 'grain'); so.position.set(1.5, .6, 1); so.rotation.y = .5; ST.add(so); stOb.push(so);
  for (let i = 0; i < 5; i++) { const b = L.rbox(.6, .5, .6, .05, ['#c8a070', '#e8c890'][i % 2], 'grain'); b.position.set(-2 + i * 1.3, .3, -2 + (i % 2) * 2.5); b.rotation.y = i; ST.add(b); stOb.push(b); } }
const clutter = (on) => { stOb.forEach(o => o.visible = on); hydrant.visible = true; };
// ---------- WORKSHOP (plank with screws and nails) ----------
const WS = new THREE.Group();
{ const wall = L.pbox(14, 8, .2, '#c89a6a', 'wood', { scale: .6 }); wall.position.set(0, 3, -1.2); WS.add(wall); const fl = L.pbox(14, .2, 10, '#8a6a4a', 'wood'); fl.position.y = -.1; WS.add(fl);
  const bench = L.rbox(4, .2, 1.4, .05, '#a87a4a', 'wood'); bench.position.set(0, .95, 0); WS.add(bench); }
const plank = L.rbox(2.6, .5, .12, .03, '#e8b878', 'wood', { scale: 2 }); plank.position.set(0, 1.5, -.9); WS.add(plank);
const steel = L.paint('#c8ccd4', 'metal', { metal: .8, rough: .25 });
const screws = [], nails = [];
for (let i = 0; i < 4; i++) { const g = new THREE.Group(); const sh = L.pmesh(new THREE.CylinderGeometry(.025, .018, .28, 12), steel); sh.rotation.x = Math.PI / 2; sh.position.z = -.14; g.add(sh);
  const head = L.pmesh(new THREE.CylinderGeometry(.06, .05, .03, 20), steel); head.rotation.x = Math.PI / 2; g.add(head);
  const slot = L.pbox(.1, .016, .01, '#3a3a40', 'grain'); slot.position.z = .017; g.add(slot); const slot2 = slot.clone(); slot2.rotation.z = Math.PI / 2; g.add(slot2);
  g.scale.setScalar(2.2); g.position.set(-.9 + i * .6, 1.62, -.83); WS.add(g); screws.push(g); }
for (let i = 0; i < 5; i++) { const g = new THREE.Group(); const sh = L.pmesh(new THREE.CylinderGeometry(.012, .012, .3, 8), steel); sh.rotation.x = Math.PI / 2; sh.position.z = -.15; g.add(sh);
  const head = L.pmesh(new THREE.CylinderGeometry(.035, .035, .012, 14), steel); head.rotation.x = Math.PI / 2; g.add(head); g.scale.setScalar(2.2); g.position.set(-1.0 + i * .5, 1.38, -.83); WS.add(g); nails.push(g); }
const hammer = new THREE.Group(); { const hd = L.rbox(.12, .12, .34, .03, '#5a5e68', 'metal'); hammer.add(hd); const hn = L.rbox(.05, .5, .05, .02, '#a86a3a', 'wood'); hn.position.y = -.28; hammer.add(hn); } hammer.position.set(1.4, 1.12, .2); hammer.rotation.z = 1.3; WS.add(hammer);
// ---------- LIVING ROOM (furniture, plates, people) ----------
const RO = TK.room({ wall: '#f2c66a', wall2: '#e8b85a', floor: '#9a6a4a', door: '#3a5a8a', lampI: 7 }); const SALA = RO.G; RO.bed.visible = false;
const sofa = new THREE.Group(); { const b = L.rbox(2.2, .45, .9, .12, '#3a7fd8', 'grain'); b.position.y = .32; sofa.add(b); const bk = L.rbox(2.2, .7, .28, .12, '#2f6ac0', 'grain'); bk.position.set(0, .8, -.36); sofa.add(bk); } SALA.add(sofa);
const table = new THREE.Group(); { const top = L.rbox(1.4, .08, .8, .03, '#c8925a', 'wood'); top.position.y = .75; table.add(top); for (const [x, z] of [[-.6, -.32], [.6, -.32], [-.6, .32], [.6, .32]]) { const l = L.rbox(.07, .72, .07, .02, '#8a5a34', 'wood'); l.position.set(x, .36, z); table.add(l); } } SALA.add(table);
const plates = []; for (let i = 0; i < 4; i++) { const p = L.pmesh(new THREE.CylinderGeometry(.16, .12, .03, 24), L.paint('#f8f6f0', 'grain', { rough: .2 })); SALA.add(p); plates.push(p); }
const chair = L.rbox(.5, .9, .5, .05, '#e8453c', 'grain'); SALA.add(chair);
const tvb = L.rbox(1.1, .65, .08, .03, '#1c1e26', 'metal'); SALA.add(tvb);
const salaLay = (k) => { // k = 0 in place … 1 all piled in the low corner (x≈2.2, z≈1.4)
  const to = (x0, z0, x1, z1, r) => [lerp(x0, x1, k), lerp(z0, z1, k), r * k];
  let [x, z, r] = to(-1.2, -1.6, 1.4, 1.0, .5); sofa.position.set(x, 0, z); sofa.rotation.y = r;
  [x, z, r] = to(.6, -.3, 2.1, .2, -.8); table.position.set(x, 0, z); table.rotation.y = r;
  plates.forEach((p, i) => { const [px, pz] = [.3 + i * .22, -.35 + (i % 2) * .2]; p.position.set(lerp(px, 2.4 + i * .1, k), lerp(.8, .05, ss(.4, .8, k)), lerp(pz, 1.6 - i * .15, k)); p.rotation.z = k * (i - 1.5) * .6; });
  [x, z, r] = to(1.6, -1.2, 2.5, -.4, 1.2); chair.position.set(x, .45, z); chair.rotation.y = r;
  tvb.position.set(lerp(-.2, 1.6, k), .9 + .0, lerp(-2.6, -1.8, k)); tvb.rotation.y = -k * .9; };

// ---------- cast (body v2, varied looks) ----------
const LK = castLooks('friccion', [{ g: 'm', hat: 1, hatKind: 'backcap' }, 'f', { g: 'm', hat: 1 }, { g: 'f', age: 'kid' }, { g: 'm', age: 'old', hat: 0 }, 'm', 'f']);
const SH = ['#ff7a1a', '#3fb39b', '#7a3ad8', '#ff5fa2', '#8a5a2a', '#1f7fd8', '#f2c230'];
const P = LK.map((lk, i) => new Toon({ shirt: SH[i], pants: ['#2a3a6a', '#3a2a3a', '#2a2f3a'][i % 3], build: i === 3 ? 'kid' : 'adult', seed: 3 + i, ...lk }));
const yo = P[0], driver = P[2];
const cast = [...P];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); if (!vis.includes(c)) X.lie(c, false); });
const hd = Q.headTop, bl = (t, s = 0) => E.blinkAt(t, s);
const walk = (t, sp = 1) => E.walkPose(t, sp);
const flail = (t) => ({ armL: [150 + Math.sin(t * 17) * 25, 30], armR: [-150 - Math.sin(t * 15) * 25, -30] });
// HUD: "SIN FRICCIÓN" badge + 5 s bar while it lasts
const tS1 = SEG(1), tS5 = T(11, 'vuelve');
const hud = (t) => { if (t < tS1 - .1 || t > tS5 + .4) return; const k = clamp((t - tS1) / (tS5 - tS1)), a = backOut(tS1 - .1, tS1 + .15, t) * (1 - ss(tS5 + .1, tS5 + .4, t));
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(W / 2, 1700); E.roundRect(-300, -46, 600, 92, 46); ctx.fillStyle = '#141a3a'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  E.roundRect(-280, -28, 560 * (1 - k), 56, 28); ctx.fillStyle = '#3ad1ff'; ctx.fill(); TK.text(ctx, 'FRICCIÓN: OFF', 0, 4, 46, '#ffffff'); ctx.restore(); };
// sneaker with a bow that unties (2D)
const shoe = (x, y, s, k, t) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = '#ff7a1a'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-260, 40); ctx.quadraticCurveTo(-250, -120, -120, -130); ctx.lineTo(40, -160); ctx.quadraticCurveTo(120, -60, 250, -10); ctx.quadraticCurveTo(300, 30, 270, 70); ctx.lineTo(-250, 70); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(-270, 60, 560, 50, 22); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 9; ctx.strokeStyle = '#ffffff'; for (let i = 0; i < 4; i++) { const yy = -120 + i * 30, xx = -60 + i * 40; ctx.beginPath(); ctx.moveTo(xx - 40, yy - 10 + k * i * 6); ctx.lineTo(xx + 40, yy + 10); ctx.stroke(); }
  // bow: loops shrink, ends fall
  const bx = -40, by = -150, lk = 1 - k; ctx.lineWidth = 10;
  if (lk > .05) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(bx + sd * 60 * lk, by - 10, 55 * lk, 30 * lk, sd * .4, 0, 7); ctx.stroke(); }
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(bx, by); ctx.bezierCurveTo(bx + sd * 30, by + 60 * (.4 + k), bx + sd * (60 + 80 * k), by + 120 * k + 40, bx + sd * (70 + 120 * k), by + 200 * k + 50 + Math.sin(t * 6 + sd) * 8 * k); ctx.stroke(); }
  ctx.restore(); };

const ENV = {
  day: { ...CT.env, day: true },
  ice: { ...CT.env, skyTop: '#5aa8e8', skyBot: '#e8f6ff', hemiSky: '#e8f6ff', tint: '#eef8ff', day: true },
  ws: { skyTop: '#4a3a2a', skyBot: '#6a5a4a', fog: null, hemiSky: '#ffe8c8', hemiGround: '#5a3a24', hemiI: 1.1, sunI: 1.8, sunColor: '#fff0d8', sunDir: [.4, .9, .8], exposure: 1.1, tint: '#fff4e8', sky: false },
  sala: { skyTop: '#3a5a8a', skyBot: '#8ab0d8', fog: null, hemiSky: '#fff0d8', hemiGround: '#6a4a34', hemiI: 1.15, sunI: 1.7, sunColor: '#fff4e0', sunDir: [.5, .9, .8], exposure: 1.12, tint: '#fff6ec', sky: false },
  space: { skyTop: '#02030a', skyBot: '#050714', stars: true, fog: null, hemiSky: '#8090d0', hemiGround: '#101020', hemiI: .7, sunI: 2.8, sunColor: '#fff0d8', sunDir: [-1, .4, .7], exposure: 1.05, tint: '#ffffff', sky: false },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => E.cam(p, l, fov, roll);
const SW = -5.8, SY = .25; // sidewalk z / height
const SP = new THREE.Group(); const earth = SPK.makeEarth(6); SP.add(earth.G);
const iceShell = new THREE.Mesh(new THREE.SphereGeometry(6.08, 64, 48), new THREE.MeshStandardMaterial({ color: '#dff4ff', roughness: .05, metalness: .2, transparent: true, opacity: 0 })); SP.add(iceShell);

// ===================== SHOTS =====================
// 0a — hook: busy avenue, people walking, cars driving. Title.
const tFri = T(0, 'fricción'), tCin = T(0, 'cinco');
S(0, tFri - .05, 'ST', 'day', (t) => {
  only(ST, yo, P[1], P[5]); clutter(false); carA.position.x = -10 + t * 8; carB.position.x = -22 + t * 7;
  yo.set(-1 + t * .5, SY, SW); yo.draw({ face: 'happy', facing: 1, ...walk(t), t }); P[1].set(2.6 - t * .4, SY, SW - .6); P[1].draw({ face: 'smile', facing: -1, ...walk(t + .3), t }); P[5].set(-3, SY, SW - 1.2); P[5].draw({ face: 'cool', facing: 1, ...walk(t + .6), t });
  cam(v3(0, 2.2, 3), v3(0, 3.2, -8), 56); lens = { focus: 8, blur: 2 };
  fx = (t) => TK.title(t, ['SIN FRICCIÓN', '5 SEGUNDOS'], tCin + 1.2, ['#ffffff', '#3ad1ff'], 300, 112);
});
// 0b — "…desapareciera solo cinco segundos?" the stopwatch slams in, everyone looks down
S(tFri - .05, CUT(1), 'ST', 'ice', (t) => {
  only(ST, yo); clutter(false); yo.set(0, SY, SW); yo.draw({ face: 'shock', facing: 1, look: [0, -.8], armL: [40, -20], armR: [-40, 20], sticker: 'exclaim', stickerK: 1, t });
  cam(v3(.3, 1.8, SW + 3.2), v3(0, 1.4, SW), 44); lens = { focus: 3.2, blur: 8 };
  fx = (t) => { Q.stopwatch(W / 2 + 250, 520, 140, '5 s', ss(tCin, CUT(1), t), tCin - .1, t, '#3a7fd8'); TK.sticker('5 s', W / 2 - 200, 500, 150, '#3ad1ff', tCin, t, -.08); };
});
// 1 — "Segundo uno: das un paso…" close on the foot stepping
const tPas = T(1, 'paso…');
S(CUT(1), CUT(2), 'ST', 'ice', (t) => {
  only(ST, yo); clutter(false); const k = ss(tPas - .2, tPas + .3, t); yo.set(k * .3, SY, SW); yo.draw({ face: 'neutral', facing: 1, legL: [-30 * (1 - k) + 25 * k, 10], legR: [10, 0], armL: [20, 10], armR: [-20, -10], t });
  cam(v3(1.1, .55, SW + 2.6), v3(.2, .3, SW), 40); lens = { focus: 2.8, blur: 10 };
  fx = (t) => { HK.secCard(1, SEG(1), t); hud(t); };
});
// 2a — "y tus pies resbalan" legs fly apart, the split
const tHie = T(2, 'hielo.'), tPla = T(2, 'planeta');
S(CUT(2), tPla - .1, 'ST', 'ice', (t) => {
  only(ST, yo); clutter(false); const k = easeOut(SEG(2), SEG(2) + .5, t); yo.set(k * 1.2, SY - k * .25, SW); yo.draw({ face: 'terror', facing: 1, legL: [80 * k, 0], legR: [-80 * k, 0], ...flail(t), sticker: 'exclaim', stickerK: 1.2, t });
  cam(v3(.4 + k, 1.5, SW + 4.2), v3(.6 + k * 1.1, 1.0, SW), 46); lens = { focus: 4.2, blur: 6 };
  fx = (t) => { hud(t); F.wind(t, .5 * k, 1); TK.sticker('¡RESBALA!', W / 2, 420, 120, '#3ad1ff', SEG(2) + .15, t, -.06); };
});
// 2b — "como si el planeta entero fuera hielo." the Earth glazes over with ice
S(tPla - .1, CUT(3), 'SP', 'space', (t) => {
  only(SP); earth.planet.rotation.y = t * .15; earth.clouds.rotation.y = t * .17; iceShell.material.opacity = .75 * ss(tPla, tHie + .2, t);
  cam(v3(6, 4, 30), v3(0, -1, 0), 44); lens = { focus: 30, blur: 0 };
  fx = (t) => { hud(t); TK.stamp('HIELO', W / 2, 360, 140, tHie, t, -.06, '#3a9ad8'); if (t > tHie) for (let i = 0; i < 5; i++) F.spark(400 + i * 90, 700 + Math.sin(i * 3) * 140, 30 + 16 * Math.sin(t * 9 + i), .8); };
});
// 3 — "Te caes, pero no te detienes." the fall, then the slide begins
const tCae = T(3, 'caes,'), tDet = T(3, 'detienes.');
S(CUT(3), CUT(4), 'ST', 'ice', (t) => {
  only(ST, yo); clutter(false); const down = ss(tCae - .1, tCae + .25, t), sl = Math.max(0, t - (tCae + .25)) * 2.2;
  X.lie(yo, down > .5, -Math.PI / 2); hydrant.visible = false; yo.set(1.2 + sl, SY + down * .32, SW); yo.draw({ face: t > tDet ? 'scream' : 'pain', facing: 1, rot: -90 * down, ...flail(t), sticker: 'dizzystars', stickerK: down, t });
  cam(v3(1.0 + sl, 1.7, SW + 4.4), v3(1.0 + sl, .15, SW), 46); lens = { focus: 4.2, blur: 6 };
  fx = (t) => { hud(t); F.pill('NO TE DETIENES', W / 2, 330, 64, '#e8263a', tDet - .2, t); E.speedLines(t, .35 * ss(tCae, tDet, t), 'h'); };
});
// 4 — "Sigues deslizándote sin control." low tracking shot along the sidewalk, past the hydrant
S(CUT(4), CUT(5), 'ST', 'ice', (t) => {
  only(ST, yo, P[1]); clutter(false); const x = -1 + (t - CUT(4)) * 3.6; X.lie(yo, true, -Math.PI / 2); yo.set(x, SY + .32, SW + .4); yo.draw({ face: 'scream', facing: 1, rot: -90, ...flail(t), t });
  P[1].set(5, SY, SW - .8); P[1].draw({ face: 'shock', facing: -1, look: [-1, -.4], armL: [120, 40], t });
  hydrant.visible = false; cam(v3(x - .2, 1.7, SW + 4.0), v3(x - .1, .4, SW + .4), 46); lens = { focus: 3, blur: 8 };
  fx = (t) => { hud(t); E.speedLines(t, .6, 'h'); TK.stamp('SIN CONTROL', W / 2, 340, 108, T(4, 'control.') - .1, t, -.06, '#ff7a1a'); };
});
// 5 — "Segundo dos: los nudos de tus zapatos se deshacen solos." the bow unties itself
const tNud = T(5, 'nudos'), tDes = T(5, 'deshacen');
S(CUT(5), CUT(6), 'ST', 'ice', (t) => {
  only(ST, yo); clutter(false); X.lie(yo, false); yo.set(0, SY, SW); yo.draw({ face: 'shock', facing: 1, look: [0, -1], armL: [30, 10], armR: [-30, -10], t });
  cam(v3(.4, .5, SW + 2.2), v3(.1, .4, SW), 40); lens = { focus: 2.2, blur: 14 };
  fx = (t) => { HK.secCard(2, SEG(5), t); hud(t); ctx.save(); ctx.fillStyle = 'rgba(10,20,40,.35)'; ctx.fillRect(0, 0, W, H); ctx.restore(); shoe(W / 2, 820, 1.2 * backOut(tNud - .3, tNud, t), ss(tDes - .1, tDes + .9, t), t);
    TK.sticker('SOLOS', W / 2 + 230, 600, 110, '#ffd23f', tDes + .2, t, .1); };
});
// 6a — "Los tornillos empiezan a girar" screws spin out of the plank by themselves
const tGir = T(6, 'girar'), tCla = T(6, 'clavos'), tMad = T(6, 'madera.');
S(CUT(6), tCla - .1, 'WS', 'ws', (t) => {
  only(WS); screws.forEach((s, i) => { const k = Math.max(0, t - tGir + .3 - i * .08); s.rotation.z = -k * 14; s.position.z = -.83 + Math.min(.28, k * .2); }); nails.forEach(n => n.position.z = -.83);
  cam(v3(.5, 1.75, .9), v3(0, 1.55, -.85), 38); lens = { focus: 1.8, blur: 12 };
  fx = (t) => { hud(t); F.pill('TORNILLOS', W / 2, 330, 64, '#5a5e68', SEG(6), t); for (const s of screws) { const [x, y] = TK.toScreen(s.position.x, s.position.y, s.position.z + .05); if (t > tGir) F.spark(x, y, 20 + 10 * Math.sin(t * 20 + x), .7); } };
});
// 6b — "y los clavos se salen de la madera." nails shoot out, the plank falls off the wall
S(tCla - .1, CUT(7), 'WS', 'ws', (t) => {
  only(WS); screws.forEach(s => { s.position.z = -.55; s.rotation.z = -t * 14; s.position.y = 1.62 - Math.max(0, t - tCla) * 2; });
  nails.forEach((n, i) => { const k = Math.max(0, t - tCla - .15 - i * .07); n.position.z = -.83 + Math.min(1.2, k * 3); n.position.y = 1.38 - k * k * 3; n.rotation.x = k * 4; });
  const f = Math.max(0, t - tMad); plank.position.y = 1.5 - f * f * 6; plank.rotation.z = f * .6;
  cam(v3(-.4, 1.6, 1.5), v3(0, 1.4, -.85), 42, shake(t, tMad, .3, .4)); lens = { focus: 2.4, blur: 8 };
  fx = (t) => { hud(t); TK.sticker('¡PLOP!', W / 2 - 220, 560, 100, '#ffd23f', tCla + .2, t, -.12); TK.stamp('CLAVOS FUERA', W / 2, 340, 96, tMad - .2, t, -.06, '#e8453c'); };
});
// 7 — "Segundo tres: los autos en movimiento no pueden frenar." driver stomps the brake, nothing
const tFre = T(7, 'frenar.');
S(CUT(7), CUT(8), 'ST', 'ice', (t) => {
  only(ST, driver); clutter(false); plank.position.y = 1.5; plank.rotation.z = 0; const x = -6 + (t - CUT(7)) * 7; carA.position.set(x, 0, 2); carA.userData.wheels.forEach(w => w.rotation.x = 0);
  carA.rotation.set(0, Math.PI / 2, 0); driver.set(x - .2, .3, 2); driver.draw({ face: t > tFre - .2 ? 'terror' : 'determined', facing: 1, legL: [85, -10], legR: [80, -10], armL: [100, 20], armR: [-100, -20], t });
  cam(v3(x + 4.5, 2.2, 9.5), v3(x + .3, 1.0, 2), 46); lens = { focus: 8.5, blur: 3 };
  fx = (t) => { HK.secCard(3, SEG(7), t); hud(t); if (t > tFre - .2) { const k = backOut(tFre - .2, tFre + .05, t); ctx.save(); ctx.translate(W / 2 + 230, 620); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 90, 0, 7); ctx.fillStyle = '#e8263a'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); TK.text(ctx, 'FRENO', 0, 6, 40, '#ffffff'); ctx.restore(); HK.noSign(W / 2 + 230, 620, 110, backOut(tFre, tFre + .2, t)); } };
});
// 8a — "Las llantas giran," close on a spinning wheel that goes nowhere
const tAga = T(8, 'agarran');
S(CUT(8), tAga - .3, 'ST', 'ice', (t) => {
  only(ST); clutter(false); carA.position.set(2, 0, 2); carA.userData.wheels.forEach(w => w.rotation.x = -t * 30);
  carA.rotation.set(0, Math.PI / 2, 0); cam(v3(3.0, .65, 6.4), v3(3.3, .45, 2.8), 30); lens = { focus: 3.6, blur: 8 };
  fx = (t) => { hud(t); F.wind(t, .4, -1); F.pill('GIRAN…', W / 2, 330, 72, '#1a1a22', SEG(8), t); };
});
// 8b — "pero no agarran nada." the car glides sideways past the camera, spinning slowly
S(tAga - .3, CUT(9), 'ST', 'ice', (t) => {
  only(ST); clutter(false); const k = t - (tAga - .3); carA.position.set(-2 + k * 5, 0, 1.5); carA.rotation.y = Math.PI / 2 + k * .9; carA.userData.wheels.forEach(w => w.rotation.x = -t * 30);
  cam(v3(1, 2.4, 9), v3(.5 + k * 2, .8, 1.5), 50); lens = { focus: 8, blur: 2 };
  fx = (t) => { hud(t); TK.stamp('NO AGARRAN NADA', W / 2, 340, 92, tAga, t, -.06, '#e8263a'); };
});
// 9 — "Segundo cuatro: los muebles, los platos, las personas…" the living room starts to slide
const tMue = T(9, 'muebles,'), tPlt = T(9, 'platos,'), tPer = T(9, 'personas…');
S(CUT(9), CUT(10), 'SALA', 'sala', (t) => {
  only(SALA, P[3], P[4]); carA.rotation.y = Math.PI / 2; const k = .25 * ss(tMue, CUT(10), t); salaLay(k);
  P[3].set(-.4 + k * 2, 0, .3); P[3].draw({ face: t > tPer ? 'scream' : 'shock', facing: 1, ...flail(t), legL: [40, 0], legR: [-20, 0], t });
  P[4].set(-1.4 + k * 2.4, .22, -1.5 + k * 1.6); P[4].draw({ face: t > tPer ? 'terror' : 'shock', facing: 1, legL: [85, -10], legR: [80, -10], ...flail(t * .8), t });
  cam(v3(-.6, 2.4, 4.6), v3(.4, .9, -.6), 50, 6 * k); lens = { focus: 4.8, blur: 5 };
  fx = (t) => { HK.secCard(4, SEG(9), t); hud(t); F.pill('MUEBLES', 250, 520, 52, '#3a7fd8', tMue, t); F.pill('PLATOS', W / 2 + 200, 600, 52, '#8a8a8a', tPlt, t); F.pill('PERSONAS', W / 2, 700, 52, '#ff5fa2', tPer, t); };
});
// 10 — "todo resbala hacia el punto más bajo." the whole room piles up in one corner
const tBaj = T(10, 'bajo.');
S(CUT(10), CUT(11), 'SALA', 'sala', (t) => {
  only(SALA, P[3], P[4]); const k = .25 + .75 * easeIn(CUT(10), tBaj + .3, t); salaLay(k);
  P[3].set(-.4 + k * 2.4, 0, .3 + k * 1); P[3].draw({ face: 'scream', facing: 1, ...flail(t), t }); P[4].set(-1.4 + k * 3.4, .22 * (1 - k), -1.5 + k * 2.4); P[4].draw({ face: 'terror', facing: 1, ...flail(t * .8), t });
  cam(v3(-1.2, 2.8, 4.4), v3(1.2, .6, 0), 52, 10 * k); lens = { focus: 4.8, blur: 4 };
  fx = (t) => { hud(t); const [x, y] = TK.toScreen(2.2, .2, 1.2); X.rays(t, .2 * k, x, y, '255,240,200'); F.pill('PUNTO MÁS BAJO', W / 2, 330, 64, '#1a1a22', tBaj - .4, t); TK.sticker('⬇', W / 2, 470, 120, '#ffd23f', tBaj - .3, t, 0); };
});
// 11a — "Y segundo cinco:" the street: you are still sliding, card 5
const tGol = T(11, 'golpe.');
S(CUT(11), tS5 - .05, 'ST', 'ice', (t) => {
  only(ST, yo); clutter(false); const x = 3 + (t - CUT(11)) * 3.6; X.lie(yo, true, -Math.PI / 2); yo.set(x, SY + .32, SW + .4); yo.draw({ face: 'scream', facing: 1, rot: -90, ...flail(t), t });
  cam(v3(x - .2, 1.7, SW + 4.0), v3(x - .1, .4, SW + .4), 46); lens = { focus: 3.2, blur: 7 };
  fx = (t) => { HK.secCard(5, SEG(11), t); hud(t); E.speedLines(t, .5, 'h'); };
});
// 11b — "la fricción vuelve de golpe." BAM: white flash, the bar refills, everything snaps
S(tS5 - .05, CUT(12), 'ST', 'day', (t) => {
  only(ST, yo); clutter(false); X.lie(yo, true, -Math.PI / 2); const x = 6.2; yo.set(x, SY + .32, SW + .4); yo.draw({ face: 'dizzy', facing: 1, rot: -90, squash: .3 * (1 - ss(tGol, tGol + .3, t)), sticker: 'dizzystars', stickerK: 1, t });
  cam(v3(x + .3, 1.6, SW + 3.6), v3(x, .4, SW + .4), 44, shake(t, tGol, .8, .6)); lens = { focus: 3, blur: 8 };
  fx = (t) => { hud(t); E.flash(.9 * (1 - ss(tGol, tGol + .3, t)) * (t > tGol ? 1 : 0)); TK.stamp('¡DE GOLPE!', W / 2, 360, 130, tGol, t, -.08, '#e0261c'); F.pill('FRICCIÓN: ON', W / 2, 1700, 56, '#1fa86a', tGol + .1, t); };
});
// 12 — "Todo lo que estaba en movimiento se detiene en seco…" the car stops dead, the driver squashes into the windshield
const tSec = T(12, 'seco…');
S(CUT(12), CUT(13), 'ST', 'day', (t) => {
  only(ST, driver); clutter(false); const stop = t > tSec - .1; const x = stop ? 1.0 : -3 + (t - CUT(12)) * 3.8; carA.position.set(Math.min(x, 1.0), 0, 2); carA.rotation.y = Math.PI / 2; carA.rotation.z = stop ? -.08 * (1 - ss(tSec, tSec + .5, t)) : 0;
  driver.set(Math.min(x, 1.0) + (stop ? .25 : -.2), .3, 2); driver.draw({ face: stop ? 'puffed' : 'terror', facing: 1, squash: stop ? .25 : 0, legL: [85, -10], legR: [80, -10], armL: [160, 20], armR: [-160, -20], sticker: stop ? 'dizzystars' : null, stickerK: 1, t });
  cam(v3(5.5, 2.2, 9.5), v3(1.2, 1.0, 2), 46, shake(t, tSec - .1, .7, .6)); lens = { focus: 5.5, blur: 4 };
  fx = (t) => { TK.stamp('EN SECO', W / 2, 340, 130, tSec - .1, t, -.07, '#e0261c'); if (stop) F.pulse(W / 2 + 60, 760, t, tSec - .1, '255,210,60', 30, 260); };
});
// 13 — "al mismo tiempo." wide: the whole avenue frozen at odd angles, everything at once
S(CUT(13), CUT(14), 'ST', 'day', (t) => {
  only(ST, yo, P[1], P[5], P[6]); clutter(true); carA.position.set(1, 0, 2); carA.rotation.y = Math.PI / 2 + .5; carB.position.set(-6, 0, -1); carB.rotation.y = Math.PI / 2 - .7; carC.rotation.y = Math.PI / 2 + 1.2;
  X.lie(yo, true, -Math.PI / 2); yo.set(6.2, SY + .32, SW + .4); yo.draw({ face: 'dizzy', facing: 1, rot: -90, t });
  P[1].set(-2, SY, SW); P[1].draw({ face: 'frozen', facing: 1, lean: 25, ...flail(0), t }); P[5].set(3.2, SY, SW - .6); P[5].draw({ face: 'frozen', facing: -1, lean: -20, armL: [170, 0], t }); P[6].set(-4.5, SY, 5.8); P[6].draw({ face: 'frozen', facing: 1, lean: 15, t });
  cam(v3(0, 6.5, 13), v3(0, .8, -1), 56, shake(t, CUT(13), .5, .4)); lens = { focus: 13, blur: 0 };
  fx = (t) => TK.stamp('AL MISMO TIEMPO', W / 2, 340, 104, SEG(13), t, -.05, '#ff7a1a');
});
// 14 — "Cinco segundos." the stopwatch, 5.0
S(CUT(14), CUT(15), 'ST', 'day', (t) => {
  only(ST, yo); clutter(true); X.lie(yo, false); yo.set(6.2, SY, SW + .4); yo.draw({ face: 'dizzy', facing: -1, armL: [60, -40], armR: [-150, -60], sticker: 'dizzystars', stickerK: 1, t });
  cam(v3(5.6, 1.6, SW + 3.8), v3(6.0, 1.15, SW + .4), 44); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { SPK.stopwatch(W / 2 - 260, 430, 130, 5, backOut(SEG(14), SEG(14) + .25, t)); };
});
// 15a — "Eso es todo lo que necesitaríamos" crane up over the wrecked avenue
const tMun = T(15, 'mundo'), tIrr = T(15, 'irreconocible.');
S(CUT(15), tMun - .1, 'ST', 'day', (t) => {
  only(ST, yo, P[1], P[5], P[6], driver); clutter(true); [P[1], P[5], P[6]].forEach((c, i) => { X.lie(c, true, i % 2 ? Math.PI / 2 : -Math.PI / 2); c.set([-2, 3.2, -4.5][i], SY + .32, [SW, SW - .6, 5.8][i]); c.draw({ face: 'dizzy', facing: 1, rot: i % 2 ? 90 : -90, t }); });
  yo.set(6.2, SY, SW + .4); yo.draw({ face: 'dizzy', facing: -1, t }); driver.set(2.2, 0, 4.4); driver.draw({ face: 'dizzy', facing: -1, lean: -15, t });
  const k = easeOut(CUT(15), tMun + .5, t); cam(v3(lerp(-3, -1, k), lerp(3, 12, k), lerp(9, 18, k)), v3(0, .6, 0), 56); lens = { focus: 15, blur: 0 };
  fx = (t) => { const [x, y] = Q.headTop(yo, .2); TK.sticker('?', x, y - 40, 90, '#ffd23f', CUT(15) + .3, t, .1); };
});
// 15b — "para que el mundo quedara irreconocible." the Earth seen from space, a little scruffier; final stamp
S(tMun - .1, END, 'SP', 'space', (t) => {
  only(SP); [P[1], P[5], P[6]].forEach(c => X.lie(c, false)); earth.planet.rotation.y = t * .15; earth.clouds.rotation.y = t * .17; iceShell.material.opacity = 0;
  const k = easeOut(tMun - .1, END, t); cam(v3(3, 2, lerp(26, 34, k)), v3(0, -1, 0), 44); lens = { focus: 30, blur: 0 };
  fx = (t) => { E.bigText('IRRECONOCIBLE', W / 2, 360, 108, { color: '#ffd23f', stroke: INK, scale: backOut(tIrr - .1, tIrr + .15, t), rot: -.03 }); TK.blackout(ss(END - .45, END, t)); };
});

E.run({
  duration: END, sets: { ST, WS, SALA, SP }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 30); L.cine(shot.env.day ? L.RICKS_DAY : L.RICKS); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: true }, xfade: 3 / 30,
});
