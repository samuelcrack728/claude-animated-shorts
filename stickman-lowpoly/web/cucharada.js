// UNA CUCHARADITA DE ESTRELLA DE NEUTRONES — guion del usuario (curiosidades), cartoon 3D, cuerpo v2, 60 fps,
// cámara y grado RicksClips, narrador Jorge. Escenarios: mesa oscura con la cucharita que brilla, el espacio con la
// estrella de neutrones (haces que giran), la ciudad nevada donde cae, corte de la Tierra, mantequilla, la explosión.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as HK from './histkit.js';
import * as SPK from './space.js';
import * as CO from './cosmos.js';
import * as LO from './locura.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine(L.RICKS);
const { T, CUT, SEG, END, WD } = await K.timing('cucharada');

// ---------- dark desk with the spoon ----------
const DESK = new THREE.Group();
{ const top = L.rbox(4, .1, 2.4, .04, '#3a2a22', 'wood'); top.position.y = .95; DESK.add(top); const back = L.pbox(14, 8, .2, '#14121c', 'plaster'); back.position.set(0, 3, -2.5); DESK.add(back); }
const SP1 = LO.spoon(); SP1.G.position.set(0, 1.06, 0); SP1.G.rotation.y = -.5; DESK.add(SP1.G);
// ---------- space: the neutron star ----------
const SPACE = new THREE.Group(); SPACE.add(CO.deepSky(7));
const NS = LO.neutronStar(); SPACE.add(NS.G);
// ---------- snowy city ----------
const CE = TK.city({ kind: 'nieve', seed: 17 }); const CITY = CE.G;
const SP2 = LO.spoon(); SP2.G.scale.setScalar(1.4); CITY.add(SP2.G);
const hole = new THREE.Group(); hole.position.set(0, .03, 0); CITY.add(hole); hole.visible = false;
{ const d = new THREE.Mesh(new THREE.CircleGeometry(.6, 32), new THREE.MeshBasicMaterial({ color: '#05050a', toneMapped: false })); d.rotation.x = -Math.PI / 2; hole.add(d);
  const rim = new THREE.Mesh(new THREE.RingGeometry(.6, .85, 32), new THREE.MeshBasicMaterial({ color: '#ff8a3a', toneMapped: false })); rim.rotation.x = -Math.PI / 2; rim.position.y = .01; hole.add(rim); }

// ---------- cast ----------
const LK = castLooks('cucharada', [{ g: 'f', hat: 1, outfit: 'puffer' }, { g: 'm', hat: 1, outfit: 'puffer' }, { g: 'm', age: 'kid', hat: 1 }]);
const ana = new Toon({ shirt: '#e8402c', pants: '#2a2a3a', ...LK[0], h: 1.68, seed: 21 });
const leo = new Toon({ shirt: '#3a7fd8', pants: '#2a2f3a', ...LK[1], h: 1.82, seed: 23 });
const kid = new Toon({ shirt: '#ffd23f', pants: '#3a3a5a', ...LK[2], build: 'kid', seed: 25 });
const cast = [ana, leo, kid];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt;
const ZS = -5.3, YS = .25;

const ENV = {
  desk: { skyTop: '#05050a', skyBot: '#0a0a14', fog: null, hemiSky: '#6a8ab8', hemiGround: '#100c10', hemiI: .5, sunI: 1.1, sunColor: '#d8e8ff', sunDir: [.3, 1, .5], exposure: 1.1, tint: '#eef4ff' },
  space: { skyTop: '#02030a', skyBot: '#050714', stars: true, fog: null, hemiSky: '#6a80c0', hemiGround: '#101020', hemiI: .45, sunI: 1.5, sunColor: '#fff0d8', sunDir: [-1, .3, .6], exposure: 1.0, tint: '#ffffff' },
  city: { ...CE.env, exposure: 1.02 },
  glow: { ...CE.env, skyTop: '#3a6ab8', skyBot: '#e0f4ff', exposure: 1.1, tint: '#f0faff' },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; hole.visible = false; SP2.G.visible = false; update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 44, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .1, l.z), fov, roll); };
