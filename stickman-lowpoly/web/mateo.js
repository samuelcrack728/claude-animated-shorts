// LE PAGABAN POR PERDER — guion del usuario (canal historias con giro), cartoon 3D, grado cine, 60 fps, voz narrador Jorge, ~63 s.
// Mateo juega ajedrez en el parque por monedas; el empresario del sobre; los domingos perdiendo a propósito contra el viejo
// que celebra como un niño; los cafés y las historias; el sobre devuelto; la silla vacía; el abogado con el tablero
// y la carta del campeón nacional; la herencia… y la última partida que por fin gana él.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as Q from './quekit.js';
import * as X from './twistkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
L.cine({ sat: 1.3, contrast: .42, split: 1, grain: .05, ca: 1.5 });
const { T, CUT, END, WD } = await K.timing('mateo');

// ---------- chess set ----------
function chessSet() {
  const G = new THREE.Group();
  const board = TK.board(512, 512, .62, (g, w) => { const s = w / 8; for (let i = 0; i < 64; i++) { g.fillStyle = (i + Math.floor(i / 8)) % 2 ? '#6a3e22' : '#f0d8a8'; g.fillRect((i % 8) * s, Math.floor(i / 8) * s, s, s); } g.lineWidth = 10; g.strokeStyle = '#3a2010'; g.strokeRect(0, 0, w, w); });
  board.rotation.x = -Math.PI / 2; board.position.y = .025; G.add(board); const base = L.rbox(.68, .04, .68, .01, '#4a2a14', 'wood'); G.add(base);
  const pieces = [];
  const mk = (col, king) => { const p = new THREE.Group(); const m = L.paint(col, 'grain', { rough: .35 });
    const b = L.pmesh(new THREE.CylinderGeometry(.022, .03, .02, 14), m); b.position.y = .01; p.add(b); const s = L.pmesh(new THREE.CylinderGeometry(.012, .02, king ? .08 : .045, 12), m); s.position.y = king ? .06 : .04; p.add(s);
    const h = L.pmesh(new THREE.SphereGeometry(king ? .02 : .016, 12, 10), m); h.position.y = king ? .11 : .07; p.add(h); if (king) { const c = L.pbox(.008, .035, .008, col, 'grain'); c.position.y = .14; p.add(c); const c2 = L.pbox(.025, .008, .008, col, 'grain'); c2.position.y = .145; p.add(c2); } return p; };
  E.srand(5); for (let i = 0; i < 14; i++) { const white = i < 7; const p = mk(white ? '#f4f0e8' : '#2a2226', i === 0 || i === 7); const sq = .0775;
    p.position.set((E.ri ? 0 : 0) + (-3.5 + Math.floor(E.rr(0, 8))) * sq, .025, (white ? 1.5 + Math.floor(E.rr(0, 2)) : -2.5 - Math.floor(E.rr(0, 2))) * sq); G.add(p); pieces.push(p); }
  pieces[0].position.set(.5 * .0775, .025, 3.5 * .0775); pieces[7].position.set(-.5 * .0775, .025, -3.5 * .0775);
  return { G, pieces, wKing: pieces[0], bKing: pieces[7] };
}
const parkTable = () => { const g = new THREE.Group(); const top = L.pmesh(new THREE.CylinderGeometry(.5, .5, .08, 28), L.paint('#c8c0b0', 'stone')); top.position.y = .78; g.add(top);
  const leg = L.pmesh(new THREE.CylinderGeometry(.14, .22, .78, 16), L.paint('#a8a090', 'stone')); leg.position.y = .39; g.add(leg); return g; };
const stool = () => { const g = new THREE.Group(); const s = L.pmesh(new THREE.CylinderGeometry(.24, .2, .46, 18), L.paint('#a8a090', 'stone')); s.position.y = .23; g.add(s); return g; };

