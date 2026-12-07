// ¿QUÉ PASARÍA SI TODOS LOS VOLCANES DEL MUNDO DESPERTARAN?
import * as E from './engine.js';
import * as K from './kit.js';
const { THREE, Stick, v3, ss, sss, easeOut, easeIn, backOut, clamp, lerp, shake, rumble, ctx, W, H } = E;
const { WD, T, CUT, END } = await K.timing('volcanes');
const sets = {};
const ENVX = Object.assign({}, K.ENV, {
  ash: { skyTop: '#2a2224', skyBot: '#8a7468', fog: ['#6a5a52', 30, 220], hemiSky: '#c8a898', hemiGround: '#3a3030', hemiI: .8, sunI: 1.1, sunColor: '#ff9a60', sunDir: [-.6, .5, .6] },
  fire: { skyTop: '#3a1a2a', skyBot: '#ff8a50', fog: ['#c06048', 60, 360], hemiSky: '#ffc0a0', hemiGround: '#4a3030', hemiI: 1.0, sunI: 2.2, sunColor: '#ff9a60', sunDir: [-.8, .4, .6] },
  cold: { skyTop: '#5a6270', skyBot: '#c8ccd4', fog: ['#b8bcc4', 30, 200], hemiSky: '#dfe6f0', hemiGround: '#6a6a70', hemiI: 1.0, sunI: .7, sunColor: '#e0e8ff', sunDir: [-.4, .8, .6] },
});
// ---------- builders ----------
const lavaM = E.mat('#ff6a1a', { emissive: '#ff5a10', ei: 2.2 });
function volcano(R = 30, h = 22) {
  const g = new THREE.Group();
  const cone = E.mesh(E.facet(new THREE.CylinderGeometry(R * .16, R, h, 11, 3, true), R * .05, 3), E.mat('#6a5248')); cone.position.y = h / 2; g.add(cone);
  const snow = E.mesh(E.facet(new THREE.CylinderGeometry(R * .16, R * .36, h * .22, 11, 1, true), R * .03, 4), E.mat('#4a3a36')); snow.position.y = h * .89; g.add(snow);
  const lava = E.mesh(new THREE.CircleGeometry(R * .15, 10), lavaM, false); lava.rotation.x = -Math.PI / 2; lava.position.y = h * .97; g.add(lava);
  const streaks = new THREE.Group(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .3; const s = E.box(R * .05, h * .75, R * .03, lavaM); s.position.set(Math.cos(a) * R * .48, h * .55, Math.sin(a) * R * .48); s.lookAt(0, h * 3.2, 0); s.rotateX(Math.PI / 2); streaks.add(s); } g.add(streaks);
  // eruption particles
  E.srand(R | 0); const blobs = []; for (let i = 0; i < 40; i++) { const b = E.mesh(E.facet(new THREE.IcosahedronGeometry(R * E.rr(.015, .04), 0)), lavaM, false); b.userData = { vx: E.rr(-1, 1) * R * .5, vz: E.rr(-1, 1) * R * .5, vy: E.rr(1.2, 2.2) * R, ph: E.rr(0, 2) }; g.add(b); blobs.push(b); }
  const smoke = []; for (let i = 0; i < 26; i++) { const m = E.mesh(E.facet(new THREE.IcosahedronGeometry(R * .12, 0), R * .04, i), E.mat(i % 3 ? '#4a4246' : '#6a6064', { rough: 1 }), false); m.userData = { ph: i / 26, dx: E.rr(-1, 1), dz: E.rr(-1, 1) }; g.add(m); smoke.push(m); }
  g.userData = { R, h, blobs, smoke, streaks, lava };
  return g;
}
// k = eruption strength 0..1, plume = how big the column is
function erupt(v, t, k = 1, plume = 1) {
  const { R, h, blobs, smoke, streaks, lava } = v.userData; streaks.visible = k > 0; lava.visible = true;
  for (const b of blobs) { const u = b.userData, tt = ((t * .8 + u.ph) % 2) / 2 * 2.2; b.visible = k > 0; b.position.set(u.vx * tt, h + u.vy * tt - 9.8 * R * .045 * tt * tt * 10, u.vz * tt); if (b.position.y < h * .4) b.visible = false; }
  for (const m of smoke) { const u = m.userData, p = (u.ph + t * .07) % 1; m.visible = k > 0; const H2 = h + p * R * 3.2 * plume; m.position.set(u.dx * R * (.1 + p * .9) * plume, H2, u.dz * R * (.1 + p * .7) * plume); m.scale.setScalar((.6 + p * 3.2) * plume * k); m.rotation.set(p * 3, p * 2, 0); }
}
// ---------- land: a volcano behind a little town ----------
sets.land = new THREE.Group(); const LD = sets.land;
LD.add(E.lowGround(1200, 40, '#7aa84e', 14, 3, 90));
const vol = volcano(34, 26); vol.position.set(0, 0, -95); LD.add(vol);
const vol2 = volcano(22, 16); vol2.position.set(-90, 0, -150); LD.add(vol2);
const vol3 = volcano(26, 18); vol3.position.set(95, 0, -170); LD.add(vol3);
const houses = []; E.srand(6); for (let i = 0; i < 14; i++) { const hs = new THREE.Group(); const c = ['#f2c48d', '#e98a6b', '#9cc7e0', '#f4e2b8', '#c9a3d9'][i % 5]; const b = E.box(4, 3, 4, c); b.position.y = 1.5; hs.add(b); const r = E.mesh(E.facet(new THREE.ConeGeometry(3.2, 2, 4)), E.mat('#a03a2a')); r.rotation.y = Math.PI / 4; r.position.y = 4; hs.add(r); hs.position.set(-30 + (i % 7) * 9 + E.rr(-1, 1), 0, -18 - Math.floor(i / 7) * 11); LD.add(hs); houses.push(hs); }
for (let i = 0; i < 18; i++) { const t = E.tree(E.rr(1, 1.5), '#4f9b3a', i); t.position.set(E.rr(-40, 40), 0, E.rr(-45, -6)); LD.add(t); }
const lake = new THREE.Mesh(new THREE.CircleGeometry(12, 12), new THREE.MeshStandardMaterial({ color: '#3fa8d8', roughness: .2, flatShading: true })); lake.rotation.x = -Math.PI / 2; lake.position.set(14, .15, 2); LD.add(lake);
// ---------- planet with volcano markers ----------
sets.space = new THREE.Group(); const SP = sets.space;
const earth = E.globe(10, { detail: 5 }); SP.add(earth);
const marks = []; E.srand(19); for (let i = 0; i < 34; i++) { const d = new THREE.Vector3(E.rr(-1, 1), E.rr(-.75, .75), E.rr(-1, 1)).normalize(); const m = E.mesh(new THREE.ConeGeometry(.35, .9, 6), lavaM, false); m.position.copy(d.clone().multiplyScalar(10.2)); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d); m.userData.t = i / 34; earth.add(m); marks.push(m); }
const haze = new THREE.Mesh(new THREE.IcosahedronGeometry(10.9, 3), new THREE.MeshStandardMaterial({ color: '#7a6a60', transparent: true, opacity: 0, flatShading: true, depthWrite: false })); SP.add(haze);
const sunBall = new THREE.Mesh(new THREE.SphereGeometry(5, 16, 12), K.basic('#fff2b0')); sunBall.position.set(-70, 20, -90); SP.add(sunBall);
// ---------- street (evacuation, snow) ----------
const STR = K.makeStreet({ seed: 9, tall: 22 }); sets.street = STR.G; const ST = STR.G;
const vol4 = volcano(40, 30); vol4.position.set(30, 0, -160); ST.add(vol4);
const evCars = []; for (let i = 0; i < 8; i++) { const c = E.car(['#e2483d', '#2f7de1', '#f2b632', '#3cb371', '#ffffff', '#8e5bd6'][i % 6]); c.rotation.y = -Math.PI / 2; ST.add(c); evCars.push({ c, x0: 10 + i * 7, lane: i % 2 ? -2.2 : 2.2 }); }
const snowCaps = []; for (const b of STR.blds) { const s = E.box(b.w * 1.05, .5, b.d * 1.05, '#f4f6fa'); s.position.set(b.x, b.h + .8, -9 - b.d / 2); s.visible = false; ST.add(s); snowCaps.push(s); }
// ---------- sky (flights) ----------
sets.sky = new THREE.Group(); const SK = sets.sky; const jet = K.jet('#ffffff'); SK.add(jet);
for (let i = 0; i < 16; i++) { const c = new THREE.Group(); for (let k = 0; k < 4; k++) { const b = E.mesh(E.facet(new THREE.IcosahedronGeometry(E.rr(2, 4), 0), .6, i * 5 + k), E.mat(k % 2 ? '#5a5054' : '#7a7074', { rough: 1 }), false); b.position.set(k * 3 - 4, E.rr(-1, 1), E.rr(-1, 1)); c.add(b); } c.position.set(E.rr(-60, 60), E.rr(-20, 20), E.rr(-90, -15)); SK.add(c); }
// ---------- bedroom ----------
const RM = K.makeRoom({ wall: '#f0c8a0', wall2: '#f4d8b8', blanket: '#2f7de1' }); sets.room = RM.G;
const win = K.canvasPlane(2.4, 1.8, 240, 180); win.m.position.set(0, 3.3, -3.83); RM.G.add(win.m);

