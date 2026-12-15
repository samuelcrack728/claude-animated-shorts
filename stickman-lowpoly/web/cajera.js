// LA «INÚTIL» — guion del usuario (historia con giro), cartoon 3D, cuerpo v2, 60 fps,
// cámara y grado RicksClips medidos, narrador Jorge. Escenarios: distrito financiero de día (fachada del banco),
// el banco por dentro (mostrador, fila, reloj, puerta del gerente) y la guarida del estafador de noche.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as G5 from './giro5.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
L.cine(L.RICKS);
const { T, CUT, SEG, END, WD } = await K.timing('cajera');

// =============== sets ===============
const CT = TK.city({ kind: 'rascacielos', seed: 21 }); const CALLE = CT.G;
const fac = new THREE.Group(); fac.position.set(0, 0, -7.3); CALLE.add(fac);
{ const wall = L.pbox(11, 7.5, .6, '#ece6da', 'stone', { scale: .5 }); wall.position.y = 3.75; fac.add(wall);
  const steps = L.rbox(6, .3, 1.2, .04, '#d8d2c6', 'stone'); steps.position.set(0, .15, .8); fac.add(steps);
  for (const x of [-4.4, -2.4, 2.4, 4.4]) { const c = L.pmesh(new THREE.CylinderGeometry(.32, .36, 6, 18), L.paint('#f6f2ea', 'stone', { scale: .5 })); c.position.set(x, 3, .55); fac.add(c); }
  const lg = TK.board(1024, 200, 7, (g, w, h) => { g.fillStyle = '#16365e'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(110, 100, 60, 0, 7); g.fill(); TK.text(g, '$', 110, 102, 80, '#16365e'); TK.text(g, 'BANCO DEL PUEBLO', 580, 104, 92, '#ffffff'); }); lg.position.set(0, 6.4, .34); fac.add(lg);
  const dg = TK.board(256, 256, 2.6, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#9ac4e8'); gr.addColorStop(1, '#e8f2ff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#7a8088'; g.fillRect(124, 0, 8, 256); g.fillRect(0, 0, 256, 10); }, { glow: true }); dg.position.set(0, 1.6, .32); fac.add(dg); }
const pcar = X.makeCar('#f4f4f4'); pcar.rotation.y = Math.PI / 2; CALLE.add(pcar);
const lbR = new THREE.MeshBasicMaterial({ color: '#ff2a2a', toneMapped: false }), lbB = new THREE.MeshBasicMaterial({ color: '#2a6aff', toneMapped: false });
{ const bar = new THREE.Group(); bar.position.y = 1.62; pcar.add(bar); const a = new THREE.Mesh(new THREE.BoxGeometry(.55, .16, .3), lbR); a.position.x = -.3; const b = new THREE.Mesh(new THREE.BoxGeometry(.55, .16, .3), lbB); b.position.x = .3; bar.add(a, b);
  bar.rotation.y = Math.PI / 2;
  for (const s of [-1, 1]) { const st = TK.board(512, 96, 2.4, (g, w, h) => { g.fillStyle = '#16365e'; g.fillRect(0, 0, w, h); TK.text(g, 'POLICÍA', w / 2, h / 2 + 3, 64, '#ffffff'); }); st.position.set(s * .97, .7, 0); st.rotation.y = s * Math.PI / 2; pcar.add(st); } }
const siren = (t) => { const p = Math.floor(t * 6) % 2; lbR.color.set(p ? '#ff2a2a' : '#5a1010'); lbB.color.set(p ? '#10205a' : '#2a6aff'); };

const BK = G5.bank(); const BANCO = BK.G;
const RG = TK.room({ wall: '#3a3a4c', wall2: '#30303e', floor: '#4a3e36', lampI: 2.2 }); const CUARTO = RG.G; RG.bed.visible = false;
{ const { g, t } = RG.sky.userData; g.fillStyle = '#080a18'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#1a2040'; for (let i = 0; i < 6; i++) g.fillRect(20 + i * 40, 120 - (i % 3) * 30, 26, 200); t.needsUpdate = true; }
const laptop = new THREE.Group(); laptop.position.set(.1, .82, -1.2); CUARTO.add(laptop);
{ const tbl = L.rbox(1.6, .08, .8, .02, '#4a3a2e', 'wood'); tbl.position.y = -.04; laptop.add(tbl); for (const x of [-.7, .7]) for (const z of [-.3, .3]) { const lg = L.pbox(.06, .8, .06, '#2e241c', 'wood'); lg.position.set(x, -.44, z); laptop.add(lg); }
  const base = L.rbox(.6, .03, .4, .01, '#2a2c34', 'metal'); base.position.y = .02; laptop.add(base);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.56, .36), new THREE.MeshBasicMaterial({ color: '#4ad1ff', toneMapped: false })); scr.position.set(0, .22, -.2); scr.rotation.x = -.15; laptop.add(scr);
  for (let i = 0; i < 4; i++) { const ph = L.rbox(.08, .015, .16, .01, ['#e8453c', '#2a2c34', '#3a6ab8', '#ffd23f'][i], 'metal'); ph.position.set(-.6 + i * .12, .01, .15); ph.rotation.y = i * .3; laptop.add(ph); } }
const scrGlow = new THREE.PointLight('#4ad1ff', 3, 4, 1.5); scrGlow.position.set(.1, 1.3, -1.0); CUARTO.add(scrGlow);
const copR = new THREE.PointLight('#ff2a2a', 0, 12, 1.2); copR.position.set(-1.6, 3, -1.6); CUARTO.add(copR);
const copB = new THREE.PointLight('#2a6aff', 0, 12, 1.2); copB.position.set(-1.0, 3, -1.6); CUARTO.add(copB);
const cops = (t, on) => { const p = Math.floor(t * 5) % 2; copR.intensity = on ? (p ? 9 : 1) : 0; copB.intensity = on ? (p ? 1 : 9) : 0; };

// =============== cast ===============
const LK = castLooks('cajera', [{ g: 'f', age: 'old', hat: 0, outfit: 'sweater' }, { g: 'f', hat: 0 }, { g: 'm', hat: 0, outfit: 'suit' }, { g: 'f', hat: 1, outfit: 'puffer' },
  { g: 'm', hat: 1, outfit: 'jersey' }, { g: 'm', hat: 0, outfit: 'polo' }, { g: 'f', hat: 0, outfit: 'dress' }, { g: 'm', hat: 0, outfit: 'tee' }, { g: 'm', hat: 0 }, { g: 'f', hat: 0 }, { g: 'm', hat: 0 }]);
const senora = new Toon({ shirt: '#a86a9a', pants: '#4a3a4a', ...LK[0], h: 1.48, seed: 91 });
const cajera = new Toon({ shirt: '#16365e', pants: '#24283a', ...LK[1], outfit: 'polo', glasses: true, badge: '#f2c230', h: 1.68, seed: 93 });
const q1 = new Toon({ shirt: '#5a6a7a', pants: '#2a2a34', ...LK[2], h: 1.84, seed: 95 }), q2 = new Toon({ shirt: '#e8453c', pants: '#2f3a5a', ...LK[3], h: 1.66, seed: 97 });
const q3 = new Toon({ shirt: '#f2a020', pants: '#2a2a2a', ...LK[4], h: 1.8, seed: 99 }), q4 = new Toon({ shirt: '#3fb39b', pants: '#3a3a5a', ...LK[5], h: 1.76, seed: 101 });
const q5 = new Toon({ shirt: '#7a3fd8', pants: '#2a2a34', ...LK[6], h: 1.64, seed: 103 }), q6 = new Toon({ shirt: '#ffc23a', pants: '#3a3138', ...LK[7], print: 'bolt', printCol: '#e8453c', h: 1.78, seed: 105 });
const pol1 = new Toon({ shirt: '#24365e', pants: '#1c2440', ...LK[8], outfit: 'police', hat: 'cap', hatColor: '#1c2a4a', h: 1.86, seed: 107 });
const pol2 = new Toon({ shirt: '#24365e', pants: '#1c2440', ...LK[9], outfit: 'police', hat: 'cap', hatColor: '#1c2a4a', h: 1.74, seed: 109 });
const estaf = new Toon({ shirt: '#2a2c34', pants: '#1c1c22', ...LK[10], outfit: 'hoodie', hat: 'hood', hatColor: '#2a2c34', h: 1.78, seed: 111 });
const queue = [q1, q2, q3, q4, q5, q6];
const cast = [senora, cajera, ...queue, pol1, pol2, estaf];
const only = (set, ...vis) => { cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); }); };
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 8)) : 0;
const bl = E.blinkAt;
// bank blocking: teller window at x=.4 (teller behind the counter, the lady in front); the queue between the ropes at x=-1.6
BK.mon.position.x = 1.9;
const TX = .4, TZ = -2.3, SZ = -.45;
const QZ = [1.6, 2.5, 3.4, 4.3, 5.2, 6.1];
const fila = (t, faces, o = {}) => queue.forEach((c, i) => { c.set(-1.6 + (i % 2 ? .12 : -.1), 0, QZ[i]); c.draw({ face: faces[i] ?? 'neutral', facing: 1, t: t + i * .7, blink: bl(t, i), ...(o[i] ?? {}) }); });

