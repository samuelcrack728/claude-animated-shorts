// ¿QUÉ PASARÍA SI LA TIERRA TUVIERA ANILLOS COMO SATURNO? (versión 2) — guion del usuario (2026-12-20), cartoon 3D, cuerpo v2,
// cámara y grado RicksClips medidos (encuadre keep), narrador Jorge, 60 fps. Pueblo latinoamericano con el arco gigante en el
// cielo (Colombia/México), playa en el ecuador con el anillo visto de canto (una línea finita), la Tierra con anillos desde el
// espacio (luz reflejada, sombra), noche plateada sin linternas y ciudad nevada bajo la sombra. Protagonista: el chico del hoodie.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as Q from './quekit.js';
import * as HK from './histkit.js';
import * as SPK from './space.js';
import * as C from './cosmos.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
const { T, CUT, SEG, END, WD } = await K.timing('anillos2');

const ringPaint = (bright = 1) => (g, w, h) => { for (let x = 0; x < w; x++) { const f = x / w; const a = (.45 + .4 * Math.sin(f * 70) * Math.sin(f * 19) + .15 * Math.sin(f * 230)) * (f < .04 || f > .97 ? 0 : 1) * (f > .55 && f < .6 ? .15 : 1);
  const c = 215 + 35 * Math.sin(f * 40); g.fillStyle = `rgba(${c * bright | 0},${(c - 15) * bright | 0},${(c - 40) * bright | 0},${clamp(a)})`; g.fillRect(x, 0, 1, h); } };
// ---------- SPACE: Earth with rings ----------
const SP = new THREE.Group(); SP.add(C.deepSky(7, { galaxies: 18 }));
const earth = SPK.makeEarth(6); const EG = new THREE.Group(); EG.add(earth.G); SP.add(EG);
const ring = F.ringMesh(8, 15.5, ringPaint(1)); ring.material.emissive = new THREE.Color('#ffffff'); ring.material.emissiveMap = ring.material.map; ring.material.emissiveIntensity = .55; ring.rotation.x = -Math.PI / 2; EG.add(ring);
const equator = new THREE.Mesh(new THREE.TorusGeometry(6.04, .045, 8, 128), new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0, toneMapped: false })); equator.rotation.x = Math.PI / 2; EG.add(equator);
const shadowBand = new THREE.Mesh(new THREE.SphereGeometry(6.05, 64, 32, 0, Math.PI * 2, Math.PI * .56, Math.PI * .12), new THREE.MeshBasicMaterial({ color: '#000010', transparent: true, opacity: 0, depthWrite: false })); EG.add(shadowBand);
EG.rotation.set(.38, 0, -.3);
const sun = SPK.makeSun(4); (sun.G ?? sun).position.set(-90, 20, -60); SP.add(sun.G ?? sun);
// ---------- sky arc for a city (same street layout for every kind: look down the street toward -x) ----------
const skyArc = (G, bright = 1) => { const geo = new THREE.RingGeometry(700, 760, 256, 1); const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)); uv.setXY(i, (r - 700) / 60, .5); }
  const x = TK.canvasTex(1024, 4, ringPaint(bright)); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: x.t, transparent: true, side: THREE.DoubleSide, toneMapped: false, fog: false, depthWrite: false, opacity: 1 }));
  m.position.set(-520, -330, 0); m.rotation.set(0, Math.PI / 2 - .25, .1); m.renderOrder = -1; G.add(m); return m; };
// pueblo (Colombia / México): the giant arc
const PU = TK.city({ kind: 'pueblo', seed: 11 }); const PG = PU.G; const arcP = skyArc(PG);
const homeP = PU.blds.filter(b => b.side < 0).sort((a, b) => Math.abs(a.x) - Math.abs(b.x))[0]; const HX = homeP ? homeP.x : 0;
// playa on the equator: the ring seen edge-on — a thin bright line straight overhead
const PL = TK.city({ kind: 'playa', seed: 5 }); const LG = PL.G;
const line = new THREE.Mesh(new THREE.PlaneGeometry(4000, 7), new THREE.MeshBasicMaterial({ color: '#fff4d8', toneMapped: false, fog: false, side: THREE.DoubleSide, transparent: true, depthWrite: false }));
line.rotation.set(Math.PI / 2, 0, Math.PI / 2 - .3); line.position.set(-60, 420, 0); line.renderOrder = -1; LG.add(line);
// nieve: winter under the ring's shadow (dim arc)
const NI = TK.city({ kind: 'nieve', seed: 8 }); const NG = NI.G; const arcN = skyArc(NG, .55); arcN.material.opacity = .6;
const SW = -5.8, SY = .25;

