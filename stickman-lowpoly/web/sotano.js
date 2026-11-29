// LA PUERTA QUE APARECIÓ DEBAJO DE UNA CASA (historia ficticia)
import * as E from './engine.js';
import * as K from './kit.js';
const { THREE, Stick, v3, ss, sss, easeOut, easeIn, backOut, clamp, lerp, shake, rumble, ctx, W, H } = E;
const { WD, T, CUT, END } = await K.timing('sotano');
const sets = {};
const ENVX = Object.assign({}, K.ENV, {
  gloom: { skyTop: '#2a2a40', skyBot: '#8a7a8a', fog: ['#6a6070', 40, 220], hemiSky: '#c0b8d0', hemiGround: '#3a3030', hemiI: .9, sunI: 1.2, sunColor: '#e0d0ff', sunDir: [-.5, .7, .6] },
  cellar: { skyTop: '#000', skyBot: '#000', sky: false, bg: '#030305', fog: ['#030305', 6, 26], hemiSky: '#5a6080', hemiGround: '#101010', hemiI: .25, sunI: 0, exposure: 1.2 },
  home: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe8d0', hemiGround: '#6a5040', hemiI: .9, sunI: .9, sunColor: '#fff2dd', sunDir: [.4, .9, .9] },
});
// ---------- family photos ----------
function stickFig(g, x, y, s, col) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = '#2a1a10'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(0, -78, 14, 0, 7); g.stroke(); g.beginPath(); g.moveTo(0, -64); g.lineTo(0, -24); g.moveTo(0, -54); g.lineTo(-16, -34); g.moveTo(0, -54); g.lineTo(16, -34); g.moveTo(0, -24); g.lineTo(-12, 0); g.moveTo(0, -24); g.lineTo(12, 0); g.stroke(); g.strokeStyle = col; g.lineWidth = 7; g.beginPath(); g.moveTo(0, -58); g.lineTo(0, -32); g.stroke(); g.restore(); }
function photo(g, w, h, kind = 'pose', seed = 0) {
  g.fillStyle = '#3a2a1a'; g.fillRect(0, 0, w, h); g.fillStyle = kind === 'enter' ? '#d8c8a8' : '#c8b088'; g.fillRect(12, 12, w - 24, h - 24);
  if (kind === 'enter') { g.fillStyle = '#8a7a6a'; g.fillRect(w * .25, h * .25, w * .5, h * .62); g.fillStyle = '#4a3a3a'; g.beginPath(); g.moveTo(w * .2, h * .27); g.lineTo(w * .5, h * .1); g.lineTo(w * .8, h * .27); g.fill(); g.fillStyle = '#1a1010'; g.fillRect(w * .44, h * .55, w * .12, h * .32); [[.4, 1], [.5, .9], [.6, .65]].forEach(([x, s], i) => stickFig(g, w * x, h * .88, s * h / 260, ['#2f6fe0', '#e2483d', '#f2b632'][i])); }
  else { [[.3, 1], [.5, .95], [.7, .65]].forEach(([x, s], i) => stickFig(g, w * x + Math.sin(seed + i) * 6, h * .88, s * h / 200, ['#2f6fe0', '#e2483d', '#f2b632'][i])); }
  g.fillStyle = 'rgba(80,50,20,.18)'; g.fillRect(12, 12, w - 24, h - 24);
}
function framed(w, h, kind, seed) { const p = K.canvasPlane(w, h, 200, Math.round(200 * h / w)); photo(p.g, 200, Math.round(200 * h / w), kind, seed); p.t.needsUpdate = true; p.m.material.fog = true; return p.m; }
// ---------- exterior: the old house ----------
sets.ext = new THREE.Group(); const EX = sets.ext;
EX.add(E.lowGround(800, 30, '#7a8a5a', 8, 2, 40));
const oldHouse = new THREE.Group(); { const b = E.box(12, 7, 9, '#9a8a8a'); b.position.y = 3.5; oldHouse.add(b); const r = E.mesh(E.facet(new THREE.CylinderGeometry(0, 9.5, 4, 4), .3), E.mat('#3a2a30')); r.rotation.y = Math.PI / 4; r.scale.z = .75; r.position.y = 9; oldHouse.add(r); const tw = E.box(3, 10, 3, '#8a7a7a'); tw.position.set(4.5, 5, 2); oldHouse.add(tw); const tr = E.mesh(new THREE.ConeGeometry(2.6, 3.5, 4), E.mat('#3a2a30')); tr.rotation.y = Math.PI / 4; tr.position.set(4.5, 11.7, 2); oldHouse.add(tr); for (const [x, y] of [[-3.5, 2], [-3.5, 5], [0, 5], [4.5, 7]]) { const wn = E.box(1.4, 1.6, .1, '#2a3040'); wn.position.set(x, y, x === 4.5 ? 3.55 : 4.55); oldHouse.add(wn); } const door = E.box(1.8, 3, .1, '#4a2a1a'); door.position.set(0, 1.5, 4.56); oldHouse.add(door); const porch = E.box(6, .4, 2.4, '#6a5a4a'); porch.position.set(0, .2, 5.6); oldHouse.add(porch); }
oldHouse.position.set(0, 0, -6); EX.add(oldHouse);
for (let i = 0; i < 6; i++) { const t = new THREE.Group(); const tr = E.box(.3, 4, .3, '#3a2a20'); tr.position.y = 2; t.add(tr); for (let k = 0; k < 3; k++) { const br = E.box(.12, 1.8, .12, '#3a2a20'); br.position.set(0, 3 + k * .4, 0); br.rotation.z = (k % 2 ? 1 : -1) * .8; t.add(br); } t.position.set((i % 2 ? 1 : -1) * E.rr(9, 18), 0, E.rr(-10, 6)); EX.add(t); }
const sign = E.text3d('VENDIDA', { bg: '#c0302a', color: '#fff', w: 2.4, size: 150 }); sign.position.set(-3.2, 1.8, 9); EX.add(sign); { const post = E.box(.15, 1.8, .15, '#4a3a2a'); post.position.set(-3.2, .9, 8.95); EX.add(post); }
// ---------- living room with a hidden trapdoor ----------
sets.liv = new THREE.Group(); const LV = sets.liv;
const floorC = '#8a6040';
for (const [w, d, x, z] of [[14, 4.7, 0, -1.65], [14, 5.7, 0, 5.15], [6.2, 1.6, -3.9, 1.5], [6.2, 1.6, 3.9, 1.5]]) { const f = E.box(w, .2, d, floorC); f.position.set(x, -.1, z); LV.add(f); }
{ const bw = E.box(14, 7, .3, '#5a6a5a'); bw.position.set(0, 3.5, -4); LV.add(bw); for (const x of [-7, 7]) { const w = E.box(.3, 7, 14, '#6a7a6a'); w.position.set(x, 3.5, 3); LV.add(w); } }
const sofa = new THREE.Group(); { const b = E.box(3.4, .6, 1.2, '#7a3a3a'); b.position.y = .5; sofa.add(b); const bk = E.box(3.4, 1, .3, '#6a2a2a'); bk.position.set(0, 1.1, -.5); sofa.add(bk); } sofa.position.set(-2.5, 0, -3); LV.add(sofa);
const clock = new THREE.Group(); { const b = E.box(1, 3.6, .7, '#5a3a20'); b.position.y = 1.8; clock.add(b); const f = E.mesh(new THREE.CircleGeometry(.35, 12), E.mat('#f0e8d0')); f.position.set(0, 2.9, .36); clock.add(f); } clock.position.set(4.5, 0, -3.4); LV.add(clock);
const famPic = framed(1.6, 1.1, 'pose', 1); famPic.position.set(1.2, 3.6, -3.83); LV.add(famPic);
const lampL = new THREE.PointLight('#ffd8a0', 14, 14); lampL.position.set(0, 5.5, 1); LV.add(lampL);
const rug = E.box(3.2, .05, 2.6, '#8a2a3a'); LV.add(rug); const rugB = E.box(2.8, .06, 2.2, '#c8a040'); LV.add(rugB);
const trapPivot = new THREE.Group(); trapPivot.position.set(-.8, 0, 1.5); LV.add(trapPivot);
const trap = E.box(1.6, .1, 1.6, '#5a3a20'); trap.position.set(.8, -.05, 0); trapPivot.add(trap); const ring = E.mesh(new THREE.TorusGeometry(.12, .03, 6, 12), E.mat('#c0a040', { metal: .6 })); ring.rotation.x = Math.PI / 2; ring.position.set(1.4, .02, 0); trapPivot.add(ring);
const pit = E.box(1.6, .02, 1.6, '#000'); pit.position.set(0, -3.5, 1.5); LV.add(pit);
for (let i = 0; i < 8; i++) { const st = E.box(1.4, .15, .4, '#4a3020'); st.position.set(0, -.4 - i * .42, 1.0 + i * .12); LV.add(st); }
{ const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.62, 4, 1.62), new THREE.MeshBasicMaterial({ color: '#000', side: THREE.BackSide })); shaft.position.set(0, -2.1, 1.5); LV.add(shaft); }
const beam = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, 5, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#ffe0a0', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); beam.position.set(0, 2.4, 1.5); LV.add(beam);
// ---------- the cellar corridor ----------
sets.cel = new THREE.Group(); const CL = sets.cel;
{ const f = E.box(4, .2, 34, '#3a3028'); f.position.set(0, -.1, -15); CL.add(f); const c = E.box(4, .2, 34, '#2a2420'); c.position.set(0, 3.6, -15); CL.add(c);
  for (const x of [-2, 2]) for (let i = 0; i < 6; i++) { const w = E.box(.2, 3.6, 3.4, '#5a4a3a'); w.position.set(x, 1.8, 1 - i * 5.5 - .7); CL.add(w); const dw = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 3.6), new THREE.MeshBasicMaterial({ color: '#050404', side: THREE.DoubleSide })); dw.rotation.y = Math.PI / 2; dw.position.set(x * 1.05, 1.8, 1 - i * 5.5 + 2.05); CL.add(dw); } }
