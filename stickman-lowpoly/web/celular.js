// ¿QUÉ PASARÍA SI DESPERTARAS EN EL AÑO 1500 CON TU CELULAR? — guion del usuario (canal curiosidades), cartoon 3D,
// cámara/cortes/grado RicksClips medidos (ricksMove + L.RICKS), 60 fps, narrador Jorge, ~33 s.
// Aldea medieval (barro, gallinas, casas de entramado, pozo), el flash y el «brujo», reguetón y el caballero con espada,
// salón del castillo con antorchas y el rey de corona, calculadora y linterna, batería 3-2-1 %, pantalla negra y corte a negro.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as Q from './quekit.js';
import * as X from './twistkit.js';
import * as IF from './ifkit.js';
import * as N from './natkit.js';
import * as H from './histkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, clamp, ctx, W } = E;
await L.loadFont();
L.cine(L.RICKS);
const { T, CUT, SEG, END, WD } = await K.timing('celular');

// ================= CHARACTERS =================
const YO = new Toon({ shirt: '#3a7fd8', pants: '#2a2f3a', pattern: 'stripes', patternColor: '#9ac8ff', hat: 'cap', hatColor: '#e8453c', hair: { color: '#2a1a12', style: 'spiky' }, seed: 9 });
const REY = new Toon({ shirt: '#c8262c', pants: '#5a2a6a', collar: '#f4f0e0', belt: '#f2c230', hat: 'crown', hatColor: '#f2c230', crest: '#7a1a8a', hair: { color: '#d8d0c0', style: 'side' }, beard: '#e8e0d0', build: 'stout', seed: 61 });
const CAB = new Toon({ shirt: '#9aa4b0', pants: '#5a6470', belt: '#5a3a22', hat: 'helmet', hatColor: '#9aa4b0', hair: { color: '#2a1a10', style: 'side' }, seed: 71, h: 1.85 });
const ALD = [0, 1, 2].map(i => new Toon({ shirt: ['#a8865a', '#c8b08a', '#8a6a4a'][i], pants: ['#5a4a3a', '#6a5a3a', '#4a3a2a'][i], belt: '#3a2a1a', hat: i === 1 ? 'hood' : null, hatColor: '#6a5a3a', hair: { color: ['#1a1010', '#e0a040', '#5a2a14'][i], style: ['bowl', 'bun', 'side'][i] }, build: i === 2 ? 'stout' : 'adult', seed: 81 + i * 2, h: 1.7 + i * .04 }));
const ALL = [YO, REY, CAB, ...ALD];
// phone in the hand (card coords); scr: 'on' | 'flash' | 'calc' | 'off'
const phoneHand = (mode = 'on', i = 1) => (g, J) => { const [x, y] = J.arms[i][2]; g.save(); g.translate(x, y - 20); g.rotate(-.15);
  if (mode === 'flash' || mode === 'on') { const gr = g.createRadialGradient(0, 0, 5, 0, 0, mode === 'flash' ? 260 : 120); gr.addColorStop(0, `rgba(190,230,255,${mode === 'flash' ? .9 : .5})`); gr.addColorStop(1, 'rgba(190,230,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 260, 0, 7); g.fill(); }
  g.beginPath(); g.roundRect(-22, -44, 44, 88, 10); g.fillStyle = '#1e1b24'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.roundRect(-16, -37, 32, 74, 6); g.fillStyle = mode === 'off' ? '#050508' : '#7ac8ff'; g.fill(); g.restore(); };
const sword = (up = 1) => (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y); g.rotate(-.3 - up * .9); g.lineWidth = 6; g.strokeStyle = INK;
  g.beginPath(); g.moveTo(-9, -10); g.lineTo(-9, -190); g.lineTo(0, -215); g.lineTo(9, -190); g.lineTo(9, -10); g.closePath(); g.fillStyle = '#dce4ee'; g.fill(); g.stroke();
  g.fillStyle = '#f2c230'; g.fillRect(-34, -14, 68, 14); g.strokeRect(-34, -14, 68, 14); g.fillStyle = '#5a3a22'; g.fillRect(-7, 0, 14, 40); g.strokeRect(-7, 0, 14, 40); g.restore(); };
const kneel = (bow = 30) => ({ legL: [95, -150], legR: [85, -145], lean: bow, armL: [60, 30], armR: [-60, -30] });
const KNEEL_Y = -.42;

// ================= SETS =================
// medieval village: muddy square, half-timbered houses with thatch roofs, a well, hay, fence, chickens
const VI = new THREE.Group();
{ const mud = L.terrain(200, 50, '#7a5a3a', .25, 'gravel'); VI.add(mud);
  E.srand(3); for (let i = 0; i < 14; i++) { const p = L.pmesh(new THREE.CircleGeometry(E.rr(.6, 1.6), 20), L.paint('#4a3420', 'grain', { rough: .15, metal: .1 }), false); p.rotation.x = -Math.PI / 2; p.position.set(E.rr(-8, 8), .03, E.rr(-6, 6)); VI.add(p); }
  const beams = TK.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f2e8d0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5a3a22'; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.moveTo(0, 0); g.lineTo(w / 2, h / 2); g.moveTo(w, 0); g.lineTo(w / 2, h / 2); g.stroke(); }).t;
  const mh = (x, z, w, d, rot) => { const hs = TK.house(w, d, '#f2e8d0', '#b08a4a', 0, { h: 2.8 }); hs.position.set(x, 0, z); hs.rotation.y = rot; VI.add(hs);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w * .96, 2.6), new THREE.MeshStandardMaterial({ map: beams, roughness: .9 })); f.position.set(0, 1.4, d / 2 + .07); hs.add(f); };
  [[-7, -7, 4, 3.6, .25], [-2, -8.5, 4.4, 3.6, 0], [3.5, -8, 4, 3.4, -.1], [8.5, -6.5, 4, 3.6, -.35], [-10.5, -1, 3.6, 3.4, 1.2], [11, 0, 3.8, 3.4, -1.2], [-13, -12, 4, 3.4, .3], [13, -12, 4, 3.4, -.3], [0, -16, 5, 3.6, 0]].forEach(a => mh(...a));
  const well = L.pmesh(new THREE.CylinderGeometry(.8, .85, .8, 20), L.paint('#9a9488', 'stone', { scale: .4 })); well.position.set(-3.2, .4, -2.4); VI.add(well);
  for (const sx of [-1, 1]) { const p = L.pbox(.1, 1.6, .1, '#5a3a22', 'wood'); p.position.set(-3.2 + sx * .7, 1.2, -2.4); VI.add(p); } const rf = L.pbox(1.8, .1, 1.0, '#8a5a2a', 'wood'); rf.position.set(-3.2, 2.0, -2.4); rf.rotation.z = .05; VI.add(rf);
  for (const [x, z] of [[3.6, -3.4], [4.6, -2.8]]) { const hy = N.hay(1); hy.position.set(x, 0, z); VI.add(hy); }
  const fe = N.fence(8); fe.position.set(6, 0, -4.4); VI.add(fe);
  for (const [x, z] of [[-30, -40], [25, -45], [-18, -30], [35, -30]]) { const tr = TK.tree(1.6, x); tr.position.set(x, 0, z); VI.add(tr); }
  const cast = new THREE.Group(); cast.position.set(6, 0, -60); VI.add(cast);
  const keep = L.pbox(14, 14, 10, '#a8a29a', 'stone', { scale: .3 }); keep.position.y = 7; cast.add(keep);
  for (const sx of [-1, 1]) { const tw = L.pmesh(new THREE.CylinderGeometry(3, 3.2, 20, 16), L.paint('#a8a29a', 'stone', { scale: .3 })); tw.position.set(sx * 8, 10, 0); cast.add(tw); const cn = L.pmesh(new THREE.ConeGeometry(3.6, 6, 16), L.paint('#3a5aa8', 'metal')); cn.position.set(sx * 8, 23, 0); cast.add(cn); } }
