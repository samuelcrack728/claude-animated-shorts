// Shared building blocks for the word-timed shorts (timing, sets, props, overlays).
import * as E from './engine.js';
const { THREE, clamp, lerp, ctx, W, H } = E;

export async function timing(name) {
  const WJ = await (await fetch(`/src/${name}_words.json`)).json();
  const WD = WJ.words;
  const norm = (x) => x.toLowerCase().replace(/[^\wáéíóúñü]/g, '');
  const SEG = (k) => WD.find(w => w.seg === k).s;
  const SEGE = (k) => WD.filter(w => w.seg === k).pop().e;
  const T = (k, word, n = 0) => { const l = WD.filter(w => w.seg === k && norm(w.w) === norm(word)); if (!l.length) throw new Error(`word ${word} not in seg ${k}`); return (l[n] || l[0]).s; };
  const CUT = (k) => SEG(k) - 0.12;
  return { WJ, WD, SEG, SEGE, T, CUT, END: WJ.duration + 0.6 };
}
export const basic = (c, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color: c, toneMapped: false }, o));
export function canvasPlane(w, h, cw, ch, o = {}) {
  const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, fog: false, transparent: !!o.transparent, side: THREE.DoubleSide }));
  return { m, g, c, t };
}
export const ENV = {
  day: { skyTop: '#2f7ee0', skyBot: '#cfe8ff', fog: ['#cfe8ff', 80, 420], hemiSky: '#c7e2ff', hemiGround: '#7a6a50', hemiI: 1.15, sunI: 2.4, sunDir: [-.6, 1, .55] },
  sunset: { skyTop: '#5b4a9a', skyBot: '#ffb070', fog: ['#f0a070', 60, 380], hemiSky: '#ffd0b0', hemiGround: '#5a4a40', hemiI: 1.0, sunI: 2.6, sunColor: '#ffb070', sunDir: [-.9, .25, .5] },
  night: { skyTop: '#060a1e', skyBot: '#1c2550', fog: ['#141a38', 50, 300], hemiSky: '#6070b0', hemiGround: '#20202a', hemiI: .55, sunI: .5, sunColor: '#90a8ff', sunDir: [.3, .9, .6], stars: true, exposure: 1.05 },
  dark: { skyTop: '#020308', skyBot: '#070a16', fog: ['#05070f', 25, 160], hemiSky: '#3a4060', hemiGround: '#101014', hemiI: .35, sunI: .25, sunColor: '#8090c0', sunDir: [.3, .9, .6], stars: true, exposure: 1.1 },
  indoor: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe8d0', hemiGround: '#6a5040', hemiI: 1.0, sunI: 1.2, sunColor: '#fff2dd', sunDir: [.4, .9, .9] },
  space: { bg: '#05060f', sky: false, stars: true, fog: null, hemiSky: '#9fb8ff', hemiGround: '#101020', hemiI: .45, sunI: 3.2, sunColor: '#fff4e0', sunDir: [-1, .4, .7], exposure: 1.1 },
};

