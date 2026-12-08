// ¿QUÉ PASARÍA SI TODOS PUDIERAN LEER TU MENTE UN DÍA? — guion del usuario (canal curiosidades), cartoon 3D,
// grado cine, 60 fps, voz narrador Jorge, ~48 s. Un día entero hora por hora: desayuno, bus, reunión, tienda,
// citas… y el perro, el único tranquilo. Burbujas de pensamiento que todos escuchan (ondas amarillas).
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.3, contrast: .35, split: .6, grain: .035, ca: 1.5 });
const { T, CUT, SEG, END, WD } = await K.timing('mente');

// ---------- STREET (hook) ----------
const CT = TK.city({ seed: 6 }); const ST = CT.G;
// ---------- KITCHEN ----------
const KR = TK.room({ wall: '#ffd27a', wall2: '#ffc860', floor: '#c88a5a', lampI: 8 }); const KI = KR.G; KR.bed.visible = false; KR.desk.visible = false;
{ const { g, t } = KR.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5ab0ff'); gr.addColorStop(1, '#ffe8b0'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff6c0'; g.beginPath(); g.arc(180, 80, 30, 0, 7); g.fill(); t.needsUpdate = true; }
const table = (G, w, d, col, x = 0, z = -.6) => { const tb = new THREE.Group(); tb.position.set(x, 0, z); G.add(tb); const top = L.rbox(w, .1, d, .04, col, 'wood'); top.position.y = .95; tb.add(top);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const lg = L.pbox(.08, .95, .08, E.shade(col, -.3), 'wood'); lg.position.set(sx * (w / 2 - .15), .47, sz * (d / 2 - .12)); tb.add(lg); } return tb; };
table(KI, 2.8, 1.2, '#f4f0e8');
const plate = (G, x, z, food = '#9a948a') => { const p = L.pmesh(new THREE.CylinderGeometry(.26, .2, .04, 24), L.paint('#ffffff', 'grain', { rough: .3 })); p.position.set(x, 1.02, z); G.add(p);
  const f = L.pmesh(new THREE.SphereGeometry(.16, 16, 10), L.paint(food, 'gravel', { rough: .9 })); f.scale.set(1.2, .45, 1); f.position.set(x, 1.08, z); G.add(f); return f; };
plate(KI, .7, -.55); plate(KI, -.8, -.55, '#e8b040');
{ const cup = L.pmesh(new THREE.CylinderGeometry(.08, .07, .18, 14), L.paint('#e8453c', 'grain')); cup.position.set(.25, 1.09, -.75); KI.add(cup); }
const dishes = new THREE.Group(); KI.add(dishes); dishes.position.set(-3.4, 0, -2.2);
{ const sink = L.rbox(1.8, 1.0, .8, .05, '#e8e8ee', 'metal', { metal: .3 }); sink.position.y = .5; dishes.add(sink);
  for (let i = 0; i < 18; i++) { const d = L.pmesh(new THREE.CylinderGeometry(.24, .2, .05, 18), L.paint(['#ffffff', '#cfe8ff', '#ffe0c0'][i % 3], 'grain', { rough: .3 })); d.position.set(Math.sin(i * 1.7) * .04, 1.03 + i * .07, Math.cos(i) * .03); dishes.add(d); } }
// ---------- BUS ----------
const BU = new THREE.Group();
{ const fl = L.pbox(3.4, .2, 16, '#5a5a66', 'gravel', { scale: .6 }); fl.position.set(0, -.1, -4); BU.add(fl);
  const roof = L.pbox(3.6, .15, 16, '#e8e4dc', 'plaster'); roof.position.set(0, 2.75, -4); BU.add(roof);
  for (const s of [-1, 1]) { const lw = L.pbox(.15, .95, 16, '#ffc23a', 'metal', { metal: .2 }); lw.position.set(s * 1.75, .48, -4); BU.add(lw);
    const uw = L.pbox(.15, .4, 16, '#ffc23a', 'metal', { metal: .2 }); uw.position.set(s * 1.75, 2.55, -4); BU.add(uw);
    for (let z = -11.5; z <= 3.5; z += 2.5) { const pl = L.pbox(.16, 1.4, .18, '#ffc23a', 'metal'); pl.position.set(s * 1.75, 1.65, z); BU.add(pl); }
    const rail = L.pmesh(new THREE.CylinderGeometry(.03, .03, 16, 8), L.paint('#d8d8e0', 'metal', { metal: .8, rough: .2 })); rail.rotation.x = Math.PI / 2; rail.position.set(s * .7, 2.35, -4); BU.add(rail); }
  for (let z = -11; z <= 2.5; z += 1.3) for (const s of [-1, 1]) { const seat = new THREE.Group(); seat.position.set(s * 1.05, 0, z); BU.add(seat);
    const b = L.rbox(1.15, .18, .6, .07, '#3a5ad8', 'grain'); b.position.y = .55; seat.add(b); const bk = L.rbox(1.15, .75, .14, .07, '#3a5ad8', 'grain'); bk.position.set(0, .95, .3); seat.add(bk);
    const ft = L.pbox(.1, .55, .1, '#888', 'metal'); ft.position.set(0, .27, 0); seat.add(ft); }
  for (let z = -10; z <= 3; z += 3.2) { const p = L.pmesh(new THREE.CylinderGeometry(.04, .04, 2.75, 8), L.paint('#ffc23a', 'metal', { metal: .5 })); p.position.set(1.55, 1.37, z); BU.add(p); }
  const bl = new THREE.PointLight('#fff6e0', 14, 18, 1.2); bl.position.set(0, 2.5, -2); BU.add(bl); }
