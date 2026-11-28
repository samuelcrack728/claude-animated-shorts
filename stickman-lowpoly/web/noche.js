// ¿QUÉ PASARÍA SI LA NOCHE DURARA UN AÑO ENTERO?
import * as E from './engine.js';
import * as K from './kit.js';
const { THREE, Stick, v3, lv, ss, sss, easeOut, easeIn, backOut, clamp, lerp, shake, rumble, ctx, W, H } = E;
const { WD, T, CUT, END } = await K.timing('noche');
const sets = {};

// ---- city ----
const ST = K.makeStreet({ seed: 7, night: true });
sets.city = ST.G; const C = ST.G;
const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(30, 32), K.basic('#ffc04a', { fog: false })); sunDisc.position.set(0, 20, -420); C.add(sunDisc);
const flood = []; for (const x of [-30, 10, 50]) { const tw = new THREE.Group(); const p = E.box(.5, 14, .5, '#555'); p.position.y = 7; tw.add(p); const h = E.box(3, 1.2, .8, '#ddd', { emissive: '#fff6d0', ei: 3 }); h.position.set(0, 14, .5); h.rotation.x = .5; tw.add(h); tw.position.set(x, 0, -8); C.add(tw); flood.push(tw); }
const torch = new THREE.SpotLight('#fff3c0', 60, 26, .38, .5); C.add(torch, torch.target);
const snowCover = []; ST.blds.forEach(b => { const s = E.box(b.w + .4, .5, b.d + .4, '#f4f8ff'); s.position.set(b.x, b.h + .9, -9 - b.d / 2); s.visible = false; C.add(s); snowCover.push(s); });
const icicles = []; ST.blds.forEach(b => { for (let i = 0; i < 6; i++) { const ic = E.mesh(new THREE.ConeGeometry(.15, 1.2, 5), E.mat('#bfe6ff', { rough: .1 })); ic.rotation.x = Math.PI; ic.position.set(b.x - b.w / 2 + .8 + i * (b.w - 1.6) / 5, b.h - .3, -9 + .1); ic.visible = false; C.add(ic); icicles.push(ic); } });
const iceGround = E.box(400, .12, 30, '#e8f4ff', { rough: .2 }); iceGround.position.set(0, .35, 0); iceGround.visible = false; C.add(iceGround);
const iceBlock = E.mesh(E.facet(new THREE.BoxGeometry(1.3, 2.4, 1.3), .1), new THREE.MeshStandardMaterial({ color: '#9fd4ff', transparent: true, opacity: .32, roughness: .05, flatShading: true, depthWrite: false })); iceBlock.visible = false; C.add(iceBlock);
function cityState(t, o = {}) {
  sunDisc.visible = !!o.sun; flood.forEach(f => f.visible = !!o.flood); torch.visible = !!o.torch;
  const frozen = !!o.frozen; snowCover.forEach(s => s.visible = frozen); icicles.forEach(i => i.visible = frozen); iceGround.visible = frozen; iceBlock.visible = false;
  ST.lamps.forEach(l => l.children[2].material.emissiveIntensity = o.lamps ?? 3);
  ST.blds.forEach(b => b.b.visible = !(o.hideMid && Math.abs(b.x) < 14));
  ST.trees.forEach(tr => tr.children.forEach((m, i) => { if (i > 0) m.material = E.mat(frozen ? '#e8f4ff' : (o.dead ? '#8a7a4a' : '#4f9b3a')); }));
}
// ---- crop field ----
sets.farm = new THREE.Group(); const F = sets.farm;
F.add(E.lowGround(600, 30, '#6a4a2a', 8, 3, 60));
const crops = []; for (let r = 0; r < 12; r++) for (let i = 0; i < 18; i++) { const c = E.mesh(E.facet(new THREE.ConeGeometry(.35, 1.4, 5), .1, r * 30 + i), new THREE.MeshStandardMaterial({ color: '#4fb04a', flatShading: true })); c.position.set(-17 + i * 2, .7, -4 - r * 2.2); F.add(c); crops.push(c); }
const barn = new THREE.Group(); { const b = E.box(8, 6, 8, '#b0322a'); b.position.y = 3; barn.add(b); const r = E.mesh(E.facet(new THREE.CylinderGeometry(0, 6.5, 3, 4)), E.mat('#5a2a1a')); r.rotation.y = Math.PI / 4; r.position.y = 7.5; barn.add(r); } barn.position.set(14, 0, -36); F.add(barn);
const farmLamp = new THREE.PointLight('#ffd9a0', 400, 70, 1.2); farmLamp.position.set(0, 12, -6); F.add(farmLamp); const farmLamp2 = new THREE.PointLight('#a0b8ff', 150, 60, 1.2); farmLamp2.position.set(-10, 8, 6); F.add(farmLamp2);
// ---- underground city ----
sets.under = new THREE.Group(); const U = sets.under;
{ const f = E.box(80, .2, 60, '#4a4652'); f.position.y = -.1; U.add(f);
  const dome = new THREE.Mesh(E.facet(new THREE.SphereGeometry(40, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), 2, 4), new THREE.MeshStandardMaterial({ color: '#3a3440', side: THREE.BackSide, flatShading: true })); U.add(dome);
  E.srand(6); for (let i = 0; i < 14; i++) { const h = E.box(E.rr(3, 6), E.rr(3, 8), E.rr(3, 6), ['#8a8a9a', '#6a7a8a', '#9a8a7a'][i % 3]); const a = i / 14 * Math.PI * 2; h.position.set(Math.cos(a) * 22, 2, Math.sin(a) * 22 - 4); U.add(h); }
  for (let i = 0; i < 20; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.35, 6, 4), K.basic('#ffd06a')); const a = i / 20 * Math.PI * 2; l.position.set(Math.cos(a) * 15, 9 + Math.sin(i) * 2, Math.sin(a) * 15 - 4); U.add(l); }
  const pl = new THREE.PointLight('#ffc070', 80, 60); pl.position.set(0, 14, 0); U.add(pl); }
