// EL PERRO DE LA PARADA — guion del usuario (historia con giro, 2026-12-15), cartoon 3D, cuerpo v2 con ropa variada,
// cámara y grado RicksClips medidos (encuadre keep), narrador Jorge, 60 fps. Pueblo del desierto al atardecer: la parada
// del bus a las seis, el pueblo con su teoría, la niña que lo sigue, el bus, el anciano ciego y el camino a casa.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
const { T, CUT, SEG, END, WD } = await K.timing('perro');

// ---------- desert town at sunset ----------
const CT = TK.city({ kind: 'pueblo', seed: 8 }); const ST = CT.G;
const SW = -5.8, SY = .25;
const stop = new THREE.Group(); { const steel = '#3a7f6a'; for (const x of [-1.4, 1.4]) { const p = L.pbox(.1, 2.6, .1, steel, 'metal'); p.position.set(x, 1.3, -.5); stop.add(p); }
  const roof = L.rbox(3.3, .12, 1.3, .04, steel, 'metal'); roof.position.set(0, 2.62, -.1); stop.add(roof); const back = L.pbox(3, 1.6, .05, '#bfe3f0', 'grain', { rough: .1 }); back.position.set(0, 1.4, -.55); stop.add(back);
  const bench = L.rbox(2.2, .08, .45, .03, '#c87a3a', 'wood'); bench.position.set(0, .5, -.25); stop.add(bench);
  const sign = TK.board(256, 256, .8, (g) => { g.fillStyle = '#1f7fd8'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#fff'; g.stroke(); TK.text(g, 'BUS', 128, 136, 80, '#ffffff'); });
  sign.position.set(2.0, 2.6, -.4); stop.add(sign); const sp = L.pbox(.08, 2.6, .08, '#8a8e98', 'metal'); sp.position.set(2.0, 1.3, -.45); stop.add(sp); }
stop.position.set(0, SY, SW); ST.add(stop);
const bus = new THREE.Group(); { const body = L.rbox(9, 2.6, 2.5, .3, '#f2c230', 'metal', { rough: .4 }); body.position.y = 1.75; bus.add(body); const stripe = L.pbox(9.04, .3, 2.54, '#e8453c', 'grain'); stripe.position.y = 1.2; bus.add(stripe);
  const glass = L.paint('#2a4a6a', 'grain', { rough: .1, metal: .3 }); for (let i = 0; i < 6; i++) { const w = L.pmesh(new THREE.BoxGeometry(1.1, .9, 2.56), glass); w.position.set(-3.6 + i * 1.35, 2.3, 0); bus.add(w); }
  const door = L.pbox(1.0, 1.9, .06, '#2a4a6a', 'grain'); door.position.set(2.9, 1.35, -1.26); bus.add(door); bus.userData.door = door;
  for (const x of [-3, 3]) for (const z of [-1.2, 1.2]) { const wh = L.pmesh(new THREE.CylinderGeometry(.5, .5, .3, 18), L.paint('#1a1a22', 'grain')); wh.rotation.x = Math.PI / 2; wh.position.set(x, .5, z); bus.add(wh); }
  const sgn = TK.board(256, 64, 1.6, (g) => { g.fillStyle = '#1a1a22'; g.fillRect(0, 0, 256, 64); TK.text(g, '6:00  CENTRO', 128, 34, 30, '#ffb030'); }); sgn.position.set(4.52, 2.85, 0); sgn.rotation.y = Math.PI / 2; bus.add(sgn); }
bus.position.set(-40, 0, -2.2); ST.add(bus);
const dog = Q.dog('#d89a4a', { ear: '#8a5a2a' }); dog.scale.setScalar(.8); ST.add(dog);
const bowl = new THREE.Group(); { const b = L.pmesh(new THREE.CylinderGeometry(.2, .14, .1, 18), L.paint('#3a7fd8', 'grain')); bowl.add(b); const f = L.pmesh(new THREE.SphereGeometry(.16, 14, 8, 0, 7, 0, 1.2), L.paint('#a8643a', 'grain')); f.position.y = -.05; bowl.add(f); } bowl.position.set(1.7, SY + .05, SW + .5); ST.add(bowl);
const cane = L.pmesh(new THREE.CylinderGeometry(.018, .018, 1.0, 8), L.paint('#f4f4f4', 'grain')); ST.add(cane);
const caneTip = L.pmesh(new THREE.CylinderGeometry(.02, .02, .14, 8), L.paint('#e8263a', 'grain')); ST.add(caneTip);
// the old man's house at the end of the street (front row is far: put a small adobe house on the back sidewalk)
const home = new THREE.Group(); { const b = L.rbox(4, 3, 3, .2, '#e8a070', 'plaster', { scale: .5 }); b.position.y = 1.5; home.add(b); const dr = L.pbox(1, 2, .06, '#3a7f6a', 'wood'); dr.position.set(0, 1, 1.52); home.add(dr); const lamp = new THREE.Mesh(new THREE.SphereGeometry(.14, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd27a', toneMapped: false })); lamp.position.set(.8, 2.3, 1.6); home.add(lamp);
  const pot = L.pmesh(new THREE.CylinderGeometry(.25, .18, .45, 12), L.paint('#c8602a', 'grain')); pot.position.set(-1.2, .22, 1.8); home.add(pot); } home.position.set(16, SY, -9.2); ST.add(home);

// ---------- cast ----------
const LK = castLooks('perro', [{ g: 'm', age: 'old', hat: 1, hatKind: 'fedora', outfit: 'sweater' }, { g: 'f', age: 'kid', hat: 0, outfit: 'overalls' }, { g: 'f', hat: 0 }, { g: 'm', hat: 1 }, { g: 'f', age: 'old', hat: 0 }, { g: 'm', hat: 0, outfit: 'polo' }]);
const viejo = new Toon({ shirt: '#7a5a3a', pants: '#3a3a44', ...LK[0], beard: '#eeeeee', h: 1.72, seed: 31 });
const nina = new Toon({ shirt: '#ff5fa2', pants: '#2a4a8a', ...LK[1], build: 'kid', seed: 33 });
const P = [2, 3, 4, 5].map((i, j) => new Toon({ shirt: ['#3fb39b', '#e8743a', '#c84a8a', '#3a7fd8'][j], pants: ['#2a2f3a', '#3a2a2a', '#3a3a4a', '#2a2a34'][j], ...LK[i], seed: 35 + j }));
const cast = [viejo, nina, ...P];
const only = (...vis) => cast.forEach(c => { if (c.group.parent !== ST) ST.add(c.group); c.group.visible = vis.includes(c); });
const dogAt = (t, x, z, ry, o = {}) => { dog.position.set(x, SY, z); dog.rotation.set(0, ry, 0); dog.userData.anim(t, o); };
const caneAt = (x, z, t, walk = 0) => { const sw = walk ? Math.sin(t * 7) * .25 : 0; cane.position.set(x + .45 + sw * .3, SY + .5, z + .3); cane.rotation.z = .25 + sw; caneTip.position.set(x + .58 + sw * .55, SY + .07, z + .3); caneTip.rotation.z = .25 + sw; };
const shades = (c, a = 1) => { if (a <= 0) return; const [x, y] = Q.headTop(c, -.36); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#141018'; ctx.strokeStyle = INK; ctx.lineWidth = 5; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + sx * 34, y, 30, 22, 0, 0, 7); ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(x - 6, y - 4); ctx.lineTo(x + 6, y - 4); ctx.stroke(); ctx.restore(); };
const clock = (x, y, r, a = 1) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const an = i / 12 * 7; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(Math.cos(an) * r * .78, Math.sin(an) * r * .78); ctx.lineTo(Math.cos(an) * r * .9, Math.sin(an) * r * .9); ctx.stroke(); }
  ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, r * .7); ctx.stroke(); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r * .78); ctx.stroke(); TK.text(ctx, '6:00', 0, r + 60, 70, '#ffd23f', { stroke: 14 }); ctx.restore(); };
const tomb = (x, y, s, k) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); ctx.fillStyle = '#9aa0aa'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-50, 60); ctx.lineTo(-50, -20); ctx.arc(0, -20, 50, Math.PI, 0); ctx.lineTo(50, 60); ctx.closePath(); ctx.fill(); ctx.stroke(); TK.text(ctx, 'RIP', 0, 0, 34, '#3a3e48'); ctx.restore(); };
const flashCam = (t, t0) => { if (t < t0) return; E.flash(.8 * (1 - ss(t0, t0 + .2, t))); };
const steps = (t, t0, x0, z0, x1, z1, k) => { const n = 9; for (let i = 0; i < n * k; i++) { const u = i / (n - 1); const [x, y] = TK.toScreen(lerp(x0, x1, u), SY + .02, lerp(z0, z1, u) + (i % 2 ? .25 : -.25)); paw(x, y, 1); } };
const paw = (x, y, s) => { ctx.save(); ctx.fillStyle = 'rgba(60,40,30,.55)'; ctx.beginPath(); ctx.ellipse(x, y, 14 * s, 10 * s, 0, 0, 7); ctx.fill(); for (const [dx, dy] of [[-14, -14], [-5, -20], [5, -20], [14, -14]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, 5 * s, 0, 7); ctx.fill(); } ctx.restore(); };
const glow = (x, y, r, a, col = '255,214,150') => { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${.6 * a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); };

