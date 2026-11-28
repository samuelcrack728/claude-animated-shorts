// 100 AÑOS EN EL FUTURO — shot plan
import * as E from './engine.js';
const { THREE, Stick, v3, lv, ss, sss, easeOut, easeIn, backOut, clamp, lerp, shake, rumble, ctx, W, H } = E;
const words = await (await fetch('/src/futuro_words.json')).json();
const sets = {};
const basic = (c, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color: c, toneMapped: false }, o));

function canvasPlane(w, h, cw, ch, o = {}) {
  const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, side: THREE.DoubleSide, fog: false, depthWrite: o.depthWrite ?? true }));
  return { m, g, c, t };
}
function robot(color = '#e8eef5', eye = '#2ff3ff') {
  const g = new THREE.Group();
  const body = E.mesh(E.facet(new THREE.CylinderGeometry(.45, .55, 1.0, 8)), E.mat(color, { metal: .3, rough: .4 })); body.position.y = 1.0; g.add(body);
  const head = E.mesh(E.facet(new THREE.IcosahedronGeometry(.36, 1)), E.mat(color, { metal: .3, rough: .4 })); head.position.y = 1.85; g.add(head);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(.5, .12, .1), basic(eye)); visor.position.set(0, 1.88, .3); g.add(visor);
  const base = E.mesh(E.facet(new THREE.CylinderGeometry(.35, .2, .5, 8)), E.mat('#556070', { metal: .4 })); base.position.y = .3; g.add(base);
  const arms = [];
  for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * .58, 1.35, 0); const seg = E.box(.14, .8, .14, '#9aa6b5', { metal: .4 }); seg.position.y = -.4; a.add(seg); g.add(a); arms.push(a); }
  const glow = new THREE.Mesh(new THREE.CircleGeometry(.4, 12), basic(eye, { transparent: true, opacity: .5 })); glow.rotation.x = -Math.PI / 2; glow.position.y = .04; g.add(glow);
  g.userData = { arms, head };
  return g;
}
function flyCar(color) {
  const g = new THREE.Group();
  const b = E.mesh(E.facet(new THREE.CapsuleGeometry(.9, 2.6, 2, 6).rotateX(Math.PI / 2)), E.mat(color, { metal: .4, rough: .3 })); b.scale.y = .6; g.add(b);
  const cab = E.mesh(E.facet(new THREE.SphereGeometry(.8, 6, 4, 0, Math.PI * 2, 0, Math.PI / 2)), E.mat('#1a2a44', { metal: .6, rough: .1 })); cab.position.set(0, .35, -.2); cab.scale.z = 1.6; g.add(cab);
  for (const z of [-1.3, 1.3]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.5, .1, 6, 14).rotateX(Math.PI / 2), basic('#2ff3ff')); r.position.set(0, -.55, z); g.add(r); }
  const tail = new THREE.Mesh(new THREE.BoxGeometry(1.4, .12, .12), basic('#ff3fa4')); tail.position.set(0, 0, -2.2); g.add(tail);
  return g;
}

// ================= 2026 BEDROOM =================
sets.room26 = new THREE.Group();
const R = sets.room26;
{ const f = E.box(12, .2, 10, '#b88a5a'); f.position.y = -.1; R.add(f);
  const bw = E.box(12, 7, .3, '#7d9bc4'); bw.position.set(0, 3.5, -5); R.add(bw);
  const sw = E.box(.3, 7, 10, '#90aed4'); sw.position.set(-6, 3.5, 0); R.add(sw);
  const wn = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.2), basic('#1a2350')); wn.position.set(2.4, 4, -4.83); R.add(wn);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(.3, 16), basic('#fff6d0')); moon.position.set(3.1, 4.5, -4.8); R.add(moon);
  for (const [w, h, x, y] of [[3.1, .18, 2.4, 5.1], [3.1, .18, 2.4, 2.9], [.18, 2.4, 1.0, 4], [.18, 2.4, 3.8, 4]]) { const fr = E.box(w, h, .25, '#fff'); fr.position.set(x, y, -4.75); R.add(fr); }
  const base = E.box(3, .6, 5, '#6b4426'); base.position.set(-2.6, .3, -2.2); R.add(base);
  const mt = E.box(2.8, .4, 4.8, '#fff'); mt.position.set(-2.6, .8, -2.2); R.add(mt);
  const hb = E.box(3, 1.8, .25, '#6b4426'); hb.position.set(-2.6, .9, -4.7); R.add(hb);
  const bl = E.box(2.9, .2, 3, '#3e7dd8'); bl.position.set(-2.6, 1.08, -1.3); R.add(bl);
  const pl = E.box(1.6, .35, .8, '#f3f3f3'); pl.position.set(-2.6, 1.15, -4.1); R.add(pl);
  const ns = E.box(1, 1, 1, '#9b6b3a'); ns.position.set(-.4, .5, -4.1); R.add(ns);
  const cal = E.text3d('2026', { color: '#222', bg: '#fff', size: 200, w: 1.2 }); cal.position.set(-4.2, 4.2, -4.8); R.add(cal); }
