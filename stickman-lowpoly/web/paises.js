// ¿QUÉ PASARÍA SI CADA NOCHE DESAPARECIERA UN PAÍS? — cartoon 3D, voz Álvaro, grado cinematográfico.
// Globo pintado (no low poly), satélite, sala de crisis con mapa vivo, frontera que termina en el vacío,
// ciudad de noche con pantallas, cuarto del protagonista. Países inventados (celdas de un mapa estilizado).
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.25, contrast: .38, split: 1, grain: .07, ca: 2.4 });
const { T, CUT, SEG, END, WD } = await K.timing('paises');

// =============== stylised world map (equirectangular u,v in 0..1) ===============
const CONT = [[.2, .28, .09, .1], [.25, .38, .05, .07], [.15, .22, .06, .06], [.28, .2, .04, .05], [.37, .13, .035, .04], [.27, .47, .02, .045],
  [.33, .6, .06, .09], [.31, .72, .03, .07], [.52, .25, .04, .05], [.55, .21, .035, .04], [.53, .47, .07, .09], [.56, .62, .04, .07], [.5, .42, .05, .05],
  [.68, .25, .12, .08], [.72, .37, .07, .06], [.62, .36, .04, .06], [.69, .43, .025, .05], [.77, .45, .025, .04], [.85, .66, .05, .04], [.79, .2, .06, .06]];
const SEEDS = [[.18, .24], [.25, .3], [.22, .4], [.37, .13], [.33, .55], [.32, .64], [.31, .75], [.51, .24], [.56, .21], [.48, .5], [.55, .44], [.56, .6],
  [.62, .38], [.7, .34], [.78, .3], [.66, .22], [.8, .19], [.69, .43], [.85, .66], [.77, .45]];
const GONE = [14, 13, 12, 10, 9], TARGET = 5;
const MW = 800, MH = 400;
const cell = new Int8Array(MW * MH).fill(-1), cnt = SEEDS.map(() => [0, 0, 0]);
const landCv = document.createElement('canvas'); landCv.width = MW; landCv.height = MH;
{ const g = landCv.getContext('2d'); g.fillStyle = '#fff'; for (const [u, v, a, b] of CONT) { g.beginPath(); g.ellipse(u * MW, v * MH, a * MW, b * MH, 0, 0, 7); g.fill(); }
  const d = g.getImageData(0, 0, MW, MH).data;
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { if (d[(y * MW + x) * 4] < 128) continue; let bi = 0, bd = 1e9; SEEDS.forEach(([u, v], i) => { const dd = (u * MW - x) ** 2 + (v * MH - y) ** 2; if (dd < bd) { bd = dd; bi = i; } }); cell[y * MW + x] = bi; cnt[bi][0] += x; cnt[bi][1] += y; cnt[bi][2]++; } }
const CENT = cnt.map(([x, y, n]) => [x / n / MW, y / n / MH]);
function maskCanvas(fn) { const c = document.createElement('canvas'); c.width = MW; c.height = MH; const g = c.getContext('2d'); const im = g.createImageData(MW, MH); for (let i = 0; i < MW * MH; i++) { const col = fn(i); if (col) { im.data.set(col, i * 4); } } g.putImageData(im, 0, 0); return c; }
const BORDER = maskCanvas(i => { const c = cell[i]; if (c < 0) return null; const r = cell[i + 1], d = cell[i + MW]; return (r >= 0 && r !== c) || (d >= 0 && d !== c) ? [255, 255, 255, 200] : null; });
const VOID = SEEDS.map((_, k) => { const c = document.createElement('canvas'); c.width = MW; c.height = MH; const g = c.getContext('2d');
  const m = maskCanvas(i => cell[i] === k ? [255, 255, 255, 255] : null);
  g.filter = 'blur(6px)'; g.drawImage(m, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#ff3a1e'; g.fillRect(0, 0, MW, MH);
  g.globalCompositeOperation = 'source-over'; g.filter = 'none'; const m2 = maskCanvas(i => cell[i] === k ? [10, 6, 16, 255] : null); g.drawImage(m2, 0, 0); return c; });
const HL = SEEDS.map((_, k) => maskCanvas(i => cell[i] === k ? [255, 210, 63, 150] : null));
// o: {gone: [[idx,k]...], wob, t, path, pin, hl, dark}
function drawWorld(g, w, h, o = {}) {
  const t = o.t ?? 0, wob = o.wob ?? 0;
  const sg = g.createLinearGradient(0, 0, 0, h); sg.addColorStop(0, '#2a7fd4'); sg.addColorStop(.5, '#3a9be6'); sg.addColorStop(1, '#2370c4'); g.fillStyle = sg; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = w / 800; for (let i = 1; i < 12; i++) { g.beginPath(); g.moveTo(i * w / 12, 0); g.lineTo(i * w / 12, h); g.stroke(); } for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, i * h / 6); g.lineTo(w, i * h / 6); g.stroke(); }
  const ell = (fn) => CONT.forEach(([u, v, a, b], i) => { const du = wob * .012 * Math.sin(t * 3.1 + i * 1.7), dv = wob * .01 * Math.cos(t * 2.6 + i), s = 1 + wob * .12 * Math.sin(t * 4 + i * 2.3); g.beginPath(); g.ellipse((u + du) * w, (v + dv) * h, a * w * s, b * h * (2 - s), wob * .3 * Math.sin(t * 2 + i), 0, 7); fn(); });
  g.strokeStyle = INK; g.lineWidth = w / 110; ell(() => g.stroke());
  g.fillStyle = '#e6cf8a'; ell(() => g.fill());
  g.save(); g.translate(-w * .003, -h * .004); g.fillStyle = '#5cb85a'; g.scale(1, 1); ell(() => g.fill()); g.restore();
  g.fillStyle = '#f4f8ff'; g.fillRect(0, h * .955, w, h * .05); g.fillRect(0, 0, w, h * .03);
  g.save(); if (wob) { for (let y = 0; y < 20; y++) g.drawImage(BORDER, 0, y * MH / 20, MW, MH / 20, Math.sin(t * 5 + y * .7) * w * .01 * wob, y * h / 20, w, h / 20); } else g.drawImage(BORDER, 0, 0, w, h); g.restore();
  if (o.hl != null) { g.globalAlpha = .55 + .45 * Math.sin(t * 9); g.drawImage(HL[o.hl], 0, 0, w, h); g.globalAlpha = 1; }
  for (const [i, k] of (o.gone || [])) if (k > 0) { g.globalAlpha = clamp(k); g.drawImage(VOID[i], 0, 0, w, h); g.globalAlpha = 1; }
  if (o.path) { const pts = [...GONE.map(i => CENT[i]), CENT[TARGET]]; const n = Math.min(o.path, pts.length - 1); g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [lw, col] of [[w / 90, INK], [w / 170, '#ff3a3a']]) { g.lineWidth = lw; g.strokeStyle = col; g.setLineDash(o.path > GONE.length - 1 + 1e-3 ? [w / 60, w / 90] : []); g.beginPath(); g.moveTo(pts[0][0] * w, pts[0][1] * h);
      for (let j = 1; j <= Math.ceil(n); j++) { const f = Math.min(1, n - j + 1), a = pts[j - 1], b = pts[j]; g.lineTo(lerp(a[0], b[0], f) * w, lerp(a[1], b[1], f) * h); } g.stroke(); }
    g.setLineDash([]); GONE.forEach((i, j) => { if (n < j - .01) return; g.beginPath(); g.arc(CENT[i][0] * w, CENT[i][1] * h, w / 110, 0, 7); g.fillStyle = '#ff3a3a'; g.fill(); g.lineWidth = w / 300; g.strokeStyle = '#fff'; g.stroke(); }); g.restore(); }
  if (o.pin > 0) { const [u, v] = CENT[TARGET]; const s = o.pin * w / 1600; g.save(); g.translate(u * w, v * h - (1 - Math.min(1, o.pin)) * h * .2); g.scale(s, s);
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-60, -70, -60, -140, 0, -140); g.bezierCurveTo(60, -140, 60, -70, 0, 0); g.fillStyle = '#ff2a2a'; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.arc(0, -95, 20, 0, 7); g.fillStyle = '#fff'; g.fill(); g.restore(); }
  if (o.dark) { g.fillStyle = `rgba(4,6,14,${o.dark})`; g.fillRect(0, 0, w, h); }
}

// =============== SPACE: smooth painted globe + satellite ===============
const SP = new THREE.Group(); const R = 6;
const gx = TK.canvasTex(2048, 1024); let globeKey = '';
function globeMap(key, o) { if (key === globeKey) return; globeKey = key; drawWorld(gx.g, 2048, 1024, o); gx.t.needsUpdate = true; }
const globe = new THREE.Group(); SP.add(globe);
const planet = L.pmesh(new THREE.SphereGeometry(R, 128, 96), new THREE.MeshStandardMaterial({ map: gx.t, roughness: 1, metalness: 0 })); globe.add(planet);
const clx = TK.canvasTex(1024, 512, (g, w, h) => { E.srand(7); for (let i = 0; i < 160; i++) { const x = E.rr(0, w), y = E.rr(h * .1, h * .9), r = E.rr(5, 16); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r * 2.2, r, 0, 0, 7); g.fill(); } });
const clouds = new THREE.Mesh(new THREE.SphereGeometry(R * 1.015, 96, 64), new THREE.MeshStandardMaterial({ map: clx.t, transparent: true, depthWrite: false, roughness: 1 })); globe.add(clouds);
const atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.09, 64, 48), new THREE.ShaderMaterial({ transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
  fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.-abs(dot(vN,vV)), 2.); gl_FragColor = vec4(vec3(.35,.7,1.)*f*1.6, f); }' })); SP.add(atmo);
