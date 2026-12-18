// ¿QUÉ PASARÍA SI VENDIERAS COCA-COLA EN EL ANTIGUO EGIPTO? — guion del usuario (2026-12-18), cartoon 3D, cuerpo v2,
// cámara y grado RicksClips medidos (encuadre keep), narrador Jorge, 60 fps. Escenario propio (no es una ciudad de TK.city):
// desierto con pirámides, Nilo, palmeras y casas de adobe; puesto de bebidas; salón del faraón; noche con antorchas.
// Las latas son genéricas (roja con onda blanca y «COLA»), sin el logotipo real.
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
const { T, CUT, SEG, END, WD } = await K.timing('cocacola');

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
// the stall: posts, striped awning, counter with crates of cans
const canTex = TK.canvasTex(128, 256, (g) => { g.fillStyle = '#e0141c'; g.fillRect(0, 0, 128, 256); g.strokeStyle = '#ffffff'; g.lineWidth = 16; g.beginPath(); g.moveTo(0, 150); g.bezierCurveTo(40, 110, 80, 190, 128, 140); g.stroke(); TK.text(g, 'COLA', 64, 95, 34, '#ffffff'); }).t;
const canGeo = new THREE.CylinderGeometry(.034, .034, .12, 18), canM = [new THREE.MeshStandardMaterial({ map: canTex, roughness: .3, metalness: .4 }), new THREE.MeshStandardMaterial({ color: '#d8dce4', roughness: .2, metalness: .8 }), new THREE.MeshStandardMaterial({ color: '#d8dce4', roughness: .2, metalness: .8 })];
const can3d = () => new THREE.Mesh(canGeo, canM);
const stall = new THREE.Group(); { for (const x of [-1.4, 1.4]) for (const z of [-.6, .6]) { const p = L.pbox(.1, 2.5, .1, '#8a5a32', 'wood'); p.position.set(x, 1.25, z); stall.add(p); }
  const aw = TK.board(512, 128, 3.2, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e0141c'; g.fillRect(i * 64, 0, 64, 128); } }); aw.rotation.x = -Math.PI / 2 + .25; aw.position.set(0, 2.5, 0); stall.add(aw);
  const counter = L.rbox(2.9, .9, 1.0, .05, '#a8743a', 'wood'); counter.position.set(0, .45, .3); stall.add(counter);
  const crate = L.pbox(.8, .3, .55, '#c89a5a', 'wood'); crate.position.set(-.7, 1.05, .3); stall.add(crate);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const c = can3d(); c.position.set(-1.0 + i * .14, 1.26, .15 + j * .15); stall.add(c); }
  for (let i = 0; i < 6; i++) { const c = can3d(); c.scale.setScalar(1.4); c.position.set(.2 + (i % 3) * .2, 1.0 + Math.floor(i / 3) * .17, .45); stall.add(c); }
  const sign = TK.board(256, 96, 1.4, (g) => { g.fillStyle = '#e0141c'; g.fillRect(0, 0, 256, 96); g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.strokeRect(6, 6, 244, 84); TK.text(g, 'BEBIDA MÁGICA', 128, 50, 30, '#ffffff'); }); sign.position.set(0, 2.15, .62); stall.add(sign); }
stall.position.set(0, 0, -3.2); EG.add(stall);
// a big crate of 1000 cans next to the traveller (arrival)
const bigCrate = new THREE.Group(); { const b = L.rbox(1.4, .8, 1, .05, '#c89a5a', 'wood'); b.position.y = .4; bigCrate.add(b); for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { const c = can3d(); c.position.set(-.6 + i * .15, .86, -.38 + j * .15); bigCrate.add(c); } } EG.add(bigCrate);
// spears for the guards
const spear = () => { const g = new THREE.Group(); const s = L.pmesh(new THREE.CylinderGeometry(.02, .02, 2.4, 8), L.paint('#8a5a32', 'wood')); s.position.y = 1.2; g.add(s); const h = L.pmesh(new THREE.ConeGeometry(.06, .3, 8), L.paint('#d8dce4', 'metal', { metal: .7 })); h.position.y = 2.5; g.add(h); return g; };
const spears = [spear(), spear(), spear()]; spears.forEach(s => EG.add(s));
// stone block on a sled (pyramid builders) + beer jars
const block = new THREE.Group(); { const b = L.rbox(1.6, 1.1, 1.2, .06, '#e6c38a', 'stone'); b.position.y = .75; block.add(b); const sled = L.pbox(2, .14, 1.3, '#8a5a32', 'wood'); sled.position.y = .1; block.add(sled); } EG.add(block);
const rope = L.pmesh(new THREE.CylinderGeometry(.02, .02, 4, 6), L.paint('#c8a060', 'grain')); rope.rotation.z = Math.PI / 2; EG.add(rope);
const queue = HK.miniCrowd(Array.from({ length: 100 }, (_, i) => { const row = Math.floor(i / 20), u = i % 20; const x = row % 2 ? 9 - u * 1.0 : -10 + u * 1.0; return [x + 1.2, 1.2 + row * 1.5]; }), 7); EG.add(queue);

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

