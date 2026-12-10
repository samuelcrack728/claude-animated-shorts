// SI EMPEZARAS A CORRER Y NO PUDIERAS PARAR — guion del usuario (canal curiosidades), cartoon 3D, grado cine, 60 fps,
// voz narrador Jorge, ~55 s. +10 km/h cada segundo: velocista (s5, 50 km/h), autopista (s12, 120), Fórmula 1 (s35, 350),
// avión y mosquito (1,5 min, 900), barrera del sonido (2 min, 1.200), calor (6 min, 3.600), órbita (47 min, 28.200) y escape (~67 min, 40.000).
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
L.cine({ sat: 1.32, contrast: .36, split: .6, grain: .03, ca: 1.6 });
const { T, CUT, SEG, END, WD } = await K.timing('acelerar');

// ---------- TRACK (athletics) ----------
const TR = new THREE.Group();
{ const g = L.pmesh(new THREE.PlaneGeometry(600, 300), L.paint('#5fae4a', 'grass', { scale: .3 }), false); g.rotation.x = -Math.PI / 2; TR.add(g);
  const tr = L.pmesh(new THREE.PlaneGeometry(400, 9), L.paint('#d0583a', 'grain', { scale: .5 }), false); tr.rotation.x = -Math.PI / 2; tr.position.y = .02; TR.add(tr);
  for (let i = 0; i <= 6; i++) { const l = L.pbox(400, .01, .06, '#ffffff', 'grain'); l.position.set(0, .03, -4.5 + i * 1.5); TR.add(l); }
  for (let x = -200; x < 200; x += 10) { const s = L.pbox(.06, .012, 9, '#ffffff', 'grain'); s.position.set(x, .03, 0); TR.add(s); }
  const stand = L.rbox(400, 3, 6, .2, '#3a7fd8', 'plaster'); stand.position.set(0, 1.5, -12); TR.add(stand);
  const crowd = []; E.srand(3); for (let i = 0; i < 260; i++) crowd.push([E.rr(-130, 130), E.rr(-2.5, 2.5)]);
  for (const [x, zz] of crowd) { const c = L.pmesh(new THREE.CapsuleGeometry(.22, .3, 4, 8), L.paint(['#e8453c', '#ffc23a', '#ffffff', '#3fb39b', '#7a3ad8'][Math.floor(Math.abs(x * 7)) % 5], 'grain')); c.position.set(x, 3.4 + (zz + 2.5) * .25, -12 + zz); TR.add(c); }
  for (const x of [-80, -20, 40, 100]) { const tw = L.pmesh(new THREE.CylinderGeometry(.2, .3, 14, 8), L.paint('#8a90a0', 'metal')); tw.position.set(x, 7, -16); TR.add(tw); const lp = L.rbox(3, 1.4, .4, .1, '#e8e8f0', 'metal', { emissive: '#ffffff', ei: .6 }); lp.position.set(x, 14, -16); TR.add(lp); } }
// ---------- HIGHWAY (city) ----------
const CT = TK.city({ seed: 12, tall: 40 }); const HW = CT.G;
const traffic = [['#3a7fd8', -2.0, 0], ['#ffc23a', 2.0, 9], ['#e8453c', -2.0, 18], ['#3fb39b', 2.0, 27], ['#ffffff', -2.0, 36]].map(([c, z, x]) => { const m = X.makeCar(c); m.rotation.y = Math.PI / 2; m.position.set(x, 0, z); m.userData.x0 = x; HW.add(m); return m; });
// ---------- RACE (F1) uses the track set with an F1 car ----------
const car1 = I.f1(); car1.rotation.y = Math.PI / 2; TR.add(car1);
// ---------- RUNWAY ----------
const RW = new THREE.Group();
{ const g = L.pmesh(new THREE.PlaneGeometry(800, 400), L.paint('#8ab860', 'grass', { scale: .3 }), false); g.rotation.x = -Math.PI / 2; RW.add(g);
  const r = L.pmesh(new THREE.PlaneGeometry(800, 22), L.paint('#4a4d55', 'gravel', { scale: .5 }), false); r.rotation.x = -Math.PI / 2; r.position.y = .02; RW.add(r);
  for (let x = -400; x < 400; x += 14) { const d = L.pbox(7, .012, .5, '#f4efe0', 'grain'); d.position.set(x, .03, 0); RW.add(d); }
  for (let x = -400; x < 400; x += 30) { const t = TK.tree(1.2, x); t.position.set(x, 0, -30); RW.add(t); } }