const posOf = (u, v, r = R) => new THREE.Vector3(-r * Math.cos(u * Math.PI * 2) * Math.sin(v * Math.PI), r * Math.cos(v * Math.PI), r * Math.sin(u * Math.PI * 2) * Math.sin(v * Math.PI));
// rotate the globe so country c faces +z (towards a camera on the +z axis), plus extra spin
function face(c, spin = 0, tilt = 0) { const p = posOf(...CENT[c]); globe.rotation.set(0, 0, 0); globe.rotation.y = -Math.atan2(p.x, p.z) + spin; globe.rotation.x = Math.asin(p.y / R) * .9 + tilt; }
const sat = new THREE.Group(); SP.add(sat);
{ const body = L.rbox(.5, .6, .5, .05, '#e0a92a', 'metal', { metal: .5, rough: .35 }); sat.add(body);
  const pnl = TK.canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#1d3f8f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8fb8ff'; g.lineWidth = 3; for (let x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
  for (const s of [-1, 1]) { const p = L.pmesh(new THREE.BoxGeometry(1.6, .03, .7), new THREE.MeshStandardMaterial({ map: pnl.t, roughness: .3, metalness: .4 })); p.position.x = s * 1.15; sat.add(p);
    const arm = L.pmesh(new THREE.CylinderGeometry(.025, .025, .4, 6).rotateZ(Math.PI / 2), L.paint('#c9ced8', 'metal')); arm.position.x = s * .3; sat.add(arm); }
  const dish = L.pmesh(new THREE.SphereGeometry(.28, 20, 10, 0, Math.PI * 2, 0, 1.1), L.paint('#f4f4f4', 'metal', { side: THREE.DoubleSide })); dish.rotation.x = Math.PI; dish.position.y = -.45; sat.add(dish);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff3a3a', toneMapped: false })); eye.position.set(0, .34, .2); sat.add(eye); }

// =============== WAR: crisis room with the live wall map ===============
const WR = new THREE.Group();
{ const fl = L.pbox(14, .2, 12, '#2a2f3e', 'tiles', { scale: .4 }); fl.position.y = -.1; WR.add(fl);
  const bw = L.pbox(14, 7, .2, '#1e2638', 'plaster', { scale: .4 }); bw.position.set(0, 3.5, -4.2); WR.add(bw);
  for (const s of [-1, 1]) { const sw = L.pbox(.2, 7, 12, '#232c42', 'plaster', { scale: .4 }); sw.position.set(s * 6, 3.5, 1.5); WR.add(sw); }
  const tb = L.rbox(5.2, .14, 1.6, .06, '#3a3f52', 'wood'); tb.position.set(0, .95, -.4); WR.add(tb);
  for (const x of [-2.2, 2.2]) { const lg = L.pbox(.2, .95, 1.2, '#2a2d3a', 'metal'); lg.position.set(x, .47, -.4); WR.add(lg); }
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const cs = L.rbox(1.6, 1, .8, .05, '#3a4256', 'metal'); cs.position.set(s * 4.6, .5, -2.6 + i * 2.2); cs.rotation.y = -s * .5; WR.add(cs);
    const sc = TK.board(256, 160, 1.3, (g, w, h) => { g.fillStyle = '#0a1a2a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3affb0'; g.lineWidth = 4; g.beginPath(); for (let x = 0; x < w; x += 8) g.lineTo(x, h / 2 + Math.sin(x * .08 + i * 2) * 30); g.stroke(); }, { glow: true });
    sc.position.set(s * 4.6 - s * .05, 1.35, -2.6 + i * 2.2 + .05); sc.rotation.set(-.4, -s * .5, 0); WR.add(sc); }
  const tray = L.pbox(9.6, 5, .1, '#0c0f18', 'metal'); tray.position.set(0, 3.6, -4.05); WR.add(tray); }
const scr = TK.board(1600, 820, 9.2, null, { glow: true }); scr.position.set(0, 3.6, -3.98); WR.add(scr);
const alarm = new THREE.PointLight('#ff2a2a', 0, 16, 1.4); alarm.position.set(0, 5.5, 1); WR.add(alarm);
const bulb = new THREE.Mesh(new THREE.SphereGeometry(.2, 12, 8), new THREE.MeshBasicMaterial({ color: '#ff3030', toneMapped: false })); bulb.position.set(0, 6.6, 0); WR.add(bulb);
function wall(o, extra) { const { g } = scr.userData; drawWorld(g, 1600, 820, o); if (extra) extra(g); scr.userData.t.needsUpdate = true; }
const redBar = (txt, t) => (g) => { g.fillStyle = Math.floor(t * 4) % 2 ? '#d8141c' : '#a00810'; g.fillRect(0, 0, 1600, 110); TK.text(g, txt, 800, 58, 72, '#fff'); };

// =============== VOID: the border where the road just ends ===============
const VD = new THREE.Group();
{ const gnd = L.pmesh(new THREE.PlaneGeometry(400, 200), L.paint('#6d9a4e', 'grass', { scale: .4, rough: .9 }), false); gnd.rotation.x = -Math.PI / 2; gnd.position.z = 94; VD.add(gnd);
  const cliff = L.pbox(400, 40, 1, '#5a4a44', 'rockStrata', { scale: .25 }); cliff.position.set(0, -20, -6.5); VD.add(cliff);
  const road = L.pmesh(new THREE.PlaneGeometry(4, 120), L.paint('#4a4d55', 'gravel', { scale: .5 }), false); road.rotation.x = -Math.PI / 2; road.position.set(0, .02, 54); VD.add(road);
  for (let z = -4; z < 110; z += 4) { const d = L.pbox(.18, .03, 1.8, '#f4efe0', 'grain'); d.position.set(0, .04, z); VD.add(d); }
  const rim = new THREE.Mesh(new THREE.BoxGeometry(400, .12, .25), new THREE.MeshBasicMaterial({ color: '#ff5a2a', toneMapped: false })); rim.position.set(0, .02, -6); VD.add(rim);
  for (const [x, z, w, wall, roof] of [[-7, 2, 3.4, '#f0c8a8', '#c9443a'], [8, 4, 3.2, '#cfe3d9', '#3a7fc4'], [-9, 14, 3.6, '#f3e3c0', '#5a5fb8'], [10, 18, 3.4, '#e9b9d2', '#c9443a']]) { const hs = TK.house(w, 3, wall, roof, x < 0 ? .5 : -.5); hs.position.set(x, 0, z); VD.add(hs); }
  for (const [x, z] of [[-4, 6], [4.5, 9], [-12, 6], [13, 10], [-5, 22], [6, 26]]) { const tr = TK.tree(1.1, x + z); tr.position.set(x, 0, z); VD.add(tr); } }
