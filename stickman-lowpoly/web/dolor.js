// NO SENTIR DOLOR ES LO MÁS PELIGROSO QUE TE PUEDE PASAR — cartoon 3D, voz Álvaro, ~29 s.
// Cocina con la mano sobre la estufa encendida (sin reaccionar), calle con rayos X del hueso roto, quemadura que
// nadie nota, viaje al apéndice inflamado sin alarma, el nombre real de la condición, neuronas que encienden la
// alarma y la mano que se retira justo a tiempo.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.3, contrast: .38, split: 1, grain: .05, ca: 2 });
const { T, CUT, SEG, END, WD } = await K.timing('dolor');

// =============== KITCHEN ===============
const R = TK.room({ wall: '#9fd4c8', wall2: '#b4e0d4', floor: '#d8b48a', door: '#e8a23a', lampI: 7 }); const KT = R.G;
R.bed.visible = false; R.desk.visible = false;
{ const { g, t } = R.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5ab8ff'); gr.addColorStop(1, '#e8f6ff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t.needsUpdate = true; }
const counter = L.rbox(6, 1.0, 1.1, .05, '#f4f0e6', 'wood'); counter.position.set(0, .5, -2.3); KT.add(counter);
const ctop = L.rbox(6.1, .08, 1.2, .03, '#3a3f4a', 'stone'); ctop.position.set(0, 1.04, -2.3); KT.add(ctop);
const stove = new THREE.Group(); stove.position.set(.3, 1.08, -2.15); KT.add(stove);
{ const plate = L.rbox(1.4, .06, .9, .03, '#1e2028', 'metal', { metal: .4, rough: .3 }); stove.add(plate);
  const burnM = new THREE.MeshStandardMaterial({ color: '#ff5a1a', emissive: '#ff3a00', emissiveIntensity: 2.2, roughness: .4 });
  for (const [x, z] of [[-.35, -.18], [.35, -.18], [-.35, .2], [.35, .2]]) { const b = new THREE.Mesh(new THREE.TorusGeometry(.13, .025, 8, 32), burnM); b.rotation.x = Math.PI / 2; b.position.set(x, .045, z); stove.add(b); } }
const pot = new THREE.Group(); pot.position.set(-.05, 1.12, -2.33); KT.add(pot);
{ const p = L.pmesh(new THREE.CylinderGeometry(.22, .2, .25, 28), L.paint('#e8453c', 'metal', { metal: .3, rough: .35 })); p.position.y = .14; pot.add(p); }
for (let i = 0; i < 4; i++) { const c = L.rbox(.9, .7, .1, .05, '#f4f0e6', 'wood'); c.position.set(-2.4 + i * 1.6, 3.0, -2.9); KT.add(c); }
const kitLt = new THREE.PointLight('#fff0dc', 12, 12, 1.4); kitLt.position.set(0, 3.5, 2.5); KT.add(kitLt);
const fireLt = new THREE.PointLight('#ff7a2a', 6, 4, 1.5); fireLt.position.set(.3, 1.4, -1.9); KT.add(fireLt);

// =============== STREET (day) ===============
const CY = TK.city({ seed: 5, tall: 22 }); const CITY = CY.G;

// =============== GUT (intestines + appendix) ===============
const GT = new THREE.Group();
const back = L.pmesh(new THREE.SphereGeometry(14, 48, 32), L.paint('#7a1a24', 'plaster', { scale: .3, side: THREE.BackSide, emissive: '#2a0408', ei: .5 }), false); back.castShadow = false; GT.add(back);
const gutCurve = new THREE.CatmullRomCurve3((() => { const pts = []; for (let i = 0; i < 14; i++) { const a = i * .9; pts.push(v3(Math.cos(a) * (2.2 - i * .06), 2.4 - i * .36, Math.sin(a) * 1.2 - 1)); } return pts; })());
const gut = L.pmesh(new THREE.TubeGeometry(gutCurve, 260, .45, 24, false), L.paint('#f0a0a0', 'plaster', { scale: .6, emissive: '#4a1018', ei: .3, rough: .5 })); GT.add(gut);
const appMat = new THREE.MeshStandardMaterial({ color: '#f0a0a0', emissive: '#ff0000', emissiveIntensity: 0, roughness: .5 });
const appx = new THREE.Group(); { const end = gutCurve.getPointAt(1); appx.position.copy(end); const c = new THREE.Mesh(new THREE.CapsuleGeometry(.2, .9, 8, 16), appMat); c.position.y = -.6; appx.add(c); appx.rotation.z = .5; GT.add(appx); }
const gutLt = new THREE.PointLight('#ffe0d8', 22, 14, 1.3); gutLt.position.set(2, 3, 5); GT.add(gutLt);

// =============== HOSPITAL ===============
const HR = TK.room({ wall: '#d4e4f4', wall2: '#e0ecf8', floor: '#e6ecf0', blanket: '#ffffff', bedFrame: '#c8ccd2', door: '#7fb8d0', lampI: 7 }); const HP = HR.G;
HR.desk.visible = false; HR.bed.position.set(4.2, 0, -1.6);
const board = TK.board(900, 520, 3.4, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.lineWidth = 16; g.strokeStyle = '#2a3a5a'; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = '#e8453c'; g.fillRect(8, 8, w - 16, 110); TK.text(g, 'DIAGNÓSTICO', w / 2, 66, 66, '#ffffff');
  TK.text(g, 'Insensibilidad', w / 2, 210, 92, '#1c2a44'); TK.text(g, 'congénita', w / 2, 315, 92, '#1c2a44'); TK.text(g, 'al dolor', w / 2, 420, 92, '#e8453c'); });
