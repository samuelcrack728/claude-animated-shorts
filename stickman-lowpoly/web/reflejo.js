// NO ABRAS LA PUERTA — guion del usuario (terror corto, 2026-12-23), cartoon 3D, cuerpo v2, cámara y grado RicksClips
// medidos (encuadre keep), narrador Jorge, 60 fps.
// Escenarios: ciudad de neón a las 3 a. m., el apartamento de Mateo (cama, puerta con mirilla y un espejo que es un hueco
// con otra habitación detrás: el reflejo es otro muñeco que se mueve por su cuenta) y el pasillo visto por la mirilla.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as G6 from './giro6.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
const { T, CUT, SEG, SEGE, WD, WJ } = await K.timing('reflejo'); const END = WJ.duration + .35;

const CT = TK.city({ kind: 'neon', seed: 7, tall: 26 }), CI = CT.G;
// ---------- the apartment: the back wall has a real opening behind the mirror frame ----------
const AP = new THREE.Group(), WALL = '#6a7ad0', MX = .72, MY0 = .22, MY1 = 2.62, DX = 2.35;
{ const fl = L.pbox(12, .2, 9, '#a06a48', 'wood', { scale: .8 }); fl.position.set(0, -.1, 1.4); AP.add(fl);
  for (const [w, h, x, y] of [[5.3, 6, -MX - 2.65, 3], [5.3, 6, MX + 2.65, 3], [2 * MX, MY0, 0, MY0 / 2], [2 * MX, 6 - MY1, 0, (6 + MY1) / 2]]) { const b = L.pbox(w, h, .16, WALL, 'plaster', { scale: .5 }); b.position.set(x, y, -3); AP.add(b); }
  for (const s of [-1, 1]) { const b = L.pbox(.2, 6, 9, '#5868b8', 'plaster', { scale: .5 }); b.position.set(s * 5.2, 3, 1.4); AP.add(b); }
  for (const [w, x] of [[4.4, -MX - 2.3], [.75, MX + .45], [2.1, 4.1]]) { const k = L.pbox(w, .24, .05, '#e8e4f4', 'grain'); k.position.set(x, .12, -2.9); AP.add(k); }
  const rug = L.pmesh(new THREE.CylinderGeometry(1.5, 1.5, .03, 40), L.paint('#d8506a', 'grain', { scale: .8 }), false); rug.position.set(0, .015, -1.1); AP.add(rug); }
// mirror frame + the world on the other side
{ const g = '#e0a83a'; for (const [w, h, x, y] of [[.14, MY1 - MY0 + .28, -MX - .06, (MY0 + MY1) / 2], [.14, MY1 - MY0 + .28, MX + .06, (MY0 + MY1) / 2], [2 * MX + .26, .14, 0, MY1 + .06], [2 * MX + .26, .14, 0, MY0 - .06]]) { const b = L.rbox(w, h, .2, .05, g, 'metal', { metal: .15, rough: .35, emissive: '#8a5a10', ei: .2 }); b.position.set(x, y, -2.88); AP.add(b); }
  const top = L.pmesh(new THREE.SphereGeometry(.16, 18, 12), L.paint(g, 'metal', { metal: .15, rough: .35 })); top.position.set(0, MY1 + .18, -2.88); AP.add(top);
  const fl = L.pbox(9, .2, 7, '#6a5a78', 'wood', { scale: .8 }); fl.position.set(0, MY0 - .32, -6.6); AP.add(fl); const bk = L.pbox(9, 6, .2, '#3f5490', 'plaster', { scale: .5 }); bk.position.set(0, 3, -9.2); AP.add(bk);
  for (const s of [-1, 1]) { const b = L.pbox(.2, 6, 6.4, '#38497e', 'plaster', { scale: .5 }); b.position.set(s * 3.4, 3, -6.2); AP.add(b); } }
