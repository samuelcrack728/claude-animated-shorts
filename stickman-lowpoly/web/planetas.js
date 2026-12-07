// ¿CUÁNTO SOBREVIVIRÍAS EN CADA PLANETA SIN TRAJE? — guion del usuario, cartoon 3D con grado cine, 60 fps, voz narrador, ~37 s.
// Astronauta de espaldas con la cámara girando, Marte (saliva que hierve, desmayo, fin), Venus (calor, presión, destello),
// caída en espiral dentro de Júpiter, tormenta azul de Neptuno, corte a negro y la Tierra con un amanecer.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as SPK from './space.js';
import * as F from './fx2d.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.38, contrast: .42, split: 1, grain: .04, ca: 2.2 });
const { T, CUT, END, WD } = await K.timing('planetas');

const sphere = (R, mat) => L.pmesh(new THREE.SphereGeometry(R, 96, 64), mat);
const bandTex = (cols, seed) => TK.canvasTex(1024, 512, (g, w, h) => F.bands(g, w, h, cols, seed)).t;
const JUP = ['#f3e2c0', '#d8a46a', '#f6ead0', '#c4844e', '#ecd2a0', '#b8703e', '#f1dcb4'];
const NEP = ['#4a7ff0', '#3a6ad8', '#6a9aff', '#2f58c0', '#5a8cf8'];
function puffs(G, cols, n, seed, o = {}) {
  const mats = cols.map(c => L.paint(c, 'plaster', { scale: .25, rough: 1, emissive: o.em ?? '#201810', ei: o.ei ?? .25 })); E.srand(seed); const out = [];
  for (let i = 0; i < n; i++) { const r = E.rr(o.r0 ?? 1.5, o.r1 ?? 5); const m = L.pmesh(new THREE.IcosahedronGeometry(r, 4), mats[i % mats.length], false); m.scale.y = E.rr(.45, .75);
    let x = E.rr(-26, 26); if (Math.abs(x) < (o.hole ?? 5)) x = Math.sign(x || 1) * ((o.hole ?? 5) + r * .5); m.position.set(x, E.rr(o.y0 ?? -40, o.y1 ?? 20), E.rr(-40, 6)); m.userData.base = m.position.clone(); m.userData.ph = E.rr(0, 6); G.add(m); out.push(m); }
  return out;
}

// =============== SPACE: the four planets in a row ===============
const SP = new THREE.Group();
const pMars = sphere(3.2, L.paint('#d0562e', 'sand', { scale: .3 })); pMars.position.set(-15, 3, -40); SP.add(pMars);
const pVen = sphere(4.2, L.paint('#eab66a', 'plaster', { scale: .2, emissive: '#5a3010', ei: .3 })); pVen.position.set(-4, -5, -46); SP.add(pVen);
const pJup = sphere(8, new THREE.MeshStandardMaterial({ map: bandTex(JUP, 5), roughness: 1 })); pJup.position.set(12, 2, -55); SP.add(pJup);
const pNep = sphere(4.5, new THREE.MeshStandardMaterial({ map: bandTex(NEP, 8), roughness: 1 })); pNep.position.set(3, 11, -48); SP.add(pNep);

// =============== MARS ===============
const MA = new THREE.Group();
MA.add(L.terrain(260, 120, '#c8572e', 1.6, 'sand', { scale: .35, flatR: 9, freq: .05, seed: 3 }));
E.srand(31); for (let i = 0; i < 26; i++) { const r = E.rr(.3, 1.6); const m = L.rockMass(r, i % 2 ? '#9a3e22' : '#b8502c', 'rockStrata', { seed: i, sy: .7 }); const a = E.rr(0, 6.28), d = E.rr(5, 40); m.position.set(Math.cos(a) * d, r * .2, Math.sin(a) * d - 6); MA.add(m); }
for (const [x, z, s] of [[-40, -90, 22], [30, -110, 30], [80, -70, 18]]) { const m = L.rockMass(s, '#a84a2a', 'rockStrata', { seed: x, sy: .45 }); m.position.set(x, -s * .1, z); MA.add(m); }
const marsSun = new THREE.Mesh(new THREE.SphereGeometry(2.2, 20, 12), K.basic('#fff4e0')); marsSun.position.set(30, 40, -150); MA.add(marsSun);

