// ¿QUÉ PEDIRÍAS SI UN GENIO TE DIERA TRES DESEOS? — canal "historias con giro", cartoon 3D con grado cine, ~41 s.
// Tienda de antigüedades, la lámpara, el genio gigante, la mansión llena de oro, la fama (fans y flashes), la soledad
// tras la cortina, el último deseo, el genio aliviado, oscuridad… Tomás dentro de la lámpara, y el genio, ya humano.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.35, contrast: .4, split: 1, grain: .05, ca: 2 });
const { T, CUT, END, WD } = await K.timing('genio');

const gold = (o = {}) => L.paint('#f0b832', 'metal', Object.assign({ metal: .75, rough: .28, emissive: '#5a3a00', ei: .25 }, o));
// ---------- the magic lamp ----------
function lamp() {
  const g = new THREE.Group(); const m = gold();
  const prof = [[0, 0], [.32, 0], [.36, .05], [.3, .1], [.42, .22], [.44, .32], [.36, .42], [.16, .48], [.12, .56], [.18, .62], [0, .66]].map(([x, y]) => new THREE.Vector2(x, y));
  const body = L.pmesh(new THREE.LatheGeometry(prof, 40), m); body.scale.set(1, 1, .8); g.add(body);
  const sp = new THREE.CatmullRomCurve3([v3(.36, .3, 0), v3(.62, .34, 0), v3(.82, .46, 0), v3(.98, .6, 0)]);
  const spout = L.pmesh(new THREE.TubeGeometry(sp, 20, .07, 12, false), m); g.add(spout);
  const tip = L.pmesh(new THREE.SphereGeometry(.07, 10, 8), m); tip.position.set(.98, .6, 0); g.add(tip);
  const handle = L.pmesh(new THREE.TorusGeometry(.2, .045, 10, 24, Math.PI * 1.3), m); handle.position.set(-.48, .32, 0); handle.rotation.z = Math.PI * .35; g.add(handle);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.07), new THREE.MeshStandardMaterial({ color: '#ff3a6a', emissive: '#c0103a', emissiveIntensity: 1, roughness: .2 })); gem.position.set(0, .3, .36); g.add(gem);
  return g;
}

// =============== ANTIQUE SHOP ===============
const SR = TK.room({ wall: '#8a5a8a', wall2: '#9a6a9a', floor: '#7a5234', door: '#4a3020', lampI: 6 }); const SH = SR.G;
SR.bed.visible = false; SR.desk.visible = false; SR.win.visible = false;
const shelf = new THREE.Group(); shelf.position.set(0, 0, -2.5); SH.add(shelf);
{ const c = L.rbox(5.4, 3.6, .8, .05, '#5a3a22', 'wood'); c.position.y = 1.8; shelf.add(c);
  for (let r = 0; r < 3; r++) { const b = L.rbox(5.2, .08, .7, .02, '#7a5234', 'wood'); b.position.set(0, .7 + r * 1.05, .1); shelf.add(b); }
  E.srand(4); const cols = ['#4aa0c8', '#c86a3a', '#6ac86a', '#d8c8a0', '#a85ac8', '#c8a03a'];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { if (r === 1 && i === 3) continue; const k = i % 3, c = cols[(i + r * 2) % 6]; let o;
    if (k === 0) o = L.pmesh(new THREE.CylinderGeometry(.14, .2, .5, 16), L.paint(c, 'grain')); else if (k === 1) o = L.pmesh(new THREE.SphereGeometry(.22, 16, 12), L.paint(c, 'grain')); else o = L.rbox(.4, .3, .3, .04, c, 'wood');
    o.position.set(-2.1 + i * .84, .98 + r * 1.05, .2); shelf.add(o); } }
const shopLamp = lamp(); shopLamp.scale.setScalar(.85); shopLamp.position.set(.42, 1.81, -2.3); SH.add(shopLamp);
const lampGlow = new THREE.PointLight('#ffc040', 0, 4, 1.4); SH.add(lampGlow);
const dustLt = new THREE.PointLight('#ffd8a0', 10, 12, 1.4); dustLt.position.set(1, 3.6, 2); SH.add(dustLt);
const heldLamp = lamp(); heldLamp.scale.setScalar(.55); SH.add(heldLamp); heldLamp.visible = false;