// ---------- a generic street (road along X, buildings at z<-9, far row z>22) ----------
const PAL = ['#f2c48d', '#e98a6b', '#9cc7e0', '#f4e2b8', '#c9a3d9', '#f0a6a0', '#a9d8b8', '#ffd27a'];
export function makeStreet(o = {}) {
  const G = new THREE.Group();
  G.add(E.lowGround(900, 40, o.grass || '#86bf5e', 14, o.seed || 2, 110));
  const road = E.box(400, .1, 9, '#41444c'); road.position.y = .05; road.castShadow = false; G.add(road);
  for (let x = -200; x < 200; x += 6) { const d = E.box(2.6, .12, .3, '#f2f0e6'); d.position.set(x, .07, 0); d.castShadow = false; G.add(d); }
  for (const z of [-6.5, 6.5]) { const s = E.box(400, .3, 4, '#cfc8bb'); s.position.set(0, .15, z); s.castShadow = false; G.add(s); }
  E.srand(o.seed || 8);
  const blds = [], lamps = [], trees = [];
  for (let x = -150; x < 150;) {
    const w = E.rr(8, 13), d = E.rr(8, 11), h = E.rr(9, o.tall || 26);
    const b = E.building(w, h, d, { color: (o.pal || PAL)[Math.floor(E.rnd() * 8)], seed: Math.floor(E.rnd() * 99), night: o.night });
    b.position.set(x + w / 2, .3, -9 - d / 2); G.add(b); blds.push({ b, x: x + w / 2, w, h, d }); x += w + E.rr(1, 3);
  }
  for (let x = -150; x < 150;) { const w = E.rr(8, 13), h = E.rr(8, 20); const b = E.building(w, h, 10, { color: (o.pal || PAL)[Math.floor(E.rnd() * 8)], seed: Math.floor(E.rnd() * 99), night: o.night }); b.position.set(x + w / 2, .3, 48); G.add(b); x += w + E.rr(1, 4); }
  for (let x = -140; x < 140; x += 12) { const t = E.tree(1, x % 24 ? '#4f9b3a' : '#69b04a', Math.floor(x)); t.position.set(x + 3, .3, -7.6); G.add(t); trees.push(t); const l = E.lamp(o.night); l.position.set(x + 8, .3, -5.2); G.add(l); lamps.push(l); }
  return { G, blds, lamps, trees };
}
// ---------- a bedroom (back wall z=-4, door on the right wall) ----------
export function makeRoom(o = {}) {
  const G = new THREE.Group();
  const f = E.box(14, .2, 12, o.floor || '#a57a52'); f.position.y = -.1; G.add(f);
  const bw = E.box(14, 7, .3, o.wall || '#8fb3d9'); bw.position.set(0, 3.5, -4); G.add(bw);
  const lw = E.box(.3, 7, 12, o.wall2 || '#a9c4e3'); lw.position.set(-7, 3.5, 2); G.add(lw);
  const rw = E.box(.3, 7, 12, o.wall2 || '#a9c4e3'); rw.position.set(7, 3.5, 2); G.add(rw);
  const desk = E.box(3, .15, 1.4, '#7a4e2c'); desk.position.set(-3, 1.4, -3); G.add(desk);
  for (const x of [-4.3, -1.7]) { const l = E.box(.15, 1.4, 1.2, '#5a3a20'); l.position.set(x, .7, -3); G.add(l); }
  const monitor = canvasPlane(1.6, 1, 320, 200); monitor.m.position.set(-3, 2.3, -3.4); G.add(monitor.m);
  const mback = E.box(1.7, 1.1, .1, '#222'); mback.position.set(-3, 2.3, -3.5); G.add(mback);
  { const g = monitor.g; g.fillStyle = '#1b2a44'; g.fillRect(0, 0, 320, 200); g.fillStyle = '#5ad0ff'; for (let i = 0; i < 6; i++) g.fillRect(20, 20 + i * 28, 80 + (i * 47) % 180, 10); monitor.t.needsUpdate = true; }
  const chair = new THREE.Group(); { const s = E.box(1, .15, 1, '#c0392b'); s.position.y = .9; chair.add(s); const b = E.box(1, 1.2, .12, '#c0392b'); b.position.set(0, 1.5, .45); chair.add(b); const p = E.box(.12, .9, .12, '#333'); p.position.y = .45; chair.add(p); } chair.position.set(-3, 0, -1.6); G.add(chair);
  const bed = new THREE.Group(); { const b = E.box(2.6, .55, 4.4, '#6b4426'); b.position.y = .28; bed.add(b); const m = E.box(2.4, .35, 4.2, '#fff'); m.position.y = .72; bed.add(m); const bl = E.box(2.5, .15, 2.6, o.blanket || '#3e7dd8'); bl.position.set(0, .95, .7); bed.add(bl); const pl = E.box(1.4, .3, .7, '#f3f3f3'); pl.position.set(0, 1, -1.6); bed.add(pl); } bed.position.set(3.4, 0, -1.6); G.add(bed);
  const poster = E.box(1.4, 1.9, .05, o.poster || '#ff7a3a'); poster.position.set(0, 4.4, -3.83); G.add(poster);
  const rug = E.mesh(new THREE.CircleGeometry(1.8, 10), E.mat('#e0b040'), false); rug.rotation.x = -Math.PI / 2; rug.position.set(0, .02, 1); G.add(rug);
  const light = new THREE.PointLight('#ffe0b0', 10, 16); light.position.set(0, 5.5, 1.5); G.add(light);
  return { G, monitor, chair, bed, light };
}
// ---------- props ----------
export function mansion() {
  const g = new THREE.Group();
  const main = E.box(16, 7, 9, '#f4efe4'); main.position.y = 3.5; g.add(main);
  const wing = E.box(7, 5, 8, '#ece4d4'); wing.position.set(-11, 2.5, .5); g.add(wing); const wing2 = wing.clone(); wing2.position.x = 11; g.add(wing2);
  const roof = E.mesh(E.facet(new THREE.CylinderGeometry(0, 11.5, 3, 4, 1)), E.mat('#4a5a7a')); roof.rotation.y = Math.PI / 4; roof.scale.z = .6; roof.position.y = 8.5; g.add(roof);
  for (let i = 0; i < 6; i++) { const c = E.mesh(new THREE.CylinderGeometry(.35, .35, 6.5, 10), E.mat('#ffffff')); c.position.set(-5 + i * 2, 3.25, 5); g.add(c); }
  for (let i = 0; i < 5; i++) for (const y of [2, 5.2]) { const wn = E.box(1.2, 1.6, .1, '#7fb2e0'); wn.position.set(-6 + i * 3, y, 4.52); g.add(wn); }
  const door = E.box(2, 3.4, .1, '#7a4a2a'); door.position.set(0, 1.7, 4.55); g.add(door);
  const pool = new THREE.Mesh(new THREE.BoxGeometry(10, .1, 4), E.mat('#3fc0e8', { rough: .1 })); pool.position.set(0, .06, 10); g.add(pool);
  for (const x of [-9, 9]) { const t = E.pine(1.3); t.position.set(x, 0, 8); g.add(t); }
  return g;
}
export function jet(color = '#ffffff') {
  const g = new THREE.Group();
  const body = E.mesh(E.facet(new THREE.CapsuleGeometry(1.1, 9, 3, 8).rotateX(Math.PI / 2)), E.mat(color, { rough: .3, metal: .2 })); g.add(body);
  const wing = E.box(14, .2, 2.6, '#d8dde6'); wing.position.set(0, -.2, .3); g.add(wing);
  const tail = E.box(.2, 2.6, 1.8, '#d8dde6'); tail.position.set(0, 1.6, -5); g.add(tail);
  const ht = E.box(4.5, .15, 1.2, '#d8dde6'); ht.position.set(0, 2.6, -5.3); g.add(ht);
  const stripe = E.box(2.3, .25, 9.5, '#e0a020'); stripe.position.set(0, -.2, 0); stripe.scale.set(1, 1, 1); g.add(stripe);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const w = E.box(.05, .35, .35, '#223'); w.position.set(s * 1.08, .25, 3 - i * 1.2); g.add(w); }
  const nose = E.box(1.4, .5, .8, '#223'); nose.position.set(0, .5, 4.6); g.add(nose);
  return g;
}
export function island() {
  const g = new THREE.Group();
  const sand = E.mesh(E.facet(new THREE.CylinderGeometry(14, 17, 2, 12), .8, 3), E.mat('#f0d898')); sand.position.y = -.4; g.add(sand);
  const grass = E.mesh(E.facet(new THREE.CylinderGeometry(9, 12, 2, 10), 1, 4), E.mat('#5ab84a')); grass.position.y = .4; g.add(grass);
  for (let i = 0; i < 7; i++) { const p = E.palm(1.4, i + 5); const a = i / 7 * Math.PI * 2; p.position.set(Math.cos(a) * 10, .6, Math.sin(a) * 10); g.add(p); }
  const villa = E.box(6, 3, 5, '#ffffff'); villa.position.set(0, 2.9, 0); g.add(villa);
  const r = E.box(6.6, .3, 5.6, '#e0a020'); r.position.set(0, 4.5, 0); g.add(r);
  return g;
}
export function bottle() { const g = new THREE.Group(); const b = E.mesh(new THREE.CylinderGeometry(.18, .18, .7, 10), E.mat('#7fd0ff', { rough: .1, opacity: .85 })); b.position.y = .35; g.add(b); const c = E.mesh(new THREE.CylinderGeometry(.08, .08, .12, 8), E.mat('#2f6fe0')); c.position.y = .76; g.add(c); const l = E.mesh(new THREE.CylinderGeometry(.185, .185, .2, 10), E.mat('#ffffff')); l.position.y = .38; g.add(l); return g; }
export function stall() {
  const g = new THREE.Group();
  const counter = E.box(4, 1.2, 1.4, '#c4553f'); counter.position.y = .6; g.add(counter);
  const top = E.box(4.2, .12, 1.6, '#ffffff'); top.position.y = 1.26; g.add(top);
  for (const x of [-1.9, 1.9]) { const p = E.box(.12, 3.4, .12, '#ddd'); p.position.set(x, 1.7, -.6); g.add(p); }
  const awn = E.box(4.6, .2, 2.2, '#ffd23f'); awn.position.set(0, 3.4, 0); awn.rotation.x = .25; g.add(awn);
  for (let i = 0; i < 6; i++) { const b = bottle(); b.position.set(-1.5 + i * .6, 1.32, -.3); b.scale.setScalar(.8); g.add(b); }
  return g;
}

