// LAS GALLETAS EN MI VENTANA — guion del usuario (historia con giro, cómica), cartoon 3D, 60 fps,
// cámara y grado RicksClips medidos, narrador Jorge. Escenarios: barrio nevado (casa azul con ventana y repisa),
// vecinos sospechosos, cámara de seguridad con visión nocturna, la cocina con el tarro de galletas, el árbol.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as NK from './natkit.js';
import * as G4 from './giro4.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
L.cine(L.RICKS);
const { T, CUT, SEG, END, WD } = await K.timing('mapache');

// =============== sets ===============
const CE = TK.city({ kind: 'nieve', seed: 5 }); const EXT = CE.G;
const near = CE.blds.filter(b => b.side < 0).sort((a, b) => Math.abs(a.x) - Math.abs(b.x))[0]; near.b.visible = false;
const MX = near.x, MZ = -7.6, SW = .25;
const WH = G4.windowHouse({ wall: '#5a8ad0' }); WH.G.position.set(MX, 0, MZ); EXT.add(WH.G); WH.pot.position.y = SW; WH.bin.position.y = SW;
const LX = MX + 1.0, LY = 1.15, LZ = MZ + .22; // ledge
const snowman = new THREE.Group(); snowman.position.set(MX - 3.3, SW, MZ + 3.6); EXT.add(snowman);
{ for (const [y, r] of [[.35, .38], [.92, .28], [1.36, .2]]) { const b = L.pmesh(new THREE.SphereGeometry(r, 16, 12), L.paint('#ffffff', 'plaster', { rough: 1 })); b.position.y = y; snowman.add(b); }
  const nose = L.pmesh(new THREE.ConeGeometry(.04, .2, 8).rotateX(Math.PI / 2), L.paint('#ff8a2a', 'grain')); nose.position.set(0, 1.36, .24); snowman.add(nose);
  for (const sx of [-1, 1]) { const e = L.pmesh(new THREE.SphereGeometry(.025, 6, 5), L.paint('#111', 'grain')); e.position.set(sx * .07, 1.42, .18); snowman.add(e); } }
const tree = NK.pine(1.5, 2); tree.position.set(MX + 5.9, SW, MZ + 1.0); EXT.add(tree);
const branchY = 2.1;
const br = NK.branch(2.0); br.position.set(MX + 4.6, branchY - .05, MZ + 4.4); EXT.add(br);
// kitchen
const KR = TK.room({ wall: '#f4e2c4', wall2: '#ead6b4', floor: '#c8a878', lampI: 6 }); const KIT = KR.G; KR.bed.visible = false; KR.win.position.set(-1.6, 2.0, -2.88);
const nightSky = (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#060a20'); gr.addColorStop(1, '#1a2850'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(70, 60, 18, 0, 7); g.fill(); g.fillStyle = '#ffffff'; for (let i = 0; i < 30; i++) g.fillRect((i * 53) % 256, (i * 97) % 256, 3, 3); };
{ const { g, t } = KR.sky.userData; nightSky(g); t.needsUpdate = true; }
const counter = L.rbox(4.2, 1.0, .8, .05, '#e8e4dc', 'grain'); counter.position.set(1.6, .5, -2.5); KIT.add(counter);
const ctop = L.rbox(4.3, .08, .85, .03, '#4a5a6a', 'stone'); ctop.position.set(1.6, 1.04, -2.5); KIT.add(ctop);
const jar3 = new THREE.Group(); jar3.position.set(1.2, 1.08, -2.45); KIT.add(jar3);
{ const gl = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .5, 20), new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: .35, roughness: .1 })); gl.position.y = .25; jar3.add(gl);
  const lid = L.pmesh(new THREE.CylinderGeometry(.24, .24, .08, 20), L.paint('#e8453c', 'grain')); lid.position.y = .54; lid.name = 'lid'; jar3.add(lid);
  for (let i = 0; i < 6; i++) { const c = G4.cookie3d(.1); c.position.set((i % 2 - .5) * .12, .03 + i * .06, 0); c.rotation.set(.3 * (i % 2), i, 0); c.name = 'c' + i; jar3.add(c); } }
const jarCookies = (n) => { for (let i = 0; i < 6; i++) jar3.getObjectByName('c' + i).visible = i < n; };

