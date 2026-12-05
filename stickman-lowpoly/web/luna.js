// ¿QUÉ PASARÍA SI LA LUNA DESAPARECIERA ESTA NOCHE? — cartoon 3D, voz Álvaro, ~48 s.
// Espacio (Tierra pintada + Luna con cráteres que estalla), calle de noche sin Luna, playa con la marea que
// cambia y tortugas recién nacidas desorientadas, diagrama de las mareas y del eje inclinado que se tambalea.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as SPK from './space.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.26, contrast: .38, split: 1, grain: .06, ca: 2.2 });
const { T, CUT, SEG, END, WD } = await K.timing('luna');

// =============== SPACE ===============
const SP = new THREE.Group();
const tilt = new THREE.Group(); SP.add(tilt);
const earth = SPK.makeEarth(6); tilt.add(earth.G);
const axis = new THREE.Group(); tilt.add(axis);
{ const rod = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 17, 16), new THREE.MeshBasicMaterial({ color: '#ff5a3a', toneMapped: false })); axis.add(rod);
  for (const s of [-1, 1]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(.28, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); cap.position.y = s * 8.5; axis.add(cap); } }
const moon = SPK.makeMoon(1.7); SP.add(moon);
const bulge = new THREE.Mesh(new THREE.SphereGeometry(6.25, 64, 48), new THREE.MeshBasicMaterial({ color: '#5ac8ff', transparent: true, opacity: .35, depthWrite: false, toneMapped: false })); SP.add(bulge);
const ring = SPK.orbit(18, '#cfd8ff', .07); SP.add(ring);
const shards = []; { const m = new THREE.MeshStandardMaterial({ color: '#b9b6b0', roughness: 1 }); E.srand(8); for (let i = 0; i < 26; i++) { const s = new THREE.Mesh(new THREE.DodecahedronGeometry(E.rr(.15, .45), 1), m); s.userData.v = v3(E.rr(-1, 1), E.rr(-1, 1), E.rr(-1, 1)).normalize().multiplyScalar(E.rr(3, 9)); SP.add(s); shards.push(s); } }
function spaceReset() { tilt.rotation.set(0, 0, 0); earth.G.rotation.set(.3, 0, 0); axis.visible = false; moon.visible = true; moon.scale.setScalar(1); bulge.visible = false; ring.visible = false; shards.forEach(s => s.visible = false); earth.paint({}); earth.glow(1, '#5ab4ff'); }

// =============== CITY at night (no moon) ===============
const CY = TK.city({ seed: 9, tall: 26, lit: true }); const CITY = CY.G;

