// SI LA GRAVEDAD SE APAGARA CINCO SEGUNDOS — guion del usuario (curiosidades), cartoon 3D, cuerpo v2, 60 fps,
// cámara y grado RicksClips, narrador Jorge. Escenarios: calle europea (todo flota, el aire se va), la Tierra que gira,
// la playa (mares en gotas del tamaño de casas), corte de la Tierra que se expande, el golpe al volver y el tsunami.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as HK from './histkit.js';
import * as SPK from './space.js';
import * as LO from './locura.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine(L.RICKS_DAY);
const { T, CUT, SEG, END, WD } = await K.timing('sinpeso');

// ---------- STREET (europea) ----------
const CE = TK.city({ kind: 'europea', seed: 31 }); const ST = CE.G;
const cars = [['#e8453c', -3.4, 2.0], ['#3a7fd8', 3.2, -1.8], ['#ffc23a', 8.5, 2.2]].map(([c, x, z]) => { const m = X.makeCar(c); m.position.set(x, 0, z); m.rotation.y = Math.PI / 2; m.scale.setScalar(.85); ST.add(m); return m; });
const dog = Q.dog('#c8873a'); dog.position.set(-1.1, .25, -5.6); dog.rotation.y = .7; dog.scale.setScalar(.7); ST.add(dog);
const cup = new THREE.Group(); { const c = L.pmesh(new THREE.CylinderGeometry(.09, .07, .2, 16), L.paint('#ffffff', 'grain', { rough: .3 })); cup.add(c); const lid = L.pmesh(new THREE.CylinderGeometry(.095, .095, .03, 16), L.paint('#5a3a22', 'grain')); lid.position.y = .11; cup.add(lid); } cup.position.set(.95, 1.25, -5.4); ST.add(cup);
const table = L.rbox(.8, .06, .8, .02, '#f4f0e8', 'metal'); table.position.set(1.1, 1.0, -5.6); ST.add(table); { const lg = L.pbox(.06, .75, .06, '#1c1519', 'metal'); lg.position.set(1.1, .62, -5.6); ST.add(lg); }
const debris = []; E.srand(5); for (let i = 0; i < 16; i++) { const d = L.pmesh(new THREE.BoxGeometry(E.rr(.1, .3), E.rr(.1, .3), E.rr(.1, .3)), L.paint(['#e8453c', '#ffc23a', '#3fb39b', '#ffffff', '#7a3ad8'][i % 5], 'grain')); d.position.set(E.rr(-3.2, 3.2), .3, E.rr(-7.2, -5.2)); d.userData.p0 = d.position.clone(); d.userData.r = E.rr(.5, 2); ST.add(d); debris.push(d); }
// ---------- SPACE ----------
const SP = new THREE.Group(); const earth = SPK.makeEarth(6); SP.add(earth.G);
// ---------- BEACH ----------
const BE = new THREE.Group(); const sea = TK.sea(400, '#2a8ad0'); BE.add(sea);
{ const sand = L.pmesh(new THREE.PlaneGeometry(200, 30), L.paint('#f2dca0', 'sand', { scale: .4 }), false); sand.rotation.x = -Math.PI / 2; sand.position.set(0, .05, 14); BE.add(sand);
  for (const [x, z] of [[-6, 10], [7, 12], [-12, 16]]) { const p = TK.palm(1.4, x); p.position.set(x, 0, z); BE.add(p); }
  for (const [x, z, c, r] of [[4, 6, '#f4ecdc', '#d8402c'], [-3, 5, '#ffe0a8', '#3a7fd8']]) { const h = TK.house(3, 3, c, r); h.position.set(x, 0, z); BE.add(h); } }
const water = new THREE.MeshStandardMaterial({ color: '#3a9ae0', roughness: .15, metalness: .05, transparent: true, opacity: .9 });
const drops = []; E.srand(8); for (let i = 0; i < 34; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(E.rr(1.2, 3.2), 18, 12), water); d.position.set(E.rr(-40, 40), 0, E.rr(-60, -8)); d.userData.v = E.rr(.4, 1); d.userData.x0 = d.position.x; BE.add(d); drops.push(d); }
const wave = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 48, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: '#4ab0f0', roughness: .2 })); wave.rotation.set(0, 0, Math.PI / 2); wave.scale.set(18, 120, 18); wave.position.set(0, 0, -60); wave.visible = false; BE.add(wave);

