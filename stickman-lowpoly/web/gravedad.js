// ¿QUÉ PASARÍA SI LA GRAVEDAD DESAPARECIERA DURANTE 10 SEGUNDOS?
import * as E from './engine.js';
import * as K from './kit.js';
const { THREE, Stick, v3, ss, sss, easeOut, easeIn, backOut, clamp, lerp, shake, rumble, ctx, W, H } = E;
const { WD, T, CUT, END } = await K.timing('gravedad');
const sets = {};

// ---- street full of things that will float ----
const STR = K.makeStreet({ seed: 5 }); sets.street = STR.G; const ST = STR.G;
const fl = [];
E.srand(21);
function addF(o, x, y, z, k = 1, list = fl, set = ST) { o.position.set(x, y, z); set.add(o); const f = { o, x, y, z, k, d: E.rr(0, .5), r: [E.rr(-1, 1), E.rr(-1, 1), E.rr(-1, 1)] }; list.push(f); return f; }
const carCols = ['#e2483d', '#2f7de1', '#f2b632', '#3cb371', '#ffffff', '#8e5bd6'];
const carsF = [];
for (let i = 0; i < 6; i++) { const c = E.car(carCols[i]); c.rotation.y = Math.PI / 2; carsF.push(addF(c, -14 + i * 5.6, 0, i % 2 ? -2.2 : 2.2, E.rr(.6, 1))); }
const junkCols = ['#2f7de1', '#e2483d', '#f2b632', '#3cb371', '#ff7a3a', '#ffffff'];
for (let i = 0; i < 22; i++) {
  const k = i % 4; let m;
  if (k === 0) m = E.box(E.rr(.4, .9), E.rr(.4, .9), E.rr(.4, .9), '#c89a5a');
  else if (k === 1) m = E.mesh(E.facet(new THREE.CylinderGeometry(.3, .3, .8, 7)), E.mat('#4a6b54'));
  else if (k === 2) m = E.mesh(E.facet(new THREE.IcosahedronGeometry(.3, 0)), E.mat(junkCols[i % 6]));
  else m = E.box(.9, .5, .5, junkCols[i % 6]);
  addF(m, E.rr(-12, 12), .4, E.rr(-5, .5), E.rr(.8, 1.5));
}
// sofa + table on the sidewalk (a moving van unloading)
const sofa = new THREE.Group(); { const b = E.box(2.2, .5, .9, '#c0392b'); b.position.y = .45; sofa.add(b); const bk = E.box(2.2, .8, .25, '#a93226'); bk.position.set(0, .9, -.35); sofa.add(bk); for (const x of [-1.05, 1.05]) { const a = E.box(.25, .7, .9, '#a93226'); a.position.set(x, .6, 0); sofa.add(a); } }
addF(sofa, 7, .3, 5.6, .7);
const table = new THREE.Group(); { const tp = E.box(1.4, .1, .9, '#8a5a30'); tp.position.y = .8; table.add(tp); for (const [x, z] of [[-.6, -.35], [.6, -.35], [-.6, .35], [.6, .35]]) { const l = E.box(.08, .8, .08, '#6a4020'); l.position.set(x, .4, z); table.add(l); } }
addF(table, -7, .3, 5.4, 1.2);
const people = [0, 1, 2, 3].map(i => new Stick({ accent: ['#e2483d', '#3cb371', '#f2b632', '#8e5bd6'][i], hat: i % 2 ? 'cap' : null, hair: i % 2 ? null : '#3a2a1a' }));
const pplPos = [[-5, 3.5], [5.5, 3], [-8, -3.5], [8.5, -4]];
people.forEach(p => ST.add(p.group));
// ---- sea ----
sets.sea = new THREE.Group(); const SE = sets.sea;
const sea = new THREE.Mesh(new THREE.PlaneGeometry(600, 600, 40, 40).rotateX(-Math.PI / 2).toNonIndexed(), new THREE.MeshStandardMaterial({ color: '#2fa8d8', flatShading: true, roughness: .3 })); SE.add(sea);
const seaBase = sea.geometry.attributes.position.array.slice();
const blobs = []; E.srand(4);
for (let i = 0; i < 40; i++) { const b = E.mesh(E.facet(new THREE.IcosahedronGeometry(E.rr(.4, 1.6), 1), .2, i), E.mat(i % 3 ? '#3fb4e6' : '#6fd0f5', { rough: .15, opacity: .85 }), false); blobs.push(addF(b, E.rr(-14, 14), -.5, E.rr(-30, 6), E.rr(.6, 1.6), [], SE)); }
const boat = new THREE.Group(); { const h = E.box(2.2, .8, 5, '#ffffff'); boat.add(h); const c = E.box(1.6, 1, 1.8, '#e2483d'); c.position.set(0, .9, -.6); boat.add(c); } const boatF = addF(boat, 3, .2, -6, 1.1, [], SE);
const fish = []; for (let i = 0; i < 8; i++) { const f = E.mesh(E.facet(new THREE.ConeGeometry(.25, .9, 4).rotateZ(Math.PI / 2)), E.mat(i % 2 ? '#ff7a3a' : '#f2d23f')); fish.push(addF(f, E.rr(-6, 6), -.4, E.rr(-10, 2), E.rr(1, 1.8), [], SE)); }
// ---- sky with an airliner ----
sets.sky = new THREE.Group(); const SK = sets.sky;
const jet = K.jet('#ffffff'); SK.add(jet);
for (let i = 0; i < 14; i++) { const c = E.cloud(E.rr(1.5, 3), i + 9); c.position.set(E.rr(-80, 80), E.rr(-25, 30), E.rr(-120, -20)); SK.add(c); }
const farGround = E.lowGround(2000, 40, '#6cae4e', 30, 7); farGround.position.y = -160; SK.add(farGround);
// ---- space: the atmosphere leaking away ----
sets.space = new THREE.Group(); const SP = sets.space;
const earth = E.globe(10, { detail: 5 }); SP.add(earth);
const atmo = new THREE.Mesh(new THREE.IcosahedronGeometry(10.9, 4), new THREE.MeshBasicMaterial({ color: '#8fd0ff', transparent: true, opacity: .35, side: THREE.BackSide, depthWrite: false })); SP.add(atmo);
const gas = []; E.srand(12);
for (let i = 0; i < 160; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(E.rr(.08, .22), 0), K.basic('#bfe6ff', { transparent: true, opacity: .8 })); const d = new THREE.Vector3(E.rr(-1, 1), E.rr(-1, 1), E.rr(-1, 1)).normalize(); m.userData = { d, s: E.rr(.6, 1.4) }; SP.add(m); gas.push(m); }
// ---- living room (furniture floats) ----
const RM = K.makeRoom({ wall: '#f0d9a8', wall2: '#f4e4c0', blanket: '#e2483d' }); sets.room = RM.G;
const roomF = [];
for (const o of [RM.bed, RM.chair]) roomF.push({ o, x: o.position.x, y: 0, z: o.position.z, k: o === RM.bed ? .7 : 1.3, d: 0, r: [.3, -.5, .4] });