const drawings = []; for (let i = 0; i < 10; i++) { const p = K.canvasPlane(1, .8, 160, 128); const g = p.g; g.fillStyle = '#c8b898'; g.fillRect(0, 0, 160, 128); g.strokeStyle = '#6a2a1a'; g.lineWidth = 5; E.srand(i + 3); for (let k = 0; k < 3; k++) stickFig(g, 40 + k * 40, 110, .9 - k * .15, '#6a2a1a'); g.beginPath(); g.arc(30 + E.rr(0, 100), 30, 14, 0, 7); g.stroke(); p.t.needsUpdate = true; p.m.material.fog = true; p.m.rotation.y = i % 2 ? -Math.PI / 2 : Math.PI / 2; p.m.position.set(i % 2 ? 1.88 : -1.88, 2, -1 - i * 3); CL.add(p.m); drawings.push(p.m); }
const objs = []; E.srand(5); for (let i = 0; i < 9; i++) { const k = i % 3; let o; if (k === 0) { o = E.box(.9, .6, .6, '#6a4020'); o.position.y = .3; } else if (k === 1) { o = E.mesh(new THREE.CylinderGeometry(.25, .35, .9, 8), E.mat('#8a7a5a')); o.position.y = .45; } else { o = new THREE.Group(); const b = E.box(.5, 1.6, .4, '#4a3020'); b.position.y = .8; o.add(b); } o.position.x = i % 2 ? 1.4 : -1.4; o.position.z = -2 - i * 3.2; CL.add(o); objs.push(o); }
// wall of identical family photos + the impossible one
const photos = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const m = framed(.8, .6, 'pose', r * 4 + c); m.position.set(-1.88, 1.3 + r * .75, -20 - c * .95); m.rotation.y = Math.PI / 2; CL.add(m); photos.push(m); }
const bigPhoto = framed(1.3, 1, 'enter', 9); bigPhoto.position.set(0, 1.9, -29.8); CL.add(bigPhoto); { const bw = E.box(4, 3.6, .2, '#4a3a2e'); bw.position.set(0, 1.8, -30); CL.add(bw); }
const torch = new THREE.SpotLight('#fff0c8', 40, 18, .42, .5, 1.2); CL.add(torch, torch.target);
const glowL = new THREE.PointLight('#ffb060', 3, 6); glowL.position.set(0, 2.5, -27); CL.add(glowL);

