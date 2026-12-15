// LAS NOTAS DEL ALMUERZO — historia del usuario, cartoon 3D, cuerpo v2, 60 fps, cámara y grado RicksClips medidos,
// narrador Jorge. Escenarios: la cocina (mañana, de noche con lluvia), el colegio en un pueblo de playa, el cuarto
// con la caja de zapatos llena de notas, la graduación en la plaza frente al mar, flashback sepia del papá escribiendo.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as G3 from './giro3.js';
import * as G4 from './giro4.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
L.cine(L.RICKS);
const { T, CUT, SEG, END, WD } = await K.timing('notas');

// =============== props ===============
function lunchbox(col = '#e8402c') {
  const G = new THREE.Group();
  const base = L.rbox(.42, .17, .28, .03, col, 'grain'); base.position.y = .085; G.add(base);
  const band = L.pbox(.43, .03, .29, '#ffd23f', 'grain'); band.position.y = .15; G.add(band);
  const lid = new THREE.Group(); lid.position.set(0, .17, -.14); G.add(lid);
  const lt = L.rbox(.42, .06, .28, .025, col, 'grain'); lt.position.set(0, .03, .14); lid.add(lt);
  const hnd = L.pmesh(new THREE.TorusGeometry(.07, .015, 8, 16, Math.PI), L.paint('#1c1519', 'metal', { metal: .4, rough: .4 })); hnd.position.set(0, .06, .14); lid.add(hnd);
  const note = TK.board(256, 180, .2, (g) => { g.fillStyle = '#fffbea'; g.fillRect(0, 0, 256, 180); g.strokeStyle = '#9ac0e8'; g.lineWidth = 3; for (let y = 40; y < 180; y += 28) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
    g.strokeStyle = '#2a2a6a'; g.lineWidth = 6; g.beginPath(); g.arc(128, 96, 40, 0, 7); g.stroke(); g.beginPath(); g.arc(128, 104, 22, .3, Math.PI - .3); g.stroke(); g.fillStyle = '#2a2a6a'; g.fillRect(110, 80, 9, 9); g.fillRect(138, 80, 9, 9); });
  note.rotation.x = -Math.PI / 2 + .25; note.position.set(.02, .175, .03); G.add(note);
  return { G, lid, note, open: (k) => { lid.rotation.x = -1.9 * k; } };
}
function table(top = '#c89a66') {
  const G = new THREE.Group(); const tp = L.rbox(1.7, .08, .95, .03, top, 'wood'); tp.position.y = .76; G.add(tp);
  for (const x of [-.75, .75]) for (const z of [-.38, .38]) { const lg = L.pbox(.07, .76, .07, '#6a4a2a', 'wood'); lg.position.set(x, .38, z); G.add(lg); }
  return G;
}
function chair(col = '#9a6a3a') {
  const G = new THREE.Group(); const seat = L.rbox(.5, .06, .5, .02, col, 'wood'); seat.position.y = .46; G.add(seat);
  const back = L.rbox(.5, .7, .06, .02, col, 'wood'); back.position.set(0, .84, -.22); G.add(back);
  for (const x of [-.21, .21]) for (const z of [-.21, .21]) { const lg = L.pbox(.05, .46, .05, '#6a4a2a', 'wood'); lg.position.set(x, .23, z); G.add(lg); }
  return G;
}
function flatcap(col = '#5a4a3a') {
  const G = new THREE.Group(); const cr = L.pmesh(new THREE.SphereGeometry(.13, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), L.paint(col, 'grain')); cr.scale.y = .55; G.add(cr);
  const br = L.pmesh(new THREE.CylinderGeometry(.15, .15, .02, 16), L.paint(E.shade(col, -.15), 'grain')); br.position.set(0, 0, .06); br.scale.z = 1.3; G.add(br); return G;
}
const mug = () => { const m = L.pmesh(new THREE.CylinderGeometry(.06, .055, .13, 16), L.paint('#f4f0e8', 'grain')); const h = L.pmesh(new THREE.TorusGeometry(.035, .012, 6, 12), L.paint('#f4f0e8', 'grain')); h.position.x = .07; m.add(h); return m; };