// ---------- cast ----------
const yo = new Toon({ shirt: '#2a8ae0', pants: '#2a2f3a', outfit: 'hoodie', hair: { color: '#3a2212', style: 'quiff' }, backpack: '#ffd23f', seed: 3 });
const yoW = new Toon({ shirt: '#2a8ae0', pants: '#2a2f3a', outfit: 'puffer', scarf: '#e8453c', hair: { color: '#3a2212', style: 'quiff' }, hat: 'pompom', hatColor: '#e8453c', seed: 3 });
const LK = castLooks('anillos2', [{ g: 'f', hat: 0 }, { g: 'm', hat: 1 }, { g: 'f', age: 'old' }, { g: 'm', age: 'kid' }, { g: 'm' }, { g: 'f', hat: 1 }]);
const SH = ['#ff5fa2', '#f2c230', '#8a5a2a', '#3fb39b', '#7a3fd8', '#e8453c'];
const P = LK.map((lk, i) => new Toon({ shirt: SH[i], pants: ['#2a3a6a', '#3a2a3a', '#2a2f3a'][i % 3], build: i === 3 ? 'kid' : 'adult', seed: 160 + i, ...lk }));
const PW = [0, 3].map(i => new Toon({ shirt: SH[i], pants: '#2a2f3a', build: i === 3 ? 'kid' : 'adult', seed: 160 + i, ...LK[i], outfit: 'puffer', hat: 'beanie', hatColor: ['#3a7fd8', '#ffd23f'][i ? 1 : 0] }));
const cast = [yo, yoW, ...P, ...PW];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const hd = Q.headTop, bl = (t, s = 0) => E.blinkAt(t, s);
const UP = { look: [.2, -1] };