// ---------- cast ----------
const dad = new Stick({ accent: '#2f6fe0', hair: '#3a2a1a' });
const mom = new Stick({ accent: '#e2483d', hair: '#7a3a1a' });
const kid = new Stick({ accent: '#f2b632', hat: 'cap', h: 1.15 });
const fam = [dad, mom, kid];
function bring(set) { for (const s of fam) { if (s.group.parent !== set) set.add(s.group); s.group.visible = true; s.shadow.visible = true; } }
const flash = (g, J) => { const [x, y] = J.aR[2]; g.fillStyle = '#333'; g.fillRect(x - 10, y - 14, 46, 22); g.fillStyle = '#fff8c0'; g.fillRect(x + 32, y - 12, 8, 18); };
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENVX[env], update });
const [c1, c2, c3, c4, c5, c6, c7, c8] = [1, 2, 3, 4, 5, 6, 7, 8].map(CUT);
const tCasa = T(0, 'casa'), tDeb = T(0, 'debajo'), tRuido = T(1, 'ruido'), tPuerta = T(2, 'puerta'), tAbr = T(3, 'abrieron'), tEsc = T(3, 'escaleras');
function livState(o) { rug.position.set(o.rx ?? 0, .03, 1.5); rugB.position.set(o.rx ?? 0, .06, 1.5); rug.rotation.z = rugB.rotation.z = o.rr ?? 0; trapPivot.rotation.z = o.open ?? 0; beam.material.opacity = o.beam ?? 0; }
const famIdle = (t, face = 'neutral', look = [0, 0]) => fam.forEach((s, i) => s.draw({ face, look, blink: E.blinkAt(t, i) }));

