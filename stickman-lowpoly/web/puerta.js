// LA PUERTA SECRETA
import * as E from './engine.js';
import * as K from './kit.js';
const { THREE, Stick, v3, lv, ss, sss, easeOut, easeIn, backOut, clamp, lerp, shake, rumble, ctx, W, H } = E;
const { WD, T, CUT, END } = await K.timing('puerta');
const sets = {};

// ---- his bedroom (also the "copy" room) ----
const RM = K.makeRoom({ wall: '#c9b3e0', wall2: '#d8c8ea', blanket: '#e0525a', poster: '#3cb371' });
sets.room = RM.G; const R = RM.G;
const doorPivot = new THREE.Group(); doorPivot.position.set(-.8, 0, -3.82); R.add(doorPivot);
const door = E.box(1.6, 2.9, .12, '#6a4a7a'); door.position.set(.8, 1.45, 0); doorPivot.add(door);
const knob = E.box(.14, .14, .14, '#e0c050'); knob.position.set(1.4, 1.4, .1); doorPivot.add(knob);
const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.9), K.basic('#05040a')); hole.position.set(0, 1.45, -3.83); R.add(hole);
const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.9), K.basic('#ffe9b0', { transparent: true, opacity: 0 })); glow.position.set(0, 1.45, -3.82); R.add(glow);
const wardrobe = new THREE.Group(); { const b = E.box(2.4, 3.4, 1.1, '#8a5a30'); b.position.y = 1.7; wardrobe.add(b); const l = E.box(.05, 3.1, .02, '#3a2410'); l.position.set(0, 1.7, .56); wardrobe.add(l); for (const x of [-.2, .2]) { const k = E.box(.1, .3, .1, '#e0c050'); k.position.set(x, 1.8, .6); wardrobe.add(k); } }
R.add(wardrobe);
// height marks on the side of the wardrobe wall
const marks = K.canvasPlane(1.2, 3, 240, 600, { transparent: true }); { const g = marks.g; g.clearRect(0, 0, 240, 600); g.strokeStyle = '#3a2a4a'; g.fillStyle = '#3a2a4a'; g.lineWidth = 6; g.font = '800 26px Inter'; [[480, '5 años'], [380, '10 años'], [250, '20 años']].forEach(([y, l]) => { g.beginPath(); g.moveTo(10, y); g.lineTo(90, y); g.stroke(); g.fillText(l, 100, y + 9); }); marks.t.needsUpdate = true; }
marks.m.position.set(-5.4, 1.5, -3.83); R.add(marks.m);
// ---- the identical hallway ----
sets.hall = new THREE.Group(); const HL = sets.hall;
{ const f = E.box(4, .2, 30, '#a57a52'); f.position.set(0, -.1, -13); HL.add(f); for (const x of [-2, 2]) { const w = E.box(.2, 5, 30, '#c9b3e0'); w.position.set(x, 2.5, -13); HL.add(w); } const c = E.box(4, .2, 30, '#e8e0f0'); c.position.set(0, 5, -13); HL.add(c);
  for (let i = 0; i < 6; i++) for (const x of [-1.88, 1.88]) { const fr = E.box(.08, 1, .8, ['#3cb371', '#ff7a3a', '#2f7de1'][i % 3]); fr.position.set(x, 2.6, -2 - i * 4.4); HL.add(fr); }
  for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(.8, .05, .8), K.basic('#fff6d8')); l.position.set(0, 4.88, -3 - i * 5.5); HL.add(l); const pl = new THREE.PointLight('#ffe0b0', 6, 9); pl.position.set(0, 4.3, -3 - i * 5.5); HL.add(pl); }
  const rug = E.box(1.6, .03, 26, '#7a3a5a'); rug.position.set(0, .02, -13); HL.add(rug); }
const endPivot = new THREE.Group(); endPivot.position.set(-.8, 0, -27.8); HL.add(endPivot);
const endDoor = E.box(1.6, 2.9, .12, '#6a4a7a'); endDoor.position.set(.8, 1.45, 0); endPivot.add(endDoor);
const endBack = E.box(4, 5, .2, '#c9b3e0'); endBack.position.set(0, 2.5, -27.95); HL.add(endBack);
const endLight = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.9), K.basic('#ffe9b0')); endLight.position.set(0, 1.45, -27.84); HL.add(endLight);

