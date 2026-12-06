// ESTO LE PASA A TU CUERPO SIN AGUA POR 7 DÍAS — cartoon 3D, voz Álvaro, ~31 s.
// Casa calurosa con el vaso fuera de alcance, día 1 (sed, dolor de cabeza, escala del color de la orina),
// día 2 (viaje dentro de una vena con la sangre espesa y el corazón acelerado), día 3 (riñones en rojo, mareo),
// colapso con alarma médica, calendario que salta al 7 (clima, temperatura, suerte) y agua en cámara lenta.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as SPK from './space.js';
import * as F from './fx2d.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.3, contrast: .36, split: .9, grain: .05, ca: 2 });
const { T, CUT, SEG, END, WD } = await K.timing('agua');

// =============== HOME (hot afternoon) ===============
const R = TK.room({ wall: '#f2b27a', wall2: '#f6c48e', floor: '#c48a58', blanket: '#e8453c', bedFrame: '#7a4e2c', door: '#5a8ac8', lampI: 6 }); const HM = R.G;
R.bed.visible = false;
{ const { g, t } = R.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#ff9a3a'); gr.addColorStop(1, '#ffe2a0'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff6c0'; g.beginPath(); g.arc(150, 110, 46, 0, 7); g.fill(); t.needsUpdate = true; }
const table = new THREE.Group(); table.position.set(1.4, 0, .4); HM.add(table);
{ const top = L.rbox(2.2, .1, 1.2, .04, '#e8d2a8', 'wood'); top.position.y = 1.0; table.add(top);
  for (const x of [-.95, .95]) for (const z of [-.45, .45]) { const lg = L.pbox(.08, 1, .08, '#7a4e2c', 'wood'); lg.position.set(x, .5, z); table.add(lg); } }
function makeGlass(r = .16, h = .42) {
  const G = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(r, r * .88, h, 40, 1, true), new THREE.MeshStandardMaterial({ color: '#e8f6ff', transparent: true, opacity: .32, roughness: .05, side: THREE.DoubleSide, depthWrite: false })); shell.position.y = h / 2; G.add(shell);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(r * .88, r * .88, .03, 40), new THREE.MeshStandardMaterial({ color: '#dff2ff', transparent: true, opacity: .6, roughness: .1 })); base.position.y = .015; G.add(base);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(r * .94, r * .84, 1, 40), new THREE.MeshStandardMaterial({ color: '#3aa8ff', transparent: true, opacity: .78, roughness: .05, emissive: '#0a3a6a', emissiveIntensity: .5 })); G.add(water);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, .008, 6, 40), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); rim.rotation.x = Math.PI / 2; rim.position.y = h; G.add(rim);
  G.userData.fill = (k) => { const hh = Math.max(.001, h * .9 * k); water.scale.y = hh; water.position.y = .03 + hh / 2; water.visible = k > .01; };
  G.userData.fill(.85); return G;
}
const glass = makeGlass(); table.add(glass); glass.position.set(.6, 1.05, 0);
const fan = new THREE.Group(); fan.position.set(-3.4, 0, -1.8); HM.add(fan);
{ const pole = L.pmesh(new THREE.CylinderGeometry(.05, .05, 1.6, 10), L.paint('#d8dce4', 'metal')); pole.position.y = .8; fan.add(pole);
  const head = L.pmesh(new THREE.TorusGeometry(.42, .04, 8, 32), L.paint('#d8dce4', 'metal')); head.position.y = 1.75; fan.add(head);
  const blades = new THREE.Group(); blades.position.y = 1.75; fan.add(blades); for (let i = 0; i < 3; i++) { const b = L.pmesh(new THREE.SphereGeometry(.18, 12, 8), L.paint('#7fc8ff', 'plaster')); b.scale.set(1.8, .5, .2); b.position.x = .22; const p = new THREE.Group(); p.rotation.z = i * 2.094; p.add(b); blades.add(p); } fan.userData.blades = blades; }
const homeLt = new THREE.PointLight('#ffc890', 14, 14, 1.4); homeLt.position.set(-1, 3.6, 3); HM.add(homeLt);