const chickenCard = () => IF.spriteCard(.45, 220, 200, (g, cw, ch, k = 0, face = 1) => { g.translate(cw / 2, ch / 2 + 20); g.scale(face, 1); g.lineWidth = 6; g.strokeStyle = INK; g.lineJoin = 'round';
  g.beginPath(); g.ellipse(-10, 10, 62, 46, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(-60, -10); g.lineTo(-90, -40); g.lineTo(-62, 20); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.arc(44, -36 + Math.sin(k * 20) * 6, 28, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e8263a'; g.beginPath(); g.arc(40, -68 + Math.sin(k * 20) * 6, 10, 0, 7); g.arc(52, -64 + Math.sin(k * 20) * 6, 9, 0, 7); g.fill();
  g.fillStyle = '#ffb020'; g.beginPath(); g.moveTo(70, -38); g.lineTo(90, -30); g.lineTo(70, -24); g.closePath(); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(52, -42 + Math.sin(k * 20) * 6, 4, 0, 7); g.fill();
  g.strokeStyle = '#ffb020'; g.lineWidth = 6; for (const dx of [-24, 6]) { g.beginPath(); g.moveTo(dx, 54); g.lineTo(dx, 80); g.stroke(); } });
const CHICK = [0, 1, 2, 3].map(() => { const c = chickenCard(); VI.add(c); return c; });
const chickens = (t, run = 0) => CHICK.forEach((c, i) => { const ang = t * (.6 + run * 2) + i * 1.6; const R = 2 + i * .5 + run * 2; c.position.set(1 + Math.cos(ang) * R, .25 + Math.abs(Math.sin(t * 9 + i)) * .06 * (1 + run * 3), -1 + Math.sin(ang) * R * .5); c.userData.redraw(t + i, Math.sin(ang) > 0 ? -1 : 1); });
// castle hall
const HA = new THREE.Group();
const torchPos = [[-3.6, 2.6, -2.6], [3.6, 2.6, -2.6], [-4.6, 2.6, 1.2], [4.6, 2.6, 1.2]];
{ const fl = L.pbox(14, .2, 14, '#8a8478', 'stone', { scale: .5 }); fl.position.y = -.1; HA.add(fl);
  const rug = L.pbox(2.4, .02, 9, '#a8262c', 'grain'); rug.position.set(0, .01, 0); HA.add(rug);
  const back = L.pbox(14, 9, .3, '#9a948a', 'stone', { scale: .35 }); back.position.set(0, 4.5, -4); HA.add(back);
  for (const sx of [-1, 1]) { const side = L.pbox(.3, 9, 14, '#8e887e', 'stone', { scale: .35 }); side.position.set(sx * 6, 4.5, 0); HA.add(side); }
  for (const sx of [-2.6, 2.6]) { const ban = TK.board(256, 512, 1.4, (g, w, h) => { g.fillStyle = '#a8262c'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h * .85); g.lineTo(w / 2, h); g.lineTo(0, h * .85); g.closePath(); g.fill(); g.strokeStyle = '#f2c230'; g.lineWidth = 14; g.stroke(); TK.text(g, '♛', w / 2, h * .42, 150, '#f2c230'); }); ban.position.set(sx, 4.6, -3.84); HA.add(ban); }
  const dais = L.rbox(4, .5, 2.4, .05, '#7a7468', 'stone'); dais.position.set(0, .25, -2.6); HA.add(dais);
  const throne = L.rbox(1.6, 2.6, .6, .1, '#f2c230', 'metal', { metal: .4, rough: .4 }); throne.position.set(0, 1.8, -3.3); HA.add(throne);
  const seat = L.rbox(1.4, .3, 1, .06, '#7a1a8a', 'grain'); seat.position.set(0, .95, -2.7); HA.add(seat);
  for (const [x, y, z] of torchPos) { const st = L.pmesh(new THREE.CylinderGeometry(.06, .08, 1.0, 8), L.paint('#5a3a1c', 'wood')); st.position.set(x, y - .5, z); HA.add(st); const l = new THREE.PointLight('#ffa040', 9, 9, 1.6); l.position.set(x, y + .4, z + .3); HA.add(l); } }
const pTorch = (t, a = 1) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; torchPos.forEach(([x, y, z], i) => { const [sx, sy] = TK.toScreen(x, y + .05, z); if (sx < -80 || sx > W + 80) return; const fl = 1 + .15 * Math.sin(t * 17 + i * 3);
  const gr = ctx.createRadialGradient(sx, sy - 30, 5, sx, sy - 30, 140); gr.addColorStop(0, 'rgba(255,200,90,.55)'); gr.addColorStop(1, 'rgba(255,140,40,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(sx, sy - 30, 140, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(sx - 24, sy); ctx.quadraticCurveTo(sx - 26, sy - 50 * fl, sx + Math.sin(t * 9 + i) * 8, sy - 90 * fl); ctx.quadraticCurveTo(sx + 26, sy - 50 * fl, sx + 24, sy); ctx.closePath(); ctx.fillStyle = '#ff9a2a'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(sx, sy - 25, 10, 22 * fl, 0, 0, 7); ctx.fillStyle = '#fff0a0'; ctx.fill(); }); ctx.restore(); };

// ================= ENVS + helpers =================
const ENV = {
  vil: { skyTop: '#4a8ad8', skyBot: '#f4e8d0', fog: ['#e8dcc4', 40, 200], hemiSky: '#e8f0ff', hemiGround: '#6a5a3a', hemiI: 1.1, sunI: 2.3, sunColor: '#fff0d0', sunDir: [-.6, .8, .6], exposure: 1.04, tint: '#fff8ec' },
  hall: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe0b0', hemiGround: '#4a3020', hemiI: .9, sunI: 1.1, sunColor: '#ffd8a0', sunDir: [.3, .9, .8], exposure: 1.12, tint: '#fff0dc' },
  dark: { skyTop: '#000', skyBot: '#000', fog: null, hemiSky: '#6a5a80', hemiGround: '#100810', hemiI: .3, sunI: .2, sunColor: '#8090ff', sunDir: [.3, .9, .8], exposure: .95, tint: '#b0a8d0' },
};
const shots = []; let lens = {}, fx = () => {};
const S = (a, b, env, set, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; ALL.forEach(c => { c.group.visible = false; c.shadow && (c.shadow.visible = true); }); update(t, lt); }, hard: !!o.hard });
const put = (set, ...cs) => cs.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = true; });
const scr = (x, y, z) => TK.toScreen(x, y, z);
const head = (c, x, z, h = 1) => scr(x, (c.o.h ?? (c.o.build === 'kid' ? 1.15 : 1.8)) * .86 * h, z);
const camC = (p, l, f) => E.cam(p, v3(l.x, l.y - (f <= 36 ? .34 : .14), l.z), f);
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
// phone screens (drawn inside TK.phone)
const statusBar = (g, w, k, sig = 0) => { g.fillStyle = '#10131c'; g.fillRect(0, 0, w, 70); TK.text(g, '12:00', 70, 38, 30, '#ffffff'); H.battery(w - 70, 36, 60, k, { frame: '#ffffff' }); TK.text(g, `${Math.round(k * 100)}%`, w - 150, 38, 28, k > .2 ? '#ffffff' : '#ff3a3a'); };
const bigPhone = (t, t0, draw, o = {}) => { if (t < t0) return; TK.phone(o.x ?? W / 2, o.y ?? 760, o.w ?? 440, draw, { rot: o.rot ?? -.04, scale: backOut(t0, t0 + .22, t) }); };
const batScreen = (k, t, blink = false) => (g, w, h) => { g.fillStyle = '#20263a'; g.fillRect(0, 0, w, h); statusBar(g, w, k); const a = blink ? .55 + .45 * Math.sin(t * 14) : 1; g.save(); g.globalAlpha = a;
  g.translate(w / 2, h * .45); g.rotate(-Math.PI / 2); const bw = h * .5; const bh = w * .5; g.beginPath(); g.roundRect(-bw / 2, -bh / 2, bw, bh, 30); g.fillStyle = '#10131c'; g.fill(); g.lineWidth = 18; g.strokeStyle = '#ffffff'; g.stroke();
  g.fillStyle = '#ffffff'; g.fillRect(bw / 2, -bh * .2, 30, bh * .4); const col = k > .5 ? '#3fdc6a' : k > .2 ? '#ffc23a' : '#ff2a2a'; g.fillStyle = col; g.beginPath(); g.roundRect(-bw / 2 + 22, -bh / 2 + 22, Math.max(24, (bw - 44) * k), bh - 44, 16); g.fill(); g.restore();
  TK.text(g, `${Math.round(k * 100)} %`, w / 2, h * .86, 120, k > .2 ? '#3fdc6a' : '#ff2a2a', { stroke: 10 }); };

