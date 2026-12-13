// EL VIDEO DEL CELULAR — guion del usuario (historia con giro), cartoon 3D, 60 fps,
// cámara y grado RicksClips medidos, narrador Jorge. Escenario: un cuarto (de mañana y de noche);
// el "video" del celular es la escena 3D de noche con el reproductor encima (desaturado, grano, hora 3:17 a. m.).
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as G4 from './giro4.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont(); await X.loadHand();
L.cine(L.RICKS);
const { T, CUT, SEG, END, WD } = await K.timing('celular');

// =============== set: the bedroom ===============
const RO = TK.room({ wall: '#8a9ad8', wall2: '#7a8ac8', floor: '#9a6a44', blanket: '#e8743a', bedFrame: '#5a3a24', door: '#6a4a8a', lampI: 6 }); const ROOM = RO.G;
RO.desk.visible = false; RO.win.position.set(1.6, 3.15, -2.88);
RO.bed.rotation.y = Math.PI / 2; RO.bed.position.set(1.7, 0, -1.85); // headboard to the left (x ≈ 0)
const skyDraw = (night) => { const { g, t } = RO.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256);
  if (night) { gr.addColorStop(0, '#05081a'); gr.addColorStop(1, '#1a2450'); } else { gr.addColorStop(0, '#7ac8ff'); gr.addColorStop(1, '#ffe2a8'); }
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = night ? '#f4f0d0' : '#fff6c0'; g.beginPath(); g.arc(70, 64, night ? 20 : 34, 0, 7); g.fill(); t.needsUpdate = true; };
// nightstand + 3D phone
const NS = new THREE.Group(); NS.position.set(-.75, 0, -2.45); ROOM.add(NS);
{ const b = L.rbox(.7, .62, .55, .06, '#c89a66', 'wood'); b.position.y = .31; NS.add(b); const dr = L.rbox(.56, .18, .04, .03, '#b8875a', 'wood'); dr.position.set(0, .4, .28); NS.add(dr);
  const lb = L.pmesh(new THREE.CylinderGeometry(.08, .12, .3, 12), L.paint('#e8d0a0', 'grain')); lb.position.set(-.2, .77, -.08); NS.add(lb);
  const sh = L.pmesh(new THREE.CylinderGeometry(.13, .2, .22, 14, 1, true), L.paint('#fff2d0', 'grain', { side: THREE.DoubleSide })); sh.position.set(-.2, 1.02, -.08); NS.add(sh); }
const phone3 = new THREE.Group(); phone3.position.set(.12, .63, .05); NS.add(phone3);
{ const b = L.rbox(.16, .02, .3, .01, '#1e1b24', 'metal'); phone3.add(b); const s = new THREE.Mesh(new THREE.PlaneGeometry(.14, .27), new THREE.MeshBasicMaterial({ color: '#2a3a6a', toneMapped: false })); s.rotation.x = -Math.PI / 2; s.position.y = .012; phone3.add(s); phone3.rotation.y = .3; }
// wardrobe (closet) against the back wall, two leaves hinged at the outer edges
const CL = new THREE.Group(); CL.position.set(-2.55, 0, -2.5); ROOM.add(CL);
const CLW = 1.7, CLH = 2.5, CLD = .7;
{ const body = L.rbox(CLW + .12, CLH, CLD, .04, '#6a4a30', 'wood'); body.position.set(0, CLH / 2, 0); CL.add(body);
  const top = L.rbox(CLW + .3, .12, CLD + .12, .04, '#5a3a22', 'wood'); top.position.set(0, CLH + .06, 0); CL.add(top);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(CLW - .04, CLH - .14), new THREE.MeshBasicMaterial({ color: '#050407', toneMapped: false })); dark.position.set(0, CLH / 2, CLD / 2 + .005); CL.add(dark); }