const busWin = [];
for (const s of [-1, 1]) { const x = TK.canvasTex(1024, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7ac0ff'); gr.addColorStop(1, '#dff0ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    E.srand(s + 5); for (let i = 0; i < 26; i++) { const bx = E.rr(0, w), bw = E.rr(30, 70), bh = E.rr(40, 110); g.fillStyle = ['#f2b48a', '#e9806a', '#8fc0e0', '#f4dca8', '#b9a0d9', '#9fd4b0'][i % 6]; g.fillRect(bx, h - bh, bw, bh); g.fillStyle = 'rgba(255,255,255,.5)'; for (let y = h - bh + 8; y < h - 8; y += 18) for (let xx = bx + 6; xx < bx + bw - 8; xx += 14) g.fillRect(xx, y, 7, 9); }
    for (let i = 0; i < 10; i++) { g.fillStyle = '#3f9a4a'; g.beginPath(); g.arc(E.rr(0, w), h - 10, 22, 0, 7); g.fill(); } });
  x.t.wrapS = THREE.RepeatWrapping; x.t.repeat.set(2, 1);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(16, 1.2), new THREE.MeshBasicMaterial({ map: x.t, toneMapped: false })); m.rotation.y = -s * Math.PI / 2; m.position.set(s * 1.8, 1.55, -4); BU.add(m); busWin.push(x.t); }
// ---------- OFFICE ----------
const OR = TK.room({ wall: '#cfe0f0', wall2: '#bcd2e8', floor: '#7a8a9a', lampI: 9 }); const OF = OR.G; OR.bed.visible = false; OR.desk.visible = false; OR.win.position.x = 2.8;
table(OF, 4.2, 1.3, '#5a3a22', .9, -.3);
const chart = TK.board(512, 360, 2.4, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.lineWidth = 14; g.strokeStyle = '#2a2a3a'; g.strokeRect(7, 7, w - 14, h - 14);
  TK.text(g, 'VENTAS Q3', w / 2, 48, 42, '#2a2a3a'); g.lineWidth = 5; g.beginPath(); g.moveTo(60, 90); g.lineTo(60, 320); g.lineTo(470, 320); g.stroke();
  g.strokeStyle = '#3a7fd8'; g.lineWidth = 10; g.beginPath(); [[70, 300], [140, 280], [210, 290], [280, 250], [350, 262], [440, 240]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  for (let i = 0; i < 6; i++) { g.fillStyle = ['#e8453c', '#ffc23a', '#3fb39b'][i % 3]; g.fillRect(90 + i * 62, 320 - (40 + (i * 37) % 90), 34, 40 + (i * 37) % 90); } });
chart.position.set(-2.4, 2.4, -2.88); OF.add(chart);
// ---------- SHOP ----------
const SR = TK.room({ wall: '#ffb8c8', wall2: '#ffa8bc', floor: '#e8d8c0', lampI: 9 }); const SH = SR.G; SR.bed.visible = false; SR.desk.visible = false; SR.win.visible = false;
for (const [x, z] of [[-2.8, -1.6], [2.6, -1.4]]) { const rack = new THREE.Group(); rack.position.set(x, 0, z); SH.add(rack);
  const bar = L.pmesh(new THREE.CylinderGeometry(.03, .03, 2.2, 8), L.paint('#c8c8d0', 'metal', { metal: .8 })); bar.rotation.z = Math.PI / 2; bar.position.y = 1.9; rack.add(bar);
  for (const sx of [-1.05, 1.05]) { const p = L.pbox(.05, 1.9, .05, '#c8c8d0', 'metal'); p.position.set(sx, .95, 0); rack.add(p); }
  for (let i = 0; i < 7; i++) { const sh = L.rbox(.24, .8, .5, .08, ['#e8453c', '#3a7fd8', '#ffc23a', '#3fb39b', '#7a3ad8', '#ff8a2a', '#ffffff'][(i + (x > 0 ? 3 : 0)) % 7], 'grain'); sh.position.set(-.85 + i * .28, 1.45, 0); sh.rotation.z = Math.sin(i) * .05; rack.add(sh); } }
