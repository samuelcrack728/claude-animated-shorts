// ¿QUÉ PASARÍA SI NADIE PUDIERA MENTIR POR 24 HORAS? — guion del usuario (canal curiosidades), cartoon 3D,
// cámara/cortes/grado RicksClips medidos (ricksMove + L.RICKS), 60 fps, narrador Jorge, ~30 s.
// Ciudad colonial de noche (00:00), cocina de mamá, cena en restaurante (copa rota), plaza con el político en el podio,
// oficina del jefe, la Tierra en alarma (ventas, divorcios) y la calle colonial de día donde los anuncios se esfuman.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as Q from './quekit.js';
import * as X from './twistkit.js';
import * as IF from './ifkit.js';
import * as SP from './space.js';
import * as H from './histkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, clamp, ctx, W } = E;
await L.loadFont();
L.cine(L.RICKS);
const { T, CUT, SEG, END, WD } = await K.timing('mentir');

// ================= CHARACTERS =================
const YO = new Toon({ shirt: '#3a7fd8', pants: '#2a2f3a', pattern: 'stripes', patternColor: '#9ac8ff', hat: 'cap', hatColor: '#ffc23a', hair: { color: '#2a1a12', style: 'spiky' }, seed: 3 });
const MAMA = new Toon({ shirt: '#ff7a5a', pants: '#5a3a6a', collar: '#ffffff', hair: { color: '#3a2014', style: 'bun' }, build: 'stout', seed: 11, h: 1.66 });
const EL = new Toon({ shirt: '#2a2a3a', pants: '#2a2a34', tie: '#e8453c', collar: '#ffffff', hair: { color: '#2a1a10', style: 'side' }, seed: 21 });
const ELLA = new Toon({ shirt: '#e8263a', pants: '#e8263a', hair: { color: '#e0a040', style: 'bun' }, seed: 23, h: 1.7 });
const POL = new Toon({ shirt: '#2a3a6a', pants: '#2a2a3a', tie: '#ffd23f', collar: '#ffffff', hair: { color: '#d8d8d8', style: 'side' }, glasses: true, build: 'stout', seed: 31 });
const JEFE = new Toon({ shirt: '#5a5a6a', pants: '#2a2a34', tie: '#7a3ad8', collar: '#ffffff', hair: { color: '#1a1010', style: 'bowl' }, build: 'stout', seed: 41, h: 1.85 });
const EXTRAS = [0, 1, 2].map(i => new Toon({ shirt: ['#3fb39b', '#ffc23a', '#7a3ad8'][i], pants: ['#4a3a2a', '#2a3a6a', '#2a2a3a'][i], hair: { color: ['#1a1010', '#e0a040', '#5a2a14'][i], style: ['side', 'bun', 'bowl'][i] }, seed: 51 + i * 2, h: 1.7 + i * .05 }));
const ALL = [YO, MAMA, EL, ELLA, POL, JEFE, ...EXTRAS];
const plate = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y - 10); g.beginPath(); g.ellipse(0, 0, 62, 18, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(0, -10, 40, 16, 0, Math.PI, 0); g.fillStyle = '#8a6a2a'; g.fill(); g.stroke(); g.fillStyle = '#5ab048'; for (const dx of [-18, 4, 20]) { g.beginPath(); g.arc(dx, -18, 7, 0, 7); g.fill(); } g.restore(); };
const spoon = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y); g.rotate(-.9); g.lineWidth = 9; g.strokeStyle = '#c8c8d0'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -70); g.stroke(); g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.ellipse(0, -84, 13, 18, 0, 0, 7); g.fillStyle = '#d8d8e0'; g.fill(); g.stroke(); g.restore(); };
const phoneH = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y - 20); g.rotate(-.2); g.beginPath(); g.roundRect(-22, -44, 44, 88, 10); g.fillStyle = '#1e1b24'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.roundRect(-16, -37, 32, 74, 6); g.fillStyle = '#ff2a4a'; g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-6, -10); g.lineTo(9, 0); g.lineTo(-6, 10); g.closePath(); g.fill(); g.restore(); };
const glass = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y - 30); g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.moveTo(-18, -40); g.quadraticCurveTo(-20, 0, 0, 6); g.quadraticCurveTo(20, 0, 18, -40); g.closePath(); g.fillStyle = 'rgba(200,230,255,.6)'; g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-14, -18); g.quadraticCurveTo(0, -12, 14, -18); g.quadraticCurveTo(12, 2, 0, 4); g.quadraticCurveTo(-12, 2, -14, -18); g.fillStyle = '#9a1a3a'; g.fill(); g.beginPath(); g.moveTo(0, 6); g.lineTo(0, 40); g.moveTo(-14, 40); g.lineTo(14, 40); g.stroke(); g.restore(); };
const mouthCover = (g, J) => { const [x, y] = J.arms[0][2]; g.save(); g.beginPath(); g.arc(x, y, 16, 0, 7); g.fillStyle = INK; g.fill(); g.restore(); };

