// LA PROPINA DE 500 DÓLARES — guion del usuario (canal historias con giro), cartoon 3D cinematográfico, ~31 s.
// El fajo sobre la mesa, la mesera que corre tras él, «No es para ti», el flashback en tonos apagados (el joven con
// hambre frente a la vitrina, la mesera mayor que le paga el plato) y el giro: esa señora era su mamá.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.25, contrast: .5, split: 1.2, grain: .07, ca: 2.5 });
const { T, CUT, END, WD } = await K.timing('propina');

// =============== CAFÉ (interior) ===============
const R = TK.room({ wall: '#e8b07a', wall2: '#f0c090', floor: '#7a5234', door: '#3fa88a', lampI: 8 }); const CF = R.G;
R.bed.visible = false; R.desk.visible = false;
{ const { g, t } = R.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5ab8ff'); gr.addColorStop(1, '#e8f6ff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t.needsUpdate = true; }
R.win.position.set(-2.8, 2.9, -2.88);
const counter = L.rbox(4.2, 1.1, .9, .05, '#3fa88a', 'wood'); counter.position.set(1.6, .55, -2.45); CF.add(counter);
const ctop = L.rbox(4.3, .08, 1.0, .03, '#f4f0e6', 'stone'); ctop.position.set(1.6, 1.14, -2.45); CF.add(ctop);
const vitrina = new THREE.Group(); vitrina.position.set(2.4, 1.18, -2.4); CF.add(vitrina);
{ const glass = new THREE.Mesh(new THREE.BoxGeometry(1.8, .7, .8), new THREE.MeshStandardMaterial({ color: '#cfefff', transparent: true, opacity: .25, roughness: .05 })); glass.position.y = .35; vitrina.add(glass);
  for (let i = 0; i < 3; i++) { const c = L.pmesh(new THREE.CylinderGeometry(.22, .22, .22, 24), L.paint(['#f4d0e0', '#8a4a2a', '#ffe8a0'][i], 'grain')); c.position.set(-.55 + i * .55, .14, 0); vitrina.add(c);
    const cr = L.pmesh(new THREE.SphereGeometry(.05, 10, 8), L.paint('#e8263a', 'grain')); cr.position.set(-.55 + i * .55, .28, 0); vitrina.add(cr); } }
const machine = L.rbox(.6, .7, .5, .06, '#c8ccd2', 'metal', { metal: .6, rough: .3 }); machine.position.set(.5, 1.53, -2.55); CF.add(machine);
const sign = TK.board(500, 200, 2.2, (g, w, h) => { g.fillStyle = '#2a1a12'; g.fillRect(0, 0, w, h); g.lineWidth = 10; g.strokeStyle = '#ffd23f'; g.strokeRect(8, 8, w - 16, h - 16); TK.text(g, 'CAFÉ LUNA', w / 2, h / 2 + 6, 86, '#ffd23f'); });
sign.position.set(1.4, 3.6, -2.88); CF.add(sign);
const table = new THREE.Group(); table.position.set(-.6, 0, -.4); CF.add(table);
{ const tp = L.pmesh(new THREE.CylinderGeometry(.75, .75, .06, 32), L.paint('#f4f0e6', 'stone')); tp.position.y = 1.0; table.add(tp); const lg = L.pmesh(new THREE.CylinderGeometry(.06, .06, 1, 10), L.paint('#2a2a30', 'metal')); lg.position.y = .5; table.add(lg); const ft = L.pmesh(new THREE.CylinderGeometry(.35, .35, .04, 20), L.paint('#2a2a30', 'metal')); ft.position.y = .02; table.add(ft); }
const cup = new THREE.Group(); cup.position.set(-.85, 1.03, -.3); CF.add(cup);
{ const c = L.pmesh(new THREE.CylinderGeometry(.09, .07, .14, 20), L.paint('#ffffff', 'grain')); c.position.y = .07; cup.add(c); const s = L.pmesh(new THREE.CylinderGeometry(.16, .16, .015, 24), L.paint('#ffffff', 'grain')); cup.add(s);
  const h = L.pmesh(new THREE.TorusGeometry(.045, .015, 8, 16), L.paint('#ffffff', 'grain')); h.position.set(.1, .08, 0); cup.add(h); }
const cash = new THREE.Group(); CF.add(cash);
for (let i = 0; i < 6; i++) { const b = L.rbox(.42, .025, .2, .01, i % 2 ? '#5aa85a' : '#6ab86a', 'grain'); b.position.set(Math.sin(i) * .02, i * .026, Math.cos(i) * .015); b.rotation.y = i * .08; cash.add(b); }
const band = L.rbox(.08, .17, .22, .01, '#e8d8a0', 'grain'); band.position.y = .07; cash.add(band);
const plate = new THREE.Group(); CF.add(plate); plate.visible = false;
{ const p = L.pmesh(new THREE.CylinderGeometry(.28, .22, .04, 28), L.paint('#ffffff', 'grain')); plate.add(p); const f1 = L.pmesh(new THREE.SphereGeometry(.12, 16, 12), L.paint('#e8a83a', 'grain')); f1.scale.y = .5; f1.position.set(-.07, .05, 0); plate.add(f1);
  const f2 = L.pmesh(new THREE.SphereGeometry(.09, 16, 12), L.paint('#5ab85a', 'grain')); f2.scale.y = .6; f2.position.set(.1, .05, .04); plate.add(f2); const f3 = L.pmesh(new THREE.SphereGeometry(.08, 16, 12), L.paint('#c8452a', 'grain')); f3.scale.y = .6; f3.position.set(.04, .05, -.1); plate.add(f3); }
const cafeLt = new THREE.PointLight('#fff0d8', 14, 14, 1.3); cafeLt.position.set(0, 3.8, 2.5); CF.add(cafeLt);

// =============== STREET ===============
const CY = TK.city({ seed: 21, tall: 18 }); const ST = CY.G;
const facade = new THREE.Group(); facade.position.set(0, .25, -7.3); ST.add(facade);
{ const wall = L.rbox(9, 4.2, .4, .05, '#e8b07a', 'plaster'); wall.position.y = 2.1; facade.add(wall);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2), new THREE.MeshStandardMaterial({ color: '#ffe0a0', emissive: '#ffb050', emissiveIntensity: .6 })); win.position.set(-1.8, 1.6, .21); facade.add(win);
  const dr = L.rbox(1.3, 2.5, .1, .03, '#3fa88a', 'wood'); dr.position.set(2.1, 1.25, .22); facade.add(dr);
  const aw = new THREE.Group(); aw.position.set(-.2, 3.0, .7); facade.add(aw); for (let i = 0; i < 9; i++) { const s = L.pbox(.7, .06, 1.2, i % 2 ? '#ffffff' : '#e8453c', 'grain'); s.position.set(-2.8 + i * .7, 0, 0); s.rotation.x = .35; aw.add(s); }
  const sg = TK.board(500, 160, 3.2, (g, w, h) => { g.fillStyle = '#2a1a12'; g.fillRect(0, 0, w, h); TK.text(g, 'CAFÉ LUNA', w / 2, h / 2 + 6, 80, '#ffd23f'); }); sg.position.set(-.2, 3.75, .22); facade.add(sg); }