// =============== VEIN (inside a blood vessel) ===============
const VN = new THREE.Group();
const vCurve = new THREE.CatmullRomCurve3([v3(0, 0, 20), v3(1.5, .5, 10), v3(-1, -.4, 0), v3(1.2, .6, -10), v3(-.6, 0, -20), v3(0, 0, -32)]);
const vein = L.pmesh(new THREE.TubeGeometry(vCurve, 200, 2.2, 32, false), L.paint('#c83040', 'plaster', { scale: .3, side: THREE.BackSide, emissive: '#5a0814', ei: .55 }), false); vein.castShadow = false; VN.add(vein);
const cells = []; { const m = L.paint('#e8283a', 'grain', { rough: .35, emissive: '#5a0010', ei: .35 }); E.srand(12);
  for (let i = 0; i < 70; i++) { const c = new THREE.Group(); const d = L.pmesh(new THREE.TorusGeometry(.26, .14, 14, 28), m); c.add(d); const f = L.pmesh(new THREE.CylinderGeometry(.24, .24, .08, 24), m); f.rotation.x = Math.PI / 2; c.add(f);
    c.userData = { u: E.rnd(), r: E.rr(0, 1.6), a: E.rr(0, 7), sp: E.rr(.8, 1.2), rot: v3(E.rr(-2, 2), E.rr(-2, 2), 0) }; VN.add(c); cells.push(c); } }
const veinLt = new THREE.PointLight('#ffd8d0', 30, 14, 1.2); VN.add(veinLt);

// =============== KIDNEYS (dark body interior) ===============
const KD = new THREE.Group();
const kidMat = L.paint('#c8606a', 'plaster', { scale: .8, emissive: '#3a0a10', ei: .4, rough: .55 });
const kidneys = [-1, 1].map(s => { const g = new THREE.Group(); const b = L.pmesh(new THREE.TorusGeometry(.62, .5, 32, 48, Math.PI * 1.25), kidMat); b.rotation.z = s > 0 ? Math.PI * 1.37 : -Math.PI * .37; b.scale.set(1, 1.3, .7); g.add(b);
  const tube = L.pmesh(new THREE.CylinderGeometry(.09, .09, 2.4, 12), L.paint('#f2d27a', 'grain')); tube.position.set(-s * .25, -1.6, 0); g.add(tube); g.position.set(s * 1.25, 0, 0); KD.add(g); return g; });
const spine = L.pmesh(new THREE.CylinderGeometry(.22, .22, 6, 16), L.paint('#efe6d6', 'stone')); spine.position.set(0, 0, -.8); KD.add(spine);
for (let i = 0; i < 9; i++) { const v = L.rbox(.7, .38, .5, .1, '#f4ecdc', 'stone'); v.position.set(0, -2.6 + i * .65, -.8); KD.add(v); }
const kidLt = new THREE.PointLight('#ffd8c8', 18, 10, 1.4); kidLt.position.set(0, 1.5, 3); KD.add(kidLt);

// =============== HOSPITAL ===============
const HR = TK.room({ wall: '#cfe6f0', wall2: '#dceef5', floor: '#e6ecf0', blanket: '#ffffff', bedFrame: '#c8ccd2', door: '#7fb8d0', lampI: 7 }); const HP = HR.G;
HR.desk.visible = false; HR.bed.position.set(1.6, 0, -1.3);
const monitor = new THREE.Group(); monitor.position.set(-1.6, 0, -2.2); HP.add(monitor);
{ const pole = L.pmesh(new THREE.CylinderGeometry(.04, .04, 2.2, 10), L.paint('#c8ccd2', 'metal')); pole.position.y = 1.1; monitor.add(pole);
  const box = L.rbox(1.1, .8, .25, .06, '#e8ecf0', 'plaster'); box.position.y = 2.2; monitor.add(box); }