board.position.set(0, 2.9, -2.86); HP.add(board); HR.win.visible = false;
const hospLt = new THREE.PointLight('#ffffff', 12, 14, 1.4); hospLt.position.set(0, 3.8, 3); HP.add(hospLt);

// =============== NEURONS (dark network) ===============
const NR = new THREE.Group();
const nodes = [], links = []; { E.srand(15); const nm = () => new THREE.MeshStandardMaterial({ color: '#5ab0ff', emissive: '#1a5aff', emissiveIntensity: .8, roughness: .4 });
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(E.rr(.3, .5), 24, 16), nm()); m.position.set(E.rr(-4, 4), E.rr(-5, 6), E.rr(-6, 1)); NR.add(m); nodes.push(m); }
  const lm = new THREE.MeshStandardMaterial({ color: '#4a8ad8', emissive: '#0a2a6a', emissiveIntensity: .8, roughness: .5 });
  nodes.forEach((a, i) => { const near = nodes.map((b, j) => [a.position.distanceTo(b.position), j]).filter(([d, j]) => j > i && d < 5.2).slice(0, 3);
    near.forEach(([d, j]) => { const b = nodes[j]; const mid = a.position.clone().lerp(b.position, .5).add(v3(E.rr(-.8, .8), E.rr(-.8, .8), E.rr(-.8, .8))); const cv = new THREE.QuadraticBezierCurve3(a.position.clone(), mid, b.position.clone());
      const tube = new THREE.Mesh(new THREE.TubeGeometry(cv, 24, .06, 8, false), lm); NR.add(tube); const sp = new THREE.Mesh(new THREE.SphereGeometry(.14, 12, 10), new THREE.MeshBasicMaterial({ color: '#ff3a3a', toneMapped: false })); NR.add(sp); links.push({ cv, sp, ph: E.rnd() }); }); }); }
const nrLt = new THREE.PointLight('#a0c0ff', 18, 20, 1.2); nrLt.position.set(0, 2, 5); NR.add(nrLt);

// =============== cast ===============
const kid = new Toon({ shirt: '#ffcf3a', pants: '#3a5a9a', hair: { color: '#5a2a14', style: 'bowl' }, pattern: 'stripes', patternColor: '#ff9a3a', seed: 5 });
const mom = new Toon({ shirt: '#e85a8a', pants: '#3a3a5a', hair: { color: '#2a1a12', style: 'bun' }, seed: 13 });
const doc = new Toon({ shirt: '#f4f4f4', pants: '#3a8a8a', collar: '#7fd8c8', glasses: true, hair: { color: '#8a8a8a', style: 'side' }, beard: '#8a8a8a', seed: 2 });
const cast = [kid, mom, doc];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;

function flames(t, a = 1) { if (a <= 0) return; for (const [x, z] of [[-.35, -.18], [.35, -.18], [-.35, .2], [.35, .2]]) { const [sx, sy] = TK.toScreen(.3 + x, 1.14, -2.15 + z); const s = 1;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; for (let i = 0; i < 5; i++) { const ph = t * 9 + i * 1.7 + x * 10; const h = (60 + 30 * Math.sin(ph)) * s, w = 26 * s; ctx.fillStyle = i % 2 ? 'rgba(255,170,40,.6)' : 'rgba(255,90,20,.55)';
    ctx.beginPath(); ctx.moveTo(sx - w + i * 10 - 20, sy); ctx.quadraticCurveTo(sx + i * 10 - 20 + Math.sin(ph) * 8, sy - h * 1.3, sx + w + i * 10 - 20, sy); ctx.fill(); } ctx.restore(); } }
