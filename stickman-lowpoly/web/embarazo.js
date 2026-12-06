// ¿QUÉ PASA DENTRO DE UNA MAMÁ DURANTE EL EMBARAZO? — cartoon 3D, voz Álvaro, ~50 s, muy iluminado.
// Cuarto del bebé soleado (mamá con barriga), viaje al interior: la primera célula junto a un grano de sal,
// el embrión con su corazón que late, el feto junto a un limón, placenta + cordón con oxígeno y alimento,
// ondas de sonido, el corazón de la mamá (+50 %), el bebé que se gira cabeza abajo, hospital y nacimiento.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as SPK from './space.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.3, contrast: .3, split: .8, grain: .04, ca: 1.6 });
const { T, CUT, SEG, END, WD } = await K.timing('embarazo');

// =============== NURSERY (sunny) ===============
const R = TK.room({ wall: '#f6c9d4', wall2: '#ffd9e0', floor: '#e2b88a', blanket: '#ffd23f', bedFrame: '#f4f0e8', door: '#9fd4e8', lampI: 8 }); const RM = R.G;
R.bed.visible = false; R.desk.visible = false;
R.sky.userData.g && (() => { const { g, t } = R.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5ab8ff'); gr.addColorStop(1, '#dff2ff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff'; for (const [x, y, r] of [[70, 150, 30], [100, 140, 38], [135, 152, 28], [190, 80, 22], [214, 74, 28]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.fillStyle = '#fff3a0'; g.beginPath(); g.arc(200, 190, 26, 0, 7); g.fill(); t.needsUpdate = true; })();
// crib, mobile, rug, teddy, shelf with toys
const crib = new THREE.Group(); crib.position.set(2.6, 0, -1.6); RM.add(crib);
{ const wood = '#ffffff'; const base = L.rbox(2.2, .25, 1.2, .08, wood, 'wood'); base.position.y = .7; crib.add(base);
  const mat = L.rbox(2.0, .18, 1.0, .08, '#9fd8ff', 'grain'); mat.position.y = .9; crib.add(mat);
  for (const x of [-1.1, 1.1]) for (const z of [-.6, .6]) { const p = L.pmesh(new THREE.CylinderGeometry(.06, .06, 1.6, 12), L.paint(wood, 'wood')); p.position.set(x, .8, z); crib.add(p); }
  for (let i = 0; i < 11; i++) { const s = L.pmesh(new THREE.CylinderGeometry(.03, .03, .7, 8), L.paint(wood, 'wood')); s.position.set(-1 + i * .2, 1.25, .6); crib.add(s); }
  const rail = L.rbox(2.3, .08, .1, .03, wood, 'wood'); rail.position.set(0, 1.6, .6); crib.add(rail); }
const mobile = new THREE.Group(); mobile.position.set(2.6, 2.7, -1.6); RM.add(mobile);
{ const ring = L.pmesh(new THREE.TorusGeometry(.45, .03, 8, 32), L.paint('#f4f0e8', 'wood')); ring.rotation.x = Math.PI / 2; mobile.add(ring);
  ['#ff8a9a', '#ffd23f', '#7fd0ff', '#9fe08a'].forEach((c, i) => { const a = i * Math.PI / 2; const st = L.pmesh(new THREE.SphereGeometry(.14, 16, 12), L.paint(c, 'grain')); st.position.set(Math.cos(a) * .45, -.4, Math.sin(a) * .45); mobile.add(st); }); }
const rug = L.pmesh(new THREE.CylinderGeometry(2.4, 2.4, .04, 48), L.paint('#bfe6d8', 'grain', { scale: 1 }), false); rug.position.set(0, .02, 1.6); RM.add(rug);
const teddy = new THREE.Group(); teddy.position.set(-2.8, 0, -.6); RM.add(teddy);
{ const fur = L.paint('#c8864a', 'grain', { scale: 2 }); const b = L.pmesh(new THREE.SphereGeometry(.35, 20, 16), fur); b.scale.set(1, 1.1, .9); b.position.y = .38; teddy.add(b);
  const h = L.pmesh(new THREE.SphereGeometry(.26, 20, 16), fur); h.position.y = .9; teddy.add(h);
  for (const x of [-.18, .18]) { const e = L.pmesh(new THREE.SphereGeometry(.1, 12, 10), fur); e.position.set(x, 1.1, 0); teddy.add(e); }
  const sn = L.pmesh(new THREE.SphereGeometry(.1, 12, 10), L.paint('#f2d6b0', 'grain')); sn.position.set(0, .86, .22); teddy.add(sn); }
const shelf = L.rbox(2.2, .1, .5, .03, '#ffffff', 'wood'); shelf.position.set(-2.4, 2.4, -2.7); RM.add(shelf);
['#ff6a7a', '#3fa0e0', '#ffd23f', '#7fd07a'].forEach((c, i) => { const bk = L.rbox(.3, .3, .3, .06, c, 'grain'); bk.position.set(-3.2 + i * .5, 2.6, -2.7); bk.rotation.y = i * .3; RM.add(bk); });
const sunLt = new THREE.PointLight('#fff0d0', 14, 14, 1.4); sunLt.position.set(0, 3.6, 3.5); RM.add(sunLt);

// =============== HOSPITAL ===============
const HR = TK.room({ wall: '#bfe3f2', wall2: '#cfeaf5', floor: '#e8eef2', blanket: '#ffffff', bedFrame: '#c8ccd2', door: '#7fb8d0', lampI: 8 }); const HP = HR.G;
HR.desk.visible = false; HR.bed.position.set(2.5, 0, -1.2);
const monitor = new THREE.Group(); monitor.position.set(-2.6, 0, -2.0); HP.add(monitor);
{ const pole = L.pmesh(new THREE.CylinderGeometry(.04, .04, 2.2, 10), L.paint('#c8ccd2', 'metal', { metal: .5, rough: .3 })); pole.position.y = 1.1; monitor.add(pole);
  const box = L.rbox(1.0, .75, .25, .06, '#e8ecf0', 'plaster'); box.position.y = 2.1; monitor.add(box); }
const ecg = TK.board(400, 290, .9, null, { glow: true }); ecg.position.set(0, 2.1, .14); monitor.add(ecg);
const balloons = new THREE.Group(); balloons.position.set(-3.6, 0, -1.6); HP.add(balloons);
['#ff8aa8', '#7fc8ff', '#ffd23f'].forEach((c, i) => { const b = L.pmesh(new THREE.SphereGeometry(.32, 20, 16), L.paint(c, 'plaster', { rough: .35 })); b.scale.y = 1.15; b.position.set(i * .45 - .45, 2.6 + (i % 2) * .4, 0); balloons.add(b); });
const hospLt = new THREE.PointLight('#ffffff', 12, 14, 1.4); hospLt.position.set(0, 3.8, 3); HP.add(hospLt);

// =============== WOMB (warm, glowing) ===============
const WB = new THREE.Group();
const wall = L.pmesh(new THREE.SphereGeometry(9, 64, 48), L.paint('#f07a86', 'plaster', { scale: .35, side: THREE.BackSide, emissive: '#6a1424', ei: .55 }), false); wall.castShadow = false; WB.add(wall);
E.srand(21); for (let i = 0; i < 22; i++) { const b = L.pmesh(new THREE.SphereGeometry(E.rr(1, 2.4), 24, 16), L.paint(['#f48a92', '#e86a7a', '#ff9aa4'][i % 3], 'plaster', { emissive: '#5a1020', ei: .5 }), false); b.castShadow = false; const d = v3(E.rr(-1, 1), E.rr(-1, 1), E.rr(-1, .3)).normalize(); b.position.copy(d.multiplyScalar(9.2)); WB.add(b); }
const wombLt = new THREE.PointLight('#ffe2d0', 26, 16, 1.2); wombLt.position.set(1.5, 3, 5); WB.add(wombLt);
const rim = new THREE.PointLight('#ff7a8a', 18, 14, 1.2); rim.position.set(-3, -1, -3); WB.add(rim);
// placenta + umbilical cord
const placenta = L.pmesh(new THREE.SphereGeometry(1.6, 40, 24), L.paint('#b8303e', 'plaster', { scale: 1.2, emissive: '#4a0814', ei: .4, rough: .6 })); placenta.scale.set(.75, .75, .3); placenta.position.set(-2.6, 2.8, -3.2); placenta.lookAt(0, 0, 0); WB.add(placenta);
const cordCurve = new THREE.CatmullRomCurve3([v3(.05, .2, .38), v3(.7, -.2, .9), v3(1.1, .7, .2), v3(.3, 1.9, -1.0), v3(-1.3, 2.5, -2.0), v3(-2.2, 2.6, -2.8)]);
const cord = L.pmesh(new THREE.TubeGeometry(cordCurve, 120, .14, 16, false), L.paint('#ffb8c0', 'grain', { rough: .45, emissive: '#5a2030', ei: .25 })); WB.add(cord);
const parts = []; { E.srand(31); for (let i = 0; i < 10; i++) { const ox = i % 2 === 0; const m = new THREE.Mesh(new THREE.SphereGeometry(ox ? .16 : .14, 14, 12), new THREE.MeshBasicMaterial({ color: ox ? '#bff0ff' : '#ffe14a', toneMapped: false })); m.userData = { ph: i / 10, ox }; WB.add(m); parts.push(m); } }
// floating specks in the fluid
const specks = []; { E.srand(41); const m = new THREE.MeshBasicMaterial({ color: '#ffe8e0', transparent: true, opacity: .5, toneMapped: false }); for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(E.rr(.02, .05), 8, 6), m); s.userData = v3(E.rr(-4, 4), E.rr(-3, 4), E.rr(-3, 3)); WB.add(s); specks.push(s); } }