// =============== sets ===============
// kitchen (TK.room without bed/desk): table at the right, window left, family photo
const RO = TK.room({ wall: '#f2d48a', wall2: '#e8c478', floor: '#a8784a', lampI: 3.5, door: '#4a7fd8' }); const COC = RO.G; RO.bed.visible = false; RO.desk.visible = false; RO.win.position.y = 2.1;
const TAB = table(); TAB.position.set(.9, 0, -1.6); COC.add(TAB);
const LB = lunchbox(); LB.G.position.set(.55, .8, -1.45); LB.G.rotation.y = -.35; LB.G.scale.setScalar(.62); COC.add(LB.G);
const papaChair = chair(); papaChair.position.set(1.6, 0, -2.25); papaChair.rotation.y = -.3; COC.add(papaChair);
const ch2 = chair('#4a7fd8'); ch2.position.set(1.9, 0, -.95); ch2.rotation.y = -2.2; COC.add(ch2);
const capC = flatcap(); capC.position.set(0, .5, .02); papaChair.add(capC); capC.visible = false;
const M1 = mug(); M1.position.set(1.25, .865, -1.75); COC.add(M1);
const counter = L.rbox(2.6, .9, .7, .04, '#e8e4dc', 'grain'); counter.position.set(-3.4, .45, -2.5); COC.add(counter);
const ctop = L.rbox(2.7, .06, .76, .02, '#8a5a34', 'wood'); ctop.position.set(-3.4, .93, -2.5); COC.add(ctop);
const fridge = L.rbox(.9, 2.1, .8, .08, '#f4f4f0', 'grain'); fridge.position.set(4.3, 1.05, -2.4); COC.add(fridge);
const famPhoto = TK.board(256, 200, .7, (g) => { g.fillStyle = '#5a3a24'; g.fillRect(0, 0, 256, 200); g.fillStyle = '#ffe8b8'; g.fillRect(14, 14, 228, 172); g.fillStyle = '#4a7fd8'; g.beginPath(); g.ellipse(90, 150, 36, 44, 0, 0, 7); g.fill();
  g.fillStyle = '#e8402c'; g.beginPath(); g.ellipse(170, 165, 24, 28, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; for (const [x, y, r] of [[90, 92, 30], [170, 120, 22]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
famPhoto.position.set(1.5, 2.3, -2.88); COC.add(famPhoto);
let skyMode = '';
const kitchenSky = (mode) => { if (skyMode === mode) return; skyMode = mode; const { g, t } = RO.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256);
  if (mode === 'day') { gr.addColorStop(0, '#5ab0ff'); gr.addColorStop(1, '#fff0c8'); } else { gr.addColorStop(0, '#1a2234'); gr.addColorStop(1, '#3a4458'); }
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = mode === 'day' ? '#7ac86a' : '#2a3040'; g.beginPath(); g.moveTo(0, 256); g.lineTo(0, 190); g.quadraticCurveTo(128, 150, 256, 200); g.lineTo(256, 256); g.fill();
  if (mode === 'day') { g.fillStyle = '#fff'; for (const [x, y] of [[60, 60], [180, 90]]) { g.beginPath(); g.arc(x, y, 22, 0, 7); g.arc(x + 26, y + 4, 18, 0, 7); g.fill(); } }
  else { g.strokeStyle = 'rgba(200,215,255,.5)'; g.lineWidth = 2; E.srand(9); for (let i = 0; i < 60; i++) { const x = E.rr(0, 256), y = E.rr(0, 256); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y + 16); g.stroke(); } }
  t.needsUpdate = true; };

// bedroom with the shoebox full of notes
const RB = TK.room({ wall: '#9fc2d9', floor: '#b9875a', blanket: '#e8402c', lampI: 4 }); const CUARTO = RB.G;
const shoebox = new THREE.Group(); shoebox.position.set(2.0, .92, -.4); CUARTO.add(shoebox);
{ const bx = L.rbox(.6, .26, .4, .02, '#f2a020', 'grain'); bx.position.y = .13; shoebox.add(bx); const pile = new THREE.Group(); shoebox.add(pile); E.srand(4);
  for (let i = 0; i < 22; i++) { const n = L.pbox(.16, .004, .12, ['#fffbea', '#ffe8f0', '#eaf4ff', '#fff4c8'][i % 4], 'grain'); n.position.set(E.rr(-.22, .22), .2 + E.rr(0, .1), E.rr(-.13, .13)); n.rotation.set(E.rr(-.3, .3), E.rr(0, 3), E.rr(-.3, .3)); pile.add(n); }
  const lidB = L.rbox(.64, .05, .44, .02, '#d8801a', 'grain'); lidB.position.set(.5, -.4, .2); lidB.rotation.z = .3; shoebox.add(lidB); }

// school + graduation: beach town (playa), a stage with banner and rows of chairs on the far sidewalk
const CE = TK.city({ kind: 'playa', seed: 21 }); const PLAYA = CE.G;
const bench = new THREE.Group(); bench.position.set(-.2, .25, -5.9); PLAYA.add(bench);
{ const s = L.rbox(2.2, .08, .45, .02, '#2a9a5a', 'wood'); s.position.y = .45; bench.add(s); const b = L.rbox(2.2, .4, .06, .02, '#2a9a5a', 'wood'); b.position.set(0, .75, -.2); bench.add(b);
  for (const x of [-.95, .95]) { const lg = L.pbox(.07, .45, .4, '#1c1519', 'metal'); lg.position.set(x, .22, 0); bench.add(lg); } }
const GRAD = new THREE.Group(); GRAD.position.set(0, .25, -6.4); PLAYA.add(GRAD);
{ const st = L.rbox(5.2, .45, 1.6, .04, '#8a5a34', 'wood'); st.position.set(0, .22, -.9); GRAD.add(st);
  const ban = TK.board(1024, 200, 4.4, (g) => { g.fillStyle = '#1f3a8a'; g.fillRect(0, 0, 1024, 200); g.strokeStyle = '#ffd23f'; g.lineWidth = 14; g.strokeRect(10, 10, 1004, 180); TK.text(g, '¡FELICIDADES, GRADUADOS!', 512, 128, 84, '#ffd23f', { stroke: 10 }); });
  ban.position.set(0, 2.7, -1.6); GRAD.add(ban); for (const x of [-2.3, 2.3]) { const p = L.pbox(.1, 3.2, .1, '#e8e4dc', 'metal'); p.position.set(x, 1.6, -1.65); GRAD.add(p); }
  for (const [x, c] of [[-1.6, '#ffd23f'], [1.6, '#3ad1ff'], [-2.0, '#ff5fa2'], [2.0, '#ffffff']]) { const bl = L.pmesh(new THREE.SphereGeometry(.18, 12, 10), L.paint(c, 'grain')); bl.position.set(x, 2.15 + Math.abs(x) * .05, -1.4); GRAD.add(bl); } }
const emptySeat = chair('#f4f0e8'); emptySeat.position.set(1.4, .25, -4.6); emptySeat.rotation.y = -.35; PLAYA.add(emptySeat);
const capG = flatcap(); capG.position.set(0, .5, .02); emptySeat.add(capG);
const seatNote = TK.board(200, 140, .26, (g) => { g.fillStyle = '#fffbea'; g.fillRect(0, 0, 200, 140); g.fillStyle = '#e8402c'; g.font = 'bold 70px sans-serif'; g.textAlign = 'center'; g.fillText('♥', 100, 98); });
seatNote.rotation.x = -Math.PI / 2 + .3; seatNote.position.set(.12, .5, .1); emptySeat.add(seatNote);
const LBG = lunchbox('#3a7fd8'); LBG.G.position.set(.1, .5, 0); emptySeat.add(LBG.G); LBG.G.visible = false;

// =============== cast ===============
const LK = castLooks('notas', [{ g: 'm', hat: 0, outfit: 'sweater' }, { g: 'f', hat: 0, outfit: 'dress' }, { g: 'm', age: 'kid', hat: 1 }, { g: 'f', age: 'kid', hat: 0 }, { g: 'm', hat: 0 }, { g: 'f', hat: 0 }]);
const BOY = { hair: { color: '#3a2418', style: 'curly' } };
const papa = new Toon({ shirt: '#2a9a5a', pants: '#3a3a4a', ...LK[0], glasses: true, beard: '#3a2418', h: 1.8, seed: 71 });
const mama = new Toon({ shirt: '#e8743a', pants: '#3a2a3a', ...LK[1], h: 1.68, seed: 73 });
const nino = new Toon({ shirt: '#ffd23f', pants: '#2f3a5a', ...BOY, outfit: 'tee', print: 'star', printCol: '#e8402c', build: 'kid', seed: 75 });
const teen = new Toon({ shirt: '#4a7fd8', pants: '#2a2a34', ...BOY, outfit: 'hoodie', h: 1.62, seed: 77 });
const grad = new Toon({ shirt: '#1f3a8a', pants: '#1c1519', ...BOY, outfit: 'suit', outfitColor: '#1f2a5a', hat: 'grad', hatColor: '#1c1519', hatTrim: '#ffd23f', h: 1.66, seed: 79 });
const amigo1 = new Toon({ shirt: '#ff5fa2', pants: '#3a3a5a', ...LK[2], build: 'kid', seed: 81 });
const amiga2 = new Toon({ shirt: '#3ad1ff', pants: '#3a3a5a', ...LK[3], build: 'kid', seed: 83 });
const g1 = new Toon({ shirt: '#1f3a8a', pants: '#1c1519', ...LK[4], outfit: 'suit', outfitColor: '#1f2a5a', hat: 'grad', hatColor: '#1c1519', hatTrim: '#ffffff', h: 1.76, seed: 85 });
const g2 = new Toon({ shirt: '#1f3a8a', pants: '#1c1519', ...LK[5], outfit: 'dress', outfitColor: '#1f2a5a', hat: 'grad', hatColor: '#1c1519', hatTrim: '#ff3a4a', h: 1.64, seed: 87 });
const cast = [papa, mama, nino, teen, grad, amigo1, amiga2, g1, g2];
const only = (set, ...vis) => { cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); }); };
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 8)) : 0;
const bl = E.blinkAt;
const paper = (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x + 6, y - 26); g.rotate(-.12); g.fillStyle = '#fffbea'; g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.rect(-30, -36, 60, 70); g.fill(); g.stroke();
  g.strokeStyle = '#9ac0e8'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-26, -20 + i * 15); g.lineTo(26, -20 + i * 15); g.stroke(); } g.strokeStyle = '#2a2a6a'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 13, .3, Math.PI - .3); g.stroke(); g.restore(); };
