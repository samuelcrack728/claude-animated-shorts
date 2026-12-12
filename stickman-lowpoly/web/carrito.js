// GANÓ LA CARRERA YENDO MÁS LENTO QUE TODOS — guion del usuario, cartoon 3D, grado cine, 60 fps, narrador Jorge, ~41 s.
// Escenario: salida en una calle de ciudad colonial (TK.city kind 'colonial'); la pista en las afueras con una curva,
// atajo de hierba por dentro y arena de una obra en la curva. Mateo (11 años) y su carrito de tablas viejas contra tres
// carritos nuevos; él se mete a la hierba, todos se ríen, los nuevos patinan en la arena y él cruza la meta solo.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as HK from './histkit.js';
import * as I from './ifkit.js';
import * as N from './natkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
L.cine({ sat: 1.34, contrast: .4, split: 1, grain: .05, ca: 1.4 });
const { T, CUT, SEG, END, WD } = await K.timing('carrito');

// =============== COLONIAL STREET (start line) ===============
const CT = TK.city({ kind: 'colonial', seed: 11 }); const ST = CT.G;
const startB = N.banner('SALIDA', 9.4, { bg: '#2a6ad8' }); startB.position.set(1.2, 0, 0); startB.rotation.y = Math.PI / 2; ST.add(startB);
const crowdS = HK.miniCrowd([...Array(30)].map((_, i) => [-14 + (i % 15) * 1.1, i < 15 ? -4.6 : 4.6]), 5); ST.add(crowdS);

// =============== TRACK (edge of town): straight along +x, curve (R=12) to -z, straight to the finish ===============
const PI_ = new THREE.Group(); const RC = 12, ZC = -12;
PI_.add(L.terrain(300, 80, '#6aaa3a', .25, 'grass', { scale: .4, flatR: 40, freq: .03, seed: 3 }));
const asph = L.paint('#4a4d55', 'gravel', { scale: .5, rough: .7 });
{ const a = L.pmesh(new THREE.PlaneGeometry(44, 4.4), asph, false); a.rotation.x = -Math.PI / 2; a.position.set(-22, .03, 0); PI_.add(a);
  const c = L.pmesh(new THREE.RingGeometry(RC - 2.2, RC + 2.2, 48, 1, -Math.PI / 2, Math.PI / 2), asph, false); c.rotation.x = -Math.PI / 2; c.position.set(0, .03, ZC); PI_.add(c);
  const b = L.pmesh(new THREE.PlaneGeometry(4.4, 40), asph, false); b.rotation.x = -Math.PI / 2; b.position.set(RC, .03, ZC - 20); PI_.add(b);
  for (let x = -42; x < 0; x += 3) { const d = L.pbox(1.4, .02, .15, '#f4efe0', 'grain'); d.position.set(x, .05, 0); PI_.add(d); }
  for (const s of [-1, 1]) { const k = L.pmesh(new THREE.BoxGeometry(44, .18, .25), L.paint('#ffffff', 'grain')); k.position.set(-22, .09, s * 2.3); PI_.add(k); for (let x = -44; x < 0; x += 2) { const r = L.pbox(1, .19, .26, '#e8263a', 'grain'); r.position.set(x + .5, .095, s * 2.3); PI_.add(r); } } }
