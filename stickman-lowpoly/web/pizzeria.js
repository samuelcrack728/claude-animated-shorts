// ¿QUÉ PASARÍA SI ABRES UNA PIZZERÍA EN EL ANTIGUO EGIPTO? — guion del usuario (2026-12-20), cartoon 3D, cuerpo v2,
// cámara y grado RicksClips medidos (encuadre keep), narrador Jorge, 60 fps. Escenario propio (desierto con pirámides,
// Nilo, palmeras, casas de adobe; reutiliza el pueblo de «cocacola»): pizzería con horno de barro, obreros con el bloque,
// fila de dos kilómetros hasta las pirámides, salón del faraón con oro. Protagonista: chico con hoodie (el de «bateria»).
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import * as X from './twistkit.js';
import * as Q from './quekit.js';
import * as HK from './histkit.js';
import { Toon, INK, castLooks } from './toon.js';
const { THREE, v3, ss, easeOut, easeIn, backOut, lerp, shake, clamp, ctx, W, H } = E;
await L.loadFont();
const { T, CUT, SEG, END, WD } = await K.timing('pizzeria');

// ---------- EGYPT: desert town by the Nile ----------
const EG = new THREE.Group();
EG.add(L.terrain(700, 140, '#e8c47e', 3, 'sand', { flatR: 28, seed: 4 }));
const pyr = (r, h, x, z) => { const g = new THREE.Group(); const p = L.pmesh(new THREE.ConeGeometry(r, h, 4, 1), L.paint('#e6c38a', 'stone', { scale: .25 })); p.rotation.y = Math.PI / 4; p.position.y = h / 2; g.add(p);
  const cap = L.pmesh(new THREE.ConeGeometry(r * .08, h * .08, 4, 1), L.paint('#f2c230', 'metal', { metal: .7, rough: .25 })); cap.rotation.y = Math.PI / 4; cap.position.y = h * .96; g.add(cap); g.position.set(x, 0, z); EG.add(g); return g; };
pyr(34, 44, -40, -120); pyr(26, 34, 30, -105); pyr(14, 18, 70, -80);
const nile = L.pmesh(new THREE.PlaneGeometry(600, 14), new THREE.MeshStandardMaterial({ color: '#2a8ad0', roughness: .15, metalness: .1 }), false); nile.rotation.x = -Math.PI / 2; nile.position.set(0, .05, -34); EG.add(nile);
for (let i = 0; i < 14; i++) { E.srand(i + 3); const p = TK.palm(E.rr(1, 1.5), i); p.position.set(-60 + i * 9 + E.rr(-2, 2), 0, -26 + E.rr(-2, 2)); EG.add(p); }
for (let i = 0; i < 9; i++) { E.srand(i + 30); const h = HK.flatHouse(E.rr(3, 4.4), 3, E.rr(2.2, 3.2), ['#d8b07a', '#e4c08a', '#cfa06a', '#e8cc9a'][i % 4]); h.position.set(-22 + i * 5.4, 0, -11 - E.rr(0, 1.5)); EG.add(h); }
const obel = new THREE.Group(); { const s = L.pmesh(new THREE.CylinderGeometry(.45, .75, 9, 4), L.paint('#e8d0a0', 'stone')); s.rotation.y = Math.PI / 4; s.position.y = 4.5; obel.add(s); const tip = L.pmesh(new THREE.ConeGeometry(.5, 1, 4), L.paint('#f2c230', 'metal', { metal: .6 })); tip.rotation.y = Math.PI / 4; tip.position.y = 9.5; obel.add(tip); } obel.position.set(9, 0, -8); EG.add(obel);
for (const x of [-7, -4.5]) { const c = HK.column(4.5, .4, '#efe2c4'); c.position.set(x, 0, -8.5); EG.add(c); }
// the pizzeria: posts, green-white-red awning, counter, clay dome oven with fire, pizzas
const pizzaTex = (top = 'dates') => TK.canvasTex(256, 256, (g) => { g.fillStyle = '#d8964a'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = top === 'plain' ? '#f4e8c0' : '#c84a2a'; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.fill();
  g.fillStyle = '#fff2c8'; E.srand(5); for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(128 + E.rr(-80, 80), 128 + E.rr(-80, 80), E.rr(14, 26), 0, 7); g.fill(); }
  if (top === 'dates') { g.fillStyle = '#6a3a1a'; for (let i = 0; i < 9; i++) { const a = i * .7, r = 30 + (i % 3) * 25; g.beginPath(); g.ellipse(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 13, 8, a, 0, 7); g.fill(); } } }).t;
const pizzaMesh = (r = .3, top = 'dates') => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .03, 32), [new THREE.MeshStandardMaterial({ color: '#c8843a', roughness: .8 }), new THREE.MeshStandardMaterial({ map: pizzaTex(top), roughness: .7 }), new THREE.MeshStandardMaterial({ color: '#c8843a' })]); return m; };
const stall = new THREE.Group(); { for (const x of [-1.6, 1.6]) for (const z of [-.6, .6]) { const p = L.pbox(.1, 2.5, .1, '#8a5a32', 'wood'); p.position.set(x, 1.25, z); stall.add(p); }
  const aw = TK.board(512, 128, 3.6, (g) => { const c = ['#1fa84a', '#ffffff', '#e0262c']; for (let i = 0; i < 9; i++) { g.fillStyle = c[i % 3]; g.fillRect(i * 57, 0, 57, 128); } }); aw.rotation.x = -Math.PI / 2 + .25; aw.position.set(0, 2.5, 0); stall.add(aw);
  const counter = L.rbox(3.2, .9, 1.0, .05, '#a8743a', 'wood'); counter.position.set(0, .45, .3); stall.add(counter);
  for (const [x, z] of [[-.9, .3], [.1, .35], [1.0, .25]]) { const p = pizzaMesh(.28); p.position.set(x, .93, z); stall.add(p); }
  const sign = TK.board(256, 96, 1.6, (g) => { g.fillStyle = '#1fa84a'; g.fillRect(0, 0, 256, 96); g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.strokeRect(6, 6, 244, 84); TK.text(g, 'PIZZERÍA', 128, 50, 40, '#ffffff'); }); sign.position.set(0, 2.15, .62); stall.add(sign); }