// A — HOOK: the trapdoor already glowing open; then the house; then back under the floor
S(0, tCasa - .15, 'liv', 'home', (t, lt) => {
  bring(LV); livState({ rx: 3.2, rr: .1, open: 1.9, beam: .35 + .1 * Math.sin(t * 20) });
  dad.set(-1.6, 0, 2.6, 0); mom.set(1.6, 0, 2.8, 0); kid.set(.2, 0, 3.6, 0); fam.forEach((s, i) => s.draw({ face: 'shock', armL: [140, 20], armR: [-140, -20], look: [0, -.8], mouthOpen: 1 }));
  E.cam(v3(0, 4.6 - t * .5, 8.5 - t), v3(0, .2, 1.5), 50, shake(t, 0, 1.2, .5));
});
S(tCasa - .15, tDeb - .15, 'ext', 'gloom', (t, lt) => {
  bring(EX); dad.set(-1.2, 0, 9.5, 0); mom.set(.2, 0, 9.7, 0); kid.set(1.4, 0, 10, 0); fam.forEach((s, i) => s.draw({ face: 'happy', armR: [-150, 25], blink: E.blinkAt(t, i) }));
  E.cam(v3(.6, 1.6, 21 - lt * .8), v3(0, 3.4, -4), 50, 0); E.aimSun(v3(0, 0, 0), 25);
});
S(tDeb - .15, c1, 'liv', 'home', (t, lt) => {
  bring(LV); livState({ rx: 0 }); fam.forEach(s => s.group.visible = false);
  E.cam(v3(0, .35, 4.5 - lt * .6), v3(0, 0, 1.5), 50, 0);
});
// B — a strange noise while walking through the living room
S(c1, c2, 'liv', 'home', (t, lt) => {
  bring(LV); livState({}); const stop = t > tRuido - .1; const k = stop ? tRuido - .1 - c1 : lt;
  [dad, mom, kid].forEach((s, i) => { s.set(-2.4 + k * .7 + i * 1.3, 0, 1.6 + (i - 1) * .4, 0); s.draw(stop ? { face: 'shock', look: [0, -1], armL: [40, 40], armR: [-40, -40] } : Object.assign(E.walkPose(t + i * .2, 1.1), { face: 'smile' })); });
  E.cam(v3(0, 2, 7.5), v3(0, 1.3, 1.5), 46, shake(t, tRuido, 1.2, .4));
});
// C — under the rug: a small hidden door
S(c2, c3, 'liv', 'home', (t, lt) => {
  bring(LV); const pull = ss(c2 + .3, tPuerta - .2, t); livState({ rx: pull * 3.6, rr: pull * .15 });
  dad.set(-1.6 + pull * 3.4, 0, 1.6, 0); dad.draw({ face: pull < 1 ? 'worried' : 'shock', lean: 28, armR: [-60, -30], armL: [60, 30], legL: [30, -40], legR: [-10, -10], look: [0, -1] });
  mom.set(-1.8, 0, 3, 0); kid.set(1.9, 0, 3.2, 0); mom.draw({ face: 'worried', look: [.5, -1] }); kid.draw({ face: t > tPuerta ? 'shock' : 'worried', look: [-.5, -1] });
  E.cam(v3(.2, 4.6, 8.6), v3(0, .6, 1.8), 50, 0);
});
// D — they open it: stairs going down into darkness
S(c3, c4, 'liv', 'home', (t, lt) => {
  bring(LV); livState({ rx: 3.6, rr: .15, open: easeOut(tAbr - .1, tAbr + .7, t) * 1.9 });
  fam.forEach(s => s.group.visible = false);
  const k = ss(tEsc - .3, c4, t); E.cam(v3(0, lerp(3.8, 1.2, k), lerp(4.2, 2.3, k)), v3(0, lerp(0, -3, k), lerp(1.4, 1.6, k)), 50, 0);
});
// E — down below: corridor with rooms, old objects, drawings (flashlight)
S(c4, c5, 'cel', 'cellar', (t, lt) => {
  bring(CL); const z = .5 - lt * 1.5;
  fam.forEach((s, i) => { s.set([-.5, .6, .05][i], 0, z - [0, .5, 1.2][i], 0); s.draw(Object.assign(E.walkPose(t + i * .3, .8, .7), { face: 'worried', look: [i % 2 ? 1 : -1, 0], facing: 1, extra: i === 0 ? flash : null })); });
  torch.position.set(.6, 1.8, z - .3); torch.target.position.set(Math.sin(t * .8) * 1.4, 1.4, z - 7);
  E.cam(v3(.2, 1.9, z + 4.2), v3(0, 1.5, z - 4), 50, 0);
});
// F — but there was something even stranger
S(c5, c6, 'cel', 'cellar', (t, lt) => {
  bring(CL); const z = -16; fam.forEach((s, i) => { s.set([-.6, .6, 0][i], 0, z - [0, 0, .6][i], 0); s.draw({ face: 'scared', look: [0, .3] }); });
  torch.position.set(0, 2.6, z + 2.5); torch.target.position.set(0, 1.4, z);
  E.cam(v3(0, 1.6, lerp(z - 4, z - 2.6, sss(c5, c6, t))), v3(0, 1.4, z), 46, rumble(t, .2));
});
// G — every room had photos of the same family
S(c6, c7, 'cel', 'cellar', (t, lt) => {
  bring(CL); fam.forEach(s => s.group.visible = false); torch.position.set(.6, 1.8, -19); torch.target.position.set(-1.9, 2, -21.5 - lt * .4);
  E.cam(v3(.7, 2, -19 - lt * .5), v3(-1.9, 2, -21.6 - lt * .5), 46, 0);
});
// H — even a photo of THEM entering the house
S(c7, c8, 'cel', 'cellar', (t, lt) => {
  bring(CL); fam.forEach(s => s.group.visible = false); torch.position.set(0, 2, -26.5); torch.target.position.set(0, 1.9, -29.8);
  E.cam(v3(0, 1.9, lerp(-26, -28.1, sss(c7, T(7, 'entrando'), t))), v3(0, 1.9, -29.8), 44, 0);
});
// I — how could a photo exist of what just happened? They turn… a flash in the dark
S(c8, END, 'cel', 'cellar', (t, lt) => {
  bring(CL); const z = -27.5; const turn = t > T(8, 'suceder') - .4;
  fam.forEach((s, i) => { s.set([-.6, .6, 0][i], 0, z + [0, 0, .5][i], 0); s.draw({ face: turn ? 'scared' : 'worried', back: !turn, look: [0, 0], blink: E.blinkAt(t, i) }); });
  torch.position.set(0, 2.2, z - 2); torch.target.position.set(0, 1.4, z);
  E.cam(v3(0, 1.7, lerp(z + 4.5, z + 3.2, sss(c8, END, t))), v3(0, 1.4, z), 46, 0);
});

