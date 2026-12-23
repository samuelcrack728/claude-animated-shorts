// Cartoon-3D cast: flat 2D characters (big white bean head, coloured bean torso, thin ink legs/arms,
// dot hands) drawn on a canvas card that stands in the 3D world. Same pose API as Stick in engine.js:
// angles in degrees, 0 = hanging straight down, positive = toward the facing side.
import * as E from './engine.js';
const { THREE, clamp, lerp } = E;

export const INK = '#1c1519';
const DEG = Math.PI / 180;
const CW = 600, CH = 1000, SOLE = 975;
const U = 2.36; // 1 % of head width

// colour helpers
const hex = (c) => new THREE.Color(c);
const css = (c) => '#' + c.getHexString();
const mul = (c, k) => { const x = hex(c); x.r *= k[0]; x.g *= k[1]; x.b *= k[2]; return css(x); };
const mix = (a, b, t) => css(hex(a).lerp(hex(b), t));
const SH_HEAD = [0.9, 0.88, 0.95], SH_CLOTH = [0.66, 0.68, 0.76];

// world-light tint for every card (set from the shot env); scene layer for cards
export const CARD_LAYER = 1;
export const cardTint = new THREE.Color(1, 1, 1);
export function setCardTint(c) { cardTint.set(c || '#ffffff'); }

const BUILDS = {
  adult: { a: 118, b: 111, torso: 1.10, legs: 1.40, tw: 0.80 },
  stout: { a: 118, b: 111, torso: 1.15, legs: 1.30, tw: 0.95 },
  kid: { a: 112, b: 106, torso: 0.86, legs: 1.00, tw: 0.72 },
};

// bean / blob path: centre (x,y), half-width a, half-height b, egg (>0 widens the bottom), wobble seed
// emotion stickers next to the head: sweat, vein, sparkle, tear, question
function sticker(g, kind, hc, B, k) {
  if (k <= 0) return; const [x, y] = hc; g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 2.6 * U;
  if (kind === 'sweat' || kind === 'tear') { const sx = kind === 'sweat' ? x + B.a * 1.05 : x + B.a * .5, sy = kind === 'sweat' ? y - B.b * .35 : y + B.b * .25; g.translate(sx, sy); g.scale(k, k);
    g.beginPath(); g.moveTo(0, -11 * U); g.quadraticCurveTo(7 * U, 2 * U, 0, 6 * U); g.quadraticCurveTo(-7 * U, 2 * U, 0, -11 * U); g.fillStyle = '#7fd0ff'; g.fill(); g.stroke(); }
  else if (kind === 'steam') { for (const sx of [-1, 1]) { g.save(); g.translate(x + sx * B.a * 1.05, y - B.b * .9); g.scale(k * sx, k); g.fillStyle = '#ffffff';
      for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(i * 9 * U, -i * 8 * U, (6 + i * 2) * U, 0, 7); g.fill(); g.stroke(); } g.restore(); } }
  else if (kind === 'exclaim') { g.translate(x + B.a * .95, y - B.b * 1.1); g.scale(k, k); g.rotate(.2); g.fillStyle = '#ff3a2a'; g.beginPath(); g.moveTo(-5 * U, -22 * U); g.lineTo(5 * U, -22 * U); g.lineTo(2.4 * U, 4 * U); g.lineTo(-2.4 * U, 4 * U); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 11 * U, 4 * U, 0, 7); g.fill(); g.stroke(); }
  else if (kind === 'hearts') { for (const [dx, dy, s] of [[1.15, -.9, 1], [-1.2, -.7, .7], [1.4, -.2, .55]]) { g.save(); g.translate(x + B.a * dx, y + B.b * dy); g.scale(k * s, k * s); g.beginPath(); g.moveTo(0, 9 * U); g.bezierCurveTo(-14 * U, -1 * U, -8 * U, -12 * U, 0, -5 * U); g.bezierCurveTo(8 * U, -12 * U, 14 * U, -1 * U, 0, 9 * U); g.fillStyle = '#ff3d6a'; g.fill(); g.stroke(); g.restore(); } }
  else if (kind === 'shiver' || kind === 'gasp') { g.lineWidth = 3 * U; g.strokeStyle = kind === 'shiver' ? '#9fd4ff' : INK; for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); const a = (i - 1) * .45; g.moveTo(x + sx * B.a * (1.1 + .0) * Math.cos(a), y - B.b * .3 + B.b * Math.sin(a)); g.lineTo(x + sx * B.a * (1.1 + .35 * k) * Math.cos(a), y - B.b * .3 + B.b * (1 + .3 * k) * Math.sin(a)); g.stroke(); } }
  else if (kind === 'dizzystars') { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + k * 6; g.save(); g.translate(x + Math.cos(a) * B.a * 1.1, y - B.b * 1.05 + Math.sin(a) * B.b * .25); g.beginPath(); for (let j = 0; j < 10; j++) { const r = (j % 2 ? 3 : 8) * U, b = j * Math.PI / 5; g.lineTo(Math.cos(b) * r, Math.sin(b) * r); } g.closePath(); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 1.6 * U; g.stroke(); g.restore(); } }
  else if (kind === 'vein') { g.translate(x + B.a * .62, y - B.b * .72); g.scale(k, k); g.strokeStyle = '#e8263a'; g.lineWidth = 3.4 * U;
    for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); g.beginPath(); g.moveTo(2 * U, -9 * U); g.quadraticCurveTo(2 * U, -2 * U, 9 * U, -2 * U); g.stroke(); g.restore(); } }
  else if (kind === 'sparkle') { for (const [dx, dy, s] of [[1.1, -.8, 1], [1.35, -.3, .6], [-1.15, -.75, .75]]) { g.save(); g.translate(x + B.a * dx, y + B.b * dy); g.scale(k * s, k * s); g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 3 * U : 10 * U, a = i / 8 * Math.PI * 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = '#ffe14a'; g.fill(); g.stroke(); g.restore(); } }
  g.restore();
}
function blob(g, x, y, a, b, o = {}) {
  const egg = o.egg ?? 0, asym = o.asym ?? 0, n = 64, seed = o.seed ?? 1, wob = o.wob ?? 0.008;
  g.beginPath();
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2;
    const yn = Math.sin(t); // -1 top .. +1 bottom
    let r = 1 + wob * (Math.sin(2 * t + seed) + 0.6 * Math.sin(3 * t + seed * 2.1) + 0.4 * Math.sin(4 * t + seed * 3.7));
    const px = Math.cos(t) * a * (1 + egg * yn) * r * (1 + asym * Math.sign(Math.cos(t)) * 0.5);
    const py = yn * b * r;
    i ? g.lineTo(x + px, y + py) : g.moveTo(x + px, y + py);
  }
  g.closePath();
}
// filled shape with soft crescent shading away from an upper-left light and a thick-bottom ink outline
function inked(g, path, fill, shadeK, lw, o = {}) {
  // thick ink on the shadow side: offset silhouette behind
  g.save(); g.translate(lw * 0.35, lw * 0.45); path(); g.fillStyle = INK; g.lineWidth = lw * 1.6; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); g.restore();
  path(); g.fillStyle = shadeK ? mul(fill, shadeK) : fill; g.fill();
  if (shadeK) {
    g.save(); path(); g.clip();
    g.filter = `blur(${o.blur ?? 14}px)`; g.translate(-(o.shift ?? 26), -(o.shift ?? 26) * 0.8); path(); g.fillStyle = fill; g.fill();
    g.restore(); g.filter = 'none';
  }
  if (o.inside) { g.save(); path(); g.clip(); o.inside(g); g.restore(); }
  path(); g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
}
const line = (g, pts, w, col) => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) g.lineTo(...pts[i]); g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };

