// ¿QUÉ PASARÍA SI VOLVIERAS AL COLEGIO CON LA MENTE DE UN CIENTÍFICO? — guion del usuario (canal curiosidades),
// cartoon 3D, cámara/cortes/grado RicksClips medidos (ricksMove + L.RICKS), 60 fps, narrador Jorge, ~37 s.
// Fachada del colegio, el espejo (niño de 7 → científico de 40), salón con tablero (2+2 → por qué el cielo es azul),
// recreo con ángulo calculado y gol de media cancha, oficina del director, amigos que no entienden, banca solo, jugar.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as Q from './quekit.js';
import * as H from './histkit.js';
import { Toon, INK, CARD_LAYER } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, clamp, ctx, W } = E;
await L.loadFont();
L.cine(L.RICKS);
const { T, CUT, SEG, END, WD } = await K.timing('colegio');

// ================= CHARACTERS =================
const bag = (col) => (g, J) => { g.save(); g.translate(J.cx - J.Ta * .95, J.chin + 80); g.beginPath(); g.roundRect(-38, -46, 76, 104, 20); g.fillStyle = col; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.restore(); };
const KID = new Toon({ build: 'kid', shirt: '#ffffff', pants: '#2a3a6a', tie: '#e8453c', glasses: true, hair: { color: '#5a3418', style: 'spiky' }, seed: 11 });
const SCI = new Toon({ shirt: '#f4f4f4', pants: '#3a3a4a', tie: '#2a6ad8', glasses: true, hair: { color: '#8a8a8a', style: 'spiky' }, beard: '#7a7a7a', seed: 13 });
const TEA = new Toon({ shirt: '#9a4ad8', pants: '#3a2a4a', hair: { color: '#2a1a10', style: 'bun' }, seed: 17, h: 1.72 });
const DIR = new Toon({ build: 'stout', shirt: '#4a5a7a', pants: '#2a2a34', tie: '#c0362c', collar: '#ffffff', glasses: true, hair: { color: '#e8e8e8', style: 'side' }, beard: '#d8d8d8', seed: 19 });
const FR = [
  new Toon({ build: 'kid', shirt: '#ffffff', pants: '#2a3a6a', tie: '#e8453c', hair: { color: '#e0a040', style: 'bowl' }, seed: 21 }),
  new Toon({ build: 'kid', shirt: '#ffffff', pants: '#2a3a6a', tie: '#e8453c', hair: { color: '#1a1010', style: 'bun' }, seed: 23 }),
  new Toon({ build: 'kid', shirt: '#ffffff', pants: '#2a3a6a', tie: '#e8453c', hair: { color: '#7a3a1a', style: 'side' }, seed: 25 }),
  new Toon({ build: 'kid', shirt: '#ffffff', pants: '#2a3a6a', tie: '#e8453c', hair: { color: '#2a1a10', style: 'spiky' }, seed: 27 }),
];
const ALL = [KID, SCI, TEA, DIR, ...FR];

// ================= YARD + SCHOOL (PT) =================
const PT = new THREE.Group();
{ PT.add(L.terrain(500, 40, '#5aa83a', 0, 'grass'));
  const line = (w, d, x, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: '#f4f4ec', toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .03, z); PT.add(m); };
  line(.14, 30, 0, 0); line(56, .14, 0, 15); line(56, .14, 0, -15); line(.14, 30, 28, 0); line(.14, 30, -28, 0);
  const ring = new THREE.Mesh(new THREE.RingGeometry(4, 4.14, 48), new THREE.MeshBasicMaterial({ color: '#f4f4ec', toneMapped: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .03; PT.add(ring);
  // school building behind the field
  const sch = L.rbox(70, 9, 8, .2, '#f2c46a', 'plaster', { scale: .5 }); sch.position.set(0, 4.5, -26); PT.add(sch);
  const roof = L.rbox(72, .8, 9.4, .2, '#c0503a', 'stone'); roof.position.set(0, 9.3, -26); PT.add(roof);
  const fac = TK.board(2048, 264, 70, (g, w, h) => { g.clearRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) for (let r = 0; r < 2; r++) { const x = 30 + i * 78, y = 30 + r * 110; g.fillStyle = '#7ac0ff'; g.fillRect(x, y, 44, 70); g.lineWidth = 7; g.strokeStyle = '#f8f0e0'; g.strokeRect(x, y, 44, 70); } });
  fac.material.transparent = true; fac.position.set(0, 4.7, -21.95); PT.add(fac);
  const sign = TK.board(1024, 200, 10, (g, w, h) => { g.fillStyle = '#1e3a8a'; g.fillRect(0, 0, w, h); g.lineWidth = 16; g.strokeStyle = '#ffd23f'; g.strokeRect(8, 8, w - 16, h - 16); TK.text(g, 'COLEGIO', w / 2, h / 2 + 8, 130, '#ffd23f'); }, { glow: true });
  sign.position.set(0, 7.6, -21.9); PT.add(sign);
  const door = L.rbox(4, 3.6, .3, .1, '#8a5634', 'wood'); door.position.set(0, 1.8, -21.9); PT.add(door);
  E.srand(4); for (let i = 0; i < 16; i++) { const tr = TK.tree(E.rr(1, 1.5), i); tr.position.set(-80 + i * 10.5 + E.rr(-2, 2), 0, -19 + E.rr(-1, 1)); if (Math.abs(tr.position.x) > 6) PT.add(tr); }
  for (let i = 0; i < 10; i++) { const tr = TK.tree(E.rr(1.1, 1.6), i + 30); tr.position.set(-60 + i * 13, 0, 24 + E.rr(-2, 2)); PT.add(tr); }
}
// goals at x = ±28
const NET = TK.canvasTex(256, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; for (let x = 0; x <= w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }).t;
function goal(x, dir) { const G = new THREE.Group(); G.position.set(x, 0, 0); PT.add(G); const wm = L.paint('#ffffff', 'metal', { rough: .3 });
  for (const z of [-3.6, 3.6]) { const p = L.pmesh(new THREE.CylinderGeometry(.07, .07, 2.4, 10), wm); p.position.set(0, 1.2, z); G.add(p); }
  const bar = L.pmesh(new THREE.CylinderGeometry(.07, .07, 7.3, 10), wm); bar.rotation.x = Math.PI / 2; bar.position.set(0, 2.4, 0); G.add(bar);
  const nm = new THREE.MeshBasicMaterial({ map: NET, transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.4), nm); back.rotation.y = Math.PI / 2; back.position.set(dir * 1.6, 1.2, 0); G.add(back);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 7.2), nm); top.rotation.x = -Math.PI / 2; top.position.set(dir * .8, 2.4, 0); G.add(top);
  return { G, back }; }