const ENV = {
  calle: { ...CT.env, exposure: 1.05 },
  banco: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff4e4', hemiGround: '#7a6a5a', hemiI: 1.15, sunI: 1.1, sunColor: '#fff6e8', sunDir: [.4, .9, .8], exposure: 1.12, tint: '#fff8ee' },
  cuarto: { skyTop: '#112', skyBot: '#223', fog: null, hemiSky: '#a8b0e0', hemiGround: '#20202a', hemiI: .7, sunI: .5, sunColor: '#c0c8ff', sunDir: [.4, .9, .8], exposure: 1.2, tint: '#eef0ff' },
  flash: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#d8e8ff', hemiGround: '#4a5a6a', hemiI: 1.05, sunI: .9, sunColor: '#e8f0ff', sunDir: [.4, .9, .8], exposure: 1.08, tint: '#eaf2ff' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; update(t, lt); }, hard: !!o.hard });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
const dim = (a = .35) => { ctx.save(); ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); };
const tellerAt = (t, o = {}) => { cajera.set(TX, 0, TZ); cajera.draw({ face: 'neutral', facing: -1, t, blink: bl(t, 3), ...o }); };
const ladyAt = (t, o = {}) => { senora.set(TX, 0, SZ); senora.draw({ face: 'worried', facing: 1, t, blink: bl(t, 1), ...o }); };
const PHONE = G5.phoneHand('#7ad1ff');
const call = (t, o = {}) => G5.callScreen('Mi nieto', o.sub ?? 'llamada en curso', t, { avatar: '♥', ...o });

