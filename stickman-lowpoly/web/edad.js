// ¿QUÉ PASARÍA SI TODOS LOS HUMANOS DEJARAN DE ENVEJECER?
import * as E from './engine.js';
import * as K from './kit.js';
const { THREE, Stick, v3, lv, ss, sss, easeOut, easeIn, backOut, clamp, lerp, shake, rumble, ctx, W, H } = E;
const { WD, T, CUT, END } = await K.timing('edad');
const sets = {};

// ---- city / park ----
const ST = K.makeStreet({ seed: 11 });
sets.city = ST.G; const C = ST.G;
const bench = new THREE.Group(); { const s = E.box(3, .2, .9, '#8a5a32'); s.position.y = .75; bench.add(s); const bk = E.box(3, .9, .12, '#8a5a32'); bk.position.set(0, 1.3, -.4); bench.add(bk); } bench.position.set(4, .3, -5.6); C.add(bench);
const rocket = new THREE.Group(); { const b = E.mesh(E.facet(new THREE.CylinderGeometry(1, 1.2, 9, 10)), E.mat('#f4f4f4')); b.position.y = 4.5; rocket.add(b); const n = E.mesh(new THREE.ConeGeometry(1, 2.6, 10), E.mat('#e2263d')); n.position.y = 10.3; rocket.add(n); for (let i = 0; i < 3; i++) { const f = E.box(.2, 2.4, 1.6, '#e2263d'); const a = i / 3 * Math.PI * 2; f.position.set(Math.cos(a) * 1.2, 1.2, Math.sin(a) * 1.2); f.rotation.y = -a; rocket.add(f); } const fl = E.mesh(new THREE.ConeGeometry(.9, 3, 8), K.basic('#ffb020')); fl.rotation.x = Math.PI; fl.position.y = -1.4; rocket.add(fl); rocket.userData.flame = fl; }
rocket.position.set(30, 0, -42); C.add(rocket);
const banana = new THREE.Group(); { const p = E.mesh(E.facet(new THREE.TorusGeometry(.25, .08, 5, 8, Math.PI)), E.mat('#ffd23f')); p.rotation.x = -Math.PI / 2; banana.add(p); } banana.position.set(-24, .35, 4); C.add(banana);
const extraTowers = []; ST.blds.forEach(b => { const top = E.building(b.w * .9, b.h * 1.6, b.d * .9, { color: '#e8d0b0', seed: Math.floor(b.x) + 200 }); top.position.set(b.x, b.h + .3, -9 - b.d / 2); top.visible = false; C.add(top); extraTowers.push(top); });
// ---- bedroom with a mirror ----
const RM = K.makeRoom({ wall: '#f0d8a8', wall2: '#f4e2c0', blanket: '#3cb371', poster: '#2f7de1' });
sets.room = RM.G;
const mirror = K.canvasPlane(1.4, 2.4, 280, 480); mirror.m.position.set(5.2, 2.2, -3.82); RM.G.add(mirror.m);
const mframe = E.box(1.6, 2.6, .08, '#d4af37'); mframe.position.set(5.2, 2.2, -3.88); RM.G.add(mframe);
const cake = new THREE.Group(); { const c = E.mesh(new THREE.CylinderGeometry(.6, .6, .5, 14), E.mat('#ff8ab0')); c.position.y = .25; cake.add(c); const c2 = E.mesh(new THREE.CylinderGeometry(.62, .62, .08, 14), E.mat('#ffffff')); c2.position.y = .5; cake.add(c2); for (let i = 0; i < 5; i++) { const cd = E.box(.06, .3, .06, '#2f7de1'); const a = i / 5 * Math.PI * 2; cd.position.set(Math.cos(a) * .35, .68, Math.sin(a) * .35); cake.add(cd); const fl = new THREE.Mesh(new THREE.SphereGeometry(.05, 5, 4), K.basic('#ffb020')); fl.position.set(Math.cos(a) * .35, .87, Math.sin(a) * .35); cake.add(fl); } }
cake.position.set(-3, 1.48, -3); RM.G.add(cake);
const books = new THREE.Group(); for (let i = 0; i < 40; i++) { const b = E.box(1.1, .22, .8, ['#e2483d', '#2f7de1', '#f2b632', '#3cb371', '#8e5bd6'][i % 5]); b.position.set(Math.sin(i) * .06, .11 + i * .22, 0); b.rotation.y = Math.sin(i * 3) * .2; books.add(b); } books.position.set(0, 0, -1); RM.G.add(books);
// ---- government meeting ----
sets.gov = new THREE.Group(); const G = sets.gov;
{ const f = E.box(30, .2, 30, '#7a5a3a'); f.position.y = -.1; G.add(f); const bw = E.box(30, 10, .3, '#e8e0d0'); bw.position.set(0, 5, -8); G.add(bw);
  const tbl = E.mesh(new THREE.CylinderGeometry(3.2, 3.2, .2, 20), E.mat('#5a3a20')); tbl.position.y = 1.2; G.add(tbl); const leg = E.mesh(new THREE.CylinderGeometry(.4, .6, 1.2, 8), E.mat('#3a2410')); leg.position.y = .6; G.add(leg);
  const sign = E.text3d('CUMBRE MUNDIAL', { color: '#fff', bg: '#2f4f8a', size: 130, w: 8 }); sign.position.set(0, 7, -7.8); G.add(sign);
  for (let i = 0; i < 6; i++) { const fl = E.box(1, .7, .05, ['#e2263d', '#2f7de1', '#f2b632', '#3cb371', '#ffffff', '#8e5bd6'][i]); fl.position.set(-7.5 + i * 3, 4.5, -7.8); G.add(fl); }
  const papers = []; for (let i = 0; i < 8; i++) { const pp = E.box(.5, .02, .7, '#ffffff'); const a = i / 8 * Math.PI * 2; pp.position.set(Math.cos(a) * 2.4, 1.32, Math.sin(a) * 2.4); pp.rotation.y = a; G.add(pp); }
  const pl = new THREE.PointLight('#fff2dd', 40, 30); pl.position.set(0, 8, 4); G.add(pl); }

