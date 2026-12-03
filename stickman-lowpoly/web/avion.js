// EL AVIÓN QUE NUNCA APARECIÓ — MH370. Cartoon 3D, respectful tone (no crash shown): night flight that fades from the sky,
// the investigator's board, boarding pass, radar, the ocean search, a fragment on a beach, the unanswered question.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
const { WD, T, CUT, SEG, END } = await K.timing('avion');

// ---------- OCEAN (night flight / day search) ----------
const OC = new THREE.Group();
const water = TK.sea(900, '#1c5f9a'); OC.add(water);
const plane = TK.airliner('#2a4aa0'); plane.scale.setScalar(1); OC.add(plane);
const planeMats = []; plane.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; planeMats.push(o.material); } });
const setPlaneAlpha = (a) => planeMats.forEach(m => { m.opacity = a; m.depthWrite = a > .95; });
const moon = new THREE.Mesh(new THREE.SphereGeometry(18, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff4d0', toneMapped: false, fog: false })); moon.position.set(-120, 140, -500); OC.add(moon);
const clouds = []; for (let i = 0; i < 14; i++) { E.srand(i * 7 + 1); const c = TK.cloud(E.rr(3, 6), i, true); c.position.set(E.rr(-80, 80), E.rr(14, 26), E.rr(-200, 60)); OC.add(c); clouds.push(c); }
// search ship + search plane
const ship = new THREE.Group(); OC.add(ship);
{ const hull = L.rbox(4, 1.6, 13, .4, '#e04a3a', 'metal', { scale: .5 }); hull.position.y = .5; ship.add(hull);
  const deck = L.rbox(3.8, .2, 12.6, .05, '#f4f4f4', 'metal'); deck.position.y = 1.35; ship.add(deck);
  const cab = L.rbox(3, 2.2, 3.6, .25, '#f6f6f6', 'plaster'); cab.position.set(0, 2.5, -2.5); ship.add(cab);
  const wins = L.pbox(3.02, .5, 3.62, '#2a3550', 'metal', { rough: .2 }); wins.position.set(0, 3.0, -2.5); ship.add(wins);
  const mast = L.pmesh(new THREE.CylinderGeometry(.08, .1, 3, 8), L.paint('#d8d8d8', 'metal')); mast.position.set(0, 5, -2.5); ship.add(mast);
  const radar = L.pbox(1.4, .15, .3, '#d8d8d8', 'metal'); radar.position.set(0, 6.3, -2.5); ship.add(radar); ship.userData.radar = radar; }
const plane2 = TK.airliner('#e0a020'); plane2.scale.setScalar(.6); OC.add(plane2);

// ---------- BEACH ----------
const BE = new THREE.Group();
const bsea = TK.sea(600, '#2a9ad0'); bsea.position.set(0, -.15, -120); BE.add(bsea);
BE.add(Object.assign(L.terrain(400, 120, '#f0d79a', .4, 'sand', { scale: .4 }), {}));
const foam = L.pmesh(new THREE.PlaneGeometry(400, 1.2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .7 }), false); foam.rotation.x = -Math.PI / 2; foam.position.set(0, .12, -10); BE.add(foam);
for (let i = 0; i < 6; i++) { const p = TK.palm(1.2, i); p.position.set(-14 + i * 6, 0, 10 + (i % 2) * 4); BE.add(p); }
const frag = new THREE.Group(); frag.position.set(.6, .15, -2.5); frag.rotation.set(-.08, .5, .06); BE.add(frag);
{ const sh = new THREE.Shape(); sh.moveTo(-1.3, -.4); sh.lineTo(1.3, -.55); sh.lineTo(1.1, .5); sh.lineTo(-1.2, .45); sh.closePath();
  const f = L.pmesh(new THREE.ExtrudeGeometry(sh, { depth: .18, bevelEnabled: true, bevelSize: .05, bevelThickness: .05 }), L.paint('#eceff3', 'metal', { rough: .5, scale: .6 })); f.rotation.x = -Math.PI / 2; frag.add(f);
  for (let i = 0; i < 18; i++) { E.srand(i + 40); const b = L.pmesh(new THREE.SphereGeometry(E.rr(.04, .08), 8, 6), L.paint('#c8c0a8', 'grain')); b.position.set(E.rr(-1.1, 1.1), .25, E.rr(-.4, .4)); frag.add(b); } }

// ---------- OFFICE (investigator's board) ----------
const R = TK.room({ wall: '#c9c2b4', floor: '#7a5a42', lampI: 5 }); const OF = R.G; R.bed.visible = false; R.win.visible = false;
const cork = TK.board(900, 600, 4.2, null); cork.position.set(.2, 2.6, -2.86); OF.add(cork);
function drawCork(t, strings) {
  const { g, t: tx } = cork.userData; g.fillStyle = '#c8955a'; g.fillRect(0, 0, 900, 600); E.srand(5); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(90,50,20,${E.rr(.1, .3)})`; g.fillRect(E.rr(0, 900), E.rr(0, 600), 3, 3); }
  g.lineWidth = 22; g.strokeStyle = '#6b4428'; g.strokeRect(11, 11, 878, 578);
  const notes = [[150, 140, '#fffaf0', 'RADAR'], [450, 110, '#fff6a0', 'MH370'], [740, 160, '#fffaf0', 'MAPA'], [220, 400, '#fff6a0', '2014'], [520, 380, '#fffaf0', '¿?'], [760, 430, '#fff6a0', 'OCÉANO']];
  g.strokeStyle = '#d8231a'; g.lineWidth = 6; const ord = [1, 0, 3, 4, 2, 5, 1, 4]; g.beginPath();
  for (let i = 0; i < Math.min(ord.length, strings); i++) { const [x, y] = notes[ord[i]]; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  notes.forEach(([x, y, c, s], i) => { g.save(); g.translate(x, y); g.rotate((i % 3 - 1) * .06); g.fillStyle = c; g.fillRect(-90, -60, 180, 120); g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(-90, -60, 180, 120); TK.text(g, s, 0, 6, 40, INK); g.fillStyle = '#d8231a'; g.beginPath(); g.arc(0, -50, 10, 0, 7); g.fill(); g.restore(); });
  tx.needsUpdate = true;
}

// ---------- cast ----------
const inv = new Toon({ shirt: '#8a96a8', pants: '#3a3138', collar: '#ffffff', tie: '#d8323c', glasses: true, hair: { color: '#2a2024', style: 'side' }, seed: 3 });
const sailor = new Toon({ shirt: '#ff8a1a', pants: '#2e3c64', hat: 'beanie', hatColor: '#1e2a5a', seed: 6 });
const walker = new Toon({ shirt: '#3fb3a0', pants: '#c8a070', hat: 'cap', hatColor: '#f2c230', seed: 9 });
const cast = [inv, sailor, walker];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const binoc = (g, J) => { const [x, y] = J.arms[1][2]; g.fillStyle = '#2a2a30'; for (const dx of [-14, 14]) { g.beginPath(); g.roundRect(x + dx - 12, y - 40, 24, 40, 6); g.fill(); } };

const ENV = {
  night: { skyTop: '#040818', skyBot: '#1a2a5a', fog: ['#101a3a', 60, 420], hemiSky: '#6a80c0', hemiGround: '#101828', hemiI: .9, sunI: 1.0, sunColor: '#a8bcff', sunDir: [-.5, .8, -.6], stars: true, exposure: 1.1, tint: '#c0ccf0' },
  day: { skyTop: '#3a8ee6', skyBot: '#d8ecff', fog: ['#c8e0f0', 80, 520], hemiSky: '#cfe4ff', hemiGround: '#3a6a8a', hemiI: 1.2, sunI: 2.8, sunColor: '#fff0d4', sunDir: [-.6, 1, .8], exposure: 1.0, tint: '#fff6ea' },
  room: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe8d0', hemiGround: '#5a4a40', hemiI: 1.1, sunI: 1.2, sunColor: '#ffe8c8', sunDir: [.4, .9, .9], exposure: 1.0, tint: '#fff0e0' },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update });
let lens = {}, fx = () => {};
const fly = (t, z0 = 0, sp = 14, y = 18) => { plane.position.set(0, y + Math.sin(t * .8) * .3, z0 + t * sp); plane.rotation.set(0, 0, Math.sin(t * .6) * .05); plane.userData.blink.visible = Math.floor(t * 2) % 2 === 0; };
const world = (o = {}) => { plane.visible = !!o.plane; ship.visible = !!o.ship; plane2.visible = !!o.plane2; clouds.forEach(c => c.visible = o.clouds !== false); moon.visible = !!o.moon; };

// A — HOOK: a night flight that flickers and vanishes
const A2 = CUT(1), tGone = 1.25;
S(0, A2, 'OC', 'night', (t, lt) => {
  only(OC); world({ plane: true, moon: true }); water.userData.wave(t * .5, .6); fly(t);
  const g = ss(tGone, tGone + .4, t); setPlaneAlpha(1 - g); plane.visible = g < 1 && !(t > tGone && t < tGone + .4 && Math.floor(t * 30) % 3 === 0);
  E.cam(v3(9, 21, plane.position.z - 16), v3(0, 18, plane.position.z + 2), 44, -4);
  lens = { focus: 20, blur: 0, inkFar: 300 };
  fx = (t) => { TK.title(t, ['EL AVIÓN QUE', 'NUNCA APARECIÓ'], A2, ['#ffffff', '#7fb4ff'], 300, 112); if (t > tGone && t < tGone + .3) E.glitch(t, .9); if (t < .2) E.flash(1 - t * 5); };
});
// B1 — "Un avión desaparece": the plane fades from the night sky
const tDes = T(1, 'desaparece'), tMas = T(1, 'más'), B2 = CUT(2);
S(A2, tMas - .1, 'OC', 'night', (t, lt) => {
  only(OC); world({ plane: true, moon: true }); water.userData.wave(t * .5, .6); fly(t, -40);
  const g = ss(tDes, tDes + .6, t); setPlaneAlpha(1 - g); plane.visible = g < 1;
  E.cam(v3(-14, 16, plane.position.z + 10), v3(0, 18, plane.position.z - 2), 40, 3);
  lens = { focus: 20, blur: 0, inkFar: 300 };
  fx = (t) => { if (t > tDes && t < tDes + .25) E.glitch(t, .6); };
});
// B2 — "...más de diez años después, todavía hay personas buscando respuestas": the investigator's board
S(tMas - .1, B2, 'OF', 'room', (t, lt) => {
  only(OF, inv); drawCork(t, Math.floor(ss(tMas, B2, t) * 8));
  inv.set(-.8, 0, -.6); inv.draw({ face: t > T(1, 'buscando') ? 'think' : 'worried', facing: 1, look: [.8, -.5], armL: [150, 60], armR: [-12, -20], blink: E.blinkAt(t, 2) });
  const k = easeOut(0, 2, lt);
  E.cam(v3(lerp(-1.6, -1.2, k), 1.7, lerp(6.4, 5.4, k)), v3(-.3, 1.65, -1.5), 44, 0);
  lens = { focus: 5.6, blur: 7 };
  fx = (t) => { TK.counterYear(Math.round(lerp(2014, 2025, ss(tMas, T(1, 'después') + .3, t))), W / 2, 330, ss(tMas - .1, tMas + .15, t)); };
});
// C — boarding pass + the plane climbing into the night
const C3 = CUT(3), tMH = T(2, 'MH370'), t8 = T(2, '8'), t239 = T(2, '239');
S(B2, C3, 'OC', 'night', (t, lt) => {
  only(OC); world({ plane: true, moon: true }); setPlaneAlpha(1); water.userData.wave(t * .5, .6);
  const k = lt; plane.position.set(0, 6 + k * 2.2, k * 12); plane.rotation.set(-.18, 0, 0); plane.userData.blink.visible = Math.floor(t * 2) % 2 === 0;
  E.cam(v3(16, 4 + k * 1.5, plane.position.z - 4), v3(0, plane.position.y + 1, plane.position.z + 2), 44, 0);
  lens = { focus: 18, blur: 0, inkFar: 300 };
  fx = (t) => {
    const s = backOut(tMH - .1, tMH + .2, t); if (s > 0) { ctx.save(); ctx.translate(W / 2, 470); ctx.scale(s, s); ctx.rotate(-.04);
      E.roundRect(-430, -190, 860, 380, 34); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = '#2a4aa0'; E.roundRect(-430, -190, 860, 90, 34); ctx.fill(); TK.text(ctx, 'TARJETA DE EMBARQUE', 0, -144, 44, '#fff');
      TK.text(ctx, 'MH370', -230, -30, 96, '#2a4aa0'); TK.text(ctx, 'KUL → PEK', 200, -30, 64, INK);
      if (t > t8) TK.text(ctx, '08 MAR 2014', -200, 100, 58, '#e0402c');
      if (t > t239) TK.text(ctx, '239 a bordo', 200, 100, 58, INK); ctx.restore(); }
  };
});
// D1 — "Los radares perdieron su rastro": radar sweep, the blip disappears
const tCom = T(3, 'comenzó'), tRas = T(3, 'rastro'), D2 = CUT(4);
S(C3, tCom - .1, 'OC', 'night', (t, lt) => {
  only(OC); world({ moon: true }); water.userData.wave(t * .5, .6);
  E.cam(v3(0, 20, 30), v3(0, 14, -40), 44, 0);
  lens = { focus: 30, blur: 8 };
  fx = (t) => { TK.radar(W / 2, 760, 400, t, t < tRas); if (t > tRas) TK.sticker('SIN SEÑAL', W / 2, 330, 110, '#ff5a5a', tRas, t, -.05); };
});
// D2 — "...comenzó una de las búsquedas más grandes de la historia de la aviación": ships and planes over the ocean
S(tCom - .1, D2, 'OC', 'day', (t, lt) => {
  only(OC, sailor); world({ ship: true, plane2: true }); water.userData.wave(t);
  ship.position.set(0, Math.sin(t * 1.3) * .15, 0); ship.rotation.set(Math.sin(t) * .02, .2, Math.sin(t * 1.2) * .03); ship.userData.radar.rotation.y = t * 3;
  plane2.position.set(lerp(-60, 50, ss(tCom, D2 + 1, t)), 16, -20); plane2.rotation.y = Math.PI / 2;
  sailor.set(.6, 1.45 + ship.position.y, 3.5); sailor.draw({ face: 'think', facing: -1, armL: [150, 40], armR: [-12, -20], extra: binoc, blink: E.blinkAt(t, 3) });
  const k = sss(0, D2 - tCom, lt);
  E.cam(v3(lerp(9, 5, k), lerp(5, 3.5, k), lerp(16, 10, k)), v3(.4, lerp(3.5, 3.0, k), 2), 44, 0);
  lens = { focus: lerp(17, 10, k), blur: lerp(0, 5, k), inkFar: 300 };
  fx = (t) => { TK.sticker('BÚSQUEDA', W / 2, 330, 120, '#ffd23f', tCom + .2, t, -.04); };
});
// E1 — "Se encontraron fragmentos que fueron relacionados con el avión": a beach walker finds a piece
const tPer = T(4, 'pero'), E2 = CUT(5), tFrag = T(4, 'fragmentos');
S(D2, tPer - .1, 'BE', 'day', (t, lt) => {
  only(BE, walker); bsea.userData.wave(t, .4); foam.material.opacity = .5 + .3 * Math.sin(t * 2);
  const stop = tFrag - .2, x = t < stop ? -3 + (t - D2) * 1.2 : -3 + (stop - D2) * 1.2;
  walker.set(x, 0, -1.6);
  if (t < stop) walker.draw(Object.assign(E.walkPose(t, 1.1), { face: 'content', facing: 1, blink: E.blinkAt(t) }));
  else walker.draw({ face: 'shock', facing: 1, look: [1, 1], armL: [150, 20], armR: [-40, -60], squash: shake(t, stop, .06, .3) });
  E.cam(v3(x + 1.6, 2.1, 4.4), v3(x + 1, .9, -2), 42, 0);
  lens = { focus: 5, blur: 8 };
  fx = (t) => { if (t > stop) TK.sticker('!', W / 2 + 230, 560, 170, '#ffd23f', stop, t, .1); };
});
// E2 — "...pero nunca se ha localizado su ubicación principal": huge ocean map, a question mark over the search zone
S(tPer - .1, E2, 'OC', 'day', (t, lt) => {
  only(OC); world({ ship: true }); water.userData.wave(t); ship.position.set(0, 0, 0);
  E.cam(v3(0, 60 - lt * 2, 40), v3(0, 0, -10), 44, 0);
  lens = { focus: 60, blur: 6 };
  fx = (t) => { TK.oceanMap(t, tPer - .1, W / 2, 620); };
});
// F — "Y la pregunta sigue siendo la misma:" the investigator at his board
const F2 = CUT(6);
S(E2, F2, 'OF', 'room', (t, lt) => {
  only(OF, inv); drawCork(t, 8);
  inv.set(0, 0, -.2); inv.draw({ face: 'think', facing: -1, look: [-.6, -.8], armL: [150, 60], armR: [-12, -20], headTilt: 5, blink: E.blinkAt(t, 4) });
  E.cam(v3(.4, 1.6, 3.8 - lt * .3), v3(.1, 1.3, -.6), 42, 0);
  lens = { focus: 3.8, blur: 11 };
  fx = () => {};
});
// G — "¿Qué ocurrió realmente con el MH370?" moonlit ocean, a ghost plane far away
S(F2, END, 'OC', 'night', (t, lt) => {
  only(OC); world({ plane: true, moon: true }); water.userData.wave(t * .5, .6);
  plane.position.set(-10 + lt * 6, 24, -120); plane.rotation.set(0, Math.PI / 2, 0); setPlaneAlpha(.55 * (1 - ss(END - 1.4, END - .5, t))); plane.userData.blink.visible = Math.floor(t * 2) % 2 === 0;
  E.cam(v3(0, 4, 30 - lt * .8), v3(0, 14, -100), 44, 0);
  lens = { focus: 100, blur: 0, inkFar: 300 };
  fx = (t) => { TK.sticker('MH370', W / 2, 340, 130, '#ffffff', F2 + .1, t, -.04); TK.sticker('?', W / 2, 560, 240, '#7fb4ff', T(6, 'MH370'), t, .08); };
});

E.run({
  duration: END, sets: { OC, BE, OF }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, 0), shot.set === 'OC' ? 60 : 16); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.3); if (t > END - .35) E.flash((t - (END - .35)) / .35, '0,0,0'); },
  caption: (t) => L.drawWord(WD, t, 1215),
});
