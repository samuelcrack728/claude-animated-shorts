// ¿QUÉ PASARÍA SI RECIBIERAS UN MILLÓN DE DÓLARES CADA DÍA?
import * as E from './engine.js';
import * as K from './kit.js';
const { THREE, Stick, v3, lv, ss, sss, easeOut, easeIn, backOut, clamp, lerp, shake, rumble, ctx, W, H } = E;
const { WD, T, CUT, END } = await K.timing('millon');
const sets = {};

// ---- bedroom ----
const RM = K.makeRoom({ wall: '#9fd0c0', wall2: '#b8e0d4', blanket: '#2f7de1' });
sets.room = RM.G;
// ---- estate: mansion, luxury cars, money mountain ----
sets.estate = new THREE.Group(); const ES = sets.estate;
ES.add(E.lowGround(800, 30, '#6cc35a', 10, 4, 80));
const drive = E.box(8, .1, 40, '#d8d0c0'); drive.position.set(0, .05, 0); drive.castShadow = false; ES.add(drive);
const mans = K.mansion(); mans.position.set(0, 0, -26); ES.add(mans);
const cars = [E.car('#d4af37', { convertible: true }), E.car('#e2263d'), E.car('#111111')]; cars.forEach((c, i) => { c.position.set(-6 + i * 6, 0, -6); c.rotation.y = .5 - i * .5; ES.add(c); });
const pile = new THREE.Group(); { E.srand(3); for (let i = 0; i < 90; i++) { const b = E.box(1.6, .5, .8, i % 7 ? '#86c97a' : '#d4af37'); const lvl = Math.floor(i / 18), k = i % 18; b.position.set((k % 6 - 2.5) * 1.6 * (1 - lvl * .18), .25 + lvl * .5, (Math.floor(k / 6) - 1) * .9 * (1 - lvl * .18)); b.rotation.y = E.rr(-.2, .2); pile.add(b); } }
pile.position.set(12, 0, 2); ES.add(pile);
for (let i = 0; i < 8; i++) { const p = E.palm(1.6, i + 3); p.position.set(i % 2 ? 9 : -9, 0, -2 - i * 3); ES.add(p); }
// ---- private island ----
sets.isle = new THREE.Group(); const IS = sets.isle;
const sea = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200, 50, 50).rotateX(-Math.PI / 2).toNonIndexed(), new THREE.MeshStandardMaterial({ color: '#2fa8d8', flatShading: true, roughness: .3 })); sea.position.y = -.3; IS.add(sea);
const seaBase = sea.geometry.attributes.position.array.slice();
const isl = K.island(); IS.add(isl);
const yacht = new THREE.Group(); { const h = E.mesh(E.facet(new THREE.CapsuleGeometry(1.2, 6, 2, 6).rotateX(Math.PI / 2)), E.mat('#ffffff')); h.scale.y = .6; yacht.add(h); const c = E.box(1.8, 1.2, 3, '#e8eef5'); c.position.y = 1; yacht.add(c); } yacht.position.set(18, .2, 10); IS.add(yacht);

