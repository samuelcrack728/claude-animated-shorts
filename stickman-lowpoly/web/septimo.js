// NUNCA SALUDES AL VECINO DEL SÉPTIMO — guion del usuario (2026-12-26), cartoon 3D, cuerpo v2, cámara y grado RicksClips medidos
// (keep), narrador Jorge, 60 fps. Escenarios: torre de apartamentos, ascensor con espejo de verdad (abertura + cabina gemela), pasillos, cocina.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as G5 from './giro5.js';
import * as G6 from './giro6.js';
import * as G7 from './giro7.js';
import * as SI from './sikit.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
const { T, CUT, END, WD } = await K.timing('septimo');

// ---------- sets ----------
const A = G7.elevator(), AS = A.G, TW = G7.tombTower(), TO = TW.G;
const P7 = G7.corridor({ wall: '#7a3a8a', wain: '#3a2a5a', runner: '#1f8a8a', floor: '#5a4a6a', door: '#e8b030', doors: [[0, '7B', '#e8b030']], inside: '#ffd48a' }), PS = P7.G;
const RO = TK.room({ wall: '#e8784a', wall2: '#f08a58', floor: '#c89a6a', door: '#2f8a8a', lampI: 8 }), CO = RO.G; RO.bed.visible = RO.desk.visible = false;
{ const co = L.rbox(4.2, .95, .8, .05, '#2f9a9a', 'wood'); co.position.set(-.6, .48, -2.45); CO.add(co); const tp = L.rbox(4.3, .09, .9, .03, '#fff0d8', 'stone'); tp.position.set(-.6, 1.0, -2.45); CO.add(tp); for (let i = 0; i < 4; i++) { const c = L.rbox(.86, .7, .06, .04, '#3ab4b0', 'wood'); c.position.set(-2.2 + i * 1.04, .48, -2.03); CO.add(c); }
  const fr = L.rbox(1.1, 2.5, .9, .12, '#f4f0e8', 'metal', { rough: .3 }); fr.position.set(2.15, 1.25, -2.4); CO.add(fr); const ln = L.pbox(1.0, .04, .05, '#8a9aa8', 'metal'); ln.position.set(2.15, 1.65, -1.93); CO.add(ln); const pt = L.pmesh(new THREE.CylinderGeometry(.24, .22, .3, 20), L.paint('#e8263a', 'metal')); pt.position.set(-1.5, 1.2, -2.4); CO.add(pt); const pl = new THREE.PointLight('#ffd8a0', 6, 7, 1.4); pl.position.set(0, 3, .6); CO.add(pl); }
// daytime front of the same building, with the moving truck
const EX = new THREE.Group(); { const g = L.pbox(80, .2, 40, '#8a92a8', 'gravel', { scale: .2 }); g.position.y = -.1; EX.add(g); const sw = L.pbox(80, .24, 5, '#e0c8a8', 'stone', { scale: .25 }); sw.position.set(0, 0, -5); EX.add(sw); const b = L.pbox(16, 22, 2, '#e86a5a', 'plaster', { scale: .3 }); b.position.set(0, 11, -8.5); EX.add(b);
  for (let f = 0; f < 6; f++) for (let c = 0; c < 6; c++) { if (f === 0 && (c === 2 || c === 3)) continue; const w = TK.board(100, 120, 1.3, (g) => { g.fillStyle = '#8ad0f4'; g.fillRect(0, 0, 100, 120); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(10, 120); g.lineTo(40, 120); g.lineTo(90, 0); g.lineTo(60, 0); g.fill(); g.lineWidth = 12; g.strokeStyle = '#fff4e0'; g.strokeRect(0, 0, 100, 120); g.fillStyle = '#fff4e0'; g.fillRect(46, 0, 8, 120); }); w.position.set(-6.2 + c * 2.48, 2.2 + f * 2.7, -7.46); EX.add(w); }
  const d = L.rbox(2.2, 3.0, .1, .06, '#1f6a7a', 'wood'); d.position.set(0, 1.6, -7.45); EX.add(d); const aw = L.pbox(3, .2, 1.5, '#ffcf50', 'grain'); aw.position.set(0, 3.3, -6.9); EX.add(aw); for (const x of [-3.4, 3.4]) { const q = TK.bush(.7, 3 + x); q.position.set(x, .3, -6.4); EX.add(q); } for (const x of [-15, 14]) { const n = L.pbox(11, 17, 2, x < 0 ? '#f0b040' : '#4aa0c8', 'plaster', { scale: .3 }); n.position.set(x, 8.5, -9.2); EX.add(n); } }
