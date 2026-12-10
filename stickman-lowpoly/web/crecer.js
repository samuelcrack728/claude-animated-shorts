// SI CRECIERAS UN METRO CADA DÍA — guion del usuario (canal curiosidades), cartoon 3D, grado cine, 60 fps,
// voz narrador Jorge, ~53 s. Día a día: 2,70 m (casi el récord), el aro desde arriba, cara a cara con una jirafa,
// el corazón que no da abasto, un edificio de 4 pisos, 70 toneladas, la ley cuadrado-cubo (¡crac!), la Torre Eiffel y el Everest.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as HK from './histkit.js';
import * as SPK from './space.js';
import * as I from './ifkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.3, contrast: .34, split: .55, grain: .03, ca: 1.4 });
const { T, CUT, SEG, END, WD } = await K.timing('crecer');

// ---------- TOWN ----------
const CT = TK.city({ seed: 31, tall: 22 }); const TW = CT.G;
const bld4 = TK.tower(9, 12, 8, '#f2b48a', { seed: 5 }); bld4.position.set(8, 0, -3); TW.add(bld4); // 4-storey building, right by the giant
const truck = I.foodTruck(); truck.position.set(-5, 0, 2.2); truck.rotation.y = Math.PI / 2; TW.add(truck);
const bedP = I.bed(); bedP.position.set(-1.6, 0, 1.2); bedP.rotation.y = .4; TW.add(bedP);
const shoe = (x) => { const s = L.rbox(.28, .14, .1, .05, '#e8453c', 'grain'); s.position.set(x, .07, 1.6); TW.add(s); return s; }; const shoes = [shoe(-.2), shoe(.15)];
// ---------- COURT ----------
const CO = new THREE.Group();
{ const g = L.pmesh(new THREE.PlaneGeometry(400, 400), L.paint('#5fae4a', 'grass', { scale: .3 }), false); g.rotation.x = -Math.PI / 2; CO.add(g);
  const f = L.pmesh(new THREE.PlaneGeometry(28, 15), L.paint('#d8924a', 'wood', { scale: .6 }), false); f.rotation.x = -Math.PI / 2; f.position.y = .02; CO.add(f);
  const lineM = (w, d, x, z) => { const l = L.pbox(w, .01, d, '#ffffff', 'grain'); l.position.set(x, .03, z); CO.add(l); };
  lineM(28, .08, 0, -7.5); lineM(28, .08, 0, 7.5); lineM(.08, 15, 0, 0); lineM(.08, 15, -14, 0); lineM(.08, 15, 14, 0);
  const key = L.pmesh(new THREE.PlaneGeometry(5.8, 4.9), L.paint('#c0283a', 'grain'), false); key.rotation.x = -Math.PI / 2; key.position.set(-11.1, .025, 0); CO.add(key);
  for (const x of [-30, -16, 16, 30]) for (const z of [-14, 14]) { const t = TK.tree(1.3, x + z); t.position.set(x, 0, z); CO.add(t); } }
const hp = I.hoop(); hp.position.set(-13.4, 0, 0); hp.rotation.y = Math.PI / 2; CO.add(hp);
// ---------- SAVANNA ----------
const SV = new THREE.Group();
{ const g = L.terrain(400, 80, '#d8b060', 1.2, 'sand', { scale: .3 }); SV.add(g);
  for (const [x, z, s] of [[-14, -18, 2.2], [12, -26, 2.6], [30, -40, 3], [-34, -36, 2.8]]) { const t = TK.tree(s, x); t.position.set(x, 0, z); t.scale.y = .7; SV.add(t); } }
const jir = I.giraffe(); jir.center.set(.5, 18 / 640); jir.position.set(1.9, 0, -2); SV.add(jir); // h ≈ 5.4 m
// ---------- PARIS ----------
const PA = new THREE.Group();
{ const g = L.pmesh(new THREE.PlaneGeometry(1200, 1200), L.paint('#7aae58', 'grass', { scale: .15 }), false); g.rotation.x = -Math.PI / 2; PA.add(g); E.srand(9);
  for (let i = 0; i < 70; i++) { const w = E.rr(4, 8), h = E.rr(5, 9); const b = TK.house(w, w, ['#f4e2c8', '#e8d4b0', '#f0e8dc'][i % 3], '#5a6a80'); b.position.set(E.rr(-160, 160), 0, E.rr(-160, 60)); if (Math.abs(b.position.x) < 30 && b.position.z > -30) b.position.x += 60; PA.add(b); } }
