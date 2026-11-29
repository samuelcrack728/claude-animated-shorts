// DEMO DEL ESTILO CARTOON 3D — personajes 2D grandes en un mundo 3D pintado, tinta, desenfoque y una palabra.
import * as E from './engine.js';
import * as L from './look.js';
import { Toon } from './toon.js';
const { THREE, v3, ss, sss, easeOut, lerp, shake } = E;
await L.loadFont();

// script + word times (demo without voice: ~3.6 words/s)
const TXT = 'En el desierto hace un calor tremendo de día, pero de noche se congela. Por eso los exploradores prenden una fogata.';
const words = []; { let t = 0.15; for (const w of TXT.split(' ')) { const d = 0.17 + w.length * 0.028; words.push({ w, s: t, e: t + d }); t += d + (/[,.]$/.test(w) ? 0.22 : 0.04); } }
const WT = (w) => words.find(x => x.w.replace(/[,.]/g, '') === w).s;
const C1 = WT('pero') - 0.1, C2 = WT('Por') - 0.1, END = words[words.length - 1].e + 0.6;

// ---------- desert set ----------
const D = new THREE.Group();
D.add(L.terrain(600, 160, '#e0a66c', 1.6, 'sand', { flatR: 14, freq: .03, scale: .35 }));
const walls = [];
for (let i = 0; i < 14; i++) { // canyon walls on both sides of a long valley
  const side = i % 2 ? 1 : -1, z = -10 - Math.floor(i / 2) * 26;
  const r = L.rockMass(16 + (i % 3) * 3, ['#c2573c', '#b44a35', '#cf6a45'][i % 3], 'rockStrata', { sy: 1.6, seed: i * 3.1, scale: .12 });
  r.position.set(side * (26 + (i % 3) * 4), 4, z); r.rotation.y = i; D.add(r); walls.push(r);
}
for (const [x, z, s] of [[-60, -170, 30], [40, -210, 36], [0, -260, 40]]) { const m = L.rockMass(s, '#c97a5a', 'rockStrata', { sy: 1.3, seed: x, scale: .08 }); m.position.set(x, 2, z); D.add(m); }
function cactus(h, seed) {
  const g = new THREE.Group(); const m = L.paint('#4e9a52', 'grain', { scale: 2 });
  const trunk = L.pmesh(new THREE.CapsuleGeometry(.32, h, 8, 16), m); trunk.position.y = h / 2 + .3; g.add(trunk);
  for (const [sx, y, len] of [[1, h * .55, h * .35], [-1, h * .4, h * .28]]) {
    const a = L.pmesh(new THREE.CapsuleGeometry(.22, .6, 6, 12), m); a.rotation.z = Math.PI / 2; a.position.set(sx * .55, y, 0); g.add(a);
    const u = L.pmesh(new THREE.CapsuleGeometry(.22, len, 6, 12), m); u.position.set(sx * .95, y + len / 2, 0); g.add(u);
  }
  g.rotation.y = seed; return g;
}
for (const [x, z, h] of [[-5.5, -6, 2.6], [6, -14, 3.2], [-9, -22, 2.4], [11, -30, 3.6], [-14, 4, 2.2], [3.2, -2.5, 1.4]]) { const c = cactus(h, x); c.position.set(x, 0, z); D.add(c); }
for (let i = 0; i < 26; i++) { E.srand(i + 9); const r = L.rockMass(E.rr(.25, .8), '#a8735a', 'grain', { seed: i, rough: .3 }); r.position.set(E.rr(-14, 14), .1, E.rr(-30, 6)); D.add(r); }
// camp (night shot)
const camp = new THREE.Group(); D.add(camp); camp.position.set(1.5, 0, -1);
{
  for (let i = 0; i < 4; i++) { const log = L.pmesh(new THREE.CylinderGeometry(.1, .12, 1.1, 10), L.paint('#6b4128', 'wood', { scale: 3 })); log.rotation.z = Math.PI / 2; log.rotation.y = i * Math.PI / 4; log.position.set(0, .12, 0); camp.add(log); }
  for (let i = 0; i < 10; i++) { const st = L.rockMass(.16, '#8a8178', 'grain', { seed: i }); st.position.set(Math.cos(i / 10 * 6.283) * .75, .06, Math.sin(i / 10 * 6.283) * .75); camp.add(st); } }
// flat cartoon flame card (2D effect sprite in the 3D world, like the characters)
const fc = document.createElement('canvas'); fc.width = 256; fc.height = 384; const fg = fc.getContext('2d');
const ftex = new THREE.CanvasTexture(fc); ftex.colorSpace = THREE.SRGBColorSpace;
const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: ftex, transparent: true, depthWrite: false, toneMapped: false }));
flame.layers.set(1); flame.center.set(.5, .06); flame.scale.set(1.0, 1.5, 1); flame.position.set(1.5, .12, -1); D.add(flame);
const flames = [flame];
function drawFlame(t) {
  fg.clearRect(0, 0, 256, 384);
  const tongue = (w, h, col, ph) => { fg.beginPath(); fg.moveTo(128 - w, 360); fg.bezierCurveTo(128 - w * 1.2, 360 - h * .5, 128 - w * .2 + Math.sin(t * 9 + ph) * 18, 360 - h * .7, 128 + Math.sin(t * 11 + ph) * 22, 360 - h); fg.bezierCurveTo(128 + w * .4, 360 - h * .6, 128 + w * 1.25, 360 - h * .45, 128 + w, 360); fg.closePath(); fg.fillStyle = col; fg.fill(); fg.lineWidth = 7; fg.strokeStyle = '#1c1519'; };
  const k = 1 + Math.sin(t * 13) * .06;
  tongue(96, 300 * k, '#ff6a1a', 0); fg.stroke(); tongue(66, 220 * k, '#ffae2a', 1.3); tongue(36, 140 * k, '#fff1a6', 2.1);
  ftex.needsUpdate = true;
}
const fireLight = new THREE.PointLight('#ff9a40', 0, 14, 1.6); fireLight.position.set(1.5, 1.2, -1); D.add(fireLight);