stall.position.set(0, 0, -3.2); EG.add(stall);
const oven = new THREE.Group(); { const d = L.pmesh(new THREE.SphereGeometry(1.0, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), L.paint('#c87a4a', 'plaster')); d.position.y = .8; oven.add(d); const b = L.rbox(2.2, .8, 2.2, .06, '#b86a3a', 'stone'); b.position.y = .4; oven.add(b);
  const mouth = L.pmesh(new THREE.CircleGeometry(.36, 20, 0, Math.PI), new THREE.MeshBasicMaterial({ color: '#ff8a2a' }), false); mouth.position.set(0, .82, 1.0); oven.add(mouth); const ch = L.pbox(.3, .9, .3, '#a85a32', 'stone'); ch.position.set(0, 1.9, -.2); oven.add(ch); }
oven.position.set(-2.9, 0, -3.6); EG.add(oven);
const ovenL = new THREE.PointLight('#ff8a3a', 3, 6, 1.6); ovenL.position.set(-2.9, 1.1, -2.3); EG.add(ovenL);
const goatTex = TK.canvasTex(256, 256, (g) => { g.lineWidth = 8; g.strokeStyle = INK; g.fillStyle = '#f4f0e6'; g.beginPath(); g.ellipse(120, 140, 80, 50, 0, 0, 7); g.fill(); g.stroke(); for (const lx of [70, 100, 150, 175]) { g.beginPath(); g.moveTo(lx, 180); g.lineTo(lx, 240); g.stroke(); }
  g.beginPath(); g.ellipse(205, 95, 34, 28, -.3, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(195, 70); g.quadraticCurveTo(175, 30, 150, 40); g.moveTo(215, 70); g.quadraticCurveTo(205, 25, 180, 25); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(214, 92, 5, 0, 7); g.fill(); g.strokeStyle = '#d8d0c0'; g.beginPath(); g.moveTo(222, 120); g.lineTo(222, 145); g.stroke(); });
const goat = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: goatTex.t, transparent: true, alphaTest: .4 })); goat.position.set(2.4, .55, -1.6); EG.add(goat);
// spears for the guards
const spear = () => { const g = new THREE.Group(); const s = L.pmesh(new THREE.CylinderGeometry(.02, .02, 2.4, 8), L.paint('#8a5a32', 'wood')); s.position.y = 1.2; g.add(s); const h = L.pmesh(new THREE.ConeGeometry(.06, .3, 8), L.paint('#d8dce4', 'metal', { metal: .7 })); h.position.y = 2.5; g.add(h); return g; };
const spears = [spear(), spear(), spear()]; spears.forEach(s => EG.add(s));
// stone block on a sled (pyramid builders) + beer jars
const block = new THREE.Group(); { const b = L.rbox(1.6, 1.1, 1.2, .06, '#e6c38a', 'stone'); b.position.y = .75; block.add(b); const sled = L.pbox(2, .14, 1.3, '#8a5a32', 'wood'); sled.position.y = .1; block.add(sled); } EG.add(block);
const rope = L.pmesh(new THREE.CylinderGeometry(.02, .02, 4, 6), L.paint('#c8a060', 'grain')); rope.rotation.z = Math.PI / 2; EG.add(rope);
const queue = HK.miniCrowd(Array.from({ length: 100 }, (_, i) => { const row = Math.floor(i / 20), u = i % 20; const x = row % 2 ? 9 - u * 1.0 : -10 + u * 1.0; return [x + 1.2, 1.2 + row * 1.5]; }), 7); EG.add(queue);
// the 2 km queue: thousands of tiny workers snaking from the stall toward the pyramids
const longQ = HK.miniCrowd(Array.from({ length: 700 }, (_, i) => { const u = i / 700; return [Math.sin(u * 22) * 9 + (i % 2) * .7, 2 - u * 120]; }), 9); EG.add(longQ);

// ---------- THRONE HALL ----------
const TH = new THREE.Group();
{ const fl = L.pbox(20, .2, 24, '#e6d2a8', 'stone', { scale: .5 }); fl.position.y = -.1; TH.add(fl);
  const back = L.pbox(20, 9, .3, '#d8b880', 'plaster', { scale: .4 }); back.position.set(0, 4.5, -6); TH.add(back);
  const glyph = TK.board(1024, 384, 14, (g) => { g.fillStyle = '#d8b880'; g.fillRect(0, 0, 1024, 384); g.strokeStyle = '#6a4a2a'; g.lineWidth = 6; E.srand(9); for (let r = 0; r < 4; r++) for (let i = 0; i < 22; i++) { const x = 30 + i * 45, y = 50 + r * 90; const k = Math.floor(E.rnd() * 5); g.beginPath(); if (k === 0) g.arc(x, y, 14, 0, 7); else if (k === 1) { g.moveTo(x - 14, y + 16); g.lineTo(x, y - 16); g.lineTo(x + 14, y + 16); } else if (k === 2) { g.ellipse(x, y, 18, 9, 0, 0, 7); g.moveTo(x + 4, y); g.arc(x, y, 4, 0, 7); } else if (k === 3) { g.moveTo(x, y - 18); g.lineTo(x, y + 18); g.moveTo(x - 10, y - 6); g.lineTo(x + 10, y - 6); } else { g.moveTo(x - 14, y); g.quadraticCurveTo(x, y - 24, x + 14, y); g.lineTo(x + 14, y + 14); } g.stroke(); } g.fillStyle = '#1f4fa8'; g.fillRect(0, 0, 1024, 14); g.fillRect(0, 370, 1024, 14); });
  glyph.position.set(0, 5.4, -5.8); TH.add(glyph);
  for (const x of [-7, -4, 4, 7]) for (const z of [-3, 2, 7]) { const c = HK.column(7, .55, '#efe2c4'); c.position.set(x, 0, z); TH.add(c); }
  for (let i = 0; i < 3; i++) { const s = L.rbox(6 - i * 1.2, .3, 3 - i * .5, .04, '#e8d8b8', 'stone'); s.position.set(0, .15 + i * .3, -4.4 + i * .25); TH.add(s); }
  const throne = new THREE.Group(); const seat = L.rbox(1.4, .6, 1, .06, '#f2c230', 'metal', { metal: .6, rough: .3 }); seat.position.y = 1.2; throne.add(seat); const bk = L.rbox(1.4, 2.2, .2, .06, '#f2c230', 'metal', { metal: .6, rough: .3 }); bk.position.set(0, 2.0, -.45); throne.add(bk);
  const disc = L.pmesh(new THREE.CylinderGeometry(.5, .5, .08, 24), L.paint('#e8453c', 'grain')); disc.rotation.x = Math.PI / 2; disc.position.set(0, 2.7, -.33); throne.add(disc); throne.position.set(0, .3, -4.3); TH.add(throne); }
