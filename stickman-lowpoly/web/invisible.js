// EL EMPLEADO INVISIBLE — guion del usuario (historia con giro, 2026-12-19), cartoon 3D, cuerpo v2 con ropa variada,
// cámara y grado RicksClips medidos (encuadre keep), narrador Jorge, 60 fps. Escenarios: la avenida de rascacielos el
// lunes, la oficina abierta (el escritorio junto al baño, la máquina de café, la mesa del almuerzo), la reunión, la
// puerta que se abre y el traje. «El chico del café» es el muchacho de la cafetería, el único que lo saludaba.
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
const { T, CUT, SEG, SEGE, END, WD } = await K.timing('invisible');

// ---------- glass-tower avenue ----------
const CT = TK.city({ kind: 'rascacielos', seed: 9 }); const CI = CT.G; const SY = .25, SW = -5.8;
// ---------- open-plan office ----------
const RO = TK.room({ wall: '#e4ebf2', wall2: '#d6e0ea', floor: '#8a93a0', door: '#3a4a6a', lampI: 7 }); const OF = RO.G; RO.bed.visible = false; RO.desk.visible = false;
{ const { g, t } = RO.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#3a8ae8'); gr.addColorStop(1, '#d8eeff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  E.srand(3); for (let i = 0; i < 9; i++) { const x = i * 30 - 5, h = E.rr(90, 220); g.fillStyle = ['#5a7aa8', '#7a9ac8', '#4a6a98'][i % 3]; g.fillRect(x, 256 - h, 26, h); g.fillStyle = 'rgba(255,255,255,.5)'; for (let y = 256 - h + 8; y < 250; y += 14) g.fillRect(x + 5, y, 16, 5); } t.needsUpdate = true; }
RO.win.scale.set(1.6, 1.3, 1); RO.win.position.x = -2.2;
const logo = TK.board(512, 140, 2.4, (g, w, h) => { g.fillStyle = '#16365e'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(70, 70, 42, 0, 7); g.fill(); TK.text(g, 'GRUPO ALTO', 300, 74, 70, '#ffffff'); }); logo.position.set(1.4, 4.3, -2.86); OF.add(logo);
function desk(x, z, ry = 0, col = '#e8e4dc') { const d = new THREE.Group(); const top = L.rbox(1.6, .07, .8, .02, col, 'wood'); top.position.y = .75; d.add(top);
  for (const sx of [-.72, .72]) { const l = L.pbox(.06, .74, .7, '#6a6e78', 'metal'); l.position.set(sx, .37, 0); d.add(l); }
  const m = L.rbox(.62, .4, .04, .02, '#22252c', 'metal'); m.position.set(0, 1.08, -.22); d.add(m); const sc = L.pbox(.56, .34, .01, '#3ad1ff', 'grain', { rough: .1 }); sc.position.set(0, 1.08, -.195); d.add(sc);
  const st = L.pbox(.05, .2, .05, '#22252c', 'metal'); st.position.set(0, .86, -.22); d.add(st); const kb = L.pbox(.42, .02, .14, '#2a2c34', 'grain'); kb.position.set(0, .795, .05); d.add(kb);
  d.position.set(x, 0, z); d.rotation.y = ry; OF.add(d); return d; }
const desks = [[-3.4, -1.4], [-1.4, -1.4], [-3.4, .9], [-1.4, .9], [.6, .9]].map(([x, z]) => desk(x, z));
const myDesk = desk(3.0, -1.5, 0, '#c8b8a0'); // the worst desk, next to the toilet
const wc = new THREE.Group(); wc.position.set(4.3, 0, -2.86); OF.add(wc);
{ const f = L.pbox(1.2, 2.4, .06, '#f4f0e8', 'wood'); f.position.y = 1.2; wc.add(f); const lf = L.pbox(1.0, 2.2, .08, '#8a9aa8', 'wood'); lf.position.set(0, 1.1, .04); wc.add(lf);
  const sg = TK.board(256, 128, .7, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(4, 4, w - 8, h - 8); TK.text(g, 'BAÑO', w / 2, h / 2 + 4, 60, '#1f4fa8'); }); sg.position.set(0, 2.65, .06); wc.add(sg); }
