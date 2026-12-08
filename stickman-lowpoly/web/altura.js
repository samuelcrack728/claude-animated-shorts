// EN MI CIUDAD, CADA MENTIRA TE HACE MÁS BAJITO… — guion del usuario (fórmula "en mi ciudad, [regla rara]"),
// cartoon 3D, grado cine, 60 fps, voz narrador Jorge, ~29 s.
// Ciudad cálida de colores saturados con gente de alturas muy distintas, los altos caminando con orgullo, la mamá de un
// metro con las bolsas, los vecinos señalándola, el hijo con el diario, las frases escritas a mano (flashbacks donde ella
// era más alta), y el final: él arrodillado a su altura, abrazándola.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
L.cine({ sat: 1.38, contrast: .4, split: 1, grain: .04, ca: 1.5 });
const { T, CUT, SEG, END, WD } = await K.timing('altura');

// =============== CITY (warm, saturated) ===============
const CT = TK.city({ ground: '#e8b07a', pal: ['#ff8a5a', '#ffd23f', '#5ac8e8', '#ff5a8a', '#8ae05a', '#b48aff', '#ffb03a', '#3fd8b8'], tall: 22, seed: 9 }); const CITY = CT.G;
for (const [x, z] of [[-6, -4.4], [3, -4.4], [11, -4.4]]) { const t = TK.tree(.9, x * 7); t.position.set(x, 0, z); CITY.add(t); }
// bunting across the street
const flags = new THREE.Group(); CITY.add(flags);
for (let i = 0; i < 18; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.22, .45, 3), new THREE.MeshStandardMaterial({ color: ['#ff3a5a', '#ffd23f', '#3a8aff', '#3fd88a'][i % 4], roughness: .6 })); f.rotation.x = Math.PI; f.position.set(-6 + i * .7, 5.1 - Math.sin(i / 17 * Math.PI) * .7, -2); flags.add(f); }
for (const z of [-5.8, 5.8]) { const sw = L.rbox(400, .06, 3.5, .02, '#e8c8a0', 'stone', { scale: .7 }); sw.position.set(0, .27, z); CITY.add(sw); }
const cityLt = new THREE.PointLight('#ffd0a0', 0, 30, 1.2); cityLt.position.set(0, 6, 6); CITY.add(cityLt);

