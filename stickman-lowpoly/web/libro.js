// LA NOTA EN EL LIBRO — guion del usuario (historia con giro, 2026-12-19), cartoon 3D, cuerpo v2 con ropa variada,
// cámara y grado RicksClips medidos (encuadre keep), narrador Jorge, 60 fps. Escenarios: la librería de segunda mano
// (libro de un dólar), su cuarto de noche (la nota que cae), el parque central de un pueblo nevado el domingo a las
// cinco (la banca, el anciano), el recuerdo en sepia de hace treinta años y la abuela esperando junto a la ventana.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as G3 from './giro3.js';
import * as Q from './quekit.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
const { T, CUT, SEG, SEGE, END, WD } = await K.timing('libro');

// ---------- used bookshop ----------
const RT = TK.room({ wall: '#e8c890', wall2: '#dcb880', floor: '#8a5a3a', door: '#2a5a4a', lampI: 6 }); const TIENDA = RT.G; RT.bed.visible = false; RT.desk.visible = false; RT.win.visible = false;
const BOOKC = ['#c8402a', '#2a6ab8', '#3a8a4a', '#e8b030', '#7a3a8a', '#d86a2a', '#2a8a8a', '#8a2a3a', '#f4e8c8'];
function shelf(w, rows, seed) { const g = new THREE.Group(); E.srand(seed);
  const side = (x) => { const s = L.pbox(.08, rows * .55 + .1, .45, '#6a3a1e', 'wood'); s.position.set(x, (rows * .55 + .1) / 2, 0); g.add(s); }; side(-w / 2); side(w / 2);
  for (let r = 0; r <= rows; r++) { const b = L.pbox(w, .05, .45, '#7a4a28', 'wood'); b.position.set(0, r * .55 + .03, 0); g.add(b);
    if (r === rows) break; let x = -w / 2 + .08; while (x < w / 2 - .12) { const bw = E.rr(.05, .11), bh = E.rr(.32, .48); const bk = L.rbox(bw, bh, .3, .01, BOOKC[Math.floor(E.rr(0, BOOKC.length))], 'grain'); bk.position.set(x + bw / 2, r * .55 + .06 + bh / 2, 0); bk.rotation.z = E.rr(-.02, .02); g.add(bk); x += bw + .008; } }
  return g; }
{ const s1 = shelf(3.6, 6, 3); s1.position.set(-1.6, 0, -2.6); TIENDA.add(s1); const s2 = shelf(3.0, 6, 7); s2.position.set(2.4, 0, -2.6); TIENDA.add(s2);
  const s3 = shelf(3.0, 5, 9); s3.rotation.y = Math.PI / 2; s3.position.set(-4.6, 0, .6); TIENDA.add(s3);
  const cnt = L.rbox(2.2, 1.0, .8, .05, '#8a5a34', 'wood'); cnt.position.set(1.4, .5, .2); TIENDA.add(cnt);
  const reg = L.rbox(.5, .3, .4, .05, '#3a3a40', 'metal'); reg.position.set(2.0, 1.15, .1); TIENDA.add(reg);
  const sign = TK.board(512, 160, 2.2, (g, w, h) => { g.fillStyle = '#ffe9a0'; g.fillRect(0, 0, w, h); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, w - 10, h - 10); TK.text(g, 'LIBROS USADOS', w / 2, 60, 56, '#7a3a14'); TK.text(g, 'TODO A $1', w / 2, 120, 48, '#c8262c'); }); sign.position.set(.4, 4.1, -2.86); TIENDA.add(sign);
  const pile = new THREE.Group(); for (let i = 0; i < 6; i++) { const b = L.rbox(.42, .07, .3, .01, BOOKC[i % BOOKC.length], 'grain'); b.position.y = 1.04 + i * .072; b.rotation.y = i * .3; pile.add(b); } pile.position.set(.8, 0, .2); TIENDA.add(pile); }