const plant = TK.bush(.6, 5); plant.position.set(-4.4, .5, 2.4); OF.add(plant);
const coffee = new THREE.Group(); coffee.position.set(-4.5, 0, -1.6); OF.add(coffee);
{ const tb = L.rbox(1.0, .9, .7, .04, '#8a5a34', 'wood'); tb.position.y = .45; coffee.add(tb); const mc = L.rbox(.5, .6, .4, .06, '#2a2c34', 'metal'); mc.position.set(0, 1.2, -.05); coffee.add(mc);
  const lt = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff4a3a', toneMapped: false })); lt.position.set(.15, 1.35, .16); coffee.add(lt); }
const lunch = new THREE.Group(); lunch.position.set(-1.4, 0, 3.4); OF.add(lunch);
{ const top = L.rbox(2.6, .08, 1.1, .04, '#f4f0e6', 'wood'); top.position.y = .74; lunch.add(top); for (const x of [-1.1, 1.1]) { const l = L.pbox(.08, .74, .9, '#6a6e78', 'metal'); l.position.set(x, .37, 0); lunch.add(l); }
  for (let i = 0; i < 4; i++) { const p = L.pmesh(new THREE.CylinderGeometry(.16, .16, .03, 16), L.paint('#ffffff', 'grain')); p.position.set(-.9 + i * .6, .8, (i % 2) * .2 - .1); lunch.add(p); } }
const openDoor = (k) => { const a = k * 1.45; RO.leaf.rotation.y = -a; RO.leaf.position.set(.575 - .575 * Math.cos(a), 1.15, .05 - .575 * Math.sin(a)); };
const doorLt = new THREE.PointLight('#fff4d8', 0, 8, 1.2); doorLt.position.set(4.2, 2, 1.2); OF.add(doorLt);

// ---------- cast ----------
const LK = castLooks('invisible', [{ g: 'm', hat: 0, outfit: 'tee', style: 'curtain' }, { g: 'm', hat: 0, outfit: 'suit', style: 'slick' }, { g: 'f', hat: 0, outfit: 'dress' }, { g: 'm', hat: 0, outfit: 'polo' }, { g: 'f', hat: 0, outfit: 'sweater' }, { g: 'm', hat: 1, hatKind: 'backcap', outfit: 'apron' }]);
const nuevo = new Toon({ shirt: '#9aa8b4', pants: '#4a5a7a', ...LK[0], print: 'stripe', printCol: '#c8d0d8', backpack: '#7a6a4a', h: 1.76, seed: 81 });
const dueno = new Toon({ shirt: '#f4f1ea', pants: '#1a2440', hair: LK[0].hair, outfit: 'suit', outfitColor: '#1a2440', tie: '#a8262c', h: 1.76, seed: 81 });
const gerente = new Toon({ shirt: '#f4f1ea', pants: '#5a3a2a', ...LK[1], outfitColor: '#7a4a2a', beard: LK[1].hair.color, h: 1.84, seed: 83 });
const ana = new Toon({ shirt: '#c84a8a', pants: '#2a2a34', ...LK[2], outfitColor: '#c84a8a', h: 1.66, seed: 85 });
const leo = new Toon({ shirt: '#3fb39b', pants: '#2a2f3a', ...LK[3], h: 1.8, seed: 87 });
const sara = new Toon({ shirt: '#ffb03a', pants: '#3a3a4a', ...LK[4], h: 1.68, seed: 89 });
const cafe = new Toon({ shirt: '#e8453c', pants: '#2a2f3a', ...LK[5], outfitColor: '#5a3a24', h: 1.72, seed: 91 });
const cafeG = new Toon({ shirt: '#f4f1ea', pants: '#2a2f3a', hair: LK[5].hair, outfit: 'suit', outfitColor: '#3a5a3a', h: 1.72, seed: 91 });
const cast = [nuevo, dueno, gerente, ana, leo, sara, cafe, cafeG];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const SIT = { legL: [85, -10], legR: [80, -10] };
const typing = (t, i = 0) => ({ armL: [70 + Math.sin(t * 30 + i) * 8, 70], armR: [-70 - Math.sin(t * 30 + i + 1) * 8, -70] });
const cupHand = (n = 1) => (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x, y - 20); g.lineWidth = 5; g.strokeStyle = INK;
  if (n > 1) { g.fillStyle = '#8a5a34'; g.fillRect(-70, 10, 140, 12); g.strokeRect(-70, 10, 140, 12); for (let i = 0; i < n; i++) { g.fillStyle = '#ffffff'; g.fillRect(-62 + i * 27, -22, 20, 32); g.strokeRect(-62 + i * 27, -22, 20, 32); g.fillStyle = '#8a4a24'; g.fillRect(-62 + i * 27, -14, 20, 8); } }
  else { g.fillStyle = '#ffffff'; g.fillRect(-14, -24, 28, 38); g.strokeRect(-14, -24, 28, 38); g.fillStyle = '#8a4a24'; g.fillRect(-14, -14, 28, 9); } g.restore(); };
