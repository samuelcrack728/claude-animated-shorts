// ¿QUÉ PASARÍA SI EL SOL DESAPARECIERA? — cartoon 3D, voz Álvaro, grado cinematográfico, ~45 s.
// Espacio (Tierra pintada con luces nocturnas, Sol con corona), calle de ciudad que se oscurece y se congela,
// jardín que se marchita, diagrama de la luz que viaja 8 min 20 s y de la órbita que se rompe en línea recta.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as SPK from './space.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.28, contrast: .36, split: 1, grain: .06, ca: 2.2 });
const { T, CUT, SEG, END, WD } = await K.timing('sol');

// =============== SPACE ===============
const SP = new THREE.Group();
const earth = SPK.makeEarth(6); SP.add(earth.G);
const sun = SPK.makeSun(14); SP.add(sun.G);
const ring = SPK.orbit(16, '#ffd23f', .12); SP.add(ring);
const tang = new THREE.Group();
const ghost = new THREE.Mesh(new THREE.RingGeometry(3.3, 3.55, 96), new THREE.MeshBasicMaterial({ color: '#ffb84a', transparent: true, opacity: .8, toneMapped: false, side: THREE.DoubleSide })); SP.add(ghost);
function spaceReset() { earth.G.position.set(0, 0, 0); earth.G.scale.setScalar(1); earth.G.rotation.set(.35, 0, .2); sun.G.position.set(0, 40, -150); sun.set(1); ring.visible = false; tang.visible = false; ghost.visible = false; earth.glow(1, '#5ab4ff'); }

// =============== CITY (one lit city, windows dimmed in daylight) ===============
const CY = TK.city({ seed: 7, tall: 28, lit: true }); const CITY = CY.G;
const winMats = []; CITY.traverse(o => { if (o.isMesh && o.material && o.material.emissiveMap) winMats.push(o.material); });
const bulbs = []; CY.lamps.forEach(l => l.traverse(o => { if (o.isMesh && o.material.isMeshBasicMaterial) bulbs.push(o); }));
const lampPt = new THREE.PointLight('#ffd08a', 0, 14, 1.6); lampPt.position.set(1.5, 4, 1); CITY.add(lampPt);
function cityLights(k) { winMats.forEach(m => m.emissiveIntensity = .6 * k); bulbs.forEach(b => b.material.color.set(k > .3 ? '#ffe2a0' : '#d8d8d8')); lampPt.intensity = 9 * k; }
const snowCap = new THREE.Group(); CITY.add(snowCap);
{ const m = L.paint('#f4f8ff', 'grain', { scale: .6, rough: .9 }); for (const z of [-5.8, 5.8]) { const s = L.rbox(400, .12, 3.4, .06, '#f4f8ff', 'grain'); s.material = m; s.position.set(0, .3, z); snowCap.add(s); }
  const drift = L.pmesh(new THREE.PlaneGeometry(400, 8), m, false); drift.rotation.x = -Math.PI / 2; drift.position.y = .05; snowCap.add(drift); }
const bench = new THREE.Group(); bench.position.set(-3.2, 0, 4.6); CITY.add(bench);
{ const s = L.rbox(2.4, .12, .6, .04, '#c06a3a', 'wood'); s.position.y = .55; bench.add(s); const b = L.rbox(2.4, .5, .1, .04, '#c06a3a', 'wood'); b.position.set(0, .95, .3); bench.add(b); for (const x of [-1, 1]) { const l = L.pbox(.1, .55, .5, '#2f3540', 'metal'); l.position.set(x, .27, 0); bench.add(l); } }

// =============== GARDEN ===============
const GD = new THREE.Group();
{ const g = L.pmesh(new THREE.PlaneGeometry(300, 300), L.paint('#6fae4a', 'grass', { scale: .4 }), false); g.rotation.x = -Math.PI / 2; GD.add(g);
  for (const [x, z, s] of [[-7, -9, 1.4], [6, -11, 1.6], [-12, -4, 1.2], [11, -5, 1.3], [-3, -16, 1.5], [15, -14, 1.7], [-16, -14, 1.5]]) { const t = TK.tree(s, x * 3 + z); t.position.set(x, 0, z); GD.add(t); }
  const fence = new THREE.Group(); for (let x = -14; x <= 14; x += 1.2) { const p = L.rbox(.16, 1, .1, .03, '#f4efe6', 'wood'); p.position.set(x, .5, -3.5); fence.add(p); } const rail = L.pbox(28.4, .1, .06, '#f4efe6', 'wood'); rail.position.set(0, .7, -3.48); fence.add(rail); GD.add(fence);
  const barn = TK.house(4, 3.4, '#c9443a', '#5a3a2a', .3); barn.position.set(9, 0, -8); GD.add(barn); }
const petalTex = (col, center) => TK.canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 12; i++) { g.save(); g.translate(w / 2, h / 2); g.rotate(i / 12 * Math.PI * 2); g.beginPath(); g.ellipse(0, -h * .28, w * .09, h * .2, 0, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore(); }
  g.beginPath(); g.arc(w / 2, h / 2, w * .17, 0, 7); g.fillStyle = center; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); });
