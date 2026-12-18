// ¿QUÉ PASARÍA SI CAYERAS EN UN HOYO QUE ATRAVIESA LA TIERRA? — guion del usuario (2026-12-18), cartoon 3D, cuerpo v2,
// cámara y grado RicksClips medidos (encuadre keep), narrador Jorge, 60 fps. Plaza de barrio europeo con el hoyo, túnel
// que cambia de roca a roca al rojo, la Tierra en corte con el recorrido, la caverna del núcleo, y el otro lado del mundo
// en un pueblo nevado (otro tipo de ciudad).
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as Q from './quekit.js';
import * as HK from './histkit.js';
import * as IF from './ifkit.js';
import * as SPK from './space.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
const { T, CUT, SEG, END, WD } = await K.timing('hoyo');

// ---------- the hole (shared builder) ----------
const hole = (r = 1.3) => { const g = new THREE.Group(); const d = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ color: '#050304' })); d.rotation.x = -Math.PI / 2; d.position.y = .05; g.add(d);
  const rim = L.pmesh(new THREE.TorusGeometry(r + .08, .14, 10, 48), L.paint('#8a7a6a', 'stone')); rim.rotation.x = -Math.PI / 2; rim.position.y = .08; g.add(rim);
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .4; const c = L.pmesh(new THREE.ConeGeometry(.16, .5, 14), L.paint('#ff6a1a', 'grain')); c.position.set(Math.cos(a) * (r + .7), .25, Math.sin(a) * (r + .7)); g.add(c); const b = L.pmesh(new THREE.CylinderGeometry(.165, .165, .07, 14), L.paint('#ffffff', 'grain')); b.position.set(c.position.x, .3, c.position.z); g.add(b); }
  return g; };
// ---------- PLAZA (europea) ----------
const CT = TK.city({ kind: 'europea', seed: 6 }); const PL = CT.G; const HZ = 1.0; PL.add(Object.assign(hole(), {}).translateZ(HZ));
// ---------- OTHER SIDE (nieve) ----------
const CN = TK.city({ kind: 'nieve', seed: 9 }); const NI = CN.G; NI.add(hole().translateZ(HZ));

// ---------- TUNNEL: rings of rock that slide up past you ----------
const TU = new THREE.Group(); const TR = 8, SEGL = 6, NSEG = 14; const rings = [];
const rockM = (col, emi) => { const m = L.paint(col, 'rockStrata', { scale: .6 }).clone(); m.side = THREE.BackSide; m.emissive = new THREE.Color(emi ?? '#000000'); m.emissiveIntensity = 0; return m; };
const RM = { crust: rockM('#8a6a4a'), hot: rockM('#b8542a', '#ff4a10'), red: rockM('#c83a1a', '#ff3a10') };
for (let i = 0; i < NSEG; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(TR, TR, SEGL, 32, 1, true), RM.crust); m.receiveShadow = true; TU.add(m); rings.push(m); }
const tunLight = new THREE.PointLight('#ffd8b0', 20, 30, 1.4); tunLight.position.set(0, 1.5, 2); TU.add(tunLight);
const tunnel = (t, speed, mat, emi = 0) => { const off = (t * speed) % SEGL; rings.forEach((r, i) => { r.material = mat; r.position.y = -40 + i * SEGL + off; }); if (mat.emissive) mat.emissiveIntensity = emi; };

// ---------- SPACE: Earth cutaway with the tunnel ----------
const SP = new THREE.Group(); const earth = SPK.makeEarth(6); SP.add(earth.G);
const CUTG = new THREE.Group(); SP.add(CUTG);
{ const ph0 = Math.PI * .5, phL = Math.PI * 1.5;
  const shell = (r, col, emi, side = THREE.DoubleSide) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 96, 64, ph0, phL), new THREE.MeshStandardMaterial({ color: col, emissive: emi ?? '#000000', emissiveIntensity: emi ? 1 : 0, roughness: .8, side })); CUTG.add(m); return m; };
  const crust = new THREE.Mesh(new THREE.SphereGeometry(6, 128, 96, ph0, phL), earth.mat.clone()); crust.material.side = THREE.FrontSide; CUTG.add(crust);
  shell(5.96, '#6a4a2a', null, THREE.BackSide); shell(4.9, '#e8622a', '#a8320a'); shell(3.1, '#ffa02a', '#d06010');
  const inner = new THREE.Mesh(new THREE.SphereGeometry(1.7, 48, 32), new THREE.MeshBasicMaterial({ color: '#fff2a0', toneMapped: false })); CUTG.add(inner);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(2.3, 32, 24), new THREE.MeshBasicMaterial({ color: '#ffb040', transparent: true, opacity: .35, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); CUTG.add(glow); }