// =============== VENUS ===============
const VE = new THREE.Group();
VE.add(L.terrain(260, 120, '#c8803a', 1.0, 'rockStrata', { scale: .3, flatR: 8, freq: .06, seed: 9 }));
E.srand(41); for (let i = 0; i < 22; i++) { const r = E.rr(.4, 2); const m = L.rockMass(r, '#7a4020', 'rockStrata', { seed: i + 50, sy: .6 }); const a = E.rr(0, 6.28), d = E.rr(6, 45); m.position.set(Math.cos(a) * d, 0, Math.sin(a) * d - 8); VE.add(m); }
const vClouds = puffs(VE, ['#f0c070', '#e8a850', '#f6d890', '#d89040'], 40, 7, { y0: 9, y1: 16, hole: 0, em: '#5a3010', ei: .5, r0: 3, r1: 7 });
const lava = new THREE.PointLight('#ff7a2a', 18, 30, 1.2); lava.position.set(0, 1, 2); VE.add(lava);

// =============== JUPITER: falling through banded clouds ===============
const JU = new THREE.Group();
const jPuffs = puffs(JU, ['#f3e2c0', '#d8a46a', '#c4844e', '#ecd2a0', '#b8703e'], 110, 13, { y0: -60, y1: 20, hole: 7, em: '#3a2410', ei: .3 });

// =============== NEPTUNE: blue storm ===============
const NE = new THREE.Group();
const nPuffs = puffs(NE, ['#3a6ad8', '#2f58c0', '#5a8cf8', '#284aa8', '#7aa8ff'], 90, 17, { y0: -30, y1: 14, hole: 5, em: '#0a1840', ei: .5 });

// =============== EARTH from space + sunrise; GRASS hill ===============
const EA = new THREE.Group();
const earth = SPK.makeEarth(8); earth.G.position.set(0, -9.5, -6); earth.G.rotation.set(.3, 2.2, .1); EA.add(earth.G);
const sun = SPK.makeSun(1.6); sun.G.position.set(3, -2.4, -40); EA.add(sun.G);
const GR = new THREE.Group();
GR.add(L.terrain(300, 120, '#5aa83c', 1.4, 'grass', { scale: .4, flatR: 7, freq: .05, seed: 21 }));
for (const [x, z, s] of [[-6, -8, 1.4], [7, -10, 1.7], [-14, -22, 2], [16, -26, 2.2], [-3, -30, 1.8]]) { const t = TK.tree(s, x); t.position.set(x, 0, z); GR.add(t); }
for (const [x, z, s] of [[-3.5, -2, .8], [3.6, -3, 1]]) { const b = TK.bush(s, x * 7); b.position.set(x, 0, z); GR.add(b); }
const sun2 = SPK.makeSun(5); sun2.G.position.set(-8, 3, -120); GR.add(sun2.G);

// =============== cast ===============
const astro = new Toon({ shirt: '#f2f4f8', pants: '#dfe3ea', collar: '#ff7a1a', pattern: 'stripes', patternColor: '#ff7a1a', belt: '#3a3f4a', badge: '#3a6ad8', hair: { color: '#3a2418', style: 'side' }, seed: 9 });
const cast = [astro];
const only = (set, ...vis) => { cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); }); if (typeof pivot === 'function') pivot(false); };
const bl = E.blinkAt;
// spin around the middle of the body (falling shots with a rolling camera): sprite pivot at mid-body instead of the soles
const SOLEC = astro.sprite.center.y, MIDC = 1 - (astro.top + 975) / 2 / 1000;
const pivot = (mid) => astro.sprite.center.set(.5, mid ? MIDC : SOLEC);
const helm = (g, J) => F.bubble(g, J);
const flail = (t, k = 1) => ({ armL: [150 + Math.sin(t * 9) * 18 * k, 30], armR: [-150 - Math.cos(t * 8) * 18 * k, -30], legL: [30 + Math.sin(t * 7) * 20 * k, -40], legR: [-30 - Math.sin(t * 8) * 20 * k, -50] });
// saliva boiling on the tongue (drawn on the character card, next to the mouth)
const boil = (k, t) => (g, J) => { if (k <= 0) return; const [hx, hy] = J.head; for (let i = 0; i < 14; i++) { E.srand(i * 17 + 3); const ph = (t * E.rr(1.5, 3) + E.rr(0, 1)) % 1, r = E.rr(5, 14) * k * (1 - ph * .4);
  const x = hx + 40 + E.rr(-40, 40), y = hy + 60 - ph * 150; g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = 'rgba(210,240,255,.85)'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(x - r * .35, y - r * .35, r * .25, 0, 7); g.fillStyle = '#fff'; g.fill(); } };