// ---------- her room at night ----------
const RC = TK.room({ wall: '#6a7ac8', wall2: '#5a6ab8', floor: '#7a5a42', blanket: '#e8608a', lampI: 4 }); const CUARTO = RC.G;
{ const { g, t } = RC.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0a1030'); gr.addColorStop(1, '#3a3a7a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(180, 70, 26, 0, 7); g.fill(); g.fillStyle = '#ffffff'; for (let i = 0; i < 30; i++) g.fillRect(Math.random() * 256, Math.random() * 180, 2, 2); t.needsUpdate = true; }
const lampC = new THREE.Group(); { const b = L.pmesh(new THREE.CylinderGeometry(.08, .12, .5, 12), L.paint('#e8d8b0', 'grain')); b.position.y = .25; lampC.add(b); const sh = L.pmesh(new THREE.CylinderGeometry(.16, .26, .3, 16, 1, true), L.paint('#ffe8a0', 'grain', { side: THREE.DoubleSide })); sh.position.y = .6; lampC.add(sh);
  const pl = new THREE.PointLight('#ffd890', 6, 5, 1.4); pl.position.y = .55; lampC.add(pl); } lampC.position.set(-2.4, 1.1, -2.2); CUARTO.add(lampC);
// ---------- snowy town park ----------
const CT = TK.city({ kind: 'nieve', seed: 4 }); const PARQUE = CT.G; const SY = .25, SW = -5.8;
const bench = new THREE.Group(); { const seat = L.rbox(2.2, .09, .5, .03, '#a8683a', 'wood'); seat.position.y = .48; bench.add(seat); const back = L.rbox(2.2, .5, .07, .03, '#a8683a', 'wood'); back.position.set(0, .85, -.24); back.rotation.x = -.1; bench.add(back);
  for (const x of [-.95, .95]) { const l = L.pbox(.07, .48, .5, '#2a2a30', 'metal'); l.position.set(x, .24, 0); bench.add(l); const a = L.pbox(.07, .3, .5, '#2a2a30', 'metal'); a.position.set(x, .62, 0); bench.add(a); }
  const snow = L.rbox(2.1, .05, .45, .02, '#f4f8ff', 'grain'); snow.position.set(0, .54, .02); snow.scale.x = .3; snow.position.x = -.7; bench.add(snow); }
bench.position.set(0, SY, SW + .2); PARQUE.add(bench);
const lampP = new THREE.Group(); { const p = L.pmesh(new THREE.CylinderGeometry(.06, .08, 3.4, 10), L.paint('#2a2a30', 'metal')); p.position.y = 1.7; lampP.add(p); const h = new THREE.Mesh(new THREE.SphereGeometry(.2, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffe0a0', toneMapped: false })); h.position.y = 3.5; lampP.add(h);
  const pl = new THREE.PointLight('#ffd890', 10, 8, 1.4); pl.position.y = 3.3; lampP.add(pl); } lampP.position.set(1.8, SY, SW - .1); PARQUE.add(lampP);
const pclock = TK.board(256, 256, 1.1, null); pclock.position.set(-2.2, 3.4, SW - .4); PARQUE.add(pclock);
{ const p = L.pmesh(new THREE.CylinderGeometry(.07, .09, 3.0, 10), L.paint('#2a2a30', 'metal')); p.position.set(-2.2, SY + 1.5, SW - .45); PARQUE.add(p); }
const setPClock = (h, m) => { const { g, t } = pclock.userData; g.clearRect(0, 0, 256, 256); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  const am = m / 60 * Math.PI * 2, ah = (h + m / 60) / 12 * Math.PI * 2; g.lineCap = 'round'; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ah) * 55, 128 - Math.cos(ah) * 55); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(am) * 88, 128 - Math.cos(am) * 88); g.stroke(); t.needsUpdate = true; };
setPClock(5, 0);
// ---------- grandma's window (old age) ----------
const RA = TK.room({ wall: '#c8a07a', wall2: '#b8906a', floor: '#6a4a32', lampI: 3 }); const ABUELA = RA.G; RA.bed.visible = false; RA.desk.visible = false;
{ const { g, t } = RA.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5a6a8a'); gr.addColorStop(1, '#c8c8d8'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t.needsUpdate = true; }
const chair = new THREE.Group(); { const s = L.rbox(.8, .1, .7, .04, '#7a4a2a', 'wood'); s.position.y = .5; chair.add(s); const b = L.rbox(.8, .9, .08, .04, '#7a4a2a', 'wood'); b.position.set(0, .95, -.33); chair.add(b); for (const x of [-.34, .34]) for (const z of [-.28, .28]) { const l = L.pbox(.06, .5, .06, '#5a3a20', 'wood'); l.position.set(x, .25, z); chair.add(l); } }
chair.position.set(-1.6, 0, -1.6); ABUELA.add(chair);
const shelfA = shelf(1.6, 3, 21); shelfA.position.set(1.8, 0, -2.6); ABUELA.add(shelfA);

// ---------- cast ----------
const LK = castLooks('libro', [{ g: 'f', hat: 1, hatKind: 'pompom', outfit: 'puffer' }, { g: 'm', age: 'old', hat: 1, hatKind: 'flatcap', outfit: 'sweater', style: 'short' }, { g: 'f', hat: 0, outfit: 'dress', style: 'wavy-long' }, { g: 'm', age: 'old', hat: 0, outfit: 'sweater' }]);
const joven = new Toon({ shirt: '#e8453c', pants: '#2a3a6a', ...LK[0], outfitColor: '#e8453c', scarf: '#ffd23f', h: 1.66, seed: 61 });
const viejo = new Toon({ shirt: '#5a6a3a', pants: '#3a3a44', ...LK[1], beard: '#e8e8e8', h: 1.72, seed: 63 });
const chico = new Toon({ shirt: '#3a7fd8', pants: '#3a3a44', hair: { color: '#4a2c1a', style: 'short' }, outfit: 'sweater', h: 1.8, seed: 65 });
const elena = new Toon({ shirt: '#ff8aa8', pants: '#3a2a3a', ...LK[2], outfitColor: '#ff8aa8', h: 1.64, seed: 67 });
const elenaV = new Toon({ shirt: '#ff8aa8', pants: '#3a2a3a', hair: { color: '#d8d4cc', style: 'bun' }, outfit: 'sweater', outfitColor: '#c86a88', h: 1.58, seed: 69 });
const vende = new Toon({ shirt: '#c8a060', pants: '#3a3a44', ...LK[3], beard: '#cfcfcf', h: 1.7, seed: 71 });
const cast = [joven, viejo, chico, elena, elenaV, vende];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const SIT = { legL: [85, -10], legR: [80, -10] };
const bookHand = (col = '#2a6ab8', open = 0) => (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x - 6, y - 26); g.rotate(-.12); g.lineWidth = 5; g.strokeStyle = INK;
  if (open) { g.fillStyle = '#fbf3dc'; g.beginPath(); g.moveTo(-50, -26); g.lineTo(0, -18); g.lineTo(50, -26); g.lineTo(50, 22); g.lineTo(0, 30); g.lineTo(-50, 22); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -18); g.lineTo(0, 30); g.stroke(); }
  else { g.fillStyle = col; g.fillRect(-26, -36, 52, 70); g.strokeRect(-26, -36, 52, 70); g.fillStyle = '#ffd23f'; g.fillRect(-16, -20, 32, 6); } g.restore(); };
