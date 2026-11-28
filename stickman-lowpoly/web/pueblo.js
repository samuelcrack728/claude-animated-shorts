// EL PUEBLO DE UN DÓLAR — shot plan. All times come from the voice's word timings,
// so swapping the voice (draft TTS ↔ ElevenLabs) only needs a new src/pueblo_words.json.
import * as E from './engine.js';
const { THREE, Stick, v3, lv, ss, sss, easeOut, easeIn, backOut, clamp, lerp, shake, rumble, ctx, W, H } = E;
const WJ = await (await fetch('/src/pueblo_words.json')).json();
const WD = WJ.words;
const norm = (x) => x.toLowerCase().replace(/[^\wáéíóúñü]/g, '');
const SEG = (k) => WD.find(w => w.seg === k).s;
const SEGE = (k) => WD.filter(w => w.seg === k).pop().e;
const T = (k, word, n = 0) => { const l = WD.filter(w => w.seg === k && norm(w.w) === norm(word)); return (l[n] || l[0]).s; };
const CUT = (k) => SEG(k) - 0.12;
const END = WJ.duration + 0.6;

const sets = {};
const basic = (c, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color: c, toneMapped: false }, o));
function canvasPlane(w, h, cw, ch, o = {}) {
  const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, fog: false, transparent: !!o.transparent, side: THREE.DoubleSide }));
  return { m, g, c, t };
}

// ================= THE TOWN =================
sets.town = new THREE.Group();
const TN = sets.town;
TN.add(E.lowGround(900, 40, '#c9a46a', 16, 5, 90));
const street = E.box(160, .1, 10, '#b58f5a'); street.position.y = .05; street.castShadow = false; TN.add(street);
const housePal = ['#c98d5a', '#b56f4a', '#d9b27a', '#9c7a5a', '#c4a070', '#a8684a'];
const houses = []; // each: {g, wins:[mesh], x, z, stamp}
function woodHouse(w, h, d, col, seed) {
  const g = new THREE.Group();
  const body = E.box(w, h, d, col); body.position.y = h / 2; g.add(body);
  const roof = E.mesh(E.facet(new THREE.CylinderGeometry(0, w * .75, 2.4, 4, 1)), E.mat(E.shade(col, -.25))); roof.rotation.y = Math.PI / 4; roof.scale.z = d / w; roof.position.y = h + 1.2; g.add(roof);
  const wins = [];
  for (const x of [-w * .28, w * .28]) for (const y of h > 5 ? [1.8, 4.4] : [1.9]) {
    const wn = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.2, .1), new THREE.MeshStandardMaterial({ color: '#2b2a30', emissive: '#ffc76a', emissiveIntensity: 0, flatShading: true }));
    wn.position.set(x, y, d / 2 + .03); g.add(wn); wins.push(wn);
    if ((seed + wins.length) % 3 === 0) { const plank = E.box(1.4, .18, .08, '#7a5a3a'); plank.position.set(x, y, d / 2 + .1); plank.rotation.z = .4; g.add(plank); }
  }
  const door = E.box(1.1, 2.1, .1, '#5a3a22'); door.position.set(0, 1.05, d / 2 + .03); g.add(door);
  const porch = E.box(w + .6, .25, 1.4, '#8a6a46'); porch.position.set(0, .12, d / 2 + .7); g.add(porch);
  return { g, wins };
}
E.srand(12);
for (const side of [-1, 1]) {
  let x = -60;
  while (x < 60) {
    const w = E.rr(5, 8), h = E.rr(3.8, 7), d = E.rr(5, 7);
    const hh = woodHouse(w, h, d, housePal[Math.floor(E.rnd() * 6)], Math.floor(E.rnd() * 9));
    const z = side < 0 ? -8 - d / 2 : 8 + d / 2;
    hh.g.position.set(x + w / 2, 0, z); if (side > 0) hh.g.rotation.y = Math.PI;
    TN.add(hh.g); houses.push(Object.assign(hh, { x: x + w / 2, z, side }));
    x += w + E.rr(2.5, 5);
  }
}
// shop with sign
const shop = woodHouse(9, 5.5, 7, '#d0a066', 3); shop.g.position.set(18, 0, -26); TN.add(shop.g);
const shopSign = E.text3d('TIENDA', { color: '#3a2412', bg: '#e8c88a', size: 170, w: 5.5 }); shopSign.position.set(18, 4.9, -22.4); TN.add(shopSign);
// old train station + train car + tracks
const station = new THREE.Group();
{ const b = E.box(14, 5, 6, '#a0543a'); b.position.y = 2.5; station.add(b);
  const r = E.mesh(E.facet(new THREE.CylinderGeometry(0, 10.5, 2.4, 4, 1)), E.mat('#5a3a2a')); r.rotation.y = Math.PI / 4; r.scale.z = .45; r.position.y = 6.2; station.add(r);
  const plat = E.box(26, .6, 4, '#9a8a74'); plat.position.set(0, .3, 5); station.add(plat);
  const s = E.text3d('ESTACIÓN', { color: '#fff2d0', bg: '#3a2418', size: 160, w: 6 }); s.position.set(0, 5.3, 3.05); station.add(s);
  const clock = new THREE.Mesh(new THREE.CircleGeometry(.7, 16), basic('#fff6e0')); clock.position.set(0, 3.8, 3.06); station.add(clock); }
