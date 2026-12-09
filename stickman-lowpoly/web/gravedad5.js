// ¿QUÉ PASARÍA SI LA GRAVEDAD DESAPARECIERA 5 SEGUNDOS? — guion del usuario (canal curiosidades), cartoon 3D,
// grado cine, 60 fps, voz narrador Jorge, ~38 s. Cuenta atrás segundo a segundo: la Tierra girando, despegas
// en línea recta, autos/perro/café flotando, el océano que sube, el aire que se escapa, la regla de 40 cm… y el golpe.
// Física: girando a ~465 m/s en el ecuador, en 5 s la línea recta te separa ~0,4 m del suelo curvo (v²t²/2R).
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as HK from './histkit.js';
import * as SPK from './space.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.32, contrast: .36, split: .6, grain: .03, ca: 1.5 });
const { T, CUT, SEG, END, WD } = await K.timing('gravedad5');

// ---------- STREET ----------
const CT = TK.city({ seed: 9 }); const ST = CT.G;
const cars = [['#e8453c', -3.2, 2.2, .1], ['#3a7fd8', 3.4, -2.0, -.05], ['#ffc23a', 9, 2.4, .05]].map(([c, x, z, r]) => { const m = X.makeCar(c); m.position.set(x, 0, z); m.rotation.y = Math.PI / 2 + r; m.scale.setScalar(.85); ST.add(m); return m; });
const dog = Q.dog('#c8873a'); dog.position.set(-2.4, .25, -6.6); dog.rotation.y = .6; ST.add(dog);
const cup = new THREE.Group(); { const c = L.pmesh(new THREE.CylinderGeometry(.09, .07, .2, 16), L.paint('#ffffff', 'grain', { rough: .3 })); cup.add(c); const lid = L.pmesh(new THREE.CylinderGeometry(.095, .095, .03, 16), L.paint('#5a3a22', 'grain')); lid.position.y = .11; cup.add(lid); } cup.position.set(1.2, 1.1, -4.6); ST.add(cup);
const bench = L.rbox(1.6, .1, .5, .03, '#8a5634', 'wood'); bench.position.set(1.4, .55, -4.8); ST.add(bench);
const debris = []; E.srand(5); for (let i = 0; i < 14; i++) { const d = L.pmesh(new THREE.BoxGeometry(E.rr(.1, .3), E.rr(.1, .3), E.rr(.1, .3)), L.paint(['#e8453c', '#ffc23a', '#3fb39b', '#ffffff', '#7a3ad8'][i % 5], 'grain')); d.position.set(E.rr(-4, 4), .2, E.rr(-6, 2)); d.userData.p0 = d.position.clone(); d.userData.r = E.rr(.5, 2); ST.add(d); debris.push(d); }
// ---------- SPACE (spinning Earth) ----------
const SP = new THREE.Group(); const earth = SPK.makeEarth(6); SP.add(earth.G);
// ---------- BEACH (rising ocean) ----------
const BE = new THREE.Group();
const sea = TK.sea(400, '#2a8ad0'); BE.add(sea);
{ const sand = L.pmesh(new THREE.PlaneGeometry(200, 30), L.paint('#f2dca0', 'sand', { scale: .4 }), false); sand.rotation.x = -Math.PI / 2; sand.position.set(0, .05, 14); BE.add(sand);
  for (const [x, z] of [[-6, 10], [7, 12], [-12, 16]]) { const p = TK.palm(1.4, x); p.position.set(x, 0, z); BE.add(p); } }
const hump = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#2a8ad0', roughness: .2, metalness: .05, transparent: true, opacity: .92 }));
hump.position.set(0, -.2, -30); hump.scale.set(55, .01, 24); BE.add(hump);
const foam = new THREE.Mesh(new THREE.TorusGeometry(1, .03, 8, 64), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); foam.rotation.x = Math.PI / 2; foam.position.set(0, -.1, -30); foam.scale.set(55, 24, 1); BE.add(foam);
const drops = []; E.srand(8); for (let i = 0; i < 40; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(E.rr(.3, 1.2), 12, 8), hump.material); d.position.set(E.rr(-40, 40), 0, E.rr(-60, -20)); d.userData.v = E.rr(.4, 1); BE.add(d); drops.push(d); }

