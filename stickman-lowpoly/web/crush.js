// ¿QUÉ PASARÍA SI TU CRUSH PUDIERA LEER TU MENTE POR 24 HORAS? — guion del usuario (canal curiosidades),
// cartoon 3D, cámara/cortes/grado RicksClips medidos (ricksMove + L.RICKS), 60 fps, narrador Jorge, ~35 s.
// Barrio europeo de día (8:00), cafetería del colegio (12:00, el jugo), pánico, y la misma calle de noche (11:59): «Yo también».
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as Q from './quekit.js';
import * as X from './twistkit.js';
import * as H from './histkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, clamp, ctx, W } = E;
await L.loadFont();
L.cine(L.RICKS);
const { T, CUT, SEG, END, WD } = await K.timing('crush');

// ================= CHARACTERS =================
const ANA = new Toon({ shirt: '#ff6a9a', pants: '#3a4a8a', hair: { color: '#5a2a14', style: 'bun' }, seed: 31, h: 1.68 });
const LEO = new Toon({ shirt: '#2a9ad8', pants: '#2a2a3a', collar: '#ffffff', hair: { color: '#2a1a10', style: 'side' }, seed: 37, h: 1.8 });
const EXTRAS = [
  new Toon({ shirt: '#ffc23a', pants: '#4a3a2a', hair: { color: '#e0a040', style: 'bowl' }, seed: 41 }),
  new Toon({ shirt: '#7a3ad8', pants: '#2a2a3a', hair: { color: '#1a1010', style: 'bun' }, seed: 43, h: 1.7 }),
];
const ALL = [ANA, LEO, ...EXTRAS];
const juice = (k = 0) => (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y - 20); g.rotate(-.2 - k * .6); g.fillStyle = '#ff9a2a'; g.fillRect(-26, -46, 52, 80); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(-26, -46, 52, 80);
  g.fillStyle = '#ffffff'; g.fillRect(-18, -20, 36, 26); g.fillStyle = '#ff5a3a'; g.beginPath(); g.arc(0, -7, 9, 0, 7); g.fill(); g.lineWidth = 6; g.beginPath(); g.moveTo(10, -46); g.lineTo(22, -92); g.strokeStyle = '#ffffff'; g.stroke(); g.restore(); };
const books = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x - 10, y - 30); for (let i = 0; i < 3; i++) { g.fillStyle = ['#e8453c', '#3a7fd8', '#ffd23f'][i]; g.fillRect(-50, -i * 22, 100, 20); g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(-50, -i * 22, 100, 20); } g.restore(); };

// ================= SETS =================
const CD = TK.city({ kind: 'europea', seed: 7 }); const ST = CD.G;            // day street
const CN = TK.city({ kind: 'europea', seed: 7, lit: true }); const SN = CN.G;  // the same street at night
const STARS = []; { const tex = TK.canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }).t;
  for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, fog: false })); s.scale.set(.5, .5, 1); SN.add(s); STARS.push(s); } }
