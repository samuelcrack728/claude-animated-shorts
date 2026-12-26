// ¿QUÉ PASARÍA SI MAÑANA DESPERTARAS INVISIBLE? (versión 2, "también atraviesa tus ojos") — guion del usuario (2026-12-23),
// cartoon 3D, cuerpo v2, cámara y grado RicksClips medidos (keep), narrador Jorge, 60 fps. El hombre invisible es `ghost()` de
// sikit.js (borde brillante; la pijama flota). Escenarios: tu cuarto con espejo, el cine, cuarto del hermano, avenida de rascacielos.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as SI from './sikit.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
const { T, CUT, END, WD } = await K.timing('invisible2');

// ---------- your room, with a standing mirror ----------
const RM = TK.room({ wall: '#f0a84a', wall2: '#f4b45a', floor: '#8a5a3a', blanket: '#3a6ad8', bedFrame: '#5a3a24', door: '#f0e4d0', lampI: 7 }), CU = RM.G; RM.bed.position.set(1.9, 0, -1.4);
const daySky = (rm) => { const { g, t } = rm.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#4aa8f4'); gr.addColorStop(1, '#fff0c0'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t.needsUpdate = true; }; daySky(RM);
const MIR = new THREE.Group(); MIR.position.set(-.5, 0, -2.6); CU.add(MIR);
{ const f = L.rbox(1.9, 2.75, .12, .3, '#8a3a24', 'wood'); f.position.y = 1.5; MIR.add(f); const tx = TK.canvasTex(256, 400, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#dff6ff'); gr.addColorStop(.5, '#9ad4ee'); gr.addColorStop(1, '#6aa8d0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.55)'; for (const [x, k] of [[-60, 46], [20, 16], [150, 60]]) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 190, 0); g.lineTo(x + 190 + k, 0); g.lineTo(x + k, h); g.closePath(); g.fill(); } }); const g = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.44), new THREE.MeshBasicMaterial({ map: tx.t })); g.position.set(0, 1.5, .09); MIR.add(g); for (const s of [-1, 1]) { const l = L.rbox(.12, .2, .5, .04, '#8a3a24', 'wood'); l.position.set(s * .7, .1, .1); MIR.add(l); } }
// ---------- brother's room ----------
const RB = TK.room({ wall: '#5a9ad8', wall2: '#6aa8e4', floor: '#a87a4a', blanket: '#e8453c', bedFrame: '#f4f0e6', door: '#ffe0a0', lampI: 6 }), BR = RB.G; RB.bed.position.set(1.7, 0, -1.4); daySky(RB);
{ const po = TK.board(300, 400, 1.2, (g, w, h) => { g.fillStyle = '#1a1a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(w * .5, h * .1); g.lineTo(w * .72, h * .45); g.lineTo(w * .56, h * .45); g.lineTo(w * .66, h * .75); g.lineTo(w * .3, h * .38); g.lineTo(w * .48, h * .38); g.closePath(); g.fill(); TK.text(g, 'POWER', w / 2, h * .88, 64, '#ff5a7a'); }); po.position.set(.3, 3.0, -2.86); BR.add(po); }
const sheet = new THREE.Group(); { const m = L.paint('#f8f8ff', 'grain', { side: THREE.DoubleSide }); const h = L.pmesh(new THREE.SphereGeometry(.46, 32, 20, 0, 6.283, 0, 1.75), m); h.position.y = 1.45; sheet.add(h); const sk = new THREE.CylinderGeometry(.46, .78, 1.3, 40, 6, true); const p = sk.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = (.65 - p.getY(i)) / 1.3; p.setX(i, p.getX(i) * (1 + .13 * k * Math.sin(a * 8))); p.setZ(i, p.getZ(i) * (1 + .13 * k * Math.sin(a * 8))); } sk.computeVertexNormals(); const s = L.pmesh(sk, m); s.position.y = .78; sheet.add(s);
  for (const d of [-1, 1]) { const e = L.pmesh(new THREE.SphereGeometry(.09, 16, 12), L.paint('#14101a', 'grain')); e.scale.set(1, 1.5, .4); e.position.set(d * .17, 1.52, .43); sheet.add(e); } const mo = L.pmesh(new THREE.SphereGeometry(.12, 16, 12), L.paint('#14101a', 'grain')); mo.scale.set(1, 1.3, .4); mo.position.set(0, 1.22, .56); sheet.add(mo); BR.add(sheet); }
// ---------- cinema: rows seen from the screen ----------
const CN = new THREE.Group();
{ const fl = L.pbox(16, .2, 20, '#3a1a3a', 'grain'); fl.position.y = -.1; CN.add(fl); const w = L.pbox(16, 9, .3, '#7a1a3a', 'plaster', { scale: .5 }); w.position.set(0, 4.5, -7); CN.add(w); for (const s of [-1, 1]) { const q = L.pbox(.3, 9, 20, '#5a1430', 'plaster'); q.position.set(s * 5.5, 4.5, 0); CN.add(q); for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.16, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffd08a', toneMapped: false })); l.position.set(s * 5.2, 3.4, -5 + i * 3); CN.add(l); } }
  for (let r = 0; r < 3; r++) for (let c = -3; c <= 3; c++) { const g = new THREE.Group(); const b = L.rbox(.84, 1.0, .22, .12, '#e8303c', 'grain'); b.position.set(0, .85, -.32); g.add(b); const s = L.rbox(.8, .22, .7, .1, '#c8242f', 'grain'); s.position.set(0, .45, 0); g.add(s); for (const d of [-1, 1]) { const a = L.rbox(.12, .5, .6, .05, '#2a1420', 'grain'); a.position.set(d * .46, .5, -.02); g.add(a); } g.position.set(c * .98, r * .55, -1 - r * 1.7); CN.add(g); if (r) { const st = L.pbox(8, r * .55, 1.7, '#4a2040', 'grain'); st.position.set(0, r * .275, -1 - r * 1.7); CN.add(st); } }
  const pj = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); pj.position.set(0, 5.4, -6.7); CN.add(pj); }
const pop = new THREE.Group(); CN.add(pop);
{ const tx = TK.canvasTex(512, 256, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e8262c'; g.fillRect(i * w / 16, 0, w / 16 + 1, h); } }); const c = L.pmesh(new THREE.CylinderGeometry(.24, .17, .48, 32), new THREE.MeshStandardMaterial({ map: tx.t, roughness: .7 })); pop.add(c); const km = L.paint('#fffbe6', 'grain', { emissive: 0x6a5a30, ei: 1 }); E.srand(5); for (let i = 0; i < 26; i++) { const a = E.rr(0, 6.28), r = E.rr(0, .2); const k = L.pmesh(new THREE.SphereGeometry(E.rr(.05, .08), 12, 10), km); k.position.set(Math.cos(a) * r, .25 + (1 - r / .2) * .12 + E.rr(0, .04), Math.sin(a) * r); pop.add(k); } }
// ---------- the avenue ----------
const CT = TK.city({ kind: 'rascacielos', seed: 12 }), CI = new THREE.Group();
// the avenue runs towards the camera: both rows of towers recede and leave the sky open in the middle
const AV = new THREE.Group(); AV.rotation.y = Math.PI / 2; CI.add(AV); AV.add(CT.G); { const c2 = TK.city({ kind: 'rascacielos', seed: 27 }); c2.G.rotation.y = Math.PI; c2.G.position.y = -.012; AV.add(c2.G); }
{ const rd = L.pmesh(new THREE.PlaneGeometry(400, 8), L.paint('#b2b2bc', 'grain', { rough: .8, scale: .5 }), false); rd.rotation.x = -Math.PI / 2; rd.position.y = .032; AV.add(rd); for (let x = -80; x < 80; x += 5) { if (Math.abs(x) < 4) continue; const d = L.pbox(2.2, .03, .2, '#fff6dc', 'grain'); d.position.set(x, .045, 0); AV.add(d); } }
for (let i = -3; i <= 3; i++) { const b = L.pbox(3.4, .03, .55, '#f8f4ea', 'grain'); b.position.set(0, .048, i * 1.08); AV.add(b); }
const light = new THREE.Group(); { const p = L.pmesh(new THREE.CylinderGeometry(.07, .09, 3.6, 12), L.paint('#2a2f3a', 'metal')); p.position.y = 1.8; light.add(p); const b = L.rbox(.46, 1.2, .36, .08, '#2a2f3a', 'metal'); b.position.y = 3.6; light.add(b); [['#ff3b30', .36], ['#5a4a1a', 0], ['#1a4a2a', -.36]].forEach(([c, y], i) => { const l = new THREE.Mesh(new THREE.SphereGeometry(.15, 16, 12), i ? new THREE.MeshStandardMaterial({ color: c }) : new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); l.scale.z = .5; l.position.set(0, 3.6 + y, .18); light.add(l); }); light.position.set(2.1, .02, -3.4); CI.add(light); }
const cars = ['#e8453c', '#ffd23f', '#3a7fd8', '#ffffff', '#3ad1a0'].map((c, i) => { const m = X.makeCar(c, i === 1 ? { roof: '#1a1a1a' } : {}); AV.add(m); return m; });
const drive = (i, z, x, dir) => { const c = cars[i]; c.visible = true; c.position.set(-z, .03, x); c.rotation.y = dir > 0 ? -Math.PI / 2 : Math.PI / 2; }; // z, x in world axes; dir>0 comes towards the camera
// ---------- black void ----------
const VO = new THREE.Group(); { const f = L.pmesh(new THREE.CircleGeometry(30, 48), L.paint('#1a2460', 'grain'), false); f.rotation.x = -Math.PI / 2; f.visible = false; VO.add(f); }

// ---------- cast ----------
const LK = castLooks('invisible2', [{ g: 'm', hat: 0, outfit: false, style: 'spiky' }, { g: 'm', hat: 1, outfit: 'jersey', age: 'kid' }, { g: 'f', hat: 0, outfit: 'apron', style: 'ponytail' }, { g: 'f', hat: 0, outfit: 'suit' }, { g: 'm', hat: 1, outfit: 'hoodie' }, { g: 'f', hat: 1, outfit: 'overalls' }, { g: 'm', age: 'old', hat: 1, outfit: 'suit' }, { g: 'm', hat: 0, outfit: 'tee' }]);
const yo = new Toon({ shirt: '#e8453c', pants: '#e8453c', ...LK[0], seed: 51 });
const her = new Toon({ shirt: '#3ad1a0', pants: '#2a3a6a', ...LK[1], build: 'kid', h: 1.25, seed: 52 });
const mama = new Toon({ shirt: '#8a3ad8', pants: '#3a3a5a', ...LK[2], outfitColor: '#ffe8b0', h: 1.7, seed: 53 });
const a1 = new Toon({ shirt: '#f4f1ea', pants: '#2a2f4a', ...LK[3], h: 1.72, seed: 54 }), a2 = new Toon({ shirt: '#ff8a3a', pants: '#2a2f3a', ...LK[4], h: 1.84, seed: 55 }), a3 = new Toon({ shirt: '#ff5a9a', pants: '#3a5aa8', ...LK[5], h: 1.68, seed: 56 }), a4 = new Toon({ shirt: '#c8d8e8', pants: '#4a4a54', ...LK[6], h: 1.7, seed: 57 }), a5 = new Toon({ shirt: '#ffd23f', pants: '#2a4a3a', ...LK[7], h: 1.8, seed: 58 });
const cast = [yo, her, mama, a1, a2, a3, a4, a5], bl = E.blinkAt;
const G = (t, o) => SI.ghost(yo, t, o);

const ENV = {
  cuarto: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff0d8', hemiGround: '#6a4a40', hemiI: 1.0, sunI: 1.7, sunColor: '#ffe0a0', sunDir: [-.5, .9, .9], exposure: 1.02, tint: '#fff8ec' },
  noche: { skyTop: '#112', skyBot: '#112', fog: null, hemiSky: '#8a90ff', hemiGround: '#241a3a', hemiI: .6, sunI: .5, sunColor: '#a8b0ff', sunDir: [-.5, .9, .9], exposure: 1.0, tint: '#d4d4ff' },
  cine: { skyTop: '#0a0410', skyBot: '#0a0410', fog: null, hemiSky: '#c8b0ff', hemiGround: '#2a0a1a', hemiI: .65, sunI: 1.3, sunColor: '#e8f0ff', sunDir: [0, .5, 1], exposure: 1.05, tint: '#f4ecff' },
  calle: { ...CT.env, hemiI: 1.75, sunI: 2.2, sunDir: [-.7, .8, .9], exposure: 1.0, day: true },
  frio: { ...CT.env, skyTop: '#2a3a7a', skyBot: '#9aa8c8', fog: ['#8a98b8', 40, 200], hemiSky: '#a0b0e0', hemiGround: '#4a5488', hemiI: 1.3, sunI: 1.0, sunColor: '#c8d4ff', sunDir: [-.5, 1, .8], exposure: .98, tint: '#dce4ff' },
  negro: { skyTop: '#070b28', skyBot: '#0e1644', fog: null, hemiSky: '#6a7aff', hemiGround: '#101440', hemiI: .8, sunI: .5, sunColor: '#8a90ff', sunDir: [.3, 1, .6], exposure: 1.0, tint: '#ffffff' },
  sol: { ...CT.env, hemiI: 1.6, skyTop: '#3a5ac8', skyBot: '#ffd8a8', fog: ['#ffd8b0', 50, 220], sunI: 2.2, sunColor: '#ffd090', sunDir: [-.8, .7, .6], exposure: 1.02, tint: '#fff0dc' },
};
const R = SI.rig({ cast, ENV, reset: () => { cars.forEach(c => { c.visible = false; }); light.visible = true; pop.visible = false; sheet.visible = false; } }), { S, only, cam } = R;
const label = (s, x, y, size, t0, t, col = '#2a4a9a', fg) => F.pill(s, x, y, size, col, t0, t, fg);
// light beams crossing the frame; `stop` 0..1 where they die (1 = they go right through)
const beams = (t, t0, ys, o = {}) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; const k = clamp((t - t0) / .4); ys.forEach((y, i) => { const x1 = lerp(-40, (o.stop ?? 1) * (W + 80), k); for (const [w, c] of [[46, 'rgba(255,190,50,.16)'], [22, 'rgba(255,205,80,.35)'], [8, '#fff2b0']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(-40, y - 60); ctx.lineTo(x1, y - 60 + (x1 + 40) * .1); ctx.stroke(); } for (let j = 0; j < 4; j++) { const u = (t * .9 + j / 4 + i * .13) % 1, px = u * (W + 80) - 40; if (px > x1) continue; ctx.beginPath(); ctx.arc(px, y - 60 + (px + 40) * .1, 13, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill(); } }); ctx.restore(); };

// ===================== SHOTS =====================
// 0a — hook: in front of the mirror, you dissolve: only the pyjama stays
const tMan = T(0, 'mañana'), tDes = T(0, 'despertaras'), tInv = T(0, 'invisible');
const gone = (t) => ss(tDes - .1, tDes + .45, t);
S(0, tInv - .1, 'CU', 'cuarto', (t) => {
  only(CU, yo); const k = gone(t); yo.set(-.45, 0, -1.2); yo.draw({ face: k > .1 ? 'terror' : 'yawn', facing: 1, armL: k > .1 ? [95, 60] : [165, -30], armR: k > .1 ? [-95, -60] : [-165, 30], t }); if (k > 0 && (k >= 1 || Math.sin(t * 60) > 1 - 2.4 * k)) G(t, { a: lerp(1, .7, k), clothes: true });
  const q = easeOut(0, tInv, t); cam(v3(-.2, 1.6, lerp(3.6, 3.0, q)), v3(-.45, 1.5, -1.2), 46, shake(t, tDes, .5, .5)); R.lens = { focus: 3.6, blur: 7 };
  R.fx = (t) => { if (k > 0 && k < 1) for (let i = 0; i < 14; i++) { E.srand(i + 3); F.spark(W / 2 + E.rr(-260, 260), 640 + E.rr(-300, 420), E.rr(24, 60), 1 - k, '#8af0ff'); } };
});
// 0b — "invisible?": the empty pyjama waves at the mirror; there's nobody inside
S(tInv - .1, CUT(1), 'CU', 'cuarto', (t) => {
  only(CU, yo); yo.set(-.5, 0, -1.6); yo.draw({ face: 'awe', facing: 1, armL: [140 + Math.sin(t * 14) * 20, 10], armR: [-60, -60], t }); G(t, { a: .95, clothes: true });
  const q = easeOut(tInv, CUT(1), t); cam(v3(.5, 1.5, lerp(1.7, 1.3, q)), v3(-.5, 1.5, -1.6), 48); R.lens = { focus: 2.5, blur: 8 };
  R.fx = (t) => { TK.sticker('?', 250, 300, 220, '#5ad8ff', tInv, t, -.15); TK.sticker('?', 850, 380, 160, '#ffd23f', tInv + .15, t, .15); };
});
// 1a — "Primer minuto:" jumping on the bed
const tMej = T(1, 'mejor'), tVid = T(1, 'vida!');
S(CUT(1), tMej - .15, 'CU', 'cuarto', (t) => {
  only(CU, yo); const j = Math.abs(Math.sin((t - CUT(1)) * 6)); yo.set(1.45, .6 + j * .55, -.8); yo.draw({ face: 'happy', facing: 1, armL: [160, 10], armR: [-160, -10], legL: [30 * j, -40 * j], legR: [-30 * j, 40 * j], mouthOpen: .6, t }); G(t, { a: .7, clothes: true });
  cam(v3(1.0, 1.9, 3.7), v3(1.4, 1.9, -.8), 48); R.lens = { focus: 4.5, blur: 5 }; R.fx = (t) => Q.timeCard('MINUTO 1', CUT(1) + .05, t, { y: 270 });
});
// 1b — "¡el mejor día de tu vida!" dancing through the avenue with confetti, nobody notices
S(tMej - .15, CUT(2), 'CI', 'calle', (t) => {
  only(CI, yo, a1, a2); const b = Math.sin(t * 9); yo.set(0, .02 + Math.abs(b) * .22, 1.2); yo.draw({ face: 'happy', facing: b > 0 ? 1 : -1, armL: [150 + b * 20, 10], armR: [-150 + b * 20, -10], legL: [b * 26, -20], legR: [-b * 26, 20], lean: b * 8, mouthOpen: .6, t }); G(t, { a: .85 }); a1.set(-1.1, .02, -1.6); a1.draw({ face: 'neutral', facing: 1, ...E.walkPose(t, 1), t }); a2.set(1.15, .02, -2); a2.draw({ face: 'smile', facing: -1, ...E.walkPose(t + .3, 1), t });
  cam(v3(.2, 1.5, 5.8), v3(0, 1.6, 1.2), 50); R.lens = { focus: 4.6, blur: 6 };
  R.fx = (t) => { ctx.save(); for (let i = 0; i < 46; i++) { E.srand(i * 7 + 2); const x = E.rr(0, W) + Math.sin(t * 4 + i) * 30, y = (E.rr(-H, H * .6) + (t - tMej) * E.rr(500, 900) + 500) % H; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 6 + i); ctx.fillStyle = ['#ff5a7a', '#ffd23f', '#5ad8ff', '#5dff9a'][i % 4]; ctx.fillRect(-13, -7, 26, 14); ctx.restore(); } ctx.restore(); E.bigText('¡EL MEJOR DÍA!', W / 2, 240, 116, { color: '#ffd23f', stroke: INK, rot: -.04, scale: backOut(tMej, tMej + .2, t) * (1 + .03 * Math.sin(t * 12)) }); };
});
// 2 — "Entras gratis al cine," popcorn floating between two spectators
const tCin = T(2, 'cine');
S(CUT(2), CUT(3), 'CN', 'cine', (t) => {
  only(CN, yo, a3, a4, a5); a5.set(-.98, .3, -1.02); a5.draw({ face: t > tCin - .2 ? 'shock' : 'content', facing: 1, look: [.7, .3], legL: [80, -70], legR: [70, -70], armL: [30, 40], t }); a3.set(.98, .3, -1.02); a3.draw({ face: t > tCin - .2 ? 'terror' : 'smile', facing: -1, look: [.7, .3], legL: [80, -70], legR: [70, -70], armL: [30, 40], t }); a4.set(0, .95, -2.8); a4.draw({ face: 'smile', facing: 1, look: [0, .2], t });
  yo.set(0, .32, -.98); yo.draw({ face: 'blissful', facing: 1, armL: [60, 70], armR: [-20, -70], t }); G(t, { a: .8 }); pop.visible = true; pop.position.set(.1, 1.3 + .05 * Math.sin(t * 5), -.45); pop.rotation.z = .12 * Math.sin(t * 4);
  const q = easeOut(CUT(2), CUT(3), t); cam(v3(.1, 1.7, lerp(3.6, 3.0, q)), v3(0, 1.55, -1), 48); R.lens = { focus: 4.3, blur: 6 };
  R.fx = (t) => { X.rays(t, .5, W / 2, -60, '210,225,255'); label('ENTRADA: $0', W / 2, 250, 84, CUT(2) + .25, t, '#12a05a'); const [hx, hy] = TK.toScreen(.1, 1.62, -.45); for (let i = 0; i < 5; i++) { const u = (t * 1.6 + i / 5) % 1; ctx.beginPath(); ctx.arc(hx - 10 + (i - 2) * 9 * (1 - u), hy - u * 130, 15, 0, 7); ctx.fillStyle = '#fff3c0'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); } };
});
// 3 — "asustas a tu hermano": a bedsheet ghost swoops at him
const tHer = T(3, 'hermano');
S(CUT(3), CUT(4), 'BR', 'noche', (t) => {
  only(BR, her); sheet.visible = true; const k = backOut(CUT(3) + .15, CUT(3) + .55, t); sheet.scale.setScalar(.86); sheet.position.set(lerp(-1.7, -.5, k), .3 + .12 * Math.sin(t * 7), .8); sheet.rotation.y = .5; sheet.rotation.z = Math.sin(t * 9) * .1; her.set(.56, Math.abs(Math.sin(t * 16)) * .12, 1.0); her.draw({ face: k > .4 ? 'scream' : 'content', facing: 1, look: [-.8, 0], armL: [160, 10], armR: [-160, -10], mouthOpen: .9, sticker: 'exclaim', stickerK: 1.2, t });
  cam(v3(.1, 1.3, 5.6), v3(0, 1.15, .9), 46, shake(t, CUT(3) + .3, .6, .6)); R.lens = { focus: 3.9, blur: 6 }; R.fx = (t) => X.speech('¡BUUU!', 320, 330, 110, CUT(3) + .3, t, { tail: -.3 });
});
// 4 — "y nadie sabe que fuiste tú." mum blames the brother; you giggle beside them
const tFui = T(4, 'fuiste');
S(CUT(4), CUT(5), 'BR', 'cuarto', (t) => {
  only(BR, her, mama, yo); mama.set(-.62, 0, .8); mama.draw({ face: 'stern', facing: 1, armL: [85 + Math.sin(t * 14) * 8, 0], armR: [-40, 100], mouthOpen: SI.talk(t, CUT(4), tFui), t }); her.set(.08, 0, 1.1); her.draw({ face: 'sad', facing: 1, look: [-.8, -.3], armL: [120, 30], armR: [-120, -30], sticker: 'tear', stickerK: 1, t }); const b = Math.abs(Math.sin(t * 10)); yo.set(.72, 0, .7); yo.draw({ face: 'evil', facing: -1, armL: [40, 105], squash: b * .05, t }); G(t, { a: .85 });
  const q = easeOut(CUT(4), CUT(5), t); cam(v3(lerp(-.2, .2, q), 1.5, 5.7), v3(.03, 1.45, .8), 47); R.lens = { focus: 4.9, blur: 6 };
  R.fx = (t) => { X.speech('¿FUISTE TÚ?', 330, 260, 78, CUT(4) + .1, t); if (t > tFui - .1) { const [x, y] = Q.headTop(yo, .05); E.bigText('JI JI', Math.min(x, 900), y - 60, 84, { color: '#8af0ff', stroke: INK, rot: .1, scale: backOut(tFui - .1, tFui + .1, t) }); } };
});
// 5 — "Pero hay un problema del que nadie te habla." everything stops, the light drops
const tPro = T(5, 'problema'), tNad = T(5, 'nadie');
S(CUT(5), tNad - .1, 'BR', 'noche', (t) => {
  only(BR, yo); yo.set(0, 0, -.4); yo.draw({ face: t > tPro ? 'worried' : 'grin', facing: 1, armL: [20, 10], armR: [-20, -10], t }); G(t, { a: .85 });
  const q = easeOut(CUT(5), tNad, t); cam(v3(0, 1.6, lerp(3.2, 2.5, q)), v3(0, 1.62, -.4), 46, shake(t, tPro, .8, .4)); R.lens = { focus: 3.2, blur: 8 };
  R.fx = (t) => { SI.dim(.25 * q); label('¡PROBLEMA!', W / 2, 260, 112, tPro - .05, t, '#e0261c'); };
});
S(tNad - .1, CUT(6), 'CI', 'frio', (t) => { // people whispering "shh" around you
  only(CI, yo, a1, a2); yo.set(0, .02, .4); yo.draw({ face: 'suspicious', facing: Math.sin(t * 4) > 0 ? 1 : -1, armL: [130, 30], armR: [-130, -30], t }); G(t, { a: .9 }); a1.set(-.85, .02, -.5); a1.draw({ face: 'smug', facing: 1, armL: [120, 55], t }); a2.set(.88, .02, -.6); a2.draw({ face: 'suspicious', facing: -1, armL: [120, 55], t });
  cam(v3(0, 1.55, 4.8), v3(0, 1.6, 0), 47); R.lens = { focus: 4.6, blur: 7 }; R.fx = (t) => { X.speech('SHHH…', 280, 300, 80, tNad, t); TK.sticker('?', 760, 320, 190, '#8af0ff', tNad + .2, t, .1); };
});
// 6 — "Para ver, tus ojos necesitan atrapar la luz."
const tOjo = T(6, 'ojos'), tAtr = T(6, 'atrapar'), tLuz = T(6, 'luz');
S(CUT(6), tOjo + .15, 'CU', 'cuarto', (t) => {
  only(CU, a5); a5.set(-.4, 0, -.9); a5.draw({ face: 'awe', facing: 1, look: [.3, -.2], armL: [20, 10], blink: bl(t, 1), t }); const q = easeOut(CUT(6), tOjo, t); cam(v3(-.2, 1.6, lerp(1.8, 1.0, q)), v3(-.4, 1.52, -.9), 44); R.lens = { focus: 2.2, blur: 9 };
  R.fx = (t) => { X.rays(t, .9, 980, -40, '255,225,140'); };
});
S(tOjo + .15, CUT(7), 'VO', 'negro', (t) => {
  only(VO); cam(v3(0, 1.6, 4), v3(0, 1.6, 0), 45); R.fx = (t) => { const gr = ctx.createRadialGradient(W / 2, 640, 100, W / 2, 640, 1300); gr.addColorStop(0, '#2a4aa8'); gr.addColorStop(1, '#0c1030'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 30; i++) { E.srand(i * 3 + 1); ctx.fillStyle = `rgba(255,240,180,${.12 + .12 * Math.sin(t * 3 + i)})`; ctx.beginPath(); ctx.arc((E.rr(0, W) + t * 60) % W, E.rr(0, H), E.rr(4, 14), 0, 7); ctx.fill(); }
    SI.eyeDiagram(W / 2 + 60, 650, 300, t, tAtr - .3, 'catch', backOut(tOjo + .1, tOjo + .35, t)); label('LUZ', 160, 380, 70, tOjo + .4, t, '#ffd23f', '#1a1020'); label('RETINA', 860, 300, 64, tAtr, t, '#e8506a'); if (t > tLuz - .1) { E.flash(.35 * (1 - ss(tLuz - .1, tLuz + .25, t)), '255,220,120'); label('¡TE DEJA VER!', W / 2, 1450, 92, tLuz - .08, t, '#12a05a'); } };
});
// 7 — "Y si eres totalmente invisible, la luz te atraviesa por completo."
const tTot = T(7, 'totalmente'), tAtv = T(7, 'atraviesa'), tCom = T(7, 'completo');
S(CUT(7), T(7, 'la') - .1, 'CI', 'sol', (t) => {
  only(CI, yo, a3); a3.set(-.75, .02, -.6); a3.draw({ face: 'neutral', facing: 1, blink: bl(t, 2), t }); const k = ss(tTot, tTot + .6, t); yo.set(.35, .02, .2); yo.draw({ face: 'smug', facing: 1, armL: [130, 45], t }); G(t, { a: lerp(1, .5, k) }); const q = easeOut(CUT(7), T(7, 'la'), t); cam(v3(lerp(-.6, .2, q), 1.5, 4.8), v3(-.1, 1.58, -.1), 47); R.lens = { focus: 4.7, blur: 7 };
  R.fx = (t) => { const p = Math.round(100 * k); label(`INVISIBLE ${p}%`, W / 2, 260, 88, tTot - .1, t, '#2a8ab8'); };
});
S(T(7, 'la') - .1, CUT(8), 'CI', 'sol', (t) => {
  only(CI, yo, a2); a2.set(-.6, .02, 0); a2.draw({ face: 'bored', facing: -1, armL: [150, -50], t }); yo.set(.42, .02, 0); yo.draw({ face: t > tCom ? 'scared' : 'neutral', facing: -1, armL: [60, 20], armR: [-60, -20], look: [0, .5], t }); G(t, { a: .7 });
  const q = easeOut(tAtv, CUT(8), t); cam(v3(0, 1.5, lerp(5.9, 5.3, q)), v3(0, 1.45, 0), 47); R.lens = { focus: 5.6, blur: 8 };
  R.fx = (t) => { SI.dim(.25, '30,16,50'); const [bx, by] = TK.toScreen(-.6, 1.2, 0); beams(t, tAtv - .25, [by - 250, by + 0, by + 200]); label('SE BLOQUEA', 290, 250, 58, tAtv, t, '#6a4a2a'); label('PASA DE LARGO', 770, 360, 58, tAtv + .3, t, '#2a8ab8'); };
});
// 8 — "También atraviesa tus ojos."
const tOj2 = T(8, 'ojos');
S(CUT(8), T(8, 'atraviesa') + .2, 'CI', 'frio', (t) => {
  only(CI, yo); yo.set(0, .02, 1); yo.draw({ face: 'scared', facing: 1, look: [.2, 0], armL: [150, -60], armR: [-150, 60], t }); G(t, { a: .95 }); const q = easeOut(CUT(8), tOj2, t); cam(v3(.1, 1.55, lerp(4, 3.3, q)), v3(0, 1.5, 1), 46); R.lens = { focus: 2.7, blur: 9 };
  R.fx = (t) => { SI.dim(.2, '10,10,50'); const [x, y] = Q.headTop(yo, 0); beams(t, CUT(8) + .1, [y + 190, y + 300]); };
});
S(T(8, 'atraviesa') + .2, CUT(9), 'VO', 'negro', (t) => {
  only(VO); cam(v3(0, 1.6, 4), v3(0, 1.6, 0), 45); R.fx = (t) => { const gr = ctx.createRadialGradient(W / 2, 640, 100, W / 2, 640, 1300); gr.addColorStop(0, '#5a2a8a'); gr.addColorStop(1, '#10081e'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); SI.eyeDiagram(W / 2, 650, 300, t, T(8, 'atraviesa') + .2, 'pass', 1); label('NO ATRAPA NADA', W / 2, 250, 88, tOj2 - .05, t, '#e0261c'); };
});
// 9 — "¿Resultado?" a beat: you shrug, the vignette closes
S(CUT(9), CUT(10), 'CI', 'frio', (t) => {
  only(CI, yo); yo.set(0, .02, 1); yo.draw({ face: 'worried', facing: 1, armL: [70, 70], armR: [-70, -70], t }); G(t, { a: .95 }); const q = easeOut(CUT(9), CUT(10), t); cam(v3(0, 1.55, lerp(4.4, 3.6, q)), v3(0, 1.55, 1), 46); R.lens = { focus: 3, blur: 8 };
  R.fx = (t) => { const r = lerp(1500, 330, q), gr = ctx.createRadialGradient(W / 2, 760, r * .6, W / 2, 760, r); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.97)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); TK.sticker('?', W / 2, 270, 220, '#ffd23f', CUT(9) + .1, t); };
});
// 10 — "Oscuridad total." black, then just his outline, arms out
const tTo2 = T(10, 'total');
S(CUT(10), CUT(11), 'VO', 'negro', (t) => {
  only(VO, yo); yo.set(0, 0, 0); yo.draw({ face: 'scared', facing: 1, armL: [62 + Math.sin(t * 5) * 14, 50], armR: [-62 + Math.sin(t * 5) * 14, -50], t }); G(t, { a: .75 * ss(CUT(10) + .35, CUT(10) + .8, t) }); const q = easeOut(CUT(10), CUT(11), t); cam(v3(0, 1.6, lerp(3.8, 4.6, q)), v3(0, 1.6, 0), 47); R.lens = { focus: 4, blur: 2 };
  R.fx = (t) => { TK.blackout(1 - ss(CUT(10) + .25, CUT(10) + .7, t)); };
});
// 11 — "¡Estás ciego!"
const tCie = T(11, 'ciego');
S(CUT(11), CUT(12), 'VO', 'negro', (t) => {
  only(VO, yo); yo.set(0, 0, 0); yo.draw({ face: 'scream', facing: 1, armL: [150, -60], armR: [-150, 60], mouthOpen: .9, sticker: 'exclaim', stickerK: 1.2, t }); G(t, { a: .95 }); cam(v3(0, 1.6, 2.9), v3(0, 1.6, 0), 46, shake(t, tCie, 1, .5)); R.lens = { focus: 2.9, blur: 3 };
  R.fx = (t) => { ctx.save(); const k = backOut(tCie - .12, tCie + .1, t); if (k > 0) { ctx.translate(W / 2, 300); ctx.scale(k, k); ctx.lineWidth = 20; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-190, 0); ctx.quadraticCurveTo(0, -170, 190, 0); ctx.quadraticCurveTo(0, 170, -190, 0); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 66, 0, 7); ctx.fillStyle = '#2a8ad8'; ctx.fill(); ctx.stroke(); for (const [w, c] of [[52, INK], [30, '#ff3b30']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(-190, 130); ctx.lineTo(190, -130); ctx.stroke(); } } ctx.restore(); };
});
// 12 — "Intentas cruzar la calle," groping onto the crossing, red man lit
const tCal = T(12, 'calle');
S(CUT(12), CUT(13), 'CI', 'calle', (t) => {
  only(CI, yo, a4); a4.set(-.95, .02, -3.4); a4.draw({ face: 'bored', facing: 1, blink: bl(t, 4), t }); const z = lerp(-3.2, -1.6, ss(CUT(12), CUT(13), t)); yo.set(.05, .02, z); yo.draw({ face: 'worried', facing: 1, ...E.walkPose(t, .7), armL: [62 + Math.sin(t * 6) * 12, 45], armR: [-58 + Math.sin(t * 5) * 14, -45], t }); G(t, { a: .95 }); drive(2, -46 + (t - CUT(12)) * 12, 1.7, 1); drive(0, -34 + (t - CUT(12)) * 8, -1.9, 1);
  cam(v3(.5, 1.6, 3.2), v3(.15, 1.6, -2.4), 48); R.lens = { focus: 5.2, blur: 6 };
});
// 13 — "pero ningún carro frena, porque nadie te ve." cars whip past both sides
const tFre = T(13, 'frena,'), tPor = T(13, 'porque');
S(CUT(13), tPor - .1, 'CI', 'calle', (t) => {
  only(CI, yo); const u = t - CUT(13); yo.set(0, .02, 0); yo.draw({ face: 'terror', facing: Math.sin(t * 9) > 0 ? 1 : -1, armL: [120, 30], armR: [-120, -30], lean: Math.sin(t * 9) * 8, sticker: 'sweat', stickerK: 1.2, t }); G(t, { a: .98 });
  drive(0, -17 + u * 19, -1.75, 1); drive(1, -28 + u * 19, 1.75, 1); drive(3, -40 + u * 19, -1.75, 1); drive(4, -52 + u * 19, 1.75, 1);
  cam(v3(.2, 2.0, 6.2), v3(0, 1.5, 0), 48, shake(t, tFre - .5, .8, 1)); light.visible = false; R.lens = { focus: 6.6, blur: 5 }; R.fx = (t) => { F.wind(t, .7, Math.sin(t * 7) > 0 ? 1 : -1, 26); label('¡PIIII!', 760, 260, 96, tFre - .35, t, '#ffd23f', '#1a1020'); };
});
S(tPor - .1, CUT(14), 'CI', 'calle', (t) => { // from the pavement: to everyone else the crossing is empty
  only(CI, a1, a5, yo); a1.set(-.6, .02, .9); a1.draw({ back: true, facing: 1, t }); a5.set(.65, .02, .8); a5.draw({ back: true, facing: -1, headTilt: 6, t }); yo.set(.05, .02, -1.2); yo.draw({ face: 'crying', facing: 1, armL: [150, 10], armR: [-150, -10], legL: [10, 0], t }); const vis = .9 * (1 - ss(tPor + .15, T(13, 'nadie') + .2, t)); G(t, { a: Math.max(.0, vis) }); yo.shadow.visible = vis > .1; drive(2, -26 + (t - tPor) * 15, 1.9, 1); drive(4, -15 + (t - tPor) * 9, -1.9, 1); light.visible = false;
  cam(v3(0, 1.75, 5.2), v3(0, 1.6, -.4), 48); R.lens = { focus: 5, blur: 5 }; R.fx = (t) => { const k = T(13, 'nadie') - .05; label('¿QUIÉN?', W / 2, 270, 96, k, t, '#2a4a9a'); };
});
// 14 — "Gritas pidiendo ayuda": the bubble comes from thin air
const tAyu = T(14, 'ayuda');
S(CUT(14), CUT(15), 'CI', 'calle', (t) => {
  only(CI, yo, a3, a2); yo.set(0, .02, -.2); yo.draw({ face: 'scream', facing: 1, armL: [160, 10], armR: [-160, -10], mouthOpen: .9, t }); G(t, { a: .55 }); a3.set(-.95, .02, -.9); a3.draw({ face: 'shock', facing: 1, armL: [20, 10], t }); a2.set(.98, .02, -.9); a2.draw({ face: 'awe', facing: -1, t });
  cam(v3(0, 1.5, 4.7), v3(0, 1.55, -.3), 48, shake(t, tAyu, .5, .5)); R.lens = { focus: 4.8, blur: 7 }; R.fx = (t) => { const [x, y] = Q.headTop(yo, 0); Q.soundRings(x, y + 190, t, .8); X.speech('¡AYUDAAA!', W / 2, 300, 132, CUT(14) + .15, t, { tail: .1 }); };
});
// 15 — "y la gente sale corriendo de una voz sin cuerpo."
const tCor = T(15, 'corriendo'), tVoz = T(15, 'voz');
S(CUT(15), tCor + .35, 'CI', 'calle', (t) => {
  only(CI, a1, a2, a3, a4); const u = (t - CUT(15)); [[a1, -.3, 1.0, -1], [a2, .35, .8, 1], [a3, -.75, -.6, -1], [a4, .8, -.8, 1]].forEach(([c, x, z, f], i) => { c.set(x + f * u * .5, .02, z + u * .6); c.draw({ face: i % 2 ? 'terror' : 'scream', facing: f, ...E.runPose(t + i * .17, 1.8), armL: [160, 10], armR: [-160, -10], mouthOpen: .9, sticker: 'sweat', stickerK: 1.2, t }); });
  cam(v3(0, 1.5, 6.4), v3(0, 1.55, .4), 47, shake(t, CUT(15), .5, 1)); R.lens = { focus: 5.6, blur: 6 }; R.fx = (t) => X.speech('¡UN FANTASMA!', 420, 270, 84, CUT(15) + .15, t);
});
S(tCor + .35, CUT(16), 'CI', 'frio', (t) => { // the avenue empties around him; a lost shoe and a rolling hat's worth of silence
  only(CI, yo); yo.set(0, .02, .2); const sad = t > tVoz + .5; yo.draw({ face: sad ? 'sad' : 'worried', facing: 1, armL: sad ? [15, 5] : [110, 10], armR: sad ? [-15, -5] : [-110, -10], sticker: sad ? 'tear' : 'sweat', stickerK: 1.2, t }); G(t, { a: .9 }); const q = easeOut(tCor + .3, CUT(16), t); cam(v3(0, lerp(1.6, 2.2, q), lerp(4.3, 6.0, q)), v3(0, 1.55, .2), 47); R.lens = { focus: 5, blur: 5 };
  R.fx = (t) => { X.speech('¿HOLA?', 640, 330, 100, tVoz - .1, t, { tail: -.3 }); };
});
// 16 — "Querías que nadie pudiera verte." the crowd flows through you as if you were air
const tPud = T(16, 'pudiera');
S(CUT(16), CUT(17), 'CI', 'sol', (t) => {
  only(CI, yo, a1, a2, a3, a4, a5); const u = t - CUT(16); yo.set(0, .02, .3); yo.draw({ face: 'sad', facing: 1, armL: [12, 5], armR: [-12, -5], headTilt: 6, t }); G(t, { a: .95 }); [[a1, -1.25, -.7, 1], [a2, 1.3, -.9, -1], [a3, -1.9, -1.6, 1], [a4, 2.0, -1.5, -1], [a5, .2, -2.2, 1]].forEach(([c, x, z, f], i) => { c.set(x + f * u * .55, .02, z); c.draw({ face: ['smile', 'neutral', 'content', 'smile', 'happy'][i], facing: f, ...E.walkPose(t + i * .3, 1), t }); });
  const q = easeOut(CUT(16), CUT(17), t); cam(v3(0, 1.55, lerp(5.2, 4.6, q)), v3(0, 1.58, -.1), 47); R.lens = { focus: 4.6, blur: 7 };
});
// 17 — "Y ahora tú tampoco puedes ver a nadie." one by one they go dark
const tTam = T(17, 'tampoco'), tNa2 = T(17, 'nadie');
S(CUT(17), T(17, 'puedes') - .05, 'VO', 'negro', (t) => {
  only(VO, yo, a1, a2, mama, her); [[a1, -.75, -.9, 0], [a2, .7, -1.3, .2], [mama, -.1, -1.8, .4], [her, .1, -.4, .6]].forEach(([c, x, z, d], i) => { c.set(x, 0, z); c.draw({ face: 'smile', facing: 1, armL: [140 + Math.sin(t * 9 + i) * 15, 10], t }); c.sprite.material.opacity = 1 - ss(CUT(17) + .25 + d, CUT(17) + .5 + d, t); }); yo.group.visible = false;
  cam(v3(0, 1.55, 5.0), v3(0, 1.45, -.9), 47); R.lens = { focus: 4.6, blur: 4 };
});
S(T(17, 'puedes') - .05, CUT(18), 'VO', 'negro', (t) => {
  only(VO, yo); yo.set(0, 0, 0); yo.draw({ face: 'crying', facing: 1, armL: [62 + Math.sin(t * 4) * 12, 50], armR: [-12, -5], t }); G(t, { a: .9 }); const q = easeOut(T(17, 'puedes'), CUT(18), t); cam(v3(0, 1.6, lerp(3.2, 5.4, q)), v3(0, 1.6, 0), 47); R.lens = { focus: 4, blur: 2 };
});
// 18 — "¿Todavía elegirías este poder?" sunglasses and cap hang in the air; he asks you
const tEle = T(18, 'elegirías');
S(CUT(18), END, 'CI', 'calle', (t) => {
  only(CI, yo, her, mama); yo.set(0, .02, 0); yo.draw({ face: 'suspicious', facing: 1, look: [0, 0], armL: [55, 60], armR: [-40, -95], mouthOpen: SI.talk(t, CUT(18), T(18, 'poder?')), t }); G(t, { a: .95, clothes: true }); her.set(-.98, .02, -.8); her.draw({ face: 'suspicious', facing: 1, armL: [120, 55], t }); mama.set(.45, .02, -1.3); mama.draw({ face: 'think', facing: -1, armL: [140, -50], blink: bl(t, 3), t });
  const q = easeOut(CUT(18), END, t); cam(v3(0, 1.55, lerp(5.3, 4.8, q)), v3(0, 1.58, 0), 48); R.lens = { focus: 4.3, blur: 7 };
  R.fx = (t) => { F.pill('SÍ', 330, 1480, 100, '#1fa86a', tEle + .4, t); F.pill('NO', 750, 1480, 100, '#e0261c', tEle + .55, t); TK.sticker('?', W / 2, 280, 210, '#8af0ff', tEle - .1, t); TK.blackout(ss(END - .3, END, t)); };
});

R.run({ CU, BR, CN, CI, VO }, END, WD);
