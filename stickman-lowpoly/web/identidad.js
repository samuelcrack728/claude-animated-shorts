// ¿Y SI NADIE SUPIERA QUIÉN ERES? — cartoon 3D. He wakes up happy… his family doesn't know him, his friends walk past,
// his own photos show someone else, his ID is the only link left, he fades out of the family picture. Final question.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
const { WD, T, CUT, SEG, END } = await K.timing('identidad');

// ---------- HOUSE (bedroom / living room) ----------
const R = TK.room({ wall: '#f2c48d', floor: '#a8724a', blanket: '#3fa0e0', lampI: 6 }); const HS = R.G;
const sky = (top, bot) => { const { g, t: tx } = R.sky.userData; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(180, 80, 34, 0, 7); g.fill(); tx.needsUpdate = true; };
sky('#5ab0ff', '#d8f0ff');
// framed family photo over the bed: 3 faces, the middle one is HIM (he can fade out of it)
const pic = TK.board(360, 260, 1.7, null); pic.position.set(2.4, 3.3, -2.86); HS.add(pic);
function face2D(g, x, y, r, o = {}) {
  g.save(); g.translate(x, y); g.globalAlpha = o.a ?? 1;
  g.fillStyle = o.shirt ?? '#3fa0e0'; g.beginPath(); g.ellipse(0, r * 1.75, r * 1.05, r * .85, 0, Math.PI, 0); g.fill();
  g.fillStyle = '#fbf9f5'; g.beginPath(); g.ellipse(0, 0, r * .92, r, 0, 0, 7); g.fill(); g.lineWidth = r * .1; g.strokeStyle = INK; g.stroke();
  g.fillStyle = o.hair ?? '#3a2618'; g.beginPath(); g.ellipse(0, -r * .1, r * .94, r * 1.02, 0, Math.PI * 1.08, Math.PI * 1.92); g.closePath(); g.fill();
  g.fillStyle = INK; for (const dx of [-.33, .33]) { g.beginPath(); g.ellipse(dx * r, r * .05, r * .09, r * .15, 0, 0, 7); g.fill(); }
  g.lineWidth = r * .09; g.beginPath(); g.arc(0, r * .35, r * .28, .2, Math.PI - .2); g.stroke();
  g.restore();
}
const ME = { shirt: '#ff7a3a', hair: '#3a2618' }, STRANGER = { shirt: '#7a5ad8', hair: '#d8a030' };
function drawPic(meA = 1) {
  const { g, t: tx } = pic.userData; g.fillStyle = '#6b4428'; g.fillRect(0, 0, 360, 260); g.fillStyle = '#9fd8ff'; g.fillRect(16, 16, 328, 228);
  g.fillStyle = '#8fd07a'; g.fillRect(16, 190, 328, 54);
  face2D(g, 90, 120, 38, { shirt: '#e05a8a', hair: '#7a4a20' }); face2D(g, 180, 112, 42, Object.assign({ a: meA }, ME)); face2D(g, 270, 122, 38, { shirt: '#3a6ad8', hair: '#555' });
  tx.needsUpdate = true;
}
drawPic();
// living-room table (used when the parents don't recognise him)
const table = new THREE.Group(); table.position.set(-1.6, 0, -.6); HS.add(table);
{ const top = L.rbox(2.4, .12, 1.3, .05, '#c89a66', 'wood'); top.position.y = 1.0; table.add(top);
  for (const x of [-1, 1]) for (const z of [-.5, .5]) { const lg = L.pbox(.09, 1.0, .09, '#6b4428', 'wood'); lg.position.set(x, .5, z); table.add(lg); }
  const mug = L.pmesh(new THREE.CylinderGeometry(.1, .09, .2, 14), L.paint('#ffffff', 'grain')); mug.position.set(-.5, 1.16, .1); table.add(mug);
  const plate = L.pmesh(new THREE.CylinderGeometry(.22, .2, .03, 20), L.paint('#f4f4f4', 'grain')); plate.position.set(.4, 1.08, .1); table.add(plate); }