// =============== BEACH at night ===============
const BE = new THREE.Group();
const sand = L.pmesh(new THREE.PlaneGeometry(200, 60, 1, 1), L.paint('#d8c08a', 'sand', { scale: .5 }), false); sand.rotation.x = -Math.PI / 2 - .06; sand.position.set(0, .48, 12); BE.add(sand);
const sea = TK.sea(400, '#1f5a9a'); sea.position.set(0, -.3, -140); BE.add(sea);
for (const [x, z, s] of [[-7, 10, 1.1], [8, 12, 1.2], [-13, 16, 1], [14, 18, 1.3]]) { const p = TK.palm(s, x + z); p.position.set(x, .06 * z - .24, z); BE.add(p); }
for (const [x, z] of [[-3, 6], [4.5, 8], [10, 4]]) { const r = L.pmesh(new THREE.SphereGeometry(.7, 24, 16), L.paint('#6a6a70', 'rockStrata', { scale: .5 })); r.scale.set(1.3, .6, 1); r.position.set(x, .06 * z - .1, z); BE.add(r); }
const hotel = new THREE.Group(); hotel.position.set(0, 0, 40); BE.add(hotel);
for (let i = 0; i < 5; i++) { const t = TK.tower(7, 8 + i * 2, 6, ['#f2b48a', '#9fd4b0', '#f4dca8', '#8fc0e0', '#e9806a'][i], { lit: true, seed: i + 3 }); t.position.set(-16 + i * 8, 0, 0); hotel.add(t); }
const boat = new THREE.Group(); BE.add(boat);
{ const hull = L.rbox(3, .7, 1.2, .2, '#e8453c', 'wood'); hull.position.y = .35; boat.add(hull); const cab = L.rbox(1.2, .8, .9, .1, '#f4f0e6', 'plaster'); cab.position.set(-.3, 1.1, 0); boat.add(cab); const mast = L.pbox(.08, 2.4, .08, '#5a3a22', 'wood'); mast.position.set(.6, 1.9, 0); boat.add(mast); }
// baby turtles
const turtles = []; { const shellM = L.paint('#3f7a3c', 'grain'), skinM = L.paint('#7ab05a', 'grain'); E.srand(14);
  for (let i = 0; i < 9; i++) { const g = new THREE.Group(); const sh = L.pmesh(new THREE.SphereGeometry(.22, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), shellM); sh.scale.set(1, .6, 1.25); g.add(sh);
    const hd = L.pmesh(new THREE.SphereGeometry(.08, 12, 8), skinM); hd.position.set(0, .05, .3); g.add(hd);
    for (const [x, z] of [[-.2, .14], [.2, .14], [-.16, -.18], [.16, -.18]]) { const f = L.pmesh(new THREE.SphereGeometry(.07, 10, 6), skinM); f.scale.set(1.6, .3, .7); f.position.set(x, .02, z); g.add(f); }
    g.scale.setScalar(1.4); g.userData = { x: E.rr(-2.4, 2.4), z: E.rr(4, 7.5), seed: E.rr(0, 6) }; BE.add(g); turtles.push(g); } }

// =============== cast ===============
const hero = new Toon({ shirt: '#6a5fc4', pants: '#2e3c64', hair: { color: '#3a2418', style: 'spiky' }, pattern: 'stripes', patternColor: '#a8a0f0', seed: 6 });
const sci = new Toon({ shirt: '#f4f4f4', pants: '#3a4a6a', collar: '#9fd8ff', glasses: true, hair: { color: '#8a3a1e', style: 'bun' }, seed: 11 });
const fisher = new Toon({ shirt: '#f2c230', pants: '#2a3a5a', hat: 'beanie', hatColor: '#e8453c', beard: '#5a3a24', hair: { color: '#5a3a24', style: 'side' }, seed: 16, build: 'stout' });
const cast = [hero, sci, fisher];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;

