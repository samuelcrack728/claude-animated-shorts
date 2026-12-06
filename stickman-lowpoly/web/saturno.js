// SALTAR DENTRO DE SATURNO ES PEOR DE LO QUE IMAGINAS — cartoon 3D, voz Álvaro, ~32 s.
// Nave junto a Saturno, picada entre las rocas de hielo de los anillos, nubes amarillas heladas, tormenta con
// rayos, caída a la oscuridad sin suelo, lata aplastada por la presión, lluvia de diamantes, Saturno en silencio.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as SPK from './space.js';
import * as F from './fx2d.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.3, contrast: .4, split: 1, grain: .05, ca: 2.4 });
const { T, CUT, SEG, END, WD } = await K.timing('saturno');

const SAT_COLS = ['#ecd7a4', '#dcbb7c', '#f3e4bd', '#c99a5c', '#e7c88e', '#d4ab6c', '#f6ead0'];
function saturn(R) {
  const G = new THREE.Group();
  const tx = TK.canvasTex(2048, 1024, (g, w, h) => F.bands(g, w, h, SAT_COLS, 5));
  const planet = L.pmesh(new THREE.SphereGeometry(R, 128, 96), new THREE.MeshStandardMaterial({ map: tx.t, roughness: 1 })); planet.scale.y = .9; G.add(planet);
  const ring = F.ringMesh(R * 1.24, R * 2.3, (g, w, h) => { for (let x = 0; x < w; x++) { const f = x / w; let a = .55 + .35 * Math.sin(f * 90) * Math.sin(f * 23);
      if (f > .55 && f < .6) a = .05; if (f < .08) a *= .3; const c = f < .55 ? [236, 222, 190] : [214, 196, 160]; g.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${clamp(a)})`; g.fillRect(x, 0, 1, h); } });
  ring.rotation.x = -Math.PI / 2; G.add(ring);
  G.rotation.set(.38, 0, -.32); return { G, planet, ring };
}

// =============== SPACE: ship + Saturn ===============
const SP = new THREE.Group();
const SAT = saturn(14); SAT.G.position.set(0, -6, -70); SP.add(SAT.G);
const ship = new THREE.Group(); SP.add(ship);
{ const white = L.paint('#f4f6fa', 'metal', { rough: .35, scale: .4 });
  const body = L.pmesh(new THREE.CapsuleGeometry(1.4, 4.2, 10, 28).rotateZ(Math.PI / 2), white); ship.add(body);
  const stripe = L.pmesh(new THREE.CylinderGeometry(1.43, 1.43, .5, 32, 1, true).rotateZ(Math.PI / 2), L.paint('#e8453c', 'metal', { side: THREE.DoubleSide })); stripe.position.x = -1.2; ship.add(stripe);
  const hatch = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.7), new THREE.MeshBasicMaterial({ color: '#141a2a', toneMapped: false })); hatch.position.set(1, 0, 1.42); ship.add(hatch);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.5), new THREE.MeshBasicMaterial({ color: '#ffd27a', toneMapped: false })); glow.position.set(1, 0, 1.41); ship.add(glow);
  for (const x of [-2.2, -1.4, -.4]) { const w = new THREE.Mesh(new THREE.CircleGeometry(.22, 16), new THREE.MeshBasicMaterial({ color: '#8fd8ff', toneMapped: false })); w.position.set(x, .45, 1.37); ship.add(w); }
  const fin = L.pmesh(new THREE.ConeGeometry(.9, 1.6, 4), L.paint('#3a6ad8', 'metal')); fin.rotation.z = Math.PI / 2; fin.position.x = -3.6; ship.add(fin);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(.6, 2, 16), new THREE.MeshBasicMaterial({ color: '#ffb03a', toneMapped: false, transparent: true, opacity: .8 })); flame.rotation.z = -Math.PI / 2; flame.position.x = -5; ship.add(flame); ship.userData.flame = flame; }

// =============== RINGS: the ice-rock layer, Saturn below ===============
const RG = new THREE.Group();
const SAT2 = saturn(70); SAT2.G.rotation.set(0, 0, 0); SAT2.ring.visible = false; SAT2.G.position.set(0, -110, -40); RG.add(SAT2.G);
const rocks = []; { const mats = ['#e6eef6', '#cfdbe6', '#f4f8fc', '#b9c6d2'].map(c => L.paint(c, 'stone', { scale: .8, rough: .7 })); E.srand(7);
  for (let i = 0; i < 150; i++) { const r = E.rr(.15, 1.4) * (E.rnd() < .1 ? 2 : 1); const m = L.pmesh(new THREE.DodecahedronGeometry(r, 1), mats[i % 4]); m.scale.set(1, E.rr(.6, 1), E.rr(.7, 1.2));
    m.userData = { x: E.rr(-16, 16), y: E.rr(-2.5, 2.5), z: E.rr(-26, 8), s: E.rr(.5, 2), ph: E.rr(0, 6) }; RG.add(m); rocks.push(m); } }

// =============== CLOUDS (yellow decks; also the storm) ===============
const CL = new THREE.Group();
const puffs = []; { const mats = ['#f0d496', '#e6c27a', '#f6e2b0', '#d8ae66'].map(c => L.paint(c, 'plaster', { scale: .25, rough: 1, emissive: '#3a2a10', ei: .25 })); E.srand(19);
  for (let i = 0; i < 90; i++) { const r = E.rr(2, 6); const m = L.pmesh(new THREE.IcosahedronGeometry(r, 4), mats[i % 4], false); m.scale.y = E.rr(.45, .7);
    const deck = i % 3; let x = E.rr(-30, 30); const z = E.rr(-50, 6); if (z > -16 && Math.abs(x) < 9) x = Math.sign(x || 1) * (9 + r * .6); m.position.set(x, -deck * 14 + E.rr(-2, 2), z); CL.add(m); puffs.push(m); } }
const iceMat = L.paint('#dff2ff', 'stone', { rough: .3 });

// =============== DEEP: dark haze, diamonds, the can ===============
const DP = new THREE.Group();
const dias = []; { const m = new THREE.MeshStandardMaterial({ color: '#e8fbff', roughness: .05, metalness: .3, emissive: '#3a90ff', emissiveIntensity: .7, flatShading: true }); E.srand(23);
  for (let i = 0; i < 70; i++) { const d = new THREE.Mesh(new THREE.OctahedronGeometry(E.rr(.12, .4), 0), m); d.scale.y = 1.4; d.userData = { x: E.rr(-6, 6), y0: E.rr(-6, 14), z: E.rr(-14, 3), sp: E.rr(2, 4), ph: E.rr(0, 6) }; DP.add(d); dias.push(d); } }
const can = new THREE.Group(); DP.add(can);
const canLt = new THREE.PointLight('#ffe0c0', 16, 10, 1.4); canLt.position.set(1.5, 2, 3); DP.add(canLt);
{ const tx = TK.canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#e0261c'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, h * .62); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * .55 + Math.sin(x / w * Math.PI * 4) * 22); g.lineTo(w, h * .72); for (let x = w; x >= 0; x -= 8) g.lineTo(x, h * .66 + Math.sin(x / w * Math.PI * 4) * 22); g.fill();
    TK.text(g, 'COLA', w * .25, h * .32, 86, '#ffffff'); TK.text(g, 'COLA', w * .75, h * .32, 86, '#ffffff'); });
  const body = L.pmesh(new THREE.CylinderGeometry(.42, .42, 1.3, 48, 12), new THREE.MeshStandardMaterial({ map: tx.t, roughness: .3, metalness: .4 })); can.add(body); can.userData.body = body; can.userData.base = body.geometry.attributes.position.array.slice();
  for (const y of [.68, -.68]) { const c = L.pmesh(new THREE.CylinderGeometry(.4, .4, .06, 40), L.paint('#d0d4da', 'metal', { metal: .7, rough: .3 })); c.position.y = y; can.add(c); } }
function crush(k) { const b = can.userData.body, p = b.geometry.attributes.position, base = can.userData.base;
  for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2], a = Math.atan2(z, x);
    const wr = 1 + k * (.25 * Math.sin(a * 5 + y * 9) + .18); p.setXYZ(i, x * wr, y * (1 - .62 * k), z * wr); } p.needsUpdate = true; b.geometry.computeVertexNormals();
  can.children[1].position.y = .68 * (1 - .62 * k); can.children[2].position.y = -.68 * (1 - .62 * k); }

// =============== cast ===============
const astro = new Toon({ shirt: '#f2f4f8', pants: '#dfe3ea', collar: '#e8453c', pattern: 'stripes', patternColor: '#e8453c', hair: { color: '#3a2418', style: 'side' }, seed: 9 });
const cast = [astro];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt;
const helm = (g, J) => F.bubble(g, J);
const skyPose = (t, k = 1) => ({ armL: [150 + Math.sin(t * 7) * 12 * k, 30], armR: [-150 - Math.cos(t * 6) * 12 * k, -30], legL: [30 + Math.sin(t * 5) * 14 * k, -40], legR: [-30 - Math.sin(t * 6) * 14 * k, -50] });

// =============== environments ===============
const ENV = {
  space: { skyTop: '#02030a', skyBot: '#07081a', stars: true, fog: null, hemiSky: '#8090c8', hemiGround: '#151020', hemiI: .7, sunI: 2.8, sunColor: '#fff0d8', sunDir: [-1, .5, .7], exposure: 1.05, tint: '#ffffff' },
  rings: { skyTop: '#03040c', skyBot: '#141024', stars: true, fog: null, hemiSky: '#c8d4ff', hemiGround: '#5a4a30', hemiI: 1.1, sunI: 3, sunColor: '#fff2dc', sunDir: [-.6, .8, .5], exposure: 1.1, tint: '#ffffff' },
  clouds: { skyTop: '#d29a4c', skyBot: '#f6dfa8', fog: ['#efd29a', 8, 80], hemiSky: '#fff0c8', hemiGround: '#a07438', hemiI: 1.4, sunI: 1.4, sunColor: '#ffe6b0', sunDir: [.3, 1, .4], exposure: 1.1, tint: '#ffe8c8' },
  storm: { skyTop: '#241c2c', skyBot: '#5a4636', fog: ['#3e3030', 6, 60], hemiSky: '#a090b0', hemiGround: '#2a2018', hemiI: .9, sunI: .6, sunColor: '#c8c0ff', sunDir: [.3, 1, .4], exposure: 1.15, tint: '#c8c0d8' },
  deep: { skyTop: '#05030a', skyBot: '#1a0c08', fog: ['#120806', 5, 40], hemiSky: '#ff9a5a', hemiGround: '#1a0a06', hemiI: .7, sunI: .6, sunColor: '#ffb070', sunDir: [.2, 1, .6], exposure: 1.2, tint: '#f0c8a8' },
  diam: { skyTop: '#020208', skyBot: '#0a0820', fog: ['#06061a', 6, 40], hemiSky: '#8ab4ff', hemiGround: '#100818', hemiI: .9, sunI: 1.2, sunColor: '#c8e0ff', sunDir: [.2, 1, .8], exposure: 1.25, tint: '#d8e4ff' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const SUNC = { SP: v3(0, 0, 0), RG: v3(0, 0, 0), CL: v3(0, -10, 0), DP: v3(0, 0, 0) };

// ===================== SHOTS =====================
// 0a — "Saltaste dentro de Saturno…" he stands in the glowing hatch, Saturn huge behind… and jumps
const tSalt = T(0, 'saltaste'), tSat = T(0, 'saturno'), tNun = T(0, 'nunca'), tSue = T(0, 'suelo'), C1 = CUT(1);
S(0, tNun - .05, 'SP', 'space', (t, lt) => {
  only(SP, astro); ship.scale.setScalar(.5); ship.position.set(-1.7, -.4, 0); ship.rotation.set(0, -.25, .05); ship.updateMatrixWorld(); const hp = ship.localToWorld(v3(1, -1.2, 2.6)); ship.userData.flame.scale.setScalar(.8 + .2 * Math.sin(t * 30));
  SAT.G.rotation.y = t * .03; const jump = ss(tSat - .1, tNun, t);
  astro.set(lerp(hp.x, 1.1, jump), lerp(hp.y, .1, jump), lerp(hp.z, 3.2, jump), -100);
  astro.draw(Object.assign(jump > .05 ? skyPose(t, .5) : { armL: [40, 20], armR: [-40, -20] }, { face: jump > .05 ? 'grin' : 'smug', facing: 1, look: [1, .3], blink: bl(t, 2), extra: helm, lean: jump * 20 }));
  E.cam(v3(lerp(2.4, 1.6, easeOut(0, 2, lt)), .5, lerp(9.8, 8.8, easeOut(0, 2, lt))), v3(lerp(-1.3, .8, jump), lerp(-.3, -1.4, jump), -6), 44, lerp(-5, -2, easeOut(0, 2, lt)));
  lens = { focus: 6.5, blur: 4, inkFar: 900 };
  fx = (t) => { TK.title(t, ['SALTAR DENTRO', 'DE SATURNO'], tNun - .1, ['#ffffff', '#ffd23f'], 280, 118); };
});
// 0b — "…y nunca vas a tocar el suelo." he falls away toward the planet, getting tiny
S(tNun - .05, C1, 'SP', 'space', (t, lt) => {
  only(SP, astro); ship.scale.setScalar(.5); ship.position.set(-3.2, 4.6, 2.5); ship.userData.flame.scale.setScalar(1);
  const k = easeOut(0, C1 - tNun, lt); astro.set(lerp(.4, 2.6, k), lerp(-.4, -7, k), lerp(0, -22, k), -100);
  astro.draw(Object.assign(skyPose(t), { face: 'shock', facing: 1, look: [0, 1], blink: false, extra: helm, lean: 30 }));
  E.cam(v3(0, 3.5, 6), v3(lerp(.4, 1.6, k), lerp(-1, -5, k), lerp(-2, -20, k)), 46, lerp(3, 8, k)); lens = { focus: lerp(6, 26, k), blur: 3, inkFar: 900 };
  fx = (t) => { if (t > tSue - .05) TK.stamp('SIN SUELO', W / 2, 330, 110, tSue - .05, t, -.08); };
});
// 1 — "Primero cruzas los anillos: millones de rocas de hielo… más rápido que una bala." dive through the ice rocks
const C2 = CUT(2), tAni = T(1, 'anillos'), tMill = T(1, 'millones'), tBala = T(1, 'bala');
S(C1, C2, 'RG', 'rings', (t, lt) => {
  only(RG, astro); const d = C2 - C1, k = lt / d;
  rocks.forEach((m, i) => { const u = m.userData; m.position.set(u.x + ((t * u.s * 4 + u.ph * 9) % 40) - 20, u.y, u.z); m.rotation.set(t * u.s, t * u.s * .7, u.ph); });
  const cy = lerp(9, -7, sss(0, d, lt)); astro.set(.3 + Math.sin(t * 2) * .2, cy - 2.6, -1.5, -200);
  astro.draw(Object.assign(skyPose(t), { face: t > tBala ? 'scared' : 'shock', facing: -1, look: [0, 1], blink: false, extra: helm, lean: 10, sticker: t > tMill ? 'sweat' : null }));
  E.cam(v3(Math.sin(t * .9) * 1.2, cy + 1.2, 5.5), v3(0, cy - 4, -3), 48, lerp(-10, 10, k) + shake(t, tBala, .6, .4)); lens = { focus: 6.8, blur: 7, inkFar: 400 };
  fx = (t) => { F.wind(t, .5 + .3 * ss(tMill, tBala, t), 1, 30, '230,240,255');
    if (t > tAni - .05) E.bigText('LOS ANILLOS', W / 2, 300, 120, { scale: backOut(tAni - .05, tAni + .2, t), color: '#ffffff', rot: -.03, alpha: 1 - ss(tMill + .4, tMill + .6, t) });
    if (t > tMill + .5) E.bigText('ROCAS DE HIELO', W / 2, 300, 104, { scale: backOut(tMill + .5, tMill + .7, t), color: '#bfe8ff', rot: .03, alpha: 1 - ss(tBala - .3, tBala - .1, t) });
    if (t > tBala - .1) { E.bigText('MÁS RÁPIDO', W / 2, 270, 112, { scale: backOut(tBala - .1, tBala + .15, t), color: '#ffd23f', rot: -.03 }); E.bigText('QUE UNA BALA', W / 2, 390, 104, { scale: backOut(tBala, tBala + .25, t), color: '#ff6a3a', rot: .03 }); } };
});
// 2 — "Entras a las nubes a unos 140 grados bajo cero." yellow clouds, frost crawls over him
const C3 = CUT(3), tNub = T(2, 'nubes'), t140 = T(2, '140'), tCero = T(2, 'cero');
S(C2, C3, 'CL', 'clouds', (t, lt) => {
  only(CL, astro); const d = C3 - C2; const cy = lerp(10, -2, easeOut(0, d, lt));
  astro.set(0, cy, 2, -200); const fr = ss(t140 - .3, tCero + .3, t);
  astro.draw(Object.assign(skyPose(t, 1 - fr * .8), { face: fr > .4 ? 'scared' : 'shock', facing: 1, look: [-.3, 1], blink: false, extra: (g, J) => { F.bubble(g, J); if (fr > 0) { g.save(); g.globalAlpha = fr * .7; g.fillStyle = '#e8f6ff'; const [x, y] = J.head; const r = (J.chin - y) * 1.3; g.beginPath(); g.arc(x, y, r, Math.PI * .1, Math.PI * .9); g.fill(); g.restore(); } }, sticker: fr > .5 ? 'tear' : null }));
  E.cam(v3(Math.sin(t) * .6, cy + 1.4, lerp(7.4, 5.4, easeOut(0, d, lt))), v3(0, cy + .9, 0), 42, lerp(-6, 2, easeOut(0, d, lt))); lens = { focus: lerp(7, 5, easeOut(0, d, lt)), blur: 9 };
  fx = (t) => { F.fallLines(t, .35, 24, '255,245,220'); SPK.frost(fr * .9); if (t > tNub - .05 && t < t140 - .1) E.bigText('NUBES', W / 2, 300, 140, { scale: backOut(tNub - .05, tNub + .2, t), color: '#ffe6a0', rot: -.03 });
    SPK.thermo(870, 560, 420, lerp(.6, .05, ss(t140 - .2, tCero + .2, t)), null, backOut(t140 - .3, t140, t));
    if (t > t140 - .1) E.bigText('-140 °C', W / 2 - 110, 320, 140, { scale: backOut(t140 - .1, t140 + .15, t), color: '#8fd8ff', rot: -.03, stroke: INK }); };
});
// 3 — "Te golpean vientos de casi 1.800 km/h y rayos miles de veces más potentes…" the storm
const C4 = CUT(4), tVie = T(3, 'vientos'), t1800 = T(3, '1.800'), tRay = T(3, 'rayos'), tMil = T(3, 'miles'), tPot = T(3, 'potentes');
const strikes = [tRay, tMil + .05, tPot, T(3, 'tierra')];
S(C3, C4, 'CL', 'storm', (t, lt) => {
  only(CL, astro); const d = C4 - C3; const gust = ss(tVie - .2, tVie + .3, t);
  astro.set(lerp(-.8, .8, gust) + Math.sin(t * 9) * .15 * gust, -4 + Math.sin(t * 3) * .3, 2.2, -200);
  astro.draw(Object.assign(E.flailPose(t), { face: 'scared', facing: 1, blink: false, extra: helm, lean: -25 * gust }));
  const hit = strikes.reduce((m, s) => Math.max(m, t > s ? Math.exp(-(t - s) * 6) : 0), 0);
  E.renderer.toneMappingExposure = 1.15 + hit * 1.2;
  const ax = lerp(-.8, .8, gust); E.cam(v3(ax + lerp(-1, 1, sss(0, d, lt)), -2.9, 8.2), v3(ax * .8, -3.3, 0), 40, Math.sin(t * 7) * 3 * gust + shake(t, tRay, .8, .4) + shake(t, tPot, .8, .4)); lens = { focus: 6.2, blur: 9 };
  fx = (t) => { F.wind(t, gust, 1, 46, '255,245,230');
    strikes.forEach((s, i) => { if (t > s && t < s + .35) { F.bolt(i % 2 ? 160 : 900, -40, i % 2 ? 420 : 640, 1000 + i * 60, 40 + i, 1 - (t - s) / .35, 1.2); E.flash(.55 * Math.exp(-(t - s) * 10), '220,225,255'); } });
    if (t > t1800 - .1) E.bigText('1.800 KM/H', W / 2, 300, 128, { scale: backOut(t1800 - .1, t1800 + .15, t), color: '#ffffff', rot: -.03, alpha: 1 - ss(tRay - .2, tRay, t) });
    if (t > tMil - .1) { E.bigText('RAYOS', W / 2, 270, 120, { scale: backOut(tMil - .1, tMil + .15, t), color: '#c8d4ff', rot: .03 }); E.bigText('×1000', W / 2, 400, 150, { scale: backOut(tMil, tMil + .25, t), color: '#ffd23f', rot: -.03 }); } };
});
// 4a — "Sigues cayendo, pero Saturno no tiene suelo: es gas." darkness, nothing below
const tLa = T(4, 'la'), tSue2 = T(4, 'suelo'), tGas = T(4, 'gas');
S(C4, tLa - .1, 'DP', 'deep', (t, lt) => {
  only(DP, astro); dias.forEach(d => d.visible = false); can.visible = false; const d = tLa - C4;
  astro.set(0, -lt * 1.5, 0, -200); astro.draw(Object.assign(skyPose(t, .6), { face: t > tSue2 ? 'worried' : 'sad', facing: 1, look: [0, 1], blink: bl(t, 3), extra: helm }));
  E.cam(v3(0, -lt * 1.5 + lerp(4, 2.2, easeOut(0, d, lt)), lerp(4, 6, easeOut(0, d, lt))), v3(0, -lt * 1.5 + .8, 0), 44, lerp(5, -3, easeOut(0, d, lt))); lens = { focus: 5, blur: 8, lift: '#080202' };
  fx = (t) => { const gr = ctx.createLinearGradient(0, H * .45, 0, H); gr.addColorStop(0, 'rgba(255,90,20,0)'); gr.addColorStop(1, 'rgba(255,110,30,.45)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); F.fallLines(t, .25, 20, '255,170,110'); if (t > tSue2 - .05) TK.stamp('NO HAY SUELO', W / 2, 330, 96, tSue2 - .05, t, -.06);
    if (t > tGas - .05) F.pill('SOLO GAS', W / 2, 1500, 80, '#ff8a3a', tGas - .05, t, '#ffffff', .03); };
});
// 4b — "La presión aumenta tanto que te aplastaría como una lata." a can crushed, pressure dial maxes out
const C5 = CUT(5), tPre = T(4, 'presión'), tApl = T(4, 'aplastaría'), tLat = T(4, 'lata');
S(tLa - .1, C5, 'DP', 'deep', (t, lt) => {
  only(DP); dias.forEach(d => d.visible = false); can.visible = true; const kc = easeOut(tApl, tApl + .25, t) * .7 + ss(tLat, tLat + .3, t) * .3; crush(kc);
  can.position.set(0, 0, 0); can.rotation.set(.15, t * .5, Math.sin(t * 40) * .02 * kc);
  E.cam(v3(0, .5, lerp(5.2, 4.5, easeOut(0, C5 - tLa, lt))), v3(0, -.35, 0), 40, shake(t, tApl, .7, .5)); lens = { focus: 4.6, blur: 8 };
  fx = (t) => { const p = ss(tPre, tApl + .2, t); F.gauge(W / 2, 470, 190, p, 'PRESIÓN', backOut(tPre - .2, tPre + .1, t)); if (t > tApl) F.alarm(t, .8);
    if (t > tLat - .05) TK.stamp('¡CRUNCH!', W / 2, 1480, 100, tLat - .05, t, .08); };
});
// 5 — "Y más abajo, los científicos creen que llueven diamantes." diamond rain in the dark, he stares in awe
const C6 = CUT(6), tCie = T(5, 'científicos'), tDia = T(5, 'diamantes');
S(C5, C6, 'DP', 'diam', (t, lt) => {
  only(DP, astro); can.visible = false; const rain = ss(C5, tDia, t) * .6 + .4;
  dias.forEach((d, i) => { const u = d.userData; d.visible = i < 70 * rain; d.position.set(u.x, ((u.y0 - t * u.sp) % 20 + 20) % 20 - 6, u.z); d.rotation.set(t * 2 + u.ph, t * 3, 0); });
  astro.set(0, 0, 1.6, -200); astro.draw(Object.assign(skyPose(t, .2), { face: 'shock', facing: 1, look: [-.5, -1], headTilt: -8, blink: false, extra: helm, sticker: t > tDia ? 'sparkle' : null, stickerK: backOut(tDia, tDia + .3, t) }));
  E.cam(v3(lerp(1.5, -.5, sss(0, C6 - C5, lt)), 1.2, lerp(6.8, 5.6, easeOut(0, C6 - C5, lt))), v3(0, 1.2, 0), 42, lerp(-3, 3, sss(0, C6 - C5, lt))); lens = { focus: 5, blur: 9 };
  fx = (t) => { E.srand(3); for (let i = 0; i < 18; i++) { const x = E.rr(60, W - 60), y = E.rr(150, 1100), ph = E.rr(0, 6); F.spark(x, y, 30 + 20 * Math.sin(t * 5 + ph), (.5 + .5 * Math.sin(t * 4 + ph)) * rain, '#cfe8ff'); }
    if (t > tCie - .05 && t < tDia - .05) F.pill('LOS CIENTÍFICOS CREEN…', W / 2, 300, 62, '#3a6ad8', tCie - .05, t);
    if (t > tDia - .05) { E.bigText('LLUEVEN', W / 2, 260, 118, { scale: backOut(tDia - .05, tDia + .15, t), color: '#ffffff', rot: -.03 }); E.bigText('DIAMANTES', W / 2, 390, 128, { scale: backOut(tDia + .05, tDia + .3, t), color: '#8fe0ff', rot: .03 }); } };
});
// 6 — "Nadie sabría jamás que estuviste ahí. ¿Saltarías?" Saturn alone in the silence, the empty ship
const tNad = T(6, 'nadie'), tQue = T(6, 'saltarías');
S(C6, END, 'SP', 'space', (t, lt) => {
  only(SP); ship.scale.setScalar(.5); ship.position.set(-8, 6, 12); ship.rotation.set(0, .3, -.1); ship.userData.flame.scale.setScalar(.01); SAT.G.rotation.y = t * .02;
  const k = easeOut(0, END - C6, lt); E.cam(v3(lerp(-2, 2, k), lerp(4, 2, k), lerp(20, 36, k)), v3(0, -3, -60), 42, lerp(-2, 2, k)); lens = { focus: 80, blur: 0, inkFar: 900 };
  fx = (t) => { if (t > tNad - .05 && t < tQue - .2) { E.bigText('NADIE', W / 2, 300, 110, { scale: backOut(tNad - .05, tNad + .2, t), color: '#ffffff', rot: -.03 }); E.bigText('LO SABRÍA', W / 2, 420, 100, { scale: backOut(tNad + .2, tNad + .45, t), color: '#cfd8ff', rot: .03 }); }
    if (t > tQue - .1) E.bigText('¿SALTARÍAS?', W / 2, 360, 140, { scale: backOut(tQue - .1, tQue + .2, t), color: '#ffd23f', rot: -.02 }); TK.blackout(ss(END - .4, END, t)); };
});

E.run({
  duration: END, sets: { SP, RG, CL, DP }, shots, words: WD,
  render: (t, shot) => { E.aimSun(SUNC[shot.set] || v3(0, 0, 0), 50); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.4, push: .05, kick: .14 }, xfade: 4 / 30,
});
