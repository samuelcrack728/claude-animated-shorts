// ¿QUÉ PASARÍA SI LA TIERRA TUVIERA ANILLOS COMO SATURNO? — guion del usuario (2026-12-14), cartoon 3D, cuerpo v2 con
// ropa variada (castLooks), cámara y grado RicksClips medidos, narrador Jorge, 60 fps. Espacio (la Tierra con anillos,
// la luz reflejada, la sombra), calle colonial latinoamericana con el arco de luz cruzando el cielo de día, de noche
// plateada, en el invierno bajo la sombra y con pedazos de roca y hielo cayendo como meteoritos.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as SPK from './space.js';
import * as C from './cosmos.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
const { T, CUT, SEG, END, WD } = await K.timing('anillos');

const ringPaint = (bright = 1) => (g, w, h) => { for (let x = 0; x < w; x++) { const f = x / w; const a = (.45 + .4 * Math.sin(f * 70) * Math.sin(f * 19) + .15 * Math.sin(f * 230)) * (f < .04 || f > .97 ? 0 : 1) * (f > .55 && f < .6 ? .15 : 1);
  const c = 215 + 35 * Math.sin(f * 40); g.fillStyle = `rgba(${c * bright | 0},${(c - 15) * bright | 0},${(c - 40) * bright | 0},${clamp(a)})`; g.fillRect(x, 0, 1, h); } };
// ---------- SPACE: Earth with rings ----------
const SP = new THREE.Group(); SP.add(C.deepSky(7, { galaxies: 18 }));
const earth = SPK.makeEarth(6); const EG = new THREE.Group(); EG.add(earth.G); SP.add(EG);
const ring = F.ringMesh(8, 15.5, ringPaint(1)); ring.rotation.x = -Math.PI / 2; EG.add(ring);
const shadowBand = new THREE.Mesh(new THREE.SphereGeometry(6.05, 64, 32, 0, Math.PI * 2, Math.PI * .56, Math.PI * .12), new THREE.MeshBasicMaterial({ color: '#000010', transparent: true, opacity: 0, depthWrite: false })); EG.add(shadowBand);
EG.rotation.set(.38, 0, -.3);
const sun = SPK.makeSun(4); sun.G ? sun.G.position.set(-90, 20, -60) : sun.position?.set(-90, 20, -60); SP.add(sun.G ?? sun);
// ---------- CITY (colonial): the ring across the sky ----------
const CE = TK.city({ kind: 'colonial', seed: 7 }); const CT = CE.G;
const skyRing = (() => { const geo = new THREE.RingGeometry(700, 760, 256, 1); const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)); uv.setXY(i, (r - 700) / 60, .5); }
  const x = TK.canvasTex(1024, 4, ringPaint(1)); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: x.t, transparent: true, side: THREE.DoubleSide, toneMapped: false, fog: false, depthWrite: false, opacity: 1 }));
  m.position.set(-520, -330, 0); m.rotation.set(0, Math.PI / 2 - .25, .1); m.renderOrder = -1; CT.add(m); return m; })();
