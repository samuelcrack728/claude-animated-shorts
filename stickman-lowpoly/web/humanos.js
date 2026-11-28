// UN MUNDO SIN HUMANOS — shot plan
import * as E from './engine.js';
const { THREE, Stick, v3, lv, ss, sss, easeOut, easeIn, backOut, clamp, lerp, shake, rumble, ctx, W, H } = E;
const words = await (await fetch('/src/humanos_words.json')).json();
const sets = {};
const basic = (c, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color: c, toneMapped: false }, o));
function canvasPlane(w, h, cw, ch) {
  const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, fog: false }));
  return { m, g, c, t };
}

// ================= CITY =================
sets.city = new THREE.Group();
const C = sets.city;
C.add(E.lowGround(900, 40, '#86bf5e', 14, 2, 110));
const road = E.box(400, .1, 9, '#41444c'); road.position.y = .05; road.castShadow = false; C.add(road);
for (let x = -200; x < 200; x += 6) { const d = E.box(2.6, .12, .3, '#f2f0e6'); d.position.set(x, .07, 0); d.castShadow = false; C.add(d); }
for (const z of [-6.5, 6.5]) { const s = E.box(400, .3, 4, '#cfc8bb'); s.position.set(0, .15, z); s.castShadow = false; C.add(s); }
const pal = ['#f2c48d', '#e98a6b', '#9cc7e0', '#f4e2b8', '#c9a3d9', '#f0a6a0', '#a9d8b8', '#ffd27a'];
E.srand(8);
const facades = [];
for (let x = -150; x < 150;) {
  const w = E.rr(8, 13), d = E.rr(8, 11), h = E.rr(9, 26);
  const b = E.building(w, h, d, { color: pal[Math.floor(E.rnd() * 8)], seed: Math.floor(E.rnd() * 99) });
  b.position.set(x + w / 2, .3, -9 - d / 2); C.add(b); facades.push({ b, x: x + w / 2, w, h, d });
  x += w + E.rr(1, 3);
}
// buildings across the street (far side of the camera only on wides)
for (let x = -150; x < 150;) { const w = E.rr(8, 13), d = 10, h = E.rr(8, 20); const b = E.building(w, h, d, { color: pal[Math.floor(E.rnd() * 8)], seed: Math.floor(E.rnd() * 99) }); b.position.set(x + w / 2, .3, 22 + d / 2); C.add(b); x += w + E.rr(1, 4); }
// giant screens on facades (they switch on at night)
const screens = [];
for (const f of facades) {
  if (Math.abs(f.x) > 70) continue;
  const sw = Math.min(f.w * .8, 9), sh = sw * .56;
  const s = canvasPlane(sw, sh, 512, 288); s.m.position.set(f.x, Math.min(f.h - sh / 2 - 1, 5 + sh / 2 + Math.abs(f.x % 3)), -9 + .06); C.add(s.m); screens.push(s);
  const frame = E.box(sw + .3, sh + .3, .2, '#22252c'); frame.position.copy(s.m.position); frame.position.z -= .12; C.add(frame); s.m.userData.frame = frame;
}
// Daniel's house
const house = new THREE.Group();
{ const b = E.box(8, 6, 7, '#ffe0b0'); b.position.y = 3.3; house.add(b);
  const roof = E.mesh(E.facet(new THREE.ConeGeometry(6.2, 3, 4)), E.mat('#c4553f')); roof.rotation.y = Math.PI / 4; roof.position.y = 7.8; house.add(roof);
  for (const x of [-2.5, 2.5]) { const wn = E.box(1.4, 1.4, .1, '#7fb2e0'); wn.position.set(x, 3.8, 3.52); house.add(wn); } }
