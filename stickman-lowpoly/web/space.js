// Shared cartoon-3D space kit for "sol" and "luna": a smooth painted Earth (oceans, stylised continents,
// clouds, atmosphere, night-side city lights, optional ice), a glowing Sun with a corona card, a cratered Moon,
// orbit rings and 2D helpers. Nothing low poly: high-segment spheres with painted canvas textures.
import * as E from './engine.js';
import * as L from './look.js';
import * as TK from './toonkit.js';
import { INK } from './toon.js';
const { THREE, clamp, lerp, ctx, W, H } = E;

// stylised continents (equirectangular u,v in 0..1): [u, v, rx, ry]
export const CONT = [[.2, .28, .09, .1], [.25, .38, .05, .07], [.15, .22, .06, .06], [.28, .2, .04, .05], [.37, .13, .035, .04], [.27, .47, .02, .045],
  [.33, .6, .06, .09], [.31, .72, .03, .07], [.52, .25, .04, .05], [.55, .21, .035, .04], [.53, .47, .07, .09], [.56, .62, .04, .07], [.5, .42, .05, .05],
  [.68, .25, .12, .08], [.72, .37, .07, .06], [.62, .36, .04, .06], [.69, .43, .025, .05], [.77, .45, .025, .04], [.85, .66, .05, .04], [.79, .2, .06, .06]];