// =============== cast ===============
const prota = new Toon({ shirt: '#5ab0e0', pants: '#5ab0e0', pattern: 'stripes', patternColor: '#3a8ac0', hair: { color: '#3a2214', style: 'spiky' }, h: 1.76, seed: 61 });
const capucha = new Toon({ shirt: '#3a3a44', pants: '#26262e', hat: 'hood', hatColor: '#2a2a34', h: 1.84, seed: 63 });
const senora = new Toon({ shirt: '#a04ac8', pants: '#5a3a6a', hair: { color: '#c8c8cc', style: 'bun' }, glasses: true, h: 1.6, seed: 65 });
const nino = new Toon({ shirt: '#e8453c', pants: '#2a4a7a', hat: 'beanie', hatColor: '#ffd23f', build: 'kid', seed: 67 });
const cast = [prota, capucha, senora, nino];
const coon = G4.raccoon(.8);
const only = (set, ...vis) => { cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); }); if (coon.parent !== set) set.add(coon); coon.visible = vis.includes(coon); };
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 8)) : 0;
const bl = E.blinkAt;
const cookieHand = (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x + 6, y - 18); g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fillStyle = '#d99a52'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#4a2a18'; for (const [cx, cy] of [[-9, -6], [10, -2], [-2, 11], [12, 12]]) { g.beginPath(); g.arc(cx, cy, 4, 0, 7); g.fill(); } g.restore(); };
const both = (...fs) => (g, J) => fs.forEach(f => f && f(g, J));
const C = (o) => coon.userData.redraw(o);