// =============== cast ===============
const man = new Toon({ shirt: '#2a2f3a', pants: '#22252e', collar: '#ffffff', tie: '#c8203a', hair: { color: '#2a1a12', style: 'side' }, seed: 6 });
const girl = new Toon({ shirt: '#e8453c', pants: '#2a2a3a', collar: '#ffffff', belt: '#ffffff', hair: { color: '#5a2a14', style: 'bun' }, hairPin: '#ffd23f', seed: 15, h: 1.68 });
const kid = new Toon({ shirt: '#8a7a6a', pants: '#5a4a3a', pattern: 'plaid', patternColor: '#5a4a3a', hair: { color: '#2a1a12', style: 'spiky' }, head: '#e8dcc8', seed: 6, h: 1.7 });
const mom = new Toon({ shirt: '#e8453c', pants: '#2a2a3a', collar: '#ffffff', belt: '#ffffff', hair: { color: '#5a2a14', style: 'bun' }, glasses: true, build: 'stout', seed: 15, h: 1.66 });
const cast = [man, girl, kid, mom];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
const billsInHand = (side = 0) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.translate(x, y); g.rotate(-.2); for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? '#5aa85a' : '#6ab86a'; g.fillRect(-34 + i * 3, -20 - i * 5, 68, 34); g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(-34 + i * 3, -20 - i * 5, 68, 34); } TK.text(g, '$', 2, -12, 26, '#1a5a1a'); g.restore(); };
function say(s, x, y, t0, t, o = {}) {
  if (t < t0) return; const k = backOut(t0, t0 + .22, t); const size = o.size ?? 64; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(o.rot ?? -.03);
  ctx.font = `900 ${size}px CapFont, Inter`; const lines = s.split('\n'); const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 100, h = size * (lines.length * 1.15 + .7);
  E.roundRect(-w / 2, -h / 2, w, h, h * .35); ctx.fillStyle = o.bg ?? '#ffffff'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  const tx = o.tail ?? -1; ctx.beginPath(); ctx.moveTo(tx * 50, h / 2 - 4); ctx.lineTo(tx * 110, h / 2 + 70); ctx.lineTo(0, h / 2 - 4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(Math.min(0, tx * 50) + 4, h / 2 - 14, 44, 12);
  lines.forEach((l, i) => TK.text(ctx, l, 0, (i - (lines.length - 1) / 2) * size * 1.15 + 4, size, o.col ?? INK)); ctx.restore();
}
// flashback look: muted, warm, film grain, soft vignette
function flashback(t, a = 1) { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = .65 * a; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H); ctx.restore(); TK.sepiaFrame(t, -1, .8 * a); }
const tears = (t, a) => { if (a <= 0) return; };

