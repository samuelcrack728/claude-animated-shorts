// ¡EL MENSAJE QUE LLEGÓ DESDE SU PROPIO TELÉFONO! — canal "historias con giro", cartoon 3D con grado cine, ~38 s.
// Mensajes de un número desconocido que se cumplen (la lluvia, el jefe), la noche del mensaje distinto, tres golpes en
// la puerta, el número es el suyo… y del otro lado de la puerta, su propia voz.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.3, contrast: .42, split: 1, grain: .05, ca: 2 });
const { T, CUT, END, WD } = await K.timing('sofia');
const NUM = '+00 555 0137';

// =============== BEDROOM ===============
const R = TK.room({ wall: '#9ab8e0', wall2: '#a8c4e8', floor: '#b0805a', blanket: '#e85a8a', door: '#f4f0e6', lampI: 6 }); const BR = R.G;
R.desk.visible = false;
const skyDay = (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#3a9aff'); gr.addColorStop(1, '#d8f0ff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff'; for (const [x, y] of [[60, 80], [190, 140]]) { g.beginPath(); g.arc(x, y, 24, 0, 7); g.arc(x + 26, y - 8, 28, 0, 7); g.arc(x + 54, y, 22, 0, 7); g.fill(); } };
const skyNight = (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#050a24'); gr.addColorStop(1, '#1a2450'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff'; E.srand(2); for (let i = 0; i < 30; i++) g.fillRect(E.rr(0, 256), E.rr(0, 256), 2, 2); };
const setSky = (night) => { const { g, t } = R.sky.userData; if (R.sky.userData.night === night) return; (night ? skyNight : skyDay)(g); t.needsUpdate = true; R.sky.userData.night = night; };
const stand = L.rbox(.7, .7, .6, .05, '#f4f0e6', 'wood'); stand.position.set(.85, .35, -2.4); BR.add(stand);
const nightLamp = new THREE.Group(); nightLamp.position.set(.85, .7, -2.45); BR.add(nightLamp);
{ const b = L.pmesh(new THREE.CylinderGeometry(.08, .12, .3, 14), L.paint('#ffd23f', 'grain')); b.position.y = .15; nightLamp.add(b); const sh = L.pmesh(new THREE.CylinderGeometry(.14, .24, .26, 18, 1, true), L.paint('#fff4d8', 'grain', { side: THREE.DoubleSide, emissive: '#ffb040', ei: .6 })); sh.position.y = .42; nightLamp.add(sh); }
const phone3 = new THREE.Group(); phone3.position.set(.75, .72, -2.3); phone3.rotation.y = .3; BR.add(phone3);
const ph3scr = new THREE.MeshBasicMaterial({ color: '#202838', toneMapped: false });
{ const b = L.rbox(.14, .02, .28, .02, '#16141c', 'metal'); b.position.y = .01; phone3.add(b); const s = new THREE.Mesh(new THREE.PlaneGeometry(.12, .25), ph3scr); s.rotation.x = -Math.PI / 2; s.position.y = .022; phone3.add(s); }
const phoneLt = new THREE.PointLight('#ff3a4a', 0, 3, 1.5); phoneLt.position.set(.75, 1.0, -2.0); BR.add(phoneLt);
const glowLt = new THREE.PointLight('#8fd0ff', 0, 3, 1.5); BR.add(glowLt);
const poster = TK.board(260, 360, 1.1, (g, w, h) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h); g.fillStyle = '#e85a8a'; g.beginPath(); g.arc(w / 2, h / 2 - 20, 80, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.strokeRect(6, 6, w - 12, h - 12); });
poster.position.set(-3.6, 3.0, -2.88); BR.add(poster);
// light strip under the door with feet shadows
const gapB = TK.board(512, 32, 1.15, null, { glow: true }); gapB.position.set(4.76, .035, 1.2); gapB.rotation.y = -Math.PI / 2; gapB.scale.y = 2.0; BR.add(gapB); R.gap.visible = false;
function drawGap(t, lit, feet) { const { g, t: tx } = gapB.userData; g.fillStyle = lit ? '#ffe2a0' : '#000'; g.fillRect(0, 0, 512, 32); if (lit && feet) { g.fillStyle = '#000'; const sway = Math.sin(t * 2.2) * 8; for (const x of [170, 330]) g.fillRect(x + sway - 50, 0, 100, 32); } tx.needsUpdate = true; }
const roomLt = new THREE.PointLight('#fff0dc', 10, 14, 1.3); roomLt.position.set(0, 4, 3); BR.add(roomLt);

// =============== STREET ===============
const CY = TK.city({ seed: 12, tall: 20 }); const ST = CY.G;
const clouds = []; for (let i = 0; i < 6; i++) { const c = TK.cloud(3, i, true); c.position.set(-20 + i * 8, 22 + (i % 2) * 3, -30); ST.add(c); clouds.push(c); }

// =============== OFFICE ===============
const OR = TK.room({ wall: '#cfe0d8', wall2: '#dcebe4', floor: '#8a8f9a', door: '#5a7a9a', lampI: 8 }); const OF = OR.G;
OR.bed.visible = false; OR.desk.position.set(-.6, 0, -1.8);
{ const { g, t } = OR.sky.userData; skyDay(g); t.needsUpdate = true; }
const mon = new THREE.Group(); mon.position.set(-.6, 1.1, -2.05); OF.add(mon);
{ const b = L.rbox(.9, .6, .06, .03, '#1a1c22', 'metal'); b.position.y = .45; mon.add(b); const s = new THREE.Mesh(new THREE.PlaneGeometry(.8, .5), new THREE.MeshBasicMaterial({ color: '#6ac8ff', toneMapped: false })); s.position.set(0, .45, .035); mon.add(s); const st = L.pbox(.06, .2, .06, '#1a1c22', 'metal'); st.position.y = .1; mon.add(st); }
const chart = TK.board(400, 280, 1.6, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, w - 10, h - 10); g.strokeStyle = '#2aa84a'; g.lineWidth = 14; g.beginPath(); g.moveTo(40, 230); g.lineTo(130, 180); g.lineTo(220, 200); g.lineTo(340, 60); g.stroke(); });
chart.position.set(1.8, 3.0, -2.88); OF.add(chart);