// ---------- overlays ----------
const video = {
  duration: END, sets, shots, words: WD, subY: 1400,
  overlay(t, shot) {
    if (t < tCasa - .15) { E.flash(.8 * (1 - t / .25), '255,230,160'); E.bigText('LO QUE HABÍA', W / 2, 280, 96, { scale: backOut(0, .2, t) }); E.bigText('BAJO EL SUELO...', W / 2, 395, 104, { color: '#ffb030', scale: backOut(.12, .32, t) }); }
    if (shot.a === c1 && t > tRuido - .05 && t < tRuido + 1) E.bigText('¡CRAC!', W / 2 + 160, 520, 120, { color: '#fff', scale: backOut(tRuido - .05, tRuido + .1, t), rot: .12 });
    if (shot.a === c4) { for (const [w, l] of [['habitaciones', 'HABITACIONES'], ['objetos', 'OBJETOS ANTIGUOS'], ['dibujos', 'DIBUJOS']]) { const tk = T(4, w); if (t > tk - .1 && t < tk + .9) E.bigText(l, W / 2, 400, 88, { color: '#ffd8a0', scale: backOut(tk - .1, tk + .1, t) }); } }
    if (shot.a === c6 && t > T(6, 'misma')) E.bigText('LA MISMA FAMILIA', W / 2, 380, 90, { color: '#ff5a5a', scale: backOut(T(6, 'misma'), T(6, 'misma') + .2, t) });
    if (shot.a === c7) { const tk = T(7, 'entrando'); if (t > tk - .1) { E.flash(.7 * (1 - clamp((t - tk + .1) / .3))); E.glitch(t, .25 * (1 - clamp((t - tk) / .6))); } }
    if (shot.a === c8) { const tf = END - 1.1; E.vignette(.5); if (t > tf) { E.flash(1 - clamp((t - tf) / .35)); E.glitch(t, .5); } if (t > T(8, 'suceder')) E.bigText('?', W / 2 + 260, 470, 200, { color: '#ff5a5a', scale: backOut(T(8, 'suceder'), T(8, 'suceder') + .2, t), rot: .15 }); }
    E.vignette(.35);
    if (t > END - .3) E.flash((t - (END - .3)) / .3, '0,0,0');
  },
};
E.run(video);
