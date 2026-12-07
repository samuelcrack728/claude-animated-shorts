// EL LADRÓN QUE ENTRÓ A LA CASA EQUIVOCADA — canal "historias con giro", cartoon 3D con grado cine, voz narrador, ~39 s.
// Fachada de noche, sala a oscuras (bolsa que se llena), la luz que se enciende, el abuelito en pijama, café en la
// cocina, el ladrón arrepentido devuelve todo y deja dinero, abrazo en la puerta… y el abuelito sale con la bolsa llena.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.3, contrast: .4, split: 1, grain: .05, ca: 2 });
const { T, CUT, END, WD } = await K.timing('ladron');

// =============== EXTERIOR (night) ===============
const EX = new THREE.Group();
{ const g = L.pmesh(new THREE.PlaneGeometry(300, 300), L.paint('#3f7a3c', 'grass', { scale: .4 }), false); g.rotation.x = -Math.PI / 2; EX.add(g);
  const path = L.pmesh(new THREE.PlaneGeometry(1.6, 9), L.paint('#c8b8a0', 'stone', { scale: .8 }), false); path.rotation.x = -Math.PI / 2; path.position.set(-2, .02, 4.5); EX.add(path);
  const road = L.pmesh(new THREE.PlaneGeometry(300, 6), L.paint('#3a3d45', 'gravel', { scale: .5 }), false); road.rotation.x = -Math.PI / 2; road.position.set(0, .03, 12); EX.add(road);
  const body = L.rbox(11, 4.6, 7, .15, '#e8d2b0', 'plaster', { scale: .6 }); body.position.set(0, 2.3, -3.5); EX.add(body);
  const rf = L.pmesh(new THREE.CylinderGeometry(4.6, 4.6, 12, 3, 1), L.paint('#8a3a34', 'tiles', { scale: .6 })); rf.rotation.z = Math.PI / 2; rf.rotation.x = Math.PI / 2; rf.scale.set(1, 1, .5); rf.position.set(0, 5.9, -3.5); EX.add(rf);
  const chim = L.rbox(.9, 2, .9, .05, '#9a4a3a', 'stone'); chim.position.set(3.4, 6.8, -4); EX.add(chim);
  for (const x of [-4.5, 4.5]) for (let i = 0; i < 6; i++) { const p = L.rbox(.14, .9, .14, .03, '#f4f0e6', 'wood'); p.position.set(x + (x < 0 ? -i * .7 : i * .7), .45, 2); EX.add(p); }
  for (const x of [-7, 7]) { const r = L.rbox(4.4, .1, .08, .02, '#f4f0e6', 'wood'); r.position.set(x, .7, 2); EX.add(r); }
  for (const [x, z, s] of [[-8.5, -2, 1.3], [8.8, -1, 1.5], [-12, -6, 1.6], [13, -7, 1.7]]) { const t = TK.tree(s, x); t.position.set(x, 0, z); EX.add(t); }
  for (const [x, s] of [[-4.2, 1], [1, .9], [4.4, 1.1]]) { const b = TK.bush(s, x * 3); b.position.set(x, 0, .5); EX.add(b); }
  const lamp = new THREE.Group(); const lp = L.pmesh(new THREE.CylinderGeometry(.07, .09, 4, 8), L.paint('#2f3540', 'metal')); lp.position.y = 2; lamp.add(lp);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.25, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffe2a0', toneMapped: false })); bulb.position.y = 4.05; lamp.add(bulb); lamp.position.set(6.5, 0, 9.5); EX.add(lamp);
  const ll = new THREE.PointLight('#ffd8a0', 14, 14, 1.4); ll.position.set(6.5, 3.9, 9.5); EX.add(ll); }
