// LA TIERRA DEJA DE GIRAR — shot plan
import * as E from './engine.js';
const { THREE, Stick, v3, lv, ss, sss, easeOut, easeIn, backOut, clamp, lerp, shake, rumble, ctx, W, H } = E;
const words = await (await fetch('/src/tierra_words.json')).json();

const sets = {};
// ================= SPACE / GLOBE =================
sets.space = new THREE.Group();
const earth = E.globe(10, { detail: 5 });
sets.space.add(earth);
// diagram pieces: arrow ring + tiny stickman on the rim
const arrowRing = new THREE.Group();
{
  const curve = new THREE.Mesh(new THREE.TorusGeometry(13.2, 0.35, 6, 48, Math.PI * 0.9), new THREE.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false }));
  curve.rotation.z = Math.PI * 0.05; arrowRing.add(curve);
  const head = new THREE.Mesh(new THREE.ConeGeometry(1.0, 2.2, 3), new THREE.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false }));
  const a = Math.PI * 0.95; head.position.set(Math.cos(a) * 13.2, Math.sin(a) * 13.2, 0); head.rotation.z = a; arrowRing.add(head);
}
arrowRing.visible = false; sets.space.add(arrowRing);
const tiny = new Stick({ accent: '#ff5a36', hat: 'cap', h: 1.8 });
tiny.shadow.visible = false; sets.space.add(tiny.sprite);