// ---- cast ----
const mateo = new Stick({ accent: '#d4af37', hat: 'cap' });
function bring(set) { if (mateo.group.parent !== set) set.add(mateo.group); mateo.group.visible = true; mateo.shadow.visible = true; mateo.o.hat = 'cap'; }
const phone = (g, J) => { const [x, y] = J.aR[2]; g.fillStyle = '#111'; g.fillRect(x - 15, y - 62, 30, 58); g.fillStyle = '#5dff7a'; g.fillRect(x - 10, y - 56, 20, 44); };
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: K.ENV[env], update });
const [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(CUT);
const tMan = T(3, 'mansión'), tAut = T(3, 'autos'), tIsl = T(3, 'isla');

// A — HOOK: money falls over a mansion
S(0, c1, 'estate', 'day', (t, lt, p) => { bring(ES); mateo.group.visible = false; E.cam(v3(0, 10 - p * 3, 30), v3(0, 6, -20), 50, -3); E.aimSun(v3(0, 0, -10), 60); });
// B — he wakes up: a million in his account
S(c1, c2, 'room', 'indoor', (t, lt, p) => {
  bring(RM.G); const look = t > T(1, 'millón') - .3;
  mateo.set(3.4, .95, -1.4, .95); mateo.shadow.visible = false;
  mateo.draw({ face: look ? 'shock' : 'sleep', rot: look ? 0 : -80, legL: [80, 0], legR: [78, 0], armR: look ? [-25, -135] : [-20, 0], extra: look ? phone : null, mouthOpen: 1 });
  E.cam(v3(1.4, 2.6, 4.4), v3(2.5, 1.4, -1.4), 44, shake(t, T(1, 'millón') - .3, 1.5, .4));
});
// C — and another million EVERY day
S(c2, c3, 'room', 'indoor', (t, lt, p) => {
  bring(RM.G); const j = Math.abs(Math.sin(lt * 6));
  mateo.set(0, j * .7, 1, 0); mateo.draw(Object.assign({}, E.POSES.cheer, { extra: phone }));
  E.cam(v3(.4, 2, 6.5 - lt * .3), v3(0, 1.8, 1), 44, 0);
});
// D — mansion, luxury cars, private island
S(c3, c4, 'estate', 'day', (t, lt, p) => {
  if (t < tIsl - .25) {
    bring(ES); const carShot = t > tAut - .25; cars.forEach(c => c.visible = carShot);
    mateo.set(carShot ? -3 : 0, 0, carShot ? -2.5 : -14, 0); mateo.draw(Object.assign({}, E.POSES.cheer, { glasses: true, face: 'happy' }));
    if (!carShot) E.cam(v3(0, 2.5, -2 - (t - tMan) * .8), v3(0, 5, -26), 50, 0);
    else E.cam(v3(2, 2.2, 6), v3(-1, 1.4, -5), 50, 0);
    E.aimSun(v3(0, 0, -10), 40);
  }
}); shots[shots.length - 1].b = tIsl - .25;
S(tIsl - .25, c4, 'isle', 'day', (t, lt, p) => {
  const pa = sea.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { const x = seaBase[i * 3], z = seaBase[i * 3 + 2]; pa.setY(i, Math.sin(x * .05 + t * 1.5) * .4 + Math.cos(z * .07 + t) * .3); } pa.needsUpdate = true; sea.geometry.computeVertexNormals();
  bring(IS); mateo.set(0, 1.4, 6, 1.4); mateo.draw(Object.assign({}, E.POSES.cheer, { glasses: true }));
  const a = lt * .4; E.cam(v3(Math.sin(a) * 40, 22 - lt * 3, Math.cos(a) * 40), v3(0, 2, 0), 46, 0); E.aimSun(v3(0, 0, 0), 40);
});
// E — in one week: one of the richest people on the planet
S(c4, c5, 'estate', 'day', (t, lt, p) => {
  bring(ES); cars.forEach(c => c.visible = true); mateo.set(12, 2.6, 2, 2.6); mateo.shadow.visible = false;
  const crown = (g, J) => { const [x, y] = J.head; g.fillStyle = '#ffd23f'; g.strokeStyle = '#111'; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 46, y - 52); g.lineTo(x - 46, y - 100); g.lineTo(x - 22, y - 74); g.lineTo(x, y - 110); g.lineTo(x + 22, y - 74); g.lineTo(x + 46, y - 100); g.lineTo(x + 46, y - 52); g.closePath(); g.fill(); g.stroke(); };
  mateo.o.hat = null; mateo.draw(Object.assign({}, E.POSES.sit, { face: 'cool', glasses: true, armR: [-150, 20], extra: crown }));
  E.cam(v3(12.8, 3.4, 13 - lt * .4), v3(12, 3.6, 2), 44, 0); E.aimSun(v3(12, 0, 2), 25);
});
// F — a month later: unknown number calling
S(c5, c6, 'estate', 'sunset', (t, lt, p) => {
  bring(ES); cars.forEach(c => c.visible = true); mateo.o.hat = 'cap'; const ans = t > T(5, 'desconocido');
  mateo.set(0, 0, 4, 0); mateo.draw(ans ? { face: 'worried', armR: [-25, -135], extra: phone, look: [.6, 0] } : { face: 'happy', glasses: true, armL: [40, -110], armR: [-40, 110], blink: E.blinkAt(t) });
  E.cam(v3(.6, 2, 9 - lt * .4), v3(0, 1.6, 4), 42, 0); E.aimSun(v3(0, 0, 4), 20);
});
// G — a voice says: "enjoy your last million"
S(c6, c8, 'estate', 'dark', (t, lt, p) => {
  bring(ES); mateo.set(0, 0, 4, 0); mateo.draw({ face: t > T(7, 'último') ? 'scared' : 'worried', armR: [-25, -135], extra: phone, look: [.6, 0], headTilt: Math.sin(t * 30) * 1.5 * (t > T(7, 'último') ? 1 : 0) });
  E.cam(v3(.5, 2.2, lerp(10, 7.2, sss(0, 1, p))), v3(0, 1.7, 4), 38, rumble(t, .4));
});
// H — he checks: the money keeps coming
S(c8, c9, 'room', 'indoor', (t, lt, p) => {
  bring(RM.G); mateo.set(0, 0, 1, 0); mateo.draw({ face: t > T(8, 'llegando') ? 'smile' : 'worried', armR: [-25, -135], extra: phone, look: [.6, .4], blink: E.blinkAt(t) });
  E.cam(v3(.5, 2, 5.5), v3(0, 1.7, 1), 42, 0);
});
// I — the condition he never read
S(c9, c10, 'room', 'indoor', (t, lt, p) => {
  bring(RM.G); mateo.set(-1.2, 0, 1, 0); mateo.draw({ face: 'worried', armR: [-60, -60], armL: [60, 60], look: [1, .5] });
  E.cam(v3(-.4, 2.2, 5), v3(-.6, 1.8, 1), 42, 0);
});
// J — stop spending for 24 hours and you lose EVERYTHING
S(c10, END, 'estate', 'sunset', (t, lt, p) => {
  bring(ES); const x = -14 + lt * 6.5;
  const bags = (g, J) => { for (const L of [J.aL, J.aR]) { const [bx, by] = L[2]; g.fillStyle = '#ff3fa4'; g.strokeStyle = '#111'; g.lineWidth = 6; g.fillRect(bx - 26, by + 4, 52, 58); g.strokeRect(bx - 26, by + 4, 52, 58); } };
  mateo.set(x, 0, 6, 0); mateo.draw(Object.assign(E.runPose(t, 2.6), { face: 'scared', extra: bags, mouthOpen: 1 }));
  E.cam(v3(x + 2.2, 1.6, 13), v3(x + .6, 1.6, 5), 46, -4); E.aimSun(v3(x, 0, 5), 25);
});

