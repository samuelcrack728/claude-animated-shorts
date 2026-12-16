// SI LA GRAVEDAD SE APAGARA CINCO SEGUNDOS (versión 2) — guion del usuario (2026-12-15), cartoon 3D, cuerpo v2 con ropa
// variada (castLooks), cámara y grado RicksClips medidos (encuadre keep), narrador Jorge, 60 fps, ciudad de playa.
// Segundo 1: todo flota (tú, tu perro, tu café) pero no sales disparado porque giras con la Tierra; 2: el aire se escapa
// al espacio y te truenan los oídos; 3: piscinas y mares se despegan en gotas del tamaño de casas; 4: el centro de la
// Tierra, aplastado por su peso, se expande; 5: la gravedad vuelve, todo cae, terremotos y tsunamis.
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
const { T, CUT, SEG, END, WD } = await K.timing('gravedad5b');

// ---------- BEACH STREET (playa) ----------
const CT = TK.city({ kind: 'playa', seed: 11 }); const ST = CT.G;
const SW = -5.8, SY = .25; // back sidewalk (sand and sea behind it)
const cars = [['#e8453c', -4, 2, .05], ['#3a7fd8', 5, -2, -.05], ['#ffc23a', 12, 2.2, 0]].map(([c, x, z, r]) => { const m = X.makeCar(c); m.position.set(x, 0, z); m.rotation.y = Math.PI / 2 + r; m.scale.setScalar(.9); ST.add(m); return m; });
const dog = Q.dog('#c8873a'); dog.scale.setScalar(.7); ST.add(dog);
const cup = new THREE.Group(); { const c = L.pmesh(new THREE.CylinderGeometry(.06, .045, .14, 16), L.paint('#ffffff', 'grain', { rough: .3 })); cup.add(c); const sl = L.pmesh(new THREE.CylinderGeometry(.062, .058, .05, 16), L.paint('#c8873a', 'grain')); sl.position.y = -.01; cup.add(sl); const lid = L.pmesh(new THREE.CylinderGeometry(.066, .066, .02, 16), L.paint('#5a3a22', 'grain')); lid.position.y = .08; cup.add(lid); } ST.add(cup);
const debris = []; E.srand(5); for (let i = 0; i < 16; i++) { const d = L.pmesh(new THREE.BoxGeometry(E.rr(.15, .35), E.rr(.1, .3), E.rr(.15, .35)), L.paint(['#e8453c', '#ffc23a', '#3fb39b', '#ffffff', '#7a3ad8', '#ff8a3a'][i % 6], 'grain')); d.position.set(E.rr(-5, 5), .2, E.rr(-7, 3)); d.userData.p0 = d.position.clone(); d.userData.r = E.rr(.5, 2); ST.add(d); debris.push(d); }
const ball = L.pmesh(new THREE.SphereGeometry(.22, 24, 16), L.paint('#ff5a5a', 'grain', { rough: .4 })); ball.position.set(-1.6, .47, SW - .6); ST.add(ball);
// beach hut on the sand, to compare with the house-sized drops
const hut = new THREE.Group(); { const b = L.rbox(4, 3.2, 3.6, .15, '#8fd8e8', 'plaster', { scale: .5 }); b.position.y = 1.6; hut.add(b); const rf = L.pmesh(new THREE.ConeGeometry(3.4, 1.8, 4), L.paint('#e8453c', 'grain')); rf.rotation.y = Math.PI / 4; rf.position.y = 4.1; hut.add(rf);
  const dr = L.pbox(.9, 1.8, .05, '#7a4c2e', 'wood'); dr.position.set(0, .9, 1.82); hut.add(dr); } hut.position.set(7, 0, -26); ST.add(hut);
const waterM = new THREE.MeshStandardMaterial({ color: '#2aa8e0', roughness: .12, metalness: .05, transparent: true, opacity: .88 });
const seaDrops = []; E.srand(21); for (let i = 0; i < 22; i++) { const r = i === 0 ? 2.6 : E.rr(.8, 4.5); const d = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), waterM); d.position.set(i === 0 ? 1.5 : E.rr(-40, 40), -r, i === 0 ? -27 : E.rr(-75, -38)); d.userData = { r, v: E.rr(.5, 1.1), ph: E.rr(0, 7) }; d.visible = false; ST.add(d); seaDrops.push(d); }
// tsunami: a long curling wall that rises out of the sea and rolls towards the beach
const wave = new THREE.Group(); { const prof = new THREE.Shape(); prof.moveTo(0, 0); prof.bezierCurveTo(4, 0, 7, 3, 6.5, 8); prof.bezierCurveTo(6.2, 10.5, 3.5, 11.5, 2, 9.6); prof.bezierCurveTo(3.6, 9.4, 4.2, 6, 1, 3); prof.lineTo(-14, 0); prof.closePath();
  const g = new THREE.ExtrudeGeometry(prof, { depth: 240, bevelEnabled: false, curveSegments: 18 }); g.translate(0, 0, -120); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#1f8ad0', roughness: .2, metalness: .05, side: THREE.DoubleSide })); m.rotation.y = -Math.PI / 2; wave.add(m);
  const foamM = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }); const lip = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, 240, 12), foamM); lip.rotation.x = Math.PI / 2; lip.position.set(3.2, 10, 0); m.add(lip); }
wave.visible = false; ST.add(wave);
// cracks in the road (earthquake): dark wedges that open along the street
const cracks = new THREE.Group(); { const cm = new THREE.MeshBasicMaterial({ color: '#141016' }); E.srand(33); let x = -14, z = -.5; for (let i = 0; i < 16; i++) { const nx = x + E.rr(1.2, 2.2), nz = clamp(z + E.rr(-1.2, 1.2), -3, 3); const len = Math.hypot(nx - x, nz - z); const s = new THREE.Mesh(new THREE.PlaneGeometry(len, .35), cm); s.rotation.x = -Math.PI / 2; s.rotation.z = -Math.atan2(nz - z, nx - x); s.position.set((x + nx) / 2, .04, (z + nz) / 2); cracks.add(s); x = nx; z = nz; } } ST.add(cracks);