house.position.set(-20, 0, -12); C.add(house);
const doorPivot = new THREE.Group(); doorPivot.position.set(-20.8, .3, -8.45); C.add(doorPivot);
const door = E.box(1.6, 2.8, .15, '#7a4a2a'); door.position.set(.8, 1.4, 0); doorPivot.add(door);
const knob = E.box(.15, .15, .15, '#e0c050'); knob.position.set(1.4, 1.4, .1); doorPivot.add(knob);
const doorHole = E.box(1.6, 2.8, .05, '#2a1a10'); doorHole.position.set(-20, 1.7, -8.48); C.add(doorHole);
// abandoned cars
const carCols = ['#e2483d', '#2f7de1', '#f2b632', '#3cb371', '#ffffff', '#8e5bd6'];
const cars = [];
[[0, 2.0, .35], [9, -2.1, -.2], [16, 1.2, 1.2], [-8, -2.3, .1], [26, 2, -.5], [34, -1.5, .3]].forEach(([x, z, r], i) => { const c = E.car(carCols[i]); c.position.set(x, .1, z); c.rotation.y = Math.PI / 2 + r; C.add(c); cars.push(c); });
// open car door on the first car
{ const dr = E.box(.08, .7, 1.4, carCols[0]); dr.position.set(1.15, .7, .5); dr.rotation.y = -0.9; cars[0].add(dr); }
// shops with OPEN signs
const shopSigns = [];
for (const [x, label, col] of [[44, 'ABIERTO', '#3cff8a'], [56, 'ABIERTO 24H', '#ffd23f'], [68, 'ABIERTO', '#ff5ac8']]) {
  const s = E.text3d(label, { color: col, glow: col, size: 150, w: 4.5, bg: 'rgba(20,20,30,.9)' }); s.position.set(x, 3.6, -8.85); C.add(s); shopSigns.push(s);
  const awn = E.box(6, .3, 1.6, col); awn.position.set(x, 4.6, -8.2); awn.rotation.x = .3; C.add(awn);
  const dr = E.box(2, 2.8, .1, '#1b2a38'); dr.position.set(x, 1.7, -8.9); C.add(dr);
}
// bench + ringing phone
const bench = new THREE.Group(); { const s = E.box(3, .2, .9, '#8a5a32'); s.position.y = .75; bench.add(s); const bk = E.box(3, .9, .12, '#8a5a32'); bk.position.set(0, 1.3, -.4); bench.add(bk); for (const x of [-1.3, 1.3]) { const l = E.box(.12, .75, .8, '#333'); l.position.set(x, .37, 0); bench.add(l); } }
bench.position.set(87, .3, -6.6); C.add(bench);
const phone = E.box(.4, .06, .8, '#111'); phone.position.set(87.3, 1.14, -6.4); C.add(phone);
const phoneScr = new THREE.Mesh(new THREE.PlaneGeometry(.34, .7), basic('#7fe0ff')); phoneScr.rotation.x = -Math.PI / 2; phoneScr.position.set(87.3, 1.18, -6.4); C.add(phoneScr);
// trash can + bushes for the "prank" bit
const can = new THREE.Group(); { const b = E.mesh(E.facet(new THREE.CylinderGeometry(.45, .4, 1.1, 8)), E.mat('#6c7a86', { metal: .4 })); b.position.y = .55; can.add(b); }
const lid = E.mesh(E.facet(new THREE.CylinderGeometry(.5, .5, .1, 8)), E.mat('#55626e', { metal: .4 }));
can.position.set(104, .3, -5.6); lid.position.set(104, 1.45, -5.6); C.add(can, lid);
for (const [x, z] of [[100, -7.6], [107, -7.8], [110, -7.4]]) { const b = E.mesh(E.facet(new THREE.IcosahedronGeometry(1.1, 0), .4, x), E.mat('#3f8f3a')); b.position.set(x, .9, z); b.scale.y = .8; C.add(b); }
// trees, lamps, tumbleweed
const lamps = [];
for (let x = -140; x < 140; x += 12) { const t = E.tree(1, x % 24 ? '#4f9b3a' : '#69b04a', Math.floor(x)); t.position.set(x + 3, .3, -7.6); C.add(t); const l = E.lamp(); l.position.set(x + 8, .3, -5.2); C.add(l); lamps.push(l); }
const weed = new THREE.Group(); { for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.6 - i * .1, 1), new THREE.MeshStandardMaterial({ color: '#a07a40', wireframe: true })); m.rotation.set(i, i * 2, 0); weed.add(m); } }
C.add(weed);
const clouds = []; for (let i = 0; i < 10; i++) { const c = E.cloud(E.rr(1.5, 2.5), i + 3); c.position.set(-150 + i * 34, E.rr(45, 70), -E.rr(60, 160)); C.add(c); clouds.push(c); }
const moon = new THREE.Mesh(new THREE.CircleGeometry(9, 24), basic('#fff6d0', { fog: false })); moon.position.set(40, 90, -300); C.add(moon);

