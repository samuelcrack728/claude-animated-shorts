// SI TU CARRO CAE AL AGUA, NO ABRAS LA PUERTA — guion del usuario, cartoon 3D, grado cine, 60 fps, voz narrador, ~34 s.
// El carro sale del puente en cámara lenta y golpea el agua, dentro el agua sube y la puerta no abre (flechas de presión),
// cronómetro de un minuto, pasos 1-4 con números grandes (cinturón, ventana rota, niños primero, salir nadando),
// llegan a la superficie jadeando y la frase final "Cinturón, ventana, fuera".
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as SPK from './space.js';
import * as F from './fx2d.js';
import { Toon, INK, CARD_LAYER } from './toon.js';
const { THREE, v3, ss, sss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.35, contrast: .42, split: 1, grain: .04, ca: 2 });
const { T, CUT, END, WD } = await K.timing('carro');

// =============== the car (rounded body, see-through cabin so the cards inside show) ===============
const glassM = () => new THREE.MeshStandardMaterial({ color: '#a8dcff', transparent: true, opacity: .32, roughness: .05, metalness: .1, depthWrite: false });
function makeCar(color) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const paintM = { rough: .3, metal: .15, scale: .5 };
  const low = L.rbox(1.9, .62, 4.3, .24, color, 'metal', paintM); low.position.y = .62; body.add(low);
  const roof = L.rbox(1.62, .09, 2.0, .04, color, 'metal', paintM); roof.position.set(0, 1.58, -.15); body.add(roof);
  for (const [x, z, rx] of [[-.78, .88, .35], [.78, .88, .35], [-.78, -1.15, -.3], [.78, -1.15, -.3], [-.8, -.15, 0], [.8, -.15, 0]]) { const p = L.rbox(.08, .66, .1, .03, color, 'metal', paintM); p.position.set(x, 1.25, z); p.rotation.x = rx; body.add(p); }
  const glass = []; const gl = (w, h, d, x, y, z, rx = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), glassM()); m.position.set(x, y, z); m.rotation.x = rx; body.add(m); glass.push(m); return m; };
  const winL = gl(.03, .56, 1.9, .8, 1.25, -.15), winR = gl(.03, .56, 1.9, -.8, 1.25, -.15);
  gl(1.55, .62, .03, 0, 1.22, .98, .55); gl(1.55, .6, .03, 0, 1.22, -1.27, -.45);
  const trim = L.paint('#2a2e38', 'metal', { rough: .4 });
  for (const s of [-1, 1]) { const st = L.pmesh(new THREE.BoxGeometry(.04, .05, 3.9), trim); st.position.set(s * .96, .5, 0); body.add(st); const h = L.rbox(.04, .05, .18, .02, '#d8dce4', 'metal', { metal: .8 }); h.position.set(s * .97, .78, .1); body.add(h); }
  for (const z of [2.12, -2.12]) { const b = L.rbox(1.95, .2, .18, .08, '#2a2e38', 'metal', { rough: .5 }); b.position.set(0, .36, z); body.add(b); }
  for (const s of [-1, 1]) { const hl = L.rbox(.42, .16, .06, .05, '#fff6c8', 'metal', { emissive: '#fff2a0', ei: .7 }); hl.position.set(s * .6, .72, 2.14); body.add(hl); const tl = L.rbox(.38, .12, .06, .04, '#ff3a2a', 'metal', { emissive: '#ff2a1a', ei: .6 }); tl.position.set(s * .62, .78, -2.14); body.add(tl); }
  const wg = new THREE.CylinderGeometry(.4, .4, .3, 24); wg.rotateZ(Math.PI / 2); const tire = L.paint('#1e2026', 'grain', { rough: .9 }), hub = L.paint('#c8ccd4', 'metal', { metal: .8, rough: .25 });
  for (const [x, z] of [[-.86, 1.35], [.86, 1.35], [-.86, -1.35], [.86, -1.35]]) { const w = L.pmesh(wg, tire); w.position.set(x, .4, z); body.add(w); const hc = L.pmesh(new THREE.CylinderGeometry(.2, .2, .32, 16).rotateZ(Math.PI / 2), hub); hc.position.copy(w.position); body.add(hc); }
  g.userData = { winL, winR, glass }; return g;
}

// =============== OUTDOOR: river, stone bridge, banks, sky ===============
const BR = new THREE.Group();
const sea = TK.sea(400, '#2a8fc4'); BR.add(sea);
const bridge = new THREE.Group(); BR.add(bridge);
{ const deck = L.rbox(90, .7, 6, .12, '#a8a29a', 'stone', { scale: .5 }); deck.position.y = 6; bridge.add(deck);
  const road = L.pmesh(new THREE.BoxGeometry(90, .02, 4.6), L.paint('#3a3c44', 'gravel', { scale: 1.2 })); road.position.y = 6.36; bridge.add(road);
  for (const x of [-22, -8, 8, 22]) { const p = L.pmesh(new THREE.CylinderGeometry(.9, 1.1, 8, 20), L.paint('#9a948c', 'stone', { scale: .5 })); p.position.set(x, 2, 0); bridge.add(p); }
  const railM = L.paint('#e8453c', 'metal', { rough: .35 });
  for (const z of [-2.85, 2.85]) { for (let x = -44; x <= 44; x += 1.6) { if (z > 0 && Math.abs(x + .4) < 2.2) continue; const p = L.pmesh(new THREE.BoxGeometry(.12, .9, .12), railM); p.position.set(x, 6.8, z); bridge.add(p); }
    for (const [x0, x1] of z > 0 ? [[-44, -2.6], [1.8, 44]] : [[-44, 44]]) { const b = L.pmesh(new THREE.BoxGeometry(x1 - x0, .14, .16), railM); b.position.set((x0 + x1) / 2, 7.2, z); bridge.add(b); } }
  // bent stubs of the broken railing
  for (const [x, r] of [[-2.5, -.9], [1.7, .9]]) { const b = L.pmesh(new THREE.BoxGeometry(1.1, .14, .16), railM); b.position.set(x + (r < 0 ? .45 : -.45), 7.1, 3.2); b.rotation.set(0, r, -r * .3); bridge.add(b); } }
