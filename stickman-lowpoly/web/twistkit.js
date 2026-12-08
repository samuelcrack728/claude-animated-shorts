// Shared helpers for the 2026-12-08 twist stories (ventana, altura, abuelo): cartoon 3D, 60 fps.
import * as E from './engine.js';
import * as L from './look.js';
import * as TK from './toonkit.js';
import { INK } from './toon.js';
const { THREE, ctx, W, H, clamp, lerp, backOut, easeOut, ss } = E;

// rounded car (same build as carro.js) with optional police light bar
const glassM = () => new THREE.MeshStandardMaterial({ color: '#a8dcff', transparent: true, opacity: .32, roughness: .05, metalness: .1, depthWrite: false });
export function makeCar(color, o = {}) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const paintM = { rough: .3, metal: .15, scale: .5 };
  const low = L.rbox(1.9, .62, 4.3, .24, color, 'metal', paintM); low.position.y = .62; body.add(low);
  if (o.stripe) { const s = L.rbox(1.92, .18, 4.0, .05, o.stripe, 'metal', paintM); s.position.y = .7; body.add(s); }
  const roof = L.rbox(1.62, .09, 2.0, .04, o.roof ?? color, 'metal', paintM); roof.position.set(0, 1.58, -.15); body.add(roof);
  for (const [x, z, rx] of [[-.78, .88, .35], [.78, .88, .35], [-.78, -1.15, -.3], [.78, -1.15, -.3], [-.8, -.15, 0], [.8, -.15, 0]]) { const p = L.rbox(.08, .66, .1, .03, color, 'metal', paintM); p.position.set(x, 1.25, z); p.rotation.x = rx; body.add(p); }
  const gl = (w, h, d, x, y, z, rx = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), glassM()); m.position.set(x, y, z); m.rotation.x = rx; body.add(m); return m; };
  gl(.03, .56, 1.9, .8, 1.25, -.15); gl(.03, .56, 1.9, -.8, 1.25, -.15); gl(1.55, .62, .03, 0, 1.22, .98, .55); gl(1.55, .6, .03, 0, 1.22, -1.27, -.45);
  for (const s of [-1, 1]) { const hl = L.rbox(.42, .16, .06, .05, '#fff6c8', 'metal', { emissive: '#fff2a0', ei: .9 }); hl.position.set(s * .6, .72, 2.14); body.add(hl); const tl = L.rbox(.38, .12, .06, .04, '#ff3a2a', 'metal', { emissive: '#ff2a1a', ei: .6 }); tl.position.set(s * .62, .78, -2.14); body.add(tl); }
  const wg = new THREE.CylinderGeometry(.4, .4, .3, 24); wg.rotateZ(Math.PI / 2); const tire = L.paint('#1e2026', 'grain', { rough: .9 }), hub = L.paint('#c8ccd4', 'metal', { metal: .8, rough: .25 });
  for (const [x, z] of [[-.86, 1.35], [.86, 1.35], [-.86, -1.35], [.86, -1.35]]) { const w = L.pmesh(wg, tire); w.position.set(x, .4, z); body.add(w); const hc = L.pmesh(new THREE.CylinderGeometry(.2, .2, .32, 16).rotateZ(Math.PI / 2), hub); hc.position.copy(w.position); body.add(hc); }
  if (o.police) {
    const red = new THREE.MeshStandardMaterial({ color: '#ff2a2a', emissive: '#ff1010', emissiveIntensity: 0, roughness: .3 });
    const blue = new THREE.MeshStandardMaterial({ color: '#2a5aff', emissive: '#1040ff', emissiveIntensity: 0, roughness: .3 });
    const base = L.rbox(1.2, .08, .32, .03, '#1c1e26', 'metal'); base.position.set(0, 1.66, -.15); body.add(base);
    const r = L.rbox(.5, .16, .28, .06, '#ff2a2a', 'metal'); r.material = red; r.position.set(-.3, 1.76, -.15); body.add(r);
    const b = L.rbox(.5, .16, .28, .06, '#2a5aff', 'metal'); b.material = blue; b.position.set(.3, 1.76, -.15); body.add(b);
    const lr = new THREE.PointLight('#ff2020', 0, 14, 1.4); lr.position.set(-.6, 2.2, -.15); body.add(lr);
    const lb = new THREE.PointLight('#2050ff', 0, 14, 1.4); lb.position.set(.6, 2.2, -.15); body.add(lb);
    g.userData.siren = (t, on = 1) => { const p = Math.floor(t * 6) % 2; red.emissiveIntensity = on * (p ? 3 : .2); blue.emissiveIntensity = on * (p ? .2 : 3); lr.intensity = on * (p ? 22 : 0); lb.intensity = on * (p ? 0 : 22); return p; };
  }
  return g;
}