const torchesTH = []; for (const x of [-2.6, 2.6]) { const g = new THREE.Group(); const p = L.pmesh(new THREE.CylinderGeometry(.06, .09, 1.8, 8), L.paint('#6a4a2a', 'wood')); p.position.y = .9; g.add(p); const bowl = L.pmesh(new THREE.CylinderGeometry(.25, .12, .25, 12), L.paint('#f2c230', 'metal', { metal: .6 })); bowl.position.y = 1.9; g.add(bowl); g.position.set(x, .9, -3.6); TH.add(g); torchesTH.push(g); }
const thLight = new THREE.PointLight('#ffb060', 14, 18, 1.6); thLight.position.set(0, 4, -1); TH.add(thLight);
const gold = new THREE.Group(); { const gm = L.paint('#ffc828', 'grain', { rough: .3, metal: .2 }); E.srand(17); for (let i = 0; i < 60; i++) { const r = E.rr(.08, .2); const m = L.pmesh(i % 3 ? new THREE.SphereGeometry(r, 12, 8) : new THREE.CylinderGeometry(r, r, r * .5, 14), gm); const a = E.rr(0, 7), d = E.rr(0, 1.2) ** .7; m.position.set(Math.cos(a) * d * 1.3, (1.25 - d) * .9 + r * .5, Math.sin(a) * d * .9); gold.add(m); }
  const pile = L.pmesh(new THREE.ConeGeometry(1.4, 1.1, 24), gm); pile.position.y = .5; gold.add(pile); } gold.position.set(0, 0, 0); TH.add(gold);

// ---------- cast (body v2): the traveller (hoodie, the same boy as «bateria») + Egyptians ----------
const yo = new Toon({ shirt: '#2a8ae0', pants: '#2a2f3a', outfit: 'hoodie', hair: { color: '#3a2212', style: 'quiff' }, backpack: '#ffd23f', seed: 3 });
const yoChef = new Toon({ shirt: '#2a8ae0', pants: '#2a2f3a', outfit: 'apron', hat: 'chef', hatColor: '#ffffff', hair: { color: '#3a2212', style: 'quiff' }, seed: 3 });
const EGY = (o) => new Toon({ shirt: '#f4ecd8', pants: '#efe6d2', hair: { color: '#1a1410', style: o.style }, hat: o.hat ?? null, hatColor: o.hatColor ?? '#f2c230', hatStripes: o.hatStripes, necklace: o.neck, build: o.build ?? 'adult', h: o.h, seed: o.seed });
const guard = EGY({ style: 'short', hat: 'nemes', hatColor: '#f4ecd8', hatStripes: '#c83a2a', neck: '#1f4fa8', seed: 11 });
const guard2 = EGY({ style: 'buzz', hat: 'band', hatColor: '#f2c230', neck: '#3fb39b', seed: 12 });
const mujer = EGY({ style: 'long', neck: '#e8453c', seed: 13 }), chico = EGY({ style: 'bowl', build: 'kid', seed: 14 }), viejo = EGY({ style: 'bald', neck: '#7a3ad8', seed: 15 });
const mujer2 = EGY({ style: 'wavy-long', hat: 'band', hatColor: '#1f4fa8', seed: 16 });
const farao = new Toon({ shirt: '#f2c230', pants: '#f4ecd8', hair: { color: '#1a1410', style: 'bald' }, hat: 'nemes', hatColor: '#f2c230', hatStripes: '#1f4fa8', necklace: '#1f4fa8', h: 1.86, seed: 17 });
const sacer = EGY({ style: 'bald', neck: '#f2c230', seed: 18 }), sacer2 = EGY({ style: 'bald', hat: 'band', hatColor: '#7a3ad8', seed: 19 });
const obr = [0, 1, 2, 3].map(i => EGY({ style: ['buzz', 'curly', 'short', 'bald'][i], hat: i % 2 ? 'band' : null, hatColor: ['#e8453c', '#3fb39b'][i % 2], build: i === 2 ? 'stout' : 'adult', seed: 30 + i }));
const cast = [yo, yoChef, guard, guard2, mujer, chico, viejo, mujer2, farao, sacer, sacer2, ...obr];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const spearAt = (i, x, z, tilt = 0) => { const s = spears[i]; s.visible = true; s.position.set(x, 0, z); s.rotation.set(0, 0, tilt); };