const pen = (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x, y - 6); g.rotate(.5); g.fillStyle = '#2a4a9a'; g.lineWidth = 4; g.strokeStyle = INK; g.beginPath(); g.roundRect(-5, -34, 10, 40, 3); g.fill(); g.stroke(); g.restore(); };
const boxHand = (col) => (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x, y + 6); g.fillStyle = col; g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.roundRect(-44, -26, 88, 52, 8); g.fill(); g.stroke(); g.fillStyle = '#ffd23f'; g.fillRect(-44, -8, 88, 8); g.restore(); };

// =============== 2D overlays ===============
// a lunch note on lined paper with tape; lines are written progressively (w 0..1); doodle drawn under the text
function lunchNote(x, y, wd, lines, k, w = 1, o = {}) {
  if (k <= 0) return; const h = wd * (o.ratio ?? .78);
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -.04); ctx.scale(k, k); ctx.globalAlpha = o.a ?? 1;
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.fillStyle = o.paper ?? '#fffbea'; ctx.fillRect(-wd / 2, -h / 2, wd, h); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#9ac0e8'; ctx.lineWidth = 3; for (let yy = -h / 2 + 70; yy < h / 2; yy += 52) { ctx.beginPath(); ctx.moveTo(-wd / 2, yy); ctx.lineTo(wd / 2, yy); ctx.stroke(); }
  ctx.strokeStyle = '#ff8a8a'; ctx.beginPath(); ctx.moveTo(-wd / 2 + 60, -h / 2); ctx.lineTo(-wd / 2 + 60, h / 2); ctx.stroke();
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(-wd / 2, -h / 2, wd, h);
  ctx.fillStyle = 'rgba(255,230,150,.8)'; ctx.save(); ctx.translate(0, -h / 2); ctx.rotate(.05); ctx.fillRect(-70, -22, 140, 44); ctx.restore();
  if (o.doodle) doodle(o.doodle, o.dx ?? wd * .3, o.dy ?? h * .22, o.ds ?? wd * .16, o.ink ?? '#2a2a6a');
  const n = lines.length, tot = lines.reduce((a, l) => a + l.length, 0); let acc = 0; const sz = o.size ?? 64;
  lines.forEach((ln, i) => { const kk = clamp((w * tot - acc) / ln.length); acc += ln.length; X.hand(ctx, ln, o.tx ?? 0, (o.ty ?? 0) + (i - (n - 1) / 2) * sz * 1.25, sz, kk, o.ink ?? '#2a2a6a'); });
  if (o.sign) X.hand(ctx, o.sign, wd * .22, h / 2 - 50, sz * .8, clamp(w * 1.2 - .2), o.ink ?? '#2a2a6a');
  ctx.restore();
}
function doodle(kind, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = col; ctx.lineWidth = s * .07; ctx.lineCap = 'round';
  if (kind === 'sun') { ctx.beginPath(); ctx.arc(0, 0, s * .35, 0, 7); ctx.stroke(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * s * .48, Math.sin(a) * s * .48); ctx.lineTo(Math.cos(a) * s * .65, Math.sin(a) * s * .65); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, s * .04, s * .18, .3, Math.PI - .3); ctx.stroke(); ctx.fillStyle = col; for (const dx of [-.12, .12]) { ctx.beginPath(); ctx.arc(dx * s, -s * .08, s * .04, 0, 7); ctx.fill(); } }
  else if (kind === 'heart') { ctx.fillStyle = '#e8402c'; ctx.beginPath(); ctx.moveTo(0, s * .35); ctx.bezierCurveTo(-s * .6, -s * .05, -s * .3, -s * .55, 0, -s * .2); ctx.bezierCurveTo(s * .3, -s * .55, s * .6, -s * .05, 0, s * .35); ctx.fill(); }
  else if (kind === 'stick') { ctx.beginPath(); ctx.arc(0, -s * .4, s * .16, 0, 7); ctx.moveTo(0, -s * .24); ctx.lineTo(0, s * .15); ctx.moveTo(-s * .3, -s * .2); ctx.lineTo(0, -s * .05); ctx.lineTo(s * .32, -s * .32);
    ctx.moveTo(0, s * .15); ctx.lineTo(-s * .2, s * .5); ctx.moveTo(0, s * .15); ctx.lineTo(s * .2, s * .5); ctx.stroke(); ctx.beginPath(); ctx.arc(s * .2, -s * .45, s * .5, -1.2, -.6); ctx.stroke(); }
  else if (kind === 'haha') { X.hand(ctx, 'jajaja', 0, 0, s * .45, 1, col); }
  ctx.restore();
}
// flying mortarboards (2D)
function capsFly(t, t0) {
  if (t < t0) return; for (let i = 0; i < 9; i++) { const k = (t - t0) * (1 + i * .07); const x = W * (.1 + i * .1) + Math.sin(i * 3 + k * 2) * 60, y = 1300 - k * (900 + i * 60) + k * k * 260; if (y > H + 100) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(k * (i % 2 ? 4 : -4)); ctx.fillStyle = '#1c1519'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(0, -26); ctx.lineTo(60, 0); ctx.lineTo(0, 26); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(38, 30); ctx.stroke(); ctx.restore(); }
}
// a stack of notes counting up to 1000 (flashback)
function notePile(x, y, n, t) {
  for (let i = 0; i < Math.min(n, 40); i++) { ctx.save(); ctx.translate(x + Math.sin(i * 2.3) * 30, y - i * 9); ctx.rotate(Math.sin(i * 1.7) * .12); ctx.fillStyle = ['#fffbea', '#ffe8f0', '#eaf4ff', '#fff4c8'][i % 4]; ctx.fillRect(-120, -16, 240, 32); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(-120, -16, 240, 32); ctx.restore(); }
}

