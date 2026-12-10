// PROHIBIDO CUMPLIR 30 AÑOS — guion del usuario (canal historias con giro), cartoon 3D, grado cine, 60 fps, voz narrador Jorge, ~62 s.
// Un pueblo gris encerrado por un muro con una puerta enorme; guardias con máscara de gas; el pastel con la vela «30»;
// el recuerdo (sepia) de la mamá llevada a la puerta; la huida por el bosque con linternas; el empujón… y al otro lado
// un prado soleado, la mamá viva, todos los desaparecidos, y el letrero gigante «CUARENTENA» por fuera del muro.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
L.cine({ sat: 1.3, contrast: .42, split: 1, grain: .05, ca: 1.5 });
const { T, CUT, END, WD } = await K.timing('treinta');

const bio = (g, x, y, r, col = '#111') => { g.save(); g.translate(x, y); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = r * .16;
  for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * Math.PI * 2 / 3); g.beginPath(); g.arc(0, -r * .48, r * .42, 0, 7); g.stroke(); g.restore(); } g.beginPath(); g.arc(0, 0, r * .62, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, r * .14, 0, 7); g.fill(); g.restore(); };

// a wall with a huge double door (shared by both sides)
function makeWall(col, signed) {
  const G = new THREE.Group();
  for (const x of [-14, 14]) { const w = L.pbox(24, 8, 1.2, col, 'stone', { scale: .35 }); w.position.set(x, 4, 0); G.add(w); }
  const lint = L.pbox(4.6, 2.2, 1.3, col, 'stone', { scale: .35 }); lint.position.set(0, 6.9, 0); G.add(lint);
  for (let i = -26; i <= 26; i += 2) { const c = L.pbox(1.0, .7, 1.3, E.shade(col, -.08), 'stone'); c.position.set(i, 8.35, 0); G.add(c); }
  const leaves = []; for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 2.2, 0, signed ? -.1 : .1); G.add(p); const lf = L.pbox(2.2, 5.8, .25, '#4a3424', 'wood', { scale: 1.2 }); lf.position.set(-s * 1.1, 2.9, 0); p.add(lf);
    for (const y of [1.2, 2.9, 4.6]) { const b = L.pbox(2.2, .2, .32, '#2a2a30', 'metal', { metal: .5, rough: .4 }); b.position.set(-s * 1.1, y, 0); p.add(b); } leaves.push(p); }
  const light = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 5.8), new THREE.MeshBasicMaterial({ color: '#fff4d0', toneMapped: false })); light.position.set(0, 2.9, signed ? .1 : -.1); G.add(light);
  if (signed) { const sign = TK.board(1024, 360, 13, (g, w, h) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h); g.fillStyle = INK; for (let x = -40; x < w; x += 80) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 40, 0); g.lineTo(x, 40); g.lineTo(x - 40, 40); g.fill(); g.beginPath(); g.moveTo(x, h - 40); g.lineTo(x + 40, h - 40); g.lineTo(x, h); g.lineTo(x - 40, h); g.fill(); }
      bio(g, 130, h / 2, 90); bio(g, w - 130, h / 2, 90); TK.text(g, 'CUARENTENA', w / 2, h / 2 - 20, 130, '#c8181c'); TK.text(g, 'NO ACERCARSE · ZONA INFECTADA', w / 2, h / 2 + 80, 40, INK); });
    sign.position.set(0, 10.6, .75); G.add(sign); G.userData.sign = sign; }
  return { G, leaves, light, open: (k) => { leaves[0].rotation.y = (signed ? 1 : -1) * k * 1.3; leaves[1].rotation.y = (signed ? -1 : 1) * k * 1.3; } };
}

// =============== GREY VILLAGE (PU) ===============
const PU = new THREE.Group();
{ const g = L.terrain(200, 40, '#7a7a6e', .06, 'gravel', { scale: .5, flatR: 40, freq: .05, seed: 5 }); PU.add(g);
  const road = L.pbox(5, .03, 60, '#8a8478', 'gravel', { scale: .5 }); road.position.set(0, .02, 8); PU.add(road);
  E.srand(9); for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, z = 14 - Math.floor(i / 2) * 6.5; const h = TK.house(4, 4, ['#a8a090', '#9a9a8a', '#b0a890', '#8a8a80'][i % 4], ['#5a4a44', '#4a4a54'][i % 2], s * Math.PI / 2, { h: 2.6 }); h.position.set(s * 6, 0, z); PU.add(h); }
  for (const [x, z] of [[-11, -6], [11, -5], [-12, 6], [12, 9]]) { const t = TK.tree(1.2, x); t.position.set(x, 0, z); PU.add(t); } }
const WV = makeWall('#8a8a90', false); WV.G.position.set(0, 0, -14); PU.add(WV.G);
const lamp30 = new THREE.PointLight('#fff4d0', 0, 18, 1.3); lamp30.position.set(0, 3, -12); PU.add(lamp30);

// =============== ROOM (birthday) ===============
const R = TK.room({ wall: '#8a8aa0', wall2: '#7a7a90', floor: '#6a5a4a', door: '#4a3a2a', lampI: 3 }); const RM = R.G; R.bed.visible = false;
{ const { g, t } = R.sky.userData; g.fillStyle = '#9aa0a8'; g.fillRect(0, 0, 256, 256); t.needsUpdate = true; }
const cake = new THREE.Group(); cake.position.set(-2.6, 1.1, -2.1); RM.add(cake);
{ const b = L.pmesh(new THREE.CylinderGeometry(.28, .28, .22, 24), L.paint('#f4e2c8', 'grain')); b.position.y = .11; cake.add(b); const ic = L.pmesh(new THREE.CylinderGeometry(.29, .29, .05, 24), L.paint('#e86a8a', 'grain')); ic.position.y = .22; cake.add(ic);
  const c3 = TK.board(220, 140, .26, (g, w, h) => { TK.text(g, '30', w / 2, h / 2, 130, '#ffd23f', { stroke: 14 }); }); c3.position.set(0, .4, .05); c3.material.transparent = true; c3.material.alphaTest = .3; cake.add(c3); }
