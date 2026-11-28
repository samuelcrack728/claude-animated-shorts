// EL DÓLAR INFINITO
import * as E from './engine.js';
import * as K from './kit.js';
const { THREE, Stick, v3, lv, ss, sss, easeOut, easeIn, backOut, clamp, lerp, shake, rumble, ctx, W, H } = E;
const { WD, T, CUT, END } = await K.timing('dolar');
const sets = {};

// ---- world: street + stall + things he buys ----
const ST = K.makeStreet({ seed: 5 });
sets.world = ST.G; const Wd = ST.G;
ST.blds.forEach(b => { if (Math.abs(b.x) < 16 || Math.abs(b.x - 42) < 10) b.b.visible = false; });
const stall = K.stall(); stall.position.set(0, .3, -6); Wd.add(stall);
const mans = K.mansion(); mans.position.set(0, 0, -24); Wd.add(mans);
const sport = E.car('#e2263d', { convertible: true }); sport.position.set(20, .3, 2.2); sport.rotation.y = -Math.PI / 2 + .4; Wd.add(sport);
const house = new THREE.Group(); { const b = E.box(9, 6, 8, '#ffd27a'); b.position.y = 3; house.add(b); const r = E.mesh(E.facet(new THREE.ConeGeometry(7, 3.5, 4)), E.mat('#c4553f')); r.rotation.y = Math.PI / 4; r.position.y = 7.7; house.add(r); for (const x of [-2.5, 2.5]) { const w = E.box(1.6, 1.6, .1, '#7fb2e0'); w.position.set(x, 3.5, 4.05); house.add(w); } const d = E.box(1.6, 2.8, .1, '#7a4a2a'); d.position.set(0, 1.4, 4.05); house.add(d); }
house.position.set(42, .3, -14); Wd.add(house);
const plane = K.jet('#ffffff'); plane.position.set(-50, 2.2, 0); plane.rotation.y = Math.PI / 2; Wd.add(plane);
// the bill as a 3D card
const billP = K.canvasPlane(1.1, .52, 330, 156, { transparent: true }); K.drawBill(billP.g, 165, 78, 2.7); billP.t.needsUpdate = true; Wd.add(billP.m);
const giantBill = K.canvasPlane(11, 5.2, 330, 156, { transparent: true }); K.drawBill(giantBill.g, 165, 78, 2.7); giantBill.t.needsUpdate = true; Wd.add(giantBill.m);
const puffs = []; for (let i = 0; i < 14; i++) { const p = E.mesh(E.facet(new THREE.IcosahedronGeometry(1, 0), .3, i), E.mat('#ffffff', { rough: 1, emissive: '#ffffff', ei: .35 }), false); Wd.add(p); puffs.push(p); }
function puff(center, t, t0, size = 6) { const k = (t - t0); puffs.forEach((p, i) => { const on = k > 0 && k < 1.1; p.visible = on; if (!on) return; const a = i / puffs.length * Math.PI * 2; const r = size * (.3 + easeOut(0, .6, k) * .7); p.position.set(center.x + Math.cos(a) * r, center.y + Math.sin(a * 2) * size * .4 + k * 2, center.z + Math.sin(a) * r * .4); p.scale.setScalar(size * .35 * (1 - ss(.5, 1.1, k))); }); }

// ---- vault with the most expensive object on the planet ----
sets.vault = new THREE.Group(); const V = sets.vault;
{ const f = E.box(30, .2, 30, '#2a2a34'); f.position.y = -.1; V.add(f); const bw = E.box(30, 14, .4, '#1e1e28'); bw.position.set(0, 7, -8); V.add(bw);
  const ped = E.mesh(E.facet(new THREE.CylinderGeometry(1.3, 1.6, 2.4, 8)), E.mat('#d8d8e0', { metal: .5, rough: .3 })); ped.position.y = 1.2; V.add(ped);
  for (const x of [-6, 6]) { const c = E.mesh(new THREE.CylinderGeometry(.5, .5, 14, 8), E.mat('#c9a24a', { metal: .7, rough: .3 })); c.position.set(x, 7, -6); V.add(c); } }
const gem = E.mesh(new THREE.OctahedronGeometry(1.3, 0), new THREE.MeshStandardMaterial({ color: '#7ff0ff', emissive: '#40c8ff', emissiveIntensity: 1.2, flatShading: true, metalness: .3, roughness: .1 })); gem.scale.y = 1.4; V.add(gem);
const vaultSpot = new THREE.SpotLight('#ffffff', 220, 30, .45, .5); vaultSpot.position.set(0, 12, 4); vaultSpot.target.position.set(0, 2, 0); V.add(vaultSpot, vaultSpot.target);