const lamp26 = new THREE.PointLight('#ffcf8a', 7, 12); lamp26.position.set(-.4, 2.2, -3.6); R.add(lamp26);

// ================= 2126 ROOM =================
sets.room126 = new THREE.Group();
const F = sets.room126;
{ const f = E.box(14, .2, 12, '#eef3f8', { rough: .3 }); f.position.y = -.1; F.add(f);
  const bw = E.box(14, 8, .3, '#e4ebf3'); bw.position.set(0, 4, -5.5); F.add(bw);
  const sw = E.box(.3, 8, 12, '#dbe4ee'); sw.position.set(-7, 4, 0); F.add(sw);
  for (const y of [.3, 7.6]) { const s = new THREE.Mesh(new THREE.BoxGeometry(14, .08, .08), basic('#2ff3ff')); s.position.set(0, y, -5.3); F.add(s); const s2 = new THREE.Mesh(new THREE.BoxGeometry(.08, .08, 12), basic('#2ff3ff')); s2.position.set(-6.8, y, 0); F.add(s2); }
  // big panoramic window to the city
  const wn = canvasPlane(7, 4.4, 700, 440); wn.m.position.set(2.4, 4.3, -5.32); F.add(wn.m);
  const g = wn.g; const gr = g.createLinearGradient(0, 0, 0, 440); gr.addColorStop(0, '#2b3f9a'); gr.addColorStop(1, '#ff9ad0'); g.fillStyle = gr; g.fillRect(0, 0, 700, 440);
  E.srand(4); for (let i = 0; i < 26; i++) { const x = E.rr(0, 700), w = E.rr(20, 60), h = E.rr(120, 400); g.fillStyle = i % 2 ? '#1c2257' : '#2a2f72'; g.fillRect(x, 440 - h, w, h); g.fillStyle = '#7ff'; for (let k = 0; k < h / 30; k++) if (E.rnd() < .4) g.fillRect(x + 6, 440 - h + k * 30 + 8, w - 12, 4); }
  wn.t.needsUpdate = true;
  F.userData.window = wn.m;
  const pod = E.mesh(E.facet(new THREE.CapsuleGeometry(1.4, 2.6, 3, 10).rotateX(Math.PI / 2)), E.mat('#ffffff', { rough: .3 })); pod.scale.y = .45; pod.position.set(-3.2, .7, -1.6); F.add(pod);
  const podGlow = new THREE.Mesh(new THREE.BoxGeometry(2.4, .06, 4.6), basic('#2ff3ff')); podGlow.position.set(-3.2, .12, -1.6); F.add(podGlow);
  for (let i = 0; i < 3; i++) { const h = canvasPlane(1.6, 1, 320, 200); const hg = h.g; hg.fillStyle = 'rgba(47,243,255,.18)'; hg.fillRect(0, 0, 320, 200); hg.strokeStyle = '#2ff3ff'; hg.lineWidth = 6; hg.strokeRect(3, 3, 314, 194); hg.fillStyle = '#2ff3ff'; for (let k = 0; k < 5; k++) hg.fillRect(20, 30 + k * 32, 80 + ((k * 53 + i * 31) % 180), 12); h.t.needsUpdate = true; h.m.position.set(-5.5 + i * .3, 3.2 + i * 1.1, -2 + i * 1.3); h.m.rotation.y = 1.1; F.add(h.m); }
  const plant = E.mesh(E.facet(new THREE.IcosahedronGeometry(.6, 0), .2), E.mat('#3cb371')); plant.position.set(5.6, 1.6, -4.6); F.add(plant);
  const pot = E.mesh(new THREE.CylinderGeometry(.4, .3, .9, 8), E.mat('#fff')); pot.position.set(5.6, .45, -4.6); F.add(pot);
}
const holo = canvasPlane(4.4, 1.8, 880, 360, { depthWrite: false }); holo.m.position.set(.6, 4.4, -2); F.add(holo.m);
function drawHolo(t) {
  const g = holo.g; g.clearRect(0, 0, 880, 360);
  g.fillStyle = 'rgba(40,200,255,.16)'; g.fillRect(0, 0, 880, 360); g.strokeStyle = '#2ff3ff'; g.lineWidth = 8; g.strokeRect(4, 4, 872, 352);
  const roll = ss(6.6, 8.05, t); const year = Math.round(2026 + 100 * roll * roll);
  g.font = '900 230px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#2ff3ff'; g.shadowBlur = 30; g.fillStyle = t > 8.05 ? '#ffffff' : '#bff9ff'; g.fillText(String(year), 440, 190);
  g.shadowBlur = 0; g.globalAlpha = .25; g.fillStyle = '#2ff3ff'; for (let y = 0; y < 360; y += 8) g.fillRect(0, y, 880, 2); g.globalAlpha = 1;
  holo.t.needsUpdate = true;
}
const homeBot = robot('#ffffff'); homeBot.position.set(3.6, 0, -1.5); homeBot.scale.setScalar(.9); F.add(homeBot);
const fcRoom = flyCar('#ff3fa4'); F.add(fcRoom);