// ===================== SHOTS =====================
// 0a — "Una señora de setenta años llegó al banco…" the financial district; she walks up to the bank
const tPid = T(0, 'pidió');
S(0, tPid - .1, 'CALLE', 'calle', (t, lt) => {
  only(CALLE, senora); pcar.visible = false; const x = lerp(-3.2, -.6, clamp(t / tPid));
  senora.set(x, .25, -5.3); senora.draw({ ...E.walkPose(t, 1.3), face: 'worried', facing: 1, t, extra: PHONE, armR: [115, 95], sticker: 'sweat', stickerK: 1 });
  cam(v3(x + .35, 1.35, -1.9), v3(x + .55, 2.1, -7), 44); lens = { focus: 3.5, blur: 5 };
  fx = (t) => { F.pill('70 AÑOS', W / 2, 320, 100, '#a86a9a', T(0, 'setenta'), t); };
});
// 0b — "…y pidió retirar todos sus ahorros." over her shoulder at the counter
const tAho = T(0, 'ahorros.');
S(tPid - .1, CUT(1), 'BANCO', 'banco', (t, lt) => {
  only(BANCO, senora, cajera); tellerAt(t, { face: 'smile', facing: 1 }); senora.set(TX - .1, 0, SZ); senora.draw({ face: 'worried', back: true, t, armL: [120, 40] });
  cam(v3(TX - .5, 1.75, 1.5), v3(TX, 1.55, TZ), 38); lens = { focus: 3.8, blur: 6 };
  fx = (t) => { X.speech('Quiero retirar\nTODO', W / 2 - 150, 520, 62, tPid, t, { tail: 1 }); TK.sticker('$$$', W / 2 + 280, 900, 90, '#1a8a4a', tAho, t, .1); };
}, { hard: true });
// 1 — "Urgente." her face, sweating, phone in hand
S(CUT(1), CUT(2), 'BANCO', 'banco', (t, lt) => {
  only(BANCO, senora); ladyAt(t, { face: 'scared', facing: -1, extra: PHONE, armR: [115, 95], sticker: 'sweat', stickerK: 1 });
  cam(v3(TX + .5, 1.5, .9), v3(TX, 1.35, SZ), 34, shake(t, T(1, 'Urgente.'), .2, .3)); lens = { focus: 1.4, blur: 12 };
  fx = (t) => { TK.stamp('¡URGENTE!', W / 2, 1520, 130, T(1, 'Urgente.'), t, -.08); };
}, { hard: true });
// 2 — "La cajera revisó la cuenta…" the teller behind the glass, the account on screen
S(CUT(2), CUT(3), 'BANCO', 'banco', (t, lt) => {
  only(BANCO, cajera); tellerAt(t, { face: 'think', facing: 1, look: [.7, -.2], armL: [60, 70], armR: [60, 70] });
  cam(v3(TX + .25, 1.7, .4), v3(TX, 1.6, TZ), 36); lens = { focus: 2.0, blur: 9 };
  fx = (t) => { G5.monitor2d(W / 2, 1300, 700, 'cuenta', t, { k: backOut(T(2, 'revisó'), T(2, 'revisó') + .3, t), rot: -.03 }); F.pill('LA CAJERA', W / 2, 320, 96, '#16365e', SEG(2), t); };
}, { hard: true });
// 3 — "y le dijo que el sistema estaba caído." blue screen over her shoulder
S(CUT(3), CUT(4), 'BANCO', 'banco', (t, lt) => {
  only(BANCO, senora, cajera); tellerAt(t, { face: 'stern', facing: 1, talk: talk(t, SEG(3), CUT(4) - .2) }); senora.set(TX - .1, 0, SZ); senora.draw({ back: true, t, face: 'worried' });
  cam(v3(TX - .6, 1.75, 1.3), v3(TX, 1.55, TZ), 38); lens = { focus: 3.6, blur: 6 };
  fx = (t) => { G5.monitor2d(W / 2 + 120, 470, 640, 'caido', t, { k: backOut(T(3, 'sistema'), T(3, 'sistema') + .3, t), rot: .03 }); X.speech('Se cayó\nel sistema', W / 2 + 120, 1080, 60, T(3, 'dijo'), t, { tail: -1 }); };
}, { hard: true });
// 4 — "La señora insistió." side view across the counter
S(CUT(4), CUT(5), 'BANCO', 'banco', (t, lt) => {
  only(BANCO, senora, cajera); tellerAt(t, { face: 'neutral' }); ladyAt(t, { face: 'furious', armL: [150, 40], armR: [150, -40], lean: 6, talk: talk(t, SEG(4), CUT(5)) });
  cam(v3(TX - .9, 1.5, 1.5), v3(TX, 1.5, -1.3), 38); lens = { focus: 2.1, blur: 8 };
  fx = (t) => { X.speech('¡Por favor,\nes urgente!', W / 2 + 180, 420, 60, SEG(4), t, { tail: -1 }); };
}, { hard: true });
// 5 — "La cajera le pidió otro documento." the teller holds out her hand; ID card
S(CUT(5), CUT(6), 'BANCO', 'banco', (t, lt) => {
  only(BANCO, senora, cajera); tellerAt(t, { face: 'stern', armL: [80, 0], talk: talk(t, SEG(5), CUT(6) - .3) }); ladyAt(t, { face: 'worried', armR: [40, 60] });
  cam(v3(TX + .9, 1.6, 1.6), v3(TX, 1.45, -1.3), 38); lens = { focus: 2.2, blur: 8 };
  fx = (t) => { idCard(W / 2, 560, backOut(T(5, 'documento.'), T(5, 'documento.') + .3, t), t); };
}, { hard: true });
// 6 — "Luego otra firma." the form slides under the glass, she signs
S(CUT(6), CUT(7), 'BANCO', 'banco', (t, lt) => {
  only(BANCO, senora, cajera); tellerAt(t, { face: 'neutral' }); ladyAt(t, { face: 'sad', facing: -1, extra: G5.paperHand, armR: [100, 40] });
  cam(v3(TX + .1, 1.9, .9), v3(TX, 1.3, -1.2), 36); lens = { focus: 2.2, blur: 10 };
  fx = (t) => { form(W / 2, 1050, backOut(SEG(6), SEG(6) + .3, t), t, T(6, 'firma.')); F.pill('OTRA FIRMA', W / 2, 320, 96, '#16365e', T(6, 'firma.'), t); };
}, { hard: true });
// 7 — "Luego le dijo que tenía que esperar al gerente." she points at the manager's door (closed)
const tGer = T(7, 'gerente.');
S(CUT(7), CUT(8), 'BANCO', 'banco', (t, lt) => {
  only(BANCO, senora, cajera); tellerAt(t, { face: 'neutral', facing: 1, armR: [100, 0], talk: talk(t, SEG(7), tGer) }); ladyAt(t, { face: 'shock', back: true });
  const k = easeOut(tGer - .4, CUT(8), t); cam(v3(lerp(TX - .4, 3.4, k), 1.85, lerp(1.4, .9, k)), v3(lerp(TX, 5.6, k), lerp(1.55, 1.9, k), lerp(TZ, -4, k)), 40); lens = { focus: lerp(3.8, 6, k), blur: 5 };
  fx = (t) => { X.speech('Hay que esperar\nal gerente', W / 2 - 80, 520, 58, SEG(7) + .1, t, { tail: 1 }); };
}, { hard: true });
// 8 — "La fila crecía." from the back of the queue, more people arrive; the clock ticks
S(CUT(8), CUT(9), 'BANCO', 'banco', (t, lt) => {
  only(BANCO, senora, cajera, ...queue); tellerAt(t); ladyAt(t, { back: true }); BK.setClock(5 + 6 * ss(SEG(8), CUT(9), t));
  fila(t, ['bored', 'neutral', 'bored', 'neutral', 'bored', 'neutral']); const n = Math.floor(clamp((t - SEG(8)) / .25, 0, 3)); queue.forEach((c, i) => { if (i >= 3 + n) c.group.visible = false; });
  cam(v3(-3.4, 2.4, 8.4), v3(-.6, 1.4, -1), 42); lens = { focus: 7, blur: 3 };
  fx = (t) => { F.pill('LA FILA CRECÍA', W / 2, 320, 90, '#a8262c', SEG(8) + .1, t); };
}, { hard: true });
// 9 — "La gente se quejaba." angry faces, steam
S(CUT(9), CUT(10), 'BANCO', 'banco', (t, lt) => {
  only(BANCO, ...queue); BK.setClock(11 + 3 * ss(SEG(9), CUT(10), t));
  fila(t, ['angry', 'furious', 'angry', 'bored', 'furious', 'angry'], { 0: { sticker: 'steam', stickerK: 1, armL: [40, 60], armR: [40, 60] }, 1: { sticker: 'vein', stickerK: 1 }, 4: { armL: [150, 20] } });
  cam(v3(.6, 1.9, 6.2), v3(-1.6, 1.55, 2.4), 38); lens = { focus: 4.3, blur: 6 };
  fx = (t) => { X.speech('¡Qué lento!', W / 2 - 190, 560, 56, SEG(9) + .1, t, { tail: 1 }); X.speech('¡Ya!', W / 2 + 230, 760, 64, SEG(9) + .45, t, { tail: -1 }); };
}, { hard: true });
// 10 — "Alguien gritó que la cajera era una INÚTIL." the shouter, then the slam
const tInu = T(10, 'INÚTIL.');
S(CUT(10), CUT(11), 'BANCO', 'banco', (t, lt) => {
  only(BANCO, ...queue); fila(t, ['furious', 'shock', 'scream', 'shock', 'shock', 'shock'], { 2: { armL: [160, 10], armR: [120, 60], lean: -8, talk: talk(t, T(10, 'gritó'), tInu + .4), sticker: 'vein', stickerK: 1 } });
  q3.set(-1.5, 0, QZ[2]); q4.group.visible = q5.group.visible = q6.group.visible = false; const k = easeIn(SEG(10), tInu, t);
  cam(v3(lerp(-.2, -1.0, k), 1.85, lerp(5.6, 4.6, k)), v3(-1.5, 1.7, QZ[2]), 36, shake(t, tInu, .35, .5)); lens = { focus: lerp(2.8, 1.4, k), blur: 10 };
  fx = (t) => { if (t > tInu) { E.flash(1 - ss(tInu, tInu + .25, t), '255,80,60'); TK.stamp('¡INÚTIL!', W / 2, 1480, 170, tInu, t, -.08); } };
}, { hard: true });
// 11 — "La señora lloraba, con el teléfono en la mano," crying, phone in hand
S(CUT(11), CUT(12), 'BANCO', 'banco', (t, lt) => {
  only(BANCO, senora); ladyAt(t, { face: 'crying', facing: -1, extra: PHONE, armR: [115, 95], sticker: 'tear', stickerK: 1 });
  const k = easeOut(SEG(11), CUT(12), t); cam(v3(TX + .7, 1.45, lerp(1.4, .9, k)), v3(TX, 1.3, SZ), 34); lens = { focus: lerp(1.9, 1.4, k), blur: 12 };
}, { hard: true });
// 12 — "porque su nieto la estaba esperando." the call screen
S(CUT(12), CUT(13), 'BANCO', 'banco', (t, lt) => {
  only(BANCO, senora); ladyAt(t, { face: 'crying', facing: -1, extra: PHONE, armR: [115, 95] });
  cam(v3(TX + .7, 1.45, .9), v3(TX, 1.3, SZ), 34); lens = { focus: .3, blur: 18 };
  fx = (t) => { dim(.3); TK.phone(W / 2, 1000, 420, call(t, { msg: '¡Abuela, apúrate!\nNecesito el dinero\nYA' }), { scale: backOut(SEG(12), SEG(12) + .3, t), rot: -.05 }); };
}, { hard: true });
// 13a — "Veinte minutos después," outside: a police car pulls up at the bank
const tEnt = T(13, 'entraron');
S(CUT(13), tEnt - .05, 'CALLE', 'calle', (t, lt) => {
  only(CALLE); pcar.visible = true; siren(t); pcar.position.set(lerp(-14, -1.2, easeOut(CUT(13), tEnt - .3, t)), 0, -3.4);
  cam(v3(3.2, 1.6, 4.2), v3(-.8, 1.5, -5), 44); lens = { focus: 6, blur: 4 };
  fx = (t) => { F.pill('20 MINUTOS DESPUÉS', W / 2, 320, 76, '#16365e', SEG(13), t); };
}, { hard: true });
// 13b — "…entraron dos POLICÍAS." through the glass doors
const tPol = T(13, 'POLICÍAS.');
S(tEnt - .05, CUT(14), 'BANCO', 'banco', (t, lt) => {
  only(BANCO, pol1, pol2, q5, q6); BK.setClock(25);
  const k = clamp((t - tEnt + .05) / 1.6); pol1.set(lerp(8.2, 5.4, k), 0, 7.0); pol1.draw({ ...E.walkPose(t, 1.5), face: 'stern', facing: -1, t });
  pol2.set(lerp(8.6, 5.9, k), 0, 6.1); pol2.draw({ ...E.walkPose(t + .3, 1.5), face: 'determined', facing: -1, t });
  q5.set(2.4, 0, 5.2); q5.draw({ face: 'shock', facing: 1, t }); q6.set(2.9, 0, 4.0); q6.draw({ face: 'shock', facing: 1, t });
  cam(v3(3.6, 1.65, 9.4), v3(6.4, 1.5, 6.9), 40); lens = { focus: 3.6, blur: 6 };
  fx = (t) => { TK.stamp('POLICÍA', W / 2, 1480, 140, tPol, t, -.06, '#16365e'); };
}, { hard: true });
// 14 — "Pero no venían por la señora." the police walk right past her
S(CUT(14), CUT(15), 'BANCO', 'banco', (t, lt) => {
  only(BANCO, senora, cajera, pol1, pol2); tellerAt(t, { face: 'determined', facing: 1 });
  senora.set(.1, 0, .1); senora.draw({ face: 'scared', facing: 1, t, armL: [150, 40], armR: [150, -40], sticker: 'sweat', stickerK: 1 });
  const k = easeOut(SEG(14) - .2, CUT(15), t); pol1.set(lerp(2.6, 1.0, k), 0, -.2); pol1.draw({ ...E.walkPose(t, 1.4, 1 - k), face: 'stern', facing: -1, t });
  pol2.set(lerp(3.1, 1.6, k), 0, -.8); pol2.draw({ ...E.walkPose(t + .3, 1.4, 1 - k), face: 'neutral', facing: -1, t });
  cam(v3(.6, 1.6, 4.2), v3(.6, 1.3, -.3), 42); lens = { focus: 4.1, blur: 6 };
  fx = (t) => { TK.sticker('?', W / 2 - 220, 640, 110, '#ffd23f', T(14, 'señora.'), t, -.1); };
}, { hard: true });
// 15 — "Venían por el hombre que estaba al otro lado del teléfono." the scammer's den, sirens outside
const tTel = T(15, 'teléfono.');
S(CUT(15), CUT(16), 'CUARTO', 'cuarto', (t, lt) => {
  only(CUARTO, estaf); cops(t, t > T(15, 'hombre')); estaf.set(.1, 0, -.55);
  estaf.draw({ face: t > T(15, 'otro') ? 'shock' : 'evil', facing: 1, t, extra: PHONE, armR: [115, 95], talk: t < T(15, 'otro') ? talk(t, SEG(15), T(15, 'otro')) : 0, sticker: t > T(15, 'otro') ? 'exclaim' : null, stickerK: 1 });
  const k = easeIn(SEG(15), CUT(16), t); cam(v3(lerp(.6, .35, k), 1.65, lerp(2.6, 1.4, k)), v3(.1, 1.45, -.6), 38); lens = { focus: lerp(3.2, 2.0, k), blur: 8 };
  fx = (t) => { F.pill('AL OTRO LADO', W / 2, 320, 92, '#2a2c34', T(15, 'otro'), t); };
}, { hard: true });
// 16 — "No era su nieto." the contact card flips: «Mi nieto» crossed out
const tNo = T(16, 'nieto.');
S(CUT(16), CUT(17), 'CUARTO', 'cuarto', (t, lt) => {
  only(CUARTO, estaf); cops(t, true); estaf.set(.1, 0, -.55); estaf.draw({ face: 'scared', facing: 1, t, extra: PHONE, armR: [115, 95], sticker: 'sweat', stickerK: 1 });
  cam(v3(-.5, 1.7, 1.8), v3(.1, 1.5, -.6), 36); lens = { focus: .4, blur: 16 };
  fx = (t) => { dim(.3); TK.phone(W / 2, 980, 400, call(t, { sub: 'número oculto', msg: 'ESTAFA' }), { rot: .04 }); if (t > tNo - .1) { const p = ss(tNo - .1, tNo + .15, t); ctx.save(); ctx.strokeStyle = '#e0261c'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(W / 2 - 170, 900); ctx.lineTo(W / 2 - 170 + 340 * p, 900 - 40 * p); ctx.stroke(); ctx.restore(); } TK.stamp('NO ERA SU NIETO', W / 2, 1600, 92, tNo, t, -.06); };
}, { hard: true });
// 17 — "Era un ESTAFADOR." the police burst in, cuffs
const tEst = T(17, 'ESTAFADOR.');
S(CUT(17), CUT(18), 'CUARTO', 'cuarto', (t, lt) => {
  only(CUARTO, estaf, pol1, pol2); cops(t, true);
  estaf.set(.1, 0, -.55); estaf.draw({ face: 'terror', facing: 1, t, armL: [170, 20], armR: [170, -20], sticker: 'sweat', stickerK: 1 });
  const k = easeOut(SEG(17) - .2, tEst, t); pol1.set(lerp(3.6, 1.05, k), 0, -.3); pol1.draw({ face: 'stern', facing: -1, t, armL: [80, 0], ...(k < 1 ? E.walkPose(t, 1.6, 1 - k) : {}) });
  pol2.set(lerp(4.2, 1.7, k), 0, .2); pol2.draw({ face: 'determined', facing: -1, t, armR: [100, 0] });
  cam(v3(.7, 1.6, 3.6), v3(.8, 1.35, -.5), 40, shake(t, tEst, .25, .35)); lens = { focus: 4, blur: 6 };
  fx = (t) => { G5.cuffs(W / 2 - 120, 760, 1.2, backOut(tEst - .1, tEst + .2, t), t); TK.stamp('ESTAFADOR', W / 2, 1500, 140, tEst, t, -.07); };
}, { hard: true });
// 18 — "La cajera lo había notado desde el principio…" rewind: the first minute, her screen flags the scam
const tPri = T(18, 'principio…');
S(CUT(18), CUT(19), 'BANCO', 'flash', (t, lt) => {
  only(BANCO, senora, cajera); BK.setClock(5); tellerAt(t, { face: 'suspicious', facing: 1, look: [.6, -.1] }); senora.set(TX - .1, 0, SZ); senora.draw({ back: true, t, extra: PHONE, armR: [115, 95] });
  const k = easeIn(SEG(18), CUT(19), t); cam(v3(TX + .1, 1.75, lerp(1.6, .7, k)), v3(TX + .1, 1.6, TZ), 36); lens = { focus: lerp(3.9, 3.0, k), blur: 7 };
  fx = (t) => { rewind(t, CUT(18)); G5.monitor2d(W / 2, 1330, 640, 'alerta', t, { k: backOut(T(18, 'notado'), T(18, 'notado') + .3, t), rot: -.02 }); F.pill('DESDE EL PRINCIPIO', W / 2, 320, 80, '#16365e', tPri - .2, t); };
}, { hard: true });
// 19 — "y solo estaba ganando tiempo." under the counter she texts the police; the clock spins
S(CUT(19), CUT(20), 'BANCO', 'flash', (t, lt) => {
  only(BANCO, cajera); BK.setClock(5 + 20 * ss(SEG(19), CUT(20), t)); cajera.set(TX, 0, TZ); cajera.draw({ face: 'determined', facing: 1, t, extra: PHONE, armR: [60, 80], look: [.3, .5] });
  cam(v3(TX - .3, 1.55, -.3), v3(TX, 1.55, TZ), 40); lens = { focus: 1.8, blur: 10 };
  fx = (t) => { G5.monitor2d(W / 2, 1390, 520, 'alerta', t, { sent: T(19, 'ganando'), rot: .03 }); TK.thought('clock', W / 2 + 280, 560, 1.3, t); F.pill('GANANDO TIEMPO', W / 2, 320, 86, '#1a8a4a', T(19, 'tiempo.'), t); };
}, { hard: true });
// 20 — "Ese día, la «inútil» salvó los ahorros de toda una vida." the lady hugs the teller; the queue applauds
const tSal = T(20, 'salvó'), tInu2 = T(20, '«inútil»');
S(CUT(20), END, 'BANCO', 'banco', (t, lt) => {
  only(BANCO, senora, cajera, q1, q2, q3, q4); BK.setClock(28);
  senora.set(TX + .15, 0, -.4); senora.draw({ face: 'crying', facing: 1, t, armL: [-110, -40], armR: [110, 40], sticker: 'tear', stickerK: 1 });
  cajera.set(TX + .55, 0, -.55); cajera.draw({ face: 'blissful', facing: -1, t, armL: [110, 40], armR: [-100, -40] });
  const clap = (i) => ({ armL: [60 + 20 * Math.abs(Math.sin(t * 9 + i)), 60], armR: [60 + 20 * Math.abs(Math.sin(t * 9 + i)), -60] });
  [[q1, -1.4, .9, 'happy'], [q2, -.7, 1.7, 'grin'], [q3, 2.1, 1.3, 'sad'], [q4, 2.8, .6, 'happy']].forEach(([c, x, z, f], i) => { c.set(x, 0, z); c.draw({ face: f, facing: x < TX ? 1 : -1, t: t + i, ...(f === 'sad' ? {} : clap(i)) }); });
  const k = easeOut(CUT(20), END, t); cam(v3(TX + .4, 1.6, lerp(3.4, 4.2, k)), v3(TX + .4, 1.4, -.5), 40); lens = { focus: 4.2, blur: 6 };
  fx = (t) => { X.rays(t, .4, W / 2, 300, '255,214,150'); heroine(W / 2, 1480, tInu2, tSal, t); TK.sticker('♥', W / 2 + 230, 560, 110, '#ff3d6a', tSal, t, .1); TK.blackout(ss(END - .45, END, t)); };
}, { hard: true });