// ---------- cast ----------
const LK = castLooks('sinpeso', [{ g: 'm', hat: 0, outfit: 'tee' }, { g: 'f', hat: 1 }, { g: 'm', hat: 1 }]);
const yo = new Toon({ shirt: '#e8453c', pants: '#2a3a6a', ...LK[0], seed: 3 });
const p1 = new Toon({ shirt: '#3fb39b', pants: '#2a2f3a', ...LK[1], h: 1.7, seed: 40 });
const p2 = new Toon({ shirt: '#ffc23a', pants: '#3a3a4a', ...LK[2], h: 1.82, seed: 41 });
const cast = [yo, p1, p2];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt, hd = Q.headTop;
const float = (t) => ({ armL: [100 + Math.sin(t * 2) * 25, 20], armR: [-100 - Math.sin(t * 2.3) * 25, -20], legL: [25 + Math.sin(t * 1.7) * 15, -30], legR: [-10 - Math.sin(t * 1.9) * 15, -20] });
const coverEars = { armL: [165, -150], armR: [-165, 150] };
const streetObjects = (t, lift, fall = 0) => {
  cars.forEach((c, i) => { c.position.y = lift * (.5 + i * .15) * (1 - fall); c.rotation.z = lift * .12 * Math.sin(i + t * .5) * (1 - fall); c.rotation.x = lift * .08 * Math.cos(i * 2 + t * .4) * (1 - fall); });
  dog.position.y = .25 + lift * .8 * (1 - fall); dog.rotation.z = lift * .6 * Math.sin(t * .8) * (1 - fall); dog.userData.anim(t, { wag: 2, look: -.2 });
  cup.position.y = 1.25 + lift * .9 * (1 - fall); cup.rotation.z = lift * 2 * (1 - fall);
  debris.forEach((d, i) => { d.position.y = d.userData.p0.y + lift * d.userData.r * (1 - fall); d.rotation.set(t * .3 * lift + i, t * .2 * lift, 0); });
};

const ENV = {
  day: { ...CE.env, exposure: 1.02 },
  thin: { ...CE.env, skyTop: '#0a1a4a', skyBot: '#6a8ac8', fog: ['#8aa0c8', 50, 220], exposure: .98, tint: '#eef2ff' },
  space: { skyTop: '#02030a', skyBot: '#050714', stars: true, fog: null, hemiSky: '#6a80c0', hemiGround: '#101020', hemiI: .45, sunI: 2.8, sunColor: '#fff0d8', sunDir: [-1, .3, .6], exposure: 1.0, tint: '#ffffff' },
  beach: { skyTop: '#2a6ad0', skyBot: '#bfe4ff', fog: ['#cfe8ff', 60, 260], hemiSky: '#d0e6ff', hemiGround: '#8a7a5a', hemiI: 1.15, sunI: 2.4, sunDir: [-.5, 1, .7], exposure: 1.0, tint: '#ffffff' },
  storm: { skyTop: '#2a3a6a', skyBot: '#8aa8c8', fog: ['#9ab0c8', 50, 240], hemiSky: '#b0c8e8', hemiGround: '#5a5a50', hemiI: 1.1, sunI: 1.5, sunDir: [-.5, 1, .7], exposure: 1.0, tint: '#eef4ff' },
  dark: { skyTop: '#14081a', skyBot: '#3a1a2a', fog: null, hemiSky: '#ff8a6a', hemiGround: '#200a10', hemiI: .5, sunI: .6, sunDir: [-.5, 1, .7], exposure: 1.0, tint: '#ffe8e0' },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 44, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .1, l.z), fov, roll); };
const spaceEarth = (t, sc = 1) => { earth.planet.rotation.y = t * .5; earth.clouds.rotation.y = t * .55; earth.G.rotation.z = .41; earth.G.scale.setScalar(sc); };

