// LA HABITACIÓN 12 — guion del usuario (2026-12-26), cartoon 3D, cuerpo v2, cámara y grado RicksClips medidos (keep), narrador
// Jorge, 60 fps. Escenarios: recepción del Hotel Aurora, pasillo, habitación 12 con la escalera detrás de la puerta, calle neón con lluvia.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as G3 from './giro3.js';
import * as G4 from './giro4.js';
import * as G6 from './giro6.js';
import * as G7 from './giro7.js';
import * as SI from './sikit.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
const { T, CUT, END, WD } = await K.timing('habitacion');

// ---------- sets ----------
const RC = G7.reception(), RE = RC.G, CO = G7.corridor({ inside: '#ffd48a' }), PA = CO.G, H12 = G7.room12(), HA = H12.G;
const CT = TK.city({ kind: 'neon', seed: 12, lit: true, signs: ['HOTEL', 'BAR', 'CINE', 'TAXI', 'CAFÉ', '24H'] }), CA = CT.G;
{ const h = new THREE.Group(); h.position.set(0, 0, -7.3); CA.add(h); const b = L.pbox(7, 9, 1, '#7a2f8a', 'plaster', { scale: .3 }); b.position.set(0, 4.5, 0); h.add(b); const d = TK.board(300, 420, 1.9, (g, w, hh) => { g.fillStyle = '#ffcf70'; g.fillRect(0, 0, w, hh); g.lineWidth = 26; g.strokeStyle = '#5a1430'; g.strokeRect(0, 0, w, hh); g.fillStyle = '#5a1430'; g.fillRect(w / 2 - 9, 0, 18, hh); }, { glow: true }); d.position.set(0, 1.55, .53); h.add(d);
  const s = TK.board(900, 180, 3.5, (g, w, hh) => { g.fillStyle = '#1a0a2a'; g.fillRect(0, 0, w, hh); g.shadowColor = '#ff4ab0'; g.shadowBlur = 40; TK.text(g, 'HOTEL AURORA', w / 2, hh / 2 + 6, 104, '#ffd0ec'); }, { glow: true }); s.position.set(0, 3.7, .56); h.add(s); const aw = L.pbox(2.6, .16, 1.4, '#e8306a', 'grain'); aw.position.set(0, 2.95, .8); h.add(aw); for (const x of [-2.3, 2.3]) for (const y of [5.4, 7.4]) { const w = TK.board(100, 130, 1.0, (g) => { g.fillStyle = '#ffd890'; g.fillRect(0, 0, 100, 130); g.lineWidth = 12; g.strokeStyle = '#2a103a'; g.strokeRect(0, 0, 100, 130); g.fillStyle = '#2a103a'; g.fillRect(46, 0, 8, 130); }, { glow: true }); w.position.set(x, y, .53); h.add(w); } }
const ENV = {
  rec: { skyTop: '#111', skyBot: '#222', fog: null, hemiSky: '#fff0d8', hemiGround: '#5a4030', hemiI: 1.05, sunI: 1.5, sunColor: '#ffe6b8', sunDir: [.5, .9, .8], exposure: 1.1, tint: '#fff6e8', sky: false, day: true },
  recN: { skyTop: '#111', skyBot: '#222', fog: null, hemiSky: '#b0a8ff', hemiGround: '#5a3a3a', hemiI: .95, sunI: 1.0, sunColor: '#c8c0ff', sunDir: [.5, .9, .8], exposure: 1.2, tint: '#f2ecff', sky: false },
  pas: { skyTop: '#111', skyBot: '#222', fog: null, hemiSky: '#ffe0c0', hemiGround: '#5a3030', hemiI: 1.0, sunI: 1.3, sunColor: '#ffe0b8', sunDir: [.4, .9, .9], exposure: 1.2, tint: '#fff2e4', sky: false },
  hab: { skyTop: '#111', skyBot: '#222', fog: null, hemiSky: '#ffe4c8', hemiGround: '#5a3a5a', hemiI: 1.0, sunI: 1.1, sunColor: '#ffe0b8', sunDir: [-.4, .9, .9], exposure: 1.2, tint: '#fff4e8', sky: false },
  calle: { ...CT.env, exposure: (CT.env.exposure ?? 1) * 1.45 },
};

