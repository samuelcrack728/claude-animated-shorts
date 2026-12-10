// EL SOL ACABA DE DESAPARECER — historia larga del usuario (~4 min 24 s), cartoon 3D, grado cine, 60 fps, voz narrador Jorge.
// Mediodía en un barrio colonial: el mensaje desde tu propio número, el vaso que se rompe, don Ernesto y su caja de
// herramientas, la llamada a Nico, el parque del último día soleado, el apagón del cielo con estrellas a las 12:08,
// la Tierra que se suelta de la cuerda del Sol, Júpiter que todavía brilla, la carretera en caos y la vieja planta
// geotérmica en la montaña donde Elena lee el número 47. Un reloj de «luz restante» baja en pantalla hasta el apagón.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as SPK from './space.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as HK from './histkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
L.cine({ sat: 1.32, contrast: .4, split: 1, grain: .05, ca: 1.6 });
const { T, CUT, SEG, SEGE, END, WD } = await K.timing('sol8');

// =============== HOUSE (living room + kitchen, window with the noon sky) ===============
const R = TK.room({ wall: '#f2c48d', wall2: '#e8b47a', floor: '#b9875a', door: '#3a7a5a', lampI: 5 }); const CA = R.G;
R.bed.visible = false; R.desk.visible = false; R.win.position.set(-1.6, 2.15, -2.88);
const skyCv = R.sky.userData;
function paintWinSky(sunOn = 1, night = 0) { const { g, t } = skyCv; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, night ? '#050818' : '#2f86e8'); gr.addColorStop(1, night ? '#1a2048' : '#cfeaff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  if (!night) { g.fillStyle = '#ffffff'; for (const [x, y, r] of [[40, 190, 26], [70, 180, 32], [105, 192, 24], [200, 215, 22], [228, 208, 28]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
  if (sunOn > 0) { const rg = g.createRadialGradient(170, 70, 6, 170, 70, 90); rg.addColorStop(0, `rgba(255,250,220,${sunOn})`); rg.addColorStop(.3, `rgba(255,220,140,${.6 * sunOn})`); rg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = rg; g.fillRect(0, 0, 256, 256); g.fillStyle = `rgba(255,248,210,${sunOn})`; g.beginPath(); g.arc(170, 70, 26, 0, 7); g.fill(); }
  t.needsUpdate = true; }
let winKey = ''; const winSky = (s, n = 0) => { const k = s + '|' + n; if (k !== winKey) { winKey = k; paintWinSky(s, n); } };
const counter = new THREE.Group(); counter.position.set(2.3, 0, -2.45); CA.add(counter);
{ const b = L.rbox(3.2, .95, .9, .04, '#f4f0e6', 'wood'); b.position.y = .47; counter.add(b); const top = L.rbox(3.3, .08, 1.0, .03, '#8a9aa8', 'stone'); top.position.y = .98; counter.add(top);
  for (let i = 0; i < 3; i++) { const d = L.pbox(.9, .7, .02, '#e8a96a', 'wood'); d.position.set(-1.05 + i * 1.05, .48, .46); counter.add(d); }
  const up = L.rbox(3.2, .9, .5, .04, '#f4f0e6', 'wood'); up.position.set(0, 2.4, -.2); counter.add(up);
  const pot = L.pmesh(new THREE.CylinderGeometry(.22, .2, .26, 18), L.paint('#e8453c', 'metal', { metal: .4, rough: .3 })); pot.position.set(-.8, 1.15, 0); counter.add(pot);
  const sink = L.pbox(.7, .04, .5, '#c8ccd4', 'metal'); sink.position.set(.7, 1.03, 0); counter.add(sink); }
const fridge = L.rbox(1.0, 2.2, .8, .08, '#e8eef4', 'metal', { metal: .2, rough: .3 }); fridge.position.set(4.3, 1.1, -2.4); CA.add(fridge);
const dtable = new THREE.Group(); dtable.position.set(-1.2, 0, .2); CA.add(dtable);
{ const top = L.rbox(1.6, .08, 1.0, .03, '#c8884a', 'wood'); top.position.y = .8; dtable.add(top); for (const x of [-.7, .7]) for (const z of [-.4, .4]) { const lg = L.pbox(.07, .8, .07, '#7a4a2a', 'wood'); lg.position.set(x, .4, z); dtable.add(lg); }
  const pl = L.pmesh(new THREE.CylinderGeometry(.18, .15, .03, 20), L.paint('#ffffff', 'grain')); pl.position.set(-.4, .86, 0); dtable.add(pl); }
const phoneM = L.rbox(.16, .02, .3, .02, '#1e1b24', 'metal'); phoneM.position.set(.3, .85, .1); dtable.add(phoneM);
const clockB = TK.board(256, 256, .7, null); clockB.position.set(.9, 3.5, -2.88); CA.add(clockB);
function paintClock(h, m) { const { g, t } = clockB.userData; g.clearRect(0, 0, 256, 256); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = 6; g.beginPath(); g.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); g.lineTo(128 + Math.sin(a) * 108, 128 - Math.cos(a) * 108); g.stroke(); }
  const ah = (h % 12 + m / 60) / 12 * Math.PI * 2, am = m / 60 * Math.PI * 2; g.lineCap = 'round'; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ah) * 56, 128 - Math.cos(ah) * 56); g.stroke();
  g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(am) * 86, 128 - Math.cos(am) * 86); g.stroke(); g.fillStyle = '#e8453c'; g.beginPath(); g.arc(128, 128, 10, 0, 7); g.fill(); t.needsUpdate = true; }
paintClock(12, 0);
const sunbeam = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 3.4), new THREE.MeshBasicMaterial({ color: '#fff0c0', transparent: true, opacity: .16, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
sunbeam.rotation.x = -Math.PI / 2 + .2; sunbeam.position.set(-1.4, .02, -1.0); CA.add(sunbeam);
const roomSun = new THREE.PointLight('#ffe8b0', 10, 7, 1.5); roomSun.position.set(-1.6, 2.4, -1.8); CA.add(roomSun);

// =============== STREET (colonial barrio, noon) ===============
const CT = TK.city({ kind: 'colonial', seed: 11 }); const CL = CT.G;
const momCar = X.makeCar('#ff8a2a', { stripe: '#ffffff' }); momCar.rotation.y = Math.PI / 2; momCar.position.set(-6, 0, 2.2); CL.add(momCar);
const ball = L.pmesh(new THREE.SphereGeometry(.16, 20, 14), L.paint('#ffffff', 'grain')); CL.add(ball);
{ const s = L.pmesh(new THREE.SphereGeometry(.162, 20, 14), new THREE.MeshStandardMaterial({ color: '#e8453c', wireframe: true })); ball.add(s); }

// =============== DON ERNESTO'S FRONT DOOR ===============
const FR = new THREE.Group();
{ const g = L.pbox(30, .2, 14, '#c8b49a', 'stone', { scale: .5 }); g.position.y = -.1; FR.add(g);
  const wall = L.pbox(12, 6, .4, '#7fb8d8', 'plaster', { scale: .5 }); wall.position.set(0, 3, -1.2); FR.add(wall);
  const base = L.pbox(12, .8, .45, '#3a6a8a', 'plaster'); base.position.set(0, .4, -1.18); FR.add(base);
  const winL = TK.board(200, 240, 1.2, (g, w, h) => { g.fillStyle = '#2a3a5a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f4f0e6'; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); }); winL.position.set(-2.4, 2.4, -.98); FR.add(winL);
  for (let i = 0; i < 7; i++) { const b = L.pbox(.05, 1.4, .05, '#2a2a30', 'metal'); b.position.set(-3.0 + i * .2, 2.4, -.9); FR.add(b); }
  const pots = [[-3.6, '#e8453c'], [2.2, '#c86a2a'], [3.4, '#e8453c']]; for (const [x, c] of pots) { const p = L.pmesh(new THREE.CylinderGeometry(.28, .2, .5, 14), L.paint(c, 'grain')); p.position.set(x, .25, -.6); FR.add(p); const b = TK.bush(.55, x * 7); b.position.set(x, .45, -.6); FR.add(b); }
  const num = TK.board(160, 100, .45, (g, w, h) => { g.fillStyle = '#f4f0e6'; g.fillRect(0, 0, w, h); g.lineWidth = 8; g.strokeStyle = '#3a6a8a'; g.strokeRect(4, 4, w - 8, h - 8); TK.text(g, '47', w / 2, h / 2 + 3, 64, '#3a6a8a'); }); num.position.set(1.3, 2.9, -.98); FR.add(num); }
const efDoor = new THREE.Group(); efDoor.position.set(.2, 0, -.98); FR.add(efDoor);
{ const fr = L.pbox(1.6, 2.7, .1, '#f4f0e6', 'wood'); fr.position.y = 1.35; efDoor.add(fr); const dark = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.45), new THREE.MeshBasicMaterial({ color: '#2a1a12', toneMapped: false })); dark.position.set(0, 1.23, .06); efDoor.add(dark); }
const efLeaf = new THREE.Group(); efLeaf.position.set(-.65, 0, .1); efDoor.add(efLeaf);
{ const l = L.pbox(1.3, 2.45, .08, '#3a8a5a', 'wood', { scale: 1.2 }); l.position.set(.65, 1.23, 0); efLeaf.add(l); const k = L.pmesh(new THREE.SphereGeometry(.06, 10, 8), L.paint('#e0b040', 'metal', { metal: .6 })); k.position.set(1.15, 1.15, .08); efLeaf.add(k); }

// =============== CAR CABIN (seats, dashboard, windows with the world scrolling by) ===============
const CR = new THREE.Group(); const frontSeats = [];
{ const shell = L.pbox(2.6, .1, 4, '#2a2a30', 'grain'); shell.position.y = 0; CR.add(shell); const roof = L.pbox(2.6, .1, 4, '#4a4a54', 'grain'); roof.position.y = 2.0; CR.add(roof);
  for (const z of [.6, -1.2]) for (const x of [-.55, .55]) { const s = L.rbox(.85, .55, .7, .1, '#3a3a46', 'grain'); s.position.set(x, .45, z); CR.add(s); const b = L.rbox(.85, .95, .18, .08, '#3a3a46', 'grain'); b.position.set(x, 1.1, z - .4); CR.add(b); if (z > 0) frontSeats.push(s, b); }
  const dash = L.rbox(2.4, .5, .6, .1, '#22222a', 'grain'); dash.position.set(0, 1.0, 1.75); CR.add(dash);
  const wheel = L.pmesh(new THREE.TorusGeometry(.22, .035, 8, 24), L.paint('#1a1a20', 'grain')); wheel.position.set(-.55, 1.25, 1.35); wheel.rotation.x = -.5; CR.add(wheel); CR.userData.wheel = wheel;
  const pillar = (x, z) => { const p = L.pbox(.1, 1.0, .1, '#2a2a30', 'grain'); p.position.set(x, 1.5, z); CR.add(p); }; for (const x of [-1.28, 1.28]) for (const z of [1.7, -.3, -1.9]) pillar(x, z); }
const carWin = []; for (const s of [-1, 1]) { const b = TK.board(512, 200, 3.6, null, { glow: true }); b.position.set(s * 1.3, 1.5, -.1); b.rotation.y = s * Math.PI / 2; CR.add(b); carWin.push(b); }
const backWin = TK.board(512, 200, 2.4, null, { glow: true }); backWin.position.set(0, 1.5, -2.0); CR.add(backWin);
function paintCarWin(t, night, chaos = 0) { carWin.concat([backWin]).forEach((b, bi) => { const { g, t: tx } = b.userData, w = 512, h = 200; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, night ? '#050818' : '#3a90e8'); gr.addColorStop(1, night ? '#141a38' : '#d8eeff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (night) { g.fillStyle = '#ffffff'; E.srand(5 + bi); for (let i = 0; i < 40; i++) g.fillRect(E.rr(0, w), E.rr(0, h * .5), 2, 2); }
    const sp = bi === 2 ? 90 : 420 * (bi ? -1 : 1); E.srand(9); const cols = ['#f2b48a', '#8fc0e0', '#f4dca8', '#b9a0d9', '#9fd4b0', '#ffd27a'];
    for (let i = 0; i < 9; i++) { const bw = E.rr(60, 110), bh = E.rr(50, 110); let x = ((E.rr(0, 900) + t * sp) % 900 + 900) % 900 - 150; g.fillStyle = night ? '#141626' : cols[i % cols.length]; g.fillRect(x, h - bh - 20, bw, bh + 20);
      if (night) { g.fillStyle = 'rgba(255,220,140,.7)'; for (let j = 0; j < 3; j++) g.fillRect(x + 10 + j * 28, h - bh + 6, 12, 12); } else { g.fillStyle = 'rgba(40,50,70,.5)'; for (let j = 0; j < 3; j++) g.fillRect(x + 10 + j * 28, h - bh + 8, 14, 16); } }
    g.fillStyle = night ? '#08080c' : '#5a5e66'; g.fillRect(0, h - 22, w, 22);
    if (chaos) { for (let i = 0; i < 6; i++) { let x = ((i * 160 + t * sp * .6) % 900 + 900) % 900 - 150; g.fillStyle = 'rgba(255,240,180,.95)'; g.beginPath(); g.arc(x, h - 40, 9, 0, 7); g.arc(x + 30, h - 40, 9, 0, 7); g.fill(); g.fillStyle = 'rgba(255,60,40,.9)'; g.fillRect(x + 60, h - 46, 14, 8); } }
    tx.needsUpdate = true; }); }
const cabinLt = new THREE.PointLight('#ffe8c8', 6, 5, 1.5); cabinLt.position.set(0, 1.8, 0); CR.add(cabinLt);

// =============== PARK (grass, tall slide, balloons, kiosk with a window) ===============
const PK = new THREE.Group();
{ const g = L.terrain(220, 40, '#6fae4a', .2, 'grass', { scale: .4, flatR: 40, seed: 3 }); PK.add(g);
  const path = L.pbox(60, .04, 2.2, '#d8c8a8', 'gravel'); path.position.set(0, .03, 3.4); PK.add(path);
  for (const [x, z, s] of [[-9, -8, 1.5], [8, -9, 1.7], [-14, -3, 1.3], [13, -4, 1.4], [-4, -15, 1.6], [16, -14, 1.8], [-18, -12, 1.5], [3, -18, 1.6]]) { const t = TK.tree(s, x * 3 + z); t.position.set(x, 0, z); PK.add(t); }
  const fence = new THREE.Group(); for (let x = -16; x <= 16; x += 1.1) { const p = L.rbox(.12, .9, .08, .03, '#f4efe6', 'wood'); p.position.set(x, .45, -5.5); fence.add(p); } PK.add(fence); }
const slide = new THREE.Group(); slide.position.set(1.6, 0, -1.4); PK.add(slide);
{ for (const x of [-.55, .55]) for (const z of [-.55, .55]) { const p = L.pmesh(new THREE.CylinderGeometry(.07, .07, 3.2, 10), L.paint('#3a7fd8', 'metal')); p.position.set(x, 1.6, z); slide.add(p); }
  const plat = L.rbox(1.3, .12, 1.3, .03, '#ffd23f', 'wood'); plat.position.y = 2.6; slide.add(plat); const roof = L.pmesh(new THREE.ConeGeometry(1.0, .8, 4), L.paint('#e8453c', 'grain')); roof.position.y = 3.6; roof.rotation.y = Math.PI / 4; slide.add(roof);
  const ramp = L.rbox(.8, .08, 4.0, .04, '#e8453c', 'metal', { metal: .2, rough: .3 }); ramp.position.set(0, 1.35, 2.4); ramp.rotation.x = .72; slide.add(ramp);
  for (const s of [-1, 1]) { const rail = L.rbox(.06, .2, 4.0, .02, '#ff7a5a', 'metal'); rail.position.set(s * .42, 1.5, 2.4); rail.rotation.x = .72; slide.add(rail); }
  for (let i = 0; i < 7; i++) { const r = L.pbox(.8, .05, .06, '#f4f0e6', 'metal'); r.position.set(0, .35 + i * .34, -.7); slide.add(r); } for (const x of [-.4, .4]) { const s = L.pbox(.06, 2.6, .06, '#f4f0e6', 'metal'); s.position.set(x, 1.3, -.72); slide.add(s); } }
const swings = new THREE.Group(); swings.position.set(-4.2, 0, -2.6); PK.add(swings);
{ for (const x of [-1.6, 1.6]) { const p = L.pmesh(new THREE.CylinderGeometry(.08, .08, 2.8, 10), L.paint('#3fb39b', 'metal')); p.position.set(x, 1.4, 0); swings.add(p); } const bar = L.pmesh(new THREE.CylinderGeometry(.07, .07, 3.4, 10).rotateZ(Math.PI / 2), L.paint('#3fb39b', 'metal')); bar.position.y = 2.8; swings.add(bar);
  for (const x of [-.7, .7]) { const s = L.rbox(.5, .06, .25, .02, '#ffd23f', 'wood'); s.position.set(x, .55, 0); swings.add(s); for (const dx of [-.22, .22]) { const c = L.pbox(.02, 2.25, .02, '#2a2a30', 'metal'); c.position.set(x + dx, 1.68, 0); swings.add(c); } } }
const balloons = []; { const cols = ['#e8453c', '#ffd23f', '#3a7fd8', '#ff6ac0', '#3fb39b', '#ff8a2a', '#9a5ad8']; E.srand(17); for (let i = 0; i < 14; i++) { const b = new THREE.Group(); const x = E.rr(-7, 7), z = E.rr(-4, 1.5), y = E.rr(2.4, 3.6); b.position.set(x, y, z);
  const s = L.pmesh(new THREE.SphereGeometry(.26, 16, 12), L.paint(cols[i % cols.length], 'grain', { rough: .25 })); s.scale.y = 1.2; b.add(s); const st = L.pbox(.01, y - .3, .01, '#f4f4f4', 'grain'); st.position.y = -(y - .3) / 2 - .3; b.add(st); PK.add(b); balloons.push({ b, y, ph: E.rr(0, 6) }); } }
const kiosk = new THREE.Group(); kiosk.position.set(-3.4, 0, .4); PK.add(kiosk);
{ const b = L.rbox(2.4, 2.4, 1.6, .08, '#ff8a6a', 'plaster'); b.position.y = 1.2; kiosk.add(b); const r = L.rbox(2.8, .14, 2.0, .05, '#ffffff', 'wood'); r.position.y = 2.5; kiosk.add(r);
  for (let i = 0; i < 6; i++) { const s = L.pbox(.46, .1, .3, i % 2 ? '#ffffff' : '#e8453c', 'grain'); s.position.set(-1.15 + i * .46, 2.42, 1.0); kiosk.add(s); } }