const GOAL = goal(28, 1); goal(-28, -1);
// bench
{ const b = L.rbox(2.6, .12, .6, .05, '#c0503a', 'wood'); b.position.set(-8, .5, -5); PT.add(b); 
  for (const x of [-9.1, -6.9]) { const l = L.pbox(.1, .5, .5, '#3a3a40', 'metal'); l.position.set(x, .25, -5); PT.add(l); } }
// soccer ball
const BALLT = TK.canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c1519'; for (let i = 0; i < 12; i++) { const x = (i % 6) * 44 + (i > 5 ? 22 : 0) + 10, y = i > 5 ? 90 : 38; g.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 1.57; g.lineTo(x + Math.cos(a) * 15, y + Math.sin(a) * 15); } g.fill(); } }).t;
const mkBall = () => { const b = new THREE.Mesh(new THREE.SphereGeometry(.13, 20, 14), new THREE.MeshStandardMaterial({ map: BALLT, roughness: .5 })); b.castShadow = true; return b; };
const BALL = mkBall(); PT.add(BALL);

// ================= CLASSROOM (CL) =================
const CR = TK.room({ wall: '#9ad8b8', wall2: '#86c8a8', floor: '#c89a66', lampI: 8 }); const CL = CR.G; CR.bed.visible = false; CR.desk.visible = false; CR.win.position.x = -3.6;
{ const { g, t } = CR.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#3a90ff'); gr.addColorStop(1, '#cfeaff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t.needsUpdate = true; }
{ const front = L.pbox(12, 6, .2, '#86c8a8', 'plaster', { scale: .5 }); front.position.set(0, 3, 6.5); CL.add(front);
  for (const [x, c] of [[-3, '#ffd23f'], [-1, '#e8453c'], [1, '#3a7fd8'], [3, '#3fb39b']]) { const p = L.pbox(1.2, 1.5, .04, c, 'grain'); p.position.set(x, 3.4, 6.38); CL.add(p); }
  const clock = L.pmesh(new THREE.CylinderGeometry(.4, .4, .06, 24), L.paint('#ffffff', 'grain')); clock.rotation.x = Math.PI / 2; clock.position.set(3.6, 4.4, -2.86); CL.add(clock); }
const BOARD = TK.board(1024, 512, 4.6, null); BOARD.position.set(.4, 2.55, -2.86); CL.add(BOARD);
{ const fr = L.rbox(4.8, 2.5, .08, .04, '#8a5634', 'wood'); fr.position.set(.4, 2.55, -2.93); CL.add(fr); const tray = L.rbox(4.6, .08, .2, .03, '#8a5634', 'wood'); tray.position.set(.4, 1.3, -2.8); CL.add(tray); }
let boardMode = '';
function drawBoard(mode, k = 1) {
  const key = mode + Math.round(k * 20); if (key === boardMode) return; boardMode = key;
  const { g, t } = BOARD.userData; const w = 1024, h = 512; g.fillStyle = '#1f4a3a'; g.fillRect(0, 0, w, h);
  g.globalAlpha = .12; g.fillStyle = '#fff'; for (let i = 0; i < 30; i++) g.fillRect((i * 173) % w, (i * 97) % h, 90, 3); g.globalAlpha = 1;
  const chalk = (s, x, y, size, col = '#f4f4ec') => TK.text(g, s, x, y, size, col);
  if (mode === 'sum') { chalk('2 + 2 = ?', w / 2, h / 2, 150); }
  if (mode === 'sky') { // sun -> rays -> atmosphere, blue scattered
    g.lineCap = 'round'; const sx = 140, sy = 150;
    g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(sx, sy, 62, 0, 7); g.fill();
    if (k > .15) { for (const [c, dy] of [['#ff5a3a', -18], ['#ffd23f', 0], ['#3fb3ff', 18]]) { g.strokeStyle = c; g.lineWidth = 9; g.beginPath(); g.moveTo(sx + 70, sy + dy); g.lineTo(sx + 70 + 380 * clamp((k - .15) * 2), sy + dy + 120 * clamp((k - .15) * 2)); g.stroke(); } }
    g.strokeStyle = '#f4f4ec'; g.lineWidth = 6; g.beginPath(); g.arc(760, 640, 420, Math.PI * 1.08, Math.PI * 1.62); g.stroke(); g.beginPath(); g.arc(760, 640, 340, Math.PI * 1.1, Math.PI * 1.6); g.stroke();
    if (k > .55) { g.strokeStyle = '#3fb3ff'; g.lineWidth = 8; for (let i = 0; i < 7; i++) { const a = i * .9; const x = 560, y = 300; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 110, y + Math.sin(a) * 110); g.stroke(); } }
    if (k > .75) chalk('DISPERSIÓN DE RAYLEIGH', w / 2 + 120, 460, 56, '#ffd23f');
    if (k > .6) { g.fillStyle = '#3fb3ff'; g.beginPath(); g.arc(560, 300, 16, 0, 7); g.fill(); }
  }
  t.needsUpdate = true;
}
drawBoard('sum');
const DESKS = [];
for (const z of [.6, 2.3]) for (const x of [-2.6, -.8, 1, 2.8]) { const d = new THREE.Group(); d.position.set(x, 0, z); CL.add(d);
  const top = L.rbox(1.2, .07, .7, .03, '#e0b880', 'wood'); top.position.y = .72; d.add(top); const fr = L.rbox(1.15, .62, .06, .03, '#4a6ad8', 'metal'); fr.position.set(0, .4, .32); d.add(fr);
  const bk = L.pmesh(new THREE.BoxGeometry(.4, .03, .5), L.paint('#ffffff', 'grain')); bk.position.set(.2, .76, 0); bk.rotation.y = .2; d.add(bk); DESKS.push(d); }