const TR = G5.truck('#2f8fe8', { box: '#fff4e0', stripe: '#ff9a2a' }); TR.scale.setScalar(.62); TR.rotation.y = Math.PI / 2; EX.add(TR);
const box = (s, c = '#d8a060') => { const g = new THREE.Group(); g.add(L.rbox(s, s * .8, s, .03, c, 'wood')); const t = L.pbox(s * .16, s * .82, s * 1.01, '#f4e0b0', 'grain'); g.add(t); return g; };
const bx = [[-1.5, .85, -4.6, .8], [1.4, .85, -4.4, .75], [1.25, .3, -3.6, .5]].map(([x, y, z, s]) => { const b = box(s); b.position.set(x, s * .4 + .12, z); b.rotation.y = x * .3; EX.add(b); return b; });
const ENV = {
  asc: { skyTop: '#111', skyBot: '#222', fog: null, hemiSky: '#fff0d8', hemiGround: '#5a4050', hemiI: 1.0, sunI: 1.1, sunColor: '#fff0d8', sunDir: [.2, .8, 1], exposure: 1.14, tint: '#fff6ea', sky: false },
  frio: { skyTop: '#111', skyBot: '#222', fog: null, hemiSky: '#a8c8ff', hemiGround: '#4a3a6a', hemiI: 1.0, sunI: .9, sunColor: '#c8dcff', sunDir: [.2, .8, 1], exposure: 1.14, tint: '#e4eeff', sky: false },
  noche: { skyTop: '#101848', skyBot: '#5a3a8a', fog: ['#3a3070', 24, 90], hemiSky: '#a0acff', hemiGround: '#3a2a5a', hemiI: 1.2, sunI: 1.0, sunColor: '#b8c8ff', sunDir: [.4, .8, .9], exposure: 1.2, tint: '#e6e8ff', stars: true },
  piso: { skyTop: '#111', skyBot: '#222', fog: null, hemiSky: '#ffe0d0', hemiGround: '#4a2a5a', hemiI: 1.0, sunI: 1.2, sunColor: '#ffe0c0', sunDir: [.4, .9, .9], exposure: 1.18, tint: '#fff2ea', sky: false },
  casa: { skyTop: '#111', skyBot: '#222', fog: null, hemiSky: '#fff0d8', hemiGround: '#6a4030', hemiI: 1.05, sunI: 1.5, sunColor: '#ffe6b8', sunDir: [.5, .9, .8], exposure: 1.08, tint: '#fff6e8', sky: false, day: true },
  dia: { skyTop: '#2f86e8', skyBot: '#ffe8c0', fog: ['#f0dcc0', 40, 170], hemiSky: '#dcecff', hemiGround: '#8a6a4a', hemiI: 1.05, sunI: 2.4, sunColor: '#ffeec8', sunDir: [-.5, .8, .8], exposure: 1.0, tint: '#fff8ec', day: true },
};

// ---------- cast ----------
const LK = castLooks('septimo', [{ g: 'm', age: 'kid', hat: 1, hatKind: 'backcap', outfit: 'hoodie', style: 'spiky' }, { g: 'f', hat: 0, outfit: 'dress', style: 'wavy-long' }, { g: 'm', hat: 0, outfit: 'suit', style: 'parted' }, { g: 'f', age: 'kid', hat: 0, outfit: 'dress', style: 'pigtails' }, { g: 'm', hat: 0, outfit: 'polo', style: 'curly' }, { g: 'f', hat: 1, hatKind: 'band', outfit: 'overalls', style: 'ponytail' }, { g: 'm', age: 'old', hat: 1, hatKind: 'flatcap', outfit: 'sweater' }]);
const yo = new Toon({ shirt: '#ff8a2a', pants: '#2a3a7a', ...LK[0], hatColor: '#e8263a', outfitColor: '#ff8a2a', build: 'kid', h: 1.24, seed: 71 });
const mama = new Toon({ shirt: '#d83a8a', pants: '#3a2a5a', ...LK[1], hair: { color: '#4a2418', style: 'wavy-long' }, outfitColor: '#d83a8a', h: 1.7, seed: 72 });
const vecino = new Toon({ shirt: '#3a5a4a', pants: '#2a3a34', ...LK[2], hair: { color: '#8a8a92', style: 'parted' }, outfitColor: '#2f7a5a', glasses: true, cw: 900, h: 1.84, seed: 73 });
const reflejo = new Toon({ shirt: '#3a5a4a', pants: '#2a3a34', ...LK[2], hair: { color: '#8a8a92', style: 'parted' }, outfitColor: '#2f7a5a', glasses: true, cw: 900, h: 1.84, seed: 73 });
const nina = new Toon({ shirt: '#ffd23f', pants: '#ffd23f', ...LK[3], hair: { color: '#c8442a', style: 'pigtails' }, outfitColor: '#ffd23f', build: 'kid', h: 1.14, seed: 74 });
const p1 = new Toon({ shirt: '#3ad1c0', pants: '#3a4a6a', ...LK[4], h: 1.8, seed: 75 }), p2 = new Toon({ shirt: '#8a4ae8', pants: '#8a4ae8', ...LK[5], h: 1.68, seed: 76 }), abu = new Toon({ shirt: '#b8a06a', pants: '#4a4a54', ...LK[6], h: 1.62, seed: 77 });
const cast = [yo, mama, vecino, reflejo, nina, p1, p2, abu], bl = E.blinkAt, fl = G7.flowerHand;
const mz = (z) => 2 * G7.MIR - z; // reflected depth
const R = SI.rig({ cast, ENV, reset: () => { A.front.visible = false; A.open(0); A.setInd('4'); A.lamp.intensity = 6; A.lm.intensity = 4; P7.doors[0].userData.open(0); } });
const { S, only, cam } = R;
const ghost = (c, k, t) => G7.ghostly(c, k, t);
const sway = (t, s = 0) => .03 * Math.sin(t * 9 + s);
// the man seen from behind in the real mirror
const mirrorMan = (x, z, face, o) => { reflejo.set(x, 0, mz(z)); reflejo.draw({ face, ...o }); };