// ---------- STREET ----------
const C = TK.city({ seed: 11, tall: 30 }); const ST = C.G;

// ---------- cast ----------
const me = new Toon({ shirt: '#ff7a3a', pants: '#2e3c64', hair: { color: '#3a2618', style: 'side' }, seed: 5 });
const mom = new Toon({ shirt: '#e05a8a', pants: '#5a3a5a', hair: { color: '#7a4a20', style: 'bun' }, seed: 4 });
const dad = new Toon({ shirt: '#3a6ad8', pants: '#3a3138', glasses: true, hair: { color: '#555', style: 'side' }, beard: '#555', build: 'stout', seed: 9 });
const f1 = new Toon({ shirt: '#5abf6a', pants: '#3a3138', hat: 'cap', hatColor: '#f2c230', seed: 8 });
const f2 = new Toon({ shirt: '#f2c230', pants: '#4a3b30', hair: { color: '#1e1a1c', style: 'spiky' }, seed: 2 });
const clerk = new Toon({ shirt: '#8a96a8', pants: '#2a2a34', collar: '#ffffff', tie: '#d8323c', glasses: true, hair: { color: '#888', style: 'side' }, seed: 3 });
const cast = [me, mom, dad, f1, f2, clerk];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); c.sprite.material.opacity = 1; });
const lie = (c, p) => { c.set(1.45, 1.12, -1.25); c.draw(Object.assign({ rot: -90, armL: [20, 10], armR: [-20, -10] }, p)); };
const idInHand = (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x + 10, y - 30); g.rotate(-.15); g.fillStyle = '#fffaf0'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(-44, -30, 88, 60, 8); g.fill(); g.stroke(); g.fillStyle = '#2a6ad8'; g.fillRect(-44, -30, 88, 14); g.fillStyle = '#ffc89a'; g.fillRect(-36, -10, 24, 30); g.restore(); };

const ENV = {
  room: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#fff4e6', hemiGround: '#8a9a90', hemiI: 1.35, sunI: 1.6, sunColor: '#fff2dd', sunDir: [.5, .9, .9], exposure: 1.0, tint: '#fff8f0' },
  cold: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#a8b8e0', hemiGround: '#3a4050', hemiI: 1.0, sunI: .9, sunColor: '#b8c8ff', sunDir: [.5, .9, .9], exposure: 1.0, tint: '#d8e0ff' },
  dark: { skyTop: '#05060c', skyBot: '#101828', fog: null, hemiSky: '#5a70b0', hemiGround: '#141018', hemiI: .55, sunI: .5, sunColor: '#8aa0ff', sunDir: [.4, .9, .9], exposure: 1.0, tint: '#b8c4ff' },
  day: { skyTop: '#3a8ee6', skyBot: '#d8ecff', fog: ['#cfe6f5', 60, 300], hemiSky: '#cfe4ff', hemiGround: '#8a8a7a', hemiI: 1.2, sunI: 2.9, sunColor: '#fff0d4', sunDir: [-.6, 1, .8], exposure: 1.0, tint: '#fff6ea' },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update });
let lens = {}, fx = () => {};

