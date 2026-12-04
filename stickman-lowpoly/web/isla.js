// LA ISLA QUE RECHAZA AL MUNDO — Sentinel del Norte. Cartoon 3D: jungle island in a turquoise sea, a curious explorer's boat,
// a warning arrow, the map, "no" stamps, the protected zone, binocular view of the jungle. The islanders are never shown up close.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
const { WD, T, CUT, SEG, END } = await K.timing('isla');

// ---------- SEA + ISLAND ----------
const SEA = new THREE.Group();
const water = TK.sea(700, '#1f9ad0'); SEA.add(water);
const reef = L.pmesh(new THREE.CircleGeometry(30, 48), new THREE.MeshStandardMaterial({ color: '#5fd6d0', transparent: true, opacity: .55, roughness: .3 }), false); reef.rotation.x = -Math.PI / 2; reef.position.y = .05; SEA.add(reef);
const sand = L.rockMass(22, '#f0d79a', 'sand', { sy: .2, seed: 2, scale: .3, rough: .2 }); sand.position.y = -2.5; SEA.add(sand);
const jungle = L.rockMass(16, '#3f8f3c', 'grass', { sy: .35, seed: 5, scale: .15, rough: .35 }); jungle.position.y = -2; SEA.add(jungle);
const topY = (r) => -2 + 16 * .35 * Math.sqrt(Math.max(0, 1 - (r / 16) ** 2)) - .5;
E.srand(77);
for (let i = 0; i < 46; i++) { const a = E.rr(0, 6.283), r = E.rr(0, 14.5); const x = Math.cos(a) * r, z = Math.sin(a) * r;
  const o = r > 11 && i % 2 ? TK.palm(E.rr(1, 1.3), i) : TK.tree(E.rr(1.4, 2.2), i); o.position.set(x, r > 11 && i % 2 ? Math.max(.6, topY(r)) : topY(r), z); SEA.add(o); }
for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + .3; const p = TK.palm(1.1, i + 50); p.position.set(Math.cos(a) * 17, .9, Math.sin(a) * 17); SEA.add(p); }
for (let i = 0; i < 12; i++) { E.srand(i + 300); const r = L.rockMass(E.rr(.6, 1.4), '#8a8a86', 'stone', { seed: i, scale: .8 }); const a = E.rr(0, 6.28); r.position.set(Math.cos(a) * 21, 0, Math.sin(a) * 21); SEA.add(r); }
const smokes = [[-3, 6], [4, -2], [-1, -6]].map(([x, z]) => v3(x, topY(Math.hypot(x, z)) + 6, z));
// boat
function boat(col = '#b5794a') {
  const g = new THREE.Group();
  const hull = L.rbox(1.7, .7, 3.8, .25, col, 'wood', { scale: 1.4 }); hull.position.y = .15; g.add(hull);
  const inner = L.rbox(1.3, .2, 3.3, .08, '#6b4428', 'wood', { scale: 2 }); inner.position.y = .5; g.add(inner);
  const rim = L.rbox(1.8, .12, 3.9, .05, E.shade(col, .15), 'wood'); rim.position.y = .52; g.add(rim);
  const motor = L.rbox(.5, .7, .5, .1, '#3a3f4a', 'metal'); motor.position.set(0, .6, -2.05); g.add(motor);
  return g;
}
const myBoat = boat(); SEA.add(myBoat);
const guardBoat = boat('#f4f4f4'); SEA.add(guardBoat);
{ const st = L.pbox(1.72, .14, 1.4, '#e0261c', 'grain'); st.position.set(0, .3, .8); guardBoat.add(st); }
const arrow = new THREE.Group(); SEA.add(arrow);
{ const sh = L.pmesh(new THREE.CylinderGeometry(.025, .025, 1.3, 6).rotateX(Math.PI / 2), L.paint('#c9a46a', 'wood')); arrow.add(sh);
  const tip = L.pmesh(new THREE.ConeGeometry(.06, .18, 6).rotateX(Math.PI / 2), L.paint('#6a6a6a', 'stone')); tip.position.z = .72; arrow.add(tip);
  for (const r of [0, Math.PI / 2]) { const f = L.pmesh(new THREE.PlaneGeometry(.16, .26), L.paint('#e8e2d0', 'grain', { side: THREE.DoubleSide })); f.position.z = -.55; f.rotation.set(Math.PI / 2, r, 0); arrow.add(f); } }