const kioskWin = TK.board(512, 360, 1.6, null, { glow: true }); kioskWin.position.set(-3.4, 1.4, 1.22); PK.add(kioskWin);
function paintKioskWin(t, sunOn) { const { g, t: tx } = kioskWin.userData, w = 512, h = 360; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, sunOn ? '#5aa8f0' : '#04060e'); gr.addColorStop(1, sunOn ? '#e8f4ff' : '#0a0e20'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (sunOn) { const rg = g.createRadialGradient(330, 130, 10, 330, 130, 170); rg.addColorStop(0, 'rgba(255,250,220,1)'); rg.addColorStop(.3, 'rgba(255,200,110,.7)'); rg.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, h); g.fillStyle = '#fff4c8'; g.beginPath(); g.arc(330, 130, 44, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(40, h); g.lineTo(140, 0); g.lineTo(200, 0); g.lineTo(100, h); g.fill(); g.lineWidth = 22; g.strokeStyle = '#f4f0e6'; g.strokeRect(0, 0, w, h); tx.needsUpdate = true; }
const crowdPts = []; { E.srand(5); for (let i = 0; i < 46; i++) crowdPts.push([E.rr(-14, 14), E.rr(-4.6, -1.6) - (i % 3) * 1.2]); }
const crowd = HK.miniCrowd(crowdPts, 7); PK.add(crowd);
const parkSpk = L.rbox(.6, .9, .5, .06, '#2a2a30', 'grain'); parkSpk.position.set(5.4, 2.1, -1.8); PK.add(parkSpk);
{ const p = L.pbox(.1, 1.7, .1, '#4a4a54', 'metal'); p.position.set(5.4, .85, -1.8); PK.add(p); }
const parkLamp = new THREE.PointLight('#ffe6b0', 0, 12, 1.4); parkLamp.position.set(0, 3, 2); PK.add(parkLamp);

// =============== SPACE ===============
const SP = new THREE.Group();
const earth = SPK.makeEarth(6); SP.add(earth.G);
const sun = SPK.makeSun(14); SP.add(sun.G);
const ring = SPK.orbit(16, '#ffd23f', .12); SP.add(ring);
const jupTex = TK.canvasTex(1024, 512, (g, w, h) => F.bands(g, w, h, ['#e8c8a0', '#c89060', '#f0dcc0', '#b07848', '#e0b888', '#d8a070'], 6));
const jup = L.pmesh(new THREE.SphereGeometry(5, 96, 64), new THREE.MeshStandardMaterial({ map: jupTex.t, roughness: .9, emissive: '#ffffff', emissiveMap: jupTex.t, emissiveIntensity: .25 })); SP.add(jup);
{ const spot = L.pmesh(new THREE.SphereGeometry(.9, 24, 16), L.paint('#c8603a', 'grain')); spot.scale.set(1.6, .7, .3); spot.position.set(2.2, -1.6, 4.2); spot.lookAt(0, 0, 0); jup.add(spot); }
function spaceReset() { earth.G.position.set(0, 0, 0); earth.G.scale.setScalar(1); earth.G.rotation.set(.35, 0, .2); sun.G.position.set(0, 40, -150); sun.set(1); ring.visible = false; jup.visible = false; earth.G.visible = true; earth.glow(1, '#5ab4ff'); earth.paint({}); earth.lights(.4); }

// =============== HIGHWAY at night (jam, headlights, people standing) ===============
const HW = new THREE.Group();
{ const g = L.terrain(300, 40, '#1e2a1e', .3, 'grass', { scale: .4, flatR: 30, seed: 8 }); HW.add(g);
  const road = L.pbox(300, .04, 9, '#26282e', 'gravel', { rough: .6 }); road.position.set(0, .03, 0); HW.add(road);
  for (let x = -150; x < 150; x += 5) for (const z of [-1.5, 1.5]) { const d = L.pbox(2.2, .02, .14, '#f4efe0', 'grain'); d.position.set(x, .06, z); HW.add(d); }
  for (const [x, z, s] of [[-20, -12, 2.4], [10, -16, 2.8], [30, -12, 2.2], [-40, -15, 2.6]]) { const m = L.rockMass(s * 3, '#1c2230', 'rockStrata', { seed: x }); m.position.set(x, -s, z); HW.add(m); } }
const jamCars = []; { const cols = ['#e8453c', '#3a7fd8', '#ffffff', '#3fb39b', '#ffd23f', '#9a5ad8', '#2a2a30', '#c86a2a']; E.srand(23);
  for (let i = 0; i < 18; i++) { const lane = [-3, 0, 3][i % 3]; const c = X.makeCar(cols[i % cols.length]); c.rotation.y = Math.PI / 2 + E.rr(-.25, .25); c.position.set(-4 - Math.floor(i / 3) * 5.4 + E.rr(-1, 1), 0, lane); HW.add(c); jamCars.push(c);
    const hl = new THREE.SpotLight('#fff2c0', i < 6 ? 30 : 0, 22, .5, .6, 1.2); hl.position.set(c.position.x + 2, .8, lane); hl.target.position.set(c.position.x + 12, 0, lane); if (i < 6) { HW.add(hl); HW.add(hl.target); } } }
const hwCar = X.makeCar('#ff8a2a', { stripe: '#ffffff' }); hwCar.rotation.y = Math.PI / 2; HW.add(hwCar);
const hwHead = new THREE.SpotLight('#fff2c0', 40, 30, .45, .6, 1.2); HW.add(hwHead); HW.add(hwHead.target);
const hwCrowd = HK.miniCrowd([[-6, -1.4], [-7, 1.4], [-10.5, -1.3], [-12, 1.5], [-15, -1.5], [-16, 1.6], [-19, 0], [-21.5, -1.6], [-23, 1.5], [-26, -1.4]], 19); HW.add(hwCrowd);

// =============== MOUNTAIN: tunnel of the old geothermal plant ===============
const MT = new THREE.Group();
{ const g = L.terrain(260, 48, '#3a4a3a', .6, 'grass', { scale: .4, flatR: 18, seed: 12 }); MT.add(g);
  const road = L.pbox(5, .04, 60, '#3a3c42', 'gravel'); road.position.set(0, .04, 14); MT.add(road);
  const big = L.rockMass(18, '#5a5048', 'rockStrata', { seed: 3, rough: .25 }); big.position.set(0, 4, -26); MT.add(big);
  for (const [x, z, r] of [[-22, -14, 11], [24, -16, 12], [-36, -26, 14], [38, -28, 15]]) { const m = L.rockMass(r, '#4a4440', 'rockStrata', { seed: x, rough: .25 }); m.position.set(x, r * .2, z); MT.add(m); }
  const portal = L.rbox(7, 5.4, 1.4, .1, '#8a8a8a', 'stone', { scale: .6 }); portal.position.set(0, 2.7, -3.2); MT.add(portal);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(2.1, 32, 0, Math.PI), new THREE.MeshBasicMaterial({ color: '#0a0806', toneMapped: false })); hole.position.set(0, 2.0, -2.48); MT.add(hole);
  const holeB = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.0), new THREE.MeshBasicMaterial({ color: '#0a0806', toneMapped: false })); holeB.position.set(0, 1.0, -2.48); MT.add(holeB);
  for (const s of [-1, 1]) { const p = L.pmesh(new THREE.CylinderGeometry(.35, .35, 30, 16).rotateX(Math.PI / 2), L.paint('#b8b0a0', 'metal', { metal: .4, rough: .4 })); p.position.set(s * 4.8, .7, 10); MT.add(p);
    for (let z = -2; z < 26; z += 4) { const st = L.pbox(.5, .5, .3, '#6a6a6a', 'stone'); st.position.set(s * 4.8, .25, z); MT.add(st); } }
  const tower = L.pmesh(new THREE.CylinderGeometry(1.4, 2.0, 6, 24, 1, true), L.paint('#c8c4bc', 'plaster')); tower.material.side = THREE.DoubleSide; tower.position.set(8, 3, -6); MT.add(tower); }
const sign = TK.board(600, 180, 4.2, (g, w, h) => { g.fillStyle = '#f4f0e6'; g.fillRect(0, 0, w, h); g.lineWidth = 14; g.strokeStyle = '#2a6a4a'; g.strokeRect(7, 7, w - 14, h - 14); TK.text(g, 'PLANTA GEOTÉRMICA', w / 2, 68, 50, '#2a6a4a'); TK.text(g, 'TÚNEL 1 · ACCESO', w / 2, 128, 34, '#4a4a4a'); }); sign.position.set(0, 4.9, -2.45); MT.add(sign);
const tunLamps = []; for (const x of [-3, 3]) { const b = L.pmesh(new THREE.SphereGeometry(.18, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffe0a0', toneMapped: false }), false); b.position.set(x, 4.2, -2.4); MT.add(b); const l = new THREE.PointLight('#ffcc80', 16, 12, 1.4); l.position.set(x, 3.8, -1.6); MT.add(l); tunLamps.push(l); }
const mtCar = X.makeCar('#ff8a2a', { stripe: '#ffffff' }); MT.add(mtCar);
const elenaLight = new THREE.SpotLight('#fff6d8', 0, 20, .35, .5, 1.2); MT.add(elenaLight); MT.add(elenaLight.target);

// =============== INSIDE THE PLANT (warm pipes, the Earth's heat) ===============
const IN = new THREE.Group();
{ const tube = L.pmesh(new THREE.CylinderGeometry(3.2, 3.2, 40, 32, 1, true).rotateX(Math.PI / 2), L.paint('#6a6058', 'rockStrata', { scale: .5 })); tube.material.side = THREE.BackSide; tube.position.set(0, 2, -10); IN.add(tube);
  const fl = L.pbox(6, .2, 40, '#4a4440', 'gravel'); fl.position.set(0, -.05, -10); IN.add(fl);
  for (const [x, y, c] of [[-2.4, 1.0, '#c86a3a'], [-2.6, 2.0, '#b8b0a0'], [2.5, 1.2, '#c86a3a'], [2.3, 2.6, '#8a9aa8']]) { const p = L.pmesh(new THREE.CylinderGeometry(.22, .22, 40, 14).rotateX(Math.PI / 2), L.paint(c, 'metal', { metal: .5, rough: .35, emissive: c === '#c86a3a' ? '#ff5a1a' : undefined, ei: c === '#c86a3a' ? .25 : 0 })); p.position.set(x, y, -10); IN.add(p); }
  const panel = L.rbox(1.6, 1.4, .3, .05, '#3a4a5a', 'metal'); panel.position.set(-1.8, 1.4, -6); panel.rotation.y = .6; IN.add(panel);
  const scr = TK.board(256, 200, 1.2, (g, w, h) => { g.fillStyle = '#0a1a10'; g.fillRect(0, 0, w, h); TK.text(g, '186 °C', w / 2, 70, 56, '#5aff8a'); TK.text(g, 'VAPOR OK', w / 2, 140, 34, '#5aff8a'); }, { glow: true }); scr.position.set(-1.62, 1.5, -5.75); scr.rotation.y = .6; IN.add(scr); }
const bulbs = []; for (let i = 0; i < 6; i++) { const b = L.pmesh(new THREE.SphereGeometry(.16, 12, 10), new THREE.MeshBasicMaterial({ color: '#3a3020', toneMapped: false }), false); b.position.set(0, 4.6, 2 - i * 4); IN.add(b); const l = new THREE.PointLight('#ffcc80', 0, 9, 1.4); l.position.set(0, 4.2, 2 - i * 4); IN.add(l); bulbs.push([b, l]); }
const inHeat = new THREE.PointLight('#ff7a3a', 8, 12, 1.4); inHeat.position.set(0, 1, -3); IN.add(inHeat);
function bulbsOn(k) { bulbs.forEach(([b, l], i) => { const on = k * (Math.sin(i * 7 + k * 40) > -.6 || k > .95 ? 1 : 0); b.material.color.set(on > .5 ? '#ffe6b0' : '#3a3020'); l.intensity = 12 * on; }); }

// =============== cast ===============
const tu = new Toon({ shirt: '#ff7a2a', pants: '#2e3c64', pattern: 'stripes', patternColor: '#ffd0a0', hair: { color: '#2a1a14', style: 'spiky' }, h: 1.64, seed: 5 });
const mama = new Toon({ shirt: '#e8608a', pants: '#5a3a6a', collar: '#ffd0dc', hair: { color: '#5a3220', style: 'bun' }, h: 1.66, seed: 21 });
const luna = new Toon({ build: 'kid', shirt: '#ffd23f', pants: '#ff6a8a', pattern: 'stripes', patternColor: '#ffffff', hair: { color: '#3a2214', style: 'bun' }, h: 1.02, seed: 31 });
const ernesto = new Toon({ build: 'stout', shirt: '#7a8a5a', pants: '#4a4038', hat: 'flatcap', hatColor: '#5a4a3a', hair: { color: '#dcdce0', style: 'side' }, beard: '#dcdce0', glasses: true, h: 1.7, seed: 12 });
const elena = new Toon({ shirt: '#ff8a1a', pants: '#2a3a5a', pattern: 'vstripes', patternColor: '#e8ff5a', hat: 'helmet', hatColor: '#ffd23f', hair: { color: '#2a1a14', style: 'bun' }, h: 1.68, seed: 41 });
const k1 = new Toon({ build: 'kid', shirt: '#3a7fd8', pants: '#2a2a30', hair: { color: '#5a3a24', style: 'bowl' }, seed: 22 });
const k2 = new Toon({ build: 'kid', shirt: '#3fb39b', pants: '#e8453c', hair: { color: '#1e1a1c', style: 'spiky' }, seed: 27 });
const k3 = new Toon({ build: 'kid', shirt: '#ff6ac0', pants: '#3a3a6a', hair: { color: '#8a4a24', style: 'bun' }, seed: 33 });
const pa1 = new Toon({ shirt: '#9a5ad8', pants: '#2a2a30', hat: 'cap', hatColor: '#e8453c', hair: { color: '#2a2024', style: 'side' }, seed: 24 });
const pa2 = new Toon({ shirt: '#5ab4ff', pants: '#4a3a30', hair: { color: '#c86a2a', style: 'bun' }, h: 1.64, seed: 26, build: 'stout' });
const cast = [tu, mama, luna, ernesto, elena, k1, k2, k3, pa1, pa2];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); c.sprite.material.color.setRGB(1, 1, 1); });
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
// hand props (drawn on the character card)
const inHand = (side, fn) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y); fn(g); g.restore(); };
const P = {
  phone: (side = 1, lit = 1) => inHand(side, g => { g.rotate(-.2); g.beginPath(); g.roundRect(-22, -62, 44, 84, 9); g.fillStyle = '#1e1b24'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); if (lit) { g.fillStyle = '#9fd8ff'; g.fillRect(-15, -54, 30, 64); } }),
  glass: (side = 1) => inHand(side, g => { g.beginPath(); g.moveTo(-20, -60); g.lineTo(20, -60); g.lineTo(15, 6); g.lineTo(-15, 6); g.closePath(); g.fillStyle = 'rgba(190,230,255,.85)'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.fillStyle = 'rgba(90,170,255,.8)'; g.fillRect(-15, -30, 30, 34); }),
  spatula: (side = 1) => inHand(side, g => { g.rotate(.4); g.fillStyle = '#8a5634'; g.fillRect(-6, -70, 12, 70); g.beginPath(); g.roundRect(-20, -110, 40, 44, 6); g.fillStyle = '#c8ccd4'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }),
  keys: (side = 1) => inHand(side, g => { g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.arc(0, -14, 16, 0, 7); g.stroke(); g.fillStyle = '#e8c040'; for (const a of [-.5, .4]) { g.save(); g.rotate(a); g.fillRect(-6, 0, 12, 46); g.strokeRect(-6, 0, 12, 46); g.restore(); } }),
  toolbox: (side = 1) => inHand(side, g => { g.beginPath(); g.roundRect(-70, 10, 140, 80, 10); g.fillStyle = '#e8453c'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(-30, 10); g.lineTo(-30, -8); g.lineTo(30, -8); g.lineTo(30, 10); g.stroke(); g.fillStyle = '#c8ccd4'; g.fillRect(-60, 40, 120, 8); }),
  ball: (side = 1) => inHand(side, g => { g.beginPath(); g.arc(0, 20, 46, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; g.lineTo(Math.cos(a) * 16, 20 + Math.sin(a) * 16); } g.fill(); }),
  torch: (side = 1) => inHand(side, g => { g.rotate(-1.2); g.beginPath(); g.roundRect(-14, -20, 28, 80, 6); g.fillStyle = '#3a3a46'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.roundRect(-20, -34, 40, 20, 4); g.fillStyle = '#fff6c8'; g.fill(); g.stroke(); }),
  mug: (side = 1) => inHand(side, g => { g.beginPath(); g.roundRect(-26, -40, 52, 56, 8); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(30, -12, 14, -1.5, 1.5); g.stroke(); g.fillStyle = '#e8453c'; g.fillRect(-26, -20, 52, 10); }),
};
const both = (...fs) => (g, J) => fs.forEach(f => f && f(g, J));

// =============== 2D helpers ===============
const NUM = '+57 300 •••• 147';
function chat(msgs, o = {}) { return (g, w, h) => {
  g.fillStyle = o.bg ?? '#eef2f8'; g.fillRect(0, 0, w, h);
  g.fillStyle = o.head ?? '#2a3a5a'; g.fillRect(0, 0, w, 150); g.beginPath(); g.arc(70, 92, 34, 0, 7); g.fillStyle = o.av ?? '#ff7a2a'; g.fill(); TK.text(g, o.ini ?? 'TÚ', 70, 94, 30, '#fff');
  TK.text(g, o.name ?? 'Mi número', 125, 76, 30, '#ffffff', { align: 'left' }); TK.text(g, o.num ?? NUM, 125, 114, 24, o.numCol ?? '#b8c8e8', { align: 'left', weight: 700 });
  let y = 200; msgs.forEach(m => { if (m.a <= 0) return; g.save(); g.globalAlpha = clamp(m.a); g.font = `800 ${m.size ?? 34}px CapFont, Inter`; const lines = m.text.split('\n'); const bw = Math.max(...lines.map(l => g.measureText(l).width)) + 50, bh = lines.length * (m.size ?? 34) * 1.25 + 30;
    const x0 = m.me ? w - 24 - bw : 24; g.fillStyle = m.col ?? (m.me ? '#d8f8c8' : '#ffffff'); g.beginPath(); g.roundRect(x0, y, bw, bh, 24); g.fill(); g.lineWidth = 4; g.strokeStyle = '#c8d0dc'; g.stroke();
    lines.forEach((l, i) => TK.text(g, l, x0 + 24, y + 34 + i * (m.size ?? 34) * 1.25, m.size ?? 34, m.fg ?? '#1a2030', { align: 'left', weight: 800 }));
    if (m.tick) { g.strokeStyle = m.tick === 2 ? '#3a8ae8' : '#8a94a8'; g.lineWidth = 5; for (let i = 0; i < (m.tick === 2 ? 2 : 1); i++) { g.beginPath(); g.moveTo(x0 + bw - 56 + i * 12, y + bh - 18); g.lineTo(x0 + bw - 48 + i * 12, y + bh - 10); g.lineTo(x0 + bw - 34 + i * 12, y + bh - 26); g.stroke(); } }
    g.restore(); y += bh + 22; });
}; }
const callScreen = (name, sub, t, ringing) => (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a2a4a'); gr.addColorStop(1, '#0a1020'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (ringing) for (let i = 0; i < 3; i++) { const q = ((t * 1.2 + i / 3) % 1); g.globalAlpha = 1 - q; g.strokeStyle = '#5ab4ff'; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, h * .32, 70 + q * 120, 0, 7); g.stroke(); } g.globalAlpha = 1;
  g.beginPath(); g.arc(w / 2, h * .32, 70, 0, 7); g.fillStyle = '#3fb39b'; g.fill(); TK.text(g, name[0], w / 2, h * .32 + 4, 70, '#fff'); TK.text(g, name, w / 2, h * .52, 52, '#ffffff'); TK.text(g, sub, w / 2, h * .6, 32, '#9ab4d8', { weight: 700 });
  g.beginPath(); g.arc(w / 2, h * .85, 50, 0, 7); g.fillStyle = '#e8263a'; g.fill(); };