// ===================== SHOTS =====================
// 0 — hook: "Despiertas en el año mil quinientos…" YO lying in the mud opens his eyes; title on screen 0–2 s
const tAno = T(0, 'año'), tMil = T(0, 'mil');
S(0, tMil - .1, 'vil', 'VI', (t) => { put(VI, YO); chickens(t); YO.set(.9, .05, 2.2); YO.shadow && (YO.shadow.visible = false); YO.draw({ rot: -84, face: t < .5 ? 'sleep' : 'shock', facing: 1, t, armL: [20, 10], armR: [-20, -10] });
  camC(v3(-.4, 1.2, 4.6), v3(-.5, .45, 2.2), 36); lens = { focus: 2.5, blur: 10 };
  fx = (t) => TK.title(t, ['AÑO 1500…', 'con mi CELULAR 📱😱'], 2.0, ['#ffffff', '#ffd23f'], 300, 84); }, { hard: true });
S(tMil - .1, CUT(1), 'vil', 'VI', (t) => { put(VI, YO, ...ALD); chickens(t); YO.set(0, 0, 2.2); YO.draw({ face: 'shock', facing: 1, look: [0, -.4], t, sticker: 'exclaim', armL: [150, -30], armR: [-150, 30] });
  ALD.forEach((c, i) => { c.set(-3.2 + i * 3.4, 0, -2.6 - (i % 2)); c.draw({ face: 'suspicious', facing: i < 1 ? 1 : -1, t }); });
  camC(v3(-1.6, 3.2, 11.5), v3(0, 1.6, -1), 44); lens = { focus: 9.5, blur: 3 }; fx = (t) => { TK.title(t, ['AÑO 1500…', 'con mi CELULAR 📱😱'], 2.0, ['#ffffff', '#ffd23f'], 300, 84); if (t > 2.0) Q.timeCard('AÑO 1500', 2.0, t, { y: 330, bg: '#8a5634' }); }; });