const ecg = TK.board(400, 290, 1.0, null, { glow: true }); ecg.position.set(0, 2.2, .14); monitor.add(ecg);
function drawEcg(t, alarm) { const { g, t: tx } = ecg.userData; g.fillStyle = alarm ? '#2a0606' : '#06140c'; g.fillRect(0, 0, 400, 290);
  g.strokeStyle = alarm ? '#ff4a4a' : '#5aff8a'; g.lineWidth = 6; g.beginPath(); for (let x = 0; x < 400; x += 4) { const ph = (x / 400 * 3 + t * (alarm ? 2.6 : 1.2)) % 1; let y = 150; if (ph > .4 && ph < .44) y = 40; else if (ph > .44 && ph < .48) y = 230; else if (ph > .55 && ph < .65) y = 130; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.fillStyle = alarm ? '#ff4a4a' : '#5aff8a'; g.font = '900 54px CapFont'; g.fillText(alarm ? '!!' : '72', 300, 64); tx.needsUpdate = true; }
const hospLt = new THREE.PointLight('#ffffff', 10, 14, 1.4); hospLt.position.set(0, 3.8, 3); HP.add(hospLt);
const redLt = new THREE.PointLight('#ff2020', 0, 12, 1.2); redLt.position.set(-1, 3, 1); HP.add(redLt);

// =============== POUR (water in slow motion, bright) ===============
const PR = new THREE.Group();
{ const top = L.rbox(8, .2, 5, .06, '#f4f0e6', 'wood'); top.position.y = -.1; PR.add(top);
  const back = L.pbox(12, 8, .2, '#8fd0ff', 'plaster', { scale: .4 }); back.position.set(0, 3, -3); PR.add(back); }
const glass2 = makeGlass(.5, 1.3); PR.add(glass2);
const stream = new THREE.Mesh(new THREE.CylinderGeometry(.09, .12, 1, 20), new THREE.MeshStandardMaterial({ color: '#5ab8ff', transparent: true, opacity: .8, roughness: .05, emissive: '#0a4a8a', emissiveIntensity: .6 })); PR.add(stream);
const drops = []; { const m = new THREE.MeshStandardMaterial({ color: '#8fd8ff', transparent: true, opacity: .85, roughness: .05, emissive: '#1a5a9a', emissiveIntensity: .5 }); E.srand(4);
  for (let i = 0; i < 26; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(E.rr(.03, .08), 12, 10), m); d.userData = v3(E.rr(-1, 1), E.rr(1, 2.6), E.rr(-1, 1)); PR.add(d); drops.push(d); } }
const pourLt = new THREE.PointLight('#ffffff', 16, 10, 1.4); pourLt.position.set(1.5, 3, 3); PR.add(pourLt);

// =============== cast ===============
const man = new Toon({ shirt: '#f28a3a', pants: '#3a4a6a', hair: { color: '#2a1a12', style: 'spiky' }, pattern: 'stripes', patternColor: '#ffc27a', seed: 4 });
const doc = new Toon({ shirt: '#f4f4f4', pants: '#3a8a8a', collar: '#7fd8c8', glasses: true, hair: { color: '#5a3a24', style: 'bun' }, seed: 12 });
const cast = [man, doc];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); c.sprite.material.rotation = 0; });
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;

// =============== 2D helpers ===============
function dayBadge(n, t0, t, col = '#e8453c') { if (t < t0) return; const k = backOut(t0, t0 + .25, t); ctx.save(); ctx.translate(880, 1600); ctx.rotate(.05); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; E.roundRect(-150, -110, 300, 230, 30); ctx.fillStyle = '#fbf6ea'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); E.roundRect(-150, -110, 300, 230, 30); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(-150, -110, 300, 70); ctx.restore(); E.roundRect(-150, -110, 300, 230, 30); ctx.stroke(); for (const x of [-80, 80]) { ctx.beginPath(); ctx.arc(x, -110, 14, 0, 7); ctx.fillStyle = INK; ctx.fill(); }
  TK.text(ctx, 'DÍA', 0, -74, 46, '#ffffff'); TK.text(ctx, String(n), 0, 42, 130, INK); ctx.restore(); }
function urineScale(k, a, x = W / 2, y = 1500) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(a, a); const cols = ['#fff9c8', '#fbe98a', '#f4cf4a', '#e0a020', '#b86a10'];
  cols.forEach((c, i) => { E.roundRect(-330 + i * 132, -50, 126, 100, 20); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); });
  const px = lerp(-267, 261, k); ctx.beginPath(); ctx.moveTo(px, -66); ctx.lineTo(px - 30, -110); ctx.lineTo(px + 30, -110); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 7; ctx.stroke(); ctx.restore(); }
