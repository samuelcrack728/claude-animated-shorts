// ¿QUÉ PASARÍA SI SE APAGARA INTERNET EN TODO EL MUNDO POR UNA SEMANA? — guion del usuario (2026-12-18), cartoon 3D,
// cuerpo v2, cámara y grado RicksClips medidos (encuadre keep), narrador Jorge, 60 fps. Ciudad colonial (otro tipo de
// ciudad que los otros dos del lote), tu cuarto, un aeropuerto, y la Tierra con satélites. Apps genéricas (sin logos).
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as Q from './quekit.js';
import * as HK from './histkit.js';
import * as SPK from './space.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, clamp, ctx, W, H } = E;
await L.loadFont();
const { T, CUT, SEG, END, WD } = await K.timing('internet');

// ---------- CITY (colonial) with an ATM and a shop with a roller shutter ----------
const CT = TK.city({ kind: 'colonial', seed: 12 }); const CI = CT.G; const SZ = -4.6; // sidewalk line the cast stands on
const screenTex = (draw) => TK.board(512, 384, 1, draw);
const atm = new THREE.Group(); atm.position.set(3.2, 0, -6.9); CI.add(atm);
{ const b = L.rbox(1.3, 2.3, .7, .08, '#c9ced8', 'metal', { rough: .4 }); b.position.y = 1.15; atm.add(b);
  const top = L.rbox(1.4, .45, .8, .06, '#2a6ad8', 'plaster'); top.position.y = 2.45; atm.add(top);
  const scr = screenTex((g, w, h) => { g.fillStyle = '#1a1e2a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8263a'; g.fillRect(0, h * .3, w, h * .4); TK.text(g, 'FUERA DE', w / 2, h * .42, 64, '#ffffff'); TK.text(g, 'SERVICIO', w / 2, h * .6, 64, '#ffffff'); });
  scr.scale.set(.8, .8, 1); scr.position.set(0, 1.55, .36); atm.add(scr);
  const slot = L.pbox(.5, .06, .05, '#20232a', 'metal'); slot.position.set(0, 1.0, .37); atm.add(slot);
  const lbl = TK.board(256, 96, .9, (g, w, h) => { g.fillStyle = '#2a6ad8'; g.fillRect(0, 0, w, h); TK.text(g, 'CAJERO', w / 2, h / 2, 54, '#ffffff'); }); lbl.position.set(0, 2.45, .42); atm.add(lbl); }
const SHX = -4.2, shop = new THREE.Group(); shop.position.set(SHX, 0, -6.95); CI.add(shop);
const shutter = L.pbox(2.6, 2.6, .08, '#aab0ba', 'metal', { rough: .5 }); shop.add(shutter);
{ const fr = L.pbox(2.9, .3, .3, '#5a3a26', 'wood'); fr.position.y = 2.75; shop.add(fr);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ color: '#ffe6a0', toneMapped: false })); win.position.set(0, 1.3, -.02); shop.add(win);
  const sign = TK.board(512, 128, 2.6, (g, w, h) => { g.fillStyle = '#ffcf3f'; g.fillRect(0, 0, w, h); TK.text(g, 'TIENDITA', w / 2, h / 2, 72, '#3a2416'); }); sign.position.set(0, 3.3, .1); shop.add(sign);
  const cerr = TK.board(256, 96, 1.2, (g, w, h) => { g.fillStyle = '#e8263a'; g.fillRect(0, 0, w, h); TK.text(g, 'CERRADO', w / 2, h / 2, 56, '#ffffff'); }); cerr.position.set(0, 1.4, .1); shutter.add(cerr); }
const shut = (k) => { shutter.scale.y = Math.max(.02, k); shutter.position.y = 2.6 - 1.3 * k; };
// the queue that wraps the block: long line of mini people on the sidewalk + around the corner
const qPts = []; for (let i = 0; i < 70; i++) qPts.push([3.2 - i * .7, SZ - .4]); for (let i = 0; i < 40; i++) qPts.push([3.2 + 1.6 + i * .7, SZ + .4]);
const queue = HK.miniCrowd(qPts, 7); CI.add(queue);

// ---------- ROOM (your bedroom, morning) ----------
const R = TK.room({ wall: '#9fc2d9', floor: '#b9875a', blanket: '#3fb39b', lampI: 5 }); const RO = R.G;
const boxes = []; { const cols = ['#c89a5a', '#e8453c', '#3a7fd8', '#ffc23a', '#3fb39b', '#c89a5a', '#ff8a2a', '#c89a5a'];
  for (let i = 0; i < 8; i++) { const b = L.rbox(.8, .6, .6, .06, cols[i], i % 3 ? 'grain' : 'wood'); b.position.set(-3.1 + (i % 4) * .85, .3 + Math.floor(i / 4) * .62, -.6); RO.add(b); boxes.push(b); } }