// ---------- 2D overlay helpers ----------
export function drawBill(g, x, y, s = 1, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = '#86c97a'; g.strokeStyle = '#1d5a1a'; g.lineWidth = 5; g.fillRect(-55, -26, 110, 52); g.strokeRect(-55, -26, 110, 52);
  g.beginPath(); g.ellipse(0, 0, 16, 19, 0, 0, 7); g.stroke(); g.fillStyle = '#1d5a1a'; g.font = '900 24px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1', -38, -12); g.fillText('1', 38, 12); g.fillText('$', 0, 1);
  g.restore();
}
export function moneyRain(t, t0, a = 1, n = 40) {
  if (a <= 0) return; E.srand(9); ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < n; i++) { const x = E.rr(0, W) + Math.sin(t * 2 + i) * 50, y = ((E.rr(-H, 0) + (t - t0) * E.rr(500, 900)) % H + H) % H; drawBill(ctx, x, y, .9, t * 2 + i); }
  ctx.restore();
}
export function counter(label, value, x, y, o = {}) {
  ctx.save(); ctx.translate(x, y); if (o.scale) ctx.scale(o.scale, o.scale);
  E.roundRect(-300, -80, 600, 160, 40); ctx.fillStyle = o.bg || 'rgba(15,15,25,.85)'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = o.border || '#fff'; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#bbb'; ctx.font = '800 34px Inter'; ctx.fillText(label, 0, -42);
  ctx.fillStyle = o.color || '#5dff7a'; ctx.font = '900 70px Inter'; ctx.fillText(value, 0, 22);
  ctx.restore();
}
export function questionTitle(t, lines, until, colors = ['#fff', '#ffd23f']) {
  if (t > until) return;
  const o = 1 - E.ss(until - .3, until, t);
  lines.forEach((ln, i) => E.bigText(ln, W / 2, 300 + i * 125, i === 0 ? 96 : 104, { scale: E.backOut(i * .18, i * .18 + .25, t), alpha: o, color: colors[i % colors.length] }));
}