// A — HOOK: "Imagina despertar mañana y descubrir que absolutamente nadie sabe quién eres..."
// alarm rings, he jumps awake happy; at "nadie" the room goes cold and question marks pop
const A2 = CUT(1), tDesp = T(0, 'despertar'), tNad = T(0, 'nadie'), tQui = T(0, 'quién');
S(0, A2, 'HS', 'room', (t, lt) => {
  only(HS, me); table.visible = false; drawPic(); R.lampLight.intensity = 6;
  if (t < tDesp + .25) lie(me, { face: t < .5 ? 'sleep' : 'shock', mouthOpen: .5, squash: shake(t, .5, .08, .3), blink: false });
  else { me.set(.9, 0, -.2); me.draw({ face: t > tNad ? 'worried' : 'happy', facing: 1, armL: t > tNad ? [40, 60] : [160, 10], armR: t > tNad ? [-40, -60] : [-160, -10], look: t > tNad ? [-1, 0] : [0, 0], squash: shake(t, tDesp + .25, .06, .3), blink: E.blinkAt(t, 2) }); }
  const k = easeOut(0, A2, t), lyin = t < tDesp + .25; E.cam(v3(lyin ? 1.0 : lerp(-.4, .4, k), lyin ? 2.2 : 1.7, lyin ? 4.6 : lerp(5.4, 4.0, k)), lyin ? v3(1.0, 1.0, -1.2) : v3(.9, 1.25, -.4), 42, t > tNad ? 3 : 0);
  lens = { focus: 4.6, blur: 8, sat: t > tNad ? .7 : 1 };
  fx = (t) => {
    // alarm clock rattling in the corner for the first second
    if (t < tDesp + .3) { const j = Math.sin(t * 70) * 8; ctx.save(); ctx.translate(800 + j, 700); ctx.rotate(Math.sin(t * 60) * .08); ctx.beginPath(); ctx.arc(0, 0, 90, 0, 7); ctx.fillStyle = '#e0261c'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 66, 0, 7); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -46); ctx.moveTo(0, 0); ctx.lineTo(34, 10); ctx.stroke();
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 62, -78, 30, 0, 7); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.stroke(); } ctx.restore(); TK.sticker('¡RIIING!', 820, 880, 80, '#ffffff', 0, t, -.15); }
    TK.title(t, ['¿Y SI NADIE', 'SUPIERA QUIÉN', 'ERES?'], A2, ['#ffffff', '#ffd23f', '#ff5a5a'], 280, 104);
    if (t < .15) E.flash(1 - t / .15);
    if (t > tQui) TK.sticker('?', W / 2 + 230, 820, 160, '#ffd23f', tQui, t, .12);
  };
});
// B — "Tu familia no te reconocería.": breakfast table, mom & dad stare in fear
const B2 = CUT(2), tFam = T(1, 'familia'), tRec = T(1, 'reconocería');
S(A2, B2, 'HS', 'cold', (t, lt) => {
  only(HS, me, mom, dad); table.visible = true; R.lampLight.intensity = 4;
  me.set(.7, 0, .6); me.draw({ face: t > tRec ? 'shock' : 'happy', facing: -1, armL: t > tRec ? [30, 40] : [130, 20], armR: [-20, -20], blink: E.blinkAt(t, 1), squash: shake(t, tRec, .05, .3) });
  mom.set(-1.9, 0, -.9); mom.draw({ face: t > tFam + .2 ? 'scared' : 'neutral', facing: 1, look: [1, 0], armL: [70, 80], armR: [-70, -80], blink: E.blinkAt(t, 3) });
  dad.set(-.8, 0, -1.3); dad.draw({ face: t > tFam + .4 ? 'stern' : 'neutral', facing: 1, look: [1, 0], armL: [20, 20], armR: [-120, -40], blink: E.blinkAt(t, 4) });
  const k = sss(A2, B2, t); E.cam(v3(-.45, 1.75, lerp(7.6, 6.9, k)), v3(-.45, 1.2, -.3), 44, 0);
  lens = { focus: 7, blur: 7 };
  fx = (t) => {
    if (t > tFam + .25) { const [sx, sy] = TK.toScreen(-1.9, 2.6, -.9); TK.sticker('?', sx, sy - 40, 110, '#ffd23f', tFam + .25, t, -.1); }
    if (t > tFam + .45) { const [sx, sy] = TK.toScreen(-.8, 2.7, -1.3); TK.sticker('?', sx, sy - 40, 110, '#ffd23f', tFam + .45, t, .1); }
    if (t > tRec) { E.roundRect(W / 2 - 330, 300, 660, 150, 50); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W / 2 - 160, 448); ctx.lineTo(W / 2 - 210, 520); ctx.lineTo(W / 2 - 100, 448); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
      TK.text(ctx, '¿QUIÉN ERES TÚ?', W / 2, 378, 76, '#e0261c'); }
  };
});
// C1 — "Tus amigos te mirarían como a un completo desconocido,": street, he waves, they walk past cold
const C2s = T(2, 'y') - .1, tAmi = T(2, 'amigos'), tDes = T(2, 'desconocido');
S(B2, C2s, 'ST', 'day', (t, lt) => {
  only(ST, me, f1, f2);
  me.set(-.6, 0, 5.8); me.draw({ face: t > tDes ? 'sad' : 'happy', facing: 1, armL: t < tDes ? [160 + Math.sin(t * 14) * 20, 10] : [15, 10], armR: [-15, -10], blink: E.blinkAt(t, 2) });
  const wx = lerp(3.2, -2.6, (t - B2) / (C2s + .3 - B2));
  for (const [c, dz, ph] of [[f1, 0, 0], [f2, -1.1, .4]]) { c.set(wx + (dz ? .9 : 0), 0, 4.6 + dz * .6); c.draw(Object.assign(E.walkPose(t + ph, 1.1), { face: t > tAmi + .2 ? 'smug' : 'neutral', facing: -1, look: t > tAmi + .2 ? [-1, 0] : [0, 0], blink: E.blinkAt(t, 3 + dz) })); }
  const k = sss(B2, C2s, t); E.cam(v3(lerp(.3, 0, k), 1.75, lerp(12.4, 11.4, k)), v3(0, 1.2, 5), 42, 0);
  lens = { focus: 6.4, blur: 8 };
  fx = (t) => { if (t > tDes) TK.stamp('DESCONOCIDO', W / 2, 330, 96, tDes, t, -.08); };
});
// C2 — "...y hasta tus propias fotografías parecerían pertenecerle a otra persona.": gallery photos morph into a stranger
const C3 = CUT(3), tFot = T(2, 'fotografías'), tOtra = T(2, 'otra');
S(C2s, C3, 'ST', 'day', (t, lt) => {
  only(ST, me);
  me.set(-.22, 0, 2.2); me.draw({ face: t > tOtra ? 'shock' : 'think', facing: 1, look: [.3, -.5], armL: [60, 70], armR: [70, 60], squash: shake(t, tOtra, .06, .3), blink: E.blinkAt(t, 1),
    extra: (g, J) => { const [x, y] = J.arms[1][2]; g.save(); g.translate(x, y - 24); g.fillStyle = '#16141c'; g.beginPath(); g.roundRect(-20, -38, 40, 70, 9); g.fill(); g.fillStyle = '#7fe6ff'; g.beginPath(); g.roundRect(-15, -32, 30, 56, 5); g.fill(); g.restore(); } });
  E.cam(v3(.5, 1.6, 5.0), v3(0, 1.45, 2.2), 40, 0); lens = { focus: 2.8, blur: 12 };
  fx = (t) => {
    const s = easeOut(C2s - .05, C2s + .3, t); const m = ss(tOtra - .25, tOtra + .2, t);
    TK.phone(W / 2 + 200, lerp(2000, 560, s), 340, (g, w, h) => {
      g.fillStyle = '#f3f5fa'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a4aa0'; g.fillRect(0, 0, w, 120); TK.text(g, 'MIS FOTOS', w / 2, 66, 44, '#fff');
      const cw = w / 2;
      for (let i = 0; i < 6; i++) { const x = cw * (i % 2) + cw / 2, y = 120 + cw * .55 + Math.floor(i / 2) * cw * 1.05, d = i * .06, mm = clamp((m - d) / .7);
        g.fillStyle = ['#9fd0ff', '#ffd27a', '#b8e6a0', '#f4a6c0', '#c8b8ff', '#ffb88a'][i]; g.fillRect(x - cw * .44, y - cw * .44, cw * .88, cw * .88);
        face2D(g, x, y - cw * .06, cw * .2, mm > .5 ? STRANGER : ME);
        if (mm > 0 && mm < 1) { g.fillStyle = `rgba(255,255,255,${1 - Math.abs(mm - .5) * 2})`; g.fillRect(x - cw * .44, y - cw * .44, cw * .88, cw * .88); } }
    }, { rot: -.04 });
    if (t > tOtra) { TK.sticker('¿¡ESTE NO SOY YO!?', W / 2, 150, 76, '#ffd23f', tOtra, t, -.05); if (t < tOtra + .3) E.glitch(t, .6); }
  };
});
// D — "Intentarías demostrar quién eres, pero tus documentos serían lo único que te conectaría con tu antigua vida.": ID card = the only thread left
const D4 = CUT(4), tDem = T(3, 'demostrar'), tDoc = T(3, 'documentos'), tUni = T(3, 'único'), tCon = T(3, 'conectaría');
S(C3, D4, 'HS', 'room', (t, lt) => {
  only(HS, me, mom); table.visible = true; R.lampLight.intensity = 5;
  me.set(.6, 0, .8); me.draw({ face: t > tDoc ? 'stern' : 'worried', facing: -1, armL: t > tDoc ? [120, 30] : [140, 40], armR: [-30, -40], extra: t > tDoc ? idInHand : null, blink: E.blinkAt(t, 2), squash: shake(t, tDoc, .04, .25) });
  mom.set(-1.6, 0, -.2); mom.draw({ face: t > tUni ? 'think' : 'scared', facing: 1, look: [1, 0], armL: [70, 80], armR: [-70, -80], blink: E.blinkAt(t, 5) });
  const k = sss(C3, D4, t); E.cam(v3(lerp(-.7, -.4, k), 1.7, lerp(7.0, 6.2, k)), v3(-.5, 1.25, .2), 44, 0);
  lens = { focus: 6, blur: 8 };
  fx = (t) => {
    const s = backOut(tDoc, tDoc + .3, t); if (s <= 0) return;
    ctx.save(); ctx.translate(W / 2, 520); ctx.rotate(-.05); ctx.scale(s, s);
    ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 30; E.roundRect(-330, -200, 660, 400, 36); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
    ctx.save(); E.roundRect(-330, -200, 660, 400, 36); ctx.clip(); ctx.fillStyle = '#2a6ad8'; ctx.fillRect(-330, -200, 660, 90); ctx.restore();
    TK.text(ctx, 'DOCUMENTO DE IDENTIDAD', 0, -152, 40, '#fff');
    ctx.fillStyle = '#9fd0ff'; ctx.fillRect(-290, -80, 200, 240); face2D(ctx, -190, 10, 56, ME); ctx.lineWidth = 6; ctx.strokeRect(-290, -80, 200, 240);
    ctx.fillStyle = '#c8ccd6'; for (let i = 0; i < 4; i++) ctx.fillRect(-60, -60 + i * 55, 320 - i * 40, 22);
    ctx.restore();
    if (t > tUni) TK.stamp('ÚNICA PRUEBA', W / 2, 860, 80, tUni, t, .06, '#2a9a4a');
    if (t > tCon) { const k = ss(tCon, tCon + .5, t); ctx.save(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 10; ctx.setLineDash([22, 14]); ctx.lineDashOffset = -t * 60; ctx.beginPath(); ctx.moveTo(W / 2 + 200, 640); ctx.lineTo(lerp(W / 2 + 200, 900, k), lerp(640, 230, k)); ctx.stroke(); ctx.restore();
      if (k > .9) TK.thought('family', 900, 210, .9, t); }
  };
});
// E — "Y lo peor es que, aunque tú recuerdes perfectamente a todos... para ellos, nunca has existido.": memories around him, then he fades out of the family photo
const E5 = CUT(5), tRecu = T(4, 'recuerdes'), tTod = T(4, 'todos'), tNun = T(4, 'nunca'), tExi = T(4, 'existido');
S(D4, E5, 'HS', 'room', (t, lt) => {
  only(HS, me); table.visible = false; R.lampLight.intensity = lerp(6, 2.5, ss(tNun, tExi, t));
  const fade = ss(tNun, tExi + .5, t); drawPic(1 - fade);
  me.set(.5, 0, .7); me.draw({ face: t > tNun ? 'sad' : t > tRecu ? 'content' : 'think', facing: -1, look: [.5, -1], armL: [15, 10], armR: [-15, -10], blink: E.blinkAt(t, 3) });
  me.sprite.material.opacity = 1 - fade * .85;
  const k = sss(tNun - .3, E5, t); E.cam(v3(lerp(.4, 1.6, k), lerp(1.7, 2.3, k), lerp(5.6, 4.2, k)), v3(lerp(1.4, 2.2, k), lerp(1.5, 2.6, k), -1.8), 42, 0);
  lens = { focus: 4.4, blur: 6, sat: lerp(1, .5, fade) };
  fx = (t) => {
    if (t > tRecu && t < tNun + .2) { const pop = 1 - ss(tNun - .05, tNun + .15, t); [['family', 230, 520], ['heart', 840, 470], ['house', 260, 860]].forEach(([k2, x, y], i) => { const s2 = backOut(tRecu + i * .2, tRecu + i * .2 + .25, t) * pop; if (s2 > 0) TK.thought(k2, x, y, .9 * s2, t); }); }
    if (t > tExi) TK.stamp('NUNCA EXISTIÓ', W / 2, 330, 96, tExi, t, -.08);
  };
});
// F — "Pero hay una pregunta aterradora: ¿cómo demostrarías que eres tú?": dark room, single spotlight, giant question
const tPreg = T(5, 'pregunta'), tAte = T(5, 'aterradora'), tCom = T(6, 'cómo'), tTu = T(6, 'tú');
S(E5, END, 'HS', 'dark', (t, lt) => {
  only(HS, me); table.visible = false; R.lampLight.intensity = 0; drawPic(0); sky('#05081a', '#1a2450');
  me.set(0, 0, 1.2); me.draw({ face: t > tCom ? 'scared' : 'worried', facing: 1, look: [0, -.2], armL: t > tTu ? [150, 20] : [40, 50], armR: t > tTu ? [-150, -20] : [-40, -50], blink: E.blinkAt(t, 4), squash: shake(t, tAte, .05, .3) });
  const k = sss(E5, END, t); E.cam(v3(0, 1.6, lerp(5.4, 3.2, k)), v3(0, 1.35, 1.2), 42, Math.sin(t * .8) * 2);
  lens = { focus: lerp(4.2, 2, k), blur: 8, sat: .8 };
  fx = (t) => {
    // spotlight: darken everything outside a soft circle around him
    const [sx, sy] = TK.toScreen(0, 1.1, 1.2); const gr = ctx.createRadialGradient(sx, sy, 120, sx, sy, 720); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.85)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    if (t > tPreg && t < tCom) E.bigText('?', W / 2, 520, lerp(120, 380, ss(tPreg, tCom, t)), { color: '#ff5a5a', stroke: INK, rot: Math.sin(t * 3) * .08 });
    if (t > tCom) { TK.title(t - tCom, ['¿CÓMO', 'DEMOSTRARÍAS', 'QUE ERES TÚ?'], 99, ['#ffffff', '#ffd23f', '#ff5a5a'], 260, 104); if (t < tCom + .2) E.flash(1 - (t - tCom) / .2); }
    if (t > tTu + .6) TK.sticker('¡COMENTA!', W / 2, 1520, 96, '#7fe6ff', tTu + .6, t, -.05);
  };
});

E.run({
  duration: END, sets: { HS, ST }, shots, words: WD,
  render: (t, shot) => { E.aimSun(v3(0, 0, shot.set === 'ST' ? 1 : -1), shot.set === 'ST' ? 30 : 12); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.3); if (t > END - .35) E.flash((t - (END - .35)) / .35, '0,0,0'); },
  caption: (t) => L.drawWord(WD, t, 1215),
});