// ================= FUTURE CITY =================
sets.city = new THREE.Group();
const C = sets.city;
C.add(E.lowGround(1400, 30, '#8ad0b0', 8, 7, 150));
const plaza = E.box(400, .3, 40, '#e8edf2', { rough: .4 }); plaza.position.set(0, .15, 0); plaza.castShadow = false; C.add(plaza);
for (let x = -200; x < 200; x += 8) { const l = new THREE.Mesh(new THREE.BoxGeometry(4, .05, .2), basic('#2ff3ff')); l.position.set(x, .33, 3); C.add(l); }
const towerCols = ['#f4f7fb', '#c9f2ff', '#ffd6ec', '#d8d0ff', '#bff5df'];
E.srand(31);
const towers = [];
for (let i = 0; i < 44; i++) {
  const g = new THREE.Group(); const h = E.rr(30, 110), r = E.rr(5, 10);
  const shape = i % 3;
  const geo = shape === 0 ? new THREE.CylinderGeometry(r * .7, r, h, 6) : shape === 1 ? new THREE.BoxGeometry(r * 1.6, h, r * 1.6) : new THREE.CylinderGeometry(r * .4, r * .9, h, 8);
  const m = E.mesh(E.facet(geo), E.mat(towerCols[i % 5], { rough: .35, metal: .2 })); m.position.y = h / 2; g.add(m);
  for (let k = 1; k < 5; k++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r * (shape === 1 ? 1.15 : .95), .18, 4, 16).rotateX(Math.PI / 2), basic(k % 2 ? '#2ff3ff' : '#ff3fa4')); ring.position.y = h * k / 5; g.add(ring); }
  if (i % 4 === 0) { const sp = E.mesh(new THREE.ConeGeometry(1, 12, 6), E.mat('#ffffff')); sp.position.y = h + 6; g.add(sp); }
  const row = i % 2 ? -1 : 1;
  g.position.set(-200 + (i >> 1) * 19 + E.rr(-3, 3), 0, row > 0 ? -32 - E.rr(0, 30) : 40 + E.rr(0, 40)); C.add(g); towers.push(g);
}
const skyRoad = []; for (let i = 0; i < 2; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(400, .4, 3), E.mat('#ffffff', { rough: .3 })); b.position.set(0, 28 + i * 16, -24 + i * 5); C.add(b); const gl = new THREE.Mesh(new THREE.BoxGeometry(400, .1, .2), basic('#ff3fa4')); gl.position.set(0, 28.3 + i * 16, -22.4 + i * 5); C.add(gl); skyRoad.push(b); }
const fcars = []; const fcCols = ['#ff3fa4', '#2fd3ff', '#ffe03a', '#ffffff', '#8e5bd6', '#5dff7a'];
for (let i = 0; i < 16; i++) { const c = flyCar(fcCols[i % 6]); C.add(c); fcars.push({ c, x0: -200 + i * 26, y: 8 + (i % 4) * 7, z: -10 - (i % 3) * 8, dir: i % 2 ? 1 : -1, sp: 14 + (i % 5) * 4 }); }
const bots = []; for (let i = 0; i < 6; i++) { const r = robot(i % 2 ? '#ffffff' : '#ffd86b', i % 3 ? '#2ff3ff' : '#ff3fa4'); C.add(r); bots.push(r); }
const bench = new THREE.Group(); { const s = E.box(3.4, .2, 1, '#ffffff', { rough: .3 }); s.position.y = .75; bench.add(s); const bk = E.box(3.4, 1, .15, '#ffffff', { rough: .3 }); bk.position.set(0, 1.3, -.45); bench.add(bk); const lg = new THREE.Mesh(new THREE.BoxGeometry(3.2, .05, .9), basic('#2ff3ff')); lg.position.y = .3; bench.add(lg); }
bench.position.set(30, .3, -6); C.add(bench); bench.children.forEach(m => { if (m.material.color && !m.material.map && m.material.type !== 'MeshBasicMaterial') m.material = E.mat('#4a7bd8', { rough: .3 }); });
const trees = []; for (let i = 0; i < 14; i++) { const t = E.tree(1.1, '#6fe0a8', i); t.position.set(-60 + i * 9, .3, -13); C.add(t); trees.push(t); }
const crate = E.box(1.2, 1.2, 1.2, '#ffb020'); C.add(crate);

