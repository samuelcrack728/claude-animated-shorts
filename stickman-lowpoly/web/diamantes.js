// EL PLANETA DONDE LLUEVEN DIAMANTES
import * as E from './engine.js';
import * as K from './kit.js';
const { THREE, Stick, v3, ss, sss, easeOut, easeIn, backOut, clamp, lerp, shake, rumble, ctx, W, H } = E;
const { WD, T, CUT, END } = await K.timing('diamantes');
const sets = {};
const ENVX = {
  nep: { skyTop: '#06164a', skyBot: '#3f8fe0', fog: ['#2f6cc8', 18, 150], hemiSky: '#a8d8ff', hemiGround: '#1a2a6a', hemiI: 1.1, sunI: 1.6, sunColor: '#cfe8ff', sunDir: [-.5, 1, .6], exposure: 1.1 },
  deep: { skyTop: '#020818', skyBot: '#0b2a6a', fog: ['#0b2a6a', 10, 90], hemiSky: '#7fb0ff', hemiGround: '#050a20', hemiI: .9, sunI: .8, sunColor: '#9fc8ff', sunDir: [0, 1, .4], exposure: 1.15 },
  lab: K.ENV.indoor, space: K.ENV.space, night: K.ENV.night,
};
// ---- diamonds ----
const dGeo = E.facet(new THREE.OctahedronGeometry(1, 0)); dGeo.scale(1, 1.35, 1);
const dMat = new THREE.MeshStandardMaterial({ color: '#e8fbff', emissive: '#6fd8ff', emissiveIntensity: .45, metalness: .3, roughness: .05, flatShading: true });
const diamond = (s = 1) => { const m = new THREE.Mesh(dGeo, dMat); m.scale.setScalar(s); m.castShadow = true; return m; };
function rain(group, n, area, seed) { E.srand(seed); const L = []; for (let i = 0; i < n; i++) { const d = diamond(E.rr(.15, .45)); d.userData = { x: E.rr(-area, area), z: E.rr(-area * 1.5, area * .4), y0: E.rr(0, 30), v: E.rr(5, 9), r: E.rr(1, 4) }; group.add(d); L.push(d); } return L; }
function rainStep(L, t, top = 22, bottom = -2) { for (const d of L) { const u = d.userData, span = top - bottom; d.position.set(u.x, top - ((u.y0 + t * u.v) % span), u.z); d.rotation.set(t * u.r, t * u.r * .7, 0); } }
// ---- Neptune atmosphere with a probe platform ----
sets.atmo = new THREE.Group(); const AT = sets.atmo;
const cloudM = [E.mat('#a9d4ff', { rough: 1 }), E.mat('#7fb4f0', { rough: 1 }), E.mat('#cfe6ff', { rough: 1 })];
E.srand(3);
for (let i = 0; i < 60; i++) { const c = new THREE.Group(); for (let k = 0; k < 4; k++) { const b = E.mesh(E.facet(new THREE.IcosahedronGeometry(E.rr(1.5, 3), 0), .5, i * 7 + k), cloudM[(i + k) % 3], false); b.position.set(k * 2.2 - 3, E.rr(-.5, .5), E.rr(-1, 1)); c.add(b); } const a = E.rr(0, Math.PI * 2), r = E.rr(14, 70); c.position.set(Math.cos(a) * r, E.rr(-14, -3) + (i % 3 ? 0 : E.rr(12, 30)), Math.sin(a) * r - 10); c.scale.setScalar(E.rr(1, 2.2)); AT.add(c); }
const deck = new THREE.Group(); { const top = E.mesh(new THREE.CylinderGeometry(4, 3.2, .6, 6), E.mat('#c8ccd6', { metal: .4, rough: .4 })); top.position.y = -.3; deck.add(top); const pod = E.mesh(new THREE.CylinderGeometry(1.2, 2.4, 2, 6), E.mat('#8a90a0', { metal: .5 })); pod.position.y = -1.6; deck.add(pod); for (let i = 0; i < 6; i++) { const l = E.box(.12, .12, .12, i % 2 ? '#ff5a36' : '#5ad0ff', { emissive: i % 2 ? '#ff5a36' : '#5ad0ff', ei: 2 }); const a = i / 6 * Math.PI * 2; l.position.set(Math.cos(a) * 3.7, .05, Math.sin(a) * 3.7); deck.add(l); } const ant = E.box(.1, 2.4, .1, '#666'); ant.position.set(2.6, 1.2, -1.5); deck.add(ant); const dish = E.mesh(new THREE.ConeGeometry(.6, .4, 8, 1, true), E.mat('#ddd', { side: THREE.DoubleSide })); dish.position.set(2.6, 2.5, -1.5); dish.rotation.x = Math.PI; deck.add(dish); }
AT.add(deck);
const atRain = rain(AT, 120, 10, 5);
const pile = new THREE.Group(); { E.srand(8); for (let i = 0; i < 26; i++) { const d = diamond(E.rr(.15, .35)); d.position.set(E.rr(-1.6, 1.6), .15, E.rr(-.6, 1.6)); d.rotation.set(E.rr(0, 3), E.rr(0, 3), 1.3); pile.add(d); } } AT.add(pile);
// ---- space: Neptune ----
sets.space = new THREE.Group(); const SP = sets.space;
const nep = (() => {
  const geo = new THREE.IcosahedronGeometry(10, 4).toNonIndexed(); const p = geo.attributes.position, cols = [];
  const A = new THREE.Color('#2f5fd8'), B = new THREE.Color('#4f8ff0'), C = new THREE.Color('#9fd0ff'), D = new THREE.Color('#14328a');
  for (let i = 0; i < p.count; i += 3) { const cy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 30, cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 30, cz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 30; const n = Math.sin(cy * 14 + E.noise3(cx * 3, cy * 3, cz * 3) * 3); let c = n > .8 ? C : n > -.1 ? B : A; if (Math.hypot(cx - .55, cy + .25, cz - .75) < .22) c = D; for (let k = 0; k < 3; k++) cols.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
  const g = new THREE.Group(); g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .7, transparent: true })));
  g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(10.6, 3), new THREE.MeshBasicMaterial({ color: '#7fc0ff', transparent: true, opacity: .2, side: THREE.BackSide })));
  const ring = new THREE.Mesh(new THREE.RingGeometry(13, 13.4, 64), new THREE.MeshBasicMaterial({ color: '#9fb8d0', transparent: true, opacity: .35, side: THREE.DoubleSide })); ring.rotation.x = Math.PI / 2.3; g.add(ring);
  return g;
})(); SP.add(nep);
// cutaway: the interior with diamonds sinking toward the core (shown in the interior shot)
const core = E.mesh(E.facet(new THREE.IcosahedronGeometry(3.2, 1), .3), E.mat('#ffb050', { emissive: '#ff7a20', ei: 1.4 }), false); core.visible = false; SP.add(core);
// ---- the deep column (camera sinks with the diamonds) ----
sets.deep = new THREE.Group(); const DP = sets.deep;
const layers = []; for (let i = 0; i < 9; i++) { const g = new THREE.Group(); E.srand(30 + i); for (let k = 0; k < 14; k++) { const b = E.mesh(E.facet(new THREE.IcosahedronGeometry(E.rr(2, 4), 0), .6, i * 20 + k), E.mat(i < 4 ? '#5f9fe8' : i < 7 ? '#2f5fb8' : '#1a2f80', { rough: 1, opacity: .75 }), false); const a = k / 14 * Math.PI * 2; b.position.set(Math.cos(a) * E.rr(9, 18), E.rr(-1, 1), Math.sin(a) * E.rr(9, 18)); g.add(b); } g.position.y = -i * 14; DP.add(g); layers.push(g); }
const glowCore = E.mesh(E.facet(new THREE.IcosahedronGeometry(14, 1), 1), E.mat('#ffb050', { emissive: '#ff8a30', ei: 1.6 }), false); glowCore.position.y = -150; DP.add(glowCore);
E.srand(41); const sink = []; for (let i = 0; i < 90; i++) { const d = diamond(E.rr(.2, .55)); d.userData = { x: E.rr(-7, 7), z: E.rr(-9, 3), y0: E.rr(0, 40), v: E.rr(10, 16), r: E.rr(1, 3) }; DP.add(d); sink.push(d); }
// ---- lab with a hydraulic press ----
const RM = K.makeRoom({ wall: '#e8eef5', wall2: '#dfe6ee', blanket: '#5ad0ff', poster: '#2f6fe0' }); sets.lab = RM.G; RM.bed.visible = false;
const press = new THREE.Group(); { const base = E.box(3, .5, 2, '#5a6070'); base.position.y = .25; press.add(base); for (const x of [-1.3, 1.3]) { const c = E.box(.35, 4.6, .35, '#7a8090'); c.position.set(x, 2.5, 0); press.add(c); } const top = E.box(3, .6, 2, '#5a6070'); top.position.y = 4.9; press.add(top); const anvil = E.box(1.4, .3, 1.2, '#2a2e38'); anvil.position.y = .65; press.add(anvil); }
const piston = new THREE.Group(); { const rod = E.box(.4, 2.4, .4, '#c0c6d0', { metal: .6 }); rod.position.y = 1.2; piston.add(rod); const plate = E.box(1.4, .35, 1.2, '#ff5a36'); piston.add(plate); } press.add(piston);
const carbon = E.mesh(E.facet(new THREE.DodecahedronGeometry(.45, 0), .2, 3), E.mat('#1a1a1a', { rough: 1 })); carbon.position.y = 1.2; press.add(carbon);
const labDiamond = diamond(.4); labDiamond.position.y = 1.25; press.add(labDiamond);
press.position.set(1.1, 0, -1.6); press.scale.setScalar(.8); RM.G.add(press);
// ---- night field with a telescope ----
sets.field = new THREE.Group(); const FD = sets.field;
FD.add(E.lowGround(800, 30, '#2f5a3a', 12, 6, 60));
for (let i = 0; i < 12; i++) { const p = E.pine(E.rr(1.2, 2)); p.position.set(E.rr(-40, 40), 0, -E.rr(18, 60)); FD.add(p); }
const scope = new THREE.Group(); { const tube = E.mesh(new THREE.CylinderGeometry(.22, .3, 2.4, 10), E.mat('#e8e8f0', { metal: .3 })); tube.rotation.z = -1.0; tube.position.set(.2, 1.9, 0); scope.add(tube); for (const a of [0, 2.1, 4.2]) { const l = E.box(.06, 1.8, .06, '#333'); l.position.set(Math.cos(a) * .4, .85, Math.sin(a) * .4); l.rotation.set(Math.sin(a) * .25, 0, -Math.cos(a) * .25); scope.add(l); } }
scope.position.set(1.2, 0, 1); FD.add(scope);
const nepDot = new THREE.Mesh(new THREE.SphereGeometry(6, 16, 12), K.basic('#5f9fff')); nepDot.position.set(160, 260, -500); FD.add(nepDot);