// cafeteria
const CF = TK.room({ wall: '#ffe08a', wall2: '#ffd070', floor: '#d8c8b0', lampI: 9 }); const CA = CF.G; CF.bed.visible = false; CF.desk.visible = false; CF.win.position.x = 2.6;
{ const { g, t } = CF.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#2f80e8'); gr.addColorStop(1, '#d8f0ff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t.needsUpdate = true; }
const ctable = (x, z) => { const tb = new THREE.Group(); tb.position.set(x, 0, z); CA.add(tb); const top = L.rbox(2.4, .08, 1.0, .04, '#f4f4f4', 'grain'); top.position.y = .78; tb.add(top);
  for (const sx of [-1, 1]) { const l = L.pbox(.08, .78, .8, '#c0362c', 'metal'); l.position.set(sx * 1.05, .39, 0); tb.add(l); }
  const tray = L.rbox(.5, .04, .36, .02, '#3fb39b', 'grain'); tray.position.set(-.5, .84, 0); tb.add(tray); return tb; };
ctable(0, .2); ctable(-3, -1.4); ctable(3, -1.4);
{ const counter = L.rbox(4, 1.05, .8, .05, '#c0362c', 'metal'); counter.position.set(-1.2, .52, -2.5); CA.add(counter);
  const menu = TK.board(512, 256, 2.4, (g, w, h) => { g.fillStyle = '#2a2a3a'; g.fillRect(0, 0, w, h); TK.text(g, 'CAFETERÍA', w / 2, 60, 56, '#ffd23f'); TK.text(g, 'JUGO .......... $1', w / 2, 140, 40, '#ffffff'); TK.text(g, 'SÁNDWICH ..... $2', w / 2, 200, 40, '#ffffff'); }, { glow: true });
  menu.position.set(-1.2, 3.4, -2.86); CA.add(menu); }

// ================= ENVS + helpers =================
const ENV = {
  day: { ...CD.env, exposure: 1.05 },
  night: { ...CN.env, exposure: 1.1 },
  room: { ...K.ENV.indoor, hemiI: 1.0, sunI: 1.15, exposure: 1.03, tint: '#fff6ea' },
};
const shots = []; let lens = {}, fx = () => {};
const S = (a, b, env, set, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; ALL.forEach(c => c.group.visible = false); update(t, lt); }, hard: !!o.hard });
const put = (set, ...cs) => cs.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = true; });
const scr = (x, y, z) => TK.toScreen(x, y, z);
const head = (c, x, z, h = 1) => scr(x, (c.o.h ?? 1.8) * .86 * h, z);
// LEO's ears "listening": yellow rings around his head
const listen = (t, x, z, a = 1) => { const [hx, hy] = head(LEO, x, z); Q.soundRings(hx, hy, t, a, { r: 200, col: '#ffd23f' }); };
const hearts = (t, x, y, a = 1, n = 6) => { ctx.save(); for (let i = 0; i < n; i++) { const q = (t * .6 + i / n) % 1; ctx.globalAlpha = a * (1 - q); const px = x + Math.sin(i * 2.3 + t * 2) * 90, py = y - q * 260, s = 26 + i % 3 * 10;
  ctx.fillStyle = '#ff3a6a'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(px, py + s * .9); ctx.bezierCurveTo(px - s * 1.4, py - s * .2, px - s * .6, py - s * 1.2, px, py - s * .4); ctx.bezierCurveTo(px + s * .6, py - s * 1.2, px + s * 1.4, py - s * .2, px, py + s * .9); ctx.fill(); ctx.stroke(); } ctx.restore(); };
const camC = (p, l, f) => E.cam(p, v3(l.x, l.y - (f <= 36 ? .34 : .14), l.z), f);
const clockCard = (s, t0, t, bg) => Q.timeCard(s, t0, t, { y: 380, bg });

// ===================== SHOTS =====================
// 0 — hook: Ana sighs at Leo across the street; Leo's head starts to "listen"
const tLee = T(0, 'leer'), tVei = T(0, 'veinticuatro');
S(0, tLee - .1, 'day', 'ST', (t) => { put(ST, ANA, LEO); ANA.set(-.6, 0, 3.6); LEO.set(1.6, 0, -3.4); ANA.draw({ face: 'love', facing: 1, look: [.6, -.1], t, armL: [130, -110], armR: [-20, -10], headTilt: 8, sticker: 'hearts' });
  LEO.draw({ face: 'neutral', facing: -1, t, extra: books }); camC(v3(-1.6, 1.5, 7.6), v3(.4, 1.3, 0), 42); lens = { focus: 4.3, blur: 5 };
  fx = (t) => { const [x, y] = head(ANA, -.6, 3.6); hearts(t, x, y - 80, .9, 5); F.pill('TU CRUSH', W / 2, 400, 90, '#ff3a6a', T(0, 'crush'), t); }; });
S(tLee - .1, CUT(1), 'day', 'ST', (t) => { put(ST, LEO); LEO.set(1.6, 0, -3.4); LEO.draw({ face: 'suspicious', facing: -1, look: [-.6, 0], t, extra: books, headTilt: -6 });
  camC(v3(.9, 1.6, -.6), v3(1.6, 1.55, -3.4), 36); lens = { focus: 2.9, blur: 9 };
  fx = (t) => { listen(t, 1.6, -3.4, ss(tLee, tLee + .3, t)); F.pill('LEE TU MENTE', W / 2, 400, 80, '#7a3ad8', tLee, t); F.pill('24 HORAS', W / 2 + 120, 560, 90, '#ffd23f', tVei, t, INK, -.06); }; });