const ENV = {
  day: { ...CE.env, exposure: 1.05 },
  night: { ...CE.env, skyTop: '#05081a', skyBot: '#1c2a4a', fog: ['#1a2440', 25, 150], hemiSky: '#7a8ac8', hemiGround: '#5a6a88', hemiI: .7, sunI: .5, sunColor: '#9ab0ff', exposure: 1.15, tint: '#e0e8ff' },
  kitN: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#9aa8e0', hemiGround: '#3a3040', hemiI: .7, sunI: .6, sunColor: '#b0c0ff', sunDir: [.4, .9, .8], exposure: 1.12, tint: '#e8ecff' },
  kitD: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff2dc', hemiGround: '#7a5a3a', hemiI: 1.0, sunI: 1.1, sunColor: '#fff4e0', sunDir: [.4, .9, .8], exposure: 1.1, tint: '#fff6ec' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; update(t, lt); }, hard: !!o.hard });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
const scr = (x, y, z) => TK.toScreen(x, y, z);
const snowFall = (t, a = 1) => { ctx.save(); ctx.fillStyle = `rgba(255,255,255,${.85 * a})`; E.srand(21); for (let i = 0; i < 90; i++) { const x = (E.rr(0, W) + Math.sin(t * 1.3 + i) * 30), sp = E.rr(80, 200), y = (E.rr(0, H) + t * sp) % H, r = E.rr(3, 8); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } ctx.restore(); };
const feed = (t, time) => G4.camFeed(t, { time, label: 'CAM 01 · VENTANA' });
const feedCam = (k = 0, fov = 52) => cam(v3(MX + 2.75 - k * .9, 1.45, MZ + 2.4 - k * 1.2), v3(LX - .45, 1.0, LZ), fov);

// ===================== SHOTS =====================
// 0a — hook: cookies on the snowy window ledge at dawn. Title.
const tGal = T(0, 'GALLETAS');
S(0, tGal - .1, 'EXT', 'day', (t, lt) => {
  only(EXT); WH.setCookies(3);
  cam(v3(LX + .9, 1.5, LZ + 2.2), v3(LX, 1.2, LZ), 38); lens = { focus: 2.3, blur: 8 };
  fx = (t) => { snowFall(t, .6); TK.title(t, ['PUSE UNA', 'CÁMARA…'], 2.0, ['#ffffff', '#ffd23f'], 300, 120); };
});
// 0b — "GALLETAS en mi ventana." he finds them, in pyjamas
S(tGal - .1, CUT(1), 'EXT', 'day', (t, lt) => {
  only(EXT, prota); WH.setCookies(3); prota.set(LX - .4, SW, LZ + 1.0); prota.draw({ face: 'shock', facing: 1, t, look: [.6, -.5], armR: [40, 20] });
  cam(v3(LX + .5, 1.6, LZ + 3.6), v3(LX - .3, 1.45, LZ + .8), 40); lens = { focus: 2.9, blur: 6 };
  fx = (t) => { snowFall(t, .5); for (let i = 0; i < 3; i++) { const [x, y] = scr(LX - .3 + i * .3, LY + .1, LZ); TK.sticker('!', x, y - 60, 70, '#ffd23f', tGal + i * .1, t, 0); } };
}, { hard: true });
// 1 — "Cada mañana." the days fly, the cookies keep coming
S(CUT(1), CUT(2), 'EXT', 'day', (t, lt) => {
  only(EXT); const n = 1 + Math.floor(clamp((t - SEG(1)) / .25, 0, 3)); WH.setCookies(n);
  cam(v3(LX - .6, 1.5, LZ + 2.0), v3(LX + .1, 1.2, LZ), 36); lens = { focus: 2.1, blur: 9 };
  fx = (t) => { snowFall(t, .6); TK.calendarRain(t, SEG(1) - .15, ['LUN', 'MAR', 'MIÉ', 'JUE']); };
}, { hard: true });
// 2 — "No las como." he sniffs one, very suspicious (stink lines)
S(CUT(2), CUT(3), 'EXT', 'day', (t, lt) => {
  only(EXT, prota); WH.setCookies(2); prota.set(LX - .2, SW, LZ + 1.0); prota.draw({ face: 'suspicious', facing: 1, t, armR: [120, 60], extra: both(cookieHand, X.smell(.8, t)) });
  cam(v3(LX - .6, 1.75, LZ + 2.9), v3(LX - .15, 1.75, LZ + 1.0), 34); lens = { focus: 2.0, blur: 10 };
  fx = (t) => { TK.sticker('NO', W / 2 + 230, 520, 120, '#e8453c', SEG(2) + .1, t, .12); snowFall(t, .4); };
}, { hard: true });
// 3 — "Obvio." deadpan, cookie over the shoulder into the bin
const tObv = T(3, 'Obvio.');
S(CUT(3), CUT(4), 'EXT', 'day', (t, lt) => {
  only(EXT, prota); prota.set(LX - .9, SW, LZ + 1.3); prota.draw({ face: 'cool', facing: -1, t, armR: [lerp(120, -150, easeOut(SEG(3), SEG(3) + .25, t)), 30], extra: t < SEG(3) + .15 ? cookieHand : null });
  const lid = WH.bin.getObjectByName('lid'); lid.position.y = .83 + Math.max(0, Math.sin(clamp((t - SEG(3) - .5) / .3) * Math.PI)) * .15;
  cam(v3(LX - 1.2, 1.6, LZ + 4.4), v3(LX - 1.3, 1.45, LZ + 1.2), 40); lens = { focus: 3.0, blur: 6 };
  fx = (t) => { const k = clamp((t - SEG(3) - .12) / .45); if (k > 0 && k < 1) { const [x0, y0] = scr(LX - .9, 1.9, LZ + 1.3), [x1, y1] = scr(MX - .6, 1.2, MZ + 1.2); G4.cookie(lerp(x0, x1, k), lerp(y0, y1, k) - Math.sin(k * Math.PI) * 300, 34, k * 12); }
    F.pill('OBVIO', W / 2, 330, 110, '#3a3a44', tObv, t); };
}, { hard: true });
// 4 — "¿Quién deja galletas a un desconocido?" shrug, question marks
S(CUT(4), CUT(5), 'EXT', 'day', (t, lt) => {
  only(EXT, prota); WH.setCookies(3); prota.set(LX - .3, SW, LZ + 1.2); prota.draw({ face: 'shock', facing: 1, t, armL: [120, 70], armR: [-120, -70], mouthOpen: .5 });
  cam(v3(LX - .1, 1.6, LZ + 4.0), v3(LX - .2, 1.45, LZ + .9), 40); lens = { focus: 3.1, blur: 6 };
  fx = (t) => { snowFall(t, .4); TK.sticker('?', W / 2 - 250, 500, 150, '#ffd23f', SEG(4) + .1, t, -.15); TK.sticker('?', W / 2 + 250, 470, 170, '#ffd23f', SEG(4) + .3, t, .15); TK.sticker('?', W / 2, 360, 120, '#ffd23f', SEG(4) + .5, t, 0); };
}, { hard: true });
// 5 — "Sospecho del vecino de la capucha." the neighbours: lady, kid, hood guy (circled)
const tCap = T(5, 'capucha.');
S(CUT(5), CUT(6), 'EXT', 'day', (t, lt) => {
  only(EXT, senora, nino, capucha);
  senora.set(MX - 4.6, SW, MZ + 3.0); senora.draw({ face: 'evil', facing: 1, t, armR: [70, 40], blink: bl(t, 1) });
  nino.set(MX - 2.7, SW, MZ + 3.4); nino.draw({ face: 'grin', facing: -1, t, armL: [90, 30] });
  capucha.set(MX - .8, SW, MZ + 3.0); capucha.draw({ face: 'bored', facing: -1, t });
  const k = easeOut(SEG(5), tCap, t); cam(v3(MX - 3.3 + k * 1.6, 1.5, MZ + 9.5), v3(MX - 3.0 + k * 1.8, 1.25, MZ + 3), 44); lens = { focus: 6.5, blur: 3 };
  fx = (t) => { snowFall(t, .4); const [x, y] = scr(MX - .8, 1.6, MZ + 3.0); if (t > tCap - .05) { const a = backOut(tCap - .05, tCap + .2, t); ctx.save(); ctx.strokeStyle = '#e8263a'; ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(x, y, 170 * a, 330 * a, .05, 0, 7); ctx.stroke(); ctx.restore(); }
    TK.stamp('SOSPECHOSO', W / 2, 330, 96, tCap + .15, t, -.07); };
}, { hard: true });
// 6a — "Me mira RARO" the hood guy stares, slowly turning
const tRar = T(6, 'RARO'), tDia = T(6, 'días.');
S(CUT(6), tRar + .35, 'EXT', 'day', (t, lt) => {
  only(EXT, capucha); capucha.set(MX - .8, SW, MZ + 3.0); capucha.draw({ face: 'suspicious', facing: -1, t, look: [-1, 0] });
  cam(v3(MX - 1.6, 1.95, MZ + 5.6), v3(MX - .8, 1.95, MZ + 3.0), 30); lens = { focus: 2.7, blur: 12 };
  fx = (t) => { snowFall(t, .3); for (let i = 0; i < 2; i++) { const a = clamp((t - tRar + .1 - i * .15) / .25); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 10; const [x, y] = scr(MX - .8, 2.05, MZ + 3.0); ctx.beginPath(); ctx.arc(x - 30, y, 110 + i * 50, 2.4, 3.9); ctx.stroke(); ctx.restore(); } };
}, { hard: true });
// 6b — "todos los días." he sweats behind the curtain
S(tRar + .35, CUT(7), 'EXT', 'day', (t, lt) => {
  only(EXT, prota); prota.set(LX - .3, SW, LZ + 1.0); prota.draw({ face: 'worried', facing: 1, t, sticker: 'sweat', stickerK: 1.2, armL: [150, 30] });
  cam(v3(LX + .6, 1.8, LZ + 3.1), v3(LX - .25, 1.85, LZ + 1.0), 32); lens = { focus: 2.3, blur: 10 };
  fx = (t) => { snowFall(t, .3); Q_days(t); };
}, { hard: true });
function Q_days(t) { ['LUN', 'MAR', 'MIÉ'].forEach((d, i) => F.pill(d, W / 2 - 260 + i * 260, 330, 60, '#3a3a44', tDia - .45 + i * .12, t)); }
// 7 — "Así que instalo una cámara." he hides a camera in the plant pot
const tCam = T(7, 'cámara.');
S(CUT(7), CUT(8), 'EXT', 'day', (t, lt) => {
  only(EXT, prota); WH.camG.visible = t > tCam - .2; prota.set(MX + 2.3, SW, MZ + 1.5); prota.draw({ face: 'determined', facing: 1, t, armR: [110, 30], legL: [40, -40], legR: [-20, -30], bob: -.5 });
  cam(v3(MX + 1.9, 1.35, MZ + 4.2), v3(MX + 2.4, 1.2, MZ + 1.0), 40); lens = { focus: 3.0, blur: 7 };
  fx = (t) => { snowFall(t, .3); const [x, y] = scr(MX + 2.85, SW + 1.05, MZ + .8); if (t > tCam - .2) { F.spark(x, y, 1.2 + .2 * Math.sin(t * 12), 1, '#ffffff'); } F.pill('CÁMARA OCULTA', W / 2, 330, 84, '#e8453c', tCam - .1, t); };
}, { hard: true });
// 8 — "Tres de la mañana." the feed: night vision, empty ledge
S(CUT(8), CUT(9), 'EXT', 'night', (t, lt) => {
  only(EXT); WH.setCookies(0); WH.camG.visible = true; feedCam(0);
  lens = { focus: 2.6, blur: 2 };
  fx = (t) => { snowFall(t, .5); feed(t, '03:00:' + String(Math.floor((t - CUT(8)) * 4) + 10).padStart(2, '0')); };
}, { hard: true });
// 9 — "ALGO se acerca." a small shape comes along the snowy sidewalk
S(CUT(9), CUT(10), 'EXT', 'night', (t, lt) => {
  only(EXT, coon); WH.setCookies(0); const k = easeOut(CUT(9) - .3, CUT(10) + .4, t);
  coon.position.set(lerp(MX - 1.6, LX - .1, k), SW, lerp(MZ + 2.0, LZ + .9, k)); C({ shadow: true, step: Math.sin(t * 16), t });
  feedCam(.1); lens = { focus: 3, blur: 2 };
  fx = (t) => { snowFall(t, .5); feed(t, '03:00:41'); };
}, { hard: true });
// 10 — "Una sombra pequeña." it climbs up under the window
S(CUT(10), CUT(11), 'EXT', 'night', (t, lt) => {
  only(EXT, coon); WH.setCookies(0); const k = easeOut(CUT(10), CUT(11), t);
  coon.position.set(LX + .15, lerp(SW, LY - .05, k), lerp(LZ + .8, LZ + .25, k)); C({ shadow: true, arms: 'up', t });
  feedCam(.4, 46); lens = { focus: 2.2, blur: 3 };
  fx = (t) => { snowFall(t, .4); feed(t, '03:00:52'); };
}, { hard: true });
// 11 — "Unos ojos BRILLANTES." close: the eyes glow
const tBri = T(11, 'BRILLANTES.');
S(CUT(11), CUT(12), 'EXT', 'night', (t, lt) => {
  only(EXT, coon); WH.setCookies(0); coon.position.set(LX - .25, LY - .05, LZ + .25); C({ shadow: true, glow: true, t });
  const [x, y, z] = [LX - .25, LY + .62, LZ + .25]; cam(v3(x + .5, y + .05, z + 1.5), v3(x, y, z), 30); lens = { focus: 1.6, blur: 4 };
  fx = (t) => { feed(t, '03:01:07'); };
}, { hard: true });
// 12 — "Unas manos diminutas…" tiny paws set a cookie down
S(CUT(12), CUT(13), 'EXT', 'night', (t, lt) => {
  only(EXT); WH.setCookies(0); feedCam(.9, 34); lens = { focus: 1.4, blur: 3 };
  fx = (t) => { G4.paws(W / 2, 980, 1.3, easeOut(SEG(12) - .1, SEG(12) + .7, t), t, { shadow: true, fromTop: true }); feed(t, '03:01:15'); };
}, { hard: true });
// 13 — "¡Un MAPACHE!" the light comes on: a raccoon, cookie in hand, looks at the camera
const tMap = T(13, 'MAPACHE!');
S(CUT(13), CUT(14), 'EXT', 'night', (t, lt) => {
  only(EXT, coon); WH.setCookies(1); coon.position.set(LX - .25, LY - .05, LZ + .25); C({ cookie: true, look: [.6, .3], t, blink: bl(t, 3) });
  const [x, y, z] = [LX - .25, LY + .45, LZ + .25]; cam(v3(x + .7, y + .1, z + 1.9), v3(x, y, z), 34); lens = { focus: 2.0, blur: 8 };
  fx = (t) => { const a = 1 - ss(tMap - .1, tMap + .05, t); if (a > 0) feed(t, '03:01:20'); E.flash(Math.max(0, 1 - Math.abs(t - tMap) * 6)); TK.stamp('¡UN MAPACHE!', W / 2, 330, 110, tMap + .05, t, -.07, '#ffd23f'); };
}, { hard: true });
// 14a — "Y las galletas…" the kitchen at night: the raccoon on the counter, at the jar
const tSon = T(14, 'son'), tCoc = T(14, 'COCINA');
S(CUT(14), tSon - .05, 'KIT', 'kitN', (t, lt) => {
  only(KIT, coon); jarCookies(6); jar3.getObjectByName('lid').position.set(.25, .45, 0); coon.position.set(.75, 1.08, -2.35); C({ arms: 'up', look: [1, 0], t });
  cam(v3(.2, 1.7, 1.0), v3(1.0, 1.4, -2.4), 40); lens = { focus: 3.4, blur: 6 };
  fx = (t) => { F.pill('LA NOCHE ANTERIOR', W / 2, 330, 72, '#3a3a6a', SEG(14), t); };
}, { hard: true });
// 14b — "son las que ME ROBA DE LA COCINA" stuffing cookies, the jar empties
S(tSon - .05, tCoc + .25, 'KIT', 'kitN', (t, lt) => {
  only(KIT, coon); const n = Math.max(0, 6 - Math.floor((t - tSon) / .2)); jarCookies(n); coon.position.set(.75, 1.08, -2.35); C({ cookie: true, t, wag: 2, look: [-.5, .2] });
  cam(v3(1.0, 1.55, -.2), v3(.95, 1.45, -2.4), 34, Math.sin(t * 20) * .4); lens = { focus: 2.2, blur: 9 };
  fx = (t) => { G4.jar(W - 230, 620, .55, n / 6, t); for (let i = 0; i < 3; i++) { const k = ((t * 1.6 + i / 3) % 1); G4.cookie(W / 2 + 60 + k * 300 * (i % 2 ? 1 : -1), 900 - Math.sin(k * Math.PI) * 400, 40, k * 9); } TK.stamp('¡LADRÓN!', W / 2, 330, 100, tCoc - .15, t, -.06); };
}, { hard: true });
// 14c — "cada noche." the next morning: he holds the empty jar, horrified
S(tCoc + .25, CUT(15), 'KIT', 'kitD', (t, lt) => {
  only(KIT, prota); jarCookies(0); prota.set(.9, 0, -1.3); prota.draw({ face: 'terror', facing: 1, t, armL: [150, 30], armR: [-150, -30] });
  cam(v3(.5, 1.6, 1.4), v3(.9, 1.65, -1.3), 32); lens = { focus: 2.7, blur: 9 };
  fx = (t) => { G4.jar(W - 250, 560, .62, 0, t, backOut(tCoc + .3, tCoc + .55, t)); TK.sticker('¡VACÍO!', W / 2 - 160, 420, 90, '#e8453c', tCoc + .5, t, -.1); };
}, { hard: true });
// 15 — "Me las estaba DEVOLVIENDO." the raccoon on the pine branch sticks its tongue out
const tDev = T(15, 'DEVOLVIENDO.');
S(CUT(15), END, 'EXT', 'day', (t, lt) => {
  only(EXT, coon, prota); WH.setCookies(3); coon.position.set(MX + 4.15, branchY, MZ + 4.4); C({ tongue: true, arms: 'wave', t, look: [-.5, .4] });
  prota.set(MX + 3.35, SW, MZ + 3.6); prota.draw({ face: 'angry', facing: 1, t, armR: [150 + 10 * Math.sin(t * 16), 20], sticker: 'steam', stickerK: 1 });
  const k = easeOut(CUT(15), END, t); cam(v3(MX + 3.9, 1.7, MZ + 9.4 - k * .4), v3(MX + 4.1, 2.0, MZ + 4.0), 46); lens = { focus: 4.8, blur: 5 };
  fx = (t) => { snowFall(t, .5); TK.stamp('DEVOLVIENDO', W / 2, 330, 104, tDev, t, -.07, '#3a9a5a'); TK.sticker('JA', W / 2 + 270, 560, 90, '#ffd23f', tDev + .5, t, .2); TK.sticker('JA', W / 2 + 330, 680, 70, '#ffd23f', tDev + .7, t, -.1); TK.blackout(ss(END - .4, END, t)); };
}, { hard: true });

E.run({
  duration: END, sets: { EXT, KIT }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 40); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: true }, xfade: 3 / 30,
});