const leaves = [-1, 1].map(s => { const pv = new THREE.Group(); pv.position.set(s * CLW / 2, 0, CLD / 2 + .01); CL.add(pv);
  const lf = L.rbox(CLW / 2 - .02, CLH - .14, .05, .02, '#c08a56', 'wood', { scale: 1.2 }); lf.position.set(-s * (CLW / 4), CLH / 2, .025); pv.add(lf);
  const pan = L.rbox(CLW / 2 - .25, CLH * .38, .02, .01, '#7a5236', 'wood'); pan.position.set(-s * (CLW / 4), CLH * .7, .06); pv.add(pan); const pan2 = pan.clone(); pan2.position.y = CLH * .3; pv.add(pan2);
  const kn = L.pmesh(new THREE.SphereGeometry(.04, 10, 8), L.paint('#e0b040', 'metal', { metal: .6, rough: .3 })); kn.position.set(-s * (CLW / 2 - .1), CLH * .5, .08); pv.add(kn);
  return pv; });
const openCloset = (kl, kr = kl) => { leaves[0].rotation.y = -kl * 1.6; leaves[1].rotation.y = kr * 1.6; };
// eyes in the closet dark (for the final gag)
const eyesM = new THREE.MeshBasicMaterial({ color: '#fff8c0', toneMapped: false, transparent: true });
const eyes = new THREE.Group(); eyes.position.set(-2.95, 1.62, -2.13); ROOM.add(eyes);
for (const dx of [-.07, .07]) { const e = new THREE.Mesh(new THREE.CircleGeometry(.03, 12), eyesM); e.position.x = dx; e.scale.y = 1.4; eyes.add(e); }
// rug + poster for some colour
const rug = new THREE.Mesh(new THREE.CircleGeometry(1.3, 32), L.paint('#e8c848', 'grain')); rug.rotation.x = -Math.PI / 2; rug.position.set(.2, .01, .2); ROOM.add(rug);
const poster = TK.board(200, 280, .8, (g) => { g.fillStyle = '#ff5a8a'; g.fillRect(0, 0, 200, 280); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(100, 120, 60, 0, 7); g.fill(); g.fillStyle = INK; g.font = '900 40px Inter'; g.textAlign = 'center'; g.fillText('ROCK', 100, 240); });
poster.position.set(-.9, 1.9, -2.88); ROOM.add(poster);
const moonL = new THREE.PointLight('#8aa8ff', 0, 10, 1.2); moonL.position.set(1.6, 2.8, -1.8); ROOM.add(moonL);
const torch = new THREE.PointLight('#ffffff', 0, 4, 1.4); ROOM.add(torch);
const clL = new THREE.PointLight('#9a8aff', 0, 6, 1.3); clL.position.set(-1.6, 2.2, -.6); ROOM.add(clL);

// =============== cast ===============
const yoO = { shirt: '#5ab0e0', pants: '#5ab0e0', pattern: 'stripes', patternColor: '#3a8ac0', hair: { color: '#3a2214', style: 'spiky' }, h: 1.76, seed: 71 };
const yo = new Toon(yoO), doble = new Toon(yoO);
const cast = [yo, doble];
const only = (...vis) => { openCloset(0); eyes.visible = false; phone3.visible = true; torch.intensity = 0; cast.forEach(c => { if (c.group.parent !== ROOM) ROOM.add(c.group); c.group.visible = vis.includes(c); X.lie(c, false); }); };
const bl = E.blinkAt;
const phoneHand = (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.translate(x + 4, y - 26); g.rotate(-.15); g.fillStyle = '#1e1b24'; g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath(); g.rect(-20, -38, 40, 72); g.fill(); g.stroke(); g.fillStyle = '#8ad0ff'; g.fillRect(-14, -31, 28, 58); g.restore(); };
const sleep = (t, z = -1.45) => { X.lie(yo, true, Math.PI / 2); yo.set(1.05, 1.02, z); yo.draw({ rot: -90, face: 'sleep', facing: 1, armL: [10, 0], armR: [-10, 0], t }); };