const news = K.canvasPlane(9, 5, 720, 400); news.m.position.set(0, 7, -18); U.add(news.m);
const confetti = []; for (let i = 0; i < 40; i++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(.3, .18), K.basic(['#ff3fa4', '#ffd23f', '#3cff8a', '#2fd3ff'][i % 4], { side: THREE.DoubleSide })); U.add(c); confetti.push(c); }
function drawNews(t, sun) {
  const g = news.g; g.fillStyle = '#0d1430'; g.fillRect(0, 0, 720, 400); g.fillStyle = '#d8231a'; g.fillRect(0, 0, 720, 70); g.fillStyle = '#fff'; g.font = '900 46px Inter'; g.textAlign = 'center'; g.fillText('ÚLTIMA HORA', 360, 52);
  if (sun) { g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(360, 210, 70 + 6 * Math.sin(t * 6), 0, 7); g.fill(); g.font = '900 52px Inter'; g.fillStyle = '#fff'; g.fillText('¡EL SOL REGRESA!', 360, 360); }
  else { g.fillStyle = '#9ab'; for (let i = 0; i < 5; i++) g.fillRect(80, 120 + i * 50, 560 - (i * 70) % 200, 20); }
  news.t.needsUpdate = true;
}
// ---- space (Earth goes dark) ----
sets.space = new THREE.Group(); const SP = sets.space;
const earth = E.globe(10, { detail: 5 }); SP.add(earth);
const sunBall = new THREE.Mesh(new THREE.IcosahedronGeometry(6, 2), K.basic('#ffd060')); sunBall.position.set(-60, 8, -40); SP.add(sunBall);

