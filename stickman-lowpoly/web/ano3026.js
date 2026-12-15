// DESPIERTAS EN EL AÑO 3026 — guion del usuario (curiosidades), cartoon 3D, cuerpo v2, 60 fps, cámara y grado
// RicksClips, narrador Jorge. Escenarios: cápsula de hibernación, ciudad neón del futuro con autos voladores y
// letreros en una escritura desconocida, la torre donde estaba tu casa, la azotea de noche con Orión.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as HK from './histkit.js';
import * as SPK from './space.js';
import * as G4 from './giro4.js';
import * as G3 from './giro3.js';
import * as LO from './locura.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine(L.RICKS);
const { T, CUT, SEG, END, WD } = await K.timing('ano3026');

// ---------- capsule room ----------
const RO = TK.room({ wall: '#1e2a44', wall2: '#18223a', floor: '#2a3048', lampI: 3, door: '#3ad1ff' }); const CAP = RO.G; RO.bed.visible = false; RO.desk.visible = false; RO.win.visible = false;
const pod = new THREE.Group(); pod.position.set(0, 0, -1.4); CAP.add(pod);
{ const base = L.rbox(1.2, .6, 2.6, .2, '#d8dce4', 'metal'); base.position.y = .3; pod.add(base);
  const bedM = L.rbox(1.0, .12, 2.3, .05, '#f4f4f0', 'grain'); bedM.position.y = .66; pod.add(bedM);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(1.22, .05, 2.62), new THREE.MeshBasicMaterial({ color: '#3ad1ff', toneMapped: false })); strip.position.y = .5; pod.add(strip);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, 2.5, 32, 1, true, -Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: '#a8e8ff', transparent: true, opacity: .18, roughness: .05, depthWrite: false })); lid.rotation.x = Math.PI / 2; lid.position.set(0, .72, 0); pod.add(lid); pod.userData.lid = lid; }
const frost = new THREE.PointLight('#7ad8ff', 4, 6, 1.6); frost.position.set(0, 1.8, -.6); CAP.add(frost);

// ---------- neon city of 3026 ----------
const CE = TK.city({ kind: 'neon', seed: 26 }); const CITY = CE.G;
const flyers = []; E.srand(11); for (let i = 0; i < 9; i++) { const g = new THREE.Group(); const b = L.rbox(1.6, .45, .8, .2, ['#e8e4f0', '#ff5fa2', '#3ad1ff', '#ffd23f'][i % 4], 'metal'); g.add(b);
  const gl = new THREE.Mesh(new THREE.BoxGeometry(1.64, .06, .84), new THREE.MeshBasicMaterial({ color: ['#3ad1ff', '#ff3ad8', '#7aff6a'][i % 3], toneMapped: false })); gl.position.y = -.2; g.add(gl);
  g.userData = { y: E.rr(3.6, 8), z: E.rr(-4.5, 1), sp: E.rr(3, 7) * (i % 2 ? 1 : -1), x0: E.rr(-40, 40) }; CITY.add(g); flyers.push(g); }