// =============== PARK (PQ) ===============
const PQ = new THREE.Group();
{ const g = L.terrain(200, 40, '#5aa84a', .08, 'grass', { scale: .5, flatR: 30, freq: .05, seed: 4 }); PQ.add(g);
  const plaza = L.pmesh(new THREE.CylinderGeometry(4.2, 4.2, .05, 40), L.paint('#d8c8a8', 'stone', { scale: .6 })); plaza.position.y = .02; PQ.add(plaza);
  E.srand(7); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + .2, r = E.rr(7, 13); const t = TK.tree(E.rr(1.2, 1.8), i); t.position.set(Math.cos(a) * r, 0, Math.sin(a) * r - 2); PQ.add(t); }
  for (const x of [-3.2, 3.2]) { const lp = L.pbox(.1, 3.2, .1, '#2a2a30', 'metal'); lp.position.set(x, 1.6, -3.4); PQ.add(lp); const b = L.pmesh(new THREE.SphereGeometry(.2, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff4d0', toneMapped: false }), false); b.position.set(x, 3.3, -3.4); PQ.add(b); }
  const bench = L.rbox(2.2, .1, .5, .03, '#8a5634', 'wood'); bench.position.set(3.6, .5, -1.2); bench.rotation.y = -.6; PQ.add(bench); }
const tbl = parkTable(); PQ.add(tbl);
const stA = stool(); stA.position.set(-.72, 0, 0); PQ.add(stA); const stB = stool(); stB.position.set(.72, 0, 0); PQ.add(stB);
const CS = chessSet(); CS.G.position.set(0, .82, 0); CS.G.rotation.y = Math.PI / 2; CS.G.scale.setScalar(.75); PQ.add(CS.G);
const envl = TK.board(200, 120, .3, (g, w, h) => { g.fillStyle = '#f4e8c8'; g.fillRect(0, 0, w, h); g.lineWidth = 6; g.strokeStyle = '#8a6a3a'; g.strokeRect(3, 3, w - 6, h - 6); g.beginPath(); g.moveTo(3, 3); g.lineTo(w / 2, h * .6); g.lineTo(w - 3, 3); g.stroke(); TK.text(g, '$', w / 2, h * .78, 34, '#2f8a4a'); });
envl.rotation.x = -Math.PI / 2; envl.position.set(-.3, .83, .25); PQ.add(envl);
const cups = []; for (const x of [-.32, .32]) { const c = new THREE.Group(); c.position.set(x, .82, -.2); PQ.add(c); const b = L.pmesh(new THREE.CylinderGeometry(.06, .05, .1, 16), L.paint('#ffffff', 'grain')); b.position.y = .05; c.add(b);
  const cf = L.pmesh(new THREE.CylinderGeometry(.052, .052, .01, 16), L.paint('#5a3218', 'grain')); cf.position.y = .1; c.add(cf); const sau = L.pmesh(new THREE.CylinderGeometry(.1, .09, .015, 20), L.paint('#ffffff', 'grain')); c.add(sau); cups.push(c); }
const leaves = (t, a = 1) => { if (a <= 0) return; ctx.save(); for (let i = 0; i < 26; i++) { E.srand(i * 13 + 1); const sp = E.rr(.08, .16), x = ((E.rr(0, 1) + t * sp * .4) % 1.2 - .1) * W, y = ((E.rr(0, 1) + t * sp) % 1.1 - .05) * H; ctx.globalAlpha = a * .9; ctx.save(); ctx.translate(x + Math.sin(t * 2 + i) * 30, y); ctx.rotate(t * 2 + i);
  ctx.fillStyle = ['#e8853a', '#d8583a', '#ffc040'][i % 3]; ctx.beginPath(); ctx.ellipse(0, 0, 18, 9, 0, 0, 7); ctx.fill(); ctx.restore(); } ctx.restore(); };

// =============== LAWYER'S OFFICE (OF) ===============
const R = TK.room({ wall: '#5a6a8a', wall2: '#4a5a7a', floor: '#6a4a34', door: '#3a2a1a', lampI: 5 }); const OF = R.G; R.bed.visible = false;
{ const { g, t } = R.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5aa8f0'); gr.addColorStop(1, '#d8f0ff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t.needsUpdate = true; }
R.desk.position.set(0, 0, -1.4); R.desk.scale.set(1.2, 1, 1.2);
const shelfB = L.rbox(2.4, 2.6, .4, .03, '#6a3e22', 'wood'); shelfB.position.set(2.6, 1.3, -2.7); OF.add(shelfB);
for (let i = 0; i < 12; i++) { const b = L.pbox(.12, .45, .3, ['#c8283a', '#2a6ad8', '#2f8a4a', '#e8a03a'][i % 4], 'grain'); b.position.set(1.7 + (i % 6) * .3, .6 + Math.floor(i / 6) * .9, -2.5); OF.add(b); }
const oldBoard = chessSet(); oldBoard.G.position.set(-.1, 1.12, -1.2); oldBoard.pieces.forEach(p => p.visible = false); OF.add(oldBoard.G);

// =============== cast ===============
const mateo = new Toon({ shirt: '#e8853a', pants: '#3a4a6a', hat: 'cap', hatColor: '#2a6ad8', hair: { color: '#2a1a10', style: 'side' }, h: 1.74, seed: 15 });
const mateoRico = new Toon({ shirt: '#2a2f3a', pants: '#1e222a', collar: '#ffffff', tie: '#c8a040', hair: { color: '#2a1a10', style: 'side' }, h: 1.74, seed: 15 });
const viejo = new Toon({ shirt: '#8a6a4a', pants: '#4a3a30', pattern: 'plaid', patternColor: '#c8a070', hat: 'flatcap', hatColor: '#5a4a3a', hair: { color: '#ececf0', style: 'side' }, beard: '#ececf0', glasses: true, build: 'stout', h: 1.66, seed: 11 });
const hijo = new Toon({ shirt: '#2a3a5a', pants: '#1e2433', collar: '#f4f4f8', tie: '#c8283a', hair: { color: '#3a2a1a', style: 'side' }, h: 1.82, seed: 3 });
const abogado = new Toon({ shirt: '#3a3a44', pants: '#26262e', collar: '#ffffff', tie: '#2a6ad8', hair: { color: '#8a8a90', style: 'side' }, glasses: true, h: 1.76, seed: 7 });
const cast = [mateo, mateoRico, viejo, hijo, abogado];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); X.lie(c, false); });
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
const SIT = (o) => Object.assign({}, E.POSES.sit, o);
const resetPQ = () => { envl.visible = false; cups.forEach(c => c.visible = false); CS.bKing.rotation.set(0, 0, 0); CS.wKing.rotation.set(0, 0, 0); CS.G.visible = true; };
const holdEnv = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y - 10); g.rotate(-.2); g.fillStyle = '#f4e8c8'; g.lineWidth = 5; g.strokeStyle = INK; g.fillRect(-46, -30, 92, 58); g.strokeRect(-46, -30, 92, 58); g.beginPath(); g.moveTo(-46, -30); g.lineTo(0, 4); g.lineTo(46, -30); g.stroke(); g.restore(); };
const holdLetter = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x - 20, y - 30); g.rotate(-.12); g.fillStyle = '#fbf3df'; g.lineWidth = 5; g.strokeStyle = INK; g.fillRect(-50, -66, 100, 132); g.strokeRect(-50, -66, 100, 132); g.strokeStyle = '#4a4a7a'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-36, -44 + i * 18); g.lineTo(36, -44 + i * 18); g.stroke(); } g.restore(); };
const coins = (x, y, t, t0, n = 6) => { for (let i = 0; i < n; i++) { const tt = t0 + i * .18; if (t < tt) continue; const q = clamp((t - tt) / .35); ctx.save(); ctx.translate(x + (i - n / 2) * 46, lerp(y - 260, y, q * q)); ctx.fillStyle = '#ffd23f'; ctx.lineWidth = 6; ctx.strokeStyle = '#8a6a14'; ctx.beginPath(); ctx.ellipse(0, 0, 30, 30 * (.4 + .6 * Math.abs(Math.cos(t * 9 + i))), 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); } };
const cashRain = (t, a = 1) => { if (a <= 0) return; for (let i = 0; i < 22; i++) { E.srand(i * 7 + 3); const x = E.rr(0, W), sp = E.rr(.25, .5), y = ((E.rr(0, 1) + t * sp) % 1.2 - .1) * H; ctx.save(); ctx.globalAlpha = a; ctx.translate(x + Math.sin(t * 3 + i) * 40, y); ctx.rotate(Math.sin(t * 2 + i) * .8);
  ctx.fillStyle = '#7fb27a'; ctx.lineWidth = 5; ctx.strokeStyle = '#2f5a34'; ctx.fillRect(-56, -26, 112, 52); ctx.strokeRect(-56, -26, 112, 52); TK.text(ctx, '$', 0, 2, 38, '#2f5a34'); ctx.restore(); } };