// ---------- cast ----------
const LK = castLooks('habitacion', [{ g: 'm', hat: 1, hatKind: 'fedora', outfit: 'suit', style: 'side' }, { g: 'f', hat: 0, outfit: 'sweater', style: 'curly' }, { g: 'm', age: 'kid', hat: 0, outfit: 'overalls', style: 'bowl' }, { g: 'm', hat: 0, outfit: 'hoodie', style: 'messy' }, { g: 'm', hat: 1, outfit: 'jersey', style: 'short' }, { g: 'f', hat: 1, outfit: 'puffer', style: 'ponytail' }]);
const HAT = '#7a4a2a', COAT = '#c8703a';
const papa = new Toon({ shirt: COAT, pants: '#4a3a4a', ...LK[0], hatColor: HAT, outfitColor: COAT, hair: { color: '#3a2418', style: 'side' }, scarf: '#e8263a', cw: 900, h: 1.82, seed: 51 });
const viejo = new Toon({ shirt: COAT, pants: '#4a3a4a', ...LK[0], hatColor: HAT, outfitColor: COAT, hair: { color: '#efece6', style: 'side' }, beard: '#efece6', scarf: '#e8263a', h: 1.7, seed: 51 });
const sofia = new Toon({ shirt: '#ffb020', pants: '#3a2a6a', ...LK[1], hair: { color: '#8a2a5a', style: 'curly' }, outfitColor: '#ffb020', h: 1.7, seed: 52 });
const nino = new Toon({ shirt: '#3ad1ff', pants: '#e84a3a', ...LK[2], hair: { color: '#3a2418', style: 'bowl' }, build: 'kid', h: 1.12, seed: 53 });
const joven = new Toon({ shirt: '#2fb86a', pants: '#2a3a5a', ...LK[3], hair: { color: '#3a2418', style: 'messy' }, outfitColor: '#2fb86a', h: 1.8, seed: 54 });
const g1 = new Toon({ shirt: '#e8453c', pants: '#2a2f3a', ...LK[4], h: 1.8, seed: 55, cw: 900 }), g2 = new Toon({ shirt: '#7a3ad8', pants: '#3a2a4a', ...LK[5], h: 1.68, seed: 56 });
const cast = [papa, viejo, sofia, nino, joven, g1, g2], bl = E.blinkAt;
const cane = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.lineCap = 'round'; for (const [w, c] of [[20, INK], [11, '#a8683a']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(x - 34, y - 6); g.quadraticCurveTo(x - 20, y - 40, x + 4, y - 12); g.lineTo(x + 14, 968); g.stroke(); } g.restore(); };
const wet = (g, J) => { const [x, y] = J.head; g.save(); g.lineWidth = 4; g.strokeStyle = INK; g.fillStyle = '#8ad0ff'; for (const [a, b] of [[-88, 40], [96, 30], [-40, 74], [60, 92], [-70, 170], [70, 210]]) { g.beginPath(); g.moveTo(x + a, y + b - 20); g.quadraticCurveTo(x + a + 15, y + b + 6, x + a, y + b + 10); g.quadraticCurveTo(x + a - 15, y + b + 6, x + a, y + b - 20); g.fill(); g.stroke(); } g.restore(); };
const cash = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x + 8, y - 4); g.rotate(-.2); for (let i = 0; i < 2; i++) { g.fillStyle = i ? '#7ad878' : '#4aa84e'; g.beginPath(); g.roundRect(-50 + i * 9, -32 - i * 9, 104, 56, 8); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); } TK.text(g, '$', 10, -12, 42, '#12602a'); g.restore(); };
const R = SI.rig({ cast, ENV, reset: () => { H12.open(0); CO.doors[0].userData.open(0); H12.note.visible = H12.bear.visible = true; RC.setClock(10, 0); H12.lamp.intensity = 8; } });
const { S, only, cam } = R;
const YC = .02;