// ===================== SHOTS =====================
// 0 — hook: "Si la gravedad se apagara cinco segundos, no saldrías volando…"
const tCin = T(0, 'cinco'), tVol = T(0, 'volando…');
S(0, CUT(1), 'ST', 'day', (t, lt) => {
  only(ST, yo, p1); streetObjects(t, .05 * ss(tVol, CUT(1), t));
  yo.set(-.1, .25, -5.0); yo.draw({ face: t > tVol ? 'think' : 'neutral', facing: 1, t, look: [0, -.4], blink: bl(t, 1) });
  p1.set(-1.0, .25, -5.5); p1.draw({ face: 'content', facing: 1, t, armR: [40, 60] });
  cam(v3(.4, 1.5, -1.2), v3(-.3, 1.4, -5.2), 46); lens = { focus: 4, blur: 6 };
  fx = (t) => { TK.title(t, ['¿Y SI LA GRAVEDAD', 'SE APAGARA', '5 SEGUNDOS?'], tVol - .1, ['#ffffff', '#ffd23f', '#ffffff'], 260, 96); if (t > tCin) SPK.stopwatch(W - 170, 620, 100, 5, ss(tCin, tCin + .3, t)); };
});
// 1 — "pasaría algo MUCHO peor." terror close-up, red stamp
S(CUT(1), CUT(2), 'ST', 'day', (t) => {
  only(ST, yo); streetObjects(t, 0); yo.set(-.1, .25, -5.0); yo.draw({ face: 'terror', facing: 1, t, sticker: 'sweat', stickerK: 1.3 });
  cam(v3(.2, 1.75, -3.6), v3(-.1, 1.75, -5.0), 40, shake(t, T(1, 'MUCHO'), .2, .5)); lens = { focus: 1.4, blur: 12 };
  fx = (t) => { TK.stamp('¡MUCHO PEOR!', W / 2, 1500, 120, T(1, 'MUCHO'), t, -.07, '#e8263a'); };
});
// 2 — "Segundo uno: todo flota." everything starts to rise
S(CUT(2), CUT(3), 'ST', 'day', (t) => {
  only(ST, yo, p1, p2); const k = ss(T(2, 'todo'), CUT(3), t); streetObjects(t, .2 + k * .5);
  yo.set(-.1, .3 + k * .25, -5.0); yo.draw({ ...float(t), face: 'shock', facing: 1, t }); p1.set(-1.2, .3 + k * .3, -5.6); p1.draw({ ...float(t + 1), face: 'scared', facing: 1, t }); p2.set(1.1, .3 + k * .2, -5.7); p2.draw({ ...float(t + 2), face: 'awe', facing: -1, t });
  cam(v3(-.6, 1.4, 1.6), v3(0, 1.2, -4.6), 48); lens = { focus: 6, blur: 4 };
  fx = (t) => { HK.secCard(1, CUT(2) + .05, t); };
});
// 3 — "Tú, tu perro, tu café." three quick looks
const tPe = T(3, 'perro,'), tCa = T(3, 'café.');
S(CUT(3), CUT(4), 'ST', 'day', (t) => {
  only(ST, yo); streetObjects(t, .75); yo.set(-.1, .62, -5.0); yo.draw({ ...float(t), face: t < tPe ? 'shock' : 'awe', facing: 1, t, look: t < tPe ? [0, 0] : [-.6, .3] });
  const c = t < tPe ? [v3(.1, 1.9, -3.3), v3(-.1, 1.8, -5.0)] : t < tCa ? [v3(-.4, 1.4, -3.4), v3(-1.1, 1.2, -5.6)] : [v3(1.4, 2.0, -3.9), v3(.95, 2.1, -5.4)];
  cam(c[0], c[1], 42); lens = { focus: c[0].distanceTo(c[1]), blur: 10 };
  fx = (t) => { F.pill(t < tPe ? 'TÚ' : t < tCa ? 'TU PERRO' : 'TU CAFÉ', W / 2, 560, 96, t < tPe ? '#e8453c' : t < tCa ? '#c8873a' : '#5a3a22', t < tPe ? SEG(3) : t < tCa ? tPe : tCa, t);
    if (t > tCa) { const [x, y] = TK.toScreen(cup.position.x, cup.position.y + .1, cup.position.z); for (let i = 0; i < 8; i++) { const a = i / 8 * 7 + t, r = 30 + (t - tCa) * 90; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y - 20 + Math.sin(a) * r * .6, 12, 0, 7); ctx.fillStyle = '#6a3a1a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); } } };
});
// 4 — "Pero tranquilo: no sales disparado, porque giras junto con la Tierra." spinning Earth, a tiny you riding along
const tGir = T(4, 'giras');
S(CUT(4), T(4, 'porque') - .1, 'ST', 'day', (t) => {
  only(ST, yo); streetObjects(t, .8); yo.set(-.1, .65, -5.0); yo.draw({ ...float(t), face: 'content', facing: 1, t, armR: [140, 30] });
  cam(v3(.6, 1.6, -2.4), v3(-.1, 1.5, -5.0), 42); lens = { focus: 2.6, blur: 9 };
  fx = (t) => { X.speech('Tranquilo…', W / 2 - 160, 460, 70, SEG(4) + .05, t, { tail: 1 }); };
});
S(T(4, 'porque') - .1, CUT(5), 'SP', 'space', (t, lt) => {
  only(SP); spaceEarth(t); cam(v3(lerp(-3, 0, lt), lerp(2, 1, lt), 24), v3(0, 0, 0), 44); lens = { focus: 24, blur: 0 };
  fx = (t) => { ctx.save(); ctx.globalAlpha = ss(tGir - .2, tGir + .2, t); ctx.lineWidth = 12; ctx.strokeStyle = '#ffd23f'; ctx.setLineDash([30, 18]); ctx.lineDashOffset = -t * 120; ctx.beginPath(); ctx.ellipse(W / 2, 960, 480, 90, -.41, Math.PI * .05, Math.PI * .95); ctx.stroke(); ctx.restore();
    F.pill('GIRAS CON LA TIERRA', W / 2, 1540, 72, '#3a7fd8', tGir, t); };
});
// 5 — "Segundo dos: el aire … empieza a escaparse hacia el espacio." wind streaks up, the sky darkens; the atmosphere glow thins
const tAir = T(5, 'aire,'), tEsc = T(5, 'escaparse');
S(CUT(5), tEsc - .1, 'ST', 'thin', (t) => {
  only(ST, yo, p1); streetObjects(t, .9); yo.set(-.1, .7, -5.0); yo.draw({ ...float(t), face: 'scared', facing: 1, t, look: [0, -.8] }); p1.set(-1.1, .8, -5.6); p1.draw({ ...float(t + 1), face: 'worried', facing: 1, t, look: [0, -.8] });
  cam(v3(.3, .9, -1.6), v3(-.4, 2.0, -5.2), 50); lens = { focus: 3.8, blur: 6 };
  fx = (t) => { HK.secCard(2, CUT(5) + .05, t); ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(Math.PI / 2); ctx.translate(-W / 2, -H / 2); F.wind(t, .8 * ss(tAir, tAir + .4, t), -1, 60, '220,240,255'); ctx.restore(); F.pill('EL AIRE SE VA', W / 2, 1540, 80, '#3a7fd8', tAir + .3, t); };
});
S(tEsc - .1, CUT(6), 'SP', 'space', (t, lt) => {
  only(SP); spaceEarth(t); earth.glow(lerp(1, .25, ss(tEsc, CUT(6), t))); cam(v3(0, 6, 19), v3(0, 4, 0), 42); lens = { focus: 20, blur: 0 };
  fx = (t) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI - Math.PI, r = 520 + ((t * 300 + i * 53) % 500); ctx.fillStyle = `rgba(140,200,255,${.5 * (1 - (r - 520) / 500)})`; ctx.beginPath(); ctx.arc(W / 2 + Math.cos(a) * r, 1120 + Math.sin(a) * r, 8, 0, 7); ctx.fill(); } ctx.restore(); F.pill('HACIA EL ESPACIO', W / 2, 330, 80, '#1a2a6a', tEsc, t); };
});
// 6 — "Tus oídos truenan." hands on ears, red rings
const tTru = T(6, 'truenan.');
S(CUT(6), CUT(7), 'ST', 'thin', (t) => {
  only(ST, yo); streetObjects(t, 1.0); yo.set(-.1, .7, -5.0); yo.draw({ ...float(t), ...coverEars, face: 'pain', facing: 1, t, sticker: 'shiver', stickerK: 1.3 });
  cam(v3(.2, 2.0, -3.1), v3(-.1, 1.95, -5.0), 40, shake(t, tTru, .3, .8)); lens = { focus: 1.9, blur: 12 };
  fx = (t) => { const [x, y] = hd(yo, -.25); for (const sx of [-1, 1]) Q.soundRings(x + sx * 140, y, t, .9, { r: 130, col: '#ff3a3a' }); TK.sticker('¡POP!', W / 2 + 250, 520, 120, '#ffd23f', tTru, t, .1); };
});
// 7 — "Segundo tres: ríos, piscinas y mares se despegan del suelo en gotas del tamaño de casas."
const tMar = T(7, 'mares'), tCas = T(7, 'casas.');
S(CUT(7), CUT(8), 'BE', 'beach', (t, lt) => {
  only(BE, yo); sea.userData.wave(t, 1.2); wave.visible = false; const k = ss(tMar - .4, CUT(8), t);
  drops.forEach((d, i) => { d.position.y = k * (3 + i % 7 * 2.4) * d.userData.v + Math.sin(t + i) * .3; d.position.x = d.userData.x0; d.visible = true; });
  yo.set(-.6, .55, 11.5); yo.draw({ ...float(t), back: true, facing: 1, t });
  cam(v3(lerp(1.5, 1.0, lt), 1.6, 19.5), v3(0, lerp(2.5, 4.5, k), -14), 52); lens = { focus: 30, blur: 0 };
  fx = (t) => { HK.secCard(3, CUT(7) + .05, t); F.pill('¡GOTAS DEL TAMAÑO DE CASAS!', W / 2, 1540, 62, '#1a7ad8', tCas - .3, t); };
});
// 8 — "Segundo cuatro: lo más aterrador." red, dark, terror
S(CUT(8), CUT(9), 'ST', 'dark', (t) => {
  only(ST, yo); streetObjects(t, 1.1); yo.set(-.1, .7, -5.0); yo.draw({ ...float(t), face: 'terror', facing: 1, t, sticker: 'exclaim', stickerK: 1.3 });
  cam(v3(.1, 1.9, -3.3), v3(-.1, 1.85, -5.0), 40); lens = { focus: 1.7, blur: 12 };
  fx = (t) => { HK.secCard(4, CUT(8) + .05, t, { bg: '#1c1519' }); E.flash(.15 + .1 * Math.sin(t * 10), '120,0,0'); };
});
// 9 — "El centro de la Tierra está aplastado por su propio peso." cutaway with arrows squeezing in
S(CUT(9), CUT(10), 'SP', 'space', (t, lt) => {
  only(SP); spaceEarth(t); cam(v3(0, 0, 30), v3(0, 0, 0), 44); lens = { focus: 30, blur: 6 };
  fx = (t) => { LO.earthCut(W / 2, 880, 360, ss(SEG(9) - .1, SEG(9) + .3, t), t, { squeeze: ss(T(9, 'aplastado'), T(9, 'aplastado') + .5, t) }); F.pill('APLASTADO POR SU PESO', W / 2, 1460, 70, '#e8682a', T(9, 'aplastado'), t); };
});
// 10-11 — "Sin gravedad… el planeta empieza a EXPANDIRSE." the cutaway grows and cracks; the 3D planet swells
const tExp = T(11, 'EXPANDIRSE.');
S(CUT(10), T(11, 'planeta') - .05, 'SP', 'space', (t) => {
  only(SP); spaceEarth(t); cam(v3(0, 0, 30), v3(0, 0, 0), 44); lens = { focus: 30, blur: 6 };
  fx = (t) => { LO.earthCut(W / 2, 880, 360, 1, t, { exp: .15 * ss(SEG(10), CUT(11), t) }); };
});
S(T(11, 'planeta') - .05, CUT(12), 'SP', 'space', (t, lt) => {
  only(SP); const k = ss(T(11, 'planeta'), CUT(12), t); spaceEarth(t, 1 + .25 * k); earth.glow(1, '#ff6a3a'); cam(v3(0, 1, 26), v3(0, 0, 0), 44, shake(t, tExp, .4, .5)); lens = { focus: 26, blur: 0 };
  fx = (t) => { ctx.save(); ctx.globalAlpha = .9 * k; LO.earthCut(W / 2, 960, 300, 1, t, { exp: k }); ctx.restore(); TK.stamp('¡SE EXPANDE!', W / 2, 1540, 120, tExp, t, -.06, '#e8263a'); };
});
// 12 — "Segundo cinco: la gravedad vuelve." everything hangs, red flash
const tVue = T(12, 'vuelve.');
S(CUT(12), CUT(13), 'ST', 'day', (t) => {
  only(ST, yo, p2); earth.glow(1, '#5ab4ff'); streetObjects(t, 1.2); yo.set(-.1, .75, -5.0); yo.draw({ ...float(t), face: t > tVue ? 'terror' : 'frozen', facing: -1, t, look: [0, .8] }); p2.set(1.1, .8, -5.7); p2.draw({ ...float(t + 2), face: 'terror', facing: -1, t });
  cam(v3(-1.6, 2.6, -.4), v3(.2, 1.3, -5.2), 48, lerp(0, -6, ss(tVue, CUT(13), t))); lens = { focus: 5.3, blur: 5 };
  fx = (t) => { HK.secCard(5, CUT(12) + .05, t); if (t > tVue) { E.flash(.35 * (1 - ss(tVue, tVue + .3, t)), '255,40,40'); E.bigText('¡VUELVE!', W / 2, 1480, 140, { color: '#e8263a', stroke: INK, scale: backOut(tVue, tVue + .2, t), rot: -.05 }); } };
});
// 13 — "Todo cae al mismo tiempo." CRASH
const tCae = T(13, 'cae');
S(CUT(13), CUT(14), 'ST', 'day', (t) => {
  only(ST, yo, p2); const f = easeIn(tCae - .15, tCae + .05, t); streetObjects(t, 1.2, f); const down = t > tCae;
  yo.set(-.1, .25 + .5 * (1 - f) + (down ? .32 : 0), -5.0); X.lie(yo, down, Math.PI / 2); yo.draw({ ...(down ? { armL: [150, 0] } : float(t)), rot: down ? -90 : 0, face: down ? 'dizzy' : 'terror', facing: 1, t, sticker: down ? 'dizzystars' : null, stickerK: t });
  p2.set(1.1, .25 + .5 * (1 - f), -5.7); p2.draw({ ...(down ? { legL: [70, -60], legR: [80, -70], lean: 20 } : float(t + 2)), face: down ? 'pain' : 'terror', facing: -1, t });
  cam(v3(-1.4, 2.2, -.8), v3(.2, .9, -5.2), 50, shake(t, tCae, 1.4, .7) * 2); lens = { focus: 5, blur: 4 };
  fx = (t) => { if (down) { E.flash(.8 * (1 - ss(tCae, tCae + .25, t))); TK.sticker('¡PUM!', W / 2, 520, 200, '#ffd23f', tCae, t, -.1); } };
});
// 14 — "Terremotos en todo el mundo y tsunamis en cada costa." quake street, then the wave at the beach
const tTsu = T(14, 'tsunamis');
S(CUT(14), tTsu - .1, 'ST', 'day', (t) => {
  only(ST, yo); streetObjects(t, 0); yo.set(-.1, .25, -5.0); X.lie(yo, false); yo.draw({ face: 'scared', facing: 1, t, legL: [20, -20], legR: [-20, 20], armL: [120, 0], armR: [-120, 0] });
  cam(v3(.4, 1.6, -1.6), v3(-.1, 1.3, -5.0), 46, shake(t, SEG(14), .8, 3) * 2.5); lens = { focus: 3.4, blur: 6 };
  fx = (t) => { F.pill('TERREMOTOS', W / 2, 330, 96, '#8a5a2a', SEG(14), t);};
});
S(tTsu - .1, CUT(15), 'BE', 'storm', (t, lt) => {
  only(BE, yo); sea.userData.wave(t, 2.5); drops.forEach(d => d.visible = false); wave.visible = true; const k = easeIn(tTsu - .1, CUT(15) + .4, t); wave.position.z = lerp(-45, -4, k); wave.scale.set(lerp(12, 24, k), 160, 16);
  yo.set(.3, .25, 14.2); yo.draw({ face: 'scream', facing: 1, t, armL: [160, 10], armR: [-160, -10], look: [0, -1] });
  cam(v3(1.0, 1.5, 18.2), v3(0, 3.2, -10), 54, shake(t, tTsu, .4, 1)); lens = { focus: 25, blur: 0 };
  fx = (t) => { F.pill('TSUNAMIS EN CADA COSTA', W / 2, 330, 72, '#1a5ad8', tTsu, t); };
});
// 15-16 — "Cinco segundos. Eso bastaría." the stopwatch at 5, then you lying dizzy in the quiet street
S(CUT(15), CUT(16), 'ST', 'day', (t) => {
  only(ST, yo); streetObjects(t, 0); X.lie(yo, true, Math.PI / 2); yo.set(.6, .57, -5.0); yo.draw({ rot: -90, face: 'dizzy', facing: 1, armL: [150, 0], armR: [-150, 0], t, sticker: 'dizzystars', stickerK: t });
  cam(v3(.4, 2.6, -2.6), v3(-.1, .5, -5.0), 46); lens = { focus: 3.2, blur: 6 };
  fx = (t) => { SPK.stopwatch(W / 2, 760, 230, 5, backOut(SEG(15), SEG(15) + .3, t)); };
});
S(CUT(16), CUT(17), 'ST', 'day', (t, lt) => {
  only(ST, yo, p1); streetObjects(t, 0); X.lie(yo, true, Math.PI / 2); yo.set(.6, .57, -5.0); yo.draw({ rot: -90, face: 'dizzy', facing: 1, armL: [150, 0], armR: [-150, 0], t });
  p1.set(-1.2, .25, -5.6); p1.draw({ face: 'worried', facing: 1, t, look: [.6, .6] });
  cam(v3(lerp(-2, -1.4, lt), 1.8, -1.4), v3(-.5, .9, -5.2), 46); lens = { focus: 4, blur: 6 };
  fx = (t) => { TK.stamp('ESO BASTARÍA', W / 2, 1520, 120, T(16, 'bastaría.'), t, -.06, '#e8263a'); };
});
// 17 — "¿Qué harías tú en esos cinco segundos?" CTA
S(CUT(17), END, 'ST', 'day', (t, lt) => {
  only(ST, yo); X.lie(yo, false); streetObjects(t, 0); yo.set(-.1, .25, -5.0); yo.draw({ face: 'think', facing: 1, t, armR: [150, 80], blink: bl(t, 2) });
  cam(v3(.3, 1.4, lerp(-1.9, -2.2, lt)), v3(-.1, 1.75, -5.0), 46); lens = { focus: 2.2, blur: 10 };
  fx = (t) => { E.bigText('¿QUÉ HARÍAS', W / 2, 330, 110, { color: '#ffffff', stroke: INK, scale: backOut(CUT(17), CUT(17) + .25, t), rot: -.03 }); E.bigText('TÚ?', W / 2, 470, 120, { color: '#ffd23f', stroke: INK, scale: backOut(CUT(17) + .12, CUT(17) + .37, t), rot: .03 });
    HK.commentCTA('COMENTA', CUT(17) + .4, t, 1520); TK.blackout(ss(END - .35, END, t)); };
});

E.run({
  duration: END, sets: { ST, SP, BE }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(shot.set === 'SP' ? v3(0, 0, 0) : v3(p.x, 0, p.z - 6), shot.set === 'BE' ? 50 : 30); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true } }, xfade: 3 / 30,
});