// 1 — "y tienes tu celular en la mano."
const tCel = T(1, 'celular');
S(CUT(1), CUT(2), 'vil', 'VI', (t) => { put(VI, YO); chickens(t); YO.set(0, 0, 2.2); YO.draw({ face: t > tCel ? 'grin' : 'worried', facing: 1, look: [.4, .5], t, armL: [120, -80], extra: phoneHand('on'), sticker: t > tCel ? 'sparkle' : null, stickerK: 1.3 });
  camC(v3(.6, 1.5, 4.8), v3(.1, 1.45, 2.2), 34); lens = { focus: 2.7, blur: 10 }; fx = (t) => F.pill('📱 TU CELULAR', W / 2, 400, 84, '#3a7fd8', tCel, t, '#fff', -.05); });
// 2 — "Batería: ochenta y siete por ciento."
S(CUT(2), CUT(3), 'vil', 'VI', (t) => { put(VI, YO); chickens(t); YO.set(0, 0, 2.2); YO.draw({ face: 'happy', facing: 1, look: [.4, .5], t, armL: [120, -80], extra: phoneHand('on') });
  camC(v3(-.6, 1.4, 4.6), v3(-.1, 1.4, 2.2), 36); lens = { focus: 2.6, blur: 14 }; fx = (t) => { E.flash(.25, '0,0,0'); bigPhone(t, CUT(2), batScreen(.87, t)); }; });
