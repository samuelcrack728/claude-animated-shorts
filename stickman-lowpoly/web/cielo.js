// ¿QUÉ PASARÍA SI TU FONDO DE PANTALLA CONTROLARA EL CIELO DE TODO EL PLANETA? — guion del usuario (2026-12-23), cartoon 3D,
// cuerpo v2, cámara y grado RicksClips medidos (keep), narrador Jorge, 60 fps. El mismo arte pinta el celular y el cielo
// (`wall` y `makeSky` de sikit.js). Escenarios: tu cuarto, el malecón y la playa, París, el planeta, el noticiero.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as IF from './ifkit.js';
import * as SPK from './space.js';
import * as SI from './sikit.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
const { T, CUT, END, WD } = await K.timing('cielo');
const KINDS = ['dia', 'playa', 'galaxia', 'gato'];

// ---------- your room (its window shows the same sky) ----------
const RM = TK.room({ wall: '#6a5ac8', wall2: '#7a6ad8', floor: '#a8784a', blanket: '#2fb8a0', bedFrame: '#5a3a24', door: '#f0e4d0', lampI: 7 }); const CU = RM.G; RM.bed.position.set(1.7, 0, -1.4);
let winK = ''; const winSky = (kind) => { if (kind === winK) return; winK = kind; const { g, t } = RM.sky.userData; g.clearRect(0, 0, 256, 256); SI.BACK[kind](g, 256, 256); g.save(); g.translate(18, 18); SI.ART[kind](g, 220, { lx: .6, ly: .3 }); g.restore(); t.needsUpdate = true; };
{ const po = TK.board(300, 400, 1.1, (g, w, h) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h); SI.cat2d(g, w / 2, h * .42, .3, { ly: 0, paws: false }); TK.text(g, 'MICHI', w / 2, h * .84, 80, '#e8453c'); }); po.position.set(3.4, 3.3, -2.86); CU.add(po);
  const rug = L.pmesh(new THREE.CylinderGeometry(1.6, 1.6, .04, 40), L.paint('#ff8a3a', 'grain')); rug.position.set(-.4, .02, .9); CU.add(rug); }
// ---------- the seafront ----------
const CT = TK.city({ kind: 'playa', seed: 6 }), CI = CT.G; const BZ = -15; CT.palms.forEach(p => { if (Math.abs(p.position.x) < 6) p.position.x += Math.sign(p.position.x || 1) * 7; });
const SK = SI.makeSky(); CI.add(SK.G);
CI.traverse(o => { if (o.isMesh && Math.abs(o.position.z + 27) < .01 && Math.abs(o.position.y - .03) < .001) { o.scale.y = .425; o.position.z = -15.5; } }); CT.sea.position.set(0, .06, -319); // narrow beach: the sea starts right behind the cast
const flash = [new THREE.SpotLight('#ffffff', 900, 60, .22, .5, 1.2), new THREE.SpotLight('#ffffff', 900, 60, .22, .5, 1.2)]; flash.forEach(l => { CI.add(l); CI.add(l.target); l.visible = false; });
// ---------- Paris ----------
const PA = new THREE.Group(); { const g = L.pmesh(new THREE.PlaneGeometry(500, 300), L.paint('#8ab85a', 'grass', { scale: .5 }), false); g.rotation.x = -Math.PI / 2; g.position.z = -80; PA.add(g); const p = L.pmesh(new THREE.PlaneGeometry(9, 200), L.paint('#e8d8b8', 'sand', { scale: .5 }), false); p.rotation.x = -Math.PI / 2; p.position.set(0, .02, -60); PA.add(p);
  const e = IF.eiffel(34); e.position.set(2.5, 0, -52); PA.add(e); for (let i = 0; i < 12; i++) { const t = TK.tree(1.5, i); t.position.set((i % 2 ? 1 : -1) * (7 + (i % 3)), 0, -14 - i * 4); PA.add(t); } }
// ---------- the planet, with the cat behind it ----------
const SP = new THREE.Group(); const earth = SPK.makeEarth(6); SP.add(earth.G);
const big = TK.canvasTex(1200, 1200, (g, w) => SI.cat2d(g, w / 2, w * .5, 1.12, { ly: .8, pupil: 104, paws: false })), bigM = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), new THREE.MeshBasicMaterial({ map: big.t, transparent: true, fog: false, toneMapped: false, depthWrite: false })); bigM.layers.set(2); bigM.position.set(0, 11, -26); SP.add(bigM);
// ---------- newsroom ----------
const NW = new THREE.Group();
{ const fl = L.pbox(16, .2, 14, '#1a2a5a', 'tiles', { scale: .5 }); fl.position.y = -.1; NW.add(fl); const w = L.pbox(16, 8, .3, '#c8262c', 'plaster', { scale: .5 }); w.position.set(0, 4, -4); NW.add(w); for (let i = -4; i < 5; i++) { const b = L.pbox(.12, 8, .1, '#ff7a5a', 'metal', { emissive: 0xff3a2a, ei: .8 }); b.position.set(i * 1.9, 4, -3.8); NW.add(b); }
  const d = L.rbox(3.6, 1.0, 1.0, .12, '#f0f4fa', 'plaster'); d.position.set(0, .5, .1); NW.add(d); const s = L.rbox(3.7, .1, 1.1, .04, '#2a4a9a', 'metal'); s.position.set(0, 1.03, .1); NW.add(s);
  const l = TK.board(700, 180, 2.5, (g, w, h) => { g.fillStyle = '#2a4a9a'; g.fillRect(0, 0, w, h); TK.text(g, 'CANAL 8', w / 2, h / 2 + 4, 110, '#ffffff'); }); l.position.set(0, .5, .62); NW.add(l);
  const pl = new THREE.PointLight('#fff4e8', 16, 14, 1.4); pl.position.set(0, 4, 3); NW.add(pl); }
const tvB = L.rbox(3.5, 2.5, .2, .1, '#12141c', 'metal'); tvB.position.set(.1, 3.35, -3.4); NW.add(tvB);
const tv = TK.board(1000, 700, 3.3, null, { glow: true }); tv.position.set(.1, 3.35, -3.28); NW.add(tv);

