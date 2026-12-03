// EL MENSAJE QUE RECIBIÓ TODA LA HUMANIDAD — cartoon 3D. Morning street, every phone buzzes, flags, the warning,
// cancelled flights, a silent observatory, and a night crowd lit by something in the sky.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
const { WD, T, CUT, SEG, END } = await K.timing('mensaje');

// ---------- sets ----------
const D = TK.city({ seed: 3, tall: 28 }); const DAY = D.G;
const N = TK.city({ seed: 3, tall: 28, lit: true }); const NIGHT = N.G;
const flag = TK.board(600, 400, 3.6, null); flag.position.set(0, 2.4, -3.6); DAY.add(flag);
{ const p = L.pmesh(new THREE.CylinderGeometry(.05, .06, 4.6, 8), L.paint('#d8d8d8', 'metal')); p.position.set(-1.85, 2.3, -3.6); DAY.add(p); }
const FLAGS = {
  co: (g) => { g.fillStyle = '#fcd116'; g.fillRect(0, 0, 600, 200); g.fillStyle = '#003893'; g.fillRect(0, 200, 600, 100); g.fillStyle = '#ce1126'; g.fillRect(0, 300, 600, 100); },
  jp: (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 600, 400); g.fillStyle = '#bc002d'; g.beginPath(); g.arc(300, 200, 120, 0, 7); g.fill(); },
  us: (g) => { for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#b22234'; g.fillRect(0, i * 400 / 13, 600, 400 / 13 + 1); } g.fillStyle = '#3c3b6e'; g.fillRect(0, 0, 260, 215); g.fillStyle = '#fff'; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { g.beginPath(); g.arc(24 + c * 42, 22 + r * 42, 8, 0, 7); g.fill(); } },
};
let flagNow = '';
function setFlag(k, t) { const { g, t: tx } = flag.userData; if (flagNow !== k) { FLAGS[k](g); g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, 586, 386); flagNow = k; tx.needsUpdate = true; } flag.rotation.y = Math.sin(t * 2) * .05; }
// observatory on a hill at dusk
const OB = new THREE.Group();
OB.add(L.terrain(500, 120, '#5c8a52', 2, 'grass', { flatR: 10, freq: .03, scale: .4 }));
const hill = L.rockMass(14, '#6a9a5a', 'grass', { sy: .45, seed: 3, scale: .1, rough: .3 }); hill.position.set(0, -2, -6); OB.add(hill);
const obs = new THREE.Group(); obs.position.set(0, 3.8, -6); OB.add(obs);
{ const base = L.pmesh(new THREE.CylinderGeometry(2.6, 2.8, 3, 32), L.paint('#eef0f4', 'plaster', { scale: .6 })); base.position.y = 1.5; obs.add(base);
  const dome = L.pmesh(new THREE.SphereGeometry(2.7, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), L.paint('#d6dbe4', 'metal', { rough: .4 })); dome.position.y = 3; obs.add(dome);
  const door = L.pbox(1, 1.8, .1, '#5a6a7a', 'metal'); door.position.set(0, .9, 2.75); obs.add(door); }
const slit = L.pbox(1.0, 2.9, .3, '#1a2030', 'metal'); slit.position.set(0, 4.3, 2.1); slit.rotation.x = -.6; obs.add(slit);
const scope = L.pmesh(new THREE.CylinderGeometry(.35, .45, 3.4, 16), L.paint('#f4f4f4', 'metal')); scope.position.set(0, 4.6, 1.4); scope.rotation.x = -.8; obs.add(scope);
for (let i = 0; i < 6; i++) { const tr = TK.tree(1.1, i); tr.position.set(-9 + i * 3.6, 0, -1 - (i % 2) * 3); OB.add(tr); }