// ---- cast ----
const leo = new Stick({ accent: '#2f7de1', hat: 'cap' });
function bring(set) { if (leo.group.parent !== set) set.add(leo.group); leo.group.visible = true; leo.shadow.visible = true; }
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: K.ENV[env], update });
const [c1, c2, c3, c4, c5, c6, c7, c8, c9] = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(CUT);
const tFlot = T(2, 'flotar'), tReg = T(7, 'regresara'), tCaer = T(7, 'caer');

// lift for floating things: h(t) since gravity turned off at t0
const liftH = (dt, k = 1) => dt <= 0 ? 0 : (dt * .9 + dt * dt * .12) * k;
function floatList(list, dt, spin = 1) { for (const f of list) { const h = liftH(dt - f.d, f.k); f.o.position.y = f.y + h; f.o.rotation.x = f.r[0] * h * .25 * spin; f.o.rotation.z = f.r[2] * h * .25 * spin; if (f.base === undefined) f.base = f.o.rotation.y; f.o.rotation.y = f.base + f.r[1] * h * .15 * spin; } }
function peopleFloat(t, dt, vis = true) { people.forEach((p, i) => { p.group.visible = vis; const h = liftH(dt - i * .15, .7 + i * .12); p.set(pplPos[i][0], h, pplPos[i][1], 0); p.draw(Object.assign(E.flailPose(t + i), { rot: Math.sin(t * 1.3 + i) * 25 * clamp(h) })); }); }
const heroFloat = (t, h, face = 'shock') => leo.draw(Object.assign({}, h > .2 ? E.flailPose(t * .6) : E.POSES.stand, { face: h > .2 ? face : 'neutral', rot: Math.sin(t * 1.4) * 18 * clamp(h / 2) }));

