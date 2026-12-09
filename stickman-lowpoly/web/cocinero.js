// EL COCINERO QUE NADIE RESPETABA — guion del usuario (canal historias con giro), cartoon 3D, grado cine, 60 fps,
// voz narrador Jorge, ~33 s.
// La cocina de un restaurante de lujo, el señor mayor con delantal sencillo, el plato que cae a la basura en cámara
// lenta, los meseros grabando, la libretita, la muchacha que lava platos compartiendo su sándwich, la reunión del
// viernes, el delantal que cae y debajo un traje, el chef pálido… y la nueva jefa de cocina.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
L.cine({ sat: 1.3, contrast: .42, split: 1, grain: .05, ca: 1.5 });
const { T, CUT, SEG, END, WD } = await K.timing('cocinero');

// =============== KITCHEN ===============
const KR = TK.room({ wall: '#e8eef2', wall2: '#dfe6ec', floor: '#3a3a40', door: '#8a929c', lampI: 6 }); const KT = KR.G;
KR.bed.visible = false; KR.desk.visible = false; KR.win.visible = false;
const tiles = TK.board(512, 256, 12, (g, w, h) => { g.fillStyle = '#f4f8fa'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8d4dc'; g.lineWidth = 3; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
tiles.position.set(0, 3, -2.87); KT.add(tiles);
const steel = (w, h, d, x, y, z) => { const m = L.rbox(w, h, d, .04, '#c8ced6', 'metal', { metal: .7, rough: .25 }); m.position.set(x, y, z); KT.add(m); return m; };
steel(6.5, .95, 1.0, .6, .48, -2.3); steel(6.6, .06, 1.05, .6, .98, -2.3); // back counter
steel(3.0, .95, 1.1, -3.4, .48, 2.6); steel(3.1, .06, 1.15, -3.4, .98, 2.6); // island (off to the side, never between camera and cast)
const hood = L.rbox(3.2, .7, 1.2, .08, '#b4bcc6', 'metal', { metal: .7, rough: .3 }); hood.position.set(1.4, 3.3, -2.3); KT.add(hood);
for (let i = 0; i < 4; i++) { const p = L.pmesh(new THREE.CylinderGeometry(.24, .2, .12, 20), L.paint('#2a2a30', 'metal', { metal: .5, rough: .4 })); p.position.set(.6 + i * .55, 1.08, -2.3); KT.add(p); }
const flames = []; for (let i = 0; i < 4; i++) { const f = TK.board(64, 96, .32, (g) => { g.clearRect(0, 0, 64, 96); const gr = g.createRadialGradient(32, 70, 4, 32, 60, 40); gr.addColorStop(0, '#fff6a0'); gr.addColorStop(.5, '#ff8a2a'); gr.addColorStop(1, 'rgba(255,60,20,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(32, 4); g.quadraticCurveTo(64, 60, 32, 92); g.quadraticCurveTo(0, 60, 32, 4); g.fill(); }, { glow: true }); f.material.transparent = true; f.material.depthWrite = false; f.position.set(.6 + i * .55, 1.05, -2.0); KT.add(f); flames.push(f); }
const pans = []; for (let i = 0; i < 5; i++) { const p = L.pmesh(new THREE.CylinderGeometry(.22 + i * .02, .2, .08, 20), L.paint(['#c87a4a', '#2a2a30', '#c8ced6'][i % 3], 'metal', { metal: .6, rough: .3 })); p.rotation.x = Math.PI / 2; p.position.set(-2.6 + i * .5, 2.4, -2.75); KT.add(p); pans.push(p); }
const shelf = L.rbox(3, .06, .4, .02, '#c8ced6', 'metal', { metal: .6 }); shelf.position.set(-2.2, 1.9, -2.7); KT.add(shelf);
for (let i = 0; i < 6; i++) { const j = L.pmesh(new THREE.CylinderGeometry(.09, .09, .26, 12), L.paint(['#e8453c', '#ffd23f', '#3fb39b', '#ffffff'][i % 4], 'grain')); j.position.set(-3.3 + i * .42, 2.06, -2.7); KT.add(j); }
const sink = new THREE.Group(); sink.position.set(-2.6, 0, -2.3); KT.add(sink);
{ const b = L.rbox(1.6, .95, 1.0, .04, '#c8ced6', 'metal', { metal: .7, rough: .25 }); b.position.y = .48; sink.add(b); const basin = L.rbox(1.1, .1, .6, .03, '#5a6470', 'metal', { metal: .8, rough: .1 }); basin.position.set(0, .98, 0); sink.add(basin);
  const tap = L.pmesh(new THREE.TorusGeometry(.18, .025, 8, 16, Math.PI), L.paint('#e0e4ea', 'metal', { metal: .8, rough: .2 })); tap.position.set(0, 1.18, -.35); sink.add(tap);
  for (let i = 0; i < 7; i++) { const d = L.pmesh(new THREE.CylinderGeometry(.16, .14, .03, 18), L.paint('#ffffff', 'grain')); d.position.set(.5, 1.0 + i * .035, .1); sink.add(d); } }
const bin = new THREE.Group(); bin.position.set(2.6, 0, .9); KT.add(bin);
{ const c = L.pmesh(new THREE.CylinderGeometry(.35, .3, .85, 22, 1, true), L.paint('#3a5a3a', 'metal', { rough: .6 })); c.material.side = THREE.DoubleSide; c.position.y = .43; bin.add(c); const r = L.pmesh(new THREE.TorusGeometry(.35, .03, 8, 24), L.paint('#2a3a2a', 'metal')); r.rotation.x = Math.PI / 2; r.position.y = .86; bin.add(r);
  const trash = L.pmesh(new THREE.CircleGeometry(.33, 18), L.paint('#4a3a2a', 'gravel')); trash.rotation.x = -Math.PI / 2; trash.position.y = .7; bin.add(trash); }
const plate = new THREE.Group(); KT.add(plate);
{ const d = L.pmesh(new THREE.CylinderGeometry(.2, .16, .03, 24), L.paint('#ffffff', 'grain')); plate.add(d);
  for (let i = 0; i < 6; i++) { E.srand(i * 5 + 2); const f = L.pmesh(new THREE.SphereGeometry(E.rr(.03, .06), 10, 8), L.paint(['#e8853a', '#3fa85a', '#c8402a', '#ffd23f'][i % 4], 'grain')); f.position.set(E.rr(-.1, .1), .04, E.rr(-.1, .1)); plate.add(f); } }
const ktLt = new THREE.PointLight('#fff8e8', 12, 16, 1.2); ktLt.position.set(0, 4.2, 1.5); KT.add(ktLt);
const stoveLt = new THREE.PointLight('#ff9a4a', 4, 5, 1.6); stoveLt.position.set(1.4, 1.5, -1.8); KT.add(stoveLt);

// =============== cast ===============
const apronFx = (col = '#f4f0e6', drop = 0, a = 1) => (g, b) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(0, drop * 600); g.rotate(drop * .3); const w = b.Ta * .78;
  g.beginPath(); g.moveTo(b.cx - w * .55, b.tTop + 40); g.lineTo(b.cx + w * .55, b.tTop + 40); g.lineTo(b.cx + w, b.tBot + 90); g.quadraticCurveTo(b.cx, b.tBot + 120, b.cx - w, b.tBot + 90); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.roundRect(b.cx - w * .4, b.tBot - 60, w * .8, 70, 10); g.lineWidth = 6; g.stroke(); g.beginPath(); g.moveTo(b.cx - w * .55, b.tTop + 40); g.quadraticCurveTo(b.cx, b.tTop - 50, b.cx + w * .55, b.tTop + 40); g.stroke();
  g.fillStyle = 'rgba(150,120,80,.3)'; for (let i = 0; i < 4; i++) { E.srand(i + 4); g.beginPath(); g.arc(b.cx + E.rr(-w * .6, w * .6), E.rr(b.tTop + 120, b.tBot + 40), E.rr(10, 22), 0, 7); g.fill(); } g.restore(); };
const dueno = new Toon({ shirt: '#d8d2c4', pants: '#5a5048', hair: { color: '#ececf0', style: 'side' }, beard: '#ececf0', glasses: true, build: 'stout', h: 1.7, seed: 11 });
const duenoS = new Toon({ shirt: '#1e2436', pants: '#161a28', collar: '#f4f4f4', tie: '#c8a040', hair: { color: '#ececf0', style: 'side' }, beard: '#ececf0', glasses: true, build: 'stout', h: 1.7, seed: 11 });
const chef = new Toon({ shirt: '#ffffff', pants: '#2a2a30', hat: 'chef', hatColor: '#ffffff', hair: { color: '#2a1a12', style: 'side' }, beard: '#2a1a12', build: 'stout', h: 1.82, seed: 7 });
const mesero1 = new Toon({ shirt: '#1c1c24', pants: '#141418', collar: '#ffffff', tie: '#a8283a', hair: { color: '#5a3a22', style: 'spiky' }, seed: 5 });
const mesero2 = new Toon({ shirt: '#1c1c24', pants: '#141418', collar: '#ffffff', tie: '#a8283a', hair: { color: '#c8903a', style: 'bowl' }, h: 1.72, seed: 17 });
const chica = new Toon({ shirt: '#7fc8e8', pants: '#3a4a6a', hair: { color: '#3a2214', style: 'bun' }, h: 1.64, seed: 25 });
const chicaC = new Toon({ shirt: '#ffffff', pants: '#2a2a30', hat: 'chef', hatColor: '#ffffff', hair: { color: '#3a2214', style: 'side' }, h: 1.64, seed: 25 });
const gerente = new Toon({ shirt: '#6a6e7a', pants: '#3a3e48', collar: '#f4f4f4', tie: '#2a4a8a', hair: { color: '#3a2a20', style: 'side' }, seed: 9 });
const cast = [dueno, duenoS, chef, mesero1, mesero2, chica, chicaC, gerente];
const only = (set, ...vis) => { plate.visible = false; cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); }); };
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
const fire = (t) => flames.forEach((f, i) => { const s = .9 + .2 * Math.sin(t * 14 + i * 2); f.scale.set(s, s * (1 + .15 * Math.sin(t * 19 + i)), 1); });

// ---------- 2D props ----------
const phoneHand = (side = 1) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y - 24); g.rotate(-.15); g.fillStyle = '#1e1b24'; g.beginPath(); g.roundRect(-20, -40, 40, 80, 9); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#7fd0ff'; g.fillRect(-14, -31, 28, 56); g.fillStyle = '#ff3a2a'; g.beginPath(); g.arc(0, -20, 5, 0, 7); g.fill(); g.restore(); };
const plateHand = (side = 1) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y - 10); g.beginPath(); g.ellipse(0, 0, 70, 18, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#e8853a'; g.beginPath(); g.ellipse(-10, -10, 30, 12, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#3fa85a'; g.beginPath(); g.arc(22, -12, 10, 0, 7); g.fill(); g.restore(); };
const padHand = (side = 1) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y - 30); g.rotate(.1); g.fillStyle = '#e8453c'; g.beginPath(); g.roundRect(-30, -40, 60, 80, 6); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#fffaf0'; g.fillRect(-22, -32, 44, 64); g.restore(); };
const sandwich = (half = 1) => (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.moveTo(-46, 20); g.lineTo(46, 20); g.lineTo(half < 1 ? 46 : 0, -38); g.closePath(); g.fillStyle = '#f0d098'; g.fill(); g.stroke(); g.fillStyle = '#5ab84a'; g.fillRect(-40, 4, 80, 8); g.fillStyle = '#e8605a'; g.fillRect(-36, -4, 70, 8); g.restore(); };
const sandHand = (side = 1) => (g, J) => { const [x, y] = J.arms[side][2]; sandwich(.5)(g, x, y - 30, 1); };
function notebook(t, t0, lines) { // the little notebook in close-up with handwriting
  if (t < t0) return; const k = backOut(t0, t0 + .3, t); ctx.save(); ctx.translate(W / 2, 760); ctx.rotate(-.05); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16; ctx.fillStyle = '#2a3a6a'; ctx.beginPath(); ctx.roundRect(-380, -330, 760, 660, 24); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#fbf6e6'; ctx.beginPath(); ctx.roundRect(-350, -300, 700, 600, 10); ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
  ctx.strokeStyle = 'rgba(80,120,200,.35)'; ctx.lineWidth = 3; for (let y = -220; y < 290; y += 80) { ctx.beginPath(); ctx.moveTo(-340, y + 40); ctx.lineTo(340, y + 40); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(220,60,60,.5)'; ctx.beginPath(); ctx.moveTo(-270, -300); ctx.lineTo(-270, 300); ctx.stroke();
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(-380, -260 + i * 86, 16, 0, 7); ctx.fillStyle = '#c8ccd4'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
  lines.forEach(([s, kk, col], i) => X.hand(ctx, s, -240, -180 + i * 80, 58, kk, col ?? '#2a2a5a', 'left'));
  ctx.restore();
}
function confetti(t, t0, n = 60) {
  if (t < t0) return; const k = t - t0; ctx.save();
  for (let i = 0; i < n; i++) { E.srand(i * 13 + 5); const x = E.rr(0, W) + Math.sin(k * 3 + i) * 40, y = -60 + (E.rr(200, 700) * k + E.rr(-300, 0)) % (H + 100), r = k * E.rr(4, 9) + i;
    ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.fillStyle = ['#ffd23f', '#e8453c', '#3a8aff', '#3fd88a', '#ff7ac8'][i % 5]; ctx.fillRect(-12, -6, 24, 12); ctx.restore(); }
  ctx.restore();
}
const clap = (t, t0, x, y) => { if (t < t0) return; const p = Math.floor((t - t0) * 5) % 2; E.bigText('CLAP', x, y, 64, { scale: p ? 1.05 : .9, color: '#ffffff', rot: p ? .12 : -.12 }); };

const ENV = {
  kitchen: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff4e0', hemiGround: '#4a4a50', hemiI: 1.2, sunI: 1.2, sunColor: '#fff0d8', sunDir: [.4, .9, .9], exposure: 1.14, tint: '#fff6ec' },
  cold: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#c8d8ff', hemiGround: '#2a2a34', hemiI: .9, sunI: .8, sunColor: '#d8e4ff', sunDir: [.4, .9, .9], exposure: 1.08, tint: '#e4ecff' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const ownerAt = (x, z, p) => { dueno.set(x, 0, z); dueno.draw(Object.assign({ extraBody: apronFx() }, p)); };

// ===================== SHOTS =====================
// 0 — "Lo humillaron en su primer día… sin saber quién era." the busy luxury kitchen; the old man in a plain apron
const C1 = CUT(1), tSin = T(0, 'sin'), tEra = T(0, 'era.');
S(0, C1, 'KT', 'kitchen', (t, lt) => {
  only(KT, dueno, chef, mesero1); fire(t); plate.visible = false;
  ownerAt(.2, .0, { face: 'content', facing: 1, look: [.3, 0], armL: [15, 20], armR: [-15, -20], blink: bl(t, 1) });
  chef.set(1.3, 0, -1.4); chef.draw({ face: 'smug', facing: -1, look: [-1, 0], armL: [60, -120], armR: [-60, 120] });
  mesero1.set(-1.2, 0, -1.2); mesero1.draw({ face: 'cheeky', facing: 1, look: [1, 0], armL: [10, 10], armR: [-130, -20], extra: plateHand(0) });
  const k = easeOut(0, C1, lt); E.cam(v3(lerp(-.4, .2, k), lerp(1.9, 1.6, k), lerp(6.4, 4.6, k)), v3(.2, 1.35, -.6), 46, lerp(-4, -1, k)); lens = { focus: lerp(6.2, 4.6, k), blur: 5 };
  fx = (t) => { TK.title(t, ['LO HUMILLARON', 'EN SU PRIMER DÍA…'], tSin - .1, ['#ffffff', '#ffd23f'], 260, 100); if (t > tSin) TK.stamp('SIN SABER QUIÉN ERA', W / 2, 330, 80, tSin, t, -.06, '#ffd23f'); if (t > tEra) F.pill('?', W / 2, 1620, 120, '#a8283a', tEra, t); E.vignette(.4); };
});
// 1 — "El chef le tiró la comida a la basura." slow motion: the plate tumbles into the bin
const C2 = CUT(2), tTir = T(1, 'tiró'), tBas = T(1, 'basura.');
S(C1, C2, 'KT', 'kitchen', (t, lt) => {
  only(KT, chef, dueno); fire(t); const fl = clamp((t - tTir) / (tBas + .25 - tTir)); plate.visible = true;
  plate.position.set(lerp(1.7, 2.6, fl), lerp(1.45, .78, fl * fl) + Math.sin(fl * Math.PI) * .35, lerp(.6, .9, fl)); plate.rotation.set(fl * 2.6, 0, fl * 1.4);
  chef.set(1.05, 0, .55); chef.draw({ face: 'evil', facing: 1, look: [1, .4], armL: t > tTir ? [-60, -20] : [80, -40], armR: [-15, -20], lean: -6 });
  ownerAt(-.3, -.6, { face: 'shock', facing: 1, look: [1, .3], armL: [120, 40], armR: [-30, -30], mouthOpen: .6 });
  const sl = easeOut(tTir, tBas + .3, t); E.cam(v3(lerp(3.6, 3.3, sl), lerp(1.4, 1.2, sl), lerp(3.6, 3.0, sl)), v3(lerp(1.6, 2.4, sl), lerp(1.3, .9, sl), .7), 44, 3); lens = { focus: 2.6, blur: 11 };
  fx = (t) => { if (t > tBas + .15) { TK.stamp('¡A LA BASURA!', W / 2, 330, 96, tBas + .15, t, -.08); F.spark(W / 2 + 80, 1000, 1, 1 - ss(tBas + .15, tBas + .6, t)); } if (t > tTir && t < tBas + .2) E.speedLines(t, .2, 'radial'); E.vignette(.45); };
}, { hard: true });
// 2 — "«Esto no sirve, abuelo.»" the chef leans over him, sneering; the old man looks down
const C3 = CUT(3);
S(C2, C3, 'KT', 'kitchen', (t, lt) => {
  only(KT, chef, dueno); fire(t); plate.visible = false;
  chef.set(.55, 0, .3); chef.draw({ face: 'smug', facing: -1, look: [-1, .3], lean: 14, armL: [10, 10], armR: [-90, -10], talk: talk(t, C2 + .05, C3 - .15) });
  ownerAt(-.45, 0, { face: 'sad', facing: 1, look: [.2, .8], armL: [10, 10], armR: [-10, -10], headTilt: -6 });
  E.cam(v3(lerp(.2, .1, lt), 1.65, lerp(3.6, 3.2, lt)), v3(0, 1.45, .1), 44, -2); lens = { focus: 3.2, blur: 9 };
  fx = (t) => { X.speech('«ESTO NO SIRVE,\nABUELO»', W / 2 + 120, 360, 70, C2 + .05, t, { tail: -1 }); E.vignette(.5); };
}, { hard: true });
// 3 — "Los meseros se burlaban de él a sus espaldas." two waiters behind him laughing, phones recording
const C4 = CUT(4), tBur = T(3, 'burlaban'), tEsp = T(3, 'espaldas.');
S(C3, C4, 'KT', 'kitchen', (t, lt) => {
  only(KT, mesero1, mesero2, dueno); fire(t);
  ownerAt(.0, -1.4, { back: true, facing: 1, armL: [20, 30], armR: [-20, -30] });
  mesero1.set(-.55, 0, .3); mesero1.draw({ face: 'grin', facing: 1, look: [.6, -.2], armL: [10, 10], armR: [-130, -40], extra: phoneHand(0), squash: .03 * Math.abs(Math.sin(t * 12)) });
  mesero2.set(.55, 0, .4); mesero2.draw({ face: 'cheeky', facing: -1, look: [-.6, -.2], armL: [10, 10], armR: [-140, -60], extra: phoneHand(0), squash: .03 * Math.abs(Math.sin(t * 12 + 1)) });
  E.cam(v3(lerp(.1, 0, lt), 1.6, lerp(4.0, 3.6, lt)), v3(0, 1.4, -.4), 44, 0); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { for (const [i, x, y] of [[0, 230, 560], [1, 850, 520], [2, 300, 420], [3, 780, 380]]) if (t > tBur + i * .15) E.bigText(['JA', 'JA', 'JAJA', 'JA'][i], x, y, 86, { scale: backOut(tBur + i * .15, tBur + i * .15 + .2, t), color: '#ffd23f', rot: (i % 2 ? .15 : -.15) });
    if (t > tEsp - .05) F.pill('A SUS ESPALDAS', W / 2, 330, 74, '#a8283a', tEsp - .05, t); F.pill('● REC', W - 170, 150, 50, '#e8263a', C3, t); E.vignette(.45); };
}, { hard: true });
// 4 — "Él no decía nada." tight on his calm face, eyes half closed, steam behind
const C5 = CUT(5);
S(C4, C5, 'KT', 'kitchen', (t, lt) => {
  only(KT, dueno); fire(t);
  ownerAt(.0, .2, { face: 'neutral', facing: 1, look: [.2, 0], armL: [15, 20], armR: [-15, -20], blink: bl(t, 2) });
  E.cam(v3(.15, 1.55, lerp(2.4, 2.1, lt)), v3(.05, 1.45, .2), 38, 1); lens = { focus: 2.0, blur: 15 };
  fx = (t) => { X.speech('…', W / 2 + 230, 440, 90, C4 + .2, t, { tail: -1 }); E.vignette(.6); };
});
// 5 — "Solo observaba y anotaba todo en una libretita." the notebook fills with neat handwriting
const C6 = CUT(6), tObs = T(5, 'observaba'), tAno = T(5, 'anotaba'), tLib = T(5, 'libretita.');
S(C5, C6, 'KT', 'kitchen', (t, lt) => {
  only(KT, dueno, chef); fire(t);
  ownerAt(-.4, .4, { face: 'suspicious', facing: 1, look: [1, .3], armL: [60, 70], armR: [-60, -70], extra: padHand(1) });
  chef.set(1.0, 0, -1.6); chef.draw({ face: 'furious', facing: -1, look: [-1, 0], armL: [150, 20], armR: [-30, -20], talk: talk(t, C5, C6) });
  E.cam(v3(-.2, 1.7, lerp(3.4, 3.0, lt)), v3(.2, 1.45, -.4), 44, 0); lens = { focus: 2.6, blur: 9 };
  fx = (t) => { if (t > tObs) F.pill('OBSERVABA', W / 2, 330, 76, '#2a4aa8', tObs, t);
    if (t > tAno) notebook(t, tAno, [['Chef: tira la comida', (t - tAno) / .6], ['Meseros: se burlan', (t - tAno - .5) / .6], ['Nadie saluda', (t - tAno - 1.0) / .5], ['La chica de los', (t - tLib) / .4, '#a8283a'], ['platos: buen corazón', (t - tLib - .3) / .5, '#a8283a']]); E.vignette(.45); };
}, { hard: true });
// 6 — "Pero lo que más vio fue a la muchacha que lavaba los platos, la única que le compartía su almuerzo."
const C7 = CUT(7), tMuc = T(6, 'muchacha'), tCom = T(6, 'compartía'), tAlm = T(6, 'almuerzo.');
S(C6, tCom - .1, 'KT', 'kitchen', (t, lt) => {
  only(KT, chica); fire(t);
  chica.set(-2.6, 0, -1.4); chica.draw({ back: false, face: 'content', facing: -1, look: [-.4, .6], armL: [60 + Math.sin(t * 10) * 10, 70], armR: [-60 - Math.sin(t * 10 + 1) * 10, -70], blink: bl(t, 3) });
  E.cam(v3(lerp(-1.6, -2.0, lt), 1.6, lerp(1.6, 1.0, lt)), v3(-2.6, 1.3, -1.6), 42, -2); lens = { focus: 2.6, blur: 11 };
  fx = (t) => { if (t > tMuc) F.pill('LA MUCHACHA DE LOS PLATOS', W / 2, 330, 60, '#2a8ab8', tMuc, t); E.vignette(.45); };
}, { hard: true });
S(tCom - .1, C7, 'KT', 'kitchen', (t, lt) => {
  only(KT, chica, dueno); fire(t); const give = easeOut(tCom, tCom + .6, t);
  chica.set(-.5, 0, .2); chica.draw({ face: 'smile', facing: 1, look: [1, 0], armL: [lerp(20, 80, give), lerp(20, 0, give)], armR: [-10, -10], extra: give < .7 ? null : null });
  ownerAt(.55, .1, { face: give > .8 ? 'love' : 'shock', facing: -1, look: [-1, .1], armL: [10, 10], armR: [lerp(-10, -80, give), 0], sticker: give > .8 ? 'hearts' : null, stickerK: backOut(tCom + .5, tCom + .8, t) });
  E.cam(v3(.05, 1.5, lerp(3.4, 3.0, lt)), v3(.05, 1.3, .1), 44, 0); lens = { focus: 3.0, blur: 9 };
  fx = (t) => { const [ax, ay] = TK.toScreen(lerp(-.25, .25, give), 1.15, .3); sandwich(.5)(ctx, ax, ay, 1.6); if (t > tAlm) F.pill('SU ALMUERZO', W / 2, 330, 76, '#3fa85a', tAlm, t); E.vignette(.45); };
});
// 7 — "Un viernes, el gerente reúne a todo el personal." the whole staff lined up; the manager in front
const C8 = CUT(8), tVie = T(7, 'viernes,');
S(C7, C8, 'KT', 'kitchen', (t, lt) => {
  only(KT, gerente, chef, mesero1, mesero2, chica, dueno); fire(t);
  gerente.set(.0, 0, .9); gerente.draw({ face: 'stern', facing: 1, look: [0, 0], armL: [10, 10], armR: [-120, -40], talk: talk(t, C7 + .6, C8) });
  chef.set(-1.0, 0, -.8); chef.draw({ face: 'smug', facing: 1, armL: [60, -120], armR: [-60, 120] });
  mesero1.set(-.35, 0, -1.1); mesero1.draw({ face: 'bored', facing: 1, armL: [10, 10], armR: [-10, -10] });
  mesero2.set(.35, 0, -1.2); mesero2.draw({ face: 'bored', facing: -1, armL: [10, 10], armR: [-10, -10] });
  chica.set(1.0, 0, -1.0); chica.draw({ face: 'worried', facing: -1, armL: [10, 10], armR: [-10, -10] });
  dueno.group.visible = false;
  const k = easeOut(0, C8 - C7, lt); E.cam(v3(lerp(.6, .2, k), lerp(2.2, 1.8, k), lerp(6.4, 5.4, k)), v3(0, 1.4, -.4), 46, 0); lens = { focus: 5.6, blur: 4 };
  fx = (t) => { if (t > tVie - .05) F.pill('VIERNES', W / 2, 330, 84, '#8a3ad8', tVie - .05, t); E.vignette(.4); };
}, { hard: true });
// 8 — "«Les presento al nuevo dueño.»" everyone turns to the door
const C9 = CUT(9), tDue = T(8, 'dueño.»');
S(C8, C9, 'KT', 'kitchen', (t, lt) => {
  only(KT, gerente, chef, mesero1, chica); fire(t); const turn = t > tDue - .2;
  gerente.set(-.3, 0, .5); gerente.draw({ face: 'happy', facing: 1, look: [1, 0], armL: [10, 10], armR: [-100, 30], talk: talk(t, C8 + .05, tDue + .3) });
  chef.set(.6, 0, -.6); chef.draw({ face: turn ? 'shock' : 'smug', facing: 1, look: [1, 0], armL: [10, 10], armR: [-10, -10] });
  mesero1.set(-.9, 0, -1.4); mesero1.draw({ face: turn ? 'shock' : 'neutral', facing: 1, look: [1, 0], armL: [10, 10], armR: [-10, -10] });
  chica.set(1.15, 0, -1.6); chica.draw({ face: turn ? 'awe' : 'neutral', facing: 1, look: [1, 0], armL: [10, 10], armR: [-10, -10] });
  E.cam(v3(lerp(-.2, .2, lt), 1.6, lerp(4.4, 3.9, lt)), v3(.1, 1.4, -.4), 44, shake(t, tDue, .2, .3)); lens = { focus: 3.8, blur: 7 };
  fx = (t) => { X.speech('«LES PRESENTO\nAL NUEVO DUEÑO»', W / 2 - 60, 360, 64, C8 + .05, t, { tail: -1 }); E.vignette(.45); };
}, { hard: true });
// 9 — "Era él." in the doorway: the apron drops and there's a suit underneath — light rays
const C10 = CUT(10), tEl = T(9, 'él.');
S(C9, C10, 'KT', 'kitchen', (t, lt) => {
  only(KT, duenoS); fire(t); const drop = easeIn(C9 + .05, tEl + .25, t);
  duenoS.set(3.6, 0, 1.2); duenoS.draw({ face: 'cool', facing: -1, look: [-1, 0], armL: [30, -60], armR: [-30, 60], extraBody: apronFx('#d8d2c4', drop, 1 - ss(.6, 1, drop)) });
  E.cam(v3(lerp(1.0, 1.4, lt), 1.3, lerp(4.6, 4.0, lt)), v3(3.5, 1.45, 1.2), 40, lerp(4, 2, lt)); lens = { focus: 3.3, blur: 10 };
  fx = (t) => { X.rays(t, .7, W / 2, -80); if (t > tEl) { E.flash((1 - (t - tEl) / .25) * .5); TK.stamp('¡ERA ÉL!', W / 2, 330, 140, tEl, t, -.1, '#ffd23f'); } E.vignette(.5); };
}, { hard: true });
// 10 — "El chef se puso pálido." the chef freezes, colour drains from his face, shivering
const C11 = CUT(11), tPal = T(10, 'pálido.');
S(C10, C11, 'KT', 'cold', (t, lt) => {
  only(KT, chef); fire(t); const pal = ss(tPal - .3, tPal + .2, t);
  chef.set(.0, 0, .2); chef.draw({ face: pal > .5 ? 'frozen' : 'terror', facing: 1, look: [1, 0], armL: [20, 20], armR: [-20, -20], sticker: pal > .5 ? 'shiver' : 'sweat', stickerK: 1.3, squash: -.02 * pal });
  E.cam(v3(lerp(.3, .1, lt), 1.68, lerp(3.0, 2.5, lt)), v3(.05, 1.55, .2), 40, shake(t, tPal, .3, .6) - 3); lens = { focus: 1.9, blur: 15 };
  fx = (t) => { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = .7 * pal; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H); ctx.restore(); if (t > tPal) F.pill('PÁLIDO', W / 2, 330, 90, '#7a8a9a', tPal, t); E.vignette(.6); };
}, { hard: true });
// 11 — "Pero no despidió a nadie." the owner, calm, raises a palm; staff exhale
const C12 = CUT(12), tNad = T(11, 'nadie.');
S(C11, C12, 'KT', 'kitchen', (t, lt) => {
  only(KT, duenoS, chef, mesero1); fire(t);
  duenoS.set(-.4, 0, .3); duenoS.draw({ face: 'smile', facing: 1, look: [1, 0], armL: [100, -40], armR: [-10, -10] });
  chef.set(.6, 0, -.4); chef.draw({ face: t > tNad ? 'worried' : 'frozen', facing: -1, look: [-1, 0], armL: [10, 10], armR: [-10, -10], sticker: 'sweat', stickerK: 1 });
  mesero1.set(1.2, 0, -1.4); mesero1.draw({ face: t > tNad ? 'blissful' : 'scared', facing: -1, look: [-1, 0], armL: [10, 10], armR: [-10, -10] });
  E.cam(v3(.2, 1.65, lerp(4.2, 3.8, lt)), v3(.2, 1.4, -.3), 44, 0); lens = { focus: 3.8, blur: 7 };
  fx = (t) => { if (t > tNad - .1) TK.stamp('NO DESPIDIÓ A NADIE', W / 2, 330, 74, tNad - .1, t, -.06, '#3fd88a'); E.vignette(.45); };
}, { hard: true });
// 12 — "Solo hizo un anuncio: la nueva jefa de cocina sería la muchacha que lavaba los platos." chef's hat, applause
const tJef = T(12, 'jefa'), tLav = T(12, 'lavaba');
S(C12, tJef - .1, 'KT', 'kitchen', (t, lt) => {
  only(KT, duenoS, chica); fire(t);
  duenoS.set(-.45, 0, .3); duenoS.draw({ face: 'happy', facing: 1, look: [1, 0], armL: [90, -10], armR: [-10, -10], talk: talk(t, C12 + .1, tJef) });
  chica.set(.5, 0, .1); chica.draw({ face: 'worried', facing: -1, look: [-1, 0], armL: [10, 10], armR: [-10, -10] });
  E.cam(v3(0, 1.55, lerp(3.6, 3.3, lt)), v3(0, 1.35, .2), 44, 0); lens = { focus: 3.3, blur: 8 };
  fx = (t) => { if (t > T(12, 'anuncio:')) F.pill('UN ANUNCIO', W / 2, 330, 80, '#2a4aa8', T(12, 'anuncio:'), t); E.vignette(.45); };
}, { hard: true });
S(tJef - .1, END, 'KT', 'kitchen', (t, lt) => {
  only(KT, chicaC, duenoS, mesero1, mesero2); fire(t); const clapA = (s) => Math.sin(t * 22 + s) * 25;
  chicaC.set(0, 0, .3); chicaC.draw({ face: t > tLav ? 'crying' : 'blissful', facing: 1, look: [0, 0], armL: [150, -150], armR: [-150, 150], sticker: t > tLav ? 'tear' : 'sparkle', stickerK: 1.2, squash: .08 * Math.exp(-(t - tJef) * 6) });
  duenoS.set(-1.0, 0, -.6); duenoS.draw({ face: 'happy', facing: 1, look: [1, 0], armL: [60 + clapA(0), -60], armR: [-60 - clapA(0), 60] });
  mesero1.set(1.0, 0, -.8); mesero1.draw({ face: 'happy', facing: -1, look: [-1, 0], armL: [60 + clapA(1), -60], armR: [-60 - clapA(1), 60] });
  mesero2.set(.4, 0, -1.8); mesero2.draw({ face: 'grin', facing: -1, armL: [150, 10], armR: [-150, -10] });
  const k = easeOut(tJef, END, t); E.cam(v3(lerp(0, .2, k), lerp(1.5, 1.8, k), lerp(3.0, 4.6, k)), v3(0, 1.4, -.2), 44, 0); lens = { focus: lerp(2.8, 4.4, k), blur: lerp(10, 5, k) };
  fx = (t) => { X.rays(t, .6, W / 2, -80); confetti(t, tJef); TK.stamp('JEFA DE COCINA', W / 2, 330, 96, tJef, t, -.06, '#ffd23f'); clap(t, tJef + .3, 200, 620); clap(t, tJef + .5, 880, 580); TK.blackout(ss(END - .5, END, t)); E.vignette(.4); };
}, { hard: true });

E.run({
  duration: END, sets: { KT }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, 0), 22); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.1, push: .045, kick: .12 }, xfade: 4 / 30,
});