// ================= MUSEUM =================
sets.museum = new THREE.Group();
const M = sets.museum;
{ const f = E.box(40, .2, 60, '#e9e1d3', { rough: .5 }); f.position.y = -.1; M.add(f);
  const bw = E.box(40, 14, .4, '#f6f1e6'); bw.position.set(0, 7, -12); M.add(bw);
  for (const s of [-1, 1]) { const sw = E.box(.4, 14, 60, '#efe7d8'); sw.position.set(s * 14, 7, 0); M.add(sw); }
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const col = E.mesh(E.facet(new THREE.CylinderGeometry(.6, .7, 12, 8)), E.mat('#ffffff')); col.position.set(s * 11, 6, -8 + i * 10); M.add(col); }
  const sign = E.text3d('MUSEO DE HISTORIA', { color: '#4a3a2a', size: 110, w: 12 }); sign.position.set(0, 11.5, -11.7); M.add(sign);
  // pedestals with exhibits
  for (let i = 0; i < 4; i++) { const pd = E.box(1.4, 1.2, 1.4, '#ffffff'); pd.position.set(i % 2 ? 7 : -7, .6, 4 + (i >> 1) * 9); M.add(pd); const ex = i % 2 ? E.mesh(E.facet(new THREE.IcosahedronGeometry(.5, 0)), E.mat('#d4a24a', { metal: .6, rough: .3 })) : E.car('#b33', {}); if (!(i % 2)) ex.scale.setScalar(.25); ex.position.set(pd.position.x, 1.45, pd.position.z); M.add(ex); }
  const rope = new THREE.Mesh(new THREE.BoxGeometry(6, .06, .06), E.mat('#b0302a')); rope.position.set(0, 1, -9.5); M.add(rope);
  for (const x of [-3, 3]) { const st = E.box(.15, 1.1, .15, '#c9a24a', { metal: .6 }); st.position.set(x, .55, -9.5); M.add(st); }
}
// the old photograph
const photoSam = new Stick({ accent: '#f2b632', hat: 'cap' });
photoSam.draw({ face: 'smile', armR: [-150, 25], armL: [10, 10] });
const photo = canvasPlane(3, 3.8, 600, 760); photo.m.position.set(0, 5.4, -11.75); M.add(photo.m);
{ const g = photo.g; g.fillStyle = '#5a3a1c'; g.fillRect(0, 0, 600, 760); g.fillStyle = '#c9b48a'; g.fillRect(40, 40, 520, 680);
  g.filter = 'sepia(1) contrast(1.1)'; const gr = g.createLinearGradient(0, 40, 0, 720); gr.addColorStop(0, '#d9c8a0'); gr.addColorStop(1, '#a08860'); g.fillStyle = gr; g.fillRect(56, 56, 488, 648);
  g.drawImage(photoSam.c, 50, 90, 500, 750 * .8); g.filter = 'none';
  g.fillStyle = 'rgba(90,60,30,.15)'; for (let i = 0; i < 300; i++) g.fillRect(56 + Math.random() * 488, 56 + Math.random() * 648, 2, 2);
  photo.t.needsUpdate = true; }
const plaque = E.text3d('2026', { color: '#2a1d10', bg: '#d4b25a', size: 190, w: 1.8, ch: 300 }); plaque.position.set(0, 2.85, -11.7); M.add(plaque);
// giant floating history book
const book = new THREE.Group();
const pageL = canvasPlane(4, 5, 600, 750), pageR = canvasPlane(4, 5, 600, 750);
pageL.m.position.set(-2.05, 0, 0); pageL.m.rotation.y = .18; pageR.m.position.set(2.05, 0, 0); pageR.m.rotation.y = -.18;
book.add(pageL.m, pageR.m);
const cover = E.box(8.6, 5.4, .25, '#7a2a1e'); cover.position.z = -.9; book.add(cover);
{ let g = pageL.g; g.fillStyle = '#fbf3df'; g.fillRect(0, 0, 600, 750); g.fillStyle = '#3a2a1a'; g.font = '900 64px Inter'; g.textAlign = 'center'; g.fillText('HISTORIA', 300, 90); g.fillText('2126', 300, 165);
  g.filter = 'sepia(1)'; g.drawImage(photoSam.c, 110, 200, 380, 570); g.filter = 'none'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 6; g.strokeRect(120, 210, 360, 500);
  g = pageR.g; g.fillStyle = '#fbf3df'; g.fillRect(0, 0, 600, 750); g.fillStyle = '#3a2a1a'; g.textAlign = 'center'; g.font = '900 78px Inter'; g.fillText('SAMUEL', 300, 120);
  g.font = '800 44px Inter'; ['El primer hombre', 'que despertó', '100 años después', 'de su época'].forEach((s, i) => g.fillText(s, 300, 230 + i * 62));
  g.fillStyle = '#b9a98a'; for (let i = 0; i < 6; i++) g.fillRect(70, 520 + i * 32, 460 - (i * 37) % 120, 12);
  pageL.t.needsUpdate = pageR.t.needsUpdate = true; }
book.position.set(0, 6, -4); M.add(book);
const scanner = new THREE.Group(); { for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.TorusGeometry(.75, .035, 4, 24).rotateX(Math.PI / 2), basic('#2ff3ff', { transparent: true, opacity: .8 })); b.position.y = i * .45; scanner.add(b); } }
M.add(scanner);
const mBots = [robot('#ffffff'), robot('#ffd86b', '#ff3fa4')]; mBots.forEach(b => M.add(b));
const museumLight = new THREE.PointLight('#fff2dd', 30, 40); museumLight.position.set(0, 10, 0); M.add(museumLight);