station.position.set(-30, 0, -40); TN.add(station);
for (let x = -80; x < 40; x += 1.6) { const sl = E.box(.4, .15, 3, '#5a4030'); sl.position.set(x, .08, -32.5); sl.castShadow = false; TN.add(sl); }
for (const z of [-33.3, -31.7]) { const rl = E.box(120, .15, .15, '#6c6c70', { metal: .6 }); rl.position.set(-20, .2, z); TN.add(rl); }
const train = new THREE.Group();
{ const b = E.box(3, 3, 9, '#2f4f3a'); b.position.y = 2; train.add(b); const cab = E.box(3.1, 1.2, 3, '#2a2a2a'); cab.position.set(0, 4, -2.5); train.add(cab);
  const ch = E.mesh(new THREE.CylinderGeometry(.4, .5, 1.6, 8), E.mat('#222')); ch.position.set(0, 4.3, 3); train.add(ch);
  for (const z of [-3, 0, 3]) for (const x of [-1.6, 1.6]) { const w = E.mesh(new THREE.CylinderGeometry(.6, .6, .3, 10).rotateZ(Math.PI / 2), E.mat('#8a2a1a')); w.position.set(x, .6, z); train.add(w); } }
train.rotation.y = Math.PI / 2; train.position.set(-42, 0, -32.5); TN.add(train);
// plaza: fountain, bench, lamp, newspaper
const plaza = new THREE.Group();
{ const f1 = E.mesh(E.facet(new THREE.CylinderGeometry(2.2, 2.4, .8, 10)), E.mat('#a9a294')); f1.position.y = .4; plaza.add(f1);
  const f2 = E.mesh(new THREE.CylinderGeometry(.3, .4, 2, 8), E.mat('#a9a294')); f2.position.y = 1.4; plaza.add(f2);
  const water = new THREE.Mesh(new THREE.CircleGeometry(2, 10), E.mat('#5a8ab0', { rough: .2 })); water.rotation.x = -Math.PI / 2; water.position.y = .78; plaza.add(water);
  const bench = E.box(3, .2, .9, '#7a5030'); bench.position.set(4, .75, 0); plaza.add(bench);
  const bk = E.box(3, .8, .12, '#7a5030'); bk.position.set(4, 1.25, -.42); plaza.add(bk);
  for (const x of [2.7, 5.3]) { const l = E.box(.15, .75, .8, '#333'); l.position.set(x, .37, 0); plaza.add(l); } }
plaza.position.set(40, 0, 0); TN.add(plaza);
const plazaLamp = E.lamp(); plazaLamp.position.set(37, 0, -2.5); TN.add(plazaLamp);
const paper = canvasPlane(1.2, 1.6, 600, 800); paper.m.position.set(44, .9, .05); paper.m.rotation.x = -Math.PI / 2; TN.add(paper.m);
// "SE VENDE $1" sign at the entrance
const saleSign = new THREE.Group();
{ for (const x of [-1.2, 1.2]) { const p = E.box(.18, 2.6, .18, '#6a4a2a'); p.position.set(x, 1.3, 0); saleSign.add(p); }
  const s = E.text3d('SE VENDE $1', { color: '#c0261c', bg: '#f4e4c0', size: 150, w: 3.2, ch: 280 }); s.position.set(0, 2.2, .12); saleSign.add(s); }