const glass = new THREE.Mesh(new THREE.PlaneGeometry(2 * MX, MY1 - MY0), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: .3, toneMapped: false, map: TK.canvasTex(256, 440, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(140,200,255,.25)'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.75)'; for (const [x, k] of [[10, 34], [70, 14]]) { g.beginPath(); g.moveTo(x, h * .42); g.lineTo(x + k, h * .42); g.lineTo(x + k + 120, 0); g.lineTo(x + 120, 0); g.closePath(); g.fill(); } }).t }));
glass.position.set(0, (MY0 + MY1) / 2, -2.93); AP.add(glass);
const mirLt = new THREE.PointLight('#8fb8ff', 5, 6, 1.5); mirLt.position.set(0, 3.2, -4.4); AP.add(mirLt);
// front door with peephole, chain and a strip of light below
const door = new THREE.Group(); door.position.set(DX, 0, -2.9); AP.add(door);
{ const f = L.pbox(1.6, 2.72, .1, '#e8e4f4', 'wood'); f.position.y = 1.36; door.add(f); const l = L.pbox(1.34, 2.54, .12, '#c8503a', 'wood', { scale: 1 }); l.position.set(0, 1.27, .04); door.add(l);
  for (const y of [.62, 1.9]) { const p = L.rbox(.96, .8, .04, .03, '#d8644a', 'wood'); p.position.set(0, y, .11); door.add(p); }
  const pr = L.pmesh(new THREE.TorusGeometry(.055, .02, 10, 24), L.paint('#ffd048', 'metal', { metal: .2, rough: .3, emissive: '#a86a10', ei: .4 })); pr.position.set(0, 1.62, .15); door.add(pr); const ph = new THREE.Mesh(new THREE.CircleGeometry(.05, 20), new THREE.MeshBasicMaterial({ color: '#d8f0ff', toneMapped: false })); ph.position.set(0, 1.62, .148); door.add(ph);
  const kn = L.pmesh(new THREE.SphereGeometry(.075, 14, 10), L.paint('#ffd048', 'metal', { metal: .2, rough: .3 })); kn.position.set(.5, 1.2, .17); door.add(kn); const gp = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .05), new THREE.MeshBasicMaterial({ color: '#ffe2a0', toneMapped: false })); gp.position.set(0, .03, .11); door.add(gp); }