const cal = TK.board(220, 280, .9, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8283a'; g.fillRect(0, 0, w, 60); TK.text(g, 'MARZO', w / 2, 32, 38, '#fff'); g.fillStyle = '#8a8a8a';
  for (let i = 0; i < 28; i++) g.fillRect(16 + (i % 7) * 28, 80 + Math.floor(i / 7) * 48, 18, 16); g.strokeStyle = '#e0261c'; g.lineWidth = 8; g.beginPath(); g.ellipse(16 + 3 * 28 + 9, 80 + 2 * 48 + 8, 24, 22, 0, 0, 7); g.stroke(); });
cal.position.set(1.2, 2.4, -2.88); RM.add(cal);

// =============== FOREST at night (BO) ===============
const BO = new THREE.Group();
{ const g = L.terrain(160, 40, '#1e3a2a', .15, 'grass', { scale: .5, flatR: 10, freq: .06, seed: 2 }); BO.add(g); E.srand(3);
  for (let i = 0; i < 46; i++) { const x = E.rr(-24, 24), z = E.rr(-40, 8); if (Math.abs(x) < 2.2 && z > -14) continue; const t = TK.tree(E.rr(1.2, 2.2), i); t.position.set(x, 0, z); BO.add(t); } }
const moonLt = new THREE.PointLight('#8aa0ff', 0, 1); BO.add(moonLt);

// =============== OUTSIDE: sunny meadow (FU) ===============
const FU = new THREE.Group();
{ const g = L.terrain(200, 40, '#6ac24a', .12, 'grass', { scale: .5, flatR: 30, freq: .05, seed: 7 }); FU.add(g);
  E.srand(5); for (let i = 0; i < 18; i++) { const x = E.rr(-30, 30), z = E.rr(4, 40); const t = TK.tree(E.rr(1, 1.6), i + 40); t.position.set(x, 0, z); FU.add(t); }
  for (let i = 0; i < 40; i++) { const f = L.pmesh(new THREE.SphereGeometry(.07, 8, 6), L.paint(['#ffd23f', '#ff6a8a', '#ffffff'][i % 3], 'grain'), false); f.position.set(E.rr(-8, 8), .08, E.rr(-4, 6)); FU.add(f); }
  for (const [x, z] of [[-9, 4], [9, 6]]) { const h = TK.house(4, 4, '#f4e2b8', '#d8583a', 0, { h: 2.6 }); h.position.set(x, 0, z); FU.add(h); } }
const WO = makeWall('#9a9aa0', true); WO.G.position.set(0, 0, -6); WO.G.rotation.y = 0; FU.add(WO.G);
const guardsTop = [];

// =============== cast ===============
const yo = new Toon({ shirt: '#3a7ad8', pants: '#2a2f3a', collar: '#d8e4f4', hair: { color: '#3a2214', style: 'spiky' }, h: 1.78, seed: 15 });
const nino = new Toon({ shirt: '#ffd23f', pants: '#3a6ad8', pattern: 'stripes', patternColor: '#ffffff', hair: { color: '#3a2214', style: 'spiky' }, build: 'kid', seed: 15 });
const mama = new Toon({ shirt: '#e86a5a', pants: '#6a3a3a', hair: { color: '#5a3020', style: 'bun' }, h: 1.66, seed: 21 });
const mamaV = new Toon({ shirt: '#e86a5a', pants: '#6a3a3a', collar: '#f4e8e0', hair: { color: '#d8d8e0', style: 'bun' }, glasses: true, h: 1.62, seed: 21 });
const G1 = new Toon({ shirt: '#4a5a4a', pants: '#2a3028', hat: 'hood', hatColor: '#3a4a3a', belt: true, build: 'stout', h: 1.9, seed: 4 });
const G2 = new Toon({ shirt: '#4a5a4a', pants: '#2a3028', hat: 'hood', hatColor: '#3a4a3a', belt: true, build: 'stout', h: 1.86, seed: 8 });
const vict = new Toon({ shirt: '#c89a5a', pants: '#4a3a2a', hair: { color: '#2a1a10', style: 'side' }, h: 1.74, seed: 6 });
const crowd = [['#5aa88a', '#ececf0', 'side'], ['#c86a8a', '#8a5a3a', 'bun'], ['#8a6ad8', '#d8d8e0', 'none'], ['#e8853a', '#3a2214', 'spiky'], ['#3a8ad8', '#c8c8d0', 'bun'], ['#a8c84a', '#5a3a2a', 'side']]
  .map(([c, h, st], i) => new Toon({ shirt: c, pants: E.shade(c, -.25), hair: { color: h, style: st }, h: 1.6 + (i % 3) * .08, glasses: i === 2, seed: 30 + i }));
