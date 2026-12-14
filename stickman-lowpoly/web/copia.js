// ¿Y SI HUBIERA OTRA PERSONA EXACTAMENTE IGUAL A TI? — guion del usuario (2026-12-14), cartoon 3D, cuerpo v2 con ropa
// variada (castLooks), cámara y grado RicksClips medidos, narrador Jorge, 60 fps. Escenarios: cuarto de noche con el
// celular, espacio con la Tierra y su gemela, plataforma de átomos, barrio europeo con la misma casa bajo otro cielo,
// fila infinita de copias, cruce de caminos (la decisión distinta), dos islas flotando.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as HK from './histkit.js';
import * as SPK from './space.js';
import * as C from './cosmos.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
const { T, CUT, SEG, END, WD } = await K.timing('copia');

// ---------- ROOM (night; the window shows our galaxy, or another one) ----------
const R = TK.room({ wall: '#3f8f86', wall2: '#4a9a90', floor: '#8a5a3a', blanket: '#ff6a5a', bedFrame: '#5a3a26', door: '#2a4a6a', lampI: 9 }); const RM = R.G;
const paintWin = (other) => { const { g, t } = R.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, other ? '#1a0630' : '#060a24'); gr.addColorStop(1, other ? '#5a1a6a' : '#1a2a5a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  E.srand(other ? 9 : 3); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${E.rr(.3, 1)})`; g.fillRect(E.rr(0, 256), E.rr(0, 256), 2, 2); }
  C.paintGalaxy(g, other ? 120 : 170, other ? 130 : 80, other ? 110 : 36, other ? { seed: 41, arm: '255,140,220', core: '255,220,255', tilt: .6, rot: .7, n: 900 } : { seed: 5, n: 300, tilt: .4 });
  if (other) { g.fillStyle = '#ffb040'; g.beginPath(); g.arc(50, 60, 16, 0, 7); g.fill(); } t.needsUpdate = true; };
const poster = TK.board(256, 360, 1.0, (g) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, 256, 360); g.fillStyle = '#e8453c'; g.beginPath(); g.arc(128, 150, 90, 0, 7); g.fill(); g.font = '900 40px CapFont, Inter'; g.fillStyle = '#1c1519'; g.textAlign = 'center'; g.fillText('ROCK', 128, 320); });
poster.position.set(1.0, 3.0, -2.87); RM.add(poster);
// ---------- SPACE (Earth and its twin, corridor of identical planets) ----------
const SP = new THREE.Group(); SP.add(C.deepSky(5));
const earth = SPK.makeEarth(6); SP.add(earth.G);
const earth2 = SPK.makeEarth(6); earth2.G.position.set(0, 0, -900); SP.add(earth2.G);
const bigGal = C.galaxy(1600, 21, { tilt: .45, rot: .4, n: 4000 }); bigGal.position.set(260, -60, -900); bigGal.lookAt(0, 0, 0); SP.add(bigGal);
const corridor = []; for (let i = 0; i < 18; i++) { const p = earth.G.clone(); p.scale.setScalar(.5); p.position.set(i % 2 ? 9 : -9, 0, -200 - i * 22); SP.add(p); corridor.push(p); }
// ---------- STAGE (round platform floating in space) ----------
const ST = new THREE.Group(); ST.add(C.deepSky(8, { galaxies: 30 }));
{ const p = L.pmesh(new THREE.CylinderGeometry(3.2, 2.6, .6, 64), L.paint('#3a3f6a', 'metal', { rough: .5 })); p.position.y = -.3; ST.add(p);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(3.2, .06, 8, 64), new THREE.MeshBasicMaterial({ color: '#7ad0ff', toneMapped: false })); rim.rotation.x = Math.PI / 2; ST.add(rim);
  const gal = C.galaxy(90, 33, { arm: '200,150,255', tilt: .5 }); gal.position.set(-20, 18, -80); ST.add(gal); }