// ================= CITY =================
sets.city = new THREE.Group();
const C = sets.city;
C.add(E.lowGround(900, 40, '#7dbb5a', 18, 3, 120));
const road = E.box(400, 0.1, 9, '#3d4048'); road.position.y = 0.05; road.receiveShadow = true; road.castShadow = false; C.add(road);
for (let x = -200; x < 200; x += 6) { const d = E.box(2.6, 0.12, 0.3, '#f2f0e6'); d.position.set(x, 0.07, 0); d.castShadow = false; C.add(d); }
for (const z of [-6.5, 6.5]) { const s = E.box(400, 0.3, 4, '#c9c3b8'); s.position.set(0, 0.15, z); s.castShadow = false; C.add(s); }
const bPal = ['#f2c48d', '#e98a6b', '#9cc7e0', '#f4e2b8', '#c9a3d9', '#f0a6a0', '#a9d8b8', '#ffd27a'];
const buildings = [];
E.srand(11);
for (const side of [-1, 1]) {
  let x = -140;
  while (x < 140) {
    const w = E.rr(7, 12), d = E.rr(8, 12), h = side < 0 ? E.rr(10, 34) : E.rr(9, 22);
    const b = E.building(w, h, d, { color: bPal[Math.floor(E.rnd() * bPal.length)], seed: Math.floor(E.rnd() * 99), antenna: E.rnd() < .3 });
    const z = side < 0 ? -9 - d / 2 - E.rr(0, 1) : 19 + d / 2;
    b.position.set(x + w / 2, 0, z); C.add(b);
    buildings.push({ b, x0: x + w / 2, z, h, w, seed: E.rnd() });
    x += w + E.rr(1.5, 4);
  }
}
const trees = [], lamps = [];
for (let x = -130; x < 130; x += 11) {
  const t = E.tree(E.rr(.9, 1.2), E.rnd() < .5 ? '#4f9b3a' : '#69b04a', Math.floor(x)); t.position.set(x + E.rr(-1, 1), 0.3, -7.6); C.add(t); trees.push(t);
  const l = E.lamp(); l.position.set(x + 5, 0.3, -5.2); l.rotation.y = 0; C.add(l); lamps.push(l);
}
const carCols = ['#e2483d', '#2f7de1', '#f2b632', '#3cb371', '#ffffff', '#8e5bd6'];
const cars = [];
for (let i = 0; i < 9; i++) { const c = E.car(carCols[i % carCols.length]); c.rotation.y = Math.PI / 2 * (i % 2 ? -1 : 1); C.add(c); cars.push({ c, x0: -90 + i * 21, lane: i % 2 ? -2.2 : 2.2, dir: i % 2 ? -1 : 1, seed: i }); }
const clouds = [];
for (let i = 0; i < 10; i++) { const c = E.cloud(E.rr(1.5, 2.6), i + 3); c.position.set(-150 + i * 34, E.rr(45, 70), -E.rr(60, 160)); C.add(c); clouds.push({ c, x0: c.position.x }); }
// junk that flies in the chaos shots
const junk = [];
const junkCols = ['#2f7de1', '#e2483d', '#f2b632', '#6d6d6d', '#3cb371', '#8b5a2b', '#ffffff'];
for (let i = 0; i < 26; i++) {
  const k = i % 4; let m;
  if (k === 0) m = E.box(E.rr(.5, 1.2), E.rr(.5, 1.2), E.rr(.5, 1.2), junkCols[i % junkCols.length]);
  else if (k === 1) m = E.mesh(E.facet(new THREE.CylinderGeometry(.35, .35, .9, 7)), E.mat('#4a6b54'));
  else if (k === 2) m = E.rock(E.rr(.4, .9), '#9a958c', i);
  else m = E.mesh(E.facet(new THREE.IcosahedronGeometry(.7, 0), .3, i), E.mat('#5aa83f'));
  C.add(m); junk.push({ m, x0: E.rr(-30, 30), y0: E.rr(.5, 6), z0: E.rr(-6, 5), vx: E.rr(30, 60), vy: E.rr(-2, 6), spin: E.rr(2, 8), seed: i });
}
// destroyed-state props (hidden until the reveal)
const ruin = new THREE.Group(); C.add(ruin); ruin.visible = false;
E.srand(91);
for (let i = 0; i < 70; i++) { const r = E.rock(E.rr(.6, 2.2), E.rnd() < .5 ? '#a39c90' : '#c4b39a', i); r.position.set(E.rr(-90, 90), E.rr(0, .6), E.rr(-14, 16)); r.rotation.set(E.rnd() * 3, E.rnd() * 3, 0); ruin.add(r); }
const smokes = [];
for (let i = 0; i < 9; i++) {
  const g = new THREE.Group(); for (let k = 0; k < 7; k++) { const p = E.mesh(E.facet(new THREE.IcosahedronGeometry(2 + k * .5, 0), .8, i * 10 + k), E.mat(k % 2 ? '#5d5b5e' : '#7a777a', { rough: 1 }), false); p.position.y = k * 3.4; g.add(p); }
  g.position.set(-80 + i * 20 + E.rr(-4, 4), 6, -E.rr(14, 40)); ruin.add(g); smokes.push(g);
}
for (let i = 0; i < 6; i++) { const p = E.mesh(new THREE.CircleGeometry(E.rr(4, 9), 8), E.mat('#4f8fd6', { rough: .2, metal: .1 }), false); p.rotation.x = -Math.PI / 2; p.position.set(-60 + i * 25, 0.33, E.rr(-3, 3)); ruin.add(p); }
const wreck = [];
for (let i = 0; i < 6; i++) { const c = E.car(carCols[(i + 2) % 6]); c.position.set(-30 + i * 11 + E.rr(-2, 2), 0.2 + (i % 3 === 2 ? 1.6 : 0), E.rr(-4, 4)); c.rotation.set(i % 2 ? Math.PI : 0.3, E.rr(0, 3), i % 3 ? 0.4 : 1.2); ruin.add(c); wreck.push(c); }

const hero = new Stick({ accent: '#ff5a36', hat: 'cap' });
C.add(hero.group);
const peds = [new Stick({ accent: '#2f7de1', hair: '#3b2a1a' }), new Stick({ accent: '#3cb371', h: 1.65 }), new Stick({ accent: '#c070e0', hair: '#111' }), new Stick({ accent: '#f2b632', h: 1.7 })];
peds.forEach(p => C.add(p.group));
function cityState(mode, t) {
  // mode: 'calm' | 'ruin'
  const ruined = mode === 'ruin';
  ruin.visible = ruined;
  buildings.forEach((B, i) => {
    if (ruined) { const k = B.seed; B.b.rotation.set(0, 0, -(0.05 + k * 0.22)); B.b.scale.y = k < .35 ? .45 : 1; B.b.position.x = B.x0 + B.h * .1; }
    else { B.b.rotation.set(0, 0, 0); B.b.scale.y = 1; B.b.position.x = B.x0; }
  });
  trees.forEach((tr, i) => { tr.rotation.set(0, 0, ruined ? -1.45 : 0); tr.visible = !ruined || i % 2 === 0; });
  lamps.forEach((l, i) => { l.rotation.set(0, 0, ruined ? -0.9 - (i % 3) * .2 : 0); });
  cars.forEach(o => { o.c.visible = !ruined; if (!ruined) { o.c.position.set(o.x0 + o.dir * t * 9, 0, o.lane); o.c.rotation.set(0, Math.PI / 2 * o.dir, 0); o.c.userData.wheels.forEach(w => w.rotation.x = t * 8); } });
  junk.forEach(j => j.m.visible = false);
  clouds.forEach(o => { o.c.position.x = o.x0 + t * 0.8; });
  smokes.forEach((s, i) => s.children.forEach((p, k) => { p.position.x = Math.sin(t * .7 + k + i) * .8 + k * .6; p.rotation.y = t * .3 + k; }));
  peds.forEach(p => { p.group.visible = false; p.shadow.visible = true; });
  hero.group.visible = true; hero.shadow.visible = true;
}
function placePed(p, x, z, pose, flip = 1) { p.group.visible = true; p.set(x, 0.3, z, 0.3); p.draw(Object.assign({ facing: flip }, pose)); }