// ---- cast ----
const mateo = new Stick({ accent: '#2fbf71', hat: 'cap' });
const vendor = new Stick({ accent: '#c4553f', hair: '#444', glasses: true });
const boss = new Stick({ accent: '#111', tie: '#d4af37', ink: '#111', head: '#e8e8f0' });
function bring(set) { for (const s of [mateo, vendor, boss]) { if (s.group.parent !== set) set.add(s.group); s.group.visible = false; s.shadow.visible = true; s.sprite.scale.set(1.69, 2.53, 1); } mateo.group.visible = true; }
let billScale = 1;
const handBill = (g, J) => { if (billScale <= 0) return; const [x, y] = J.aR[2]; K.drawBill(g, x + 30 * billScale, y - 16, .75 * billScale, -.2); };
const owned = { mans: 1, sport: 1, house: 1, plane: 1 };
function worldState(t) {
  mans.visible = owned.mans > 0; sport.visible = owned.sport > 0; house.visible = owned.house > 0; plane.visible = owned.plane > 0;
  billP.m.visible = false; giantBill.m.visible = false; puffs.forEach(p => p.visible = false);
}
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: K.ENV[env], update });
const c1 = CUT(1), c2 = CUT(2), c3 = CUT(3), c4 = CUT(4), c5 = CUT(5), c6 = CUT(6), c7 = CUT(7), c8 = CUT(8), c10 = CUT(10), c11 = CUT(11);
const tMans = T(2, 'mansión'), tCar = T(4, 'carro'), tCasa = T(4, 'casa'), tAvion = T(4, 'avión');

