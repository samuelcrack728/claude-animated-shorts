// ROMPIÓ LA VENTANA DE SU VECINO A LAS 3 DE LA MAÑANA… — guion del usuario (fórmula "hizo algo absurdo… y salvó todo"),
// cartoon 3D, grado cine, 60 fps, voz narrador Jorge, ~35 s.
// Calle mojada de noche con faroles, la piedra en la mano, el vidrio estallando en cámara lenta, el vecino furioso y la
// patrulla, el policía abriendo puertas, la casa llena de gas, flashback del timbre sin respuesta, la familia dormida…
// y al amanecer la familia afuera, abrazada.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.34, contrast: .45, split: 1, grain: .045, ca: 2 });
const { T, CUT, SEG, END, WD } = await K.timing('ventana');

// =============== EXTERIOR: wet street at night ===============
const EX = new THREE.Group();
{ const g = L.pmesh(new THREE.PlaneGeometry(300, 300), L.paint('#2f5a34', 'grass', { scale: .4 }), false); g.rotation.x = -Math.PI / 2; EX.add(g);
  const path = L.pmesh(new THREE.PlaneGeometry(1.6, 4.4), L.paint('#a89a88', 'stone', { scale: .8, rough: .3 }), false); path.rotation.x = -Math.PI / 2; path.position.set(-2, .02, 2.2); EX.add(path);
  const side = L.pmesh(new THREE.PlaneGeometry(300, 2.4), L.paint('#8a8a92', 'stone', { scale: .7, rough: .25 }), false); side.rotation.x = -Math.PI / 2; side.position.set(0, .04, 5.6); EX.add(side);
  const road = L.pmesh(new THREE.PlaneGeometry(300, 7), L.paint('#26282f', 'gravel', { scale: .5, rough: .12, metal: .35 }), false); road.rotation.x = -Math.PI / 2; road.position.set(0, .03, 10.3); EX.add(road);
  for (let x = -60; x < 60; x += 5) { const d = L.pbox(2.2, .02, .2, '#e8e2d0', 'grain', { rough: .3 }); d.position.set(x, .045, 10.3); EX.add(d); }
  // puddles (mirror-ish dark ellipses)
  for (const [x, z, s] of [[-1, 8.6, 1.6], [3.4, 9.6, 1.2], [6.5, 11.4, 2], [-4.5, 11, 1.4]]) { const p = new THREE.Mesh(new THREE.CircleGeometry(s, 28), new THREE.MeshStandardMaterial({ color: '#0e1424', roughness: .02, metalness: .9 })); p.rotation.x = -Math.PI / 2; p.scale.y = .55; p.position.set(x, .05, z); EX.add(p); }
  const body = L.rbox(11, 4.6, 7, .15, '#d8c2a0', 'plaster', { scale: .6 }); body.position.set(0, 2.3, -3.5); EX.add(body);
  const rf = L.pmesh(new THREE.CylinderGeometry(4.6, 4.6, 12, 3, 1), L.paint('#7a3430', 'metal', { scale: .8, rough: .5 })); rf.rotation.z = Math.PI / 2; rf.rotation.x = Math.PI / 2; rf.scale.set(1, 1, .5); rf.position.set(0, 5.9, -3.5); EX.add(rf);
  const chim = L.rbox(.9, 2, .9, .05, '#8a4a3a', 'stone'); chim.position.set(3.4, 6.8, -4); EX.add(chim);
  for (const x of [-4.5, 4.5]) for (let i = 0; i < 6; i++) { const p = L.rbox(.14, .9, .14, .03, '#f4f0e6', 'wood'); p.position.set(x + (x < 0 ? -i * .7 : i * .7), .45, 3.6); EX.add(p); }
  for (const [x, z, s] of [[-8.5, -2, 1.3], [8.8, -1, 1.5], [-12, -6, 1.6], [13, -7, 1.7]]) { const t = TK.tree(s, x); t.position.set(x, 0, z); EX.add(t); }
  for (const [lx, lz] of [[-5.5, 6.6], [7.5, 6.6]]) { const lamp = new THREE.Group(); const lp = L.pmesh(new THREE.CylinderGeometry(.07, .09, 4.4, 8), L.paint('#2f3540', 'metal')); lp.position.y = 2.2; lamp.add(lp);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.26, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffd890', toneMapped: false })); bulb.position.y = 4.45; lamp.add(bulb); lamp.position.set(lx, 0, lz); EX.add(lamp);
    const ll = new THREE.PointLight('#ffc878', 22, 16, 1.3); ll.position.set(lx, 4.3, lz); EX.add(ll); }
  // neighbouring houses left/right, dark
  for (const [x, c] of [[-16, '#9ab0c8'], [16, '#c8a8a0']]) { const h = TK.house(7, 6, c, '#3a3040', 0, { h: 3.6 }); h.position.set(x, 0, -3); h.scale.setScalar(1.3); EX.add(h); } }
