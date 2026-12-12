// ¿QUÉ PASARÍA SI UN CABLE DE LUZ CAE A TU LADO? — guion del usuario (canal curiosidades, 2026-12-11), cartoon 3D,
// grado cine, 60 fps, voz narrador Jorge, ~40 s. Pueblo del desierto con tormenta de viento: el cable se suelta del poste,
// cae chispeando junto a ti, anillos de voltaje en el suelo, paso largo = corriente por las piernas, pies juntos y pasitos
// cortos hasta 10 m, carro con el cable encima, final para compartir.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as HK from './histkit.js';
import * as C from './cosmos.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, clamp, ctx, W, H } = E;
await L.loadFont();
const RICKS_GRADE = JSON.parse(new URLSearchParams(location.search).get('grade') || 'null') || L.RICKS;
L.cine(RICKS_GRADE);
const { T, CUT, SEG, END, WD } = await K.timing('cable');

// ---------- STREET (pueblo del desierto, tormenta de viento) ----------
const CT = TK.city({ kind: 'pueblo', seed: 12 }); const ST = CT.G;
const wood = L.paint('#6a4a2e', 'wood');
const pole = (x, z) => { const g = new THREE.Group(); const p = L.pmesh(new THREE.CylinderGeometry(.13, .18, 8, 16), wood); p.position.y = 4; g.add(p);
  const arm = L.pbox(2.4, .16, .16, '#5a3e26', 'wood'); arm.position.y = 7.5; g.add(arm);
  for (const ax of [-1, 0, 1]) { const ins = L.pmesh(new THREE.CylinderGeometry(.07, .09, .22, 12), L.paint('#5ab0d8', 'metal', { rough: .2 })); ins.position.set(ax, 7.7, 0); g.add(ins); }
  g.position.set(x, .25, z); ST.add(g); return g; };
const P1 = pole(-3.2, -4.6), P2 = pole(-15.2, -4.6), P3 = pole(8.8, -4.6);
const wireM = new THREE.MeshStandardMaterial({ color: '#1a1a20', roughness: .6 });
const tube = (pts, r = .035) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, r, 6, false);
// intact wires between poles (sagging)
const span = (a, b, y, dz) => { const m = new THREE.Mesh(tube([v3(a, y, -4.6 + dz), v3((a + b) / 2, y - .5, -4.6 + dz), v3(b, y, -4.6 + dz)]), wireM); ST.add(m); return m; };
for (const dz of [0]) for (const ax of [-1, 1]) span(-15.2 + ax, -3.2 + ax, 7.95, dz);
for (const ax of [-1, 1]) span(-3.2 + ax, 8.8 + ax, 7.95, 0);
const brokenStub = new THREE.Mesh(tube([v3(-15.2, 7.95, -4.6), v3(-9.2, 7.45, -4.6), v3(-3.2, 7.95, -4.6)]), wireM); ST.add(brokenStub);
// the falling wire: from P1's middle insulator to its free end
const A = v3(-3.2, 7.95, -4.6);
let fallWire = new THREE.Mesh(tube([A, v3(-2, 6, -3), v3(-1, 4, -2)]), wireM); ST.add(fallWire);
const setWire = (pts) => { fallWire.geometry.dispose(); fallWire.geometry = tube(pts, .04); };
const wireAt = (k, end = v3(0, .06, 0)) => { // k 0 = hanging along the span, 1 = on the ground at end
  const free = v3(lerp(8.8, end.x, k), lerp(7.6, end.y, easeIn(0, 1, k)), lerp(-4.6, end.z, k));
  const mid = v3((A.x + free.x) / 2 + .6 * k, lerp(7.2, 2.4, k), (A.z + free.z) / 2);
  const near = v3(lerp(free.x, A.x, .2), Math.max(.1, lerp(free.y, mid.y, .45)), lerp(free.z, mid.z, .3));
  setWire([A, mid, near, free]); return free; };
// spark glow light at the free end
const zap = new THREE.PointLight('#9fd8ff', 0, 9, 1.4); ST.add(zap);
// voltage rings on the ground (centre = wire end)
const RING_COL = ['#ff2a2a', '#ff6a1a', '#ffb21a', '#ffe23a', '#a8e83a', '#3ad86a'];
const RINGS = new THREE.Group(); ST.add(RINGS); RINGS.position.set(0, .07, 0);
const rings = RING_COL.map((c, i) => { const r = 1.2 + i * 1.6;
  const m = new THREE.Mesh(new THREE.RingGeometry(r - .14, r, 96), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, fog: false }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = 2; RINGS.add(m); m.userData.r = r; return m; });