const burnHand = (k) => (g, J) => { if (k <= 0) return; const [x, y] = J.arms[1][2]; g.save(); g.globalAlpha = k; g.fillStyle = '#e8283a'; g.beginPath(); g.ellipse(x, y, 20, 15, 0, 0, 7); g.fill(); g.fillStyle = '#ff9a5a'; g.beginPath(); g.ellipse(x - 4, y - 3, 9, 6, 0, 0, 7); g.fill(); g.restore(); };
function xray(x, y, w, h, crack, a) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(a, a); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30;
  E.roundRect(-w / 2, -h / 2, w, h, 24); ctx.fillStyle = '#0a1a3a'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 10; ctx.strokeStyle = '#8fd8ff'; ctx.stroke();
  ctx.save(); E.roundRect(-w / 2, -h / 2, w, h, 24); ctx.clip(); ctx.strokeStyle = 'rgba(143,216,255,.15)'; ctx.lineWidth = 2; for (let yy = -h / 2; yy < h / 2; yy += 18) { ctx.beginPath(); ctx.moveTo(-w / 2, yy); ctx.lineTo(w / 2, yy); ctx.stroke(); }
  ctx.fillStyle = '#eaf6ff'; ctx.shadowColor = '#8fd8ff'; ctx.shadowBlur = 20; const bw = w * .2;
  ctx.beginPath(); ctx.ellipse(0, -h * .38, bw * 1.1, bw * .7, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, h * .38, bw * 1.1, bw * .7, 0, 0, 7); ctx.fill();
  ctx.fillRect(-bw / 2, -h * .38, bw, h * .76 * .45); ctx.fillRect(-bw / 2, h * .38 - h * .76 * .45, bw, h * .76 * .45); ctx.shadowBlur = 0;
  if (crack > 0) { ctx.strokeStyle = '#ff3a3a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-bw * .9, -10); ctx.lineTo(-bw * .2, 8); ctx.lineTo(bw * .2, -8); ctx.lineTo(bw * .9, 12); ctx.stroke(); ctx.globalAlpha = .5 + .5 * Math.sin(E.now() * 12); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, bw * 1.6 + crack * 20, 0, 7); ctx.stroke(); }
  ctx.restore(); TK.text(ctx, 'RAYOS X', 0, -h / 2 + 34, 34, '#8fd8ff'); ctx.restore(); }
function bellMuted(x, y, s, a) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * a, s * a); ctx.beginPath(); ctx.moveTo(-60, 40); ctx.quadraticCurveTo(-60, -70, 0, -70); ctx.quadraticCurveTo(60, -70, 60, 40); ctx.lineTo(75, 55); ctx.lineTo(-75, 55); ctx.closePath(); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 70, 16, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#e8283a'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-90, -90); ctx.lineTo(90, 100); ctx.stroke(); ctx.restore(); }