saleSign.position.set(-66, 0, 6); saleSign.rotation.y = .5; TN.add(saleSign);
// desert dressing
const cacti = []; for (let i = 0; i < 16; i++) { const c = new THREE.Group(); const t = E.mesh(E.facet(new THREE.CylinderGeometry(.35, .4, 3, 6)), E.mat('#4f8a3a')); t.position.y = 1.5; c.add(t); const a = E.mesh(E.facet(new THREE.CylinderGeometry(.22, .22, 1.3, 6)), E.mat('#4f8a3a')); a.position.set(.6, 2, 0); c.add(a); c.position.set(-90 + i * 13 + E.rr(-3, 3), 0, E.rnd() < .5 ? -24 - E.rr(0, 30) : 24 + E.rr(0, 30)); TN.add(c); cacti.push(c); }
for (let i = 0; i < 6; i++) { const m = E.mesh(E.facet(new THREE.ConeGeometry(E.rr(25, 45), E.rr(18, 35), 5), 4, i), E.mat('#b77a4a')); m.position.set(-200 + i * 80, 0, -180 - E.rr(0, 60)); TN.add(m); }
const weed = new THREE.Group(); for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.6 - i * .1, 1), new THREE.MeshStandardMaterial({ color: '#8a6a3a', wireframe: true })); m.rotation.set(i, i * 2, 0); weed.add(m); } TN.add(weed);
const coin = new THREE.Group();
{ const cc = document.createElement('canvas'); cc.width = cc.height = 256; const g = cc.getContext('2d'); g.fillStyle = '#ffcf3a'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#c8901a'; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); g.fillStyle = '#a86a10'; g.font = '900 140px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$1', 128, 136);
  const tx = new THREE.CanvasTexture(cc); tx.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.MeshStandardMaterial({ map: tx, metalness: .5, roughness: .3, emissive: '#ffb020', emissiveIntensity: .25 });
  const edge = new THREE.MeshStandardMaterial({ color: '#e0a020', metalness: .6, roughness: .3 });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, .5, 32).rotateX(Math.PI / 2), [edge, face, face]); coin.add(m); }