// --- the baby (smooth, curled) ---
const skin = L.paint('#f9c2b0', 'grain', { rough: .55, emissive: '#5a2418', ei: .18, scale: 1.5 });
function makeBaby() {
  const G = new THREE.Group(), P = new THREE.Group(); G.add(P);
  const head = L.pmesh(new THREE.SphereGeometry(.55, 40, 32), skin); head.position.set(0, .62, .05); P.add(head);
  for (const s of [-1, 1]) { const eye = new THREE.Mesh(new THREE.TorusGeometry(.075, .018, 6, 16, Math.PI), new THREE.MeshBasicMaterial({ color: INK })); eye.position.set(s * .2, .62, .58); eye.rotation.z = Math.PI; P.add(eye);
    const ear = L.pmesh(new THREE.SphereGeometry(.11, 16, 12), skin); ear.scale.set(.5, 1, .8); ear.position.set(s * .54, .6, 0); P.add(ear); }
  const nose = L.pmesh(new THREE.SphereGeometry(.06, 12, 10), skin); nose.position.set(0, .52, .58); P.add(nose);
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(.06, .015, 6, 12, Math.PI), new THREE.MeshBasicMaterial({ color: '#a8404a' })); mouth.position.set(0, .4, .55); mouth.rotation.z = Math.PI; P.add(mouth);
  const body = L.pmesh(new THREE.SphereGeometry(.5, 32, 24), skin); body.scale.set(.85, 1.05, .8); body.position.set(0, -.12, 0); body.rotation.x = .25; P.add(body);
  const limb = (r, len, x, y, z) => { const piv = new THREE.Group(); piv.position.set(x, y, z); const c = L.pmesh(new THREE.CapsuleGeometry(r, len, 8, 16), skin); c.position.y = -len / 2; piv.add(c); const end = L.pmesh(new THREE.SphereGeometry(r * 1.35, 14, 10), skin); end.position.y = -len - r * .6; piv.add(end); P.add(piv); return piv; };
  const armL = limb(.09, .32, .36, .14, .15), armR = limb(.09, .32, -.36, .14, .15);
  const legL = limb(.12, .4, .22, -.5, .1), legR = limb(.12, .4, -.22, -.5, .1);
  return { G, P, head, armL, armR, legL, legR, mouth };
}
const baby = makeBaby(); WB.add(baby.G);
function babyPose(t, o = {}) { const w = o.wiggle ?? 0;
  baby.armL.rotation.set(-2.2 + Math.sin(t * 5) * .35 * w, 0, .5 + Math.sin(t * 4.2) * .3 * w); baby.armR.rotation.set(-2.0 + Math.sin(t * 4.6 + 1) * .35 * w, 0, -.55 - Math.sin(t * 3.8) * .3 * w);
  baby.legL.rotation.set(-1.7 + Math.sin(t * 3.4 + 2) * .4 * w, 0, .25); baby.legR.rotation.set(-1.9 - Math.sin(t * 3.9) * .4 * w, 0, -.25);
  baby.P.rotation.set(.12, Math.sin(t * .8) * .12, Math.sin(t * .6) * .05); baby.G.position.y = o.y ?? .45 + Math.sin(t * 1.3) * .06; }