// A — HOOK: a giant dollar spins over the city
S(0, c1, 'world', 'day', (t, lt, p) => {
  owned.mans = 0; owned.sport = 0; owned.house = 0; owned.plane = 0; worldState(t); bring(Wd); mateo.group.visible = false;
  giantBill.m.visible = true; giantBill.m.position.set(0, 14 - easeOut(0, .5, t) * 4, 0); giantBill.m.rotation.set(0, t * 4, Math.sin(t * 3) * .1);
  E.cam(v3(0, 9, 26 - t * 2), v3(0, 10.5, 0), 50, shake(t, .45, 2, .3)); E.aimSun(v3(0, 0, 0), 60);
});
// B — he finds a dollar in the street
S(c1, c2, 'world', 'day', (t, lt, p) => {
  owned.mans = 0; owned.sport = 0; owned.house = 0; owned.plane = 0; worldState(t); bring(Wd);
  const grab = T(1, 'calle') - .1; const bend = ss(grab - .4, grab, t) * (1 - ss(grab + .3, grab + .6, t));
  mateo.set(-6 + Math.min(lt, 1.4) * 1.3, .3, 3.5, .3);
  billP.m.visible = t < grab; billP.m.position.set(-3.6, .38, 3.6); billP.m.rotation.set(-Math.PI / 2, 0, .4);
  billScale = t > grab ? 1 : 0;
  mateo.draw(lt < 1.4 ? Object.assign(E.walkPose(lt, 1.4), { face: 'smile', look: [.5, 1] }) : { face: t > grab ? 'happy' : 'awe', lean: bend * 40, armR: t > grab ? [-150, 10] : [-60 - bend * 40, 0], armL: [10, 10], look: [.6, 1], extra: handBill });
  E.cam(v3(-3.5, 1.2, 9), v3(-4.3, .9, 3.4), 40, 0); E.aimSun(v3(-4, 0, 3), 20);
});
// C — buys a water... and gets a mansion
S(c2, c3, 'world', 'day', (t, lt, p) => {
  owned.mans = t > tMans - .25 ? 1 : 0; owned.sport = 0; owned.house = 0; owned.plane = 0; worldState(t); bring(Wd);
  const pay = T(2, 'vendedor'); billScale = t < pay ? 1 : 1;
  const drop = easeIn(tMans - .25, tMans + .05, t); mans.position.set(0, (1 - drop) * 40, -24);
  vendor.group.visible = true; vendor.set(.4, .3, -5.2, .3);
  vendor.draw({ face: 'happy', facing: -1, armL: t > pay ? [100, 0] : [10, 10], armR: [-10, -10], blink: E.blinkAt(t, 1) });
  mateo.set(-1.2, .3, -3.6, .3);
  const btl = (g, J) => { handBill(g, J); if (t < pay + .3) return; const [x, y] = J.aL[2]; g.fillStyle = '#9fe0ff'; g.strokeStyle = '#111'; g.lineWidth = 6; g.fillRect(x - 12, y - 60, 24, 64); g.strokeRect(x - 12, y - 60, 24, 64); g.fillStyle = '#2f6fe0'; g.fillRect(x - 6, y - 72, 12, 12); };
  mateo.draw({ face: t > tMans ? 'shock' : 'smile', armR: [-60, -20], armL: t > pay + .3 ? [-120, 40] : [10, 10], extra: btl, mouthOpen: .8, blink: E.blinkAt(t) && t < tMans });
  const up = sss(0, 1, ss(tMans - .3, tMans + .5, t));
  E.cam(v3(-.4, lerp(1.8, 2.4, up), lerp(4.5, 14, up)), v3(-.4, lerp(1.6, 7, up), lerp(-5, -20, up)), lerp(40, 55, up), shake(t, tMans + .05, 3, .5)); E.aimSun(v3(0, 0, -10), 40);
});
// D — the bill can buy ANYTHING (sparkly orbit)
S(c3, c4, 'world', 'day', (t, lt, p) => {
  owned.mans = 1; owned.sport = 0; owned.house = 0; owned.plane = 0; worldState(t); bring(Wd);
  mateo.set(0, .3, 3, .3);
  const k = t > T(3, 'poder');
  mateo.draw({ face: k ? 'awe' : 'worried', look: [.6, -.8], armR: [-140, -20], armL: [10, 10], extra: handBill, headTilt: k ? 0 : 12, mouthOpen: .5, blink: E.blinkAt(t) });
  const a = lerp(-.6, .6, sss(0, 1, p));
  E.cam(v3(Math.sin(a) * 6, 2.4, 3 + Math.cos(a) * 6), v3(0, 2.2, 3), 44, 0); E.aimSun(v3(0, 0, 3), 20);
});
// E — car, house, private jet (quick cuts on the words)
S(c4, c5, 'world', 'sunset', (t, lt, p) => {
  owned.mans = 1; owned.sport = t > tCar - .2 ? 1 : 0; owned.house = t > tCasa - .2 ? 1 : 0; owned.plane = t > tAvion - .2 ? 1 : 0; worldState(t); bring(Wd);
  const pop = (o, t0, base = 1) => o.scale.setScalar(base * (t > t0 - .2 ? backOut(t0 - .2, t0 + .1, t) : .001));
  pop(sport, tCar); pop(house, tCasa); pop(plane, tAvion);
  let mx, mz, cp, cl;
  if (t < tCasa - .25) { mx = 18.1; mz = 4.2; cp = v3(19.2, 2.2, 13.5); cl = v3(19.2, 1.4, 2.5); }
  else if (t < tAvion - .25) { mx = 42; mz = -8; cp = v3(43, 2.8, 4); cl = v3(42, 3.4, -12); }
  else { mx = -45; mz = 3.6; cp = v3(-42, 3, 15); cl = v3(-48, 2.8, 0); }
  mateo.set(mx, .3, mz, .3); mateo.draw(Object.assign({}, E.POSES.cheer, { face: 'happy', glasses: true, extra: handBill }));
  E.cam(cp, cl, 46, -2); E.aimSun(cl, 30);
});
// F — something strange... the bill in his hand
S(c5, c6, 'world', 'sunset', (t, lt, p) => {
  owned.mans = 1; owned.sport = 1; owned.house = 1; owned.plane = 1; worldState(t); bring(Wd); billScale = 1;
  mateo.set(0, .3, 3, .3); mateo.draw({ face: 'worried', look: [.7, -.2], armR: [-95, -40], armL: [10, 10], extra: handBill });
  E.cam(v3(.4, 2.1, lerp(9, 7.2, sss(0, 1, p))), v3(.25, 1.6, 3), 38, 0); E.aimSun(v3(0, 0, 3), 20);
});
// G — every purchase makes the bill smaller
S(c6, c7, 'world', 'sunset', (t, lt, p) => {
  owned.mans = 1; owned.sport = 1; owned.house = 1; owned.plane = 1; worldState(t); bring(Wd);
  const steps = [T(6, 'compra'), T(6, 'billete'), T(6, 'pequeño')]; const n = steps.filter(x => t > x).length;
  billScale = [1, .72, .5, .3][n];
  mateo.set(0, .3, 3, .3); mateo.draw({ face: n > 1 ? 'shock' : 'worried', look: [.7, -.2], armR: [-95, -40], armL: [10, 10], extra: handBill, mouthOpen: .6 });
  E.cam(v3(.45, 2.0, 7.2), v3(.3, 1.6, 3), 38, steps.reduce((a, s) => a + shake(t, s, 1.5, .3), 0)); E.aimSun(v3(0, 0, 3), 20);
});
// H — the most expensive object on the planet
S(c7, c8, 'vault', 'dark', (t, lt, p) => {
  bring(V); billScale = .3;
  gem.position.set(0, 3.8 + Math.sin(t * 2) * .15, 0); gem.rotation.y = t * 1.2;
  mateo.set(-1.0, 0, 4.2, 0); mateo.draw({ face: 'awe', look: [.8, -.6], armR: [-95, -40], extra: handBill, mouthOpen: .5, blink: E.blinkAt(t) });
  const pe = sss(0, 1, p);
  E.cam(lv([-.4, 1.4, 13], [-.3, 2.6, 10], pe), v3(-.3, 2.8, 0), 46, 0); E.aimSun(v3(0, 0, 0), 15);
});
// I — the seller's warning: "this is your last purchase"
S(c8, c10, 'vault', 'dark', (t, lt, p) => {
  bring(V); billScale = .3;
  gem.position.set(0, 3.8 + Math.sin(t * 2) * .15, 0); gem.rotation.y = t * 1.2;
  boss.group.visible = true; boss.set(1.3, 0, 3.5, 0); boss.draw({ face: t > T(9, 'última') ? 'angry' : 'neutral', facing: -1, armL: [100, -20], armR: [-10, -10], look: [-1, 0], blink: E.blinkAt(t, 2) });
  mateo.set(-1.3, 0, 3.5, 0); mateo.draw({ face: t > T(9, 'última') ? 'scared' : 'worried', look: [1, 0], armR: [-95, -40], extra: handBill });
  const pe = sss(0, 1, ss(T(9, 'esta') - .2, T(9, 'compra'), t));
  E.cam(lv([0, 2.2, 11], [1.0, 2.3, 8.5], pe), lv([0, 2, 3.5], [1.1, 2.1, 3.5], pe), lerp(44, 36, pe), 0); E.aimSun(v3(0, 0, 3), 15);
});
// J — he hands over the dollar
S(c10, c11, 'vault', 'dark', (t, lt, p) => {
  bring(V); const give = clamp((t - c10) / 1.2); billScale = .3 * (1 - ss(.7, 1, give));
  gem.position.set(0, 3.8, 0); gem.rotation.y = t * .3;
  boss.group.visible = true; boss.set(1.2, 0, 3, 0); boss.draw({ face: 'cool', facing: -1, armL: [80, 0], look: [-1, .3] });
  mateo.set(-.6, 0, 3, 0); mateo.draw({ face: 'worried', armR: [-80, -10], extra: handBill, look: [1, .5] });
  E.cam(v3(.3, 2, 8.5 - lt * .5), v3(.3, 1.9, 3), 36, 0); E.aimSun(v3(0, 0, 3), 15);
});
// K — and everything he bought disappears
S(c11, END, 'world', 'sunset', (t, lt, p) => {
  const tm = T(11, 'desaparece'), tt = T(11, 'todo'), tc = T(11, 'comprado');
  owned.plane = t < tm ? 1 : 0; owned.sport = t < tt ? 1 : 0; owned.house = t < tt + .2 ? 1 : 0; owned.mans = t < tc ? 1 : 0; worldState(t); bring(Wd); billScale = 0;
  [sport, house, plane, mans].forEach(o => o.scale.setScalar(1)); mans.position.set(0, 0, -24);
  puff(v3(-45, 3, 0), t, tm, 6); if (t > tt - .05) puff(v3(20, 1.5, 2.2), t, tt, 3); if (t > tc - .05) puff(v3(0, 5, -24), t, tc, 10);
  const capGone = t > tc + .8;
  mateo.o.hat = capGone ? null : 'cap';
  mateo.set(0, .3, 4, .3); mateo.draw({ face: capGone ? 'sad' : 'shock', mouthOpen: 1, armL: capGone ? [10, 10] : [150, 30], armR: capGone ? [-160, -40] : [-150, -30], look: capGone ? [0, -1] : [0, 0] });
  const pe = sss(0, 1, ss(c11, tc + .6, t));
  E.cam(lv([2, 4, 26], [1, 2.2, 10], pe), lv([-6, 4, -8], [0, 1.6, 4], pe), lerp(58, 40, pe), 0); E.aimSun(v3(0, 0, 0), 60);
});