// 0-1 — the rule of the building
const tRe = T(0, 'regla'), tSep = T(1, 'séptimo');
S(0, CUT(1), 'TO', 'noche', (t) => {
  only(TO); TW.draw(0); const q = easeOut(0, 1.8, t); cam(v3(lerp(-5, .2, q), lerp(2.4, 7.6, q), lerp(19, 6.4, q)), v3(lerp(0, .95, q), lerp(8.4, 9.9, q), 0), 52, lerp(-.06, 0, q), 0); R.lens = { focus: lerp(19, 6.5, q), blur: 2 };
  R.fx = (t) => { TK.title(t + .3, ['NUNCA SALUDES', 'AL VECINO DEL'], 99, ['#ffffff', '#ffffff'], 160, 104); TK.sticker('SÉPTIMO', W / 2, 436, 185, '#ff4a4a', .1, t, -.05); };
});
S(CUT(1), CUT(2), 'AS', 'frio', (t, lt) => {
  only(AS); A.lm.intensity = 3; cam(v3(.1, 1.55, 1.0), v3(.9, 1.45, -.1), 52); R.lens = { focus: .6, blur: 14 }; const z = lerp(1.0, 1.2, easeOut(0, 2.2, lt));
  R.fx = (t) => { ctx.fillStyle = 'rgba(20,10,40,.35)'; ctx.fillRect(0, 0, W, H); G7.buttons2d(W / 2, 640, 1.25 * z, t > tSep - .15 ? 7 : 0, t); if (t > tSep - .15) G6.impact(W / 2 - 119 * z, 640 - 356 * z, t, tSep - .15, 1.6, '#ff5a4a'); };
});
// 2-3 — in the elevator: be quiet, do not move
const tEn = T(2, 'entra'), tCa = T(2, 'callas');
S(CUT(2), tCa - .3, 'AS', 'asc', (t, lt) => {
  only(AS, vecino); A.front.visible = true; A.open(ss(.1, .7, lt)); A.setInd('7', '#ff4a3a'); vecino.set(.05, 0, lerp(.2, .7, ss(.3, 1.4, lt))); vecino.draw({ face: 'neutral', facing: 1, armL: [50, 80], armR: [-10, -10], legL: E.walkPose(t, .8).legL, legR: E.walkPose(t, .8).legR, extra: fl(1, 1), t }); cam(v3(lerp(-.5, .1, lt / 1.6), 1.6, lerp(4.9, 4.2, lt / 1.6)), v3(.03, 1.6, .8), 46, 0, 140); R.lens = { focus: 3.6, blur: 5 };
});
S(tCa - .3, CUT(3), 'AS', 'asc', (t, lt) => {
  only(AS, yo, mama); mama.set(.3, 0, -.4); mama.draw({ face: 'scared', facing: -1, armL: [30, 135], armR: [-20, -20], sticker: 'sweat', blink: bl(t, 2), t }); yo.set(-.36, 0, -.1); yo.draw({ face: 'frozen', facing: 1, look: [.4, -.7], armL: [10, 5], armR: [-10, -5], t }); cam(v3(lerp(-.2, .1, lt), 1.45, lerp(2.8, 2.5, lt)), v3(.02, 1.35, -.3), 50, 0, 220); R.lens = { focus: 2.6, blur: 6 };
  R.fx = (t) => { TK.sticker('¡SHHH!', W / 2, 220, 200, '#ffffff', tCa, t, -.05); };
});
const tMu = T(3, 'mueves');
S(CUT(3), tMu - .15, 'AS', 'frio', (t, lt) => {
  only(AS, vecino); vecino.set(0, 0, -.4); vecino.draw({ face: 'suspicious', facing: -1, look: [lerp(-.6, .8, ss(.4, .9, lt)), .5], armL: [50, 80], extra: fl(1, 1), t }); cam(v3(-.15, 1.4, lerp(2.1, 1.7, lt / 1.4)), v3(0, 1.75, -.4), 48, .05, 290); R.lens = { focus: 1.9, blur: 8 };
});
S(tMu - .15, CUT(4), 'AS', 'frio', (t, lt) => {
  only(AS, yo); yo.set(sway(t * 3) * .3, 0, -.4); yo.draw({ face: 'frozen', facing: 1, look: [.5, -.8], armL: [6, 0], armR: [-6, 0], sticker: 'sweat', t }); cam(v3(.1, 1.5, lerp(2.0, 1.7, lt)), v3(0, 1.0, -.4), 46, 0, 260); R.lens = { focus: 1.8, blur: 8 }; R.fx = (t) => { TK.sticker('NI TE MUEVAS', W / 2, 210, 130, '#8ad8ff', tMu, t, .03); };
});
// 4 — mum trembled every time
const tTe = T(4, 'temblaba');
S(CUT(4), CUT(5), 'PS', 'piso', (t, lt) => {
  only(PS, mama, yo, vecino); const tr = t > tTe - .2 ? .018 * Math.sin(t * 70) : 0; mama.set(-.28 + tr, .02, -1.0); mama.draw({ face: 'terror', facing: 1, armL: [40, 120], armR: [-40, -120], sticker: 'sweat', t }); yo.set(.4, .02, -.8); yo.draw({ face: 'worried', facing: -1, look: [.6, -.7], armL: [70, 20], armR: [-10, -10], blink: bl(t, 1), t }); vecino.group.visible = false;
  cam(v3(lerp(.4, -.1, lt / 2.4), 1.55, lerp(2.9, 2.5, lt / 2.4)), v3(.04, 1.3, -.9), 48, 0, 250); R.lens = { focus: 3, blur: 6 }; R.fx = (t) => { if (t > tTe) for (const s of [-1, 1]) { ctx.lineWidth = 10; ctx.strokeStyle = '#ffffff'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(W * .36, 540, 300 + i * 50 + 8 * Math.sin(t * 40), s > 0 ? -.35 : Math.PI - .35, s > 0 ? .35 : Math.PI + .35); ctx.stroke(); } } };
});
// 5-7 — but I felt sorry for him: always alone, always with flowers
S(CUT(5), CUT(6), 'PS', 'piso', (t, lt) => {
  only(PS, yo); yo.set(0, .02, -1.0); yo.draw({ face: 'sad', facing: 1, headTilt: 7, look: [.6, 0], armL: [30, 110], armR: [-10, -15], blink: bl(t, 1), t }); cam(v3(lerp(-.3, .1, lt / 1.6), 1.35, lerp(1.6, 1.2, lt / 1.6)), v3(0, 1.0, -1), 48, 0, 290); R.lens = { focus: 2.4, blur: 7 };
});
S(CUT(6), CUT(7), 'PS', 'piso', (t, lt) => {
  only(PS, vecino); vecino.set(.0, .02, -2.2); vecino.draw({ face: 'sad', facing: -1, headTilt: 6, armL: [12, 10], armR: [-12, -10], t }); cam(v3(lerp(-.5, .3, lt / 1.1), 2.0, lerp(1.9, 1.4, lt / 1.1)), v3(0, 1.75, -2.4), 50, 0, 190); R.lens = { focus: 5, blur: 3 }; R.fx = (t) => { TK.sticker('SOLO', W / 2, 200, 170, '#8ab8ff', CUT(6) + .1, t, -.04); };
});
const tFl = T(7, 'flores');
S(CUT(7), CUT(8), 'AS', 'asc', (t, lt) => {
  only(AS, vecino); vecino.set(-.1, 0, -.4); vecino.draw({ face: 'content', facing: 1, look: [.5, .4], armL: [70, 75], armR: [-12, -10], extra: fl(1, 1.35), blink: bl(t, 3), t }); cam(v3(lerp(.35, .15, lt / 2), 1.5, lerp(2.4, 1.9, easeOut(0, 1.8, lt))), v3(.1, 1.55, -.4), 48, 0, 240); R.lens = { focus: 2, blur: 7 }; R.fx = (t) => { const a = ss(tFl, tFl + .2, t); for (let i = 0; i < 6; i++) F.spark(620 + 260 * Math.cos(i * 1.05 + t), 820 + 260 * Math.sin(i * 1.05 + t), 36 * a, a, i % 2 ? '#ffd23f' : '#ff9ac8'); };
});
// 8-9 — the day I broke the rule
const tRo = T(8, 'rompí');
S(CUT(8), CUT(9), 'AS', 'asc', (t, lt) => {
  only(AS, yo); yo.set(0, 0, -.35); yo.draw({ face: t > tRo ? 'determined' : 'think', facing: 1, look: [.6, -.7], armL: [30, 110], armR: [-20, -90], blink: bl(t, 1), t }); cam(v3(lerp(-.3, .05, lt / 1.8), 1.3, lerp(2.1, 1.8, lt / 1.8)), v3(0, 1.0, -.35), 47, 0, 270); R.lens = { focus: 1.8, blur: 7 };
  R.fx = (t) => { TK.sticker('LA REGLA', W / 2, 220, 160, '#ffffff', CUT(8) + .1, t, -.03); const k = ss(tRo, tRo + .25, t); if (k > 0) { ctx.lineCap = 'round'; for (const [w, c] of [[44, INK], [26, '#ff3a2a']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(170, 270); ctx.lineTo(lerp(170, 910, k), lerp(270, 175, k)); ctx.stroke(); } } };
});
const tHo = T(9, 'hola');
S(CUT(9), CUT(10), 'AS', 'asc', (t, lt) => {
  only(AS, yo, vecino); vecino.set(.36, 0, -.5); vecino.draw({ face: t > tHo + .6 ? 'shock' : 'content', facing: -1, look: t > tHo + .6 ? [.8, .6] : [-.4, 0], armL: [12, 10], armR: [-50, -80], extra: fl(0, 1), t }); yo.set(-.4, 0, -.15); yo.draw({ face: 'grin', facing: 1, look: [.5, -.8], armL: [150 + 18 * Math.sin(t * 12), 10], armR: [-10, -20], talk: SI.talk(t, tHo, tHo + .9), t }); cam(v3(lerp(-.2, .1, lt / 1.6), 1.5, lerp(3.0, 2.7, lt / 1.6)), v3(0, 1.45, -.4), 47, 0, 150); R.lens = { focus: 2.8, blur: 5 };
  R.fx = (t) => { X.speech('¡HOLA, SEÑOR!', 400, 240, 88, tHo, t, { tail: -1 }); };
});
// 10-13 — he goes pale, drops the flowers and looks everywhere, as if he could not see me
const tPa = T(10, 'pálido');
S(CUT(10), CUT(11), 'AS', 'frio', (t, lt) => {
  only(AS, vecino); const k = ss(tPa - .5, tPa + .1, t); vecino.set(sway(t * 4) * .4 * k, 0, -.4); vecino.draw({ face: k > .2 ? 'terror' : 'shock', facing: -1, armL: [12, 10], armR: [-50, -80], extra: fl(0, 1), sticker: 'sweat', t }); vecino.sprite.material.color.lerp(new THREE.Color('#a8d0ff'), .55 * k); A.lamp.intensity = 6 - 3 * Math.max(0, Math.sin(t * 23)); cam(v3(.1, 1.7, lerp(1.9, 1.5, easeOut(0, 1.6, lt))), v3(0, 1.75, -.4), 48, .04 * k, 290); R.lens = { focus: 1.6, blur: 8 };
});
const tSol = T(11, 'soltó');
S(CUT(11), CUT(12), 'AS', 'frio', (t, lt) => {
  only(AS, vecino); vecino.set(0, 0, -.55); vecino.draw({ face: 'terror', facing: -1, armL: [40, 60], armR: [-60, -60], t }); const k = clamp((t - tSol) / .45); cam(v3(.1, lerp(1.3, .75, ss(0, .5, lt)), lerp(1.7, 1.4, lt)), v3(0, lerp(1.1, .45, ss(0, .5, lt)), -.4), 50, 0, 200); R.lens = { focus: 2, blur: 5 };
  R.fx = (t) => { const y = lerp(300, 880, k * k), b = t > tSol + .45; G7.flowers2d(ctx, W / 2 - 90 + 30 * k, y + (b ? 40 : 0), 2.1, lerp(.2, 1.9, k)); G7.petals(W / 2, 900, t, tSol + .45, 34); };
});
S(CUT(12), CUT(13), 'AS', 'frio', (t, lt) => {
  only(AS, vecino, yo); const f = Math.sin(t * 7) > 0 ? 1 : -1; vecino.set(.05, 0, -.75); vecino.draw({ face: 'scared', facing: f, look: [.9, 0], armL: [90, 20], armR: [-90, -20], sticker: 'sweat', t }); yo.set(-.32, 0, .35); yo.draw({ face: 'worried', back: true, facing: 1, armL: [120, 30], armR: [-10, -10], t }); cam(v3(lerp(.3, -.1, lt / 1.5), 1.6, 2.9), v3(0, 1.4, -.6), 48, .015 * f, 190); R.lens = { focus: 3.1, blur: 4 };
});
S(CUT(13), CUT(14), 'AS', 'frio', (t, lt) => {
  only(AS, yo, vecino); yo.set(-.02, 0, .05); yo.draw({ face: t > CUT(13) + .8 ? 'scared' : 'think', facing: 1, look: [0, -.4], armL: [100 + 26 * Math.sin(t * 11), 30], armR: [-10, -20], t }); vecino.set(.42, 0, -.8); vecino.draw({ face: 'worried', facing: 1, look: [.9, -.5], armL: [70, 50], armR: [-20, -20], t }); cam(v3(-.1, 1.5, lerp(2.7, 2.4, lt / 1.5)), v3(.08, 1.25, -.2), 48, 0, 210); R.lens = { focus: 2, blur: 5 };
  R.fx = (t) => { TK.sticker('¿NO ME VE?', W / 2, 220, 150, '#ffd23f', CUT(13) + .55, t, -.04); };
});
// 14-16 — the mirror
const tEsp = T(14, 'espejo'), tEl = T(15, 'él'), tN = T(16, 'no');
S(CUT(14), CUT(15), 'AS', 'frio', (t, lt) => {
  only(AS, yo, reflejo); const q = ss(0, 2.2, lt); yo.set(-.3, 0, .15); yo.draw({ face: 'worried', back: lt > .5, facing: 1, look: [.8, 0], armL: [10, 10], armR: [-10, -10], t }); reflejo.group.visible = false; cam(v3(lerp(-.7, 0, q), lerp(1.3, 1.6, q), lerp(2.9, 2.2, q)), v3(lerp(-.2, 0, q), lerp(1.2, 1.5, q), -1), 50, 0, 100); R.lens = { focus: 3, blur: 4 };
  R.fx = (t) => { const [x, y] = TK.toScreen(0, 1.5, -1.15); const k = (t - tEsp) / .8; if (k > 0 && k < 1) { ctx.save(); ctx.globalAlpha = .8 * (1 - k); ctx.fillStyle = '#e8f8ff'; ctx.translate(lerp(-300, W + 300, k), 0); ctx.transform(1, 0, -.4, 1, 0, 0); ctx.fillRect(300, 100, 130, 1500); ctx.restore(); } };
});
S(CUT(15), CUT(16), 'AS', 'frio', (t, lt) => {
  only(AS, vecino, reflejo); vecino.set(.42, 0, -.2); vecino.draw({ back: true, facing: 1, armL: [12, 10], armR: [-12, -10], t }); mirrorMan(.12, -.35, 'scared', { facing: 1, look: [0, 0], armL: [12, 10], armR: [-12, -10], blink: bl(t, 3), t }); cam(v3(lerp(-.55, -.3, lt / 1.3), 1.6, lerp(2.3, 1.9, lt / 1.3)), v3(.08, 1.6, -1.2), 48, 0, 160); R.lens = { focus: 3.4, blur: 3 };
  R.fx = (t) => { const [x, y] = Q.headTop(reflejo, .25); TK.sticker('ÉL ✔', x, Math.max(200, y), 150, '#8affa0', tEl, t, -.04); };
});
S(CUT(16), CUT(17), 'AS', 'frio', (t, lt) => {
  only(AS, yo, reflejo); const p = t > tN - .1; yo.set(-.32, 0, -.1); yo.draw({ back: true, facing: 1, armL: p ? [30, 130] : [70 + 30 * Math.sin(t * 9), 60], armR: p ? [-30, -130] : [-10, -10], t }); mirrorMan(.42, -.3, 'scared', { facing: -1, armL: [12, 10], armR: [-12, -10], t }); cam(v3(lerp(.25, .0, lt / 1.7), 1.45, lerp(2.4, 2.0, ss(tN - .1, tN + .4, t))), v3(0, 1.35, -1.2), 50, shake(t, tN, .35, .4), 160); R.lens = { focus: 3.4, blur: 3 }; A.lamp.intensity = p && Math.sin(t * 37) > .3 ? 1.5 : 6;
  R.fx = (t) => { if (p) { const [x, y] = TK.toScreen(-.3, 1.0, -2.2); ctx.save(); ctx.setLineDash([28, 22]); ctx.lineDashOffset = -t * 70; ctx.lineWidth = 11; ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y - 80, 120, 0, 7); ctx.stroke(); ctx.restore(); } TK.sticker('YO… NO', W / 2, 220, 200, '#ff4a4a', tN, t, -.05); if (t > tN) E.glitch(t, .35 * (1 - ss(tN, tN + .4, t))); };
});
// 17-18 — I ran to mum
S(CUT(17), CUT(18), 'PS', 'piso', (t, lt) => {
  only(PS, yo); const x = lerp(-.8, .5, lt / 1.2); yo.set(x, .02, -.9); yo.draw({ face: 'scream', facing: 1, ...E.runPose(t, 1.7), sticker: 'sweat', t }); cam(v3(x - .2, 1.2, 2.2), v3(x + .05, 1.0, -1), 48, .05, 180); R.lens = { focus: 3.1, blur: 7 }; R.fx = (t) => { E.speedLines(t, .5); };
});
S(CUT(18), CUT(19), 'CO', 'casa', (t, lt) => {
  only(CO, mama, yo); mama.set(.42, 0, -1.0); mama.draw({ face: 'sad', facing: -1, look: [.2, .5], armL: [20, 40], armR: [-30, -100], blink: bl(t, 2), t }); yo.set(-.32, 0, -.7); yo.draw({ face: 'crying', facing: 1, look: [.5, -.7], armL: [60, 90], armR: [-60, -90], talk: SI.talk(t, CUT(18) + .1, CUT(19) - .4), t }); cam(v3(lerp(-.2, 0, lt / 1.6), 1.45, lerp(3.0, 2.6, lt / 1.6)), v3(.05, 1.3, -.8), 48, 0, 210); R.lens = { focus: 3, blur: 6 };
  R.fx = (t) => { X.speech('¿POR QUÉ NUNCA\nME DIJISTE?', 420, 240, 76, CUT(18) + .1, t, { tail: -1 }); };
});
// 19-22 — the hug, and the truth
const hugP = (t, k, o = {}) => { mama.set(.2, 0, -1.0); mama.draw({ face: 'blissful', facing: -1, lean: 12, headTilt: 9, armL: [58, 34], armR: [-20, -30], sticker: 'tear', t, ...o }); yo.set(-.24, 0, -.86); yo.draw({ face: 'sad', facing: 1, armL: [60, 20], armR: [-20, -20], blink: bl(t, 1), t, ...(o.kid ?? {}) }); if (k > 0) { ghost(mama, k, t); ghost(yo, k, t); } };
S(CUT(19), CUT(20), 'CO', 'casa', (t, lt) => { only(CO, mama, yo); hugP(t, 0); cam(v3(lerp(.35, .1, lt), 1.4, lerp(1.9, 1.6, lt)), v3(.02, 1.15, -.95), 47, 0, 260); R.lens = { focus: 2.9, blur: 6 }; });
const tPr = T(20, 'protegerte');
S(CUT(20), CUT(21), 'CO', 'casa', (t, lt) => {
  only(CO, mama); mama.set(0, 0, -1.0); mama.draw({ face: 'worried', facing: -1, look: [.2, .5], armL: [60, 70], armR: [-20, -20], talk: SI.talk(t, CUT(20) + .05, CUT(21) - .4), blink: bl(t, 2), t }); cam(v3(-.15, 1.6, lerp(1.8, 1.4, lt / 2.2)), v3(0, 1.6, -1), 48, 0, 280); R.lens = { focus: 2.1, blur: 8 };
  R.fx = (t) => { TK.sticker('¿PROTEGERTE?', W / 2, 220, 122, '#ffffff', tPr, t, -.03); const k = ss(tPr + .45, tPr + .7, t); if (k > 0) { ctx.lineCap = 'round'; for (const [w, c] of [[42, INK], [24, '#ff3a2a']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(130, 260); ctx.lineTo(lerp(130, 950, k), lerp(260, 180, k)); ctx.stroke(); } } };
});
const tAs = T(21, 'asustarlo');
S(CUT(21), tAs - .1, 'CO', 'casa', (t, lt) => { only(CO, mama, yo); hugP(t, 0, { face: 'sad', talk: SI.talk(t, CUT(21), tAs), kid: { face: 'awe', look: [.4, -.7] } }); cam(v3(lerp(.3, .1, lt), 1.4, lerp(1.9, 1.6, lt)), v3(.02, 1.15, -.95), 47, 0, 260); R.lens = { focus: 2.8, blur: 6 }; });
S(tAs - .1, CUT(22), 'AS', 'frio', (t, lt) => {
  only(AS, vecino); vecino.set(sway(t * 5) * .5, 0, -.5); vecino.draw({ face: 'terror', facing: 1, armL: [40, 130], armR: [-40, -130], sticker: 'sweat', t }); cam(v3(.1, 1.6, lerp(2.3, 1.9, lt / 1.3)), v3(0, 1.6, -.5), 48, .03, 250); R.lens = { focus: 2.1, blur: 6 }; R.fx = (t) => { TK.sticker('ASUSTARLO A ÉL', W / 2, 210, 112, '#ffd23f', tAs, t, -.03); };
});
const tVi = T(22, 'vivo'), tEd = T(22, 'edificio');
S(CUT(22), tVi + .25, 'CO', 'frio', (t, lt) => {
  only(CO, mama, yo); const k = ss(.2, .9, lt); hugP(t, k, { face: 'sad', talk: SI.talk(t, CUT(22) + .05, tVi + .4), kid: { face: 'shock', facing: 1, look: [.4, -.7] } }); cam(v3(.05, 1.4, lerp(1.9, 1.6, lt)), v3(.02, 1.15, -.95), 47, 0, 260); R.lens = { focus: 2.7, blur: 5 }; R.fx = (t) => { for (let i = 0; i < 16; i++) { E.srand(i * 5 + 2); const x = E.rr(60, 1020), y = 1500 - ((t * E.rr(160, 320) + E.rr(0, 1400)) % 1500); F.spark(x, y, 18, k * .7, '#bfe8ff'); } };
});
S(tVi + .25, CUT(23), 'TO', 'noche', (t, lt) => {
  only(TO); TW.draw(ss(.1, 1.0, lt)); const q = easeOut(0, 1.8, lt); cam(v3(lerp(.9, -.6, q), lerp(9.2, 6.8, q), lerp(4.6, 13.5, q)), v3(lerp(1.05, .2, q), lerp(9.5, 8.6, q), 0), 52, lerp(.04, 0, q), 0); R.lens = { focus: 12, blur: 2 };
  R.fx = (t) => { TK.sticker('EL ÚNICO VIVO', W / 2, 200, 122, '#ffd23f', tVi + .3, t, -.04); };
});
// 23 — next day the man moves out
const tSm = T(23, 'mudó');
S(CUT(23), tSm - .75, 'EX', 'dia', (t, lt) => {
  only(EX, vecino); bx.forEach(b => b.visible = true); TR.position.set(-5.9, 0, -4.2); vecino.set(lerp(.9, -.15, lt / 1.7), .12, -3.0, .12); vecino.draw({ face: 'scared', facing: -1, ...E.runPose(t, 1.1), armL: [62, 62], armR: [36, 76], sticker: 'sweat', extra: (g, J) => { const x = (J.arms[0][2][0] + J.arms[1][2][0]) / 2, y = J.arms[0][2][1] - 40; g.save(); g.lineWidth = 8; g.strokeStyle = INK; g.fillStyle = '#d8a060'; g.fillRect(x - 100, y - 70, 200, 150); g.strokeRect(x - 100, y - 70, 200, 150); g.fillStyle = '#f4e0b0'; g.fillRect(x - 18, y - 70, 36, 150); g.restore(); }, t }); cam(v3(lerp(.6, -.1, lt / 1.7), 1.7, 2.0), v3(lerp(.4, 0, lt / 1.7), 1.7, -3), 48, 0, 130); R.lens = { focus: 5, blur: 5 }; R.fx = (t) => { Q.timeCard('AL DÍA SIGUIENTE', CUT(23) + .05, t, { y: 200, size: 72 }); };
});
S(tSm - .75, CUT(24), 'EX', 'dia', (t, lt) => {
  only(EX); bx.forEach(b => b.visible = false); const x = -1.0 + 4.6 * lt * lt; TR.position.set(x, .02 * Math.abs(Math.sin(t * 30)), -1.2); cam(v3(lerp(-1.2, 1.6, lt / 1.4), 2.2, 11.4), v3(lerp(-.6, 2.4, lt / 1.4), 2.9, -2), 50, -.02, 0); R.lens = { focus: 12.5, blur: 3 };
  R.fx = (t) => { const [a, b] = TK.toScreen(x - 3.5, .5, -1.2); for (let i = 0; i < 5; i++) TK.smoke(a - i * 60, b - 10, t + i * .3, .7); };
});
// 24-27 — a new family… and the girl can see me
S(CUT(24), CUT(25), 'EX', 'dia', (t, lt) => {
  only(EX, p1, p2, nina); TR.position.set(-6.1, 0, -4.2); bx.forEach(b => b.visible = true); const w = E.walkPose(t, 1); p1.set(-.55, .12, -3.2, .12); p1.draw({ face: 'happy', facing: 1, armL: [150 + 14 * Math.sin(t * 9), 10], armR: [-14, -10], t }); p2.set(.52, .12, -3.25, .12); p2.draw({ face: 'smile', facing: -1, armL: [30, 30], armR: [-30, -90], blink: bl(t, 6), t }); nina.set(0, .12, -2.8, .12); nina.draw({ face: 'neutral', facing: 1, armL: [10, 10], armR: [-10, -10], blink: bl(t, 4), t }); cam(v3(lerp(-.5, .2, lt / 1.8), 1.6, lerp(1.6, 1.0, lt / 1.8)), v3(0, 1.4, -3.1), 48, 0, 240); R.lens = { focus: 4.4, blur: 5 };
  R.fx = (t) => { F.pill('FAMILIA NUEVA', W / 2, 200, 88, '#1fa86a', CUT(24) + .1, t); };
});
const tDi = T(25, 'directo');
S(CUT(25), tDi - .05, 'AS', 'asc', (t, lt) => {
  only(AS, p1, p2, nina, yo); p1.set(-.34, 0, -.75); p1.draw({ face: 'content', facing: 1, look: [.2, -.8], armL: [12, 10], armR: [-12, -10], t }); p2.set(.42, 0, -.7); p2.draw({ face: 'content', facing: -1, look: [.2, -.8], armL: [12, 10], armR: [-12, -10], t }); nina.set(.24, 0, -.1); nina.draw({ face: 'neutral', facing: -1, look: [lerp(.4, 1, ss(.3, .7, lt)), 0], armL: [10, 10], armR: [-10, -10], t }); yo.set(-.36, 0, .0); yo.draw({ face: 'frozen', facing: 1, look: [.8, -.2], armL: [8, 5], armR: [-8, -5], t }); ghost(yo, .7, t); cam(v3(lerp(.2, -.05, lt), 1.5, lerp(3.1, 2.8, lt)), v3(0, 1.25, -.3), 48, 0, 250); R.lens = { focus: 3, blur: 5 };
});
S(tDi - .05, CUT(26), 'AS', 'frio', (t, lt) => {
  only(AS, nina); nina.set(0, 0, -.3); nina.draw({ face: 'neutral', facing: 1, look: [0, 0], armL: [10, 10], armR: [-10, -10], t }); cam(v3(0, 1.2, lerp(2.0, 1.5, easeOut(0, 1.3, lt))), v3(0, .98, -.3), 47, 0, 280); R.lens = { focus: 1.4, blur: 9 }; R.fx = (t) => { E.vignette(.35); };
});
S(CUT(26), CUT(27), 'AS', 'frio', (t, lt) => {
  only(AS, nina, yo); yo.set(-.33, 0, -.3); yo.draw({ face: 'awe', facing: 1, look: [.7, 0], armL: [8, 5], armR: [-8, -5], t }); ghost(yo, .7, t); nina.set(.33, 0, -.2); nina.draw({ face: 'content', facing: -1, lean: 8, armL: [40, 125], armR: [-10, -10], t }); cam(v3(.1, 1.2, lerp(2.5, 2.2, lt)), v3(0, 1.0, -.25), 47, 0, 230); R.lens = { focus: 1.9, blur: 7 };
});
const tTa = T(27, 'tampoco'), tEs2 = T(27, 'espejo');
S(CUT(27), tTa - .3, 'AS', 'frio', (t, lt) => {
  only(AS, nina); nina.set(0, 0, -.3); nina.draw({ face: 'content', facing: -1, armL: [40, 130], armR: [-10, -10], talk: SI.talk(t, CUT(27) + .1, tTa - .4) * .6, t }); cam(v3(-.1, 1.25, lerp(1.7, 1.5, lt)), v3(0, .98, -.3), 47, 0, 270); R.lens = { focus: 1.7, blur: 8 }; R.fx = (t) => { X.speech('TRANQUILO…', 540, 230, 110, CUT(27) + .08, t, { tail: 1 }); };
});
S(tTa - .3, tEs2 - .1, 'AS', 'frio', (t, lt) => {
  only(AS, nina); nina.set(0, 0, -.2); nina.draw({ face: 'smug', facing: 1, look: [0, 0], armL: [12, 10], armR: [-12, -10], talk: SI.talk(t, tTa - .2, tEs2) * .6, t }); ghost(nina, .8 * ss(0, .9, lt), t); cam(v3(.05, 1.2, lerp(1.7, 1.4, lt)), v3(0, .98, -.2), 47, -.03, 280); R.lens = { focus: 1.3, blur: 9 }; R.fx = (t) => { TK.sticker('YO TAMPOCO', W / 2, 200, 128, '#8ad8ff', tTa, t, -.03); };
});
S(tEs2 - .1, END, 'AS', 'frio', (t, lt) => {
  only(AS, yo, nina, p1, p2, reflejo); yo.set(-.27, 0, .1); yo.draw({ back: true, facing: 1, armL: [40, 20], armR: [-10, -10], t }); nina.set(.27, 0, .1); nina.draw({ back: true, facing: -1, armL: [40, 20], armR: [-10, -10], t }); for (const c of [p1, p2, reflejo]) c.group.visible = false; const f = t > END - .75 && Math.sin(t * 50) > 0; A.lamp.intensity = f ? .6 : 5; A.lm.intensity = f ? .3 : 4; cam(v3(0, 1.5, lerp(2.1, 2.7, lt / 2.4)), v3(0, 1.35, -1.1), 52, 0, 100); R.lens = { focus: 3.3, blur: 3 };
  R.fx = (t) => { const [a, b] = TK.toScreen(0, 1.5, -1.6); ctx.save(); ctx.setLineDash([28, 22]); ctx.lineDashOffset = -t * 70; ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(255,255,255,.85)'; for (const s of [-1, 1]) { const [x, y] = TK.toScreen(s * .32, .95, -2.4); ctx.beginPath(); ctx.arc(x, y - 60, 92, 0, 7); ctx.stroke(); } ctx.restore(); TK.sticker('ESPEJO VACÍO', W / 2, 200, 120, '#ff5a5a', tEs2 + .1, t, -.03); TK.blackout(ss(END - .2, END, t)); };
});
R.run({ TO, AS, PS, CO, EX }, END, WD);