// =============== environments ===============
const beachLt = new THREE.PointLight('#c8d4ff', 30, 30, 1.2); beachLt.position.set(0, 8, 10); BE.add(beachLt);
const ENV = {
  space: { skyTop: '#02030a', skyBot: '#050714', stars: true, fog: null, hemiSky: '#6a80c0', hemiGround: '#101020', hemiI: .45, sunI: 2.6, sunColor: '#fff0d8', sunDir: [-1, .3, .6], exposure: 1.0, tint: '#ffffff' },
  night: { skyTop: '#040820', skyBot: '#18204a', fog: ['#10163a', 40, 260], hemiSky: '#6070b0', hemiGround: '#20202a', hemiI: .8, sunI: .5, sunColor: '#90a8ff', sunDir: [.3, .9, .6], stars: true, exposure: 1.1, tint: '#b8c4ee' },
  beach: { skyTop: '#06103a', skyBot: '#3a4a8a', fog: ['#1a2450', 60, 320], hemiSky: '#a0b0f0', hemiGround: '#5a5040', hemiI: 1.5, sunI: 1.1, sunColor: '#b8c8ff', sunDir: [.2, .8, -.6], stars: true, exposure: 1.2, tint: '#dce2ff' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const SUNC = { SP: v3(0, 0, 0), CITY: v3(0, 0, 2), BE: v3(0, 0, 6) };
function skyMoon(x, y, r, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; const gr = ctx.createRadialGradient(x, y, r * .5, x, y, r * 3); gr.addColorStop(0, 'rgba(220,230,255,.5)'); gr.addColorStop(1, 'rgba(200,210,255,0)'); ctx.fillStyle = gr; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = '#f2f0e6'; ctx.fill(); ctx.fillStyle = 'rgba(150,150,160,.5)'; for (const [dx, dy, rr] of [[-.3, -.2, .22], [.25, .1, .16], [-.05, .4, .12]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, rr * r, 0, 7); ctx.fill(); } ctx.restore(); }
function emptySpot(x, y, r, t, t0) { if (t < t0) return; ctx.save(); ctx.globalAlpha = ss(t0, t0 + .2, t); ctx.setLineDash([22, 16]); ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore(); TK.sticker('?', x, y, 110, '#ffd23f', t0 + .1, t, .08); }
function badge(n, x, y, t0, t) { if (t < t0) return; const k = backOut(t0, t0 + .25, t); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 70, 0, 7); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); E.bigText(n, x, y + 4, 90 * k, { color: INK, stroke: '#fff', strokeW: 10, shadow: false }); }
function angleArc(cx, cy, r, ang, label, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff'; ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.moveTo(cx, cy - r * 1.3); ctx.lineTo(cx, cy + r * 1.3); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + ang, ang < 0); ctx.stroke(); ctx.restore(); E.bigText(label, cx + Math.sin(ang / 2) * r * 1.5 + (ang >= 0 ? 60 : -60), cy - Math.cos(ang / 2) * r * 1.3, 84, { color: '#ffd23f', alpha: a }); }

// ===================== SHOTS =====================
// 0 — HOOK "¿Qué pasaría si la Luna desapareciera esta noche?" the Moon fills the frame, Earth behind… it shatters
const C1 = CUT(1), tDes0 = T(0, 'desapareciera');
S(0, C1, 'SP', 'space', (t, lt) => {
  only(SP); spaceReset(); earth.lights(.8); earth.G.rotation.y = 2 + t * .04; earth.clouds.rotation.y = t * .03; moon.position.set(.4, -2.3, 25.5); moon.rotation.y = t * .1;
  const kb = t > tDes0 + .1; moon.visible = !kb; shards.forEach(s => { s.visible = kb && t < tDes0 + 1.6; s.position.copy(moon.position).addScaledVector(s.userData.v, (t - tDes0 - .1) * .9); s.rotation.set(t * 2, t * 3, 0); });
  E.cam(v3(lerp(-1.5, -.5, easeOut(0, C1, lt)), .5, lerp(33, 31, easeOut(0, C1, lt))), v3(.3, -.6, 12), 40, lerp(-6, -1, easeOut(0, 2, lt)) + shake(t, tDes0 + .1, .7, .5));
  lens = { focus: 30, blur: 0, inkFar: 600 };
  fx = (t) => { TK.title(t, ['¿Y SI LA LUNA', 'DESAPARECIERA', 'ESTA NOCHE?'], C1 - .05, ['#ffffff', '#cfd8ff', '#ffd23f'], 260, 98); E.flash(t > tDes0 + .1 ? .8 * Math.exp(-(t - tDes0 - .1) * 7) : 0, '220,230,255'); };
});
// 1 — "Esta noche miras al cielo... pero hay algo que falta." night street, he looks up at a sky with no Moon
const C2 = CUT(2), tFal = T(1, 'falta');
S(C1, C2, 'CITY', 'night', (t, lt) => {
  only(CITY, hero);
  hero.set(0, 0, 2.5); hero.draw({ face: t > tFal ? 'worried' : 'content', facing: -1, look: [-.4, -1], headTilt: -10, armL: [150, 60], blink: bl(t, 1) });
  E.cam(v3(lerp(1.2, .3, easeOut(0, C2 - C1, lt)), .7, 6.6), v3(-.4, 3.4, -2), 44, lerp(4, 1, easeOut(0, 2, lt))); lens = { focus: 4.2, blur: 6 };
  fx = (t) => emptySpot(300, 330, 75, t, tFal - .05);
});
// 2 — "La Luna ha desaparecido." breaking news on his phone, he panics
const C3 = CUT(3), tDesp = T(2, 'desaparecido');
S(C2, C3, 'CITY', 'night', (t, lt) => {
  only(CITY, hero); const ph = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y - 24); g.fillStyle = '#16141c'; g.beginPath(); g.roundRect(-20, -38, 40, 70, 9); g.fill(); g.fillStyle = '#8fd8ff'; g.beginPath(); g.roundRect(-15, -32, 30, 56, 5); g.fill(); g.restore(); };
  hero.set(0, 0, 2.5); hero.draw({ face: t > tDesp ? 'shock' : 'worried', facing: 1, armL: [150, 40], armR: [-12, -20], look: [.4, .8], extra: ph, blink: t > tDesp ? false : bl(t, 2), sticker: t > tDesp ? 'sweat' : null, stickerK: backOut(tDesp, tDesp + .3, t) });
  E.cam(v3(.2, 1.5, lerp(5.2, 4.6, easeOut(0, C3 - C2, lt))), v3(.2, 1.3, 2), 40, shake(t, tDesp, .5, .4)); lens = { focus: 2.8, blur: 13 };
  fx = (t) => { const pk = backOut(C2, C2 + .35, t); TK.phone(W / 2 + 130, 720, 400, (g, w, h) => { g.fillStyle = '#d8141c'; g.fillRect(0, 0, w, 120); TK.text(g, 'ÚLTIMA HORA', w / 2, 62, 46, '#fff');
      g.fillStyle = '#0a1030'; g.fillRect(14, 150, w - 28, 330); g.save(); g.setLineDash([16, 10]); g.lineWidth = 6; g.strokeStyle = '#fff'; g.beginPath(); g.arc(w / 2, 315, 90, 0, 7); g.stroke(); g.restore(); TK.text(g, '?', w / 2, 318, 110, '#ffd23f');
      TK.text(g, 'La Luna', w / 2, 540, 46, INK); TK.text(g, 'ha desaparecido', w / 2, 600, 42, '#d8141c'); for (let i = 0; i < 3; i++) { g.fillStyle = '#d8dbe4'; g.fillRect(30, 660 + i * 46, w - 60 - (i % 2) * 80, 20); } }, { scale: pk, rot: .06 });
    if (t > tDesp) E.flash(.35 * Math.exp(-(t - tDesp) * 9)); };
});
// 3 — "Y aunque parezca imposible, nuestro planeta empezaría a experimentar cambios importantes." the lonely Earth, alerts ping across it
const C4 = CUT(4), tImp = T(3, 'imposible'), tCam = T(3, 'cambios');
S(C3, C4, 'SP', 'space', (t, lt) => {
  only(SP); spaceReset(); moon.visible = false; earth.lights(.7); earth.G.rotation.y = 1 + t * .08; earth.clouds.rotation.y = t * .04; ring.visible = true; ring.material.opacity = .25;
  E.cam(v3(lerp(-8, 6, sss(0, C4 - C3, lt)), lerp(14, 8, easeOut(0, C4 - C3, lt)), lerp(46, 40, easeOut(0, C4 - C3, lt))), v3(0, -1, 0), 40, lerp(-4, 3, sss(0, C4 - C3, lt))); lens = { focus: 28, blur: 0, inkFar: 600 };
  fx = (t) => { if (t > tImp - .05) E.bigText('IMPOSIBLE…', W / 2, 300, 110, { scale: backOut(tImp - .05, tImp + .2, t), color: '#ffffff', rot: -.03, alpha: 1 - ss(tCam - .3, tCam - .1, t) });
    if (t > tCam - .05) { E.bigText('CAMBIOS', W / 2, 300, 130, { scale: backOut(tCam - .05, tCam + .2, t), color: '#ffd23f', rot: .03 }); E.srand(5); for (let i = 0; i < 9; i++) { const x = E.rr(330, 750), y = E.rr(700, 1100), s0 = tCam + i * .08; if (t < s0) continue; const k = ((t - s0) * 1.4) % 1; ctx.save(); ctx.strokeStyle = '#ff3a3a'; ctx.lineWidth = 6; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(x, y, 10 + k * 60, 0, 7); ctx.stroke(); ctx.restore(); } } };
});
// 4 — "Lo primero: las mareas cambiarían drásticamente," dark beach, the sea pulls back and surges, the fisherman's boat stranded
const C5 = CUT(5), tMar = T(4, 'mareas'), tDra = T(4, 'drásticamente');
S(C4, C5, 'BE', 'beach', (t, lt) => {
  only(BE, fisher); turtles.forEach(g => g.visible = false); const tide = Math.sin((t - tMar) * 2.4) * ss(tMar - .2, tMar + .3, t);
  sea.userData.wave(t, 1 + Math.abs(tide)); sea.position.y = -.3 + tide * .55; boat.position.set(4.2, Math.max(sea.position.y, -.1) + .1, -4.5 - tide * 1.5); boat.rotation.z = tide * .15;
  fisher.set(-1.2, -.04, 3.4, -.04); fisher.draw({ face: t > tDra ? 'shock' : 'worried', facing: 1, look: [.6, .2], armL: t > tDra ? [150, 20] : [20, 10], armR: t > tDra ? [-150, -20] : [-20, -10], blink: bl(t, 2) });
  E.cam(v3(lerp(-2.5, -1, easeOut(0, C5 - C4, lt)), 2.4, 9), v3(.4, 1, -1), 42, 0); lens = { focus: 6.4, blur: 5 };
  fx = (t) => { badge('1', 150, 260, C4 + .05, t); if (t > tMar - .05) E.bigText('MAREAS', W / 2 + 60, 280, 140, { scale: backOut(tMar - .05, tMar + .2, t), color: '#8fd8ff', rot: -.03 }); if (t > tDra - .05) TK.stamp('¡DRÁSTICO!', W / 2, 460, 90, tDra - .05, t, .06); };
});
// 5 — "porque la Luna es la principal responsable de las mareas oceánicas." diagram: the Moon's pull stretches the ocean into a bulge
const C6 = CUT(6), tResp = T(5, 'responsable');
S(C5, C6, 'SP', 'space', (t, lt) => {
  only(SP); spaceReset(); earth.lights(.3); earth.G.rotation.y = t * .1; moon.position.set(0, 0, 0); const mx = 14; moon.position.set(mx, 0, 0); moon.rotation.y = t * .2;
  bulge.visible = true; const k = backOut(T(5, 'luna') - .1, T(5, 'luna') + .5, t); bulge.scale.set(1 + .22 * k + .02 * Math.sin(t * 4), 1, 1);
  E.cam(v3(4.5, 8, lerp(68, 62, easeOut(0, C6 - C5, lt))), v3(4.5, 0, 0), 42, 0); lens = { focus: 62, blur: 0, inkFar: 600 };
  fx = (t) => { const [ex, ey] = TK.toScreen(7, 0, 0), [mx2, my] = TK.toScreen(12, 0, 0); if (t > T(5, 'luna')) SPK.arrow2d(mx2, my - 120, ex + 30, ey - 120, '#ffd23f', ss(T(5, 'luna'), T(5, 'luna') + .3, t), true);
    if (t > T(5, 'luna')) E.bigText('GRAVEDAD', W / 2, ey - 260, 84, { scale: backOut(T(5, 'luna'), T(5, 'luna') + .25, t), color: '#ffd23f', rot: -.02 });
    if (t > tResp - .05) E.bigText('RESPONSABLE PRINCIPAL', W / 2, 330, 72, { scale: backOut(tResp - .05, tResp + .2, t), color: '#ffffff', rot: .02 });
    if (t > T(5, 'mareas') - .05) { const [bx, by] = TK.toScreen(-7.5, 0, 0); E.bigText('MAREA', bx + 40, by + 210, 64, { scale: backOut(T(5, 'mareas') - .05, T(5, 'mareas') + .2, t), color: '#8fd8ff' }); } };
});
// 6 — "Pero eso no es todo." close-up, he raises a finger
const C7 = CUT(7), tTodo = T(6, 'todo');
S(C6, C7, 'CITY', 'night', (t, lt) => {
  only(CITY, hero); const k = backOut(C6 + .1, C6 + .4, t);
  hero.set(0, 0, 2.5); hero.draw({ face: 'smug', facing: 1, look: [-1, 0], armL: [lerp(10, 165, k), lerp(10, 20, k)], blink: bl(t, 3), talk: talk(t, C6, tTodo + .3) });
  E.cam(v3(0, 1.5, lerp(5.2, 4.6, easeOut(0, C7 - C6, lt))), v3(0, 1.28, 2.4), 38, 0); lens = { focus: 2.6, blur: 14 };
  fx = (t) => { if (t > T(6, 'no') - .05) E.bigText('¡NO ES TODO!', W / 2, 330, 120, { scale: backOut(T(6, 'no') - .05, T(6, 'no') + .2, t), color: '#ffd23f', rot: -.03 }); };
});
// 7a — "Muchas especies que dependen de la luz lunar para orientarse," baby turtles head for the sea… by moonlight
const tOri = T(7, 'orientarse'), tAli = T(7, 'alimentarse'), tRep = T(7, 'reproducirse'), tAda = T(7, 'adaptarse'), C8 = CUT(8);
function turtle(g, t, mode) { const u = g.userData; let x = u.x, z = u.z, h = 0;
  if (mode === 'sea') { z -= (t - C7) * .55; h = Math.PI; x += Math.sin(t * 3 + u.seed) * .05; } else { const a = (t - tOri) * (.6 + u.seed * .08) + u.seed; x += Math.cos(a) * .7; z += Math.sin(a) * .7 + (t - tOri) * .25; h = -a; }
  g.position.set(x, .06 * z - .22, z); g.rotation.y = h; g.children[0].rotation.z = Math.sin(t * 12 + u.seed) * .08; }
