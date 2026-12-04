// TU VIDA ENTERA FUE UNA MENTIRA — cartoon 3D thriller-comedy. Friends that turn smug, a hidden glowing phone,
// hundreds of photos (some from before you were born), a video of yourself, knocks at the door… but you live alone.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
const { WD, T, CUT, SEG, END } = await K.timing('mentira');

// ---------- BEDROOM ----------
const R = TK.room({ wall: '#8fa6c8', floor: '#9a6e4a', blanket: '#d8574a', lampI: 5 }); const RM = R.G;
// hidden phone glowing under the bed
const hp = new THREE.Group(); hp.position.set(1.0, .03, -.9); hp.rotation.y = .4; RM.add(hp);
{ const body = L.rbox(.36, .04, .72, .04, '#16141c', 'metal'); body.position.y = .02; hp.add(body);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.31, .64), new THREE.MeshBasicMaterial({ color: '#7fe6ff', toneMapped: false })); scr.rotation.x = -Math.PI / 2; scr.position.y = .045; hp.add(scr); hp.userData.scr = scr; }
const glow = new THREE.PointLight('#6fd8ff', 0, 4, 1.5); glow.position.set(1.0, .4, -.9); RM.add(glow);
// light strip under the door (canvas, so we can draw the feet shadows)
const gapB = TK.board(512, 32, 1.15, null, { glow: true }); gapB.position.set(4.72, .035, 1.2); gapB.rotation.y = -Math.PI / 2; gapB.scale.y = 2.0; RM.add(gapB);
function drawGap(t, lit, feet) {
  const { g, t: tx } = gapB.userData; g.fillStyle = lit ? '#ffe2a0' : '#000'; g.fillRect(0, 0, 512, 32);
  if (lit && feet) { g.fillStyle = '#000'; const sway = Math.sin(t * 2.2) * 10; for (const x of [170, 330]) g.fillRect(x + sway - 50, 0, 100, 32); }
  tx.needsUpdate = true;
}
R.gap.visible = false;
// framed family photo on the wall
const pic = TK.board(300, 240, 1.3, null); pic.position.set(1.6, 3.2, -2.88); RM.add(pic);

// ---------- 2D face for photos (matches the Toon look) ----------
function face2D(g, x, y, r, o = {}) {
  g.save(); g.translate(x, y);
  g.fillStyle = o.shirt ?? '#3fa0e0'; g.beginPath(); g.ellipse(0, r * 1.75, r * 1.05, r * .85, 0, Math.PI, 0); g.fill();
  g.fillStyle = o.skin ?? '#f6c9a0'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.lineWidth = r * .1; g.strokeStyle = INK; g.stroke();
  g.fillStyle = o.hair ?? '#3a2618'; g.beginPath(); g.arc(0, -r * .1, r * 1.02, Math.PI * 1.08, Math.PI * 1.92); g.closePath(); g.fill();
  g.fillStyle = INK; for (const dx of [-.35, .35]) { g.beginPath(); g.ellipse(dx * r, r * .05, r * .1, r * .16, 0, 0, 7); g.fill(); }
  g.lineWidth = r * .09; g.beginPath(); if (o.smug) { g.moveTo(-r * .3, r * .45); g.quadraticCurveTo(r * .1, r * .55, r * .38, r * .3); } else g.arc(0, r * .35, r * .28, .2, Math.PI - .2); g.stroke();
  g.restore();
}
const ME = { shirt: '#3fa0e0', hair: '#3a2618' };
function photo(g, x, y, w, seed, o = {}) {
  E.srand(seed); const h = w * 1.18; g.save(); g.translate(x, y); g.rotate(o.rot ?? 0);
  g.fillStyle = '#fffaf0'; g.fillRect(-w / 2, -h / 2, w, h); g.lineWidth = Math.max(2, w * .03); g.strokeStyle = INK; g.strokeRect(-w / 2, -h / 2, w, h);
  const m = w * .07; const bgs = ['#9fd0ff', '#ffd27a', '#b8e6a0', '#f4a6c0', '#c8b8ff']; g.fillStyle = o.sepia ? '#c9a676' : bgs[seed % 5]; g.fillRect(-w / 2 + m, -h / 2 + m, w - 2 * m, w - 2 * m);
  g.save(); g.beginPath(); g.rect(-w / 2 + m, -h / 2 + m, w - 2 * m, w - 2 * m); g.clip();
  face2D(g, E.rr(-w * .12, w * .12), -h / 2 + m + w * .38, w * .2, o.sepia ? { shirt: '#7a5a3a', skin: '#e0c098', hair: '#4a3020' } : ME);
  g.restore();
  if (o.date) TK.text(g, o.date, 0, h / 2 - h * .1, w * .13, o.sepia ? '#7a3a14' : INK);
  g.restore();
}
function drawPic() { const { g, t: tx } = pic.userData; g.fillStyle = '#6b4428'; g.fillRect(0, 0, 300, 240); g.fillStyle = '#ffd27a'; g.fillRect(16, 16, 268, 208);
  face2D(g, 80, 110, 34, { shirt: '#e05a8a', hair: '#7a4a20' }); face2D(g, 150, 100, 38, ME); face2D(g, 222, 112, 34, { shirt: '#5abf6a', hair: '#222' }); tx.needsUpdate = true; }
