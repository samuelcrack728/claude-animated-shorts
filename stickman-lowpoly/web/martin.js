// ESCAPÓ DE LA MUERTE TRES VECES — guion del usuario (historia con giro), cartoon 3D, 60 fps,
// cámara y grado RicksClips medidos (planos ~1,4 s, lomas suaves, L.RICKS), narrador Jorge.
// Escenarios: avenida de rascacielos (el carro que casi lo atropella), lobby con el ascensor que se desploma,
// puente sobre el río que se cae frente a su auto, calle de neón de noche (el enfrentamiento y el giro).
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as G3 from './giro3.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
L.cine(L.RICKS);
const { T, CUT, SEG, END, WD } = await K.timing('martin');

// =============== sets ===============
const CD = TK.city({ kind: 'rascacielos', seed: 21 }); const AV = CD.G;
const carA = X.makeCar('#e8453c'); carA.scale.setScalar(1.15); carA.rotation.y = Math.PI / 2; AV.add(carA);
const LB = G3.lobby({ wall: '#d4d0c8' }); const LOB = LB;
const BR = G3.bridge(); const PU = BR;
const carM = X.makeCar('#3a7ad8'); carM.rotation.y = Math.PI / 2; PU.add(carM);
const CN = TK.city({ kind: 'neon', seed: 33, signs: ['HOTEL', 'BAR', '24H', 'CAFÉ', 'RAMEN', 'TAXI'] }); const NE = CN.G;
const hatG = new THREE.Group(); NE.add(hatG); // the hat left on the ground at the end
{ const c = L.pmesh(new THREE.CylinderGeometry(.13, .15, .14, 18), L.paint('#4a4038', 'grain')); c.position.y = .07; hatG.add(c); const b = L.pmesh(new THREE.CylinderGeometry(.27, .27, .02, 24), L.paint('#3a322c', 'grain')); b.position.y = .01; hatG.add(b); }

// =============== cast ===============
const martin = new Toon({ shirt: '#2a6ad8', pants: '#2a2f3a', collar: '#e8ecf4', hair: { color: '#3a2214', style: 'spiky' }, h: 1.8, seed: 61 });
const abuelo = new Toon({ shirt: '#5c5a62', pants: '#3a3a44', collar: '#e8e4dc', tie: '#7a2a2a', hat: 'fedora', hatColor: '#4a4038', hair: { color: '#ececf0', style: 'side' }, beard: '#f0f0f2', build: 'stout', h: 1.72, seed: 71 });
const abueloSin = new Toon({ ...abuelo.o, hat: null, seed: 71 }); // hat in hand
const cast = [martin, abuelo, abueloSin];
const only = (set, ...vis) => { cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); c.sprite.material.opacity = 1; c.sprite.material.transparent = true; }); hatG.visible = false; };
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 8)) : 0;
const bl = E.blinkAt;
const phone = (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x, y - 20); g.rotate(-.2); g.beginPath(); g.roundRect(-26, -46, 52, 92, 9); g.fillStyle = '#1a1c24'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#5ad0ff'; g.fillRect(-19, -38, 38, 70); g.restore(); };
const hatHand = (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x + 10, y); g.beginPath(); g.ellipse(0, 18, 70, 16, 0, 0, 7); g.fillStyle = '#3a322c'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(-40, 16); g.quadraticCurveTo(-44, -40, 0, -36); g.quadraticCurveTo(44, -40, 40, 16); g.closePath(); g.fillStyle = '#4a4038'; g.fill(); g.stroke(); g.restore(); };
const steer = (g, J) => { const [x, y] = J.arms[0][2]; g.beginPath(); g.arc(x, y, 46, 0, 7); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.lineWidth = 6; g.strokeStyle = '#4a4a54'; g.stroke(); };