const ENV = {
  day: { skyTop: '#9cf', skyBot: '#fe8', fog: null, hemiSky: '#fff2d8', hemiGround: '#7a5a3a', hemiI: 1.0, sunI: 1.1, sunColor: '#fff0d0', sunDir: [.4, .9, .8], exposure: 1.12, tint: '#fff4e6' },
  night: { skyTop: '#112', skyBot: '#223', fog: null, hemiSky: '#6a7ac8', hemiGround: '#1a1428', hemiI: .55, sunI: .35, sunColor: '#8aa0ff', sunDir: [.4, .9, .8], exposure: 1.2, tint: '#e0e6ff' },
};
const shots = []; const S = (a, b, env, update, o = {}) => shots.push({ a, b, set: 'ROOM', env: ENV[env], update: (t, lt) => { fx = () => {}; const n = env === 'night'; skyDraw(n); RO.lampLight.intensity = n ? .6 : 6; moonL.intensity = n ? 5 : 0; clL.intensity = n ? 4 : 0; update(t, lt); }, hard: o.hard ?? true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0) => { const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
// the recorded video's clock: 3:17 a. m. start, minute two at the closet
const T0V = CUT(2);
const vclock = (t, base = 0) => { const s = Math.max(0, Math.floor(base + (t - T0V))); return `0${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const vid = (t, base = 0, o = {}) => G4.videoUI(t, { title: 'Video', date: '3:17 a. m.', clock: vclock(t, base), progress: (base + t - T0V) / 221, total: '03:41', ...o });
const corner = (k = 0, fov = 58) => cam(v3(3.7 - k * .3, 3.0, 2.6 - k * .3), v3(-.1, 1.0, -2.0), fov);
// a toon's head drawn into the 2D overlay (polaroid / phone screen)
function portrait(c, x, y, s, rot, label, col = '#fffaf0', a = 1) {
  if (a <= 0) return; const HH = 2 * c.B.b, cw = c.c.width, sx = cw / 2 - .8 * HH, sy = c.top - .12 * HH, sw = 1.6 * HH, sh = 1.6 * HH;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; ctx.fillStyle = col; ctx.fillRect(-170, -190, 340, 420); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(-170, -190, 340, 420); ctx.fillStyle = '#c8d8f0'; ctx.fillRect(-145, -165, 290, 290);
  ctx.save(); ctx.beginPath(); ctx.rect(-145, -165, 290, 290); ctx.clip(); ctx.drawImage(c.c, sx, sy, sw, sh, -145, -165, 290, 290 * sh / sw); ctx.restore();
  TK.text(ctx, label, 0, 180, 62, INK); ctx.restore();
}

// ===================== SHOTS =====================
// 0 — morning: he wakes up and finds the video. Title.
const tVid = T(0, 'video');
S(0, CUT(1), 'day', (t, lt) => {
  only(yo); yo.set(.9, .45, -.5); yo.draw({ legL: [85, -10], legR: [80, -10], face: t < tVid ? 'yawn' : 'think', facing: 1, t, armR: [100, 50], extra: phoneHand, look: [.3, .6], blink: bl(t, 2) });
  cam(v3(.3 + lt * .2, 1.75, 3.9 - lt * .5), v3(.95, 1.5, -.6), 46); lens = { focus: 2.6, blur: 7 };
  fx = (t) => { TK.title(t, ['YO NO GRABÉ', 'ESTE VIDEO…'], 2.1, ['#ffffff', '#ffd23f'], 300, 110); };
}, { hard: false });
// 1 — "Grabado a las TRES Y DIECISIETE": the gallery, one dark video at 3:17 a. m.
const tTre = T(1, 'TRES');
S(CUT(1), CUT(2), 'day', (t, lt) => {
  only(yo); yo.set(.9, .45, -.5); yo.draw({ legL: [85, -10], legR: [80, -10], face: t > tTre ? 'shock' : 'think', facing: 1, t, armR: [100, 50], extra: phoneHand });
  cam(v3(.5, 1.5, 1.6), v3(.95, 1.2, -.6), 38); lens = { focus: 2.2, blur: 14 };
  fx = (t) => { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    const k = backOut(SEG(1) - .25, SEG(1) + .1, t), z = 1 + .25 * easeOut(tTre - .2, tTre + .3, t);
    TK.phone(W / 2, 900, 560, (g, sw, sh) => { g.fillStyle = '#fff'; g.fillRect(0, 0, sw, sh); TK.text(g, 'Galería', sw / 2, 70, 44, INK);
      const cols = ['#7ac8ff', '#ffd23f', '#7ad87a', '#ff8a5a', '#c87aff', '#5ab0e0', '#ff5a8a', '#e8c848'];
      for (let i = 0; i < 9; i++) { const cx = 14 + (i % 3) * (sw - 14) / 3, cy = 120 + Math.floor(i / 3) * 172, w = (sw - 14) / 3 - 14;
        if (i === 0) { g.fillStyle = '#10121c'; g.fillRect(cx, cy, w, 158); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(cx + w / 2 - 16, cy + 56); g.lineTo(cx + w / 2 + 22, cy + 79); g.lineTo(cx + w / 2 - 16, cy + 102); g.fill();
          g.lineWidth = 6; g.strokeStyle = '#ff3a3a'; if (Math.floor(t * 4) % 2 || t > tTre) g.strokeRect(cx - 3, cy - 3, w + 6, 164); }
        else { g.fillStyle = cols[i % 8]; g.fillRect(cx, cy, w, 158); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(cx + w / 2, cy + 70, 26, 0, 7); g.fill(); } }
      TK.text(g, 'HOY · 3:17 a. m.', sw / 2, 660, 36, '#e0261c'); }, { scale: k * z });
    TK.stamp('3:17 A. M.', W / 2, 1540, 140, tTre, t, -.08); };
});
// 2 — "Soy yo… DURMIENDO." the video: corner angle, him asleep, zzz
const tDur = T(2, 'DURMIENDO.');
S(CUT(2), CUT(3), 'night', (t, lt) => {
  only(yo); sleep(t); cam(v3(3.7, 3.0, 2.6), v3(.4, 1.0, -1.7), 50); lens = { focus: 5, blur: 2 };
  fx = (t) => { const [x, y] = TK.toScreen(.55, 1.4, -1.45); X.zzz(x, y, t, 1, 1.1); vid(t, 0); if (t > tDur - .05) F.pill('DURMIENDO', W / 2, 1480, 90, '#3a4a8a', tDur - .05, t); E.glitch(t, .5 * (1 - ss(CUT(2), CUT(2) + .2, t))); };
});
// 3 — "Pero el celular estaba en mi mesa de noche." morning: he points at the nightstand
const tMes = T(3, 'mesa');
S(CUT(3), CUT(4), 'day', (t, lt) => {
  only(yo); yo.set(.75, 0, -.3); yo.draw({ face: t > tMes ? 'worried' : 'think', facing: -1, t, armL: [-110 + 6 * Math.sin(t * 9), -10], look: [-.6, .5], sticker: t > tMes ? 'sweat' : null, stickerK: 1 });
  cam(v3(1.0, 1.55, 2.4), v3(-.4, 1.05, -1.6), 44); lens = { focus: 3.5, blur: 6 };
  fx = (t) => { const [x, y] = TK.toScreen(-.82, .66, -2.45); const k = easeOut(tMes - .2, tMes + .25, t); if (k > 0) { ctx.save(); ctx.strokeStyle = '#ff2a2a'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(x, y, 150, 85, -.1, -1.6, -1.6 + k * Math.PI * 2.1); ctx.stroke(); ctx.restore(); }
    F.pill('AQUÍ ESTABA', x, y - 200, 70, '#e0261c', tMes + .1, t); TK.sticker('?', W / 2 + 260, 500, 140, '#ffd23f', SEG(3) + .3, t, .12); };
});
// 4a — "Al minuto dos," the video again, the clock jumps to 02:00
const tArm = T(4, 'ARMARIO'), tSol = T(4, 'sola.');
S(CUT(4), tArm - .1, 'night', (t, lt) => {
  only(yo); sleep(t); cam(v3(3.6, 3.0, 2.5), v3(-.6, 1.1, -1.9), 54); lens = { focus: 5, blur: 2 };
  fx = (t) => { vid(t, 120 - (CUT(4) - T0V)); F.pill('MINUTO 2', W / 2, 1480, 90, '#3a4a8a', SEG(4), t); E.glitch(t, .6 * (1 - ss(CUT(4), CUT(4) + .25, t))); };
});
// 4b — "la puerta del ARMARIO se abre sola." the closet leaf swings open
S(tArm - .1, CUT(5), 'night', (t, lt) => {
  only(); openCloset(easeOut(tArm + .3, tSol + .4, t) * .7, 0); eyes.visible = t > tSol + .2; cam(v3(-1.9, 1.6, 1.6 - lt * .4), v3(-2.85, 1.35, -2.1), 44); lens = { focus: 3.5, blur: 4 };
  fx = (t) => { vid(t, 120 - (CUT(4) - T0V)); if (t > tSol - .05) TK.sticker('¡SOLA!', W / 2 + 180, 560, 130, '#ffffff', tSol - .05, t, .1); };
});
// 5 — "Una mano sale…" a pale hand slides out of the gap
S(CUT(5), CUT(6), 'night', (t, lt) => {
  only(); openCloset(.7, 0); eyes.visible = true; cam(v3(-1.8, 1.55, 1.2), v3(-2.75, 1.3, -2.1), 40); lens = { focus: 3.2, blur: 5 };
  fx = (t) => { const [gx, gy] = TK.toScreen(-2.6, 1.3, -2.1); const k = easeOut(SEG(5), CUT(6), t);
    G4.hand(gx - 160 + k * 360, gy + 40, .95, .15, 0, 1); vid(t, 120 - (CUT(4) - T0V)); };
});
// 6 — "toma el celular…" POV: the hand comes at the lens and grabs it, shake
const tCel = T(6, 'celular…');
S(CUT(6), CUT(7), 'night', (t, lt) => {
  only(yo); sleep(t); const g = easeIn(tCel - .1, tCel + .2, t);
  cam(v3(3.7, 3.0, 2.6), v3(.4, 1.0, -1.7), 50, shake(t, tCel, .5, 1.2) * 2); lens = { focus: 5, blur: 2 + g * 8 };
  fx = (t) => { const k = easeOut(SEG(6) - .1, tCel + .1, t); G4.hand(lerp(-200, W / 2 + 40, k), lerp(H * .75, H / 2, k), lerp(1, 3.2, k), -.5, g, 1);
    vid(t, 120 - (CUT(4) - T0V)); E.glitch(t, .8 * g); };
});
// 7 — "y lo voltea hacia SU CARA." whip pan onto a face in the dark
const tSu = T(7, 'SU');
const dobleAt = v3(-.9, 0, -.6);
S(CUT(7), CUT(8), 'night', (t, lt) => {
  only(yo, doble); sleep(t); doble.set(dobleAt.x, 0, dobleAt.z); doble.draw({ face: 'neutral', facing: 1, t, look: [1, -.1], blink: 0, armR: [150, 10] });
  const k = easeIn(SEG(7), tSu, t), p = v3(dobleAt.x + .15, 1.5, dobleAt.z + 1.9);
  const look = v3(lerp(2.4, dobleAt.x, k), lerp(.9, 1.5, k), lerp(-1.6, dobleAt.z, k));
  torch.position.set(p.x, p.y, p.z - .2); torch.intensity = 3 * ss(tSu - .2, tSu + .1, t);
  cam(p, look, 44, (1 - k) * 8 * Math.sin(k * 6)); lens = { focus: 1.3, blur: 6 };
  fx = (t) => { vid(t, 120 - (CUT(4) - T0V)); E.glitch(t, 1 - Math.abs(k * 2 - 1)); if (t > tSu) TK.stamp('SU CARA', W / 2, 1520, 120, tSu, t, -.06); };
});
// 8 — "Y soy YO." close on the face: it IS him
const tYo = T(8, 'YO.');
S(CUT(8), CUT(9), 'night', (t, lt) => {
  only(doble); doble.set(dobleAt.x, 0, dobleAt.z); doble.draw({ face: 'neutral', facing: 1, t, look: [0, 0], blink: bl(t, 5) });
  const p = v3(dobleAt.x + .05, 1.55, dobleAt.z + 1.9 - lt * .2); torch.position.set(p.x, p.y, p.z - .2); torch.intensity = 3;
  cam(p, v3(dobleAt.x, 1.45, dobleAt.z), 36); lens = { focus: 1.8, blur: 8 };
  fx = (t) => { vid(t, 120 - (CUT(4) - T0V)); if (t > tYo - .1) TK.stamp('¡SOY YO!', W / 2, 1520, 130, tYo - .1, t, -.06, '#ffd23f'); };
});
// 9 — "La misma cara." two polaroids: me / him, an equals sign
const tMis = T(9, 'misma');
S(CUT(9), CUT(10), 'day', (t, lt) => {
  only(yo, doble); yo.set(.75, 0, -1.2); yo.draw({ face: 'shock', facing: 1, t, look: [0, 0] }); doble.set(-.8, 0, -1.2); doble.draw({ face: 'neutral', facing: 1, t, look: [0, 0], blink: 0 }); doble.group.visible = false;
  cam(v3(.75, 1.5, 1.8), v3(.75, 1.4, -1.2), 38); lens = { focus: 3, blur: 14 };
  fx = (t) => { ctx.save(); ctx.fillStyle = 'rgba(10,10,30,.55)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    portrait(yo, W / 2 - 230, 800, backOut(SEG(9) - .2, SEG(9) + .1, t), -.08, 'YO'); portrait(doble, W / 2 + 230, 820, backOut(tMis - .1, tMis + .15, t), .07, '¿ÉL?', '#e8e4f8');
    if (t > tMis + .1) E.bigText('=', W / 2, 800, 150, { color: '#ffd23f', stroke: INK, scale: backOut(tMis + .1, tMis + .3, t) }); };
});
// 10 — "Pero yo NUNCA sonrío así." the grin spreads, glitch, NUNCA
const tNun = T(10, 'NUNCA'), tSon = T(10, 'sonrío');
S(CUT(10), CUT(11), 'night', (t, lt) => {
  only(doble); doble.set(dobleAt.x, 0, dobleAt.z); doble.draw({ face: t > tSon - .1 ? 'creepy' : 'neutral', facing: 1, t, look: [0, 0], blink: 0, lean: -3 * ss(tSon, CUT(11), t) });
  const p = v3(dobleAt.x + .04, 1.55, dobleAt.z + 2.0 - lt * .35); torch.position.set(p.x, p.y - .3, p.z - .2); torch.intensity = 3.2;
  cam(p, v3(dobleAt.x + .12, 1.5, dobleAt.z), 34, Math.sin(t * 3) * .8); lens = { focus: 1.5, blur: 8 };
  fx = (t) => { vid(t, 120 - (CUT(4) - T0V)); E.glitch(t, .9 * Math.max(0, 1 - Math.abs(t - tSon) * 5)); if (t > tNun - .05) TK.stamp('NUNCA', W / 2, 1520, 140, tNun - .05, t, -.08);
    if (t > tSon + .3) yoBored(), portrait(yo, 210, 560, .6 * backOut(tSon + .3, tSon + .5, t), -.1, 'MI SONRISA'); };
});
// "my smile" for the inset: he really never smiles
const yoBored = () => yo.draw({ face: 'bored', facing: 1, t: 0, look: [0, 0] });
// 11 — "Me susurra:" he leans to the lens
S(CUT(11), CUT(12), 'night', (t, lt) => {
  only(doble); doble.set(dobleAt.x, 0, dobleAt.z); doble.draw({ face: 'creepy', facing: 1, t, look: [0, 0], blink: 0, talk: .2 + .2 * Math.abs(Math.sin(t * 9)) });
  const k = easeOut(CUT(11), CUT(12), t), p = v3(dobleAt.x + .02, 1.66, dobleAt.z + lerp(1.4, 1.0, k)); torch.position.set(p.x, p.y - .3, p.z - .2); torch.intensity = 3;
  cam(p, v3(dobleAt.x, 1.55, dobleAt.z), 34); lens = { focus: 1.1, blur: 10 };
  fx = (t) => { vid(t, 120 - (CUT(4) - T0V)); ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { const r = 60 + ((t * 1.5 + i / 3) % 1) * 140; ctx.globalAlpha = 1 - ((t * 1.5 + i / 3) % 1); ctx.beginPath(); ctx.arc(W / 2, 1200, r, -2.4, -.7); ctx.stroke(); } ctx.restore();
    F.pill('psst…', W / 2, 1480, 80, '#3a3a4a', SEG(11) + .1, t); };
});
// 12 — «NO ABRAS EL ARMARIO HOY» the words, one by one, red, glitching
const ws12 = ['«NO', 'ABRAS', 'EL', 'ARMARIO', 'HOY».'], lab12 = ['NO', 'ABRAS', 'EL', 'ARMARIO', 'HOY'];
S(CUT(12), CUT(13), 'night', (t, lt) => {
  only(doble); doble.set(dobleAt.x, 0, dobleAt.z); doble.draw({ face: 'creepy', facing: 1, t, look: [0, 0], blink: 0, talk: talkW(t) });
  const p = v3(dobleAt.x + .02, 1.55, dobleAt.z + 1.15); torch.position.set(p.x, p.y - .3, p.z - .2); torch.intensity = 2.5;
  cam(p, v3(dobleAt.x, 1.5, dobleAt.z), 40, shake(t, T(12, 'HOY».'), .4, .6)); lens = { focus: 1.15, blur: 10 };
  fx = (t) => { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, W, H); ctx.restore(); vid(t, 120 - (CUT(4) - T0V));
    ws12.forEach((w, i) => { const t0 = T(12, w); if (t < t0 - .05) return; const k = backOut(t0 - .05, t0 + .12, t);
      E.bigText(lab12[i], W / 2 + Math.sin(t * 40 + i) * 4, 560 + i * 150, i === 3 ? 150 : 120, { color: i === 4 ? '#ffd23f' : '#ff2a2a', stroke: '#000', scale: k, rot: (i % 2 ? .04 : -.04) }); });
    for (const w of ws12) E.glitch(t, .7 * Math.max(0, 1 - Math.abs(t - T(12, w)) * 8)); };
});
function talkW(t) { for (const w of ws12) if (t >= T(12, w) && t < T(12, w) + .22) return .9; return .15; }
// 13 — "Revisé la fecha del video…" morning, he checks the details
const tFec = T(13, 'fecha'), tMan = T(14, 'MAÑANA.');
S(CUT(13), tMan - .15, 'day', (t, lt) => {
  only(yo); yo.set(.9, .45, -.5); yo.draw({ legL: [85, -10], legR: [80, -10], face: 'worried', facing: 1, t, armR: [100, 50], extra: phoneHand, look: [.3, .6], sticker: 'sweat', stickerK: 1 });
  cam(v3(.4, 1.5, 1.7 - lt * .3), v3(.95, 1.3, -.6), 38); lens = { focus: 2.2, blur: 12 };
  fx = (t) => { E.glitch(t, .7 * (1 - ss(CUT(13), CUT(13) + .2, t))); ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    TK.phone(W / 2, 880, 560, (g, sw, sh) => { g.fillStyle = '#fff'; g.fillRect(0, 0, sw, sh); TK.text(g, 'Detalles', sw / 2, 70, 44, INK);
      g.fillStyle = '#10121c'; g.fillRect(20, 120, sw - 40, 300); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(sw / 2 - 26, 230); g.lineTo(sw / 2 + 34, 270); g.lineTo(sw / 2 - 26, 310); g.fill();
      TK.text(g, 'Hora: 3:17 a. m.', sw / 2, 500, 38, '#444'); TK.text(g, 'Fecha:', sw / 2, 580, 38, '#444');
      g.fillStyle = 'rgba(255,58,58,.15)'; g.fillRect(30, 615, sw - 60, 70); TK.text(g, '14 DIC 2026', sw / 2, 652, 54, '#e0261c'); }, { scale: backOut(SEG(13) - .2, SEG(13) + .1, t) * (1 + .15 * easeOut(tFec, tFec + .5, t)) }); };
});
// 14 — "y es de MAÑANA." the date cards, and behind him the closet creaks open… cut to black
S(tMan - .15, END, 'day', (t, lt) => {
  only(yo); eyes.visible = t > tMan + .55; openCloset(easeOut(tMan + .25, tMan + .9, t) * .16, 0);
  yo.set(.4, .45, -.5); yo.draw({ legL: [85, -10], legR: [80, -10], face: 'terror', facing: 1, t, armL: [150, 30], armR: [-150, -30], sticker: 'exclaim', stickerK: 1 });
  cam(v3(2.4, 1.6, 2.4), v3(-.6, 1.3, -1.4), 56, shake(t, tMan, .4, .5)); lens = { focus: 3.2, blur: 4 };
  fx = (t) => { G4.dateCards(t, tMan - .1, '13 DIC', '14 DIC', W / 2, 470); if (t > tMan + .2) TK.stamp('¡MAÑANA!', W / 2, 1520, 150, tMan + .2, t, -.07);
    TK.blackout(t > END - .5 ? 1 : 0); };
});

E.run({
  duration: END, sets: { ROOM }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 40); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: true }, xfade: 3 / 30,
});