const ENV = {
  kitchen: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff4e8', hemiGround: '#8a6a50', hemiI: 1.2, sunI: 1.6, sunColor: '#fff2dd', sunDir: [.4, .9, .9], exposure: 1.1, tint: '#fff8f0' },
  day: { skyTop: '#2f7ee0', skyBot: '#cfe8ff', fog: ['#cfe8ff', 50, 260], hemiSky: '#c7e2ff', hemiGround: '#7a6a50', hemiI: 1.2, sunI: 2.4, sunDir: [-.6, 1, .55], exposure: 1.08, tint: '#ffffff' },
  gut: { skyTop: '#300', skyBot: '#200', fog: null, hemiSky: '#ffc0b8', hemiGround: '#3a0a10', hemiI: 1.1, sunI: 1, sunColor: '#ffe0d8', sunDir: [.3, .8, 1], exposure: 1.15, tint: '#ffe8e4' },
  hosp: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#f0f8ff', hemiGround: '#8a9aa0', hemiI: 1.2, sunI: 1.4, sunColor: '#ffffff', sunDir: [.4, .9, .9], exposure: 1.1, tint: '#ffffff' },
  neuro: { skyTop: '#02040e', skyBot: '#0a1430', fog: ['#050a1c', 6, 30], stars: true, hemiSky: '#8ab0ff', hemiGround: '#05060c', hemiI: .8, sunI: .8, sunColor: '#c0d0ff', sunDir: [.2, 1, .8], exposure: 1.2, tint: '#d8e4ff' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const SUNC = { KT: v3(0, 0, 0), CITY: v3(0, 0, 2), GT: v3(0, 0, 0), HP: v3(0, 0, 0), NR: v3(0, 0, 0) };
const stoveHand = { armL: [72, 22] };

// ===================== SHOTS =====================
// 0 — "Suena como un superpoder, pero no sentir dolor podría matarte." his hand on the burning stove, smiling
const C1 = CUT(1), tSup = T(0, 'superpoder,'), tPer = T(0, 'pero'), tMat = T(0, 'matarte');
S(0, C1, 'KT', 'kitchen', (t, lt) => {
  only(KT, kid); kid.set(1.15, 0, -1.55); kid.draw(Object.assign({ face: t > tMat ? 'smile' : 'grin', facing: -1, look: [-.6, .5], blink: bl(t, 2), armR: [-20, -10] }, stoveHand));
  E.cam(v3(lerp(1.7, 1.35, easeOut(0, C1, lt)), 1.8, lerp(2.9, 2.3, easeOut(0, C1, lt))), v3(.72, 1.25, -1.8), 42, lerp(-5, -1, easeOut(0, 2, lt)) + shake(t, tMat, .4, .4)); lens = { focus: 4, blur: 10 };
  fx = (t) => { flames(t); TK.smoke(...TK.toScreen(.3, 1.6, -2.15), t, 1.2);
    TK.title(t, ['¿NO SENTIR', 'DOLOR?'], tSup - .05, ['#ffffff', '#ffd23f'], 280, 128); if (t > tSup) F.pill('¿SUPERPODER?', W / 2, 340, 80, '#3a6ad8', tSup, t, '#ffffff', -.03);
    if (t > tMat - .05) TK.stamp('PODRÍA MATARTE', W / 2, 500, 92, tMat - .05, t, -.06); };
});
// 1 — "Te podrías romper un hueso y seguir caminando como si nada, empeorándolo." walking on with a broken leg (x-ray)
const C2 = CUT(2), tHue = T(1, 'hueso'), tCam = T(1, 'caminando'), tEmp = T(1, 'empeorándolo');
S(C1, C2, 'CITY', 'day', (t, lt) => {
  only(CITY, kid); const x = -2 + lt * .9; kid.set(x, 0, 2.6); kid.draw(Object.assign(E.walkPose(t, 1.1), { face: 'smile', facing: 1, blink: bl(t, 1) }));
  E.cam(v3(x + .8, 1.4, 7.8), v3(x + .4, 1, 2.6), 40, 0); lens = { focus: 5.2, blur: 6 };
  fx = (t) => { const [lx, ly] = TK.toScreen(x + .08, .45, 2.6); const crack = ss(tHue, tHue + .3, t) + ss(tEmp, tEmp + .4, t);
    xray(800, 820, 320, 540, crack, backOut(tHue - .15, tHue + .15, t)); if (t > tHue) { ctx.save(); ctx.strokeStyle = '#8fd8ff'; ctx.lineWidth = 6; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(lx + 20, ly); ctx.lineTo(640, 820); ctx.stroke(); ctx.restore(); }
    if (t > tHue - .05) E.bigText('HUESO ROTO', W / 2, 300, 120, { scale: backOut(tHue - .05, tHue + .2, t), color: '#ffffff', rot: -.03, alpha: 1 - ss(tEmp - .3, tEmp - .1, t) });
    if (t > tCam - .05 && t < tEmp - .1) F.pill('…Y SIGUE CAMINANDO', W / 2, 430, 60, '#3fa0e0', tCam - .05, t);
    if (t > tEmp - .05) TK.stamp('¡EMPEORA!', W / 2, 330, 120, tEmp - .05, t, -.06); };
});
// 2 — "Te quemarías sin darte cuenta, hasta que alguien viera la herida." his hand is burnt; mom sees it, horrified
const C3 = CUT(3), tQue = T(2, 'quemarías'), tAlg = T(2, 'alguien'), tHer = T(2, 'herida');
S(C2, C3, 'KT', 'kitchen', (t, lt) => {
  only(KT, kid, mom); const bk = ss(tQue, tQue + .5, t);
  kid.set(.2, 0, .4); kid.draw({ face: 'smile', facing: 1, look: [-.4, 0], armL: t > tAlg ? [90, 30] : [30, 20], armR: [-20, -10], blink: bl(t, 2), extra: burnHand(bk) });
  mom.set(1.7, 0, .1); mom.draw({ face: t > tAlg + .1 ? 'shock' : 'content', facing: -1, look: [-1, .3], armL: t > tHer ? [100, 40] : [20, 10], armR: t > tAlg + .1 ? [-150, -40] : [-20, -10], blink: t > tAlg ? false : bl(t, 1), sticker: t > tHer ? 'sweat' : null });
  E.cam(v3(lerp(.4, .9, easeOut(0, C3 - C2, lt)), 1.55, lerp(5.4, 4.8, easeOut(0, C3 - C2, lt))), v3(.95, 1.25, .3), 40, shake(t, tHer, .3, .4)); lens = { focus: 4.6, blur: 9 };
  fx = (t) => { if (t > tQue - .05) E.bigText('QUEMADURA', W / 2, 300, 120, { scale: backOut(tQue - .05, tQue + .2, t), color: '#ff6a3a', rot: -.03, alpha: 1 - ss(tAlg - .3, tAlg - .1, t) });
    if (t > tQue + .3 && t < tAlg) F.pill('…Y NI CUENTA SE DA', W / 2, 430, 60, '#3a3f4a', tQue + .3, t);
    if (t > tHer - .05) { E.bigText('¡LA HERIDA!', W / 2, 330, 120, { scale: backOut(tHer - .05, tHer + .2, t), color: '#ff3a3a', rot: .03 }); const [hx, hy] = TK.toScreen(.55, 1.15, .4); F.pulse(hx, hy, t, tHer, '255,58,58', 20, 110); } };
});
// 3 — "Una apendicitis o una infección avanzarían en silencio, sin ninguna alarma." the appendix glows red, the bell stays muted
const C4 = CUT(4), tApe = T(3, 'apendicitis'), tInf = T(3, 'infección'), tSil = T(3, 'silencio,'), tAla = T(3, 'alarma');
S(C3, C4, 'GT', 'gut', (t, lt) => {
  only(GT); const red = ss(tApe - .2, tSil, t); appMat.emissiveIntensity = red * (1.2 + .6 * Math.sin(t * 7)); appMat.color.set('#f0a0a0').lerp(new THREE.Color('#ff3a3a'), red); appx.scale.setScalar(1 + .25 * red);
  const ap = gutCurve.getPointAt(1);
  E.cam(v3(ap.x + lerp(3, 1.2, easeOut(0, C4 - C3, lt)), ap.y + .4, ap.z + lerp(7, 4.2, easeOut(0, C4 - C3, lt))), v3(ap.x - .2, ap.y - .4, ap.z), 42, lerp(-4, 2, sss(0, C4 - C3, lt))); lens = { focus: lerp(7, 4.4, easeOut(0, C4 - C3, lt)), blur: 9 };
  fx = (t) => { if (t > tApe - .05) E.bigText('APENDICITIS', W / 2, 290, 112, { scale: backOut(tApe - .05, tApe + .2, t), color: '#ff5a5a', rot: -.03, alpha: 1 - ss(tSil - .3, tSil - .1, t) });
    if (t > tInf - .05 && t < tSil - .1) F.pill('INFECCIÓN', W / 2, 420, 66, '#8a2a3a', tInf - .05, t);
    if (t > tSil - .1) { E.bigText('EN SILENCIO', W / 2, 300, 120, { scale: backOut(tSil - .1, tSil + .15, t), color: '#ffffff', rot: .03 }); bellMuted(W / 2, 1500, 1.2, backOut(tAla - .2, tAla + .1, t)); } };
});
// 4 — "Esto existe: hay personas que nacen sin sentir dolor, y su vida es mucho más peligrosa." the doctor and the diagnosis board
const C5 = CUT(5), tExi = T(4, 'existe:'), tNac = T(4, 'nacen'), tPel = T(4, 'peligrosa');
S(C4, C5, 'HP', 'hosp', (t, lt) => {
  only(HP, doc, kid); doc.set(1.25, 0, .2); doc.draw({ face: 'stern', facing: -1, look: [-1, -.2], armL: [130, 70], armR: [-20, -10], blink: bl(t, 3), talk: talk(t, C4, tNac) });
  kid.set(-1.15, 0, .6); kid.draw({ face: t > tPel ? 'worried' : 'smile', facing: 1, look: [1, 0], blink: bl(t, 1), armL: [20, 10], armR: [-20, -10] });
  E.cam(v3(lerp(-.2, .3, easeOut(0, C5 - C4, lt)), 2.1, lerp(9.2, 8.4, easeOut(0, C5 - C4, lt))), v3(.1, 1.9, -1.5), 42, 0); lens = { focus: 8.4, blur: 3 };
  fx = (t) => { if (t > tExi - .05) TK.stamp('ESTO EXISTE', W / 2, 260, 100, tExi - .05, t, -.06, '#e8453c'); if (t > tPel - .05) F.pill('MUCHO MÁS PELIGROSA', W / 2, 1500, 68, '#e8453c', tPel - .05, t); };
});
// 5 — "El dolor es la alarma de tu cuerpo. Te avisa que algo anda mal." neurons fire like a red alarm
const C6 = CUT(6), tAl = T(5, 'alarma'), tAvi = T(5, 'avisa'), tMal = T(5, 'mal');
S(C5, C6, 'NR', 'neuro', (t, lt) => {
  only(NR); const fire = ss(tAl - .2, tAl + .4, t);
  nodes.forEach((n, i) => { const on = fire * (.5 + .5 * Math.sin(t * 9 + i)); n.material.emissive.set('#1a5aff').lerp(new THREE.Color('#ff1a1a'), fire); n.material.color.set('#5ab0ff').lerp(new THREE.Color('#ff6a5a'), fire); n.material.emissiveIntensity = .8 + on * 1.6; n.scale.setScalar(1 + on * .2); });
  links.forEach(l => { l.sp.visible = fire > .05; l.sp.position.copy(l.cv.getPoint((t * .9 + l.ph) % 1)); });
  E.cam(v3(Math.sin(t * .4) * 2, lerp(2, 0, sss(0, C6 - C5, lt)), lerp(11, 8, easeOut(0, C6 - C5, lt))), v3(0, .5, -2), 46, lerp(-6, 6, sss(0, C6 - C5, lt))); lens = { focus: 9, blur: 6, inkFar: 60 };
  fx = (t) => { if (t > tAl - .05) { E.bigText('LA ALARMA', W / 2, 300, 130, { scale: backOut(tAl - .05, tAl + .2, t), color: '#ff4a4a', rot: -.03 }); F.alarm(t, fire * .8); } if (t > tAvi - .05) F.pill('ALGO ANDA MAL', W / 2, 440, 72, '#e8283a', tAvi - .05, t); };
});
// 6 — "Así que la próxima vez que te duela algo… agradécele a tu cuerpo." the hand snaps back from the stove just in time
const tDue = T(6, 'duela'), tAgr = T(6, 'agradécele');
S(C6, END, 'KT', 'kitchen', (t, lt) => {
  only(KT, kid); const back = easeOut(tDue - .1, tDue + .15, t);
  kid.set(1.15, 0, -1.55); kid.draw({ face: t > tAgr ? 'happy' : back > .1 ? 'pain' : 'neutral', facing: -1, look: [-.6, .5], armL: [lerp(72, 160, back), lerp(22, 70, back)], armR: [-20, -10], blink: bl(t, 2), sticker: back > .1 && t < tAgr ? 'sweat' : null, stickerK: 1, lean: -back * 8 });
  E.cam(v3(lerp(1.5, 1.25, easeOut(0, END - C6, lt)), 1.75, lerp(2.6, 3.2, easeOut(0, END - C6, lt))), v3(.72, 1.3, -1.8), 42, shake(t, tDue, .5, .4)); lens = { focus: 4.3, blur: 10 };
  fx = (t) => { flames(t); if (t > tDue - .05 && t < tAgr) E.bigText('¡AY!', W / 2 - 160, 420, 150, { scale: backOut(tDue - .05, tDue + .15, t), color: '#ff5a3a', rot: -.06 });
    if (t > tAgr - .05) { E.bigText('¡GRACIAS,', W / 2, 270, 112, { scale: backOut(tAgr - .05, tAgr + .2, t), color: '#ffffff', rot: -.03 }); E.bigText('CUERPO!', W / 2, 400, 130, { scale: backOut(tAgr + .1, tAgr + .35, t), color: '#ffd23f', rot: .03, alpha: t > tAgr + .1 ? 1 : 0 }); }
    TK.blackout(ss(END - .35, END, t)); };
});

E.run({
  duration: END, sets: { KT, CITY, GT, HP, NR }, shots, words: WD,
  render: (t, shot) => { E.aimSun(SUNC[shot.set] || v3(0, 0, 0), 20); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.3, push: .045, kick: .12 }, xfade: 4 / 30,
});