// 3 — "Señal: CERO."
const tCer = T(3, 'CERO.');
S(CUT(3), CUT(4), 'vil', 'VI', (t) => { put(VI, YO); chickens(t); YO.set(0, 0, 2.2); YO.draw({ face: t > tCer ? 'worried' : 'think', facing: 1, look: [.4, .5], t, armL: [140, -60], extra: phoneHand('on') });
  camC(v3(.7, 1.6, 4.2), v3(0, 1.5, 2.2), 34); lens = { focus: 2.4, blur: 14 };
  fx = (t) => { E.flash(.25, '0,0,0'); bigPhone(t, CUT(3), (g, w, h) => { g.fillStyle = '#20263a'; g.fillRect(0, 0, w, h); statusBar(g, w, .87); g.save(); g.translate(w / 2, h * .42); g.fillStyle = '#ffffff'; for (let b = 0; b < 4; b++) g.fillRect(-110 + b * 60, 80 - b * 50, 44, 40 + b * 50); g.restore();
    TK.text(g, 'SEÑAL: 0', w / 2, h * .74, 70, '#ffffff'); if (t > tCer) H.noSign(w / 2, h * .42, 170, backOut(tCer, tCer + .2, t)); }, { rot: .04 }); }; });
// 4 — "Internet: NI EXISTE."
const tExi = T(4, 'EXISTE.');
S(CUT(4), CUT(5), 'vil', 'VI', (t) => { put(VI, YO); chickens(t); YO.set(0, 0, 2.2); YO.draw({ face: t > tExi ? 'shock' : 'worried', facing: 1, look: [.4, .5], t, armL: [140, -60], extra: phoneHand('on'), sticker: 'sweat' });
  camC(v3(-.4, 1.8, 4.0), v3(0, 1.55, 2.2), 34); lens = { focus: 2.3, blur: 14 };
  fx = (t) => { E.flash(.25, '0,0,0'); bigPhone(t, CUT(4), (g, w, h) => { g.fillStyle = '#20263a'; g.fillRect(0, 0, w, h); statusBar(g, w, .87); g.save(); g.translate(w / 2, h * .45); g.strokeStyle = '#ffffff'; g.lineWidth = 26; g.lineCap = 'round';
      for (let r = 1; r <= 3; r++) { g.beginPath(); g.arc(0, 80, r * 70, Math.PI * 1.25, Math.PI * 1.75); g.stroke(); } g.beginPath(); g.arc(0, 80, 14, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.restore();
      TK.text(g, 'SIN INTERNET', w / 2, h * .74, 62, '#ffffff'); if (t > tExi) { H.noSign(w / 2, h * .45, 190, backOut(tExi, tExi + .2, t)); } }, { rot: -.05 });
    if (t > tExi) TK.stamp('NI EXISTE', W / 2, 1560, 110, tExi, t, -.08); }; });
// 5 — "Tomas una foto con flash…" YO aims at two villagers; FLASH
const tFla = T(5, 'flash…');
S(CUT(5), CUT(6), 'vil', 'VI', (t) => { put(VI, YO, ALD[0], ALD[1]); chickens(t); YO.set(-.9, 0, 2.4); ALD[0].set(.5, 0, .6); ALD[1].set(1.4, 0, .2);
  YO.draw({ face: 'grin', facing: 1, look: [.8, 0], t, armL: [100, -20], extra: phoneHand(t > tFla && t < tFla + .3 ? 'flash' : 'on') });
  ALD[0].draw({ face: 'smile', facing: -1, t }); ALD[1].draw({ face: 'content', facing: -1, t, armL: [150, -40] });
  camC(v3(-.2, 1.6, 7.2), v3(.3, 1.35, 1.3), 42); lens = { focus: 6, blur: 4 };
  fx = (t) => { E.flash(t > tFla ? 1 - ss(tFla, tFla + .4, t) : 0); F.pill('📸 FLASH', W / 2, 400, 84, '#ffd23f', T(5, 'foto') , t, INK, -.05); }; });
// 6 — "y la gente piensa que eres un BRUJO." villagers kneel / scream
const tGen = T(6, 'gente'), tBru = T(6, 'BRUJO.');
S(CUT(6), CUT(7), 'vil', 'VI', (t) => { put(VI, YO, ...ALD); chickens(t, 1); YO.set(-.5, 0, 1.6); YO.draw({ face: 'cheeky', facing: 1, t, armL: [150, -40], extra: phoneHand('on') });
  ALD.forEach((c, i) => { const kn = t > tBru - .1 + i * .08; c.set(.7 + i * .8, kn ? KNEEL_Y : 0, .6 - i * .5); c.draw(Object.assign(kn ? kneel(36) : { armL: [160, 30], armR: [-160, -30] }, { face: kn ? 'terror' : 'scream', facing: -1, t, sticker: 'sweat', stickerK: 1.3 })); });
  camC(v3(.4, 2.0, 8.6), v3(.45, 1.1, .6), 42); lens = { focus: 8, blur: 3 };
  fx = (t) => { TK.stamp('¡BRUJO!', W / 2, 420, 140, tBru, t, -.1, '#7a3ad8'); }; });
// 7 — "Pones reguetón a todo volumen…" YO dances, notes pour out; a knight arrives and draws his sword
const tReg = T(7, 'reguetón'), tVol = T(7, 'volumen…');
S(CUT(7), CUT(8), 'vil', 'VI', (t) => { put(VI, YO, CAB); chickens(t, .6); const b = Math.sin(t * 2 * Math.PI * 1.6);
  YO.set(-.5, Math.abs(b) * .06, 2.2); YO.draw({ face: 'blissful', facing: 1, t, armL: [150 + b * 20, -30], armR: [-120 - b * 30, 40], extra: phoneHand('on', 0), headTilt: b * 10, lean: b * 6 });
  const k = easeOut(tReg, tVol + .3, t); CAB.set(lerp(3.2, 1.2, k), 0, lerp(-.6, 1.2, k)); CAB.draw(Object.assign(k < 1 ? E.walkPose(t, 1.3, 1 - k) : {}, { face: t > tVol ? 'furious' : 'stern', facing: -1, t, extra: sword(t > tVol ? ss(tVol, tVol + .2, t) : 0), sticker: t > tVol ? 'vein' : null, stickerK: 1.2 }));
  camC(v3(.3, 1.6, 6.6), v3(.3, 1.4, 1.6), 40); lens = { focus: 5.2, blur: 4 };
  fx = (t) => { const [x, y] = head(YO, -.5, 2.2); H.notes(x + 60, y + 120, t, tReg - .1, 1, 8); F.pill('🔊 A TODO VOLUMEN', W / 2, 400, 74, '#ff3a8a', tReg, t, '#fff', -.05); }; });
// 8 — "y el REY quiere verte." 9 — "Ya."
const tRey = T(8, 'REY'), tYa = SEG(9);
S(CUT(8), CUT(9), 'vil', 'VI', (t) => { put(VI, CAB, YO); chickens(t); CAB.set(.7, 0, 1.4); YO.set(-.5, 0, 2.0); CAB.draw({ face: 'stern', facing: -1, t, armL: [100, 0], extra: sword(1), mouthOpen: talk(t, SEG(8), CUT(9)) }); YO.draw({ face: 'scared', facing: 1, t, extra: phoneHand('on'), sticker: 'sweat' });
  camC(v3(1.2, 1.7, 4.9), v3(.5, 1.6, 1.4), 36); lens = { focus: 3.5, blur: 8 };
  fx = (t) => { if (t > tRey - .05) { const k = backOut(tRey - .05, tRey + .15, t); ctx.save(); ctx.translate(W / 2, 430); ctx.scale(k, k); E.roundRect(-230, -110, 460, 220, 40); ctx.fillStyle = '#7a1a8a'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); TK.text(ctx, '♛ EL REY', 0, 0, 96, '#f2c230', { stroke: 10 }); ctx.restore(); } }; });