// ---------- cast ----------
const LK = castLooks('cielo', [{ g: 'm', hat: 1, hatKind: 'beanie', outfit: 'tee', style: 'curly' }, { g: 'f', hat: 0, outfit: 'dress' }, { g: 'm', hat: 0, outfit: 'suit', style: 'pompadour' }, { g: 'f', hat: 1, outfit: 'puffer' }, { g: 'm', age: 'old', hat: 0, outfit: 'sweater' }, { g: 'f', hat: 0, outfit: 'suit', style: 'bob' }, { g: 'm', age: 'kid', hat: 1, outfit: 'tee' }]);
const yo = new Toon({ shirt: '#ff5a4a', pants: '#2a3a6a', ...LK[0], seed: 31 });
const p1 = new Toon({ shirt: '#ffd23f', pants: '#2a2f3a', ...LK[1], h: 1.7, seed: 32 }), p2 = new Toon({ shirt: '#f4f1ea', pants: '#2a2f4a', ...LK[2], h: 1.84, seed: 33 }), p3 = new Toon({ shirt: '#3ad1a0', pants: '#3a2a4a', ...LK[3], h: 1.68, seed: 34 }), p4 = new Toon({ shirt: '#8a5ad8', pants: '#5a4a3a', ...LK[4], h: 1.7, seed: 35 }), kid = new Toon({ shirt: '#3a9ad8', pants: '#e8a03a', ...LK[6], build: 'kid', h: 1.12, seed: 36 });
const news = new Toon({ shirt: '#2fa8c8', pants: '#2a2f4a', ...LK[5], outfitColor: '#2a5ad8', h: 1.75, seed: 37 });
const ag = [0, 1, 2].map(i => new Toon({ shirt: '#f4f4f4', pants: '#14161c', hair: { color: '#1a1410', style: ['buzz', 'slick', 'parted'][i] }, outfit: 'suit', outfitColor: '#14161c', build: i === 1 ? 'stout' : 'adult', h: [1.88, 1.82, 1.9][i], seed: 41 + i }));
const cast = [yo, p1, p2, p3, p4, kid, news, ...ag], folk = [p1, p2, p3, p4, kid];
const bl = E.blinkAt;
// props drawn on the characters
const MINI = { dia: ['#2a7ae0', '#c8ecff'], playa: ['#d8286a', '#ffb020'], galaxia: ['#0a0628', '#7a3ad8'], gato: ['#4a9af8', '#ff9a2e'] };
const holdPhone = (kind, crack) => (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x + 4, y - 46); g.rotate(.12); g.beginPath(); g.roundRect(-40, -72, 80, 144, 16); g.fillStyle = '#1e1b24'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); const gr = g.createLinearGradient(0, -60, 0, 60); gr.addColorStop(0, MINI[kind][0]); gr.addColorStop(1, MINI[kind][1]); g.beginPath(); g.roundRect(-30, -60, 60, 120, 10); g.fillStyle = gr; g.fill(); if (crack) { g.lineWidth = 4; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(-28, -50); g.lineTo(0, -10); g.lineTo(-14, 14); g.lineTo(26, 56); g.moveTo(0, -10); g.lineTo(28, -34); g.stroke(); } g.restore(); };
const shades = (g, J) => { const [x, y] = J.head; g.save(); g.fillStyle = '#0c0c12'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.roundRect(x - 44, y - 26, 66, 42, 12); g.roundRect(x + 34, y - 26, 66, 42, 12); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x + 20, y - 14); g.lineTo(x + 36, y - 14); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 32, y - 6); g.lineTo(x - 18, y - 18); g.moveTo(x + 46, y - 6); g.lineTo(x + 60, y - 18); g.stroke(); g.restore(); };
const torch = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y); g.beginPath(); g.roundRect(-12, -16, 74, 32, 8); g.fillStyle = '#2a2f3a'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(66, 0, 22, 0, 7); g.fillStyle = '#fffbd0'; g.fill(); g.stroke(); g.restore(); };
// a finger (stick arm with the ball hand of the cast) that taps/swipes the big phone
const finger = (x, y, press = 0) => { ctx.save(); ctx.lineCap = 'round'; for (const [w, c] of [[44, INK], [26, '#ff5a4a']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(1130, 1560); ctx.quadraticCurveTo(lerp(x, 1100, .6), y + 260, x + 22, y + 34); ctx.stroke(); } ctx.beginPath(); ctx.arc(x, y, 46 - press * 6, 0, 7); ctx.fillStyle = '#f6e6d0'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); };
// sliding from one wallpaper to the next inside the phone (k 0..1)
const swipe = (a, b, k, o = {}) => (g, w, h) => { k = clamp(k); g.save(); g.translate(-w * k, 0); g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); SI.wall(a, o)(g, w, h); g.restore(); if (k > 0) { g.translate(w, 0); g.beginPath(); g.rect(0, 0, w, h); g.clip(); SI.wall(b, o)(g, w, h); } g.restore(); };
const setBtn = (y, t0, t, tp) => { const p = t > tp ? 1 : 0; F.pill(p ? '¡LISTO!' : 'USAR DE FONDO', W / 2, y, 50, p ? '#12a05a' : '#2a6ae8', t0, t); };
// sleeping bird (2D), round and puffed
const sleepy = (x, y, s, col, belly, t, i) => { const b = 1 + .05 * Math.sin(t * 3 + i); ctx.save(); ctx.translate(x, y); ctx.scale(s, s * b); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.lineJoin = ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-84, -40); ctx.lineTo(-165, -20); ctx.lineTo(-90, 0); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -80, 104, 92, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(24, -56, 62, 56, 0, 0, 7); ctx.fillStyle = belly; ctx.fill(); ctx.beginPath(); ctx.ellipse(-42, -68, 52, 34, .3, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(98, -104); ctx.lineTo(142, -88); ctx.lineTo(96, -76); ctx.closePath(); ctx.fillStyle = '#ffb020'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(56, -112, 18, .15, Math.PI - .15); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-50, -158); ctx.quadraticCurveTo(10, -270, 96, -200); ctx.lineTo(120, -172); ctx.lineTo(70, -186); ctx.quadraticCurveTo(66, -160, 62, -150); ctx.quadraticCurveTo(0, -186, -50, -158); ctx.closePath(); ctx.fillStyle = '#3a5ad8'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(122, -166, 17, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-14, 10); ctx.lineTo(-14, 26); ctx.moveTo(18, 10); ctx.lineTo(18, 26); ctx.stroke(); ctx.restore(); };