// ================= SETS =================
const CN = TK.city({ kind: 'colonial', seed: 5, lit: true }); const SN = CN.G;   // colonial town at midnight
const CD = TK.city({ kind: 'colonial', seed: 9 }); const SD = CD.G;               // colonial plaza by day (podium + ads)
// podium with microphones + flags in the plaza
const POD = new THREE.Group(); POD.position.set(0, .25, 2.0); SD.add(POD);
{ const b = L.rbox(1.3, .95, .7, .06, '#7a4a2a', 'wood'); b.position.y = .48 + .35; POD.add(b); const stg = L.rbox(4, .35, 2.4, .05, '#c0362c', 'grain'); stg.position.set(0, .175, -.6); POD.add(stg);
  const seal = TK.board(256, 256, .5, (g, w, h) => { g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(w / 2, h / 2, 110, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = '#7a4a2a'; g.stroke(); TK.text(g, '★', w / 2, h / 2 + 6, 120, '#7a4a2a'); }); seal.position.set(0, .9, .36); POD.add(seal);
  for (const dx of [-.22, 0, .22]) { const st = L.pmesh(new THREE.CylinderGeometry(.015, .015, .4, 6), L.paint('#2a2a2a', 'metal')); st.position.set(dx, 1.52, .1); st.rotation.x = .3; POD.add(st);
    const m = L.pmesh(new THREE.SphereGeometry(.05, 12, 10), L.paint(['#e8453c', '#2a2a2a', '#3a7fd8'][(dx * 10 + 2) | 0] ?? '#2a2a2a', 'metal')); m.position.set(dx, 1.72, .16); POD.add(m); }
  for (const sx of [-1, 1]) { const pole = L.pmesh(new THREE.CylinderGeometry(.03, .03, 3, 8), L.paint('#d8d8d8', 'metal')); pole.position.set(sx * 1.6, 1.5, -.4); POD.add(pole);
    const fl = TK.board(256, 160, 1.0, (g, w, h) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h / 3); g.fillStyle = '#3a7fd8'; g.fillRect(0, h / 3, w, h / 3); g.fillStyle = '#e8263a'; g.fillRect(0, h * 2 / 3, w, h / 3); }); fl.position.set(sx * 1.6 + .55, 2.6, -.4); POD.add(fl); } }
// ads on the plaza (they vanish in seg 12)
const ADS = [];
[['¡COMPRA YA!', '#e8263a', -3.6], ['-70%', '#ffd23f', 0], ['¡EL MEJOR!', '#3a7fd8', 3.6]].forEach(([s, c, x], i) => {
  const g = new THREE.Group(); g.position.set(x, 0, -5.2); SD.add(g);
  for (const sx of [-1, 1]) { const p = L.pbox(.12, 3.2, .12, '#4a4a52', 'metal'); p.position.set(sx * 1.2, 1.6, 0); g.add(p); }
  const b = TK.board(512, 320, 3, (gg, w, h) => { gg.fillStyle = c; gg.fillRect(0, 0, w, h); gg.lineWidth = 18; gg.strokeStyle = '#ffffff'; gg.strokeRect(9, 9, w - 18, h - 18); TK.text(gg, s, w / 2, h / 2 + 8, i === 1 ? 150 : 84, i === 1 ? '#2a2a3a' : '#ffffff'); }, { glow: true });
  b.position.y = 3.4; g.add(b); ADS.push(g); });
// kitchen (mamá)
const KR = TK.room({ wall: '#ffe6a8', floor: '#c8b098' }); const KI = KR.G; KR.bed.visible = false; KR.desk.visible = false;
{ const ctr = L.rbox(5, .95, .8, .04, '#ffffff', 'grain'); ctr.position.set(0, .48, -2.4); KI.add(ctr); const top = L.rbox(5.1, .06, .86, .02, '#3fb39b', 'stone'); top.position.set(0, .98, -2.4); KI.add(top);
  const pot = L.pmesh(new THREE.CylinderGeometry(.32, .28, .36, 20), L.paint('#c0362c', 'metal')); pot.position.set(-1.2, 1.19, -2.4); KI.add(pot);
  const tbl = L.rbox(1.8, .08, 1.0, .04, '#c8873a', 'wood'); tbl.position.set(0, .78, .6); KI.add(tbl); for (const sx of [-.8, .8]) for (const sz of [.2, 1.0]) { const l = L.pbox(.07, .78, .07, '#8a5634', 'wood'); l.position.set(sx, .39, sz); KI.add(l); } }