const gate = new THREE.Group(); gate.position.set(0, 0, 1.5); VD.add(gate);
const gArm = new THREE.Group(); gArm.position.set(-2.4, 1.1, 0); gate.add(gArm);
{ for (const x of [-2.4, 2.4]) { const p = L.pbox(.3, 1.2, .3, '#e8e2d6', 'plaster'); p.position.set(x, .6, 0); gate.add(p); }
  const bar = TK.board(512, 32, 4.8, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e2261c'; g.fillRect(i * w / 8, 0, w / 8, h); } g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(2, 2, w - 4, h - 4); }); bar.position.x = 2.4; gArm.add(bar);
  const booth = L.rbox(1.6, 2.4, 1.6, .08, '#f2efe6', 'plaster'); booth.position.set(-3.8, 1.2, .6); gate.add(booth);
  const bw = L.pbox(1.2, .7, .05, '#9fd8ff', 'grain', { emissive: 0x204060 }); bw.position.set(-3.8, 1.6, 1.42); gate.add(bw);
  const rf = L.rbox(2, .2, 2, .06, '#e2261c', 'plaster'); rf.position.set(-3.8, 2.5, .6); gate.add(rf);
  const sg = TK.board(1024, 300, 3.6, (g, w, h) => { g.fillStyle = '#1f5fbf'; g.beginPath(); g.roundRect(0, 0, w, h, 30); g.fill(); g.lineWidth = 14; g.strokeStyle = '#fff'; g.beginPath(); g.roundRect(20, 20, w - 40, h - 40, 22); g.stroke(); TK.text(g, 'FRONTERA', w / 2, h * .42, 130, '#fff'); TK.text(g, 'ADUANA · CONTROL', w / 2, h * .76, 56, '#ffd23f'); });
  sg.position.set(0, 3.6, -.05); gate.add(sg); for (const x of [-1.6, 1.6]) { const p = L.pmesh(new THREE.CylinderGeometry(.06, .07, 3.6, 8), L.paint('#d8d8d8', 'metal')); p.position.set(x, 1.8, -.1); gate.add(p); } }

// =============== CITY (day + night) and ROOM ===============
const DC = TK.city({ seed: 5, tall: 30 }); const DAYC = DC.G;
const NC = TK.city({ seed: 5, tall: 30, lit: true }); const NIGHT = NC.G;
const bill = TK.board(900, 520, 7, null, { glow: true }); bill.position.set(0, 8.5, -7.6); NIGHT.add(bill);
const billFrame = L.pbox(7.4, 4.5, .3, '#1a1c24', 'metal'); billFrame.position.set(0, 8.5, -7.8); NIGHT.add(billFrame);
function billDraw(t, mode) { const { g } = bill.userData; if (mode === 'ad') { const gr = g.createLinearGradient(0, 0, 900, 520); gr.addColorStop(0, '#ff7a3a'); gr.addColorStop(1, '#ffd23f'); g.fillStyle = gr; g.fillRect(0, 0, 900, 520); TK.text(g, 'REFRESCO', 450, 230, 130, '#fff', { stroke: 16 }); TK.text(g, '¡bien frío!', 450, 370, 80, INK); }
  else if (mode === 'static') { E.srand(Math.floor(t * 30)); for (let i = 0; i < 260; i++) { const v = Math.floor(E.rr(0, 255)); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(E.rr(0, 900), E.rr(0, 520), E.rr(20, 140), E.rr(4, 30)); } }
  else { g.fillStyle = '#0a0004'; g.fillRect(0, 0, 900, 520); g.fillStyle = '#e8141c'; g.globalAlpha = .6 + .4 * Math.sin(t * 14); g.beginPath(); g.moveTo(450, 70); g.lineTo(640, 400); g.lineTo(260, 400); g.closePath(); g.fill(); g.globalAlpha = 1; TK.text(g, '!', 450, 290, 220, '#0a0004'); TK.text(g, 'SEÑAL', 450, 470, 60, '#ff5a5a'); }
  bill.userData.t.needsUpdate = true; }
const RM = TK.room({ wall: '#8fb3d9', blanket: '#e8453c' }); const ROOM = RM.G;
const lap = new THREE.Group(); lap.position.set(-2.6, 1.1, -2.2); ROOM.add(lap);
{ const base = L.rbox(.9, .05, .6, .02, '#c9ced8', 'metal'); lap.add(base); }
const lapScr = TK.board(400, 260, .85, null, { glow: true }); lapScr.position.set(0, .32, -.28); lapScr.rotation.x = -.25; lap.add(lapScr);
function skyCard(night) { const { g, t } = RM.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); if (night) { gr.addColorStop(0, '#0a1030'); gr.addColorStop(1, '#2a2050'); } else { gr.addColorStop(0, '#5aa8f0'); gr.addColorStop(1, '#ffe2b0'); } g.fillStyle = gr; g.fillRect(0, 0, 256, 256); if (night) { g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(180, 70, 26, 0, 7); g.fill(); } t.needsUpdate = true; }

// =============== cast ===============
const hero = new Toon({ shirt: '#ff7a3a', pants: '#2e3c64', hair: { color: '#3a2418', style: 'spiky' }, pattern: 'stripes', patternColor: '#ffb08a', seed: 5 });
const pres = new Toon({ shirt: '#2a3a5a', pants: '#1e2638', collar: '#ffffff', tie: '#d8262c', hair: { color: '#c8c8c8', style: 'side' }, seed: 4, build: 'stout' });
const gen = new Toon({ shirt: '#4a5a3a', pants: '#3a4430', hat: 'cap', hatColor: '#3a4a2a', badge: '#ffd23f', hair: { color: '#2a2024', style: 'side' }, seed: 9 });
const aide = new Toon({ shirt: '#6a5fc4', pants: '#2a2430', hair: { color: '#1e1a1c', style: 'bun' }, collar: '#ffffff', seed: 3 });
const tech = new Toon({ shirt: '#3fb3a0', pants: '#3a3340', glasses: true, hair: { color: '#5a3a24', style: 'bowl' }, seed: 2 });
const sci1 = new Toon({ shirt: '#f4f4f4', pants: '#3a4a6a', collar: '#9fd8ff', glasses: true, hair: { color: '#8a3a1e', style: 'bun' }, seed: 11 });
const sci2 = new Toon({ shirt: '#f4f4f4', pants: '#2a2a30', collar: '#9fd8ff', hair: { color: '#e8e8e8', style: 'spiky' }, beard: '#e8e8e8', seed: 12 });
const sci3 = new Toon({ shirt: '#f4f4f4', pants: '#4a3b30', collar: '#9fd8ff', hair: { color: '#141216', style: 'side' }, seed: 13 });
const guard = new Toon({ shirt: '#4a6a8a', pants: '#2a3440', hat: 'cap', hatColor: '#1f3a5a', seed: 14 });
const abu = new Toon({ shirt: '#c9a23a', pants: '#3a3138', hat: 'flatcap', hatColor: '#4a4a52', hair: { color: '#e0e0e0', style: 'side' }, seed: 15 });
const c1 = new Toon({ shirt: '#d8435c', pants: '#3a3340', hair: { color: '#1e1a1c', style: 'bun' }, seed: 21 });
const c2 = new Toon({ shirt: '#f2c230', pants: '#4a3b30', hair: { color: '#2a2024', style: 'bowl' }, seed: 22, build: 'kid' });
const c3 = new Toon({ shirt: '#2f9fe0', pants: '#c9a56a', hat: 'beanie', hatColor: '#e8453c', seed: 23 });
const c4 = new Toon({ shirt: '#8a5ad8', pants: '#2a2a30', hair: { color: '#5a3a24', style: 'side' }, seed: 24 });
const cast = [hero, pres, gen, aide, tech, sci1, sci2, sci3, guard, abu, c1, c2, c3, c4];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const ph = (side = 1, glow = '#8fd8ff') => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y - 24); g.fillStyle = '#16141c'; g.beginPath(); g.roundRect(-20, -38, 40, 70, 9); g.fill(); g.fillStyle = glow; g.beginPath(); g.roundRect(-15, -32, 30, 56, 5); g.fill(); g.restore(); };
const reading = { armL: [150, 40], armR: [-12, -20], look: [.4, .8] };
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
const bl = E.blinkAt;