for (const [x, z, r, c] of [[-60, -30, 26, '#5aa83c'], [55, -40, 30, '#4f9a36'], [-20, -90, 40, '#6ab848'], [40, -110, 46, '#5aa83c'], [-70, 30, 24, '#5aa83c'], [70, 25, 26, '#4f9a36']]) { const m = L.rockMass(r, c, 'grass', { seed: x + z, sy: .35, rough: .25 }); m.position.set(x, -r * .12, z); BR.add(m); }
for (const [x, z, s] of [[-40, -28, 2.4], [-48, -18, 2], [38, -30, 2.6], [46, -20, 2.2], [-30, -48, 2.8], [30, -60, 3]]) { const t = TK.tree(s, x); t.position.set(x, 1.5, z); BR.add(t); }
for (const [x, y, z, s] of [[-30, 26, -80, 3], [25, 30, -90, 3.6], [0, 22, -70, 2.4], [-60, 34, -110, 4]]) { const c = TK.cloud(s, x); c.position.set(x, y, z); BR.add(c); }
const car = makeCar('#e8453c'); BR.add(car);

// =============== INSIDE the cabin (from the passenger seat) ===============
const IN = new THREE.Group();
const dark = (c) => L.paint(c, 'grain', { rough: .8, scale: 2 });
{ const fl = L.pmesh(new THREE.BoxGeometry(2.1, .1, 3.6), dark('#2a2c34')); fl.position.y = 0; IN.add(fl);
  const roof = L.rbox(2.1, .08, 3.4, .03, '#c8c4bc', 'plaster'); roof.position.set(0, 1.68, 0); IN.add(roof);
  const dash = L.rbox(2.0, .42, .6, .12, '#30333c', 'grain', { rough: .6 }); dash.position.set(0, .88, -1.35); IN.add(dash);
  const wheel = L.pmesh(new THREE.TorusGeometry(.2, .035, 12, 32), dark('#1a1c22')); wheel.position.set(-.42, 1.1, -1.0); wheel.rotation.x = -.35; IN.add(wheel);
  for (const [x, z] of [[-.45, 0], [0, 1.25]]) { const w = x === 0 ? 1.8 : .62; const cu = L.rbox(w, .2, .62, .08, '#4a3a5a', 'grain', { scale: 3 }); cu.position.set(x, .45, z); IN.add(cu);
    const bk = L.rbox(w, .82, .16, .08, '#4a3a5a', 'grain', { scale: 3 }); bk.position.set(x, .9, z + .36); bk.rotation.x = -.12; IN.add(bk); }
  for (const s of [-1, 1]) { const door = L.rbox(.1, .78, 2.6, .05, '#d8423a', 'metal', { rough: .4 }); door.position.set(s * 1.0, .55, .1); IN.add(door);
    const pad = L.rbox(.04, .4, 1.2, .04, '#3a3c46', 'grain'); pad.position.set(s * .94, .62, -.2); IN.add(pad);
    const handle = L.rbox(.05, .06, .2, .02, '#d8dce4', 'metal', { metal: .8 }); handle.position.set(s * .9, .8, -.55); IN.add(handle);
    const top = L.rbox(.1, .08, 2.6, .03, '#d8423a', 'metal'); top.position.set(s * 1.0, 1.62, .1); IN.add(top);
    for (const z of [-1.1, .5, 1.35]) { const p = L.rbox(.1, .7, .08, .03, '#d8423a', 'metal'); p.position.set(s * 1.0, 1.28, z); IN.add(p); } } }
const inWin = new THREE.Mesh(new THREE.BoxGeometry(.03, .66, 1.52), glassM()); inWin.position.set(-1.0, 1.28, -.3); IN.add(inWin);
const inLight = new THREE.PointLight('#d8ecff', 6, 6, 1.2); inLight.position.set(.3, 1.45, .2); IN.add(inLight);
// the water inside: a translucent sheet on the card layer, drawn over the cards (everything under it gets tinted)
const waterTex = TK.canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#3aa0e0'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 6; g.lineCap = 'round'; E.srand(4); for (let i = 0; i < 40; i++) { const x = E.rr(0, w), y = E.rr(0, h), l = E.rr(20, 60); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 8, x + l, y); g.stroke(); } }).t;
waterTex.wrapS = waterTex.wrapT = THREE.RepeatWrapping; waterTex.repeat.set(3, 4);
const inWater = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 3.6), new THREE.MeshBasicMaterial({ map: waterTex, transparent: true, opacity: .62, depthWrite: false, toneMapped: false, fog: false }));
inWater.rotation.x = -Math.PI / 2; inWater.layers.set(CARD_LAYER); inWater.renderOrder = 9; IN.add(inWater);
const level = (y, t) => { inWater.position.y = y + Math.sin(t * 2.4) * .012; waterTex.offset.set(t * .05, t * .03); };