const sand = L.pmesh(new THREE.RingGeometry(RC - 2.25, RC + 2.25, 40, 1, -Math.PI / 2 + .35, Math.PI / 2 - .7), L.paint('#e8c878', 'sand', { scale: 1 }), false); sand.rotation.x = -Math.PI / 2; sand.position.set(0, .06, ZC); PI_.add(sand);
const sandPile = L.pmesh(new THREE.ConeGeometry(2.2, 1.6, 24), L.paint('#e0b868', 'sand', { scale: 1 })); sandPile.position.set(5, .8, -6.8); PI_.add(sandPile);
const cones = []; for (let i = 0; i < 5; i++) { const c = new THREE.Group(); const cn = L.pmesh(new THREE.ConeGeometry(.22, .6, 16), L.paint('#ff7a1a', 'grain')); cn.position.y = .3; c.add(cn); const st = L.pmesh(new THREE.CylinderGeometry(.15, .17, .1, 16), L.paint('#ffffff', 'grain')); st.position.y = .32; c.add(st); const a = -Math.PI / 2 + .4 + i * .2; c.position.set(Math.cos(a) * (RC + 2.8), 0, ZC - Math.sin(a) * (RC + 2.8)); PI_.add(c); cones.push(c); }
const obra = TK.board(300, 200, 1.4, (g, w, h) => { g.fillStyle = '#ffc23a'; g.fillRect(0, 0, w, h); for (let i = -2; i < 8; i++) { g.fillStyle = '#111'; g.beginPath(); g.moveTo(i * 50, h); g.lineTo(i * 50 + 25, h); g.lineTo(i * 50 + 85, h - 60); g.lineTo(i * 50 + 60, h - 60); g.fill(); } TK.text(g, 'OBRA', w / 2, 70, 90, INK); });
obra.position.set(9.6, 1.3, .8); obra.rotation.y = .43; PI_.add(obra); { const p = L.pbox(.1, 1, .1, '#444', 'metal'); p.position.set(9.6, .5, .8); PI_.add(p); }
const finishB = N.banner('META', 6.4, { bg: '#e8263a' }); finishB.position.set(RC, 0, -34); PI_.add(finishB);
const crowdF = HK.miniCrowd([...Array(24)].map((_, i) => [RC + (i < 12 ? -3.6 : 3.6) + (i % 2) * .5, -30 - (i % 12) * .7]), 8); PI_.add(crowdF);
const hayB = []; for (let i = 0; i < 4; i++) { const h = N.hay(.8); const a = -Math.PI / 2 + .5 + i * .22; h.position.set(Math.cos(a) * (RC + 3.4), 0, ZC - Math.sin(a) * (RC + 3.4)); h.rotation.y = a; PI_.add(h); hayB.push(h); }
E.srand(21); for (let i = 0; i < 30; i++) { const x = E.rr(-60, 60), z = E.rr(-70, 30); if (Math.abs(z) < 4 && x < 2) continue; if (Math.hypot(x, z - ZC) < 16 && x > -2) continue; if (Math.abs(x - RC) < 5 && z < -10) continue; const t = TK.tree(E.rr(1.4, 2.2), i); t.position.set(x, 0, z); PI_.add(t); }
{ const cols = ['#f4c430', '#e86a4a', '#5ab0d8', '#f4f0e6', '#7ac06a']; for (let i = 0; i < 9; i++) { const h = TK.house(E.rr(3, 5), 3, cols[i % 5], '#b84a2a', 0, { h: E.rr(2.4, 3.6) }); h.position.set(-50 + i * 7, 0, -58); PI_.add(h); } }
const path = (s) => { if (s < 40) return [-40 + s, 0]; if (s < 40 + RC * Math.PI / 2) { const th = -Math.PI / 2 + (s - 40) / RC; return [RC * Math.cos(th), ZC - RC * Math.sin(th)]; } return [RC, ZC - (s - 40 - RC * Math.PI / 2)]; };
const mpath = (s) => { if (s < 34) return [-40 + s, 0]; const a = [-6, 0], b = [RC - .4, -24], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s < 34 + l) { const k = (s - 34) / l; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; } return [RC - .4, -24 - (s - 34 - l)]; };
const S_CURVE = 40, S_FIN = 40 + RC * Math.PI / 2 + 22, M_FIN = 34 + Math.hypot(RC + 5.6, 24) + 10;

// =============== karts + cast ===============
const mateo = new Toon({ shirt: '#3fa85a', pants: '#3a4a6a', hat: 'cap', hatColor: '#e8453c', hair: { color: '#3a2214', style: 'spiky' }, build: 'kid', seed: 8 });
const rivals = [
  new Toon({ shirt: '#e8263a', pants: '#2a2a3a', hat: 'helmet', hatColor: '#e8263a', hair: { color: '#ffd23f', style: 'bowl' }, build: 'kid', seed: 2 }),
  new Toon({ shirt: '#2a6ad8', pants: '#2a2a3a', hat: 'helmet', hatColor: '#2a6ad8', hair: { color: '#3a2214', style: 'side' }, build: 'kid', seed: 5 }),
  new Toon({ shirt: '#ffc23a', pants: '#2a2a3a', hat: 'helmet', hatColor: '#ffc23a', hair: { color: '#5a3018', style: 'bun' }, build: 'kid', seed: 13 })];