function blobs(g, w, h, grow = 0) {
  CONT.forEach(([u, v, a, b], i) => { g.beginPath(); const n = 40;
    for (let j = 0; j <= n; j++) { const th = j / n * Math.PI * 2, r = 1 + .14 * Math.sin(th * 3 + i * 1.3) + .08 * Math.sin(th * 5 + i * 2.1) + grow;
      const x = (u + Math.cos(th) * a * r) * w, y = (v + Math.sin(th) * b * r) * h; j ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.closePath(); g.fill(); });
}
// o: {ice: 0..1, dark: 0..1 (desaturate/darken day colours)}
export function paintEarth(g, w, h, o = {}) {
  const ice = o.ice ?? 0;
  const sg = g.createLinearGradient(0, 0, 0, h); sg.addColorStop(0, '#1f63b8'); sg.addColorStop(.5, '#2f8fe0'); sg.addColorStop(1, '#1d5fb0'); g.fillStyle = sg; g.fillRect(0, 0, w, h);
  E.srand(31); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${E.rr(.02, .06)})`; g.beginPath(); g.ellipse(E.rr(0, w), E.rr(0, h), E.rr(20, 90) * w / 2048, E.rr(4, 14) * w / 2048, 0, 0, 7); g.fill(); }
  g.fillStyle = '#7fc4f0'; blobs(g, w, h, .12); // shallow shelf
  g.fillStyle = '#d9c27a'; blobs(g, w, h, .02);
  g.fillStyle = '#4fae4c'; g.save(); g.translate(-w * .002, -h * .003); blobs(g, w, h, -.06); g.restore();
  g.fillStyle = '#2f8a3e'; g.save(); g.translate(w * .003, h * .004); blobs(g, w, h, -.3); g.restore();
  g.fillStyle = '#b8935a'; CONT.forEach(([u, v, a, b], i) => { if (i % 3) return; g.beginPath(); g.ellipse(u * w, v * h, a * w * .35, b * h * .3, i, 0, 7); g.fill(); });
  g.fillStyle = '#f4f8ff'; g.fillRect(0, h * .93, w, h * .07); g.fillRect(0, 0, w, h * .045);
  if (ice > 0) { g.save(); g.globalAlpha = clamp(ice); g.fillStyle = '#dceaf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; blobs(g, w, h, .06);
    g.fillStyle = '#b9d2ea'; E.srand(5); for (let i = 0; i < 300; i++) { g.beginPath(); g.ellipse(E.rr(0, w), E.rr(0, h), E.rr(10, 60) * w / 2048, E.rr(3, 10) * w / 2048, E.rr(0, 3), 0, 7); g.fill(); } g.restore(); }
  if (o.wash) { g.save(); g.globalAlpha = o.wash; g.fillStyle = o.washCol ?? '#ff7a1e'; g.fillRect(0, 0, w, h); g.restore(); }
  if (o.dark) { g.fillStyle = `rgba(6,10,24,${o.dark})`; g.fillRect(0, 0, w, h); }
}
export function paintLights(g, w, h, k = 1) {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h); if (k <= 0) return;
  const land = document.createElement('canvas'); land.width = w; land.height = h; const lg = land.getContext('2d'); lg.fillStyle = '#fff'; blobs(lg, w, h, -.1);
  const d = lg.getImageData(0, 0, w, h).data; E.srand(17);
  for (let i = 0; i < 2600; i++) { const x = Math.floor(E.rr(0, w)), y = Math.floor(E.rr(h * .08, h * .9)); if (!d[(y * w + x) * 4]) continue;
    const r = E.rr(1, 3.4) * w / 2048; const gr = g.createRadialGradient(x, y, 0, x, y, r * 4); gr.addColorStop(0, `rgba(255,214,140,${.95 * k})`); gr.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 4, 0, 7); g.fill(); }
}

export function makeEarth(R = 6) {
  const G = new THREE.Group();
  const dx = TK.canvasTex(2048, 1024), lx = TK.canvasTex(2048, 1024);
  const mat = new THREE.MeshStandardMaterial({ map: dx.t, roughness: .95, metalness: 0, emissive: 0xffffff, emissiveMap: lx.t, emissiveIntensity: 0 });
  const planet = L.pmesh(new THREE.SphereGeometry(R, 128, 96), mat); G.add(planet);
  const clx = TK.canvasTex(1024, 512, (g, w, h) => { E.srand(7); for (let i = 0; i < 170; i++) { const x = E.rr(0, w), y = E.rr(h * .08, h * .92), r = E.rr(5, 16); const gr = g.createRadialGradient(x, y, 0, x, y, r * 2); gr.addColorStop(0, 'rgba(255,255,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r * 2.4, r, 0, 0, 7); g.fill(); } });
  const clouds = new THREE.Mesh(new THREE.SphereGeometry(R * 1.015, 96, 64), new THREE.MeshStandardMaterial({ map: clx.t, transparent: true, depthWrite: false, roughness: 1 })); G.add(clouds);
  const atmoU = { col: { value: new THREE.Color('#5ab4ff') }, k: { value: 1 } };
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.09, 64, 48), new THREE.ShaderMaterial({ transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: atmoU,
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 col; uniform float k; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.-abs(dot(vN,vV)), 2.); gl_FragColor = vec4(col*f*1.6*k, f*k); }' })); G.add(atmo);
  let key = '';
  const api = { G, planet, clouds, atmo, mat, R,
    paint(o = {}) { const k = JSON.stringify(o); if (k === key) return; key = k; paintEarth(dx.g, 2048, 1024, o); dx.t.needsUpdate = true; },
    lights(k) { const q = Math.round(k * 10) / 10; if (api._lk === q) return; api._lk = q; paintLights(lx.g, 2048, 1024, q); lx.t.needsUpdate = true; mat.emissiveIntensity = q > 0 ? 1.4 : 0; },
    glow(k, col) { atmoU.k.value = k; if (col) atmoU.col.value.set(col); } };
  api.paint({}); api.lights(0);
  return api;
}

// glowing Sun: emissive painted sphere + a corona card that always faces the camera
const coronaTex = TK.canvasTex(512, 512, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, w * .1, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,240,190,1)'); gr.addColorStop(.25, 'rgba(255,190,80,.75)'); gr.addColorStop(.5, 'rgba(255,120,30,.25)'); gr.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'lighter'; E.srand(4); for (let i = 0; i < 36; i++) { const a = E.rr(0, 7), l = E.rr(.3, .5) * w; g.strokeStyle = `rgba(255,200,120,${E.rr(.05, .14)})`; g.lineWidth = E.rr(4, 14); g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + Math.cos(a) * l, h / 2 + Math.sin(a) * l); g.stroke(); } });
export function makeSun(R = 4) {
  const G = new THREE.Group();
  const sx = TK.canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#ffb02a'; g.fillRect(0, 0, w, h); E.srand(9); for (let i = 0; i < 1400; i++) { const v = E.rr(0, 1); g.fillStyle = v > .5 ? 'rgba(255,240,170,.5)' : 'rgba(230,110,20,.45)'; g.beginPath(); g.ellipse(E.rr(0, w), E.rr(0, h), E.rr(3, 12), E.rr(2, 7), E.rr(0, 3), 0, 7); g.fill(); }
    for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(160,50,10,.6)'; g.beginPath(); g.arc(E.rr(0, w), E.rr(h * .3, h * .7), E.rr(4, 9), 0, 7); g.fill(); } });
  const core = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), new THREE.MeshBasicMaterial({ map: sx.t, toneMapped: false })); G.add(core);
  const corona = TK.cardPlane(R * 5.2, R * 5.2, coronaTex.t); corona.material.blending = THREE.AdditiveBlending; G.add(corona);
  const light = new THREE.PointLight('#ffe2b0', 0, 0, 0); G.add(light);
  return { G, core, corona, R, face() { corona.quaternion.copy(E.camera.quaternion); }, set(k) { G.scale.setScalar(Math.max(1e-3, k)); G.visible = k > .002; } };
}

// cratered Moon
export function makeMoon(R = 1.6) {
  const mx = TK.canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#b9b6b0'; g.fillRect(0, 0, w, h); E.srand(21);
    for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(90,90,96,.45)'; g.beginPath(); g.ellipse(E.rr(0, w), E.rr(h * .2, h * .8), E.rr(40, 120), E.rr(30, 80), E.rr(0, 3), 0, 7); g.fill(); }
    for (let i = 0; i < 260; i++) { const x = E.rr(0, w), y = E.rr(0, h), r = E.rr(2, 16); g.fillStyle = 'rgba(70,70,76,.5)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(240,238,230,.55)'; g.lineWidth = r * .25; g.beginPath(); g.arc(x - r * .15, y - r * .15, r, 3.4, 5.6); g.stroke(); } });
  const m = L.pmesh(new THREE.SphereGeometry(R, 96, 64), new THREE.MeshStandardMaterial({ map: mx.t, roughness: 1 })); return m;
}

// glowing ring in the XZ plane (orbits): a thin emissive torus (GL lines are 1 px, invisible at 1080 wide)
export function orbit(r, col = '#ffd23f', tube = .09) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 320), new THREE.MeshBasicMaterial({ color: col, toneMapped: false, transparent: true }));
  m.rotation.x = Math.PI / 2; return m;
}
// 2D dashed arrow between two screen points
export function arrow2d(x0, y0, x1, y1, col = '#ff5a3a', a = 1, dash = true) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round';
  for (const [lw, c] of [[22, INK], [11, col]]) { ctx.setLineDash(dash ? [34, 22] : []); ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
  ctx.setLineDash([]); const an = Math.atan2(y1 - y0, x1 - x0); ctx.translate(x1, y1); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(-24, -28); ctx.lineTo(-24, 28); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
// 2D: big stopwatch / countdown in screen space
export function stopwatch(x, y, r, secs, a = 1, o = {}) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(a, a);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
  ctx.fillStyle = '#e8453c'; E.roundRect(-r * .18, -r * 1.32, r * .36, r * .26, r * .06); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 1.12, 0, 7); ctx.fillStyle = '#e8453c'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#fbf6ea'; ctx.fill(); ctx.lineWidth = 8; ctx.stroke();
  const tot = o.total ?? 500, f = clamp(secs / tot);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * .92, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); ctx.closePath(); ctx.fillStyle = 'rgba(255,190,40,.55)'; ctx.fill();
  for (let i = 0; i < 60; i++) { const an = i / 60 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.sin(an) * r * (i % 5 ? .86 : .78), -Math.cos(an) * r * (i % 5 ? .86 : .78)); ctx.lineTo(Math.sin(an) * r * .94, -Math.cos(an) * r * .94); ctx.lineWidth = i % 5 ? 3 : 7; ctx.strokeStyle = INK; ctx.stroke(); }
  const an = -Math.PI / 2 + f * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an) * r * .8, Math.sin(an) * r * .8); ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.strokeStyle = '#d8141c'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * .07, 0, 7); ctx.fillStyle = INK; ctx.fill();
  const m = Math.floor(secs / 60), s = Math.floor(secs % 60);
  ctx.font = `900 ${r * .42}px CapFont, Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = r * .08; ctx.strokeStyle = '#fff'; const s2 = `${m}:${String(s).padStart(2, '0')}`; ctx.strokeText(s2, 0, r * .42); ctx.fillStyle = INK; ctx.fillText(s2, 0, r * .42);
  ctx.restore();
}
// 2D: thermometer (k 0..1 fill, label)
export function thermo(x, y, h, k, label, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(a, a); const w = h * .16;
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  E.roundRect(-w / 2, -h / 2, w, h, w / 2); ctx.fillStyle = '#fbf6ea'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.beginPath(); ctx.arc(0, h / 2, w * .95, 0, 7); ctx.fillStyle = '#fbf6ea'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); E.roundRect(-w / 2, -h / 2, w, h, w / 2); ctx.stroke();
  const col = k > .5 ? '#e8453c' : k > .25 ? '#ffb23a' : '#4ab0ff';
  ctx.beginPath(); ctx.arc(0, h / 2, w * .7, 0, 7); ctx.fillStyle = col; ctx.fill();
  const top = h / 2 - (h * .92) * clamp(k); E.roundRect(-w * .26, top, w * .52, h / 2 - top + w * .3, w * .26); ctx.fill();
  for (let i = 0; i < 9; i++) { const yy = -h / 2 + h * .08 + i * h * .1; ctx.beginPath(); ctx.moveTo(w / 2, yy); ctx.lineTo(w / 2 + w * (i % 2 ? .3 : .55), yy); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); }
  if (label) { ctx.font = `900 ${w * 1.1}px CapFont, Inter`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.strokeText(label, w * 1.2, top); ctx.fillStyle = '#fff'; ctx.fillText(label, w * 1.2, top); }
  ctx.restore();
}
// frost creeping in from the frame edges (k 0..1)
export function frost(k) {
  if (k <= 0) return; ctx.save();
  const gr = ctx.createRadialGradient(W / 2, H / 2, H * (.62 - .3 * k), W / 2, H / 2, H * .8); gr.addColorStop(0, 'rgba(210,235,255,0)'); gr.addColorStop(1, `rgba(220,240,255,${.85 * k})`); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = `rgba(255,255,255,${.7 * k})`; ctx.lineWidth = 3; E.srand(12);
  for (let i = 0; i < 46; i++) { const side = i % 4; let x = side === 0 ? 0 : side === 1 ? W : E.rr(0, W), y = side < 2 ? E.rr(0, H) : side === 2 ? 0 : H;
    const ang = Math.atan2(H / 2 - y, W / 2 - x) + E.rr(-.6, .6); const len = E.rr(60, 260) * k;
    ctx.beginPath(); ctx.moveTo(x, y); for (let j = 1; j <= 4; j++) { const xx = x + Math.cos(ang) * len * j / 4, yy = y + Math.sin(ang) * len * j / 4; ctx.lineTo(xx, yy); ctx.moveTo(xx, yy); ctx.lineTo(xx + Math.cos(ang + .8) * len * .18, yy + Math.sin(ang + .8) * len * .18); ctx.moveTo(xx, yy); ctx.lineTo(xx + Math.cos(ang - .8) * len * .18, yy + Math.sin(ang - .8) * len * .18); ctx.moveTo(xx, yy); } ctx.stroke(); }
  ctx.restore();
}
// falling snow (screen space)
export function snow(t, a = 1, n = 90) { if (a <= 0) return; ctx.save(); for (let i = 0; i < n; i++) { E.srand(i * 13 + 5); const sp = E.rr(60, 180), x = (E.rr(0, W) + Math.sin(t * 1.3 + i) * 40) % W, y = (E.rr(0, H) + t * sp) % H, r = E.rr(2, 7); ctx.globalAlpha = a * E.rr(.5, .95); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } ctx.restore(); }
// glowing light streaks travelling along a screen-space line (photons)
export function photons(x0, y0, x1, y1, t, a = 1, n = 9) { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const f = ((t * .45 + i / n) % 1), x = lerp(x0, x1, f), y = lerp(y0, y1, f), dx = (x1 - x0) * .06, dy = (y1 - y0) * .06;
    ctx.globalAlpha = a * Math.sin(f * Math.PI); ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(x - dx, y - dy); ctx.lineTo(x, y); ctx.stroke(); ctx.strokeStyle = '#fff6d8'; ctx.lineWidth = 6; ctx.stroke(); }
  ctx.restore(); }