const plane = TK.airliner('#3a7fd8'); plane.rotation.y = Math.PI / 2; plane.scale.setScalar(.9); RW.add(plane);
const mosq = I.mosquito(); RW.add(mosq);
// ---------- SPACE ----------
const SP = new THREE.Group(); const earth = SPK.makeEarth(6); SP.add(earth.G);
const ring = SPK.orbit(7.4, '#ffd23f', .06); ring.rotation.x = Math.PI / 2 - .25; SP.add(ring);

// ---------- cast ----------
const yo = new Toon({ shirt: '#e8453c', pants: '#1e2a5a', pattern: 'stripes', patternColor: '#ffffff', hat: 'band', hatColor: '#ffd23f', hair: { color: '#2a1a12', style: 'spiky' }, seed: 5 });
const rival = new Toon({ shirt: '#ffd23f', pants: '#2a9a4a', hair: { color: '#1a1410', style: 'bowl' }, h: 1.9, seed: 51 });
const drv = [0, 1].map(i => new Toon({ shirt: ['#8a90a0', '#e98a6b'][i], pants: '#2a2f3a', hair: { color: ['#6a3a1e', '#1a1410'][i], style: ['side', 'bun'][i] }, h: 1.25, seed: 60 + i }));
const cast = [yo, rival, ...drv];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const hd = Q.headTop;
const kmh = (sec) => 10 * sec;
const runP = (t, v = 2) => E.runPose(t, v);