const buoy = new THREE.Group(); SEA.add(buoy);
{ const b = L.pmesh(new THREE.SphereGeometry(.6, 20, 12), L.paint('#ff7a1a', 'grain')); buoy.add(b);
  const pole = L.pmesh(new THREE.CylinderGeometry(.05, .05, 2.2, 8), L.paint('#d8d8d8', 'metal')); pole.position.y = 1.1; buoy.add(pole);
  const sign = TK.board(600, 360, 2.2, (g) => { g.fillStyle = '#ffd23f'; g.beginPath(); g.roundRect(0, 0, 600, 360, 40); g.fill(); g.lineWidth = 18; g.strokeStyle = INK; g.stroke(); TK.text(g, 'ZONA', 300, 110, 110, '#e0261c'); TK.text(g, 'PROHIBIDA', 300, 240, 110, '#e0261c'); }); sign.position.y = 2.6; buoy.add(sign); }

// ---------- cast ----------
const exp = new Toon({ shirt: '#e8b04a', pants: '#5a4a38', hat: 'cowboy', hatColor: '#c8a070', collar: '#f6e2b0', seed: 4 });
const tour = new Toon({ shirt: '#ff6aa0', pants: '#3a8ad8', pattern: 'plaid', patternColor: '#ffd23f', hat: 'cap', hatColor: '#3fb3a0', glasses: true, seed: 8, build: 'stout' });
const guard = new Toon({ shirt: '#ffffff', pants: '#1e2a5a', hat: 'cap', hatColor: '#1e2a5a', collar: '#ffffff', tie: '#1e2a5a', seed: 10 });
const cast = [exp, tour, guard]; cast.forEach(c => SEA.add(c.group));
const only = (...vis) => cast.forEach(c => c.group.visible = vis.includes(c));
const camHeld = (g, J) => { const [x, y] = J.arms[1][2]; g.fillStyle = '#2a2a30'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(x - 34, y - 46, 68, 44, 8); g.fill(); g.stroke(); g.fillStyle = '#8fd8ff'; g.beginPath(); g.arc(x, y - 24, 13, 0, 7); g.fill(); g.stroke(); };
const binoc = (g, J) => { const [x, y] = J.arms[1][2]; g.fillStyle = '#2a2a30'; for (const dx of [-14, 14]) { g.beginPath(); g.roundRect(x + dx - 12, y - 40, 24, 40, 6); g.fill(); } };
const bob = (t, ph = 0) => Math.sin(t * 1.8 + ph) * .08;

const ENV = {
  day: { skyTop: '#2f86e6', skyBot: '#d6f0ff', fog: ['#c8e8f8', 90, 520], hemiSky: '#d0ecff', hemiGround: '#3a7a8a', hemiI: 1.25, sunI: 3.0, sunColor: '#fff2d8', sunDir: [-.6, 1, .8], exposure: 1.0, tint: '#fff8ee' },
  storm: { skyTop: '#3a4a5c', skyBot: '#9aaab4', fog: ['#8a9aa6', 60, 420], hemiSky: '#c0d0dc', hemiGround: '#2a4a50', hemiI: 1.3, sunI: 1.4, sunColor: '#dfe8f0', sunDir: [.4, 1, .6], exposure: 1.02, tint: '#dfe6ec' },
  sunset: { skyTop: '#3a3080', skyBot: '#ff9a5a', fog: ['#e88a6a', 70, 460], hemiSky: '#ffc8a0', hemiGround: '#3a3a5a', hemiI: 1.1, sunI: 2.2, sunColor: '#ffa060', sunDir: [-.9, .3, -.5], exposure: 1.0, tint: '#ffd8c0' },
};
const shots = []; const S = (a, b, env, update) => shots.push({ a, b, set: 'SEA', env: ENV[env], update });
let lens = {}, fx = () => {};
const props = (o = {}) => { myBoat.visible = !!o.boat; guardBoat.visible = !!o.guard; arrow.visible = !!o.arrow; buoy.visible = !!o.buoy; };

