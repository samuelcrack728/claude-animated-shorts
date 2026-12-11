// ¿QUÉ PASARÍA SI VIAJARAS HASTA EL BORDE DEL UNIVERSO? — guion del usuario (canal curiosidades, PDF 2026-12-11),
// cartoon 3D, grado cine, 60 fps, voz narrador Jorge, ~45 s. Cabina con ventana redonda, despegue a la velocidad de la luz,
// Luna y Sol que pasan zumbando con contador, Andrómeda (le crece la barba), el camino que se estira como chicle,
// galaxias que se alejan, la burbuja de luz del universo observable, universos-burbuja, la ventana hacia la oscuridad.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as HK from './histkit.js';
import * as SPK from './space.js';
import * as C from './cosmos.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.34, contrast: .36, split: .6, grain: .03, ca: 1.6 });
const { T, CUT, SEG, END, WD } = await K.timing('borde');

// ---------- COCKPIT ----------
const CK = new THREE.Group();
{ const fl = L.pbox(9, .2, 7, '#3a3f4a', 'metal', { scale: .6 }); fl.position.set(0, -.1, 0); CK.add(fl);
  const back = L.pbox(9, 6, .2, '#e8ecf2', 'metal', { scale: .5 }); back.position.set(0, 3, -2.6); CK.add(back);
  for (const s of [-1, 1]) { const w = L.pbox(.2, 6, 7, '#d8dde6', 'metal', { scale: .5 }); w.position.set(s * 4.4, 3, .9); CK.add(w);
    for (let i = 0; i < 4; i++) { const r = L.rbox(.08, .5, 1.2, .03, '#ff7a1a', 'metal', { emissive: '#ff7a1a', ei: .4 }); r.position.set(s * 4.28, 1.2 + i * .9, -.6); CK.add(r); } }
  const ceil = L.pbox(9, .2, 7, '#c8ced8', 'metal'); ceil.position.set(0, 5.4, .9); CK.add(ceil);
  const con = L.rbox(3.6, 1.0, 1.0, .15, '#3a4a6a', 'metal'); con.position.set(0, .5, -1.7); CK.add(con);
  E.srand(8); for (let i = 0; i < 18; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.14, .05, .14), new THREE.MeshBasicMaterial({ color: ['#ff3a3a', '#3aff8a', '#ffd23f', '#3ab0ff'][i % 4], toneMapped: false })); b.position.set(-1.5 + (i % 9) * .37, 1.02, -1.95 + Math.floor(i / 9) * .35); CK.add(b); }
  const lamp = new THREE.PointLight('#e0f0ff', 10, 12, 1.4); lamp.position.set(0, 4.6, 1); CK.add(lamp); }
const VIEW = TK.board(512, 512, 3.4, null, { glow: true }); VIEW.position.set(0, 2.8, -2.48); CK.add(VIEW);
{ const fr = L.pmesh(new THREE.TorusGeometry(1.72, .14, 16, 64), L.paint('#3a4a6a', 'metal', { rough: .4 })); fr.position.set(0, 2.8, -2.45); CK.add(fr); }
// paint the round window: mode 'stars' | 'warp' | 'dark' | 'galaxy'
const paintView = (mode, t, k = 1) => { const { g, t: tx } = VIEW.userData; g.save(); g.clearRect(0, 0, 512, 512); g.beginPath(); g.arc(256, 256, 252, 0, 7); g.clip();
  g.fillStyle = mode === 'dark' ? '#000000' : '#03040e'; g.fillRect(0, 0, 512, 512); E.srand(5);
  if (mode !== 'dark' || k < 1) { for (let i = 0; i < 260; i++) { const a = E.rr(0, 7), d0 = E.rr(10, 360); const sp = mode === 'warp' ? ((d0 + t * 400) % 360) : d0; const l = mode === 'warp' ? 4 + sp * .25 : 1.4;
      g.strokeStyle = `rgba(220,235,255,${(mode === 'dark' ? 1 - k : 1) * E.rr(.4, 1)})`; g.lineWidth = E.rr(1, 3); g.beginPath(); g.moveTo(256 + Math.cos(a) * sp, 256 + Math.sin(a) * sp); g.lineTo(256 + Math.cos(a) * (sp + l), 256 + Math.sin(a) * (sp + l)); g.stroke(); } }
  if (mode === 'galaxy') C.paintGalaxy(g, 256, 256, 150, { seed: 21, tilt: .45, rot: .4, n: 1500 });
  g.restore(); tx.needsUpdate = true; };