// =============== HOME: mom's room (desk with a drawer) ===============
const R = TK.room({ wall: '#f0a878', wall2: '#f4b88a', floor: '#b8845a', door: '#8a5634', blanket: '#e8608a', lampI: 7 }); const HM = R.G;
{ const { g, t } = R.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5ab0f0'); gr.addColorStop(1, '#ffe0b0'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t.needsUpdate = true; }
const drawer = L.rbox(1.0, .28, .9, .04, '#a8784a', 'wood'); drawer.position.set(-2.6, .86, -2.2); HM.add(drawer);
const knob = L.pmesh(new THREE.SphereGeometry(.05, 10, 8), L.paint('#e0b040', 'metal', { metal: .6 })); HM.add(knob);
const diary3 = L.rbox(.5, .08, .38, .03, '#c83a5a', 'grain'); HM.add(diary3);
const homeLt = new THREE.PointLight('#fff0d8', 10, 14, 1.3); homeLt.position.set(0, 4, 2); HM.add(homeLt);

// =============== FLASHBACK KITCHEN (table, lamp) ===============
const KR = TK.room({ wall: '#e8c87a', wall2: '#f0d490', floor: '#c8a070', lampI: 9 }); const KT = KR.G;
KR.bed.visible = false; KR.desk.visible = false;
{ const { g, t } = KR.sky.userData; g.fillStyle = '#16204a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff4d8'; g.beginPath(); g.arc(70, 60, 20, 0, 7); g.fill(); t.needsUpdate = true; }
const table = new THREE.Group(); table.position.set(0, 0, -.9); KT.add(table);
{ const tp = L.rbox(2.6, .12, 1.3, .05, '#f4f0e6', 'wood'); tp.position.y = .95; table.add(tp); for (const x of [-1.1, 1.1]) for (const z of [-.45, .45]) { const lg = L.pbox(.1, .95, .1, '#8a5a34', 'wood'); lg.position.set(x, .47, z); table.add(lg); } }
const plates = []; for (const x of [-.6, .6]) { const p = L.pmesh(new THREE.CylinderGeometry(.26, .2, .05, 24), L.paint('#ffffff', 'grain')); p.position.set(x, 1.04, -.7); KT.add(p); plates.push(p); const food = L.pmesh(new THREE.SphereGeometry(.14, 14, 10), L.paint('#e8963a', 'grain')); food.scale.y = .5; food.position.set(0, .05, 0); p.add(food); }
const sew = L.rbox(.7, .4, .4, .08, '#e8453c', 'metal', { rough: .4 }); sew.position.set(.6, 1.2, -.75); KT.add(sew); sew.visible = false;
const lampK = new THREE.PointLight('#ffd090', 10, 8, 1.4); lampK.position.set(0, 2.6, -.5); KT.add(lampK);

// =============== cast ===============
const mama = new Toon({ shirt: '#ff6a8a', pants: '#8a3a5a', pattern: 'stripes', patternColor: '#ffd0dc', hair: { color: '#5a2e18', style: 'bun' }, h: 1.0, seed: 13 });
const hijo = new Toon({ shirt: '#3a8aff', pants: '#2a2f4a', hair: { color: '#3a2214', style: 'side' }, h: 1.8, seed: 6 });
const nino = new Toon({ shirt: '#3a8aff', pants: '#2a2f4a', pattern: 'stripes', patternColor: '#ffffff', hair: { color: '#3a2214', style: 'side' }, build: 'kid', seed: 6 });
const alto1 = new Toon({ shirt: '#8a4aff', pants: '#2a2244', tie: '#ffd23f', hat: 'tophat', hatColor: '#1c1820', hair: { color: '#1c1410', style: 'side' }, h: 2.75, seed: 2 });
const alto2 = new Toon({ shirt: '#ffb03a', pants: '#5a3a1a', hair: { color: '#6a3a1a', style: 'bun' }, h: 2.45, seed: 8 });
const mentiroso = new Toon({ shirt: '#3fd8b8', pants: '#2a4a44', pattern: 'plaid', patternColor: '#1e8a74', hair: { color: '#2a1a12', style: 'spiky' }, h: 1.85, seed: 17 });
const vecina = new Toon({ shirt: '#ff8a3a', pants: '#6a3a1a', hair: { color: '#2a1a12', style: 'bun' }, h: 2.1, glasses: true, seed: 19 });
const vecino = new Toon({ shirt: '#5ac8e8', pants: '#2a4a6a', hat: 'flatcap', hatColor: '#3a4a6a', hair: { color: '#e8e8ec', style: 'side' }, beard: '#e8e8ec', build: 'stout', h: 2.2, seed: 23 });
const cast = [mama, hijo, nino, alto1, alto2, mentiroso, vecina, vecino];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
const bags = (g, J) => { for (const side of [0, 1]) { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y + 70); g.beginPath(); g.roundRect(-48, -50, 96, 110, 14); g.fillStyle = side ? '#f4e2b8' : '#c8a070'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(-22, -50); g.quadraticCurveTo(0, -95, 22, -50); g.stroke(); if (side) { g.fillStyle = '#3fd88a'; g.beginPath(); g.ellipse(-10, -62, 16, 26, -.4, 0, 7); g.fill(); g.stroke(); } else { g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(14, -58, 20, 0, 7); g.fill(); g.stroke(); } g.restore(); } };
const book = (side = 1, open = 0) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x - (side ? 40 : -40), y - 40); g.lineWidth = 7; g.strokeStyle = INK;
  if (open < .5) { g.beginPath(); g.roundRect(-55, -70, 110, 140, 10); g.fillStyle = '#c83a5a'; g.fill(); g.stroke(); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(0, -20); for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 22, a = i / 10 * Math.PI * 2 - Math.PI / 2; g.lineTo(Math.cos(a) * r, -20 + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); }
  else { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -60); g.quadraticCurveTo(s * 60, -72, s * 110, -60); g.lineTo(s * 110, 60); g.quadraticCurveTo(s * 60, 48, 0, 60); g.closePath(); g.fillStyle = '#fffaf0'; g.fill(); g.stroke(); g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(s * 18, -30 + k * 22); g.lineTo(s * 92, -30 + k * 22); g.stroke(); } g.lineWidth = 7; } }
  g.restore(); };