const noteHand = (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x + 8, y - 30); g.rotate(-.1); g.fillStyle = '#f6edd4'; g.lineWidth = 4; g.strokeStyle = INK; g.fillRect(-26, -32, 52, 44); g.strokeRect(-26, -32, 52, 44); g.strokeStyle = '#2a2a6a'; g.lineWidth = 2.5; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-18, -22 + i * 11); g.lineTo(16, -22 + i * 11); g.stroke(); } g.restore(); };
const phoneHand = (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x, y - 16); g.rotate(-.15); g.fillStyle = '#1e1b24'; g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.roundRect(-16, -32, 32, 60, 7); g.fill(); g.stroke(); g.fillStyle = '#ffd8e0'; g.fillRect(-11, -26, 22, 44); g.restore(); };
// 2D: the open book with the note sticking out, a dollar, the photo on the phone
function book2d(x, y, s, open, noteOut, t, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot ?? -.04); ctx.lineWidth = 9; ctx.strokeStyle = INK;
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
  if (open < .5) { ctx.fillStyle = '#2a6ab8'; E.roundRect(-170, -230, 340, 460, 16); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.stroke(); ctx.fillStyle = '#ffd23f'; ctx.fillRect(-120, -150, 240, 16); ctx.fillRect(-120, 120, 240, 10); TK.text(ctx, 'POEMAS', 0, -70, 56, '#ffd23f'); TK.text(ctx, 'DE AMOR', 0, -10, 46, '#ffffff'); }
  else { ctx.fillStyle = '#fbf3dc'; ctx.beginPath(); ctx.moveTo(-330, -210); ctx.quadraticCurveTo(-160, -250, 0, -200); ctx.quadraticCurveTo(160, -250, 330, -210); ctx.lineTo(330, 210); ctx.quadraticCurveTo(160, 170, 0, 220); ctx.quadraticCurveTo(-160, 170, -330, 210); ctx.closePath(); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -200); ctx.lineTo(0, 220); ctx.stroke(); ctx.fillStyle = '#c8c0a8'; for (let i = 0; i < 8; i++) { ctx.fillRect(-290, -150 + i * 40, 240 - (i % 3) * 40, 9); ctx.fillRect(50, -150 + i * 40, 240 - ((i + 1) % 3) * 40, 9); }
    if (o.name) X.hand(ctx, o.name, -160, -150, 60, 1, '#7a2a4a'); }
  if (noteOut > 0) { ctx.save(); ctx.translate(40 + noteOut * 60, -20 - noteOut * 260); ctx.rotate(.12 + noteOut * .1); ctx.fillStyle = '#f6edd4'; ctx.lineWidth = 7; ctx.fillRect(-120, -80, 240, 160); ctx.strokeRect(-120, -80, 240, 160); X.hand(ctx, 'Si encuentras esto…', 0, -10, 30, 1); ctx.restore(); }
  ctx.restore(); }
function dollar(x, y, s, k, rot = -.1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * k, s * k); ctx.fillStyle = '#7ad08a'; ctx.strokeStyle = INK; ctx.lineWidth = 8; E.roundRect(-160, -75, 320, 150, 14); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 48, 0, 7); ctx.fillStyle = '#a8e8b0'; ctx.fill(); ctx.stroke(); TK.text(ctx, '$1', 0, 4, 60, '#1a6a3a'); ctx.restore(); }
const photoScreen = (who) => (g, w, h) => { g.fillStyle = '#1a1a22'; g.fillRect(0, 0, w, h); const pad = w * .06; g.fillStyle = '#f2e2c0'; g.fillRect(pad, h * .2, w - 2 * pad, h * .55);
  g.save(); g.beginPath(); g.rect(pad, h * .2, w - 2 * pad, h * .55); g.clip(); g.filter = 'sepia(.7)'; const B = who.B, sz = 2.6 * B.b, dw = w - 2 * pad; g.drawImage(who.c, who.c.width / 2 - sz / 2, who.top - .3 * B.b, sz, sz, pad, h * .22, dw, dw); g.filter = 'none'; g.restore();
  TK.text(g, 'Abuela Elena', w / 2, h * .82, w * .09, '#ffffff'); TK.text(g, '1994', w / 2, h * .88, w * .07, '#bcd0f0', { weight: 700 }); };