// ================= BEDROOM with mirror (BR) =================
const BRm = TK.room({ wall: '#ffd8a8', wall2: '#ffcc98', floor: '#b9875a', lampI: 8, blanket: '#e8453c' }); const BR = BRm.G; BRm.win.visible = false;
const MIR = new THREE.Group(); MIR.position.set(-.2, 0, -2.86); BR.add(MIR);
{ const fr = L.rbox(1.7, 2.6, .1, .05, '#e0b040', 'wood'); fr.position.y = 1.3; MIR.add(fr);
  const gl = TK.board(256, 384, 1.5, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#d8f0ff'); gr.addColorStop(1, '#9ac8e8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(30, 0); g.lineTo(90, 0); g.lineTo(0, 140); g.lineTo(0, 50); g.fill(); }, { glow: true });
  gl.position.set(0, 1.3, .06); MIR.add(gl); }
const sparkFlash = new THREE.PointLight('#bfe8ff', 0, 6, 1.5); sparkFlash.position.set(-.2, 1.6, -1.5); BR.add(sparkFlash);

// ================= DIRECTOR OFFICE (OF) =================
const ORm = TK.room({ wall: '#c89a6a', wall2: '#b88a5a', floor: '#6a4a32', lampI: 8 }); const OF = ORm.G; ORm.bed.visible = false; ORm.desk.visible = false; ORm.win.position.x = 3;
{ const { g, t } = ORm.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#4a90e8'); gr.addColorStop(1, '#ffe8c0'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t.needsUpdate = true; }
const ODESK = L.rbox(3, .95, 1.2, .05, '#5a3420', 'wood'); ODESK.position.set(0, .47, -1.2); OF.add(ODESK);
{ const shelf = L.rbox(3, 3.2, .5, .05, '#4a2a18', 'wood'); shelf.position.set(-2.8, 1.6, -2.6); OF.add(shelf);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) { const bk = L.pbox(.16, .5, .35, ['#e8453c', '#3a7fd8', '#ffd23f', '#3fb39b', '#7a3ad8'][(i + r) % 5], 'grain'); bk.position.set(-4.0 + i * .34, .55 + r * .75, -2.45); OF.add(bk); }
  const dip = TK.board(256, 200, 1.1, (g, w, h) => { g.fillStyle = '#fff6e0'; g.fillRect(0, 0, w, h); g.lineWidth = 16; g.strokeStyle = '#c89a3a'; g.strokeRect(8, 8, w - 16, h - 16); TK.text(g, 'DIPLOMA', w / 2, 70, 40, '#2a2a3a'); g.fillStyle = '#e8453c'; g.beginPath(); g.arc(w / 2, 140, 26, 0, 7); g.fill(); });
  dip.position.set(0, 3.4, -2.86); OF.add(dip); }
const PC = TK.board(512, 340, 1.1, null, { glow: true }); PC.position.set(.5, 1.45, -1.4); OF.add(PC);
{ const back = L.rbox(1.18, .82, .08, .03, '#2a2a30', 'metal'); back.position.set(.5, 1.45, -1.46); OF.add(back); const st = L.pbox(.1, .3, .1, '#2a2a30', 'metal'); st.position.set(.5, 1.0, -1.5); OF.add(st); }
let pcMode = '';
function drawPC(mode) { if (mode === pcMode) return; pcMode = mode; const { g, t } = PC.userData; const w = 512, h = 340;
  if (mode === 'err') { g.fillStyle = '#c0261c'; g.fillRect(0, 0, w, h); TK.text(g, '¡ERROR!', w / 2, 120, 110, '#ffffff'); TK.text(g, 'presupuesto.xls', w / 2, 240, 44, '#ffd8d0'); }
  else { g.fillStyle = '#2aa84a'; g.fillRect(0, 0, w, h); TK.text(g, '✔ ARREGLADO', w / 2, h / 2, 70, '#ffffff'); }
  t.needsUpdate = true; }
drawPC('err');
const papers = new THREE.Group(); OF.add(papers); for (let i = 0; i < 8; i++) { const p = L.pbox(.42, .01, .56, '#ffffff', 'grain'); p.position.set(-.8 + Math.sin(i) * .2, .96 + i * .012, -1.1 + Math.cos(i * 2) * .1); p.rotation.y = i * .4; papers.add(p); }

// ================= ENVS + helpers =================
const ENV = {
  day: { ...K.ENV.day, skyTop: '#2f7ee0', skyBot: '#d8efff', fog: ['#d8efff', 90, 420], hemiI: 1.1, sunI: 2.5, sunDir: [-.6, 1, .5], exposure: 1.05, tint: '#fff8f0' },
  room: { ...K.ENV.indoor, hemiI: .95, sunI: 1.1, exposure: 1.02, tint: '#fff4e8' },
  warm: { ...K.ENV.indoor, hemiSky: '#ffe0b8', hemiI: .95, sunI: 1.1, sunColor: '#ffd8a0', exposure: 1.02, tint: '#fff0dc' },
  dusk: { ...K.ENV.sunset, skyTop: '#5a5ab8', skyBot: '#ffb880', hemiI: .95, sunI: 2.2, exposure: 1.05, tint: '#ffe8d8' },
};
const shots = []; let lens = {}, fx = () => {};
const S = (a, b, env, set, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; ALL.forEach(c => c.group.visible = false); BALL.visible = true; update(t, lt); }, hard: !!o.hard });
ALL.forEach(c => { PT.add(c.group); });
const put = (set, ...cs) => cs.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = true; });
const scr = (x, y, z) => TK.toScreen(x, y, z);
const brainy = (t, x, y, a = 1) => { ctx.save(); ctx.globalAlpha = a; ctx.font = '900 54px CapFont, Inter'; ctx.textAlign = 'center';
  ['E=mc²', 'π', '√2', 'F=ma', '∫dx', 'H₂O', 'λ', '∞'].forEach((s, i) => { const ang = t * .8 + i * .785, r = 170 + 20 * Math.sin(t * 3 + i); ctx.lineWidth = 10; ctx.strokeStyle = INK; const px = x + Math.cos(ang) * r, py = y + Math.sin(ang) * r * .45 - 40; ctx.strokeText(s, px, py); ctx.fillStyle = ['#ffd23f', '#7fd0ff', '#ff8a6a', '#9ff08a'][i % 4]; ctx.fillText(s, px, py); }); ctx.restore(); };