// ---------- CITY (europea): your house, then the same house under another sky ----------
const CE = TK.city({ kind: 'europea', seed: 11 }); const EXT = CE.G;
const home = CE.blds.filter(b => b.side < 0).sort((a, b) => Math.abs(a.x) - Math.abs(b.x))[0]; const HX = home.x;
const alienSky = new THREE.Group(); EXT.add(alienSky); alienSky.visible = false;
{ const pl = L.pmesh(new THREE.SphereGeometry(40, 48, 32), L.paint('#c86ad8', 'grain'), false); pl.position.set(HX - 300, 120, -110); alienSky.add(pl);
  const ring = F.ringMesh(55, 90, (g, w, h) => { for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${200 + i * 1.2},${170 + i},255,${.25 + .5 * ((i * 7) % 5) / 5})`; g.fillRect(i * w / 40, 0, w / 40 + 1, h); } }); ring.position.copy(pl.position); ring.rotation.set(1.35, .5, .3); alienSky.add(ring);
  const gal = C.galaxy(260, 44, { arm: '255,160,230', tilt: .5 }); gal.position.set(HX - 260, 150, 60); gal.lookAt(HX, 0, 0); alienSky.add(gal); }
// ---------- LINE (infinite floor with a row of copies) ----------
const LN = new THREE.Group(); LN.add(C.deepSky(11, { galaxies: 20, bg: '#0a0620' }));
{ const fl = L.pmesh(new THREE.PlaneGeometry(40, 600), L.paint('#7ad0c8', 'tiles', { scale: .5 }), false); fl.rotation.x = -Math.PI / 2; fl.position.z = -280; LN.add(fl); }
// ---------- VOID (two floating islands) ----------
const VD = new THREE.Group(); VD.add(C.deepSky(14, { galaxies: 34 }));
const island = (col) => { const g = new THREE.Group(); const top = L.pmesh(new THREE.CylinderGeometry(1.6, 1.4, .4, 40), L.paint(col, 'grass', { scale: .8 })); g.add(top);
  const rock = L.pmesh(new THREE.ConeGeometry(1.4, 2.6, 24), L.paint('#8a6a5a', 'rockStrata', { scale: .6 })); rock.rotation.x = Math.PI; rock.position.y = -1.5; g.add(rock); const tr = TK.tree(.45, 3); tr.position.set(-.8, .2, -.6); g.add(tr); return g; };
const isA = island('#5fae4a'), isB = island('#c86ad8'); VD.add(isA, isB);

// ---------- cast (body v2, varied looks) ----------
const LK = castLooks('copia', [{ g: 'm', hat: 0, outfit: 'hoodie' }, { g: 'm', hat: 1 }, 'f', { g: 'f', hat: 1 }, { g: 'm', age: 'old' }, 'm']);
const look = { shirt: '#ff7a1a', pants: '#2a3a6a', seed: 5, ...LK[0] };
const yo = new Toon(look), twin = new Toon({ ...look, seed: 6 });
const rich = new Toon({ ...look, outfit: 'suit', outfitColor: '#2a2f3a', shirt: '#f4f4f0', bowtie: '#e8453c', seed: 7 });        // the copy whose life changed
const astro = new Toon({ ...look, outfit: 'jumpsuit', shirt: '#f2f4f8', tag: 'TÚ 2', seed: 8 });
const others = LK.slice(1).map((lk, i) => new Toon({ shirt: ['#3a7fd8', '#e8453c', '#3fb39b', '#7a3ad8', '#ffd23f'][i], pants: '#2a2f3a', seed: 20 + i, ...lk }));
const crowd = []; for (let i = 0; i < 14; i++) crowd.push(new Toon({ ...look, seed: 40 + i }));
const cast = [yo, twin, rich, astro, ...others, ...crowd];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const hd = Q.headTop;
const bl = (t, s = 0) => E.blinkAt(t, s);
const helm = (g, J) => F.bubble(g, J);
const phoneHand = (glow = 1, i = 1) => (g, J) => { const [x, y] = J.arms[i][2]; g.save(); g.translate(x, y - 20); g.rotate(-.15);
  if (glow > 0) { const gr = g.createRadialGradient(0, 0, 5, 0, 0, 140); gr.addColorStop(0, `rgba(160,220,255,${.6 * glow})`); gr.addColorStop(1, 'rgba(160,220,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 140, 0, 7); g.fill(); }
  g.beginPath(); g.roundRect(-22, -44, 44, 88, 10); g.fillStyle = '#1e1b24'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.roundRect(-16, -37, 32, 74, 6); g.fillStyle = `rgba(120,200,255,${.4 + .6 * glow})`; g.fill(); g.restore(); };
const PHONE_POSE = { armL: [120, -80], armR: [-20, -20] };
const bodyScreen = (c) => { const p = c.sprite.position; const [x0, y0] = TK.toScreen(p.x, p.y, p.z), [x1, y1] = TK.toScreen(p.x, p.y + 1.8, p.z); return [x0, (y0 + y1) / 2, y0 - y1]; };
const videoScreen = (t) => (g, sw, sh) => { g.fillStyle = '#05060f'; g.fillRect(0, 0, sw, sh); C.paintGalaxy(g, sw / 2, sh * .42, sw * .45, { seed: 7, n: 500 });
  g.font = '900 34px CapFont, Inter'; g.textAlign = 'center'; g.fillStyle = '#ffd23f'; g.fillText('¿OTRO', sw / 2, sh * .72); g.fillText('TÚ?', sw / 2, sh * .72 + 40);
  g.fillStyle = '#e8263a'; g.fillRect(14, sh - 30, (sw - 28) * ((t * .2) % 1), 8); };
// 10^(10^28)
const power = (x, y, s, a, rot = -.04) => { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(a, a); ctx.rotate(rot); ctx.lineJoin = 'round'; ctx.textBaseline = 'alphabetic';
  const part = (str, px, py, sz, col) => { ctx.font = `900 ${sz}px CapFont, Inter`; ctx.lineWidth = sz * .14; ctx.strokeStyle = INK; ctx.strokeText(str, px, py); ctx.fillStyle = col; ctx.fillText(str, px, py); return ctx.measureText(str).width; };
  ctx.font = `900 ${s}px CapFont, Inter`; const w1 = ctx.measureText('10').width; ctx.font = `900 ${s * .6}px CapFont, Inter`; const w2 = ctx.measureText('10').width; ctx.font = `900 ${s * .38}px CapFont, Inter`; const w3 = ctx.measureText('28').width;
  ctx.font = `900 ${s * .5}px CapFont, Inter`; const w4 = ctx.measureText(' m').width; let px = -(w1 + w2 + w3 + w4) / 2;
  px += part('10', px, 0, s, '#ffffff'); px += part('10', px, -s * .55, s * .6, '#ffd23f'); px += part('28', px, -s * .95, s * .38, '#ff7ac0'); part(' m', px, 0, s * .5, '#8fd8ff'); ctx.restore(); };
const callout = (s, x, y, tx, ty, t0, t, col = '#ff3aa0') => { if (t < t0) return; ctx.save(); ctx.globalAlpha = ss(t0, t0 + .2, t); ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff'; ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke(); ctx.restore(); F.pill(s, x, y, 54, col, t0, t); };
// a fork in the road (2D): two arrows, one lights up
const fork = (x, y, k, pick, t) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [dir, lab, col] of [[-1, 'TÚ', '#3a7fd8'], [1, 'ÉL', '#ff3aa0']]) { const on = dir === 1 ? pick : 1 - pick * .5; ctx.save(); ctx.rotate(dir * .5); ctx.globalAlpha = .4 + .6 * on;
    ctx.lineWidth = 46; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -260); ctx.stroke(); ctx.lineWidth = 30; ctx.strokeStyle = col; ctx.stroke();
    ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-60, -240); ctx.lineTo(0, -330); ctx.lineTo(60, -240); ctx.closePath(); ctx.fill(); ctx.stroke();
    TK.text(ctx, lab, 0, -390, 64, '#ffffff', { stroke: 12 }); ctx.restore(); }
  ctx.restore(); };

const ENV = {
  room: { skyTop: '#1a2a5a', skyBot: '#3a4a8a', fog: null, hemiSky: '#c0c8ff', hemiGround: '#5a4a60', hemiI: 1.15, sunI: 1.6, sunColor: '#c8d0ff', sunDir: [-.6, .8, .7], exposure: 1.12, tint: '#f4f0ff', sky: false },
  room2: { skyTop: '#2a0a3a', skyBot: '#5a2a7a', fog: null, hemiSky: '#ffc8f0', hemiGround: '#5a3a60', hemiI: 1.15, sunI: 1.6, sunColor: '#ffc0e8', sunDir: [.6, .8, .7], exposure: 1.12, tint: '#fff0fa', sky: false },
  roomDark: { skyTop: '#0a0a1a', skyBot: '#14142a', fog: null, hemiSky: '#8a6aa8', hemiGround: '#2a1a2a', hemiI: .7, sunI: 1.1, sunColor: '#ff8aa0', sunDir: [.8, .5, .6], exposure: 1.05, tint: '#ffe8ee', sky: false },
  space: { skyTop: '#02030a', skyBot: '#050714', fog: null, hemiSky: '#8090d0', hemiGround: '#101020', hemiI: .7, sunI: 2.8, sunColor: '#fff0d8', sunDir: [-1, .4, .7], exposure: 1.05, tint: '#ffffff', sky: false },
  stage: { skyTop: '#02030a', skyBot: '#050714', fog: null, hemiSky: '#a0b0ff', hemiGround: '#302040', hemiI: 1.1, sunI: 2.6, sunColor: '#ffe8d0', sunDir: [-.6, 1, .9], exposure: 1.1, tint: '#ffffff', sky: false },
  line: { skyTop: '#0a0620', skyBot: '#1a1040', fog: ['#1a1040', 20, 140], hemiSky: '#c0b0ff', hemiGround: '#3a2a60', hemiI: 1.2, sunI: 2.4, sunColor: '#ffe0f0', sunDir: [-.5, 1, .8], exposure: 1.12, tint: '#fff4ff', sky: false },
  day: { ...CE.env, day: true },
  alien: { ...CE.env, skyTop: '#2a0a4a', skyBot: '#d07ac8', fog: ['#b070b8', 50, 240], hemiSky: '#ffb0f0', hemiGround: '#4a3060', sunColor: '#ffc0f0', tint: '#fff0fa' },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => E.cam(p, l, fov, roll);

// ===================== SHOTS =====================
// 0a — "¿Y si te dijera que ahora mismo," you in bed-room light, scrolling the phone. Title.
const tEn = T(0, 'en'), tHay = T(0, 'hay'), tExa = T(0, 'exactamente'), C1 = CUT(1);
S(0, tEn - .05, 'RM', 'room', (t) => {
  only(RM, yo); paintWin(0); yo.set(-1.2, 0, -1.5); yo.draw({ face: 'smile', facing: 1, look: [.4, .6], ...PHONE_POSE, extra: phoneHand(1), blink: bl(t), t });
  cam(v3(-.7, 1.6, 2.3), v3(-1.25, 1.35, -1.5), 46); lens = { focus: 3.8, blur: 8 };
  fx = (t) => TK.title(t, ['¿HAY OTRO', 'TÚ?'], tEn + 1.4, ['#ffffff', '#ffd23f'], 300, 124);
});
// 0b — "en algún lugar del universo," the camera rockets out of Earth into the galaxy
S(tEn - .05, tHay - .05, 'SP', 'space', (t) => {
  only(SP); earth.G.visible = true; earth2.G.visible = false; corridor.forEach(p => p.visible = false); earth.planet.rotation.y = t * .1; earth.clouds.rotation.y = t * .12;
  const k = easeIn(tEn - .05, tHay - .05, t); cam(v3(lerp(2, 60, k), lerp(4, 120, k), lerp(14, 520, k)), v3(lerp(0, 120, k), lerp(0, -30, k), lerp(0, -400, k)), 50, lerp(0, -20, k)); lens = { focus: 30, blur: 0 };
  fx = (t) => { E.speedLines(t, .5 * ss(tEn, tEn + .4, t), 'radial'); F.pill('EN ALGÚN LUGAR DEL UNIVERSO', W / 2, 360, 54, '#7a3ad8', tEn + .3, t); };
});
// 0c — "hay otra persona" CUT: the same room, the same you… another galaxy in the window
S(tHay - .05, tExa - .05, 'RM', 'room2', (t) => {
  only(RM, twin); paintWin(1); twin.set(-1.2, 0, -1.5); twin.draw({ face: 'smile', facing: 1, look: [.4, .6], ...PHONE_POSE, extra: phoneHand(1), blink: bl(t, 2), t });
  cam(v3(.1, 1.95, 3.3), v3(-1.3, 1.75, -1.8), 46); lens = { focus: 4.2, blur: 6 };
  fx = (t) => { E.flash(.8 * (1 - ss(tHay - .05, tHay + .15, t))); const [wx, wy] = TK.toScreen(-1.6, 3.1, -2.88); callout('OTRA GALAXIA', W / 2 + 140, 560, wx + 40, wy + 30, tHay + .2, t); };
});
// 0d — "exactamente igual a ti…" split portrait: you | the copy, stamp IGUAL
S(tExa - .05, C1, 'RM', 'room2', (t) => {
  only(RM, twin); paintWin(1); twin.set(-1.2, 0, -1.5); twin.draw({ face: 'smug', facing: 1, look: [.8, .2], ...PHONE_POSE, extra: phoneHand(1), t });
  cam(v3(-.55, 1.95, 1.6), v3(-1.2, 1.45, -1.5), 40); lens = { focus: 3, blur: 10 };
  fx = (t) => { const k = backOut(tExa, tExa + .25, t); if (k > 0) { yo.draw({ face: 'shock', facing: 1, look: [-.6, .2], t, mouthOpen: .6 });
      ctx.save(); ctx.translate(250, 640); ctx.scale(k, k); ctx.rotate(-.06); ctx.fillStyle = '#f4ecd8'; ctx.fillRect(-190, -230, 380, 460); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.strokeRect(-190, -230, 380, 460);
      ctx.fillStyle = '#3a4a8a'; ctx.fillRect(-170, -210, 340, 360); ctx.drawImage(yo.c, 70, yo.top - 40, 460, 540, -170, -210, 340, 400); TK.text(ctx, 'TÚ', 0, 196, 52, '#1c1519'); ctx.restore(); }
    TK.stamp('IGUAL', W / 2 + 180, 1000, 120, tExa + .35, t, -.08, '#ff3aa0'); };
});
// 1 — "leyendo esto?" close on the copy's phone: this very video
S(C1, CUT(2), 'RM', 'room2', (t) => {
  only(RM, twin); paintWin(1); twin.set(-1.2, 0, -1.5); twin.draw({ face: 'shock', facing: 1, look: [.4, .6], ...PHONE_POSE, extra: phoneHand(1), sticker: 'exclaim', stickerK: 1.2, t });
  cam(v3(-.75, 1.75, 1.5), v3(-1.25, 1.35, -1.5), 44); lens = { focus: 3, blur: 11 };
  fx = (t) => { const k = backOut(SEG(1), SEG(1) + .25, t); TK.phone(W / 2 + 220, 1460, 300 * k + 1, videoScreen(t), { rot: .06 }); F.pill('¡ESTE MISMO VIDEO!', W / 2, 330, 64, '#e8263a', SEG(1) + .2, t); };
});
// 2 — "Escucha bien." push-in on you, eyes narrow, sound rings
S(CUT(2), CUT(3), 'RM', 'room', (t) => {
  only(RM, yo); paintWin(0); yo.set(-1.2, 0, -1.5); yo.draw({ face: 'suspicious', facing: 1, look: [.9, .3], armL: [10, 10], armR: [-150, -40], t });
  const k = easeOut(CUT(2), CUT(3), t); cam(v3(-.6, 1.95, lerp(2.4, 1.7, k)), v3(-1.2, 1.45, -1.5), 40); lens = { focus: 2.8, blur: 12 };
  fx = (t) => { const [x, y] = hd(yo, -.25); Q.soundRings(x + 120, y + 40, t, ss(SEG(2), SEG(2) + .2, t)); TK.sticker('!', x + 260, y - 60, 150, '#ffd23f', SEG(2) + .1, t, .12); };
});
// 3a — "Si el universo es infinito," the corridor of planets runs to infinity
const tInf = T(3, 'infinito,'), tCom = T(3, 'combinaciones'), tTar = T(3, 'tarde'), tRep = T(3, 'repiten.');
S(CUT(3), tCom - .1, 'SP', 'space', (t) => {
  only(SP); earth.G.visible = false; earth2.G.visible = false; corridor.forEach(p => { p.visible = true; p.rotation.y = t * .2; });
  const z = lerp(-150, -260, easeOut(CUT(3), tCom + 1, t)); cam(v3(0, 3, z), v3(0, 0, z - 60), 52); lens = { focus: 30, blur: 0 };
  fx = (t) => { E.bigText('∞', W / 2, 560, 300, { color: '#8fd8ff', stroke: INK, scale: backOut(tInf - .2, tInf + .1, t), rot: .03 }); F.pill('SI EL UNIVERSO ES INFINITO', W / 2, 330, 56, '#7a3ad8', SEG(3), t); E.speedLines(t, .15, 'radial'); };
});
// 3b — "las combinaciones de átomos" you pop into coloured atoms
S(tCom - .1, tTar - .05, 'ST', 'stage', (t) => {
  only(ST, yo); const brk = t > tCom + .25; yo.group.visible = !brk; yo.set(0, 0, 0); yo.draw({ face: 'shock', facing: 1, look: [.3, .2], armL: [150, 20], armR: [-150, -20], sticker: 'exclaim', stickerK: 1.2, t });
  cam(v3(.3, 1.3, 4.2), v3(0, 1.1, 0), 48); lens = { focus: 4, blur: 6 };
  fx = (t) => { if (brk) { const [x, y, h] = bodyScreen(yo); C.particles(x, y, h, ss(tCom + .25, tTar, t) * .7, t); E.flash(.5 * (1 - ss(tCom + .2, tCom + .5, t))); }
    TK.sticker('ÁTOMOS', W / 2, 400, 120, '#ffd23f', tCom + .3, t, -.06); };
});
// 3c — "tarde o temprano se repiten." the atoms snap back… into many of you
S(tTar - .05, CUT(4), 'LN', 'line', (t) => {
  only(LN, ...crowd.slice(0, 9)); crowd.slice(0, 9).forEach((c, i) => { const on = t > tTar + i * .12; c.group.visible = on; c.set((i % 3 - 1) * 1.3, 0, -Math.floor(i / 3) * 2.6); c.draw({ face: ['smile', 'grin', 'cheeky'][i % 3], facing: i % 2 ? -1 : 1, squash: on ? .25 * (1 - ss(tTar + i * .12, tTar + i * .12 + .2, t)) : 0, blink: bl(t, i), t }); });
  cam(v3(.4, 2.2, 6.2), v3(0, 1.0, -2.4), 46); lens = { focus: 6, blur: 3 };
  fx = (t) => { TK.stamp('SE REPITEN', W / 2, 360, 110, tRep - .15, t, -.06, '#ff3aa0'); };
});
// 4 — "Y eso significa que existe otro planeta Tierra," two Earths side by side
const tOtr = T(4, 'otro');
S(CUT(4), CUT(5), 'SP', 'space', (t) => {
  only(SP); corridor.forEach(p => p.visible = false); earth.G.visible = true; earth2.G.visible = t > tOtr - .1; earth.planet.rotation.y = t * .1; earth2.planet.rotation.y = t * .1;
  earth.G.position.set(-8, 0, 0); earth2.G.position.set(8, 0, 0); earth2.G.scale.setScalar(backOut(tOtr - .1, tOtr + .25, t) + .001);
  const k = easeOut(CUT(4), CUT(5), t); cam(v3(lerp(-6, 0, k), 2, lerp(34, 44, k)), v3(lerp(-6, 0, k), 0, 0), 48); lens = { focus: 40, blur: 0 };
  fx = (t) => { if (t > tOtr - .1 && t < tOtr + .2) E.flash(.6 * (1 - ss(tOtr - .1, tOtr + .2, t))); const [x1, y1] = TK.toScreen(-8, 7, 0), [x2, y2] = TK.toScreen(8, 7, 0);
    F.pill('LA TUYA', x1, y1, 48, '#3a7fd8', SEG(4) + .2, t); F.pill('OTRA TIERRA', x2, y2, 48, '#ff3aa0', tOtr + .15, t); };
});
// 5a — "otra casa" your house on a sunny European street
const tIgu = T(5, 'igual');
S(CUT(5), tIgu - .05, 'EXT', 'day', (t) => {
  only(EXT); alienSky.visible = false; cam(v3(HX + 15, 1.7, 1.8), v3(HX - 3, 6.5, -6.5), 56); lens = { focus: 14, blur: 2 };
  fx = (t) => F.pill('TU CASA', W / 2, 360, 66, '#3a7fd8', SEG(5) + .1, t);
});
// 5b — "igual a la tuya…" the very same house… under an alien sky with a ringed planet
S(tIgu - .05, CUT(6), 'EXT', 'alien', (t) => {
  only(EXT); alienSky.visible = true; cam(v3(HX + 15.5, 1.5, 2.2), v3(HX - 3, 8, -6), 60); lens = { focus: 14, blur: 2 };
  fx = (t) => { E.flash(.7 * (1 - ss(tIgu - .05, tIgu + .2, t))); TK.stamp('IGUAL', W / 2, 360, 120, tIgu + .1, t, -.07, '#ff3aa0'); F.pill('OTRO PLANETA', W / 2, 520, 50, '#7a3ad8', tIgu + .35, t); };
});
// 6a — "y otro tú," the copy steps out of the door and waves
const tCar = T(6, 'cara,'), tRec = T(6, 'recuerdos'), tCel = T(6, 'celular');
S(CUT(6), tCar - .4, 'EXT', 'alien', (t) => {
  only(EXT, twin); alienSky.visible = true; twin.set(HX + .6, .25, -5.2); twin.draw({ face: 'grin', facing: -1, look: [-.2, .1], armL: [150 + Math.sin(t * 12) * 18, 20], armR: [-10, -10], blink: bl(t, 2), t });
  cam(v3(HX + 1.6, 1.6, -1.4), v3(HX + .7, 1.35, -5.2), 44); lens = { focus: 4, blur: 7 };
  fx = (t) => { const [x, y] = hd(twin, .2); F.pill('OTRO TÚ', x, y - 60, 62, '#ff3aa0', SEG(6) + .1, t); };
});
// 6b — "con tu misma cara," face to face: you and the copy, mirror poses
S(tCar - .4, tRec - .4, 'ST', 'stage', (t) => {
  only(ST, yo, twin); yo.group.visible = true; yo.set(-.55, 0, 0); twin.set(.55, 0, 0);
  yo.draw({ face: 'shock', facing: 1, look: [1, 0], armL: [60, -30], armR: [-10, -10], t }); twin.draw({ face: 'shock', facing: -1, look: [1, 0], armL: [60, -30], armR: [-10, -10], t });
  cam(v3(0, 1.8, 3.0), v3(0, 1.65, 0), 40); lens = { focus: 3, blur: 8 };
  fx = (t) => { TK.stamp('MISMA CARA', W / 2, 360, 104, tCar - .1, t, -.05, '#ff3aa0'); };
});
// 6c — "tus mismos recuerdos" the same memory bubble over both heads
S(tRec - .4, tCel - .3, 'ST', 'stage', (t) => {
  only(ST, yo, twin); yo.set(-.55, 0, 0); twin.set(.55, 0, 0);
  yo.draw({ face: 'blissful', facing: 1, look: [.3, .8], t }); twin.draw({ face: 'blissful', facing: -1, look: [.3, .8], t });
  cam(v3(.2, 1.5, 4.0), v3(0, 1.5, 0), 44); lens = { focus: 4, blur: 6 };
  fx = (t) => { const [x1, y1] = hd(yo, .55), [x2, y2] = hd(twin, .55); for (const [x, y] of [[x1, y1], [x2, y2]]) TK.thought(['family', 'heart', 'house'][Math.floor(Math.max(0, t - tRec) * 2.2) % 3], x, y - 40, .8 * backOut(tRec - .3, tRec, t), t);
    F.pill('MISMOS RECUERDOS', W / 2, 1060, 56, '#7a3ad8', tRec, t); };
});
// 6d — "y tu mismo celular en la mano." both phones, the same cracked corner
S(tCel - .3, CUT(7), 'RM', 'room2', (t) => {
  only(RM, twin); paintWin(1); twin.set(-1.2, 0, -1.5); twin.draw({ face: 'smile', facing: 1, look: [.4, .6], ...PHONE_POSE, extra: phoneHand(1), t });
  cam(v3(-.8, 1.6, 1.3), v3(-1.25, 1.3, -1.5), 42); lens = { focus: 2.9, blur: 11 };
  fx = (t) => { const k = backOut(tCel - .2, tCel + .1, t); for (const [x, r, c] of [[W / 2 - 200, -.1, '#3a7fd8'], [W / 2 + 200, .1, '#ff3aa0']]) { TK.phone(x, 1460, 230 * k + 1, videoScreen(t), { rot: r }); }
    F.pill('MISMO CELULAR', W / 2, 330, 62, '#1a1a22', tCel, t); };
});
// 7 — "Pero aquí viene lo inquietante:" lights drop, you freeze, red glitch
S(CUT(7), CUT(8), 'RM', 'roomDark', (t) => {
  only(RM, yo); paintWin(0); yo.set(-1.2, 0, -1.5); yo.draw({ face: 'scared', facing: 1, look: [.9, .1], armL: [40, -20], armR: [-40, 20], sticker: 'shiver', stickerK: 1, t });
  const k = easeOut(CUT(7), CUT(8), t); cam(v3(-.4, 1.8, lerp(2.8, 2.0, k)), v3(-1.2, 1.35, -1.5), 42, shake(t, SEG(7), .4, .5)); lens = { focus: 3, blur: 10 };
  fx = (t) => { E.glitch(t, .5 * (1 - ss(SEG(7), SEG(7) + .5, t))); TK.stamp('INQUIETANTE', W / 2, 360, 104, T(7, 'inquietante:') - .1, t, -.06, '#e0261c'); E.vignette(.6); };
});
// 8a — "está tan lejos" warp down the corridor of planets, distance counter
const tNum = T(8, 'número'), tCab = T(8, 'cabría'), tTod = T(8, 'todo');
S(CUT(8), tNum - .1, 'SP', 'space', (t) => {
  only(SP); earth.G.visible = false; earth2.G.visible = false; corridor.forEach(p => { p.visible = true; p.rotation.y = t * .3; });
  const z = lerp(-150, -560, easeIn(CUT(8), tNum + .3, t)); cam(v3(0, 2, z), v3(0, 0, z - 60), 56); lens = { focus: 30, blur: 0 };
  fx = (t) => { E.speedLines(t, .7, 'radial'); F.pill('DISTANCIA AL OTRO TÚ', W / 2, 1360, 50, '#141a3a', SEG(8) + .2, t); power(W / 2, 1580, 140, backOut(SEG(8) + .3, SEG(8) + .55, t)); };
});
// 8b — "que el número no cabría escrito" a 1 followed by a spiral of zeros wrapping the galaxy
S(tNum - .1, tTod - .1, 'ST', 'stage', (t) => {
  only(ST, yo); yo.set(0, 0, 0); yo.draw({ face: t > tCab ? 'dizzy' : 'strain', facing: 1, look: [.4, .4], armL: [60, -60], armR: [-70, -40], sticker: 'sweat', stickerK: 1.3, t });
  const k = easeOut(tNum - .1, tTod, t); cam(v3(lerp(.3, -1.2, k), lerp(1.4, 4, k), lerp(4, 10, k)), v3(0, lerp(.8, 1.5, k), 0), 48); lens = { focus: lerp(4, 10, k), blur: lerp(6, 0, k) };
  fx = (t) => { C.galaxy2d(W / 2, 700, 240 * ss(tNum, tCab, t), 61, { tilt: .5 }, .8, t * .2); C.zeros(W / 2, 700, 110, ss(tNum - .1, tTod, t), t, { n: 90, spiral: 3.4 }); TK.sticker('NO CABE', W / 2, 360, 120, '#ffd23f', tCab, t, -.05); };
});
// 8c — "ni usando todo el universo." the whole sky fills with zeros
S(tTod - .1, CUT(9), 'SP', 'space', (t) => {
  only(SP); earth.G.visible = false; earth2.G.visible = false; corridor.forEach(p => p.visible = false);
  const k = easeOut(tTod - .1, CUT(9) + .6, t); cam(v3(lerp(120, 60, k), lerp(60, 140, k), lerp(200, 700, k)), v3(260, -60, -900), 54); lens = { focus: 300, blur: 0 };
  fx = (t) => { ctx.save(); ctx.globalAlpha = .9; E.srand(4); ctx.font = '900 54px CapFont, Inter'; ctx.textAlign = 'center'; const n = Math.floor(ss(tTod - .1, CUT(9), t) * 260);
    for (let i = 0; i < n; i++) { const x = E.rr(0, W), y = E.rr(150, 1100); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeText('0', x, y); ctx.fillStyle = i % 9 ? '#ffffff' : '#ffd23f'; ctx.fillText('0', x, y); } ctx.restore();
    E.bigText('TODO EL UNIVERSO', W / 2, 1060, 84, { color: '#ff3aa0', stroke: INK, scale: backOut(tTod, tTod + .25, t), rot: -.03 }); };
});
// 9a — "Y en algún punto, una de esas copias" the row of copies; one of them steps forward
const tUna = T(9, 'una'), tDec = T(9, 'decisión'), tDis = T(9, 'distinta');
S(CUT(9), tDec - .1, 'LN', 'line', (t) => {
  const row = crowd.slice(0, 12); only(LN, ...row); row.forEach((c, i) => { const sel = i === 5, f = sel ? easeOut(tUna, tUna + .5, t) : 0; c.set((i % 2 ? 1 : -1) * 1.2 + (sel ? 1.2 * f * -1 : 0), 0, -i * 3 + f * 2.2); c.draw({ face: sel && t > tUna ? 'determined' : 'smile', facing: i % 2 ? -1 : 1, blink: bl(t, i), t }); });
  cam(v3(0, 1.9, 5), v3(0, 1.2, -16), 44); lens = { focus: 12, blur: 2 };
  fx = (t) => { if (t > tUna) { const [x, y] = hd(crowd[5], .2); F.pill('ESTA COPIA', x, y - 50, 52, '#ff3aa0', tUna + .1, t); } };
});
// 9b — "tomó una decisión distinta a la tuya…" the fork: you go left, the copy goes right
S(tDec - .1, CUT(10), 'ST', 'stage', (t) => {
  only(ST, yo, twin); const k = easeOut(tDis - .1, CUT(10), t); yo.set(-.4 - k * 1.2, 0, -k * .8); twin.set(.4 + k * 1.2, 0, -k * .8);
  yo.draw({ face: 'neutral', facing: -1, back: k > .5, armL: [10, 10], armR: [-10, -10], t }); twin.draw({ face: 'determined', facing: 1, back: k > .5, armL: [10, 10], armR: [-10, -10], t });
  cam(v3(0, 2.4, 6.2), v3(0, 1.0, -.6), 46); lens = { focus: 4.6, blur: 5 };
  fx = (t) => { fork(W / 2, 760, backOut(tDec - .1, tDec + .2, t) * .9, ss(tDis, tDis + .3, t), t); TK.stamp('DECISIÓN DISTINTA', W / 2, 330, 82, tDec, t, -.05, '#ff3aa0'); };
});
// 10a — "y su vida cambió" the copy in a suit, money raining, a mansion-bright city
const tCam = T(10, 'cambió'), tCom2 = T(10, 'completo.');
S(CUT(10), tCom2 - .2, 'EXT', 'day', (t) => {
  only(EXT, rich); alienSky.visible = false; rich.set(HX + .4, .25, -5.3); rich.draw({ face: 'smug', facing: -1, look: [-.4, .2], armL: [140, 30], armR: [-30, -60], sticker: 'sparkle', stickerK: 1, t });
  cam(v3(HX + 1.4, 1.5, -2.2), v3(HX + .45, 1.3, -5.3), 42); lens = { focus: 3.2, blur: 9 };
  fx = (t) => { K.moneyRain(t, SEG(10), 1, 26); F.pill('SU VIDA CAMBIÓ', W / 2, 340, 64, '#1fa86a', tCam, t); };
});
// 10b — "por completo." …or he became an astronaut, on the stage under the galaxy
S(tCom2 - .2, CUT(11), 'ST', 'stage', (t) => {
  only(ST, astro); astro.set(0, 0, 0); astro.draw({ face: 'determined', facing: 1, look: [.3, .5], armL: [10, 10], armR: [-140, 20], extra: helm, t });
  cam(v3(.4, 1.5, 3.4), v3(0, 1.3, 0), 44); lens = { focus: 3.4, blur: 7 };
  fx = (t) => TK.stamp('POR COMPLETO', W / 2, 340, 100, tCom2, t, -.06, '#1e88e5');
});
// 11 — "Ahora piénsalo:" back in your room, thinking hard
S(CUT(11), CUT(12), 'RM', 'room', (t) => {
  only(RM, yo); paintWin(0); yo.set(-1.2, 0, -1.5); yo.draw({ face: 'think', facing: 1, look: [.6, .5], armL: [10, 10], armR: [-30, -140], blink: bl(t, 1), t });
  cam(v3(-.5, 1.9, 2.4), v3(-1.2, 1.4, -1.5), 40); lens = { focus: 3.6, blur: 9 };
  fx = (t) => { const [x, y] = hd(yo, .3); C.qmarks(x + 40, y - 20, t, ss(SEG(11), SEG(11) + .3, t), 4); };
});
// 12 — "¿cuál de los dos es el original?" two islands, two of you, arrows on both: ¿ORIGINAL?
const tOri = T(12, 'original?');
S(CUT(12), END, 'VD', 'stage', (t) => {
  only(VD, yo, twin); const sep = 3.4 + 1.0 * ss(CUT(12), END, t);
  isA.position.set(-sep / 2, -.2 + Math.sin(t * 1.2) * .1, 0); isB.position.set(sep / 2, -.2 + Math.sin(t * 1.2 + 1) * .1, 0);
  yo.set(isA.position.x + .5, isA.position.y + .2, .3); twin.set(isB.position.x + .35, isB.position.y + .2, .3);
  yo.draw({ face: 'suspicious', facing: 1, look: [1, 0], armL: [70, -40], armR: [-10, -10], blink: bl(t, 1), t }); twin.draw({ face: 'suspicious', facing: -1, look: [1, 0], armL: [70, -40], armR: [-10, -10], blink: bl(t, 3), t });
  cam(v3(.4, 1.6, 12.5), v3(.4, .9, 0), 46); lens = { focus: 12.5, blur: 0 };
  fx = (t) => { const [ax, ay] = hd(yo, .3), [bx, by] = hd(twin, .3); TK.sticker('?', ax, ay - 70, 130, '#ffd23f', SEG(12) + .1, t, -.1); TK.sticker('?', bx, by - 70, 130, '#ffd23f', SEG(12) + .3, t, .1);
    E.bigText('¿CUÁL ES EL', W / 2, 330, 104, { color: '#ffffff', stroke: INK, scale: backOut(SEG(12), SEG(12) + .25, t), rot: -.03 });
    E.bigText('ORIGINAL?', W / 2, 460, 130, { color: '#ff3aa0', stroke: INK, scale: backOut(tOri - .1, tOri + .15, t), rot: .03 });
    TK.blackout(ss(END - .45, END, t)); };
});

E.run({
  duration: END, sets: { RM, SP, ST, EXT, LN, VD }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 4), 20); L.cine(shot.env.day ? L.RICKS_DAY : L.RICKS); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: true }, xfade: 3 / 30,
});