const confetti = (t, t0) => { if (t < t0) return; for (let i = 0; i < 40; i++) { E.srand(i * 5 + 2); const q = (t - t0) * E.rr(.6, 1.2); const x = W / 2 + E.rr(-1, 1) * 500 * Math.min(1, q * 2), y = 700 - 500 * q + 700 * q * q; if (y > H) continue; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 6 + i); ctx.fillStyle = ['#e8453c', '#ffd23f', '#3a8ad8', '#2f8a4a', '#c86ad8'][i % 5]; ctx.fillRect(-10, -5, 20, 10); ctx.restore(); } };
function scoreboard(t, t0, n, label) { if (t < t0) return; const k = backOut(t0, t0 + .2, t); ctx.save(); ctx.translate(W / 2, 520); ctx.scale(k, k); ctx.rotate(-.04);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12; ctx.fillStyle = '#1c1519'; E.roundRect(-300, -120, 600, 240, 30); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 8; ctx.strokeStyle = '#ffd23f'; ctx.stroke();
  TK.text(ctx, 'DERROTAS', 0, -66, 48, '#ffd23f'); TK.text(ctx, String(n), 0, 40, 130, '#ffffff'); ctx.restore(); if (label) F.pill(label, W / 2, 330, 80, '#c8283a', t0, t); }
function bigNote(t, t0, lines, o = {}) {
  if (t < t0) return; const pop = backOut(t0, t0 + .25, t), k = easeOut(t0 + .1, t0 + .45, t); ctx.save(); ctx.translate(W / 2, o.y ?? 640); ctx.rotate(-.03); ctx.scale(pop * (o.s ?? 1), pop * (o.s ?? 1));
  const w = 880, h = lerp(120, o.h ?? 520, k); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16; ctx.fillStyle = '#fbf3df'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 10); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(120,90,50,.3)'; ctx.lineWidth = 3; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-w / 2 + 30, -h / 2 + h * i / 5); ctx.lineTo(w / 2 - 30, -h / 2 + h * i / 5); ctx.stroke(); }
  if (k > .9) lines.forEach(([s, size, kk, col], i) => X.hand(ctx, s, 0, -h / 2 + 95 + i * size * 1.3, size, kk, col ?? '#2a2a5a'));
  ctx.restore();
}
function trophyClip(t, t0) { if (t < t0) return; const k = backOut(t0, t0 + .25, t); ctx.save(); ctx.translate(W / 2 + 40, 1500); ctx.rotate(.05); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; ctx.fillStyle = '#efe6cf'; ctx.fillRect(-300, -190, 600, 380); ctx.shadowColor = 'transparent'; ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(-300, -190, 600, 380);
  TK.text(ctx, 'EL DIARIO', 0, -150, 40, INK); ctx.fillStyle = INK; ctx.fillRect(-270, -122, 540, 6); TK.text(ctx, '¡CAMPEÓN', 120, -70, 54, '#a8283a'); TK.text(ctx, 'NACIONAL!', 120, -12, 54, '#a8283a');
  ctx.fillStyle = '#c8a040'; ctx.beginPath(); ctx.moveTo(-230, -80); ctx.lineTo(-90, -80); ctx.lineTo(-110, 20); ctx.quadraticCurveTo(-160, 50, -210, 20); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(-175, 30, 30, 50); ctx.strokeRect(-175, 30, 30, 50); ctx.fillRect(-210, 80, 100, 24); ctx.strokeRect(-210, 80, 100, 24);
  ctx.fillStyle = '#b8b0a0'; for (let i = 0; i < 4; i++) ctx.fillRect(-10, 40 + i * 30, 270, 14); ctx.restore(); }