// ===================== SHOTS =====================
// 0 — hook: kid in front of the school, formulas orbit his head
const tCol = T(0, 'colegio'), tMen = T(0, 'mente'), tCie = T(0, 'científico');
S(0, tCol - .1, 'day', 'PT', (t) => { put(PT, KID); BALL.visible = false; const z = 4.6 - (t) * .9; KID.set(0, 0, z); KID.draw(Object.assign(E.walkPose(t, 1.2, .9), { face: 'smile', facing: 1, back: true, t, extraBody: bag('#e8453c') }));
  E.cam(v3(.25, 1.0, z + 3.4), v3(0, 1.3, z - 4), 46); lens = { focus: 26, blur: 3 }; });
S(tCol - .1, tMen - .1, 'day', 'PT', (t) => { put(PT, KID); BALL.visible = false; KID.set(0, 0, 1); KID.draw({ face: 'cool', facing: 1, look: [1, 0], t, armL: [30, -20], extraBody: bag('#e8453c') });
  E.cam(v3(.9, .95, 4.2), v3(0, .92, 1), 36); lens = { focus: 3.2, blur: 9 }; fx = (t) => F.pill('COLEGIO', W / 2, 400, 90, '#1e3a8a', tCol, t, '#ffd23f'); });
S(tMen - .1, CUT(1), 'day', 'PT', (t) => { put(PT, KID); BALL.visible = false; KID.set(0, 0, 1); KID.draw({ face: 'smug', facing: 1, t, armL: [150, 30], armR: [-20, -10], sticker: 'sparkle', extraBody: bag('#e8453c') });
  E.cam(v3(-.6, .8, 3.6), v3(0, 1.05, 1), 34); lens = { focus: 2.7, blur: 9 };
  fx = (t) => { const [x, y] = scr(0, 1.15, 1); brainy(t, x, y - 120, ss(tMen, tMen + .3, t)); F.pill('MENTE DE CIENTÍFICO', W / 2, 380, 70, '#7a3ad8', tCie, t); }; });
// 1 — "Tienes siete años…" close-up of the kid in his bedroom
S(CUT(1), CUT(2), 'warm', 'BR', (t) => { put(BR, KID); KID.set(-.2, 0, 1.2); KID.draw({ face: 'grin', facing: 1, t, armL: [160, 10], armR: [-40, -20] });
  E.cam(v3(.5, .85, 4.2), v3(-.2, .85, 1.2), 34); lens = { focus: 3.1, blur: 8 }; fx = (t) => F.pill('7 AÑOS', W / 2 + 150, 520, 110, '#ffd23f', T(1, 'siete'), t, INK, -.06); });