// ---------- AIRPORT (apron, a parked airliner, the terminal glass) ----------
const AP = new THREE.Group();
{ const gnd = L.pmesh(new THREE.PlaneGeometry(300, 300), L.paint('#8a8f98', 'gravel', { scale: .4 }), false); gnd.rotation.x = -Math.PI / 2; AP.add(gnd);
  for (let x = -60; x < 60; x += 6) { const d = L.pbox(3, .03, .3, '#ffd23f', 'grain'); d.position.set(x, .03, 4); AP.add(d); }
  const term = L.rbox(60, 9, 8, .2, '#dfe6ee', 'plaster'); term.position.set(0, 4.5, -14); AP.add(term);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(58, 6), new THREE.MeshStandardMaterial({ color: '#5a9ad8', roughness: .2, metalness: .3 })); glass.position.set(0, 4, -9.95); AP.add(glass);
  const pl = TK.airliner('#2a6ad8'); pl.scale.setScalar(.9); pl.rotation.y = Math.PI / 2 - .3; pl.position.set(9, 1.7, -2); AP.add(pl); }

// ---------- SPACE (Earth + GPS satellites) ----------
const SP = new THREE.Group(); const earth = SPK.makeEarth(6); SP.add(earth.G);
const sats = []; for (let i = 0; i < 5; i++) { const s = new THREE.Group(); const b = L.rbox(.7, .7, .9, .05, '#e0c060', 'metal', { metal: .5, rough: .35 }); s.add(b);
  for (const sx of [-1, 1]) { const p = L.pbox(1.6, .05, .7, '#2a4a9a', 'metal', { metal: .4, rough: .3 }); p.position.x = sx * 1.25; s.add(p); }
  const dish = L.pmesh(new THREE.ConeGeometry(.3, .3, 14, 1, true), L.paint('#f4f0e8', 'metal')); dish.rotation.x = Math.PI; dish.position.y = -.5; s.add(dish);
  SP.add(s); sats.push(s); }
const orbitSats = (t) => sats.forEach((s, i) => { const a = t * .25 + i * 1.26, inc = .5 + i * .35, r = 10.5; s.position.set(Math.cos(a) * r, Math.sin(a) * r * Math.sin(inc) * .6, Math.sin(a) * r * Math.cos(inc)); s.rotation.set(t * .2, a, 0); s.scale.setScalar(.7); });

// ---------- cast ----------
const LK = castLooks('internet', [{ g: 'm', hat: 0, outfit: 'hoodie' }, { g: 'f', hat: 0, outfit: 'tee' }, { g: 'm', age: 'old', hat: 1, outfit: 'sweater' }, { g: 'f', age: 'old', hat: 0, outfit: 'dress' }, { g: 'm', hat: 1, outfit: 'apron' }, { g: 'f', age: 'kid', hat: 0 }, 'm']);
const yo = new Toon({ shirt: '#3a7fd8', pants: '#2a2a34', ...LK[0], seed: 31 });
const ana = new Toon({ shirt: '#ff5fa2', pants: '#2a3a5a', ...LK[1], seed: 32 }), don = new Toon({ shirt: '#7a4a2a', pants: '#3a3a44', ...LK[2], beard: '#eeeeee', seed: 33 });
const dona = new Toon({ shirt: '#7a3ad8', pants: '#3a2a3a', ...LK[3], seed: 34 }), tendero = new Toon({ shirt: '#f4f0e6', pants: '#2a3a2a', ...LK[4], seed: 35 });
const nina = new Toon({ shirt: '#ffc23a', pants: '#1f5f8a', ...LK[5], build: 'kid', seed: 36 }), vecino = new Toon({ shirt: '#3fb39b', pants: '#2a2f3a', ...LK[6], seed: 37 });
const cast = [yo, ana, don, dona, tendero, nina, vecino];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });

// ---------- 2D helpers ----------
const wifi = (g, x, y, r, bars = 3, col = '#ffffff', a = 1) => { g.save(); g.globalAlpha *= a; g.lineCap = 'round'; for (let i = 1; i <= 3; i++) { g.beginPath(); g.arc(x, y, r * i / 3, -Math.PI * .75, -Math.PI * .25); g.lineWidth = r * .16; g.strokeStyle = i <= bars ? col : 'rgba(255,255,255,.22)'; g.stroke(); } g.beginPath(); g.arc(x, y, r * .1, 0, 7); g.fillStyle = bars > 0 ? col : 'rgba(255,255,255,.3)'; g.fill(); g.restore(); };
const noNet = (g, w, h, t) => { g.fillStyle = '#1a1d28'; g.fillRect(0, 0, w, h); wifi(g, w / 2, h * .5, w * .32, 0); g.lineWidth = w * .05; g.lineCap = 'round'; g.strokeStyle = '#e8263a'; g.beginPath(); g.moveTo(w * .25, h * .3); g.lineTo(w * .75, h * .52); g.stroke(); TK.text(g, 'SIN', w / 2, h * .64, w * .12, '#ffffff'); TK.text(g, 'CONEXIÓN', w / 2, h * .72, w * .12, '#ffffff'); const d = Math.floor(t * 3) % 4; TK.text(g, '.'.repeat(d), w / 2, h * .82, w * .12, '#8a90a0'); };
const app = (x, y, s, kind, a = 1) => { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  E.roundRect(-80, -80, 160, 160, 40); ctx.fillStyle = { chat: '#2ac86a', note: '#111118', play: '#e8263a' }[kind]; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#ffffff';
  if (kind === 'chat') { ctx.beginPath(); ctx.arc(0, -4, 46, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(-34, 26); ctx.lineTo(-48, 52); ctx.lineTo(-10, 38); ctx.fill(); }
  if (kind === 'note') { ctx.lineWidth = 16; ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(10, -46); ctx.lineTo(10, 26); ctx.stroke(); ctx.beginPath(); ctx.arc(-12, 28, 24, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(10, -46); ctx.quadraticCurveTo(30, -20, 48, -24); ctx.stroke(); }
  if (kind === 'play') { ctx.beginPath(); ctx.moveTo(-26, -36); ctx.lineTo(40, 0); ctx.lineTo(-26, 36); ctx.closePath(); ctx.fill(); }
  ctx.restore(); };
const holdPhone = (lit = 1) => (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x, y - 8); g.rotate(-.2); g.fillStyle = '#1e1b24'; g.beginPath(); g.roundRect(-16, -30, 32, 58, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.fillStyle = lit ? '#8ac8ff' : '#2a2e3a'; g.fillRect(-12, -25, 24, 46); g.restore(); };
const phoneArm = { armL: [115, -125], armR: [-30, -20] };
const big = (s, y, size, t0, t, col = '#ffd23f', rot = -.03) => { if (t < t0) return; E.bigText(s, W / 2, y, size, { color: col, stroke: INK, scale: backOut(t0, t0 + .18, t), rot }); };
const say = (x, y, s, t0, t, col = '#ffffff') => { if (t < t0) return; const k = backOut(t0, t0 + .2, t); ctx.save(); ctx.translate(x, y + Math.sin(t * 2.4 + x) * 6); ctx.scale(k, k); ctx.font = '900 46px CapFont, Inter'; const w = ctx.measureText(s).width + 60;
  E.roundRect(-w / 2, -46, w, 92, 30); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-20, 44); ctx.lineTo(-34, 80); ctx.lineTo(8, 44); ctx.fill(); ctx.stroke(); ctx.fillRect(-19, 38, 26, 10); ctx.restore(); TK.text(ctx, s, x, y + Math.sin(t * 2.4 + x) * 6, 46 * k, INK); };
const card2d = (x, y, s, a, rot) => { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = a; ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
  E.roundRect(-170, -105, 340, 210, 24); const gr = ctx.createLinearGradient(-170, -105, 170, 105); gr.addColorStop(0, '#3a7fd8'); gr.addColorStop(1, '#7a3ad8'); ctx.fillStyle = gr; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  E.roundRect(-130, -50, 62, 46, 8); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); TK.text(ctx, '•••• •••• 0408', 0, 40, 34, '#ffffff'); ctx.restore(); };
const board2d = (t, t0, k) => { if (t < t0) return; const s = backOut(t0, t0 + .22, t); ctx.save(); ctx.translate(W / 2, 560); ctx.scale(s, s); E.roundRect(-430, -230, 860, 460, 30); ctx.fillStyle = '#14171f'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  TK.text(ctx, 'SALIDAS', 0, -170, 58, '#ffd23f'); const rows = [['MADRID', '08:15'], ['LIMA', '09:40'], ['MIAMI', '10:05'], ['TOKIO', '11:30']];
  rows.forEach(([c, h], i) => { const y = -90 + i * 90, red = t > t0 + .25 + i * .12; TK.text(ctx, c, -230, y, 44, '#ffffff'); TK.text(ctx, h, 20, y, 44, '#c8ccd8'); E.roundRect(110, y - 30, 280, 60, 12); ctx.fillStyle = red ? '#e8263a' : '#2ac86a'; ctx.fill(); TK.text(ctx, red ? 'RETRASADO' : 'A TIEMPO', 250, y, 34, '#ffffff'); });
  ctx.restore(); };
const food = (t, t0) => { const items = ['#e8453c', '#ffc23a', '#3a7fd8', '#f4f0e6', '#3fb39b', '#ff8a2a', '#c89a5a', '#e8453c']; items.forEach((c, i) => { const ti = t0 + i * .14; if (t < ti) return; const k = backOut(ti, ti + .2, t), x = W / 2 - 300 + (i % 4) * 200, y = 1600 - Math.floor(i / 4) * 170;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); if (i % 2) { E.roundRect(-60, -75, 120, 150, 16); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fillRect(-60, -20, 120, 40); ctx.strokeRect(-60, -20, 120, 40); }
  else { ctx.beginPath(); ctx.ellipse(0, 0, 70, 80, 0, 0, 7); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-30, -78); ctx.lineTo(30, -78); ctx.stroke(); }
  ctx.restore(); }); };
const map2d = (t, t0) => (g, w, h) => { g.fillStyle = '#d8eec8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffffff'; g.lineWidth = 18; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(0, h * (.15 + i * .2)); g.lineTo(w, h * (.1 + i * .22)); g.stroke(); g.beginPath(); g.moveTo(w * (.1 + i * .22), 0); g.lineTo(w * (.18 + i * .2), h); g.stroke(); }
  g.fillStyle = '#9ad0f0'; g.beginPath(); g.ellipse(w * .78, h * .2, w * .2, h * .08, .3, 0, 7); g.fill(); const k = ss(t0, t0 + 2.2, t); g.strokeStyle = '#3a7fd8'; g.lineWidth = 12; g.setLineDash([2, 18]); g.lineCap = 'round'; g.beginPath(); g.moveTo(w * .2, h * .85); g.lineTo(w * .2 + w * .55 * k, h * .85 - h * .55 * k); g.stroke(); g.setLineDash([]);
  const px = w * .2 + w * .55 * k, py = h * .85 - h * .55 * k; g.beginPath(); g.arc(px, py, 22, 0, 7); g.fillStyle = '#3a7fd8'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke();
  g.fillStyle = '#e8263a'; g.beginPath(); g.arc(w * .75, h * .22, 30, Math.PI, 0); g.lineTo(w * .75, h * .33); g.closePath(); g.fill(); g.beginPath(); g.arc(w * .75, h * .22, 11, 0, 7); g.fillStyle = '#ffffff'; g.fill(); };