drawPic();

// ---------- cast ----------
const me = new Toon({ shirt: '#3fa0e0', pants: '#2e3c64', hair: { color: '#3a2618', style: 'side' }, seed: 11 });
const mom = new Toon({ shirt: '#e05a8a', pants: '#5a3a5a', hair: { color: '#7a4a20', style: 'bun' }, seed: 4 });
const pal = new Toon({ shirt: '#5abf6a', pants: '#3a3138', hat: 'cap', hatColor: '#f2c230', seed: 8 });
const boss = new Toon({ shirt: '#8a96a8', pants: '#2a2a34', collar: '#ffffff', tie: '#d8323c', glasses: true, build: 'stout', hair: { color: '#888', style: 'side' }, seed: 2 });
const twin = new Toon({ shirt: '#3fa0e0', pants: '#2e3c64', hair: { color: '#3a2618', style: 'side' }, seed: 11 });
const cast = [me, mom, pal, boss, twin];
const only = (...vis) => cast.forEach(c => { if (c.group.parent !== RM) RM.add(c.group); c.group.visible = vis.includes(c); });

const ENV = {
  day: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff0dc', hemiGround: '#6a5a50', hemiI: 1.25, sunI: 1.6, sunColor: '#fff0d8', sunDir: [.4, .9, .9], exposure: 1.0, tint: '#fff6ea' },
  night: { skyTop: '#05060c', skyBot: '#101828', fog: null, hemiSky: '#5a70b0', hemiGround: '#141018', hemiI: .95, sunI: .9, sunColor: '#8aa0ff', sunDir: [.4, .9, .9], exposure: 1.0, tint: '#b8c4ff' },
  red: { skyTop: '#100', skyBot: '#200', fog: null, hemiSky: '#ff8a7a', hemiGround: '#200808', hemiI: .7, sunI: 1.0, sunColor: '#ff6a5a', sunDir: [-.3, .8, .9], exposure: 1.0, tint: '#ffc0b0' },
};
const shots = []; const S = (a, b, env, update) => shots.push({ a, b, set: 'RM', env: ENV[env], update });
let lens = {}, fx = () => {};
const sky = (top, bot) => { const { g, t: tx } = R.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); tx.needsUpdate = true; };
const room = (o = {}) => { R.lampLight.intensity = o.lamp ?? 5; glow.intensity = o.glow ?? 0; hp.visible = o.phone !== false; drawGap(o.t ?? 0, !!o.gap, !!o.feet); };
const phoneInHand = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y - 24); g.fillStyle = '#16141c'; g.beginPath(); g.roundRect(-20, -38, 40, 70, 9); g.fill(); g.fillStyle = '#7fe6ff'; g.beginPath(); g.roundRect(-15, -32, 30, 56, 5); g.fill(); g.restore(); };
const screenBlue = (g, w, h) => { g.fillStyle = '#0e1626'; g.fillRect(0, 0, w, h); };