// A — HOOK: in frame 1 everything already leaves the ground
S(0, c1, 'street', 'day', (t, lt) => {
  bring(ST); const dt = t + .15; floatList(fl, dt); peopleFloat(t, dt);
  const h = liftH(dt, .9); leo.set(0, h, 2, 0); heroFloat(t, h + .5);
  E.cam(v3(Math.sin(t * .3) * 1.5, .9, 7.2), v3(0, 1.5 + h * .9, 1), 52, shake(t, 0, 1.2, .5)); E.aimSun(v3(0, 0, 0), 30);
});
// B — an absolute madness: wide orbit over the floating street
S(c1, c2, 'street', 'day', (t, lt) => {
  bring(ST); const dt = 3 + lt; floatList(fl, dt); peopleFloat(t, dt); const h = liftH(dt, .9); leo.set(0, h, 2, 0); heroFloat(t, h);
  const a = -.6 + lt * .35; E.cam(v3(Math.sin(a) * 26, 6 + lt * 2, Math.cos(a) * 26), v3(0, 5 + lt, 0), 50, 0); E.aimSun(v3(0, 0, 0), 40);
});
// C — the instant it disappeared: back to normal, then his feet leave the ground on "flotar"
S(c2, c3, 'street', 'day', (t, lt) => {
  bring(ST); const dt = t - (tFlot - .2); floatList(fl, dt); peopleFloat(t, dt);
  const h = liftH(dt, .5); leo.set(0, h, 2, 0);
  leo.draw(h > .05 ? Object.assign(E.flailPose(t * .5), { face: 'shock', mouthOpen: 1 }) : { face: t > T(2, 'sujeto') ? 'worried' : 'neutral', look: [0, h > 0 ? -1 : .3], blink: E.blinkAt(t) });
  E.cam(v3(.5, 1.4 + h * .7, 6.5 - lt * .15), v3(0, 1.3 + h * .9, 2), 42, shake(t, tFlot - .2, .8, .4)); E.aimSun(v3(0, 0, 2), 20);
});
// D — people, cars, furniture... and even the oceans
const tAut = T(3, 'autos'), tMue = T(3, 'muebles'), tOce = T(3, 'incluso');
S(c3, tAut - .15, 'street', 'day', (t, lt) => {
  bring(ST); leo.group.visible = false; const dt = 2 + lt; floatList(fl, dt); peopleFloat(t, dt);
  E.cam(v3(-5 + lt * 1.5, 2 + lt * 1.2, 9), v3(-5, 3 + lt * 1.2, 3), 48, 0); E.aimSun(v3(-5, 0, 0), 25);
});
S(tAut - .15, tMue - .15, 'street', 'day', (t, lt) => {
  bring(ST); leo.group.visible = false; const dt = 1.5 + lt * 1.4; floatList(fl, dt, 1.6); peopleFloat(t, dt);
  E.cam(v3(-3, .6, 8), v3(-1, 2.5 + lt * 1.5, 0), 52, 0); E.aimSun(v3(0, 0, 0), 25);
});
S(tMue - .15, tOce - .15, 'room', 'indoor', (t, lt) => {
  bring(RM.G); const dt = .3 + lt * 1.3;
  for (const f of roomF) { const h = liftH(dt, f.k); f.o.position.y = h; f.o.rotation.set(f.r[0] * h * .3, f.r[1] * h * .3, f.r[2] * h * .2); }
  const h = liftH(dt, 1.1); leo.set(-.5, h, 1.2, 0); leo.draw(Object.assign(E.flailPose(t * .7), { face: 'happy', rot: h * 30 }));
  E.cam(v3(0, 2.2, 7.5), v3(0, 1.8 + lt * .6, -1), 50, 0);
});
S(tOce - .15, c4, 'sea', 'day', (t, lt) => {
  const pa = sea.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { const x = seaBase[i * 3], z = seaBase[i * 3 + 2]; pa.setY(i, Math.sin(x * .08 + t * 1.5) * .5 + Math.cos(z * .09 + t) * .4 + Math.max(0, 4 - Math.hypot(x, z + 10) * .4) * lt * .6); } pa.needsUpdate = true; sea.geometry.computeVertexNormals();
  const dt = lt * 1.6 + 1.2; floatList(blobs, dt, .5); floatList(fish, dt, 2); floatList([boatF], dt, .6);
  E.cam(v3(0, 2.5, 14), v3(0, 3 + lt * 2.5, -8), 52, 0); E.aimSun(v3(0, 0, -8), 40);
});
// E — airliners drift away from the Earth
S(c4, c5, 'sky', 'day', (t, lt) => {
  jet.position.set(lt * 1.2, lt * lt * .9, 0); jet.rotation.set(-.15 - lt * .08, Math.PI / 2 + .3, Math.sin(lt) * .3 + lt * .12);
  E.cam(v3(10, 2 + lt * .6, 26), v3(lt * 1.2, lt * lt * .9, 0), 46, 0); E.aimSun(v3(0, 0, 0), 30);
});
// F — the atmosphere expands into space
S(c5, c6, 'space', 'space', (t, lt) => {
  const p = clamp(lt / (c6 - c5)); earth.rotation.y = t * .1; earth.children[1].visible = false;
  atmo.scale.setScalar(1 + p * .7); atmo.material.opacity = .35 * (1 - p * .7);
  for (const g of gas) { const r = 10.6 + ((p * 10 * g.userData.s + g.userData.s * 3) % 9); g.position.copy(g.userData.d).multiplyScalar(r); g.material.opacity = .8 * (1 - (r - 10.6) / 9); }
  E.cam(v3(0, 4, 54 - p * 6), v3(0, 0, 0), 46, 0); E.aimSun(v3(0, 0, 0), 20);
});
// G — "but here comes the worst part": he hangs high above the city
S(c6, c7, 'street', 'sunset', (t, lt) => {
  bring(ST); floatList(fl, 3); peopleFloat(t, 7, false); leo.set(0, 12, 2, 0); leo.draw({ face: 'worried', armL: [40, 30], armR: [-40, -30], legL: [20, -20], legR: [-15, -10], look: [0, -1], rot: Math.sin(t) * 6 });
  E.cam(v3(0, 13.2 - lt * .3, 6.5 - lt * 1.5), v3(0, 12.8, 2), 40, rumble(t, .3)); E.aimSun(v3(0, 0, 0), 30);
});
// H — gravity comes back: everything falls
const fallY = (y0, dt) => Math.max(0, y0 - 4.9 * dt * dt);
S(c7, c8, 'street', 'sunset', (t, lt) => {
  bring(ST); const dt = Math.max(0, t - tCaer + .1);
  for (const f of fl) { const y0 = f.y + liftH(7 - f.d, f.k); f.o.position.y = fallY(y0, dt * .9); }
  people.forEach((p, i) => { p.group.visible = true; const y = fallY(liftH(7 - i * .15, .7 + i * .12), dt * .9); p.set(pplPos[i][0], y, pplPos[i][1], 0); p.draw(y > 0 ? Object.assign(E.flailPose(t + i), {}) : { face: 'pain', rot: 85, legL: [80, 0], legR: [70, 0] }); });
  const y = fallY(9, dt * .75); leo.set(0, y, 2, 0); leo.draw(y > 0 ? Object.assign(E.flailPose(t), { mouthOpen: 1 }) : { face: 'pain', squash: .2, armL: [90, 0], armR: [-90, 0], legL: [40, 0], legR: [-40, 0] });
  const land = tCaer - .1 + Math.sqrt(9 / 4.9) / .75;
  E.cam(v3(1.2, 1.2 + y * .6, 9), v3(0, 1.5 + y * .8, 1), 52, shake(t, land, 2.2, .7) + shake(t, tCaer + .6, 1.2, .5)); E.aimSun(v3(0, 0, 0), 30);
});
// I — the consequences: wrecked street, dust
const dust = []; for (let i = 0; i < 16; i++) { const d = E.mesh(E.facet(new THREE.IcosahedronGeometry(E.rr(.3, .7), 0)), E.mat('#b8aa98', { opacity: .45 }), false); d.position.set(E.rr(-14, 14), E.rr(.3, 1.5), E.rr(-5, -1)); ST.add(d); d.visible = false; dust.push(d); }
S(c8, c9, 'street', 'sunset', (t, lt) => {
  bring(ST); dust.forEach((d, i) => { d.visible = true; d.position.y = .5 + lt * .2 + (i % 3) * .3; d.scale.setScalar(1 + lt * .1); });
  fl.forEach((f, i) => { f.o.position.y = f.y; f.o.rotation.z = f.r[2] * 2.5; f.o.rotation.x = f.r[0] * .8; });
  people.forEach((p, i) => { p.group.visible = true; p.set(pplPos[i][0], 0, pplPos[i][1], 0); p.draw({ face: 'pain', rot: 85, legL: [80, 0], legR: [70, 0] }); });
  leo.set(0, 0, 2, 0); leo.draw({ face: 'sad', rot: lerp(80, 0, ss(c8 + 1.2, c8 + 2, t)), armL: [20, 20], armR: [-30, -150] });
  E.cam(v3(lerp(2, 0, lt / 5), lerp(2, 12, sss(0, 5, lt)), lerp(8, 24, sss(0, 5, lt))), v3(0, 1, 0), 48, 0); E.aimSun(v3(0, 0, 0), 40);
});
// J — can you imagine? He floats a little, asks the viewer
S(c9, END, 'street', 'sunset', (t, lt) => {
  bring(ST); dust.forEach(d => d.visible = false); fl.forEach(f => { f.o.position.y = f.y; f.o.rotation.set(0, f.base ?? f.o.rotation.y, 0); }); people.forEach(p => p.group.visible = false);
  const h = .4 + Math.sin(lt * 2) * .15; leo.set(0, h, 2, 0); leo.draw({ face: 'awe', armL: [60, 70], armR: [-60, -70], legL: [15, -20], legR: [-10, -10], look: [0, .2], blink: E.blinkAt(t) });
  E.cam(v3(0, 1.8, 6.5 - lt * .3), v3(0, 1.7, 2), 42, 0); E.aimSun(v3(0, 0, 2), 20);
});