// ================= COAST (ocean wave) =================
sets.coast = new THREE.Group();
const K = sets.coast;
const sea = new THREE.Mesh(new THREE.PlaneGeometry(700, 700, 70, 70).rotateX(-Math.PI / 2).toNonIndexed(), new THREE.MeshStandardMaterial({ color: '#2b86d6', flatShading: true, roughness: .35, metalness: .05 }));
sea.receiveShadow = true; K.add(sea);
const seaBase = sea.geometry.attributes.position.array.slice();
const land = E.lowGround(400, 30, '#78b94f', 14, 9, 40); land.position.set(200, 0.6, 0); K.add(land);
const beach = E.box(30, 1, 400, '#ecd59a'); beach.position.set(14, 0.2, 0); beach.castShadow = false; K.add(beach);
const houses = [];
E.srand(5);
for (let i = 0; i < 14; i++) {
  const h = E.building(E.rr(4, 7), E.rr(4, 9), E.rr(4, 7), { color: bPal[i % bPal.length], seed: i + 40 });
  h.position.set(E.rr(32, 70), 0.6, -60 + i * 9 + E.rr(-2, 2)); K.add(h); houses.push({ h, x0: h.position.x, z0: h.position.z, s: E.rnd() });
}
for (let i = 0; i < 10; i++) { const p = E.palm(1.3, i + 2); p.position.set(E.rr(20, 30), 0.7, -50 + i * 11); K.add(p); houses.push({ h: p, x0: p.position.x, z0: p.position.z, s: E.rnd() }); }
const wave = new THREE.Group();
{
  const body = E.mesh(E.facet(new THREE.BoxGeometry(22, 24, 300, 3, 4, 20), 1.6, 4), E.mat('#3d93dd', { rough: .3 })); body.position.set(-11, 10, 0); wave.add(body);
  const lip = E.mesh(E.facet(new THREE.BoxGeometry(14, 6, 300, 2, 2, 20), 1.2, 6), E.mat('#58aef0', { rough: .3 })); lip.position.set(2, 21, 0); lip.rotation.z = -0.45; wave.add(lip);
  const face = E.mesh(E.facet(new THREE.BoxGeometry(3, 20, 300, 1, 4, 20), 1.0, 8), E.mat('#2a78c4', { rough: .3 })); face.position.set(1, 9, 0); face.rotation.z = 0.25; wave.add(face);
  E.srand(3);
  for (let i = 0; i < 60; i++) { const f = E.mesh(E.facet(new THREE.IcosahedronGeometry(E.rr(1.6, 3.4), 0), .8, i), E.mat('#f2fbff', { rough: 1 })); f.position.set(E.rr(-2, 9), E.rr(21, 25), -150 + i * 5); wave.add(f); }
  for (let i = 0; i < 40; i++) { const f = E.mesh(E.facet(new THREE.IcosahedronGeometry(E.rr(1.2, 2.4), 0), .6, i + 90), E.mat('#e4f4ff', { rough: 1 })); f.position.set(E.rr(2, 8), E.rr(0, 3), -150 + i * 7.5); wave.add(f); }
}
wave.rotation.y = 0; K.add(wave);
const coastCloud = []; for (let i = 0; i < 6; i++) { const c = E.cloud(2.5, i + 30); c.position.set(-100 + i * 40, 60, -150 - i * 10); K.add(c); coastCloud.push(c); }