export class Toon {
  // o: {shirt, pants, head, hair:{color,style}, hat, hatColor, pattern, patternColor, collar, tie, glasses,
  //     build:'adult'|'stout'|'kid', h (m, adults 1.8), seed, beard}
  constructor(o = {}) {
    this.o = Object.assign({ shirt: '#3fb39b', pants: '#3a3138', head: '#f7f1ea', hair: { color: '#6b4630', style: 'side' }, hat: null, hatColor: '#3b5aa8', pattern: null, patternColor: null, collar: null, tie: null, glasses: false, build: 'adult', h: null, seed: 3 }, o);
    // body 'v2' (default since 2026-12-14, RicksClips look): bigger rounder head, slimmer torso, ink arms,
    // hair as a tufted shell that overhangs the head outline. body: 'v1' keeps the older bean look.
    this.v2 = this.o.body !== 'v1';
    const B0 = BUILDS[this.o.build], B = this.v2 ? { ...B0, a: B0.a * 1.2, b: B0.b * 1.13, tw: B0.tw * .74 } : B0; this.B = B;
    const HH = 2 * B.b; this.top = SOLE - (B.legs + B.torso) * HH - HH; // crown y on the card
    const h = this.o.h ?? (this.o.build === 'kid' ? 1.15 : 1.8);
    const cw = this.cw = this.o.cw ?? CW; // cw: wider card for props held at arm's length (default 600)
    this.c = document.createElement('canvas'); this.c.width = cw; this.c.height = CH;
    this.g = this.c.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    this.sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
    this.sprite.layers.set(CARD_LAYER);
    this.sprite.center.set(0.5, (CH - SOLE) / CH);
    const k = h / (SOLE - this.top); this.k = k; this.sprite.scale.set(cw * k, CH * k, 1);
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(0.34 * h / 1.8, 24), new THREE.MeshBasicMaterial({ color: 0x0a0610, transparent: true, opacity: 0.38, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2; this.shadow.scale.y = 0.42; this.shadow.layers.set(2);
    this.group = new THREE.Group(); this.group.add(this.sprite, this.shadow);
    this.sprite.renderOrder = 5;
  }
  set(x, y, z, groundY = 0) {
    this.sprite.position.set(x, y, z); this.shadow.position.set(x, groundY + 0.02, z);
    const hgt = Math.max(0, y - groundY); this.shadow.material.opacity = 0.38 * Math.max(0, 1 - hgt / 4); const s = Math.max(0.3, 1 - hgt / 6); this.shadow.scale.set(s, s * .42, 1);
    return this;
  }
  draw(p = {}) {
    const CW = this.cw;
    const g = this.g, o = this.o, B = this.B, f = p.facing ?? 1;
    const W = 2 * B.a, HH = 2 * B.b;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH);
    g.translate(CW / 2, 0); g.scale(f, 1); g.translate(-CW / 2, 0);
    // squash around the soles
    if (p.squash) { g.translate(CW / 2, SOLE); g.scale(1 + p.squash * .5, 1 - p.squash); g.translate(-CW / 2, -SOLE); }
    const bob = (p.bob || 0) * 0.25 * HH;
    const legL = B.legs * HH, thigh = legL * 0.5, shin = legL * 0.5;
    const hipY = SOLE - legL + 0.12 * HH - bob;
    const tBot = hipY + 0.12 * HH, chin = tBot - B.torso * HH, tTop = chin - 0.25 * HH;
    const Ta = B.tw * W / 2;
    const cx = CW / 2, hip = [cx, hipY];
    const lean = (p.lean || 0) * DEG;
    const P = Object.assign({ armL: [8, 10], armR: [-8, -10], legL: [6, 0], legR: [-6, 0] }, p);
    const limb = (base, a1, a2, l1, l2) => {
      const A = a1 * DEG, Bq = (a1 + a2) * DEG;
      const j = [base[0] + Math.sin(A) * l1, base[1] + Math.cos(A) * l1];
      return [base, j, [j[0] + Math.sin(Bq) * l2, j[1] + Math.cos(Bq) * l2]];
    };
    const legCol = mix(o.pants, INK, 0.6), legW = 5.8 * U;
    // legs + feet (feet point toward facing)
    const legs = [[limb([cx - 15 * U, hipY], P.legR[0], P.legR[1], thigh, shin), mix(o.pants, INK, 0.8)], [limb([cx + 15 * U, hipY], P.legL[0], P.legL[1], thigh, shin), legCol]];
    for (const [L, col] of legs) {
      line(g, L, legW, col);
      const e = L[2]; line(g, [e, [e[0] + 15 * U, e[1] + 1]], 7.5 * U, INK);
    }
    // everything above the hips leans
    g.save(); g.translate(...hip); g.rotate(lean); g.translate(-hip[0], -hip[1]);
    const shY = chin + 0.12 * HH, upper = 0.5 * HH, lower = 0.52 * HH;
    const arms = [[limb([cx - 0.8 * Ta, shY], P.armR[0], P.armR[1], upper, lower), this.v2 ? INK : mix(o.shirt, INK, 0.75)], [limb([cx + 0.8 * Ta, shY], P.armL[0], P.armL[1], upper, lower), this.v2 ? mix(o.shirt, INK, .88) : mix(o.shirt, INK, 0.6)]];
    const inFront = (L) => Math.abs(L[2][0] - cx) < Ta * 0.9 && L[2][1] > tTop && L[2][1] < tBot;
    const drawArm = ([L, col]) => { line(g, L, (this.v2 ? 4.6 : 5.2) * U, col); g.beginPath(); g.arc(...L[2], 5.5 * U, 0, 7); g.fillStyle = INK; g.fill(); };
    for (const A of arms) if (!inFront(A[0])) drawArm(A);
    // torso bean
    const tcy = (tTop + tBot) / 2, tb = (tBot - tTop) / 2;
    const torso = () => blob(g, cx + 4 * U, tcy, Ta, tb, { egg: 0.14, asym: 0.04, seed: o.seed + 5, wob: 0.006 });
    inked(g, torso, o.shirt, SH_CLOTH, 4.2 * U, { blur: 22, shift: 40, inside: (g) => this.clothes(g, cx, tTop, tBot, Ta) });
    this.outfitOver(g, cx + 4 * U, tTop, tBot, Ta, legs);
    if (p.extraBody) p.extraBody(g, { cx, tTop, tBot, Ta, chin });
    for (const A of arms) if (inFront(A[0])) drawArm(A);
    // head
    const ht = (p.headTilt || 0) * DEG + lean * 0.4;
    const hc = [cx + 4 * U, chin - B.b + 6];
    g.save(); g.translate(...hc); g.rotate(ht + ((o.seed % 5) - 2) * DEG); g.translate(-hc[0], -hc[1]);
    const head = () => blob(g, hc[0], hc[1], B.a, B.b * 0.98, { egg: this.v2 ? -0.03 : -0.1, asym: this.v2 ? .03 : 0.06, seed: o.seed, wob: 0.01 });
    this.hairBack(g, hc, B);
    if (this.v2) { inked(g, head, o.head, SH_HEAD, 5.4 * U, { blur: 18, shift: 34 }); this.hairShell(g, hc, B); }
    else inked(g, head, o.head, SH_HEAD, 4.4 * U, { blur: 16, shift: 30, inside: (g) => this.hair(g, hc, B) });
    if (p.shine !== false) { // specular highlight + rim light (studied style)
      g.save(); head(); g.clip(); g.filter = 'blur(3px)';
      g.beginPath(); g.ellipse(hc[0] - B.a * .58, hc[1] - B.b * .18, B.a * .09, B.b * .2, .35, 0, 7); g.fillStyle = '#ffffff'; g.fill();
      g.filter = 'blur(3px)'; g.lineWidth = 3.2 * U; g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(hc[0], hc[1], B.a * .9, B.b * .9, 0, Math.PI * 1.05, Math.PI * 1.45); g.stroke();
      g.restore(); g.filter = 'none';
    }
    if (!p.back) this.face(g, p.face || 'neutral', p, hc, B);
    else if (this.v2 && this.o.hair?.style && !['none', 'bald'].includes(this.o.hair.style)) { // seen from behind: the hair covers the whole head
      const [x, y] = hc, a = B.a, b = B.b, c = this.o.hair.color; g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - a * .99, y - b * .35); g.bezierCurveTo(x - a * .95, y - b * 1.12, x + a * .95, y - b * 1.12, x + a * .99, y - b * .35); g.quadraticCurveTo(x + a * 1.06, y + b * .3, x + a * .8, y + b * .56);
      g.quadraticCurveTo(x + a * .5, y + b * .98, x, y + b * .95); g.quadraticCurveTo(x - a * .5, y + b * .98, x - a * .8, y + b * .56); g.quadraticCurveTo(x - a * 1.06, y + b * .3, x - a * .99, y - b * .35); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 3.4 * U; g.strokeStyle = INK; g.stroke(); g.clip();
      g.fillStyle = c; g.fillRect(x - a * .86, y - b * .95, a * 1.72, b * .9); g.lineWidth = 2 * U; g.strokeStyle = mix(c, INK, .55); for (const k of [-.55, -.2, .15, .5]) { g.beginPath(); g.moveTo(x + a * k * .35, y - b * .8); g.quadraticCurveTo(x + a * k * 1.3, y - b * .1, x + a * k * 1.05, y + b * .72); g.stroke(); } g.restore(); }
    this.hat(g, hc, B);
    if (p.sticker) sticker(g, p.sticker, hc, B, p.stickerK ?? 1);
    g.restore();
    if (p.extra) p.extra(g, { arms: arms.map(a => a[0]), legs: legs.map(l => l[0]), hip, chin, head: hc, tTop, tBot });
    g.restore();
    this.tex.needsUpdate = true;
    this.sprite.material.rotation = -(p.rot || 0) * DEG;
    this.sprite.material.color.copy(cardTint);
  }
  clothes(g, cx, tTop, tBot, Ta) {
    const o = this.o, pc = o.patternColor || mix(o.shirt, '#ffffff', 0.45);
    if (o.outfit || o.backpack) this.outfitIn(g, cx + 4 * U, tTop, tBot, Ta);
    g.lineCap = 'round';
    if (o.pattern === 'stripes') { g.strokeStyle = pc; g.lineWidth = 1.6 * U; for (let x = cx - Ta * 1.2; x < cx + Ta * 1.3; x += 5.5 * U) { g.beginPath(); g.moveTo(x, tTop); g.lineTo(x + 8 * U, tBot); g.stroke(); } }
    if (o.pattern === 'vstripes') { g.strokeStyle = pc; g.lineWidth = 3.2 * U; for (let x = cx - Ta * 1.2; x < cx + Ta * 1.3; x += 9 * U) { g.beginPath(); g.moveTo(x, tTop); g.lineTo(x, tBot); g.stroke(); } }
    if (o.pattern === 'plaid') { g.globalAlpha = .35; g.strokeStyle = pc; g.lineWidth = 3 * U; for (let x = cx - Ta * 1.2; x < cx + Ta * 1.3; x += 12 * U) { g.beginPath(); g.moveTo(x, tTop); g.lineTo(x, tBot); g.stroke(); } for (let y = tTop; y < tBot; y += 12 * U) { g.beginPath(); g.moveTo(cx - Ta * 1.3, y); g.lineTo(cx + Ta * 1.3, y); g.stroke(); } g.globalAlpha = 1; }
    if (o.collar) { // open vest / jacket over a shirt: V of collar colour
      g.fillStyle = o.collar; g.beginPath(); g.moveTo(cx - 9 * U, tTop - 5); g.lineTo(cx + 13 * U, tTop - 5); g.lineTo(cx + 4 * U, tTop + (tBot - tTop) * 0.42); g.closePath(); g.fill();
      g.strokeStyle = INK; g.lineWidth = 1.8 * U; g.stroke();
      g.beginPath(); g.moveTo(cx + 4 * U, tTop + (tBot - tTop) * 0.42); g.lineTo(cx + 4 * U, tBot); g.stroke();
      g.fillStyle = INK; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(cx + 9 * U, tTop + (tBot - tTop) * (0.52 + i * 0.13), 1.6 * U, 0, 7); g.fill(); }
    }
    if (o.tie) { g.fillStyle = o.tie; g.beginPath(); g.moveTo(cx - 6 * U, tTop - 4); g.lineTo(cx + 14 * U, tTop - 4); g.lineTo(cx + 10 * U, tTop + 12 * U); g.lineTo(cx + 4 * U, tTop + 22 * U); g.lineTo(cx - 2 * U, tTop + 12 * U); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6 * U; g.stroke(); }
    if (o.belt) { g.fillStyle = o.belt; g.fillRect(cx - Ta * 1.3, tTop + (tBot - tTop) * 0.62, Ta * 2.6, 6 * U); g.strokeStyle = INK; g.lineWidth = 1.5 * U; g.strokeRect(cx - Ta * 1.3, tTop + (tBot - tTop) * 0.62, Ta * 2.6, 6 * U); }
    if (o.badge) { g.fillStyle = o.badge; g.fillRect(cx - Ta * 0.62, tTop + (tBot - tTop) * 0.22, 15 * U, 8 * U); g.strokeStyle = INK; g.lineWidth = 1.2 * U; g.strokeRect(cx - Ta * 0.62, tTop + (tBot - tTop) * 0.22, 15 * U, 8 * U); }
  }
  // hair volume that sits OUTSIDE / behind the head silhouette (drawn before the head)
  hairBack(g, [x, y], B) {
    const h = this.o.hair; if (!h || !h.style) return; const st = h.style, a = B.a, b = B.b, c = h.color;
    if (st === 'bun') return this.bun(g, [x, y], B);
    g.save(); g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 3.5 * U; g.lineJoin = 'round';
    const puff = (px, py, r) => { g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); g.stroke(); };
    const hat = this.o.hat, low = hat && hat !== 'band' && hat !== 'laurel'; // under a hat only the lower volume shows
    if (st === 'afro') { const R = a * 1.38; for (let i = 0; i < 14; i++) { const t = i / 14 * Math.PI * 2, rr = R * (i % 2 ? .93 : 1); const py = y - b * .3 + Math.sin(t) * rr * .92; if (low && py < y - b * .4) continue; puff(x + Math.cos(t) * rr, py, a * .36); } g.beginPath(); g.ellipse(x, y - b * .3, R, R * .92, 0, 0, 7); g.fill(); }
    else if (st === 'curly') { for (let i = 0; i <= 10; i++) { const t = Math.PI * (.95 + i / 10 * 1.1); const py = y - b * .12 + Math.sin(t) * b * 1.02; if (low && py < y - b * .45) continue; puff(x + Math.cos(t) * a * 1.02, py, a * .24); } }
    else if (st === 'long' || st === 'wavy-long') { // curtain of hair falling behind the head to the shoulders
      g.beginPath(); g.moveTo(x - a * 1.08, y - b * .5); g.lineTo(x - a * 1.22, y + b * 1.05);
      if (st === 'wavy-long') for (let i = 0; i <= 6; i++) g.quadraticCurveTo(x - a * 1.22 + (i + .5) * a * .41, y + b * (1.3 + (i % 2) * .12), x - a * 1.22 + (i + 1) * a * .41, y + b * 1.12);
      else g.quadraticCurveTo(x, y + b * 1.42, x + a * 1.22, y + b * 1.0);
      g.lineTo(x + a * 1.08, y - b * .5); g.closePath(); g.fill(); g.stroke();
      g.lineWidth = 1.6 * U; g.strokeStyle = mix(c, INK, .5); for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(x + sx * a * (1.05 + i * .06), y + b * .1); g.lineTo(x + sx * a * (1.1 + i * .05), y + b * .95); g.stroke(); } }
    else if (st === 'ponytail') { // tail swinging out behind (away from the face, which looks to +x)
      g.beginPath(); g.moveTo(x - a * .8, y - b * .95); g.bezierCurveTo(x - a * 1.75, y - b * 1.05, x - a * 1.85, y + b * .2, x - a * 1.45, y + b * .85); g.quadraticCurveTo(x - a * 1.42, y + b * .2, x - a * 1.02, y - b * .5); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(x - a * .98, y - b * .82, 7 * U, 10 * U, .5, 0, 7); g.fillStyle = h.tie ?? '#e8453c'; g.fill(); g.stroke(); }
    else if (st === 'pigtails') { for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(x + sx * a * .95, y - b * .55); g.bezierCurveTo(x + sx * a * 1.65, y - b * .6, x + sx * a * 1.75, y + b * .3, x + sx * a * 1.4, y + b * .75); g.quadraticCurveTo(x + sx * a * 1.3, y + b * .1, x + sx * a * .98, y - b * .2); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(x + sx * a * 1.06, y - b * .42, 6 * U, 8 * U, 0, 0, 7); g.fillStyle = h.tie ?? '#ff5fa2'; g.fill(); g.stroke(); g.fillStyle = c; } }
    else if (st === 'mohawk' && !hat) { // crest of spikes standing on the crown
      g.beginPath(); g.moveTo(x - a * .55, y - b * .95); for (let i = 0; i <= 5; i++) { const px = x - a * .55 + i * a * .22; g.lineTo(px + a * .02, y - b * (1.48 + (i === 2 || i === 3 ? .12 : 0))); g.lineTo(px + a * .13, y - b * .98); } g.closePath(); g.fill(); g.stroke(); }
    else if (st === 'topknot' && !hat) { puff(x - a * .1, y - b * 1.12, a * .26); }
    g.restore();
  }
  hair(g, [x, y], B) {
    const h = this.o.hair; if (!h || !h.style || h.style === 'none' || h.style === 'bald' || this.o.hat === 'beanie' || this.o.hat === 'pompom') return;
    const a = B.a, b = B.b, st = h.style; g.fillStyle = h.color; g.strokeStyle = INK; g.lineWidth = 2.2 * U;
    let strands = true;
    g.beginPath();
    if (st === 'side' || st === 'bun') { // cap of hair with a fringe swooping to the front
      g.moveTo(x - a * 1.2, y + b * 0.05); g.lineTo(x - a * 1.1, y - b * 1.3); g.lineTo(x + a * 1.2, y - b * 1.3); g.lineTo(x + a * 1.1, y - b * 0.42);
      g.quadraticCurveTo(x + a * 0.5, y - b * 0.62, x + a * 0.05, y - b * 0.48);
      g.quadraticCurveTo(x - a * 0.35, y - b * 0.3, x - a * 0.62, y - b * 0.08);
      g.quadraticCurveTo(x - a * 0.8, y - b * 0.1, x - a * 0.86, y + b * 0.08);
    } else if (st === 'bowl') {
      g.moveTo(x - a * 1.2, y - b * 0.1); g.lineTo(x - a * 1.1, y - b * 1.3); g.lineTo(x + a * 1.2, y - b * 1.3); g.lineTo(x + a * 1.2, y - b * 0.25);
      for (let i = 0; i <= 6; i++) g.lineTo(x + a * (1 - i / 3) * 0.98, y - b * (0.38 + (i % 2) * 0.09));
    } else if (st === 'spiky') {
      g.moveTo(x - a * 1.2, y - b * 0.2);
      for (let i = 0; i <= 8; i++) g.lineTo(x - a + i * a / 4, y - b * (i % 2 ? 0.75 : 0.42));
      g.lineTo(x + a * 1.2, y - b * 1.3); g.lineTo(x - a * 1.2, y - b * 1.3);
    } else if (st === 'short' || st === 'buzz' || st === 'mohawk') { // close crop with a clean hairline (buzz: stubble, mohawk: shaved sides)
      g.moveTo(x - a * 1.2, y - b * .05); g.lineTo(x - a * .92, y - b * .32); g.quadraticCurveTo(x - a * .6, y - b * .62, x - a * .1, y - b * .62); g.quadraticCurveTo(x + a * .55, y - b * .66, x + a * 1.2, y - b * .5); g.lineTo(x + a * 1.2, y - b * 1.3); g.lineTo(x - a * 1.2, y - b * 1.3);
      if (st !== 'short') { g.closePath(); g.save(); g.globalAlpha = st === 'mohawk' ? .3 : .5; g.fill(); g.restore(); strands = false;
        if (st === 'mohawk') { g.beginPath(); g.moveTo(x - a * .58, y - b * 1.3); g.lineTo(x - a * .5, y - b * .9); g.quadraticCurveTo(x, y - b * .66, x + a * .5, y - b * .9); g.lineTo(x + a * .58, y - b * 1.3); g.closePath(); g.fill(); g.stroke(); }
        else { g.fillStyle = mix(h.color, INK, .4); for (let i = 0; i < 40; i++) { const px = x - a * .95 + ((i * 37) % 19) / 19 * a * 1.9, py = y - b * (.7 + ((i * 53) % 11) / 11 * .45); g.beginPath(); g.arc(px, py, 1.1 * U, 0, 7); g.fill(); } }
        return; }
    } else if (st === 'slick') { // slicked back: high hairline, glossy streak
      g.moveTo(x - a * 1.2, y - b * .1); g.lineTo(x - a * .95, y - b * .55); g.quadraticCurveTo(x - a * .2, y - b * .9, x + a * .85, y - b * .78); g.lineTo(x + a * 1.2, y - b * .7); g.lineTo(x + a * 1.2, y - b * 1.3); g.lineTo(x - a * 1.2, y - b * 1.3); strands = false;
    } else if (st === 'wavy' || st === 'long' || st === 'wavy-long' || st === 'ponytail' || st === 'pigtails') { // centre-ish part, fringe framing the face and sides down to the cheeks
      const sides = st !== 'ponytail';
      g.moveTo(x - a * 1.2, y + b * (sides ? .6 : .1)); g.lineTo(x - a * 1.2, y - b * 1.3); g.lineTo(x + a * 1.2, y - b * 1.3); g.lineTo(x + a * 1.2, y + b * (sides ? .5 : -.2));
      if (sides) g.quadraticCurveTo(x + a * .95, y - b * .2, x + a * .7, y - b * .35);
      if (st === 'wavy' || st === 'wavy-long') for (let i = 0; i < 4; i++) g.quadraticCurveTo(x + a * (.55 - i * .38), y - b * (.25 + (i % 2) * .25), x + a * (.38 - i * .38), y - b * .45);
      else { g.quadraticCurveTo(x + a * .3, y - b * .62, x - a * .05, y - b * .5); g.quadraticCurveTo(x - a * .45, y - b * .62, x - a * .8, y - b * .3); }
      if (sides) g.quadraticCurveTo(x - a * .98, y - b * .05, x - a * 1.0, y + b * .6);
    } else if (st === 'curly' || st === 'afro') { // bumpy hairline of little curls
      g.moveTo(x - a * 1.2, y + b * .1); g.lineTo(x - a * 1.2, y - b * 1.3); g.lineTo(x + a * 1.2, y - b * 1.3); g.lineTo(x + a * 1.2, y - b * .35);
      for (let i = 0; i <= 6; i++) { const px = x + a * (1.0 - i * .33); g.quadraticCurveTo(px + a * .06, y - b * (st === 'afro' ? .3 : .42), px - a * .16, y - b * (st === 'afro' ? .48 : .58)); }
      g.lineTo(x - a * 1.2, y - b * .1);
    } else if (st === 'topknot') {
      g.moveTo(x - a * 1.2, y - b * .2); g.quadraticCurveTo(x - a * .4, y - b * .75, x + a * .4, y - b * .7); g.quadraticCurveTo(x + a * .9, y - b * .62, x + a * 1.2, y - b * .45); g.lineTo(x + a * 1.2, y - b * 1.3); g.lineTo(x - a * 1.2, y - b * 1.3); strands = false;
    } else if (st === 'quiff' || st === 'messy') { // reference look: short sides, tufted top (the shell adds the tufts)
      g.moveTo(x - a * 1.2, y + b * .12); g.lineTo(x - a * .9, y + b * .02); g.lineTo(x - a * .86, y - b * .36);
      const nT = st === 'quiff' ? 6 : 8; for (let i = 0; i < nT; i++) { const x0 = x - a * .86 + i * a * 2.06 / nT, x1 = x0 + a * 2.06 / nT, yb = y - b * (.5 + .06 * Math.sin(i * 2.3)); g.lineTo(x0 + (x1 - x0) * .6, yb + b * (st === 'messy' ? .2 : .14) * (i % 3 === 1 ? 1.3 : 1)); g.lineTo(x1, yb - b * .06); }
      g.lineTo(x + a * 1.2, y - b * .3); g.lineTo(x + a * 1.2, y - b * 1.4); g.lineTo(x - a * 1.2, y - b * 1.4);
    } else if (st === 'curtain') { // middle part, two curtains framing the face down to the cheeks
      g.moveTo(x - a * 1.2, y + b * .35); g.lineTo(x - a * 1.2, y - b * 1.4); g.lineTo(x + a * 1.2, y - b * 1.4); g.lineTo(x + a * 1.2, y + b * .3);
      g.quadraticCurveTo(x + a * .85, y - b * .35, x + a * .12, y - b * .82); g.quadraticCurveTo(x - a * .6, y - b * .4, x - a * 1.0, y + b * .3);
    } else if (st === 'undercut') { // long top swept to the front, shaved sides
      g.moveTo(x - a * .8, y - b * .62); g.quadraticCurveTo(x, y - b * .78, x + a * 1.2, y - b * .5); g.lineTo(x + a * 1.2, y - b * 1.4); g.lineTo(x - a * .85, y - b * 1.4); g.closePath();
      g.fill(); g.stroke(); g.save(); g.globalAlpha = .32; g.beginPath(); g.moveTo(x - a * 1.2, y + b * .05); g.lineTo(x - a * 1.2, y - b * 1.0); g.lineTo(x - a * .8, y - b * .62); g.lineTo(x - a * .9, y - b * .1); g.closePath(); g.fill(); g.restore(); return;
    } else if (st === 'parted') { // neat side part (office look): straight line part on the left
      g.moveTo(x - a * 1.2, y - b * .05); g.lineTo(x - a * .9, y - b * .5); g.quadraticCurveTo(x - a * .3, y - b * .78, x + a * .5, y - b * .62); g.quadraticCurveTo(x + a * .95, y - b * .52, x + a * 1.2, y - b * .3); g.lineTo(x + a * 1.2, y - b * 1.3); g.lineTo(x - a * 1.2, y - b * 1.3);
    }
    g.closePath(); g.fill(); g.stroke();
    if (st === 'slick' || st === 'topknot') { g.lineWidth = 3 * U; g.strokeStyle = mix(h.color, '#ffffff', .45); g.beginPath(); g.moveTo(x - a * .6, y - b * .78); g.quadraticCurveTo(x, y - b * 1.0, x + a * .55, y - b * .9); g.stroke(); return; }
    if (st === 'parted') { g.lineWidth = 2 * U; g.strokeStyle = mix(h.color, INK, .6); g.beginPath(); g.moveTo(x - a * .45, y - b * .62); g.lineTo(x - a * .4, y - b * 1.2); g.stroke(); }
    if (st === 'curly' || st === 'afro') { g.lineWidth = 1.5 * U; g.strokeStyle = mix(h.color, INK, .5); for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(x - a * .8 + (i % 5) * a * .4, y - b * (.8 + Math.floor(i / 5) * .25), 6 * U, .3, 3.6); g.stroke(); } return; }
    if (!strands) return;
    // a few strands
    g.lineWidth = 1.3 * U; g.strokeStyle = mix(h.color, INK, 0.5);
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x - a * 0.6 + i * a * 0.35, y - b * 0.95); g.quadraticCurveTo(x - a * 0.4 + i * a * 0.35, y - b * 0.75, x - a * 0.25 + i * a * 0.38, y - b * 0.6); g.stroke(); }
  }
  // v2 hair: draw hair() into an offscreen layer, cut it with an enlarged tufted head silhouette and give it a
  // thick ink outline (dilated copy) so it overhangs the head like the reference characters.
  shellPath(g, x, y, B, st) {
    const a = B.a, b = B.b, T = { spiky: [9, .2, 'saw'], messy: [11, .1, 'saw'], quiff: [8, .1, 'saw'], side: [8, .08, 'saw'], short: [8, .04, 'saw'], parted: [6, .035, 'saw'], wavy: [8, .05, 'round'], curly: [10, .07, 'round'], afro: [10, .07, 'round'], bowl: [0, 0], slick: [0, 0], curtain: [6, .04, 'round'] }[st] ?? [7, .05, 'saw'];
    g.beginPath(); const n = 180;
    for (let i = 0; i <= n; i++) {
      const t = i / n * Math.PI * 2, up = Math.max(0, Math.min(1, (-Math.sin(t) - .2) / .55));
      let ph = (t * T[0] / Math.PI) % 2; if (ph < 0) ph += 2; ph = ph > 1 ? 2 - ph : ph; // 0..1 triangle
      let tuft = T[2] === 'round' ? Math.sin(ph * Math.PI / 2) ** .5 : ph ** 1.6;
      let r = 1.09 + T[1] * tuft * up;
      if (st === 'quiff') r += .2 * Math.exp(-(((t - 5.25) / .32) ** 2)); // front tuft (face looks to +x)
      if (st === 'messy' || st === 'spiky') r += .08 * Math.exp(-(((t - 4.4) / .25) ** 2));
      const px = x + Math.cos(t) * a * r, py = y - b * .02 + Math.sin(t) * b * r;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.closePath();
  }
  hairShell(g, hc, B) {
    const h = this.o.hair; if (!h || !h.style || h.style === 'none' || h.style === 'bald' || this.o.hat === 'beanie' || this.o.hat === 'pompom') return;
    const mk = () => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return c; };
    const H = this._hc ??= mk(), K = this._kc ??= mk(), hg = H.getContext('2d'), kg = K.getContext('2d');
    hg.setTransform(1, 0, 0, 1, 0, 0); hg.clearRect(0, 0, CW, CH); hg.setTransform(g.getTransform());
    this.hair(hg, hc, B);
    // soft top highlight on the hair
    hg.save(); hg.globalCompositeOperation = 'source-atop'; hg.filter = 'blur(10px)'; hg.fillStyle = mix(h.color, '#ffffff', .35); hg.beginPath(); hg.ellipse(hc[0] - B.a * .3, hc[1] - B.b * 1.0, B.a * .45, B.b * .16, -.2, 0, 7); hg.fill(); hg.restore();
    hg.globalCompositeOperation = 'destination-in'; this.shellPath(hg, hc[0], hc[1], B, h.style); hg.fillStyle = '#000'; hg.fill(); hg.globalCompositeOperation = 'source-over';
    kg.setTransform(1, 0, 0, 1, 0, 0); kg.clearRect(0, 0, CW, CH); kg.drawImage(H, 0, 0); kg.globalCompositeOperation = 'source-in'; kg.fillStyle = INK; kg.fillRect(0, 0, CW, CH); kg.globalCompositeOperation = 'source-over';
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const r = 3.4 * U;
    for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2; g.drawImage(K, Math.cos(t) * r, Math.sin(t) * r + r * .25); }
    g.drawImage(H, 0, 0); g.restore();
  }
  // ---- outfits (o.outfit): drawn inside the torso clip (outfitIn) and over it (outfitOver: collars, hoods, skirts, scarves) ----
  // jumpsuit (tag, patch), hoodie, suit, overalls, tee (print), jersey (number), labcoat, apron, sweater, police,
  // puffer, polo, dress; accessories: scarf, backpack, bowtie, necklace (o.scarf / o.backpack / o.bowtie / o.necklace = colour)
  outfitIn(g, X, tTop, tBot, Ta) {
    const o = this.o, H = tBot - tTop, sc = o.shirt, dk = mix(sc, INK, .35), lt = mix(sc, '#ffffff', .45), oc = o.outfitColor;
    const R = (x, y, w, h, f, lw = 1.6) => { g.beginPath(); g.roundRect(x, y, w, h, 3 * U); g.fillStyle = f; g.fill(); g.lineWidth = lw * U; g.strokeStyle = INK; g.stroke(); };
    const dot = (x, y, r, f) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = f; g.fill(); g.lineWidth = 1.2 * U; g.strokeStyle = INK; g.stroke(); };
    const L = (pts, w, c) => line(g, pts, w * U, c);
    const text = (s, x, y, size, col, rot = 0, font = '800', maxW = 0) => { g.save(); g.translate(x, y); g.rotate(rot); let fz = size; g.font = `${font} ${fz}px SubFont, Nunito, Inter, sans-serif`; while (maxW && g.measureText(s).width > maxW && fz > 4) { fz -= .5; g.font = `${font} ${fz}px SubFont, Nunito, Inter, sans-serif`; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, 0, 0); g.restore(); };
    switch (o.outfit) {
      case 'jumpsuit': { // astronaut / mechanic coverall: zip, two collar buttons, chest patch, name tag
        L([[X + 2 * U, tTop], [X + 2 * U, tBot]], 2, dk);
        for (const k of [.1, .19]) dot(X + 9 * U, tTop + H * k, 2.2 * U, INK);
        const px = X - Ta * .62, py = tTop + H * .24; R(px, py, 16 * U, 10 * U, '#f4f1ea'); // patch: generic striped flag
        g.save(); g.beginPath(); g.rect(px, py, 16 * U, 10 * U); g.clip(); for (let i = 0; i < 5; i += 2) { g.fillStyle = o.patchCol ?? '#d8262c'; g.fillRect(px, py + i * 2 * U, 16 * U, 2 * U); } g.fillStyle = o.patchCol2 ?? '#1f4fa8'; g.fillRect(px, py, 7 * U, 6 * U); g.restore(); g.lineWidth = 1.4 * U; g.strokeStyle = INK; g.strokeRect(px, py, 16 * U, 10 * U);
        if (o.tag !== false) { const tx = X + Ta * .02, ty = tTop + H * .26; g.save(); g.translate(tx, ty); g.rotate(.1); R(0, 0, 30 * U, 10 * U, '#f8f6f0', 1.4); g.restore(); text(o.tag ?? 'NEW GUY', tx + 15 * U, ty + 5.5 * U, 7 * U, INK, .1, '900', 26 * U); }
        L([[X - Ta, tTop + H * .72], [X + Ta, tTop + H * .72]], 4, dk); break; }
      case 'hoodie': { // kangaroo pocket + drawstrings (hood drawn over)
        g.beginPath(); g.moveTo(X - Ta * .6, tTop + H * .62); g.lineTo(X + Ta * .65, tTop + H * .62); g.lineTo(X + Ta * .85, tTop + H * .9); g.lineTo(X - Ta * .8, tTop + H * .9); g.closePath(); g.fillStyle = dk; g.fill(); g.lineWidth = 1.6 * U; g.strokeStyle = INK; g.stroke();
        for (const dx of [-6, 10]) { L([[X + dx * U, tTop + H * .05], [X + dx * U + 1, tTop + H * .32]], 1.6, '#f4f1ea'); dot(X + dx * U + 1, tTop + H * .33, 1.8 * U, '#f4f1ea'); }
        L([[X - Ta * 1.2, tBot - H * .05], [X + Ta * 1.2, tBot - H * .05]], 6, dk); break; }
      case 'suit': { const jc = oc ?? '#2a2f3a', sh = o.shirtIn ?? '#f4f1ea';
        g.fillStyle = jc; g.fillRect(X - Ta * 1.3, tTop - 10, Ta * 2.6, H + 20);
        g.beginPath(); g.moveTo(X - 14 * U, tTop - 4); g.lineTo(X + 18 * U, tTop - 4); g.lineTo(X + 3 * U, tTop + H * .55); g.closePath(); g.fillStyle = sh; g.fill();
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X + 3 * U + s * 16 * U, tTop - 4); g.lineTo(X + 3 * U + s * 4 * U, tTop + H * .55); g.lineTo(X + 3 * U + s * 22 * U, tTop + H * .22); g.closePath(); g.fillStyle = mix(jc, INK, .3); g.fill(); g.lineWidth = 1.4 * U; g.strokeStyle = INK; g.stroke(); }
        if (!o.tie && !o.bowtie) { g.beginPath(); g.moveTo(X - 1 * U, tTop - 2); g.lineTo(X + 7 * U, tTop - 2); g.lineTo(X + 6 * U, tTop + H * .4); g.lineTo(X + 3 * U, tTop + H * .48); g.lineTo(X, tTop + H * .4); g.closePath(); g.fillStyle = o.tieCol ?? '#c8262c'; g.fill(); g.lineWidth = 1.3 * U; g.strokeStyle = INK; g.stroke(); }
        for (const k of [.66, .8]) dot(X + 4 * U, tTop + H * k, 2 * U, mix(jc, INK, .5));
        g.beginPath(); g.moveTo(X - Ta * .8, tTop + H * .3); g.lineTo(X - Ta * .4, tTop + H * .28); g.lineTo(X - Ta * .45, tTop + H * .36); g.closePath(); g.fillStyle = o.pocketSq ?? '#ffd23f'; g.fill(); break; }
      case 'overalls': { const oc2 = oc ?? '#3a6ab8';
        g.fillStyle = oc2; g.fillRect(X - Ta * 1.3, tTop + H * .58, Ta * 2.6, H); R(X - Ta * .55, tTop + H * .22, Ta * 1.1, H * .45, oc2, 1.6);
        R(X - Ta * .3, tTop + H * .3, Ta * .6, H * .16, mix(oc2, INK, .2), 1.3);
        for (const s of [-1, 1]) { L([[X + s * Ta * .5, tTop + H * .25], [X + s * Ta * .7, tTop - 5]], 5, mix(oc2, INK, .15)); dot(X + s * Ta * .45, tTop + H * .27, 2.6 * U, '#f2c230'); }
        L([[X - Ta * 1.2, tTop + H * .58], [X + Ta * 1.2, tTop + H * .58]], 1.8, INK); break; }
      case 'tee': { const pr = o.print ?? 'star', y0 = tTop + H * .42, c = o.printCol ?? lt;
        if (pr === 'star') { g.beginPath(); for (let i = 0; i < 10; i++) { const r = (i % 2 ? 7 : 17) * U, t = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(X + Math.cos(t) * r, y0 + Math.sin(t) * r); } g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 1.6 * U; g.strokeStyle = INK; g.stroke(); }
        else if (pr === 'heart') { g.beginPath(); g.moveTo(X, y0 + 14 * U); g.bezierCurveTo(X - 26 * U, y0 - 4 * U, X - 10 * U, y0 - 20 * U, X, y0 - 7 * U); g.bezierCurveTo(X + 10 * U, y0 - 20 * U, X + 26 * U, y0 - 4 * U, X, y0 + 14 * U); g.fillStyle = c; g.fill(); g.lineWidth = 1.6 * U; g.strokeStyle = INK; g.stroke(); }
        else if (pr === 'bolt') { g.beginPath(); [[4, -18], [-9, 2], [0, 2], [-5, 18], [10, -3], [1, -3]].forEach(([dx, dy], i) => i ? g.lineTo(X + dx * U, y0 + dy * U) : g.moveTo(X + dx * U, y0 + dy * U)); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 1.6 * U; g.strokeStyle = INK; g.stroke(); }
        else if (pr === 'smile') { dot(X, y0, 16 * U, c); g.fillStyle = INK; dot(X - 5 * U, y0 - 4 * U, 1.8 * U, INK); dot(X + 5 * U, y0 - 4 * U, 1.8 * U, INK); g.beginPath(); g.arc(X, y0 + 1 * U, 8 * U, .3, 2.84); g.lineWidth = 1.8 * U; g.stroke(); }
        else if (pr === 'stripe') { g.fillStyle = c; g.fillRect(X - Ta * 1.3, y0 - 6 * U, Ta * 2.6, 12 * U); }
        else text(pr, X, y0, 14 * U, c, 0, '900');
        break; }
      case 'jersey': { const c2 = oc ?? lt;
        for (const s of [-1, 1]) { g.fillStyle = c2; g.fillRect(X + s * Ta * .92 - 4 * U, tTop - 5, 8 * U, H + 10); }
        g.beginPath(); g.moveTo(X - 12 * U, tTop - 3); g.lineTo(X + 4 * U, tTop + H * .17); g.lineTo(X + 18 * U, tTop - 3); g.lineWidth = 4 * U; g.strokeStyle = c2; g.stroke();
        g.save(); g.lineWidth = 3.4 * U; g.strokeStyle = INK; g.lineJoin = 'round'; g.font = `900 ${34 * U}px CapFont, Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText(String(o.number ?? 10), X + 3 * U, tTop + H * .5); g.fillStyle = c2; g.fillText(String(o.number ?? 10), X + 3 * U, tTop + H * .5); g.restore(); break; }
      case 'labcoat': { const wc = oc ?? '#f6f4ef';
        g.fillStyle = wc; g.fillRect(X - Ta * 1.3, tTop - 10, Ta * 2.6, H + 20);
        g.beginPath(); g.moveTo(X - 10 * U, tTop - 4); g.lineTo(X + 14 * U, tTop - 4); g.lineTo(X + 7 * U, tBot + 5); g.lineTo(X - 2 * U, tBot + 5); g.closePath(); g.fillStyle = sc; g.fill(); g.lineWidth = 1.6 * U; g.strokeStyle = INK; g.stroke();
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X + 2 * U + s * 14 * U, tTop - 4); g.lineTo(X + 2 * U + s * 6 * U, tTop + H * .4); g.lineTo(X + 2 * U + s * 22 * U, tTop + H * .18); g.closePath(); g.fillStyle = mix(wc, INK, .12); g.fill(); g.stroke(); }
        R(X - Ta * .85, tTop + H * .35, 18 * U, 13 * U, mix(wc, INK, .06), 1.3); L([[X - Ta * .75, tTop + H * .38], [X - Ta * .75, tTop + H * .26]], 2.4, '#1f7fd8'); L([[X - Ta * .62, tTop + H * .38], [X - Ta * .6, tTop + H * .27]], 2.4, '#e8453c'); break; }
      case 'apron': { const ac = oc ?? '#f4f1ea';
        R(X - Ta * .62, tTop + H * .18, Ta * 1.24, H * .95, ac, 1.8); R(X - Ta * .32, tTop + H * .58, Ta * .64, H * .2, mix(ac, INK, .1), 1.3);
        for (const s of [-1, 1]) L([[X + s * Ta * .55, tTop + H * .2], [X + s * Ta * .25, tTop - 4]], 2, mix(ac, INK, .2));
        L([[X - Ta * 1.2, tTop + H * .45], [X + Ta * 1.2, tTop + H * .45]], 2.2, mix(ac, INK, .2)); break; }
      case 'sweater': { const c2 = oc ?? lt;
        g.save(); g.beginPath(); for (let i = 0; i <= 16; i++) g.lineTo(X - Ta * 1.3 + i * Ta * 2.6 / 16, tTop + H * (i % 2 ? .3 : .4)); g.lineWidth = 4 * U; g.strokeStyle = c2; g.stroke();
        g.beginPath(); for (let i = 0; i <= 16; i++) g.lineTo(X - Ta * 1.3 + i * Ta * 2.6 / 16, tTop + H * (i % 2 ? .44 : .52)); g.strokeStyle = mix(c2, INK, .25); g.stroke(); g.restore();
        for (let i = -6; i <= 6; i++) L([[X + i * Ta * .2, tBot - H * .12], [X + i * Ta * .2, tBot + 4]], 1.4, dk); break; }
      case 'police': { const pc2 = oc ?? '#24365e';
        g.fillStyle = pc2; g.fillRect(X - Ta * 1.3, tTop - 10, Ta * 2.6, H + 20);
        for (const s of [-1, 1]) { R(X + s * Ta * .5 - 10 * U, tTop + H * .25, 20 * U, 12 * U, mix(pc2, INK, .2), 1.3); }
        for (const k of [.2, .38, .56, .74]) dot(X + 3 * U, tTop + H * k, 1.8 * U, '#e8c23a');
        g.beginPath(); for (let i = 0; i < 12; i++) { const r = (i % 2 ? 4 : 9) * U, t = -Math.PI / 2 + i * Math.PI / 6; g.lineTo(X - Ta * .5 + Math.cos(t) * r, tTop + H * .14 + Math.sin(t) * r); } g.closePath(); g.fillStyle = '#f2c230'; g.fill(); g.lineWidth = 1.3 * U; g.strokeStyle = INK; g.stroke();
        L([[X - Ta * 1.2, tTop + H * .7], [X + Ta * 1.2, tTop + H * .7]], 5, INK); break; }
      case 'puffer': { for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(X - Ta * 1.3, tTop + H * k / 5); g.quadraticCurveTo(X, tTop + H * k / 5 + 8 * U, X + Ta * 1.3, tTop + H * k / 5); g.lineWidth = 2 * U; g.strokeStyle = dk; g.stroke(); }
        L([[X + 3 * U, tTop], [X + 3 * U, tBot]], 2.4, INK); dot(X + 3 * U, tTop + H * .12, 2.6 * U, '#d8d4cc'); break; }
      case 'polo': { L([[X + 3 * U, tTop], [X + 3 * U, tTop + H * .25]], 1.6, dk); for (const k of [.1, .2]) dot(X + 6 * U, tTop + H * k, 1.6 * U, '#f4f1ea');
        dot(X - Ta * .55, tTop + H * .25, 3.6 * U, o.logo ?? '#1fa86a'); break; }
      case 'dress': { L([[X - Ta * 1.2, tTop + H * .55], [X + Ta * 1.2, tTop + H * .55]], 4, oc ?? dk); dot(X + 3 * U, tTop + H * .55, 4 * U, oc ?? lt); break; }
    }
    if (o.backpack) for (const s of [-1, 1]) L([[X + s * Ta * .55, tTop - 4], [X + s * Ta * .75, tTop + H * .7]], 5, o.backpack);
  }
  outfitOver(g, X, tTop, tBot, Ta) {
    const o = this.o, H = tBot - tTop, sc = o.shirt;
    const fs = (f) => { g.fillStyle = f; g.fill(); g.lineWidth = 2.4 * U; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); };
    if (o.outfit === 'hoodie') { g.beginPath(); g.ellipse(X - 4 * U, tTop + 2, Ta * .95, 12 * U, 0, Math.PI * .95, Math.PI * 2.05); g.ellipse(X - 4 * U, tTop - 2, Ta * .6, 6 * U, 0, Math.PI * 2.05, Math.PI * .95, true); g.closePath(); fs(mix(sc, INK, .25)); }
    if (o.outfit === 'polo' || o.outfit === 'jumpsuit' || o.outfit === 'police') { const cc = o.outfit === 'polo' ? mix(sc, '#ffffff', .3) : o.outfit === 'police' ? mix(o.outfitColor ?? '#24365e', INK, .2) : mix(sc, INK, .15);
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X + 3 * U, tTop + 4 * U); g.lineTo(X + 3 * U + s * 22 * U, tTop - 2 * U); g.lineTo(X + 3 * U + s * 14 * U, tTop + 13 * U); g.closePath(); fs(cc); } }
    if (o.outfit === 'police') for (const s of [-1, 1]) { g.beginPath(); g.roundRect(X + s * Ta * .75 - 11 * U, tTop + H * .06, 22 * U, 7 * U, 2 * U); fs('#e8c23a'); }
    if (o.outfit === 'dress') { const dc = o.outfitColor ?? sc; g.beginPath(); g.moveTo(X - Ta * .95, tTop + H * .6); g.lineTo(X + Ta * .95, tTop + H * .6); g.quadraticCurveTo(X + Ta * 1.5, tBot + H * .35, X + Ta * 1.55, tBot + H * .42);
      for (let i = 0; i <= 6; i++) g.quadraticCurveTo(X + Ta * (1.55 - (i + .5) * .517), tBot + H * .5, X + Ta * (1.55 - (i + 1) * .517), tBot + H * .42); g.quadraticCurveTo(X - Ta * 1.5, tBot + H * .35, X - Ta * .95, tTop + H * .6); g.closePath(); fs(dc);
      g.save(); g.clip(); g.fillStyle = mix(dc, INK, .18); g.filter = 'blur(6px)'; g.fillRect(X + Ta * .3, tTop, Ta * 2, H * 2); g.restore(); }
    if (o.scarf) { g.beginPath(); g.ellipse(X - 2 * U, tTop + 3 * U, Ta * .72, 9 * U, 0, 0, 7); fs(o.scarf); g.beginPath(); g.roundRect(X + 6 * U, tTop + 6 * U, 13 * U, H * .45, 3 * U); fs(mix(o.scarf, INK, .12));
      g.save(); g.strokeStyle = mix(o.scarf, '#ffffff', .5); g.lineWidth = 2 * U; for (const k of [.2, .32]) { g.beginPath(); g.moveTo(X + 6 * U, tTop + 6 * U + H * k); g.lineTo(X + 19 * U, tTop + 6 * U + H * k); g.stroke(); } g.restore(); }
    if (o.bowtie) { const y = tTop + 3 * U; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X + 3 * U, y); g.lineTo(X + 3 * U + s * 13 * U, y - 7 * U); g.lineTo(X + 3 * U + s * 13 * U, y + 7 * U); g.closePath(); fs(o.bowtie); } g.beginPath(); g.arc(X + 3 * U, y, 3.4 * U, 0, 7); fs(mix(o.bowtie, INK, .25)); }
    if (o.necklace) { g.beginPath(); g.ellipse(X, tTop + 6 * U, Ta * .5, 14 * U, 0, .3, Math.PI - .3); g.lineWidth = 1.6 * U; g.strokeStyle = o.necklace; g.stroke(); g.beginPath(); g.arc(X, tTop + 20 * U, 4 * U, 0, 7); fs(o.necklace); }
  }
  bun(g, [x, y], B) {
    const c = this.o.hair.color; g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 3.5 * U;
    g.beginPath(); g.ellipse(x - 4, y - B.b * 1.08, 22 * U * .5, 18 * U * .5, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(x - 4, y - B.b * 1.22, 15 * U * .5, 14 * U * .5, 0, 0, 7); g.fill(); g.stroke();
    if (this.o.hairPin) { g.strokeStyle = this.o.hairPin; g.lineWidth = 2.4 * U; g.beginPath(); g.moveTo(x - 32, y - B.b * 1.22); g.lineTo(x + 24, y - B.b * 1.22); g.stroke(); for (const xx of [x - 34, x + 26]) { g.beginPath(); g.arc(xx, y - B.b * 1.22, 2.6 * U, 0, 7); g.fillStyle = this.o.hairPin; g.fill(); g.lineWidth = 1.2 * U; g.strokeStyle = INK; g.stroke(); } }
  }
  hat(g, [x, y], B) {
    const o = this.o, a = B.a, b = B.b, c = o.hatColor, lw = 3.8 * U; if (!o.hat) return;
    g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = lw;
    const fillStroke = (fill) => { g.fillStyle = fill; g.fill(); g.stroke(); };
    if (o.hat === 'flatcap' || o.hat === 'beret') { // puffy flat cap, optional stripes, brim to the front
      const path = () => { g.beginPath(); g.moveTo(x - a * 1.02, y - b * 0.42); g.bezierCurveTo(x - a * 1.15, y - b * 1.35, x + a * 0.9, y - b * 1.55, x + a * 1.2, y - b * 0.7); g.quadraticCurveTo(x + a * 1.05, y - b * 0.42, x + a * 0.6, y - b * 0.45); g.quadraticCurveTo(x - a * 0.2, y - b * 0.55, x - a * 1.02, y - b * 0.42); g.closePath(); };
      path(); fillStroke(c);
      if (o.hatStripes) { g.save(); path(); g.clip(); g.strokeStyle = o.hatStripes; g.lineWidth = 3.4 * U; for (let i = -6; i < 8; i++) { g.beginPath(); g.moveTo(x + i * 9 * U, y - b * 1.6); g.lineTo(x + i * 9 * U + 30, y - b * 0.3); g.stroke(); } g.restore(); path(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); }
      g.beginPath(); g.moveTo(x - a * 0.95, y - b * 0.44); g.quadraticCurveTo(x, y - b * 0.66, x + a * 0.95, y - b * 0.5); g.lineTo(x + a * 0.96, y - b * 0.33); g.quadraticCurveTo(x, y - b * 0.44, x - a * 0.95, y - b * 0.3); g.closePath(); fillStroke(mix(c, INK, 0.45));
      g.beginPath(); g.arc(x + a * 0.05, y - b * 1.22, 2.6 * U, 0, 7); fillStroke(mix(c, '#ffffff', .5));
    } else if (o.hat === 'hood') { // hoodie hood framing the face (ring with an oval opening)
      g.beginPath(); g.ellipse(x, y - b * .08, a * 1.18, b * 1.16, 0, 0, Math.PI * 2); g.ellipse(x + a * .1, y + b * .08, a * .8, b * .78, 0, Math.PI * 2, 0);
      g.fillStyle = c; g.fill('evenodd'); g.stroke();
      g.beginPath(); g.ellipse(x + a * .1, y + b * .08, a * .8, b * .78, 0, 0, Math.PI * 2); g.lineWidth = lw * 1.2; g.strokeStyle = mix(c, INK, .55); g.stroke();
      g.lineWidth = 2 * U; g.strokeStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * a * .35, y + b * .82); g.lineTo(x + s * a * .3, y + b * 1.25); g.stroke(); }
    } else if (o.hat === 'cap') {
      g.beginPath(); g.arc(x, y - b * 0.35, a * 0.98, Math.PI * 1.03, Math.PI * 1.97); g.closePath(); fillStroke(c);
      g.beginPath(); g.moveTo(x + a * 0.6, y - b * 0.42); g.quadraticCurveTo(x + a * 1.3, y - b * 0.48, x + a * 1.45, y - b * 0.3); g.lineTo(x + a * 0.55, y - b * 0.28); g.closePath(); fillStroke(mix(c, INK, .3));
    } else if (o.hat === 'helmet') {
      g.beginPath(); g.arc(x, y - b * 0.2, a * 1.06, Math.PI, 0); g.closePath(); fillStroke(c);
      g.beginPath(); g.ellipse(x, y - b * 0.2, a * 1.25, 6 * U, 0, 0, 7); fillStroke(mix(c, INK, .25));
    } else if (o.hat === 'band') { // headband with a knot at the back
      g.beginPath(); g.moveTo(x - a * 1.0, y - b * 0.55); g.quadraticCurveTo(x, y - b * 0.78, x + a * 1.0, y - b * 0.55); g.lineTo(x + a * 0.98, y - b * 0.4); g.quadraticCurveTo(x, y - b * 0.62, x - a * 0.98, y - b * 0.4); g.closePath(); fillStroke(c);
      g.beginPath(); g.moveTo(x - a * 0.95, y - b * 0.5); g.lineTo(x - a * 1.35, y - b * 0.25); g.lineTo(x - a * 1.25, y - b * 0.6); g.closePath(); fillStroke(c);
    } else if (o.hat === 'tophat') {
      g.beginPath(); g.rect(x - a * 0.62, y - b * 1.9, a * 1.24, b * 1.25); fillStroke(c);
      g.beginPath(); g.ellipse(x, y - b * 0.68, a * 1.12, 6 * U, 0, 0, 7); fillStroke(mix(c, INK, .2));
    } else if (o.hat === 'fedora') { // classic old-man fedora: pinched crown with a dent, ribbon band, narrow brim curled at the edges
      g.beginPath(); g.moveTo(x - a * 0.72, y - b * 0.62); g.quadraticCurveTo(x - a * 0.8, y - b * 1.45, x - a * 0.25, y - b * 1.5); g.quadraticCurveTo(x, y - b * 1.32, x + a * 0.25, y - b * 1.5); g.quadraticCurveTo(x + a * 0.8, y - b * 1.45, x + a * 0.72, y - b * 0.62); g.closePath(); fillStroke(c);
      g.beginPath(); g.moveTo(x - a * 0.74, y - b * 0.66); g.lineTo(x + a * 0.74, y - b * 0.66); g.lineTo(x + a * 0.75, y - b * 0.84); g.lineTo(x - a * 0.75, y - b * 0.84); g.closePath(); fillStroke(o.hatBand ?? mix(c, INK, .6));
      g.beginPath(); g.moveTo(x - a * 1.32, y - b * 0.72); g.quadraticCurveTo(x - a * 1.2, y - b * 0.52, x, y - b * 0.5); g.quadraticCurveTo(x + a * 1.2, y - b * 0.52, x + a * 1.32, y - b * 0.72); g.quadraticCurveTo(x + a * 1.1, y - b * 0.62, x, y - b * 0.64); g.quadraticCurveTo(x - a * 1.1, y - b * 0.62, x - a * 1.32, y - b * 0.72); g.closePath(); fillStroke(mix(c, INK, .15));
    } else if (o.hat === 'cowboy') {
      g.beginPath(); g.moveTo(x - a * 0.65, y - b * 0.6); g.quadraticCurveTo(x - a * 0.7, y - b * 1.6, x, y - b * 1.35); g.quadraticCurveTo(x + a * 0.7, y - b * 1.6, x + a * 0.65, y - b * 0.6); g.closePath(); fillStroke(c);
      g.beginPath(); g.ellipse(x, y - b * 0.62, a * 1.5, 9 * U, 0, 0, 7); fillStroke(mix(c, INK, .15));
    } else if (o.hat === 'chef') {
      g.beginPath(); g.moveTo(x - a * 0.7, y - b * 0.6); g.bezierCurveTo(x - a * 1.3, y - b * 1.6, x - a * 0.2, y - b * 2.2, x, y - b * 1.6); g.bezierCurveTo(x + a * 0.3, y - b * 2.2, x + a * 1.3, y - b * 1.6, x + a * 0.7, y - b * 0.6); g.closePath(); fillStroke(c);
    } else if (o.hat === 'galea') { // Roman helmet: metal dome, cheek guards, tall red crest front-to-back
      const cr = o.crest ?? '#d8262c';
      g.beginPath(); g.moveTo(x - a * .95, y - b * .78); g.bezierCurveTo(x - a * 1.1, y - b * 2.05, x + a * 1.15, y - b * 2.1, x + a * .95, y - b * .82); g.quadraticCurveTo(x, y - b * 1.25, x - a * .95, y - b * .78); g.closePath(); fillStroke(cr);
      g.save(); g.lineWidth = 1.6 * U; g.strokeStyle = mix(cr, INK, .5); for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(x + i * a * .2, y - b * 1.05); g.lineTo(x + i * a * .24, y - b * 1.6); g.stroke(); } g.restore();
      g.beginPath(); g.arc(x, y - b * .25, a * 1.06, Math.PI * 1.02, Math.PI * 1.98); g.closePath(); fillStroke(c);
      g.beginPath(); g.ellipse(x, y - b * .27, a * 1.2, 6 * U, 0, 0, 7); fillStroke(mix(c, INK, .3));
      for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(x + sx * a * .98, y - b * .25); g.lineTo(x + sx * a * 1.06, y + b * .35); g.quadraticCurveTo(x + sx * a * .9, y + b * .5, x + sx * a * .78, y + b * .3); g.lineTo(x + sx * a * .8, y - b * .22); g.closePath(); fillStroke(mix(c, '#ffffff', .15)); }
    } else if (o.hat === 'laurel') { // golden-green laurel wreath
      g.save(); g.lineWidth = 2 * U;
      for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) { const tt = i / 6, ang = Math.PI * (1.05 + .42 * tt), px = x + sx * Math.cos(ang) * a * -1.0 * (sx > 0 ? -1 : 1), py = y - b * .25 + Math.sin(ang) * b * .78;
        g.save(); g.translate(x + sx * a * (1.02 - tt * .78), y - b * (.3 + Math.sin(tt * 1.4) * .62)); g.rotate(sx * (.9 - tt * 1.2)); g.beginPath(); g.ellipse(0, 0, 11 * U, 4.6 * U, 0, 0, 7); g.fillStyle = i % 2 ? (c ?? '#6aa83a') : mix(c ?? '#6aa83a', '#ffe060', .45); g.fill(); g.stroke(); g.restore(); }
      g.restore();
    } else if (o.hat === 'plumes') { // Aztec feather headdress (penacho): fan of long green/blue plumes over a gold band
      const cols = o.plumeCols ?? ['#1fa86a', '#1f7fd8', '#1fa86a', '#e8c23a', '#1fa86a', '#1f7fd8', '#1fa86a'];
      for (let i = 0; i < 13; i++) { const tt = i / 12, ang = -Math.PI * (.08 + .84 * tt), L = b * (1.9 + Math.sin(tt * Math.PI) * .6);
        g.save(); g.translate(x, y - b * .55); g.rotate(ang + Math.PI / 2); g.beginPath(); g.ellipse(0, -L * .55, 12 * U, L * .55, 0, 0, 7); g.fillStyle = cols[i % cols.length]; g.fill(); g.stroke();
        g.beginPath(); g.moveTo(0, -L * .05); g.lineTo(0, -L * 1.0); g.lineWidth = 1.4 * U; g.stroke(); g.lineWidth = lw;
        g.beginPath(); g.ellipse(0, -L * .9, 6 * U, 8 * U, 0, 0, 7); g.fillStyle = '#e8453c'; g.fill(); g.restore(); }
      g.beginPath(); g.moveTo(x - a * 1.02, y - b * .5); g.quadraticCurveTo(x, y - b * .9, x + a * 1.02, y - b * .5); g.lineTo(x + a * 1.0, y - b * .28); g.quadraticCurveTo(x, y - b * .66, x - a * 1.0, y - b * .28); g.closePath(); fillStroke(c ?? '#f2c230');
      for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(x + i * a * .38, y - b * (.52 + .1 * (1 - Math.abs(i) / 2)), 3.4 * U, 0, 7); fillStroke(i % 2 ? '#1fa8c8' : '#e8453c'); }
    } else if (o.hat === 'eagle') { // eagle-warrior helmet: feathered head over the skull, open beak framing the face
      const fc = c ?? '#8a5a2a';
      g.beginPath(); g.moveTo(x - a * 1.12, y + b * .1); g.bezierCurveTo(x - a * 1.3, y - b * 1.6, x + a * .8, y - b * 1.85, x + a * 1.25, y - b * .65); g.lineTo(x + a * 1.0, y - b * .45); g.quadraticCurveTo(x, y - b * .75, x - a * .85, y - b * .25); g.closePath(); fillStroke(fc);
      g.save(); g.lineWidth = 1.6 * U; g.strokeStyle = mix(fc, INK, .5); for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(x - a * .6 + i * a * .3, y - b * (1.0 + Math.sin(i) * .1), 10 * U, .2, 2.6); g.stroke(); } g.restore();
      g.beginPath(); g.moveTo(x + a * .7, y - b * .95); g.quadraticCurveTo(x + a * 1.75, y - b * 1.05, x + a * 1.55, y - b * .45); g.quadraticCurveTo(x + a * 1.35, y - b * .62, x + a * 1.0, y - b * .55); g.closePath(); fillStroke('#f2c230');
      g.beginPath(); g.arc(x + a * .62, y - b * .98, 7 * U, 0, 7); fillStroke('#ffffff'); g.beginPath(); g.arc(x + a * .66, y - b * .98, 3 * U, 0, 7); g.fillStyle = INK; g.fill();
      for (let i = 0; i < 4; i++) { g.save(); g.translate(x - a * 1.05, y - b * (.6 + i * .28)); g.rotate(-1.9 + i * .25); g.beginPath(); g.ellipse(0, -18 * U, 6 * U, 20 * U, 0, 0, 7); g.fillStyle = i % 2 ? '#ffffff' : mix(fc, '#ffffff', .3); g.fill(); g.stroke(); g.restore(); }
    } else if (o.hat === 'nemes') { // Egyptian pharaoh head-cloth: gold with blue stripes, lappets beside the face, cobra on the brow
      const c1 = c ?? '#f2c230', c2 = o.hatStripes ?? '#1f4fa8';
      g.beginPath(); g.moveTo(x - a * 1.02, y - b * .4); g.bezierCurveTo(x - a * 1.08, y - b * 1.42, x + a * 1.08, y - b * 1.42, x + a * 1.02, y - b * .4);
      g.lineTo(x + a * 1.28, y + b * .95); g.lineTo(x + a * .86, y + b * .95); g.lineTo(x + a * .74, y - b * .22); g.quadraticCurveTo(x, y - b * .66, x - a * .74, y - b * .22);
      g.lineTo(x - a * .86, y + b * .95); g.lineTo(x - a * 1.28, y + b * .95); g.closePath(); g.fillStyle = c1; g.fill();
      g.save(); g.clip(); g.fillStyle = c2; for (let i = 0; i < 10; i++) g.fillRect(x - a * 1.5, y - b * 1.32 + i * b * .25, a * 3, b * .11); g.restore(); g.stroke();
      g.beginPath(); g.moveTo(x - a * .8, y - b * .3); g.quadraticCurveTo(x, y - b * .74, x + a * .8, y - b * .3); g.save(); g.lineWidth = 9 * U; g.strokeStyle = INK; g.stroke(); g.lineWidth = 5 * U; g.strokeStyle = c1; g.stroke(); g.restore();
      g.beginPath(); g.moveTo(x + a * .12, y - b * .55); g.quadraticCurveTo(x + a * .02, y - b * .95, x + a * .2, y - b * 1.0); g.quadraticCurveTo(x + a * .34, y - b * .92, x + a * .24, y - b * .55); g.closePath(); fillStroke('#e8a020');
    } else if (o.hat === 'crown') { // European king's crown: gold band with five points, ball tips, red velvet and jewels
      const cc = c ?? '#f2c230';
      g.beginPath(); g.moveTo(x - a * .82, y - b * .95); g.quadraticCurveTo(x, y - b * 1.9, x + a * .82, y - b * .95); g.closePath(); fillStroke(o.crest ?? '#c8262c');
      g.beginPath(); g.moveTo(x - a * .86, y - b * .6); g.lineTo(x - a * .9, y - b * 1.55);
      for (let i = 1; i <= 8; i++) { const px = x - a * .9 + i * a * .225; g.lineTo(px - a * .112, y - b * (i % 2 ? 1.05 : 1.0)); g.lineTo(px, y - b * (i % 2 ? 1.0 : 1.55 + (i === 4 ? .15 : 0))); }
      g.lineTo(x + a * .86, y - b * .6); g.quadraticCurveTo(x, y - b * .8, x - a * .86, y - b * .6); g.closePath(); fillStroke(cc);
      for (let i = 0; i <= 4; i++) { g.beginPath(); g.arc(x - a * .9 + i * a * .45, y - b * (1.6 + (i === 2 ? .15 : 0)), 5 * U, 0, 7); fillStroke(cc); }
      for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(x + i * a * .34, y - b * (.82 + .04 * (1 - Math.abs(i) / 2)), 4 * U, 0, 7); fillStroke(i % 2 ? '#1fa8c8' : '#e8263a'); }
    } else if (o.hat === 'kidaris') { // tall Persian royal crown: flared gold cylinder with crenellations and a jewel band
      const cc = c ?? '#f2c230';
      g.beginPath(); g.moveTo(x - a * .78, y - b * .58); g.lineTo(x - a * .9, y - b * 1.95);
      for (let i = 0; i <= 6; i++) { const px = x - a * .9 + i * a * .3; g.lineTo(px, y - b * (i % 2 ? 1.95 : 2.18)); }
      g.lineTo(x + a * .78, y - b * .58); g.quadraticCurveTo(x, y - b * .78, x - a * .78, y - b * .58); g.closePath(); fillStroke(cc);
      g.save(); g.lineWidth = 1.8 * U; g.strokeStyle = mix(cc, INK, .45); for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x + i * a * .3, y - b * .75); g.lineTo(x + i * a * .34, y - b * 1.88); g.stroke(); } g.restore();
      g.beginPath(); g.moveTo(x - a * .84, y - b * .95); g.quadraticCurveTo(x, y - b * 1.12, x + a * .84, y - b * .95); g.lineTo(x + a * .82, y - b * .78); g.quadraticCurveTo(x, y - b * .95, x - a * .82, y - b * .78); g.closePath(); fillStroke(o.crest ?? '#5a2a8a');
      for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(x + i * a * .32, y - b * (.88 + .05 * (1 - Math.abs(i) / 2)), 3.6 * U, 0, 7); fillStroke(i % 2 ? '#1fa8c8' : '#e8263a'); }
    } else if (o.hat === 'beanie' || o.hat === 'pompom') {
      if (o.hat === 'pompom') { g.save(); g.fillStyle = o.hatTrim ?? '#ffffff'; for (let i = 0; i < 9; i++) { const t = i / 9 * 7; g.beginPath(); g.arc(x + Math.cos(t) * 9 * U, y - b * 1.42 + Math.sin(t) * 8 * U, 8 * U, 0, 7); g.fill(); g.stroke(); } g.beginPath(); g.arc(x, y - b * 1.42, 10 * U, 0, 7); g.fill(); g.restore(); }
      g.beginPath(); g.moveTo(x - a * 1.02, y - b * 0.35); g.bezierCurveTo(x - a * 1.0, y - b * 1.45, x + a * 1.0, y - b * 1.45, x + a * 1.02, y - b * 0.35); g.closePath(); fillStroke(c);
      if (o.hatStripes) { g.save(); g.clip(); g.fillStyle = o.hatStripes; for (const k of [.72, 1.0]) g.fillRect(x - a * 1.1, y - b * k, a * 2.2, 7 * U); g.restore(); }
      g.save(); g.lineWidth = 1.4 * U; g.strokeStyle = mix(c, INK, .35); for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(x + i * a * .22, y - b * .5); g.lineTo(x + i * a * .2, y - b * (1.2 - Math.abs(i) * .06)); g.stroke(); } g.restore();
      g.beginPath(); g.rect(x - a * 1.05, y - b * 0.5, a * 2.1, 9 * U); fillStroke(mix(c, INK, .2));
    } else if (o.hat === 'backcap') { // baseball cap worn backwards: brim sticks out behind, little strap window at the front
      g.beginPath(); g.moveTo(x - a * .6, y - b * 0.42); g.quadraticCurveTo(x - a * 1.35, y - b * 0.5, x - a * 1.5, y - b * 0.3); g.lineTo(x - a * .55, y - b * 0.28); g.closePath(); fillStroke(mix(c, INK, .3));
      g.beginPath(); g.arc(x, y - b * 0.35, a * 0.98, Math.PI * 1.03, Math.PI * 1.97); g.closePath(); fillStroke(c);
      g.beginPath(); g.ellipse(x + a * .3, y - b * .48, 12 * U, 6 * U, 0, Math.PI, 0); g.closePath(); fillStroke(o.hair?.color ?? INK);
      g.beginPath(); g.arc(x, y - b * 1.3, 3 * U, 0, 7); fillStroke(mix(c, INK, .3));
    } else if (o.hat === 'snapback') { // flat-brim cap with a contrasting front panel / logo
      g.beginPath(); g.moveTo(x - a * 1.0, y - b * .35); g.bezierCurveTo(x - a * 1.05, y - b * 1.42, x + a * 1.05, y - b * 1.42, x + a * 1.0, y - b * .35); g.closePath(); fillStroke(c);
      g.beginPath(); g.moveTo(x - a * .2, y - b * .4); g.bezierCurveTo(x - a * .25, y - b * 1.15, x + a * .75, y - b * 1.2, x + a * .8, y - b * .4); g.closePath(); fillStroke(o.hatTrim ?? '#ffffff');
      g.beginPath(); g.arc(x + a * .3, y - b * .78, 9 * U, 0, 7); fillStroke(o.hatStripes ?? '#ff3a4a');
      g.beginPath(); g.moveTo(x - a * .2, y - b * .4); g.lineTo(x + a * 1.55, y - b * .42); g.lineTo(x + a * 1.5, y - b * .28); g.lineTo(x - a * .15, y - b * .27); g.closePath(); fillStroke(mix(c, INK, .35));
    } else if (o.hat === 'bucket') { // soft bucket hat with a sloped brim all round
      g.beginPath(); g.moveTo(x - a * .82, y - b * .55); g.bezierCurveTo(x - a * .9, y - b * 1.5, x + a * .9, y - b * 1.5, x + a * .82, y - b * .55); g.closePath(); fillStroke(c);
      g.beginPath(); g.moveTo(x - a * .86, y - b * .62); g.quadraticCurveTo(x, y - b * .74, x + a * .86, y - b * .62); g.lineTo(x + a * .85, y - b * .5); g.quadraticCurveTo(x, y - b * .62, x - a * .85, y - b * .5); g.closePath(); fillStroke(o.hatTrim ?? mix(c, INK, .45));
      g.beginPath(); g.moveTo(x - a * .9, y - b * .55); g.quadraticCurveTo(x - a * 1.35, y - b * .4, x - a * 1.42, y - b * .18); g.quadraticCurveTo(x, y - b * .38, x + a * 1.42, y - b * .18); g.quadraticCurveTo(x + a * 1.35, y - b * .4, x + a * .9, y - b * .55); g.quadraticCurveTo(x, y - b * .6, x - a * .9, y - b * .55); g.closePath(); fillStroke(mix(c, INK, .15));
    } else if (o.hat === 'visor') { // sun visor: band + long brim, hair shows on top
      g.beginPath(); g.moveTo(x - a * 1.0, y - b * 0.55); g.quadraticCurveTo(x, y - b * 0.82, x + a * 1.0, y - b * 0.55); g.lineTo(x + a * 0.98, y - b * 0.38); g.quadraticCurveTo(x, y - b * 0.64, x - a * 0.98, y - b * 0.38); g.closePath(); fillStroke(c);
      g.beginPath(); g.moveTo(x + a * .3, y - b * .55); g.quadraticCurveTo(x + a * 1.3, y - b * .6, x + a * 1.55, y - b * .35); g.lineTo(x + a * .35, y - b * .4); g.closePath(); fillStroke(o.hatTrim ?? mix(c, INK, .25));
    } else if (o.hat === 'bandana') { // tied bandana over the scalp, knot + tails at the back
      g.beginPath(); g.moveTo(x - a * 1.04, y - b * .32); g.bezierCurveTo(x - a * 1.05, y - b * 1.38, x + a * 1.05, y - b * 1.38, x + a * 1.04, y - b * .32); g.quadraticCurveTo(x, y - b * .52, x - a * 1.04, y - b * .32); g.closePath(); fillStroke(c);
      g.save(); g.clip(); g.fillStyle = o.hatTrim ?? '#ffffff'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(x - a + (i % 5) * a * .5 + (Math.floor(i / 5) % 2) * a * .25, y - b * (.55 + Math.floor(i / 5) * .28), 3 * U, 0, 7); g.fill(); } g.restore();
      for (const r of [-.5, .3]) { g.save(); g.translate(x - a * 1.05, y - b * .45); g.rotate(r - Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.lineTo(-7 * U, 26 * U); g.lineTo(7 * U, 24 * U); g.closePath(); fillStroke(c); g.restore(); }
    }
  }
  face(g, kind, p, [hx, hy], B) {
    const u = U * B.a / 118;
    const lx = hx + 9 * u + (p.look?.[0] || 0) * 6 * u, ly = hy + 2 * u + (p.look?.[1] || 0) * 5 * u;
    const eL = lx - 15 * u, eR = lx + 15 * u, my = hy + 24 * u, mx = hx + 10 * u;
    g.fillStyle = INK; g.strokeStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round';
    const ln = (w, ...pts) => { g.lineWidth = w * u; g.beginPath(); g.moveTo(...pts[0]); for (const q of pts.slice(1)) g.lineTo(...q); g.stroke(); };
    const arc = (x, y, r, a0, a1, w) => { g.lineWidth = w * u; g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke(); };
    const dot = (x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
    const lidded = (x, k = 1) => { g.beginPath(); g.ellipse(x, ly, 7.5 * u, 6.5 * u * k, 0, 0, Math.PI); g.fill(); ln(3.8, [x - 10 * u, ly], [x + 10 * u, ly - 0.5 * u]); };
    const brow = (x, inner, outer, side) => ln(4.5, [x - side * 9 * u, ly - 19 * u + inner * u], [x + side * 8 * u, ly - 19 * u + outer * u]);
    const brows = (i, o) => { brow(eL, i, o, -1); brow(eR, i, o, 1); };
    const happyEye = (x) => arc(x, ly + 4 * u, 8 * u, Math.PI * 1.1, Math.PI * 1.9, 4);
    const closed = (x) => ln(4, [x - 8 * u, ly], [x + 8 * u, ly]);
    const blink = p.blink, mo = p.mouthOpen || 0;
    const eyes = (fn) => { if (blink) { closed(eL); closed(eR); } else { fn(eL); fn(eR); } };
    const dmouth = (w, h) => { g.beginPath(); g.moveTo(mx - w / 2, my - 2 * u); g.quadraticCurveTo(mx, my + h * 2, mx + w / 2, my - 2 * u); g.closePath(); g.fillStyle = '#4a1822'; g.fill(); g.lineWidth = 3 * u; g.stroke(); g.fillStyle = INK; };
    switch (kind) {
      case 'smug': case 'cool': eyes(x => lidded(x, 0.9)); brows(1, -2); ln(4, [mx - 6 * u, my + 1 * u], [mx + 8 * u, my - 2 * u]); break;
      case 'stern': case 'angry': eyes(x => lidded(x)); brows(5, -3); arc(mx, my + 10 * u, 9 * u, Math.PI * 1.25, Math.PI * 1.75, 4); break;
      case 'happy': eyes(happyEye); brows(-3, -3); dmouth(24 * u, 8 * u + mo * 6 * u); break;
      case 'content': eyes(happyEye); brows(-2, -2); arc(mx, my - 6 * u, 10 * u, Math.PI * 0.2, Math.PI * 0.8, 4); break;
      case 'grin': eyes(x => dot(x, ly, 4.6 * u, 6.4 * u)); brows(-3, -3); dmouth(28 * u, 9 * u); break;
      case 'smile': eyes(x => dot(x, ly, 4.6 * u, 6.4 * u)); brows(0, -1); arc(mx, my - 8 * u, 10 * u, Math.PI * 0.25, Math.PI * 0.75, 4); break;
      case 'shock': case 'awe':
        for (const x of [eL - 2 * u, eR + 2 * u]) { g.beginPath(); g.arc(x, ly - 2 * u, 11 * u, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3.2 * u; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; dot(x + 1.5 * u, ly - 1 * u, 3.4 * u, 3.4 * u); }
        brows(-8, -7); g.fillStyle = '#4a1822'; g.beginPath(); g.ellipse(mx, my + 4 * u, 7 * u, (9 + mo * 5) * u, 0, 0, 7); g.fill(); g.lineWidth = 3 * u; g.stroke(); g.fillStyle = INK; break;
      case 'scared': case 'worried':
        eyes(x => dot(x, ly, 4 * u, 6 * u)); brows(-4, 3);
        g.lineWidth = 3.4 * u; g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo(mx - 10 * u + i * 3.4 * u, my + (i % 2 ? -2 : 2) * u); g.stroke();
        if (kind === 'scared') { g.fillStyle = '#9fd4ff'; g.beginPath(); g.moveTo(hx - 56 * u, hy - 30 * u); g.quadraticCurveTo(hx - 64 * u, hy - 12 * u, hx - 56 * u, hy - 8 * u); g.quadraticCurveTo(hx - 48 * u, hy - 12 * u, hx - 56 * u, hy - 30 * u); g.fill(); g.lineWidth = 2 * u; g.stroke(); g.fillStyle = INK; }
        break;
      case 'sad': eyes(x => dot(x, ly + 2 * u, 4 * u, 5.5 * u)); brows(-5, 3); arc(mx, my + 10 * u, 9 * u, Math.PI * 1.2, Math.PI * 1.8, 4); break;
      case 'pain': ln(4, [eL - 8 * u, ly - 6 * u], [eL + 4 * u, ly], [eL - 8 * u, ly + 6 * u]); ln(4, [eR + 8 * u, ly - 6 * u], [eR - 4 * u, ly], [eR + 8 * u, ly + 6 * u]);
        g.fillStyle = '#fff'; g.fillRect(mx - 12 * u, my - 3 * u, 24 * u, 9 * u); g.lineWidth = 3 * u; g.strokeRect(mx - 12 * u, my - 3 * u, 24 * u, 9 * u); g.fillStyle = INK; for (const dx of [-4, 4]) ln(2, [mx + dx * u, my - 3 * u], [mx + dx * u, my + 6 * u]); break;
      case 'sleep': closed(eL); closed(eR); brows(-1, -1); dot(mx, my, 3.4 * u, 3.4 * u); break;
      case 'think': eyes(x => dot(x + 3 * u, ly - 3 * u, 4.6 * u, 6.4 * u)); brow(eL, 0, -1, -1); brow(eR, -4, -6, 1); ln(4, [mx - 6 * u, my], [mx + 6 * u, my]); break;
      // ---- extra expressions (2026-12-07): bigger, more exaggerated faces ----
      case 'terror': case 'scream': { // huge white eyes, tiny shaking pupils, screaming mouth
        const jx = Math.sin((p.t ?? E.now()) * 70) * 1.2 * u;
        for (const x of [eL - 3 * u, eR + 3 * u]) { g.beginPath(); g.ellipse(x, ly - 3 * u, 12 * u, 14 * u, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3.2 * u; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; dot(x + jx, ly - 3 * u, 2.4 * u, 2.4 * u); }
        brows(-10, -4); const h = kind === 'scream' ? 22 + mo * 6 : 15 + mo * 6;
        g.fillStyle = '#4a1822'; g.beginPath(); g.ellipse(mx, my + 8 * u, 11 * u, h * .5 * u + 4 * u, 0, 0, 7); g.fill(); g.lineWidth = 3 * u; g.stroke();
        g.fillStyle = '#e8606e'; g.beginPath(); g.ellipse(mx, my + (8 + h * .32) * u, 7 * u, 3 * u, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.fillRect(mx - 7 * u, my + 8 * u - (h * .5 + 3) * u, 14 * u, 3.5 * u); g.fillStyle = INK;
        for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) ln(2.4, [hx + sx * (58 + i * 5) * u, hy - (20 - i * 14) * u], [hx + sx * (68 + i * 5) * u, hy - (24 - i * 14) * u]);
        break; }
      case 'creepy': { // too-wide grin with teeth, wide unblinking eyes with pin pupils (the double in celular)
        for (const x of [eL - 2 * u, eR + 2 * u]) { g.beginPath(); g.ellipse(x, ly - 2 * u, 10 * u, 11 * u, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3.2 * u; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; dot(x + 1 * u, ly - 1 * u, 2.2 * u, 2.2 * u); }
        brows(3, -6); const w = 46 * u, h = 15 * u;
        g.beginPath(); g.moveTo(mx - w / 2, my - 6 * u); g.quadraticCurveTo(mx, my + h * 2, mx + w / 2, my - 8 * u); g.quadraticCurveTo(mx, my + h * .6, mx - w / 2, my - 6 * u); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 3.2 * u; g.stroke();
        g.lineWidth = 1.8 * u; for (let i = 1; i < 8; i++) { const x = mx - w / 2 + i * w / 8; g.beginPath(); g.moveTo(x, my - 4 * u + Math.abs(i - 4) * -.4 * u); g.lineTo(x, my + (12 - Math.abs(i - 4) * 2.2) * u); g.stroke(); }
        g.beginPath(); g.moveTo(mx - w / 2 + 2 * u, my - 1 * u); g.quadraticCurveTo(mx, my + h * 1.15, mx + w / 2 - 2 * u, my - 3 * u); g.stroke(); g.fillStyle = INK; break; }
      case 'dizzy': for (const x of [eL, eR]) { g.lineWidth = 3 * u; g.beginPath(); for (let i = 0; i < 40; i++) { const a = i * .45 + (p.t ?? E.now()) * 8, r = i * .26 * u; g.lineTo(x + Math.cos(a) * r, ly + Math.sin(a) * r); } g.stroke(); }
        brows(-2, 2); g.lineWidth = 3.4 * u; g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo(mx - 11 * u + i * 3.7 * u, my + 2 * u + Math.sin(i * 1.6) * 3 * u); g.stroke(); break;
      case 'stars': case 'love': for (const x of [eL, eR]) { g.save(); g.translate(x, ly - 2 * u); const s = 1 + .12 * Math.sin((p.t ?? E.now()) * 12); g.scale(s, s); g.beginPath();
          if (kind === 'stars') for (let i = 0; i < 10; i++) { const r = (i % 2 ? 5 : 12) * u, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
          else { g.moveTo(0, 9 * u); g.bezierCurveTo(-14 * u, -1 * u, -8 * u, -12 * u, 0, -5 * u); g.bezierCurveTo(8 * u, -12 * u, 14 * u, -1 * u, 0, 9 * u); }
          g.closePath(); g.fillStyle = kind === 'stars' ? '#ffd23f' : '#ff3d6a'; g.fill(); g.lineWidth = 2.4 * u; g.strokeStyle = INK; g.stroke(); g.restore(); }
        g.fillStyle = INK; brows(-5, -5); dmouth(30 * u, 11 * u + mo * 4 * u); break;
      case 'furious': eyes(x => { g.beginPath(); g.ellipse(x, ly + 1 * u, 8 * u, 5 * u, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3 * u; g.stroke(); g.fillStyle = INK; dot(x, ly + 1 * u, 3 * u, 3 * u); });
        brows(9, -6); g.fillStyle = '#fff'; g.beginPath(); g.rect(mx - 14 * u, my, 28 * u, 10 * u); g.fill(); g.lineWidth = 3 * u; g.stroke(); ln(2, [mx - 14 * u, my + 5 * u], [mx + 14 * u, my + 5 * u]); g.fillStyle = INK; break;
      case 'crying': eyes(x => { closed(x); }); ln(4, [eL - 9 * u, ly + 2 * u], [eL + 6 * u, ly - 2 * u]); ln(4, [eR + 9 * u, ly + 2 * u], [eR - 6 * u, ly - 2 * u]); brows(-6, 4);
        g.fillStyle = '#4a1822'; g.beginPath(); g.moveTo(mx - 13 * u, my + 10 * u); g.quadraticCurveTo(mx, my - 8 * u, mx + 13 * u, my + 10 * u); g.closePath(); g.fill(); g.lineWidth = 3 * u; g.stroke();
        g.fillStyle = 'rgba(127,208,255,.9)'; for (const x of [eL, eR]) { const fl = ((p.t ?? E.now()) * 3) % 1; g.fillRect(x - 3 * u, ly + 3 * u, 6 * u, 30 * u); g.beginPath(); g.arc(x, ly + (10 + fl * 24) * u, 4 * u, 0, 7); g.fill(); } g.fillStyle = INK; break;
      case 'evil': eyes(x => lidded(x, .7)); brows(8, -5); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(mx - 17 * u, my - 6 * u); g.quadraticCurveTo(mx, my + 14 * u, mx + 17 * u, my - 8 * u); g.quadraticCurveTo(mx, my + 2 * u, mx - 17 * u, my - 6 * u); g.fill(); g.lineWidth = 3 * u; g.stroke(); g.fillStyle = INK; break;
      case 'cheeky': eyes(x => x === eL ? happyEye(x) : dot(x, ly, 4.6 * u, 6.4 * u)); brows(-3, -1); arc(mx, my - 6 * u, 11 * u, Math.PI * .15, Math.PI * .85, 4);
        g.fillStyle = '#e8606e'; g.beginPath(); g.ellipse(mx + 3 * u, my + 6 * u, 5 * u, 7 * u, 0, 0, 7); g.fill(); g.lineWidth = 2.4 * u; g.stroke(); g.fillStyle = INK; break;
      case 'determined': eyes(x => dot(x, ly + 1 * u, 4.4 * u, 5.4 * u)); brows(6, -2); ln(4.5, [mx - 9 * u, my + 2 * u], [mx + 9 * u, my]); break;
      case 'strain': ln(4, [eL - 8 * u, ly - 5 * u], [eL + 5 * u, ly], [eL - 8 * u, ly + 5 * u]); ln(4, [eR + 8 * u, ly - 5 * u], [eR - 5 * u, ly], [eR + 8 * u, ly + 5 * u]); brows(7, -2);
        g.fillStyle = '#fff'; g.fillRect(mx - 14 * u, my - 2 * u, 28 * u, 10 * u); g.lineWidth = 3 * u; g.strokeRect(mx - 14 * u, my - 2 * u, 28 * u, 10 * u); g.fillStyle = INK; for (const dx of [-7, 0, 7]) ln(2, [mx + dx * u, my - 2 * u], [mx + dx * u, my + 8 * u]); break;
      case 'puffed': eyes(x => dot(x, ly - 1 * u, 4.6 * u, 6.8 * u)); brows(-2, 2); g.fillStyle = mul(this.o.head, [1, .8, .82]); for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(mx + sx * 16 * u, my + 2 * u, 10 * u, 9 * u, 0, 0, 7); g.fill(); } g.fillStyle = INK; dot(mx, my + 4 * u, 3 * u, 2 * u); break;
      case 'blissful': eyes(happyEye); brows(-4, -4); arc(mx, my - 8 * u, 12 * u, Math.PI * .15, Math.PI * .85, 4); g.fillStyle = 'rgba(255,110,130,.45)'; for (const x of [eL - 8 * u, eR + 8 * u]) { g.beginPath(); g.ellipse(x, ly + 13 * u, 7 * u, 4 * u, 0, 0, 7); g.fill(); } g.fillStyle = INK; break;
      case 'suspicious': eyes(x => lidded(x, .55)); brow(eL, 4, 2, -1); brow(eR, -5, -8, 1); ln(4, [mx - 8 * u, my + 1 * u], [mx + 6 * u, my + 3 * u]); break;
      case 'frozen': eyes(x => dot(x, ly, 4 * u, 5 * u)); brows(-4, 3); g.strokeStyle = '#3a7fd8'; g.lineWidth = 3.4 * u; g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(mx - 12 * u + i * 3 * u, my + 2 * u + (i % 2 ? -3 : 3) * u + Math.sin((p.t ?? E.now()) * 60 + i) * u); g.stroke(); g.strokeStyle = INK; break;
      // ---- 2026-12-08: yawn (squeezed eyes, huge tall mouth) and bored (half-shut eyes, flat mouth) ----
      case 'yawn': { ln(4, [eL - 9 * u, ly + 1 * u], [eL, ly - 3 * u], [eL + 9 * u, ly + 1 * u]); ln(4, [eR - 9 * u, ly + 1 * u], [eR, ly - 3 * u], [eR + 9 * u, ly + 1 * u]); brows(-6, -2);
        const h = (16 + mo * 14) * u; g.fillStyle = '#4a1822'; g.beginPath(); g.ellipse(mx, my + h * .45, 12 * u, h * .7, 0, 0, 7); g.fill(); g.lineWidth = 3 * u; g.stroke();
        g.fillStyle = '#e8606e'; g.beginPath(); g.ellipse(mx, my + h * .9, 8 * u, 4 * u, 0, 0, 7); g.fill(); g.fillStyle = INK;
        for (const sx of [-1, 1]) { g.fillStyle = '#9fd4ff'; g.beginPath(); g.arc(hx + sx * 12 * u + 10 * u, ly + 9 * u, 3 * u, 0, 7); g.fill(); } g.fillStyle = INK; break; }
      case 'bored': eyes(x => lidded(x, .45)); brows(2, 2); ln(4, [mx - 9 * u, my + 2 * u], [mx + 9 * u, my + 2 * u]); break;
      default: // neutral: lidded, flat smirk
        eyes(x => lidded(x)); brows(0, -1); ln(4, [mx - 6 * u, my], [mx + 6 * u, my - 1 * u]);
    }
    if ((p.talk || 0) > 0.12) { // talking: the mouth flaps open over the expression's mouth (every 2-4 f)
      g.fillStyle = mul(this.o.head, SH_HEAD); g.beginPath(); g.ellipse(mx, my + 2 * u, 15 * u, 9 * u, 0, 0, 7); g.fill();
      g.fillStyle = '#4a1822'; g.beginPath(); g.ellipse(mx, my + 3 * u, (8 + p.talk * 3) * u, (2.5 + p.talk * 7) * u, 0, 0, 7); g.fill(); g.lineWidth = 3 * u; g.strokeStyle = INK; g.stroke();
      g.fillStyle = '#e8606e'; g.beginPath(); g.ellipse(mx, my + (5 + p.talk * 4) * u, 5 * u, (1 + p.talk * 2.5) * u, 0, 0, 7); g.fill(); g.fillStyle = INK;
    }
    if (this.o.glasses || p.glasses) { g.lineWidth = 3 * u; g.strokeStyle = INK; for (const x of [eL, eR]) { g.beginPath(); g.arc(x, ly, 12 * u, 0, 7); g.stroke(); } ln(3, [eL + 12 * u, ly], [eR - 12 * u, ly]); }
    if (this.o.beard) { g.fillStyle = this.o.beard; g.beginPath(); g.moveTo(mx - 20 * u, my - 10 * u); g.quadraticCurveTo(mx, my - 16 * u, mx + 20 * u, my - 10 * u); g.quadraticCurveTo(mx + 6 * u, my - 4 * u, mx, my - 6 * u); g.quadraticCurveTo(mx - 6 * u, my - 4 * u, mx - 20 * u, my - 10 * u); g.fill(); g.lineWidth = 1.5 * u; g.stroke(); }
  }
}

// ---- cast variety: every character (and every video) gets a different haircut / hat ----
// castLooks(seed, specs) → one look per spec, all with distinct hair styles, hair colours and hats.
//   seed: the video name (string) or a number, so each video differs but re-renders stay identical.
//   spec: 'm' | 'f' | { g: 'm'|'f', age: 'kid'|'adult'|'old', hat: true|false|0..1 (chance, default .5), style, hatKind }
// Usage: const LK = castLooks('mapache', ['m', 'f', { g: 'm', age: 'old' }]); new Toon({ shirt: '#f80', ...LK[0] })
const HAIR_COLS = { adult: ['#1c120d', '#2e1c12', '#4a2c1a', '#6b4630', '#8a5a32', '#b5793f', '#d9a55a', '#e8c97a', '#a8442a', '#c8642e'], old: ['#a9a7ab', '#d8d4cc', '#efece6', '#8d8a90'] };
const HAIR_STYLES = {
  m: { adult: ['quiff', 'messy', 'short', 'spiky', 'curly', 'afro', 'buzz', 'slick', 'parted', 'side', 'wavy', 'mohawk', 'topknot', 'undercut', 'curtain'], kid: ['spiky', 'bowl', 'curly', 'quiff', 'messy', 'side', 'afro', 'mohawk', 'wavy'], old: ['bald', 'slick', 'parted', 'short', 'buzz'] },
  f: { adult: ['long', 'wavy-long', 'ponytail', 'bun', 'curly', 'afro', 'wavy', 'topknot', 'curtain'], kid: ['pigtails', 'ponytail', 'long', 'curly', 'bun', 'wavy-long'], old: ['bun', 'curly', 'short', 'wavy'] },
};
const HATS = { adult: ['cap', 'backcap', 'snapback', 'beanie', 'pompom', 'bucket', 'visor', 'bandana', 'flatcap', 'band'], kid: ['cap', 'backcap', 'pompom', 'bucket', 'snapback', 'band'], old: ['flatcap', 'fedora', 'bucket', 'beanie'] };
const HAT_COLS = ['#e8453c', '#1f7fd8', '#2a2f3a', '#f2c230', '#1fa86a', '#ff8a2a', '#7a3fd8', '#ff5fa2', '#3aa8c8', '#f4efe6', '#8a5a2a'];
const OUTFITS = { m: { adult: ['tee', 'hoodie', 'polo', 'jersey', 'sweater', 'puffer', 'overalls', 'suit', 'jumpsuit', null], kid: ['tee', 'hoodie', 'overalls', 'jersey', 'sweater', null], old: ['sweater', 'suit', 'polo', 'puffer', null] },
  f: { adult: ['dress', 'tee', 'hoodie', 'sweater', 'polo', 'puffer', 'overalls', 'jersey', null], kid: ['dress', 'tee', 'overalls', 'hoodie', null], old: ['sweater', 'dress', 'polo', null] } };
const PRINTS = ['star', 'heart', 'bolt', 'smile', 'stripe'];
const TRIMS = ['#ffffff', '#ffd23f', '#1c1519', '#ff3a4a', '#3ad1ff'];
function rng(seed) { let h = typeof seed === 'string' ? [...seed].reduce((s, ch) => Math.imul(s ^ ch.charCodeAt(0), 2654435761) >>> 0, 2166136261) : (seed >>> 0) || 1; return () => { h ^= h << 13; h >>>= 0; h ^= h >> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; }; }
export function castLooks(seed, specs) {
  const R = rng(seed), shuf = (arr) => { const x = [...arr]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  const used = { style: new Set(), col: new Set(), hat: new Set(), hcol: new Set() };
  const pick = (arr, set) => { const s = shuf(arr); const v = s.find(q => !set.has(q)) ?? s[0]; set.add(v); return v; };
  return specs.map((sp) => {
    sp = typeof sp === 'string' ? { g: sp } : sp; const g = sp.g ?? 'm', age = sp.age ?? 'adult';
    const style = sp.style ?? pick(HAIR_STYLES[g][age], used.style);
    const color = sp.color ?? pick(HAIR_COLS[age === 'old' ? 'old' : 'adult'], used.col);
    const p = sp.hat === true ? 1 : sp.hat === false ? 0 : (sp.hat ?? .5);
    const look = { hair: { color, style } };
    if (sp.hatKind || R() < p) {
      let hat = sp.hatKind ?? pick(HATS[age], used.hat);
      if (g === 'f' && (style === 'bun' || style === 'topknot') && ['cap', 'snapback', 'beanie', 'pompom', 'bucket'].includes(hat)) hat = 'visor'; // keep the bun visible
      Object.assign(look, { hat, hatColor: pick(HAT_COLS, used.hcol), hatTrim: TRIMS[Math.floor(R() * TRIMS.length)], hatStripes: R() < .35 ? TRIMS[Math.floor(R() * TRIMS.length)] : null });
    }
    if (sp.outfit !== false) { const of = sp.outfit ?? pick(OUTFITS[g][age], used.outfit ??= new Set()); if (of) { look.outfit = of;
      if (of === 'tee') { look.print = PRINTS[Math.floor(R() * PRINTS.length)]; look.printCol = ['#ffffff', '#ffd23f', '#ff3a4a', '#3ad1ff'][Math.floor(R() * 4)]; }
      if (of === 'jersey') look.number = [7, 10, 9, 23, 11, 3, 8][Math.floor(R() * 7)];
      if (of === 'overalls' || of === 'suit') look.outfitColor = ['#3a6ab8', '#2a2f3a', '#6a4a8a', '#5a6a3a', '#8a4a3a'][Math.floor(R() * 5)];
      if (of === 'jumpsuit') look.tag = sp.tag ?? false; } }
    if (R() < .22) look[['scarf', 'backpack', 'bowtie', 'necklace'][Math.floor(R() * 4)]] = HAT_COLS[Math.floor(R() * HAT_COLS.length)];
    if (g === 'f' && R() < .5) look.hair.tie = HAT_COLS[Math.floor(R() * HAT_COLS.length)];
    return look;
  });
}