// screen-space glass burst: shards fly out from (x,y) since t0
export function shards(t, t0, x, y, o = {}) {
  if (t < t0) return; const k = t - t0, n = o.n ?? 26, sp = o.speed ?? 900, life = o.life ?? 1.4; if (k > life) return;
  ctx.save(); ctx.lineJoin = 'round';
  for (let i = 0; i < n; i++) {
    E.srand(i * 31 + 7); const a = E.rr(0, Math.PI * 2), v = E.rr(.3, 1) * sp, s = E.rr(18, 60) * (o.size ?? 1), spin = E.rr(-9, 9);
    const px = x + Math.cos(a) * v * k * (o.flat ?? 1), py = y + Math.sin(a) * v * k * .7 + 900 * k * k * (o.grav ?? 1);
    ctx.save(); ctx.translate(px, py); ctx.rotate(spin * k + a); ctx.globalAlpha = 1 - ss(life * .6, life, k);
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * .55, s * .4); ctx.lineTo(-s * .45, s * .6); ctx.closePath();
    ctx.fillStyle = i % 3 ? 'rgba(200,236,255,.85)' : 'rgba(255,255,255,.95)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}
// crack star over a window (screen space)
export function cracks(x, y, r, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 11; i++) { E.srand(i * 9 + 3); let px = x, py = y; const an = i / 11 * Math.PI * 2 + E.rr(-.2, .2); ctx.beginPath(); ctx.moveTo(px, py); for (let j = 1; j <= 4; j++) { px = x + Math.cos(an + E.rr(-.15, .15)) * r * j / 4; py = y + Math.sin(an + E.rr(-.15, .15)) * r * j / 4; ctx.lineTo(px, py); } ctx.stroke(); }
  ctx.restore();
}
// green gas haze + wavy smell ribbons
export function gas(t, a = 1, o = {}) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a) * (o.wash ?? .3); ctx.fillStyle = '#7fe05a'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = clamp(a);
  for (let i = 0; i < (o.n ?? 7); i++) {
    E.srand(i * 17 + 3); const x0 = E.rr(-100, W), y0 = E.rr(300, H - 300), len = E.rr(300, 700), ph = E.rr(0, 6);
    ctx.beginPath(); for (let k = 0; k <= 40; k++) { const u = k / 40; const x = x0 + u * len + ((t * 120 + i * 50) % 600) - 300, y = y0 + Math.sin(u * 8 + t * 3 + ph) * 30 - u * 40; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.lineWidth = 34; ctx.strokeStyle = 'rgba(140,230,90,.18)'; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(190,255,140,.35)'; ctx.stroke();
  }
  ctx.restore();
}
// smell lines drawn on a character card (above the head): wavy green curls
export const smell = (k, t) => (g, J) => { if (k <= 0) return; const [x, y] = J.head; g.save(); g.globalAlpha = clamp(k); g.lineCap = 'round';
  for (let i = 0; i < 3; i++) { g.beginPath(); for (let s = 0; s <= 20; s++) { const u = s / 20; g.lineTo(x - 150 + i * 60 + Math.sin(u * 9 + t * 5 + i) * 14, y - 40 - u * 180); } g.lineWidth = 12; g.strokeStyle = 'rgba(28,21,25,.6)'; g.stroke(); g.lineWidth = 7; g.strokeStyle = '#8fe060'; g.stroke(); }
  g.restore(); };