const tower = I.eiffel(40); tower.position.set(-14, 0, -6); PA.add(tower);
// ---------- EVEREST ----------
const EV = new THREE.Group();
const peak = I.mountain(78, 58, 4); peak.position.set(0, 0, -60); EV.add(peak);
for (const [x, z, h, r] of [[-130, -150, 55, 55], [140, -160, 60, 60]]) { const m = I.mountain(h, r, x); m.position.set(x, 0, z); EV.add(m); }
{ const g = L.pmesh(new THREE.PlaneGeometry(2000, 2000), L.paint('#dfe8f2', 'grain', { scale: .1 }), false); g.rotation.x = -Math.PI / 2; EV.add(g);
  for (let i = 0; i < 16; i++) { E.srand(i + 4); const c = TK.cloud(E.rr(8, 14), i); c.position.set(E.rr(-160, 160), E.rr(28, 40), E.rr(-80, 40)); EV.add(c); } }

// ---------- cast ----------
const yo = new Toon({ shirt: '#3fb39b', pants: '#2a3a6a', pattern: 'stripes', patternColor: '#9fe0cc', hair: { color: '#6a3a1e', style: 'side' }, seed: 9 });
const p1 = new Toon({ shirt: '#ffc23a', pants: '#3a3138', hat: 'cap', hatColor: '#3a5aa8', hair: { color: '#1a1410', style: 'side' }, h: 1.75, seed: 71 });
const coach = [0, 1, 2].map(i => new Toon({ shirt: ['#e8453c', '#3a7fd8', '#7a3ad8'][i], pants: '#2a2f3a', tie: ['#ffd23f', '#ffffff', '#ffd23f'][i], hair: { color: ['#2a1a12', '#8a8a8a', '#4a3020'][i], style: ['bowl', 'side', 'bun'][i] }, h: 1.75, seed: 80 + i }));
const cast = [yo, p1, ...coach];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
// grow the hero to h metres
const grow = (h) => X.setScale(yo, h / 1.8);
const head = (x, h, z, dy = 0) => TK.toScreen(x, h + dy, z);
// frame a standing giant of height h (camera distance scales with h)
const gcam = (x, z, h, o = {}) => E.cam(v3(x + (o.dx ?? .25) * h, (o.cy ?? .45) * h, z + (o.d ?? 1.6) * h), v3(x + (o.lx ?? 0) * h, (o.ly ?? .5) * h, z), o.fov ?? 46, o.roll ?? 0);