const video = {
  duration: END, sets, shots, words: WD.filter(w => w.seg !== 0), subY: 1380,
  overlay(t, shot) {
    if (t < c1) { const o = 1 - ss(c1 - .25, c1, t); E.bigText('EL DÓLAR', W / 2, 330, 150, { scale: backOut(0, .25, t), alpha: o }); E.bigText('INFINITO ∞', W / 2, 500, 140, { scale: backOut(.35, .6, t), alpha: o, color: '#5dff7a', rot: -.04 }); E.flash(.8 - t * 4); }
    if (shot.a === c1 && t > T(1, 'calle') - .1) E.bigText('¡$1!', W / 2 + 160, 600, 130, { scale: backOut(T(1, 'calle') - .1, T(1, 'calle') + .1, t), color: '#5dff7a', rot: .1 });
    if (shot.a === c2) { if (t < tMans) E.bigText('AGUA: $1', W / 2, 560, 90, { scale: backOut(c2 + .3, c2 + .5, t), color: '#9fe0ff' }); else E.bigText('¡¿Y UNA MANSIÓN?!', W / 2, 560, 92, { scale: backOut(tMans, tMans + .2, t), color: '#ffd23f', rot: -.05 }); }
    if (shot.a === c3) { E.srand(4); for (let i = 0; i < 26; i++) { const a = i / 26 * 7 + t * 1.5, r = 260 + (i % 3) * 70; const x = W / 2 + Math.cos(a) * r, y = 820 + Math.sin(a) * r * .8; ctx.fillStyle = i % 2 ? '#ffe14a' : '#ffffff'; ctx.globalAlpha = .5 + .5 * Math.sin(t * 8 + i); ctx.beginPath(); ctx.arc(x, y, 7 + (i % 3) * 3, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; if (t > T(3, 'cualquier')) E.bigText('¡CUALQUIER COSA!', W / 2, 480, 96, { scale: backOut(T(3, 'cualquier'), T(3, 'cualquier') + .2, t), color: '#5dff7a' }); if (t < T(3, 'descubre')) E.bigText('?', W / 2 + 150, 560, 160, { scale: backOut(c3, c3 + .2, t) }); }
    if (shot.a === c4) { for (const [tk, lab] of [[tCar, '¡CARRO!'], [tCasa, '¡CASA!'], [tAvion, '¡AVIÓN!']]) if (t > tk && t < tk + .9) E.bigText(lab, W / 2, 520, 130, { scale: backOut(tk, tk + .2, t), color: '#ffd23f', rot: -.06 }); }
    if (shot.a === c6) { const steps = [T(6, 'compra'), T(6, 'billete'), T(6, 'pequeño')]; steps.forEach((s, i) => { if (t > s && t < s + .7) E.bigText(['-25%', '-50%', '-70%'][i], W / 2 + 180, 600 - i * 40, 110, { color: '#ff3f3f', scale: backOut(s, s + .15, t) }); }); }
    if (shot.a === c7) { E.bigText('$ ∞', W / 2, 420, 120, { color: '#7ff0ff', alpha: ss(c7 + .5, c7 + .9, t), glow: '#40c8ff' }); }
    if (shot.a === c8 && t > T(9, 'esta') - .1) { const a = backOut(T(9, 'esta') - .1, T(9, 'esta') + .15, t); ctx.save(); ctx.translate(W / 2 + 60, 470); ctx.scale(a, a); E.roundRect(-360, -90, 720, 180, 50); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#111'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(120, 85); ctx.lineTo(170, 160); ctx.lineTo(60, 88); ctx.fill(); ctx.fillStyle = '#111'; ctx.font = '900 54px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ÚLTIMA COMPRA', 0, 4); ctx.restore(); }
    if (shot.a === c10 && t > c10 + 1.1 && t < c10 + 1.4) E.flash(.8 - (t - c10 - 1.1) * 2.6);
    if (shot.a === c11) { for (const s of [T(11, 'desaparece'), T(11, 'todo'), T(11, 'comprado')]) if (t > s && t < s + .6) E.bigText('¡POOF!', W / 2 + (s % 2 > 1 ? 150 : -150), 520, 110, { scale: backOut(s, s + .15, t), color: '#fff', rot: .1 }); if (t > T(11, 'comprado') + .8) E.bigText('...y la gorra también', W / 2, 520, 64, { color: '#ffd23f', scale: backOut(T(11, 'comprado') + .8, T(11, 'comprado') + 1, t) }); }
    E.vignette(shot.set === 'vault' ? .55 : .3);
    if (t > END - .4) E.flash((t - (END - .4)) / .4, '0,0,0');
  },
};
E.run(video);