// 2 — "…hay un científico de cuarenta": the mirror shows a 40-year-old scientist
const tHay = T(2, 'hay'), tCua = T(2, 'cuarenta');
S(CUT(2), tHay - .1, 'warm', 'BR', (t) => { put(BR, KID); KID.set(-.2, 0, -.4); KID.draw({ face: 'neutral', facing: 1, back: true, t, armL: [20, 0] });
  E.cam(v3(1.2, 1.0, 3.2), v3(-.2, 1.1, -2), 38); lens = { focus: 3.6, blur: 6 }; });
S(tHay - .1, CUT(3), 'warm', 'BR', (t) => { put(BR, KID, SCI); const k = ss(tHay - .1, tHay + .3, t); KID.set(-.25, 0, -.35); KID.draw({ face: 'neutral', facing: 1, back: true, t, armL: [150, 20] });
  SCI.set(-.2, 0, -2.78); SCI.draw({ face: k > .5 ? 'grin' : 'shock', facing: -1, t, armR: [150, 20] }); SCI.sprite.material.opacity = k; SCI.shadow.visible = false; sparkFlash.intensity = 10 * (1 - k) * k * 4;
  E.cam(v3(.6, 1.15, 2.2), v3(-.2, 1.2, -2.6), 36); lens = { focus: 4.6, blur: 7 };
  fx = (t) => { F.pill('40 AÑOS', W / 2, 400, 110, '#2a6ad8', tCua, t, '#fff', .05); }; });
// 3 — "Día uno: la maestra pregunta cuánto es dos más dos…"
const tMae = T(3, 'maestra'), tCua3 = T(3, 'cuánto');
S(CUT(3), tMae - .1, 'room', 'CL', (t) => { drawBoard('sum'); put(CL, KID, FR[0], FR[1], FR[2]); KID.set(-.8, 0, .95); FR[0].set(-2.6, 0, .95); FR[1].set(1, 0, .95); FR[2].set(2.8, 0, 2.65);
  [KID, ...FR.slice(0, 3)].forEach((c, i) => c.draw({ face: 'neutral', facing: 1, back: true, t }));
  E.cam(v3(-.2, 2.2, 5.8), v3(.2, 1.6, -2.8), 44); lens = { focus: 8, blur: 2 }; fx = (t) => Q.dayCard('1', SEG(3), t, { y: 360 }); });
S(tMae - .1, CUT(4), 'room', 'CL', (t) => { drawBoard('sum'); put(CL, TEA); TEA.set(-.5, 0, -1.7); TEA.draw({ face: 'smile', facing: 1, look: [.4, 0], t, armL: [120, -30], armR: [-15, -10] });
  E.cam(v3(-.1, 1.4, 2.4), v3(-.2, 1.7, -2.4), 40); lens = { focus: 4.6, blur: 5 }; fx = (t) => F.pill('2 + 2 = ?', W / 2, 400, 100, '#ffd23f', tCua3, t, INK); });
// 4 — "y tú le explicas por qué el cielo es azul"
const tExp = T(4, 'explicas'), tCie4 = T(4, 'cielo'), tAzu = T(4, 'azul');
S(CUT(4), tCie4 - .1, 'room', 'CL', (t) => { const k = ss(CUT(4), tAzu + .5, t); drawBoard('sky', k * .7); put(CL, KID, TEA); KID.set(-.7, 0, -1.6); TEA.set(1.7, 0, -1.4);
  KID.draw({ face: 'determined', facing: 1, look: [.5, -.3], t, armL: [115 + Math.sin(t * 9) * 10, -20] }); TEA.draw({ face: 'shock', facing: -1, t, armR: [20, 0], armL: [-10, 0] });
  E.cam(v3(.5, 1.5, 3.0), v3(.5, 1.6, -2.4), 44); lens = { focus: 4.6, blur: 3 }; });
S(tCie4 - .1, CUT(5), 'room', 'CL', (t) => { const k = ss(CUT(4), tAzu + .4, t); drawBoard('sky', .6 + k * .4); put(CL, TEA, FR[0], FR[1]); TEA.set(.9, 0, -1.3); FR[0].set(-.1, 0, 1.45); FR[1].set(-1.0, 0, 1.6);
  TEA.draw({ face: 'scream', facing: -1, t, armR: [160, 30], armL: [-160, -30], sticker: 'exclaim' }); FR[0].draw({ face: 'awe', facing: -1, t }); FR[1].draw({ face: 'shock', facing: -1, t });
  E.cam(v3(-1.2, 1.9, 4.4), v3(.4, 1.3, -.6), 42); lens = { focus: 5.2, blur: 4 }; fx = (t) => F.pill('¡AZUL!', W / 2, 400, 120, '#3fb3ff', tAzu, t, '#fff', -.05); });
