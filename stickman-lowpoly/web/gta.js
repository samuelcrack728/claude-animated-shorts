// GTA 6 EN LA VIDA REAL — shot plan (generic neon beach city, no game assets)
import * as E from './engine.js';
const { THREE, Stick, v3, lv, ss, sss, easeOut, easeIn, backOut, clamp, lerp, shake, rumble, ctx, W, H } = E;
const words = await (await fetch('/src/gta_words.json')).json();
const sets = {};

// ================= NEON BEACH CITY =================
sets.vice = new THREE.Group();
const V = sets.vice;
const sea = new THREE.Mesh(new THREE.PlaneGeometry(1200, 600, 80, 30).rotateX(-Math.PI / 2).toNonIndexed(), new THREE.MeshStandardMaterial({ color: '#3a7fd0', flatShading: true, roughness: .25, metalness: .1 }));
sea.position.set(0, -0.3, 330); V.add(sea);
const seaBase = sea.geometry.attributes.position.array.slice();
const sand = E.box(1200, 0.6, 32, '#f3d9a0'); sand.position.set(0, 0, 18); sand.castShadow = false; V.add(sand);
const city = E.lowGround(1400, 30, '#6fae58', 10, 4, 200); city.position.set(0, -0.2, -200); V.add(city);
const road = E.box(1200, 0.12, 9, '#383a46'); road.position.set(0, 0.32, 0); road.castShadow = false; V.add(road);
for (let x = -600; x < 600; x += 6) { const d = E.box(2.6, 0.13, 0.3, '#ffe08a'); d.position.set(x, 0.34, 0); d.castShadow = false; V.add(d); }
const walk = E.box(1200, 0.4, 4, '#f6c6d8'); walk.position.set(0, 0.2, -6.5); walk.castShadow = false; V.add(walk);
const prom = E.box(1200, 0.4, 3, '#e9e2d2'); prom.position.set(0, 0.2, 6); prom.castShadow = false; V.add(prom);
const pastel = ['#ffb3c8', '#9ee6e0', '#ffe2a8', '#c7b3ff', '#ffffff', '#ffc9a3', '#a8e6b8'];
const neonC = ['#ff3fa4', '#2ff3ff', '#ffe03a', '#b44dff'];
E.srand(21);
const blds = [];
for (let x = -300; x < 300;) {
  const w = E.rr(9, 15), d = E.rr(9, 13), h = E.rr(8, 30);
  const g = E.building(w, h, d, { color: pastel[Math.floor(E.rnd() * pastel.length)], win: '#4aa3c9', lit: '#ffe9b0', seed: Math.floor(E.rnd() * 99) });
  g.position.set(x + w / 2, 0.3, -10 - d / 2); V.add(g);
  const nc = neonC[Math.floor(E.rnd() * 4)];
  for (const yy of [h * 0.33, h * 0.66, h + 0.1]) { const n = E.box(w + .1, 0.25, 0.25, nc, { emissive: nc, ei: 2.2 }); n.castShadow = false; n.position.set(0, yy, d / 2 + 0.1); g.add(n); }
  blds.push(g); x += w + E.rr(2, 5);
}
// far towers for skyline
for (let i = 0; i < 30; i++) { const h = E.rr(30, 80); const b = E.building(E.rr(10, 18), h, 12, { color: E.rnd() < .5 ? '#f7c3d8' : '#bfe5f2', seed: i + 70 }); b.position.set(-280 + i * 19, 0, -70 - E.rr(0, 50)); V.add(b); }
const palms = [];
for (let x = -300; x < 300; x += 12) { for (const z of [4.6, 13]) { const p = E.palm(E.rr(1.4, 1.9), Math.floor(x * 3 + z)); p.position.set(x + E.rr(-2, 2) + (z > 10 ? 6 : 0), z > 10 ? 0.3 : 0.4, z); V.add(p); palms.push(p); } }
const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(60, 32), new THREE.MeshBasicMaterial({ color: '#ffd36b', toneMapped: false, fog: false }));
sunDisc.position.set(-150, 70, 700); sunDisc.lookAt(0, 70, 0); V.add(sunDisc);
for (let i = 0; i < 8; i++) { const c = E.cloud(3, i + 50); c.position.set(-300 + i * 80, E.rr(60, 110), E.rr(-300, 400)); c.children.forEach(m => m.material = E.mat('#ffc2d6', { rough: 1 })); V.add(c); }
// shop
const shop = E.building(14, 7, 10, { color: '#ffffff', seed: 3 }); shop.position.set(60, 0.3, -12); V.add(shop);
const shopSign = E.text3d('TIENDA', { color: '#ff3fa4', glow: '#ff3fa4', size: 190, w: 9 }); shopSign.position.set(60, 8.4, -6.8); V.add(shopSign);
const shopDoor = E.box(3, 4, 0.2, '#2a2f3a', { emissive: '#7ff', ei: .3 }); shopDoor.position.set(60, 2.3, -6.9); V.add(shopDoor);
// exit wall + door
const exitWall = E.box(40, 9, 2, '#6c6f7a'); exitWall.position.set(160, 4.8, -9); V.add(exitWall);
const exitDoor = E.box(3.2, 4.8, 0.3, '#1f6b3a', { emissive: '#22ff88', ei: .6 }); exitDoor.position.set(160, 2.7, -7.9); V.add(exitDoor);
const exitSign = E.text3d('SALIDA', { color: '#3dff8f', glow: '#3dff8f', size: 180, w: 6, bg: 'rgba(0,30,10,.85)' }); exitSign.position.set(160, 6.6, -7.7); V.add(exitSign);
const lock = new THREE.Group(); { const b = E.box(1, .9, .3, '#d9a520', { metal: .6, rough: .3 }); lock.add(b); const sh = E.mesh(new THREE.TorusGeometry(.32, .08, 6, 12, Math.PI), E.mat('#bbb', { metal: .7, rough: .3 })); sh.position.y = .45; lock.add(sh); } lock.position.set(161, 2.6, -7.5); V.add(lock);
// lamp post for the bump
const post = E.lamp(); post.position.set(20, 0.4, 6.2); post.rotation.y = Math.PI; V.add(post);
// cars
const carCols = ['#ff3fa4', '#2fd3ff', '#ffe03a', '#ffffff', '#8e5bd6'];
const traffic = []; for (let i = 0; i < 8; i++) { const c = E.car(carCols[i % 5]); V.add(c); traffic.push({ c, x0: -120 + i * 33, lane: i % 2 ? -2.2 : 2.2, dir: i % 2 ? -1 : 1 }); }
const ride = E.car('#ff3fa4', { convertible: true }); V.add(ride);
const police = E.car('#f4f4f4'); V.add(police);
const pbar = []; for (const [x, c] of [[-.35, '#ff2040'], [.35, '#2060ff']]) { const b = E.box(.55, .25, .4, c, { emissive: c, ei: 2 }); b.position.set(x, 1.85, -.2); police.add(b); pbar.push(b); }
{ const st = E.box(1.92, .25, 2.4, '#111'); st.position.set(0, .7, -.2); police.add(st); }
// floating pause button
const pc = document.createElement('canvas'); pc.width = pc.height = 256; { const g = pc.getContext('2d'); g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#111'; g.stroke(); g.fillStyle = '#111'; g.fillRect(84, 70, 30, 116); g.fillRect(142, 70, 30, 116); }
const pcx = document.createElement('canvas'); pcx.width = pcx.height = 256; { const g = pcx.getContext('2d'); g.drawImage(pc, 0, 0); g.strokeStyle = '#ff2040'; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.moveTo(50, 50); g.lineTo(206, 206); g.moveTo(206, 50); g.lineTo(50, 206); g.stroke(); }
const pTex = new THREE.CanvasTexture(pc), pTexX = new THREE.CanvasTexture(pcx); pTex.colorSpace = pTexX.colorSpace = THREE.SRGBColorSpace;
const pause = new THREE.Sprite(new THREE.SpriteMaterial({ map: pTex, toneMapped: false, fog: false }));
const pauseX = { visible: false, scale: { setScalar() {} } };
V.add(pause);

const hero = new Stick({ accent: '#2fd3ff', hat: 'cap' });
V.add(hero.group);
const npcs = [new Stick({ accent: '#ff3fa4', hair: '#3b2a1a' }), new Stick({ accent: '#ffe03a' }), new Stick({ accent: '#8e5bd6', hair: '#111', h: 1.7 }), new Stick({ accent: '#a8e6b8', h: 1.9 }), new Stick({ accent: '#ff8a3a', hair: '#7a4a20' })];
npcs.forEach(n => V.add(n.group));
function viceState(t) {
  if (hero.group.parent !== V) V.add(hero.group);
  hero.sprite.scale.set(1.69, 2.53, 1);
  const pa = sea.geometry.attributes.position;
  for (let i = 0; i < pa.count; i++) { const x = seaBase[i * 3], z = seaBase[i * 3 + 2]; pa.setY(i, Math.sin(x * .06 + t * 1.6) * .35 + Math.cos(z * .09 + t * 1.2) * .3); }
  pa.needsUpdate = true; sea.geometry.computeVertexNormals();
  traffic.forEach(o => { o.c.visible = true; o.c.position.set(((o.x0 + o.dir * t * 10) + 400) % 800 - 400, 0.3, o.lane); o.c.rotation.set(0, Math.PI / 2 * o.dir, 0); o.c.userData.wheels.forEach(w => w.rotation.x = t * 9); });
  ride.visible = false; police.visible = false; pause.visible = false; lock.visible = false;
  npcs.forEach(n => n.group.visible = false); hero.group.visible = true; hero.shadow.visible = true;
  palms.forEach(p => p.visible = true);
}
function npc(i, x, z, pose, facing = 1) { const n = npcs[i]; n.group.visible = true; n.set(x, 0.4, z, 0.4); n.draw(Object.assign({ facing }, pose)); }

// ================= BEDROOM =================
sets.room = new THREE.Group();
const R = sets.room;
const floor = E.box(12, .2, 10, '#c89a6a'); floor.position.y = -.1; R.add(floor);
const backW = E.box(12, 7, .3, '#8fb3d9'); backW.position.set(0, 3.5, -5); R.add(backW);
const sideW = E.box(.3, 7, 10, '#a9c4e3'); sideW.position.set(-6, 3.5, 0); R.add(sideW);
const sideW2 = sideW.clone(); sideW2.position.x = 6; R.add(sideW2);
const winC = document.createElement('canvas'); winC.width = 512; winC.height = 512; const winG = winC.getContext('2d');
const winTex = new THREE.CanvasTexture(winC); winTex.colorSpace = THREE.SRGBColorSpace;
const win = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.6), new THREE.MeshBasicMaterial({ map: winTex, toneMapped: false })); win.position.set(2.2, 3.9, -4.83); R.add(win);
for (const [w, h, x, y] of [[3.5, .2, 2.2, 5.25], [3.5, .2, 2.2, 2.55], [.2, 2.9, .5, 3.9], [.2, 2.9, 3.9, 3.9], [.12, 2.7, 2.2, 3.9]]) { const f = E.box(w, h, .25, '#ffffff'); f.position.set(x, y, -4.75); R.add(f); }
function paintWindow(neon, t = 0) {
  const g = winG; const gr = g.createLinearGradient(0, 0, 0, 512);
  if (neon) { gr.addColorStop(0, '#3a1a6b'); gr.addColorStop(.6, '#ff4fa0'); gr.addColorStop(1, '#ffc36b'); }
  else { gr.addColorStop(0, '#6fb2ff'); gr.addColorStop(1, '#d8ecff'); }
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  if (neon) {
    g.fillStyle = '#ffd36b'; g.beginPath(); g.arc(256, 330, 90, 0, 7); g.fill();
    g.fillStyle = '#2a0f3d'; for (let i = 0; i < 9; i++) { const x = i * 60, h = 100 + (i * 37) % 120; g.fillRect(x, 512 - h, 50, h); }
    g.strokeStyle = '#2a0f3d'; g.lineWidth = 10; for (const px of [90, 420]) { g.beginPath(); g.moveTo(px, 512); g.quadraticCurveTo(px + 20, 380, px + 10, 260); g.stroke(); for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(px + 10, 260); const a = k / 6 * Math.PI * 2; g.quadraticCurveTo(px + 10 + Math.cos(a) * 50, 250 + Math.sin(a) * 15 - 20, px + 10 + Math.cos(a) * 90, 260 + Math.abs(Math.sin(a)) * 40); g.stroke(); } }
  } else { g.fillStyle = '#fff'; for (const [x, y] of [[120, 120], [360, 200]]) { g.beginPath(); g.arc(x, y, 40, 0, 7); g.arc(x + 45, y + 5, 32, 0, 7); g.arc(x - 40, y + 8, 28, 0, 7); g.fill(); } g.fillStyle = '#7fbf6a'; g.fillRect(0, 430, 512, 82); }
  winTex.needsUpdate = true;
}
const bed = new THREE.Group(); { const base = E.box(3, .6, 5, '#7a4f2e'); base.position.y = .3; bed.add(base); const mat_ = E.box(2.8, .4, 4.8, '#ffffff'); mat_.position.y = .8; bed.add(mat_); const head = E.box(3, 1.8, .25, '#7a4f2e'); head.position.set(0, .9, -2.5); bed.add(head); const pil = E.mesh(E.facet(new THREE.BoxGeometry(1.6, .35, .8), .1), E.mat('#f3f3f3')); pil.position.set(0, 1.15, -1.9); bed.add(pil); const blanket = E.box(2.9, .2, 3, '#e65b6a'); blanket.position.set(0, 1.08, .9); bed.add(blanket); }
bed.position.set(-2.6, 0, -2.2); R.add(bed);
const ns = E.box(1, 1, 1, '#a0703f'); ns.position.set(-.4, .5, -4.1); R.add(ns);
const lampS = E.mesh(new THREE.ConeGeometry(.35, .5, 8, 1, true), E.mat('#ffe9a8', { emissive: '#ffd36b', ei: .6, side: THREE.DoubleSide })); lampS.position.set(-.4, 1.55, -4.1); R.add(lampS);
const poster = E.box(1.6, 2.2, .05, '#ff7a3a'); poster.position.set(-2.8, 4.3, -4.82); R.add(poster);
const rug = E.mesh(new THREE.CircleGeometry(2, 10), E.mat('#5aa0d8'), false); rug.rotation.x = -Math.PI / 2; rug.position.set(1.5, .02, 0); R.add(rug);
const roomLight = new THREE.PointLight('#ffd9a0', 6, 14); roomLight.position.set(0, 5.5, 1); R.add(roomLight);