const ENV = {
  coc: { skyTop: '#9fd0ff', skyBot: '#e8f4ff', fog: null, hemiSky: '#fff0d8', hemiGround: '#7a5a3a', hemiI: 1.0, sunI: 1.2, sunColor: '#fff0d0', sunDir: [.5, .9, .7], exposure: 1.12, tint: '#fff6ea' },
  cocN: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#a8b0d8', hemiGround: '#2a2430', hemiI: .8, sunI: .55, sunColor: '#a0a8e0', sunDir: [.4, .9, .8], exposure: 1.05, tint: '#d4d8ec' },
  cuarto: { skyTop: '#9fd0ff', skyBot: '#e8f4ff', fog: null, hemiSky: '#ffe8d0', hemiGround: '#6a4a3a', hemiI: .95, sunI: 1.0, sunColor: '#ffe0b8', sunDir: [.4, .9, .8], exposure: 1.1, tint: '#fff2e4' },
  playa: { ...CE.env, exposure: 1.0 },
  tarde: { ...CE.env, ...K.ENV.sunset, fog: ['#f0a070', 60, 300], exposure: 1.02, tint: '#fff0e0' },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
const NOTE0 = ['¡Buen día,', 'campeón!'];
const FINAL = ['Si lees esto, ya', 'terminaste el colegio.', 'Supe que estaba enfermo', 'y escribí mil notas', 'antes de irme.', 'Esta es la última.', 'Estoy orgulloso de ti.'];
const finW = (t) => clamp((t - SEG(15) + .1) / (WD.filter(w => w.seg === 18).pop().e - SEG(15)));

// ===================== SHOTS =====================
// 0a — hook: dad writes the note at the kitchen table, title
const tNota = T(0, 'nota');
S(0, tNota - .1, 'COC', 'coc', (t) => {
  only(COC, papa); kitchenSky('day'); LB.open(.9); capC.visible = false;
  papa.set(.25, 0, -1.95); papa.draw({ face: 'content', facing: 1, t, armR: [70, 60], extra: pen, blink: bl(t, 1) });
  cam(v3(-.8, 1.6, .9), v3(.4, 1.3, -1.8), 40); lens = { focus: 2.9, blur: 8 };
  fx = (t) => { TK.title(t, ['MI PAPÁ ME', 'DEJABA UNA NOTA', 'CADA DÍA…'], tNota - .15, ['#ffffff', '#ffffff', '#ffd23f'], 290, 100); };
});
// 0b — "una nota en el almuerzo." close on the lunchbox, the folded note goes in, lid closes
const tAlm = T(0, 'almuerzo.');
S(tNota - .1, CUT(1), 'COC', 'coc', (t) => {
  only(COC); kitchenSky('day'); LB.open(1 - easeOut(tAlm + .2, tAlm + .7, t));
  const p = LB.G.position; cam(v3(p.x - .6, p.y + .85, p.z + 1.35), v3(p.x, p.y + .05, p.z), 34); lens = { focus: 1.6, blur: 12 };
  fx = (t) => { lunchNote(W / 2 + 160, lerp(560, 900, ss(tAlm, tAlm + .4, t)), 420, NOTE0, backOut(tNota, tNota + .3, t) * (1 - ss(tAlm + .2, tAlm + .5, t)), 1, { doodle: 'sun', rot: .06, size: 56 }); F.pill('EN EL ALMUERZO', W / 2, 320, 84, '#e8402c', tAlm, t); };
});
// 1 — "Todos los días." calendar pages fly over the kitchen window
S(CUT(1), CUT(2), 'COC', 'coc', (t) => {
  only(COC, papa, nino); kitchenSky('day'); LB.open(0);
  papa.set(-.35, 0, -1.7); papa.draw({ face: 'happy', facing: 1, t, armR: [20, 40], extra: boxHand('#e8402c') }); nino.set(.4, 0, -1.4); nino.draw({ face: 'grin', facing: -1, t, armL: [-30, 30], blink: bl(t, 2) });
  cam(v3(-.1, 1.4, 2.0), v3(0, 1.3, -1.6), 42); lens = { focus: 3.2, blur: 6 };
  fx = (t) => { TK.calendarRain(t, SEG(1) - .1, ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE']); };
});
// 2 — "Sin fallar uno." dad hands over the lunchbox, stamp
S(CUT(2), CUT(3), 'COC', 'coc', (t) => {
  only(COC, papa, nino); kitchenSky('day');
  papa.set(-.2, 0, -1.75); papa.draw({ face: 'grin', facing: 1, t, armR: [35, 30], extra: boxHand('#e8402c'), blink: bl(t, 3) }); nino.set(.35, 0, -1.6); nino.draw({ face: 'happy', facing: -1, t, armL: [-40, 20] });
  cam(v3(.9, 1.35, .9), v3(.1, 1.3, -1.7), 38); lens = { focus: 2.7, blur: 8 };
  fx = (t) => { TK.stamp('SIN FALTAR UNO', W / 2, 1520, 110, T(2, 'fallar'), t, -.07, '#ffd23f'); };
});
// 3 — "Chistes malos, dibujitos, frases de ánimo." three notes pop over the school bench, one per word
const tCh = T(3, 'Chistes'), tDi = T(3, 'dibujitos,'), tFr = T(3, 'frases');
S(CUT(3), CUT(4), 'PLAYA', 'playa', (t) => {
  only(PLAYA, nino); GRAD.visible = false; emptySeat.visible = false; bench.visible = true;
  nino.set(-.2, .55, -5.75); nino.draw({ face: 'think', facing: 1, t, armR: [60, 40], extra: paper, blink: bl(t, 1) });
  cam(v3(.4, 1.3, -1.6), v3(-.1, 1.3, -5.8), 44); lens = { focus: 4.3, blur: 6 };
  fx = (t) => { lunchNote(W / 2 - 220, 560, 360, ['¿Qué hace una', 'vaca en el mar?', '¡Muuuuuuy nada!'], backOut(tCh, tCh + .3, t), clamp((t - tCh) * 2), { rot: -.1, size: 40, doodle: 'haha', dy: 100, dx: 60, ds: 110 });
    lunchNote(W / 2 + 230, 720, 340, [''], backOut(tDi, tDi + .3, t), 1, { rot: .09, doodle: 'stick', dx: 0, dy: 0, ds: 220 });
    lunchNote(W / 2 - 40, 980, 380, ['¡Tú puedes,', 'campeón!'], backOut(tFr, tFr + .3, t), clamp((t - tFr) * 2.5), { rot: -.03, size: 54, doodle: 'heart', dx: 120, dy: 90, ds: 90 }); };
});
// 4 — "Yo me burlaba…" friends laugh, the kid rolls his eyes
S(CUT(4), CUT(5), 'PLAYA', 'playa', (t) => {
  only(PLAYA, nino, amigo1, amiga2); GRAD.visible = false; emptySeat.visible = false; bench.visible = true;
  nino.set(-.1, .55, -5.75); nino.draw({ face: 'cheeky', facing: 1, t, armR: [60, 40], extra: paper, talk: talk(t, SEG(4), CUT(5)) });
  amigo1.set(-.8, .25, -5.3); amigo1.draw({ face: 'grin', facing: 1, t, armL: [150 + 15 * Math.sin(t * 18), 30] }); amiga2.set(.7, .25, -5.3); amiga2.draw({ face: 'happy', facing: -1, t, armR: [-30, 40] });
  cam(v3(-.3, 1.1, -1.9), v3(0, 1.15, -5.6), 44); lens = { focus: 3.8, blur: 6 };
  fx = (t) => { X.speech('¡Ay, papá…!', W / 2 + 120, 470, 70, SEG(4) + .1, t, { tail: -1 }); };
});
// 5 — "pero las guardaba TODAS." the bedroom: he slips the note into a shoebox already full of notes
const tTod = T(5, 'TODAS.');
S(CUT(5), CUT(6), 'CUARTO', 'cuarto', (t) => {
  only(CUARTO, nino); nino.set(.85, 0, .2); nino.draw({ face: t > tTod ? 'blissful' : 'content', facing: 1, t, armR: [70 - 30 * ss(SEG(5), tTod, t), 30], extra: paper, blink: bl(t, 2) });
  const p = shoebox.position; cam(v3(p.x - 1.6, 1.35, p.z + 3.0), v3(p.x - .45, .95, p.z), 38); lens = { focus: 3.2, blur: 7 };
  fx = (t) => { TK.stamp('TODAS', W / 2, 1520, 140, tTod, t, -.07, '#ffd23f'); G3.motes(t, .5); };
});
// 6a — "Cuando cumplí quince," the teen (15) in the kitchen, the same lunchbox
const tMur = T(6, 'murió.');
S(CUT(6), T(6, 'mi') - .1, 'COC', 'coc', (t) => {
  only(COC, teen, papa); kitchenSky('day'); LB.open(0); capC.visible = false;
  teen.set(.1, 0, -1.4); teen.draw({ face: 'happy', facing: -1, t, blink: bl(t, 1) }); papa.set(-.7, 0, -1.8); papa.draw({ face: 'grin', facing: 1, t, armR: [160, 10] });
  cam(v3(-.2, 1.4, 1.4), v3(-.2, 1.35, -1.6), 40); lens = { focus: 3.1, blur: 7 };
  fx = (t) => { F.pill('15 AÑOS', W / 2, 320, 100, '#e8402c', SEG(6), t); };
});
// 6b — "mi papá murió." the empty chair with his cap, rain on the window, grey
S(T(6, 'mi') - .1, CUT(7), 'COC', 'cocN', (t) => {
  only(COC); kitchenSky('rain'); capC.visible = true; LB.open(0);
  cam(v3(.2, 1.3, .2), v3(1.55, .7, -2.2), 38); lens = { focus: 2.8, blur: 8 };
  fx = (t) => { G4.rain(t, .35); ctx.save(); ctx.fillStyle = 'rgba(16,20,34,.28)'; ctx.fillRect(0, 0, W, H); ctx.restore(); };
});
// 7 — "Pero a la mañana siguiente…" the teen walks in, sad; the lunchbox is on the table
S(CUT(7), CUT(8), 'COC', 'coc', (t) => {
  only(COC, teen); kitchenSky('day'); capC.visible = true; LB.open(0);
  teen.set(lerp(-1.4, -.4, easeOut(CUT(7), CUT(8), t)), 0, -1.3); teen.draw({ face: 'sad', facing: 1, t, blink: bl(t, 2) });
  cam(v3(-2.0, 1.2, 1.2), v3(0, 1.0, -1.5), 42); lens = { focus: 3.3, blur: 6 };
  fx = (t) => { F.pill('A LA MAÑANA SIGUIENTE', W / 2, 320, 70, '#3a4a7a', SEG(7), t); };
});
// 8 — "había una nota." he opens the lunchbox: a note inside
const tNot = T(8, 'nota.');
S(CUT(8), CUT(9), 'COC', 'coc', (t) => {
  only(COC, teen); kitchenSky('day'); LB.open(easeOut(SEG(8), SEG(8) + .5, t));
  teen.set(.0, 0, -1.25); teen.draw({ face: t > tNot - .1 ? 'shock' : 'worried', facing: 1, t, armR: [50, 50] });
  const p = LB.G.position; cam(v3(p.x - .5, p.y + .8, p.z + 1.5), v3(p.x - .1, p.y + .2, p.z), 36); lens = { focus: 1.7, blur: 10 };
  fx = (t) => { lunchNote(W / 2 + 40, 700, 520, ['¡Ánimo, campeón!', 'Hoy va a ser', 'un gran día.'], backOut(tNot, tNot + .35, t), 1, { rot: -.05, size: 58, doodle: 'sun', dy: 170, dx: 170, ds: 110 }); TK.sticker('!', W / 2 + 330, 380, 140, '#ffd23f', tNot, t, .1); };
});
// 9 — "Y al otro día también." days fly, a new note each day
S(CUT(9), CUT(10), 'COC', 'coc', (t) => {
  only(COC, teen); kitchenSky('day'); LB.open(1);
  teen.set(-.1, 0, -1.25); teen.draw({ face: 'awe', facing: 1, t, armR: [60, 40], extra: paper });
  cam(v3(-.9, 1.45, .7), v3(.1, 1.25, -1.4), 40); lens = { focus: 2.4, blur: 8 };
  fx = (t) => { TK.calendarRain(t, SEG(9) - .1, ['LUN', 'MAR', 'MIÉ', 'JUE']); [['¡Come todo!', .1], ['Te quiero', .5], ['¡Ya casi', .9]].forEach(([s, d], i) => lunchNote(W / 2 + (i - 1) * 260, 1000 + (i % 2) * 80, 300, [s], backOut(SEG(9) + d, SEG(9) + d + .3, t), 1, { rot: (i - 1) * .12, size: 44, ratio: .55 })); };
});
// 10 — "Misma letra." two notes side by side, the same handwriting
S(CUT(10), CUT(11), 'COC', 'cocN', (t) => {
  only(COC); kitchenSky('day'); LB.open(1);
  const p = LB.G.position; cam(v3(p.x + .4, p.y + 1.0, p.z + 1.2), v3(p.x, p.y, p.z), 34); lens = { focus: 1.6, blur: 14 };
  fx = (t) => { ctx.save(); ctx.fillStyle = 'rgba(10,12,24,.45)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    lunchNote(W / 2 - 190, 720, 380, ['Te quiero,', 'campeón'], backOut(SEG(10) - .1, SEG(10) + .2, t), 1, { rot: -.06, size: 52, paper: '#f4e8c8' }); lunchNote(W / 2 + 190, 760, 380, ['Te quiero,', 'campeón'], backOut(SEG(10) + .1, SEG(10) + .4, t), 1, { rot: .05, size: 52 });
    TK.stamp('MISMA LETRA', W / 2, 1500, 110, T(10, 'letra.'), t, -.06, '#ffd23f'); };
});
// 11 — "Pensé que era mi mamá imitándolo." mom at the counter with a pen; he watches her, suspicious
S(CUT(11), CUT(12), 'COC', 'coc', (t) => {
  only(COC, mama, teen); kitchenSky('day'); LB.open(0);
  mama.set(-2.9, 0, -1.9); mama.draw({ face: 'content', facing: 1, t, armR: [60, 50], extra: pen, blink: bl(t, 1) }); teen.set(-1.6, 0, -1.2); teen.draw({ face: 'suspicious', facing: -1, t, look: [-.8, 0] });
  cam(v3(-1.5, 1.45, 1.6), v3(-2.3, 1.3, -1.6), 40); lens = { focus: 3.1, blur: 7 };
  fx = (t) => { F.pill('¿MAMÁ?', W / 2, 320, 100, '#e8743a', T(11, 'mamá'), t); };
});
// 12 — "Nunca le pregunté." he looks away, keeps the note; mom smiles behind him
S(CUT(12), CUT(13), 'COC', 'coc', (t) => {
  only(COC, mama, teen); kitchenSky('day');
  teen.set(-1.0, 0, -1.0); teen.draw({ face: 'sad', facing: 1, t, armR: [60, 40], extra: paper, blink: bl(t, 3) }); mama.set(-2.3, 0, -2.0); mama.draw({ face: 'smile', facing: 1, t });
  cam(v3(-.1, 1.5, .9), v3(-1.4, 1.35, -1.6), 38); lens = { focus: 1.9, blur: 10 };
  fx = (t) => { X.speech('…', W / 2 - 140, 520, 90, SEG(12) + .1, t, { tail: 1 }); };
});
// 13a — "El día de mi graduación" the plaza by the sea: caps fly
const tGr = T(13, 'graduación'), tEnc = T(13, 'encontré');
S(CUT(13), tEnc - .1, 'PLAYA', 'playa', (t) => {
  only(PLAYA, grad, g1, g2); GRAD.visible = true; emptySeat.visible = false; bench.visible = false;
  grad.set(0, .25, -5.6); grad.draw({ face: 'happy', facing: 1, t, armR: [160, 10], armL: [-160, -10] }); g1.set(-.95, .25, -5.9); g1.draw({ face: 'grin', facing: 1, t, armR: [165, 0] }); g2.set(.95, .25, -5.9); g2.draw({ face: 'happy', facing: -1, t, armL: [-165, 0] });
  cam(v3(.3, 1.0, -.6), v3(0, 1.9, -6.2), 48); lens = { focus: 5.2, blur: 4 };
  fx = (t) => { capsFly(t, tGr); F.pill('GRADUACIÓN', W / 2, 320, 100, '#1f3a8a', tGr, t, '#ffd23f'); };
});
// 13b — "encontré la última." in his bag: the old red lunchbox with one more note
S(tEnc - .1, CUT(14), 'COC', 'coc', (t) => {
  only(COC, grad); kitchenSky('day'); LB.open(easeOut(tEnc, tEnc + .5, t)); capC.visible = true;
  grad.set(.0, 0, -1.2); grad.draw({ face: 'awe', facing: 1, t, armR: [50, 50] });
  const p = LB.G.position; cam(v3(p.x - .6, p.y + .8, p.z + 1.6), v3(p.x - .15, p.y + .25, p.z), 36); lens = { focus: 1.8, blur: 10 };
  fx = (t) => { F.pill('LA ÚLTIMA', W / 2, 320, 100, '#e8402c', T(13, 'última.'), t); };
});
// 14 — "Decía:" the note fills the frame over a blurred kitchen
S(CUT(14), CUT(15), 'COC', 'coc', (t) => {
  only(COC, grad); kitchenSky('day'); LB.open(1); grad.set(.0, 0, -1.2); grad.draw({ face: 'awe', facing: 1, t, armR: [70, 50], extra: paper });
  cam(v3(.2, 1.5, .6), v3(.1, 1.45, -1.2), 34); lens = { focus: 6, blur: 22 };
  fx = (t) => { lunchNote(W / 2, 700, 940, FINAL, backOut(SEG(14) - .1, SEG(14) + .35, t), 0, { size: 70, rot: -.02, ratio: .92, ty: -40 }); };
});
// 15 — "«Si lees esto, ya terminaste el colegio." the note writes itself
const noteShot = (a, b, extra) => S(a, b, 'COC', 'coc', (t) => {
  only(COC); kitchenSky('day'); LB.open(1); const p = LB.G.position; cam(v3(p.x - .2, p.y + .9, p.z + .7), v3(p.x, p.y, p.z), 36); lens = { focus: 6, blur: 22 };
  fx = (t) => { ctx.save(); ctx.fillStyle = 'rgba(30,20,10,.25)'; ctx.fillRect(0, 0, W, H); ctx.restore(); lunchNote(W / 2, 700, 940, FINAL, 1, finW(t), { size: 70, rot: -.02, ratio: .92, ty: -40, sign: t > T(18, 'Estoy') ? '— Papá' : '' }); extra && extra(t); };
});
noteShot(CUT(15), CUT(16));
// 16 — "Supe que estaba enfermo y escribí MIL notas antes de irme." sepia flashback: dad at night writing, piles growing
const tMil = T(16, 'MIL');
S(CUT(16), T(16, 'antes') - .1, 'COC', 'cocN', (t) => {
  only(COC, papa); kitchenSky('rain'); capC.visible = false; LB.open(0);
  papa.set(.25, 0, -1.95); papa.draw({ face: 'sad', facing: 1, t, armR: [70 + 8 * Math.sin(t * 20), 60], extra: pen, sticker: 'tear', stickerK: ss(SEG(16), T(16, 'enfermo'), t) });
  cam(v3(-.6, 1.55, .9), v3(.5, 1.25, -1.8), 38); lens = { focus: 3.0, blur: 8 };
  fx = (t) => { TK.sepiaFrame(t, CUT(16), .8); const n = Math.floor(lerp(1, 1000, ss(SEG(16), tMil + .3, t) ** 2)); notePile(W / 2 + 250, 1720, Math.ceil(n / 25), t);
    F.pill(`${n} NOTAS`, W / 2, 320, 96, '#8a5a2a', SEG(16), t); TK.stamp('MIL', W / 2 - 200, 1000, 160, tMil, t, -.08, '#ffd23f'); };
});
// 16b — "antes de irme." back to the note, still writing
noteShot(T(16, 'antes') - .1, CUT(17));
// 17 — "Esta es la última." the shoebox in his room, now with a thousand notes; he adds the last one
S(CUT(17), CUT(18), 'CUARTO', 'cuarto', (t) => {
  only(CUARTO, grad); grad.set(.8, 0, .2); grad.draw({ face: 'sad', facing: 1, t, armR: [70, 30], extra: paper, sticker: 'tear', stickerK: 1 });
  const p = shoebox.position; cam(v3(p.x - 1.3, 1.5, p.z + 2.6), v3(p.x - .5, 1.15, p.z), 36); lens = { focus: 2.8, blur: 8 };
  fx = (t) => { F.pill('NOTA #1000', W / 2, 320, 100, '#e8402c', SEG(17), t); G3.motes(t, .6); };
});
// 18 — "Estoy orgulloso de ti»." the note signed "— Papá", then his face: crying and smiling
const tOrg = T(18, 'orgulloso');
noteShot(CUT(18), tOrg + .45, (t) => { TK.sticker('♥', W / 2 + 330, 1220, 120, '#e8402c', tOrg, t, .1); });
S(tOrg + .45, CUT(19), 'COC', 'coc', (t) => {
  only(COC, grad); kitchenSky('day'); LB.open(1); grad.set(.0, 0, -1.2); grad.draw({ face: 'crying', facing: 1, t, armR: [70, 50], extra: paper, sticker: 'tear', stickerK: 1 });
  cam(v3(.2, 1.55, .9), v3(.05, 1.45, -1.2), 34); lens = { focus: 1.7, blur: 12 };
  fx = (t) => { X.rays(t, .35, W * .2, -100, '255,226,170'); };
});
// 19 — "Él nunca se perdió un solo día." sunset plaza: the empty front-row seat with dad's cap and the lunchbox; he sits beside it
const tDia = T(19, 'día.');
S(CUT(19), END, 'PLAYA', 'tarde', (t) => {
  only(PLAYA, grad); GRAD.visible = true; emptySeat.visible = true; bench.visible = false; LBG.G.visible = false;
  grad.set(.75, .25, -4.7); grad.draw({ face: 'smile', facing: 1, t, armR: [40, 40], extra: paper, blink: bl(t, 1) });
  const k = easeOut(CUT(19), END, t); cam(v3(lerp(.6, 1.1, k), lerp(1.2, 1.5, k), lerp(-1.6, -1.1, k)), v3(1.05, 1.15, -4.8), 42); lens = { focus: 3.4, blur: 6 };
  fx = (t) => { X.rays(t, .4, W * .8, -60, '255,214,150'); G3.motes(t, .7); TK.stamp('NI UN SOLO DÍA', W / 2, 1520, 110, tDia, t, -.05, '#ffd23f'); TK.blackout(ss(END - .5, END, t)); };
});

E.run({
  duration: END, sets: { COC, CUARTO, PLAYA }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 40); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.32); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true } }, xfade: 3 / 30,
});