// restaurant (couple dinner): dark red walls, candles, table
const RR = TK.room({ wall: '#7a1a2a', wall2: '#6a1424', floor: '#3a2418' }); const RE = RR.G; RR.bed.visible = false; RR.desk.visible = false;
{ const { g, t } = RR.sky.userData; g.fillStyle = '#0a1030'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#ffe8a0'; for (let i = 0; i < 30; i++) g.fillRect((i * 83) % 256, (i * 47) % 256, 3, 3); t.needsUpdate = true;
  const tb = L.rbox(1.6, .08, .9, .04, '#ffffff', 'grain'); tb.position.set(0, .76, .4); RE.add(tb); const leg = L.pmesh(new THREE.CylinderGeometry(.08, .12, .76, 10), L.paint('#2a2a2a', 'metal')); leg.position.set(0, .38, .4); RE.add(leg);
  for (const dx of [-.15, .15]) { const c = L.pmesh(new THREE.CylinderGeometry(.03, .03, .22, 10), L.paint('#fff4e0', 'grain')); c.position.set(dx, .91, .4); RE.add(c); const fl = new THREE.PointLight('#ffb050', 2.5, 4, 1.6); fl.position.set(dx, 1.1, .5); RE.add(fl); } }
const candles = (t) => { for (const dx of [-.15, .15]) { const [x, y] = TK.toScreen(dx, 1.04, .4); if (x < -50 || x > W + 50) continue; const f = 1 + .15 * Math.sin(t * 19 + dx * 40); ctx.save(); const gr = ctx.createRadialGradient(x, y, 2, x, y, 90); gr.addColorStop(0, 'rgba(255,200,100,.5)'); gr.addColorStop(1, 'rgba(255,160,60,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, 90, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y - 8 * f, 8, 18 * f, 0, 0, 7); ctx.fillStyle = '#ffd060'; ctx.fill(); ctx.restore(); } };
// office (jefe)
const OR = TK.room({ wall: '#cfe0ea', floor: '#8a9aa8' }); const OF = OR.G; OR.bed.visible = false;
{ const desk = L.rbox(2.2, .08, 1.0, .03, '#5a3a22', 'wood'); desk.position.set(.6, .8, -1.2); OF.add(desk); const front = L.pbox(2.2, .8, .06, '#4a2e1a', 'wood'); front.position.set(.6, .4, -.72); OF.add(front);
  const sign = TK.board(512, 128, 1.4, (g, w, h) => { g.fillStyle = '#2a2a3a'; g.fillRect(0, 0, w, h); TK.text(g, 'GERENTE', w / 2, h / 2 + 6, 70, '#ffd23f'); }); sign.position.set(.6, 3.6, -2.88); OF.add(sign);
  const clk = TK.board(256, 256, .8, (g, w, h) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(w / 2, h / 2, 118, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); g.lineWidth = 12; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + 60, h / 2); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 - 20, h / 2 - 80); g.stroke(); }); clk.position.set(-2.6, 3.8, -2.88); OF.add(clk); }
// the Earth in alarm (space)
const SPc = new THREE.Group(); const EARTH = SP.makeEarth(6); SPc.add(EARTH.G);