const ENV = {
  sunset: { skyTop: '#4b2a8a', skyBot: '#ff9ab0', skyMid: -.05, fog: ['#ffa9b8', 90, 520], hemiSky: '#ffc2e0', hemiGround: '#6a4a6a', hemiI: 1.15, sunI: 2.4, sunColor: '#ffc89a', sunDir: [-.5, .55, .7], exposure: 1.05 },
  day: { skyTop: '#2f8ae8', skyBot: '#bfeaff', fog: ['#bfeaff', 90, 520], hemiSky: '#d0ecff', hemiGround: '#8a7a5a', hemiI: 1.2, sunI: 2.5, sunColor: '#fff0d8', sunDir: [-.5, 1, .6] },
  dusk: { skyTop: '#1e1446', skyBot: '#c2407a', fog: ['#7a3a7a', 50, 380], hemiSky: '#b090ff', hemiGround: '#3a2a4a', hemiI: .95, sunI: 1.3, sunColor: '#ff9ac0', sunDir: [-.5, .5, .7], exposure: 1.0 },
  room: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe8d0', hemiGround: '#6a5040', hemiI: .9, sunI: 1.4, sunColor: '#fff2dd', sunDir: [.4, .9, .9], exposure: 1.0 },
};
const shots = [];
const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update });