// =============== cast ===============
const sofia = new Toon({ shirt: '#e85a8a', pants: '#3a3a5a', hair: { color: '#3a1a10', style: 'bun' }, hairPin: '#ffd23f', seed: 14 });
const jefe = new Toon({ shirt: '#f4f4f4', pants: '#2a2f3a', collar: '#3a4a6a', tie: '#d8263a', glasses: true, hair: { color: '#9a9aa0', style: 'side' }, build: 'stout', seed: 4 });
const cast = [sofia, jefe];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;
const umbrella = (side = 1) => (g, J) => { const [x, y] = J.arms[side][2]; const top = J.head[1] - 150; g.save(); g.lineWidth = 7; g.strokeStyle = INK; g.beginPath(); g.moveTo(x, y + 10); g.lineTo(x, top); g.stroke();
  g.beginPath(); g.moveTo(x - 190, top + 50); g.quadraticCurveTo(x, top - 120, x + 190, top + 50); for (let i = 0; i < 4; i++) g.quadraticCurveTo(x + 190 - i * 95 - 47, top + 20, x + 190 - (i + 1) * 95, top + 50); g.closePath(); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 9; g.stroke();
  g.beginPath(); g.moveTo(x, y + 10); g.arc(x - 16, y + 10, 16, 0, Math.PI); g.stroke(); g.restore(); };
const phoneInHand = (side = 1) => (g, J) => { const [x, y] = J.arms[side][2]; g.save(); g.fillStyle = '#16141c'; g.beginPath(); g.roundRect(x - 18, y - 46, 36, 64, 8); g.fill(); g.fillStyle = '#8fd0ff'; g.fillRect(x - 13, y - 40, 26, 50); g.restore(); };