const cast = [yo, nino, mama, mamaV, G1, G2, vict, ...crowd];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); X.lie(c, false); });
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
// gas mask + goggles drawn over a guard's face
const mask = (light = false) => (g, J) => { const [x, y] = J.head; g.save(); g.lineWidth = 7; g.strokeStyle = INK;
  g.fillStyle = '#5a6058'; g.beginPath(); g.ellipse(x + 8, y + 42, 84, 58, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#2a2e2a'; g.beginPath(); g.ellipse(x + 20, y + 96, 34, 30, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#8a908a'; g.lineWidth = 4; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x + 20 + i * 10, y + 76); g.lineTo(x + 20 + i * 10, y + 116); g.stroke(); }
  g.lineWidth = 7; g.strokeStyle = INK; for (const dx of [-38, 46]) { g.fillStyle = '#c8ccd0'; g.beginPath(); g.arc(x + dx, y - 12, 32, 0, 7); g.fill(); g.stroke(); g.fillStyle = light ? '#ffe08a' : '#1a2a3a'; g.beginPath(); g.arc(x + dx, y - 12, 22, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x + dx - 8, y - 20, 7, 0, 7); g.fill(); }
  g.restore(); };
const torch = (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x, y); g.rotate(-.3); g.fillStyle = '#2a2a30'; g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.roundRect(-14, -50, 28, 70, 6); g.fill(); g.stroke(); g.fillStyle = '#ffe890'; g.beginPath(); g.ellipse(0, -52, 16, 7, 0, 0, 7); g.fill(); g.restore(); };
const guard = (c, x, z, o = {}) => { c.set(x, 0, z); c.draw(Object.assign({ face: 'stern', facing: o.facing ?? -1, look: [o.facing ?? -1, 0], armL: [10, 10], armR: [-10, -10], extra: mask(o.light) }, o.pose || {})); };
// 2D flashlight beams sweeping at the camera
function beams(t, a = 1, pts = [[300, 760], [800, 820]]) { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  pts.forEach(([x, y], i) => { const ang = Math.sin(t * 1.7 + i * 2) * .35 + (i ? .25 : -.25); const gr = ctx.createRadialGradient(x, y, 10, x, y, 1100); gr.addColorStop(0, `rgba(255,240,180,${.7 * a})`); gr.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ang - .25) * 1400, y + Math.cos(ang - .25) * 1400); ctx.lineTo(x + Math.sin(ang + .25) * 1400, y + Math.cos(ang + .25) * 1400); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(255,250,220,${a})`; ctx.beginPath(); ctx.arc(x, y, 26, 0, 7); ctx.fill(); }); ctx.restore(); }
const desat = (a) => { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = a; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H); ctx.restore(); };

const ENV = {
  grey: { skyTop: '#5a6070', skyBot: '#a8acb0', fog: ['#9a9ea4', 14, 70], hemiSky: '#c8ccd8', hemiGround: '#4a4a44', hemiI: 1.0, sunI: .9, sunColor: '#e0e4f0', sunDir: [-.4, .9, .6], exposure: 1.1, tint: '#e4e8f0' },
  room: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#d8dcf0', hemiGround: '#4a4040', hemiI: 1.0, sunI: 1.0, sunColor: '#e8ecff', sunDir: [.4, .9, .9], exposure: 1.1, tint: '#eef0fa' },
  sepia: { skyTop: '#8a7a5a', skyBot: '#d8c8a0', fog: ['#c8b890', 14, 70], hemiSky: '#f0e0c0', hemiGround: '#5a4a34', hemiI: 1.1, sunI: 1.2, sunColor: '#ffe0b0', sunDir: [-.4, .9, .6], exposure: 1.1, tint: '#fff0d8' },
  forest: { skyTop: '#03050e', skyBot: '#0e1630', fog: ['#0a1020', 8, 40], hemiSky: '#5a6aa8', hemiGround: '#0a0e0a', hemiI: .75, sunI: .55, sunColor: '#a8b8f0', sunDir: [.3, .9, .6], stars: true, exposure: 1.12, tint: '#a8b8e8' },
  dusk: { skyTop: '#2a2a4a', skyBot: '#6a6a80', fog: ['#5a5a70', 12, 60], hemiSky: '#9a9ab8', hemiGround: '#2a2a2a', hemiI: .85, sunI: .7, sunColor: '#c8c8e0', sunDir: [-.4, .9, .6], exposure: 1.1, tint: '#d0d4e8' },
  sunny: { skyTop: '#2f8ae8', skyBot: '#d8f0ff', fog: ['#d8f0ff', 30, 140], hemiSky: '#d8ecff', hemiGround: '#6a8a4a', hemiI: 1.25, sunI: 2.4, sunColor: '#fff4d8', sunDir: [-.5, 1, .7], exposure: 1.12, tint: '#ffffff' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};

// ===================== SHOTS =====================
// 0 — "En mi pueblo está prohibido cumplir treinta años." the grey village, the huge wall at the end of the street
const C1 = CUT(1), tPro = T(0, 'prohibido'), tTre = T(0, 'treinta');
S(0, C1, 'PU', 'grey', (t, lt) => {
  only(PU); WV.open(0); WV.light.visible = false; const k = easeOut(0, C1, lt);
  E.cam(v3(lerp(.5, 0, k), lerp(7, 3.6, k), lerp(28, 18, k)), v3(0, lerp(3.4, 4.2, k), -14), 46, lerp(-3, 0, k)); lens = { focus: 26, blur: 3 };
  fx = (t) => { TK.title(t, ['PROHIBIDO', 'CUMPLIR 30'], C1 - .05, ['#ffffff', '#ff4a3a'], 300, 120); if (t > tTre) { TK.stamp('30', W / 2, 700, 260, tTre, t, -.1); } E.vignette(.55); };
});
// 1 — "Y hoy es mi cumpleaños." his room: a cake with a «30» candle, he stares at it terrified
const C2 = CUT(2), tCum = T(1, 'cumpleaños.');
S(C1, C2, 'RM', 'room', (t, lt) => {
  only(RM, yo);
  yo.set(-1.6, 0, -1.4); yo.draw({ face: t > tCum ? 'terror' : 'worried', facing: -1, look: [-1, .5], armL: [10, 10], armR: [-10, -10], sticker: 'sweat', stickerK: 1.1, t });
  E.cam(v3(lerp(-.6, -1.0, lt), 1.7, lerp(2.6, 2.2, lt)), v3(-2.1, 1.35, -1.8), 44, 2); lens = { focus: 2.6, blur: 10 };
  fx = (t) => { if (t > tCum - .1) F.pill('HOY CUMPLO 30', W / 2, 330, 80, '#c8283a', tCum - .1, t); E.vignette(.6); };
}, { hard: true });
// 2 — "Aquí nadie celebra ese día. Ese día vienen por ti." villagers shut their doors; masked guards march up the street
const C4 = CUT(4), tVie = T(3, 'vienen');
S(C2, C4, 'PU', 'grey', (t, lt) => {
  const marching = t > tVie - .3;
  if (!marching) { only(PU, crowd[0], crowd[1], crowd[3]); [[crowd[0], -2.4, 6], [crowd[1], 2.3, 5], [crowd[3], -1.6, 3]].forEach(([c, x, z], i) => { c.set(x, 0, z); c.draw({ back: true, facing: i % 2 ? 1 : -1, ...E.walkPose(t + i, .6, .5) }); });
    E.cam(v3(0, 2.4, 11), v3(0, 1.6, 3), 46, -2); lens = { focus: 8, blur: 4 }; }
  else { only(PU, G1, G2); const z = lerp(-2, 4, clamp((t - tVie + .3) / 2)); guard(G1, -.8, z, { facing: 1, pose: E.walkPose(t, .8, .6) }); guard(G2, .8, z - .6, { facing: -1, pose: E.walkPose(t + .3, .8, .6) });
    E.cam(v3(0, 1.0, z + 5.2), v3(0, 1.6, z), 46, shake(t, tVie, .15, .4)); lens = { focus: 5, blur: 8 }; }
  fx = (t) => { if (!marching) { F.pill('NADIE CELEBRA', W / 2, 330, 80, '#4a4a5a', C2 + .1, t); E.bigText('FIESTA', W / 2, 620, 130, { scale: backOut(C2 + .2, C2 + .4, t), color: '#ffd23f' }); if (t > C2 + .6) { ctx.save(); ctx.strokeStyle = '#e0261c'; ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(W / 2 - 110, 510); ctx.lineTo(W / 2 + 110, 730); ctx.stroke(); ctx.restore(); } }
    else TK.stamp('VIENEN POR TI', W / 2, 330, 96, tVie, t, -.08); E.vignette(.6); };
}, { hard: true });
// 3 — "Unos guardias con máscara te llevan hasta una puerta enorme, al final del muro." escorting a man to the door
const C5 = CUT(5), tMas = T(4, 'máscara'), tPue = T(4, 'puerta'), tMur = T(4, 'muro.');
S(C4, C5, 'PU', 'grey', (t, lt) => {
  only(PU, G1, G2, vict); WV.open(0); WV.light.visible = false; const w = clamp((t - C4) / (C5 - C4)); const z = lerp(-4, -10, w);
  guard(G1, -.9, z, { facing: 1, pose: { back: true, ...E.walkPose(t, .7, .5) } }); guard(G2, .9, z, { facing: -1, pose: { back: true, ...E.walkPose(t + .4, .7, .5) } });
  vict.set(0, 0, z - .2); vict.draw({ back: true, ...E.walkPose(t + .2, .7, .4), headTilt: -10 });
  const k = easeOut(0, C5 - C4, lt); E.cam(v3(lerp(1.2, .4, k), lerp(1.8, 3.2, k), lerp(z + 4, z + 8, k)), v3(0, lerp(1.8, 3.6, k), z - 3), 46, 0); lens = { focus: 6, blur: 5 };
  fx = (t) => { if (t > tMas - .1) F.pill('GUARDIAS CON MÁSCARA', W / 2, 330, 64, '#3a4a3a', tMas - .1, t); if (t > tPue) F.pill('UNA PUERTA ENORME', W / 2, 450, 64, '#4a3424', tPue, t); E.vignette(.6); };
}, { hard: true });
// 4 — "La cruzas y nadie te vuelve a ver." the door opens to white light, he walks in, it slams
const C6 = CUT(6), tCru = T(5, 'cruzas'), tNad = T(5, 'nadie');
S(C5, C6, 'PU', 'grey', (t, lt) => {
  only(PU, vict); const op = ss(C5, tCru, t) * (1 - ss(tNad + .2, C6 - .1, t)); WV.open(op); WV.light.visible = op > .02; lamp30.intensity = op * 30;
  const w = clamp((t - tCru + .2) / .8); vict.set(0, 0, lerp(-11.5, -14.6, w)); vict.draw({ back: true, ...E.walkPose(t, .6, .4) }); vict.group.visible = w < 1;
  E.cam(v3(0, 2.2, -4.5), v3(0, 3.0, -14), 46, 0); lens = { focus: 9, blur: 3 };
  fx = (t) => { if (t > tNad) TK.stamp('NADIE TE VUELVE A VER', W / 2, 330, 78, tNad, t, -.06); if (t > C6 - .15) E.flash(1 - (t - C6 + .15) / .15, '0,0,0'); E.vignette(.6); };
}, { hard: true });
// 5 — "Yo tenía ocho años cuando se llevaron a mi mamá." sepia flashback: the boy, mom between two guards
const C7 = CUT(7), tOch = T(6, 'ocho'), tLle = T(6, 'llevaron');
S(C6, C7, 'PU', 'sepia', (t, lt) => {
  only(PU, nino, mama, G1, G2); WV.open(0); WV.light.visible = false; const w = clamp((t - tLle) / 1.2);
  nino.set(-1.3, 0, 4.6); nino.draw({ face: t > tLle ? 'crying' : 'scared', facing: 1, look: [1, .3], armL: [100, 0], armR: [-10, -10], sticker: t > tLle ? 'tear' : null });
  mama.set(.4, 0, lerp(3.6, 2.6, w)); mama.draw({ face: 'sad', facing: -1, look: [-1, .2], armL: [10, 10], armR: [-60, 0] });
  guard(G1, -.4, lerp(3.2, 2.2, w), { facing: 1, pose: { armR: [-80, -20] } }); guard(G2, 1.3, lerp(3.2, 2.2, w), { facing: -1, pose: { armR: [-80, -20] } });
  E.cam(v3(-.6, 1.6, lerp(9.6, 9.0, lt)), v3(-.1, 1.2, 3.3), 44, -2); lens = { focus: 6, blur: 7 };
  fx = (t) => { TK.sepiaFrame(t, C6, 1); if (t > tOch) F.pill('YO TENÍA 8 AÑOS', W / 2, 330, 76, '#8a5a2a', tOch, t); E.vignette(.6); };
}, { hard: true });
// 6 — "Me dijo: «No tengas miedo». Y la puerta se cerró." mom kneels to him; then the door closes on her
const C9 = CUT(9), tNo = T(7, '«no'), tY8 = T(8, 'y'), tCer = T(8, 'cerró.');
S(C7, C9, 'PU', 'sepia', (t, lt) => {
  if (t < tY8 - .1) { only(PU, nino, mama); WV.open(0); WV.light.visible = false;
    nino.set(-.45, 0, 3.6); nino.draw({ face: 'crying', facing: 1, look: [1, .5], sticker: 'tear', armL: [10, 10], armR: [-10, -10] });
    mama.set(.45, -.3, 3.5); mama.draw({ face: 'sad', facing: -1, look: [-1, -.3], lean: 15, armL: [10, 10], armR: [-80, -20], talk: talk(t, tNo, tY8 - .3), sticker: 'tear', stickerK: .8 });
    E.cam(v3(0, 1.0, lerp(6.4, 6.0, lt)), v3(0, 1.05, 3.5), 40, 0); lens = { focus: 2.7, blur: 12 }; }
  else { only(PU, mama, nino); const cl = ss(tY8, tCer + .1, t); WV.open(1 - cl); WV.light.visible = cl < .98; lamp30.intensity = (1 - cl) * 30;
    mama.set(0, 0, -13.4); mama.draw({ back: true, facing: 1 }); mama.group.visible = cl < .6;
    nino.set(-.6, 0, -6); nino.draw({ back: true, facing: 1, armL: [120, 0], armR: [-10, -10] });
    E.cam(v3(-.4, 1.4, -2.4), v3(0, 2.6, -14), 46, shake(t, tCer, .3, .5)); lens = { focus: 8, blur: 4 }; }
  fx = (t) => { TK.sepiaFrame(t, C7, 1); if (t < tY8 - .1 && t > tNo) X.speech('«NO TENGAS\nMIEDO»', W / 2, 380, 70, tNo, t, { tail: 1 }); if (t > tCer) TK.stamp('¡PUM!', W / 2, 330, 120, tCer, t, -.1, '#ffffff'); E.vignette(.6); };
}, { hard: true });
// 7 — "Desde entonces juré que a mí no me atraparían." the grown man, fist clenched, in his room
const C10 = CUT(10), tJur = T(9, 'juré');
S(C9, C10, 'RM', 'room', (t, lt) => {
  only(RM, yo);
  yo.set(-.2, 0, -1.2); yo.draw({ face: 'determined', facing: 1, look: [.3, 0], armL: [10, 10], armR: [-120, -150], blink: bl(t, 2) });
  E.cam(v3(.2, 1.6, lerp(3.0, 2.4, lt)), v3(-.1, 1.5, -1.2), 42, -3); lens = { focus: 2.6, blur: 12 };
  fx = (t) => { if (t > tJur) TK.stamp('NO ME ATRAPARÁN', W / 2, 330, 86, tJur, t, -.06, '#ffd23f'); E.vignette(.55); };
}, { hard: true });
// 8 — "Anoche corrí al bosque. Corrí hasta que no pude más." running in the dark forest, then panting against a tree
const C12 = CUT(12), tHas = T(11, 'hasta'), tMas2 = T(11, 'más.');
S(C10, C12, 'BO', 'forest', (t, lt) => {
  only(BO, yo); const tired = t > tHas; const z = -lt * 4;
  if (!tired) { yo.set(0, 0, z); yo.draw(Object.assign(E.runPose(t, 2), { face: 'terror', facing: 1, look: [-1, 0], sticker: 'sweat', t })); E.cam(v3(1.4, 1.4, z + 4.4), v3(0, 1.3, z), 46, Math.sin(t * 8) * 2); lens = { focus: 4.6, blur: 6 }; }
  else { const zz = -(tHas - C10) * 4; yo.set(0, 0, zz); yo.draw({ face: 'strain', facing: -1, look: [0, .6], lean: 25, armL: [30, 20], armR: [-40, -20], sticker: 'sweat', stickerK: 1.3, squash: .03 * Math.sin(t * 12) }); E.cam(v3(.5, 1.5, zz + 3.0), v3(0, 1.2, zz), 44, -2); lens = { focus: 3, blur: 9 }; }
  fx = (t) => { if (!tired) { E.speedLines(t, .3, 'left', '180,200,255'); F.pill('ANOCHE', W / 2, 330, 80, '#1e2a5a', C10 + .05, t); } else F.pill('NO PUDE MÁS', W / 2, 330, 80, '#5a2a2a', tHas, t); E.vignette(.7); };
}, { hard: true });
// 9 — "Pero vi las linternas, escuché los pasos y me alcanzaron." flashlights swing at us; guards grab him
const C13 = CUT(13), tLin = T(12, 'linternas,'), tPas = T(12, 'pasos'), tAlc = T(12, 'alcanzaron.');
S(C12, C13, 'BO', 'forest', (t, lt) => {
  const grab = t > tAlc - .1; only(BO, yo, ...(grab || t > tPas ? [G1, G2] : []));
  yo.set(0, 0, -8); yo.draw({ face: 'terror', facing: 1, look: [1, 0], armL: grab ? [120, 20] : [10, 10], armR: grab ? [-120, -20] : [-60, -40], sticker: 'shiver', t });
  const g = ss(tPas, tAlc, t); guard(G1, lerp(-3, -.8, g), -8.2, { facing: 1, light: true, pose: { armL: [90, 0], armR: [-60, -20], extra: undefined } }); guard(G2, lerp(3, .8, g), -8.3, { facing: -1, light: true, pose: { armR: [-90, 0] } });
  G1.draw({ face: 'stern', facing: 1, armL: [90, 0], armR: [-80, -10], extra: (gg, J) => { mask(true)(gg, J); torch(gg, J); } });
  E.cam(v3(0, 1.5, -4.6), v3(0, 1.35, -8), 44, shake(t, tAlc, .4, .5)); lens = { focus: 3.4, blur: 7 };
  fx = (t) => { if (t > tLin - .1) beams(t, ss(tLin - .1, tLin + .2, t) * (1 - ss(tAlc + .2, tAlc + .5, t)), [[200, 820], [880, 760]]); if (t > tPas) { TK.stamp('¡PASOS!', W / 2, 330, 96, tPas, t, .06, '#ffffff'); } if (t > tAlc) { E.flash((1 - (t - tAlc) / .15) * .5); TK.stamp('¡ME ALCANZARON!', W / 2, 470, 86, tAlc, t, -.08); } E.vignette(.65); };
}, { hard: true });
// 10 — "Me arrastraron hasta la puerta. Grité, supliqué, pero nadie me ayudó." dragged toward the door, villagers look away
const C15 = CUT(15), tGri = T(14, 'grité,'), tNad14 = T(14, 'nadie');
S(C13, C15, 'PU', 'dusk', (t, lt) => {
  only(PU, yo, G1, G2, crowd[0], crowd[2], crowd[4]); WV.open(0); WV.light.visible = false; const z = lerp(-4, -9, clamp((t - C13) / (C15 - C13)));
  yo.set(0, .25, z); yo.draw({ rot: -18, face: t > tGri ? 'scream' : 'terror', facing: 1, look: [1, 0], armL: [130, 10], armR: [-130, -10], legL: [40, -10], legR: [30, -10], talk: talk(t, tGri, tNad14), sticker: 'tear', t });
  guard(G1, -.9, z - .4, { facing: 1, pose: { back: true, ...E.walkPose(t, .8, .5), armR: [-140, 0] } }); guard(G2, .9, z - .4, { facing: -1, pose: { back: true, ...E.walkPose(t + .4, .8, .5), armR: [-140, 0] } });
  [[crowd[0], -3.0, z + 1.5], [crowd[2], 3.0, z + 2.0], [crowd[4], -3.3, z + 3.5]].forEach(([c, x, zz], i) => { c.set(x, 0, zz); c.draw({ face: t > tNad14 ? 'sad' : 'worried', back: t > tNad14 + .1 * i, facing: x < 0 ? 1 : -1, look: [x < 0 ? 1 : -1, 0], armL: [10, 10], armR: [-10, -10] }); });
  E.cam(v3(lerp(.4, -.2, lt / 3), 1.8, z + 6.4), v3(0, 1.5, z), 46, -2); lens = { focus: 6, blur: 6 };
  fx = (t) => { if (t > tGri) X.speech('¡SUÉLTENME!', W / 2 - 60, 430, 70, tGri, t, { tail: 1 }); if (t > tNad14) F.pill('NADIE ME AYUDÓ', W / 2, 330, 76, '#3a3a5a', tNad14, t); E.vignette(.6); };
}, { hard: true });
// 11 — "Me empujaron." the door opens a crack, he's shoved into the white light
const C16 = CUT(16), tEmp = T(15, 'empujaron.');
S(C15, C16, 'PU', 'dusk', (t, lt) => {
  only(PU, yo, G1, G2); const op = ss(C15, tEmp, t); WV.open(op * .7); WV.light.visible = op > .02; lamp30.intensity = op * 30;
  const push = ss(tEmp, tEmp + .3, t); yo.set(0, 0, lerp(-11.6, -14, push)); yo.draw({ back: true, facing: 1, rot: push * 25, armL: [150, 0], armR: [-150, 0] });
  guard(G1, -.8, -10.9, { facing: 1, pose: { back: true, armR: [-100 + push * 10, 0] } }); guard(G2, .8, -10.9, { facing: -1, pose: { back: true, armR: [-100, 0] } });
  E.cam(v3(0, 1.6, -6.6), v3(0, 2.2, -13), 46, shake(t, tEmp, .5, .5)); lens = { focus: 5, blur: 5 };
  fx = (t) => { if (t > tEmp) { TK.stamp('¡ME EMPUJARON!', W / 2, 330, 90, tEmp, t, -.08); E.flash(ss(tEmp + .2, C16, t), '255,250,235'); } E.vignette(.55); };
}, { hard: true });
// 12 — "Cerré los ojos y esperé la muerte." white void, his face, eyes shut
const C17 = CUT(17), tMue = T(16, 'muerte.');
S(C16, C17, 'FU', 'sunny', (t, lt) => {
  only(FU, yo); yo.set(0, 0, -2); yo.draw({ face: 'pain', facing: 1, look: [0, 0], armL: [60, -120], armR: [-60, 120], headTilt: -6, sticker: 'shiver', t });
  E.cam(v3(0, 1.6, lerp(.4, .1, lt / 2)), v3(0, 1.55, -2), 40, 0); lens = { focus: 2.2, blur: 16 };
  fx = (t) => { ctx.save(); ctx.fillStyle = 'rgba(255,252,240,.82)'; ctx.fillRect(0, 0, W, H); ctx.restore(); ctx.save(); ctx.globalAlpha = .9; const [x, y] = TK.toScreen(0, 1.55, -2); ctx.restore();
    if (t > tMue - .1) TK.stamp('ESPERÉ LA MUERTE', W / 2, 330, 84, tMue - .1, t, -.05, '#1c1519'); E.vignette(.35); };
}, { hard: true });
// 13 — "Pero sentí un abrazo. Abrí los ojos y era mi mamá." old mom hugging him in a sunny meadow
const C19 = CUT(19), tAbr = T(17, 'abrazo.'), tAbri = T(18, 'abrí'), tMam = T(18, 'mamá.');
S(C17, C19, 'FU', 'sunny', (t, lt) => {
  only(FU, yo, mamaV); const open = t > tAbri + .2;
  yo.set(.32, 0, 1.0); yo.draw({ face: open ? (t > tMam ? 'awe' : 'shock') : 'pain', facing: -1, look: [-1, 0], armL: [10, 10], armR: [-60, -60] });
  mamaV.set(-.32, 0, 1.15); mamaV.draw({ face: 'crying', facing: 1, look: [1, .2], lean: 10, armL: [10, 10], armR: [-80, -40], sticker: 'tear' });
  const k = easeOut(0, C19 - C17, lt); E.cam(v3(lerp(.2, 0, k), 1.55, lerp(4.8, 3.6, k)), v3(0, 1.4, 1.0), 44, 0); lens = { focus: lerp(3.8, 2.6, k), blur: 12 };
  fx = (t) => { E.flash(1 - (t - C17) / .5, '255,252,240'); X.rays(t, .5, W / 2, -100); if (t > tAbr) F.pill('UN ABRAZO', W / 2, 330, 80, '#e8853a', tAbr, t); if (t > tMam - .1) TK.stamp('¡MI MAMÁ!', W / 2, 470, 110, tMam - .1, t, -.06, '#e8453c'); E.vignette(.35); };
}, { hard: true });
// 14 — "Más vieja, llorando, pero viva." close on old mom
const C20 = CUT(20), tVie19 = T(19, 'vieja,'), tLlo = T(19, 'llorando,'), tViv = T(19, 'viva.');
S(C19, C20, 'FU', 'sunny', (t, lt) => {
  only(FU, mamaV); mamaV.set(0, 0, 1); mamaV.draw({ face: t > tViv ? 'blissful' : 'crying', facing: 1, look: [.3, .1], armL: [10, 10], armR: [-10, -10], sticker: t > tViv ? 'sparkle' : 'tear', stickerK: 1.2 });
  E.cam(v3(.1, 1.55, lerp(3.4, 3.1, lt)), v3(0, 1.4, 1), 42, 1); lens = { focus: 2.2, blur: 13 };
  fx = (t) => { [['MÁS VIEJA', tVie19, '#8a8a9a', 330], ['LLORANDO', tLlo, '#3a7ad8', 450], ['¡PERO VIVA!', tViv, '#2f8a4a', 570]].forEach(([s, t0, c, y]) => { if (t > t0 - .05) F.pill(s, W / 2, y, 72, c, t0 - .05, t); }); E.vignette(.35); };
}, { hard: true });
// 15 — "Detrás de ella estaban todos los que habían desaparecido." the whole crowd, including the man from before
const C21 = CUT(21), tTod = T(20, 'todos');
S(C20, C21, 'FU', 'sunny', (t, lt) => {
  only(FU, mamaV, vict, ...crowd);
  mamaV.set(0, 0, 1.6); mamaV.draw({ face: 'smile', facing: 1, look: [.5, 0], armL: [10, 10], armR: [-10, -10] });
  vict.set(-1.3, 0, -.4); vict.draw({ face: 'happy', facing: 1, armL: [150, 20], armR: [-10, -10] });
  crowd.forEach((c, i) => { const x = [-2.4, 1.3, 2.4, -.6, .7, -1.9][i], z = [-1.4, -.6, -1.8, -2.4, -3.0, -3.2][i]; c.set(x, 0, z); c.draw({ face: ['happy', 'smile', 'grin', 'content', 'happy', 'smile'][i], facing: x < 0 ? 1 : -1, armL: i % 2 ? [150, 10] : [10, 10], armR: [-10, -10], blink: bl(t, i) }); });
  const k = easeOut(0, C21 - C20, lt); E.cam(v3(0, lerp(1.6, 2.6, k), lerp(4.2, 8.6, k)), v3(0, 1.3, -1), 46, 0); lens = { focus: lerp(2.6, 9, k), blur: lerp(10, 3, k) };
  fx = (t) => { if (t > tTod) F.pill('TODOS LOS DESAPARECIDOS', W / 2, 330, 64, '#7a3ad8', tTod, t); E.vignette(.35); };
}, { hard: true });
// 16 — "«¿Por qué nunca volviste por mí?», le grité." him shouting, angry and crying
const C22 = CUT(22);
S(C21, C22, 'FU', 'sunny', (t, lt) => {
  only(FU, yo); yo.set(0, 0, 1); yo.draw({ face: 'furious', facing: -1, look: [-1, 0], lean: -10, armL: [40, -30], armR: [-40, 30], talk: talk(t, C21 + .05, C22 - .3), sticker: 'tear', stickerK: 1.2 });
  E.cam(v3(-.3, 1.5, lerp(3.6, 3.2, lt)), v3(0, 1.4, 1), 42, shake(t, T(21, 'grité.'), .2, .4)); lens = { focus: 2.4, blur: 13 };
  fx = (t) => { X.speech('«¿POR QUÉ NUNCA\nVOLVISTE POR MÍ?»', W / 2, 380, 64, C21 + .05, t, { tail: -1 }); E.vignette(.4); };
}, { hard: true });
// 17 — "Ella no respondió. Solo señaló el muro." mom silent, points past him
const C24 = CUT(24), tSen = T(23, 'señaló');
S(C22, C24, 'FU', 'sunny', (t, lt) => {
  only(FU, mamaV, yo); const p = ss(tSen - .1, tSen + .3, t);
  mamaV.set(-.35, 0, 1.4); mamaV.draw({ face: 'sad', facing: 1, look: [1, -.4], armL: [10, 10], armR: [lerp(-10, -100, p), lerp(-10, 10, p)] });
  yo.set(.4, 0, 1.2); yo.draw({ face: p > .5 ? 'think' : 'sad', facing: p > .5 ? 1 : -1, look: [p > .5 ? 1 : -1, 0], armL: [10, 10], armR: [-10, -10] });
  E.cam(v3(-.2, 1.5, lerp(5.0, 4.4, lt)), v3(0, 1.35, 1.2), 44, 0); lens = { focus: 3.6, blur: 10 };
  fx = (t) => { F.pill('NO RESPONDIÓ', W / 2, 330, 76, '#4a4a5a', C22 + .05, t); if (t > tSen) F.pill('SEÑALÓ EL MURO', W / 2, 450, 72, '#8a5a2a', tSen, t); E.vignette(.4); };
}, { hard: true });
// 18 — "Por fuera había un letrero gigante que decía: «Cuarentena»." the wall from outside, tilt up to the giant sign
const C25 = CUT(25), tLet = T(24, 'letrero'), tCua = T(24, '«cuarentena».');
S(C24, C25, 'FU', 'sunny', (t, lt) => {
  only(FU, yo); WO.open(0); WO.light.visible = false; yo.set(0, 0, 2); yo.draw({ back: true, facing: 1 });
  const k = easeOut(0, C25 - C24 - .3, lt); E.cam(v3(0, lerp(1.6, 7, k), lerp(9, 25, k)), v3(0, lerp(3, 9.4, k), -6), 46, 0); lens = { focus: 28, blur: 2 };
  fx = (t) => { if (t > tCua) { E.flash((1 - (t - tCua) / .15) * .5); TK.stamp('CUARENTENA', W / 2, 1520, 120, tCua, t, -.06); } E.vignette(.4); };
}, { hard: true });
// 19 — "Entonces entendí por qué los guardias usaban máscara." a guard on our side, gas mask in the sun; he realizes
const C26 = CUT(26), tEnt = T(25, 'entendí'), tMsc = T(25, 'máscara.');
S(C25, C26, 'FU', 'sunny', (t, lt) => {
  only(FU, yo, G1); WO.open(0); WO.light.visible = false;
  yo.set(-.4, 0, 1.0); yo.draw({ face: t > tEnt ? 'shock' : 'think', facing: 1, look: [1, .2], armL: [10, 10], armR: [-30, -140], sticker: t > tEnt ? 'exclaim' : null, stickerK: 1.2 });
  guard(G1, .55, .2, { facing: -1, pose: { armL: [10, 10], armR: [-10, -10] } });
  E.cam(v3(0, 1.5, lerp(4.4, 3.9, lt)), v3(.05, 1.4, .6), 44, 0); lens = { focus: 3.6, blur: 9 };
  fx = (t) => { if (t > tMsc - .1) { const [x, y] = TK.toScreen(.55, 1.7, .2); F.pulse(x, y, t, tMsc - .1, '255,210,60', 60, 220); F.pill('¡LAS MÁSCARAS!', W / 2, 330, 80, '#3a4a3a', tMsc - .1, t); } E.vignette(.4); };
}, { hard: true });
// 20 — «Hijo, los enfermos eran ustedes. Y el virus solo muere a los treinta.» mom close, the grey village behind the wall
const tEnf = T(26, 'enfermos'), tVir = T(27, 'virus'), t30 = T(27, 'treinta.»');
S(C26, END, 'FU', 'sunny', (t, lt) => {
  only(FU, mamaV, yo); WO.open(0); WO.light.visible = false;
  mamaV.set(-.35, 0, 2.6); mamaV.draw({ face: 'sad', facing: 1, look: [1, .2], armL: [10, 10], armR: [-60, -30], talk: talk(t, C26 + .05, t30 + .3) });
  yo.set(.4, 0, 2.4); yo.draw({ face: t > t30 ? 'terror' : 'shock', facing: -1, look: [-1, 0], armL: [10, 10], armR: [-10, -10], sticker: t > tVir ? 'sweat' : null, t });
  const k = easeOut(t30, END, t); E.cam(v3(lerp(-.2, 0, k), lerp(1.5, 3.4, k), lerp(5.6, 13, k)), v3(0, lerp(1.4, 4.4, k), 1), 44, 0); lens = { focus: lerp(3.4, 10, k), blur: lerp(10, 3, k) };
  fx = (t) => { X.speech('«HIJO, LOS ENFERMOS\nERAN USTEDES»', W / 2, 360, 60, C26 + .05, t, { tail: -1 }); if (t > tEnf) F.pill('LOS ENFERMOS ERAN ELLOS', W / 2, 1520, 58, '#2f8a4a', tEnf, t);
    if (t > tVir - .05) TK.stamp('EL VIRUS MUERE A LOS 30', W / 2, 560, 78, tVir - .05, t, -.06); TK.blackout(ss(END - .5, END, t)); E.vignette(.4); };
}, { hard: true });

E.run({
  duration: END, sets: { PU, RM, BO, FU }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, 0), 30); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.1, push: .045, kick: .12 }, xfade: 4 / 30,
});