function heart(x, y, s, beat, a = 1) { if (a <= 0) return; const k = 1 + .18 * Math.max(0, Math.sin(beat * Math.PI * 2)) ** 6; ctx.save(); ctx.translate(x, y); ctx.scale(s * k * a, s * k * a);
  ctx.beginPath(); ctx.moveTo(0, 35); ctx.bezierCurveTo(-80, -20, -45, -85, 0, -45); ctx.bezierCurveTo(45, -85, 80, -20, 0, 35); ctx.closePath(); ctx.fillStyle = '#e8283a'; ctx.fill(); ctx.lineWidth = 7 / s; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(-26, -40, 10, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill(); ctx.restore(); }
function calendar(n, x, y, s, a = 1, flip = 0) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * a, s * a); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
  E.roundRect(-200, -220, 400, 440, 36); ctx.fillStyle = '#fbf6ea'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); E.roundRect(-200, -220, 400, 120, 36); ctx.clip(); ctx.fillStyle = '#e8453c'; ctx.fillRect(-200, -220, 400, 120); ctx.restore(); E.roundRect(-200, -220, 400, 440, 36); ctx.stroke();
  TK.text(ctx, 'DÍA', 0, -160, 64, '#ffffff'); ctx.save(); ctx.scale(1, 1 - Math.abs(Math.sin(flip * Math.PI)) * .9); TK.text(ctx, String(n), 0, 60, 230, INK); ctx.restore(); ctx.restore(); }
function bodyFill(k, x, y, s, a = 1) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * a, s * a);
  const path = () => { ctx.beginPath(); ctx.arc(0, -150, 52, 0, 7); ctx.roundRect(-70, -90, 140, 200, 50); ctx.roundRect(-62, 90, 50, 170, 20); ctx.roundRect(12, 90, 50, 170, 20); ctx.roundRect(-112, -80, 40, 180, 20); ctx.roundRect(72, -80, 40, 180, 20); };
  path(); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fill(); ctx.save(); path(); ctx.clip(); const top = lerp(260, -210, k); ctx.fillStyle = '#3aa8ff'; ctx.beginPath(); ctx.moveTo(-130, top); for (let xx = -130; xx <= 130; xx += 10) ctx.lineTo(xx, top + Math.sin(xx / 20 + E.now() * 5) * 8); ctx.lineTo(130, 270); ctx.lineTo(-130, 270); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.lineWidth = 10; ctx.strokeStyle = INK; path(); ctx.stroke(); ctx.restore(); }