// ================= ENVS + helpers =================
const ENV = {
  night: { ...CN.env, exposure: 1.1 },
  day: { ...CD.env, exposure: 1.04 },
  room: { ...K.ENV.indoor, hemiI: 1.0, sunI: 1.15, exposure: 1.04, tint: '#fff6ea' },
  dinner: { ...K.ENV.indoor, hemiSky: '#ffc890', hemiI: .8, sunI: .9, sunColor: '#ffc890', exposure: 1.05, tint: '#ffe8d8' },
  office: { ...K.ENV.indoor, hemiSky: '#e8f0ff', hemiI: 1.05, sunI: 1.1, sunColor: '#f4f8ff', exposure: 1.03, tint: '#f4f8ff' },
  space: { skyTop: '#03040c', skyBot: '#0a0f28', stars: true, fog: null, hemiSky: '#9fb8ff', hemiGround: '#101020', hemiI: .55, sunI: 2.4, sunColor: '#fff4e0', sunDir: [-1, .35, .8], exposure: 1.05, tint: '#ffffff' },
};
const shots = []; let lens = {}, fx = () => {};
const S = (a, b, env, set, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; ALL.forEach(c => c.group.visible = false); ADS.forEach(a => { a.visible = true; a.scale.setScalar(1); }); update(t, lt); }, hard: !!o.hard });
const put = (set, ...cs) => cs.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = true; });
const scr = (x, y, z) => TK.toScreen(x, y, z);
const head = (c, x, z, h = 1) => scr(x, (c.o.h ?? (c.o.build === 'kid' ? 1.15 : 1.8)) * .86 * h, z);
const camC = (p, l, f) => E.cam(p, v3(l.x, l.y - (f <= 36 ? .34 : .14), l.z), f);
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
// big wristwatch 23:59:57 → 00:00:00
const clockTxt = (t, t0) => { const sec = 57 + Math.floor((t - t0) * 3.2); return sec >= 60 ? '00:00:00' : `23:59:${sec}`; };
const watch2 = (t, t0, a = 1) => { if (a <= 0 || t < t0) return; const k = backOut(t0, t0 + .25, t); const s = clockTxt(t, t0), mid = s[0] === '0';
  ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2 + 120, 900); ctx.scale(k * .8, k * .8); ctx.rotate(-.05);
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(-110, -250, 220, 500); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.strokeRect(-110, -250, 220, 500);
  E.roundRect(-230, -140, 460, 280, 70); ctx.fillStyle = '#d8d8e0'; ctx.fill(); ctx.lineWidth = 12; ctx.stroke(); E.roundRect(-200, -110, 400, 220, 50); ctx.fillStyle = mid ? '#2a0808' : '#08201a'; ctx.fill();
  ctx.font = '900 96px CapFont, Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = mid ? '#ff3a3a' : '#5aff9a'; ctx.fillText(s, 0, 6);
  if (mid) { ctx.globalAlpha = a * (.5 + .5 * Math.sin(t * 20)); ctx.lineWidth = 16; ctx.strokeStyle = '#ff3a3a'; E.roundRect(-240, -150, 480, 300, 76); ctx.stroke(); } ctx.restore(); };
// falling sales chart / rising divorces chart
const chart = (t, t0, up, col, label) => { if (t < t0) return; const k = backOut(t0, t0 + .25, t), q = easeOut(t0 + .1, t0 + 1.0, t);
  ctx.save(); ctx.translate(W / 2, 560); ctx.scale(k, k); ctx.rotate(up ? -.04 : .04); E.roundRect(-330, -230, 660, 460, 40); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
  ctx.font = '900 64px CapFont, Inter'; ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.fillText(label, 0, -160);
  const pts = [[-260, 0], [-160, -40], [-60, 10], [40, -30]]; const end = up ? [260, -120] : [260, 190]; ctx.lineWidth = 18; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(...pts[0]); for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1] + 40); ctx.lineTo(lerp(40, end[0], q), lerp(10, end[1], q)); ctx.stroke();
  const ex = lerp(40, end[0], q), ey = lerp(10, end[1], q), ang = Math.atan2(end[1] - 10, end[0] - 40); ctx.translate(ex, ey); ctx.rotate(ang); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(40, 0); ctx.lineTo(-10, -32); ctx.lineTo(-10, 32); ctx.closePath(); ctx.fill(); ctx.restore(); };
const brokenHeart = (x, y, s, k, t) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * k * 40, k * 20); ctx.rotate(sd * k * .35);
  ctx.beginPath(); ctx.moveTo(0, 90); ctx.bezierCurveTo(sd * -130, -10, sd * -70, -110, 0, -50); ctx.lineTo(sd * 15, -20); ctx.lineTo(sd * -12, 10); ctx.lineTo(sd * 10, 40); ctx.closePath(); ctx.fillStyle = '#ff3a5a'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); } ctx.restore(); };
const dominos = (t, ts) => { ctx.save(); ts.forEach((t0, i) => { const x = W / 2 - 260 + i * 260, y = 620; const k = easeIn(t0, t0 + .35, t); ctx.save(); ctx.translate(x + 90, y + 160); ctx.rotate(k * 1.35); ctx.translate(-90, -160);
  E.roundRect(-0, -160, 180, 320, 24); ctx.fillStyle = '#f4ecdc'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#7a4a2a'; ctx.beginPath(); ctx.moveTo(10, -60); ctx.lineTo(90, -130); ctx.lineTo(170, -60); ctx.closePath(); ctx.fill(); for (let c = 0; c < 4; c++) ctx.fillRect(28 + c * 38, -50, 20, 130); ctx.fillRect(10, 86, 160, 20);
  ctx.font = '900 40px CapFont, Inter'; ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.fillText(`GOB. ${i + 1}`, 90, 145); ctx.restore(); }); ctx.restore(); };

