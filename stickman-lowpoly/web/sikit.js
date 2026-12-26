// Shared helpers for the 2026-12-23 "¿Qué pasaría si…?" batch (numeros, cielo, invisible2): shot rig with the measured
// Ricks camera, glowing life numbers over heads, a repaintable sky (dome + feature cards), a meme cat, a sky crack with an
// eye behind it, the invisible-man look for Toons, and the light-through-the-eye diagram.
import * as E from './engine.js';
import * as L from './look.js';
import * as TK from './toonkit.js';
import * as Q from './quekit.js';
import * as CO from './cosmos.js';
import { INK } from './toon.js';
const { THREE, v3, ctx, W, H, clamp, lerp, ss, backOut, easeOut } = E;

// ---------- rig: shot list + cast visibility + standard render/overlay/caption options ----------
export function rig({ cast, ENV, reset = () => {}, amp = 2.4 }) {
  const R = { shots: [], lens: {}, fx: () => {} };
  R.S = (a, b, set, env, update) => R.shots.push({ a, b, set, env: ENV[env], update: (t, lt, k) => { R.fx = () => {}; L.tint(ENV[env].tint); reset(t); update(t, lt, k); }, hard: true });
  R.only = (set, ...vis) => cast.forEach(c => { const v = vis.includes(c); if (v && c.group.parent !== set) set.add(c.group); c.group.visible = v; c.sprite.material.opacity = 1; });
  // `up` px: how far above the look point's natural place the subject sits, so heads stay clear of the caption (y=1200)
  R.cam = (p, l, fov = 40, roll = 0, up = 170) => E.cam(p, v3(l.x, l.y - p.distanceTo(l) * 2 * Math.tan(fov * Math.PI / 360) * up / H, l.z), fov, roll);
  R.run = (sets, END, WD) => (window.__shots = R.shots.map(s => [s.a, s.b])) && E.run({
    duration: END, sets, shots: R.shots, words: WD,
    render: (t, shot) => { const p = E.camera.position, e = R.envNow ?? shot.env; E.aimSun(v3(p.x, 0, p.z - 6), 34); L.cine({ ...(e.day ? L.RICKS_DAY : L.RICKS), ...(e.grade ?? {}) }); L.tint(e.tint); L.render(R.lens); R.envNow = null; },
    overlay: (t) => { R.fx(t); E.vignette(.35); },
    caption: (t) => L.drawCaption(WD, t, 1200),
    drift: { roll: .3, ricks: { keep: true, amp, period: 1.2 } }, xfade: 3 / 30,
  });
  // blend two light presets inside a shot (day → night when the wallpaper changes)
  const ca = new THREE.Color(), cb = new THREE.Color(), mx = (a, b, k) => '#' + ca.set(a).lerp(cb.set(b), k).getHexString();
  R.mixEnv = (a, b, k) => { a = ENV[a]; b = ENV[b]; const o = { ...(k < .5 ? a : b) };
    for (const c of ['skyTop', 'skyBot', 'hemiSky', 'hemiGround', 'sunColor', 'tint']) o[c] = mx(a[c] ?? '#ffffff', b[c] ?? '#ffffff', k);
    for (const c of ['hemiI', 'sunI', 'exposure']) o[c] = lerp(a[c], b[c], k);
    if (a.fog && b.fog) o.fog = [mx(a.fog[0], b.fog[0], k), lerp(a.fog[1], b.fog[1], k), lerp(a.fog[2], b.fog[2], k)];
    E.setEnv(o); R.envNow = o; };
  return R;
}
export const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
// pixels per metre at a character (to size things drawn over it)
export const ppm = (c) => { const p = c.sprite.position, d = E.camera.position.distanceTo(v3(p.x, p.y + 1, p.z)); return H / (2 * Math.tan(E.camera.fov * Math.PI / 360) * d); };

