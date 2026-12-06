// SI LA TIERRA FUERA UN CUBO, CASI TODOS MORIRÍAMOS — cartoon 3D, voz Álvaro, ~31 s.
// La Tierra se transforma en cubo, los océanos se juntan en el centro de cada cara, caminata cuesta arriba hacia
// el borde, burbujas de aire solo en el centro (bordes como el espacio), seis zonas de vida, terremotos que
// aplastan las esquinas y el cubo que vuelve a ser esfera.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as SPK from './space.js';
import * as F from './fx2d.js';
import { Toon, INK } from './toon.js';
const { THREE, v3, ss, sss, easeOut, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
L.cine({ sat: 1.3, contrast: .38, split: 1, grain: .05, ca: 2.2 });
const { T, CUT, SEG, END, WD } = await K.timing('cubo');

// =============== the morphing planet ===============
const R = 6;
const geo = new THREE.BoxGeometry(2, 2, 2, 48, 48, 48); const P0 = geo.attributes.position.array.slice();
// k = 0 sphere, 1 cube; dent = corners pushed in (0..1), wob = shake
function morph(k, dent = 0, t = 0, wob = 0) {
  const p = geo.attributes.position; const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.set(P0[i * 3], P0[i * 3 + 1], P0[i * 3 + 2]); const s = v.clone().normalize().multiplyScalar(R * 1.12), c = v.clone().multiplyScalar(R);
    const corner = (Math.abs(v.x) * Math.abs(v.y) + Math.abs(v.y) * Math.abs(v.z) + Math.abs(v.x) * Math.abs(v.z)) / 3; const kk = clamp(k - dent * corner * 1.4);
    const q = s.lerp(c, kk); if (wob) q.multiplyScalar(1 + wob * .02 * Math.sin(t * 40 + v.x * 5 + v.y * 7)); p.setXYZ(i, q.x, q.y, q.z); }
  p.needsUpdate = true; geo.computeVertexNormals();
}
// earth-like patches (sphere look) and the cube world (oceans pooled in the centre of each face)
const earthTx = TK.canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#2f8fe0'; g.fillRect(0, 0, w, h); E.srand(4);
  for (let i = 0; i < 22; i++) { const x = E.rr(0, w), y = E.rr(0, h), r = E.rr(60, 170); g.fillStyle = '#d9c27a'; g.beginPath(); g.ellipse(x, y, r * 1.08, r * .78, E.rr(0, 3), 0, 7); g.fill(); g.fillStyle = '#4fae4c'; g.beginPath(); g.ellipse(x, y, r, r * .7, E.rr(0, 3), 0, 7); g.fill(); g.fillStyle = '#2f8a3e'; g.beginPath(); g.ellipse(x + 10, y + 8, r * .55, r * .4, E.rr(0, 3), 0, 7); g.fill(); }
  for (let i = 0; i < 60; i++) { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(E.rr(0, w), E.rr(0, h), E.rr(30, 90), E.rr(8, 20), 0, 0, 7); g.fill(); } });