// =============== MANSION ===============
const MR = TK.room({ wall: '#e8d0f0', wall2: '#f0dcf6', floor: '#f4f0e8', door: '#c8a040', lampI: 9 }); const MN = MR.G;
MR.bed.visible = false; MR.desk.visible = false;
{ const { g, t } = MR.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0a1440'); gr.addColorStop(1, '#3a2a6a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t.needsUpdate = true; }
MR.win.position.set(-2.4, 2.8, -2.88); MR.win.scale.setScalar(1.35);
for (const x of [-4.2, 4.2]) { const p = L.pmesh(new THREE.CylinderGeometry(.28, .32, 6, 20), L.paint('#ffffff', 'stone', { scale: .5 })); p.position.set(x, 3, -2.5); MN.add(p); }
const curtain = new THREE.Group(); MN.add(curtain);
for (const s of [-1, 1]) { const c = L.rbox(1.3, 3.2, .1, .05, '#a8253a', 'grain'); c.position.set(-2.4 + s * 1.1, 2.9, -2.75); c.userData.s = s; curtain.add(c); }
const piles = []; const goldM = gold({ rough: .32 });
for (const [x, z, s] of [[-2.6, -1.6, 1.3], [2.6, -1.8, 1.5], [3.6, .4, 1], [-3.6, .8, .9], [.4, -2.3, 1.1], [-1, .9, .6], [1.6, 1.2, .7]]) {
  const p = new THREE.Group(); p.position.set(x, 0, z); MN.add(p); piles.push({ p, s });
  const h = L.pmesh(new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), goldM); h.scale.set(1, .55, 1); p.add(h);
  E.srand(x * 10 + z); for (let i = 0; i < 9; i++) { const c = L.pmesh(new THREE.CylinderGeometry(.16, .16, .04, 18), goldM); const a = E.rr(0, 6.3), r = E.rr(.2, .95); c.position.set(Math.cos(a) * r, .58 * Math.sqrt(1 - r * r) + .03, Math.sin(a) * r); c.rotation.set(E.rr(-.6, .6), 0, E.rr(-.6, .6)); p.add(c); } }
const chestLt = new THREE.PointLight('#ffc84a', 0, 10, 1.3); chestLt.position.set(0, 1.5, 1); MN.add(chestLt);

// =============== STREET (fame, night) ===============
const CY = TK.city({ seed: 9, tall: 26, lit: true }); const ST = CY.G;
const carpet = L.pmesh(new THREE.PlaneGeometry(2.2, 40), L.paint('#c8203a', 'grain', { scale: .6 }), false); carpet.rotation.x = -Math.PI / 2; carpet.rotation.z = Math.PI / 2; carpet.position.set(0, .05, 2); ST.add(carpet);
const stLt = new THREE.PointLight('#fff0d8', 18, 16, 1.2); stLt.position.set(0, 4, 5); ST.add(stLt);

// =============== INSIDE THE LAMP ===============
const IN = new THREE.Group();
const shell = L.pmesh(new THREE.SphereGeometry(4.2, 48, 32), L.paint('#e8a828', 'metal', { metal: .55, rough: .3, side: THREE.BackSide, emissive: '#6a3a00', ei: .55, scale: .4 }), false); shell.castShadow = false; shell.position.y = 1.8; IN.add(shell);
const inFloor = L.pmesh(new THREE.CircleGeometry(3.9, 48), L.paint('#d89820', 'metal', { metal: .5, rough: .35, emissive: '#5a3000', ei: .4 }), false); inFloor.rotation.x = -Math.PI / 2; inFloor.position.y = .01; IN.add(inFloor);
const hole = new THREE.Mesh(new THREE.CircleGeometry(.7, 32), new THREE.MeshBasicMaterial({ color: '#fff8e0', toneMapped: false })); hole.position.set(0, 5.9, 0); hole.rotation.x = Math.PI / 2; IN.add(hole);
const inLt = new THREE.PointLight('#ffd890', 22, 10, 1.2); inLt.position.set(0, 4.6, 1); IN.add(inLt);
{ E.srand(77); for (let i = 0; i < 26; i++) { const c = L.pmesh(new THREE.CylinderGeometry(.16, .16, .04, 18), goldM); const a = E.rr(0, 6.3), r = E.rr(.8, 3.4); c.position.set(Math.cos(a) * r, .03, Math.sin(a) * r); c.rotation.set(E.rr(-.3, .3), 0, E.rr(-.3, .3)); IN.add(c); } }