// A — HOOK: night, he stares at a glowing phone; title slams in
const A2 = CUT(1);
S(0, A2, 'night', (t, lt) => {
  only(me); room({ lamp: 0, glow: 2.5, phone: false }); sky('#05081a', '#1a2450');
  me.set(-.4, 0, .4); me.draw({ face: t < .9 ? 'worried' : 'shock', facing: 1, look: [.4, -.6], armL: [60, 70], armR: [70, 60], extra: phoneInHand, squash: shake(t, .9, .06, .3), blink: E.blinkAt(t, 3) });
  glow.position.set(.2, 1.6, 1.0);
  const k = easeOut(0, A2, t); E.cam(v3(.6, 1.6, lerp(4.2, 3.2, k)), v3(-.2, 1.08, .2), 42, -3 + k * 3);
  lens = { focus: 3.4, blur: 8 };
  fx = (t) => { TK.title(t, ['¡TU VIDA ENTERA', 'FUE UNA MENTIRA!'], A2, ['#ffffff', '#ff5a5a'], 300, 108); if (t < .2) E.flash(1 - t * 5); if (t > .85 && t < 1.0) E.glitch(t, .7); };
});
// B — "Imagina descubrir que todas las personas que conoces te han estado mintiendo": family & friends smile… then turn smug
const B2 = CUT(2), tTod = T(1, 'todas'), tMin = T(1, 'mintiendo');
S(A2, B2, 'day', (t, lt) => {
  only(me, mom, pal, boss); room({ phone: false }); sky('#5ab0ff', '#d8f0ff');
  const sm = t > tMin - .15; const turn = (c, d) => t > tMin - .15 + d;
  me.set(0, 0, .6); me.draw({ face: sm ? 'worried' : 'happy', facing: 1, look: sm ? [-1, 0] : [0, 0], armL: [20, 30], armR: [-20, -30], blink: E.blinkAt(t, 1), squash: shake(t, tMin, .04, .3) });
  mom.set(-1.6, 0, -.3); mom.draw({ face: turn(mom, 0) ? 'smug' : 'smile', facing: 1, look: turn(mom, 0) ? [1, 0] : [0, 0], armL: [20, 20], armR: [-20, -20], blink: E.blinkAt(t, 2) });
  pal.set(1.5, 0, -.2); pal.draw({ face: turn(pal, .1) ? 'smug' : 'grin', facing: -1, look: turn(pal, .1) ? [-1, 0] : [0, 0], armL: [150, 40], armR: [-20, -20], blink: E.blinkAt(t, 3) });
  boss.set(.5, 0, -1.4); boss.draw({ face: turn(boss, .2) ? 'smug' : 'content', facing: -1, armL: [20, 20], armR: [-20, -20], blink: E.blinkAt(t, 4) });
  const k = sss(A2, B2, t); E.cam(v3(lerp(0, .3, k), 1.65, lerp(6.4, 5.0, k)), v3(0, 1.25, -.3), 44, 0);
  lens = { focus: 5.5, blur: 6 };
  fx = (t) => {
    if (t > tTod) [[-1.6, -.3], [1.5, -.2], [.5, -1.4]].forEach(([x, z], i) => { if (t < tTod + i * .12) return; const [sx, sy] = TK.toScreen(x, 2.75, z); E.bigText('?', sx, sy, 80, { scale: backOut(tTod + i * .12, tTod + i * .12 + .2, t), color: '#ffd23f', stroke: INK }); });
    if (t > tMin) TK.stamp('MENTIRA', W / 2, 330, 110, tMin, t, -.08);
  };
});
// C — "Un día encuentras un teléfono escondido en tu habitación": a glow under the bed
const C3 = CUT(3), tTel = T(2, 'teléfono'), tEsc = T(2, 'escondido');
S(B2, C3, 'night', (t, lt) => {
  only(me); const pulse = .5 + .5 * Math.sin(t * 6); room({ lamp: 3.2, glow: t > tTel ? 1.5 + pulse * 1.5 : 0 }); sky('#05081a', '#1a2450');
  hp.userData.scr.material.color.set(t > tTel ? '#7fe6ff' : '#111');
  const stop = tTel - .1; const x = t < stop ? lerp(-1.5, -.4, (t - B2) / (stop - B2)) : -.4;
  me.set(x, 0, -.2);
  if (t < stop) me.draw(Object.assign(E.walkPose(t, 1), { face: 'content', facing: 1, blink: E.blinkAt(t, 1) }));
  else me.draw({ face: t > tEsc ? 'shock' : 'think', facing: 1, look: [1, -1], armL: [40, 50], armR: [-30, -40], squash: shake(t, tEsc, .06, .3) });
  const k = sss(stop, C3, t); E.cam(v3(lerp(-1.4, -.2, k), lerp(1.8, 1.3, k), lerp(4.6, 3.0, k)), v3(lerp(x + .3, .5, k), lerp(1.0, .6, k), -.6), 44, 0);
  lens = { focus: 3.6, blur: 7 };
  fx = (t) => { if (t > tEsc) { const [sx, sy] = TK.toScreen(1.0, .3, -.9); TK.sticker('!', sx + 60, sy - 160, 150, '#ffd23f', tEsc, t, .1); } };
});
// D — "Lo enciendes y descubres una carpeta con cientos de fotografías tuyas": the phone screen fills with photos
const D4 = CUT(4), tEnc = T(3, 'enciendes'), tCar = T(3, 'carpeta'), tCie = T(3, 'cientos'), tTuy = T(3, 'tuyas');
S(C3, D4, 'night', (t, lt) => {
  only(me); room({ lamp: 0, glow: 2.5, phone: false }); glow.position.set(.6, 1.5, 1.4);
  me.set(0, 0, 0); me.draw({ face: t > tTuy ? 'scared' : t > tCie ? 'shock' : 'think', facing: 1, look: [.3, -.5], armL: [60, 70], armR: [70, 60], extra: phoneInHand, blink: E.blinkAt(t, 2) });
  E.cam(v3(.5, 1.6, 2.6), v3(0, 1.45, 0), 40, 0);
  lens = { focus: 2.6, blur: 10 };
  fx = (t) => {
    const s = easeOut(C3 - .05, C3 + .3, t); TK.phone(W / 2, lerp(2000, 640, s), 440, (g, w, h) => {
      if (t < tEnc) { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); return; }
      g.fillStyle = '#f3f5fa'; g.fillRect(0, 0, w, h); g.fillStyle = t > tCie ? '#e0261c' : '#2a4aa0'; g.fillRect(0, 0, w, 120); TK.text(g, t > tCie ? Math.floor(lerp(12, 347, ss(tCie, tTuy + .3, t))) + ' FOTOS' : 'GALERÍA', w / 2, 66, 44, '#fff');
      if (t < tCar) return;
      if (t < tCie) { const k = backOut(tCar, tCar + .25, t); g.save(); g.translate(w / 2, h * .45); g.scale(k, k); g.fillStyle = '#ffc93a'; g.beginPath(); g.roundRect(-130, -80, 260, 180, 20); g.fill(); g.fillRect(-130, -110, 110, 50); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); TK.text(g, 'TÚ', 0, 20, 70, INK); g.restore(); return; }
      const n = Math.min(40, Math.floor(ss(tCie, tTuy + .4, t) * 40) + 1), cw = w / 4;
      for (let i = 0; i < n; i++) photo(g, cw * (i % 4) + cw / 2, 120 + cw * .62 + Math.floor(i / 4) * cw * 1.22 - ss(tTuy, D4, t) * 200, cw * .86, i + 3);
    }, { rot: -.05 });
  };
});
// E — "Pero hay algo extraño: algunas fueron tomadas antes de que nacieras": one sepia photo, dated before birth
const E5 = CUT(5), tExt = T(4, 'extraño'), tTom = T(4, 'tomadas'), tAnt = T(4, 'antes'), tNac = T(4, 'nacieras');
S(D4, E5, 'night', (t, lt) => {
  only(me); room({ lamp: 0, glow: 2.2, phone: false }); glow.position.set(.6, 1.5, 1.4);
  me.set(0, 0, 0); me.draw({ face: t > tNac ? 'scared' : t > tExt ? 'think' : 'worried', facing: 1, look: [.3, -.4], armL: [60, 70], armR: [70, 60], extra: phoneInHand, headTilt: t > tExt && t < tNac ? 8 : 0, squash: shake(t, tNac, .06, .3), blink: E.blinkAt(t, 3) });
  E.cam(v3(.4 - lt * .1, 1.6, 2.4 - lt * .2), v3(0, 1.45, 0), 40, 0);
  lens = { focus: 2.4, blur: 12 };
  fx = (t) => {
    const s = backOut(tExt - .1, tExt + .2, t); if (s > 0) { ctx.save(); ctx.translate(W / 2, 640); ctx.scale(s, s); photo(ctx, 0, 0, 500, 7, { sepia: true, rot: -.05, date: t > tTom ? '14 · 03 · 1987' : '' }); ctx.restore(); }
    if (t > tAnt) { E.roundRect(W / 2 - 220, 1000, 440, 100, 30); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); TK.text(ctx, 'TÚ NACISTE: 1999', W / 2, 1052, 46, '#2a4aa0'); }
    if (t > tNac) TK.stamp('ANTES DE NACER', W / 2, 330, 90, tNac, t, -.1);
  };
});
// F — "Abres el último archivo y encuentras un vídeo": file list, last one highlighted, play button
const F6 = CUT(6), tUlt = T(5, 'último'), tVid = T(5, 'vídeo');
S(E5, F6, 'night', (t, lt) => {
  only(me); room({ lamp: 0, glow: 2.5, phone: false }); glow.position.set(.6, 1.5, 1.4);
  me.set(0, 0, 0); me.draw({ face: 'worried', facing: 1, look: [.3, -.5], armL: [60, 70], armR: [70, 60], extra: phoneInHand, blink: E.blinkAt(t, 4) });
  E.cam(v3(.5, 1.6, 2.6), v3(0, 1.45, 0), 40, 0); lens = { focus: 2.6, blur: 10 };
  fx = (t) => {
    TK.phone(W / 2, 640, 440, (g, w, h) => {
      g.fillStyle = '#0e1626'; g.fillRect(0, 0, w, h); g.fillStyle = '#1e2a44'; g.fillRect(0, 0, w, 120); TK.text(g, 'ARCHIVOS', w / 2, 66, 44, '#fff');
      const files = ['IMG_0001', 'IMG_0002', 'IMG_0347', 'NO_ABRIR', 'VIDEO_FINAL'], sel = t > tUlt ? 4 : -1;
      if (t < tVid) files.forEach((f, i) => { const y = 170 + i * 120; if (i === sel) { g.fillStyle = '#e0261c'; g.fillRect(16, y - 48, w - 32, 96); } TK.text(g, (i === 4 ? '▶ ' : '▣ ') + f, 40, y, 40, i === sel ? '#fff' : '#cfe0ff', { align: 'left', weight: 800 }); });
      else { const k = backOut(tVid, tVid + .25, t); g.fillStyle = '#000'; g.fillRect(0, 120, w, h - 120); g.save(); g.translate(w / 2, h * .5); g.scale(k, k); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 110, 0, 7); g.fill(); g.fillStyle = '#e0261c'; g.beginPath(); g.moveTo(-34, -56); g.lineTo(62, 0); g.lineTo(-34, 56); g.fill(); g.restore(); }
    }, { rot: .03, scale: 1 + .03 * ss(tVid, F6, t) });
  };
});
// G — "En él aparece tu propia voz diciendo: «Si estás viendo esto, significa que ya descubrieron que lo sabes»": the video — it's HIM
const G8 = CUT(8), tPro = T(6, 'propia'), tSi = T(7, 'si'), tDes = T(7, 'descubrieron'), tSab = T(7, 'sabes'), G7 = CUT(7);
const talking = (t) => WD.some(w => (w.seg === 7) && t >= w.s && t <= w.e) ? .5 + .5 * Math.abs(Math.sin(t * 22)) : 0;
S(F6, tSab - .05, 'red', (t, lt) => {
  only(twin); room({ lamp: 0, phone: false }); sky('#100', '#300');
  twin.set(0, 0, -.5); twin.draw({ face: t > tDes ? 'stern' : 'smug', facing: 1, look: [-.2, 0], armL: [15, 10], armR: [-15, -10], mouthOpen: talking(t), blink: E.blinkAt(t, 5), headTilt: t > tDes ? 0 : 4 });
  const k = sss(F6, tSab, t); E.cam(v3(.15, 1.55, lerp(2.6, 1.8, k)), v3(0, 1.2, -.5), 40, 0);
  lens = { focus: 2.2, blur: 10, sat: .8 };
  fx = (t) => {
    // phone bezel around the whole frame = we are watching the video
    ctx.save(); ctx.fillStyle = '#0a0a0e'; E.roundRect(70, 160, W - 140, H - 360, 60); ctx.rect(0, 0, W, H); ctx.fill('evenodd'); ctx.restore();
    E.roundRect(70, 160, W - 140, H - 360, 60); ctx.lineWidth = 10; ctx.strokeStyle = '#333'; ctx.stroke();
    if (Math.floor(t * 2) % 2 === 0) { ctx.fillStyle = '#ff2a2a'; ctx.beginPath(); ctx.arc(150, 250, 20, 0, 7); ctx.fill(); }
    TK.text(ctx, 'REC', 230, 252, 44, '#fff', { align: 'left' });
    if (t < tSi) TK.sticker('¿¡YO!?', W / 2, 420, 130, '#ffd23f', tPro, t, -.05);
    if (Math.floor(t * 9) % 13 === 0) E.glitch(t, .4);
  };
});
// G2 — "...que lo sabes»" back to him, frozen
S(tSab - .05, G8, 'night', (t, lt) => {
  only(me); room({ lamp: 0, glow: 2.4, phone: false }); glow.position.set(.6, 1.5, 1.4);
  me.set(0, 0, 0); me.draw({ face: 'scared', facing: 1, look: [.2, -.3], armL: [60, 70], armR: [70, 60], extra: phoneInHand, squash: shake(t, tSab, .07, .4), blink: false });
  E.cam(v3(.3, 1.55, 2.0 - lt * .3), v3(0, 1.2, 0), 40, 0); lens = { focus: 2, blur: 12 };
  fx = () => {};
});
// H — "Y entonces alguien toca la puerta": knock knock, light under the door, two feet shadows
const H9 = CUT(9), tToc = T(8, 'toca'), tPue = T(8, 'puerta');
const knocks = [tToc, tToc + .28, tPue + .25];
S(G8, H9, 'night', (t, lt) => {
  only(me); room({ lamp: 1.6, glow: 1.2, gap: true, feet: t > tToc - .3, t }); glow.position.set(1.6, 1.5, 2.6); sky('#05081a', '#1a2450');
  const kn = knocks.some(k => t >= k && t < k + .15) ? 1 : 0;
  R.leaf.position.x = Math.sin(t * 80) * .015 * kn;
  me.set(1.4, 0, 2.4); me.draw({ face: t > tToc ? 'scared' : 'worried', facing: 1, look: [1, 0], armL: [60, 70], armR: [70, 60], extra: phoneInHand, squash: shake(t, tToc, .06, .25), blink: E.blinkAt(t, 6) });
  const k = sss(G8, H9, t); E.cam(v3(lerp(-1.6, -.9, k), 1.7, lerp(5.6, 5.0, k)), v3(3.3, 1.0, 1.4), 44, 0);
  lens = { focus: 4.6, blur: 6 };
  fx = (t) => { knocks.forEach((k, i) => { if (t > k && t < k + .7) { TK.sticker(i % 2 ? 'TOC' : '¡TOC!', W / 2 + 180 - i * 60, 330 + i * 140, 110, '#ffffff', k, t, (i - 1) * .12); } }); };
});
// I — "Pero tú vives solo.": slow push to the door… lights out, eyes in the dark
const tSol = T(9, 'solo');
S(H9, END, 'night', (t, lt) => {
  only(); room({ lamp: .8, glow: 0, gap: true, feet: true, t, phone: false });
  E.cam(v3(1.8, 1.0, 1.2), v3(4.8, .5, 1.2), lerp(46, 34, sss(H9, END, t)), 0);
  lens = { focus: 3, blur: 4 };
  fx = (t) => { const b = ss(tSol - .1, tSol + .05, t); TK.blackout(b); if (b > .9) TK.eyesInDark(t, 760); };
});

E.run({
  duration: END, sets: { RM }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, 0), 16); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); if (t > END - .3) E.flash((t - (END - .3)) / .3, '0,0,0'); },
  caption: (t) => L.drawWord(WD, t, 1215),
});