const cubeTx = TK.canvasTex(1024, 1024, (g, w, h) => { const c = w / 2;
  g.fillStyle = '#b7aa98'; g.fillRect(0, 0, w, h); E.srand(9); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${E.rnd() < .5 ? '90,80,70' : '230,220,200'},.18)`; g.beginPath(); g.arc(E.rr(0, w), E.rr(0, h), E.rr(4, 22), 0, 7); g.fill(); }
  const ring = (r, col, wob = .05) => { g.fillStyle = col; g.beginPath(); for (let j = 0; j <= 80; j++) { const a = j / 80 * Math.PI * 2, rr = r * (1 + wob * Math.sin(a * 5 + r) + wob * .6 * Math.sin(a * 9)); g.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr); } g.fill(); };
  ring(w * .46, '#d9b878'); ring(w * .4, '#6fbf4c'); ring(w * .33, '#3f9a42', .06); ring(w * .26, '#7fd0f0', .04); ring(w * .22, '#2f8fe0', .03); ring(w * .12, '#1f6ab8', .03);
  for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h]]) { const gr = g.createRadialGradient(x, y, 0, x, y, w * .35); gr.addColorStop(0, 'rgba(250,252,255,.95)'); gr.addColorStop(1, 'rgba(250,252,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } });
const matE = new THREE.MeshStandardMaterial({ map: earthTx.t, roughness: .9 });
const matC = new THREE.MeshStandardMaterial({ map: cubeTx.t, roughness: .9, transparent: true, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2 });
const SP = new THREE.Group(); const spin = new THREE.Group(); SP.add(spin);
const planetE = L.pmesh(geo, matE); spin.add(planetE); const planetC = new THREE.Mesh(geo, matC); spin.add(planetC);
// air bubbles over each face centre
const airs = []; const FACES = [v3(1, 0, 0), v3(-1, 0, 0), v3(0, 1, 0), v3(0, -1, 0), v3(0, 0, 1), v3(0, 0, -1)];
FACES.forEach(n => { const m = new THREE.Mesh(new THREE.SphereGeometry(R * .62, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#9fe0ff', transparent: true, opacity: .3, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
  m.scale.y = .32; m.position.copy(n).multiplyScalar(R); m.quaternion.setFromUnitVectors(v3(0, 1, 0), n); spin.add(m); airs.push(m); });
const atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.22, 64, 48), new THREE.ShaderMaterial({ transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 } },
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
  fragmentShader: 'uniform float k; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.-abs(dot(vN,vV)), 2.); gl_FragColor = vec4(vec3(.35,.7,1.)*f*1.6*k, f*k); }' })); SP.add(atmo);
function planet(k, o = {}) { morph(k, o.dent ?? 0, o.t ?? 0, o.wob ?? 0); matC.opacity = clamp(o.cube ?? k); planetC.visible = matC.opacity > .01; airs.forEach(a => { a.visible = (o.air ?? 0) > 0; a.material.opacity = .6 * (o.air ?? 0); }); atmo.material.uniforms.k.value = o.atmo ?? (1 - k); }

// =============== FACE: walking toward the edge (ground tilts up) ===============
const FC = new THREE.Group();
const slope = new THREE.Group(); FC.add(slope);
{ const gnd = L.pmesh(new THREE.PlaneGeometry(80, 40, 1, 1), L.paint('#8fbf5a', 'grass', { scale: .35 }), false); gnd.rotation.x = -Math.PI / 2; gnd.position.x = 30; slope.add(gnd);
  E.srand(6); for (let i = 0; i < 18; i++) { const r = L.pmesh(new THREE.SphereGeometry(E.rr(.3, .8), 20, 14), L.paint('#9a8a7a', 'rockStrata', { scale: .5 })); r.scale.y = .55; r.position.set(E.rr(-4, 40), 0, E.rr(-14, -2)); slope.add(r); }
  for (let i = 0; i < 9; i++) { const tr = TK.tree(E.rr(.7, 1.1), i); tr.position.set(E.rr(-6, 24), 0, E.rr(-16, -4)); slope.add(tr); } }
// a grey vacuum edge (rock, black sky)
const ED = new THREE.Group();
{ const gnd = L.terrain(80, 60, '#a8a090', .5, 'gravel', { scale: .4 }); ED.add(gnd);
  const cliff = L.pbox(40, 30, 1, '#8a8274', 'rockStrata', { scale: .3 }); cliff.position.set(0, -15.2, -6); ED.add(cliff);
  E.srand(3); for (let i = 0; i < 14; i++) { const r = L.pmesh(new THREE.SphereGeometry(E.rr(.3, 1), 20, 14), L.paint('#c8c0b0', 'rockStrata', { scale: .5 })); r.scale.y = .5; r.position.set(E.rr(-8, 8), 0, E.rr(-5, 3)); ED.add(r); } }

// =============== cast ===============
const hiker = new Toon({ shirt: '#3fa0e0', pants: '#7a5a3a', hat: 'cap', hatColor: '#e8453c', hair: { color: '#3a2418', style: 'side' }, seed: 7 });
const cast = [hiker];
const only = (set, ...vis) => cast.forEach(c => { if (c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const bl = E.blinkAt;
const talk = (t, t0, t1) => t >= t0 && t < t1 ? .35 + .65 * Math.abs(Math.sin(t * Math.PI * 9)) : 0;

const ENV = {
  space: { skyTop: '#02030a', skyBot: '#07081a', stars: true, fog: null, hemiSky: '#8fa8e0', hemiGround: '#151020', hemiI: .8, sunI: 2.8, sunColor: '#fff2dc', sunDir: [-1, .6, .8], exposure: 1.1, tint: '#ffffff' },
  day: { skyTop: '#2f7ee0', skyBot: '#cfe8ff', fog: ['#cfe8ff', 40, 160], hemiSky: '#c7e2ff', hemiGround: '#7a6a50', hemiI: 1.2, sunI: 2.4, sunDir: [-.6, 1, .55], exposure: 1.08, tint: '#ffffff' },
  vacuum: { skyTop: '#000000', skyBot: '#05060c', stars: true, fog: null, hemiSky: '#a0a8c0', hemiGround: '#202020', hemiI: .6, sunI: 3.2, sunColor: '#ffffff', sunDir: [-.8, .6, .7], exposure: 1.05, tint: '#e8eaf0' },
};
const shots = []; const S = (a, b, set, env, update, o = {}) => shots.push({ a, b, set, env: ENV[env], update, hard: !!o.hard });
let lens = {}, fx = () => {};
const SUNC = { SP: v3(0, 0, 0), FC: v3(4, 0, 0), ED: v3(0, 0, 0) };
const faceCenter = (n) => { const w = n.clone().multiplyScalar(R).applyMatrix4(spin.matrixWorld); return TK.toScreen(w.x, w.y, w.z); };

// ===================== SHOTS =====================
// 0 — "Imagina que mañana la Tierra amanece convertida en un cubo." the Earth morphs into a cube
const C1 = CUT(1), tTie = T(0, 'tierra'), tCon = T(0, 'convertida'), tCub = T(0, 'cubo');
S(0, C1, 'SP', 'space', (t, lt) => {
  only(SP); const k = sss(tCon - .1, tCub + .3, t); planet(k, { t }); spin.rotation.set(.45, .6 + t * .25, .15);
  E.cam(v3(lerp(-2, 1, easeOut(0, C1, lt)), 2, lerp(36, 30, easeOut(0, C1, lt))), v3(0, 0, 0), 40, lerp(-6, -1, easeOut(0, 2, lt)) + shake(t, tCub, .5, .4)); lens = { focus: 30, blur: 0, inkFar: 600 };
  fx = (t) => { TK.title(t, ['¿Y SI LA TIERRA', 'FUERA UN CUBO?'], tCon - .05, ['#ffffff', '#ffd23f'], 280, 108); if (t > tCub - .05) TK.stamp('CUBO', W / 2, 340, 150, tCub - .05, t, -.08, '#ffd23f'); if (t > tCub) E.flash(.5 * Math.exp(-(t - tCub) * 8)); };
});
// 1 — "La gravedad jala todo hacia el centro, así que los océanos se juntan en el medio de cada cara."
const C2 = CUT(2), tGra = T(1, 'gravedad'), tCen = T(1, 'centro,'), tOce = T(1, 'océanos'), tCar = T(1, 'cara');
S(C1, C2, 'SP', 'space', (t, lt) => {
  only(SP); planet(1, { cube: ss(tOce - .2, tCar, t) }); spin.rotation.set(.35, .78 + (t - C1) * .08, 0);
  E.cam(v3(lerp(3, 1, easeOut(0, C2 - C1, lt)), 4, lerp(46, 40, easeOut(0, C2 - C1, lt))), v3(0, 0, 0), 40, 0); lens = { focus: 40, blur: 0, inkFar: 900 };
  fx = (t) => { spin.updateMatrixWorld(); const [cx, cy] = faceCenter(FACES[4]); const ga = ss(tGra, tGra + .3, t) * (1 - ss(tOce + .2, tOce + .5, t));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .3; SPK.arrow2d(cx + Math.cos(a) * 330, cy + Math.sin(a) * 330, cx + Math.cos(a) * 90, cy + Math.sin(a) * 90, '#ffd23f', ga, false); }
    if (t > tGra - .05) E.bigText('GRAVEDAD → CENTRO', W / 2, 300, 84, { scale: backOut(tGra - .05, tGra + .2, t), color: '#ffd23f', rot: -.02, alpha: 1 - ss(tOce - .2, tOce, t) });
    if (t > tOce - .05) E.bigText('OCÉANOS', W / 2, 300, 130, { scale: backOut(tOce - .05, tOce + .2, t), color: '#5ab8ff', rot: .03 }); if (t > tCar - .1) F.pill('EN EL MEDIO DE CADA CARA', W / 2, 430, 56, '#2f8fe0', tCar - .1, t); };
});
// 2 — "Si caminas hacia un borde, sentirías que subes una montaña cada vez más empinada." the ground tilts up as he walks
const C3 = CUT(3), tBor = T(2, 'borde,'), tMon = T(2, 'montaña'), tEmp = T(2, 'empinada');
S(C2, C3, 'FC', 'day', (t, lt) => {
  only(FC, hiker); const d = C3 - C2, a = lerp(0, .5, ss(C2 + .3, C3, t)); slope.rotation.z = a;
  const x = lt * .55; const y = Math.tan(a) * x; hiker.set(x, y, 0, y);
  hiker.draw(Object.assign(E.walkPose(t, lerp(1.1, .6, a * 2), lerp(1, .6, a * 2)), { face: a > .3 ? 'pain' : a > .12 ? 'worried' : 'content', facing: 1, lean: lerp(4, 28, a * 2), blink: bl(t, 2), sticker: a > .25 ? 'sweat' : null, stickerK: 1 }));
  E.cam(v3(x + .2, y + 1.9, 6.4), v3(x + .7, y + 1.1, 0), 42, 0); lens = { focus: 6.2, blur: 6 };
  fx = (t) => { if (t > tBor - .05) F.pill('HACIA EL BORDE →', W / 2, 290, 66, '#3fa0e0', tBor - .05, t);
    if (t > tMon - .05) { E.bigText('CUESTA ARRIBA', W / 2, 430, 104, { scale: backOut(tMon - .05, tMon + .2, t), color: '#ffd23f', rot: -.05 }); } if (t > tEmp - .05) E.bigText(`${Math.round(a * 180 / Math.PI)}°`, 860, 1500, 150, { scale: backOut(tEmp - .05, tEmp + .2, t), color: '#ffffff' }); };
});
// 3a — "Y el aire también se va al centro:" the cube with an air bubble over each face
const tAir = T(3, 'aire'), tBds = T(3, 'bordes'), tEsp = T(3, 'espacio'), C4 = CUT(4);
S(C3, tBds - .15, 'SP', 'space', (t, lt) => {
  only(SP); planet(1, { cube: 1, air: ss(tAir, tAir + .5, t), atmo: 0 }); spin.rotation.set(.5, .6 + t * .06, .2);
  E.cam(v3(0, 5, lerp(48, 42, easeOut(0, tBds - C3, lt))), v3(0, 0, 0), 40, 2); lens = { focus: 42, blur: 0, inkFar: 900 };
  fx = (t) => { if (t > tAir - .05) E.bigText('EL AIRE', W / 2, 300, 120, { scale: backOut(tAir - .05, tAir + .2, t), color: '#8fd8ff', rot: -.03 }); if (t > T(3, 'centro:') - .05) E.bigText('AL CENTRO', W / 2, 420, 110, { scale: backOut(T(3, 'centro:') - .05, T(3, 'centro:') + .2, t), color: '#ffffff', rot: .03 }); };
});
// 3b — "los bordes y las esquinas quedarían sin aire, como el espacio." at the grey edge under a black sky, gasping in a helmet
S(tBds - .15, C4, 'ED', 'vacuum', (t, lt) => {
  only(ED, hiker); hiker.set(0, 0, 1.5); hiker.draw({ face: 'scared', facing: 1, look: [-.6, -.6], armL: [120, 60], armR: [-60, -60], blink: false, extra: (g, J) => F.bubble(g, J), sticker: 'sweat', stickerK: 1 });
  E.cam(v3(lerp(1.5, .3, easeOut(0, C4 - tBds, lt)), 1.2, lerp(5.6, 4.8, easeOut(0, C4 - tBds, lt))), v3(0, 1.6, 0), 42, lerp(5, 2, easeOut(0, 2, lt))); lens = { focus: 4.4, blur: 8 };
  fx = (t) => { TK.stamp('SIN AIRE', W / 2, 330, 120, tBds, t, -.06); if (t > tEsp - .05) F.pill('COMO EL ESPACIO', W / 2, 1520, 70, '#1a1c2a', tEsp - .05, t); };
});
// 4 — "La vida solo sobreviviría en seis zonas, una en cada cara del cubo." the cube turns, six green zones counted
const C5 = CUT(5), tVid = T(4, 'vida'), tSeis = T(4, 'seis');
S(C4, C5, 'SP', 'space', (t, lt) => {
  only(SP); planet(1, { cube: 1, air: .7, atmo: 0 }); const sp = sss(tSeis - .2, C5, t); spin.rotation.set(.5 + sp * Math.PI * .5, .6 + sp * Math.PI, .2);
  E.cam(v3(0, 4, lerp(48, 44, easeOut(0, C5 - C4, lt))), v3(0, 0, 0), 40, 0); lens = { focus: 44, blur: 0, inkFar: 900 };
  fx = (t) => { spin.updateMatrixWorld(); if (t > tVid - .05) E.bigText('LA VIDA', W / 2, 300, 120, { scale: backOut(tVid - .05, tVid + .2, t), color: '#7fe07a', rot: -.03, alpha: 1 - ss(tSeis - .3, tSeis - .1, t) });
    if (t > tSeis - .1) { const n = Math.min(6, 1 + Math.floor(ss(tSeis, C5 - .3, t) * 6)); E.bigText(`${n} ZONAS`, W / 2, 300, 140, { scale: backOut(tSeis - .1, tSeis + .15, t), color: '#7fe07a', rot: .03 });
      FACES.forEach((f, i) => { const w = f.clone().applyQuaternion(spin.quaternion); if (w.z < .25 || i >= n) return; const [x, y] = faceCenter(f); const k = clamp(w.z * 1.4);
        ctx.save(); ctx.globalAlpha = k; ctx.translate(x, y); ctx.beginPath(); ctx.arc(0, 0, 56, 0, 7); ctx.fillStyle = '#7fe07a'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); E.bigText(String(i + 1), x, y + 4, 70, { color: INK, stroke: '#fff', strokeW: 8, shadow: false, alpha: k }); }); } };
});
// 5 — "Pero no duraría: la propia gravedad aplastaría las esquinas…" earthquakes, corners crushed in
const C6 = CUT(6), tDur = T(5, 'duraría:'), tApl = T(5, 'aplastaría'), tEsq = T(5, 'esquinas…');
S(C5, C6, 'SP', 'space', (t, lt) => {
  only(SP); const dn = ss(tApl - .2, C6 + .4, t); planet(1, { cube: 1, air: .5, atmo: 0, dent: dn * .55, t, wob: ss(tDur, tDur + .3, t) }); spin.rotation.set(.62, .7 + t * .05, .3);
  E.cam(v3(lerp(-2, 1, easeOut(0, C6 - C5, lt)), 6, lerp(46, 40, easeOut(0, C6 - C5, lt))), v3(0, 0, 0), 40, E.rumble(t, 1.4 * ss(tDur, tDur + .3, t))); lens = { focus: 40, blur: 0, inkFar: 900 };
  fx = (t) => { if (t > tDur - .05) TK.stamp('NO DURARÍA', W / 2, 300, 104, tDur - .05, t, -.07); if (t > tApl - .1) E.bigText('¡CRACK!', W / 2, 1520, 130, { scale: backOut(tApl - .1, tApl + .15, t), color: '#ff7a3a', rot: Math.sin(t * 9) * .05 });
    if (t > tApl) { spin.updateMatrixWorld(); E.srand(2); for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const w = v3(sx, sy, 1).multiplyScalar(R).applyMatrix4(spin.matrixWorld); const [x, y] = TK.toScreen(w.x, w.y, w.z); F.pulse(x, y, t, tApl + (sx + sy + 2) * .05, '255,140,60', 20, 110); } } };
});
// 6 — "…hasta convertirla otra vez en una esfera. Por eso los planetas son redondos." back to a round Earth
const tEsf = T(6, 'esfera'), tPla = T(6, 'planetas'), tRed = T(6, 'redondos');
S(C6, END, 'SP', 'space', (t, lt) => {
  only(SP); const k = 1 - sss(C6 - .1, tEsf + .4, t); planet(k, { cube: k, atmo: 1 - k, t }); spin.rotation.set(.45, .7 + t * .2, .15);
  E.cam(v3(lerp(1, -1, sss(0, END - C6, lt)), 2, lerp(38, 34, easeOut(0, END - C6, lt))), v3(0, 0, 0), 40, 0); lens = { focus: 34, blur: 0, inkFar: 600 };
  fx = (t) => { if (t > tEsf - .05 && t < tPla - .1) E.bigText('ESFERA', W / 2, 300, 140, { scale: backOut(tEsf - .05, tEsf + .2, t), color: '#ffffff', rot: -.03 });
    if (t > tPla - .1) { E.bigText('POR ESO SON', W / 2, 270, 96, { scale: backOut(tPla - .1, tPla + .15, t), color: '#ffffff', rot: -.02 }); E.bigText('REDONDOS', W / 2, 390, 130, { scale: backOut(tRed - .05, tRed + .2, t), color: '#ffd23f', rot: .03, alpha: t > tRed - .05 ? 1 : 0 }); }
    TK.blackout(ss(END - .4, END, t)); };
});

E.run({
  duration: END, sets: { SP, FC, ED }, shots, words: WD,
  render: (t, shot) => { E.aimSun(SUNC[shot.set] || v3(0, 0, 0), shot.set === 'SP' ? 30 : 20); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => fx(t),
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: 1.3, push: .045, kick: .12 }, xfade: 4 / 30,
});