// ---------- SPACE ----------
const SP = new THREE.Group(); SP.add(C.deepSky(5, { galaxies: 30 }));
const ship = C.ship(); SP.add(ship);
const earth = SPK.makeEarth(6); SP.add(earth.G);
const moon = SPK.makeMoon(1.6); SP.add(moon);
const sun = SPK.makeSun(4); SP.add(sun.G);
const andro = C.galaxy(240, 21, { tilt: .45, rot: .4, n: 4000 }); SP.add(andro);
// rubber road: striped ribbon from the ship to the target galaxy
const roadTx = TK.canvasTex(1024, 64, (g, w, h) => { g.fillStyle = 'rgba(80,200,255,.25)'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? 'rgba(255,210,63,.95)' : 'rgba(255,255,255,.0)'; g.fillRect(i * 64, 0, 64, h); } g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(0, 0, w, 4); g.fillRect(0, h - 4, w, 4); });
const road = new THREE.Mesh(new THREE.PlaneGeometry(1, 2.2), new THREE.MeshBasicMaterial({ map: roadTx.t, transparent: true, side: THREE.DoubleSide, toneMapped: false, depthWrite: false })); road.rotation.x = -Math.PI / 2; SP.add(road);
const goal = C.galaxy(30, 44, { arm: '255,190,150', tilt: .6 }); SP.add(goal);
const flee = []; for (let i = 0; i < 12; i++) { const gx = C.galaxy(8 + (i % 3) * 3, 60 + i, { arm: ['150,180,255', '255,190,150', '200,150,255'][i % 3], tilt: .6 }); const a = i / 12 * Math.PI * 2; gx.userData.dir = v3(Math.cos(a), Math.sin(a) * .7, -.3 + (i % 2) * .2).normalize(); gx.userData.d0 = 14 + (i % 4) * 9; SP.add(gx); flee.push(gx); }
const spaceOnly = (...vis) => { [ship, earth.G, moon, sun.G, andro, road, goal, ...flee].forEach(o => o.visible = vis.includes(o)); };

// ---------- cast ----------
const yo = new Toon({ shirt: '#f2f4f8', pants: '#dfe3ea', collar: '#ff7a1a', pattern: 'stripes', patternColor: '#ff7a1a', hair: { color: '#3a2418', style: 'side' }, seed: 9 });
const old = new Toon({ shirt: '#f2f4f8', pants: '#dfe3ea', collar: '#ff7a1a', pattern: 'stripes', patternColor: '#ff7a1a', hair: { color: '#d8d8d8', style: 'side' }, beard: '#e8e8e8', seed: 10 });
const cast = [yo, old];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const hd = Q.headTop; const bl = (t, s = 0) => E.blinkAt(t, s);
// seat belt across the chest (k: 0 open → 1 buckled)
const belt = (k) => (g, J) => { if (k <= 0) return; const [x, y] = J.head; const c = J.chin; g.save(); g.lineCap = 'round'; g.lineWidth = 22; g.strokeStyle = INK; const x0 = x - 70, y0 = c + 30, x1 = lerp(x0, x + 70, k), y1 = lerp(y0, c + 260, k); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.lineWidth = 12; g.strokeStyle = '#ffd23f'; g.stroke(); g.restore(); };