// ================= SUPERMARKET =================
sets.market = new THREE.Group();
const MK = sets.market;
{ const f = E.box(30, .2, 50, '#f1ece2', { rough: .4 }); f.position.y = -.1; MK.add(f);
  const bw = E.box(30, 8, .3, '#e8f2f8'); bw.position.set(0, 4, -20); MK.add(bw);
  for (const s of [-1, 1]) { const sw = E.box(.3, 8, 50, '#dfeaf2'); sw.position.set(s * 15, 4, 0); MK.add(sw); }
  const sign = E.text3d('SÚPER', { color: '#ff3f3f', size: 200, w: 8 }); sign.position.set(0, 6.4, -19.8); MK.add(sign);
  for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(.6, .08, 40), basic('#ffffff')); l.position.set(-10 + i * 4, 7.9, -2); MK.add(l); } }
const prodCols = ['#e2483d', '#2f7de1', '#f2b632', '#3cb371', '#ff8a3a', '#c070e0', '#ffffff', '#ff5ac8'];
E.srand(3);
for (const x of [-9, -3, 3, 9]) {
  const sh = new THREE.Group();
  const frame = E.box(1.6, 3.4, 18, '#c9ced6'); frame.position.y = 1.7; sh.add(frame);
  for (let lvl = 0; lvl < 4; lvl++) for (let k = 0; k < 18; k++) for (const side of [-1, 1]) {
    const col = prodCols[Math.floor(E.rnd() * 8)]; const isCan = E.rnd() < .4;
    const p = isCan ? E.mesh(new THREE.CylinderGeometry(.18, .18, .5, 7), E.mat(col, { rough: .4 }), false) : E.box(.35, .55, .5, col, {});
    p.castShadow = false; p.position.set(side * .95, .55 + lvl * .8, -8.5 + k * 1); sh.add(p);
  }
  sh.position.set(x, 0, -6); MK.add(sh);
}
const cart = new THREE.Group();
{ const basket = E.box(1.2, .8, 1.8, '#c0c8d0', { metal: .6, rough: .3 }); basket.position.y = 1.1; cart.add(basket); const handle = E.box(1.2, .08, .08, '#e2483d'); handle.position.set(0, 1.6, .95); cart.add(handle);
  const wg = new THREE.CylinderGeometry(.15, .15, .1, 8); wg.rotateZ(Math.PI / 2); for (const [x, z] of [[-.5, .7], [.5, .7], [-.5, -.7], [.5, -.7]]) { const w = E.mesh(wg, E.mat('#222')); w.position.set(x, .15, z); cart.add(w); }
  for (let i = 0; i < 9; i++) { const p = E.box(.3, .4, .3, prodCols[i % 8]); p.position.set(-.35 + (i % 3) * .35, 1.55 + Math.floor(i / 3) * .1, -.5 + Math.floor(i / 3) * .4); p.rotation.y = i; cart.add(p); } }
MK.add(cart);
const flying = []; for (let i = 0; i < 10; i++) { const p = E.box(.35, .5, .35, prodCols[i % 8]); MK.add(p); flying.push(p); }
const mLight = new THREE.PointLight('#ffffff', 20, 40); mLight.position.set(0, 7, 0); MK.add(mLight);

// ================= CAST =================
const dan = new Stick({ accent: '#33c26b', hat: 'cap' });
C.add(dan.group);
function bring(set) { if (dan.group.parent !== set) set.add(dan.group); dan.group.visible = true; dan.shadow.visible = true; dan.sprite.scale.set(1.69, 2.53, 1); }