const ENV = {
  day: { skyTop: '#2a86ea', skyBot: '#d0ecff', fog: ['#d8eeff', 60, 300], hemiSky: '#d0e6ff', hemiGround: '#7a6a50', hemiI: 1.2, sunI: 2.5, sunDir: [-.5, 1, .7], exposure: 1.12, tint: '#ffffff' },
  stadium: { skyTop: '#1a3a8a', skyBot: '#ffb070', fog: ['#f0b080', 60, 300], hemiSky: '#ffe0c0', hemiGround: '#5a4a40', hemiI: 1.15, sunI: 2.6, sunColor: '#ffd0a0', sunDir: [-.8, .5, .6], exposure: 1.12, tint: '#fff4e8' },
  hot: { skyTop: '#8a1a0a', skyBot: '#ffb040', fog: ['#ff9040', 40, 220], hemiSky: '#ffd0a0', hemiGround: '#6a3a20', hemiI: 1.2, sunI: 2.6, sunColor: '#ffb070', sunDir: [-.6, .7, .7], exposure: 1.15, tint: '#ffe0c0' },
  space: { skyTop: '#02030a', skyBot: '#050714', stars: true, fog: null, hemiSky: '#6a80c0', hemiGround: '#101020', hemiI: .5, sunI: 2.8, sunColor: '#fff0d8', sunDir: [-1, .3, .6], exposure: 1.0, tint: '#ffffff' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const hud = (t, v, t0, label) => { I.speedo(W / 2, 1660, v, backOut(t0, t0 + .25, t), { r: 125 }); };
// a camera that tracks the runner from the side (o: offsets)
const track = (x, o = {}) => E.cam(v3(x + (o.dx ?? -1.2), o.y ?? 1.5, o.z ?? 5.2), v3(x + (o.lx ?? .4), o.ly ?? 1.2, o.lz ?? .8), o.fov ?? 46, o.roll ?? -2);

// ===================== SHOTS =====================
// 0 — hook: "Si empezaras a correr y no pudieras parar, en poco más de una hora saldrías de la Tierra."
const C1 = CUT(1), tCor = T(0, 'correr'), tPar = T(0, 'parar,'), tHor = T(0, 'hora'), tTie = T(0, 'Tierra.');
S(0, C1, 'HW', 'day', (t, lt) => {
  only(HW, yo); const x = lerp(-2, 8, easeIn(tCor - .2, C1, t)); traffic.forEach(c => c.position.x = c.userData.x0);
  const run = t > tCor - .2; yo.set(x, 0, .8); yo.draw(Object.assign(run ? runP(t, 1.4 + ss(tCor, C1, t)) : {}, { face: t > tPar ? 'terror' : run ? 'determined' : 'smile', facing: 1, sticker: t > tPar ? 'sweat' : null, stickerK: 1.3, t }));
  track(x, { dx: lerp(1.4, -.6, lt), z: lerp(4.2, 3.6, lt), lx: .2, ly: 1.15, roll: lerp(-4, 2, lt) }); lens = { focus: 3.8, blur: 7 };
  fx = (t) => { TK.title(t, ['¿Y SI NO PUDIERAS', 'DEJAR DE CORRER?'], tHor - .2, ['#ffffff', '#ffd23f'], 280, 104);
    if (t > tHor - .2) { E.bigText('1 HORA', W / 2, 330, 140, { color: '#ffd23f', stroke: INK, scale: backOut(tHor - .2, tHor, t), rot: -.04 }); }
    if (t > tTie - .1) TK.stamp('ADIÓS, TIERRA', W / 2, 500, 80, tTie - .1, t, -.06, '#1e88e5'); E.speedLines(t, .15 * ss(tCor, C1, t), 'radial'); E.vignette(.4); };
}, { hard: true });
// 1 — "La regla es simple: cada segundo vas diez kilómetros por hora más rápido." the rule card + speedometer ticking up
const C2 = CUT(2), tReg = T(1, 'regla'), tCad = T(1, 'cada'), tDie = T(1, 'diez');
S(C1, C2, 'TR', 'stadium', (t, lt) => {
  only(TR, yo); car1.visible = false; const x = (t - C1) * 3; yo.set(x, 0, 0); yo.draw(Object.assign(runP(t, 1.6), { face: 'determined', facing: 1, t }));
  track(x, { dx: 1.6, y: 1.3, z: 4.4, lx: .3, ly: 1.2, lz: 0, roll: 2 }); lens = { focus: 4.4, blur: 7 };
  fx = (t) => { if (t > tReg) F.pill('LA REGLA', W / 2, 330, 72, '#1a1a22', tReg, t);
    if (t > tCad - .1) { E.bigText('+10 KM/H', W / 2, 500, 150, { color: '#3fe08a', stroke: INK, scale: backOut(tDie - .1, tDie + .15, t) * (t > tDie - .1 ? 1 : 0), rot: -.04 }); F.pill('CADA SEGUNDO', W / 2, 660, 70, '#e8453c', tCad, t); }
    hud(t, kmh(Math.floor(ss(tCad, C2, t) * 3)), tCad, ''); E.speedLines(t, .12, 'horizontal'); E.vignette(.4); };
}, { hard: true });
// 2-3 — "Segundo cinco: ya superas al humano más veloz de la historia." you blow past a champion sprinter
const C4 = CUT(4), tSup = T(3, 'superas'), tHis = T(3, 'historia.');
S(C2, C4, 'TR', 'stadium', (t, lt) => {
  only(TR, yo, rival); car1.visible = false; const base = (t - C2) * 6; const pass = ss(tSup - .3, tHis, t);
  rival.set(base + 1.2, 0, -1.5); rival.draw(Object.assign(runP(t + .3, 1.7), { face: t > tSup ? 'shock' : 'determined', facing: 1, look: [.6, 0], sticker: t > tSup + .3 ? 'sweat' : null, stickerK: 1.2, t }));
  yo.set(base + lerp(-.6, 3.2, pass), 0, .2); yo.draw(Object.assign(runP(t, 2.2), { face: pass > .5 ? 'grin' : 'determined', facing: 1, t }));
  track(base + 1.2, { dx: -1.4, y: 1.4, z: 5.4, lx: .6, ly: 1.1, lz: -.6, roll: -2 }); lens = { focus: 5.6, blur: 6 };
  fx = (t) => { Q.timeCard('SEGUNDO 5', C2 + .05, t, { bg: '#1e88e5' }); hud(t, 50, C2, '');
    if (t > tSup) { const [x, y] = hd(rival, .25); I.callout('RÉCORD HUMANO: 44 KM/H', W / 2, 520, x, y, tSup, t, '#ffd23f', 56); }
    E.speedLines(t, .2, 'horizontal'); E.vignette(.4); };
}, { hard: true });
// 4-5 — "Segundo doce: rebasas a los carros en la autopista." the highway, you zip past car after car
const C6 = CUT(6), tReb = T(5, 'rebasas');
S(C4, C7(), 'HW', 'day', (t, lt) => {
  const d = t - C4; only(HW, yo, ...drv); const x = 4 + d * 14; traffic.forEach(c => c.position.x = c.userData.x0 + d * 8);
  yo.set(x, 0, 0); yo.draw(Object.assign(runP(t, 3), { face: t < C6 ? 'grin' : 'cheeky', facing: 1, lean: 22, t }));
  // drivers sit in two of the cars, gawping (from seg 6)
  [traffic[1], traffic[2]].forEach((c, i) => { drv[i].set(c.position.x + .2, .22, c.position.z + (i ? .3 : -.3)); drv[i].draw({ face: t > C6 ? (i ? 'terror' : 'shock') : 'bored', facing: 1, look: [.7, 0], armL: t > C6 ? [140, 30] : [40, 60], t }); });
  const near = t > C6 ? traffic[1].position.x : x;
  E.cam(t > C6 ? v3(near + 3.6, 1.7, 6.2) : v3(near - 3.5, 2.6, 7.5), t > C6 ? v3(near + .2, 1.2, 2) : v3(near + 2, 1.1, 0), 46, t > C6 ? 3 : -3); lens = { focus: t > C6 ? 5.6 : 7.5, blur: 6 };
  fx = (t) => { Q.timeCard('SEGUNDO 12', C4 + .05, t, { bg: '#1e88e5' }); hud(t, 120, C4, '');
    if (t > tReb && t < C6) F.pill('¡REBASANDO!', W / 2, 560, 80, '#e8453c', tReb, t);
    if (t > C6 + .2) { TK.sticker('¿¡QUÉ!?', W / 2, 560, 120, '#ffd23f', C6 + .2, t, -.08); }
    E.speedLines(t, .3, 'horizontal'); E.vignette(.4); };
}, { hard: true });
function C7() { return CUT(7); }
// 7-8 — "Segundo treinta y cinco: alcanzas a un Fórmula Uno." side by side with an F1 at full throttle
const C9 = CUT(9), tFor = T(8, 'Fórmula');
S(C7(), C9, 'TR', 'stadium', (t, lt) => {
  const d = t - C7(); only(TR, yo); car1.visible = true; const x = d * 22; car1.position.set(x + lerp(4, .4, ss(C7(), tFor + .3, t)), 0, -1.8); car1.userData.wheels.forEach(w => w.rotation.x = -t * 40);
  yo.set(x, 0, .4); yo.draw(Object.assign(runP(t, 3.6), { face: 'determined', facing: 1, lean: 26, t }));
  track(x, { dx: lerp(-1, .2, lt), y: 1.1, z: 6.2, lx: .8, ly: .9, lz: -.6, roll: shake(t, C7(), .1, 9) * 2 }); lens = { focus: 6, blur: 6 };
  fx = (t) => { Q.timeCard('SEGUNDO 35', C7() + .05, t, { bg: '#1e88e5' }); hud(t, 350, C7(), '');
    if (t > tFor) F.pill('¡COMO UN FÓRMULA 1!', W / 2, 560, 72, '#e8263a', tFor, t); E.speedLines(t, .45, 'horizontal'); E.vignette(.4); };
}, { hard: true });
// 9 — "El viento te deforma la cara y casi no puedes respirar." extreme close-up: wind, squashed face, gasping
const C10 = CUT(10), tVie = T(9, 'viento'), tRes = T(9, 'respirar.');
S(C9, C10, 'TR', 'stadium', (t, lt) => {
  const d = t - C9; only(TR, yo); car1.visible = false; const x = d * 22;
  yo.set(x, 0, .4); yo.draw(Object.assign(runP(t, 3.8), { face: t > tRes - .3 ? 'puffed' : 'strain', facing: 1, lean: 30, squash: -.04 + Math.sin(t * 40) * .02, headTilt: Math.sin(t * 30) * 4, sticker: 'sweat', stickerK: 1.3, t }));
  E.cam(v3(x + .9, 1.95, 1.7), v3(x - .05, 1.75, .4), 44, Math.sin(t * 25) * 1.2); lens = { focus: 1.8, blur: 13 };
  fx = (t) => { F.wind(t, .9, -1, 60); if (t > tVie) F.pill('VIENTO: 350 KM/H', W / 2, 330, 64, '#1a1a22', tVie, t); if (t > tRes - .2) I.airBar(W / 2, 1520, .18 + .06 * Math.sin(t * 9), 'AIRE', ss(tRes - .2, tRes, t)); E.vignette(.5); };
}, { hard: true });
// 10-11 — "Minuto y medio: vas tan rápido como un avión." a jet taking off right next to you on the runway
const C12 = CUT(12), tAvi = T(11, 'avión.');
S(C10, C12, 'RW', 'day', (t, lt) => {
  const d = t - C10; only(RW, yo); mosq.visible = false; const x = d * 30; plane.position.set(x + 2, 3.2 + d * .6, -8); plane.rotation.z = 0; plane.rotation.x = -.06;
  yo.set(x, 0, 2); yo.draw(Object.assign(runP(t, 4), { face: 'grin', facing: 1, lean: 30, t }));
  E.cam(v3(x - 3.6, 1.3, 7.6), v3(x + .1, 2.3, -1), 48, -3); lens = { focus: 6, blur: 4 };
  fx = (t) => { Q.timeCard('MINUTO 1,5', C10 + .05, t, { bg: '#7a3ad8' }); hud(t, 900, C10, ''); if (t > tAvi - .1) F.pill('¡IGUAL QUE UN AVIÓN!', W / 2, 560, 72, '#3a7fd8', tAvi - .1, t); E.speedLines(t, .3, 'horizontal'); E.vignette(.4); };
}, { hard: true });
// 12 — "Chocar con un mosquito se siente como una pedrada." a mosquito drifts in… SPLAT
const C13 = CUT(13), tMos = T(12, 'mosquito'), tPed = T(12, 'pedrada.');
S(C12, C13, 'RW', 'day', (t, lt) => {
  const d = t - C12; only(RW, yo); const x = d * 30; plane.position.set(x + 40, 12, -14); const hit = t > tPed - .25;
  yo.set(x, 0, 2); yo.draw(Object.assign(runP(t, 4), { face: hit ? 'pain' : 'suspicious', facing: 1, lean: hit ? 6 : 30, headTilt: hit ? -12 : 0, sticker: hit ? 'dizzystars' : null, stickerK: t, t }));
  mosq.visible = true; const k = clamp((t - tMos) / (tPed - .25 - tMos)); mosq.position.set(x + lerp(2.6, .14, k), 1.85, 2.4); mosq.scale.setScalar(.5); mosq.userData.redraw(t, hit ? 1 : 0);
  E.cam(v3(x + 1.6, 1.85, 4.4), v3(x + .4, 1.75, 2), 44, hit ? shake(t, tPed - .25, 1.2, .5) * 2 : 0); lens = { focus: 2.7, blur: 10 };
  fx = (t) => { if (t > tMos - .1 && !hit) F.pill('MOSQUITO', W / 2, 420, 70, '#5a4a3a', tMos - .1, t); if (hit) { E.flash(.6 * (1 - ss(tPed - .25, tPed, t))); TK.sticker('¡PEDRADA!', W / 2, 480, 130, '#ffd23f', tPed - .25, t, -.08); } E.speedLines(t, .3, 'horizontal'); E.vignette(.45); };
}, { hard: true });
// 13-15 — "Minuto dos: ¡bum! Rompes la barrera del sonido y revientas las ventanas a tu paso."
const C16 = CUT(16), tBum = T(14, '¡bum!'), tVen = T(15, 'ventanas');
S(C13, C16, 'HW', 'day', (t, lt) => {
  const d = t - C13; only(HW, yo); traffic.forEach(c => c.position.x = c.userData.x0 + 300); const x = -40 + d * 18;
  yo.set(x, 0, 0); yo.draw(Object.assign(runP(t, 4), { face: t > tBum ? 'evil' : 'strain', facing: 1, lean: 34, t }));
  const tw = t > tVen - .2; E.cam(tw ? v3(x - 6, 2.0, 9) : v3(x - 2.6, 1.4, 4.2), tw ? v3(x + 2, 6, -9) : v3(x + .5, 1.2, 0), tw ? 52 : 46, shake(t, tBum, 1.4, .6) * 2.4); lens = { focus: tw ? 12 : 4.6, blur: tw ? 0 : 6 };
  fx = (t) => { Q.timeCard('MINUTO 2', C13 + .05, t, { bg: '#7a3ad8' }); hud(t, 1235, C13, '');
    const [px, py] = TK.toScreen(x - .2, 1.1, 0);
    if (t > tBum - .05) { const k = ss(tBum - .05, tBum + .25, t); ctx.save(); ctx.globalAlpha = .8 * (1 - ss(tBum + .8, tBum + 1.8, t)); const gr = ctx.createRadialGradient(px + 60, py, 20, px - 120, py, 420 * k + 40); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(220,240,255,0)'); ctx.fillStyle = gr;
        ctx.beginPath(); ctx.moveTo(px + 90, py); ctx.quadraticCurveTo(px - 200 * k, py - 380 * k, px - 520 * k, py - 300 * k); ctx.lineTo(px - 520 * k, py + 300 * k); ctx.quadraticCurveTo(px - 200 * k, py + 380 * k, px + 90, py); ctx.fill(); ctx.restore();
      ctx.save(); ctx.lineWidth = 16; ctx.strokeStyle = `rgba(255,255,255,${1 - ss(tBum, tBum + .8, t)})`; ctx.beginPath(); ctx.arc(px, py, 80 + (t - tBum) * 1600, 0, 7); ctx.stroke(); ctx.restore();
      TK.sticker('¡BUM!', W / 2, 520, 210, '#ffd23f', tBum - .05, t, -.1); E.flash(.7 * (1 - ss(tBum - .05, tBum + .2, t))); }
    if (tw) { for (let i = 0; i < 6; i++) { E.srand(i + 40); X.shards(t, tVen - .2 + i * .12, E.rr(80, W - 80), E.rr(250, 900), { n: 22, speed: 700 }); } F.pill('¡VENTANAS ROTAS!', W / 2, 720, 72, '#e8263a', tVen, t); }
    E.speedLines(t, .4, 'radial'); E.vignette(.4); };
}, { hard: true });
// 16-18 — "Minuto seis: el aire frente a ti quema más que un horno. Aquí ya no sobrevivirías."
const C19 = CUT(19), tQue = T(17, 'quema'), tHor2 = T(17, 'horno.'), tSob = T(18, 'sobrevivirías.');
S(C16, C19, 'RW', 'hot', (t, lt) => {
  const d = t - C16; only(RW, yo); mosq.visible = false; plane.position.set(9999, 0, 0); const x = d * 40;
  yo.set(x, 0, 2); yo.draw(Object.assign(runP(t, 4.4), { face: t > tSob - .2 ? 'crying' : 'pain', facing: 1, lean: 34, sticker: 'steam', stickerK: 1.4, t }));
  const k = easeOut(C16, C19, t); E.cam(v3(x + lerp(2.4, 1.6, k), 1.6, lerp(5.6, 4.2, k)), v3(x + .1, 1.3, 2), 46, Math.sin(t * 20) * .8); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { Q.timeCard('MINUTO 6', C16 + .05, t, { bg: '#e8263a' }); hud(t, 3600, C16, '');
    const [px, py] = TK.toScreen(x + .25, 1.2, 2); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI - Math.PI / 2, r = 170 + Math.sin(t * 20 + i) * 20; const g = ctx.createRadialGradient(px + Math.cos(a) * r * .5 + 40, py + Math.sin(a) * r, 5, px + Math.cos(a) * r * .5 + 40, py + Math.sin(a) * r, 90); g.addColorStop(0, 'rgba(255,200,80,.7)'); g.addColorStop(1, 'rgba(255,60,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); } ctx.restore();
    I.heat(t, .8 * ss(C16, tQue, t)); if (t > tHor2 - .1) SPK.thermo(170, 860, 380, 1, '1.000 °C', backOut(tHor2 - .1, tHor2 + .15, t));
    if (t > tSob - .1) TK.stamp('NO SOBREVIVIRÍAS', W / 2 - 60, 520, 80, tSob - .1, t, -.07); E.vignette(.5); };
}, { hard: true });
// 19 — "Pero imagina que eres indestructible." a heroic glint: you keep going, unbothered
const C20 = CUT(20), tInd = T(19, 'indestructible.');
S(C19, C20, 'TR', 'stadium', (t, lt) => {
  only(TR, yo); car1.visible = false; const x = (t - C19) * 30; yo.set(x, 0, 0); yo.draw(Object.assign(runP(t, 4.4), { face: 'determined', facing: 1, lean: 30, sticker: 'sparkle', stickerK: 1.5, t }));
  E.cam(v3(x + 2.6, .5, 3.2), v3(x + .2, 1.6, 0), 52, 6); lens = { focus: 4, blur: 7 };
  fx = (t) => { X.rays(t, .7, W / 2, -80, '255,230,160'); if (t > tInd - .1) E.bigText('INDESTRUCTIBLE', W / 2, 500, 110, { color: '#c8d4e8', stroke: INK, scale: backOut(tInd - .1, tInd + .15, t), rot: -.04 }); E.speedLines(t, .35, 'horizontal'); E.vignette(.4); };
}, { hard: true });
// 20-22 — "Minuto cuarenta y siete: tus pies dejan de tocar el suelo. Estás en órbita." the planet, you circle it
const C23 = CUT(23), tPie = T(21, 'pies'), tOrb = T(22, 'órbita.');
S(C20, C23, 'SP', 'space', (t, lt) => {
  only(SP, yo); X.setScale(yo, .55); earth.planet.rotation.y = t * .08; earth.clouds.rotation.y = t * .09; ring.visible = t > tOrb - .3;
  const lift = ss(tPie, tPie + 1.2, t), a = t > tOrb - .3 ? (t - (tOrb - .3)) * .9 : 0;
  const R = 6 + lift * 1.4; yo.set(Math.sin(a) * R, Math.cos(a) * R * .97, Math.sin(a) * .2 + 1.5);
  yo.draw(Object.assign(runP(t, 4.4), { face: t > tPie ? 'shock' : 'determined', facing: 1, lean: 20, rot: -a * 57.3, t }));
  const k = easeOut(C20, tOrb, t); E.cam(v3(lerp(1.2, 0, k), lerp(7.4, 3, k), lerp(5, 26, k)), v3(0, lerp(6.6, 1.5, k), 0), 46, 0); lens = { focus: lerp(5, 25, k), blur: 0 };
  fx = (t) => { Q.timeCard('MINUTO 47', C20 + .05, t, { bg: '#7a3ad8' }); hud(t, 28200, C20, '');
    if (t > tPie) F.pill('¡SIN SUELO!', W / 2, 700, 72, '#e8453c', tPie, t); if (t > tOrb - .1) E.bigText('EN ÓRBITA', W / 2, 520, 120, { color: '#ffd23f', stroke: INK, scale: backOut(tOrb - .1, tOrb + .15, t), rot: -.04 }); E.vignette(.35); };
}, { hard: true });
// 23 — "Y poco después de una hora, escapas de la gravedad de la Tierra para siempre." you spiral away, Earth shrinks
const C24 = CUT(24), tEsc = T(23, 'escapas'), tSie = T(23, 'siempre.');
S(C23, C24, 'SP', 'space', (t, lt) => {
  only(SP, yo); X.setScale(yo, .55); ring.visible = true; earth.planet.rotation.y = t * .08; earth.clouds.rotation.y = t * .09;
  X.setScale(yo, .9); const k = easeIn(tEsc - .3, C24 + .5, t); yo.set(7.6 + k * 26, 2 + k * 9, 1.5 + k * 6); yo.draw(Object.assign(runP(t, 4.4), { face: 'shock', facing: 1, lean: 20, rot: -20, t }));
  E.cam(v3(lerp(-4, -10, k), lerp(3, 8, k), lerp(22, 40, k)), v3(lerp(3, 18, k), lerp(1, 6, k), 0), 46, -4); lens = { focus: 26, blur: 0 };
  fx = (t) => { hud(t, lerp(36000, 40300, ss(C23, tEsc, t)), C23, ''); Q.timeCard('1 HORA Y 7 MIN', C23 + .05, t, { bg: '#e8263a', size: 70 });
    if (t > tEsc) { const [x, y] = hd(yo, -.2); SPK.arrow2d(x - 200, y + 160, x + 120, y - 90, '#ffd23f', ss(tEsc, tEsc + .4, t)); } if (t > tSie - .1) TK.stamp('PARA SIEMPRE', W / 2, 700, 86, tSie - .1, t, -.07, '#1e88e5'); E.vignette(.35); };
}, { hard: true });
// 24-25 — "¿Lo peor? Tus piernas siguen corriendo." alone among the stars, still running, exhausted
const C26 = CUT(26), tPeo = T(24, 'peor?'), tPie2 = T(25, 'piernas');
S(C24, C26, 'SP', 'space', (t, lt) => {
  only(SP, yo); X.setScale(yo, 1); ring.visible = false; earth.G.position.set(-60, -40, -200);
  yo.set(0, 0, 0); yo.draw(Object.assign(runP(t, 4.6), { face: t > tPie2 ? 'crying' : 'frozen', facing: 1, lean: 10, rot: Math.sin(t * .8) * 8, t }));
  const legs = t > tPie2 - .2; E.cam(legs ? v3(.6, .5, 2.2) : v3(lerp(1.2, .6, lt), 1.3, lerp(4.6, 3.6, lt)), legs ? v3(0, .5, 0) : v3(0, 1.1, 0), 46, legs ? 0 : 3); lens = { focus: legs ? 2.3 : 3.8, blur: 0 };
  fx = (t) => { if (t > tPeo - .1) F.pill('¿LO PEOR?', W / 2, 400, 90, '#e8263a', tPeo - .1, t); if (t > tPie2) TK.sticker('¡NO PARAN!', W / 2, 1520, 110, '#ffd23f', tPie2, t, -.06); E.vignette(.4); };
}, { hard: true });
// 26 — "¿En qué minuto te rendirías?"
S(C26, END, 'SP', 'space', (t, lt) => {
  only(SP, yo); X.setScale(yo, 1); earth.G.position.set(-60, -40, -200); yo.set(0, 0, 0); yo.draw(Object.assign(runP(t, 4.6), { face: 'crying', facing: 1, lean: 10, rot: Math.sin(t * .8) * 8, t }));
  E.cam(v3(lerp(.8, .4, lt), 1.0, lerp(4.4, 3.8, lt)), v3(0, 1.4, 0), 48, 0); lens = { focus: 4, blur: 0 };
  fx = (t) => { E.bigText('¿EN QUÉ MINUTO', W / 2, 330, 104, { color: '#ffffff', stroke: INK, scale: backOut(C26, C26 + .25, t), rot: -.03 }); E.bigText('TE RENDIRÍAS?', W / 2, 460, 112, { color: '#ffd23f', stroke: INK, scale: backOut(C26 + .12, C26 + .37, t), rot: .03 });
    HK.commentCTA('COMENTA', C26 + .4, t, 1540); TK.blackout(ss(END - .35, END, t)); E.vignette(.4); };
}, { hard: true });

E.run({
  duration: END, sets: { TR, HW, RW, SP }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(shot.set === 'SP' ? v3(0, 0, 0) : v3(p.x, 0, 0), shot.set === 'SP' ? 30 : 30); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.2, push: .05, kick: .14 }, xfade: 4 / 30,
});