// light-left HUD (top): counts down 8:20 → 0:00 between the narration's anchors
const anchors = [[SEG(5), 500], [SEG(35), 420], [SEG(48), 360], [SEG(56), 300], [SEG(64), 180], [SEG(73), 60], [SEG(76), 10], [SEG(79), 3], [SEG(80), 2], [SEG(81), 1], [SEG(82), 0]];
function lightLeft(t) { if (t <= anchors[0][0]) return 500; for (let i = 1; i < anchors.length; i++) if (t < anchors[i][0]) { const [a, va] = anchors[i - 1], [b, vb] = anchors[i]; return va + (vb - va) * (t - a) / (b - a); } return 0; }
const fmt = (s) => { s = Math.max(0, Math.ceil(s - 1e-3)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
let hudOn = true;
function hud(t) { if (!hudOn || t < SEG(5) || t > SEG(82) + .1) return; const s = lightLeft(t), low = s <= 60; const k = backOut(SEG(5), SEG(5) + .3, t);
  ctx.save(); ctx.translate(W / 2, 150); ctx.scale(k * (low ? 1 + .05 * Math.sin(t * 12) : 1), k); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
  E.roundRect(-200, -52, 400, 104, 52); ctx.fillStyle = low ? '#e8263a' : '#1a1e2e'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(-138, 0, 30, 0, 7); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(-138 + Math.cos(a) * 36, Math.sin(a) * 36); ctx.lineTo(-138 + Math.cos(a) * 46, Math.sin(a) * 46); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 6; ctx.stroke(); }
  TK.text(ctx, fmt(s), 40, 4, 72, '#ffffff'); ctx.restore(); }
// giant time card for "Siete minutos", "Seis minutos"…
function bigTime(t, t0, big, sub, col = '#ffd23f') { if (t < t0) return; const k = backOut(t0, t0 + .22, t); ctx.save(); ctx.fillStyle = 'rgba(8,10,24,.55)'; ctx.fillRect(0, 0, W, H); ctx.translate(W / 2, 760); ctx.scale(k, k); ctx.rotate(-.04);
  E.bigText(big, 0, 0, 300, { color: col }); E.bigText(sub, 0, 230, 110, { color: '#ffffff', rot: .03 }); ctx.restore(); }
function countNum(t, t0, s, col = '#ffffff', y = 640) { if (t < t0 || t > t0 + 1.05) return; const q = (t - t0); E.bigText(s, W / 2, y, 420, { scale: lerp(1.5, 1, easeOut(0, .2, q)) * (1 + .1 * q), alpha: 1 - ss(.7, 1.05, q), color: col, rot: -.04 }); }
function skySun(x, y, r, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; const gr = ctx.createRadialGradient(x, y, r * .2, x, y, r * 3.4); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(.25, 'rgba(255,220,140,.6)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = gr; ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
  ctx.globalCompositeOperation = 'source-over'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = '#fff6d0'; ctx.fill(); ctx.restore(); }
function polaroid(t, t0, x, y, rot, fade) { if (t < t0) return; const k = backOut(t0, t0 + .3, t); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; ctx.fillStyle = '#fbf6ea'; ctx.fillRect(-250, -290, 500, 580); ctx.shadowColor = 'transparent'; ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.strokeRect(-250, -290, 500, 580);
  const gr = ctx.createLinearGradient(0, -250, 0, 180); gr.addColorStop(0, '#3a8ae8'); gr.addColorStop(1, '#cfeaff'); ctx.fillStyle = gr; ctx.fillRect(-210, -250, 420, 420); ctx.save(); ctx.beginPath(); ctx.rect(-210, -250, 420, 420); ctx.clip(); skySun(40, -60, 70, 1); ctx.restore();
  ctx.fillStyle = `rgba(250,246,234,${fade})`; ctx.fillRect(-210, -250, 420, 420); X.hand(ctx, 'mediodía', 0, 230, 54, 1, '#2a2a6a'); ctx.restore(); }
function switch2d(t, t0, x, y) { if (t < t0 - .4) return; const k = backOut(t0 - .4, t0 - .15, t), down = easeOut(t0, t0 + .12, t); ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; E.roundRect(-150, -230, 300, 460, 40); ctx.fillStyle = '#f4f0e6'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  E.roundRect(-70, -150, 140, 300, 24); ctx.fillStyle = '#d8d0c0'; ctx.fill(); ctx.stroke(); ctx.save(); ctx.translate(0, lerp(-60, 60, down)); E.roundRect(-58, -70, 116, 140, 20); ctx.fillStyle = down > .5 ? '#5a5a64' : '#ffd23f'; ctx.fill(); ctx.stroke(); ctx.restore();
  TK.text(ctx, down > .5 ? 'OFF' : 'ON', 0, -190, 44, INK); ctx.restore(); }
function earthCut(t, t0, x, y, r) { if (t < t0) return; const k = backOut(t0, t0 + .3, t); ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  for (const [rr, c] of [[1, '#3a8a4a'], [.93, '#8a5a3a'], [.62, '#e8701a'], [.34, '#ffd23f']]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * rr, Math.PI * 1.15, Math.PI * 1.85); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, r, Math.PI * 1.85, Math.PI * 3.15); ctx.fillStyle = '#3a8ae8'; ctx.fill(); ctx.lineWidth = 8; ctx.stroke(); ctx.restore(); }
function cup(t, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); TK.smoke(0, -150, t, 1.6); ctx.beginPath(); ctx.moveTo(-120, -110); ctx.lineTo(120, -110); ctx.lineTo(95, 110); ctx.lineTo(-95, 110); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(135, -10, 45, -1.4, 1.4); ctx.lineWidth = 18; ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -110, 120, 22, 0, 0, 7); ctx.fillStyle = '#5a3220'; ctx.fill(); ctx.lineWidth = 8; ctx.stroke(); ctx.fillStyle = '#3a8ae8'; ctx.beginPath(); ctx.arc(0, 10, 50, 0, 7); ctx.fill(); ctx.fillStyle = '#3fa85a'; ctx.beginPath(); ctx.ellipse(-12, 0, 24, 30, .5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(0, 10, 50, 0, 7); ctx.lineWidth = 6; ctx.stroke(); ctx.restore(); }
const darkSky = (a) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#03040c'; ctx.fillRect(0, 0, W, H); ctx.restore(); };
function starsPop(t, t0, a = 1, n = 260) { if (t < t0) return; ctx.save(); for (let i = 0; i < n; i++) { E.srand(i * 17 + 3); const x = E.rr(0, W), y = E.rr(0, H * .62), d = E.rr(0, 1.6), r = E.rr(1.2, 3.6); const k = ss(t0 + d, t0 + d + .2, t); if (k <= 0) continue; ctx.globalAlpha = a * k * (.6 + .4 * Math.sin(t * 3 + i)); ctx.fillStyle = i % 9 ? '#ffffff' : '#ffe6b0'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  const band = ctx.createLinearGradient(0, H * .1, W, H * .45); band.addColorStop(0, 'rgba(150,170,255,0)'); band.addColorStop(.5, `rgba(180,190,255,${.16 * a * ss(t0 + .8, t0 + 2, t)})`); band.addColorStop(1, 'rgba(150,170,255,0)'); ctx.globalAlpha = 1; ctx.fillStyle = band; ctx.fillRect(0, 0, W, H * .65); ctx.restore(); }
const scream = (t, x, y, t0) => { if (t < t0) return; E.bigText('¡AAAH!', x + Math.sin(t * 40) * 6, y, 96, { scale: backOut(t0, t0 + .15, t), color: '#ff5a3a', rot: Math.sin(t0 * 9) * .15 }); };
const honk = (t, x, y, t0) => { if (t < t0) return; const q = (t - t0) % .9; if (q > .5) return; E.bigText('¡PIII!', x, y, 80, { scale: backOut(0, .12, q), color: '#ffd23f', rot: Math.sin(t0 * 7) * .12 }); };

// =============== environments ===============
const ENV = {
  space: { skyTop: '#02030a', skyBot: '#050714', stars: true, fog: null, hemiSky: '#6a80c0', hemiGround: '#101020', hemiI: .35, sunI: 2.8, sunColor: '#fff0d8', sunDir: [0, .26, -1], exposure: 1.0, tint: '#ffffff' },
  spaceSide: { skyTop: '#02030a', skyBot: '#050714', stars: true, fog: null, hemiSky: '#6a80c0', hemiGround: '#101020', hemiI: .45, sunI: 2.6, sunColor: '#fff0d8', sunDir: [-1, .1, .2], exposure: 1.0, tint: '#ffffff' },
  spaceCold: { skyTop: '#010208', skyBot: '#03040c', stars: true, fog: null, hemiSky: '#8aa8e0', hemiGround: '#0a0a18', hemiI: .7, sunI: 0, sunDir: [0, 1, 0], exposure: 1.0, tint: '#ffffff' },
  house: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff0d8', hemiGround: '#8a6a4a', hemiI: 1.2, sunI: 1.6, sunColor: '#fff0d0', sunDir: [-.5, .9, .9], exposure: 1.12, tint: '#fff8ee' },
  street: CT.env,
  door: { skyTop: '#2f8fe8', skyBot: '#fff0d0', fog: null, hemiSky: '#d0e6ff', hemiGround: '#9a8a70', hemiI: 1.2, sunI: 2.5, sunColor: '#fff0d0', sunDir: [-.6, 1, .8], exposure: 1.1, tint: '#fff6e8' },
  car: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#e8f0ff', hemiGround: '#4a4a54', hemiI: 1.25, sunI: 1.4, sunColor: '#fff0d0', sunDir: [.5, .9, .4], exposure: 1.15, tint: '#fff6ee' },
  carNight: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#7a8ac8', hemiGround: '#1a1a24', hemiI: .7, sunI: .3, sunColor: '#a8b8e0', sunDir: [.5, .9, .4], exposure: 1.15, tint: '#c8d0f0' },
  park: { skyTop: '#2a8ae8', skyBot: '#e8f6ff', fog: ['#dcefff', 50, 220], hemiSky: '#d8ecff', hemiGround: '#6a8a4a', hemiI: 1.25, sunI: 2.9, sunColor: '#fff2d0', sunDir: [-.5, .9, .8], exposure: 1.05, tint: '#fff8ec' },
  parkNight: { skyTop: '#01020a', skyBot: '#0a0e24', stars: true, fog: ['#05070f', 20, 120], hemiSky: '#4a5a90', hemiGround: '#0e1210', hemiI: .45, sunI: .25, sunColor: '#8a9ad8', sunDir: [.3, .9, .6], exposure: 1.15, tint: '#9aa8d8' },
  road: { skyTop: '#01020a', skyBot: '#0c1028', stars: true, fog: ['#070912', 25, 140], hemiSky: '#4a5a90', hemiGround: '#0e1010', hemiI: .5, sunI: .3, sunColor: '#8a9ad8', sunDir: [.3, .9, .6], exposure: 1.2, tint: '#b0bce8' },
  mount: { skyTop: '#01020a', skyBot: '#0c1028', stars: true, fog: ['#070912', 30, 160], hemiSky: '#5a6aa0', hemiGround: '#141414', hemiI: .55, sunI: .35, sunColor: '#8a9ad8', sunDir: [.4, .9, .7], exposure: 1.2, tint: '#c0c8ec' },
  inside: { skyTop: '#223', skyBot: '#334', fog: ['#1a1210', 6, 30], hemiSky: '#ffc890', hemiGround: '#3a2418', hemiI: .9, sunI: .5, sunColor: '#ffb070', sunDir: [.3, 1, .5], exposure: 1.15, tint: '#ffe8d0' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
const Sk = (k0, k1, set, env, update, o) => S(CUT(k0), k1 === null ? END : CUT(k1), set, env, update, o);
let lens = {}, fx = () => {};
const caReset = (sunOn = 1) => { winSky(sunOn); R.leaf.visible = true; roomSun.intensity = 10 * sunOn; sunbeam.visible = sunOn > 0; };

// ===================== SHOTS =====================
// 0 — "El Sol acaba de desaparecer." the blazing Sun over the Earth… blinks out
const t0Des = T(0, 'desaparecer');
Sk(0, 1, 'SP', 'space', (t, lt) => {
  only(SP); spaceReset(); earth.lights(1); earth.clouds.rotation.y = t * .02; earth.G.rotation.y = 2.2 + t * .03;
  const k = 1 - easeOut(t0Des + .3, t0Des + .6, t); sun.set(k * (1 + .03 * Math.sin(t * 9)) * (1 + .12 * ss(t0Des, t0Des + .3, t))); sun.face(); E.sun.intensity = 2.8 * (.25 + .75 * k);
  E.cam(v3(lerp(-2.5, 0, easeOut(0, 1.9, lt)), 5.2, lerp(17, 14, easeOut(0, 1.9, lt))), v3(0, 8.6, 0), 40, lerp(-7, -2, easeOut(0, 1.6, lt)) + shake(t, t0Des + .35, .7, .5));
  lens = { focus: 15, blur: 0, inkFar: 600 };
  fx = (t) => { TK.title(t, ['EL SOL', 'DESAPARECIÓ'], CUT(1) - .05, ['#ffffff', '#ffb02a'], 300, 120); E.flash(t > t0Des + .3 ? .8 * Math.exp(-(t - t0Des - .3) * 7) : 0, '255,230,170'); };
});
// 1 — "Y eres la única persona en la Tierra que lo sabe." you, at the table, staring at your phone; a big TÚ
Sk(1, 2, 'CA', 'house', (t, lt) => {
  only(CA, tu); caReset();
  tu.set(-1.2, 0, 1.1); tu.draw({ face: 'scared', facing: 1, look: [.3, .6], armL: [40, -60], armR: [-30, -110], extra: P.phone(1), sticker: 'sweat', stickerK: backOut(SEG(1) + .4, SEG(1) + .7, t), blink: false });
  E.cam(v3(lerp(-.4, -.8, lt / 2), 1.55, lerp(4.4, 3.4, easeOut(0, 2, lt))), v3(-1.1, 1.25, 1), 42, -3); lens = { focus: 2.6, blur: 10 };
  fx = (t) => { const tt = T(1, 'única'); if (t > tt - .1) TK.sticker('SOLO TÚ', W / 2, 330, 130, '#ffd23f', tt - .1, t, -.06); if (t > T(1, 'sabe')) F.pill('LO SABES', W / 2, 500, 70, '#e8263a', T(1, 'sabe'), t); E.vignette(.5); };
}, { hard: true });
// 2 — "Afuera el cielo sigue azul." the colonial street at noon, the Sun high, low angle
Sk(2, 3, 'CL', 'street', (t, lt) => {
  only(CL); momCar.visible = true; ball.visible = false;
  E.cam(v3(lerp(2, 0, easeOut(0, 1.5, lt)), 1.2, 8), v3(-1, 6, -8), 46, 4); lens = { focus: 20, blur: 0 };
  fx = (t) => { skySun(320, 380, 80, 1); F.pill('CIELO AZUL', W / 2, 1520, 72, '#3a8ae8', T(2, 'azul') - .1, t); };
}, { hard: true });
// 3 — "Los niños siguen jugando." two kids kicking a ball on the cobbles
Sk(3, 4, 'CL', 'street', (t, lt) => {
  only(CL, k1, k2); ball.visible = true; const ph = (t * 1.3) % 2, bx = lerp(-1.3, 1.3, ph < 1 ? ph : 2 - ph);
  ball.position.set(bx, .16 + Math.abs(Math.sin(ph * Math.PI)) * .6, 1.6); ball.rotation.z = -t * 6;
  k1.set(-1.6, 0, 1.4); k1.draw(Object.assign(E.runPose(t, 1.4), { face: 'happy', facing: 1 })); k2.set(1.6, Math.abs(Math.sin(t * 6)) * .15, 1.4); k2.draw({ face: 'grin', facing: -1, armL: [150, 10], armR: [-150, -10], legL: [20, -20], legR: [-20, -30] });
  E.cam(v3(0, 1.3, lerp(6.4, 5.6, lt)), v3(0, 1, 1.2), 44, 0); lens = { focus: 4.4, blur: 8 };
  fx = (t) => { skySun(860, 260, 50, .8); };
}, { hard: true });
// 4 — "Tu mamá te pregunta qué quieres almorzar." mom at the stove with a spatula
Sk(4, 5, 'CA', 'house', (t, lt) => {
  only(CA, mama); caReset();
  mama.set(1.6, 0, -1.4); mama.draw({ face: 'happy', facing: -1, look: [-1, 0], armL: [10, 10], armR: [-120, -30], extra: P.spatula(1), talk: talk(t, SEG(4) + .2, SEGE(4)), blink: bl(t, 2) });
  E.cam(v3(lerp(.4, .7, lt), 1.6, lerp(3.4, 2.9, lt)), v3(1.5, 1.35, -1.4), 42, 2); lens = { focus: 3.4, blur: 9 };
  fx = (t) => { TK.smoke(560, 760, t, 1); X.speech('¿QUÉ QUIERES\nALMORZAR?', W / 2 - 60, 420, 66, T(4, 'qué') - .05, t, { tail: 1 }); E.vignette(.45); };
}, { hard: true });
// 5 — "Te quedan ocho minutos y veinte segundos de luz." you by the window, the sunbeam on the floor; the clock appears
Sk(5, 6, 'CA', 'house', (t, lt) => {
  only(CA, tu); caReset();
  tu.set(-1.5, 0, -.9); tu.draw({ face: 'worried', facing: -1, look: [-.4, -1], headTilt: -6, armL: [10, 10], armR: [-20, -20], blink: bl(t, 1) });
  E.cam(v3(lerp(1.4, 1.0, lt), 1.4, lerp(3.4, 2.9, lt)), v3(-1.5, 1.7, -1.6), 44, -3); lens = { focus: 3.1, blur: 7 };
  fx = (t) => { X.rays(t, .55, 200, -60); const t8 = T(5, 'ocho'); SPK.stopwatch(W / 2 + 170, 620, 200, 500, backOut(t8 - .1, t8 + .2, t)); if (t > T(5, 'luz') - .05) F.pill('DE LUZ', W / 2 + 170, 900, 70, '#ff8a2a', T(5, 'luz') - .05, t); E.vignette(.45); };
});
// 6 — "Y la primera persona a la que se lo cuentes no te va a creer." mom laughing, waving it off
Sk(6, 7, 'CA', 'house', (t, lt) => {
  only(CA, tu, mama); caReset();
  tu.set(-.7, 0, .4); tu.draw({ face: 'worried', facing: 1, look: [1, 0], armL: [10, 10], armR: [-70, -30], talk: talk(t, SEG(6), T(6, 'cuentes') + .3) });
  mama.set(.6, 0, .2); mama.draw({ face: t > T(6, 'creer') - .3 ? 'grin' : 'smile', facing: -1, look: [-1, 0], armL: [10, 10], armR: [-140, 20], extra: P.spatula(0) });
  E.cam(v3(0, 1.5, lerp(4.0, 3.6, lt)), v3(0, 1.25, .3), 44, 0); lens = { focus: 3.6, blur: 8 };
  fx = (t) => { if (t > T(6, 'creer') - .2) { TK.stamp('NO TE VA A CREER', W / 2, 360, 92, T(6, 'creer') - .2, t, -.08); E.bigText('JAJA', W / 2 + 260, 560, 84, { scale: backOut(T(6, 'creer'), T(6, 'creer') + .2, t), color: '#ffd23f', rot: .14 }); } E.vignette(.45); };
}, { hard: true });
// 7 — "Son las doce en punto." the wall clock clicks to 12:00
Sk(7, 8, 'CA', 'house', (t, lt) => {
  only(CA); caReset(); t < T(7, 'punto') ? paintClock(11, 59) : paintClock(12, 0);
  E.cam(v3(.9, 3.45, lerp(-1.0, -1.5, lt)), v3(.9, 3.5, -2.9), 40, 2 + shake(t, T(7, 'punto'), .5, .3)); lens = { focus: 1.4, blur: 0 };
  fx = (t) => { if (t > T(7, 'doce') - .05) E.bigText('12:00', W / 2, 1520, 150, { scale: backOut(T(7, 'doce') - .05, T(7, 'doce') + .2, t), color: '#ffffff', rot: -.04 }); E.vignette(.45); };
}, { hard: true });
// 8 — "Tu celular vibra." the phone buzzes on the table
Sk(8, 9, 'CA', 'house', (t, lt) => {
  only(CA); caReset(); phoneM.position.x = .3 + Math.sin(t * 70) * .01; phoneM.rotation.y = Math.sin(t * 50) * .05;
  E.cam(v3(-1.0, 1.4, 1.2), v3(-.9, .85, .3), 40, shake(t, SEG(8), .2, .6)); lens = { focus: 1.2, blur: 12 };
  fx = (t) => { const [x, y] = TK.toScreen(-.9, .9, .3); Q.soundRings(x, y, t, 1, { col: '#ffffff', r: 200, speed: 2.4 }); TK.sticker('BZZ', x + 220, y - 240, 100, '#ffffff', SEG(8), t, .1); E.vignette(.5); };
}, { hard: true });
// 9 — "Es un mensaje, y viene de tu propio número." the chat header shows YOUR number
Sk(9, 10, 'CA', 'house', (t, lt) => {
  only(CA, tu); caReset();
  tu.set(-1.4, 0, .9); tu.draw({ face: t > T(9, 'propio') ? 'shock' : 'think', facing: 1, look: [.6, .4], armL: [10, 10], armR: [-40, -110], extra: P.phone(1), blink: false });
  E.cam(v3(-.9, 1.6, 3.2), v3(-.7, 1.3, .9), 42, -2); lens = { focus: 2.3, blur: 10 };
  fx = (t) => { const k = backOut(SEG(9), SEG(9) + .3, t); TK.phone(W - 290, 640, 400, chat([]), { rot: .05, scale: k });
    if (t > T(9, 'número') - .1) { ctx.save(); ctx.strokeStyle = '#e8263a'; ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(W - 290, 340, 210, 70, -.05, 0, 7); ctx.stroke(); ctx.restore(); TK.sticker('¡ES TU NÚMERO!', W / 2 - 60, 210, 84, '#ff5a3a', T(9, 'número') - .1, t, -.05); } E.vignette(.5); };
}, { hard: true });
// 10-14 — "Dice: «El Sol acaba de desaparecer. Busca a Luna. Toca la puerta de don Ernesto. Vayan al túnel»." the messages land one by one
Sk(10, 15, 'CA', 'house', (t, lt) => {
  only(CA); caReset();
  E.cam(v3(-1.2, 1.5, 2.6), v3(-1.1, 1.2, .5), 42, 0); lens = { focus: .6, blur: 16 };
  fx = (t) => { const a = (k) => ss(SEG(k) - .1, SEG(k) + .1, t); E.vignette(.6);
    TK.phone(W / 2, 800, 560, chat([{ text: 'El Sol acaba de\ndesaparecer.', a: a(11), size: 40 }, { text: 'Busca a Luna.', a: a(12), size: 40 }, { text: 'Toca la puerta\nde don Ernesto.', a: a(13), size: 40 }, { text: 'Vayan al túnel.', a: a(14), size: 40, col: '#fff1c8' }]), { rot: -.02, scale: backOut(SEG(10), SEG(10) + .3, t) }); };
}, { hard: true });
// 15-16 — "Y al final, sin ninguna explicación, un número: cuarenta y siete." the last bubble: 47
Sk(15, 17, 'CA', 'house', (t, lt) => {
  only(CA); caReset();
  E.cam(v3(-1.2, 1.5, 2.6), v3(-1.1, 1.2, .5), 42, 0); lens = { focus: .6, blur: 16 };
  const t47 = T(16, 'cuarenta');
  fx = (t) => { E.vignette(.6); const z = easeOut(t47 - .1, t47 + .4, t);
    TK.phone(W / 2, lerp(800, 900, z), 560, chat([{ text: 'Vayan al túnel.', a: 1, size: 40, col: '#fff1c8' }, { text: '47', a: ss(t47 - .1, t47 + .1, t), size: 150, fg: '#e8263a' }]), { rot: -.02, scale: lerp(1, 1.18, z) });
    if (t > T(15, 'explicación') - .2 && t < t47) TK.sticker('¿?', W - 170, 360, 130, '#ffd23f', T(15, 'explicación') - .2, t, .1); if (t > t47) E.flash(.35 * Math.exp(-(t - t47) * 6), '255,60,60'); };
});
// 17-18 — "Te ríes. Tiene que ser una broma." you laugh it off
Sk(17, 19, 'CA', 'house', (t, lt) => {
  only(CA, tu); caReset();
  tu.set(-1.4, 0, .9); tu.draw({ face: t < SEG(18) ? 'grin' : 'cheeky', facing: 1, look: [.3, .2], armL: [40, -60], armR: [-30, -110], extra: P.phone(1), squash: .03 * Math.abs(Math.sin(t * 16)) * (t < SEG(18) ? 1 : 0) });
  E.cam(v3(-1.0, 1.6, lerp(3.2, 2.8, lt)), v3(-1.3, 1.4, .9), 42, 3); lens = { focus: 2.1, blur: 11 };
  fx = (t) => { for (const [i, x, y] of [[0, 260, 480], [1, 820, 420]]) if (t > SEG(17) + i * .15 && t < SEG(18) + .3) E.bigText('JAJA', x, y, 92, { scale: backOut(SEG(17) + i * .15, SEG(17) + i * .15 + .2, t), color: '#ffd23f', rot: i ? .15 : -.15 }); if (t > T(18, 'broma') - .1) F.pill('¿UNA BROMA?', W / 2, 330, 76, '#9a5ad8', T(18, 'broma') - .1, t); E.vignette(.45); };
}, { hard: true });
// 19 — "Te asomas a la ventana y ahí está el Sol, brillando como siempre." at the window, golden light on your face
Sk(19, 20, 'CA', 'house', (t, lt) => {
  only(CA, tu); caReset();
  tu.set(-1.55, 0, -1.9); tu.draw({ back: t < T(19, 'sol'), face: 'think', facing: 1, look: [-.3, -1], armL: [60, -60], armR: [-60, 60] });
  const k = easeOut(0, 2.9, lt); E.cam(v3(lerp(-.6, -.9, k), lerp(1.7, 1.9, k), lerp(1.8, 1.0, k)), v3(-1.6, 2.0, -2.9), 44, -2); lens = { focus: 2.0, blur: 5 };
  fx = (t) => { X.rays(t, .5 + .2 * Math.sin(t * 2), 360, 380); if (t > T(19, 'sol')) F.pill('AHÍ ESTÁ', W / 2, 1560, 72, '#ff8a2a', T(19, 'sol'), t); E.vignette(.4); };
}, { hard: true });
// 20 — "Pero hay un problema." hard cut, you freeze
Sk(20, 21, 'CA', 'house', (t, lt) => {
  only(CA, tu); caReset();
  tu.set(-1.55, 0, -1.6); tu.draw({ face: 'frozen', facing: 1, look: [1, 0], armL: [10, 10], armR: [-10, -10], blink: false });
  E.cam(v3(-1.3, 1.55, lerp(.4, .1, lt)), v3(-1.55, 1.45, -1.6), 40, -4); lens = { focus: 1.7, blur: 14 };
  fx = (t) => { TK.stamp('UN PROBLEMA', W / 2, 360, 112, T(20, 'problema') - .15, t, -.06); E.vignette(.6); };
}, { hard: true });
// 21-22 — "Ese Sol que estás viendo es viejo. Su luz tarda 8 min 20 s en llegar a la Tierra." photons travel from the Sun to the Earth
Sk(21, 23, 'SP', 'spaceSide', (t, lt) => {
  only(SP); spaceReset(); sun.G.position.set(-48, 0, -30); sun.set(.8); sun.face(); earth.G.position.set(10, 0, 0); earth.G.scale.setScalar(.6); earth.G.rotation.y = 1 + t * .2; earth.lights(.3);
  E.cam(v3(-14, 6, 52), v3(-16, 0, -8), 44, -3); lens = { focus: 50, blur: 0, inkFar: 900 };
  fx = (t) => { const [sx, sy] = TK.toScreen(-48, 0, -30), [ex, ey] = TK.toScreen(10, 0, 0); SPK.photons(sx + 80, sy, ex - 50, ey, t, ss(SEG(22) - .3, SEG(22), t), 9);
    if (t > T(21, 'viejo') - .1) TK.stamp('VIEJO', sx, sy - 300, 130, T(21, 'viejo') - .1, t, -.1, '#ffd23f');
    const t8 = T(22, 'ocho'); SPK.stopwatch(W / 2, 1520, 170, t < t8 ? 500 : clamp(500 - (t - t8) * 90, 0, 500), backOut(t8 - .2, t8 + .1, t)); if (t > T(22, 'tierra') - .1) TK.sticker('TIERRA', ex, ey - 190, 70, '#5ab4ff', T(22, 'tierra') - .1, t, .05); };
}, { hard: true });
// 23a — "Si desapareciera ahora mismo, lo seguirías viendo en el cielo," the Sun is gone but its last light is still on the way
const t23c = T(23, 'como');
S(CUT(23), t23c - .1, 'SP', 'spaceSide', (t, lt) => {
  only(SP); spaceReset(); const tg = T(23, 'desapareciera') + .2; sun.G.position.set(-48, 0, -30); sun.set(t < tg ? .8 : 0); sun.face(); earth.G.position.set(10, 0, 0); earth.G.scale.setScalar(.6); earth.G.rotation.y = 1 + t * .2; earth.lights(.3);
  E.cam(v3(-14, 6, 52), v3(-16, 0, -8), 44, -3 + shake(t, tg, .5, .4)); lens = { focus: 50, blur: 0, inkFar: 900 };
  fx = (t) => { const [sx, sy] = TK.toScreen(-48, 0, -30), [ex, ey] = TK.toScreen(10, 0, 0); if (t > tg) { const f = clamp((t - tg) / 4.5); const x = lerp(sx + 80, ex - 50, f), y = lerp(sy, ey, f);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createLinearGradient(x - 340, 0, x, 0); gr.addColorStop(0, 'rgba(255,210,120,0)'); gr.addColorStop(1, 'rgba(255,230,160,.95)'); ctx.strokeStyle = gr; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 340, y + (sy - ey) * .0); ctx.lineTo(x, y); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.setLineDash([22, 16]); ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(sx, sy, 150, 0, 7); ctx.stroke(); ctx.restore(); F.pill('LA ÚLTIMA LUZ SIGUE VIAJANDO', W / 2, 1520, 56, '#ff8a2a', tg + .2, t); }
    E.flash(t > tg ? .5 * Math.exp(-(t - tg) * 7) : 0, '255,220,160'); };
});
// 23b — "como una foto de alguien que ya se fue." a polaroid of the noon sky, slowly fading
S(t23c - .1, CUT(24), 'CL', 'street', (t, lt) => {
  only(CL); momCar.visible = true; ball.visible = false;
  E.cam(v3(0, 1.2, 8), v3(-1, 6, -8), 46, 4); lens = { focus: 2, blur: 14 };
  fx = (t) => { ctx.save(); ctx.fillStyle = 'rgba(10,12,30,.35)'; ctx.fillRect(0, 0, W, H); ctx.restore(); polaroid(t, t23c, W / 2, 780, -.06, ss(T(23, 'fue') - .2, CUT(24), t) * .85); };
}, { hard: true });
// 24-25 — "El celular vibra otra vez: «En diez segundos, a tu mamá se le va a caer un vaso»."
Sk(24, 26, 'CA', 'house', (t, lt) => {
  only(CA, tu); caReset();
  tu.set(-1.4, 0, .9); tu.draw({ face: t > T(25, 'vaso') ? 'shock' : 'worried', facing: 1, look: [.6, .4], armL: [10, 10], armR: [-40, -110], extra: P.phone(1), blink: false });
  E.cam(v3(-.9, 1.6, 3.2), v3(-.7, 1.3, .9), 42, -2 + shake(t, SEG(24), .3, .5)); lens = { focus: 2.3, blur: 10 };
  fx = (t) => { TK.phone(W - 290, 640, 400, chat([{ text: 'Vayan al túnel.', a: 1, size: 28 }, { text: '47', a: 1, size: 60, fg: '#e8263a' }, { text: 'En 10 segundos,\na tu mamá se le\nva a caer un vaso.', a: ss(SEG(25) - .1, SEG(25) + .1, t), size: 30, col: '#fff1c8' }]), { rot: .05 + Math.sin(t * 60) * .01 * (t < SEG(25) ? 1 : 0), scale: backOut(SEG(24), SEG(24) + .3, t) });
    if (t < SEG(25)) TK.sticker('BZZ', 260, 420, 100, '#ffffff', SEG(24), t, -.1); E.vignette(.5); };
}, { hard: true });
// 26-28 — "Diez. Nueve. Ocho." mom at the sink with a glass; huge countdown numbers
Sk(26, 29, 'CA', 'house', (t, lt) => {
  only(CA, mama); caReset();
  mama.set(2.6, 0, -1.6); mama.draw({ face: 'content', facing: -1, look: [-.3, .4], armL: [10, 10], armR: [-80, -40], extra: P.glass(1), blink: bl(t, 3) });
  E.cam(v3(lerp(1.6, 2.0, lt / 3), 1.55, lerp(1.8, 1.2, lt / 3)), v3(2.5, 1.2, -1.6), 42, 3); lens = { focus: 3.0, blur: 10 };
  fx = (t) => { countNum(t, SEG(26), '10'); countNum(t, SEG(27), '9'); countNum(t, SEG(28), '8'); E.vignette(.5); };
}, { hard: true });
// 29 — "Miras hacia la cocina." over your shoulder toward the kitchen
Sk(29, 30, 'CA', 'house', (t, lt) => {
  only(CA, tu, mama); caReset();
  tu.set(-.6, 0, 1.3); tu.draw({ back: lt > .25, face: 'worried', facing: 1, armL: [10, 10], armR: [-10, -10] });
  mama.set(2.6, 0, -1.6); mama.draw({ face: 'content', facing: -1, look: [-.3, .4], armL: [10, 10], armR: [-80, -40], extra: P.glass(1) });
  E.cam(v3(-1.6, 1.7, 3.6), v3(1.4, 1.2, -1.2), 42, 0); lens = { focus: 4.6, blur: 6 };
  fx = (t) => { countNum(t, SEG(29) + .1, '7', 'rgba(255,255,255,.5)', 400); E.vignette(.5); };
}, { hard: true });
// 30-32 — "Tres. Dos. Uno." close on the glass, her hand slipping
Sk(30, 33, 'CA', 'house', (t, lt) => {
  only(CA, mama); caReset(); const slip = ss(SEG(32), SEG(32) + .6, t);
  mama.set(2.6, 0, -1.6); mama.draw({ face: 'content', facing: -1, look: [-.3, .4], armL: [10, 10], armR: [lerp(-80, -60, slip), lerp(-40, -20, slip)], extra: slip < .3 ? P.glass(1) : null });
  E.cam(v3(2.0, 1.45, lerp(-.2, -.6, lt / 3)), v3(2.4, 1.2, -1.6), 36, 5); lens = { focus: 1.4, blur: 15 };
  fx = (t) => { countNum(t, SEG(30), '3', '#ffd23f'); countNum(t, SEG(31), '2', '#ff8a2a'); countNum(t, SEG(32), '1', '#e8263a'); E.vignette(.55); };
}, { hard: true });
// 33 — "El vaso explota contra el piso." shards everywhere
Sk(33, 34, 'CA', 'house', (t, lt) => {
  only(CA, mama); caReset(); const tb = T(33, 'explota');
  mama.set(2.4, 0, -1.4); mama.draw({ face: t > tb ? 'shock' : 'content', facing: -1, look: [-.3, .8], armL: [140, 20], armR: [-140, -20], squash: t > tb ? .04 : 0 });
  E.cam(v3(1.6, .6, .6), v3(2.2, .5, -1.2), 44, shake(t, tb, 1.2, .6)); lens = { focus: 2, blur: 6 };
  fx = (t) => { X.shards(t, tb, W / 2 + 60, 1080, { n: 34, speed: 1100 }); E.flash(t > tb ? .6 * Math.exp(-(t - tb) * 8) : 0); if (t > tb) TK.stamp('¡CRASH!', W / 2, 380, 140, tb, t, -.1, '#5ab4ff'); E.vignette(.5); };
}, { hard: true });
// 34 — "Ya no te estás riendo." push in on your face
Sk(34, 35, 'CA', 'house', (t, lt) => {
  only(CA, tu); caReset();
  tu.set(-.6, 0, 1.3); tu.draw({ face: 'terror', facing: 1, look: [1, 0], armL: [10, 10], armR: [-10, -10], blink: false, sticker: 'sweat', stickerK: 1.2 });
  const k = easeOut(0, 1, lt); E.cam(v3(-.4, 1.55, lerp(3.2, 2.2, k)), v3(-.6, 1.5, 1.3), 40, 0); lens = { focus: lerp(1.9, .9, k), blur: 14 };
  fx = (t) => { E.vignette(.7); };
}, { hard: true });
// 35 — "Siete minutos."
const skyShot = (set, env, k0, big, sub, col) => Sk(k0, k0 + 1, set, env, (t, lt) => {
  only(set === 'CL' ? CL : set === 'PK' ? PK : CR); if (set === 'CL') { momCar.visible = true; ball.visible = false; }
  E.cam(v3(lerp(.6, -.6, lt), 1.2, 8), v3(-1, 6, -8), 46, 4); lens = { focus: 20, blur: 3 };
  fx = (t) => { skySun(320, 380, 80, 1); hudOn = false; bigTime(t, SEG(k0) - .05, big, sub, col); };
}, { hard: true });
skyShot('CL', 'street', 35, '7:00', 'MINUTOS');
// 36 — "«Mamá, sube al carro»." you grab her arm
Sk(36, 37, 'CA', 'house', (t, lt) => {
  only(CA, tu, mama); caReset();
  tu.set(1.0, 0, -.8); tu.draw({ face: 'determined', facing: 1, look: [1, 0], armL: [10, 10], armR: [-95, -10], talk: talk(t, SEG(36), SEGE(36)), lean: 8 });
  mama.set(2.2, 0, -1.2); mama.draw({ face: 'shock', facing: -1, look: [-1, 0], armL: [10, 10], armR: [-90, -10], extra: P.spatula(0) });
  E.cam(v3(1.6, 1.5, 2.6), v3(1.6, 1.25, -1), 44, -2); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { hudOn = true; X.speech('¡MAMÁ, SUBE\nAL CARRO!', W / 2 - 120, 400, 70, SEG(36), t, { tail: -1 }); E.vignette(.45); };
}, { hard: true });
// 37 — "«¿Qué? ¿Y el almuerzo?»."
Sk(37, 38, 'CA', 'house', (t, lt) => {
  only(CA, mama); caReset();
  mama.set(2.2, 0, -1.2); mama.draw({ face: 'think', facing: -1, look: [-1, 0], armL: [40, -60], armR: [-130, 10], extra: P.spatula(1), talk: talk(t, SEG(37), SEGE(37)) });
  E.cam(v3(1.5, 1.55, lerp(1.4, 1.1, lt)), v3(2.2, 1.45, -1.2), 40, 3); lens = { focus: 2.6, blur: 12 };
  fx = (t) => { X.speech('¿QUÉ?', W / 2 - 220, 380, 80, SEG(37), t, { tail: 1 }); X.speech('¿Y EL ALMUERZO?', W / 2 + 60, 560, 64, T(37, 'almuerzo') - .3, t, { tail: 1 }); TK.smoke(260, 900, t, 1); E.vignette(.45); };
}, { hard: true });
// 38 — "«El Sol desapareció»." you, dead serious, hard light
Sk(38, 39, 'CA', 'house', (t, lt) => {
  only(CA, tu); caReset();
  tu.set(1.0, 0, -.8); tu.draw({ face: 'stern', facing: 1, look: [1, 0], armL: [10, 10], armR: [-10, -10], talk: talk(t, SEG(38), SEGE(38)) });
  E.cam(v3(.7, 1.55, lerp(.6, .3, lt)), v3(1.0, 1.5, -.8), 38, -4); lens = { focus: 1.2, blur: 16 };
  fx = (t) => { X.speech('EL SOL\nDESAPARECIÓ', W / 2 + 120, 380, 78, SEG(38), t, { tail: -1, bg: '#ffd23f' }); E.vignette(.65); };
}, { hard: true });
// 39 — "Ella mira por la ventana." behind mom, the bright window
Sk(39, 40, 'CA', 'house', (t, lt) => {
  only(CA, mama); caReset();
  mama.set(-1.5, 0, -1.6); mama.draw({ back: true, facing: 1, armL: [10, 10], armR: [-10, -10] });
  E.cam(v3(-1.2, 1.7, lerp(.6, .2, lt)), v3(-1.6, 2.0, -2.9), 44, 0); lens = { focus: 1.8, blur: 6 };
  fx = (t) => { X.rays(t, .45, 300, 420); E.vignette(.45); };
}, { hard: true });
// 40 — "Mira el Sol." the Sun shining in the sky
Sk(40, 41, 'CL', 'street', (t, lt) => {
  only(CL); momCar.visible = true; ball.visible = false;
  E.cam(v3(0, 1.2, 8), v3(-1, 6, -8), lerp(46, 40, lt), 4); lens = { focus: 20, blur: 2 };
  fx = (t) => { skySun(320, 380, lerp(80, 95, lt), 1); X.rays(t, .5, 320, 380); };
}, { hard: true });
// 41 — "Te mira a ti." mom turns to you
Sk(41, 42, 'CA', 'house', (t, lt) => {
  only(CA, tu, mama); caReset();
  mama.set(-1.2, 0, -1.2); mama.draw({ face: 'suspicious', facing: 1, look: [1, 0], armL: [10, 10], armR: [-10, -10] });
  tu.set(.2, 0, -.6); tu.draw({ face: 'worried', facing: -1, look: [-1, 0], armL: [10, 10], armR: [-10, -10], blink: bl(t, 1) });
  E.cam(v3(-.5, 1.5, 2.8), v3(-.5, 1.3, -.9), 44, 0); lens = { focus: 3.4, blur: 8 };
  fx = (t) => E.vignette(.45);
}, { hard: true });
// 42 — "Y te pone la mano en la frente para ver si tienes fiebre." hand on your forehead; a thermometer pops up
Sk(42, 43, 'CA', 'house', (t, lt) => {
  only(CA, tu, mama); caReset();
  mama.set(-.5, 0, -1.0); mama.draw({ face: 'worried', facing: 1, look: [1, -.3], armL: [10, 10], armR: [-140, -30] });
  tu.set(.15, 0, -.8); tu.draw({ face: 'bored', facing: -1, look: [-1, 0], armL: [10, 10], armR: [-10, -10] });
  E.cam(v3(-.2, 1.6, lerp(2.2, 1.9, lt)), v3(-.2, 1.45, -.9), 42, 2); lens = { focus: 2.8, blur: 10 };
  fx = (t) => { const tf = T(42, 'fiebre'); SPK.thermo(W - 180, 800, 420, ss(tf - .3, tf + .4, t) * .45, '36.5°', backOut(tf - .4, tf - .1, t)); E.vignette(.45); };
}, { hard: true });
// 43 — "Entonces entiendes algo terrible." slow push into your face, the room darkens
Sk(43, 44, 'CA', 'house', (t, lt) => {
  only(CA, tu); caReset();
  tu.set(.15, 0, -.8); tu.draw({ face: 'scared', facing: 1, look: [.4, .3], armL: [10, 10], armR: [-10, -10], blink: false });
  E.cam(v3(.3, 1.55, lerp(1.6, .9, easeOut(0, 1.4, lt))), v3(.15, 1.5, -.8), 40, -5); lens = { focus: 1.4, blur: 16 };
  fx = (t) => { E.vignette(.8); if (t > T(43, 'terrible') - .1) TK.stamp('TERRIBLE', W / 2, 360, 120, T(43, 'terrible') - .1, t, -.08); };
}, { hard: true });
// 44 — "Nadie te va a creer, porque la prueba de que mientes está brillando en el cielo." neighbours strolling under the sun; arrow: LA PRUEBA
Sk(44, 45, 'CL', 'street', (t, lt) => {
  only(CL, pa1, pa2, k1); momCar.visible = true; ball.visible = false;
  pa1.set(lerp(-3, -1.5, lt / 3), 0, 1.0); pa1.draw(Object.assign(E.walkPose(t, 1), { face: 'happy', facing: 1 })); pa2.set(lerp(2.6, 1.4, lt / 3), 0, .6); pa2.draw(Object.assign(E.walkPose(t + .4, 1), { face: 'content', facing: -1 })); k1.set(0, Math.abs(Math.sin(t * 5)) * .2, 1.6); k1.draw({ face: 'happy', facing: 1, armL: [150, 10], armR: [-150, -10] });
  E.cam(v3(0, 1.0, 7.2), v3(0, 2.6, 0), 46, 0); lens = { focus: 6.4, blur: 4 };
  fx = (t) => { skySun(800, 330, 75, 1); const tp = T(44, 'prueba'); if (t > tp - .1) { SPK.arrow2d(440, 560, 700, 400, '#ff5a3a', ss(tp - .1, tp + .2, t)); TK.sticker('LA PRUEBA', 380, 640, 96, '#ffd23f', tp - .1, t, -.06); } if (t > SEG(44) - .05 && t < tp) TK.stamp('NADIE TE VA A CREER', W / 2, 330, 80, SEG(44), t, -.05); };
}, { hard: true });
// 45 — "Así que dejas de explicar y dices lo único que funciona:" you take a breath, determined
Sk(45, 46, 'CA', 'house', (t, lt) => {
  only(CA, tu, mama); caReset();
  tu.set(.15, 0, -.8); tu.draw({ face: t > T(45, 'funciona') - .3 ? 'determined' : 'think', facing: -1, look: [-1, 0], armL: [10, 10], armR: [-10, -10] });
  mama.set(-1.0, 0, -1.1); mama.draw({ face: 'suspicious', facing: 1, look: [1, 0], armL: [40, -110], armR: [-40, 110] });
  E.cam(v3(.9, 1.5, 2.4), v3(-.3, 1.3, -.9), 42, -2); lens = { focus: 2.4, blur: 9 };
  fx = (t) => { if (t > T(45, 'único') - .1) F.pill('LO ÚNICO QUE FUNCIONA', W / 2, 330, 64, '#3fb39b', T(45, 'único') - .1, t); E.vignette(.45); };
}, { hard: true });
// 46 — "«Es Luna. Tenemos que ir por ella»." you say it; a photo of Luna pops up
Sk(46, 47, 'CA', 'house', (t, lt) => {
  only(CA, tu); caReset();
  tu.set(.15, 0, -.8); tu.draw({ face: 'determined', facing: -1, look: [-1, 0], armL: [10, 10], armR: [-90, 10], talk: talk(t, SEG(46), SEGE(46)) });
  E.cam(v3(-.2, 1.55, lerp(1.7, 1.4, lt)), v3(.1, 1.45, -.8), 40, 2); lens = { focus: 2.0, blur: 13 };
  fx = (t) => { X.speech('ES LUNA.\nTENEMOS QUE\nIR POR ELLA', W / 2 - 150, 430, 64, SEG(46), t, { tail: 1 });
    if (t > T(46, 'luna')) { const k = backOut(T(46, 'luna'), T(46, 'luna') + .3, t); ctx.save(); ctx.translate(W - 200, 860); ctx.rotate(.08); ctx.scale(k, k); ctx.fillStyle = '#fbf6ea'; ctx.fillRect(-130, -150, 260, 300); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.strokeRect(-130, -150, 260, 300); ctx.fillStyle = '#ffe8a0'; ctx.fillRect(-110, -130, 220, 210); luna.draw({ face: 'happy' }); ctx.drawImage(luna.c, -110, -150, 220, 360 * .9); X.hand(ctx, 'Luna', 0, 120, 46, 1, '#a8283a'); ctx.restore(); } E.vignette(.45); };
}, { hard: true });
// 47 — "Tu mamá agarra las llaves sin preguntar nada más." keys snatched off the hook
Sk(47, 48, 'CA', 'house', (t, lt) => {
  only(CA, mama); caReset(); const tl = T(47, 'llaves');
  mama.set(3.4, 0, .6); mama.draw({ face: 'determined', facing: 1, look: [1, 0], armL: [10, 10], armR: t > tl ? [-150, -20] : [-30, -30], extra: t > tl ? P.keys(1) : null, lean: 6 });
  E.cam(v3(2.4, 1.5, 3.2), v3(3.5, 1.3, .6), 42, -3); lens = { focus: 2.8, blur: 9 };
  fx = (t) => { if (t > tl) TK.sticker('¡CLINK!', W / 2 + 200, 520, 90, '#ffd23f', tl, t, .1); if (t > T(47, 'nada') - .1) F.pill('SIN PREGUNTAR', W / 2, 330, 72, '#e8608a', T(47, 'nada') - .1, t); E.vignette(.45); };
}, { hard: true });
// 48 — "Seis minutos."
skyShot('CL', 'street', 48, '6:00', 'MINUTOS');
// 49 — "Antes de subir, golpeas la puerta de don Ernesto, el vecino gruñón que nunca te devolvió el balón."
const tDon = T(49, 'don'), tGru = T(49, 'gruñón'), tBal = T(49, 'balón');
Sk(49, 50, 'FR', 'door', (t, lt) => {
  only(FR, tu, ernesto); hudOn = true; const open = easeOut(tGru - .3, tGru + .2, t); efLeaf.rotation.y = -open * 1.6;
  tu.set(-1.3, 0, .6); tu.draw({ face: 'determined', facing: 1, look: [1, 0], armL: [10, 10], armR: t < tGru - .3 ? [-100 + 25 * Math.abs(Math.sin(t * 14)), -60] : [-10, -10], back: false });
  ernesto.group.visible = open > .3; ernesto.set(.2, 0, -.6); ernesto.draw({ face: 'stern', facing: -1, look: [-1, 0], armL: [30, 30], armR: [-40, -60], extra: t > tBal - .2 ? P.ball(1) : null, sticker: 'vein', stickerK: open });
  E.cam(v3(lerp(-.2, -.5, lt / 5), 1.6, lerp(5.2, 4.6, lt / 5)), v3(-.4, 1.4, -.3), 44, 0); lens = { focus: 4.6, blur: 6 };
  fx = (t) => { for (const i of [0, 1, 2]) { const tk = SEG(49) + .3 + i * .35; if (t > tk && t < tk + .4) E.bigText('¡TOC!', W / 2 + 120 + i * 60, 480 - i * 70, 96, { scale: backOut(tk, tk + .12, t), color: '#ffffff', rot: .1 }); }
    if (t > tDon - .1 && t < tGru) F.pill('DON ERNESTO', W / 2, 330, 80, '#3a8a5a', tDon - .1, t); if (t > tGru) F.pill('EL VECINO GRUÑÓN', W / 2, 330, 72, '#7a3a2a', tGru, t);
    if (t > tBal - .2) { const [x, y] = TK.toScreen(.5, 1.1, -.6); TK.sticker('¡MI BALÓN!', x + 40, y - 330, 76, '#ff5a3a', tBal - .1, t, .08); } E.vignette(.4); };
}, { hard: true });
// 50 — "No sabes por qué está en el mensaje." you shrug
Sk(50, 51, 'FR', 'door', (t, lt) => {
  only(FR, tu, ernesto); efLeaf.rotation.y = -1.6;
  tu.set(-1.3, 0, .6); tu.draw({ face: 'think', facing: 1, look: [1, .2], armL: [80, -100], armR: [-80, 100] }); ernesto.set(.2, 0, -.6); ernesto.draw({ face: 'stern', facing: -1, look: [-1, 0], armL: [30, 30], armR: [-40, -60], extra: P.ball(1) });
  E.cam(v3(-1.6, 1.6, 3.0), v3(-1.1, 1.4, .3), 42, -2); lens = { focus: 2.6, blur: 9 };
  fx = (t) => { TK.sticker('?', W / 2 - 220, 480, 130, '#ffd23f', SEG(50) + .1, t, -.1); TK.sticker('?', W / 2 + 230, 420, 100, '#ffffff', SEG(50) + .35, t, .12); E.vignette(.45); };
}, { hard: true });
// 51-53 — "«Necesito que venga conmigo». «¿Para qué?». «No tengo idea»."
Sk(51, 54, 'FR', 'door', (t, lt) => {
  only(FR, tu, ernesto); efLeaf.rotation.y = -1.6; const a = t < SEG(52), b = t >= SEG(52) && t < SEG(53);
  tu.set(-.75, 0, .2); tu.draw({ face: t >= SEG(53) ? 'cheeky' : 'determined', facing: 1, look: [1, 0], armL: t >= SEG(53) ? [80, -100] : [10, 10], armR: t >= SEG(53) ? [-80, 100] : [-60, 0], talk: talk(t, SEG(51), SEGE(51)) + talk(t, SEG(53), SEGE(53)) });
  ernesto.set(.55, 0, -.4); ernesto.draw({ face: b ? 'suspicious' : 'stern', facing: -1, look: [-1, 0], armL: [30, 30], armR: [-40, -60], extra: P.ball(1), talk: talk(t, SEG(52), SEGE(52) + .1) });
  E.cam(v3(0, 1.55, lerp(3.0, 2.7, lt / 3)), v3(-.1, 1.35, -.1), 44, 0); lens = { focus: 2.9, blur: 9 };
  fx = (t) => { if (a) X.speech('NECESITO QUE\nVENGA CONMIGO', W / 2 - 120, 420, 62, SEG(51), t, { tail: -1 }); if (b) X.speech('¿PARA QUÉ?', W / 2 + 160, 420, 76, SEG(52), t, { tail: 1 }); if (t >= SEG(53)) X.speech('NO TENGO IDEA', W / 2 - 120, 420, 70, SEG(53), t, { tail: -1 }); E.vignette(.45); };
}, { hard: true });
// 54 — "Don Ernesto te mira, agarra su caja de herramientas y dice:"
Sk(54, 55, 'FR', 'door', (t, lt) => {
  only(FR, ernesto); efLeaf.rotation.y = -1.6; const tc = T(54, 'caja');
  ernesto.set(.2, 0, -.6); ernesto.draw({ face: 'suspicious', facing: -1, look: [-1, 0], armL: t > tc ? [20, 20] : [30, 30], armR: t > tc ? [-15, -10] : [-40, -60], extra: t > tc ? P.toolbox(1) : P.ball(1), lean: t > tc - .3 && t < tc + .2 ? 12 : 0 });
  E.cam(v3(-.3, 1.55, lerp(2.4, 2.0, lt / 2.7)), v3(.2, 1.3, -.6), 42, 3); lens = { focus: 2.5, blur: 12 };
  fx = (t) => { if (t > tc) F.pill('CAJA DE HERRAMIENTAS', W / 2, 330, 62, '#e8453c', tc, t); E.vignette(.45); };
}, { hard: true });
// 55 — "«Es lo más honesto que me han dicho en años»." the grump almost smiles
Sk(55, 56, 'FR', 'door', (t, lt) => {
  only(FR, ernesto); efLeaf.rotation.y = -1.6;
  ernesto.set(.2, 0, -.6); ernesto.draw({ face: t > T(55, 'años') - .2 ? 'smug' : 'stern', facing: -1, look: [-1, 0], armL: [20, 20], armR: [-15, -10], extra: P.toolbox(1), talk: talk(t, SEG(55), SEGE(55)) });
  E.cam(v3(-.1, 1.6, lerp(1.6, 1.35, lt)), v3(.2, 1.5, -.6), 40, -2); lens = { focus: 2.0, blur: 14 };
  fx = (t) => { X.speech('ES LO MÁS HONESTO\nQUE ME HAN DICHO\nEN AÑOS', W / 2 - 60, 420, 58, SEG(55), t, { tail: 1 }); E.vignette(.45); };
}, { hard: true });
// 56 — "Cinco minutos."
skyShot('CL', 'street', 56, '5:00', 'MINUTOS', '#ff8a2a');
// 57 — "Mientras tu mamá maneja, llamas a Nico, tu mejor amigo." inside the car
Sk(57, 58, 'CR', 'car', (t, lt) => {
  only(CR, tu, ernesto); paintCarWin(t, false); hudOn = true; frontSeats.forEach(m => m.visible = false);
  tu.set(.55, .25, -1.15); tu.draw({ face: 'worried', facing: -1, look: [-.4, .4], armL: [10, 10], armR: [-40, -120], extra: P.phone(1), bob: .04 * Math.sin(t * 9) });
  ernesto.set(-.55, .25, -1.25); ernesto.draw({ face: 'stern', facing: 1, armL: [30, 40], armR: [-30, -40], extra: P.toolbox(1), bob: .04 * Math.sin(t * 9 + 1) });
  E.cam(v3(.1, 1.55, 1.3), v3(0, 1.25, -1.2), 50, shake(t, SEG(57), .05, 9)); lens = { focus: 2.9, blur: 5 };
  fx = (t) => { TK.phone(W - 250, 560, 340, callScreen('NICO', 'Llamando…', t, true), { rot: .05, scale: backOut(T(57, 'nico') - .2, T(57, 'nico') + .1, t) }); if (t > T(57, 'mejor') - .1) F.pill('TU MEJOR AMIGO', W / 2 - 100, 330, 64, '#3fb39b', T(57, 'mejor') - .1, t); E.vignette(.45); };
}, { hard: true });
// 58-61 — "Suena una vez. Dos. Tres. Buzón de voz." ring… ring… ring… voicemail
Sk(58, 62, 'CR', 'car', (t, lt) => {
  only(CR, tu); paintCarWin(t, false); frontSeats.forEach(m => m.visible = false);
  tu.set(.55, .25, -1.15); tu.draw({ face: t > SEG(61) ? 'sad' : 'worried', facing: -1, look: [-.4, .4], armL: [10, 10], armR: [-40, -130], extra: P.phone(1), bob: .04 * Math.sin(t * 9) });
  E.cam(v3(.35, 1.5, lerp(.5, .2, lt / 4)), v3(.5, 1.4, -1.15), 40, 2); lens = { focus: 1.4, blur: 14 };
  fx = (t) => { const vm = t > SEG(61); TK.phone(W - 270, 700, 400, callScreen('NICO', vm ? 'Buzón de voz' : 'Sonando…', t, !vm), { rot: .04 });
    for (const [k, s] of [[58, 'RING'], [59, 'RING'], [60, 'RING']]) if (t > SEG(k) && t < SEG(k) + .7) E.bigText(s, 300, 520 + (k - 58) * 140, 90, { scale: backOut(SEG(k), SEG(k) + .15, t), color: '#5ab4ff', rot: -.1 });
    if (vm) TK.stamp('BUZÓN DE VOZ', W / 2, 330, 84, SEG(61), t, -.06, '#e8263a'); E.vignette(.5); };
}, { hard: true });
// 62-63 — "Le escribes: «Llámame, es urgente». El mensaje queda sin leer."
Sk(62, 64, 'CR', 'car', (t, lt) => {
  only(CR, tu); paintCarWin(t, false); frontSeats.forEach(m => m.visible = false);
  tu.set(.55, .25, -1.15); tu.draw({ face: t > SEG(63) ? 'sad' : 'determined', facing: -1, look: [-.4, .5], armL: [40, -80], armR: [-40, -120], extra: P.phone(1), bob: .04 * Math.sin(t * 9) });
  E.cam(v3(.35, 1.5, .4), v3(.5, 1.4, -1.15), 40, -2); lens = { focus: 1.5, blur: 14 };
  fx = (t) => { const typed = 'Llámame, es urgente'; const n = Math.floor(clamp((t - T(62, 'llámame') + .1) / .9) * typed.length);
    TK.phone(W / 2, 760, 500, chat([{ text: n > 0 ? typed.slice(0, n) : '…', a: ss(SEG(62), SEG(62) + .2, t), me: true, size: 36, tick: t > SEG(63) ? 1 : 0 }], { name: 'Nico', ini: 'N', av: '#3fb39b', num: 'en línea hace 2 h' }), { rot: -.03, scale: backOut(SEG(62), SEG(62) + .3, t) });
    if (t > T(63, 'leer') - .2) TK.stamp('SIN LEER', W / 2, 330, 110, T(63, 'leer') - .2, t, -.08); E.vignette(.5); };
}, { hard: true });
// 64 — "Tres minutos."
skyShot('CL', 'street', 64, '3:00', 'MINUTOS', '#ff8a2a');
// 65 — "Llegas al parque." the car brakes by the park
Sk(65, 66, 'PK', 'park', (t, lt) => {
  only(PK); hudOn = true; paintKioskWin(t, true); balloons.forEach(({ b, y, ph }) => b.position.y = y + Math.sin(t * 1.5 + ph) * .12);
  E.cam(v3(lerp(-6, -3, easeOut(0, 1.2, lt)), 3.2, 12), v3(0, 1.5, -1), 46, -3); lens = { focus: 12, blur: 2 };
  fx = (t) => { F.pill('EL PARQUE', W / 2, 330, 84, '#3fb39b', SEG(65), t); };
}, { hard: true });
// 66 — "Hay cien niños corriendo, globos y música."
Sk(66, 67, 'PK', 'park', (t, lt) => {
  only(PK, k1, k2, k3); paintKioskWin(t, true); balloons.forEach(({ b, y, ph }) => b.position.y = y + Math.sin(t * 1.5 + ph) * .12);
  k1.set(lerp(-3, 1, (t * .3) % 1), 0, 2.2); k1.draw(Object.assign(E.runPose(t, 1.6), { face: 'happy', facing: 1 })); k2.set(lerp(2, -2, (t * .35) % 1), 0, 1.6); k2.draw(Object.assign(E.runPose(t + .3, 1.6), { face: 'grin', facing: -1 })); k3.set(-.4, Math.abs(Math.sin(t * 6)) * .2, 2.6); k3.draw({ face: 'happy', facing: 1, armL: [150, 10], armR: [-150, -10] });
  E.cam(v3(0, 1.6, lerp(8, 7.2, lt)), v3(0, 1.5, 0), 46, 2); lens = { focus: 5.6, blur: 5 };
  fx = (t) => { if (t > T(66, 'cien') - .1) TK.sticker('100 NIÑOS', W / 2, 330, 104, '#ffd23f', T(66, 'cien') - .1, t, -.05); if (t > T(66, 'música') - .2) HK.notes(W - 220, 900, t, T(66, 'música') - .2, 1, 6); };
}, { hard: true });
// 67 — "Es el último día soleado de la historia, y todos se están quejando del calor."
Sk(67, 68, 'PK', 'park', (t, lt) => {
  only(PK, pa1, pa2); paintKioskWin(t, true);
  pa1.set(-.7, 0, 2.2); pa1.draw({ face: 'puffed', facing: 1, look: [.5, -.5], armL: [10, 10], armR: [-140 + Math.sin(t * 20) * 20, -60], sticker: 'sweat', stickerK: 1 });
  pa2.set(.7, 0, 2.0); pa2.draw({ face: 'bored', facing: -1, look: [-.2, -1], armL: [150, -60], armR: [-10, -10], sticker: 'sweat', stickerK: 1, talk: talk(t, T(67, 'quejando') - .2, SEGE(67)) });
  E.cam(v3(0, 1.4, lerp(5.6, 5.0, lt)), v3(0, 1.4, 2), 42, 0); lens = { focus: 3.4, blur: 9 };
  fx = (t) => { skySun(860, 260, 60, 1); const tu0 = T(67, 'último'); if (t > tu0 - .1) TK.stamp('EL ÚLTIMO DÍA SOLEADO', W / 2, 360, 72, tu0 - .1, t, -.06, '#ff8a2a'); if (t > T(67, 'calor') - .3) X.speech('¡QUÉ CALOR!', W / 2 + 140, 560, 66, T(67, 'calor') - .3, t, { tail: -1 }); };
}, { hard: true });
// 68 — "Ves a Luna, tu hermanita, en lo más alto del tobogán."
Sk(68, 69, 'PK', 'park', (t, lt) => {
  only(PK, luna); paintKioskWin(t, true); balloons.forEach(({ b, y, ph }) => b.position.y = y + Math.sin(t * 1.5 + ph) * .12);
  luna.set(1.6, 2.66, -1.4, 2.66); luna.draw({ face: 'happy', facing: -1, armL: [10, 10], armR: [-150, 25 + Math.sin(t * 9) * 20] });
  const k = easeOut(0, 2.6, lt); E.cam(v3(lerp(-1, .4, k), lerp(1.5, 2.6, k), lerp(9, 6.0, k)), v3(1.6, lerp(2.2, 3.2, k), -1.4), 44, 2); lens = { focus: lerp(8.4, 5.6, k), blur: 6 };
  fx = (t) => { if (t > T(68, 'luna') - .05) F.pill('LUNA', W / 2, 330, 90, '#ff6a8a', T(68, 'luna') - .05, t); if (t > T(68, 'hermanita') - .1) F.pill('TU HERMANITA', W / 2, 470, 62, '#ffd23f', T(68, 'hermanita') - .1, t, INK); };
}, { hard: true });
// 69 — "«¡Cinco minutos más!», grita."
Sk(69, 70, 'PK', 'park', (t, lt) => {
  only(PK, luna);
  luna.set(1.6, 2.66, -1.4, 2.66); luna.draw({ face: 'cheeky', facing: -1, look: [-.5, .4], armL: [150, 10], armR: [-90, 0], talk: talk(t, SEG(69), T(69, 'grita') - .1) });
  E.cam(v3(.9, 3.4, lerp(1.9, 1.5, lt)), v3(1.6, 3.4, -1.4), 40, -3); lens = { focus: 1.9, blur: 14 };
  fx = (t) => { X.speech('¡CINCO\nMINUTOS MÁS!', W / 2 - 80, 380, 74, SEG(69), t, { tail: 1, bg: '#ffe8f0' }); };
}, { hard: true });
// 70 — "No tienes cinco minutos más." you look up at the light-clock: it's red
Sk(70, 71, 'PK', 'park', (t, lt) => {
  only(PK, tu);
  tu.set(.2, 0, 2.2); tu.draw({ face: 'terror', facing: 1, look: [.4, -1], headTilt: -6, armL: [10, 10], armR: [-10, -10], blink: false, sticker: 'sweat', stickerK: 1.1 });
  E.cam(v3(-.3, 1.2, lerp(4.0, 3.4, lt)), v3(.2, 1.6, 2.2), 42, -3); lens = { focus: 1.8, blur: 12 };
  fx = (t) => { TK.stamp('NO HAY TIEMPO', W / 2, 360, 100, T(70, 'tienes') - .1, t, -.07); };
}, { hard: true });
// 71 — "Subes, la cargas y corres." up the ladder, Luna in your arms, running
Sk(71, 72, 'PK', 'park', (t, lt) => {
  only(PK, tu, luna); const tc = T(71, 'cargas'), tr = T(71, 'corres');
  if (t < tc) { const up = easeOut(SEG(71), tc, t); tu.set(1.6, up * 1.6, -2.15, 0); tu.draw({ back: true, facing: 1, armL: [150 + Math.sin(t * 16) * 20, 0], armR: [-150 - Math.sin(t * 16) * 20, 0], legL: [40 * Math.sin(t * 16), -40], legR: [-40 * Math.sin(t * 16), -40] }); luna.set(1.6, 2.66, -1.4, 2.66); luna.draw({ face: 'shock', facing: -1, armL: [10, 10], armR: [-10, -10] });
    E.cam(v3(-1.5, 2.2, 3.4), v3(1.4, 2, -1.6), 44, 4); }
  else { const r = easeOut(tr - .2, CUT(72), t); const x = lerp(1.0, -3.5, r); tu.set(x, 0, 2.6); tu.draw(Object.assign(r > .02 ? E.runPose(t, 2.2) : { armL: [60, 90], armR: [-60, -90] }, { face: 'determined', facing: -1, armL: [70, 100], armR: [-70, -100] })); luna.set(x - .12, .78, 2.65, 0); luna.draw({ face: 'shock', facing: -1, armL: [40, 20], armR: [-120, 30], legL: [70, -40], legR: [60, -40] });
    E.cam(v3(x * .6, 1.4, 7.0), v3(x * .8, 1.2, 2.6), 44, 0); }
  lens = { focus: 4.2, blur: 6 };
  fx = (t) => { if (t > SEG(71)) TK.sticker('SUBES', 260, 400, 80, '#ffffff', SEG(71), t, -.1); if (t > tc) TK.sticker('LA CARGAS', W / 2, 330, 80, '#ffd23f', tc, t, .05); if (t > tr) E.speedLines(t, .35); };
}, { hard: true });
// 72 — "Todo el parque te mira como si estuvieras loco." heads turn, question marks
Sk(72, 73, 'PK', 'park', (t, lt) => {
  only(PK, pa1, pa2, k1, k2); paintKioskWin(t, true);
  pa1.set(-1.4, 0, 1.4); pa1.draw({ face: 'suspicious', facing: 1, look: [1, 0], armL: [10, 10], armR: [-10, -10] }); pa2.set(1.4, 0, 1.2); pa2.draw({ face: 'shock', facing: -1, look: [-1, 0], armL: [60, -100], armR: [-10, -10] });
  k1.set(-.4, 0, 2.0); k1.draw({ face: 'think', facing: 1, look: [.5, 0] }); k2.set(.5, 0, 2.2); k2.draw({ face: 'bored', facing: -1, look: [-.6, 0] });
  E.cam(v3(0, 1.4, lerp(6.2, 5.6, lt)), v3(0, 1.2, 1.4), 44, 0); lens = { focus: 4.6, blur: 7 };
  fx = (t) => { TK.sticker('¿?', 300, 560, 110, '#ffffff', SEG(72) + .1, t, -.1); TK.sticker('¿?', W - 280, 520, 110, '#ffd23f', SEG(72) + .3, t, .1); if (t > T(72, 'loco') - .1) TK.stamp('¿ESTÁ LOCO?', W / 2, 330, 96, T(72, 'loco') - .1, t, -.06, '#9a5ad8'); };
}, { hard: true });
// 73 — "Un minuto."
skyShot('PK', 'park', 73, '1:00', 'MINUTO', '#e8263a');
// 74-75 — "Luna señala el cielo. «¿Por qué lloras, si está bonito?»."
Sk(74, 76, 'PK', 'park', (t, lt) => {
  only(PK, tu, luna); hudOn = true; paintKioskWin(t, true);
  tu.set(-.5, 0, 2.2); tu.draw({ face: t > SEG(75) ? 'crying' : 'sad', facing: 1, look: [.3, -.4], armL: [70, 100], armR: [-70, -100], sticker: 'tear', stickerK: ss(SEG(75) - .3, SEG(75), t) * 1.2 });
  luna.set(-.38, .78, 2.25, 0); luna.draw({ face: t > SEG(75) ? 'think' : 'happy', facing: 1, look: [.5, -1], armL: [40, 20], armR: t > SEG(75) ? [-40, -60] : [-160, 10], legL: [70, -40], legR: [60, -40], talk: talk(t, SEG(75), SEGE(75)) });
  E.cam(v3(.4, 1.6, lerp(3.4, 3.0, lt / 2.6)), v3(-.4, 1.5, 2.2), 42, 2); lens = { focus: 1.4, blur: 12 };
  fx = (t) => { skySun(900, 230, 60, 1); if (t > T(74, 'cielo') - .1 && t < SEG(75)) SPK.arrow2d(560, 520, 840, 280, '#ffd23f', 1); X.speech('¿POR QUÉ LLORAS,\nSI ESTÁ BONITO?', W / 2 + 40, 400, 60, SEG(75), t, { tail: -1, bg: '#ffe8f0' }); };
}, { hard: true });
// 76 — "Diez segundos."
skyShot('PK', 'park', 76, '0:10', 'SEGUNDOS', '#e8263a');
// 77 — "Miras el Sol por el reflejo de una ventana." the kiosk window: the Sun mirrored in the glass
Sk(77, 78, 'PK', 'park', (t, lt) => {
  only(PK, tu, luna); hudOn = true; paintKioskWin(t, true);
  tu.set(-2.6, 0, 3.4); tu.draw({ back: true, facing: -1, armL: [70, 100], armR: [-70, -100] }); luna.set(-2.48, .78, 3.45, 0); luna.draw({ back: true, facing: -1, legL: [70, -40], legR: [60, -40] });
  E.cam(v3(lerp(-1.8, -2.2, lt), 1.7, lerp(6.4, 5.8, lt)), v3(-3.3, 1.5, 1.2), 42, -2); lens = { focus: 4.0, blur: 4 };
  fx = (t) => { if (t > T(77, 'reflejo') - .1) F.pill('EL REFLEJO', W / 2, 330, 80, '#ff8a2a', T(77, 'reflejo') - .1, t); };
}, { hard: true });
// 78-81 — "Quieres recordar ese color. Tres. Dos. Uno." close on the reflection, warm, then the countdown
Sk(78, 82, 'PK', 'park', (t, lt) => {
  only(PK); paintKioskWin(t, true);
  E.cam(v3(-3.2, 1.45, lerp(2.6, 2.1, lt / 4)), v3(-3.25, 1.5, 1.22), 40, -2); lens = { focus: 1.2, blur: 0 };
  fx = (t) => { ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = 'rgba(255,150,60,.25)'; ctx.fillRect(0, 0, W, H); ctx.restore(); if (t < SEG(79)) X.hand(ctx, 'ese color…', W / 2, 1520, 90, clamp((t - SEG(78)) / .8), '#fff6d0');
    countNum(t, SEG(79), '3', '#ffffff', 1450); countNum(t, SEG(80), '2', '#ffd23f', 1450); countNum(t, SEG(81), '1', '#e8263a', 1450); E.vignette(.55); };
}, { hard: true });
// 82 — "Se apaga." the window goes black; the whole park is night. Silence
Sk(82, 83, 'PK', 'parkNight', (t, lt) => {
  only(PK, tu, luna); paintKioskWin(t, false); hudOn = false;
  tu.set(-2.6, 0, 3.4); tu.draw({ back: true, facing: -1, armL: [70, 100], armR: [-70, -100] }); luna.set(-2.48, .78, 3.45, 0); luna.draw({ back: true, facing: -1, legL: [70, -40], legR: [60, -40] });
  E.cam(v3(-2.0, 1.7, 6.0), v3(-3.3, 1.5, 1.2), 42, -2); lens = { focus: 4.0, blur: 4 };
  fx = (t) => { E.flash(.9 * Math.exp(-(t - SEG(82)) * 10)); if (t > T(82, 'apaga') - .05) E.bigText('SE APAGA', W / 2, 360, 140, { scale: backOut(T(82, 'apaga') - .05, T(82, 'apaga') + .15, t), color: '#ffffff' }); E.vignette(.7); };
}, { hard: true });
// 83-84 — "No es un atardecer. No es un eclipse." two icons, both crossed out, over the dark park
Sk(83, 85, 'PK', 'parkNight', (t, lt) => {
  only(PK); paintKioskWin(t, false);
  E.cam(v3(0, 1.4, 9), v3(0, 4, -6), 46, 0); lens = { focus: 2, blur: 12 };
  fx = (t) => { const ic = (x, y, t0, kind) => { if (t < t0) return; const k = backOut(t0, t0 + .25, t); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 160, 0, 7); ctx.fillStyle = kind ? '#0a0c20' : '#ff8a4a'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
      if (kind) { ctx.beginPath(); ctx.arc(0, 0, 90, 0, 7); ctx.fillStyle = '#ffe6a0'; ctx.fill(); ctx.beginPath(); ctx.arc(26, -8, 84, 0, 7); ctx.fillStyle = '#0a0c20'; ctx.fill(); } else { ctx.beginPath(); ctx.arc(0, 30, 80, Math.PI, 0); ctx.fillStyle = '#ffe14a'; ctx.fill(); ctx.fillStyle = '#c8503a'; ctx.fillRect(-160, 30, 320, 130); }
      ctx.restore(); HK.noSign(x, y, 170, backOut(t0 + .25, t0 + .45, t)); };
    ic(W / 2, 520, SEG(83), 0); ic(W / 2, 1000, SEG(84), 1); };
}, { hard: true });
// 85 — "Es como si alguien hubiera bajado un interruptor." a giant switch flips OFF
Sk(85, 86, 'PK', 'parkNight', (t, lt) => {
  only(PK); E.cam(v3(0, 1.4, 9), v3(0, 4, -6), 46, 0); lens = { focus: 2, blur: 12 };
  fx = (t) => { switch2d(t, T(85, 'interruptor') - .1, W / 2, 760); if (t > T(85, 'interruptor')) E.flash(.3 * Math.exp(-(t - T(85, 'interruptor')) * 8)); };
}, { hard: true });
// 86 — "En un instante, el mediodía se convierte en medianoche." 12:08 under the stars
Sk(86, 87, 'PK', 'parkNight', (t, lt) => {
  only(PK, k1, k2, pa1); paintKioskWin(t, false);
  k1.set(-1.0, 0, 2.0); k1.draw({ face: 'frozen', facing: 1, look: [0, -1], armL: [10, 10], armR: [-10, -10] }); k2.set(1.0, 0, 1.8); k2.draw({ face: 'frozen', facing: -1, look: [0, -1] }); pa1.set(0, 0, .8); pa1.draw({ face: 'frozen', facing: 1, look: [0, -1] });
  E.cam(v3(0, 1.4, lerp(7, 6.2, lt)), v3(0, 2.4, 0), 46, 0); lens = { focus: 5.6, blur: 4 };
  fx = (t) => { starsPop(t, SEG(86) - 2, .6); const tm = T(86, 'mediodía'), tn = T(86, 'medianoche'); if (t > tm - .1) E.bigText(t < tn - .1 ? 'MEDIODÍA' : 'MEDIANOCHE', W / 2, 330, 120, { scale: backOut(t < tn - .1 ? tm - .1 : tn - .1, (t < tn - .1 ? tm : tn) + .1, t), color: t < tn - .1 ? '#ffd23f' : '#9ab4ff', rot: -.04 }); };
}, { hard: true });
// 87-88 — "La música del parque sigue sonando. Nadie grita todavía." the speaker keeps playing in the dark, everyone frozen
Sk(87, 89, 'PK', 'parkNight', (t, lt) => {
  only(PK, k3, pa2); paintKioskWin(t, false);
  k3.set(4.3, 0, -.2); k3.draw({ face: 'frozen', facing: 1, look: [.2, -1], armL: [10, 10], armR: [-10, -10] }); pa2.set(5.9, 0, -.4); pa2.draw({ face: 'frozen', facing: -1, look: [0, -1], armL: [10, 10], armR: [-10, -10] });
  E.cam(v3(lerp(4.2, 4.6, lt / 3), 1.8, 4.2), v3(5.2, 1.7, -1.4), 42, 3); lens = { focus: 5.0, blur: 6 };
  fx = (t) => { starsPop(t, SEG(86) - 4, .6); const [x, y] = TK.toScreen(5.4, 2.1, -1.8); HK.notes(x, y - 40, t, SEG(87), .9, 5); Q.soundRings(x, y, t, .6, { col: '#ffd23f' }); if (t > SEG(88)) TK.stamp('SILENCIO', W / 2, 330, 104, SEG(88), t, -.06, '#9ab4ff'); };
}, { hard: true });
// 89 — "Durante tres segundos, la humanidad entera mira hacia arriba, en silencio." low angle, faces up
Sk(89, 90, 'PK', 'parkNight', (t, lt) => {
  only(PK, tu, luna, pa1, pa2, k1); paintKioskWin(t, false);
  for (const [c, x, z, f] of [[pa1, -1.5, 1.2, 1], [pa2, 1.5, 1.0, -1], [k1, .9, 2.4, -1]]) { c.set(x, 0, z); c.draw({ face: 'awe', facing: f, look: [0, -1], headTilt: -10, armL: [10, 10], armR: [-10, -10] }); }
  tu.set(-.4, 0, 2.2); tu.draw({ face: 'awe', facing: 1, look: [0, -1], headTilt: -10, armL: [70, 100], armR: [-70, -100] }); luna.set(-.28, .78, 2.25, 0); luna.draw({ face: 'awe', facing: 1, look: [0, -1], legL: [70, -40], legR: [60, -40] });
  E.cam(v3(0, .5, lerp(6.4, 5.4, lt / 3.5)), v3(0, 2.4, 0), 50, -3); lens = { focus: 4.6, blur: 4 };
  fx = (t) => { starsPop(t, SEG(86) - 6, .8); const t3 = T(89, 'tres'); SPK.stopwatch(W / 2, 360, 140, Math.max(0, 3 - (t - t3)), backOut(t3 - .1, t3 + .2, t)); };
}, { hard: true });
// 90-92 — "Y aparecen las estrellas. Miles. A las doce y ocho de la tarde." the sky fills with stars; a watch reads 12:08 PM
Sk(90, 93, 'PK', 'parkNight', (t, lt) => {
  only(PK); paintKioskWin(t, false);
  E.cam(v3(0, 1, 6), v3(0, 14, -10), lerp(52, 46, lt / 4), lerp(-4, 2, lt / 4)); lens = { focus: 20, blur: 0 };
  fx = (t) => { starsPop(t, SEG(90) - .2, 1, 520); if (t > SEG(91)) TK.sticker('MILES', W / 2, 900, 150, '#ffffff', SEG(91), t, -.05);
    if (t > SEG(92)) { const k = backOut(SEG(92), SEG(92) + .3, t); ctx.save(); ctx.translate(W / 2, 1500); ctx.scale(k, k); E.roundRect(-300, -110, 600, 220, 40); ctx.fillStyle = '#10142a'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); TK.text(ctx, '12:08 p. m.', 0, 8, 120, '#5aff8a'); ctx.restore(); } };
}, { hard: true });
// 93 — "Después empiezan los gritos." chaos in the park
Sk(93, 94, 'PK', 'parkNight', (t, lt) => {
  only(PK, pa1, pa2, k1, k2, k3); paintKioskWin(t, false);
  for (const [c, x, z, f, s] of [[pa1, -1.6, 1.0, 1, 0], [pa2, 1.5, .9, -1, .2], [k1, -.5, 2.2, 1, .4], [k2, .7, 2.4, -1, .1], [k3, 2.4, 1.8, -1, .3]]) { c.set(x + Math.sin(t * 3 + s * 9) * .3, 0, z); c.draw(Object.assign(E.flailPose(t + s), { face: 'terror', facing: f, t })); }
  E.cam(v3(0, 1.5, 6.4), v3(0, 1.3, 1.4), 46, shake(t, SEG(93), .6, 2)); lens = { focus: 5, blur: 5 };
  fx = (t) => { starsPop(t, SEG(86) - 8, .6); scream(t, 300, 520, SEG(93) + .05); scream(t, W - 300, 460, SEG(93) + .25); scream(t, W / 2, 330, T(93, 'gritos')); };
}, { hard: true });
// 94 — "Pero lo peor no se ve." you hold Luna tight in the dark
Sk(94, 95, 'PK', 'parkNight', (t, lt) => {
  only(PK, tu, luna);
  tu.set(-.4, 0, 2.2); tu.draw({ face: 'scared', facing: 1, look: [.5, 0], armL: [70, 100], armR: [-70, -100] }); luna.set(-.28, .78, 2.25, 0); luna.draw({ face: 'scared', facing: 1, legL: [70, -40], legR: [60, -40] });
  E.cam(v3(-.2, 1.55, lerp(3.0, 2.6, lt)), v3(-.3, 1.5, 2.2), 42, 0); lens = { focus: 1.2, blur: 12 };
  fx = (t) => { starsPop(t, SEG(86) - 9, .5); if (t > T(94, 'peor') - .1) TK.stamp('LO PEOR', W / 2, 330, 120, T(94, 'peor') - .1, t, -.07); E.vignette(.6); };
}, { hard: true });
// 95-97 — the Sun's gravity as an invisible rope; the change travels at light speed; the rope snaps
const ang0 = 2.6, tCorta = T(97, 'cortó');
const angAt = (t) => ang0 - (Math.min(t, tCorta) - CUT(95)) * .35;
function earthOnOrbit(t) { const a = angAt(t), r = 16; const p = v3(Math.cos(a) * r, 0, Math.sin(a) * r); if (t > tCorta) { const tv = v3(Math.sin(a), 0, -Math.cos(a)); p.addScaledVector(tv, (t - tCorta) * .35 * r); } return p; }
Sk(95, 98, 'SP', 'spaceCold', (t, lt) => {
  only(SP); spaceReset(); sun.G.position.set(0, 0, 0); sun.set(t < SEG(95) + .4 ? .25 : 0); sun.face(); ring.visible = true; ring.material.opacity = t > tCorta ? .3 : .9;
  earth.G.scale.setScalar(.32); earth.lights(.8); E.hemi.intensity = 1.1; const p = earthOnOrbit(t); earth.G.position.copy(p); earth.G.rotation.y = t;
  E.cam(v3(0, lerp(52, 44, easeOut(0, 10, lt)), 30), v3(0, 0, 1), 42, 0); lens = { focus: 40, blur: 0, inkFar: 900 };
  fx = (t) => { const [sx, sy] = TK.toScreen(0, 0, 0), [ex, ey] = TK.toScreen(...p.toArray()); const tc = T(96, 'cuerda');
    if (t > SEG(95) + .3) { ctx.save(); ctx.setLineDash([16, 12]); ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(sx, sy, 110, 0, 7); ctx.stroke(); ctx.restore(); }
    if (t > SEG(95) + .4 && t < SEG(96) && t > T(95, 'suelta') - .2) TK.sticker('SUELTA', W / 2, 330, 110, '#ff5a3a', T(95, 'suelta') - .2, t, -.05);
    if (t > tc - .2 && t < tCorta) { const a = ss(tc - .2, tc + .2, t); ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; const mx = (sx + ex) / 2 + Math.sin(t * 3) * 20, my = (sy + ey) / 2 + 40; for (const [lw, c] of [[22, INK], [12, '#e8c07a']]) { ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke(); } ctx.restore(); TK.sticker('LA CUERDA', W / 2, 330, 96, '#e8c07a', tc - .2, t, -.04); }
    const tv = T(96, 'velocidad'); if (t > tv - .1 && t < SEG(97)) F.pill('A LA VELOCIDAD DE LA LUZ', W / 2, 1560, 58, '#ff8a2a', tv - .1, t);
    if (t > tCorta) { E.flash(.6 * Math.exp(-(t - tCorta) * 8), '255,200,120'); const a = angAt(t), p0 = v3(Math.cos(a) * 16, 0, Math.sin(a) * 16), p1 = p0.clone().add(v3(Math.sin(a), 0, -Math.cos(a)).multiplyScalar(30)); const [x0, y0] = TK.toScreen(...p0.toArray()), [x1, y1] = TK.toScreen(...p1.toArray()); SPK.arrow2d(x0, y0, x1, y1, '#ff5a3a', ss(tCorta, tCorta + .2, t)); TK.stamp('¡SE CORTÓ!', W / 2, 330, 110, tCorta, t, -.06); } };
}, { hard: true });
// 98 — "Ahora el planeta entero sale disparado en línea casi recta hacia la oscuridad, a unos 107 000 km/h."
Sk(98, 99, 'SP', 'spaceCold', (t, lt) => {
  only(SP); spaceReset(); sun.set(0); earth.paint({ dark: .15 }); earth.lights(.7); earth.G.position.set(lt * 3, 0, 0); earth.G.rotation.y = t * .3; earth.clouds.rotation.y = t * .05;
  const ex = lt * 3; E.cam(v3(ex - 12, 4, 34), v3(ex + 1, -1, 0), 40, -3); lens = { focus: 22, blur: 0, inkFar: 600 };
  fx = (t) => { ctx.save(); ctx.strokeStyle = 'rgba(200,220,255,.6)'; ctx.lineWidth = 3; E.srand(4); for (let i = 0; i < 40; i++) { const y = E.rr(0, H), x = (E.rr(0, W) - (t - SEG(98)) * 600 * E.rr(.5, 1.5)) % W, xx = x < 0 ? x + W : x; ctx.beginPath(); ctx.moveTo(xx, y); ctx.lineTo(xx + 80, y); ctx.stroke(); } ctx.restore();
    const [ax, ay] = TK.toScreen(earth.G.position.x + 7, 0, 0); SPK.arrow2d(ax, ay, W + 40, ay - 20, '#ff5a3a', ss(SEG(98), SEG(98) + .3, t));
    const tl = T(98, 'línea'); if (t > tl - .05) E.bigText('LÍNEA CASI RECTA →', W / 2, 330, 90, { scale: backOut(tl - .05, tl + .2, t), color: '#ff5a3a', rot: -.02 });
    const tk = T(98, 'ciento'); if (t > tk - .1) { const k = backOut(tk - .1, tk + .2, t); ctx.save(); ctx.translate(W / 2, 1520); ctx.scale(k, k); E.roundRect(-360, -100, 720, 200, 40); ctx.fillStyle = '#e8263a'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); TK.text(ctx, `${Math.round(lerp(0, 107000, ss(tk, tk + 1.2, t))).toLocaleString('es-CO')} KM/H`, 0, 8, 92, '#ffffff'); ctx.restore(); } };
}, { hard: true });
// 99 — "Y tú no sientes absolutamente nada." you and Luna, standing still in the dark park
Sk(99, 100, 'PK', 'parkNight', (t, lt) => {
  only(PK, tu, luna);
  tu.set(-.4, 0, 2.2); tu.draw({ face: 'neutral', facing: 1, look: [0, 0], armL: [70, 100], armR: [-70, -100], blink: bl(t, 2) }); luna.set(-.28, .78, 2.25, 0); luna.draw({ face: 'neutral', facing: 1, legL: [70, -40], legR: [60, -40] });
  E.cam(v3(-.3, 1.4, lerp(5.2, 4.8, lt)), v3(-.3, 1.3, 2.2), 42, 0); lens = { focus: 2.8, blur: 8 };
  fx = (t) => { starsPop(t, SEG(86) - 12, .7); if (t > T(99, 'nada') - .1) TK.stamp('NADA', W / 2, 360, 160, T(99, 'nada') - .1, t, -.06, '#9ab4ff'); };
}, { hard: true });
// 100-101 — "Luna señala un punto brillante. «¿Esa es una estrella?»."
Sk(100, 102, 'PK', 'parkNight', (t, lt) => {
  only(PK, tu, luna);
  tu.set(-.4, 0, 2.2); tu.draw({ face: 'awe', facing: 1, look: [.4, -1], armL: [70, 100], armR: [-70, -100] }); luna.set(-.28, .78, 2.25, 0); luna.draw({ face: 'awe', facing: 1, look: [.5, -1], armL: [40, 20], armR: [-160, 10], legL: [70, -40], legR: [60, -40], talk: talk(t, SEG(101), SEGE(101)) });
  E.cam(v3(.6, 1.2, 3.6), v3(-.2, 1.9, 2.0), 44, 3); lens = { focus: 1.8, blur: 10 };
  fx = (t) => { starsPop(t, SEG(86) - 14, .7); const px = 880, py = 240; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(px, py, 2, px, py, 50); gr.addColorStop(0, 'rgba(255,240,210,1)'); gr.addColorStop(1, 'rgba(255,220,170,0)'); ctx.fillStyle = gr; ctx.fillRect(px - 60, py - 60, 120, 120); ctx.restore();
    if (t > T(100, 'punto') - .1) F.pulse(px, py, t, T(100, 'punto') - .1, '255,220,150', 20, 90); X.speech('¿ESA ES UNA\nESTRELLA?', W / 2 - 80, 430, 66, SEG(101), t, { tail: 1, bg: '#ffe8f0' }); };
}, { hard: true });
// 102 — "Es Júpiter." zoom: the bright dot becomes Jupiter
Sk(102, 103, 'SP', 'spaceSide', (t, lt) => {
  only(SP); spaceReset(); earth.G.visible = false; sun.set(0); jup.visible = true; jup.position.set(0, 0, 0); jup.rotation.y = t * .3; jup.material.emissiveIntensity = .3;
  E.cam(v3(0, 1, lerp(60, 18, easeOut(0, .9, lt))), v3(0, 0, 0), 40, lerp(-8, 0, easeOut(0, .9, lt))); lens = { focus: 18, blur: 0, inkFar: 600 };
  fx = (t) => { E.speedLines(t, .4 * (1 - ss(SEG(102), SEG(102) + .8, t))); if (t > T(102, 'júpiter') - .05) TK.sticker('JÚPITER', W / 2, 330, 130, '#e8c8a0', T(102, 'júpiter') - .05, t, -.04); };
}, { hard: true });
// 103 — "Todavía brilla, porque la última luz del Sol sigue viajando hasta allá y rebotando hacia nosotros."
Sk(103, 104, 'SP', 'spaceSide', (t, lt) => {
  only(SP); spaceReset(); sun.set(0); jup.visible = true; jup.position.set(14, 6, -20); jup.scale.setScalar(.8); jup.rotation.y = t * .3; earth.G.position.set(-8, -8, 0); earth.G.scale.setScalar(.45); earth.lights(.6);
  E.cam(v3(0, 0, 40), v3(0, 0, -6), 46, 0); lens = { focus: 40, blur: 0, inkFar: 900 };
  fx = (t) => { const [jx, jy] = TK.toScreen(14, 6, -20), [ex, ey] = TK.toScreen(-8, -8, 0), sx = 120, sy = 220;
    ctx.save(); ctx.setLineDash([22, 16]); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(sx, sy, 90, 0, 7); ctx.stroke(); ctx.restore(); TK.text(ctx, 'SOL', sx, sy + 140, 44, '#ffffff', { stroke: 10 });
    const tv = T(103, 'viajando'), tr = T(103, 'rebotando'); SPK.photons(sx + 70, sy + 20, jx - 120, jy - 40, t, ss(tv - .3, tv, t), 7); SPK.photons(jx - 60, jy + 100, ex + 60, ey - 60, t, ss(tr - .3, tr, t), 7);
    if (t > tv) F.pill('ÚLTIMA LUZ', W / 2, 330, 72, '#ff8a2a', tv, t); if (t > tr) TK.sticker('REBOTA', jx - 120, jy + 260, 80, '#ffd23f', tr, t, .08); };
}, { hard: true });
// 104-105 — "Es un mensaje de despedida. En más o menos una hora, Júpiter también se va a apagar."
Sk(104, 106, 'SP', 'spaceSide', (t, lt) => {
  only(SP); spaceReset(); earth.G.visible = false; sun.set(0); jup.visible = true; jup.position.set(0, 0, 0); jup.scale.setScalar(1); jup.rotation.y = t * .2;
  const dim = ss(T(105, 'apagar') - .2, CUT(106), t); jup.material.emissiveIntensity = lerp(.32, .0, dim); jup.material.color.setScalar(lerp(1, .25, dim));
  E.cam(v3(lerp(6, 3, lt / 4), 2, lerp(17, 15, lt / 4)), v3(0, 0, 0), 40, 4); lens = { focus: 16, blur: 0, inkFar: 600 };
  fx = (t) => { if (t < SEG(105)) X.hand(ctx, 'adiós…', W / 2, 1500, 110, clamp((t - SEG(104) - .2) / .8), '#ffe6b0'); const th = T(105, 'hora'); if (t > th - .1) SPK.stopwatch(W / 2, 1520, 160, 3600, backOut(th - .1, th + .2, t)); if (t > th) F.pill('≈ 1 HORA', W / 2, 330, 90, '#9a5ad8', th, t); };
}, { hard: true });
// 106-107 — "En la carretera todo es caos. Faros, bocinas, gente parada en medio de la vía mirando hacia arriba."
Sk(106, 108, 'HW', 'road', (t, lt) => {
  only(HW, pa1, pa2); hwCar.visible = false; hwHead.intensity = 0;
  pa1.set(-7.6, 0, -.1); pa1.draw({ face: 'awe', facing: 1, look: [0, -1], headTilt: -10, armL: [10, 10], armR: [-10, -10] }); pa2.set(-9.2, 0, .3); pa2.draw({ face: 'terror', facing: -1, look: [0, -1], armL: [150, 20], armR: [-150, -20] });
  E.cam(v3(lerp(-1, -3, lt / 5), lerp(4.5, 3.0, lt / 5), 9), v3(-9, 1, -.5), 46, -4); lens = { focus: 9, blur: 3 };
  fx = (t) => { starsPop(t, SEG(86) - 40, .6); if (t > T(106, 'caos') - .1) TK.stamp('CAOS', W / 2, 330, 150, T(106, 'caos') - .1, t, -.07); honk(t, 280, 760, T(107, 'bocinas') - .1); honk(t, W - 260, 900, T(107, 'bocinas') + .3); if (t > T(107, 'arriba') - .2) F.pill('MIRANDO HACIA ARRIBA', W / 2, 1560, 62, '#3a4a7a', T(107, 'arriba') - .2, t); };
}, { hard: true });
// 108-109 — "Pero tú saliste antes que todos. Esos ocho minutos son la diferencia entre avanzar y quedarte atrapado para siempre."
Sk(108, 110, 'HW', 'road', (t, lt) => {
  only(HW); hwCar.visible = true; const x = 14 + lt * 9; hwCar.position.set(x, 0, 0); hwHead.intensity = 40; hwHead.position.set(x + 2, .8, 0); hwHead.target.position.set(x + 14, 0, 0);
  E.cam(v3(x - 9, 3.4, 8), v3(x - 1, .8, 0), 44, -2); lens = { focus: 11, blur: 2 };
  fx = (t) => { starsPop(t, SEG(86) - 44, .6); if (t > T(108, 'antes') - .1 && t < SEG(109)) TK.sticker('ANTES QUE TODOS', W / 2, 330, 84, '#ffd23f', T(108, 'antes') - .1, t, -.04);
    if (t > SEG(109)) { E.bigText('8:20', W / 2, 330, 150, { scale: backOut(SEG(109), SEG(109) + .2, t), color: '#ffd23f', rot: -.04 }); if (t > T(109, 'avanzar') - .1) F.pill('AVANZAR', 300, 1560, 66, '#3fb39b', T(109, 'avanzar') - .1, t); if (t > T(109, 'atrapado') - .1) F.pill('ATRAPADO', W - 290, 1560, 66, '#e8263a', T(109, 'atrapado') - .1, t); } };
}, { hard: true });
// 110 — "El túnel está en la montaña, en una vieja planta geotérmica." the car rolls up to the portal
Sk(110, 111, 'MT', 'mount', (t, lt) => {
  only(MT); mtCar.visible = true; const z = lerp(22, 6, easeOut(0, 2.4, lt)); mtCar.position.set(0, 0, z); mtCar.rotation.y = Math.PI; elenaLight.intensity = 0;
  E.cam(v3(lerp(-10, -7, lt / 2.5), lerp(7, 5, lt / 2.5), 26), v3(0, 3, -4), 46, -3); lens = { focus: 26, blur: 0 };
  fx = (t) => { starsPop(t, SEG(86) - 60, .7); const [x, y] = TK.toScreen(8, 6.4, -6); TK.smoke(x, y, t, 2.2); if (t > T(110, 'geotérmica') - .2) F.pill('PLANTA GEOTÉRMICA', W / 2, 1560, 68, '#2a6a4a', T(110, 'geotérmica') - .2, t); };
}, { hard: true });
// 111 — "Y por fin entiendes el mensaje." you get it: a sparkle, the message again
Sk(111, 112, 'MT', 'mount', (t, lt) => {
  only(MT, tu); mtCar.visible = true; mtCar.position.set(-2.2, 0, 5.4); mtCar.rotation.y = Math.PI;
  tu.set(.6, 0, 4.2); tu.draw({ face: 'awe', facing: -1, look: [-.3, -.3], armL: [10, 10], armR: [-40, -120], extra: P.phone(1), sticker: 'sparkle', stickerK: backOut(SEG(111) + .2, SEG(111) + .5, t) });
  E.cam(v3(1.2, 1.6, 7.0), v3(.4, 1.5, 3.6), 42, 2); lens = { focus: 2.9, blur: 8 };
  fx = (t) => { TK.phone(W - 250, 600, 340, chat([{ text: 'Vayan al túnel.', a: 1, size: 32, col: '#fff1c8' }]), { rot: .05, scale: backOut(SEG(111), SEG(111) + .3, t) }); };
}, { hard: true });
// 112 — "Allá adentro hay algo que no necesita al Sol: el calor de la propia Tierra." cutaway of the Earth, its hot core
Sk(112, 113, 'IN', 'inside', (t, lt) => {
  only(IN); bulbsOn(0); inHeat.intensity = 8 + Math.sin(t * 3);
  E.cam(v3(0, 1.6, lerp(4, 2.6, lt / 3.5)), v3(0, 1.4, -10), 50, 0); lens = { focus: 3, blur: 8 };
  fx = (t) => { const tc = T(112, 'calor'); if (t > T(112, 'sol') && t < tc - .2) F.pill('NO NECESITA AL SOL', W / 2, 330, 70, '#3a4a7a', T(112, 'sol'), t); earthCut(t, tc - .3, W / 2, 900, 340); if (t > tc) { F.pulse(W / 2, 900, t, tc, '255,150,40', 40, 200); TK.sticker('CALOR DE LA TIERRA', W / 2, 330, 78, '#ff8a2a', tc, t, -.04); } };
}, { hard: true });
// 113 — "Una mujer con casco te apunta con una linterna." a beam in your eyes
Sk(113, 114, 'MT', 'mount', (t, lt) => {
  only(MT, elena); mtCar.visible = false; elenaLight.intensity = 60; elenaLight.position.set(.3, 1.5, -1.2); elenaLight.target.position.set(0, 1.4, 6);
  elena.set(.2, 0, -1.4); elena.draw({ face: 'suspicious', facing: -1, look: [-.3, 0], armL: [10, 10], armR: [-90, 0], extra: P.torch(1) });
  E.cam(v3(-.3, 1.55, lerp(4.4, 3.8, lt)), v3(.1, 1.45, -1.4), 42, 0); lens = { focus: 2.8, blur: 9 };
  fx = (t) => { const [x, y] = TK.toScreen(.75, 1.3, -1.3); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(x, y, 10, x, y, 520); gr.addColorStop(0, 'rgba(255,250,220,.95)'); gr.addColorStop(.2, 'rgba(255,240,190,.4)'); gr.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.restore(); if (t > T(113, 'casco') - .1) TK.sticker('CASCO', W / 2 - 200, 330, 80, '#ffd23f', T(113, 'casco') - .1, t, -.06); };
}, { hard: true });
// 114 — "Se llama Elena y es la ingeniera de la planta."
Sk(114, 115, 'MT', 'mount', (t, lt) => {
  only(MT, elena); elenaLight.intensity = 0;
  elena.set(.2, 0, -1.4); elena.draw({ face: 'stern', facing: -1, look: [-.6, 0], armL: [10, 10], armR: [-30, -30], extra: P.torch(1), blink: bl(t, 4) });
  E.cam(v3(-.2, 1.6, lerp(2.6, 2.3, lt)), v3(.2, 1.5, -1.4), 40, 2); lens = { focus: 2.4, blur: 12 };
  fx = (t) => { if (t > T(114, 'elena') - .1) F.pill('ELENA', W / 2, 330, 96, '#ff8a1a', T(114, 'elena') - .1, t); if (t > T(114, 'ingeniera') - .1) F.pill('INGENIERA DE LA PLANTA', W / 2, 480, 58, '#2a6a4a', T(114, 'ingeniera') - .1, t); };
}, { hard: true });
// 115-116 — "«¿Cómo llegaron tan rápido?». Le muestras el celular."
Sk(115, 117, 'MT', 'mount', (t, lt) => {
  only(MT, elena, tu, luna, ernesto, mama);
  elena.set(.9, 0, -.6); elena.draw({ face: 'suspicious', facing: -1, look: [-1, 0], armL: [10, 10], armR: [-30, -30], extra: P.torch(1), talk: talk(t, SEG(115), SEGE(115)) });
  tu.set(-.3, 0, 0); tu.draw({ face: 'determined', facing: 1, look: [1, 0], armL: [10, 10], armR: t > SEG(116) ? [-100, 0] : [-10, -10], extra: t > SEG(116) ? P.phone(1) : null });
  luna.set(-.9, 0, .3); luna.draw({ face: 'scared', facing: 1, armL: [10, 10], armR: [-10, -10] }); mama.set(-1.6, 0, -.6); mama.draw({ face: 'worried', facing: 1, look: [1, 0] }); ernesto.set(-2.4, 0, -.8); ernesto.draw({ face: 'stern', facing: 1, extra: P.toolbox(1) });
  E.cam(v3(-.4, 1.6, lerp(5.6, 5.0, lt / 2)), v3(-.5, 1.25, -.3), 46, 0); lens = { focus: 5.2, blur: 5 };
  fx = (t) => { if (t < SEG(116)) X.speech('¿CÓMO LLEGARON\nTAN RÁPIDO?', W / 2 + 80, 400, 62, SEG(115), t, { tail: 1 }); };
}, { hard: true });
// 117-118 — "Ella lee el mensaje, ve el número cuarenta y siete y se queda pálida. Pero no dice nada."
const t47b = T(117, 'cuarenta'), tPal = T(117, 'pálida');
Sk(117, 119, 'MT', 'mount', (t, lt) => {
  only(MT, elena); const pale = ss(tPal - .3, tPal + .3, t);
  elena.set(.2, 0, -1.4); elena.draw({ face: t > tPal - .2 ? 'frozen' : 'think', facing: -1, look: [-.4, .5], armL: [10, 10], armR: [-30, -30], extra: P.torch(1), blink: false, sticker: t > tPal ? 'sweat' : null, stickerK: 1 });
  elena.sprite.material.color.setRGB(lerp(1, .82, pale), lerp(1, .9, pale), lerp(1, 1, pale));
  E.cam(v3(-.1, 1.6, lerp(2.2, 1.6, easeOut(0, 4, lt))), v3(.2, 1.55, -1.4), 38, 0); lens = { focus: 1.8, blur: 15 };
  fx = (t) => { TK.phone(W - 250, 1000, 300, chat([{ text: '47', a: 1, size: 110, fg: '#e8263a' }]), { rot: -.06, alpha: 1 - ss(SEG(118), SEG(118) + .3, t) }); if (t > t47b) E.bigText('47', 260, 460, 170, { scale: backOut(t47b, t47b + .2, t), color: '#e8263a', rot: -.08 });
    if (t > tPal - .1 && t < SEG(118)) F.pill('PÁLIDA', W / 2, 330, 84, '#8aa0c8', tPal - .1, t); if (t > SEG(118)) X.hand(ctx, '…', W / 2 + 200, 520, 160, 1, '#ffffff'); E.vignette(.65 + .15 * ss(SEG(118), SEGE(118), t)); };
}, { hard: true });
// 119 — "Primer día." big DÍA 1 over the dark mountain
Sk(119, 120, 'MT', 'mount', (t, lt) => {
  only(MT); mtCar.visible = true; mtCar.position.set(-2.2, 0, 5.4);
  E.cam(v3(0, 4, 28), v3(0, 4, -6), 46, 0); lens = { focus: 20, blur: 4 };
  fx = (t) => { starsPop(t, SEG(86) - 80, .8); bigTime(t, SEG(119) - .05, 'DÍA 1', '', '#ffd23f'); };
}, { hard: true });
// 120 — "Afuera hace frío, pero se puede respirar." frost outside, your breath puffs
Sk(120, 121, 'MT', 'mount', (t, lt) => {
  only(MT, tu, luna); mtCar.visible = false; elenaLight.intensity = 0;
  tu.set(-.3, 0, 2.0); tu.draw({ face: 'frozen', facing: 1, look: [.3, -.3], armL: [70, -110], armR: [-70, 110], sticker: 'shiver', stickerK: 1 }); luna.set(.5, 0, 2.2); luna.draw({ face: 'frozen', facing: -1, armL: [60, -110], armR: [-60, 110] });
  E.cam(v3(.1, 1.4, lerp(5.2, 4.6, lt)), v3(.1, 1.2, 2), 44, 0); lens = { focus: 3, blur: 9 };
  fx = (t) => { starsPop(t, SEG(86) - 90, .7); SPK.frost(.45); SPK.snow(t, .4, 40); for (const [px, py, s] of [[.05, 1.5, 0], [.4, 1.05, .5]]) { const [x, y] = TK.toScreen(px, py, 2.1); const q = ((t + s) * .8) % 1; ctx.save(); ctx.globalAlpha = .7 * (1 - q); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x + q * 80, y - q * 40, 16 + q * 34, 0, 7); ctx.fill(); ctx.restore(); }
    if (t > T(120, 'frío') - .1) F.pill('FRÍO', W / 2 - 200, 330, 84, '#5ab4ff', T(120, 'frío') - .1, t); if (t > T(120, 'respirar') - .2) F.pill('PERO SE RESPIRA', W / 2 + 120, 470, 64, '#3fb39b', T(120, 'respirar') - .2, t); };
}, { hard: true });
// 121 — "La Tierra guarda calor, como una taza de café recién servida." a steaming cup with the Earth on it
Sk(121, 122, 'IN', 'inside', (t, lt) => {
  only(IN, tu, luna); bulbsOn(0); inHeat.intensity = 9;
  tu.set(-.6, 0, -1.2); tu.draw({ face: 'content', facing: 1, armL: [40, -70], armR: [-40, -110], extra: P.mug(1) }); luna.set(.4, 0, -1.0); luna.draw({ face: 'content', facing: -1, armL: [10, 10], armR: [-10, -10] });
  E.cam(v3(0, 1.5, lerp(3.2, 2.8, lt)), v3(-.1, 1.2, -1.1), 46, 0); lens = { focus: 2.8, blur: 9 };
  fx = (t) => { if (t > T(121, 'taza') - .3) cup(t, W - 260, 800, backOut(T(121, 'taza') - .3, T(121, 'taza'), t) * .9); if (t > T(121, 'calor') - .1) F.pill('LA TIERRA GUARDA CALOR', W / 2, 330, 62, '#ff8a2a', T(121, 'calor') - .1, t); };
}, { hard: true });
// 122 — "Todavía hay electricidad." the bulbs flicker on down the tunnel; CONTINUARÁ
Sk(122, null, 'IN', 'inside', (t, lt) => {
  only(IN, tu, luna, mama, ernesto, elena); const on = ss(T(122, 'electricidad') - .1, T(122, 'electricidad') + .6, t); bulbsOn(on); inHeat.intensity = 9;
  tu.set(-.5, 0, -2.2); tu.draw({ face: on > .5 ? 'awe' : 'neutral', facing: 1, look: [0, -1], armL: [10, 10], armR: [-10, -10] }); luna.set(.2, 0, -2.0); luna.draw({ face: on > .5 ? 'happy' : 'neutral', facing: -1, look: [0, -1] });
  mama.set(-1.3, 0, -3.0); mama.draw({ face: 'content', facing: 1, look: [0, -1] }); ernesto.set(1.2, 0, -3.2); ernesto.draw({ face: 'smug', facing: -1, extra: P.toolbox(1) }); elena.set(.4, 0, -4.2); elena.draw({ face: 'neutral', facing: -1, extra: P.torch(1) });
  const k = easeOut(T(122, 'electricidad'), END, t); E.cam(v3(0, lerp(1.6, 2.4, k), lerp(2.4, 5.0, k)), v3(0, lerp(1.4, 2.4, k), -10), 48, 0); lens = { focus: lerp(3.6, 6, k), blur: lerp(7, 3, k) };
  fx = (t) => { if (on > .2) { E.flash(.25 * Math.exp(-(t - T(122, 'electricidad') - .3) * 5), '255,230,170'); F.pill('HAY ELECTRICIDAD', W / 2, 330, 72, '#ffd23f', T(122, 'electricidad') + .2, t, INK); }
    const tc = SEGE(122) + .3; if (t > tc) { TK.blackout(ss(tc, tc + .4, t) * .7); X.hand(ctx, 'continuará…', W / 2, 860, 130, clamp((t - tc - .2) / 1), '#ffffff'); } };
}, { hard: true });