// --- embryo (5 weeks): curled C with a beating heart ---
const embryo = new THREE.Group(); WB.add(embryo);
const embSkin = L.paint('#ffb4b8', 'grain', { rough: .4, emissive: '#6a2028', ei: .3, scale: 2 });
{ const c = L.pmesh(new THREE.TorusGeometry(.42, .2, 20, 48, Math.PI * 1.35), embSkin); c.rotation.z = -.6; embryo.add(c);
  const hd = L.pmesh(new THREE.SphereGeometry(.34, 32, 24), embSkin); hd.position.set(.36, .26, .05); embryo.add(hd);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(.06, 12, 10), new THREE.MeshBasicMaterial({ color: '#3a1420' })); eye.position.set(.46, .32, .33); embryo.add(eye);
  for (const [x, y] of [[.05, -.3], [-.3, -.16]]) { const bud = L.pmesh(new THREE.SphereGeometry(.09, 12, 10), embSkin); bud.scale.set(1.6, .8, .8); bud.position.set(x, y, .18); embryo.add(bud); } }
const eHeart = new THREE.Mesh(new THREE.SphereGeometry(.13, 20, 16), new THREE.MeshBasicMaterial({ color: '#ff2a3a', toneMapped: false })); eHeart.position.set(.29, .09, .16); embryo.add(eHeart);
// --- lemon ---
const lemon = new THREE.Group(); WB.add(lemon);
{ const lm = L.paint('#ffd51a', 'grain', { rough: .5, scale: 3, emissive: '#4a3800', ei: .25 }); const b = L.pmesh(new THREE.SphereGeometry(.5, 32, 24), lm); b.scale.set(1.3, 1, 1); lemon.add(b);
  for (const s of [-1, 1]) { const tip = L.pmesh(new THREE.SphereGeometry(.14, 16, 12), lm); tip.scale.set(1.3, .8, .8); tip.position.x = s * .66; lemon.add(tip); }
  const leaf = L.pmesh(new THREE.SphereGeometry(.2, 16, 8), L.paint('#4fae3a', 'grain')); leaf.scale.set(1.4, .2, .6); leaf.position.set(.6, .3, 0); leaf.rotation.z = .5; lemon.add(leaf); }

// =============== MICRO (the first cell) ===============
const MC = new THREE.Group();
const cell = new THREE.Group(); MC.add(cell);
const memb = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshStandardMaterial({ color: '#ffd6e8', roughness: .2, transparent: true, opacity: .55, emissive: '#ff8ab8', emissiveIntensity: .35 })); cell.add(memb);
const nucleus = L.pmesh(new THREE.SphereGeometry(.38, 32, 24), L.paint('#c8407a', 'grain', { emissive: '#5a0a30', ei: .5, rough: .4 })); nucleus.position.set(.15, .1, .2); cell.add(nucleus);
const halo = new THREE.Mesh(new THREE.SphereGeometry(1.12, 32, 24), new THREE.MeshBasicMaterial({ color: '#ffd0e8', transparent: true, opacity: .15, depthWrite: false, toneMapped: false })); cell.add(halo);
const salt = new THREE.Group(); MC.add(salt);
{ const m = L.paint('#ffffff', 'plaster', { rough: .3, scale: 3, emissive: '#405060', ei: .2 }); const c = L.rbox(2.4, 2.4, 2.4, .12, '#f4f8ff', 'plaster', { rough: .3, scale: 3 }); salt.add(c); c.rotation.set(.5, .7, .2); }
const microLt = new THREE.PointLight('#ffffff', 30, 20, 1.2); microLt.position.set(2, 3, 6); MC.add(microLt);

// =============== cast ===============
const mom = new Toon({ shirt: '#ff7aa2', pants: '#3a4a7a', hair: { color: '#5a2e1a', style: 'bun' }, pattern: 'vstripes', patternColor: '#ffb0c8', seed: 9 });
const dad = new Toon({ shirt: '#3fa0e0', pants: '#2e3c54', hair: { color: '#2a1a12', style: 'side' }, beard: '#2a1a12', seed: 14 });
const doc = new Toon({ shirt: '#f4f4f4', pants: '#4a8ac0', collar: '#7fd0c0', glasses: true, hair: { color: '#8a5a2e', style: 'bowl' }, seed: 4 });
const cast = [mom, dad, doc];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
// pregnant belly (drawn on the torso card, protruding toward the facing side)
const belly = (k, col = '#ff7aa2') => (g, b) => { if (k <= 0) return; const { cx, tTop, tBot, Ta } = b; const h = tBot - tTop;
  const bx = cx + Ta * (.35 + .4 * k), by = tTop + h * .68, rx = Ta * (.35 + .45 * k), ry = h * (.22 + .2 * k);
  g.save(); g.beginPath(); g.ellipse(bx, by, rx, ry, -.15, 0, 7); g.fillStyle = col; g.fill();
  g.beginPath(); g.ellipse(bx - rx * .25, by - ry * .3, rx * .45, ry * .35, -.4, 0, 7); g.fillStyle = 'rgba(255,255,255,.25)'; g.fill();
  g.beginPath(); g.ellipse(bx, by, rx, ry, -.15, -1.75, 1.75); g.lineWidth = 10; g.strokeStyle = INK; g.lineCap = 'round'; g.stroke(); g.restore(); };
// swaddled newborn in the arms (drawn on the card at the facing hand)
const holdBaby = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x - 40, y - 30); g.rotate(-.25);
  g.beginPath(); g.ellipse(0, 0, 78, 46, 0, 0, 7); g.fillStyle = '#ffe9a8'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(62, -22, 38, 0, 7); g.fillStyle = '#ffd8c8'; g.fill(); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.arc(56, -22, 7, 0, Math.PI); g.stroke(); g.beginPath(); g.arc(76, -22, 7, 0, Math.PI); g.stroke();
  g.beginPath(); g.arc(66, -6, 6, 0, Math.PI); g.stroke(); g.restore(); };