// ================= CAST =================
const sam = new Stick({ accent: '#f2b632', hat: 'cap' });
const crowd = [new Stick({ accent: '#2ff3ff', glasses: true }), new Stick({ accent: '#ff3fa4', hair: '#c050ff' }), new Stick({ accent: '#8e5bd6', glasses: true, h: 1.7 }), new Stick({ accent: '#5dff7a', hair: '#2ff3ff' }), new Stick({ accent: '#ffffff', glasses: true, h: 1.9 }), new Stick({ accent: '#ff8a3a', hair: '#ff3fa4', h: 1.65 })];
function bring(set) { if (sam.group.parent !== set) set.add(sam.group); crowd.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = false; }); sam.group.visible = true; sam.shadow.visible = true; }
function person(i, x, y, z, pose, facing = 1) { const c = crowd[i]; c.group.visible = true; c.set(x, y, z, y); c.draw(Object.assign({ facing }, pose)); }
function cityState(t) {
  fcars.forEach(o => { o.c.visible = true; const x = ((o.x0 + o.dir * t * o.sp) + 260) % 520 - 260; o.c.position.set(x, o.y + Math.sin(t * 2 + o.x0) * .3, o.z); o.c.rotation.set(0, o.dir > 0 ? Math.PI / 2 : -Math.PI / 2, Math.sin(t + o.x0) * .05); });
  bots.forEach(b => b.visible = false); crate.visible = false;
}

const ENV = {
  night: { skyTop: '#0d1030', skyBot: '#1d2350', fog: null, hemiSky: '#8090d0', hemiGround: '#302820', hemiI: .5, sunI: .4, sunColor: '#a0b0ff', sunDir: [.4, .9, .9], exposure: 1.0 },
  future: { skyTop: '#3b4fd0', skyBot: '#ffb0d8', fog: ['#ffc6e0', 90, 600], hemiSky: '#e0e8ff', hemiGround: '#8090a0', hemiI: 1.2, sunI: 2.4, sunColor: '#fff0f0', sunDir: [-.5, .8, .6], exposure: 1.05 },
  froom: { skyTop: '#fff', skyBot: '#fff', fog: null, hemiSky: '#ffffff', hemiGround: '#a0b0c0', hemiI: 1.4, sunI: 1.6, sunColor: '#ffffff', sunDir: [.3, .9, .8], exposure: 1.0 },
  museum: { skyTop: '#fff', skyBot: '#fff', fog: null, hemiSky: '#fff6e8', hemiGround: '#a09080', hemiI: 1.2, sunI: 1.4, sunColor: '#fff0d0', sunDir: [.3, .9, .8], exposure: 1.0 },
  sad: { skyTop: '#4a5a8a', skyBot: '#c0a8c8', fog: ['#b0a0c0', 60, 400], hemiSky: '#c0c8e0', hemiGround: '#605870', hemiI: 1.0, sunI: 1.2, sunColor: '#e0d8ff', sunDir: [-.5, .8, .6], exposure: 1.0 },
};
const shots = [];
const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update });