// ===================== SHOTS =====================
// 0 — hook: "A las doce en punto…" YO checks his watch in the colonial town at night; title on screen 0–2 s
const tDoc = T(0, 'doce'), tPun = T(0, 'punto,'), tNad = T(0, 'NADIE'), tMen = T(0, 'mentir.');
S(0, tNad - .12, 'night', 'SN', (t) => { put(SN, YO); YO.set(.3, 0, 3.6); YO.draw({ face: 'suspicious', facing: -1, look: [-.3, .5], t, armL: [100, -120] });
  camC(v3(-.4, 1.55, 6.6), v3(.25, 1.45, 3.6), 36); lens = { focus: 3.1, blur: 9 };
  fx = (t) => { TK.title(t, ['NADIE puede', 'MENTIR 😳'], 2.0, ['#ffffff', '#ff3a3a'], 260, 118); watch2(t, 0, 1); }; }, { hard: true });
S(tNad - .12, CUT(1), 'night', 'SN', (t) => { put(SN, YO, ...EXTRAS); YO.set(.3, 0, 3.6); YO.draw({ face: 'shock', facing: 1, t, sticker: 'exclaim' });
  EXTRAS.forEach((c, i) => { c.set(-4 + i * 3.2, 0, -3.6 + (i % 2) * .6); c.draw({ face: ['shock', 'scared', 'shock'][i], facing: i % 2 ? -1 : 1, t, armL: [150, -20], armR: [-150, 20] }); });
  camC(v3(-2.2, 3.2, 11.5), v3(0, 1.4, 0), 44); lens = { focus: 8.5, blur: 3 };
  fx = (t) => {  F.pill('NADIE', W / 2, 400, 120, '#e8263a', tNad, t, '#fff', -.06); F.pill('PUEDE MENTIR', W / 2, 560, 76, '#2a2a3a', T(0, 'puede'), t, '#fff', .04);
    if (t > tMen) { H.noSign(W / 2, 760, 120, backOut(tMen, tMen + .2, t)); } }; });
// 1 — "Tu mamá prueba tu comida y dice:" kitchen; YO brings the plate, mamá tastes
const tPru = T(1, 'prueba');
S(CUT(1), tPru + .2, 'room', 'KI', (t) => { put(KI, YO, MAMA); YO.set(.5, 0, 1.6); MAMA.set(-.45, 0, 1.4); YO.draw({ face: 'grin', facing: -1, t, extra: plate, armL: [90, -60], sticker: 'sparkle' }); MAMA.draw({ face: 'smile', facing: 1, t, extra: spoon });
  camC(v3(.05, 1.5, 7.4), v3(.05, 1.3, 1.5), 40); lens = { focus: 5.9, blur: 4 }; fx = (t) => F.pill('TU MAMÁ', W / 2, 400, 90, '#ff7a5a', SEG(1), t, '#fff', -.05); });
S(tPru + .2, CUT(2), 'room', 'KI', (t) => { put(KI, MAMA); MAMA.set(-.55, 0, 1.4); const k = ss(T(1, 'dice:') - .2, T(1, 'dice:'), t); MAMA.draw({ face: k > .5 ? 'puffed' : 'think', facing: 1, look: [.3, .3], t, extra: spoon, headTilt: -k * 8 });
  camC(v3(-.1, 1.45, 3.9), v3(-.55, 1.5, 1.4), 34); lens = { focus: 2.5, blur: 10 }; });
// 2 — "«Está HORRIBLE, mijo»."
const tHor = T(2, 'HORRIBLE,'), tMij = T(2, 'mijo».');
S(CUT(2), tMij - .05, 'room', 'KI', (t) => { put(KI, MAMA); MAMA.set(-.55, 0, 1.4); MAMA.draw({ face: 'pain', facing: 1, t, extra: spoon, sticker: 'steam', stickerK: ss(tHor, tHor + .2, t) * 1.3, mouthOpen: talk(t, SEG(2), tMij + .3), headTilt: -6 });
  camC(v3(.2, 1.5, 3.7), v3(-.5, 1.52, 1.4), 32); lens = { focus: 2.4, blur: 11 };
  fx = (t) => { const [x, y] = head(MAMA, -.55, 1.4); X.speech('¡Está HORRIBLE,\nmijo!', Math.min(Math.max(x + 160, 330), W - 330), y - 330, 70, SEG(2) - .05, t, { tail: -1 }); TK.stamp('HORRIBLE', W / 2, 1520, 110, tHor, t, -.08); }; });