const ENV = {
  day: { skyTop: '#2f8ae8', skyBot: '#d8f0ff', fog: ['#d8f0ff', 30, 140], hemiSky: '#d8ecff', hemiGround: '#6a8a4a', hemiI: 1.2, sunI: 2.3, sunColor: '#fff4d8', sunDir: [-.5, 1, .7], exposure: 1.1, tint: '#ffffff' },
  gold: { skyTop: '#e8853a', skyBot: '#ffe0a0', fog: ['#ffd8a0', 30, 140], hemiSky: '#ffe8c0', hemiGround: '#8a6a3a', hemiI: 1.25, sunI: 2.4, sunColor: '#ffd890', sunDir: [-.6, .7, .7], exposure: 1.12, tint: '#fff4e0' },
  autumn: { skyTop: '#6a7a9a', skyBot: '#d8c8b0', fog: ['#c8b8a0', 20, 110], hemiSky: '#e0d0c0', hemiGround: '#6a5a3a', hemiI: 1.0, sunI: 1.4, sunColor: '#ffd8b0', sunDir: [-.6, .7, .7], exposure: 1.08, tint: '#f0e8e0' },
  sepia: { skyTop: '#8a7a5a', skyBot: '#d8c8a0', fog: ['#c8b890', 20, 90], hemiSky: '#f0e0c0', hemiGround: '#5a4a34', hemiI: 1.15, sunI: 1.4, sunColor: '#ffe0b0', sunDir: [-.4, .9, .6], exposure: 1.1, tint: '#fff0d8' },
  office: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#e8ecff', hemiGround: '#5a4a3a', hemiI: 1.1, sunI: 1.2, sunColor: '#fff0dc', sunDir: [.4, .9, .9], exposure: 1.12, tint: '#f4f4fc' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
// standard 2-shot at the park table: Mateo left stool, viejo right stool
const tableShot = (lt, o = {}) => { E.cam(v3(o.x ?? 0, o.y ?? 1.55, lerp(o.z0 ?? 4.8, o.z1 ?? 4.3, clamp(lt / 3))), v3(0, o.ly ?? 1.05, 0), o.fov ?? 46, o.roll ?? 0); lens = { focus: o.focus ?? 3.6, blur: o.blur ?? 9 }; };

// ===================== SHOTS =====================
// 0 — "A Mateo le pagaban por perder." Mateo tips over his own king, an envelope of money on the table
const C1 = CUT(1), tPag = T(0, 'pagaban'), tPer = T(0, 'perder.');
S(0, C1, 'PQ', 'day', (t, lt) => {
  only(PQ, mateo, viejo); resetPQ(); envl.visible = true; CS.bKing.rotation.z = ss(tPer - .2, tPer + .2, t) * 1.5;
  mateo.set(-.72, .22, .05); mateo.draw(SIT({ face: t > tPer ? 'cheeky' : 'smug', facing: 1, look: [1, .5], armR: [-90, -10] }));
  viejo.set(.72, .22, .05); viejo.draw(SIT({ face: t > tPer ? 'happy' : 'think', facing: -1, look: [-1, .5] }));
  const k = easeOut(0, C1, lt); E.cam(v3(lerp(0, .1, k), lerp(2.6, 1.6, k), lerp(6.4, 4.6, k)), v3(0, 1.05, 0), 46, lerp(-3, 0, k)); lens = { focus: lerp(6.2, 4.5, k), blur: 7 };
  fx = (t) => { TK.title(t, ['LE PAGABAN', 'POR PERDER'], C1 - .05, ['#ffffff', '#ffd23f'], 300, 120); E.vignette(.45); };
});
// 1 — "Y así se hizo millonario." Mateo in a suit, money rain
const C2 = CUT(2), tMil = T(1, 'millonario.');
S(C1, C2, 'PQ', 'gold', (t, lt) => {
  only(PQ, mateoRico); resetPQ(); CS.G.visible = false;
  mateoRico.set(0, 0, 1.4); mateoRico.draw({ face: 'blissful', facing: 1, look: [.3, .3], armL: [150, 20], armR: [-150, -20], sticker: 'sparkle', stickerK: 1.3 });
  E.cam(v3(0, 1.4, lerp(4.0, 3.4, lt)), v3(0, 1.3, 1.4), 44, 2); lens = { focus: 2.4, blur: 12 };
  fx = (t) => { X.rays(t, .5, W / 2, -100); cashRain(t); if (t > tMil - .1) TK.stamp('MILLONARIO', W / 2, 330, 120, tMil - .1, t, -.08, '#ffd23f'); E.vignette(.4); };
}, { hard: true });
// 2 — "Mateo jugaba ajedrez en el parque por unas monedas." alone at the table, a cap of coins
const C3 = CUT(3), tAje = T(2, 'ajedrez'), tMon = T(2, 'monedas.');
S(C2, C3, 'PQ', 'day', (t, lt) => {
  only(PQ, mateo); resetPQ();
  mateo.set(-.72, .22, .05); mateo.draw(SIT({ face: 'smile', facing: 1, look: [1, .5], armR: [-80 + Math.sin(t * 3) * 8, -20], blink: bl(t, 1) }));
  const k = easeOut(0, C3 - C2, lt); E.cam(v3(lerp(-4, -1.4, k), lerp(3.4, 1.8, k), lerp(7, 3.6, k)), v3(-.4, 1.0, 0), 46, 0); lens = { focus: lerp(7.5, 3.5, k), blur: 6 };
  fx = (t) => { if (t > tAje) F.pill('AJEDREZ EN EL PARQUE', W / 2, 330, 66, '#2a6ad8', tAje, t); if (t > tMon - .1) { coins(W / 2, 560, t, tMon - .1, 5); TK.stamp('$ MONEDAS', W / 2, 700, 80, tMon + .3, t, .06, '#c8a040'); } E.vignette(.45); };
}, { hard: true });
// 3 — "Un día, un empresario se sentó frente a él y le puso un sobre en la mesa."
const C4 = CUT(4), tEmp = T(3, 'empresario'), tSob = T(3, 'sobre');
S(C3, C4, 'PQ', 'day', (t, lt) => {
  only(PQ, mateo, hijo); resetPQ(); envl.visible = t > tSob;
  mateo.set(-.72, .22, .05); mateo.draw(SIT({ face: t > tSob ? 'shock' : 'suspicious', facing: 1, look: [1, .3] }));
  const sit = ss(tEmp + .3, tEmp + .9, t); hijo.set(.72, lerp(0, .22, sit), lerp(1.4, .05, sit)); hijo.draw(Object.assign(sit < 1 ? E.walkPose(t, .8, .6 * (1 - sit)) : SIT({}), { face: 'stern', facing: -1, look: [-1, .3], armR: t > tSob - .4 ? [-100, 0] : [-10, -10] }));
  tableShot(lt, { focus: 3.6 });
  fx = (t) => { if (t > tEmp) F.pill('UN EMPRESARIO', W / 2, 330, 76, '#2a3a5a', tEmp, t); if (t > tSob) { const [x, y] = TK.toScreen(-.48, .85, .2); F.pulse(x, y, t, tSob, '255,210,60'); TK.stamp('UN SOBRE', W / 2, 470, 90, tSob, t, -.08, '#c8a040'); } E.vignette(.45); };
}, { hard: true });
// 4 — «Juega con mi papá cada domingo. Pero con una condición: déjalo ganar siempre.»
const C6 = CUT(6), tCon = T(5, 'condición:'), tDej = T(5, 'déjalo');
S(C4, C6, 'PQ', 'day', (t, lt) => {
  only(PQ, hijo, mateo); resetPQ(); envl.visible = true;
  hijo.set(.25, .22, .05); hijo.draw(SIT({ face: t > tDej ? 'stern' : 'neutral', facing: -1, look: [-1, .1], lean: -8, armR: [-90, -40], talk: talk(t, C4 + .05, C6 - .3) }));
  mateo.set(-1.2, .22, .3); mateo.draw(SIT({ face: t > tDej ? 'shock' : 'think', facing: 1, look: [1, 0] })); mateo.group.visible = t > tCon;
  E.cam(v3(.6, 1.55, lerp(2.6, 2.3, lt / 4)), v3(t > tCon ? -.3 : .25, 1.4, .05), 40, 0); lens = { focus: 2.4, blur: 13 };
  fx = (t) => { X.speech(t < tCon ? '«JUEGA CON MI PAPÁ\nCADA DOMINGO»' : '«DÉJALO GANAR\nSIEMPRE»', W / 2, 380, 64, t < tCon ? C4 + .05 : tCon, t, { tail: 1 }); if (t > tDej + .4) TK.stamp('CONDICIÓN', W / 2, 640, 90, tDej + .4, t, -.08); E.vignette(.5); };
}, { hard: true });
// 5 — "Mateo necesitaba el dinero y aceptó." he takes the envelope, handshake
const C7 = CUT(7), tAce = T(6, 'aceptó.');
S(C6, C7, 'PQ', 'day', (t, lt) => {
  only(PQ, mateo, hijo); resetPQ(); envl.visible = t < tAce - .2;
  mateo.set(-.4, 0, .9); mateo.draw({ face: t > tAce ? 'determined' : 'worried', facing: 1, look: [1, 0], armL: [10, 10], armR: [-90, 0], extra: t > tAce - .2 ? holdEnv : null });
  hijo.set(.45, 0, .9); hijo.draw({ face: 'smile', facing: -1, look: [-1, 0], armL: [10, 10], armR: [-90, 0] });
  E.cam(v3(0, 1.55, lerp(4.0, 3.6, lt)), v3(0, 1.35, .9), 42, 0); lens = { focus: 3.4, blur: 10 };
  fx = (t) => { if (t > C6 + .1) F.pill('NECESITABA EL DINERO', W / 2, 330, 64, '#2f8a4a', C6 + .1, t); if (t > tAce) TK.stamp('¡TRATO!', W / 2, 470, 110, tAce, t, -.1, '#ffd23f'); E.vignette(.45); };
}, { hard: true });
// 6 — "Perdió una partida. Perdió diez. Perdió cien." Sunday games, the defeats counter racing up
const C10 = CUT(10), t1 = T(7, 'una'), t10 = T(8, 'diez.'), t100 = T(9, 'cien.');
S(C7, C10, 'PQ', 'day', (t, lt) => {
  only(PQ, mateo, viejo); resetPQ(); CS.bKing.rotation.z = (t > t1 + .2 ? 1.5 : 0);
  mateo.set(-.72, .22, .05); mateo.draw(SIT({ face: t > t100 ? 'cheeky' : 'sad', facing: 1, look: [1, .5], armR: [-90, -10] }));
  viejo.set(.72, .22, .05); viejo.draw(SIT({ face: 'grin', facing: -1, look: [-1, .5], armL: [150, 20], armR: [-150, -20] }));
  tableShot(lt, { z0: 5.0, z1: 4.4, roll: Math.sin(t * 2) * 2 });
  fx = (t) => { const n = t < t10 ? 1 : t < t100 ? Math.round(lerp(1, 10, ss(t10 - .3, t10, t))) : Math.round(lerp(10, 100, ss(t100 - .3, t100 + .1, t))); scoreboard(t, C7, n, 'CADA DOMINGO'); if (t > t10 - .3 && t < t10 + .2) E.flash((1 - Math.abs(t - t10) / .2) * .3); if (t > t100) E.flash((1 - (t - t100) / .2) * .35); E.vignette(.45); };
}, { hard: true });
// 7 — "Y cada vez, el viejo levantaba los brazos y celebraba como un niño."
const C11 = CUT(11), tBra = T(10, 'brazos'), tNin = T(10, 'niño.');
S(C10, C11, 'PQ', 'day', (t, lt) => {
  only(PQ, viejo, mateo); resetPQ(); const j = Math.abs(Math.sin(t * 7));
  viejo.set(.6, t > tBra ? j * .25 : 0, .6); viejo.draw({ face: t > tBra ? 'happy' : 'smile', facing: -1, look: [-.5, -.3], armL: t > tBra ? [160, 10] : [10, 10], armR: t > tBra ? [-160, -10] : [-10, -10], squash: t > tBra ? -.05 * j : 0 });
  mateo.set(-.72, .22, .05); mateo.draw(SIT({ face: 'smile', facing: 1, look: [1, .3], armL: [40, 40], armR: [-40, -40] }));
  E.cam(v3(-.2, 1.5, lerp(4.2, 3.8, lt)), v3(.2, 1.3, .3), 44, 0); lens = { focus: 3.6, blur: 9 };
  fx = (t) => { confetti(t, tBra); if (t > tNin - .1) F.pill('COMO UN NIÑO', W / 2, 330, 80, '#e8453c', tNin - .1, t); E.vignette(.4); };
}, { hard: true });
// 8 — "Después de jugar, tomaban café. El viejo le contaba historias y Mateo le contaba sus problemas." golden hour
const C13 = CUT(13), tCaf = T(11, 'café.'), tHis = T(12, 'historias'), tPro = T(12, 'problemas.');
S(C11, C13, 'PQ', 'gold', (t, lt) => {
  only(PQ, mateo, viejo); resetPQ(); CS.G.visible = false; cups.forEach(c => c.visible = true); const mTalk = t > tHis + .5;
  mateo.set(-.72, .22, .05); mateo.draw(SIT({ face: mTalk ? 'sad' : 'happy', facing: 1, look: [1, .3], talk: mTalk ? talk(t, tHis + .5, C13) : 0 }));
  viejo.set(.72, .22, .05); viejo.draw(SIT({ face: mTalk ? 'think' : 'grin', facing: -1, look: [-1, .3], armR: mTalk ? [-30, -120] : [-120, -30], talk: !mTalk ? talk(t, tCaf, tHis + .5) : 0 }));
  tableShot(lt, { z0: 4.8, z1: 4.2, y: 1.5 });
  fx = (t) => { for (const c of cups) { const [x, y] = TK.toScreen(c.position.x, .95, c.position.z); TK.smoke(x, y - 20, t, .6); } if (t > tCaf - .1) F.pill('☕ CAFÉ', W / 2, 330, 76, '#7a4a26', tCaf - .1, t);
    if (t > tHis && !mTalk) Q.thinkIcon('star', W / 2 + 260, 560, 1, tHis, t); if (mTalk) Q.thinkText('PROBLEMAS…', W / 2 - 200, 560, 54, tHis + .5, t); E.vignette(.4); };
}, { hard: true });
// 9 — "Un domingo, Mateo devolvió el sobre. «Ya no me pague. Vengo porque quiero.»"
const C15 = CUT(15), tDev = T(13, 'devolvió'), tYa = T(14, '«ya'), tVen = T(14, 'vengo');
S(C13, C15, 'PQ', 'day', (t, lt) => {
  only(PQ, mateo, hijo); resetPQ(); const give = ss(tDev, tDev + .4, t);
  mateo.set(-.4, 0, .9); mateo.draw({ face: t > tVen ? 'blissful' : 'determined', facing: 1, look: [1, 0], armL: [10, 10], armR: [lerp(-30, -90, give), 0], extra: t < tYa ? holdEnv : null, talk: talk(t, tYa, C15 - .3) });
  hijo.set(.45, 0, .9); hijo.draw({ face: t > tVen ? 'awe' : 'shock', facing: -1, look: [-1, 0], armL: [10, 10], armR: t > tYa ? [-90, 0] : [-10, -10], extra: t > tYa ? holdEnv : null });
  E.cam(v3(0, 1.55, lerp(4.4, 4.0, lt / 3)), v3(0, 1.35, .9), 42, 0); lens = { focus: 3.4, blur: 10 };
  fx = (t) => { if (t > C13) F.pill('UN DOMINGO', W / 2, 330, 76, '#2a6ad8', C13 + .05, t); if (t > tYa) X.speech(t < tVen ? '«YA NO ME PAGUE»' : '«VENGO PORQUE\nQUIERO»', W / 2 - 60, 480, 66, t < tVen ? tYa : tVen, t, { tail: -1 }); E.vignette(.45); };
}, { hard: true });
// 10 — "Y siguió yendo. Y siguió perdiendo." montage: sunny Sunday, rainy Sunday (calendar pages)
const C17 = CUT(17), tPerd = T(16, 'perdiendo.');
S(C15, C17, 'PQ', 'autumn', (t, lt) => {
  only(PQ, mateo, viejo); resetPQ(); CS.bKing.rotation.z = t > tPerd + .2 ? 1.5 : 0;
  mateo.set(-.72, .22, .05); mateo.draw(SIT({ face: 'content', facing: 1, look: [1, .5], armR: [-90, -10] }));
  viejo.set(.72, .22, .05); viejo.draw(SIT({ face: t > tPerd + .2 ? 'happy' : 'think', facing: -1, look: [-1, .5], armL: t > tPerd + .2 ? [150, 20] : [20, 40] }));
  tableShot(lt, { x: Math.sin(lt) * .5, z0: 5.0, z1: 4.4 });
  fx = (t) => { leaves(t, .9); TK.calendarRain(t, C15, ['DOM', 'DOM', 'DOM', 'DOM', 'DOM']); if (t > tPerd) TK.stamp('Y SIGUIÓ PERDIENDO', W / 2, 330, 80, tPerd, t, -.06, '#ffd23f'); E.vignette(.45); };
}, { hard: true });
// 11 — "Hasta que un domingo llegó y la silla estaba vacía." the empty stool, leaves blowing
const C18 = CUT(18), tSil = T(17, 'silla'), tVac = T(17, 'vacía.');
S(C17, C18, 'PQ', 'autumn', (t, lt) => {
  only(PQ, mateo); resetPQ(); const arr = clamp((t - C17) / (tSil - C17));
  mateo.set(lerp(-2.2, -.9, arr), 0, lerp(1.6, .8, arr)); mateo.draw(Object.assign(arr < 1 ? E.walkPose(t, 1, .7) : {}, { face: t > tVac ? 'sad' : 'smile', facing: 1, look: [1, -.3], armL: [10, 10], armR: [-10, -10] }));
  E.cam(v3(lerp(-.6, .2, arr), 1.6, lerp(5.2, 4.2, arr)), v3(lerp(-.7, -.25, arr), 1.0, .3), 44, 0); lens = { focus: 3.4, blur: 9 };
  fx = (t) => { leaves(t, 1); if (t > tVac - .05) { F.pill('VACÍA', W / 2, 330, 96, '#4a4a5a', tVac - .05, t); } desat(.35 * ss(tSil, tVac, t)); E.vignette(.5); };
}, { hard: true });
// 12 — "Días después, un abogado le entregó el viejo tablero. Debajo había una carta."
const C20 = CUT(20), tAbo = T(18, 'abogado'), tTab = T(18, 'tablero.'), tDeb = T(19, 'debajo'), tCar = T(19, 'carta.');
S(C18, C20, 'OF', 'office', (t, lt) => {
  only(OF, mateo, abogado);
  abogado.set(.5, 0, -.6); abogado.draw({ face: 'neutral', facing: -1, look: [-1, .2], armL: [10, 10], armR: t > tTab - .3 ? [-80, -10] : [-10, -10], talk: talk(t, tAbo, tTab) });
  mateo.set(-.5, 0, -.5); mateo.draw({ face: t > tCar ? 'awe' : 'sad', facing: 1, look: [1, .4], armL: [10, 10], armR: t > tDeb ? [-70, -40] : [-10, -10], extra: t > tCar ? holdLetter : null });
  const k = easeOut(0, C20 - C18, lt); E.cam(v3(lerp(.4, 0, k), lerp(1.7, 1.9, k), lerp(4.8, 4.0, k)), v3(0, 1.3, -.6), 44, 0); lens = { focus: 4.2, blur: 9 };
  fx = (t) => { Q.timeCard('DÍAS DESPUÉS', C18, t, { bg: '#4a4a5a', size: 74 }); if (t > tTab) F.pill('EL VIEJO TABLERO', W / 2, 460, 68, '#6a3e22', tTab, t); if (t > tCar) TK.stamp('UNA CARTA', W / 2, 580, 96, tCar, t, -.08, '#c8283a'); E.vignette(.45); };
}, { hard: true });
// 13 — «Mateo, fui campeón nacional de ajedrez.» the letter + a newspaper clipping with the trophy
const C21 = CUT(21), tCam = T(20, 'campeón');
S(C20, C21, 'OF', 'office', (t, lt) => {
  only(OF, mateo); mateo.set(0, 0, -.4); mateo.draw({ face: t > tCam + .3 ? 'shock' : 'sad', facing: 1, look: [.2, .7], armL: [10, 10], armR: [-70, -40], extra: holdLetter });
  E.cam(v3(0, 1.8, lerp(2.9, 2.6, lt)), v3(0, 1.45, -.4), 44, 0); lens = { focus: 2.6, blur: 11 };
  fx = (t) => { bigNote(t, C20, [['Mateo,', 84, (t - C20 - .1) / .4], ['fui campeón nacional', 64, (t - tCam) / .6], ['de ajedrez.', 72, (t - tCam - .6) / .4, '#a8283a']], { y: 450, s: .9, h: 420 }); trophyClip(t, tCam + .3); E.vignette(.45); };
}, { hard: true });
// 14 — «Supe que perdías a propósito desde el primer día. Nunca dije nada, porque no quería que dejaras de venir.» sepia flashback: the old man winks
const C23 = CUT(23), tPro21 = T(21, 'propósito'), tNun = T(22, 'nunca'), tVen22 = T(22, 'venir.');
S(C21, C23, 'PQ', 'sepia', (t, lt) => {
  only(PQ, mateo, viejo); resetPQ(); CS.bKing.rotation.z = t > tPro21 ? 1.5 : 0;
  mateo.set(-.72, .22, .05); mateo.draw(SIT({ face: 'smug', facing: 1, look: [1, .5], armR: [-90, -10] }));
  viejo.set(.72, .22, .05); viejo.draw(SIT({ face: t > tNun ? 'cheeky' : 'think', facing: -1, look: [t > tNun ? 1 : -1, t > tNun ? 0 : .5] }));
  E.cam(v3(lerp(.4, .7, lt / 4), 1.55, lerp(3.8, 3.4, lt / 4)), v3(.3, 1.2, 0), 44, 0); lens = { focus: 3.6, blur: 10 };
  fx = (t) => { TK.sepiaFrame(t, C21, 1); if (t > tPro21) F.pill('LO SABÍA', W / 2, 330, 90, '#8a5a2a', tPro21, t); if (t > tNun) { const [x, y] = TK.toScreen(.72, 1.75, .05); Q.thinkText('NO DEJES DE VENIR', W / 2, 520, 56, tNun + .3, t); } E.vignette(.55); };
}, { hard: true });
// 15 — «Mi hijo te pagó para acompañarme. Tú te quedaste gratis.» Mateo reading, crying
const C25 = CUT(25), tPag23 = T(23, 'pagó'), tGra = T(24, 'gratis.');
S(C23, C25, 'OF', 'office', (t, lt) => {
  only(OF, mateo); mateo.set(0, 0, -.4); mateo.draw({ face: t > tGra ? 'crying' : 'sad', facing: -1, look: [-.2, .7], armL: [10, 10], armR: [-70, -40], extra: holdLetter, sticker: 'tear', stickerK: t > tPag23 ? 1.2 : 0 });
  E.cam(v3(.2, 1.7, lerp(2.4, 2.1, lt / 3)), v3(0, 1.55, -.4), 40, -1); lens = { focus: 2.2, blur: 14 };
  fx = (t) => { bigNote(t, C23, [['Mi hijo te pagó', 70, (t - C23 - .1) / .5], ['para acompañarme.', 66, (t - T(23, 'acompañarme.')) / .5], ['Tú te quedaste', 70, (t - T(24, 'tú')) / .4], ['gratis.', 92, (t - tGra) / .3, '#a8283a']], { y: 520, s: .9, h: 560 }); E.vignette(.45); };
}, { hard: true });
// 16 — «Por eso, todo lo mío ahora es tuyo.» the inheritance: keys, money, a mansion card
const C26 = CUT(26), tTod = T(25, 'todo'), tTuy = T(25, 'tuyo.');
S(C25, C26, 'PQ', 'gold', (t, lt) => {
  only(PQ, mateoRico); resetPQ(); CS.G.visible = false;
  mateoRico.set(0, 0, 1.2); mateoRico.draw({ face: t > tTuy ? 'awe' : 'crying', facing: 1, look: [0, -.2], armL: [10, 10], armR: [-10, -10], sticker: 'sparkle', stickerK: 1.2 });
  E.cam(v3(0, 1.5, lerp(3.6, 3.2, lt)), v3(0, 1.3, 1.2), 44, 0); lens = { focus: 2.2, blur: 12 };
  fx = (t) => { X.rays(t, .5, W / 2, -100); if (t > tTod) cashRain(t, ss(tTod, tTod + .3, t)); if (t > tTuy - .1) TK.stamp('TODO ES TUYO', W / 2, 330, 110, tTuy - .1, t, -.06, '#ffd23f'); E.vignette(.4); };
}, { hard: true });
// 17 — «Esta vez, te toca ganar a ti.» back at the park table, the old man's cap on the empty stool; Mateo moves his king… JAQUE MATE
const tGan = T(26, 'ganar'), tTi = T(26, 'ti.»');
S(C26, END, 'PQ', 'gold', (t, lt) => {
  only(PQ, mateo); resetPQ(); CS.wKing.position.z = lerp(3.5, 2.5, ss(tGan - .2, tGan + .3, t)) * .0775;
  mateo.set(-.72, .22, .05); mateo.draw(SIT({ face: t > tGan ? 'crying' : 'sad', facing: 1, look: [1, .5], armR: t > tGan - .3 && t < tGan + .5 ? [-95, -5] : [-20, -40], sticker: t > tTi ? 'tear' : null }));
  const k = easeOut(tTi, END, t); E.cam(v3(lerp(-.2, .3, k), lerp(1.6, 3.2, k), lerp(4.2, 7.0, k)), v3(-.3, 1.05, 0), 44, 0); lens = { focus: lerp(4.2, 7.0, k), blur: lerp(10, 4, k) };
  fx = (t) => { X.rays(t, .5, W * .7, -80); const [x, y] = TK.toScreen(.72, .55, 0); if (t > C26) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#5a4a3a'; ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.ellipse(0, 0, 70, 26, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(-8, -14, 56, 30, 0, Math.PI, 0); ctx.fill(); ctx.stroke(); ctx.restore(); }
    if (t > tGan) TK.stamp('JAQUE MATE', W / 2, 330, 120, tGan, t, -.08, '#ffd23f'); if (t > tTi) F.pill('TE TOCA GANAR A TI', W / 2, 470, 66, '#c8283a', tTi, t); TK.blackout(ss(END - .5, END, t)); E.vignette(.45); };
}, { hard: true });
const desat = (a) => { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = a; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H); ctx.restore(); };

E.run({
  duration: END, sets: { PQ, OF }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, 0), 22); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.1, push: .045, kick: .12 }, xfade: 4 / 30,
});