const money = (n) => '$' + Math.round(n).toLocaleString('es-ES');
function phoneUI(t, y, draw) { ctx.save(); ctx.translate(W / 2, y); E.roundRect(-230, -330, 460, 660, 60); ctx.fillStyle = '#111'; ctx.fill(); E.roundRect(-210, -300, 420, 600, 40); ctx.fillStyle = '#f4f6fa'; ctx.fill(); draw(); ctx.restore(); }
const video = {
  duration: END, sets, shots, words: WD.filter(w => w.seg !== 0), subY: 1380,
  overlay(t, shot) {
    if (t < c1) { K.moneyRain(t, 0, 1, 50); K.questionTitle(t, ['¿Y SI RECIBIERAS', 'UN MILLÓN', 'CADA DÍA?'], c1, ['#fff', '#5dff7a', '#fff']); }
    if (shot.a === c1 && t > T(1, 'millón') - .3) { const a = backOut(T(1, 'millón') - .3, T(1, 'millón'), t); ctx.save(); ctx.translate(0, 0); phoneUI(t, 640, () => { ctx.scale(a, a); ctx.fillStyle = '#2f6fe0'; ctx.fillRect(-210, -300, 420, 90); ctx.fillStyle = '#fff'; ctx.font = '900 40px Inter'; ctx.textAlign = 'center'; ctx.fillText('MI BANCO', 0, -240); ctx.fillStyle = '#555'; ctx.font = '700 32px Inter'; ctx.fillText('Saldo disponible', 0, -100); ctx.fillStyle = '#18a84a'; ctx.font = '900 62px Inter'; ctx.fillText(money(1e6 * ss(T(1, 'millón') - .3, T(1, 'millón') + .4, t)), 0, -20); }); ctx.restore(); }
    if (shot.a === c2) { const d = 1 + Math.floor(clamp((t - c2) / (c3 - c2)) * 6); K.counter(`DÍA ${d}`, money(d * 1e6), W / 2, 360, { scale: backOut(c2, c2 + .2, t) }); K.moneyRain(t, c2, .9, 30); }
    if (shot.a === c3 || shot.a === tIsl - .25) { for (const [tk, lab] of [[tMan, '¡MANSIÓN!'], [tAut, '¡AUTOS DE LUJO!'], [tIsl, '¡ISLA PRIVADA!']]) if (t > tk && t < tk + 1.1) E.bigText(lab, W / 2, 400, 100, { scale: backOut(tk, tk + .2, t), color: '#ffd23f', rot: -.05 }); }
    if (shot.a === c4) { const a = backOut(c4 + .2, c4 + .45, t); ctx.save(); ctx.translate(W / 2, 330); ctx.scale(a, a); E.roundRect(-380, -170, 760, 340, 40); ctx.fillStyle = 'rgba(15,15,25,.88)'; ctx.fill(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 7; ctx.stroke(); ctx.textAlign = 'left'; ctx.font = '900 40px Inter'; ctx.fillStyle = '#ffd23f'; ctx.fillText('LOS MÁS RICOS DEL PLANETA', -340, -110); ['1. MATEO', '2. ???', '3. ???'].forEach((s, i) => { ctx.fillStyle = i ? '#999' : '#fff'; ctx.font = `900 ${i ? 44 : 60}px Inter`; ctx.fillText(s, -340, -30 + i * 70); }); ctx.restore(); K.moneyRain(t, c4, .6, 20); }
    if (shot.a === c5 && t > T(5, 'llamada') - .3) phoneUI(t, 560, () => { ctx.fillStyle = '#1b1b24'; ctx.fillRect(-210, -300, 420, 600); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '800 34px Inter'; ctx.fillText('NÚMERO', 0, -120); ctx.fillText('DESCONOCIDO', 0, -76); ctx.font = '900 72px Inter'; ctx.fillText('???', 0, 40); ctx.fillStyle = '#e2263d'; ctx.beginPath(); ctx.arc(-100, 200, 50, 0, 7); ctx.fill(); ctx.fillStyle = '#18a84a'; ctx.beginPath(); ctx.arc(100, 200 + Math.sin(t * 20) * 6, 50, 0, 7); ctx.fill(); });
    if (shot.a === c6 && t > T(7, 'disfruta') - .1) { const a = backOut(T(7, 'disfruta') - .1, T(7, 'disfruta') + .15, t); ctx.save(); ctx.translate(W / 2, 400); ctx.scale(a, a); E.roundRect(-470, -110, 940, 220, 50); ctx.fillStyle = '#111'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#ff3f3f'; ctx.stroke(); ctx.fillStyle = '#ff3f3f'; ctx.font = '900 60px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DISFRUTA TU', 0, -36); ctx.fillText('ÚLTIMO MILLÓN', 0, 40); ctx.restore(); E.glitch(t, .15); }
    if (shot.a === c8) { const n = 31 + Math.floor((t - c8) * 3); K.counter('SALDO', money(n * 1e6), W / 2, 380, { scale: backOut(c8 + .3, c8 + .5, t) }); if (t > T(8, 'llegando')) E.bigText('+$1.000.000', W / 2, 560, 80, { color: '#5dff7a', alpha: 1 - ((t - T(8, 'llegando')) % 1) }); }
    if (shot.a === c9) { const a = backOut(c9 + .1, c9 + .35, t); ctx.save(); ctx.translate(W / 2, 520); ctx.scale(a, a); ctx.rotate(-.04); ctx.fillStyle = '#f6efd8'; ctx.fillRect(-330, -380, 660, 760); ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 6; ctx.strokeRect(-330, -380, 660, 760); ctx.fillStyle = '#3a2a1a'; ctx.font = '900 46px Inter'; ctx.textAlign = 'center'; ctx.fillText('CONTRATO', 0, -310); ctx.fillStyle = '#b0a080'; for (let i = 0; i < 12; i++) ctx.fillRect(-280, -250 + i * 40, 560 - (i * 53) % 160, 14); const z = ss(T(9, 'nunca') - .2, T(9, 'leído'), t); ctx.fillStyle = '#d8231a'; ctx.font = `800 ${lerp(20, 34, z)}px Inter`; ctx.fillText('*CONDICIÓN ESPECIAL', 0, 280); ctx.strokeStyle = '#d8231a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, 270, lerp(160, 260, z), 40, 0, 0, Math.PI * 2 * z); ctx.stroke(); ctx.restore(); }
    if (shot.a === c10) { const left = clamp(24 * 3600 * (1 - (t - c10) / (END - c10 - .3)), 0, 86400); const h = Math.floor(left / 3600), m = Math.floor(left % 3600 / 60), s2 = Math.floor(left % 60); E.bigText(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s2).padStart(2, '0')}`, W / 2, 340, 130, { color: left < 3 * 3600 ? '#ff3f3f' : '#fff', scale: backOut(c10, c10 + .2, t) * (left < 3 * 3600 ? 1 + .05 * Math.sin(t * 20) : 1) }); if (t > T(10, 'todo')) E.bigText('¡PIERDE TODO!', W / 2, 520, 100, { color: '#ff3f3f', scale: backOut(T(10, 'todo'), T(10, 'todo') + .2, t), rot: -.05 }); K.moneyRain(t, c10, .5, 16); }
    E.vignette(.33);
    if (t > END - .4) E.flash((t - (END - .4)) / .4, '0,0,0');
  },
};
E.run(video);