S(tMij - .05, CUT(3), 'room', 'KI', (t) => { put(KI, YO); YO.set(.75, 0, 1.6); YO.draw({ face: 'crying', facing: -1, t, extra: plate, armL: [90, -60], headTilt: -8 });
  camC(v3(1.3, 1.5, 4.0), v3(.75, 1.5, 1.6), 34); lens = { focus: 2.5, blur: 10 }; fx = (t) => E.speedLines(t, .12, 'radial'); });
// 3 — "«¿Me veo gorda?»" restaurant, she shows the dress
S(CUT(3), CUT(4), 'dinner', 'RE', (t) => { put(RE, ELLA, EL); ELLA.set(-.55, 0, .9); EL.set(.6, 0, .6); ELLA.draw({ face: 'smile', facing: 1, t, armL: [150, -60], armR: [-150, 60], headTilt: 8, mouthOpen: talk(t, SEG(3), SEG(3) + .7) }); EL.draw({ face: 'neutral', facing: -1, t, extra: glass });
  camC(v3(0, 1.5, 6.6), v3(0, 1.3, .7), 40); lens = { focus: 5.9, blur: 4 };
  fx = (t) => { candles(t); const [x, y] = head(ELLA, -.55, .9); X.speech('¿Me veo\ngorda?', Math.max(x + 120, 300), y - 300, 76, SEG(3) - .05, t, { tail: -1, bg: '#fff0f6' }); }; });
// 4 — "Y él contesta… SIN PODER EVITARLO." he holds his mouth; then it bursts out → glass breaks
const tSin = T(4, 'SIN'), tEvi = T(4, 'EVITARLO.');
S(CUT(4), tSin - .1, 'dinner', 'RE', (t) => { put(RE, EL); EL.set(.85, 0, .6); EL.draw({ face: 'strain', facing: -1, t, armL: [150, -150], extra: (g, J) => { glass(g, J); mouthCover(g, J); }, sticker: 'sweat', stickerK: 1.3, headTilt: Math.sin(t * 24) * 3 });
  camC(v3(1.4, 1.55, 3.3), v3(.85, 1.55, .6), 32); lens = { focus: 2.8, blur: 11 }; fx = (t) => candles(t); });
S(tSin - .1, CUT(5), 'dinner', 'RE', (t) => { put(RE, ELLA, EL); ELLA.set(-.5, 0, .9); EL.set(.55, 0, .6); const k = t > tEvi;
  EL.draw({ face: 'scream', facing: -1, t, armL: [160, 40], armR: [-160, -40], lean: -6 }); ELLA.draw({ face: k ? 'furious' : 'shock', facing: 1, t, sticker: k ? 'vein' : null, stickerK: 1.3 });
  camC(v3(.1, 1.6, 6.2), v3(.03, 1.35, .7), 40); lens = { focus: 5.5, blur: 4 };
  fx = (t) => { candles(t); const [x, y] = scr(.1, 1.0, .4); X.shards(t, tEvi - .05, x, y, { n: 22, speed: 700 }); E.flash(.55 * (1 - ss(tEvi, tEvi + .25, t)) * (t > tEvi ? 1 : 0)); TK.stamp('¡CRASH!', W / 2, 420, 120, tEvi, t, -.1); }; });
// 5 — "Los políticos abren la boca y confiesan TODO." podium in the plaza
const tBoc = T(5, 'boca'), tCon = T(5, 'confiesan'), tTod = T(5, 'TODO.');
S(CUT(5), tCon - .1, 'day', 'SD', (t) => { put(SD, POL); POL.set(0, .6, 1.4); POL.draw({ face: 'worried', facing: 1, look: [0, .2], t, armL: [70, -40], armR: [-70, 40], sticker: 'sweat', stickerK: 1.4 });
  camC(v3(-1.0, 2.2, 7.4), v3(0, 1.9, 1.6), 40); lens = { focus: 5.5, blur: 4 }; fx = (t) => F.pill('LOS POLÍTICOS', W / 2, 400, 84, '#2a3a6a', SEG(5), t, '#fff', -.05); });
S(tCon - .1, CUT(6), 'day', 'SD', (t) => { put(SD, POL); POL.set(0, .6, 1.4); POL.draw({ face: 'scream', facing: 1, t, armL: [160, 30], armR: [-160, -30], mouthOpen: 1, sticker: 'sweat', stickerK: 1.5 });
  camC(v3(.4, 2.2, 4.6), v3(0, 2.2, 1.4), 34); lens = { focus: 3.2, blur: 10 };
  fx = (t) => { const [x, y] = head(POL, 0, 1.4); X.speech('¡LO CONFIESO\nTODO!', W / 2, y - 330, 76, tCon, t, { tail: x < W / 2 ? -1 : 1, bg: '#fff8d0' }); TK.stamp('TODO', W / 2, 1520, 130, tTod, t, -.08); E.flash(.4 * (1 - ss(tTod, tTod + .2, t)) * (t > tTod ? 1 : 0)); }; });