// 2D phone screen with a chat
function chat(msgs, o = {}) { return (g, w, h) => {
  g.fillStyle = o.bg ?? '#eef2f8'; g.fillRect(0, 0, w, h);
  g.fillStyle = o.head ?? '#2a3a5a'; g.fillRect(0, 0, w, 150); g.beginPath(); g.arc(70, 92, 34, 0, 7); g.fillStyle = '#9aa4b8'; g.fill(); TK.text(g, '?', 70, 94, 40, '#fff');
  TK.text(g, o.name ?? 'Desconocido', 125, 76, 30, '#ffffff', { align: 'left' }); TK.text(g, NUM, 125, 114, 26, o.numCol ?? '#b8c8e8', { align: 'left', weight: 700 });
  let y = 200; msgs.forEach(m => { if (m.a <= 0) return; g.save(); g.globalAlpha = clamp(m.a); g.font = `800 ${m.size ?? 34}px CapFont, Inter`; const lines = m.text.split('\n'); const bw = Math.max(...lines.map(l => g.measureText(l).width)) + 50, bh = lines.length * (m.size ?? 34) * 1.25 + 30;
    g.fillStyle = m.col ?? '#ffffff'; g.beginPath(); g.roundRect(24, y, bw, bh, 24); g.fill(); g.lineWidth = 4; g.strokeStyle = '#c8d0dc'; g.stroke();
    lines.forEach((l, i) => TK.text(g, l, 48, y + 34 + i * (m.size ?? 34) * 1.25, m.size ?? 34, m.fg ?? '#1a2030', { align: 'left', weight: 800 }));
    if (m.check) { g.fillStyle = '#2aa84a'; g.beginPath(); g.arc(bw + 50, y + bh / 2, 22, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(bw + 40, y + bh / 2); g.lineTo(bw + 48, y + bh / 2 + 8); g.lineTo(bw + 62, y + bh / 2 - 8); g.stroke(); }
    g.restore(); y += bh + 22; });
}; }
const knock = (t, t0) => { if (t < t0 || t > t0 + .35) return; const k = (t - t0) / .35; E.bigText('¡TOC!', W / 2 + 240 + Math.sin(t0 * 7) * 60, 420 + Math.cos(t0 * 5) * 90, 110, { scale: backOut(t0, t0 + .12, t), alpha: 1 - ss(.7, 1, k), color: '#ffffff', rot: .1 }); };
function doorSay(s, x, y, t0, t, o = {}) { if (t < t0) return; const k = backOut(t0, t0 + .2, t); const size = o.size ?? 70; ctx.save(); ctx.translate(x + Math.sin(t * 30) * (o.jit ?? 0), y); ctx.scale(k, k); ctx.rotate(o.rot ?? .03);
  ctx.font = `900 ${size}px CapFont, Inter`; const lines = s.split('\n'); const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 100, h = size * (lines.length * 1.15 + .7);
  ctx.beginPath(); const spikes = 18; for (let i = 0; i <= spikes * 2; i++) { const an = i / (spikes * 2) * Math.PI * 2, rr = i % 2 ? 1 : 1.12; ctx.lineTo(Math.cos(an) * w / 2 * rr, Math.sin(an) * h / 2 * rr); }
  ctx.closePath(); ctx.fillStyle = o.bg ?? '#1a1420'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = o.ring ?? '#ff3a4a'; ctx.stroke();
  lines.forEach((l, i) => TK.text(ctx, l, 0, (i - (lines.length - 1) / 2) * size * 1.15 + 4, size, o.col ?? '#ffffff')); ctx.restore(); }
const coldTint = (a) => { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = a; ctx.fillStyle = '#7aa8ff'; ctx.fillRect(0, 0, W, H); ctx.restore(); };

const ENV = {
  room: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff6ec', hemiGround: '#8a6a50', hemiI: 1.25, sunI: 1.5, sunColor: '#fff2dd', sunDir: [.4, .9, .9], exposure: 1.12, tint: '#fff8f0' },
  night: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#6a7ac0', hemiGround: '#1a1a26', hemiI: .7, sunI: .55, sunColor: '#90a8ff', sunDir: [.4, .9, .9], exposure: 1.15, tint: '#c4d0ff' },
  sunny: { skyTop: '#2f7ee0', skyBot: '#cfe8ff', fog: ['#cfe8ff', 50, 260], hemiSky: '#c7e2ff', hemiGround: '#7a6a50', hemiI: 1.2, sunI: 2.4, sunDir: [-.6, 1, .55], exposure: 1.08, tint: '#ffffff' },
  storm: { skyTop: '#2a3040', skyBot: '#6a7488', fog: ['#5a6478', 30, 160], hemiSky: '#9aa4c0', hemiGround: '#3a3a40', hemiI: 1.0, sunI: .8, sunColor: '#c8d0e8', sunDir: [-.6, 1, .55], exposure: 1.1, tint: '#d8e0f0' },
  office: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#f4fff8', hemiGround: '#8a9a90', hemiI: 1.25, sunI: 1.5, sunColor: '#ffffff', sunDir: [.4, .9, .9], exposure: 1.1, tint: '#ffffff' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const SUNC = { ST: v3(0, 0, 2) };
const night = (on, ph = 0) => { setSky(on); roomLt.intensity = on ? 2.5 : 10; R.lampLight.intensity = on ? .8 : 6; phoneLt.intensity = ph; ph3scr.color.set(ph > 0 ? '#ff6a7a' : '#202838'); };

// ===================== SHOTS =====================
// 0 — "¡El mensaje que llegó desde su propio teléfono!" night, the phone lights up her face in bed
const C1 = CUT(1), tPro = T(0, 'propio');
S(0, C1, 'BR', 'night', (t, lt) => {
  only(BR, sofia); night(true, 0); drawGap(t, false); glowLt.position.set(2.2, 1.6, .2); glowLt.intensity = 6;
  sofia.set(2.4, .55, -.6); sofia.draw({ face: t > tPro ? 'scared' : 'worried', facing: -1, look: [-.4, .5], armL: [70, 80], armR: [-60, -80], legL: [85, -85], legR: [80, -80], blink: bl(t, 1), extra: phoneInHand(1) });
  const k = easeOut(0, C1, lt); E.cam(v3(lerp(.8, 1.4, k), 2.0, lerp(4.6, 3.6, k)), v3(2.3, 1.75, -.6), 42, lerp(-4, -1, k)); lens = { focus: 3.6, blur: 10 };
  fx = (t) => { TK.title(t, ['EL MENSAJE', 'DE SU PROPIO', 'TELÉFONO'], C1 - .1, ['#ffffff', '#ffffff', '#ff4a5a'], 260, 112); TK.notif(W / 2 + 190, 640 + Math.sin(t * 5) * 6, backOut(.3, .5, t), 'MENSAJE', '#e0261c'); E.vignette(.5); };
});
// 1 — "Sofía recibió un mensaje de un número desconocido: «Mañana va a llover. Lleva paraguas»." the first message
const C2 = CUT(2), tDes = T(1, 'desconocido:'), tMan = T(1, '«mañana'), tPar = T(1, 'lleva');
S(C1, C2, 'BR', 'room', (t, lt) => {
  only(BR, sofia); night(false); drawGap(t, false);
  sofia.set(-.4, 0, .2); sofia.draw({ face: t > tMan ? 'think' : 'neutral', facing: 1, look: [.5, .6], armL: [20, 10], armR: [-25, -130], blink: bl(t, 1), extra: phoneInHand(0) });
  const k = easeOut(0, C2 - C1, lt); E.cam(v3(lerp(-.6, -.2, k), 1.95, lerp(4.4, 3.8, k)), v3(-.05, 1.35, -.2), 42, 0); lens = { focus: 3.8, blur: 9 };
  fx = (t) => { const a = backOut(C1 + .1, C1 + .4, t); TK.phone(W - 230, 520, 340, chat([{ text: 'Mañana va\na llover.', a: ss(tMan - .1, tMan + .1, t), size: 32 }, { text: 'Lleva paraguas', a: ss(tPar - .1, tPar + .1, t), size: 32 }]), { rot: .05, scale: a });
    if (t > tDes - .05 && t < tMan) F.pill('NÚMERO DESCONOCIDO', W / 2, 220, 64, '#3a3a5a', tDes - .05, t); };
});
// 2a — "El cielo estaba despejado," sunny street, she looks up, shrugs
const tPer = T(2, 'pero'), tTor = T(2, 'tormenta.'), C3 = CUT(3);
S(C2, tPer, 'ST', 'sunny', (t, lt) => {
  only(ST, sofia); clouds.forEach(c => c.visible = false);
  sofia.set(0, 0, 2); sofia.draw({ face: 'smug', facing: 1, look: [0, -1], armL: [40, -110], armR: [-40, 110], blink: bl(t, 1) });
  E.cam(v3(.3, 1.4, 6.4), v3(0, 2.4, 0), 44, 0); lens = { focus: 4.4, blur: 4 };
  fx = (t) => { F.pill('DESPEJADO', W / 2, 300, 90, '#3a9aff', T(2, 'despejado,') - .05, t); };
});
// 2b — "pero al día siguiente cayó una tormenta." storm, rain, she's dry under the umbrella
S(tPer, C3, 'ST', 'storm', (t, lt) => {
  only(ST, sofia); clouds.forEach((c, i) => { c.visible = true; c.position.x = -20 + i * 8 + Math.sin(t * .3 + i) * 2; });
  sofia.set(lerp(-.6, .4, easeOut(0, C3 - tPer, lt)), 0, 2); sofia.draw(Object.assign(E.walkPose(lt, 1.1, .6), { face: t > tTor ? 'smug' : 'awe', facing: 1, look: [0, -.6], armL: [30, 10], armR: [-60, -100], extra: umbrella(0) }));
  E.cam(v3(.4, 1.8, 6.6), v3(0, 1.9, 1.2), 44, shake(t, tTor, .8, .4)); lens = { focus: 4.6, blur: 5 };
  fx = (t) => { F.fallLines(t, .9, 70, '200,220,255'); if (Math.floor(t * 7) % 9 === 0) E.flash(.25); if (t > tTor - .05) TK.stamp('¡TORMENTA!', W / 2, 300, 110, tTor - .05, t, -.06, '#2a5ad8'); };
}, { hard: true });
// 3 — "Después llegó otro: «Tu jefe te va a felicitar»... y así fue." office, the boss congratulates her
const C4 = CUT(4), tJef = T(3, '«tu'), tAsi = T(3, 'así');
S(C3, C4, 'OF', 'office', (t, lt) => {
  only(OF, sofia, jefe); const boss = t > tAsi - .3;
  sofia.set(-.9, 0, -.6); sofia.draw({ face: boss ? 'happy' : 'think', facing: 1, look: [1, .2], armL: [20, 10], armR: [-25, -130], blink: bl(t, 1), extra: boss ? null : phoneInHand(0) });
  jefe.set(1.0, 0, -.3); jefe.draw({ face: boss ? 'happy' : 'neutral', facing: -1, look: [-1, 0], armL: boss ? [120, -40] : [10, 10], armR: [-20, -10], blink: bl(t, 2), talk: boss ? talk(t, tAsi - .3, C4) : 0 });
  const k = easeOut(0, C4 - C3, lt); E.cam(v3(lerp(-.4, .2, k), 2.0, lerp(5.8, 5.0, k)), v3(0, 1.45, -.4), 42, 0); lens = { focus: 5.2, blur: 7 };
  fx = (t) => { if (t < tAsi - .2) TK.phone(W / 2, 560, 380, chat([{ text: 'Tu jefe te va\na felicitar 👔', a: ss(tJef - .1, tJef + .1, t) }]), { rot: -.04, scale: backOut(C3, C3 + .3, t) * (1 - ss(tAsi - .4, tAsi - .2, t)) });
    if (t > tAsi - .1) { TK.stamp('¡FELICIDADES!', W / 2, 300, 100, tAsi - .1, t, .05, '#2aa84a'); E.srand(9); for (let i = 0; i < 40; i++) { const x = E.rr(0, W), y = ((t - tAsi) * E.rr(300, 600) + E.rr(-300, 0)); ctx.save(); ctx.translate(x + Math.sin(t * 4 + i) * 20, y); ctx.rotate(t * 5 + i); ctx.fillStyle = ['#ffd23f', '#e85a8a', '#3a9aff', '#2aa84a'][i % 4]; ctx.fillRect(-10, -6, 20, 12); ctx.restore(); } } };
});
// 4 — "Cada mensaje se cumplía al pie de la letra." the whole chat, every message checked
const C5 = CUT(5), tCum = T(4, 'cumplía');
S(C4, C5, 'BR', 'room', (t, lt) => {
  only(BR, sofia); night(false); drawGap(t, false);
  sofia.set(-1.6, 0, -.4); sofia.draw({ face: 'smug', facing: 1, look: [1, .2], armL: [40, -110], armR: [-25, -130], blink: bl(t, 1), extra: phoneInHand(0) });
  E.cam(v3(-.7, 1.95, lerp(4.4, 3.9, easeOut(0, C5 - C4, lt))), v3(-1.2, 1.35, -.4), 42, 0); lens = { focus: 4, blur: 10 };
  fx = (t) => { const c = (i) => ss(tCum + i * .25 - .1, tCum + i * .25 + .1, t) > .5;
    TK.phone(W - 250, 560, 380, chat([{ text: 'Va a llover', a: 1, check: c(0), size: 30 }, { text: 'Tu jefe te\nfelicitará', a: 1, check: c(1), size: 30 }, { text: 'Perderás el bus', a: 1, check: c(2), size: 30 }, { text: 'Hallarás $20', a: 1, check: c(3), size: 30 }], {}), { rot: .04, scale: backOut(C4, C4 + .3, t) });
    if (t > tCum + .9) TK.stamp('100% CIERTO', W / 2, 250, 96, tCum + .9, t, -.05, '#2aa84a'); };
});
// 5 — "Hasta que una noche llegó uno diferente:" night, the phone buzzes red on the nightstand
const C6 = CUT(6), tDif = T(5, 'diferente:');
S(C5, C6, 'BR', 'night', (t, lt) => {
  only(BR, sofia); const buzz = t > tDif - .4; night(true, buzz ? 6 + 4 * Math.sin(t * 20) : 0); drawGap(t, false); glowLt.intensity = 0;
  phone3.position.x = .75 + (buzz ? Math.sin(t * 60) * .012 : 0);
  sofia.set(2.4, .55, -.4); sofia.draw(Object.assign({}, E.POSES.lie, { face: 'sleep', rot: 82 }));
  sofia.set(2.0, .95, -.6);
  const k = easeOut(0, C6 - C5, lt); E.cam(v3(lerp(-.4, .2, k), lerp(1.8, 1.5, k), lerp(2.2, 1.1, k)), v3(.75, .8, -2.3), 44, lerp(4, 0, k)); lens = { focus: lerp(3.3, 2.3, k), blur: 10 };
  fx = (t) => { if (buzz) { for (const s of [-1, 1]) { const [px, py] = TK.toScreen(.75, .8, -2.3); ctx.save(); ctx.strokeStyle = '#ff4a5a'; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(px, py, 70 + i * 34 + (t * 120 % 34), s > 0 ? -.5 : Math.PI - .5, s > 0 ? .5 : Math.PI + .5); ctx.stroke(); } ctx.restore(); } }
    if (t > tDif - .05) F.pill('UNO DIFERENTE', W / 2, 300, 88, '#c8203a', tDif - .05, t); E.vignette(.55); };
});
// 6 — "«Pase lo que pase, no abras la puerta»." the red message, huge
const C7 = CUT(7), tNo = T(6, 'no'), tPue = T(6, 'puerta».');
S(C6, C7, 'BR', 'night', (t, lt) => {
  only(BR, sofia); night(true, 3); drawGap(t, false); glowLt.position.set(1.6, 1.9, .9); glowLt.intensity = 7;
  sofia.set(1.6, 0, .4); sofia.draw({ face: t > tNo ? 'scared' : 'worried', facing: -1, look: [-.3, .7], armL: [20, 10], armR: [-25, -130], blink: bl(t, 1), extra: phoneInHand(0) });
  E.cam(v3(1.6, 1.95, lerp(3.4, 2.9, easeOut(0, C7 - C6, lt))), v3(1.85, 1.4, .3), 42, 0); lens = { focus: 3, blur: 10 };
  fx = (t) => { E.vignette(.6); TK.phone(W - 270, 560, 420, chat([{ text: 'Pase lo que\npase,', a: ss(C6, C6 + .2, t), col: '#ffe0e4', size: 36 }, { text: 'NO ABRAS\nLA PUERTA', a: ss(tNo - .1, tNo + .1, t), col: '#e8263a', fg: '#ffffff', size: 48 }], { head: '#5a0a14' }), { rot: -.03, scale: backOut(C6, C6 + .3, t) * (1 + .01 * Math.sin(t * 30) * (t > tNo ? 1 : 0)) }); };
});
// 7 — "Minutos después, alguien tocó tres veces." the door, light under it, three knocks
const C8 = CUT(8), tToc = T(7, 'tocó'), kn = [tToc - .05, tToc + .28, tToc + .6];
S(C7, C8, 'BR', 'night', (t, lt) => {
  only(BR); night(true, 0); drawGap(t, t > tToc - .8, t > tToc - .5); glowLt.intensity = 0;
  R.door.position.x = 4.88 + kn.reduce((s, k) => s + shake(t, k, .03, .18), 0);
  E.cam(v3(lerp(.6, 1.6, easeOut(0, C8 - C7, lt)), 1.6, lerp(4.8, 3.8, easeOut(0, C8 - C7, lt))), v3(4.8, 1.0, 1.2), 44, kn.reduce((s, k) => s + shake(t, k, 1.2, .2), 0)); lens = { focus: 4.6, blur: 6 };
  fx = (t) => { E.vignette(.6); kn.forEach(k => knock(t, k)); if (t > T(7, 'minutos') - .05 && t < tToc - .2) F.pill('MINUTOS DESPUÉS', W / 2, 300, 76, '#3a3a5a', T(7, 'minutos') - .05, t); };
});
// 8 — "Sofía no abrió. Revisó el número otra vez... y se le heló la sangre." she backs away, checks, freezes (cold)
const C9 = CUT(9), tRev = T(8, 'revisó'), tHel = T(8, 'heló');
S(C8, C9, 'BR', 'night', (t, lt) => {
  only(BR, sofia); night(true, 2); drawGap(t, true, true); glowLt.position.set(.4, 1.9, 1.3); glowLt.intensity = t > tRev ? 6 : 0;
  sofia.set(lerp(1.5, .6, easeOut(C8, C8 + .8, t)), 0, .8); sofia.draw(t < tRev ? { face: 'scared', facing: 1, look: [1, 0], armL: [60, 90], armR: [-60, -90], lean: -10, blink: bl(t, 1) } : { face: t > tHel ? 'shock' : 'worried', facing: -1, look: [-.3, .7], armL: [20, 10], armR: [-25, -130], blink: t > tHel ? false : bl(t, 1), extra: phoneInHand(0), sticker: t > tHel ? 'sweat' : null });
  E.cam(v3(lerp(-.4, -.1, easeOut(0, C9 - C8, lt)), 1.95, lerp(4.4, 3.4, easeOut(0, C9 - C8, lt))), v3(.7, 1.35, .6), 42, 0); lens = { focus: 3.6, blur: 10 };
  fx = (t) => { E.vignette(.6); coldTint(.5 * ss(tHel - .1, tHel + .4, t)); if (t > tHel - .05) { TK.stamp('SE LE HELÓ', W / 2, 260, 100, tHel - .05, t, -.06, '#5ab0ff'); TK.stamp('LA SANGRE', W / 2, 400, 100, tHel + .2, t, .05, '#5ab0ff'); } };
});
// 9 — "Era su propio número." phone: sender number == her own contact card
const C10 = CUT(10), tSu = T(9, 'propio');
S(C9, C10, 'BR', 'night', (t, lt) => {
  only(BR, sofia); night(true, 2); drawGap(t, true, true);
  sofia.set(.6, 0, .8); sofia.draw({ face: 'shock', facing: -1, look: [-.3, .7], armL: [20, 10], armR: [-25, -130], extra: phoneInHand(0) });
  E.cam(v3(.2, 1.95, 2.6), v3(.7, 1.6, .7), 42, Math.sin(t * 30) * .3); lens = { focus: 2.2, blur: 12 };
  fx = (t) => { coldTint(.4); const a = backOut(C9, C9 + .3, t);
    TK.phone(W / 2, 640, 520, (g, w, h) => { chat([], { head: '#5a0a14', numCol: '#ff8a9a' })(g, w, h); const y0 = 260; g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(30, y0, w - 60, 330, 30); g.fill(); g.lineWidth = 5; g.strokeStyle = '#c8d0dc'; g.stroke();
      g.beginPath(); g.arc(w / 2, y0 + 90, 56, 0, 7); g.fillStyle = '#e85a8a'; g.fill(); TK.text(g, 'S', w / 2, y0 + 94, 60, '#fff'); TK.text(g, 'Mi número', w / 2, y0 + 190, 40, '#1a2030'); TK.text(g, NUM, w / 2, y0 + 260, 46, '#e8263a');
      const k = ss(tSu - .2, tSu + .2, t); if (k > 0) { g.save(); g.globalAlpha = k; g.strokeStyle = '#e8263a'; g.lineWidth = 8; g.beginPath(); g.roundRect(110, 95, w - 180, 40, 12); g.stroke(); g.beginPath(); g.roundRect(70, y0 + 230, w - 140, 60, 14); g.stroke(); TK.text(g, '=', w / 2, y0 - 60, 90, '#e8263a'); g.restore(); } }, { rot: .02, scale: a });
    if (t > tSu - .05) TK.stamp('SU PROPIO NÚMERO', W / 2, 1580, 84, tSu - .05, t, -.05, '#e0261c'); };
});
// 10a — "Y del otro lado de la puerta, se escuchó su propia voz: «Sofía, ábreme." the door speaks
const tVoz = T(10, 'voz:'), tSof = T(10, '«sofía,'), tSoy = T(10, 'soy');
S(C10, tSoy - .1, 'BR', 'night', (t, lt) => {
  only(BR); night(true, 0); drawGap(t, true, true);
  E.cam(v3(lerp(2.2, 3.0, easeOut(0, tSoy - C10, lt)), 1.5, lerp(3.4, 2.6, easeOut(0, tSoy - C10, lt))), v3(4.8, 1.2, 1.2), 44, 0); lens = { focus: 2.6, blur: 7 };
  fx = (t) => { E.vignette(.65); if (t > tVoz - .05 && t < tSof) F.pill('SU PROPIA VOZ', W / 2, 300, 80, '#c8203a', tVoz - .05, t); doorSay('SOFÍA,\nÁBREME', W / 2 - 60, 420, tSof - .05, t, { jit: 2 }); };
});
// 10b — "Soy tú»." extreme close-up on her face
S(tSoy - .1, END, 'BR', 'night', (t, lt) => {
  only(BR, sofia); night(true, 0); drawGap(t, true, true);
  sofia.set(.6, 0, .8); sofia.draw({ face: 'shock', facing: 1, look: [1, 0], armL: [60, 90], armR: [-60, -90], sticker: 'sweat' });
  E.cam(v3(.35, 1.62, lerp(2.0, 1.5, easeOut(0, END - tSoy, lt))), v3(.62, 1.5, .8), 38, shake(t, tSoy, 1.2, .4)); lens = { focus: 1.4, blur: 12 };
  fx = (t) => { coldTint(.35); E.vignette(.7); doorSay('SOY TÚ', W / 2, 330, tSoy - .05, t, { size: 130, jit: 3 }); TK.blackout(ss(END - .35, END, t)); };
}, { hard: true });

E.run({
  duration: END, sets: { BR, ST, OF }, shots, words: WD,
  render: (t, shot) => { E.aimSun(SUNC[shot.set] || v3(0, 0, 0), 20); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.3, push: .045, kick: .12 }, xfade: 4 / 30,
});
