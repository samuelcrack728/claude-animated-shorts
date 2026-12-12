// CANTABA CADA MAÑANA PARA ALGUIEN QUE YA NO EXISTÍA — guion del usuario, cartoon 3D, grado cine, 60 fps, narrador Jorge, ~50 s.
// Escenario: bosque (sin ciudad). El pájaro azul en su rama al amanecer, el dúo (él empieza, ella termina), el silencio,
// don Ernesto el guardabosques en su cabaña, la noche de la decisión, meses practicando con la grabación del abuelo,
// el amanecer en que el bosque contesta, el vuelo entre los árboles y el viejo silbando con lágrimas.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as H from './histkit.js';
import * as N from './natkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, backOut, lerp, shake, clamp, ctx, W, H: HH } = E;
await L.loadFont(); await X.loadHand();
L.cine({ sat: 1.32, contrast: .4, split: 1, grain: .05, ca: 1.4 });
const { T, CUT, SEG, END, WD } = await K.timing('pajaro');

// =============== FOREST ===============
const FO = N.forest({ seed: 6, n: 80 }); const FG = FO.G;
const br = N.branch(2.6); br.position.set(0, 2.2, 0); FG.add(br);
const br2 = N.branch(2.2); br2.position.set(6, 2.6, -9); br2.rotation.y = .4; FG.add(br2);
const CB = N.cabin(); CB.g.position.set(-7, 0, -6); CB.g.rotation.y = .5; FG.add(CB.g);
const bigTree = TK.tree(2.6, 41); bigTree.position.set(5.2, 0, -10.2); FG.add(bigTree);
const sun = new THREE.Mesh(new THREE.SphereGeometry(6, 24, 16), new THREE.MeshBasicMaterial({ color: '#ffd890', toneMapped: false, fog: false })); sun.position.set(30, 6, -140); FG.add(sun);
const bird = N.songbird(); FG.add(bird);
const mate = N.songbird({ body: '#e86a9a', belly: '#ffd23f', wing: '#b84a7a' }); FG.add(mate);
const perch = (b, x, y = 2.44, z = 0) => b.position.set(x, y, z);

// =============== CABIN INTERIOR (night) ===============
const R = TK.room({ wall: '#8a5a34', wall2: '#7a4c2a', floor: '#6a4428', door: '#4a2a14', lampI: 5 }); const IN = R.G;
R.bed.visible = false;
{ const { g, t } = R.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#060a20'); gr.addColorStop(1, '#1a2850'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(70, 70, 26, 0, 7); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 30; i++) g.fillRect((i * 97) % 256, (i * 53) % 150, 3, 3); t.needsUpdate = true; }
const candle = new THREE.PointLight('#ffb060', 10, 6, 1.4); candle.position.set(-3, 2.2, -2.2); IN.add(candle);

// =============== cast ===============
const ernesto = new Toon({ shirt: '#8a8a4a', pants: '#4a4030', collar: '#6a5a34', hat: 'cowboy', hatColor: '#6a5a3a', hair: { color: '#e8e8ec', style: 'side' }, beard: '#ececf0', build: 'stout', h: 1.72, seed: 9 });
const cast = [ernesto];
const only = (set, ...vis) => { cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); }); for (const b of [bird, mate]) b.visible = false; };
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
const singK = (t) => .5 + .5 * Math.sin(t * 22);
const flapK = (t, sp = 9) => .5 + .5 * Math.sin(t * sp * 2 * Math.PI);
const recorder = (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x + 30, y + 20); g.rotate(-.1); g.beginPath(); g.roundRect(-80, -50, 160, 100, 12); g.fillStyle = '#3a3a44'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  for (const sx of [-40, 40]) { g.beginPath(); g.arc(sx, -6, 22, 0, 7); g.fillStyle = '#e8e8e8'; g.fill(); g.stroke(); g.beginPath(); g.arc(sx, -6, 7, 0, 7); g.fillStyle = INK; g.fill(); } g.fillStyle = '#e8c060'; g.fillRect(-60, 26, 120, 14); g.restore(); };
const mug = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y - 10); g.beginPath(); g.roundRect(-26, -34, 52, 60, 8); g.fillStyle = '#e8453c'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(30, -4, 14, -1.3, 1.3); g.stroke(); g.restore(); };