// A — title: fly over the neon beach city
S(0, 3.05, 'vice', 'sunset', (t, lt, p) => {
  viceState(t); hero.group.visible = false;
  const pe = sss(0, 1, p);
  E.cam(lv([-60, 38, 90], [-20, 22, 50], pe), lv([-30, 12, -20], [0, 10, -30], pe), 50, -4);
  E.aimSun(v3(-10, 0, -10), 80);
});
// B — wakes up on the sand: "you're inside the game"
S(3.05, 7.15, 'vice', 'sunset', (t, lt, p) => {
  viceState(t);
  const up = ss(4.4, 5.1, t);
  hero.set(-24, .35, 21, .3);
  if (up < 0.5) {
    hero.draw({ rot: -90 * (1 - up * 2), face: t < 3.9 ? 'sleep' : 'awe', look: [0, -1], armL: [20, 0], armR: [-20, 0], legL: [3, 0], legR: [-3, 0] });
    hero.sprite.position.y = .35 + .35 * (1 - up * 2);
  } else hero.draw({ face: t > 5.6 ? 'happy' : 'awe', look: [Math.sin(t * 2) * .8, -.3], blink: E.blinkAt(t), armL: [30 + 120 * ss(5.6, 6, t), 20], armR: [-30 - 120 * ss(5.6, 6, t), -20], headTilt: Math.sin(t * 2) * 8 });
  const pe = sss(0, 1, p);
  E.cam(lv([-25, 8.5, 24.5], [-22, 1.7, 29.5], pe), lv([-25, .3, 21], [-24, 1.5, 21], pe), lerp(42, 40, pe), lerp(0, -3, pe));
  E.aimSun(v3(-24, 0, 21), 25);
});
// C — aerial: he appears in the city
S(7.15, 9.75, 'vice', 'sunset', (t, lt, p) => {
  viceState(t);
  hero.set(-10 + lt * 1.4, .4, 6, .4); hero.draw(Object.assign(E.walkPose(lt, 1.6), { face: 'happy' }));
  const pe = sss(0, 1, p);
  E.cam(lv([40, 60, 70], [10, 16, 30], pe), lv([-10, 0, -10], [-7, 2, 3], pe), 48, 3);
  E.aimSun(v3(-5, 0, 0), 60);
});
// D — bumps into a lamp post: it really hurts
S(9.75, 12.95, 'vice', 'sunset', (t, lt, p) => {
  viceState(t);
  const hitT = 11.45;
  const x = t < hitT ? 20 - (hitT - t) * 1.6 - .35 : 20 - .35 - easeOut(hitT, hitT + .3, t) * 1.2;
  hero.set(x, .4, 6.2, .4);
  if (t < hitT) hero.draw(Object.assign(E.walkPose(lt, 1.6), { face: 'cool', glasses: true, look: [-.5, 0] }));
  else hero.draw({ face: 'pain', mouthOpen: 1, armL: [150, -40], armR: [-30, -150], legL: [15, 0], legR: [-15, 0], lean: -10, rot: shake(t, hitT, 8, .5) * 1, squash: shake(t, hitT, .1, .3) });
  const k = shake(t, hitT, .25, .5);
  E.cam(v3(x + 1.5 + k, 1.6, 14), v3(x + 1, 1.0, 6), 38, k * 6);
  E.aimSun(v3(x, 0, 6), 20);
});
// E1 — driving along the beach
S(13.05, 15.3, 'vice', 'sunset', (t, lt, p) => {
  viceState(t);
  const x = -60 + lt * 16;
  ride.visible = true; ride.position.set(x, .3, 2.2); ride.rotation.set(0, Math.PI / 2, 0); ride.userData.wheels.forEach(w => w.rotation.x = t * 14);
  hero.set(x - .2, 0.55, 2.6, 0.55); hero.shadow.visible = false;
  hero.sprite.scale.set(1.69 * .95, 2.53 * .95, 1);
  hero.draw({ face: 'happy', glasses: true, armL: [80, -20], armR: [-160, 10], legL: [80, -80], legR: [80, -80], blink: false });
  E.cam(v3(x + 9 - lt * 1.5, 2.6, 12.5), v3(x + .5, 1.4, 2), 40, -3);
  E.aimSun(v3(x, 0, 2), 25);
});
// E2 — leaving the shop with bags
S(15.3, 16.4, 'vice', 'day', (t, lt, p) => {
  viceState(t);
  hero.sprite.scale.set(1.69, 2.53, 1);
  hero.set(60 + lt * 1.6, .4, -5.2, .4);
  const bags = (g, J) => { for (const L of [J.aL, J.aR]) { const [x, y] = L[2]; g.fillStyle = '#ff3fa4'; g.strokeStyle = '#111'; g.lineWidth = 7; g.fillRect(x - 28, y + 6, 56, 62); g.strokeRect(x - 28, y + 6, 56, 62); } };
  hero.draw(Object.assign(E.walkPose(lt, 1.5), { face: 'happy', glasses: true, armL: [10, 0], armR: [-10, 0], extra: bags }));
  E.cam(v3(62.5 + lt * .8, 2.4, 3.5), v3(60.8, 3.4, -6), 56, 2);
  E.aimSun(v3(60, 0, -6), 25);
});
// E3 — exploring: on the pier at the water's edge
S(16.4, 17.95, 'vice', 'sunset', (t, lt, p) => {
  viceState(t);
  hero.sprite.scale.set(1.69, 2.53, 1);
  hero.set(-80, .4, 22, .4);
  hero.draw({ face: 'awe', look: [.6, -.6], armR: [-120, -60], armL: [10, 10], blink: E.blinkAt(t), facing: -1 });
  const a = lerp(-0.4, 0.2, sss(0, 1, p));
  E.cam(v3(-79.6 + Math.sin(a) * 1.5, 1.7, 29), v3(-80, 5.5, 0), 50, 0);
  E.aimSun(v3(-80, 0, 22), 25);
});
// F — the best day of his life
S(17.95, 20.95, 'vice', 'sunset', (t, lt, p) => {
  viceState(t);
  const j = Math.abs(Math.sin(lt * 4.2));
  hero.set(-40, .35 + j * .9, 20, .3);
  hero.draw(Object.assign({}, E.POSES.cheer, { glasses: true, squash: j < .15 ? .08 : 0, legL: [20 + j * 20, -j * 40], legR: [-20 - j * 20, j * 40] }));
  npc(0, -43, 19, Object.assign({}, E.POSES.wave, { blink: E.blinkAt(t, 1) }), 1);
  npc(1, -37, 18.5, { face: 'smile', blink: E.blinkAt(t, 2) }, -1);
  E.cam(v3(-40 + lt * .3, 1.4, 28.5 - lt * .5), v3(-40, 2.2, 20), 40, 0);
  E.aimSun(v3(-40, 0, 20), 25);
});
// G — he tries to pause the game
S(20.95, 23.75, 'vice', 'dusk', (t, lt, p) => {
  viceState(t);
  hero.set(0, .4, 6, .4);
  pause.visible = true; pause.material.map = t > 22.75 ? pTexX : pTex; pause.scale.setScalar(1.1 * (t > 22.75 ? backOut(22.75, 23.0, t) * .2 + .8 : 1)); pause.position.set(1.0, 3.2 + Math.sin(t * 2) * .08, 6.4);
  pauseX.visible = t > 22.75; pauseX.scale.setScalar(backOut(22.75, 23.0, t) || .001);
  const press = ss(22.2, 22.6, t);
  hero.draw({ face: t > 22.8 ? 'shock' : 'worried', armR: [-160 + press * 20, -5], armL: [10, 10], look: [.6, -.8], blink: E.blinkAt(t) && t < 22.8 });
  const k = shake(t, 22.78, .15, .4);
  E.cam(v3(1.5 + k, 2.2, 12 - lt * .5), v3(.6, 2.3, 6), 38, k * 5);
  E.aimSun(v3(0, 0, 6), 20);
});
// H — NPCs remember what he did; consequences arrive
S(23.75, 28.75, 'vice', 'dusk', (t, lt, p) => {
  viceState(t);
  hero.set(0, .4, 6, .4);
  hero.draw({ face: t > 26 ? 'scared' : 'worried', look: [-.6, 0], armL: [20, 30], armR: [-20, -30], blink: E.blinkAt(t), facing: -1 });
  const turn = (i) => t > 24.6 + i * .18;
  palms.forEach(p => { if (Math.abs(p.position.x) < 25 && p.position.z > 10) p.visible = false; });
  [[-2.2, 4.8], [-3.6, 7.2], [-1.6, 8.6], [-4.8, 5.4], [-5.4, 8.4]].forEach(([x, z], i) => npc(i, x, z, turn(i) ? Object.assign({}, i % 2 ? E.POSES.cross : E.POSES.point, { face: 'angry', look: [1, 0] }) : { face: 'neutral', look: [-1, 0] }, turn(i) ? 1 : -1));
  police.visible = t > 27.0; police.position.set(lerp(30, 3.2, easeOut(27.0, 27.8, t)), .3, 1.6); police.rotation.set(0, -Math.PI / 2, 0);
  const blink = Math.floor(t * 6) % 2; pbar[0].material.emissiveIntensity = blink ? 3 : .2; pbar[1].material.emissiveIntensity = blink ? .2 : 3;
  const pe = sss(0, 1, ss(23.75, 26.5, t));
  E.cam(lv([3, 2.0, 15], [4, 3.0, 17.5], pe), lv([-.5, 1.4, 6], [-1.2, 1.4, 5.5], pe), lerp(38, 48, pe), 0);
  E.aimSun(v3(-3, 0, 6), 25);
});
// I — notification: 10 minutes to get out
S(28.75, 33.4, 'vice', 'dusk', (t, lt, p) => {
  viceState(t);
  hero.set(0, .4, 6, .4);
  const phone = (g, J) => { const [x, y] = J.aR[2]; g.save(); g.translate(x + 8, y - 30); g.fillStyle = '#111'; g.fillRect(-22, -38, 44, 76); g.fillStyle = t > 30.1 ? '#ff3f5a' : '#7fd8ff'; g.fillRect(-16, -30, 32, 58); g.restore(); };
  hero.draw({ face: t > 31.8 ? 'shock' : 'neutral', armR: [-25, -135], armL: [10, 10], look: [.4, .6], extra: phone, blink: E.blinkAt(t) && t < 31.8, mouthOpen: .6 });
  const pe = sss(0, 1, p);
  palms.forEach(p => { if (Math.abs(p.position.x) < 25 && p.position.z > 10) p.visible = false; });
  E.cam(v3(.4, 2.1, lerp(12, 8.8, pe)), v3(.1, 1.9, 6), 36, shake(t, 31.8, 3, .5));
  E.aimSun(v3(0, 0, 6), 20);
});
// J — runs to the exit... locked
S(33.4, 36.95, 'vice', 'dusk', (t, lt, p) => {
  viceState(t);
  const arrive = 35.25;
  const x = t < arrive ? 160 - (arrive - t) * 11 : 160 - .9;
  lock.visible = t > 35.9; lock.scale.setScalar(backOut(35.9, 36.1, t) || .001);
  hero.set(x - .9, .4, -6.9, .4);
  if (t < arrive) hero.draw(Object.assign(E.runPose(t, 2.4), { face: 'scared' }));
  else { const rattle = Math.sin(t * 40) * 10 * ss(35.5, 35.7, t); hero.draw({ face: t > 36.1 ? 'scared' : 'worried', armL: [80 + rattle, -10], armR: [70 - rattle, 0], lean: -6, legL: [15, 0], legR: [-15, 0] }); }
  const k = shake(t, 36.1, .2, .5);
  const cx = Math.min(x, 159);
  E.cam(v3(cx + 1.5 + k, 2.4, 6.5), v3(cx - .2, 3.2, -7.5), 50, -2 + k * 4);
  E.aimSun(v3(cx, 0, -7), 25);
});
// K — trapped forever? timer hits zero
S(36.95, 40.15, 'vice', 'dusk', (t, lt, p) => {
  viceState(t);
  lock.visible = true; lock.scale.setScalar(1);
  hero.set(159.1, .4, -6.9, .4);
  hero.draw({ face: 'scared', armL: [150, 30], armR: [-150, -30], look: [0, 0], headTilt: Math.sin(t * 30) * 2, facing: -1 });
  const pe = sss(0, 1, p);
  E.cam(v3(159.3, 2.35, lerp(-1.5, -3.6, pe)), v3(159.1, 2.3, -6.9), 34, rumble(t, 2));
  E.aimSun(v3(159, 0, -7), 15);
});
// L — wakes up in his bedroom
S(40.15, 41.85, 'room', 'room', (t, lt, p) => {
  paintWindow(false);
  if (hero.group.parent !== R) R.add(hero.group);
  const up = easeOut(40.2, 40.45, t);
  hero.group.visible = true; hero.shadow.visible = false;
  hero.set(-2.6, 1.2, -1.2, 1);
  hero.draw({ rot: -80 * (1 - up), face: 'shock', mouthOpen: 1, legL: [90, 0], legR: [88, 0], armL: [40, 30], armR: [-40, -30], facing: 1 });
  const k = shake(t, 40.2, .12, .4);
  E.cam(v3(1.5 + k, 2.6, 5), v3(-2.4, 1.9, -1.6), 40, k * 4);
});
// M — was it just a dream? the window shows the neon city
S(41.85, 44.6, 'room', 'room', (t, lt, p) => {
  paintWindow(t > 42.9, t);
  hero.set(-2.6, 1.2, -1.2, 1); hero.shadow.visible = false;
  hero.draw({ face: t > 43.3 ? 'shock' : 'worried', look: [.8, -.4], legL: [90, 0], legR: [88, 0], armL: [20, 30], armR: [-20, -30], blink: E.blinkAt(t) && t < 43.3 });
  const pe = sss(0, 1, ss(42.3, 43.2, t));
  E.cam(lv([1.5, 2.6, 5], [1.2, 3.6, 2.2], pe), lv([-2.4, 1.9, -1.6], [2.2, 3.9, -4.8], pe), lerp(40, 44, pe), 0);
});
function camera_pos() { return E.camera.position; }