// =============== cast ===============
const tomas = new Toon({ shirt: '#ff8a3a', pants: '#3a4a6a', hair: { color: '#6b3a1e', style: 'side' }, pattern: 'plaid', patternColor: '#c8402a', seed: 3 });
const genie = new Toon({ head: '#7fd0ff', shirt: '#3a5ad8', collar: '#ffd23f', hair: { color: '#1a1030', style: 'bun' }, beard: '#1a1030', h: 3.4, seed: 9 });
const human = new Toon({ shirt: '#3a5ad8', collar: '#ffd23f', hair: { color: '#1a1030', style: 'bun' }, beard: '#1a1030', seed: 9 });
const fans = [['#e85a8a', 'bun', '#2a1a12'], ['#5ac87a', 'spiky', '#c8a040'], ['#ffd23f', 'bowl', '#5a2a14'], ['#9a6ae8', 'side', '#1a1a1a'], ['#3fb3c8', 'bowl', '#8a4a20']].map(([s, st, hc], i) => new Toon({ shirt: s, pants: '#2a2a3a', hair: { color: hc, style: st }, seed: 20 + i, h: 1.65 + (i % 2) * .15 }));
const cast = [tomas, genie, human, ...fans];
const FX = [[-1.15, 1.1], [1.15, 1.1], [-1.8, .4], [1.8, .4], [-.45, -.2]];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
// genie: legs hidden under a swirl of blue smoke
const smokeTail = (t) => (g, J) => { const [hx, hy] = J.hip; g.save(); for (let i = 0; i < 7; i++) { const k = i / 6; const x = hx + Math.sin(t * 3 + i * 1.3) * 18 * k + k * 30, y = hy + 10 + k * 230, r = lerp(80, 22, k);
  g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = i % 2 ? '#a8e0ff' : '#7fc8f0'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
  for (let i = 0; i < 6; i++) { const k = i / 5; g.beginPath(); g.arc(hx + Math.sin(t * 3 + i * 1.3) * 18 * k + k * 30, hy + 10 + k * 230, lerp(74, 17, k), 0, 7); g.fillStyle = i % 2 ? '#a8e0ff' : '#7fc8f0'; g.fill(); } g.restore(); };
// lamp held in the hand (on the card)
const lampCard = (a = 1, side = 0) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y); g.scale(a, a); g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = '#f0b832';
  g.beginPath(); g.ellipse(0, 10, 46, 26, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(36, 4); g.quadraticCurveTo(70, -2, 86, -22); g.lineTo(92, -14); g.quadraticCurveTo(74, 14, 40, 20); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(0, -18, 16, 10, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(-52, 6, 16, Math.PI * .5, Math.PI * 1.6); g.stroke(); g.restore(); };

// 2D bits
function say(s, x, y, t0, t, o = {}) {
  if (t < t0) return; const k = backOut(t0, t0 + .22, t); const size = o.size ?? 64; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(o.rot ?? -.03);
  ctx.font = `900 ${size}px CapFont, Inter`; const lines = s.split('\n'); const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 100, h = size * (lines.length * 1.15 + .7);
  if (o.whisper) ctx.setLineDash([22, 14]);
  E.roundRect(-w / 2, -h / 2, w, h, h * .35); ctx.fillStyle = o.bg ?? '#ffffff'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); ctx.setLineDash([]);
  const tx = o.tail ?? -1; ctx.beginPath(); ctx.moveTo(tx * 50, h / 2 - 4); ctx.lineTo(tx * 110, h / 2 + 70); ctx.lineTo(tx * 0, h / 2 - 4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(tx * 50 - (tx > 0 ? 50 : 0), h / 2 - 14, 52, 12);
  lines.forEach((l, i) => TK.text(ctx, l, 0, (i - (lines.length - 1) / 2) * size * 1.15 + 4, size, o.col ?? INK)); ctx.restore();
}
function camFlash(t, x, y, seed) { const ph = (t * 2.3 + seed * .37) % 1; if (ph > .12) return; const a = 1 - ph / .12; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
  const gr = ctx.createRadialGradient(x, y, 0, x, y, 120); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gr; ctx.fillRect(x - 120, y - 120, 240, 240);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; for (let i = 0; i < 4; i++) { const an = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(x - Math.cos(an) * 80, y - Math.sin(an) * 80); ctx.lineTo(x + Math.cos(an) * 80, y + Math.sin(an) * 80); ctx.stroke(); } ctx.restore(); }
function coinRain(t, t0, a = 1, n = 30) { if (t < t0 || a <= 0) return; E.srand(5); for (let i = 0; i < n; i++) { const x = E.rr(0, W), sp = E.rr(500, 900), ph = E.rr(0, 2); const y = ((t - t0) * sp + ph * 600) % (H + 200) - 100; if (t - t0 < (y + 100) / sp - .05 && (t - t0) * sp < y) continue;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(Math.cos(t * 6 + i), 1); ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); TK.text(ctx, '$', 0, 2, 34, '#b8860b'); ctx.restore(); } }
function sparkles(t, x, y, r, n = 10, a = 1) { E.srand(3); for (let i = 0; i < n; i++) { const an = E.rr(0, 6.3), rr = E.rr(.3, 1) * r, ph = (t * 1.5 + E.rr(0, 1)) % 1; F.spark(x + Math.cos(an) * rr, y + Math.sin(an) * rr - ph * 60, 24 * (1 - ph), a * (1 - ph)); } }
function cross(s, x, y, t0, t) { if (t < t0) return; const k = backOut(t0, t0 + .2, t); ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  E.roundRect(-200, -56, 400, 112, 40); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); TK.text(ctx, s, 30, 4, 54, INK);
  ctx.strokeStyle = '#e8283a'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-170, -26); ctx.lineTo(-118, 26); ctx.moveTo(-118, -26); ctx.lineTo(-170, 26); ctx.stroke(); ctx.restore(); }