// ================= ENVIRONMENTS =================
const ENV = {
  space: { bg: '#05060f', sky: false, stars: true, fog: null, hemiSky: '#9fb8ff', hemiGround: '#101020', hemiI: .45, sunI: 3.2, sunColor: '#fff4e0', sunDir: [-1, .4, .7], exposure: 1.1 },
  day: { skyTop: '#2f7ee0', skyBot: '#cfe8ff', fog: ['#cfe8ff', 80, 420], hemiSky: '#c7e2ff', hemiGround: '#7a6a50', hemiI: 1.15, sunI: 2.4, sunDir: [-.6, 1, .55] },
  storm: { skyTop: '#3a4f7a', skyBot: '#d8c3a4', fog: ['#c9b79c', 30, 260], hemiSky: '#c0c8e0', hemiGround: '#6a5a44', hemiI: 1.0, sunI: 2.0, sunColor: '#ffe2b8', sunDir: [-.6, .8, .55] },
  weird: { skyTop: '#2a1b55', skyBot: '#c76fa0', fog: ['#a86a9a', 20, 200], hemiSky: '#d0b0ff', hemiGround: '#3a2a40', hemiI: .9, sunI: 1.6, sunColor: '#ffc0e0', sunDir: [-.6, .8, .55], exposure: 1.0 },
  ruin: { skyTop: '#c55a3a', skyBot: '#ffc27a', fog: ['#e8a070', 40, 330], hemiSky: '#ffd0a8', hemiGround: '#5a4030', hemiI: 1.0, sunI: 2.6, sunColor: '#ffb070', sunDir: [-.9, .35, .4], exposure: 1.0 },
};

// globe spin angle with stop/restart
const W0 = 0.9;
function spinAngle(t, stopAt, restartAt = 1e9) {
  const decel = 0.12;
  if (t < stopAt) return t * W0;
  const a0 = stopAt * W0 + W0 * decel * 0.5;
  if (t < restartAt) return a0 - (t < stopAt + decel ? W0 * (stopAt + decel - t) ** 2 / (2 * decel) : 0);
  return a0 + (t - restartAt) * W0 * ss(restartAt, restartAt + .3, t);
}
function spaceShot(t, lt, o) {
  arrowRing.visible = false; tiny.sprite.visible = false;
  earth.rotation.set(0.35, 0, 0.25);
  earth.userData.planet.rotation.y = o.ang;
  earth.userData.clouds.rotation.y = o.cloudAng ?? o.ang * 1.04;
  const k = shake(t, o.jolt ?? -9, 0.6, 0.6);
  E.cam(v3(k, lerp(o.y0 ?? 3, o.y1 ?? 2, o.p) + k * .5, lerp(o.z0 ?? 52, o.z1 ?? 40, sss(0, 1, o.p))), v3(0, 0, 0), 40, k * 4);
}

const HERO_ROLL = (t) => 0;
const shots = [];
const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update });