S(CUT(9), CUT(10), 'vil', 'VI', (t) => { put(VI, CAB, YO); chickens(t); const k = easeIn(tYa, CUT(10), t); CAB.set(.4 - k * 1.4, 0, 1.6); YO.set(-.4 - k * 1.4, 0, 1.9); CAB.draw(Object.assign(E.walkPose(t, 1.8, k), { face: 'furious', facing: -1, t, armL: [70, -40] })); YO.draw(Object.assign(E.walkPose(t, 1.8, k), { face: 'terror', facing: -1, t, extra: phoneHand('on'), sticker: 'sweat' }));
  camC(v3(-.2, 1.6, 6.0), v3(-.3, 1.4, 1.7), 40); lens = { focus: 4.3, blur: 5 }; fx = (t) => { TK.stamp('¡YA!', W / 2, 420, 160, tYa, t, -.1); E.speedLines(t, .2, 'radial'); }; });
// 10 — "Con la calculadora y la linterna te vuelves el CONSEJERO MÁS PODEROSO del reino." the castle hall
const tCal = T(10, 'calculadora'), tLin = T(10, 'linterna'), tCon = T(10, 'CONSEJERO'), tPod = T(10, 'PODEROSO');
S(CUT(10), tLin - .1, 'hall', 'HA', (t) => { put(HA, REY, YO); REY.set(0, .5, -2.6); REY.draw({ face: t > tCal + .3 ? 'awe' : 'suspicious', facing: 1, look: [0, .4], t, armL: [30, -60], armR: [-30, 60] }); YO.set(-.6, 0, .2); YO.draw({ back: true, facing: 1, t, armL: [150, -60], extra: phoneHand('on') });
  camC(v3(.6, 2.1, 5.6), v3(0, 1.7, -1.6), 40); lens = { focus: 7, blur: 4 };
  fx = (t) => { pTorch(t); bigPhone(t, tCal - .05, (g, w, h) => { g.fillStyle = '#10131c'; g.fillRect(0, 0, w, h); statusBar(g, w, .6); TK.text(g, '1500 × 87', w - 40, 200, 64, '#9ab0d0', { align: 'right' }); TK.text(g, '130 500', w - 40, 300, 100, '#ffffff', { align: 'right' });
      ['7', '8', '9', '4', '5', '6', '1', '2', '3'].forEach((n, i) => { const x = 110 + (i % 3) * 150, y = 470 + Math.floor(i / 3) * 140; g.beginPath(); g.arc(x, y, 58, 0, 7); g.fillStyle = '#3a3f50'; g.fill(); TK.text(g, n, x, y, 56, '#ffffff'); }); }, { x: W - 250, y: 820, w: 300, rot: .08 });
    F.pill('CALCULADORA', W / 2, 360, 80, '#3a9ad8', tCal, t, '#fff', -.04); }; });