S(C7, tOri + .5, 'BE', 'beach', (t, lt) => {
  only(BE); turtles.forEach(g => { g.visible = true; turtle(g, t, 'sea'); }); sea.userData.wave(t); sea.position.y = -.3; boat.position.set(2.8, 0, -2);
  E.cam(v3(lerp(1.2, .4, easeOut(0, tOri + .5 - C7, lt)), 3, 11), v3(0, .2, 3), 40, 0); lens = { focus: 4.4, blur: 6 };
  fx = (t) => { skyMoon(760, 240, 70, 1 - ss(T(7, 'lunar'), T(7, 'lunar') + .4, t)); if (t > T(7, 'lunar')) emptySpot(760, 240, 72, t, T(7, 'lunar') + .2);
    if (t > T(7, 'luz') - .05) E.bigText('LUZ LUNAR', W / 2 - 140, 300, 100, { scale: backOut(T(7, 'luz') - .05, T(7, 'luz') + .2, t), color: '#cfd8ff', rot: -.03 }); };
});
// 7b — "alimentarse o reproducirse tendrían que adaptarse." without it they wander towards the hotel lights
S(tOri + .5, C8, 'BE', 'beach', (t, lt) => {
  only(BE); turtles.forEach(g => { g.visible = true; turtle(g, t, 'lost'); }); sea.userData.wave(t); sea.position.y = -.3;
  E.cam(v3(lerp(-1.5, -.5, easeOut(0, C8 - tOri, lt)), 1.4, lerp(1.4, 2.2, easeOut(0, C8 - tOri, lt))), v3(.2, .2, 8), 42, 2); lens = { focus: 6.4, blur: 7 };
  fx = (t) => { [['ORIENTARSE', tOri], ['ALIMENTARSE', tAli], ['REPRODUCIRSE', tRep]].forEach(([s, t0], i) => { if (t > t0 - .05) E.bigText(s, W / 2, 270 + i * 110, 84, { scale: backOut(t0 - .05, t0 + .2, t), color: ['#ffd23f', '#8fe07a', '#ff9ac0'][i], rot: (i - 1) * .03 }); });
    TK.sticker('?', 220, 760, 110, '#ffffff', tOri + .6, t, -.1); if (t > tAda - .05) TK.stamp('ADAPTARSE', W / 2, 700, 100, tAda - .05, t, -.08); };
});
// 8 — "Y existe algo todavía más importante:" the scientist at her telescope turns to us
const C9 = CUT(9), tMas = T(8, 'importante');
S(C8, C9, 'CITY', 'night', (t, lt) => {
  only(CITY, sci);
  sci.set(0, 0, 2.5); sci.draw({ face: t > tMas ? 'stern' : 'think', facing: 1, look: [-1, 0], armL: [150, 140], armR: [-30, -30], blink: bl(t, 2), talk: talk(t, C8, tMas + .4) });
  E.cam(v3(.3, 1.55, lerp(5.2, 4.5, easeOut(0, C9 - C8, lt))), v3(0, 1.28, 2.4), 38, 0); lens = { focus: 2.5, blur: 14, lift: '#04020a' };
  fx = (t) => { if (t > tMas - .05) E.bigText('MÁS IMPORTANTE', W / 2, 330, 108, { scale: backOut(tMas - .05, tMas + .2, t), color: '#ff7a3a', rot: .03 }); };
});
// 9 — "a lo largo de millones de años, la Luna ha contribuido a estabilizar la inclinación del eje terrestre." tilted axis held steady by the orbiting Moon
const C10 = CUT(10), tMill = T(9, 'millones'), tIncl = T(9, 'inclinación'), TILT = 23.4 * Math.PI / 180;
S(C9, C10, 'SP', 'space', (t, lt) => {
  only(SP); spaceReset(); axis.visible = true; tilt.rotation.z = -TILT; earth.G.rotation.set(0, t * .6, 0); earth.lights(.3);
  ring.visible = true; ring.material.opacity = .5; const a = t * .9; moon.position.set(Math.cos(a) * 18, 0, Math.sin(a) * 18);
  E.cam(v3(0, 9, lerp(46, 40, easeOut(0, C10 - C9, lt))), v3(0, 0, 0), 42, 0); lens = { focus: 40, blur: 0, inkFar: 900 };
  fx = (t) => { if (t > tMill - .05) { E.bigText('MILLONES DE AÑOS', W / 2, 300, 92, { scale: backOut(tMill - .05, tMill + .2, t), color: '#ffffff', rot: -.02, alpha: 1 - ss(tIncl - .4, tIncl - .2, t) }); }
    if (t > tIncl - .2) { const [cx, cy] = TK.toScreen(0, 0, 0); angleArc(cx, cy, 300, TILT, '23,4°', ss(tIncl - .2, tIncl + .2, t)); E.bigText('ESTABLE', W / 2, 300, 120, { scale: backOut(tIncl - .2, tIncl, t), color: '#7fe07a', rot: .03 }); } };
});
// 10 — "Sin ella, esa inclinación podría variar mucho más." the Moon is gone, the axis lurches back and forth
const C11 = CUT(11), tVar = T(10, 'variar');
S(C10, C11, 'SP', 'space', (t, lt) => {
  only(SP); spaceReset(); moon.visible = false; axis.visible = true; const w = ss(T(10, 'inclinación') - .2, tVar + .3, t); const ang = TILT + w * (Math.sin((t - tVar) * 3.2) * .55 + .15);
  tilt.rotation.z = -ang; earth.G.rotation.set(0, t * .6, 0); earth.lights(.3);
  E.cam(v3(0, 9, lerp(44, 38, easeOut(0, C11 - C10, lt))), v3(0, 0, 0), 42, shake(t, tVar, 1, .3)); lens = { focus: 40, blur: 0, inkFar: 900 };
  fx = (t) => { const [cx, cy] = TK.toScreen(0, 0, 0); angleArc(cx, cy, 300, ang, `${Math.round(ang * 180 / Math.PI)}°`, 1); if (t > T(10, 'sin') - .05 && t < tVar) E.bigText('SIN LA LUNA…', W / 2, 300, 110, { scale: backOut(T(10, 'sin') - .05, T(10, 'sin') + .2, t), color: '#ffffff', rot: -.03 });
    if (t > tVar - .05) E.bigText('¡INESTABLE!', W / 2, 300, 120, { scale: backOut(tVar - .05, tVar + .2, t), color: '#ff4a3a', rot: Math.sin(t * 8) * .05 }); };
});
// 11 — "La Tierra seguiría existiendo... pero su futuro podría ser muy diferente." the Earth spins on, seasons gone wild (ice and desert)
const C12 = CUT(12), tPero = T(11, 'pero'), tDif = T(11, 'diferente');
S(C11, C12, 'SP', 'space', (t, lt) => {
  only(SP); spaceReset(); moon.visible = false; const k = ss(tPero, tDif + .2, t); earth.paint({ ice: Math.round(k * 5) / 10 }); earth.lights(.5); earth.G.rotation.y = 2 + t * .15; earth.clouds.rotation.y = t * .05; tilt.rotation.z = -lerp(TILT, .7, k);
  E.cam(v3(lerp(4, -2, sss(0, C12 - C11, lt)), 3, lerp(26, 32, easeOut(0, C12 - C11, lt))), v3(0, 0, 0), 40, 0); lens = { focus: 30, blur: 0, inkFar: 600 };
  fx = (t) => { if (t > T(11, 'existiendo') - .05 && t < tPero) E.bigText('SEGUIRÍA AHÍ…', W / 2, 300, 110, { scale: backOut(T(11, 'existiendo') - .05, T(11, 'existiendo') + .2, t), color: '#ffffff', rot: -.03 });
    if (t > T(11, 'futuro') - .05) E.bigText('¿FUTURO?', W / 2, 300, 140, { scale: backOut(T(11, 'futuro') - .05, T(11, 'futuro') + .2, t), color: '#ffd23f', rot: .03 }); if (t > tDif - .05) TK.stamp('MUY DIFERENTE', W / 2, 460, 84, tDif - .05, t, -.06); };
});
// 12 — "¿Te imaginas un cielo sin Luna?" pull back from him under a starry, moonless sky
S(C12, END, 'CITY', 'night', (t, lt) => {
  only(CITY, hero);
  hero.set(0, 0, 2.5); hero.draw({ face: 'sad', facing: 1, look: [-.2, -1], headTilt: -10, blink: bl(t, 1), armL: [10, 10] });
  const k = easeOut(0, END - C12, lt); E.cam(v3(0, lerp(1.6, 1.1, k), lerp(4.6, 7, k)), v3(0, lerp(1.4, 2.6, k), 0), 42, 0); lens = { focus: lerp(2.6, 6.5, k), blur: 8 };
  fx = (t) => { emptySpot(W / 2, 420 + 0 * t, 80, t, C12 + .3); if (t > T(12, 'cielo') - .05) E.bigText('¿UN CIELO', W / 2, 640, 110, { scale: backOut(T(12, 'cielo') - .05, T(12, 'cielo') + .2, t), color: '#ffffff', rot: -.03 });
    if (t > T(12, 'luna') - .05) E.bigText('SIN LUNA?', W / 2, 770, 120, { scale: backOut(T(12, 'luna') - .05, T(12, 'luna') + .2, t), color: '#cfd8ff', rot: .03 }); TK.blackout(ss(END - .45, END, t)); };
});

E.run({
  duration: END, sets: { SP, CITY, BE }, shots, words: WD,
  render: (t, shot) => { E.aimSun(SUNC[shot.set] || v3(0, 0, 0), shot.set === 'SP' ? 40 : 30); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.4, push: .045, kick: .12 }, xfade: 4 / 30,
});