// A — title: the Earth spins... and stops (hook)
S(0, 2.3, 'space', 'space', (t, lt, p) => {
  spaceShot(t, lt, { ang: spinAngle(t, 1.38) + 2, p, z0: 80, z1: 60, jolt: 1.38, cloudAng: (spinAngle(t, 1.38) + 2) * 1.04 + Math.max(0, t - 1.38) * .5 });
});
// B — calm walk in the city
S(2.3, 5.85, 'city', 'day', (t, lt, p) => {
  cityState('calm', t);
  const x = -12 + lt * 1.55;
  const stopK = ss(5.25, 5.55, t);
  const hx = x - stopK * 0.0;
  hero.set(hx, 0.3, 4.6, 0.3);
  const w = E.walkPose(lt, 1.6, 1 - stopK);
  hero.draw(Object.assign({}, w, { face: stopK > .5 ? 'worried' : 'smile', headTilt: stopK * -10, look: [stopK * .2, -stopK], blink: E.blinkAt(t) && stopK < .5, armL: stopK > .5 ? [15, 10] : w.armL, armR: stopK > .5 ? [-15, -10] : w.armR }));
  placePed(peds[0], 10 - lt * 1.3, 5.3, Object.assign(E.walkPose(lt + .3, 1.5), { face: 'smile', blink: E.blinkAt(t, 2) }), -1);
  placePed(peds[1], -20 + lt * 1.2, -5.0, Object.assign(E.walkPose(lt + .6, 1.4), { face: 'neutral' }), 1);
  placePed(peds[2], 4, -5.6, Object.assign({}, E.POSES.phone, { face: 'neutral', blink: E.blinkAt(t, 1), look: [.3, .6] }), -1);
  const cx = hx + 0.4;
  E.cam(v3(cx + 1.8, 1.6, 13.2 - lt * .3), v3(cx, 0.35, 4.6), 40);
  E.aimSun(v3(cx, 0, 0), 30);
});
// C — the globe stops (insert) + 5 s timer appears
S(5.85, 8.95, 'space', 'space', (t, lt, p) => {
  spaceShot(t, lt, { ang: spinAngle(t, 6.85) + 4, p, z0: 72, z1: 60, y0: 1, y1: 0, jolt: 6.85 });
});
// D — aerial over the city, glide down to the hero; everything jolts on "cambia"
S(8.95, 12.4, 'city', 'day', (t, lt, p) => {
  cityState('calm', t);
  const jolt = 11.7, after = Math.max(0, t - jolt);
  const hx = 0;
  hero.set(hx + after * after * 6, 0.3 + (after > 0 ? Math.sin(Math.min(after * 5, Math.PI)) * .3 : 0), 4.6, 0.3);
  hero.draw(after > 0 ? Object.assign(E.flailPose(t), { rot: -after * 30 }) : { face: 'worried', look: [0, -1], headTilt: -12, blink: E.blinkAt(t) });
  placePed(peds[3], -5, -5.4, after > 0 ? Object.assign(E.flailPose(t + 1), {}) : Object.assign({}, E.POSES.point, { face: 'shock' }), 1);
  if (after > 0) { peds[3].set(-5 + after * after * 7, 0.3 + after * 2, -5.4, .3); }
  cars.forEach(o => { if (after > 0) { o.c.position.x += after * after * 25; o.c.rotation.z = -after * 2; o.c.position.y = after * 3; } });
  const pe = sss(0, 0.75, p);
  const pos = lv([-22, 70, 60], [hx - 2, 2.2, 13], pe), look = lv([0, 0, -10], [hx, 0.6, 4], pe);
  const k = shake(t, jolt, 0.5, 0.7);
  E.cam(v3(pos.x + k, pos.y + k * .6, pos.z), look, lerp(50, 36, pe), lerp(-4, 0, pe) + k * 6);
  E.aimSun(v3(hx, 0, 0), lerp(80, 30, pe));
});
// E — diagram: planet stops, the man keeps going (inertia)
S(12.4, 17.0, 'space', 'space', (t, lt, p) => {
  earth.rotation.set(Math.PI / 2 - 0.12, 0, 0); // spin axis toward camera
  const stopT = 13.6;
  const ang = spinAngle(t, stopT) * 1.6;
  earth.userData.planet.rotation.y = ang; earth.userData.clouds.rotation.y = ang * 1.0 + Math.max(0, t - stopT) * 1.4;
  arrowRing.visible = t < stopT + 0.1; arrowRing.rotation.z = 0;
  tiny.sprite.visible = true;
  // man stands on top rim; after stop he keeps the old speed and leaves along the tangent (to the right)
  const fly = Math.max(0, t - 15.3);
  const tx = fly * fly * 3.5 + fly * 2.5, ty = 10.25 + fly * fly * 0.9;
  tiny.sprite.position.set(tx, ty, 0.5);
  tiny.sprite.scale.set(1.69 * 1.3, 2.53 * 1.3, 1);
  tiny.draw(fly > 0 ? Object.assign(E.flailPose(t), { rot: -fly * 70 }) : (t > stopT ? { face: 'worried', look: [.5, 0], blink: E.blinkAt(t) } : { face: 'smile', blink: E.blinkAt(t) }));
  const k = shake(t, stopT, 0.4, 0.5);
  E.cam(v3(k + 2 + lt * 0.3, 7.5, 30 - lt * 1.4), v3(1.5 + lt * .2, 6.5, 0), 40, k * 3);
});
// F — everything flies east (to the right)
S(17.0, 20.85, 'city', 'storm', (t, lt, p) => {
  cityState('calm', t);
  cars.forEach(o => { o.c.visible = false; });
  // camera travels east with the flying hero
  const travel = lt * 14 + lt * lt * 2;
  const hx = travel + 2;
  hero.set(hx, 3.2 + Math.sin(lt * 3) * .6, 4, 0.3); hero.shadow.visible = false;
  hero.draw(Object.assign(E.flailPose(t), { rot: -20 - lt * 40, face: 'scared' }));
  junk.forEach((j, i) => { j.m.visible = true; const tt = lt + j.seed * .07; j.m.position.set(j.x0 + tt * (j.vx * .35) + hx * .65 - 5, Math.max(.5, j.y0 + Math.sin(tt * 2 + i) * 2), j.z0); j.m.rotation.set(tt * j.spin, tt * j.spin * .7, tt * j.spin * .4); });
  cars.slice(0, 3).forEach((o, i) => { o.c.visible = true; o.c.position.set(hx - 8 + i * 6 + Math.sin(lt * 2 + i) * 2, 1.5 + i * 1.6 + Math.sin(lt * 3 + i), -2 - i * 1.5); o.c.rotation.set(lt * (2 + i), lt * (1 + i * .5), lt * 3); });
  peds.slice(0, 2).forEach((pd, i) => { pd.group.visible = true; pd.set(hx - 4 - i * 5, 4 + i * 2 + Math.sin(lt * 4 + i), -1 - i * 3, .3); pd.shadow.visible = false; pd.draw(Object.assign(E.flailPose(t + i), { rot: -lt * 90 - i * 60 })); });
  trees.forEach((tr) => tr.rotation.z = -0.5 - Math.sin(t * 9) * .08);
  const k = rumble(t, .35);
  E.cam(v3(hx + 1, 3.6 + k, 16), v3(hx + 1.5, 3.2, 2), 42, -3 + k * 3);
  E.aimSun(v3(hx, 0, 0), 30);
});
// G — buildings and vehicles get ripped apart
S(20.85, 23.4, 'city', 'storm', (t, lt, p) => {
  cityState('calm', t);
  hero.group.visible = false;
  buildings.forEach((B) => { const r = Math.max(0, lt - B.seed * 1.2); B.b.rotation.z = -Math.min(.35, r * r * .25); B.b.position.x = B.x0 + r * r * 3; });
  cars.forEach((o, i) => { o.c.visible = true; const r = Math.max(0, lt - .4 - i * .08); o.c.position.set(-40 + i * 9 + r * r * 14, .2 + Math.max(0, Math.sin(r * 2.5 + i)) * (2 + i * .4), o.lane * 1.2); o.c.rotation.set(r * 2, Math.PI / 2, -r * 4); });
  junk.forEach((j, i) => { j.m.visible = true; const tt = lt + j.seed * .05; j.m.position.set(-40 + j.x0 + tt * j.vx * .6, j.y0 + 4 + Math.sin(tt * 3 + i) * 2, j.z0 - 8); j.m.rotation.set(tt * j.spin, tt * j.spin, 0); });
  const k = rumble(t, .4);
  E.cam(v3(-20 + lt * 3, 2.2 + k, 22), v3(-10 + lt * 4, 9, -8), 50, 5 + k * 2);
  E.aimSun(v3(-10, 0, -8), 50);
});
// H — the oceans: a giant wave runs east over the coast
S(23.4, 26.55, 'coast', 'storm', (t, lt, p) => {
  const pa = sea.geometry.attributes.position;
  for (let i = 0; i < pa.count; i++) { const x = seaBase[i * 3], z = seaBase[i * 3 + 2]; pa.setY(i, Math.sin(x * .08 + t * 3) * .8 + Math.cos(z * .1 + t * 2) * .6 - 0.4); }
  pa.needsUpdate = true; sea.geometry.computeVertexNormals();
  const wx = lerp(-110, 75, easeIn(0, 1, p) * .5 + p * .5);
  const hgt = lerp(.75, 1.25, p);
  wave.position.set(wx, -1, 0); wave.scale.set(1, hgt, 1);
  houses.forEach(o => { const hit = wx + 6 - o.x0; if (hit > 0) { o.h.position.x = o.x0 + hit * .9; o.h.rotation.z = -Math.min(1.4, hit * .08); o.h.position.y = .6 + Math.min(6, hit * .3); } else { o.h.position.set(o.x0, .6, o.z0); o.h.rotation.z = 0; } });
  const k = rumble(t, .3) + shake(t, 25.3, .5, .6);
  E.cam(v3(110 - lt * 2, 20 + k, 40), v3(lerp(-20, 30, p), lerp(12, 9, p), -5), 50, -3 + k * 2);
  E.aimSun(v3(30, 0, 0), 80);
});
// I — "but there's something stranger": slow motion, floating
S(26.55, 28.85, 'city', 'weird', (t, lt, p) => {
  cityState('calm', t);
  cars.forEach(o => o.c.visible = false);
  hero.group.visible = true; hero.shadow.visible = false;
  hero.set(0, 4.2 + Math.sin(lt * 1.5) * .2, 4, 0.3);
  hero.draw(Object.assign({}, E.POSES.shock, { rot: -25 + lt * 6, face: 'awe', look: [.5, -.5], armL: [120, 30], armR: [-140, -10], legL: [30, -40], legR: [-20, -20] }));
  junk.forEach((j, i) => { j.m.visible = i < 16; const a = i / 16 * Math.PI * 2 + lt * .15; j.m.position.set(Math.cos(a) * (4 + (i % 3) * 2.2), 3 + Math.sin(a * 2) * 2.5, 4 + Math.sin(a) * (3 + (i % 3))); j.m.rotation.set(lt * .3 + i, lt * .2, 0); });
  const a = lerp(-0.5, 0.35, sss(0, 1, p));
  E.cam(v3(Math.sin(a) * 11, 4.6, 4 + Math.cos(a) * 11), v3(0, 4.3, 4), 40, 4);
  E.aimSun(v3(0, 0, 4), 25);
});
// J — countdown 3..2..1 → the Earth spins again
S(28.85, 32.6, 'space', 'space', (t, lt, p) => {
  spaceShot(t, lt, { ang: spinAngle(t, -5, 31.9) + 1, p, z0: 62, z1: 72, y0: 0, y1: 2, jolt: 31.9 });
});
// K — lands; he thinks everything is back to normal
S(32.6, 35.5, 'city', 'ruin', (t, lt, p) => {
  cityState('ruin', t);
  const land = ss(0, .35, lt);
  hero.group.visible = true; hero.shadow.visible = true;
  hero.set(0, 0.3 + (1 - land) * 6, 4, .3);
  const relief = lt > 1.2;
  hero.draw(land < 1 ? Object.assign(E.flailPose(t), { rot: (1 - land) * 60 }) : (relief ? Object.assign({}, E.POSES.hips, { face: 'happy', blink: E.blinkAt(t) }) : { squash: Math.max(0, .25 - (lt - .35) * 1.2), face: 'pain', armL: [60, 20], armR: [-60, -20], legL: [30, -10], legR: [-30, 10] }));
  const k = shake(t, 32.95, .4, .5);
  E.cam(v3(1.2 + k, 1.9, 11.5 - lt * .5), v3(0, 1.7, 4), 34, k * 4);
  E.aimSun(v3(0, 0, 4), 20);
});
// L — pull back: the disaster revealed
S(35.5, 39.65, 'city', 'ruin', (t, lt, p) => {
  cityState('ruin', t);
  hero.group.visible = true; hero.shadow.visible = true;
  hero.set(0, 0.3, 4, .3);
  hero.draw(Object.assign({}, E.POSES.shock, { face: 'shock', mouthOpen: .5 + .5 * Math.sin(t * 3) }));
  const pe = sss(0, 1, p);
  E.cam(lv([1, 1.8, 10], [-26, 32, 46], pe), lv([0, 1.6, 4], [8, 4, -12], pe), lerp(34, 48, pe), lerp(0, 4, pe));
  E.aimSun(v3(0, 0, -5), lerp(25, 90, pe));
});
// M — final question, close on the hero
S(39.65, 43.0, 'city', 'ruin', (t, lt, p) => {
  cityState('ruin', t);
  hero.group.visible = true; hero.shadow.visible = true;
  hero.set(0, 0.3, 4, .3);
  hero.draw({ face: lt > 1.6 ? 'worried' : 'neutral', look: [-1.2, 0.2], headTilt: 6, blink: E.blinkAt(t), armL: [10, 10], armR: [-35, -140] });
  E.cam(v3(-1.0 - lt * .12, 2.3, 7.4 - lt * .45), v3(0, 2.25, 4), 34, -2);
  E.aimSun(v3(0, 0, 4), 25);
});