// ---- cast ----
const lucas = new Stick({ accent: '#2fd3ff', hat: 'cap' });
const crowdCols = ['#e2483d', '#f2b632', '#3cb371', '#8e5bd6', '#ff8a3a', '#2f7de1', '#ff3fa4', '#a0a0a0'];
const crowd = crowdCols.map((c, i) => new Stick({ accent: c, hair: i % 2 ? '#3b2a1a' : null, glasses: i % 3 === 0, h: 1.6 + (i % 3) * .12, tie: i < 5 ? null : '#111' }));
const leaders = [0, 1, 2, 3, 4].map(i => new Stick({ accent: '#222', tie: ['#e2263d', '#2f7de1', '#f2b632', '#3cb371', '#8e5bd6'][i], hair: i % 2 ? '#bbb' : '#333', glasses: i % 2 === 0 }));
function bring(set) { for (const s of [lucas, ...crowd, ...leaders]) { if (s.group.parent !== set) set.add(s.group); s.group.visible = false; s.shadow.visible = true; } lucas.group.visible = true; }
function person(s, x, z, pose, f = 1, y = .3) { s.group.visible = true; s.set(x, y, z, y); s.draw(Object.assign({ facing: f }, pose)); }
function cityState(t, o = {}) { ST.blds.forEach(b => b.b.visible = !(o.rocket && Math.abs(b.x - 30) < 14)); rocket.visible = !!o.rocket; banana.visible = !!o.banana; extraTowers.forEach(e => e.visible = !!o.towers); }
function roomState(o = {}) { cake.visible = !!o.cake; books.visible = !!o.books; books.children.forEach((b, i) => b.visible = i < (o.nBooks ?? 40)); }
const shots = []; const S = (a, b, set, env, update) => shots.push({ a, b, set, env: K.ENV[env], update });
const [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(CUT);

// A — HOOK: a crowd where nobody gets old
S(0, c1, 'city', 'day', (t, lt, p) => {
  cityState(t); bring(C); lucas.group.visible = false;
  crowd.forEach((s, i) => person(s, -5.5 + i * 1.55, 3 + (i % 2) * 1.2, Object.assign(E.walkPose(t + i * .3, 1.4), { face: 'smile', blink: E.blinkAt(t, i) }), i % 2 ? 1 : -1));
  E.cam(v3(0, 3, 16 - p * 3), v3(0, 1.6, 3), 44, -3); E.aimSun(v3(0, 0, 3), 30);
});
// B — you wake up: nobody ages anymore (mirror)
S(c1, c2, 'room', 'indoor', (t, lt, p) => {
  roomState(); bring(RM.G);
  lucas.set(4.6, 0, -1.6, 0); lucas.draw({ face: t > T(1, 'envejecer') - .2 ? 'awe' : 'neutral', facing: 1, look: [1, -.2], armR: [-40, -120], blink: E.blinkAt(t) });
  const g = mirror.g; g.fillStyle = '#cfe6f0'; g.fillRect(0, 0, 280, 480); g.drawImage(lucas.c, 0, 60, 280, 420); mirror.t.needsUpdate = true;
  E.cam(v3(3.4, 2.2, 3.4 - lt * .2), v3(4.9, 1.9, -2.6), 44, 0);
});
// C — Lucas can live forever at the same age (birthday: 25 again)
S(c2, c3, 'room', 'indoor', (t, lt, p) => {
  roomState({ cake: true }); bring(RM.G);
  lucas.set(-1.6, 0, -1.8, 0); lucas.draw(Object.assign({}, E.POSES.cheer, { facing: -1 }));
  E.cam(v3(-2.2, 2.4, 3.4 - lt * .3), v3(-2.4, 1.8, -2.4), 44, 0);
});
// D — at first everything seems perfect
S(c3, c4, 'city', 'day', (t, lt, p) => {
  cityState(t); bring(C);
  lucas.set(0, .3, 3.5, .3); lucas.draw(Object.assign({}, E.POSES.cheer, { glasses: true }));
  crowd.slice(0, 4).forEach((s, i) => person(s, [-2.4, 2.4, -1.4, 1.5][i], [2.6, 2.8, 5.2, 5.4][i], Object.assign({}, E.POSES.wave), i % 2 ? -1 : 1, .3 + Math.abs(Math.sin(t * 6 + i)) * .3));
  E.cam(v3(0, 2, 12 - lt * .3), v3(0, 1.7, 3.5), 46, 0); E.aimSun(v3(0, 0, 3), 25);
});
// E — centuries of learning; humanity can achieve almost anything
S(c4, T(4, 'humanidad') - .2, 'room', 'indoor', (t, lt, p) => {
  const n = Math.floor(lerp(2, 40, ss(T(4, 'siglos') - .3, T(4, 'aprendiendo') + .4, t)));
  roomState({ books: true, nBooks: n }); bring(RM.G);
  lucas.set(1.6, 0, -1, 0); lucas.draw({ face: 'awe', look: [-1, -1], armR: [-150, 20], glasses: true });
  E.cam(v3(1.0, lerp(2.2, 3.4, sss(0, 1, p)), lerp(6.5, 9, sss(0, 1, p))), v3(.6, lerp(1.6, 3.4, sss(0, 1, p)), -1), 50, 0);
});
S(T(4, 'humanidad') - .2, c5, 'city', 'day', (t, lt, p) => {
  cityState(t, { rocket: true }); bring(C); lucas.group.visible = false;
  const up = easeIn(T(4, 'cosa') - .8, c5 + .2, t); rocket.position.y = up * 60; rocket.userData.flame.scale.setScalar(1 + Math.sin(t * 40) * .2);
  E.cam(v3(26, 3, 12), v3(30, 9 + up * 32, -42), 52, shake(t, T(4, 'cosa') - .8, 1, .6) + rumble(t, .6));
  E.aimSun(v3(30, 0, -42), 50);
});
// F — but 100 years go by
S(c5, c6, 'city', 'sunset', (t, lt, p) => {
  cityState(t); bring(C);
  lucas.set(4, .55, -5.6, .3); lucas.draw(Object.assign({}, E.POSES.sit, { face: 'cool', armL: [40, -110], armR: [-40, 110] }));
  E.cam(v3(4.2, 2.2, 3.2), v3(4, 1.6, -5.6), 44, 0); E.aimSun(v3(4, 0, -5), 20);
});
// G — population grows non-stop, cities run out of space
S(c6, c7, 'city', 'day', (t, lt, p) => {
  const pack = ss(c6, T(6, 'espacio'), t);
  cityState(t, { towers: t > T(6, 'ciudades') - .2 }); bring(C);
  lucas.set(0, .3, 4, .3); lucas.draw({ face: 'scared', armL: [60, 120], armR: [-60, -120] });
  const n = Math.floor(lerp(3, crowd.length, pack));
  crowd.forEach((s, i) => { if (i >= n) return; const a = i / crowd.length * Math.PI * 2; const r = lerp(4, 1.3, pack); person(s, Math.cos(a) * r, 4 + Math.sin(a) * r * .6, { face: 'worried', look: [-Math.cos(a), 0] }, Math.cos(a) > 0 ? -1 : 1); });
  const pe = sss(0, 1, ss(T(6, 'ciudades') - .2, T(6, 'espacio'), t));
  E.cam(lv([0, 2.2, 11], [0, 30, 40], pe), lv([0, 1.6, 4], [0, 18, -20], pe), lerp(44, 56, pe), 0); E.aimSun(v3(0, 0, 0), lerp(20, 90, pe));
});
// H — governments try to find a solution
S(c7, c8, 'gov', 'indoor', (t, lt, p) => {
  bring(G); lucas.group.visible = false;
  leaders.forEach((s, i) => { const a = -Math.PI / 2 + (i - 2) * .55; person(s, Math.cos(a) * 3.3, Math.sin(a) * -3.3 + 0, i % 2 ? { face: 'angry', armR: [-100, -20 + Math.sin(t * 8 + i) * 20], look: [-Math.cos(a), 0] } : { face: 'worried', armR: [-30, -140], look: [-Math.cos(a), 0] }, Math.cos(a) > 0 ? -1 : 1, 0); });
  E.cam(v3(Math.sin(lt * .4) * 2, 4.2, 10 - lt * .4), v3(0, 1.8, 0), 46, 0);
});
// I — then Lucas discovers something that changes everything
S(c8, c9, 'room', 'indoor', (t, lt, p) => {
  roomState(); bring(RM.G);
  const idea = t > T(8, 'cambia') - .3;
  lucas.set(0, 0, 0, 0); lucas.draw({ face: idea ? 'shock' : 'worried', armR: idea ? [-160, 0] : [-30, -140], armL: [10, 10], look: [0, -.5], mouthOpen: .6 });
  E.cam(v3(.3, 2.1, lerp(5.5, 4, sss(0, 1, p))), v3(0, 1.8, 0), 42, shake(t, T(8, 'cambia') - .3, 1.5, .4));
});
// J — people can still die from accidents and illness (cartoon: banana peel, flu)
S(c9, c10, 'city', 'day', (t, lt, p) => {
  cityState(t, { banana: t < T(9, 'enfermedades') - .3 }); bring(C);
  const slip = T(9, 'accidentes') - .15;
  if (t < T(9, 'enfermedades') - .3) {
    const k = clamp((t - slip) / .5);
    const x = t < slip ? -27 + (t - c9) * 1.6 : -24 + k * .8;
    lucas.set(x, .3 + Math.sin(k * Math.PI) * 1.1, 4, .3);
    lucas.draw(t < slip ? Object.assign(E.walkPose(t, 1.5), { face: 'cool', glasses: true }) : { face: 'pain', rot: -k * 95, armL: [150, 30], armR: [-150, -30], legL: [60, 0], legR: [-20, 0], mouthOpen: 1 });
    E.cam(v3(-24.5, 1.4, 10), v3(-24.6, 1.2, 4), 42, shake(t, slip + .5, 1.5, .4));
  } else {
    const flu = (g, J) => { const [x, y] = J.aR[2]; g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 5; g.beginPath(); g.arc(x, y - 20, 22, 0, 7); g.fill(); g.stroke(); const [hx, hy] = J.head; g.fillStyle = 'rgba(120,200,90,.55)'; g.beginPath(); g.ellipse(hx, hy, 58, 54, 0, 0, 7); g.fill(); };
    lucas.set(-24, .3, 4, .3); lucas.draw({ face: 'sad', armR: [-30, -150], extra: flu, headTilt: 12 });
    E.cam(v3(-24.2, 1.9, 8.5), v3(-24, 1.6, 4), 40, 0);
  }
  E.aimSun(v3(-24, 0, 4), 20);
});
// K — humanity didn't get eternal life... only stopped ageing
S(c10, END, 'city', 'sunset', (t, lt, p) => {
  cityState(t); bring(C);
  lucas.set(4, .55, -5.6, .3); lucas.draw(Object.assign({}, E.POSES.sit, { face: 'worried', look: [0, -.5], armL: [30, 50], armR: [-30, -50], blink: E.blinkAt(t) }));
  const pe = sss(0, 1, p);
  E.cam(lv([4.2, 1.9, -1], [4.2, 6, 14], pe), lv([4, 1.7, -5.6], [4, 3, -10], pe), lerp(40, 50, pe), 0); E.aimSun(v3(0, 0, -5), lerp(20, 60, pe));
});

function hourglass(x, y, s, flow, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#8a5a32'; ctx.fillRect(-90, -150, 180, 20); ctx.fillRect(-90, 130, 180, 20);
  ctx.beginPath(); ctx.moveTo(-70, -130); ctx.lineTo(70, -130); ctx.lineTo(8, 0); ctx.lineTo(70, 130); ctx.lineTo(-70, 130); ctx.lineTo(-8, 0); ctx.closePath(); ctx.fillStyle = 'rgba(200,235,255,.8)'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#111'; ctx.stroke();
  ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(-50, -110); ctx.lineTo(50, -110); ctx.lineTo(6, -10); ctx.lineTo(-6, -10); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-60, 125); ctx.lineTo(60, 125); ctx.lineTo(0, 80); ctx.closePath(); ctx.fill();
  if (flow) { ctx.fillRect(-3, -10, 6, 95); }
  ctx.restore();
}
const video = {
  duration: END, sets, shots, words: WD.filter(w => w.seg !== 0), subY: 1380,
  overlay(t, shot) {
    if (t < c1) { K.questionTitle(t, ['¿Y SI LOS HUMANOS', 'DEJARAN DE', 'ENVEJECER?'], c1, ['#fff', '#2fd3ff', '#2fd3ff']); hourglass(W / 2, 1000, 1.1, false, 1 - ss(c1 - .3, c1, t)); }
    if (shot.a === c1 && t > T(1, 'envejecer') - .2) { hourglass(W / 2 + 280, 470, .8, false, backOut(T(1, 'envejecer') - .2, T(1, 'envejecer'), t)); }
    if (shot.a === c2) { const yrs = ['2026', '2027', '2028', '2029', '2030', '2031']; const i = Math.min(yrs.length - 1, Math.floor((t - c2) * 1.6)); E.bigText(`AÑO ${yrs[i]}`, W / 2, 330, 90, { color: '#fff' }); E.bigText('EDAD: 25', W / 2, 460, 120, { color: '#ffd23f', scale: 1 + .05 * Math.sin(t * 10) }); }
    if (shot.a === c3) { E.srand(5); for (let i = 0; i < 50; i++) { const x = E.rr(0, W) + Math.sin(t * 2 + i) * 40, y = (E.rr(-H, 0) + (t - c3) * E.rr(300, 600)) % H; ctx.save(); ctx.translate(x, y < 0 ? y + H : y); ctx.rotate(t * 3 + i); ctx.fillStyle = ['#ff3fa4', '#2ff3ff', '#ffe03a', '#5dff7a'][i % 4]; ctx.fillRect(-12, -6, 24, 12); ctx.restore(); } }
    if (shot.a === c4) { const tk = T(4, 'siglos'); if (t > tk) E.bigText(`${Math.floor(lerp(1, 300, ss(tk, tk + 2, t)))} AÑOS ESTUDIANDO`, W / 2, 360, 70, { color: '#ffd23f', scale: backOut(tk, tk + .2, t) }); }
    if (shot.a === c5) { const y = Math.floor(lerp(2026, 2126, ss(c5, c6 - .1, t))); E.bigText(String(y), W / 2, 420, 170, { color: '#fff', scale: backOut(c5, c5 + .2, t) }); E.bigText('EDAD: 25', W / 2, 580, 80, { color: '#ffd23f' }); }
    if (shot.a === c6) { const pop = lerp(8, 30, ss(c6, c7, t)); K.counter('POBLACIÓN MUNDIAL', `${pop.toFixed(1)} MIL MILLONES`, W / 2, 330, { color: pop > 20 ? '#ff3f3f' : '#fff', scale: .95 }); }
    if (shot.a === c7 && t > c7 + 1) E.bigText('¿SOLUCIÓN?', W / 2, 420, 120, { scale: backOut(c7 + 1, c7 + 1.2, t), color: '#ffd23f' });
    if (shot.a === c8 && t > T(8, 'cambia') - .3) { const a = backOut(T(8, 'cambia') - .3, T(8, 'cambia'), t); ctx.save(); ctx.translate(W / 2 + 10, 560); ctx.scale(a, a); ctx.fillStyle = '#ffe14a'; ctx.strokeStyle = '#111'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, -40, 70, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#888'; ctx.fillRect(-32, 26, 64, 46); ctx.strokeRect(-32, 26, 64, 46); ctx.restore(); }
    if (shot.a === c9) { const s1 = T(9, 'accidentes') + .35; if (t > s1 && t < T(9, 'enfermedades') - .3) E.bigText('¡CUIDADO!', W / 2, 520, 120, { scale: backOut(s1, s1 + .2, t), color: '#ff3f3f', rot: -.06 }); if (t > T(9, 'enfermedades')) E.bigText('¡ACHÍS!', W / 2 + 120, 560, 110, { scale: backOut(T(9, 'enfermedades'), T(9, 'enfermedades') + .2, t), rot: .08 }); }
    if (shot.a === c10) { hourglass(W / 2, 470, .9, false, ss(c10, c10 + .4, t)); if (t > T(11, 'envejecer')) E.bigText('¿TE GUSTARÍA?', W / 2, 780, 96, { color: '#2fd3ff', scale: backOut(T(11, 'envejecer') + .4, T(11, 'envejecer') + .6, t) }); }
    E.vignette(.33);
    if (t > END - .4) E.flash((t - (END - .4)) / .4, '0,0,0');
  },
};
E.run(video);