const home = CE.blds.filter(b => b.side < 0).sort((a, b) => Math.abs(a.x) - Math.abs(b.x))[0]; const HX = home.x;
const SW = -5.8, SY = .25;
// meteors: rocks + ice chunks with glowing trails
const meteors = []; E.srand(12); for (let i = 0; i < 8; i++) { const m = L.rockMass(E.rr(.5, 1.1), i % 2 ? '#d8f0ff' : '#8a7a6a', i % 2 ? 'grain' : 'rockStrata', { rough: .25 }); m.userData = { x0: E.rr(-150, -50), z0: E.rr(-30, 10), d: E.rr(0, 2.2), v: E.rr(.8, 1.2) }; CT.add(m); meteors.push(m); }
const fire = new THREE.PointLight('#ff8a3a', 0, 30, 1.2); CT.add(fire);
const crater = L.pmesh(new THREE.CircleGeometry(1.8, 32), L.paint('#3a2a20', 'gravel'), false); crater.rotation.x = -Math.PI / 2; crater.position.set(HX - 6, .05, -1); CT.add(crater);
const meteorsAt = (t, t0, on) => { meteors.forEach((m, i) => { const u = m.userData, k = (t - t0 - u.d) * .55 * u.v; m.visible = on && k > 0 && k < 1; if (!m.visible) return; m.position.set(u.x0 + k * 40, lerp(140, 0, k), u.z0 + k * 3); m.rotation.set(t * 2, t * 3, 0); }); };
const trails = (t) => meteors.forEach(m => { if (!m.visible) return; const [x, y] = TK.toScreen(m.position.x, m.position.y, m.position.z); if (y < -100 || y > H) return;
  const gr = ctx.createLinearGradient(x, y, x - 220, y - 300); gr.addColorStop(0, 'rgba(255,220,140,.95)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); ctx.save(); ctx.strokeStyle = gr; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 220, y - 300); ctx.stroke(); ctx.restore(); });

// ---------- cast ----------
const LK = castLooks('anillos', [{ g: 'f', hat: 0 }, { g: 'm', hat: 1 }, { g: 'm', age: 'kid' }, { g: 'f', age: 'old' }, 'm', { g: 'f', hat: 1 }]);
const SH = ['#ff5fa2', '#1f7fd8', '#f2c230', '#8a5a2a', '#3fb39b', '#7a3fd8'];
const P = LK.map((lk, i) => new Toon({ shirt: SH[i], pants: ['#2a3a6a', '#3a2a3a', '#2a2f3a'][i % 3], build: i === 2 ? 'kid' : 'adult', seed: 60 + i, ...lk }));
const yo = P[0], yoW = new Toon({ shirt: '#ff5fa2', pants: '#2a3a6a', seed: 60, ...LK[0], outfit: 'puffer', scarf: '#ffd23f' }), kidW = new Toon({ shirt: '#f2c230', pants: '#2a2f3a', build: 'kid', seed: 62, ...LK[2], outfit: 'puffer' });
const cast = [...P, yoW, kidW];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const hd = Q.headTop, bl = (t, s = 0) => E.blinkAt(t, s);
const UP = { look: [.2, -1] };
const flail = (t) => ({ armL: [150 + Math.sin(t * 17) * 25, 30], armR: [-150 - Math.sin(t * 15) * 25, -30] });

const ENV = {
  space: { skyTop: '#02030a', skyBot: '#050714', fog: null, hemiSky: '#8090d0', hemiGround: '#101020', hemiI: .5, sunI: 3.0, sunColor: '#fff0d8', sunDir: [-1, .3, .5], exposure: 1.05, tint: '#ffffff', sky: false },
  day: { ...CE.env, day: true },
  dusk: { ...CE.env, skyTop: '#2a3a8a', skyBot: '#ffa070', fog: ['#f0a080', 60, 240], hemiSky: '#ffc8a0', hemiGround: '#5a3a40', hemiI: 1.0, sunI: 1.8, sunColor: '#ffb070', sunDir: [-.8, .35, .4], exposure: 1.1, tint: '#fff0e4' },
  silver: { ...CE.env, skyTop: '#0a1430', skyBot: '#5a6a90', fog: ['#4a5a80', 50, 220], hemiSky: '#d8e4ff', hemiGround: '#3a4050', hemiI: 1.05, sunI: 1.4, sunColor: '#dfe8ff', sunDir: [.3, .9, .5], exposure: 1.15, tint: '#e8eeff' },
  shadow: { ...CE.env, skyTop: '#3a4250', skyBot: '#8a94a0', fog: ['#9aa4b0', 40, 200], hemiSky: '#b8c4d4', hemiGround: '#4a4a50', hemiI: .9, sunI: .5, sunColor: '#c8d4e8', exposure: 1.05, tint: '#e4ecf8' },
  winter: { ...CE.env, skyTop: '#5a6a80', skyBot: '#d8e0ea', fog: ['#dfe6ee', 30, 160], hemiSky: '#e8f0ff', hemiGround: '#8a8a90', hemiI: 1.1, sunI: .7, sunColor: '#e0eaff', exposure: 1.1, tint: '#eef4ff', day: true },
  fire: { ...CE.env, skyTop: '#2a1a2a', skyBot: '#c86a3a', fog: ['#a85a3a', 40, 200], hemiSky: '#ffb080', hemiGround: '#4a2a20', hemiI: 1.0, sunI: 1.2, sunColor: '#ff9a5a', exposure: 1.1, tint: '#fff0e4' },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; snowOn = false; update(t, lt); }, hard: true });
let lens = {}, fx = () => {}, snowOn = false;
const cam = (p, l, fov = 40, roll = 0) => E.cam(p, l, fov, roll);
const space = (t, ringK = 1, shade = 0) => { only(SP); earth.planet.rotation.y = t * .08; earth.clouds.rotation.y = t * .1; ring.scale.setScalar(Math.max(.001, ringK)); ring.material.opacity = clamp(ringK); shadowBand.material.opacity = .55 * shade; };
const city = (bright = 1, mets = false, t = 0, t0 = 0) => { skyRing.material.opacity = bright; meteorsAt(t, t0, mets); crater.visible = mets && t > t0 + 2.4; };

// ===================== SHOTS =====================
// 0a — hook: the plain blue Earth. Title.
const tAni = T(0, 'anillos'), tSat = T(0, 'saturno?');
S(0, tAni - .05, 'SP', 'space', (t) => {
  space(t, 0); cam(v3(6, 6, 38), v3(0, -1, 0), 40); lens = { focus: 38, blur: 0 };
  fx = (t) => TK.title(t, ['¿Y SI LA TIERRA', 'TUVIERA ANILLOS?'], tSat + .4, ['#ffffff', '#ffd23f'], 300, 100);
});
// 0b — "anillos como Saturno?" the rings sweep in around the planet
S(tAni - .05, CUT(1), 'SP', 'space', (t) => {
  space(t, easeOut(tAni, tAni + .8, t)); cam(v3(-14, 12, 44), v3(0, -1, 0), 44); lens = { focus: 44, blur: 0 };
  fx = (t) => { TK.title(t, ['¿Y SI LA TIERRA', 'TUVIERA ANILLOS?'], tSat + .4, ['#ffffff', '#ffd23f'], 300, 100); F.pill('COMO SATURNO', W / 2, 1450, 60, '#c8862a', tSat, t); };
});
// 1a — "Imagínalo: sales de tu casa," out of the door onto a sunny colonial street
const tMir = T(1, 'miras');
S(CUT(1), tMir - .1, 'CT', 'day', (t) => {
  only(CT, yo); city(1); const k = (t - CUT(1)); yo.set(HX - 1.6 + k * .6, SY, SW + .4); yo.draw({ face: 'happy', facing: 1, ...E.walkPose(t), blink: bl(t), t });
  cam(v3(HX + 2.4, 1.5, -2.8), v3(HX - 1.2, 1.3, SW + .4), 46); lens = { focus: 4.3, blur: 5 };
  fx = (t) => F.pill('IMAGÍNALO', W / 2, 330, 64, '#3a7fd8', SEG(1), t);
});
// 1b — "miras al cielo…" low angle: she looks up, eyes widening
S(tMir - .1, CUT(2), 'CT', 'day', (t) => {
  only(CT, yo); city(1); yo.set(HX - .4, SY, SW + .4); yo.draw({ face: 'awe', facing: -1, ...UP, armL: [20, 10], armR: [-20, -10], t });
  cam(v3(HX + 1.2, .8, -3.4), v3(HX - .6, 2.1, SW + .4), 46); lens = { focus: 2.8, blur: 9 };
  fx = (t) => { const [x, y] = hd(yo, .1); TK.sticker('!', x + 170, y - 40, 130, '#ffd23f', tMir + .3, t, .1); };
});
// 2a — "y ves un arco gigante y brillante" POV up: the shining arc over the rooftops
const tArc = T(2, 'arco'), tBri = T(2, 'brillante'), tLad = T(2, 'lado');
S(CUT(2), tBri + .3, 'CT', 'day', (t) => {
  only(CT); city(1); cam(v3(HX + 2, 1.6, -3), v3(HX - 40, 20, -3), 62); lens = { focus: 80, blur: 0 };
  fx = (t) => { TK.stamp('GIGANTE', W / 2, 1500, 120, tArc, t, -.06, '#ff7a1a'); if (t > tBri) for (let i = 0; i < 6; i++) F.spark(160 + i * 160, 700 - Math.sin(i * .6) * 220, 26 + 14 * Math.sin(t * 9 + i), .9); };
});
// 2b — "cruzándolo de lado a lado." wide street, the arc crosses the whole sky; she points along it
S(tBri + .3, CUT(3), 'CT', 'day', (t) => {
  only(CT, yo, P[2]); city(1); yo.set(HX + 1.2, SY, SW + .5); yo.draw({ face: 'grin', facing: -1, ...UP, armL: [160, 0], t }); P[2].set(HX + 2.2, SY, SW + .9); P[2].draw({ face: 'awe', facing: -1, ...UP, armR: [-160, 0], t });
  const k = easeOut(tBri + .3, CUT(3), t); cam(v3(HX + 6.5, 1.3, -2.4), v3(HX - 30, lerp(8, 12, k), -3.5 + k * 3), 64); lens = { focus: 7, blur: 2 };
  fx = (t) => F.pill('DE LADO A LADO', W / 2, 330, 62, '#1a1a22', tLad - .3, t);
});
// 3a — "Desde Colombia o México" the rings seen from space over the Americas
const tCol = T(3, 'colombia'), tMex = T(3, 'méxico'), tPue = T(3, 'puente');
S(CUT(3), tPue - .1, 'SP', 'space', (t) => {
  space(t, 1); cam(v3(9, 3, 27), v3(0, -.5, 0), 44); lens = { focus: 27, blur: 0 };
  fx = (t) => { const [x, y] = TK.toScreen(2.2, 1.2, 5.6); F.pulse(x, y + 60, t, tCol, '255,210,60', 10, 70); F.pill('COLOMBIA', x - 40, y + 140, 50, '#f2c230', tCol, t, INK); F.pulse(x - 70, y - 60, t, tMex, '60,200,120', 10, 70); F.pill('MÉXICO', x - 110, y - 140, 50, '#1fa86a', tMex, t); };
});
// 3b — "lo verías como un puente de luz enorme sobre tu cabeza." the plaza crowd looks up at the bridge of light
S(tPue - .1, CUT(4), 'CT', 'day', (t) => {
  only(CT, yo, P[1], P[3], P[4]); city(1); [[yo, -.8, 0], [P[1], .4, -.5], [P[3], 1.5, .2], [P[4], -1.9, -.4]].forEach(([c, dx, dz], i) => { c.set(HX + 1.6 + dx * .6, SY, SW + .8 + dz * 1.4 + (i % 2) * .6); c.draw({ face: ['awe', 'grin', 'blissful', 'awe'][i], facing: i % 2 ? -1 : 1, ...UP, blink: bl(t, i), t }); });
  cam(v3(HX + 6, .9, -2.2), v3(HX - 20, 9, -4), 62); lens = { focus: 5, blur: 3 };
  fx = (t) => TK.stamp('PUENTE DE LUZ', W / 2, 340, 104, tPue + .3, t, -.05, '#ffb020');
});
// 4 — "Las noches ya no serían oscuras," night falls, but the street stays lit by the ring
S(CUT(4), CUT(5), 'CT', 'silver', (t) => {
  only(CT, yo, P[4]); city(1.15); yo.set(HX + 1.4, SY, SW + .5); yo.draw({ face: 'smile', facing: -1, ...UP, t }); P[4].set(HX + 2.4, SY, SW + 1.0); P[4].draw({ face: 'cool', facing: -1, armR: [-30, -140], t });
  cam(v3(HX + 6.5, 1.5, -2.4), v3(HX - 25, 9, -4), 60); lens = { focus: 5, blur: 2 };
  fx = (t) => { F.pill('NOCHE', W / 2 - 150, 330, 60, '#141a3a', SEG(4), t); TK.sticker('☀?', W / 2 + 180, 330, 90, '#ffd23f', SEG(4) + .5, t, .1); };
});
// 5a — "porque los anillos reflejarían la luz del Sol" sunlight hits the rings and bounces to the night side
const tRef = T(5, 'reflejarían'), tPla = T(5, 'plateado.');
S(CUT(5), tPla - .7, 'SP', 'space', (t) => {
  space(t, 1); cam(v3(-6, 8, 34), v3(0, -1, 0), 44); lens = { focus: 34, blur: 0 };
  fx = (t) => { const [rx, ry] = TK.toScreen(-11, 0, 3), [ex, ey] = TK.toScreen(3, 0, 4); SPK.photons(0, 300, rx, ry, t, ss(SEG(5), tRef, t)); SPK.photons(rx, ry, ex, ey, t, ss(tRef, tRef + .4, t)); F.pill('LUZ DEL SOL', 240, 260, 50, '#ffb020', SEG(5) + .2, t, INK); TK.sticker('REFLEJO', W / 2, 1460, 100, '#dfe8ff', tRef + .2, t, -.05); };
});
// 5b — "y todo se vería plateado." the silver night: everything glows
S(tPla - .7, CUT(6), 'CT', 'silver', (t) => {
  only(CT, yo, P[2]); city(1.25); yo.set(HX, SY, SW + .4); yo.draw({ face: 'blissful', facing: -1, ...UP, armL: [120, 40], armR: [-120, -40], t }); P[2].set(HX + .9, SY, SW + .8); P[2].draw({ face: 'love', facing: -1, ...UP, t });
  cam(v3(HX + 3.4, 1.4, -2.8), v3(HX - 1, 2.4, SW + .4), 52); lens = { focus: 3.8, blur: 6 };
  fx = (t) => { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(200,215,255,.35)'; ctx.fillRect(0, 0, W, H); ctx.restore(); TK.stamp('PLATEADO', W / 2, 340, 120, tPla - .2, t, -.06, '#8a9ab8'); };
});
// 6 — "Pero no todo sería hermoso." the smile drops, clouds of doubt
S(CUT(6), CUT(7), 'CT', 'shadow', (t) => {
  only(CT, yo); city(.8); yo.set(HX, SY, SW + .4); yo.draw({ face: 'worried', facing: 1, look: [.4, -.4], armL: [10, 10], armR: [-10, -10], blink: bl(t, 2), t });
  const k = easeOut(CUT(6), CUT(7), t); cam(v3(lerp(HX + 2.4, HX + 1.6, k), 1.85, -3.4), v3(HX, 1.4, SW + .4), 42); lens = { focus: 2.6, blur: 10 };
  fx = (t) => { TK.stamp('PERO…', W / 2, 340, 130, SEG(6) + .1, t, -.06, '#e0261c'); E.vignette(.5); };
});
// 7a — "La sombra de los anillos taparía el Sol en algunas regiones" the ring's shadow band falls across the Earth
const tSom = T(7, 'sombra'), tTap = T(7, 'taparía'), tMes = T(7, 'meses,');
S(CUT(7), tMes - .6, 'SP', 'space', (t) => {
  space(t, 1, ss(tSom, tTap + .3, t)); cam(v3(4, 2, 24), v3(0, -1.5, 0), 44); lens = { focus: 24, blur: 0 };
  fx = (t) => { const [x, y] = TK.toScreen(0, -4.2, 5); F.pill('SOMBRA', x, y, 60, '#141a3a', tSom + .2, t); TK.sticker('☀', 180, 330, 110, '#ffd23f', SEG(7), t, 0); };
});
// 7b — "durante meses," the street in permanent shade; the calendar flips month after month
S(tMes - .6, CUT(8), 'CT', 'shadow', (t) => {
  only(CT, yo, P[4]); city(.55); yo.set(HX + 1.4, SY, SW + .5); yo.draw({ face: 'sad', facing: -1, ...UP, t }); P[4].set(HX + 2.4, SY, SW + 1.0); P[4].draw({ face: 'bored', facing: -1, ...UP, t });
  cam(v3(HX + 6.5, 1.5, -2.4), v3(HX - 25, 8, -4), 60); lens = { focus: 5, blur: 2 };
  fx = (t) => TK.calendarRain(t, tMes - .5, ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO']);
});
// 8 — "creando inviernos más fríos." snow, puffer jackets, the thermometer plunges
const tFri = T(8, 'fríos.');
S(CUT(8), CUT(9), 'CT', 'winter', (t) => {
  only(CT, yoW, kidW); city(.5); snowOn = true; yoW.set(HX, SY, SW + .4); yoW.draw({ face: 'frozen', facing: 1, armL: [40, -110], armR: [-40, 110], sticker: 'shiver', stickerK: 1, t }); kidW.set(HX + .9, SY, SW + .9); kidW.draw({ face: 'frozen', facing: -1, sticker: 'shiver', stickerK: 1, t });
  cam(v3(HX + 3, 1.4, -2.8), v3(HX + .2, 1.35, SW + .5), 46); lens = { focus: 3.8, blur: 7 };
  fx = (t) => { SPK.snow(t, 1); SPK.thermo(W - 250, 560, 360, 1 - .85 * ss(SEG(8), tFri + .3, t), '-15°C', 1); TK.stamp('MÁS FRÍO', W / 2 - 80, 340, 110, tFri - .2, t, -.06, '#3a9ad8'); };
});
// 9a — "Y de vez en cuando, pedazos de roca y hielo" chunks break off the ring and fall, trails across the sky
const tPed = T(9, 'pedazos'), tMet = T(9, 'meteoritos.');
S(CUT(9), tMet - .5, 'CT', 'fire', (t) => {
  only(CT, yo); city(1, true, t, CUT(9) - .8); yo.set(HX + 1.5, SY, SW + .5); yo.draw({ face: 'terror', facing: 1, ...UP, ...flail(t), t });
  cam(v3(HX + 6, 1.2, -2.4), v3(HX - 40, 15, -3), 62); lens = { focus: 40, blur: 0 };
  fx = (t) => { trails(t); F.pill('ROCA', 260, 320, 56, '#8a7a6a', tPed + .2, t); F.pill('HIELO', W - 260, 320, 56, '#3a9ad8', tPed + .5, t); };
});
// 9b — "caerían como meteoritos." impact on the street: flash, crater, people run
S(tMet - .5, CUT(10), 'CT', 'fire', (t) => {
  only(CT, P[1], P[4], P[5]); city(1, true, t, tMet - 3.4); const hit = tMet - .05; fire.position.set(HX - 6, 1.5, -1); fire.intensity = 60 * Math.max(0, 1 - Math.abs(t - hit - .2) * 1.5) * (t > hit ? 1 : 0); crater.visible = t > hit;
  [P[1], P[4], P[5]].forEach((c, i) => { const r = Math.max(0, t - hit); c.set(HX - 3 + i * 1.4 + r * 3, SY, SW + .4 + i * .5); c.draw({ face: 'scream', facing: 1, ...E.runPose(t + i * .3), t }); });
  cam(v3(HX + 6, 2.2, 2.5), v3(HX - 4, 1.4, -2), 54, shake(t, hit, 1, .7)); lens = { focus: 10, blur: 2 };
  fx = (t) => { trails(t); if (t > hit) { E.flash(.85 * (1 - ss(hit, hit + .35, t)), '255,220,160'); const [x, y] = TK.toScreen(HX - 6, .5, -1); F.pulse(x, y, t, hit, '255,160,60', 40, 420); } TK.stamp('¡METEORITOS!', W / 2, 340, 104, hit, t, -.06, '#e0261c'); };
});
// 10 — "El cielo más espectacular de la historia…" sunset, the ring blazing; she sits on a rooftop edge
const tEsp = T(10, 'espectacular');
S(CUT(10), CUT(11), 'CT', 'dusk', (t) => {
  only(CT, yo, P[2]); city(1.1); meteorsAt(t, 0, false); crater.visible = false; fire.intensity = 0; yo.set(HX + 1.2, SY, SW + .5); yo.draw({ face: 'blissful', facing: -1, ...UP, t }); P[2].set(HX + 2.1, SY, SW + .9); P[2].draw({ face: 'awe', facing: -1, ...UP, t });
  const k = easeOut(CUT(10), CUT(11) + .5, t); cam(v3(HX + lerp(5.5, 9, k), lerp(1.2, 3, k), -2.4), v3(HX - 30, lerp(7, 14, k), -3.5), 62); lens = { focus: 6, blur: 1 };
  fx = (t) => E.bigText('ESPECTACULAR', W / 2, 330, 112, { color: '#ffd23f', stroke: INK, scale: backOut(tEsp, tEsp + .25, t), rot: -.03 });
});
// 11 — "con un precio que tal vez no querríamos pagar." the Earth with its rings, a price tag hanging from it
const tPre = T(11, 'precio'), tPag = T(11, 'pagar.');
S(CUT(11), END, 'SP', 'space', (t) => {
  space(t, 1, .6); const k = easeOut(CUT(11), END, t); cam(v3(lerp(-10, -4, k), lerp(10, 5, k), lerp(42, 34, k)), v3(0, -1, 0), 44); lens = { focus: 36, blur: 0 };
  fx = (t) => { if (t > tPre - .1) { const a = backOut(tPre - .1, tPre + .2, t); ctx.save(); ctx.translate(W / 2 + 200, 1450); ctx.rotate(-.12 + Math.sin(t * 2) * .05); ctx.scale(a, a);
      ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-230, -70); ctx.lineTo(170, -70); ctx.lineTo(240, 0); ctx.lineTo(170, 70); ctx.lineTo(-230, 70); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(150, 0, 16, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); TK.text(ctx, 'PRECIO: ???', -40, 6, 52, INK, { stroke: 0 }); ctx.restore(); }
    E.bigText('¿VALDRÍA LA PENA?', W / 2, 330, 92, { color: '#ffffff', stroke: INK, scale: backOut(tPag - .1, tPag + .2, t), rot: -.03 }); TK.blackout(ss(END - .45, END, t)); };
});

E.run({
  duration: END, sets: { SP, CT }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 30); L.cine(shot.env.day ? L.RICKS_DAY : L.RICKS); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: true }, xfade: 3 / 30,
});