// ---- cast ----
const ana = new Stick({ accent: '#ff7a3a' });
const helmet = (g, J) => { const [x, y] = J.head; g.save(); g.beginPath(); g.arc(x, y, 86, 0, 7); g.fillStyle = 'rgba(170,220,255,.22)'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#e8f4ff'; g.stroke(); g.beginPath(); g.arc(x - 30, y - 34, 18, Math.PI, 1.6 * Math.PI); g.lineWidth = 7; g.strokeStyle = '#ffffff'; g.stroke(); g.restore(); const [nx, ny] = J.neck; g.fillStyle = '#ff7a3a'; g.strokeStyle = '#111'; g.lineWidth = 6; g.fillRect(nx - 34, ny + 30, 68, 60); g.strokeRect(nx - 34, ny + 30, 68, 60); };
const umbrella = (g, J) => { helmet(g, J); const [x, y] = J.aR[2]; const cx = J.head[0] + 20; g.strokeStyle = '#111'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, y); const hy = J.head[1]; g.lineTo(cx, hy - 95); g.stroke(); g.beginPath(); g.moveTo(cx - 215, hy - 85); g.quadraticCurveTo(cx, hy - 330, cx + 215, hy - 85); g.closePath(); g.fillStyle = '#ff3f7a'; g.fill(); g.lineWidth = 8; g.stroke(); };
const prof = new Stick({ accent: '#ffffff', glasses: true, hair: '#999999' });
function bring(set, who = [ana]) { for (const s of [ana, prof]) { if (s.group.parent !== set) set.add(s.group); s.group.visible = who.includes(s); } }
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENVX[env], update });
const [c1, c2, c3, c4, c5, c6, c7, c8] = [1, 2, 3, 4, 5, 6, 7, 8].map(CUT);