const plate = (k) => (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x + 30 + k * 60, y - 10); g.beginPath(); g.ellipse(0, 0, 80, 26, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(0, -14, 44, 22, 0, Math.PI, 0); g.fillStyle = '#e8963a'; g.fill(); g.stroke(); g.restore(); };
const needle = (t) => (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -60 - Math.sin(t * 12) * 20); g.stroke(); g.strokeStyle = '#e8453c'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -60 - Math.sin(t * 12) * 20); g.quadraticCurveTo(60, -40, 40, 30); g.stroke(); g.restore(); };
const point = (deg = 70) => ({ armL: [deg, 0] });
// handwritten diary card at the top of the screen
function quote(s, t, t0, t1, y = 360) {
  if (t < t0 - .05) return; const k = backOut(t0 - .05, t0 + .2, t); ctx.save(); ctx.translate(W / 2, y); ctx.rotate(-.025); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.roundRect(-470, -105, 940, 210, 16); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(80,120,220,.35)'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-440, -40 + i * 60); ctx.lineTo(440, -40 + i * 60); ctx.stroke(); } ctx.strokeStyle = 'rgba(230,60,60,.5)'; ctx.beginPath(); ctx.moveTo(-380, -100); ctx.lineTo(-380, 100); ctx.stroke();
  X.hand(ctx, s, 30, 6, s.length > 22 ? 64 : 76, (t - t0) / Math.max(.3, (t1 - t0) * .75), '#22348a'); ctx.restore();
}
// open diary filling the screen: pages of handwritten lines appear one after another
function diary(t, t0, a = 1) {
  if (a <= 0) return; const k = easeOut(t0, t0 + .35, t); ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 880 + (1 - k) * 600); ctx.rotate(-.04 + (1 - k) * .3);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 50; ctx.fillStyle = '#c83a5a'; ctx.beginPath(); ctx.roundRect(-520, -400, 1040, 800, 30); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -370); ctx.quadraticCurveTo(s * 250, -395, s * 495, -370); ctx.lineTo(s * 495, 370); ctx.quadraticCurveTo(s * 250, 345, 0, 370); ctx.closePath(); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); }
  const L1 = ['Mis mentiras:', 'No tengo hambre.', 'No estoy cansada.', 'No me duele.', 'Ya comí.'], L2 = ['Estoy bien.', 'No lloro, hijo.', 'Me sobra.', 'Todo va a', 'estar bien.'];
  L1.forEach((s, i) => X.hand(ctx, s, -255, -280 + i * 120, i ? 50 : 58, (t - t0 - .3 - i * .18) / .3, i ? '#22348a' : '#c8264a'));
  L2.forEach((s, i) => X.hand(ctx, s, 255, -280 + i * 120, 50, (t - t0 - .6 - i * .18) / .3, '#22348a'));
  ctx.restore();
}