const PT = [petalTex('#ffd23f', '#6a3a1a'), petalTex('#ff6a8a', '#ffd23f'), petalTex('#ffffff', '#ffc23a'), petalTex('#ff8a3a', '#7a2a10')];
const flowers = [];
{ E.srand(41); for (let i = 0; i < 46; i++) { const x = E.rr(-6, 6), z = E.rr(-3, 3.5), big = i < 5, hgt = big ? E.rr(1.6, 2.1) : E.rr(.5, .9);
    const f = new THREE.Group(); f.position.set(big ? [-1.6, 1.4, -.2, 2.6, -2.8][i] : x, 0, big ? [-1, -1.6, -2.2, -.6, -.4][i] : z); GD.add(f);
    const stem = L.pmesh(new THREE.CylinderGeometry(.03 * (big ? 1.6 : 1), .04 * (big ? 1.6 : 1), hgt, 8), L.paint('#3f8f3c', 'grain')); stem.position.y = hgt / 2; f.add(stem);
    const head = new THREE.Group(); head.position.y = hgt; f.add(head);
    const tex = PT[big ? 0 : i % 4]; const disc = new THREE.Mesh(new THREE.CircleGeometry(big ? .5 : .22, 32), new THREE.MeshStandardMaterial({ map: tex.t, transparent: true, alphaTest: .4, side: THREE.DoubleSide, roughness: .9 }));
    disc.rotation.x = -.25; head.add(disc);
    const leaf = L.pmesh(new THREE.SphereGeometry(.12 * (big ? 2 : 1), 12, 8), L.paint('#4fa046', 'grain')); leaf.scale.set(1.6, .25, .7); leaf.position.set(.1, hgt * .45, 0); f.add(leaf);
    flowers.push({ f, head, disc, stem, seed: E.rr(0, 6) }); } }
function wilt(k, t) { flowers.forEach(({ f, head, disc, seed }) => { const kk = clamp(k * 1.3 - seed * .05); head.rotation.x = kk * 1.9 + Math.sin(t * 2 + seed) * .04; f.rotation.z = kk * .25 * Math.sin(seed * 3); disc.material.color.setRGB(lerp(1, .55, kk), lerp(1, .45, kk), lerp(1, .3, kk)); }); }

// =============== cast ===============
const hero = new Toon({ shirt: '#ffb02a', pants: '#2e3c64', hair: { color: '#3a2418', style: 'spiky' }, pattern: 'stripes', patternColor: '#ffd890', seed: 5 });
const friend = new Toon({ shirt: '#2f9fe0', pants: '#3a3340', hair: { color: '#1e1a1c', style: 'bun' }, seed: 21 });
const kid = new Toon({ shirt: '#e8453c', pants: '#2a2a30', hair: { color: '#5a3a24', style: 'bowl' }, seed: 22, build: 'kid' });
const man = new Toon({ shirt: '#8a5ad8', pants: '#2a2a30', hat: 'cap', hatColor: '#3fb3a0', hair: { color: '#2a2024', style: 'side' }, seed: 24 });
const farmer = new Toon({ shirt: '#5a8a3a', pants: '#4a5a8a', hat: 'cowboy', hatColor: '#c9a56a', hair: { color: '#8a5a3a', style: 'side' }, beard: '#8a5a3a', seed: 15, build: 'stout' });
const cast = [hero, friend, kid, man, farmer];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
const icecream = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y - 10); g.beginPath(); g.moveTo(-16, -10); g.lineTo(16, -10); g.lineTo(0, 40); g.closePath(); g.fillStyle = '#e0a860'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(0, -22, 20, 0, 7); g.fillStyle = '#ff9ac0'; g.fill(); g.stroke(); g.restore(); };