// ---------- 2D props ----------
function idCard(x, y, k, t) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-.06 + .03 * Math.sin(t * 2));
  ctx.fillStyle = '#e8f0f8'; ctx.beginPath(); ctx.roundRect(-260, -160, 520, 320, 28); ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#16365e'; ctx.fillRect(-260, -160, 520, 70); TK.text(ctx, 'DOCUMENTO', 0, -123, 44, '#ffffff');
  ctx.fillStyle = '#c8d4e0'; ctx.fillRect(-220, -60, 150, 180); ctx.strokeRect(-220, -60, 150, 180); ctx.fillStyle = '#a86a9a'; ctx.beginPath(); ctx.arc(-145, 10, 42, 0, 7); ctx.fill();
  ctx.fillStyle = '#8a96a6'; for (let i = 0; i < 4; i++) ctx.fillRect(-40, -40 + i * 44, 240 - i * 30, 16);
  ctx.restore(); TK.sticker('OTRO MÁS', x + 230, y - 210, 62, '#e8453c', -1, t, .1);
}
function form(x, y, k, t, t0) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(.04);
  ctx.fillStyle = '#fbf8f0'; ctx.fillRect(-250, -320, 500, 640); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(-250, -320, 500, 640);
  ctx.fillStyle = '#c8ccd4'; for (let i = 0; i < 8; i++) ctx.fillRect(-200, -260 + i * 50, 400 - (i % 3) * 60, 14);
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-200, 220); ctx.lineTo(200, 220); ctx.stroke(); TK.text(ctx, 'FIRMA', -140, 255, 30, '#556', { weight: 800 });
  const p = ss(t0, t0 + .6, t); if (p > 0) { ctx.save(); ctx.beginPath(); ctx.rect(-200, 120, 400 * p, 110); ctx.clip(); X.hand(ctx, 'M. Torres', 0, 190, 70, 1, '#1a3a8a'); ctx.restore(); }
  ctx.restore();
}
function rewind(t, t0) { const a = 1 - ss(t0, t0 + .5, t); ctx.save(); ctx.fillStyle = 'rgba(40,80,140,.16)'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = .85; TK.text(ctx, '◀◀', 110, 140, 70, '#ffffff', { align: 'left' }); ctx.globalAlpha = .5 * a; for (let y = 0; y < H; y += 9) { ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(0, y + (t * 300) % 9, W, 2); } ctx.restore(); }
function heroine(x, y, t0, t1, t) {
  if (t < t0) return; const a = ss(t0, t0 + .2, t); ctx.save(); ctx.globalAlpha = a; TK.stamp('INÚTIL', x, y, 120, t0, t, -.06, '#6a6a72');
  const p = ss(t0 + .35, t0 + .6, t); if (p > 0) { ctx.strokeStyle = '#e0261c'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 250, y + 10); ctx.lineTo(x - 250 + 500 * p, y - 20 * p); ctx.stroke(); }
  ctx.restore(); if (t > t1) TK.stamp('HEROÍNA', x, y + 170, 140, t1, t, .05, '#1a8a4a');
}

E.run({
  duration: END, sets: { CALLE, BANCO, CUARTO }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 40); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true } }, xfade: 3 / 30,
});