const fillTex = TK.canvasTex(512, 512, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,40,40,.75)'); gr.addColorStop(.35, 'rgba(255,160,30,.45)'); gr.addColorStop(.7, 'rgba(255,230,60,.22)'); gr.addColorStop(1, 'rgba(80,220,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }).t;
const fill = new THREE.Mesh(new THREE.PlaneGeometry(22, 22), new THREE.MeshBasicMaterial({ map: fillTex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false })); fill.rotation.x = -Math.PI / 2; fill.renderOrder = 1; RINGS.add(fill);
const safe = new THREE.Mesh(new THREE.RingGeometry(9.8, 10.1, 128), new THREE.MeshBasicMaterial({ color: '#3ad86a', transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, fog: false })); safe.rotation.x = -Math.PI / 2; safe.renderOrder = 2; RINGS.add(safe);
// rings: grow 0..1 (expanding ripple), a = opacity, ripple = moving pulses
const setRings = (t, grow, a, ripple = 0) => { fill.material.opacity = a * .9 * grow; fill.scale.setScalar(Math.max(.01, grow));
  rings.forEach((m, i) => { const vis = clamp((grow * 6.5 - i) * 1.5); const p = ripple ? .55 + .45 * Math.sin(t * 9 - i * 1.1) : 1; m.material.opacity = a * vis * p; m.scale.setScalar(.85 + .15 * vis); }); };
const car = X.makeCar('#3a7fd8'); car.rotation.y = Math.PI / 2; car.position.set(30, 0, 1.4); ST.add(car);

// ---------- cast ----------
const yo = new Toon({ shirt: '#ffc23a', pants: '#2a3a6a', pattern: 'stripes', patternColor: '#ff8a2a', hair: { color: '#2a1a12', style: 'spiky' }, seed: 8 });
const ped = [
  new Toon({ shirt: '#3fb39b', pants: '#2a3a4a', hair: { color: '#6a3a1e', style: 'bun' }, h: 1.7, seed: 31 }),
  new Toon({ shirt: '#e8453c', pants: '#3a3138', hat: 'cowboy', hatColor: '#8a5634', h: 1.82, seed: 32 }),
];
const kid = new Toon({ shirt: '#7a3ad8', pants: '#2a2f5a', build: 'kid', hair: { color: '#2a1a12', style: 'bowl' }, seed: 36 });
const driver = new Toon({ shirt: '#e98a6b', pants: '#2a2f3a', hair: { color: '#4a3020', style: 'side' }, seed: 41, h: 1.75 });
const cast = [yo, ...ped, kid, driver];
const only = (...vis) => cast.forEach(c => { if (c.group.parent !== ST) ST.add(c.group); c.group.visible = vis.includes(c); });
const hd = Q.headTop, bl = (t, s = 0) => E.blinkAt(t, s), at = (x, y, z) => TK.toScreen(x, y, z);
const SIT = { legL: [85, -85], legR: [80, -80] };
// spark burst at a screen point
const sparks = (x, y, t, a = 1, s = 1) => { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const fl = .6 + .4 * Math.sin(t * 47) * Math.sin(t * 31); const gr = ctx.createRadialGradient(x, y, 0, x, y, 220 * s); gr.addColorStop(0, `rgba(200,235,255,${.85 * a * fl})`); gr.addColorStop(.3, `rgba(120,190,255,${.35 * a * fl})`); gr.addColorStop(1, 'rgba(120,190,255,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, 220 * s, 0, 7); ctx.fill();
  for (let i = 0; i < 16; i++) { const ph = (t * 3.2 + i * .173) % 1; E.srand(i * 13 + Math.floor(t * 3.2 + i * .173) * 7); const ang = E.rr(-Math.PI, 0), sp = E.rr(160, 420) * s;
    const px = x + Math.cos(ang) * sp * ph, py = y + Math.sin(ang) * sp * ph + 420 * ph * ph * s; ctx.strokeStyle = `rgba(255,${E.rr(200, 255) | 0},140,${a * (1 - ph)})`; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - Math.cos(ang) * 26 * s, py - Math.sin(ang) * 26 * s + 14 * s); ctx.stroke(); }
  for (let i = 0; i < 3; i++) F.spark(x + E.rr(-30, 30) * s, y + E.rr(-20, 10) * s, (40 + 30 * Math.sin(t * 40 + i)) * s, a * .9);
  ctx.restore(); };
const endSpark = (t, a = 1, s = 1, p = v3(0, .06, 0)) => { const [x, y] = at(p.x, p.y + .05, p.z); sparks(x, y, t, a, s); zap.position.set(p.x, p.y + .4, p.z); zap.intensity = a * (14 + 10 * Math.sin(t * 43)); };
// glowing current path along the legs (drawn on the Toon's own card): up legs[k0], down the other
const current = (k, t, up = 0) => (g, J) => { if (k <= 0) return; const [Ra, La] = J.legs; const a = up ? La : Ra, b = up ? Ra : La;
  const path = [a[2], a[1], a[0], b[0], b[1], b[2]]; const segs = []; let tot = 0; for (let i = 1; i < path.length; i++) { const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); segs.push(d); tot += d; }
  const draw = (lw, col) => { g.lineWidth = lw; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); let run = 0; g.moveTo(...path[0]);
    for (let i = 1; i < path.length; i++) { const d = segs[i - 1]; if (run + d > tot * k) { const f = (tot * k - run) / d; g.lineTo(lerp(path[i - 1][0], path[i][0], f), lerp(path[i - 1][1], path[i][1], f)); break; } g.lineTo(...path[i]); run += d; } g.stroke(); };
  g.save(); g.globalCompositeOperation = 'lighter'; draw(34, 'rgba(255,220,60,.35)'); draw(16, 'rgba(255,240,120,.9)'); draw(6, '#ffffff');
  g.setLineDash([12, 22]); g.lineDashOffset = -t * 260; draw(10, 'rgba(255,80,40,.9)'); g.restore(); };
