// EL PEOR GUARDIA DEL MUNDO — guion del usuario (2026-12-26), cartoon 3D, cuerpo v2, cámara y grado RicksClips medidos (keep),
// narrador Jorge, 60 fps. Escenarios: museo de noche, oficina del director, bodega de los ladrones, avenida europea.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as G3 from './giro3.js';
import * as G6 from './giro6.js';
import * as G7 from './giro7.js';
import * as SI from './sikit.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
const { T, CUT, END, WD } = await K.timing('guardia');

// ---------- sets ----------
const M = G7.museum(), MU = M.G, B = G7.warehouse(), BO = B.G;
const CT = TK.city({ kind: 'europea', seed: 41, lit: true, signs: ['CAFÉ', 'LIBROS', 'FLORES', 'HOTEL', 'PAN', 'ARTE'] }), CA = CT.G;
const p1 = X.makeCar('#f4f6fa', { police: true, stripe: '#1f4ad8' }), p2 = X.makeCar('#1c2a5a', { police: true, stripe: '#ffffff' }); CA.add(p1, p2);
const fac = G7.facade('MUSEO'); fac.scale.setScalar(.8); fac.position.set(0, 0, -7.4); CA.add(fac);
const RO = TK.room({ wall: '#1f6a5a', wall2: '#257a68', floor: '#8a4a2a', door: '#4a2414', lampI: 8 }), OF = RO.G; RO.bed.visible = RO.desk.visible = false;
{ const dk = L.rbox(2.3, .9, .8, .05, '#7a3218', 'wood', { scale: .8 }); dk.position.set(0, .45, -.7); OF.add(dk); const tp = L.rbox(2.5, .08, .96, .03, '#e8b030', 'wood'); tp.position.set(0, .93, -.7); OF.add(tp);
  const sh = L.rbox(2.6, 3.2, .4, .04, '#5a2a16', 'wood'); sh.position.set(-2.0, 1.6, -2.7); OF.add(sh); E.srand(5); for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) { const h = E.rr(.32, .48), b = L.pbox(.2, h, .2, ['#e8453c', '#ffb020', '#2f8fd8', '#f4e8d0', '#7a3ad8', '#1fa86a'][(i * 5 + r * 3) % 6], 'grain'); b.position.set(-3.1 + i * .27, .3 + r * .6 + h / 2, -2.45); OF.add(b); }
  const f = G7.framed('noche', .9); f.position.set(.55, 2.75, -2.86); OF.add(f); const pt = new THREE.PointLight('#ffc070', 7, 6, 1.4); pt.position.set(.6, 2.6, .4); OF.add(pt); }
const ENV = {
  museo: { skyTop: '#0a0a1a', skyBot: '#1a1430', fog: null, hemiSky: '#a8a0ff', hemiGround: '#5a2a3a', hemiI: 1.0, sunI: 1.25, sunColor: '#c8d0ff', sunDir: [.5, .9, .9], exposure: 1.2, tint: '#f4f0ff', sky: false },
  museoD: { skyTop: '#fff', skyBot: '#fff', fog: null, hemiSky: '#fff4e4', hemiGround: '#8a4a4a', hemiI: 1.05, sunI: 1.7, sunColor: '#fff0d0', sunDir: [.5, .9, .9], exposure: 1.02, tint: '#fff8f0', sky: false, day: true },
  oro: { skyTop: '#0a0a1a', skyBot: '#1a1430', fog: null, hemiSky: '#ffe0b0', hemiGround: '#6a2a3a', hemiI: 1.0, sunI: 1.2, sunColor: '#ffe0b0', sunDir: [-.5, .9, .9], exposure: 1.18, tint: '#fff6e4', sky: false },
  ofi: { skyTop: '#111', skyBot: '#222', fog: null, hemiSky: '#fff0d8', hemiGround: '#5a4030', hemiI: 1.0, sunI: 1.5, sunColor: '#ffe6b8', sunDir: [.5, .9, .8], exposure: 1.1, tint: '#fff6e8', sky: false, day: true },
  bodega: { skyTop: '#111', skyBot: '#222', fog: null, hemiSky: '#ffd8a8', hemiGround: '#4a3a5a', hemiI: 1.0, sunI: 1.1, sunColor: '#ffd8a0', sunDir: [-.4, .9, .9], exposure: 1.2, tint: '#fff0dc', sky: false },
  calle: { ...CT.env, exposure: 1.25, hemiI: 1.15, tint: '#e8e6ff' },
};

