// Shared kit for the 2026-12-11 universe shorts (otro, borde): deep-sky dome, galaxy cards, smooth spaceship,
// chalkboard with self-writing formulas, particle break-up of a character, rows of zeros, soap-bubble universes, big counter.
import * as E from './engine.js';
import * as L from './look.js';
import * as TK from './toonkit.js';
import { INK } from './toon.js';
const { THREE, ss, backOut, lerp, clamp, ctx, W, H } = E;

// ---------- galaxy painting (canvas) ----------
export function paintGalaxy(g, cx, cy, r, o = {}) {
  E.srand(o.seed ?? 3); const arms = o.arms ?? 2, core = o.core ?? '255,236,190', arm = o.arm ?? '150,180,255', tilt = o.tilt ?? .55, rot = o.rot ?? 0;
  g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(1, tilt); g.globalCompositeOperation = 'lighter';
  const halo = g.createRadialGradient(0, 0, 0, 0, 0, r); halo.addColorStop(0, `rgba(${arm},.35)`); halo.addColorStop(1, `rgba(${arm},0)`); g.fillStyle = halo; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  for (let i = 0; i < (o.n ?? 1400); i++) {
    const a0 = (i % arms) * Math.PI * 2 / arms, d = Math.pow(E.rnd(), .7), a = a0 + d * 5.2 + E.rr(-.35, .35) * (1 - d * .4);
    const rr = d * r * .95, x = Math.cos(a) * rr + E.rr(-1, 1) * r * .04, y = Math.sin(a) * rr + E.rr(-1, 1) * r * .04;
    const s = E.rr(.6, 2.4) * r / 220; g.fillStyle = `rgba(${E.rnd() < .2 ? '255,170,210' : arm},${E.rr(.25, .8)})`; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill();
  }
  const c = g.createRadialGradient(0, 0, 0, 0, 0, r * .32); c.addColorStop(0, `rgba(255,255,255,1)`); c.addColorStop(.3, `rgba(${core},.9)`); c.addColorStop(1, `rgba(${core},0)`); g.fillStyle = c; g.beginPath(); g.arc(0, 0, r * .32, 0, 7); g.fill();
  g.restore();
}
const GAL = {};
export function galaxyTex(seed = 3, o = {}) { const k = seed + JSON.stringify(o); if (!GAL[k]) GAL[k] = TK.canvasTex(512, 512, (g) => paintGalaxy(g, 256, 256, 240, Object.assign({ seed }, o))); return GAL[k]; }
// a galaxy as an additive card in 3D
export function galaxy(size = 10, seed = 3, o = {}) { const m = TK.cardPlane(size, size, galaxyTex(seed, o).t); m.material.blending = THREE.AdditiveBlending; return m; }
// 2D galaxy straight onto the frame
export function galaxy2d(x, y, r, seed = 3, o = {}, a = 1, rot = 0) {
  if (a <= 0 || r < 1) return; const tx = galaxyTex(seed, o); ctx.save(); ctx.globalAlpha = clamp(a); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(tx.c, -r, -r, r * 2, r * 2); ctx.restore();
}