const phoneHand = (glow = 1) => (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y - 20); g.rotate(-.15);
  const gr = g.createRadialGradient(0, 0, 5, 0, 0, 120); gr.addColorStop(0, `rgba(160,255,190,${.5 * glow})`); gr.addColorStop(1, 'rgba(160,255,190,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 120, 0, 7); g.fill();
  g.beginPath(); g.roundRect(-22, -44, 44, 88, 10); g.fillStyle = '#1e1b24'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.roundRect(-16, -37, 32, 74, 6); g.fillStyle = '#5ad88a'; g.fill(); g.restore(); };
// screen arrow + label pointing at a world point
const tag = (s, x, y, wx, wy, wz, t0, t, col) => { if (t < t0) return; const [tx, ty] = at(wx, wy, wz); ctx.save(); ctx.globalAlpha = ss(t0, t0 + .15, t); ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff'; ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(tx, ty, 12, 0, 7); ctx.fill(); ctx.restore(); F.pill(s, x, y, 52, col, t0, t); };
const meter = (x, y, k, a = 1) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); const w = 760; E.roundRect(-w / 2 - 20, -70, w + 40, 140, 40); ctx.fillStyle = 'rgba(20,24,40,.85)'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  const gr = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); RING_COL.forEach((c, i) => gr.addColorStop(i / 5, c)); E.roundRect(-w / 2 + 20, 0, w - 40, 30, 15); ctx.fillStyle = gr; ctx.fill();
  const px = -w / 2 + 20 + (w - 40) * clamp(k); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(px, -4); ctx.lineTo(px - 18, -30); ctx.lineTo(px + 18, -30); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  TK.text(ctx, `${(clamp(k) * 10).toFixed(1).replace('.', ',')} m`, 0, -38, 56, '#ffffff'); ctx.restore(); };
const check = (x, y, s, k) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k * s, k * s); ctx.beginPath(); ctx.arc(0, 0, 80, 0, 7); ctx.fillStyle = '#2ac86a'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
  ctx.lineWidth = 20; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-38, 2); ctx.lineTo(-10, 30); ctx.lineTo(40, -28); ctx.stroke(); ctx.restore(); };
const bigX = (x, y, s, k) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k * s, k * s); ctx.rotate(-.06); ctx.lineCap = 'round'; for (const [lw, c] of [[64, INK], [40, '#ff2a2a']]) { ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(-110, -110); ctx.lineTo(110, 110); ctx.moveTo(110, -110); ctx.lineTo(-110, 110); ctx.stroke(); } ctx.restore(); };
const share = (x, y, s, k, t) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y + Math.sin(t * 5) * 10); ctx.scale(k * s, k * s); ctx.beginPath(); ctx.arc(0, 0, 120, 0, 7); ctx.fillStyle = '#2a8af0'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
  const P = [[-40, 0], [40, -45], [40, 45]]; ctx.lineWidth = 14; ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(...P[1]); ctx.lineTo(...P[0]); ctx.lineTo(...P[2]); ctx.stroke(); for (const p of P) { ctx.beginPath(); ctx.arc(...p, 24, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill(); } ctx.restore(); };
const puddle = (x, y, t, t0, a = 1) => { if (t < t0 || a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a) * ss(t0, t0 + .2, t); ctx.translate(x, y); ctx.beginPath(); ctx.arc(0, 0, 170, 0, 7); ctx.fillStyle = '#1e6ab8'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.clip();
  for (let i = 0; i < 4; i++) { const ph = ((t - t0) * .9 + i / 4) % 1; ctx.lineWidth = 8 * (1 - ph) + 2; ctx.strokeStyle = `rgba(200,240,255,${1 - ph})`; ctx.beginPath(); ctx.ellipse(0, 0, 160 * ph, 160 * ph, 0, 0, 7); ctx.stroke(); }
  const dy = -120 + ((t - t0) * 300 % 140); ctx.fillStyle = '#bfe8ff'; ctx.beginPath(); ctx.arc(0, dy, 14, 0, 7); ctx.fill(); ctx.restore(); };

