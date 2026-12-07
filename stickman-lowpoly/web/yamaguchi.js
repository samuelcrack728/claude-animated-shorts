// EL HOMBRE QUE SOBREVIVIÓ A DOS BOMBAS ATÓMICAS (Tsutomu Yamaguchi) — told without gore
import * as E from './engine.js';
import * as K from './kit.js';
const { THREE, Stick, v3, ss, sss, easeOut, easeIn, backOut, clamp, lerp, shake, rumble, ctx, W, H } = E;
const { WD, T, CUT, END } = await K.timing('yamaguchi');
const sets = {};
const ENVX = Object.assign({}, K.ENV, {
  morning: { skyTop: '#4f8fe0', skyBot: '#f4e6c8', fog: ['#e8dcc0', 70, 360], hemiSky: '#ffeed8', hemiGround: '#6a5a48', hemiI: 1.1, sunI: 2.4, sunColor: '#fff0d0', sunDir: [-.5, .8, .6] },
  smoke: { skyTop: '#3a2a26', skyBot: '#b0704a', fog: ['#8a5a40', 60, 420], hemiSky: '#e0a080', hemiGround: '#3a2a20', hemiI: .9, sunI: 1.3, sunColor: '#ffa060', sunDir: [-.6, .6, .6] },
  dusk: { skyTop: '#3a3a7a', skyBot: '#ffb880', fog: ['#e8a080', 60, 360], hemiSky: '#ffd8c0', hemiGround: '#5a4a40', hemiI: 1.0, sunI: 2.0, sunColor: '#ffb070', sunDir: [-.9, .3, .5] },
  dim: { skyTop: '#101018', skyBot: '#202030', fog: null, hemiSky: '#8090b0', hemiGround: '#202020', hemiI: .5, sunI: .6, sunColor: '#c0c8ff', sunDir: [.3, .9, .6], exposure: 1.1 },
});
// ---------- mushroom cloud ----------
function mushroom() {
  const g = new THREE.Group(); const fire = E.mat('#ffb060', { emissive: '#ff7a20', ei: 1.4 });
  const stem = new THREE.Group(); for (let i = 0; i < 9; i++) { const b = E.mesh(E.facet(new THREE.IcosahedronGeometry(6 - i * .25, 0), 1.5, i), i < 3 ? fire : E.mat(i % 2 ? '#c8b8a8' : '#a89888', { rough: 1 }), false); b.position.set(Math.sin(i) * 1.2, i * 6, Math.cos(i) * 1.2); stem.add(b); } g.add(stem);
  const cap = new THREE.Group(); E.srand(4); for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, r = E.rr(6, 16); const b = E.mesh(E.facet(new THREE.IcosahedronGeometry(E.rr(6, 10), 0), 2, i + 30), E.mat(i % 3 ? '#d8c8b8' : '#ffc890', { rough: 1, emissive: i % 3 ? '#000000' : '#ff8a30', ei: .5 }), false); b.position.set(Math.cos(a) * r, E.rr(-3, 5), Math.sin(a) * r); cap.add(b); } cap.position.y = 56; g.add(cap);
  const ring = E.mesh(new THREE.TorusGeometry(18, 3, 5, 14), E.mat('#e0d0c0', { rough: 1 }), false); ring.rotation.x = Math.PI / 2; ring.position.y = 32; g.add(ring);
  g.userData = { stem, cap, ring };
  return g;
}
function grow(m, k) { const { stem, cap, ring } = m.userData; stem.scale.set(1, clamp(k * 1.5), 1); cap.position.y = 56 * clamp(k * 1.5); cap.scale.setScalar(.3 + .9 * k); ring.scale.setScalar(.3 + k); ring.visible = k > .2; m.visible = k > 0; }
// ---------- a 1940s Japanese town ----------
function town(seed) {
  const G = new THREE.Group(); G.add(E.lowGround(1000, 40, '#9a9a68', 10, seed, 120));
  const road = E.box(400, .08, 8, '#b8a88a'); road.position.y = .04; road.castShadow = false; G.add(road);
  E.srand(seed);
  for (const side of [-1, 1]) for (let x = -120; x < 120;) {
    const w = E.rr(5, 8), d = E.rr(5, 7), h = E.rr(3, 5.5), z = side < 0 ? -7 - d / 2 : 7 + d / 2 + 12;
    const hs = new THREE.Group(); const b = E.box(w, h, d, ['#d8c8a8', '#c8b090', '#e0d4bc', '#b8a080'][Math.floor(E.rnd() * 4)]); b.position.y = h / 2; hs.add(b);
    const roof = E.mesh(E.facet(new THREE.CylinderGeometry(0, Math.max(w, d) * .82, 2.2, 4)), E.mat('#3a3e48')); roof.rotation.y = Math.PI / 4; roof.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); roof.position.y = h + 1.1; hs.add(roof);
    for (let i = 0; i < 2; i++) { const wn = E.box(1, 1.2, .1, '#5a4a3a'); wn.position.set(-w / 4 + i * w / 2, h * .55, d / 2 * -side + .05 * -side); hs.add(wn); }
    hs.position.set(x + w / 2, 0, z); G.add(hs); x += w + E.rr(.5, 2);
  }
  for (let i = 0; i < 16; i++) { const p = E.box(.25, 7, .25, '#5a4030'); p.position.set(-100 + i * 13, 3.5, -4.6); G.add(p); const cb = E.box(.1, .1, 13, '#222'); cb.rotation.y = Math.PI / 2; cb.position.set(-93.5 + i * 13, 6.6, -4.6); G.add(cb); }
  for (let i = 0; i < 6; i++) { const m = E.box(E.rr(14, 30), E.rr(30, 55), 12, '#7a8a6a'); m.position.set(-150 + i * 60, -6, -260); G.add(m); }
  return G;
}
sets.hiro = town(3); const HI = sets.hiro;
const cloud1 = mushroom(); cloud1.position.set(-30, 0, -150); HI.add(cloud1);
sets.naga = town(11); const NA = sets.naga;
const cloud2 = mushroom(); cloud2.position.set(40, 0, -150); NA.add(cloud2);
// ---------- office in Nagasaki ----------
const RM = K.makeRoom({ wall: '#d8cbb0', wall2: '#e0d4bc', poster: '#8a6a4a' }); sets.office = RM.G; RM.bed.visible = false; RM.monitor.m.visible = false; RM.monitor.m.parent.children.forEach(o => { if (o.geometry && o.geometry.parameters && o.geometry.parameters.width === 1.7) o.visible = false; });
const win = K.canvasPlane(3.2, 2, 320, 200); win.m.position.set(2.6, 3.5, -3.83); RM.G.add(win.m);
// ---------- train ride ----------
sets.rail = new THREE.Group(); const RL = sets.rail;
RL.add(E.lowGround(1400, 50, '#7aa84e', 18, 9, 30));
const bed = E.box(800, .3, 4, '#8a7a6a'); bed.position.y = .15; RL.add(bed); for (const z of [-.8, .8]) { const r = E.box(800, .12, .12, '#555'); r.position.set(0, .36, z); RL.add(r); }
for (let i = 0; i < 40; i++) { const t = E.pine(E.rr(1.2, 2.4)); t.position.set(-300 + i * 15 + E.rr(-4, 4), 0, (i % 2 ? -1 : 1) * E.rr(10, 30)); RL.add(t); }
for (let i = 0; i < 5; i++) { const m = E.mesh(E.facet(new THREE.ConeGeometry(E.rr(40, 70), E.rr(30, 60), 7), 6, i), E.mat('#5a7a4a'), false); m.position.set(-300 + i * 140, 0, -180); RL.add(m); }
const train = new THREE.Group(); { for (let i = 0; i < 4; i++) { const car = E.box(8, 3, 3, i ? '#5a3a2a' : '#222428'); car.position.set(-i * 8.6, 2, 0); train.add(car); if (i) for (let k = 0; k < 4; k++) { const w = E.box(1.1, .9, .05, '#f4e0a0', { emissive: '#ffe0a0', ei: .4 }); w.position.set(-i * 8.6 - 3 + k * 2, 2.4, 1.53); train.add(w); } } const ch = E.mesh(new THREE.CylinderGeometry(.5, .6, 1.6, 8), E.mat('#111')); ch.position.set(2.6, 4.2, 0); train.add(ch); }
RL.add(train);
const steam = []; for (let i = 0; i < 10; i++) { const s = E.mesh(E.facet(new THREE.IcosahedronGeometry(.8, 0)), E.mat('#f0f0f0', { rough: 1 }), false); RL.add(s); steam.push(s); }
// ---------- dark stage ----------
sets.stage = new THREE.Group(); const SG = sets.stage; { const f = E.box(40, .2, 40, '#1a1a22'); f.position.y = -.1; SG.add(f); }
const spot = new THREE.SpotLight('#fff0d0', 60, 30, .45, .6); spot.position.set(0, 10, 3); spot.target.position.set(0, 0, 0); SG.add(spot, spot.target);