// ---------- cast ----------
const yo = new Toon({ shirt: '#e8453c', pants: '#2a3a6a', pattern: 'stripes', patternColor: '#ffb0a0', hair: { color: '#2a1a12', style: 'spiky' }, seed: 3 });
const pas = [0, 1].map(i => new Toon({ shirt: ['#3fb39b', '#ffc23a'][i], pants: '#2a2f3a', hat: i ? 'beanie' : null, hatColor: '#3a5aa8', hair: { color: ['#6a3a1e', '#1a1410'][i], style: ['bun', 'side'][i] }, h: 1.72, seed: 40 + i }));
const cast = [yo, ...pas];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt, hd = Q.headTop;
const float = (t) => ({ armL: [100 + Math.sin(t * 2) * 25, 20], armR: [-100 - Math.sin(t * 2.3) * 25, -20], legL: [25 + Math.sin(t * 1.7) * 15, -30], legR: [-10 - Math.sin(t * 1.9) * 15, -20] });
const coverEars = { armL: [165, -150], armR: [-165, 150] };

const ENV = {
  day: { skyTop: '#2a86ea', skyBot: '#d0ecff', fog: ['#d8eeff', 60, 260], hemiSky: '#d0e6ff', hemiGround: '#7a6a50', hemiI: 1.2, sunI: 2.5, sunDir: [-.5, 1, .7], exposure: 1.12, tint: '#ffffff' },
  strange: { skyTop: '#4a3ad8', skyBot: '#ffb8e0', fog: ['#e8c0e8', 60, 260], hemiSky: '#e8d0ff', hemiGround: '#6a5070', hemiI: 1.2, sunI: 2.3, sunColor: '#ffe0f0', sunDir: [-.5, 1, .7], exposure: 1.12, tint: '#fff0fa' },
  space: { skyTop: '#02030a', skyBot: '#050714', stars: true, fog: null, hemiSky: '#6a80c0', hemiGround: '#101020', hemiI: .45, sunI: 2.8, sunColor: '#fff0d8', sunDir: [-1, .3, .6], exposure: 1.0, tint: '#ffffff' },
  storm: { skyTop: '#2a3a6a', skyBot: '#8aa8c8', fog: ['#9ab0c8', 50, 240], hemiSky: '#b0c8e8', hemiGround: '#5a5a50', hemiI: 1.1, sunI: 1.6, sunDir: [-.5, 1, .7], exposure: 1.1, tint: '#eef4ff' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
// lift of "loose" street objects (metres), 0 before second 2
let LIFT = 0;
const streetObjects = (t, lift, fall = 0) => {
  cars.forEach((c, i) => { c.position.y = lift * (.5 + i * .15) * (1 - fall); c.rotation.z = lift * .12 * Math.sin(i + t * .5) * (1 - fall); c.rotation.x = lift * .08 * Math.cos(i * 2 + t * .4) * (1 - fall); });
  dog.visible = true; dog.position.y = .25 + lift * .7 * (1 - fall); dog.rotation.z = lift * .6 * Math.sin(t * .8) * (1 - fall); dog.userData.anim(t, { wag: 2, look: -.2 });
  cup.position.y = 1.1 + lift * 1.0 * (1 - fall); cup.rotation.z = lift * 2 * (1 - fall);
  debris.forEach((d, i) => { d.visible = true; d.position.y = d.userData.p0.y + lift * d.userData.r * (1 - fall); d.rotation.set(t * .3 * lift + i, t * .2 * lift, 0); });
};

// ===================== SHOTS =====================
// 0 — hook: "Durante cinco segundos la gravedad se apaga… y lo peor no es cuando se va."
const C1 = CUT(1), tCin = T(0, 'cinco'), tApa = T(0, 'apaga…'), tPeo = T(0, 'peor');
S(0, C1, 'ST', 'strange', (t, lt) => {
  only(ST, yo, pas[0]); const off = ss(tApa, tApa + 1.5, t); streetObjects(t, off * .25);
  yo.set(0, .25 + off * .15, -3.2, .25); yo.draw(Object.assign(off > .1 ? float(t) : {}, { face: t > tPeo ? 'terror' : off > .1 ? 'shock' : 'neutral', facing: 1, look: [0, -.5], sticker: t > tPeo ? 'sweat' : null, stickerK: 1.3, t }));
  pas[0].set(-1.4, .25 + off * .1, -4.4, .25); pas[0].draw(Object.assign(off > .1 ? float(t + 1) : {}, { face: off > .1 ? 'scared' : 'neutral', facing: 1, look: [.5, -.3], t }));
  const k = easeOut(0, C1, lt); E.cam(v3(lerp(.6, .1, k), lerp(1.6, 1.75, k), lerp(3.4, 2.0, k)), v3(0, 1.5, -3.4), 50, lerp(-4, 2, k)); lens = { focus: 5, blur: 6 };
  fx = (t) => { TK.title(t, ['¿Y SI LA GRAVEDAD', 'DESAPARECIERA', '5 SEGUNDOS?'], tApa + .2, ['#ffffff', '#ffd23f', '#ffffff'], 250, 96);
    if (t > tCin) SPK.stopwatch(W - 170, 560, 110, 5, ss(tCin, tCin + .3, t));
    if (t > tPeo - .05) TK.stamp('LO PEOR VIENE DESPUÉS', W / 2, 340, 66, tPeo - .05, t, -.06, '#e8263a'); E.vignette(.4); };
}, { hard: true });
// 1-2 — "Segundo uno: la Tierra gira a más de mil seiscientos kilómetros por hora en el ecuador." the spinning globe
const C3 = CUT(3), tKm = T(2, 'kilómetros'), tEcu = T(2, 'ecuador.');
S(C1, C3, 'SP', 'space', (t, lt) => {
  only(SP); earth.planet.rotation.y = t * .5; earth.clouds.rotation.y = t * .55; earth.G.rotation.z = .41;
  const k = easeOut(0, C3 - C1, lt); E.cam(v3(lerp(-4, 0, k), lerp(3, 1, k), lerp(26, 21, k)), v3(0, 0, 0), 46, 0); lens = { focus: 21, blur: 0 };
  fx = (t) => { HK.secCard(1, C1 + .05, t);
    ctx.save(); ctx.globalAlpha = ss(SEG(2), SEG(2) + .3, t); ctx.lineWidth = 12; ctx.strokeStyle = '#ffd23f'; ctx.setLineDash([30, 18]); ctx.lineDashOffset = -t * 120; ctx.beginPath(); ctx.ellipse(W / 2, 960, 470, 90, -.41, Math.PI * .05, Math.PI * .95); ctx.stroke(); ctx.restore();
    if (t > tKm - .2) { E.bigText('+1.600 KM/H', W / 2, 1460, 120, { color: '#ffd23f', stroke: INK, scale: backOut(tKm - .2, tKm + .05, t), rot: -.03 }); }
    if (t > tEcu - .05) F.pill('EN EL ECUADOR', W / 2, 1610, 64, '#3a7fd8', tEcu - .05, t); E.vignette(.35); };
}, { hard: true });
// 3 — "Sin nada que te sujete, sales disparado en línea recta…" you drift off the ground on a straight dashed line
const C4 = CUT(4), tSal = T(3, 'sales'), tLin = T(3, 'línea');
S(C3, C4, 'ST', 'strange', (t, lt) => {
  only(ST, yo); streetObjects(t, .2);
  const up = ss(tSal - .3, C4 + .3, t); yo.set(lerp(0, .5, up), .25 + .12 + up * .18, -3.2, .25); yo.draw(Object.assign(float(t), { face: t > tSal ? 'terror' : 'scared', facing: 1, look: [.6, -.4], rot: lerp(0, -8, up), sticker: 'sweat', stickerK: 1.3, t }));
  E.cam(v3(lerp(-.8, -.2, lt), 1.2, lerp(3.6, 3.0, lt)), v3(.2, 1.3, -3.2), 48, -3); lens = { focus: 4, blur: 8 };
  fx = (t) => { const [x, y] = TK.toScreen(.2, .3, -3.2); const a = ss(tLin - .3, tLin + .1, t); SPK.arrow2d(x - 400, y + 60, x + 500, y - 120, '#ffd23f', a); if (t > tLin) F.pill('EN LÍNEA RECTA', W / 2, 330, 72, '#e8453c', tLin, t);
    E.speedLines(t, .25 * ss(tSal, tSal + .4, t), 'radial'); E.vignette(.4); };
}, { hard: true });
// 4-5 — "Segundo dos: todo lo que no está anclado flota: autos, perros, el café de alguien." slow-motion float
const C6 = CUT(6), tAut = T(5, 'autos,'), tPer = T(5, 'perros,'), tCaf = T(5, 'café');
S(C4, C6, 'ST', 'strange', (t, lt) => {
  only(ST, yo, pas[1]); LIFT = lerp(.25, 1.0, ss(C4, C6, t)); streetObjects(t, LIFT);
  yo.set(.4, .62, -3.2, .25); yo.draw(Object.assign(float(t), { face: 'shock', facing: -1, look: [-.6, 0], t }));
  pas[1].set(1.6, .25 + .35 + LIFT * .1, -4.8, .25); pas[1].draw(Object.assign(float(t + 2), { face: t > tCaf ? 'crying' : 'scared', facing: -1, look: [-.5, .5], armL: [130, -20], t }));
  const cam = t < tPer ? [v3(-.5, 2.6, 9.5), v3(0, 1.2, -1.5)] : t < tCaf ? [v3(-1.2, 1.4, -2.6), v3(-2.4, 1.0, -6.6)] : [v3(2.2, 1.9, -2.4), v3(1.3, 1.8, -4.6)];
  E.cam(cam[0], cam[1], 46, Math.sin(t * .8) * 3); lens = { focus: cam[0].distanceTo(cam[1]), blur: 8 };
  fx = (t) => { HK.secCard(2, C4 + .05, t); if (t > tAut && t < tPer) F.pill('AUTOS', W / 2, 560, 90, '#3a7fd8', tAut, t); if (t > tPer && t < tCaf) F.pill('PERROS', W / 2, 560, 90, '#c8873a', tPer, t); if (t > tCaf) F.pill('EL CAFÉ', W / 2, 560, 90, '#5a3a22', tCaf, t);
    if (t > tCaf) { const [x, y] = TK.toScreen(cup.position.x, cup.position.y + .1, cup.position.z); ctx.save(); for (let i = 0; i < 8; i++) { const a = i / 8 * 7 + t, r = 30 + (t - tCaf) * 90; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y - 20 + Math.sin(a) * r * .6, 12, 0, 7); ctx.fillStyle = '#6a3a1a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); } ctx.restore(); }
    E.vignette(.4); };
}, { hard: true });
// 6-7 — "Segundo tres: los océanos… empiezan a levantarse." the sea bulges up towards the sky
const C8 = CUT(8), tOce = T(7, 'océanos,'), tLev = T(7, 'levantarse.');
S(C6, C8, 'BE', 'storm', (t, lt) => {
  only(BE, yo); sea.userData.wave(t, 1.2); const k = ss(tOce, C8 + .3, t);
  hump.scale.set(55, lerp(.01, 30, k), 24); foam.position.y = -.1 + k * 1.5;
  drops.forEach((d, i) => { d.position.y = k * (6 + i % 7 * 3) * d.userData.v + Math.sin(t + i) * .3; });
  yo.set(-.4, .45, 12, .05); yo.draw(Object.assign(float(t), { back: true, facing: 1, t }));
  E.cam(v3(lerp(1.5, 1.0, lt), 1.5, lerp(21, 20, lt)), v3(0, lerp(3, 8, k), -20), 52, -2); lens = { focus: 30, blur: 0 };
  fx = (t) => { HK.secCard(3, C6 + .05, t); if (t > tLev - .1) E.bigText('¡EL MAR SUBE!', W / 2, 560, 110, { color: '#ffffff', stroke: INK, scale: backOut(tLev - .1, tLev + .15, t), rot: -.04 }); E.vignette(.4); };
}, { hard: true });
// 8-9 — "Segundo cuatro: el aire empieza a escaparse hacia el espacio y te zumban los oídos."
const C10 = CUT(10), tAir = T(9, 'aire'), tZum = T(9, 'zumban');
S(C8, C10, 'ST', 'strange', (t, lt) => {
  only(ST, yo); streetObjects(t, 1.1); const ears = t > tZum - .2;
  yo.set(.4, .7, -3.2, .25); yo.draw(Object.assign(float(t), ears ? coverEars : {}, { face: ears ? 'pain' : 'scared', facing: 1, look: [0, -.6], headTilt: ears ? Math.sin(t * 30) * 4 : 0, sticker: ears ? 'shiver' : null, stickerK: 1.3, t }));
  E.cam(v3(lerp(.6, .5, lt), 2.0, lerp(2.4, 2.0, lt)), v3(.4, 1.9, -3.2), 44, ears ? shake(t, tZum, .15, 2) * .4 : 0); lens = { focus: 2.6, blur: 12 };
  fx = (t) => { HK.secCard(4, C8 + .05, t); ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(Math.PI / 2); ctx.translate(-W / 2, -H / 2); F.wind(t, .8 * ss(tAir, tAir + .4, t), -1, 60, '220,240,255'); ctx.restore();
    if (ears) { const [x, y] = hd(yo, -.25); for (const sx of [-1, 1]) Q.soundRings(x + sx * 120, y, t, .9, { r: 130, col: '#ff3a3a' }); F.pill('¡ZUMBIDO!', W / 2, 560, 80, '#e8263a', tZum, t); } E.vignette(.45); };
}, { hard: true });
// 10-11 — "Segundo cinco: ya estás a unos cuarenta centímetros del suelo…" side view, a ruler beside your feet
const C12 = CUT(12), tCua = T(11, 'cuarenta');
S(C10, C12, 'ST', 'strange', (t, lt) => {
  only(ST, yo); streetObjects(t, 1.2); dog.visible = false; debris.forEach(d => d.visible = false); yo.set(0, .4, -3.2, 0); yo.draw(Object.assign(float(t), { legL: [6, 0], legR: [-6, 0], face: 'frozen', facing: 1, look: [0, .7], t }));
  E.cam(v3(.2, 1.1, lerp(.9, .5, lt)), v3(0, .1, -3.2), 46, 0); lens = { focus: 4, blur: 6 };
  fx = (t) => { HK.secCard(5, C10 + .05, t); const [, yG] = TK.toScreen(0, 0, -3.2), [, yF] = TK.toScreen(0, .4, -3.2);
    HK.ruler(W / 2 + 230, yG, (yG - yF), ss(SEG(11), tCua + .4, t), ss(C10, C10 + .3, t)); E.vignette(.4); };
}, { hard: true });
// 12 — "Y entonces… la gravedad vuelve." a freeze-frame beat, everything hangs in the air; red flash
const C13 = CUT(13), tVue = T(12, 'vuelve.');
S(C12, C13, 'ST', 'strange', (t, lt) => {
  only(ST, yo, pas[1]); X.lie(yo, false); streetObjects(t, 1.25); yo.set(.4, .7, -3.2, .25); yo.draw(Object.assign(float(t), { face: t > tVue ? 'terror' : 'frozen', facing: -1, look: [0, .8], sticker: t > tVue ? 'exclaim' : null, stickerK: 1.4, t }));
  pas[1].set(1.6, .7, -4.8, .25); pas[1].draw(Object.assign(float(t + 2), { face: 'terror', facing: -1, look: [-.5, .5], t }));
  E.cam(v3(lerp(-2.4, -1.8, lt), 2.6, lerp(5.0, 4.4, lt)), v3(.2, 1.1, -3.4), 50, lerp(0, -6, ss(tVue, C13, t))); lens = { focus: 5.6, blur: 5 };
  fx = (t) => { if (t > tVue) { E.flash(.35 * (1 - ss(tVue, tVue + .3, t)), '255,40,40'); E.bigText('¡VUELVE!', W / 2, 400, 140, { color: '#e8263a', stroke: INK, scale: backOut(tVue, tVue + .2, t), rot: -.05 }); } E.vignette(.5); };
}, { hard: true });
// 13 — "Todo lo que subió cae al mismo tiempo." CRASH: cars slam down, dust, a hard shake
const C14 = CUT(14), tCae = T(13, 'cae');
S(C13, C14, 'ST', 'strange', (t, lt) => {
  only(ST, yo, pas[1]); const f = easeIn(tCae - .15, tCae + .05, t); streetObjects(t, 1.25, f);
  const down = t > tCae;
  yo.set(.4, .25 + .45 * (1 - f), -3.2, .25); X.lie(yo, down, Math.PI / 2); yo.draw(Object.assign(down ? { armL: [150, 0] } : float(t), { rot: down ? -90 : 0, face: down ? 'dizzy' : 'terror', facing: 1, sticker: down ? 'dizzystars' : null, stickerK: t, t }));
  pas[1].set(1.6, .25 + .45 * (1 - f), -4.8, .25); pas[1].draw(Object.assign(down ? { legL: [70, -60], legR: [80, -70], lean: 20 } : float(t + 2), { face: down ? 'pain' : 'terror', facing: -1, t }));
  E.cam(v3(-1.6, 2.2, 4.6), v3(.2, .9, -3.4), 50, shake(t, tCae, 1.4, .7) * 2); lens = { focus: 5.6, blur: 4 };
  fx = (t) => { if (down) { E.flash(.8 * (1 - ss(tCae, tCae + .25, t))); const a = 1 - ss(tCae + .2, C14, t); ctx.save(); for (let i = 0; i < 18; i++) { E.srand(i + 3); const x = E.rr(0, W), y = E.rr(1000, 1500), r = (60 + (t - tCae) * 160) * E.rr(.6, 1.3); ctx.globalAlpha = .6 * a; const gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(225,210,185,.9)'); gr.addColorStop(1, 'rgba(225,210,185,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } ctx.restore();
      TK.sticker('¡PUM!', W / 2, 520, 200, '#ffd23f', tCae, t, -.1); } E.vignette(.5); };
}, { hard: true });
// 14 — "¿Tú sobrevivirías?" the dust settles; you lie flat, dizzy
S(C14, END, 'ST', 'day', (t, lt) => {
  only(ST, yo); streetObjects(t, 0); X.lie(yo, true, Math.PI / 2); yo.set(.4, .25, -3.2, .25); yo.draw({ rot: -90, face: 'dizzy', facing: 1, armL: [150, 0], armR: [-150, 0], sticker: 'dizzystars', stickerK: t, t });
  E.cam(v3(.4, lerp(2.4, 3.0, lt), lerp(-.6, -.2, lt)), v3(.4, .4, -3.2), 48, 0); lens = { focus: 3.2, blur: 6 };
  fx = (t) => { E.bigText('¿TÚ', W / 2, 330, 120, { color: '#ffffff', stroke: INK, scale: backOut(C14, C14 + .25, t), rot: -.03 }); E.bigText('SOBREVIVIRÍAS?', W / 2, 470, 104, { color: '#ffd23f', stroke: INK, scale: backOut(C14 + .12, C14 + .37, t), rot: .03 });
    HK.commentCTA('COMENTA', C14 + .4, t, 1520); TK.blackout(ss(END - .35, END, t)); E.vignette(.4); };
}, { hard: true });

E.run({
  duration: END, sets: { ST, SP, BE }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, 0), shot.set === 'BE' ? 50 : 24); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.2, push: .05, kick: .14 }, xfade: 4 / 30,
});