// door (pivot on its left edge) and the big window
const exDoor = new THREE.Group(); exDoor.position.set(-2.65, 0, .02); EX.add(exDoor);
{ const lf = L.rbox(1.3, 2.5, .1, .04, '#7a3a2a', 'wood'); lf.position.set(.65, 1.25, 0); exDoor.add(lf); const kn = L.pmesh(new THREE.SphereGeometry(.07, 10, 8), L.paint('#e0b040', 'metal', { metal: .6 })); kn.position.set(1.12, 1.2, .1); exDoor.add(kn); }
const doorHole = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.5), new THREE.MeshBasicMaterial({ color: '#ffd890', toneMapped: false })); doorHole.position.set(-2, 1.25, .005); EX.add(doorHole);
const winM = new THREE.MeshStandardMaterial({ color: '#2a3550', emissive: '#ffb040', emissiveIntensity: 0, roughness: .4 });
const exWin = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.6), winM); exWin.position.set(2.2, 2.3, .01); EX.add(exWin);
{ const fr = L.rbox(2.4, .12, .12, .03, '#f4f0e6', 'wood'); for (const y of [1.48, 3.12]) { const f = fr.clone(); f.position.set(2.2, y, .05); EX.add(f); } const bar = L.rbox(.1, 1.7, .1, .03, '#f4f0e6', 'wood'); bar.position.set(2.2, 2.3, .05); EX.add(bar); }
const winLt = new THREE.PointLight('#ffc070', 0, 8, 1.5); winLt.position.set(2.2, 2.3, 1.4); EX.add(winLt);
const porchLt = new THREE.PointLight('#ffd890', 0, 7, 1.5); porchLt.position.set(-2, 2.6, 1.5); EX.add(porchLt);
const moon = new THREE.Mesh(new THREE.SphereGeometry(4, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff4d8', toneMapped: false })); moon.position.set(-30, 34, -90); EX.add(moon);

// =============== LIVING ROOM ===============
const R = TK.room({ wall: '#7f9ed0', wall2: '#90acd8', floor: '#a8754a', door: '#7a3a2a', lampI: 0 }); const LR = R.G;
R.bed.visible = false; R.desk.visible = false;
{ const { g, t } = R.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0a1030'); gr.addColorStop(1, '#2a3a70'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff4d8'; g.beginPath(); g.arc(180, 70, 30, 0, 7); g.fill(); t.needsUpdate = true; }
const sofa = new THREE.Group(); sofa.position.set(2.8, 0, -1.9); LR.add(sofa);
{ const s = L.rbox(3.2, .55, 1.1, .2, '#c8453c', 'grain'); s.position.y = .45; sofa.add(s); const b = L.rbox(3.2, 1.0, .35, .15, '#c8453c', 'grain'); b.position.set(0, 1.0, -.45); sofa.add(b);
  for (const x of [-1.6, 1.6]) { const a = L.rbox(.35, .8, 1.1, .15, '#a8352e', 'grain'); a.position.set(x, .6, 0); sofa.add(a); } }
const tvStand = L.rbox(2.2, .7, .7, .06, '#5a3a22', 'wood'); tvStand.position.set(-2.4, .35, -2.4); LR.add(tvStand);
const tv = new THREE.Group(); tv.position.set(-2.4, 1.45, -2.45); LR.add(tv);
{ const b = L.rbox(2, 1.2, .12, .05, '#15141a', 'metal'); tv.add(b); const sc = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 1.04), new THREE.MeshBasicMaterial({ color: '#1c2a40', toneMapped: false })); sc.position.z = .065; tv.add(sc); }
const shelf = new THREE.Group(); shelf.position.set(-4.7, 0, -.3); shelf.rotation.y = Math.PI / 2; LR.add(shelf);
{ const c = L.rbox(2.4, 2.6, .5, .05, '#8a5a34', 'wood'); c.position.y = 1.3; shelf.add(c);
  for (let i = 0; i < 6; i++) { const it = L.rbox(.3, .35, .3, .08, ['#ffd23f', '#e8e8f0', '#3fb39b', '#e8453c'][i % 4], 'metal', { metal: .5 }); it.position.set(-.8 + (i % 3) * .8, .9 + Math.floor(i / 3) * .9, .28); shelf.add(it); } }
const frame = TK.board(300, 240, 1.3, (g, w, h) => { g.fillStyle = '#f4e2b8'; g.fillRect(0, 0, w, h); g.lineWidth = 18; g.strokeStyle = '#8a5a34'; g.strokeRect(9, 9, w - 18, h - 18); g.fillStyle = '#5ab0e0'; g.fillRect(30, 30, w - 60, 90); g.fillStyle = '#3f8f3c'; g.beginPath(); g.moveTo(30, 210); g.lineTo(130, 110); g.lineTo(220, 180); g.lineTo(270, 140); g.lineTo(270, 210); g.fill(); });
frame.position.set(1.3, 3.4, -2.88); LR.add(frame);
const moonLt = new THREE.PointLight('#8aa8ff', 5, 12, 1.4); moonLt.position.set(-1.6, 3, -1); LR.add(moonLt);
const roomLt = new THREE.PointLight('#fff0d8', 0, 16, 1.2); roomLt.position.set(0, 4.5, 2); LR.add(roomLt);

// =============== KITCHEN ===============
const KR = TK.room({ wall: '#f2c47a', wall2: '#f6d090', floor: '#c8a070', lampI: 9 }); const KT = KR.G;
KR.bed.visible = false; KR.desk.visible = false; KR.win.visible = false;
const table = new THREE.Group(); table.position.set(0, 0, -.6); KT.add(table);
for (const x of [-.8, .8]) { const ch = L.rbox(.7, 1.3, .12, .05, '#8a5a34', 'wood'); ch.position.set(x, .9, -1.95); KT.add(ch); }
{ const tp = L.rbox(2.6, .12, 1.4, .05, '#f4f0e6', 'wood'); tp.position.y = 1.0; table.add(tp); for (const x of [-1.1, 1.1]) for (const z of [-.5, .5]) { const lg = L.pbox(.1, 1, .1, '#8a5a34', 'wood'); lg.position.set(x, .5, z); table.add(lg); } }
const mugs = []; for (const x of [-.7, .7]) { const m = L.pmesh(new THREE.CylinderGeometry(.13, .11, .24, 20), L.paint(x < 0 ? '#3f7fd8' : '#e8453c', 'grain')); m.position.set(x, 1.18, -.4); KT.add(m); mugs.push(m); }
const cash = new THREE.Group(); cash.position.set(.1, 1.07, -.25); KT.add(cash); cash.visible = false;
for (let i = 0; i < 5; i++) { const b = L.rbox(.5, .02, .24, .01, '#5aa85a', 'grain'); b.position.set(i * .03, i * .022, i * .02); b.rotation.y = i * .2; cash.add(b); }
const counterK = L.rbox(5.6, 1.0, .9, .05, '#3fb39b', 'wood'); counterK.position.set(0, .5, -2.5); KT.add(counterK);
for (let i = 0; i < 3; i++) { const c = L.rbox(1.4, .8, .1, .05, '#3fb39b', 'wood'); c.position.set(-1.8 + i * 1.8, 3.1, -2.9); KT.add(c); }
const clockK = TK.board(200, 200, .8, (g) => { g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(100, 100, 92, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(100, 100); g.lineTo(100, 40); g.moveTo(100, 100); g.lineTo(145, 120); g.stroke(); });
clockK.position.set(2.8, 3.6, -2.88); KT.add(clockK);

// =============== cast ===============
const thief = new Toon({ shirt: '#2a2f3a', pants: '#1c1c24', pattern: 'stripes', patternColor: '#e8e8f0', hat: 'beanie', hatColor: '#1a1a22', hair: { color: '#2a1a12', style: 'side' }, seed: 7 });
const abuelo = new Toon({ shirt: '#8ab8f0', pants: '#5a80c8', pattern: 'vstripes', patternColor: '#e8f2ff', hair: { color: '#e8e8ec', style: 'side' }, beard: '#e8e8ec', glasses: true, build: 'stout', h: 1.7, seed: 11 });
const cast = [thief, abuelo];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
// the sack held in the right hand (drawn on the character card); s = how full
const sack = (s, side = 0) => (g, J) => { if (s <= 0) return; const [x, y] = J.arms[side][2]; const r = 26 + 38 * s;
  g.save(); g.translate(x, y + r * .9); g.beginPath(); g.moveTo(-10, -r * .95); g.quadraticCurveTo(-r * 1.25, -r * .2, -r * .9, r * .6); g.quadraticCurveTo(0, r * 1.15, r * .9, r * .6); g.quadraticCurveTo(r * 1.25, -r * .2, 10, -r * .95); g.closePath();
  g.fillStyle = '#c89a5a'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#a87a3a'; g.beginPath(); g.ellipse(-r * .2, r * .25, r * .35, r * .22, .4, 0, 7); g.fill();
  g.lineWidth = 6; g.beginPath(); g.moveTo(-14, -r * .95); g.lineTo(14, -r * .95); g.stroke(); g.restore(); };

// 2D loot icons
function icon(kind, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  if (kind === 'reloj') { ctx.fillStyle = '#8a5a34'; ctx.fillRect(-22, -95, 44, 190); ctx.strokeRect(-22, -95, 44, 190); ctx.beginPath(); ctx.arc(0, 0, 58, 0, 7); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 42, 0, 7); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -30); ctx.moveTo(0, 0); ctx.lineTo(22, 10); ctx.stroke(); }
  if (kind === 'joya') { ctx.beginPath(); ctx.arc(0, 30, 52, 0, 7); ctx.lineWidth = 26; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = '#ffd23f'; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(38, -30); ctx.lineTo(0, 5); ctx.lineTo(-38, -30); ctx.closePath(); ctx.fillStyle = '#5ad8ff'; ctx.fill(); ctx.stroke(); }
  if (kind === 'tv') { E.roundRect(-95, -65, 190, 130, 16); ctx.fillStyle = '#2a2f3a'; ctx.fill(); ctx.stroke(); E.roundRect(-78, -50, 156, 100, 10); ctx.fillStyle = '#5ab0ff'; ctx.fill(); ctx.beginPath(); ctx.moveTo(-30, 65); ctx.lineTo(-45, 95); ctx.moveTo(30, 65); ctx.lineTo(45, 95); ctx.stroke(); }
  if (kind === 'billete') { K.drawBill(ctx, 0, 0, 1.4); }
  ctx.restore();
}
function say(s, x, y, t0, t, o = {}) {
  if (t < t0) return; const k = backOut(t0, t0 + .22, t); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(o.rot ?? -.03);
  ctx.font = `900 ${o.size ?? 74}px CapFont, Inter`; const w = ctx.measureText(s).width + 90, h = (o.size ?? 74) * 1.7;
  ctx.beginPath(); ctx.ellipse(0, 0, w / 2 + 20, h / 2 + 10, 0, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  const tx = o.tail ?? -1; ctx.beginPath(); ctx.moveTo(tx * 60, h / 2); ctx.lineTo(tx * 120, h / 2 + 80); ctx.lineTo(tx * 10, h / 2 + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, w / 2 + 14, h / 2 + 4, 0, 0, 7); ctx.fill();
  TK.text(ctx, s, 0, 4, o.size ?? 74, o.col ?? INK); ctx.restore();
}
const frost = (a) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a * .35; ctx.fillStyle = '#9fe0ff'; ctx.fillRect(0, 0, W, H); ctx.restore(); };