// screen-space Zzz
export function zzz(x, y, t, a = 1, s = 1) {
  if (a <= 0) return; for (let i = 0; i < 3; i++) { const k = ((t * .6 + i / 3) % 1); E.bigText('z', x + k * 120 * s, y - k * 220 * s, (50 + 40 * k) * s, { color: '#ffffff', alpha: a * (1 - k) * Math.min(1, k * 5), rot: -.2 }); }
}
// a handwritten note line (diary / paper), typed in progressively
export function hand(g, s, x, y, size, k = 1, col = '#2a2a6a', align = 'center') {
  const n = Math.ceil(s.length * clamp(k)); if (n <= 0) return; g.save(); g.font = `${size}px Hand, 'Comic Sans MS', cursive`; g.fillStyle = col; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s.slice(0, n), x, y); g.restore();
}
let _hand = null;
export async function loadHand() { if (_hand) return; _hand = new FontFace('Hand', 'url(/web/fonts/ArchitectsDaughter-400-latin.woff2)'); try { await _hand.load(); document.fonts.add(_hand); } catch (e) { console.warn('hand font', e.message); } }
// warm light rays from the top (hope / dawn)
export function rays(t, a, x = W / 2, y = -100, col = '255,214,150') {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) { const an = Math.PI / 2 + (i - 4) * .16 + Math.sin(t * .4 + i) * .02; ctx.save(); ctx.rotate(an - Math.PI / 2); ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.lineTo(160, 2400); ctx.lineTo(-160, 2400); ctx.closePath(); ctx.fillStyle = `rgba(${col},${a * (i % 2 ? .05 : .09)})`; ctx.fill(); ctx.restore(); }
  ctx.restore();
}
// big inked ruler/height chart at the screen edge with a marker at level k (0..1) and a label
export function heightChart(x, y0, y1, k, label, a = 1, col = '#e8453c') {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; const h = y1 - y0;
  E.roundRect(x - 40, y0 - 20, 80, h + 40, 16); ctx.fillStyle = '#ffe9a0'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  for (let i = 0; i <= 20; i++) { const yy = y1 - h * i / 20; ctx.beginPath(); ctx.moveTo(x - 40, yy); ctx.lineTo(x - (i % 5 ? 18 : 0), yy); ctx.lineWidth = i % 5 ? 3 : 5; ctx.stroke(); }
  const ym = y1 - h * clamp(k); ctx.beginPath(); ctx.moveTo(x + 40, ym); ctx.lineTo(x + 90, ym - 26); ctx.lineTo(x + 90, ym + 26); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  if (label) TK.text(ctx, label, x + 100, ym, 54, '#ffffff', { align: 'left', stroke: 10 });
  ctx.restore();
}
// speech bubble (screen space)
export function speech(s, x, y, size, t0, t, o = {}) {
  if (t < t0) return; const k = backOut(t0, t0 + .2, t); ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.font = `900 ${size}px CapFont, Inter`; const lines = s.split('\n'); const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + size * 1.2, h = lines.length * size * 1.15 + size * .8;
  ctx.beginPath(); E.roundRect(-w / 2, -h / 2, w, h, size * .5); ctx.fillStyle = o.bg ?? '#ffffff'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  const tx = o.tail ?? -1; ctx.beginPath(); ctx.moveTo(tx * w * .15 - 24, h / 2 - 4); ctx.lineTo(tx * w * .3, h / 2 + 60); ctx.lineTo(tx * w * .15 + 24, h / 2 - 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = o.bg ?? '#ffffff'; ctx.fillRect(tx * w * .15 - 20, h / 2 - 12, 40, 12);
  lines.forEach((l, i) => TK.text(ctx, l, 0, -h / 2 + size * .4 + size * 1.15 * (i + .5), size, o.col ?? INK)); ctx.restore();
}
// sprite height scale (Toon has a fixed height; this rescales it around the soles)
export function setScale(c, f) { if (!c._base) c._base = c.sprite.scale.clone(); c.sprite.scale.set(c._base.x * f, c._base.y * f, 1); c.shadow.scale.multiplyScalar(f); }
// lay a Toon down (sleeping): rotate the card around its mid-body
export function lie(c, on, ang = -Math.PI / 2) { c.sprite.material.rotation = on ? ang : 0; c.sprite.center.set(.5, on ? .55 : .025); c.shadow.visible = !on; }