S(tLin - .1, tCon - .1, 'hall', 'HA', (t) => { put(HA, REY, YO); REY.set(0, .5, -2.6); REY.draw({ face: 'stars', facing: 1, t, armL: [150, 20], armR: [-150, -20], sticker: 'sparkle', stickerK: 1.4 }); YO.set(-.5, 0, .4); YO.draw({ face: 'cool', facing: 1, look: [.4, -.4], t, armL: [140, -30], extra: phoneHand('flash') });
  camC(v3(-1.4, 1.6, 4.6), v3(-.2, 1.5, -.8), 40); lens = { focus: 5, blur: 5 };
  fx = (t) => { pTorch(t, .5); const [x0, y0] = scr(-.25, 1.55, .4), [x1, y1] = scr(0, 1.7, -2.6); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(255,250,210,.75)'); gr.addColorStop(1, 'rgba(255,250,210,.05)'); ctx.fillStyle = gr;
    ctx.beginPath(); ctx.moveTo(x0, y0 - 10); ctx.lineTo(x1 - 140, y1 - 160); ctx.lineTo(x1 + 140, y1 + 160); ctx.lineTo(x0, y0 + 10); ctx.closePath(); ctx.fill(); ctx.restore(); F.pill('🔦 LINTERNA', W / 2, 360, 80, '#ff8a2a', tLin, t, '#fff', .04); }; });
S(tCon - .1, CUT(11), 'hall', 'HA', (t) => { put(HA, REY, YO, CAB); REY.set(0, .5, -2.6); REY.draw({ face: 'happy', facing: 1, t, armL: [120, -20] }); YO.set(.9, .5, -2.4); YO.draw({ face: 'smug', facing: -1, t, armL: [60, -40], armR: [-60, 40], extra: phoneHand('on', 0), sticker: 'sparkle' });
  CAB.set(-2.0, 0, -.6); CAB.draw({ face: 'stern', facing: 1, t, extra: sword(0) });
  camC(v3(0, 2.3, 6.8), v3(.1, 1.8, -2.2), 42); lens = { focus: 8.5, blur: 3 };
  fx = (t) => { pTorch(t); F.pill('CONSEJERO', W / 2, 360, 100, '#7a1a8a', tCon, t, '#f2c230', -.05); F.pill('MÁS PODEROSO DEL REINO', W / 2, 500, 64, '#f2c230', tPod, t, INK, .03); }; });
// 11 — "Pero hay un problema…"
S(CUT(11), CUT(12), 'hall', 'HA', (t) => { put(HA, YO); YO.set(.9, .5, -2.4); YO.draw({ face: 'worried', facing: 1, look: [.4, .5], t, armL: [120, -80], extra: phoneHand('on') });
  camC(v3(1.6, 2.1, -.2), v3(.9, 2.0, -2.4), 34); lens = { focus: 2.4, blur: 12 }; fx = (t) => { pTorch(t, .6); E.flash(.3, '0,0,0'); TK.stamp('PROBLEMA', W / 2, 420, 120, T(11, 'problema…'), t, -.08); }; });
// 12 — "no hay ENCHUFES."
const tEnc = T(12, 'ENCHUFES.');
S(CUT(12), CUT(13), 'hall', 'HA', (t) => { put(HA, YO); YO.set(4.6, 0, -1.4); YO.draw({ face: 'scared', facing: 1, look: [.8, 0], t, armL: [150, -20], extra: phoneHand('on', 0), sticker: 'sweat' });
  camC(v3(2.2, 1.5, 1.6), v3(4.8, 1.2, -1.6), 40); lens = { focus: 3.4, blur: 7 };
  fx = (t) => { pTorch(t, .7); if (t > tEnc - .1) { const k = backOut(tEnc - .1, tEnc + .12, t); ctx.save(); ctx.translate(W / 2, 520); ctx.scale(k, k); E.roundRect(-120, -150, 240, 300, 40); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
    for (const dx of [-45, 45]) { E.roundRect(dx - 16, -50, 32, 80, 12); ctx.fillStyle = INK; ctx.fill(); } ctx.restore(); H.noSign(W / 2, 520, 200, k); } TK.stamp('SIN ENCHUFES', W / 2, 1560, 96, tEnc, t, -.06); }; });