// ---- cast ----
const dani = new Stick({ accent: '#ff7a1a', hat: 'cap' });
const crowd = [new Stick({ accent: '#2f7de1', hair: '#3b2a1a' }), new Stick({ accent: '#3cb371', glasses: true }), new Stick({ accent: '#c070e0', hair: '#111', h: 1.7 }), new Stick({ accent: '#f2b632', h: 1.65 }), new Stick({ accent: '#e2483d', hair: '#7a4a20' })];
function bring(set) { for (const s of [dani, ...crowd]) { if (s.group.parent !== set) set.add(s.group); s.group.visible = false; s.shadow.visible = true; } dani.group.visible = true; }
function person(i, x, z, pose, f = 1, y = .3) { const c = crowd[i]; c.group.visible = true; c.set(x, y, z, y); c.draw(Object.assign({ facing: f }, pose)); }
const scarf = (g, J) => { const [x, y] = J.neck; g.fillStyle = '#e2483d'; g.strokeStyle = '#111'; g.lineWidth = 6; g.fillRect(x - 40, y - 6, 80, 26); g.strokeRect(x - 40, y - 6, 80, 26); g.fillRect(x + 10, y + 10, 22, 60); };
K.ENV.frozen = { skyTop: '#8fb8e0', skyBot: '#fbe4d0', fog: ['#e6f0fa', 30, 240], hemiSky: '#eaf4ff', hemiGround: '#9aaabb', hemiI: 1.3, sunI: 1.8, sunColor: '#ffc89a', sunDir: [-.8, .3, .5] };
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: K.ENV[env], update });
const [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(CUT);

// A — HOOK: the sun sinks over the city
S(0, c1, 'city', 'sunset', (t, lt, p) => {
  cityState(t, { sun: true, lamps: .3, hideMid: true }); bring(C); dani.group.visible = false;
  sunDisc.position.y = lerp(70, 25, p);
  E.cam(v3(0, 8, 30), v3(0, 22, -120), 52, -3); E.aimSun(v3(0, 0, 0), 60);
});
// B — it hides... and doesn't come back for a whole year
S(c1, c2, 'space', 'space', (t, lt, p) => {
  bring(SP); dani.group.visible = false;
  const dark = ss(T(1, 'oculta') - .3, T(1, 'oculta') + .5, t);
  sunBall.visible = dark < .95; sunBall.scale.setScalar(1 - dark);
  E.sun.intensity = 3.2 * (1 - dark * .92); E.hemi.intensity = .45 * (1 - dark * .6);
  earth.userData.planet.rotation.y = t * .5; earth.userData.clouds.rotation.y = t * .55;
  E.cam(v3(0, 3, lerp(64, 56, p)), v3(0, 0, 0), 40, 0);
});
// C — Daniel goes out: the world is completely dark
S(c2, c3, 'city', 'dark', (t, lt, p) => {
  cityState(t, { lamps: 0, torch: true }); bring(C);
  const x = -4 + Math.min(lt, 2.4) * 1.1;
  dani.set(x, .3, 4, .3);
  torch.position.set(x + .4, 1.5, 4); torch.target.position.set(x + 6 + Math.sin(t * 2) * 2, 0, 1 + Math.cos(t * 1.4));
  const fl = (g, J) => { const [hx, hy] = J.aR[2]; g.fillStyle = '#222'; g.save(); g.translate(hx, hy); g.rotate(-.3); g.fillRect(-8, -12, 46, 22); g.fillStyle = '#fff6c0'; g.fillRect(36, -14, 10, 26); g.restore(); };
  dani.draw(lt < 2.4 ? Object.assign(E.walkPose(lt, 1.3), { face: 'worried', armR: [-80, 0], extra: fl, look: [1, 0] }) : { face: 'scared', armR: [-80, 0], armL: [30, 60], extra: fl, look: [Math.sin(t * 3), 0] });
  E.cam(v3(x + .6, 2, 10), v3(x + .4, 1.4, 4), 42, 0);
});
// D — everyone thinks it's temporary
S(c3, c4, 'city', 'night', (t, lt, p) => {
  cityState(t, { lamps: 3 }); bring(C);
  dani.set(1, .3, 4, .3); dani.draw({ face: 'worried', look: [-1, 0], blink: E.blinkAt(t) });
  person(0, -1, 3.2, Object.assign({}, E.POSES.hips, { face: 'smile', blink: E.blinkAt(t, 1) }), 1);
  person(1, -2.2, 5, { face: 'cool', glasses: true, armR: [-30, -140] }, 1);
  person(2, 2.6, 2.6, Object.assign({}, E.POSES.wave, { face: 'happy' }), -1);
  E.cam(v3(.2, 2, 13 - lt * .3), v3(.2, 1.5, 3.6), 46, 0); E.aimSun(v3(0, 0, 3), 20);
});
// E — days pass, it gets colder, cities lit artificially
S(c4, c5, 'city', 'night', (t, lt, p) => {
  cityState(t, { lamps: 3, flood: t > T(4, 'iluminadas') - .4, dead: false }); bring(C);
  dani.set(10, .3, 4, .3); dani.draw({ face: 'worried', armL: [60, 120], armR: [-60, -120], extra: t > T(4, 'temperaturas') ? scarf : null, headTilt: Math.sin(t * 40) * 1.5 * ss(T(4, 'bajar'), T(4, 'bajar') + .3, t) });
  const pe = sss(0, 1, ss(T(4, 'ciudades') - .3, T(4, 'artificialmente'), t));
  E.cam(lv([10.5, 2, 11], [-30, 30, 50], pe), lv([10, 1.5, 4], [10, 6, -10], pe), lerp(44, 52, pe), 0); E.aimSun(v3(0, 0, 0), lerp(20, 90, pe));
});
// F — plants die, crops vanish, food gets scarce
S(c5, c6, 'farm', 'night', (t, lt, p) => {
  bring(F);
  const die = ss(T(5, 'morir') - .3, T(5, 'desaparecen'), t), gone = ss(T(5, 'desaparecen') - .2, T(5, 'desaparecen') + .6, t);
  crops.forEach((c, i) => { c.material.color.set(die > (i % 7) / 7 ? '#8a6a2a' : '#4fb04a'); c.scale.set(1, Math.max(.05, 1 - gone * (.4 + (i % 5) * .12)), 1); c.rotation.z = die * .5 * ((i % 3) - 1); });
  dani.set(.5, .3, 1, .3);
  const apple = (g, J) => { if (t < T(5, 'comida') - .2) return; const [x, y] = J.aR[2]; g.fillStyle = '#8a6a2a'; g.strokeStyle = '#111'; g.lineWidth = 5; g.beginPath(); g.arc(x, y - 18, 16, 0, 7); g.fill(); g.stroke(); };
  dani.draw({ face: t > T(5, 'comida') ? 'sad' : 'worried', extra: (g, J) => { scarf(g, J); apple(g, J); }, armR: t > T(5, 'comida') ? [-90, -40] : [-15, -10], look: [.5, .6] });
  E.cam(v3(2, 2.4, 9 - lt * .3), v3(0, 1.2, -6), 50, 0); E.aimSun(v3(0, 0, -6), 30);
});
// G — refuge in an underground city
S(c6, c7, 'under', 'indoor', (t, lt, p) => {
  bring(U); news.m.visible = false; confetti.forEach(c => c.visible = false);
  dani.set(0, 0, 8, 0); dani.draw(Object.assign(E.walkPose(lt, 1.2), { face: 'awe', look: [0, -1], extra: scarf }));
  const pe = sss(0, 1, p);
  E.cam(lv([0, 34, 30], [1, 3, 15], pe), lv([0, 0, 0], [0, 4, 0], pe), lerp(60, 48, pe), 0);
});
// H — months later: incredible news
S(c7, c8, 'under', 'indoor', (t, lt, p) => {
  bring(U); news.m.visible = true; drawNews(t, false); confetti.forEach(c => c.visible = false);
  dani.set(0, 0, -6, 0); dani.draw({ face: 'awe', back: false, look: [0, -1], extra: scarf, blink: E.blinkAt(t) });
  [[-2.5, -7], [2.4, -6.5], [-1.2, -4.6], [1.4, -4.4]].forEach(([x, z], i) => person(i, x, z, { face: 'awe', look: [0, -1] }, 1, 0));
  E.cam(v3(.5, 2.4, 2 - lt * .3), v3(0, 4.2, -18), 46, 0);
});
// I — "the Sun is about to come back!"
S(c8, c9, 'under', 'indoor', (t, lt, p) => {
  bring(U); news.m.visible = true; drawNews(t, true);
  const j = Math.abs(Math.sin(lt * 7));
  dani.set(0, j * .6, -6, 0); dani.draw(Object.assign({}, E.POSES.cheer, { extra: scarf }));
  [[-2.5, -7], [2.4, -6.5], [-1.2, -4.6], [1.4, -4.4]].forEach(([x, z], i) => person(i, x, z, Object.assign({}, E.POSES.cheer), i % 2 ? -1 : 1, Math.abs(Math.sin(lt * 7 + i)) * .5));
  confetti.forEach((c, i) => { c.visible = true; const ph = (lt * .5 + i * .07) % 1; c.position.set(-6 + (i % 10) * 1.3, 9 - ph * 9, -8 + (i % 4)); c.rotation.set(t * 4 + i, t * 3, 0); });
  E.cam(v3(.5, 2.4, .5), v3(0, 3.4, -10), 50, 0);
});
// J — everyone goes out to celebrate... sunrise
S(c9, c10, 'city', 'frozen', (t, lt, p) => {
  const reveal = ss(T(9, 'descubren') - .2, T(9, 'inesperado'), t);
  cityState(t, { sun: true, frozen: true, lamps: 0 }); bring(C);
  sunDisc.position.y = lerp(-10, 12, p);
  dani.set(0, .45, 4, .45); dani.draw(reveal < .5 ? Object.assign({}, E.POSES.cheer, { extra: scarf }) : { face: 'shock', extra: scarf, armL: [150, 20], armR: [-150, -20], mouthOpen: 1 });
  [[-2, 3], [2.2, 3.4], [-3.4, 5], [3.4, 5.2]].forEach(([x, z], i) => person(i, x, z, reveal < .5 ? Object.assign({}, E.POSES.cheer) : { face: 'shock', armL: [150, 20], armR: [-150, -20] }, x < 0 ? 1 : -1, .45));
  const pe = sss(0, 1, reveal);
  E.cam(lv([0, 2, 12], [8, 9, 24], pe), lv([0, 2, 0], [0, 4, -12], pe), lerp(46, 56, pe), 0); E.aimSun(v3(0, 0, 0), lerp(20, 60, pe));
});
// K — the darkness was not the real problem: everything is frozen
S(c10, END, 'city', 'frozen', (t, lt, p) => {
  cityState(t, { sun: true, frozen: true, lamps: 0 }); bring(C); sunDisc.position.y = 12;
  const freeze = ss(T(10, 'problema') - .2, T(10, 'problema') + .6, t);
  dani.set(0, .45, 4, .45); dani.draw({ face: 'scared', extra: scarf, armL: [60, 120], armR: [-60, -120], headTilt: Math.sin(t * 40) * 2 * (1 - freeze) });
  iceBlock.visible = freeze > 0; iceBlock.position.set(0, 1.3, 4); iceBlock.scale.set(1, freeze, 1); iceBlock.position.y = .45 + 1.2 * freeze;
  E.cam(v3(.5, 2.1, lerp(11, 8.5, sss(0, 1, p))), v3(0, 1.6, 4), 40, 0); E.aimSun(v3(0, 0, 4), 20);
});

function thermo(t, x, y, temp, a) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
  E.roundRect(-36, -200, 72, 330, 36); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#111'; ctx.stroke();
  const lvl = clamp((temp + 80) / 120); ctx.fillStyle = temp < 0 ? '#2f9de1' : '#e2483d'; ctx.fillRect(-16, 100 - lvl * 280, 32, lvl * 280); ctx.beginPath(); ctx.arc(0, 130, 50, 0, 7); ctx.fill(); ctx.stroke();
  E.bigText(`${Math.round(temp)}°C`, 0, 230, 80, { color: temp < 0 ? '#9fe0ff' : '#fff' });
  ctx.restore();
}
const video = {
  duration: END, sets, shots, words: WD.filter(w => w.seg !== 0), subY: 1380,
  overlay(t, shot) {
    K.questionTitle(t, ['¿Y SI LA NOCHE', 'DURARA', 'UN AÑO ENTERO?'], c1, ['#fff', '#ffd23f', '#fff']);
    if (shot.a === c1 && t > T(1, 'año') - .3) { const d = Math.floor(1 + 364 * ss(T(1, 'año') - .3, c2, t)); E.bigText(`DÍA ${d}`, W / 2, 420, 120, { color: '#ffd23f', scale: backOut(T(1, 'año') - .3, T(1, 'año'), t) }); }
    if (shot.a === c2 && t > c2 + 2.6) E.bigText('¿HOLA?', W / 2 + 150, 600, 100, { scale: backOut(c2 + 2.6, c2 + 2.8, t), rot: .08 });
    if (shot.a === c3) E.bigText('"YA VA A SALIR"', W / 2, 560, 84, { scale: backOut(c3 + .3, c3 + .5, t), color: '#fff' });
    if (shot.a === c4) { const temp = lerp(20, -25, ss(T(4, 'temperaturas') - .3, T(4, 'ciudades'), t)); thermo(t, 900, 520, temp, ss(T(4, 'temperaturas') - .5, T(4, 'temperaturas'), t)); E.srand(2); if (temp < 5) for (let i = 0; i < 80; i++) { const x = (E.rr(0, W) + Math.sin(t + i) * 30), y = (E.rr(0, H) + t * E.rr(80, 200)) % H; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(x, y, E.rr(3, 7), 0, 7); ctx.fill(); } }
    if (shot.a === c5) { const food = 1 - ss(T(5, 'cultivos'), T(5, 'difícil'), t); E.roundRect(190, 400, 700, 60, 30); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fill(); E.roundRect(196, 406, 688 * food, 48, 24); ctx.fillStyle = food > .3 ? '#5dff7a' : '#ff3f3f'; ctx.fill(); E.bigText('COMIDA', W / 2, 360, 60, {}); }
    if (shot.a === c7) { const m = Math.min(9, 1 + Math.floor((t - c7) * 4)); E.bigText(`MES ${m}`, W / 2, 330, 120, { color: '#ffd23f', scale: backOut(c7, c7 + .2, t) }); }
    if (shot.a === c9 && t > T(9, 'inesperado') - .2) E.bigText('¡¿QUÉ?!', W / 2, 520, 140, { scale: backOut(T(9, 'inesperado') - .2, T(9, 'inesperado'), t), color: '#9fe0ff' });
    if (shot.a === c10) { thermo(t, 900, 480, -73, ss(c10, c10 + .3, t)); E.srand(2); for (let i = 0; i < 90; i++) { const x = (E.rr(0, W) + Math.sin(t + i) * 30), y = (E.rr(0, H) + t * E.rr(80, 200)) % H; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(x, y, E.rr(3, 8), 0, 7); ctx.fill(); } if (t > T(10, 'problema') + .5) E.bigText('¡TODO SE CONGELÓ!', W / 2, 320, 84, { color: '#9fe0ff', scale: backOut(T(10, 'problema') + .5, T(10, 'problema') + .7, t) }); ctx.fillStyle = 'rgba(150,210,255,.12)'; ctx.fillRect(0, 0, W, H); }
    E.vignette(shot.env === K.ENV.dark ? .6 : .35);
    if (t > END - .4) E.flash((t - (END - .4)) / .4, '0,0,0');
  },
};
E.run(video);
