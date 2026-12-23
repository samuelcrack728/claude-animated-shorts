// ¿QUÉ PASARÍA SI VIERAS CUÁNTO TIEMPO LE QUEDA DE VIDA A CADA PERSONA? — guion del usuario (2026-12-23), cartoon 3D, cuerpo v2,
// cámara y grado RicksClips medidos (keep), narrador Jorge, 60 fps. Escenarios: tu cuarto, centro colonial, hospital y
// quirófano, baño con espejo. Los números brillantes sobre las cabezas son `life()` de sikit.js.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as IF from './ifkit.js';
import * as SP from './space.js';
import * as SI from './sikit.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
const { T, CUT, END, WD } = await K.timing('numeros');

// ---------- your bedroom ----------
const RM = TK.room({ wall: '#7ac0c8', wall2: '#8accd2', floor: '#b07a4a', blanket: '#ff8a3a', bedFrame: '#5a3a24', door: '#f0e4d0', lampI: 7 }); const CU = RM.G; RM.bed.position.set(1.5, 0, -1.3);
{ const { g, t } = RM.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5ab4f4'); gr.addColorStop(1, '#ffe8b0'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t.needsUpdate = true;
  const po = TK.board(300, 400, 1.1, (g, w, h) => { g.fillStyle = '#2a1a5a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(w / 2, h * .42, 90, 0, 7); g.fill(); TK.text(g, 'ROCK', w / 2, h * .82, 80, '#ff5a7a'); }); po.position.set(3.6, 3.4, -2.86); CU.add(po);
  const rug = L.pmesh(new THREE.CylinderGeometry(1.5, 1.5, .04, 40), L.paint('#e8506a', 'grain')); rug.position.set(-.8, .02, .8); CU.add(rug);
  for (let i = 0; i < 5; i++) { const b = L.rbox(.16, .5 + (i % 3) * .08, .3, .02, ['#e8453c', '#ffd23f', '#3a7fd8', '#1fa86a', '#7a3ad8'][i], 'grain'); b.position.set(-3.3 + i * .18, 1.36, -2.3); CU.add(b); } }
// ---------- colonial old town ----------
const CT = TK.city({ kind: 'colonial', seed: 9 }), CI = CT.G, SY = .25, SW = -5.8;
const pram = new THREE.Group(); CI.add(pram);
{ const b = L.rbox(.62, .42, .8, .16, '#2f8fd8', 'grain'); b.position.y = .62; pram.add(b); const rim = L.rbox(.66, .07, .84, .03, '#ffffff', 'grain'); rim.position.y = .82; pram.add(rim);
  const hood = L.pmesh(new THREE.SphereGeometry(.42, 20, 12, 0, Math.PI, 0, Math.PI / 2), L.paint('#1f6fb8', 'grain', { side: THREE.DoubleSide })); hood.rotation.y = Math.PI / 2; hood.position.set(.02, .84, -.12); hood.visible = false; pram.add(hood);
  for (const x of [-.28, .28]) for (const z of [-.3, .3]) { const w = L.pmesh(new THREE.TorusGeometry(.15, .045, 10, 22), L.paint('#22252c', 'grain')); w.rotation.y = Math.PI / 2; w.position.set(x, .18, z); pram.add(w); const l = L.pbox(.04, .3, .04, '#c8ccd4', 'metal'); l.position.set(x, .36, z); pram.add(l); } }
const dog = Q.dog('#c8873a'); CI.add(dog);
// hospital front that stands on the back sidewalk (only for one shot)
const HF = new THREE.Group(); HF.position.set(60, 0, -7.2); CI.add(HF);
{ const b = L.rbox(12, 7, 1, .1, '#e8f4f8', 'plaster'); b.position.set(0, 3.5, 0); HF.add(b); const d = L.pbox(2.6, 2.9, .1, '#7fd0f0', 'grain', { rough: .1, emissive: 0x2a6a8a, ei: .5 }); d.position.set(0, 1.45, .52); HF.add(d); const m = L.pbox(.08, 2.9, .14, '#ffffff', 'metal'); m.position.set(0, 1.45, .54); HF.add(m);
  const s = TK.board(640, 130, 4.6, (g, w, h) => { g.fillStyle = '#d8262c'; g.fillRect(0, 0, w, h); TK.text(g, '✚ HOSPITAL', w / 2, h / 2 + 4, 84, '#ffffff'); }); s.position.set(0, 3.75, .56); HF.add(s); }
// ---------- hospital room ----------
const HR = TK.room({ wall: '#a8dce8', wall2: '#b8e4ec', floor: '#d8e4ea', blanket: '#5ab0e0', bedFrame: '#c8ccd2', door: '#5aa8c8', lampI: 7 }), HP = HR.G; HR.desk.visible = false; HR.bed.position.set(.7, 0, -1.3);
{ const { g, t } = HR.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#3a9cf0'); gr.addColorStop(1, '#d8f4ff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t.needsUpdate = true; }
const cross = TK.board(200, 200, .7, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 200, 200); g.fillStyle = '#e8262c'; g.fillRect(70, 20, 60, 160); g.fillRect(20, 70, 160, 60); }); cross.position.set(2.8, 3.9, -2.86); HP.add(cross);
const mon = new THREE.Group(); mon.position.set(-1.3, 0, -2.1); HP.add(mon); { const p = L.pmesh(new THREE.CylinderGeometry(.04, .04, 2, 10), L.paint('#c8ccd2', 'metal')); p.position.y = 1; mon.add(p); const b = L.rbox(1, .74, .25, .06, '#e8ecf0', 'plaster'); b.position.y = 2.05; mon.add(b); }
const ecg = TK.board(400, 290, .9, null, { glow: true }); ecg.position.set(0, 2.05, .14); mon.add(ecg);
const drawEcg = (t, bad) => { const { g, t: tx } = ecg.userData; g.fillStyle = '#06140c'; g.fillRect(0, 0, 400, 290); g.strokeStyle = bad ? '#ff4a3a' : '#5aff8a'; g.lineWidth = 8; g.beginPath(); for (let x = 0; x < 400; x += 4) { const ph = (x / 400 * 3 + t * 1.2) % 1; let y = 150; if (ph > .4 && ph < .44) y = bad ? 90 + 40 * Math.sin(x) : 40; else if (ph > .44 && ph < .48) y = 235; g.lineTo(x, y); } g.stroke(); TK.text(g, bad ? '38' : '72', 330, 60, 70, bad ? '#ff4a3a' : '#5aff8a'); tx.needsUpdate = true; };
// ---------- operating theatre ----------
const OR = new THREE.Group();
{ const fl = L.pbox(16, .2, 14, '#3a7a80', 'tiles', { scale: .5 }); fl.position.y = -.1; OR.add(fl); const w = L.pbox(16, 7, .3, '#2f8a90', 'plaster', { scale: .5 }); w.position.set(0, 3.5, -4); OR.add(w); for (const s of [-1, 1]) { const q = L.pbox(.3, 7, 14, '#2a7a82', 'plaster'); q.position.set(s * 5.5, 3.5, 2); OR.add(q); }
  const tb = L.rbox(2.6, .16, 1.0, .06, '#e8f0f4', 'grain'); tb.position.set(0, .62, -.6); OR.add(tb); const pd = L.rbox(.5, .6, .5, .06, '#9aa6b0', 'metal'); pd.position.set(0, .3, -.6); OR.add(pd);
  const sh = L.rbox(1.9, .34, 1.04, .14, '#58c8b8', 'grain'); sh.position.set(.45, .8, -.35); OR.add(sh);
  const arm = L.pbox(.1, 1.6, .1, '#d8dce4', 'metal'); arm.position.set(0, 4.6, -.8); OR.add(arm); const lp = L.pmesh(new THREE.CylinderGeometry(1.0, 1.15, .26, 32), L.paint('#eef2f6', 'metal')); lp.position.set(0, 3.7, -.8); OR.add(lp);
  for (let i = 0; i < 7; i++) { const a = i / 6 * 6.283, r = i === 6 ? 0 : .66; const b = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .05, 20), new THREE.MeshBasicMaterial({ color: '#fffbe0', toneMapped: false })); b.position.set(Math.cos(a) * r, 3.55, -.8 + Math.sin(a) * r); OR.add(b); }
  const pl = new THREE.PointLight('#fff4d8', 26, 12, 1.5); pl.position.set(0, 3.3, -.2); OR.add(pl);
  const tr = L.rbox(1.1, .06, .6, .02, '#d8dce4', 'metal'); tr.position.set(-2.3, 1.1, -.3); OR.add(tr); }