const ENV = {
  day: { ...CD.env, exposure: 1.02 },
  lobby: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff4e8', hemiGround: '#6a6460', hemiI: 1.0, sunI: 1.0, sunColor: '#fff2dd', sunDir: [.3, .9, .8], exposure: 1.05, tint: '#fff8f0' },
  river: { ...K.ENV.day, skyTop: '#4a7ad0', skyBot: '#ffd8b0', fog: ['#f0d4b8', 70, 300], hemiSky: '#ffe4cc', hemiGround: '#5a6a3a', hemiI: 1.1, sunI: 2.4, sunColor: '#ffd8a8', sunDir: [-.7, .5, .6], exposure: 1.04, tint: '#fff0e0' },
  neon: { ...CN.env, exposure: 1.12 },
  ghost: { ...CN.env, hemiSky: '#c0d8ff', hemiI: 1.0, exposure: 1.18, tint: '#e8f0ff' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
// framing rule: faces ride above the caption (y≈1200)
const cam = (p, l, fov = 40, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
const ghost = (c, a) => { c.sprite.material.opacity = a; c.shadow.material.opacity = .38 * a; };
const headXY = (c) => TK.toScreen(c.sprite.position.x, c.sprite.position.y + 1.45, c.sprite.position.z);
// grim-reaper silhouette (2D) that rises behind the old man
function reaper(x, y, s, a, t) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
  ctx.fillStyle = '#0a0612'; ctx.beginPath(); ctx.moveTo(0, -300); ctx.bezierCurveTo(130, -300, 150, -120, 160, 300); ctx.lineTo(-160, 300); ctx.bezierCurveTo(-150, -120, -130, -300, 0, -300); ctx.fill();
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(0, -170, 70, 90, 0, 0, 7); ctx.fill();
  ctx.fillStyle = `rgba(255,60,60,${.6 + .4 * Math.sin(t * 6)})`; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 26, -180, 10, 0, 7); ctx.fill(); }
  ctx.strokeStyle = '#0a0612'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(190, 320); ctx.lineTo(150, -330); ctx.stroke();
  ctx.fillStyle = '#c8ccd8'; ctx.strokeStyle = '#0a0612'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(150, -330); ctx.quadraticCurveTo(-40, -420, -170, -250); ctx.quadraticCurveTo(-30, -350, 156, -300); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore(); }
// old photo (2D): grandpa with little Martín
function photo(x, y, k, t) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(-.08 + (1 - k) * .5); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.fillStyle = '#f4ecd8'; ctx.fillRect(-230, -270, 460, 520); ctx.shadowColor = 'transparent'; ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(-230, -270, 460, 520);
  ctx.fillStyle = '#c8a878'; ctx.fillRect(-200, -240, 400, 400);
  // grandpa (fedora) and a kid, simple ink drawing
  const bean = (cx, cy, r, col) => { ctx.beginPath(); ctx.ellipse(cx, cy, r * .8, r, 0, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#3a2814'; ctx.stroke(); };
  bean(-60, 80, 100, '#8a7a6a'); bean(-60, -70, 62, '#f2e8d8'); ctx.fillStyle = '#4a3a2a'; ctx.fillRect(-120, -140, 120, 18); ctx.beginPath(); ctx.ellipse(-60, -128, 92, 14, 0, 0, 7); ctx.fill();
  bean(80, 110, 60, '#3a7ad8'); bean(80, 20, 44, '#f2e8d8');
  ctx.fillStyle = '#3a2814'; for (const [cx, cy] of [[-80, -70], [-40, -70], [68, 16], [92, 16]]) { ctx.beginPath(); ctx.arc(cx, cy, 6, 0, 7); ctx.fill(); }
  ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-60, -50, 20, .2, Math.PI - .2); ctx.stroke(); ctx.beginPath(); ctx.arc(80, 32, 12, .2, Math.PI - .2); ctx.stroke();
  X.hand(ctx, 'Martín y el abuelo', 0, 205, 44, 1, '#3a2a6a');
  ctx.globalAlpha = .25; ctx.fillStyle = '#c08a40'; ctx.fillRect(-230, -270, 460, 520); ctx.restore(); }