const check = (x, y, r, t0, t) => { if (t < t0) return; const k = backOut(t0, t0 + .2, t); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#2ac86a'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = r * .22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r * .45, 0); ctx.lineTo(-r * .1, r * .35); ctx.lineTo(r * .5, -r * .35); ctx.stroke(); ctx.restore(); };
const beams = (t, a) => { if (a <= 0) return; const [ex, ey] = TK.toScreen(0, 0, 0); const [tx, ty] = TK.toScreen(-2.2, 4.4, 3.2); sats.forEach((s) => { const p = s.position; if (p.z < -2) return; const [sx, sy] = TK.toScreen(p.x, p.y, p.z); SPK.photons(sx, sy, tx, ty, t, a, 7); }); ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(tx, ty, 22, 0, 7); ctx.fillStyle = '#e8263a'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore(); void ex; void ey; };

const ENV = {
  city: { ...CT.env, day: true },
  home: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff2e0', hemiGround: '#7a5a3a', hemiI: 1.25, sunI: 1.6, sunColor: '#fff0d8', sunDir: [.4, .9, .9], exposure: 1.12, tint: '#fff6ec', day: true },
  airport: { skyTop: '#2f8fe8', skyBot: '#e8f2ff', fog: ['#e8f0f8', 60, 240], hemiSky: '#eaf2ff', hemiGround: '#6a6e76', hemiI: 1.2, sunI: 2.2, sunColor: '#fff4e4', sunDir: [.5, .8, .6], exposure: 1.08, tint: '#f8faff', day: true },
  space: { skyTop: '#02030a', skyBot: '#050714', stars: true, fog: null, hemiSky: '#8090d0', hemiGround: '#101020', hemiI: .7, sunI: 2.8, sunColor: '#fff0d8', sunDir: [-1, .4, .7], exposure: 1.05, tint: '#ffffff', sky: false },
  dusk: { ...CT.env, skyTop: '#3a5ab8', skyBot: '#ffb080', fog: ['#ffc8a0', 60, 240], sunColor: '#ffc890', sunI: 2.0, sunDir: [.7, .35, .4], tint: '#fff0e0', day: true },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0, far = 1.3) => { p = l.clone().add(p.clone().sub(l).multiplyScalar(far)); const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
const head = (c) => TK.toScreen(c.group.position.x, c.group.position.y + 2.15, c.group.position.z);

// ===================== SHOTS =====================
// 0a — "¡Mañana a las ocho de la mañana…" your bedroom, alarm at 8:00, you grab the phone
const tOch = T(0, 'ocho'), tApa = T(0, 'apaga'), tInt = T(0, 'internet');
S(0, tInt + .25, 'RO', 'home', (t) => {
  only(RO, yo); yo.set(1.4, 0, .6); const off = t > tApa; yo.draw({ face: off ? 'shock' : 'sleep', facing: -1, look: [-.3, .7], ...phoneArm, extra: holdPhone(!off), t });
  cam(v3(-.2, 1.6, 3.8), v3(1.2, 1.3, .4), 46); lens = { focus: 5, blur: 4 };
  fx = (t) => { Q.timeCard('8:00 AM', tOch - .1, t); if (t > tApa - .1) TK.phone(W / 2 + 230, 1560, 230, (g, w, h) => noNet(g, w, h, t), { rot: .1, scale: backOut(tApa - .1, tApa + .2, t) }); };
});
// 0b — "…en todo el planeta…" the Earth: the wifi signal drops everywhere. Title
S(tInt + .25, CUT(1), 'SP', 'space', (t) => {
  only(SP); earth.G.rotation.y = t * .08; orbitSats(t); E.cam(v3(-2, 3, 40), v3(0, 0, 0), 44); lens = { focus: 40, blur: 0 };
  fx = (t) => { const k = 1 - ss(T(0, 'planeta'), T(0, 'planeta') + .6, t); wifi(ctx, W / 2, 1520, 170, Math.round(3 * k), '#ffffff'); if (k < .5) HK.noSign(W / 2, 1460, 200, backOut(T(0, 'planeta') + .3, T(0, 'planeta') + .5, t));
    TK.title(t, ['¿Y SI SE APAGA', 'INTERNET', 'EN TODO EL MUNDO?'], CUT(1) + 1, ['#ffffff', '#ffd23f', '#ffffff'], 300, 86); };
});
// 1 — "y nadie sabe por qué!" street: neighbours look around, shrugging
const tPor = T(1, 'por');
S(CUT(1), CUT(2), 'CI', 'city', (t) => {
  only(CI, yo, ana, don); queue.visible = false; shut(0);
  yo.set(-.4, 0, SZ); yo.draw({ face: 'worried', facing: 1, armL: [60, 50], armR: [-60, -50], t });
  ana.set(.9, 0, SZ - .3); ana.draw({ face: 'suspicious', facing: -1, look: [-.5, .5], armL: [60, 50], armR: [-60, -50], t });
  don.set(-1.5, 0, SZ - .6); don.draw({ face: 'think', facing: 1, look: [.5, .6], ...phoneArm, extra: holdPhone(0), t });
  cam(v3(.2, 1.8, SZ + 7.5), v3(-.3, 1.4, SZ), 46); lens = { focus: 5.6, blur: 5 };
  fx = (t) => { for (const [c, d] of [[yo, 0], [ana, .15], [don, .3]]) { if (t < tPor + d) continue; const [x, y] = head(c); TK.text(ctx, '?', x + 20, y - 40 - 10 * Math.sin(t * 5 + d * 9), 130 * backOut(tPor + d, tPor + d + .2, t), '#ffd23f', { stroke: 14 }); } F.pill('NADIE SABE POR QUÉ', W / 2, 330, 72, '#e8263a', tPor - .1, t); };
});
// 2 — "Día uno: no hay WhatsApp, no hay TikTok, no hay YouTube." in bed with the phone, the three apps get crossed out
const tWa = T(2, 'whatsapp'), tTt = T(2, 'tiktok'), tYt = T(2, 'youtube');
S(CUT(2), CUT(3), 'RO', 'home', (t) => {
  only(RO, yo); yo.set(1.6, .7, -.8); yo.draw({ face: t > tYt ? 'crying' : 'sad', facing: -1, look: [-.3, .7], lean: 10, ...phoneArm, extra: holdPhone(0), t });
  const e = easeOut(CUT(2), CUT(3), t); cam(v3(lerp(-.1, .3, e), 2.0, 3.4), v3(1.4, 1.6, -.6), 46); lens = { focus: 5, blur: 4 };
  fx = (t) => { Q.dayCard(1, SEG(2) - .05, t);
    [[tWa, 'chat', -270], [tTt, 'note', 0], [tYt, 'play', 270]].forEach(([t0, k, dx]) => { if (t < t0 - .15) return; app(W / 2 + dx, 1560, .9 * backOut(t0 - .15, t0 + .05, t), k); HK.noSign(W / 2 + dx, 1560, 95, backOut(t0 + .2, t0 + .4, t)); }); };
});
// 3 — "Millones de personas miran el celular…" the street full of people staring at dead phones
const tMil = T(3, 'millones');
S(CUT(3), CUT(4), 'CI', 'city', (t) => {
  only(CI, yo, ana, don, dona, nina, vecino); queue.visible = true; queue.position.set(0, 0, 0); shut(0);
  [[yo, 0, 0], [ana, 1.6, -.4], [don, -1.7, -.3], [dona, 3.1, .3], [nina, -3.0, .4], [vecino, 4.6, -.5]].forEach(([c, x, z], i) => { c.set(x, 0, SZ + 1.6 + z); c.draw({ face: ['bored', 'sad', 'suspicious', 'worried', 'bored', 'sad'][i], facing: i % 2 ? -1 : 1, look: [0, .8], lean: 8, ...phoneArm, extra: holdPhone(0), t }); });
  const e = easeOut(CUT(3), CUT(4), t); cam(v3(lerp(-1.5, 1.0, e), 3.2, SZ + 9.5), v3(.6, 1.4, SZ + 1), 44); lens = { focus: 9, blur: 3 };
  fx = (t) => { big('MILLONES', 360, 120, tMil, t, '#ffd23f'); };
});
// 4 — "cada cinco segundos." close on you: check, nothing, check again; counter
const tCin = T(4, 'cinco');
S(CUT(4), CUT(5), 'CI', 'city', (t) => {
  only(CI, yo); queue.visible = false; const up = Math.floor((t - CUT(4)) * 2.2) % 2 === 0; yo.set(0, 0, SZ + 1.6); yo.draw({ face: up ? 'worried' : 'bored', facing: 1, look: up ? [0, .8] : [.6, 0], ...(up ? phoneArm : { armL: [20, 10], armR: [-30, -20] }), extra: up ? holdPhone(0) : undefined, t });
  cam(v3(.5, 1.6, SZ + 6.2), v3(0, 1.4, SZ + 1.6), 44); lens = { focus: 3, blur: 6 };
  fx = (t) => { Q.stopwatch(W / 2 + 260, 1560, 120, '5 s', ((t - CUT(4)) * 2.2) % 1, CUT(4), t); if (t > tCin - .1) TK.text(ctx, `×${Math.floor(1 + (t - CUT(4)) * 6)}`, W / 2 - 250, 1560, 130 * backOut(tCin - .1, tCin + .1, t), '#ffffff', { stroke: 14 }); };
});
// 5 — "Día dos: las tarjetas dejan de funcionar." at the shop counter, the card is rejected
const tTar = T(5, 'tarjetas'), tFun = T(5, 'funcionar.');
S(CUT(5), CUT(6), 'CI', 'city', (t) => {
  only(CI, yo, tendero); queue.visible = false; shut(0);
  tendero.set(SHX + .6, 0, -6.2); tendero.draw({ face: t > tFun ? 'sad' : 'smile', facing: 1, look: [.6, 0], armL: [70, 30], armR: [-40, -20], t });
  yo.set(SHX + 2.1, 0, -5.4); yo.draw({ face: t > tFun ? 'shock' : 'smile', facing: -1, look: [-.6, 0], armL: [80, -10], armR: [-30, -20], t });
  cam(v3(SHX + 1.0, 1.7, -1.4), v3(SHX + 1.4, 1.5, -5.8), 44); lens = { focus: 4.5, blur: 5 };
  fx = (t) => { Q.dayCard(2, SEG(5) - .05, t); card2d(W / 2, 1520, backOut(tTar - .1, tTar + .15, t), ss(tTar - .1, tTar, t), -.1); if (t > tFun) TK.stamp('RECHAZADA', W / 2, 1520, 96, tFun, t, -.12); };
});
// 6 — "Nadie puede pagar." the queue at the till, everyone with empty pockets
const tPag = T(6, 'pagar.');
S(CUT(6), CUT(7), 'CI', 'city', (t) => {
  only(CI, yo, ana, don, tendero); queue.visible = false; shut(0);
  tendero.set(SHX + .2, 0, -6.2); tendero.draw({ face: 'stern', facing: 1, armL: [80, 60], armR: [-80, -60], t });
  [[yo, 1.4], [ana, 2.6], [don, 3.8]].forEach(([c, dx], i) => { c.set(SHX + dx, 0, -5.6 + i * .2); c.draw({ face: ['sad', 'crying', 'angry'][i], facing: -1, armL: [40, 40], armR: [-40, -40], t }); });
  const e = easeOut(CUT(6), CUT(7), t); cam(v3(SHX + lerp(4.5, 3.6, e), 1.8, -1.0), v3(SHX + 1.8, 1.4, -5.8), 46); lens = { focus: 5, blur: 4 };
  fx = (t) => { TK.stamp('NADIE PUEDE PAGAR', W / 2, 360, 82, tPag - .1, t, -.06, '#e8263a'); };
});
// 7 — "Las filas en los cajeros dan la vuelta a la cuadra…" crane up over the street: the line goes on and on
const tCua = T(7, 'cuadra…');
S(CUT(7), CUT(8), 'CI', 'city', (t) => {
  only(CI); queue.visible = true; shut(0);
  const e = easeOut(CUT(7), CUT(8) + .3, t); E.cam(v3(lerp(6, 10, e), lerp(6, 22, e), SZ + lerp(9, 16, e)), v3(lerp(3, -4, e), 0, SZ - 1), 50); lens = { focus: 20, blur: 0 };
  fx = (t) => { F.pill('FILAS ENORMES', W / 2, 330, 80, '#3a7fd8', T(7, 'filas'), t); if (t > tCua - .1) big('¡DAN LA VUELTA!', 1560, 96, tCua - .1, t, '#ffd23f'); };
});
// 8 — "y los cajeros tampoco sirven." close on the ATM: out of service, the queue groans
const tSir = T(8, 'sirven.');
S(CUT(8), CUT(9), 'CI', 'city', (t) => {
  only(CI, yo, ana); queue.visible = false; shut(0);
  yo.set(2.0, 0, -5.8); yo.draw({ face: t > T(8, 'tampoco') ? 'furious' : 'worried', facing: 1, look: [0, .3], armL: [80, -20], armR: [-30, -20], t });
  ana.set(4.4, 0, -5.5); ana.draw({ face: 'angry', facing: -1, armL: [60, 70], armR: [-60, -70], t });
  cam(v3(2.8, 1.9, .6), v3(3.2, 1.5, -6.2), 44); lens = { focus: 5, blur: 5 };
  fx = (t) => { HK.noSign(W / 2, 1560, 130, backOut(tSir - .15, tSir + .1, t)); };
});
// 9a — "Día tres: los vuelos se retrasan," airport: departures turn red, a passenger waits
const tVue = T(9, 'vuelos'), tTie = T(9, 'tiendas'), tGua = T(9, 'guardar');
S(CUT(9), tTie - .1, 'AP', 'airport', (t) => {
  only(AP, don); don.set(-1.6, 0, 2.2); don.draw({ face: t > tVue + .4 ? 'bored' : 'suspicious', facing: 1, look: [.3, .6], armL: [20, 10], armR: [-60, -80], t });
  cam(v3(-3.0, 1.8, 9.5), v3(.5, 2.0, 1), 46); lens = { focus: 9, blur: 3 };
  fx = (t) => { Q.dayCard(3, SEG(9) - .05, t, { y: 1560 }); board2d(t, tVue - .1); };
});
// 9b — "las tiendas cierran" the shop shutter slams down
S(tTie - .1, tGua - .5, 'CI', 'city', (t) => {
  only(CI, tendero); queue.visible = false; shut(ss(tTie, T(9, 'cierran') + .3, t)); tendero.set(SHX + 1.8, 0, -6.0); tendero.draw({ face: 'sad', facing: -1, look: [-.6, .4], armL: [150, 20], armR: [-30, -20], t });
  cam(v3(SHX + .6, 1.6, -1.2), v3(SHX + .6, 1.6, -6.8), 46); lens = { focus: 5, blur: 4 };
  fx = (t) => { F.pill('CERRADO', W / 2, 360, 90, '#e8263a', T(9, 'cierran'), t); };
});
// 9c — "y la gente empieza a guardar comida." home: you pile up food and boxes
S(tGua - .5, CUT(10), 'RO', 'home', (t) => {
  only(RO, yo); boxes.forEach((b, i) => { b.visible = t > tGua - .4 + i * .08; }); yo.set(-.2, 0, .6); yo.draw({ face: 'determined', facing: -1, look: [-.5, .3], armL: [110, -60], armR: [-110, 60], extra: (g, J) => { const [x, y] = J.arms[0][2]; g.fillStyle = '#c89a5a'; g.fillRect(x - 34, y - 60, 68, 56); g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(x - 34, y - 60, 68, 56); }, t });
  cam(v3(.6, 1.8, 5.2), v3(-1.4, 1.2, -.2), 46); lens = { focus: 5, blur: 4 };
  fx = (t) => { food(t, tGua); F.pill('GUARDAN COMIDA', W / 2, 360, 78, '#ff8a2a', tGua, t); };
});
// 10 — "Pero hay algo que sí sigue funcionando: el GPS." street: the map on your phone still works
const tGps = T(10, 'gps.');
S(CUT(10), CUT(11), 'CI', 'city', (t) => {
  only(CI, yo); queue.visible = false; shut(1); yo.set(.4, 0, SZ + 1.2); yo.draw({ face: t > T(10, 'funcionando:') ? 'happy' : 'suspicious', facing: 1, look: [0, .8], ...phoneArm, extra: holdPhone(1), t });
  cam(v3(-.6, 1.7, SZ + 6.0), v3(.2, 1.4, SZ + 1.2), 46); lens = { focus: 4.5, blur: 5 };
  fx = (t) => { if (t > T(10, 'sigue') - .1) TK.phone(W / 2 + 210, 1480, 300, map2d(t, T(10, 'sigue')), { rot: .08, scale: backOut(T(10, 'sigue') - .1, T(10, 'sigue') + .2, t) }); big('GPS', 360, 140, tGps - .05, t, '#2ac86a', 0); check(W / 2 + 120, 360, 70, tGps + .1, t); };
});
// 11 — "Porque no depende de internet, sino de satélites." space: satellites beam the signal down
const tSat = T(11, 'satélites.');
S(CUT(11), CUT(12), 'SP', 'space', (t) => {
  only(SP); earth.G.rotation.y = .6 + t * .03; orbitSats(t); const e = easeOut(CUT(11), CUT(12), t); E.cam(v3(lerp(5, 2, e), 4, lerp(42, 36, e)), v3(0, 1, 0), 44); lens = { focus: 38, blur: 0 };
  fx = (t) => { const k = ss(T(11, 'sino'), tSat, t); beams(t, k); if (t < T(11, 'sino')) { wifi(ctx, W / 2, 400, 110, 3, '#ffffff', ss(T(11, 'internet,') - .2, T(11, 'internet,'), t)); HK.noSign(W / 2, 360, 120, backOut(T(11, 'internet,'), T(11, 'internet,') + .2, t)); }
    else F.pill('SATÉLITES', W / 2, 330, 90, '#3a7fd8', tSat - .1, t); };
});
// 12 — "Día siete: algo extraño pasa." empty street, eerie; you peek out of a door
const tExt = T(12, 'extraño');
S(CUT(12), CUT(13), 'CI', 'city', (t) => {
  only(CI, yo); queue.visible = false; shut(1); const k = ss(SEG(12), tExt, t); yo.set(lerp(-6.6, -5.9, k), 0, -6.4); yo.draw({ face: 'suspicious', facing: 1, look: [.7, 0], lean: 12, armL: [40, 20], armR: [-20, -20], t });
  const e = easeOut(CUT(12), CUT(13), t); cam(v3(lerp(-1.5, -2.5, e), 1.6, -1.0), v3(-5.6, 1.6, -6.4), 44); lens = { focus: 5, blur: 4 };
  fx = (t) => { Q.dayCard(7, SEG(12) - .05, t); if (t > tExt - .1) TK.text(ctx, '?', W / 2 + 200, 1520, 200 * backOut(tExt - .1, tExt + .1, t), '#ffd23f', { stroke: 16 }); };
});
// 13 — "La gente sale a la calle…" doors open, everyone walks out
const tCal = T(13, 'calle…');
S(CUT(13), CUT(14), 'CI', 'city', (t) => {
  only(CI, yo, ana, don, dona, nina, vecino); queue.visible = false; shut(1); const k = ss(CUT(13), tCal + .4, t);
  [[yo, -3, 1], [ana, 3.2, -1], [don, -5.4, 1], [dona, 5.6, -1], [nina, -1.2, 1], [vecino, 1.4, -1]].forEach(([c, x, f], i) => { c.set(x * .55 - f * .8 * (1 - k), 0, lerp(-6.6, SZ + .6 + (i % 2) * .5, k)); c.draw({ face: ['awe', 'smile', 'happy', 'awe', 'grin', 'smile'][i], facing: f, bob: Math.abs(Math.sin(t * 9 + i)) * (1 - k) * .3, armL: [30, 20], armR: [-30, -20], t }); });
  cam(v3(.2, 2.2, SZ + 6.8), v3(0, 1.3, SZ - .5), 46); lens = { focus: 8, blur: 3 };
  fx = (t) => { F.pill('TODOS SALEN', W / 2, 330, 80, '#3fb39b', T(13, 'sale'), t); };
});
// 14 — "y empieza a hablar con sus vecinos." neighbours chatting, speech bubbles
const tHab = T(14, 'hablar'), tVec = T(14, 'vecinos.');
S(CUT(14), CUT(15), 'CI', 'city', (t) => {
  only(CI, yo, ana, don, dona); queue.visible = false; shut(1);
  yo.set(-.9, 0, SZ + .6); yo.draw({ face: 'grin', facing: 1, talk: Math.sin(t * 14) > 0 ? .6 : 0, armL: [70, 40], armR: [-40, -20], t });
  ana.set(.6, 0, SZ + .4); ana.draw({ face: 'happy', facing: -1, armL: [40, 20], armR: [-60, -50], t });
  don.set(-2.4, 0, SZ - .2); don.draw({ face: 'smile', facing: 1, armL: [30, 20], armR: [-30, -20], t }); dona.set(2.1, 0, SZ - .3); dona.draw({ face: 'grin', facing: -1, t });
  const e = easeOut(CUT(14), CUT(15), t); cam(v3(lerp(-.8, .4, e), 1.7, SZ + 5.2), v3(-.2, 1.5, SZ + .2), 46); lens = { focus: 5, blur: 5 };
  fx = (t) => { const [x1, y1] = head(yo), [x2, y2] = head(ana); say(clamp(x1 - 60, 300, W - 300), Math.max(y1 - 130, 520), '¡HOLA, VECINO!', tHab - .05, t); say(clamp(x2 + 60, 300, W - 300), Math.max(y2 - 130, 520) + 230, '¡HOLA! ¿CAFÉ?', tVec, t, '#ffe9a0'); };
});
// 15 — "Y cuando internet regresa…" the wifi bars come back, phones light up
const tReg = T(15, 'regresa…');
S(CUT(15), CUT(16), 'SP', 'space', (t) => {
  only(SP); earth.G.rotation.y = 1.2 + t * .08; orbitSats(t); E.cam(v3(2, 2, 40), v3(0, 0, 0), 44); lens = { focus: 40, blur: 0 };
  fx = (t) => { const k = ss(T(15, 'internet') - .1, tReg + .5, t); wifi(ctx, W / 2, 1560, 200, Math.round(3 * k), '#2ac86a'); if (k > .95) F.pulse(W / 2, 1500, t, tReg + .5, '42,200,106'); F.pill('VUELVE INTERNET', W / 2, 330, 84, '#2ac86a', tReg - .1, t); };
});
// 16 — "muchos ni siquiera se dan cuenta." the neighbours keep laughing; the phone buzzes, ignored
const tCue = T(16, 'cuenta.');
S(CUT(16), CUT(17), 'CI', 'city', (t) => {
  only(CI, yo, ana, don, dona); queue.visible = false; shut(1);
  yo.set(-.9, 0, SZ + .6); yo.draw({ face: 'grin', facing: 1, armL: [80, 60], armR: [-80, -60], t }); ana.set(.6, 0, SZ + .4); ana.draw({ face: 'grin', facing: -1, armL: [90, 60], armR: [-30, -20], t });
  don.set(-2.4, 0, SZ - .2); don.draw({ face: 'happy', facing: 1, t }); dona.set(2.1, 0, SZ - .3); dona.draw({ face: 'smile', facing: -1, t });
  cam(v3(.2, 2.0, SZ + 6.4), v3(-.2, 1.4, SZ), 46); lens = { focus: 6, blur: 4 };
  fx = (t) => { const bz = Math.sin(t * 40) * 8 * (Math.floor(t * 2) % 2); TK.phone(W / 2 - 280 + bz, 1580, 170, (g, w, h) => { g.fillStyle = '#2a6ad8'; g.fillRect(0, 0, w, h); wifi(g, w / 2, h * .45, w * .3, 3); }, { rot: -.15 });
    TK.notif(W / 2 - 220, 1380, backOut(SEG(16), SEG(16) + .2, t) * .8, '+99', '#e8263a'); F.pill('NI SE DAN CUENTA', W / 2, 330, 80, '#7a3ad8', tCue - .2, t); };
});
// 17 — "¿Tú sobrevivirías una semana sin internet?" you, at dusk, look at the camera. CTA
S(CUT(17), END, 'CI', 'dusk', (t) => {
  only(CI, yo); queue.visible = false; shut(1); yo.set(0, 0, SZ + 1.2); yo.draw({ face: 'cheeky', facing: 1, look: [0, 0], ...phoneArm, extra: holdPhone(0), t });
  const e = easeOut(CUT(17), END, t); cam(v3(.3, 1.7, SZ + lerp(5.2, 4.4, e)), v3(0, 1.6, SZ + 1.2), 44); lens = { focus: 4.5, blur: 6 };
  fx = (t) => { big('¿SOBREVIVIRÍAS?', 360, 100, SEG(17), t, '#ffd23f'); HK.commentCTA('¿SÍ O NO?', SEG(17) + .5, t, 1620); TK.blackout(ss(END - .4, END, t)); };
});

E.run({
  duration: END, sets: { CI, RO, AP, SP }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 34); L.cine(shot.env.day ? L.RICKS_DAY : L.RICKS); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true, amp: 2.4, period: 1.2 } }, xfade: 3 / 30,
});