// 6 — "En una hora caen tres gobiernos." three government dominoes fall
const tHora = T(6, 'hora'), tCae = T(6, 'caen'), tTre = T(6, 'tres'), tGob = T(6, 'gobiernos.');
S(CUT(6), CUT(7), 'day', 'SD', (t) => { put(SD, POL, ...EXTRAS); POL.set(-.3, 0, 3.2); const k = t - CUT(6); POL.set(-.3 - k * 2.2, 0, 3.4); POL.draw(Object.assign(E.runPose(t, 1), { face: 'terror', facing: -1, t, sticker: 'sweat' }));
  EXTRAS.forEach((c, i) => { c.set(-2 + i * 2.2, 0, -2.6); c.draw({ face: ['furious', 'angry', 'furious'][i], facing: -1, t, armL: [160 - Math.sin(t * 9 + i) * 20, -20], armR: [-40, 0] }); });
  camC(v3(-.6, 2.6, 10.5), v3(-.8, 1.3, 1.6), 44); lens = { focus: 8.5, blur: 3 };
  fx = (t) => { Q.stopwatch(W / 2, 300, 110, '1 h', ss(tHora - .1, CUT(7), t), tHora - .1, t, '#e8263a'); dominos(t, [tCae + .05, tTre, tGob + .1]); }; });
// 7 — "«¿Por qué llegas tarde?»" the office; the boss
S(CUT(7), CUT(8), 'office', 'OF', (t) => { put(OF, JEFE, YO); JEFE.set(.55, 0, -.2); YO.set(-.55, 0, 1.3); JEFE.draw({ face: 'stern', facing: -1, t, armL: [40, 60], armR: [-40, -60], sticker: 'vein', stickerK: 1.2, mouthOpen: talk(t, SEG(7), SEG(7) + .7) }); YO.draw({ face: 'worried', facing: 1, t, extra: phoneH, armL: [60, -40] });
  camC(v3(0, 1.6, 7.0), v3(0, 1.4, .6), 40); lens = { focus: 6.2, blur: 4 };
  fx = (t) => { const [x, y] = head(JEFE, .55, -.2); X.speech('¿Por qué\nllegas tarde?', Math.min(x, W - 320), y - 300, 72, SEG(7) - .05, t, { tail: 1 }); }; });
// 8 — "«Porque estaba viendo Shorts en el baño»."
const tSho = T(8, 'Shorts'), tBan = T(8, 'baño».');
S(CUT(8), CUT(9), 'office', 'OF', (t) => { put(OF, YO); YO.set(-.8, 0, 1.4); YO.draw({ face: 'cheeky', facing: 1, look: [.5, 0], t, extra: phoneH, armL: [80, -60], mouthOpen: talk(t, SEG(8), tBan + .3), headTilt: 6 });
  camC(v3(-.2, 1.45, 4.3), v3(-.8, 1.45, 1.4), 34); lens = { focus: 2.9, blur: 10 };
  fx = (t) => { const [x, y] = head(YO, -.8, 1.4); X.speech('Estaba viendo\nShorts en el baño', W / 2 + 40, y - 320, 62, SEG(8) - .05, t, { tail: -1 }); F.pill('🚽', W - 170, 700, 110, '#3a9ad8', tBan, t, '#fff', .1); }; });
// 9 — "DESPEDIDO."
const tDes = SEG(9);
S(CUT(9), CUT(10), 'office', 'OF', (t) => { put(OF, JEFE, YO); JEFE.set(.55, 0, -.2); YO.set(-.55, 0, 1.3); JEFE.draw({ face: 'furious', facing: -1, t, armL: [80, 0], armR: [-110, -10], sticker: 'steam', stickerK: 1.4 }); YO.draw({ face: 'crying', facing: 1, t, extra: phoneH });
  camC(v3(-.3, 1.7, 7.4), v3(0, 1.3, .6), 42); lens = { focus: 5.8, blur: 4 };
  fx = (t) => { TK.stamp('DESPEDIDO', W / 2, 460, 130, tDes, t, -.12, '#e8263a'); E.flash(.5 * (1 - ss(tDes, tDes + .25, t)) * (t > tDes ? 1 : 0)); }; });
// 10 — "Las ventas se desploman," the Earth in alarm, sales chart crashes
const tVen = T(10, 'ventas'), tDesp = T(10, 'desploman,');
S(CUT(10), CUT(11), 'space', 'SPc', (t) => { EARTH.G.rotation.y = t * .3; EARTH.lights(.3); E.cam(v3(-2, 2, 22), v3(0, -1.5, 0), 40); lens = {};
  fx = (t) => { F.alarm(t, .7); chart(t, tVen - .1, false, '#e8263a', 'VENTAS'); }; });