const counterS = L.rbox(2.4, 1.05, .8, .06, '#8a5634', 'wood'); counterS.position.set(0, .52, -1.9); SH.add(counterS);
const reg = L.rbox(.5, .35, .4, .05, '#2a2a3a', 'metal'); reg.position.set(.6, 1.22, -1.9); SH.add(reg);
const sign = TK.board(512, 200, 2.6, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.lineWidth = 16; g.strokeStyle = '#e8453c'; g.strokeRect(8, 8, w - 16, h - 16); TK.text(g, 'MODA LUNA', w / 2, h / 2 + 6, 86, '#e8453c'); });
sign.position.set(0, 4.1, -2.88); SH.add(sign);
// ---------- RESTAURANT ----------
const RR = TK.room({ wall: '#a8443c', wall2: '#963a34', floor: '#5a3a28', lampI: 4 }); const RE = RR.G; RR.bed.visible = false; RR.desk.visible = false; RR.win.position.x = 0;
{ const { g, t } = RR.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5a4aa8'); gr.addColorStop(1, '#ffa060'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#ffe0a0'; g.beginPath(); g.arc(128, 200, 40, 0, 7); g.fill(); t.needsUpdate = true; }
const rtable = new THREE.Group(); RE.add(rtable); rtable.position.set(0, 0, -.6);
{ const top = L.pmesh(new THREE.CylinderGeometry(.75, .75, .08, 32), L.paint('#ffffff', 'grain', { rough: .5 })); top.position.y = .95; rtable.add(top); const leg = L.pmesh(new THREE.CylinderGeometry(.07, .12, .95, 12), L.paint('#2a2a30', 'metal')); leg.position.y = .47; rtable.add(leg);
  const cand = L.pmesh(new THREE.CylinderGeometry(.04, .04, .28, 10), L.paint('#fff6e0', 'grain')); cand.position.y = 1.13; rtable.add(cand);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(.045, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd060', toneMapped: false })); fl.scale.y = 1.8; fl.position.y = 1.32; rtable.add(fl);
  const cl = new THREE.PointLight('#ffb050', 6, 5, 1.5); cl.position.y = 1.45; rtable.add(cl);
  for (const x of [-.4, .4]) { const gl = L.pmesh(new THREE.CylinderGeometry(.06, .04, .22, 12), L.paint('#d8f0ff', 'grain', { rough: .1 })); gl.position.set(x, 1.1, .15); rtable.add(gl); } }
// ---------- YARD (evening) ----------
const YD = new THREE.Group();
{ const g = L.pmesh(new THREE.PlaneGeometry(200, 200), L.paint('#4f9a3a', 'grass', { scale: .4 }), false); g.rotation.x = -Math.PI / 2; YD.add(g);
  const h = TK.house(8, 6, '#f4dca8', '#c8453c', 0, { h: 3 }); h.position.set(0, 0, -4.5); YD.add(h);
  const porch = L.rbox(3.2, .3, 1.2, .05, '#c89a66', 'wood'); porch.position.set(-.6, .15, -.9); YD.add(porch);
  for (let i = 0; i < 6; i++) { const p = L.rbox(.14, .9, .14, .03, '#f4f0e6', 'wood'); p.position.set(-9 + i * .9, .45, 1.2); YD.add(p); }
  for (const [x, z, s] of [[-6, -2, 1.3], [6.5, -1, 1.5], [-9, -8, 1.6]]) { const t = TK.tree(s, x); t.position.set(x, 0, z); YD.add(t); }
  const bowl = L.pmesh(new THREE.CylinderGeometry(.22, .17, .12, 20), L.paint('#3a7fd8', 'grain')); bowl.position.set(1.6, .06, .4); YD.add(bowl); }
const dogY = Q.dog('#c8873a'); dogY.position.set(1.0, 0, .3); dogY.rotation.y = -.5; YD.add(dogY);
const yLt = new THREE.PointLight('#ffb070', 20, 30, 1.2); yLt.position.set(-6, 6, 8); YD.add(yLt);

// ---------- cast ----------
const yo = new Toon({ shirt: '#ff8a2a', pants: '#2a3a6a', pattern: 'stripes', patternColor: '#ffd8a0', hair: { color: '#2a1a12', style: 'spiky' }, seed: 3 });
const mama = new Toon({ shirt: '#f0a0c0', pants: '#c86a90', hair: { color: '#6a3a1e', style: 'bun' }, h: 1.72, seed: 13 });
const jefe = new Toon({ shirt: '#e8e8f0', pants: '#2a2a3a', tie: '#e8453c', hair: { color: '#8a8a8a', style: 'side' }, beard: '#8a8a8a', build: 'stout', glasses: true, seed: 21 });
const emp = [new Toon({ shirt: '#3fb39b', pants: '#2a3a4a', tie: '#1a4a40', hair: { color: '#3a2214', style: 'bowl' }, seed: 31 }), new Toon({ shirt: '#ffc23a', pants: '#4a3a2a', hair: { color: '#1a1410', style: 'bun' }, h: 1.7, seed: 32 }), new Toon({ shirt: '#7a8ad8', pants: '#2a2a3a', tie: '#1a1a3a', glasses: true, hair: { color: '#6a4a2a', style: 'side' }, seed: 33 })];
const vend = new Toon({ shirt: '#e8453c', pants: '#2a2a3a', hair: { color: '#2a1a12', style: 'bun' }, h: 1.7, seed: 41 });
const novio = new Toon({ shirt: '#2a3a6a', pants: '#1a1a2a', tie: '#e8453c', hair: { color: '#2a1a12', style: 'side' }, seed: 51 });
const novia = new Toon({ shirt: '#ff5a7a', pants: '#8a2a4a', hair: { color: '#5a3a1a', style: 'bun' }, h: 1.7, seed: 52 });
const pas = Array.from({ length: 10 }, (_, i) => new Toon({ shirt: ['#3fb39b', '#e8453c', '#7a3ad8', '#ffc23a', '#3a7fd8', '#ff8a2a', '#9ad0a8', '#c86a90', '#5a9a70', '#e8b040'][i], pants: '#2a2f3a', hat: [null, 'cap', null, 'beanie', null, null, 'flatcap', null, 'cap', null][i], hatColor: ['#3a5aa8', '#1a2440', '#e8453c'][i % 3], hair: { color: ['#2a1a12', '#6a3a1e', '#1a1410', '#8a5a2a'][i % 4], style: ['side', 'bowl', 'bun', 'spiky'][i % 4] }, h: 1.7 + (i % 3) * .05, build: i === 6 ? 'stout' : 'adult', seed: 60 + i }));
const cast = [yo, mama, jefe, ...emp, vend, novio, novia, ...pas];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
const hd = Q.headTop;

const ENV = {
  day: { skyTop: '#3a8ae8', skyBot: '#d8eeff', fog: ['#d8eeff', 60, 260], hemiSky: '#d0e6ff', hemiGround: '#7a6a50', hemiI: 1.2, sunI: 2.4, sunDir: [-.5, 1, .7], exposure: 1.12, tint: '#ffffff' },
  indoor: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff0dc', hemiGround: '#6a5040', hemiI: 1.15, sunI: 1.4, sunColor: '#fff2dd', sunDir: [.4, .9, .9], exposure: 1.15, tint: '#fff8f0' },
  warm: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffc8a0', hemiGround: '#4a2a20', hemiI: .95, sunI: 1.0, sunColor: '#ffb070', sunDir: [.4, .9, .9], exposure: 1.12, tint: '#ffe8d8' },
  dusk: { skyTop: '#4a4aa8', skyBot: '#ffb070', fog: ['#e8a080', 40, 200], hemiSky: '#ffd0b0', hemiGround: '#4a3a3a', hemiI: 1.1, sunI: 2.0, sunColor: '#ffb070', sunDir: [-.8, .4, .8], exposure: 1.15, tint: '#fff0e0' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};

// ===================== SHOTS =====================
// 0 — hook: on the street, your thought bubble glows and everybody turns to stare at you
const C1 = CUT(1), tPie = T(0, 'piensas?'), tEsc = T(0, 'escuchar');
S(0, C1, 'ST', 'day', (t, lt) => {
  only(ST, yo, pas[0], pas[1], pas[2], pas[3]); const turn = t > tEsc;
  yo.set(0, .25, -5); yo.draw({ face: t > tPie ? 'terror' : 'think', facing: 1, look: [0, -.4], armL: [20, 10], armR: [-20, -10], blink: bl(t, 1), sticker: t > tPie ? 'sweat' : null, stickerK: 1.3, t });
  [[pas[0], -1.4, -4.4, 1], [pas[1], 1.5, -4.6, -1], [pas[2], -.8, -6.6, 1], [pas[3], 1.1, -6.8, -1]].forEach(([c, x, z, f], i) => { c.set(x, .25, z); c.draw({ face: turn ? (i % 2 ? 'shock' : 'suspicious') : 'neutral', facing: turn ? f : -f, look: [turn ? .8 : -.5, -.2], ...(turn ? { armL: [10, 10], armR: [-10, -10] } : E.walkPose(t + i * .3, 1, .6)), t }); });
  const k = easeOut(0, C1, lt); E.cam(v3(lerp(.5, .2, k), lerp(1.7, 1.55, k), lerp(-.4, -1.4, k)), v3(0, 1.25, -5.4), 46, lerp(-3, 0, k)); lens = { focus: 5.2, blur: 7 };
  fx = (t) => { TK.title(t, ['¿Y SI TODOS', 'PUDIERAN LEER', 'TU MENTE?'], C1 - .1, ['#ffffff', '#ffffff', '#ffd23f'], 250, 104);
    const [x, y] = hd(yo, .1); if (t > tEsc) Q.thinkText('¡¿QUÉ?!', x + 40, y - 170, 70, tEsc, t, { from: [x, y], loud: true }); E.vignette(.4); };
}, { hard: true });
// 1-2 — "Siete de la mañana. Tu mamá te pregunta si te gustó el desayuno." the kitchen table, a grey lump on your plate
const C3 = CUT(3), tGus = T(2, 'gustó'), tDes = T(2, 'desayuno.');
S(C1, C3, 'KI', 'indoor', (t, lt) => {
  only(KI, yo, mama);
  mama.set(-.8, 0, -1.25); mama.draw({ face: 'happy', facing: 1, look: [.8, 0], armL: [60, 40], armR: [-20, -10], talk: talk(t, SEG(2), T(2, 'desayuno.') + .3), t });
  yo.set(.75, 0, -1.25); yo.draw({ face: t > tDes ? 'suspicious' : 'neutral', facing: -1, look: [-.6, .6], armL: [20, 30], armR: [-50, -60], blink: bl(t, 3), t });
  const k = easeOut(0, C3 - C1, lt); E.cam(v3(lerp(.3, 0, k), lerp(1.9, 1.75, k), lerp(4.6, 3.8, k)), v3(0, 1.1, -1), 44, 0); lens = { focus: 4.8, blur: 7 };
  fx = (t) => { Q.timeCard('7:00 AM', C1 + .05, t, { h: 7 }); const [mx, my] = hd(mama); if (t > tGus - .3) X.speech('¿TE GUSTÓ\nEL DESAYUNO?', mx + 60, my - 180, 58, tGus - .3, t, { tail: -1 }); E.vignette(.35); };
}, { hard: true });
// 3 — "Dices «riquísimo»…" close on you: a huge fake grin, thumbs up
const C4 = CUT(4), tRiq = T(3, '«riquísimo»…');
S(C3, C4, 'KI', 'indoor', (t, lt) => {
  only(KI, yo, mama); mama.set(-.8, 0, -1.25); mama.draw({ face: 'happy', facing: 1, look: [.8, 0], t });
  yo.set(.75, 0, -1.25); yo.draw({ face: 'grin', facing: -1, look: [-.6, 0], armL: [20, 30], armR: [-150, -30], mouthOpen: 1, talk: talk(t, tRiq, tRiq + .5), sticker: 'sparkle', stickerK: 1, t });
  E.cam(v3(lerp(1.5, 1.3, lt), 1.7, lerp(2.4, 2.1, lt)), v3(.75, 1.5, -1.25), 40, 2); lens = { focus: 3.4, blur: 12 };
  fx = (t) => { const [x, y] = hd(yo); X.speech('¡RIQUÍSIMO!', x - 150, y - 140, 82, tRiq - .05, t, { tail: 1 }); E.vignette(.4); };
});
// 4 — "…pero todos escuchan: «sabe a cartón»." the thought bubble booms; mum's smile freezes
const C5 = CUT(5), tCar = T(4, 'cartón».'), tSab = T(4, '«sabe');
S(C4, C5, 'KI', 'indoor', (t, lt) => {
  only(KI, yo, mama); const heard = t > tSab;
  mama.set(-.8, 0, -1.25); mama.draw({ face: heard ? (t > tCar + .3 ? 'furious' : 'shock') : 'happy', facing: 1, look: [.8, 0], armL: heard ? [130, 30] : [20, 10], armR: [-20, -10], sticker: t > tCar + .3 ? 'steam' : null, stickerK: 1.2, t });
  yo.set(.75, 0, -1.25); yo.draw({ face: heard ? 'terror' : 'grin', facing: -1, look: [-.6, 0], armL: [20, 30], armR: heard ? [-170, -20] : [-150, -30], sticker: heard ? 'sweat' : null, stickerK: 1.4, t });
  E.cam(v3(0, 1.7, lerp(4.2, 3.6, easeOut(0, C5 - C4, lt))), v3(0, 1.15, -1.2), 44, shake(t, tSab, .25, .4)); lens = { focus: 4.6, blur: 6 };
  fx = (t) => { const [x, y] = hd(yo); Q.thinkText('SABE A\nCARTÓN', x + 10, y - 230, 74, tSab - .1, t, { from: [x, y], loud: true }); E.vignette(.4); };
}, { hard: true });
// 5 — "Primer castigo del día." you, at the sink, a tower of dirty plates
const C6 = CUT(6), tCas = T(5, 'castigo');
S(C5, C6, 'KI', 'indoor', (t, lt) => {
  only(KI, yo); yo.set(-3.4, 0, -1.4); yo.draw({ back: false, face: 'crying', facing: -1, look: [-.4, -.4], armL: [80 + Math.sin(t * 14) * 15, 60], armR: [-60 - Math.sin(t * 14) * 15, -60], sticker: 'tear', stickerK: 1, t });
  E.cam(v3(lerp(-2.0, -2.3, lt), lerp(2.2, 2.0, lt), lerp(2.4, 2.0, lt)), v3(-3.3, 1.5, -2), 46, -3); lens = { focus: 2.8, blur: 9 };
  fx = (t) => { if (t > tCas - .05) TK.stamp('¡CASTIGADO!', W / 2, 340, 112, tCas - .05, t, -.08, '#e8453c'); E.vignette(.45); };
}, { hard: true });
// 6-7 — "Ocho de la mañana. En el bus nadie habla, pero el ruido es insoportable:" a silent bus… then the din
const C8 = CUT(8), tHab = T(7, 'habla,'), tRui = T(7, 'ruido'), tIns = T(7, 'insoportable:');
const busSeats = [[-1.05, -.2], [1.05, -.2], [-1.05, -1.5], [1.05, -1.5], [-1.05, -2.8], [1.05, -2.8], [-1.05, -4.1], [1.05, -4.1], [-1.05, -5.4], [1.05, -5.4]];
const seatPas = (t, noisy) => pas.forEach((c, i) => { const [x, z] = busSeats[i]; c.set(x, .1, z + .05); c.draw({ face: noisy ? ['bored', 'sleep', 'suspicious', 'puffed', 'think'][i % 5] : (i % 3 ? 'neutral' : 'bored'), facing: x < 0 ? 1 : -1, look: [x < 0 ? .3 : -.3, 0], blink: bl(t, i), armL: [10, 10], armR: [-10, -10], t }); });
const busMove = (t) => { for (const tx of busWin) tx.offset.x = (t * .25) % 1; };
S(C6, C8, 'BU', 'indoor', (t, lt) => {
  only(BU, yo, ...pas); busMove(t); const noisy = t > tRui;
  seatPas(t, noisy);
  yo.set(.35, 0, 1.6); yo.draw({ back: !noisy, face: noisy ? 'strain' : 'neutral', facing: -1, look: [-.3, 0], armL: noisy ? [150, 70] : [10, 10], armR: noisy ? [-150, -70] : [-160, -10], sticker: t > tIns ? 'vein' : null, stickerK: 1.2, t });
  const k = easeOut(0, C8 - C6, lt); E.cam(v3(lerp(.1, 0, k), lerp(2.2, 2.05, k), lerp(5.6, 4.8, k)), v3(0, 1.45, -2), 48, Math.sin(t * 1.3) * 1.5 + (noisy ? shake(t, tRui, .3, .8) : 0)); lens = { focus: 3.6, blur: 5 };
  fx = (t) => { Q.timeCard('8:00 AM', C6 + .05, t, { h: 8 }); if (t > tHab - .1 && t < tRui) F.pill('SILENCIO…', W / 2, 520, 70, '#3a3a5a', tHab - .1, t);
    if (noisy) { const ic = ['food', 'sleep', 'gossip', 'money', 'food', 'sleep', 'heart', 'gossip', 'food', 'sleep']; pas.forEach((c, i) => { const [x, y] = hd(c, .15); Q.thinkIcon(ic[i], x, y - 60, .55 + (i < 2 ? .25 : 0), tRui + i * .06, t); }); Q.soundRings(W / 2, 760, t, .7 * ss(tRui, tRui + .3, t), { r: 420, col: '#ffd23f', full: true }); }
    E.vignette(.4); };
}, { hard: true });
// 8 — "cuarenta cabezas pensando en comida, en sueño y en el chisme del vecino." along the rows, the bubbles take over
const C9 = CUT(9), tCua = T(8, 'cuarenta'), tCom = T(8, 'comida,'), tSue = T(8, 'sueño'), tChi = T(8, 'chisme');
S(C8, C9, 'BU', 'indoor', (t, lt) => {
  only(BU, ...pas); busMove(t); seatPas(t, true);
  const k = easeIn(0, C9 - C8, lt); E.cam(v3(lerp(-.4, .3, k), 2.05, lerp(1.4, -2.2, k)), v3(lerp(-.2, .2, k), 1.6, lerp(-3, -6, k)), 48, lerp(-4, 3, k) + Math.sin(t * 1.3)); lens = { focus: 3, blur: 4 };
  fx = (t) => { const ic = (i) => t > tChi ? 'gossip' : t > tSue ? 'sleep' : 'food';
    pas.forEach((c, i) => { const [x, y] = hd(c, .15); if (x > -100 && x < W + 100) Q.thinkIcon(ic(i), x, y - 60, .75, C8 + i * .05, t); });
    F.pill('40 CABEZAS', W / 2, 330, 86, '#e8453c', tCua, t); Q.soundRings(W / 2, 900, t, .5, { r: 520, full: true }); E.vignette(.4); };
});
// 9-10 — "Diez de la mañana. Tu jefe da una reunión." the conference room, the chart, three faces
const C11 = CUT(11), tReu = T(10, 'reunión.');
const empPos = [[-.1, -1.05], [.95, -1.05], [2.0, -1.05]];
const drawEmp = (t, face, o = {}) => emp.forEach((c, i) => { const [x, z] = empPos[i]; c.set(x, 0, z); c.draw(Object.assign({ face, facing: -1, look: [-.8, 0], armL: [20, 30], armR: [-20, -30], blink: bl(t, i + 2), t }, o)); });
S(C9, C11, 'OF', 'indoor', (t, lt) => {
  only(OF, jefe, ...emp); jefe.set(-2.4, 0, -1.9); jefe.draw({ face: 'happy', facing: 1, look: [.8, 0], armL: [120 + Math.sin(t * 5) * 20, 20], armR: [-30, -20], talk: talk(t, SEG(10), C11), t });
  drawEmp(t, 'neutral');
  const k = easeOut(0, C11 - C9, lt); E.cam(v3(lerp(1.4, 1.0, k), lerp(2.0, 1.9, k), lerp(4.6, 4.0, k)), v3(-.3, 1.25, -1.6), 48, 0); lens = { focus: 5, blur: 5 };
  fx = (t) => { Q.timeCard('10:00 AM', C9 + .05, t, { h: 10 }); if (t > tReu - .05) F.pill('REUNIÓN', W / 2, 520, 72, '#3a7fd8', tReu - .05, t); E.vignette(.35); };
}, { hard: true });
// 11 — "Todos sonríen…" the three employees, big polite grins
const C12 = CUT(12);
S(C11, C12, 'OF', 'indoor', (t, lt) => {
  only(OF, ...emp); drawEmp(t, 'grin', { mouthOpen: .3 });
  E.cam(v3(lerp(1.1, .9, lt), 1.55, lerp(2.9, 2.6, lt)), v3(.95, 1.25, -1.05), 44, 0); lens = { focus: 4, blur: 8 };
  fx = (t) => { emp.forEach((c, i) => { const [x, y] = hd(c); F.spark(x + 70, y + 40, 30, 1 - ss(C11 + .3 + i * .1, C11 + .6 + i * .1, t)); }); E.vignette(.35); };
});
// 12 — "y todos piensan: «qué aburrido»." three thought bubbles, all at once, all audible
const C13 = CUT(13), tAbu = T(12, '«qué');
S(C12, C13, 'OF', 'indoor', (t, lt) => {
  only(OF, ...emp); drawEmp(t, t > tAbu ? 'bored' : 'grin', { mouthOpen: .3 });
  E.cam(v3(.9, 1.6, lerp(3.4, 3.7, lt)), v3(.95, 1.45, -1.05), 46, 0); lens = { focus: 4.5, blur: 7 };
  fx = (t) => { emp.forEach((c, i) => { const [x, y] = hd(c); Q.thinkText('QUÉ\nABURRIDO', x, y - 190 - (i % 2) * 120, 50, tAbu - .1 + i * .08, t, { from: [x, y], loud: i === 1 }); }); E.vignette(.35); };
}, { hard: true });
// 13 — "Él lo escucha." the boss freezes mid-sentence
const C14 = CUT(14), tEsc2 = T(13, 'escucha.');
S(C13, C14, 'OF', 'indoor', (t, lt) => {
  only(OF, jefe); jefe.set(-2.4, 0, -1.9); jefe.draw({ face: 'shock', facing: 1, look: [.8, -.2], armL: [120, 20], armR: [-30, -20], mouthOpen: .6, sticker: 'exclaim', stickerK: backOut(tEsc2 - .1, tEsc2 + .1, t), t });
  E.cam(v3(lerp(-1.6, -1.75, lt), 1.85, lerp(.6, .2, lt)), v3(-2.4, 1.6, -1.9), 40, shake(t, C13 + .05, .2, .3) - 3); lens = { focus: 2.4, blur: 12 };
  fx = (t) => { Q.soundRings(W - 60, 700, t, .8, { r: 200 }); E.vignette(.5); };
}, { hard: true });
// 14 — "Y él también piensa lo mismo." his own bubble: QUÉ ABURRIDO; the whole room sags, bored together
const C15 = CUT(15), tMis = T(14, 'mismo.');
S(C14, C15, 'OF', 'indoor', (t, lt) => {
  only(OF, jefe, ...emp); jefe.set(-2.4, 0, -1.9); jefe.draw({ face: 'bored', facing: 1, look: [.6, .2], armL: [30, 10], armR: [-30, -10], lean: 6, t });
  drawEmp(t, t > tMis ? 'content' : 'bored', { lean: 6 });
  E.cam(v3(.5, 1.9, lerp(4.4, 4.8, lt)), v3(-.4, 1.25, -1.5), 48, 0); lens = { focus: 5.5, blur: 4 };
  fx = (t) => { const [x, y] = hd(jefe); Q.thinkText('QUÉ\nABURRIDO', x + 40, y - 200, 56, SEG(14) + .3, t, { from: [x, y], loud: true }); if (t > tMis) F.pill('TODOS DE ACUERDO', W / 2, 330, 66, '#3fb39b', tMis, t); E.vignette(.35); };
});
// 15-16 — "Una de la tarde. Las tiendas quiebran: ya nadie puede decir «solo estoy mirando»."
const C17 = CUT(17), tQui = T(16, 'quiebran:'), tSol = T(16, '«solo'), tMir = T(16, 'mirando».');
S(C15, C17, 'SH', 'indoor', (t, lt) => {
  only(SH, yo, vend); vend.set(-.4, 0, -2.4); vend.draw({ face: t > tMir ? 'crying' : 'happy', facing: 1, look: [.6, 0], armL: [60, 30], armR: [-20, -10], sticker: t > tMir ? 'tear' : null, t });
  yo.set(1.1, 0, -.4); yo.draw({ face: t > tMir ? 'cheeky' : 'smile', facing: -1, look: [-.7, 0], armL: [20, 10], armR: [-20, -10], talk: talk(t, tSol, tMir + .3), t });
  const k = easeOut(0, C17 - C15, lt); E.cam(v3(lerp(1.0, .7, k), 1.7, lerp(4.4, 3.7, k)), v3(.3, 1.15, -1.4), 46, 0); lens = { focus: 4.5, blur: 6 };
  fx = (t) => { Q.timeCard('1:00 PM', C15 + .05, t, { h: 1 }); if (t > tQui - .05 && t < tSol - .1) TK.stamp('QUIEBRA', W / 2, 560, 130, tQui - .05, t, -.1, '#e8453c');
    const [x, y] = hd(yo); if (t > tSol - .2) { X.speech('SOLO ESTOY\nMIRANDO…', x - 230, y - 120, 52, tSol - .2, t, { tail: 1 }); Q.thinkText('NI LOCO\nCOMPRO', x + 20, y - 400, 58, tSol + .25, t, { from: [x + 40, y - 20], loud: true }); }
    E.vignette(.35); };
}, { hard: true });
// 17-18 — "Seis de la tarde. Las primeras citas duran tres segundos." a candlelit table; she reads his mind and walks out
const C19 = CUT(19), tCit = T(18, 'citas'), tTre = T(18, 'tres'), tSeg = T(18, 'segundos.');
S(C17, C19, 'RE', 'warm', (t, lt) => {
  only(RE, novio, novia); const left = easeIn(tSeg, C19, t);
  novio.set(-.75, 0, -.6); novio.draw({ face: t > tSeg ? 'crying' : 'smug', facing: 1, look: [.8, 0], armL: [40, 40], armR: [-20, -10], t });
  novia.set(lerp(.75, 3.2, left), 0, -.6); novia.draw(Object.assign(left > 0 ? E.walkPose(t, 1.6, 1) : {}, { face: t > tTre ? 'furious' : 'suspicious', facing: left > 0 ? 1 : -1, look: [-.8, 0], sticker: t > tTre ? 'steam' : null, t }));
  const k = easeOut(0, C19 - C17, lt); E.cam(v3(0, 1.7, lerp(3.9, 3.4, k)), v3(0, 1.1, -.6), 44, 0); lens = { focus: 4.4, blur: 7 };
  fx = (t) => { Q.timeCard('6:00 PM', C17 + .05, t, { h: 6, bg: '#5a2a4a' }); const [x, y] = hd(novio); if (t > tCit - .3 && t < tSeg + .1) Q.thinkText('¿SE IRÁ A\nPAGAR ELLA?', 330, 600, 50, tCit - .3, t, { from: [x, y], loud: true, until: tSeg });
    Q.stopwatch(W - 190, 540, 90, '3 s', clamp((t - tCit) / (tSeg - tCit + .2)), tCit, t); E.vignette(.45); };
}, { hard: true });
// 19 — "Pero las parejas que siguen juntas… se aman de verdad." another couple: two heart bubbles, the same thought
const C20 = CUT(20), tAma = T(19, 'aman'), tVer = T(19, 'verdad.');
S(C19, C20, 'RE', 'warm', (t, lt) => {
  only(RE, pas[5], pas[2]); const yo2 = pas[5], ella = pas[2];
  yo2.set(-.75, 0, -.6); yo2.draw({ face: t > tAma ? 'love' : 'content', facing: 1, look: [.8, 0], armL: [70, 40], armR: [-20, -10], sticker: t > tAma ? 'hearts' : null, stickerK: 1.2, t });
  ella.set(.75, 0, -.6); ella.draw({ face: t > tAma ? 'love' : 'blissful', facing: -1, look: [-.8, 0], armL: [70, 40], armR: [-20, -10], sticker: t > tAma ? 'hearts' : null, stickerK: 1.2, t });
  const k = easeOut(0, C20 - C19, lt); E.cam(v3(0, lerp(1.6, 1.7, k), lerp(3.4, 2.9, k)), v3(0, 1.2, -.6), 42, 0); lens = { focus: 3.4, blur: 9 };
  fx = (t) => { const [x1, y1] = hd(pas[5]), [x2, y2] = hd(pas[2]); Q.thinkIcon('heart', x1 - 40, y1 - 150, 1.1, SEG(19) + .2, t); Q.thinkIcon('heart', x2 + 40, y2 - 150, 1.1, SEG(19) + .35, t);
    if (t > tVer - .05) F.pill('AMOR DE VERDAD', W / 2, 330, 72, '#ff4a6a', tVer - .05, t); E.vignette(.45); };
}, { hard: true });
// 20 — "El único que tiene un día tranquilo es tu perro." the yard at sunset: you collapse on the porch, the dog wags
const C21 = CUT(21), tPer = T(20, 'perro.'), tTra = T(20, 'tranquilo');
S(C20, C21, 'YD', 'dusk', (t, lt) => {
  only(YD, yo); dogY.userData.anim(t, { wag: 1, look: -.15 }); X.lie(yo, true, Math.PI / 2);
  yo.set(-.6, .5, -.9); yo.draw({ rot: -90, face: 'dizzy', facing: 1, look: [.5, 0], armL: [160, 20], armR: [-160, -20], legL: [10, 0], legR: [-10, 0], sticker: 'sweat', stickerK: 1, t });
  const k = easeOut(0, C21 - C20, lt); E.cam(v3(lerp(.6, .3, k), lerp(1.8, 1.6, k), lerp(6.8, 5.8, k)), v3(0, .9, -.3), 44, 0); lens = { focus: 4.5, blur: 7 };
  fx = (t) => { if (t > tTra) F.pill('DÍA TRANQUILO', W / 2, 330, 76, '#3fb39b', tTra, t); E.vignette(.35); };
}, { hard: true });
// 21 — "Siempre ha pensado lo mismo: «comida, comida, te quiero»." close on the dog, three little bubbles
const tC1 = T(21, '«comida,'), tTe = T(21, 'te'), tQ = T(21, 'quiero».');
S(C21, END, 'YD', 'dusk', (t, lt) => {
  only(YD); dogY.userData.anim(t, { wag: t > tTe ? 2 : 1, look: -.1, turn: Math.sin(t * 1.5) * .1, blink: bl(t, 5) });
  const k = easeOut(0, END - C21, lt); E.cam(v3(lerp(2.0, 1.7, k), lerp(1.2, 1.1, k), lerp(4.6, 4.0, k)), v3(1.0, .75, .3), 42, 0); lens = { focus: 2.2, blur: 11 };
  fx = (t) => { const [x, y] = TK.toScreen(1.0, 1.7, .5);
    const c2 = WD.filter(w => w.seg === 21 && /comida/.test(w.w))[1].s;
    Q.thinkText('¡COMIDA!', 290, 420, 66, tC1 - .05, t, { from: [x, y], loud: true, until: tTe - .1 });
    Q.thinkText('¡COMIDA!', W - 290, 640, 66, c2 - .05, t, { from: [x, y], loud: true, until: tTe - .1 });
    if (t > tTe - .05) { Q.thinkText('TE QUIERO', W / 2, 420, 96, tTe - .05, t, { from: [x, y], loud: true, bg: '#ffe0ea', col: '#e8264a' }); }
    TK.blackout(ss(END - .4, END, t)); E.vignette(.35); };
}, { hard: true });

E.run({
  duration: END, sets: { ST, KI, BU, OF, SH, RE, YD }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, 0), 24); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.2, push: .05, kick: .14 }, xfade: 4 / 30,
});