const ENV = {
  space: { skyTop: '#02030a', skyBot: '#050714', fog: null, hemiSky: '#8090d0', hemiGround: '#101020', hemiI: .5, sunI: 3.0, sunColor: '#fff0d8', sunDir: [-1, .3, .5], exposure: 1.05, tint: '#ffffff', sky: false },
  day: { ...PU.env, day: true },
  beach: { ...PL.env, day: true },
  dusk: { ...PU.env, skyTop: '#2a3a8a', skyBot: '#ffa070', fog: ['#f0a080', 60, 240], hemiSky: '#ffc8a0', hemiGround: '#5a3a40', hemiI: 1.0, sunI: 1.8, sunColor: '#ffb070', sunDir: [-.8, .35, .4], exposure: 1.1, tint: '#fff0e4' },
  silver: { ...PU.env, skyTop: '#0a1430', skyBot: '#5a6a90', fog: ['#4a5a80', 50, 220], hemiSky: '#d8e4ff', hemiGround: '#3a4050', hemiI: 1.05, sunI: 1.4, sunColor: '#dfe8ff', sunDir: [.3, .9, .5], exposure: 1.15, tint: '#e8eeff' },
  shadow: { ...PU.env, skyTop: '#3a4250', skyBot: '#8a94a0', fog: ['#9aa4b0', 40, 200], hemiSky: '#b8c4d4', hemiGround: '#4a4a50', hemiI: .9, sunI: .5, sunColor: '#c8d4e8', exposure: 1.05, tint: '#e4ecf8' },
  winter: { ...NI.env, skyTop: '#4a5468', skyBot: '#c8d0da', fog: ['#cfd6de', 30, 160], hemiSky: '#e0e8f4', hemiGround: '#7a7a80', hemiI: 1.0, sunI: .45, sunColor: '#d0daf0', exposure: 1.05, tint: '#e8eef8' },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => E.cam(p, l, fov, roll);
const scam = (p, l, fov = 44) => E.cam(l.clone().add(p.clone().sub(l).multiplyScalar(1.45)), l, fov, 0);
const space = (t, ringK = 1, shade = 0, eq = 0) => { only(SP); earth.planet.rotation.y = t * .08; earth.clouds.rotation.y = t * .1; ring.scale.setScalar(Math.max(.001, ringK)); ring.material.opacity = clamp(ringK); shadowBand.material.opacity = .55 * shade; equator.material.opacity = eq; };
// little two-panel comparison card: equator (thin line) vs north/south (big arc)
const compare = (t, t0, hi) => { if (t < t0) return; const k = backOut(t0, t0 + .3, t); ctx.save(); ctx.translate(W / 2, 560); ctx.scale(k, k);
  for (const [i, lab, col] of [[-1, 'ECUADOR', '#3a9ad8'], [1, 'NORTE / SUR', '#ff7a1a']]) { const x = i * 235; ctx.save(); ctx.translate(x, 0); E.roundRect(-215, -170, 430, 340, 30); const gr = ctx.createLinearGradient(0, -170, 0, 170); gr.addColorStop(0, '#2a6ad8'); gr.addColorStop(1, '#bfe4ff'); ctx.fillStyle = gr; ctx.fill();
    ctx.save(); E.roundRect(-215, -170, 430, 340, 30); ctx.clip(); ctx.fillStyle = '#6a8a5a'; ctx.fillRect(-215, 90, 430, 80); ctx.strokeStyle = '#fff4d8'; ctx.lineCap = 'round';
    if (i < 0) { ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, -170); ctx.lineTo(0, 90); ctx.stroke(); } else { ctx.lineWidth = 34; ctx.beginPath(); ctx.ellipse(0, 90, 190, 230, 0, Math.PI, 0); ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(200,170,120,.8)'; ctx.stroke(); }
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 120, 14, 0, 7); ctx.fill(); ctx.restore();
    ctx.lineWidth = 10; ctx.strokeStyle = hi === i ? '#ffd23f' : INK; E.roundRect(-215, -170, 430, 340, 30); ctx.stroke(); TK.text(ctx, lab, 0, 215, 46, '#ffffff', { stroke: 9 }); ctx.restore(); }
  ctx.restore(); };
const thinLineGlow = (a) => { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, 'rgba(255,240,200,0)'); gr.addColorStop(.5, `rgba(255,240,200,${.35 * a})`); gr.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.restore(); };