const exDoor = new THREE.Group(); exDoor.position.set(-2.65, 0, .02); EX.add(exDoor);
{ const lf = L.rbox(1.3, 2.5, .1, .04, '#5a2a22', 'wood'); lf.position.set(.65, 1.25, 0); exDoor.add(lf); const kn = L.pmesh(new THREE.SphereGeometry(.07, 10, 8), L.paint('#e0b040', 'metal', { metal: .6 })); kn.position.set(1.12, 1.2, .1); exDoor.add(kn); }
const bell = L.rbox(.12, .18, .06, .03, '#f4f0e6', 'metal'); bell.position.set(-.95, 1.35, .04); EX.add(bell);
const doorHole = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.5), new THREE.MeshBasicMaterial({ color: '#ffe0a0', toneMapped: false })); doorHole.position.set(-2, 1.25, .005); EX.add(doorHole);
const winM = new THREE.MeshStandardMaterial({ color: '#1a2238', emissive: '#ffb040', emissiveIntensity: 0, roughness: .2, metalness: .3 });
const exWin = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.6), winM); exWin.position.set(2.2, 2.3, .01); EX.add(exWin);
const holeM = new THREE.MeshBasicMaterial({ color: '#05060a', toneMapped: false }); const hole = new THREE.Mesh(new THREE.CircleGeometry(.42, 9), holeM); hole.position.set(2.0, 2.2, .02); hole.visible = false; EX.add(hole);
{ const fr = L.rbox(2.4, .12, .12, .03, '#f4f0e6', 'wood'); for (const y of [1.48, 3.12]) { const f = fr.clone(); f.position.set(2.2, y, .05); EX.add(f); } const bar = L.rbox(.1, 1.7, .1, .03, '#f4f0e6', 'wood'); bar.position.set(2.2, 2.3, .05); EX.add(bar); }
const win2M = new THREE.MeshStandardMaterial({ color: '#1a2238', emissive: '#ffb040', emissiveIntensity: 0, roughness: .3 });
const exWin2 = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), win2M); exWin2.position.set(-4, 2.6, .01); EX.add(exWin2);
const winLt = new THREE.PointLight('#ffc070', 0, 9, 1.5); winLt.position.set(2.2, 2.3, 1.6); EX.add(winLt);
const porchLt = new THREE.PointLight('#ffd890', 0, 8, 1.5); porchLt.position.set(-2, 2.6, 1.6); EX.add(porchLt);
const dawnLt = new THREE.PointLight('#ffb070', 0, 40, 1.1); dawnLt.position.set(-10, 8, 14); EX.add(dawnLt);
const moon = new THREE.Mesh(new THREE.SphereGeometry(4, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff4d8', toneMapped: false })); moon.position.set(-30, 34, -90); EX.add(moon);
const patrol = X.makeCar('#f4f4f8', { police: true, stripe: '#1a2a6a', roof: '#1a2a6a' }); patrol.rotation.y = Math.PI / 2; patrol.position.set(-40, 0, 10.3); EX.add(patrol);
const rock3 = L.rockMass(.11, '#8a8a8e', 'rockStrata', { seed: 5, sy: .8, rough: .2 }); EX.add(rock3); rock3.visible = false;

// =============== INTERIOR: living room + kitchen corner (dark, then gas) ===============
const R = TK.room({ wall: '#7f8eb8', wall2: '#8a9ac4', floor: '#9a6a44', door: '#5a2a22', lampI: 0 }); const LR = R.G;
R.bed.visible = false; R.desk.visible = false;
{ const { g, t } = R.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0a1030'); gr.addColorStop(1, '#2a3a70'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff4d8'; g.beginPath(); g.arc(70, 60, 22, 0, 7); g.fill(); t.needsUpdate = true; }
const sofa = new THREE.Group(); sofa.position.set(2.6, 0, -1.9); LR.add(sofa);
{ const s = L.rbox(3.0, .55, 1.1, .2, '#3f7fd8', 'grain'); s.position.y = .45; sofa.add(s); const b = L.rbox(3.0, 1.0, .35, .15, '#3f7fd8', 'grain'); b.position.set(0, 1.0, -.45); sofa.add(b); }
const stove = new THREE.Group(); stove.position.set(-3.4, 0, -2.3); LR.add(stove);
{ const b = L.rbox(1.4, 1.0, .9, .06, '#e8e8ee', 'metal', { metal: .3, rough: .35 }); b.position.y = .5; stove.add(b);
  for (const [x, z] of [[-.33, -.18], [.33, -.18], [-.33, .2], [.33, .2]]) { const r = L.pmesh(new THREE.TorusGeometry(.13, .03, 8, 18), L.paint('#2a2a30', 'metal')); r.rotation.x = Math.PI / 2; r.position.set(x, 1.02, z); stove.add(r); }
  const oven = L.rbox(1.0, .5, .03, .04, '#1c1e26', 'metal', { rough: .2 }); oven.position.set(0, .45, .46); stove.add(oven); }
const knobs = []; for (let i = 0; i < 4; i++) { const k = L.pmesh(new THREE.CylinderGeometry(.06, .06, .06, 14), L.paint('#1c1e26', 'metal')); k.rotation.x = Math.PI / 2; k.position.set(-3.85 + i * .3, .88, -1.82); LR.add(k); knobs.push(k); }
const counter = L.rbox(2.2, 1.0, .9, .05, '#c8885a', 'wood'); counter.position.set(-1.6, .5, -2.4); LR.add(counter);
const glassShards = new THREE.Group(); LR.add(glassShards); glassShards.visible = false;
for (let i = 0; i < 18; i++) { E.srand(i * 13 + 1); const m = new THREE.Mesh(new THREE.CircleGeometry(E.rr(.04, .12), 3), new THREE.MeshStandardMaterial({ color: '#d8f0ff', roughness: .05, metalness: .6, emissive: '#405060', side: THREE.DoubleSide })); m.rotation.set(-Math.PI / 2, 0, E.rr(0, 6)); m.position.set(-1.6 + E.rr(-1.1, 1.1), .03, -2 + E.rr(0, 1.6)); glassShards.add(m); }
const rockIn = L.rockMass(.11, '#8a8a8e', 'rockStrata', { seed: 5, sy: .8, rough: .2 }); LR.add(rockIn);
const moonLt = new THREE.PointLight('#8aa8ff', 6, 12, 1.4); moonLt.position.set(-1.6, 3, -1); LR.add(moonLt);
const roomLt = new THREE.PointLight('#fff0d8', 0, 16, 1.2); roomLt.position.set(0, 4.5, 2); LR.add(roomLt);
const gasLt = new THREE.PointLight('#9aff70', 0, 14, 1.2); gasLt.position.set(-2.5, 2, 0); LR.add(gasLt);

// =============== BEDROOM: the family asleep ===============
const BR = TK.room({ wall: '#8a7ab8', wall2: '#9686c4', floor: '#8a5a3a', door: '#5a2a22', bedFrame: '#6a3e22', blanket: '#e8a83a', lampI: 0 }); const BD = BR.G;
BR.desk.visible = false; BR.bed.position.set(0, 0, -1.7); BR.bed.rotation.y = Math.PI / 2; BR.bed.scale.set(1.25, 1, 1.05);
{ const { g, t } = BR.sky.userData; g.fillStyle = '#0a1030'; g.fillRect(0, 0, 256, 256); t.needsUpdate = true; } BR.win.position.x = 3.2;
const bdLt = new THREE.PointLight('#7a9aff', 7, 12, 1.4); bdLt.position.set(0, 3.5, 1.5); BD.add(bdLt);
const bdGas = new THREE.PointLight('#9aff70', 0, 12, 1.2); bdGas.position.set(-1.5, 2.5, 0); BD.add(bdGas);
const frameB = TK.board(300, 240, 1.2, (g, w, h) => { g.fillStyle = '#fff4e0'; g.fillRect(0, 0, w, h); g.lineWidth = 18; g.strokeStyle = '#8a5a34'; g.strokeRect(9, 9, w - 18, h - 18); for (const [x, c, hh] of [[90, '#3f7fd8', 1], [150, '#ffc23a', .7], [210, '#e8453c', .95]]) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, 190 - 110 * hh, 20, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.fillStyle = c; g.beginPath(); g.ellipse(x, 200 - 45 * hh, 22, 45 * hh, 0, 0, 7); g.fill(); g.stroke(); } });
frameB.position.set(-2.6, 3.3, -2.88); BD.add(frameB);

// =============== cast ===============
const tomas = new Toon({ shirt: '#2f6ad0', pants: '#2a2f3a', hat: 'beanie', hatColor: '#e8453c', hair: { color: '#2a1a12', style: 'side' }, seed: 4 });
const vecino = new Toon({ shirt: '#9ad0a8', pants: '#5a9a70', pattern: 'vstripes', patternColor: '#e8fff0', hair: { color: '#3a2a20', style: 'bowl' }, beard: '#3a2a20', build: 'stout', seed: 9 });
const mama = new Toon({ shirt: '#f0a0c0', pants: '#c86a90', pattern: 'vstripes', patternColor: '#fff0f6', hair: { color: '#6a3a1e', style: 'bun' }, h: 1.7, seed: 13 });
const nino = new Toon({ shirt: '#ffd23f', pants: '#3a6ad8', pattern: 'stripes', patternColor: '#ffffff', hair: { color: '#3a2214', style: 'spiky' }, build: 'kid', seed: 15 });
const poli = new Toon({ shirt: '#26386a', pants: '#1a2440', hat: 'cap', hatColor: '#1a2440', tie: '#111622', hair: { color: '#1a1410', style: 'side' }, build: 'stout', seed: 21 });
const cast = [tomas, vecino, mama, nino, poli];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); X.lie(c, false); });
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
const rockHand = (side = 1, s = 1) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y - 6); g.scale(s, s); g.beginPath(); g.moveTo(-34, 4); g.quadraticCurveTo(-36, -30, -6, -34); g.quadraticCurveTo(30, -36, 36, -6); g.quadraticCurveTo(40, 26, 6, 30); g.quadraticCurveTo(-30, 34, -34, 4); g.fillStyle = '#8e8e94'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#b4b4ba'; g.beginPath(); g.ellipse(-8, -14, 14, 8, -.4, 0, 7); g.fill(); g.restore(); };
const phoneHand = (side = 1) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y - 20); g.rotate(-.2); g.fillStyle = '#1e1b24'; g.beginPath(); g.roundRect(-22, -44, 44, 88, 10); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#7fd0ff'; g.fillRect(-15, -34, 30, 60); g.restore(); };
const blanket = (col) => (g, J) => { g.save(); const y0 = J.chin + 40; g.beginPath(); g.moveTo(80, y0 + 30); g.quadraticCurveTo(300, y0 - 30, 520, y0 + 30); g.lineTo(540, 1000); g.lineTo(60, 1000); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.globalAlpha = .25; g.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) g.fillRect(90, y0 + 90 + i * 150, 420, 30); g.restore(); };
const wrap = (col) => (g, b) => { g.save(); const y0 = b.tTop - 18, y1 = b.tBot + 30, w = b.Ta * 1.22; const path = () => { g.beginPath(); g.moveTo(b.cx - w * .55, y0); g.quadraticCurveTo(b.cx, y0 - 40, b.cx + w * .55, y0); g.quadraticCurveTo(b.cx + w * 1.15, y0 + 40, b.cx + w, y1); g.quadraticCurveTo(b.cx, y1 + 40, b.cx - w, y1); g.quadraticCurveTo(b.cx - w * 1.15, y0 + 40, b.cx - w * .55, y0); g.closePath(); };
  path(); g.fillStyle = col; g.fill(); g.save(); path(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 14; for (let i = -4; i < 6; i++) { g.beginPath(); g.moveTo(b.cx - w * 1.2 + i * 60, y0 - 50); g.lineTo(b.cx - w * 1.2 + i * 60 + 40, y1 + 60); g.stroke(); } g.strokeStyle = 'rgba(200,40,40,.35)'; for (let y = y0 + 40; y < y1; y += 70) { g.beginPath(); g.moveTo(b.cx - w * 1.3, y); g.lineTo(b.cx + w * 1.3, y); g.stroke(); } g.restore(); path(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.restore(); };
const sirenWash = (t, a = 1) => { if (a <= 0) return; const p = Math.floor(t * 6) % 2; ctx.save(); const gr = ctx.createLinearGradient(p ? 0 : W, 0, p ? W : 0, 0); gr.addColorStop(0, p ? 'rgba(255,30,30,.30)' : 'rgba(40,80,255,.30)'); gr.addColorStop(.6, 'rgba(0,0,0,0)'); ctx.globalAlpha = a; ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.restore(); };
const dingText = (t, t0, x, y, s = 90) => { if (t < t0 || t > t0 + .32) return; E.bigText('DING', x, y, s, { scale: backOut(t0, t0 + .1, t), color: '#ffd23f', rot: (Math.floor(t0 * 10) % 2 ? .1 : -.1), alpha: 1 - ss(t0 + .2, t0 + .32, t) }); };

const ENV = {
  night: { skyTop: '#070d2e', skyBot: '#1e2c60', fog: ['#141e44', 30, 140], stars: true, hemiSky: '#7a8ad8', hemiGround: '#20202e', hemiI: .95, sunI: 1.2, sunColor: '#a8b8ff', sunDir: [-.5, .9, .7], exposure: 1.25, tint: '#d4dcff' },
  dark: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#5a70b8', hemiGround: '#151520', hemiI: .7, sunI: .6, sunColor: '#90a8ff', sunDir: [.4, .9, .9], exposure: 1.1, tint: '#b0c0ff' },
  gas: { skyTop: '#223', skyBot: '#334', fog: ['#2a4a20', 4, 18], hemiSky: '#9ad880', hemiGround: '#1a2a14', hemiI: .8, sunI: .6, sunColor: '#b0ff90', sunDir: [.4, .9, .9], exposure: 1.1, tint: '#c8f0b0' },
  dawn: { skyTop: '#4a5aa8', skyBot: '#ffb488', fog: ['#e8a888', 40, 180], hemiSky: '#ffd8c0', hemiGround: '#4a3a3a', hemiI: 1.2, sunI: 2.2, sunColor: '#ffb070', sunDir: [-.8, .35, .8], exposure: 1.18, tint: '#fff0e0' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const exL = (win, porch, door, win2 = win) => { winM.emissiveIntensity = win * 1.7; win2M.emissiveIntensity = win2 * 1.6; winLt.intensity = win * 12; porchLt.intensity = porch * 14; exDoor.rotation.y = -door * 1.6; doorHole.visible = door > .02; dawnLt.intensity = 0; patrol.userData.siren(0, 0); };
const WIN = v3(2.0, 2.2, 0); // impact point

// ===================== SHOTS =====================
// 0a — "A las 3 de la mañana, Tomás…" the wet street, lamps, the dark house; Tomás on the sidewalk, staring
const tAga = T(0, 'agarró'), tRom = T(0, 'rompió'), tVen = T(0, 'ventana'), C1 = CUT(1), tTres = T(0, '3');
S(0, tAga - .08, 'EX', 'night', (t, lt) => {
  only(EX, tomas); exL(0, 0, 0); hole.visible = false; const k = easeOut(0, tAga, lt);
  tomas.set(1.6, 0, 6.4); tomas.draw({ back: true, face: 'neutral', facing: -1, armL: [12, 10], armR: [-12, -10], blink: bl(t, 1) });
  E.cam(v3(lerp(-.8, .2, k), lerp(3.0, 2.5, k), lerp(15, 13, k)), v3(1.3, 2.0, 2.5), 46, lerp(-4, -1, k)); lens = { focus: 8, blur: 5 };
  fx = (t) => { TK.title(t, ['ROMPIÓ LA VENTANA', 'DE SU VECINO', 'A LAS 3 AM'], tAga - .15, ['#ffffff', '#ffffff', '#ffd23f'], 250, 104); if (t > tTres - .05) F.pill('3:00 AM', W / 2, 640, 74, '#2a3a8a', tTres - .05, t); E.vignette(.5); };
});
// 0b — "…agarró una piedra…" low close: he crouches, picks up a rock, determined
S(tAga - .08, tRom - .06, 'EX', 'night', (t, lt) => {
  only(EX, tomas); exL(0, 0, 0); const up = easeOut(tAga + .25, tRom - .1, t);
  tomas.set(1.6, 0, 6.4); tomas.draw({ face: 'determined', facing: -1, look: [-.4, lerp(.8, 0, up)], lean: lerp(38, 8, up), armL: [lerp(20, 30, up), 10], armR: [lerp(-20, -60, up), lerp(-10, -80, up)], legL: [lerp(50, 8, up), lerp(-70, 0, up)], legR: [lerp(-10, -6, up), lerp(-40, 0, up)], extra: rockHand(0, 1.1), headTilt: -4 });
  E.cam(v3(lerp(2.6, 2.4, lt), lerp(1.0, 1.3, up), lerp(9.0, 8.6, lt)), v3(1.6, lerp(.9, 1.35, up), 6.4), 40, 3); lens = { focus: 2.5, blur: 12 };
  fx = (t) => { if (t > T(0, 'piedra') - .05) F.pill('UNA PIEDRA', W / 2, 330, 80, '#5a5a66', T(0, 'piedra') - .05, t); E.vignette(.45); };
});
// 0c — "…y rompió la ventana de su vecino." the throw, the rock flying, the glass exploding in slow motion
S(tRom - .06, C1, 'EX', 'night', (t, lt) => {
  only(EX, tomas); exL(0, 0, 0); const fly = clamp((t - tRom) / (tVen - tRom)); hole.visible = t > tVen; const hit = t > tVen;
  tomas.set(1.6, 0, 6.4); tomas.draw({ face: 'furious', facing: -1, look: [-1, -.6], lean: -10, armL: [-40, -20], armR: hit || fly > .1 ? [-150 + fly * 120, -10] : [-160, -40], legL: [20, 0], legR: [-20, 0], extra: fly < .05 ? rockHand(0, 1.1) : null });
  rock3.visible = !hit && fly > 0; if (rock3.visible) { rock3.position.set(lerp(1.4, WIN.x, fly), lerp(1.9, WIN.y, fly) + Math.sin(fly * Math.PI) * 1.2, lerp(6.2, WIN.z + .05, fly)); rock3.rotation.set(t * 14, t * 9, 0); }
  const slow = hit ? easeOut(tVen, C1, t) : 0;
  E.cam(v3(lerp(5.6, 5.0, fly) - slow * .3, lerp(2.0, 2.3, fly), lerp(6.0, 4.6, fly) - slow * .5), v3(lerp(3.2, 2.2, fly), 2.3, lerp(3, .2, fly)), 44, shake(t, tVen, .9, .5) + 4); lens = { focus: lerp(5, 3.4, fly), blur: 9 };
  fx = (t) => { const [sx, sy] = TK.toScreen(WIN.x, WIN.y, WIN.z); if (hit) { E.flash((1 - (t - tVen) / .25) * .7); X.cracks(sx, sy, 300, 1); X.shards(t, tVen, sx, sy, { n: 34, speed: 700, life: 1.4, grav: .6 }); TK.stamp('¡CRASH!', W / 2, 330, 140, tVen + .02, t, -.1, '#ffffff'); } E.vignette(.5); };
}, { hard: true });
// 1 — "Los vidrios cayeron dentro de la casa." inside, in the dark: shards rain on the floor, the rock rolls
const C2 = CUT(2), tCay = T(1, 'cayeron');
S(C1, C2, 'LR', 'dark', (t, lt) => {
  only(LR); roomLt.intensity = 0; R.lampLight.intensity = 0; gasLt.intensity = 0; glassShards.visible = t > tCay; const rk = easeOut(C1, C1 + .9, t);
  rockIn.visible = true; rockIn.position.set(lerp(-1.6, -.4, rk), .11 + Math.abs(Math.sin(rk * 9)) * (1 - rk) * .6, lerp(-2.6, -.8, rk)); rockIn.rotation.set(rk * 20, rk * 7, 0);
  E.cam(v3(lerp(1.4, 1.0, lt), lerp(1.2, 1.0, lt), lerp(3.4, 3.0, lt)), v3(-1.2, 1.2, -2), 46, -3); lens = { focus: 3.6, blur: 7 };
  fx = (t) => { const [sx, sy] = TK.toScreen(-1.6, 3.1, -2.88); X.shards(t, C1 - .05, sx, sy, { n: 30, speed: 260, life: 1.3, grav: 1.4, size: .8 }); E.vignette(.6); };
});
// 2 — "Se encendieron las luces." the house wakes: window after window, the porch
const C3 = CUT(3), tLuc = T(2, 'luces.');
S(C2, C3, 'EX', 'night', (t, lt) => {
  only(EX, tomas); hole.visible = true; const on1 = ss(SEG(2), SEG(2) + .15, t), on2 = ss(tLuc - .1, tLuc + .05, t);
  exL(on1, on2, 0, on2);
  tomas.set(1.6, 0, 6.4); tomas.draw({ back: true, face: 'neutral', facing: -1, armL: [10, 10], armR: [-10, -10] });
  E.cam(v3(1.0, 2.6, lerp(13.5, 12, easeOut(0, C3 - C2, lt))), v3(1.3, 2.1, 0), 46, 0); lens = { focus: 11, blur: 4 };
  fx = (t) => { E.flash((on1 - ss(SEG(2) + .15, SEG(2) + .5, t)) * .25, '255,220,150'); E.vignette(.45); };
}, { hard: true });
// 3 — "El vecino salió gritando, furioso, y llamó a la policía." the door bangs open, pajamas, steam, phone
const C4 = CUT(4), tSal = T(3, 'salió'), tGri = T(3, 'gritando,'), tFur = T(3, 'furioso,'), tLla = T(3, 'llamó'), tPol = T(3, 'policía.');
S(C3, C4, 'EX', 'night', (t, lt) => {
  only(EX, vecino); hole.visible = true; const open = easeOut(tSal - .2, tSal + .15, t); exL(1, 1, open); const step = easeOut(tSal, tGri + .3, t);
  vecino.set(lerp(-2, -1.4, step), 0, lerp(-.4, 1.4, step)); vecino.draw({ face: t > tFur ? 'furious' : 'scream', facing: 1, look: [.8, 0], lean: -6, armL: t > tLla ? [40, 30] : [150 + Math.sin(t * 14) * 20, 30], armR: t > tLla ? [-150, -60] : [-150 - Math.sin(t * 14) * 20, -30], mouthOpen: 1, talk: talk(t, tGri, tLla), extra: t > tLla ? phoneHand(0) : null, sticker: t > tFur ? 'steam' : 'vein', stickerK: 1 + .15 * Math.sin(t * 10) });
  E.cam(v3(lerp(1.0, .3, easeOut(0, C4 - C3, lt)), 1.75, lerp(5.4, 4.6, easeOut(0, C4 - C3, lt))), v3(-1.3, 1.45, 1.2), 42, shake(t, tSal, .4, .3) - 2); lens = { focus: 4.6, blur: 10 };
  fx = (t) => { if (t > tGri && t < tLla) X.speech('¡¿ESTÁS LOCO?!', W / 2 + 120, 360, 72, tGri, t, { tail: -1 });
    if (t > tLla) TK.phone(W - 230, 520, 230, (g, sw, sh) => { g.fillStyle = '#18233a'; g.fillRect(0, 0, sw, sh); TK.text(g, '911', sw / 2, sh * .32, 70, '#ffffff'); TK.text(g, 'POLICÍA', sw / 2, sh * .45, 34, '#7fd0ff'); g.fillStyle = '#e8453c'; g.beginPath(); g.arc(sw / 2, sh * .78, 34, 0, 7); g.fill(); }, { rot: .08, scale: backOut(tLla, tLla + .2, t) });
    if (t > tPol - .05) F.pill('LLAMÓ A LA POLICÍA', W / 2, 330, 70, '#2a4aa8', tPol - .05, t); E.vignette(.45); };
}, { hard: true });
// 4 — "Tomás no dijo nada." tight on Tomás, silent, jaw set, eyes on the house
const C5 = CUT(5), tNad = T(4, 'nada.');
S(C4, C5, 'EX', 'night', (t, lt) => {
  only(EX, tomas); exL(1, 1, 1);
  tomas.set(1.6, 0, 6.4); tomas.draw({ face: 'determined', facing: -1, look: [-1, -.3], armL: [10, 10], armR: [-10, -10], blink: bl(t, 2), headTilt: -2 });
  E.cam(v3(lerp(3.0, 2.8, lt), 1.62, lerp(8.6, 8.1, lt)), v3(1.6, 1.5, 6.4), 36, 1); lens = { focus: 2.2, blur: 13 };
  fx = (t) => { if (t > tNad - .3) X.speech('…', W / 2 - 220, 420, 90, tNad - .3, t, { tail: 1 }); E.vignette(.55); };
});
// 5 — "Solo se quedó ahí, parado, mirando la casa." behind him, the whole lit house; the neighbour ranting on the porch
const C6 = CUT(6), tMir = T(5, 'mirando');
S(C5, C6, 'EX', 'night', (t, lt) => {
  only(EX, tomas, vecino); exL(1, 1, 1);
  tomas.set(1.6, 0, 6.4); tomas.draw({ back: true, face: 'neutral', facing: -1, armL: [10, 10], armR: [-10, -10] });
  vecino.set(-1.2, 0, 2.2); vecino.draw({ face: 'furious', facing: 1, look: [1, 0], armL: [140 + Math.sin(t * 12) * 25, 30], armR: [-60, -40], extra: phoneHand(0), mouthOpen: 1, talk: talk(t, C5, C6), sticker: 'steam', stickerK: 1 });
  const k = easeOut(0, C6 - C5, lt); E.cam(v3(lerp(2.4, 2.0, k), lerp(1.4, 1.6, k), lerp(10.6, 9.4, k)), v3(.6, 1.9, 1.5), 44, 0); lens = { focus: 3.6, blur: 6 };
  fx = (t) => { if (t > tMir) F.pill('MIRANDO LA CASA', W / 2, 330, 72, '#3a3a5a', tMir, t); E.vignette(.5); };
});
// 6 — "Cuando llegó la patrulla, el policía entró…" the patrol car slides up the wet road, sirens; the officer walks in
const C7 = CUT(7), tPat = T(6, 'patrulla,'), tEnt = T(6, 'entró…');
S(C6, C7, 'EX', 'night', (t, lt) => {
  only(EX, tomas, poli, vecino); exL(1, 1, 1); const arr = easeOut(C6 - .2, tPat + .5, t); patrol.position.set(lerp(-22, 1.6, arr), 0, 10.3); patrol.userData.siren(t, 1);
  const walk = clamp((t - tPat - .5) / (tEnt - tPat)); poli.group.visible = t > tPat + .3;
  poli.set(lerp(1.4, -1.9, walk), 0, lerp(8.8, .9, walk)); poli.draw(Object.assign(E.walkPose(t, 1.3, .9), { back: walk > .3, face: 'stern', facing: -1, look: [-.6, -.3] }));
  tomas.set(3.6, 0, 6.4); tomas.draw({ face: 'worried', facing: -1, look: [-1, -.2], armL: [10, 10], armR: [-10, -10] });
  vecino.set(-3.4, 0, 2.6); vecino.draw({ face: 'furious', facing: 1, look: [1, 0], armL: [130, 30], armR: [-30, -10], extra: phoneHand(0) });
  E.cam(v3(lerp(4.6, 3.8, easeOut(0, C7 - C6, lt)), 2.4, lerp(18.5, 17.5, lt)), v3(.4, 1.3, 6.5), 46, -2); lens = { focus: 11, blur: 4 };
  fx = (t) => { sirenWash(t, ss(C6, tPat, t)); if (t > tPat - .05) F.pill('PATRULLA', W / 2, 330, 80, '#1a2a6a', tPat - .05, t); };
}, { hard: true });
// 7 — "…y salió corriendo a abrir todas las puertas." the officer bursts out, nose covered, flinging doors open
const C8 = CUT(8), tCor = T(7, 'corriendo'), tPue = T(7, 'puertas.');
S(C7, C8, 'EX', 'night', (t, lt) => {
  only(EX, poli); exL(1, 1, 1); patrol.position.set(1.6, 0, 10.3); patrol.userData.siren(t, 1); const run = easeOut(tCor - .2, C8, t);
  poli.set(lerp(-2, -.9, run), 0, lerp(.4, 1.9, run)); poli.draw(Object.assign(E.runPose(t, 1.7), { face: 'terror', facing: 1, look: [.6, 0], armR: [-160, -60], sticker: 'sweat', stickerK: 1.4 }));
  E.cam(v3(lerp(1.4, 1.0, lt), 1.6, lerp(8.0, 7.2, lt)), v3(-1.4, 1.4, 1.2), 44, shake(t, C7 + .1, .3, .4) + 3); lens = { focus: 4.6, blur: 10 };
  fx = (t) => { sirenWash(t, .8); E.speedLines(t, .35 * ss(tCor - .2, tCor, t), 'radial'); if (t > tPue - .05) TK.stamp('¡ABRAN TODO!', W / 2, 330, 104, tPue - .05, t, -.08, '#ffd23f'); };
}, { hard: true });
// 8 — "La casa estaba llena de gas." inside: the stove knob open, green haze rolling through the room
const C9 = CUT(9), tGas = T(8, 'gas.'), tLle = T(8, 'llena');
S(C8, C9, 'LR', 'gas', (t, lt) => {
  only(LR); roomLt.intensity = 6; R.lampLight.intensity = 0; gasLt.intensity = 10 + 3 * Math.sin(t * 3); glassShards.visible = true; rockIn.position.set(-.4, .11, -.8); knobs[1].rotation.z = 1.4;
  const k = easeIn(C8, C9, t); E.cam(v3(lerp(.4, -1.8, k), lerp(1.6, 1.2, k), lerp(3.2, .4, k)), v3(-3.25, .95, -1.9), 44, lerp(0, -5, k)); lens = { focus: lerp(4, 1.6, k), blur: 10 };
  fx = (t) => { X.gas(t, ss(C8, tLle, t), { n: 9, wash: .32 }); const [kx, ky] = TK.toScreen(-3.55, .88, -1.8); F.pulse(kx, ky, t, C8 + .2, '140,255,90', 20, 110); if (t > tGas - .05) TK.stamp('¡GAS!', W / 2, 340, 160, tGas - .05, t, -.08, '#7fe05a'); F.alarm(t, .4 * ss(tGas, tGas + .2, t)); };
}, { hard: true });
// 9 — "Tomás lo había olido desde la calle." flashback: walking home, a green ribbon of smell drifts from the house
const C10 = CUT(10), tOli = T(9, 'olido');
S(C9, C10, 'EX', 'night', (t, lt) => {
  only(EX, tomas); exL(0, 0, 0); hole.visible = false; const k = easeOut(C9, tOli + .2, t);
  tomas.set(lerp(6, 3.6, k), 0, 6.6); tomas.draw(Object.assign(t < tOli ? E.walkPose(t, 1, .7) : {}, { face: t > tOli + .1 ? 'shock' : 'suspicious', facing: -1, look: [-1, -.3], lean: t > tOli ? -6 : 0, extra: X.smell(ss(C9 + .3, tOli, t), t), sticker: t > tOli + .1 ? 'exclaim' : null, stickerK: backOut(tOli + .1, tOli + .3, t) }));
  E.cam(v3(lerp(7, 5.6, k), 1.7, 10.6), v3(lerp(4.6, 3.2, k), 1.5, 5), 42, 0); lens = { focus: 4.6, blur: 7 };
  fx = (t) => { X.gas(t, .45, { n: 4, wash: .05 }); TK.sepiaFrame(t, C9); if (t > C9 + .1) F.pill('ANTES…', W / 2, 330, 76, '#7a4a1a', C9 + .1, t); };
}, { hard: true });
// 10 — "Tocó el timbre diez veces." finger on the bell, a counter racing to 10, DING DING DING
const C11 = CUT(11), tTim = T(10, 'timbre'), tDie = T(10, 'diez');
S(C10, C11, 'EX', 'night', (t, lt) => {
  only(EX, tomas); exL(0, 0, 0); hole.visible = false; const n = Math.min(10, Math.max(0, Math.floor((t - C10 - .05) / ((C11 - C10 - .1) / 10)) + 1));
  const press = ((t - C10) % ((C11 - C10) / 10)) < .06;
  tomas.set(-.9, 0, .75); tomas.draw({ face: n > 6 ? 'terror' : 'worried', facing: -1, look: [-.6, -.2], armL: [10, 10], armR: [-95 + (press ? 6 : 0), -40], lean: press ? 4 : 0, sticker: n > 4 ? 'sweat' : null, stickerK: 1 + n * .05, extra: X.smell(.6, t) });
  E.cam(v3(lerp(.6, .3, lt), 1.5, lerp(3.4, 3.0, lt)), v3(-1.1, 1.35, .3), 42, 2); lens = { focus: 2.8, blur: 10 };
  fx = (t) => { TK.sepiaFrame(t); for (let i = 0; i < n; i++) dingText(t, C10 + .05 + i * (C11 - C10 - .1) / 10, W / 2 + (i % 2 ? 220 : -220), 520 + (i % 3) * 70, 80); F.pill(`${n} / 10`, W / 2, 330, 90, n >= 10 ? '#e8453c' : '#7a4a1a', C10, t); };
}, { hard: true });
// 11 — "Nadie abrió." the closed door; silence; Tomás steps back, lost
const C12 = CUT(12), tAbr = T(11, 'abrió.');
S(C11, C12, 'EX', 'night', (t, lt) => {
  only(EX, tomas); exL(0, 0, 0); hole.visible = false;
  tomas.set(-.6, 0, 1.8); tomas.draw({ back: true, face: 'scared', facing: -1, armL: [20, 10], armR: [-20, -10] });
  E.cam(v3(0, 1.7, lerp(6.8, 6.0, lt)), v3(-1.6, 1.5, 0), 44, 0); lens = { focus: 5.6, blur: 6 };
  fx = (t) => { TK.sepiaFrame(t); if (t > tAbr - .05) TK.stamp('NADIE ABRIÓ', W / 2, 330, 104, tAbr - .05, t, -.06, '#7a3a14'); };
});
// 12 — "Toda la familia ya estaba dormida… y no iba a despertar." the bedroom: three of them asleep in the green haze
const C13 = CUT(13), tDor = T(12, 'dormida…'), tDes = T(12, 'despertar.');
S(C12, C13, 'BD', 'gas', (t, lt) => {
  only(BD, vecino, mama, nino); bdGas.intensity = 8 + 2 * Math.sin(t * 2);
  for (const [c, x, z, col] of [[vecino, -.1, -2.15, '#e8a83a'], [nino, -.55, -1.7, '#3fb39b'], [mama, -.15, -1.2, '#e8453c']]) { X.lie(c, true, Math.PI / 2); c.set(x, 1.05, z); c.draw({ face: 'sleep', facing: 1, armL: [6, 0], armR: [-6, 0], legL: [3, 0], legR: [-3, 0], extra: blanket(col) }); }
  const k = easeOut(0, C13 - C12, lt); E.cam(v3(lerp(.6, .2, k), lerp(3.4, 2.9, k), lerp(4.6, 3.6, k)), v3(-.2, .95, -1.7), 44, 0); lens = { focus: 3.8, blur: 7 };
  fx = (t) => { X.gas(t, .8, { n: 7, wash: .25 }); X.zzz(W / 2 - 220, 760, t, 1 - ss(tDes - .4, tDes + .2, t), 1.2); E.vignette(.5 + .35 * ss(tDor, C13, t)); };
}, { hard: true });
// 13 — "Esa piedra fue lo único que los mantuvo vivos." dawn: the family outside in blankets, hugging Tomás; the rock in his hand
const tPie = T(13, 'piedra'), tViv = T(13, 'vivos.');
S(C13, END, 'EX', 'dawn', (t, lt) => {
  only(EX, tomas, vecino, mama, nino); hole.visible = true; winM.emissiveIntensity = .6; win2M.emissiveIntensity = .6; winLt.intensity = 2; porchLt.intensity = 2; exDoor.rotation.y = -1.6; doorHole.visible = true; dawnLt.intensity = 30; patrol.position.set(7.5, 0, 10.3); patrol.userData.siren(t, .35);
  const hug = easeOut(C13, tPie + .4, t);
  tomas.set(.4, 0, 6.2); tomas.draw({ face: t > tViv ? 'blissful' : 'content', facing: -1, look: [-1, .1], armL: [30, 20], armR: [lerp(-20, -130, hug), -30], extra: rockHand(1, 1) });
  vecino.set(lerp(-1.4, -.3, hug), 0, 6.0); vecino.draw({ face: 'crying', facing: 1, look: [1, 0], armL: [lerp(10, 110, hug), 30], armR: [-20, -10], extraBody: wrap('#c8b8a0'), lean: 10 * hug });
  mama.set(-1.25, 0, 5.85); mama.draw({ face: 'crying', facing: 1, armL: [80, 60], armR: [-80, -60], extraBody: wrap('#e8c8a0') });
  nino.set(-.7, 0, 6.6); nino.draw({ face: 'content', facing: 1, look: [1, -.4], armL: [100, 30], armR: [-30, -10], extraBody: wrap('#a8c8e8') });
  const k = easeOut(0, END - C13, lt); E.cam(v3(lerp(.6, .1, k), 1.6, lerp(13.6, 12.4, k)), v3(-.3, 1.2, 6.1), 42, 0); lens = { focus: 6.8, blur: 6 };
  fx = (t) => { X.rays(t, ss(C13, C13 + .6, t), W * .15, -80); const [px, py] = TK.toScreen(.4, 1.0, 6.2); if (t > tPie - .1 && t < tViv) F.pulse(px + 60, py - 40, t, tPie - .1, '255,214,90', 30, 140);
    if (t > tViv - .05) F.pill('LOS SALVÓ UNA PIEDRA', W / 2, 330, 72, '#e8453c', tViv - .05, t); TK.blackout(ss(END - .45, END, t)); };
}, { hard: true });

E.run({
  duration: END, sets: { EX, LR, BD }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, 2), 22); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.2, push: .05, kick: .14 }, xfade: 4 / 30,
});