// ---------- 2D props ----------
const coin = (x, y, s, a) => { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(0, 0, 90, 0, 7); ctx.fillStyle = '#f2c230'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 66, 0, 7); ctx.lineWidth = 5; ctx.stroke(); TK.text(ctx, '$', 0, 6, 90, '#c89a20'); ctx.restore(); };
const flame = (x, y, s, t) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, -20, 0, 0, -20, 140); g.addColorStop(0, 'rgba(255,190,90,.6)'); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.fillRect(-140, -160, 280, 280); ctx.globalCompositeOperation = 'source-over';
  for (const [c, k] of [['#ff6a1a', 1], ['#ffd23f', .6]]) { ctx.beginPath(); ctx.moveTo(-28 * k, 0); ctx.bezierCurveTo(-34 * k, -40 * k, -6 * k + Math.sin(t * 14) * 6, -60 * k, 0, -95 * k + Math.sin(t * 11) * 8); ctx.bezierCurveTo(10 * k, -60 * k, 34 * k, -40 * k, 28 * k, 0); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); } ctx.restore(); };
const rays = (x, y, a, t, col = '255,214,120') => { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.rotate(t * .15); for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI * 2 / 14); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-70, -900); ctx.lineTo(70, -900); ctx.closePath(); ctx.fillStyle = `rgba(${col},${.16 * a})`; ctx.fill(); } ctx.restore(); };

const ENV = {
  day: { skyTop: '#2f86e0', skyBot: '#ffe6bc', fog: ['#f6dcae', 90, 480], hemiSky: '#fff0d0', hemiGround: '#b08850', hemiI: 1.1, sunI: 2.6, sunColor: '#fff0d0', sunDir: [-.6, .9, .6], exposure: 1.05, tint: '#fffaf0', day: true },
  gold: { skyTop: '#3a5ab8', skyBot: '#ffc080', fog: ['#f0b880', 80, 420], hemiSky: '#ffe0b0', hemiGround: '#a06a3a', hemiI: 1.05, sunI: 2.4, sunColor: '#ffc890', sunDir: [-.8, .5, .6], exposure: 1.08, tint: '#fff2e0' },
  hall: { skyTop: '#1a120a', skyBot: '#2a1a0e', fog: null, hemiSky: '#ffd8a0', hemiGround: '#6a4a2a', hemiI: .9, sunI: 1.4, sunColor: '#ffd8a0', sunDir: [.3, .9, .7], exposure: 1.12, tint: '#fff0dc', sky: false },
  night: { skyTop: '#060a22', skyBot: '#24305a', fog: ['#1a2040', 40, 260], hemiSky: '#6a78b8', hemiGround: '#3a2a20', hemiI: .7, sunI: .8, sunColor: '#a0b0ff', sunDir: [.3, .9, .6], stars: true, exposure: 1.15, tint: '#ffe8d8' },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; reset(); update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0, far = 1.3) => { p = l.clone().add(p.clone().sub(l).multiplyScalar(far)); const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
const reset = () => { spears.forEach(s => s.visible = false); queue.visible = false; longQ.visible = false; block.visible = false; rope.visible = false; gold.visible = false; stall.visible = true; oven.visible = true; goat.visible = false; ovenL.intensity = 3; };
const SX = 0, SZ = -1.9; // where you stand at the stall
const pizza2d = (x, y, s, rot = 0, top = 'dates', steam = 0, t = 0, cut = 0) => { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (steam > 0) { ctx.save(); ctx.globalAlpha = .6 * steam; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 14; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const dx = (i - 1) * 70, ph = t * 3 + i; ctx.beginPath(); for (let k = 0; k <= 10; k++) { const yy = -170 - k * 18 - (t * 60 % 40), xx = dx + Math.sin(ph + k * .6) * 18; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } ctx.restore(); }
  ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.beginPath(); ctx.ellipse(0, 0, 200, 140, 0, 0, 7); ctx.fillStyle = '#d8964a'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -4, 166, 112, 0, 0, 7); ctx.fillStyle = top === 'plain' ? '#f4e8c0' : '#d0582e'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#fff2c8'; E.srand(7); for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.ellipse(E.rr(-120, 120), E.rr(-70, 70), E.rr(18, 30), E.rr(12, 20), 0, 0, 7); ctx.fill(); }
  if (top === 'dates') { for (let i = 0; i < 8; i++) { const a = i * .8, r = 50 + (i % 3) * 30; ctx.beginPath(); ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r * .65, 22, 13, a, 0, 7); ctx.fillStyle = '#6a3a1a'; ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); } }
  if (cut > 0) { ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(80,40,20,.7)'; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(-Math.cos(a) * 166, -Math.sin(a) * 112); ctx.lineTo(Math.cos(a) * 166, Math.sin(a) * 112); ctx.stroke(); } }
  ctx.restore(); };
const cheese = (x, y, s, a = 1) => { if (a <= 0 || s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 110, 0, 7); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(220,210,190,.6)'; ctx.beginPath(); ctx.ellipse(-30, -30, 40, 22, -.5, 0, 7); ctx.fill(); TK.text(ctx, 'MOZZARELLA', 0, 170, 52, '#ffffff', { stroke: 10 }); ctx.restore(); };
const goat2d = (x, y, s, t) => { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.drawImage(goatTex.c ?? goatTex.t.image, -128, -128 + Math.sin(t * 8) * 4, 256, 256); ctx.restore(); };
const milk = (x, y, s, a, t) => { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-60, -110); ctx.lineTo(60, -110); ctx.lineTo(80, 110); ctx.lineTo(-80, 110); ctx.closePath(); ctx.fillStyle = '#c8a070'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -110, 60, 16, 0, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke(); TK.text(ctx, 'LECHE', 0, 20, 44, '#ffffff', { stroke: 9 }); ctx.restore(); };
const tomato = (x, y, s, a = 1) => { if (a <= 0 || s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.beginPath(); ctx.ellipse(0, 10, 110, 95, 0, 0, 7); ctx.fillStyle = '#e8262c'; ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(-40, -20, 26, 16, -.6, 0, 7); ctx.fill();
  ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; ctx.lineTo(Math.cos(a) * 55, -78 + Math.sin(a) * 22); ctx.lineTo(Math.cos(a + .6) * 18, -78 + Math.sin(a + .6) * 8); } ctx.closePath(); ctx.fillStyle = '#3fae4a'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); ctx.restore(); };