// ---- cast ----
const andres = new Stick({ accent: '#7a4ae0', hat: 'cap' });
const kid = new Stick({ accent: '#7a4ae0', hat: 'cap', h: 1.1 });
const other = new Stick({ accent: '#7a4ae0', hat: 'cap', head: '#dcdcec' });
function bring(set) { for (const s of [andres, kid, other]) { if (s.group.parent !== set) set.add(s.group); s.group.visible = false; s.shadow.visible = true; } andres.group.visible = true; andres.sprite.scale.set(1.69, 2.53, 1); }
function roomState(t, o = {}) {
  wardrobe.position.set(o.wx ?? 0, 0, -3.25); doorPivot.rotation.y = o.door ?? 0; glow.material.opacity = o.glow ?? 0;
  RM.light.intensity = o.light ?? 10; RM.bed.visible = true; RM.chair.children[1].visible = false;
  const g = RM.monitor.g; if (o.screen) { g.fillStyle = '#1b2a44'; g.fillRect(0, 0, 320, 200); g.fillStyle = '#5ad0ff'; for (let i = 0; i < 6; i++) g.fillRect(20, 20 + i * 28, ((t * 90 + i * 47) % 240), 10); RM.monitor.t.needsUpdate = true; }
}
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: K.ENV[env], update });
const [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11, c12] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(CUT);