// ---------- cast ----------
const ex = new Toon({ shirt: '#3fb3a0', pants: '#4a3b30', hair: { color: '#5a3a24', style: 'side' }, hat: 'flatcap', hatColor: '#3b4f9a', hatStripes: '#e9edf5', collar: '#f1e4c8', tie: '#d8323c', seed: 4 });
const pal = new Toon({ shirt: '#e3b23c', pants: '#3a3340', hair: { color: '#2a2024', style: 'bun' }, hairPin: '#e0b040', pattern: 'vstripes', patternColor: '#f6dc86', seed: 7, build: 'stout' });
D.add(ex.group, pal.group);

const ENV = {
  day: { skyTop: '#3c86e0', skyBot: '#ffe2b4', fog: ['#f3c99a', 60, 380], hemiSky: '#bcd4ff', hemiGround: '#b77a55', hemiI: 1.25, sunI: 3.0, sunColor: '#ffe3bf', sunDir: [-.8, .9, .9], exposure: 1.0, tint: '#fff2e4' },
  night: { skyTop: '#0b1640', skyBot: '#3a4f9a', fog: ['#2a3a78', 40, 300], hemiSky: '#7d96ff', hemiGround: '#3a3460', hemiI: 1.25, sunI: 1.3, sunColor: '#9fb4ff', sunDir: [.5, .9, .3], stars: true, exposure: 1.1, tint: '#b8c2f0' },
};
const shots = []; const S = (a, b, env, lens, update) => shots.push({ a, b, set: 'D', env: ENV[env], lens, update });
let lensNow = {};

// 1 — day: the explorer melting in the canyon
S(0, C1, 'day', { focus: 6.2, blur: 12 }, (t, lt, p) => {
  flames.forEach(f => f.visible = false); fireLight.intensity = 0; pal.group.visible = false; ex.group.visible = true;
  ex.set(0, 0, 0, 0); ex.draw({ face: WT('calor') < t ? 'pain' : 'smug', facing: 1, armR: [-40, -120], armL: [25, 20], lean: 3 + Math.sin(t * 3) * 1.5, blink: E.blinkAt(t), headTilt: -4 });
  const k = easeOut(0, .9, lt);
  E.cam(v3(lerp(-1.6, -.9, k), 1.25, lerp(6.2, 5.4, k) - lt * .08), v3(.2, 1.4, -2), 42, -3 * Math.PI / 180 + shake(t, WT('calor'), .02, .3));
  lensNow = { focus: 5.8, blur: 8 };
});
// 2 — night: same place, freezing
S(C1, C2, 'night', null, (t, lt, p) => {
  flames.forEach(f => f.visible = false); fireLight.intensity = 0; pal.group.visible = false;
  const shiver = Math.sin(t * 60) * .012;
  ex.set(shiver, 0, 0, 0); ex.draw({ face: 'scared', armR: [30, -150], armL: [-30, 150], legL: [4, 0], legR: [-4, 0], lean: -2, blink: E.blinkAt(t, 2) });
  const k = sss(0, 1.1, lt);
  E.cam(v3(lerp(3.5, 1.2, k), lerp(2.4, 1.3, k), lerp(9, 5.6, k)), v3(0, 1.3, -1.5), 40, 4 * Math.PI / 180 * (1 - k) + shake(t, WT('congela'), .03, .4));
  lensNow = { focus: lerp(9, 5.8, k), blur: lerp(0, 11, k), lift: '#04060f' };
});
// 3 — campfire: warm, content
S(C2, END, 'night', null, (t, lt, p) => {
  flame.visible = true; drawFlame(t);
  fireLight.intensity = 9 + Math.sin(t * 17) * 1.5 + Math.sin(t * 7.3);
  pal.group.visible = true;
  ex.set(.5, 0, .3, 0); ex.draw({ face: 'content', facing: 1, armL: [70, 40], armR: [-10, 10], blink: E.blinkAt(t, 1) });
  pal.set(2.55, 0, -.2, 0); pal.draw({ face: WT('fogata') < t ? 'happy' : 'smile', facing: -1, armL: [60, 50], armR: [-8, -8], blink: E.blinkAt(t, 4) });
  const k = easeOut(0, 1, lt);
  E.cam(v3(lerp(1.6, 1.5, k), lerp(3.2, 1.9, k), lerp(10, 7.4, k) - lt * .12), v3(1.5, 1.75, -.6), 40, 0);
  lensNow = { focus: 7.6, blur: 9, lift: '#0a0604' }; L.tint('#ffd9bd');
});

E.run({
  duration: END, sets: { D }, shots, words,
  render: (t, shot) => {
    const env = shot.env; E.aimSun(v3(0, 0, -2), 26); if (shot !== shots[2]) L.tint(env.tint);
    E.renderer.toneMappingExposure = env.exposure ?? 1;
    L.render(lensNow);
  },
  caption: (t) => L.drawWord(words, t, 1215),
});