// A — HOOK: dramatic aerial push onto the island
const A2 = CUT(1);
S(0, A2, 'storm', (t, lt) => {
  only(); props(); water.userData.wave(t, 1.3);
  const k = sss(0, A2, t);
  E.cam(v3(lerp(-30, -14, k), lerp(38, 16, k), lerp(70, 44, k)), v3(0, lerp(0, 2, k), 0), 46, lerp(-6, -2, k) + shake(t, 0, 1, .5));
  lens = { focus: 50, blur: 0, inkFar: 400 };
  fx = (t) => { TK.title(t, ['LA ISLA QUE', 'RECHAZA AL MUNDO'], A2, ['#ffffff', '#ff6a4a'], 300, 112); if (t < .2) E.flash(1 - t * 5); };
});
// B — "Existe una isla donde acercarte demasiado puede costarte la vida": the boat approaches, an arrow lands in the hull
const B2 = CUT(2), tVida = T(1, 'vida'), tArrow = T(1, 'costarte');
S(A2, B2, 'day', (t, lt) => {
  only(exp); props({ boat: true, arrow: t > tArrow - .5 }); water.userData.wave(t);
  const stop = tVida + .1, z = t < stop ? 34 - (t - A2) * 1.2 : 34 - (stop - A2) * 1.2, by = bob(t);
  myBoat.position.set(2, by, z); myBoat.rotation.set(Math.sin(t * 1.5) * .03, Math.PI, Math.sin(t * 1.2) * .04);
  const hit = t > tVida;
  exp.set(2, .45 + by, z - .4); exp.draw({ face: hit ? 'shock' : 'happy', facing: -1, look: [0, -.2], armL: hit ? [160, 10] : [60, 70], armR: hit ? [-160, -10] : [-12, -20], extra: hit ? null : camHeld, squash: shake(t, tVida, .07, .3), blink: !hit && E.blinkAt(t) });
  const fly = easeIn(tArrow - .5, tVida, t), from = v3(-2, 4, 18), to = v3(2.75, .62 + by, z - 1.2);
  arrow.position.lerpVectors(from, to, fly); arrow.position.y += Math.sin(fly * Math.PI) * 2; arrow.lookAt(t < tVida ? to : v3(4, .62, z - 1.2)); arrow.rotation.z += hit ? Math.sin((t - tVida) * 40) * .1 * Math.exp(-(t - tVida) * 5) : 0;
  const punch = ss(tVida, tVida + .2, t);
  E.cam(v3(lerp(8.5, 6.2, punch), lerp(2.0, 1.7, punch), z + lerp(4.2, 2.6, punch)), v3(lerp(1.6, 2.1, punch), 1.05, z - 1.2), 44, shake(t, tVida, 2, .4));
  lens = { focus: lerp(6, 3.6, punch), blur: lerp(4, 10, punch) };
  fx = (t) => { if (hit) TK.sticker('¡ZAS!', W / 2 + 200, 520, 140, '#ffd23f', tVida, t, .12); };
});
// C — map: India → Andaman → North Sentinel
const C3 = CUT(3), tSen = T(2, 'Sentinel'), tAisl = T(2, 'aislados');
S(B2, C3, 'day', (t, lt) => {
  only(); props(); water.userData.wave(t);
  E.cam(v3(18 - lt * 1.5, 22, 34), v3(0, 0, 0), 46, 0);
  lens = { focus: 40, blur: 6, inkFar: 400 };
  fx = (t) => { TK.mapAndaman(t, B2, tSen, W / 2, 620); if (t > tAisl) TK.sticker('AISLADOS', W / 2, 1060, 110, '#ffd23f', tAisl, t, -.05); };
});
// D — "Han rechazado durante generaciones el contacto con el exterior": the boat turns back
const D2 = CUT(4), tCont = T(3, 'contacto');
S(C3, D2, 'day', (t, lt) => {
  only(exp); props({ boat: true }); water.userData.wave(t);
  const turn = ss(C3 + .2, C3 + 1.4, t), by = bob(t), z = 30 + ss(C3 + 1, D2, t) * 3;
  myBoat.position.set(2, by, z); myBoat.rotation.set(0, Math.PI * (1 - turn), Math.sin(t * 1.2) * .04);
  exp.set(2, .45 + by, z); exp.draw({ face: 'worried', facing: 1, look: [-1, -.2], armL: [150, 20 + Math.sin(t * 10) * 20], armR: [-12, -20], blink: E.blinkAt(t, 2) });
  E.cam(v3(-.5, 2.4, z + 7.5), v3(2, 1, z - 3), 44, 0);
  lens = { focus: 7, blur: 6 };
  fx = (t) => { if (t > tCont) TK.stamp('SIN CONTACTO', W / 2, 400, 90, tCont, t, -.08); };
});
// E — "No quieren turistas, visitas ni tecnología moderna": a tourist gets three NO stamps
const E2 = CUT(5), tTur = T(4, 'turistas'), tVis = T(4, 'visitas'), tTec = T(4, 'tecnología');
S(D2, E2, 'day', (t, lt) => {
  only(tour); props({ boat: true }); water.userData.wave(t);
  const by = bob(t); myBoat.position.set(0, by, 28); myBoat.rotation.set(0, 0, 0);
  tour.set(0, .45 + by, 28.3);
  const sad = t > tTec + .3;
  tour.draw({ face: sad ? 'sad' : t > tVis ? 'worried' : 'grin', facing: 1, armL: t < tVis ? [100, 40] : [150, 40], armR: [-12, -20], extra: t < tTec ? camHeld : (g, J) => { const [x, y] = J.arms[1][2]; g.fillStyle = '#16141c'; g.beginPath(); g.roundRect(x - 20, y - 70, 40, 70, 9); g.fill(); g.fillStyle = '#8fd8ff'; g.fillRect(x - 15, y - 64, 30, 56); }, blink: E.blinkAt(t, 3) });
  E.cam(v3(.6, 1.7, 33.6 - lt * .3), v3(0, 1.45, 27), 42, 0);
  lens = { focus: 5.2, blur: 10 };
  fx = (t) => { TK.stamp('NO', W / 2 - 280, 380, 110, tTur, t, -.15); TK.stamp('NO', W / 2, 330, 110, tVis, t, .05); TK.stamp('NO', W / 2 + 280, 380, 110, tTec, t, .14); };
});
// F — "Incluso existen leyes que prohíben acercarse a la isla para protegerlos": buoy + coast guard
const F2 = CUT(6), tLey = T(5, 'leyes'), tPro = T(5, 'prohíben');
S(E2, F2, 'day', (t, lt) => {
  only(guard); props({ buoy: true, guard: true }); water.userData.wave(t);
  const by = bob(t, 1); buoy.position.set(-1.6, bob(t, 2) + .2, 28.5); buoy.rotation.z = Math.sin(t * 1.4) * .06;
  guardBoat.position.set(1.2, by, 30); guardBoat.rotation.set(0, Math.PI / 2, Math.sin(t) * .03);
  const stopH = t > tPro;
  guard.set(1.3, .45 + by, 30.4); guard.draw({ face: stopH ? 'stern' : 'neutral', facing: -1, armL: stopH ? [100, -10] : [20, 10], armR: [-12, -20], blink: E.blinkAt(t, 4) });
  const k = easeOut(0, 1.5, lt);
  E.cam(v3(lerp(-.4, 0, k), 2.2, lerp(41, 39.5, k)), v3(.1, 1.6, 29.5), 42, 0);
  lens = { focus: 7, blur: 7 };
  fx = (t) => { if (t > tLey) TK.sticker('LEY', W / 2 + 260, 420, 120, '#7fe3ff', tLey, t, .1); };
});
// G — "nadie sabe exactamente cómo es su vida cotidiana": binocular view of the jungle, smoke rising
const G2 = CUT(7), tNad = T(6, 'nadie');
S(F2, G2, 'day', (t, lt) => {
  only(); props(); water.userData.wave(t);
  const bin = t > tNad - .3;
  if (!bin) E.cam(v3(8, 2.4, 40), v3(0, 3, 0), 44, 0); else E.cam(v3(2 + Math.sin(t * .7) * 1.5, 7, 48), v3(Math.sin(t * .5) * 3, 4.5, 0), 18, 0);
  lens = bin ? { focus: 30, blur: 2 } : { focus: 40, blur: 0, inkFar: 400 };
  fx = (t) => {
    smokes.forEach((p, i) => { const [x, y] = TK.toScreen(p.x, p.y, p.z); TK.smoke(x, y, t + i * 1.7, bin ? 1.4 : .5); });
    if (bin) { TK.binoculars(); TK.sticker('?', W / 2 + 200, 650, 150, '#ffd23f', tNad + .6, t, .12); TK.sticker('?', W / 2 - 220, 800, 110, '#ffffff', tNad + 1.2, t, -.12); }
    if (t > T(6, 'sorprendente') && !bin) TK.sticker('¡!', W / 2, 420, 150, '#ff6a4a', T(6, 'sorprendente'), t, .08);
  };
});
// H — "¿Qué secretos guarda esta isla?": sunset, slow pull back
S(G2, END, 'sunset', (t, lt) => {
  only(); props(); water.userData.wave(t);
  const k = sss(0, END - G2, lt);
  E.cam(v3(lerp(10, 24, k), lerp(4, 14, k), lerp(34, 56, k)), v3(0, 2, 0), 44, 0);
  lens = { focus: 40, blur: 0, inkFar: 400, sat: 1.15 };
  fx = (t) => { smokes.forEach((p, i) => { const [x, y] = TK.toScreen(p.x, p.y, p.z); TK.smoke(x, y, t + i * 1.7, .5); }); TK.sticker('?', W / 2, 420, 260, '#ffd23f', T(7, 'isla') - .1, t, .08); };
});

E.run({
  duration: END, sets: { SEA }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, 20), 40); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.28); if (t > END - .35) E.flash((t - (END - .35)) / .35, '0,0,0'); },
  caption: (t) => L.drawWord(WD, t, 1215),
});