// A — HOOK: a glowing door at the end of a dark hallway
S(0, c1, 'hall', 'indoor', (t, lt, p) => {
  bring(HL); andres.group.visible = false; endPivot.rotation.y = -.25 - Math.sin(t * 3) * .05;
  E.cam(v3(0, 1.8, lerp(-6, -16, easeOut(0, 1, p))), v3(0, 1.6, -28), 44, shake(t, .45, 1.5, .3));
});
// B — same house since he was a kid
S(c1, c2, 'room', 'indoor', (t, lt, p) => {
  roomState(t); bring(R);
  const grow = ss(T(1, 'pequeño') - .5, T(1, 'pequeño') + .2, t);
  kid.group.visible = grow < 1; kid.set(-4.6, 0, -2.6, 0); kid.sprite.material.opacity = 1 - grow; kid.draw({ face: 'happy', armR: [-150, 20], blink: E.blinkAt(t) });
  andres.set(-4.6, 0, -2.6, 0); andres.sprite.material.opacity = grow; andres.draw({ face: 'smile', armR: [-150, 20], blink: E.blinkAt(t, 1) });
  E.cam(v3(-3.6, 1.8, 3.5 - lt * .3), v3(-4.6, 1.4, -2.6), 42, 0);
});
// C — one morning: a door behind the wardrobe
S(c2, c3, 'room', 'indoor', (t, lt, p) => {
  andres.sprite.material.opacity = 1;
  const push = easeOut(T(2, 'puerta') - .8, T(2, 'puerta'), t);
  roomState(t, { wx: push * 2.6 }); bring(R);
  andres.set(-1.5 + push * 2.6, 0, -2.3, 0);
  andres.draw(push < 1 ? { face: 'pain', lean: 18, armL: [90, -10], armR: [80, 0], legL: [30, 0], legR: [-25, 0], facing: 1 } : { face: 'shock', armL: [150, 20], armR: [-150, -20], facing: -1, mouthOpen: .8 });
  const k = shake(t, T(2, 'puerta'), 1, .3);
  E.cam(v3(.2 + k * .1, 2, lerp(6, 4.5, sss(0, 1, p))), v3(.2, 1.6, -3.5), 44, k);
});
// D — he's SURE it was never there
S(c3, c4, 'room', 'indoor', (t, lt, p) => {
  roomState(t, { wx: 2.6 }); bring(R);
  andres.set(1.6, 0, -1.8, 0); andres.draw({ face: 'worried', armR: [-30, -150], armL: [10, 10], look: [-1, -.3], headTilt: 10, blink: E.blinkAt(t), facing: -1 });
  E.cam(v3(.9, 2.2, 4.2 - lt * .4), v3(.5, 1.7, -3.5), 42, 0);
});
// E — he opens it: an identical hallway
S(c4, c5, 'room', 'indoor', (t, lt, p) => {
  const open = easeOut(T(4, 'abre') - .1, T(4, 'abre') + .5, t);
  roomState(t, { wx: 2.6, door: -1.7 * open, glow: open * .9 }); bring(R);
  andres.set(.9, 0, -2.6, 0); andres.draw({ face: open > .5 ? 'awe' : 'worried', armL: [100, -10], facing: -1, look: [-1, -.2] });
  const pe = sss(0, 1, ss(T(4, 'pasillo') - .3, T(4, 'casa'), t));
  E.cam(lv([1.2, 1.9, 3.2], [0, 1.6, -3.2], pe), lv([0, 1.5, -3.8], [0, 1.6, -10], pe), lerp(44, 60, pe), 0);
  E.flash(0);
});
// F — he walks to the end: another door
S(c5, c6, 'hall', 'indoor', (t, lt, p) => {
  bring(HL); endPivot.rotation.y = 0;
  const z = lerp(-4, -26.6, easeOut(0, .92, p));
  andres.set(0, 0, z, 0); andres.draw(p < .9 ? Object.assign(E.walkPose(lt, 1.6), { back: true }) : { back: true, armR: [-80, 0] });
  E.cam(v3(.3, 2.2, z + 5.5), v3(0, 1.6, z - 3), 46, 0);
});
// G — he opens it: HIS OWN ROOM
S(c6, c7, 'room', 'indoor', (t, lt, p) => {
  roomState(t, { wx: 2.6, door: -1.7 }); bring(R);
  andres.set(0, 0, -3.2, 0); andres.draw({ face: 'shock', armL: [150, 20], armR: [-150, -20], mouthOpen: 1 });
  other.group.visible = false;
  E.cam(v3(.3, 1.9, lerp(1.5, 3.2, sss(0, 1, p))), v3(0, 1.6, -3.4), 44, shake(t, T(6, 'propia'), 1.5, .4));
});
// H — another Andrés sitting at his computer
S(c7, c8, 'room', 'indoor', (t, lt, p) => {
  roomState(t, { wx: 2.6, door: -1.7, screen: true }); bring(R);
  other.group.visible = true; other.set(-3, .35, -1.6, 0); other.draw(Object.assign({}, E.POSES.sit, { back: true, armL: [100, -20], armR: [90, -10] }));
  andres.set(0, 0, -3.2, 0); andres.draw({ face: 'scared', look: [-1, .3], armL: [40, 120], armR: [-40, -120] });
  const pe = sss(0, 1, p);
  E.cam(lv([2.5, 2.4, 5.5], [-.8, 2.2, 3.2], pe), lv([-.8, 1.6, -2.4], [-2.6, 1.6, -2], pe), 46, 0);
});
// I — he tries to talk to him
S(c8, c9, 'room', 'indoor', (t, lt, p) => {
  roomState(t, { wx: 2.6, door: -1.7 * (1 - easeOut(c8 + .6, c8 + 1.1, t)), screen: true }); bring(R);
  other.group.visible = true; other.set(-3, .35, -1.6, 0); other.draw(Object.assign({}, E.POSES.sit, { back: true, armL: [100, -20], armR: [90, -10] }));
  andres.set(-1, 0, -1.2, 0); andres.draw({ face: 'worried', facing: -1, armR: [-150, 20], armL: [10, 10], mouthOpen: .6, blink: E.blinkAt(t) });
  E.cam(v3(.6, 2, 4.5), v3(-1.8, 1.6, -1.6), 44, 0);
});
// J — the other one slowly raises his head
S(c9, c10, 'room', 'indoor', (t, lt, p) => {
  roomState(t, { screen: true, wx: 2.6, light: lerp(10, 5, p) }); bring(R);
  const turn = t > T(9, 'cabeza');
  other.group.visible = true; other.set(-3, .35, -1.6, 0);
  other.draw(Object.assign({}, E.POSES.sit, turn ? { face: 'angry', facing: 1, headTilt: lerp(30, 0, ss(T(9, 'cabeza'), T(9, 'dice'), t)), armL: [20, 0], armR: [-20, 0], look: [1, 0] } : { back: true, headTilt: lerp(25, 0, ss(c9, T(9, 'cabeza'), t)), armL: [100, -20], armR: [90, -10] }));
  E.cam(v3(-1.6, 2.0, lerp(2.6, 1.8, p)), v3(-3, 1.55, -1.6), 40, 0);
});
// K — "you should not have found this door"
S(c10, c11, 'room', 'indoor', (t, lt, p) => {
  roomState(t, { screen: true, wx: 2.6, light: 4 }); bring(R);
  other.group.visible = true; other.set(-3, .35, -1.6, 0); other.draw(Object.assign({}, E.POSES.sit, { face: 'angry', facing: 1, look: [1, 0], armL: [20, 0], armR: [-20, 0] }));
  E.cam(v3(-2.2, 2.3, lerp(1.4, .7, p)), v3(-3, 1.7, -1.6), 36, rumble(t, .5));
});
// L — and then... (he's frozen)
S(c11, c12, 'room', 'indoor', (t, lt, p) => {
  roomState(t, { screen: true, wx: 2.6, light: Math.floor(t * 9) % 4 ? 3.5 : 0.6 }); bring(R);
  andres.set(-1, 0, -1.2, 0); andres.draw({ face: 'scared', facing: -1, armL: [40, 120], armR: [-40, -120], headTilt: Math.sin(t * 30) * 2 });
  E.cam(v3(-.6, 2.15, lerp(2.4, 1.4, p)), v3(-1, 2.1, -1.2), 36, 0);
});
// M — KNOCK KNOCK on the door behind him
S(c12, END, 'room', 'indoor', (t, lt, p) => {
  const k1 = T(12, 'toca'), k2 = k1 + .45;
  roomState(t, { screen: true, wx: 2.6, light: 3.5 }); bring(R);
  doorPivot.rotation.y = (shake(t, k1, .05, .25) + shake(t, k2, .05, .25));
  other.group.visible = true; other.set(-3, .35, -1.6, 0); other.draw(Object.assign({}, E.POSES.sit, { face: 'shock', facing: 1, look: [1, -.3], armL: [20, 0], armR: [-20, 0] }));
  andres.set(-1, 0, -1.2, 0); andres.draw({ face: 'scared', facing: 1, look: [1, 0], armL: [40, 120], armR: [-40, -120] });
  E.cam(v3(.2, 2.3, 6.8), v3(-1.7, 1.6, -2.2), 50, shake(t, k1, 1.2, .3) + shake(t, k2, 1.2, .3));
});