// ================= HUD & overlays =================
function hud(t, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  // minimap
  ctx.save(); ctx.translate(150, 250); ctx.beginPath(); ctx.arc(0, 0, 105, 0, 7); ctx.fillStyle = 'rgba(20,30,50,.75)'; ctx.fill(); ctx.clip();
  ctx.strokeStyle = '#8fa3c0'; ctx.lineWidth = 10; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(-120, i * 40 + (t * 20) % 40); ctx.lineTo(120, i * 40 + (t * 20) % 40); ctx.stroke(); }
  ctx.fillStyle = '#2fd3ff'; ctx.fillRect(-120, 40, 240, 80);
  ctx.restore();
  ctx.beginPath(); ctx.arc(150, 250, 105, 0, 7); ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(150, 230); ctx.lineTo(166, 268); ctx.lineTo(150, 258); ctx.lineTo(134, 268); ctx.fill();
  // money + health
  ctx.font = '900 64px Inter'; ctx.textAlign = 'right'; ctx.lineWidth = 12; ctx.strokeStyle = '#000'; ctx.lineJoin = 'round';
  ctx.strokeText('$1.000.000', W - 50, 200); ctx.fillStyle = '#5dff7a'; ctx.fillText('$1.000.000', W - 50, 200);
  E.roundRect(W - 350, 240, 300, 30, 15); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fill(); E.roundRect(W - 346, 244, 292 * (t > 11.45 && t < 13 ? .7 : 1), 22, 11); ctx.fillStyle = '#ff4f6a'; ctx.fill();
  ctx.restore();
}
function notif(t) {
  if (t < 30.0 || t > 40.15) return;
  const y = lerp(-200, 210, backOut(30.0, 30.4, t));
  ctx.save(); ctx.translate(W / 2, y);
  E.roundRect(-460, -95, 920, 190, 40); ctx.fillStyle = 'rgba(25,25,35,.92)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#ff3f5a'; ctx.stroke();
  E.roundRect(-430, -60, 120, 120, 30); ctx.fillStyle = '#ff3f5a'; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '900 90px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', -370, 4);
  ctx.textAlign = 'left'; ctx.font = '800 40px Inter'; ctx.fillStyle = '#bbb'; ctx.fillText('SISTEMA · ahora', -280, -42);
  ctx.font = '900 50px Inter'; ctx.fillStyle = '#fff'; ctx.fillText('Te quedan 10 min para salir', -280, 22);
  ctx.restore();
  if (t > 32.75) {
    const left = clamp(600 * (1 - (t - 32.75) / (39.9 - 32.75)), 0, 600);
    const mm = Math.floor(left / 60), sec = Math.floor(left % 60);
    const red = left < 120;
    E.bigText(`${String(mm).padStart(2, '0')}:${String(sec).padStart(2, '0')}`, W / 2, 470, 150, { color: red ? '#ff3f5a' : '#fff', scale: red ? 1 + .06 * Math.sin(t * 20) : backOut(32.75, 33.0, t) });
  }
}
const video = {
  duration: 44.6, sets, shots, words: words.words.filter(w => w.seg > 1), subY: 1360,
  overlay(t, shot) {
    if (t < 3.05) {
      const out = 1 - ss(2.75, 3.05, t);
      E.bigText('GTA 6', W / 2, 400, 240, { scale: backOut(0.1, 0.45, t), alpha: out, color: '#ff3fa4', glow: '#ff3fa4' });
      E.bigText('EN LA VIDA REAL', W / 2, 600, 104, { scale: backOut(1.45, 1.8, t), alpha: out, color: '#2ff3ff' });
    }
    if (t > 5.5 && t < 5.9) E.glitch(t, 1 - (t - 5.5) / .4);
    hud(t, (t > 5.55 && t < 40.15 ? 1 : 0) * (t < 28.9 ? 1 : 0) + (t > 43.35 ? Math.floor(t * 8) % 2 : 0));
    if (t > 11.45 && t < 12.6) { E.bigText('¡AY!', W / 2 - 160, 620, 140, { color: '#ffe03a', scale: backOut(11.45, 11.7, t), rot: -.15 }); }
    if (shot.a === 17.95) { E.srand(5); for (let i = 0; i < 70; i++) { const x = (E.rr(0, W) + Math.sin(t * 2 + i) * 40), y = (E.rr(-H, H) + (t - 17.95) * E.rr(300, 600)) % H; ctx.fillStyle = ['#ff3fa4', '#2ff3ff', '#ffe03a', '#5dff7a'][i % 4]; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 3 + i); ctx.fillRect(-12, -6, 24, 12); ctx.restore(); } }
    if (t > 22.75 && t < 23.75) { E.bigText('PAUSA NO DISPONIBLE', W / 2, 560, 76, { color: '#ff3f5a', scale: backOut(22.75, 23.0, t) }); E.glitch(t, .4 * (1 - (t - 22.75))); }
    if (t > 27.0 && t < 28.75) { ctx.fillStyle = Math.floor(t * 6) % 2 ? 'rgba(255,30,60,.16)' : 'rgba(40,80,255,.16)'; ctx.fillRect(0, 0, W, H); }
    notif(t);
    if (t > 36.1 && t < 36.95) E.bigText('CERRADA', W / 2, 640, 120, { color: '#ff3f5a', scale: backOut(36.1, 36.35, t), rot: -.08 });
    if (t > 37.5 && t < 40.15) E.glitch(t, ss(37.5, 40.1, t));
    if (t > 39.85 && t < 40.15) E.flash(1);
    if (t > 40.15 && t < 40.4) E.flash(1 - (t - 40.15) * 4);
    if (t > 42.9 && t < 43.2) E.glitch(t, .8);
    if (t > 43.38) E.bigText('¿SOLO UN SUEÑO?', W / 2, 520, 96, { color: '#ff3fa4', scale: backOut(43.38, 43.7, t) });
    E.vignette(.35);
    if (t > 44.2) E.flash((t - 44.2) / .4, '0,0,0');
  },
};
E.run(video);