const juez = new Toon({ shirt: '#f4f0e6', pants: '#2a2a3a', pattern: 'vstripes', patternColor: '#111111', hat: 'cap', hatColor: '#111111', hair: { color: '#5a4a3a', style: 'side' }, build: 'stout', h: 1.72, seed: 6 });
const kM = N.kart({ old: true }), kR = [N.kart({ color: '#e8263a', stripe: '#ffffff', num: 7 }), N.kart({ color: '#2a6ad8', stripe: '#ffd23f', num: 3 }), N.kart({ color: '#ffc23a', stripe: '#e8263a', num: 9 })];
const karts = [kM, ...kR], drivers = [mateo, ...rivals];
const cast = [mateo, ...rivals, juez];
const only = (set, ...vis) => { cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); }); karts.forEach(k => { if (k.parent !== set) set.add(k); k.visible = false; }); };
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
// put kart i at (x,z) heading (hx,hz) with spin (rad) and its driver seated on it
const seat = (i, x, z, hx, hz, o = {}) => { const k = karts[i], d = drivers[i]; k.visible = true; d.group.visible = true; k.position.set(x, 0, z); k.rotation.y = Math.atan2(hx, hz) + (o.spin ?? 0); k.userData.roll(o.roll ?? 0);
  const bob = o.bump ? Math.abs(Math.sin(E.now() * 17 + i)) * .05 : 0; d.set(x - Math.sin(k.rotation.y) * .15, .04 + bob, z - Math.cos(k.rotation.y) * .15);
  d.draw(Object.assign({}, E.POSES.sit, { face: o.face ?? 'determined', facing: o.facing ?? (hx >= 0 ? 1 : -1), look: o.look ?? [1, 0], armL: [60, 30], armR: [-60, -30], legL: [80, -40], legR: [75, -40], talk: o.talk ?? 0, sticker: o.sticker ?? null, stickerK: 1.1, rot: o.rot ?? 0, headTilt: o.tilt ?? 0 })); };
const onPath = (i, s, o = {}) => { const fn = i === 0 && o.m ? mpath : path; const [x, z] = fn(s), [x2, z2] = fn(s + .5); seat(i, x, z, x2 - x, z2 - z, Object.assign({ roll: s }, o)); return [x, z]; };
const laugh = (t, t0, n = 4) => { for (let i = 0; i < n; i++) { const s0 = t0 + i * .18; if (t < s0) continue; E.bigText(i % 2 ? 'JAJA' : '¡JAJAJA!', 170 + (i % 2) * 720 + Math.sin(i) * 40, 380 + i * 110, 74, { scale: backOut(s0, s0 + .2, t) * (1 + .05 * Math.sin(t * 20 + i)), color: '#ffd23f', rot: i % 2 ? .18 : -.18 }); } };
const dust = (x, y, t, a = 1, col = '232,200,120') => { if (a <= 0) return; for (let i = 0; i < 7; i++) { const ph = (t * 1.6 + i / 7) % 1; ctx.save(); ctx.globalAlpha = a * (1 - ph) * .8; ctx.fillStyle = `rgb(${col})`; ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.1) * 90 * ph - 60 * ph, y - 30 * ph - i * 4, 30 + ph * 70, 0, 7); ctx.fill(); ctx.restore(); } };
const scr = (x, y, z) => z === undefined ? TK.toScreen(x, .2, y) : TK.toScreen(x, y, z);