// ---------- cast ----------
const tom = new Stick({ accent: '#3cb371', hat: 'cap' });
const extras = [0, 1, 2].map(i => new Stick({ accent: ['#e2483d', '#f2b632', '#8e5bd6'][i], hair: '#3a2a1a' }));
function bring(set, ex = false) { for (const s of [tom, ...extras]) { if (s.group.parent !== set) set.add(s.group); s.group.visible = s === tom || ex; } }
const mask = (g, J) => { const [x, y] = J.head; g.fillStyle = '#ffffff'; g.strokeStyle = '#111'; g.lineWidth = 6; g.beginPath(); g.ellipse(x + 12, y + 22, 40, 26, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 26, y + 14); g.lineTo(x - 56, y); g.moveTo(x + 50, y + 14); g.lineTo(x + 58, y - 4); g.stroke(); };
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENVX[env], update });
const [c1, c2, c3, c4, c5, c6, c7, c8, c9] = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(CUT);
const tVolc = T(1, 'volcanes'), tVue = T(5, 'vuelos'), tCon = T(5, 'contaminar'), tDif = T(5, 'dificultar'), tClima = T(7, 'clima'), tLuz = T(7, 'luz');

// A — HOOK: the volcano blows on frame 1, he runs toward camera
S(0, c1, 'land', 'fire', (t, lt) => {
  bring(LD); erupt(vol, t + 1, 1, ss(0, 1.5, t) * .8 + .3); erupt(vol2, t + .5, 1, .6); erupt(vol3, t, 1, .6);
  const z = -8 + t * 3.2; tom.set(Math.sin(t * 2) * .6, 0, z, 0); tom.draw(Object.assign(E.runPose(t, 2.6), { face: 'scared', mouthOpen: 1, facing: 1 }));
  E.cam(v3(1.2, 1.5, z + 5.5), v3(0, 9 + t * .8, -95), 58, shake(t, 0, 2.2, .7) + rumble(t, .8)); E.aimSun(v3(0, 0, z), 25);
});
// B — imagine waking up one morning... volcanoes all over the planet
S(c1, tVolc - .2, 'room', 'indoor', (t, lt) => {
  bring(RM.G); const up = t > T(1, 'despertar') + .3; const g = win.g; g.fillStyle = '#ff8a50'; g.fillRect(0, 0, 240, 180); g.fillStyle = '#6a5248'; g.beginPath(); g.moveTo(60, 180); g.lineTo(110, 90); g.lineTo(130, 90); g.lineTo(180, 180); g.fill(); g.fillStyle = '#555'; g.beginPath(); g.arc(120, 60 - lt * 8, 30 + lt * 6, 0, 7); g.fill(); win.t.needsUpdate = true;
  tom.set(3.4, .95, -1.4, .95); tom.shadow.visible = false; tom.draw(up ? { face: 'shock', rot: 0, look: [-1, .5] } : { face: 'sleep', rot: -80, zzz: t });
  E.cam(v3(.6, 2.6, 4.8), v3(2.8, 1.7, -1.6), 44, shake(t, T(1, 'despertar') + .3, .8, .3));
});
S(tVolc - .2, c2, 'space', 'space', (t, lt) => {
  earth.rotation.y = t * .25; haze.material.opacity = 0;
  for (const m of marks) { const tm = tVolc + m.userData.t * 2.8; m.scale.setScalar(backOut(tm, tm + .25, t)); }
  E.cam(v3(0, 6, 46 - lt * 1.2), v3(0, 0, 0), 46, 0); E.aimSun(v3(0, 0, 0), 20);
});
// C — the sky fills with ash
S(c2, c3, 'land', 'ash', (t, lt) => {
  bring(LD); erupt(vol, t, 1, 1.4); erupt(vol2, t, 1, 1); erupt(vol3, t, 1, 1);
  tom.set(0, 0, -4, 0); tom.draw({ face: 'worried', look: [.2, 1], armL: [20, 20], armR: [-30, -20], blink: E.blinkAt(t) });
  E.cam(v3(-1.5, 1.3, 2.5), v3(1, 6 + lt * 2, -60), 50, 0); E.aimSun(v3(0, 0, -4), 25);
});
// D — cities evacuated
S(c3, c4, 'street', 'ash', (t, lt) => {
  bring(ST, true); erupt(vol4, t, 1, 1.4); snowCaps.forEach(s => s.visible = false);
  for (const e of evCars) { const x = e.x0 - lt * 11; e.c.position.set(x, 0, e.lane); for (const w of e.c.userData.wheels) w.rotation.x = -lt * 12; }
  const xs = [-1.5, 1.5, 3.5]; extras.forEach((s, i) => { const x = 4 + xs[i] - lt * 4.2; s.set(x, 0, 5.2 + i * .5, 0); s.draw(Object.assign(E.runPose(t + i * .3, 2.4), { face: 'scared', facing: -1 })); });
  const x = 6 - lt * 4.2; tom.set(x, 0, 4.8, 0); tom.draw(Object.assign(E.runPose(t, 2.4), { face: 'scared', facing: -1, mouthOpen: 1 }));
  E.cam(v3(x - 6, 2.2, 13), v3(x - 1, 2.6, 0), 50, rumble(t, .5)); E.aimSun(v3(x, 0, 0), 30);
});
// E — huge quantities of gas and particles rise to the atmosphere
S(c4, c5, 'land', 'ash', (t, lt) => {
  bring(LD); tom.group.visible = false; erupt(vol, t * 1.6, 1, 1.4 + lt * .25);
  E.cam(v3(30, 8, 30), v3(0, lerp(20, 110, sss(c4, c5, t)), -95), 52, 0); E.aimSun(v3(0, 0, -95), 120);
});
// F — flights, water, breathing
S(c5, tCon - .15, 'sky', 'ash', (t, lt) => {
  jet.position.set(-6 + lt * 3, Math.sin(lt * 4) * .4, 0); jet.rotation.set(.05, Math.PI / 2, Math.sin(lt * 5) * .12);
  E.cam(v3(4, 2.5, 26), v3(-1 + lt * 3, 0, 0), 46, rumble(t, .5)); E.aimSun(v3(0, 0, 0), 30);
});
S(tCon - .15, tDif - .15, 'land', 'ash', (t, lt) => {
  bring(LD); erupt(vol, t, 1, 1.3); lake.material.color.set(new THREE.Color('#3fa8d8').lerp(new THREE.Color('#6a6058'), ss(tCon, tCon + 1, t)));
  tom.set(8, 0, 9, 0); tom.draw({ face: 'sad', armR: [-60, -60], look: [1, -.6], lean: 10 });
  E.cam(v3(5, 2.6, 15), v3(11, .8, 4), 48, 0); E.aimSun(v3(10, 0, 4), 25);
});
S(tDif - .15, c6, 'street', 'ash', (t, lt) => {
  bring(ST); evCars.forEach(e => e.c.position.set(-60, 0, e.lane)); const cough = Math.sin(t * 14) > .3;
  tom.set(0, 0, 2, 0); tom.draw({ face: 'pain', extra: mask, lean: cough ? 18 : 6, armR: [-40, -120], armL: [30, 60], mouthOpen: cough ? 1 : 0 });
  E.cam(v3(.4, 1.8, 6.2), v3(0, 1.6, 2), 42, cough ? rumble(t, .3) : 0); E.aimSun(v3(0, 0, 2), 20);
});
// G — but the worst would come after
S(c6, c7, 'land', 'ash', (t, lt) => {
  bring(LD); erupt(vol, t, 1, 1.6); tom.set(0, 0, -4, 0); tom.draw({ face: 'worried', look: [0, 0], armL: [30, -60], armR: [-30, 60], blink: E.blinkAt(t) });
  E.cam(v3(0, 1.6, lerp(3, 1.2, sss(c6, c7, t))), v3(0, 1.5, -4), 40, 0); E.aimSun(v3(0, 0, -4), 25);
});
// H — particles block part of the sunlight… and change the climate
S(c7, tClima - .2, 'space', 'space', (t, lt) => {
  earth.rotation.y = t * .25; marks.forEach(m => m.scale.setScalar(1)); const k = ss(c7 + .5, tLuz + .5, t);
  haze.material.opacity = k * .55; haze.scale.setScalar(1 + k * .05); E.sun.intensity = lerp(3.2, 1.2, k);
  E.cam(v3(-6, 3, 44), v3(0, 0, 0), 46, 0); E.aimSun(v3(0, 0, 0), 20);
});
S(tClima - .2, c8, 'street', 'cold', (t, lt) => {
  bring(ST); snowCaps.forEach(s => s.visible = true); evCars.forEach(e => e.c.position.set(-60, 0, e.lane));
  const shiv = Math.sin(t * 40) * 3; tom.set(0, 0, 2, 0); tom.draw({ face: 'scared', armL: [60, -110], armR: [-60, 110], legL: [4, 0], legR: [-4, 0], headTilt: shiv, rot: shiv * .4 });
  E.cam(v3(.6, 2, 7 - lt * .3), v3(0, 1.7, 2), 44, 0); E.aimSun(v3(0, 0, 2), 20);
});
// I — the Earth could face a global crisis
S(c8, c9, 'space', 'space', (t, lt) => {
  earth.rotation.y = t * .25; haze.material.opacity = .55; const k = .5 + .5 * Math.sin(t * 6);
  haze.material.color.set(new THREE.Color('#7a6a60').lerp(new THREE.Color('#c03020'), k * .5));
  E.cam(v3(0, 3, lerp(48, 40, sss(c8, c9, t))), v3(0, 0, 0), 46, rumble(t, .3)); E.aimSun(v3(0, 0, 0), 20);
});
// J — luckily it's only hypothetical: sunny day, quiet volcano
S(c9, END, 'land', 'day', (t, lt) => {
  bring(LD); erupt(vol, t, 0, 0); erupt(vol2, t, 0, 0); erupt(vol3, t, 0, 0); vol.userData.lava.visible = false; lake.material.color.set('#3fa8d8'); haze.material.color.set('#7a6a60');
  tom.set(0, 0, -4, 0); tom.draw(t > T(9, 'hipotético') ? { face: 'happy', armR: [-150, 25], armL: [40, -110], blink: E.blinkAt(t) } : { face: 'smile', armL: [40, -110], armR: [-40, 110], blink: E.blinkAt(t) });
  E.cam(v3(1.2, 1.7, 2.6 + lt * .25), v3(0, 2.6, -30), 46, 0); E.aimSun(v3(0, 0, -4), 25);
});