const dates2d = (x, y, s, a = 1) => { if (a <= 0 || s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; for (const [dx, dy, r] of [[-60, 10, .3], [0, -20, -.2], [60, 15, .4], [-25, 50, .1], [35, 55, -.3]]) { ctx.beginPath(); ctx.ellipse(dx, dy, 42, 24, r, 0, 7); ctx.fillStyle = '#7a4220'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = 'rgba(255,220,180,.35)'; ctx.beginPath(); ctx.ellipse(dx - 10, dy - 8, 14, 6, r, 0, 7); ctx.fill(); } TK.text(ctx, 'DÁTILES', 0, 130, 50, '#ffffff', { stroke: 10 }); ctx.restore(); };
const probCard = (n, t0, t) => { if (t < t0) return; const k = backOut(t0, t0 + .22, t); ctx.save(); ctx.translate(W / 2, 330); ctx.scale(k, k); ctx.rotate(-.04); const w = 680, h = 160; E.roundRect(-w / 2, -h / 2, w, h, 40); ctx.fillStyle = '#e8263a'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
  TK.text(ctx, 'PROBLEMA', -90, 6, 76, '#ffffff'); ctx.beginPath(); ctx.arc(240, 0, 60, 0, 7); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 9; ctx.stroke(); TK.text(ctx, String(n), 240, 6, 96, INK); ctx.restore(); };
const worldMap = (t, t0, arrow) => { if (t < t0) return; const k = backOut(t0, t0 + .3, t), w = 940, h = 640; ctx.save(); ctx.translate(W / 2, 780); ctx.scale(k, k); ctx.rotate(-.02);
  E.roundRect(-w / 2, -h / 2, w, h, 26); ctx.fillStyle = '#f0dcae'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = '#7a5530'; ctx.stroke(); ctx.save(); E.roundRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40, 16); ctx.clip(); ctx.fillStyle = '#7fc0d8'; ctx.fillRect(-w / 2, -h / 2, w, h);
  const land = (pts, col) => { ctx.beginPath(); pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#5a4020'; ctx.stroke(); };
  land([[-460, -280], [-260, -290], [-230, -190], [-280, -100], [-230, -50], [-300, 0], [-240, 50], [-230, 140], [-290, 280], [-360, 280], [-380, 140], [-430, 50], [-460, -50]], '#9ac870');
  land([[200, -280], [460, -280], [460, -60], [390, -20], [300, 0], [210, -40], [180, -180]], '#c8d890'); land([[200, 30], [460, 30], [460, 280], [240, 280], [190, 160]], '#e0c080'); ctx.restore();
  TK.text(ctx, 'AMÉRICA', -345, -230, 42, '#2a4a1a'); TK.text(ctx, 'EGIPTO', 330, 80, 44, '#7a1a10'); ctx.beginPath(); ctx.arc(320, 30, 14, 0, 7); ctx.fillStyle = '#e8263a'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  tomato(-340, 70, .7 * backOut(t0 + .3, t0 + .55, t)); if (arrow > 0) { ctx.save(); ctx.setLineDash([26, 20]); ctx.lineDashOffset = -t * 60; ctx.lineWidth = 12; ctx.strokeStyle = '#e8263a'; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i <= 40 * clamp(arrow); i++) { const u = i / 40, px = lerp(-250, 290, u), py = 20 - Math.sin(u * Math.PI) * 220; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); ctx.restore(); HK.noSign(30, -150, 80, ss(.6, 1, arrow)); }
  ctx.restore(); };
const choice = (x, label, col, k, y = 1480) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); E.roundRect(-210, -60, 420, 120, 50); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); TK.text(ctx, label, 0, 5, 60, '#ffffff', { stroke: 8 }); ctx.restore(); };