const ENV = {
  dawn: { skyTop: '#3a4a9a', skyBot: '#ffb46a', fog: ['#f0b080', 18, 90], hemiSky: '#ffd4a8', hemiGround: '#3a5a2a', hemiI: 1.05, sunI: 2.1, sunColor: '#ffb070', sunDir: [.7, .35, -.6], exposure: 1.12, tint: '#fff0dc' },
  day: { skyTop: '#3a8ae0', skyBot: '#d8f0ff', fog: ['#cfe8f0', 22, 100], hemiSky: '#d0ecff', hemiGround: '#4a6a30', hemiI: 1.15, sunI: 2.3, sunColor: '#fff0d0', sunDir: [-.5, 1, .5], exposure: 1.1, tint: '#ffffff' },
  gray: { skyTop: '#6a7a8a', skyBot: '#c8ccd0', fog: ['#b8c0c4', 14, 70], hemiSky: '#c8d0d8', hemiGround: '#3a4a3a', hemiI: 1.0, sunI: 1.2, sunColor: '#e8eef4', sunDir: [-.4, 1, .5], exposure: 1.05, tint: '#e4eaf0' },
  night: { skyTop: '#04081a', skyBot: '#14204a', fog: ['#0e1430', 12, 70], hemiSky: '#5a6ab0', hemiGround: '#10141a', hemiI: .5, sunI: .5, sunColor: '#90a8ff', sunDir: [.3, .9, .6], stars: true, exposure: 1.08, tint: '#c8d4f4' },
  inside: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffc890', hemiGround: '#3a2418', hemiI: .75, sunI: .7, sunColor: '#ffb870', sunDir: [.4, .9, .9], exposure: 1.1, tint: '#ffe8d0' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const birdXY = (b, dy = 0) => TK.toScreen(b.position.x + .12 * (b.userData.face ?? 1), b.position.y + .08 + dy, b.position.z);
const drawBird = (b, flap, sing, face = 1) => { b.userData.face = face; b.userData.redraw(flap, sing, face); b.visible = true; };
const songNotes = (t, t0, b, a = 1) => { const [x, y] = birdXY(b); H.notes(x + 60, y - 30, t, t0, a, 5); };

// ===================== SHOTS =====================
// 0 — hook: dawn, the blue bird alone on its branch, singing
const C1 = CUT(1), tExi = T(0, 'existía…');
S(0, C1, 'FG', 'dawn', (t, lt) => {
  only(FG); perch(bird, .1); drawBird(bird, 0, singK(t) * (t < tExi ? 1 : .2), 1);
  const k = easeOut(0, C1, lt); E.cam(v3(lerp(-.6, -.2, k), lerp(2.7, 2.55, k), lerp(2.2, 1.35, k)), v3(.15, 2.28, 0), 42, lerp(-4, -1, k)); lens = { focus: lerp(2.2, 1.35, k), blur: 14 };
  fx = (t) => { X.rays(t, .55, W * .85, -60); songNotes(t, .1, bird, t < tExi ? 1 : .4); TK.title(t, ['CANTABA PARA', 'ALGUIEN QUE', 'YA NO EXISTÍA'], C1 - .1, ['#ffffff', '#ffd23f', '#ff8ac8'], 260, 104); E.vignette(.5); };
});
// 1 — "hasta que un día, alguien le contestó." the bird freezes and turns; sound waves arrive from the forest
const C2 = CUT(2), tCon = T(1, 'contestó.');
S(C1, C2, 'FG', 'dawn', (t, lt) => {
  only(FG); perch(bird, .1); const turn = t > tCon - .2; drawBird(bird, 0, 0, turn ? -1 : 1);
  E.cam(v3(lerp(.5, .3, lt), 2.6, lerp(1.6, 1.4, lt)), v3(.1, 2.28, 0), 40, shake(t, tCon, .25, .6) + 2); lens = { focus: 1.5, blur: 15 };
  fx = (t) => { X.rays(t, .5, W * .2, -60); if (t > tCon - .3) N.waves(80, 640, t, 1, 1, '255,200,240'); if (t > tCon) TK.sticker('!?', W / 2 + 230, 560, 150, '#ffd23f', tCon, t, .12); E.vignette(.5); };
}, { hard: true });
// 2 — "En su especie, las parejas cantaban a dúo:" two birds side by side, hearts
const C3 = CUT(3), tDuo = T(2, 'dúo:');
S(C2, C3, 'FG', 'day', (t, lt) => {
  only(FG); perch(bird, -.3); perch(mate, .35); drawBird(bird, 0, 0, 1); drawBird(mate, 0, 0, -1);
  E.cam(v3(0, 2.6, lerp(2.6, 2.2, lt)), v3(0, 2.28, 0), 42, -1); lens = { focus: 2.3, blur: 13 };
  fx = (t) => { const [x, y] = birdXY(bird); const [x2] = birdXY(mate); for (let i = 0; i < 3; i++) { const ph = ((t - C2) * .7 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - ph; E.bigText('♥', (x + x2) / 2 + Math.sin(ph * 6 + i) * 60, y - 120 - ph * 260, 70, { color: '#ff5a8a' }); ctx.restore(); }
    if (t > tDuo - .1) F.pill('CANTABAN A DÚO', W / 2, 330, 80, '#e86a9a', tDuo - .1, t); E.vignette(.45); };
}, { hard: true });
// 3 — "él empezaba la canción y ella la terminaba." each sings its half; the duo bar fills left then right
const C4 = CUT(4), tEmp = T(3, 'empezaba'), tElla = T(3, 'ella'), tTer = T(3, 'terminaba.');
S(C3, C4, 'FG', 'day', (t, lt) => {
  only(FG); perch(bird, -.3); perch(mate, .35); const hisOn = t > tEmp - .1 && t < tElla, herOn = t >= tElla;
  drawBird(bird, 0, hisOn ? singK(t) : 0, 1); drawBird(mate, 0, herOn ? singK(t) : 0, -1);
  E.cam(v3(lerp(.1, -.1, lt), 2.6, 2.1), v3(0, 2.28, 0), 42, 1); lens = { focus: 2.1, blur: 13 };
  fx = (t) => { if (hisOn) songNotes(t, tEmp, bird); if (herOn) { const [x, y] = birdXY(mate); H.notes(x - 60, y - 30, t, tElla, 1, 5); }
    N.duoBar(W / 2, 360, clamp((t - tEmp) / (tElla - tEmp)), clamp((t - tElla) / (C4 - tElla - .1)), t, 1); E.vignette(.45); };
});
// 4 — "Pero él era el último." the mate fades away; gray forest, stamp
const C5 = CUT(5), tUlt = T(4, 'último.');
S(C4, C5, 'FG', 'gray', (t, lt) => {
  only(FG); perch(bird, .1); drawBird(bird, 0, 0, 1);
  const k = easeOut(0, C5 - C4, lt); E.cam(v3(lerp(.2, .6, k), lerp(2.6, 3.4, k), lerp(1.8, 6.5, k)), v3(.1, 2.5, 0), 42, -2); lens = { focus: lerp(1.8, 6.4, k), blur: 9 };
  fx = (t) => { if (t > tUlt - .05) TK.stamp('EL ÚLTIMO', W / 2, 360, 120, tUlt - .05, t, -.08, '#ffffff'); E.vignette(.6); };
}, { hard: true });
// 5 — "Cada mañana cantaba su mitad…" sunrise again, he sings, only the left half fills
const C6 = CUT(6), tMit = T(5, 'mitad…');
S(C5, C6, 'FG', 'dawn', (t, lt) => {
  only(FG); perch(bird, .1); drawBird(bird, 0, singK(t), 1);
  E.cam(v3(lerp(-.8, -.5, lt), 2.5, lerp(2.0, 1.7, lt)), v3(.1, 2.28, 0), 42, -2); lens = { focus: 1.9, blur: 14 };
  fx = (t) => { X.rays(t, .5, W * .85, -60); songNotes(t, C5, bird); N.duoBar(W / 2, 360, clamp((t - C5) / (C6 - C5 - .2)), 0, t, 1); E.vignette(.5); };
});
// 6 — "y dejaba un silencio, esperando la otra parte." beak closed, head tilted toward the empty side; the right half stays empty
const C7 = CUT(7), tSil = T(6, 'silencio,'), tEsp = T(6, 'esperando');
S(C6, C7, 'FG', 'dawn', (t, lt) => {
  only(FG); perch(bird, .1); drawBird(bird, 0, 0, t > tEsp ? -1 : 1);
  E.cam(v3(lerp(.9, .7, lt), 2.55, lerp(1.6, 1.4, lt)), v3(.1, 2.28, 0), 40, 2); lens = { focus: 1.6, blur: 15 };
  fx = (t) => { N.duoBar(W / 2, 360, 1, 0, t, 1, { q: true }); if (t > tSil) F.pill('SILENCIO…', W / 2, 520, 70, '#3a3a5a', tSil, t); E.vignette(.55); };
}, { hard: true });
// 7 — "Nunca llegaba." wide, lonely forest, gray
const C8 = CUT(8), tNun = T(7, 'nunca');
S(C7, C8, 'FG', 'gray', (t, lt) => {
  only(FG); perch(bird, .1); drawBird(bird, 0, 0, -1);
  E.cam(v3(lerp(-2.0, -2.4, lt), lerp(3.6, 4.0, lt), lerp(9, 10, lt)), v3(0, 2.3, 0), 44, -3); lens = { focus: 9, blur: 5 };
  fx = (t) => { if (t > tNun) TK.stamp('NUNCA LLEGABA', W / 2, 340, 96, tNun, t, -.07, '#ffffff'); ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = .45; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, HH); ctx.restore(); E.vignette(.65); };
}, { hard: true });
// 8 — "Don Ernesto, el viejo guardabosques, lo escuchaba todos los días desde su cabaña." porch, mug, hand to the ear
const C9 = CUT(9), tGua = T(8, 'guardabosques,'), tEsc = T(8, 'escuchaba'), tCab = T(8, 'cabaña.');
S(C8, C9, 'FG', 'dawn', (t, lt) => {
  only(FG, ernesto); CB.lamp.intensity = 0;
  ernesto.set(-5.8, .12, -3.6); ernesto.draw({ face: t > tEsc ? 'sad' : 'content', facing: 1, look: [1, .3], armL: [10, 10], armR: t > tEsc ? [-150, -110] : [-40, -80], headTilt: t > tEsc ? 8 : 0, blink: bl(t, 3) });
  const k = easeOut(0, C9 - C8, lt); E.cam(v3(lerp(-3.4, -4.2, k), lerp(2.0, 1.8, k), lerp(1.4, -.4, k)), v3(-5.9, 1.4, -3.8), 44, 2); lens = { focus: lerp(3.7, 2.6, k), blur: 10 };
  fx = (t) => { X.rays(t, .4, W * .85, -60); if (t < tEsc) TK.title(t, ['DON ERNESTO'], tEsc - .05, ['#ffd23f'], 300, 110); if (t > tGua - .05 && t < tEsc) F.pill('EL VIEJO GUARDABOSQUES', W / 2, 440, 62, '#5a6a2a', tGua - .05, t);
    if (t > tEsc) { N.waves(W - 60, 600, t, .9, -1, '255,230,170'); F.pill('TODOS LOS DÍAS', W / 2, 330, 72, '#c87a2a', tEsc, t); } E.vignette(.5); };
}, { hard: true });
// 9 — "Y una noche tomó una decisión." night, cabin window lit; he stands up determined
const C10 = CUT(10), tDec = T(9, 'decisión.');
S(C9, C10, 'FG', 'night', (t, lt) => {
  only(FG, ernesto); CB.lamp.intensity = 6; CB.win.material.emissiveIntensity = .7;
  ernesto.set(-5.8, .12, -3.6); ernesto.draw({ face: t > tDec ? 'determined' : 'think', facing: 1, look: [.6, .6], armL: [10, 10], armR: t > tDec ? [-60, -100] : [-30, -140] });
  E.cam(v3(lerp(-3.8, -4.4, lt), 1.7, lerp(.6, -.2, lt)), v3(-5.9, 1.5, -3.8), 42, -2); lens = { focus: 3.0, blur: 11 };
  fx = (t) => { if (t > tDec - .1) TK.stamp('LA DECISIÓN', W / 2, 340, 104, tDec - .1, t, -.07, '#ffd23f'); E.vignette(.6); };
}, { hard: true });
// 10 — "Durante meses practicó a escondidas," inside the cabin by candlelight, whistling; months fly past; curtain shut
const C11 = CUT(11), tMes = T(10, 'meses'), tEsco = T(10, 'escondidas,');
S(C10, C11, 'IN', 'inside', (t, lt) => {
  only(IN, ernesto); candle.intensity = 10 + Math.sin(t * 13) * 1.2;
  ernesto.set(-1.0, 0, -1.2); ernesto.draw({ face: 'awe', facing: 1, look: [.2, .2], armL: [30, 60], armR: [-30, -60], talk: 0, extra: recorder });
  E.cam(v3(lerp(-.5, -.7, lt), 1.55, lerp(2.6, 2.2, lt)), v3(-.9, 1.3, -1.2), 42, 2); lens = { focus: 3.2, blur: 10 };
  fx = (t) => { const [x, y] = TK.toScreen(-.75, 1.62, -1.2); H.notes(x + 50, y, t, C10, .9, 5); TK.calendarRain(t, tMes - .1, ['MAR', 'ABR', 'MAY', 'JUN', 'JUL']); if (t > tEsco) F.pill('A ESCONDIDAS', W / 2, 330, 76, '#3a3a5a', tEsco, t); E.vignette(.6); };
}, { hard: true });
// 11 — "con una grabación que había hecho su abuelo, la mitad de la canción que cantaba la hembra." the old tape, pink half
const C12 = CUT(12), tGra = T(11, 'grabación'), tAbu = T(11, 'abuelo,'), tHem = T(11, 'hembra.'), tMit2 = T(11, 'mitad');
S(C11, C12, 'IN', 'inside', (t, lt) => {
  only(IN, ernesto); candle.intensity = 10 + Math.sin(t * 13) * 1.2;
  ernesto.set(-1.0, 0, -1.2); ernesto.draw({ face: 'awe', facing: 1, look: [.5, .5], armL: [30, 60], armR: [-30, -60], extra: recorder, headTilt: 4 });
  E.cam(v3(-.3, 1.4, lerp(1.9, 1.6, lt)), v3(-.9, 1.2, -1.2), 40, -1); lens = { focus: 2.8, blur: 13 };
  fx = (t) => { if (t > tGra - .05) { const k = backOut(tGra - .05, tGra + .2, t); ctx.save(); ctx.translate(W / 2, 470); ctx.scale(k, k); ctx.rotate(-.04);
      ctx.beginPath(); ctx.roundRect(-300, -150, 600, 300, 26); ctx.fillStyle = '#2a2a34'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-250, -110, 500, 110, 16); ctx.fillStyle = '#f4ead8'; ctx.fill(); X.hand(ctx, t > tAbu ? 'abuelo · 1961' : 'grabación', 0, -55, 52, 1, '#6a2a2a');
      for (const sx of [-130, 130]) { ctx.save(); ctx.translate(sx, 70); ctx.rotate(t * 3); ctx.beginPath(); ctx.arc(0, 0, 50, 0, 7); ctx.fillStyle = '#e8e8e8'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); for (let i = 0; i < 3; i++) { ctx.rotate(2.09); ctx.fillStyle = INK; ctx.fillRect(-6, 14, 12, 26); } ctx.restore(); }
      ctx.restore(); }
    if (t > tMit2 - .05) N.duoBar(W / 2, 1650, 0, clamp((t - tMit2) / (tHem - tMit2 + .3)), t, 1, { l: 'ÉL', r: 'LA HEMBRA' }); E.vignette(.55); };
}, { hard: true });
// 12 — "Un amanecer, el pájaro cantó su parte…" golden dawn, wide then on the bird singing
const C13 = CUT(13), tAma = T(12, 'amanecer,'), tPar = T(12, 'parte…');
S(C12, C13, 'FG', 'dawn', (t, lt) => {
  only(FG); perch(bird, .1); drawBird(bird, 0, t > T(12, 'cantó') - .1 ? singK(t) : 0, 1);
  const k = easeOut(0, C13 - C12, lt); E.cam(v3(lerp(-1.2, -.4, k), lerp(3.4, 2.6, k), lerp(6.5, 1.7, k)), v3(.1, lerp(2.9, 2.3, k), 0), 42, -2); lens = { focus: lerp(6.4, 1.7, k), blur: lerp(6, 14, k) };
  fx = (t) => { X.rays(t, .65, W * .85, -60); if (t > tAma - .05 && t < tPar) F.pill('UN AMANECER', W / 2, 330, 78, '#e8853a', tAma - .05, t); songNotes(t, T(12, 'cantó'), bird); N.duoBar(W / 2, 360 + (t > tPar ? 0 : 140), clamp((t - T(12, 'cantó')) / (C13 - T(12, 'cantó'))), 0, t, clamp((t - T(12, 'el')) / .2)); E.vignette(.5); };
}, { hard: true });
// 13 — "y del bosque, por primera vez en años, llegó la respuesta." the right half fills; the bird's eyes go wide
const C14 = CUT(14), tPri = T(13, 'primera'), tRes = T(13, 'respuesta.'), tLle = T(13, 'llegó');
S(C13, C14, 'FG', 'dawn', (t, lt) => {
  only(FG); perch(bird, .1); drawBird(bird, 0, 0, t > tLle - .3 ? -1 : 1);
  E.cam(v3(lerp(.8, .6, lt), 2.6, lerp(2.1, 1.8, lt)), v3(.1, 2.28, 0), 40, shake(t, tRes, .3, .6) + 2); lens = { focus: 1.9, blur: 14 };
  fx = (t) => { X.rays(t, .6, W * .2, -60); N.waves(40, 600, t, clamp((t - C13) / .3), 1, '255,180,220'); H.notes(160, 720, t, C13, .9, 5);
    N.duoBar(W / 2, 360, 1, clamp((t - C13) / (tRes - C13 + .2)), t, 1); if (t > tPri - .05 && t < tRes) F.pill('POR PRIMERA VEZ EN AÑOS', W / 2, 520, 60, '#e86a9a', tPri - .05, t);
    if (t > tRes) { E.flash((1 - (t - tRes) / .2) * .5, '255,230,200'); TK.stamp('¡LA RESPUESTA!', W / 2, 540, 96, tRes, t, -.07, '#ffd23f'); } E.vignette(.5); };
}, { hard: true });
// 14 — "El pájaro voló hacia el sonido." chase shot: the bird flies between the trees toward the music
const C15 = CUT(15), tVol = T(14, 'voló');
S(C14, C15, 'FG', 'dawn', (t, lt) => {
  only(FG); const f = clamp((t - tVol + .25) / (C15 - tVol + .25)); const bx = lerp(.1, 4.6, f), bz = lerp(0, -8.4, f), by = 2.47 + Math.sin(f * Math.PI) * .9;
  perch(bird, bx, by, bz); drawBird(bird, f > 0 ? flapK(t, 7) : 0, 0, 1);
  E.cam(v3(bx - 1.2, by + .3, bz + 2.4), v3(bx + .3, by, bz - .6), 44, Math.sin(t * 3) * 4); lens = { focus: 2.6, blur: 9 };
  fx = (t) => { if (f > 0) F.wind(t, .5, -1, 30); H.notes(W - 160, 700, t, C14, .8, 4); E.vignette(.5); };
}, { hard: true });
// 15 — "No encontró una pareja." it lands near the big tree; the branch beside it is empty
const C16 = CUT(16), tNo = T(15, 'no'), tPa = T(15, 'pareja.');
S(C15, C16, 'FG', 'gray', (t, lt) => {
  only(FG); bird.position.set(5.7, 2.98, -8.8); drawBird(bird, 0, 0, t > tPa ? -1 : 1);
  E.cam(v3(lerp(4.4, 4.7, lt), 3.0, lerp(-6.6, -7.0, lt)), v3(5.9, 2.9, -9.0), 40, -2); lens = { focus: 2.2, blur: 13 };
  fx = (t) => { const [x, y] = birdXY(bird); TK.sticker('?', x + (t > tPa ? -120 : 120), y - 150, 120, '#ffffff', tNo, t, .1); if (t > tPa - .05) TK.stamp('NO ERA SU PAREJA', W / 2, 340, 88, tPa - .05, t, -.06, '#ffffff'); E.vignette(.55); };
}, { hard: true });
// 16 — "Encontró a un viejo silbando con lágrimas en los ojos," reveal: don Ernesto under the tree, whistling, crying
const C17 = CUT(17), tVie = T(16, 'viejo'), tLag = T(16, 'lágrimas');
S(C16, C17, 'FG', 'dawn', (t, lt) => {
  only(FG, ernesto); bird.position.set(5.7, 2.98, -8.8); drawBird(bird, 0, 0, -1);
  ernesto.set(4.6, 0, -8.1); ernesto.draw({ face: 'awe', facing: 1, look: [.6, .8], armL: [10, 10], armR: [-20, -20], sticker: t > tLag - .1 ? 'tear' : null, stickerK: 1.3, headTilt: 6 });
  const k = easeOut(0, C17 - C16, lt); E.cam(v3(lerp(3.2, 3.6, k), lerp(1.9, 1.6, k), lerp(-4.2, -5.6, k)), v3(5.0, lerp(1.3, 1.05, k), -8.4), 42, 2); lens = { focus: lerp(4.2, 3.0, k), blur: 10 };
  fx = (t) => { X.rays(t, .6, W * .9, -60); const [x, y] = TK.toScreen(4.75, 1.72, -8.1); H.notes(x + 40, y, t, C16, 1, 6); if (t > tVie - .05) F.pill('UN VIEJO SILBANDO', W / 2, 330, 70, '#8a6a2a', tVie - .05, t); E.vignette(.5); };
}, { hard: true });
// 17 — "para que el último de su especie no se fuera sin que nadie le contestara." the bird lands on his hand; both sing; wide sunrise
const tNad = T(17, 'nadie'), tCont = T(17, 'contestara.'), tUl = T(17, 'último');
S(C17, END, 'FG', 'dawn', (t, lt) => {
  only(FG, ernesto); const f = easeOut(C17, C17 + 1.1, t); const hx = 4.98, hy = 1.48, hz = -8.05;
  bird.position.set(lerp(5.7, hx, f), lerp(2.98, hy, f) + Math.sin(f * Math.PI) * .3, lerp(-8.8, hz, f)); drawBird(bird, f < 1 ? flapK(t, 7) : 0, t > tNad ? singK(t) : 0, -1);
  ernesto.set(4.6, 0, -8.1); ernesto.draw({ face: t > tNad ? 'blissful' : 'awe', facing: 1, look: [.8, .2], armL: [10, 10], armR: [-80, -10], sticker: 'tear', stickerK: 1.3 });
  const k = easeOut(tCont, END, t); E.cam(v3(lerp(3.9, 2.0, k), lerp(1.3, 2.2, k), lerp(-6.2, -1.8, k)), v3(4.8, lerp(.98, 1.5, k), -8.2), 42, lerp(1, -2, k)); lens = { focus: lerp(2.6, 6.6, k), blur: lerp(12, 5, k) };
  fx = (t) => { X.rays(t, .7, W * .85, -60); const [x, y] = TK.toScreen(4.75, 1.72, -8.1); H.notes(x + 30, y, t, C17, 1, 6); if (t > tNad) songNotes(t, tNad, bird);
    if (t > tUl - .05 && t < tCont) F.pill('EL ÚLTIMO DE SU ESPECIE', W / 2, 330, 64, '#3a7ad8', tUl - .05, t); if (t > tCont) N.duoBar(W / 2, 360, 1, 1, t, ss(tCont, tCont + .3, t), { l: 'ÉL', r: 'DON ERNESTO' });
    TK.blackout(ss(END - .5, END, t)); E.vignette(.45); };
}, { hard: true });

E.run({
  duration: END, sets: { FG, IN }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, -2), 26); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.1, push: .045, kick: .12 }, xfade: 4 / 30,
});