const glyphSign = (txt, col) => TK.board(512, 160, 3.2, (g) => { g.fillStyle = '#0a0a1a'; g.fillRect(0, 0, 512, 160); g.strokeStyle = col; g.lineWidth = 10; g.strokeRect(8, 8, 496, 144); g.fillStyle = col; g.font = 'bold 90px sans-serif'; g.textAlign = 'center'; g.fillText(txt, 256, 112); }, { glow: true });
const signs = [['⟟⏃⌰⟊ ⏁⍀', '#ff3ad8', -3, 5.0], ['⋏⏚⟟ ⌇⍜', '#3ad1ff', 3.2, 4.2], ['⏁⍀⎍ ⟒⋔', '#7aff6a', 9, 5.6]].map(([s, c, x, y]) => { const b = glyphSign(s, c); b.position.set(x, y, -7.5); CITY.add(b); return b; });
const flyUpdate = (t) => flyers.forEach(f => { const u = f.userData; f.position.set(((u.x0 + t * u.sp + 60) % 120) - 60, u.y + Math.sin(t + u.x0) * .3, u.z); f.rotation.y = u.sp > 0 ? 0 : Math.PI; });
// the tower where your house used to be
const BIG = new THREE.Group(); BIG.position.set(0, 0, -8.6); CITY.add(BIG); BIG.visible = false;
{ const body = L.rbox(7, 60, 1.6, .3, '#2a2a4a', 'metal'); body.position.y = 30; BIG.add(body);
  for (let i = 0; i < 28; i++) { const w = new THREE.Mesh(new THREE.BoxGeometry(6.2, .5, .1), new THREE.MeshBasicMaterial({ color: i % 3 ? '#ffe8a0' : '#3ad1ff', toneMapped: false })); w.position.set(0, 3 + i * 2, .82); BIG.add(w); }
  for (const x of [-3.55, 3.55]) { const e = new THREE.Mesh(new THREE.BoxGeometry(.12, 60, .12), new THREE.MeshBasicMaterial({ color: '#ff3ad8', toneMapped: false })); e.position.set(x, 30, .82); BIG.add(e); } }

// ---------- cast ----------
const LK = castLooks('ano3026', [{ g: 'm', hat: 0, outfit: 'hoodie' }, { g: 'f', hat: 1, outfit: 'jumpsuit' }, { g: 'm', hat: 1, outfit: 'jumpsuit' }, { g: 'f', hat: 0, outfit: 'puffer' }, { g: 'm', hat: 0, outfit: 'suit' }]);
const yo = new Toon({ shirt: '#e8743a', pants: '#2a3a6a', ...LK[0], h: 1.76, seed: 5 });
const f1 = new Toon({ shirt: '#e8e4f0', pants: '#5a4a8a', ...LK[1], outfitColor: '#c8c4e8', head: '#e8f0ff', h: 1.86, seed: 91 });
const f2 = new Toon({ shirt: '#3ad1ff', pants: '#1a2a4a', ...LK[2], head: '#f4e8ff', h: 1.9, seed: 93 });
const f3 = new Toon({ shirt: '#ff5fa2', pants: '#2a1a3a', ...LK[3], h: 1.8, seed: 95 });
const f4 = new Toon({ shirt: '#7aff6a', pants: '#1c1519', ...LK[4], outfitColor: '#2a1a4a', h: 1.84, seed: 97 });
const cast = [yo, f1, f2, f3, f4];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt, hd = Q.headTop;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 8)) : 0;

const ENV = {
  cap: { skyTop: '#102', skyBot: '#213', fog: null, hemiSky: '#8ad8ff', hemiGround: '#1a2030', hemiI: .9, sunI: .8, sunColor: '#a8e8ff', sunDir: [.3, .9, .6], exposure: 1.15, tint: '#e8f4ff' },
  city: { ...CE.env, exposure: 1.25 },
  sick: { ...CE.env, skyBot: '#1a3a2a', hemiSky: '#8aff9a', exposure: 1.05, tint: '#e8ffe8' },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; flyUpdate(t); BIG.visible = false; update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 44, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .1, l.z), fov, roll); };
const ZS = -5.3, YS = .25; // sidewalk