const ENV = {
  street: CT.env,
  track: { skyTop: '#2f8fe8', skyBot: '#e8f4ff', fog: ['#e0f0f8', 40, 170], hemiSky: '#d0ecff', hemiGround: '#5a7a30', hemiI: 1.15, sunI: 2.5, sunColor: '#fff0d0', sunDir: [-.5, 1, .6], exposure: 1.1, tint: '#ffffff' },
  memory: { skyTop: '#6a8ac8', skyBot: '#f4e0c0', fog: ['#f0e0c8', 30, 140], hemiSky: '#ffe8c8', hemiGround: '#6a6a3a', hemiI: 1.1, sunI: 2.0, sunColor: '#ffd8a0', sunDir: [.6, .6, .6], exposure: 1.1, tint: '#fff0dc' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};

// ===================== SHOTS =====================
// 0 — hook: Mateo's old cart leaves the track and bumps onto the grass; the crowd laughs
const C1 = CUT(1), tRie = T(0, 'rieron'), tSal = T(0, 'salió');
S(0, C1, 'PI', 'track', (t, lt) => {
  only(PI_); const k = clamp((t - .1) / (C1 - .1)); const s = lerp(30, 38, k); const [x, z] = onPath(0, s, { m: true, face: 'determined', bump: s > 34 });
  for (let i = 1; i < 4; i++) onPath(i, 46 + i * 2.5 + k * 9, { face: 'grin', look: [-1, 0] });
  E.cam(v3(x - 4.5, 1.6, z + 3.2), v3(x + 1.2, .7, z - .8), 44, -3 + (s > 34 ? Math.sin(t * 20) * 1.5 : 0)); lens = { focus: 5, blur: 7 };
  fx = (t) => { TK.title(t, ['GANÓ YENDO', 'MÁS LENTO', 'QUE TODOS'], tRie - .05, ['#ffffff', '#ffd23f', '#7ad04a'], 270, 112); if (t > tRie) laugh(t, tRie, 3); if (t > tSal) { const [px, py] = scr(x, .3, z); dust(px, py, t, .7, '120,180,80'); } E.vignette(.45); };
});
// 1 — "hasta que vieron la curva." whip to the curve: sand, cones, OBRA sign; a new cart already sliding
const C2 = CUT(2), tCur = T(1, 'curva.');
S(C1, C2, 'PI', 'track', (t, lt) => {
  only(PI_); const k = clamp((t - C1) / (C2 - C1)); onPath(1, lerp(44, 48, k), { spin: k * 1.4, face: 'terror', look: [-1, .3] });
  E.cam(v3(lerp(14, 13, lt), lerp(2.8, 2.4, lt), lerp(4, 3, lt)), v3(6, .4, -2.4), 44, 2); lens = { focus: 9, blur: 5 };
  fx = (t) => { const [px, py] = scr(...path(lerp(44, 48, clamp((t - C1) / (C2 - C1))))); dust(px, py, t, .9); if (t > tCur - .05) TK.sticker('!?', W / 2, 400, 160, '#ff4a4a', tCur - .05, t, .1); E.vignette(.45); };
}, { hard: true });
// 2 — "Mateo tenía once años y un carrito de balineras hecho con tablas viejas." in the colonial street, proud next to his cart
const C3 = CUT(3), tOnc = T(2, 'once'), tBal = T(2, 'balineras'), tTab = T(2, 'tablas');
S(C2, C3, 'ST', 'street', (t, lt) => {
  only(ST, mateo); kM.visible = true; kM.position.set(-.6, 0, .6); kM.rotation.y = Math.PI / 2 - .5; kM.userData.roll(0);
  mateo.set(.5, 0, 1.1); mateo.draw({ face: 'grin', facing: -1, look: [-.8, .5], armL: [10, 10], armR: [-120, -40], blink: bl(t, 1) });
  E.cam(v3(lerp(.6, .3, lt), 1.3, lerp(4.6, 4.0, lt)), v3(0, .7, .8), 42, -2); lens = { focus: 3.5, blur: 9 };
  fx = (t) => { TK.title(t, ['MATEO'], tOnc - .05, ['#ffd23f'], 300, 120); if (t > tOnc - .05) F.pill('11 AÑOS', W / 2, 330, 82, '#3fa85a', tOnc - .05, t); if (t > tBal - .05) F.pill('CARRITO DE BALINERAS', W / 2, 450, 62, '#a07448', tBal - .05, t);
    if (t > tTab) { const [px, py] = scr(-.6, .4, .6); I.callout('TABLAS VIEJAS', W / 2 + 140, 1560, px, py, tTab, t, '#ffd23f', 58); } E.vignette(.45); };
}, { hard: true });
// 3 — "Los demás llegaron con carritos nuevos, pintados y rapidísimos." three shiny carts roll in, sparkles
const C4 = CUT(4), tNue = T(3, 'nuevos,'), tPin = T(3, 'pintados'), tRap = T(3, 'rapidísimos.');
S(C3, C4, 'ST', 'street', (t, lt) => {
  only(ST); for (let i = 1; i < 4; i++) { const k = easeOut(C3 + (i - 1) * .3, C3 + (i - 1) * .3 + 1.1, t); const x = lerp(-12, -1.6 + (i - 2) * 0, k); seat(i, x - (i - 1) * .0, -2.6 + (i - 1) * 1.7, 1, 0, { face: 'cool', roll: x }); }
  E.cam(v3(lerp(5.2, 4.6, lt), 1.5, lerp(4.4, 3.8, lt)), v3(-1.6, .55, .4), 42, 2); lens = { focus: 6.2, blur: 6 };
  fx = (t) => { for (let i = 0; i < 8; i++) { const ph = (t * .9 + i / 8) % 1; F.spark(200 + (i * 137) % 700, 700 + (i * 91) % 500 - ph * 80, 30 * (1 - ph), 1 - ph, '#ffffff'); }
    if (t > tNue - .05) F.pill('NUEVOS', W / 2 - 200, 330, 72, '#2a6ad8', tNue - .05, t); if (t > tPin - .05) F.pill('PINTADOS', W / 2 + 160, 440, 72, '#e8263a', tPin - .05, t); if (t > tRap - .05) TK.stamp('¡RAPIDÍSIMOS!', W / 2, 580, 96, tRap - .05, t, -.06, '#ffd23f'); E.vignette(.45); };
}, { hard: true });
// 4-5 — "La regla era una sola: gana el primero que cruce la meta." the referee at the start banner, finger up
const C6 = CUT(6), tReg = T(4, 'regla'), tPri = T(5, 'primero'), tMet = T(5, 'meta.');
S(CUT(4), C6, 'ST', 'street', (t, lt) => {
  only(ST, juez); for (let i = 0; i < 4; i++) seat(i, -.4, -2.7 + i * 1.8, 1, 0, { face: i ? 'cool' : 'determined', roll: 0 });
  juez.set(2.2, 0, 2.8); juez.draw({ face: 'stern', facing: -1, look: [-.8, 0], armL: [10, 10], armR: [-170, -10], talk: talk(t, tReg, tMet + .3), blink: bl(t, 2) });
  E.cam(v3(lerp(6.2, 5.8, lt), 1.7, lerp(6.0, 5.4, lt)), v3(.8, .9, .6), 42, -2); lens = { focus: 6.4, blur: 6 };
  fx = (t) => { if (t > tReg - .05) TK.stamp('UNA SOLA REGLA', W / 2, 330, 94, tReg - .05, t, -.06, '#ffffff'); if (t > tPri - .05) F.pill('GANA EL PRIMERO QUE CRUCE LA META', W / 2, 1650, 48, '#e8263a', tPri - .05, t); E.vignette(.45); };
}, { hard: true });
// 6 — "¡Arrancaron!" flag drops, carts launch
const C7 = CUT(7), tArr = T(6, '¡Arrancaron!');
S(C6, C7, 'ST', 'street', (t, lt) => {
  only(ST, juez); const go = clamp((t - tArr) / (C7 - tArr)); for (let i = 0; i < 4; i++) { const x = -.4 + go * go * (i ? 9 : 4); seat(i, x, -2.7 + i * 1.8, 1, 0, { face: i ? 'determined' : 'strain', roll: x, bump: true }); }
  juez.set(2.2, 0, 2.8); juez.draw({ face: 'scream', facing: -1, look: [-.8, 0], armL: [10, 10], armR: t > tArr ? [-60, -20] : [-170, -10], talk: talk(t, tArr, tArr + .6) });
  E.cam(v3(-3.4, 1.2, 4.2), v3(1.4, .6, .2), 44, shake(t, tArr, .5, .5)); lens = { focus: 5, blur: 6 };
  fx = (t) => { if (t > tArr - .05) { TK.stamp('¡ARRANCARON!', W / 2, 360, 110, tArr - .05, t, -.06, '#ffd23f'); F.wind(t, .7, -1, 40); } E.vignette(.45); };
}, { hard: true });
// 7 — "Mateo quedó de último desde el primer metro." chase cam behind Mateo; the others shrink ahead
const C8 = CUT(8), tUlt = T(7, 'último');
S(C7, C8, 'PI', 'track', (t, lt) => {
  only(PI_); const k = clamp((t - C7) / (C8 - C7)); const sM = lerp(6, 14, k); const [x, z] = onPath(0, sM, { face: t > tUlt ? 'sad' : 'strain' });
  for (let i = 1; i < 4; i++) onPath(i, lerp(9 + i, 24 + i * 2.2, k), { face: 'grin', look: [-1, 0], facing: 1 });
  E.cam(v3(x - 4.2, 1.5, z + 1.6), v3(x + 3, .7, z - .1), 44, -1); lens = { focus: 4.2, blur: 5 };
  fx = (t) => { F.wind(t, .4, -1, 24); if (t > tUlt - .05) TK.stamp('ÚLTIMO', W / 2, 340, 120, tUlt - .05, t, -.07, '#ff4a4a'); E.vignette(.45); };
}, { hard: true });
// 8 — "Antes de la curva, giró…" he pulls the rope; the old cart turns off the asphalt
const C9 = CUT(9), tGir = T(8, 'giró…');
S(C8, C9, 'PI', 'track', (t, lt) => {
  only(PI_); const k = clamp((t - C8) / (C9 - C8)); const s = lerp(30, 35.2, k); const [x, z] = onPath(0, s, { m: true, face: t > tGir - .1 ? 'determined' : 'think', look: [.6, -.3] });
  E.cam(v3(x + 1.6, 1.3, z + 3.2), v3(x - .2, .55, z), 42, 3); lens = { focus: 3.6, blur: 10 };
  fx = (t) => { if (t > tGir - .1) { const [px, py] = scr(x + .8, .5, z - .8); E.bigText('↰', px + 120, py - 260, 160, { scale: backOut(tGir - .1, tGir + .15, t), color: '#ffd23f' }); F.pill('¡GIRÓ!', W / 2, 330, 90, '#3fa85a', tGir - .1, t); } E.vignette(.45); };
}, { hard: true });
// 9 — "y se metió a la hierba." bumping slowly across the grass
const C10 = CUT(10), tHie = T(9, 'hierba.');
S(C9, C10, 'PI', 'track', (t, lt) => {
  only(PI_); const k = clamp((t - C9) / (C10 - C9)); const s = lerp(35.2, 38, k); const [x, z] = onPath(0, s, { m: true, face: 'determined', bump: true, look: [.4, -.4] });
  E.cam(v3(x - 1.2, 1.9, z + 3.6), v3(x + .4, .5, z - .6), 44, Math.sin(t * 18) * 1.2); lens = { focus: 3.8, blur: 7 };
  fx = (t) => { const [px, py] = scr(x, .25, z); dust(px, py, t, .6, '120,180,80'); if (t > tHie - .05) F.pill('A LA HIERBA', W / 2, 330, 84, '#3fa85a', tHie - .05, t); E.vignette(.45); };
}, { hard: true });
// 10 — "Las carcajadas se oían desde la meta." the finish crowd points and laughs (Toon spectators + mini crowd)
const C11 = CUT(11), tCar = T(10, 'carcajadas');
S(C10, C11, 'PI', 'track', (t, lt) => {
  only(PI_, juez); juez.set(RC - 2.4, 0, -33); juez.draw({ face: 'grin', facing: 1, look: [.4, .2], armL: [150, 30], armR: [-20, -100], talk: .6 + .4 * Math.sin(t * 20), headTilt: Math.sin(t * 14) * 6 });
  E.cam(v3(RC - 5, 1.6, lerp(-26, -27, lt)), v3(RC - 1, 1.3, -33), 42, -2); lens = { focus: 7, blur: 6 };
  fx = (t) => { laugh(t, tCar - .1, 5); E.vignette(.45); };
}, { hard: true });
// 11 — "Lo que nadie sabía es que Mateo pasaba por ahí todos los días." memory: Mateo walking with his schoolbag across the grass shortcut
const C12 = CUT(12), tNad = T(11, 'nadie'), tTod = T(11, 'todos');
S(C11, C12, 'PI', 'memory', (t, lt) => {
  only(PI_, mateo); sand.visible = false; sandPile.visible = false; cones.forEach(c => c.visible = false); obra.visible = false; const k = clamp((t - C11) / (C12 - C11));
  const [x, z] = mpath(lerp(35, 44, k)); mateo.set(x, 0, z); mateo.draw(Object.assign(E.walkPose(t, 1.1, .9), { face: 'content', facing: 1, look: [.5, 0], extraBody: (g, J) => { g.save(); g.translate(J.cx - 70, J.chin + 70); g.beginPath(); g.roundRect(-34, -40, 68, 90, 18); g.fillStyle = '#2a6ad8'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore(); } }));
  E.cam(v3(x - 2.6, 1.3, z + 3.4), v3(x + .2, .7, z), 42, -1); lens = { focus: 4.2, blur: 7 };
  fx = (t) => { TK.sepiaFrame(t, C11, .9); TK.calendarRain(t, tTod - .1, ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE']); if (t > tNad - .05) F.pill('LO QUE NADIE SABÍA…', W / 2, 330, 66, '#7a3a14', tNad - .05, t); };
}, { hard: true });
// 12 — "Y esa mañana, una obra había dejado la curva llena de arena." the curve: sand pile, cones, OBRA sign
const C13 = CUT(13), tObr = T(12, 'obra'), tAre = T(12, 'arena.');
S(C12, C13, 'PI', 'track', (t, lt) => {
  only(PI_); sand.visible = true; sandPile.visible = true; cones.forEach(c => c.visible = true); obra.visible = true;
  const k = easeOut(0, C13 - C12, lt); E.cam(v3(lerp(12.5, 11.5, k), lerp(7.5, 5, k), lerp(6.5, 4, k)), v3(7.5, 0, -3.8), 44, 2); lens = { focus: lerp(10, 7, k), blur: 5 };
  fx = (t) => { if (t > tObr - .05) TK.stamp('UNA OBRA', W / 2, 330, 104, tObr - .05, t, -.06, '#ffc23a'); if (t > tAre - .05) { const [px, py] = scr(9, .1, -3.6); I.callout('ARENA', W / 2 - 160, 1560, px, py, tAre - .05, t, '#ffd23f', 66); } E.vignette(.45); };
}, { hard: true });
// 13 — "Los carritos nuevos llegaron a la curva a toda velocidad" low front shot, speed lines, speedo
const C14 = CUT(14), tVel = T(13, 'velocidad');
S(C13, C14, 'PI', 'track', (t, lt) => {
  only(PI_); const k = clamp((t - C13) / (C14 - C13)); let lead;
  for (let i = 1; i < 4; i++) { const p = onPath(i, lerp(20, 40.5, k) - (i - 1) * 2.2, { face: 'determined', bump: true, facing: 1 }); if (i === 1) lead = p; }
  E.cam(v3(lead[0] + 4.5, .9, lead[1] - 1.8), v3(lead[0] - 1, .6, lead[1] + .2), 46, Math.sin(t * 30) * .8); lens = { focus: 4.2, blur: 7 };
  fx = (t) => { F.wind(t, .8, 1, 44); I.speedo(W / 2, 1660, lerp(20, 45, k), 1, { max: 60, r: 120 }); if (t > tVel - .05) TK.stamp('¡A TODA VELOCIDAD!', W / 2, 340, 88, tVel - .05, t, -.06, '#ff4a4a'); E.vignette(.5); };
}, { hard: true });
// 14 — "y patinaron uno tras otro." top-down-ish: they hit the sand and spin out into the hay bales
const C15 = CUT(15), tPat = T(14, 'patinaron'), tUno = T(14, 'uno'), tOtr = T(14, 'otro.');
S(C14, C15, 'PI', 'track', (t, lt) => {
  only(PI_);
  for (let i = 1; i < 4; i++) { const t0 = tPat - .2 + (i - 1) * .35; const k = clamp((t - t0) / .9); const s = lerp(42, 49, easeOut(0, 1, k)) - (i - 1) * .8 + (t < t0 ? (t - t0) * 8 : 0); const [x, z] = path(s); const out = easeOut(0, 1, k) * 2.6;
    seat(i, x + out * .7, z + out * .7, 1, -1, { spin: k * (5 + i), face: k > 0 ? 'dizzy' : 'determined', facing: 1, rot: k > 0 ? Math.sin(t * 15) * 20 : 0 }); }
  E.cam(v3(10.5, 7.5, 5.5), v3(5.2, 0, -2.4), 46, shake(t, tPat, .4, .6)); lens = { focus: 10, blur: 3 };
  fx = (t) => { for (let i = 1; i < 4; i++) { const t0 = tPat - .2 + (i - 1) * .35; if (t > t0) { const [x, z] = path(lerp(42, 47, clamp((t - t0) / .9)) - (i - 1) * .8); const [px, py] = scr(x + 1, .2, z + 1); dust(px, py, t + i, clamp(1 - (t - t0 - .8) / 1.2)); } }
    for (const [w, s0, x] of [['¡UNO!', tUno, 260], ['¡TRAS!', T(14, 'tras'), 540], ['¡OTRO!', tOtr, 820]]) if (t > s0) E.bigText(w, x, 420, 80, { scale: backOut(s0, s0 + .2, t), color: '#ffffff', rot: -.1 }); E.vignette(.45); };
}, { hard: true });
// 15 — "Mateo, lento por la hierba, cruzó la meta solo." he rolls slowly under the META banner; confetti, crowd stunned
const tLen = T(15, 'lento'), tCru = T(15, 'cruzó'), tSol = T(15, 'solo.');
S(C15, END, 'PI', 'track', (t, lt) => {
  only(PI_, juez); const k = clamp((t - C15) / (tSol + .3 - C15)); const s = lerp(M_FIN - 14, M_FIN - 1, easeOut(0, 1, k)); const [x, z] = onPath(0, s, { m: true, face: t > tCru ? 'happy' : 'determined', look: [.3, -.2], bump: t < tCru });
  juez.set(RC + 2.6, 0, -34.5); juez.draw({ face: t > tCru ? 'shock' : 'awe', facing: -1, look: [-.8, 0], armL: [10, 10], armR: t > tCru ? [-150, -20] : [-10, -10] });
  const w = easeOut(tSol, END, t); E.cam(v3(lerp(RC + 2.8, RC + 4, w), lerp(1.2, 2.6, w), lerp(-38.5, -41, w)), v3(x, lerp(.9, 1.4, w), z), 42, lerp(2, -1, w)); lens = { focus: lerp(5, 7.5, w), blur: lerp(8, 4, w) };
  fx = (t) => { if (t > tLen - .05 && t < tCru) F.pill('LENTO…', W / 2, 330, 84, '#3fa85a', tLen - .05, t); if (t > tCru) { for (let i = 0; i < 40; i++) { const ph = ((t - tCru) * .5 + i * .037) % 1; ctx.fillStyle = ['#ffd23f', '#e8263a', '#2a6ad8', '#3fa85a', '#ffffff'][i % 5]; ctx.save(); ctx.translate((i * 197) % W, ph * H * 1.1 - 60); ctx.rotate(t * 4 + i); ctx.fillRect(-12, -6, 24, 12); ctx.restore(); }
      TK.stamp('¡GANÓ!', W / 2, 360, 140, tSol - .05, t, -.07, '#ffd23f'); if (t > tSol + .3) F.pill('YENDO MÁS LENTO QUE TODOS', W / 2, 520, 54, '#3fa85a', tSol + .3, t); }
    TK.blackout(ss(END - .5, END, t)); E.vignette(.45); };
}, { hard: true });

E.run({
  duration: END, sets: { ST, PI: PI_ }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, -6), 40); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.1, push: .045, kick: .12 }, xfade: 4 / 30,
});
