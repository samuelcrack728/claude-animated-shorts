// EL EXAMEN IMPOSIBLE — guion del usuario (canal historias con giro), cartoon 3D cinematográfico, ~30 s.
// Una hoja con una sola pregunta, estudiantes confiados que se ríen, la pregunta («¿Cómo se llama la señora que limpia
// este salón?»), la protesta, la señora del carrito que pasa por la puerta, «Buenos días, Rosa» y la lección.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.25, contrast: .5, split: 1.2, grain: .07, ca: 2.5 });
const { T, CUT, END, WD } = await K.timing('examen');

// =============== CLASSROOM ===============
const R = TK.room({ wall: '#a8c8a0', wall2: '#b8d4b0', floor: '#c8a070', door: '#8a5634', lampI: 8 }); const CL = R.G;
R.bed.visible = false; R.desk.visible = false; R.win.position.set(-3.6, 3.1, -2.88);
{ const { g, t } = R.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5ab8ff'); gr.addColorStop(1, '#e8f6ff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t.needsUpdate = true; }
const front = L.pbox(12, 6, .2, '#b8d4b0', 'plaster', { scale: .5 }); front.position.set(0, 3, 6.5); CL.add(front);
const fwin = TK.board(256, 256, 2, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5ab8ff'); gr.addColorStop(1, '#e8f6ff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.lineWidth = 16; g.strokeStyle = '#f4f0e8'; g.strokeRect(0, 0, 256, 256); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke(); }, { glow: true });
fwin.position.set(-2.2, 3.1, 6.38); fwin.rotation.y = Math.PI; CL.add(fwin);
const board = TK.board(1000, 440, 4.6, (g, w, h) => { g.fillStyle = '#1f4a3a'; g.fillRect(0, 0, w, h); g.lineWidth = 22; g.strokeStyle = '#8a5a34'; g.strokeRect(11, 11, w - 22, h - 22); TK.text(g, 'EXAMEN FINAL', w / 2, 150, 96, '#f4f4ec'); TK.text(g, '1 pregunta · 60 min', w / 2, 290, 60, '#d8e8d0', { weight: 700 }); });
board.position.set(0, 2.9, -2.86); CL.add(board);
const pdesk = L.rbox(2.2, 1.0, .9, .05, '#8a5a34', 'wood'); pdesk.position.set(1.2, .5, -1.9); CL.add(pdesk);
const SEATS = [[-1.0, 1.0], [1.0, 1.0], [-1.0, 2.7], [1.0, 2.7]];
const sheets = [];
for (const [x, z] of SEATS) { const d = L.rbox(1.2, .08, .7, .03, '#e8c890', 'wood'); d.position.set(x, .92, z - .55); CL.add(d); const lg = L.pbox(1.1, .88, .06, '#5a5a62', 'metal'); lg.position.set(x, .45, z - .85); CL.add(lg);
  const sh = TK.board(256, 340, .32, (g, w, h) => { g.fillStyle = '#fbfbf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8ccd8'; for (let y = 90; y < h; y += 30) g.fillRect(20, y, w - 40, 3); TK.text(g, 'EXAMEN', w / 2, 46, 40, '#1a2030'); });
  sh.rotation.x = -Math.PI / 2; sh.position.set(x + .1, .97, z - .55); CL.add(sh); sheets.push(sh); }
const classLt = new THREE.PointLight('#fff4e0', 14, 16, 1.2); classLt.position.set(0, 4.5, 2); CL.add(classLt);
// cleaning cart
const cart = new THREE.Group(); CL.add(cart);
{ const b = L.rbox(.9, .8, .55, .05, '#e8c83a', 'metal'); b.position.y = .55; cart.add(b); const bk = L.pmesh(new THREE.CylinderGeometry(.22, .18, .35, 18), L.paint('#3a7ad8', 'grain')); bk.position.set(-.2, 1.12, 0); cart.add(bk);
  const mop = L.pmesh(new THREE.CylinderGeometry(.025, .025, .9, 8), L.paint('#8a5a34', 'wood')); mop.position.set(.3, 1.2, 0); mop.rotation.z = -.5; cart.add(mop);
  for (const x of [-.35, .35]) for (const z of [-.2, .2]) { const w = L.pmesh(new THREE.SphereGeometry(.07, 10, 8), L.paint('#1a1a1a', 'grain')); w.position.set(x, .08, z); cart.add(w); } }

// =============== cast ===============
const prof = new Toon({ shirt: '#8a6a4a', pants: '#3a3a44', collar: '#f4f0e6', glasses: true, hair: { color: '#9a9aa0', style: 'side' }, beard: '#9a9aa0', build: 'stout', seed: 2 });
const rosa = new Toon({ shirt: '#5ab0c8', pants: '#3a6a8a', collar: '#ffffff', hair: { color: '#b8b8c0', style: 'bun' }, build: 'stout', h: 1.62, seed: 18, badge: '#ffffff' });
const studs = [['#ffcf3a', 'bowl', '#5a2a14', 'stripes'], ['#e85a8a', 'bun', '#2a1a12', null], ['#3fb3c8', 'spiky', '#c8a040', null], ['#9a6ae8', 'side', '#1a1a1a', 'plaid']].map(([s, st, hc, pat], i) => new Toon({ shirt: s, pants: '#2a3a5a', hair: { color: hc, style: st }, pattern: pat, seed: 30 + i, h: 1.72 }));
const cast = [prof, rosa, ...studs];
const only = (set, ...vis) => { cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); }); cart.visible = vis.includes(rosa); };
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
const seat = (i, p) => { const [x, z] = SEATS[i]; studs[i].set(x, .22, z); studs[i].draw(Object.assign({}, E.POSES.sit, p)); };