// =============== environments ===============
const ENV = {
  room: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff4ea', hemiGround: '#c8a090', hemiI: 1.7, sunI: 2.4, sunColor: '#fff0d8', sunDir: [.5, .9, .9], exposure: 1.12, tint: '#fffaf4' },
  hosp: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#f4fbff', hemiGround: '#a8b8c0', hemiI: 1.7, sunI: 2.2, sunColor: '#ffffff', sunDir: [.4, .9, .9], exposure: 1.12, tint: '#ffffff' },
  womb: { skyTop: '#400810', skyBot: '#801828', fog: ['#e86878', 7, 24], hemiSky: '#ffd8d0', hemiGround: '#a03848', hemiI: 1.6, sunI: 1.4, sunColor: '#ffe6d8', sunDir: [.4, .8, .9], exposure: 1.15, tint: '#ffece8' },
  micro: { skyTop: '#5a2a8a', skyBot: '#ff9ab8', skyMid: .3, fog: null, hemiSky: '#ffe8f4', hemiGround: '#8a5aa8', hemiI: 1.6, sunI: 2.2, sunColor: '#ffffff', sunDir: [.5, .8, .9], exposure: 1.1, tint: '#ffffff' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const SUNC = { RM: v3(0, 0, 1), HP: v3(0, 0, 1), WB: v3(0, 0, 0), MC: v3(0, 0, 0) };

// ---------- 2D helpers ----------
function badge(n, x, y, t0, t, col = '#ffd23f') { if (t < t0) return; const k = backOut(t0, t0 + .25, t); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); ctx.roundRect(-190, -62, 380, 124, 62); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); E.bigText(n, x, y + 4, 70 * k, { color: INK, stroke: '#fff', strokeW: 8, shadow: false }); }
function heartPath(x, y, s) { ctx.beginPath(); ctx.moveTo(x, y + s * .35); ctx.bezierCurveTo(x - s * 1.1, y - s * .35, x - s * .55, y - s * 1.05, x, y - s * .45); ctx.bezierCurveTo(x + s * .55, y - s * 1.05, x + s * 1.1, y - s * .35, x, y + s * .35); ctx.closePath(); }
function heart(x, y, s, a = 1, col = '#ff3a5a') { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; heartPath(x, y + s * .3, s); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = s * .09; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x - s * .42, y - s * .25, s * .16, s * .1, -.6, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill(); ctx.restore(); }
const beat = (t, t0) => { const p = ((t - t0) % .8) / .8; return 1 + .22 * Math.exp(-p * 14) + .12 * Math.exp(-Math.max(0, p - .18) * 14) * (p > .18 ? 1 : 0); };
function ecgLine(x0, y, w, t, t0, a = 1, col = '#ff3a5a') { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = 10; ctx.strokeStyle = col; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.shadowColor = col; ctx.shadowBlur = 18; ctx.beginPath();
  const reveal = clamp((t - t0) / 1.2); for (let i = 0; i <= 120 * reveal; i++) { const u = i / 120, x = x0 + u * w; const ph = (u * 3 + t * .4) % 1; let dy = 0; if (ph > .42 && ph < .46) dy = -90 * Math.sin((ph - .42) / .04 * Math.PI); else if (ph > .46 && ph < .5) dy = 40 * Math.sin((ph - .46) / .04 * Math.PI); i ? ctx.lineTo(x, y + dy) : ctx.moveTo(x, y + dy); } ctx.stroke(); ctx.restore(); }
function glow(x, y, r, col, a) { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', String(a))); g.addColorStop(1, col.replace('A', '0')); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); }
function notes(x, y, t, t0, a = 1) { if (t < t0 || a <= 0) return; ctx.save(); for (let i = 0; i < 6; i++) { const s0 = t0 + i * .35; if (t < s0) continue; const k = ((t - s0) * .55) % 1; const nx = x + Math.sin(k * 6 + i) * 40 + k * 150 * (i % 2 ? 1 : .6), ny = y - k * 260;
  ctx.globalAlpha = a * (1 - k) * Math.min(1, k * 6); ctx.fillStyle = ['#ff5a8a', '#3fa0e0', '#ffb020'][i % 3]; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(nx, ny, 22, 16, -.4, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(nx + 19, ny - 6); ctx.lineTo(nx + 19, ny - 70); ctx.lineTo(nx + 46, ny - 56); ctx.lineWidth = 7; ctx.stroke(); } ctx.restore(); }
function rings(x, y, t, t0, col = '#ffffff', a = 1, sp = 1) { if (t < t0) return; ctx.save(); for (let i = 0; i < 4; i++) { const k = ((t - t0) * .9 * sp + i / 4) % 1; ctx.globalAlpha = a * (1 - k) * .9; ctx.lineWidth = 10 - k * 6; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(x, y, 40 + k * 220, -1, 1); ctx.stroke(); } ctx.restore(); }
function calendar(x, y, n, s = 1, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.roundRect(-150, -150, 300, 300, 26); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-150, -150, 300, 84, [26, 26, 0, 0]); ctx.fillStyle = '#ff4a6a'; ctx.fill(); ctx.stroke(); ctx.restore();
  E.bigText('SEMANA', x, y - 108 * s, 40 * s, { color: '#fff', alpha: a, shadow: false, strokeW: 6 }); E.bigText(String(n), x, y + 40 * s, 140 * s, { color: INK, stroke: '#fff', strokeW: 6, alpha: a, shadow: false }); }
function sparkles(t, x, y, w, h, a = 1, seed = 3) { if (a <= 0) return; ctx.save(); for (let i = 0; i < 14; i++) { E.srand(i * 17 + seed); const px = x + E.rr(-w, w), py = y + E.rr(-h, h), ph = E.rr(0, 6), s = E.rr(14, 30) * (.5 + .5 * Math.sin(t * 4 + ph));
  ctx.globalAlpha = a * clamp(.4 + .6 * Math.sin(t * 4 + ph)); ctx.fillStyle = ['#fff6b0', '#ffffff', '#ffd0e0'][i % 3]; ctx.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? s * .3 : s; const an = k * Math.PI / 4; k ? ctx.lineTo(px + Math.cos(an) * r, py + Math.sin(an) * r) : ctx.moveTo(px + r, py); } ctx.fill(); } ctx.restore(); }