const ENV = {
  day: { skyTop: '#2a86ea', skyBot: '#d0ecff', fog: ['#d8eeff', 80, 420], hemiSky: '#d0e6ff', hemiGround: '#7a6a50', hemiI: 1.2, sunI: 2.5, sunDir: [-.5, 1, .7], exposure: 1.12, tint: '#ffffff' },
  warm: { skyTop: '#3a7ad8', skyBot: '#ffe0b0', fog: ['#ffe0b8', 80, 420], hemiSky: '#ffe8d0', hemiGround: '#7a6040', hemiI: 1.2, sunI: 2.7, sunColor: '#ffe0b0', sunDir: [-.6, .8, .6], exposure: 1.14, tint: '#fff6ea' },
  dusk: { skyTop: '#2a2a7a', skyBot: '#ff9a6a', fog: ['#f0a080', 60, 380], hemiSky: '#ffd0c0', hemiGround: '#5a4050', hemiI: 1.1, sunI: 2.4, sunColor: '#ffb090', sunDir: [-.8, .5, .6], exposure: 1.12, tint: '#fff0e8' },
  high: { skyTop: '#0a2a7a', skyBot: '#a8d4ff', fog: ['#c8e0f8', 200, 1600], hemiSky: '#e0f0ff', hemiGround: '#8090a0', hemiI: 1.25, sunI: 2.8, sunDir: [-.5, .8, .7], exposure: 1.12, tint: '#ffffff' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {}, SUN = [v3(0, 0, 0), 30];

// ===================== SHOTS =====================
// 0 — hook: "Si crecieras un metro cada día, en dos semanas tu propio cuerpo te destruiría."
const C1 = CUT(1), tMet = T(0, 'metro'), tSem = T(0, 'semanas'), tDes = T(0, 'destruiría.');
S(0, C1, 'TW', 'day', (t, lt) => {
  only(TW, yo); bedP.visible = false; shoes.forEach(s => s.visible = false); const h = lerp(1.8, 3.2, easeIn(tMet, C1, t)); grow(h);
  yo.set(0, 0, -1, 0); yo.draw({ face: t > tDes - .2 ? 'terror' : t > tMet ? 'shock' : 'smile', facing: 1, look: [0, -.4], armL: t > tMet ? [60, 40] : [8, 10], sticker: t > tDes - .2 ? 'sweat' : null, stickerK: 1.3, t });
  E.cam(v3(lerp(1.0, .5, lt), lerp(1.2, 1.6, lt), lerp(4.0, 5.4, lt)), v3(0, h * .5, -1), 48, lerp(-3, 3, lt)); SUN = [v3(0, 0, 0), 30]; lens = { focus: 6.5, blur: 6 };
  fx = (t) => { TK.title(t, ['¿Y SI CRECIERAS', '1 METRO', 'CADA DÍA?'], tSem - .1, ['#ffffff', '#ffd23f', '#ffffff'], 260, 104);
    const [, yT] = head(0, h, -1), [, yG] = head(0, 0, -1); X.heightChart(W - 150, yT, yG, ss(0, .4, t), h.toFixed(2).replace('.', ',') + ' m', 1, '#e8453c');
    if (t > tSem - .1) TK.stamp('2 SEMANAS', W / 2, 330, 96, tSem - .1, t, -.06, '#7a3ad8'); if (t > tDes - .1) TK.stamp('TE DESTRUYE', W / 2, 480, 86, tDes - .1, t, .05); E.vignette(.4); };
}, { hard: true });
// 1-3 — "Día uno: mides dos metros setenta. Ya casi igualas al hombre más alto de la historia."
const C4 = CUT(4), tMid = T(2, 'mides'), tAlt = T(3, 'alto');
S(C1, C4, 'TW', 'day', (t, lt) => {
  only(TW, yo, p1); grow(2.7);
  yo.set(-.55, 0, -1, 0); yo.draw({ face: t > tAlt ? 'smug' : 'content', facing: 1, look: [.4, .5], t });
  p1.set(.65, 0, -1, 0); p1.draw({ face: 'shock', facing: -1, look: [-.4, -.7], armR: [-30, -60], t });
  E.cam(v3(lerp(.6, .3, lt), 1.5, lerp(7.2, 6.4, lt)), v3(.05, 1.45, -1), 46, 0); lens = { focus: 7, blur: 6 };
  fx = (t) => { Q.dayCard(1, C1 + .05, t, { bg: '#3fb39b' }); const [, yT] = head(-.55, 2.7, -1), [, yG] = head(-.55, 0, -1); X.heightChart(110, yT, yG, ss(tMid, tMid + .6, t), '2,70 m', ss(tMid - .2, tMid, t), '#3fb39b');
    if (t > tAlt) I.callout('RÉCORD: 2,72 m', W / 2, 560, W / 2 - 40, yT, tAlt, t, '#ffd23f', 64); E.vignette(.4); };
}, { hard: true });
// 4-6 — "Día dos: miras un aro de baloncesto desde arriba. Todos los equipos quieren ficharte."
const C7 = CUT(7), tAro = T(5, 'aro'), tArr = T(5, 'arriba.'), tEqu = T(6, 'equipos');
S(C4, C7, 'CO', 'warm', (t, lt) => {
  only(CO, yo, ...coach); grow(3.7); const team = t > SEG(6) - .1;
  yo.set(-12.2, 0, .4, 0); yo.draw({ face: team ? 'blissful' : 'smug', facing: -1, look: [-.6, .7], armR: team ? [-60, -30] : [-8, -10], sticker: team ? 'sparkle' : null, stickerK: 1.2, t });
  coach.forEach((c, i) => { c.group.visible = team; c.set(-10.4 + i * .85, 0, 1.6 + (i % 2) * .5, 0); c.draw({ face: ['happy', 'grin', 'happy'][i], facing: -1, look: [-.4, -.7], armL: [140 + Math.sin(t * 8 + i) * 15, 20], t }); });
  if (!team) E.cam(v3(lerp(-11.6, -12.0, lt), lerp(3.9, 3.7, lt), lerp(4.6, 4.0, lt)), v3(-12.7, 2.95, .2), 48, -3), lens = { focus: 4.2, blur: 6 };
  else E.cam(v3(-8.0, 2.4, 9.8), v3(-11.4, 1.9, .8), 46, 2), lens = { focus: 9.8, blur: 5 };
  fx = (t) => { Q.dayCard(2, C4 + .05, t, { bg: '#3fb39b' }); if (!team && t > tArr - .1) F.pill('3,70 m', W / 2, 560, 90, '#3fb39b', tArr - .1, t);
    if (team) { coach.forEach((c, i) => { if (t > tEqu + i * .2) { const [x, y] = TK.toScreen(c.sprite.position.x, 2.1, c.sprite.position.z); X.speech(['¡FICHA CON NOSOTROS!', '¡CON NOSOTROS!', '¡AQUÍ!'][i], x, y - 60 - i * 110, 44, tEqu + i * .2, t); } }); }
    E.vignette(.4); };
}, { hard: true });
// 7-8 — "Día cuatro: miras a una jirafa a los ojos." eye-to-eye with a giraffe on the savanna
const C9 = CUT(9), tJir = T(8, 'jirafa'), tOjo = T(8, 'ojos.');
S(C7, C9, 'SV', 'warm', (t, lt) => {
  only(SV, yo); grow(5.7); jir.visible = true; jir.userData.redraw(t, -1);
  yo.set(4.4, 0, -2, 0); yo.draw({ face: t > tOjo - .1 ? 'shock' : 'smile', facing: -1, look: [-.8, 0], t });
  const k = easeOut(C7, C9, t); E.cam(v3(3.2, lerp(3.4, 4.6, k), lerp(15, 11, k)), v3(3.2, lerp(3.0, 4.2, k), -2), 46, 0); SUN = [v3(3, 0, -2), 30]; lens = { focus: lerp(16, 10.6, k), blur: 5 };
  fx = (t) => { Q.dayCard(4, C7 + .05, t, { bg: '#3fb39b' }); if (t > tJir) F.pill('5,70 m', W / 2, 1560, 86, '#3fb39b', tJir, t);
    if (t > tOjo - .1) { const [x1, y1] = head(4.4, 5.7, -2, -.6), [x2] = head(1.9, 5.4, -2); ctx.save(); ctx.setLineDash([16, 12]); ctx.lineWidth = 8; ctx.strokeStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(x1 - 60, y1); ctx.lineTo(x2 + 140, y1); ctx.stroke(); ctx.restore(); TK.sticker('¡HOLA!', W / 2, 460, 110, '#ffd23f', tOjo, t, -.06); }
    E.vignette(.4); };
}, { hard: true });
// 9 — "Ya no te queda ropa, ni cama, ni zapatos." the giant over a tiny bed and tiny shoes, clothes bursting
const C10 = CUT(10), tRop = T(9, 'ropa,'), tCam = T(9, 'cama,'), tZap = T(9, 'zapatos.');
S(C9, C10, 'TW', 'day', (t, lt) => {
  only(TW, yo); bedP.visible = true; shoes.forEach(s => s.visible = true); grow(5.7);
  yo.set(.4, 0, -1.2, 0); yo.draw({ face: 'sad', facing: -1, look: [-.4, .8], squash: t > tRop ? .02 * Math.sin(t * 30) : 0, sticker: 'sweat', stickerK: 1.2, t });
  E.cam(v3(lerp(1.4, .8, lt), lerp(2.2, 2.6, lt), lerp(11.5, 10.5, lt)), v3(-.2, 2.6, -.2), 48, 0); lens = { focus: 10.8, blur: 5 };
  fx = (t) => { if (t > tRop) { TK.sticker('¡RAS!', W / 2 + 230, 700, 100, '#ffffff', tRop, t, .1); TK.stamp('SIN ROPA', W / 2, 360, 76, tRop, t, -.08); }
    if (t > tCam) TK.stamp('SIN CAMA', W / 2 - 120, 500, 72, tCam, t, .05, '#7a3ad8'); if (t > tZap) TK.stamp('SIN ZAPATOS', W / 2 + 80, 640, 72, tZap, t, -.05, '#1e88e5'); E.vignette(.4); };
}, { hard: true });
// 10-11 — "Día siete: tu corazón sufre para subir la sangre hasta tu cabeza." cutaway: a long climb for the blood
const C12 = CUT(12), tCor = T(11, 'corazón'), tCab = T(11, 'cabeza.');
S(C10, C12, 'TW', 'dusk', (t, lt) => {
  only(TW, yo); bedP.visible = false; shoes.forEach(s => s.visible = false); grow(8.7);
  yo.set(0, 0, -1.4, 0); yo.draw({ face: 'strain', facing: 1, look: [0, -.4], sticker: 'sweat', stickerK: 1.3, t });
  gcam(0, -1.4, 8.7, { d: 1.75, cy: .5, ly: .52, dx: .05 }); SUN = [v3(0, 0, -1), 30]; lens = { focus: 15, blur: 0 };
  fx = (t) => { Q.dayCard(7, C10 + .05, t, { bg: '#3fb39b' }); const [x, yH] = head(0, 8.7, -1.4, -1.2), [, yC] = head(0, 5.2, -1.4);
    if (t > tCor - .2) { const a = ss(tCor - .2, tCor + .2, t); I.bloodClimb(x + 20, yC, yH, t, .35); I.heart(x + 20, yC, 1.2, t, 3.2, a); F.gauge(170, 640, 110, .95, 'PRESIÓN', a, '#e8263a'); }
    if (t > tCab - .1) I.callout('¡MUY ARRIBA!', W / 2, 340, x, yH, tCab - .1, t, '#ffd23f', 62); E.vignette(.45); };
}, { hard: true });
// 12 — "Te mareas con solo levantarte." you stand up from sitting and the world spins
const C13 = CUT(13), tLev = T(12, 'levantarte.');
S(C12, C13, 'TW', 'dusk', (t, lt) => {
  only(TW, yo); grow(8.7); const up = ss(SEG(12), tLev, t);
  yo.set(0, lerp(-2.2, 0, up), -1.4, 0); yo.draw({ face: up > .6 ? 'dizzy' : 'strain', facing: 1, rot: up > .6 ? Math.sin(t * 5) * 6 : 0, sticker: up > .6 ? 'dizzystars' : null, stickerK: t, t });
  gcam(0, -1.4, 8.7, { d: 1.4, cy: .5, ly: .55, dx: -.1, roll: up > .6 ? Math.sin(t * 4) * 7 : 0 }); lens = { focus: 12, blur: 0 };
  fx = (t) => { if (up > .6) { ctx.save(); ctx.globalAlpha = .25 * (up - .6) / .4; ctx.translate(W / 2, H / 2); ctx.rotate(Math.sin(t * 4) * .05); ctx.translate(-W / 2, -H / 2); ctx.drawImage(ctx.canvas, 18, 0); ctx.restore(); TK.sticker('¡MAREO!', W / 2, 480, 120, '#7fd4ff', tLev - .2, t, -.06); } E.vignette(.5); };
}, { hard: true });
// 13-14 — "Día diez: eres tan alto como un edificio de cuatro pisos."
const C15 = CUT(15), tEdi = T(14, 'edificio');
S(C13, C15, 'TW', 'day', (t, lt) => {
  only(TW, yo); grow(11.7); yo.set(1.6, 0, -1.6, 0); yo.draw({ face: 'smug', facing: 1, look: [.5, 0], armL: [80, 40], t });
  const k = easeOut(C13, C15, t); E.cam(v3(lerp(5, 4, k), lerp(3, 6, k), lerp(28, 25, k)), v3(4.4, 6.2, -2), 46, lerp(-4, 0, k)); SUN = [v3(4, 0, -2), 40]; lens = { focus: 26, blur: 0 };
  fx = (t) => { Q.dayCard(10, C13 + .05, t, { bg: '#3fb39b' }); const [, yT] = head(1.6, 11.7, -1.6), [, yG] = head(1.6, 0, -1.6);
    if (t > tEdi - .1) { X.heightChart(110, yT, yG, ss(tEdi - .1, tEdi + .5, t), '11,7 m', 1, '#3fb39b'); F.pill('= 4 PISOS', W / 2 + 200, 560, 78, '#e8453c', tEdi, t); } E.vignette(.4); };
}, { hard: true });
// 15 — "Te comes un camión de comida y sigues con hambre." the food truck goes up… gone; the belly still growls
const C16 = CUT(16), tCom = T(15, 'comes'), tHam = T(15, 'hambre.');
S(C15, C16, 'TW', 'day', (t, lt) => {
  only(TW, yo); grow(11.7); const lift = ss(tCom - .2, tCom + .8, t), eaten = t > tCom + .9;
  truck.visible = !eaten; truck.position.set(lerp(-5, -1.2, lift), lerp(0, 8.6, lift), lerp(2.2, -.6, lift)); truck.rotation.z = lift * .6;
  yo.set(1.6, 0, -1.6, 0); yo.draw({ face: eaten ? (t > tHam - .3 ? 'sad' : 'blissful') : 'grin', facing: -1, look: [-.6, -.2], armR: [lerp(-10, -150, lift), lerp(-10, -30, lift)], mouthOpen: lift > .7 && !eaten ? 1 : 0, t });
  E.cam(v3(-2.4, 6.2, 20), v3(-.2, 7.4, -1), 46, 0); lens = { focus: 21, blur: 0 };
  fx = (t) => { if (eaten) TK.sticker('¡ÑAM!', W / 2 - 120, 420, 140, '#ffd23f', tCom + .9, t, -.08); if (t > tHam - .2) { TK.sticker('GRRR…', W / 2 + 120, 1520, 110, '#ffffff', tHam - .2, t, .06); F.pill('¡SIGUE CON HAMBRE!', W / 2, 600, 70, '#e8453c', tHam, t); } E.vignette(.4); };
}, { hard: true });
// 16-18 — "Día quince: eres diez veces más alto, pero pesas mil veces más. ¡Setenta toneladas!"
const C19 = CUT(19), tDie = T(17, 'diez'), tMil = T(17, 'mil'), tSet = T(18, '¡Setenta');
S(C16, C19, 'TW', 'day', (t, lt) => {
  only(TW, yo); truck.visible = false; grow(16.7); yo.set(1, 0, -1.6, 0); yo.draw({ face: t > tSet ? 'terror' : 'neutral', facing: 1, look: [0, .6], sticker: t > tSet ? 'sweat' : null, stickerK: 1.4, t });
  const k = easeOut(C16, C19, t); E.cam(v3(lerp(-3, -1, k), 1.0, lerp(16, 14, k)), v3(1, 11, -1.6), 56, lerp(5, 8, k)); SUN = [v3(0, 0, -2), 40]; lens = { focus: 16, blur: 0 };
  fx = (t) => { Q.dayCard(15, C16 + .05, t, { bg: '#3fb39b' });
    if (t > tDie - .1) F.pill('x10 MÁS ALTO', W / 2, 1460, 78, '#3fb39b', tDie - .1, t); if (t > tMil - .1) F.pill('x1.000 MÁS PESO', W / 2, 1590, 78, '#e8263a', tMil - .1, t);
    if (t > tSet - .1) { const k2 = easeIn(tSet - .1, tSet + .2, t); ctx.save(); ctx.translate(W / 2, lerp(-200, 560, k2)); ctx.rotate(-.05); E.roundRect(-230, -120, 460, 240, 40); ctx.fillStyle = '#3a3a44'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(0, -150, 50, Math.PI, 0); ctx.lineWidth = 22; ctx.stroke(); TK.text(ctx, '70 T', 0, 10, 140, '#ffd23f'); ctx.restore(); }
    E.vignette(.4); };
}, { hard: true });
// 19-20 — "Y ese es el problema: tus huesos solo aguantan cien veces más." X-ray view: load 1.000 vs strength 100
const C21 = CUT(21), tHue = T(20, 'huesos'), tCie = T(20, 'cien');
S(C19, C21, 'TW', 'dusk', (t, lt) => {
  only(TW, yo); grow(16.7); yo.set(1, 0, -1.6, 0); yo.draw({ face: 'scared', facing: 1, look: [0, .7], t });
  E.cam(v3(1.4, 4.4, 15), v3(1, 4.2, -1.6), 46, 0); lens = { focus: 16, blur: 0 };
  fx = (t) => { const xr = ss(tHue - .4, tHue, t); ctx.save(); ctx.globalAlpha = .75 * xr; ctx.fillStyle = '#0a1a3a'; ctx.fillRect(0, 0, W, H); ctx.restore();
    if (xr > 0) { const [x, y0] = head(1, 9.5, -1.6), [, y1] = head(1, 0, -1.6); ctx.save(); ctx.globalAlpha = xr; ctx.lineCap = 'round'; for (const dx of [-70, 70]) { ctx.lineWidth = 46; ctx.strokeStyle = '#e8f4ff'; ctx.beginPath(); ctx.moveTo(x + dx, y0); ctx.lineTo(x + dx * 1.2, y1 - 30); ctx.stroke(); for (const yy of [y0, y1 - 30, (y0 + y1) / 2]) { ctx.beginPath(); ctx.arc(x + dx * (yy === y0 ? 1 : yy === y1 - 30 ? 1.2 : 1.1), yy, 36, 0, 7); ctx.fillStyle = '#e8f4ff'; ctx.fill(); } } ctx.restore();
      TK.text(ctx, 'HUESOS', W / 2, 330, 80, '#9fd4ff', { stroke: 12 }); }
    if (t > tCie - .1) { const a = backOut(tCie - .1, tCie + .2, t); ctx.save(); ctx.translate(W / 2, 560); ctx.scale(a, a); E.roundRect(-420, -70, 840, 140, 40); ctx.fillStyle = '#1a1a22'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
      TK.text(ctx, 'AGUANTAN x100', -190, 4, 52, '#3fe08a'); TK.text(ctx, 'PESO x1.000', 210, 4, 52, '#ff3a3a'); ctx.restore(); F.pill('¡NO ALCANZA!', W / 2, 1540, 80, '#e8263a', tCie + .6, t); }
    E.vignette(.45); };
}, { hard: true });
// 21 — "Das un paso y, ¡crac!, se rompen." one step… crack, you buckle
const C22 = CUT(22), tPas = T(21, 'paso'), tCra = T(21, '¡crac!,');
S(C21, C22, 'TW', 'dusk', (t, lt) => {
  only(TW, yo); grow(16.7); const br = t > tCra - .05, fall = ss(tCra, C22, t);
  yo.set(1 + ss(tPas - .2, tCra, t) * 1.2, -fall * 2.2, -1.6, 0); yo.draw(Object.assign(br ? { legL: [40, -80], legR: [-50, -70], armL: [130, 40], armR: [-130, -40] } : E.walkPose(t, .6), { face: br ? 'pain' : 'determined', facing: 1, rot: fall * 14, t }));
  E.cam(v3(-1.5, 1.2, 13), v3(1.6, 5, -1.6), 50, br ? shake(t, tCra, 2, .7) * 3 : 0); lens = { focus: 15, blur: 0 };
  fx = (t) => { if (br) { E.flash(.7 * (1 - ss(tCra - .05, tCra + .2, t))); const [x, y] = head(2.2, 3.2, -1.6); X.cracks(x, y, 220, 1); X.cracks(x + 160, y + 90, 160, 1); TK.sticker('¡CRAC!', W / 2, 480, 210, '#ffffff', tCra - .05, t, -.1); } E.vignette(.45); };
}, { hard: true });
// 22 — "Pero si sobrevivieras, en un año pasarías la Torre Eiffel." 366 m next to the 330 m tower
const C23 = CUT(23), tEif = T(22, 'Eiffel.');
S(C22, C23, 'PA', 'warm', (t, lt) => {
  only(PA, yo); grow(36.6); yo.set(4, 0, -6, 0); yo.draw({ face: 'smug', facing: -1, look: [-.6, .2], armR: [-40, -60], t });
  const k = easeOut(C22, C23, t); E.cam(v3(lerp(-24, -8, k), lerp(14, 18, k), lerp(112, 98, k)), v3(-4, 19, -6), 46, lerp(-4, 0, k)); SUN = [v3(-4, 0, -6), 60]; lens = { focus: 100, blur: 0 };
  fx = (t) => { HK.secCard; Q.timeCard('1 AÑO', C22 + .05, t, { bg: '#7a3ad8' }); if (t > tEif - .2) { F.pill('366 m', W / 2 + 230, 560, 80, '#3fb39b', tEif - .2, t); F.pill('330 m', W / 2 - 250, 700, 70, '#8a5a3a', tEif, t); } E.vignette(.4); };
}, { hard: true });
// 23 — "Y en veinticuatro años, el monte Everest te quedaría pequeño." head above the clouds, beside the summit
const C24 = CUT(24), tEve = T(23, 'Everest'), tPeq = T(23, 'pequeño.');
S(C23, C24, 'EV', 'high', (t, lt) => {
  only(EV, yo); grow(104); yo.set(40, 0, -56, 0); yo.draw({ face: t > tPeq - .2 ? 'grin' : 'awe', facing: -1, look: [-.7, .3], armR: t > tPeq ? [-150, -20] : [-10, -10], t });
  const k = easeOut(C23, C24, t); E.cam(v3(lerp(-50, -20, k), lerp(44, 56, k), lerp(270, 240, k)), v3(18, lerp(50, 56, k), -58), 46, lerp(3, -2, k)); SUN = [v3(0, 0, -50), 200]; lens = { focus: 200, blur: 0 };
  fx = (t) => { Q.timeCard('24 AÑOS', C23 + .05, t, { bg: '#7a3ad8' }); if (t > tEve) F.pill('EVEREST 8.849 m', W / 2 - 120, 1560, 64, '#5a6a80', tEve, t); if (t > tPeq - .1) F.pill('TÚ: 8.760 m', W / 2 + 120, 600, 70, '#3fb39b', tPeq - .1, t); E.vignette(.35); };
}, { hard: true });
// 24 — "¿En qué día te rendirías?" from the street, looking straight up at the giant
S(C24, END, 'TW', 'day', (t, lt) => {
  only(TW, yo); truck.visible = false; bedP.visible = false; shoes.forEach(s => s.visible = false); grow(16.7); yo.set(1, 0, -1.6, 0); yo.draw({ face: 'suspicious', facing: -1, look: [0, .9], t });
  E.cam(v3(lerp(-1.5, -1, lt), 1.0, 11), v3(1, 10, -1.6), 60, lerp(6, 3, lt)); lens = { focus: 13, blur: 0 };
  fx = (t) => { E.bigText('¿EN QUÉ DÍA', W / 2, 330, 110, { color: '#ffffff', stroke: INK, scale: backOut(C24, C24 + .25, t), rot: -.03 }); E.bigText('TE RENDIRÍAS?', W / 2, 460, 112, { color: '#ffd23f', stroke: INK, scale: backOut(C24 + .12, C24 + .37, t), rot: .03 });
    HK.commentCTA('COMENTA', C24 + .4, t, 1540); TK.blackout(ss(END - .35, END, t)); E.vignette(.4); };
}, { hard: true });

E.run({
  duration: END, sets: { TW, CO, SV, PA, EV }, shots, words: WD,
  render: (t, shot) => { E.aimSun(SUN[0], SUN[1]); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.2, push: .05, kick: .14 }, xfade: 4 / 30,
});