// ---------- deep sky dome: stars, nebulae and galaxies painted on a sphere ----------
export function deepSky(seed = 5, o = {}) {
  const tx = TK.canvasTex(4096, 2048, (g, w, h) => {
    g.fillStyle = o.bg ?? '#03040c'; g.fillRect(0, 0, w, h); E.srand(seed);
    for (let i = 0; i < 14; i++) { const x = E.rr(0, w), y = E.rr(h * .15, h * .85), r = E.rr(180, 520); const gr = g.createRadialGradient(x, y, 0, x, y, r); const c = ['90,60,200', '40,120,220', '200,60,140', '30,160,170'][i % 4]; gr.addColorStop(0, `rgba(${c},.28)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 9000; i++) { const s = E.rnd(); g.fillStyle = `rgba(255,${E.rr(220, 255) | 0},${E.rr(200, 255) | 0},${E.rr(.3, 1)})`; g.beginPath(); g.arc(E.rr(0, w), E.rr(0, h), s < .97 ? E.rr(.6, 1.6) : E.rr(2, 3.4), 0, 7); g.fill(); }
    for (let i = 0; i < (o.galaxies ?? 26); i++) paintGalaxy(g, E.rr(0, w), E.rr(h * .2, h * .8), E.rr(25, 90), { seed: seed * 31 + i, rot: E.rr(0, 3), tilt: E.rr(.3, .9), n: 500, arm: ['150,180,255', '255,190,150', '200,150,255'][i % 3] });
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(o.r ?? 1200, 64, 32), new THREE.MeshBasicMaterial({ map: tx.t, side: THREE.BackSide, toneMapped: false, fog: false, depthWrite: false }));
  m.renderOrder = -10; return m;
}

// ---------- smooth cartoon spaceship (nose to +x) ----------
export function ship(o = {}) {
  const S = new THREE.Group(); const white = L.paint('#f4f6fa', 'metal', { rough: .35 });
  const body = L.pmesh(new THREE.CapsuleGeometry(1.4, 4.2, 10, 28).rotateZ(Math.PI / 2), white); S.add(body);
  const nose = L.pmesh(new THREE.ConeGeometry(1.4, 2.2, 28).rotateZ(-Math.PI / 2), L.paint(o.nose ?? '#e8453c', 'metal', { rough: .35 })); nose.position.x = 3.9; S.add(nose);
  const stripe = L.pmesh(new THREE.CylinderGeometry(1.43, 1.43, .5, 32, 1, true).rotateZ(Math.PI / 2), L.paint(o.stripe ?? '#e8453c', 'metal', { side: THREE.DoubleSide })); stripe.position.x = -1.2; S.add(stripe);
  const cock = L.pmesh(new THREE.SphereGeometry(.85, 24, 16), new THREE.MeshStandardMaterial({ color: '#8fd8ff', roughness: .1, metalness: .2, emissive: '#2a6a9a', emissiveIntensity: .6 })); cock.position.set(1.9, .75, 0); cock.scale.set(1.3, .8, .9); S.add(cock);
  for (const x of [-2.0, -.9, .2]) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(.22, 16), new THREE.MeshBasicMaterial({ color: '#ffd27a', toneMapped: false })); w.position.set(x, .3, s * 1.37); if (s < 0) w.rotation.y = Math.PI; S.add(w); }
  for (const a of [0, 2.1, 4.2]) { const fin = L.pmesh(new THREE.BoxGeometry(1.8, .14, 1.2), L.paint(o.fin ?? '#3a6ad8', 'metal')); fin.position.set(-3.1, Math.cos(a) * 1.5, Math.sin(a) * 1.5); fin.rotation.x = -a; S.add(fin); }
  const flame = new THREE.Mesh(new THREE.ConeGeometry(.9, 3.2, 20), new THREE.MeshBasicMaterial({ color: '#ffb03a', toneMapped: false, transparent: true, opacity: .85 })); flame.rotation.z = Math.PI / 2; flame.position.x = -5.6; S.add(flame);
  const flame2 = new THREE.Mesh(new THREE.ConeGeometry(.5, 2, 20), new THREE.MeshBasicMaterial({ color: '#fff4c0', toneMapped: false })); flame2.rotation.z = Math.PI / 2; flame2.position.x = -5; S.add(flame2);
  S.userData.flame = (t, k = 1) => { const f = k * (1 + .15 * Math.sin(t * 40)); flame.scale.set(f, f * (1 + k), f); flame2.scale.set(f, f * (1 + k), f); flame.visible = flame2.visible = k > .02; };
  return S;
}

// ---------- chalkboard that writes itself ----------
export function chalkboard(lines, o = {}) {
  const B = TK.board(1024, 576, o.w ?? 4.4, null); const fr = L.rbox((o.w ?? 4.4) + .3, (o.w ?? 4.4) * 576 / 1024 + .3, .12, .04, '#8a5634', 'wood'); fr.position.z = -.07; const G = new THREE.Group(); G.add(fr, B);
  G.userData.write = (k, t) => { const { g, t: tx } = B.userData; g.fillStyle = '#1f3a2e'; g.fillRect(0, 0, 1024, 576); E.srand(4); for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(E.rr(0, 1024), E.rr(0, 576), E.rr(10, 80), 2); }
    g.font = '700 54px CapFont, Inter'; g.textBaseline = 'middle'; const total = lines.reduce((s, l) => s + l.length, 0); let left = k * total;
    lines.forEach((l, i) => { const n = Math.max(0, Math.min(l.length, Math.floor(left))); left -= l.length; if (!n) return; const glow = .5 + .5 * Math.sin(t * 6 + i);
      g.shadowColor = `rgba(255,240,170,${.8 * glow})`; g.shadowBlur = 18; g.fillStyle = i % 2 ? '#ffe9a0' : '#f4f4ee'; g.fillText(l.slice(0, n), 60 + (i % 2) * 40, 80 + i * 92); g.shadowBlur = 0; });
    tx.needsUpdate = true; };
  return G;
}

// ---------- a character breaking into coloured balls that re-stack like toy bricks ----------
// x,y = screen centre of the body, h = body height in px; k: 0 whole -> .5 cloud -> 1 grid
export function particles(x, y, h, k, t, o = {}) {
  if (k <= 0) return; E.srand(o.seed ?? 9); const n = o.n ?? 120, cols = ['#e8453c', '#ffd23f', '#3fb39b', '#3a7fd8', '#ff7ac0', '#ffffff', '#7a3ad8'];
  for (let i = 0; i < n; i++) {
    const bx = x + E.rr(-.18, .18) * h, by = y + E.rr(-.5, .5) * h;              // inside the body
    const cx = x + E.rr(-.55, .55) * h, cy = y + E.rr(-.6, .45) * h;              // floating cloud
    const gx = x + ((i % 12) - 5.5) * h * .075, gy = y + h * .35 - Math.floor(i / 12) * h * .075; // brick grid
    const a = ss(0, .5, k), b = ss(.5, 1, k); const px = lerp(lerp(bx, cx, a), gx, b) + Math.sin(t * 3 + i) * 6 * (1 - b), py = lerp(lerp(by, cy, a), gy, b) + Math.cos(t * 2.6 + i) * 6 * (1 - b);
    const r = h * .03 * (o.r ?? 1); ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fillStyle = cols[i % cols.length]; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(px - r * .3, py - r * .3, r * .3, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill();
  }
}

// ---------- a row of zeros running around (centre cx,cy, radius R), k = how far it has gone ----------
export function zeros(cx, cy, R, k, t, o = {}) {
  ctx.save(); ctx.font = `900 ${o.size ?? 58}px CapFont, Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const n = Math.floor(k * (o.n ?? 70)); for (let i = 0; i < n; i++) { const a = -Math.PI * .5 + i * .16 + t * .25, r = R + i * (o.spiral ?? 2.4); const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * (o.tilt ?? .8);
    const s = i === 0 ? '1' : '0'; ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.strokeText(s, 0, 0); ctx.fillStyle = i === 0 ? '#ffd23f' : '#ffffff'; ctx.fillText(s, 0, 0); ctx.restore(); }
  ctx.restore();
}

// ---------- soap-bubble universes ----------
export function bubbleU(x, y, r, seed, t, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  const g = ctx.createRadialGradient(x, y, r * .2, x, y, r); g.addColorStop(0, 'rgba(10,12,40,.6)'); g.addColorStop(.85, 'rgba(60,40,140,.35)'); g.addColorStop(1, 'rgba(200,220,255,.5)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r * .96, 0, 7); ctx.clip(); galaxy2d(x, y, r * .8, seed, { arm: ['150,180,255', '255,190,150', '200,150,255', '150,255,210'][seed % 4] }, 1, t * .3 + seed); ctx.restore();
  const ir = ctx.createLinearGradient(x - r, y - r, x + r, y + r); ir.addColorStop(0, 'rgba(255,120,200,.7)'); ir.addColorStop(.5, 'rgba(120,255,230,.6)'); ir.addColorStop(1, 'rgba(255,230,120,.7)');
  ctx.lineWidth = Math.max(3, r * .05); ctx.strokeStyle = ir; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(x - r * .1, y - r * .1, r * .72, Math.PI * 1.1, Math.PI * 1.45); ctx.lineWidth = r * .07; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.stroke();
  ctx.restore();
}

// ---------- big counter card (label + value) ----------
export function counter(label, value, y, t0, t, o = {}) {
  if (t < t0) return; const k = backOut(t0, t0 + .25, t); ctx.save(); ctx.translate(W / 2, y); ctx.scale(k, k); ctx.rotate(o.rot ?? -.03);
  ctx.font = `900 ${o.size ?? 110}px CapFont, Inter`; const vw = ctx.measureText(value).width; ctx.font = `900 ${(o.size ?? 110) * .42}px CapFont, Inter`; const lw = ctx.measureText(label).width; const w = Math.max(vw, lw) + 120, h = (o.size ?? 110) * 1.75;
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; E.roundRect(-w / 2, -h / 2, w, h, 40); ctx.fillStyle = o.bg ?? '#141a3a'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = o.lc ?? '#8fd8ff'; ctx.fillText(label, 0, -h * .27);
  ctx.font = `900 ${o.size ?? 110}px CapFont, Inter`; ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.strokeText(value, 0, h * .12); ctx.fillStyle = o.vc ?? '#ffd23f'; ctx.fillText(value, 0, h * .12);
  ctx.restore();
}

// ---------- the observable-universe bubble: bright sphere of light surrounded by dark fog ----------
export function lightBubble(x, y, r, t, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  const g = ctx.createRadialGradient(x, y, r * .1, x, y, r * 1.6); g.addColorStop(0, 'rgba(255,240,200,.55)'); g.addColorStop(.55, 'rgba(120,150,255,.25)'); g.addColorStop(.62, 'rgba(10,10,30,.0)'); g.addColorStop(1, 'rgba(4,4,12,.92)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.setLineDash([24, 18]); ctx.lineDashOffset = -t * 60; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,230,160,.85)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  E.srand(77); for (let i = 0; i < 26; i++) { const a2 = E.rr(0, 7), d = E.rr(.1, .9) * r; galaxy2d(x + Math.cos(a2) * d, y + Math.sin(a2) * d, E.rr(18, 46), 100 + i, {}, .9, a2); }
  // drifting fog puffs outside
  for (let i = 0; i < 18; i++) { const a2 = i / 18 * 7 + t * .05, d = r * (1.15 + .25 * Math.sin(i * 3 + t * .4)); const fx = x + Math.cos(a2) * d, fy = y + Math.sin(a2) * d; const f = ctx.createRadialGradient(fx, fy, 0, fx, fy, 200); f.addColorStop(0, 'rgba(30,26,50,.7)'); f.addColorStop(1, 'rgba(30,26,50,0)'); ctx.fillStyle = f; ctx.fillRect(fx - 200, fy - 200, 400, 400); }
  ctx.restore();
}

// ---------- question marks floating around a point ----------
export function qmarks(x, y, t, a = 1, n = 5) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.font = '900 90px CapFont, Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  for (let i = 0; i < n; i++) { const a2 = i / n * 6.28 + t * .8, px = x + Math.cos(a2) * 150, py = y + Math.sin(a2) * 70 - 40 + Math.sin(t * 4 + i) * 12; ctx.save(); ctx.translate(px, py); ctx.rotate(Math.sin(t * 3 + i) * .25); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.strokeText('?', 0, 0); ctx.fillStyle = ['#ffd23f', '#8fd8ff', '#ff7ac0'][i % 3]; ctx.fillText('?', 0, 0); ctx.restore(); }
  ctx.restore();
}