// A — title over the future skyline
S(0, 2.4, 'city', 'future', (t, lt, p) => {
  cityState(t); bring(C); sam.group.visible = false;
  const pe = sss(0, 1, p);
  E.cam(lv([-30, 6, 40], [-10, 30, 30], pe), lv([-20, 30, -40], [0, 40, -40], pe), 55, -3);
  E.aimSun(v3(0, 0, -20), 90);
});
// B — 2026: he goes to bed
S(2.4, 4.65, 'room26', 'night', (t, lt, p) => {
  bring(R);
  const lie = ss(3.0, 3.8, t);
  sam.set(-2.6, 1.25, -1.8 + lie * .3, 1); sam.shadow.visible = false;
  sam.draw({ rot: -90 * lie, face: lie > .8 ? 'sleep' : 'smile', legL: [90 * (1 - lie), 0], legR: [88 * (1 - lie), 0], armL: [20, 10], armR: [-20, -10], zzz: t > 3.9 ? t : 0, blink: E.blinkAt(t) });
  lamp26.intensity = t > 4.1 ? 1 : 7;
  E.cam(v3(0.5 - lt * .2, 3.0, 5.5 - lt * .4), v3(-3.0, 1.6, -1.8), 46, 0);
});
// C — he opens his eyes (time-lapse flicker)
S(4.65, 6.3, 'room126', 'froom', (t, lt, p) => {
  bring(F); fcRoom.visible = false; holo.m.visible = false;
  sam.set(-3.2, 1.45, -1.4, 1.45); sam.shadow.visible = false;
  sam.draw({ rot: -90, face: t > 5.4 ? 'shock' : 'sleep', look: [0, -1], legL: [3, 0], legR: [-3, 0], armL: [10, 10], armR: [-10, -10] });
  E.cam(v3(-3.9, 2.1, 2.4), v3(-4.3, 1.6, -1.4), 40, 0);
  homeBot.visible = false;
});
// D — the hologram: 2026 → 2126
S(6.3, 9.6, 'room126', 'froom', (t, lt, p) => {
  bring(F); fcRoom.visible = false; holo.m.visible = true; homeBot.visible = true;
  drawHolo(t);
  sam.set(-1.4, .2, 1.2, .2);
  sam.draw({ face: t > 8.05 ? 'shock' : 'awe', look: [.4, -.9], armL: t > 8.05 ? [150, 20] : [20, 20], armR: t > 8.05 ? [-150, -20] : [-20, -20], blink: E.blinkAt(t) && t < 8, facing: 1, mouthOpen: .5 });
  homeBot.position.set(3.6, 0, -1.5); homeBot.rotation.y = -.6; homeBot.userData.head.rotation.y = Math.sin(t) * .3;
  const k = shake(t, 8.05, .15, .5);
  E.cam(v3(-3.2 + lt * .3 + k, 2.2, 8.5 - lt * .5), v3(.2, 3.4, -1.6), 46, k * 3);
});
// E — the room changed completely (orbit reveal)
S(9.6, 12.3, 'room126', 'froom', (t, lt, p) => {
  bring(F); holo.m.visible = false; homeBot.visible = true; fcRoom.visible = false;
  sam.set(-1, .2, 0, .2);
  sam.draw({ face: 'awe', look: [Math.sin(t * 1.5) * 1, -.3], headTilt: Math.sin(t * 1.5) * 8, blink: E.blinkAt(t) });
  homeBot.position.set(lerp(4, 1.5, p), 0, lerp(-2, 1.2, p)); homeBot.rotation.y = -1.2; homeBot.userData.arms[1].rotation.x = -1.2 + Math.sin(t * 4) * .3;
  const a = lerp(.7, -.5, sss(0, 1, p));
  E.cam(v3(-1 + Math.sin(a) * 9, 3.2, 1 + Math.cos(a) * 9), v3(-.5, 2.4, -1.5), 50, 0);
});
// F — flying cars outside
S(12.3, 13.6, 'city', 'future', (t, lt, p) => {
  cityState(t); bring(C); sam.group.visible = false;
  const o = fcars[3]; o.c.position.set(lerp(-30, 30, p), 10, -2); o.c.rotation.set(0, Math.PI / 2, -.1);
  const o2 = fcars[5]; o2.c.position.set(lerp(40, -25, p), 14, -10); o2.c.rotation.set(0, -Math.PI / 2, .1);
  E.cam(v3(-2, 8, 18 - lt * 2), v3(0, 13, -10), 50, 3);
  E.aimSun(v3(0, 0, -10), 60);
});
// G — robots do almost all the jobs
S(13.6, 16.2, 'city', 'future', (t, lt, p) => {
  cityState(t); bring(C); sam.group.visible = false;
  bots.forEach(b => b.visible = true);
  const b0 = bots[0]; b0.position.set(-1.3 + Math.sin(t) * .3, .3, 4.5); b0.rotation.y = .5; b0.userData.arms[0].rotation.x = Math.sin(t * 8) * .8; // sweeping
  const b1 = bots[1]; b1.position.set(-3.5 + lt * 2.2, .3, 1); b1.rotation.y = Math.PI / 2; b1.userData.arms[0].rotation.x = b1.userData.arms[1].rotation.x = -1.4; crate.visible = true; crate.position.set(b1.position.x + .9, 1.4, 1);
  const b2 = bots[2]; b2.position.set(1.6, .3, -3); b2.rotation.y = -.4; b2.userData.arms[1].rotation.z = Math.sin(t * 5) * .6 + .6;
  const b3 = bots[3]; b3.position.set(-1.6, .3, -8); b3.rotation.y = .2; b3.userData.arms[0].rotation.x = -1.5 + Math.sin(t * 6) * .5;
  bots[4].position.set(1.2, .3, -14); bots[4].rotation.y = Math.PI / 2; bots[5].visible = false;
  person(0, .6, .3, -5, { face: 'happy', blink: E.blinkAt(t) }, -1);
  E.cam(v3(lerp(-1.5, 1.5, p), 2.6, 12), v3(0, 1.6, -2), 50, 0);
  E.aimSun(v3(0, 0, 0), 25);
});
// H — the city looks like a movie
S(16.2, 18.95, 'city', 'future', (t, lt, p) => {
  cityState(t); bring(C); sam.group.visible = false;
  const pe = sss(0, 1, p);
  E.cam(lv([-80, 22, 20], [-10, 55, 15], pe), lv([-20, 18, -30], [20, 26, -40], pe), 50, lerp(-6, 4, pe));
  E.aimSun(v3(0, 0, -20), 100);
});
// I — he looks for his family
S(18.95, 20.6, 'city', 'future', (t, lt, p) => {
  cityState(t); bring(C);
  sam.set(10, .3, 0, .3);
  sam.draw({ face: 'worried', armL: [20, 10], armR: [-150, -40], look: [Math.sin(t * 3), 0], headTilt: Math.sin(t * 3) * 10, mouthOpen: 1, blink: E.blinkAt(t) });
  person(1, 9 + lt * .6, .3, -4, Object.assign(E.walkPose(lt, 1.5), { face: 'neutral' }), -1);
  person(2, 11.6 - lt * .5, .3, -6, Object.assign(E.walkPose(lt + .5, 1.4), { face: 'neutral' }), 1);
  person(3, 8.4 + lt * .4, .3, -2, Object.assign(E.walkPose(lt + .2, 1.6), { face: 'neutral' }), -1);
  E.cam(v3(10.8, 2, 9 - lt * .6), v3(10, 1.6, 0), 40, 0);
  E.aimSun(v3(10, 0, 0), 25);
});
// J — everyone he knew is gone
S(20.6, 23.8, 'city', 'sad', (t, lt, p) => {
  cityState(t); bring(C);
  sam.set(30, .3, -5.6, .3); sam.shadow.visible = false;
  sam.draw({ face: 'sad', legL: [85, -85], legR: [80, -80], armL: [30, 50], armR: [-10, -40], lean: 12, headTilt: 15, look: [0, 1], blink: E.blinkAt(t) });
  for (let i = 0; i < 4; i++) { const x = 30 + ((i * 1.7 + lt * (i % 2 ? .9 : -.8) + 40) % 6) - 3; person(i, x, .3, -1 - i * 1.5, Object.assign(E.walkPose(lt + i * .3, 1.6), { face: 'neutral', look: [i % 2 ? 1 : -1, 0] }), i % 2 ? 1 : -1); }
  E.cam(v3(30.4 - lt * .1, 1.7, 3 - lt * .4), v3(30, 1.2, -5.6), 40, 0);
  E.aimSun(v3(30, 0, -5), 25);
});
// K — the museum: walks to an old photograph
S(23.8, 27.95, 'museum', 'museum', (t, lt, p) => {
  bring(M); book.visible = false; scanner.visible = false; mBots.forEach(b => b.visible = false);
  const z = lerp(12, -8.6, easeOut(0, 1, p * 1.05));
  const walking = p < .9;
  sam.set(.3, 0, z, 0);
  sam.draw(walking ? Object.assign(E.walkPose(lt, 1.4), { face: 'worried', facing: -1, look: [0, -.4] }) : { face: 'awe', look: [0, -1] });
  person(4, -1.8, 0, z - 4, { face: 'neutral', look: [-1, -1], blink: E.blinkAt(t, 3) }, -1);
  person(5, 2.2, 0, z - 6, { face: 'smile', look: [1, -1] }, 1);
  E.cam(v3(1.2, 3.2, z + 8.5), v3(.2, 3.8, -11), 46, 0);
});
// L — it's a photo of HIM
S(27.95, 29.55, 'museum', 'museum', (t, lt, p) => {
  bring(M); book.visible = false; scanner.visible = false; mBots.forEach(b => b.visible = false);
  sam.set(2.2, 0, -9.4, 0);
  sam.draw({ face: t > 28.6 ? 'shock' : 'awe', facing: -1, look: [-1, -.6], armL: t > 28.6 ? [150, 20] : [10, 10], armR: t > 28.6 ? [-150, -20] : [-10, -10], mouthOpen: .6 });
  E.cam(v3(.9 + lt * .1, 4.3, -3.6 + lt * .4), v3(.6, 4.4, -11.7), 40, 0);
});
// M — under it, a date: 2026
S(29.55, 33.05, 'museum', 'museum', (t, lt, p) => {
  bring(M); book.visible = false; scanner.visible = false; mBots.forEach(b => b.visible = false); sam.group.visible = false;
  const pe = sss(0, .6, p);
  E.cam(lv([0, 5.2, -6.5], [0, 2.9, -8.4], pe), lv([0, 5.2, -11.7], [0, 2.3, -11.7], pe), lerp(42, 30, pe) - (t > 31.47 ? (t - 31.47) * 2 : 0), shake(t, 31.47, 2, .5));
});
// N — his name is in the history books
S(33.05, 40.1, 'museum', 'museum', (t, lt, p) => {
  bring(M); scanner.visible = false;
  book.visible = true; const open = easeOut(33.1, 34.2, t);
  book.position.set(0, 6.4 + Math.sin(t * 1.5) * .15, -6); book.scale.setScalar(.2 + .8 * open); book.rotation.y = Math.sin(t * .6) * .08;
  sam.set(0, 0, 0, 0); sam.draw({ face: t > 36 ? 'awe' : 'shock', look: [0, -1], facing: -1, mouthOpen: .5, blink: E.blinkAt(t) && t > 37 });
  [[-1.8, 2.5], [-2.8, 4.5], [1.7, 2.2], [2.9, 4.8], [-1.0, 6.5], [1.2, 7]].forEach(([x, z], i) => person(i, x, 0, z, t > 35.5 + i * .2 ? Object.assign({}, i % 2 ? E.POSES.point : E.POSES.shock, { face: 'shock', look: [x > 0 ? -1 : 1, 0], armR: i % 2 ? [-95, 0] : [-150, -20] }) : { face: 'neutral', look: [0, -1] }, x > 0 ? -1 : 1));
  mBots.forEach((b, i) => { b.visible = true; b.position.set(i ? 6 : -6, 0, -1.5); b.rotation.y = i ? -.8 : .8; b.userData.arms[1].rotation.x = -1.4; });
  const pe = sss(0, 1, p);
  E.cam(lv([0, 5, 15], [3, 6.5, 13], pe), lv([0, 4.5, -5], [0, 5, -5], pe), 52, lerp(0, -3, pe));
});
// O — nobody can explain it: scanned by robots
S(40.1, 42.9, 'museum', 'museum', (t, lt, p) => {
  bring(M); book.visible = false;
  scanner.visible = true; scanner.position.set(0, .2 + ((t * 1.2) % 1) * 1.5, 0);
  sam.set(0, 0, 0, 0); sam.draw({ face: 'worried', look: [Math.sin(t * 2), -.5], armL: [25, 10], armR: [-25, -10], blink: E.blinkAt(t) });
  mBots.forEach((b, i) => { b.visible = true; b.position.set(i ? 1.7 : -1.7, 0, .8); b.rotation.y = i ? -1.2 : 1.2; b.userData.arms[1].rotation.x = -1.5 + Math.sin(t * 6) * .2; b.userData.head.rotation.y = Math.sin(t * 3) * .4; });
  person(4, -2.0, 0, -3, { face: 'worried', armR: [-30, -140], look: [1, 0] }, 1);
  person(2, 2.0, 0, -3, { face: 'worried', armR: [-30, -140], look: [-1, 0] }, -1);
  E.cam(v3(Math.sin(lt * .3) * 1.2, 2.4, 7.5 - lt * .5), v3(0, 1.5, 0), 44, 0);
});
// P — why hasn't he aged?
S(42.9, 45.4, 'museum', 'museum', (t, lt, p) => {
  bring(M); book.visible = false; scanner.visible = false; mBots.forEach(b => b.visible = false);
  sam.set(0, 0, 0, 0);
  sam.draw({ face: t > 43.7 ? 'shock' : 'worried', look: [.3, .8], armL: [100, -70], armR: [-100, 70], blink: false, headTilt: 6, mouthOpen: .3 });
  E.cam(v3(0, 2.15, lerp(3.9, 2.9, sss(0, 1, p))), v3(0, 2.05, 0), 38, 0);
});