function bokeh(t, a = 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { E.srand(i * 29 + 7); const x = E.rr(0, W), y0 = E.rr(0, H), r = E.rr(18, 60), sp = E.rr(10, 40); const y = (y0 - t * sp + H * 2) % H; ctx.globalAlpha = a * E.rr(.08, .22); ctx.fillStyle = '#fff0f6'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } ctx.restore(); }
function weightBar(x, y, k, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.roundRect(x - 40, y - 300, 80, 300, 40); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(x - 28, y - 12 - 276 * k, 56, 276 * k, 28); ctx.fillStyle = '#7fd07a'; ctx.fill(); ctx.restore(); E.bigText(`${(lerp(1.5, 3.3, k)).toFixed(1)} kg`, x, y + 60, 64, { color: '#ffffff', alpha: a }); }
function wombReset() { embryo.visible = false; lemon.visible = false; baby.G.visible = false; cord.visible = false; placenta.visible = false; parts.forEach(p => p.visible = false); baby.G.rotation.set(0, 0, 0); baby.G.scale.setScalar(1); baby.G.position.set(0, .45, 0); }
function fluid(t) { specks.forEach((s, i) => { const u = s.userData; s.position.set(u.x + Math.sin(t * .4 + i) * .3, u.y + Math.sin(t * .3 + i * 1.7) * .4, u.z); }); }