// ---------- cast ----------
const LK = castLooks('guardia', [{ g: 'm', hat: 1, hatKind: 'cap', style: 'messy' }, { g: 'm', age: 'old', hat: 0, outfit: 'suit', style: 'parted' }, { g: 'm', hat: 1, hatKind: 'beanie', style: 'short' }, { g: 'm', hat: 0, style: 'mohawk' }, { g: 'f', hat: 0, outfit: 'dress', style: 'bun' }, { g: 'm', hat: 0, outfit: 'overalls', style: 'afro' }, { g: 'f', hat: 0, outfit: 'sweater', style: 'ponytail' }]);
const badgeG = (g, J) => { const x = J.cx + 52, y = J.chin + 74; g.save(); { const a = J.cx + 10, b = J.chin + 14; g.beginPath(); g.moveTo(a - 13, b); g.lineTo(a + 13, b); g.lineTo(a + 9, b + 26); g.lineTo(a + 19, b + 104); g.lineTo(a, b + 130); g.lineTo(a - 19, b + 104); g.lineTo(a - 9, b + 26); g.closePath(); g.fillStyle = '#1f2f6a'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); } g.lineWidth = 5; g.strokeStyle = INK; g.fillStyle = '#ffd23f'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 20, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.restore(); };
const guardia = new Toon({ shirt: '#3f8fe8', pants: '#1f2f5a', ...LK[0], hat: 'cap', hatColor: '#1f2f6a', hatTrim: '#ffd23f', outfit: null, print: null, h: 1.8, seed: 31 });
const dirr = new Toon({ shirt: '#7a2ad8', pants: '#3a1a5a', ...LK[1], outfitColor: '#7a2ad8', glasses: true, h: 1.76, seed: 32 });
const l1 = new Toon({ shirt: '#22242e', pants: '#22242e', pattern: 'stripes', patternColor: '#f4f0e6', ...LK[2], outfit: null, hatColor: '#d8262c', cw: 900, h: 1.86, seed: 33 });
const l2 = new Toon({ shirt: '#22242e', pants: '#3a3a44', pattern: 'stripes', patternColor: '#ffd23f', ...LK[3], outfit: null, build: 'stout', cw: 900, h: 1.62, seed: 34 });
const e1 = new Toon({ shirt: '#e8453c', pants: '#3a2a4a', ...LK[4], h: 1.7, seed: 35 }), e2 = new Toon({ shirt: '#ffb020', pants: '#2f6a4a', ...LK[5], h: 1.82, seed: 36 }), e3 = new Toon({ shirt: '#1fb8a8', pants: '#3a3a5a', ...LK[6], h: 1.66, seed: 37 });
const c1 = new Toon({ shirt: '#24365e', pants: '#1c2440', outfit: 'police', hat: 'cap', hatColor: '#24365e', hatTrim: '#ffd23f', hair: { color: '#2e1c12', style: 'short' }, h: 1.84, seed: 38 }), c2 = new Toon({ shirt: '#24365e', pants: '#1c2440', outfit: 'police', hat: 'cap', hatColor: '#24365e', hatTrim: '#ffd23f', hair: { color: '#c8642e', style: 'ponytail' }, h: 1.7, seed: 39 });
const cast = [guardia, dirr, l1, l2, e1, e2, e3, c1, c2], bl = E.blinkAt;
const mask = (more) => (g, J) => { const [x, y] = J.head; g.save(); g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - 118, y - 44); g.quadraticCurveTo(x, y - 74, x + 122, y - 44); g.quadraticCurveTo(x + 122, y + 34, x + 70, y + 40); g.quadraticCurveTo(x + 24, y + 38, x + 8, y + 14); g.quadraticCurveTo(x - 14, y + 38, x - 60, y + 40); g.quadraticCurveTo(x - 116, y + 34, x - 118, y - 44); g.closePath(); for (const k of [-46, 58]) { g.moveTo(x + k + 34, y - 8); g.ellipse(x + k, y - 8, 34, 34, 0, 0, 7); } g.fillStyle = INK; g.fill('evenodd'); g.restore(); if (more) more(g, J); };

const R = SI.rig({ cast, ENV, reset: () => { M.gone(0); M.lift(0); M.cot.visible = true; M.pil.visible = M.blk.visible = true; B.lean.visible = true; M.bust.visible = true; B.kick(0); B.lean.visible = true; B.full(0); B.lamp.intensity = 14; p1.visible = p2.visible = true; } });
const { S, only, cam } = R;
// the sleeper: lying on the cot, head on the pillow to the right
const sleeper = (t, o = {}) => { guardia.set(-.92, .74 + .02 * Math.sin(t * 4.2), -1.0, .6); guardia.shadow.visible = false; guardia.draw({ rot: 64, face: 'sleep', extraBody: badgeG, facing: 1, armL: [30, 60], armR: [-20, -40], t, ...o }); };
const tip = (t, o = {}) => ({ ...E.walkPose(t, .9, .7), lean: 10, face: 'grin', look: [1, -.2], armL: [58, 62], armR: [36, 74], blink: bl(t, 3), t, ...o });
const noseAt = (dx = .72, dy = .98) => TK.toScreen(dx, dy, -1.1);