const orClock = TK.board(256, 256, 1.1, null, { glow: true }); orClock.position.set(2.4, 3.6, -3.8); OR.add(orClock);
const drawClock = (k) => { const { g, t } = orClock.userData; g.clearRect(0, 0, 256, 256); g.fillStyle = '#0a2a30'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.lineCap = 'round'; for (const [a, l, w] of [[k * 12, 90, 9], [k, 58, 14]]) { g.lineWidth = w; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); g.stroke(); } t.needsUpdate = true; };
// ---------- bathroom with the mirror ----------
const BA = new THREE.Group();
{ const fl = L.pbox(10, .2, 12, '#5a7ab0', 'tiles', { scale: .6 }); fl.position.set(0, -.1, 1); BA.add(fl); const w = L.pbox(10, 6, .2, '#d85a7a', 'plaster', { scale: .5 }); w.position.set(0, 3, -3); BA.add(w); const tl = L.pbox(10, 1.5, .12, '#ffe8ee', 'plaster', { scale: .5 }); tl.position.set(0, .75, -2.9); BA.add(tl);
  for (const s of [-1, 1]) { const q = L.pbox(.2, 6, 12, '#c84a6a', 'plaster'); q.position.set(s * 3.6, 3, 2); BA.add(q); }
  const fr = L.rbox(2.3, 2.3, .1, .12, '#f0c040', 'metal', { metal: .5, rough: .3 }); fr.position.set(0, 2.05, -2.82); BA.add(fr);
  const gl = L.pbox(2.0, 2.0, .03, '#5a86a8', 'grain', { rough: .1, emissive: 0x1a3448, ei: .8 }); gl.position.set(0, 2.05, -2.76); BA.add(gl);
  const cab = L.rbox(2.8, .86, .8, .06, '#f4f0ea', 'wood'); cab.position.set(0, .43, -2.2); BA.add(cab); const top = L.rbox(3.0, .1, .95, .04, '#3a4a6a', 'stone'); top.position.set(0, .9, -2.2); BA.add(top);
  const tap = L.rbox(.08, .26, .08, .03, '#d8dce4', 'metal', { metal: .7, rough: .2 }); tap.position.set(.7, 1.05, -2.45); BA.add(tap); const cup = L.pmesh(new THREE.CylinderGeometry(.09, .08, .2, 16), L.paint('#3ad1a0', 'grain')); cup.position.set(-.9, 1.05, -2.3); BA.add(cup);
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(.13, 16, 12), new THREE.MeshBasicMaterial({ color: '#fff0c0', toneMapped: false })); b.position.set(s * 1.4, 2.5, -2.75); BA.add(b); } }
const baLt = new THREE.PointLight('#ffe0b0', 10, 12, 1.4); baLt.position.set(0, 3.4, 0); BA.add(baLt);

