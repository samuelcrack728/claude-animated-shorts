// ¿QUÉ PASARÍA SI LLEVARAS UN CELULAR AL IMPERIO AZTECA? — guion del usuario (canal curiosidades), cartoon 3D,
// grado cine, 60 fps, voz narrador Jorge, ~32 s. Tenochtitlan sobre el lago, guerrero águila, palacio dorado de
// Moctezuma, música y linterna, todos arrodillados, banquete… y la batería al 1 %.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as HK from './histkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.32, contrast: .36, split: .55, grain: .03, ca: 1.4 });
const { T, CUT, SEG, END, WD } = await K.timing('azteca');

// ---------- CITY on the lake ----------
const CI = new THREE.Group();
const lake = TK.sea(400, '#2ab0b8'); lake.position.y = -.25; CI.add(lake);
{ const cw = L.pbox(5, .4, 120, '#d8c8a0', 'stone', { scale: .5 }); cw.position.set(0, -.05, -40); CI.add(cw); // causeway
  const plaza = L.pbox(40, .4, 26, '#e0d0a8', 'stone', { scale: .4 }); plaza.position.set(0, -.05, -24); CI.add(plaza);
  const py = HK.pyramid(1.3); py.position.set(2, 0, -30); CI.add(py);
  E.srand(11); for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * E.rr(9, 30), z = -E.rr(8, 70); const h = HK.flatHouse(E.rr(3, 5), E.rr(3, 5), E.rr(2, 3.2), ['#f4ecdc', '#f0e0c4', '#ecd4b8', '#f8f0e0'][i % 4]); h.position.set(x, 0, z); const b = L.pbox(6, .5, 6, '#c8b890', 'stone'); b.position.set(x, -.2, z); CI.add(b, h); }
  for (const [x, z, r] of [[-7, -4, .3], [8, -9, -.4], [-12, -14, .8]]) { const c = HK.canoe(); c.position.set(x, -.15, z); c.rotation.y = r; CI.add(c); }
  for (const [x, z] of [[-4, -12], [5, -14], [-15, -30], [16, -24]]) { const p = TK.palm(1.3, x); p.position.set(x, 0, z); CI.add(p); }
  for (const [x, z, s] of [[-80, -150, 40], [40, -170, 55], [110, -140, 35]]) { const m = L.pmesh(new THREE.ConeGeometry(s, s * .9, 6), L.paint('#5a8a6a', 'rockStrata', { scale: .05 })); m.position.set(x, s * .4, z); CI.add(m);
    const cap = L.pmesh(new THREE.ConeGeometry(s * .25, s * .22, 6), L.paint('#ffffff', 'grain')); cap.position.set(x, s * .78, z); CI.add(cap); }
}
// ---------- PALACE (gold hall) ----------
const PA = new THREE.Group();
const torchPos = [[-3.6, 2.6, -2.6], [3.6, 2.6, -2.6], [-4.6, 2.6, 1.2], [4.6, 2.6, 1.2]];
{ const fl = L.pbox(14, .2, 14, '#c8a060', 'stone', { scale: .5 }); fl.position.y = -.1; PA.add(fl);
  const rug = L.pbox(2.4, .02, 9, '#c8262c', 'grain'); rug.position.set(0, .01, 0); PA.add(rug);
  const back = L.pbox(14, 8, .3, '#e8b040', 'plaster', { scale: .4 }); back.position.set(0, 4, -4); PA.add(back);
  for (const sx of [-1, 1]) { const side = L.pbox(.3, 8, 14, '#d89a30', 'plaster', { scale: .4 }); side.position.set(sx * 6, 4, 0); PA.add(side); }
  const frieze = TK.board(1024, 128, 12, (c, w, h) => { c.fillStyle = '#1f8a8a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f2c230'; c.lineWidth = 12; for (let x = 0; x < w; x += 64) { c.beginPath(); c.moveTo(x, 100); c.lineTo(x, 30); c.lineTo(x + 40, 30); c.lineTo(x + 40, 70); c.lineTo(x + 20, 70); c.stroke(); } });
  frieze.position.set(0, 6.2, -3.84); PA.add(frieze);
  for (let i = 0; i < 4; i++) { const c = L.rbox(.7, 6, .7, .05, '#c8262c', 'plaster'); c.position.set(-4.5 + i * 3, 3, -3.4); PA.add(c); }
  const dais = L.rbox(4, .5, 2.4, .05, '#e0c070', 'stone'); dais.position.set(0, .25, -2.6); PA.add(dais);
  const throne = L.rbox(1.6, 2.4, .6, .1, '#f2c230', 'metal', { metal: .4, rough: .4 }); throne.position.set(0, 1.7, -3.3); PA.add(throne);
  const seat = L.rbox(1.4, .3, 1, .06, '#1f8a8a', 'grain'); seat.position.set(0, .95, -2.7); PA.add(seat);
  const sunDisk = L.pmesh(new THREE.CylinderGeometry(1.1, 1.1, .12, 32), L.paint('#f2c230', 'metal', { metal: .5, rough: .3 })); sunDisk.rotation.x = Math.PI / 2; sunDisk.position.set(0, 4.3, -3.8); PA.add(sunDisk);
  for (const [x, y, z] of torchPos) { const st = L.pmesh(new THREE.CylinderGeometry(.06, .08, 1.0, 8), L.paint('#5a3a1c', 'wood')); st.position.set(x, y - .5, z); PA.add(st);
    const l = new THREE.PointLight('#ffa040', 9, 9, 1.6); l.position.set(x, y + .4, z + .3); PA.add(l); }
  // banquet table (moved in for the "rey" shot)
  const tb = new THREE.Group(); tb.position.set(0, 0, .2); PA.add(tb); PA.userData.table = tb; tb.visible = false;
  const top = L.rbox(4.2, .12, 1.2, .04, '#8a5634', 'wood'); top.position.y = .8; tb.add(top);
  for (const sx of [-1.8, 1.8]) for (const sz of [-.45, .45]) { const lg = L.pbox(.1, .8, .1, '#5a3a22', 'wood'); lg.position.set(sx, .4, sz); tb.add(lg); }
  E.srand(3); for (let i = 0; i < 14; i++) { const f = L.pmesh(new THREE.SphereGeometry(E.rr(.1, .17), 12, 10), L.paint(['#e8453c', '#ffc23a', '#5ab048', '#ff8a2a', '#7a3ad8'][i % 5], 'grain', { rough: .5 })); f.position.set(-1.8 + i * .27, .95, Math.sin(i * 2) * .3); tb.add(f); }
  for (let i = 0; i < 4; i++) { const c = L.pmesh(new THREE.CylinderGeometry(.16, .12, .2, 14), L.paint('#f2c230', 'metal', { metal: .6, rough: .3 })); c.position.set(-1.5 + i, .96, .32); tb.add(c); }
}
const pTorch = (t, a = 1) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; torchPos.forEach(([x, y, z], i) => { const [sx, sy] = TK.toScreen(x, y + .05, z); if (sx < -80 || sx > W + 80) return; const fl = 1 + .15 * Math.sin(t * 17 + i * 3);
  const gr = ctx.createRadialGradient(sx, sy - 30, 5, sx, sy - 30, 140); gr.addColorStop(0, 'rgba(255,200,90,.55)'); gr.addColorStop(1, 'rgba(255,140,40,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(sx, sy - 30, 140, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(sx - 24, sy); ctx.quadraticCurveTo(sx - 26, sy - 50 * fl, sx + Math.sin(t * 9 + i) * 8, sy - 90 * fl); ctx.quadraticCurveTo(sx + 26, sy - 50 * fl, sx + 24, sy); ctx.closePath(); ctx.fillStyle = '#ff9a2a'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(sx, sy - 25, 10, 22 * fl, 0, 0, 7); ctx.fillStyle = '#fff0a0'; ctx.fill(); }); ctx.restore(); };

// ---------- cast ----------
const yo = new Toon({ shirt: '#3a7fd8', pants: '#2a2f3a', pattern: 'stripes', patternColor: '#9ac8ff', hat: 'cap', hatColor: '#ffc23a', hair: { color: '#2a1a12', style: 'spiky' }, seed: 3 });
const yoRey = new Toon({ shirt: '#3a7fd8', pants: '#2a2f3a', pattern: 'stripes', patternColor: '#9ac8ff', hat: 'plumes', hatColor: '#f2c230', hair: { color: '#2a1a12', style: 'spiky' }, seed: 3 });
const aguila = new Toon({ shirt: '#8a5a2a', pants: '#5a3a1a', pattern: 'vstripes', patternColor: '#f4e0b0', hat: 'eagle', hatColor: '#8a5a2a', belt: '#f2c230', hair: { color: '#1a1410', style: 'side' }, seed: 41 });
const mocte = new Toon({ shirt: '#1fa86a', pants: '#f4ecdc', collar: '#f2c230', belt: '#f2c230', hat: 'plumes', hatColor: '#f2c230', hair: { color: '#1a1410', style: 'bowl' }, build: 'stout', seed: 51 });
const pue = [0, 1, 2, 3, 4].map(i => new Toon({ shirt: ['#f4ecdc', '#f0e0c4', '#f4ecdc', '#e8d8b8', '#f4ecdc'][i], pants: ['#c8453c', '#1f8a8a', '#f2c230', '#7a3ad8', '#e8453c'][i], belt: ['#1f8a8a', '#c8453c', '#3a7fd8', '#f2c230', '#1fa86a'][i], hat: i % 2 ? 'band' : null, hatColor: ['#c8453c', '#1fa86a'][i % 2], hair: { color: '#1a1410', style: ['bowl', 'side', 'bun', 'bowl', 'bun'][i] }, h: 1.68 + (i % 3) * .05, seed: 60 + i }));
const cast = [yo, yoRey, aguila, mocte, ...pue];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt, hd = Q.headTop;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
// phone in the front hand (card coords); glow 0..1 lights the screen
const phoneHand = (glow = 1, i = 1) => (g, J) => { const [x, y] = J.arms[i][2]; g.save(); g.translate(x, y - 20); g.rotate(-.15);
  if (glow > 0) { const gr = g.createRadialGradient(0, 0, 5, 0, 0, 140); gr.addColorStop(0, `rgba(160,220,255,${.6 * glow})`); gr.addColorStop(1, 'rgba(160,220,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 140, 0, 7); g.fill(); }
  g.beginPath(); g.roundRect(-22, -44, 44, 88, 10); g.fillStyle = '#1e1b24'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.roundRect(-16, -37, 32, 74, 6); g.fillStyle = glow > 0 ? `rgba(120,200,255,${.4 + .6 * glow})` : '#0a0a10'; g.fill(); g.restore(); };
const kneel = (bow = 30) => ({ legL: [95, -150], legR: [85, -145], lean: bow, armL: [60, 30], armR: [-60, -30] });
const KNEEL_Y = -.42;

const ENV = {
  day: { skyTop: '#2a86ea', skyBot: '#cdeeff', fog: ['#d8eef4', 70, 260], hemiSky: '#d8f0ff', hemiGround: '#6a8a6a', hemiI: 1.2, sunI: 2.6, sunColor: '#fff2d8', sunDir: [-.5, 1, .7], exposure: 1.12, tint: '#ffffff' },
  hall: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe0b0', hemiGround: '#6a4020', hemiI: 1.0, sunI: 1.3, sunColor: '#ffd8a0', sunDir: [.3, .9, .8], exposure: 1.15, tint: '#fff2e0' },
  dark: { skyTop: '#000', skyBot: '#000', fog: null, hemiSky: '#6a5a80', hemiGround: '#100810', hemiI: .25, sunI: .15, sunColor: '#8090ff', sunDir: [.3, .9, .8], exposure: .9, tint: '#9a90c0' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
// phone UI drawn in a TK.phone screen
const statusBar = (g, w, k) => { g.fillStyle = '#10131c'; g.fillRect(0, 0, w, 70); TK.text(g, '12:00', 70, 38, 30, '#ffffff'); HK.battery(w - 70, 36, 60, k, { frame: '#ffffff' }); TK.text(g, `${Math.round(k * 100)}%`, w - 150, 38, 28, k > .2 ? '#ffffff' : '#ff3a3a'); };

// ===================== SHOTS =====================
// 0 — hook: "Llegas a Tenochtitlan con cien por ciento de batería… y tienes un problema enorme."
const C1 = CUT(1), tTen = T(0, 'tenochtitlan'), tBat = T(0, 'batería…'), tPro = T(0, 'problema');
S(0, C1, 'CI', 'day', (t, lt) => {
  only(CI, yo); lake.userData.wave(t, .6); const prob = t > tPro;
  yo.set(0, .15, -2.0); yo.draw({ face: prob ? 'scared' : 'grin', facing: 1, look: [.4, .5], armL: [120, -80], armR: [-20, -20], extra: phoneHand(1), sticker: prob ? 'sweat' : 'sparkle', stickerK: 1.3, t });
  const k = easeOut(0, C1, lt); E.cam(v3(lerp(-1.5, .4, k), lerp(2.4, 1.85, k), lerp(5.0, 3.2, k)), v3(.3, lerp(2.6, 1.55, k), -6), 50, lerp(-4, 0, k)); lens = { focus: lerp(8, 5.2, k), blur: 6 };
  fx = (t) => { TK.title(t, ['¿Y SI LLEVARAS', 'UN CELULAR AL', 'IMPERIO AZTECA?'], tBat - .05, ['#ffffff', '#ffd23f', '#ffffff'], 250, 100);
    if (t > tBat - .1) { HK.battery(W / 2, 420, 260 * backOut(tBat - .1, tBat + .15, t), 1, { label: '100%' }); }
    if (prob) TK.stamp('PROBLEMA', W / 2, 650, 110, tPro, t, -.08, '#e8263a'); E.vignette(.4); };
}, { hard: true });
// 1 — "Sin señal, sin wifi y sin enchufes." the phone fills the screen; three icons get struck out
const C2 = CUT(2), tSe = T(1, 'señal,'), tWi = T(1, 'wifi'), tEn = T(1, 'enchufes.');
S(C1, C2, 'CI', 'day', (t, lt) => {
  only(CI, yo); lake.userData.wave(t, .6); yo.set(0, .15, -2.0); yo.draw({ face: 'worried', facing: 1, look: [.4, .5], armL: [120, -80], extra: phoneHand(1), t });
  E.cam(v3(.3, 1.9, 2.6), v3(0, 1.6, -2), 48, 0); lens = { focus: 4.6, blur: 14 };
  fx = (t) => { E.flash(.25, '0,0,0');
    TK.phone(W / 2, 760, 470, (g, w, h) => { g.fillStyle = '#20263a'; g.fillRect(0, 0, w, h); statusBar(g, w, 1);
      const ic = [['📶', tSe, 'SEÑAL'], ['wifi', tWi, 'WIFI'], ['plug', tEn, 'ENCHUFE']];
      ic.forEach(([kind, t0, lab], i) => { const y = 230 + i * 230; g.save(); g.translate(w / 2, y); g.strokeStyle = '#ffffff'; g.fillStyle = '#ffffff'; g.lineWidth = 14; g.lineCap = 'round';
        if (i === 0) for (let b = 0; b < 4; b++) g.fillRect(-60 + b * 34, 40 - b * 28, 24, 20 + b * 28);
        else if (i === 1) for (let r = 1; r <= 3; r++) { g.beginPath(); g.arc(0, 50, r * 34, Math.PI * 1.25, Math.PI * 1.75); g.stroke(); }
        else { g.fillRect(-36, -30, 72, 60); g.fillRect(-26, -70, 12, 40); g.fillRect(14, -70, 12, 40); g.fillRect(-8, 30, 16, 40); }
        TK.text(g, lab, 0, 105, 34, '#9ab0d0'); if (t > t0) HK.noSign(0, 10, 95, backOut(t0, t0 + .2, t)); g.restore(); }); }, { rot: -.04, scale: backOut(C1, C1 + .25, t) });
    E.vignette(.45); };
}, { hard: true });
// 2 — "Pero te queda la cámara." you grin, phone raised like a weapon
const C3 = CUT(3), tCam = T(2, 'cámara.');
S(C2, C3, 'CI', 'day', (t, lt) => {
  only(CI, yo); lake.userData.wave(t, .6); yo.set(0, .15, -2.0); yo.draw({ face: t > tCam ? 'evil' : 'think', facing: 1, look: [.6, -.2], armL: [150, -40], armR: [-20, -20], extra: phoneHand(1), sticker: t > tCam ? 'sparkle' : null, stickerK: 1.3, t });
  E.cam(v3(lerp(-.8, -1.0, lt), 1.5, lerp(2.4, 2.1, lt)), v3(0, 1.8, -2), 42, -4); lens = { focus: 3, blur: 12 };
  fx = (t) => { if (t > tCam - .05) { const k = backOut(tCam - .05, tCam + .2, t); ctx.save(); ctx.translate(W - 250, 430); ctx.scale(k, k); E.roundRect(-110, -80, 220, 160, 30); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 52, 0, 7); ctx.fillStyle = '#3a7fd8'; ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.fillRect(-60, -110, 60, 34); ctx.restore(); } E.vignette(.4); };
}, { hard: true });
// 3 — "Le tomas una foto a un guerrero águila…" the eagle warrior strikes a pose; FLASH
const C4 = CUT(4), tFot = T(3, 'foto'), tAgu = T(3, 'águila…');
S(C3, C4, 'CI', 'day', (t, lt) => {
  only(CI, aguila, yo); lake.userData.wave(t, .6);
  aguila.set(.9, .15, -3.0); aguila.draw({ face: t > tFot + .05 ? 'frozen' : 'determined', facing: -1, look: [-.6, 0], armL: [150, -30], armR: [-40, -60], t });
  yo.set(-.9, .15, -1.4); yo.draw({ back: false, face: 'grin', facing: 1, look: [.8, -.2], armL: [100, -20], extra: phoneHand(1), t });
  const k = easeOut(0, C4 - C3, lt); E.cam(v3(lerp(-1.6, -1.3, k), 1.75, lerp(2.6, 2.2, k)), v3(.4, 1.5, -2.8), 46, 0); lens = { focus: 5, blur: 7 };
  fx = (t) => { F.pill('GUERRERO ÁGUILA', W / 2, 330, 70, '#8a5a2a', tAgu - .1, t); E.flash(1 - ss(tFot, tFot + .35, t) * (t > tFot ? 1 : 0) - (t < tFot ? 1 : 0)); E.vignette(.4); };
}, { hard: true });
// 4 — "y él ve su cara atrapada en una piedra brillante." his face on the screen; he jumps back in shock
const C5 = CUT(5), tCar = T(4, 'cara'), tPie = T(4, 'piedra');
S(C4, C5, 'CI', 'day', (t, lt) => {
  only(CI, aguila); lake.userData.wave(t, .6); const sh = t > tCar;
  aguila.set(.2, .15, -2.4); aguila.draw({ face: sh ? 'terror' : 'suspicious', facing: -1, look: [-.8, .3], armL: sh ? [150, 20] : [30, 10], armR: sh ? [-150, -20] : [-20, -10], lean: sh ? -14 : 8, sticker: sh ? 'sweat' : null, stickerK: 1.4, t });
  E.cam(v3(-.6, 1.9, lerp(1.4, 1.0, lt)), v3(.2, 1.85, -2.4), 40, shake(t, tCar, .2, .4)); lens = { focus: 3.4, blur: 12 };
  fx = (t) => { TK.phone(300, 1000, 300, (g, w, h) => { g.fillStyle = '#5a9ad8'; g.fillRect(0, 0, w, h); g.drawImage(aguila.c, 60, 0, 480, 520, -10, 40, w + 20, (w + 20) * 520 / 480); statusBar(g, w, .97); }, { rot: .12, scale: backOut(C4, C4 + .25, t) });
    if (t > tPie - .05) F.pill('¡PIEDRA MÁGICA!', W / 2, 330, 72, '#7a3ad8', tPie - .05, t); E.vignette(.4); };
}, { hard: true });
// 5 — "En minutos te llevan ante el emperador Moctezuma." the gold hall, Moctezuma on his throne
const C6 = CUT(6), tEmp = T(5, 'emperador'), tMoc = T(5, 'moctezuma.');
S(C5, C6, 'PA', 'hall', (t, lt) => {
  only(PA, mocte, yo, pue[0], pue[1]); PA.userData.table.visible = false; const walk = ss(C5, tEmp + .2, t);
  mocte.set(0, .5, -2.6, .5); mocte.draw(Object.assign({}, E.POSES.stand, { face: 'stern', facing: 1, look: [0, .3], armL: [30, -60], armR: [-30, 60], blink: bl(t, 2), t }));
  yo.set(lerp(-.3, -.3, 0), 0, lerp(3.2, .4, walk)); yo.draw(Object.assign(walk < 1 ? E.walkPose(t, 1.3, 1 - walk) : {}, { back: true, facing: 1, t }));
  pue[0].set(-1.0, 0, lerp(3.6, .9, walk)); pue[0].draw(Object.assign(walk < 1 ? E.walkPose(t + .3, 1.3, 1 - walk) : {}, { back: true, facing: 1, t }));
  pue[1].set(.6, 0, lerp(3.6, .9, walk)); pue[1].draw(Object.assign(walk < 1 ? E.walkPose(t + .6, 1.3, 1 - walk) : {}, { back: true, facing: -1, t }));
  const k = easeOut(0, C6 - C5, lt); E.cam(v3(0, lerp(2.4, 2.0, k), lerp(8.5, 6.2, k)), v3(0, 1.7, -2), 50, 0); lens = { focus: 7, blur: 4 };
  fx = (t) => { pTorch(t); if (t > tMoc - .1) F.pill('MOCTEZUMA', W / 2, 330, 84, '#1fa86a', tMoc - .1, t); E.vignette(.45); };
}, { hard: true });
// 6 — "Le pones música." notes pour out of the phone; Moctezuma starts to groove
const C7 = CUT(7), tMus = T(6, 'música.');
S(C6, C7, 'PA', 'hall', (t, lt) => {
  only(PA, mocte, yo); const dance = t > tMus;
  mocte.set(.55, .5, -2.4, .5); mocte.draw({ face: dance ? 'blissful' : 'suspicious', facing: -1, look: [-.6, 0], armL: dance ? [140 + Math.sin(t * 12) * 25, -30] : [30, -60], armR: dance ? [-140 - Math.sin(t * 12) * 25, 30] : [-30, 60], bob: dance ? Math.abs(Math.sin(t * 6)) * .4 : 0, headTilt: dance ? Math.sin(t * 6) * 10 : 0, t });
  yo.set(-.8, 0, -1.4); yo.draw({ face: 'grin', facing: 1, look: [.8, -.2], armL: [110, -40], extra: phoneHand(1), t });
  E.cam(v3(-.1, 1.8, lerp(3.4, 3.0, lt)), v3(-.1, 1.65, -2), 48, Math.sin(t * 6) * 1.5); lens = { focus: 4.2, blur: 8 };
  fx = (t) => { pTorch(t); const [x, y] = TK.toScreen(-.55, 1.5, -1.4); HK.notes(x, y, t, C6 + .1, 1); E.vignette(.4); };
}, { hard: true });
// 7 — "Le muestras la linterna." the hall darkens; your flashlight beam cuts through, everybody gasps
const C8 = CUT(8), tLin = T(7, 'linterna.');
S(C7, C8, 'PA', 'dark', (t, lt) => {
  only(PA, mocte, yo, pue[2], pue[3]);
  mocte.set(.55, .5, -2.4, .5); mocte.draw({ face: t > tLin ? 'shock' : 'suspicious', facing: -1, look: [-.6, 0], armL: [150, 20], armR: [-150, -20], t });
  pue[2].set(1.6, 0, -1.2); pue[2].draw({ face: 'terror', facing: -1, look: [-.8, 0], armL: [150, 10], armR: [-150, -10], t }); pue[3].set(-1.7, 0, -2.2); pue[3].draw({ face: 'shock', facing: 1, look: [.8, 0], armL: [140, 10], t });
  yo.set(-.7, 0, -1.0); yo.draw({ face: 'evil', facing: 1, look: [.8, -.2], armL: [95, -10], extra: phoneHand(1), t });
  E.cam(v3(0, 1.9, 4.6), v3(0, 1.6, -1.8), 48, 0); lens = { focus: 5.4, blur: 6 };
  fx = (t) => { pTorch(t, .25); const k = ss(SEG(7), tLin, t), [x, y] = TK.toScreen(-.35, 1.45, -1.0);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const ang = lerp(-1.4, -.25, k); const L2 = 1400;
    const gr = ctx.createLinearGradient(x, y, x + Math.cos(ang) * L2, y + Math.sin(ang) * L2); gr.addColorStop(0, 'rgba(255,250,210,.95)'); gr.addColorStop(1, 'rgba(255,250,210,0)'); ctx.fillStyle = gr;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang - .2) * L2, y + Math.sin(ang - .2) * L2); ctx.lineTo(x + Math.cos(ang + .2) * L2, y + Math.sin(ang + .2) * L2); ctx.closePath(); ctx.globalAlpha = k; ctx.fill(); ctx.restore();
    if (t > tLin) F.pill('¡LUZ DEL CIELO!', W / 2, 330, 72, '#3a7fd8', tLin, t); E.vignette(.55); };
}, { hard: true });
// 8 — "Todos se arrodillan: creen que eres un dios." everyone kneels, you stand in golden rays
const C9 = CUT(9), tArr = T(8, 'arrodillan:'), tDio = T(8, 'dios.');
S(C8, C9, 'PA', 'hall', (t, lt) => {
  only(PA, yo, mocte, ...pue); const kn = ss(tArr - .1, tArr + .3, t);
  yo.set(0, .5, -2.6, .5); yo.draw({ face: t > tDio ? 'smug' : 'shock', facing: 1, look: [0, .2], armL: [150, -20], armR: [-40, -20], extra: phoneHand(1), sticker: t > tDio ? 'sparkle' : null, stickerK: 1.3, t });
  const pos = [[-1.3, -1.4, 1], [1.3, -1.4, -1], [-.75, -.6, 1], [.75, -.5, -1], [-1.5, -.2, 1]];
  pue.forEach((c, i) => { const [x, z, f] = pos[i]; c.set(x, lerp(0, KNEEL_Y, kn), z); c.draw(Object.assign(kn > .5 ? kneel(30) : { armL: [30, 10], armR: [-30, -10] }, { face: kn > .5 ? 'awe' : 'shock', facing: f, look: [f * .5, -.5], t })); });
  mocte.set(1.45, .5 + lerp(0, KNEEL_Y, kn), -2.5); mocte.draw(Object.assign(kn > .5 ? kneel(25) : {}, { face: 'awe', facing: -1, look: [-.8, 0], t }));
  const k = easeOut(0, C9 - C8, lt); E.cam(v3(0, lerp(1.5, 1.35, k), lerp(4.6, 4.0, k)), v3(0, 1.75, -2.2), 50, 0); lens = { focus: 6.5, blur: 4 };
  fx = (t) => { pTorch(t); X.rays(t, .55 * kn, W / 2, 560, '255,220,140'); if (t > tDio - .1) TK.stamp('¡UN DIOS!', W / 2, 330, 120, tDio - .1, t, -.06, '#f2a020'); E.vignette(.45); };
}, { hard: true });
// 9 — "Durante días vives como un rey." you, wearing the feather crown, feasting at the gold table
const C10 = CUT(10), tRey = T(9, 'rey.');
S(C9, C10, 'PA', 'hall', (t, lt) => {
  only(PA, yoRey, pue[0], pue[4]); PA.userData.table.visible = true;
  yoRey.set(0, 0, -.4); yoRey.draw({ face: Math.floor(t * 4) % 2 ? 'puffed' : 'blissful', facing: 1, look: [.2, 0], armL: [140 + Math.sin(t * 8) * 10, -110], armR: [-40, -30], extra: (g, J) => { const [x, y] = J.arms[1][2]; g.beginPath(); g.ellipse(x, y - 10, 28, 22, 0, 0, 7); g.fillStyle = '#e8453c'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }, t });
  for (const [c, x, f] of [[pue[0], -1.6, 1], [pue[4], 1.6, -1]]) { c.set(x, 0, -.9); c.draw({ face: 'smile', facing: f, look: [f * .6, 0], armL: [120 + Math.sin(t * 5 + x) * 20, -20], armR: [-20, -10], t }); }
  const k = easeOut(0, C10 - C9, lt); E.cam(v3(lerp(.5, 0, k), 1.7, lerp(4.6, 3.8, k)), v3(0, 1.4, -.6), 48, 0); lens = { focus: 4.2, blur: 8 };
  fx = (t) => { pTorch(t); F.pill('DÍAS Y DÍAS…', W / 2, 330, 70, '#1fa86a', C9 + .05, t); if (t > tRey - .1) TK.stamp('COMO UN REY', W / 2, 500, 96, tRey - .1, t, -.06, '#f2a020'); E.vignette(.4); };
}, { hard: true });
// 10 — "Hasta que la pantalla te muestra lo que temías…" you glance at the phone; the smile drops
const C11 = CUT(11), tPan = T(10, 'pantalla'), tTem = T(10, 'temías…');
S(C10, C11, 'PA', 'hall', (t, lt) => {
  only(PA, yoRey); PA.userData.table.visible = true; const look = t > tPan;
  yoRey.set(0, 0, -.4); yoRey.draw({ face: t > tTem ? 'scared' : look ? 'worried' : 'blissful', facing: 1, look: [.3, .7], armL: [130, -90], armR: [-30, -20], extra: phoneHand(.7), sticker: t > tTem ? 'sweat' : null, stickerK: 1.3, t });
  E.cam(v3(.35, lerp(1.8, 1.85, lt), lerp(2.9, 2.5, lt)), v3(.05, 1.7, -.4), 40, 0); lens = { focus: 2.4, blur: 12 };
  fx = (t) => { pTorch(t); E.vignette(.5 + .2 * ss(tPan, tTem, t)); };
}, { hard: true });
// 11 — "uno por ciento de batería." extreme zoom on the red battery icon, alarm pulse
const C12 = CUT(12), tUno = T(11, 'uno');
S(C11, C12, 'PA', 'dark', (t, lt) => {
  only(PA, yoRey); PA.userData.table.visible = true; yoRey.set(0, 0, -.4); yoRey.draw({ face: 'terror', facing: 1, look: [.3, .7], armL: [130, -90], extra: phoneHand(.4), t });
  E.cam(v3(.3, 1.85, 1.8), v3(0, 1.75, -.4), 40, shake(t, tUno, .2, .3)); lens = { focus: 2.2, blur: 16 };
  fx = (t) => { E.flash(.55, '10,0,0'); F.alarm(t, 1); const z = lerp(1.0, 1.25, ss(C11, C12, t)); HK.battery(W / 2, 760, 520 * z * backOut(C11, C11 + .25, t), .01, { bg: '#1a0a0a' });
    const blink = Math.floor(t * 4) % 2; E.bigText('1%', W / 2, 1010, 200, { color: blink ? '#ff2a2a' : '#ffffff', stroke: INK, scale: backOut(tUno, tUno + .2, t) }); E.vignette(.5); };
}, { hard: true });
// 12 — "El dios se está quedando sin poder…" the hall dims; you hide the phone, sweating; the court watches
const C13 = CUT(13), tPod = T(12, 'poder…');
S(C12, C13, 'PA', 'hall', (t, lt) => {
  only(PA, yoRey, mocte, pue[1], pue[2]); PA.userData.table.visible = false;
  yoRey.set(0, .5, -2.6, .5); yoRey.draw({ face: 'strain', facing: 1, look: [0, .3], armL: [60, -120], armR: [-30, -20], extra: phoneHand(.15 + .15 * Math.sin(t * 20)), sticker: 'sweat', stickerK: 1.5, t });
  mocte.set(1.6, 0, -1.0); mocte.draw({ face: 'suspicious', facing: -1, look: [-.8, -.2], armL: [40, -110], armR: [-30, 100], t });
  pue[1].set(-1.6, 0, -.8); pue[1].draw({ face: 'suspicious', facing: 1, look: [.8, -.2], t }); pue[2].set(-.9, 0, .4); pue[2].draw({ face: 'stern', facing: 1, look: [.6, -.3], t });
  E.cam(v3(0, 1.9, lerp(4.8, 4.2, lt)), v3(0, 1.9, -2), 48, 0); lens = { focus: 5.6, blur: 6 };
  fx = (t) => { pTorch(t, 1 - .6 * ss(C12, C13, t)); E.flash(.45 * ss(C12, C13, t), '0,0,0'); if (t > tPod - .1) F.pill('SIN PODER…', W / 2, 330, 80, '#e8263a', tPod - .1, t); E.vignette(.55); };
}, { hard: true });
// 13 — "y todos te están mirando." the screen goes black: dozens of eyes in the dark
const C14 = CUT(14), tMir = T(13, 'mirando.');
S(C13, C14, 'PA', 'dark', (t, lt) => {
  only(PA, yoRey); yoRey.set(0, 0, -1); yoRey.draw({ face: 'terror', facing: 1, look: [0, 0], armL: [60, -120], extra: phoneHand(0), sticker: 'sweat', stickerK: 1.5, t });
  E.cam(v3(0, 1.75, lerp(3.2, 2.6, lt)), v3(0, 1.7, -1), 44, 0); lens = { focus: 3.6, blur: 8 };
  fx = (t) => { E.flash(.82, '0,0,0'); ctx.save(); for (let i = 0; i < 22; i++) { E.srand(i * 7 + 3); const x = E.rr(80, W - 80), y = E.rr(260, 1700); if (Math.abs(x - W / 2) < 200 && Math.abs(y - 800) < 350) continue; const on = ss(C13 + i * .04, C13 + i * .04 + .15, t), bl2 = Math.floor(t * 2 + i) % 7 === 0;
      for (const dx of [-26, 26]) { ctx.beginPath(); ctx.ellipse(x + dx, y, 18 * on, bl2 ? 3 : 24 * on, 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); if (!bl2) { ctx.beginPath(); ctx.arc(x + dx + (W / 2 - x) * .02, y + 4, 8 * on, 0, 7); ctx.fillStyle = '#000'; ctx.fill(); } } } ctx.restore();
    E.vignette(.6); };
}, { hard: true });
// 14 — "¿Qué harías tú?"
S(C14, END, 'PA', 'dark', (t, lt) => {
  only(PA, yoRey); yoRey.set(0, 0, -1); yoRey.draw({ face: 'terror', facing: 1, look: [Math.sin(t * 8), 0], armL: [60, -120], extra: phoneHand(0), sticker: 'sweat', stickerK: 1.5, t });
  E.cam(v3(0, 1.75, 2.4), v3(0, 1.7, -1), 44, 0); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { E.flash(.8, '0,0,0'); E.bigText('¿QUÉ HARÍAS TÚ?', W / 2, 360, 100, { color: '#ffd23f', stroke: INK, scale: backOut(C14, C14 + .25, t), rot: -.03 }); HK.commentCTA('COMENTA', C14 + .3, t, 1520); TK.blackout(ss(END - .35, END, t)); E.vignette(.5); };
}, { hard: true });

E.run({
  duration: END, sets: { CI, PA }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, 0), 26); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.2, push: .05, kick: .14 }, xfade: 4 / 30,
});