const ENV = {
  city: { skyTop: '#3a8aff', skyBot: '#ffd8a0', fog: ['#ffd0a0', 40, 220], hemiSky: '#ffe8c8', hemiGround: '#a86a3a', hemiI: 1.3, sunI: 2.6, sunColor: '#ffd8a8', sunDir: [-.6, .8, .7], exposure: 1.15, tint: '#fff4e8' },
  gossip: { skyTop: '#6a5ab8', skyBot: '#ffa878', fog: ['#e89878', 40, 200], hemiSky: '#ffd0c0', hemiGround: '#6a4a3a', hemiI: 1.1, sunI: 2.0, sunColor: '#ffa070', sunDir: [-.8, .4, .7], exposure: 1.12, tint: '#ffe8e0' },
  home: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff0e0', hemiGround: '#8a6a50', hemiI: 1.2, sunI: 1.5, sunColor: '#fff2dd', sunDir: [.4, .9, .9], exposure: 1.12, tint: '#fff6ee' },
  past: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe0b0', hemiGround: '#7a5a3a', hemiI: 1.1, sunI: 1.3, sunColor: '#ffd8a0', sunDir: [.4, .9, .9], exposure: 1.1, tint: '#fff0dc' },
  night: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#8a9ae0', hemiGround: '#2a2a3a', hemiI: .8, sunI: .8, sunColor: '#b8c8ff', sunDir: [.4, .9, .9], exposure: 1.1, tint: '#e0e4ff' },
  warm: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe0c0', hemiGround: '#8a5a3a', hemiI: 1.3, sunI: 1.7, sunColor: '#ffc890', sunDir: [.4, .9, .9], exposure: 1.15, tint: '#fff0e0' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};

// ===================== SHOTS =====================
// 0 — "En mi ciudad, cada mentira que dices te quita un centímetro de altura." a man lies… and shrinks
const C1 = CUT(1), tMen = T(0, 'mentira'), tCen = T(0, 'centímetro'), tAlt = T(0, 'altura.');
S(0, C1, 'CITY', 'city', (t, lt) => {
  only(CITY, mentiroso, vecina); const shrink = easeOut(tCen - .1, tCen + .5, t);
  mentiroso.set(-.45, 0, 1.2); mentiroso.draw({ face: t > tCen ? 'terror' : t > tMen ? 'cheeky' : 'smug', facing: 1, look: [1, 0], armL: t > tCen ? [150, 20] : [40, 40], armR: [-30, -20], talk: talk(t, tMen - .3, tCen - .2), sticker: t > tCen ? 'sweat' : null, stickerK: 1.3 });
  X.setScale(mentiroso, 1 - .14 * shrink);
  vecina.set(.7, 0, .8); vecina.draw({ face: t > tCen ? 'shock' : 'suspicious', facing: -1, look: [-1, .1], armL: [20, 20], armR: [-20, -20], blink: bl(t, 2), mouthOpen: t > tCen ? 1 : 0 });
  const k = easeOut(0, C1, lt); E.cam(v3(lerp(.6, .2, k), 1.9, lerp(9, 7.6, k)), v3(.1, 1.5, 1), 44, lerp(-3, 0, k) + shake(t, tCen, .25, .3)); lens = { focus: 6.8, blur: 7 };
  fx = (t) => { TK.title(t, ['CADA MENTIRA', 'TE HACE', 'MÁS BAJITO'], tMen - .1, ['#ffffff', '#ffffff', '#ffd23f'], 260, 118);
    if (t > tMen - .2 && t < tCen + .3) X.speech('¡YO NO FUI!', W / 2 - 140, 420, 80, tMen - .2, t, { tail: -1 });
    if (t > tCen - .05) { F.pill('-1 CM', W / 2 + 230, 640, 96, '#e8453c', tCen - .05, t); X.heightChart(110, 560, 1100, lerp(.8, .62, shrink), '', ss(tCen - .1, tCen + .1, t)); } };
});
// 1 — "Por eso aquí nadie miente." three citizens, hand on heart, proud and honest
const C2 = CUT(2), tMie = T(1, 'miente.');
S(C1, C2, 'CITY', 'city', (t, lt) => {
  only(CITY, vecino, alto2, mentiroso); X.setScale(mentiroso, 1);
  [[vecino, -1.0, .6, 'content'], [alto2, .05, .2, 'smile'], [mentiroso, 1.05, .7, 'happy']].forEach(([c, x, z, f], i) => { c.set(x, 0, z); c.draw({ face: f, facing: i === 2 ? -1 : 1, armL: [20, 20], armR: [-50, -110], headTilt: -4, blink: bl(t, i), sticker: 'sparkle', stickerK: backOut(tMie - .1 + i * .08, tMie + .15 + i * .08, t) }); });
  const k = easeOut(0, C2 - C1, lt); E.cam(v3(0, lerp(1.4, 1.7, k), lerp(9.6, 8.6, k)), v3(0, 1.7, .5), 46, 0); lens = { focus: 8.2, blur: 6 };
  fx = (t) => { if (t > tMie - .05) TK.stamp('NADIE MIENTE', W / 2, 330, 110, tMie - .05, t, -.06, '#2a8a4a'); };
}, { hard: true });
// 2 — "Los más altos son los más respetados." two giants stroll by, everyone bows
const C3 = CUT(3), tAlo = T(2, 'altos'), tRes = T(2, 'respetados.');
S(C2, C3, 'CITY', 'city', (t, lt) => {
  only(CITY, alto1, alto2, vecina, mentiroso); const w = easeOut(C2, C3 + .5, t);
  alto1.set(lerp(-2.2, -.6, w), 0, .2); alto1.draw(Object.assign(E.walkPose(t, .8, .5), { face: 'smug', facing: 1, look: [1, -.3], lean: -4, sticker: 'sparkle', stickerK: 1 }));
  alto2.set(lerp(-1.3, .3, w), 0, .9); alto2.draw(Object.assign(E.walkPose(t + .3, .8, .5), { face: 'cool', facing: 1, look: [1, -.2], lean: -4 }));
  vecina.set(1.6, 0, .4); vecina.draw({ face: 'awe', facing: -1, look: [-1, -.6], lean: 28 * ss(tAlo, tAlo + .3, t), armL: [30, 30], armR: [-30, -30] });
  mentiroso.set(2.3, 0, 1.2); X.setScale(mentiroso, .85); mentiroso.draw({ face: 'worried', facing: -1, look: [-1, -.8], lean: 34 * ss(tAlo + .1, tAlo + .4, t), armL: [20, 20], armR: [-20, -20] });
  E.cam(v3(lerp(.6, 1.0, lt), .7, lerp(8.8, 8.2, lt)), v3(.4, 2.1, .5), 46, -2); lens = { focus: 7.6, blur: 5 };
  fx = (t) => { if (t > tRes - .05) F.pill('LOS MÁS RESPETADOS', W / 2, 330, 72, '#8a4aff', tRes - .05, t); };
}, { hard: true });
// 3 — "Mi mamá mide apenas un metro." mom, tiny, carrying two shopping bags; a ruler at 1 m
const C4 = CUT(4), tMam = T(3, 'mamá'), tMet = T(3, 'metro.');
S(C3, C4, 'CITY', 'city', (t, lt) => {
  only(CITY, mama); const w = easeOut(C3, C4 + .3, t);
  mama.set(lerp(-.9, .1, w), 0, 1.6); mama.draw(Object.assign(E.walkPose(t, 1.1, .6), { face: 'smile', facing: 1, look: [.6, -.2], armL: [8, 6], armR: [-8, -6], extra: bags, blink: bl(t, 1) }));
  E.cam(v3(lerp(.7, .5, lt), .85, lerp(5.2, 4.6, lt)), v3(lerp(-.4, .2, w), .65, 1.6), 42, 2); lens = { focus: 3.4, blur: 11 };
  fx = (t) => { if (t > tMam) X.heightChart(130, 520, 1120, ss(tMam, tMet, t) * .5, t > tMet - .1 ? '1 M' : '', 1, '#ff5a8a'); if (t > tMet - .05) F.pill('APENAS UN METRO', W / 2 + 60, 330, 74, '#ff5a8a', tMet - .05, t); };
}, { hard: true });
// 4 — "En el barrio la señalan." neighbours point down at her; she looks at the ground
const C5 = CUT(5), tSen = T(4, 'señalan.');
S(C4, C5, 'CITY', 'gossip', (t, lt) => {
  only(CITY, mama, vecina, vecino, alto1); const p = easeOut(tSen - .4, tSen, t);
  mama.set(0, 0, 1.8); mama.draw({ face: 'sad', facing: 1, look: [0, 1], armL: [8, 6], armR: [-8, -6], extra: bags, headTilt: 6 });
  vecina.set(-1.3, 0, .6); vecina.draw({ face: 'suspicious', facing: 1, look: [1, .8], armL: [lerp(20, 75, p), 0], armR: [-20, -20] });
  vecino.set(1.4, 0, .5); vecino.draw({ face: 'stern', facing: -1, look: [-1, .8], armL: [lerp(20, 80, p), 0], armR: [-20, -20] });
  alto1.set(.3, 0, -.6); alto1.draw({ face: 'smug', facing: -1, look: [-.3, .9], armL: [lerp(20, 50, p), 30], armR: [-20, -20] });
  E.cam(v3(0, lerp(4.2, 3.8, lt), lerp(8.4, 7.6, lt)), v3(0, 1.2, .6), 46, 0); lens = { focus: 6.8, blur: 6 };
  fx = (t) => { E.vignette(.45); };
}, { hard: true });
// 5 — "Dicen que es la mujer más mentirosa del pueblo." whispers, then the stamp lands on her
const C6 = CUT(6), tMtr = T(5, 'mentirosa');
S(C5, C6, 'CITY', 'gossip', (t, lt) => {
  only(CITY, mama, vecina, vecino);
  vecina.set(-.45, 0, .9); vecina.draw({ face: 'cheeky', facing: 1, look: [1, 0], lean: 18, armL: [120, -90], armR: [-20, -20], talk: talk(t, C5, tMtr) });
  vecino.set(.5, 0, .7); vecino.draw({ face: 'shock', facing: -1, look: [-1, 0], armL: [20, 20], armR: [-140, -30], mouthOpen: t > tMtr ? 1 : 0 });
  mama.set(.95, 0, 2.0); mama.draw({ face: 'sad', facing: -1, look: [-.6, .5], armL: [8, 6], armR: [-8, -6], extra: bags, sticker: t > tMtr ? 'tear' : null, stickerK: 1 });
  E.cam(v3(lerp(.6, .8, lt), 1.8, lerp(7.0, 6.4, lt)), v3(.45, 1.4, 1), 44, -3); lens = { focus: 5.0, blur: 8 };
  fx = (t) => { if (t < tMtr) TK.sticker('¡PSST!', W / 2 - 150, 560, 90, '#ffffff', C5 + .1, t, -.1); if (t > tMtr - .05) TK.stamp('MENTIROSA', W / 2, 330, 130, tMtr - .05, t, -.1, '#e0261c'); };
});
// 6 — "Yo crecí con vergüenza de caminar a su lado." the son strides ahead, looking away; she trots behind, smiling up
const C7 = CUT(7), tVer = T(6, 'vergüenza'), tLad = T(6, 'lado.');
S(C6, C7, 'CITY', 'gossip', (t, lt) => {
  only(CITY, hijo, mama); const w = easeOut(C6 - .3, C7 + .4, t);
  hijo.set(lerp(-.2, .9, w), 0, 1.0); hijo.draw(Object.assign(E.walkPose(t, 1.1, .7), { face: 'sad', facing: 1, look: [1, -.4], headTilt: 8, sticker: t > tVer ? 'sweat' : null, stickerK: 1.2 }));
  mama.set(lerp(-1.5, -.5, w), 0, 1.3); mama.draw(Object.assign(E.walkPose(t + .2, 1.6, .7), { face: 'smile', facing: 1, look: [1, -1], extra: bags }));
  E.cam(v3(lerp(-.6, .4, w), 1.3, 7.2), v3(lerp(-.6, .4, w), 1.2, 1.1), 44, 0); lens = { focus: 6, blur: 7 };
  fx = (t) => { if (t > tVer - .05) F.pill('VERGÜENZA', W / 2, 330, 84, '#3a4a8a', tVer - .05, t); };
}, { hard: true });
// 7 — "Hasta que un día encontré su diario." her room: the drawer slides out, a red diary
const C8 = CUT(8), tDia = T(7, 'diario.');
S(C7, C8, 'HM', 'home', (t, lt) => {
  only(HM, hijo); const op = easeOut(C7 + .2, tDia - .3, t); drawer.position.set(-2.6, .86, -2.2 + op * .6); knob.position.set(-2.6, .86, -1.74 + op * .6); diary3.position.set(-2.6, 1.04, -2.2 + op * .6); diary3.visible = t < tDia;
  hijo.set(-1.7, 0, -.9); hijo.draw({ face: t > tDia ? 'shock' : 'think', facing: -1, look: [-1, .6], lean: 18, armL: [20, 20], armR: t > tDia ? [-110, -50] : [-60, -40], extra: t > tDia ? book(0, 0) : null, sticker: t > tDia ? 'exclaim' : null, stickerK: backOut(tDia, tDia + .2, t) });
  E.cam(v3(lerp(.4, 0, lt), 1.9, lerp(3.4, 2.9, lt)), v3(-2.1, 1.2, -1.6), 44, 2); lens = { focus: 3.4, blur: 9 };
  fx = (t) => { if (t > tDia - .05) F.pill('SU DIARIO', W / 2, 330, 86, '#c83a5a', tDia - .05, t); };
}, { hard: true });
// 8 — "Tenía todas sus mentiras anotadas." the diary fills the screen, page after page of handwriting
const C9 = CUT(9);
S(C8, C9, 'HM', 'home', (t, lt) => {
  only(HM, hijo); diary3.visible = false;
  hijo.set(-1.7, 0, -.9); hijo.draw({ face: 'awe', facing: -1, look: [-.5, .7], armL: [60, 40], armR: [-60, -40], extra: book(0, 1) });
  E.cam(v3(-.6, 1.9, 2.4), v3(-1.7, 1.6, -.9), 40, 0); lens = { focus: 2.6, blur: 14 };
  fx = (t) => { ctx.save(); ctx.globalAlpha = .35; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore(); diary(t, C8); };
}, { hard: true });
// 9 — «No tengo hambre, ya comí.» flashback: she slides her plate to her little boy, smiling, her own plate empty
const C10 = CUT(10);
S(C9, C10, 'KT', 'past', (t, lt) => {
  only(KT, mama, nino); sew.visible = false; plates[1].visible = false; X.setScale(mama, 1.6);
  const k = easeOut(C9, C9 + .8, t);
  mama.set(.75, 0, -.1); mama.draw({ face: 'smile', facing: -1, look: [-1, .3], armL: [20, 20], armR: [-70, -60], extra: plate(-k) });
  nino.set(-.75, 0, -.1); nino.draw({ face: t > C9 + .8 ? 'blissful' : 'happy', facing: 1, look: [1, .4], armL: [60, 40], armR: [-30, -20], sticker: t > C9 + .8 ? 'hearts' : null, stickerK: backOut(C9 + .8, C9 + 1, t) });
  E.cam(v3(0, 1.6, lerp(4.6, 4.0, lt)), v3(0, 1.0, -.3), 44, 0); lens = { focus: 4.2, blur: 7 };
  fx = (t) => { TK.sepiaFrame(t, C9, .8); quote('No tengo hambre, ya comí.', t, SEG(9), C10); };
}, { hard: true });
// 10 — «No estoy cansada.» night: she sews under the lamp, eyes drooping, the clock at 2
const C11 = CUT(11);
S(C10, C11, 'KT', 'night', (t, lt) => {
  only(KT, mama); sew.visible = true; plates.forEach(p => p.visible = false); X.setScale(mama, 1.4); lampK.intensity = 12;
  mama.set(.1, 0, -.15); mama.draw(Object.assign({}, E.POSES.sit, { face: 'sleep', facing: 1, look: [.5, .5], armL: [70, 40], armR: [-50, -70], extra: needle(t), headTilt: 8 + Math.sin(t * 2) * 6, sticker: 'sweat', stickerK: 1 }));
  E.cam(v3(lerp(.8, .5, lt), 1.5, lerp(3.4, 3.0, lt)), v3(.2, 1.0, -.4), 42, 2); lens = { focus: 3.2, blur: 10 };
  fx = (t) => { TK.sepiaFrame(t, C10, .8); quote('No estoy cansada.', t, SEG(10), C11); SPK_clock(W - 170, 620, 90, t); X.zzz(W / 2 + 140, 760, t, .7, .8); };
}, { hard: true });
function SPK_clock(x, y, r, t) { ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r * .45, -r * .3); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(t * 2) * r * .7, -Math.cos(t * 2) * r * .7); ctx.stroke(); TK.text(ctx, '2 AM', 0, r + 50, 46, '#ffffff', { stroke: 9 }); ctx.restore(); }
// 11 — «Todo va a estar bien, hijo.» rain on the window, the boy crying; she hugs him, smiling through a tear
const C12 = CUT(12), tHij = T(11, 'hijo.»');
S(C11, C12, 'KT', 'night', (t, lt) => {
  only(KT, mama, nino); sew.visible = false; X.setScale(mama, 1.25); lampK.intensity = 7;
  mama.set(.25, 0, .3); mama.draw({ face: 'smile', facing: -1, look: [-1, .3], armL: [20, 20], armR: [-120, -60], sticker: 'tear', stickerK: 1, headTilt: -6 });
  nino.set(-.2, 0, .45); nino.draw({ face: 'crying', facing: 1, look: [1, 0], armL: [110, 40], armR: [-20, -20], sticker: 'tear', stickerK: 1 });
  E.cam(v3(0, 1.2, lerp(3.2, 2.7, lt)), v3(0, .85, .3), 42, 0); lens = { focus: 2.6, blur: 9 };
  fx = (t) => { TK.sepiaFrame(t, C11, .8); quote('Todo va a estar bien, hijo.', t, SEG(11), C12); ctx.save(); ctx.globalAlpha = .35; ctx.strokeStyle = '#cfe8ff'; ctx.lineWidth = 3; for (let i = 0; i < 40; i++) { E.srand(i * 7); const x = E.rr(0, W), y = (E.rr(0, H) + t * 1600) % H; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 10, y + 50); ctx.stroke(); } ctx.restore(); };
}, { hard: true });
// 12 — "Cada centímetro que perdió… lo perdió por mí." today: he kneels to her height and holds her
const tPer = T(12, 'perdió…'), tMi = T(12, 'mí.');
S(C12, END, 'HM', 'warm', (t, lt) => {
  only(HM, hijo, mama); X.setScale(mama, 1); diary3.visible = false; drawer.position.set(-2.6, .86, -1.6); knob.position.set(-2.6, .86, -1.14);
  const kn = easeOut(C12, tPer, t);
  hijo.set(-.35, 0, .2); hijo.draw({ face: t > tMi ? 'crying' : 'sad', facing: 1, look: [1, .3], armL: [lerp(20, 105, kn), lerp(10, 40, kn)], armR: [-20, -10], legL: [lerp(6, 90, kn), lerp(0, -100, kn)], legR: [lerp(-6, 80, kn), lerp(0, -95, kn)], bob: -kn * 1.4, sticker: 'tear', stickerK: 1 });
  mama.set(.35, 0, .35); mama.draw({ face: t > tMi ? 'blissful' : 'shock', facing: -1, look: [-1, -.2], armL: [20, 20], armR: [-lerp(10, 130, kn), -30], sticker: t > tMi ? 'hearts' : null, stickerK: backOut(tMi, tMi + .3, t) });
  const k = easeOut(0, END - C12, lt); E.cam(v3(lerp(.6, .1, k), 1.1, lerp(4.4, 3.4, k)), v3(0, .8, .3), 42, 0); lens = { focus: 3.4, blur: 9 };
  fx = (t) => { X.rays(t, ss(C12, C12 + .6, t), W * .2, -80); X.heightChart(110, 560, 1100, .5, '1 M', ss(C12, C12 + .3, t) * (1 - ss(tPer + .5, tPer + .8, t)), '#ff5a8a');
    if (t > tMi - .05) F.pill('LO PERDIÓ POR MÍ', W / 2, 330, 80, '#ff5a8a', tMi - .05, t); TK.blackout(ss(END - .45, END, t)); };
}, { hard: true });

E.run({
  duration: END, sets: { CITY, HM, KT }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, 0), 22); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.2, push: .05, kick: .14 }, xfade: 4 / 30,
});