// ===================== SHOTS =====================
// 0a — hook: Martín crosses the avenue looking at his phone; a red car comes fast
const tSal = T(0, 'salvó'), tTre = T(0, 'TRES');
S(0, tTre - .15, 'AV', 'day', (t, lt) => {
  only(AV, martin, abuelo); const k = easeOut(0, tTre, t); martin.set(-.2, 0, lerp(4.0, 1.4, k)); martin.draw(Object.assign(E.walkPose(t, 1.2, 1 - k * .5), { face: t > tSal ? 'scream' : 'neutral', facing: 1, look: [.5, -.4], t, extra: phone, back: false }));
  carA.position.set(lerp(-26, -3.2, easeIn(0, tTre, t)), 0, 1.2);
  abuelo.set(4, 0, 6.6); abuelo.draw({ face: 'neutral', facing: -1, t, blink: bl(t, 3) });
  cam(v3(3.4, 1.5, 7.5), v3(-.6, 1.4, 1.4), 44); lens = { focus: 6.6, blur: 4 };
  fx = (t) => { TK.title(t, ['SE SALVÓ', '3 VECES'], tTre - .2, ['#ffffff', '#ffd23f'], 300, 124); };
});
// 0b — "TRES veces…" the car brushes past, he jumps back; three red X
S(tTre - .15, CUT(1), 'AV', 'day', (t, lt) => {
  only(AV, martin); const k = easeOut(tTre - .15, tTre + .3, t); martin.set(-.2, 0, 1.4 + k * 1.6); martin.draw({ ...E.POSES.shock, face: 'terror', facing: 1, t, lean: -12, sticker: 'sweat', stickerK: 1 });
  carA.position.set(-3.2 + (t - tTre + .15) * 34, 0, 1.0);
  cam(v3(-2.8, 1.1, 5.4), v3(-.2, 1.4, 1.6), 40, shake(t, tTre, .35, 1.4)); lens = { focus: 4.6, blur: 5 };
  fx = (t) => { E.speedLines(t, .3, 'left'); for (let i = 0; i < 3; i++) TK.sticker('✕', W / 2 + (i - 1) * 220, 380, 170, '#e8261c', tTre + i * .14, t, (i - 1) * .15); };
}, { hard: true });
// 1a — "y siempre había un anciano de sombrero" across the avenue, the old man in a fedora, watching
const tAnc = T(1, 'anciano'), tMir = T(1, 'mirándolo.');
S(CUT(1), tAnc + .2, 'AV', 'day', (t, lt) => {
  only(AV, martin, abuelo); carA.position.set(60, 0, 1); martin.set(-.2, 0, 3.2); martin.draw({ face: 'shock', facing: 1, look: [1, 0], t, back: true });
  abuelo.set(4, 0, 6.6); abuelo.draw({ face: 'neutral', facing: -1, look: [-1, 0], t, blink: bl(t, 3) });
  cam(v3(-.6, 1.6, 1.2), v3(3.6, 1.55, 6.6), 30); lens = { focus: 6.6, blur: 6 };
});
// 1b — "mirándolo." close on the old man: still, under the brim
S(tAnc + .2, CUT(2), 'AV', 'day', (t, lt) => {
  only(AV, abuelo); abuelo.set(4, 0, 6.6); abuelo.draw({ face: 'suspicious', facing: -1, look: [-1, 0], t });
  cam(v3(2.6, 1.5, 4.6), v3(4, 1.55, 6.6), 30); lens = { focus: 2.4, blur: 11 };
  fx = (t) => { F.pill('UN ANCIANO DE SOMBRERO', W / 2, 330, 60, '#4a4038', tAnc + .2, t); };
}, { hard: true });
// 2a — "La segunda vez," the lobby: the elevator doors open, Martín steps out
const tAsc = T(2, 'ascensor'), tDes = T(2, 'desplomó'), tSeg = T(2, 'segundo'), tSal2 = T(2, 'saliera.');
S(CUT(2), tAsc + .3, 'LOB', 'lobby', (t, lt) => {
  only(LOB, martin); LB.userData.fall(0); const d = easeOut(CUT(2), CUT(2) + .6, t); LB.userData.doors(d); LB.userData.setInd('12');
  const w = easeOut(CUT(2) + .4, tAsc + .3, t); martin.set(0, 0, lerp(-4.0, -1.8, w)); martin.draw(Object.assign(E.walkPose(t, 1.2, w < 1 ? 1 : 0), { face: 'neutral', facing: 1, t, extra: phone }));
  cam(v3(1.6, 1.6, 3.2), v3(0, 1.5, -2.6), 42); lens = { focus: 5, blur: 4 };
  fx = (t) => { F.pill('LA SEGUNDA VEZ', W / 2, 340, 80, '#e8843a', SEG(2), t); };
});
// 2b — "se desplomó" behind him the cabin drops down the shaft: the snap, dust, he turns
S(tAsc + .3, tSal2 - .1, 'LOB', 'lobby', (t, lt) => {
  only(LOB, martin); LB.userData.doors(1); const f = clamp((t - tDes + .05) / .7); LB.userData.fall(f); LB.userData.setInd(f > 0 ? '!!!' : '12', '#ff2020');
  martin.set(0, 0, -.9); martin.draw({ ...E.POSES.shock, face: f > .1 ? 'terror' : 'neutral', facing: -1, look: [-1, .3], t, back: f < .1, sticker: f > .1 ? 'sweat' : null, stickerK: 1 });
  cam(v3(-1.4, 1.5, 2.6), v3(0, 1.5, -2.4), 40, shake(t, tDes, .5, 1.6)); lens = { focus: 3.6, blur: 5 };
  fx = (t) => { if (t > tDes) { E.flash(t, tDes, .25); TK.sticker('¡CRASH!', W / 2, 400, 130, '#e8261c', tDes + .25, t, -.1); } if (t > tSeg - .1) F.pill('1 SEGUNDO DESPUÉS', W / 2, 560, 66, '#2a2a3a', tSeg - .1, t); };
}, { hard: true });
// 2c — "de que él saliera." wide lobby: he's on the floor; the old man in the far corner, watching
S(tSal2 - .1, CUT(3), 'LOB', 'lobby', (t, lt) => {
  only(LOB, martin, abuelo); LB.userData.doors(1); LB.userData.fall(1);
  martin.set(.2, 0, 0); martin.draw({ face: 'terror', facing: -1, t, legL: [70, -20], legR: [60, -10], armL: [-40, 20], armR: [40, -20], bob: -1.0 });
  abuelo.set(-5.2, 0, -1.8); abuelo.draw({ face: 'neutral', facing: 1, t });
  cam(v3(4.4, 2.2, 5.4), v3(-1.6, 1.0, -1.2), 46); lens = { focus: 8, blur: 2 };
  fx = (t) => { const [x, y] = headXY(abuelo); ctx.save(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, y + 40, 110 + 6 * Math.sin(t * 8), 0, 7); ctx.stroke(); ctx.restore(); };
}, { hard: true });
// 3a — "La tercera," his car on the bridge over the river
const tPue = T(3, 'puente'), tCay = T(3, 'cayó');
const carX = (t) => -40 + Math.min(t - CUT(3), tCay - CUT(3)) * 9.5 + easeOut(tCay, tCay + .9, t) * 4.4;
S(CUT(3), tPue + .2, 'PU', 'river', (t, lt) => {
  only(PU, martin); BR.userData.crack(0); const x = carX(t); carM.position.set(x, 0, -1.8); martin.set(x + .2, .2, -1.4); martin.draw({ face: 'content', facing: 1, t, legL: [80, -80], legR: [80, -80], armR: [70, 20], extra: steer, blink: bl(t, 2) });
  cam(v3(x - 9, 3.2, 9), v3(x + 2, 1, -1.8), 44); lens = { focus: 12, blur: 2 };
  fx = (t) => { F.pill('LA TERCERA', W / 2, 340, 84, '#c0362c', SEG(3), t); };
});
// 3b — "se cayó frente a su auto." the middle span drops into the river right in front of the bumper
S(tPue + .2, CUT(4), 'PU', 'river', (t, lt) => {
  only(PU, martin, abuelo); const c = easeIn(tCay - .2, tCay + .9, t); BR.userData.crack(c); const x = carX(t); carM.position.set(x, 0, -1.8); martin.set(x + .2, .2, -1.4);
  martin.draw({ face: c > .1 ? 'terror' : 'content', facing: 1, t, legL: [80, -80], legR: [80, -80], armR: [70, 20], extra: steer });
  abuelo.set(-33, 0, 6.2); abuelo.draw({ face: 'neutral', facing: 1, t });
  cam(v3(-2, 4.5, 14), v3(-6, 0, -1), 46, shake(t, tCay, .6, 1.2)); lens = { focus: 15, blur: 2 };
  fx = (t) => { if (t > tCay) TK.sticker('¡CRACK!', W / 2, 380, 130, '#ffd23f', tCay, t, .08); };
}, { hard: true });
// 4 — "Martín estaba seguro:" night, neon street; he looks over his shoulder, sweating
S(CUT(4), CUT(5), 'NE', 'neon', (t, lt) => {
  only(NE, martin); martin.set(0, 0, 2); martin.draw({ face: 'scared', facing: -1, look: [-1, 0], t, sticker: 'sweat', stickerK: 1, armL: [20, 40], armR: [-20, -40] });
  cam(v3(.9, 1.55, 5.2), v3(0, 1.5, 2), 32); lens = { focus: 3.3, blur: 10 };
});
// 5a — "era la Muerte…" the old man's shadow becomes a grim reaper
const tMue = T(5, 'Muerte…'), tPer = T(5, 'persiguiendo.');
S(CUT(5), tMue + .55, 'NE', 'neon', (t, lt) => {
  only(NE, abuelo); abuelo.set(0, 0, 1.5); abuelo.draw({ face: 'neutral', facing: 1, t });
  cam(v3(0, 1.4, 6.6), v3(0, 1.6, 1.5), 40); lens = { focus: 5, blur: 4 };
  fx = (t) => { ctx.save(); ctx.fillStyle = `rgba(20,0,30,${.5 * ss(SEG(5), tMue, t)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); reaper(W / 2 + 60, 700, 1.3, ss(SEG(5) - .1, tMue + .2, t) * .92, t); F.pill('LA MUERTE', W / 2, 260, 96, '#1a1424', tMue, t, '#ff4a4a'); };
});
// 5b — "y lo estaba persiguiendo." Martín runs down the neon street; the old man walks calmly behind
S(tMue + .55, CUT(6), 'NE', 'neon', (t, lt) => {
  only(NE, martin, abuelo); const x = -2 + (t - tMue) * 3.6; martin.set(x, 0, 1.8); martin.draw(Object.assign(E.runPose(t, 2), { face: 'terror', facing: 1, t, sticker: 'sweat', stickerK: 1 }));
  abuelo.set(x - 6.5, 0, 2.2); abuelo.draw(Object.assign(E.walkPose(t, .7), { face: 'neutral', facing: 1, t }));
  cam(v3(x + 4.5, 1.6, 8.0), v3(x - 2, 1.4, 2), 44); lens = { focus: 7, blur: 4 };
}, { hard: true });
// 6 — "Una noche lo enfrentó:" he stops, turns around, fists closed
S(CUT(6), CUT(7), 'NE', 'neon', (t, lt) => {
  only(NE, martin, abuelo); martin.set(.8, 0, 2); martin.draw({ face: 'determined', facing: -1, t, armL: [30, 60], armR: [-30, -60] });
  abuelo.set(-1.0, 0, 2.2); abuelo.draw({ face: 'neutral', facing: 1, t });
  cam(v3(-.1, 1.0, 6.4), v3(-.1, 1.6, 2.1), 38); lens = { focus: 4.3, blur: 5 };
  fx = (t) => { F.pill('UNA NOCHE', W / 2, 300, 84, '#7a2a9a', SEG(6), t); };
}, { hard: true });
// 7 — «¿Por qué me sigues?» close: shouting, pointing
S(CUT(7), CUT(8), 'NE', 'neon', (t, lt) => {
  only(NE, martin, abuelo); martin.set(.8, 0, 2); martin.draw({ face: 'furious', facing: -1, t, armL: [95, 10], armR: [-30, -60], talk: talk(t, SEG(7), CUT(8)), sticker: 'vein', stickerK: 1 });
  abuelo.set(-1.0, 0, 2.2); abuelo.draw({ face: 'neutral', facing: 1, t });
  cam(v3(-.7, 1.5, 4.2), v3(.8, 1.55, 2), 32); lens = { focus: 2.7, blur: 10 };
  fx = (t) => { X.speech('¿POR QUÉ\nME SIGUES?', W / 2 + 60, 330, 70, SEG(7), t, { tail: 1 }); };
}, { hard: true });
// 8 — «¡Déjame en paz!» screaming, camera shake
const tPaz = T(8, 'paz!».');
S(CUT(8), CUT(9), 'NE', 'neon', (t, lt) => {
  only(NE, martin); martin.set(.8, 0, 2); martin.draw({ face: 'scream', facing: -1, t, armL: [150, 20], armR: [-150, -20], talk: 1, sticker: 'vein', stickerK: 1.3 });
  cam(v3(-.1, 1.45, 3.5), v3(.8, 1.6, 2), 30, shake(t, SEG(8), .8, 1.2)); lens = { focus: 1.8, blur: 12 };
  fx = (t) => { X.speech('¡DÉJAME\nEN PAZ!', W / 2, 320, 92, SEG(8), t, { tail: 1 }); };
}, { hard: true });
// 9 — "El anciano sonrió:" the old man's warm smile
S(CUT(9), CUT(10), 'NE', 'neon', (t, lt) => {
  only(NE, abuelo); abuelo.set(-1.0, 0, 2.2); abuelo.draw({ face: t > T(9, 'sonrió:') ? 'smile' : 'neutral', facing: 1, look: [1, 0], t, blink: bl(t, 2) });
  cam(v3(.5, 1.45, 4.6), v3(-1, 1.5, 2.2), 30); lens = { focus: 2.8, blur: 10 };
}, { hard: true });
// 10 — «No soy la Muerte, Martín.» he takes off the hat
const tMar = T(10, 'Martín.');
S(CUT(10), CUT(11), 'NE', 'neon', (t, lt) => {
  only(NE, martin, abueloSin); abueloSin.set(-1.0, 0, 2.2); abueloSin.draw({ face: 'smile', facing: 1, t, armR: [40, 30], extra: hatHand, talk: talk(t, SEG(10), CUT(11) - .1) * .6 });
  martin.set(.8, 0, 2); martin.draw({ face: 'shock', facing: -1, t });
  cam(v3(-.1, 1.4, 5.6), v3(-.1, 1.5, 2.1), 36); lens = { focus: 3.6, blur: 6 };
  fx = (t) => { X.speech('NO SOY\nLA MUERTE', W / 2 - 160, 330, 64, SEG(10), t, { tail: -1 }); };
}, { hard: true });
// 11 — "Soy tu abuelo." the old photo flies in; Martín in shock
S(CUT(11), CUT(12), 'NE', 'neon', (t, lt) => {
  only(NE, martin); martin.set(.8, 0, 2); martin.draw({ face: 'awe', facing: -1, t, sticker: 'tear', stickerK: .6 });
  cam(v3(.2, 1.4, 4.4), v3(.8, 1.4, 2), 32); lens = { focus: 2.4, blur: 11 };
  fx = (t) => { photo(W / 2, 560, backOut(SEG(11), SEG(11) + .4, t), t); F.pill('TU ABUELO', W / 2, 980, 84, '#e8843a', T(11, 'abuelo.'), t); };
}, { hard: true });
// 12 — «Y yo sí morí… hace diez años.» he turns translucent, a cold glow; Martín crying
const tMor = T(12, 'morí…'), tDie = T(12, 'diez');
S(CUT(12), CUT(13), 'NE', 'ghost', (t, lt) => {
  only(NE, martin, abueloSin); const g = ss(tMor - .2, tMor + .8, t);
  abueloSin.set(-1.0, 0, 2.2); abueloSin.draw({ face: 'smile', facing: 1, t, extra: hatHand, talk: talk(t, SEG(12), CUT(13) - .2) * .5 }); ghost(abueloSin, 1 - g * .55);
  martin.set(.8, 0, 2); martin.draw({ face: 'crying', facing: -1, t, sticker: 'tear', stickerK: 1 });
  cam(v3(-.2, 1.5, 5.4 - lt * .1), v3(-.2, 1.5, 2.1), 38); lens = { focus: 3.3, blur: 6 };
  fx = (t) => { const [x, y] = headXY(abueloSin); G3.ghostGlow(x, y + 160, 520, g); G3.motes(t, g * .8, '200,230,255'); F.pill('HACE 10 AÑOS', W / 2, 300, 84, '#4a6aa8', tDie - .05, t); };
}, { hard: true });
// 13a — «Desde entonces,» the hand on his shoulder, all three escapes flash past (sepia)
const tTe = T(13, 'te'), tCui = T(13, 'cuido».');
S(CUT(13), tTe - .05, 'NE', 'ghost', (t, lt) => {
  only(NE, martin, abueloSin); abueloSin.set(.35, 0, 2.05); abueloSin.draw({ face: 'content', facing: 1, t, armR: [110, 20], extra: hatHand }); ghost(abueloSin, .45);
  martin.set(.8, 0, 2); martin.draw({ face: 'crying', facing: -1, t, sticker: 'tear', stickerK: 1 });
  cam(v3(.7, 1.45, 4.4), v3(.55, 1.5, 2), 32); lens = { focus: 2.4, blur: 10 };
  fx = (t) => { const [x, y] = headXY(abueloSin); G3.ghostGlow(x, y + 160, 500, 1); G3.motes(t, .8, '200,230,255');
    ['EL CARRO', 'EL ASCENSOR', 'EL PUENTE'].forEach((s, i) => { const t0 = CUT(13) + .1 + i * .22; if (t > t0) F.pill(s, W / 2 + (i - 1) * 40, 260 + i * 110, 58, '#4a4038', t0, t, '#ffffff', (i - 1) * .05); }); };
});
// 13b — «te cuido». he fades into light; only the hat is left on the wet street; Martín picks it up
S(tTe - .05, END, 'NE', 'ghost', (t, lt) => {
  only(NE, martin, abueloSin); const g = ss(tTe, tCui + .6, t); abueloSin.set(-.6, 0, 2.2); abueloSin.draw({ face: 'content', facing: 1, t, extra: hatHand }); ghost(abueloSin, .45 * (1 - g));
  hatG.visible = g > .6; hatG.position.set(-.5, 0, 2.5);
  martin.set(.5, 0, 2); martin.draw({ face: g > .7 ? 'smile' : 'crying', facing: -1, look: [-1, -.5], t, sticker: 'tear', stickerK: 1, armL: [lerp(10, 70, g), 20] });
  const k = easeOut(tTe, END, t); cam(v3(.2 - k * .6, 1.6 + k * 2.2, 5.2 + k * 4), v3(0, 1.1, 2.2), 42); lens = { focus: 4 + k * 4, blur: 5 };
  fx = (t) => { const [x, y] = headXY(abueloSin); G3.ghostGlow(x, y + 160, 520, 1 - g); G3.motes(t, (1 - g) * .9 + .2, '200,230,255'); F.pill('TE CUIDO', W / 2, 300, 110, '#3a6ac8', tCui - .05, t); TK.blackout(ss(END - .4, END, t)); };
}, { hard: true });

E.run({
  duration: END, sets: { AV, LOB, PU, NE }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 40); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: true }, xfade: 3 / 30,
});