// =============== UNDERWATER: sinking car, light from the surface ===============
const UW = new THREE.Group();
{ const fl = L.terrain(200, 80, '#c8b07a', .8, 'sand', { scale: .35, flatR: 6, freq: .08, seed: 7 }); fl.position.y = -9; UW.add(fl); }
E.srand(23); for (let i = 0; i < 18; i++) { const r = E.rr(.4, 1.6); const m = L.rockMass(r, i % 2 ? '#4a6a5a' : '#5a7a6a', 'rockStrata', { seed: i + 3, sy: .6, rough: .25 }); m.position.set(E.rr(-20, 20), -9, E.rr(-30, -4)); UW.add(m); }
const surf = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), K.basic('#9fe4ff', { side: THREE.DoubleSide })); surf.rotation.x = Math.PI / 2; surf.position.y = 0; UW.add(surf);
const car2 = makeCar('#e8453c'); UW.add(car2); car2.userData.winL.visible = false;

// =============== cast ===============
const dad = new Toon({ shirt: '#ffd23f', pants: '#3a4a6a', hair: { color: '#2a1a10', style: 'side' }, collar: '#3a6ad8', seed: 4, h: 1.75 });
const kid = new Toon({ shirt: '#3fb39b', pants: '#2a3a5a', hair: { color: '#5a3018', style: 'bowl' }, build: 'kid', seed: 11 });
const cast = [dad, kid];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); c.shadow.visible = set !== IN; });
const bl = E.blinkAt;
const SIT = { legL: [85, -85], legR: [80, -80] };
// seat belt across the chest (drawn on the card); k = 0 buckled … 1 swung away
const belt = (k) => (g, b) => { g.save(); g.globalAlpha = 1 - ss(.6, 1, k); g.translate(b.cx + b.Ta * .8, b.tTop + 10); g.rotate(-k * 1.2); g.translate(-(b.cx + b.Ta * .8), -(b.tTop + 10));
  g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 34; g.beginPath(); g.moveTo(b.cx + b.Ta * .8, b.tTop + 10); g.lineTo(b.cx - b.Ta * .85, b.tBot - 10); g.stroke();
  g.strokeStyle = '#4a4e5a'; g.lineWidth = 22; g.stroke(); g.fillStyle = '#d8dce4'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(b.cx - b.Ta * .85 - 22, b.tBot - 34, 44, 40, 8); g.fill(); g.stroke(); g.restore(); };

// ---------- 2D helpers ----------
const at = (x, y, z) => TK.toScreen(x, y, z);
function splash(x, y, k, a = 1, s = 1) { if (a <= 0 || k <= 0) return; ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < 26; i++) { E.srand(i * 13 + 5); const ang = -Math.PI / 2 + E.rr(-1.25, 1.25), sp = E.rr(260, 620) * s, r = E.rr(12, 34) * s;
    const px = x + Math.cos(ang) * sp * k, py = y + Math.sin(ang) * sp * k + 520 * k * k * s; ctx.beginPath(); ctx.arc(px, py, r * (1 - k * .4), 0, 7); ctx.fillStyle = i % 3 ? '#ffffff' : '#bfe8ff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#1a4a7a'; ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(x - 300 * s, y); for (let i = 0; i <= 12; i++) { const xx = x - 300 * s + i * 50 * s, h = (i % 2 ? 90 : 220) * s * Math.sin(Math.min(1, k * 1.6) * Math.PI) * (1 - Math.abs(i - 6) / 8); ctx.lineTo(xx, y - h); } ctx.lineTo(x + 300 * s, y); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#1a4a7a'; ctx.stroke(); ctx.restore(); }
function bubbles(t, a, n = 40, x0 = 0, x1 = W, sp = 1) { if (a <= 0) return; ctx.save(); for (let i = 0; i < n; i++) { E.srand(i * 7 + 1); const r = E.rr(5, 18), x = E.rr(x0, x1) + Math.sin(t * 3 + i) * 12, y = H - ((t * E.rr(180, 420) * sp + E.rr(0, H)) % (H + 100));
  ctx.globalAlpha = a * .8; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = 'rgba(220,245,255,.35)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#e8f8ff'; ctx.stroke(); ctx.beginPath(); ctx.arc(x - r * .35, y - r * .35, r * .25, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); } ctx.restore(); }
function arrow(x, y, ang, len, a, col = '#3a9aff') { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(-len, -22); ctx.lineTo(0, -22); ctx.lineTo(0, -55); ctx.lineTo(70, 0); ctx.lineTo(0, 55); ctx.lineTo(0, 22); ctx.lineTo(-len, 22); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); }
function shards(x, y, k, a = 1) { if (a <= 0 || k <= 0) return; ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 30; i++) { E.srand(i * 11 + 3); const ang = E.rr(0, 6.28), sp = E.rr(150, 700), s = E.rr(14, 40);
  ctx.save(); ctx.translate(x + Math.cos(ang) * sp * k, y + Math.sin(ang) * sp * k + 300 * k * k); ctx.rotate(k * E.rr(-8, 8)); ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * .7, s * .5); ctx.lineTo(-s * .6, s * .7); ctx.closePath(); ctx.fillStyle = 'rgba(200,240,255,.85)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#1a4a7a'; ctx.stroke(); ctx.restore(); }
  ctx.globalAlpha = a * Math.max(0, 1 - k * 2); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8; for (let i = 0; i < 10; i++) { const an = i * .628; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(an) * 260, y + Math.sin(an) * 260); ctx.stroke(); } ctx.restore(); }