// 1 — "Tu crush puede escuchar TODO lo que piensas…"
const tTod = T(1, 'todo');
S(CUT(1), CUT(2), 'day', 'ST', (t) => { put(ST, LEO); LEO.set(1.6, 0, -3.4); LEO.draw({ face: t > tTod ? 'shock' : 'think', facing: -1, look: [-.4, -.2], t, extra: books });
  camC(v3(2.2, 1.5, -1.4), v3(1.6, 1.6, -3.4), 34); lens = { focus: 2.1, blur: 10 };
  fx = (t) => { listen(t, 1.6, -3.4, 1); E.speedLines(t, .15, 'radial'); TK.stamp('TODO', W / 2, 420, 140, tTod, t, -.1, '#e8453c'); }; });
// 2 — "durante veinticuatro horas." — a 24 h clock
S(CUT(2), CUT(3), 'day', 'ST', (t) => { put(ST, LEO, ANA); ANA.set(-.6, 0, 3.6); LEO.set(1.6, 0, -3.4); ANA.draw({ face: 'content', facing: 1, t, headTilt: 6 }); LEO.draw({ face: 'neutral', facing: -1, t, extra: books });
  camC(v3(-4, 6, 13), v3(.4, 1, 0), 40); lens = { focus: 13, blur: 2 };
  fx = (t) => { Q.stopwatch(W / 2, 520, 160, '24 h', ss(CUT(2), CUT(3) + 1, t), CUT(2) + .05, t, '#ff3a6a'); }; });
// 3 — "Y tú no lo sabes." Ana, clueless, eating a lollipop
S(CUT(3), CUT(4), 'day', 'ST', (t) => { put(ST, ANA); ANA.set(-.6, 0, 3.6); ANA.draw({ face: 'blissful', facing: 1, t, armL: [150, -150], headTilt: Math.sin(t * 3) * 6,
    extra: (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.lineWidth = 7; g.strokeStyle = '#ffffff'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y - 60); g.stroke(); g.fillStyle = '#ff3a6a'; g.beginPath(); g.arc(x + 6, y - 80, 26, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.restore(); } });
  camC(v3(-.1, 1.4, 6.4), v3(-.6, 1.35, 3.6), 36); lens = { focus: 2.8, blur: 9 }; fx = (t) => TK.stamp('NO LO SABES', W / 2, 420, 100, T(3, 'sabes'), t, -.08); });
// 4 — "Ocho de la mañana." morning street, Leo walking toward her
S(CUT(4), CUT(5), 'day', 'ST', (t) => { put(ST, LEO, ...EXTRAS); const k = t - CUT(4); LEO.set(1.9 - k * 1.1, 0, 3.4); LEO.draw(Object.assign(E.walkPose(t, 1.1, .9), { face: 'smile', facing: -1, extra: books }));
  EXTRAS[0].set(-3 + k, 0, -3.8); EXTRAS[0].draw(Object.assign(E.walkPose(t + .3, 1, .9), { face: 'neutral', facing: 1 })); EXTRAS[1].set(7 - k, 0, -4.2); EXTRAS[1].draw(Object.assign(E.walkPose(t + .6, 1, .9), { face: 'smile', facing: -1 }));
  camC(v3(-.6, 1.6, 8.4), v3(1.0, 1.4, 2.6), 42); lens = { focus: 5.6, blur: 3 }; fx = (t) => clockCard('8:00 AM', CUT(4) + .05, t, '#ff8a2a'); });
// 5 — "Lo ves y piensas: «qué lindo se ve hoy»…"
const tPie5 = T(5, 'piensas'), tQue5 = T(5, 'qué');
S(CUT(5), tQue5 - .1, 'day', 'ST', (t) => { put(ST, ANA); ANA.set(-.6, 0, 3.6); ANA.draw({ face: 'love', facing: 1, look: [.8, 0], t, armL: [120, -120], armR: [-30, 20], headTilt: 10 });
  camC(v3(.2, 1.4, 6.2), v3(-.5, 1.4, 3.6), 36); lens = { focus: 2.7, blur: 9 }; fx = (t) => { const [x, y] = head(ANA, -.6, 3.6); hearts(t, x, y - 60, .8, 4); }; });