const ENV = {
  sunset: { ...CT.env, skyTop: '#3a4aa8', skyBot: '#ffb070', fog: ['#f0a878', 60, 300], hemiSky: '#ffd8b0', hemiGround: '#7a4a3a', hemiI: 1.15, sunI: 2.3, sunColor: '#ffc890', sunDir: [-.8, .5, .6], exposure: 1.1, tint: '#fff0e0' },
  dusk: { ...CT.env, skyTop: '#1a2268', skyBot: '#e07a6a', fog: ['#a86a7a', 50, 260], hemiSky: '#c8b0e0', hemiGround: '#4a3040', hemiI: 1.0, sunI: 1.6, sunColor: '#ffa880', sunDir: [-.8, .4, .6], exposure: 1.12, tint: '#f8e8f0' },
};
const shots = []; const S = (a, b, env, update) => shots.push({ a, b, set: 'ST', env: ENV[env], update: (t, lt) => { fx = () => {}; bus.position.set(-40, 0, -2.2); bus.userData.door.position.z = -1.26; cane.visible = caneTip.visible = false; bowl.visible = false; update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
const DX = .6, DZ = SW + .5; // dog's place at the stop

// ===================== SHOTS =====================
// 0a — "Todos los días, a las seis en punto," the town at sunset, clock
const tSei = T(0, 'seis'), tPer = T(0, 'perro'), tPar = T(0, 'parada');
S(0, tPer - .15, 'sunset', (t) => {
  only(P[0]); dogAt(t, DX, DZ, 0, { sit: 1, wag: .3 }); P[0].set(-6, SY, SW + .3); P[0].draw({ face: 'content', facing: 1, ...E.walkPose(t), t });
  cam(v3(-3, 3.2, 8), v3(0, 1.4, SW), 50); lens = { focus: 10, blur: 2 };
  fx = (t) => { TK.title(t, ['EL PERRO', 'DE LA PARADA'], tSei - .1, ['#ffffff', '#ffd23f'], 280, 110); clock(W / 2, 560, 120, backOut(tSei - .1, tSei + .15, t)); };
});
// 0b — "…este perro se sentaba en la parada del bus." the dog trots in and sits under the sign
S(tPer - .15, CUT(1), 'sunset', (t) => {
  only(); const k = ss(tPer - .15, tPar, t); dogAt(t, lerp(-2.4, DX, k), DZ, Math.PI / 2 * (1 - k), { sit: ss(tPar - .1, tPar + .3, t), wag: 1, hop: k < 1 });
  cam(v3(1.6, 1.2, SW + 4.2), v3(.6, .8, SW), 44); lens = { focus: 4.2, blur: 7 };
  fx = (t) => F.pill('PARADA DEL BUS', W / 2, 360, 70, '#1f7fd8', tPar, t);
});
// 1 — "El pueblo entero tenía una teoría:" neighbours gossiping across the street
const tTeo = T(1, 'teoría');
S(CUT(1), CUT(2), 'sunset', (t) => {
  only(P[0], P[1], P[2]); dogAt(t, DX, DZ, 0, { sit: 1, wag: .2 }); P[0].set(-1.6, SY, 5.9); P[0].draw({ face: 'think', facing: 1, look: [.3, -.2], armR: [-150, 60], t });
  P[1].set(-.4, SY, 6.3); P[1].draw({ face: 'suspicious', facing: -1, t }); P[2].set(.8, SY, 5.8); P[2].draw({ face: 'worried', facing: -1, armL: [120, 40], t });
  cam(v3(-.4, 2.0, 11.4), v3(-.3, 1.3, 6), 46); lens = { focus: 5.4, blur: 6 };
  fx = (t) => { F.pill('UNA TEORÍA', W / 2, 360, 80, '#7a3ad8', tTeo - .05, t); TK.sticker('?', W / 2 - 230, 540, 120, '#ffd23f', SEG(1) + .2, t, -.1); TK.sticker('?', W / 2 + 220, 600, 100, '#ffd23f', SEG(1) + .4, t, .1); };
});
// 2 — "su dueño había muerto," thought cloud with a tombstone
const tMue = T(2, 'muerto');
S(CUT(2), CUT(3), 'dusk', (t) => {
  only(P[2]); dogAt(t, DX, DZ, 0, { sit: 1, wag: .2 }); P[2].set(.8, SY, 5.8); P[2].draw({ face: 'worried', facing: -1, look: [-.5, -.2], t });
  cam(v3(1.6, 1.8, 10.6), v3(.6, 2.3, 5.8), 44); lens = { focus: 4.4, blur: 8 };
  fx = (t) => { const [x, y] = Q.headTop(P[2], .3); TK.thought('', x - 120, y - 190, 1.1 * backOut(SEG(2), SEG(2) + .25, t), t); tomb(x - 120, y - 195, .9, backOut(tMue - .2, tMue + .05, t)); F.pill('SU DUEÑO MURIÓ', W / 2, 360, 66, '#3a3e48', tMue, t); };
});
// 3 — "y él lo seguía esperando." the dog alone, wind, long shadow
S(CUT(3), CUT(4), 'dusk', (t) => {
  only(); dogAt(t, DX, DZ, 0, { sit: 1, wag: 0, look: .15 });
  const k = easeOut(CUT(3), CUT(4), t); cam(v3(lerp(2.2, 1.4, k), .7, SW + lerp(6.5, 4.6, k)), v3(.6, .9, SW), 42); lens = { focus: 4.6, blur: 6 };
  fx = (t) => { F.wind(t, .3, -1, 30, '255,230,200'); F.pill('ESPERANDO', W / 2, 360, 76, '#c87a3a', T(3, 'esperando'), t); };
});
// 4 — "Le llevaban comida," a neighbour kneels with a bowl
S(CUT(4), CUT(5), 'sunset', (t) => {
  only(P[3]); bowl.visible = true; bowl.position.set(DX + .9, SY + .05, DZ + .6); dogAt(t, DX, DZ, .5, { sit: 1, wag: 1 }); P[3].set(DX + 1.7, SY, DZ + .9); P[3].draw({ face: 'smile', facing: -1, look: [-.6, -.6], legL: [60, -50], legR: [-10, 0], armL: [60, 20], t });
  cam(v3(1.4, 1.3, DZ + 3.6), v3(1.2, .9, DZ + .4), 44); lens = { focus: 3.4, blur: 8 };
  fx = (t) => F.pill('COMIDA', W / 2, 360, 80, '#3a7fd8', SEG(4), t);
});
// 5 — "le tomaban fotos," phone flashes
S(CUT(5), CUT(6), 'sunset', (t) => {
  only(P[0], P[1]); bowl.visible = true; bowl.position.set(DX + .9, SY + .05, DZ + .6); dogAt(t, DX, DZ, 0, { sit: 1, wag: .4 });
  P[0].set(-.8, SY, DZ + 1.8); P[0].draw({ face: 'happy', facing: 1, armR: [-110, 20], t }); P[1].set(2.2, SY, DZ + 2.0); P[1].draw({ face: 'love', facing: -1, armL: [110, -20], t });
  cam(v3(.6, 1.6, DZ + 5.4), v3(.6, 1.1, DZ + .8), 46); lens = { focus: 4.8, blur: 5 };
  fx = (t) => { flashCam(t, SEG(5) + .1); flashCam(t, SEG(5) + .5); TK.sticker('¡CLIC!', 260, 640, 90, '#ffffff', SEG(5) + .1, t, -.1); F.pill('FOTOS', W / 2, 360, 80, '#e8453c', SEG(5), t); };
});
// 6 — "lloraban." a teary crowd
S(CUT(6), CUT(7), 'dusk', (t) => {
  only(P[0], P[1], P[2]); dogAt(t, DX, DZ, 0, { sit: 1, wag: .2 }); [P[0], P[1], P[2]].forEach((c, i) => { c.set(-1.4 + i * 1.3, SY, DZ + 2 + (i % 2) * .4); c.draw({ face: 'crying', facing: i ? -1 : 1, sticker: 'tear', stickerK: 1, t }); });
  cam(v3(0, 1.9, DZ + 6), v3(0, 1.5, DZ + 2.2), 46); lens = { focus: 4, blur: 6 };
  fx = (t) => F.pill('LLORABAN', W / 2, 360, 80, '#3a8ad8', SEG(6), t);
});
// 7 — "Un día, una niña decidió seguirlo." the girl peeks from behind the shelter
const tNin = T(7, 'niña');
S(CUT(7), CUT(8), 'sunset', (t) => {
  only(nina); dogAt(t, DX, DZ, 0, { sit: 1, wag: .3 }); nina.set(-2.3, SY, SW - .1); nina.draw({ face: 'determined', facing: 1, look: [.6, 0], lean: 12, t });
  cam(v3(-2.6, 1.3, SW + 4.2), v3(-1.2, 1.0, SW - .1), 44); lens = { focus: 3.2, blur: 8 };
  fx = (t) => { F.pill('UNA NIÑA', W / 2, 360, 80, '#ff5fa2', tNin, t); F.pill('LO SIGUIÓ', W / 2, 520, 60, '#141a3a', T(7, 'seguirlo'), t); };
});
// 8 — "Quería ver qué hacía cuando el bus se iba." the girl hides, watching
S(CUT(8), CUT(9), 'sunset', (t) => {
  only(nina); dogAt(t, DX, DZ, 0, { sit: 1, wag: .3 }); nina.set(-2.3, SY, SW + .1); nina.draw({ face: 'suspicious', facing: 1, look: [.8, 0], lean: 15, t });
  cam(v3(-6.6, 1.4, SW + 1.5), v3(-.8, .9, SW), 46); lens = { focus: 3.3, blur: 7 };
  fx = (t) => { const [x, y] = Q.headTop(nina, .2); TK.thought('', x, y - 150, .8 * backOut(SEG(8), SEG(8) + .25, t), t); X.hand(ctx, '¿qué hará?', x, y - 150, 44, ss(SEG(8) + .2, SEG(8) + .7, t)); };
});
// 9 — "El bus llegó." the bus pulls in, brakes, the door slides
const tLle = T(9, 'llegó');
S(CUT(9), CUT(10), 'sunset', (t) => {
  only(); dogAt(t, DX, DZ, 0, { sit: 1 - ss(tLle, tLle + .3, t) * .3, wag: 1 }); const k = easeOut(CUT(9) - .2, tLle + .3, t); bus.position.set(lerp(-26, -1.2, k), 0, -2.2);
  cam(v3(7, 1.3, -6.9), v3(-3, 1.8, -2.5), 50, shake(t, tLle + .25, .3, .25)); lens = { focus: 9, blur: 3 };
  fx = (t) => TK.stamp('6:00', W / 2, 360, 120, tLle, t, -.05, '#1f7fd8');
});
// 10 — "Se bajó un anciano ciego." the old man steps down: dark glasses, white cane
const tCie = T(10, 'ciego');
S(CUT(10), CUT(11), 'sunset', (t) => {
  only(viejo); bus.position.set(-1.2, 0, -2.2); bus.userData.door.position.z = -1.4; cane.visible = caneTip.visible = true; const k = ss(SEG(10), SEG(10) + .7, t);
  viejo.set(1.7, .35 * (1 - k), -3.4 - k * 1.1); viejo.draw({ face: 'content', facing: 1, look: [0, .2], armR: [-40, -60], t }); caneAt(1.7, -3.4 - k * 1.1, t); dogAt(t, DX, DZ, .4, { sit: .7, wag: 1.5 });
  cam(v3(6.2, 1.5, -4.7), v3(1.6, 1.4, -4.0), 44); lens = { focus: 4.8, blur: 6 };
  fx = (t) => { shades(viejo, ss(SEG(10), SEG(10) + .3, t)); F.pill('UN ANCIANO CIEGO', W / 2, 360, 66, '#3a3e48', tCie - .1, t); };
});
// 11 — "El perro se levantó," the dog stands up, ears up
S(CUT(11), CUT(12), 'sunset', (t) => {
  only(viejo); bus.position.set(-1.2, 0, -2.2); cane.visible = caneTip.visible = true; viejo.set(1.7, 0, -4.5); viejo.draw({ face: 'content', facing: 1, t }); caneAt(1.7, -4.5, t);
  const k = ss(SEG(11), SEG(11) + .4, t); dogAt(t, DX, DZ, -.5, { sit: 1 - k, wag: 2, look: -.1 });
  cam(v3(-1.0, .85, -3.3), v3(.6, .75, DZ), 42); lens = { focus: 2.8, blur: 10 };
  fx = (t) => TK.sticker('!', W / 2 + 160, 640, 140, '#ffd23f', SEG(11) + .2, t, .1);
});
// 12 — "se pegó a su pierna…" the dog presses against his leg; he smiles and touches its head
S(CUT(12), CUT(13), 'sunset', (t) => {
  only(viejo); bus.position.set(-1.2, 0, -2.2); cane.visible = caneTip.visible = true; viejo.set(1.7, 0, -4.5); viejo.draw({ face: 'happy', facing: -1, armL: [40, -40], t }); caneAt(1.7, -4.5, t);
  const k = ss(SEG(12) - .2, SEG(12) + .4, t); dogAt(t, lerp(DX, 1.15, k), lerp(DZ, -4.7, k), lerp(.4, Math.PI / 2, k), { sit: 0, wag: 2, hop: k < 1 });
  cam(v3(4.2, 1.3, -7.0), v3(1.4, 1.0, -4.6), 42); lens = { focus: 3.6, blur: 8 };
  fx = (t) => { shades(viejo); TK.sticker('♥', W / 2 - 160, 620, 110, '#e8453c', SEG(12) + .3, t, -.1); };
});
// 13 — "y lo guio, paso a paso, hasta su casa." walking down the street together; paw prints; the house lamp
const tGui = T(13, 'guio'), tCas = T(13, 'casa');
S(CUT(13), CUT(14), 'dusk', (t) => {
  only(viejo); cane.visible = caneTip.visible = true; const k = ss(SEG(13), tCas + .2, t), x = lerp(1.7, 15.4, k), z = lerp(-4.5, -7.2, k);
  viejo.set(x, SY, z); viejo.draw({ face: 'content', facing: 1, ...E.walkPose(t, .7), t }); caneAt(x, z, t, 1); dogAt(t, x - .55, z + .5, Math.PI / 2 - .3 * k, { wag: 1.5, hop: true });
  cam(v3(x - 3.6, 2.2, z + 5.4), v3(x + 1.2, 1.1, z - .6), 48); lens = { focus: 6, blur: 4 };
  fx = (t) => { shades(viejo); steps(t, SEG(13), 1.2, -4.2, x - .6, z + .5, 1); F.pill('PASO A PASO', W / 2, 360, 76, '#1fa86a', T(13, 'paso'), t); if (t > tCas - .1) { const [hx, hy] = TK.toScreen(16.8, SY + 2.3, -7.6); glow(hx, hy, 220, 1); F.pill('HASTA SU CASA', W / 2, 520, 62, '#c8602a', tCas - .1, t); } };
});
// 14 — "Nadie lo había notado." the girl, stunned, behind them
S(CUT(14), CUT(15), 'dusk', (t) => {
  only(nina, viejo); cane.visible = caneTip.visible = true; viejo.set(15.4, SY, -7.2); viejo.draw({ face: 'content', facing: 1, t }); caneAt(15.4, -7.2, t); dogAt(t, 14.9, -6.7, .2, { sit: 1, wag: 1 });
  nina.set(11.6, SY, -4.6); nina.draw({ face: 'awe', facing: 1, look: [.6, 0], armL: [150, -20], t });
  cam(v3(9.4, 1.4, -1.4), v3(12.8, 1.1, -5.6), 46); lens = { focus: 3.6, blur: 7 };
  fx = (t) => F.pill('NADIE LO HABÍA NOTADO', W / 2, 360, 60, '#141a3a', SEG(14), t);
});
// 15 — "El perro no estaba esperando a nadie." back at the stop next day: the dog sitting, girl beside it
S(CUT(15), CUT(16), 'sunset', (t) => {
  only(nina); dogAt(t, DX, DZ, 0, { sit: 1, wag: 1.2 }); nina.set(-.4, SY, DZ + .3); nina.draw({ face: 'smile', facing: 1, look: [.6, -.6], armR: [-60, -60], t });
  cam(v3(.6, 1.1, DZ + 3.4), v3(.3, .9, DZ), 44); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { HK_no(t); };
});
const HK_no = (t) => { const tNad = T(15, 'nadie'); TK.stamp('NO ESPERABA A NADIE', W / 2, 360, 72, tNad - .1, t, -.05, '#1f7fd8'); };
// 16 — "Alguien lo estaba esperando a ÉL." the old man waits at his door; the dog runs into his arms
const tEl = T(16, 'él');
S(CUT(16), END, 'dusk', (t) => {
  only(viejo); cane.visible = caneTip.visible = true; viejo.set(16, SY, -7.3); viejo.draw({ face: t > tEl ? 'love' : 'happy', facing: -1, armL: [120, -40], armR: [-120, 40], t }); caneAt(16, -7.3, t);
  const k = ss(SEG(16) - .1, tEl, t); dogAt(t, lerp(12.5, 15.6, k), lerp(-5.0, -6.8, k), Math.PI / 2 - .6, { wag: 2.5, hop: k < 1 });
  const e = easeOut(CUT(16), END, t); cam(v3(lerp(12.6, 13.2, e), lerp(1.5, 2.2, e), lerp(-3.2, -2.0, e)), v3(15.4, 1.3, -7.0), 46); lens = { focus: 5, blur: 6 };
  fx = (t) => { shades(viejo); const [hx, hy] = TK.toScreen(16.8, SY + 2.3, -7.6); glow(hx, hy, 260, 1); if (t > tEl) { E.bigText('A ÉL', W / 2, 380, 170, { color: '#ffd23f', stroke: INK, scale: backOut(tEl - .05, tEl + .2, t), rot: -.04 }); for (let i = 0; i < 4; i++) TK.sticker('♥', 260 + i * 190, 640 + (i % 2) * 60 - (t - tEl) * 40, 80, '#e8453c', tEl + i * .12, t, (i - 1.5) * .1); }
    TK.blackout(ss(END - .5, END, t)); };
});

E.run({
  duration: END, sets: { ST }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 34); L.cine(L.RICKS); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true, amp: 2.4, period: 1.2 } }, xfade: 3 / 30,
});