const ENV = {
  ck: { skyTop: '#101830', skyBot: '#203050', fog: null, hemiSky: '#e8f0ff', hemiGround: '#4a4a5a', hemiI: 1.25, sunI: 1.9, sunColor: '#ffffff', sunDir: [-.4, 1, .9], exposure: 1.12, tint: '#f8fbff', sky: false },
  ckOld: { skyTop: '#101830', skyBot: '#203050', fog: null, hemiSky: '#ffe8c8', hemiGround: '#5a4a3a', hemiI: 1.15, sunI: 1.6, sunColor: '#ffe0b0', sunDir: [-.4, 1, .9], exposure: 1.1, tint: '#fff2e0', sky: false },
  ckDark: { skyTop: '#000000', skyBot: '#000000', fog: null, hemiSky: '#a0b0e0', hemiGround: '#303040', hemiI: 1.15, sunI: 1.6, sunColor: '#c0d0ff', sunDir: [-.4, 1, .9], exposure: 1.0, tint: '#e8eeff', sky: false },
  space: { skyTop: '#02030a', skyBot: '#050714', fog: null, hemiSky: '#8090d0', hemiGround: '#101020', hemiI: .8, sunI: 2.8, sunColor: '#fff0d8', sunDir: [-1, .5, .8], exposure: 1.08, tint: '#ffffff', sky: false },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const chase = (x, o = {}) => E.cam(v3(x + (o.dx ?? -9), o.y ?? 2.6, o.z ?? 7) , v3(x + (o.lx ?? 3), o.ly ?? 0, o.lz ?? 0), o.fov ?? 48, o.roll ?? -3);
const fmt = (n) => Math.round(n).toLocaleString('es-ES').replace(/,/g, '.');

// ===================== SHOTS =====================
// 0a — "Te subes a una nave" buckling up in the cockpit
const tNav = T(0, 'nave'), tVel = T(0, 'velocidad'), tLuz = T(0, 'luz'), tBor = T(0, 'borde'), C1 = CUT(1);
S(0, tVel - .05, 'CK', 'ck', (t, lt) => {
  only(CK, yo); paintView('stars', t); yo.set(0, 0, -.5); yo.draw({ face: t > tNav ? 'determined' : 'grin', facing: 1, look: [.2, .3], armL: [40, -110], armR: [-30, 100], extra: belt(ss(.3, tVel - .3, t)), blink: bl(t), t });
  E.cam(v3(lerp(.6, .3, lt), 1.5, lerp(3.4, 2.9, lt)), v3(0, 1.25, -.5), 48, -2); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { TK.title(t, ['¿HASTA EL BORDE', 'DEL UNIVERSO?'], tVel + 1.4, ['#ffffff', '#ffd23f'], 300, 100); E.vignette(.4); };
}, { hard: true });
// 0b — "a la velocidad de la luz y vas directo al borde del universo." BOOM of light, the ship rockets away, camera chasing
S(tVel - .05, C1, 'SP', 'space', (t, lt) => {
  only(SP); spaceOnly(ship); const k = easeIn(tVel - .05, tVel + .6, t); const x = k * 40 + Math.max(0, t - tVel - .6) * 60;
  ship.scale.setScalar(1); ship.position.set(x, 0, 0); ship.rotation.set(.1, 0, Math.sin(t * 3) * .05); ship.userData.flame(t, .4 + k * 1.2);
  chase(x, { dx: lerp(-12, -20, k), y: lerp(2.5, 6, k), z: lerp(18, 26, k), lx: 1, roll: shake(t, tVel, 1.6, .6) * 3 - 3 }); lens = { focus: 12, blur: 0 };
  fx = (t) => { E.flash(.95 * (1 - ss(tVel - .05, tVel + .35, t)), '255,245,220'); E.speedLines(t, .55 * ss(tVel, tVel + .3, t), 'radial');
    if (t > tLuz - .1) E.bigText('300.000 KM/S', W / 2, 330, 120, { color: '#8fd8ff', stroke: INK, scale: backOut(tLuz - .1, tLuz + .15, t), rot: -.04 });
    if (t > tBor - .1) F.pill('DESTINO: EL BORDE DEL UNIVERSO', W / 2, 480, 54, '#7a3ad8', tBor - .1, t); E.vignette(.35); };
}, { hard: true });
// 1 — "Spoiler: nunca llegas." close on your face
const C2 = CUT(2), tNun = T(1, 'nunca');
S(C1, C2, 'CK', 'ck', (t, lt) => {
  only(CK, yo); paintView('warp', t); yo.set(0, 0, -.5); yo.draw({ face: t > tNun ? 'shock' : 'grin', facing: 1, look: [.1, .2], armL: [40, -110], armR: [-30, 100], extra: belt(1), sticker: t > tNun ? 'exclaim' : null, stickerK: 1.2, t });
  E.cam(v3(.4, 1.75, lerp(1.9, 1.6, lt)), v3(0, 1.45, -.5), 46, 3); lens = { focus: 2.2, blur: 11 };
  fx = (t) => { F.pill('SPOILER', W / 2, 330, 70, '#1a1a22', C1, t); if (t > tNun - .1) TK.stamp('NUNCA LLEGAS', W / 2, 500, 110, tNun - .1, t, -.07); E.vignette(.45); };
}, { hard: true });
// 2 — "Pasas la Luna en poco más de un segundo." the Moon whips past
const C3 = CUT(3), tLun = T(2, 'Luna'), tSeg = T(2, 'segundo.');
S(C2, C3, 'SP', 'space', (t, lt) => {
  only(SP); spaceOnly(ship, moon, earth.G); const x = (t - C2) * 40; ship.scale.setScalar(1); ship.position.set(x, 0, 0); ship.rotation.set(.1, 0, 0); ship.userData.flame(t, 1.4);
  earth.G.position.set(-60, -14, -40); earth.planet.rotation.y = t * .1; moon.scale.setScalar(3.2); moon.position.set((tSeg - C2) * 40 + 6, 5, -16); moon.rotation.y = t * .2;
  chase(x, { dx: -16, y: 4, z: 22, lx: 4, ly: 2, lz: -6, roll: -4 }); lens = { focus: 12, blur: 0 };
  fx = (t) => { C.counter('TIEMPO DE VIAJE', (Math.max(0, t - C2) * .62).toFixed(1).replace('.', ',') + ' S', 1540, C2 + .1, t, { size: 96 }); if (t > tLun - .1) F.pill('LA LUNA', W / 2, 330, 72, '#5a5f6a', tLun - .1, t); E.speedLines(t, .35, 'radial'); E.vignette(.35); };
}, { hard: true });
// 3 — "El Sol, en ocho minutos." the Sun roars by
const C4 = CUT(4), tSol = T(3, 'Sol,'), tOch = T(3, 'ocho');
S(C3, C4, 'SP', 'space', (t, lt) => {
  only(SP); spaceOnly(ship, sun.G); const x = (t - C3) * 40; ship.scale.setScalar(1); ship.rotation.set(.1, 0, 0); ship.position.set(x, 0, 0); ship.userData.flame(t, 1.4); sun.set(1); sun.G.position.set((tOch - C3) * 40 + 14, 3, -34); sun.face(); sun.core.rotation.y = t * .1;
  chase(x, { dx: -18, y: 4, z: 24, lx: 6, ly: 1, lz: -10, roll: 4 }); lens = { focus: 12, blur: 0 };
  fx = (t) => { const v = lerp(1.3, 500, easeIn(C3, tOch + .4, t)); C.counter('TIEMPO DE VIAJE', v < 60 ? v.toFixed(1).replace('.', ',') + ' S' : Math.floor(v / 60) + ' MIN', 1540, C3, t, { size: 96 });
    if (t > tSol - .1) F.pill('EL SOL', W / 2, 330, 72, '#e8453c', tSol - .1, t); E.flash(.15 * ss(tOch - .4, tOch, t) * (1 - ss(tOch, C4, t)), '255,220,150'); E.speedLines(t, .35, 'radial'); E.vignette(.35); };
}, { hard: true });
// 4 — "Hasta aquí todo bien." thumbs up in the cockpit
const C5 = CUT(5), tBie = T(4, 'bien.');
S(C4, C5, 'CK', 'ck', (t, lt) => {
  only(CK, yo); paintView('warp', t); yo.set(0, 0, -.5); yo.draw({ face: 'grin', facing: 1, look: [.3, .2], armL: [40, -110], armR: [-150, 30], extra: belt(1), sticker: 'sparkle', stickerK: 1.3, blink: bl(t, 2), t });
  E.cam(v3(lerp(-.5, -.3, lt), 1.4, lerp(3.0, 2.6, lt)), v3(0, 1.2, -.5), 48, -3); lens = { focus: 3, blur: 9 };
  fx = (t) => { C.counter('TIEMPO DE VIAJE', '8 MIN', 330, C4, t, { size: 80 }); if (t > tBie - .2) TK.sticker('¡TODO BIEN!', W / 2, 560, 110, '#3fe08a', tBie - .2, t, -.06); E.vignette(.4); };
}, { hard: true });
// 5a — "Pero la galaxia grande más cercana, Andrómeda," Andromeda, enormous… and far away
const tAnd = T(5, 'Andrómeda,'), tTe = T(5, 'te'), tAno = T(5, 'años.'), C6 = CUT(6);
S(C5, tTe - .05, 'SP', 'space', (t, lt) => {
  only(SP); spaceOnly(ship, andro); const x = (t - C5) * 6; ship.scale.setScalar(1); ship.rotation.set(.1, 0, 0); ship.position.set(x, 0, 0); ship.userData.flame(t, 1.2); andro.position.set(x + 260, 40, -500); andro.lookAt(E.camera.position);
  E.cam(v3(x - 16, 3, 12), v3(x + 50, 10, -90), 50, -4); lens = { focus: 8, blur: 0 };
  fx = (t) => { if (t > tAnd - .1) { F.pill('ANDRÓMEDA', W / 2 + 120, 330, 72, '#7a3ad8', tAnd - .1, t); } E.vignette(.35); };
}, { hard: true });
// 5b — "te toma dos millones y medio de años." you grow old: grey beard, bored, bouncing a ball
S(tTe - .05, C6, 'CK', 'ckOld', (t, lt) => {
  const ag = t > lerp(tTe, tAno, .45); only(CK, ag ? old : yo); paintView('galaxy', t); const c = ag ? old : yo; c.set(0, 0, -.5);
  const by = Math.abs(Math.sin(t * 5)); c.draw({ face: ag ? 'bored' : 'worried', facing: 1, look: [.5, -.4 + by * .6], armL: [40, -110], armR: [-60 - by * 20, -40], extra: belt(1), t });
  E.cam(v3(lerp(.5, .2, lt), 1.5, lerp(3.2, 2.8, lt)), v3(0, 1.2, -.5), 48, 2); lens = { focus: 3.2, blur: 9 };
  fx = (t) => { const k = ss(tTe, tAno, t); C.counter('AÑOS DE VIAJE', fmt(2500000 * k * k), 330, tTe - .05, t, { size: 96, bg: '#5a1a3a' });
    const [hx, hy] = hd(c, -.85); const bx = hx + 150, byy = hy + 120 - by * 240; ctx.beginPath(); ctx.arc(bx, byy, 34, 0, 7); ctx.fillStyle = '#e8453c'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(bx, byy, 34, -.6, 1.2); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.stroke();
    if (t > tAno - .1) TK.stamp('2,5 MILLONES DE AÑOS', W / 2, 1520, 66, tAno - .1, t, -.05, '#ffd23f'); E.vignette(.45); };
}, { hard: true });
// 6-7 — "Y aquí viene el problema: el universo se está estirando mientras viajas." the road stretches like gum
const tPro = T(6, 'problema:'), tEst = T(7, 'estirando'), C8 = CUT(8);
S(C6, C8, 'SP', 'space', (t, lt) => {
  only(SP); spaceOnly(ship, road, goal); const s = 1 + 3.2 * easeIn(tEst - .3, C8, t); const len = 30 * s; const x = (t - C6) * 3;
  ship.rotation.set(.1, 0, 0); ship.position.set(x, 0, 0); ship.scale.setScalar(.6); ship.userData.flame(t, 1); road.scale.set(len, 1 / (1 + (s - 1) * .4), 1); road.position.set(x + 3 + len / 2, -1, 0); roadTx.t.repeat.set(1, 1);
  goal.position.set(x + 3 + len, 2, 0); goal.lookAt(E.camera.position);
  E.cam(v3(x - 6, 6, 14), v3(x + 3 + len * .45, 0, 0), 50, -3); lens = { focus: 16, blur: 0 };
  fx = (t) => { if (t > tPro - .1) TK.stamp('EL PROBLEMA', W / 2, 330, 100, tPro - .1, t, -.06);
    if (t > tEst - .1) { TK.sticker('¡SE ESTIRA!', W / 2, 520, 120, '#ffd23f', tEst - .1, t, -.05); const [gx, gy] = TK.toScreen(goal.position.x, goal.position.y, 0); F.pill('META', gx, gy - 90, 50, '#e8453c', tEst, t); } E.vignette(.35); };
}, { hard: true });
// 8 — "Las galaxias más lejanas se alejan más rápido de lo que tú avanzas." galaxies flee in all directions
const C9 = CUT(9), tLej = T(8, 'lejanas'), tRap = T(8, 'rápido');
S(C8, C9, 'SP', 'space', (t, lt) => {
  only(SP); spaceOnly(ship, ...flee); ship.scale.setScalar(.5); ship.rotation.set(.1, 0, 0); ship.position.set((t - C8) * 1.5, 0, 0); ship.userData.flame(t, .9);
  const e = 1 + 1.8 * easeIn(C8, C9 + .5, t); flee.forEach(g => { g.position.copy(g.userData.dir).multiplyScalar(g.userData.d0 * e); g.position.x += ship.position.x; g.lookAt(E.camera.position); });
  E.cam(v3(ship.position.x - 2, 4, 34), v3(ship.position.x, 0, 0), 50, Math.sin(t * .6) * 3); lens = { focus: 30, blur: 0 };
  fx = (t) => { const [sx, sy] = TK.toScreen(ship.position.x, 0, 0);
    flee.forEach((g, i) => { if (i % 2) return; const [gx, gy] = TK.toScreen(g.position.x, g.position.y, g.position.z); const dx = gx - sx, dy = gy - sy, d = Math.hypot(dx, dy) || 1; SPK.arrow2d(gx + dx / d * 40, gy + dy / d * 40, gx + dx / d * 150, gy + dy / d * 150, '#ff5a3a', ss(tLej - .2, tLej + .2, t), false); });
    if (t > tRap - .1) F.pill('MÁS RÁPIDO QUE TÚ', W / 2, 330, 72, '#e8263a', tRap - .1, t); if (t > C8 + .2) F.pill('TÚ', sx, sy - 80, 50, '#1e88e5', C8 + .2, t); E.vignette(.35); };
}, { hard: true });
// 9-11 — "El borde que vemos no es una pared. Es solo hasta donde alcanzó a llegar la luz. Detrás, casi seguro, hay más universo."
const tPar = T(9, 'pared.'), tLle = T(10, 'luz.'), tDet = T(11, 'Detrás,'), tMas = T(11, 'más'), C12 = CUT(12);
S(C9, C12, 'SP', 'space', (t, lt) => {
  only(SP); spaceOnly(ship); ship.scale.setScalar(.4); const k = easeIn(tDet - .4, tMas + .2, t); ship.position.set(lerp(-3, 9, k), lerp(-1, 5, k), 0); ship.rotation.set(.1, 0, .45 * k); ship.userData.flame(t, .9 + k);
  E.cam(v3(0, 1, 30), v3(0, 1, 0), 50, 0); lens = { focus: 30, blur: 0 };
  fx = (t) => { const R = 360 + 20 * Math.sin(t); const out = ss(tMas - .3, C12, t); C.lightBubble(W / 2, 760, R, t, 1 - out * .85);
    if (out > 0) { E.srand(91); for (let i = 0; i < 18; i++) { const a = E.rr(0, 7), d = E.rr(1.1, 1.9) * R; C.galaxy2d(W / 2 + Math.cos(a) * d, 760 + Math.sin(a) * d, E.rr(30, 70), 200 + i, { arm: ['255,190,150', '200,150,255'][i % 2] }, out, a); } }
    if (t > tPar - .2 && t < tLle - .3) TK.stamp('NO ES UNA PARED', W / 2, 300, 84, tPar - .2, t, -.06);
    if (t > SEG(10) && t < tDet) F.pill('HASTA DONDE LLEGÓ LA LUZ', W / 2, 300, 60, '#ffb020', SEG(10), t, '#1a1a22');
    if (t > tMas - .1) TK.sticker('¡MÁS UNIVERSO!', W / 2, 300, 104, '#3fe08a', tMas - .1, t, -.05); E.vignette(.3); };
}, { hard: true });
// 12 — "¿Y fuera de todo?" bubble universes floating like soap bubbles
const C13 = CUT(13), C14 = CUT(14), C15 = CUT(15);
const bubbles = (t, a) => { E.srand(17); for (let i = 0; i < 9; i++) { const bx = E.rr(80, W - 80), by0 = E.rr(300, 1700), r = E.rr(70, 190), sp = E.rr(25, 60); const by = ((by0 - t * sp) % 1800 + 1800) % 1800 + 100; C.bubbleU(bx + Math.sin(t * .8 + i) * 30, by, r, i, t, a); } };
S(C12, C13, 'SP', 'space', (t, lt) => {
  only(SP); spaceOnly(); E.cam(v3(0, 0, lerp(30, 24, lt)), v3(0, 0, -100), 50, Math.sin(t * .4) * 4); lens = { focus: 30, blur: 0 };
  fx = (t) => { bubbles(t, ss(C12, C12 + .4, t)); E.bigText('¿Y FUERA', W / 2, 330, 120, { color: '#ffffff', stroke: INK, scale: backOut(C12, C12 + .25, t), rot: -.03 }); E.bigText('DE TODO?', W / 2, 460, 120, { color: '#ffd23f', stroke: INK, scale: backOut(C12 + .1, C12 + .35, t), rot: .03 }); E.vignette(.3); };
}, { hard: true });
// 13 — "Nadie lo sabe." you shrug, question marks everywhere
S(C13, C14, 'CK', 'ck', (t, lt) => {
  only(CK, yo); paintView('stars', t); yo.set(0, 0, -.5); yo.draw({ face: 'worried', facing: 1, look: [.1, .3], armL: [100, -100], armR: [-100, 100], headTilt: 8, extra: belt(1), t });
  E.cam(v3(.3, 1.5, lerp(3.0, 2.7, lt)), v3(0, 1.2, -.5), 48, 3); lens = { focus: 3, blur: 9 };
  fx = (t) => { const [x, y] = hd(yo, .2); C.qmarks(x, y - 30, t, ss(C13, C13 + .3, t), 5); TK.stamp('NADIE LO SABE', W / 2, 330, 96, C13 + .1, t, -.06); E.vignette(.4); };
}, { hard: true });
// 14 — "Algunos científicos creen que hay otros universos; otros, que la pregunta ni siquiera tiene sentido."
const tOtr = T(14, 'otros'), tPre = T(14, 'pregunta'), tSen = T(14, 'sentido.');
S(C14, C15, 'SP', 'space', (t, lt) => {
  only(SP); spaceOnly(); E.cam(v3(0, 0, lerp(26, 18, lt)), v3(0, 0, -100), 50, Math.sin(t * .4) * 4); lens = { focus: 30, blur: 0 };
  fx = (t) => { const ask = t > tPre - .1; bubbles(t, 1 - .6 * ss(tPre - .1, tPre + .3, t));
    if (t > tOtr - .1 && !ask) { TK.stamp('TEORÍA', W / 2, 320, 100, tOtr - .1, t, -.07, '#ffd23f'); F.pill('OTROS UNIVERSOS', W / 2, 470, 70, '#7a3ad8', tOtr, t); }
    if (ask) { E.bigText('¿TIENE SENTIDO', W / 2, 330, 96, { color: '#ffffff', stroke: INK, scale: backOut(tPre - .1, tPre + .15, t), rot: -.03 }); E.bigText('PREGUNTAR?', W / 2, 450, 104, { color: '#8fd8ff', stroke: INK, scale: backOut(tPre, tPre + .25, t), rot: .03 }); if (t > tSen - .2) C.qmarks(W / 2, 760, t, ss(tSen - .2, tSen + .1, t), 6); } E.vignette(.35); };
}, { hard: true });
// 15-17 — "Puede que el universo no tenga afuera. ¿Tú qué crees que hay? Déjalo en los comentarios." you look out at the darkness
const tAfu = T(15, 'afuera.'), C16 = CUT(16);
S(C15, END, 'CK', 'ckDark', (t, lt) => {
  only(CK, yo); paintView('dark', t, .75 * ss(C15, tAfu, t)); yo.set(0, 0, -.6); yo.draw({ face: 'awe', facing: 1, back: true, armL: [20, 20], armR: [-20, -20], t });
  E.cam(v3(lerp(.3, 0, lt), 2.0, lerp(3.8, 2.9, easeOut(C15, END, t))), v3(0, 1.0, -2.4), 48, lerp(-2, 1, lt)); lens = { focus: 3.4, blur: 6 };
  fx = (t) => { if (t < C16) F.pill('¿SIN AFUERA?', W / 2, 330, 72, '#1a1a22', C15 + .2, t);
    if (t > C16 - .1) { E.bigText('¿TÚ QUÉ CREES', W / 2, 330, 104, { color: '#ffffff', stroke: INK, scale: backOut(C16 - .1, C16 + .15, t), rot: -.03 }); E.bigText('QUE HAY?', W / 2, 460, 116, { color: '#ffd23f', stroke: INK, scale: backOut(C16, C16 + .25, t), rot: .03 }); }
    HK.commentCTA('COMENTA', SEG(17), t, 1540); TK.blackout(ss(END - .45, END, t)); E.vignette(.5); };
}, { hard: true });

E.run({
  duration: END, sets: { CK, SP }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 4), 20); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.2, push: .05, kick: .14 }, xfade: 4 / 30,
});