// ================= 2D overlays =================
function timer(t) {
  // 5 → 0 between the stop (11.7) and the restart (31.9)
  let show = 0, val = 5;
  if (t > 7.6 && t < 8.95) { show = backOut(7.6, 7.9, t); val = 5; }
  else if (t >= 11.7 && t < 32.4) { show = 1; val = clamp(5 - (t - 11.7) / (31.9 - 11.7) * 5, 0, 5); }
  if (t >= 28.85 && t < 32.6) { // big countdown in the globe shot
    const n = Math.ceil(clamp(31.9 - t, 0, 3)); const fr = (31.9 - t) % 1;
    if (t < 31.9 && 31.9 - t < 3) E.bigText(String(n), W / 2, 820, 360, { color: '#ffd23f', scale: 0.8 + (fr) * .35, alpha: clamp(fr * 3) });
  }
  if (!show) return;
  const secs = Math.ceil(val - 1e-6);
  ctx.save(); ctx.translate(W / 2, 250); ctx.scale(show, show);
  E.roundRect(-200, -70, 400, 140, 70); ctx.fillStyle = val < 1.5 ? '#e0263d' : 'rgba(15,15,25,.82)'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; ctx.stroke();
  ctx.beginPath(); ctx.arc(-110, 0, 38, 0, 7); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 9; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-110, 0); ctx.lineTo(-110 + Math.sin(val * 1.2566) * 26, -Math.cos(val * 1.2566) * 26); ctx.stroke();
  ctx.font = '900 92px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
  ctx.fillText('0:0' + secs, 45, 6);
  ctx.restore();
}
const video = {
  duration: 43.0, sets, shots, words, subY: 1360,
  overlay(t, shot) {
    // title card
    if (t < 2.3) {
      const a = backOut(0.05, 0.4, t), out = 1 - ss(2.0, 2.3, t);
      E.bigText('LA TIERRA', W / 2, 330, 150, { scale: a, alpha: out, color: '#ffffff' });
      E.bigText('DEJA DE GIRAR', W / 2, 490, 118, { scale: backOut(0.7, 1.05, t), alpha: out, color: '#ffd23f' });
      E.flash(1 - ss(1.38, 1.6, t) - (t < 1.38 ? 1 : 0), '255,255,255');
    }
    if (t > 6.85 && t < 7.4) E.flash(.7 - (t - 6.85) * 1.4);
    if (t > 11.7 && t < 12.2) E.flash(.5 - (t - 11.7));
    if (shot.a === 12.4) { // diagram labels
      const a = ss(12.6, 12.9, t) * (1 - ss(13.6, 13.8, t));
      E.bigText('1.670 km/h', W / 2, 1650, 110, { alpha: a, color: '#ffd23f', scale: .9 + .1 * a });
      const b = ss(15.3, 15.5, t);
      if (b > 0) { E.bigText('¡SIGUE MOVIÉNDOSE!', W / 2, 1650, 84, { alpha: b, color: '#fff', scale: backOut(15.3, 15.6, t) }); }
    }
    if (shot.a === 17.0) { E.speedLines(t, .8, 'right'); const a = backOut(19.3, 19.6, t); if (t > 19.3) E.bigText('1.670 km/h', W / 2, 520, 130, { scale: a, color: '#ff5a36', rot: -0.06 }); }
    if (shot.a === 20.85) E.speedLines(t, .5, 'right');
    if (shot.a === 26.55) { ctx.fillStyle = 'rgba(60,20,90,.18)'; ctx.fillRect(0, 0, W, H); }
    if (t > 31.9 && t < 32.6) E.flash(1 - (t - 31.9) * 1.5);
    if (t > 32.6 && t < 32.9) E.flash(.8 - (t - 32.6) * 3, '0,0,0');
    if (t > 40.0) { const a = backOut(41.5, 41.85, t); if (t > 41.5) E.bigText('¿TE ATREVERÍAS?', W / 2, 400, 104, { scale: a, color: '#ffd23f' }); }
    timer(t);
    E.vignette(.38);
    if (t > 42.6) E.flash((t - 42.6) / .4, '0,0,0');
  },
};
// subtitles are replaced by the title card during the first words
video.words = words.words.filter(w => w.seg !== 0);
E.run(video);