// ---------- overlays ----------
function ashFall(t, a, n = 120) { if (a <= 0) return; E.srand(5); ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < n; i++) { const x = (E.rr(0, W) + Math.sin(t + i) * 40 - t * 30) % W, y = ((E.rr(0, H) + t * E.rr(80, 200)) % H); ctx.fillStyle = i % 3 ? '#8a8080' : '#5a5050'; ctx.beginPath(); ctx.arc((x + W) % W, y, E.rr(3, 7), 0, 7); ctx.fill(); } ctx.restore(); }
function snowFall(t, a, n = 140) { if (a <= 0) return; E.srand(8); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const x = (E.rr(0, W) + Math.sin(t * 1.5 + i) * 30), y = ((E.rr(0, H) + t * E.rr(120, 260)) % H); ctx.beginPath(); ctx.arc(x, y, E.rr(4, 9), 0, 7); ctx.fill(); } ctx.restore(); }
function board(t, t0) { const a = backOut(t0, t0 + .2, t); ctx.save(); ctx.translate(W / 2, 360); ctx.scale(a, a); E.roundRect(-400, -150, 800, 300, 30); ctx.fillStyle = '#111'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#444'; ctx.stroke(); ctx.font = '800 38px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; [['MADRID', 'CANCELADO'], ['TOKIO', 'CANCELADO'], ['MÉXICO', 'CANCELADO']].forEach(([c, s], i) => { ctx.fillStyle = '#ffd23f'; ctx.fillText(c, -360, -90 + i * 90); ctx.fillStyle = (Math.floor(t * 4) + i) % 2 ? '#ff3f3f' : '#ff7a7a'; ctx.fillText(s, 60, -90 + i * 90); }); ctx.restore(); }
const video = {
  duration: END, sets, shots, words: WD, subY: 1400,
  overlay(t, shot) {
    if (t < c1) { E.flash(1 - t / .3, '255,160,80'); E.bigText('¿Y SI TODOS', W / 2, 270, 92, { scale: backOut(0, .2, t) }); E.bigText('LOS VOLCANES', W / 2, 385, 104, { color: '#ff7a2a', scale: backOut(.1, .3, t) }); E.bigText('DESPERTARAN?', W / 2, 500, 104, { color: '#ff7a2a', scale: backOut(.2, .4, t) }); }
    if (t >= tVolc - .2 && t < c2) { const n = Math.round(clamp((t - tVolc) / 2.8) * 1350); K.counter('VOLCANES EN ERUPCIÓN', n.toLocaleString('es-ES'), W / 2, 260, { color: '#ff7a2a', scale: backOut(tVolc - .2, tVolc, t) }); }
    if (t >= c2 && t < c6 + .2) ashFall(t, t < c3 ? ss(c2, c2 + 1, t) : .8);
    if (shot.a === c3) { E.bigText('¡EVACUACIÓN!', W / 2, 330, 104, { color: '#ff3f3f', scale: backOut(T(3, 'evacuadas') - .2, T(3, 'evacuadas'), t), rot: -.04 }); if (Math.sin(t * 10) > 0) E.flash(.08, '255,40,40'); }
    if (shot.a === c4) { E.bigText('GASES', W / 2, 330, 100, { color: '#ddd', scale: backOut(T(4, 'gases') - .1, T(4, 'gases') + .1, t) }); if (t > T(4, 'partículas') - .1) E.bigText('+ PARTÍCULAS', W / 2, 450, 90, { color: '#ffb070', scale: backOut(T(4, 'partículas') - .1, T(4, 'partículas') + .1, t) }); }
    if (shot.a === c5) board(t, tVue - .2);
    if (t >= tClima - .2 && t < c8) snowFall(t, 1);
    if (shot.a === c7) { const k = ss(c7 + .5, tLuz + .5, t); K.counter('LUZ SOLAR', `${Math.round(100 - k * 30)}%`, W / 2, 260, { color: k > .5 ? '#ffb030' : '#5dff7a', scale: backOut(c7, c7 + .2, t) }); }
    if (shot.a === tClima - .2) K.counter('TEMPERATURA', `${(lerp(15, 9, ss(tClima, tClima + 2.5, t))).toFixed(1)} °C`, W / 2, 260, { color: '#7fd0ff', scale: backOut(tClima - .2, tClima, t) });
    if (shot.a === c8) { E.bigText('CRISIS GLOBAL', W / 2, 360, 110, { color: '#ff3f3f', scale: backOut(T(8, 'crisis') - .1, T(8, 'crisis') + .1, t) }); E.flash(.1 * (Math.sin(t * 12) > 0), '255,40,40'); }
    if (shot.a === c9 && t > T(9, 'hipotético')) { const a = backOut(T(9, 'hipotético'), T(9, 'hipotético') + .2, t); ctx.save(); ctx.translate(W / 2, 380); ctx.rotate(-.12); ctx.scale(a, a); E.roundRect(-340, -75, 680, 150, 20); ctx.lineWidth = 12; ctx.strokeStyle = '#3cb371'; ctx.stroke(); ctx.fillStyle = '#3cb371'; ctx.font = '900 70px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('HIPOTÉTICO', 0, 4); ctx.restore(); }
    E.vignette(.32);
    if (t > END - .4) E.flash((t - (END - .4)) / .4, '0,0,0');
  },
};
E.run(video);