function gush(t, x, y, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; for (let i = 0; i < 16; i++) { E.srand(i * 5 + 9); const ph = (t * E.rr(2, 4) + E.rr(0, 1)) % 1, yy = y + E.rr(-90, 90);
  ctx.strokeStyle = i % 2 ? '#e8f8ff' : '#5ab8f0'; ctx.lineWidth = E.rr(10, 26); ctx.beginPath(); ctx.moveTo(x + ph * 60, yy); ctx.quadraticCurveTo(x + 200 + ph * 300, yy - 40, x + 300 + ph * 500, yy + 200 * ph); ctx.stroke(); } ctx.restore(); }
// big step number: yellow disc + label pill
function step(n, label, t0, t, col = '#ffd23f') { const k = backOut(t0, t0 + .28, t); if (k <= 0) return; ctx.save(); ctx.translate(190, 330); ctx.scale(k, k); ctx.rotate(-.08);
  ctx.beginPath(); ctx.arc(0, 0, 120, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  E.bigText(String(n), 190, 338, 170, { scale: k, color: '#ffffff', rot: -.08 }); if (label) F.pill(label, 640, 330, 70, '#1a1c24', t0 + .12, t); }
function waterLine(ya, t, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.setLineDash([30, 22]); ctx.lineDashOffset = -t * 120; ctx.lineWidth = 10; ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(60, ya); ctx.lineTo(W - 60, ya); ctx.stroke(); ctx.restore(); }
const godRays = (t, a) => { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const x = 80 + i * 120 + Math.sin(t * .6 + i) * 40; const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, `rgba(180,235,255,${a * .22})`); gr.addColorStop(1, 'rgba(180,235,255,0)');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x - 30, 0); ctx.lineTo(x + 30, 0); ctx.lineTo(x + 180, H); ctx.lineTo(x + 20, H); ctx.closePath(); ctx.fill(); } ctx.restore(); };
const tintBlue = (a) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#0a3a6a'; ctx.globalCompositeOperation = 'multiply'; ctx.fillRect(0, 0, W, H); ctx.restore(); };