// ---------- BACKYARD POOL ----------
const PO = new THREE.Group();
{ const gr = L.pmesh(new THREE.PlaneGeometry(60, 60), L.paint('#6ac85a', 'grass', { scale: .5 }), false); gr.rotation.x = -Math.PI / 2; PO.add(gr);
  const deck = L.pbox(8, .1, 5.5, '#f0e6d0', 'tiles', { scale: .8 }); deck.position.y = .05; PO.add(deck);
  const tile = L.paint('#5ac8e8', 'tiles', { scale: 1.2 }); for (const [w, d, x, z] of [[6.2, .3, 0, -2], [6.2, .3, 0, 2], [.3, 4.3, -3, 0], [.3, 4.3, 3, 0]]) { const b = L.pmesh(new THREE.BoxGeometry(w, .25, d), tile); b.position.set(x, .2, z); PO.add(b); }
  const fl = L.pmesh(new THREE.PlaneGeometry(5.8, 3.8), tile, false); fl.rotation.x = -Math.PI / 2; fl.position.y = .12; PO.add(fl);
  const hs = TK.house(9, 6, '#ffd0a0', '#e8453c', 0, { h: 3 }); hs.position.set(0, 0, -8); PO.add(hs);
  for (const x of [-9, 9]) { const p = TK.palm(1.2, x); p.position.set(x, 0, -4); PO.add(p); }
  const ch = L.rbox(.7, .25, 1.8, .08, '#ffffff', 'grain'); ch.position.set(4.2, .25, 1); ch.rotation.y = .2; PO.add(ch); }
const poolW = new THREE.Mesh(new THREE.BoxGeometry(5.8, .18, 3.8), waterM); poolW.position.set(0, .2, 0); PO.add(poolW);
const poolDrops = []; E.srand(12); for (let i = 0; i < 9; i++) { const r = E.rr(.45, 1.0); const d = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), waterM); d.position.set(E.rr(-2.2, 2.2), .2, E.rr(-1.3, 1.3)); d.userData = { r, x: d.position.x, z: d.position.z, v: E.rr(.5, 1.1), ph: E.rr(0, 7) }; d.visible = false; PO.add(d); poolDrops.push(d); }
const duck = new THREE.Group(); { const b = L.pmesh(new THREE.SphereGeometry(.22, 18, 12), L.paint('#ffd23a', 'grain')); b.scale.set(1.2, .8, 1); duck.add(b); const h = L.pmesh(new THREE.SphereGeometry(.13, 16, 12), L.paint('#ffd23a', 'grain')); h.position.set(.18, .2, 0); duck.add(h); const bk = L.pmesh(new THREE.ConeGeometry(.05, .12, 10), L.paint('#ff7a1a', 'grain')); bk.rotation.z = -Math.PI / 2; bk.position.set(.33, .19, 0); duck.add(bk); } PO.add(duck);

// ---------- SPACE: Earth, atmosphere, cutaway ----------
const SP = new THREE.Group(); const earth = SPK.makeEarth(6); SP.add(earth.G);
const CUTG = new THREE.Group(); SP.add(CUTG); // cutaway: a quarter wedge removed
{ const ph0 = Math.PI * .5, phL = Math.PI * 1.5; // the missing wedge faces +x/+z (towards the camera)
  const shell = (r, col, emi, side = THREE.DoubleSide) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 96, 64, ph0, phL), new THREE.MeshStandardMaterial({ color: col, emissive: emi ?? '#000000', emissiveIntensity: emi ? 1 : 0, roughness: .8, side })); CUTG.add(m); return m; };
  const crust = new THREE.Mesh(new THREE.SphereGeometry(6, 128, 96, ph0, phL), earth.mat.clone()); crust.material.side = THREE.FrontSide; CUTG.add(crust);
  shell(5.96, '#6a4a2a', null, THREE.BackSide);
  CUTG.userData.mantle = shell(4.9, '#e8622a', '#a8320a'); CUTG.userData.outer = shell(3.1, '#ffa02a', '#d06010');
  const inner = new THREE.Mesh(new THREE.SphereGeometry(1.7, 48, 32), new THREE.MeshBasicMaterial({ color: '#fff2a0', toneMapped: false })); CUTG.add(inner); CUTG.userData.inner = inner;
  const glow = new THREE.Mesh(new THREE.SphereGeometry(2.3, 32, 24), new THREE.MeshBasicMaterial({ color: '#ffb040', transparent: true, opacity: .35, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); CUTG.add(glow); }
const pin = new THREE.Group(); { const p = new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 12), new THREE.MeshBasicMaterial({ color: '#ff3a3a', toneMapped: false })); p.position.y = .35; pin.add(p); const s = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .35, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); s.position.y = .17; pin.add(s); }
{ const holder = new THREE.Group(); holder.rotation.z = -Math.PI / 2; pin.position.y = 6; holder.add(pin); earth.planet.add(holder); }

// ---------- cast (body v2, varied looks) ----------
const LK = castLooks('gravedad5b', [{ g: 'm', hat: 1, hatKind: 'bucket' }, 'f', { g: 'm', age: 'old' }, { g: 'f', age: 'kid', hat: 1 }]);
const P = LK.map((lk, i) => new Toon({ shirt: ['#ff7a1a', '#3fb39b', '#7a3ad8', '#ff5fa2'][i], pants: ['#2a3a6a', '#3a2a3a', '#2a2f3a', '#1f5f8a'][i], build: i === 3 ? 'kid' : 'adult', seed: 7 + i, ...lk }));
const yo = P[0], ana = P[1], don = P[2], nina = P[3];
const cast = [...P];
const only = (set, ...vis) => { cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); if (!vis.includes(c)) X.lie(c, false); }); };
const float = (t, a = 1) => ({ armL: [100 + Math.sin(t * 2) * 25 * a, 20], armR: [-100 - Math.sin(t * 2.3) * 25 * a, -20], legL: [25 + Math.sin(t * 1.7) * 15, -30], legR: [-10 - Math.sin(t * 1.9) * 15, -20] });
const flail = (t) => ({ armL: [150 + Math.sin(t * 17) * 25, 30], armR: [-150 - Math.sin(t * 15) * 25, -30] });
const coverEars = { armL: [165, -150], armR: [-165, 150] };
// loose street objects lift (metres); fall = 0..1 brings them down
const street = (t, lift, fall = 0) => {
  const u = lift * (1 - fall);
  cars.forEach((c, i) => { c.position.y = u * (.35 + i * .12); c.rotation.z = u * .1 * Math.sin(i + t * .5); c.rotation.x = u * .06 * Math.cos(i * 2 + t * .4); });
  debris.forEach((d, i) => { d.position.y = d.userData.p0.y + u * d.userData.r; d.rotation.set(t * .3 * u + i, t * .2 * u, 0); });
  ball.position.y = .47 + u * 1.1; dog.visible = true; cup.visible = true;
};
const dogAt = (t, x, y, z, ry, lift) => { dog.position.set(x, y + lift, z); dog.rotation.set(lift * .3 * Math.sin(t * .9), ry, lift * .5 * Math.sin(t * .7)); dog.userData.anim(t, { wag: 1.5, look: lift > .1 ? -.3 : 0 }); };
const cupAt = (t, x, y, z, lift) => { cup.position.set(x, y + lift, z); cup.rotation.set(lift * 1.2 * Math.sin(t), 0, lift * 1.5); };
const coffee = (t, t0) => { if (t < t0) return; const [x, y] = TK.toScreen(cup.position.x, cup.position.y + .08, cup.position.z); ctx.save(); for (let i = 0; i < 9; i++) { const a = i / 9 * 7 + t * .8, r = 26 + Math.min(1.2, t - t0) * 80; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y - 30 + Math.sin(a) * r * .6, 9 + (i % 3) * 4, 0, 7); ctx.fillStyle = '#6a3a1a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); } ctx.restore(); };
// radial streaks leaving a screen-space disc (air escaping)
const airOut = (cx, cy, r, t, a) => { if (a <= 0) return; ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 70; i++) { E.srand(i + 9); const ang = E.rr(0, 7), sp = E.rr(.5, 1.2), q = ((t * .55 * sp + E.rr(0, 1)) % 1); const r0 = r * (1.02 + q * .9), r1 = r0 + 40 + 80 * sp;
  ctx.globalAlpha = a * (1 - q) * .85; ctx.strokeStyle = i % 3 ? '#bfe6ff' : '#ffffff'; ctx.lineWidth = 6 + 6 * (1 - q); ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0); ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1); ctx.stroke(); } ctx.restore(); };