// ---------- cast ----------
const LK = castLooks('numeros', [{ g: 'm', hat: 0, outfit: 'hoodie', style: 'messy' }, { g: 'f', hat: 0, outfit: 'apron', style: 'bun' }, { g: 'm', hat: 1, hatKind: 'backcap', outfit: 'jersey', style: 'curly' }, { g: 'm', age: 'old', hat: 1, hatKind: 'flatcap', outfit: 'sweater' }, { g: 'f', hat: 0, outfit: 'dress' }, { g: 'm', hat: 0, outfit: 'suit' }, { g: 'f', hat: 1, outfit: 'puffer' }, { g: 'm', hat: 1, outfit: 'overalls' }, { g: 'f', age: 'kid', hat: 0, outfit: 'tee' }]);
const yo = new Toon({ shirt: '#ffb020', pants: '#2a3a6a', ...LK[0], seed: 11 });
const mama = new Toon({ shirt: '#c83a7a', pants: '#3a3a5a', ...LK[1], outfitColor: '#f4f0e6', h: 1.7, seed: 12 });
const amigo = new Toon({ shirt: '#1fa86a', pants: '#2a2f3a', ...LK[2], h: 1.82, seed: 13 });
const amigoH = new Toon({ shirt: '#a8dcf0', pants: '#a8dcf0', hair: LK[2].hair, h: 1.82, seed: 13 });
const viejo = new Toon({ shirt: '#8a5a3a', pants: '#4a4a54', ...LK[3], beard: '#e8e4dc', h: 1.62, seed: 14 });
const g1 = new Toon({ shirt: '#e8453c', pants: '#2a2f3a', ...LK[4], h: 1.7, seed: 15 }), g2 = new Toon({ shirt: '#f4f1ea', pants: '#2a2f4a', ...LK[5], h: 1.84, seed: 16 }), g3 = new Toon({ shirt: '#7a3ad8', pants: '#3a2a4a', ...LK[6], h: 1.68, seed: 17 }), g4 = new Toon({ shirt: '#ffd23f', pants: '#3a5aa8', ...LK[7], h: 1.78, seed: 18 }), nina = new Toon({ shirt: '#3ad1ff', pants: '#e85aa0', ...LK[8], build: 'kid', h: 1.12, seed: 19 });
const bebe = new Toon({ shirt: '#ffe27a', pants: '#ffe27a', hair: { color: '#8a5a32', style: 'topknot' }, build: 'kid', h: .8, seed: 20 });
const doc = new Toon({ shirt: '#5ab0c8', pants: '#3a5a7a', hair: { color: '#2a1a12', style: 'parted' }, glasses: true, outfit: 'labcoat', h: 1.8, seed: 21 });
const cir = [0, 1, 2].map(i => new Toon({ shirt: '#1f9a8a', pants: '#1f9a8a', hair: { color: '#2a1a12', style: 'none' }, hat: 'bandana', hatColor: '#28b8a4', h: [1.78, 1.68, 1.8][i], seed: 22 + i }));
const espejo = new Toon({ shirt: '#ffb020', pants: '#2a3a6a', ...LK[0], seed: 11 });
const cast = [yo, mama, amigo, amigoH, viejo, g1, g2, g3, g4, nina, bebe, doc, ...cir, espejo];
const bl = E.blinkAt, hd = Q.headTop, life = SI.life;
const walk = (c, x, z, f, t, o = {}) => { c.set(x, SY, z, SY); c.draw({ face: 'smile', facing: f, blink: bl(t, c.o.seed), ...E.walkPose(t + c.o.seed * .3, 1), t, ...o }); };
const gy = (z) => lerp(.02, SY, ss(3.8, 4.05, -z)); // street level → kerb
const mask = (g, J) => { const [x, y] = J.head; g.save(); g.beginPath(); g.roundRect(x - 62, y + 12, 150, 84, 34); g.fillStyle = '#d8f4f4'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.lineWidth = 4; for (const k of [34, 56]) { g.beginPath(); g.moveTo(x - 36, y + k + 6); g.lineTo(x + 64, y + k + 6); g.stroke(); } g.restore(); };
const cane = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.lineCap = 'round'; for (const [w, c] of [[20, INK], [11, '#a8683a']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(x - 34, y - 6); g.quadraticCurveTo(x - 20, y - 40, x + 4, y - 12); g.lineTo(x + 14, 968); g.stroke(); } g.restore(); };
// digits spinning before they settle on n
const spin = (n, t0, t1, t) => t < t1 ? String(Math.floor(Math.abs(Math.sin(t * 91.7)) * 89) + 10) : String(n);

const ENV = {
  cuarto: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff0d8', hemiGround: '#6a4a40', hemiI: 1.0, sunI: 1.7, sunColor: '#ffd890', sunDir: [-.5, .9, .9], exposure: 1.06, tint: '#fff8ec' },
  calle: { ...CT.env, sunI: 2.3, sunDir: [-.6, 1, .75], exposure: 1.02, day: true },
  frio: { ...CT.env, skyTop: '#1a3a7a', skyBot: '#7aa0c8', fog: ['#6a8ab0', 30, 160], hemiSky: '#8ab4e8', hemiGround: '#3a4a6a', hemiI: .8, sunI: .9, sunColor: '#a8c8ff', sunDir: [-.6, 1, .75], exposure: .98, tint: '#c8dcff' },
  hosp: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#e0f4ff', hemiGround: '#5a7080', hemiI: 1.0, sunI: 1.4, sunColor: '#fff6e8', sunDir: [.4, 1, .8], exposure: 1.02, tint: '#f4faff' },
  quir: { skyTop: '#04161a', skyBot: '#04161a', fog: null, hemiSky: '#6ad0d0', hemiGround: '#0a2a30', hemiI: .5, sunI: .5, sunColor: '#d8ffff', sunDir: [.2, 1, .5], exposure: 1.05, tint: '#e0fffa' },
  bano: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe0d0', hemiGround: '#5a3a5a', hemiI: .8, sunI: 1.1, sunColor: '#ffe0b8', sunDir: [.3, .9, .9], exposure: 1.02, tint: '#fff4ea' },
  banoN: { skyTop: '#112', skyBot: '#112', fog: null, hemiSky: '#8a7ad8', hemiGround: '#2a1a3a', hemiI: .5, sunI: .4, sunColor: '#b0a0ff', sunDir: [.3, .9, .9], exposure: 1.0, tint: '#d8d0ff' },
};
const R = SI.rig({ cast, ENV, reset: () => { pram.visible = dog.visible = false; pram.position.set(0, SY, SW); baLt.intensity = 10; } }), { S, only, cam } = R;

