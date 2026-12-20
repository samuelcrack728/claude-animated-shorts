// SE QUEDÓ CON EL CUADRO FEO DE SU ABUELA — guion del usuario (historia con giro, 2026-12-20; el final lo completó Claude
// porque el guion llegó cortado), cartoon 3D, cuerpo v2 con ropa variada, cámara y grado RicksClips medidos (encuadre keep),
// narrador Jorge, 60 fps. Escenarios: la sala de la abuela (la mesa con el joyero y el cuadro del pato), la calle de neón con la
// joyería, el mostrador del joyero, el cuarto de la hermana menor, el recuerdo en sepia con la abuela, el cuadro escondido y la nota.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as G3 from './giro3.js';
import * as Q from './quekit.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
const { T, CUT, SEG, SEGE, END, WD } = await K.timing('pato');

// ---------- the two paintings (also drawn as 2D overlays) ----------
function duckArt(g, w, h) { g.fillStyle = '#9ac8a0'; g.fillRect(0, 0, w, h); g.fillStyle = '#7ab0d8'; g.fillRect(0, h * .62, w, h * .38);
  g.save(); g.translate(w * .5, h * .55); g.rotate(-.08); g.lineWidth = w * .018; g.strokeStyle = '#3a2a14';
  g.fillStyle = '#f2d23a'; g.beginPath(); g.ellipse(0, 0, w * .26, h * .2, .1, 0, 7); g.fill(); g.stroke(); // lumpy body
  g.beginPath(); g.ellipse(w * .2, -h * .22, w * .12, h * .13, 0, 0, 7); g.fill(); g.stroke(); // head
  g.fillStyle = '#f08a2a'; g.beginPath(); g.moveTo(w * .3, -h * .22); g.lineTo(w * .44, -h * .17); g.lineTo(w * .3, -h * .14); g.closePath(); g.fill(); g.stroke(); // beak
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(w * .19, -h * .26, w * .04, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.arc(w * .2, -h * .25, w * .016, 0, 7); g.fill(); // cross-eyed
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(w * .25, -h * .28, w * .03, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.arc(w * .24, -h * .27, w * .012, 0, 7); g.fill();
  g.restore(); g.fillStyle = 'rgba(60,40,20,.25)'; for (let i = 0; i < 40; i++) { E.srand(i + 3); g.fillRect(E.rr(0, w), E.rr(0, h), E.rr(3, 9), E.rr(3, 9)); } }
function masterArt(g, w, h) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a2a6a'); gr.addColorStop(.45, '#e86a3a'); gr.addColorStop(.62, '#ffd06a'); gr.addColorStop(.63, '#2a4a3a'); gr.addColorStop(1, '#1a2a1a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff2b0'; g.beginPath(); g.arc(w * .62, h * .5, w * .1, 0, 7); g.fill();
  E.srand(7); for (let i = 0; i < 160; i++) { const x = E.rr(0, w), y = E.rr(0, h * .6), r = E.rr(2, 7); g.strokeStyle = ['#ffd06a', '#ffffff', '#ff9a5a', '#6a8ae8'][i % 4]; g.globalAlpha = .55; g.lineWidth = r; g.beginPath(); g.arc(x, y, r * 3, i, i + 2.2); g.stroke(); } g.globalAlpha = 1;
  for (let i = 0; i < 9; i++) { g.fillStyle = ['#1a3a2a', '#2a5a3a', '#0e2a1a'][i % 3]; g.beginPath(); const x = i * w / 8; g.moveTo(x - 40, h); g.quadraticCurveTo(x, h * .5 - (i % 3) * 30, x + 40, h); g.fill(); }
  g.fillStyle = '#e8d8a0'; g.font = `italic 700 ${Math.round(w * .05)}px serif`; g.textAlign = 'right'; g.fillText('M. Valdés 1889', w * .95, h * .95); }
function framed(art, cw, ch, wm, frameCol = '#8a5a2a') { const gp = new THREE.Group(); const hm = wm * ch / cw;
  const fr = L.rbox(wm + .16, hm + .16, .06, .02, frameCol, 'wood'); gp.add(fr);
  const bd = TK.board(cw, ch, wm, (g, w, h) => art(g, w, h)); bd.position.z = .035; gp.add(bd); return gp; }
// 2D framed painting overlay (screen space)
function painting2d(art, x, y, w, k, rot = 0, frameCol = '#8a5a2a') { if (k <= 0) return; const h = w * .75; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.fillStyle = frameCol; ctx.fillRect(-w / 2 - 30, -h / 2 - 30, w + 60, h + 60); ctx.shadowColor = 'transparent'; ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.strokeRect(-w / 2 - 30, -h / 2 - 30, w + 60, h + 60);
  ctx.save(); ctx.translate(-w / 2, -h / 2); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip(); art(ctx, w, h); ctx.restore(); ctx.lineWidth = 6; ctx.strokeRect(-w / 2, -h / 2, w, h); ctx.restore(); }
function jewels2d(x, y, s, a = 1, fake = 0) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.lineWidth = 7; ctx.strokeStyle = INK;
  ctx.beginPath(); for (let i = 0; i <= 12; i++) { const an = Math.PI * (.1 + .8 * i / 12); ctx.lineTo(Math.cos(an) * 150, Math.sin(an) * 110 - 60); } ctx.strokeStyle = fake ? '#9a8a5a' : '#f2c848'; ctx.lineWidth = 12; ctx.stroke();
  for (let i = 0; i <= 12; i++) { const an = Math.PI * (.1 + .8 * i / 12); ctx.fillStyle = fake ? '#8a9a8a' : ['#e8263a', '#3ad1ff', '#3aff8a'][i % 3]; ctx.beginPath(); ctx.arc(Math.cos(an) * 150, Math.sin(an) * 110 - 60, 16, 0, 7); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.fillStyle = fake ? '#a8a890' : '#f2c848'; ctx.beginPath(); ctx.arc(-200, 90, 40, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = fake ? '#8a9a8a' : '#e8263a'; ctx.beginPath(); ctx.moveTo(-200, 30); ctx.lineTo(-170, 60); ctx.lineTo(-200, 80); ctx.lineTo(-230, 60); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore(); }

// ---------- grandma's living room ----------
const CR = TK.room({ wall: '#c8a8c8', wall2: '#b898b8', floor: '#7a5434', door: '#6a3a2a', lampI: 6 }); const CASA = CR.G; CR.bed.visible = false; CR.desk.visible = false;
{ const wp = TK.board(512, 256, 11.8, (g, w, h) => { g.fillStyle = '#d8b8d0'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.35)'; for (let x = 10; x < w; x += 40) for (let y = 10; y < h; y += 40) { g.beginPath(); g.arc(x + (y % 80 ? 20 : 0), y, 6, 0, 7); g.fill(); } }); wp.position.set(0, 3, -2.87); CASA.add(wp); }
const table = new THREE.Group(); table.position.set(.2, 0, -1.4); CASA.add(table);
{ const tp = L.rbox(2.6, .08, 1.1, .03, '#6a3a1e', 'wood'); tp.position.y = .78; table.add(tp); for (const x of [-1.15, 1.15]) for (const z of [-.45, .45]) { const lg = L.pbox(.08, .78, .08, '#4a2a14', 'wood'); lg.position.set(x, .39, z); table.add(lg); }
  const box = L.rbox(.5, .22, .34, .04, '#a8262c', 'grain'); box.position.set(-.7, .93, .1); table.add(box); const lid = L.rbox(.52, .05, .36, .02, '#f2c848', 'metal', { metal: .7, rough: .3 }); lid.position.set(-.7, 1.06, .1); table.add(lid);
  for (let i = 0; i < 6; i++) { const gm = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8), new THREE.MeshBasicMaterial({ color: ['#e8263a', '#3ad1ff', '#3aff8a', '#f2c848'][i % 4], toneMapped: false })); gm.position.set(-.85 + (i % 3) * .14, 1.1, .02 + Math.floor(i / 3) * .12); table.add(gm); } }
const duckT = framed(duckArt, 256, 192, 1.0); duckT.position.set(.9, 1.25, -1.6); duckT.rotation.x = -.15; CASA.add(duckT);
const photo = framed((g, w, h) => { g.fillStyle = '#e8d8c0'; g.fillRect(0, 0, w, h); g.fillStyle = '#f7f1ea'; g.beginPath(); g.ellipse(w / 2, h * .45, w * .26, h * .3, 0, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#e8e8ee'; g.beginPath(); g.arc(w / 2, h * .2, w * .22, Math.PI, 0); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(w * .42, h * .45, 6, 0, 7); g.arc(w * .58, h * .45, 6, 0, 7); g.fill(); g.beginPath(); g.arc(w / 2, h * .55, 20, .2, Math.PI - .2); g.stroke(); }, 192, 256, .6, '#2a1a12');
photo.position.set(-2.6, 2.5, -2.85); CASA.add(photo);
const ribbon = L.pbox(.5, .06, .02, '#111111', 'grain'); ribbon.position.set(-2.4, 2.95, -2.8); ribbon.rotation.z = -.7; CASA.add(ribbon);
const sofa = new THREE.Group(); sofa.position.set(-2.6, 0, -1.9); CASA.add(sofa);
{ const s = L.rbox(2.2, .5, .9, .12, '#5a7a5a', 'grain'); s.position.y = .3; sofa.add(s); const b = L.rbox(2.2, .7, .25, .1, '#5a7a5a', 'grain'); b.position.set(0, .75, -.35); sofa.add(b); }

// ---------- neon street + jewellery shop ----------
const CT = TK.city({ kind: 'neon', seed: 12, signs: ['JOYERÍA', 'ORO', 'RELOJES', 'CAFÉ', 'HOTEL', '24H', 'BAR'] }); const CI = CT.G; const SY = .25, SW = -5.8;
const jsign = TK.board(512, 140, 3.2, (g, w, h) => { g.fillStyle = '#120a1a'; g.fillRect(0, 0, w, h); g.shadowColor = '#ffd23f'; g.shadowBlur = 24; TK.text(g, 'JOYERÍA', w / 2, h / 2 + 5, 90, '#ffe680'); }, { glow: true });
jsign.position.set(.4, 3.6, -7.4); CI.add(jsign);
const JR = TK.room({ wall: '#1e2440', wall2: '#1a1e36', floor: '#2a2430', door: '#3a2a1a', lampI: 5 }); const JOY = JR.G; JR.bed.visible = false; JR.desk.visible = false; JR.win.visible = false;
const vitrina = new THREE.Group(); vitrina.position.set(0, 0, -.8); JOY.add(vitrina);
{ const b = L.rbox(3.6, .95, .8, .04, '#2a2030', 'wood'); b.position.y = .48; vitrina.add(b); const gl = new THREE.Mesh(new THREE.BoxGeometry(3.6, .3, .8), new THREE.MeshPhysicalMaterial({ color: '#cfefff', transparent: true, opacity: .25, roughness: .05 })); gl.position.y = 1.1; vitrina.add(gl);
  const vel = L.pbox(3.4, .02, .7, '#5a1a3a', 'grain'); vel.position.y = .97; vitrina.add(vel);
  for (let i = 0; i < 10; i++) { const gm = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), new THREE.MeshBasicMaterial({ color: ['#f2c848', '#ffffff', '#3ad1ff'][i % 3], toneMapped: false })); gm.position.set(-1.5 + i * .33, 1.0, (i % 2) * .2 - .1); vitrina.add(gm); } }
const jsLt = new THREE.PointLight('#fff0d0', 10, 10, 1.3); jsLt.position.set(0, 3.2, .6); JOY.add(jsLt);
const jlogo = TK.board(512, 128, 2.4, (g, w, h) => { g.fillStyle = '#120a1a'; g.fillRect(0, 0, w, h); TK.text(g, '◆ JOYERÍA ◆', w / 2, h / 2 + 4, 58, '#ffe680'); }, { glow: true }); jlogo.position.set(0, 3.6, -2.86); JOY.add(jlogo);

// ---------- the younger sister's bedroom ----------
const RR = TK.room({ wall: '#a8d8e8', wall2: '#98c8d8', floor: '#c89a66', door: '#e8a05a', blanket: '#ff8aa8', lampI: 6 }); const CUARTO = RR.G; RR.desk.visible = false;
{ const { g, t } = RR.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#ff9a6a'); gr.addColorStop(1, '#ffe0a0'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t.needsUpdate = true; }
const PX = -.4, PY = 2.4, PZ = -2.82; // where she hangs the duck
const duckW = framed(duckArt, 256, 192, 1.2); CUARTO.add(duckW);
const masterW = framed(masterArt, 256, 192, 1.12, '#d8a838'); CUARTO.add(masterW); masterW.visible = false;
const nail = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#8a8a8a' })); nail.position.set(PX, PY + .55, PZ + .02); CUARTO.add(nail);
function setDuck(o = {}) { duckW.position.set(PX + (o.x ?? 0), PY + (o.y ?? 0), PZ + .05 + (o.z ?? 0)); duckW.rotation.set(o.rx ?? 0, 0, o.rz ?? 0); }

// ---------- cast ----------
const LK = castLooks('pato', [{ g: 'f', hat: 0, outfit: 'dress', style: 'long' }, { g: 'f', hat: 0, outfit: 'hoodie' }, { g: 'm', age: 'old', hat: 0, outfit: 'apron' }, { g: 'f', age: 'old', hat: 0, outfit: 'sweater' }, { g: 'f', age: 'kid', hat: 0, outfit: 'tee' }]);
const mayor = new Toon({ shirt: '#c8326a', pants: '#2a2a34', ...LK[0], outfitColor: '#8a1a4a', necklace: '#f2c848', h: 1.72, seed: 61 });
const menor = new Toon({ shirt: '#5a8ad8', pants: '#3a3a4a', ...LK[1], outfitColor: '#5a8ad8', h: 1.64, seed: 63 });
const joyero = new Toon({ shirt: '#e8e0d0', pants: '#3a3030', ...LK[2], outfitColor: '#3a2a20', glasses: true, beard: LK[2].hair.color, h: 1.7, seed: 65 });
const abuela = new Toon({ shirt: '#a86ac8', pants: '#5a4a5a', ...LK[3], glasses: true, h: 1.58, seed: 67 });
const nina = new Toon({ shirt: '#ffb03a', pants: '#3a5aa8', hair: LK[1].hair, outfit: 'tee', print: 'heart', printCol: '#ff3a4a', build: 'kid', h: 1.1, seed: 63 });
const cast = [mayor, menor, joyero, abuela, nina];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const boxHand = (side = 0) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y - 20); g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = '#a8262c'; g.fillRect(-46, -30, 92, 56); g.strokeRect(-46, -30, 92, 56); g.fillStyle = '#f2c848'; g.fillRect(-50, -40, 100, 14); g.strokeRect(-50, -40, 100, 14); g.restore(); };
const duckHand = (side = 0) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y - 70); g.rotate(-.06); g.fillStyle = '#8a5a2a'; g.fillRect(-80, -60, 160, 120); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(-80, -60, 160, 120); g.translate(-68, -48); duckArt(g, 136, 96); g.restore(); };
const loupeHand = (side = 0) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y - 20); g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = 'rgba(200,240,255,.6)'; g.beginPath(); g.arc(0, -20, 24, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, 4); g.lineTo(0, 40); g.stroke(); g.restore(); };