function paper(x, y, w, rot, s, o = {}) {
  if (s <= 0) return; const h = w * 1.3; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
  ctx.fillStyle = '#fbfbf6'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent'; ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = '#c8ccd8'; for (let yy = -h / 2 + 240; yy < h / 2 - 30; yy += 52) ctx.fillRect(-w / 2 + 40, yy, w - 80, 4); ctx.fillStyle = '#e8453c'; ctx.fillRect(-w / 2 + 70, -h / 2, 5, h);
  TK.text(ctx, 'EXAMEN FINAL', 0, -h / 2 + 80, w * .1, '#1a2030'); TK.text(ctx, 'Nombre: ____________', -w / 2 + 110, -h / 2 + 150, w * .055, '#5a6070', { align: 'left', weight: 700 });
  if (o.q) { TK.text(ctx, 'Pregunta 1:', -w / 2 + 110, -h / 2 + 250, w * .07, '#e8453c', { align: 'left' }); o.q.forEach((l, i) => TK.text(ctx, l, -w / 2 + 110, -h / 2 + 340 + i * w * .1, w * .072, '#1a2030', { align: 'left' })); }
  else { TK.text(ctx, '1', 0, 40, w * .5, '#1a2030'); TK.text(ctx, 'pregunta', 0, h * .3, w * .1, '#5a6070'); }
  ctx.restore();
}
function say(s, x, y, t0, t, o = {}) {
  if (t < t0) return; const k = backOut(t0, t0 + .22, t); const size = o.size ?? 64; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(o.rot ?? -.03);
  ctx.font = `900 ${size}px CapFont, Inter`; const lines = s.split('\n'); const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 100, h = size * (lines.length * 1.15 + .7);
  E.roundRect(-w / 2, -h / 2, w, h, h * .35); ctx.fillStyle = o.bg ?? '#ffffff'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  const tx = o.tail ?? -1; ctx.beginPath(); ctx.moveTo(tx * 50, h / 2 - 4); ctx.lineTo(tx * 110, h / 2 + 70); ctx.lineTo(0, h / 2 - 4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(Math.min(0, tx * 50) + 4, h / 2 - 14, 44, 12);
  lines.forEach((l, i) => TK.text(ctx, l, 0, (i - (lines.length - 1) / 2) * size * 1.15 + 4, size, o.col ?? INK)); ctx.restore();
}

const ENV = { cls: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#f8fff0', hemiGround: '#8a7a60', hemiI: 1.25, sunI: 1.6, sunColor: '#fff4e0', sunDir: [.4, .9, .9], exposure: 1.12, tint: '#fffaf2' } };
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const sheetsUp = (k) => sheets.forEach(s => { s.rotation.x = -Math.PI / 2; s.scale.y = k > .5 ? 1 : 1; });

// ===================== SHOTS =====================
// 0 — "Este profesor puso un examen con una sola pregunta... y casi todos reprobaron." the sheet with ONE question, the red F
const C1 = CUT(1), tSol = T(0, 'sola'), tRep = T(0, 'reprobaron.');
S(0, C1, 'CL', 'cls', (t, lt) => {
  only(CL, prof); prof.set(0, 0, -1.4); prof.draw({ face: 'smug', facing: 1, look: [0, .2], armL: [40, -110], armR: [-40, 110], blink: bl(t, 2) });
  const k = easeOut(0, C1, lt); E.cam(v3(lerp(.5, .2, k), 1.9, lerp(3.6, 3.0, k)), v3(0, 1.5, -1.6), 42, lerp(-4, -1, k)); lens = { focus: 4.3, blur: 10 };
  fx = (t) => { paper(W / 2, 640, 640, -.05 + Math.sin(t) * .01, backOut(.05, .35, t)); if (t > tSol - .05) TK.stamp('UNA SOLA PREGUNTA', W / 2, 240, 84, tSol - .05, t, -.04, '#1a5ac8');
    if (t > tRep - .05) { TK.stamp('F', W / 2 + 200, 760, 260, tRep - .05, t, .12, '#e0261c'); F.pill('CASI TODOS REPROBARON', W / 2, 1060, 62, '#e0261c', tRep, t); } };
});
// 1 — "Los estudiantes pensaron que sería el examen más fácil de su vida." reverse angle: confident students laughing
const C2 = CUT(2), tFac = T(1, 'fácil');
S(C1, C2, 'CL', 'cls', (t, lt) => {
  only(CL, ...studs); studs.forEach((s, i) => seat(i, { face: i % 2 ? 'grin' : 'happy', facing: i % 2 ? -1 : 1, look: [i % 2 ? -1 : 1, 0], armL: [80, 20], armR: i === 1 ? [-150, -10] : [-20, -30], blink: bl(t, i), bob: Math.abs(Math.sin(t * 8 + i)) * .08 }));
  const k = easeOut(0, C2 - C1, lt); E.cam(v3(lerp(-.5, .3, k), 2.1, lerp(-1.6, -.9, k)), v3(0, 1.45, 2.2), 46, Math.sin(t * .8) * 2); lens = { focus: 2.8, blur: 6 };
  fx = (t) => { if (t > tFac - .05) F.pill('¡EL MÁS FÁCIL!', W / 2, 300, 92, '#2aa84a', tFac - .05, t); [[260, 560], [W - 260, 640]].forEach(([x, y], i) => { if (t > C1 + .3 + i * .3) E.bigText('JAJA', x, y + Math.sin(t * 10 + i) * 8, 80, { scale: backOut(C1 + .3 + i * .3, C1 + .5 + i * .3, t), color: '#ffd23f', rot: i ? .1 : -.1 }); }); };
});
// 2 — "Hasta que leyeron la pregunta..." close on one student: the grin drops
const C3 = CUT(3), tLey = T(2, 'leyeron');
S(C2, C3, 'CL', 'cls', (t, lt) => {
  only(CL, studs[0]); seat(0, { face: t > tLey + .25 ? 'shock' : 'grin', facing: 1, look: [.2, .8], armL: [80, 30], armR: [-60, -40], blink: bl(t, 1) });
  E.cam(v3(-1.0, 1.75, lerp(-.3, -.6, easeOut(0, C3 - C2, lt))), v3(-1.0, 1.55, 1.0), 40, shake(t, tLey + .25, .6, .3)); lens = { focus: 1.4, blur: 12 };
  fx = (t) => { if (t > tLey + .25) TK.sticker('!', W / 2 + 230, 520, 200, '#e0261c', tLey + .25, t, .1); };
});
// 3 — "«¿Cómo se llama la señora que limpia este salón?»" ZOOM onto the sheet: the question
const C4 = CUT(4), tLla = T(3, 'llama'), tLim = T(3, 'limpia');
S(C3, C4, 'CL', 'cls', (t, lt) => {
  only(CL); E.cam(v3(-.9, 1.9, .2), v3(-.9, .95, .45), 40, 0); lens = { focus: 1, blur: 8 };
  fx = (t) => { const z = easeOut(C3, C4, t); paper(W / 2, 760, lerp(760, 880, z), .03, backOut(C3, C3 + .2, t), { q: ['¿Cómo se llama', 'la señora que', 'limpia este salón?'] });
    if (t > tLim - .05) { ctx.save(); ctx.strokeStyle = '#e0261c'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(W / 2 + 70, 970, 300, 70, -.03, 0, Math.PI * 2 * ss(tLim - .05, tLim + .4, t)); ctx.stroke(); ctx.restore(); } E.vignette(.5); };
});
// 4 — "«¡Eso no es justo, profe! ¿Eso qué tiene que ver?»" confused students; one raises his hand, angry
const C5 = CUT(5), tJus = T(4, 'justo,'), tVer = T(4, '¿eso');
S(C4, C5, 'CL', 'cls', (t, lt) => {
  only(CL, ...studs); studs.forEach((s, i) => seat(i, i === 1 ? { face: 'angry', facing: -1, look: [-.3, -.2], armL: [80, 20], armR: [-160, -10], blink: bl(t, 2), talk: talk(t, C4, C5 - .1) } : { face: 'think', facing: i % 2 ? -1 : 1, look: [.3, -.3], armL: [80, 20], armR: [-30, -140], blink: bl(t, i) }));
  const k = easeOut(0, C5 - C4, lt); E.cam(v3(lerp(.2, .6, k), 2.0, lerp(-1.4, -.8, k)), v3(.1, 1.45, 1.8), 50, 0); lens = { focus: 2.4, blur: 6 };
  fx = (t) => { say('¡NO ES JUSTO,\nPROFE!', W / 2 + 60, 330, tJus - .3, t, { tail: 1, size: 66 }); if (t > tVer - .05) say('¿QUÉ TIENE\nQUE VER?', W / 2 - 80, 600, tVer - .05, t, { tail: 1, size: 56, bg: '#fff6d8', rot: .04 }); TK.sticker('?', 200, 520, 130, '#ffd23f', C4 + .3, t, -.2); };
});
// 5 — "Ella había limpiado ese salón todos los días durante cuatro años... y nadie sabía su nombre." Rosa passes by with her cart
const C6 = CUT(6), tCua = T(5, 'cuatro'), tNad = T(5, 'nadie');
S(C5, C6, 'CL', 'cls', (t, lt) => {
  only(CL, rosa); const k = easeOut(C5, C6, t); const x = lerp(4.0, 1.2, k);
  cart.visible = true; cart.position.set(x - 1.0, 0, 1.3); rosa.set(x, 0, 1.3); rosa.draw(Object.assign(E.walkPose(lt, .8, .6), { face: t > tNad ? 'sad' : 'content', facing: -1, look: [-1, 0], armL: [70, 40], armR: [60, 40], blink: bl(t, 2) }));
  E.cam(v3(lerp(-.6, -.9, k), 1.85, lerp(4.8, 4.4, k)), v3(lerp(3.0, .8, k), 1.35, 1.3), 42, 0); lens = { focus: 4.2, blur: 8 };
  fx = (t) => { if (t > tCua - .05) TK.stamp('4 AÑOS', W / 2, 280, 140, tCua - .05, t, -.06, '#3a7ad8'); if (t > tNad - .05) F.pill('NADIE SABÍA SU NOMBRE', W / 2, 450, 70, '#5a5a6a', tNad - .05, t); };
});
// 6 — "El profesor dijo: «En la vida conocerán a muchas personas. Todas importan.»" he smiles and greets her: "Buenos días, Rosa"
const C7 = CUT(7), tVid = T(6, '«en'), tImp = T(6, 'todas');
S(C6, C7, 'CL', 'cls', (t, lt) => {
  only(CL, prof, rosa); cart.position.set(.2, 0, 1.3);
  rosa.set(1.25, 0, 1.3); rosa.draw({ face: 'happy', facing: -1, look: [-1, 0], armL: [70, 40], armR: [-150, 25], blink: bl(t, 2) });
  prof.set(-1.1, 0, .9); prof.draw({ face: 'smile', facing: 1, look: [1, 0], armL: t < tVid ? [10, 10] : [120, -40], armR: t < tVid ? [-150, 25] : [-20, -10], blink: bl(t, 3), talk: talk(t, C6, C7 - .2) });
  const k = easeOut(0, C7 - C6, lt); E.cam(v3(lerp(0, .1, k), 1.9, lerp(5.8, 5.2, k)), v3(.1, 1.45, 1.1), 42, 0); lens = { focus: 4.4, blur: 7 };
  fx = (t) => { say('¡BUENOS DÍAS,\nROSA!', W / 2 - 60, 330, C6 + .05, t, { tail: -1, size: 64 }); if (t > tImp - .05) TK.stamp('TODAS IMPORTAN', W / 2, 560, 96, tImp - .05, t, -.05, '#2aa84a'); };
});
// 7 — "¿Tú sabes cómo se llama la persona que limpia tu lugar?" the students look at Rosa differently; she smiles
const tPer = T(7, 'persona');
S(C7, END, 'CL', 'cls', (t, lt) => {
  only(CL, rosa, ...studs); cart.position.set(2.8, 0, -.4);
  rosa.set(1.9, 0, -.4); rosa.draw({ face: 'content', facing: -1, look: [-1, .2], armL: [70, 40], armR: [-150, 25], blink: bl(t, 2), sticker: 'sparkle' });
  studs.forEach((s, i) => seat(i, { face: i % 2 ? 'smile' : 'content', facing: 1, look: [1, 0], armL: [80, 20], armR: i === 2 ? [-150, 25] : [-20, -30], blink: bl(t, i) }));
  const k = easeOut(0, END - C7, lt); E.cam(v3(lerp(-1.6, -1.3, k), 2.3, lerp(5.6, 6.4, k)), v3(.5, 1.4, .8), 44, lerp(-2, 0, k)); lens = { focus: 5.6, blur: 5 };
  fx = (t) => { const [nx, ny] = TK.toScreen(1.9, 1.35, -.4); F.pill('ROSA', nx, ny - 150, 44, '#3a7ad8', C7 + .2, t); if (t > tPer - .05) TK.sticker('¿TÚ SABES SU NOMBRE?', W / 2, 300, 72, '#ffffff', tPer - .05, t, -.03); TK.blackout(ss(END - .35, END, t)); };
});

E.run({
  duration: END, sets: { CL }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, 0), 20); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.6, push: .06, kick: .16 }, xfade: 4 / 30,
});