const strip = new THREE.PointLight('#ffcf80', 2.2, 3, 1.5); strip.position.set(DX, .2, -2.3); AP.add(strip);
// window to the neon city, bed (side-on), night stand and lamp
const winB = TK.board(300, 300, 1.8, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#10104a'); gr.addColorStop(1, '#6a3a9a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#fff4c8'; g.beginPath(); g.arc(220, 66, 34, 0, 7); g.fill(); E.srand(3); for (let i = 0; i < 6; i++) { const x = i * 52 - 6, hh = E.rr(90, 190); g.fillStyle = '#1a1840'; g.fillRect(x, h - hh, 46, hh); for (let a = 0; a < 2; a++) for (let c = 0; c < 5; c++) if (E.rnd() < .5) { g.fillStyle = ['#ffd84a', '#ff5ad0', '#4ae8ff'][(a + c + i) % 3]; g.fillRect(x + 8 + a * 18, h - hh + 14 + c * 26, 10, 13); } } }, { glow: true });
winB.position.set(-3.1, 3.1, -2.9); AP.add(winB); for (const [w, h, x, y] of [[2, .12, -3.1, 4.02], [2, .12, -3.1, 2.18], [.12, 1.95, -4.02, 3.1], [.12, 1.95, -2.18, 3.1], [.08, 1.8, -3.1, 3.1]]) { const b = L.pbox(w, h, .14, '#e8e4f4', 'wood'); b.position.set(x, y, -2.86); AP.add(b); }
{ const hb = L.rbox(.16, 1.5, 1.7, .07, '#5a3a8a', 'wood'); hb.position.set(-4.55, .75, -1.75); AP.add(hb); const m = L.rbox(2.9, .62, 1.6, .12, '#f4f0fa', 'grain'); m.position.set(-3.05, .38, -1.75); AP.add(m); const bl = L.rbox(2.3, .74, 1.7, .14, '#f0a83a', 'grain', { scale: 1 }); bl.position.set(-2.75, .4, -1.75); AP.add(bl); const pl = L.rbox(.5, .42, 1.0, .16, '#ffffff', 'grain'); pl.position.set(-4.2, .86, -1.85); AP.add(pl); }
const bedLt = new THREE.PointLight('#8fd0ff', 0, 4, 1.4); bedLt.position.set(-2.9, 1.5, -.7); AP.add(bedLt);
const lamp = new THREE.PointLight('#ffb878', 5, 9, 1.5); lamp.position.set(1.2, 3.6, .2); AP.add(lamp);

// ---------- the hallway outside ----------
const CO = new THREE.Group(); { const fl = L.pbox(16, .2, 4.4, '#8a2f3f', 'grain', { scale: 1 }); fl.position.set(0, -.1, .2); CO.add(fl); const bk = L.pbox(16, 5, .2, '#c8b07a', 'plaster', { scale: .5 }); bk.position.set(0, 2.5, -1.9); CO.add(bk); const wn = L.pbox(16, 1.1, .08, '#7a4a30', 'wood', { scale: .7 }); wn.position.set(0, .55, -1.77); CO.add(wn); const ce = L.pbox(16, .2, 6, '#e8dcc0', 'plaster'); ce.position.set(0, 3.7, 0); CO.add(ce);
  for (const [x, n] of [[-1.7, '11'], [1.7, '13']]) { const f = L.pbox(1.3, 2.6, .1, '#f0e4c8', 'wood'); f.position.set(x, 1.3, -1.76); CO.add(f); const d = L.pbox(1.08, 2.44, .1, '#4a6a5a', 'wood', { scale: 1 }); d.position.set(x, 1.22, -1.72); CO.add(d); const s = TK.board(120, 80, .36, (g, w, h) => { g.fillStyle = '#ffd048'; g.fillRect(0, 0, w, h); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(4, 4, w - 8, h - 8); TK.text(g, n, w / 2, h / 2 + 3, 54, INK); }); s.position.set(x, 2.0, -1.64); CO.add(s); } }
const coLt = new THREE.PointLight('#ffe0a0', 9, 9, 1.4); coLt.position.set(0, 3.2, .6); CO.add(coLt);

// ---------- cast: three copies of the same boy ----------
const LOOK = { cw: 760, shirt: '#58b8d8', pants: '#58b8d8', outfit: 'polo', outfitColor: '#ffffff', pattern: 'stripes', patternColor: '#e8f8ff', hair: { color: '#4a2a18', style: 'messy' }, h: 1.72, seed: 33 };
const mat = new Toon({ ...LOOK }), dbl = new Toon({ ...LOOK }), ref = new Toon({ ...LOOK });
const cast = [mat, dbl, ref];
const only = (set, ...vis) => { bedLt.intensity = 0; cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); c.shadow.visible = true; }); };
const phoneH = (arm = 1, on = true) => (g, J) => { const [x, y] = J.arms[arm][2]; g.save(); g.translate(x, y - 14); if (on) { const gr = g.createRadialGradient(0, 0, 10, 0, 0, 130); gr.addColorStop(0, 'rgba(140,220,255,.75)'); gr.addColorStop(1, 'rgba(120,200,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 130, 0, 7); g.fill(); } g.rotate(-.1); g.fillStyle = '#16141c'; g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.roundRect(-24, -44, 48, 82, 9); g.fill(); g.stroke(); g.fillStyle = on ? '#8fe0ff' : '#2a3040'; g.fillRect(-17, -36, 34, 62); g.restore(); };
const talk = (t, a, b) => t > a && t < b ? .35 + .65 * Math.abs(Math.sin(t * 27)) : 0;
const walk = (t, s = 1, a = 1) => E.walkPose(t, s, a);
const K01 = (a, b, t) => easeOut(a, b, t);
const inBed = (p) => { mat.set(-2.75, -.12, -1.95); mat.shadow.visible = false; mat.draw(p); };

const ENV = {
  neon: { ...CT.env, exposure: 1.3 },
  apto: { skyTop: '#0a0a1c', skyBot: '#14142a', fog: null, hemiSky: '#a8b4ff', hemiGround: '#4a3a5a', hemiI: 1.25, sunI: 1.0, sunColor: '#c8d4ff', sunDir: [.5, .9, .8], exposure: 1.3, tint: '#e8eaff' },
  miedo: { skyTop: '#06060f', skyBot: '#0c0c1a', fog: null, hemiSky: '#8a9cf0', hemiGround: '#2a2440', hemiI: 1.1, sunI: .85, sunColor: '#b0c4ff', sunDir: [-.5, .8, .7], exposure: 1.32, tint: '#dce2ff' },
  pasillo: { skyTop: '#0a0806', skyBot: '#14100a', fog: null, hemiSky: '#ffe8c0', hemiGround: '#5a3a30', hemiI: 1.1, sunI: .8, sunColor: '#ffe0a8', sunDir: [.2, 1, .7], exposure: 1.3, tint: '#fff0d8' },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; coLt.intensity = 9; update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 42, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
const flick = (t) => { const n = Math.sin(t * 37) + Math.sin(t * 23.7); return n > 1.25 ? .25 : 1; };
const buzz = (t, t0, a = 1) => t > t0 && t < t0 + .5 ? Math.sin(t * 150) * 12 * a * (1 - (t - t0) / .5) : 0;
const M = (text, k, o = {}) => ({ text, k, size: 64, ...o });
const phoneShot = (t, t0, msgs, z = 1, o = {}) => { const k = backOut(t0, t0 + .22, t); ctx.fillStyle = 'rgba(6,6,20,.35)'; ctx.fillRect(0, 0, W, H); TK.phone(W / 2 + buzz(t, o.buzz ?? t0), lerp(1700, 725, clamp(k)), 640 * z, G6.selfChat(msgs, t, { name: 'Mi número', time: o.time ?? '3:00 a. m.' }), { rot: .025 * Math.sin(t * 1.8) }); };
const toc = (t, t0, x, y, s = 1) => { if (t < t0 || t > t0 + .5) return; const k = (t - t0) / .5; E.bigText('¡TOC!', x, y, 190 * s, { color: '#ffd23f', stroke: INK, scale: backOut(t0, t0 + .12, t), alpha: 1 - ss(.75, 1, k), rot: Math.sin(t0 * 9) * .14 }); };
const back2 = (t) => { only(AP); cam(v3(.6, 1.7, 1.6), v3(.8, 1.6, -3)); lens = { focus: 1.4, blur: 16 }; };

// ===================== SHOTS =====================
// 0 — "A las tres de la mañana," the neon city asleep; then Mateo's phone lights the bed
const tMat = T(0, 'mateo');
S(0, tMat - .1, 'CI', 'neon', (t) => { only(CI); const k = K01(0, tMat, t); cam(v3(lerp(-15, -13, k), lerp(2.0, 2.6, k), 1.5), v3(6, 7.0, -7), 58); lens = { focus: 14, blur: 2 };
  fx = (t) => { TK.title(t, ['NO ABRAS', 'LA PUERTA'], tMat + 1, ['#ffffff', '#ff3a4a'], 260, 150); F.pill('3:00 A. M.', W / 2, 700, 130, '#16142a', .02, t, '#5af0ff'); }; });
S(tMat - .1, CUT(1), 'AP', 'miedo', (t) => { only(AP, mat); bedLt.intensity = 7; const wk = ss(tMat, tMat + .35, t); inBed({ face: wk < .5 ? 'sleep' : 'worried', facing: 1, look: [.2, .7], headTilt: lerp(12, 0, wk), armL: [lerp(20, 62, wk), lerp(10, 70, wk)], armR: [20, 60], extra: phoneH(), t }); const k = K01(tMat, CUT(1), t); cam(v3(lerp(-2.0, -2.5, k), 1.6, lerp(1.4, .7, k)), v3(-2.65, 1.18, -1.95)); lens = { focus: 3.6, blur: 7 };
  fx = (t) => { const [x, y] = TK.toScreen(-2.35, 1.2, -1.9); F.pulse(x, y, t, T(0, 'mensaje'), '110,220,255', 60, 330); if (t > T(0, 'propio') - .1) X.speech('¿Mi número?', W / 2 + 120, 330, 92, T(0, 'propio') - .1, t); }; });
// 1 — "No abras la puerta"
S(CUT(1), CUT(2), 'AP', 'miedo', (t) => { back2(t); fx = (t) => phoneShot(t, CUT(1), [M('No abras\nla puerta', backOut(SEG(1) - .05, SEG(1) + .15, t), { size: 78 })], 1 + .04 * (t - CUT(1))); });
// 2 — "Pensó que era una broma."
S(CUT(2), CUT(3), 'AP', 'apto', (t) => { only(AP, mat); bedLt.intensity = 5; const h = t > T(2, 'broma') - .35; inBed({ face: h ? 'happy' : 'suspicious', facing: 1, look: [.2, .3], lean: h ? Math.sin(t * 20) * 3 : 0, armL: [50, 80], armR: [20, 60], extra: phoneH(), t }); const k = K01(CUT(2), CUT(3), t); cam(v3(lerp(-3.4, -2.9, k), 1.5, lerp(1.2, .7, k)), v3(-2.7, 1.12, -1.95)); lens = { focus: 2.9, blur: 9 }; fx = (t) => { if (h) E.bigText('JA JA', W / 2 + 190, 380, 120, { color: '#ffd23f', stroke: INK, scale: backOut(T(2, 'broma') - .35, T(2, 'broma') - .1, t), rot: .1 }); }; });
// 3 — "Entonces tocaron."
S(CUT(3), CUT(4), 'AP', 'miedo', (t) => { only(AP); const k = ss(CUT(3), CUT(4), t); cam(v3(lerp(1.2, 1.9, k), 1.5, lerp(3.4, 1.8, k)), v3(DX, 1.4, -2.9), 44); lens = { focus: 4.4, blur: 5 }; });
// 4 — TOC, TOC, TOC
const tk = [T(4, 'toc', 0), T(4, 'toc', 1), T(4, 'toc', 2)];
S(CUT(4), tk[2] - .06, 'AP', 'miedo', (t) => { only(AP); const z = t > tk[1] - .04 ? 1 : 0; const j = [0, 1].reduce((a, i) => a + (t > tk[i] ? Math.exp(-(t - tk[i]) * 13) : 0), 0); cam(v3(DX - .2 + z * .3, 1.55, lerp(.1, -.6, z)), v3(DX, 1.6, -2.9), 46, Math.sin(t * 90) * j * 1.2); lens = { focus: 2.6, blur: 5 };
  fx = (t) => { toc(t, tk[0], W / 2 - 190, 420, 1); toc(t, tk[1], W / 2 + 150, 300, 1.15); for (const q of tk) { const [x, y] = TK.toScreen(DX, 1.3, -2.75); F.pulse(x, y, t, q, '255,210,63', 90, 480); } }; });
S(tk[2] - .06, CUT(5), 'AP', 'miedo', (t) => { only(AP, mat); bedLt.intensity = 6; inBed({ face: 'terror', facing: 1, look: [.6, 0], armL: [60, 80], armR: [-40, -90], extra: phoneH(), sticker: 'sweat', t }); const k = K01(tk[2], CUT(5), t); cam(v3(-2.6, 1.5, lerp(.9, .5, k)), v3(-2.65, 1.22, -1.95), 42, shake(t, tk[2], .6, .3)); lens = { focus: 2.7, blur: 10 }; fx = (t) => toc(t, tk[2], W / 2 + 170, 360, 1); });
// 5/6 — another message: "No hagas ruido"
S(CUT(5), CUT(6), 'AP', 'miedo', (t) => { only(AP, mat); bedLt.intensity = 8; inBed({ face: 'scared', facing: 1, look: [.1, .8], armL: [42, 92 + buzz(t, CUT(5) + .1) * .5], armR: [20, 90], extra: phoneH(), t }); const k = K01(CUT(5), CUT(6), t); cam(v3(-2.2, 1.7, lerp(1.5, 1.1, k)), v3(-2.6, 1.2, -1.95)); lens = { focus: 2.9, blur: 9 }; });
S(CUT(6), CUT(7), 'AP', 'miedo', (t) => { back2(t); fx = (t) => phoneShot(t, CUT(6), [M('No abras\nla puerta', 1), M('No hagas\nruido', backOut(SEG(6) - .05, SEG(6) + .15, t), { size: 78 })], 1 + .04 * (t - CUT(6)), { time: '3:01 a. m.' }); });
// 7 — barefoot to the door
const tHas = T(7, 'hasta');
S(CUT(7), tHas - .1, 'AP', 'miedo', (t) => { only(AP, mat); const k = (t - CUT(7)) / (tHas - CUT(7)); mat.set(lerp(-1.1, -.3, k), 0, -1.2); mat.draw({ ...walk(t, .85, .8), face: 'scared', facing: 1, t }); cam(v3(lerp(-1.0, -.3, k), .5, 1.25), v3(lerp(-1.02, -.24, k), .62, -1.2), 42); lens = { focus: 2.0, blur: 9 }; fx = (t) => { for (let i = 0; i < 3; i++) { const q = CUT(7) + .15 + i * .36; const [x, y] = TK.toScreen(mat.sprite.position.x + .1, .05, -1.2); F.pulse(x, y, t, q, '255,255,255', 30, 170); } }; });
S(tHas - .1, CUT(8), 'AP', 'miedo', (t) => { only(AP, mat); const k = (t - tHas) / (CUT(8) - tHas); mat.set(lerp(1.0, 1.75, clamp(k)), 0, -1.7); mat.draw({ ...walk(t, .9, .7), face: 'scared', facing: 1, look: [.7, 0], lean: 8, armL: [60, 50], armR: [-30, 40], t }); cam(v3(lerp(.7, 1.4, clamp(k)), 1.7, lerp(2.9, 2.3, clamp(k))), v3(1.75, 1.45, -2)); lens = { focus: 4.2, blur: 6 }; });
// 8 — he looks through the peephole
const tAg = T(8, 'agujero');
S(CUT(8), tAg - .15, 'AP', 'miedo', (t) => { only(AP, mat); mat.set(DX - .12, 0, -2.35); mat.draw({ back: true, facing: 1, lean: 5, armL: [150, 10], armR: [-140, -20], t }); const k = K01(CUT(8), tAg, t); cam(v3(lerp(1.4, 1.9, k), 1.75, lerp(.6, .1, k)), v3(DX, 1.5, -2.6)); lens = { focus: 2.9, blur: 7 }; });
S(tAg - .15, CUT(9), 'AP', 'miedo', (t) => { only(AP); const k = easeIn(tAg - .15, CUT(9), t); cam(v3(DX, lerp(1.68, 1.64, k), lerp(-1.3, -2.45, k)), v3(DX, lerp(1.66, 1.65, k), -2.8), 42); lens = { focus: 1.2, blur: 4 }; fx = (t) => { ctx.fillStyle = `rgba(0,0,0,${ss(CUT(9) - .12, CUT(9), t)})`; ctx.fillRect(0, 0, W, H); }; });
// 9 — outside: a boy, shaking, with a phone, his back to us
S(CUT(9), T(9, 'con') - .1, 'CO', 'pasillo', (t) => { only(CO, dbl); coLt.intensity = 9 * flick(t); dbl.set(Math.sin(t * 43) * .018, 0, -.5); dbl.draw({ back: true, facing: -1, lean: -4, armL: [20, 60], armR: [-20, -30], sticker: 'shiver', t }); const k = K01(CUT(9), T(9, 'con'), t); cam(v3(.05, 1.7, lerp(3.0, 2.6, k)), v3(0, 1.3, -.5), 46); lens = { focus: 3.3, blur: 3 }; fx = (t) => G6.peephole(t, lerp(.85, 1.08, k), 470, W / 2, 690); });
S(T(9, 'con') - .1, CUT(10), 'CO', 'pasillo', (t) => { only(CO, dbl); coLt.intensity = 9 * flick(t); dbl.set(Math.sin(t * 43) * .018, 0, -.5); dbl.draw({ back: true, facing: -1, lean: -4, armL: [86, 20 + Math.sin(t * 40) * 4], armR: [-20, -30], extra: phoneH(), t }); const k = K01(T(9, 'con'), CUT(10), t); cam(v3(-.1, 1.6, lerp(3.0, 2.6, k)), v3(-.14, 1.24, -.5), 46); lens = { focus: 2.7, blur: 4 }; fx = (t) => G6.peephole(t, 1.08, 470, W / 2, 690); });
// 10 — "Era él."
S(CUT(10), CUT(11), 'CO', 'pasillo', (t) => { only(CO, dbl); const f = t > SEG(10) + .12; coLt.intensity = 9; dbl.set(0, 0, -.5); dbl.draw(f ? { face: 'terror', facing: 1, look: [0, 0], armL: [60, 70], armR: [-20, -30], extra: phoneH(), t } : { back: true, facing: -1, armL: [80, 20], armR: [-20, -30], extra: phoneH(), t }); const k = ss(SEG(10) + .1, SEG(10) + .35, t); cam(v3(0, 1.55, lerp(2.2, 1.5, k)), v3(0, 1.32, -.5), 46, shake(t, SEG(10) + .12, .8, .35)); lens = { focus: 2.3, blur: 6 };
  fx = (t) => { G6.peephole(t, 1.1, 470, W / 2, 690); E.flash(.7 * (t > SEG(10) + .12 ? 1 - ss(SEG(10) + .12, SEG(10) + .3, t) : 0)); }; });
// 11 — "Misma cara. Misma pijama."
const tPij = T(11, 'misma', 1) - .12;
S(CUT(11), tPij, 'CO', 'pasillo', (t) => { only(CO, dbl); dbl.set(0, 0, -.5); dbl.draw({ face: 'shock', facing: 1, look: [0, 0], armL: [30, 60], armR: [-20, -30], t }); const k = K01(CUT(11), tPij, t); cam(v3(.05, 1.42, lerp(2.3, 1.9, k)), v3(0, 1.42, -.5), 46); lens = { focus: 1.4, blur: 10 }; fx = (t) => { F.pill('MISMA CARA', W / 2, 300, 104, '#c8263a', SEG(11), t); }; });
S(tPij, CUT(12), 'AP', 'miedo', (t) => { only(AP, mat); mat.set(1.9, 0, -1.6); mat.draw({ face: 'shock', facing: 1, look: [0, .9], headTilt: 5, armL: [38, 100], armR: [-38, -100], sticker: 'sweat', t }); const k = K01(tPij, CUT(12), t); cam(v3(1.75, 1.35, lerp(1.4, 1.0, k)), v3(1.9, 1.24, -1.6)); lens = { focus: 2.8, blur: 9 }; fx = (t) => F.pill('MISMA PIJAMA', W / 2, 300, 104, '#c8263a', tPij + .08, t); });
// 12 — the boy outside types
S(CUT(12), CUT(13), 'CO', 'pasillo', (t) => { only(CO, dbl); coLt.intensity = 9 * flick(t); dbl.set(0, 0, -.5); dbl.draw({ face: 'worried', facing: 1, look: [.2, .8], armL: [44, 90 + Math.sin(t * 26) * 5], armR: [20, 88 - Math.sin(t * 26) * 5], extra: phoneH(), t }); const k = K01(CUT(12), CUT(13), t); cam(v3(lerp(-.7, -.3, k), 1.6, lerp(2.9, 2.4, k)), v3(.05, 1.3, -.5)); lens = { focus: 2.8, blur: 6 }; fx = (t) => { for (let i = 0; i < 3; i++) { const q = (t * 1.6 + i / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI); E.bigText('tac', W / 2 + 250 + i * 50, 480 - q * 260, 74, { color: '#8fe0ff', stroke: INK }); ctx.restore(); } }; });
// 13 — "y el celular de Mateo vibró:"
S(CUT(13), CUT(14), 'AP', 'miedo', (t) => { only(AP, mat); const b = buzz(t, T(13, 'vibró') - .1, 1.4); mat.set(1.9 + b * .001, 0, -1.6); mat.draw({ face: 'shock', facing: 1, look: [.2, .7], armL: [52, 84 + b * .6], armR: [-20, -40], extra: phoneH(), t }); const k = K01(CUT(13), CUT(14), t); cam(v3(2.2, 1.45, lerp(1.6, 1.1, k)), v3(1.95, 1.32, -1.6)); lens = { focus: 2.9, blur: 9 }; fx = (t) => { const [x, y] = TK.toScreen(2.25, 1.2, -1.6); F.pulse(x, y, t, T(13, 'vibró') - .1, '110,220,255', 60, 320); if (t > T(13, 'vibró') - .1) E.bigText('BZZZ', W / 2 + 180, 360, 120, { color: '#8fe0ff', stroke: INK, rot: Math.sin(t * 80) * .04 }); }; });
// 14 — "Ya logré salir. Ahora sal tú"
const tAho = T(14, 'ahora');
S(CUT(14), CUT(15), 'AP', 'miedo', (t) => { back2(t); fx = (t) => phoneShot(t, CUT(14), [M('Ya logré\nsalir', backOut(SEG(14) - .05, SEG(14) + .15, t), { size: 78 }), M('Ahora\nsal tú', backOut(tAho - .05, tAho + .15, t), { size: 88, red: true })], 1 + .035 * (t - CUT(14)), { time: '3:03 a. m.', buzz: t > tAho - .1 ? tAho - .05 : CUT(14) }); });
// 15 — he answers: "¿Salir de dónde?"
const tSal = T(15, 'salir');
S(CUT(15), tSal - .1, 'AP', 'miedo', (t) => { only(AP, mat); mat.set(1.9, 0, -1.6); mat.draw({ face: 'scared', facing: 1, look: [.2, .8], armL: [44, 92 + Math.sin(t * 24) * 5], armR: [20, 88 - Math.sin(t * 24) * 5], extra: phoneH(), t }); const k = K01(CUT(15), tSal, t); cam(v3(1.5, 1.5, lerp(1.6, 1.2, k)), v3(2.0, 1.34, -1.6)); lens = { focus: 2.5, blur: 11 }; });
S(tSal - .1, CUT(16), 'AP', 'miedo', (t) => { back2(t); fx = (t) => phoneShot(t, tSal - .3, [M('Ahora\nsal tú', 1, { size: 78, red: true }), M('¿Salir de\ndónde?', backOut(tSal - .02, tSal + .18, t), { size: 78, me: true })], 1 + .04 * (t - tSal), { time: '3:03 a. m.', buzz: -9 }); });
// 16 — three dots
S(CUT(16), CUT(17), 'AP', 'miedo', (t) => { back2(t); fx = (t) => phoneShot(t, -9, [M('¿Salir de\ndónde?', 1, { size: 78, me: true }), M('', backOut(SEG(16) - .05, SEG(16) + .15, t), { dots: true, size: 110 })], 1.1 + .1 * (t - CUT(16)), { time: '3:03 a. m.', buzz: -9 }); });
// 17 — "Y llegó la respuesta:"
S(CUT(17), CUT(18), 'AP', 'miedo', (t) => { only(AP, mat); mat.set(1.9, 0, -1.6); mat.draw({ face: 'shock', facing: 1, look: [.1, .8], armL: [50, 88], armR: [-20, -40], extra: phoneH(), sticker: 'sweat', t }); const k = K01(CUT(17), CUT(18), t); cam(v3(1.9, 1.45, lerp(1.1, .6, k)), v3(1.9, 1.34, -1.6)); lens = { focus: 1.9, blur: 14 }; });
// 18 — "Mira el espejo"
S(CUT(18), CUT(19), 'AP', 'miedo', (t) => { back2(t); fx = (t) => { phoneShot(t, -9, [M('¿Salir de\ndónde?', 1, { size: 70, me: true }), M('Mira el\nespejo', backOut(SEG(18) - .05, SEG(18) + .15, t), { size: 104, red: true })], 1.12 + .08 * (t - CUT(18)), { time: '3:04 a. m.', buzz: SEG(18) - .05 }); ctx.fillStyle = `rgba(255,20,40,${.12 * ss(SEG(18), SEG(18) + .3, t)})`; ctx.fillRect(0, 0, W, H); }; });
// 19 — he turns his head, very slowly
const tMuy = T(19, 'muy');
S(CUT(19), tMuy - .1, 'AP', 'miedo', (t) => { only(AP, mat); mat.set(1.75, 0, -1.7); const k = ss(CUT(19) + .1, tMuy, t); mat.draw({ face: 'worried', facing: 1, look: [lerp(1.0, -.4, k), .1], armL: [40, 80], armR: [-10, -20], extra: phoneH(1, false), sticker: 'sweat', t }); cam(v3(1.75, 1.45, lerp(.8, .5, k)), v3(1.75, 1.34, -1.7)); lens = { focus: 1.9, blur: 13 }; });
S(tMuy - .1, CUT(20), 'AP', 'miedo', (t) => { only(AP, mat, ref); const k = ss(tMuy - .1, CUT(20), t); mat.set(.92, 0, -1.7); mat.draw({ face: 'worried', facing: -1, look: [lerp(-1.6, .9, k), 0], armL: [20, 40], armR: [-10, -20], t }); ref.set(-.02, 0, -4.1); ref.draw({ face: 'neutral', facing: 1, look: [.1, 0], armL: [8, 4], armR: [-8, -4], t }); cam(v3(lerp(.7, .5, k), 1.6, lerp(3.2, 2.7, k)), v3(.4, 1.5, -2.2), 46); lens = { focus: 5.4, blur: 4 }; });
// 20 — "Su reflejo no giró."
S(CUT(20), CUT(21), 'AP', 'miedo', (t) => { only(AP, mat, ref); const k = K01(CUT(20), CUT(21), t); mat.set(.78, 0, -.9); mat.draw({ back: true, facing: -1, armL: [12, 10], armR: [-12, -10], t }); ref.set(-.22, 0, -3.6); ref.draw({ face: 'neutral', facing: 1, look: [.5, 0], armL: [8, 4], armR: [-8, -4], t }); cam(v3(lerp(.35, .2, k), 1.62, lerp(3.0, 2.4, k)), v3(.12, 1.5, -3.0), 46); lens = { focus: 5.6, blur: 7 }; });
// 21 — "Su reflejo ya lo estaba mirando."
const tMir = T(21, 'mirando');
S(CUT(21), END, 'AP', 'miedo', (t) => { only(AP, ref); const c = t > tMir - .12; const k = ss(CUT(21), tMir + .7, t); ref.set(0, 0, lerp(-4.0, -3.45, k)); ref.draw({ face: c ? 'creepy' : 'awe', facing: 1, look: [0, 0], headTilt: c ? lerp(0, 14, ss(tMir - .1, tMir + .7, t)) : 0, armL: c ? [148, 18] : [8, 4], armR: [-8, -4], t }); cam(v3(0, 1.5, lerp(1.7, -1.5, k)), v3(0, lerp(1.45, 1.36, k), -3.4), 42, shake(t, tMir - .12, .7, .4)); lens = { focus: lerp(5.4, 2.0, k), blur: 9 };
  fx = (t) => { if (c) { E.flash(.35 * (1 - ss(tMir - .12, tMir + .1, t)), '255,30,50'); const q = ss(tMir + .75, tMir + .8, t) * (1 - ss(tMir + .87, tMir + .9, t)); TK.blackout(Math.max(q, ss(END - .22, END - .12, t))); } }; });

E.run({
  duration: END, sets: { AP, CI, CO }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, shot.set === 'CI' ? p.z - 8 : -2), 18); L.cine(L.RICKS); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.42); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .4, ricks: { keep: true, amp: 2.4, period: 1.2 } }, xfade: 3 / 30,
});