const padHand = (open = 0) => (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x, y - 24); g.rotate(-.1); g.lineWidth = 5; g.strokeStyle = INK; g.fillStyle = '#2a2a34'; g.fillRect(-22, -32, 44, 58); g.strokeRect(-22, -32, 44, 58);
  if (open) { g.fillStyle = '#fbf6e8'; g.fillRect(-18, -28, 36, 50); g.strokeStyle = '#2a2a6a'; g.lineWidth = 2.5; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-12, -20 + i * 11); g.lineTo(12, -20 + i * 11); g.stroke(); } } g.restore(); };
// notebook 2D (screen space), lines handwritten one by one
function libreta(x, y, s, lines, w, a = 1, rot = -.04) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * a, s * a);
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.fillStyle = '#2a2a34'; E.roundRect(-280, -330, 560, 660, 22); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#fbf6e8'; E.roundRect(-255, -305, 510, 610, 12); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = '#a8c8e8'; ctx.lineWidth = 3; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-235, -200 + i * 62); ctx.lineTo(235, -200 + i * 62); ctx.stroke(); }
  ctx.strokeStyle = '#e8a0a0'; ctx.beginPath(); ctx.moveTo(-190, -305); ctx.lineTo(-190, 305); ctx.stroke();
  const tot = lines.reduce((s, l) => s + l.length, 0); let acc = 0; lines.forEach((ln, i) => { const kk = clamp((w * tot - acc) / ln.length); acc += ln.length; X.hand(ctx, ln, -170, -228 + i * 62, 40, kk, i % 2 ? '#a8262c' : '#2a2a6a', 'left'); });
  ctx.restore(); }
const NOTES = ['Lunes: escritorio del baño', 'Nadie saluda', 'Café × 6 (nadie da gracias)', 'Burlas en el almuerzo', 'Gerente: grita en público', 'Solo Mateo me saludó ☺', 'Mateo: amable con todos'];