S(tQue5 - .1, CUT(6), 'day', 'ST', (t) => { put(ST, ANA, LEO); ANA.set(-.3, 0, 3.6); LEO.set(1.0, 0, 3.3); ANA.draw({ face: 'love', facing: 1, look: [.8, 0], t, headTilt: 10, armL: [120, -120] }); LEO.draw({ face: 'neutral', facing: -1, t, extra: books });
  camC(v3(.35, 1.5, 9.2), v3(.35, 1.35, 3.4), 40); lens = { focus: 5.8, blur: 4 };
  fx = (t) => { const [x, y] = head(ANA, -.3, 3.6); Q.thinkText('¡Qué lindo\nse ve hoy!', x + 60, y - 330, 68, tQue5, t, { from: [x, y - 90], loud: true }); listen(t, 1.0, 3.3, ss(tQue5, tQue5 + .3, t)); }; });
// 6 — "y te sonríe." / 7 — "Raro."
S(CUT(6), CUT(7), 'day', 'ST', (t) => { put(ST, LEO); LEO.set(1.3, 0, 3.3); LEO.draw({ face: 'smile', facing: -1, look: [-.5, 0], t, extra: books, sticker: 'sparkle' });
  camC(v3(.6, 1.5, 6), v3(1.3, 1.55, 3.3), 34); lens = { focus: 2.8, blur: 9 }; });
S(CUT(7), CUT(8), 'day', 'ST', (t) => { put(ST, ANA); ANA.set(-.6, 0, 3.6); ANA.draw({ face: 'suspicious', facing: 1, look: [.6, 0], t, armL: [140, -150] });
  camC(v3(-1.2, 1.3, 5.8), v3(-.6, 1.62, 3.6), 32); lens = { focus: 2.3, blur: 10 }; fx = (t) => F.pill('¿RARO?', W / 2 + 120, 440, 110, '#7a3ad8', SEG(7), t, '#fff', .06); });
// 8 — "Al mediodía piensas: «ojalá me invite a salir»…" (cafeteria)
const tOja = T(8, 'ojalá');
S(CUT(8), tOja - .1, 'room', 'CA', (t) => { put(CA, ANA, LEO, ...EXTRAS); ANA.set(-1.4, 0, 1.0); LEO.set(1.2, 0, -.6); EXTRAS[0].set(-3.4, 0, -.8); EXTRAS[1].set(3.4, 0, -.7);
  ANA.draw({ face: 'content', facing: 1, look: [.6, 0], t }); LEO.draw({ face: 'neutral', facing: -1, t, armL: [120, -100], extra: juice(0) }); EXTRAS[0].draw({ face: 'happy', facing: 1, t }); EXTRAS[1].draw({ face: 'grin', facing: -1, t });
  camC(v3(-.2, 2.2, 6.6), v3(0, 1.1, 0), 42); lens = { focus: 6.6, blur: 3 }; fx = (t) => clockCard('12:00 PM', CUT(8) + .05, t, '#3a9ad8'); });
S(tOja - .1, CUT(9), 'room', 'CA', (t) => { put(CA, ANA, LEO); ANA.set(-.35, 0, 1.0); LEO.set(.75, 0, -.4); ANA.draw({ face: 'blissful', facing: 1, look: [.6, 0], t, headTilt: 8 }); LEO.draw({ face: 'neutral', facing: -1, t, armL: [120, -100], extra: juice(0) });
  camC(v3(.1, 1.5, 6.0), v3(.2, 1.3, .3), 40); lens = { focus: 5.4, blur: 4 };
  fx = (t) => { const [x, y] = head(ANA, -.35, 1.0); Q.thinkText('Ojalá me\ninvite a salir…', x + 140, y - 330, 64, tOja, t, { from: [x, y - 90], loud: true }); listen(t, .75, -.4, ss(tOja, tOja + .3, t)); }; });