// ===================== SHOTS =====================
// 0a — "¡Abriste una pizzería" a steaming pizza in front of a pyramid. Title
const tPiz = T(0, 'pizzería'), tEgi = T(0, 'egipto…');
S(0, tEgi + .2, 'EG', 'day', (t) => {
  only(EG); const k = easeOut(0, tEgi + .2, t); cam(v3(lerp(.6, .2, k), 1.2, lerp(3.4, 2.8, k)), v3(0, 1.5, -3), 48); lens = { focus: 3.4, blur: 6 };
  fx = (t) => { pizza2d(W / 2, 1000, 1.7 * backOut(0, .3, t), -.05, 'plain', 1, t); TK.title(t, ['¿PIZZERÍA EN', 'EL ANTIGUO EGIPTO?'], CUT(1) + .6, ['#ffffff', '#ffd23f'], 300, 100); };
});
// 0b→1 — "y el faraón quiere comprarte el negocio!" the pharaoh, eyes huge, at the counter
const tFar = T(1, 'faraón'), tNeg = T(1, 'negocio!');
S(tEgi + .2, CUT(2), 'EG', 'day', (t) => {
  only(EG, yoChef, farao, guard); yoChef.set(SX + .6, 0, -2.4); yoChef.draw({ face: t > tNeg ? 'shock' : 'grin', facing: -1, look: [-.5, 0], armR: [-60, -70], t });
  farao.set(-.6, 0, SZ + .4); farao.draw({ face: 'shock', facing: 1, look: [.5, -.2], armL: [130, 40], t }); guard.set(-1.6, 0, SZ + 1.0); guard.draw({ face: 'stern', facing: 1, t }); spearAt(0, -1.2, SZ + 1.1, -.1);
  const k = easeOut(tEgi + .2, CUT(2), t); cam(v3(lerp(-.8, -.4, k), 1.7, SZ + lerp(4.6, 3.8, k)), v3(-.1, 1.55, SZ - .2), 44); lens = { focus: 3.6, blur: 7 };
  fx = (t) => { const [x, y] = Q.headTop(farao, .2); coin(x - 40, y - 140, .6 * backOut(tNeg - .1, tNeg + .2, t), 1); TK.stamp('¡LO QUIERE COMPRAR!', W / 2, 330, 78, tNeg, t, -.06, '#e8263a'); };
});
// 2 — "Primer problema: no hay mozzarella." red card, cheese crossed out
const tMoz = T(2, 'mozzarella.');
S(CUT(2), CUT(3), 'EG', 'day', (t) => {
  only(EG, yoChef); yoChef.set(SX, 0, -2.4); yoChef.draw({ face: t > tMoz ? 'worried' : 'think', facing: 1, look: [.3, -.3], armL: [150, -30], blink: E.blinkAt(t), t });
  cam(v3(.3, 1.7, 1.2), v3(0, 1.6, -2.4), 42); lens = { focus: 3.3, blur: 9 };
  fx = (t) => { probCard(1, CUT(2), t); cheese(W - 200, 860, .7 * backOut(T(2, 'no') - .1, T(2, 'no') + .2, t)); HK.noSign(W - 200, 860, 120, backOut(tMoz, tMoz + .25, t)); };
});
// 3 — "Tienes que inventarla con leche de cabra…" the goat walks in; milk jug
const tCab = T(3, 'cabra…'), tLec = T(3, 'leche');
S(CUT(3), CUT(4), 'EG', 'day', (t) => {
  only(EG, yoChef);
  yoChef.set(-.2, 0, -1.8); yoChef.draw({ face: t > tCab ? 'cheeky' : 'think', facing: 1, look: [.6, .2], armR: [-40, -60], t });
  const k = easeOut(CUT(3), CUT(4), t); E.cam(v3(lerp(.6, .3, k), 1.45, lerp(4.6, 4.0, k)), v3(.05, 1.05, -1.7), 50); lens = { focus: 6, blur: 4 };
  fx = (t) => { goat2d(lerp(W + 200, W - 300, easeOut(CUT(3), tCab, t)), 1000 + Math.abs(Math.sin(t * 9)) * 8, 1.7, t); milk(W - 230, 560, .8 * backOut(tLec - .1, tLec + .2, t), 1, t); F.pill('LECHE DE CABRA', W / 2, 330, 66, '#8a5a2a', tLec, t); };
});
// 4 — "y casi te sale." the stretchy cheese snaps; almost
S(CUT(4), CUT(5), 'EG', 'day', (t) => {
  only(EG, yoChef); yoChef.set(SX, 0, -2.4); const sn = t > T(4, 'sale.'); yoChef.draw({ face: sn ? 'grin' : 'strain', facing: 1, armL: [100 + 40 * ss(CUT(4), T(4, 'sale.'), t), -30], armR: [-100 - 40 * ss(CUT(4), T(4, 'sale.'), t), 30], t });
  cam(v3(0, 1.6, 1.0), v3(0, 1.45, -2.4), 44); lens = { focus: 3.2, blur: 8 };
  fx = (t) => { const [x, y] = Q.headTop(yoChef, -.55); const s = ss(CUT(4), T(4, 'sale.'), t); ctx.save(); ctx.strokeStyle = '#fff6d8'; ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { ctx.lineWidth = 14 - i * 2; ctx.beginPath(); ctx.moveTo(x - 60 - 120 * s, y + 20 * i); ctx.quadraticCurveTo(x, y + 60 + 40 * s + i * 10, x + 60 + 120 * s, y + 20 * i); ctx.stroke(); } ctx.restore();
    TK.stamp('CASI', W / 2, 1460, 140, T(4, 'casi'), t, -.08, '#ffb020'); };
});
// 5a — "Segundo problema:" card 2
const tAme = T(5, 'américa.');
S(CUT(5), T(5, 'tomate') - .05, 'EG', 'day', (t) => {
  only(EG, yoChef, mujer); yoChef.set(SX + .4, 0, -2.4); yoChef.draw({ face: 'worried', facing: -1, look: [-.4, 0], t }); mujer.set(-.7, 0, SZ + .2); mujer.draw({ face: 'suspicious', facing: 1, armL: [120, 50], t });
  cam(v3(-.6, 1.6, SZ + 3.6), v3(0, 1.5, SZ - .2), 44); lens = { focus: 3.4, blur: 7 };
  fx = (t) => probCard(2, CUT(5), t);
});
// 5b — "el tomate es de América." old map: the tomato over America, far from Egypt
S(T(5, 'tomate') - .05, CUT(6), 'EG', 'day', (t) => {
  only(EG); cam(v3(1, 1.6, 3.4), v3(0, 1.5, -3), 46); lens = { focus: 1, blur: 12 };
  fx = (t) => { ctx.fillStyle = 'rgba(20,12,8,.3)'; ctx.fillRect(0, 0, W, H); worldMap(t, T(5, 'tomate') - .05, ss(tAme, CUT(6) + .8, t)); };
});
// 6 — "Todavía no existe aquí." the map: arrow across the ocean is crossed out
S(CUT(6), CUT(7), 'EG', 'day', (t) => {
  only(EG); cam(v3(1.2, 1.6, 3.2), v3(0, 1.5, -3), 46); lens = { focus: 1, blur: 12 };
  fx = (t) => { ctx.fillStyle = 'rgba(20,12,8,.3)'; ctx.fillRect(0, 0, W, H); worldMap(t, -1, ss(tAme, CUT(6) + .8, t)); TK.stamp('NO EXISTE AÚN', W / 2, 330, 96, T(6, 'existe'), t, -.06, '#e8263a'); };
});
// 7 — "Así que pruebas con dátiles…" under the palms, dates rain onto the pizza dough
const tDat = T(7, 'dátiles…');
S(CUT(7), CUT(8), 'EG', 'day', (t) => {
  only(EG, yoChef); yoChef.set(SX, 0, -2.4); yoChef.draw({ face: 'determined', facing: 1, look: [.2, .5], armL: [70, -60], armR: [-70, 60], t });
  cam(v3(.4, 2.1, .6), v3(0, 1.1, -2.6), 46); lens = { focus: 3, blur: 8 };
  fx = (t) => { dates2d(W / 2 + 230, 520, .9 * backOut(tDat - .2, tDat + .1, t)); for (let i = 0; i < 6; i++) { const u = clamp((t - tDat - i * .08) * 2.2); if (u <= 0 || u >= 1) continue; ctx.beginPath(); ctx.ellipse(W / 2 - 150 + i * 60, lerp(600, 1450, u), 22, 13, i, 0, 7); ctx.fillStyle = '#7a4220'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
    pizza2d(W / 2, 1520, .9, 0, t > tDat + .35 ? 'dates' : 'plain'); };
});
// 8 — "y queda raro, pero dulce." the old man tastes: grimace → bliss
const tRar = T(8, 'raro,'), tDul = T(8, 'dulce.');
S(CUT(8), CUT(9), 'EG', 'day', (t) => {
  only(EG, viejo, yoChef); const sw = t > tDul - .1; viejo.set(-.4, 0, SZ + .2); viejo.draw({ face: sw ? 'blissful' : t > tRar - .1 ? 'puffed' : 'suspicious', facing: 1, look: [.3, 0], armL: [120, -60], sticker: sw ? 'sparkle' : null, stickerK: 1.3, t });
  yoChef.set(.6, 0, -2.4); yoChef.draw({ face: sw ? 'happy' : 'worried', facing: -1, t });
  const k = easeOut(CUT(8), CUT(9), t); cam(v3(lerp(-.4, 0, k), 1.6, SZ + lerp(3.2, 2.7, k)), v3(-.1, 1.5, SZ - .2), 44); lens = { focus: 2.8, blur: 8 };
  fx = (t) => { F.pill('RARO', 280, 330, 70, '#7a3ad8', tRar, t); F.pill('PERO DULCE', W - 300, 330, 70, '#ff5fa2', tDul, t); };
});
// 9 — "Pero los obreros de las pirámides prueban una porción…" workers drop the rope of the sled and eat
const tObr = T(9, 'obreros'), tPor = T(9, 'porción…');
S(CUT(9), CUT(10), 'EG', 'gold', (t) => {
  only(EG, ...obr); stall.visible = false; block.visible = true; rope.visible = true; block.position.set(2.6, 0, -4); rope.position.set(0, .75, -4);
  obr.forEach((c, i) => { const eat = t > tPor - .1 + i * .06; c.set(-1.5 + i * 1.0, 0, -2.6 + (i % 2) * .5); c.draw({ face: eat ? (i % 2 ? 'love' : 'blissful') : 'strain', facing: 1, look: [.2, .2], lean: eat ? 0 : 18, armL: eat ? [140, -60] : [80, 20], armR: eat ? [-30, -10] : [-80, -20], sticker: eat ? 'sparkle' : 'sweat', stickerK: 1.1, t }); });
  const k = easeOut(CUT(9), CUT(10), t); cam(v3(lerp(-1.2, -.6, k), 1.7, lerp(3.6, 3.0, k)), v3(0, 1.4, -2.4), 50); lens = { focus: 4.6, blur: 4 };
  fx = (t) => { F.pill('OBREROS', W / 2, 330, 70, '#8a5a2a', tObr, t); if (t > tPor - .1) obr.forEach((c, i) => { const [x, y] = Q.headTop(c, -.55); ctx.save(); ctx.translate(x + 40, y); ctx.rotate(-.5); ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(36, 40); ctx.lineTo(-36, 40); ctx.closePath(); ctx.fillStyle = '#d0582e'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }); };
});
// 10 — "y ahora tienes una fila de dos kilómetros." aerial: the queue snakes all the way to the pyramids
const tKm = T(10, 'kilómetros.');
S(CUT(10), CUT(11), 'EG', 'gold', (t) => {
  only(EG); longQ.visible = true; longQ.children.forEach((p, i) => { p.visible = i < 700 * ss(CUT(10) - .2, tKm + .3, t); p.position.y = Math.abs(Math.sin(t * 6 + (p.userData.ph ?? i))) * .06; });
  const k = easeOut(CUT(10), CUT(11), t); E.cam(v3(lerp(12, 16, k), lerp(14, 34, k), lerp(14, 22, k)), v3(0, 0, lerp(-10, -40, k)), 50); lens = { focus: 40, blur: 0 };
  fx = (t) => { E.bigText('2 KM DE FILA', W / 2, 330, 110, { color: '#ffd23f', stroke: INK, scale: backOut(tKm - .2, tKm + .1, t), rot: -.03 }); };
});
// 11 — "El faraón llega en persona y te ofrece oro." the pharaoh arrives with guards; servants carry gold
const tPer = T(11, 'persona'), tOro = T(11, 'oro.');
S(CUT(11), CUT(12), 'EG', 'gold', (t) => {
  only(EG, farao, guard, guard2, yoChef); const k = ss(CUT(11), tPer + .4, t); farao.set(lerp(-3.2, -.7, k), 0, SZ + .5); farao.draw({ face: 'smug', facing: 1, ...(k < 1 ? E.walkPose(t, .8) : {}), ...(t > tOro ? { armL: [120, 40] } : {}), t });
  guard.set(lerp(-4.2, -1.7, k), 0, SZ + 1.1); guard.draw({ face: 'stern', facing: 1, ...(k < 1 ? E.walkPose(t + .3, .8) : {}), t }); guard2.set(lerp(-4.0, -1.4, k), 0, SZ - .3); guard2.draw({ face: 'stern', facing: 1, t }); spearAt(0, lerp(-3.8, -1.3, k), SZ + 1.2, -.1);
  yoChef.set(.6, 0, -2.4); yoChef.draw({ face: 'shock', facing: -1, look: [-.5, 0], t });
  cam(v3(.2, 1.5, SZ + 5.2), v3(-.4, 1.4, SZ - .1), 48); lens = { focus: 5, blur: 4 };
  fx = (t) => { const [x, y] = Q.headTop(farao, -.3); coin(x + 120, y + 80, .5 * backOut(tOro - .1, tOro + .2, t), 1); TK.stamp('ORO', W / 2 + 170, 330, 130, tOro, t, -.08, '#f2c230'); };
});
// 12 — "Mucho oro…" throne hall: a mountain of gold
S(CUT(12), CUT(13), 'TH', 'hall', (t) => {
  only(TH); gold.visible = true; gold.position.set(0, 0, 1); const k = easeOut(CUT(12), CUT(13), t); E.cam(v3(lerp(-.8, .2, k), lerp(1.4, 1.1, k), lerp(4.4, 3.4, k)), v3(0, .7, 1), 50); lens = { focus: 3, blur: 4 };
  fx = (t) => { flame(...TK.toScreen(-2.6, 2.95, -3.6), .7, t); flame(...TK.toScreen(2.6, 2.95, -3.6), .7, t); for (let i = 0; i < 7; i++) F.spark(160 + i * 130, 900 + Math.sin(i * 2) * 160, 26 + 14 * Math.sin(t * 9 + i), .9, '#fff2a0'); E.bigText('MUCHO ORO', W / 2, 330, 120, { color: '#ffd23f', stroke: INK, scale: backOut(CUT(12), CUT(12) + .25, t), rot: -.03 }); };
});
// 13 — "a cambio de que la pizza sea solo para él." the pharaoh hugs the pizza; the workers' faces fall
const tSol = T(13, 'solo'), tEl = T(13, 'él.');
S(CUT(13), CUT(14), 'EG', 'gold', (t) => {
  only(EG, farao, obr[0], obr[1], obr[2]); farao.set(-.2, 0, SZ + .4); farao.draw({ face: 'evil', facing: 1, armL: [40, -110], armR: [-40, 110], t });
  [obr[0], obr[1], obr[2]].forEach((c, i) => { c.set(.9 + i * .7, 0, SZ - .6 - i * .5); c.draw({ face: t > tSol ? 'crying' : 'sad', facing: -1, look: [-.4, 0], t }); });
  const k = easeOut(CUT(13), CUT(14), t); cam(v3(lerp(.8, .4, k), 1.7, SZ + lerp(4.4, 3.8, k)), v3(.4, 1.5, SZ - .3), 46); lens = { focus: 4, blur: 6 };
  fx = (t) => { const [x, y] = Q.headTop(farao, -.6); pizza2d(x, y + 30, .45, -.1, 'dates'); TK.stamp('SOLO PARA ÉL', W / 2, 330, 100, tEl - .2, t, -.06, '#7a3ad8'); };
});
// 14 — "¿Aceptas el oro…" the boy between: gold on the left
S(CUT(14), CUT(15), 'EG', 'gold', (t) => {
  only(EG, yo, farao); stall.visible = true; farao.set(-1.1, 0, SZ + .5); farao.draw({ face: 'smug', facing: 1, armL: [120, 40], t }); yo.set(.2, 0, SZ + .2); yo.draw({ face: 'think', facing: -1, look: [-.6, 0], blink: E.blinkAt(t), t });
  cam(v3(-.6, 1.6, SZ + 3.8), v3(-.4, 1.5, SZ), 46); lens = { focus: 3.6, blur: 7 };
  fx = (t) => { coin(260, 760, .7 * backOut(CUT(14), CUT(14) + .25, t), 1); choice(W / 2, '¿EL ORO?', '#e8a51a', backOut(T(14, 'oro…') - .1, T(14, 'oro…') + .2, t)); };
});
// 15 — "o te quedas con el pueblo?" turning to the workers' queue on the right
S(CUT(15), CUT(16), 'EG', 'gold', (t) => {
  only(EG, yo, obr[0], obr[1], obr[3], chico); yo.set(-.6, 0, SZ + .2); yo.draw({ face: 'worried', facing: 1, look: [.6, 0], t });
  [obr[0], obr[1], obr[3], chico].forEach((c, i) => { c.set(.5 + i * .55, 0, SZ - .2 - i * .45); c.draw({ face: ['happy', 'grin', 'smile', 'awe'][i], facing: -1, armL: [150, 20], blink: E.blinkAt(t, i), t }); });
  cam(v3(.6, 1.6, SZ + 4.0), v3(.4, 1.4, SZ - .4), 48); lens = { focus: 4, blur: 6 };
  fx = (t) => choice(W / 2, '¿EL PUEBLO?', '#1fa84a', backOut(T(15, 'pueblo?') - .2, T(15, 'pueblo?') + .1, t));
});
// 16 — "Comenta ocho si te quedas con los obreros." the boy in the middle, both choices, comment CTA
const tOch = T(16, 'ocho');
S(CUT(16), END, 'EG', 'gold', (t) => {
  only(EG, yo, farao, obr[0], obr[1]); farao.set(-1.6, 0, SZ + .2); farao.draw({ face: 'smug', facing: 1, t }); obr[0].set(1.4, 0, SZ - .2); obr[0].draw({ face: 'happy', facing: -1, armL: [150, 20], t }); obr[1].set(2.0, 0, SZ - .6); obr[1].draw({ face: 'grin', facing: -1, t });
  yo.set(0, 0, SZ + .4); yo.draw({ face: 'think', facing: 1, look: [0, -.3], armR: [-150, 50], t });
  const k = easeOut(CUT(16), END, t); cam(v3(0, 1.7, SZ + lerp(6.0, 6.8, k)), v3(0, 1.4, SZ), 52); lens = { focus: 6, blur: 3 };
  fx = (t) => { choice(270, 'ORO', '#e8a51a', 1, 360); choice(W - 270, 'PUEBLO', '#1fa84a', 1, 360); HK.commentCTA('COMENTA «OCHO»', tOch - .15, t, 1470); TK.blackout(ss(END - .35, END, t)); };
});

E.run({
  duration: END, sets: { EG, TH }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 34); L.cine(shot.env.day ? L.RICKS_DAY : L.RICKS); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true, amp: 2.4, period: 1.2 } }, xfade: 3 / 30,
});