// fat arrows pointing in (pressure) or out (expansion) around a screen disc
const ring = (cx, cy, r, n, a, out, t, col) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < n; i++) { const ang = i / n * Math.PI * 2 + .3, bob = Math.sin(t * 6 + i) * 12;
  const r0 = out ? r + 20 + bob : r + 190 + bob, r1 = out ? r + 170 + bob : r + 40 + bob; SPK.arrow2d(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0, cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1, col, 1, false); } ctx.restore(); };
// glowing cracks on the planet disc (expansion)
const glowCracks = (cx, cy, r, k) => { if (k <= 0) return; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (let i = 0; i < 9; i++) { E.srand(40 + i); let a = E.rr(0, 7), rr = E.rr(.2, .5) * r; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    for (let j = 0; j < 6; j++) { a += E.rr(-.25, .25); rr += r * .1 * k; ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
    ctx.strokeStyle = 'rgba(255,120,30,.55)'; ctx.lineWidth = 26 * k; ctx.stroke(); ctx.strokeStyle = '#fff2a0'; ctx.lineWidth = 8 * k; ctx.stroke(); } ctx.restore(); };
const dust = (t, t0, n = 18, y0 = 1000, y1 = 1500) => { if (t < t0) return; const a = 1 - ss(t0 + .5, t0 + 1.6, t); ctx.save(); for (let i = 0; i < n; i++) { E.srand(i + 3); const x = E.rr(0, W), y = E.rr(y0, y1), r = (60 + (t - t0) * 160) * E.rr(.6, 1.3); ctx.globalAlpha = .55 * a; const gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(240,225,190,.9)'); gr.addColorStop(1, 'rgba(240,225,190,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } ctx.restore(); };

const ENV = {
  day: { ...CT.env, day: true },
  odd: { ...CT.env, skyTop: '#3a5ad8', skyBot: '#ffd0e8', fog: ['#f0d0e8', 80, 320], hemiSky: '#f0e0ff', tint: '#fff4fa', day: true },
  thin: { ...CT.env, skyTop: '#101848', skyBot: '#6a7ab8', fog: ['#7a88b8', 80, 320], hemiSky: '#c0c8ff', hemiI: 1.0, sunI: 2.2, tint: '#eef0ff', day: true },
  storm: { ...CT.env, skyTop: '#2a3a5a', skyBot: '#8a98a8', fog: ['#8a98a8', 50, 240], hemiSky: '#b0c0d8', hemiI: 1.0, sunI: 1.5, tint: '#f0f4ff', day: true },
  tsu: { ...CT.env, skyTop: '#2a3a5a', skyBot: '#9aa8b8', fog: ['#9aa8b8', 120, 420], hemiSky: '#b0c0d8', hemiI: 1.05, sunI: 1.8, tint: '#f0f4ff', day: true },
  pool: { skyTop: '#1f9be8', skyBot: '#c8f0ff', fog: ['#d0f0ff', 60, 200], hemiSky: '#d8f0ff', hemiGround: '#6a8a4a', hemiI: 1.2, sunI: 2.6, sunColor: '#fff4e0', sunDir: [-.5, 1, .7], exposure: 1.1, tint: '#fffaf0', day: true },
  space: { skyTop: '#02030a', skyBot: '#050714', stars: true, fog: null, hemiSky: '#8090d0', hemiGround: '#101020', hemiI: .7, sunI: 2.8, sunColor: '#fff0d8', sunDir: [-1, .4, .7], exposure: 1.05, tint: '#ffffff', sky: false },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; resetWorld(); update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => E.cam(p, l, fov, roll);
const resetWorld = () => { cast.forEach(c => X.lie(c, false)); seaDrops.forEach(d => d.visible = false); wave.visible = false; cracks.visible = false; CT.blds.forEach(b => { b.b.rotation.z = 0; }); earth.clouds.scale.setScalar(1); earth.clouds.material.opacity = 1; earth.G.visible = true; CUTG.visible = false; earth.G.scale.setScalar(1); earth.atmo.scale.setScalar(1); earth.glow(1, '#5ab4ff'); pin.visible = false; };

// ===================== SHOTS =====================
// 0a — "Si la gravedad se apagara cinco segundos," beach promenade: you, your dog, your coffee. Title + stopwatch
const tApa = T(0, 'apagara'), tCin = T(0, 'cinco');
S(0, CUT(1), 'ST', 'day', (t) => {
  only(ST, yo, ana); street(t, 0); dogAt(t, .9, SY, SW + .2, -.6, 0); cupAt(t, -.35, SY + 1.0, SW + .15, 0);
  yo.set(-.2, SY, SW, SY); yo.draw({ face: 'happy', facing: 1, armR: [-60, -80], t }); ana.set(-2.4, SY, SW - .8, SY); ana.draw({ face: 'smile', facing: 1, armL: [40, 10], t });
  cam(v3(.2, 1.5, SW + 4.6), v3(-.3, 1.2, SW), 46); lens = { focus: 4.6, blur: 6 };
  fx = (t) => { TK.title(t, ['¿Y SI LA GRAVEDAD', 'SE APAGA', '5 SEGUNDOS?'], CUT(1) + .1, ['#ffffff', '#ffd23f', '#ffffff'], 260, 84); if (t > tCin) SPK.stopwatch(W - 170, 620, 110, 5, ss(tCin, tCin + .3, t)); };
});
// 1 — "no saldrías volando…" an arrow straight up to the sky, crossed out
S(CUT(1), CUT(2), 'ST', 'odd', (t) => {
  only(ST, yo); street(t, .05); dogAt(t, .9, SY, SW + .2, -.6, .05); cupAt(t, -.35, SY + 1.0, SW + .15, .02);
  yo.set(-.2, SY + .08, SW, SY); yo.draw({ face: 'scared', facing: 1, look: [0, .8], ...float(t, .4), t });
  cam(v3(.4, 1.1, SW + 3.6), v3(-.2, 1.7, SW), 46); lens = { focus: 3.6, blur: 8 };
  fx = (t) => { const [x, y] = Q.headTop(yo, .1); const a = ss(SEG(1) - .1, SEG(1) + .2, t); SPK.arrow2d(x, y - 20, x, 120, '#ffd23f', a); HK.noSign(x, y - 330, 150, backOut(T(1, 'volando') - .1, T(1, 'volando') + .15, t)); };
});
// 2 — "pasaría algo MUCHO peor." push into terror, red stamp
const tMuc = T(2, 'mucho');
S(CUT(2), CUT(3), 'ST', 'odd', (t) => {
  only(ST, yo); street(t, .08); dogAt(t, .9, SY, SW + .2, -.6, .08); cupAt(t, -.35, SY + 1.0, SW + .15, .04);
  yo.set(-.2, SY + .12, SW, SY); yo.draw({ face: t > tMuc ? 'terror' : 'scared', facing: 1, look: [.3, -.2], ...float(t, .6), sticker: t > tMuc ? 'sweat' : null, stickerK: 1.3, t });
  cam(v3(-.1, 1.85, SW + 2.6), v3(-.2, 1.75, SW), 42); lens = { focus: 2.6, blur: 12 };
  fx = (t) => { TK.stamp('MUCHO PEOR', W / 2, 360, 100, tMuc - .05, t, -.07, '#e8263a'); if (t > tMuc) E.flash(.25 * (1 - ss(tMuc, tMuc + .3, t)), '255,40,40'); };
});
// 3 — "Segundo uno: todo flota." wide: the promenade comes loose, cars and debris drift up
const tFlo = T(3, 'flota');
S(CUT(3), CUT(4), 'ST', 'odd', (t) => {
  only(ST, yo, ana, don); const L1 = .2 + .8 * ss(tFlo - .3, CUT(4), t); street(t, L1); dogAt(t, .9, SY, SW + .2, -.6, L1 * .5); cupAt(t, -.35, SY + 1.0, SW + .15, L1 * .5);
  yo.set(-.2, SY + .15 + L1 * .3, SW, SY); yo.draw({ face: 'shock', facing: 1, ...float(t), t }); ana.set(-2.6, SY + .1 + L1 * .25, SW - .8, SY); ana.draw({ face: 'scared', facing: 1, ...float(t + 1), t });
  don.set(3, SY + .1 + L1 * .35, SW + 1.2, SY); don.draw({ face: 'shock', facing: -1, ...float(t + 2), t });
  cam(v3(.6, 2.4, 2.2), v3(-.2, 1.4, SW), 54); lens = { focus: 8, blur: 3 };
  fx = (t) => { HK.secCard(1, SEG(3), t); F.pill('TODO FLOTA', W / 2, 520, 80, '#3a7fd8', tFlo - .05, t); };
});
// 4 — "Tú, tu perro, tu café." three quick framings
const tTu = SEG(4), tPer = T(4, 'perro'), tCaf = T(4, 'café');
S(CUT(4), tPer - .12, 'ST', 'odd', (t) => {
  only(ST, yo); street(t, 1); dogAt(t, .9, SY, SW + .2, -.6, .6); cupAt(t, -.35, SY + 1.0, SW + .15, .6);
  yo.set(-.2, SY + .55, SW, SY); yo.draw({ face: 'shock', facing: 1, look: [0, -.4], ...float(t), t });
  cam(v3(-.2, 1.9, SW + 3.4), v3(-.2, 1.6, SW), 44); lens = { focus: 3.4, blur: 10 };
  fx = (t) => F.pill('TÚ', W / 2, 520, 110, '#ff7a1a', tTu - .05, t);
});
S(tPer - .12, tCaf - .12, 'ST', 'odd', (t) => {
  only(ST); street(t, 1); dogAt(t, .9, SY, SW + .2, -.6 + (t - tPer) * .4, .7 + (t - tPer) * .1); cupAt(t, -.35, SY + 1.0, SW + .15, .6);
  cam(v3(2.4, 1.5, SW + 4.2), v3(.9, 1.15, SW + .2), 44); lens = { focus: 4.2, blur: 8 };
  fx = (t) => { F.pill('TU PERRO', W / 2, 520, 110, '#c8873a', tPer - .05, t); TK.sticker('?', W / 2 + 180, 760, 120, '#ffd23f', tPer + .15, t, .1); };
});
S(tCaf - .12, CUT(5), 'ST', 'odd', (t) => {
  only(ST); street(t, 1); dogAt(t, .9, SY, SW + .2, -.2, .8); cupAt(t, -.35, SY + 1.0, SW + .15, .6 + (t - tCaf) * .15);
  cam(v3(-.1, 1.95, SW + 1.4), v3(-.35, 1.85, SW + .15), 38); lens = { focus: 1.3, blur: 14 };
  fx = (t) => { F.pill('TU CAFÉ', W / 2, 520, 110, '#5a3a22', tCaf - .05, t); coffee(t, tCaf); };
});
// 5 — "Pero tranquilo: no sales disparado," you hover calmly a few cm above the sidewalk
const tTra = T(5, 'tranquilo'), tDis = T(5, 'disparado');
S(CUT(5), CUT(6), 'ST', 'odd', (t) => {
  only(ST, yo); street(t, 1.05); dogAt(t, 1.4, SY, SW + .3, -.2, .8); cupAt(t, -.35, SY + 1.0, SW + .15, .75);
  yo.set(-.2, SY + .3, SW, SY); yo.draw({ face: t > tTra ? 'cool' : 'shock', facing: 1, armL: [40, 20], armR: [-150, -40], legL: [20, -10], legR: [-10, -10], t });
  cam(v3(.6, 1.3, SW + 3.8), v3(-.1, 1.2, SW), 46); lens = { focus: 3.8, blur: 8 };
  fx = (t) => { F.pill('TRANQUILO', W / 2, 360, 84, '#1fa86a', tTra - .05, t); if (t > tDis - .1) { const [x, y] = Q.headTop(yo, .2); SPK.arrow2d(x + 160, y + 40, x + 160, 220, '#ffffff', ss(tDis - .1, tDis + .1, t)); HK.noSign(x + 160, 330, 110, backOut(tDis, tDis + .2, t)); F.pill('NO SALES DISPARADO', W / 2, 520, 62, '#e8263a', tDis, t); } };
});
// 6 — "porque giras junto con la Tierra." Earth spinning, a red pin rides along with the surface
const tGir = T(6, 'giras'), tTie = T(6, 'tierra');
S(CUT(6), CUT(7), 'SP', 'space', (t) => {
  only(SP); pin.visible = true; earth.G.rotation.z = .41; earth.planet.rotation.y = -Math.PI / 2 + (t - (CUT(6) + CUT(7)) / 2) * .55; earth.clouds.rotation.y = t * .58;
  cam(v3(-2, 3, 30), v3(0, 0, 0), 44); lens = { focus: 30, blur: 0 };
  fx = (t) => { const p = new THREE.Vector3(); pin.getWorldPosition(p); const [x, y] = TK.toScreen(p.x, p.y, p.z); if (p.z > 0) { TK.text(ctx, 'TÚ', x, y - 90, 64, '#ffffff', { stroke: 14 }); }
    ctx.save(); ctx.globalAlpha = ss(tGir - .2, tGir + .2, t); ctx.lineWidth = 14; ctx.strokeStyle = '#ffd23f'; ctx.setLineDash([34, 20]); ctx.lineDashOffset = -t * 160; ctx.beginPath(); ctx.ellipse(W / 2, 960, 520, 120, -.41, Math.PI * .05, Math.PI * .95); ctx.stroke(); ctx.restore();
    F.pill('GIRAS CON LA TIERRA', W / 2, 1560, 64, '#3a7fd8', tTie - .1, t); };
});
// 7a — "Segundo dos: el aire," everyone hovering; a visible blanket of air pressed onto the ground
const tAir = T(7, 'aire'), tApl = T(7, 'aplastado');
S(CUT(7), tApl - .15, 'ST', 'odd', (t) => {
  only(ST, yo, ana); street(t, 1.1); dogAt(t, 1.4, SY, SW + .3, .2, .9); cupAt(t, -.35, SY + 1.0, SW + .15, .9);
  yo.set(-.2, SY + .4, SW, SY); yo.draw({ face: 'scared', facing: 1, look: [0, -.6], ...float(t), t }); ana.set(-2.6, SY + .45, SW - .8, SY); ana.draw({ face: 'scared', facing: 1, ...float(t + 1), t });
  cam(v3(.2, 2.2, SW + 6.5), v3(-.8, 1.0, SW - .5), 50); lens = { focus: 6.5, blur: 5 };
  fx = (t) => { HK.secCard(2, SEG(7), t); const a = ss(tAir - .2, tAir + .2, t); ctx.save(); ctx.globalAlpha = .5 * a; const g = ctx.createLinearGradient(0, 1050, 0, 1650); g.addColorStop(0, 'rgba(170,220,255,0)'); g.addColorStop(1, 'rgba(170,220,255,.95)'); ctx.fillStyle = g; ctx.fillRect(0, 1050, W, 600); ctx.restore();
    F.pill('AIRE', W / 2, 1650, 72, '#3ab0ff', tAir, t); };
});
// 7b — "que estaba aplastado contra el suelo," the air layer squashed flat by big arrows
S(tApl - .15, CUT(8), 'ST', 'odd', (t) => {
  only(ST); street(t, 1.15); cupAt(t, -.35, SY + 1.0, SW + .15, .9); dogAt(t, 1.4, SY, SW + .3, .4, 1.0);
  cam(v3(0, 1.0, 7), v3(0, .5, -6), 48); lens = { focus: 9, blur: 3 };
  fx = (t) => { const k = ss(tApl - .1, tApl + .4, t); ctx.save(); ctx.fillStyle = 'rgba(160,215,255,.55)'; ctx.fillRect(0, 1300 + 140 * k, W, H); ctx.restore(); for (let i = 0; i < 4; i++) SPK.arrow2d(170 + i * 250, 820 + 60 * k, 170 + i * 250, 1180 + 120 * k, '#ffffff', ss(tApl - .2, tApl, t), false);
    F.pill('APLASTADO', W / 2, 560, 84, '#1a1a22', tApl, t); };
});
// 8 — "empieza a escaparse hacia el espacio." from space: the blue glow puffs out and thins away
const tEsc = T(8, 'escaparse');
S(CUT(8), CUT(9), 'SP', 'space', (t) => {
  only(SP); earth.G.rotation.z = .41; earth.planet.rotation.y = t * .2; earth.clouds.rotation.y = t * .22; const k = ss(tEsc - .2, CUT(9), t);
  earth.atmo.scale.setScalar(1 + k * .5); earth.glow(1.6 - 1.2 * k, '#7ac8ff'); earth.clouds.scale.setScalar(1 + k * .25); earth.clouds.material.opacity = 1 - .6 * k;
  cam(v3(1, 2, 26), v3(0, -.5, 0), 44); lens = { focus: 26, blur: 0 };
  fx = (t) => { const [cx, cy] = TK.toScreen(0, 0, 0), [ex] = TK.toScreen(6, 0, 0); airOut(cx, cy, ex - cx, t, ss(tEsc - .3, tEsc + .2, t)); TK.stamp('SE ESCAPA', W / 2, 360, 120, tEsc, t, -.06, '#3ab0ff'); };
});
// 9 — "Tus oídos truenan." close-up, hands over the ears, the eardrums pop
const tTru = T(9, 'truenan');
S(CUT(9), CUT(10), 'ST', 'thin', (t) => {

  only(ST, yo); street(t, 1.2); const ears = t > tTru - .25; yo.set(-.2, SY + .5, SW, SY); yo.draw(Object.assign(float(t), ears ? coverEars : {}, { face: ears ? 'pain' : 'scared', facing: 1, look: [0, -.4], headTilt: ears ? Math.sin(t * 30) * 4 : 0, sticker: ears ? 'shiver' : null, stickerK: 1.3, t }));
  cam(v3(.1, 2.15, SW + 2.4), v3(-.2, 2.05, SW), 42, ears ? shake(t, tTru, .4, 1.2) : 0); lens = { focus: 2.4, blur: 14 };
  fx = (t) => { if (ears) { const [x, y] = Q.headTop(yo, -.35); for (const sx of [-1, 1]) Q.soundRings(x + sx * 150, y, t, .95, { r: 150, col: '#ff3a3a' }); TK.sticker('¡CRAC!', W / 2 - 200, 520, 120, '#ffd23f', tTru, t, -.12); TK.sticker('¡POP!', W / 2 + 220, 600, 110, '#ff5a5a', tTru + .18, t, .12); } };
});
// 10a — "Segundo tres: ríos, piscinas…" backyard pool: the water peels off the bottom in blobs
const tRio = T(10, 'ríos'), tPis = T(10, 'piscinas'), tMar = T(10, 'mares');
S(CUT(10), tMar - .12, 'PO', 'pool', (t) => {
  only(PO, nina); const k = ss(tPis - .3, tMar + .6, t); poolW.visible = k < .35; poolW.position.y = .2 + k * .8; poolW.scale.y = 1 + k * 3;
  poolDrops.forEach((d, i) => { d.visible = k > .2; const u = Math.max(0, k - .2); d.position.set(d.userData.x + Math.sin(t + d.userData.ph) * .2, .4 + u * (1.4 + d.userData.v * 1.8), d.userData.z); d.scale.set(1 + .08 * Math.sin(t * 5 + i), 1 - .08 * Math.sin(t * 5 + i), 1); });
  duck.position.set(.8, .32 + k * 2.2, .4); duck.rotation.z = k * 1.2;
  nina.set(-3.6, .1 + k * .5, 1.8, .1); nina.draw({ face: k > .2 ? 'shock' : 'happy', facing: 1, look: [.6, .4], ...float(t), t });
  cam(v3(-2.2, 4.2, 6.4), v3(.2, .8, 0), 50); lens = { focus: 7, blur: 4 };
  fx = (t) => { HK.secCard(3, SEG(10), t); F.pill('RÍOS', 230, 560, 66, '#1f7fd8', tRio, t); F.pill('PISCINAS', W / 2 + 160, 560, 66, '#2ab0d8', tPis, t); };
});
// 10b — "…y mares se despegan del suelo" the sea itself lifts off in giant drops
const tDes = T(10, 'despegan');
S(tMar - .12, CUT(11), 'ST', 'storm', (t) => {
  only(ST); street(t, 1.3); CT.sea.userData.wave(t, 1.2); const k = ss(tMar - .1, CUT(11) + .8, t);
  seaDrops.forEach((d, i) => { if (i === 0) return; d.visible = true; d.position.y = -d.userData.r + k * (d.userData.r + 2 + d.userData.v * 10) + Math.sin(t + d.userData.ph) * .3; });
  cam(v3(-7, 2.2, -12), v3(-6, 6, -55), 54); lens = { focus: 40, blur: 0 };
  fx = (t) => { F.pill('MARES', W / 2, 360, 84, '#1f5fb8', tMar - .05, t); TK.stamp('SE DESPEGAN', W / 2, 520, 100, tDes, t, -.06, '#1f8ad0'); };
});
// 11 — "en gotas del tamaño de casas." a drop the size of the beach hut floats next to it
const tCas = T(11, 'casas');
S(CUT(11), CUT(12), 'ST', 'storm', (t) => {
  only(ST, don); street(t, 1.3); CT.sea.userData.wave(t, 1.2);
  seaDrops.forEach((d, i) => { d.visible = true; d.position.y = i === 0 ? 3.0 + Math.sin(t * 1.3) * .25 : d.userData.r + 2 + d.userData.v * 10 + Math.sin(t + d.userData.ph) * .3; d.scale.set(1 + .05 * Math.sin(t * 3 + i), 1 - .05 * Math.sin(t * 3 + i), 1); });
  don.set(4, .6, -18, 0); don.draw({ face: 'shock', facing: -1, look: [-.8, .5], ...float(t), t });
  cam(v3(4.5, 2.4, -10), v3(4.2, 3, -27), 50); lens = { focus: 16, blur: 2 };
  fx = (t) => { const a = ss(tCas - .2, tCas + .1, t); if (a > 0) { const [x0, y0] = TK.toScreen(1.5, 5.8, -27), [x1, y1] = TK.toScreen(1.5, .2, -27), [x2] = TK.toScreen(5, 0, -26); ctx.save(); ctx.globalAlpha = a; ctx.setLineDash([24, 16]); ctx.lineWidth = 9; ctx.strokeStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(x1 - 40, y0); ctx.lineTo(x2 + 200, y0); ctx.moveTo(x1 - 40, y1); ctx.lineTo(x2 + 200, y1); ctx.stroke(); ctx.restore(); }
    E.bigText('= UNA CASA', W / 2, 400, 110, { color: '#ffd23f', stroke: INK, scale: backOut(tCas - .1, tCas + .15, t), rot: -.04 }); };
});
// 12 — "Segundo cuatro: lo más aterrador." dark beat, you floating high, terrified
const tAte = T(12, 'aterrador');
S(CUT(12), CUT(13), 'ST', 'thin', (t) => {
  only(ST, yo); street(t, 1.4); seaDrops.forEach((d, i) => { d.visible = i > 0; d.position.y = d.userData.r + 3 + d.userData.v * 11; });
  yo.set(-.2, SY + .8, SW, SY); yo.draw({ face: t > tAte ? 'terror' : 'scared', facing: 1, look: [0, -.8], ...float(t), sticker: t > tAte ? 'exclaim' : null, stickerK: 1.3, t });
  cam(v3(.3, 1.7, SW + 3.6), v3(-.2, 2.3, SW), 46, -4); lens = { focus: 3.4, blur: 9 };
  fx = (t) => { HK.secCard(4, SEG(12), t); TK.stamp('LO MÁS ATERRADOR', W / 2, 540, 92, tAte - .05, t, -.06, '#e8263a'); ctx.save(); ctx.fillStyle = `rgba(10,0,20,${.3 * ss(tAte, CUT(13), t)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); };
});
// 13 — "El centro de la Tierra está aplastado por su propio peso." cutaway Earth, arrows crushing inward
const tCen = T(13, 'centro'), tPes = T(13, 'peso');
S(CUT(13), CUT(14), 'SP', 'space', (t) => {
  only(SP); earth.G.visible = false; CUTG.visible = true; CUTG.rotation.set(.25, -.5 + t * .05, 0); CUTG.scale.setScalar(1);
  const p = .5 + .5 * Math.sin(t * 9); CUTG.userData.inner.scale.setScalar(.95 + .05 * p);
  cam(v3(0, 3, 22), v3(0, 0, 0), 44); lens = { focus: 22, blur: 0 };
  fx = (t) => { const [cx, cy] = TK.toScreen(0, 0, 0), [ex] = TK.toScreen(6, 0, 0); ring(cx, cy, ex - cx, 8, ss(T(13, 'aplastado') - .2, T(13, 'aplastado') + .1, t), false, t, '#ff5a3a');
    F.pill('NÚCLEO', W / 2, 1540, 66, '#e87a1a', tCen, t); TK.stamp('SU PROPIO PESO', W / 2, 360, 100, tPes - .1, t, -.05, '#e8263a'); };
});
// 14 — "Sin gravedad…" the arrows vanish, an uneasy hush; the core glows brighter
S(CUT(14), CUT(15), 'SP', 'space', (t) => {
  only(SP); earth.G.visible = false; CUTG.visible = true; CUTG.rotation.set(.25, -.5 + t * .05, 0); const k = ss(SEG(14), CUT(15), t); CUTG.userData.inner.scale.setScalar(1 + .15 * k);
  cam(v3(.5, 2.4, 18.5), v3(0, 0, 0), 44); lens = { focus: 18, blur: 0 };
  fx = (t) => { const [cx, cy] = TK.toScreen(0, 0, 0), [ex] = TK.toScreen(6, 0, 0); ring(cx, cy, ex - cx, 8, 1 - ss(SEG(14), SEG(14) + .4, t), false, t, '#ff5a3a'); F.pill('SIN GRAVEDAD…', W / 2, 360, 76, '#141a3a', SEG(14), t); };
});
// 15 — "el planeta empieza a EXPANDIRSE." the whole Earth swells, glowing cracks, arrows out
const tExp = T(15, 'expandirse');
S(CUT(15), CUT(16), 'SP', 'space', (t) => {
  only(SP); earth.G.rotation.z = .41; earth.planet.rotation.y = t * .2; earth.clouds.rotation.y = t * .22; const k = easeOut(tExp - .3, CUT(16) + .2, t); earth.G.scale.setScalar(1 + .2 * k); earth.glow(.5);
  cam(v3(0, 1.5, 28), v3(0, 0, 0), 44, shake(t, tExp, 1.2, .25)); lens = { focus: 28, blur: 0 };
  fx = (t) => { const [cx, cy] = TK.toScreen(0, 0, 0), [ex] = TK.toScreen(6 * (1 + .2 * k), 0, 0); glowCracks(cx, cy, ex - cx, ss(tExp - .3, tExp + .4, t)); ring(cx, cy, ex - cx, 10, ss(tExp - .2, tExp + .1, t), true, t, '#ffd23f');
    E.bigText('¡SE EXPANDE!', W / 2, 340, 128, { color: '#ff7a1a', stroke: INK, scale: backOut(tExp - .05, tExp + .2, t), rot: -.04 }); };
});
// 16 — "Segundo cinco: la gravedad vuelve." everything hangs high in the air; red flash
const tVue = T(16, 'vuelve');
S(CUT(16), CUT(17), 'ST', 'thin', (t) => {
  only(ST, yo, ana, don); street(t, 1.5); seaDrops.forEach((d, i) => { d.visible = i > 0; d.position.y = d.userData.r + 3 + d.userData.v * 11; }); dogAt(t, 1.6, SY, SW + .4, .3, 1.2); cupAt(t, -1, SY + 1.0, SW + .4, 1.4);
  yo.set(-.2, SY + .9, SW, SY); yo.draw({ face: t > tVue ? 'terror' : 'frozen', facing: 1, look: [0, -.8], ...float(t), sticker: t > tVue ? 'exclaim' : null, stickerK: 1.4, t });
  ana.set(-2.6, SY + 1.1, SW - .8, SY); ana.draw({ face: 'terror', facing: 1, ...float(t + 1), t }); don.set(2.8, SY + 1.2, SW + 1.4, SY); don.draw({ face: 'terror', facing: -1, ...float(t + 2), t });
  cam(v3(.2, 2.2, 6.5), v3(0, 1.6, SW), 52); lens = { focus: 6.5, blur: 4 };
  fx = (t) => { HK.secCard(5, SEG(16), t); if (t > tVue) { E.flash(.35 * (1 - ss(tVue, tVue + .3, t)), '255,40,40'); E.bigText('¡VUELVE!', W / 2, 560, 140, { color: '#e8263a', stroke: INK, scale: backOut(tVue, tVue + .2, t), rot: -.05 }); } };
});
// 17 — "Todo cae al mismo tiempo." CRASH: cars, people, water slam down; dust
const tCae = T(17, 'cae');
S(CUT(17), CUT(18), 'ST', 'storm', (t) => {
  only(ST, yo, ana, don); const f = easeIn(tCae - .2, tCae + .05, t); street(t, 1.5, f); const down = t > tCae + .05;
  seaDrops.forEach((d, i) => { d.visible = i > 0 && !down; d.position.y = (d.userData.r + 3 + d.userData.v * 11) * (1 - f); }); dogAt(t, 1.6, SY, SW + .4, .3, 1.2 * (1 - f)); cupAt(t, -1, SY + 1.0, SW + .4, 1.4 * (1 - f) - (down ? .9 : 0));
  for (const [c, x, z, h] of [[yo, -.2, SW, .9], [ana, -2.6, SW - .8, 1.1], [don, 2.8, SW + 1.4, 1.2]]) { X.lie(c, down, Math.PI / 2); c.set(x, SY + h * (1 - f) + (down ? .32 : 0), z, SY); c.draw(Object.assign(down ? { armL: [150, 0], armR: [-150, 0] } : float(t), { rot: down ? -90 : 0, face: down ? 'dizzy' : 'terror', facing: 1, sticker: down ? 'dizzystars' : null, stickerK: 1, t })); }
  cam(v3(.4, 2.6, 7), v3(0, 1.0, SW), 54, shake(t, tCae, 1.5, .8) * 2); lens = { focus: 7, blur: 3 };
  fx = (t) => { if (down) { E.flash(.8 * (1 - ss(tCae, tCae + .25, t))); dust(t, tCae + .05); TK.sticker('¡PUM!', W / 2, 520, 200, '#ffd23f', tCae + .05, t, -.1); } F.pill('AL MISMO TIEMPO', W / 2, 360, 72, '#e8263a', T(17, 'mismo') - .1, t); };
});
// 18 — "Terremotos en todo el mundo" the street cracks open and the buildings sway
const tTer = T(18, 'terremotos'), tMun = T(18, 'mundo');
S(CUT(18), CUT(19), 'ST', 'storm', (t) => {
  only(ST, ana, nina); street(t, 0); cracks.visible = true; cracks.scale.set(1, 1, ss(tTer - .2, tTer + .6, t) * 1.4 + .01);
  CT.blds.forEach((b, i) => { b.b.rotation.z = Math.sin(t * 13 + i) * .025; });
  ana.set(-1.6, SY, 5.8, SY); ana.draw({ face: 'scream', facing: 1, ...flail(t), lean: Math.sin(t * 14) * 10, t }); nina.set(1.2, SY, 6.3, SY); nina.draw({ face: 'crying', facing: -1, ...flail(t + 1), t });
  cam(v3(-3, 3.2, 14), v3(0, 1.2, 0), 54, shake(t, tTer - .1, 3, .6) * 1.5); lens = { focus: 12, blur: 2 };
  fx = (t) => { TK.stamp('TERREMOTOS', W / 2, 360, 120, tTer - .05, t, -.06, '#e8263a'); F.pill('EN TODO EL MUNDO', W / 2, 520, 64, '#1a1a22', tMun - .1, t); };
});
// 19 — "y tsunamis en cada costa." the wave rears up out of the sea and rolls toward the beach
const tTsu = T(19, 'tsunamis');
S(CUT(19), CUT(20), 'ST', 'tsu', (t) => {
  only(ST, don); street(t, 0); CT.sea.userData.wave(t, 1.6); wave.visible = true; const k = ss(CUT(19), CUT(20) + .4, t); wave.position.set(0, -20 + 20 * ss(CUT(19), tTsu + .3, t), -75 + 35 * k); wave.scale.set(1, 1.9, 1.6);
  don.set(1.6, SY, SW - 1, SY); don.draw({ face: 'scream', facing: -1, back: false, ...flail(t), t });
  cam(v3(.5, 1.5, SW + 4.5), v3(.5, 7.5, -50), 58); lens = { focus: 30, blur: 0 };
  fx = (t) => { const [, cy] = TK.toScreen(0, wave.position.y + 10 * 1.9, wave.position.z + 3.2 * 1.6); ctx.save(); for (let i = 0; i < 26; i++) { E.srand(i + 70); const x = i / 25 * W, r = E.rr(30, 60) + Math.sin(t * 7 + i) * 8; ctx.beginPath(); ctx.arc(x, cy + E.rr(-15, 15), r, 0, 7); ctx.fillStyle = '#f4fbff'; ctx.fill(); } ctx.restore(); TK.stamp('TSUNAMIS', W / 2, 360, 130, tTsu - .05, t, -.06, '#1f8ad0'); F.wind(t, .5, -1, 50, '230,245,255'); F.pill('EN CADA COSTA', W / 2, 520, 64, '#1f5fb8', T(19, 'costa') - .1, t); };
});
// 20 — "Cinco segundos." stopwatch over the soaked, wrecked promenade
S(CUT(20), CUT(21), 'ST', 'storm', (t) => {
  only(ST, yo); street(t, 0); cracks.visible = true; cracks.scale.set(1, 1, 1.4); X.lie(yo, true, Math.PI / 2); yo.set(-.2, SY + .32, SW, SY); yo.draw({ rot: -90, face: 'dizzy', facing: 1, armL: [150, 0], armR: [-150, 0], sticker: 'dizzystars', stickerK: 1, t });
  dogAt(t, 1.2, SY, SW + .4, -.8, 0); cam(v3(.4, 2.6, SW + 3), v3(.1, .5, SW), 46); lens = { focus: 3.4, blur: 7 };
  fx = (t) => SPK.stopwatch(W / 2, 480, 150, 5, backOut(SEG(20), SEG(20) + .25, t));
});
// 21 — "Eso bastaría." crane up over the beach street: cracks, puddles, cars upside down
S(CUT(21), CUT(22), 'ST', 'storm', (t) => {
  only(ST, yo, ana, don, nina); street(t, 0); cracks.visible = true; cracks.scale.set(1, 1, 1.4); cars[0].rotation.z = Math.PI; cars[0].position.y = 1.2; cars[1].rotation.x = .4;
  [[yo, -.2, SW], [ana, -2.6, SW - .8], [don, 2.8, SW + 1.4], [nina, 1.2, 6.3]].forEach(([c, x, z], i) => { X.lie(c, true, i % 2 ? -Math.PI / 2 : Math.PI / 2); c.set(x, SY + .32, z, SY); c.draw({ rot: i % 2 ? 90 : -90, face: 'dizzy', facing: 1, t }); });
  dogAt(t, 1.2, SY, SW + .4, -.8, 0); const k = easeOut(CUT(21), END, t); cam(v3(lerp(1, -1, k), lerp(4, 11, k), lerp(9, 16, k)), v3(0, .4, -1), 56); lens = { focus: 15, blur: 0 };
  fx = (t) => TK.stamp('ESO BASTARÍA', W / 2, 360, 110, SEG(21), t, -.05, '#ffffff');
});
// 22 — "¿Qué harías tú en esos cinco segundos?" you sit up, dazed, the dog licks you; question + comment CTA
const tHar = T(22, 'harías');
S(CUT(22), END, 'ST', 'day', (t) => {
  only(ST, yo); street(t, 0); cracks.visible = true; cracks.scale.set(1, 1, 1.4); cars[0].rotation.z = Math.PI; cars[0].position.y = 1.2; cars[1].rotation.x = .4;
  yo.set(-.2, SY, SW, SY); yo.draw({ face: 'suspicious', facing: 1, look: [.4, 0], legL: [85, -10], legR: [80, -10], armL: [60, -20], armR: [-120, -80], t }); dogAt(t, .9, SY, SW + .4, -.9, 0);
  cam(v3(.5, 1.35, SW + 3.6), v3(.1, 1.0, SW), 46); lens = { focus: 3.6, blur: 8 };
  fx = (t) => { E.bigText('¿QUÉ HARÍAS TÚ', W / 2, 330, 104, { color: '#ffffff', stroke: INK, scale: backOut(tHar - .1, tHar + .15, t), rot: -.03 }); E.bigText('EN 5 SEGUNDOS?', W / 2, 460, 100, { color: '#ffd23f', stroke: INK, scale: backOut(tHar + .05, tHar + .3, t), rot: .03 });
    HK.commentCTA('COMENTA', tHar + .5, t, 1560); TK.blackout(ss(END - .4, END, t)); };
});

E.run({
  duration: END, sets: { ST, PO, SP }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), shot.set === 'SP' ? 30 : 34); L.cine(shot.env.day ? L.RICKS_DAY : L.RICKS); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true, amp: 2.6, period: 1.15 } }, xfade: 3 / 30, // amp/period up: the first render measured 6 %w/s median (target ~20)
});