const ENV = {
  storm: { ...CT.env, skyTop: '#3a4a72', skyBot: '#e8b088', fog: ['#d8a888', 40, 200], hemiSky: '#c8d0f0', hemiGround: '#8a6040', hemiI: 1.15, sunI: 2.0, sunColor: '#ffd0a0', sunDir: [-.6, .7, .7], exposure: 1.12, tint: '#fff0e4' },
  zap: { ...CT.env, skyTop: '#1e2a4a', skyBot: '#8a7090', fog: ['#6a6080', 30, 160], hemiSky: '#a8b8ff', hemiGround: '#5a4040', hemiI: 1.05, sunI: 1.5, sunColor: '#c8d0ff', sunDir: [-.6, .7, .7], exposure: 1.1, tint: '#e8ecff' },
  clear: { ...CT.env, skyTop: '#3a86d8', skyBot: '#ffe2b0', fog: ['#f4d8b0', 60, 260], hemiSky: '#d8e8ff', hemiGround: '#a0704a', hemiI: 1.2, sunI: 2.5, sunColor: '#ffe6c0', sunDir: [-.5, 1, .7], exposure: 1.12, tint: '#fff2e0' },
};
const shots = []; const S = (a, b, env, update, o = {}) => shots.push({ a, b, set: 'ST', env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const reset = () => { car.position.set(30, 0, 1.4); zap.intensity = 0; };

// ===================== SHOTS =====================
// 0a — "Si un cable de luz cae" wind storm: the wire snaps off the pole and falls
const tCae = T(0, 'cae'), tCer = T(0, 'cerca'), tLo = T(0, 'lo'), tPeo = T(0, 'peor'), tCor = T(0, 'corriendo.'), C1 = CUT(1);
S(0, tCer - .05, 'storm', (t, lt) => {
  reset(); only(yo); setRings(t, 0, 0); const k = easeIn(tCae - .1, tCer - .05, t); const end = wireAt(k);
  yo.set(lerp(3.6, 3.0, lt / tCer), 0, 1.4); yo.draw(Object.assign(E.walkPose(t, 1.1), { face: 'content', facing: -1, look: [-.3, .1], blink: bl(t), t }));
  E.cam(v3(lerp(9, 8, lt / tCer), 3.0, 13.5), v3(1.2, 3.6, -1.5), 56, -3); lens = { focus: 13, blur: 0 };
  fx = (t) => { F.wind(t, .55, -1, 36); if (t > tCae - .1) { const [x, y] = at(8.8, 7.6, -4.6); if (t < tCae + .3) sparks(x, y, t, 1 - ss(tCae, tCae + .3, t), .8); }
    TK.title(t, ['¡NO', 'CORRAS!'], tCer + .2, ['#ffffff', '#ff3a2a'], 300, 130); E.vignette(.45); };
}, { hard: true });
// 0b — "cerca de ti," it lands next to you: sparks, you jump back
S(tCer - .05, tLo - .05, 'zap', (t, lt) => {
  reset(); only(yo); setRings(t, 0, 0); wireAt(1);
  yo.set(2.6, 0, 1.4); yo.draw({ face: 'scream', facing: -1, look: [-.6, -.4], armL: [140, -30], armR: [-150, 30], legL: [18, 0], legR: [-14, 0], sticker: 'exclaim', stickerK: 1.3, squash: .06 * Math.sin(t * 40), t });
  E.cam(v3(lerp(3.2, 3.0, lt), 1.6, lerp(6.2, 5.6, lt)), v3(1.4, 1.1, .8), 48, 4); lens = { focus: 5.2, blur: 8 };
  fx = (t) => { endSpark(t, 1, 1.1); E.flash(.7 * (1 - ss(tCer - .05, tCer + .15, t)), '200,230,255'); F.pill('¡CERCA DE TI!', W / 2, 330, 72, '#e8263a', tCer, t); E.vignette(.45); };
}, { hard: true });
// 0c — "lo peor que puedes hacer es salir corriendo." you start to run… freeze + big red X
S(tLo - .05, C1, 'zap', (t, lt) => {
  reset(); only(yo); setRings(t, 0, 0); wireAt(1); const frz = t > tCor; const tt = frz ? tCor : t;
  yo.set(2.6 + (tt - tLo) * 1.4, 0, 1.4); yo.draw(Object.assign(E.runPose(tt, 1.7), { face: 'terror', facing: 1, look: [.5, 0], sticker: 'sweat', stickerK: 1.3, t }));
  const c0 = 2.6 + (tt - tLo) * 1.4; E.cam(v3(c0 + 1.2, 1.5, 6.4), v3(c0 - .3, 1.0, .8), 50, frz ? -5 : -2); lens = { focus: 5.6, blur: 6 };
  fx = (t) => { endSpark(t, .9, .8); if (t > tPeo - .1) TK.stamp('LO PEOR', W / 2, 330, 110, tPeo - .1, t, -.07, '#e8263a');
    if (frz) { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(0,0,0,${.7 * ss(tCor, tCor + .1, t)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); const [x, y] = hd(yo, -.7); bigX(x, y, 1.2, backOut(tCor, tCor + .2, t)); }
    E.vignette(.5); };
}, { hard: true });
// 1-2 — "Suena raro, ¿no? Lo normal sería huir." you, puzzled; the neighbours flee in the background
const C2 = CUT(2), C3 = CUT(3), tRar = T(1, 'raro,'), tNor = T(2, 'normal'), tHui = T(2, 'huir.');
S(C1, C3, 'zap', (t, lt) => {
  reset(); only(yo, ...ped); setRings(t, 0, 0); wireAt(1);
  const fl = t > C2; yo.set(4.4, 0, 1.6); yo.draw({ face: fl ? 'worried' : 'suspicious', facing: -1, look: [-.5, .1], armL: fl ? [40, 40] : [10, 10], armR: [-40, -120], headTilt: fl ? 0 : -8, blink: bl(t, 1), t });
  ped.forEach((p, i) => { const x = 2.6 + (t - C2) * 2.3 * (i ? 1.1 : 1) + i * 1.3; p.set(x, 0, -1.6 + i * .8); p.draw(Object.assign(E.runPose(t + i * .3, 1.8), { face: 'terror', facing: 1, t })); p.group.visible = fl; });
  E.cam(v3(lerp(5.4, 5.8, lt), 1.7, lerp(5.2, 4.8, lt)), v3(lerp(4.1, 4.9, ss(C2, C2 + .6, t)), 1.3, -.6), 48, lerp(3, -3, lt)); lens = { focus: 3.6, blur: fl ? 3 : 8 };
  fx = (t) => { if (!fl) { const [x, y] = hd(yo, .2); C.qmarks(x, y - 30, t, ss(C1, C1 + .3, t), 3); if (t > tRar - .1) F.pill('¿RARO?', W / 2, 330, 80, '#7a3ad8', tRar - .1, t); }
    else { if (t > tNor - .1) F.pill('LO NORMAL…', W / 2, 330, 72, '#3a3f4a', tNor - .1, t); if (t > tHui - .1) E.bigText('¡HUIR!', W / 2, 470, 140, { color: '#ffd23f', stroke: INK, scale: backOut(tHui - .1, tHui + .15, t), rot: -.04 }); E.speedLines(t, .25, 'radial'); }
    E.vignette(.45); };
}, { hard: true });
// 3 — "Pero correr te puede matar." running past the wire: lightning shoots up your legs
const C4 = CUT(4), tCorr = T(3, 'correr'), tMat = T(3, 'matar.');
S(C3, C4, 'zap', (t, lt) => {
  reset(); only(yo); setRings(t, 1, .55, 1); wireAt(1); const hit = t > tMat - .15; const tt = hit ? tMat - .15 : t;
  yo.set(lerp(1.6, 3.0, (tt - C3) / (C4 - C3)), 0, 1.0); yo.draw(Object.assign(E.runPose(tt, 1.7), hit ? { face: 'scream', sticker: 'shiver', stickerK: 1.4, extra: current(1, t), squash: .05 * Math.sin(t * 50) } : { face: 'terror' }, { facing: 1, t }));
  E.cam(v3(2.6, 1.4, 4.6), v3(2.2, 1.0, .9), 50, hit ? 6 * Math.sin(t * 30) : 2); lens = { focus: 3.9, blur: 6 };
  fx = (t) => { endSpark(t, 1, .8); if (hit) { const [x, y] = at(yo.sprite.position.x, .2, 1.0); F.bolt(x - 60, y, x + 40, y - 520, Math.floor(t * 20), .9, .8); E.flash(.4 * (.5 + .5 * Math.sin(t * 40)), '220,235,255'); F.alarm(t, .8);
      TK.stamp('¡TE PUEDE MATAR!', W / 2, 340, 88, tMat - .15, t, -.06, '#e8263a'); } else if (t > tCorr) F.pill('CORRER', W / 2, 330, 72, '#e8263a', tCorr, t); E.vignette(.5); };
}, { hard: true });
// 4 — "Cuando el cable toca el suelo, la electricidad se riega por la tierra como ondas en un charco:" top view, rings spread
const C5 = CUT(5), tToc = T(4, 'toca'), tEle = T(4, 'electricidad'), tRie = T(4, 'riega'), tCom = T(4, 'como'), tCha = T(4, 'charco:');
S(C4, C5, 'zap', (t, lt) => {
  reset(); only(); wireAt(1); setRings(t, ss(tRie - .2, tCom + .3, t), 1, 1);
  const k = easeOut(C4, C5, t); E.cam(v3(lerp(3, 4, k), lerp(9, 16, k), lerp(9, 14, k)), v3(.6, 0, .4), 50, lerp(-4, 2, k)); lens = { focus: 14, blur: 0 };
  fx = (t) => { endSpark(t, 1, .7); if (t > tToc - .1) F.pill('TOCA EL SUELO', W / 2, 330, 66, '#1a1a22', tToc - .1, t);
    if (t > tEle - .1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const [x, y] = at(0, .06, 0); for (let i = 0; i < 5; i++) F.bolt(x, y, x + Math.cos(i * 1.26 + t) * 360, y + Math.sin(i * 1.26 + t) * 200, i + Math.floor(t * 12), .5 * ss(tEle, tEle + .3, t), .4); ctx.restore(); }
    if (t > tCom - .1) { puddle(W - 230, 1560, t, tCom - .1, 1); F.pill('COMO ONDAS EN UN CHARCO', W / 2, 460, 54, '#1e6ab8', tCha - .25, t); } E.vignette(.4); };
}, { hard: true });
// 5 — "más fuerte cerca del cable y más débil lejos." labelled rings + strength meter
const C6 = CUT(6), tFue = T(5, 'fuerte'), tDeb = T(5, 'débil');
S(C5, C6, 'zap', (t, lt) => {
  reset(); only(); wireAt(1); setRings(t, 1, 1, 1);
  E.cam(v3(lerp(5.5, 6.5, lt), lerp(10, 11, lt), lerp(12, 13, lt)), v3(2.6, 0, .4), 48, 2); lens = { focus: 14, blur: 0 };
  fx = (t) => { endSpark(t, 1, .7); tag('MÁS FUERTE', 330, 380, .8, .1, .9, tFue - .1, t, '#ff2a2a'); if (t > tDeb - .1) tag('MÁS DÉBIL', W - 300, 560, 9.2, .1, 1.2, tDeb - .1, t, '#2ac86a');
    F.gauge(W / 2, 1620, 150, t > tDeb - .1 ? lerp(.95, .15, ss(tDeb - .1, tDeb + .4, t)) : ss(tFue - .1, tFue + .3, t) * .95, 'VOLTAJE', ss(C5, C5 + .2, t), t > tDeb ? '#2ac86a' : '#e8453c'); E.vignette(.4); };
}, { hard: true });
// 6 — "Si das un paso largo, un pie queda en un anillo y el otro en otro con distinto voltaje." side view, long stride over two rings
const C7 = CUT(7), tPas = T(6, 'paso'), tPie = T(6, 'pie'), tOtr = T(6, 'otro'), tDis = T(6, 'distinto');
const XS = 3.7; // where the stride straddles ring 2/3 (r 2.8 → 4.4)
S(C6, C7, 'zap', (t, lt) => {
  reset(); only(yo); wireAt(1); setRings(t, 1, 1, 1); const st = ss(tPas - .2, tPas + .25, t);
  yo.set(XS, 0, .25); yo.draw({ face: t > tDis ? 'scared' : 'worried', facing: 1, look: [.3, -.5], armL: [40, 30], armR: [-50, 30], legL: [lerp(6, 42, st), 0], legR: [lerp(-6, -42, st), 0], bob: -.1 * st, lean: 2, t });
  E.cam(v3(lerp(4.2, 4.0, lt), lerp(1.2, 1.0, lt), lerp(5.4, 5.0, lt)), v3(XS, .55, .25), 48, -2); lens = { focus: 5, blur: 5 };
  fx = (t) => { endSpark(t, .6, .5); if (t > tPas - .1 && t < tPie) F.pill('PASO LARGO', W / 2, 330, 72, '#e8263a', tPas - .1, t);
    const fx2 = yo.sprite.position.x; tag('ALTO VOLTAJE', 260, 1560, fx2 - .5, .05, .25, tPie - .1, t, '#ff6a1a'); tag('MENOS VOLTAJE', W - 280, 1680, fx2 + .5, .05, .25, tOtr - .1, t, '#c8b01a');
    if (t > tDis - .1) { TK.sticker('≠', W / 2, 1640, 150, '#ffffff', tDis - .1, t, -.06); TK.stamp('DISTINTO VOLTAJE', W / 2, 330, 76, tDis - .1, t, -.05, '#e8263a'); } E.vignette(.4); };
}, { hard: true });
// 7 — "La corriente sube por una pierna y baja por la otra." close: the current climbs one leg and comes down the other
const C8 = CUT(8), tSub = T(7, 'sube'), tBaj = T(7, 'baja');
S(C7, C8, 'zap', (t, lt) => {
  reset(); only(yo); wireAt(1); setRings(t, 1, 1, 1); const k = ss(tSub - .15, tBaj + .35, t);
  yo.set(XS, 0, .25); yo.draw({ face: t > tSub ? 'scream' : 'scared', facing: 1, look: [.2, -.4], armL: [120 + 10 * Math.sin(t * 40), -30], armR: [-120 - 10 * Math.sin(t * 37), 30], legL: [42, 0], legR: [-42, 0], extra: current(k, t), sticker: t > tSub ? 'shiver' : null, stickerK: 1.3, squash: t > tSub ? .04 * Math.sin(t * 46) : 0, t });
  E.cam(v3(XS + .2, 1.0, lerp(4.4, 4.0, lt)), v3(XS, .8, .25), 48, t > tSub ? 3 * Math.sin(t * 25) : 2); lens = { focus: 3, blur: 9 };
  fx = (t) => { if (t > tSub - .1) F.pill('⬆ SUBE', 240, 600, 64, '#ff6a1a', tSub - .1, t); if (t > tBaj - .1) F.pill('BAJA ⬇', W - 240, 600, 64, '#ff6a1a', tBaj - .1, t);
    if (t > tSub) E.flash(.18 * (.5 + .5 * Math.sin(t * 50)), '255,240,180'); E.vignette(.45); };
}, { hard: true });
// 8 — "Lo que hay que hacer:" calm: the right way
const C9 = CUT(9), tHac = T(8, 'hacer:');
S(C8, C9, 'zap', (t, lt) => {
  reset(); only(yo); wireAt(1); setRings(t, 1, .7, 1);
  yo.set(2.6, 0, 1.2); yo.draw({ face: 'determined', facing: 1, look: [.2, .2], armL: [10, 10], armR: [-150, 20], legL: [3, 0], legR: [-3, 0], blink: bl(t, 2), t });
  E.cam(v3(lerp(3.4, 3.1, lt), 1.65, lerp(4.4, 3.8, lt)), v3(2.6, 1.4, 1.2), 46, -2); lens = { focus: 2.8, blur: 9 };
  fx = (t) => { endSpark(t, .5, .5); TK.stamp('ASÍ SE HACE', W / 2, 340, 104, C8, t, -.06, '#2ac86a'); check(W / 2, 520, 1, backOut(tHac - .1, tHac + .15, t)); E.vignette(.4); };
}, { hard: true });
// 9a — "pies juntos y pasitos cortos arrastrando los pies," close on the feet: shuffle
const tJun = T(9, 'juntos'), tPas2 = T(9, 'pasitos'), tArr = T(9, 'arrastrando'), tSin = T(9, 'sin'), tSep = T(9, 'separarlos'), tHas = T(9, 'hasta'), tDie = T(9, 'diez'), C10 = CUT(10);
const shuffleX = (t) => lerp(2.6, 10.4, ss(C9 + .2, tDie + .35, t));
const shuffle = (t, face = 'determined') => { const s = Math.sin(t * 14); yo.set(shuffleX(t), 0, 1.2);
  yo.draw({ face, facing: 1, look: [.3, -.3], armL: [30, 40], armR: [-30, 40], legL: [3 + 4 * Math.max(0, s), 0], legR: [-3 + 4 * Math.max(0, -s), 0], bob: 0, lean: 3, blink: bl(t, 2), t }); };
S(C9, tSin - .05, 'zap', (t, lt) => {
  reset(); only(yo); wireAt(1); setRings(t, 1, 1, 1); shuffle(t);
  const x = shuffleX(t); E.cam(v3(x + .3, .45, 3.7), v3(x, .1, 1.2), 46, 2); lens = { focus: 2.1, blur: 10 };
  fx = (t) => { if (t > tJun - .1) F.pill('PIES JUNTOS', W / 2, 330, 72, '#2ac86a', tJun - .1, t); if (t > tPas2 - .1) F.pill('PASITOS CORTOS', W / 2, 440, 66, '#1e88e5', tPas2 - .1, t);
    if (t > tArr - .1) { F.pill('ARRASTRANDO LOS PIES', W / 2, 1640, 58, '#3a3f4a', tArr - .1, t); const [x, y] = at(shuffleX(t) - .3, .05, 1.2); for (let i = 0; i < 4; i++) { ctx.save(); ctx.globalAlpha = .6; ctx.fillStyle = '#e8d0a8'; ctx.beginPath(); ctx.arc(x - 40 - i * 40 - ((t * 120) % 40), y + 10 + Math.sin(t * 9 + i) * 6, 18 - i * 3, 0, 7); ctx.fill(); ctx.restore(); } }
    E.vignette(.4); };
}, { hard: true });
// 9b — "sin separarlos nunca, hasta estar a unos diez metros." wide: you shuffle out to the green circle
S(tSin - .05, C10, 'clear', (t, lt) => {
  reset(); only(yo); wireAt(1); setRings(t, 1, 1 - .4 * ss(tDie, tDie + .4, t), 1); shuffle(t, t > tDie + .2 ? 'happy' : 'determined'); safe.material.opacity = ss(tHas, tDie, t);
  const x = shuffleX(t); E.cam(v3(lerp(5, 7.5, lt), lerp(5.5, 6.5, lt), lerp(11.5, 12.5, lt)), v3(lerp(5, 7.2, lt), .2, .8), 52, -2); lens = { focus: 14, blur: 0 };
  fx = (t) => { endSpark(t, .7, .5); if (t > tSep - .1 && t < tDie) TK.stamp('¡SIN SEPARARLOS!', W / 2, 330, 84, tSep - .1, t, -.05, '#e8263a');
    if (t > tDie - .1) { E.bigText('10 METROS', W / 2, 340, 120, { color: '#3ad86a', stroke: INK, scale: backOut(tDie - .1, tDie + .15, t), rot: -.03 }); const [hx, hy] = hd(yo, .3); check(hx, hy - 60, .7, backOut(tDie + .2, tDie + .4, t)); }
    meter(W / 2, 1640, (x - 2.6) / 7.8, ss(tSin - .05, tSin + .2, t)); safe.material.opacity = ss(tHas, tDie, t); E.vignette(.4); };
}, { hard: true });
// 10 — "Y si estás en un carro, quédate adentro y llama a emergencias." the wire lies on your car's hood
const C11 = CUT(11), tCar = T(10, 'carro,'), tQue = T(10, 'quédate'), tLla = T(10, 'llama'), tEme = T(10, 'emergencias.');
const HOOD = v3(1.6, 1.0, 1.4), GND = v3(3.4, .06, 3.0);
S(C10, C11, 'zap', (t, lt) => {
  only(driver); setRings(t, 0, 0); safe.material.opacity = 0; car.position.set(0, 0, 1.4);
  setWire([A, v3(-1.2, 5.2, -2.2), v3(.6, 2.2, .2), HOOD, v3(2.4, .8, 2.1), GND]);
  driver.set(-.35, .32, 1.75); driver.shadow.visible = false; const call = t > tLla - .1;
  driver.draw(Object.assign({}, SIT, { face: call ? 'determined' : t > tCar ? 'shock' : 'worried', facing: 1, look: [.4, .1], armL: [20, 30], armR: call ? [-30, -150] : [-40, -40], extra: call ? phoneHand(1) : null, blink: bl(t, 3), t }));
  E.cam(v3(lerp(.9, .6, lt), 2.3, lerp(10.4, 9.6, lt)), v3(.5, 1.05, 1.4), 48, 2); lens = { focus: 6, blur: 5 };
  fx = (t) => { endSpark(t, 1, .7, HOOD); endSpark(t + .37, .6, .5, GND); if (t > tQue - .1) F.pill('QUÉDATE ADENTRO', W / 2, 330, 72, '#2ac86a', tQue - .1, t);
    if (t > tLla - .1) { TK.phone(W - 220, 1560, 230 * backOut(tLla - .1, tLla + .15, t) + 1, (g, sw, sh) => { g.fillStyle = '#1a1a22'; g.fillRect(0, 0, sw, sh); g.fillStyle = '#2ac86a'; g.beginPath(); g.arc(sw / 2, sh * .62, sw * .18 * (1 + .08 * Math.sin(t * 8)), 0, 7); g.fill();
      g.font = '900 30px CapFont, Inter'; g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.fillText('EMERGENCIAS', sw / 2, sh * .3); g.font = '700 24px CapFont, Inter'; g.fillText('llamando…', sw / 2, sh * .38); }, { rot: .06 }); }
    if (t > tEme) F.pill('SOLO SI HAY FUEGO: SALTA CON LOS PIES JUNTOS', W / 2 - 110, 1820, 34, '#3a3f4a', tEme, t); E.vignette(.4); };
}, { hard: true });
// 11 — "Ahora ya sabes algo que le puede salvar la vida a alguien." you and a kid, safe, behind the green line
const C12 = CUT(12), tSal = T(11, 'salvar'), tVid = T(11, 'vida');
S(C11, C12, 'clear', (t, lt) => {
  only(yo, kid); car.position.set(30, 0, 1.4); zap.intensity = 0; wireAt(1); setRings(t, 1, .35, 1); safe.material.opacity = 1;
  yo.set(11.2, 0, 1.2); yo.draw({ face: 'happy', facing: -1, look: [-.3, -.1], armL: [10, 10], armR: [-60, -60], blink: bl(t, 1), t });
  kid.set(11.9, 0, 1.5); kid.draw({ face: t > tVid ? 'love' : 'smile', facing: -1, look: [-.5, .4], armL: [140, -20], armR: [-20, -20], blink: bl(t, 5), t });
  E.cam(v3(lerp(12.6, 12.3, lt), 1.5, lerp(5.4, 4.8, lt)), v3(11.4, 1.0, 1.2), 46, -2); lens = { focus: 4, blur: 8 };
  fx = (t) => { endSpark(t, .4, .4); if (t > tSal - .1) F.pill('PUEDE SALVAR UNA VIDA', W / 2, 330, 66, '#e8263a', tSal - .1, t);
    if (t > tVid) { const [x, y] = hd(kid, .2); for (let i = 0; i < 3; i++) { const ph = ((t - tVid) * .8 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - ph; ctx.font = '900 80px CapFont, Inter'; ctx.textAlign = 'center'; ctx.fillStyle = '#ff3a6a'; ctx.fillText('❤', x + (i - 1) * 70, y - 40 - ph * 200); ctx.restore(); } } E.vignette(.4); };
}, { hard: true });
// 12 — "Compártelo." share card
S(C12, END, 'clear', (t, lt) => {
  only(yo, kid); wireAt(1); setRings(t, 1, .35, 1); safe.material.opacity = 1;
  yo.set(11.2, 0, 1.2); yo.draw({ face: 'grin', facing: 1, look: [.3, .3], armL: [10, 10], armR: [-150 + 15 * Math.sin(t * 10), 25], t });
  kid.set(11.9, 0, 1.5); kid.draw({ face: 'happy', facing: -1, look: [-.5, .4], armL: [150, -20], armR: [-20, -20], t });
  E.cam(v3(lerp(12.3, 12.0, lt), 1.6, lerp(4.8, 4.4, lt)), v3(11.5, 1.05, 1.2), 46, 2); lens = { focus: 3.6, blur: 9 };
  fx = (t) => { share(W / 2, 470, 1, backOut(C12, C12 + .25, t), t); HK.commentCTA('¡COMPÁRTELO!', C12 + .1, t, 1560); TK.blackout(ss(END - .4, END, t)); E.vignette(.4); };
}, { hard: true });

E.run({
  duration: END, sets: { ST }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 4), 24); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: true }, xfade: 3 / 30,
});
