// LOS DOS PLATOS — guion del usuario (canal historias con giro), cartoon 3D, grado cine, 60 fps, voz narrador Jorge, ~33 s.
// El anciano que sirve dos platos cada noche en su cocina pequeña de luz cálida, los vecinos que susurran en el pasillo,
// el niño que pregunta «¿para quién es el otro plato?», los años después bajo la lluvia con una maleta, el viejo
// edificio, la puerta abierta, la silla vacía… y los dos platos todavía calientes con la nota.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
L.cine({ sat: 1.3, contrast: .42, split: 1, grain: .05, ca: 1.5 });
const { T, CUT, SEG, END, WD } = await K.timing('platos');

// =============== SMALL KITCHEN (warm) ===============
const R = TK.room({ wall: '#d8a06a', wall2: '#c8905a', floor: '#8a5a3a', door: '#6a3a22', lampI: 4 }); const AP = R.G;
R.bed.visible = false; R.desk.visible = false;
{ const { g, t } = R.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0a1030'); gr.addColorStop(1, '#2a3a70'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(180, 70, 22, 0, 7); g.fill(); t.needsUpdate = true; }
const tbl = new THREE.Group(); tbl.position.set(0, 0, -1.2); AP.add(tbl);
{ const top = L.rbox(1.6, .08, .9, .03, '#a8703a', 'wood'); top.position.y = .82; tbl.add(top); const cloth = L.rbox(1.0, .01, .95, .005, '#e8453c', 'grain'); cloth.position.y = .87; tbl.add(cloth);
  for (const x of [-.7, .7]) for (const z of [-.35, .35]) { const lg = L.pbox(.07, .82, .07, '#6a3e22', 'wood'); lg.position.set(x, .41, z); tbl.add(lg); } }
const chairs = []; for (const s of [-1, 1]) { const c = new THREE.Group(); c.position.set(s * 1.05, 0, -1.2); AP.add(c); const seat = L.rbox(.5, .06, .5, .02, '#8a5634', 'wood'); seat.position.y = .48; c.add(seat); const back = L.rbox(.06, .6, .5, .02, '#8a5634', 'wood'); back.position.set(s * .25, .8, 0); c.add(back); for (const x of [-.2, .2]) for (const z of [-.2, .2]) { const lg = L.pbox(.04, .48, .04, '#6a3e22', 'wood'); lg.position.set(x, .24, z); c.add(lg); } chairs.push(c); }
const dishes = []; for (const s of [-1, 1]) { const d = new THREE.Group(); d.position.set(s * .42, .88, -1.2); AP.add(d); const p = L.pmesh(new THREE.CylinderGeometry(.2, .16, .03, 24), L.paint('#ffffff', 'grain')); d.add(p);
  const soup = L.pmesh(new THREE.CylinderGeometry(.15, .15, .02, 20), L.paint('#e8a03a', 'grain')); soup.position.y = .02; d.add(soup);
  for (let i = 0; i < 4; i++) { E.srand(i * 3 + (s > 0 ? 9 : 1)); const f = L.pmesh(new THREE.SphereGeometry(.03, 8, 6), L.paint(['#3fa85a', '#e8453c', '#ffd23f'][i % 3], 'grain')); f.position.set(E.rr(-.08, .08), .04, E.rr(-.08, .08)); d.add(f); }
  const sp = L.pbox(.03, .01, .22, '#c8ccd4', 'metal'); sp.position.set(s * -.26, 0, 0); d.add(sp); dishes.push(d); }
const noteCard = TK.board(200, 140, .3, (g, w, h) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.lineWidth = 8; g.strokeStyle = '#8a6a4a'; g.strokeRect(4, 4, w - 8, h - 8); g.strokeStyle = '#4a4a7a'; g.lineWidth = 4; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(30, 45 + i * 30); g.quadraticCurveTo(100, 35 + i * 30, 170, 45 + i * 30); g.stroke(); } });
noteCard.rotation.x = -Math.PI / 2.3; noteCard.position.set(0, .9, -.95); AP.add(noteCard);
const stoveA = L.rbox(1.0, .9, .7, .05, '#e8e8ee', 'metal', { metal: .3, rough: .35 }); stoveA.position.set(-3.6, .45, -2.4); AP.add(stoveA);
const pot = L.pmesh(new THREE.CylinderGeometry(.25, .22, .3, 20), L.paint('#c87a4a', 'metal', { metal: .5, rough: .3 })); pot.position.set(-3.6, 1.05, -2.4); AP.add(pot);
const lampShade = L.pmesh(new THREE.ConeGeometry(.4, .35, 20, 1, true), L.paint('#e8c060', 'grain')); lampShade.material.side = THREE.DoubleSide; lampShade.position.set(0, 2.7, -1.2); AP.add(lampShade);
const tblLt = new THREE.PointLight('#ffc878', 14, 6, 1.5); tblLt.position.set(0, 2.4, -1.2); AP.add(tblLt);
const frameP = TK.board(240, 200, .8, (g, w, h) => { g.fillStyle = '#e8d0a0'; g.fillRect(0, 0, w, h); g.lineWidth = 16; g.strokeStyle = '#8a5a34'; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#f4ead8'; g.beginPath(); g.arc(120, 80, 26, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#c86a8a'; g.beginPath(); g.ellipse(120, 150, 30, 40, 0, 0, 7); g.fill(); g.stroke(); });
frameP.position.set(1.6, 2.6, -2.88); AP.add(frameP);

// =============== HALLWAY of the building ===============
const HW = new THREE.Group();
{ const fl = L.pbox(3.2, .2, 16, '#7a5a44', 'tiles', { scale: .5 }); fl.position.set(0, -.1, -3); HW.add(fl);
  const ce = L.pbox(3.2, .15, 16, '#e8dcc8', 'plaster'); ce.position.set(0, 3.0, -3); HW.add(ce);
  for (const s of [-1, 1]) { const w = L.pbox(.15, 3, 16, '#c8b48a', 'plaster', { scale: .5 }); w.position.set(s * 1.6, 1.5, -3); HW.add(w); const sk = L.pbox(.16, .9, 16, '#6a8a5a', 'plaster'); sk.position.set(s * 1.6, .45, -3); HW.add(sk);
    for (let i = 0; i < 3; i++) { const d = L.pbox(.08, 2.1, 1.0, '#6a3a22', 'wood'); d.position.set(s * 1.52, 1.05, 2 - i * 4.4); HW.add(d); const n = TK.board(100, 60, .22, (g) => { g.fillStyle = '#c8a040'; g.fillRect(0, 0, 100, 60); TK.text(g, String(i + 1 + (s > 0 ? 3 : 0)), 50, 32, 40, INK); }); n.position.set(s * 1.47, 1.7, 2 - i * 4.4); n.rotation.y = -s * Math.PI / 2; HW.add(n); } }
  const endW = L.pbox(3.2, 3, .15, '#c8b48a', 'plaster'); endW.position.set(0, 1.5, -10.8); HW.add(endW); }
const endDoor = L.pbox(1.0, 2.1, .08, '#6a3a22', 'wood'); endDoor.position.set(-.2, 1.05, -10.6); HW.add(endDoor);
const endGlow = new THREE.Mesh(new THREE.PlaneGeometry(.5, 2.1), new THREE.MeshBasicMaterial({ color: '#ffc878', toneMapped: false })); endGlow.position.set(.55, 1.05, -10.7); HW.add(endGlow);
const hwBulbs = []; for (let i = 0; i < 4; i++) { const b = L.pmesh(new THREE.SphereGeometry(.12, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff0c8', toneMapped: false }), false); b.position.set(0, 2.8, 3 - i * 4); HW.add(b); hwBulbs.push(b); }
const hwLt = new THREE.PointLight('#ffe0b0', 10, 12, 1.3); hwLt.position.set(0, 2.6, 0); HW.add(hwLt);
const doorLt = new THREE.PointLight('#ffb860', 0, 6, 1.4); doorLt.position.set(.4, 1.2, -9.8); HW.add(doorLt);

// =============== RAINY STREET + old building ===============
const ST = new THREE.Group();
{ const g = L.terrain(160, 40, '#2a2e3a', .05, 'gravel', { scale: .5, flatR: 30, freq: .05, seed: 4 }); ST.add(g);
  const road = L.pbox(160, .02, 7, '#1c1e26', 'gravel', { rough: .15, metal: .3 }); road.position.set(0, .02, 4); ST.add(road);
  const walk = L.pbox(160, .12, 2.4, '#5a5a64', 'tiles'); walk.position.set(0, .06, .2); ST.add(walk);
  for (const [x, h, c] of [[-14, 14, '#5a4a6a'], [-7.5, 10, '#6a5a4a'], [8, 12, '#4a5a6a'], [15, 16, '#5a4a4a']]) { const tw = TK.tower(6, h, 6, c, { lit: true, seed: x }); tw.position.set(x, 0, -4.5); ST.add(tw); } }
const oldB = TK.tower(7, 9, 6, '#8a6a4a', { lit: false, seed: 7 }); oldB.position.set(.4, 0, -4.2); ST.add(oldB);
const oldDoor = L.pbox(1.3, 2.3, .1, '#4a2a18', 'wood'); oldDoor.position.set(.4, 1.15, -1.15); ST.add(oldDoor);
const oldWin = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.0), new THREE.MeshBasicMaterial({ color: '#ffc878', toneMapped: false })); oldWin.position.set(2.2, 4.4, -1.18); ST.add(oldWin);
const lamps = []; for (const x of [-4.5, 5]) { const p = L.pbox(.12, 4, .12, '#2a2a30', 'metal'); p.position.set(x, 2, 1.1); ST.add(p); const b = L.pmesh(new THREE.SphereGeometry(.22, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffe8b0', toneMapped: false }), false); b.position.set(x, 4.1, 1.1); ST.add(b); const l = new THREE.PointLight('#ffd890', 18, 10, 1.4); l.position.set(x, 3.8, 1.3); ST.add(l); lamps.push(l); }

// =============== cast ===============
const anciano = new Toon({ shirt: '#a8784a', pants: '#4a3a30', pattern: 'vstripes', patternColor: '#c89a6a', hair: { color: '#ececf0', style: 'side' }, beard: '#ececf0', glasses: true, build: 'stout', h: 1.68, seed: 11 });
const nino = new Toon({ shirt: '#ffd23f', pants: '#3a6ad8', pattern: 'stripes', patternColor: '#ffffff', hair: { color: '#3a2214', style: 'spiky' }, build: 'kid', seed: 15 });
const joven = new Toon({ shirt: '#4a5a6a', pants: '#2a2f3a', collar: '#8a9aa8', hair: { color: '#3a2214', style: 'spiky' }, seed: 15 });
const vecina = new Toon({ shirt: '#e86a8a', pants: '#8a3a5a', hair: { color: '#c8c8d0', style: 'bun' }, h: 1.62, seed: 21 });
const vecino = new Toon({ shirt: '#5aa88a', pants: '#3a4a3a', hat: 'flatcap', hatColor: '#6a5a44', hair: { color: '#5a4a3a', style: 'side' }, build: 'stout', seed: 3 });
const cast = [anciano, nino, joven, vecina, vecino];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
const steam = (t, s = 1) => dishes.forEach((d) => { if (!d.visible) return; const [x, y] = TK.toScreen(d.position.x, d.position.y + .05, d.position.z); TK.smoke(x, y - 20, t, s); });
const suitcase = (side = 1) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y + 70); g.beginPath(); g.roundRect(-70, -50, 140, 110, 12); g.fillStyle = '#7a4a26'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(-20, -50); g.lineTo(-20, -70); g.lineTo(20, -70); g.lineTo(20, -50); g.stroke(); g.fillStyle = '#c8a040'; g.fillRect(-60, -6, 120, 10); g.restore(); };
const umbrellaOff = null;
const rain = (t, a = 1) => { if (a <= 0) return; F.fallLines(t, .55 * a, 70, '200,220,255'); ctx.save(); ctx.globalAlpha = .12 * a; ctx.fillStyle = '#1a2a50'; ctx.fillRect(0, 0, W, H); ctx.restore(); };
function bigNote(t, t0, lines, o = {}) {
  if (t < t0) return; const pop = backOut(t0, t0 + .25, t), k = easeOut(t0 + .1, t0 + .45, t); ctx.save(); ctx.translate(W / 2, o.y ?? 720); ctx.rotate(-.03); ctx.scale(pop * (o.s ?? 1), pop * (o.s ?? 1));
  const w = 800, h = lerp(120, 460, k); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16; ctx.fillStyle = '#fbf3df'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 10); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(120,90,50,.3)'; ctx.lineWidth = 3; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-w / 2 + 30, -h / 2 + h * i / 4); ctx.lineTo(w / 2 - 30, -h / 2 + h * i / 4); ctx.stroke(); }
  if (k > .9) lines.forEach(([s, size, kk, col], i) => X.hand(ctx, s, 0, -h / 2 + 120 + i * size * 1.25, size, kk, col ?? '#2a2a5a'));
  ctx.restore();
}

const ENV = {
  warm: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffd8a8', hemiGround: '#6a4a2a', hemiI: 1.1, sunI: 1.2, sunColor: '#ffc890', sunDir: [.4, .9, .9], exposure: 1.14, tint: '#fff0de' },
  hall: { skyTop: '#223', skyBot: '#334', fog: ['#4a3a2a', 6, 18], hemiSky: '#ffe0b0', hemiGround: '#3a2a1e', hemiI: 1.0, sunI: .8, sunColor: '#ffd8a0', sunDir: [.3, 1, .6], exposure: 1.1, tint: '#fff0dc' },
  hallDark: { skyTop: '#223', skyBot: '#334', fog: ['#141822', 4, 14], hemiSky: '#8a9ac8', hemiGround: '#14141c', hemiI: .55, sunI: .4, sunColor: '#a8b8e0', sunDir: [.3, 1, .6], exposure: 1.05, tint: '#d8e0f4' },
  rain: { skyTop: '#0a0e20', skyBot: '#1e2640', fog: ['#1a2236', 14, 70], hemiSky: '#6a7ab0', hemiGround: '#14161e', hemiI: .8, sunI: .7, sunColor: '#a8b8e0', sunDir: [-.4, .9, .6], exposure: 1.15, tint: '#c8d4f0' },
  empty: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#b8c4e0', hemiGround: '#3a3030', hemiI: .8, sunI: .7, sunColor: '#ffd8a0', sunDir: [.4, .9, .9], exposure: 1.08, tint: '#f0ecf0' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const resetAP = () => { dishes.forEach(d => d.visible = true); noteCard.visible = false; R.leaf.visible = true; tblLt.intensity = 14; };

// ===================== SHOTS =====================
// 0 — "Todas las noches servía dos platos… aunque vivía solo." the warm little kitchen; he sets the second plate
const C1 = CUT(1), tDos = T(0, 'dos'), tAun = T(0, 'aunque'), tSol = T(0, 'solo.');
S(0, C1, 'AP', 'warm', (t, lt) => {
  only(AP, anciano); resetAP(); dishes[1].visible = t > tDos + .3;
  anciano.set(.55, 0, -.4); anciano.draw({ face: 'content', facing: -1, look: [-.6, .6], lean: 10, armL: [10, 10], armR: [t < tDos + .4 ? -70 : -20, t < tDos + .4 ? -20 : -20], blink: bl(t, 1) });
  const k = easeOut(0, C1, lt); E.cam(v3(lerp(.6, .2, k), lerp(2.4, 2.0, k), lerp(4.4, 3.6, k)), v3(0, lerp(1.0, 1.15, k), -1.0), 44, lerp(-3, 0, k)); lens = { focus: lerp(4.4, 3.4, k), blur: 7 };
  fx = (t) => { steam(t, .8); TK.title(t, ['SERVÍA', 'DOS PLATOS…'], tAun - .1, ['#ffffff', '#ffd23f'], 260, 112); if (t > tSol - .1) TK.stamp('VIVÍA SOLO', W / 2, 330, 104, tSol - .1, t, -.07, '#ffffff'); E.vignette(.5); };
});
// 1 — "Los vecinos decían que había perdido la cabeza." two neighbours whispering in the hallway, side-eye at his door
const C2 = CUT(2), tCab = T(1, 'cabeza.');
S(C1, C2, 'HW', 'hall', (t, lt) => {
  only(HW, vecina, vecino); doorLt.intensity = 0; endGlow.visible = false;
  vecina.set(-.45, 0, .4); vecina.draw({ face: 'suspicious', facing: 1, look: [1, 0], lean: 10, armL: [120, -40], armR: [-10, -10], talk: talk(t, C1 + .1, tCab) });
  vecino.set(.4, 0, .3); vecino.draw({ face: 'cheeky', facing: -1, look: [-1, 0], lean: 8, armL: [10, 10], armR: [-150, -60] });
  E.cam(v3(lerp(.3, .1, lt), 1.55, lerp(3.4, 3.0, lt)), v3(0, 1.35, .2), 44, -2); lens = { focus: 3.0, blur: 9 };
  fx = (t) => { X.speech('psst… ¡está loco!', W / 2 - 60, 380, 62, C1 + .2, t, { tail: -1 }); if (t > tCab) { E.bigText('¿?', W / 2 + 280, 560, 110, { scale: backOut(tCab, tCab + .2, t) }); F.pill('PERDIÓ LA CABEZA', W / 2, 1640, 66, '#8a3ad8', tCab, t); } E.vignette(.5); };
}, { hard: true });
// 2 — "Un día, un niño del edificio se atrevió a preguntarle:" the boy peeks in through the open door
const C3 = CUT(3), tNin = T(2, 'niño');
S(C2, C3, 'AP', 'warm', (t, lt) => {
  only(AP, nino, anciano); resetAP(); R.leaf.visible = false;
  nino.set(2.4, 0, .6); nino.draw({ face: 'suspicious', facing: -1, look: [-1, 0], lean: -6, armL: [10, 10], armR: [-60, -60], blink: bl(t, 2) });
  anciano.set(1.05, .22, -1.2); anciano.draw(Object.assign({}, E.POSES.sit, { face: 'content', facing: 1, look: [1, 0] }));
  E.cam(v3(lerp(1.4, 1.6, lt), 1.5, lerp(6.2, 5.6, lt)), v3(1.7, 1.0, -.3), 44, 2); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { steam(t, .7); if (t > tNin) F.pill('UN NIÑO DEL EDIFICIO', W / 2, 330, 66, '#2a6ad8', tNin, t); E.vignette(.5); };
}, { hard: true });
// 3 — "«¿Para quién es el otro plato?»" the boy at the table edge pointing at the empty plate
const C4 = CUT(4);
S(C3, C4, 'AP', 'warm', (t, lt) => {
  only(AP, nino, anciano); resetAP();
  nino.set(-.6, 0, -.3); nino.draw({ face: 'think', facing: 1, look: [.6, .5], armL: [10, 10], armR: [-90, -10], talk: talk(t, C3 + .05, C4 - .1) });
  anciano.set(.6, 0, -.5); anciano.draw({ face: 'smile', facing: -1, look: [-1, .3], armL: [10, 10], armR: [-10, -10] });
  E.cam(v3(0, 1.5, lerp(3.4, 3.0, lt)), v3(0, 1.1, -.6), 44, 0); lens = { focus: 3.1, blur: 9 };
  fx = (t) => { steam(t, .8); X.speech('«¿PARA QUIÉN ES\nEL OTRO PLATO?»', W / 2 - 40, 380, 64, C3 + .05, t, { tail: -1 }); E.vignette(.5); };
}, { hard: true });
// 4 — "«Para quien lo necesite», respondió." tight on the old man, calm smile, warm light
const C5 = CUT(5), tNec = T(4, 'necesite»,');
S(C4, C5, 'AP', 'warm', (t, lt) => {
  only(AP, anciano); resetAP();
  anciano.set(.0, 0, -.3); anciano.draw({ face: 'blissful', facing: -1, look: [-.5, 0], armL: [10, 10], armR: [-10, -10], talk: talk(t, C4 + .05, tNec + .3) });
  E.cam(v3(-.1, 1.5, lerp(2.4, 2.1, lt)), v3(0, 1.4, -.3), 38, 1); lens = { focus: 2.1, blur: 15 };
  fx = (t) => { X.rays(t, .5, W * .75, -80); X.speech('«PARA QUIEN\nLO NECESITE»', W / 2, 360, 70, C4 + .05, t, { tail: 1 }); E.vignette(.55); };
});
// 5 — "El niño se rió y se fue." the boy laughs, runs out the door
const C6 = CUT(6), tFue = T(5, 'fue.');
S(C5, C6, 'AP', 'warm', (t, lt) => {
  only(AP, nino); resetAP(); R.leaf.visible = t > tFue + .3; const run = easeOut(tFue - .3, C6, t);
  nino.set(lerp(1.4, 4.4, run), 0, lerp(.4, 1.2, run)); nino.draw(Object.assign(run > .05 ? E.runPose(t, 1.8) : { armL: [150, 0], armR: [-20, -20] }, { face: 'grin', facing: 1, look: [-.6, 0], squash: .04 * Math.abs(Math.sin(t * 14)) }));
  E.cam(v3(1.2, 1.3, lerp(4.4, 4.0, lt)), v3(lerp(1.6, 3.4, run), 1.0, .6), 44, 0); lens = { focus: 3.6, blur: 7 };
  fx = (t) => { for (const [i, x, y] of [[0, 300, 500], [1, 760, 450]]) if (t > C5 + i * .2 && t < tFue + .2) E.bigText('JAJA', x, y, 80, { scale: backOut(C5 + i * .2, C5 + i * .2 + .2, t), color: '#ffd23f', rot: i ? .15 : -.15 }); if (t > tFue + .3) TK.stamp('¡PUM!', W / 2, 360, 100, tFue + .3, t, -.1, '#ffffff'); E.vignette(.5); };
}, { hard: true });
// 6 — "Pero años después, ese niño ya creció y la vida se le derrumba." night rain; the grown man with a suitcase
const C7 = CUT(7), tAno = T(6, 'años'), tCre = T(6, 'creció'), tDer = T(6, 'derrumba.');
S(C6, C7, 'ST', 'rain', (t, lt) => {
  only(ST, joven);
  joven.set(-2.6, 0, .6); joven.draw({ face: t > tDer ? 'crying' : 'sad', facing: 1, look: [.3, .5], armL: [10, 10], armR: [-10, -10], headTilt: -6, extra: suitcase(0), sticker: t > tDer ? 'tear' : null, stickerK: 1.2 });
  const k = easeOut(0, C7 - C6, lt); E.cam(v3(lerp(-1.2, -2.0, k), lerp(2.4, 1.7, k), lerp(7.0, 4.6, k)), v3(-2.6, 1.3, .4), 44, shake(t, tDer, .3, .5) - 3); lens = { focus: lerp(6.4, 4.2, k), blur: 7 };
  fx = (t) => { rain(t); if (t > tAno - .05 && t < tCre) TK.stamp('AÑOS DESPUÉS', W / 2, 360, 104, tAno - .05, t, -.06, '#ffd23f'); if (t > tDer) { E.flash((1 - (t - tDer) / .15) * .6, '200,220,255'); F.pill('SU VIDA SE DERRUMBA', W / 2, 330, 66, '#3a4a7a', tDer, t); } E.vignette(.55); };
}, { hard: true });
// 7 — "Perdió el trabajo y no tiene a dónde ir." sitting on the kerb in the rain, a phone: «despedido»
const C8 = CUT(8), tTra = T(7, 'trabajo'), tIr = T(7, 'ir.');
S(C7, C8, 'ST', 'rain', (t, lt) => {
  only(ST, joven);
  joven.set(-2.6, .12, .9); joven.draw(Object.assign({}, E.POSES.sit, { face: 'sad', facing: 1, look: [.2, .8], armL: [40, 70], armR: [-40, -70], headTilt: -10, legL: [70, -100], legR: [65, -95] }));
  E.cam(v3(-2.2, 1.0, lerp(3.6, 3.2, lt)), v3(-2.6, .9, .8), 42, -2); lens = { focus: 2.7, blur: 11 };
  fx = (t) => { rain(t); if (t > tTra - .05) TK.phone(W - 230, 560, 220, (g, sw, sh) => { g.fillStyle = '#18233a'; g.fillRect(0, 0, sw, sh); TK.text(g, 'JEFE', sw / 2, sh * .28, 44, '#ffffff'); TK.text(g, 'DESPEDIDO', sw / 2, sh * .48, 30, '#ff6a5a'); }, { rot: .08, scale: backOut(tTra - .05, tTra + .2, t) });
    if (t > tIr - .1) F.pill('SIN A DÓNDE IR', W / 2, 330, 72, '#3a3a5a', tIr - .1, t); E.vignette(.6); };
}, { hard: true });
// 8 — "Sin saber por qué, termina caminando hasta el viejo edificio." he walks with the suitcase toward the old block
const C9 = CUT(9), tCam = T(8, 'caminando'), tEdi = T(8, 'edificio.');
S(C8, C9, 'ST', 'rain', (t, lt) => {
  only(ST, joven); const w = clamp((t - C8) / (C9 - C8));
  joven.set(lerp(-3.4, .2, w), 0, lerp(1.4, .2, w)); joven.draw(Object.assign(E.walkPose(t, 1.1, .9), { back: w > .4, face: 'sad', facing: 1, look: [.4, -.2], armR: [-10, -10], extra: suitcase(0) }));
  const k = easeOut(0, C9 - C8, lt), jx = lerp(-3.4, .2, w); E.cam(v3(jx * .6 + .2, lerp(1.7, 2.1, k), lerp(8.6, 8.0, k)), v3(jx * .6 + .2, lerp(1.6, 2.4, k), -1), 46, 0); lens = { focus: 8, blur: 4 };
  fx = (t) => { rain(t, .9); if (t > tEdi - .05) F.pill('EL VIEJO EDIFICIO', W / 2, 330, 72, '#8a5a34', tEdi - .05, t); E.vignette(.5); };
}, { hard: true });
// 9 — "La puerta está abierta." the hallway; at the end, the old man's door ajar, warm light spilling out
const C10 = CUT(10), tAbi = T(9, 'abierta.');
S(C9, C10, 'HW', 'hallDark', (t, lt) => {
  only(HW, joven); endGlow.visible = true; doorLt.intensity = 6 + Math.sin(t * 7) * .5; endDoor.rotation.y = 0;
  joven.set(.2, 0, -4.5); joven.draw({ back: true, facing: 1, armL: [10, 10], armR: [-10, -10], extra: suitcase(0) });
  const k = easeOut(0, C10 - C9, lt); E.cam(v3(.1, 1.7, lerp(1.4, -.6, k)), v3(.1, 1.3, -10), 46, 0); lens = { focus: lerp(8, 6, k), blur: 5 };
  fx = (t) => { if (t > tAbi - .05) F.pill('ABIERTA', W / 2, 330, 84, '#c87a2a', tAbi - .05, t); E.vignette(.62); };
}, { hard: true });
// 10 — "El anciano ya no está…" inside: the empty chair, a dusty glow, the photo on the wall
const C11 = CUT(11), tEst = T(10, 'está…');
S(C10, C11, 'AP', 'empty', (t, lt) => {
  only(AP); resetAP(); dishes.forEach(d => d.visible = false); tblLt.intensity = 9;
  E.cam(v3(lerp(1.6, 1.3, lt), 1.2, lerp(1.6, 1.2, lt)), v3(1.05, .8, -1.3), 40, -2); lens = { focus: 2.7, blur: 12 };
  fx = (t) => { if (t > tEst - .1) F.pill('YA NO ESTÁ', W / 2, 330, 84, '#4a4a5a', tEst - .1, t); ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = .45; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H); ctx.restore(); E.vignette(.65); };
}, { hard: true });
// 11 — "Pero en la mesa hay dos platos servidos, todavía calientes, y una nota:" the table: two steaming plates, a folded card
const C12 = CUT(12), tPla = T(11, 'platos'), tCal = T(11, 'calientes,'), tNot = T(11, 'nota:');
S(C11, C12, 'AP', 'warm', (t, lt) => {
  only(AP, joven); resetAP(); noteCard.visible = true;
  joven.set(1.9, 0, .2); joven.draw({ face: t > tCal ? 'shock' : 'awe', facing: -1, look: [-1, .6], armL: [10, 10], armR: [-10, -10], extra: suitcase(0), sticker: t > tNot ? 'tear' : null, stickerK: 1 });
  const k = easeOut(0, C12 - C11, lt); E.cam(v3(lerp(-.2, .1, k), lerp(2.3, 1.9, k), lerp(2.6, 1.9, k)), v3(.1, .95, -1.1), 42, 0); lens = { focus: lerp(2.2, 1.7, k), blur: 11 };
  fx = (t) => { steam(t, 1.1); X.rays(t, .45, W / 2, -80); if (t > tPla - .05) F.pill('DOS PLATOS', W / 2, 330, 84, '#e8853a', tPla - .05, t); if (t > tCal) F.pill('¡CALIENTES!', W / 2, 460, 74, '#e8453c', tCal, t); E.vignette(.5); };
});
// 12 — "«Sabía que algún día vendrías.»" the note in close-up; then the wide shot: him at the table, two plates
const tSab = T(12, 'sabía'), tVen = T(12, 'vendrías.»');
S(C12, END, 'AP', 'warm', (t, lt) => {
  only(AP, joven); resetAP(); noteCard.visible = true; const k = easeOut(tVen, END, t);
  joven.set(1.05, .22, -1.2); joven.draw(Object.assign({}, E.POSES.sit, { face: 'crying', facing: -1, look: [-1, .5], sticker: 'tear', stickerK: 1.2 }));
  E.cam(v3(lerp(0, .2, k), lerp(2.0, 2.3, k), lerp(2.6, 4.4, k)), v3(.2, 1.0, -1.2), 44, 0); lens = { focus: lerp(2.8, 4.2, k), blur: lerp(10, 5, k) };
  fx = (t) => { steam(t, 1); X.rays(t, .5, W * .7, -80); bigNote(t, C12, [['Sabía que', 92, (t - C12 - .1) / .5], ['algún día', 92, (t - C12 - .5) / .5], ['vendrías.', 92, (t - tVen) / .5, '#a8283a']], { y: lerp(640, 470, k), s: lerp(1, .7, k) });
    TK.blackout(ss(END - .5, END, t)); E.vignette(.45); };
}, { hard: true });

E.run({
  duration: END, sets: { AP, HW, ST }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, 0), 22); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.1, push: .045, kick: .12 }, xfade: 4 / 30,
});