const ENV = {
  day: { skyTop: '#3a8ae8', skyBot: '#cfeaff', fog: ['#cfe6f6', 60, 260], hemiSky: '#e0f0ff', hemiGround: '#3a5a3a', hemiI: 1.15, sunI: 2.6, sunColor: '#fff2dd', sunDir: [.5, .9, .6], exposure: 1.1, tint: '#ffffff' },
  cabin: { skyTop: '#0a3a6a', skyBot: '#2a8ac8', fog: ['#1a6aa8', 2.5, 22], hemiSky: '#cfe8ff', hemiGround: '#203048', hemiI: 1.35, sunI: 1.2, sunColor: '#dff0ff', sunDir: [.3, 1, .4], exposure: 1.15, tint: '#eef6ff' },
  deep: { skyTop: '#3aa8e0', skyBot: '#06284a', fog: ['#0e4a7a', 4, 30], hemiSky: '#9fe0ff', hemiGround: '#082040', hemiI: 1.3, sunI: 1.4, sunColor: '#bfeaff', sunDir: [.2, 1, .3], exposure: 1.15, tint: '#d8eeff' },
  gold: { skyTop: '#4a7ad8', skyBot: '#ffc890', fog: ['#ffd8b0', 60, 260], hemiSky: '#ffe8d0', hemiGround: '#3a5a3a', hemiI: 1.15, sunI: 2.6, sunColor: '#ffd8a0', sunDir: [-.6, .5, .4], exposure: 1.12, tint: '#fff4e6' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const carAt = (x, y, z, rx = 0, ry = 0, rz = 0) => { car.position.set(x, y, z); car.rotation.set(rx, ry, rz); };
// seated in the driver's seat (from the passenger side the door and its window are behind him)
const seatDad = (dx = 0, dy = 0) => dad.set(-.42 + dx, .14 + dy, -.05);

// ===================== SHOTS =====================
// 0a — "Si tu carro cae al agua," slow-motion plunge off the bridge, splash on "agua"
const tAgu = T(0, 'agua,'), tLo = T(0, 'lo'), tAbr = T(0, 'abrir'), tPue = T(0, 'puerta.');
S(0, tLo - .08, 'BR', 'day', (t, lt) => {
  only(BR); sea.userData.wave(t); const k = clamp(t / tAgu), hit = t > tAgu;
  carAt(lerp(-.4, -.2, k), hit ? lerp(-.2, -.45, ss(tAgu, tLo, t)) : lerp(6.45, -.1, easeIn(0, tAgu, t) * .85 + k * .15), lerp(1.2, 6.2, k), hit ? .25 : lerp(.05, .55, k), .12, hit ? -.05 : lerp(.02, -.12, k));
  const cp = v3(4.2, lerp(1.1, .9, k), 15.5); E.cam(cp, v3(-.2, lerp(4.6, 1.2, sss(0, tAgu + .2, t)), 5), 46, shake(t, tAgu, 2, .5) + lerp(-6, 2, k)); lens = { focus: 10, blur: 4 };
  fx = (t) => { TK.title(t, ['SI TU CARRO', 'CAE AL AGUA…'], tAgu + .25, ['#ffffff', '#ffd23f'], 270, 118);
    if (!hit) { ctx.save(); ctx.globalAlpha = .5; for (let i = 0; i < 8; i++) { E.srand(i + 2); const x = E.rr(100, W - 100), y = E.rr(500, 1500) - t * 200; ctx.beginPath(); ctx.arc(x, (y % H + H) % H, E.rr(5, 12), 0, 7); ctx.fillStyle = '#d8d4cc'; ctx.fill(); } ctx.restore(); }
    if (hit) { const [sx, sy] = at(-.2, 0, 6.2); splash(sx, sy, easeOut(tAgu, tAgu + 1.1, t), 1 - ss(tAgu + .9, tLo, t), 1.2); E.flash(Math.max(0, .5 - (t - tAgu) * 2)); } };
});
// 0b — "…lo primero que vas a querer hacer es abrir la puerta." inside, water at the ankles, he lunges for the handle
const C1 = CUT(1);
S(tLo - .08, C1, 'IN', 'cabin', (t, lt) => {
  only(IN, dad); level(.32 + lt * .03, t); inWin.visible = true; const reach = easeOut(tAbr - .2, tAbr + .2, t);
  seatDad(-.1 * reach, 0); dad.draw(Object.assign({}, SIT, { face: t > tAbr ? 'terror' : 'scream', facing: -1, look: [-1, 0], lean: -reach * 18, armL: [lerp(30, 95, reach), lerp(60, -10, reach)], armR: [-lerp(30, 70, reach), -40], sticker: 'sweat', stickerK: 1, mouthOpen: 1, headTilt: Math.sin(t * 30) * 2, extraBody: belt(0) }));
  E.cam(v3(.85, 1.36, lerp(-.15, -.4, easeOut(0, 1.5, lt))), v3(-.45, 1.2, -.05), 66, shake(t, tLo - .08, 1.2, .4) + Math.sin(t * 2) * 3); lens = { focus: 1.4, blur: 10 };
  fx = (t) => { bubbles(t, .5, 18); if (t > tAbr - .05) F.pill('¡ABRIR LA PUERTA!', W / 2, 330, 80, '#e8453c', tAbr - .05, t); };
}, { hard: true });
// 1 — "No lo hagas." freeze — huge red NO stamped over the door
const C2 = CUT(2), tNo = T(1, 'no'), tHag = T(1, 'hagas.');
S(C1, C2, 'IN', 'cabin', (t, lt) => {
  only(IN, dad); level(.38 + lt * .03, t);
  seatDad(-.1, 0); dad.draw(Object.assign({}, SIT, { face: 'frozen', facing: -1, look: [1, -.2], lean: -18, armL: [95, -10], armR: [-70, -40], sticker: 'exclaim', stickerK: backOut(tNo, tNo + .25, t), extraBody: belt(0) }));
  const kick = t > tNo ? .12 * Math.exp(-(t - tNo) * 6) : 0;
  E.cam(v3(.85, 1.36, -.35), v3(-.45, 1.2, -.05), 64 * (1 - kick), -4); lens = { focus: 1.3, blur: 10 };
  fx = (t) => { if (t > tNo - .03) { ctx.save(); ctx.globalAlpha = .25 * ss(tNo, tNo + .2, t); ctx.fillStyle = '#e8453c'; ctx.fillRect(0, 0, W, H); ctx.restore(); TK.stamp('¡NO!', W / 2, 520, 300, tNo - .03, t, -.1); }
    if (t > tHag - .05) F.pill('NO LO HAGAS', W / 2, 820, 80, '#1a1c24', tHag - .05, t); };
}, { hard: true });
// 2 — "El agua empuja la puerta con una fuerza enorme." outside: water at mid-door, blue arrows slam against it
const C3 = CUT(3), tEmp = T(2, 'empuja'), tFue = T(2, 'fuerza'), tEno = T(2, 'enorme.');
S(C2, C3, 'BR', 'day', (t, lt) => {
  only(BR, dad); sea.userData.wave(t); carAt(0, -.62 + Math.sin(t * 1.6) * .03, 8, 0, 0, Math.sin(t * 1.2) * .02);
  dad.set(.42, -.62 - .15, 7.9); dad.draw({ face: 'strain', facing: 1, look: [1, 0], armL: [100, 0], armR: [-60, -50], sticker: 'vein', stickerK: 1, headTilt: Math.sin(t * 40) * 3 });
  E.cam(v3(lerp(7.4, 6.6, easeOut(0, C3 - C2, lt)), .55, lerp(8.6, 8.2, lt / 3)), v3(0, .2, 8), 50, -2 + Math.sin(t) * 1.5); lens = { focus: 7, blur: 6 };
  fx = (t) => { const [dx, dy] = at(.96, -.2, 8);
    for (let i = 0; i < 3; i++) { const t0 = tEmp + i * .18, pu = Math.sin((t - t0) * 9) * 12; arrow(dx - 60 + pu, dy - 120 + i * 140, Math.PI, 260, backOut(t0, t0 + .2, t), '#3a9aff'); }
    if (t > tFue - .05) { F.pill('FUERZA ENORME', W / 2, 330, 84, '#1a5ac8', tFue - .05, t); F.gauge(W - 210, 560, 120, easeOut(tFue, tEno + .3, t), 'PRESIÓN', backOut(tFue - .05, tFue + .2, t), '#3a8aff'); } };
}, { hard: true });
// 3 — "No vas a poder abrirla, y vas a perder los segundos que importan." both hands on the door, it won't budge; seconds tick away
const C4 = CUT(4), tAbl = T(3, 'abrirla,'), tPer = T(3, 'perder'), tSeg = T(3, 'segundos');
S(C3, C4, 'IN', 'cabin', (t, lt) => {
  only(IN, dad); level(lerp(.55, .7, lt / (C4 - C3)), t); const push = .5 + .5 * Math.sin(t * 14);
  seatDad(-.12, 0); dad.draw(Object.assign({}, SIT, { face: t > tPer ? 'crying' : 'strain', facing: -1, look: [-1, 0], lean: -22 - push * 6, armL: [lerp(80, 95, push), -20], armR: [-lerp(-60, -75, push), 20], sticker: t > tPer ? 'tear' : 'vein', stickerK: 1, headTilt: Math.sin(t * 45) * 3, mouthOpen: .6, extraBody: belt(0) }));
  E.cam(v3(.85, 1.32, lerp(-.25, -.45, lt / 3)), v3(-.5, 1.15, -.1), 64, shake(t, C3, .4, 4) * .3 + 3); lens = { focus: 1.3, blur: 10 };
  fx = (t) => { bubbles(t, .45, 18); if (t > tAbl - .05) F.pill('¡NO SE ABRE!', W / 2, 330, 84, '#e8453c', tAbl - .05, t, '#fff', .04);
    if (t > tSeg - .1) SPK.stopwatch(W - 230, 600, 140, ((t - tSeg) * 6) % 60, backOut(tSeg - .1, tSeg + .15, t), { total: 60 }); };
});
// 4 — "Tienes casi un minuto antes de que el agua llegue a las ventanas." outside: the car settles, water climbs toward the windows
const C5 = CUT(5), tMin = T(4, 'minuto'), tVen = T(4, 'ventanas.');
S(C4, C5, 'BR', 'day', (t, lt) => {
  only(BR, dad); sea.userData.wave(t); const sink = sss(C4, C5, t); carAt(0, lerp(-.7, -1.0, sink), 8, lerp(0, .06, sink), 0, Math.sin(t * 1.2) * .02);
  dad.set(.42, lerp(-.7, -1.0, sink) - .15, 7.9); dad.draw({ face: 'worried', facing: 1, look: [.6, .5], armL: [60, 60], armR: [-40, -60], sticker: 'sweat', stickerK: 1, blink: bl(t, 2) });
  E.cam(v3(6.8, lerp(1.4, .7, easeOut(0, C5 - C4, lt)), 8.3), v3(0, .5, 8), 50, lerp(2, -2, sink)); lens = { focus: 6.8, blur: 6 };
  fx = (t) => { SPK.stopwatch(W / 2, 470, 170, 60 - clamp((t - C4) / (C5 - C4)) * 12, backOut(C4, C4 + .25, t), { total: 60 });
    if (t > tMin - .05) F.pill('≈ 1 MINUTO', W / 2, 700, 84, '#1a5ac8', tMin - .05, t);
    if (t > tVen - .4) { const [, wy] = at(.8, lerp(-.7, -1.0, sink) + 1.0, 8); waterLine(wy, t, ss(tVen - .4, tVen, t)); F.pill('VENTANAS', W - 230, wy - 70, 56, '#e8453c', tVen - .3, t); } };
}, { hard: true });
// 5 — "Úsalo así:" close-up, fear switches to focus
const C6 = CUT(6), tUsa = T(5, 'úsalo');
S(C5, C6, 'IN', 'cabin', (t, lt) => {
  only(IN, dad); level(.78, t);
  seatDad(0, 0); dad.draw(Object.assign({}, SIT, { face: t > tUsa + .25 ? 'determined' : 'worried', facing: -1, look: [1, -.1], armL: [40, 60], armR: [-40, -60], sticker: t > tUsa + .25 ? 'sparkle' : 'sweat', stickerK: 1, extraBody: belt(0) }));
  E.cam(v3(.35, 1.42, lerp(-.2, -.35, easeOut(0, C6 - C5, lt))), v3(-.42, 1.45, -.05), lerp(50, 44, easeOut(0, C6 - C5, lt)), lerp(-4, 2, lt)); lens = { focus: .95, blur: 14 };
  fx = (t) => { if (t > tUsa + .2) { E.flash(Math.max(0, .35 - (t - tUsa - .2) * 2)); F.pill('ÚSALO ASÍ', W / 2, 330, 90, '#3fa86a', tUsa + .2, t); } };
}, { hard: true });
// 6 — "Uno: quítate el cinturón." number 1, the belt clicks off and swings away
const C7 = CUT(7), tUno = T(6, 'uno:'), tCin = T(6, 'cinturón.');
S(C6, C7, 'IN', 'cabin', (t, lt) => {
  only(IN, dad); level(.82, t); const off = easeOut(tCin - .1, tCin + .4, t);
  seatDad(0, 0); dad.draw(Object.assign({}, SIT, { face: off > .5 ? 'grin' : 'determined', facing: -1, look: [.3, .8], armL: [lerp(30, 150, off), 30], armR: [-60, lerp(-80, -40, off)], sticker: off > .5 ? 'sparkle' : null, stickerK: off, extraBody: belt(off) }));
  E.cam(v3(.85, 1.34, -.35), v3(-.45, 1.15, -.05), 66, shake(t, tCin, .6, .3)); lens = { focus: 1.3, blur: 10 };
  fx = (t) => { step(1, 'CINTURÓN', tUno - .05, t); if (t > tCin) { const [bx, by] = at(-.5, .7, -.05); F.spark(bx, by, 1.2, 1 - ss(tCin + .2, tCin + .5, t), '#ffffff'); E.bigText('¡CLIC!', bx + 220, by - 60, 80, { scale: backOut(tCin, tCin + .2, t), color: '#ffd23f', rot: -.1 }); } };
}, { hard: true });
// 7 — "Dos: abre o rompe la ventana de inmediato, antes de que se hunda." number 2, elbow strike, the glass explodes, water gushes in
const C8 = CUT(8), tDos = T(7, 'dos:'), tRom = T(7, 'rompe'), tInm = T(7, 'inmediato,'), tHun = T(7, 'hunda.');
S(C7, C8, 'IN', 'cabin', (t, lt) => {
  only(IN, dad); const broke = t > tRom + .1; inWin.visible = !broke; level(lerp(.85, 1.05, ss(tRom, C8, t)), t);
  const wind = easeOut(tRom - .35, tRom, t), hit = easeIn(tRom, tRom + .1, t);
  seatDad(-.08, 0); dad.draw(Object.assign({}, SIT, { face: broke ? (t > tInm ? 'determined' : 'shock') : 'furious', facing: -1, look: [-1, -.4], lean: -10 - hit * 14, armL: [lerp(40, 160 - hit * 50, wind), lerp(80, -140 + hit * 120, wind)], armR: [-40, -60], sticker: broke ? 'exclaim' : 'vein', stickerK: 1, mouthOpen: 1, headTilt: Math.sin(t * 50) * 2 * (broke ? 1 : 0) }));
  E.cam(v3(.85, 1.36, -.45), v3(-.6, 1.2, -.15), 66, shake(t, tRom + .1, 2.4, .5) - 2); lens = { focus: 1.4, blur: 9 };
  fx = (t) => { step(2, 'VENTANA', tDos - .05, t); const [wx, wy] = at(-1.0, 1.28, -.3);
    if (t > tRom - .05 && !broke) E.bigText('¡CRACK!', W / 2, 560, 110, { scale: backOut(tRom - .05, tRom + .1, t), color: '#ffffff', rot: .08 });
    if (broke) { shards(wx, wy, easeOut(tRom + .1, tRom + 1, t), 1 - ss(tRom + .8, tRom + 1.2, t)); E.flash(Math.max(0, .6 - (t - tRom - .1) * 3)); gush(t, wx - 40, wy, ss(tRom + .1, tRom + .4, t) * (1 - ss(C8 - .4, C8, t)));
      if (t > tHun - .05) F.pill('¡ANTES DE QUE SE HUNDA!', W / 2, 560, 66, '#e8453c', tHun - .05, t); } };
}, { hard: true });
// 8 — "Tres: si vas con niños, sácalos primero." number 3, the kid in the back seat is passed out through the window first
const C9 = CUT(9), tTre = T(8, 'tres:'), tNin = T(8, 'niños,'), tSac = T(8, 'sácalos'), tPri = T(8, 'primero.');
S(C8, C9, 'IN', 'cabin', (t, lt) => {
  only(IN, dad, kid); inWin.visible = false; level(1.08, t); const lift = easeOut(tSac - .1, tPri, t), out = easeIn(tPri - .1, C9, t);
  seatDad(.18, 0); dad.draw(Object.assign({}, SIT, { face: 'determined', facing: -1, look: [-1, -.6], lean: -lift * 20, armL: [lerp(40, 150, lift), lerp(60, -20, lift)], armR: [-lerp(40, 140, lift), lerp(-60, 20, lift)], sticker: 'sweat', stickerK: 1 }));
  kid.set(lerp(-.1, -1.5, lift * .5 + out * .5), lerp(.62, .78, lift), lerp(.95, .9, lift)); kid.group.visible = out < .98;
  kid.draw({ face: t < tSac ? 'crying' : t < tPri ? 'scared' : 'determined', facing: -1, look: [-1, .2], armL: lift > .3 ? [160, 20] : [60, 60], armR: lift > .3 ? [-160, -20] : [-60, -60], legL: [40, 20], legR: [-30, 20], sticker: t < tSac ? 'tear' : 'sweat', stickerK: 1, rot: -lift * 25, mouthOpen: t < tSac ? 1 : .3 });
  E.cam(v3(.8, 1.42, lerp(-.75, -.9, lt / 3)), v3(-.55, 1.28, .75), 66, -2 + Math.sin(t * 2) * 2); lens = { focus: 1.6, blur: 8 };
  fx = (t) => { step(3, 'NIÑOS PRIMERO', tTre - .05, t, '#ff9a3a'); bubbles(t, .4, 14); if (t > tNin - .05 && t < tSac) F.pill('¿VAS CON NIÑOS?', W / 2, 560, 70, '#3a6ad8', tNin - .05, t); };
}, { hard: true });
// 9 — "Cuatro: sal por la ventana. No esperes." number 4, underwater: he squeezes out of the window and swims up toward the light
const C10 = CUT(10), tCua = T(9, 'cuatro:'), tSal = T(9, 'sal'), tEsp = T(9, 'esperes.');
S(C9, C10, 'UW', 'deep', (t, lt) => {
  only(UW, dad); const sink = lt * .35, rise = easeIn(tSal, C10, t);
  car2.position.set(0, -3.6 - sink, 0); car2.rotation.set(.12 + lt * .03, .9, .04);
  const wy = -3.6 - sink + 1.1; dad.set(lerp(.6, 1.2, ss(tSal - .1, tSal + .5, t)), lerp(wy - .9, -.6, rise), lerp(.5, 1.2, rise));
  dad.draw({ face: t > tEsp ? 'determined' : 'puffed', facing: 1, look: [0, -1], armL: [160 + Math.sin(t * 8) * 20, 20], armR: [-160 - Math.sin(t * 8) * 20, -20], legL: [20 + Math.sin(t * 10) * 25, 0], legR: [-20 - Math.sin(t * 10) * 25, 0], rot: -12, squash: .03 * Math.sin(t * 8) });
  const fy = lerp(wy - .1, -.4, rise); E.cam(v3(lerp(5, 4.2, lt / 3), fy + .4, lerp(5.6, 5, lt / 3)), v3(.5, fy + .3, .4), 50, Math.sin(t * .8) * 4); lens = { focus: 6.4, blur: 5 };
  fx = (t) => { godRays(t, 1); bubbles(t, .9, 34, 0, W, 1.3); step(4, 'SAL YA', tCua - .05, t, '#3fa86a'); if (t > tEsp - .05) F.pill('¡NO ESPERES!', W / 2, 560, 84, '#e8453c', tEsp - .05, t); };
}, { hard: true });
// 10 — "Cinturón, ventana, fuera." they burst through the surface gasping; the three words stack up
const C11 = CUT(11), tW1 = T(10, 'cinturón,'), tW2 = T(10, 'ventana,'), tW3 = T(10, 'fuera.');
S(C10, C11, 'BR', 'day', (t, lt) => {
  only(BR, dad, kid); sea.userData.wave(t, .5); carAt(0, -12, 8); const pop = easeOut(C10, C10 + .35, t);
  dad.set(-.35, lerp(-2.0, -.95, pop) + Math.sin(t * 2.4) * .05, 10); dad.draw({ face: t > tW3 ? 'blissful' : 'shock', facing: 1, look: [.3, -.3], armL: [150 + Math.sin(t * 5) * 15, 20], armR: [-100, -40], mouthOpen: 1, sticker: t > tW3 ? 'sparkle' : 'gasp', stickerK: 1, squash: -.05 * Math.exp(-(t - C10) * 6) });
  kid.set(.55, lerp(-1.2, -.42, pop) + Math.sin(t * 2.4 + 1) * .05, 10.1); kid.draw({ face: t > tW3 ? 'happy' : 'shock', facing: -1, look: [-.4, -.2], armL: [130, 30], armR: [-150 - Math.sin(t * 6) * 15, -20], mouthOpen: 1, sticker: t > tW3 ? 'hearts' : 'gasp', stickerK: 1 });
  E.cam(v3(.2, lerp(.55, .8, easeOut(0, C11 - C10, lt)), lerp(13.0, 13.4, lt / 3)), v3(.1, .35, 10), 44, -2 + Math.sin(t) * 1.5); lens = { focus: 3.6, blur: 7 };
  fx = (t) => { const [sx, sy] = at(.1, 0, 10); splash(sx, sy, easeOut(C10, C10 + .9, t), 1 - ss(C10 + .6, C10 + 1, t), .9);
    [[tW1, 'CINTURÓN', '#ffd23f'], [tW2, 'VENTANA', '#3a9aff'], [tW3, 'FUERA', '#3fa86a']].forEach(([t0, s, c], i) => { if (t > t0 - .05) F.pill(`${i + 1}  ${s}`, W / 2, 300 + i * 140, 92, c, t0 - .05, t, i === 0 ? '#1a1c24' : '#fff', (i - 1) * .03); }); };
}, { hard: true });
// 11 — "Recuérdalo… algún día puede salvarte la vida." golden light, the father hugs the kid, slow pull back
const tRec = T(11, 'recuérdalo…'), tSav = T(11, 'salvarte');
S(C11, END, 'BR', 'gold', (t, lt) => {
  only(BR, dad, kid); sea.userData.wave(t, .4); carAt(0, -12, 8);
  dad.set(-.12, -.95 + Math.sin(t * 2) * .04, 10); dad.draw({ face: 'blissful', facing: 1, look: [.4, .2], armL: [110, 60], armR: [-60, -60], sticker: 'hearts', stickerK: backOut(tSav - .1, tSav + .3, t), blink: bl(t, 3) });
  kid.set(.38, -.42 + Math.sin(t * 2 + 1) * .04, 10.05); kid.draw({ face: 'content', facing: -1, look: [-.4, -.4], armL: [100, 40], armR: [-130, -40], blink: bl(t, 5) });
  const k = easeOut(0, END - C11, lt); E.cam(v3(lerp(.5, 1.2, k), lerp(.8, 1.6, k), lerp(12.8, 15.2, k)), v3(.1, lerp(.4, .5, k), 10), 44, lerp(-2, 2, k)); lens = { focus: lerp(2.9, 5.3, k), blur: 8 };
  fx = (t) => { if (t > tRec - .05) F.pill('RECUÉRDALO', W / 2, 330, 96, '#ff9a3a', tRec - .05, t); if (t > tSav - .05) F.pill('PUEDE SALVARTE LA VIDA', W / 2, 470, 66, '#e8453c', tSav - .05, t); TK.blackout(ss(END - .4, END, t)); };
}, { hard: true });

const SUNC = { BR: v3(0, 0, 6), IN: v3(0, 0, 0), UW: v3(0, -4, 0) };
E.run({
  duration: END, sets: { BR, IN, UW }, shots, words: WD,
  render: (t, shot) => { E.aimSun(SUNC[shot.set] || v3(0, 0, 0), 30); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.2, push: .05, kick: .14 }, xfade: 4 / 30,
});