// screen content
const MSG1 = ['LA HUMANIDAD', 'REGRESARÁ EN 24 HORAS'];
function drawScreen(s, t, i) {
  const g = s.g; const on = t > 28.75 + i * .015;
  g.fillStyle = '#0d1016'; g.fillRect(0, 0, 512, 288);
  if (!on) { s.t.needsUpdate = true; return; }
  if (t < 30.5) { // static burst then white glow
    E.srand(Math.floor(t * 30) + i * 7);
    for (let k = 0; k < 220; k++) { g.fillStyle = E.rnd() < .5 ? '#fff' : '#8ad'; g.fillRect(E.rr(0, 512), E.rr(0, 288), E.rr(4, 22), 4); }
    if (t > 29.4) { g.fillStyle = 'rgba(200,235,255,.85)'; g.fillRect(0, 0, 512, 288); }
  } else {
    g.fillStyle = '#05080f'; g.fillRect(0, 0, 512, 288);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const type = clamp((t - 31.9) / 1.6);
    g.font = '900 36px Inter'; g.fillStyle = '#ffffff';
    if (t > 31.9) { const l0 = MSG1[0].slice(0, Math.ceil(type * 2 * MSG1[0].length)); g.fillText(l0, 256, 78); if (type > .5) g.fillText(MSG1[1].slice(0, Math.ceil((type - .5) * 2 * MSG1[1].length)), 256, 132); }
    if (t > 36.55) { g.font = '900 32px Inter'; g.fillStyle = Math.floor(t * 8) % 4 ? '#ff2f3f' : '#ff8a8a'; g.fillText('UNO DE USTEDES', 256, 200); g.fillText('NO DEBERÍA REGRESAR', 256, 242); }
    else if (t > 34.8) { g.fillStyle = '#ff2f3f'; g.fillRect(150, 215, 212 * ((t * 2) % 1), 6); }
  }
  s.t.needsUpdate = true;
}
function cityState(t, night = false) {
  screens.forEach((s, i) => { s.m.visible = night; s.m.userData.frame.visible = night; if (night) drawScreen(s, t, i); });
  weed.visible = false; moon.visible = night; clouds.forEach(c => c.visible = !night);
  doorPivot.rotation.y = 0;
  lamps.forEach(l => l.children[2].material.emissiveIntensity = night ? 3 : .3);
  cars.forEach(c => c.visible = !(night && Math.abs(c.position.x - 10) < 8));
}

const ENV = {
  day: { skyTop: '#2f7ee0', skyBot: '#cfe8ff', fog: ['#cfe8ff', 80, 420], hemiSky: '#c7e2ff', hemiGround: '#7a6a50', hemiI: 1.15, sunI: 2.4, sunDir: [-.6, 1, .55] },
  sunset: { skyTop: '#5b4a9a', skyBot: '#ffb070', fog: ['#f0a070', 60, 380], hemiSky: '#ffd0b0', hemiGround: '#5a4a40', hemiI: 1.0, sunI: 2.6, sunColor: '#ffb070', sunDir: [-.9, .25, .5] },
  night: { skyTop: '#060a1e', skyBot: '#1c2550', fog: ['#141a38', 50, 300], hemiSky: '#6070b0', hemiGround: '#20202a', hemiI: .55, sunI: .5, sunColor: '#90a8ff', sunDir: [.3, .9, .6], stars: true, exposure: 1.05 },
  market: { skyTop: '#fff', skyBot: '#fff', fog: null, hemiSky: '#ffffff', hemiGround: '#b0b0a0', hemiI: 1.3, sunI: 1.4, sunColor: '#fff', sunDir: [.3, .9, .8] },
};
const shots = [];
const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update });