// =============== environments ===============
const ENV = {
  home: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe2c0', hemiGround: '#7a4a30', hemiI: 1.15, sunI: 1.6, sunColor: '#ffcf90', sunDir: [-.4, .9, .9], exposure: 1.12, tint: '#fff0dc' },
  vein: { skyTop: '#300', skyBot: '#200', fog: ['#5a0a14', 6, 26], hemiSky: '#ffb0a8', hemiGround: '#5a1018', hemiI: 1.2, sunI: .4, sunColor: '#ffd0c8', sunDir: [0, 1, .3], exposure: 1.2, tint: '#ffe0dc' },
  body: { skyTop: '#1a0608', skyBot: '#3a0e14', fog: null, hemiSky: '#ffb8b0', hemiGround: '#2a0a10', hemiI: 1.1, sunI: 1.2, sunColor: '#ffe0d8', sunDir: [.3, .8, 1], exposure: 1.15, tint: '#ffe8e4' },
  hosp: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#f0f8ff', hemiGround: '#8a9aa0', hemiI: 1.2, sunI: 1.4, sunColor: '#ffffff', sunDir: [.4, .9, .9], exposure: 1.1, tint: '#ffffff' },
  dark: { skyTop: '#05060c', skyBot: '#10121c', fog: null, hemiSky: '#8090b0', hemiGround: '#101014', hemiI: .5, sunI: .4, sunDir: [.3, .9, .6], exposure: 1.1, tint: '#c8d0e8' },
  pour: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffffff', hemiGround: '#a0c8e8', hemiI: 1.4, sunI: 2, sunColor: '#fff8f0', sunDir: [.5, 1, .8], exposure: 1.15, tint: '#ffffff' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const SUNC = { HM: v3(0, 0, 0), VN: v3(0, 0, 0), KD: v3(0, 0, 0), HP: v3(0, 0, 0), PR: v3(0, 0, 0) };

// ===================== SHOTS =====================
// 0 — "La mayoría de personas no llegaría al día 7." he crawls toward the glass on the table, it's out of reach
const C1 = CUT(1), tMay = T(0, 'mayoría'), tLleg = T(0, 'llegaría'), t7 = T(0, '7');
S(0, C1, 'HM', 'home', (t, lt) => {
  only(HM, man); fan.userData.blades.rotation.z = t * 14; glass.userData.fill(.85); glass.position.set(-.45 + ss(tLleg, t7 + .3, t) * .35, 1.05, 0);
  man.set(-.5, 0, .9); man.draw({ face: 'sad', facing: 1, look: [1, .2], armL: [lerp(40, 120, ss(.2, tLleg, t)) + Math.sin(t * 8) * 4, 10], armR: [-20, -10], lean: 18, blink: bl(t, 2), sticker: 'sweat', stickerK: 1 });
  E.cam(v3(lerp(-.4, .2, easeOut(0, C1, lt)), 1.4, lerp(5.6, 4.8, easeOut(0, C1, lt))), v3(.15, 1.15, .6), 42, lerp(-5, -1, easeOut(0, 2, lt))); lens = { focus: 4.4, blur: 10 };
  fx = (t) => { TK.title(t, ['SIN AGUA', 'POR 7 DÍAS'], tLleg - .05, ['#ffffff', '#5ab8ff'], 280, 124);
    if (t > tLleg) { calendar(7, W / 2, 470, .9, backOut(tLleg, tLleg + .3, t)); if (t > t7) TK.stamp('NO LLEGARÍAS', W / 2, 770, 82, t7, t, -.08); } };
});
// 1 — "Día 1: sed intensa, dolor de cabeza y la orina se pone oscura." hand on his throbbing head; the colour scale darkens
const C2 = CUT(2), tSed = T(1, 'sed'), tDol = T(1, 'dolor'), tOri = T(1, 'orina'), tOsc = T(1, 'oscura');
S(C1, C2, 'HM', 'home', (t, lt) => {
  only(HM, man); fan.userData.blades.rotation.z = t * 14; const ache = t > tDol;
  man.set(0, 0, 1.6); man.draw({ face: ache ? 'pain' : 'sad', facing: 1, look: [-.6, 0], armL: ache ? [160, 60] : [30, 10], armR: t > tSed && !ache ? [-90, -80] : [-20, -10], blink: bl(t, 1), sticker: ache ? 'vein' : 'sweat', stickerK: backOut(tDol, tDol + .3, t) || 1, talk: 0 });
  E.cam(v3(lerp(-.6, .2, easeOut(0, C2 - C1, lt)), 1.5, lerp(4.4, 3.8, easeOut(0, C2 - C1, lt))), v3(0, 1.3, 1.6), 40, shake(t, tDol, .25, .5)); lens = { focus: 2.3, blur: 13 };
  fx = (t) => { dayBadge(1, C1 + .05, t);
    if (t > tSed - .05 && t < tOri - .2) F.pill('SED INTENSA', W / 2 + 130, 300, 70, '#3aa8ff', tSed - .05, t, '#ffffff', .03);
    if (t > tDol - .05 && t < tOri - .2) F.pill('DOLOR DE CABEZA', W / 2 + 60, 430, 64, '#e8453c', tDol - .05, t, '#ffffff', -.03);
    if (t > tOri - .1) { urineScale(ss(tOri, tOsc + .3, t), backOut(tOri - .1, tOri + .2, t), W / 2, 440); E.bigText('ORINA OSCURA', W / 2, 280, 100, { scale: backOut(tOsc - .1, tOsc + .15, t), color: '#ffc23a', alpha: t > tOsc - .1 ? 1 : 0 }); } };
});
// 2 — "Día 2: tu sangre se espesa y el corazón late más rápido para moverla." ride a slowing blood stream; the heart races
const C3 = CUT(3), tSan = T(2, 'sangre'), tEsp = T(2, 'espesa'), tCor = T(2, 'corazón'), tRap = T(2, 'rápido');
S(C2, C3, 'VN', 'vein', (t, lt) => {
  only(VN); const slow = ss(tEsp - .2, tEsp + .6, t), u = .3 + lt * .03;
  const p = vCurve.getPointAt(u), q = vCurve.getPointAt(Math.min(1, u + .04)); veinLt.position.copy(p).add(v3(0, 1, 0));
  cells.forEach(c => { const d = c.userData; d.u = (d.u + 0); const uu = ((d.u + t * d.sp * lerp(.05, .012, slow)) % 1); const cp = vCurve.getPointAt(uu); const tan = vCurve.getTangentAt(uu); const n = v3(-tan.z, 0, tan.x).normalize();
    const r = d.r * lerp(1, .55, slow); c.position.copy(cp).addScaledVector(n, Math.cos(d.a) * r).add(v3(0, Math.sin(d.a) * r, 0)); c.rotation.set(t * d.rot.x * lerp(1, .3, slow), t * d.rot.y, 0); c.scale.setScalar(lerp(1, 1.25, slow)); });
  E.cam(p, q, 60, Math.sin(t * .8) * 6); lens = { focus: 3, blur: 6, inkFar: 30 };
  fx = (t) => { dayBadge(2, C2 + .05, t, '#ff8a3a'); if (t > tEsp - .1) E.bigText('SANGRE ESPESA', W / 2 + 60, 290, 96, { scale: backOut(tEsp - .1, tEsp + .15, t), color: '#ff6a5a', rot: .03, alpha: 1 - ss(tCor - .3, tCor - .1, t) });
    if (t > tCor - .2) { const bpm = lerp(70, 150, ss(tCor, tRap + .4, t)); heart(W / 2, 560, 2.2, t * bpm / 60, backOut(tCor - .2, tCor + .1, t)); E.bigText(`${Math.round(bpm)} LPM`, W / 2, 800, 96, { scale: backOut(tCor, tCor + .2, t), color: '#ffffff' }); if (t > tRap - .05) E.bigText('¡MÁS RÁPIDO!', W / 2, 300, 104, { scale: backOut(tRap - .05, tRap + .2, t), color: '#ffd23f', rot: -.03 }); } };
});
// 3a — "Día 3: los riñones empiezan a fallar." the kidneys turn red, alarms
const tRin = T(3, 'riñones'), tFal = T(3, 'fallar'), tTe = T(3, 'te'), C4 = CUT(4);
S(C3, tTe - .1, 'KD', 'body', (t, lt) => {
  only(KD); const red = ss(tRin, tFal + .3, t); kidMat.color.set('#c8606a').lerp(new THREE.Color('#ff1a1a'), red); kidMat.emissive.set('#3a0a10').lerp(new THREE.Color('#8a0000'), red * (.6 + .4 * Math.sin(t * 10)));
  kidneys.forEach((k, i) => { k.scale.setScalar(1 + .05 * Math.sin(t * 6 + i) * red); });
  E.cam(v3(lerp(-1.4, .4, sss(0, tTe - C3, lt)), .6, lerp(11, 9.6, easeOut(0, tTe - C3, lt))), v3(0, -.2, 0), 40, shake(t, tFal, .4, .5)); lens = { focus: 9.6, blur: 4 };
  fx = (t) => { dayBadge(3, C3 + .05, t, '#c81a1a'); if (t > tRin - .05) E.bigText('RIÑONES', W / 2, 330, 130, { scale: backOut(tRin - .05, tRin + .2, t), color: '#ffffff', rot: -.03 }); if (t > tFal - .05) { TK.stamp('FALLANDO', W / 2, 1480, 96, tFal - .05, t, -.06); F.alarm(t, .9); }
    if (t > tFal) { const [a, b] = TK.toScreen(-1.25, 0, 0), [c, d] = TK.toScreen(1.25, 0, 0); F.pulse(a, b, t, tFal); F.pulse(c, d, t, tFal + .15); } };
});
// 3b — "Te confundes, te mareas y ya no puedes pensar con claridad." dizzy: the room spins, stars and question marks
S(tTe - .1, C4, 'HM', 'home', (t, lt) => {
  only(HM, man); fan.userData.blades.rotation.z = t * 14; const dz = ss(tTe, T(3, 'mareas') + .3, t);
  man.set(Math.sin(t * 2.4) * .25 * dz, 0, 1.6); man.draw({ face: 'worried', facing: Math.sin(t * 2.4) > 0 ? 1 : -1, look: [Math.sin(t * 5), Math.cos(t * 4) * .5], armL: [60 + Math.sin(t * 4) * 30, 20], armR: [-60 - Math.cos(t * 4) * 30, -20], lean: Math.sin(t * 2.4) * 14 * dz, headTilt: Math.sin(t * 3) * 12 * dz, blink: false });
  E.cam(v3(Math.sin(t * 1.3) * .6 * dz, 1.5, 4), v3(0, 1.3, 1.6), lerp(40, 46, dz), Math.sin(t * 2) * 12 * dz); lens = { focus: 2.4, blur: lerp(10, 18, dz) };
  fx = (t) => { dayBadge(3, tTe - .1, t, '#c81a1a'); const [hx, hy] = TK.toScreen(man.sprite.position.x, 2.05, 1.6);
    for (let i = 0; i < 4; i++) { const a = t * 3 + i * Math.PI / 2; F.spark(hx + Math.cos(a) * 170, hy - 40 + Math.sin(a) * 50, 34, dz, '#ffd23f'); }
    TK.sticker('?', hx - 210, hy - 160, 120, '#ffffff', T(3, 'confundes'), t, -.15); TK.sticker('?', hx + 220, hy - 220, 100, '#ffd23f', T(3, 'mareas'), t, .15);
    if (t > T(3, 'claridad') - .1) E.bigText('SIN CLARIDAD', W / 2, 300, 108, { scale: backOut(T(3, 'claridad') - .1, T(3, 'claridad') + .15, t), color: '#ffffff', rot: Math.sin(t * 3) * .05 }); };
});
// 4 — "Entre el día 3 y el 4, el cuerpo de casi cualquier persona colapsa." hospital: he collapses, monitor goes red
const C5 = CUT(5), tCol = T(4, 'colapsa'), tCue = T(4, 'cuerpo');
S(C4, C5, 'HP', 'hosp', (t, lt) => {
  only(HP, man, doc); const fall = easeOut(tCol - .15, tCol + .35, t), al = t > tCol - .1; drawEcg(t, al); redLt.intensity = al ? 18 * (.5 + .5 * Math.sin(t * 12)) : 0;
  man.set(.55, 0, 1.4); man.sprite.material.rotation = -fall * 1.45; man.draw({ face: fall > .2 ? 'sleep' : 'pain', facing: 1, armL: [lerp(30, 100, fall), 20], armR: [-30, -20], blink: bl(t, 3), sticker: fall > .1 ? null : 'sweat' });
  doc.set(-.8, 0, .3); doc.draw({ face: al ? 'shock' : 'worried', facing: 1, look: [1, .3], armL: al ? [120, 40] : [20, 10], armR: [-20, -10], blink: al ? false : bl(t, 1), sticker: al ? 'sweat' : null });
  E.cam(v3(lerp(.8, 0, easeOut(0, C5 - C4, lt)), lerp(1.8, 1.2, fall), lerp(7.4, 6.6, easeOut(0, C5 - C4, lt))), v3(-.1, lerp(1.2, .8, fall), .8), 42, shake(t, tCol + .3, .7, .5) + lerp(0, -4, fall)); lens = { focus: 6.2, blur: 6 };
  fx = (t) => { F.pill('DÍA 3 → 4', W / 2, 270, 74, '#c81a1a', C4 + .05, t); if (t > tCol - .05) { TK.stamp('COLAPSO', W / 2, 460, 120, tCol - .05, t, -.08); F.alarm(t, 1); } };
});
// 5 — "Llegar al día 7 depende del clima, de la temperatura y de mucha suerte." the calendar flips to 7, three factors pop
const C6 = CUT(6), t7b = T(5, '7'), tCli = T(5, 'clima'), tTem = T(5, 'temperatura'), tSue = T(5, 'suerte');
S(C5, C6, 'HM', 'dark', (t, lt) => {
  only(HM); fan.userData.blades.rotation.z = t * 2; glass.userData.fill(0); glass.position.set(.6, 1.05, 0);
  E.cam(v3(lerp(.4, .9, sss(0, C6 - C5, lt)), 1.6, lerp(3.6, 3, easeOut(0, C6 - C5, lt))), v3(1.8, 1.1, .2), 40, 2); lens = { focus: 2.6, blur: 14, lift: '#020206' };
  fx = (t) => { const n = Math.min(7, 3 + Math.floor(ss(C5, t7b, t) * 4)); calendar(n, W / 2, 520, 1.15, backOut(C5, C5 + .3, t), ss(C5, t7b, t) * 4 % 1);
    [['☀', 'CLIMA', tCli, '#ffb02a'], ['🌡', 'TEMPERATURA', tTem, '#ff5a3a'], ['🍀', 'SUERTE', tSue, '#5ad05a']].forEach(([ic, lb, t0, c], i) => { if (t < t0 - .05) return; const k = backOut(t0 - .05, t0 + .2, t), x = 210 + i * 330, y = 960;
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 110, 0, 7); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
      if (i === 0) { for (let j = 0; j < 8; j++) { ctx.save(); ctx.rotate(j * Math.PI / 4 + t); ctx.fillStyle = '#fff2a0'; ctx.fillRect(-8, -92, 16, 30); ctx.restore(); } ctx.beginPath(); ctx.arc(0, 0, 46, 0, 7); ctx.fillStyle = '#fff2a0'; ctx.fill(); ctx.stroke(); }
      if (i === 1) { ctx.restore(); SPK.thermo(x, y - 6, 150, .85, null, k); ctx.save(); ctx.translate(x, y); }
      if (i === 2) { for (let j = 0; j < 4; j++) { ctx.save(); ctx.rotate(j * Math.PI / 2 + .4); ctx.beginPath(); ctx.arc(0, -34, 30, 0, 7); ctx.fillStyle = '#b8ff9a'; ctx.fill(); ctx.lineWidth = 7; ctx.stroke(); ctx.restore(); } }
      ctx.restore(); E.bigText(lb, x, y + 160, i === 1 ? 50 : 62, { scale: k, color: '#ffffff' }); });
    if (t > tSue + .2) E.bigText('¡MUCHA SUERTE!', W / 2, 250, 100, { scale: backOut(tSue + .2, tSue + .45, t), color: '#ffd23f', rot: -.03 }); };
});
// 6 — "Tu cuerpo es 60% agua. Toma agua ahora mismo." water pouring in slow motion; the body fills to 60 %
const t60 = T(6, '60%'), tTom = T(6, 'toma'), tAho = T(6, 'ahora');
S(C6, END, 'PR', 'pour', (t, lt) => {
  only(PR); const fill = ss(C6, END - .5, t) * .9; glass2.userData.fill(fill); glass2.position.set(0, 0, 0);
  const top = 4, wl = .03 + 1.17 * fill; stream.scale.y = top - wl; stream.position.set(0, (top + wl) / 2, 0);
  drops.forEach((d, i) => { const u = d.userData, ph = ((t * .35 + i / drops.length) % 1); d.position.set(u.x * ph * .9, wl + Math.sin(ph * Math.PI) * u.y * .6, u.z * ph * .9); d.visible = fill > .02; });
  E.cam(v3(lerp(1.2, -.4, sss(0, END - C6, lt)), lerp(2.0, 2.4, easeOut(0, END - C6, lt)), lerp(5.2, 4.5, easeOut(0, END - C6, lt))), v3(0, .75, 0), 40, lerp(-3, 2, sss(0, END - C6, lt))); lens = { focus: 4.8, blur: 9 };
  fx = (t) => { if (t > t60 - .2) { bodyFill(ss(t60 - .2, t60 + .6, t) * .6, 190, 420, .95, backOut(t60 - .2, t60 + .1, t)); E.bigText('60% AGUA', W / 2 + 140, 400, 104, { scale: backOut(t60 - .1, t60 + .2, t), color: '#5ab8ff', rot: .03 }); }
    if (t > tTom - .05) { E.bigText('TOMA AGUA', W / 2, 1460, 120, { scale: backOut(tTom - .05, tTom + .2, t), color: '#ffffff', rot: -.02 }); } if (t > tAho - .05) E.bigText('¡AHORA MISMO!', W / 2, 1600, 96, { scale: backOut(tAho - .05, tAho + .2, t), color: '#ffd23f', rot: .02 }); TK.blackout(ss(END - .35, END, t)); };
});

E.run({
  duration: END, sets: { HM, VN, KD, HP, PR }, shots, words: WD,
  render: (t, shot) => { E.aimSun(SUNC[shot.set] || v3(0, 0, 0), 20); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.2, push: .045, kick: .12 }, xfade: 4 / 30,
});