const ENV = {
  calle: { ...CT.env, skyTop: '#2a78d8', skyBot: '#e8f2ff', fog: ['#dceaf8', 70, 300], sunI: 2.4, sunDir: [-.6, 1, .7], exposure: 1.1, tint: '#ffffff' },
  of: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#e8f0ff', hemiGround: '#5a5a60', hemiI: 1.15, sunI: 1.2, sunColor: '#fff6e8', sunDir: [.4, 1, .8], exposure: 1.1, tint: '#f6f8ff' },
  tarde: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffd8b0', hemiGround: '#5a4030', hemiI: 1.1, sunI: 1.3, sunColor: '#ffb070', sunDir: [-.6, .6, .8], exposure: 1.1, tint: '#fff0e0' },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; openDoor(0); doorLt.intensity = 0; update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
// stock positions
const P = { ana: [-3.4, -.75], leo: [-1.4, -.75], sara: [-1.4, 1.55], nuevo: [3.0, -.85] };
const workers = (t, o = {}) => { ana.set(P.ana[0], 0, P.ana[1]); ana.draw({ back: o.back ?? true, facing: 1, ...typing(t, 0), t, ...(o.ana || {}) }); leo.set(P.leo[0], 0, P.leo[1]); leo.draw({ back: o.back ?? true, facing: -1, ...typing(t, 2), t, ...(o.leo || {}) }); sara.set(P.sara[0], 0, P.sara[1]); sara.draw({ back: o.back ?? true, facing: 1, ...typing(t, 4), t, ...(o.sara || {}) }); };

// ===================== SHOTS =====================
// 0 — "Todos en la oficina ignoraban al nuevo empleado…" wide office, everyone typing, the new guy alone in the middle
const tIgn = T(0, 'ignoraban'), tNue = T(0, 'nuevo');
S(0, CUT(1), 'OF', 'of', (t) => {
  only(OF, ana, leo, sara, nuevo); workers(t); nuevo.set(.2, 0, 2.2); nuevo.draw({ face: 'smile', facing: 1, look: [-.4, 0], armL: [20, 10], armR: [-20, -10], t });
  const k = easeOut(0, CUT(1), t); cam(v3(lerp(.6, .3, k), lerp(3.4, 2.6, k), lerp(8.2, 6.8, k)), v3(-.6, 1.3, .4), 48); lens = { focus: 6.6, blur: 4 };
  fx = (t) => { TK.title(t, ['EL EMPLEADO', 'INVISIBLE'], SEG(1) + .4, ['#ffffff', '#3ad1ff'], 270, 112); if (t > tNue - .05) { const [x, y] = Q.headTop(nuevo, .3); F.pill('EL NUEVO', x, y - 40, 56, '#e8453c', tNue - .05, t); } };
});
// 1 — "sin saber quién era en realidad." close on the new guy; a mysterious shadow outline grows behind him
const tRea = T(1, 'realidad');
S(CUT(1), CUT(2), 'OF', 'of', (t) => {
  only(OF, nuevo); nuevo.set(.2, 0, 2.2); nuevo.draw({ face: 'smug', facing: 1, look: [.5, 0], t });
  const k = easeOut(CUT(1), CUT(2), t); cam(v3(lerp(-.4, -.2, k), 1.7, lerp(4.6, 3.8, k)), v3(.2, 1.7, 2.2), 42); lens = { focus: 2, blur: 12 };
  fx = (t) => { E.bigText('?', W / 2 + 260, 620, 260, { color: '#ffd23f', stroke: INK, scale: backOut(SEG(1) + .2, SEG(1) + .45, t), rot: .12 }); F.pill('¿QUIÉN ERA?', W / 2, 360, 76, '#141a3a', tRea - .1, t); };
});
// 2 — "Llegó un lunes con ropa sencilla y una mochila vieja." the glass avenue, he walks in
const tLun = T(2, 'lunes'), tRop = T(2, 'ropa'), tMoc = T(2, 'mochila');
S(CUT(2), CUT(3), 'CI', 'calle', (t) => {
  only(CI, nuevo); const k = ss(CUT(2), CUT(3), t), x = lerp(-1.4, .4, k); nuevo.set(x, SY, SW + .6); nuevo.draw({ face: 'content', facing: 1, ...E.walkPose(t, .8), t });
  cam(v3(x - 1.0, .8, SW + 5.2), v3(x + .3, 3.6, SW - .6), 58); lens = { focus: 5, blur: 5 };
  fx = (t) => { F.pill('LUNES', W / 2, 340, 84, '#2a6ab8', tLun - .05, t); F.pill('ROPA SENCILLA', W / 2 - 150, 520, 56, '#6a7a8a', tRop, t, '#fff', -.05); F.pill('MOCHILA VIEJA', W / 2 + 150, 640, 56, '#7a6a4a', tMoc, t, '#fff', .05); };
});
// 3 — "Le dieron el escritorio junto al baño." his desk next to the toilet door; flies and smell lines
const tBan = T(3, 'baño');
S(CUT(3), CUT(4), 'OF', 'of', (t) => {
  only(OF, nuevo, gerente); nuevo.set(3.0, 0, -.85); nuevo.draw({ face: t > tBan ? 'puffed' : 'neutral', facing: 1, look: [.5, 0], armR: [-20, -10], t });
  gerente.set(1.8, 0, .2); gerente.draw({ face: 'smug', facing: 1, armR: [-100, -40], t });
  const k = easeOut(CUT(3), CUT(4), t); cam(v3(lerp(1.4, 1.9, k), 2.3, lerp(5.6, 4.8, k)), v3(3.4, 1.9, -1.4), 48); lens = { focus: 4.2, blur: 6 };
  fx = (t) => { if (t > tBan) { const [x, y] = TK.toScreen(4.3, 2.0, -2.8); for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = ss(tBan, tBan + .3, t); ctx.strokeStyle = '#8fe060'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); for (let s = 0; s <= 20; s++) { const u = s / 20; ctx.lineTo(x - 60 + i * 60 + Math.sin(u * 9 + t * 5 + i) * 14, y - u * 200); } ctx.stroke(); ctx.restore(); } }
    F.pill('JUNTO AL BAÑO', W / 2, 360, 72, '#1f4fa8', tBan - .05, t); };
});
// 4 — "Nadie lo saludaba." he waves; backs turned; only the coffee boy waves back
S(CUT(4), CUT(5), 'OF', 'of', (t) => {
  only(OF, nuevo, ana, leo, sara, cafe); workers(t); nuevo.set(.4, 0, 2.0); nuevo.draw({ face: 'smile', facing: -1, armR: [-150 + Math.sin(t * 14) * 20, 20], t });
  cafe.set(-4.1, 0, -.6); cafe.draw({ face: 'happy', facing: 1, armL: [150 + Math.sin(t * 14) * 20, -20], t: t });
  cam(v3(.2, 2.4, 6.8), v3(-1.2, 1.3, .3), 48); lens = { focus: 6, blur: 4 };
  fx = (t) => { X.speech('¡HOLA!', W / 2 + 200, 640, 56, SEG(4) - .05, t, { tail: -1 }); TK.stamp('NADIE', W / 2, 360, 110, SEG(4), t, -.06, '#3a3e48'); };
});
// 5 — "Lo mandaban por café," coffee machine: he carries a tray of six cups; the coffee boy helps
S(CUT(5), CUT(6), 'OF', 'of', (t) => {
  only(OF, nuevo, cafe, leo); nuevo.set(-3.6, 0, -.6); nuevo.draw({ face: 'strain', facing: 1, look: [.3, .5], armR: [-80, -80], armL: [80, 80], extra: cupHand(5), lean: 4 * Math.sin(t * 8), t });
  cafe.set(-4.6, 0, -.9); cafe.draw({ face: 'smile', facing: 1, look: [.6, 0], armR: [-70, -60], extra: cupHand(1), t });
  leo.set(-2.4, 0, .2); leo.draw({ face: 'smug', facing: -1, armL: [100, 60], t });
  cam(v3(-3.0, 1.8, 3.6), v3(-3.6, 1.5, -.6), 44); lens = { focus: 4.2, blur: 6 };
  fx = (t) => { F.pill('¡POR CAFÉ!', W / 2, 360, 80, '#8a4a24', SEG(5), t); X.speech('¡TRES MÁS!', W / 2 + 230, 560, 50, SEG(5) + .3, t, { tail: 1 }); };
});
// 6 — "le hacían burla en el almuerzo" lunch table: pointing and laughing
S(CUT(6), CUT(7), 'OF', 'of', (t) => {
  only(OF, nuevo, ana, leo, sara); const lg = Math.sin(t * 16) * 6;
  ana.set(-2.2, 0, 3.0); ana.draw({ face: 'grin', facing: 1, armR: [-100, -20], headTilt: lg, t }); leo.set(-1.0, 0, 3.0); leo.draw({ face: 'grin', facing: 1, armR: [-110, -10], headTilt: -lg, t }); sara.set(.2, 0, 3.0); sara.draw({ face: 'evil', facing: -1, armL: [100, 20], t });
  nuevo.set(1.5, 0, 3.6); nuevo.draw({ face: 'sad', facing: -1, look: [-.4, .5], armR: [-40, -30], t });
  cam(v3(-.3, 1.7, 8.0), v3(-.4, 1.4, 3.3), 46); lens = { focus: 4.7, blur: 6 };
  fx = (t) => { TK.sticker('JA', W / 2 - 260, 520, 100, '#ffd23f', SEG(6) + .1, t, -.15); TK.sticker('JA JA', W / 2 + 60, 460, 90, '#ffd23f', SEG(6) + .3, t, .1); F.pill('BURLAS', W / 2, 340, 80, '#c84a8a', T(6, 'burla'), t); };
});
// 7 — "y el gerente le gritaba frente a todos." the manager screams, shake, everyone stares
const tGri = T(7, 'gritaba'), tTod7 = T(7, 'todos');
S(CUT(7), CUT(8), 'OF', 'of', (t) => {
  only(OF, nuevo, gerente, ana, leo); gerente.set(1.05, 0, 1.6); gerente.draw({ face: 'furious', facing: -1, mouthOpen: 1, armR: [-150, -30 + Math.sin(t * 20) * 20], sticker: 'steam', stickerK: 1, t });
  nuevo.set(.2, 0, 1.6); nuevo.draw({ face: 'worried', facing: 1, look: [.5, 0], lean: -8, t });
  ana.set(-1.2, 0, .3); ana.draw({ face: 'shock', facing: 1, t }); leo.set(-.2, 0, -.6); leo.draw({ face: 'smug', facing: 1, t });
  cam(v3(.6, 1.8, 6.2), v3(.6, 1.6, 1.4), 46, shake(t, tGri, .4, .6)); lens = { focus: 4, blur: 6 };
  fx = (t) => { X.speech('¡INÚTIL!', W / 2 + 160, 480, 90, tGri - .05, t, { tail: 1, bg: '#ffe0d8' }); if (t > tTod7) F.pill('FRENTE A TODOS', W / 2, 340, 66, '#e0261c', tTod7, t); };
});
// 8 — "Pero él nunca se quejaba." calm smile at his desk
S(CUT(8), CUT(9), 'OF', 'of', (t) => {
  only(OF, nuevo); nuevo.set(3.0, 0, -.85); nuevo.draw({ face: 'content', facing: -1, look: [-.4, 0], t });
  cam(v3(2.4, 1.7, 2.6), v3(3.0, 1.75, -.85), 40); lens = { focus: 3.5, blur: 10 };
  fx = (t) => F.pill('NUNCA SE QUEJABA', W / 2, 360, 66, '#1fa86a', T(8, 'quejaba') - .1, t);
});
// 9 — "Solo observaba…" extreme close: his eyes slide side to side
S(CUT(9), CUT(10), 'OF', 'of', (t) => {
  only(OF, nuevo); nuevo.set(3.0, 0, -.85); nuevo.draw({ face: 'suspicious', facing: -1, look: [Math.sin(t * 5) * .8, 0], t });
  cam(v3(2.9, 1.9, 1.3), v3(3.0, 1.95, -.85), 38); lens = { focus: 1.5, blur: 14 };
  fx = (t) => F.pill('OBSERVABA', W / 2, 340, 80, '#141a3a', SEG(9), t);
});
// 10 — "y anotaba todo en una libreta." the notebook fills with handwriting
S(CUT(10), CUT(11), 'OF', 'of', (t) => {
  only(OF, nuevo); nuevo.set(3.0, 0, -.85); nuevo.draw({ face: 'determined', facing: -1, look: [-.2, .6], armR: [-70, -70], extra: padHand(1), t });
  cam(v3(3.6, 2.2, 1.6), v3(3.0, 1.4, -.85), 42); lens = { focus: 2.6, blur: 12 };
  fx = (t) => libreta(W / 2, 760, .95, NOTES.slice(0, 6), ss(SEG(10), SEGE(10) + .2, t), backOut(SEG(10) - .05, SEG(10) + .2, t));
});
// 11 — "Un mes después, el gerente reunió a todos:" everyone gathered in front of the manager
const tMes = T(11, 'mes'), tReu = T(11, 'reunió');
S(CUT(11), CUT(12), 'OF', 'of', (t) => {
  only(OF, gerente, ana, leo, sara, cafe); gerente.set(.2, 0, -.2); gerente.draw({ face: 'happy', facing: 1, armR: [-150, 20], armL: [150, -20], t });
  [ana, leo, sara, cafe].forEach((c, i) => { c.set(-1.6 + i * 1.1, 0, 1.9 + (i % 2) * .4); c.draw({ back: true, facing: i % 2 ? -1 : 1, t }); });
  const k = easeOut(CUT(11), CUT(12), t); cam(v3(lerp(.8, .4, k), 2.6, lerp(7.6, 6.6, k)), v3(0, 1.4, .8), 48); lens = { focus: 6, blur: 4 };
  fx = (t) => { Q.timeCard('UN MES DESPUÉS', tMes - .2, t, {}); F.pill('REUNIÓN', W / 2, 520, 70, '#1a2a4a', tReu, t, '#ffd23f'); };
});
// 12 — "«Hoy viene el dueño de la empresa a conocernos»." the manager fixing his tie, nervous
const tDue = T(12, 'dueño');
S(CUT(12), CUT(13), 'OF', 'of', (t) => {
  only(OF, gerente); gerente.set(.2, 0, -.2); gerente.draw({ face: t > tDue ? 'blissful' : 'happy', facing: 1, look: [.4, 0], armR: [-60, -120], armL: [60, 120], sticker: 'sweat', stickerK: 1, t });
  const k = easeOut(CUT(12), CUT(13), t); cam(v3(lerp(-.6, -.2, k), 1.8, lerp(3.6, 3.0, k)), v3(.2, 1.85, -.2), 42); lens = { focus: 3, blur: 10 };
  fx = (t) => { X.speech('¡HOY VIENE\nEL DUEÑO!', W / 2 + 120, 480, 64, SEG(12), t, { tail: -1 }); if (t > tDue) TK.sticker('$', W / 2 - 280, 700, 120, '#1fa86a', tDue, t, -.1); };
});
// 13 — "La puerta se abrió…" the door swings, light floods in, everyone turns
S(CUT(13), CUT(14), 'OF', 'of', (t) => {
  only(OF, gerente, ana, leo, sara, cafe); const op = ss(SEG(13), SEGE(13), t); openDoor(op); doorLt.intensity = 14 * op;
  gerente.set(.2, 0, -.2); gerente.draw({ face: 'awe', facing: 1, look: [.6, 0], t }); [ana, leo, sara, cafe].forEach((c, i) => { c.set(-1.6 + i * 1.1, 0, 1.9 + (i % 2) * .4); c.draw({ face: 'awe', facing: 1, look: [.6, 0], t }); });
  cam(v3(-2.6, 1.8, 5.2), v3(3.2, 1.6, 1.2), 48); lens = { focus: 6.8, blur: 4 };
  fx = (t) => { const [x, y] = TK.toScreen(4.85, 1.3, 1.2); X.rays(t, .6 * op, x, y - 600, '255,246,220'); };
});
// 14 — "y entró el chico nuevo." silhouette in the doorway → it's him
const tChi = T(14, 'chico');
S(CUT(14), CUT(15), 'OF', 'of', (t) => {
  only(OF, dueno); openDoor(1); doorLt.intensity = 14; const k = ss(SEG(14) - .1, tChi + .3, t); dueno.set(lerp(5.2, 3.9, k), 0, 1.25); dueno.draw({ face: 'determined', facing: -1, ...E.walkPose(t, .6, k < 1 ? .6 : 0), t });
  cam(v3(2.2, 1.4, 4.2), v3(4.0, 1.8, 1.2), 44); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { const [x, y] = TK.toScreen(4.85, 1.3, 1.2); X.rays(t, .5, x, y - 600, '255,246,220'); ctx.save(); ctx.globalAlpha = .9 * (1 - ss(SEG(14) + .2, tChi + .4, t)); ctx.fillStyle = '#0c0c14'; const [sx, sy] = Q.headTop(dueno, -.9); ctx.beginPath(); ctx.ellipse(sx, sy, 140, 300, 0, 0, 7); ctx.restore(); F.pill('EL CHICO NUEVO', W / 2, 360, 70, '#e8453c', tChi, t); };
});
// 15 — "Con traje." hero reveal, tilt up from shoes, sparkle
S(CUT(15), CUT(16), 'OF', 'of', (t) => {
  only(OF, dueno); openDoor(1); doorLt.intensity = 10; dueno.set(3.6, 0, 1.2); dueno.draw({ face: 'cool', facing: -1, look: [-.5, 0], armL: [30, 20], armR: [-30, -20], sticker: 'sparkle', stickerK: 1, t });
  const k = easeOut(CUT(15), CUT(16), t); cam(v3(2.6, lerp(.7, 1.6, k), 3.8), v3(3.6, lerp(.9, 1.7, k), 1.2), 42); lens = { focus: 2.8, blur: 10 };
  fx = (t) => { TK.stamp('CON TRAJE', W / 2, 380, 120, SEG(15) - .05, t, -.06, '#16365e'); for (let i = 0; i < 5; i++) F.spark(200 + i * 170, 560 + (i % 2) * 120, 1 + .3 * Math.sin(t * 10 + i), ss(SEG(15), SEG(15) + .2, t)); };
});
// 16 — "Abrió su libreta y dijo:" the same notebook, now in the owner's hand; the manager sweating
S(CUT(16), CUT(17), 'OF', 'of', (t) => {
  only(OF, dueno, gerente); openDoor(1); dueno.set(2.2, 0, .8); dueno.draw({ face: 'stern', facing: -1, look: [-.4, .5], armR: [-70, -70], extra: padHand(1), t });
  gerente.set(1.0, 0, .4); gerente.draw({ face: 'terror', facing: 1, look: [.6, 0], sticker: 'sweat', stickerK: 1, t });
  cam(v3(1.5, 1.8, 5.4), v3(1.6, 1.6, .6), 46); lens = { focus: 4, blur: 7 };
  fx = (t) => libreta(W / 2 - 190, 600, .5, NOTES.slice(0, 5), 1, backOut(T(16, 'libreta') - .1, T(16, 'libreta') + .2, t), .06);
});
// 17a — "«Vine a ver cómo tratan a las personas…" speech over a slow push on the owner
const tVin = T(17, 'vine'), tCua = T(17, 'cuando'), tNad = T(17, 'nadie');
S(CUT(17), tCua - .1, 'OF', 'of', (t) => {
  only(OF, dueno); openDoor(1); dueno.set(2.2, 0, .8); dueno.draw({ face: 'stern', facing: -1, look: [-.6, 0], armR: [-70, -70], extra: padHand(0), t });
  const k = easeOut(CUT(17), tCua, t); cam(v3(lerp(1.4, 1.8, k), 1.8, lerp(4.0, 3.2, k)), v3(2.2, 1.75, .8), 42); lens = { focus: 2.8, blur: 10 };
  fx = (t) => X.speech('VINE A VER CÓMO\nTRATAN A LAS PERSONAS…', W / 2, 400, 54, tVin - .05, t, { tail: 1 });
});
// 17b — "…cuando creen que no son nadie»." reaction: the office ashamed, heads down
S(tCua - .1, CUT(18), 'OF', 'of', (t) => {
  only(OF, gerente, ana, leo, sara); gerente.set(.9, 0, .4); gerente.draw({ face: 'sad', facing: 1, look: [.2, .7], sticker: 'sweat', stickerK: 1, t });
  [ana, leo, sara].forEach((c, i) => { c.set(-1.4 + i * .9, 0, 1.5 + (i % 2) * .4); c.draw({ face: 'sad', facing: 1, look: [.2, .7], t }); });
  cam(v3(-.2, 2.6, 6.0), v3(-.2, 1.3, 1.0), 46); lens = { focus: 5.2, blur: 5 };
  fx = (t) => { X.speech('…CUANDO CREEN QUE\nNO SON NADIE', W / 2, 400, 54, tCua - .05, t, { tail: 1 }); if (t > tNad) TK.stamp('NADIE', W / 2, 640, 110, tNad, t, -.08, '#e0261c'); };
});
// 18 — "Esa tarde," sunset through the window; the manager carries a box out
S(CUT(18), CUT(19), 'OF', 'tarde', (t) => {
  only(OF, gerente); openDoor(1); const k = ss(SEG(18) - .1, CUT(19), t); gerente.set(lerp(2.4, 3.6, k), 0, 1.4); gerente.draw({ face: 'crying', facing: 1, ...E.walkPose(t, .5), armL: [80, 80], armR: [-80, -80], extra: (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.fillStyle = '#c8a070'; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(x - 70, y - 70, 120, 80); g.strokeRect(x - 70, y - 70, 120, 80); g.restore(); }, t });
  cam(v3(1.0, 1.8, 5.4), v3(2.8, 1.5, 1.2), 46); lens = { focus: 4.6, blur: 6 };
  fx = (t) => Q.timeCard('ESA TARDE', SEG(18) - .1, t, { bg: '#e8743a' });
});
// 19 — "el chico del café se convirtió en el nuevo gerente." the coffee boy in a suit at the manager's desk; owner shakes his hand
const tCaf = T(19, 'café'), tGer = T(19, 'gerente');
S(CUT(19), END, 'OF', 'tarde', (t) => {
  only(OF, cafe, cafeG, dueno); const sw = t > T(19, 'convirtió');
  (sw ? cafe : cafeG).group.visible = false; const c = sw ? cafeG : cafe;
  c.set(.3, 0, 2.0); c.draw({ face: sw ? 'blissful' : 'shock', facing: 1, look: [.5, 0], armR: [-80, -40], sticker: sw ? 'sparkle' : null, stickerK: 1, t });
  dueno.set(1.35, 0, 2.0); dueno.draw({ face: 'happy', facing: -1, look: [-.5, 0], armL: [80, 40], t });
  const e = easeOut(CUT(19), END, t); cam(v3(lerp(.6, .9, e), lerp(1.7, 2.1, e), lerp(5.4, 6.6, e)), v3(.85, 1.6, 2.0), 44); lens = { focus: 4, blur: 7 };
  fx = (t) => { if (t > T(19, 'convirtió') - .05) E.flash(.6 * (1 - ss(T(19, 'convirtió') - .05, T(19, 'convirtió') + .25, t))); F.pill('EL CHICO DEL CAFÉ', W / 2, 340, 66, '#8a4a24', tCaf - .1, t);
    if (t > tGer - .05) { ctx.save(); const k = backOut(tGer - .05, tGer + .2, t); ctx.translate(W / 2, 560); ctx.scale(k, k); ctx.rotate(-.05); ctx.fillStyle = '#d8b040'; ctx.strokeStyle = INK; ctx.lineWidth = 7; E.roundRect(-190, -50, 380, 100, 16); ctx.fill(); ctx.stroke(); TK.text(ctx, 'GERENTE', 0, 4, 64, INK); ctx.restore(); }
    TK.blackout(ss(END - .5, END, t)); };
});

E.run({
  duration: END, sets: { CI, OF }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 30); L.cine(shot.set === 'CI' ? L.RICKS_DAY : L.RICKS); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true, amp: 2.4, period: 1.2 } }, xfade: 3 / 30,
});