// ---------- glowing "time left" number over a head ----------
export const lifeCol = (n) => n >= 60 ? '#5dff9a' : n >= 25 ? '#5ad8ff' : n >= 8 ? '#ffc53a' : '#ff3b30';
export function glowNum(x, y, size, txt, sub, col, a = 1, t = 0) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x * .01) * size * .04); const p = 1 + .03 * Math.sin(t * 7); ctx.scale(a * p, a * p);
  ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 1.7); gr.addColorStop(0, col + '88'); gr.addColorStop(.5, col + '2a'); gr.addColorStop(1, col + '00'); ctx.fillStyle = gr; ctx.fillRect(-size * 2, -size * 2, size * 4, size * 4);
  ctx.globalCompositeOperation = 'source-over'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const put = (s, yy, fs, fill) => { ctx.font = `900 ${fs}px CapFont, Inter`; ctx.lineWidth = fs * .2; ctx.strokeStyle = '#12081a'; ctx.strokeText(s, 0, yy); ctx.shadowColor = col; ctx.shadowBlur = fs * .5; ctx.fillStyle = fill; ctx.fillText(s, 0, yy); ctx.shadowBlur = fs * .18; ctx.fillText(s, 0, yy); ctx.shadowBlur = 0; };
  put(txt, sub ? -size * .16 : 0, size, '#ffffff'); if (sub) put(sub, size * .52, size * .4, col);
  ctx.restore();
}
export function life(c, n, t, o = {}) {
  const [x, y] = Q.headTop(c, .02), k = ppm(c), size = clamp((o.size ?? .42) * k, 40, o.max ?? 230);
  const m = size * .8, xx = x > 60 && x < W - 60 ? clamp(x, m, W - m) : x; // keep the figure whole when the head is near the edge
  glowNum(xx + (o.dx ?? 0), Math.max(o.minY ?? 150, y - size * (o.unit === null ? .75 : 1.05)), size, String(o.txt ?? n), o.unit === null ? null : (o.unit ?? 'AÑOS'), o.col ?? lifeCol(n), o.a ?? 1, t);
}