// ---------- cast ----------
const sofia = new Toon({ shirt: '#ff7a5a', pants: '#2e3c64', hair: { color: '#2a1a14', style: 'bun' }, hairPin: '#ffd23f', pattern: 'stripes', patternColor: '#ffa88a', seed: 5 });
const leo = new Toon({ shirt: '#3fb3a0', pants: '#3a3340', hair: { color: '#5a3a24', style: 'spiky' }, seed: 2 });
const don = new Toon({ shirt: '#6a5fc4', pants: '#3a3138', hat: 'flatcap', hatColor: '#4a4a52', hair: { color: '#e8e8e8', style: 'side' }, seed: 9 });
const kid = new Toon({ shirt: '#f2c230', pants: '#4a3b30', hair: { color: '#2a2024', style: 'bowl' }, seed: 4, build: 'kid' });
const colo = new Toon({ shirt: '#fcd116', pants: '#003893', hair: { color: '#1e1a1c', style: 'side' }, seed: 12 });
const japo = new Toon({ shirt: '#2f4f8a', pants: '#2a2a30', collar: '#ffffff', tie: '#bc002d', hair: { color: '#141216', style: 'bowl' }, seed: 13 });
const usa = new Toon({ shirt: '#d8323c', pants: '#3a5a9a', hat: 'cap', hatColor: '#1e2a5a', seed: 14 });
const cast = [sofia, leo, don, kid, colo, japo, usa];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const ph = (side = 1, glow = false) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y - 24); g.fillStyle = '#16141c'; g.beginPath(); g.roundRect(-20, -38, 40, 70, 9); g.fill(); g.fillStyle = glow ? '#ff5a5a' : '#8fd8ff'; g.beginPath(); g.roundRect(-15, -32, 30, 56, 5); g.fill(); g.restore(); };
const cup = (g, J) => { const [x, y] = J.arms[1][2]; g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 22, y - 50); g.lineTo(x + 22, y - 50); g.lineTo(x + 16, y + 10); g.lineTo(x - 16, y + 10); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#a0603a'; g.fillRect(x - 21, y - 34, 42, 16); };
const reading = { armL: [150, 40], armR: [-12, -20], look: [.4, .8] };

const ENV = {
  morning: { skyTop: '#5aa0f0', skyBot: '#ffe0b8', fog: ['#f2d8bc', 60, 300], hemiSky: '#ffe8d0', hemiGround: '#8a7a6a', hemiI: 1.25, sunI: 2.8, sunColor: '#ffe0b0', sunDir: [-.9, .6, .7], exposure: 1.0, tint: '#fff2e2' },
  day: { skyTop: '#3a8ee6', skyBot: '#d8ecff', fog: ['#cfe6f5', 60, 300], hemiSky: '#cfe4ff', hemiGround: '#8a8a7a', hemiI: 1.2, sunI: 2.9, sunColor: '#fff0d4', sunDir: [-.6, 1, .8], exposure: 1.0, tint: '#fff6ea' },
  dusk: { skyTop: '#3a3a8a', skyBot: '#ff9a6a', fog: ['#e08a7a', 60, 360], hemiSky: '#ffc8b0', hemiGround: '#4a4a5a', hemiI: 1.1, sunI: 1.8, sunColor: '#ff9a60', sunDir: [-.9, .3, .5], exposure: 1.0, tint: '#ffd8c8' },
  night: { skyTop: '#060a1e', skyBot: '#1c2550', fog: ['#141a38', 40, 260], hemiSky: '#6070b0', hemiGround: '#20202a', hemiI: .8, sunI: .6, sunColor: '#90a8ff', sunDir: [.3, .9, .6], stars: true, exposure: 1.1, tint: '#b8c4ee' },
  glow: { skyTop: '#062a1e', skyBot: '#2aa86a', fog: ['#145a3a', 40, 260], hemiSky: '#7dffb0', hemiGround: '#103020', hemiI: 1.3, sunI: 1.6, sunColor: '#8affb8', sunDir: [0, 1, .6], exposure: 1.1, tint: '#b8ffcc' },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update });
let lens = {}, fx = () => {};
const bzz = (t, t0) => (t > t0 ? Math.sin(t * 90) * .05 * Math.exp(-(t - t0) * 3) : 0);