// 0 — hook: twenty years paying for the same room
const tAn = T(0, 'años'), tMi = T(0, 'misma');
S(0, tMi - .1, 'RE', 'rec', (t) => {
  only(RE, papa, sofia); const q = easeOut(0, 1.9, t); sofia.set(.55, .12, -1.75, 0); sofia.draw({ face: 'smile', facing: -1, blink: bl(t, 2), t }); papa.set(-.3, 0, -.25); papa.draw({ face: 'content', facing: 1, armL: [72 + 6 * Math.sin(t * 7), 20], armR: [-14, -12], blink: bl(t, 1), extra: cash, t });
  cam(v3(lerp(-.5, -.1, q), 1.7, lerp(3.9, 3.3, q)), v3(.05, 1.5, -.8), 48, 0, 100); R.lens = { focus: 3.4, blur: 5 }; RC.setClock(10, t * 40);
  R.fx = (t) => { TK.title(t + .3, ['LA HABITACIÓN'], 99, ['#ffffff'], 190, 126); TK.sticker('12', W / 2, 345, 210, '#ffd23f', .05, t, -.05); if (t > tAn - .15) F.pill('20 AÑOS', 800, 560, 74, '#d8262c', tAn - .1, t, '#fff', .08); };
});
S(tMi - .1, CUT(1), 'PA', 'pas', (t, lt) => {
  only(PA, papa); papa.set(-.38, YC, -1.9); papa.draw({ back: true, facing: 1, armL: [18, 20], armR: [-14, -12], t }); cam(v3(lerp(-.3, .2, lt / 1.4), 1.75, lerp(1.5, .4, easeOut(0, 1.5, lt))), v3(.1, 1.75, -3), 50, 0, 150); R.lens = { focus: 3.8, blur: 3 }; const n = 1 + Math.floor(lt * 14);
  R.fx = (t) => { TK.sticker('AÑO ' + Math.min(20, n), W / 2, 230, 170, '#ffd23f', tMi - .1, t, -.04); };
});
// 1 — and never slept in it
const tJa = T(1, 'jamás');
S(CUT(1), CUT(2), 'HA', 'hab', (t, lt) => {
  only(HA); const q = easeOut(0, 1.7, lt); cam(v3(lerp(-.2, -.9, q), 1.9, lerp(1.8, 1.1, q)), v3(-1.1, 1.0, -2), 50, 0, 60); H12.lamp.intensity = 4; R.lens = { focus: 3.4, blur: 4 };
  R.fx = (t) => { TK.sticker('¡JAMÁS!', W / 2, 240, 190, '#ff5a4a', tJa, t, -.05); };
});
// 2-5 — the nightly ritual
const tDj = T(2, 'dejaba'), tPg = T(2, 'preguntaba');
S(CUT(2), tDj - .06, 'CA', 'calle', (t, lt) => {
  only(CA, papa); const x = lerp(-1.6, .1, lt / 1.3); papa.set(x, .25, -5.6, .25); papa.draw({ face: 'content', facing: 1, blink: bl(t, 1), ...E.walkPose(t, 1), t }); cam(v3(lerp(-1.2, .3, lt / 1.3), 1.7, -1.4), v3(lerp(-1, .1, lt / 1.3), 1.9, -6), 54, .02, 80); R.lens = { focus: 4.3, blur: 5 };
  R.fx = (t) => { Q.timeCard('CADA NOCHE · 10:00', CUT(2) + .05, t, { y: 210, size: 66 }); };
});
S(tDj - .06, tPg - .05, 'RE', 'rec', (t, lt) => {
  only(RE, papa); const k = ss(0, .4, lt); papa.set(-.3, 0, -.2); papa.draw({ face: 'neutral', facing: 1, armL: [lerp(40, 78, k), lerp(60, 6, k)], armR: [-14, -12], extra: cash, t }); cam(v3(.1, 1.7, lerp(2.4, 2.0, lt)), v3(.0, 1.45, -.4), 48, shake(t, tDj + .35, .15, .25), 40); R.lens = { focus: 1.8, blur: 7 };
  R.fx = (t) => { const [x, y] = TK.toScreen(.45, 1.1, -.5); G6.impact(x, y, t, tDj + .35, 1.4, '#8affa0'); };
});
S(tPg - .05, CUT(3), 'RE', 'rec', (t, lt) => {
  only(RE, papa); papa.set(0, 0, -.2); papa.draw({ face: 'worried', facing: 1, armL: [60, 90], armR: [-14, -12], blink: bl(t, 1), t }); cam(v3(-.3, 1.8, lerp(2.4, 2.1, lt / .7)), v3(0, 1.65, -.3), 48, 0, 270); R.lens = { focus: 2.2, blur: 7 };
});
const tDo = T(3, 'doce');
S(CUT(3), CUT(4), 'RE', 'rec', (t, lt) => {
  only(RE, papa, sofia); sofia.set(.55, .12, -1.75, 0); sofia.draw({ face: 'smile', facing: -1, blink: bl(t, 2), t }); papa.set(-.36, 0, -.3); papa.draw({ face: 'awe', facing: 1, armL: [70, 60], armR: [-14, -12], talk: SI.talk(t, CUT(3) + .1, CUT(4) - .3), blink: bl(t, 1), t }); cam(v3(lerp(.1, -.1, lt / 1.6), 1.65, lerp(3.2, 2.9, lt / 1.6)), v3(-.02, 1.5, -.9), 48, 0, 190); R.lens = { focus: 2.6, blur: 5 };
  R.fx = (t) => { X.speech('¿ALGUIEN VINO\nA LA 12?', 380, 260, 76, CUT(3) + .08, t, { tail: -1 }); };
});
S(CUT(4), CUT(5), 'RE', 'rec', (t, lt) => {
  only(RE, sofia); sofia.set(0, .12, -1.75, 0); sofia.draw({ face: 'sad', facing: -1, headTilt: 9 * Math.sin(t * 9), armL: [40, 80], armR: [-40, -80], talk: SI.talk(t, CUT(4) + .1, CUT(5) - .4), blink: bl(t, 2), t }); cam(v3(lerp(-.2, .1, lt / 1.5), 1.9, lerp(.9, .6, lt / 1.5)), v3(0, 1.75, -1.75), 48, 0, 270); R.lens = { focus: 2.4, blur: 7 };
  R.fx = (t) => { X.speech('NO, SEÑOR', 540, 230, 110, CUT(4) + .08, t, { tail: 1 }); };
});
S(CUT(5), CUT(6), 'CA', 'calle', (t, lt) => {
  only(CA, papa); papa.set(lerp(-.2, .3, lt), .02, lerp(-3.6, -2.2, lt)); papa.draw({ face: 'sad', facing: 1, headTilt: 8, lean: 6, ...E.walkPose(t, .8), t }); cam(v3(0, 1.6, lerp(.5, 1.6, lt)), v3(.05, 1.7, -3), 50, 0, 120); R.lens = { focus: 3.5, blur: 6 };
});
// 6 — everyone said he was crazy
const tLo = T(6, 'loco');
S(CUT(6), CUT(7), 'RE', 'rec', (t, lt) => {
  only(RE, g1, g2, papa); papa.set(.55, 0, -1.9); papa.shadow.visible = false; papa.group.visible = false; g1.set(-.4, 0, .1); g1.draw({ face: 'cheeky', facing: 1, armL: [60 + 10 * Math.sin(t * 9), 130], armR: [-20, -30], talk: SI.talk(t, CUT(6), CUT(7) - .2), t }); g2.set(.45, 0, .05); g2.draw({ face: 'suspicious', facing: -1, armL: [50, 130 + 12 * Math.sin(t * 11)], armR: [-20, -20], blink: bl(t, 6), t });
  cam(v3(lerp(-.4, .3, lt / 2), 1.65, lerp(3.5, 3.1, lt / 2)), v3(.02, 1.6, 0), 47, 0, 220); R.lens = { focus: 2.6, blur: 7 };
  R.fx = (t) => { TK.sticker('¡LOCO!', W / 2, 230, 200, '#ffd23f', tLo, t, -.06); if (t > tLo) for (let i = 0; i < 5; i++) { const a = t * 4 + i * 1.257, x = W / 2 + Math.cos(a) * 430, y = 250 + Math.sin(a) * 110; F.spark(x, y, 46, .9, i % 2 ? '#ff7ac0' : '#7ae0ff'); } };
});
// 7 — one rainy night he does not come
const tNo = T(7, 'no');
S(CUT(7), tNo - .1, 'CA', 'calle', (t, lt) => {
  only(CA); cam(v3(lerp(.8, -.2, lt / 1.4), lerp(2.6, 2.1, lt / 1.4), lerp(1.5, .3, lt / 1.4)), v3(0, 3.0, -7), 56, 0, 0); R.lens = { focus: 7.5, blur: 3 };
  R.fx = (t) => { G4.rain(t, 1.5, 190); const f = Math.max(0, 1 - Math.abs(t - CUT(7) - .5) / .12); E.flash(.5 * f, '210,225,255'); };
});
S(tNo - .1, CUT(8), 'RE', 'recN', (t, lt) => {
  only(RE, sofia); RC.setClock(10, 0 + 45 * ss(0, .9, lt)); sofia.set(.35, .12, -1.75, 0); sofia.draw({ face: 'worried', facing: -1, look: [-1, -.6], armL: [60, 100], armR: [-30, -100], blink: bl(t, 2), t }); cam(v3(lerp(.3, 0, lt), 1.95, lerp(2.1, 1.7, lt)), v3(-.02, 1.9, -1.9), 50, 0, 200); R.lens = { focus: 3.1, blur: 5 };
  R.fx = (t) => { TK.sticker('NO LLEGÓ', W / 2, 220, 165, '#7ac8ff', tNo, t, -.04); G4.rain(t, .25, 60); };
});
// 8 — she opens the room
const tAb = T(8, 'abrió');
S(CUT(8), tAb - .1, 'PA', 'pas', (t, lt) => {
  only(PA, sofia); const x = lerp(-1.5, -.45, ss(0, 1.8, lt)); sofia.set(x, YC, -1.85); sofia.draw({ face: 'worried', facing: 1, ...E.walkPose(t, 1), armL: [70, 20], sticker: 'sweat', blink: bl(t, 2), t }); cam(v3(lerp(-1.0, -.1, lt / 2), 1.65, lerp(1.6, 1.0, lt / 2)), v3(lerp(-1.1, -.15, lt / 2), 1.7, -2.4), 50, 0, 190); R.lens = { focus: 3.2, blur: 4 };
});
S(tAb - .1, CUT(9), 'PA', 'pas', (t, lt) => {
  only(PA, sofia); const k = ss(.05, .8, lt); CO.doors[0].userData.open(k); sofia.set(-.26, YC, -1.95); sofia.draw({ back: true, facing: 1, armL: [80, 5], armR: [-20, -30], t }); cam(v3(.15, 1.7, lerp(1.8, 1.2, easeOut(0, 1.4, lt))), v3(.05, 1.6, -3), 50, 0, 120); R.lens = { focus: 3.4, blur: 3 };
  R.fx = (t) => { const [x, y] = TK.toScreen(0, 1.3, -2.9); ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(x, y, 0, x, y, 800); g.addColorStop(0, `rgba(255,205,120,${.6 * k})`); g.addColorStop(1, 'rgba(255,170,70,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); };
});
// 9-11 — a small bed, a teddy, a note
S(CUT(9), CUT(10), 'HA', 'hab', (t, lt) => {
  only(HA); const q = easeOut(0, 1.8, lt); cam(v3(lerp(.3, -.8, q), lerp(2.0, 1.6, q), lerp(1.6, .7, q)), v3(-1.1, .95, -2), 50, 0, 40); R.lens = { focus: 3, blur: 5 }; });
S(CUT(10), CUT(11), 'HA', 'hab', (t, lt) => {
  only(HA); const q = easeOut(0, 1.5, lt); cam(v3(lerp(-2.0, -1.55, q), 1.35, lerp(-.2, -.75, q)), v3(-1.6, .93, -2), 44, .03, 120); R.lens = { focus: 1.4, blur: 9 }; R.fx = (t) => { for (let i = 0; i < 12; i++) { E.srand(i * 7 + 1); const x = E.rr(80, 1000), y = E.rr(100, 1100) - t * 30 % 200; F.spark(x, y, 12 + 10 * Math.sin(t * 3 + i), .6, '#ffe8b0'); } }; });
S(CUT(11), CUT(12), 'HA', 'hab', (t, lt) => { only(HA); const q = easeOut(0, .9, lt); cam(v3(lerp(-1.4, -1.15, q), 1.6, lerp(-.5, -1.0, q)), v3(-1.13, .72, -1.8), 42, 0, 100); R.lens = { focus: 1.2, blur: 8 }; });
// 12 — what it says
S(CUT(12), T(12, 'vuelves') + .35, 'HA', 'hab', (t, lt) => {
  only(HA); cam(v3(-1.15, 1.6, -.8), v3(-1.13, .72, -1.8), 44, 0, 100); R.lens = { focus: .5, blur: 16 }; R.fx = (t) => { ctx.fillStyle = 'rgba(30,14,30,.35)'; ctx.fillRect(0, 0, W, H); G3.noteCard(W / 2, 560 - 10 * lt, 860, ['Hijo:', 'si vuelves,', 'no te muevas', 'de aquí.'], backOut(CUT(12) - .05, CUT(12) + .2, t), clamp((t - CUT(12)) / 2.4), { size: 116, rot: -.03, ratio: .78 }); };
});
S(T(12, 'vuelves') + .35, CUT(13), 'HA', 'hab', (t, lt) => {
  only(HA, sofia); sofia.set(.1, 0, -1.7); sofia.draw({ face: 'sad', facing: -1, look: [-.3, .5], armL: [50, 95], armR: [-30, -110], sticker: 'tear', blink: bl(t, 2), extra: (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y - 20); g.rotate(-.1); g.fillStyle = '#fff4d0'; g.fillRect(-50, -40, 110, 80); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(-50, -40, 110, 80); g.fillStyle = '#2a2a6a'; for (const k of [-18, 2, 20]) g.fillRect(-34, k, 74, 6); g.restore(); }, t }); cam(v3(lerp(-.2, .1, lt / 1.5), 1.75, lerp(1.0, .6, lt / 1.5)), v3(.05, 1.65, -1.7), 48, 0, 270); R.lens = { focus: 2.4, blur: 7 };
});
// 13 — twenty years ago the boy got lost here
const tNi = T(13, 'niño'), tPd = T(13, 'perdido');
S(CUT(13), tNi - .1, 'CA', 'calle', (t, lt) => {
  only(CA, papa, nino); const x = lerp(-.5, .2, lt / 1.8); papa.set(x - .3, .25, -5.5, .25); papa.draw({ face: 'happy', facing: 1, armL: [28, 12], armR: [-30, 0], ...{ legL: E.walkPose(t, 1).legL, legR: E.walkPose(t, 1).legR }, t }); nino.set(x + .4, .25, -5.45, .25); nino.draw({ face: 'grin', facing: 1, ...E.walkPose(t * 1.3, 1), armR: [-60, -10], armL: [40, 60], extra: G7.bearHand(.7, 1), t }); cam(v3(lerp(-.3, .3, lt / 1.8), 1.5, -1.6), v3(x, 1.5, -5.6), 48, 0, 120); R.lens = { focus: 3.6, blur: 5 };
  R.fx = (t) => { TK.sepiaFrame(t, CUT(13), .8); F.pill('HACE 20 AÑOS', W / 2, 220, 90, '#7a3a14', CUT(13) + .05, t); };
});
S(tNi - .1, CUT(14), 'PA', 'pas', (t, lt) => {
  only(PA, nino); const lost = t > tPd - .3; nino.set(lerp(-.3, .1, lt / 2), YC, -1.6); nino.draw({ face: lost ? 'crying' : 'scared', facing: Math.sin(t * 2.6) > 0 ? 1 : -1, look: [.8, 0], armL: lost ? [60, 110] : [20, 40], armR: lost ? [-60, -110] : [-20, -30], sticker: lost ? 'tear' : null, extra: lost ? null : G7.bearHand(.7, 1), t }); cam(v3(lerp(-.2, .15, lt / 2), 1.5, lerp(1.0, 1.8, lt / 2)), v3(0, 1.25, -1.9), 52, .04 * Math.sin(t * 1.7), 60); R.lens = { focus: 3.2, blur: 4 };
  R.fx = (t) => { TK.sepiaFrame(t, 0, .8); TK.sticker('¡PERDIDO!', W / 2, 230, 160, '#ff6a4a', tPd, t, -.05); };
});
// 14-15 — what dad always told him
S(CUT(14), CUT(15), 'HA', 'hab', (t, lt) => {
  only(HA, papa, nino); papa.set(-.2, 0, -.9); papa.draw({ face: 'content', facing: 1, headTilt: 8, lean: 10, armL: [34, 8], armR: [-20, -30], blink: bl(t, 1), t }); nino.set(.5, 0, -.85); nino.draw({ face: 'smile', facing: -1, look: [.3, -.8], extra: G7.bearHand(.7, 0), armL: [10, 20], armR: [-30, -50], t }); cam(v3(lerp(-.2, .3, lt / 1.7), 1.45, lerp(3.1, 2.7, lt / 1.7)), v3(.14, 1.4, -.9), 47, 0, 170); R.lens = { focus: 2.9, blur: 6 }; R.fx = (t) => TK.sepiaFrame(t, 0, .8);
});
const tEsp = T(15, 'espérame');
S(CUT(15), tEsp - .1, 'HA', 'hab', (t, lt) => {
  only(HA, papa); papa.set(0, 0, -1.0); papa.draw({ face: 'worried', facing: 1, look: [.4, .5], armL: [70, 70], armR: [-20, -20], talk: SI.talk(t, CUT(15) + .1, tEsp - .2), blink: bl(t, 1), t }); cam(v3(.2, 1.6, lerp(1.4, 1.1, lt / 1.4)), v3(0, 1.7, -1), 48, 0, 270); R.lens = { focus: 2.2, blur: 7 }; R.fx = (t) => { TK.sepiaFrame(t, 0, .8); X.speech('SI TE PIERDES…', 540, 230, 90, CUT(15) + .1, t, { tail: 1 }); };
});
S(tEsp - .1, CUT(16), 'HA', 'hab', (t, lt) => {
  only(HA, papa, nino); const hug = ss(1.0, 1.4, lt); papa.set(-.22, 0, -1.0); papa.draw({ face: 'blissful', facing: 1, lean: 12, headTilt: 8, armL: [lerp(60, 48, hug), lerp(10, 40, hug)], armR: [-20, -30], talk: SI.talk(t, tEsp, CUT(16) - .5), t }); nino.set(lerp(.5, .3, hug), 0, -.85); nino.draw({ face: hug > .5 ? 'blissful' : 'happy', facing: -1, armL: [100, 10], armR: [-30, -30], t }); cam(v3(lerp(.4, 0, lt / 2.2), 1.45, lerp(2.0, 1.6, lt / 2.2)), v3(.08, 1.35, -1), 47, 0, 190); R.lens = { focus: 2.8, blur: 6 };
  R.fx = (t) => { TK.sepiaFrame(t, 0, .8); const a = T(15, 'habitación'); TK.sticker('ESPÉRAME', W / 2, 200, 130, '#ffffff', tEsp, t, -.03); TK.sticker('EN LA 12', W / 2, 345, 150, '#ffd23f', a, t, .02); };
});
// 16-18 — a knock; a soaked young man
const tTo = T(16, 'tocaron');
const door12 = (k) => H12.open(k);
S(CUT(16), CUT(17), 'HA', 'hab', (t, lt) => {
  only(HA, sofia); sofia.set(-.3, 0, -1.5); sofia.draw({ face: t > tTo ? 'shock' : 'sad', facing: t > tTo ? 1 : -1, armL: [40, 120], armR: [-30, -110], sticker: t > tTo ? 'exclaim' : null, t }); const n = [0, .22, .44].reduce((s, d) => s + shake(t, tTo + d, .12, .16), 0); cam(v3(lerp(-.4, 0, lt / 2), 1.6, lerp(2.8, 2.5, lt / 2)), v3(.05, 1.6, -1.6), 50, n, 200); R.lens = { focus: 3, blur: 5 };
  R.fx = (t) => { [0, .22, .44].forEach((d, i) => { if (t > tTo + d && t < CUT(17)) { const [x, y] = TK.toScreen(.75, 1.6, -2.9); TK.sticker('¡TOC!', x + [-150, 90, -40][i], y - 330 + i * 110, 110, '#ffd23f', tTo + d, t, [-.15, .1, -.05][i]); } }); };
});
const tEm = T(17, 'empapado');
S(CUT(17), CUT(18), 'HA', 'hab', (t, lt) => {
  only(HA, joven); door12(ss(0, .35, lt)); joven.set(.68, .02, -3.75); joven.draw({ face: 'sad', facing: -1, armL: [12, 60], armR: [-12, -60], headTilt: 4 * Math.sin(t * 20) * .3, extra: wet, blink: bl(t, 3), t }); cam(v3(lerp(.4, .66, lt / 1.6), 1.7, lerp(.1, -.9, easeOut(0, 1.7, lt))), v3(.66, 1.6, -3.7), 50, 0, 230); R.lens = { focus: 2.9, blur: 5 };
  R.fx = (t) => { const [x, y] = TK.toScreen(.7, 1.5, -3.7); G7.drops(x, y, t); const f = Math.max(0, 1 - Math.abs(lt - .5) / .1); E.flash(.45 * f, '200,220,255'); };
});
const tNiE = T(18, 'niño');
S(CUT(18), tNiE - .1, 'HA', 'hab', (t, lt) => {
  only(HA, joven, sofia); door12(1); joven.set(.72, .02, -3.65); joven.draw({ face: 'worried', facing: -1, armL: [30, 80], armR: [-20, -40], talk: SI.talk(t, CUT(18) + .1, tNiE - .2), extra: wet, blink: bl(t, 3), t }); sofia.set(-.12, 0, -1.75); sofia.draw({ back: true, facing: 1, armL: [20, 40], armR: [-20, -30], t }); cam(v3(lerp(.25, .45, lt / 1.6), 1.75, lerp(.7, .4, lt / 1.6)), v3(.42, 1.6, -3), 48, 0, 170); R.lens = { focus: 3.8, blur: 4 };
  R.fx = (t) => { const [x, y] = TK.toScreen(.72, 1.5, -3.7); G7.drops(x, y, t, 6, 90); };
});
S(tNiE - .1, CUT(19), 'HA', 'hab', (t, lt) => {
  only(HA, joven, nino); door12(1); const g = clamp(lt / .4) * (1 - ss(1.1, 1.4, lt)); joven.set(.72, .02, -3.65); joven.draw({ face: 'awe', facing: -1, armL: [30, 110], armR: [-20, -40], talk: SI.talk(t, tNiE, CUT(19) - .4), extra: wet, t }); nino.group.visible = false; cam(v3(.62, 1.75, lerp(-.9, -1.2, lt / 1.5)), v3(.7, 1.7, -3.65), 48, 0, 270); R.lens = { focus: 2.1, blur: 7 };
  R.fx = (t) => { if (g > .02) { ctx.save(); ctx.globalAlpha = g; ctx.beginPath(); ctx.arc(250, 330, 210 * backOut(tNiE - .1, tNiE + .15, t), 0, 7); ctx.fillStyle = '#ffe2a8'; ctx.fill(); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.stroke(); G7.bear2d(ctx, 250, 335, 1.5, .1 * Math.sin(t * 6)); for (const [a, b, c] of [[455, 500, 26], [510, 560, 16]]) { ctx.beginPath(); ctx.arc(a, b, c, 0, 7); ctx.fillStyle = '#ffe2a8'; ctx.fill(); ctx.lineWidth = 10; ctx.stroke(); } ctx.restore(); } };
});
// 19 — she cannot speak
S(CUT(19), CUT(20), 'HA', 'hab', (t, lt) => {
  only(HA, sofia); const q = easeOut(0, 1.4, lt); sofia.set(0, 0, -1.4); sofia.draw({ face: 'shock', facing: 1, armL: [30, 135], armR: [-30, -135], sticker: 'tear', t }); cam(v3(.1, 1.75, lerp(1.4, .9, q)), v3(0, 1.7, -1.4), 48, 0, 300); R.lens = { focus: 2, blur: 8 };
});
// 20 — behind him, slowly climbing the stairs, an old man
const tSub = T(20, 'subiendo'), tVen = T(20, 'venía');
const climb = (t, o = {}) => { const k = ss(CUT(20) + .1, CUT(21) - .2, t), p = G7.stairAt(k), st = Math.sin(t * 5.2); viejo.set(1.02, p.y + .04 * Math.abs(st), p.z, p.y); viejo.draw({ face: 'content', facing: -1, lean: 6, armL: [22 + 6 * st, 12], armR: [-12, -10], legL: [10 + 14 * st, -8], legR: [-8 - 14 * st, 8], extra: cane, blink: bl(t, 7), t, ...o }); return k; };
S(CUT(20), tSub - .05, 'HA', 'hab', (t, lt) => {
  only(HA, joven, viejo); door12(1); joven.set(.42, .02, -3.6); joven.draw({ face: 'sad', facing: -1, armL: [12, 30], armR: [-12, -30], extra: wet, blink: bl(t, 3), t }); climb(t); cam(v3(lerp(.5, .7, lt / 1.4), 1.9, lerp(-.4, -.9, lt / 1.4)), v3(.72, 1.5, -4), 50, 0, 180); R.lens = { focus: 2.8, blur: 4 };
});
S(tSub - .05, tVen, 'HA', 'hab', (t, lt) => {
  only(HA, viejo); door12(1); climb(t); const p = G7.stairAt(ss(CUT(20) + .1, CUT(21) - .2, t)); cam(v3(.7, lerp(2.1, 2.2, lt), -3.3), v3(.95, p.y + 1.1, p.z), 52, 0, 60); R.lens = { focus: 3.2, blur: 4 };
  R.fx = (t) => { X.rays(t, .35, W * .55, -60, '255,214,150'); };
});
S(tVen, CUT(21), 'HA', 'hab', (t, lt) => {
  only(HA, joven, viejo); door12(1); joven.set(.38, .02, -3.5); joven.draw({ face: 'sad', facing: -1, look: [-.4, .3], armL: [12, 30], armR: [-12, -30], extra: wet, blink: bl(t, 3), t }); climb(t); cam(v3(lerp(.6, .7, lt), 1.85, lerp(-.5, -.8, lt)), v3(.72, 1.55, -3.8), 50, 0, 200); R.lens = { focus: 3.4, blur: 3 };
});
// 21-22 — "Sorry I'm late, miss… did anyone come to the twelve?"
const tSe = T(21, 'señorita');
S(CUT(21), CUT(22), 'HA', 'hab', (t, lt) => {
  only(HA, joven, viejo); door12(1); const turn = t > tSe; joven.set(.36, .02, -3.5); joven.draw({ face: turn ? 'shock' : 'awe', facing: turn ? 1 : -1, look: turn ? [.8, 0] : [.9, 0], armL: [12, 30], armR: [-12, -30], extra: wet, t }); viejo.set(.98, 0, -4.0); viejo.draw({ face: 'content', facing: -1, armL: [22, 12], armR: [-120, -20], extra: cane, talk: SI.talk(t, CUT(21) + .1, CUT(22) - .5), blink: bl(t, 7), t });
  cam(v3(lerp(.66, .72, lt / 2), 1.75, lerp(-1.55, -1.75, lt / 2)), v3(.68, 1.5, -4), 58, 0, 210); R.lens = { focus: 2.2, blur: 3 };
});
const tDo2 = T(22, 'doce');
S(CUT(22), tDo2 - .05, 'HA', 'hab', (t, lt) => {
  only(HA, viejo); door12(1); viejo.set(.85, 0, -4.1); viejo.draw({ face: 'awe', facing: -1, look: [.3, -.1], armL: [22, 12], armR: [-60, -70], extra: cane, talk: SI.talk(t, CUT(22) + .1, tDo2), blink: bl(t, 7), t }); cam(v3(.72, 1.7, lerp(-1.6, -1.8, lt)), v3(.84, 1.55, -4.1), 48, 0, 290); R.lens = { focus: 2, blur: 6 };
});
S(tDo2 - .05, END, 'HA', 'hab', (t, lt) => {
  only(HA, joven, viejo, sofia); door12(1); H12.lamp.intensity = 11; const h = ss(.5, 1.1, lt); joven.set(lerp(.4, .5, h), .02, -3.6); joven.draw({ face: h > .5 ? 'crying' : 'shock', facing: 1, armL: [lerp(40, 85, h), lerp(60, 20, h)], armR: [-20, lerp(-40, 40, h)], lean: 6 * h, extra: wet, t }); viejo.set(lerp(1.12, 1.04, h), 0, -3.62); viejo.draw({ face: h > .5 ? 'crying' : 'awe', facing: -1, armL: [lerp(22, 85, h), lerp(12, 20, h)], armR: [-20, 0], lean: 6 * h, extra: h > .2 ? null : cane, t }); sofia.group.visible = false;
  cam(v3(lerp(.7, .55, lt / 2.4), 1.7, lerp(-1.2, -.5, easeOut(.3, 2.6, lt))), v3(.77, 1.6, -3.7), 49, 0, 200); R.lens = { focus: 3, blur: 4 };
  R.fx = (t) => { X.rays(t, .4 * h, W / 2, -80, '255,214,150'); if (h > .5) for (let i = 0; i < 5; i++) { const k = (t * .5 + i / 5) % 1; TK.text(ctx, '♥', 220 + i * 160 + 30 * Math.sin(t * 3 + i), 760 - k * 600, 60 + 40 * Math.sin(k * 3.14), `rgba(255,90,140,${(1 - k) * .9})`, { stroke: 8 }); } TK.blackout(ss(END - .25, END, t)); };
});
R.run({ RE, PA, HA, CA }, END, WD);