const ENV = {
  cafe: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff4e4', hemiGround: '#8a6a50', hemiI: 1.25, sunI: 1.6, sunColor: '#fff0d8', sunDir: [.4, .9, .9], exposure: 1.12, tint: '#fff8ee' },
  street: { skyTop: '#2f7ee0', skyBot: '#cfe8ff', fog: ['#cfe8ff', 50, 260], hemiSky: '#c7e2ff', hemiGround: '#7a6a50', hemiI: 1.2, sunI: 2.4, sunDir: [-.6, 1, .55], exposure: 1.08, tint: '#ffffff' },
  golden: { skyTop: '#5b4a9a', skyBot: '#ffb070', fog: ['#f0a070', 40, 220], hemiSky: '#ffd8b8', hemiGround: '#5a4a40', hemiI: 1.15, sunI: 2.6, sunColor: '#ffc080', sunDir: [-.9, .35, .6], exposure: 1.12, tint: '#fff0e0' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const SUNC = { ST: v3(0, 0, -4) };
const cafeState = (o = {}) => { cash.visible = o.cash ?? true; cash.position.set(-.45, 1.03 + (o.drop ?? 0), -.45); plate.visible = !!o.plate; cup.visible = o.cup ?? true; };

// ===================== SHOTS =====================
// 0 — "Este hombre dejó quinientos dólares de propina... por un café." the stack drops next to the cup
const C1 = CUT(1), tQui = T(0, 'quinientos'), tCaf = T(0, 'café.');
S(0, C1, 'CF', 'cafe', (t, lt) => {
  only(CF, man); const drop = 1 - easeOut(.15, .45, t); cafeState({ drop: drop * .6 });
  man.set(-.55, 0, -1.3); man.draw({ face: 'content', facing: -1, look: [-.2, .8], armL: [10, 10], armR: [-60, -30], blink: bl(t, 2) });
  const k = easeOut(0, C1, lt); E.cam(v3(lerp(.4, .15, k), lerp(1.55, 1.4, k), lerp(1.2, .8, k)), v3(-.5, 1.12, -.4), 40, lerp(-6, -2, k) + shake(t, .45, .6, .3)); lens = { focus: lerp(1.75, 1.4, k), blur: 12 };
  fx = (t) => { if (t > tQui - .05) TK.stamp('$500', W / 2, 300, 160, tQui - .05, t, -.08, '#2aa84a'); if (t > tCaf - .05) F.pill('¿POR UN CAFÉ?', W / 2, 480, 80, '#5a3a22', tCaf - .05, t); };
});
// 1 — "La mesera pensó que era un error, y corrió tras él." she finds it, grabs it, runs to the door
const C2 = CUT(2), tErr = T(1, 'error,'), tCor = T(1, 'corrió');
S(C1, C2, 'CF', 'cafe', (t, lt) => {
  only(CF, girl); const run = easeOut(tCor - .1, C2 + .2, t); cafeState({ cash: t < tCor - .2 });
  girl.set(lerp(-1.6, 3.6, run), 0, lerp(-.2, 1.2, run)); girl.draw(t < tCor - .1 ? { face: t > tErr ? 'shock' : 'awe', facing: 1, look: [1, .6], armL: [20, 10], armR: [-25, -130], blink: bl(t, 1) } : Object.assign(E.runPose(lt, 1.8), { face: 'worried', facing: 1, extra: billsInHand(1) }));
  const k = easeOut(0, C2 - C1, lt); E.cam(v3(lerp(-1.4, .4, run), 1.9, lerp(4.0, 4.6, k)), v3(lerp(-1.1, 2.2, run), 1.35, -.3), 42, lerp(0, 4, run)); lens = { focus: 4, blur: 9 };
  fx = (t) => { if (t > tErr - .05 && t < tCor) TK.sticker('¿UN ERROR?', W / 2 + 120, 330, 100, '#ffd23f', tErr - .05, t, .05); if (t > tCor) F.wind(t, .7, 1, 30); };
});
// 2 — "«Señor, se le olvidó esto.» Él sonrió y le dijo: «No es para ti.»" street, she catches him, he turns
const C3 = CUT(3), tSen = T(2, '«señor,'), tSon = T(2, 'sonrió'), tNo = T(2, '«no');
S(C2, C3, 'ST', 'street', (t, lt) => {
  only(ST, man, girl); const turn = t > tSon - .2;
  man.set(1.2, .25, -4.9); man.draw(turn ? { face: t > tNo ? 'smile' : 'content', facing: -1, look: [-1, 0], armL: [20, 10], armR: [-20, -10], blink: bl(t, 2), talk: talk(t, tNo, C3) } : Object.assign(E.walkPose(lt, 1), { back: true, facing: 1 }));
  girl.set(lerp(-2.4, -.3, easeOut(C2, tSen, t)), .25, -4.7); girl.draw(t < tSen ? Object.assign(E.runPose(lt, 1.8), { face: 'worried', facing: 1, extra: billsInHand(1) }) : { face: t > tNo ? 'awe' : 'worried', facing: 1, look: [1, 0], armL: [90, -10], armR: [-20, -10], extra: billsInHand(1), blink: bl(t, 1), talk: talk(t, tSen, tSon - .3) });
  const k = easeOut(0, C3 - C2, lt); E.cam(v3(lerp(-.4, .3, k), 1.9, lerp(.6, -.3, k)), v3(.4, 1.45, -4.8), 42, Math.sin(t * .7) * 1.5); lens = { focus: 5.8, blur: 6 };
  fx = (t) => { say('SEÑOR, SE LE\nOLVIDÓ ESTO', W / 2 - 80, 330, tSen - .05, t, { tail: -1, size: 60 }) ; if (t > tNo - .05) { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0)'; ctx.restore(); say('NO ES PARA TI', W / 2 + 60, 560, tNo - .05, t, { tail: 1, size: 72, bg: '#fff6d8' }); } };
});
// 3 — "«Es para la señora que trabajaba aquí hace quince años.»" medium shot of him looking at the café
const C4 = CUT(4), tSeñ = T(3, 'señora'), tQuin = T(3, 'quince');
S(C3, C4, 'ST', 'golden', (t, lt) => {
  only(ST, man); man.set(.6, .25, -4.6); man.draw({ face: 'content', facing: -1, look: [-.6, -.4], armL: [20, 10], armR: [-20, -10], headTilt: -4, blink: bl(t, 3), talk: talk(t, C3, C4 - .2) });
  const k = easeOut(0, C4 - C3, lt); E.cam(v3(lerp(1.6, 1.3, k), 1.85, lerp(-2.2, -2.8, k)), v3(.25, 1.4, -5.5), 40, -2); lens = { focus: 2.2, blur: 12 };
  fx = (t) => { if (t > tSeñ - .05) F.pill('LA SEÑORA QUE TRABAJABA AQUÍ', W / 2, 300, 56, '#5a3a22', tSeñ - .05, t); if (t > tQuin - .05) TK.stamp('HACE 15 AÑOS', W / 2, 440, 104, tQuin - .05, t, -.05, '#e8a83a'); };
});
// 4 — "«Un día entré sin un peso. Tenía tanta hambre que no podía ni pararme.»" FLASHBACK: the hungry kid at the display case
const C5 = CUT(5), tPes = T(4, 'peso.'), tHam = T(4, 'hambre'), tPar = T(4, 'pararme.»');
S(C4, C5, 'CF', 'cafe', (t, lt) => {
  only(CF, kid); cafeState({ cash: false, cup: false });
  const weak = ss(tHam, tPar, t);
  kid.set(2.0, 0, -1.4); kid.draw({ face: t > tHam ? 'sad' : 'worried', facing: -1, look: [.3, .5], armL: [30, 30], armR: [-50, -110], lean: lerp(4, 22, weak), legL: [lerp(6, 20, weak), lerp(0, -30, weak)], legR: [-6, 0], blink: bl(t, 1), rot: Math.sin(t * 2) * 2 * weak });
  const k = easeOut(0, C5 - C4, lt); E.cam(v3(lerp(.6, .9, k), 1.8, lerp(2.4, 1.8, k)), v3(2.1, 1.1, -1.6), 42, lerp(2, -2, k)); lens = { focus: 3.2, blur: 10 };
  fx = (t) => { flashback(t); if (t < C4 + .2) E.flash(1 - (t - C4) / .2); if (t > tPes - .05) TK.stamp('SIN UN PESO', W / 2, 300, 110, tPes - .05, t, -.06, '#7a3a14');
    if (t > tHam) { const [sx, sy] = TK.toScreen(2.0, 1.1, -1.4); ctx.save(); ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(sx, sy, 90 + i * 30 + Math.sin(t * 20) * 6, -.5, .5); ctx.stroke(); } ctx.restore(); F.pill('¡GRRR!', W / 2 + 230, 560, 60, '#7a3a14', tHam, t); } };
});
// 5 — "«Una mesera me dio de comer... y lo pagó de su propio sueldo.»" FLASHBACK: the older waitress serves him and winks
const C6 = CUT(6), tCom = T(5, 'comer...'), tSue = T(5, 'sueldo.»');
S(C5, C6, 'CF', 'cafe', (t, lt) => {
  only(CF, kid, mom); cafeState({ cash: false, cup: false, plate: t > tCom - .3 }); plate.position.set(-.5, 1.05 + (1 - easeOut(tCom - .3, tCom, t)) * .4, -.3);
  kid.set(-1.1, .2, -.25); kid.draw(Object.assign({}, E.POSES.sit, { face: t > tCom ? 'happy' : 'awe', facing: 1, look: [1, .4], armL: [80, 20], armR: [-20, -30], blink: bl(t, 1) }));
  mom.set(.35, 0, -.6); mom.draw({ face: t > tCom ? 'smug' : 'smile', facing: -1, look: [-1, .3], armL: t < tCom ? [90, -10] : [10, 10], armR: [-20, -10], blink: bl(t, 2), sticker: t > tCom ? 'sparkle' : null });
  const k = easeOut(0, C6 - C5, lt); E.cam(v3(lerp(-.6, -.4, k), 2.0, lerp(5.2, 4.6, k)), v3(-.45, 1.4, -.4), 42, 0); lens = { focus: 4.6, blur: 8 };
  fx = (t) => { flashback(t); if (t > tCom + .1 && t < tCom + .7) { const [sx, sy] = TK.toScreen(.4, 1.62, -.6); E.bigText('😉', sx - 40, sy - 160, 90, { scale: backOut(tCom + .1, tCom + .3, t) }); }
    if (t > tSue - .05) TK.stamp('DE SU PROPIO SUELDO', W / 2, 300, 84, tSue - .05, t, -.05, '#7a3a14'); };
});
// 6 — "La mesera joven se quedó en silencio... esa señora era su mamá." present: close-up, tears, the twist
const C7 = CUT(7), tSil = T(6, 'silencio...'), tMam = T(6, 'mamá.');
S(C6, C7, 'ST', 'golden', (t, lt) => {
  only(ST, girl); girl.set(-.2, .25, -4.7); girl.draw({ face: t > tMam ? 'sad' : 'awe', facing: 1, look: [1, -.1], armL: [60, 90], armR: [-60, -90], extra: billsInHand(0), blink: t > tSil && t < tMam ? false : bl(t, 1), sticker: t > tMam ? 'tear' : null, stickerK: 1 });
  const k = easeOut(0, C7 - C6, lt); E.cam(v3(lerp(.3, .1, k), 1.62, lerp(-2.6, -3.3, k)), v3(-.2, 1.32, -4.7), 38, shake(t, tMam, .6, .4)); lens = { focus: lerp(2.1, 1.4, k), blur: 13 };
  fx = (t) => { if (t < C6 + .2) E.flash(1 - (t - C6) / .2); if (t > tMam - .05) { TK.stamp('ERA SU', W / 2, 280, 130, tMam - .05, t, -.06, '#e8453c'); TK.stamp('MAMÁ', W / 2, 440, 160, tMam + .15, t, .05, '#e8453c'); } };
}, { hard: true });
// 7 — "A veces el bien que haces... regresa a tu familia. ¿Lo adivinaste?" wide: the two in front of the café at golden hour
const tFam = T(7, 'familia.'), tAdi = T(7, '¿lo');
S(C7, END, 'ST', 'golden', (t, lt) => {
  only(ST, man, girl);
  man.set(.75, .25, -4.9); man.draw({ face: 'smile', facing: -1, look: [-1, 0], armL: [20, 10], armR: [-60, 80], blink: bl(t, 2) });
  girl.set(-.4, .25, -4.8); girl.draw({ face: 'happy', facing: 1, look: [1, 0], armL: [60, 90], armR: [-60, -90], extra: billsInHand(0), sticker: 'tear', stickerK: 1, blink: bl(t, 1) });
  const k = easeOut(0, END - C7, lt); E.cam(v3(lerp(.2, .1, k), lerp(1.7, 2.3, k), lerp(1.6, 3.8, k)), v3(.15, 2.0, -5.5), 42, lerp(-2, 0, k)); lens = { focus: lerp(6.4, 8.8, k), blur: 5 };
  fx = (t) => { if (t > tFam - .05) F.pill('EL BIEN REGRESA', W / 2, 300, 88, '#e8a83a', tFam - .05, t); if (t > tAdi - .05) TK.sticker('¿LO ADIVINASTE?', W / 2, 460, 88, '#ffffff', tAdi - .05, t, -.04); TK.blackout(ss(END - .35, END, t)); };
});

E.run({
  duration: END, sets: { CF, ST }, shots, words: WD,
  render: (t, shot) => { E.aimSun(SUNC[shot.set] || v3(0, 0, 0), 20); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.6, push: .06, kick: .16 }, xfade: 4 / 30,
});