const D = CT.env;
const ENV = {
  cuarto: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#efe8ff', hemiGround: '#5a4a6a', hemiI: 1.0, sunI: 1.7, sunColor: '#fff0c8', sunDir: [-.5, .9, .9], exposure: 1.04, tint: '#fffaf2' },
  dia: { ...D, sunI: 2.4, sunDir: [-.5, 1, .8], exposure: 1.02, day: true, fog: ['#c8ecff', 120, 500] },
  playa: { ...D, skyTop: '#5a1a7a', skyBot: '#ff9a10', fog: ['#ffa040', 90, 420], hemiSky: '#ff9a6a', hemiGround: '#6a2a4a', hemiI: .95, sunI: 2.0, sunColor: '#ffa030', sunDir: [-.5, .8, .6], exposure: 1.02, tint: '#ffd8b0' },
  galaxia: { ...D, skyTop: '#05041a', skyBot: '#4a1f7a', fog: ['#2a1450', 60, 380], hemiSky: '#8a7aff', hemiGround: '#1a1238', hemiI: .75, sunI: .8, sunColor: '#a8a0ff', sunDir: [-.4, 1, .7], exposure: 1.02, tint: '#cfc4ff' },
  gato: { ...D, skyTop: '#2a3ad8', skyBot: '#ffd8e8', fog: ['#ffd8e8', 120, 500], sunI: 2.1, sunColor: '#ffe8d0', sunDir: [-.5, 1, .8], exposure: 1.02, tint: '#fff2ea', day: true },
  raro: { ...D, skyTop: '#1a1a5a', skyBot: '#8a5aa8', fog: ['#7a5a9a', 80, 420], hemiSky: '#b090e8', hemiGround: '#3a2a4a', hemiI: .8, sunI: 1.1, sunColor: '#d8b0ff', sunDir: [-.4, 1, .7], exposure: 1.0, tint: '#e4d4ff' },
  paris: { skyTop: '#5a1a7a', skyBot: '#ff9a10', fog: ['#ffa040', 60, 260], hemiSky: '#ff9a6a', hemiGround: '#6a2a4a', hemiI: .95, sunI: 2.0, sunColor: '#ffa030', sunDir: [-.5, .8, .6], exposure: 1.02, tint: '#ffd8b0' },
  esp: { skyTop: '#03020c', skyBot: '#0c0826', fog: null, stars: 1, hemiSky: '#8aa0ff', hemiGround: '#181030', hemiI: .5, sunI: 2.4, sunColor: '#fff4e0', sunDir: [-.7, .5, .8], exposure: 1.05, tint: '#ffffff' },
  espO: { skyTop: '#03020c', skyBot: '#2a0a1a', fog: null, stars: 1, hemiSky: '#ffd0a0', hemiGround: '#7a2a5a', hemiI: .9, sunI: 2.6, sunColor: '#ffd8a0', sunDir: [-.7, .5, .8], exposure: 1.1, tint: '#ffe0c0' },
  tele: { skyTop: '#112', skyBot: '#112', fog: null, hemiSky: '#ffe8e0', hemiGround: '#2a1a3a', hemiI: .7, sunI: 1.3, sunColor: '#ffffff', sunDir: [.3, .9, .9], exposure: 1.02, tint: '#fff8f2' },
};
const R = SI.rig({ cast, ENV, reset: () => { if (SK.G.parent !== CI) CI.add(SK.G); flash.forEach(l => { l.visible = false; }); bigM.visible = false; SK.C.m.visible = false; } }), { S, only, cam } = R;
const EL = 15.5, DG = 25; // where the wallpaper's subject hangs in the sky, for a camera looking out to sea
const SEA0 = CT.sea.material, SEAO = L.paint('#e8703a', 'grain', { rough: .25, scale: .06 }); // the sea picks up the sunset
const sky = (kind, o = {}) => { CT.sea.material = kind === 'playa' ? SEAO : SEA0; SK.set(kind, { el: EL, deg: DG, ...o }); };
const sea = (z0, y = 1.6, fov = 50, up = -90, x = 0, sh = 0) => { cam(v3(x, y, z0), v3(x * .6, y, BZ + .6), fov, sh, up); const d = E.camera.getWorldDirection(new THREE.Vector3()); SK.G.rotation.y = Math.atan2(-d.x, -d.z) ; }; // the sky art follows the handheld sway so it stays framed