const video = {
  duration: END, sets, shots, words: WD.filter(w => w.seg !== 0), subY: 1380,
  overlay(t, shot) {
    if (t < c1) { const o = 1 - ss(c1 - .25, c1, t); E.bigText('LA PUERTA', W / 2, 330, 150, { scale: backOut(0, .25, t), alpha: o }); E.bigText('SECRETA', W / 2, 490, 150, { scale: backOut(.35, .6, t), alpha: o, color: '#c99bff', rot: -.04 }); E.flash(.8 - t * 4); }
    if (shot.a === c2 && t > T(2, 'puerta')) E.bigText('¡¿UNA PUERTA?!', W / 2, 520, 110, { scale: backOut(T(2, 'puerta'), T(2, 'puerta') + .2, t), color: '#ffd23f', rot: -.05 });
    if (shot.a === c3) E.bigText('¿?', W / 2 - 160, 560, 150, { scale: backOut(c3 + .2, c3 + .4, t) });
    if (shot.a === c6 && t > T(6, 'propia')) E.bigText('¡¿MI CUARTO?!', W / 2, 520, 110, { scale: backOut(T(6, 'propia'), T(6, 'propia') + .2, t), color: '#ffd23f' });
    if (shot.a === c8 && t > c8 + .4) { const a = backOut(c8 + .4, c8 + .6, t); E.bigText('¿HOLA...?', W / 2 + 120, 560, 100, { scale: a, color: '#fff', rot: .06 }); }
    if (shot.a === c10) { const a = backOut(c10, c10 + .25, t); ctx.save(); ctx.translate(W / 2, 360); ctx.scale(a, a); E.roundRect(-480, -120, 960, 240, 50); ctx.fillStyle = '#111'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#ff3f3f'; ctx.stroke(); ctx.fillStyle = '#ff3f3f'; ctx.font = '900 66px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('NO DEBISTE ENCONTRAR', 0, -36); ctx.fillText('ESTA PUERTA', 0, 42); ctx.restore(); ctx.fillStyle = 'rgba(80,0,0,.15)'; ctx.fillRect(0, 0, W, H); E.glitch(t, .15); }
    if (shot.a === c12) { const k1 = T(12, 'toca'); for (const [k, x] of [[k1, -140], [k1 + .45, 140]]) if (t > k) E.bigText('¡TOC!', W / 2 + x, 520 + (x > 0 ? 80 : 0), 130, { scale: backOut(k, k + .12, t), color: '#ffd23f', rot: x > 0 ? .12 : -.12 }); }
    E.vignette(t > c9 ? .6 : .35);
    if (t > END - .4) E.flash((t - (END - .4)) / .4, '0,0,0');
  },
};
E.run(video);