// ---------- cast (body v2): the traveller (modern clothes) + Egyptians ----------
const LK = castLooks('cocacola', [{ g: 'm', hat: 1, hatKind: 'backcap', outfit: 'hoodie' }]);
const yo = new Toon({ shirt: '#e0141c', pants: '#2a3a6a', ...LK[0], backpack: '#ffd23f', seed: 3 });
const EGY = (o) => new Toon({ shirt: '#f4ecd8', pants: '#efe6d2', hair: { color: '#1a1410', style: o.style }, hat: o.hat ?? null, hatColor: o.hatColor ?? '#f2c230', hatStripes: o.hatStripes, necklace: o.neck, build: o.build ?? 'adult', h: o.h, seed: o.seed });
const guard = EGY({ style: 'short', hat: 'nemes', hatColor: '#f4ecd8', hatStripes: '#c83a2a', neck: '#1f4fa8', seed: 11 });
const guard2 = EGY({ style: 'buzz', hat: 'band', hatColor: '#f2c230', neck: '#3fb39b', seed: 12 });
const mujer = EGY({ style: 'long', neck: '#e8453c', seed: 13 }), chico = EGY({ style: 'bowl', build: 'kid', seed: 14 }), viejo = EGY({ style: 'bald', neck: '#7a3ad8', seed: 15 });
const mujer2 = EGY({ style: 'wavy-long', hat: 'band', hatColor: '#1f4fa8', seed: 16 });
const farao = new Toon({ shirt: '#f2c230', pants: '#f4ecd8', hair: { color: '#1a1410', style: 'bald' }, hat: 'nemes', hatColor: '#f2c230', hatStripes: '#1f4fa8', necklace: '#1f4fa8', h: 1.86, seed: 17 });
const sacer = EGY({ style: 'bald', neck: '#f2c230', seed: 18 }), sacer2 = EGY({ style: 'bald', hat: 'band', hatColor: '#7a3ad8', seed: 19 });
const cast = [yo, guard, guard2, mujer, chico, viejo, mujer2, farao, sacer, sacer2];
const only = (set, ...vis) => cast.forEach(c => { if (vis.includes(c) && c.group.parent !== set) set.add(c.group); c.group.visible = vis.includes(c); });
const spearAt = (i, x, z, tilt = 0) => { const s = spears[i]; s.visible = true; s.position.set(x, 0, z); s.rotation.set(0, 0, tilt); };

// ---------- 2D props ----------
const can2d = (x, y, s, rot = 0, a = 1, open = 0) => { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = a; ctx.lineWidth = 8; ctx.strokeStyle = INK;
  E.roundRect(-55, -110, 110, 220, 22); ctx.fillStyle = '#e0141c'; ctx.fill(); ctx.save(); ctx.clip(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-60, 40); ctx.bezierCurveTo(-20, 0, 20, 80, 60, 30); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-40, -110, 16, 220); ctx.restore();
  ctx.lineWidth = 8; ctx.strokeStyle = INK; E.roundRect(-55, -110, 110, 220, 22); ctx.stroke(); TK.text(ctx, 'COLA', 0, -30, 38, '#ffffff');
  ctx.beginPath(); ctx.ellipse(0, -110, 52, 14, 0, 0, 7); ctx.fillStyle = '#d8dce4'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(10, -112, 18, 6, open * .6, 0, 7); ctx.fillStyle = open > 0 ? '#2a2a30' : '#b8bcc4'; ctx.fill(); ctx.restore(); };