const ENV = {
  night: { skyTop: '#0a1440', skyBot: '#2a3c7a', fog: ['#1c2850', 40, 160], stars: true, hemiSky: '#8a9ae0', hemiGround: '#2a2a3a', hemiI: 1.05, sunI: 1.4, sunColor: '#b8c8ff', sunDir: [-.5, .9, .7], exposure: 1.25, tint: '#dce4ff' },
  dark: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#6a80c8', hemiGround: '#1a1a26', hemiI: .75, sunI: .7, sunColor: '#90a8ff', sunDir: [.4, .9, .9], exposure: 1.1, tint: '#b8c8ff' },
  lit: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff4e8', hemiGround: '#8a6a50', hemiI: 1.25, sunI: 1.5, sunColor: '#fff2dd', sunDir: [.4, .9, .9], exposure: 1.12, tint: '#fff8f0' },
  kitchen: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff0d8', hemiGround: '#8a6a50', hemiI: 1.2, sunI: 1.5, sunColor: '#ffe8c8', sunDir: [.4, .9, .9], exposure: 1.1, tint: '#fff4e8' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const SUNC = { EX: v3(0, 0, 0), LR: v3(0, 0, 0), KT: v3(0, 0, 0) };
const exLights = (win, porch, door) => { winM.emissiveIntensity = win * 1.6; winLt.intensity = win * 10; porchLt.intensity = porch * 12; exDoor.rotation.y = -door * 1.6; doorHole.visible = door > .02; };
const room = (on) => { roomLt.intensity = on * 26; R.lampLight.intensity = on * 8; moonLt.intensity = 5 * (1 - on) + 1; };

// ===================== SHOTS =====================
// 0 — "¡El ladrón que entró a la casa equivocada!" the house at night, the thief tiptoeing across the lawn
const C1 = CUT(1), tEq = T(0, 'equivocada!');
S(0, C1, 'EX', 'night', (t, lt) => {
  only(EX, thief); exLights(1, 0, 0); const k = easeOut(0, C1, lt);
  thief.set(lerp(-2.5, -1.4, k), 0, 4.2); thief.draw(Object.assign(E.walkPose(lt, .9, .7), { face: 'smug', facing: 1, look: [1, -.2], lean: 14, armL: [60, 70], armR: [-40, 60], blink: bl(t, 1) }));
  E.cam(v3(lerp(1.2, .2, k), lerp(2.6, 2.2, k), lerp(12, 9.5, k)), v3(-1.4, 2.4, 1.2), 46, lerp(-4, -1, k)); lens = { focus: 6.5, blur: 6 };
  fx = (t) => { TK.title(t, ['EL LADRÓN', 'Y LA CASA', 'EQUIVOCADA'], C1 - .1, ['#ffffff', '#ffffff', '#ffd23f'], 260, 118); if (t > tEq) TK.sticker('?', W / 2 + 330, 760, 140, '#ffd23f', tEq, t, .15); };
});
// 1 — "Una noche, un ladrón entró por la ventana de una casa enorme." climbing in through the window (dark room)
const C2 = CUT(2), tVen = T(1, 'ventana'), tEno = T(1, 'enorme.');
S(C1, C2, 'LR', 'dark', (t, lt) => {
  only(LR, thief); room(0); const inK = easeOut(tVen - .4, tVen + .5, t);
  thief.set(lerp(-1.6, -1.2, inK), lerp(1.4, 0, inK), lerp(-2.2, -.9, inK)); thief.draw({ face: 'smug', facing: 1, look: [1, -.3], armL: [lerp(150, 40, inK), lerp(10, 60, inK)], armR: [-120, -20], legL: [lerp(80, 10, inK), lerp(-60, 0, inK)], legR: [-10, 0], lean: lerp(30, 10, inK), squash: inK > .98 ? .06 * Math.max(0, 1 - (t - tVen - .5) * 4) : 0 });
  E.cam(v3(lerp(.4, .9, easeOut(0, C2 - C1, lt)), 2.2, lerp(5.8, 5.0, easeOut(0, C2 - C1, lt))), v3(-1.2, 1.75, -1.3), 44, 3); lens = { focus: 5.6, blur: 8 };
  fx = (t) => { if (t > tEno - .05) F.pill('UNA CASA ENORME', W / 2, 330, 76, '#2a3a8a', tEno - .05, t); E.vignette(.5); };
});
// 2 — "Llenó su bolsa con relojes, joyas, y hasta una televisión." loot pops into the sack
const C3 = CUT(3), tRel = T(2, 'relojes,'), tJoy = T(2, 'joyas,'), tTel = T(2, 'televisión.');
S(C2, C3, 'LR', 'dark', (t, lt) => {
  only(LR, thief); room(0); const full = ss(tRel, tTel + .3, t);
  thief.set(-.6, 0, -.5); thief.draw({ face: 'grin', facing: -1, look: [-1, 0], armL: [-70 + 20 * Math.sin(t * 8), 40], armR: [30, 40], blink: bl(t, 2), extra: sack(.2 + .8 * full, 1) });
  tv.visible = t < tTel + .1;
  E.cam(v3(lerp(-.1, -.4, easeOut(0, C3 - C2, lt)), 1.95, lerp(4.4, 3.8, easeOut(0, C3 - C2, lt))), v3(-.6, 1.45, -.5), 44, 0); lens = { focus: 4.4, blur: 10 };
  fx = (t) => { [[tRel, 'reloj', 260], [tJoy, 'joya', 540], [tTel, 'tv', 820]].forEach(([t0, k, x]) => { if (t < t0 - .1) return; const a = backOut(t0 - .1, t0 + .12, t), fall = easeOut(t0 + .45, t0 + .8, t);
      icon(k, lerp(x, W / 2 - 40, fall), lerp(400, 1000, fall), 1.7 * a * (1 - fall * .7), Math.sin(t * 3 + x) * .15); }); E.vignette(.45); };
});
// 3a — "Pero cuando iba a salir," tiptoeing to the door with the full sack
const tLuz = T(3, 'luz'), C4 = CUT(4);
S(C3, tLuz - .05, 'LR', 'dark', (t, lt) => {
  only(LR, thief); room(0);
  thief.set(lerp(-.4, 1.6, easeOut(0, tLuz - C3, lt)), 0, .2); thief.draw(Object.assign(E.walkPose(lt, .8, .6), { face: 'smug', facing: 1, lean: 12, armL: [50, 70], armR: [-30, -20], extra: sack(1, 1) }));
  E.cam(v3(lerp(.2, .8, easeOut(0, tLuz - C3, lt)), 2.0, 5.4), v3(lerp(.2, 1.2, easeOut(0, tLuz - C3, lt)), 1.5, .2), 44, -2); lens = { focus: 5.2, blur: 8 }; fx = () => E.vignette(.5);
});
// 3b — "la luz se encendió." CLICK — the room floods with light, he freezes mid-step
S(tLuz - .05, C4, 'LR', 'lit', (t, lt) => {
  only(LR, thief); room(1);
  thief.set(1.75, 0, .2); thief.draw({ face: 'shock', facing: 1, look: [1, 0], armL: [150, 20], armR: [-120, -30], legL: [30, 0], legR: [-10, 0], mouthOpen: .9, extra: sack(1, 1), sticker: 'sweat' });
  E.cam(v3(1.3, 2.0, lerp(5.2, 4.4, easeOut(0, .3, lt))), v3(1.7, 1.7, .2), 42, shake(t, tLuz, 1.2, .35)); lens = { focus: 4.6, blur: 9 };
  fx = (t) => { E.flash(.9 - (t - tLuz) * 4); if (t > tLuz) TK.stamp('¡CLIC!', W / 2 + 200, 330, 110, tLuz, t, .1, '#ffd23f'); };
}, { hard: true });
// 4 — "Un abuelito en pijama lo estaba mirando." grandpa in the doorway, arms crossed
const C5 = CUT(5), tPij = T(4, 'pijama'), tMir = T(4, 'mirando.');
S(C4, C5, 'LR', 'lit', (t, lt) => {
  only(LR, abuelo); room(1);
  abuelo.set(3.8, 0, 1.3); abuelo.draw({ face: 'stern', facing: -1, look: [-1, 0], armL: [60, -110], armR: [-60, 110], blink: bl(t, 3) });
  E.cam(v3(lerp(2.2, 2.6, easeOut(0, C5 - C4, lt)), 1.75, lerp(5.8, 4.8, easeOut(0, C5 - C4, lt))), v3(3.6, 1.55, 1.3), 40, 0); lens = { focus: 4.6, blur: 10 };
  fx = (t) => { if (t > tPij - .05) F.pill('EN PIJAMA', W / 2, 330, 80, '#3a6ad8', tPij - .05, t); };
});
// 5 — "El ladrón se quedó congelado... pero el abuelito solo sonrió y le dijo: «¿Quieres un café?»" frozen; grandpa smiles
const C6 = CUT(6), tCon = T(5, 'congelado...'), tSon = T(5, 'sonrió'), tCaf = T(5, '«¿quieres');
S(C5, C6, 'LR', 'lit', (t, lt) => {
  only(LR, thief, abuelo); room(1); const smile = t > tSon;
  thief.set(1.45, 0, .2); thief.draw({ face: 'scared', facing: 1, look: [1, 0], armL: [150, 20], armR: [-120, -30], extra: sack(1, 1), headTilt: smile ? 0 : Math.sin(t * 40) * 1.5 });
  abuelo.set(2.6, 0, .5); abuelo.draw({ face: smile ? 'happy' : 'stern', facing: -1, look: [-1, 0], armL: smile ? [60, 30] : [60, -110], armR: smile ? [-100, -30] : [-60, 110], blink: bl(t, 3), talk: talk(t, tCaf, C6 - .1) });
  const k = sss(0, 1, ss(C5, C6, t));
  E.cam(v3(lerp(1.8, 2.2, k), 1.95, lerp(6.6, 5.8, k)), v3(2.0, 1.5, .3), 42, 0); lens = { focus: 5, blur: 8 };
  fx = (t) => { frost(1 - ss(tSon - .3, tSon, t)); if (t > tCon - .05 && t < tSon) TK.stamp('CONGELADO', W / 2, 330, 104, tCon - .05, t, -.06, '#1a5ac8');
    say('¿QUIERES UN CAFÉ?', W / 2 + 60, 360, tCaf - .05, t, { tail: 1, size: 70 }); };
});
// 6 — "Se sentaron en la cocina, y el anciano le contó que vivía muy solo." kitchen table, coffee steam
const C7 = CUT(7), tSol = T(6, 'solo.'), tCon2 = T(6, 'contó');
S(C6, C7, 'KT', 'kitchen', (t, lt) => {
  only(KT, thief, abuelo); cash.visible = false;
  thief.set(-.8, .25, -1.45); thief.draw(Object.assign({}, E.POSES.sit, { face: t > tSol ? 'sad' : 'worried', facing: 1, look: [1, 0], armL: [80, 20], armR: [-20, -30], blink: bl(t, 1) }));
  abuelo.set(.8, .25, -1.45); abuelo.draw(Object.assign({}, E.POSES.sit, { face: t > tSol ? 'sad' : 'content', facing: -1, look: [-1, 0], armL: [80, 20], armR: [-30, -40], blink: bl(t, 2), talk: talk(t, tCon2, C7 - .2) }));
  const k = easeOut(0, C7 - C6, lt);
  E.cam(v3(lerp(-.3, .3, k), 2.0, lerp(4.4, 3.8, k)), v3(0, 1.55, -1.2), 42, 0); lens = { focus: 5, blur: 8 };
  fx = (t) => { for (const x of [-.7, .7]) { const [sx, sy] = TK.toScreen(x, 1.35, -.4); ctx.save(); ctx.globalAlpha = .5; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (let i = 0; i < 2; i++) { ctx.beginPath(); for (let j = 0; j < 12; j++) { const yy = sy - j * 9; const xx = sx + i * 18 - 9 + Math.sin(t * 4 + j * .6 + i) * 8; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } ctx.restore(); }
    if (t > tCon2) TK.thought('house', W / 2 + 230, 470, .9, t); if (t > tSol - .05) F.pill('MUY SOLO', W / 2, 300, 84, '#5a6a8a', tSol - .05, t); };
});
// 7 — "El ladrón se sintió tan culpable, que devolvió todo, y hasta le dejó dinero sobre la mesa." tears, loot flies back, cash
const C8 = CUT(8), tCul = T(7, 'culpable,'), tDev = T(7, 'devolvió'), tDin = T(7, 'dinero');
S(C7, C8, 'KT', 'kitchen', (t, lt) => {
  only(KT, thief, abuelo); cash.visible = t > tDin;
  thief.set(-.8, .25, -1.45); thief.draw(Object.assign({}, E.POSES.sit, { face: 'sad', facing: 1, look: [1, -.2], armL: t > tDin ? [100, 0] : [80, 20], armR: [-20, -30], sticker: 'tear', stickerK: 1, blink: bl(t, 1) }));
  abuelo.set(.8, .25, -1.45); abuelo.draw(Object.assign({}, E.POSES.sit, { face: t > tDin ? 'awe' : 'content', facing: -1, look: [-1, 0], armL: [80, 20], armR: [-30, -40], blink: bl(t, 2) }));
  E.cam(v3(lerp(.4, .1, easeOut(0, C8 - C7, lt)), 2.0, lerp(4.0, 3.5, easeOut(0, C8 - C7, lt))), v3(-.25, 1.5, -1.2), 42, 0); lens = { focus: 4.6, blur: 9 };
  fx = (t) => { if (t > tCul - .05 && t < tDev) TK.stamp('CULPABLE', W / 2, 320, 104, tCul - .05, t, -.06, '#e8453c');
    if (t > tDev - .05) { F.pill('DEVOLVIÓ TODO', W / 2, 300, 80, '#3fa86a', tDev - .05, t); ['reloj', 'joya', 'tv'].forEach((k, i) => { const t0 = tDev + i * .18, f = easeOut(t0, t0 + .7, t); if (t < t0) return; icon(k, lerp(W / 2 - 160, 260 + i * 280, f), lerp(1050, 560, f) + Math.sin(f * 3) * -80, .75, (1 - f) * 2); }); }
    if (t > tDin - .05) K.moneyRain(t, tDin - .05, 1 - ss(C8 - .4, C8, t), 26); };
});
// 8 — "Se despidió con un abrazo, y salió por la puerta principal." hug at the front door, he walks away
const C9 = CUT(9), tAbr = T(8, 'abrazo,'), tSal = T(8, 'salió');
S(C8, C9, 'EX', 'night', (t, lt) => {
  only(EX, thief, abuelo); exLights(1, 1, 1); const walk = easeOut(tSal, C9 + .3, t);
  const hug = t < tSal;
  abuelo.set(-1.7, 0, .9); abuelo.draw({ face: hug ? 'happy' : 'smile', facing: 1, look: [1, 0], armL: hug ? [120, -60] : [10, 10], armR: hug ? [-60, 80] : [-150, 25], blink: bl(t, 2) });
  thief.set(hug ? -.9 : lerp(-.9, 4.2, walk), 0, hug ? 1.0 : lerp(1.0, 5.5, walk)); thief.draw(hug ? { face: 'content', facing: -1, look: [-1, 0], armL: [120, -60], armR: [-60, 80] } : Object.assign(E.walkPose(lt, 1.4), { face: 'smile', facing: 1, armR: [-150, 25] }));
  E.cam(v3(lerp(-.6, .6, easeOut(0, C9 - C8, lt)), 1.9, lerp(5.6, 7.4, easeOut(0, C9 - C8, lt))), v3(-.8, 1.5, 1.2), 42, 0); lens = { focus: 5, blur: 6 };
  fx = (t) => { if (t > tAbr - .05 && hug) { ctx.save(); const [sx, sy] = TK.toScreen(-1.3, 2.4, 1); E.bigText('♥', sx, sy - 80 - (t - tAbr) * 60, 120, { scale: backOut(tAbr - .05, tAbr + .2, t), color: '#ff4a6a' }); ctx.restore(); } };
});
// 9 — "Diez minutos después, el abuelito también salió... con la bolsa llena." stamp, the door opens again, grandpa with the sack
const C10 = CUT(10), tDie = T(9, 'diez'), tTam = T(9, 'salió...'), tLle = T(9, 'llena.');
S(C9, C10, 'EX', 'night', (t, lt) => {
  only(EX, abuelo); const open = easeOut(tTam - .5, tTam, t); exLights(t < tTam - .5 ? 1 : 0, 1, open);
  const out = easeOut(tTam - .1, tTam + .8, t);
  abuelo.group.visible = open > .3; abuelo.set(lerp(-2, -1.4, out), 0, lerp(-.2, 1.6, out)); abuelo.draw(Object.assign(out > .02 && out < .98 ? E.walkPose(lt, 1.3, .7) : {}, { face: t > tLle ? 'smug' : 'grin', facing: 1, look: [1, -.2], armL: [40, 60], armR: [-30, -20], blink: bl(t, 4), extra: sack(1.2, 1) }));
  E.cam(v3(lerp(.4, -.2, easeOut(0, C10 - C9, lt)), 1.9, lerp(7.0, 5.6, easeOut(0, C10 - C9, lt))), v3(-1.6, 1.5, .8), 42, 0); lens = { focus: 5.6, blur: 7 };
  fx = (t) => { if (t > tDie - .05 && t < tTam) TK.stamp('10 MINUTOS DESPUÉS', W / 2, 320, 84, tDie - .05, t, -.05, '#e0261c'); if (t > tLle - .05) F.pill('CON LA BOLSA LLENA', W / 2, 320, 76, '#e8453c', tLle - .05, t); };
});
// 10 — "Porque esa casa... tampoco era suya." he tiptoes off; the house goes dark behind him; giant stamp
const tTamp = T(10, 'tampoco'), tSuy = T(10, 'suya.');
S(C10, END, 'EX', 'night', (t, lt) => {
  only(EX, abuelo); exLights(0, .6, 0); const k = easeOut(0, END - C10, lt);
  abuelo.set(lerp(-.8, 2.2, k), 0, lerp(3.2, 5.4, k)); abuelo.draw(Object.assign(E.walkPose(lt, .9, .7), { face: t > tSuy ? 'cool' : 'smug', facing: 1, look: [-1, -.1], lean: 12, armL: [40, 60], armR: [-30, -20], blink: bl(t, 2), extra: sack(1.2, 1) }));
  E.cam(v3(lerp(.8, 2.6, k), lerp(2.2, 2.6, k), lerp(9.5, 10.5, k)), v3(lerp(-.4, 1.8, k), 1.7, 3.4), 44, lerp(0, -4, k) + shake(t, tTamp, .8, .35)); lens = { focus: 6.5, blur: 6 };
  fx = (t) => { if (t > tTamp - .05) { TK.stamp('TAMPOCO', W / 2, 300, 130, tTamp - .05, t, -.07); TK.stamp('ERA SUYA', W / 2, 460, 130, tSuy - .05, t, .05); }
    TK.blackout(ss(END - .35, END, t)); };
});

E.run({
  duration: END, sets: { EX, LR, KT }, shots, words: WD,
  render: (t, shot) => { E.aimSun(SUNC[shot.set] || v3(0, 0, 0), 20); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.3, push: .045, kick: .12 }, xfade: 4 / 30,
});