const smokePuff = (x, y, s, a) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 9; i++) { E.srand(i * 5 + 1); ctx.beginPath(); ctx.arc(x + E.rr(-1, 1) * 120 * s, y + E.rr(-1, 1) * 90 * s, E.rr(50, 110) * s, 0, 7); ctx.fillStyle = i % 2 ? '#d8d0c8' : '#f4eee8'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); } ctx.restore(); };
const heatWaves = (t, a) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a * .35; ctx.strokeStyle = '#fff2c0'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (let i = 0; i < 10; i++) { const x = 60 + i * 105, y = H - ((t * 260 + i * 170) % (H + 300)); ctx.beginPath(); for (let j = 0; j < 10; j++) ctx.lineTo(x + Math.sin(j * .9 + t * 6 + i) * 16, y + j * 22); ctx.stroke(); } ctx.restore(); };
const dust = (t, a, col = '255,190,150') => { if (a <= 0) return; ctx.save(); for (let i = 0; i < 60; i++) { E.srand(i * 9 + 2); const x = (E.rr(0, W) + t * E.rr(80, 260)) % W, y = (E.rr(0, H) + Math.sin(t + i) * 30); ctx.globalAlpha = a * E.rr(.2, .6); ctx.fillStyle = `rgb(${col})`; ctx.beginPath(); ctx.arc(x, y, E.rr(2, 6), 0, 7); ctx.fill(); } ctx.restore(); };
const rays = (t, a, col = '255,210,120') => { if (a <= 0) return; ctx.save(); ctx.translate(W / 2, 760); ctx.rotate(t * .15); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { ctx.rotate(Math.PI / 8); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-90, -1400); ctx.lineTo(90, -1400); ctx.closePath(); ctx.fillStyle = `rgba(${col},${a * (i % 2 ? .07 : .13)})`; ctx.fill(); } ctx.restore(); };