// ===================== SHOTS =====================
// 0a — hook: the crowd walks straight at us, every head carries a glowing number
const tTie = T(0, 'tiempo'), tVid = T(0, 'vida');
const crowd = [[g2, -.5, -4.3, 47, 1], [g1, .52, -4.6, 71, -1], [viejo, 0, -6.2, 6, 1], [g4, 1.05, -6.6, 23, -1], [g3, -1.05, -6.5, 88, 1], [amigo, .45, -7.0, 3, -1]];
const drawCrowd = (t, sp = .55) => crowd.forEach(([c, x, z, , f], i) => { c.set(x, gy(z + t * sp), z + t * sp, gy(z + t * sp)); c.draw({ face: ['smile', 'bored', 'neutral', 'smug', 'happy', 'grin'][i], facing: f, blink: bl(t, i), ...E.walkPose(t + i * .37, 1), extra: c === viejo ? cane : null, t }); });
S(0, tTie, 'CI', 'calle', (t) => {
  only(CI, ...crowd.map(c => c[0])); drawCrowd(t);
  cam(v3(.1, 2.0, lerp(1.3, .9, t / tTie)), v3(0, 1.62, -4), 50); R.lens = { focus: 5, blur: 7 };
  R.fx = (t) => [...crowd].reverse().forEach(([c, , , n], i) => life(c, n, t, { a: backOut(i * .06, i * .06 + .22, t), max: 200 }));
});
// 0b — "cuánto tiempo le queda de vida": you, wide-eyed in the middle, numbers streaming by
S(tTie, CUT(1), 'CI', 'calle', (t) => {
  only(CI, yo, g1, g2, g3, viejo); const k = (t - tTie); yo.set(0, .02, -1.6); yo.draw({ face: t > tVid ? 'terror' : 'awe', facing: 1, look: [Math.sin(t * 5) * .8, -.4], armL: [150, -60], armR: [-150, 60], sticker: 'sweat', stickerK: 1.2, t });
  [[g1, -1.5 + k * .4, -4.0, 71, 1], [g2, 1.5 - k * .4, -4.2, 47, -1], [g3, -.75 - k * .2, -5.4, 88, -1], [viejo, .8 + k * .2, -5.2, 6, 1]].forEach(([c, x, z, , f]) => { c.set(x, gy(z), z, gy(z)); c.draw({ face: 'smile', facing: f, ...E.walkPose(t + z, 1), t }); });
  const q = easeOut(tTie, CUT(1), t); cam(v3(0, 1.6, lerp(2.6, 1.9, q)), v3(0, 1.58, -1.8), 50); R.lens = { focus: 3.2, blur: 9 };
  R.fx = (t) => { life(g3, 88, t); life(viejo, 6, t); life(g1, 71, t); life(g2, 47, t); F.pill('¿CUÁNTO LES QUEDA?', W / 2, 220, 74, '#e0261c', tVid - .1, t); };
});
// 1a — "Despiertas" sun on the pillow, big yawn
const tMam = T(1, 'mamá'), tNum = T(1, 'número'), tCab = T(1, 'cabeza:');
S(CUT(1), tMam - .15, 'CU', 'cuarto', (t) => {
  only(CU, yo); yo.set(1.0, .62, -.75); yo.draw({ face: t < CUT(1) + .45 ? 'yawn' : 'neutral', facing: -1, legL: [88, 0], legR: [82, 0], armL: [165, -40], armR: [-165, 40], t });
  cam(v3(.3, 1.9, 3.6), v3(.9, 1.6, -.9), 44); R.lens = { focus: 3.8, blur: 7 };
  R.fx = (t) => { X.rays(t, .5, 120, 100); Q.timeCard('7:00 AM', CUT(1) + .1, t, { x: 270, y: 190 }); };
});
// 1b — mum leans in at the door: a number lights up over her head
S(tMam - .15, CUT(2), 'CU', 'cuarto', (t) => {
  only(CU, mama, yo); mama.set(-.95, 0, -1.3); mama.draw({ face: 'happy', facing: 1, armL: [130 + Math.sin(t * 12) * 18, 20], mouthOpen: SI.talk(t, tMam, tCab), blink: bl(t, 2), t }); yo.set(.42, -.05, -.2); yo.draw({ back: true, facing: -1, armR: [-20, -20], t });
  const q = easeOut(tMam, CUT(2), t); cam(v3(lerp(.4, 0, q), 1.75, lerp(3.8, 3.1, q)), v3(-.55, 1.62, -1.3), 46); R.lens = { focus: 4.0, blur: 6 };
  R.fx = (t) => life(mama, 31, t, { txt: spin(31, tNum, CUT(2), t), unit: 'AÑOS', a: backOut(tNum - .1, tNum + .2, t) });
});
// 2 — "treinta y un años." close on her smile, 31 locked in
S(CUT(2), CUT(3), 'CU', 'cuarto', (t) => {
  only(CU, mama); mama.set(-1.1, 0, -1.3); mama.draw({ face: 'blissful', facing: 1, armL: [150, -70], armR: [-150, 70], t });
  cam(v3(-.95, 1.7, 1.7), v3(-1.1, 1.68, -1.3), 46, shake(t, CUT(2) + .1, .4, .3)); R.lens = { focus: 2.4, blur: 9 };
  R.fx = (t) => { const k = 1 + .5 * (1 - ss(CUT(2), CUT(2) + .2, t)); life(mama, 31, t, { a: k, max: 260 }); };
});
// 3 — "Sales a la calle y todos tienen uno." down the colonial street
const tTod = T(3, 'todos');
S(CUT(3), tTod - .1, 'CI', 'calle', (t) => {
  only(CI, yo, g2, g4); yo.set(0, SY, SW + .2, SY); yo.draw({ face: 'think', facing: 1, ...E.walkPose(t, 1.2), look: [.4, 0], t }); walk(g2, 1.15 - (t - CUT(3)) * .15, SW - .8, -1, t); walk(g4, -1.1 + (t - CUT(3)) * .1, SW - .9, 1, t);
  cam(v3(.2, 1.6, -.9), v3(0, 1.72, SW), 48); R.lens = { focus: 4.2, blur: 6 };
  R.fx = (t) => { life(g2, 47, t); life(g4, 23, t); };
});
S(tTod - .1, CUT(4), 'CI', 'calle', (t) => {
  only(CI, yo, g1, g2, g3, g4, nina, viejo); const k = t - tTod; yo.set(.15, -.35, -.6); yo.draw({ back: true, facing: 1, armL: [40, 20], armR: [-40, -20], t });
  walk(g1, -1.0 + k * .1, -5.0, 1, t); walk(g2, .95 - k * .1, -5.0, -1, t); walk(g3, .1 + k * .1, SW - .5, 1, t, { face: 'content' }); walk(nina, -.35, -4.6, -1, t, { face: 'happy' }); walk(g4, 1.65 - k * .1, SW - .7, -1, t); walk(viejo, -1.7 + k * .1, SW - .7, 1, t, { extra: cane });
  const q = easeOut(tTod, CUT(4), t); cam(v3(0, lerp(1.7, 2.5, q), lerp(1.8, 2.6, q)), v3(0, 1.95, SW), 54); R.lens = { focus: 6.5, blur: 4 };
  R.fx = (t) => [[g4, 23], [g3, 88], [viejo, 6], [g2, 47], [g1, 71], [nina, 80]].forEach(([c, n], i) => life(c, n, t, { a: backOut(tTod - .1 + i * .07, tTod + .15 + i * .07, t), size: .5 }));
});
// 4 — "Un bebé: noventa y cuatro."
const tNov = T(4, 'noventa');
S(CUT(4), CUT(5), 'CI', 'calle', (t) => {
  only(CI, bebe, g1, yo); pram.visible = true; pram.position.set(-.1, SY, SW + .6); pram.rotation.y = 0; bebe.set(-.1, SY + .5, SW + .6, SY); bebe.draw({ face: t > tNov ? 'happy' : 'awe', facing: 1, armL: [150 + Math.sin(t * 20) * 20, 20], armR: [-150 - Math.sin(t * 20) * 20, -20], t });
  walk(g1, -.95, SW - .1, 1, 0, { face: 'happy', legL: [6, 0], legR: [-6, 0], armL: [60, 20], t }); yo.set(1.0, SY - .2, SW + .1, SY); yo.draw({ face: t > tNov ? 'grin' : 'awe', facing: -1, lean: 14, look: [.2, .5], armL: [70, -30], t });
  cam(v3(.2, 1.35, -2.3), v3(0, 1.38, SW + .4), 44); R.lens = { focus: 3.0, blur: 8 };
  R.fx = (t) => { life(bebe, 94, t, { txt: spin(94, 0, tNov, t), a: backOut(CUT(4) + .1, CUT(4) + .35, t), size: .5 }); };
});
// 5 — "Un anciano: doce."
const tDoc = T(5, 'doce.');
S(CUT(5), CUT(6), 'CI', 'calle', (t) => {
  only(CI, viejo, yo); viejo.set(.05, SY, SW, SY); viejo.draw({ face: t > tDoc ? 'cheeky' : 'neutral', facing: 1, armR: [-15, -10], armL: [40, 10], extra: cane, headTilt: 4 * Math.sin(t * 2), t });
  yo.set(-1.05, SY, SW - .7, SY); yo.draw({ face: 'think', facing: 1, look: [.5, -.4], armL: [150, -60], t });
  const q = easeOut(CUT(5), CUT(6), t); cam(v3(lerp(.8, .3, q), 1.35, -2.4), v3(-.1, 1.58, SW), 46); R.lens = { focus: 3.3, blur: 8 };
  R.fx = (t) => life(viejo, 12, t, { txt: spin(12, 0, tDoc, t), a: backOut(CUT(5) + .1, CUT(5) + .35, t), size: .46 });
});
// 6 — "¡Hasta parece divertido!" you laugh, pointing at everybody; even the dog has one
S(CUT(6), CUT(7), 'CI', 'calle', (t) => {
  only(CI, yo, nina, g4); dog.visible = true; dog.position.set(.6, SY, SW + .7); dog.rotation.y = -.9; dog.scale.setScalar(.55); dog.userData.anim(t, { wag: 1 });
  yo.set(-.15, SY + Math.abs(Math.sin(t * 8)) * .12, SW, SY); yo.draw({ face: 'happy', facing: 1, armL: [95 + Math.sin(t * 9) * 12, 0], armR: [-130, 60], mouthOpen: .7, sticker: 'sparkle', stickerK: 1.2, t }); walk(nina, -.95, SW + .2, 1, 0, { face: 'grin', t }); walk(g4, .85, SW - .9, -1, 0, { face: 'suspicious', t });
  cam(v3(0, 1.4, -1.1), v3(0, 1.6, SW), 50); R.lens = { focus: 4.1, blur: 6 };
  R.fx = (t) => { life(nina, 80, t); life(g4, 23, t); const [x, y] = TK.toScreen(.6, SY + .75, SW + .7); SI.glowNum(x, y - 60, 90, '9', 'AÑOS', '#ffc53a', backOut(CUT(6) + .2, CUT(6) + .4, t), t); };
});
// 7 — "Hasta que llega tu mejor amigo." he jogs in, arms wide; the number is still a blur
const tLle = T(7, 'llega'), tAmi = T(7, 'amigo.');
S(CUT(7), tAmi - .1, 'CI', 'calle', (t) => {
  only(CI, amigo, yo); const k = ss(CUT(7), tAmi + .1, t); amigo.set(lerp(1.0, .3, k), gy(lerp(-7.0, -3.0, k)), lerp(-7.0, -3.0, k)); amigo.draw({ face: 'happy', facing: -1, ...E.runPose(t, 1.4), armL: [150 + Math.sin(t * 14) * 20, 20], mouthOpen: .6, t }); yo.set(-.6, -.1, -1.4); yo.draw({ back: true, facing: 1, armR: [-150 - Math.sin(t * 12) * 15, -10], t });
  cam(v3(-.1, 1.65, 1.8), v3(.1, 1.6, -3.4), 48); R.lens = { focus: 5.4, blur: 7 };
  R.fx = (t) => life(amigo, 99, t, { txt: '??', unit: null, col: '#b0a0ff', a: .8 * (.6 + .4 * Math.sin(t * 20)) });
});
S(tAmi - .1, CUT(8), 'CI', 'calle', (t) => {
  only(CI, amigo, yo); amigo.set(.45, .02, -2.4); amigo.draw({ face: 'grin', facing: -1, armL: [60, -30], mouthOpen: SI.talk(t, tAmi, CUT(8)), t }); yo.set(-.5, .02, -2.3); yo.draw({ face: t > tAmi + .35 ? 'shock' : 'grin', facing: 1, look: [.5, -.6], armL: [90, 0], t });
  const q = easeOut(tAmi, CUT(8), t); cam(v3(0, 1.6, lerp(2.2, 1.8, q)), v3(0, 1.64, -2.4), 48); R.lens = { focus: 3.7, blur: 8 };
  R.fx = (t) => life(amigo, 0, t, { txt: spin(3, 0, CUT(8), t), unit: null, col: '#ff7a5a', a: backOut(tAmi, tAmi + .2, t) });
});
// 8 — "Tres días." smash: he keeps smiling under a red 3 DÍAS
const tTre = T(8, 'tres'), tDia = T(8, 'días.');
S(CUT(8), CUT(9), 'CI', 'frio', (t) => {
  only(CI, amigo); amigo.set(0, .02, -2.4); amigo.draw({ face: 'grin', facing: -1, armL: [130 + Math.sin(t * 8) * 10, 20], blink: bl(t, 3), t });
  const q = easeOut(CUT(8), CUT(9), t); cam(v3(.1, 1.45, lerp(1.0, .4, q)), v3(0, 1.72, -2.4), 48, shake(t, tTre, .9, .5)); R.lens = { focus: 2.6, blur: 9 };
  R.fx = (t) => { E.flash(.5 * (1 - ss(tTre, tTre + .3, t)), '255,40,30'); F.alarm(t, .6); life(amigo, 3, t, { unit: t > tDia - .1 ? 'DÍAS' : null, a: 1 + .8 * (1 - ss(tTre, tTre + .2, t)), max: 300, size: .5 }); };
});
// 9 — "Se te congela la sangre." frost creeps over your face
const tCon = T(9, 'congela');
S(CUT(9), CUT(10), 'CI', 'frio', (t) => {
  only(CI, yo); yo.set(0, .02, -2.2); yo.draw({ face: t > tCon ? 'frozen' : 'terror', facing: 1, look: [.3, -.4], armL: [20, 10], armR: [-20, -10], sticker: 'shiver', stickerK: 1.2, t });
  const q = easeOut(CUT(9), CUT(10), t); cam(v3(-.2, 1.55, lerp(1.0, .2, q)), v3(0, 1.6, -2.2), 44, 5 * q, 270); R.lens = { focus: 2.4, blur: 10 };
  R.fx = (t) => { SI.dim(.25 * q, '20,60,140'); SP.frost(ss(tCon - .2, CUT(10), t)); IF.heart(W / 2, 300, 1.9, t, 2.4, 1, '#5a9ae8'); };
});
// 10 — "Lo llevas al hospital casi a la fuerza." dragging him down the street, then through the doors
const tHos = T(10, 'hospital'), tFue = T(10, 'fuerza.');
S(CUT(10), tHos - .1, 'CI', 'calle', (t) => {
  only(CI, yo, amigo); const x = (t - CUT(10)) * 2.6 - .8; yo.set(x + .55, .02, -3.2); yo.draw({ face: 'determined', facing: 1, ...E.runPose(t, 1.8), armR: [-95, 0], lean: 18, t }); amigo.set(x - .5, .02, -3.3); amigo.draw({ face: 'shock', facing: 1, ...E.runPose(t + .2, 1.4), armL: [95, 0], lean: -14, sticker: 'exclaim', stickerK: 1, t });
  cam(v3(x + .1, 1.5, 1.6), v3(x + .03, 1.55, -3.2), 48); R.lens = { focus: 4.2, blur: 7 };
  R.fx = (t) => { F.wind(t, .5, -1, 18); life(amigo, 3, t, { unit: 'DÍAS' }); };
});
S(tHos - .1, CUT(11), 'CI', 'calle', (t) => {
  only(CI, yo, amigo); const k = ss(tHos, CUT(11), t); yo.set(60 + .5, SY, lerp(-3.4, -5.4, k), SY); yo.draw({ back: true, facing: 1, ...E.walkPose(t, 2), armR: [-100, 10], lean: 10, t }); amigo.set(60 - .55, SY, lerp(-2.9, -4.8, k), SY); amigo.draw({ face: t > tFue ? 'scared' : 'worried', facing: 1, armL: [100, 0], legL: [35, -10], legR: [20, -5], lean: -20, sticker: 'sweat', stickerK: 1.2, t });
  cam(v3(60.2, 1.3, 2.6), v3(60, 2.1, -5.4), 52); R.lens = { focus: 5, blur: 4 };
  R.fx = (t) => life(amigo, 3, t, { unit: 'DÍAS' });
});
// 11 — "Los médicos encuentran un problema en su corazón": the scan
const tPro = T(11, 'problema'), tCor = T(11, 'corazón');
S(CUT(11), tPro - .1, 'HP', 'hosp', (t) => {
  only(HP, doc, amigoH); drawEcg(t, 1); amigoH.set(.72, .42, -.65); amigoH.draw({ face: 'worried', facing: -1, legL: [88, -60], legR: [82, -60], look: [.4, 0], t }); doc.set(-.5, 0, -.3); doc.draw({ face: 'think', facing: 1, armL: [92, -10], t });
  cam(v3(.1, 1.7, 4.3), v3(.05, 1.75, -.6), 47); R.lens = { focus: 3.8, blur: 6 };
  R.fx = (t) => life(amigoH, 3, t, { unit: 'DÍAS' });
});
const scan = (t) => { const y = 700, bad = t > tPro + .1; SI.dim(.45, '4,20,40'); ctx.save(); const k = backOut(tPro - .1, tPro + .15, t); ctx.translate(W / 2, y); ctx.scale(k, k); E.roundRect(-380, -390, 760, 780, 40); const gr = ctx.createLinearGradient(0, -390, 0, 390); gr.addColorStop(0, '#0a2a4a'); gr.addColorStop(1, '#061426'); ctx.fillStyle = gr; ctx.fill(); ctx.lineWidth = 18; ctx.strokeStyle = '#c8d4e0'; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(150,220,255,.5)'; ctx.lineCap = 'round'; ctx.lineWidth = 24; for (let i = 0; i < 5; i++) for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 24, -230 + i * 105); ctx.bezierCurveTo(d * 200, -290 + i * 105, d * 310, -200 + i * 105, d * 230, -120 + i * 105); ctx.stroke(); } ctx.fillStyle = 'rgba(150,220,255,.45)'; for (let i = 0; i < 8; i++) { E.roundRect(-20, -300 + i * 82, 40, 62, 12); ctx.fill(); } ctx.restore();
  IF.heart(W / 2 + 50, y - 10, 3.4 * k, t, bad ? 3.2 : 1.4, 1, '#ff3a4a'); if (bad) { F.pulse(W / 2 + 90, y - 30, t, tPro, '255,220,60', 40, 260); F.pill('¡PROBLEMA!', W / 2, 210, 96, '#e0261c', tPro + .15, t); } };