const ENV = {
  shop: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe8c8', hemiGround: '#6a4a30', hemiI: 1.05, sunI: 1.3, sunColor: '#ffe0b0', sunDir: [.4, .9, .9], exposure: 1.1, tint: '#fff2e0' },
  mansion: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff6ff', hemiGround: '#8a7a6a', hemiI: 1.25, sunI: 1.5, sunColor: '#fff4e8', sunDir: [.4, .9, .9], exposure: 1.12, tint: '#fff8f4' },
  mansionNight: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#8a90d8', hemiGround: '#3a3040', hemiI: .8, sunI: .7, sunColor: '#a8b0ff', sunDir: [.4, .9, .9], exposure: 1.12, tint: '#d8dcff' },
  street: { skyTop: '#0a1440', skyBot: '#3a2a7a', fog: ['#2a2050', 40, 220], stars: true, hemiSky: '#a0a8ff', hemiGround: '#2a2030', hemiI: 1.0, sunI: 1.2, sunColor: '#c8c8ff', sunDir: [-.4, .9, .6], exposure: 1.2, tint: '#e8e4ff' },
  inside: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffd890', hemiGround: '#6a3a00', hemiI: 1.1, sunI: .8, sunColor: '#ffe0a0', sunDir: [.2, 1, .6], exposure: 1.15, tint: '#fff0d0' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const SUNC = {};
const gpile = (k) => { piles.forEach(({ p, s }, i) => { const g = clamp(k * 1.6 - i * .1); p.scale.setScalar(Math.max(.001, s * easeOut(0, 1, g))); p.visible = g > 0; }); chestLt.intensity = k * 14; };
const curt = (k) => curtain.children.forEach(c => { c.position.x = -2.4 + c.userData.s * lerp(1.1, .45, k); });

// ===================== SHOTS =====================
// 0 — "¿Qué pedirías si un genio te diera tres deseos?" the lamp glowing on the shelf, push-in
const C1 = CUT(1), tTre = T(0, 'tres');
S(0, C1, 'SH', 'shop', (t, lt) => {
  only(SH); shopLamp.visible = true; heldLamp.visible = false; lampGlow.position.set(.42, 2.4, -1.6); lampGlow.intensity = 4 + 2 * Math.sin(t * 6); shopLamp.rotation.y = -.5 + Math.sin(t) * .1;
  const k = easeOut(0, C1, lt); E.cam(v3(lerp(1.5, 1.0, k), lerp(2.6, 2.35, k), lerp(1.9, .8, k)), v3(.7, 1.95, -2.3), 40, lerp(-5, -2, k)); lens = { focus: lerp(4.2, 3.1, k), blur: 8 };
  fx = (t) => { sparkles(t, ...TK.toScreen(.6, 2.05, -2.3), 220, 14); TK.title(t, ['¿QUÉ', 'PEDIRÍAS?'], tTre - .05, ['#ffffff', '#ffd23f'], 280, 140);
    if (t > tTre - .05) [1, 2, 3].forEach((n, i) => { const t0 = tTre - .05 + i * .12; if (t < t0) return; const k = backOut(t0, t0 + .2, t); ctx.save(); ctx.translate(W / 2 + (i - 1) * 230, 380); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 90, 0, 7); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); TK.text(ctx, String(n), 0, 6, 110, INK); ctx.restore(); }); };
});
// 1 — "Tomás encontró una lámpara vieja en una tienda de antigüedades." he spots it on the dusty shelf
const C2 = CUT(2), tLam = T(1, 'lámpara'), tAnt = T(1, 'antigüedades.');
S(C1, C2, 'SH', 'shop', (t, lt) => {
  only(SH, tomas); shopLamp.visible = true; heldLamp.visible = false; lampGlow.intensity = 3; shopLamp.rotation.y = -.5;
  tomas.set(-.6, 0, -1.2); tomas.draw({ face: t > tLam ? 'awe' : 'think', facing: 1, look: [1, -.4], armL: t > tLam ? [120, 10] : [10, 10], armR: [-30, -140], blink: bl(t, 1) });
  const k = easeOut(0, C2 - C1, lt); E.cam(v3(lerp(-1.4, -.8, k), 1.9, lerp(4.6, 3.9, k)), v3(0, 1.6, -1.8), 42, 0); lens = { focus: 4, blur: 9 };
  fx = (t) => { if (t > tLam - .05) F.pill('UNA LÁMPARA VIEJA', W / 2, 330, 74, '#8a5a34', tLam - .05, t); if (t > tAnt - .05) F.pill('ANTIGÜEDADES', W / 2, 450, 62, '#5a3a5a', tAnt - .05, t); sparkles(t, ...TK.toScreen(.42, 2, -2.3), 120, 8, .8); };
});
// 2 — "Al frotarla, apareció un genio enorme que le concedió tres deseos." rub rub — POOF, the giant genie
const C3 = CUT(3), tFro = T(2, 'frotarla,'), tApa = T(2, 'apareció'), tCon = T(2, 'concedió'), tDes = T(2, 'deseos.');
S(C2, C3, 'SH', 'shop', (t, lt) => {
  const up = easeOut(tApa - .1, tApa + .6, t);
  only(SH, tomas, ...(t > tApa ? [genie] : [])); shopLamp.visible = false; heldLamp.visible = false; lampGlow.position.set(-.4, 1.5, 0); lampGlow.intensity = t > tApa ? 10 : 3 + 3 * Math.abs(Math.sin(t * 14));
  tomas.set(-.9, 0, .9); tomas.draw({ face: t > tApa ? 'shock' : 'grin', facing: 1, look: [1, t > tApa ? -.8 : .3], armL: t < tApa ? [70 + 15 * Math.sin(t * 22), 60] : [150, 20], armR: t < tApa ? [-40, -70] : [-150, -20], lean: t > tApa ? -10 : 6, extra: t < tApa ? lampCard(1, 1) : null });
  genie.set(lerp(-.4, .7, up), lerp(-.5, .5, up) + Math.sin(t * 2) * .08, -.6); genie.sprite.scale.multiplyScalar(1); genie.draw({ face: t > tCon ? 'grin' : 'smug', facing: -1, look: [-1, .4], armL: t > tCon ? [130, 20] : [60, -110], armR: [-60, 110], blink: bl(t, 2), extra: smokeTail(t), talk: talk(t, tCon, tDes + .3) });
  E.cam(v3(lerp(-.7, -.4, easeOut(0, C3 - C2, lt)), lerp(1.8, 2.3, up), lerp(5.2, 8.2, up)), v3(-.2, lerp(1.35, 2.2, up), 0), 44, shake(t, tApa, 1.4, .5)); lens = { focus: lerp(4.6, 7.2, up), blur: 7 };
  fx = (t) => { if (t > tApa - .1 && t < tApa + .7) { const k = (t - tApa + .1) / .8; const [sx, sy] = TK.toScreen(-.5, 1.3, .6); ctx.save(); for (let i = 0; i < 10; i++) { const an = i * .63; ctx.beginPath(); ctx.arc(sx + Math.cos(an) * 260 * k, sy + Math.sin(an) * 200 * k - 200 * k, 110 * (1 - k * .6), 0, 7); ctx.fillStyle = `rgba(168,224,255,${1 - k})`; ctx.fill(); } ctx.restore(); E.flash(.8 - k * 3); }
    if (t > tApa && t < tDes - .05) TK.stamp('¡PUF!', W / 2 - 220, 330, 110, tApa, t, -.1, '#3a8ad8'); if (t > tDes - .05) TK.stamp('3 DESEOS', W / 2, 330, 120, tDes - .05, t, .05, '#e0261c'); };
});
// 3 — "Primero pidió ser millonario, y su casa se llenó de oro." mansion fills with gold piles, coin rain
const C4 = CUT(4), tMil = T(3, 'millonario,'), tOro = T(3, 'oro.'), tLle = T(3, 'llenó');
S(C3, C4, 'MN', 'mansion', (t, lt) => {
  only(MN, tomas); gpile(ss(tMil, tOro + .4, t)); curt(0);
  tomas.set(0, 0, .4); tomas.draw({ face: t > tLle ? 'happy' : 'grin', facing: 1, armL: [150 + 10 * Math.sin(t * 9), 10], armR: [-150 - 10 * Math.sin(t * 9 + 1), -10], legL: [12, 0], legR: [-12, 0], bob: Math.abs(Math.sin(t * 6)) * .2, blink: bl(t, 1) });
  const k = easeOut(0, C4 - C3, lt); E.cam(v3(lerp(.6, -.2, k), lerp(2.0, 2.6, k), lerp(5.2, 7.6, k)), v3(0, 1.4, -.6), 46, lerp(3, -2, k)); lens = { focus: lerp(4.9, 7.2, k), blur: 6 };
  fx = (t) => { if (t > tMil - .05) { F.pill('MILLONARIO', W / 2, 300, 96, '#c8920a', tMil - .05, t); } coinRain(t, tMil, 1, 24); if (t > tOro - .05) TK.stamp('$ 1.000.000', W / 2, 450, 92, tOro - .05, t, -.04, '#2a9a4a'); };
});
// 4 — "Después pidió ser famoso, y el mundo entero empezó a gritar su nombre." red carpet, fans, flashes
const C5 = CUT(5), tFam = T(4, 'famoso,'), tGri = T(4, 'gritar'), tNom = T(4, 'nombre.');
S(C4, C5, 'ST', 'street', (t, lt) => {
  only(ST, tomas, ...fans);
  tomas.set(0, 0, 2.5); tomas.draw({ face: 'cool', facing: 1, armR: [-150, 25 + 10 * Math.sin(t * 6)], armL: [20, 10], blink: bl(t, 2) });
  fans.forEach((f, i) => { const s = i % 2 ? 1 : -1, x = FX[i][0], j = Math.abs(Math.sin(t * 7 + i)) * .12; f.set(x, j, FX[i][1]); f.draw({ face: t > tGri ? 'happy' : 'awe', facing: -s, look: [-s, -.2], armL: [150 - 20 * Math.sin(t * 8 + i), 10], armR: i % 2 ? [-60, -90] : [-150, -10], mouthOpen: 1, talk: t > tGri ? .9 : 0 }); });
  const k = easeOut(0, C5 - C4, lt); E.cam(v3(lerp(-.4, .4, k), 2.0, lerp(9.6, 8.6, k)), v3(0, 1.35, 1.4), 42, Math.sin(t * 1.3) * 2); lens = { focus: 6.4, blur: 5 };
  fx = (t) => { if (t > tFam - .05) F.pill('FAMOSO', W / 2, 300, 100, '#d8204a', tFam - .05, t); fans.forEach((f, i) => { const s = i % 2 ? 1 : -1; const [sx, sy] = TK.toScreen(FX[i][0], 2.5, FX[i][1]); camFlash(t, sx, sy - 40, i); });
    if (t > tGri - .05) { E.bigText('¡TOMÁS!', 260, 560 + Math.sin(t * 9) * 10, 92, { scale: backOut(tGri - .05, tGri + .15, t), color: '#ffd23f', rot: -.12 }); E.bigText('¡TOMÁS!', W - 260, 680 + Math.sin(t * 8) * 10, 92, { scale: backOut(tGri + .15, tGri + .35, t), color: '#ffffff', rot: .1, alpha: t > tGri + .15 ? 1 : 0 }); } };
});
// 5 — "Pero pronto ya no podía salir a la calle. No tenía amigos, ni paz, ni un minuto para él." alone behind the curtain, flashes outside
const C6 = CUT(6), tCal = T(5, 'calle.'), tAmi = T(5, 'amigos,'), tPaz = T(5, 'paz,'), tMin = T(5, 'minuto');
S(C5, C6, 'MN', 'mansionNight', (t, lt) => {
  only(MN, tomas); gpile(1); curt(easeOut(C5, C5 + .6, t)); chestLt.intensity = 3;
  tomas.set(-1.2, 0, -1.4); tomas.draw({ face: 'sad', facing: -1, look: [-1, .2], armL: [80, 30], armR: [-20, -10], headTilt: -6, blink: bl(t, 1) });
  const k = easeOut(0, C6 - C5, lt); E.cam(v3(lerp(.4, 0, k), 2.0, lerp(5.0, 4.3, k)), v3(-1.4, 1.35, -1.8), 42, 0); lens = { focus: 4.6, blur: 9 };
  fx = (t) => { const [wx, wy] = TK.toScreen(-2.4, 2.8, -2.88); for (let i = 0; i < 4; i++) camFlash(t, wx + (i - 1.5) * 50, wy + (i % 2) * 60 - 30, i + 3);
    if (t > tCal - .05 && t < tAmi) F.pill('NO PODÍA SALIR', W / 2, 300, 80, '#3a3a5a', tCal - .05, t);
    cross('AMIGOS', W / 2, 300, tAmi - .05, t); cross('PAZ', W / 2, 440, tPaz - .05, t); cross('TIEMPO', W / 2, 580, tMin - .05, t); };
});
// 6 — "Así que usó su último deseo: «Quiero volver a mi vida normal»." facing the genie, last wish
const C7 = CUT(7), tUlt = T(6, 'último'), tQui = T(6, '«quiero');
S(C6, C7, 'MN', 'mansion', (t, lt) => {
  only(MN, tomas, genie); gpile(1); curt(1);
  tomas.set(-.7, 0, -.2); tomas.draw({ face: t > tQui ? 'stern' : 'worried', facing: 1, look: [1, -.6], armL: t > tQui ? [100, -10] : [20, 10], armR: [-20, -10], blink: bl(t, 1), talk: talk(t, tQui, C7 - .1) });
  genie.set(1.0, .5 + Math.sin(t * 2) * .08, -.9); genie.draw({ face: 'neutral', facing: -1, look: [-1, .5], armL: [60, -110], armR: [-60, 110], blink: bl(t, 2), extra: smokeTail(t) });
  const k = easeOut(0, C7 - C6, lt); E.cam(v3(lerp(-1.5, -1.1, k), 2.1, lerp(6.8, 6.1, k)), v3(.15, 1.85, -.4), 46, 0); lens = { focus: 6.6, blur: 6 };
  fx = (t) => { if (t > tUlt - .05 && t < tQui) F.pill('ÚLTIMO DESEO', W / 2, 300, 88, '#7a3ad8', tUlt - .05, t); say('QUIERO VOLVER\nA MI VIDA NORMAL', W / 2 - 40, 330, tQui - .05, t, { tail: -1, size: 66 }); };
});
// 7 — "El genio sonrió... y por primera vez, pareció aliviado." close-up of the genie, relieved
const C8 = CUT(8), tSon = T(7, 'sonrió...'), tAli = T(7, 'aliviado.');
S(C7, C8, 'MN', 'mansion', (t, lt) => {
  only(MN, genie); gpile(1); curt(1);
  genie.set(1.0, .5 + Math.sin(t * 2) * .08, -.9); genie.draw({ face: t > tAli ? 'content' : t > tSon ? 'smile' : 'neutral', facing: -1, look: [-1, .3], armL: t > tAli ? [20, 10] : [60, -110], armR: t > tAli ? [-20, -10] : [-60, 110], blink: bl(t, 3), extra: smokeTail(t), sticker: t > tAli ? 'sparkle' : null });
  const k = easeOut(0, C8 - C7, lt); E.cam(v3(lerp(.2, .5, k), 3.7, lerp(4.4, 3.4, k)), v3(.95, 3.15, -.9), 40, lerp(2, -2, k)); lens = { focus: lerp(5.2, 4.2, k), blur: 10 };
  fx = (t) => { if (t > tAli - .05) { F.pill('ALIVIADO', W / 2, 300, 96, '#3aa86a', tAli - .05, t); sparkles(t, W / 2 + 120, 620, 260, 10); } };
});
// 8 — "Todo se volvió oscuro." the light closes down to a dot
const C9 = CUT(9), tOsc = T(8, 'oscuro.');
S(C8, C9, 'MN', 'mansionNight', (t, lt) => {
  only(MN, tomas); gpile(1); curt(1);
  tomas.set(0, 0, .6); tomas.draw({ face: 'scared', facing: 1, look: [0, -.3], armL: [150, 20], armR: [-150, -20], rot: Math.sin(t * 3) * 6 });
  E.cam(v3(0, 2.0, 4.4), v3(0, 1.6, .5), 44, (t - C8) * 20); lens = { focus: 3.8, blur: 8 };
  fx = (t) => { const k = easeOut(C8, tOsc + .3, t); const r = lerp(1400, 0, k); ctx.save(); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(W / 2, 800, Math.max(r, 0.1), 0, 7, true); ctx.fill('evenodd'); ctx.restore(); };
});
// 9 — "Tomás despertó en un lugar pequeño y dorado... dentro de la lámpara." the golden sphere, light from the spout
const C10 = CUT(10), tDes2 = T(9, 'despertó'), tDor = T(9, 'dorado...'), tDen = T(9, 'dentro');
S(C9, C10, 'IN', 'inside', (t, lt) => {
  only(IN, tomas); const up = easeOut(tDes2, tDes2 + .6, t);
  tomas.set(0, 0, 0); tomas.draw(up < .5 ? Object.assign({}, E.POSES.lie, { face: 'sleep', rot: 85 }) : { face: t > tDen ? 'shock' : 'worried', facing: 1, look: [Math.sin(t * 2), -.6], armL: t > tDen ? [150, 20] : [30, 30], armR: t > tDen ? [-150, -20] : [-30, -30], blink: bl(t, 1) });
  if (up < .5) tomas.set(0, .35, 0);
  const k = easeOut(0, C10 - C9, lt); E.cam(v3(lerp(0, .8, k), lerp(4.2, 2.4, k), lerp(2.2, 3.4, k)), v3(0, lerp(.6, 1.9, k), 0), 50, lerp(-8, 0, k)); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { E.flash(.8 - (t - C9) * 3, '255,230,160'); sparkles(t, W / 2, 500, 400, 16, .7); if (t > tDor - .05 && t < tDen) F.pill('PEQUEÑO Y DORADO', W / 2, 300, 76, '#c8920a', tDor - .05, t);
    if (t > tDen - .05) TK.stamp('DENTRO DE LA LÁMPARA', W / 2, 300, 80, tDen - .05, t, -.05, '#e0261c'); };
});
// 10 — "Y afuera, el genio, ahora con forma humana, susurró: «Yo también pedí lo mismo»." the human genie holds the lamp, whispers
const tHum = T(10, 'humana,'), tSus = T(10, 'susurró:'), tYo = T(10, '«yo'), tMis = T(10, 'mismo».');
S(C10, END, 'SH', 'shop', (t, lt) => {
  only(SH, human); shopLamp.visible = false; heldLamp.visible = false; lampGlow.position.set(.3, 1.6, .2); lampGlow.intensity = 3;
  human.set(.15, 0, -.4); human.draw({ face: t > tMis ? 'smug' : t > tYo ? 'smile' : 'content', facing: -1, look: [-1, .25], armL: [120, -60], armR: [-30, -20], headTilt: t > tYo ? 8 : 0, blink: bl(t, 2), extra: lampCard(1.15, 1), talk: talk(t, tYo, tMis + .3) * .4 });
  const k = easeOut(0, END - C10, lt); E.cam(v3(lerp(-1.4, -.6, k), lerp(1.95, 1.9, k), lerp(4.6, 2.8, k)), v3(.05, lerp(1.3, 1.42, k), -.4), 40, lerp(-3, 0, k)); lens = { focus: lerp(4.6, 2.8, k), blur: 11 };
  fx = (t) => { if (t > tHum - .05 && t < tYo) F.pill('FORMA HUMANA', W / 2, 300, 86, '#3a5ad8', tHum - .05, t);
    say('YO TAMBIÉN\nPEDÍ LO MISMO', W / 2 - 60, 330, tYo - .05, t, { tail: 1, size: 70, whisper: true });
    // tiny Tomás banging on the inside of the lamp
    if (t > tYo) { const [lx, ly] = TK.toScreen(-.1, 1.25, -.2); E.bigText('¡AYUDA!', lx - 40, ly - 160 + Math.sin(t * 20) * 4, 46, { scale: backOut(tYo, tYo + .2, t), color: '#ffffff', rot: -.08 }); }
    TK.blackout(ss(END - .35, END, t)); };
});

E.run({
  duration: END, sets: { SH, MN, ST, IN }, shots, words: WD,
  render: (t, shot) => { E.aimSun(SUNC[shot.set] || v3(0, 0, 0), 20); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.3, push: .045, kick: .12 }, xfade: 4 / 30,
});