const ENV = {
  space: { skyTop: '#02030a', skyBot: '#0a0c22', stars: true, fog: null, hemiSky: '#9fb0e8', hemiGround: '#151020', hemiI: .9, sunI: 2.8, sunColor: '#fff0d8', sunDir: [-1, .5, .7], exposure: 1.1, tint: '#ffffff' },
  mars: { skyTop: '#d8885a', skyBot: '#f4c49a', fog: ['#e8a478', 25, 150], hemiSky: '#ffd8b8', hemiGround: '#8a3a20', hemiI: 1.1, sunI: 2.4, sunColor: '#ffe8d0', sunDir: [.6, .8, .5], exposure: 1.1, tint: '#fff0e6' },
  venus: { skyTop: '#c8701e', skyBot: '#ffc060', fog: ['#f0a040', 12, 70], hemiSky: '#ffd090', hemiGround: '#8a3a10', hemiI: 1.25, sunI: 1.6, sunColor: '#ffc080', sunDir: [.2, 1, .4], exposure: 1.15, tint: '#ffe0b8' },
  jup: { skyTop: '#a86a3a', skyBot: '#f0d0a0', fog: ['#e0b880', 18, 90], hemiSky: '#fff0d8', hemiGround: '#6a4020', hemiI: 1.2, sunI: 1.8, sunColor: '#fff0d8', sunDir: [-.4, 1, .6], exposure: 1.1, tint: '#fff4e8' },
  nep: { skyTop: '#06123a', skyBot: '#2a5ac8', fog: ['#1a3a90', 14, 80], hemiSky: '#9ac0ff', hemiGround: '#0a1840', hemiI: 1.05, sunI: 1.3, sunColor: '#c8dcff', sunDir: [.5, 1, .5], exposure: 1.15, tint: '#d8e6ff' },
  black: { skyTop: '#000', skyBot: '#000', fog: null, hemiSky: '#000', hemiGround: '#000', hemiI: 0, sunI: 0, exposure: 1, tint: '#ffffff' },
  earth: { skyTop: '#01020a', skyBot: '#060a1e', stars: true, fog: null, hemiSky: '#a0b8ff', hemiGround: '#101020', hemiI: .5, sunI: 3.2, sunColor: '#fff0d8', sunDir: [.2, .3, -1], exposure: 1.1, tint: '#ffffff' },
  dawn: { skyTop: '#3a5ab8', skyBot: '#ffb070', fog: ['#ffc090', 40, 220], hemiSky: '#ffd8b8', hemiGround: '#3a5a2a', hemiI: 1.15, sunI: 2.6, sunColor: '#ffc890', sunDir: [-.5, .35, -.8], exposure: 1.12, tint: '#fff0e0' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
// far puffs stream sideways (wrapping); near ones stay put so the camera never ends up inside one
const drift = (ps, d) => { for (const p of ps) if (p.userData.base.z < -12) p.position.x = ((p.userData.base.x + 26 + d + p.userData.ph * 8) % 52 + 52) % 52 - 26; };
const orbit = (c, r, ang, h, fov, roll = 0) => E.cam(v3(c.x + Math.sin(ang) * r, c.y + h, c.z + Math.cos(ang) * r), c, fov, roll);

// ===================== SHOTS =====================
// 0 — "Te dejan en cada planeta sin traje. ¿Cuánto aguantas?" astronaut from behind, camera whipping around, helmet pops off
const C1 = CUT(1), tSin = T(0, 'sin'), tCua = T(0, '¿cuánto');
S(0, C1, 'SP', 'space', (t, lt) => {
  only(SP, astro); const off = t > tSin + .1, turn = t > .9;
  astro.set(0, 0, 0, -50); astro.draw(Object.assign(flail(t, .35), { back: !turn, face: off ? (t > tCua ? 'terror' : 'shock') : 'determined', facing: 1, look: [0, 0], blink: bl(t, 1), extra: off ? null : helm, sticker: off ? 'exclaim' : null, stickerK: backOut(tSin + .1, tSin + .3, t), mouthOpen: .8, rot: Math.sin(t * 1.3) * 6 }));
  const ang = lerp(Math.PI * .95, Math.PI * 2.15, sss(0, C1, t));
  orbit(v3(0, 1.4, 0), lerp(7, 4.3, easeOut(0, C1, t)), ang, .3, 44, Math.sin(t * 2) * 4);
  for (const p of [pMars, pVen, pJup, pNep]) p.rotation.y = t * .2;
  lens = { focus: 5, blur: 3 };
  fx = (t) => { TK.title(t, ['¿CUÁNTO', 'SOBREVIVIRÍAS', 'SIN TRAJE?'], C1 - .05, ['#ffffff', '#ffd23f', '#ff7a3a'], 250, 112);
    if (t > tSin + .1 && t < tSin + .5) { const k = (t - tSin - .1) / .4; ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(W / 2, 840, 120 + k * 260, 0, 7); ctx.stroke(); ctx.restore(); } };
});
// 1 — "Marte." drop onto the red planet, squash landing, dust burst
const C2 = CUT(2), tMar = T(1, 'marte.');
S(C1, C2, 'MA', 'mars', (t, lt) => {
  only(MA, astro); const fall = easeIn(C1, tMar + .1, t), land = t > tMar + .1;
  astro.set(0, land ? 0 : lerp(6, 0, fall), 0); astro.draw(land ? { face: 'scared', facing: 1, look: [0, -.4], squash: .35 * Math.exp(-(t - tMar - .1) * 9) * Math.cos((t - tMar) * 30), armL: [120, 30], armR: [-120, -30], legL: [30, 0], legR: [-30, 0], sticker: 'sweat', blink: bl(t, 2) } : Object.assign(flail(t), { face: 'terror', mouthOpen: 1 }));
  E.cam(v3(1.8, .7, 7.6), v3(0, 1.4, 0), 44, shake(t, tMar + .1, 1.4, .4)); lens = { focus: 7.4, blur: 6 };
  fx = (t) => { if (t > tMar) TK.stamp('MARTE', W / 2, 330, 150, tMar, t, -.08, '#ff5a2a'); if (land) smokePuff(W / 2, 1520, .9 * easeOut(tMar + .1, tMar + .5, t), 1 - ss(tMar + .3, C2, t)); dust(t, .5); };
}, { hard: true });
// 2 — "El aire es tan delgado que la saliva te empieza a hervir en la lengua." close on the face: tongue out, bubbles boiling
const C3 = CUT(3), tDel = T(2, 'delgado'), tHer = T(2, 'hervir'), tLen = T(2, 'lengua.');
S(C2, C3, 'MA', 'mars', (t, lt) => {
  only(MA, astro); const bk = ss(tHer - .3, tHer + .4, t);
  astro.set(0, 0, 0); astro.draw({ face: t > tLen ? 'terror' : t > tHer - .2 ? 'cheeky' : 'puffed', facing: 1, look: [.2, .3], armL: [40, 80], armR: [-40, -110], headTilt: Math.sin(t * 50) * 2 * bk, extra: boil(bk, t), sticker: 'sweat', stickerK: 1, mouthOpen: 1 });
  E.cam(v3(lerp(.7, .4, easeOut(0, C3 - C2, lt)), 1.45, lerp(3.2, 2.5, easeOut(0, C3 - C2, lt))), v3(.1, 1.12, 0), 40, lerp(-4, 3, sss(C2, C3, t))); lens = { focus: 2.6, blur: 14 };
  fx = (t) => { if (t > tDel - .05) F.pill('AIRE SÚPER DELGADO', W / 2, 300, 66, '#3a6ad8', tDel - .05, t); if (t > tHer - .05) F.pill('¡LA SALIVA HIERVE!', W / 2, 430, 74, '#e8453c', tHer - .05, t, '#fff', -.04); dust(t, .3); };
});
// 3 — "En 15 segundos te desmayas." stopwatch to 15, dizzy, topples over like a plank
const C4 = CUT(4), tQui = T(3, '15'), tDes = T(3, 'desmayas.');
S(C3, C4, 'MA', 'mars', (t, lt) => {
  only(MA, astro); const fall = easeIn(tDes, tDes + .45, t);
  astro.set(0, fall * .38, 0, 0); astro.draw({ face: t > tDes - .3 ? 'dizzy' : 'strain', facing: 1, armL: [lerp(20, 140, fall), 10], armR: [-lerp(20, 150, fall), -10], headTilt: Math.sin(t * 5) * 10, sticker: t > tDes - .3 ? 'dizzystars' : 'sweat', stickerK: t, rot: Math.sin(t * 4) * 5 * (1 - fall) + fall * 88 });
  E.cam(v3(lerp(-1.2, -1.6, easeOut(0, C4 - C3, lt)), 1.2, lerp(5.2, 4.6, easeOut(0, C4 - C3, lt))), v3(0, 1.0, 0), 44, shake(t, tDes + .45, 1.2, .35) + 3); lens = { focus: 4.8, blur: 9 };
  fx = (t) => { SPK.stopwatch(W / 2 + 250, 420, 150, clamp((t - C3) / (tDes - C3)) * 15, backOut(C3, C3 + .25, t), { total: 60 }); if (t > tDes + .45) smokePuff(W / 2 + 120, 1500, .7, 1 - ss(tDes + .6, C4, t)); dust(t, .3); };
});
// 4 — "En dos minutos, se acabó." lying still, the stopwatch runs to 2:00, colour drains, SE ACABÓ
const C5 = CUT(5), tMin = T(4, 'minutos,'), tAca = T(4, 'acabó.');
S(C4, C5, 'MA', 'mars', (t, lt) => {
  only(MA, astro);
  astro.set(0, .38, 0, 0); astro.draw({ face: 'sleep', facing: 1, armL: [150, 10], armR: [-150, -10], rot: 88, sticker: 'dizzystars', stickerK: t * .6 });
  E.cam(v3(lerp(1.4, 1.0, easeOut(0, C5 - C4, lt)), 1.1, lerp(4.6, 3.8, easeOut(0, C5 - C4, lt))), v3(1.0, .2, 0), 46, -6); lens = { focus: 4.6, blur: 8 };
  fx = (t) => { SPK.stopwatch(W / 2, 470, 170, lerp(15, 120, easeOut(C4, tMin + .3, t)), 1, { total: 120 });
    if (t > tAca - .05) { ctx.save(); ctx.globalAlpha = .45 * ss(tAca - .05, tAca + .3, t); ctx.fillStyle = '#20141a'; ctx.fillRect(0, 0, W, H); ctx.restore(); TK.stamp('SE ACABÓ', W / 2, 820, 150, tAca - .05, t, -.1); } };
});
// 5 — "Venus." orange hell, acid clouds overhead, lands and immediately sweats
const C6 = CUT(6), tVen = T(5, 'venus.');
S(C5, C6, 'VE', 'venus', (t, lt) => {
  only(VE, astro); const land = t > tVen + .05;
  astro.set(0, land ? 0 : lerp(5, 0, easeIn(C5, tVen + .05, t)), 0); astro.draw(land ? { face: 'shock', facing: -1, look: [0, -1], squash: .3 * Math.exp(-(t - tVen) * 9), armL: [130, 20], armR: [-130, -20], sticker: 'steam', stickerK: 1, mouthOpen: .8 } : Object.assign(flail(t), { face: 'terror', facing: -1 }));
  for (const p of vClouds) p.position.x = p.userData.base.x + Math.sin(t * .5 + p.userData.ph) * 1.5;
  E.cam(v3(-1.4, 1.0, 6), v3(0, 1.7, 0), 46, shake(t, tVen + .05, 1.2, .35) - 3); lens = { focus: 8, blur: 5 };
  fx = (t) => { if (t > tVen - .05) TK.stamp('VENUS', W / 2, 330, 150, tVen - .05, t, .07, '#ff9a1a'); heatWaves(t, 1); };
}, { hard: true });
// 6 — "Hace 460 grados y la presión es como estar a casi un kilómetro bajo el mar." thermometer, pressure gauge, getting squashed
const C7 = CUT(7), t460 = T(6, '460'), tPre = T(6, 'presión'), tKil = T(6, 'kilómetro');
S(C6, C7, 'VE', 'venus', (t, lt) => {
  only(VE, astro); const sq = .28 * ss(tPre, C7, t);
  astro.set(-.3, 0, 0); astro.draw({ face: t > tPre ? 'strain' : 'terror', facing: 1, look: [1, -.3], squash: sq + .02 * Math.sin(t * 40), armL: [lerp(100, 160, sq * 3), 30], armR: [-lerp(100, 160, sq * 3), -30], sticker: t > tPre ? 'vein' : 'steam', stickerK: 1, mouthOpen: .9 });
  E.cam(v3(lerp(1.6, 1.0, easeOut(0, C7 - C6, lt)), 1.6, lerp(5.4, 4.2, easeOut(0, C7 - C6, lt))), v3(.4, 1.25, 0), 44, lerp(3, -3, sss(C6, C7, t))); lens = { focus: 4.4, blur: 9 };
  fx = (t) => { heatWaves(t, 1); SPK.thermo(130, 560, 420, easeOut(t460 - .2, t460 + .5, t), t > t460 ? '460°C' : '', backOut(C6, C6 + .25, t));
    if (t > tPre - .05) F.gauge(W - 250, 560, 140, easeOut(tPre - .05, tKil, t), 'PRESIÓN', backOut(tPre - .05, tPre + .2, t));
    if (t > tKil - .05) F.pill('= 900 M BAJO EL MAR', W / 2, 1000, 70, '#1a5ac8', tKil - .05, t); };
});
// 7 — "No alcanzas ni a gritar. Menos de un segundo." scream starts — blinding flash — only a puff of smoke left
const C8 = CUT(8), tGri = T(7, 'gritar.'), tMen = T(7, 'menos');
S(C7, C8, 'VE', 'venus', (t, lt) => {
  only(VE, astro); const gone = t > tGri + .25;
  astro.group.visible = !gone; astro.set(0, 0, 0); astro.draw({ face: 'scream', facing: 1, look: [0, -.2], armL: [150, 20], armR: [-150, -20], mouthOpen: ss(C7, tGri, t), sticker: 'gasp', stickerK: 1, headTilt: Math.sin(t * 60) * 3 });
  E.cam(v3(.2, 1.7, lerp(3.6, 2.6, easeIn(C7, tGri + .25, t))), v3(.1, 1.55, 0), 42, shake(t, tGri + .25, 2.2, .5)); lens = { focus: 3, blur: 12 };
  fx = (t) => { heatWaves(t, 1); const fl = t > tGri + .18 ? Math.max(0, 1.2 - (t - tGri - .18) * 2.2) : 0; E.flash(fl, '255,236,190');
    if (gone) { smokePuff(W / 2, 1000, 1.1, 1 - ss(tMen + .8, C8, t)); SPK.stopwatch(W / 2, 420, 140, .9, backOut(tMen - .1, tMen + .15, t), { total: 60 }); F.pill('MENOS DE 1 SEGUNDO', W / 2, 640, 70, '#e8453c', tMen - .05, t); } };
});
// 8 — "Júpiter." plunging into the banded clouds
const C9 = CUT(9), tJup = T(8, 'júpiter.');
S(C8, C9, 'JU', 'jup', (t, lt) => {
  only(JU, astro); pivot(true); astro.set(0, .95, 0, -99); astro.draw(Object.assign(flail(t), { face: 'terror', facing: 1, look: [0, 1], mouthOpen: 1, rot: t * 140 }));
  for (const p of jPuffs) p.position.y = p.userData.base.y + ((lt * 14) % 80);
  E.cam(v3(Math.sin(t * 1.5) * 4.6, 2.4, Math.cos(t * 1.5) * 4.6), v3(0, .6, 0), 48, t * 40); lens = { focus: 6.5, blur: 4 };
  fx = (t) => { if (t > tJup - .05) TK.stamp('JÚPITER', W / 2, 330, 140, tJup - .05, t, -.06, '#ffb03a'); F.fallLines(t, .5, 30, '255,240,210'); };
}, { hard: true });
// 9 — "No hay suelo. Caes, y caes, y caes… mientras la presión te aplasta poco a poco." spiral fall, a punch-in on every "caes", pressure crushes
const C10 = CUT(10), tSue = T(9, 'suelo.'), tC1 = T(9, 'caes,'), tC2 = T(9, 'caes,', 1), tC3 = T(9, 'caes…'), tApl = T(9, 'aplasta');
S(C9, C10, 'JU', 'jup', (t, lt) => {
  only(JU, astro); pivot(true); const sq = .3 * ss(tApl - .3, C10, t);
  astro.set(0, .95, 0, -99); astro.draw(Object.assign(flail(t, 1 - sq * 2), { face: t > tApl - .3 ? 'strain' : t > tC1 ? 'terror' : 'scared', facing: 1, look: [0, 1], mouthOpen: 1, squash: sq, sticker: t > tApl ? 'vein' : 'sweat', stickerK: 1, rot: t * 110 }));
  for (const p of jPuffs) p.position.y = p.userData.base.y + ((lt * 18 + 30) % 80);
  const kick = [tC1, tC2, tC3].reduce((a, c) => a + (t > c ? .14 * Math.exp(-(t - c) * 7) : 0), 0);
  const ang = t * 2.2; E.cam(v3(Math.sin(ang) * 4.4, 2.2, Math.cos(ang) * 4.4), v3(0, .6, 0), 48 * (1 - kick), t * 55); lens = { focus: 6, blur: 4 };
  fx = (t) => { F.fallLines(t, .6, 36, '255,240,210'); if (t > tSue - .05 && t < tC1) F.pill('NO HAY SUELO', W / 2, 330, 84, '#8a4a1a', tSue - .05, t);
    [tC1, tC2, tC3].forEach((c, i) => { if (t > c - .03 && t < c + .5) E.bigText('CAES', W / 2 + (i - 1) * 220, 360 + i * 60, 110, { scale: backOut(c - .03, c + .15, t), color: '#ffffff', rot: (i - 1) * .12 }); });
    if (t > tApl - .1) { F.gauge(W / 2, 440, 150, easeOut(tApl - .1, C10, t), 'PRESIÓN', backOut(tApl - .1, tApl + .15, t)); F.alarm(t, ss(tApl, C10, t)); } };
});
// 10 — "Neptuno." deep-blue storm, lightning
const C11 = CUT(11), tNep = T(10, 'neptuno.');
S(C10, C11, 'NE', 'nep', (t, lt) => {
  only(NE, astro); astro.set(0, 0, 0, -99); astro.draw({ face: 'shock', facing: -1, look: [-.5, -.3], armL: [100, 40], armR: [-120, -40], legL: [20, -20], legR: [-20, -30], sticker: 'shiver', stickerK: 1, mouthOpen: .7, rot: Math.sin(t * 3) * 10 });
  drift(nPuffs, lt * 10);
  E.cam(v3(1.5, 1.8, 7), v3(0, 1, 0), 46, -5 + shake(t, tNep, 1, .3)); lens = { focus: 7, blur: 5 };
  fx = (t) => { if (t > tNep - .05) TK.stamp('NEPTUNO', W / 2, 330, 140, tNep - .05, t, .06, '#6ab8ff'); const fl = t > tNep + .1 && t < tNep + .35; if (fl) { F.bolt(180, 0, 420, 900, 7, 1, 1.2); E.flash(.45, '190,215,255'); } F.wind(t, .5, -1, 30, '200,225,255'); };
}, { hard: true });
// 11 — "Doscientos grados bajo cero y vientos de dos mil kilómetros por hora." freezing solid, then blown away spinning
const C12 = CUT(12), tDos = T(11, 'doscientos'), tVie = T(11, 'vientos'), tKm = T(11, 'kilómetros');
S(C11, C12, 'NE', 'nep', (t, lt) => {
  only(NE, astro); const blow = easeIn(tVie, C12, t), fr = ss(tDos, tVie, t);
  astro.set(lerp(0, -9, blow), lerp(0, 2, blow), 0, -99); astro.draw({ face: t > tVie ? 'terror' : 'frozen', facing: 1, look: [-1, 0], armL: t > tVie ? [160, 30] : [40, 120], armR: t > tVie ? [-160, -30] : [-40, -120], sticker: 'shiver', stickerK: 1, rot: blow * 720, mouthOpen: 1 });
  drift(nPuffs, lt * 10 + blow * 40);
  E.cam(v3(lerp(.6, -1.5, blow), 1.6, lerp(4.2, 5.4, blow)), v3(lerp(0, -3, blow), 1.3, 0), 44, shake(t, tVie, .8, 2) + 3); lens = { focus: 4.2, blur: 8 };
  fx = (t) => { SPK.frost(fr * .9); SPK.thermo(130, 560, 420, lerp(.5, .02, easeOut(tDos - .1, tDos + .6, t)), t > tDos ? '-200°C' : '', backOut(C11, C11 + .25, t));
    if (t > tVie - .1) { F.wind(t, ss(tVie - .1, tVie + .3, t), -1, 60, '230,240,255'); F.gauge(W - 250, 560, 140, easeOut(tVie - .1, tKm + .3, t), '2000 KM/H', backOut(tVie - .1, tVie + .15, t), '#3a8aff'); } };
});
// 12a — "Solo hay un planeta donde sobrevives sin traje…" cut to black, then the Earth with the sun rising behind its edge
const tLo = T(12, 'lo'), tPis = T(12, 'pisando'), tSol = T(12, 'solo'), tPla = T(12, 'planeta');
S(C12, tPla - .1, 'EA', 'black', (t) => { only(EA); E.cam(v3(0, 0, 30), v3(0, 0, 0), 40); lens = {}; fx = () => TK.blackout(1); }, { hard: true });
S(tPla - .1, tLo - .1, 'EA', 'earth', (t, lt) => {
  only(EA); earth.G.rotation.y = 2.2 + t * .05; sun.face(); sun.set(lerp(.6, 1.1, easeOut(0, 1.8, lt)));
  E.cam(v3(0, lerp(-.5, 0, easeOut(0, 2, lt)), lerp(9, 7.4, easeOut(0, 2.5, lt))), v3(0, -1.2, -12), 46, 0); lens = { focus: 20, blur: 0 };
  fx = (t) => { TK.blackout(1 - ss(tPla - .1, tPla + .5, t)); rays(t, ss(tPla, tPla + 1, t) * .8); };
});
// 12b — "…y lo estás pisando ahora mismo." the same astronaut, helmet off, on green grass at sunrise, takes a huge breath
S(tLo - .1, END, 'GR', 'dawn', (t, lt) => {
  only(GR, astro); sun2.face();
  astro.set(0, 0, 0); astro.draw({ face: t > tPis ? 'blissful' : 'awe', facing: 1, look: [-.4, -.2], armL: [lerp(20, 140, easeOut(tPis - .2, tPis + .4, t)), 20], armR: [-lerp(20, 140, easeOut(tPis - .2, tPis + .4, t)), -20], sticker: t > tPis ? 'hearts' : 'sparkle', stickerK: backOut(tLo, tLo + .3, t), blink: bl(t, 3), squash: -.04 * Math.sin(ss(tPis, tPis + .6, t) * Math.PI) });
  const k = easeOut(0, END - tLo, lt);
  E.cam(v3(lerp(2.6, 1.2, k), lerp(.8, 1.2, k), lerp(7.4, 4.8, k)), v3(-.2, 1.05, 0), 44, lerp(-3, 0, k)); lens = { focus: lerp(7, 4.4, k), blur: 8 };
  fx = (t) => { rays(t, .6, '255,220,150'); if (t > tPis - .05) { F.pill('LA TIERRA', W / 2, 330, 96, '#3fa86a', tPis - .05, t); } TK.blackout(ss(END - .35, END, t)); };
});

const SUNC = { SP: v3(0, 0, 0), MA: v3(0, 0, 0), VE: v3(0, 0, 0), JU: v3(0, 0, 0), NE: v3(0, 0, 0), EA: v3(0, 0, 0), GR: v3(0, 0, 0) };
E.run({
  duration: END, sets: { SP, MA, VE, JU, NE, EA, GR }, shots, words: WD,
  render: (t, shot) => { E.aimSun(SUNC[shot.set] || v3(0, 0, 0), 20); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.3, push: .05, kick: .14 }, xfade: 4 / 30,
});