const spray = (x, y, t, t0, a = 1) => { if (t < t0 || a <= 0) return; const k = t - t0; ctx.save(); for (let i = 0; i < 40; i++) { E.srand(i + 5); const ang = -Math.PI / 2 + E.rr(-.9, .9), sp = E.rr(300, 900), d = sp * k * (1 - k * .3); const px = x + Math.cos(ang) * d, py = y + Math.sin(ang) * d + 500 * k * k; ctx.globalAlpha = a * clamp(1.4 - k); ctx.fillStyle = i % 3 ? '#8a3a1a' : '#f4e0c0'; ctx.beginPath(); ctx.arc(px, py, E.rr(6, 16), 0, 7); ctx.fill(); } ctx.restore(); };
const snake = (x, y, s, k, t) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); ctx.lineCap = 'round'; const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push([Math.sin(u * 9 + t * 8) * 30 * u, -u * 260]); }
  for (const [w, c] of [[44, INK], [32, '#3fae4a']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.stroke(); }
  const [hx, hy] = pts[20]; ctx.beginPath(); ctx.ellipse(hx, hy - 10, 34, 26, 0, 0, 7); ctx.fillStyle = '#3fae4a'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); for (const sx of [-12, 12]) { ctx.beginPath(); ctx.arc(hx + sx, hy - 18, 7, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(hx + sx, hy - 18, 3, 0, 7); ctx.fillStyle = INK; ctx.fill(); }
  ctx.strokeStyle = '#e8263a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(hx, hy + 12); ctx.lineTo(hx, hy + 30 + Math.sin(t * 20) * 5); ctx.lineTo(hx - 8, hy + 38); ctx.moveTo(hx, hy + 30); ctx.lineTo(hx + 8, hy + 38); ctx.stroke(); ctx.restore(); };
const sugar = (x, y, s, a) => { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; for (const [dx, dy] of [[-60, 30], [60, 30], [0, -50]]) { E.roundRect(dx - 50, dy - 50, 100, 100, 14); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#dfe6f0'; ctx.fillRect(dx - 40, dy + 22, 80, 14); } ctx.restore(); };
const honey = (x, y, s, a, t) => { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-90, -60); ctx.bezierCurveTo(-140, 0, -120, 110, 0, 110); ctx.bezierCurveTo(120, 110, 140, 0, 90, -60); ctx.closePath(); ctx.fillStyle = '#c8742a'; ctx.fill(); ctx.stroke();
  E.roundRect(-100, -95, 200, 42, 14); ctx.fillStyle = '#a85a22'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-60, -55); ctx.quadraticCurveTo(-70, 10 + Math.sin(t * 3) * 10, -50, 20); ctx.quadraticCurveTo(-40, -10, -30, -55); ctx.fillStyle = '#ffb830'; ctx.fill(); ctx.stroke(); TK.text(ctx, 'MIEL', 0, 40, 54, '#ffe9a8', { stroke: 10 });
  const bx = 120 + Math.sin(t * 4) * 40, by = -150 + Math.cos(t * 5) * 25; ctx.beginPath(); ctx.ellipse(bx, by, 30, 22, 0, 0, 7); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.fillRect(bx - 6, by - 21, 9, 42); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(bx - 4, by - 30, 14, 20, -.4 + Math.sin(t * 40) * .3, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); };
const coin = (x, y, s, a) => { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(0, 0, 90, 0, 7); ctx.fillStyle = '#f2c230'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 66, 0, 7); ctx.lineWidth = 5; ctx.stroke(); TK.text(ctx, '$', 0, 6, 90, '#c89a20'); ctx.restore(); };
const bread = (x, y, s, a, n = 3) => { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; for (let i = 0; i < n; i++) { const dx = (i - (n - 1) / 2) * 120, dy = (i % 2) * -40; ctx.beginPath(); ctx.ellipse(dx, dy, 80, 50, 0, 0, 7); ctx.fillStyle = '#d89a4a'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 5; for (const o of [-30, 0, 30]) { ctx.beginPath(); ctx.moveTo(dx + o - 12, dy - 22); ctx.lineTo(dx + o + 12, dy + 8); ctx.stroke(); } } ctx.restore(); };
const beer = (x, y, s, a, t) => { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-40, -110); ctx.lineTo(-50, -80); ctx.bezierCurveTo(-130, -40, -110, 100, -20, 130); ctx.lineTo(20, 130); ctx.bezierCurveTo(110, 100, 130, -40, 50, -80); ctx.lineTo(40, -110); ctx.closePath(); ctx.fillStyle = '#c8602a'; ctx.fill(); ctx.stroke();
  for (const [dx, dy, r] of [[-30, -120, 30], [5, -135, 36], [38, -118, 28]]) { ctx.beginPath(); ctx.arc(dx, dy + Math.sin(t * 4 + dx) * 4, r, 0, 7); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.stroke(); } ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-80, 10); ctx.lineTo(80, 10); ctx.stroke(); ctx.restore(); };
const plates = (c, k) => { if (k <= 0) return; const [x, y] = Q.headTop(c, -.32); for (const sx of [-1, 1]) { ctx.save(); ctx.translate(x + sx * 52, y); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 48, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 32, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = '#9ab0c8'; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 14, 0, 7); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); } };
const flame = (x, y, s, t) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, -20, 0, 0, -20, 140); g.addColorStop(0, 'rgba(255,190,90,.6)'); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.fillRect(-140, -160, 280, 280); ctx.globalCompositeOperation = 'source-over';
  for (const [c, k] of [['#ff6a1a', 1], ['#ffd23f', .6]]) { ctx.beginPath(); ctx.moveTo(-28 * k, 0); ctx.bezierCurveTo(-34 * k, -40 * k, -6 * k + Math.sin(t * 14) * 6, -60 * k, 0, -95 * k + Math.sin(t * 11) * 8); ctx.bezierCurveTo(10 * k, -60 * k, 34 * k, -40 * k, 28 * k, 0); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); } ctx.restore(); };
const rays = (x, y, a, t, col = '255,214,120') => { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.rotate(t * .15); for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI * 2 / 14); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-70, -900); ctx.lineTo(70, -900); ctx.closePath(); ctx.fillStyle = `rgba(${col},${.16 * a})`; ctx.fill(); } ctx.restore(); };
const cansRow = (n, y, k, t, lit = -1) => { const w = 92; for (let i = 0; i < 10; i++) { const x = W / 2 + (i - 4.5) * w; const on = i < n; can2d(x, y + (i === lit ? Math.sin(t * 10) * 6 : 0), .42, 0, k * (on ? 1 : .18)); } };

const ENV = {
  day: { skyTop: '#2f86e0', skyBot: '#ffe6bc', fog: ['#f6dcae', 90, 480], hemiSky: '#fff0d0', hemiGround: '#b08850', hemiI: 1.1, sunI: 2.6, sunColor: '#fff0d0', sunDir: [-.6, .9, .6], exposure: 1.05, tint: '#fffaf0', day: true },
  gold: { skyTop: '#3a5ab8', skyBot: '#ffc080', fog: ['#f0b880', 80, 420], hemiSky: '#ffe0b0', hemiGround: '#a06a3a', hemiI: 1.05, sunI: 2.4, sunColor: '#ffc890', sunDir: [-.8, .5, .6], exposure: 1.08, tint: '#fff2e0' },
  hall: { skyTop: '#1a120a', skyBot: '#2a1a0e', fog: null, hemiSky: '#ffd8a0', hemiGround: '#6a4a2a', hemiI: .9, sunI: 1.4, sunColor: '#ffd8a0', sunDir: [.3, .9, .7], exposure: 1.12, tint: '#fff0dc', sky: false },
  night: { skyTop: '#060a22', skyBot: '#24305a', fog: ['#1a2040', 40, 260], hemiSky: '#6a78b8', hemiGround: '#3a2a20', hemiI: .7, sunI: .8, sunColor: '#a0b0ff', sunDir: [.3, .9, .6], stars: true, exposure: 1.15, tint: '#ffe8d8' },
};
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update: (t, lt) => { fx = () => {}; reset(); update(t, lt); }, hard: true });
let lens = {}, fx = () => {};
const cam = (p, l, fov = 40, roll = 0, far = 1.3) => { p = l.clone().add(p.clone().sub(l).multiplyScalar(far)); const d = p.distanceTo(l); return E.cam(p, v3(l.x, l.y - d * .11, l.z), fov, roll); };
const reset = () => { spears.forEach(s => s.visible = false); bigCrate.visible = false; queue.visible = false; block.visible = false; rope.visible = false; gold.visible = false; stall.visible = true; };
const SX = 0, SZ = -1.9; // where you stand at the stall