const video = {
  duration: 45.4, sets, shots, words: words.words.filter(w => w.seg !== 0), subY: 1360,
  overlay(t, shot) {
    if (t < 2.4) {
      const out = 1 - ss(2.1, 2.4, t);
      E.bigText('100 AÑOS', W / 2, 360, 170, { scale: backOut(0.1, 0.45, t), alpha: out, color: '#2ff3ff', glow: '#2ff3ff' });
      E.bigText('EN EL FUTURO', W / 2, 540, 110, { scale: backOut(0.8, 1.15, t), alpha: out, color: '#fff' });
    }
    if (t > 4.65 && t < 5.4) { // time-lapse flicker
      const f = Math.floor(t * 24) % 2; ctx.fillStyle = f ? 'rgba(10,10,40,.55)' : 'rgba(255,250,230,.25)'; ctx.fillRect(0, 0, W, H);
      E.bigText(String(2026 + Math.floor(ss(4.65, 5.4, t) * 100)), W / 2, 520, 120, { color: '#fff', alpha: .8 });
    }
    if (t > 4.65 && t < 4.8) E.flash(1 - (t - 4.65) / .15);
    if (t > 8.05 && t < 8.3) E.flash(.6 - (t - 8.05) * 2.4, '47,243,255');
    if (shot.a === 18.95) { const a = backOut(19.3, 19.55, t); E.bigText('¿MAMÁ?', W / 2 + 120, 620, 110, { scale: a, rot: .08, color: '#fff' }); if (t > 19.9) E.bigText('¿PAPÁ?', W / 2 - 170, 780, 96, { scale: backOut(19.9, 20.15, t), rot: -.1 }); }
    if (shot.a === 20.6) { ctx.fillStyle = 'rgba(20,30,70,.18)'; ctx.fillRect(0, 0, W, H); }
    if (shot.a === 29.55 && t > 31.47) E.flash(.4 - (t - 31.47), '255,230,160');
    if (shot.a === 33.05) { for (let i = 0; i < 3; i++) { const ft = 36.2 + i * 1.1; if (t > ft && t < ft + .12) E.flash(.7 - (t - ft) * 5); } }
    if (shot.a === 40.1) { ctx.fillStyle = 'rgba(47,243,255,.07)'; ctx.fillRect(0, 0, W, H); }
    if (t > 43.74) E.bigText('¿POR QUÉ NO HA ENVEJECIDO?', W / 2, 470, 66, { color: '#ffe14a', scale: backOut(43.74, 44.05, t) });
    E.vignette(.35);
    if (t > 45.0) E.flash((t - 45.0) / .4, '0,0,0');
  },
};
E.run(video);