// ---------- CORE cavern ----------
const CO = new THREE.Group();
{ const m = new THREE.Mesh(new THREE.SphereGeometry(14, 48, 32), new THREE.MeshStandardMaterial({ color: '#c84a1a', emissive: '#ff5a10', emissiveIntensity: .55, roughness: .9, side: THREE.BackSide })); CO.add(m);
  E.srand(4); for (let i = 0; i < 26; i++) { const r = E.rr(.6, 2.2); const rk = L.pmesh(new THREE.IcosahedronGeometry(r, 1), new THREE.MeshStandardMaterial({ color: '#8a2a10', emissive: '#ff4a10', emissiveIntensity: E.rr(.2, .7), roughness: .9 })); const a = E.rr(0, 7), b = E.rr(-1.2, 1.2); rk.position.set(Math.cos(a) * 11 * Math.cos(b), Math.sin(b) * 11, Math.sin(a) * 11 * Math.cos(b)); CO.add(rk); }
  const sun = new THREE.Mesh(new THREE.SphereGeometry(1.6, 32, 24), new THREE.MeshBasicMaterial({ color: '#ffe27a', toneMapped: false })); sun.position.set(3.6, 3.2, -8); CO.add(sun); const sg = new THREE.Mesh(new THREE.SphereGeometry(2.6, 32, 24), new THREE.MeshBasicMaterial({ color: '#ffb040', transparent: true, opacity: .4, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); sg.position.copy(sun.position); CO.add(sg);
  const cl = new THREE.PointLight('#ffc070', 40, 40, 1.2); cl.position.set(0, 2, 4); CO.add(cl); }

// ---------- cast ----------
const LK = castLooks('hoyo', [{ g: 'm', hat: 0, outfit: 'jumpsuit', tag: 'HOYO' }, { g: 'f', hat: 1, hatKind: 'pompom', outfit: 'puffer' }, { g: 'm', age: 'old', hat: 1, outfit: 'puffer' }, { g: 'f', age: 'kid', hat: 1, hatKind: 'beanie' }, 'm']);
const yo = new Toon({ shirt: '#ff7a1a', pants: '#2a3a6a', ...LK[0], seed: 21 });
const ana = new Toon({ shirt: '#3fb39b', pants: '#3a2a3a', ...LK[1], scarf: '#e8263a', seed: 22 }), don = new Toon({ shirt: '#7a3ad8', pants: '#2a2f3a', ...LK[2], beard: '#eeeeee', seed: 23 });
const nina = new Toon({ shirt: '#ff5fa2', pants: '#1f5f8a', ...LK[3], build: 'kid', seed: 24 }), curioso = new Toon({ shirt: '#3a7fd8', pants: '#2a2a34', ...LK[4], seed: 25 });
const cast = [yo, ana, don, nina, curioso];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const fall = (t, a = 1) => ({ armL: [150 + Math.sin(t * 15) * 20 * a, 40], armR: [-150 - Math.sin(t * 13) * 20 * a, -40], legL: [30 + Math.sin(t * 11) * 20 * a, -40], legR: [-20 - Math.sin(t * 12) * 20 * a, -30] });
const spread = { armL: [100, 10], armR: [-100, -10], legL: [35, -10], legR: [-35, 10] };

// ---------- 2D helpers ----------
const EC = { x: W / 2, y: 900, r: 0 }; // screen centre/radius of the planet, refreshed per frame in cut shots
const earthScreen = () => { const [x, y] = TK.toScreen(0, 0, 0), [x2, y2] = TK.toScreen(0, 6, 0); EC.x = x; EC.y = y; EC.r = Math.hypot(x2 - x, y2 - y); };
const tunnel2d = (a) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(EC.x, EC.y - EC.r * 1.02); ctx.lineTo(EC.x, EC.y + EC.r * 1.02); ctx.stroke(); ctx.strokeStyle = '#1a1214'; ctx.lineWidth = 22; ctx.stroke(); ctx.setLineDash([20, 18]); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); };
const dot = (u, a = 1, label = 'TÚ') => { if (a <= 0) return; const y = EC.y - u * EC.r; ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(EC.x, y, 26, 0, 7); ctx.fillStyle = '#ff7a1a'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); if (label) TK.text(ctx, label, EC.x + 110, y, 54, '#ffffff', { stroke: 12 }); };
const big = (s, y, size, t0, t, col = '#ffd23f', rot = -.03) => { if (t < t0) return; E.bigText(s, W / 2, y, size, { color: col, stroke: INK, scale: backOut(t0, t0 + .18, t), rot }); };
const butterflies = (x, y, t, a) => { if (a <= 0) return; for (let i = 0; i < 6; i++) { const an = t * 3 + i, r = 90 + 30 * Math.sin(t * 2 + i); const bx = x + Math.cos(an) * r, by = y + Math.sin(an * 1.3) * r * .6; ctx.save(); ctx.translate(bx, by); ctx.globalAlpha = a; const fl = Math.abs(Math.sin(t * 22 + i)); ctx.fillStyle = ['#ffd23f', '#ff5fa2', '#3ab0ff'][i % 3]; ctx.strokeStyle = INK; ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 14 * fl, 0, 14 * fl + 2, 18, s * .4, 0, 7); ctx.fill(); ctx.stroke(); } ctx.restore(); } };
const tempCard = (s, t0, t, col = '#e8263a') => { if (t < t0) return; F.pill(s, W / 2, 1560, 76, col, t0, t); };
const sun2d = (x, y, r, a, t) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(-14, -r - 8); ctx.lineTo(0, -r - 50 - 8 * Math.sin(t * 6 + i)); ctx.lineTo(14, -r - 8); ctx.fillStyle = '#ffb020'; ctx.fill(); } ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); };