// ===================== SHOTS =====================
// 0a — hook: on the beach, thumb swiping the phone; the real sky swaps with every swipe
const tFon = T(0, 'fondo'), tCie = T(0, 'cielo'), SW0 = [.62, 1.12, 1.6];
const phase = (t) => { let i = 0; while (i < 3 && t > SW0[i]) i++; return i; }, ORD = ['dia', 'playa', 'galaxia', 'gato'];
S(0, tCie - .12, 'CI', 'dia', (t) => {
  const i = phase(t), t0 = i ? SW0[i - 1] : -1, k = ss(t0, t0 + .28, t), a = ORD[Math.max(0, i - 1)], b = ORD[i]; if (i) { R.mixEnv(a, b, k); }
  only(CI, yo, p1, p2); sky(b, i ? { prev: a, k, art: { lx: 0, ly: .8 } } : {}); yo.set(-.62, .03, BZ + .6); yo.draw({ back: true, facing: 1, armL: [120, 20], armR: [-120, -20], t }); p1.set(.62, .03, BZ + .2); p1.draw({ face: i ? 'shock' : 'smile', facing: -1, armL: [150, 10], armR: [-150, -10], t }); p2.set(.1, .03, BZ - 1.6); p2.draw({ face: i ? 'terror' : 'content', facing: -1, t });
  sea(BZ + 5.8, 1.6, 50, -60, 0, shake(t, t0, .4, .3)); R.lens = { focus: 5, blur: 3 };
  R.fx = (t) => { E.flash(.35 * (i ? 1 - ss(t0, t0 + .25, t) : 0)); const kk = i ? ss(t0 - .02, t0 + .22, t) : 0; TK.phone(W / 2, 1610, 270, swipe(a, b, i ? kk : 0), { rot: -.05 }); finger(lerp(620, 480, kk % 1), 1640, 1); };
});
// 0b — "el cielo de todo el planeta": the globe itself changes colour
const tPla = T(0, 'todo');
S(tCie - .12, CUT(1), 'SP', 'esp', (t) => {
  only(SP); const k = ss(tPla, tPla + .5, t); if (t > tPla) R.mixEnv('esp', 'espO', k); earth.G.rotation.y = 1.2 + t * .25; earth.glow(1.1 + k * .6, k > .3 ? '#ff7a2a' : '#5ab4ff'); earth.lights(0); earth.paint({ wash: Math.round(k * 5) * .13 });
  const q = easeOut(tCie, CUT(1), t); cam(v3(0, 1, lerp(26, 22, q)), v3(0, 0, 0), 48, 0, 60);
  R.fx = (t) => { TK.phone(780, 1560, 270, swipe('dia', 'playa', k), { rot: .12 }); ctx.save(); ctx.setLineDash([24, 22]); ctx.lineDashOffset = -t * 160; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.strokeStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(690, 1300); ctx.quadraticCurveTo(560, 1230, 590, 1010); ctx.stroke(); ctx.restore(); TK.sticker('?', 200, 330, 230, '#ffd23f', tPla, t, -.2); };
});
// 1a — "Pones una playa": big phone, thumb on "usar de fondo"
const tBum = T(1, 'bum'), tPy = T(1, 'playa');
S(CUT(1), tBum - .1, 'CU', 'cuarto', (t) => {
  only(CU); winSky('dia'); cam(v3(.1, 1.6, 2.2), v3(-.1, 1.5, -.6), 46); R.lens = { focus: 12, blur: 12 };
  R.fx = (t) => { SI.dim(.35, '20,10,50'); const k = ss(tPy - .2, tPy + .1, t); TK.phone(W / 2, 600, 470, swipe('dia', 'playa', k), { rot: Math.sin(t * 2) * .02 }); setBtn(990, tPy + .1, t, tBum - .28); const dn = ss(tBum - .4, tBum - .22, t); finger(lerp(lerp(760, 430, k), 620, dn), lerp(700, 1010, dn), t > tBum - .28 ? 1 : 0); };
});
// 1b — "¡bum!" the sunset bursts over the sea
S(tBum - .1, CUT(2), 'CI', 'dia', (t) => {
  const k = easeOut(tBum - .05, CUT(2) + .05, t); R.mixEnv('dia', 'playa', k); only(CI, yo); sky('playa', { prev: 'dia', k }); yo.set(0, .03, BZ + .5); yo.draw({ back: true, facing: 1, armL: [130, 20], armR: [-130, -20], t });
  sea(BZ + 5, 1.6, 50, -110, 0, shake(t, tBum, 1, .5)); R.lens = { focus: 4.5, blur: 3 };
  R.fx = (t) => { E.flash(.8 * (1 - ss(tBum, tBum + .3, t)), '255,190,90'); TK.sticker('¡BUM!', W / 2, 300, 210, '#ffd23f', tBum - .03, t, -.08); };
});
// 2a — "atardecer naranja": you, delighted, lit in orange
const tMun = T(2, 'mundo');
S(CUT(2), T(2, 'naranja') + .25, 'CI', 'playa', (t) => {
  only(CI, yo, p1); sky('playa', { az: 5 }); yo.set(-.3, .03, BZ + 1.4); yo.draw({ face: 'awe', facing: 1, armL: [40, 105], extra: holdPhone('playa'), t }); p1.set(.65, .03, BZ - .2); p1.draw({ face: 'awe', facing: -1, armL: [150, -60], armR: [-150, 60], t });
  sea(BZ + 5.2, 1.5, 50, -60, .1); R.lens = { focus: 4, blur: 5 };
});
// 2b — "en el mundo entero": Paris under the same sky
S(T(2, 'naranja') + .25, tMun + .15, 'PA', 'paris', (t) => {
  PA.add(SK.G); only(PA, p2, p3); sky('playa', { az: -7, el: 13 }); p2.set(-.5, 0, -3); p2.draw({ face: 'shock', facing: 1, armL: [130, 10], t }); p3.set(.5, 0, -3.3); p3.draw({ face: 'awe', facing: -1, armL: [150, -60], armR: [-150, 60], t });
  cam(v3(0, 1.5, 2.2), v3(0, 1.5, -3), 54, 0, -10); R.lens = { focus: 5.4, blur: 2 }; R.fx = (t) => F.pill('PARÍS', W / 2, 220, 90, '#2a4a9a', T(2, 'naranja') + .3, t);
});
S(tMun + .15, CUT(3), 'SP', 'espO', (t) => { only(SP); earth.paint({ wash: .65 }); earth.G.rotation.y = 2.2 + t * .6; earth.glow(1.7, '#ff7a2a'); const q = easeOut(tMun, CUT(3), t); cam(v3(0, 2, lerp(19, 24, q)), v3(0, 0, 0), 48, 0, 60); });
// 3a — "Pones una galaxia": swipe
const tGal = T(3, 'galaxia'), tTres = T(3, 'tres'), tTar = T(3, 'tarde'), tNoc = T(3, 'noche');
S(CUT(3), tGal + .45, 'CU', 'cuarto', (t) => {
  only(CU); winSky('playa'); cam(v3(-.3, 1.6, 2.2), v3(-.1, 1.5, -.6), 46); R.lens = { focus: 12, blur: 12 };
  R.fx = (t) => { SI.dim(.35, '20,10,50'); const k = ss(tGal - .25, tGal + .05, t); TK.phone(W / 2, 600, 470, swipe('playa', 'galaxia', k), { rot: Math.sin(t * 2) * .02 }); finger(lerp(760, 420, k), 720, 1); };
});
// 3b — "y a las tres de la tarde": broad daylight, 3:00 PM on the clock
S(tGal + .45, tTar + .1, 'CI', 'dia', (t) => {
  only(CI, p1, p2, kid); sky('dia'); p1.set(-.6, .03, BZ + .6); p1.draw({ face: 'happy', facing: 1, armL: [60, 40], blink: bl(t, 1), t }); p2.set(.6, .03, BZ); p2.draw({ face: 'smile', facing: -1, blink: bl(t, 2), t }); kid.set(.05, .03, BZ + 1.4); kid.draw({ face: 'happy', facing: 1, ...E.runPose(t, 1.2), t });
  const q = easeOut(tGal + .4, tTar, t); sea(BZ + lerp(6, 5.3, q), 1.45, 50, -40); R.lens = { focus: 5, blur: 4 };
  R.fx = (t) => Q.timeCard('3:00 PM', tTres - .1, t, { y: 330, h: 3, size: 100 });
});
// 3c — "se hace de noche": the galaxy swallows the day
S(tTar + .1, CUT(4), 'CI', 'dia', (t) => {
  const k = easeOut(tTar + .1, tNoc + .15, t); R.mixEnv('dia', 'galaxia', k); only(CI, p1, p2, kid); sky('galaxia', { prev: 'dia', k, deg: 30 }); for (const [c, x, z, f] of [[p1, -.6, .6, 1], [p2, .6, 0, -1], [kid, .05, 1.4, 1]]) { c.set(x, .03, BZ + z); c.draw({ face: k > .4 ? 'terror' : 'awe', facing: f, look: [0, -.8], armL: [140, 10], armR: [-140, -10], t }); }
  sea(BZ + lerp(5.3, 6.6, k), 1.45, 52, -40); R.lens = { focus: 6, blur: 2 };
  R.fx = (t) => Q.timeCard('3:00 PM', 0, t, { y: 200, h: 3, size: 76 });
});
// 4 — "La gente grita,"
S(CUT(4), CUT(5), 'CI', 'galaxia', (t) => {
  only(CI, p1, p2, p3, p4); sky('galaxia', { deg: 30 }); [[p1, -.35, 1.2, -1], [p2, .4, 1.0, 1], [p3, .05, -.6, 1], [p4, -.75, -1.2, 1]].forEach(([c, x, z, f], i) => { c.set(x + f * (t - CUT(4)) * .35, .03, BZ + z); c.draw({ face: 'scream', facing: f, ...E.runPose(t + i * .2, 1.6), armL: [160, 10], armR: [-160, -10], mouthOpen: .8 + .2 * Math.sin(t * 30), sticker: 'sweat', stickerK: 1.2, t }); });
  sea(BZ + 5.6, 1.5, 50, 20, 0, shake(t, CUT(4), .5, .9)); R.lens = { focus: 4.5, blur: 5 };
  R.fx = (t) => X.speech('¡AAAH!', 300, 330, 110, CUT(4) + .05, t);
});
// 5 — "los pájaros se duermen": three birds nod off on the wire
S(CUT(5), CUT(6), 'CI', 'galaxia', (t) => {
  only(CI); sky('galaxia', { deg: 34, el: 16 }); sea(BZ + 5, 2.4, 50, -170); R.lens = { focus: 400, blur: 2 };
  R.fx = (t) => { ctx.save(); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-20, 1000); ctx.quadraticCurveTo(W / 2, 1070, W + 20, 1000); ctx.stroke(); ctx.restore(); const tip = ss(CUT(5) + .75, CUT(5) + 1.0, t);
    sleepy(215, 1010, 1.15, '#3a8ae0', '#ffd8a0', t, 0); sleepy(540, 1030, 1.35, '#e8506a', '#ffe8d0', t, 1); ctx.save(); ctx.translate(860, 1015); ctx.rotate(tip * 1.5); sleepy(0, 0, 1.05, '#3ab870', '#f8f0b0', t, 2); ctx.restore(); X.zzz(330, 740, t, 1, 1.5); X.zzz(680, 700, t + .4, 1, 1.7); };
});
// 6 — "y tú te mueres de risa."
S(CUT(6), CUT(7), 'CI', 'galaxia', (t) => {
  only(CI, yo); sky('galaxia', { az: -4 }); const b = Math.abs(Math.sin(t * 11)); yo.set(0, .03, BZ + 1.6); yo.draw({ face: 'happy', facing: 1, lean: -12 + b * 8, back: false, armL: [40, 100], armR: [-60, 70], mouthOpen: .6 + .4 * b, sticker: 'tear', stickerK: 1.1, t });
  const q = easeOut(CUT(6), CUT(7), t); sea(BZ + lerp(5, 4.4, q), 1.45, 48, 0); R.lens = { focus: 3, blur: 5 };
  R.fx = (t) => { for (let i = 0; i < 6; i++) { const a = t - CUT(6) - i * .17; if (a < 0) continue; E.bigText('JA', 190 + (i % 2) * 700 + (i % 3) * 20, 620 - i * 78 - a * 60, 100 - i * 4, { color: i % 2 ? '#ffd23f' : '#ffffff', stroke: INK, rot: (i % 2 ? .2 : -.2), scale: backOut(0, .18, a) }); } };
});
// 7 — "Pones un meme de tu gato"
const tMeme = T(7, 'meme'), tGt = T(7, 'gato');
S(CUT(7), CUT(8), 'CU', 'cuarto', (t) => {
  only(CU); winSky('galaxia'); cam(v3(.2, 1.6, 2.2), v3(-.1, 1.5, -.6), 46); R.lens = { focus: 12, blur: 12 };
  R.fx = (t) => { SI.dim(.35, '20,10,50'); const k = ss(tMeme - .2, tMeme + .1, t); TK.phone(W / 2, 600, 480, swipe('galaxia', 'gato', k, { lx: Math.sin(t * 3) * .6, ly: .2 }), { rot: Math.sin(t * 2) * .02 }); if (k > .9) { E.bigText('CUANDO ES LUNES', W / 2, 890, 62, { color: '#ffffff', stroke: '#000', scale: backOut(tMeme + .1, tMeme + .3, t) }); } finger(lerp(lerp(760, 430, k), 1000, ss(tMeme + .12, tMeme + .35, t)), lerp(730, 1010, ss(tMeme + .12, tMeme + .35, t)), 1); };
});
// 8a — "y ahora hay un gato gigante": he rises out of the sea
const tGig = T(8, 'gigante'), tMir = T(8, 'mirando'), tMil = T(8, 'ocho'), tPer = T(8, 'personas');
S(CUT(8), tMir - .1, 'CI', 'gato', (t) => {
  const k = easeOut(CUT(8) + .1, tGig + .3, t); only(CI, p1, p2, kid); sky('gato', { el: lerp(-16, EL - 1, k), deg: 26, art: { lx: 0, ly: .5, blink: 0 } }); [[p1, -.7, .4], [p2, .7, .2], [kid, 0, 1.2]].forEach(([c, x, z], i) => { c.set(x, .03, BZ + z); c.draw({ back: true, facing: i % 2 ? 1 : -1, armL: [130 + 10 * Math.sin(t * 9), 10], armR: [-130, -10], t }); });
  sea(BZ + 6.2, 1.5, 52, -110, 0, shake(t, CUT(8) + .1, .7, 1.4)); R.lens = { focus: 7, blur: 2 };
});
// 8b — "mirando a ocho mil": his pupils sweep over us
S(tMir - .1, tMil + .15, 'CI', 'gato', (t) => {
  only(CI, p3); sky('gato', { el: 14, deg: 28, art: { lx: Math.round(Math.sin((t - tMir) * 5) * 8) / 8, ly: .7, pupil: 112 } }); p3.set(.45, .03, BZ + 1.2); p3.draw({ back: true, facing: 1, armL: [20, 10], armR: [-20, -10], sticker: 'shiver', stickerK: 1.1, t });
  const q = easeOut(tMir, tMil, t); sea(BZ + 5, 1.5, lerp(50, 42, q), -110); R.lens = { focus: 300, blur: 2 };
});
// 8c — "millones de personas": the planet, and him behind it
S(tMil + .15, CUT(9), 'SP', 'esp', (t) => {
  only(SP); bigM.visible = true; earth.paint({}); const q = easeOut(tMil, CUT(9), t); bigM.position.y = lerp(2, 12.5, q); earth.G.rotation.y = 1 + t * .3; earth.glow(1.2, '#5ab4ff'); cam(v3(0, 2, 27), v3(0, 3.4, 0), 50, 0, 60);
  R.fx = (t) => { const n = Math.round(8e9 * ss(tMil + .1, tPer, t)); F.pill(n.toLocaleString('en-US'), W / 2, 1420, 96, '#1a2a6a', tMil + .2, t); if (t > tPer) E.bigText('PERSONAS', W / 2, 1560, 90, { color: '#ffd23f', stroke: INK, scale: backOut(tPer, tPer + .2, t) }); };
});
// 9 — "Sales en todas las noticias."
const drawTv = (t) => { const { g, t: tx } = tv.userData; g.save(); SI.BACK.gato(g, 1000, 700); SI.cat2d(g, 640, 330, .62, { lx: Math.sin(t * 2) * .7, ly: .6 }); g.fillStyle = '#e0261c'; g.fillRect(0, 575, 1000, 125); TK.text(g, 'GATO GIGANTE EN EL CIELO', 500, 640, 68, '#ffffff'); g.fillStyle = '#ffd23f'; g.fillRect(28, 28, 300, 82); TK.text(g, 'EN VIVO', 178, 72, 60, '#1a1020'); g.restore(); tx.needsUpdate = true; };
const tNot = T(9, 'noticias');
S(CUT(9), tNot - .1, 'NW', 'tele', (t) => {
  drawTv(t); only(NW, news); news.set(-.1, .3, -.7); news.draw({ face: 'awe', facing: 1, armL: [120, 20], mouthOpen: SI.talk(t, CUT(9), tNot), blink: bl(t, 2), t }); const q = easeOut(CUT(9), tNot, t); cam(v3(lerp(.5, .1, q), 1.8, 5.6), v3(0, 2.0, -.7), 50, 0, 60); R.lens = { focus: 5.2, blur: 3 };
});
S(tNot - .1, CUT(10), 'CU', 'cuarto', (t) => {
  only(CU, yo); winSky('gato'); yo.set(0, 0, -.4); yo.draw({ face: 'shock', facing: 1, armL: [150, -60], armR: [-150, 60], sticker: 'exclaim', stickerK: 1.2, t }); const q = easeOut(tNot, CUT(10), t); cam(v3(.1, 1.6, lerp(3.2, 2.7, q)), v3(0, 1.62, -.4), 46, shake(t, tNot, .4, .3), 60); R.lens = { focus: 3.2, blur: 9 };
  R.fx = (t) => { const k = easeOut(tNot - .1, tNot + .2, t); ctx.save(); ctx.translate((1 - k) * -W, 0); ctx.fillStyle = '#e0261c'; ctx.fillRect(0, 1370, W, 130); ctx.fillStyle = '#12141c'; ctx.fillRect(0, 1500, W, 100); TK.text(ctx, '¡ÚLTIMA HORA!', W / 2, 1437, 92, '#ffffff'); TK.text(ctx, 'ESTE ES EL RESPONSABLE', W / 2, 1551, 60, '#ffd23f'); ctx.restore(); ctx.save(); ctx.lineWidth = 14; ctx.strokeStyle = '#ff3b30'; ctx.setLineDash([60, 36]); ctx.lineDashOffset = t * 90; ctx.beginPath(); const [hx, hy] = Q.headTop(yo, 0); ctx.arc(hx, hy + SI.ppm(yo) * .32, SI.ppm(yo) * .46 * k, 0, 7); ctx.stroke(); ctx.restore(); };
});
// 10 — "Los gobiernos te buscan." agents sweep the beach; the poster
const tBus = T(10, 'buscan');
S(CUT(10), tBus - .1, 'CI', 'raro', (t) => {
  only(CI, ...ag); sky('gato', { art: { lx: -.3, ly: .8 } }); ag.forEach((c, i) => { const x = [-.65, .7, .05][i]; c.set(x, .03, BZ + [1.4, 1.1, .1][i] + (t - CUT(10)) * .9); c.draw({ face: 'suspicious', facing: i === 1 ? -1 : 1, ...E.walkPose(t + i * .1, 1.6), armL: [62 + Math.sin(t * 5 + i) * 12, 20], extra: (g, J) => { shades(g, J); torch(g, J); }, t }); });
  sea(BZ + 6.4, 1.35, 50, 30); R.lens = { focus: 5, blur: 5 }; R.fx = (t) => F.alarm(t, .7);
});
S(tBus - .1, CUT(11), 'CI', 'raro', (t) => {
  only(CI, ag[0]); yo.draw({ face: 'cheeky', facing: 1, t: 0 }); sky('gato', { art: { lx: .5, ly: .8 } }); sea(BZ + 5.4, 1.5, 50, 0); ag[0].set(-.6, .03, BZ + 1); ag[0].draw({ face: 'suspicious', facing: 1, armL: [95, 0], extra: shades, t }); R.lens = { focus: 12, blur: 10 };
  R.fx = (t) => { const k = backOut(tBus - .1, tBus + .14, t); ctx.save(); ctx.translate(W / 2, 640); ctx.rotate(-.05); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.fillStyle = '#f4dfb0'; ctx.fillRect(-330, -450, 660, 900); ctx.shadowColor = 'transparent'; ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.strokeRect(-330, -450, 660, 900); TK.text(ctx, 'SE BUSCA', 0, -365, 124, '#7a1a10'); ctx.fillStyle = '#b8d8e8'; ctx.fillRect(-250, -280, 500, 470); ctx.save(); ctx.beginPath(); ctx.rect(-250, -280, 500, 470); ctx.clip(); ctx.drawImage(yo.c, 90, 110, 420, 470, -262, -262, 524, 586); ctx.restore(); ctx.strokeRect(-250, -280, 500, 470); TK.text(ctx, 'POR ROMPER EL CIELO', 0, 260, 52, INK); TK.text(ctx, '$1,000,000', 0, 355, 104, '#1a7a3a'); ctx.restore(); };
});
// 11 — "Asustado, intentas arreglarlo," hiding behind the palms, swiping like mad; the sky glitches
const tInt = T(11, 'intentas');
S(CUT(11), tInt + .1, 'CI', 'raro', (t) => {
  only(CI, yo); sky('gato', { art: { lx: 0, ly: 1 } }); yo.set(0, .03, BZ + 1.6); yo.draw({ face: 'scared', facing: 1, look: [.2, .5], armL: [38, 108], armR: [-40, 100], extra: holdPhone('gato'), sticker: 'sweat', stickerK: 1.4, t });
  const q = easeOut(CUT(11), tInt, t); sea(BZ + lerp(5, 4.5, q), 1.5, 48, 20); R.lens = { focus: 3.2, blur: 6 };
});
S(tInt + .1, CUT(12), 'CI', 'raro', (t) => {
  const n = Math.floor((t - tInt) * 7), a = KINDS[n % 4], b = KINDS[(n + 1) % 4], k = ((t - tInt) * 7) % 1; R.mixEnv(b, b, 1); only(CI, yo); sky(b); yo.set(-.5, .03, BZ + .8); yo.draw({ face: 'terror', facing: 1, look: [.3, .6], armL: [38, 108], armR: [-40, 100], extra: holdPhone(b), sticker: 'sweat', stickerK: 1.3, t });
  sea(BZ + 5.2, 1.5, 50, -60, 0, shake(t, tInt, .5, 1.6)); R.lens = { focus: 4.4, blur: 4 };
  R.fx = (t) => { TK.phone(720, 1560, 300, swipe(a, b, ss(0, .6, k)), { rot: .08 + Math.sin(t * 40) * .03 }); finger(lerp(850, 640, ss(0, .6, k)), 1580, 1); };
});
// 12 — "pero el celular se te cae": it slips, tumbling in slow motion
const tCae = T(12, 'cae');
S(CUT(12), T(12, 'celular') + .15, 'CI', 'raro', (t) => {
  only(CI, yo); sky('gato', { art: { lx: 0, ly: 1 } }); const k = ss(CUT(12) + .1, T(12, 'celular') + .15, t); yo.set(0, .03, BZ + 1.4); yo.draw({ face: 'scream', facing: 1, look: [.4, .8], armL: [110, 10], armR: [-120, -10], t }); sea(BZ + 5, 1.5, 48, 10); R.lens = { focus: 3.6, blur: 5 };
  R.fx = (t) => TK.phone(lerp(760, 800, k), lerp(900, 1180, k * k) - Math.sin(k * 3.1) * 200, 170, SI.wall('gato'), { rot: k * 2.4 });
});
S(T(12, 'celular') + .15, CUT(13), 'CI', 'raro', (t) => {
  only(CI, yo); sky('gato', { art: { lx: 0, ly: 1 } }); yo.set(.1, .03, BZ + .4); yo.draw({ face: 'terror', facing: 1, look: [0, 1], armL: [95, 0], armR: [-95, 0], t }); const u = clamp((t - T(12, 'celular') - .15) / (CUT(13) - T(12, 'celular') - .15)); cam(v3(0, .9, BZ + 4.6), v3(0, 1.6, BZ), 56, 0, 120); R.lens = { focus: 5, blur: 6 };
  R.fx = (t) => { F.wind && F.fallLines(t, .5, 22); TK.phone(W / 2 + Math.sin(u * 4) * 60, lerp(420, 1500, u * u), lerp(300, 380, u), SI.wall('gato', { ly: -1 }), { rot: -.6 + u * 3.6 }); TK.sticker('¡NOOO!', W / 2, 260, 150, '#ff5a4a', tCae - .15, t, -.06); };
});
// 13 — "y la pantalla se quiebra." impact, cracks, shards
const tQui = T(13, 'quiebra');
S(CUT(13), CUT(14), 'CI', 'raro', (t) => {
  only(CI); sky('gato'); const hit = CUT(13) + .22, h2 = tQui; cam(v3(0, 2.2, BZ + 3), v3(0, 0, BZ + 1.2), 46, shake(t, hit, 1.6, .5) + shake(t, h2, 1, .4), 0); R.lens = { focus: 2.8, blur: 5 };
  R.fx = (t) => { const d = easeOut(CUT(13), hit, t), k = t < h2 ? .35 * ss(hit, hit + .1, t) : lerp(.45, 1, easeOut(h2, h2 + .3, t)); TK.phone(W / 2, lerp(100, 610, d * d), 490, (g, w, h) => { SI.wall('gato', { crack: k, lx: 0, ly: -.6, pupil: 60 })(g, w, h); if (t > h2 && Math.sin(t * 70) > .3) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, (t * 900) % h, w, 60); } }, { rot: .1 }); E.flash(.7 * (1 - ss(h2, h2 + .25, t))); X.shards(t, hit, W / 2, 700, { n: 18 }); X.shards(t, h2, W / 2 + 40, 520, { n: 34 }); TK.sticker('¡CRAC!', W / 2 - 40, 1420, 190, '#ffffff', h2, t, -.1); };
});
// 14 — "Miras hacia arriba, muy despacio."
const tMuy = T(14, 'muy');
S(CUT(14), tMuy - .05, 'CI', 'raro', (t) => {
  only(CI, yo); sky(t > CUT(14) + .25 && (t > CUT(14) + .8 || Math.sin(t * 45) > 0) ? 'roto' : 'gato'); const k = ss(CUT(14) + .2, tMuy, t); yo.set(0, .03, BZ + 1.8); yo.draw({ face: 'scared', facing: 1, look: [0, lerp(1, -1, k)], headTilt: lerp(10, -10, k), armL: [15, 10], armR: [-15, -10], sticker: 'sweat', stickerK: 1.2, t });
  sea(BZ + lerp(5.4, 4.8, k), 1.5, 46, 60); R.lens = { focus: 2.4, blur: 8 };
});
S(tMuy - .05, CUT(15), 'CI', 'raro', (t) => { // slow tilt up from his back to the sky, darkness gathering
  const k = E.smooth ? E.smooth(clamp((t - tMuy) / (CUT(15) - tMuy))) : ss(tMuy, CUT(15), t); only(CI, yo); sky('roto'); R.mixEnv('raro', 'galaxia', k * .5); yo.set(0, .03, BZ + .8); yo.draw({ back: true, facing: 1, headTilt: -8 * k, armL: [12, 6], armR: [-12, -6], t });
  SK.crack({ grow: .06 + .2 * Math.round(k * 10) / 10, open: 0, el: 25, deg: 38 }); cam(v3(0, 1.3, BZ + 4.6), v3(0, lerp(-2.5, 4.6, k), BZ - 18), 50, 0, 0); R.lens = { focus: 4, blur: 3 }; R.fx = () => SI.dim(.08 * k);
});
// 15 — "El cielo también tiene una grieta." it rips across
const tGri = T(15, 'grieta'), tTam = T(15, 'también');
const crackShot = (o) => { SK.crack({ el: 16, deg: 40, ...o }); }, q20 = (v) => Math.round(v * 24) / 24;
S(CUT(15), tGri - .15, 'CI', 'raro', (t) => {
  only(CI, yo); sky('roto'); const k = easeOut(CUT(15) + .1, tTam + .5, t); crackShot({ grow: q20(lerp(.26, 1, k)), open: 0 }); yo.set(.0, .03, BZ + .6); yo.draw({ back: true, facing: 1, armL: [25, 10], armR: [-25, -10], t });
  sea(BZ + 5.4, 1.4, 52, -60, 0, shake(t, CUT(15) + .1, 1, .8)); R.lens = { focus: 5, blur: 2 }; 
});
S(tGri - .15, CUT(16), 'CI', 'raro', (t) => {
  only(CI, yo, p1); sky('roto'); crackShot({ grow: 1, open: q20(.16 * ss(tGri, CUT(16), t)), az: -5 }); yo.set(-.4, .03, BZ + 1.7); yo.draw({ face: 'terror', facing: 1, look: [.2, -1], extra: holdPhone('gato', 1), armL: [40, 105], t }); p1.set(.7, .03, BZ + .5); p1.draw({ face: 'shock', facing: -1, look: [0, -1], armL: [150, -60], armR: [-150, 60], t });
  sea(BZ + 5.3, 1.45, 50, 30, 0, shake(t, tGri, .8, .5)); R.lens = { focus: 3.8, blur: 4 }; R.fx = (t) => { X.shards(t, tGri, W / 2, 420, { n: 22 }); };
});
// 16 — "Y algo, del otro lado," the gap opens on the dark; fingers curl over the edge
const tOtr = T(16, 'otro');
S(CUT(16), CUT(17), 'CI', 'raro', (t) => {
  R.mixEnv('raro', 'galaxia', .6); only(CI, yo, kid); sky('roto'); crackShot({ grow: 1, open: q20(lerp(.2, .75, easeOut(CUT(16), tOtr + .3, t))), fingers: q20(ss(tOtr - .1, tOtr + .5, t)), deg: 44 }); yo.set(-.35, .03, BZ + .6); yo.draw({ back: true, facing: 1, armL: [30, 10], armR: [-30, -10], sticker: 'shiver', stickerK: 1.1, t }); kid.set(.45, .03, BZ + .9); kid.draw({ back: true, facing: -1, armL: [140, -40], armR: [-140, 40], t });
  const q = easeOut(CUT(16), CUT(17), t); sea(BZ + 5.4, 1.4, lerp(54, 48, q), -80, 0, shake(t, tOtr, .6, .6)); R.lens = { focus: 300, blur: 2 }; 
});
// 17 — "acaba de asomarse." an eye the size of the sky
const tAso = T(17, 'asomarse');
S(CUT(17), CUT(18), 'CI', 'raro', (t) => {
  R.mixEnv('raro', 'galaxia', .7); only(CI, yo); sky('roto'); const e = q20(easeOut(tAso - .25, tAso + .15, t)), lk = t > tAso + .45 ? 1 : 0; crackShot({ grow: 1, open: 1, fingers: 1, eye: e, slide: q20(ss(tAso - .35, tAso + .1, t)), lx: lk ? .25 : -.6, ly: lk ? .9 : 0, pupil: lk ? .28 : .5, deg: 40, el: 14 }); yo.set(0, .03, BZ + .4); yo.draw({ back: true, facing: 1, armL: [40, 20], armR: [-40, -20], sticker: 'shiver', stickerK: 1.2, t });
  const q = easeOut(tAso, CUT(18), t); sea(BZ + 5.4, 1.4, lerp(54, 47, q), -70, 0, shake(t, tAso, 1.2, .6)); R.lens = { focus: 300, blur: 1.5 }; R.fx = (t) => { E.flash(.4 * (1 - ss(tAso, tAso + .2, t)), '200,160,255'); };
});
// 18 — "¿Qué fondo de pantalla pondrías tú?" he offers you the phones; the eye still watches
const tPon = T(18, 'pondrías');
S(CUT(18), END, 'CI', 'raro', (t) => {
  only(CI, yo); sky('roto'); crackShot({ grow: 1, open: 1, fingers: 1, eye: Math.sin(t * 2.3) > .97 ? .1 : 1, lx: 0, ly: .9, pupil: .4, el: 13, deg: 34, az: 2 }); yo.set(0, .03, BZ + 1.5); yo.draw({ face: t > tPon ? 'grin' : 'worried', facing: 1, look: [0, 0], armL: [110, 20], armR: [-110, -20], mouthOpen: SI.talk(t, CUT(18), T(18, 'tú?')), blink: bl(t, 3), sticker: 'sweat', stickerK: 1.1, t });
  sea(BZ + 5.6, 1.4, 50, -30); R.lens = { focus: 4.1, blur: 3 };
  R.fx = (t) => { ['playa', 'galaxia', 'gato'].forEach((k, i) => { const p = backOut(CUT(18) + .25 + i * .16, CUT(18) + .5 + i * .16, t); if (p > 0) TK.phone(210 + i * 330, 1560 + Math.sin(t * 4 + i) * 10, 220, SI.wall(k, { ly: 0 }), { scale: p, rot: (i - 1) * .07 }); }); TK.blackout(ss(END - .3, END, t)); };
});

R.run({ CU, CI, PA, SP, NW }, END, WD);