const ENV = {
  casa: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe0d8', hemiGround: '#5a4030', hemiI: 1.05, sunI: 1.2, sunColor: '#fff0e0', sunDir: [.4, 1, .8], exposure: 1.1, tint: '#fff4ee' },
  sepia: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe8c8', hemiGround: '#6a5030', hemiI: 1.1, sunI: 1.2, sunColor: '#ffd8a0', sunDir: [.4, 1, .8], exposure: 1.1, tint: '#ffe4c0' },
  neon: { ...CT.env, exposure: 1.1 },
  joy: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#d8e0ff', hemiGround: '#2a2030', hemiI: .95, sunI: 1.1, sunColor: '#fff0e0', sunDir: [.4, 1, .8], exposure: 1.12, tint: '#f4f0ff' },
  cuarto: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe8d8', hemiGround: '#6a5040', hemiI: 1.1, sunI: 1.3, sunColor: '#ffd8b0', sunDir: [-.5, .8, .8], exposure: 1.1, tint: '#fff2ea' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], sepia: !!o.sepia, update: (t, lt) => { fx = () => {}; setDuck(); masterW.visible = false; duckW.visible = true; update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };

// ===================== SHOTS =====================
// 0 — "Su hermana se quedó con todas las joyas…" the older sister grabs the jewellery box, sparkle
const tJoy = T(0, 'joyas');
S(0, CUT(1), 'CASA', 'casa', (t) => {
  only(CASA, mayor, menor); mayor.set(-.5, 0, -.5); mayor.draw({ face: 'evil', facing: 1, look: [.3, .3], armR: [-80, -60], extra: boxHand(0), sticker: 'sparkle', stickerK: 1, t });
  menor.set(.7, 0, -.5); menor.draw({ face: 'sad', facing: -1, look: [-.5, 0], t });
  const k = easeOut(0, CUT(1), t); cam(v3(lerp(.0, .2, k), lerp(2.2, 1.9, k), lerp(5.6, 4.6, k)), v3(.1, 1.5, -.7), 46); lens = { focus: 4.6, blur: 6 };
  fx = (t) => { TK.title(t, ['EL CUADRO FEO', 'DE LA ABUELA'], SEG(1) + .3, ['#ffffff', '#ffd23f'], 280, 108); if (t > tJoy) jewels2d(W / 2 - 160, 620, .7, ss(tJoy, tJoy + .2, t)); };
});
// 1 — "¡y a ella le dejó un cuadro horrible de un pato!" the ugly duck in close-up
const tHor = T(1, 'horrible'), tPat = T(1, 'pato');
S(CUT(1), CUT(2), 'CASA', 'casa', (t) => {
  only(CASA, menor); menor.set(.7, 0, -.5); menor.draw({ face: 'puffed', facing: -1, look: [0, .4], armR: [-80, -70], extra: duckHand(0), t });
  const k = easeOut(CUT(1), CUT(2), t); cam(v3(.4, 1.7, lerp(3.4, 2.8, k)), v3(.7, 1.6, -.5), 42); lens = { focus: 3, blur: 10 };
  fx = (t) => { painting2d(duckArt, W / 2, 560, 560, backOut(T(1, 'cuadro') - .1, T(1, 'cuadro') + .2, t) * .9, -.05); if (t > tHor) TK.stamp('HORRIBLE', W / 2, 330, 110, tHor, t, -.08, '#7a8a2a'); if (t > tPat) TK.sticker('CUAC', W / 2 + 300, 760, 80, '#ffd23f', tPat, t, .15); };
});
// 2 — "Cuando murió la abuela, la hermana mayor se lo llevó todo." the photo with the black ribbon, then she walks out loaded
const tMur = T(2, 'murió'), tLle = T(2, 'llevó');
S(CUT(2), CUT(3), 'CASA', 'casa', (t) => {
  only(CASA, mayor); const k = ss(T(2, 'hermana') - .2, CUT(3) + .2, t); mayor.set(lerp(-1.2, 1.4, k), 0, .2); mayor.draw({ face: 'grin', facing: 1, ...E.walkPose(t, .8), armR: [-80, -70], armL: [80, 70], extra: boxHand(0), t });
  const e = easeOut(CUT(2), CUT(3), t); cam(v3(lerp(-2.4, lerp(-1.2, 1.4, k), e), lerp(2.4, 1.9, e), lerp(.8, 4.4, e)), v3(lerp(-2.6, lerp(-1.2, 1.4, k), e), lerp(2.4, 1.5, e), lerp(-2.8, .2, e)), 44); lens = { focus: lerp(3.6, 4.4, e), blur: 7 };
  fx = (t) => { if (t < tLle) F.pill('LA ABUELA', W / 2, 330, 70, '#3a2a3a', tMur - .1, t); if (t > tLle) { F.pill('SE LO LLEVÓ TODO', W / 2, 330, 64, '#c8326a', tLle, t); jewels2d(W / 2 + 200, 640, .5, 1); } };
});
// 3 — "«Quédate con el pato», le dijo riéndose." she laughs and points; the younger one hugs the duck
const tQue = T(3, 'quédate');
S(CUT(3), CUT(4), 'CASA', 'casa', (t) => {
  only(CASA, mayor, menor); const lg = Math.sin(t * 16) * 6; mayor.set(-.3, 0, .2); mayor.draw({ face: 'grin', facing: 1, look: [.5, 0], armR: [-90, -90], armL: [70, 50], extra: boxHand(1), headTilt: lg, t });
  menor.set(.75, 0, .2); menor.draw({ face: 'sad', facing: -1, look: [-.4, .3], armR: [-80, -70], extra: duckHand(0), t });
  cam(v3(.2, 1.8, 4.6), v3(.25, 1.55, .2), 44); lens = { focus: 4.4, blur: 6 };
  fx = (t) => { X.speech('¡QUÉDATE\nCON EL PATO!', W / 2 - 150, 420, 60, tQue - .05, t, { tail: 1 }); TK.sticker('JA JA', W / 2 - 260, 700, 80, '#ffd23f', T(3, 'riéndose'), t, -.15); };
});
// 4 — "Fue a vender las joyas…" the neon street, she walks to the jewellery shop
S(CUT(4), CUT(5), 'CI', 'neon', (t) => {
  only(CI, mayor); const k = ss(SEG(4) - .2, CUT(5) + .2, t); mayor.set(lerp(-1.6, .2, k), SY, SW + .8); mayor.draw({ face: 'smug', facing: 1, ...E.walkPose(t, .8), armR: [-80, -70], extra: boxHand(0), t });
  cam(v3(lerp(-1.6, -.8, k), 1.0, SW + 5.0), v3(lerp(-.6, .2, k), 2.8, SW - 1.0), 54); lens = { focus: 5, blur: 5 };
  fx = (t) => { F.pill('A VENDERLAS', W / 2, 330, 72, '#7a1a5a', T(4, 'vender'), t); TK.sticker('$', W / 2 + 280, 560, 120, '#3aff8a', T(4, 'joyas'), t, .1); };
});
// 5 — "y el joyero le dijo:" the jeweller looks through his loupe
S(CUT(5), CUT(6), 'JOY', 'joy', (t) => {
  only(JOY, joyero, mayor); joyero.set(-.3, 0, -1.6); joyero.draw({ face: 'suspicious', facing: 1, look: [0, .5], armR: [-70, -90], extra: loupeHand(0), t });
  mayor.set(1.0, 0, .1); mayor.draw({ face: 'grin', facing: -1, look: [-.4, 0], t });
  cam(v3(1.6, 2.2, 3.4), v3(.3, 1.7, -.7), 46); lens = { focus: 3.8, blur: 7 };
  fx = (t) => jewels2d(W / 2, 760, .6, ss(SEG(5), SEG(5) + .2, t));
});
// 6 — "«Son falsas. Todas»." FALSAS stamp, the jewels go grey, she is shocked
const tFal = T(6, 'falsas'), tTod = T(6, 'todas');
S(CUT(6), CUT(7), 'JOY', 'joy', (t) => {
  only(JOY, joyero, mayor); joyero.set(0, 0, -1.6); joyero.draw({ face: 'stern', facing: 1, look: [.5, 0], mouthOpen: t > tFal && t < tTod + .4 ? .5 : 0, t });
  mayor.set(.9, 0, .2); mayor.draw({ face: t > tTod ? 'terror' : 'shock', facing: -1, look: [-.4, 0], sticker: t > tTod ? 'sweat' : null, stickerK: 1, t });
  cam(v3(1.6, 1.8, 3.4), v3(.5, 1.6, -.6), 44, shake(t, tTod, .4, .6)); lens = { focus: 3.6, blur: 8 };
  fx = (t) => { jewels2d(W / 2, 780, .6, 1, ss(tFal, tFal + .3, t) > .5 ? 1 : 0); if (t > tFal) TK.stamp('FALSAS', W / 2, 360, 130, tFal, t, -.1); if (t > tTod) F.pill('TODAS', W / 2, 520, 80, '#141a3a', tTod, t); };
});
// 7 — "Mientras tanto, la menor colgó el pato en su cuarto," she hangs the duck on her wall
const tCol = T(7, 'colgó');
S(CUT(7), CUT(8), 'CUARTO', 'cuarto', (t) => {
  only(CUARTO, menor); const k = ss(SEG(7), tCol + .3, t); setDuck({ y: lerp(-.5, 0, k), z: lerp(.4, 0, k), rz: lerp(.1, 0, k) });
  menor.set(PX + .35, 0, -1.7); menor.draw({ face: 'content', facing: -1, back: true, armR: [-150, 20], armL: [150, -20], t });
  cam(v3(PX + .6, 2.0, 2.6), v3(PX, 1.9, -2.2), 46); lens = { focus: 4.6, blur: 5 };
  fx = (t) => Q.timeCard('MIENTRAS TANTO', SEG(7) - .1, t, {});
});
// 8 — "porque a la abuela le encantaba." sepia memory: grandma and the little girl laughing at the duck
S(CUT(8), CUT(9), 'CASA', 'sepia', (t) => {
  only(CASA, abuela, nina); abuela.set(.1, 0, -.4); abuela.draw({ face: 'happy', facing: 1, look: [.5, 0], armR: [-80, 20], t }); nina.set(.9, 0, -.4); nina.draw({ face: 'grin', facing: -1, look: [-.4, .2], armL: [150, -10], t });
  const k = easeOut(CUT(8), CUT(9), t); cam(v3(lerp(.2, .5, k), 1.6, lerp(4.0, 3.4, k)), v3(.6, 1.3, -.9), 44); lens = { focus: 3.6, blur: 8 };
  fx = (t) => { TK.sepiaFrame(t, CUT(8)); for (let i = 0; i < 3; i++) { const q = ((t - SEG(8)) * .8 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - q; E.bigText('♥', W / 2 - 120 + i * 120, 700 - q * 260, 80, { color: '#ff6a8a', stroke: INK }); ctx.restore(); } F.pill('LE ENCANTABA', W / 2, 330, 70, '#7a3a14', T(8, 'encantaba') - .1, t); };
}, { sepia: 1 });
// 9 — "Pero el marco estaba flojo…" close on the painting tilting on its nail
const tFlo = T(9, 'flojo');
S(CUT(9), CUT(10), 'CUARTO', 'cuarto', (t) => {
  only(CUARTO); const w = ss(SEG(9), tFlo + .2, t); setDuck({ rz: Math.sin(t * 9) * .05 * w + .08 * w });
  const k = easeOut(CUT(9), CUT(10), t); cam(v3(PX + .3, PY - .2, lerp(1.0, .4, k)), v3(PX, PY + .1, PZ), 44); lens = { focus: 2, blur: 10 };
  fx = (t) => { if (t > tFlo) E.bigText('!', W / 2 + 300, 520, 200, { color: '#ffd23f', stroke: INK, scale: backOut(tFlo, tFlo + .2, t), rot: .12 }); F.pill('FLOJO', W / 2, 330, 80, '#e8453c', tFlo - .05, t); };
});
// 10 — "y se cayó." the painting falls and hits the floor; crack, shake
const tCay = T(10, 'cayó');
S(CUT(10), CUT(11), 'CUARTO', 'cuarto', (t) => {
  only(CUARTO, menor); const f = easeIn(tCay - .15, tCay + .25, t); setDuck({ y: lerp(0, -PY + .1, f), z: lerp(0, .45, f), rx: lerp(0, -1.45, f), rz: lerp(.1, .25, f) });
  menor.set(PX + 1.6, 0, -.4); menor.draw({ face: f > .9 ? 'shock' : 'neutral', facing: -1, look: [-.6, .3], t });
  cam(v3(PX + 1.0, 1.7, 3.0), v3(PX + .4, 1.2, -2.0), 48, shake(t, tCay + .25, .4, .7)); lens = { focus: 4.4, blur: 5 };
  fx = (t) => { if (t > tCay + .22) { TK.sticker('¡CRAC!', W / 2, 520, 120, '#ffffff', tCay + .22, t, -.1); const [x, y] = TK.toScreen(PX, .1, PZ + .5); X.cracks(x, y, 120, 1); } };
});
// 11 — "Detrás del pato había otro cuadro escondido." 2D: the duck canvas peels away, a hidden painting underneath
const tDet = T(11, 'detrás'), tEsc = T(11, 'escondido');
S(CUT(11), CUT(12), 'CUARTO', 'cuarto', (t) => {
  only(CUARTO, menor); setDuck({ y: -PY + .1, z: .45, rx: -1.45, rz: .25 }); menor.set(PX + 1.1, 0, -.7); menor.draw({ face: 'awe', facing: -1, look: [-.5, .5], t });
  cam(v3(PX + 1.2, 2.0, 2.6), v3(PX + .6, 1.3, -1.4), 46); lens = { focus: 3.6, blur: 8 };
  fx = (t) => { const k = backOut(tDet - .1, tDet + .2, t), peel = ss(T(11, 'otro'), tEsc + .3, t); painting2d(masterArt, W / 2, 650, 600, k, -.03, '#d8a838');
    if (peel < 1) { ctx.save(); ctx.translate(W / 2, 650); ctx.rotate(-.03); ctx.scale(k, k); ctx.beginPath(); ctx.rect(-300, -225, 600 * (1 - peel), 450); ctx.clip(); ctx.translate(-300, -225); duckArt(ctx, 600, 450); ctx.restore(); }
    if (t > tEsc) F.pill('ESCONDIDO', W / 2, 330, 80, '#141a3a', tEsc, t); };
});
// 12 — "Una pintura original de un pintor famoso." the hidden painting with a golden frame, sparkles
const tOri = T(12, 'original'), tFam = T(12, 'famoso');
S(CUT(12), CUT(13), 'CUARTO', 'cuarto', (t) => {
  only(CUARTO, menor); duckW.visible = false; masterW.visible = true; masterW.position.set(PX, PY, PZ + .05); menor.set(PX + .9, 0, -1.2); menor.draw({ face: 'stars', facing: -1, look: [-.6, .3], t });
  const k = easeOut(CUT(12), CUT(13), t); cam(v3(PX + .9, 2.1, lerp(1.4, .8, k)), v3(PX + .3, 2.15, -2.4), 46); lens = { focus: 3.6, blur: 8 };
  fx = (t) => { F.pill('ORIGINAL', W / 2, 330, 84, '#b8862a', tOri - .05, t); if (t > tFam) F.pill('PINTOR FAMOSO', W / 2, 460, 64, '#141a3a', tFam - .1, t); for (let i = 0; i < 6; i++) F.spark(160 + i * 150, 620 + (i % 2) * 160, 1 + .3 * Math.sin(t * 10 + i), ss(tOri, tOri + .3, t), '#ffe680'); };
});
// 13 — "Valía más que todas las joyas juntas." a balance: the painting outweighs the (fake) jewels; price climbs
const tVal = T(13, 'valía');
S(CUT(13), CUT(14), 'CUARTO', 'cuarto', (t) => {
  only(CUARTO, menor); duckW.visible = false; masterW.visible = true; masterW.position.set(PX, PY, PZ + .05); menor.set(PX + .9, 0, -1.2); menor.draw({ face: 'blissful', facing: -1, look: [-.6, .3], t });
  cam(v3(PX + .4, 1.9, 3.8), v3(PX + .4, 1.8, -1.8), 46); lens = { focus: 5, blur: 5 };
  fx = (t) => { const k = ss(tVal, SEGE(13), t), tilt = lerp(0, .22, k); ctx.save(); ctx.globalAlpha = .55 * ss(SEG(13) - .1, SEG(13) + .2, t); ctx.fillStyle = '#0c1020'; ctx.fillRect(0, 0, W, H); ctx.restore(); ctx.save(); ctx.translate(W / 2, 700); ctx.scale(1.3, 1.3); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.fillStyle = '#8a8a9a';
    ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, 260); ctx.stroke(); ctx.save(); ctx.rotate(-tilt); ctx.beginPath(); ctx.moveTo(-300, 0); ctx.lineTo(300, 0); ctx.stroke(); ctx.restore();
    const ly = Math.sin(tilt) * 300; painting2d(masterArt, 300, -ly - 140, 220, 1, 0, '#d8a838'); jewels2d(-300, ly - 120, .55, 1, 1); ctx.restore();
    const n = Math.round(k * 2000000); TK.text(ctx, '$ ' + n.toLocaleString('es-CO'), W / 2, 1060, 96, '#3aff8a', { stroke: 18 }); F.pill('MÁS QUE TODAS LAS JOYAS', W / 2, 330, 56, '#141a3a', T(13, 'más'), t); };
});
// 14 — "Y pegada atrás, una nota de la abuela:" the note taped to the back of the duck
const tNot = T(14, 'nota');
S(CUT(14), CUT(15), 'CUARTO', 'cuarto', (t) => {
  only(CUARTO, menor); setDuck({ y: -PY + .1, z: .45, rx: -1.45, rz: .25 }); menor.set(PX + .6, 0, -.5); menor.draw({ face: 'awe', facing: -1, look: [-.3, .6], t });
  cam(v3(PX + 1.4, 1.7, 2.8), v3(PX + .4, 1.4, -.6), 46); lens = { focus: 3.2, blur: 9 };
  fx = (t) => { G3.noteCard(W / 2, 650, 680, ['Para mi nieta:', ''], backOut(tNot - .1, tNot + .2, t), ss(tNot, SEGE(14) + .2, t), { size: 84, ratio: .62 }); F.pill('LA ABUELA', W / 2, 330, 70, '#7a3a14', T(14, 'abuela') - .1, t); };
});
// 15 — "«Lo que brilla no siempre vale." note in close-up, first line writes itself
S(CUT(15), CUT(16), 'CUARTO', 'cuarto', (t) => {
  only(CUARTO, menor); setDuck({ y: -PY + .1, z: .45, rx: -1.45, rz: .25 }); menor.set(PX + .6, 0, -.5); menor.draw({ face: 'crying', facing: -1, look: [-.3, .6], sticker: 'tear', stickerK: 1, t });
  cam(v3(PX + .6, 1.9, 1.8), v3(PX + .6, 1.85, -.5), 42); lens = { focus: 2.2, blur: 12 };
  fx = (t) => G3.noteCard(W / 2, 640, 760, ['Lo que brilla', 'no siempre vale.'], 1, ss(SEG(15), SEGE(15) + .1, t), { size: 84, ratio: .62 });
});
// 16 — "Y lo que vale casi nunca brilla»." second half of the note
S(CUT(16), CUT(17), 'CUARTO', 'cuarto', (t) => {
  only(CUARTO, menor); duckW.visible = false; masterW.visible = true; masterW.position.set(PX, PY, PZ + .05); menor.set(PX + .6, 0, -1.0); menor.draw({ face: 'blissful', facing: -1, look: [-.4, .4], sticker: 'tear', stickerK: 1, t });
  const k = easeOut(CUT(16), CUT(17), t); cam(v3(PX + .5, 2.0, lerp(3.0, 2.4, k)), v3(PX + .3, 1.9, -1.4), 44); lens = { focus: 3.4, blur: 8 };
  fx = (t) => G3.noteCard(W / 2, 640, 760, ['Y lo que vale', 'casi nunca brilla.'], 1, ss(SEG(16), SEGE(16) + .1, t), { size: 84, ratio: .62 });
});
// 17 — "¿Tú qué habrías elegido?" choice: the jewels or the duck
S(CUT(17), END, 'CUARTO', 'cuarto', (t) => {
  only(CUARTO, menor); duckW.visible = false; masterW.visible = true; masterW.position.set(PX, PY, PZ + .05); menor.set(PX + .7, 0, -1.2); menor.draw({ face: 'happy', facing: -1, look: [-.4, .2], t });
  const e = easeOut(CUT(17), END, t); cam(v3(PX + .6, lerp(2.0, 2.4, e), lerp(3.4, 5.0, e)), v3(PX + .4, 1.8, -1.6), 46); lens = { focus: 5, blur: 5 };
  fx = (t) => { const k = backOut(SEG(17), SEG(17) + .25, t); jewels2d(W / 2 - 250, 720, .75 * k, 1); painting2d(duckArt, W / 2 + 250, 700, 360, k, .05); TK.text(ctx, 'O', W / 2, 700, 100, '#ffffff', { stroke: 16 });
    F.pill('¿TÚ QUÉ HABRÍAS ELEGIDO?', W / 2, 330, 56, '#141a3a', SEG(17), t); TK.blackout(ss(END - .5, END, t)); };
});

E.run({
  duration: END, sets: { CASA, CI, JOY, CUARTO }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 30); L.cine(L.RICKS); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true, amp: 2.4, period: 1.2 } }, xfade: 3 / 30,
});