// ---------- repaintable sky: a dome (soft background) + two feature cards (sharp art), all on the colour-only layer ----------
const cloudPuff = (g, x, y, s, c) => { for (const [dx, dy, r] of [[-1.3, .1, .6], [-.6, -.25, .8], [.1, -.4, 1], [.8, -.15, .75], [1.4, .12, .5], [0, .15, .9]]) { const gr = g.createRadialGradient(x + dx * s, y + dy * s, 0, x + dx * s, y + dy * s, r * s); gr.addColorStop(0, `rgba(${c},.95)`); gr.addColorStop(.65, `rgba(${c},.75)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x + dx * s - r * s, y + dy * s - r * s, 2 * r * s, 2 * r * s); } };
const grad = (g, w, h, st) => { const gr = g.createLinearGradient(0, 0, 0, h); st.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); };
export const BACK = { // painted over the whole w×h; the bottom edge is the horizon
  dia: (g, w, h) => { grad(g, w, h, [[0, '#0f5fd8'], [.6, '#3f9cf4'], [1, '#c8ecff']]); E.srand(8); for (let i = 0; i < 34; i++) cloudPuff(g, E.rr(0, w), E.rr(h * .62, h * .95), E.rr(.012, .03) * w, '255,255,255'); },
  playa: (g, w, h) => { grad(g, w, h, [[0, '#5a1a7a'], [.35, '#d8286a'], [.65, '#ff5a1a'], [.88, '#ff9a10'], [1, '#ffd84a']]); E.srand(5); for (let i = 0; i < 34; i++) { const y = E.rr(h * .3, h * .95), x = E.rr(0, w), l = E.rr(.04, .16) * w; g.fillStyle = `rgba(${i % 2 ? '255,90,110' : '255,190,90'},.5)`; g.beginPath(); g.ellipse(x, y, l, l * .06, 0, 0, 7); g.fill(); } },
  galaxia: (g, w, h) => { grad(g, w, h, [[0, '#05041a'], [.6, '#1a0f4a'], [1, '#4a1f7a']]); E.srand(12); for (let i = 0; i < 16; i++) { const x = E.rr(0, w), y = E.rr(0, h), r = E.rr(.08, .2) * w, c = ['120,50,230', '30,110,240', '230,50,160', '20,180,200'][i % 4]; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${c},.45)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 1500 * w / 1000; i++) { const s = E.rnd(); g.fillStyle = `rgba(255,255,255,${E.rr(.3, 1)})`; g.beginPath(); g.arc(E.rr(0, w), E.rr(0, h), s < .95 ? E.rr(.6, 1.5) : E.rr(2, 3.6), 0, 7); g.fill(); } },
  gato: (g, w, h) => { grad(g, w, h, [[0, '#2a3ad8'], [.6, '#4a9af8'], [1, '#ffd8e8']]); E.srand(21); for (let i = 0; i < 10; i++) cloudPuff(g, E.rr(0, w), E.rr(h * .5, h * .95), E.rr(.02, .045) * w, '255,240,250'); },
};
BACK.roto = (g, w, h) => { grad(g, w, h, [[0, '#0c0a2a'], [.6, '#2c1c5e'], [.86, '#7a3a8a'], [1, '#e87a8a']]); E.srand(31); for (let i = 0; i < 40; i++) cloudPuff(g, E.rr(0, w), E.rr(h * .6, h * .98), E.rr(.012, .034) * w, i % 3 ? '52,34,104' : '96,52,128'); }; // the sky once the phone is broken
export const ART = { roto: () => {}, // the subject, centred in a square s×s
  dia: () => {},
  playa: (g, s) => { const x = s / 2, y = s * .5; const gr = g.createRadialGradient(x, y, 0, x, y, s * .5); gr.addColorStop(0, 'rgba(255,240,150,.95)'); gr.addColorStop(.35, 'rgba(255,190,60,.6)'); gr.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s); g.fillStyle = '#fff6b8'; g.beginPath(); g.arc(x, y, s * .17, 0, 7); g.fill(); },
  galaxia: (g, s) => { CO.paintGalaxy(g, s / 2, s / 2, s * .48, { seed: 6, rot: -.45, tilt: .5, n: 5200, arms: 2, arm: '150,170,255' }); CO.paintGalaxy(g, s * .5, s * .5, s * .3, { seed: 9, rot: -.45, tilt: .5, n: 1400, arm: '255,150,230' }); },
  gato: (g, s, o) => cat2d(g, s / 2, s * .56, s / 1000, o),
};
// the meme cat: huge orange head, enormous pupils, deadpan mouth, paws on the edge. o: {lx, ly (-1..1), pupil, blink, tilt}
export function cat2d(g, x, y, s, o = {}) {
  const lx = o.lx ?? 0, ly = o.ly ?? .3; g.save(); g.translate(x, y); g.rotate(o.tilt ?? 0); g.scale(s, s); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 16;
  const fur = '#ff9a2e', dk = '#d8661a', lt = '#ffe6c0';
  for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 390, -120); g.quadraticCurveTo(d * 440, -420, d * 350, -460); g.quadraticCurveTo(d * 220, -400, d * 120, -300); g.closePath(); g.fillStyle = fur; g.fill(); g.stroke(); g.beginPath(); g.moveTo(d * 345, -210); g.quadraticCurveTo(d * 380, -360, d * 338, -400); g.quadraticCurveTo(d * 260, -350, d * 215, -290); g.closePath(); g.fillStyle = '#ff9ab0'; g.fill(); }
  g.beginPath(); g.moveTo(0, -330); g.bezierCurveTo(300, -340, 450, -180, 440, 40); g.bezierCurveTo(450, 270, 250, 370, 0, 370); g.bezierCurveTo(-250, 370, -450, 270, -440, 40); g.bezierCurveTo(-450, -180, -300, -340, 0, -330); g.closePath();
  const gr = g.createRadialGradient(-80, -120, 60, 0, 0, 520); gr.addColorStop(0, '#ffb452'); gr.addColorStop(.7, fur); gr.addColorStop(1, '#e8761a'); g.fillStyle = gr; g.fill(); g.save(); g.clip();
  g.fillStyle = dk; for (const [dx, l] of [[-90, 130], [0, 170], [90, 130]]) { g.beginPath(); g.ellipse(dx, -330, 26, l, dx * .001, 0, 7); g.fill(); } for (const d of [-1, 1]) for (const yy of [30, 120]) { g.beginPath(); g.ellipse(d * 430, yy, 100, 20, d * .2, 0, 7); g.fill(); }
  g.fillStyle = lt; g.beginPath(); g.ellipse(0, 215, 210, 150, 0, 0, 7); g.fill(); g.restore(); g.stroke();
  const bl = o.blink ?? 0; for (const d of [-1, 1]) { g.save(); g.translate(d * 185, -20); g.beginPath(); g.ellipse(0, 0, 135, 135 * (1 - bl) + 4, 0, 0, 7); g.fillStyle = '#d8ff5a'; g.fill(); g.save(); g.clip(); g.fillStyle = '#14101a'; const pr = o.pupil ?? 98; g.beginPath(); g.arc(lx * 36, ly * 36, pr, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(lx * 36 - 34, ly * 36 - 38, 28, 0, 7); g.fill(); g.beginPath(); g.arc(lx * 36 + 34, ly * 36 + 30, 13, 0, 7); g.fill(); g.restore(); g.stroke(); g.restore(); }
  g.beginPath(); g.moveTo(-38, 130); g.quadraticCurveTo(0, 112, 38, 130); g.quadraticCurveTo(20, 172, 0, 176); g.quadraticCurveTo(-20, 172, -38, 130); g.fillStyle = '#ff7a94'; g.fill(); g.lineWidth = 11; g.stroke();
  g.beginPath(); g.moveTo(0, 176); g.lineTo(0, 212); g.moveTo(-90, 226); g.quadraticCurveTo(-40, 262, 0, 212); g.quadraticCurveTo(40, 262, 90, 226); g.stroke();
  g.lineWidth = 7; for (const d of [-1, 1]) for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(d * 150, 180 + k * 26); g.quadraticCurveTo(d * 330, 160 + k * 46, d * 510, 170 + k * 80); g.stroke(); }
  if (o.paws !== false) for (const d of [-1, 1]) { g.lineWidth = 15; g.beginPath(); g.ellipse(d * 250, 385, 125, 85, 0, 0, 7); g.fillStyle = lt; g.fill(); g.stroke(); g.lineWidth = 10; for (const k of [-40, 40]) { g.beginPath(); g.moveTo(d * 250 + k, 395); g.lineTo(d * 250 + k, 450); g.stroke(); } }
  g.restore();
}
// wallpaper for TK.phone (same art as the sky)
export const wall = (kind, o = {}) => (g, w, h) => { BACK[kind](g, w, h * (kind === 'playa' ? .68 : 1)); g.save(); const s = kind === 'gato' ? w * 1.02 : w * 1.25; g.translate(w / 2 - s / 2, h * (kind === 'playa' ? .5 : .52) - s / 2); ART[kind](g, s, { lx: 0, ly: 0, ...o }); g.restore();
  if (kind === 'playa') { const y = h * .66; const gr = g.createLinearGradient(0, y, 0, h); gr.addColorStop(0, '#ff8a3a'); gr.addColorStop(.5, '#a83a6a'); gr.addColorStop(1, '#4a1a5a'); g.fillStyle = gr; g.fillRect(0, y, w, h - y); g.fillStyle = 'rgba(255,240,150,.7)'; for (let i = 0; i < 9; i++) g.fillRect(w / 2 - w * (.16 - i * .01), y + 14 + i * h * .025, w * (.32 - i * .02), 6);
    g.strokeStyle = g.fillStyle = '#1a0a20'; g.lineWidth = w * .035; g.lineCap = 'round'; g.beginPath(); g.moveTo(w * .12, h); g.quadraticCurveTo(w * .1, h * .6, w * .25, h * .36); g.stroke(); for (let i = 0; i < 7; i++) { const a = -Math.PI * (.02 + i * .16) + .2; g.lineWidth = w * .03; g.beginPath(); g.moveTo(w * .25, h * .36); g.quadraticCurveTo(w * .25 + Math.cos(a) * w * .2, h * .36 + Math.sin(a) * w * .22 - w * .06, w * .25 + Math.cos(a) * w * .38, h * .36 + Math.sin(a) * w * .22 + w * .1); g.stroke(); } }
  TK.text(g, o.time ?? '3:00', w / 2, h * .17, w * .24, '#ffffff', { stroke: 6, strokeCol: 'rgba(0,0,0,.25)' }); if (o.crack) crackLines(g, w * .6, h * .42, w * 1.1, o.crack, 5); };
export function crackLines(g, x, y, r, k, lw = 6, seed = 3) { g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; for (let i = 0; i < 13; i++) { E.srand(i * 9 + seed); const an = i / 13 * Math.PI * 2 + E.rr(-.2, .2), len = E.rr(.5, 1) * r * k; let px = x, py = y; g.beginPath(); g.moveTo(px, py); for (let j = 1; j <= 5; j++) { const a = an + E.rr(-.22, .22); px = x + Math.cos(a) * len * j / 5; py = y + Math.sin(a) * len * j / 5; g.lineTo(px, py); } g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = lw * 2; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = lw; g.stroke(); }
  for (const q of [.22, .42]) { g.beginPath(); for (let i = 0; i <= 13; i++) { E.srand(i % 13 * 7 + seed); const a = (i % 13) / 13 * Math.PI * 2, rr = r * k * q * E.rr(.8, 1.2); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.lineWidth = lw * .7; g.strokeStyle = 'rgba(255,255,255,.85)'; g.stroke(); } g.restore(); }

export function makeSky() {
  const G = new THREE.Group(); const D = TK.canvasTex(2400, 1200);
  const arc = Math.PI * 1.1, rad = 700, hh = 1150; const dome = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, hh, 48, 1, true, Math.PI - arc / 2, arc), new THREE.MeshBasicMaterial({ map: D.t, side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false }));
  dome.position.y = hh / 2 - 12; dome.scale.x = 1; dome.renderOrder = -9; G.add(dome);
  const card = (n, order) => { const x = TK.canvasTex(n, n); const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: x.t, transparent: true, fog: false, toneMapped: false, depthWrite: false })); m.renderOrder = order; G.add(m); return { m, ...x, n }; };
  const A = card(1400, -8), C = card(1400, -7); G.traverse(o => o.layers.set(2));
  let kb = '', ka = '', kc = '';
  // place a card by angle: az (deg, + right), el (deg), size in degrees
  const place = (m, az, el, deg) => { const r = 640, a = az * Math.PI / 180, e = el * Math.PI / 180; m.position.set(Math.sin(a) * Math.cos(e) * r, Math.sin(e) * r, -Math.cos(a) * Math.cos(e) * r); m.scale.setScalar(2 * r * Math.tan(deg * Math.PI / 360)); m.lookAt(0, 0, 0); };
  return { G, A, C, place,
    // kind, art options, and an optional reveal: prev kind + radius k (0..1) of a growing circle around the art
    set(kind, o = {}) { const key = kind + (o.prev ? o.prev + Math.round((o.k ?? 1) * 40) : ''); const { g, t } = D;
      if (key !== kb) { kb = key; const w = 2400, h = 1200; g.save(); g.translate(w, 0); g.scale(-1, 1); // the inside of the cylinder is mirrored
        if (o.prev && (o.k ?? 1) < 1) { BACK[o.prev](g, w, h); g.save(); g.beginPath(); g.arc(w / 2, h * .85, w * .62 * o.k, 0, 7); g.clip(); BACK[kind](g, w, h); g.restore(); } else BACK[kind](g, w, h); g.restore(); t.needsUpdate = true; }
      const ok = kind + JSON.stringify(o.art ?? 0); if (ok !== ka) { ka = ok; A.g.clearRect(0, 0, A.n, A.n); ART[kind](A.g, A.n, o.art); A.t.needsUpdate = true; }
      A.m.visible = kind !== 'dia' && kind !== 'roto' && (o.k ?? 1) > .15; const s = backOut(.15, .7, o.k ?? 1); place(A.m, o.az ?? 0, o.el ?? 20, (o.deg ?? 30) * Math.max(.01, s)); if (!o.crack) C.m.visible = false; },
    // the crack: grow 0..1, open 0..1 (gap width), eye 0..1 (lid), lx/ly gaze
    crack(o) { const key = JSON.stringify(o); C.m.visible = o.grow > 0; if (key !== kc) { kc = key; C.g.clearRect(0, 0, C.n, C.n); skyCrack(C.g, C.n, o); C.t.needsUpdate = true; } place(C.m, o.az ?? 0, o.el ?? 24, o.deg ?? 34); } };
}
// jagged vertical gap in the sky with glowing edges; behind it, darkness and an enormous eye
export function skyCrack(g, n, o) {
  const cx = n / 2, open = o.open ?? 0, grow = clamp(o.grow), N = 14, L1 = [], R1 = []; E.srand(44);
  for (let i = 0; i <= N; i++) { const u = i / N, y = n * .5 + (u - .5) * n * .92 * grow, jag = (i % 2 ? 1 : -1) * E.rr(18, 46), env = Math.pow(Math.sin(Math.PI * clamp(u * .98 + .01)), .8), wd = (10 + open * n * .24) * env; L1.push([cx + jag - wd - E.rr(0, 20) * env, y]); R1.push([cx + jag + wd + E.rr(0, 20) * env, y]); }
  const gap = () => { g.beginPath(); L1.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); [...R1].reverse().forEach(p => g.lineTo(...p)); g.closePath(); };
  g.lineJoin = g.lineCap = 'round'; for (let i = 1; i < N; i++) for (const [P, d] of [[L1, -1], [R1, 1]]) { E.srand(i * 13 + (d > 0 ? 5 : 1)); if (E.rnd() < .3) continue; let [x, y] = P[i]; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += d * E.rr(20, 75) * grow; y += E.rr(-46, 46) * grow; g.lineTo(x, y); } g.strokeStyle = 'rgba(20,8,40,.8)'; g.lineWidth = 11; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.stroke(); }
  g.save(); g.shadowColor = '#c89aff'; g.shadowBlur = 60; gap(); g.fillStyle = '#06030e'; g.fill(); g.restore();
  g.save(); gap(); g.clip(); const bg = g.createRadialGradient(cx, n / 2, 0, cx, n / 2, n * .45); bg.addColorStop(0, '#2a0f4a'); bg.addColorStop(1, '#04020a'); g.fillStyle = bg; g.fillRect(0, 0, n, n);
  const e = o.eye ?? 0; if (e > 0) { const ew = n * .3, eh = n * .17 * e, ex = cx + (1 - (o.slide ?? 1)) * n * .3, ey = n * .5; g.save(); g.beginPath(); g.moveTo(ex - ew, ey); g.quadraticCurveTo(ex, ey - eh * 2, ex + ew, ey); g.quadraticCurveTo(ex, ey + eh * 1.8, ex - ew, ey); g.closePath(); g.fillStyle = '#fff3d8'; g.fill(); g.lineWidth = 22; g.strokeStyle = '#120618'; g.stroke(); g.clip();
    const px = ex + (o.lx ?? 0) * n * .1, py = ey + (o.ly ?? 0) * n * .05, ir = n * .145; const gi = g.createRadialGradient(px, py, 0, px, py, ir); gi.addColorStop(0, '#fff27a'); gi.addColorStop(.55, '#ff8a1a'); gi.addColorStop(1, '#a81a2a'); g.fillStyle = gi; g.beginPath(); g.arc(px, py, ir, 0, 7); g.fill(); g.lineWidth = 9; g.strokeStyle = '#3a0a1a'; g.stroke();
    g.lineWidth = 4; g.strokeStyle = 'rgba(90,10,20,.55)'; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; g.beginPath(); g.moveTo(px + Math.cos(a) * ir * .5, py + Math.sin(a) * ir * .5); g.lineTo(px + Math.cos(a) * ir * .92, py + Math.sin(a) * ir * .92); g.stroke(); }
    g.fillStyle = '#08030a'; g.beginPath(); g.arc(px, py, ir * (o.pupil ?? .45), 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px - ir * .35, py - ir * .4, ir * .16, 0, 7); g.fill(); g.restore(); }
  g.restore(); gap(); g.lineWidth = 15; g.strokeStyle = 'rgba(30,8,60,.9)'; g.stroke(); g.lineWidth = 7; g.strokeStyle = '#f4e6ff'; g.stroke();
  // giant fingers curling over the right edge
  const f = o.fingers ?? 0; if (f > 0) for (let i = 0; i < 4; i++) { const [x, y] = R1[4 + i * 2], len = (n * .13) * f; g.save(); g.translate(x + 26, y); g.rotate(-.08 + i * .05); g.beginPath(); g.roundRect(-len, -34, len + 34, 68, 34); const gf = g.createLinearGradient(0, -34, 0, 34); gf.addColorStop(0, '#8a6ab8'); gf.addColorStop(1, '#3a2260'); g.save(); g.scale(-1, 1); g.fillStyle = gf; g.fill(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke(); g.restore(); g.restore(); }
}

// ---------- the invisible man: call right after toon.draw(). a = how much the audience sees; clothes keeps the torso solid ----------
const gh = document.createElement('canvas'); gh.width = 600; gh.height = 1000; const gg = gh.getContext('2d');
export function ghost(c, t, o = {}) {
  const g = c.g, a = o.a ?? .5; gg.globalCompositeOperation = 'copy'; gg.drawImage(c.c, 0, 0); gg.globalCompositeOperation = 'source-over';
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 600, 1000);
  // bright rim: the silhouette stamped around itself, tinted, with the inside knocked out
  g.save(); g.globalAlpha = 1; for (let i = 0; i < 12; i++) { const q = i / 12 * 6.283; g.drawImage(gh, Math.cos(q) * 7, Math.sin(q) * 7); } g.globalCompositeOperation = 'source-in'; const gr = g.createLinearGradient(0, 0, 600, 1000), sh = (t * .5) % 1; gr.addColorStop(0, '#7af0ff'); gr.addColorStop(clamp(sh, .01, .99), '#ffffff'); gr.addColorStop(1, '#8ab4ff'); g.fillStyle = gr; g.fillRect(0, 0, 600, 1000);
  g.globalCompositeOperation = 'destination-out'; g.drawImage(gh, 0, 0); g.restore();
  g.save(); g.globalAlpha = .34; g.drawImage(gh, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .45; g.fillStyle = '#a8ecff'; g.fillRect(0, 0, 600, 1000); g.restore();
  if (o.clothes) { const B = c.B, HH = 2 * B.b, hip = 975 - B.legs * HH + .12 * HH, tb = hip + .12 * HH, tt = tb - B.torso * HH - .02 * HH, w = B.tw * B.a * 1.25; g.save(); g.beginPath(); g.rect(300 - w + 8, tt, 2 * w, tb - tt + 12); g.clip(); g.clearRect(300 - w + 8, tt, 2 * w, tb - tt + 12); g.drawImage(gh, 0, 0); g.beginPath(); g.ellipse(308, tt + 8, w * .6, 17, 0, 0, 7); g.fillStyle = '#1a1424'; g.fill(); g.restore(); }
  c.sprite.material.opacity = clamp(a * (o.flick === false ? 1 : 1 + .12 * Math.sin(t * 9))); c.shadow.material.opacity *= .35; c.tex.needsUpdate = true;
}

// ---------- eye cross-section with light rays. mode 'catch' (retina lights up) or 'pass' (rays go straight through) ----------
export function eyeDiagram(x, y, r, t, t0, mode, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(a, a); ctx.lineCap = ctx.lineJoin = 'round'; const pass = mode === 'pass', k = clamp((t - t0) / .55);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); const gr = ctx.createRadialGradient(-r * .3, -r * .3, r * .1, 0, 0, r); if (pass) { gr.addColorStop(0, 'rgba(190,245,255,.22)'); gr.addColorStop(1, 'rgba(120,210,255,.32)'); } else { gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#ffd8d0'); } ctx.fillStyle = gr; ctx.fill(); ctx.lineWidth = 16; ctx.strokeStyle = pass ? '#9af0ff' : INK; if (pass) ctx.setLineDash([34, 24]); ctx.stroke();
  // retina (inner back wall, right side)
  ctx.setLineDash([]); ctx.beginPath(); ctx.arc(0, 0, r * .86, -1.05, 1.05); ctx.lineWidth = r * .13; ctx.strokeStyle = pass ? 'rgba(150,120,170,.35)' : (k >= 1 ? `rgba(255,${120 + 60 * Math.sin(t * 12) | 0},40,1)` : '#e8506a'); if (!pass && k >= 1) { ctx.shadowColor = '#ffb020'; ctx.shadowBlur = 50; } ctx.stroke(); ctx.shadowBlur = 0;
  // cornea + iris + lens on the left
  ctx.beginPath(); ctx.arc(-r * .72, 0, r * .52, Math.PI * .68, Math.PI * 1.32); ctx.lineWidth = 13; ctx.strokeStyle = pass ? 'rgba(154,240,255,.7)' : INK; ctx.stroke();
  ctx.lineWidth = 26; ctx.strokeStyle = pass ? 'rgba(120,200,255,.4)' : '#2a8ad8'; ctx.beginPath(); ctx.moveTo(-r * .72, -r * .5); ctx.lineTo(-r * .72, -r * .2); ctx.moveTo(-r * .72, r * .2); ctx.lineTo(-r * .72, r * .5); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-r * .55, 0, r * .12, r * .3, 0, 0, 7); ctx.fillStyle = pass ? 'rgba(180,240,255,.25)' : '#c8f0ff'; ctx.fill(); ctx.lineWidth = 9; ctx.stroke();
  // rays
  ctx.globalCompositeOperation = 'lighter'; const x0 = -r * 2.1, x1 = pass ? r * 2.1 : r * .84; for (const d of [-1, 0, 1]) { const yA = d * r * .3, yB = pass ? yA : 0, xm = -r * .55; const P = (u) => { const px = lerp(x0, x1, u); return [px, pass || px < xm ? yA : lerp(yA, yB, (px - xm) / (x1 - xm))]; };
    for (const [lw, c] of [[30, 'rgba(255,190,40,.28)'], [12, '#ffe27a']]) { ctx.beginPath(); for (let i = 0; i <= 30; i++) ctx.lineTo(...P(i / 30 * k)); ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.stroke(); }
    for (let i = 0; i < 3; i++) { const u = (t * 1.1 + i / 3) % 1; if (u > k) continue; const [px, py] = P(u); ctx.beginPath(); ctx.arc(px, py, 15, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill(); } }
  ctx.restore();
}
// dark screen used behind 2D diagrams
export const dim = (a = .55, c = '10,8,24') => { ctx.fillStyle = `rgba(${c},${a})`; ctx.fillRect(0, 0, W, H); };