// =============== environments ===============
const ENV = {
  space: { skyTop: '#02030a', skyBot: '#050714', stars: true, fog: null, hemiSky: '#6a80c0', hemiGround: '#101020', hemiI: .35, sunI: 2.8, sunColor: '#fff0d8', sunDir: [0, .26, -1], exposure: 1.0, tint: '#ffffff' },
  spaceSide: { skyTop: '#02030a', skyBot: '#050714', stars: true, fog: null, hemiSky: '#6a80c0', hemiGround: '#101020', hemiI: .4, sunI: 2.6, sunColor: '#fff0d8', sunDir: [-1, .1, .2], exposure: 1.0, tint: '#ffffff' },
  spaceCold: { skyTop: '#010208', skyBot: '#03040c', stars: true, fog: null, hemiSky: '#8aa8e0', hemiGround: '#0a0a18', hemiI: .7, sunI: 0, sunDir: [0, 1, 0], exposure: 1.0, tint: '#ffffff' },
  day: { skyTop: '#2f86e8', skyBot: '#d8eeff', fog: ['#cfe6f5', 80, 380], hemiSky: '#cfe4ff', hemiGround: '#8a8a7a', hemiI: 1.2, sunI: 2.9, sunColor: '#fff0d4', sunDir: [-.7, .9, .7], exposure: 1.0, tint: '#fff6ea' },
  dusk: { skyTop: '#0a0e2a', skyBot: '#30305a', fog: ['#1a1c38', 40, 240], hemiSky: '#6070b0', hemiGround: '#20202a', hemiI: .7, sunI: .25, sunColor: '#90a8ff', sunDir: [.3, .9, .6], stars: true, exposure: 1.1, tint: '#b8c4ee' },
  frozen: { skyTop: '#03050f', skyBot: '#141a34', fog: ['#10142a', 30, 200], hemiSky: '#8aa0d8', hemiGround: '#2a3040', hemiI: .8, sunI: .15, sunColor: '#a8c0ff', sunDir: [.3, .9, .6], stars: true, exposure: 1.1, tint: '#c8d4f4' },
  garden: { skyTop: '#3a8ee6', skyBot: '#e8f4ff', fog: ['#d8ecf8', 60, 260], hemiSky: '#d8ecff', hemiGround: '#6a7a4a', hemiI: 1.2, sunI: 2.8, sunColor: '#fff0d0', sunDir: [-.5, .9, .8], exposure: 1.0, tint: '#fff6ea' },
  gardenDark: { skyTop: '#0c1024', skyBot: '#2a2a48', fog: ['#20203a', 30, 160], hemiSky: '#6a70a0', hemiGround: '#2a2a2a', hemiI: .75, sunI: .3, sunColor: '#8090c0', sunDir: [.3, .9, .6], exposure: 1.1, tint: '#a8b0d0' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const SUNC = { SP: v3(0, 0, 0), CITY: v3(0, 0, 2), GD: v3(0, 0, 0) };
const skyU = E.sky.material.uniforms;
function lerpEnv(a, b, k) { const A = ENV[a], B = ENV[b]; const c = (x, y) => new THREE.Color(x).lerp(new THREE.Color(y), k);
  skyU.top.value.copy(c(A.skyTop, B.skyTop)); skyU.bot.value.copy(c(A.skyBot, B.skyBot)); E.hemi.color.copy(c(A.hemiSky, B.hemiSky)); E.hemi.intensity = lerp(A.hemiI, B.hemiI, k); E.sun.intensity = lerp(A.sunI, B.sunI, k);
  if (E.scene.fog) E.scene.fog.color.copy(c(A.fog[0], B.fog[0])); E.stars.visible = k > .6; curTint = '#' + c(A.tint, B.tint).getHexString(); }
let curTint = null;
// 2D sun disc in the sky (screen space)
function skySun(x, y, r, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; const gr = ctx.createRadialGradient(x, y, r * .2, x, y, r * 3.4); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(.25, 'rgba(255,220,140,.6)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = gr; ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
  ctx.globalCompositeOperation = 'source-over'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = '#fff6d0'; ctx.fill(); ctx.restore(); }
function puff(x, y, t, t0, a = 1) { if (a <= 0) return; ctx.save(); for (let i = 0; i < 3; i++) { const k = ((t - t0) * 1.1 + i / 3) % 1; ctx.globalAlpha = a * (1 - k) * .8; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x + k * 60, y - k * 50, 12 + k * 30, 0, 7); ctx.fill(); } ctx.restore(); }

// ===================== SHOTS =====================
// 0 — HOOK "¿Qué pasaría si el Sol desapareciera?" blazing Sun over the Earth's limb… and it blinks out
const C1 = CUT(1), tSol0 = T(0, 'sol'), tDes0 = T(0, 'desapareciera');
S(0, C1, 'SP', 'space', (t, lt) => {
  only(SP); spaceReset(); earth.paint({}); earth.lights(1); earth.clouds.rotation.y = t * .02; earth.G.rotation.y = 2.2 + t * .03;
  const k = 1 - easeOut(tDes0 + .15, tDes0 + .55, t); sun.set(lerp(.0, 1, k) * (1 + .03 * Math.sin(t * 9)) * (t < tDes0 + .15 ? 1 + .12 * ss(tDes0 - .1, tDes0 + .15, t) : 1)); sun.face();
  E.sun.intensity = 2.8 * (.25 + .75 * k);
  E.cam(v3(lerp(-2.5, 0, easeOut(0, C1, lt)), 5.2, lerp(17, 13.5, easeOut(0, C1, lt))), v3(0, 8.6, 0), 40, lerp(-7, -2, easeOut(0, 1.6, lt)) + shake(t, tDes0 + .2, .7, .5));
  lens = { focus: 15, blur: 0, inkFar: 600 };
  fx = (t) => { TK.title(t, ['¿Y SI EL SOL', 'DESAPARECIERA?'], C1 - .05, ['#ffffff', '#ffb02a'], 300, 96); E.flash(t > tDes0 + .15 ? .8 * Math.exp(-(t - tDes0 - .15) * 7) : 0, '255,230,170'); };
});
// 1a — "Imagina que miras al cielo mañana..." low angle: he looks up at the Sun over the city
const tY1 = T(1, 'y'), tDesp1 = T(1, 'desaparecido'), C2 = CUT(2);
S(C1, tY1 - .05, 'CITY', 'day', (t, lt) => {
  only(CITY, hero); cityLights(0); snowCap.visible = false;
  hero.set(0, 0, 2.5); hero.draw({ face: 'content', facing: -1, look: [-.4, -1], headTilt: -10, armR: [-30, -40], armL: [150, 60], blink: bl(t, 1) });
  E.cam(v3(lerp(1.2, .4, easeOut(0, tY1 - C1, lt)), .7, 6.6), v3(-.4, 3.4, -2), 44, lerp(4, 1, easeOut(0, 2, lt)));
  lens = { focus: 4.2, blur: 6 };
  fx = (t) => skySun(260, 300, 70, 1);
});
// 1b — "y el Sol simplemente ha desaparecido." the disc pops out of the sky, he stares at the empty spot
S(tY1 - .05, C2, 'CITY', 'day', (t, lt) => {
  only(CITY, hero); cityLights(0); snowCap.visible = false; const gone = t > tDesp1 + .1;
  hero.set(0, 0, 2.5); hero.draw({ face: gone ? 'shock' : 'content', facing: -1, look: [-.4, -1], headTilt: -10, armR: gone ? [-150, -30] : [-30, -40], armL: gone ? [150, 30] : [150, 60], blink: gone ? false : bl(t, 1), sticker: gone ? 'sweat' : null, stickerK: backOut(tDesp1 + .2, tDesp1 + .45, t) });
  E.cam(v3(-1.2, 1.0, lerp(7.8, 7, easeOut(0, C2 - tY1, lt))), v3(.3, 2.5, 0), 42, shake(t, tDesp1 + .1, .5, .4));
  lens = { focus: 5.6, blur: 5 };
  fx = (t) => { const k = 1 - backOut(tDesp1 + .05, tDesp1 + .3, t); const [x, y] = [430, 360]; skySun(x, y, 70 * Math.max(0, k), clamp(k));
    if (gone) { ctx.save(); ctx.setLineDash([22, 16]); ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(x, y, 72, 0, 7); ctx.stroke(); ctx.restore(); TK.sticker('?', x, y, 110, '#ffd23f', tDesp1 + .15, t, .08); }
    E.flash(t > tDesp1 ? .4 * Math.exp(-(t - tDesp1) * 9) : 0); };
});
// 2 — "Pero hay algo todavía más extraño:" close-up, he squints… the sky is still blue
const C3 = CUT(3), tExt = T(2, 'extraño');
S(C2, C3, 'CITY', 'day', (t, lt) => {
  only(CITY, hero); cityLights(0); snowCap.visible = false;
  hero.set(0, 0, 2.5); hero.draw({ face: t > tExt ? 'think' : 'worried', facing: 1, look: [-.6, -.5], armL: [140, 100], armR: [-20, -10], blink: bl(t, 2) });
  E.cam(v3(.5, 1.6, lerp(6.4, 5.4, easeOut(0, C3 - C2, lt))), v3(0, 1.5, 2.3), 38, 0);
  lens = { focus: 3.4, blur: 12 };
  fx = (t) => { if (t > tExt - .05) E.bigText('MÁS EXTRAÑO…', W / 2, 330, 120, { scale: backOut(tExt - .05, tExt + .2, t), color: '#ffd23f', rot: -.04 }); TK.sticker('¿?', W / 2 + 300, 620, 120, '#ffffff', T(2, 'algo'), t, .12); };
});
// 3a — "durante aproximadamente 8 minutos y 20 segundos," the Earth spins on, a stopwatch counts down
const tLa3 = T(3, 'la'), C4 = CUT(4), t8 = T(3, '8');
const clock = (t) => clamp(500 - Math.max(0, t - t8) * 52, 0, 500);
S(C3, tLa3 - .1, 'SP', 'spaceSide', (t, lt) => {
  only(SP); spaceReset(); sun.set(0); earth.paint({}); earth.lights(.6); earth.G.rotation.y = 1 + t * .25; earth.clouds.rotation.y = t * .05;
  E.cam(v3(lerp(-4, 2, sss(0, tLa3 - C3, lt)), 2, lerp(21, 17, easeOut(0, tLa3 - C3, lt))), v3(0, -3.5, 0), 40, -4);
  lens = { focus: 17, blur: 0, inkFar: 600 };
  fx = (t) => { const a = backOut(t8 - .2, t8 + .15, t); SPK.stopwatch(W / 2, 520, 230, t < t8 ? 500 : clock(t), a);
    if (t > T(3, '8') - .05) E.bigText('8 MIN', W / 2 - 170, 860, 96, { scale: backOut(t8 - .05, t8 + .2, t), color: '#ffffff', rot: -.05 });
    if (t > T(3, '20') - .05) E.bigText('20 S', W / 2 + 190, 860, 96, { scale: backOut(T(3, '20') - .05, T(3, '20') + .2, t), color: '#ffb02a', rot: .05 }); };
});
// 3b — "la Tierra no notaría absolutamente nada." life goes on in the sun: ice cream, phones, a kid jumping
S(tLa3 - .1, C4, 'CITY', 'day', (t, lt) => {
  only(CITY, hero, friend, kid, man); cityLights(0); snowCap.visible = false;
  hero.set(-.2, 0, 3); hero.draw({ face: 'happy', facing: 1, extra: icecream, armL: [120, 60], blink: bl(t, 1) });
  friend.set(1.3, 0, 2.6); friend.draw({ face: 'grin', facing: -1, armL: [60, 70], talk: talk(t, tLa3, tLa3 + 1.2), blink: bl(t, 3) });
  kid.set(-1.5, Math.abs(Math.sin(t * 6)) * .5, 2.2, 0); kid.draw({ face: 'happy', facing: 1, armL: [160, 10], armR: [-160, -10], legL: [20, 30], legR: [-20, 30] });
  man.set(3.2, 0, 1.2); man.draw({ face: 'smile', facing: -1, armR: [-150, -20], blink: bl(t, 4) });
  E.cam(v3(lerp(1.4, .2, easeOut(0, C4 - tLa3, lt)), 1.7, 9.2), v3(.4, 1.2, 1.6), 42, 0);
  lens = { focus: 7, blur: 5 };
  fx = (t) => { SPK.stopwatch(W - 170, 300, 105, clock(t), 1); if (t > T(3, 'nada') - .05) TK.stamp('TODO NORMAL', W / 2, 400, 90, T(3, 'nada') - .05, t, -.08, '#3fae4c'); };
});
// 4a — "¿Por qué?" he shrugs at the camera
const tPq = T(4, 'porque'), C5 = CUT(5);
S(C4, tPq - .05, 'CITY', 'day', (t, lt) => {
  only(CITY, hero); cityLights(0); snowCap.visible = false; const k = backOut(C4, C4 + .35, t);
  hero.set(0, 0, 2.5); hero.draw({ face: 'worried', facing: 1, look: [-1, 0], armL: [lerp(10, 120, k), lerp(10, -90, k)], armR: [lerp(-10, -120, k), lerp(-10, 90, k)], blink: bl(t, 2), headTilt: 8 * k });
  E.cam(v3(0, 1.6, lerp(5.6, 4.9, easeOut(0, tPq - C4, lt))), v3(0, 1.4, 2.3), 40, 0);
  lens = { focus: 3, blur: 12 };
  fx = (t) => { E.bigText('¿POR QUÉ?', W / 2, 360, 150, { scale: backOut(C4, C4 + .25, t), color: '#ffffff', rot: -.04 }); SPK.stopwatch(W - 140, 170, 90, clock(t), 1); };
});
// 4b — "Porque ese es el tiempo que tarda la luz solar en llegar hasta nosotros." the last light falls from the Sun's empty spot to the Earth
const tLuz = T(4, 'luz'), tNos = T(4, 'nosotros'), SUNY = 21, EY = -20;
S(tPq - .05, C5, 'SP', 'spaceSide', (t, lt) => {
  only(SP); spaceReset(); E.sun.userData.dir = v3(0, 1, .25).normalize(); earth.paint({}); earth.lights(.3); earth.G.position.set(0, EY, 0); earth.G.rotation.set(-.6, 1 + t * .05, 0);
  sun.set(0); ghost.visible = true; ghost.position.set(0, SUNY, 0); ghost.scale.setScalar(1.3); ghost.quaternion.copy(E.camera.quaternion);
  const k = easeOut(0, C5 - tPq, lt);
  E.cam(v3(lerp(-3, 0, k), 1, lerp(96, 90, k)), v3(0, 1, 0), 40, 0);
  lens = { focus: 82, blur: 0, inkFar: 900 };
  fx = (t) => { const [sx, sy] = TK.toScreen(0, SUNY, 0), [ex, ey] = TK.toScreen(0, EY + 6, 0);
    const f = clamp((t - tPq) / (tNos + .3 - tPq)); const fy = lerp(sy, ey, f);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createLinearGradient(0, sy, 0, fy); gr.addColorStop(0, 'rgba(255,200,90,0)'); gr.addColorStop(1, 'rgba(255,220,140,.7)'); ctx.fillStyle = gr; ctx.fillRect(sx - 120, sy, 240, fy - sy);
    ctx.fillStyle = 'rgba(255,240,200,.95)'; ctx.beginPath(); ctx.ellipse(sx, fy, 150, 24, 0, 0, 7); ctx.fill(); ctx.restore();
    
    SPK.arrow2d(W - 150, sy + 40, W - 150, ey - 30, '#ffffff', 1, true);
    E.bigText('8 MIN', 210, (sy + ey) / 2 - 60, 92, { scale: backOut(tPq, tPq + .25, t), color: '#ffb02a', rot: -.04 });
    E.bigText('20 S', 210, (sy + ey) / 2 + 40, 92, { scale: backOut(tPq + .1, tPq + .35, t), color: '#ffb02a', rot: .03 });
    if (t > tLuz - .1) { E.bigText('150 MILLONES', W - 260, (sy + ey) / 2 - 40, 56, { scale: backOut(tLuz - .1, tLuz + .15, t), color: '#ffffff', rot: .03 }); E.bigText('DE KM', W - 260, (sy + ey) / 2 + 26, 56, { scale: backOut(tLuz, tLuz + .25, t), color: '#ffffff', rot: .03 }); }
    if (t > tNos) E.flash(.35 * Math.exp(-(t - tNos) * 8), '255,230,170'); };
});
// 5 — "Después... el cielo comenzaría a oscurecerse." the sky drains to night, windows and lamps switch on
const C6 = CUT(6), tOsc = T(5, 'oscurecerse');
S(C5, C6, 'CITY', 'day', (t, lt) => {
  only(CITY, hero, friend); snowCap.visible = false; const k = sss(T(5, 'cielo') - .3, tOsc + .6, t); lerpEnv('day', 'dusk', k); cityLights(ss(.4, 1, k));
  hero.set(-.5, 0, 3); hero.draw({ face: k > .3 ? 'scared' : 'worried', facing: 1, look: [.2, -1], headTilt: -8, blink: bl(t, 1), tint: 1 });
  friend.set(.9, 0, 2.6); friend.draw({ face: k > .4 ? 'shock' : 'worried', facing: -1, look: [-.2, -1], armL: [150, 40], blink: bl(t, 3) });
  E.cam(v3(lerp(1.2, -.4, easeOut(0, C6 - C5, lt)), .9, lerp(9.5, 8.4, easeOut(0, C6 - C5, lt))), v3(0, 3.8, -3), 44, lerp(-3, 2, sss(0, C6 - C5, lt)));
  lens = { focus: 6.5, blur: 5 };
  fx = (t) => { SPK.stopwatch(W / 2, 470, 190, clock(t), backOut(C5, C5 + .3, t) * (1 - ss(T(5, 'cielo'), T(5, 'cielo') + .3, t))); if (t > C5 + .1 && t < T(5, 'cielo') + .2) TK.stamp('0:00', W / 2, 820, 110, C5 + .1, t, -.06); };
});
// 6 — "Las temperaturas empezarían a caer," dark street, he shivers, the thermometer plunges, frost creeps in
const C7 = CUT(7), tTemp = T(6, 'temperaturas'), tCaer = T(6, 'caer');
S(C6, C7, 'CITY', 'dusk', (t, lt) => {
  only(CITY, hero); snowCap.visible = false; cityLights(1); const sh = Math.sin(t * 60) * .012;
  hero.set(.1 + sh, 0, 2.6); hero.draw({ face: 'pain', facing: 1, armL: [-30, 120], armR: [30, -120], blink: bl(t, 2), sticker: 'sweat', stickerK: 0, headTilt: Math.sin(t * 40) * 2 });
  E.cam(v3(-.6, 1.6, lerp(6, 5.2, easeOut(0, C7 - C6, lt))), v3(.1, 1.4, 2.4), 40, 2);
  lens = { focus: 3.2, blur: 12 };
  fx = (t) => { const k = sss(tTemp, tCaer + .3, t); const deg = Math.round(lerp(22, -18, k)); SPK.thermo(220, 640, 520, lerp(.85, .08, k), `${deg}°C`, backOut(C6, C6 + .3, t));
    const [hx, hy] = TK.toScreen(.2, 1.55, 2.6); puff(hx + 30, hy, t, C6, .9); SPK.frost(k * .8); };
});
// 7a — "las plantas dejarían de realizar la fotosíntesis" the garden droops and fades
const tY7 = T(7, 'y'), C8 = CUT(8), tFoto = T(7, 'fotosíntesis');
S(C7, tY7 - .05, 'GD', 'garden', (t, lt) => {
  only(GD); const k = sss(T(7, 'dejarían') - .2, tY7, t); lerpEnv('garden', 'gardenDark', k * .85); wilt(k, t);
  E.cam(v3(lerp(-1, .6, easeOut(0, tY7 - C7, lt)), lerp(3.4, 3, k), lerp(8, 7, easeOut(0, tY7 - C7, lt))), v3(0, 1.1, -1.2), 40, 0);
  lens = { focus: 4.4, blur: 10 };
  fx = (t) => { if (t > tFoto - .05) { E.bigText('FOTOSÍNTESIS', W / 2, 340, 110, { scale: backOut(tFoto - .05, tFoto + .2, t), color: '#7fe07a', rot: -.03 }); TK.stamp('STOP', W / 2, 480, 110, tFoto + .35, t, .1); } };
});
// 7b — "y los ecosistemas entrarían en una crisis." the farmer in his dying field, CRISIS stamp
S(tY7 - .05, C8, 'GD', 'gardenDark', (t, lt) => {
  only(GD, farmer); wilt(1, t);
  farmer.set(.3, 0, 1.4); farmer.draw({ face: t > T(7, 'crisis') ? 'sad' : 'worried', facing: -1, look: [.3, .6], armL: [120, 100], armR: [-30, -20], blink: bl(t, 2), sticker: t > T(7, 'crisis') ? 'tear' : null, stickerK: backOut(T(7, 'crisis'), T(7, 'crisis') + .3, t) });
  E.cam(v3(lerp(2.2, 1.2, easeOut(0, C8 - tY7, lt)), 1.8, 5.8), v3(.2, 1.3, 0), 40, -3);
  lens = { focus: 4.4, blur: 9 };
  fx = (t) => { if (t > T(7, 'crisis') - .05) TK.stamp('CRISIS', W / 2, 380, 130, T(7, 'crisis') - .05, t, -.1); };
});
// 8 — "Pero hay algo que pocos saben:" dark, a flashlight under his face, he leans in
const C9 = CUT(9), tPocos = T(8, 'pocos');
S(C8, C9, 'CITY', 'dusk', (t, lt) => {
  only(CITY, hero); snowCap.visible = false; cityLights(.6);
  hero.set(0, 0, 2.5); hero.draw({ face: 'smug', facing: 1, look: [-1, 0], armL: [150, 150], armR: [-40, -60], blink: bl(t, 3), lean: lerp(0, 8, easeOut(C8, C9, t)) });
  E.cam(v3(0, 1.5, lerp(5.4, 4.8, easeOut(0, C9 - C8, lt))), v3(0, 1.22, 2.4), 38, 0);
  lens = { focus: 2.4, blur: 14, lift: '#04020a' };
  fx = (t) => { ctx.save(); const gr = ctx.createRadialGradient(W / 2, 700, 40, W / 2, 700, 700); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,8,.75)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.restore();
    if (t > tPocos - .05) E.bigText('POCOS LO SABEN', W / 2, 330, 108, { scale: backOut(tPocos - .05, tPocos + .2, t), color: '#ffd23f', rot: .03 }); };
});
// 9a — "la Tierra también dejaría de orbitar alrededor del Sol" top view: the orbit, the empty spot, the break
const tY9 = T(9, 'y'), C10 = CUT(10), tDej = T(9, 'dejaría'), tOrb = T(9, 'orbitar');
const ang0 = 2.6, angAt = (t) => ang0 - (Math.min(t, tOrb) - C9) * .55;
function earthOnOrbit(t) { const a = angAt(t), r = 16; const p = v3(Math.cos(a) * r, 0, Math.sin(a) * r);
  if (t > tOrb) { const tv = v3(Math.sin(a), 0, -Math.cos(a)); p.addScaledVector(tv, (t - tOrb) * .55 * r); } return p; }
S(C9, tY9 - .05, 'SP', 'spaceCold', (t, lt) => {
  only(SP); spaceReset(); sun.G.position.set(0, 0, 0); sun.set(t < tDej ? .25 : 0); sun.face(); ring.visible = true; ring.material.opacity = t > tOrb ? .35 : 1;
  ghost.visible = t >= tDej; ghost.position.set(0, 0, 0); ghost.scale.setScalar(1); ghost.quaternion.copy(E.camera.quaternion);
  earth.G.scale.setScalar(.32); earth.paint({}); earth.lights(.8); E.hemi.intensity = 1.1; const p = earthOnOrbit(t); earth.G.position.copy(p); earth.G.rotation.y = t;
  E.cam(v3(0, lerp(52, 46, easeOut(0, tY9 - C9, lt)), 30), v3(0, 0, 1), 42, 0);
  lens = { focus: 40, blur: 0, inkFar: 900 };
  fx = (t) => { if (t > tDej) E.flash(.5 * Math.exp(-(t - tDej) * 8), '255,200,120'); if (t > tOrb) { const a = angAt(t), p0 = v3(Math.cos(a) * 16, 0, Math.sin(a) * 16), p1 = p0.clone().add(v3(Math.sin(a), 0, -Math.cos(a)).multiplyScalar(34)); const [x0, y0] = TK.toScreen(...p0.toArray()), [x1, y1] = TK.toScreen(...p1.toArray()); SPK.arrow2d(x0, y0, x1, y1, '#ff5a3a', ss(tOrb, tOrb + .2, t)); }
    if (t > tOrb + .1) TK.sticker('¡SE SUELTA!', W / 2, 330, 100, '#ff5a3a', tOrb + .1, t, -.04); };
});
// 9b — "y continuaría moviéndose en línea recta por el espacio." chase cam: the Earth drifts off along a straight line
S(tY9 - .05, C10, 'SP', 'spaceCold', (t, lt) => {
  only(SP); spaceReset(); sun.set(0); earth.paint({ dark: .15 }); earth.lights(.7); earth.G.position.set(lt * 3, 0, 0); earth.G.rotation.y = t * .3; earth.clouds.rotation.y = t * .05;
  const ex = lt * 3; E.cam(v3(ex - 12, 4, 34), v3(ex + 1, -1, 0), 40, -3);
  lens = { focus: 22, blur: 0, inkFar: 600 };
  fx = (t) => { ctx.save(); ctx.strokeStyle = 'rgba(200,220,255,.6)'; ctx.lineWidth = 3; E.srand(4); for (let i = 0; i < 40; i++) { const y = E.rr(0, H), x = (E.rr(0, W) - (t - tY9) * 600 * E.rr(.5, 1.5)) % W, xx = x < 0 ? x + W : x; ctx.beginPath(); ctx.moveTo(xx, y); ctx.lineTo(xx + 80, y); ctx.stroke(); } ctx.restore();
    const [ax, ay] = TK.toScreen(earth.G.position.x + 7, 0, 0); SPK.arrow2d(ax, ay, W + 40, ay - 20, '#ff5a3a', ss(tY9, tY9 + .3, t));
    const tl = T(9, 'línea'); if (t > tl - .05) E.bigText('LÍNEA RECTA →', W / 2, 330, 104, { scale: backOut(tl - .05, tl + .2, t), color: '#ff5a3a', rot: -.02 }); };
});
// 10a — "Y entonces nuestro planeta se convertiría en" the globe goes dark, lights die, ice spreads
const tMundo = T(10, 'mundo'), tHel = T(10, 'helado');
S(C10, tMundo - .1, 'SP', 'spaceCold', (t, lt) => {
  only(SP); spaceReset(); sun.set(0); const k = sss(C10, tMundo, t); earth.paint({ ice: Math.round(k * 10) / 10, dark: .25 * k }); earth.lights(1 - k); earth.glow(1 - .6 * k, '#9fd0ff');
  earth.G.rotation.y = 1.4 + t * .08; earth.clouds.rotation.y = t * .03; E.hemi.intensity = lerp(.9, .6, k);
  E.cam(v3(lerp(3, 0, easeOut(0, tMundo - C10, lt)), 3, lerp(36, 30, easeOut(0, tMundo - C10, lt))), v3(0, 0, 0), 40, lerp(4, 0, easeOut(0, tMundo - C10, lt)));
  lens = { focus: 30, blur: 0, inkFar: 600 };
  fx = (t) => SPK.frost(sss(C10 + .5, tMundo, t) * .5);
});
// 10b — "un mundo oscuro y helado." frozen dark street, snow falling, he's a block of ice; pull back
S(tMundo - .1, END, 'CITY', 'frozen', (t, lt) => {
  only(CITY, hero); cityLights(.08); snowCap.visible = true;
  hero.set(0, 0, 2.6); hero.draw({ face: 'scared', facing: 1, armL: [-30, 120], armR: [30, -120], blink: false, headTilt: 3 });
  E.cam(v3(0, lerp(1.6, 3, easeOut(0, END - tMundo, lt)), lerp(5.4, 9.5, easeOut(0, END - tMundo, lt))), v3(0, 1.6, 1), 42, 0);
  lens = { focus: lerp(3, 7, easeOut(0, END - tMundo, lt)), blur: 8, lift: '#020410' };
  fx = (t) => { const [hx, hy] = TK.toScreen(0, 1.0, 2.6); const [h2x, h2y] = TK.toScreen(0, 2.1, 2.6); const sc = (hy - h2y) / 1.1;
    ctx.save(); ctx.globalAlpha = .55 * ss(tMundo, tMundo + .5, t); ctx.fillStyle = '#bfe6ff'; E.roundRect(hx - sc * .55, h2y - sc * .1, sc * 1.1, sc * 2.1, sc * .12); ctx.fill(); ctx.globalAlpha = .8 * ss(tMundo, tMundo + .5, t); ctx.lineWidth = 6; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore();
    SPK.snow(t, 1, 110); SPK.frost(.7);
    if (t > T(10, 'oscuro') - .05) E.bigText('OSCURO', W / 2, 300, 130, { scale: backOut(T(10, 'oscuro') - .05, T(10, 'oscuro') + .2, t), color: '#ffffff', rot: -.03 });
    if (t > tHel - .05) E.bigText('Y HELADO', W / 2, 440, 130, { scale: backOut(tHel - .05, tHel + .2, t), color: '#8fd8ff', rot: .03 });
    TK.blackout(ss(END - .45, END, t)); };
});

E.run({
  duration: END, sets: { SP, CITY, GD }, shots, words: WD,
  render: (t, shot) => { E.aimSun(SUNC[shot.set] || v3(0, 0, 0), shot.set === 'SP' ? 60 : 30); L.tint(curTint || shot.env.tint); curTint = null; L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.4, push: .045, kick: .12 }, xfade: 4 / 30,
});