// ---------- cast ----------
const yama = new Stick({ accent: '#e8e0d0', tie: '#3a3a6a', hair: '#222' });
const boss = new Stick({ accent: '#6a5a4a', tie: '#7a2a2a', glasses: true, hair: '#555' });
function bring(set, who = [yama]) { for (const s of [yama, boss]) { if (s.group.parent !== set) set.add(s.group); s.group.visible = who.includes(s); } }
let hurt = false;
const bandage = (g, J) => { if (!hurt) return; const [x, y] = J.head; g.strokeStyle = '#ffffff'; g.lineWidth = 16; g.beginPath(); g.ellipse(x, y - 22, 62, 18, -.1, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); g.strokeStyle = '#ddd'; g.lineWidth = 3; g.stroke(); const [ax, ay] = J.aL[1]; g.strokeStyle = '#ffffff'; g.lineWidth = 26; g.beginPath(); g.moveTo(ax - 10, ay - 10); g.lineTo(ax + 6, ay + 22); g.stroke(); };
const pose = (p) => Object.assign({ extra: bandage }, p);
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENVX[env], update });
const [c1, c2, c3, c4, c5, c6, c7, c8, c9] = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(CUT);
const tB1 = T(2, 'bomba'), tB2 = T(6, 'explotó'), tAgo9 = T(6, '9');

