// EL REY, EL CERRAJERO Y LA PUERTA IMPOSIBLE — guion del usuario (historia con giro, 2026-12-23), cartoon 3D, cuerpo v2,
// cámara y grado RicksClips medidos (encuadre keep), narrador Jorge, 60 fps.
// Escenarios: aldea medieval (día y noche), cámara de la bóveda con puerta redonda de acero, y el corte de tierra con el túnel.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as G3 from './giro3.js';
import * as G6 from './giro6.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
const { T, CUT, SEG, SEGE, WD, WJ } = await K.timing('boveda'); const END = WJ.duration + .1;

const VD = G6.village(false), VN = G6.village(true), VT = G6.vault(), CSn = G6.crossSection();
const VI = VD.G, NI = VN.G, VA = VT.G, CU = CSn.G;
const pile = G6.goldPile(1.1, 130, 3); VI.add(pile);
const can = G6.cannon(); can.position.set(.9, 0, 1.0); can.rotation.y = .16; VA.add(can);
const noteB = TK.board(300, 220, .62, (g, w, h) => { g.fillStyle = '#fbf1d6'; g.fillRect(0, 0, w, h); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, w - 10, h - 10); X.hand(g, 'Majestad…', w / 2, 60, 46, 1); g.fillStyle = '#2a2a6a'; for (let i = 0; i < 3; i++) g.fillRect(50, 105 + i * 32, 200 - i * 40, 6); });
noteB.rotation.set(-Math.PI / 2, 0, .2); noteB.position.set(.1, .03, -6.3); VA.add(noteB);