// 9 — "y se atraganta con el jugo."
const tAtr = T(9, 'atraganta');
S(CUT(9), CUT(10), 'room', 'CA', (t) => { put(CA, LEO); const k = ss(tAtr - .05, tAtr + .2, t); LEO.set(1.2, 0, -.4);
  LEO.draw({ face: k > .5 ? 'puffed' : 'neutral', facing: -1, t, armL: [120, -100], extra: juice(k), lean: -k * 10, sticker: k > .5 ? 'sweat' : null, headTilt: k * Math.sin(t * 30) * 5 });
  camC(v3(.4, 1.6, 2.4), v3(1.2, 1.55, -.4), 34); lens = { focus: 2.9, blur: 9 };
  fx = (t) => { if (t > tAtr + .15) { const [x, y] = head(LEO, 1.2, -.4, .93); ctx.save(); for (let i = 0; i < 26; i++) { const q = ((t - tAtr) * 1.6 + i / 26) % 1; ctx.globalAlpha = 1 - q; ctx.fillStyle = i % 3 ? '#ffa030' : '#ffd070'; ctx.beginPath(); ctx.arc(x - 60 - q * (260 + (i % 5) * 50), y + 40 + Math.sin(i * 1.7) * 90 * q + q * q * 120, 10 + i % 4 * 4, 0, 7); ctx.fill(); } ctx.restore(); }
    F.pill('¡COF COF!', W / 2, 420, 100, '#ff8a2a', tAtr + .1, t, '#fff', -.05); }; });
// 10 — "Y ahí lo descubres: ¡te está escuchando!"
const tDes = T(10, 'descubres'), tEsc = T(10, 'escuchando');
S(CUT(10), tEsc - .45, 'room', 'CA', (t) => { put(CA, ANA); ANA.set(-1.0, 0, 1.0); ANA.draw({ face: 'shock', facing: 1, look: [.5, 0], t, sticker: 'exclaim', stickerK: ss(tDes, tDes + .15, t) * 1.3 });
  camC(v3(-1.6, 1.35, 3.6), v3(-1.0, 1.35, 1.0), 34); lens = { focus: 2.7, blur: 9 }; fx = (t) => E.flash(.6 * (1 - ss(tDes, tDes + .25, t)) * (t > tDes ? 1 : 0)); });
S(tEsc - .45, CUT(11), 'room', 'CA', (t) => { put(CA, LEO); LEO.set(1.2, 0, -.4); LEO.draw({ face: 'cheeky', facing: -1, look: [-.6, 0], t });
  camC(v3(.5, 1.6, 2.2), v3(1.2, 1.6, -.4), 32); lens = { focus: 2.7, blur: 10 }; fx = (t) => { listen(t, 1.2, -.4, 1.2); F.pill('¡TE ESTÁ ESCUCHANDO!', W / 2, 420, 70, '#e8453c', tEsc, t); }; });
// 11 — "Pánico total."
S(CUT(11), CUT(12), 'room', 'CA', (t) => { put(CA, ANA); ANA.set(-1.0, 0, 1.0); ANA.draw(Object.assign(E.flailPose(t), { face: 'scream', facing: 1, t, sticker: 'sweat', stickerK: 1.4 }));
  camC(v3(-1.0 + E.rumble(t, .05), 1.2, 3.8), v3(-1.0, 1.15, 1.0), 38); lens = { focus: 2.8, blur: 8 }; fx = (t) => { F.alarm(t, .8); TK.stamp('PÁNICO', W / 2, 420, 140, SEG(11), t, -.1); }; });
// 12 — "Piensas en matemáticas, en tu perro, en lo que sea…"
const tMat = T(12, 'matemáticas'), tPer = T(12, 'perro'), tSea = T(12, 'sea');
S(CUT(12), CUT(13), 'room', 'CA', (t) => { put(CA, ANA, LEO); ANA.set(-.15, 0, 1.0); LEO.set(.75, 0, -.4); ANA.draw({ face: 'strain', facing: 1, t, armL: [150, -170], armR: [-150, 170], sticker: 'sweat' }); LEO.draw({ face: 'smug', facing: -1, t });
  camC(v3(-.2, 1.45, 4.4), v3(-.55, 1.3, .3), 46); lens = { focus: 3.4, blur: 4 };
  fx = (t) => { const [x0, y] = head(ANA, -.15, 1.0); const x = Math.min(Math.max(x0, 200), W - 420); listen(t, .75, -.4, .8);
    Q.thinkText('2 + 2 = 4\nx² + y² = r²', x + 120, y - 360, 60, tMat - .05, t, { from: [x, y - 90], until: tPer - .1 });
    Q.thinkText('¡MI PERRO!\nPERRO PERRO', x + 120, y - 360, 64, tPer - .05, t, { from: [x, y - 90], until: tSea - .2 });
    Q.thinkText('¡LO QUE SEA!', x + 120, y - 340, 72, tSea - .15, t, { from: [x, y - 90] }); }; });