// A — HOOK: empty city, crash-zoom to Daniel yelling
S(0, 1.75, 'city', 'day', (t, lt, p) => {
  cityState(t); bring(C);
  dan.set(4, .3, 0, .3);
  dan.draw({ face: 'shock', mouthOpen: 1, armL: [150, 30], armR: [-150, -30], legL: [16, 0], legR: [-16, 0] });
  weed.visible = true; weed.position.set(-6 + t * 6, .7 + Math.abs(Math.sin(t * 6)) * .5, 3); weed.rotation.z = -t * 8;
  const pe = easeOut(0, .9, t);
  E.cam(lv([4, 60, 40], [4.6, 1.8, 7.5], pe), lv([4, 0, -5], [4, 1.5, 0], pe), lerp(55, 42, pe), lerp(-15, 0, pe) + shake(t, .9, 2, .4));
  E.aimSun(v3(4, 0, 0), lerp(70, 25, pe));
});
// B — he leaves his house with his coffee... and drops it
S(1.75, 4.7, 'city', 'day', (t, lt, p) => {
  cityState(t); bring(C);
  doorPivot.rotation.y = -1.6 * easeOut(1.8, 2.2, t);
  const walk = clamp((t - 2.1) / 1.4);
  const x = -20 + walk * 1.6, z = -8 + walk * 2.4;
  dan.set(x, .3, z, .3);
  const freeze = t > 3.75;
  const mugY = freeze ? Math.min(1, (t - 3.75) * 2.2) : 0;
  const mug = (g, J) => { const [hx, hy] = J.aR[2]; const yy = hy + mugY * mugY * 300; g.save(); g.translate(hx + 10, yy - 10); g.rotate(mugY * 4); g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 7; g.fillRect(-20, -26, 40, 46); g.strokeRect(-20, -26, 40, 46); g.beginPath(); g.arc(24, -4, 12, -1.3, 1.3); g.stroke(); if (mugY > .95) { g.fillStyle = '#7a4a2a'; g.beginPath(); g.ellipse(0, 20, 60, 10, 0, 0, 7); g.fill(); } g.restore(); };
  if (!freeze) dan.draw(Object.assign(walk > 0 && walk < 1 ? E.walkPose(lt, 1.4) : {}, { face: 'smile', armR: [-40, -110], blink: E.blinkAt(t), extra: mug }));
  else dan.draw({ face: 'shock', mouthOpen: .8, armR: [-40, -60], armL: [20, 20], extra: mug, squash: shake(t, 3.75, .06, .3) });
  const punch = ss(3.75, 3.95, t);
  E.cam(v3(x + 1.4, 1.8, z + lerp(7.5, 4.2, punch)), v3(x, 1.4 + punch * .3, z), lerp(42, 34, punch), shake(t, 3.75, 3, .4));
  E.aimSun(v3(x, 0, z), 25);
});
// C — nobody on the streets (tumbleweed)
S(4.7, 6.4, 'city', 'day', (t, lt, p) => {
  cityState(t); bring(C);
  dan.set(-17, .3, -3.5, .3);
  dan.draw({ face: 'worried', look: [Math.sin(t * 4) > 0 ? 1 : -1, 0], headTilt: Math.sin(t * 4) > 0 ? 8 : -8, armL: [15, 10], armR: [-15, -10] });
  weed.visible = true; weed.position.set(-28 + lt * 7, .7 + Math.abs(Math.sin(lt * 6)) * .5, 1.5); weed.rotation.z = -lt * 9;
  E.cam(v3(-17 + lt * .4, 1.3, 14), v3(-17, 3.2, -4), 52, 0);
  E.aimSun(v3(-17, 0, -3), 30);
});
// D1 — abandoned cars
S(6.4, 8.1, 'city', 'day', (t, lt, p) => {
  cityState(t); bring(C);
  dan.set(4 + lt * 1.4, .3, 4.6, .3); dan.draw(Object.assign(E.walkPose(lt, 1.3), { face: 'worried', look: [-.5, 0], blink: E.blinkAt(t) }));
  E.cam(v3(lerp(-4, 4, sss(0, 1, p)), 2.2, 12), v3(lerp(1, 5, p), 1.4, 0), 48, -3);
  E.aimSun(v3(4, 0, 0), 30);
});
// D2 — shops open
S(8.1, 9.3, 'city', 'day', (t, lt, p) => {
  cityState(t); bring(C);
  dan.set(50 + lt * 1.5, .3, -5.4, .3); dan.draw(Object.assign(E.walkPose(lt, 1.3), { face: 'awe', look: [0, -1] }));
  shopSigns.forEach((s, i) => s.scale.setScalar(1 + .06 * Math.sin(t * 10 + i)));
  E.cam(v3(lerp(46, 60, p), 2.4, 4), v3(lerp(47, 59, p), 3.2, -9), 54, 2);
  E.aimSun(v3(55, 0, -8), 30);
});
// D3 — phones still ringing; he answers, nobody there
S(9.3, 11.3, 'city', 'day', (t, lt, p) => {
  cityState(t); bring(C);
  const pick = t > 10.35;
  phone.visible = !pick; phoneScr.visible = !pick;
  phone.position.set(87.3 + (pick ? 0 : Math.sin(t * 60) * .03), 1.14, -6.4); phoneScr.position.x = phone.position.x;
  phoneScr.material.color.set(Math.floor(t * 8) % 2 ? '#7fe0ff' : '#ffffff');
  dan.set(86.2, .3, -5.4, .3);
  const ph = (g, J) => { if (!pick) return; const [x, y] = J.aR[2]; g.fillStyle = '#111'; g.fillRect(x - 14, y - 60, 28, 56); };
  dan.draw(pick ? { face: t > 10.8 ? 'worried' : 'smile', armR: [-25, -135], armL: [10, 10], extra: ph, mouthOpen: .5, look: [.5, 0] } : { face: 'awe', look: [.6, .8], armL: [10, 10], armR: [-30, -20] });
  E.cam(v3(87.6, 2.1, -.4 - lt * .3), v3(86.8, 1.3, -6.2), 42, 0);
  E.aimSun(v3(87, 0, -6), 20);
});
// E — the whole of humanity has vanished: spiral up
S(11.3, 13.4, 'city', 'day', (t, lt, p) => {
  cityState(t); bring(C);
  dan.set(0, .3, 0, .3); dan.draw({ face: 'shock', mouthOpen: 1, armL: [150, 30], armR: [-150, -30], legL: [16, 0], legR: [-16, 0] });
  const pe = sss(0, 1, p); const a = pe * 2.2;
  E.cam(v3(Math.sin(a) * lerp(5, 30, pe), lerp(2, 55, pe), Math.cos(a) * lerp(5, 30, pe)), v3(0, lerp(1.3, 0, pe), 0), lerp(40, 50, pe), lerp(0, 10, pe));
  E.aimSun(v3(0, 0, 0), lerp(25, 70, pe));
});
// F — "it's a prank!": looking for the hidden camera
S(13.4, 16.3, 'city', 'day', (t, lt, p) => {
  cityState(t); bring(C);
  const liftT = 15.0; const lift = ss(liftT, liftT + .3, t);
  lid.position.set(104, 1.45 + lift * 1.7, -5.6); lid.rotation.z = lift * .4;
  dan.set(103, .3, -4.8, .3);
  if (t < liftT) dan.draw({ face: 'happy', armR: [-95, 0], armL: [40, -110], blink: E.blinkAt(t), lean: -4, look: [1, 0] });
  else dan.draw({ face: t > 15.5 ? 'cool' : 'smile', armR: [-160, 0], armL: [10, 10], look: [.6, .6] });
  const k = shake(t, 15.4, .05, .3);
  E.cam(v3(103.8 + k, 2.0, 2.8 - lt * .2), v3(103.6, 1.5, -5.6), 42, 0);
  E.aimSun(v3(104, 0, -6), 20);
});
// G1 — running all over the city
S(16.3, 18.0, 'city', 'day', (t, lt, p) => {
  cityState(t); bring(C);
  const x = -40 + lt * 9;
  dan.set(x, .3, 4.5, .3); dan.draw(Object.assign(E.runPose(t, 2.6), { face: 'worried', mouthOpen: 1 }));
  E.cam(v3(x + 3, 1.2, 11), v3(x + 1, 1.5, 3), 50, -5);
  E.aimSun(v3(x, 0, 3), 30);
});
// G2 — completely alone (sunset, long shot)
S(18.0, 20.3, 'city', 'sunset', (t, lt, p) => {
  cityState(t); bring(C);
  dan.set(10, .3, 0, .3); dan.draw({ face: 'sad', headTilt: 14, look: [0, 1], armL: [5, 5], armR: [-5, -5], blink: E.blinkAt(t) });
  weed.visible = true; weed.position.set(2 + lt * 3.5, .7 + Math.abs(Math.sin(lt * 5)) * .4, 1.5); weed.rotation.z = -lt * 6;
  E.cam(v3(10, 3.5 + lt * .6, 20 + lt * 2), v3(10, 2.5, 0), 40, 0);
  E.aimSun(v3(10, 0, 0), 40);
});
// H1 — into the supermarket with a cart
S(20.3, 22.45, 'market', 'market', (t, lt, p) => {
  bring(MK);
  const z = lerp(14, 2, easeIn(0, 1, p) * .5 + p * .5);
  cart.position.set(0, 0, z - 1.4); cart.rotation.y = 0;
  dan.set(0, 0, z, 0); dan.draw(Object.assign(E.runPose(t, 2.2), { face: 'happy', facing: -1, armL: [70, 20], armR: [80, 10] }));
  flying.forEach(f => f.visible = false);
  E.cam(v3(1.6, 2.6, z + 7), v3(0, 1.6, z - 3), 50, 0);
});
// H2 — riding the cart down the aisle, grabbing everything
S(22.45, 25.15, 'market', 'market', (t, lt, p) => {
  bring(MK);
  const z = lerp(8, -10, p);
  cart.position.set(0, 0, z); cart.rotation.y = Math.sin(t * 6) * .05;
  dan.set(0, 1.35, z + .3, 1.35); dan.shadow.visible = false;
  const snack = (g, J) => { const [x, y] = J.aR[2]; g.fillStyle = '#f2b632'; g.strokeStyle = '#111'; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y - 10, 34, 20, .3, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#3cb371'; g.fillRect(x - 30, y - 18, 60, 8); };
  dan.draw({ face: 'happy', glasses: t > 23.8, armL: [150, 20], armR: [-120, -40], legL: [10, 0], legR: [-10, 0], extra: snack, facing: 1 });
  flying.forEach((f, i) => { f.visible = true; const ph = ((t * 1.5 + i * .37) % 1); const side = i % 2 ? -1 : 1; f.position.set(lerp(side * 2.2, side * .2, ph), 1.2 + Math.sin(ph * Math.PI) * 2, z - 1 + i * .1); f.rotation.set(ph * 6, ph * 4, 0); });
  E.cam(v3(1.2 + Math.sin(t) * .3, 2.6, z - 5.5), v3(0, 1.9, z), 52, 3);
});
// I — night: every screen in the world turns on at the same time
S(25.15, 30.5, 'city', 'night', (t, lt, p) => {
  cityState(t, true); bring(C);
  dan.set(12, .3, 1, .3);
  const jump = t > 28.75 ? Math.max(0, Math.sin(Math.min((t - 28.75) * 7, Math.PI))) * .9 : 0;
  dan.sprite.position.y = .3 + jump;
  const pop = (g, J) => { const [x, y] = J.aL[2]; g.fillStyle = '#e2483d'; g.strokeStyle = '#111'; g.lineWidth = 6; g.fillRect(x - 24, y - 40, 48, 50); g.strokeRect(x - 24, y - 40, 48, 50); g.fillStyle = '#fff'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x - 16 + k * 11, y - 44, 9, 0, 7); g.fill(); } };
  dan.draw(t < 28.75 ? { face: 'sleep', armL: [60, -100], armR: [-20, -20], extra: pop, zzz: t > 26.3 ? t : 0 } : { face: 'shock', mouthOpen: 1, armL: [150, 30], armR: [-150, -30], extra: pop });
  const pe = sss(0, 1, ss(28.6, 30.4, t));
  E.cam(lv([13, 1.6, 9.5], [16, 3.5, 22], pe), lv([12, 1.4, 1], [10, 6, -9], pe), lerp(40, 54, pe), shake(t, 28.77, 2, .5));
  E.aimSun(v3(12, 0, -2), 40);
});
// J — the message: humanity returns in 24 hours (he celebrates)
S(30.5, 34.7, 'city', 'night', (t, lt, p) => {
  cityState(t, true); bring(C);
  const s = screens.reduce((a, b) => Math.abs(b.m.position.x - 10) < Math.abs(a.m.position.x - 10) ? b : a);
  dan.set(s.m.position.x + .5, .3, -3, .3);
  const party = t > 33.6;
  const j = party ? Math.abs(Math.sin((t - 33.6) * 8)) * .6 : 0; dan.sprite.position.y = .3 + j;
  dan.draw(party ? Object.assign({}, E.POSES.cheer, { face: 'happy', facing: -1 }) : { face: 'awe', look: [0, -1], facing: -1, blink: E.blinkAt(t) });
  const pe = sss(0, 1, p);
  E.cam(v3(s.m.position.x + .8, lerp(2.2, 2.8, pe), lerp(9.5, 7.5, pe)), v3(s.m.position.x, lerp(5.4, 5.8, pe), -9), 52, 0);
  E.aimSun(v3(s.m.position.x, 0, -6), 20);
});
// K — the second line... push into his face
S(34.7, 40.6, 'city', 'night', (t, lt, p) => {
  cityState(t, true); bring(C);
  const s = screens.reduce((a, b) => Math.abs(b.m.position.x - 10) < Math.abs(a.m.position.x - 10) ? b : a);
  dan.set(s.m.position.x + .5, .3, -3, .3);
  dan.draw({ face: t > 37.4 ? 'scared' : 'worried', look: [0, -1], facing: -1, armL: t > 37.4 ? [40, 120] : [15, 10], armR: t > 37.4 ? [-40, -120] : [-15, -10], headTilt: t > 37.4 ? Math.sin(t * 30) * 2 : 0 });
  const pe = sss(0, 1, ss(34.7, 37.0, t)), pf = sss(0, 1, ss(37.3, 39.4, t));
  const pos = lv([s.m.position.x + .8, 2.8, 6.5], [s.m.position.x + .6, 3.0, 4.0], pe).lerp(v3(s.m.position.x + .5, 2.15, -1.2), pf);
  const look = lv([s.m.position.x, 4.6, -9], [s.m.position.x, 4.6, -9], pe).lerp(v3(s.m.position.x + .5, 2.0, -3), pf);
  E.cam(pos, look, lerp(52, 40, pf), shake(t, 37.4, 2, .5) + rumble(t, pf * 1.2));
  E.aimSun(v3(s.m.position.x, 0, -6), 20);
});