const hearts = (t, t0, x, y) => { for (let i = 0; i < 4; i++) TK.sticker('♥', x - 150 + i * 100, y + (i % 2) * 50 - (t - t0) * 50, 70, '#e8453c', t0 + i * .12, t, (i - 1.5) * .12); };
const snow = (t, a = 1) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#ffffff'; E.srand(7); for (let i = 0; i < 90; i++) { const x0 = E.rr(0, W), sp = E.rr(80, 200), r = E.rr(3, 8); const y = (E.rr(0, H) + t * sp) % H; ctx.beginPath(); ctx.arc(x0 + Math.sin(t + i) * 20, y, r, 0, 7); ctx.fill(); } ctx.restore(); };

const ENV = {
  tienda: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe8c8', hemiGround: '#5a3a24', hemiI: 1.1, sunI: 1.1, sunColor: '#ffe0b0', sunDir: [.4, 1, .8], exposure: 1.1, tint: '#fff2e0' },
  noche: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#8a9ae8', hemiGround: '#2a2030', hemiI: .7, sunI: .5, sunColor: '#a0b0ff', sunDir: [.4, 1, .8], exposure: 1.15, tint: '#eef0ff' },
  parque: { ...CT.env, skyTop: '#6a8ac0', skyBot: '#ffd8b0', fog: ['#e8e0e8', 40, 200], hemiSky: '#eaf0ff', hemiGround: '#b8c0d0', hemiI: 1.15, sunI: 1.6, sunColor: '#ffd8a8', sunDir: [-.7, .5, .6], exposure: 1.1, tint: '#fff4ec' },
  sepia: { ...CT.env, skyTop: '#8a7a6a', skyBot: '#e8d0a8', fog: ['#d8c0a0', 40, 200], hemiSky: '#ffe8c8', hemiGround: '#8a7050', hemiI: 1.1, sunI: 1.4, sunColor: '#ffe0b0', sunDir: [-.7, .5, .6], exposure: 1.1, tint: '#fff0d8' },
  gris: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#c0c8d8', hemiGround: '#4a3a30', hemiI: .9, sunI: .8, sunColor: '#d8e0f0', sunDir: [-.6, 1, .8], exposure: 1.1, tint: '#eef0f4' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], sepia: !!o.sepia, update: (t, lt) => { fx = () => {}; setPClock(5, 0); update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
const BX = .0, BZ = SW + .25, SEAT = SY + .22; // seated on the bench

// ===================== SHOTS =====================
// 0 — "Compró un libro usado por un dólar…" the bookshop; she pays $1 at the counter
const tLib = T(0, 'libro'), tDol = T(0, 'dólar');
S(0, CUT(1), 'TIENDA', 'tienda', (t) => {
  only(TIENDA, joven, vende); vende.set(1.5, 0, -.4); vende.draw({ face: 'content', facing: -1, look: [-.6, 0], armL: [60, 30], t });
  joven.set(.45, 0, .9); joven.draw({ face: 'happy', facing: 1, look: [.6, 0], armR: [-70, -60], extra: bookHand('#2a6ab8'), t });
  const k = easeOut(0, CUT(1), t); cam(v3(lerp(.2, .6, k), 1.7, lerp(5.4, 4.6, k)), v3(1.0, 1.45, .3), 46); lens = { focus: 4.4, blur: 5 };
  fx = (t) => { TK.title(t, ['LA NOTA', 'EN EL LIBRO'], tLib - .05, ['#ffffff', '#ffd23f'], 270, 120); dollar(W / 2 + 200, 700, .8, backOut(tDol - .05, tDol + .2, t), .12); if (t > tDol) F.pill('USADO · $1', W / 2, 360, 70, '#7a3a14', tDol, t); };
});
// 1a — "y adentro encontró una nota…" her room at night: she opens the book, a folded note slides out
const tAde = T(1, 'adentro'), tNot = T(1, 'nota'), tCam = T(1, 'cambió');
S(CUT(1), tCam - .1, 'CUARTO', 'noche', (t) => {
  only(CUARTO, joven); joven.set(.2, .62, -1.2); joven.draw({ face: t > tNot ? 'shock' : 'content', facing: 1, look: [.5, .6], ...SIT, armR: [-60, -60], armL: [60, 60], extra: bookHand('#2a6ab8', 1), mouthOpen: t > tNot ? .5 : 0, t });
  const k = easeOut(CUT(1), tCam, t); cam(v3(lerp(-.6, -.2, k), 1.8, lerp(2.6, 2.0, k)), v3(.3, 1.85, -1.2), 44); lens = { focus: 2.6, blur: 10 };
  fx = (t) => { book2d(W / 2 + 60, 1500, .62, 1, easeOut(tNot - .1, tNot + .5, t), t); if (t > tNot) TK.sticker('!', W / 2 - 180, 560, 140, '#ffd23f', tNot, t, -.1); };
});
// 1b — "…que le cambió la vida." the note glows in her hands
S(tCam - .1, CUT(2), 'CUARTO', 'noche', (t) => {
  only(CUARTO, joven); joven.set(.2, .62, -1.2); joven.draw({ face: 'awe', facing: 1, look: [.5, .5], ...SIT, armR: [-70, -70], extra: noteHand, t });
  cam(v3(1.2, 1.6, .9), v3(.3, 2.05, -1.2), 40); lens = { focus: 2.3, blur: 12 };
  fx = (t) => { const [x, y] = TK.toScreen(.55, 1.25, -1.15); G3.ghostGlow(x, y, 260, .8 * ss(tCam - .1, tCam + .3, t), '255,230,160'); F.pill('LE CAMBIÓ LA VIDA', W / 2, 360, 66, '#e8453c', tCam, t); };
});
// 2 — "La nota decía:" close: the note unfolds over the bed
S(CUT(2), CUT(3), 'CUARTO', 'noche', (t) => {
  only(CUARTO, joven); joven.set(.2, .62, -1.2); joven.draw({ face: 'suspicious', facing: 1, look: [.4, .6], ...SIT, armR: [-70, -70], extra: noteHand, t });
  cam(v3(.3, 1.9, 1.4), v3(.3, 1.95, -1.2), 42); lens = { focus: 2.6, blur: 10 };
  fx = (t) => G3.noteCard(W / 2, 640, 600, ['Si encuentras', 'esto…'], backOut(SEG(2), SEG(2) + .3, t), ss(SEG(2) + .1, SEGE(2), t) * .9, { size: 64, ratio: .55 });
});
// 3a — "«Si encuentras esto, ve a la banca del parque central…" the full note, being written in
const tBan = T(3, 'banca'), tDom = T(3, 'domingo'), tCin = T(3, 'cinco');
S(CUT(3), tDom - .15, 'CUARTO', 'noche', (t) => {
  only(CUARTO, joven); joven.set(.2, .62, -1.2); joven.draw({ face: 'awe', facing: 1, look: [.4, .6], ...SIT, armR: [-70, -70], extra: noteHand, t });
  cam(v3(-.2, 1.7, 1.6), v3(.2, 1.85, -1.2), 42); lens = { focus: 2.8, blur: 12 };
  fx = (t) => G3.noteCard(W / 2, 640, 760, ['Si encuentras esto,', 've a la banca', 'del parque central'], 1, ss(SEG(3) - .1, tDom - .2, t), { size: 58, ratio: .62, rot: -.03 });
});
// 3b — "…el domingo a las cinco»." the park bench + clock at five
S(tDom - .15, CUT(4), 'PARQUE', 'parque', (t) => {
  only(PARQUE); const k = easeOut(tDom - .15, CUT(4), t); cam(v3(lerp(-1.6, -1.0, k), 2.0, SW + lerp(6.4, 5.2, k)), v3(-.6, 1.6, SW), 46); lens = { focus: 5.6, blur: 4 };
  fx = (t) => { snow(t, .7); F.pill('DOMINGO', W / 2, 340, 84, '#2a6ab8', tDom - .1, t); TK.stamp('5:00', W / 2, 520, 130, tCin - .05, t, -.06, '#e8453c'); };
});
// 4 — "Pensó que era una broma…" she laughs on the bed
S(CUT(4), CUT(5), 'CUARTO', 'noche', (t) => {
  only(CUARTO, joven); joven.set(.2, .62, -1.2); joven.draw({ face: 'grin', facing: 1, look: [-.2, 0], ...SIT, armL: [100, 40], armR: [-70, -70], extra: noteHand, headTilt: 8 * Math.sin(t * 14), t });
  cam(v3(.9, 1.4, 1.8), v3(.2, 1.85, -1.2), 44); lens = { focus: 3.2, blur: 9 };
  fx = (t) => { TK.sticker('JA', W / 2 - 200, 560, 100, '#ffd23f', SEG(4) + .1, t, -.15); TK.sticker('JA', W / 2 + 180, 500, 90, '#ffd23f', SEG(4) + .3, t, .15); F.pill('¿UNA BROMA?', W / 2, 360, 76, '#7a3ad8', T(4, 'broma') - .1, t); };
});
// 5 — "pero la curiosidad le ganó." lying in bed staring at the ceiling, the note above, question marks
S(CUT(5), CUT(6), 'CUARTO', 'noche', (t) => {
  only(CUARTO, joven); joven.set(.2, .62, -1.2); joven.draw({ face: 'think', facing: 1, look: [.3, -.7], ...SIT, armR: [-150, 50], t });
  const k = easeOut(CUT(5), CUT(6), t); cam(v3(lerp(-1.2, -.6, k), 2.2, lerp(2.4, 1.8, k)), v3(.2, 2.05, -1.2), 44); lens = { focus: 2.8, blur: 10 };
  fx = (t) => { const [x, y] = Q.headTop(joven, .2); TK.thought('', x + 40, y - 170, 1.0 * backOut(SEG(5), SEG(5) + .25, t), t); TK.text(ctx, '5:00', x + 40, y - 170, 70, '#2a2a6a'); for (const [i, dx] of [[0, -260], [1, 260]]) TK.sticker('?', W / 2 + dx, 700 + i * 60, 110, '#ffd23f', SEG(5) + .3 + i * .15, t, (i - .5) * .3); F.pill('CURIOSIDAD', W / 2, 360, 72, '#1fa86a', T(5, 'curiosidad'), t); };
});
// 6 — "El domingo llegó al parque." she walks into the snowy park at five
S(CUT(6), CUT(7), 'PARQUE', 'parque', (t) => {
  only(PARQUE, joven); const k = ss(CUT(6), CUT(7), t), x = lerp(-3.6, -1.9, k); joven.set(x, SY, SW + 1.1); joven.draw({ face: 'determined', facing: 1, ...E.walkPose(t, .7), extra: noteHand, t });
  cam(v3(x - .2, 1.7, SW + 5.6), v3(x + .5, 1.5, SW + .8), 46); lens = { focus: 4.8, blur: 5 };
  fx = (t) => { snow(t, .8); F.pill('DOMINGO · 5:00', W / 2, 360, 70, '#2a6ab8', SEG(6), t); };
});
// 7 — "En la banca había un anciano esperando." the old man on the bench, snow on his cap
const tAnc = T(7, 'anciano'), tEsp = T(7, 'esperando');
S(CUT(7), CUT(8), 'PARQUE', 'parque', (t) => {
  only(PARQUE, viejo); viejo.set(BX + .4, SEAT, BZ); viejo.draw({ face: 'sad', facing: -1, look: [-.5, 0], ...SIT, armL: [30, 40], armR: [-30, -40], t });
  const k = easeOut(CUT(7), CUT(8), t); cam(v3(lerp(-.8, -.4, k), 1.4, SW + lerp(4.8, 3.6, k)), v3(.2, 1.60, BZ), 44); lens = { focus: 3.8, blur: 7 };
  fx = (t) => { snow(t, .6); F.pill('UN ANCIANO', W / 2, 360, 76, '#5a6a3a', tAnc - .05, t); if (t > tEsp) F.pill('ESPERANDO', W / 2, 500, 60, '#141a3a', tEsp, t); };
});
// 8 — "Ella le mostró la nota." two-shot at the bench
S(CUT(8), CUT(9), 'PARQUE', 'parque', (t) => {
  only(PARQUE, viejo, joven); viejo.set(BX + .45, SEAT, BZ); viejo.draw({ face: 'shock', facing: -1, look: [-.5, .3], ...SIT, t });
  joven.set(BX - .5, SY, BZ + .6); joven.draw({ face: 'smile', facing: 1, look: [.5, .2], armR: [-60, -80], extra: noteHand, t });
  cam(v3(0, 1.6, SW + 4.6), v3(0, 1.70, BZ + .3), 46); lens = { focus: 4.3, blur: 6 };
  fx = (t) => { snow(t, .5); G3.noteCard(W / 2, 460, 380, ['Si encuentras', 'esto…'], backOut(SEG(8) + .2, SEG(8) + .45, t), 1, { size: 40, ratio: .5, rot: .06 }); };
});
// 9 — "El hombre empezó a llorar." close on the old man, tears
S(CUT(9), CUT(10), 'PARQUE', 'parque', (t) => {
  only(PARQUE, viejo); viejo.set(BX + .45, SEAT, BZ); viejo.draw({ face: 'crying', facing: -1, look: [-.3, .5], ...SIT, armL: [70, 60], armR: [-70, -60], sticker: 'tear', stickerK: 1, extra: noteHand, t });
  const k = easeOut(CUT(9), CUT(10), t); cam(v3(.2, 1.9, SW + lerp(4.0, 3.4, k)), v3(.45, 1.80, BZ), 40); lens = { focus: 2.4, blur: 12 };
  fx = (t) => { snow(t, .5); F.pill('LLORÓ', W / 2, 360, 80, '#3a8ad8', T(9, 'llorar') - .05, t); };
});
// 10 — "«Escribí esa nota hace treinta años»…" sepia flashback: the young man writing the note at the same bench
const tTre = T(10, 'treinta');
S(CUT(10), CUT(11), 'PARQUE', 'sepia', (t) => {
  only(PARQUE, chico); chico.set(BX + .3, SEAT, BZ); chico.draw({ face: 'blissful', facing: -1, look: [-.3, .6], ...SIT, armR: [-60, -60], armL: [70, 50], extra: noteHand, t });
  const k = easeOut(CUT(10), CUT(11), t); cam(v3(lerp(-.8, -.4, k), 1.5, SW + lerp(4.2, 3.4, k)), v3(.2, 1.70, BZ), 44); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { TK.sepiaFrame(t, CUT(10)); TK.stampYear('HACE 30 AÑOS', W / 2, 380, tTre - .05, t); X.speech('ESCRIBÍ ESA NOTA…', W / 2, 600, 54, SEG(10), t, { tail: 1 }); };
}, { sepia: 1 });
// 11 — "«Se la dejé a la mujer que amaba…" sepia: the young woman reading in the park, hearts
const tAma = T(11, 'amaba');
S(CUT(11), CUT(12), 'PARQUE', 'sepia', (t) => {
  only(PARQUE, chico, elena); elena.set(BX - .3, SEAT, BZ); elena.draw({ face: 'content', facing: 1, look: [.2, .5], ...SIT, armR: [-60, -60], extra: bookHand('#2a6ab8'), t });
  const k = ss(SEG(11), tAma, t); chico.set(lerp(2.2, 1.0, k), SY, BZ + .7); chico.draw({ face: 'love', facing: -1, look: [-.6, 0], ...E.walkPose(t, .5, k < 1 ? .6 : 0), t });
  cam(v3(.3, 1.6, SW + 5.2), v3(.3, 1.70, BZ + .3), 46); lens = { focus: 4.9, blur: 5 };
  fx = (t) => { TK.sepiaFrame(t); if (t > tAma) hearts(t, tAma, W / 2, 520); F.pill('LA MUJER QUE AMABA', W / 2, 360, 62, '#c8406a', tAma - .1, t); };
}, { sepia: 1 });
// 12 — "en su libro favorito." 2D: the note slipped between the pages
S(CUT(12), CUT(13), 'PARQUE', 'sepia', (t) => {
  only(PARQUE, elena); elena.set(BX - .3, SEAT, BZ); elena.draw({ face: 'content', facing: 1, look: [.2, .5], ...SIT, armR: [-60, -60], extra: bookHand('#2a6ab8'), t });
  cam(v3(-.3, 1.4, SW + 2.6), v3(-.3, 1.60, BZ), 42); lens = { focus: 2.4, blur: 12 };
  fx = (t) => { TK.sepiaFrame(t); const op = ss(SEG(12), SEG(12) + .3, t); book2d(W / 2, 760, .9, op, op > .5 ? 1 - ss(SEG(12) + .3, SEGE(12), t) * .9 : 0, t); F.pill('SU LIBRO FAVORITO', W / 2, 360, 66, '#2a6ab8', T(12, 'libro') - .05, t); };
}, { sepia: 1 });
// 13 — "Ella nunca vino»." sepia: the young man alone on the bench, the clock hands spin, snow piles
const tNun = T(13, 'nunca');
S(CUT(13), CUT(14), 'PARQUE', 'sepia', (t) => {
  only(PARQUE, chico); const k = ss(SEG(13), SEGE(13) + .3, t); setPClock(5 + Math.floor(k * 4), (k * 4 % 1) * 60);
  chico.set(BX + .3, SEAT, BZ); chico.draw({ face: 'sad', facing: -1, look: [-.5, 0], ...SIT, armL: [30, 40], armR: [-30, -40], t });
  cam(v3(-1.4, 2.2, SW + 6.0), v3(-.6, 1.8, BZ), 46); lens = { focus: 5.6, blur: 4 };
  fx = (t) => { TK.sepiaFrame(t); snow(t, .9); TK.stamp('NUNCA VINO', W / 2, 380, 100, tNun - .05, t, -.06, '#7a3a14'); };
}, { sepia: 1 });
// 14 — "La joven se quedó en silencio." back to now, she stares at him
S(CUT(14), CUT(15), 'PARQUE', 'parque', (t) => {
  only(PARQUE, joven, viejo); viejo.set(BX + .45, SEAT, BZ); viejo.draw({ face: 'sad', facing: -1, look: [-.5, 0], ...SIT, extra: noteHand, t });
  joven.set(BX - .45, SEAT, BZ); joven.draw({ face: 'frozen', facing: 1, look: [.5, 0], ...SIT, t });
  const k = easeOut(CUT(14), CUT(15), t); cam(v3(lerp(.8, .3, k), 1.5, SW + lerp(4.4, 3.6, k)), v3(0, 1.70, BZ), 44); lens = { focus: 3.6, blur: 7 };
  fx = (t) => { snow(t, .5); TK.sticker('...', W / 2 - 160, 560, 110, '#ffffff', SEG(14) + .3, t, -.05); F.pill('SILENCIO', W / 2, 360, 76, '#3a3e48', T(14, 'silencio') - .05, t); };
});
// 15 — "Sacó su celular…" she takes out her phone
S(CUT(15), CUT(16), 'PARQUE', 'parque', (t) => {
  only(PARQUE, joven); joven.set(BX - .45, SEAT, BZ); joven.draw({ face: 'determined', facing: 1, look: [.3, .6], ...SIT, armR: [-70, -70], extra: phoneHand, t });
  cam(v3(-.9, 1.3, SW + 2.6), v3(-.4, 1.70, BZ), 40); lens = { focus: 2.6, blur: 11 };
  fx = (t) => snow(t, .5);
});
// 16 — "y le mostró una foto." the phone fills the frame: a sepia photo of a young woman
S(CUT(16), CUT(17), 'PARQUE', 'parque', (t) => {
  only(PARQUE, viejo); elena.draw({ face: 'smile', facing: 1, look: [.3, 0] }); viejo.set(BX + .45, SEAT, BZ); viejo.draw({ face: 'awe', facing: -1, look: [-.5, 0], ...SIT, t });
  cam(v3(.9, 1.4, SW + 2.8), v3(.5, 1.75, BZ), 40); lens = { focus: 2.6, blur: 10 };
  fx = (t) => { snow(t, .4); TK.phone(W / 2 - 230, 780, 340, photoScreen(elena), { rot: -.08, scale: backOut(SEG(16), SEG(16) + .25, t) }); };
});
// 17 — "«¿Es ella?»." over-shoulder, the phone between them
S(CUT(17), CUT(18), 'PARQUE', 'parque', (t) => {
  only(PARQUE, joven, viejo); elena.draw({ face: 'smile', facing: 1, look: [.3, 0] }); viejo.set(BX + .45, SEAT, BZ); viejo.draw({ face: 'shock', facing: -1, look: [-.5, .3], ...SIT, t });
  joven.set(BX - .45, SEAT, BZ); joven.draw({ face: 'worried', facing: 1, look: [.5, 0], ...SIT, armR: [-70, -60], extra: phoneHand, t });
  cam(v3(-.3, 1.5, SW + 4.0), v3(0, 1.70, BZ), 44); lens = { focus: 3.8, blur: 7 };
  fx = (t) => { snow(t, .4); X.speech('¿ES ELLA?', W / 2 - 120, 520, 70, SEG(17) - .05, t, { tail: -1 }); };
});
// 18 — "El anciano asintió." he nods slowly, tears
S(CUT(18), CUT(19), 'PARQUE', 'parque', (t) => {
  only(PARQUE, viejo); viejo.set(BX + .45, SEAT, BZ); viejo.draw({ face: 'crying', facing: -1, look: [-.3, .6 * Math.max(0, Math.sin((t - SEG(18)) * 7))], ...SIT, sticker: 'tear', stickerK: 1, headTilt: 6 * Math.sin((t - SEG(18)) * 7), t });
  cam(v3(.2, 1.4, SW + 2.6), v3(.45, 1.80, BZ), 40); lens = { focus: 2.6, blur: 12 };
  fx = (t) => { snow(t, .4); TK.sticker('SÍ', W / 2 + 200, 560, 110, '#ffd23f', T(18, 'asintió'), t, .1); };
});
// 19 — "«Es mi abuela», dijo la joven." stamp MI ABUELA
const tAbu = T(19, 'abuela');
S(CUT(19), CUT(20), 'PARQUE', 'parque', (t) => {
  only(PARQUE, joven, viejo); viejo.set(BX + .45, SEAT, BZ); viejo.draw({ face: 'shock', facing: -1, look: [-.5, 0], ...SIT, mouthOpen: .5, t });
  joven.set(BX - .45, SEAT, BZ); joven.draw({ face: 'sad', facing: 1, look: [.5, 0], ...SIT, armR: [-70, -60], extra: phoneHand, t });
  const k = easeOut(CUT(19), CUT(20), t); cam(v3(lerp(-.6, -.2, k), 1.4, SW + lerp(3.6, 3.0, k)), v3(-.1, 1.70, BZ), 44); lens = { focus: 3.2, blur: 8 };
  fx = (t) => { snow(t, .4); TK.stamp('MI ABUELA', W / 2, 380, 110, tAbu - .05, t, -.06, '#c8406a'); };
});
// 20 — "«Ese libro era suyo." the book's inner cover: «Elena»
S(CUT(20), CUT(21), 'PARQUE', 'parque', (t) => {
  only(PARQUE, joven); joven.set(BX - .45, SEAT, BZ); joven.draw({ face: 'sad', facing: 1, look: [.3, .6], ...SIT, armR: [-60, -60], extra: bookHand('#2a6ab8', 1), t });
  cam(v3(-.6, 1.6, SW + 2.4), v3(-.4, 1.60, BZ), 40); lens = { focus: 2.4, blur: 12 };
  fx = (t) => { snow(t, .3); book2d(W / 2, 760, .9, 1, 0, t, { name: 'Elena' }); F.pill('ERA SUYO', W / 2, 360, 76, '#2a6ab8', T(20, 'suyo') - .1, t); };
});
// 21 — "Y murió esperando a un hombre que le dejó una nota…" sepia: old Elena at her window with the book, waiting
const tMur = T(21, 'murió');
S(CUT(21), CUT(22), 'ABUELA', 'gris', (t) => {
  only(ABUELA, elenaV); elenaV.set(-1.6, .27, -1.5); elenaV.draw({ face: 'sad', facing: -1, look: [-.4, -.4], ...SIT, armR: [-60, -60], extra: bookHand('#2a6ab8'), t });
  const k = easeOut(CUT(21), CUT(22), t); cam(v3(lerp(-.6, -.9, k), 1.9, lerp(1.6, 1.0, k)), v3(-1.6, 1.75, -1.5), 42); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { TK.sepiaFrame(t, CUT(21)); snow(t, .4); F.pill('ESPERÓ TODA SU VIDA', W / 2, 360, 62, '#7a3a14', tMur, t); };
}, { sepia: 1 });
// 22 — "que nunca encontró»." the note was inside the book all along: it falls from its pages; back on the bench, end
const tEnc = T(22, 'encontró');
S(CUT(22), END, 'PARQUE', 'parque', (t) => {
  only(PARQUE, joven, viejo); viejo.set(BX + .45, SEAT, BZ); viejo.draw({ face: 'crying', facing: -1, look: [-.5, 0], ...SIT, sticker: 'tear', stickerK: 1, armL: [80, 20], t });
  joven.set(BX - .45, SEAT, BZ); joven.draw({ face: 'crying', facing: 1, look: [.5, 0], ...SIT, armR: [-80, -20], sticker: 'tear', stickerK: 1, t });
  const e = easeOut(CUT(22), END, t); cam(v3(lerp(0, -.6, e), lerp(1.5, 2.6, e), SW + lerp(4.0, 6.4, e)), v3(0, 1.80, BZ), 46); lens = { focus: 4.5, blur: 5 };
  fx = (t) => { snow(t, .9); G3.noteCard(W / 2, 430, 520, ['…que nunca', 'encontró'], backOut(SEG(22) - .05, SEG(22) + .2, t), ss(SEG(22), tEnc + .3, t), { size: 56, ratio: .55 }); hearts(t, tEnc + .2, W / 2, 680); TK.blackout(ss(END - .5, END, t)); };
});

E.run({
  duration: END, sets: { TIENDA, CUARTO, PARQUE, ABUELA }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 30); L.cine(shot.set === 'PARQUE' && !shot.sepia ? L.RICKS_DAY : L.RICKS); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true, amp: 2.4, period: 1.2 } }, xfade: 3 / 30,
});