// 13 — "Pero a las once y cincuenta y nueve, se acerca y te dice al oído…" (night street)
const tOnc = T(13, 'once'), tAce = T(13, 'acerca'), tOid = T(13, 'oído');
S(CUT(13), tAce - .1, 'night', 'SN', (t) => { put(SN, ANA); ANA.set(-.4, 0, 3.6); ANA.draw({ face: 'sad', facing: 1, t, headTilt: -4 }); STARS.forEach((s, i) => { s.position.set(-30 + i * 7, 22 + (i * 37) % 9, -40); });
  camC(v3(-2.2, 2.4, 10.5), v3(-.2, 1.6, 2), 42); lens = { focus: 8.8, blur: 3 }; fx = (t) => clockCard('11:59 PM', tOnc - .05, t, '#2a2a6a'); });
S(tAce - .1, CUT(14), 'night', 'SN', (t) => { put(SN, ANA, LEO); const k = easeOut(tAce - .1, tOid, t); ANA.set(-.35, 0, 3.6); LEO.set(lerp(2.2, .45, k), 0, 3.5);
  ANA.draw({ face: t > tOid ? 'shock' : 'sad', facing: 1, t }); LEO.draw(Object.assign(k < 1 ? E.walkPose(t, 1, .7 * (1 - k)) : {}, { face: 'smile', facing: -1, t, lean: k * -12, headTilt: k * -10 }));
  camC(v3(.15, 1.55, 7.8), v3(.05, 1.45, 3.5), 38); lens = { focus: 4.3, blur: 6 }; });
// 14 — "«Yo también»."
S(CUT(14), CUT(15), 'night', 'SN', (t) => { put(SN, ANA, LEO); ANA.set(-.35, 0, 3.6); LEO.set(.45, 0, 3.5); const k = ss(SEG(14), SEG(14) + .3, t);
  ANA.draw({ face: k > .5 ? 'blissful' : 'shock', facing: 1, t, headTilt: 8, sticker: 'hearts', stickerK: k * 1.2 }); LEO.draw({ face: 'content', facing: -1, t, lean: -12, headTilt: -10 });
  camC(v3(0, 1.6, 7.0), v3(.05, 1.5, 3.5), 38); lens = { focus: 3.5, blur: 7 };
  fx = (t) => { const [x, y] = head(LEO, .45, 3.5); X.speech('Yo también', Math.min(x, W - 300), y - 300, 76, SEG(14) - .05, t, { tail: -1, bg: '#fff0f6' }); const [ax, ay] = head(ANA, -.35, 3.6); hearts(t, ax, ay - 80, k, 7); }; });
// 15 — "¿Dejarías que tu crush leyera tu mente?"
S(CUT(15), CUT(16), 'night', 'SN', (t) => { put(SN, ANA); ANA.set(-.4, 0, 3.6); ANA.draw({ face: 'cheeky', facing: 1, look: [0, 0], t, armL: [120, -40] });
  camC(v3(-.3, 1.45, 6.3), v3(-.4, 1.4, 3.6), 36); lens = { focus: 2.7, blur: 9 }; fx = (t) => F.pill('¿LO DEJARÍAS?', W / 2, 420, 96, '#ff3a6a', T(15, 'dejarías'), t); });
// 16 — "Sí o no en comentarios."
S(CUT(16), END, 'night', 'SN', (t) => { put(SN, ANA, LEO); ANA.set(-.4, 0, 3.6); LEO.set(.5, 0, 3.5); ANA.draw({ face: 'happy', facing: 1, t, armL: [160, 20] }); LEO.draw({ face: 'smile', facing: -1, t });
  camC(v3(0, 1.4, 8), v3(.05, 1.2, 3.5), 40); lens = { focus: 4.5, blur: 6 };
  fx = (t) => { F.pill('SÍ', W / 2 - 170, 420, 120, '#3fb39b', T(16, 'sí'), t, '#fff', -.06); F.pill('NO', W / 2 + 170, 420, 120, '#e8453c', T(16, 'no'), t, '#fff', .06); H.commentCTA('¡COMENTA!', T(16, 'comentarios'), t, 620); TK.blackout(ss(END - .35, END, t)); }; }, { hard: true });

E.run({
  duration: END, sets: { ST, SN, CA }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 40); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.3); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: true }, xfade: 3 / 30,
});