// A — HOOK: silhouette in front of a rising mushroom cloud
S(0, c1, 'hiro', 'smoke', (t, lt) => {
  bring(HI); hurt = false; grow(cloud1, .75 + t * .08); yama.set(0, 0, 2, 0); yama.draw(pose({ face: 'shock', look: [-.6, .6], armL: [40, 60], armR: [-30, -30], back: false }));
  E.cam(v3(1.2, 1.0, 7 - t * .3), v3(-4, 9 + t * .5, -40), 56, rumble(t, .6) + shake(t, 0, 1.6, .5)); E.aimSun(v3(0, 0, 2), 20);
});
// B — his name was Tsutomu Yamaguchi
S(c1, c2, 'stage', 'dim', (t, lt) => {
  bring(SG); hurt = false; yama.set(0, 0, 0, 0); yama.draw(pose({ face: 'smile', blink: E.blinkAt(t), armL: [10, 10], armR: [-10, -10] }));
  E.cam(v3(0, 1.7, 5 - lt * .3), v3(0, 1.4, 0), 42, 0);
});
// C — 6 August 1945, Hiroshima: a normal morning, then the flash
S(c2, c3, 'hiro', 'morning', (t, lt) => {
  bring(HI); const after = t > tB1 - .05; grow(cloud1, after ? ss(tB1, tB1 + 1.6, t) * .8 : 0);
  const x = -6 + Math.min(t, tB1) * .9 - c2 * .9; yama.set(x, 0, 1.5, 0);
  yama.draw(after ? pose({ face: 'shock', armL: [150, 20], armR: [-150, -20], facing: -1, lean: -10 }) : pose(Object.assign(E.walkPose(t, 1.2), { face: 'neutral', blink: E.blinkAt(t) })));
  E.cam(v3(x + 1.2, 1.5, 7), v3(x - .8, 2.6, -10), 50, shake(t, tB1, 2, .9)); E.aimSun(v3(x, 0, 0), 25);
});
// D — badly hurt, but he survived: he gets back up, bandaged
S(c3, c4, 'hiro', 'smoke', (t, lt) => {
  bring(HI); hurt = true; grow(cloud1, .9); const up = ss(T(3, 'consiguió') - .2, T(3, 'sobrevivir') + .2, t);
  yama.set(0, 0, 2, 0); yama.draw(pose({ face: up > .5 ? 'worried' : 'pain', rot: lerp(85, 0, up), legL: [lerp(80, 6, up), 0], legR: [lerp(70, -6, up), 0], armR: [-20, -30] }));
  E.cam(v3(lerp(1, .2, up), 1.6, 5.6), v3(lerp(1, 0, up), lerp(.5, 1.2, up), 2), 44, 0); E.aimSun(v3(0, 0, 2), 20);
});
// E — but the most incredible part was still to come
S(c4, c5, 'stage', 'dim', (t, lt) => {
  bring(SG); hurt = true; yama.set(0, 0, 0, 0); yama.draw(pose({ face: 'worried', look: [0, -.4], armL: [10, 10], armR: [-10, -10], blink: E.blinkAt(t) }));
  E.cam(v3(0, 1.6, lerp(5, 3.2, sss(c4, c5, t))), v3(0, 1.45, 0), 40, 0);
});
// F — he travels back home to Nagasaki
S(c5, c6, 'rail', 'morning', (t, lt) => {
  const x = -40 + lt * 14; train.position.set(x, .4, 0);
  steam.forEach((s, i) => { const p = ((lt * 1.4 + i / 10) % 1); s.position.set(x + 2.6 - p * 14, 5 + p * 5, 0); s.scale.setScalar(.5 + p * 2.5); });
  E.cam(v3(x + 8, 5, 22), v3(x - 6, 2.5, 0), 46, 0); E.aimSun(v3(x, 0, 0), 30);
});
// G — 9 August: telling his boss about Hiroshima… a second bomb
S(c6, c7, 'office', 'indoor', (t, lt) => {
  bring(RM.G, [yama, boss]); hurt = true; const after = t > tB2 - .05;
  const g = win.g; g.fillStyle = after ? '#ffffff' : '#8fc0f0'; g.fillRect(0, 0, 320, 200); if (!after) { g.fillStyle = '#6a8a5a'; g.fillRect(0, 140, 320, 60); } win.t.needsUpdate = true;
  boss.set(-2.3, 0, -.9, 0); boss.draw(after ? { face: 'shock', armL: [150, 20], armR: [-150, -20] } : { face: 'worried', facing: 1, armL: [40, -110], armR: [-40, 110], blink: E.blinkAt(t, 2) });
  const talk = !after && Math.sin(t * 12) > 0;
  yama.set(.1, 0, -.6, 0); yama.draw(pose(after ? { face: 'shock', armL: [150, 20], armR: [-150, -20], facing: 1, lean: -12 } : { face: 'worried', facing: -1, armR: [-70, -50], armL: [20, 20], mouthOpen: talk ? 1 : 0 }));
  E.cam(v3(-1.1, 1.9, 6.4), v3(-1.1, 1.6, -.7), 46, shake(t, tB2, 2.2, .9));
});
// H — and he survived AGAIN
S(c7, c8, 'naga', 'smoke', (t, lt) => {
  bring(NA); hurt = true; grow(cloud2, .9); yama.set(0, 0, 2, 0); yama.draw(pose({ face: 'shock', armL: [150, 20], armR: [-150, -20], look: [0, .4] }));
  E.cam(v3(0, .9, 6.5 - lt * .8), v3(0, 2.4, -20), 50, 0); E.aimSun(v3(0, 0, 2), 20);
});
// I — officially recognised by the Japanese government
S(c8, c9, 'stage', 'dim', (t, lt) => {
  bring(SG); hurt = false; yama.o.hair = '#cccccc'; yama.set(0, 0, 0, 0);
  const paper = (g, J) => { const [x, y] = J.aR[2]; g.fillStyle = '#f6efd8'; g.strokeStyle = '#111'; g.lineWidth = 5; g.fillRect(x - 10, y - 90, 70, 90); g.strokeRect(x - 10, y - 90, 70, 90); g.fillStyle = '#c0302a'; g.beginPath(); g.arc(x + 25, y - 30, 12, 0, 7); g.fill(); };
  yama.draw({ face: 'smile', armR: [-80, -50], extra: paper, blink: E.blinkAt(t) });
  E.cam(v3(.4, 1.7, 5.2), v3(0, 1.5, 0), 42, 0);
});
// J — one of the most extraordinary survival stories in history
S(c9, END, 'naga', 'dusk', (t, lt) => {
  bring(NA); hurt = false; grow(cloud2, 0); yama.o.hair = '#cccccc'; yama.set(0, 0, 2, 0); yama.draw({ face: 'smile', armL: [10, 10], armR: [-10, -10], blink: E.blinkAt(t) });
  E.cam(v3(1, 1.8, lerp(5, 9, sss(c9, END, t))), v3(0, 1.9, 0), 44, 0); E.aimSun(v3(0, 0, 2), 20);
});