// ===================== SHOTS =====================
// 0 — "Mira arriba…" street level in the pueblo: the boy stops, tilts his head up
S(0, CUT(1), 'PG', 'day', (t) => {
  only(PG, yo, P[0]); arcP.material.opacity = 1; yo.set(HX + .4, SY, SW + .9); yo.draw({ face: t > .5 ? 'awe' : 'smile', facing: -1, ...(t > .4 ? UP : {}), blink: bl(t), t });
  P[0].set(HX + 1.5 - (t * .5), SY, SW + .4); P[0].draw({ face: 'happy', facing: -1, ...E.walkPose(t), t });
  cam(v3(HX + 3.4, 1.5, -1.8), v3(HX + .7, 1.5, SW + .6), 46); lens = { focus: 3.4, blur: 7 };
  fx = (t) => { const [x, y] = hd(yo, .1); TK.sticker('!', x + 160, y - 40, 130, '#ffd23f', .55, t, .1); F.pill('MIRA ARRIBA', W / 2, 330, 70, '#3a7fd8', .05, t); };
});
// 1a — "¡y hay un anillo gigante" POV straight up the street: the arc sweeps across the whole sky
const tAni = T(1, 'anillo'), tGig = T(1, 'gigante'), tCie = T(1, 'cielo!');
S(CUT(1), tCie - .2, 'PG', 'day', (t) => {
  only(PG); arcP.material.opacity = ss(CUT(1), CUT(1) + .25, t); const k = easeOut(CUT(1), tCie, t); cam(v3(HX + 2, 1.6, -3), v3(HX - 40, lerp(12, 22, k), -3), 62); lens = { focus: 80, blur: 0 };
  fx = (t) => { TK.stamp('GIGANTE', W / 2, 1480, 130, tGig, t, -.06, '#ff7a1a'); if (t > tAni) for (let i = 0; i < 6; i++) F.spark(160 + i * 160, 700 - Math.sin(i * .6) * 220, 26 + 14 * Math.sin(t * 9 + i), .9); };
});
// 1b — "atravesando el cielo!" wide: the whole plaza looks up, pointing along the arc
S(tCie - .2, CUT(2), 'PG', 'day', (t) => {
  only(PG, yo, P[1], P[2], P[3]); arcP.material.opacity = 1;
  [[yo, 0, 0, 'awe'], [P[1], 1.0, .5, 'shock'], [P[2], -1.0, .2, 'awe'], [P[3], .5, -.4, 'grin']].forEach(([c, dx, dz, f], i) => { c.set(HX + 1.6 + dx, SY, SW + .7 + dz); c.draw({ face: f, facing: i % 2 ? -1 : 1, ...UP, ...(i === 3 ? { armL: [165, 0] } : {}), blink: bl(t, i), t }); });
  const k = easeOut(tCie - .2, CUT(2), t); cam(v3(HX + 7, 1.1, -2.2), v3(HX - 25, lerp(8, 12, k), -3.5 + k * 2), 64); lens = { focus: 6, blur: 2 };
  fx = (t) => F.pill('DE LADO A LADO', W / 2, 330, 62, '#1a1a22', tCie - .1, t);
});
// 2a — "Si la Tierra tuviera anillos," the Earth from space: rings sweep in
const tTie = T(2, 'tierra'), tEst = T(2, 'estarían'), tEcu = T(2, 'ecuador.');
S(CUT(2), tEst - .1, 'SP', 'space', (t) => {
  space(t, easeOut(T(2, 'anillos,') - .3, T(2, 'anillos,') + .5, t)); const k = easeOut(CUT(2), tEst, t); scam(v3(lerp(-10, -14, k), lerp(14, 12, k), lerp(46, 42, k)), v3(0, -1, 0), 44); lens = { focus: 44, blur: 0 };
  fx = (t) => F.pill('LA TIERRA', W / 2, 1460, 64, '#1f7fd8', tTie, t);
});
// 2b — "estarían sobre el ecuador." the equator lights up gold under the ring plane
S(tEst - .1, CUT(3), 'SP', 'space', (t) => {
  space(t, 1, 0, ss(tEcu - .3, tEcu, t)); scam(v3(4, 3, 30), v3(0, -.6, 0), 44); lens = { focus: 30, blur: 0 };
  fx = (t) => { const [x, y] = TK.toScreen(5.5, -.4, 3.5); F.pulse(x, y, t, tEcu, '255,210,60', 10, 80); F.pill('ECUADOR', x - 120, y + 110, 60, '#f2c230', tEcu - .1, t, INK); };
});
// 3 — "Y según dónde vivas, los verías distinto." the planet turns; three pins pop (equator, north, south)
const tViv = T(3, 'vivas,'), tDis = T(3, 'distinto.');
S(CUT(3), CUT(4), 'SP', 'space', (t) => {
  space(t, 1, 0, .8); const k = easeOut(CUT(3), CUT(4), t); scam(v3(lerp(8, 4, k), lerp(5, 2, k), lerp(28, 24, k)), v3(0, -.5, 0), 46); lens = { focus: 26, blur: 0 };
  fx = (t) => { [[5.3, -.3, 3.2, '#f2c230'], [4.4, 2.8, 3.4, '#ff7a1a'], [4.6, -3.2, 3.0, '#3fb39b']].forEach(([x, y, z, c], i) => { const [sx, sy] = TK.toScreen(x, y, z); const s = backOut(tViv + i * .15, tViv + .25 + i * .15, t); if (s <= 0) return; ctx.save(); ctx.translate(sx, sy); ctx.scale(s, s); ctx.beginPath(); ctx.arc(0, -60, 34, 0, 7); ctx.moveTo(-26, -40); ctx.lineTo(0, 0); ctx.lineTo(26, -40); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(0, -60, 12, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); });
    TK.stamp('DISTINTO', W / 2, 330, 120, tDis - .1, t, -.06, '#7a3ad8'); };
});
// 4a — "En el ecuador verías" the beach on the equator, palms, the boy looks straight up
const tLin = T(4, 'línea'), tDel = T(4, 'delgada.');
S(CUT(4), tLin - .1, 'LG', 'beach', (t) => {
  only(LG, yo, P[4]); yo.set(0, 0, -13); yo.draw({ face: 'think', facing: 1, ...UP, armR: [-140, 60], blink: bl(t), t }); P[4].set(1.0, 0, -12.6); P[4].draw({ face: 'smile', facing: -1, ...UP, t });
  const k = easeOut(CUT(4), tLin, t); cam(v3(lerp(2.6, 2.0, k), 1.0, -8.6), v3(.4, 2.2, -13), 50); lens = { focus: 4.6, blur: 6 };
  fx = (t) => F.pill('ECUADOR', W / 2, 330, 72, '#3a9ad8', CUT(4) + .1, t);
});
// 4b — "solo una línea delgada." POV straight up: a hair-thin bright line through the zenith
S(tLin - .1, CUT(5), 'LG', 'beach', (t) => {
  only(LG); const k = easeOut(tLin - .1, CUT(5), t); cam(v3(0, 1.6, -13), v3(-.6, 60, -13 + lerp(-8, -4, k)), 64, .3 * k); lens = { focus: 60, blur: 0 };
  fx = (t) => { thinLineGlow(.6); TK.stamp('SOLO UNA LÍNEA', W / 2, 1480, 100, tDel - .2, t, -.06, '#3a9ad8'); };
});
// 5 — "Pero un poco más al norte o al sur…" space: arrows slide north and south from the equator
const tNor = T(5, 'norte'), tSur = T(5, 'sur…');
S(CUT(5), CUT(6), 'SP', 'space', (t) => {
  space(t, 1, 0, .8); scam(v3(5, 1.5, 25), v3(0, -.4, 0), 46); lens = { focus: 25, blur: 0 };
  fx = (t) => { const [x, y] = TK.toScreen(5.4, -.3, 3.3); for (const [d, t0, lab, c] of [[-1, tNor, 'NORTE', '#ff7a1a'], [1, tSur, 'SUR', '#3fb39b']]) { const k = easeOut(t0 - .15, t0 + .25, t); if (k <= 0) continue; const ey = y + d * 300 * k; ctx.save(); ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, ey); ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = c; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 30, ey - d * 10); ctx.lineTo(x, ey + d * 40); ctx.lineTo(x + 30, ey - d * 10); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); F.pill(lab, x - 170, ey, 54, c, t0, t, '#fff'); } };
});
// 6a — "tendrías un arco gigante" back in the pueblo: the arc towers over the rooftops
const tArc = T(6, 'arco'), tCiu = T(6, 'ciudad.');
S(CUT(6), tCiu - .3, 'PG', 'day', (t) => {
  only(PG, yo, P[0], P[1]); arcP.material.opacity = 1; yo.set(HX + 1.2, SY, SW + .5); yo.draw({ face: 'grin', facing: -1, ...UP, armL: [165, 0], t }); P[0].set(HX + 2.1, SY, SW + 1.0); P[0].draw({ face: 'awe', facing: -1, ...UP, t }); P[1].set(HX + .4, SY, SW + .9); P[1].draw({ face: 'shock', facing: 1, ...UP, t });
  const k = easeOut(CUT(6), tCiu, t); cam(v3(HX + 7, 1.1, -2.2), v3(HX - 25, lerp(8, 13, k), -3.5 + k), 64); lens = { focus: 6, blur: 1 };
  fx = (t) => TK.stamp('ARCO GIGANTE', W / 2, 330, 104, tArc, t, -.05, '#ff7a1a');
});
// 6b — "encima de tu ciudad." comparison card: equator line vs northern arc
S(tCiu - .3, CUT(7), 'PG', 'day', (t) => {
  only(PG, yo); arcP.material.opacity = 1; yo.set(HX + 1.2, SY, SW + .5); yo.draw({ face: 'happy', facing: -1, ...UP, t });
  cam(v3(HX + 7, 1.3, -2.2), v3(HX - 25, 10, -3.5), 62); lens = { focus: 6, blur: 3 };
  fx = (t) => { ctx.fillStyle = 'rgba(10,20,40,.25)'; ctx.fillRect(0, 0, W, H); compare(t, tCiu - .3, 1); };
});
// 7 — "De noche el anillo reflejaría la luz del Sol." space: sunlight bounces off the ring onto the night side
const tRef = T(7, 'reflejaría'), tSol = T(7, 'sol.');
S(CUT(7), CUT(8), 'SP', 'space', (t) => {
  space(t, 1); scam(v3(-6, 8, 34), v3(0, -1, 0), 44); lens = { focus: 34, blur: 0 };
  fx = (t) => { const [rx, ry] = TK.toScreen(-11, 0, 3), [ex, ey] = TK.toScreen(3, 0, 4); SPK.photons(0, 300, rx, ry, t, ss(CUT(7), tRef, t)); SPK.photons(rx, ry, ex, ey, t, ss(tRef, tRef + .4, t)); F.pill('LUZ DEL SOL', 240, 260, 50, '#ffb020', CUT(7) + .2, t, INK); TK.sticker('REFLEJO', W / 2, 1460, 100, '#dfe8ff', tRef + .2, t, -.05); };
});
// 8 — "Las noches serían mucho más claras." silver night: people walk without flashlights; the pueblo glows
const tCla = T(8, 'claras.');
S(CUT(8), CUT(9), 'PG', 'silver', (t) => {
  only(PG, yo, P[2], P[5]); arcP.material.opacity = 1.2; yo.set(HX + .4 + (t - CUT(8)) * .5, SY, SW + .5); yo.draw({ face: 'blissful', facing: 1, ...E.walkPose(t), t });
  P[2].set(HX + 1.6 + (t - CUT(8)) * .4, SY, SW + 1.1); P[2].draw({ face: 'smile', facing: 1, ...E.walkPose(t + .4), t }); P[5].set(HX - .8 + (t - CUT(8)) * .5, SY, SW + .9); P[5].draw({ face: 'cool', facing: 1, ...E.walkPose(t + .2), t });
  const k = easeOut(CUT(8), CUT(9), t); cam(v3(HX + lerp(4.4, 5.2, k), 1.6, -1.8), v3(HX + .8, 1.7, SW + .7), 54); lens = { focus: 4.8, blur: 5 };
  fx = (t) => { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(200,215,255,.35)'; ctx.fillRect(0, 0, W, H); ctx.restore(); TK.sticker('🔦', 220, 560, 110, '#ffffff', CUT(8) + .3, t, 0); HK.noSign(220, 560, 90, backOut(CUT(8) + .5, CUT(8) + .75, t)); TK.stamp('NOCHES CLARAS', W / 2, 330, 100, tCla - .3, t, -.06, '#8a9ab8'); };
});
// 9 — "Pero cuidado:" the smile drops; the light dims
S(CUT(9), CUT(10), 'PG', 'shadow', (t) => {
  only(PG, yo); arcP.material.opacity = .8; yo.set(HX, SY, SW + .4); yo.draw({ face: 'worried', facing: 1, look: [.4, -.4], armL: [10, 10], armR: [-10, -10], t });
  const k = easeOut(CUT(9), CUT(10), t); cam(v3(lerp(HX + 2.2, HX + 1.6, k), 1.85, -3.4), v3(HX, 1.45, SW + .4), 42); lens = { focus: 2.6, blur: 10 };
  fx = (t) => { TK.stamp('¡CUIDADO!', W / 2, 330, 130, CUT(9) + .1, t, -.06, '#e0261c'); E.vignette(.5); };
});
// 10 — "el anillo proyectaría sombra sobre una parte del planeta." the shadow band creeps across the Earth
const tSom = T(10, 'sombra'), tPla = T(10, 'planeta.');
S(CUT(10), CUT(11), 'SP', 'space', (t) => {
  space(t, 1, ss(tSom - .2, tPla, t)); const k = easeOut(CUT(10), CUT(11), t); scam(v3(lerp(5, 3, k), 2, lerp(25, 22, k)), v3(0, -1.5, 0), 44); lens = { focus: 23, blur: 0 };
  fx = (t) => { const [x, y] = TK.toScreen(0, -4.2, 5); F.pill('SOMBRA', x, y, 64, '#141a3a', tSom, t); TK.sticker('☀', 180, 330, 110, '#ffd23f', CUT(10), t, 0); };
});
// 11 — "Algunas ciudades tendrían inviernos mucho más fríos." snowy city in the shade: puffer jackets, thermometer plunges
const tInv = T(11, 'inviernos'), tFri = T(11, 'fríos.');
S(CUT(11), CUT(12), 'NG', 'winter', (t) => {
  only(NG, yoW, PW[0], PW[1]); yoW.set(0, SY, SW + .4); yoW.draw({ face: 'frozen', facing: 1, armL: [40, -110], armR: [-40, 110], sticker: 'shiver', stickerK: 1, t });
  PW[0].set(-1.0, SY, SW + .8); PW[0].draw({ face: 'frozen', facing: 1, sticker: 'shiver', stickerK: 1, t }); PW[1].set(.9, SY, SW + .9); PW[1].draw({ face: 'sad', facing: -1, sticker: 'shiver', stickerK: 1, t });
  const k = easeOut(CUT(11), CUT(12), t); cam(v3(lerp(2.6, 2.0, k), 1.5, -1.6), v3(0, 1.4, SW + .6), 50); lens = { focus: 4.4, blur: 6 };
  fx = (t) => { SPK.snow(t, 1); ctx.fillStyle = 'rgba(20,30,60,.18)'; ctx.fillRect(0, 0, W, H); SPK.thermo(W - 230, 600, 380, 1 - .85 * ss(CUT(11), tFri + .3, t), '-20°C', 1); TK.stamp('MÁS FRÍO', W / 2 - 80, 330, 110, tInv, t, -.06, '#3a9ad8'); };
});
// 12 — "¿Te gustaría ver esto desde tu casa?" sunset, the boy on his doorstep, mouth wide open at the blazing arc
const tCas = T(12, 'casa?');
S(CUT(12), CUT(13), 'PG', 'dusk', (t) => {
  only(PG, yo); arcP.material.opacity = 1.15; yo.set(HX + 1.0, SY, SW + .5); yo.draw({ face: 'awe', facing: -1, ...UP, mouthOpen: 1, t });
  const k = easeOut(CUT(12), END, t); cam(v3(HX + lerp(4.0, 4.6, k), lerp(1.0, 1.2, k), SW + 1.2), v3(HX - 25, lerp(7, 8.5, k), SW - .4), 60); lens = { focus: 3.4, blur: 3 };
  fx = (t) => E.bigText('¿DESDE TU CASA?', W / 2, 330, 96, { color: '#ffd23f', stroke: INK, scale: backOut(tCas - .3, tCas, t), rot: -.03 });
});
// 13 — "Sí o no, en comentarios." the arc at dusk, SÍ / NO buttons and comment arrow
S(CUT(13), END, 'PG', 'dusk', (t) => {
  only(PG, yo); arcP.material.opacity = 1.15; yo.set(HX + 1.0, SY, SW + .5); yo.draw({ face: 'grin', facing: -1, ...UP, t });
  const k = easeOut(CUT(12), END, t); cam(v3(HX + lerp(4.0, 4.6, k), lerp(1.0, 1.2, k), SW + 1.2), v3(HX - 25, lerp(7, 8.5, k), SW - .4), 60); lens = { focus: 3.4, blur: 3 };
  fx = (t) => { for (const [x, s, c, t0] of [[300, 'SÍ', '#1fa84a', T(13, 'sí')], [W - 300, 'NO', '#e8263a', T(13, 'no,')]]) { const q = backOut(t0 - .1, t0 + .15, t); if (q <= 0) continue; ctx.save(); ctx.translate(x, 380); ctx.scale(q, q); E.roundRect(-160, -80, 320, 160, 70); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); TK.text(ctx, s, 0, 6, 100, '#ffffff', { stroke: 10 }); ctx.restore(); }
    HK.commentCTA('EN COMENTARIOS', T(13, 'comentarios.') - .2, t, 1470); TK.blackout(ss(END - .4, END, t)); };
});

E.run({
  duration: END, sets: { SP, PG, LG, NG }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 30); L.cine(shot.env.day ? L.RICKS_DAY : L.RICKS); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: true }, xfade: 3 / 30,
});