const ENV = {
  plaza: { ...CT.env, day: true },
  nieve: { ...CN.env, day: true },
  tun: { skyTop: '#0a0606', skyBot: '#140a08', fog: ['#120a08', 8, 40], hemiSky: '#ffd8b0', hemiGround: '#3a2418', hemiI: .7, sunI: .6, sunColor: '#ffd8b0', sunDir: [.3, 1, .4], exposure: 1.15, tint: '#fff4ea', sky: false },
  hot: { skyTop: '#200604', skyBot: '#401006', fog: ['#4a1406', 8, 40], hemiSky: '#ffb080', hemiGround: '#5a1a08', hemiI: .9, sunI: .8, sunColor: '#ffa060', sunDir: [.3, 1, .4], exposure: 1.12, tint: '#fff0e0', sky: false },
  core: { skyTop: '#300804', skyBot: '#501206', fog: null, hemiSky: '#ffc890', hemiGround: '#6a1a08', hemiI: 1.1, sunI: 1.2, sunColor: '#ffc080', sunDir: [.3, 1, .6], exposure: 1.1, tint: '#fff4e4', sky: false },
  space: { skyTop: '#02030a', skyBot: '#050714', stars: true, fog: null, hemiSky: '#8090d0', hemiGround: '#101020', hemiI: .7, sunI: 2.8, sunColor: '#fff0d8', sunDir: [-1, .4, .7], exposure: 1.05, tint: '#ffffff', sky: false },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0, far = 1.3) => { p = l.clone().add(p.clone().sub(l).multiplyScalar(far)); const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
const cutCam = (t, z = 30, x = -2) => { earth.G.visible = false; CUTG.visible = true; CUTG.rotation.set(.12, -.55 + t * .02, 0); E.cam(v3(x, 2, z), v3(0, 0, 0), 44); lens = { focus: z, blur: 0 }; };
const tunCam = (t, roll = 0) => { E.cam(v3(.4, 1.2, 7.2), v3(0, 1.15, 0), 46, roll); lens = { focus: 7.2, blur: 3 }; };
const spinYo = (a, cy = 1.1, hc = .95) => { const r = a * Math.PI / 180; yo.set(-hc * Math.sin(r), cy - hc * Math.cos(r), 0); };
const tunDown = (t) => { E.cam(v3(.3, -4.6, 1.4), v3(0, 1.5, 0), 58); lens = { focus: 3.4, blur: 6 }; };
const SY = .25, HX = 0;

// ===================== SHOTS =====================
// 0a — "¡Saltas a un hoyo que atraviesa todo el planeta…" plaza, you at the edge, then the jump. Title
const tHoy = T(0, 'hoyo'), tPla = T(0, 'planeta');
S(0, tPla - .1, 'PL', 'plaza', (t) => {
  only(PL, yo, curioso); const j = ss(tHoy, tPla - .1, t); yo.set(-1.7 + j * 1.5, .9 * Math.sin(Math.PI * clamp(j * 1.2)) - (j > .85 ? (j - .85) * 8 : 0), HZ); yo.draw({ face: j > .1 ? 'scream' : 'determined', facing: 1, ...(j > .1 ? fall(t) : { armL: [40, 20], armR: [-40, -20] }), t });
  curioso.set(2.6, 0, HZ - 1.2); curioso.draw({ face: j > .2 ? 'shock' : 'suspicious', facing: -1, t });
  cam(v3(-.6, 1.8, HZ + 6.8), v3(-.9, 2.0, HZ), 48); lens = { focus: 6, blur: 4 };
  fx = (t) => TK.title(t, ['¿Y SI SALTAS EN UN HOYO', 'QUE ATRAVIESA', 'LA TIERRA?'], tPla - .2, ['#ffffff', '#ffd23f', '#ffffff'], 260, 82);
});
// 0b — "…todo el planeta…" Earth cutaway, the tunnel is drawn from side to side
S(tPla - .1, CUT(1), 'SP', 'space', (t) => {
  only(SP); cutCam(t, 40);
  fx = (t) => { earthScreen(); const k = ss(tPla - .1, tPla + .5, t); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, EC.y - EC.r * 1.05 + 2.1 * EC.r * k); ctx.clip(); tunnel2d(1); ctx.restore(); dot(1, 1); F.pill('DE LADO A LADO', W / 2, 330, 72, '#3a7fd8', tPla, t); };
});
// 1 — "y vas a caer durante cuarenta y dos minutos!" in the tunnel, looking up at you falling; 42 MIN
const tMin = T(1, 'minutos');
S(CUT(1), CUT(2), 'TU', 'tun', (t) => {
  only(TU, yo); tunnel(t, 8, RM.crust); yo.set(0, 0, 0); yo.draw({ face: 'scream', facing: 1, ...fall(t), t }); tunDown(t);
  fx = (t) => { F.fallLines(t, .5); SPK.stopwatch(W / 2, 1580, 130, 42 * 60 * ss(SEG(1), tMin, t), backOut(SEG(1), SEG(1) + .25, t), { total: 3600 }); big('42 MINUTOS', 360, 110, tMin - .1, t); };
});
// 2 — "Los primeros segundos sientes el vacío en el estómago." close: butterflies around the belly
const tEst = T(2, 'estómago');
S(CUT(2), CUT(3), 'TU', 'tun', (t) => {
  only(TU, yo); tunnel(t, 10, RM.crust); yo.set(0, 0, 0); yo.draw({ face: 'strain', facing: 1, armL: [40, -120], armR: [-40, 120], legL: [20, -30], legR: [-10, -20], t });
  E.cam(v3(.3, -1.4, 3.0), v3(0, .8, 0), 54); lens = { focus: 3, blur: 8 };
  fx = (t) => { F.fallLines(t, .5); const [x, y] = TK.toScreen(0, .85, 0); butterflies(x, y, t, ss(tEst - .4, tEst, t)); F.pill('VACÍO EN EL ESTÓMAGO', W / 2, 330, 62, '#ff5fa2', T(2, 'vacío'), t); };
});
// 3 — "Vas cada vez más rápido." speedometer climbing, streaks thicken
S(CUT(3), CUT(4), 'TU', 'tun', (t) => {
  only(TU, yo); const k = ss(CUT(3), CUT(4), t); tunnel(t, 12 + 30 * k, RM.crust); yo.set(0, 0, 0); yo.draw({ face: 'terror', facing: 1, ...fall(t, 1.4), t }); tunCam(t);
  fx = (t) => { F.fallLines(t, .5 + .5 * k, 60); IF.speedo(W / 2, 1600, Math.round(lerp(200, 2600, k)), backOut(CUT(3), CUT(3) + .25, t)); F.pill('MÁS RÁPIDO', W / 2, 330, 84, '#e8263a', T(3, 'rápido'), t); };
});
// 4 — "A los pocos kilómetros, el calor es insoportable." walls go orange, sweat, thermometer
const tCal = T(4, 'calor');
S(CUT(4), CUT(5), 'TU', 'hot', (t) => {
  only(TU, yo); const k = ss(SEG(4), tCal + .3, t); tunnel(t, 20, RM.hot, .5 * k); yo.set(0, 0, 0); yo.draw({ face: 'puffed', facing: 1, ...fall(t, .7), sticker: 'sweat', stickerK: 1.4, t }); tunCam(t);
  fx = (t) => { IF.heat(t, .5 * k); F.fallLines(t, .5); SPK.thermo(W - 170, 640, 420, .3 + .4 * k, '', 1); big('¡QUÉ CALOR!', 380, 104, tCal, t, '#ff7a1a'); F.pill(`${Math.round(1 + 9 * k)} KM`, W / 2, 1600, 80, '#3a3e48', SEG(4), t); };
});
// 5 — "Más abajo las rocas brillan rojas." glowing red walls
S(CUT(5), CUT(6), 'TU', 'hot', (t) => {
  only(TU, yo); tunnel(t, 24, RM.red, 1.2); yo.set(0, 0, 0); yo.draw({ face: 'terror', facing: 1, ...fall(t), sticker: 'steam', stickerK: 1.2, t });
  E.cam(v3(.5, -3.4, 1.6), v3(0, 1.2, 0), 58); lens = { focus: 4.6, blur: 5 };
  fx = (t) => { IF.heat(t, .8); F.fallLines(t, .5, 40, '255,220,160'); F.pill('ROCAS AL ROJO', W / 2, 330, 80, '#e8263a', T(5, 'rojas'), t); };
});
// 6 — "Al llegar al centro de la Tierra vas a casi veintiocho mil kilómetros por hora…" cutaway, the dot reaches the centre
const tCen = T(6, 'centro'), tVei = T(6, 'veintiocho');
S(CUT(6), CUT(7), 'SP', 'space', (t) => {
  only(SP); cutCam(t, 36);
  fx = (t) => { earthScreen(); tunnel2d(1); const u = lerp(.45, 0, easeIn(CUT(6), tCen + .2, t)); dot(u, 1, ''); IF.speedo(W / 2, 1600, Math.round(lerp(14000, 28000, ss(tCen, tVei + .4, t))), 1); if (t > tVei - .1) big('28.000 KM/H', 330, 100, tVei - .1, t, '#ffffff'); else F.pill('EL CENTRO', W / 2, 330, 80, '#ffa02a', tCen - .1, t); };
});
// 7 — "y allí abajo hace tanto calor como en la superficie del Sol." the core cavern; core = Sun
const tSol = T(7, 'sol');
S(CUT(7), CUT(8), 'CO', 'core', (t) => {
  only(CO, yo); yo.set(0, .2 + Math.sin(t * 2) * .1, 0); yo.draw({ face: 'terror', facing: 1, ...fall(t, .6), sticker: 'steam', stickerK: 1.4, t });
  cam(v3(.4, .8, 4.2), v3(0, 1.0, 0), 50); lens = { focus: 5, blur: 4 };
  fx = (t) => { IF.heat(t, .9); sun2d(W / 2 + 250, 1560, 100, backOut(tSol - .2, tSol + .1, t), t); TK.text(ctx, '=', W / 2, 1560, 120, '#ffffff', { stroke: 14 }); if (t > tSol - .2) { ctx.save(); ctx.globalAlpha = ss(tSol - .2, tSol, t); ctx.beginPath(); ctx.arc(W / 2 - 250, 1560, 100, 0, 7); ctx.fillStyle = '#ff9a2a'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); TK.text(ctx, 'NÚCLEO', W / 2 - 250, 1560, 40, INK); TK.text(ctx, 'SOL', W / 2 + 250, 1560, 48, INK); }
    big('5.500 °C', 360, 110, T(7, 'calor'), t, '#ffffff'); };
});
// 8 — "Pero aquí viene lo loco:" you whip past the centre, glitch
S(CUT(8), CUT(9), 'TU', 'hot', (t) => {
  only(TU, yo); tunnel(t, 40, RM.red, 1.4); spinYo((t - CUT(8)) * 320); yo.draw({ face: 'dizzy', facing: 1, ...spread, rot: (t - CUT(8)) * 320, t }); tunCam(t);
  fx = (t) => { IF.heat(t, .6); F.fallLines(t, 1, 70, '255,230,180'); E.glitch(t, .35 * (1 - ss(SEG(8), SEG(8) + .4, t))); TK.stamp('¡LO LOCO!', W / 2, 360, 120, T(8, 'loco') - .05, t, -.07, '#ffd23f'); };
});
// 9 — "después del centro, empiezas a frenar." upside down now, the speedometer drops
const tFre = T(9, 'frenar');
S(CUT(9), CUT(10), 'TU', 'hot', (t) => {
  only(TU, yo); const k = ss(SEG(9), CUT(10), t); tunnel(t, lerp(40, 8, k), RM.hot, .6); spinYo(180, 1.7); yo.draw({ face: 'shock', facing: 1, ...spread, rot: 180, t }); tunCam(t);
  fx = (t) => { F.fallLines(t, 1 - .7 * k, 50); IF.speedo(W / 2, 1600, Math.round(lerp(28000, 9000, k)), 1); F.pill('FRENAS', W / 2, 330, 90, '#3a7fd8', tFre - .05, t); };
});
// 10 — "La gravedad ahora te jala hacia atrás." cutaway: arrows pull the dot back to the centre
const tAtr = T(10, 'atrás');
S(CUT(10), CUT(11), 'SP', 'space', (t) => {
  only(SP); cutCam(t, 38, 2);
  fx = (t) => { earthScreen(); tunnel2d(1); const u = -lerp(.25, .8, ss(CUT(10), CUT(11), t)); dot(u, 1, ''); const y = EC.y - u * EC.r, a = ss(SEG(10), SEG(10) + .3, t); SPK.arrow2d(EC.x + 70, y, EC.x + 70, y - 200, '#ffd23f', a, false); SPK.arrow2d(EC.x - 70, y, EC.x - 70, y - 200, '#ffd23f', a, false);
    F.pill('GRAVEDAD', W / 2, 330, 84, '#7a3ad8', SEG(10), t); big('¡TE JALA!', 480, 96, tAtr - .1, t, '#ffffff'); };
});
// 11 — "Llegas al otro lado del mundo…" snowy town: you rise slowly out of the hole
S(CUT(11), CUT(12), 'NI', 'nieve', (t) => {
  only(NI, yo); const k = easeOut(SEG(11) - .1, CUT(12), t); yo.set(HX, lerp(-2.2, -1.05, k), HZ); yo.draw({ face: 'awe', facing: 1, armL: [160, -20], armR: [-160, 20], t });
  cam(v3(.4, 1.2, HZ + 5.2), v3(0, .5, HZ), 46); lens = { focus: 6, blur: 4 };
  fx = (t) => { SPK.snow(t, .8); F.pill('EL OTRO LADO DEL MUNDO', W / 2, 330, 62, '#3a7fd8', T(11, 'otro'), t); };
});
// 12 — "asomas la cabeza…" only your head pops out; locals stare
S(CUT(12), CUT(13), 'NI', 'nieve', (t) => {
  only(NI, yo, ana, don, nina); const k = backOut(SEG(12), SEG(12) + .3, t); yo.set(HX, lerp(-1.05, -.62, k), HZ); yo.draw({ face: 'grin', facing: -1, look: [-.4, 0], t });
  ana.set(-1.6, 0, HZ - .6); ana.draw({ face: 'shock', facing: 1, t }); don.set(1.7, 0, HZ - .9); don.draw({ face: 'suspicious', facing: -1, t }); nina.set(-2.5, 0, HZ + .2); nina.draw({ face: 'awe', facing: 1, t });
  cam(v3(0, 1.3, HZ + 5.4), v3(0, .9, HZ - .4), 48, 0, 1.6); lens = { focus: 7, blur: 4 };
  fx = (t) => { SPK.snow(t, .7); TK.sticker('?', W / 2 - 270, 560, 110, '#ffd23f', SEG(12) + .2, t, -.1); TK.sticker('?', W / 2 + 280, 600, 90, '#ffd23f', SEG(12) + .35, t, .1); F.pill('HOLA…', W / 2, 330, 80, '#ff7a1a', SEG(12) + .1, t); };
});
// 13 — "¡y vuelves a caer!" you drop back in, the locals scream
const tCae = T(13, 'caer');
S(CUT(13), CUT(14), 'NI', 'nieve', (t) => {
  only(NI, yo, ana, don); const k = easeIn(SEG(13), tCae + .3, t); yo.set(HX, lerp(-.62, -2.6, k), HZ); yo.draw({ face: 'scream', facing: 1, armL: [170, -10], armR: [-170, 10], t });
  ana.set(-1.6, 0, HZ - .6); ana.draw({ face: 'scream', facing: 1, armL: [160, -150], armR: [-160, 150], t }); don.set(1.7, 0, HZ - .9); don.draw({ face: 'terror', facing: -1, t });
  cam(v3(0, 2.4, HZ + 4.6), v3(0, .3, HZ), 50, shake(t, tCae, .3, .3)); lens = { focus: 4.8, blur: 5 };
  fx = (t) => { SPK.snow(t, .7); TK.stamp('¡OTRA VEZ!', W / 2, 360, 120, tCae - .05, t, -.06, '#e8263a'); };
});
// 14 — "Y si hay aire en el túnel, el roce te va frenando poco a poco…" cutaway: the back-and-forth shrinks
const tRoc = T(14, 'roce');
S(CUT(14), CUT(15), 'SP', 'space', (t) => {
  only(SP); cutCam(t, 38, -1);
  fx = (t) => { earthScreen(); tunnel2d(1); const tt = t - CUT(14), A = Math.exp(-tt * .55), u = A * Math.cos(tt * 4.2); ctx.save(); ctx.strokeStyle = 'rgba(255,122,26,.8)'; ctx.lineWidth = 10; ctx.beginPath(); for (let s = 0; s <= tt; s += .02) { const uu = Math.exp(-s * .55) * Math.cos(s * 4.2); const x = EC.x + 46 + s * 22; s ? ctx.lineTo(x, EC.y - uu * EC.r) : ctx.moveTo(x, EC.y - uu * EC.r); } ctx.stroke(); ctx.restore(); dot(u, 1, '');
    F.pill('AIRE = ROCE', W / 2, 330, 80, '#3ab0ff', tRoc - .1, t); for (let i = 0; i < 6; i++) { const yy = EC.y - u * EC.r + (i - 2.5) * 22; ctx.save(); ctx.globalAlpha = .7; ctx.strokeStyle = '#bfe6ff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(EC.x - 40, yy); ctx.lineTo(EC.x - 110 - (i % 2) * 30, yy + (Math.sign(Math.sin((t - CUT(14)) * 4.2)) * 40)); ctx.stroke(); ctx.restore(); } };
});
// 15 — "hasta quedar flotando para siempre en el centro de la Tierra." floating, bored, slowly turning
const tSie = T(15, 'siempre');
S(CUT(15), CUT(16), 'CO', 'core', (t) => {
  only(CO, yo); yo.set(0, .3 + Math.sin(t * 1.5) * .15, 0); yo.draw({ face: t > tSie ? 'bored' : 'content', facing: 1, rot: Math.sin(t * .8) * 25, legL: [70, -80], legR: [60, -80], armL: [60, 40], armR: [-60, -40], t });
  const e = easeOut(CUT(15), CUT(16), t); cam(v3(lerp(1.2, .3, e), 1.0, lerp(5.6, 4.4, e)), v3(0, 1.0, 0), 50); lens = { focus: 5, blur: 4 };
  fx = (t) => { IF.heat(t, .5); F.pill('FLOTANDO', W / 2, 330, 84, '#7a3ad8', T(15, 'flotando'), t); big('∞', 520, 170, tSie, t, '#ffffff', 0); };
});
// 16 — "¿Te atreverías a saltar?" back at the plaza: you peer down into the hole. CTA
S(CUT(16), END, 'PL', 'plaza', (t) => {
  only(PL, yo); yo.set(-1.5, 0, HZ - .1); yo.draw({ face: 'worried', facing: 1, look: [.6, .6], lean: 18, armL: [60, 20], armR: [-40, -60], sticker: 'sweat', stickerK: 1, t });
  const e = easeOut(CUT(16), END, t); cam(v3(lerp(1.0, .6, e), lerp(2.2, 2.5, e), HZ + 4.4), v3(-1.0, 1.7, HZ), 48); lens = { focus: 4.6, blur: 5 };
  fx = (t) => { big('¿TE ATREVERÍAS?', 360, 100, SEG(16), t, '#ffd23f'); HK.commentCTA('¿SÍ O NO?', SEG(16) + .5, t, 1620); TK.blackout(ss(END - .4, END, t)); };
});

E.run({
  duration: END, sets: { PL, NI, TU, SP, CO }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 34); L.cine(shot.env.day ? L.RICKS_DAY : L.RICKS); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true, amp: 2.4, period: 1.2 } }, xfade: 3 / 30,
});