// ---------- overlays ----------
function calendar(t, t0, day) { const a = backOut(t0, t0 + .2, t); ctx.save(); ctx.translate(W / 2, 330); ctx.scale(a, a); ctx.rotate(-.03); E.roundRect(-230, -170, 460, 340, 30); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#111'; ctx.stroke(); ctx.fillStyle = '#c0302a'; ctx.fillRect(-226, -166, 452, 90); ctx.fillStyle = '#fff'; ctx.font = '900 50px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('AGOSTO 1945', 0, -120); ctx.fillStyle = '#111'; ctx.font = '900 170px Inter'; ctx.fillText(day, 0, 50); ctx.restore(); }
function nameCard(t, t0) { const a = easeOut(t0, t0 + .35, t); ctx.save(); ctx.globalAlpha = a; ctx.translate(lerp(-300, 0, a), 0); E.roundRect(60, 300, 760, 200, 24); ctx.fillStyle = 'rgba(15,15,25,.9)'; ctx.fill(); ctx.fillStyle = '#c0302a'; ctx.fillRect(60, 300, 18, 200); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.font = '900 64px Inter'; ctx.fillText('TSUTOMU', 110, 360); ctx.fillText('YAMAGUCHI', 110, 430); ctx.fillStyle = '#aaa'; ctx.font = '700 34px Inter'; ctx.restore(); }
function mapRoute(t, t0) { const a = backOut(t0, t0 + .25, t); ctx.save(); ctx.translate(W / 2, 360); ctx.scale(a, a); E.roundRect(-380, -190, 760, 380, 30); ctx.fillStyle = 'rgba(15,25,45,.88)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.stroke(); const p = ss(t0 + .2, t0 + 1.6, t); const A = [260, -90], B = [-260, 90]; ctx.setLineDash([22, 16]); ctx.lineWidth = 9; ctx.strokeStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(lerp(A[0], B[0], p), lerp(A[1], B[1], p)); ctx.stroke(); ctx.setLineDash([]); for (const [P, l] of [[A, 'HIROSHIMA'], [B, 'NAGASAKI']]) { ctx.fillStyle = '#c0302a'; ctx.beginPath(); ctx.arc(P[0], P[1], 20, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '900 40px Inter'; ctx.textAlign = 'center'; ctx.fillText(l, P[0], P[1] - 46 * (P === A ? -1.6 : 1)); } ctx.restore(); }
const video = {
  duration: END, sets, shots, words: WD, subY: 1400,
  overlay(t, shot) {
    if (t < c1) { E.flash(1 - t / .35, '255,240,210'); E.bigText('SOBREVIVIÓ A', W / 2, 280, 92, { scale: backOut(0, .2, t) }); E.bigText('2 BOMBAS ATÓMICAS', W / 2, 395, 88, { color: '#ffb030', scale: backOut(.1, .3, t) }); if (t > T(0, 'tres') - .1) E.bigText('EN 3 DÍAS', W / 2, 505, 96, { color: '#ff5a3a', scale: backOut(T(0, 'tres') - .1, T(0, 'tres') + .1, t), rot: -.05 }); }
    if (shot.a === c1) nameCard(t, T(1, 'tsutomu') - .2);
    if (shot.a === c2) { if (t < tB1 - .1) calendar(t, c2 + .1, '6'); if (t > T(2, 'hiroshima') - .1 && t < tB1 - .1) E.bigText('HIROSHIMA', W / 2, 600, 96, { color: '#fff', scale: backOut(T(2, 'hiroshima') - .1, T(2, 'hiroshima') + .1, t) }); if (t > tB1 - .05) E.flash(1 - clamp((t - tB1) / .9) * .85, '255,250,235'); }
    if (shot.a === c3 && t > T(3, 'sobrevivir')) E.bigText('¡SOBREVIVIÓ!', W / 2, 400, 110, { color: '#5dff7a', scale: backOut(T(3, 'sobrevivir'), T(3, 'sobrevivir') + .2, t) });
    if (shot.a === c4) E.vignette(.6);
    if (shot.a === c5) mapRoute(t, c5 + .1);
    if (shot.a === c6) { if (t > tAgo9 - .1 && t < tB2 - .1) calendar(t, tAgo9 - .1, '9'); if (t > tB2 - .05) E.flash(1 - clamp((t - tB2) / .9) * .85, '255,250,235'); }
    if (shot.a === c7) { E.speedLines(t, .45, 'radial', '255,220,120'); E.bigText('¡OTRA VEZ!', W / 2, 400, 120, { color: '#ffd23f', scale: backOut(c7 + .1, c7 + .3, t), rot: -.05 }); }
    if (shot.a === c8) { const a = backOut(T(8, 'oficialmente') - .1, T(8, 'oficialmente') + .15, t); ctx.save(); ctx.translate(W / 2, 360); ctx.scale(a, a); ctx.rotate(-.03); ctx.fillStyle = '#f6efd8'; ctx.fillRect(-340, -200, 680, 400); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 10; ctx.strokeRect(-325, -185, 650, 370); ctx.fillStyle = '#3a2a1a'; ctx.font = '900 44px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SUPERVIVIENTE DE', 0, -110); ctx.fillText('HIROSHIMA Y NAGASAKI', 0, -50); ctx.fillStyle = '#8a7a5a'; ctx.font = '700 34px Inter'; ctx.fillText('Reconocido oficialmente en 2009', 0, 20); ctx.fillStyle = '#c0302a'; ctx.beginPath(); ctx.arc(220, 120, 52, 0, 7); ctx.fill(); ctx.restore(); }
    if (shot.a === c9) E.bigText('1916 – 2010', W / 2, 400, 80, { color: '#fff', alpha: ss(c9 + .5, c9 + 1, t) });
    E.vignette(.35);
    if (t > END - .4) E.flash((t - (END - .4)) / .4, '0,0,0');
  },
};
E.run(video);