// ---- overlays ----
const tOff = 0;
function timer(t, left, y = 230) {
  const red = left < 3.5; ctx.save(); ctx.translate(W / 2, y);
  E.roundRect(-300, -80, 600, 160, 40); ctx.fillStyle = 'rgba(15,15,25,.85)'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = red ? '#ff3f3f' : '#5ad0ff'; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#bbb'; ctx.font = '800 32px Inter'; ctx.fillText('GRAVEDAD: OFF', 0, -42);
  ctx.fillStyle = red ? '#ff5a5a' : '#fff'; ctx.font = '900 80px Inter'; ctx.fillText(`00:${String(Math.ceil(left)).padStart(2, '0')}`, 0, 22); ctx.restore();
}
const video = {
  duration: END, sets, shots, words: WD, subY: 1400,
  overlay(t, shot) {
    if (t < c1) {
      E.flash(1 - t / .25);
      E.bigText('¿Y SI LA GRAVEDAD', W / 2, 300, 88, { scale: backOut(0, .2, t) });
      E.bigText('DESAPARECIERA?', W / 2, 410, 104, { color: '#5ad0ff', scale: backOut(.12, .35, t) });
      E.speedLines(t, .5, 'radial');
    }
    // countdown from 10 while gravity is off (spans the whole explanation, hits 0 on "regresara")
    if (t >= c2 && t < tReg + .6) { const left = clamp(10 * (1 - (t - c2) / (tReg - c2)), 0, 10); timer(t, left); if (left < 3.5) E.flash(.08 * (Math.sin(t * 18) > 0), '255,40,40'); }
    if (t >= c3 && t < c4) for (const [tk, lab] of [[T(3, 'personas'), 'PERSONAS'], [tAut, 'AUTOS'], [tMue, 'MUEBLES'], [tOce, '¡OCÉANOS!']]) if (t > tk && t < tk + .75) E.bigText(lab, W / 2, 470, 110, { color: '#ffd23f', scale: backOut(tk, tk + .18, t), rot: -.04 });
    if (shot.a === c5) E.bigText('ATMÓSFERA', W / 2, 470, 96, { color: '#8fd0ff', scale: backOut(c5 + .3, c5 + .5, t) });
    if (shot.a === c6) { E.bigText('LO PEOR...', W / 2, 470, 120, { color: '#ff3f3f', scale: backOut(c6 + .1, c6 + .3, t), rot: -.05 }); E.vignette(.5); }
    if (shot.a === c7 && t > tReg) { E.bigText('GRAVEDAD: ON', W / 2, 260, 100, { color: '#ff3f3f', scale: backOut(tReg, tReg + .2, t) }); E.speedLines(t, ss(tCaer - .2, tCaer, t) * .6, 'radial'); }
    if (shot.a === c7) { const land = tCaer - .1 + Math.sqrt(9 / 4.9) / .75; E.flash(.6 * (1 - clamp((t - land) / .25)) * (t > land ? 1 : 0)); }
    if (shot.a === c9) { const a = backOut(c9 + .3, c9 + .5, t); E.bigText('?', W / 2 + 230, 520 + Math.sin(t * 3) * 10, 200, { color: '#ffd23f', scale: a, rot: .15 }); }
    E.vignette(.3);
    if (t > END - .4) E.flash((t - (END - .4)) / .4, '0,0,0');
  },
};
E.run(video);