S(tPro - .1, CUT(12), 'HP', 'hosp', (t) => { only(HP, doc); drawEcg(t, 1); doc.set(-.2, 0, -.7); doc.draw({ face: 'shock', facing: 1, armL: [150, -50], t }); cam(v3(.1, 1.6, 2.0), v3(-.2, 1.5, -.9), 46, shake(t, tPro, .5, .4)); R.lens = { focus: 2.8, blur: 10 }; R.fx = scan; });
// 12 — "y lo operan justo a tiempo." surgeons under the lamp, the clock racing
const tJus = T(12, 'justo');
S(CUT(12), CUT(13), 'OR', 'quir', (t) => {
  only(OR, amigoH, ...cir); drawClock(t * 1.6); X.lie(amigoH, true, Math.PI / 2); amigoH.set(0, .98, -.7); amigoH.draw({ rot: -90, face: 'sleep', facing: 1, armL: [10, 0], armR: [-10, 0], t });
  cir.forEach((c, i) => { c.set([-.85, .05, .9][i], .12, [-1.5, -1.8, -1.5][i]); c.draw({ face: 'determined', facing: [1, 1, -1][i], look: [.2, .6], armL: [70 + Math.sin(t * 11 + i * 2) * 14, 40], armR: [-60 - Math.sin(t * 13 + i) * 14, -40], extra: mask, t }); });
  const q = easeOut(CUT(12), CUT(13), t); cam(v3(lerp(-.9, .3, q), 2.2, lerp(4.0, 3.4, q)), v3(.05, 1.55, -1.1), 50); R.lens = { focus: 4.2, blur: 5 };
  R.fx = (t) => { X.rays(t, .5, W / 2, 60, '220,255,240'); F.pill('JUSTO A TIEMPO', W / 2, 230, 84, '#12a05a', tJus - .05, t); };
});
// 13 — "Miras otra vez el número y cambia:" the 3 shakes, the digits race
const tCam = T(13, 'cambia:');
S(CUT(13), CUT(14), 'HP', 'hosp', (t) => {
  only(HP, amigoH, yo); drawEcg(t, 0); amigoH.set(.72, .42, -.65); amigoH.draw({ face: 'content', facing: -1, legL: [88, 0], legR: [82, 0], blink: bl(t, 2), t }); yo.set(-.5, 0, -.3); yo.draw({ face: t > tCam ? 'awe' : 'worried', facing: 1, look: [.5, -.6], armL: [150, -70], armR: [-150, 70], t });
  const q = easeOut(CUT(13), CUT(14), t); cam(v3(lerp(-.4, .1, q), 1.75, lerp(4.6, 4.2, q)), v3(.08, 1.85, -.6), 47); R.lens = { focus: 3.6, blur: 6 };
  R.fx = (t) => { const ch = t > tCam - .25; life(amigoH, 3, t, { txt: ch ? spin(52, 0, 99, t) : '3', unit: ch ? null : 'DÍAS', col: ch ? '#ffe27a' : null ?? '#ff3b30', dx: Math.sin(t * 60) * 7, size: .46 }); };
});
// 14 — "¡cincuenta y dos años!" boom of green light, hug
const t52 = CUT(14) + .1;
S(CUT(14), CUT(15), 'HP', 'hosp', (t) => {
  only(HP, amigoH, yo); drawEcg(t, 0); amigoH.set(.42, .02, 1.0); amigoH.draw({ face: 'happy', facing: -1, armL: [165, -10], armR: [-120, -20], mouthOpen: .7, t }); yo.set(-.45, .02 + Math.abs(Math.sin(t * 7)) * .2, 1.0); yo.draw({ face: 'crying', facing: 1, armL: [150, 10], armR: [-165, 10], mouthOpen: .5, sticker: 'tear', stickerK: 1.1, t });
  cam(v3(0, 1.6, 5.7), v3(0, 1.8, 1.0), 49, shake(t, t52, .4, .3)); R.lens = { focus: 3.3, blur: 7 };
  R.fx = (t) => { E.flash(.6 * (1 - ss(t52, t52 + .35, t)), '120,255,170'); life(amigoH, 52, t, { col: '#5dff9a', a: 1 + .9 * (1 - ss(t52, t52 + .22, t)), size: .5, max: 260 }); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = (t - t52) * 520 + 60; F.spark(W / 2 + 180 + Math.cos(a) * r, 520 + Math.sin(a) * r, 34, 1 - (t - t52) / 1.3, i % 2 ? '#5dff9a' : '#ffe27a'); } };
});
// 15-16 — "Entonces lo entiendes: no era un destino, era una advertencia."
const tDes = T(16, 'destino'), tEra = T(16, 'era', 1), tAdv = T(16, 'advertencia.');
S(CUT(15), CUT(16), 'HP', 'hosp', (t) => {
  only(HP, yo); drawEcg(t, 0); yo.set(-.7, 0, 1.0); yo.draw({ face: t > T(15, 'entiendes:') ? 'awe' : 'think', facing: 1, look: [.2, -.5], armL: [150, -75], t });
  const q = easeOut(CUT(15), CUT(16), t); cam(v3(-.5, 1.6, lerp(4.4, 3.9, q)), v3(-.7, 1.62, 1.0), 44, 0, 250); R.lens = { focus: 2.1, blur: 10 };
  R.fx = (t) => { ctx.save(); const k = backOut(T(15, 'entiendes:') - .1, T(15, 'entiendes:') + .15, t); if (k > 0) { ctx.translate(W / 2 + 210, 330); ctx.scale(k, k); const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 220); gr.addColorStop(0, 'rgba(255,230,120,.8)'); gr.addColorStop(1, 'rgba(255,230,120,0)'); ctx.fillStyle = gr; ctx.fillRect(-220, -220, 440, 440); ctx.beginPath(); ctx.arc(0, -10, 78, 0, 7); ctx.fillStyle = '#ffe86a'; ctx.fill(); ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.stroke(); E.roundRect(-36, 62, 72, 54, 12); ctx.fillStyle = '#c8ccd4'; ctx.fill(); ctx.stroke(); } ctx.restore(); };
});
S(CUT(16), tEra - .1, 'HP', 'quir', (t) => {
  only(HP, yo); drawEcg(t, 1); yo.set(-.7, 0, 1.0); yo.draw({ face: 'determined', facing: 1, headTilt: Math.sin(t * 9) * 6, armL: [20, 10], t });
  cam(v3(-.8, 1.5, 4.3), v3(-.7, 1.75, 1.0), 46, 0, 260); R.lens = { focus: 2.8, blur: 10 };
  R.fx = (t) => { SI.dim(.35); SI.glowNum(W / 2, 330, 210, '3', 'DÍAS', '#ff3b30', 1, t); E.bigText('DESTINO', W / 2, 560, 120, { color: '#ffffff', stroke: INK, scale: backOut(tDes - .1, tDes + .12, t), rot: -.03 }); const k = ss(tDes + .15, tDes + .35, t); if (k > 0) { ctx.save(); ctx.lineCap = 'round'; for (const [w, c] of [[44, INK], [26, '#ff3b30']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(210, 620); ctx.lineTo(lerp(210, 870, k), lerp(620, 500, k)); ctx.stroke(); } ctx.restore(); } };
});
S(tEra - .1, CUT(17), 'HP', 'hosp', (t) => {
  only(HP, yo, amigoH); drawEcg(t, 0); yo.set(-.5, 0, 1.0); yo.draw({ face: 'grin', facing: 1, armL: [70, -20], t }); amigoH.set(.48, 0, 1.0); amigoH.draw({ face: 'happy', facing: -1, armL: [150, -20], blink: bl(t, 1), t });
  const q = easeOut(tEra, CUT(17), t); cam(v3(lerp(.5, 0, q), 1.6, 5.2), v3(0, 1.9, 1.0), 48, shake(t, tAdv, .5, .35)); R.lens = { focus: 3.4, blur: 8 };
  R.fx = (t) => { const k = backOut(tAdv - .1, tAdv + .15, t); if (k > 0) { ctx.save(); ctx.translate(W / 2, 330); ctx.scale(k, k); ctx.rotate(Math.sin(t * 16) * .04); ctx.beginPath(); ctx.moveTo(0, -165); ctx.lineTo(185, 145); ctx.lineTo(-185, 145); ctx.closePath(); ctx.lineJoin = 'round'; ctx.lineWidth = 44; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 24; ctx.strokeStyle = '#ffd23f'; ctx.stroke(); ctx.fillStyle = '#ffd23f'; ctx.fill(); TK.text(ctx, '!', 0, 40, 230, INK); ctx.restore(); F.pill('ADVERTENCIA', W / 2, 590, 84, '#ffd23f', tAdv, t, '#1a1020'); } };
});
// 17 — "Corres al espejo para ver el tuyo."
const tEsp = T(17, 'espejo');
S(CUT(17), CUT(18), 'BA', 'bano', (t) => {
  only(BA, yo, espejo); const k = easeOut(CUT(17), tEsp + .3, t); yo.set(lerp(1.7, .62, k), 0, lerp(2.4, -.4, k)); yo.draw({ back: true, facing: -1, ...(k < .97 ? E.runPose(t, 1.8) : { armL: [40, 60], armR: [-40, -60] }), t }); espejo.set(lerp(.4, -.34, k), 0, -2.45); espejo.draw({ face: 'worried', facing: 1, look: [0, -.7], armL: [40, 40], armR: [-40, -40], t });
  cam(v3(lerp(-.7, -.2, k), 1.75, 3.0), v3(0, 1.85, -2.2), 47); R.lens = { focus: 5.2, blur: 4 };
});
// 18 — "Y sobre tu cabeza no hay ningún número." the reflection, empty air above it
const tNin = T(18, 'ningún');
S(CUT(18), tNin - .15, 'BA', 'bano', (t) => {
  only(BA, espejo); espejo.set(0, 0, -2.45); espejo.draw({ face: 'worried', facing: 1, look: [0, -.8], armL: [140, -60], armR: [-140, 60], blink: bl(t, 1), t });
  const q = easeOut(CUT(18), tNin, t); cam(v3(.05, 1.85, lerp(2.0, 1.5, q)), v3(0, 1.8, -2.5), 48, 0, 260); R.lens = { focus: 3.1, blur: 6 };
});
S(tNin - .15, CUT(19), 'BA', 'banoN', (t) => {
  baLt.intensity = 3; only(BA, espejo); espejo.set(0, 0, -2.45); espejo.draw({ face: 'scared', facing: 1, look: [Math.sin(t * 6) * .4, -.8], armL: [165, -20], armR: [-165, 20], sticker: 'sweat', stickerK: 1.2, t });
  const q = easeOut(tNin, CUT(19), t); cam(v3(0, 1.7, lerp(.8, .2, q)), v3(0, 1.85, -2.5), 48, 0, 330); R.lens = { focus: 2.5, blur: 7 };
  R.fx = (t) => { const [x, y] = hd(espejo, .2); ctx.save(); ctx.setLineDash([26, 20]); ctx.lineDashOffset = -t * 60; ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(255,255,255,.8)'; E.roundRect(x - 170, Math.max(130, y - 190), 340, 190, 40); ctx.stroke(); ctx.restore(); TK.sticker('?', x, Math.max(230, y - 92), 150, '#b0a0ff', tNin, t); };
});
// 19 — "Solo una palabra:" golden sparks gather
S(CUT(19), CUT(20), 'BA', 'banoN', (t) => {
  baLt.intensity = 2; only(BA, espejo); espejo.set(0, 0, -2.45); espejo.draw({ face: 'awe', facing: 1, look: [0, -.8], armL: [20, 10], armR: [-20, -10], t });
  const q = easeOut(CUT(19), CUT(20), t); cam(v3(0, 1.7, lerp(.5, .1, q)), v3(0, 1.9, -2.5), 48, 0, 330); R.lens = { focus: 2.4, blur: 8 };
  R.fx = (t) => { const k = clamp((t - CUT(19)) / (CUT(20) - CUT(19))); for (let i = 0; i < 34; i++) { E.srand(i * 17 + 3); const a = E.rr(0, 6.28) + t * 2, r = lerp(E.rr(400, 800), 90, Math.pow(k, 1.6)); F.spark(W / 2 + Math.cos(a) * r, 400 + Math.sin(a) * r * .5, E.rr(16, 40), .9, i % 3 ? '#ffd23f' : '#ffffff'); } const gr = ctx.createRadialGradient(W / 2, 400, 0, W / 2, 400, 420); gr.addColorStop(0, `rgba(255,220,110,${.7 * k})`); gr.addColorStop(1, 'rgba(255,200,80,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, 900); };
});
// 20 — «Decide».
const tDec = T(20, 'decide');
S(CUT(20), CUT(21), 'BA', 'banoN', (t) => {
  baLt.intensity = 6; only(BA, espejo); espejo.set(0, 0, -2.45); espejo.draw({ face: t > tDec + .5 ? 'determined' : 'awe', facing: 1, look: [0, t > tDec + .5 ? 0 : -.7], armL: [20, 10], armR: [-20, -10], t });
  const q = easeOut(CUT(20), CUT(21), t); cam(v3(0, 1.65, lerp(.8, .3, q)), v3(0, 1.9, -2.5), 48, shake(t, tDec, .7, .4), 330); R.lens = { focus: 2.4, blur: 8 };
  R.fx = (t) => { E.flash(.8 * (1 - ss(tDec, tDec + .35, t)), '255,236,170'); X.rays(t, .6, W / 2, 380, '255,214,110'); SI.glowNum(W / 2, 400, 235, 'DECIDE', null, '#ffc52a', backOut(tDec - .08, tDec + .16, t), t); };
});
// 21 — "¿Tú querrías ver el tuyo?" he turns to you; a flickering ?? hangs over the viewer
const tVer = T(21, 'ver');
S(CUT(21), END, 'CI', 'calle', (t) => {
  only(CI, yo, amigo, mama, nina); yo.set(0, .02, -2.0); yo.draw({ face: t > tVer + .6 ? 'smug' : 'think', facing: 1, look: [0, 0], armL: [92, 0], mouthOpen: SI.talk(t, CUT(21), T(21, 'tuyo?')), blink: bl(t, 2), t });
  amigo.set(-.75, .02, -3.0); amigo.draw({ face: 'grin', facing: 1, armR: [-150 + Math.sin(t * 10) * 15, 0], t }); mama.set(.78, .02, -3.0); mama.draw({ face: 'happy', facing: -1, blink: bl(t, 5), t }); nina.set(.5, .02, -1.9); nina.draw({ face: 'grin', facing: -1, armR: [-140, -20], t });
  const q = easeOut(CUT(21), END, t); cam(v3(0, 1.55, lerp(2.4, 1.8, q)), v3(0, 1.75, -2.2), 50); R.lens = { focus: 3.6, blur: 7 };
  R.fx = (t) => { SI.glowNum(W / 2, 250, 190, '??', 'TU NÚMERO', '#ffd23f', backOut(tVer - .1, tVer + .15, t), t); F.pill('SÍ', 330, 1480, 100, '#1fa86a', tVer + .35, t); F.pill('NO', 750, 1480, 100, '#e0261c', tVer + .5, t); TK.blackout(ss(END - .3, END, t)); };
});

R.run({ CU, CI, HP, OR, BA }, END, WD);