// 5 — "En el recreo no juegas: calculas el ángulo perfecto."
const tNoJ = T(5, 'no'), tCal = T(5, 'calculas'), tAng = T(5, 'ángulo');
S(CUT(5), tNoJ - .1, 'day', 'PT', (t) => { put(PT, FR[0], FR[1], FR[2], FR[3]); const bx = Math.sin(t * 1.6) * 4; BALL.position.set(bx, .13 + Math.abs(Math.sin(t * 5)) * .5, 2); BALL.rotation.z = -t * 8;
  FR.forEach((c, i) => { const x = bx + Math.sin(t * 2 + i * 1.7) * 2.2, z = 2 + Math.cos(t * 1.7 + i) * 1.6; c.set(x, 0, z); c.draw(Object.assign(E.runPose(t + i * .3, 1.7), { face: i % 2 ? 'happy' : 'grin', facing: Math.cos(t * 2 + i * 1.7) > 0 ? 1 : -1 })); });
  E.cam(v3(2, 3, 12), v3(0, .6, 2), 40); lens = { focus: 10, blur: 2 }; fx = (t) => F.pill('RECREO', W / 2, 400, 96, '#3fb39b', T(5, 'recreo'), t); });
S(tNoJ - .1, tAng - .1, 'day', 'PT', (t) => { put(PT, KID); BALL.position.set(-.6, .13, 0); KID.set(-1.2, 0, 0); KID.draw({ face: 'think', facing: 1, look: [.6, -.2], t, armL: [140, 40], armR: [-30, -40], headTilt: 6 });
  E.cam(v3(-.4, .9, 3.4), v3(-1, .95, 0), 36); lens = { focus: 3.3, blur: 8 };
  fx = (t) => { const [x, y] = scr(-1.2, 1.2, 0); Q.thinkText('θ = 45°\nv₀ = 22 m/s', x + 250, y - 300, 60, tCal, t, { from: [x + 40, y - 120] }); }; });