// 11 — "los divorcios se disparan…"
const tDiv = T(11, 'divorcios'), tDis = T(11, 'disparan…');
S(CUT(11), CUT(12), 'space', 'SPc', (t) => { EARTH.G.rotation.y = t * .3 + 1.2; EARTH.lights(.3); E.cam(v3(2, -1, 22), v3(0, -1.5, 0), 40); lens = {};
  fx = (t) => { F.alarm(t, .7); chart(t, tDiv - .1, true, '#ff3a8a', 'DIVORCIOS'); if (t > tDis) brokenHeart(W / 2 + 230, 340, .9, easeOut(tDis, tDis + .4, t), t); }; });
// 12 — "y la publicidad DESAPARECE." the plaza ads vanish one after another
const tPub = T(12, 'publicidad'), tDsp = T(12, 'DESAPARECE.');
S(CUT(12), CUT(13), 'day', 'SD', (t) => { put(SD, EXTRAS[0], EXTRAS[1]); EXTRAS[0].set(-1.1, 0, 1.6); EXTRAS[1].set(1.2, 0, 1.4); EXTRAS[0].draw({ face: 'shock', facing: -1, look: [0, -.5], t }); EXTRAS[1].draw({ face: 'awe', facing: 1, look: [0, -.5], t });
  ADS.forEach((a, i) => { const t0 = tDsp - .05 + i * .12; const k = easeIn(t0, t0 + .18, t); a.scale.setScalar(Math.max(.001, 1 - k)); a.visible = k < 1; });
  camC(v3(0, 2.0, 9.5), v3(0, 2.6, -3), 44); lens = { focus: 12, blur: 2 };
  fx = (t) => { ADS.forEach((a, i) => { const t0 = tDsp - .05 + i * .12; const [x, y] = scr(a.position.x, 3.4, a.position.z); IF.snap(x, y, t, t0 + .15, 1.2); }); F.pill('PUBLICIDAD', W / 2, 1500, 80, '#ffd23f', tPub, t, INK, -.04); }; });
// 13 — "Y tú…" YO turns to the camera
S(CUT(13), CUT(14), 'night', 'SN', (t) => { put(SN, YO); YO.set(.2, 0, 3.6); YO.draw({ face: 'suspicious', facing: 1, look: [0, 0], t, armL: [130, -110] });
  camC(v3(.15, 1.55, 5.9), v3(.2, 1.55, 3.6), 32); lens = { focus: 2.3, blur: 11 }; fx = (t) => F.pill('¿Y TÚ?', W / 2, 400, 120, '#7a3ad8', SEG(13), t, '#fff', -.05); });
// 14 — "¿sobrevivirías veinticuatro HORAS diciendo la verdad?"
const tVei = T(14, 'veinticuatro'), tVer = T(14, 'verdad?');
S(CUT(14), CUT(15), 'night', 'SN', (t) => { put(SN, YO); YO.set(.2, 0, 3.6); YO.draw({ face: 'think', facing: 1, look: [.2, -.4], t, armL: [150, -160], sticker: 'sweat' });
  camC(v3(.2, 1.4, 8.0), v3(.2, 1.3, 3.6), 42); lens = { focus: 3.7, blur: 8 };
  fx = (t) => { Q.stopwatch(W / 2, 470, 150, '24 h', ss(tVei - .1, CUT(15) + .6, t), tVei - .1, t, '#e8263a'); F.pill('¿DICIENDO LA VERDAD?', W / 2, 760, 64, '#3fb39b', tVer - .25, t); }; });
// 15 — "Comenta."
S(CUT(15), END, 'night', 'SN', (t) => { put(SN, YO, ...EXTRAS); YO.set(.2, 0, 3.6); YO.draw({ face: 'happy', facing: 1, t, armL: [160, 20] });
  EXTRAS.forEach((c, i) => { c.set(-3 + i * 3, 0, -2.8); c.draw({ face: 'smile', facing: i ? -1 : 1, t }); });
  camC(v3(0, 1.6, 8.5), v3(.1, 1.25, 2.5), 42); lens = { focus: 6.0, blur: 5 };
  fx = (t) => { H.commentCTA('¡COMENTA!', SEG(15), t, 560); TK.blackout(ss(END - .35, END, t)); }; }, { hard: true });

E.run({
  duration: END, sets: { SN, SD, KI, RE, OF, SPc }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 40); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.3); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: true }, xfade: 3 / 30,
});