// A — HOOK: diamonds already hammering her umbrella on frame 1
S(0, c1, 'atmo', 'nep', (t, lt) => {
  bring(AT); rainStep(atRain, t + 2); ana.set(0, 0, 0, 0);
  ana.draw({ face: t < .8 ? 'shock' : 'awe', armR: [-120, -40], armL: [50, 60], extra: umbrella, mouthOpen: 1, headTilt: Math.sin(t * 25) * 2 * (1 - clamp(t)) });
  const z = lerp(4.6, 6.2, sss(0, c1, t)); E.cam(v3(Math.sin(t * .4) * 1.2, 1.2, z), v3(0, 1.45, 0), 50, shake(t, 0, 1.4, .5) + shake(t, 1.2, .6, .3)); E.aimSun(v3(0, 0, 0), 15);
});
// B — it's Neptune
S(c1, c2, 'space', 'space', (t, lt) => {
  core.visible = false; nep.children[0].visible = true; nep.rotation.y = t * .15; const p = clamp(lt / (c2 - c1));
  E.cam(v3(-6 + p * 3, 3, lerp(70, 34, sss(0, 1, p))), v3(0, 0, 0), 40, 0); E.aimSun(v3(0, 0, 0), 20);
});
// C — so strange it could turn its carbon into diamonds: cutaway into the planet
const tDia = T(2, 'diamantes');
S(c2, c3, 'space', 'space', (t, lt) => {
  nep.rotation.y = t * .15; const open = ss(c2, c2 + 1.2, t); core.visible = true;
  nep.children[0].material.opacity = 1 - open * .7; nep.children[1].visible = open < .5;
  E.cam(v3(-2, 2, lerp(40, 30, sss(c2, c3, t))), v3(0, 0, 0), 40, 0);
});
// D — scientists: pressure + temperature squeeze carbon into diamond
const tComp = T(3, 'comprima'), tForm = T(3, 'diamantes');
S(c3, c4, 'lab', 'lab', (t, lt) => {
  bring(RM.G, [prof]); nep.children[0].material.opacity = 1;
  const down = ss(T(3, 'presión') - .2, tComp + .3, t); piston.position.y = lerp(3.8, 1.75, down);
  const made = t > tForm - .1; carbon.visible = !made; labDiamond.visible = made; labDiamond.rotation.y = t * 2; carbon.scale.setScalar(1 - down * .4);
  if (made) piston.position.y = lerp(1.75, 3.6, ss(tForm - .1, tForm + .5, t));
  prof.set(-1.3, 0, -.2, 0); prof.draw(made ? Object.assign({}, E.POSES.cheer, { face: 'happy' }) : Object.assign({}, E.POSES.point, { face: 'cool', facing: -1 }));
  E.cam(v3(0, 2.2, 9.5 - lt * .2), v3(0, 1.7, -1), 46, shake(t, tComp + .3, .5, .3));
});
// E — here comes the most incredible part: punch-in on her
S(c4, c5, 'atmo', 'nep', (t, lt) => {
  bring(AT); rainStep(atRain, t); ana.set(0, 0, 0, 0); ana.draw({ face: 'awe', armL: [150, 20], armR: [-150, -20], extra: helmet, mouthOpen: 1, look: [0, .6] });
  E.cam(v3(0, 1.6, lerp(6, 4.2, easeOut(0, .6, lt))), v3(0, 1.45, 0), 44, 0); E.aimSun(v3(0, 0, 0), 15);
});
// F — they sink into the depths like endless rain: the camera falls with them
S(c5, c6, 'deep', 'deep', (t, lt) => {
  const cy = -lt * 24; for (const d of sink) { const u = d.userData; d.position.set(u.x, cy + 20 - ((u.y0 + lt * u.v * .5) % 40), u.z); d.rotation.set(t * u.r, t * u.r * .7, 0); }
  const k = clamp(lt / (c6 - c5)); E.scene.fog.color.set(new THREE.Color('#2f6cc8').lerp(new THREE.Color('#ff8a30'), k * .55));
  E.cam(v3(Math.sin(lt * .5) * 2, cy, 12), v3(0, cy - 4, 0), 50, Math.sin(lt) * 4); E.aimSun(v3(0, cy, 0), 20);
});
// G — but there's a catch
S(c6, c7, 'field', 'night', (t, lt) => {
  bring(FD); ana.set(-.6, 0, 1, 0); ana.draw(Object.assign({}, E.POSES.point, { armR: [-170, 20], face: 'worried', look: [.5, .5], blink: E.blinkAt(t) }));
  E.cam(v3(0, 1.8, 6), v3(0, 1.8, 1), 42, 0); E.aimSun(v3(0, 0, 0), 15);
});
// H — nobody has observed it directly
S(c7, c8, 'field', 'night', (t, lt) => {
  bring(FD); ana.set(-.4, 0, 1, 0); ana.draw({ face: 'worried', armR: [-70, -40], armL: [50, 60], look: [1, .8], lean: 8 });
  E.cam(v3(-3, 1.4, 5.5), v3(.5, 2.4, 0), 46, 0); E.aimSun(v3(0, 0, 0), 15);
});
// I — can you imagine? She sits on a pile of diamonds
S(c8, END, 'atmo', 'nep', (t, lt) => {
  bring(AT); rainStep(atRain, t); ana.set(0, .35, .6, .3); ana.draw(Object.assign({}, E.POSES.sit, { face: 'happy', armR: [-150, 20], armL: [40, 60], extra: helmet, blink: E.blinkAt(t) }));
  const a = lt * .25; E.cam(v3(Math.sin(a) * 6.5, 2.2, Math.cos(a) * 6.5), v3(0, 1.3, 0), 44, 0); E.aimSun(v3(0, 0, 0), 15);
});