// A — HOOK: a giant phone buzzes over a street where everybody froze
const A2 = CUT(1);
S(0, A2, 'DAY', 'morning', (t, lt) => {
  only(DAY, sofia, leo, don); flag.visible = false;
  sofia.set(-.2, 0, 1.2); sofia.draw(Object.assign({ face: 'shock', extra: ph(1, true), blink: false }, reading));
  leo.set(-2.4, 0, -1.4); leo.draw(Object.assign({ face: 'scared', facing: 1, extra: ph(1, true) }, reading));
  don.set(2.2, 0, -.8); don.draw(Object.assign({ face: 'shock', facing: -1, extra: ph(1, true) }, reading));
  E.cam(v3(0, 1.6, 7.4 - lt * .5), v3(0, 1.3, 0), 44, shake(t, 0, 1.5, .5));
  lens = { focus: 6.4, blur: 7 };
  fx = (t) => {
    TK.phone(W / 2 + 230, 820, 260, (g, w, h) => { g.fillStyle = '#1a0a0e'; g.fillRect(0, 0, w, h); g.fillStyle = '#e0261c'; g.fillRect(0, 0, w, 120); TK.text(g, 'ALERTA', w / 2, 64, 56, '#fff'); TK.text(g, 'MUNDIAL', w / 2, h * .42, 58, '#ff5a5a'); TK.text(g, '1 mensaje', w / 2, h * .58, 36, '#ddd', { weight: 700 }); },
      { rot: bzz(t, 0) * 2 + .12, scale: backOut(0, .3, t) * (1 - ss(A2 - .25, A2, t)) });
    TK.title(t, ['EL MENSAJE QUE', 'RECIBIÓ TODA', 'LA HUMANIDAD'], A2, ['#ffffff', '#ffd23f', '#ff6a5a'], 240, 104);
    if (t < .2) E.flash(1 - t * 5);
  };
});
// B1 — "Son las 8 de la mañana y, de repente,": Sofía walks with her coffee
const tTodos = T(1, 'todos'), tTel = T(1, 'teléfonos'), C2 = CUT(2);
S(A2, tTodos - .1, 'DAY', 'morning', (t, lt) => {
  only(DAY, sofia, leo, don, kid); flag.visible = false;
  const x = -2 + lt * .9; sofia.set(x, 0, 1.4); sofia.draw(Object.assign(E.walkPose(t, 1.1), { face: 'content', facing: 1, armL: [60, 80], extra: cup, blink: E.blinkAt(t) }));
  leo.set(x + 3.5 - lt * 1.1, 0, -1.2); leo.draw(Object.assign(E.walkPose(t + .4, 1.2), { face: 'smile', facing: -1 }));
  don.set(x - 3 + lt * 1.0, 0, -2.6); don.draw(Object.assign(E.walkPose(t + .8, 1), { face: 'neutral', facing: 1 }));
  kid.set(x + 1.6, 0, -.4); kid.draw(Object.assign(E.walkPose(t + .2, 1.4), { face: 'happy', facing: 1 }));
  E.cam(v3(x + .4, 1.5, 6.6), v3(x + .4, 1.25, 0), 44, 0);
  lens = { focus: 5.2, blur: 7 };
  fx = (t) => { TK.sticker('8:00 AM', W / 2, 330, 120, '#ffd23f', A2 + .1, t, -.04); };
});
// B2 — "...todos los teléfonos del planeta reciben exactamente el mismo mensaje": everyone stops, every phone buzzes
S(tTodos - .1, C2, 'DAY', 'morning', (t, lt) => {
  only(DAY, sofia, leo, don, kid); flag.visible = false;
  const x = -2 + (tTodos - .1 - A2) * .9;
  const ppl = [[sofia, x, 1.4, 1, 0], [kid, x + 1.6, -.4, 1, .25], [leo, x + 3.5 - (tTodos - A2) * 1.1, -1.2, -1, .45], [don, x - 3 + (tTodos - A2), -2.6, 1, .65]];
  ppl.forEach(([c, px, pz, f, d]) => { const on = t > tTel + d - .3; c.set(px + bzz(t, tTel + d - .3) * .4, 0, pz); c.draw(on ? Object.assign({ face: 'awe', facing: f, extra: ph(1, true) }, reading) : { face: 'smile', facing: f }); });
  const k = sss(0, C2 - tTodos, lt);
  E.cam(v3(x + .6, lerp(1.5, 3.2, k), lerp(6.6, 10.5, k)), v3(x + .4, lerp(1.25, 1.2, k), -.6), 44, 0);
  lens = { focus: lerp(5.2, 10, k), blur: lerp(7, 3, k) };
  fx = (t) => { ppl.forEach(([c, px, pz, f, d]) => { const t0 = tTel + d - .2; if (t > t0) { const [sx, sy] = TK.toScreen(px, c === kid ? 1.7 : 2.5, pz); TK.notif(sx, sy - 40, backOut(t0, t0 + .25, t) * .8); } }); };
});
// C — "No importa si estás en Colombia, Japón o Estados Unidos." quick cuts with flags
const tCo = T(2, 'Colombia'), tJa = T(2, 'Japón'), tUs = T(2, 'Estados'), C3 = CUT(3);
S(C2, C3, 'DAY', 'day', (t, lt) => {
  const k = t < tJa - .12 ? 'co' : t < tUs - .12 ? 'jp' : 'us', who = { co: colo, jp: japo, us: usa }[k], t0 = { co: C2, jp: tJa - .12, us: tUs - .12 }[k];
  only(DAY, who); flag.visible = true; setFlag(k, t);
  who.set(.3, 0, .2); who.draw(Object.assign({ face: 'awe', facing: -1, extra: ph(1, true), blink: E.blinkAt(t, 3) }, reading));
  const z = t - t0;
  E.cam(v3(.5 - z * .2, 1.6, 4.6 - z * .4), v3(.2, 1.35, -.6), 42, (k === 'jp' ? 3 : -3) + shake(t, t0, .8, .3));
  lens = { focus: 4.4, blur: 9 };
  fx = (t) => { const name = { co: 'COLOMBIA', jp: 'JAPÓN', us: 'EE. UU.' }[k], col = { co: '#ffd23f', jp: '#ff5a6a', us: '#7fb4ff' }[k]; TK.sticker(name, W / 2, 330, 120, col, t0 + .05, t, -.04); if (z < .12) E.flash(.5 - z * 4); };
});
// D — "Todos leen una sola frase:" close-up, phone light on her face
const C4 = CUT(4);
S(C3, C4, 'DAY', 'day', (t, lt) => {
  only(DAY, sofia); flag.visible = false;
  sofia.set(0, 0, 0); sofia.draw(Object.assign({ face: 'think', facing: 1, extra: ph(1, true), blink: E.blinkAt(t, 2) }, reading));
  E.cam(v3(.3, 1.55, 3.6 - lt * .5), v3(.1, 1.35, -.2), 40, 0);
  lens = { focus: 3.4, blur: 12 };
  fx = (t) => { TK.phone(W / 2, lerp(2300, 1500, easeOut(C3, C4, t)), 360, (g, w, h) => { g.fillStyle = '#1a0a0e'; g.fillRect(0, 0, w, h); TK.text(g, '. . .', w / 2, h * .3, 70, '#ff5a5a'); }, { rot: -.08 }); };
});
// E — «No miren al cielo esta noche». full-screen message, glitch
const C5 = CUT(5), tNo = T(4, 'No');
S(C4, C5, 'DAY', 'day', (t, lt) => {
  only(DAY, sofia); flag.visible = false;
  sofia.set(0, 0, 0); sofia.draw(Object.assign({ face: 'shock', facing: 1, extra: ph(1, true) }, reading));
  E.cam(v3(.3, 1.6, 3.2), v3(.1, 1.4, -.2), 40, shake(t, tNo, 1, .4));
  lens = { focus: 3.2, blur: 14 };
  fx = (t) => {
    const wds = ['NO', 'MIREN', 'AL', 'CIELO', 'ESTA', 'NOCHE'];
    TK.phone(W / 2, 900, 600, (g, w, h) => {
      g.fillStyle = '#12070a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e0261c'; g.fillRect(0, 0, w, 150); TK.text(g, '⚠ ALERTA', w / 2, 80, 70, '#fff');
      wds.forEach((s, i) => { const ti = WD.filter(x => x.seg === 4)[i].s; if (t > ti - .03) TK.text(g, s, w / 2, 330 + i * 120, 110 * backOut(ti - .03, ti + .15, t), i === 3 ? '#ff4a4a' : '#ffffff'); });
    }, { scale: backOut(C4, C4 + .25, t), rot: Math.sin(t * 40) * .008 });
    if (t > tNo && t < tNo + .2) E.glitch(t, .8);
  };
});
// F — "Al principio, muchos creen que es una broma." laughing
const C6 = CUT(6), tBro = T(5, 'broma');
S(C5, C6, 'DAY', 'day', (t, lt) => {
  only(DAY, sofia, leo, kid); flag.visible = false;
  const laugh = t > T(5, 'creen'); const hop = laugh ? Math.abs(Math.sin(t * 9)) * .3 : 0;
  sofia.set(-.9, 0, .4); sofia.draw({ face: laugh ? 'grin' : 'smug', facing: 1, armL: [150, 40], armR: [-60, -80], extra: ph(1), bob: hop, blink: E.blinkAt(t, 1) });
  leo.set(1.0, 0, .1); leo.draw({ face: laugh ? 'happy' : 'smile', facing: -1, armL: laugh ? [110, 0] : [20, 10], armR: [-40, -100], bob: hop * .8, mouthOpen: laugh ? .8 : 0 });
  kid.set(2.4, 0, -1.2); kid.draw({ face: laugh ? 'grin' : 'smile', facing: -1, armL: [150, 10], armR: [-150, -10], bob: hop });
  const k = easeOut(0, 1.4, lt);
  E.cam(v3(lerp(.9, .7, k), 1.6, lerp(7.6, 6.8, k)), v3(.7, 1.15, -.4), 42, 0);
  lens = { focus: 5.6, blur: 8 };
  fx = (t) => { if (laugh) { TK.sticker('JAJA', W / 2 - 230, 520, 120, '#ffd23f', T(5, 'creen'), t, -.15); TK.sticker('JAJA', W / 2 + 240, 430, 100, '#7fe3ff', T(5, 'creen') + .3, t, .12); } };
});
// G1 — "Pero los gobiernos empiezan a cancelar vuelos": departures board, CANCELADO stamps
const tObs = T(6, 'observatorios'), tCanc = T(6, 'cancelar'), C7 = CUT(7);
S(C6, tObs - .15, 'DAY', 'day', (t, lt) => {
  only(DAY, sofia, leo); flag.visible = false;
  sofia.set(-.6, 0, .4); sofia.draw({ face: 'worried', facing: 1, look: [.3, -1], armL: [20, 10], armR: [-10, -10], blink: E.blinkAt(t, 2) });
  leo.set(.9, 0, .1); leo.draw({ face: 'scared', facing: -1, look: [-.3, -1], armL: [40, 100], armR: [-20, -10] });
  E.cam(v3(.2, 1.5, 6.4 - lt * .2), v3(.2, 1.35, 0), 42, 0);
  lens = { focus: 5.6, blur: 12 };
  fx = (t) => {
    ctx.save(); ctx.translate(W / 2, 560); E.roundRect(-460, -280, 920, 560, 30); ctx.fillStyle = '#14161e'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
    TK.text(ctx, 'SALIDAS', 0, -220, 64, '#ffd23f'); const rows = [['BOGOTÁ', '08:40'], ['TOKIO', '09:15'], ['NUEVA YORK', '09:50'], ['MADRID', '10:20']];
    rows.forEach(([c, h], i) => { const y = -120 + i * 100; TK.text(ctx, h, -380, y, 44, '#e8e8e8', { align: 'left' }); TK.text(ctx, c, -220, y, 44, '#e8e8e8', { align: 'left' }); const t0 = tCanc + i * .22; if (t > t0) TK.stamp('CANCELADO', 260, y, 40, t0, t, -.06); });
    ctx.restore();
  };
});
// G2 — "...y los observatorios dejan de transmitir": the dome closes, signal lost
S(tObs - .15, C7, 'OB', 'dusk', (t, lt) => {
  only(OB);
  const close = ss(T(6, 'dejan') - .2, T(6, 'transmitir') + .3, t); slit.rotation.x = lerp(-.6, 0, close); slit.position.z = lerp(2.1, 2.62, close); scope.visible = close < .5;
  E.cam(v3(lerp(6, 4, lt / (C7 - tObs)), 3.5, 12 - lt * .6), v3(0, 6.2, -6), 44, 0);
  lens = { focus: 14, blur: 3 };
  fx = (t) => { if (t > T(6, 'dejan')) { const t0 = T(6, 'dejan'); ctx.save(); ctx.translate(W / 2, 470); ctx.scale(backOut(t0, t0 + .2, t), backOut(t0, t0 + .2, t)); E.roundRect(-300, -180, 600, 360, 30); ctx.fillStyle = '#222'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
    ctx.save(); E.roundRect(-270, -150, 540, 300, 18); ctx.clip(); E.srand(Math.floor(t * 30)); for (let i = 0; i < 900; i++) { const v = Math.floor(E.rr(40, 230)); ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(E.rr(-270, 270), E.rr(-150, 150), 9, 6); } ctx.restore();
    E.roundRect(-210, -46, 420, 92, 20); ctx.fillStyle = '#e0261c'; ctx.fill(); TK.text(ctx, 'SIN SEÑAL', 0, 2, 56, '#fff'); ctx.restore(); } };
});
// H — night: the crowd looks up while the sky turns green
const tNoche = T(7, 'noche'), tDesc = T(7, 'descubren'), C8 = CUT(8);
S(C7, C8, 'NIGHT', 'night', (t, lt) => {
  only(NIGHT, sofia, leo, don, kid);
  const up = ss(tNoche, tDesc, t);
  const crowd = [[sofia, -.4, .8, 1], [leo, 1.2, -.4, -1], [don, -2, -1.4, 1], [kid, .5, 1.6, -1]];
  crowd.forEach(([c, x, z, f], i) => { c.set(x, 0, z); c.draw({ face: up > .5 ? 'awe' : 'worried', facing: f, look: [0, -1], headTilt: -10 * up * f, armL: up > .7 && i % 2 ? [150, 30] : [20, 10], armR: [-12, -20], blink: up < .3 && E.blinkAt(t, i) }); });
  const k = sss(0, C8 - C7, lt);
  E.cam(v3(lerp(.4, .2, k), lerp(1.2, .6, k), lerp(7.4, 5.2, k)), v3(0, lerp(1.4, 2.4, k), 0), lerp(44, 50, k), 0);
  lens = { focus: 5.4, blur: 6, lift: up > 0 ? '#001a0a' : '#000000' };
  E.hemi.color.lerp(new THREE.Color('#7dffb0'), up * .8); E.hemi.intensity = lerp(.8, 1.4, up);
  fx = (t) => { ctx.save(); ctx.globalCompositeOperation = 'screen'; const gr = ctx.createLinearGradient(0, 0, 0, H * .6); gr.addColorStop(0, `rgba(80,255,150,${.55 * up})`); gr.addColorStop(1, 'rgba(80,255,150,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.restore(); if (t > tDesc && t < tDesc + .2) E.flash(.5, '160,255,190'); };
});
// I — "¿Qué crees que había en el cielo?" faces lit green, giant question mark, the sky stays off-screen
S(C8, END, 'NIGHT', 'glow', (t, lt) => {
  only(NIGHT, sofia, leo);
  sofia.set(-.55, 0, 0); sofia.draw({ face: 'shock', facing: 1, look: [.2, -1], headTilt: -10, armL: [20, 10], armR: [-12, -20], mouthOpen: .6 });
  leo.set(.75, 0, -.4); leo.draw({ face: 'scared', facing: -1, look: [-.2, -1], headTilt: 8, armL: [30, 100], armR: [-30, -100] });
  E.cam(v3(.1, 1.35, 4.6 - lt * .4), v3(.1, 1.25, -.2), 42, rumble(t));
  lens = { focus: 4.2, blur: 10, lift: '#002210' };
  fx = (t) => { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(80,255,150,${.25 + .1 * Math.sin(t * 6)})`; ctx.fillRect(0, 0, W, 520); ctx.restore(); TK.sticker('?', W / 2, 380, 300, '#7dffb0', T(8, 'cielo') - .1, t, .08); };
});
function rumble(t) { return E.rumble(t, 1.2); }

E.run({
  duration: END, sets: { DAY, NIGHT, OB }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, 0), 26); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.3); if (t > END - .35) E.flash((t - (END - .35)) / .35, '0,0,0'); },
  caption: (t) => L.drawWord(WD, t, 1215),
});