const pulse = (t, s = 1) => { SP1.matter.scale.set(s * (1 + .04 * Math.sin(t * 9)), s * .5, s * 1.3); SP1.light.intensity = 6 + 2 * Math.sin(t * 9); };
const spoonScreen = (sp) => { const p = new THREE.Vector3(); sp.matter.getWorldPosition(p); return TK.toScreen(p.x, p.y, p.z); };
const nsSpin = (t) => { NS.beams.rotation.y = t * 2.2; NS.halo.scale.setScalar(1 + .06 * Math.sin(t * 14)); };

// ===================== SHOTS =====================
// 0a — "Esta cucharadita" the spoon glowing on the dark table, title
const tPes = T(0, 'pesa'), tTod = T(0, 'TODAS');
S(0, tPes - .1, 'DESK', 'desk', (t, lt) => {
  only(DESK); pulse(t); cam(v3(lerp(1.5, 1.1, lt), 1.95, lerp(2.6, 2.2, lt)), v3(0, 1.1, .3), 40); lens = { focus: 2.6, blur: 12 };
  fx = (t) => { const [x, y] = spoonScreen(SP1); LO.glowDot(x, y, 40, t); TK.title(t, ['ESTA CUCHARADITA', 'PESA MÁS QUE', 'TODA LA HUMANIDAD'], tPes + 1.2, ['#ffffff', '#ffffff', '#7ad8ff'], 280, 92); };
});
// 0b — "pesa más que TODAS las personas de la Tierra juntas." the balance tips
S(tPes - .1, CUT(1), 'DESK', 'desk', (t) => {
  only(DESK); pulse(t); cam(v3(-1.4, 2.2, 2.8), v3(0, 1.2, .3), 44); lens = { focus: 3.2, blur: 18 };
  fx = (t) => { LO.balance(W / 2, 980, 1.1, ss(tTod - .2, tTod + .5, t), ss(tPes - .1, tPes + .2, t), t); TK.stamp('8.000 MILLONES', W / 2, 1480, 90, tTod + .3, t, -.06, '#ffd23f'); };
});
// 1 — "Es materia de una estrella de neutrones:" spinning neutron star
const tNeu = T(1, 'neutrones:');
S(CUT(1), CUT(2), 'SPACE', 'space', (t, lt) => {
  only(SPACE); nsSpin(t); cam(v3(lerp(-6, -3, lt), lerp(3, 1.5, lt), lerp(16, 12, lt)), v3(0, 0, 0), 46); lens = { focus: 13, blur: 0 };
  fx = (t) => { F.pill('ESTRELLA DE NEUTRONES', W / 2, 330, 72, '#1a5ad8', tNeu - .3, t); };
});
// 2 — "una estrella muerta tan aplastada que una cucharadita pesa miles de millones de toneladas."
const tApl = T(2, 'aplastada'), tMil = T(2, 'miles');
S(CUT(2), tMil - .1, 'SPACE', 'space', (t) => {
  only(SPACE); NS.G.visible = false; cam(v3(0, 0, 16), v3(0, 0, 0), 46); lens = { focus: 16, blur: 0 };
  fx = (t) => { const k = ss(tApl - .2, tMil - .3, t); const r = lerp(420, 30, k * k); ctx.save(); const g = ctx.createRadialGradient(W / 2, 860, 0, W / 2, 860, r); g.addColorStop(0, k > .8 ? '#ffffff' : '#ffe07a'); g.addColorStop(1, k > .8 ? '#7ad8ff' : '#ff7a2a'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(W / 2, 860, r, 0, 7); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
    if (k < .95) { ctx.save(); ctx.strokeStyle = '#ffffff'; ctx.fillStyle = '#ffffff'; ctx.lineWidth = 12; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; const r0 = r + 160, r1 = r + 40; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * r0, 860 + Math.sin(a) * r0); ctx.lineTo(W / 2 + Math.cos(a) * r1, 860 + Math.sin(a) * r1); ctx.stroke(); } ctx.restore(); }
    F.pill('ESTRELLA MUERTA', W / 2, 330, 80, '#5a3a8a', SEG(2), t); if (t > tApl) TK.stamp('APLASTADA', W / 2, 1520, 120, tApl, t, -.06, '#ffd23f'); };
});
S(tMil - .1, CUT(3), 'DESK', 'desk', (t) => {
  only(DESK); pulse(t); cam(v3(.9, 1.75, 2.0), v3(0, 1.08, .3), 38, shake(t, tMil, .2, .4)); lens = { focus: 2.1, blur: 14 };
  fx = (t) => { CO.counter('POR CUCHARADITA', '1.000.000.000 T', 1400, tMil, t, { size: 96, bg: '#1a2a5a' }); };
});
// 3 — "Imagina que cae en tu ciudad." snowy street; a glowing streak falls from the sky
const tCae = T(3, 'cae');
S(CUT(3), CUT(4), 'CITY', 'city', (t, lt) => {
  only(CITY, ana, leo, kid); SP2.G.visible = true; const k = ss(SEG(3) - .2, CUT(4) + .2, t); SP2.G.position.set(lerp(3, 0, k), lerp(24, 1.2, k), lerp(-12, -2, k)); SP2.G.rotation.set(t * 3, t * 2, 0);
  ana.set(-.9, YS, ZS); ana.draw({ face: 'awe', facing: 1, t, look: [.3, -1], armR: [160, 20] }); leo.set(.9, YS, ZS - .2); leo.draw({ face: 'shock', facing: -1, t, look: [-.2, -1] }); kid.set(0, YS, ZS + .3); kid.draw({ face: 'scared', facing: 1, t, look: [0, -1] });
  cam(v3(.2, 1.0, -1.0), v3(0, 2.6, ZS), 50); lens = { focus: 4.4, blur: 5 };
  fx = (t) => { const k2 = ss(SEG(3) - .1, CUT(4), t), x = lerp(W * .8, W * .5, k2), y = lerp(-80, 640, k2); ctx.save(); ctx.strokeStyle = 'rgba(140,230,255,.7)'; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 180, y - 480); ctx.stroke(); ctx.restore(); LO.glowDot(x, y, 40, t); SPK.snow(t, .6); };
});
// 4 — "Atravesaría el asfalto, la roca y el planeta entero," the glowing hole in the street, then the cutaway
const tRoc = T(4, 'roca');
S(CUT(4), tRoc - .1, 'CITY', 'city', (t) => {
  only(CITY, kid); hole.visible = true; hole.position.set(0, .03, 0); kid.set(1.3, YS, -4.6); kid.draw({ face: 'awe', facing: -1, t, look: [-.5, .8] });
  cam(v3(.6, 3.4, 3.2), v3(0, 0, 0), 46, shake(t, SEG(4), .4, .8)); lens = { focus: 4.7, blur: 4 };
  fx = (t) => { const [x, y] = TK.toScreen(0, 0, 0); LO.glowDot(x, y, 50 * (1 - ss(SEG(4), tRoc, t)) + 10, t, '255,140,60'); F.pill('EL ASFALTO', W / 2, 330, 90, '#3a3a4a', SEG(4), t); SPK.snow(t, .5); };
});
S(tRoc - .1, CUT(5), 'SPACE', 'space', (t) => {
  only(SPACE); NS.G.visible = false; cam(v3(0, 0, 16), v3(0, 0, 0), 46); lens = { focus: 16, blur: 0 };
  fx = (t) => { LO.earthCut(W / 2, 900, 380, ss(tRoc - .1, tRoc + .2, t), t, { path: ss(tRoc, CUT(5), t) * .55 }); F.pill(t < T(4, 'planeta') ? 'LA ROCA' : 'EL PLANETA ENTERO', W / 2, 330, 80, '#8a5a3a', tRoc, t); };
});
// 5 — "como un cuchillo caliente en mantequilla,"
S(CUT(5), CUT(6), 'DESK', 'desk', (t) => {
  only(DESK); pulse(t); cam(v3(.8, 1.9, 2.4), v3(0, 1.1, .3), 40); lens = { focus: 2.4, blur: 22 };
  fx = (t) => { LO.butter(W / 2, 900, 1.25, ss(SEG(5), T(5, 'mantequilla,') + .4, t), t, ss(SEG(5) - .1, SEG(5) + .2, t)); };
});
// 6 — "directo hacia el centro de la Tierra."
const tCen = T(6, 'centro');
S(CUT(6), CUT(7), 'SPACE', 'space', (t) => {
  only(SPACE); NS.G.visible = false; cam(v3(0, 0, 16), v3(0, 0, 0), 46); lens = { focus: 16, blur: 0 };
  fx = (t) => { LO.earthCut(W / 2, 900, 380, 1, t, { path: lerp(.55, 1, ss(SEG(6), tCen + .3, t)) }); if (t > tCen) TK.stamp('AL CENTRO', W / 2, 1520, 120, tCen, t, -.06, '#7ad8ff'); };
});
// 7 — "Pero la realidad es todavía más loca."
S(CUT(7), CUT(8), 'CITY', 'city', (t) => {
  only(CITY, leo); leo.set(0, YS, ZS); leo.draw({ face: t > T(7, 'loca.') - .1 ? 'dizzy' : 'think', facing: 1, t, armR: [150, 80], sticker: t > T(7, 'loca.') - .1 ? 'question' : null, stickerK: 1 });
  cam(v3(.2, 1.9, -3.3), v3(0, 1.85, ZS), 40); lens = { focus: 2, blur: 12 };
  fx = (t) => { TK.stamp('¡MÁS LOCA!', W / 2, 1520, 120, T(7, 'loca.'), t, -.06, '#ffd23f'); SPK.snow(t, .5); };
});
// 8 — "Lejos de su estrella, nada la mantiene comprimida." the spoon hangs above the city, matter swelling, arrows out
S(CUT(8), CUT(9), 'CITY', 'city', (t, lt) => {
  only(CITY, ana, kid); SP2.G.visible = true; SP2.G.position.set(0, 2.75, -3.9); SP2.G.rotation.set(.3, t * .5, 0); const k = ss(T(8, 'nada'), CUT(9), t); SP2.matter.scale.set(1 + k * .6, .5 + k * .5, 1.3 + k * .4);
  ana.set(-.7, YS, ZS); ana.draw({ face: 'worried', facing: 1, t, look: [.3, -1] }); kid.set(.6, YS, ZS + .2); kid.draw({ face: 'scared', facing: -1, t, look: [-.3, -1] });
  cam(v3(.1, 1.0, -.4), v3(0, 2.55, -4.4), 52); lens = { focus: 3.6, blur: 4 };
  fx = (t) => { const [x, y] = spoonScreen(SP2); LO.glowDot(x, y, 40 + 30 * k, t); ctx.save(); ctx.strokeStyle = '#7ad8ff'; ctx.lineWidth = 12; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t * .3, r0 = 90, r1 = 90 + 120 * k; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.stroke(); } ctx.restore();
    F.pill('NADA LA COMPRIME', W / 2, 1540, 80, '#1a5ad8', T(8, 'nada'), t); SPK.snow(t, .5); };
});
// 9 — "Esa materia se expandiría de golpe, en una explosión gigantesca." the burst
const tGol = T(9, 'golpe,'), tExp = T(9, 'explosión');
S(CUT(9), CUT(10), 'CITY', 'glow', (t) => {
  only(CITY, ana, leo, kid); const boom = t > tGol; SP2.G.visible = !boom; SP2.G.position.set(0, 2.75, -3.9);
  [[ana, -1, 1], [leo, 1, -1], [kid, 0, 1]].forEach(([c, x, fc], i) => { c.set(x * .9, YS, ZS + (i === 2 ? .3 : 0)); c.draw({ face: boom ? 'scream' : 'scared', facing: fc, t, armL: boom ? [160, -140] : [-20, 0], armR: boom ? [-160, 140] : [20, 0], lean: boom ? -10 * fc : 0 }); });
  cam(v3(.2, 1.0, -.4), v3(0, 2.5, -4.6), 52, shake(t, tGol, 1.2, .8) * 2); lens = { focus: 5.6, blur: 4 };
  fx = (t) => { const [x, y] = TK.toScreen(0, 2.75, -3.9); LO.burst(x, y, (t - tGol) / 1.6, t); E.flash(.9 * (1 - ss(tGol, tGol + .35, t)) * (t > tGol)); if (t > tExp) TK.sticker('¡BOOM!', W / 2, 1480, 200, '#ffd23f', tExp, t, -.08); };
});
// 10 — "Nunca llegaría a tocar el suelo." the light fades; the street is untouched, snow falls again
S(CUT(10), CUT(11), 'CITY', 'glow', (t, lt) => {
  only(CITY, ana, leo, kid); [[ana, -1, 1, 'shock'], [leo, 1, -1, 'awe'], [kid, 0, 1, 'dizzy']].forEach(([c, x, fc, f], i) => { c.set(x * .9, YS, ZS + (i === 2 ? .3 : 0)); c.draw({ face: f, facing: fc, t, look: [0, -.8] }); });
  cam(v3(lerp(-1.4, -1.0, lt), 2.2, 1.2), v3(0, 1.0, ZS), 46); lens = { focus: 6.6, blur: 4 };
  fx = (t) => { E.flash(.35 * (1 - ss(CUT(10), CUT(11), t))); TK.stamp('NUNCA TOCA EL SUELO', W / 2, 1520, 96, T(10, 'tocar'), t, -.05, '#7ad8ff'); SPK.snow(t, .6); };
});
// 11-12 — "Una cucharadita. Eso es todo lo que hace falta." back to the spoon on the table
S(CUT(11), CUT(13), 'DESK', 'desk', (t, lt) => {
  only(DESK); pulse(t); const k = easeOut(CUT(11), CUT(13), t); cam(v3(lerp(1.9, .9, k), lerp(2.4, 1.7, k), lerp(3.0, 1.9, k)), v3(0, 1.08, .3), 40); lens = { focus: lerp(3.4, 2, k), blur: 14 };
  fx = (t) => { const [x, y] = spoonScreen(SP1); LO.glowDot(x, y, 50, t); F.pill('UNA CUCHARADITA', W / 2, 330, 86, '#1a5ad8', SEG(11), t); if (t > SEG(12)) TK.stamp('ES TODO LO QUE HACE FALTA', W / 2, 1520, 62, T(12, 'todo'), t, -.03, '#ffd23f'); };
});
// 13 — "Sígueme para más locuras del universo." CTA in the snowy street
S(CUT(13), END, 'CITY', 'city', (t, lt) => {
  only(CITY, kid, ana); kid.set(-.3, YS, ZS); kid.draw({ face: 'grin', facing: 1, t, armR: [100, 0] }); ana.set(.6, YS, ZS - .2); ana.draw({ face: 'happy', facing: -1, t, armL: [-150, 20], blink: bl(t, 2) });
  cam(v3(.2, 1.4, lerp(-2.2, -2.6, lt)), v3(.1, 1.4, ZS), 46); lens = { focus: 3, blur: 7 };
  fx = (t) => { E.bigText('SÍGUEME', W / 2, 360, 130, { color: '#ffd23f', stroke: INK, scale: backOut(CUT(13), CUT(13) + .25, t), rot: -.03 }); E.bigText('PARA MÁS LOCURAS', W / 2, 500, 80, { color: '#ffffff', stroke: INK, scale: backOut(CUT(13) + .12, CUT(13) + .37, t), rot: .02 });
    SPK.snow(t, .6); TK.blackout(ss(END - .35, END, t)); };
});

E.run({
  duration: END, sets: { DESK, SPACE, CITY }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(shot.set === 'CITY' ? v3(p.x, 0, p.z - 6) : v3(0, 0, 0), 30); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true } }, xfade: 3 / 30,
});