// =============== environments ===============
const ENV = {
  space: { skyTop: '#03040c', skyBot: '#060818', stars: true, fog: null, hemiSky: '#9fb8ff', hemiGround: '#101020', hemiI: .5, sunI: 2.3, sunColor: '#fff4e0', sunDir: [-1, .35, .8], exposure: 1.0, tint: '#ffffff' },
  morning: { skyTop: '#5aa0f0', skyBot: '#ffe0b8', fog: null, hemiSky: '#ffe8d0', hemiGround: '#8a7a6a', hemiI: 1.25, sunI: 2.4, sunColor: '#ffe0b0', sunDir: [-.6, .9, .9], exposure: 1.0, tint: '#fff2e2' },
  war: { skyTop: '#111', skyBot: '#111', fog: null, hemiSky: '#8fb0ff', hemiGround: '#20222c', hemiI: .95, sunI: 1.2, sunColor: '#cfe0ff', sunDir: [.3, 1, .9], exposure: 1.05, tint: '#cfdcff' },
  red: { skyTop: '#111', skyBot: '#111', fog: null, hemiSky: '#ff8a8a', hemiGround: '#2a1010', hemiI: .8, sunI: 1.0, sunColor: '#ff9a9a', sunDir: [.3, 1, .9], exposure: 1.05, tint: '#ffc0c0' },
  dim: { skyTop: '#111', skyBot: '#111', fog: null, hemiSky: '#6a80c0', hemiGround: '#181820', hemiI: .75, sunI: .8, sunColor: '#8090c0', sunDir: [.3, 1, .9], exposure: 1.1, tint: '#8a9ad0' },
  lab: { skyTop: '#111', skyBot: '#111', fog: null, hemiSky: '#e0f4ff', hemiGround: '#3a4a5a', hemiI: 1.25, sunI: 1.6, sunColor: '#ffffff', sunDir: [.3, 1, .9], exposure: 1.0, tint: '#eaf4ff' },
  void: { skyTop: '#2a1f5a', skyBot: '#000000', skyMid: 0, fog: ['#1a1230', 60, 220], hemiSky: '#c8b8ff', hemiGround: '#3a3040', hemiI: 1.1, sunI: 2.0, sunColor: '#ffc8a0', sunDir: [.6, .5, .9], exposure: 1.05, tint: '#ffe0d8' },
  day: { skyTop: '#3a8ee6', skyBot: '#d8ecff', fog: ['#cfe6f5', 80, 400], hemiSky: '#cfe4ff', hemiGround: '#8a8a7a', hemiI: 1.2, sunI: 2.9, sunColor: '#fff0d4', sunDir: [-.6, 1, .8], exposure: 1.0, tint: '#fff6ea' },
  night: { skyTop: '#060a1e', skyBot: '#1c2550', fog: ['#141a38', 40, 260], hemiSky: '#6070b0', hemiGround: '#20202a', hemiI: .85, sunI: .6, sunColor: '#90a8ff', sunDir: [.3, .9, .6], stars: true, exposure: 1.1, tint: '#b8c4ee' },
  roomNight: { skyTop: '#111', skyBot: '#111', fog: null, hemiSky: '#6a5a9a', hemiGround: '#20141a', hemiI: .5, sunI: .4, sunColor: '#8090c0', sunDir: [.3, 1, .9], exposure: 1.1, tint: '#c8a8c0' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const SUNC = { SP: v3(0, 0, 0), WR: v3(0, 0, -1), VD: v3(0, 0, 0), DAYC: v3(0, 0, 0), NIGHT: v3(0, 0, 0), ROOM: v3(0, 0, 0) };
const gk = (n) => GONE.slice(0, n).map(i => [i, 1]);

// 2D helpers
function hud(t, label, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#9affc8'; ctx.lineWidth = 6; const m = 70, l = 110;
  for (const [x, y, sx, sy] of [[m, 230, 1, 1], [W - m, 230, -1, 1], [m, H - 260, 1, -1], [W - m, H - 260, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x, y + sy * l); ctx.lineTo(x, y); ctx.lineTo(x + sx * l, y); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(W / 2, 760, 90, 0, 7); ctx.moveTo(W / 2 - 150, 760); ctx.lineTo(W / 2 - 60, 760); ctx.moveTo(W / 2 + 60, 760); ctx.lineTo(W / 2 + 150, 760); ctx.moveTo(W / 2, 610); ctx.lineTo(W / 2, 700); ctx.moveTo(W / 2, 820); ctx.lineTo(W / 2, 910); ctx.stroke();
  ctx.font = '800 44px SubFont, Inter'; ctx.fillStyle = '#9affc8'; ctx.textAlign = 'left'; ctx.fillText(label, m + 20, 300); ctx.fillText(`LAT ${(12.4 + t * .37).toFixed(3)}  LON ${(-71.2 + t * .21).toFixed(3)}`, m + 20, H - 300);
  if (Math.floor(t * 2) % 2) { ctx.fillStyle = '#ff3a3a'; ctx.beginPath(); ctx.arc(W - m - 150, 285, 16, 0, 7); ctx.fill(); ctx.fillText('REC', W - m - 120, 300); }
  ctx.globalAlpha = a * .12; ctx.fillStyle = '#000'; for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2); ctx.restore(); }
function glitchBars(t, a) { if (a <= 0) return; E.srand(Math.floor(t * 20) * 7 + 1); ctx.save(); for (let i = 0; i < 7; i++) { const y = E.rr(0, H), h = E.rr(8, 60); ctx.globalAlpha = a * E.rr(.3, .8); ctx.drawImage(E.renderer.domElement, 0, y, W, h, E.rr(-60, 60), y, W, h); ctx.fillStyle = ['#ff2a4a', '#2affd0', '#ffffff'][i % 3]; ctx.globalAlpha = a * .25; ctx.fillRect(0, y, W, h * .3); } ctx.restore(); }
function mapCard(t, o, x, y, w, rot = 0, a = 1) { if (a <= 0) return; const h = w / 2; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; E.roundRect(-w / 2 - 30, -h / 2 - 30, w + 60, h + 60, 24); ctx.fillStyle = '#f4ead2'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  ctx.translate(-w / 2, -h / 2); drawWorld(ctx, w, h, Object.assign({ t }, o)); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(0, 0, w, h); ctx.restore(); }
function scramble(t, final, t0, t1) { const A = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'; E.srand(Math.floor(t * 18) + 3); return [...final].map((ch, i) => ch === ' ' || t > lerp(t0, t1, (i + 1) / final.length) ? ch : A[Math.floor(E.rnd() * A.length)]).join(''); }
function crt(t, a = 1) { ctx.save(); ctx.globalAlpha = .18 * a; ctx.fillStyle = '#000'; for (let y = (t * 120) % 6; y < H; y += 6) ctx.fillRect(0, y, W, 3); ctx.restore(); E.vignette(.6 * a); }
function pings(t, t0, n = 14) { E.srand(9); for (let i = 0; i < n; i++) { const x = E.rr(200, W - 200), y = E.rr(520, 1060), s0 = t0 + i * .09; if (t < s0) continue; const k = ((t - s0) * 1.4) % 1; ctx.save(); ctx.strokeStyle = '#ff3a3a'; ctx.lineWidth = 6; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(x, y, 10 + k * 70, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; ctx.fillStyle = '#ff3a3a'; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill(); ctx.restore(); } }
function dust(t, a, y0 = 1000) { if (a <= 0) return; ctx.save(); for (let i = 0; i < 40; i++) { E.srand(i * 17 + 3); const x = E.rr(0, W) + Math.sin(t + i) * 30, sp = E.rr(40, 140), y = y0 - ((E.rr(0, 800) + t * sp) % 900); ctx.globalAlpha = a * E.rr(.3, .8); ctx.fillStyle = i % 3 ? '#ffb07a' : '#ff5a3a'; ctx.beginPath(); ctx.arc(x, y, E.rr(2, 6), 0, 7); ctx.fill(); } ctx.restore(); }

// ===================== SHOTS =====================
// 0 — HOOK "¿Qué pasaría si cada noche desapareciera un país?" the globe turns, a country burns into a void
const C1 = CUT(1), tDes0 = T(0, 'desapareciera'), tPais0 = T(0, 'país');
S(0, C1, 'SP', 'space', (t, lt) => {
  only(SP); sat.visible = false; const k = clamp((t - tDes0) / .6);
  globeMap('h' + Math.round(k * 12), { gone: [[GONE[0], k]] }); face(GONE[0], lerp(.9, 0, sss(0, tDes0, t)), -.1);
  clouds.rotation.y = t * .03; const z = lerp(46, 33, easeOut(0, C1, lt));
  E.cam(v3(lerp(-3, 0, easeOut(0, C1, lt)), 1.2, z), v3(0, -2.6, 0), 40, lerp(-6, 0, easeOut(0, 1.5, lt)) + shake(t, tPais0, .8, .4));
  lens = { focus: 33, blur: 0, inkFar: 400 };
  fx = (t) => { TK.title(t, ['¿Y SI CADA NOCHE', 'DESAPARECIERA', 'UN PAÍS?'], C1 - .05, ['#ffffff', '#ffd23f', '#ff4a3a'], 250, 104); dust(t, k * .7, 1100); E.flash(t > tDes0 ? .5 * Math.exp(-(t - tDes0) * 9) : 0, '255,90,40'); };
});
// 1a — "Imagina despertar mañana" he wakes up, stretches in the morning
const tDesc = T(1, 'descubrir'), C2 = CUT(2);
S(C1, tDesc - .1, 'ROOM', 'morning', (t, lt) => {
  only(ROOM, hero); skyCard(false); lapScr.visible = false; RM.lampLight.intensity = 3; const up = backOut(T(1, 'despertar'), T(1, 'despertar') + .4, t);
  hero.set(1.6, 0, -.4); hero.draw({ face: t < T(1, 'despertar') + .1 ? 'sleep' : 'content', facing: 1, armL: [lerp(10, 170, up), lerp(10, -20, up)], armR: [lerp(-10, -170, up), lerp(-10, 20, up)], blink: bl(t, 1), bob: up * .1 });
  E.cam(v3(lerp(-.4, .4, lt / 1.6), 1.6, lerp(4.6, 3.9, easeOut(0, 1.6, lt))), v3(1.2, 1.25, -.8), 42, 0);
  lens = { focus: 4.2, blur: 9 };
  fx = (t) => { ctx.save(); ctx.globalAlpha = .18; ctx.fillStyle = '#ffd8a0'; ctx.fillRect(0, 0, W, H); ctx.restore(); };
});
// 1b — "y descubrir que un país entero ha desaparecido... sin dejar rastro." phone news, the map has a hole
S(tDesc - .1, C2, 'ROOM', 'morning', (t, lt) => {
  only(ROOM, hero); skyCard(false); lapScr.visible = false;
  hero.set(0, 0, 0); hero.draw(Object.assign({ face: t > T(1, 'desaparecido') ? 'shock' : 'neutral', facing: 1, extra: ph(1), blink: t > T(1, 'desaparecido') ? false : bl(t, 2), sticker: t > T(1, 'rastro') ? 'sweat' : null, stickerK: backOut(T(1, 'rastro'), T(1, 'rastro') + .2, t) }, reading));
  E.cam(v3(.2, 1.5, lerp(3.4, 2.7, easeOut(0, C2 - tDesc, lt))), v3(.2, 1.2, -.5), 40, shake(t, T(1, 'desaparecido'), .6, .4));
  lens = { focus: 3, blur: 13 };
  fx = (t) => { const pk = backOut(tDesc, tDesc + .35, t);
    TK.phone(W / 2 + 120, 760, 400, (g, w, h) => { g.fillStyle = '#d8141c'; g.fillRect(0, 0, w, 120); TK.text(g, 'ÚLTIMA HORA', w / 2, 62, 46, '#fff');
      g.save(); g.translate(14, 160); drawWorld(g, w - 28, (w - 28) / 2, { gone: [[GONE[0], ss(T(1, 'desaparecido') - .1, T(1, 'desaparecido') + .4, t)]], t }); g.restore();
      TK.text(g, 'Un país entero', w / 2, 420, 40, INK); TK.text(g, 'ha desaparecido', w / 2, 470, 40, '#d8141c'); for (let i = 0; i < 4; i++) { g.fillStyle = '#d8dbe4'; g.fillRect(30, 540 + i * 50, w - 60 - (i % 2) * 80, 22); } TK.text(g, '0 rastros', w / 2, 760, 44, '#d8141c'); }, { scale: pk, rot: .06 });
    if (t > T(1, 'rastro')) TK.stamp('SIN RASTRO', W / 2 + 120, 1020, 70, T(1, 'rastro'), t); };
});
// 2 — "Y lo peor: esta noche desaparecerá otro." night side of the globe, a red target locks onto the next one
const C3 = CUT(3), tPeor = T(2, 'peor'), tOtro = T(2, 'otro');
S(C2, C3, 'SP', 'space', (t, lt) => {
  only(SP); sat.visible = false; globeMap('n2', { gone: [[GONE[0], 1]], hl: null }); face(GONE[1], lerp(.25, 0, easeOut(0, C3 - C2, lt)), -.05); clouds.rotation.y = t * .03;
  E.cam(v3(1.5, .6, lerp(30, 24, easeOut(0, C3 - C2, lt))), v3(0, 0, 0), 40, lerp(4, 0, easeOut(0, 1, lt)));
  lens = { focus: 24, blur: 0, lift: '#0a0418', inkFar: 400 };
  fx = (t) => { const [x, y] = TK.toScreen(...posOf(...CENT[GONE[1]]).applyEuler(globe.rotation).toArray()); const k = backOut(tPeor, tPeor + .4, t), r = lerp(320, 90, easeOut(tPeor, tOtro, t));
    if (t > tPeor) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.5); ctx.strokeStyle = '#ff2a2a'; ctx.lineWidth = 10; ctx.globalAlpha = clamp(k); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(r - 40, 0); ctx.lineTo(r + 40, 0); ctx.stroke(); } ctx.restore(); }
    if (t > tOtro - .05) E.bigText('¿EL SIGUIENTE?', W / 2, 330, 110, { scale: backOut(tOtro - .05, tOtro + .2, t), color: '#ff4a3a', rot: -.04 });
    if (t > T(2, 'noche')) TK.counterYear('23:59', W / 2, H - 560, backOut(T(2, 'noche'), T(2, 'noche') + .3, t), .7); };
});
// 3 — "Al principio, el mundo pensaría que es un error." crisis room, the technician laughs it off
const C4 = CUT(4), tErr = T(3, 'error');
S(C3, C4, 'WR', 'war', (t, lt) => {
  only(WR, tech, pres); alarm.intensity = 0; wall({ gone: gk(1), t }, (g) => { if (t > tErr - .1) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(500, 300, 600, 220); TK.text(g, 'ERROR 404', 800, 410, 110, '#ffd23f'); } });
  tech.set(-.6, 0, 1.2); tech.draw({ face: t > T(3, 'mundo') ? 'grin' : 'smile', facing: 1, armL: [100, 60], armR: [-20, -10], bob: Math.abs(Math.sin(t * 10)) * .15 * (t > T(3, 'mundo') ? 1 : 0), blink: bl(t, 2), talk: talk(t, T(3, 'mundo'), C4 - .2) });
  pres.set(.75, 0, .9); pres.draw({ face: t > tErr ? 'smug' : 'neutral', facing: -1, armL: t > tErr ? [70, 80] : [10, 10], armR: t > tErr ? [-70, -80] : [-10, -10], blink: bl(t, 4) });
  E.cam(v3(lerp(.6, -.3, sss(0, C4 - C3, lt)), 1.5, lerp(5.6, 5, easeOut(0, C4 - C3, lt))), v3(0, 1.15, -1), 46, 0);
  lens = { focus: 4.6, blur: 7 };
  fx = (t) => { if (t > tErr) TK.sticker('¿?', W / 2 + 280, 860, 130, '#ffd23f', tErr, t, -.15); };
});
// 4 — "Pero los satélites confirmarían algo imposible:" the satellite glides over the planet and scans
const C5 = CUT(5), tSat = T(4, 'satélites'), tImp = T(4, 'imposible');
S(C4, C5, 'SP', 'space', (t, lt) => {
  only(SP); sat.visible = true; globeMap('n2', { gone: [[GONE[0], 1]] }); face(GONE[0], .15 + lt * .04, -.25);
  const k = easeOut(0, C5 - C4, lt); sat.position.set(lerp(-1.2, .6, k), 6.9, 3.2); sat.rotation.set(.2, lt * .3, Math.sin(lt) * .08);
  E.cam(v3(lerp(-3.2, -1.4, k), 7.5, lerp(7.2, 6.2, k)), v3(lerp(-.4, .4, k), 6.4, 2.2), 42, lerp(-8, -3, k));
  lens = { focus: 3.4, blur: 9, inkFar: 400 };
  fx = (t) => { const [x, y] = TK.toScreen(sat.position.x, sat.position.y - .45, sat.position.z); if (t > tSat) { ctx.save(); ctx.globalAlpha = .35 + .15 * Math.sin(t * 20); const gr = ctx.createLinearGradient(x, y, x, H); gr.addColorStop(0, 'rgba(120,255,200,.9)'); gr.addColorStop(1, 'rgba(120,255,200,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.lineTo(x + 20, y); ctx.lineTo(x + 380, H); ctx.lineTo(x - 380, H); ctx.closePath(); ctx.fill(); ctx.restore(); }
    if (t > tImp - .05) E.bigText('IMPOSIBLE', W / 2, 360, 140, { scale: backOut(tImp - .05, tImp + .2, t), color: '#ff4a3a', rot: .03 }); };
});
// 5a — "donde antes había ciudades, carreteras y millones de personas," satellite feed over a living city
const tAhora = T(5, 'ahora'), C6 = CUT(6);
S(C5, tAhora - .05, 'DAYC', 'day', (t, lt) => {
  only(DAYC); const k = lt / (tAhora - C5);
  E.cam(v3(lerp(-14, 6, k), 95, 70), v3(lerp(-10, 8, k), 0, -14), 42, lerp(-4, 4, k));
  lens = { focus: 70, blur: 0, inkFar: 400 };
  fx = (t) => { hud(t, 'SAT-07 · EN VIVO'); for (const [w, s] of [['ciudades', 'CIUDADES'], ['carreteras', 'CARRETERAS'], ['millones', 'MILLONES DE PERSONAS']]) { const t0 = T(5, w); if (t > t0 - .05) { const i = ['ciudades', 'carreteras', 'millones'].indexOf(w); E.bigText(s, W / 2, 420 + i * 110, 72, { scale: backOut(t0 - .05, t0 + .2, t), color: '#ffffff' }); } } };
});
// 5b — "ahora solo habría un enorme vacío." same feed: the land just ends, black nothing, glowing rim
S(tAhora - .05, C6, 'VD', 'void', (t, lt) => {
  only(VD); gArm.rotation.z = 0; const k = easeOut(0, C6 - tAhora, lt);
  E.cam(v3(lerp(3, 0, k), lerp(34, 16, k), lerp(30, 20, k)), v3(0, lerp(-2, -6, k), -8), 42, lerp(4, 0, k) + shake(t, tAhora, 1, .5));
  lens = { focus: 30, blur: 0, inkFar: 400 };
  fx = (t) => { hud(t, 'SAT-07 · EN VIVO', 1 - ss(T(5, 'vacío') + .3, C6, t)); glitchBars(t, 1 - ss(tAhora, tAhora + .3, t)); dust(t, .8, 760); if (t > T(5, 'vacío') - .05) E.bigText('VACÍO', W / 2, 420, 170, { scale: backOut(T(5, 'vacío') - .05, T(5, 'vacío') + .2, t), color: '#ff5a3a' }); };
}, { hard: true });
// 6 — "Los gobiernos entrarían en pánico." red alarm, the president slams the table, phones everywhere
const C7 = CUT(7), tPan = T(6, 'pánico');
S(C6, C7, 'WR', 'red', (t, lt) => {
  only(WR, pres, gen, aide); alarm.intensity = 30 * (.5 + .5 * Math.sin(t * 12)); bulb.material.color.setRGB(1, .15 + .15 * Math.sin(t * 12), .15);
  wall({ gone: gk(2), t }, redBar('ALERTA MÁXIMA', t));
  const slam = t > tPan ? 1 : 0; pres.set(0, 0, .3); pres.draw({ face: 'angry', facing: 1, armL: slam ? [40, 10] : [130, 40], armR: slam ? [-40, -10] : [-130, -40], sticker: 'vein', stickerK: 1, bob: slam * .1, blink: false, talk: talk(t, C6 + .1, tPan) });
  gen.set(-1.7, 0, -.4); gen.draw({ face: 'scared', facing: 1, armL: [170 + Math.sin(t * 14) * 10, 0], blink: false, sticker: 'sweat', stickerK: 1 });
  aide.set(1.7, 0, -.5); aide.draw({ face: 'worried', facing: -1, extra: ph(1, '#ff5a5a'), armL: [150, 40], blink: false });
  E.cam(v3(0, 1.5, lerp(5.2, 4.4, easeOut(0, C7 - C6, lt))), v3(0, 1.0, -.5), 44, shake(t, tPan, 1.4, .5) + Math.sin(t * 3) * 1.5);
  lens = { focus: 4.2, blur: 8, lift: '#200404' };
  fx = (t) => { if (t > tPan - .05) TK.stamp('PÁNICO', W / 2, 400, 130, tPan - .05, t); E.flash(t > tPan ? .4 * Math.exp(-(t - tPan) * 10) : 0, '255,40,40'); };
});
// 7 — "Las fronteras dejarían de tener sentido." border post, the road beyond it ends in the void
const C8 = CUT(8), tSent = T(7, 'sentido');
S(C7, C8, 'VD', 'void', (t, lt) => {
  only(VD, guard); gArm.rotation.z = lerp(0, 1.35, easeOut(tSent, tSent + .5, t));
  guard.set(.9, 0, 3.6); guard.draw({ face: t > tSent ? 'think' : 'worried', facing: -1, look: [-1, -.2], armL: t > tSent ? [160, 60] : [10, 10], armR: t > tSent ? [-70, -80] : [-10, -10], blink: bl(t, 3), sticker: t > tSent ? 'sweat' : null, stickerK: 1 });
  const k = sss(0, C8 - C7, lt); E.cam(v3(lerp(2.4, .9, k), 1.75, lerp(8.2, 7.4, k)), v3(lerp(1, .5, k), 1.3, lerp(2.6, 0, k)), 44, lerp(3, -2, k));
  lens = { focus: lerp(7, 9, k), blur: 6, inkFar: 220 };
  fx = (t) => { dust(t, .7, 900); if (t > tSent) TK.sticker('?', W / 2 + 230, 520, 200, '#ffd23f', tSent, t, .2); };
});
// 8a — "Los vuelos serían cancelados" departures board flips to CANCELADO over a blurred crowd
const tMill = T(8, 'millones') - .1, C9 = CUT(9), tCanc = T(8, 'cancelados');
S(C8, tMill, 'NIGHT', 'night', (t, lt) => {
  only(NIGHT, c1, c3, c4, c2); billDraw(t, 'ad');
  for (const [c, x, z, f] of [[c1, -1.2, 2, 1], [c3, .3, 1.4, -1], [c4, 1.6, 2.4, -1], [c2, -.4, 3, 1]]) { c.set(x, 0, z); c.draw({ face: 'worried', facing: f, back: true, blink: false }); }
  E.cam(v3(0, 1.7, 8), v3(0, 1.6, 0), 44, 0); lens = { focus: 2, blur: 16 };
  fx = (t) => { const y0 = 380; E.roundRect(90, y0 - 70, W - 180, 760, 30); ctx.fillStyle = '#14161e'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#ffd23f'; ctx.fillRect(110, y0 - 50, W - 220, 90); TK.text(ctx, 'SALIDAS', W / 2, y0 - 4, 60, INK);
    [['MADRID', '21:40'], ['TOKIO', '21:55'], ['LIMA', '22:05'], ['PARÍS', '22:20'], ['NUEVA YORK', '22:35'], ['BOGOTÁ', '22:50']].forEach(([c, h], i) => { const y = y0 + 110 + i * 100, tf = tCanc - .25 + i * .07; const flip = t > tf;
      TK.text(ctx, h, 150, y, 46, '#ffd23f', { align: 'left' }); TK.text(ctx, c, 330, y, 46, '#ffffff', { align: 'left' });
      const sq = Math.abs(Math.cos(clamp((t - tf) / .12) * Math.PI)); ctx.save(); ctx.translate(W - 250, y); ctx.scale(1, t > tf && t < tf + .12 ? sq : 1); TK.text(ctx, flip ? 'CANCELADO' : 'A TIEMPO', 0, 0, 44, flip ? '#ff3a3a' : '#3affb0'); ctx.restore(); });
    if (t > tCanc + .3) TK.stamp('CANCELADOS', W / 2, 1000, 100, tCanc + .3, t, -.1); };
});
// 8b — "y millones de personas intentarían descubrir qué lugar sería el siguiente." crowd on the street, phones, ?
S(tMill, C9, 'NIGHT', 'night', (t, lt) => {
  only(NIGHT, c1, c2, c3, c4, abu, hero); billDraw(t, 'ad');
  const P = [[c1, -1.5, 1.4, 1], [c2, -.6, 2.6, 1], [c3, .5, 1, -1], [c4, 1.5, 2.1, -1], [abu, -2.2, -.4, 1], [hero, 2.2, -.2, -1]];
  P.forEach(([c, x, z, f], i) => { c.set(x + Math.sin(t * 2 + i) * .1, 0, z); c.draw(Object.assign({ face: i % 2 ? 'scared' : 'worried', facing: f, extra: ph(1), blink: bl(t, i) }, reading, { look: [Math.sin(t * 3 + i) * .6, .6] })); });
  const k = easeOut(0, C9 - tMill, lt); E.cam(v3(lerp(-.8, .8, k), lerp(1.9, 2.5, k), lerp(8, 9, k)), v3(0, lerp(1.1, .9, k), .6), 44, lerp(-2, 2, k));
  lens = { focus: 8.6, blur: 6 };
  fx = (t) => { P.forEach(([c, x, z], i) => { const t0 = T(8, 'descubrir') + i * .08; if (t < t0) return; const [sx, sy] = TK.toScreen(x, 2.25, z); TK.sticker('?', sx, sy - 40, 90, i % 2 ? '#ffd23f' : '#ffffff', t0, t, (i % 2 ? .2 : -.2)); });
    if (t > T(8, 'siguiente') - .05) E.bigText('¿DÓNDE SERÁ?', W / 2, 330, 110, { scale: backOut(T(8, 'siguiente') - .05, T(8, 'siguiente') + .2, t), color: '#ffd23f' }); };
});
// 9 — "Pero entonces ocurriría algo todavía más aterrador:" lights die, slow push towards the wall map
const C10 = CUT(10), tAter = T(9, 'aterrador');
S(C9, C10, 'WR', 'dim', (t, lt) => {
  only(WR, pres, gen, aide); alarm.intensity = 0; const fl = (Math.floor(t * 12) % 7 === 0 || (t > tAter && t < tAter + .15)) ? 1 : 0;
  wall({ gone: gk(3), t, dark: .35 + fl * .5 });
  for (const [c, x] of [[gen, -1.5], [pres, 0], [aide, 1.5]]) { c.set(x, 0, 1.2); c.draw({ face: 'neutral', facing: 1, back: true }); }
  E.cam(v3(0, 1.7, lerp(7.5, 5.8, sss(0, C10 - C9, lt))), v3(0, 2.0, -3), 46, lerp(-2, 2, lt / (C10 - C9)));
  lens = { focus: 7, blur: 4, lift: '#04040c', sat: .8 };
  fx = (t) => { TK.blackout(fl * .55); if (t > tAter) E.flash(.35 * Math.exp(-(t - tAter) * 8)); };
});
// 10 — "todos los mapas comenzarían a cambiar solos." the paper map wobbles, borders crawl by themselves
const C11 = CUT(11), tCamb = T(10, 'cambiar');
S(C10, C11, 'WR', 'dim', (t, lt) => {
  only(WR); wall({ gone: gk(3), t, wob: 1, dark: .2 });
  E.cam(v3(Math.sin(t) * .3, 2.6, 2.5), v3(0, 3.2, -4), 44, 0); lens = { focus: 2, blur: 14, lift: '#04040c' };
  fx = (t) => { const w = ss(T(10, 'mapas') - .2, tCamb, t); mapCard(t, { gone: gk(3), wob: .35 + w * 1.2 }, W / 2, 820, 900, Math.sin(t * 2) * .04, backOut(C10, C10 + .35, t));
    if (t > tCamb) { ctx.save(); ctx.globalAlpha = .9; TK.text(ctx, '¿?', W / 2 + 340, 470, 120, '#ffd23f', { stroke: 14 }); ctx.restore(); } glitchBars(t, w * .5); };
});
// 11a — "Un país desaparecería de internet," the browser says the country does not exist
const tLib = T(11, 'libros') - .2, tRec = T(11, 'recuerdos') - .2, C12 = CUT(12);
S(C11, tLib, 'ROOM', 'roomNight', (t, lt) => {
  only(ROOM, hero); skyCard(true); lapScr.visible = true; RM.lampLight.intensity = 2; { const { g, t: tx } = lapScr.userData; g.fillStyle = '#e8ecf4'; g.fillRect(0, 0, 400, 260); g.fillStyle = '#d8141c'; g.font = '900 60px CapFont'; g.textAlign = 'center'; g.fillText('404', 200, 150); tx.needsUpdate = true; }
  hero.set(-2.6, 0, -1.3); hero.draw({ face: 'think', facing: -1, back: true, armL: [80, 50], armR: [-80, -50] });
  E.cam(v3(-1.6, 1.8, 1.4), v3(-2.6, 1.3, -2.2), 44, 0); lens = { focus: 3.2, blur: 12, lift: '#080414' };
  fx = (t) => { const k = backOut(C11 + .05, C11 + .35, t); ctx.save(); ctx.translate(W / 2, 700); ctx.scale(k, k); ctx.rotate(-.03);
    E.roundRect(-430, -300, 860, 600, 28); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#e4e8f0'; ctx.fillRect(-425, -295, 850, 90);
    for (const [i, c] of [[0, '#ff5a5a'], [1, '#ffd23f'], [2, '#3ad07a']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-380 + i * 46, -250, 14, 0, 7); ctx.fill(); }
    E.roundRect(-230, -275, 620, 50, 25); ctx.fillStyle = '#fff'; ctx.fill(); ctx.font = '800 30px SubFont'; ctx.fillStyle = '#666'; ctx.textAlign = 'left'; ctx.fillText('mapamundi.org/valdoria', -200, -240);
    TK.text(ctx, '404', 0, -60, 190, '#d8141c', { stroke: 12 }); TK.text(ctx, 'País no encontrado', 0, 100, 62, INK); TK.text(ctx, 'Este país nunca existió', 0, 180, 40, '#888', { weight: 800 }); ctx.restore(); };
});
// 11b — "de los libros" an atlas: the country's name and shape erase themselves
S(tLib, tRec, 'ROOM', 'roomNight', (t, lt) => {
  only(ROOM); skyCard(true); lapScr.visible = true;
  E.cam(v3(-2.2, 2.2, -.6), v3(-2.6, 1.1, -2.2), 44, 4); lens = { focus: 2, blur: 14, lift: '#080414' };
  fx = (t) => { const k = backOut(tLib, tLib + .3, t), er = ss(T(11, 'libros'), tRec - .05, t); ctx.save(); ctx.translate(W / 2, 760); ctx.scale(k, k); ctx.rotate(.04);
    for (const s of [-1, 1]) { ctx.save(); ctx.beginPath(); ctx.moveTo(0, -330); ctx.quadraticCurveTo(s * 220, -370, s * 450, -330); ctx.lineTo(s * 450, 330); ctx.quadraticCurveTo(s * 220, 290, 0, 330); ctx.closePath(); ctx.fillStyle = '#fbf3e0'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
    ctx.fillStyle = '#d8ccb0'; for (let i = 0; i < 9; i++) ctx.fillRect(40, -200 + i * 50, 340 - (i % 3) * 60, 16);
    TK.text(ctx, 'ATLAS', -225, -250, 54, '#7a3a14');
    ctx.save(); ctx.globalAlpha = 1 - er; ctx.beginPath(); ctx.ellipse(-225, 0, 150 * (1 - er * .3), 110, .3, 0, 7); ctx.fillStyle = '#5cb85a'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
    ctx.setLineDash([12, 10]); ctx.lineWidth = 5; ctx.strokeStyle = '#b0a080'; ctx.beginPath(); ctx.ellipse(-225, 0, 150, 110, .3, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    const name = 'VALDORIA'; [...name].forEach((ch, i) => { const a = 1 - ss(T(11, 'libros') + i * .05, T(11, 'libros') + i * .05 + .25, t); if (a > 0) { ctx.globalAlpha = a; TK.text(ctx, ch, -380 + i * 44, 200 - (1 - a) * 40, 56, INK); } }); ctx.globalAlpha = 1;
    ctx.restore(); TK.sticker('X', W / 2 - 220, 640, 120, '#ff3a3a', T(11, 'libros') + .35, t, .1); };
});
// 11c — "y hasta de los recuerdos de algunas personas." grandpa's memory bubble fades away
S(tRec, C12, 'ROOM', 'roomNight', (t, lt) => {
  only(ROOM, abu); skyCard(true); lapScr.visible = false;
  abu.set(0, 0, 0); abu.draw({ face: t > T(11, 'personas') ? 'sad' : 'think', facing: -1, look: [-.5, -.5], armL: [130, 70], blink: bl(t, 2) });
  E.cam(v3(-.3, 1.6, lerp(3.6, 3.0, easeOut(0, C12 - tRec, lt))), v3(-.3, 1.3, -.4), 40, -3); lens = { focus: 3.3, blur: 12, lift: '#080414' };
  fx = (t) => { const a = 1 - ss(T(11, 'algunas'), C12 - .1, t); ctx.save(); ctx.globalAlpha = a; TK.thought('house', W / 2 - 230, 420, 1.5, t); ctx.restore();
    if (a < 1) { E.srand(4); for (let i = 0; i < 30; i++) { const x = W / 2 - 230 + E.rr(-160, 160), y = 420 + E.rr(-120, 120) - (1 - a) * E.rr(100, 300); ctx.globalAlpha = a; ctx.fillStyle = '#fff'; ctx.fillRect(x, y, 10, 10); } ctx.globalAlpha = 1; }
    if (t > T(11, 'personas')) TK.sticker('?', W / 2 + 200, 470, 150, '#ffd23f', T(11, 'personas'), t, .2); };
});
// 12 — "Hasta que un grupo de científicos descubriría un patrón:" the lab team at the wall map, one points
const C13 = CUT(13), tPat = T(12, 'patrón');
S(C12, C13, 'WR', 'lab', (t, lt) => {
  only(WR, sci1, sci2, sci3); alarm.intensity = 0; bulb.material.color.set('#ff3030');
  wall({ gone: gk(5), t, path: ss(tPat - .2, C13 + .3, t) * .9 });
  sci1.set(-1.4, 0, .6); sci1.draw({ face: t > tPat ? 'shock' : 'think', facing: 1, armL: t > T(12, 'descubriría') ? [150, -10] : [10, 10], blink: bl(t, 1), talk: talk(t, T(12, 'descubriría'), tPat + .3) });
  sci2.set(.2, 0, .3); sci2.draw({ face: 'think', facing: -1, look: [-.8, .3], armL: [120, 70], blink: bl(t, 2) }); sci3.set(1.6, 0, .9); sci3.draw({ face: t > tPat ? 'shock' : 'neutral', facing: -1, blink: bl(t, 3), extra: ph(1) });
  const k = sss(0, C13 - C12, lt); E.cam(v3(lerp(-1.4, .4, k), 1.6, lerp(5.6, 4.9, k)), v3(0, 1.25, -1), 46, 0); lens = { focus: 5.4, blur: 6 };
  fx = (t) => { if (t > tPat - .05) E.bigText('¡UN PATRÓN!', W / 2, 330, 120, { scale: backOut(tPat - .05, tPat + .2, t), color: '#3affb0', rot: -.03 }); };
});
// 13 — "los países no estaban desapareciendo al azar." the red line connects every vanished country
const C14 = CUT(14), tAzar = T(13, 'azar');
S(C13, C14, 'WR', 'lab', (t, lt) => {
  only(WR); wall({ gone: gk(5), t, path: lerp(.9, 4, ss(C13, tAzar, t)) });
  E.cam(v3(0, 3.1, lerp(3.4, 2.6, easeOut(0, C14 - C13, lt))), v3(0, 3.3, -4), 50, 0); lens = { focus: 3.6, blur: 8 };
  fx = (t) => { mapCard(t, { gone: gk(5), path: lerp(.9, 4, ss(C13, tAzar, t)) }, W / 2, 790, 940, -.02, backOut(C13, C13 + .3, t));
    if (t > T(13, 'no') - .05) { const k = backOut(T(13, 'no') - .05, T(13, 'no') + .2, t); ctx.save(); ctx.translate(W / 2 + 300, 380); ctx.scale(k, k); ctx.rotate(.2); E.roundRect(-70, -70, 140, 140, 24); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = INK; for (const [x, y] of [[-35, -35], [35, -35], [0, 0], [-35, 35], [35, 35]]) { ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fill(); } ctx.restore(); }
    if (t > tAzar) TK.stamp('NO ES AZAR', W / 2, 1060, 96, tAzar, t, -.08); };
});
// 14a — "Todos tenían algo en común..." the line keeps going, dashed, towards somewhere
const tSig = T(14, 'siguiente') - .1, C15 = CUT(15), tInv = T(14, 'investigando');
S(C14, tSig, 'WR', 'lab', (t, lt) => {
  only(WR, sci1, sci2, sci3); wall({ gone: gk(5), t, path: lerp(4, 4.55, ss(C14, tSig, t)) });
  for (const [c, x] of [[sci1, -1.4], [sci2, 0], [sci3, 1.4]]) { c.set(x, 0, 1.4); c.draw({ face: 'neutral', facing: 1, back: true }); }
  E.cam(v3(lerp(.6, -.3, lt / (tSig - C14)), 1.7, lerp(7.2, 6.4, easeOut(0, tSig - C14, lt))), v3(0, 2.1, -3.5), 46, 0); lens = { focus: 6.4, blur: 5 };
  fx = (t) => { if (t > T(14, 'común') - .05) E.bigText('ALGO EN COMÚN…', W / 2, 330, 96, { scale: backOut(T(14, 'común') - .05, T(14, 'común') + .2, t), color: '#ffd23f' }); };
});
// 14b — "y el siguiente sería el país desde donde estaban investigando." the pin drops on THEIR country; alarm
S(tSig, C15, 'WR', 'red', (t, lt) => {
  only(WR, sci1, sci2, sci3); const tp = T(14, 'país'); alarm.intensity = t > tp ? 30 * (.5 + .5 * Math.sin(t * 12)) : 0;
  wall({ gone: gk(5), t, path: lerp(4.55, 5, ss(tSig, tp, t)), pin: backOut(tp, tp + .4, t), hl: t > tp ? TARGET : null }, t > T(14, 'desde') ? (g) => { g.fillStyle = '#d8141c'; g.fillRect(0, 0, 1600, 110); TK.text(g, 'ESTÁS AQUÍ', 800, 58, 70, '#fff'); } : null);
  sci1.set(-1.3, 0, .7); sci1.draw({ face: 'scared', facing: 1, armL: [170, 0], armR: [-170, 0], blink: false, sticker: 'sweat', stickerK: backOut(tp, tp + .2, t) });
  sci2.set(.1, 0, .4); sci2.draw({ face: 'shock', facing: -1, blink: false }); sci3.set(1.5, 0, .9); sci3.draw({ face: 'scared', facing: -1, blink: false, bob: Math.abs(Math.sin(t * 16)) * .2 });
  const k = easeOut(0, .4, lt); E.cam(v3(lerp(-1.5, 0, k), 1.6, lerp(4.2, 5.4, k)), v3(0, 1.3, -1), 46, shake(t, tp, 1.2, .5) + lerp(-6, 0, k)); lens = { focus: 5, blur: 7, lift: '#180404' };
  fx = (t) => { E.flash(t > tp ? .45 * Math.exp(-(t - tp) * 10) : 0, '255,40,40'); if (t > tInv - .05) E.bigText('¡SON ELLOS!', W / 2, 330, 120, { scale: backOut(tInv - .05, tInv + .2, t), color: '#ff4a3a' }); };
}, { hard: true });
// 15a — "Entonces aparecería una última señal" the giant billboard over the crowd glitches into a red warning
const tPant = T(15, 'pantallas') - .1, C16 = CUT(16), tSen = T(15, 'señal');
S(C15, tPant, 'NIGHT', 'night', (t, lt) => {
  only(NIGHT, c1, c2, c3, c4, hero); billDraw(t, t < T(15, 'aparecería') ? 'ad' : t < tSen ? 'static' : 'warn');
  for (const [c, x, z, f] of [[c1, -1.8, 2.2, 1], [c2, -.6, 3, 1], [c3, .7, 2, -1], [c4, 1.9, 2.8, -1], [hero, -.1, 1.2, 1]]) { c.set(x, 0, z); c.draw({ face: t > tSen ? 'shock' : 'worried', facing: f, look: [0, -1], blink: false }); }
  const k = easeOut(0, tPant - C15, lt); E.cam(v3(0, lerp(1.4, 1.1, k), lerp(9.5, 8.2, k)), v3(0, lerp(4, 5.6, k), -4), 50, lerp(3, -3, k));
  lens = { focus: 7.4, blur: 4, lift: t > tSen ? '#140004' : '#000000' };
  fx = (t) => { glitchBars(t, ss(T(15, 'aparecería'), tSen, t) * (1 - ss(tSen, tSen + .4, t))); if (t > tSen) E.flash(.4 * Math.exp(-(t - tSen) * 8), '255,30,30'); };
});
// 15b — "en las pantallas de todo el planeta:" the night globe lights up with red signals everywhere
S(tPant, C16, 'SP', 'space', (t, lt) => {
  only(SP); sat.visible = false; globeMap('n5', { gone: gk(5), dark: .45 }); face(TARGET, lt * .25 - .3, -.1); clouds.rotation.y = t * .03;
  E.cam(v3(0, 0, lerp(40, 33, easeOut(0, C16 - tPant, lt))), v3(0, 0, 0), 40, 0); lens = { focus: 33, blur: 0, lift: '#0a0010', inkFar: 400 };
  fx = (t) => { pings(t, tPant, 22); [['📺', 260, 470], ['📱', W - 260, 520], ['💻', 230, 1040], ['📺', W - 230, 1010]].forEach(([s, x, y], i) => { const t0 = T(15, 'pantallas') + i * .12; if (t > t0) { const k = backOut(t0, t0 + .2, t); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); E.roundRect(-90, -64, 180, 128, 16); ctx.fillStyle = '#1a0004'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = Math.floor(t * 8 + i) % 2 ? '#ff2a2a' : '#a00810'; ctx.fillRect(-76, -50, 152, 100); TK.text(ctx, '!', 0, 4, 80, '#fff'); ctx.restore(); } });
    if (t > T(15, 'planeta') - .05) E.bigText('TODO EL PLANETA', W / 2, 330, 100, { scale: backOut(T(15, 'planeta') - .05, T(15, 'planeta') + .2, t), color: '#ff4a3a' }); };
});
// 16 — «El siguiente país ya ha sido elegido». full-screen red terminal, typed out
const C17 = CUT(17);
const MSG = ['EL SIGUIENTE PAÍS', 'YA HA SIDO', 'ELEGIDO'];
function terminal(t, tName) { ctx.fillStyle = '#0a0003'; ctx.fillRect(0, 0, W, H); const gr = ctx.createRadialGradient(W / 2, 760, 50, W / 2, 760, 900); gr.addColorStop(0, 'rgba(255,30,40,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  const typed = Math.floor(clamp((t - SEG(16) + .05) / (T(16, 'elegido') + .45 - SEG(16))) * MSG.join('').length); let n = typed;
  MSG.forEach((ln, i) => { const s = ln.slice(0, Math.max(0, Math.min(ln.length, n))); n -= ln.length; E.bigText(s, W / 2, 470 + i * 140, 92, { color: '#ff3a3a', scale: 1 }); });
  if (Math.floor(t * 3) % 2 && typed < MSG.join('').length) { ctx.fillStyle = '#ff3a3a'; ctx.fillRect(W / 2 + 300, 760, 40, 90); }
  if (tName != null && t > tName) { const k = backOut(tName, tName + .3, t); ctx.save(); ctx.translate(W / 2, 980); ctx.scale(k, k); E.roundRect(-420, -90, 840, 180, 24); ctx.fillStyle = '#1a0006'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#ff3a3a'; ctx.stroke();
    E.bigText(scramble(t, 'TU PAÍS', tName + .1, T(17, 'país') + .1), 0, 0, 120, { color: '#ffffff' }); ctx.restore(); }
  crt(t); }
S(C16, C17, 'SP', 'space', (t, lt) => { only(SP); globeMap('n5', { gone: gk(5), dark: .45 }); E.cam(v3(0, 0, 16), v3(0, 0, 0), 40, 0); lens = {};
  fx = (t) => { ctx.save(); const z = 1 + .04 * easeOut(C16, C17, t); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); terminal(t, null); ctx.restore(); glitchBars(t, t < C16 + .2 ? 1 : 0); };
}, { hard: true });
// 17a — "Y debajo... aparecería el nombre de tu país." letters scramble under the message
const tTu = T(17, 'tu') - .05, C18 = CUT(18);
S(C17, T(17, 'país') + .45, 'SP', 'space', (t, lt) => { only(SP); E.cam(v3(0, 0, 16), v3(0, 0, 0), 40, 0); lens = {};
  fx = (t) => { ctx.save(); const z = 1.04 + .05 * easeOut(C17, C18, t); ctx.translate(W / 2, 760); ctx.scale(z, z); ctx.translate(-W / 2, -760); terminal(t, T(17, 'debajo') + .1); ctx.restore(); if (t > T(17, 'país')) E.flash(.35 * Math.exp(-(t - T(17, 'país')) * 9), '255,40,40'); };
});
// 17b — pull back: it's on HIS phone, at night, red light on his face
S(T(17, 'país') + .45, C18, 'ROOM', 'roomNight', (t, lt) => {
  only(ROOM, hero); skyCard(true); lapScr.visible = false; RM.lampLight.intensity = .6;
  hero.set(0, 0, 0); hero.draw(Object.assign({ face: 'scared', facing: 1, extra: ph(1, '#ff2a2a'), blink: false, sticker: 'sweat', stickerK: 1 }, reading));
  E.cam(v3(.2, 1.5, lerp(2.6, 3.3, easeOut(0, C18 - T(17, 'país') - .45, lt))), v3(.2, 1.2, -.5), 40, 0); lens = { focus: 3, blur: 12, lift: '#1a0206' };
  fx = (t) => { ctx.save(); ctx.globalCompositeOperation = 'screen'; const gr = ctx.createRadialGradient(W / 2 + 160, 900, 20, W / 2 + 160, 900, 600); gr.addColorStop(0, 'rgba(255,40,40,.45)'); gr.addColorStop(1, 'rgba(255,40,40,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.restore(); };
});
// 18 — "¿Tú qué harías?" he looks straight at us; push-in, the question
S(C18, END, 'ROOM', 'roomNight', (t, lt) => {
  only(ROOM, hero); skyCard(true); lapScr.visible = false; RM.lampLight.intensity = .6;
  hero.set(0, 0, 0); hero.draw({ face: 'worried', facing: -1, look: [-1, 0], armL: [60, 70], extra: ph(1, '#ff2a2a'), blink: bl(t, 1), talk: talk(t, T(18, 'tú'), T(18, 'harías') + .3) });
  E.cam(v3(-.1, 1.5, lerp(3.1, 2.3, easeOut(0, END - C18, lt))), v3(-.1, 1.38, -.4), 38, 0); lens = { focus: 2.5, blur: 13, lift: '#140206' };
  fx = (t) => { const t0 = T(18, 'tú'); if (t > t0 - .05) { E.bigText('¿TÚ', W / 2, 300, 150, { scale: backOut(t0 - .05, t0 + .2, t), color: '#ffffff', rot: -.04 }); E.bigText('QUÉ HARÍAS?', W / 2, 450, 130, { scale: backOut(T(18, 'qué') - .05, T(18, 'qué') + .2, t), color: '#ffd23f', rot: .03 }); }
    TK.blackout(ss(END - .45, END, t)); };
});

E.run({
  duration: END, sets: { SP, WR, VD, DAYC, NIGHT, ROOM }, shots, words: WD,
  render: (t, shot) => { E.aimSun(SUNC[shot.set] || v3(0, 0, 0), shot.set === 'SP' ? 20 : 30); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.4, push: .045, kick: .12 }, xfade: 4 / 30,
});
