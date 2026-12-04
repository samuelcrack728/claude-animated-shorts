// EL HOMBRE QUE RECIBIÓ UNA FACTURA POR ALGO QUE NUNCA COMPRÓ — cartoon 3D comedy-mystery (fictional story, labelled as such).
// An endless invoice, a charge on his phone, detective mode, data that matches his own, three suspects, no explanation yet.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
const { WD, T, CUT, SEG, END } = await K.timing('factura');

// ---------- HOME OFFICE ----------
const R = TK.room({ wall: '#9fd4b0', floor: '#9a6e4a', blanket: '#e05a3a', lampI: 6 }); const HM = R.G;
R.bed.visible = false;
{ const { g, t: tx } = R.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5ab0ff'); gr.addColorStop(1, '#d8f0ff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); tx.needsUpdate = true; }
// cork board with strings (detective wall)
const cork = TK.board(900, 600, 3.6, null); cork.position.set(1.8, 2.7, -2.86); HM.add(cork);
function drawCork(n) {
  const { g, t: tx } = cork.userData; g.fillStyle = '#c8955a'; g.fillRect(0, 0, 900, 600); E.srand(5); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(90,50,20,${E.rr(.1, .3)})`; g.fillRect(E.rr(0, 900), E.rr(0, 600), 3, 3); }
  g.lineWidth = 22; g.strokeStyle = '#6b4428'; g.strokeRect(11, 11, 878, 578);
  const notes = [[160, 140, '#fffaf0', 'FACTURA'], [460, 110, '#fff6a0', '$$$'], [740, 160, '#fffaf0', 'BANCO'], [220, 410, '#fff6a0', 'NOMBRE'], [520, 400, '#fffaf0', '¿?'], [760, 440, '#fff6a0', 'FECHA']];
  g.strokeStyle = '#d8231a'; g.lineWidth = 6; const ord = [0, 1, 4, 3, 0, 2, 5, 4, 1]; g.beginPath();
  for (let i = 0; i < Math.min(ord.length, n); i++) { const [x, y] = notes[ord[i]]; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  notes.forEach(([x, y, c, s], i) => { g.save(); g.translate(x, y); g.rotate((i % 3 - 1) * .06); g.fillStyle = c; g.fillRect(-95, -60, 190, 120); g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(-95, -60, 190, 120); TK.text(g, s, 0, 6, 38, INK); g.fillStyle = '#d8231a'; g.beginPath(); g.arc(0, -50, 10, 0, 7); g.fill(); g.restore(); });
  tx.needsUpdate = true;
}
drawCork(0);
// paper stacks on the desk
const papers = []; for (let i = 0; i < 5; i++) { const p = L.rbox(.42, .04 + i * .015, .3, .01, '#f6f4ee', 'grain'); p.position.set(-3.3 + i * .32, 1.12 + i * .008, -2.1 + (i % 2) * .15); p.rotation.y = (i - 2) * .2; R.desk.parent.add(p); papers.push(p); }
const monitor = TK.board(400, 260, 1.0, null, { glow: true }); monitor.position.set(-2.6, 1.7, -2.45); HM.add(monitor);
function drawMonitor(mode) { const { g, t: tx } = monitor.userData; g.fillStyle = '#0e1626'; g.fillRect(0, 0, 400, 260); g.lineWidth = 16; g.strokeStyle = '#222'; g.strokeRect(0, 0, 400, 260);
  if (mode === 'match') { TK.text(g, 'COINCIDE', 200, 130, 60, '#6aff9a'); } else { g.fillStyle = '#3a5a9a'; for (let i = 0; i < 6; i++) g.fillRect(30, 30 + i * 36, 340 - (i * 37) % 120, 18); } tx.needsUpdate = true; }
drawMonitor();

// ---------- cast ----------
const man = new Toon({ shirt: '#3f8fe0', pants: '#3a3138', collar: '#ffffff', hair: { color: '#2a1a14', style: 'side' }, seed: 7 });
const det = new Toon({ shirt: '#c8955a', pants: '#4a3b30', collar: '#ffffff', tie: '#d8323c', hat: 'flatcap', hatColor: '#8a6a44', hatStripes: true, seed: 7 });
const clerk = new Toon({ shirt: '#8a96a8', pants: '#2a2a34', collar: '#ffffff', tie: '#3a7bd5', glasses: true, build: 'stout', hair: { color: '#888', style: 'side' }, seed: 2 });
const twin = new Toon({ shirt: '#3f8fe0', pants: '#3a3138', collar: '#ffffff', hair: { color: '#2a1a14', style: 'side' }, glasses: true, seed: 7 });
const hood = new Toon({ shirt: '#26232c', pants: '#1a181e', hat: 'beanie', hatColor: '#1a181e', seed: 12 });
const cast = [man, det, clerk, twin, hood];
const only = (...vis) => cast.forEach(c => { if (c.group.parent !== HM) HM.add(c.group); c.group.visible = vis.includes(c); });
const holdPaper = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x + 6, y - 40); g.rotate(-.1); g.fillStyle = '#fffaf0'; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(-36, -48, 72, 96); g.strokeRect(-36, -48, 72, 96); g.fillStyle = '#e0261c'; g.fillRect(-28, -38, 56, 12); g.fillStyle = '#bbb'; for (let i = 0; i < 4; i++) g.fillRect(-28, -16 + i * 14, 50 - i * 6, 6); g.restore(); };
const phoneHand = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y - 24); g.fillStyle = '#16141c'; g.beginPath(); g.roundRect(-20, -38, 40, 70, 9); g.fill(); g.fillStyle = '#7fe6ff'; g.beginPath(); g.roundRect(-15, -32, 30, 56, 5); g.fill(); g.restore(); };
const lupa = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y); g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(0, 0); g.lineTo(18, -34); g.stroke(); g.beginPath(); g.arc(34, -66, 34, 0, 7); g.fillStyle = 'rgba(180,230,255,.6)'; g.fill(); g.lineWidth = 8; g.stroke(); g.restore(); };
const laptop = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x - 30, y - 6); g.fillStyle = '#4a4a52'; g.fillRect(-60, 0, 120, 12); g.fillStyle = '#2a2a30'; g.fillRect(-56, -70, 112, 70); g.fillStyle = '#6aff9a'; g.fillRect(-48, -62, 96, 54); g.restore(); };

const ENV = {
  room: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff4e6', hemiGround: '#8a9a90', hemiI: 1.35, sunI: 1.6, sunColor: '#fff2dd', sunDir: [.5, .9, .9], exposure: 1.0, tint: '#fff8f0' },
  night: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#8fa0d8', hemiGround: '#3a4050', hemiI: .9, sunI: .7, sunColor: '#a8b8ff', sunDir: [.5, .9, .9], exposure: 1.05, tint: '#c8d0f0' },
  red: { skyTop: '#100', skyBot: '#200', fog: null, hemiSky: '#ff8a7a', hemiGround: '#200808', hemiI: .8, sunI: 1.0, sunColor: '#ff6a5a', sunDir: [-.3, .8, .9], exposure: 1.0, tint: '#ffc0b0' },
};
const shots = []; const S = (a, b, env, update) => shots.push({ a, b, set: 'HM', env: ENV[env], update });
let lens = {}, fx = () => {};

// big paper invoice overlay; `len` = how far it has unrolled (1 = normal, >1 longer)
function invoice(x, y, s, len, rot, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const w = 560, h = 640 * len;
  ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 30; ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.moveTo(-w / 2, -320);
  ctx.lineTo(w / 2, -320); ctx.lineTo(w / 2, h - 320); for (let i = 0; i <= 14; i++) ctx.lineTo(w / 2 - i * w / 14, h - 320 + (i % 2 ? 18 : 0)); ctx.closePath(); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#e0261c'; ctx.fillRect(-w / 2 + 5, -315, w - 10, 110); TK.text(ctx, 'FACTURA', 0, -258, 80, '#fff');
  const rows = Math.max(3, Math.floor(3 + (len - 1) * 6));
  for (let i = 0; i < rows; i++) { const yy = -150 + i * 92; ctx.fillStyle = '#c8ccd6'; ctx.fillRect(-w / 2 + 40, yy, 250 - (i * 53) % 110, 22); TK.text(ctx, '$' + (((i * 7919) % 900) + 99), w / 2 - 50, yy + 12, 40, INK, { align: 'right' }); }
  if (o.total) { TK.text(ctx, 'TOTAL:', -w / 2 + 40, h - 400, 54, INK, { align: 'left' }); TK.text(ctx, '$9.999.999', w / 2 - 40, h - 400, 64, '#e0261c', { align: 'right' }); }
  ctx.restore();
}

// A — HOOK: "Un día recibió una factura por algo que jamás había comprado... y cuando investigó, descubrió algo absurdo."
const A2 = CUT(1), tFac = T(0, 'factura'), tJam = T(0, 'jamás'), tInv = T(0, 'investigó'), tAbs = T(0, 'absurdo');
S(0, A2, 'room', (t, lt) => {
  only(man); drawCork(0); drawMonitor(); R.lampLight.intensity = 6;
  man.set(-.2, 0, .6); man.draw({ face: t > tAbs ? 'shock' : t > tJam ? 'worried' : t > .35 ? 'shock' : 'content', facing: 1, armL: t > tAbs ? [160, 20] : [60, 70], armR: t > tAbs ? [-160, -20] : [-30, -40], extra: t < tAbs ? holdPaper : null, look: [.3, -.4], mouthOpen: t > tAbs ? .9 : 0, squash: shake(t, .35, .08, .3) + shake(t, tAbs, .08, .3), blink: E.blinkAt(t, 1) });
  const k = easeOut(0, A2, t); E.cam(v3(lerp(.6, .2, k), 1.6, lerp(4.6, 3.6, k)), v3(-.1, 1.3, .6), 42, t > tAbs ? -4 : 0);
  lens = { focus: 3.6, blur: 9 };
  fx = (t) => {
    if (t < .12) E.flash(1 - t / .12);
    const s = backOut(.0, .25, t), len = 1 + 2.4 * easeOut(tAbs - .1, tAbs + .5, t);
    invoice(lerp(W / 2, W / 2 + 250, ss(tAbs - .2, tAbs + .3, t)), 400, s * (t > tAbs ? .55 : .62), len, -.06 + Math.sin(t * 3) * .015, { total: t > tFac });
    if (t > tJam) TK.stamp('¡NUNCA LO COMPRÉ!', W / 2, 1480, 74, tJam, t, .06);
    if (t > tAbs) TK.sticker('¿¡QUÉ!?', W / 2 - 250, 300, 120, '#ffd23f', tAbs, t, -.12);
  };
});
// B — "Todo comenzó cuando un hombre recibió un cobro inesperado a su nombre.": phone buzzes with the charge
const B2 = CUT(2), tCob = T(1, 'cobro'), tNom = T(1, 'nombre');
S(A2, B2, 'room', (t, lt) => {
  only(man); R.lampLight.intensity = 6;
  man.set(-.1, 0, .4); man.draw({ face: t > tCob ? 'shock' : 'content', facing: 1, look: [.3, -.5], armL: [60, 70], armR: [70, 60], extra: phoneHand, squash: shake(t, tCob, .06, .3), blink: E.blinkAt(t, 2) });
  E.cam(v3(.35, 1.6, 3.4), v3(.15, 1.45, .4), 40, 0); lens = { focus: 3, blur: 11 };
  fx = (t) => {
    const s = easeOut(A2 - .05, A2 + .3, t), buzz = t > tCob && t < tCob + .5 ? Math.sin(t * 90) * 10 : 0;
    TK.phone(W / 2 + 210 + buzz, lerp(2000, 600, s), 330, (g, w, h) => {
      g.fillStyle = '#1a2a44'; g.fillRect(0, 0, w, h); TK.text(g, '9:41', w / 2, 120, 80, '#fff');
      if (t < tCob) return; const k = backOut(tCob, tCob + .25, t); g.save(); g.translate(w / 2, 300); g.scale(k, k);
      g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(-190, -90, 380, 200, 30); g.fill(); g.fillStyle = '#e0261c'; g.beginPath(); g.arc(-140, -40, 30, 0, 7); g.fill(); TK.text(g, '$', -140, -38, 40, '#fff');
      TK.text(g, 'COBRO', 20, -40, 42, INK); TK.text(g, '$9.999.999', 0, 20, 52, '#e0261c'); if (t > tNom) TK.text(g, 'A TU NOMBRE', 0, 74, 34, '#2a4aa0');
      g.restore();
    }, { rot: .04 });
    if (t > tCob) TK.sticker('¡BZZZ!', W / 2 - 200, 300, 100, '#ffffff', tCob, t, .15);
  };
});
// C — "Él estaba convencido de que se trataba de un error, así que decidió investigar.": detective mode
const C3 = CUT(3), tErr = T(2, 'error'), tInves = T(2, 'investigar');
S(B2, C3, 'room', (t, lt) => {
  const isDet = t > tInves - .15; only(isDet ? det : man); R.lampLight.intensity = 6;
  const c = isDet ? det : man; c.set(0, 0, .8);
  c.draw({ face: isDet ? 'smug' : t > tErr ? 'smile' : 'think', facing: 1, armL: isDet ? [70, 80] : t > tErr ? [-20, 150] : [30, 40], armR: isDet ? [-20, -20] : [-30, -40], extra: isDet ? lupa : null, squash: shake(t, tInves - .15, .1, .3), blink: E.blinkAt(t, 3), headTilt: t > tErr && !isDet ? 6 : 0 });
  const k = sss(B2, C3, t); E.cam(v3(lerp(-.3, .2, k), 1.6, lerp(4.2, 3.4, k)), v3(0, 1.35, .8), 42, isDet ? -3 : 0);
  lens = { focus: 3.4, blur: 9 };
  fx = (t) => {
    if (t > tErr && !isDet) TK.sticker('ERROR', W / 2 + 240, 520, 90, '#ff5a5a', tErr, t, .1);
    if (t > tInves - .15) { if (t < tInves + .1) E.flash(1 - (t - tInves + .15) / .25); TK.stamp('MODO DETECTIVE', W / 2, 330, 86, tInves - .1, t, -.06, '#2a4aa0'); }
  };
});
// D — "Pero cuanto más revisaba los datos, más extraño parecía todo.": the cork board fills, papers everywhere, dizzy spiral
const D4 = CUT(4), tDat = T(3, 'datos'), tExt = T(3, 'extraño');
S(C3, D4, 'room', (t, lt) => {
  only(det); R.lampLight.intensity = 5; drawCork(Math.floor(ss(C3, tExt + .4, t) * 9)); drawMonitor();
  det.set(.7, 0, 1.8); det.draw({ face: t > tExt ? 'pain' : 'think', facing: -1, look: [.5, -1], armL: [70, 80], armR: [-20, -20], extra: lupa, headTilt: t > tExt ? Math.sin(t * 8) * 10 : 0, blink: E.blinkAt(t, 4) });
  const k = sss(C3, D4, t); E.cam(v3(lerp(.4, .9, k), 1.9, lerp(6.4, 5.8, k)), v3(1.1, 1.75, -.4), 44, t > tExt ? Math.sin(t * 4) * 4 : 0);
  lens = { focus: 4.2, blur: 6 };
  fx = (t) => {
    E.srand(9); for (let i = 0; i < 6; i++) { const s0 = C3 + i * .3; if (t < s0) continue; const q = (t - s0) / 1.6; const x = E.rr(80, W - 80) + Math.sin(t * 2 + i) * 30, y = lerp(-120, H + 120, q % 1); ctx.save(); ctx.translate(x, y); ctx.rotate(t * (i % 2 ? 2 : -2)); ctx.fillStyle = '#fffaf0'; ctx.fillRect(-60, -80, 120, 160); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(-60, -80, 120, 160); ctx.fillStyle = '#c8ccd6'; for (let j = 0; j < 4; j++) ctx.fillRect(-44, -60 + j * 30, 88 - j * 10, 10); ctx.restore(); }
    if (t > tExt) { const [sx, sy] = TK.toScreen(.7, 2.0, 1.8); ctx.save(); ctx.translate(sx, sy - 220); ctx.rotate(t * 6); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 9; ctx.beginPath(); for (let a = 0; a < 18; a += .2) ctx.lineTo(Math.cos(a) * a * 4.5, Math.sin(a) * a * 4.5); ctx.stroke(); ctx.restore(); }
  };
});
// E — "Había información que coincidía con la suya, aunque él aseguraba no haber realizado esa compra.": side-by-side data cards, checks… then the big NO
const E5 = CUT(5), tCoi = T(4, 'coincidía'), tSuy = T(4, 'suya'), tAse = T(4, 'aseguraba'), tNo = T(4, 'no');
S(D4, E5, 'room', (t, lt) => {
  only(man); R.lampLight.intensity = 6; drawMonitor(t > tCoi ? 'match' : null);
  man.set(.3, 0, .9); man.draw({ face: t > tNo ? 'stern' : t > tCoi ? 'shock' : 'think', facing: -1, armL: t > tNo ? [100, 20] : [20, 20], armR: t > tNo ? [-100, -20] : [-20, -20], headTilt: t > tNo ? Math.sin(t * 18) * 8 : 0, blink: E.blinkAt(t, 5) });
  E.cam(v3(.3, 1.6, 4.8 - lt * .15), v3(.1, 1.3, .9), 42, 0); lens = { focus: 3.9, blur: 10 };
  fx = (t) => {
    const card = (x, title, col, i, on) => { const s = backOut(D4 + i * .2, D4 + i * .2 + .3, t); if (s <= 0) return; ctx.save(); ctx.translate(x, 390); ctx.rotate(i ? .04 : -.04); ctx.scale(s * .82, s * .82);
      E.roundRect(-230, -230, 460, 460, 30); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = col; ctx.fillRect(-225, -225, 450, 80); TK.text(ctx, title, 0, -184, 40, '#fff');
      ['NOMBRE', 'DIRECCIÓN', 'TELÉFONO'].forEach((f, j) => { TK.text(ctx, f, -200, -90 + j * 110, 36, INK, { align: 'left' }); if (on > j) { ctx.strokeStyle = '#2a9a4a'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(130, -95 + j * 110); ctx.lineTo(155, -70 + j * 110); ctx.lineTo(200, -125 + j * 110); ctx.stroke(); } });
      ctx.restore(); };
    const on = Math.floor(ss(tCoi, tSuy + .4, t) * 3.99);
    card(W / 2 - 250, 'SUS DATOS', '#2a6ad8', 0, on); card(W / 2 + 250, 'LA COMPRA', '#e0261c', 1, on);
    if (t > tSuy) TK.stamp('¡IGUALES!', W / 2, 680, 80, tSuy, t, -.05, '#2a9a4a');
    if (t > tNo) { const s = backOut(tNo, tNo + .25, t); ctx.save(); ctx.translate(W / 2, 390); ctx.scale(s * .85, s * .85); ctx.strokeStyle = '#e0261c'; ctx.lineWidth = 50; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-220, -220); ctx.lineTo(220, 220); ctx.moveTo(220, -220); ctx.lineTo(-220, 220); ctx.stroke(); ctx.restore(); }
  };
});
// F — three suspects, one per question
const F6 = CUT(6), q1 = T(5, 'un'), q2 = T(5, 'una'), q3 = T(5, 'o');
const qCard = (t, t0, txt, col) => { const s = backOut(t0, t0 + .25, t); ctx.save(); ctx.translate(W / 2, 330); ctx.rotate(-.04); ctx.scale(s, s); ctx.font = '900 76px CapFont, Inter'; const w = ctx.measureText(txt).width + 80; E.roundRect(-w / 2, -70, w, 140, 40); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); TK.text(ctx, txt, 0, 4, 76, '#fff'); ctx.restore(); };
S(E5, q2 - .12, 'room', (t, lt) => {   // ¿Un error administrativo? — clerk buried in paperwork, shrugs
  only(clerk); R.lampLight.intensity = 6; drawMonitor();
  clerk.set(-1.6, 0, -.6); clerk.draw({ face: 'content', facing: 1, armL: [120, -60], armR: [-120, 60], look: [1, 0], blink: E.blinkAt(t, 2), bob: Math.abs(Math.sin(t * 5)) * .1 });
  E.cam(v3(-1.2, 1.7, 3.6 - lt * .2), v3(-1.9, 1.35, -1.2), 42, 0); lens = { focus: 3.2, blur: 10 };
  fx = (t) => { qCard(t, q1, '¿ERROR DEL BANCO?', '#2a6ad8'); TK.sticker('¡NI IDEA!', W / 2, 640, 80, '#ffffff', q1 + .4, t, 0); };
});
S(q2 - .12, q3 - .12, 'room', (t, lt) => {  // ¿Una identidad equivocada? — a lookalike with glasses
  only(man, twin); R.lampLight.intensity = 6;
  man.set(-.7, 0, .6); man.draw({ face: 'shock', facing: 1, look: [1, 0], armL: [40, 50], armR: [-40, -50], blink: E.blinkAt(t, 1) });
  twin.set(.7, 0, .6); twin.draw({ face: 'grin', facing: -1, look: [-1, 0], armL: [150, 30], armR: [-20, -20], blink: E.blinkAt(t, 3) });
  E.cam(v3(0, 1.6, 5.0 - lt * .2), v3(0, 1.3, .6), 42, 0); lens = { focus: 4.4, blur: 9 };
  fx = (t) => { qCard(t, q2, '¿OTRA PERSONA IGUAL?', '#7a5ad8'); };
});
S(q3 - .12, F6, 'red', (t, lt) => {  // ¿O alguien estaba utilizando sus datos? — hooded figure with a laptop in the dark
  only(hood); R.lampLight.intensity = 0;
  hood.set(0, 0, .4); hood.draw({ face: 'smug', facing: 1, armL: [70, 70], armR: [-30, -30], extra: laptop, look: [.3, .5], blink: E.blinkAt(t, 6) });
  E.cam(v3(.2, 1.6, 4.6 - lt * .4), v3(0, 1.25, .4), 40, -4); lens = { focus: 3, blur: 10, sat: .8 };
  fx = (t) => { qCard(t, q3, '¿UN LADRÓN DE DATOS?', '#e0261c'); if (Math.floor(t * 9) % 11 === 0) E.glitch(t, .5);
    E.srand(3); ctx.fillStyle = 'rgba(106,255,154,.5)'; ctx.font = '700 34px monospace'; for (let i = 0; i < 18; i++) ctx.fillText(Math.floor(E.rr(0, 2) * 1e6).toString(2).slice(0, 8), E.rr(40, W - 260), (E.rr(0, H) + t * 240) % H); };
});
// G — "Y lo más extraño es que la historia todavía necesitaba una explicación.": night, he stares at the invoice; case open
const tHis = T(6, 'historia'), tExp = T(6, 'explicación');
S(F6, END, 'night', (t, lt) => {
  only(det); R.lampLight.intensity = 5; drawCork(9);
  det.set(.3, 0, .6); det.draw({ face: t > tExp ? 'stern' : 'think', facing: -1, look: [-.4, -.6], armL: [60, 70], armR: [70, 60], extra: holdPaper, blink: E.blinkAt(t, 2) });
  const k = sss(F6, END, t); E.cam(v3(lerp(1.2, .5, k), lerp(2.0, 1.7, k), lerp(5.0, 3.2, k)), v3(.35, 1.35, .6), 42, 0);
  lens = { focus: lerp(5.8, 3.2, k), blur: 8 };
  fx = (t) => {
    if (t > tHis) TK.stamp('CASO ABIERTO', W / 2, 330, 96, tHis, t, -.08);
    if (t > tExp) TK.sticker('¿QUÉ CREES TÚ?', W / 2, 1520, 76, '#7fe6ff', tExp + .3, t, -.04);
  };
});

E.run({
  duration: END, sets: { HM }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, -1), 12); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => {
    fx(t); E.vignette(.3);
    // honesty label: this is a fictional story
    ctx.save(); ctx.globalAlpha = .9; E.roundRect(36, 60, 300, 58, 29); ctx.fillStyle = 'rgba(20,16,24,.72)'; ctx.fill(); TK.text(ctx, 'HISTORIA FICTICIA', 186, 90, 30, '#ffffff'); ctx.restore();
    if (t > END - .35) E.flash((t - (END - .35)) / .35, '0,0,0');
  },
  caption: (t) => L.drawWord(WD, t, 1215),
});