const video = {
  duration: 40.6, sets, shots, words: words.words.filter(w => w.seg !== 0), subY: 1380,
  overlay(t, shot) {
    if (t < 1.75) { // hook title
      const out = 1 - ss(1.5, 1.75, t);
      E.bigText('UN MUNDO', W / 2, 360, 150, { scale: backOut(0.0, 0.25, t) * (1 + .04 * Math.sin(t * 20)), alpha: out });
      E.bigText('SIN HUMANOS', W / 2, 530, 140, { scale: backOut(0.45, 0.7, t), alpha: out, color: '#ff3f3f', rot: -.04 });
      E.flash(.8 - t * 4);
    }
    if (t > 1.0 && t < 1.75) E.bigText('¿HOLA?', W / 2 + 200, 820, 90, { scale: backOut(1.0, 1.2, t), rot: .1, color: '#ffe14a' });
    if (t > 3.75 && t < 4.7) E.bigText('¡¿QUÉ?!', W / 2, 560, 140, { scale: backOut(3.75, 3.95, t), color: '#ffe14a', rot: -.06 });
    if (shot.a === 4.7) { const a = ss(4.9, 5.1, t); ctx.globalAlpha = a; ctx.font = 'italic 800 52px Inter'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 10; ctx.strokeText('*grillos*', W / 2, 560); ctx.fillText('*grillos*', W / 2, 560); ctx.globalAlpha = 1; }
    if (shot.a === 9.3 && t < 10.35) E.bigText('RING RING', W / 2, 560, 110, { color: '#7fe0ff', rot: Math.sin(t * 40) * .05, scale: 1 + .05 * Math.sin(t * 30) });
    if (shot.a === 9.3 && t > 10.5) E.bigText('¿ALÓ?', W / 2 - 160, 600, 100, { scale: backOut(10.5, 10.7, t), rot: -.08 });
    if (shot.a === 11.3) E.speedLines(t, ss(11.3, 11.6, t) * .5);
    if (shot.a === 13.4 && t < 15.0) E.bigText('¡YA SÉ QUE ES UNA BROMA!', W / 2, 560, 62, { scale: backOut(13.9, 14.1, t), color: '#fff' });
    if (shot.a === 13.4 && t > 15.45) E.bigText('...nada.', W / 2, 560, 80, { scale: backOut(15.45, 15.65, t), color: '#ffe14a' });
    if (shot.a === 16.3) E.speedLines(t, .5, 'left');
    if (shot.a === 22.45) { E.speedLines(t, .45); if (t > 23.3) E.bigText('¡TODO GRATIS!', W / 2, 520, 110, { scale: backOut(23.3, 23.5, t), color: '#3cff8a', rot: .05 }); }
    if (t > 28.75 && t < 29.0) E.flash(.9 - (t - 28.75) * 3.6, '200,230,255');
    if (shot.a === 30.5 && t > 33.1) E.bigText('24:00:00', W / 2, 220, 130, { color: '#fff', scale: backOut(33.1, 33.35, t) });
    if (t > 36.55 && t < 37.4) E.glitch(t, .5);
    if (t > 37.4) { // the second phrase, big and red
      const a = backOut(37.4, 37.7, t);
      E.bigText('UNO DE USTEDES', W / 2, 300, 96, { scale: a, color: '#ff2f3f' });
      E.bigText('NO DEBERÍA REGRESAR', W / 2, 420, 76, { scale: backOut(37.6, 37.9, t), color: '#ff2f3f' });
      E.glitch(t, t < 37.7 ? .8 : .12 + (t > 39.4 ? .6 : 0));
      ctx.fillStyle = `rgba(120,0,0,${.12 * Math.min(1, t - 36.55)})`; ctx.fillRect(0, 0, W, H);
    }
    E.vignette(shot.env === ENV.night ? .5 : .32);
    if (t > 40.0) E.flash((t - 40.0) / .5, '0,0,0');
  },
};
E.run(video);