// ===================== SHOTS =====================
// 0a — "¡Llegas al antiguo Egipto…" flash of arrival among the dunes, pyramids behind. Title
const tEgi = T(0, 'egipto'), tMil = T(0, 'mil'), tCoc = T(0, 'cocacola');
S(0, tMil - .12, 'EG', 'day', (t) => {
  only(EG, yo); stall.visible = false; bigCrate.visible = true; bigCrate.position.set(1.2, 0, 2.2); const k = ss(.05, .5, t);
  yo.set(-.2, .6 * (1 - k), 2.4); yo.draw({ face: t < .6 ? 'shock' : 'awe', facing: 1, look: [.2, .4], armL: [140, -20], armR: [-140, 20], squash: .25 * (1 - ss(.45, .7, t)), t });
  cam(v3(-1.2, 1.3, 7.6), v3(.2, 1.9, 0), 50); lens = { focus: 5.4, blur: 3 };
  fx = (t) => { E.flash(1 - ss(0, .35, t)); TK.title(t, ['¿COCA-COLA EN EL', 'ANTIGUO EGIPTO?'], tMil - .2, ['#ffffff', '#ffd23f'], 290, 100); };
});
// 0b — "…con mil latas de Coca-Cola…" push on the crate, 1000 counter
S(tMil - .12, CUT(1), 'EG', 'day', (t) => {
  only(EG, yo); stall.visible = false; bigCrate.visible = true; bigCrate.position.set(1.2, 0, 2.2);
  yo.set(-.2, 0, 2.4); yo.draw({ face: 'grin', facing: 1, look: [.6, -.5], armR: [-60, -70], t });
  cam(v3(.6, 1.6, 5.6), v3(.7, .9, 2.3), 44); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { const n = Math.round(1000 * easeOut(tMil - .1, tMil + .5, t)); E.bigText(`${n} LATAS`, W / 2, 380, 120, { color: '#ffffff', stroke: INK, scale: backOut(tMil - .1, tMil + .15, t), rot: -.03 }); can2d(W / 2, 640, .7 * backOut(tCoc - .1, tCoc + .2, t), .12); };
});
// 1 — "y casi te ejecutan!" two guards point spears at you
const tEje = T(1, 'ejecutan');
S(CUT(1), CUT(2), 'EG', 'day', (t) => {
  only(EG, yo, guard, guard2); stall.visible = false; bigCrate.visible = true; bigCrate.position.set(1.2, 0, 2.2);
  yo.set(-.2, 0, 2.4); yo.draw({ face: t > tEje ? 'terror' : 'scared', facing: 1, armL: [160, -10], armR: [-160, 10], sticker: 'sweat', stickerK: 1.2, t });
  guard.set(-1.6, 0, 2.2); guard.draw({ face: 'furious', facing: 1, armR: [-80, -20], lean: 10, t }); guard2.set(1.4, 0, 2.6); guard2.draw({ face: 'stern', facing: -1, armL: [80, 20], lean: 10, t });
  spearAt(0, -1.15, 2.3, -1.1 - .1 * ss(SEG(1), tEje, t)); spearAt(1, .95, 2.7, 1.1 + .1 * ss(SEG(1), tEje, t));
  cam(v3(0, 1.5, 6.2), v3(-.1, 1.4, 2.4), 46, shake(t, tEje, .3, .5)); lens = { focus: 3.8, blur: 7 };
  fx = (t) => TK.stamp('¡CASI TE EJECUTAN!', W / 2, 360, 76, tEje - .05, t, -.07, '#e8263a');
});
// 2 — "Abres la primera lata y…" close: you hold the can, finger on the tab
S(CUT(2), CUT(3), 'EG', 'day', (t) => {
  only(EG, yo, mujer, viejo); yo.set(SX, 0, SZ); yo.draw({ face: 'cheeky', facing: 1, look: [.3, -.3], armR: [-70, -90], t });
  mujer.set(-1.5, 0, SZ + 1.2); mujer.draw({ face: 'suspicious', facing: 1, t }); viejo.set(1.6, 0, SZ + 1.4); viejo.draw({ face: 'think', facing: -1, t });
  cam(v3(.3, 1.7, SZ + 4.2), v3(.1, 1.4, SZ), 44); lens = { focus: 4.2, blur: 8 };
  fx = (t) => { const k = easeOut(CUT(2), CUT(2) + .3, t); can2d(W / 2 + 40, 880, .95 * k, -.1); const u = ss(T(2, 'lata'), CUT(3), t); ctx.save(); ctx.translate(W / 2 + 70, 750 - 20 * u); ctx.beginPath(); ctx.ellipse(0, 0, 30, 40, -.4, 0, 7); ctx.fillStyle = '#f7f1ea'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); };
});
// 3 — "¡PSSST!" spray burst, white flash, everyone recoils
const tPs = SEG(3);
S(CUT(3), CUT(4), 'EG', 'day', (t) => {
  only(EG, yo, mujer, viejo); yo.set(SX, 0, SZ); yo.draw({ face: 'shock', facing: 1, armR: [-70, -90], lean: -8, t });
  mujer.set(-1.5, 0, SZ + 1.2); mujer.draw({ face: 'scream', facing: 1, lean: -15, armL: [150, -30], t }); viejo.set(1.6, 0, SZ + 1.4); viejo.draw({ face: 'terror', facing: -1, lean: -15, t });
  cam(v3(.2, 1.5, SZ + 3.4), v3(.1, 1.5, SZ), 46, shake(t, tPs, .3, .5)); lens = { focus: 3.4, blur: 9 };
  fx = (t) => { can2d(W / 2 + 40, 880, .95, -.1, 1, 1); spray(W / 2 + 50, 780, t, tPs); E.flash(.5 * (1 - ss(tPs, tPs + .2, t))); E.bigText('¡PSSST!', W / 2, 380, 170, { color: '#ffffff', stroke: INK, scale: backOut(tPs - .05, tPs + .15, t) * (1 + .05 * Math.sin(t * 40)), rot: -.05 }); };
});
// 4 — "Todos gritan." the market crowd screams and jumps
S(CUT(4), CUT(5), 'EG', 'day', (t) => {
  only(EG, mujer, viejo, chico, mujer2, guard2); const g = [mujer, viejo, chico, mujer2, guard2];
  g.forEach((c, i) => { const j = Math.abs(Math.sin(t * 9 + i)) * .25; c.set(-2 + i * 1.0, j, SZ + 1.6 + (i % 2) * .5); c.draw({ face: i % 2 ? 'terror' : 'scream', facing: i < 2 ? 1 : -1, armL: [160, -20], armR: [-160, 20], sticker: i === 2 ? 'scared' : null, t }); });
  cam(v3(0, 1.6, SZ + 6.6), v3(0, 1.3, SZ + 1.8), 48); lens = { focus: 4.8, blur: 6 };
  fx = (t) => F.pill('¡TODOS GRITAN!', W / 2, 360, 80, '#e8263a', SEG(4), t);
});
// 5 — "Creen que es una serpiente atrapada adentro." thought: a snake pops out of the can
const tSer = T(5, 'serpiente');
S(CUT(5), CUT(6), 'EG', 'day', (t) => {
  only(EG, viejo); viejo.set(.6, 0, SZ + 1.4); viejo.draw({ face: 'scared', facing: -1, look: [-.6, .4], armL: [110, -40], t });
  cam(v3(.9, 1.7, SZ + 4.6), v3(.3, 1.8, SZ + 1.4), 44); lens = { focus: 3.2, blur: 9 };
  fx = (t) => { const [x, y] = Q.headTop(viejo, .2); TK.thought('', x - 230, y - 120, 1.35 * backOut(SEG(5), SEG(5) + .25, t), t); can2d(x - 230, y - 50, .42, 0, ss(SEG(5), SEG(5) + .2, t), 1); snake(x - 225, y - 90, .5, backOut(tSer - .1, tSer + .25, t), t); F.pill('¿UNA SERPIENTE?', W / 2, 360, 72, '#3fae4a', tSer, t); };
});
// 6 — "Un guardia la prueba…" the guard sips, eyes closed
S(CUT(6), CUT(7), 'EG', 'day', (t) => {
  only(EG, guard, yo); guard.set(.5, 0, SZ + .8); guard.draw({ face: 'suspicious', facing: -1, armL: [130, 70], t }); yo.set(-.9, 0, SZ + .3); yo.draw({ face: 'grin', facing: 1, t }); spearAt(0, .95, SZ + .9, .15);
  cam(v3(.2, 1.7, SZ + 4.0), v3(.1, 1.5, SZ + .6), 44); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { const [x, y] = Q.headTop(guard, -.48); can2d(x - 70, y + 20, .4, -1.2 * ss(CUT(6), CUT(6) + .4, t), 1, 1); F.pill('UN GUARDIA', W / 2, 360, 76, '#c83a2a', SEG(6), t); };
});
// 7 — "y abre los ojos como platos." big push into his face: plates for eyes
const tPla = T(7, 'platos');
S(CUT(7), CUT(8), 'EG', 'gold', (t) => {
  only(EG, guard); guard.set(.5, 0, SZ + .8); guard.draw({ face: 'awe', facing: -1, look: [0, .1], armL: [130, 60], t });
  const k = easeOut(CUT(7), CUT(8), t); cam(v3(.5, 1.75, SZ + lerp(3.0, 2.2, k)), v3(.5, 1.75, SZ + .8), 40); lens = { focus: 1.6, blur: 14 };
  fx = (t) => { plates(guard, backOut(tPla - .15, tPla + .1, t)); TK.sticker('!', W / 2 + 260, 560, 150, '#ffd23f', T(7, 'ojos'), t, .1); };
});
// 8 — "En Egipto no existía el azúcar." sugar cubes crossed out over the desert
const tAzu = T(8, 'azúcar');
S(CUT(8), CUT(9), 'EG', 'day', (t) => {
  only(EG); stall.visible = false; const e = easeOut(CUT(8), CUT(9), t);
  cam(v3(lerp(-6, -4, e), 2.2, 10), v3(-6, 6, -60), 50); lens = { focus: 40, blur: 0 };
  fx = (t) => { sugar(W / 2, 760, 1.6 * backOut(SEG(8), SEG(8) + .25, t), 1); HK.noSign(W / 2, 760, 240, backOut(tAzu - .1, tAzu + .2, t)); F.pill('SIN AZÚCAR', W / 2, 400, 84, '#3a3e48', tAzu, t); };
});
// 9 — "Lo más dulce que habían probado era la miel." honey pot with a bee
const tMie = T(9, 'miel');
S(CUT(9), CUT(10), 'EG', 'gold', (t) => {
  only(EG, chico); chico.set(.2, 0, SZ + 1.2); chico.draw({ face: 'blissful', facing: 1, armR: [-90, -70], t });
  cam(v3(.3, 1.2, SZ + 3.6), v3(.2, 1.0, SZ + 1.2), 44); lens = { focus: 2.4, blur: 9 };
  fx = (t) => { honey(W / 2 + 230, 560, .95 * backOut(SEG(9), SEG(9) + .25, t), 1, t); F.pill('LO MÁS DULCE', W / 2, 330, 72, '#c8742a', T(9, 'dulce'), t); };
});
// 10 — "En minutos tienes una fila de cien personas." aerial: the queue snakes across the plaza
S(CUT(10), CUT(11), 'EG', 'day', (t) => {
  only(EG, yo); queue.visible = true; queue.children.forEach((p, i) => { p.visible = i < 100 * ss(SEG(10), T(10, 'personas') + .4, t); p.position.y = Math.abs(Math.sin(t * 6 + p.userData.ph)) * .06; });
  yo.set(SX, 0, SZ); yo.draw({ face: 'grin', facing: 1, armL: [150, -20], t });
  const e = easeOut(CUT(10), CUT(11), t); cam(v3(lerp(2, 0, e), lerp(11, 14, e), lerp(14, 16, e)), v3(0, 0, 4), 54); lens = { focus: 16, blur: 2 };
  fx = (t) => { const n = Math.round(100 * ss(SEG(10), T(10, 'personas') + .4, t)); E.bigText(`${n} PERSONAS`, W / 2, 360, 104, { color: '#ffd23f', stroke: INK, scale: backOut(SEG(10), SEG(10) + .2, t), rot: -.03 }); };
});
// 11 — "Pero hay un problema: no existen las monedas." you frown; a coin crossed out
const tMon = T(11, 'monedas');
S(CUT(11), CUT(12), 'EG', 'day', (t) => {
  only(EG, yo, mujer2); yo.set(SX, 0, SZ); yo.draw({ face: t > tMon ? 'worried' : 'think', facing: 1, armR: [-150, 60], t }); mujer2.set(1.3, 0, SZ + .9); mujer2.draw({ face: 'smile', facing: -1, armL: [80, 0], t });
  cam(v3(.5, 1.7, SZ + 3.8), v3(.5, 1.5, SZ + .4), 44); lens = { focus: 3.6, blur: 8 };
  fx = (t) => { F.pill('PROBLEMA', W / 2, 330, 80, '#e8263a', T(11, 'problema'), t); coin(W / 2, 620, 1.1 * backOut(tMon - .2, tMon + .05, t), 1); HK.noSign(W / 2, 620, 130, backOut(tMon, tMon + .2, t)); };
});
// 12 — "Te pagan con pan…" a woman hands you loaves
S(CUT(12), CUT(13), 'EG', 'gold', (t) => {
  only(EG, yo, mujer2); yo.set(SX, 0, SZ); yo.draw({ face: 'bored', facing: 1, armR: [-70, -40], t }); mujer2.set(1.1, 0, SZ + .7); mujer2.draw({ face: 'happy', facing: -1, armL: [80, 10], t });
  cam(v3(.6, 1.4, SZ + 3.4), v3(.5, 1.2, SZ + .4), 44); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { bread(W / 2, 700, .9 * backOut(T(12, 'pan') - .1, T(12, 'pan') + .15, t), 1); F.pill('PAN', W / 2, 360, 100, '#d89a4a', T(12, 'pan'), t); };
});
// 13 — "y con cerveza." a big clay jar of beer lands on the counter
const tCer = T(13, 'cerveza');
S(CUT(13), CUT(14), 'EG', 'gold', (t) => {
  only(EG, yo, viejo); yo.set(SX, 0, SZ); yo.draw({ face: t > tCer ? 'shock' : 'bored', facing: 1, t }); viejo.set(1.2, 0, SZ + .7); viejo.draw({ face: 'grin', facing: -1, armL: [90, 0], t });
  cam(v3(.5, 1.5, SZ + 3.2), v3(.5, 1.3, SZ + .4), 44, shake(t, tCer + .1, .25, .3)); lens = { focus: 3.2, blur: 8 };
  fx = (t) => { beer(W / 2 + 20, 700 - 300 * (1 - easeIn(tCer - .35, tCer + .05, t)), 1.1, ss(tCer - .35, tCer - .2, t), t); E.bigText('¿CERVEZA?', W / 2, 360, 110, { color: '#ffd23f', stroke: INK, scale: backOut(tCer, tCer + .2, t), rot: .03 }); };
});
// 14 — "Sí, a los constructores de las pirámides les pagaban con cerveza." builders haul a block; payday jars
const tCon = T(14, 'constructores'), tPag = T(14, 'pagaban');
S(CUT(14), CUT(15), 'EG', 'gold', (t) => {
  only(EG, guard2, chico, viejo); stall.visible = false; block.visible = true; rope.visible = true; const bx = lerp(4, 2.6, ss(CUT(14), CUT(15), t)); block.position.set(bx, 0, -4); rope.position.set(bx - 2.6, .75, -4);
  [guard2, viejo, chico].forEach((c, i) => { c.set(bx - 2.2 - i * 1.0, 0, -3.9 + (i % 2) * .2); c.draw({ face: 'strain', facing: -1, lean: -14, armL: [60, 30], armR: [-120, 30], ...E.walkPose(t * .5 + i), t }); });
  cam(v3(-.6, 2.0, 3.6), v3(.4, 1.6, -4), 48); lens = { focus: 7.5, blur: 4 };
  fx = (t) => { F.pill('CONSTRUCTORES', W / 2, 330, 70, '#c8742a', tCon, t); if (t > tPag - .1) { beer(W / 2 - 220, 620, .55, ss(tPag - .1, tPag + .1, t), t); beer(W / 2 + 220, 620, .55, ss(tPag, tPag + .2, t), t); F.pill('SUELDO: CERVEZA', W / 2, 470, 64, '#c8602a', tPag, t); } };
});
// 15 — "Pero entonces llega el faraón." low angle, the pharaoh walks in between guards; trumpets
const tFar = T(15, 'faraón');
S(CUT(15), CUT(16), 'EG', 'gold', (t) => {
  only(EG, farao, guard, guard2); stall.visible = false; const k = ss(CUT(15), tFar + .3, t);
  farao.set(lerp(-1.4, 0, k), 0, 1.2); farao.draw({ face: 'stern', facing: 1, ...(k < 1 ? E.walkPose(t, .6) : {}), t });
  guard.set(lerp(-2.6, -1.3, k), 0, .6); guard.draw({ face: 'stern', facing: 1, ...(k < 1 ? E.walkPose(t + .3, .6) : {}), t }); guard2.set(lerp(-.2, 1.3, k), 0, .6); guard2.draw({ face: 'stern', facing: 1, ...(k < 1 ? E.walkPose(t + .6, .6) : {}), t });
  spearAt(0, lerp(-2.15, -.85, k), .7); spearAt(1, lerp(.25, 1.75, k), .7);
  cam(v3(.2, .6, 6.6), v3(0, 1.7, 1.0), 50); lens = { focus: 6, blur: 4 };
  fx = (t) => { rays(W / 2, 600, ss(tFar - .2, tFar + .3, t), t); TK.stamp('EL FARAÓN', W / 2, 330, 104, tFar - .05, t, -.05, '#f2c230'); };
});
// 16 — "Prueba tu bebida…" the pharaoh sips; tense silence
S(CUT(16), CUT(17), 'EG', 'gold', (t) => {
  only(EG, farao, yo); farao.set(.5, 0, SZ + .9); farao.draw({ face: 'suspicious', facing: -1, armL: [130, 70], t }); yo.set(-.8, 0, SZ + .2); yo.draw({ face: 'worried', facing: 1, sticker: 'sweat', stickerK: 1, t });
  cam(v3(.1, 1.7, SZ + 4.0), v3(0, 1.55, SZ + .6), 44); lens = { focus: 3.4, blur: 8 };
  fx = (t) => { const [x, y] = Q.headTop(farao, -.5); can2d(x - 70, y + 20, .4, -1.3 * ss(CUT(16), CUT(16) + .4, t), 1, 1); };
});
// 17 — "y declara que es una poción de los dioses." rays, everyone kneels
const tPoc = T(17, 'poción'), tDio = T(17, 'dioses');
S(CUT(17), CUT(18), 'EG', 'gold', (t) => {
  only(EG, farao, guard, guard2, mujer, chico); stall.visible = false; farao.set(0, .1 * ss(tPoc, tDio, t), -.6); farao.draw({ face: 'blissful', facing: 1, armL: [170, -20], armR: [-170, 20], t });
  [guard, guard2, mujer, chico].forEach((c, i) => { const kn = ss(tPoc - .2 + i * .08, tPoc + .2 + i * .08, t); c.set(-1.5 + i * 1.0 + (i > 1 ? .2 : 0), -.22 * kn, 1.0 + (i % 2) * .25); c.draw({ face: 'awe', facing: i < 2 ? 1 : -1, lean: 12 * kn, armL: [120 * kn, -30], armR: [-120 * kn, 30], t }); });
  cam(v3(0, 1.2, 6.4), v3(0, 1.6, .6), 50); lens = { focus: 5.6, blur: 4 };
  fx = (t) => { const [x, y] = Q.headTop(farao, .5); rays(x, y, 1, t); can2d(x + 150, y + 200, .45, .2); F.pill('POCIÓN DE LOS DIOSES', W / 2, 330, 64, '#7a3ad8', tPoc, t); };
});
// 18 — "Ahora eres rico…" throne hall: you sit on a mountain of gold
S(CUT(18), CUT(19), 'TH', 'hall', (t) => {
  only(TH, yo); gold.visible = true; gold.position.set(0, 0, 1); yo.set(0, 1.05, 1.1); yo.draw({ face: 'smug', facing: 1, legL: [80, -80], legR: [70, -80], armR: [-150, -40], t });
  const e = easeOut(CUT(18), CUT(19), t); cam(v3(lerp(-1.2, -.6, e), 1.9, lerp(6.4, 5.2, e)), v3(0, 1.9, 1), 46); lens = { focus: 4.4, blur: 6 };
  fx = (t) => { flame(...TK.toScreen(-2.6, 2.95, -3.6), .7, t); flame(...TK.toScreen(2.6, 2.95, -3.6), .7, t); F.pill('¡ERES RICO!', W / 2, 330, 90, '#f2c230', T(18, 'rico'), t, INK); for (let i = 0; i < 5; i++) TK.sticker('✦', 200 + i * 170, 520 + (i % 2) * 70, 60, '#fff2a0', SEG(18) + i * .1, t, 0); };
});
// 19 — "pero te quedan solo diez latas." ten cans in a row
const tDie = T(19, 'diez');
S(CUT(19), CUT(20), 'TH', 'hall', (t) => {
  only(TH, yo); gold.visible = true; gold.position.set(0, 0, 1); yo.set(0, 1.05, 1.1); yo.draw({ face: t > tDie ? 'worried' : 'smug', facing: 1, look: [.2, -.6], legL: [80, -80], legR: [70, -80], t });
  cam(v3(.3, 2.3, 4.0), v3(0, 2.0, 1.1), 42); lens = { focus: 3, blur: 10 };
  fx = (t) => { cansRow(10, 1560, backOut(SEG(19), SEG(19) + .25, t), t); E.bigText('SOLO 10', W / 2, 360, 120, { color: '#e8263a', stroke: INK, scale: backOut(tDie - .05, tDie + .15, t), rot: -.04 }); };
});
// 20 — "¿Y cuando se acaben?" the cans vanish one by one
S(CUT(20), CUT(21), 'TH', 'hall', (t) => {
  only(TH, yo); yo.set(.2, 0, 1.4); yo.draw({ face: 'scared', facing: 1, armL: [150, -150], armR: [-150, 150], sticker: 'sweat', stickerK: 1.3, t });
  cam(v3(.2, 1.7, 4.6), v3(.2, 1.5, 1.4), 44); lens = { focus: 3.2, blur: 9 };
  fx = (t) => { const n = 10 - Math.floor(10 * ss(SEG(20), CUT(21), t)); cansRow(Math.max(1, n), 1560, 1, t, 0); TK.sticker('?', W / 2, 360, 160, '#ffd23f', SEG(20), t, .08); };
});
// 21 — "Te van a acusar de brujo." night, priests with torches point at you
const tBru = T(21, 'brujo');
S(CUT(21), CUT(22), 'EG', 'night', (t) => {
  only(EG, yo, sacer, sacer2, guard); yo.set(SX, 0, SZ); yo.draw({ face: 'terror', facing: 1, armL: [160, -10], armR: [-160, 10], t });
  sacer.set(-1.1, 0, SZ + 1.0); sacer.draw({ face: 'furious', facing: 1, armR: [-80, -10], t }); sacer2.set(1.1, 0, SZ + 1.1); sacer2.draw({ face: 'evil', facing: -1, armL: [80, 10], t }); guard.set(-1.9, 0, SZ + .2); guard.draw({ face: 'stern', facing: 1, t }); spearAt(0, -1.45, SZ + .3);
  cam(v3(0, 1.5, SZ + 5.4), v3(0, 1.4, SZ + .6), 46, shake(t, tBru, .3, .4), 1.6); lens = { focus: 4.6, blur: 6 };
  fx = (t) => { const [a, b] = TK.toScreen(-.65, 2.0, SZ + 1.0), [c, d] = TK.toScreen(1.55, 2.0, SZ + 1.1); flame(a, b, .8, t); flame(c, d, .8, t + 1); TK.stamp('¡BRUJO!', W / 2, 340, 130, tBru - .05, t, -.08, '#e8263a'); if (t > tBru) E.flash(.25 * (1 - ss(tBru, tBru + .3, t)), '255,60,30'); };
});
// 22 — "¿Tú qué harías con la última lata?" the last can glowing on a pedestal in the hall
S(CUT(22), END, 'TH', 'hall', (t) => {
  only(TH, yo); yo.set(-.7, 0, .4); yo.draw({ face: 'think', facing: 1, look: [.6, -.2], armR: [-150, 60], t });
  const e = easeOut(CUT(22), END, t); cam(v3(lerp(.6, .2, e), 1.6, lerp(4.6, 3.8, e)), v3(0, 1.4, 1.4), 44); lens = { focus: 3, blur: 9 };
  fx = (t) => { rays(W / 2 + 90, 760, 1, t, '255,80,80'); can2d(W / 2 + 90, 760, .9 * backOut(SEG(22), SEG(22) + .3, t), Math.sin(t * 2) * .06); F.pill('LA ÚLTIMA LATA', W / 2, 330, 76, '#e0141c', T(22, 'última'), t); HK.commentCTA('¿QUÉ HARÍAS TÚ?', SEG(22) + .6, t, 1620); TK.blackout(ss(END - .4, END, t)); };
});

E.run({
  duration: END, sets: { EG, TH }, shots, words: WD,
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 6), 34); L.cine(shot.env.day ? L.RICKS_DAY : L.RICKS); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { fx(t); E.vignette(.35); },
  caption: (t) => L.drawCaption(WD, t, 1200),
  drift: { roll: .3, ricks: { keep: true, amp: 2.4, period: 1.2 } }, xfade: 3 / 30,
});