TN.add(coin);
// stamp planes ("VENDIDO") that slam on buildings
function stampTex(txt) { const p = canvasPlane(6, 2.4, 600, 240); const g = p.g; g.clearRect(0, 0, 600, 240); g.strokeStyle = '#d8231a'; g.lineWidth = 18; g.strokeRect(14, 14, 572, 212); g.fillStyle = '#d8231a'; g.font = '900 140px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 300, 128); p.t.needsUpdate = true; p.m.material.transparent = true; p.m.material.depthTest = false; p.m.renderOrder = 20; return p.m; }
const stamps = [stampTex('VENDIDO'), stampTex('VENDIDO'), stampTex('VENDIDO')]; stamps.forEach(s => TN.add(s));

// ================= LUCAS' ROOM =================
sets.room = new THREE.Group();
const RM = sets.room;
{ const f = E.box(12, .2, 10, '#a57a52'); f.position.y = -.1; RM.add(f);
  const bw = E.box(12, 7, .3, '#9ab88f'); bw.position.set(0, 3.5, -4); RM.add(bw);
  const desk = E.box(3.4, .15, 1.6, '#7a4e2c'); desk.position.set(0, 1.4, -2.6); RM.add(desk);
  for (const x of [-1.5, 1.5]) { const l = E.box(.15, 1.4, 1.4, '#5a3a20'); l.position.set(x, .7, -2.6); RM.add(l); }
  const lb = E.box(1.6, .06, 1.1, '#2a2a30', { metal: .4 }); lb.position.set(0, 1.5, -2.5); RM.add(lb);
  const poster = E.box(1.4, 1.9, .05, '#e0b040'); poster.position.set(-3, 4.2, -3.82); RM.add(poster);
  const plant = E.mesh(E.facet(new THREE.IcosahedronGeometry(.5, 0), .2), E.mat('#3cb371')); plant.position.set(2.2, 1.9, -3); RM.add(plant); }
const laptop = canvasPlane(1.6, 1.0, 640, 400); laptop.m.position.set(0, 2.02, -3.05); laptop.m.rotation.x = -.18; RM.add(laptop.m);
{ const g = laptop.g; g.fillStyle = '#f4f6fa'; g.fillRect(0, 0, 640, 400); g.fillStyle = '#2f6fe0'; g.fillRect(0, 0, 640, 54); g.fillStyle = '#fff'; g.font = '800 30px Inter'; g.fillText('anuncios.com', 20, 37);
  g.fillStyle = '#c98d5a'; g.fillRect(24, 76, 250, 170); g.fillStyle = '#7a4a2a'; for (let i = 0; i < 3; i++) { g.fillRect(40 + i * 78, 150, 60, 96); g.beginPath(); g.moveTo(34 + i * 78, 152); g.lineTo(70 + i * 78, 110); g.lineTo(106 + i * 78, 152); g.fill(); }
  g.fillStyle = '#111'; g.font = '900 34px Inter'; g.fillText('SE VENDE PUEBLO', 292, 112); g.font = '700 24px Inter'; g.fillStyle = '#555'; g.fillText('Abandonado · sin habitantes', 292, 150);
  g.fillStyle = '#d8231a'; g.font = '900 96px Inter'; g.fillText('$1', 292, 240); g.fillStyle = '#3cb371'; g.fillRect(24, 290, 592, 80); g.fillStyle = '#fff'; g.font = '900 44px Inter'; g.textAlign = 'center'; g.fillText('¡COMPRAR AHORA!', 320, 345); laptop.t.needsUpdate = true; }
const roomLamp = new THREE.PointLight('#ffe0b0', 10, 14); roomLamp.position.set(0, 5, 1); RM.add(roomLamp);

// ================= CAST =================
const lucas = new Stick({ accent: '#ff7a1a', hat: 'cap' });
const photoLucas = new Stick({ accent: '#ff7a1a', hat: 'cap' }); photoLucas.draw({ face: 'smile', armR: [-150, 25], armL: [10, 10] });
const seller = new Stick({ accent: '#7a5a3a', hair: '#bbbbbb', glasses: true, tie: '#c0261c' });
function bring(set) { for (const s of [lucas, seller]) { if (s.group.parent !== set) set.add(s.group); s.sprite.scale.set(1.69, 2.53, 1); s.shadow.visible = true; } seller.group.visible = false; lucas.group.visible = true; }
function townState(t, night = 0) {
  houses.forEach((h, i) => h.wins.forEach((w, k) => { const on = night > 0 && t > T(7, 'casas') - .3 + ((i * 3 + k) % 11) * .07; w.material.emissiveIntensity = on ? 2.2 : 0; w.material.color.set(on ? '#ffd27a' : '#2b2a30'); }));
  shop.wins.forEach(w => { w.material.emissiveIntensity = night ? 2.2 : 0; w.material.color.set(night ? '#ffd27a' : '#2b2a30'); });
  plazaLamp.children[2].material.emissiveIntensity = night ? 3 : .2;
  weed.visible = false; coin.visible = false; stamps.forEach(s => s.visible = false); saleSign.visible = true;
}
function drawPaper(t) {
  const g = paper.g; g.fillStyle = '#f3efe4'; g.fillRect(0, 0, 600, 800); g.fillStyle = '#111'; g.textAlign = 'center';
  g.font = '900 52px Inter'; g.fillText('EL DIARIO DEL PUEBLO', 300, 70); g.fillRect(30, 90, 540, 6);
  g.font = '800 30px Inter'; g.fillText('SÁBADO 29 DE NOVIEMBRE DE 2026', 300, 136); g.fillRect(30, 156, 540, 3);
  if (t > T(9, 'mañana') - .05) { g.strokeStyle = '#d8231a'; g.lineWidth = 8; g.beginPath(); g.ellipse(300, 126, 270, 36, 0, 0, Math.PI * 2 * clamp((t - T(9, 'mañana')) / .4)); g.stroke(); }
  g.fillStyle = '#111'; g.font = '900 54px Inter';
  ['EL NUEVO DUEÑO', 'DEL PUEBLO', 'DESAPARECE', 'ESTA NOCHE'].forEach((s, i) => g.fillText(s, 300, 230 + i * 60));
  g.fillStyle = '#d9d2c0'; g.fillRect(60, 480, 260, 270); g.filter = 'grayscale(1)'; g.drawImage(photoLucas.c, 90, 486, 200, 300); g.filter = 'none';
  g.fillStyle = '#9a9488'; for (let i = 0; i < 9; i++) g.fillRect(340, 490 + i * 28, 200 - (i * 31) % 70, 12);
  paper.t.needsUpdate = true;
}

const ENV = {
  dust: { skyTop: '#3f7fd0', skyBot: '#f6dcae', fog: ['#efd3a4', 70, 420], hemiSky: '#ffe8c8', hemiGround: '#8a6a40', hemiI: 1.1, sunI: 2.6, sunColor: '#fff0d0', sunDir: [-.6, 1, .5] },
  sunset: { skyTop: '#4a3a8a', skyBot: '#ff9a5a', fog: ['#f09060', 60, 380], hemiSky: '#ffc8a0', hemiGround: '#5a3a30', hemiI: 1.0, sunI: 2.6, sunColor: '#ffa060', sunDir: [-.9, .3, .5] },
  night: { skyTop: '#050818', skyBot: '#1a1f45', fog: ['#11142e', 40, 280], hemiSky: '#5060a0', hemiGround: '#201a18', hemiI: .5, sunI: .45, sunColor: '#8aa0ff', sunDir: [.3, .9, .6], stars: true },
  room: { skyTop: '#223', skyBot: '#334', fog: null, hemiSky: '#ffe8d0', hemiGround: '#6a5040', hemiI: 1.0, sunI: 1.2, sunColor: '#fff2dd', sunDir: [.4, .9, .9] },
};
const shots = [];
const S = (a, b, set, env, update) => shots.push({ a, b, set, env: ENV[env], update });
const a1 = 0, a2 = CUT(1), b1 = CUT(2), c1 = CUT(3), d1 = CUT(4), e1 = CUT(5), f1 = CUT(6), g1 = CUT(7), h1 = CUT(8), i1 = CUT(9), j1 = CUT(10);

// A1 — HOOK: a golden $1 coin spins over a whole town
S(a1, a2, 'town', 'dust', (t, lt, p) => {
  townState(t); bring(TN); lucas.group.visible = false;
  coin.visible = true; const drop = easeOut(0, .5, t); coin.position.set(0, lerp(40, 14, drop), 0); coin.rotation.y = t * 5 + (1 - drop) * 6; coin.scale.setScalar(1.2);
  const pe = sss(0, 1, p);
  E.cam(lv([0, 26, 46], [0, 18, 32], pe), v3(0, lerp(12, 13, pe), 0), 50, shake(t, .5, 2, .4));
  E.aimSun(v3(0, 0, 0), 80);
});
// A2 — Lucas pays ONE dollar for the town: SOLD
S(a2, b1, 'town', 'dust', (t, lt, p) => {
  townState(t); bring(TN);
  const pay = T(1, 'dólar');
  lucas.set(-64.2, 0, 9, 0); seller.group.visible = true; seller.set(-62.4, 0, 9, 0);
  const bill = (g, J) => { if (t > pay + .25) return; const [x, y] = J.aR[2]; g.fillStyle = '#7fc97a'; g.strokeStyle = '#1d5a1a'; g.lineWidth = 6; g.fillRect(x - 10, y - 26, 70, 36); g.strokeRect(x - 10, y - 26, 70, 36); g.fillStyle = '#1d5a1a'; g.font = '900 26px Inter'; g.fillText('$1', x + 6, y + 2); };
  lucas.draw({ face: t > pay ? 'happy' : 'smile', armR: [-90 + 20 * Math.sin(t * 3), -10], armL: [10, 10], extra: bill, blink: E.blinkAt(t) });
  seller.draw({ face: t > pay ? 'happy' : 'neutral', facing: -1, armL: t > pay ? [150, 20] : [10, 10], armR: [-10, -10], blink: E.blinkAt(t, 2) });
  saleSign.visible = true;
  E.cam(v3(-63.3, 1.8, 19 - lt * .5), v3(-63.3, 1.5, 8), 40, 0);
  E.aimSun(v3(-63, 0, 9), 20);
});
// B — the ad on his laptop
S(b1, c1, 'room', 'room', (t, lt, p) => {
  bring(RM);
  lucas.set(0, 0, -1.2, 0);
  const pop = t > T(2, 'abandonada') - .6;
  lucas.draw({ face: pop ? 'shock' : 'neutral', facing: 1, look: [0, -1], armL: [60, -60], armR: [-60, 60], mouthOpen: .6, blink: !pop && E.blinkAt(t) });
  const pe = sss(0, 1, p);
  E.cam(lv([2.6, 2.6, 3.2], [.15, 2.15, -1.4], pe), lv([0, 1.9, -2.2], [0, 2.02, -3.05], pe), lerp(44, 40, pe), 0);
});
// C — nobody wanted it: decades without people
S(c1, d1, 'town', 'dust', (t, lt, p) => {
  townState(t); bring(TN); lucas.group.visible = false;
  weed.visible = true; weed.position.set(-30 + lt * 6, .7 + Math.abs(Math.sin(lt * 6)) * .5, 1.5); weed.rotation.z = -lt * 9;
  E.cam(v3(-22 + lt * 2.2, 1.6, 4.5), v3(-14 + lt * 2.2, 2.6, -4), 50, 3);
  E.aimSun(v3(-18, 0, 0), 30);
});
// D — the deal of his life: money rain
S(d1, e1, 'town', 'dust', (t, lt, p) => {
  townState(t); bring(TN);
  const j = Math.abs(Math.sin(lt * 4.5));
  lucas.set(-56, .0 + j * .7, 3, 0);
  lucas.draw(Object.assign({}, E.POSES.cheer, { face: 'happy', glasses: true, legL: [20 + j * 25, -j * 40], legR: [-20 - j * 25, j * 40] }));
  E.cam(v3(-55.6, 1.5, 9.5 - lt * .3), v3(-56, 2.2, 3), 42, 0);
  E.aimSun(v3(-56, 0, 3), 20);
});
// E — he bought the houses, the shops and even the old train station (SOLD stamps)
S(e1, f1, 'town', 'dust', (t, lt, p) => {
  townState(t); bring(TN); lucas.group.visible = false;
  const tC = T(5, 'casas'), tT = T(5, 'tiendas'), tE = T(5, 'estación');
  const slam = (s, t0, pos) => { s.visible = t > t0 - .05; s.position.copy(pos); s.scale.setScalar(.62 * (t > t0 ? lerp(2.2, 1, easeOut(t0, t0 + .18, t)) : 2.2)); s.lookAt(E.camera.position); s.rotation.z = -.12; };
  let camP, camL;
  if (t < tT - .1) { const h = houses[2]; camP = v3(h.x + 1, 3, h.z + 16); camL = v3(h.x, 3, h.z); slam(stamps[0], tC, v3(h.x, 3.6, h.z + 4)); }
  else if (t < tE - .35) { camP = v3(19, 3.2, -10); camL = v3(18, 3.4, -26); slam(stamps[1], tT, v3(18, 3, -21.5)); }
  else { const pe = sss(0, 1, clamp((t - tE + .35) / 1.4)); camP = lv([-14, 4, -14], [-18, 6, -10], pe); camL = v3(-32, 3, -36); slam(stamps[2], tE + .25, v3(-30, 3.6, -34)); }
  E.cam(camP, camL, 46, -3);
  E.aimSun(camL, 40);
});
// F — he arrives with his suitcase... something impossible
S(f1, g1, 'town', 'sunset', (t, lt, p) => {
  townState(t); bring(TN); saleSign.visible = false;
  const stopT = T(6, 'encontró');
  const x = t < stopT ? -70 + lt * 3.2 : -70 + (stopT - f1) * 3.2;
  lucas.set(x, 0, 2.5, 0);
  const suit = (g, J) => { const [hx, hy] = J.aL[2]; g.fillStyle = '#8a3a1a'; g.strokeStyle = '#111'; g.lineWidth = 7; g.fillRect(hx - 40, hy + 6, 80, 60); g.strokeRect(hx - 40, hy + 6, 80, 60); };
  if (t < stopT) lucas.draw(Object.assign(E.walkPose(lt, 1.4), { face: 'happy', armL: [5, 0], extra: suit, blink: E.blinkAt(t) }));
  else lucas.draw({ face: 'shock', mouthOpen: .8, armL: [5, 0], armR: [-150, -20], extra: suit, squash: shake(t, stopT, .06, .3) });
  const punch = ss(stopT, stopT + .2, t);
  E.cam(v3(x + 1.3, 1.7, 2.5 + lerp(8, 4.5, punch)), v3(x + .1, 1.5, 2.5), lerp(42, 36, punch), shake(t, stopT, 3, .4));
  E.aimSun(v3(x, 0, 2.5), 20);
});
// G — every house has its lights on
S(g1, h1, 'town', 'night', (t, lt, p) => {
  townState(t, 1); bring(TN);
  lucas.set(-50, 0, 1.5, 0); lucas.draw({ face: 'scared', look: [Math.sin(t * 3), -.3], armL: [40, 120], armR: [-40, -120] });
  const pe = sss(0, 1, p);
  E.cam(lv([-50.5, 1.4, 7], [-46, 6.5, 4], pe), lv([-50, 1.6, 0], [-34, 2.5, -9], pe), lerp(40, 55, pe), 0);
  E.aimSun(v3(-40, 0, 0), 60);
});
// H — a fresh newspaper in the square
S(h1, i1, 'town', 'night', (t, lt, p) => {
  townState(t, 1); bring(TN); drawPaper(t);
  paper.m.position.set(44, .9 + Math.sin(t * 9) * .01, .05); paper.m.rotation.set(-Math.PI / 2, 0, Math.sin(t * 3) * .05);
  lucas.set(42.2, 0, 1.6, 0); lucas.draw({ face: 'worried', look: [.8, .8], armL: [10, 10], armR: [-40, -40], blink: E.blinkAt(t) });
  const pe = sss(0, 1, p);
  E.cam(lv([39, 2.4, 7], [43.4, 2.6, 2.4], pe), lv([42, 1.3, 0], [44, .9, .05], pe), 44, 0);
  E.aimSun(v3(42, 0, 0), 20);
});
// I — the date is TOMORROW
S(i1, j1, 'town', 'night', (t, lt, p) => {
  townState(t, 1); bring(TN); lucas.group.visible = false; drawPaper(t);
  paper.m.position.set(44, 1.6, 2); paper.m.rotation.set(-.35, 0, 0);
  E.cam(v3(44, 2.9, 6.6 - lt * .25), v3(44, 1.85, 1.8), 30, shake(t, T(9, 'mañana'), 1.5, .4));
});
// J — the headline: "the new owner disappears tonight" → lights out
S(j1, END, 'town', 'night', (t, lt, p) => {
  const out = T(11, 'noche') + .55;
  townState(t, t < out ? 1 : 0); bring(TN); drawPaper(t);
  const fall = easeIn(T(11, 'desaparece'), T(11, 'desaparece') + .5, t); paper.m.position.set(44, 1.6 - fall * 1.5, 2 + fall * .4); paper.m.rotation.set(-.35 - fall * 1.2, 0, fall * .3);
  lucas.set(44, 0, -.2, 0); lucas.draw({ face: t > T(11, 'desaparece') ? 'scared' : 'worried', look: [0, -1], armL: [70, 60], armR: [-70, -60], headTilt: t > out ? 0 : Math.sin(t * 25) * 1.5, blink: t > out + .6 && Math.floor(t * 3) % 3 === 0 });
  const pe = sss(0, 1, ss(j1, T(11, 'pueblo'), t)), pf = sss(0, 1, ss(T(11, 'desaparece'), out, t));
  const pos = lv([44, 2.8, 6.2], [44, 2.5, 5.0], pe).lerp(v3(44, 2.4, 8.5), pf);
  const look = lv([44, 1.85, 1.75], [44, 1.8, 1.8], pe).lerp(v3(44, 1.7, -.2), pf);
  E.cam(pos, look, lerp(40, 32, pe), rumble(t, pf * .8));
  E.aimSun(v3(44, 0, 0), 15);
});

const video = {
  duration: END, sets, shots, words: WD.filter(w => w.seg !== 0), subY: 1380,
  overlay(t, shot) {
    if (t < a2) { // title
      const o = 1 - ss(a2 - .25, a2, t);
      E.bigText('EL PUEBLO', W / 2, 330, 150, { scale: backOut(0, .25, t), alpha: o });
      E.bigText('DE UN DÓLAR', W / 2, 500, 140, { scale: backOut(.35, .6, t), alpha: o, color: '#ffcf3a', rot: -.04 });
      E.flash(.8 - t * 4);
    }
    if (shot.a === a2) { const tp = T(1, 'dólar'); if (t > tp) { E.bigText('¡VENDIDO!', W / 2, 560, 150, { scale: backOut(tp, tp + .2, t), color: '#d8231a', rot: -.1 }); E.flash(.5 - (t - tp) * 3); } E.bigText('$1', W / 2 + 250, 340, 120, { color: '#7fc97a', alpha: ss(a2, a2 + .3, t), scale: 1 + .05 * Math.sin(t * 8) }); }
    if (shot.a === b1 && t > T(2, 'abandonada') - .6) E.bigText('¡¿$1?!', W / 2, 520, 160, { scale: backOut(T(2, 'abandonada') - .6, T(2, 'abandonada') - .4, t), color: '#ffcf3a', rot: .06 });
    if (shot.a === c1) { const a = ss(T(3, 'décadas') - .1, T(3, 'décadas') + .2, t); ctx.globalAlpha = a; E.bigText('0 HABITANTES', W / 2, 560, 96, { color: '#fff' }); ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(140,100,40,.12)'; ctx.fillRect(0, 0, W, H); }
    if (shot.a === d1) { E.srand(9); for (let i = 0; i < 40; i++) { const x = E.rr(0, W) + Math.sin(t * 2 + i) * 50, y = (E.rr(-H, 0) + (t - d1) * E.rr(500, 900)) % H; ctx.save(); ctx.translate(x, y < 0 ? y + H : y); ctx.rotate(t * 2 + i); ctx.fillStyle = '#7fc97a'; ctx.strokeStyle = '#1d5a1a'; ctx.lineWidth = 4; ctx.fillRect(-45, -22, 90, 44); ctx.strokeRect(-45, -22, 90, 44); ctx.fillStyle = '#1d5a1a'; ctx.font = '900 26px Inter'; ctx.textAlign = 'center'; ctx.fillText('$', 0, 10); ctx.restore(); } if (t > T(4, 'negocio')) E.bigText('¡NEGOCIAZO!', W / 2, 520, 120, { scale: backOut(T(4, 'negocio'), T(4, 'negocio') + .2, t), color: '#ffcf3a', rot: -.05 }); }
    if (shot.a === e1) { for (const k of ['casas', 'tiendas', 'estación']) { const tk = T(5, k) + (k === 'estación' ? .25 : 0); if (t > tk && t < tk + .12) E.flash(.4, '255,60,40'); } }
    if (shot.a === f1 && t > T(6, 'encontró')) E.bigText('¡¿EH?!', W / 2, 560, 140, { scale: backOut(T(6, 'encontró'), T(6, 'encontró') + .2, t), color: '#ffcf3a' });
    if (shot.a === g1) { const tl = T(7, 'casas') - .3; if (t > tl && t < tl + .1) E.flash(.35, '255,210,120'); }
    if (shot.a === i1) { const tm = T(9, 'mañana'); if (t > tm) E.bigText('¡MAÑANA!', W / 2, 1120, 110, { scale: backOut(tm, tm + .2, t), color: '#ff3f3f', rot: -.06 }); }
    if (shot.a === j1) {
      const out = T(11, 'noche') + .55;
      if (t > out) { ctx.fillStyle = `rgba(0,0,0,${clamp((t - out) * 6) * .93})`; ctx.fillRect(0, 0, W, H); if (t > out + .5) { // just his eyes in the dark
          const blink = Math.floor(t * 3) % 4 === 0; ctx.fillStyle = '#fff'; for (const dx of [-55, 55]) { ctx.beginPath(); ctx.ellipse(W / 2 + dx, 860, 34, blink ? 4 : 44, 0, 0, 7); ctx.fill(); } ctx.fillStyle = '#000'; for (const dx of [-55, 55]) { ctx.beginPath(); ctx.arc(W / 2 + dx + 8, 868, 14, 0, 7); ctx.fill(); } } }
      if (t > out - .1 && t < out + .1) E.glitch(t, .9);
    }
    E.vignette(shot.env === ENV.night ? .5 : .3);
    if (t > END - .4) E.flash((t - (END - .4)) / .4, '0,0,0');
  },
};
E.run(video);