// ===================== SHOTS =====================
// 0 — HOOK "¿Qué pasa dentro de una mamá durante el embarazo?" sunny nursery, mom caresses her belly, we push into the glow
const C1 = CUT(1), tDen = T(0, 'dentro'), tEmb = T(0, 'embarazo');
S(0, C1, 'RM', 'room', (t, lt) => {
  only(RM, mom); mobile.rotation.y = t * .5;
  mom.set(0, 0, 2.3); mom.draw({ face: t > tEmb ? 'happy' : 'content', facing: 1, look: [.3, .5], headTilt: 6, armL: [40, 60], armR: [-30, 70], extraBody: belly(1), blink: bl(t, 1) });
  const k = easeOut(0, C1, lt); E.cam(v3(lerp(.5, .3, k), lerp(1.35, 1.1, k), lerp(7.0, 5.6, k)), v3(.3, lerp(1.0, .95, k), 2.3), 42, lerp(-3, 0, k)); lens = { focus: lerp(4.7, 3.3, k), blur: 8 };
  fx = (t) => { TK.title(t, ['¿QUÉ PASA', 'DENTRO DE', 'UNA MAMÁ?'], C1 - .05, ['#ffffff', '#ffd23f', '#ff8ab0'], 190, 96); const [bx, by] = TK.toScreen(.28, .95, 2.3); glow(bx, by, 260, 'rgba(255,230,160,A)', .55 * ss(tDen, tEmb + .3, t) + .25 * ss(tEmb, C1, t)); sparkles(t, bx, by, 160, 140, ss(tEmb - .2, tEmb + .3, t)); };
});
// 1 — "Todo empieza con una sola célula, más pequeña que un grano de sal." the first cell glows… then a giant grain of salt slides in
const C2 = CUT(2), tCel = T(1, 'célula'), tSal = T(1, 'grano');
S(C1, C2, 'MC', 'micro', (t, lt) => {
  const ks = easeOut(tSal - .4, tSal + .3, t); cell.position.set(lerp(0, -1.2, ks), .3 + Math.sin(t * 1.4) * .08, 0); cell.rotation.y = t * .3; nucleus.position.set(.15 + Math.sin(t * 2) * .03, .1, .2); memb.scale.setScalar(1 + .03 * Math.sin(t * 3));
  salt.visible = t > tSal - .45; salt.position.set(lerp(7, 1.9, ks), .2, -1); salt.rotation.y = t * .25;
  const z = lerp(10, 13.5, ks); cell.scale.setScalar(.8); E.cam(v3(lerp(.6, 0, easeOut(0, 1.5, lt)), .8, z - .6 * easeOut(0, C2 - C1, lt)), v3(lerp(0, .3, ks), -.2, 0), 40, 0); lens = { focus: z, blur: 0 };
  fx = (t) => { bokeh(t, 1); const [cx, cy] = TK.toScreen(cell.position.x, cell.position.y, 0); glow(cx, cy, 380, 'rgba(255,190,230,A)', .5);
    if (t > tCel - .05) E.bigText('1 CÉLULA', W / 2, 300, 120, { scale: backOut(tCel - .05, tCel + .2, t), color: '#ffffff', rot: -.03 });
    if (t > tSal - .05) { const [sx, sy] = TK.toScreen(salt.position.x, salt.position.y + 1.7, -1); E.bigText('GRANO DE SAL', sx, sy - 40, 66, { scale: backOut(tSal - .05, tSal + .2, t), color: '#bfe8ff', rot: .03 }); TK.sticker('<', W / 2 - 10, 860, 150, '#ffd23f', tSal + .3, t, 0); } };
});
// 2 — "Alrededor de la quinta semana, ya tiene un corazón diminuto que empieza a latir." the embryo; its red heart starts beating
const C3 = CUT(3), tQui = T(2, 'quinta'), tCor = T(2, 'corazón'), tLat = T(2, 'latir');
S(C2, C3, 'WB', 'womb', (t, lt) => {
  wombReset(); fluid(t); embryo.visible = true; embryo.position.set(0, .55 + Math.sin(t * 1.2) * .05, 0); embryo.rotation.set(.1, -.3 + Math.sin(t * .5) * .1, 0);
  const on = t > tCor - .2; const b = on ? beat(t, tCor - .2) : 1; eHeart.scale.setScalar(b * (on ? .75 : .45)); eHeart.material.color.set(on ? '#ff2a3a' : '#c86a72');
  E.cam(v3(lerp(.5, .15, easeOut(0, C3 - C2, lt)), .7, lerp(6.6, 5.8, easeOut(0, C3 - C2, lt))), v3(0, .2, 0), 40, shake(t, tLat, .25, .3)); lens = { focus: 4.3, blur: 9, inkFar: 30 };
  fx = (t) => { badge('SEMANA 5', W / 2, 270, tQui - .05, t, '#ffd23f'); if (on) { const [hx, hy] = TK.toScreen(eHeart.getWorldPosition(v3(0, 0, 0)).x, eHeart.getWorldPosition(v3(0, 0, 0)).y, .3); glow(hx, hy, 160 * b, 'rgba(255,60,80,A)', .6); heart(W / 2 + 260, 470, 70 * beat(t, tCor - .2), ss(tCor - .2, tCor + .1, t)); }
    if (t > tLat - .1) { ecgLine(140, 1500, 800, t, tLat - .1, ss(tLat - .1, tLat + .2, t)); TK.stamp('¡LATE!', W / 2 - 160, 470, 96, tLat - .05, t, -.08, '#ff2a4a'); } };
});
// 3 — "A los tres meses mide como un limón, y ya puede mover sus manos y sus pies." the little fetus next to a lemon, wiggling
const C4 = CUT(4), tTres = T(3, 'tres'), tLim = T(3, 'limón'), tMan = T(3, 'manos'), tPie = T(3, 'pies');
S(C3, C4, 'WB', 'womb', (t, lt) => {
  wombReset(); fluid(t); baby.G.visible = true; const sc = .62; baby.G.scale.setScalar(sc); babyPose(t, { wiggle: ss(tMan - .4, tMan, t) * 1.4, y: .55 + Math.sin(t * 1.3) * .05 }); baby.G.position.x = -.33;
  lemon.visible = t > tLim - .4; const kl = backOut(tLim - .4, tLim + .1, t); lemon.scale.setScalar(.62 * kl); lemon.position.set(.55, .55 + Math.sin(t * 1.1 + 1) * .05, .1); lemon.rotation.set(.2, t * .4, .3);
  E.cam(v3(lerp(-.15, 0, easeOut(0, C4 - C3, lt)), .75, lerp(6.0, 5.4, easeOut(0, C4 - C3, lt))), v3(.05, .2, 0), 40, 0); lens = { focus: 5, blur: 8, inkFar: 30 };
  fx = (t) => { badge('3 MESES', W / 2, 270, tTres - .05, t, '#7fe0b0'); if (t > tLim - .05) { E.bigText('≈', W / 2 + 20, 720, 130, { scale: backOut(tLim - .05, tLim + .2, t), color: '#ffffff' }); E.bigText('LIMÓN', W / 2 + 230, 470, 92, { scale: backOut(tLim - .05, tLim + .2, t), color: '#ffe14a', rot: .04 }); }
    if (t > tMan - .05) E.bigText('¡MANOS!', 250, 470, 80, { scale: backOut(tMan - .05, tMan + .2, t), color: '#ffffff', rot: -.05 }); if (t > tPie - .05) E.bigText('¡PIES!', 250, 1000, 80, { scale: backOut(tPie - .05, tPie + .2, t), color: '#ffffff', rot: .05 }); };
});
// 4 — "Mientras tanto, la placenta y el cordón umbilical le llevan oxígeno y alimento desde la mamá." cord + placenta, glowing particles flow to the baby
const C5 = CUT(5), tPla = T(4, 'placenta'), tCord = T(4, 'cordón'), tOx = T(4, 'oxígeno'), tAli = T(4, 'alimento');
S(C4, C5, 'WB', 'womb', (t, lt) => {
  wombReset(); fluid(t); baby.G.visible = true; baby.G.scale.setScalar(.85); babyPose(t, { wiggle: .3, y: .3 }); cord.visible = true; placenta.visible = true;
  const flow = t > tOx - .2; parts.forEach(p => { p.visible = flow && (p.userData.ox ? true : t > tAli - .2); const u = 1 - ((t * .28 + p.userData.ph) % 1); const q = cordCurve.getPointAt(u); p.position.copy(q); p.scale.setScalar(1 + .25 * Math.sin(t * 6 + p.userData.ph * 20)); });
  const k = sss(0, C5 - C4, lt); E.cam(v3(lerp(.5, 0, k), lerp(1.0, 1.5, k), lerp(8.2, 8.8, k)), v3(lerp(-.55, -.75, k), lerp(1.3, 1.5, k), -1.2), 42, lerp(3, 0, k)); lens = { focus: 9, blur: 4, inkFar: 30 };
  fx = (t) => { if (t > tPla - .05) { const [px, py] = TK.toScreen(-2.4, 4.6, -3); E.bigText('PLACENTA', clamp(px, 260, 820), Math.max(py, 260), 84, { scale: backOut(tPla - .05, tPla + .2, t), color: '#ffffff', rot: -.03 }); }
    if (t > tCord - .05) { const [qx, qy] = TK.toScreen(-.4, 1.25, 1.2); E.bigText('CORDÓN', clamp(qx + 120, 260, 820), qy - 170, 76, { scale: backOut(tCord - .05, tCord + .2, t), color: '#ffd0d8', rot: .03 }); }
    if (t > tOx - .05) E.bigText('OXÍGENO', 280, 1040, 78, { scale: backOut(tOx - .05, tOx + .2, t), color: '#bff0ff', rot: -.04 }); if (t > tAli - .05) E.bigText('ALIMENTO', 800, 1040, 78, { scale: backOut(tAli - .05, tAli + .2, t), color: '#ffe14a', rot: .04 }); };
});
// 5a — "Alrededor de los cinco meses, el bebé empieza a escuchar sonidos," mom sings to her belly, notes float in
const tCin = T(5, 'cinco'), tEsc = T(5, 'escuchar'), tCon = T(5, 'con'), tRec = T(5, 'reconocer'), tVoz = T(5, 'voz'), C6 = CUT(6);
S(C5, tCon - .1, 'RM', 'room', (t, lt) => {
  only(RM, mom); mobile.rotation.y = t * .5;
  mom.set(-.2, 0, 2.3); mom.draw({ face: 'smile', facing: 1, look: [.5, .9], headTilt: 12, armL: [35, 70], armR: [-25, 75], extraBody: belly(1), blink: bl(t, 2), talk: talk(t, tEsc - .3, tCon) * .7 });
  E.cam(v3(lerp(.9, .5, easeOut(0, tCon - C5, lt)), 1.25, lerp(6.6, 6.0, easeOut(0, tCon - C5, lt))), v3(.15, 1.0, 2.3), 42, 2); lens = { focus: 3.7, blur: 9 };
  fx = (t) => { badge('5 MESES', W / 2, 270, tCin - .05, t, '#ffb0d0'); const [hx, hy] = TK.toScreen(.05, 1.42, 2.3); notes(hx + 60, hy, t, tEsc - .4); const [bx, by] = TK.toScreen(.3, .95, 2.3); rings(bx, by, t, tEsc, '#ffffff', .8); if (t > tEsc - .05) E.bigText('¡ESCUCHA!', W / 2, 430, 96, { scale: backOut(tEsc - .05, tEsc + .2, t), color: '#ffd23f', rot: -.03 }); };
});
// 5b — "y con el tiempo aprende a reconocer la voz de su mamá." inside: sound waves reach the baby, it smiles
S(tCon - .1, C6, 'WB', 'womb', (t, lt) => {
  wombReset(); fluid(t); baby.G.visible = true; babyPose(t, { wiggle: .5 }); baby.mouth.scale.set(1.3, 1.3 * ss(tVoz, tVoz + .3, t) + .7, 1);
  E.cam(v3(.4, .9, lerp(5.8, 5.2, easeOut(0, C6 - tCon, lt))), v3(0, .35, 0), 40, 0); lens = { focus: 5.2, blur: 9, inkFar: 30 };
  fx = (t) => { rings(140, 640, t, tCon, '#ffe8f0', .9, 1.2); notes(160, 760, t, tCon + .2, .9); if (t > tRec - .05) E.bigText('RECONOCE', W / 2, 300, 104, { scale: backOut(tRec - .05, tRec + .2, t), color: '#ffffff', rot: -.03 }); if (t > tVoz - .05) { E.bigText('LA VOZ DE MAMÁ', W / 2, 420, 78, { scale: backOut(tVoz - .05, tVoz + .2, t), color: '#ffd23f', rot: .02 }); heart(W / 2 + 300, 760, 56 * beat(t, tVoz), ss(tVoz, tVoz + .2, t)); } };
});
// 6 — "El cuerpo de la mamá también cambia: su corazón bombea casi un cincuenta por ciento más de sangre." mom + a big pumping heart, +50 %
const C7 = CUT(7), tCamb = T(6, 'cambia'), tBom = T(6, 'bombea'), tCin2 = T(6, 'cincuenta'), tSan = T(6, 'sangre');
S(C6, C7, 'RM', 'room', (t, lt) => {
  only(RM, mom); mobile.rotation.y = t * .5;
  mom.set(.55, 0, 2.2); mom.draw({ face: t > tCin2 ? 'awe' : 'content', facing: -1, look: [-.6, -.2], armL: [150, 30], armR: [-20, 60], extraBody: belly(1.05), blink: bl(t, 3), sticker: t > tCin2 ? 'sparkle' : null, stickerK: backOut(tCin2, tCin2 + .3, t) });
  E.cam(v3(lerp(-.1, .2, easeOut(0, C7 - C6, lt)), 1.3, lerp(6.6, 6.0, easeOut(0, C7 - C6, lt))), v3(.35, 1.0, 2.2), 42, -2); lens = { focus: 3.8, blur: 9 };
  fx = (t) => { if (t > tCamb - .05) E.bigText('CAMBIA', W / 2, 270, 104, { scale: backOut(tCamb - .05, tCamb + .2, t), color: '#ffffff', rot: -.03, alpha: 1 - ss(tBom - .3, tBom - .1, t) });
    if (t > tBom - .25) { const a = ss(tBom - .25, tBom, t); heart(300, 560, 150 * beat(t, tBom), a); const n = Math.round(50 * ss(tCin2 - .3, tSan, t)); if (t > tCin2 - .3) E.bigText(`+${n}%`, 300, 820, 130, { color: '#ff3a5a', alpha: a, scale: 1 + .08 * (beat(t, tBom) - 1) * 4 }); if (t > tSan - .05) E.bigText('SANGRE', 300, 330, 92, { scale: backOut(tSan - .05, tSan + .2, t), color: '#ffffff', rot: .03 });
      ctx.save(); for (let i = 0; i < 7; i++) { const k = ((t - tBom) * .7 + i / 7) % 1; if (t < tBom) break; ctx.globalAlpha = a * (1 - k); ctx.fillStyle = '#e8203a'; const x = 300 + Math.cos(i * 2.4) * (140 + k * 220), y = 560 + Math.sin(i * 2.4) * (140 + k * 220); ctx.beginPath(); ctx.arc(x, y, 18 * (1 - k * .5), 0, 7); ctx.fill(); } ctx.restore(); } };
});
// 7 — "En los últimos meses, el bebé gana peso rápidamente y se acomoda cabeza abajo." the baby grows, then turns head-down
const C8 = CUT(8), tUlt = T(7, 'últimos'), tPeso = T(7, 'peso'), tCab = T(7, 'cabeza');
S(C7, C8, 'WB', 'womb', (t, lt) => {
  wombReset(); fluid(t); baby.G.visible = true; const g = ss(tPeso - .3, tCab - .3, t); baby.G.scale.setScalar(lerp(.95, 1.25, g)); babyPose(t, { wiggle: .4, y: .5 });
  const turn = sss(tCab - .5, T(7, 'abajo') + .4, t); baby.G.rotation.z = turn * Math.PI; baby.G.position.y = lerp(.5, .65, turn);
  E.cam(v3(lerp(.3, 0, easeOut(0, C8 - C7, lt)), .75, lerp(6.8, 6.2, easeOut(0, C8 - C7, lt))), v3(0, .3, 0), 42, 0); lens = { focus: 6.2, blur: 7, inkFar: 30 };
  fx = (t) => { if (t > tUlt - .05) E.bigText('ÚLTIMOS MESES', W / 2, 260, 88, { scale: backOut(tUlt - .05, tUlt + .2, t), color: '#ffffff', rot: -.02 }); if (t > tPeso - .1) weightBar(150, 1000, g, ss(tPeso - .1, tPeso + .2, t));
    if (t > tCab - .3) { const a = ss(tCab - .3, tCab, t); SPK.arrow2d(890, 520, 890, 980, '#ffd23f', a, false); E.bigText('CABEZA ABAJO', W / 2, 380, 84, { scale: backOut(tCab - .05, tCab + .2, t), color: '#ffd23f', rot: .03, alpha: a }); } };
});
// 8 — "Y después de unas cuarenta semanas, llega el gran momento." hospital: the week counter races to 40, dad jumps for joy
const C9 = CUT(9), tCua = T(8, 'cuarenta'), tLle = T(8, 'llega'), tMom = T(8, 'momento');
S(C8, C9, 'HP', 'hosp', (t, lt) => {
  only(HP, mom, dad, doc); const joy = backOut(tMom - .1, tMom + .25, t);
  mom.set(-.5, 0, 2.2); mom.draw({ face: t > tLle ? 'grin' : 'worried', facing: 1, look: [.4, 0], armL: [40, 60], armR: [-30, 70], extraBody: belly(1.15), blink: bl(t, 1) });
  dad.set(.45, joy > .5 ? Math.abs(Math.sin((t - tMom) * 7)) * .18 : 0, 2.0); dad.draw({ face: t > tMom ? 'grin' : 'shock', facing: -1, look: [-.4, 0], armL: [lerp(20, 165, joy), 20], armR: [lerp(-20, -165, joy), -20], blink: bl(t, 2), sticker: t > tMom ? 'sparkle' : 'sweat', stickerK: 1 });
  doc.set(1.05, 0, .2); doc.draw({ face: 'smile', facing: -1, look: [-.6, 0], armL: [60, 40], blink: bl(t, 3) });
  E.cam(v3(lerp(.4, .1, easeOut(0, C9 - C8, lt)), 1.3, lerp(7.4, 6.8, easeOut(0, C9 - C8, lt))), v3(.05, .95, 2), 42, shake(t, tMom, .6, .4)); lens = { focus: 4.9, blur: 6 };
  fx = (t) => { const n = Math.round(lerp(1, 40, ss(C8 + .1, tCua + .2, t))); calendar(W / 2, 360, n, 1 + .1 * (t > tCua ? backOut(tCua, tCua + .2, t) - 1 : 0), 1 - ss(tLle + .1, tLle + .3, t));
    if (t > tLle) { E.bigText('¡LLEGÓ EL', W / 2, 300, 110, { scale: backOut(tLle, tLle + .2, t), color: '#ffffff', rot: -.03 }); if (t > tMom - .05) E.bigText('GRAN MOMENTO!', W / 2, 430, 104, { scale: backOut(tMom - .05, tMom + .2, t), color: '#ffd23f', rot: .03 }); sparkles(t, W / 2, 500, 420, 260, ss(tMom, tMom + .3, t)); }
    if (t > tMom) E.flash(.4 * Math.exp(-(t - tMom) * 7)); };
});
// 9 — "Una sola célula se convirtió en una persona nueva." mom holds her newborn in the sunny nursery; cell → baby icon
const C10 = CUT(10), tCel2 = T(9, 'célula'), tPer = T(9, 'persona');
S(C9, C10, 'RM', 'room', (t, lt) => {
  only(RM, mom, dad); mobile.rotation.y = t * .5;
  mom.set(-.45, 0, 2.3); mom.draw({ face: 'content', facing: 1, look: [.6, .6], headTilt: 10, armL: [70, 60], armR: [-60, 90], extra: holdBaby, blink: bl(t, 1) });
  dad.set(.55, 0, 2.0); dad.draw({ face: 'happy', facing: -1, look: [-.6, .5], headTilt: -8, armL: [40, 50], blink: bl(t, 2), sticker: 'sparkle', stickerK: 1 });
  E.cam(v3(lerp(.4, .1, easeOut(0, C10 - C9, lt)), 1.3, lerp(7.2, 6.6, easeOut(0, C10 - C9, lt))), v3(.05, 1.0, 2.2), 42, 0); lens = { focus: 4.4, blur: 8 };
  fx = (t) => { const [bx, by] = TK.toScreen(-.2, 1.1, 2.3); glow(bx, by, 300, 'rgba(255,240,180,A)', .45); sparkles(t, bx, by - 60, 260, 200, 1, 9);
    if (t > tCel2 - .1) { const a = ss(tCel2 - .1, tCel2 + .1, t); ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(250, 330, 50, 0, 7); ctx.fillStyle = 'rgba(255,214,232,.9)'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(262, 322, 18, 0, 7); ctx.fillStyle = '#c8407a'; ctx.fill(); ctx.restore();
      if (t > tCel2 + .2) SPK.arrow2d(330, 330, 650, 330, '#ffd23f', ss(tCel2 + .2, tCel2 + .5, t), false); }
    if (t > tPer - .05) { E.bigText('PERSONA', 820, 300, 76, { scale: backOut(tPer - .05, tPer + .2, t), color: '#ffffff', rot: .03 }); E.bigText('NUEVA', 820, 390, 84, { scale: backOut(tPer + .1, tPer + .3, t), color: '#ff8ab0', rot: -.03 }); } };
});
// 10 — "¿Sabías todo lo que pasa en solo nueve meses?" pull back from the family, 9 MESES
S(C10, END, 'RM', 'room', (t, lt) => {
  only(RM, mom, dad); mobile.rotation.y = t * .5;
  mom.set(-.45, 0, 2.3); mom.draw({ face: 'happy', facing: 1, look: [.2, -.2], armL: [70, 60], armR: [-60, 90], extra: holdBaby, blink: bl(t, 1) });
  dad.set(.55, 0, 2.0); dad.draw({ face: 'grin', facing: -1, look: [-.2, -.2], armL: [150, 30], blink: bl(t, 2) });
  const k = easeOut(0, END - C10, lt); E.cam(v3(lerp(.1, 0, k), lerp(1.3, 1.9, k), lerp(6.6, 9.4, k)), v3(.05, lerp(1.0, 1.3, k), 1.5), 42, 0); lens = { focus: lerp(4.4, 7.4, k), blur: 6 };
  fx = (t) => { if (t > T(10, 'sabías') - .05) E.bigText('¿SABÍAS', W / 2, 260, 112, { scale: backOut(T(10, 'sabías') - .05, T(10, 'sabías') + .2, t), color: '#ffffff', rot: -.03 });
    if (t > T(10, 'nueve') - .05) { E.bigText('9 MESES', W / 2, 400, 150, { scale: backOut(T(10, 'nueve') - .05, T(10, 'nueve') + .2, t), color: '#ffd23f', rot: .03 }); heart(W / 2, 560, 60 * beat(t, T(10, 'nueve')), 1); }
    TK.blackout(ss(END - .45, END, t)); };
});

E.run({
  duration: END, sets: { RM, HP, WB, MC }, shots, words: WD,
  render: (t, shot) => { E.aimSun(SUNC[shot.set] || v3(0, 0, 0), 14); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.2, push: .04, kick: .1 }, xfade: 4 / 30,
});