// 0 — hook: he snores in a museum full of masterpieces… and two thieves walk out behind him
const tN = T(0, 'todas');
S(0, tN - .08, 'MU', 'museo', (t) => {
  only(MU, guardia); sleeper(t); const q = easeOut(0, 1.4, t); cam(v3(.3, 1.8, lerp(2.3, 1.8, q)), v3(.28, 1.3, -1.1), 50, 0, 60); R.lens = { focus: 2.9, blur: 6 };
  R.fx = (t) => { const [x, y] = noseAt(.4, 1.33); G7.snore(x, y, t, 1.5); X.zzz(x - 60, y - 190, t, 1, 1.5); TK.title(t + .3, ['EL PEOR', 'GUARDIA', 'DEL MUNDO'], 99, ['#ffffff', '#ffd23f', '#ffffff'], 190, 128); };
});
S(tN - .08, CUT(1), 'MU', 'museo', (t, lt) => {
  only(MU, guardia, l1, l2); sleeper(t); M.gone(1); M.bust.visible = false; const x = lerp(-.95, .55, lt / 1.5);
  l1.set(x + .1, .3, -2.25, 0); l1.draw(tip(t, { extra: mask(G7.artHand('grito', 210, 10)) })); l2.set(x - .8, .3, -2.3, 0); l2.draw(tip(t + .3, { face: 'cheeky', armL: [150, -30], extra: mask() }));
  cam(v3(lerp(-.2, .25, lt / 1.4), 2.0, 2.9), v3(.05, 1.6, -1.8), 50); R.lens = { focus: 4.6, blur: 5 }; R.fx = (t) => { const [x, y] = noseAt(.4, 1.33); G7.snore(x, y, t, .9); X.zzz(x, y - 60, t, 1, 1); };
});
// 1 — the raise
const tSu = T(1, 'sueldo');
S(CUT(1), CUT(2), 'OF', 'ofi', (t) => {
  only(OF, dirr); dirr.set(0, .3, -1.35); dirr.draw({ face: t > tSu ? 'grin' : 'content', armL: [130 + 8 * Math.sin(t * 9), 20], armR: [-40, -60], blink: bl(t, 1), t }); const q = easeOut(CUT(1), CUT(2), t);
  cam(v3(lerp(.3, -.1, q), 1.85, lerp(2.3, 1.7, q)), v3(0, 1.7, -1.35), 48, 0, 230); R.lens = { focus: 3.2, blur: 6 };
  R.fx = (t) => { G6.coinRain(t, tSu - .25, 1, 34); if (t > tSu - .1) { TK.sticker('+100 % SUELDO', W / 2, 200, 118, '#5aff8a', tSu, t, -.05); } };
});
// 2 — first night: one painting gone
const tC1 = T(2, 'cuadro');
S(CUT(2), CUT(3), 'MU', 'museo', (t) => {
  only(MU, l1, guardia); sleeper(t); M.bust.visible = false; const k = ss(tC1 - .45, tC1 - .05, t); M.gone(k > 0 ? 1 : 0); const q = (t - CUT(2)) / (CUT(3) - CUT(2));
  l1.set(lerp(-.65, -.3, k), .55, -2.35, 0); l1.draw({ face: k > .4 ? 'grin' : 'cheeky', look: [0, -.7], armL: [lerp(155, 60, k), lerp(-10, 62, k)], armR: [lerp(-155, 36, k), lerp(10, 74, k)], lean: k * 6, blink: bl(t, 3), t, extra: mask(k > .15 ? G7.artHand('grito', 215, 6) : null) });
  cam(v3(lerp(.7, .1, q), 1.9, lerp(1.9, 1.35, q)), v3(-.05, 1.85, -2.4), 50, shake(t, tC1, .1, .2)); R.lens = { focus: 4, blur: 6 };
  R.fx = (t) => { Q.timeCard('NOCHE 1', CUT(2) + .08, t, { y: 200 }); const [x, y] = TK.toScreen(-1.42, 2.45, -2.9); G6.impact(x, y, t, tC1 - .3, 1.4); };
});
// 3 — him, snoring
S(CUT(3), CUT(4), 'MU', 'museo', (t, lt) => {
  only(MU, guardia); sleeper(t, { mouthOpen: .5 + .5 * Math.sin(t * 4.2) }); M.gone(1); const p = Math.sin(t * 8.4); cam(v3(.4, 1.75, lerp(1.4, 1.0, easeOut(0, 1.5, lt))), v3(.38, 1.35, -1.1), 47, p * .012); R.lens = { focus: 1.9, blur: 8 };
  R.fx = (t) => { const [x, y] = noseAt(.4, 1.33); G7.snore(x, y, t, 2.0); for (let i = 0; i < 3; i++) { const k = (t * .9 + i / 3) % 1; E.bigText('ZZZ', 300 + i * 200 + k * 60, 560 - k * 420, 90 + k * 70, { alpha: Math.sin(k * 3.14), color: ['#8ad8ff', '#ffffff', '#ffd23f'][i], rot: -.15 }); } };
});
// 4 — second night, another
const tOt = T(4, 'otro');
S(CUT(4), CUT(5), 'MU', 'museo', (t, lt) => {
  only(MU, l1, l2, guardia); sleeper(t); M.gone(t > tOt - .1 ? 2 : 1); M.bust.visible = false; const x = lerp(-1.2, .6, ss(0, 1.7, lt));
  l2.set(x + .3, 0, -.2); l2.draw(tip(t, { extra: mask(G7.artHand('girasol', 205, 0)) })); l1.set(x - .5, 0, -.35); l1.draw(tip(t + .4, { face: 'cheeky', look: [.6, 0], armL: [150, 20], armR: [-30, -60], extra: mask() }));
  cam(v3(lerp(-.3, .25, lt / 1.7), 1.5, 3.2), v3(.05, 1.4, -.5), 46); R.lens = { focus: 3.6, blur: 6 }; R.fx = (t) => { Q.timeCard('NOCHE 2', CUT(4) + .08, t, { y: 200, bg: '#7a1f5a' }); };
});
// 5 — hugging his pillow
S(CUT(5), CUT(6), 'MU', 'museo', (t, lt) => {
  only(MU, guardia); M.gone(2); M.pil.visible = false; const hug = (g, J) => { const [x, y] = J.head; g.save(); g.translate(x - 8, y + 178); g.rotate(-.12); g.beginPath(); g.roundRect(-108, -66, 216, 132, 48); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.lineWidth = 6; g.strokeStyle = '#ff6a9a'; g.strokeRect(-70, -34, 140, 68); g.fillStyle = INK; for (const a of [J.arms[0][2], J.arms[1][2]]) { g.beginPath(); g.arc(clamp((a[0] - x + 8) * .8, -88, 88), 6, 17, 0, 7); g.fill(); } g.restore(); };
  sleeper(t, { face: 'blissful', armL: [-30, -40], armR: [30, 40], extra: hug, headTilt: 5 * Math.sin(t * 3) }); cam(v3(lerp(-.1, .3, lt / 2), 2.2, 1.5), v3(.3, 1.35, -1.1), 47, .02 * Math.sin(t * 3)); R.lens = { focus: 2.9, blur: 7 };
  R.fx = (t) => { const [x, y] = noseAt(.4, 1.33); X.zzz(x + 30, y - 160, t, 1, 1.4); for (let i = 0; i < 5; i++) { const k = (t * .6 + i / 5) % 1; TK.text(ctx, '♥', x - 260 + i * 120 + 30 * Math.sin(t * 3 + i), y - 120 - k * 480, 60 + 50 * Math.sin(k * 3.14), `rgba(255,90,140,${1 - k})`, { stroke: 8 }); } };
});
// 6 — seven paintings vanish, one per beat
const tSi = T(6, 'siete'), tSe = T(6, 'semana');
S(CUT(6), tSi + .02, 'MU', 'museo', (t) => {
  only(MU); M.cot.visible = false; M.bust.visible = false; const n = Math.floor(2 + 4.99 * clamp((t - CUT(6)) / (tSi - CUT(6)))); M.gone(n); const q = (t - CUT(6)) / (tSi - CUT(6));
  cam(v3(lerp(-1.9, 1.9, q), 2.1, 1.9), v3(lerp(-1.7, 1.7, q), 2.25, -3), 56, lerp(.05, -.05, q), 60); R.lens = { focus: 4.9, blur: 3 };
  R.fx = (t) => { const f = (4.99 * (t - CUT(6)) / (tSi - CUT(6))) % 1; E.flash(.28 * (1 - f) * (t > CUT(6) + .2 ? 1 : 0)); TK.sticker(n + ' / 7', W / 2, 250, 190, '#ff4a3a', CUT(6), t, -.04); };
});
S(tSi + .02, CUT(7), 'MU', 'museo', (t, lt) => {
  only(MU, guardia); M.gone(7); M.bust.visible = false; sleeper(t); cam(v3(0, 2.1, lerp(2.6, 3.1, lt)), v3(0, 1.85, -2.2), 52, shake(t, tSi, .3, .35)); R.lens = { focus: 5, blur: 3 };
  R.fx = (t) => { TK.sticker('7 / 7', W / 2, 240, 230, '#ff3a2a', tSi, t, -.05); const [x, y] = noseAt(.4, 1.33); X.zzz(x, y - 60, t, 1, 1); };
});
// 7-8 — furious staff
S(CUT(7), CUT(8), 'MU', 'museoD', (t, lt) => {
  only(MU, e1, e2, e3); M.gone(7); M.cot.visible = false; M.bust.visible = false; const j = (c) => Math.abs(Math.sin(t * 9 + c)) * .05;
  e2.set(.02, j(0), -1.5, 0); e2.draw({ face: 'furious', armL: [140 + 20 * Math.sin(t * 13), 20], armR: [-140 + 20 * Math.sin(t * 11), -20], sticker: 'steam', t }); e1.set(-.62, j(1), -.9, 0); e1.draw({ face: 'angry', facing: 1, armL: [95, 5], armR: [-30, -90], sticker: 'vein', t }); e3.set(.66, j(2), -.85, 0); e3.draw({ face: 'strain', facing: -1, armL: [100, 10 * Math.sin(t * 12)], armR: [-40, -70], sticker: 'steam', t });
  cam(v3(lerp(-.35, .3, lt / 1.7), 1.6, lerp(2.7, 2.3, lt / 1.7)), v3(0, 1.55, -1.1), 46, .015 * Math.sin(t * 20), 230); R.lens = { focus: 3.1, blur: 6 };
});
const tDes = T(8, 'despídalo');
S(CUT(8), CUT(9), 'MU', 'museoD', (t, lt) => {
  only(MU, e1); M.gone(7); M.cot.visible = false; M.bust.visible = false; e1.set(0, 0, -1.2); e1.draw({ face: 'furious', armL: [96, 0], armR: [-150, -20 + 20 * Math.sin(t * 16)], talk: SI.talk(t, tDes, CUT(9)), lean: 6, sticker: 'steam', t });
  cam(v3(.15, 1.75, lerp(1.5, 1.05, easeOut(0, .4, lt))), v3(.05, 1.6, -1.2), 48, shake(t, tDes, .35, .4), 300); R.lens = { focus: 1.9, blur: 8 }; R.fx = (t) => { E.speedLines(t, .5); TK.sticker('¡DESPÍDALO!', W / 2, 230, 150, '#ffe23f', tDes, t, -.05); };
});
// 9-10 — the director only smiles
S(CUT(9), CUT(10), 'OF', 'ofi', (t, lt) => {
  only(OF, dirr, e1); dirr.set(.18, .3, -1.35); dirr.draw({ face: t > T(9, 'sonreía') - .15 ? 'smug' : 'content', armL: [30, 95], armR: [-30, -95], blink: bl(t, 1), t }); e1.set(-.62, 0, .35); e1.draw({ back: true, facing: 1, armL: [130 + 20 * Math.sin(t * 14), 10], armR: [-60, -40], t });
  cam(v3(lerp(.45, .2, lt / 1.8), 1.75, lerp(2.4, 1.95, lt / 1.8)), v3(.02, 1.65, -1.1), 46, 0, 230); R.lens = { focus: 3.4, blur: 7 }; R.fx = (t) => { const a = ss(T(9, 'sonreía') - .1, T(9, 'sonreía') + .1, t), [x, y] = Q.headTop(dirr, -.55); F.spark(x + 100, y, 60 * a, a, '#ffffff'); };
});
const tPe = T(10, 'perfecto'), tSY = T(10, 'siete');
S(CUT(10), CUT(11), 'OF', 'ofi', (t, lt) => {
  only(OF, dirr); const p = t > tPe - .05; dirr.set(0, .3, -1.35); dirr.draw({ face: p ? 'grin' : 'suspicious', armL: p ? [35, 110] : [130, 40], armR: p ? [-35, -110] : [-30, -80], talk: SI.talk(t, tSY, tSY + .7) + SI.talk(t, tPe, tPe + .6), blink: bl(t, 1), t });
  cam(v3(p ? .1 : -.25, p ? 1.7 : 1.9, lerp(1.5, p ? .85 : 1.3, easeOut(0, 2, lt))), v3(0, 1.8, -1.35), 47, p ? .05 : -.03, 300); R.lens = { focus: 2, blur: 8 };
  R.fx = (t) => { if (!p) TK.sticker('¿7 YA?', W / 2, 240, 170, '#ffffff', tSY, t, -.04); else { TK.sticker('PERFECTO', W / 2, 240, 165, '#ffd23f', tPe, t, .03); for (let i = 0; i < 6; i++) F.spark(150 + i * 160, 380 + 90 * Math.sin(i * 2.1), 40 + 24 * Math.sin(t * 9 + i * 2), .9, '#ffe88a'); } };
});
// 11-12 — thieves laughing
S(CUT(11), CUT(12), 'BO', 'bodega', (t, lt) => {
  only(BO, l1, l2); const h = Math.abs(Math.sin(t * 9)); l1.set(-.4, h * .05, -.6, 0); l1.draw({ face: 'happy', headTilt: -10 + 5 * Math.sin(t * 9), lean: -6, armL: [30, 95], armR: [-30, -95], sticker: 'tear', t, extra: mask() }); l2.set(.5, (1 - h) * .05, -.5, 0); l2.draw({ face: 'grin', facing: -1, lean: 8, armL: [100, 8 * Math.sin(t * 9)], armR: [-20, -90], t, extra: mask() });
  cam(v3(lerp(.35, -.25, lt / 1.5), 1.45, 2.4), v3(.03, 1.45, -.6), 46, .02 * Math.sin(t * 9)); R.lens = { focus: 3, blur: 6 }; R.fx = (t) => { for (let i = 0; i < 5; i++) { const k = (t * 1.3 + i / 5) % 1; E.bigText('JA', 160 + i * 190, 420 - k * 300, 90 + 50 * k, { alpha: Math.sin(k * 3.14), color: i % 2 ? '#ffd23f' : '#ffffff', rot: (i - 2) * .1 }); } };
});
const tFa = T(12, 'fácil');
S(CUT(12), CUT(13), 'BO', 'bodega', (t, lt) => {
  only(BO, l1, l2); const s = Math.sin(t * 7); l1.set(-.45 + .06 * s, Math.abs(s) * .1, -.6, 0); l1.draw({ face: 'grin', armL: [150, 10 * s], armR: [-150, -10 * s], lean: 8 * s, talk: SI.talk(t, CUT(12), CUT(13) - .2), t, extra: mask((g, J) => G7.frame2d(g, J.head[0] + 6, J.head[1] - 250, 230, 'mona', { lw: 7, rot: .1 * s })) }); l2.set(.55 - .06 * s, Math.abs(Math.cos(t * 7)) * .1, -.5, 0); l2.draw({ face: 'happy', facing: -1, armL: [60, 62], armR: [36, 74], lean: -8 * s, t, extra: mask(G7.artHand('perla', 200, 0)) });
  const q = easeOut(0, 2, lt); cam(v3(lerp(-.4, .3, q), 1.55, lerp(3.4, 2.9, q)), v3(.03, 1.75, -.6), 46, .03 * s); R.lens = { focus: 3.4, blur: 6 }; R.fx = (t) => { TK.sticker('¡EL MÁS FÁCIL!', W / 2, 190, 128, '#ffcf30', tFa, t, -.04); };
});
// 13 — eighth night: police storm the warehouse
const tPo = T(13, 'policía'), tTu = T(13, 'tumbó');
S(CUT(13), tPo - .05, 'CA', 'calle', (t, lt) => {
  only(CA); const x = lerp(-9, 3.4, easeOut(0, 1.8, lt)); fac.visible = false; p1.position.set(x, 0, -.4); p2.position.set(x - 5.4, 0, 1.9); for (const [p, o] of [[p1, 0], [p2, .5]]) { p.rotation.y = Math.PI / 2; p.userData.siren(t + o * .17, 1); p.position.y = .03 * Math.abs(Math.sin(t * 22)); }
  cam(v3(x + lerp(3.4, 1.2, lt / 1.5), 1.5, 8.2), v3(x - .6, 1.2, 0), 50, .03, 60); R.lens = { focus: 7.4, blur: 5 }; R.fx = (t) => { Q.timeCard('NOCHE 8', CUT(13) + .08, t, { y: 210, bg: '#1f3ad8' }); const b = Math.floor(t * 6) % 2; const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(b ? 0 : 1, b ? 'rgba(255,30,30,.3)' : 'rgba(40,80,255,.36)'); g.addColorStop(.5, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
});
S(tPo - .05, CUT(14), 'BO', 'bodega', (t, lt) => {
  only(BO, c1, c2, ...(t > tTu + .15 ? [l1, l2] : [])); const k = ss(tTu, tTu + .16, t); B.kick(k); B.lean.visible = false; B.lamp.intensity = 9; c1.set(-.36, .02, lerp(-4.2, -2.35, ss(tTu, tTu + .5, t))); c1.draw({ face: 'determined', armL: [92, 0], armR: [-30, -80], legL: t < tTu + .3 ? [80, -10] : [8, 0], t, talk: SI.talk(t, tTu + .3, CUT(14)) }); c2.set(.42, .02, lerp(-4.6, -2.6, ss(tTu + .1, tTu + .6, t))); c2.draw({ face: 'stern', facing: -1, armL: [95, 0], armR: [-20, -30], t });
  if (t > tTu + .15) { const u = ss(tTu + .15, tTu + .45, t); l1.set(-.5, .15 * Math.sin(u * 3.14), .15, 0); l1.draw({ face: 'terror', facing: 1, armL: [165, 0], armR: [-165, 0], sticker: 'exclaim', t, extra: mask() }); l2.set(.52, .15 * Math.sin(u * 3.14), .1, 0); l2.draw({ face: 'shock', facing: -1, armL: [165, 0], armR: [-165, 0], sticker: 'sweat', t, extra: mask() }); }
  cam(v3(.1, 1.6, lerp(1.6, 2.8, ss(tTu, tTu + .5, t))), v3(0, 1.5, -2.2), 48, shake(t, tTu, .9, .5)); R.lens = { focus: 4.6, blur: 4 };
  R.fx = (t) => { G6.impact(W / 2, 700, t, tTu, 3, '#ffffff'); E.flash(.6 * (1 - ss(tTu, tTu + .25, t)) * (t > tTu ? 1 : 0), '200,220,255'); if (t > tTu + .3) TK.sticker('¡POLICÍA!', W / 2, 250, 160, '#6aa8ff', tTu + .3, t, -.04); const b = Math.floor(t * 6) % 2; ctx.fillStyle = b ? 'rgba(255,30,30,.10)' : 'rgba(40,80,255,.14)'; if (t > tTu) ctx.fillRect(0, 0, W, H); };
});
// 14-15 — the seven… and forty more
const tS7 = T(14, 'siete'), t40 = T(15, 'cuarenta'), tRo = T(15, 'robadas');
S(CUT(14), CUT(15), 'BO', 'bodega', (t, lt) => {
  only(BO); const q = ss(0, 1.8, lt); cam(v3(lerp(-1.5, 1.4, q), 1.1, .9), v3(lerp(-1.4, 1.3, q), .72, -1.8), 54, 0, 260); R.lens = { focus: 2.8, blur: 4 };
  R.fx = (t) => { TK.sticker('7', W / 2, 290, 330, '#ffd23f', tS7, t, -.05); };
});
S(CUT(15), CUT(16), 'BO', 'bodega', (t, lt) => {
  const n = Math.floor(40 * ss(CUT(15) + .1, tRo + .35, t)); B.full(n); only(BO, c1, c2); c1.set(-.75, 0, -.2); c1.draw({ back: t < tRo + .5, face: 'shock', armL: [120, 20], armR: [-120, -20], sticker: 'exclaim', t }); c2.set(.78, 0, -.1); c2.draw({ back: true, facing: -1, face: 'awe', armL: [20, 95], armR: [-20, -95], t });
  const q = easeOut(0, 2.6, lt); cam(v3(lerp(.5, -.15, q), lerp(1.5, 2.0, q), lerp(1.4, 3.1, q)), v3(0, lerp(1.9, 2.0, q), -2.6), 54, shake(t, t40, .25, .3), 40); R.lens = { focus: 5, blur: 2 };
  R.fx = (t) => { TK.sticker('+' + n, W / 2, 230, 260, '#ff5a3a', t40 - .15, t, .04); };
});
// 16 — how did they find them?
S(CUT(16), CUT(17), 'BO', 'bodega', (t, lt) => {
  B.full(40); only(BO, c1, l1); c1.set(-.42, 0, -.7); c1.draw({ face: 'think', facing: 1, armL: [20, 135], armR: [-25, -80], blink: bl(t, 4), look: [.5, -.6], t }); l1.set(.5, 0, -.8); l1.draw({ face: 'dizzy', facing: -1, armL: [165, 0], armR: [-165, 0], sticker: 'sweat', t, extra: mask() });
  cam(v3(lerp(-.4, .2, lt / 1.4), 1.6, lerp(2.3, 1.9, lt / 1.4)), v3(.03, 1.65, -.8), 46, 0, 230); R.lens = { focus: 2.8, blur: 7 }; R.fx = (t) => { TK.sticker('¿CÓMO?', W / 2, 240, 190, '#7ae0ff', T(16, 'cómo'), t, -.05); };
});
// 17 — fakes
const tFl = T(17, 'falsos');
S(CUT(17), CUT(18), 'BO', 'bodega', (t, lt) => {
  B.full(40); only(BO); cam(v3(.2, 1.7, lerp(1.7, 1.2, lt / 2)), v3(0, 1.6, -1.1), 48); R.lens = { focus: 1.2, blur: 14 };
  R.fx = (t) => { ctx.fillStyle = 'rgba(20,10,30,.35)'; ctx.fillRect(0, 0, W, H); const k = backOut(CUT(17), CUT(17) + .25, t), b = 1 + .02 * Math.sin(t * 5); const s = shake(t, tFl, 26, .3); G7.frame2d(ctx, W / 2 + s, 640, 560 * k * b, 'mona', { rot: lerp(-.12, .03, ss(0, 1, lt)), shadow: 1, bigote: t > tFl - .5 }); if (t > tFl) TK.stamp('FALSO', W / 2, 660, 260, tFl, t, -.28); E.flash(.4 * (1 - ss(tFl, tFl + .2, t)) * (t > tFl ? 1 : 0)); };
});
// 18 — the hidden tracker, then the map
const tRa = T(18, 'rastreador'), tEs = T(18, 'escondido');
S(CUT(18), tEs - .05, 'BO', 'bodega', (t, lt) => {
  B.full(40); only(BO); cam(v3(.2, 1.7, lerp(1.7, 1.2, lt / 2)), v3(0, 1.6, -1.1), 48); R.lens = { focus: 1.2, blur: 14 };
  R.fx = (t) => { ctx.fillStyle = 'rgba(20,10,30,.35)'; ctx.fillRect(0, 0, W, H); const f = ss(CUT(18) + .1, tRa - .25, t), z = lerp(1, 1.35, easeOut(tRa - .3, tRa + .5, t)); G7.frame2d(ctx, W / 2, 640, 560 * z, 'mona', { sx: Math.max(.03, Math.abs(Math.cos(f * Math.PI))), rot: .03, shadow: 1, back: f > .5, bigote: true }); if (f > .97) G7.tracker(W / 2 - 20, 630, 1.25 * z * backOut(tRa - .3, tRa, t), t); };
});
S(tEs - .05, CUT(19), 'BO', 'bodega', (t, lt) => {
  only(BO); cam(v3(0, 1.7, 1.3), v3(0, 1.6, -1.1), 48); R.lens = { focus: 1.2, blur: 14 }; R.fx = (t) => { ctx.fillStyle = 'rgba(6,20,30,.55)'; ctx.fillRect(0, 0, W, H); G7.trackMap(W / 2, 640, 960 * (1 + .05 * lt), t, tEs - .05, clamp(lt / .85)); };
});
// 19-20 — not useless: the detective
S(CUT(19), CUT(20), 'MU', 'museo', (t, lt) => {
  only(MU, guardia); M.gone(7); M.cot.visible = false; M.bust.visible = false; const up = ss(CUT(19) + .5, CUT(19) + 1.4, t); guardia.set(0, 0, -1.4); guardia.draw({ face: up > .8 ? 'determined' : 'sleep', headTilt: lerp(18, 0, up), lean: lerp(6, 0, up), armL: [8, 10], armR: [lerp(-10, -60, up), lerp(-10, -115, up)], extraBody: badgeG, t });
  cam(v3(lerp(-.5, .1, lt / 1.9), lerp(1.2, 1.6, lt / 1.9), lerp(1.9, 1.3, easeOut(0, 1.9, lt))), v3(0, 1.75, -1.4), 48, lerp(.06, 0, up), 280); R.lens = { focus: 2.6, blur: 7 }; R.fx = (t) => { const a = T(19, 'inútil'); TK.sticker('INÚTIL', W / 2, 250, 170, '#ffffff', a - .05, t, -.04); const k = ss(a + .4, a + .65, t); if (k > 0) { ctx.lineCap = 'round'; for (const [w, c] of [[44, INK], [26, '#ff3a2a']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(170, 300); ctx.lineTo(lerp(170, 910, k), lerp(300, 205, k)); ctx.stroke(); } } };
});
const tDe = T(20, 'detective');
S(CUT(20), CUT(21), 'MU', 'oro', (t, lt) => {
  only(MU, guardia); M.gone(7); M.cot.visible = false; M.bust.visible = false; guardia.set(0, 0, -1.4); guardia.draw({ face: 'smug', armL: [60, 85], armR: [-150, 60], extraBody: badgeG, blink: bl(t, 2), t }); cam(v3(.1, 1.35, lerp(1.8, 1.4, easeOut(0, 1.4, lt))), v3(0, 1.75, -1.4), 48, shake(t, tDe, .4, .35), 250); R.lens = { focus: 2.4, blur: 8 };
  R.fx = (t) => { X.rays(t, .5, W / 2, 500, '255,214,90'); E.flash(.7 * (1 - ss(CUT(20), CUT(20) + .25, t)), '255,240,190'); G7.badge(W / 2 + 260, 1420, 1.1, t, tDe - .1); TK.sticker('EL DETECTIVE', W / 2, 220, 140, '#ffd23f', tDe, t, -.03); };
});
// 21-22 — one question left
S(CUT(21), CUT(22), 'MU', 'museoD', (t, lt) => {
  only(MU, dirr, c1); M.gone(7); M.cot.visible = false; M.bust.visible = false; dirr.set(-.45, 0, -2.2); dirr.draw({ back: true, facing: 1, armL: [20, 40], armR: [-120, -60], t }); c1.set(.5, 0, -2.1); c1.draw({ back: true, facing: -1, armL: [12, 10], armR: [-12, -10], t });
  cam(v3(lerp(-.5, .4, lt / 1.5), 1.9, lerp(1.6, 1.1, lt / 1.5)), v3(0, 2.0, -2.6), 52); R.lens = { focus: 4, blur: 3 }; R.fx = (t) => { for (const x of [-1.42, 0, 1.42]) { const [a, b] = TK.toScreen(x, 2.5, -2.9); TK.sticker('?', a, b, 210, '#ffd23f', CUT(21) + .2 + Math.abs(x) * .15, t, .1 * Math.sin(t * 4 + x)); } };
});
const tVe = T(22, 'verdaderas');
S(CUT(22), CUT(23), 'MU', 'museoD', (t, lt) => {
  only(MU, dirr, e1, c1); M.gone(7); M.cot.visible = false; M.bust.visible = false; c1.set(0, 0, -1.5); c1.draw({ face: 'worried', armL: [70, 70], armR: [-70, -70], talk: SI.talk(t, CUT(22), CUT(23) - .3), blink: bl(t, 4), t }); dirr.set(-.68, 0, -1.9); dirr.draw({ face: 'awe', facing: 1, armL: [20, 130], armR: [-20, -20], t }); e1.set(.68, 0, -1.9); e1.draw({ face: 'scared', facing: -1, armL: [25, 140], armR: [-25, -140], t });
  cam(v3(.15, 1.7, lerp(1.8, 1.4, easeOut(0, 1.7, lt))), v3(0, 1.65, -1.6), 48, shake(t, tVe, .2, .3), 200); R.lens = { focus: 2.8, blur: 6 }; R.fx = (t) => { TK.sticker('¿Y LAS', W / 2, 180, 120, '#ffffff', CUT(22) + .1, t, -.03); TK.sticker('VERDADERAS?', W / 2, 305, 128, '#ffd23f', tVe, t, .02); };
});
// 23 — a yawn
const yawnT = CUT(23);
S(yawnT, CUT(24), 'MU', 'oro', (t, lt) => {
  only(MU, guardia); M.gone(7); M.blk.visible = false; const k = Math.sin(clamp(lt / 1.2) * 3.14); guardia.set(-.1, 0, -.35); guardia.draw({ face: 'yawn', headTilt: -8 * k, lean: -5 * k, armL: [lerp(20, 160, k), 20], armR: [lerp(-20, -120, k), -100], extraBody: badgeG, t }); cam(v3(.15, 1.7, lerp(2.6, 2.2, lt)), v3(-.05, 1.6, -.4), 48, .03 * k, 260); R.lens = { focus: 2.1, blur: 7 };
});
// 24-25 — he lifts the mattress: the seven originals
const tCo = T(24, 'colchón');
const liftPose = (t, k, o = {}) => { guardia.set(-.56, 0, -.45); guardia.draw({ face: k > .5 ? 'smug' : 'determined', facing: 1, look: [.6, .2], armL: [lerp(50, 118, k), 10], armR: [-25, -80], lean: lerp(12, -3, k), extraBody: badgeG, blink: bl(t, 2), t, ...o }); };
S(CUT(24), CUT(25), 'MU', 'oro', (t, lt) => {
  only(MU, guardia); M.gone(7); M.pil.visible = M.blk.visible = false; M.bust.visible = false; const k = backOut(tCo - .3, tCo + .2, t); M.lift(clamp(k, 0, 1.08)); liftPose(t, clamp(k)); const q = easeOut(CUT(24), CUT(25), t); cam(v3(lerp(-.3, .05, q), lerp(1.9, 2.3, q), lerp(3.1, 2.7, q)), v3(-.1, 1.2, -.9), 52, 0, 60); R.lens = { focus: 3.2, blur: 4 };
  R.fx = (t) => { if (t > tCo - .15) { const [x, y] = TK.toScreen(.1, .7, -1.1); const a = ss(tCo - .15, tCo + .15, t); ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(x, y, 0, x, y, 620); g.addColorStop(0, `rgba(255,214,110,${.42 * a})`); g.addColorStop(1, 'rgba(255,180,60,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); for (let i = 0; i < 9; i++) { E.srand(i + 4); F.spark(x + E.rr(-420, 420), y + E.rr(-360, 160), (26 + 26 * Math.sin(t * 8 + i * 2)) * a, a, '#fff0a0'); } } };
});
S(CUT(25), CUT(26), 'MU', 'oro', (t, lt) => {
  only(MU, guardia, dirr, c1); M.gone(7); M.pil.visible = M.blk.visible = false; M.cot.visible = false; M.bust.visible = false; dirr.set(-.4, 0, -1.4); dirr.draw({ face: 'shock', facing: 1, armL: [150, 20], armR: [-150, -20], sticker: 'exclaim', t }); c1.set(.45, 0, -1.4); c1.draw({ face: 'stars', facing: -1, armL: [120, 60], armR: [-120, -60], t }); guardia.group.visible = false;
  cam(v3(0, 1.75, lerp(1.1, .85, lt)), v3(0, 1.7, -1.4), 48, shake(t, CUT(25), .3, .3)); R.lens = { focus: 2.4, blur: 7 }; R.fx = (t) => { ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createLinearGradient(0, H, 0, 500); g.addColorStop(0, 'rgba(255,200,80,.25)'); g.addColorStop(1, 'rgba(255,200,80,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); };
});
// 26 — the last line, then he goes back to sleep on his treasure
const tNu = T(26, 'nunca'), tLe = T(26, 'levanté');
S(CUT(26), tNu - .05, 'MU', 'oro', (t, lt) => {
  only(MU, guardia); M.gone(7); M.pil.visible = M.blk.visible = false; M.bust.visible = false; M.lift(1); liftPose(t, 1, { armL: [118, 10], talk: SI.talk(t, CUT(26) + .1, tNu), face: 'smug', look: [0, 0] }); guardia.set(-.72, 0, -.55); const q = easeOut(0, 1.4, lt); cam(v3(lerp(.3, -.1, q), 1.8, lerp(2.7, 2.3, q)), v3(-.18, 1.35, -.8), 50, 0, 100); R.lens = { focus: 2.5, blur: 4 };
});
S(tNu - .05, tLe + .55, 'MU', 'oro', (t, lt) => {
  only(MU, guardia); M.gone(7); M.cot.visible = false; M.bust.visible = false; const wink = t > tLe + .1; guardia.set(0, 0, -1.2); guardia.draw({ face: wink ? 'cheeky' : 'smug', armL: [35, 130], armR: [-30, -80], talk: SI.talk(t, tNu, tLe + .45), extraBody: badgeG, t }); cam(v3(.1, 1.7, lerp(1.3, .85, easeOut(0, 1.6, lt))), v3(0, 1.72, -1.2), 47, -.03, 300); R.lens = { focus: 1.7, blur: 9 };
  R.fx = (t) => { if (wink) { const [x, y] = Q.headTop(guardia, -.5); F.spark(x + 110, y - 20, 90 * ss(tLe + .1, tLe + .22, t), 1, '#ffffff'); } };
});
S(tLe + .55, END, 'MU', 'museo', (t, lt) => {
  only(MU, guardia); M.gone(0); sleeper(t, { face: 'blissful' }); const q = easeOut(0, 1.2, lt); cam(v3(.2, 1.95, lerp(2.1, 2.7, q)), v3(.1, 1.5, -1.6), 52); R.lens = { focus: 4, blur: 4 }; R.fx = (t) => { const [x, y] = noseAt(.4, 1.33); G7.snore(x, y, t, 1.1); X.zzz(x, y - 70, t, 1, 1.2); TK.blackout(ss(END - .2, END, t)); };
});
R.run({ MU, OF, BO, CA }, END, WD);