// ===================== SHOTS =====================
// 0 — "Despiertas en el año tres mil veintiséis…" the pod opens, the year counter spins 2026 → 3026
const tAno = T(0, 'año');
S(0, CUT(1), 'CAP', 'cap', (t, lt) => {
  only(CAP, yo); pod.userData.lid.rotation.z = -1.6 * ss(.4, 1.4, t); const up = ss(1.2, 2.2, t);
  X.lie(yo, up < .5, Math.PI / 2); yo.set(up < .5 ? -.05 : 1.0, up < .5 ? .98 : 0, up < .5 ? -1.4 : -.5); yo.draw({ rot: up < .5 ? -90 : 0, face: t < 1.0 ? 'sleep' : 'dizzy', facing: 1, t, blink: bl(t, 1) });
  cam(v3(1.6, 2.4, 1.4), v3(0, 1.0, -1.3), 44); lens = { focus: 3.2, blur: 6 };
  fx = (t) => { const k = ss(tAno, tAno + 1.0, t); TK.counterYear(Math.round(lerp(2026, 3026, k * k)), W / 2, 420, backOut(SEG(0), SEG(0) + .3, t), 1.1); if (k >= 1) TK.sticker('!', W / 2 + 300, 330, 130, '#ffd23f', tAno + 1, t, .1); };
});
// 1 — "y lo primero que descubres es que nadie te entiende." the street; strangers answer in an unknown script
const tNad = T(1, 'nadie');
S(CUT(1), CUT(2), 'CITY', 'city', (t) => {
  only(CITY, yo, f1, f2); yo.set(0, YS, ZS); yo.draw({ face: t > tNad ? 'worried' : 'happy', facing: -1, t, armR: [140, 30], talk: talk(t, SEG(1), tNad) });
  f1.set(-.9, YS, ZS - .4); f1.draw({ face: 'suspicious', facing: 1, t, talk: talk(t, tNad, CUT(2)) }); f2.set(.95, YS, ZS - .5); f2.draw({ face: 'think', facing: -1, t, armL: [-150, 80] });
  cam(v3(.2, 1.6, -1.6), v3(0, 1.5, ZS), 46); lens = { focus: 3.6, blur: 6 };
  fx = (t) => { X.speech('¡Hola!', W / 2 + 170, 470, 80, SEG(1) + .1, t, { tail: -1 }); LO.glyphSpeech(W / 2 - 160, 640, 9, tNad, t, { tail: 1, seed: 2 }); };
});
// 2 — "El idioma cambia muchísimo en mil años." HOLA mutates letter by letter
const tCam = T(2, 'cambia');
S(CUT(2), CUT(3), 'CITY', 'city', (t, lt) => {
  only(CITY, yo); yo.set(0, YS, ZS); yo.draw({ face: 'dizzy', facing: 1, t, sticker: 'question', stickerK: 1 });
  cam(v3(-.8, 1.4, -2.2), v3(0, 1.9, ZS - 2), 48); lens = { focus: 3.2, blur: 8 };
  fx = (t) => { const forms = ['HOLA', 'OLA', 'OLÁH', 'ÓLAJ', '⍜⌰⏃', '⟟⍜⌰⏃⏁']; const i = Math.min(forms.length - 1, Math.floor(ss(tCam, CUT(3) - .2, t) * forms.length));
    E.bigText(forms[i], W / 2, 560, 150, { color: i > 3 ? '#3ad1ff' : '#ffffff', stroke: INK, scale: 1 + .06 * Math.sin(t * 20) * (t > tCam), rot: -.03 }); F.pill('1000 AÑOS', W / 2, 1540, 90, '#7a3ad8', T(2, 'mil'), t); };
});
// 3 — "El español de hace mil años hoy casi no lo entenderías." an old scroll (Cantar de mio Cid style)
S(CUT(3), CUT(4), 'CITY', 'city', (t) => {
  only(CITY, yo); yo.set(.2, YS, ZS); yo.draw({ face: 'think', facing: -1, t, armR: [70, 40] });
  cam(v3(.6, 1.6, -2.6), v3(.1, 1.6, ZS), 44); lens = { focus: 2.8, blur: 10 };
  fx = (t) => { HK.scroll(W / 2, 760, ss(SEG(3), SEG(3) + .5, t), [['De los sos oios', 64], ['tan fuertemientre llorando,', 52], ['tornava la cabeça', 64], ['e estávalos catando.', 60], ['¿¿??', 64, '#e8263a']]); F.pill('ESPAÑOL DEL AÑO 1100', W / 2, 330, 66, '#8a5a2a', SEG(3) + .2, t); };
});
// 4 — "Tú serías el extranjero en tu propia ciudad." everyone stares
const tExt = T(4, 'extranjero');
S(CUT(4), CUT(5), 'CITY', 'city', (t, lt) => {
  only(CITY, yo, f1, f2, f3, f4); yo.set(0, YS, ZS + .5); yo.draw({ face: 'worried', facing: 1, t, sticker: 'sweat', stickerK: 1 });
  [[f1, -1.5, -.4, 1], [f2, 1.5, -.6, -1], [f3, -.8, -1.4, 1], [f4, .9, -1.6, -1]].forEach(([c, x, dz, fc]) => { c.set(x, YS, ZS + dz); c.draw({ face: 'suspicious', facing: fc, t, look: [-fc * .7, 0] }); });
  cam(v3(lerp(.3, .1, lt), lerp(3.8, 3.2, lt), -1.0), v3(0, 1.0, ZS - .6), 46); lens = { focus: 5, blur: 4 };
  fx = (t) => { TK.stamp('EXTRANJERO', W / 2, 1520, 120, tExt, t, -.06, '#ffd23f'); };
});
// 5 — "Tu cuerpo tampoco estaría listo." 6 — "Tus defensas nunca han visto los gérmenes del futuro." germs swarm
const tGer = T(6, 'gérmenes');
S(CUT(5), CUT(7), 'CITY', 'sick', (t, lt) => {
  only(CITY, yo); yo.set(0, YS, ZS); yo.draw({ face: t > tGer ? 'scared' : 'worried', facing: 1, t, armL: t > tGer ? [130, 40] : [-20, 0], armR: t > tGer ? [-130, -40] : [20, 0] });
  cam(v3(.1, 1.7, lerp(-2.4, -2.9, lt)), v3(0, 1.55, ZS), 44); lens = { focus: 2.6, blur: 10 };
  fx = (t) => { const [x, y] = hd(yo, .5); LO.germs(x, y + 80, t, ss(T(6, 'defensas'), tGer + .3, t), 10, 300); if (t < SEG(6)) F.pill('TU CUERPO NO ESTÁ LISTO', W / 2, 330, 66, '#2a9a5a', SEG(5), t); else F.pill('GÉRMENES DEL FUTURO', W / 2, 330, 72, '#a83ad8', tGer, t); };
});
// 7 — "Un simple resfriado podría tumbarte." sneeze, then flat on the ground with a thermometer
const tTum = T(7, 'tumbarte.');
S(CUT(7), CUT(8), 'CITY', 'sick', (t) => {
  only(CITY, yo); const down = t > tTum - .05; X.lie(yo, down, Math.PI / 2); yo.set(0, down ? YS + .32 : YS, ZS); yo.draw({ rot: down ? -90 : 0, face: down ? 'dizzy' : t > T(7, 'resfriado') ? 'strain' : 'worried', facing: 1, t, sticker: down ? 'dizzystars' : null, stickerK: t });
  cam(v3(.6, 1.6, -2.2), v3(0, down ? .8 : 1.4, ZS), 46, shake(t, tTum, .4, .6)); lens = { focus: 3.2, blur: 8 };
  fx = (t) => { if (t > T(7, 'resfriado') && t < tTum) TK.sticker('¡ACHÍS!', W / 2 + 120, 520, 140, '#7aff6a', T(7, 'resfriado'), t, .1); SPK.thermo(W - 170, 820, 420, ss(tTum - .3, tTum + .6, t), '40°', ss(tTum - .3, tTum, t)); };
});
// 8 — "Tu dinero no vale nada," a bill, stamped VOID
const tNada = T(8, 'nada,');
S(CUT(8), CUT(9), 'CITY', 'city', (t) => {
  only(CITY, yo, f4); yo.set(-.4, YS, ZS); yo.draw({ face: 'happy', facing: 1, t, armR: [60, 40], extra: (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x + 10, y - 10); g.rotate(-.2); g.fillStyle = '#8ad08a'; g.fillRect(-36, -18, 72, 36); g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(-36, -18, 72, 36); g.restore(); } });
  f4.set(.6, YS, ZS - .3); f4.draw({ face: 'smug', facing: -1, t, armL: [-160, 20] });
  cam(v3(.2, 1.6, -2.4), v3(.1, 1.45, ZS), 44); lens = { focus: 2.9, blur: 8 };
  fx = (t) => { LO.banknote(W / 2, 620, 1.3, backOut(SEG(8), SEG(8) + .3, t), -.06); TK.stamp('NO VALE NADA', W / 2, 640, 100, tNada, t, -.1, '#e8263a'); };
});
// 9 — "tu nombre no aparece en ningún sistema" hologram: NOT FOUND
S(CUT(9), CUT(10), 'CITY', 'city', (t) => {
  only(CITY, yo); yo.set(-.2, YS, ZS); yo.draw({ face: 'worried', facing: 1, t, armR: [100, 0], look: [.6, -.2] });
  cam(v3(.5, 1.6, -2.4), v3(.3, 1.6, ZS), 44); lens = { focus: 2.9, blur: 10 };
  fx = (t) => { LO.holo(W / 2 + 60, 700, 720, 460, 'BUSCANDO…', ['NOMBRE: ???', 'REGISTRO: 0', 'NO ENCONTRADO'], SEG(9), t, { alert: true, col: '#3ad1ff' }); };
});
// 10-11 — "y tu casa… ahora es un rascacielos." your little house (polaroid), then a crane up a neon tower
const tRas = T(11, 'rascacielos.');
S(CUT(10), CUT(11), 'CITY', 'city', (t) => {
  only(CITY, yo); yo.set(0, YS, ZS); yo.draw({ face: 'sad', facing: 1, t, back: true });
  cam(v3(.3, 1.3, -2.0), v3(0, 1.9, ZS - 3), 46); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { const k = backOut(SEG(10), SEG(10) + .3, t); if (k <= 0) return; ctx.save(); ctx.translate(W / 2, 640); ctx.rotate(-.06); ctx.scale(k, k); ctx.fillStyle = '#fffaf0'; ctx.fillRect(-260, -260, 520, 560); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(-260, -260, 520, 560);
    ctx.fillStyle = '#8ad0ff'; ctx.fillRect(-220, -220, 440, 400); ctx.fillStyle = '#7ac86a'; ctx.fillRect(-220, 110, 440, 70); ctx.fillStyle = '#f4d8a8'; ctx.fillRect(-120, -20, 240, 150); ctx.strokeRect(-120, -20, 240, 150); ctx.fillStyle = '#d8402c'; ctx.beginPath(); ctx.moveTo(-150, -20); ctx.lineTo(0, -130); ctx.lineTo(150, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7a4a2a'; ctx.fillRect(-25, 50, 50, 80); ctx.strokeRect(-25, 50, 50, 80); TK.text(ctx, 'MI CASA · 2026', 0, 250, 46, INK); ctx.restore(); };
});
S(CUT(11), CUT(12), 'CITY', 'city', (t, lt) => {
  only(CITY, yo); yo.set(0, YS, ZS); yo.draw({ face: 'awe', facing: 1, t, look: [0, -1] });
  const k = easeOut(CUT(11), CUT(12), t); BIG.visible = true; cam(v3(.4, 1.0, -1.0), v3(0, lerp(2, 26, k), -8.6), 56); lens = { focus: 12, blur: 2 };
  fx = (t) => { TK.stamp('RASCACIELOS', W / 2, 1520, 120, tRas, t, -.06, '#3ad1ff'); };
});
// 12-13 — "Pero esa noche miras arriba… y reconoces algo." the rooftop, looking up
const tRec = T(13, 'reconoces');
S(CUT(12), CUT(14), 'CITY', 'city', (t, lt) => {
  only(CITY, yo); yo.set(0, YS, ZS); yo.draw({ face: t > tRec ? 'awe' : 'sad', facing: 1, t, look: [0, -1], back: t < tRec });
  if (t < tRec) cam(v3(-.4, .9, -1.8), v3(0, 3.2, ZS - 4), 48); else cam(v3(.1, 1.9, -3.4), v3(0, 1.8, ZS), 40); lens = { focus: t < tRec ? 5 : 1.9, blur: 10 };
  fx = (t) => { ctx.save(); ctx.fillStyle = 'rgba(5,6,20,.35)'; ctx.fillRect(0, 0, W, H * .5); ctx.restore(); if (t > tRec) TK.sticker('!', W / 2 + 260, 440, 140, '#ffd23f', tRec, t, .1); };
});
// 14 — "Las estrellas se mueven tan lento que en mil años casi no cambian." Orión: 2026 vs 3026, the same
const tCasi = T(14, 'casi');
S(CUT(14), CUT(15), 'CITY', 'city', (t, lt) => {
  only(CITY); cam(v3(0, 1.0, -1.5), v3(0, 30, ZS - 12), 50); lens = { focus: 30, blur: 0 };
  fx = (t) => { ctx.save(); ctx.fillStyle = 'rgba(3,4,16,.65)'; ctx.fillRect(0, 0, W, H); ctx.restore(); G3.motes(t, .5, '220,230,255', 40);
    LO.orion(W / 2 - 300, 500, 1.0, ss(SEG(14), SEG(14) + 1.2, t), t, 1); F.pill('2026', W / 2 - 230, 330, 70, '#3a4a7a', SEG(14) + .3, t);
    LO.orion(W / 2 + 140, 520, 1.0, ss(tCasi - .6, tCasi + .6, t), t, ss(tCasi - .8, tCasi - .5, t)); F.pill('3026', W / 2 + 230, 330, 70, '#7a3ad8', tCasi - .6, t); TK.stamp('= IGUAL', W / 2, 1540, 120, tCasi, t, -.05, '#ffd23f'); };
});
// 15 — "En un mundo totalmente nuevo, lo único familiar sería el cielo." you smile at the sky, flyers pass
const tCie = T(15, 'cielo.');
S(CUT(15), CUT(16), 'CITY', 'city', (t, lt) => {
  only(CITY, yo); yo.set(0, YS, ZS); yo.draw({ face: 'blissful', facing: 1, t, look: [0, -1], armR: [150, 20] });
  cam(v3(lerp(-1.6, -1.0, lt), .8, -2.4), v3(0, 2.6, ZS - 1), 50); lens = { focus: 3.6, blur: 6 };
  fx = (t) => { LO.orion(W / 2 - 60, 180, .7, 1, t, .9); TK.stamp('EL CIELO', W / 2, 1520, 120, tCie, t, -.05, '#ffd23f'); };
});
// 16 — "¿Te atreverías a despertar?" CTA back at the pod
S(CUT(16), END, 'CAP', 'cap', (t, lt) => {
  only(CAP, yo); pod.userData.lid.rotation.z = -1.6; X.lie(yo, false); yo.set(.0, 0, .2); yo.draw({ face: 'cheeky', facing: 1, t, armR: [-30, 40] });
  cam(v3(1.0, 1.6, lerp(2.8, 2.4, lt)), v3(0, 1.3, -.6), 46); lens = { focus: 3, blur: 6 };
  fx = (t) => { E.bigText('¿TE ATREVERÍAS', W / 2, 330, 96, { color: '#ffffff', stroke: INK, scale: backOut(CUT(16), CUT(16) + .25, t), rot: -.03 }); E.bigText('A DESPERTAR?', W / 2, 460, 104, { color: '#3ad1ff', stroke: INK, scale: backOut(CUT(16) + .12, CUT(16) + .37, t), rot: .03 });
    HK.commentCTA('COMENTA', CUT(16) + .4, t, 1520); TK.blackout(ss(END - .35, END, t)); };
});

E.run({
  duration: END, sets: { CAP, CITY }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 30); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true } }, xfade: 3 / 30,
});