// ---- overlays ----
function gauge(label, v, x, y, col) { ctx.save(); ctx.translate(x, y); E.roundRect(-220, -60, 440, 120, 30); ctx.fillStyle = 'rgba(15,15,25,.85)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = col; ctx.stroke(); ctx.fillStyle = '#bbb'; ctx.font = '800 28px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(label, -190, -22); ctx.fillStyle = '#333'; ctx.fillRect(-190, 12, 380, 26); ctx.fillStyle = col; ctx.fillRect(-190, 12, 380 * v, 26); ctx.restore(); }
function scopeView(t, a) { ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 520); ctx.beginPath(); ctx.arc(0, 0, 260, 0, 7); ctx.fillStyle = '#02040c'; ctx.fill(); ctx.save(); ctx.clip(); ctx.filter = 'blur(10px)'; ctx.beginPath(); ctx.arc(Math.sin(t * 3) * 8, 0, 50, 0, 7); ctx.fillStyle = '#4f8ff0'; ctx.fill(); ctx.filter = 'none'; ctx.restore(); ctx.lineWidth = 14; ctx.strokeStyle = '#222'; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.moveTo(-260, 0); ctx.lineTo(260, 0); ctx.moveTo(0, -260); ctx.lineTo(0, 260); ctx.stroke(); ctx.restore(); }
const video = {
  duration: END, sets, shots, words: WD, subY: 1400,
  overlay(t, shot) {
    if (t < c1) { E.flash(.9 * (1 - t / .2)); E.bigText('LLUVIA DE', W / 2, 290, 96, { scale: backOut(0, .2, t) }); E.bigText('DIAMANTES', W / 2, 410, 124, { color: '#7fe8ff', glow: '#7fe8ff', scale: backOut(.1, .32, t) }); }
    if (shot.a === c1) { const a = backOut(T(1, 'neptuno') - .1, T(1, 'neptuno') + .15, t); E.bigText('NEPTUNO', W / 2, 400, 130, { color: '#7fb8ff', scale: a }); if (t > T(1, 'neptuno')) E.bigText('a 4.500 millones de km', W / 2, 520, 52, { alpha: a, color: '#ddd' }); }
    if (shot.a === c2) { if (t > T(2, 'carbono') - .1 && t < tDia - .1) E.bigText('CARBONO', W / 2, 420, 110, { color: '#bbb', scale: backOut(T(2, 'carbono') - .1, T(2, 'carbono') + .1, t) }); if (t > tDia - .1) { E.flash(.6 * (1 - clamp((t - tDia + .1) / .3))); E.bigText('= DIAMANTES', W / 2, 420, 110, { color: '#7fe8ff', glow: '#7fe8ff', scale: backOut(tDia - .1, tDia + .1, t) }); } }
    if (shot.a === c3) { gauge('PRESIÓN', ss(T(3, 'presión') - .3, tComp, t), W / 2, 230, '#ff5a36'); gauge('TEMPERATURA', ss(T(3, 'temperatura') - .3, tComp + .3, t), W / 2, 380, '#ffb030'); if (t > tForm - .1) E.flash(.7 * (1 - clamp((t - tForm + .1) / .3))); }
    if (shot.a === c4) { E.speedLines(t, .5, 'radial'); E.bigText('LO MÁS INCREÍBLE', W / 2, 380, 90, { color: '#ffd23f', scale: backOut(c4 + .1, c4 + .3, t), rot: -.04 }); }
    if (shot.a === c5) { const km = Math.round(lerp(0, 7000, clamp((t - c5) / (c6 - c5)))); K.counter('PROFUNDIDAD', `${km.toLocaleString('es-ES')} km`, W / 2, 260, { color: '#7fe8ff', scale: backOut(c5, c5 + .2, t) }); }
    if (shot.a === c6) E.bigText('UN DETALLE...', W / 2, 420, 110, { color: '#ffd23f', scale: backOut(c6 + .1, c6 + .3, t) });
    if (shot.a === c7) { scopeView(t, ss(c7, c7 + .3, t)); if (t > T(7, 'directamente') - .1) { const a = backOut(T(7, 'directamente') - .1, T(7, 'directamente') + .1, t); ctx.save(); ctx.translate(W / 2, 560); ctx.rotate(-.18); ctx.scale(a, a); E.roundRect(-330, -70, 660, 140, 20); ctx.lineWidth = 12; ctx.strokeStyle = '#ff3f3f'; ctx.stroke(); ctx.fillStyle = '#ff3f3f'; ctx.font = '900 64px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('NUNCA VISTO', 0, 4); ctx.restore(); } }
    if (shot.a === c8) E.bigText('?', W / 2 + 250, 470 + Math.sin(t * 3) * 10, 200, { color: '#7fe8ff', scale: backOut(c8 + .4, c8 + .6, t), rot: .15 });
    E.vignette(.3);
    if (t > END - .4) E.flash((t - (END - .4)) / .4, '0,0,0');
  },
};
E.run(video);