// ---------- cast ----------
const rey = new Toon({ cw: 900, shirt: '#8a2a9a', pants: '#3a1a4a', collar: '#f8f2e4', belt: '#f2c230', hat: 'crown', hatColor: '#ffcf30', crest: '#d8262c', hair: { color: '#c86a2a', style: 'curtain' }, beard: '#c86a2a', build: 'stout', necklace: '#ffd23f', h: 1.9, seed: 61 });
const cer = new Toon({ cw: 900, shirt: '#3a8a9a', pants: '#4a3a2a', outfit: 'apron', outfitColor: '#8a5a30', hat: 'flatcap', hatColor: '#5a3a24', hair: { color: '#3a2a20', style: 'messy' }, h: 1.74, seed: 23 });
const sol = [0, 1].map(i => new Toon({ cw: 900, shirt: '#b8303a', pants: '#3a3a44', belt: '#3a2a1a', hat: 'helmet', hatColor: '#9aa8b8', hair: { color: ['#2a1a10', '#d8a040'][i], style: 'short' }, h: 1.84, seed: 71 + i * 3 }));
const ald = [
  new Toon({ cw: 900, shirt: '#e8a03a', pants: '#5a4a3a', hair: { color: '#b8401a', style: 'pigtails' }, outfit: 'dress', outfitColor: '#c8502a', h: 1.62, seed: 81 }),
  new Toon({ cw: 900, shirt: '#5aa04a', pants: '#4a3a2a', hat: 'hood', hatColor: '#3a7a3a', hair: { color: '#e0b050', style: 'side' }, h: 1.76, seed: 83 }),
  new Toon({ cw: 900, shirt: '#d8d0c0', pants: '#5a5a6a', hat: 'bandana', hatColor: '#d8363a', hair: { color: '#e8e4dc', style: 'short' }, beard: '#e8e4dc', h: 1.68, seed: 85 }),
  new Toon({ cw: 900, shirt: '#4a7ac8', pants: '#3a3a4a', hair: { color: '#2a1a14', style: 'curly' }, build: 'kid', h: 1.18, seed: 87 }),
];
const cast = [rey, cer, ...sol, ...ald];
const only = (set, ...vis) => { can.visible = false; noteB.visible = false; pile.visible = false; cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); }); };
const talk = (t, a, b) => t > a && t < b ? .35 + .65 * Math.abs(Math.sin(t * 27)) : 0;
const hammer = (g, J) => { const [x, y] = J.arms[1][2]; const e = J.arms[1][1]; g.save(); g.translate(x, y); g.rotate(Math.atan2(y - e[1], x - e[0]) + Math.PI / 2); g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = '#9a6234'; g.fillRect(-9, -130, 18, 160); g.strokeRect(-9, -130, 18, 160); g.fillStyle = '#8a98ac'; g.beginPath(); g.roundRect(-52, -172, 104, 54, 8); g.fill(); g.stroke(); g.restore(); };
const torchHand = (t) => (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y); g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = '#7a4a22'; g.fillRect(-7, -80, 14, 110); g.strokeRect(-7, -80, 14, 110); g.fillStyle = '#ff9a2a'; g.beginPath(); g.moveTo(-26, -78); g.quadraticCurveTo(-30, -130, Math.sin(t * 14) * 9, -175); g.quadraticCurveTo(30, -130, 26, -78); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff0a0'; g.beginPath(); g.ellipse(0, -100, 11, 25, 0, 0, 7); g.fill(); g.restore(); };
function bigKey(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round'; for (const [c, w] of [[INK, 40], ['#ffcf40', 22]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 150, 62, 0, 7); ctx.moveTo(0, 88); ctx.lineTo(0, -120); ctx.moveTo(0, -112); ctx.lineTo(52, -112); ctx.moveTo(0, -66); ctx.lineTo(40, -66); ctx.stroke(); } ctx.restore(); }

const ENV = {
  dia: { skyTop: '#2f86e8', skyBot: '#ffe8c0', fog: ['#f0dcc0', 40, 170], hemiSky: '#dcecff', hemiGround: '#8a6a4a', hemiI: 1.05, sunI: 2.4, sunColor: '#ffeec8', sunDir: [-.6, .8, .7], exposure: 1.0, tint: '#fff8ec' },
  gris: { skyTop: '#5a6a8a', skyBot: '#d8c8b8', fog: ['#b8aca4', 26, 130], hemiSky: '#c8d4ec', hemiGround: '#6a5444', hemiI: 1.0, sunI: 1.5, sunColor: '#ffe0c0', sunDir: [-.6, .8, .7], exposure: 1.0, tint: '#f0ece8' },
  noche: { skyTop: '#0c1440', skyBot: '#4a3a86', fog: ['#2a2a5a', 26, 130], hemiSky: '#8a9cf0', hemiGround: '#3a2a3a', hemiI: .95, sunI: 1.0, sunColor: '#a8b8ff', sunDir: [.5, .9, .6], exposure: 1.18, tint: '#e6e4ff' },
  sala: { skyTop: '#1a120a', skyBot: '#2a1a0e', fog: null, hemiSky: '#ffe0b8', hemiGround: '#6a4a3a', hemiI: 1.0, sunI: 1.35, sunColor: '#ffe2b8', sunDir: [.35, .9, .8], exposure: 1.1, tint: '#fff2e0' },
  frio: { skyTop: '#0a0a14', skyBot: '#1a1a2a', fog: null, hemiSky: '#c8d0ff', hemiGround: '#4a4058', hemiI: 1.05, sunI: 1.1, sunColor: '#dce4ff', sunDir: [.35, .9, .5], exposure: 1.12, tint: '#f0f0ff' },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], day: env === 'dia' || env === 'gris', update: (t, lt) => { fx = () => {}; VT.set(0, 'gold', 0); update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => { p = l.clone().add(p.clone().sub(l).multiplyScalar(1.13)); const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
const walk = (t, s = 1, a = 1) => E.walkPose(t, s, a);

// ===================== SHOTS =====================
// 0a — the king on top of the stolen gold, coins raining
const tTod = T(0, 'todo');
S(0, tTod, 'VI', 'dia', (t) => {
  only(VI, rey, sol[0], sol[1]); pile.visible = true; pile.position.set(0, 0, .5); pile.scale.setScalar(1);
  rey.set(0, .42, .1); rey.draw({ face: 'evil', facing: 1, armL: [130, 30], armR: [-130, -30], look: [.2, 0], extra: (g, J) => { G6.sack2d(g, J.arms[0][2][0], J.arms[0][2][1] + 10, .8, true); G6.sack2d(g, J.arms[1][2][0], J.arms[1][2][1] + 10, .8, true); }, t });
  sol[0].set(-1.25, 0, -1.2); sol[0].draw({ face: 'stern', facing: 1, t }); sol[1].set(1.25, 0, -1.2); sol[1].draw({ face: 'stern', facing: -1, t });
  const k = easeOut(0, tTod, t); cam(v3(lerp(.5, .1, k), lerp(1.2, 1.6, k), lerp(5.6, 4.8, k)), v3(0, 2.25, 0), 44); lens = { focus: 4.6, blur: 6 };
  fx = (t) => { G6.coinRain(t, -.5, 1, 26); TK.title(t, ['EL REY', 'LADRÓN'], tTod + 1, ['#ffffff', '#ffd23f'], 190, 112); };
});
// 0b — the ruined people
S(tTod, CUT(1), 'VI', 'gris', (t) => {
  only(VI, ald[0], ald[1], ald[2], ald[3]); [[-.66, -1.0], [.66, -1.0], [.05, -2.2], [.02, .2]].forEach(([x, z], i) => { const c = ald[i]; c.set(x, 0, z); c.draw({ face: ['crying', 'sad', 'worried', 'crying'][i], facing: x < 0 ? 1 : -1, look: [0, .3], armL: [40, 60], armR: [-40, -60], sticker: i % 3 === 0 ? 'tear' : null, t }); });
  const k = easeOut(tTod, CUT(1), t); cam(v3(lerp(-.6, -.1, k), 1.9, lerp(5.3, 4.8, k)), v3(0, 1.4, -.3), 44); lens = { focus: 4.2, blur: 7 };
});
// 1 — "y le ordenó a un cerrajero:"
S(CUT(1), CUT(2), 'VA', 'sala', (t) => {
  only(VA, rey, cer); rey.set(-.62, 0, -.8); rey.draw({ face: 'stern', facing: 1, look: [.5, .1], armL: [lerp(20, 95, ss(CUT(1), CUT(1) + .3, t)), 0], armR: [-40, 110], talk: talk(t, CUT(1), CUT(2)), t });
  cer.set(.72, 0, -.7); cer.draw({ face: 'worried', facing: -1, look: [-.5, 0], armL: [50, -110], armR: [-40, -70], sticker: 'sweat', t });
  VT.set(.0, 'gold'); const k = easeOut(CUT(1), CUT(2), t); cam(v3(lerp(.7, .2, k), 1.75, lerp(4.7, 4.3, k)), v3(.05, 1.5, -.8), 44); lens = { focus: 4.6, blur: 6 };
  fx = (t) => { G6.torches(VT.torch, t); F.pill('CERRAJERO', W / 2 + 130, 330, 74, '#1f7a8a', T(1, 'cerrajero:') - .1, t); };
});
// 2a — "Hazme una bóveda con una puerta" the king, close
const tPta = T(2, 'puerta'), tNad = T(2, 'nadie');
S(CUT(2), tPta - .1, 'VA', 'sala', (t) => {
  only(VA, rey); rey.set(0, 0, -.8); rey.draw({ face: 'angry', facing: 1, look: [.3, 0], armL: [150, -20 + Math.sin(t * 16) * 14], armR: [-40, 110], talk: talk(t, SEG(2), tPta), t });
  const k = easeOut(CUT(2), tPta, t); cam(v3(.35, lerp(1.2, 1.35, k), lerp(2.6, 2.1, k)), v3(0, 1.72, -.8), 44); lens = { focus: 2.8, blur: 11 };
  fx = (t) => G6.torches(VT.torch, t);
});
// 2b — "que nadie más que yo pueda abrir" the plan of the impossible door, on parchment
S(tPta - .1, CUT(3), 'VA', 'sala', (t) => {
  only(VA, cer); cer.set(0, 0, -.8); cer.draw({ face: 'shock', facing: 1, look: [0, .3], sticker: 'sweat', t }); cam(v3(0, 1.8, 2.4), v3(0, 1.6, -.8), 44); lens = { focus: 2.2, blur: 16 };
  fx = (t) => { const k = backOut(tPta - .1, tPta + .2, t); ctx.save(); ctx.translate(W / 2, 660); ctx.rotate(-.04 + .015 * Math.sin(t * 2)); ctx.scale(k * (1 + .05 * (t - tPta)), k * (1 + .05 * (t - tPta))); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.fillStyle = '#f4dfae'; ctx.beginPath(); ctx.roundRect(-400, -430, 800, 860, 26); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.stroke();
    ctx.strokeStyle = '#6a3a1a'; ctx.lineCap = 'round'; const w = ss(tPta, tPta + .7, t); ctx.lineWidth = 13; ctx.beginPath(); ctx.arc(0, -30, 270, -1.57, -1.57 + w * 6.3); ctx.stroke(); ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, -30, 215, 1.57, 1.57 + w * 6.3); ctx.stroke(); if (w > .4) for (let i = 0; i < 12 * w; i++) { const a = i / 12 * 6.283; ctx.beginPath(); ctx.arc(Math.cos(a) * 243, -30 + Math.sin(a) * 243, 13, 0, 7); ctx.fillStyle = '#6a3a1a'; ctx.fill(); }
    if (w > .7) { ctx.lineWidth = 16; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + (t - tPta) * .8; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 130, -30 + Math.sin(a) * 130); ctx.lineTo(-Math.cos(a) * 130, -30 - Math.sin(a) * 130); ctx.stroke(); } ctx.beginPath(); ctx.arc(0, -30, 92, 0, 7); ctx.stroke(); }
    X.hand(ctx, 'solo el REY', 0, 335, 100, ss(T(2, 'yo') - .15, T(2, 'yo') + .25, t), '#b8262c'); ctx.restore(); };
});
// 3 — "Si fallas, mueres."
const tMue = T(3, 'mueres');
S(CUT(3), CUT(4), 'VA', 'sala', (t) => {
  const h = t > tMue - .1; if (!h) { only(VA, rey); rey.set(0, 0, -.8); rey.draw({ face: 'evil', facing: 1, look: [.3, 0], armL: [150, -40], talk: talk(t, SEG(3), tMue - .2), t }); cam(v3(.1, 1.5, .9), v3(0, 1.75, -.8), 42); lens = { focus: 1.8, blur: 13 }; }
  else { only(VA, cer, sol[0], sol[1]); cer.set(0, 0, -.6); cer.draw({ face: 'terror', facing: 1, armL: [70, 100], armR: [-70, -100], legL: [6, 0], legR: [-6, 0], sticker: 'sweat', stickerK: 1.2, t }); sol[0].set(-1.0, 0, -1.2); sol[0].draw({ face: 'stern', facing: 1, armL: [60, 60], t }); sol[1].set(1.0, 0, -1.2); sol[1].draw({ face: 'stern', facing: -1, armL: [60, 60], t }); const k = easeOut(tMue - .1, CUT(4), t); cam(v3(0, 2.0, lerp(3.4, 2.7, k)), v3(0, 1.45, -.6), 44, shake(t, tMue, .6, .4)); lens = { focus: 3.2, blur: 8 }; }
  fx = (t) => { G6.torches(VT.torch, t); if (h) { E.flash(.35 * (1 - ss(tMue - .1, tMue + .15, t)), '255,40,30'); TK.stamp('MUERES', W / 2, 235, 150, tMue - .08, t, -.07, '#e8262c'); } };
});
// 4 — "El cerrajero trabajó cien días."
S(CUT(4), CUT(5), 'VA', 'sala', (t) => {
  only(VA, cer); const hit = (t * 2.6) % 1, sw = hit < .55 ? lerp(60, 155, ss(0, .5, hit)) : lerp(155, 60, ss(.55, .7, hit)); VT.set(0, 'gold', t * 2.5);
  cer.set(-.95, 0, -3.0); cer.draw({ face: 'determined', facing: 1, look: [.5, 0], lean: 5, armL: [sw, 0], armR: [30, 60], extra: hammer, sticker: 'sweat', t });
  const k = easeOut(CUT(4), CUT(5), t); cam(v3(lerp(1.6, .3, k), lerp(1.3, 1.9, k), lerp(1.7, 1.9, k)), v3(-.2, 1.65, -3.6), 46); lens = { focus: 5, blur: 5 };
  fx = (t) => { G6.torches(VT.torch, t); const n = Math.round(lerp(1, 100, ss(SEG(4), T(4, 'cien') + .35, t))); F.pill('DÍA ' + n, W / 2, 330, 110, '#c8701a', CUT(4), t); const c = Math.floor(t * 2.6), th = (c + .7) / 2.6; for (const h of [th, th - 1 / 2.6]) { const [x, y] = TK.toScreen(.0, 1.95, -3.4); G6.impact(x - 40, y, t, h, .6); } };
});
// 5 — "La puerta resistió martillos,"
S(CUT(5), CUT(6), 'VA', 'sala', (t) => {
  only(VA, sol[0], sol[1]); const P = 2.4, ph = (t - SEG(5)) * P, hit = ((ph % 1) + 1) % 1, sw = (h) => h < .55 ? lerp(70, 165, ss(0, .5, h)) : lerp(165, 65, ss(.55, .7, h));
  sol[0].set(-1.15, 0, -2.9); sol[0].draw({ face: 'strain', facing: 1, lean: 8, armL: [sw(hit), 0], armR: [40, 60], extra: hammer, t }); sol[1].set(1.15, 0, -2.9); sol[1].draw({ face: 'furious', facing: -1, lean: 8, armL: [sw((hit + .5) % 1), 0], armR: [40, 60], extra: hammer, t });
  const k = easeOut(CUT(5), CUT(6), t); cam(v3(lerp(-.5, .2, k), 1.8, lerp(2.5, 2.0, k)), v3(0, 1.7, -3.0), 50, shake(t, SEG(5) + .7 / P, .5, .3)); lens = { focus: 4.6, blur: 5 };
  fx = (t) => { G6.torches(VT.torch, t); for (let i = 0; i < 6; i++) { const th = SEG(5) + (Math.floor(i / 2) + (i % 2 ? .2 : .7)) / P; const [x, y] = TK.toScreen(i % 2 ? .4 : -.4, 1.8, -3.5); G6.impact(x, y, t, th, .8); if (t > th && t < th + .3) E.bigText('¡CLANG!', W / 2 + (i % 2 ? 190 : -190), 330 + (i % 2) * 60, 100, { color: '#ffd23f', stroke: INK, rot: i % 2 ? .12 : -.12 }); } };
});
// 6 — "fuego,"
S(CUT(6), CUT(7), 'VA', 'sala', (t) => {
  only(VA, sol[0]); sol[0].set(-1.05, 0, -2.4); sol[0].draw({ face: 'evil', facing: 1, lean: 6, armL: [70, 60], extra: torchHand(t), t }); cam(v3(.2, 1.7, 2.6), v3(-.25, 1.6, -3.0), 48); lens = { focus: 5, blur: 4 };
  fx = (t) => { const [x, y] = TK.toScreen(.2, .1, -3.6); G6.flames(x + 40, y - 60, 1.7, t, ss(CUT(6), CUT(6) + .12, t)); E.flash(.1, '255,120,20'); };
});
// 7 — "y hasta cañones." the cannon fires; the door does not have a scratch
const tCan = T(7, 'cañones');
S(CUT(7), CUT(8), 'VA', 'sala', (t) => {
  only(VA, sol[1]); can.visible = true; const rec = t > tCan ? Math.exp(-(t - tCan) * 5) * .6 : 0; can.position.set(.5, 0, -1.2 + rec); sol[1].set(-.72, 0, -.6); sol[1].draw({ face: t > tCan + .45 ? 'shock' : 'strain', facing: 1, armL: t < tCan ? [80, 20] : [120, 60], armR: t < tCan ? [-20, -20] : [-120, -60], extra: t < tCan ? torchHand(t) : null, t });
  const k = easeOut(CUT(7), CUT(8), t); cam(v3(lerp(-.6, -.2, k), 2.1, lerp(3.6, 3.1, k)), v3(0, 1.55, -1.6), 50, shake(t, tCan, 1.6, .5)); lens = { focus: 5, blur: 4 };
  fx = (t) => { G6.torches(VT.torch, t); const [x, y] = TK.toScreen(.2, 1.3, -3.6); G6.impact(x, y, t, tCan, 2.4, '#ff8a2a'); G6.impact(x, y, t, tCan + .04, 1.4, '#fff4c0'); if (t > tCan) { E.flash(.8 * (1 - ss(tCan, tCan + .18, t))); G6.puffs(x, y + 60, t, tCan, 1.5, .9); } if (t > tCan + .4) F.pill('NI UN RASGUÑO', W / 2, 270, 92, '#2aa84a', tCan + .4, t); };
});
// 8a — "El rey guardó allí todo el oro" inside the vault: gold everywhere (camera inside, looking out through the round door)
const tBur = T(8, 'burló') - .25, tCon = T(9, 'contra');
S(CUT(8), tBur, 'VA', 'sala', (t) => {
  VT.set(1, 'gold'); only(VA, rey); rey.set(-.1, 0, -6.9); rey.draw({ face: 'love', facing: 1, look: [.2, .2], armL: [120, 40 + Math.sin(t * 9) * 12], armR: [-120, -40], extra: (g, J) => { G6.sack2d(g, J.arms[0][2][0], J.arms[0][2][1] + 10, .7, true); }, t });
  const k = easeOut(CUT(8), tBur, t); cam(v3(lerp(-.5, .1, k), lerp(2.2, 1.9, k), lerp(-1.6, -3.1, k)), v3(0, 1.35, -7.4), 48); lens = { focus: 5, blur: 3 };
  fx = (t) => { E.srand(5); for (let i = 0; i < 12; i++) { const a = Math.sin(t * 5 + i * 2.1); if (a > .3) F.spark(E.rr(60, W - 60), E.rr(560, 1080), 34 * a, a, '#fff6c0'); else { E.rnd(); E.rnd(); } } G6.coinRain(t, CUT(8) - .2, .9, 16, 9); };
});
// 8b/9a — he mocks him
S(tBur, tCon - .1, 'VA', 'sala', (t) => {
  only(VA, rey, cer); rey.set(-.5, 0, -.7); rey.draw({ face: 'grin', facing: 1, look: [.5, .1], lean: -6 + Math.sin(t * 18) * 3, armL: [95, 10], armR: [-60, 130], talk: talk(t, SEG(9), tCon), t }); cer.set(.75, 0, -.8); cer.draw({ face: 'sad', facing: -1, look: [-.2, .7], headTilt: 8, t });
  const k = easeOut(tBur, tCon, t); cam(v3(lerp(-.2, .1, k), 1.7, lerp(4.6, 4.1, k)), v3(.05, 1.5, -.8), 44); lens = { focus: 3.8, blur: 7 };
  fx = (t) => { G6.torches(VT.torch, t); for (let i = 0; i < 3; i++) { const t0 = tBur + i * .22; if (t < SEG(9) + .5) E.bigText('JA', 560 + i * 150, 430 - i * 90, 120, { color: '#ffd23f', stroke: INK, scale: backOut(t0, t0 + .18, t), rot: -.1 + i * .1 }); } };
});
// 9b — "contra tu propia gente."
S(tCon - .1, CUT(10), 'VA', 'sala', (t) => {
  only(VA, cer); cer.set(0, 0, -.8); cer.draw({ face: 'sad', facing: -1, look: [-.1, .7], headTilt: 6, sticker: 'tear', t }); const k = easeOut(tCon, CUT(10), t); cam(v3(-.25, 1.5, lerp(1.5, 1.05, k)), v3(0, 1.52, -.8), 42); lens = { focus: 2.1, blur: 13 }; fx = (t) => G6.torches(VT.torch, t);
});
// 10 — "El pueblo lo llamó traidor."
const tTra = T(10, 'traidor');
S(CUT(10), CUT(11), 'VI', 'gris', (t) => {
  only(VI, cer, ald[0], ald[1], ald[2]); cer.set(0, 0, .3); cer.draw({ face: 'neutral', facing: 1, look: [0, .4], t }); [[-.7, -1.2, 1], [.72, -1.2, -1], [.3, -2.8, -1]].forEach(([x, z, f], i) => { ald[i].set(x, 0, z); ald[i].draw({ face: ['furious', 'angry', 'furious'][i], facing: f, look: [.5, 0], armL: [130 + Math.sin(t * 15 + i * 2) * 22, 10], talk: talk(t, CUT(10), CUT(11)), sticker: 'vein', t }); });
  const k = easeOut(CUT(10), CUT(11), t); cam(v3(lerp(.5, .1, k), 2.0, lerp(5.4, 4.8, k)), v3(0, 1.55, -.3), 44); lens = { focus: 4.3, blur: 6 };
  fx = (t) => X.speech('¡TRAIDOR!', W / 2, 330, 120, tTra - .1, t, { bg: '#e8262c', col: '#ffffff' });
});
// 11 — "Él solo sonrió."
S(CUT(11), CUT(12), 'VI', 'dia', (t) => {
  only(VI, cer); cer.set(0, 0, .3); cer.draw({ face: t > T(11, 'sonrió') - .15 ? 'smile' : 'neutral', facing: 1, look: [.3, 0], headTilt: lerp(0, -5, ss(T(11, 'sonrió') - .2, T(11, 'sonrió') + .2, t)), sticker: t > T(11, 'sonrió') ? 'sparkle' : null, t }); const k = easeOut(CUT(11), CUT(12), t); cam(v3(.2, 1.5, lerp(3.0, 2.4, k)), v3(0, 1.5, .3), 42); lens = { focus: 1.9, blur: 13 };
});
// 12 — "Pasó un año." seasons fly over the village
S(CUT(12), CUT(13), 'VI', 'dia', (t) => {
  only(VI); const k = (t - CUT(12)) / (CUT(13) - CUT(12)); cam(v3(lerp(-1.4, 1.4, k), 2.4, 7.5), v3(0, 5.0, -8), 50); lens = { focus: 14, blur: 2 };
  fx = (t) => { const q = k * 4, s = Math.floor(q), c = ['255,150,190', '255,220,60', '230,110,30', '230,240,255'][s % 4]; ctx.fillStyle = `rgba(${c},.2)`; ctx.fillRect(0, 0, W, H); E.srand(11 + s); for (let i = 0; i < 46; i++) { const x = E.rr(-100, W + 100) + (q - s) * 160, y = E.rr(-300, H) + (q - s) * 420, r = E.rr(9, 22); ctx.save(); ctx.translate(x, y); ctx.rotate(t * 4 + i); ctx.fillStyle = `rgb(${c})`; ctx.beginPath(); ctx.ellipse(0, 0, r, s % 4 === 3 ? r : r * .5, 0, 0, 7); ctx.fill(); ctx.restore(); } F.pill('1 AÑO DESPUÉS', W / 2, 330, 96, '#7a2a9a', CUT(12), t); };
});
// 13a — "El rey quiso presumir su fortuna,"
const tGir = T(13, 'giró');
S(CUT(13), tGir - .1, 'VA', 'sala', (t) => {
  only(VA, rey, sol[0], ald[2]); const k = easeOut(CUT(13), tGir, t); rey.set(lerp(-.7, -.1, k), 0, -1.6); rey.draw({ ...walk(t, 1.3, .8), face: 'smug', facing: 1, look: [.3, 0], armL: [130, 10], talk: talk(t, CUT(13), tGir), extra: (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y - 20); g.scale(.42, .42); g.lineJoin = 'round'; for (const [c, w] of [[INK, 40], ['#ffcf40', 20]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 70, 50, 0, 7); g.moveTo(0, 20); g.lineTo(0, -140); g.moveTo(0, -132); g.lineTo(46, -132); g.moveTo(0, -90); g.lineTo(38, -90); g.stroke(); } g.restore(); }, t });
  sol[0].set(-1.35, 0, -2.4); sol[0].draw({ face: 'neutral', facing: 1, t }); cam(v3(lerp(.7, .2, k), 1.7, lerp(2.9, 2.2, k)), v3(-.1, 1.65, -2), 46); lens = { focus: 4, blur: 6 }; ald[2].group.visible = false;
  fx = (t) => { G6.torches(VT.torch, t); X.speech('¡MIREN MI\nFORTUNA!', W / 2 + 170, 330, 74, T(13, 'presumir') - .1, t); };
});
// 13b — "giró la llave…" keyhole close-up
S(tGir - .1, CUT(14), 'VA', 'sala', (t) => {
  only(VA); const k = ss(tGir - .1, tGir + .5, t); VT.set(0, 'empty', k * 1.6); cam(v3(.2, 1.0, -1.75), v3(0, .5, -3.6), 44); lens = { focus: 1.7, blur: 5 };
  fx = (t) => { const [x, y] = TK.toScreen(0, .74, -3.58); bigKey(x, y + 80 * (1 - ss(tGir - .1, tGir + .1, t)), 1.5, lerp(0, -1.57, ss(tGir + .12, tGir + .6, t))); if (t > tGir + .6) E.bigText('¡CLAC!', W / 2 + 180, 380, 130, { color: '#ffd23f', stroke: INK, scale: backOut(tGir + .6, tGir + .75, t), rot: .1 }); };
});
// 14 — "y abrió." the door swings, the king with open arms
S(CUT(14), CUT(15), 'VA', 'sala', (t) => {
  only(VA, rey); const k = ss(SEG(14) - .1, CUT(15), t); VT.set(k, 'empty', 1.6 + k); rey.set(.75, 0, -1.4); rey.draw({ face: 'grin', facing: -1, look: [-.5, 0], armL: [130, 20], armR: [-120, -20], t }); cam(v3(.9, 1.8, lerp(3.1, 2.4, k)), v3(.15, 1.7, -3), 48); lens = { focus: 4.6, blur: 4 };
  fx = (t) => { G6.torches(VT.torch, t); const [x, y] = TK.toScreen(0, 1.8, -5); const gr = ctx.createRadialGradient(x, y, 10, x, y, 520); gr.addColorStop(0, `rgba(230,240,255,${.55 * k})`); gr.addColorStop(1, 'rgba(230,240,255,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); };
});
// 15 — "No había ni una moneda." from inside: the empty room and the king in the round doorway
S(CUT(15), CUT(16), 'VA', 'frio', (t) => {
  VT.set(1, 'empty'); only(VA, rey); const r = ss(SEG(15) - .1, SEG(15) + .15, t); rey.set(0, 0, -5.1); rey.draw({ face: 'terror', facing: 1, armL: [lerp(30, 150, r), 30], armR: [lerp(-30, -150, r), -30], sticker: 'exclaim', stickerK: 1.1, t }); const k = easeOut(CUT(15), CUT(16), t); cam(v3(lerp(-1.2, -.4, k), lerp(2.6, 1.9, k), lerp(-9.7, -9.3, k)), v3(0, 1.95, -5.1), 56, shake(t, SEG(15), .5, .3)); lens = { focus: 4, blur: 4 };
  fx = (t) => TK.stamp('VACÍA', W / 2, 230, 150, T(15, 'ni') - .1, t, -.07, '#e8262c');
});
// 16 — "Solo una nota:"
S(CUT(16), CUT(17), 'VA', 'frio', (t) => {
  VT.set(1, 'empty'); only(VA); noteB.visible = true; const k = easeOut(CUT(16), CUT(17), t); cam(v3(lerp(.5, .15, k), lerp(2.0, 1.15, k), lerp(-4.6, -5.4, k)), v3(.1, .16, -6.3), 44); lens = { focus: 1.8, blur: 5 };
  fx = (t) => { const [x, y] = TK.toScreen(.1, .1, -6.3); for (let i = 0; i < 4; i++) F.spark(x + Math.cos(i * 1.7 + 1) * 270, y + Math.sin(i * 1.7 + 1) * 190, 36 * (.6 + .4 * Math.sin(t * 9 + i)), .9, '#fff6c0'); };
});
// 17a — "Majestad, usted pidió" handwriting
const tP2 = T(17, 'una'), noteK = (t) => { const a = ss(SEG(17) - .05, SEGE(17), t), b = ss(SEG(18) - .05, SEGE(18), t); return a * .62 + b * .38; };
const NOTE = ['Majestad, usted pidió', 'una puerta imposible.', 'Nunca preguntó', 'por el piso.'];
S(CUT(17), CUT(18), 'VA', 'frio', (t) => {
  VT.set(1, 'empty'); only(VA); cam(v3(.2, 1.7, -8.4), v3(0, 1.7, -5.6), 44); lens = { focus: 2, blur: 16 };
  fx = (t) => G3.noteCard(W / 2, 640, 880, NOTE, backOut(CUT(17), CUT(17) + .25, t) * .98, noteK(t), { size: 86, ratio: .78, rot: -.03 + .012 * Math.sin(t * 2) });
});
// 18 — "Nunca preguntó por el piso." note, then he looks down
const tPis = T(18, 'piso');
S(CUT(18), tPis - .1, 'VA', 'frio', (t) => {
  VT.set(1, 'empty'); only(VA); cam(v3(-.1, 1.7, -8.2), v3(0, 1.7, -5.6), 44); lens = { focus: 2, blur: 16 };
  fx = (t) => G3.noteCard(W / 2, 640, 940, NOTE, .98, noteK(t), { size: 92, ratio: .78, rot: .02 });
});
S(tPis - .1, CUT(19), 'VA', 'frio', (t) => {
  VT.set(1, 'hole'); only(VA, rey); rey.set(0, 0, -5.3); rey.draw({ face: 'awe', facing: 1, look: [0, 1], headTilt: 6, armL: [40, 40], armR: [-40, -40], sticker: 'sweat', t }); const k = easeOut(tPis, CUT(19), t); cam(v3(.15, .85, lerp(-8.4, -8.1, k)), v3(0, 1.6, -5.3), 44); lens = { focus: 2.2, blur: 7 };
});
// 19 — "Debajo había un túnel."
S(CUT(19), CUT(20), 'VA', 'frio', (t) => {
  VT.set(1, 'hole'); only(VA, rey); rey.set(-.1, 0, -5.35); rey.draw({ face: 'terror', facing: 1, look: [0, 1], lean: 6, armL: [130, 20], armR: [-130, -20], t }); const k = easeOut(CUT(19), CUT(20), t); cam(v3(lerp(.9, .4, k), lerp(3.9, 3.4, k), lerp(-9.7, -9.5, k)), v3(.05, 1.35, -6.0), 58); lens = { focus: 4.4, blur: 3 };
  fx = (t) => { const [x, y] = TK.toScreen(G6.HOLE.x, 0, G6.HOLE.z); F.pulse(x, y, t, T(19, 'túnel') - .1, '255,210,63', 90, 330); TK.stamp('¡UN TÚNEL!', W / 2, 250, 120, T(19, 'túnel') - .1, t, -.06, '#c8701a'); };
});
// 20 — "Y cada noche, durante un año," cross-section: he carries the gold through the tunnel
S(CUT(20), CUT(21), 'CU', 'noche', (t) => {
  only(CU, cer); const k = (t - CUT(20)) / (CUT(21) - CUT(20)), x = lerp(-4.6, 3.6, k); cer.set(x, G6.TUN.y, .25, G6.TUN.y); cer.draw({ ...walk(t, 1.9, 1.1), face: 'cheeky', facing: 1, look: [.5, 0], lean: 10, armL: [75, 15], armR: [-20, -20], extra: (g, J) => { G6.lantern2d(g, J.arms[1][2][0], J.arms[1][2][1]); G6.sack2d(g, J.arms[0][2][0] - 20, J.arms[0][2][1] - 60, 1.05, true); }, t });
  const z = ss(.45, 1, k); cam(v3(lerp(x + .2, 1.5, z), lerp(-1.6, .4, z), lerp(4.4, 13.5, z)), v3(lerp(x + .35, 1.5, z), lerp(-1.65, .4, z), 0), 46); lens = { focus: lerp(5, 14, z), blur: 3 };
  fx = (t) => { const n = Math.round(lerp(1, 365, ss(SEG(20), T(20, 'año') + .2, t))); F.pill('NOCHE ' + n, W / 2, 330, 100, '#3a2a8a', CUT(20), t); };
});
// 21a — "el traidor había devuelto" a sack on every doorstep
const tOro = T(21, 'oro');
S(CUT(21), tOro - .1, 'NI', 'noche', (t) => {
  only(NI, cer); const k = easeOut(CUT(21), tOro, t), put = ss(CUT(21) + .45, CUT(21) + .8, t); cer.set(lerp(1.0, 1.75, k), 0, -3.4); cer.draw({ ...(k < .8 ? walk(t, 1.6, .7) : {}), face: 'smile', facing: 1, look: [.4, .5], lean: lerp(4, 22, put), armL: [lerp(40, 60, put), 10], extra: G6.sackHand(1, .85), t });
  cam(v3(lerp(1.0, 1.5, k), 1.7, lerp(1.3, .6, k)), v3(1.9, 1.35, -3.8), 46); lens = { focus: 4.2, blur: 5 };
  fx = (t) => X.speech('SHHH…', W / 2 - 200, 400, 84, CUT(21) + .5, t, { tail: 1 });
});
// 21b — "el oro casa por casa." the village celebrates; he winks
S(tOro - .1, END, 'NI', 'noche', (t) => {
  only(NI, cer, ...ald); const J = (i) => Math.abs(Math.sin(t * 7 + i * 1.3)) * .16; [[-.98, -.7], [1.05, -.7], [.62, -2.1], [-.55, .6]].forEach(([x, z], i) => { ald[i].set(x, J(i), z); ald[i].draw({ face: ['happy', 'stars', 'crying', 'happy'][i], facing: x < 0 ? 1 : -1, armL: [150, 15 * Math.sin(t * 9 + i)], armR: [-150, -10], extra: (g, Q) => G6.sack2d(g, Q.arms[1][2][0], Q.arms[1][2][1] + 6, .6, true), t }); });
  cer.set(.1, 0, -.35); cer.draw({ face: t > SEGE(21) ? 'cheeky' : 'blissful', facing: 1, look: [.2, 0], armL: [40, -120], armR: [-40, 120], sticker: 'sparkle', t });
  const k = easeOut(tOro, END, t); cam(v3(lerp(-.3, .15, k), lerp(1.5, 2.1, k), lerp(4.4, 5.6, k)), v3(.05, 1.6, -.5), 44); lens = { focus: 4.6, blur: 5 };
  fx = (t) => { G6.coinRain(t, tOro - .1, 1, 30, 4); F.pill('CASA POR CASA', W / 2, 300, 92, '#c8701a', T(21, 'casa') - .05, t); TK.blackout(ss(END - .3, END, t)); };
});

E.run({
  duration: END, sets: { VI, NI, VA, CU }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, shot.set === 'VA' ? -4 : p.z - 5), 22); L.cine(shot.day ? L.RICKS_DAY : L.RICKS); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true, amp: 2.4, period: 1.2 } }, xfade: 3 / 30,
});
