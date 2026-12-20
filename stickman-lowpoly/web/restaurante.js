// LO HUMILLARON POR SU ROPA EN EL RESTAURANTE — guion del usuario (historia con giro, 2026-12-20), cartoon 3D, cuerpo v2
// con ropa variada, cámara y grado RicksClips medidos (encuadre keep), narrador Jorge, 60 fps.
// Escenarios: el salón elegante del restaurante (mesas con mantel, candelabro, ventanal a un barrio europeo), la mesa del
// rincón con la sopa, y la calle europea donde se detiene el carro negro de los abogados.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as G3 from './giro3.js';
import * as Q from './quekit.js';
import * as HK from './histkit.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
const { T, CUT, SEG, SEGE, END, WD } = await K.timing('restaurante');

// ---------- european street (exterior) ----------
const CT = TK.city({ kind: 'europea', seed: 4 }); const CI = CT.G; const SY = .25, SW = -5.8;
const sign = TK.board(640, 160, 4.2, (g, w, h) => { g.fillStyle = '#1a1414'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8b040'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20); TK.text(g, 'LA TERRAZA', w / 2, h / 2 + 6, 86, '#f2d070'); });
sign.position.set(0, 4.3, -7.45); CI.add(sign);
const car = X.makeCar('#16161c', { roof: '#16161c' }); car.rotation.y = Math.PI / 2; car.position.set(-5.2, 0, -2.0); CI.add(car);

// ---------- elegant dining room ----------
const RO = TK.room({ wall: '#6a1e2a', wall2: '#5a1a24', floor: '#4a2e1e', door: '#2a1a12', lampI: 5 }); const SA = RO.G; RO.bed.visible = false; RO.desk.visible = false;
{ const { g, t } = RO.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#4a8ae0'); gr.addColorStop(1, '#e8f0ff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  E.srand(5); for (let i = 0; i < 7; i++) { const x = i * 38 - 6, h = E.rr(110, 190); g.fillStyle = ['#e8c8a0', '#d8a888', '#c8b8d0', '#f0dcb0'][i % 4]; g.fillRect(x, 256 - h, 34, h); g.fillStyle = '#4a4a5a'; g.beginPath(); g.moveTo(x - 3, 256 - h); g.lineTo(x + 17, 256 - h - 24); g.lineTo(x + 37, 256 - h); g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)'; for (let y = 256 - h + 14; y < 246; y += 22) { g.fillRect(x + 5, y, 9, 12); g.fillRect(x + 20, y, 9, 12); } } t.needsUpdate = true; }
RO.win.scale.set(1.7, 1.4, 1); RO.win.position.x = -2.4;
const logo = TK.board(512, 128, 2.6, (g, w, h) => { g.fillStyle = '#1a1014'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8b040'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); TK.text(g, 'LA TERRAZA', w / 2, h / 2 + 4, 66, '#f2d070'); });
logo.position.set(1.6, 4.4, -2.86); SA.add(logo);
// wainscot + gold trim
const wain = L.pbox(11.8, 1.1, .06, '#3a1a14', 'wood'); wain.position.set(0, .55, -2.86); SA.add(wain); const trim = L.pbox(11.8, .06, .08, '#d8b040', 'metal', { metal: .7, rough: .3 }); trim.position.set(0, 1.12, -2.84); SA.add(trim);
const tables = [];
function table(x, z, cloth = '#fbf8f0') { const g = new THREE.Group(); g.position.set(x, 0, z); SA.add(g);
  const top = L.pmesh(new THREE.CylinderGeometry(.62, .62, .05, 28), L.paint(cloth, 'grain')); top.position.y = .76; g.add(top);
  const skirt = L.pmesh(new THREE.CylinderGeometry(.64, .7, .5, 28, 1, true), L.paint(cloth, 'grain')); skirt.material.side = THREE.DoubleSide; skirt.position.y = .52; g.add(skirt);
  const leg = L.pbox(.08, .3, .08, '#2a1a12', 'wood'); leg.position.y = .15; g.add(leg);
  for (const a of [0, 2.1, 4.2]) { const p = L.pmesh(new THREE.CylinderGeometry(.13, .11, .02, 18), L.paint('#ffffff', 'grain')); p.position.set(Math.cos(a) * .36, .8, Math.sin(a) * .36); g.add(p); }
  const cd = L.pmesh(new THREE.CylinderGeometry(.025, .025, .18, 10), L.paint('#fff6e0', 'grain')); cd.position.y = .88; g.add(cd);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffcf60', toneMapped: false })); fl.position.y = .99; fl.scale.y = 1.6; g.add(fl);
  tables.push(g); return g; }
[[-3.2, -1.4], [-.9, -1.6], [-3.4, 1.0], [-.8, .7], [3.3, 2.6]].forEach(([x, z]) => table(x, z));
const corner = table(3.3, -1.6, '#f4ecdc'); // the corner table where the old man eats
function chair(x, z, ry) { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; SA.add(c);
  const s = L.rbox(.44, .06, .44, .02, '#6a1a24', 'grain'); s.position.y = .46; c.add(s); const b = L.rbox(.44, .6, .05, .02, '#2a1a12', 'wood'); b.position.set(0, .78, -.2); c.add(b);
  for (const [a, bb] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) { const l = L.pbox(.04, .46, .04, '#2a1a12', 'wood'); l.position.set(a, .23, bb); c.add(l); } return c; }
chair(3.3, -2.35, 0);
const chand = new THREE.Group(); chand.position.set(-.8, 4.6, 0); SA.add(chand);
{ const ring = L.pmesh(new THREE.TorusGeometry(.7, .04, 8, 32), L.paint('#d8b040', 'metal', { metal: .8, rough: .25 })); ring.rotation.x = Math.PI / 2; chand.add(ring);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff0c0', toneMapped: false })); b.position.set(Math.cos(a) * .7, .08, Math.sin(a) * .7); chand.add(b); }
  const lt = new THREE.PointLight('#ffe0a8', 9, 12, 1.3); chand.add(lt); }
const plantA = TK.bush(.55, 3); plantA.position.set(-4.4, .5, -2.2); SA.add(plantA);
const soup = new THREE.Group(); soup.position.set(3.3, .8, -1.25); SA.add(soup); soup.visible = false;
{ const b = L.pmesh(new THREE.SphereGeometry(.14, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), L.paint('#ffffff', 'grain')); b.material.side = THREE.DoubleSide; b.position.y = .14; soup.add(b);
  const s = L.pmesh(new THREE.CircleGeometry(.125, 20), L.paint('#e8a040', 'grain')); s.rotation.x = -Math.PI / 2; s.position.y = .12; soup.add(s); }
const openDoor = (k) => { const a = k * 1.45; RO.leaf.rotation.y = -a; RO.leaf.position.set(.575 - .575 * Math.cos(a), 1.15, .05 - .575 * Math.sin(a)); };
const doorLt = new THREE.PointLight('#fff4d8', 0, 8, 1.2); doorLt.position.set(4.2, 2, 1.2); SA.add(doorLt);

// ---------- cast ----------
const LK = castLooks('restaurante', [{ g: 'm', age: 'old', hat: 1, hatKind: 'flatcap', outfit: false }, { g: 'm', hat: 0, outfit: 'suit', style: 'slick' }, { g: 'm', hat: 0, outfit: false, style: 'quiff' },
  { g: 'f', hat: 0, outfit: 'dress' }, { g: 'm', hat: 0, outfit: 'suit' }, { g: 'f', hat: 0, outfit: 'suit' }, { g: 'm', hat: 0, outfit: 'suit', style: 'bald' }, { g: 'f', hat: 0, outfit: 'dress' }]);
const senor = new Toon({ shirt: '#8a7a5e', pants: '#5a4e42', ...LK[0], hatColor: '#6a5a48', pattern: 'plaid', patternColor: '#6a5a40', beard: LK[0].hair.color, h: 1.7, seed: 31 });
const gerente = new Toon({ shirt: '#f4f1ea', pants: '#1a1a22', ...LK[1], outfitColor: '#1a1a22', tie: '#a8262c', beard: LK[1].hair.color, h: 1.86, seed: 33 });
const mateo = new Toon({ shirt: '#1c1c24', pants: '#141418', collar: '#ffffff', ...LK[2], bowtie: '#a8283a', h: 1.76, seed: 35 });
const cli1 = new Toon({ shirt: '#c8326a', pants: '#2a2a34', ...LK[3], outfitColor: '#c8326a', necklace: '#f2d070', h: 1.66, seed: 37 });
const cli2 = new Toon({ shirt: '#f4f1ea', pants: '#2a2f3a', ...LK[4], h: 1.8, seed: 39 });
const ab1 = new Toon({ shirt: '#f4f1ea', pants: '#20242e', ...LK[5], outfitColor: '#20242e', h: 1.72, seed: 41 });
const ab2 = new Toon({ shirt: '#f4f1ea', pants: '#2a2a30', ...LK[6], outfitColor: '#2a2a30', tie: '#2a4a8a', h: 1.84, seed: 43 });
const ab3 = new Toon({ shirt: '#f4f1ea', pants: '#3a3a44', ...LK[7], outfit: 'suit', outfitColor: '#3a3a44', h: 1.7, seed: 45 });
const cast = [senor, gerente, mateo, cli1, cli2, ab1, ab2, ab3];
const only = (set, ...vis) => { soup.visible = false; cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); }); };
const SIT = { legL: [85, -10], legR: [80, -10] };
// 2D props held in a hand (J.arms[0] = armR, J.arms[1] = armL)
const trayHand = (side = 0) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y - 16); g.lineWidth = 5; g.strokeStyle = INK; g.fillStyle = '#c8ccd4'; g.beginPath(); g.ellipse(0, 0, 70, 14, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = 'rgba(200,235,255,.9)'; g.fillRect(-14, -52, 28, 48); g.strokeRect(-14, -52, 28, 48); g.fillStyle = 'rgba(120,190,255,.7)'; g.fillRect(-12, -36, 24, 30); g.restore(); };
const folderHand = (side = 0) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y - 30); g.rotate(-.08); g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = '#2a3a6a'; g.fillRect(-40, -50, 80, 100); g.strokeRect(-40, -50, 80, 100); g.fillStyle = '#f2d070'; g.fillRect(-26, -20, 52, 12); g.restore(); };
const caseHand = (side = 0) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y + 30); g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = '#3a2214'; g.fillRect(-48, -30, 96, 64); g.strokeRect(-48, -30, 96, 64); g.strokeRect(-16, -44, 32, 14); g.restore(); };
const billHand = (side = 0) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y - 20); g.rotate(-.2); g.lineWidth = 5; g.strokeStyle = INK; g.fillStyle = '#7ac87a'; g.fillRect(-44, -20, 88, 40); g.strokeRect(-44, -20, 88, 40); g.beginPath(); g.arc(0, 0, 12, 0, 7); g.stroke(); g.restore(); };
const keyHand = (side = 0) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y - 20); g.scale(.5, .5); g.fillStyle = '#f0c848'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.arc(-50, 0, 30, 0, 7); g.fill(); g.stroke(); g.fillRect(-22, -9, 90, 18); g.strokeRect(-22, -9, 90, 18); g.restore(); };
function steam(x, y, t, a = 1) { ctx.save(); ctx.globalAlpha = .7 * a; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let s = 0; s <= 16; s++) { const u = s / 16; ctx.lineTo(x - 40 + i * 40 + Math.sin(u * 8 + t * 5 + i) * 12, y - u * 140); } ctx.stroke(); } ctx.restore(); }
function contract(x, y, k, t, tStamp) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(-.04); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.fillStyle = '#fbf6e8'; E.roundRect(-260, -330, 520, 660, 14); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  TK.text(ctx, 'CONTRATO DE', 0, -250, 44, '#2a2a6a'); TK.text(ctx, 'COMPRAVENTA', 0, -195, 52, '#2a2a6a'); TK.text(ctx, 'RESTAURANTE «LA TERRAZA»', 0, -125, 30, INK);
  ctx.strokeStyle = '#b8b0a0'; ctx.lineWidth = 6; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-200, -60 + i * 50); ctx.lineTo(200 - (i % 3) * 50, -60 + i * 50); ctx.stroke(); }
  X.hand(ctx, 'Comprador: el señor', -200, 260, 34, 1, '#2a2a6a', 'left'); ctx.restore();
  if (t > tStamp) TK.stamp('VENDIDO', x + 40, y + 120, 110, tStamp, t, -.14, '#1fa86a'); }