// 13–15 — "Tres por ciento… dos… uno."
[[13, .03], [14, .02], [15, .01]].forEach(([s, k], i) => {
  S(CUT(s), CUT(s + 1), 'hall', 'HA', (t) => { put(HA, YO); YO.set(.9, .5, -2.4); YO.draw({ face: ['worried', 'scared', 'terror'][i], facing: 1, look: [.4, .5], t, armL: [120, -80], extra: phoneHand('on'), sticker: 'sweat', stickerK: 1 + i * .3 });
    camC([v3(.2, 2.2, -.6), v3(1.7, 2.0, -.9), v3(.9, 2.3, -1.0)][i], v3(.9, 2.05, -2.4), [36, 34, 30][i]); lens = { focus: [1.9, 1.7, 1.4][i], blur: 14 };
    fx = (t) => { pTorch(t, .4); E.flash(.3 + i * .1, '0,0,0'); bigPhone(t, CUT(s), batScreen(k, t, true), { rot: [-.05, .05, -.03][i] }); F.alarm(t, .3 + i * .2); }; });
});
// 16 — "Pantalla negra." everybody stares
S(CUT(16), CUT(17), 'dark', 'HA', (t) => { put(HA, REY, YO, CAB); REY.set(0, .5, -2.6); REY.draw({ face: 'suspicious', facing: 1, t }); YO.set(.0, 0, .4); YO.draw({ face: 'frozen', facing: 1, look: [.4, .5], t, extra: phoneHand('off'), armL: [120, -80] }); CAB.set(-1.4, 0, -.4); CAB.draw({ face: 'suspicious', facing: 1, look: [.6, 0], t, extra: sword(0) });
  camC(v3(.5, 2.2, 6.4), v3(0, 1.6, -1.0), 42); lens = { focus: 6, blur: 3 };
  fx = (t) => { pTorch(t, .5); bigPhone(t, CUT(16), (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); }, { x: W - 230, y: 760, w: 260, rot: .06 }); F.pill('PANTALLA NEGRA', W / 2, 360, 80, '#111111', SEG(16), t, '#fff', -.04); }; });
// 17 — "Y el rey dice:" 18 — "«QUE LO QUEMEN»." → cut to black
const tQue = T(18, 'QUEMEN».');
S(CUT(17), CUT(18), 'dark', 'HA', (t) => { put(HA, REY); REY.set(0, .5, -2.6); REY.draw({ face: 'stern', facing: 1, t, armL: [40, -60], armR: [-40, 60] });
  camC(v3(.3, 2.3, -.4), v3(0, 2.25, -2.6), 34); lens = { focus: 2.3, blur: 12 }; fx = (t) => pTorch(t, .6); });
S(CUT(18), CUT(19), 'dark', 'HA', (t) => { put(HA, REY); REY.set(0, .5, -2.6); REY.draw({ face: 'furious', facing: 1, t, armL: [90, 0], armR: [-60, 60], mouthOpen: talk(t, SEG(18), tQue + .3), sticker: 'vein', stickerK: 1.4 });
  camC(v3(-.2, 2.3, -.8), v3(0, 2.25, -2.6), 30); lens = { focus: 1.9, blur: 14 };
  fx = (t) => { pTorch(t, .6); const [x, y] = head(REY, 0, -2.6); X.speech('¡QUE LO\nQUEMEN!', W / 2, 1560, 96, SEG(18) - .05, t, { tail: x < W / 2 ? -1 : 1, bg: '#ffe0d8' }); TK.blackout(ss(tQue + .35, tQue + .55, t)); }; });
// 19 — "¿Qué harías tú con el ochenta y siete por ciento?" back in the village, phone at 87 %
const tOch = T(19, 'ochenta');
S(CUT(19), END, 'vil', 'VI', (t) => { put(VI, YO); chickens(t); YO.set(0, 0, 2.2); YO.draw({ face: 'think', facing: 1, look: [0, 0], t, armL: [120, -80], extra: phoneHand('on') });
  camC(v3(.1, 1.5, 5.6), v3(0, 1.35, 2.2), 38); lens = { focus: 3.4, blur: 9 };
  fx = (t) => { TK.blackout(1 - ss(CUT(19), CUT(19) + .25, t)); if (t > tOch - .1) H.battery(W / 2, 440, 300 * backOut(tOch - .1, tOch + .15, t), .87, { label: '87 %' }); F.pill('¿QUÉ HARÍAS TÚ?', W / 2, 760, 84, '#7a3ad8', SEG(19), t, '#fff', -.04); H.commentCTA('¡COMENTA!', T(19, 'ciento?'), t, 1560); TK.blackout(ss(END - .35, END, t)); }; }, { hard: true });

E.run({
  duration: END, sets: { VI, HA }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 40); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.3); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: true }, xfade: 3 / 30,
});