S(tAng - .1, CUT(6), 'day', 'PT', (t) => { put(PT, KID); BALL.position.set(.4, .13, 0); KID.set(0, 0, 0); KID.draw({ face: 'determined', facing: 1, look: [1, -.3], t, armL: [60, -20], armR: [-60, 20] });
  E.cam(v3(-5, 2.2, 6), v3(14, 2.5, 0), 40); lens = { focus: 8, blur: 1 };
  fx = (t) => { const k = easeOut(tAng - .05, tAng + .7, t); ctx.save(); ctx.setLineDash([26, 22]); ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.strokeStyle = '#ffd23f'; ctx.beginPath();
    for (let i = 0; i <= 40 * k; i++) { const q = i / 40, [x, y] = scr(lerp(.4, 28, q), .13 + Math.sin(q * Math.PI) * 9, 0); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
    const [ox, oy] = scr(.4, .13, 0); ctx.save(); ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(ox, oy, 120, -Math.PI / 4 * k, 0); ctx.stroke(); ctx.restore();
    F.pill('45°', ox + 190, oy - 90, 70, '#e8453c', tAng + .1, t); F.pill('ÁNGULO PERFECTO', W / 2, 400, 72, '#ffd23f', tAng, t, INK); }; });
// 6 — "¡Gol desde media cancha!"
const tGol = T(6, 'gol'), tMed = T(6, 'media'), gol0 = CUT(6), golHit = SEG(7) - .45;
const ballAt = (t) => { const q = clamp((t - gol0) / (golHit - gol0)); return [lerp(.4, 27.6, q), .13 + Math.sin(q * Math.PI) * 8.5 * (1 - q * .2), lerp(0, .6, q)]; };
S(gol0, tMed - .1, 'day', 'PT', (t) => { put(PT, KID); const k = t - gol0; KID.set(0, 0, 0); KID.draw({ face: 'furious', facing: 1, t, legL: k < .15 ? [-50, 40] : [70, -10], legR: [-10, 0], armL: [-60, 20], armR: [60, 20], lean: 6 });
  BALL.position.set(...ballAt(t)); BALL.rotation.z = -t * 14; E.cam(v3(-1.8, .5, 2.6), v3(1.2, .9, 0), 40); lens = { focus: 3, blur: 7 }; fx = (t) => { E.speedLines(t, .25, 'right'); }; });
S(tMed - .1, SEG(7) - .3, 'day', 'PT', (t) => { put(PT, FR[0], FR[1]); const p = ballAt(t); BALL.position.set(...p); BALL.rotation.z = -t * 14; const hit = t > golHit; if (hit) BALL.position.set(28.9, .9, .6 - (t - golHit) * .2);
  GOAL.back.position.x = 1.6 + (hit ? Math.sin((t - golHit) * 40) * .25 * Math.exp(-(t - golHit) * 6) + .2 : 0);
  FR[0].set(25, 0, -2.0); FR[1].set(25.6, 0, 2.6); FR[0].draw({ face: 'terror', facing: -1, t, armR: [160, 30], armL: [-160, -30] }); FR[1].draw({ face: hit ? 'love' : 'shock', facing: -1, t, armR: [160, 30], armL: [-160, -30] });
  const lx = Math.min(p[0], 26.5); E.cam(v3(Math.min(lx - 3, 21), 1.4, 7.5), v3(lx, Math.min(p[1], 3) * .7 + .6, 0), 42); lens = { focus: 15, blur: 2 }; fx = (t) => { F.pill('¡GOOOL!', W / 2, 420, 140, '#e8453c', golHit, t, '#fff', -.06); TK.stamp('MEDIA CANCHA', W / 2, 600, 70, T(6, 'cancha'), t, .08, '#1e3a8a'); }; });
// 7 — "Semana dos: el director te llama a su oficina…"
const tDir = T(7, 'director'), tOfi = T(7, 'oficina');
S(SEG(7) - .3, tDir - .1, 'room', 'OF', (t) => { drawPC('err'); put(OF, DIR); DIR.set(-2.0, 0, -.7); DIR.draw({ face: 'worried', facing: 1, t, armL: [100 + Math.sin(t * 8) * 30, -60], sticker: 'sweat' });
  E.cam(v3(-1.2, 1.5, 3.2), v3(-1.8, 1.3, -.7), 38); lens = { focus: 3.9, blur: 5 }; fx = (t) => { F.pill('SEMANA 2', W / 2, 360, 100, '#7a3ad8', SEG(7), t); }; });
S(tDir - .1, CUT(8), 'room', 'OF', (t) => { drawPC('err'); put(OF, DIR, KID); DIR.set(-2.0, 0, -.7); KID.set(-.4, 0, .6); DIR.draw({ face: 'worried', facing: 1, t, armL: [70 + Math.sin(t * 10) * 25, -40] }); KID.draw({ face: 'suspicious', facing: -1, back: false, t });
  E.cam(v3(.2, 1.3, 5.4), v3(-1.2, 1.1, -.1), 40); lens = { focus: 5.4, blur: 4 }; fx = (t) => F.pill('DIRECCIÓN', W / 2, 400, 86, '#c0362c', tOfi, t); });
// 8 — "no para regañarte, sino para pedirte ayuda"
const tSin = T(8, 'sino'), tAyu = T(8, 'ayuda');
S(CUT(8), tSin - .1, 'room', 'OF', (t) => { drawPC('err'); put(OF, KID); KID.set(.2, 0, .3); KID.draw({ face: 'scared', facing: 1, t, sticker: 'sweat', armL: [10, 0] });
  E.cam(v3(-.6, .8, 3.4), v3(.2, .9, .3), 34); lens = { focus: 3.2, blur: 9 }; fx = (t) => { TK.stamp('¿CASTIGO?', W / 2, 420, 90, SEG(8) + .1, t, -.1); }; });
S(tSin - .1, CUT(9), 'room', 'OF', (t) => { const fixed = t > tAyu + .25; drawPC(fixed ? 'ok' : 'err'); put(OF, DIR, KID); DIR.set(-1.3, 0, -.4); KID.set(.6, 0, -.6);
  DIR.draw({ face: fixed ? 'blissful' : 'crying', facing: 1, t, armL: [80, -70], armR: [60, -60] }); KID.draw({ face: 'cool', facing: -1, look: [-.4, 0], t, armR: [70, -20] });
  E.cam(v3(-.2, 1.2, 3.6), v3(-.2, 1.15, -.8), 40); lens = { focus: 4.2, blur: 5 }; fx = (t) => F.pill('¡AYUDA!', W / 2, 400, 110, '#3fb39b', tAyu, t); });
// 9 — "Pero aquí viene el problema: tus amigos ya no te entienden."
const tPro = T(9, 'problema'), tAmi = T(9, 'amigos'), tEnt = T(9, 'entienden');
S(CUT(9), tAmi - .1, 'day', 'PT', (t) => { put(PT, KID); BALL.visible = false; KID.set(-6, 0, 4); KID.draw({ face: 'neutral', facing: 1, t });
  E.cam(v3(-5.6, .9, 7.2), v3(-6, .95, 4), 36); lens = { focus: 3.2, blur: 8 }; fx = (t) => TK.stamp('PROBLEMA', W / 2, 420, 100, tPro, t, -.1); });
S(tAmi - .1, CUT(10), 'day', 'PT', (t) => { put(PT, KID, FR[0], FR[1], FR[2]); BALL.position.set(-3.6, .13, 4.4); KID.set(-5.9, 0, 4); FR[0].set(-4.9, 0, 3.6); FR[1].set(-4.3, 0, 4.5); FR[2].set(-3.7, 0, 3.8);
  KID.draw({ face: 'happy', facing: 1, t, mouth: Math.abs(Math.sin(t * 14)), armL: [110 + Math.sin(t * 7) * 30, -30] });
  FR.slice(0, 3).forEach((c, i) => c.draw({ face: t > tEnt ? (i === 1 ? 'dizzy' : 'suspicious') : 'bored', facing: -1, t, sticker: t > tEnt ? (i === 1 ? 'dizzystars' : 'sweat') : null, stickerK: ss(tEnt, tEnt + .2, t) * (1 + (t * 3 % 1) * .1) }));
  E.cam(v3(-4.8, 1.3, 10.6), v3(-4.8, 1, 4), 38); lens = { focus: 6.6, blur: 4 };
  fx = (t) => { const [x, y] = scr(-5.9, 1.2, 4); Q.thinkText('La entropía del\nuniverso aumenta…', x + 120, y - 330, 54, tAmi, t, { from: [x, y - 120] }); }; });
// 10 — "Eres un genio…"
S(CUT(10), CUT(11), 'day', 'PT', (t) => { put(PT, KID); BALL.visible = false; KID.set(0, 0, 1); KID.draw({ face: 'smug', facing: 1, t, sticker: 'sparkle', armL: [160, 40], armR: [-20, -10] });
  E.cam(v3(.2, .35, 3.4), v3(0, .95, 1), 38); lens = { focus: 2.6, blur: 8 }; fx = (t) => { const [x, y] = scr(0, 1.15, 1); brainy(t, x, y - 120); F.pill('GENIO', W / 2, 400, 130, '#ffd23f', T(10, 'genio'), t, INK, -.05); }; });
// 11 — "y estás solo." bench, wide, the others play far away
S(CUT(11), CUT(12), 'dusk', 'PT', (t) => { put(PT, KID, ...FR); KID.set(-8, .3, -4.6); KID.draw({ face: 'sad', facing: 1, look: [.6, 0], t, legL: [-80, 80], legR: [-75, 75], armL: [10, 30] });
  const bx = -7.5 + Math.sin(t * 1.4) * 1.5; BALL.position.set(bx, .13 + Math.abs(Math.sin(t * 5)) * .4, -13); FR.forEach((c, i) => { c.set(bx + Math.sin(t * 2 + i * 1.6) * 2, 0, -13 + Math.cos(t * 1.8 + i) * 1.4); c.draw(Object.assign(E.runPose(t + i * .3, 1.7), { face: 'happy', facing: Math.cos(t * 2 + i * 1.6) > 0 ? 1 : -1 })); });
  E.cam(v3(-9.6, 1.3, -1.0), v3(-6.5, .45, -8.7), 40); lens = { focus: 3.7, blur: 3 }; fx = (t) => F.pill('SOLO', W / 2, 400, 110, '#5a5a7a', T(11, 'solo'), t); });
// 12 — "Y entonces lo entiendes: saber todo no te hace feliz…" ball rolls to his feet
const tSab = T(12, 'saber'), tFel = T(12, 'feliz');
S(CUT(12), tSab - .1, 'dusk', 'PT', (t) => { put(PT, KID); KID.set(-8, .3, -4.6); KID.draw({ face: 'think', facing: 1, look: [.4, -.2], t, legL: [-80, 80], legR: [-75, 75], armL: [150, 40] });
  E.cam(v3(-7.4, .9, -2), v3(-8, .95, -4.6), 36); lens = { focus: 2.7, blur: 9 }; BALL.visible = false; });
S(tSab - .1, CUT(13), 'dusk', 'PT', (t) => { put(PT, KID); const k = easeOut(tSab - .1, tFel, t); BALL.position.set(lerp(-3, -7.5, k), .13, lerp(-1, -4.2, k)); BALL.rotation.z = k * 10;
  KID.set(-8, .3, -4.6); KID.draw({ face: t > tFel ? 'smile' : 'sad', facing: 1, look: [.5, -.6], t, legL: [-80, 80], legR: [-75, 75], armL: [10, 30] });
  E.cam(v3(-6, .6, -1.6), v3(-7.8, .5, -4.4), 38); lens = { focus: 3.6, blur: 6 }; fx = (t) => { F.pill('SABER ≠ FELIZ', W / 2, 400, 80, '#7a3ad8', tSab + .2, t); }; });
// 13 — "jugar sí."
S(CUT(13), CUT(14), 'dusk', 'PT', (t) => { put(PT, KID, ...FR); const k = t - CUT(13); const kx = -6 + k * 5; KID.set(kx, 0, 1); KID.draw(Object.assign(E.runPose(t, 1.8), { face: 'happy', facing: 1 }));
  BALL.position.set(kx + .8, .13 + Math.abs(Math.sin(t * 6)) * .5, 1.2); BALL.rotation.z = -t * 10;
  FR.forEach((c, i) => { c.set(kx + 1.6 + i * 1.1, 0, -.4 + (i % 2) * 2.4); c.draw(Object.assign(E.runPose(t + i * .2, 1.8), { face: i % 2 ? 'grin' : 'happy', facing: 1 })); });
  E.cam(v3(kx + 1.6, 1.2, 6), v3(kx + 1.8, .8, 1), 42); lens = { focus: 7, blur: 3 }; fx = (t) => F.pill('¡JUGAR SÍ!', W / 2, 400, 120, '#ffd23f', T(13, 'jugar'), t, INK, .05); });
// 14 — "¿Volverías al colegio con tu mente de hoy?"
S(CUT(14), CUT(15), 'dusk', 'PT', (t) => { put(PT, KID); BALL.position.set(.7, .13, 1.4); KID.set(0, 0, 1); KID.draw({ face: 'cheeky', facing: 1, look: [0, 0], t, armL: [120, -30], armR: [-30, 10] });
  E.cam(v3(.2, .95, 4.2), v3(0, .95, 1), 36); lens = { focus: 3.2, blur: 8 }; fx = (t) => F.pill('¿VOLVERÍAS?', W / 2, 400, 110, '#e8453c', T(14, 'volverías'), t); });
// 15 — "Comenta."
S(CUT(15), END, 'dusk', 'PT', (t) => { put(PT, KID, ...FR); BALL.position.set(.8, .13, 1.5); KID.set(0, 0, 1); KID.draw({ face: 'grin', facing: 1, t, armL: [160, 20], armR: [-160, -20] });
  FR.forEach((c, i) => { c.set([-.9, .9, -1.7, 1.7][i], 0, [.3, .3, -.6, -.6][i]); c.draw({ face: 'happy', facing: i % 2 ? -1 : 1, t, armL: [150, 20] }); });
  E.cam(v3(0, 1.3, 7.4), v3(0, .9, 0), 40); lens = { focus: 6.8, blur: 4 }; fx = (t) => { H.commentCTA('¡COMENTA!', CUT(15), t, 400); TK.blackout(ss(END - .35, END, t)); }; }, { hard: true });

E.run({
  duration: END, sets: { PT, CL, BR, OF }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 40); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.3); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: true }, xfade: 3 / 30,
});