const ENV = {
  calle: { ...CT.env, skyTop: '#3a84e0', skyBot: '#f0f4ff', fog: ['#e0eaf8', 70, 300], sunI: 2.3, sunDir: [-.6, 1, .7], exposure: 1.08, tint: '#ffffff' },
  sala: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe2c0', hemiGround: '#4a2a20', hemiI: 1.05, sunI: 1.1, sunColor: '#ffe8c8', sunDir: [.4, 1, .8], exposure: 1.12, tint: '#fff4e6' },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; openDoor(0); doorLt.intensity = 0; update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
const SEAT = .22; // a Toon seated on the corner chair
const seated = (t, o = {}) => { senor.set(3.3, SEAT, -2.2); senor.draw({ face: 'content', facing: 1, ...SIT, t, ...o }); };

// ===================== SHOTS =====================
// 0 — "Lo querían echar por su ropa…" the manager points at the door, the old man in worn clothes
const tEch = T(0, 'echar'), tRop = T(0, 'ropa');
S(0, CUT(1), 'SA', 'sala', (t) => {
  only(SA, senor, gerente, cli1); senor.set(.6, 0, 1.5); senor.draw({ face: t > tRop ? 'sad' : 'neutral', facing: 1, look: [.3, .5], armR: [-20, -10], armL: [20, 10], t });
  gerente.set(1.6, 0, 1.4); gerente.draw({ face: 'evil', facing: -1, look: [-.5, 0], armR: [-90 + Math.sin(t * 10) * 6, -90], t });
  cli1.set(-.9, SEAT, .1); cli1.draw({ face: 'grin', facing: 1, ...SIT, t });
  const k = easeOut(0, CUT(1), t); cam(v3(lerp(.4, .8, k), lerp(2.4, 2.0, k), lerp(7.4, 6.2, k)), v3(1.0, 1.4, 1.3), 46); lens = { focus: 5.2, blur: 5 };
  fx = (t) => { TK.title(t, ['LO HUMILLARON', 'POR SU ROPA'], SEG(1) + .3, ['#ffffff', '#ffd23f'], 280, 108); if (t > tEch) { const [x, y] = TK.toScreen(4.85, 1.4, 1.2); E.bigText('➜', Math.min(W - 120, x), 760, 140, { color: '#e0261c', stroke: INK, scale: backOut(tEch, tEch + .2, t) }); } };
});
// 1 — "¡sin saber lo que iba a pasar en diez minutos!" close on the old man, calm smile; a 10-minute stopwatch
const tDie = T(1, 'diez');
S(CUT(1), CUT(2), 'SA', 'sala', (t) => {
  only(SA, senor); senor.set(.6, 0, 1.5); senor.draw({ face: 'smug', facing: 1, look: [.5, .1], t });
  const k = easeOut(CUT(1), CUT(2), t); cam(v3(lerp(.0, .2, k), 1.7, lerp(4.2, 3.4, k)), v3(.6, 1.65, 1.5), 42); lens = { focus: 1.9, blur: 12 };
  fx = (t) => { Q.stopwatch(W - 230, 470, 120, '10 MIN', ss(tDie, CUT(2), t) * .15, tDie - .1, t, '#e8453c'); E.bigText('?', 220, 520, 220, { color: '#ffd23f', stroke: INK, scale: backOut(SEG(1), SEG(1) + .25, t), rot: -.12 }); };
});
// 2 — "El gerente le dijo que ahí no se servía a gente como él." the manager sneers
const tSer = T(2, 'servía');
S(CUT(2), CUT(3), 'SA', 'sala', (t) => {
  only(SA, senor, gerente); gerente.set(1.5, 0, 1.4); gerente.draw({ face: 'smug', facing: -1, look: [-.5, 0], mouthOpen: E.ss(SEG(2), SEG(2) + .1, t) * (.4 + .4 * Math.abs(Math.sin(t * 20))), armL: [60, 40], armR: [-40, -60], headTilt: -6, t });
  senor.set(.5, 0, 1.6); senor.draw({ face: 'sad', facing: 1, look: [.3, .6], t });
  const k = easeOut(CUT(2), CUT(3), t); cam(v3(lerp(2.2, 1.8, k), 1.8, lerp(4.6, 4.0, k)), v3(1.2, 1.7, 1.4), 44); lens = { focus: 3.2, blur: 9 };
  fx = (t) => X.speech('AQUÍ NO SERVIMOS\nA GENTE COMO USTED', W / 2 + 40, 430, 54, tSer - .3, t, { tail: 1, bg: '#ffe8e0' });
});
// 3 — "Los clientes se reían." diners laughing at their tables
S(CUT(3), CUT(4), 'SA', 'sala', (t) => {
  only(SA, cli1, cli2); const lg = Math.sin(t * 16) * 7;
  cli1.set(-3.9, SEAT, 1.0); cli1.draw({ face: 'grin', facing: 1, ...SIT, armR: [-100, -20], headTilt: lg, t }); cli2.set(-2.9, SEAT, 1.2); cli2.draw({ face: 'grin', facing: -1, ...SIT, armL: [110, 20], headTilt: -lg, t });
  cam(v3(-3.0, 1.7, 4.6), v3(-3.4, 1.35, 1.1), 44); lens = { focus: 3.6, blur: 8 };
  fx = (t) => { TK.sticker('JA', W / 2 - 250, 520, 110, '#ffd23f', SEG(3), t, -.15); TK.sticker('JA JA', W / 2 + 120, 440, 96, '#ffd23f', SEG(3) + .2, t, .1); F.pill('SE REÍAN', W / 2, 330, 80, '#c8326a', T(3, 'reían'), t); };
});
// 4 — "Pero un mesero joven, Mateo, le llevó agua." the young waiter walks over with a glass of water
const tMat = T(4, 'mateo'), tAgu = T(4, 'agua');
S(CUT(4), CUT(5), 'SA', 'sala', (t) => {
  only(SA, mateo, senor); seated(t, { face: 'sad', look: [-.3, .4] }); const k = ss(SEG(4), tAgu, t), x = lerp(.8, 2.5, k);
  mateo.set(x, 0, -1.0); mateo.draw({ face: 'smile', facing: 1, ...E.walkPose(t, .7, 1 - ss(tAgu - .2, tAgu, t)), armR: [-70, -80], extra: trayHand(0), t });
  cam(v3(lerp(x, 3.0, .35) - .2, 2.0, 5.4), v3(lerp(x, 3.0, .35), 1.45, -1.3), 48); lens = { focus: 3.6, blur: 7 };
  fx = (t) => { F.pill('UN MESERO JOVEN', W / 2, 330, 64, '#1c1c24', T(4, 'mesero'), t); if (t > tMat) { const [x, y] = Q.headTop(mateo, .3); F.pill('MATEO', x, y - 30, 60, '#1fa86a', tMat - .05, t); } };
});
// 5 — "Le sirvió una sopa…" the soup on the corner table, steam
S(CUT(5), CUT(6), 'SA', 'sala', (t) => {
  only(SA, mateo, senor); soup.visible = true; seated(t, { face: 'awe', look: [0, .6] }); mateo.set(2.5, 0, -1.3); mateo.draw({ face: 'happy', facing: 1, look: [.4, .4], armR: [-60, -40], t });
  const k = easeOut(CUT(5), CUT(6), t); cam(v3(lerp(3.9, 3.7, k), lerp(1.9, 1.6, k), lerp(.9, .4, k)), v3(3.2, 1.2, -1.5), 42); lens = { focus: 1.8, blur: 12 };
  fx = (t) => { const [x, y] = TK.toScreen(3.3, 1.0, -1.25); steam(x, y - 20, t, ss(SEG(5), SEG(5) + .3, t)); F.pill('SOPA', W / 2, 330, 80, '#e8853a', T(5, 'sopa'), t); };
});
// 6 — "y la pagó de su propio bolsillo." Mateo pulls a bill out of his own pocket, coins fall
const tBol = T(6, 'bolsillo');
S(CUT(6), CUT(7), 'SA', 'sala', (t) => {
  only(SA, mateo); mateo.set(1.2, 0, .2); const pull = ss(SEG(6), T(6, 'pagó') + .3, t);
  mateo.draw({ face: 'content', facing: 1, look: [.4, .5], armR: [lerp(-20, -110, pull), lerp(-10, -90, pull)], extra: pull > .4 ? billHand(0) : null, t });
  cam(v3(.7, 1.7, 3.0), v3(1.2, 1.6, .2), 42); lens = { focus: 2.8, blur: 11 };
  fx = (t) => { F.pill('DE SU PROPIO BOLSILLO', W / 2, 330, 58, '#1fa86a', tBol - .1, t); if (t > tBol) TK.sticker('$', W / 2 + 280, 560, 130, '#1fa86a', tBol, t, .12); };
});
// 7 — "El gerente lo vio." the manager behind a plant, narrowing eyes; fast push
S(CUT(7), CUT(8), 'SA', 'sala', (t) => {
  only(SA, gerente); gerente.set(-3.9, 0, -1.8); gerente.draw({ face: 'suspicious', facing: 1, look: [.8, 0], t });
  const k = easeOut(CUT(7), CUT(8), t); cam(v3(-3.6, 1.9, lerp(1.6, .2, k)), v3(-3.9, 1.95, -1.8), 40); lens = { focus: 1.6, blur: 14 };
  fx = (t) => F.pill('LO VIO', W / 2, 330, 84, '#141a3a', T(7, 'vio') - .05, t);
});
// 8 — "Y le dijo: «Mañana no vuelvas»." the manager points at Mateo, shake
const tMan = T(8, 'mañana');
S(CUT(8), CUT(9), 'SA', 'sala', (t) => {
  only(SA, gerente, mateo); gerente.set(.4, 0, .8); gerente.draw({ face: 'furious', facing: 1, look: [.5, 0], mouthOpen: t > tMan ? .9 : 0, armR: [-150, -40 + Math.sin(t * 22) * 10], sticker: 'vein', stickerK: 1, t });
  mateo.set(1.45, 0, .8); mateo.draw({ face: 'worried', facing: -1, look: [-.5, 0], lean: -6, t });
  cam(v3(.9, 1.8, 5.0), v3(.9, 1.6, .8), 44, shake(t, tMan, .4, .6)); lens = { focus: 4.2, blur: 6 };
  fx = (t) => { X.speech('¡MAÑANA\nNO VUELVAS!', W / 2 - 120, 440, 74, tMan - .05, t, { tail: -1, bg: '#ffe0d8' }); };
});
// 9 — "Entonces entraron tres abogados." the black car on the european street; three lawyers walk to the door
const tTre = T(9, 'tres');
S(CUT(9), CUT(10), 'CI', 'calle', (t) => {
  only(CI, ab1, ab2, ab3); const k = ss(SEG(9) - .2, CUT(10), t);
  [ab2, ab1, ab3].forEach((c, i) => { c.set(lerp(-3.4, -.6, k) + i * .9, SY, lerp(-3.0, SW - .2, k) + (i % 2) * .3); c.draw({ face: 'stern', facing: 1, back: k > .55, ...E.walkPose(t + i * .2, .8), armR: [-20, -10], extra: caseHand(0), t }); });
  cam(v3(lerp(1.6, 1.2, k), 1.3, lerp(3.4, 2.6, k)), v3(lerp(-1.6, -.2, k), 2.2, -5.4), 54); lens = { focus: 6, blur: 4 };
  fx = (t) => { if (t > tTre) { E.bigText('3', W / 2, 400, 200, { color: '#ffd23f', stroke: INK, scale: backOut(tTre, tTre + .2, t) }); F.pill('ABOGADOS', W / 2, 560, 70, '#20242e', T(9, 'abogados'), t); } };
});
// 10 — "Le entregaron una carpeta al señor…" the door opens with light; a lawyer hands the folder to the seated old man
const tCar = T(10, 'carpeta');
S(CUT(10), CUT(11), 'SA', 'sala', (t) => {
  only(SA, senor, ab1, ab2, ab3, gerente); openDoor(1); doorLt.intensity = 10; soup.visible = true; seated(t, { face: 'content', look: [.5, .2], armL: [70, 40] });
  ab1.set(2.4, 0, -1.4); ab1.draw({ face: 'stern', facing: 1, look: [.5, 0], armR: [-80, -50], extra: t < tCar + .3 ? folderHand(0) : null, t });
  ab2.set(1.7, 0, -1.9); ab2.draw({ face: 'stern', facing: 1, t }); ab3.set(1.3, 0, -1.0); ab3.draw({ face: 'stern', facing: 1, t });
  gerente.set(-1.2, 0, .8); gerente.draw({ face: 'shock', facing: 1, look: [.7, 0], t });
  cam(v3(3.9, 1.8, 2.4), v3(2.9, 1.35, -1.7), 46); lens = { focus: 4.2, blur: 5 };
  fx = (t) => { F.pill('UNA CARPETA', W / 2, 330, 72, '#2a3a6a', tCar - .05, t); if (t > tCar - .1) { const k = backOut(tCar - .1, tCar + .2, t); ctx.save(); ctx.translate(W / 2 + 120, 640); ctx.rotate(-.1 + Math.sin(t * 3) * .03); ctx.scale(k, k); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.fillStyle = '#2a3a6a'; E.roundRect(-130, -160, 260, 320, 14); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f2d070'; ctx.fillRect(-90, -60, 180, 30); TK.text(ctx, 'COMPRA', 0, 60, 44, '#ffffff'); ctx.restore(); } };
});
// 11 — "y dijeron:" close on the lawyers
S(CUT(11), CUT(12), 'SA', 'sala', (t) => {
  only(SA, ab1, ab2); openDoor(1); doorLt.intensity = 10; ab1.set(2.4, 0, -1.4); ab1.draw({ face: 'smile', facing: 1, look: [.5, 0], t }); ab2.set(1.7, 0, -1.0); ab2.draw({ face: 'stern', facing: 1, look: [.6, 0], t });
  cam(v3(1.6, 1.8, 1.6), v3(2.1, 1.75, -1.2), 42); lens = { focus: 2.8, blur: 10 };
});
// 12 — "«Señor, la compra del restaurante está lista»." the contract with a green VENDIDO stamp
const tCom = T(12, 'compra'), tLis = T(12, 'lista');
S(CUT(12), CUT(13), 'SA', 'sala', (t) => {
  only(SA, senor, ab1); openDoor(1); doorLt.intensity = 10; soup.visible = true; seated(t, { face: 'smug', look: [0, .6], armR: [-70, -60], extra: folderHand(0) });
  ab1.set(2.4, 0, -1.4); ab1.draw({ face: 'smile', facing: 1, look: [.5, 0], t });
  cam(v3(2.6, 1.9, 1.6), v3(3.0, 1.4, -1.8), 44); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { X.speech('SEÑOR…', W / 2 - 200, 300, 60, SEG(12), t, { tail: -1 }); contract(W / 2 + 40, 760, backOut(tCom - .1, tCom + .2, t) * .9, t, tLis); };
});
// 13 — "Él era el nuevo dueño." he stands up, sparkle; NUEVO DUEÑO stamp
const tDue = T(13, 'dueño');
S(CUT(13), CUT(14), 'SA', 'sala', (t) => {
  only(SA, senor); openDoor(1); doorLt.intensity = 10; senor.set(3.0, 0, -1.0); senor.draw({ face: 'cool', facing: -1, look: [-.5, 0], sticker: 'sparkle', stickerK: 1, armR: [-30, -20], armL: [30, 20], t });
  const k = easeOut(CUT(13), CUT(14), t); cam(v3(2.5, lerp(.9, 1.6, k), 1.9), v3(3.0, lerp(1.1, 1.7, k), -1.0), 42); lens = { focus: 3.1, blur: 10 };
  fx = (t) => { TK.stamp('NUEVO DUEÑO', W / 2, 380, 104, tDue - .05, t, -.06, '#b8862a'); for (let i = 0; i < 5; i++) F.spark(180 + i * 180, 560 + (i % 2) * 120, 1 + .3 * Math.sin(t * 10 + i), ss(tDue, tDue + .2, t)); };
});
// 14 — "¿Y el nuevo gerente?" the old manager goes pale, sweat
S(CUT(14), CUT(15), 'SA', 'sala', (t) => {
  only(SA, gerente); openDoor(1); doorLt.intensity = 10; gerente.set(-1.2, 0, .8); gerente.draw({ face: 'terror', facing: 1, look: [.6, 0], sticker: 'sweat', stickerK: 1, head: '#e4ecef', t });
  const k = easeOut(CUT(14), CUT(15), t); cam(v3(lerp(-1.6, -1.4, k), 1.9, lerp(3.4, 2.6, k)), v3(-1.2, 1.95, .8), 40, shake(t, SEG(14), .3, .3)); lens = { focus: 1.9, blur: 13 };
  fx = (t) => { E.bigText('?', W / 2 + 280, 520, 220, { color: '#ffd23f', stroke: INK, scale: backOut(SEG(14), SEG(14) + .25, t), rot: .12 }); F.pill('¿NUEVO GERENTE?', W / 2, 330, 66, '#141a3a', T(14, 'gerente') - .1, t); };
});
// 15 — "Mateo." the old man hands the keys to Mateo; flash; the manager pale in the back
const tMa2 = SEG(15);
S(CUT(15), CUT(16), 'SA', 'sala', (t) => {
  only(SA, senor, mateo, gerente); openDoor(1); doorLt.intensity = 10; const give = ss(tMa2 - .1, tMa2 + .3, t);
  senor.set(1.9, 0, .4); senor.draw({ face: 'happy', facing: -1, look: [-.5, 0], armL: [lerp(30, 80, give), lerp(20, 60, give)], extra: give < .6 ? (g, J) => keyHand(1)(g, J) : null, t });
  mateo.set(.85, 0, .4); mateo.draw({ face: give > .6 ? 'blissful' : 'shock', facing: 1, look: [.5, 0], armR: [-80, -50], extra: give > .6 ? keyHand(0) : null, sticker: give > .6 ? 'sparkle' : null, stickerK: 1, t });
  gerente.set(-.6, 0, -1.2); gerente.draw({ face: 'frozen', facing: 1, look: [.6, 0], t });
  cam(v3(1.1, 1.8, 4.6), v3(1.2, 1.55, .3), 44); lens = { focus: 4.3, blur: 6 };
  fx = (t) => { E.flash(.6 * (1 - ss(tMa2, tMa2 + .3, t)) * (t > tMa2 ? 1 : 0)); if (t > tMa2 + .1) { ctx.save(); const k = backOut(tMa2 + .1, tMa2 + .35, t); ctx.translate(W / 2, 360); ctx.scale(k, k); ctx.rotate(-.05); ctx.fillStyle = '#d8b040'; ctx.strokeStyle = INK; ctx.lineWidth = 7; E.roundRect(-230, -55, 460, 110, 16); ctx.fill(); ctx.stroke(); TK.text(ctx, 'GERENTE', 0, 4, 70, INK); ctx.restore(); G3.keyIcon(W / 2 + 300, 560, .9, -.3 + Math.sin(t * 6) * .1, ss(tMa2 + .1, tMa2 + .3, t)); } };
});
// 16 — "Comenta JUSTICIA si te gustó el final." wide room, everyone, comment call to action
S(CUT(16), END, 'SA', 'sala', (t) => {
  only(SA, senor, mateo, ab1, ab2, ab3, gerente); openDoor(1); doorLt.intensity = 10;
  senor.set(1.9, 0, .4); senor.draw({ face: 'happy', facing: -1, t }); mateo.set(.85, 0, .4); mateo.draw({ face: 'blissful', facing: 1, armR: [-150, 20], t });
  [ab1, ab2, ab3].forEach((c, i) => { c.set(2.9 + i * .7, 0, -.6 - i * .5); c.draw({ face: 'smile', facing: -1, t }); }); gerente.set(-.9, 0, -1.4); gerente.draw({ face: 'sad', facing: 1, look: [.5, .5], t });
  const e = easeOut(CUT(16), END, t); cam(v3(lerp(1.0, 1.3, e), lerp(2.0, 2.6, e), lerp(5.6, 7.2, e)), v3(1.4, 1.4, .0), 46); lens = { focus: 5.6, blur: 4 };
  fx = (t) => { HK.commentCTA('JUSTICIA', T(16, 'justicia') - .1, t); TK.blackout(ss(END - .5, END, t)); };
});

E.run({
  duration: END, sets: { CI, SA }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 30); L.cine(shot.set === 'CI' ? L.RICKS_DAY : L.RICKS); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true, amp: 2.4, period: 1.2 } }, xfade: 3 / 30,
});