// ---- thumbnail mode (?thumb=1): three 1-second stills composed into the miniatura by a script ----
const THUMB = new URLSearchParams(location.search).get('thumb'); const thumbGR = new THREE.Group();
if (THUMB) {
  shots.length = 0; L.cine({ sat: 1.32, contrast: .4, split: 1, grain: 0, ca: 0 });
  ENV.green = { skyTop: '#00ff00', skyBot: '#00ff00', fog: null, hemiSky: '#fff0d8', hemiGround: '#8a7a6a', hemiI: 1.3, sunI: 2.2, sunColor: '#fff0d0', sunDir: [-.4, .8, 1], exposure: 1.1, tint: '#ffffff' };
  ENV.streetNight = { ...ENV.parkNight, fog: ['#05070f', 30, 160] };
  
  S(0, 1, 'CL', 'street', () => { only(CL); momCar.visible = false; ball.visible = false; E.cam(v3(0, 1.0, 9), v3(-1, 6.5, -8), 52, 0); lens = { focus: 20, blur: 0 }; fx = () => skySun(300, 330, 110, 1); });
  S(1, 2, 'CL', 'streetNight', () => { only(CL); momCar.visible = false; ball.visible = false; E.cam(v3(0, 1.0, 9), v3(-1, 6.5, -8), 52, 0); lens = { focus: 20, blur: 0 }; fx = (t) => starsPop(t, -5, 1, 420); });
  S(2, 3, 'GR', 'green', () => { only(thumbGR, tu, luna);
    tu.set(-.15, 0, 0); tu.draw({ face: 'terror', facing: 1, look: [.2, 1], armL: [150, 10], armR: [-30, -110], blink: false, sticker: 'sweat', stickerK: 1.3, extra: P.phone(1) });
    luna.set(.55, 0, .45); luna.draw({ face: 'scream', facing: -1, look: [-.2, 1], armL: [120, 30], armR: [-120, -30], blink: false });
    E.cam(v3(.2, 1.15, 4.2), v3(.2, 1.05, 0), 40, 0); lens = { focus: 4, blur: 0, vig: 0, split: 0, contrast: .25, sat: 1.25 }; fx = () => {}; });
}
E.run({
  duration: END, sets: { CA, CL, FR, CR, PK, SP, HW, MT, IN, ...(THUMB ? { GR: thumbGR } : {}) }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, 0), 26); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); if (!THUMB) hud(t); },
  caption: (t) => { if (!THUMB) L.drawCaption(WD, t, 1200); },
  drift: THUMB ? { roll: 0, push: 0, kick: 0 } : { roll: 1.1, push: .045, kick: .12 }, xfade: THUMB ? 0 : 4 / 30,
});
