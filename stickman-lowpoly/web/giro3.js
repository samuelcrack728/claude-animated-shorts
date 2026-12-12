// Shared props for the 2026-12-12 twist-story batch (paloma, martin, herencia):
// a perched/flying pigeon card with a rolled note, a prison cell and prison wall, a box of rolled notes, the mother's door,
// an office-tower lobby with an elevator that falls, a road bridge whose middle span collapses, a pocket watch (2D) whose
// back opens to show a key and a note, a treasure chest, flying bills and a ghost glow.
import * as E from './engine.js';
import * as L from './look.js';
import * as TK from './toonkit.js';
import * as X from './twistkit.js';
import { INK, CARD_LAYER } from './toon.js';
const { THREE, ctx, W, H, clamp, lerp, backOut, ss, easeOut } = E;
const ink = (g, w) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; };

// ---------- pigeon card: mode 'sit' (k = head peck 0..1) or 'fly' (k = flap 0..1); note = rolled paper on its leg ----------
export function pigeon(wm = .62) {
  const cw = 340, ch = 280;
  const x = TK.canvasTex(cw, ch); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: x.t, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  sp.layers.set(CARD_LAYER); sp.renderOrder = 6; sp.scale.set(wm, wm * ch / cw, 1); sp.center.set(.5, .12);
  const draw = (mode = 'sit', k = 0, note = false, blink = false) => {
    const g = x.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch); g.translate(cw / 2, ch * .62); ink(g, 7);
    const fly = mode === 'fly';
    const body = '#aab3c4', dark = '#6c7486', head = '#7c8aa2', neck = '#4aa890';
    const wing = (s) => { g.save(); g.scale(s, 1); g.rotate(lerp(-1.1, .55, k)); g.beginPath(); g.moveTo(0, -8); g.quadraticCurveTo(70, -86, 150, -70); g.quadraticCurveTo(118, -22, 0, 14); g.closePath(); g.fillStyle = s < 0 ? dark : '#949db0'; g.fill(); g.stroke();
      g.beginPath(); g.moveTo(80, -58); g.lineTo(128, -62); g.moveTo(62, -34); g.lineTo(110, -38); g.stroke(); g.restore(); };
    if (fly) wing(-1);
    // tail + legs
    g.beginPath(); g.moveTo(-60, 4); g.lineTo(-112, fly ? -4 : 18); g.lineTo(-104, fly ? 26 : 44); g.closePath(); g.fillStyle = dark; g.fill(); g.stroke();
    if (!fly) { g.strokeStyle = '#e8705a'; g.lineWidth = 9; for (const lx of [-8, 18]) { g.beginPath(); g.moveTo(lx, 36); g.lineTo(lx + 4, 62); g.lineTo(lx + 18, 64); g.moveTo(lx + 4, 62); g.lineTo(lx - 8, 64); g.stroke(); } ink(g, 7); }
    else { g.strokeStyle = '#e8705a'; g.lineWidth = 9; g.beginPath(); g.moveTo(-14, 34); g.lineTo(-40, 48); g.moveTo(6, 34); g.lineTo(-22, 52); g.stroke(); ink(g, 7); }
    // note on the leg
    if (note) { g.save(); g.translate(fly ? -34 : 8, fly ? 50 : 56); g.rotate(fly ? -.4 : 0); g.beginPath(); g.roundRect(-10, -8, 34, 18, 6); g.fillStyle = '#fbf3dc'; g.fill(); ink(g, 4); g.stroke(); g.fillStyle = '#d83a2a'; g.fillRect(4, -8, 5, 18); g.restore(); ink(g, 7); }
    // body
    g.beginPath(); g.ellipse(0, 8, 66, 38, -.08, 0, 7); g.fillStyle = body; g.fill(); g.stroke();
    if (!fly) { g.beginPath(); g.moveTo(-50, -6); g.quadraticCurveTo(0, -30, 44, 0); g.quadraticCurveTo(10, 30, -54, 22); g.closePath(); g.fillStyle = '#949db0'; g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-30, 4); g.lineTo(10, 6); g.moveTo(-36, 14); g.lineTo(0, 16); g.stroke(); }
    // neck + head (pecks forward/down with k when sitting)
    const pk = fly ? 0 : k; const hx = 56 + pk * 22, hy = -22 + pk * 34;
    g.beginPath(); g.moveTo(30, -18); g.quadraticCurveTo(hx - 10, hy - 6, hx + 4, hy + 18); g.lineTo(44, 24); g.closePath(); g.fillStyle = neck; g.fill(); g.stroke();
    g.beginPath(); g.arc(hx, hy, 27, 0, 7); g.fillStyle = head; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(hx + 22, hy - 4); g.lineTo(hx + 48, hy + 6 + pk * 6); g.lineTo(hx + 22, hy + 9); g.closePath(); g.fillStyle = '#f0b040'; g.fill(); g.stroke();
    g.beginPath(); g.arc(hx + 18, hy - 4, 5, 0, 7); g.fillStyle = '#f4f0e8'; g.fill(); // cere
    if (blink) { g.beginPath(); g.moveTo(hx + 1, hy - 7); g.lineTo(hx + 15, hy - 7); g.stroke(); }
    else { g.beginPath(); g.arc(hx + 7, hy - 8, 9, 0, 7); g.fillStyle = '#ff8a3a'; g.fill(); g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(hx + 8, hy - 8, 4.6, 0, 7); g.fillStyle = INK; g.fill(); ink(g, 7); }
    if (fly) wing(1);
    x.t.needsUpdate = true;
  };
  sp.userData.draw = draw; draw();
  sp.userData.face = (d) => { sp.scale.x = Math.abs(sp.scale.x) * d; };
  return sp;
}

// ---------- prison cell: back wall z=-2 with a small barred window (sill at x=.8, y=2.35), front bars at z=2, corridor beyond ----------
export function cell(o = {}) {
  const G = new THREE.Group();
  const conc = (c) => L.paint(c, 'plaster', { scale: .45 });
  const floor = L.pbox(14, .2, 16, '#8a8a86', 'gravel', { scale: .6 }); floor.position.set(0, -.1, 2); G.add(floor);
  const back = L.pmesh(new THREE.BoxGeometry(5.4, 4, .3), conc(o.wall ?? '#a8a49a')); back.position.set(0, 2, -2.15); G.add(back);
  for (const sx of [-1, 1]) { const s = L.pmesh(new THREE.BoxGeometry(.3, 4, 4.4), conc(o.wall2 ?? '#9c988e')); s.position.set(sx * 2.85, 2, 0); G.add(s); }
  const ceil = L.pbox(6, .2, 4.6, '#7a7670', 'plaster'); ceil.position.set(0, 4.05, 0); G.add(ceil);
  // window hole: dark frame + sky card + 4 bars + a deep sill (the pigeon's perch)
  const win = new THREE.Group(); win.position.set(.8, 2.75, -2.0); G.add(win);
  const sky = TK.board(256, 200, 1.0, (g) => { const gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, '#5aa8f0'); gr.addColorStop(1, '#d8f0ff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 200); g.fillStyle = '#fff'; g.globalAlpha = .9; for (const [cx, cy] of [[60, 70], [180, 120]]) { g.beginPath(); g.arc(cx, cy, 26, 0, 7); g.arc(cx + 28, cy + 6, 20, 0, 7); g.arc(cx - 26, cy + 8, 18, 0, 7); g.fill(); } }, { glow: true });
  sky.position.z = -.2; win.add(sky);
  const fr = L.pbox(1.2, .1, .5, '#6a665e', 'plaster'); fr.position.set(0, .44, 0); win.add(fr);
  const sill = L.pbox(1.2, .1, .7, '#8a867e', 'plaster'); sill.position.set(0, -.44, .1); win.add(sill);
  for (const sx of [-1, 1]) { const j = L.pbox(.1, .98, .5, '#6a665e', 'plaster'); j.position.set(sx * .55, 0, 0); win.add(j); }
  const barM = L.paint('#3a3c44', 'metal', { metal: .6, rough: .35 });
  for (let i = 0; i < 4; i++) { const b = L.pmesh(new THREE.CylinderGeometry(.025, .025, .9, 8), barM); b.position.set(-.36 + i * .24, 0, .05); win.add(b); }
  const sunbeam = new THREE.SpotLight('#fff0c8', o.beam ?? 40, 10, .32, .6, 1.2); sunbeam.position.set(.8, 3.2, -2.6); sunbeam.target.position.set(-.4, 0, 1.2); G.add(sunbeam, sunbeam.target);
  // cot with a thin blanket
  const cot = new THREE.Group(); cot.position.set(-1.8, 0, -.6); G.add(cot);
  const cf = L.pbox(.9, .1, 2.1, '#4a4c54', 'metal'); cf.position.y = .5; cot.add(cf);
  for (const [lx, lz] of [[-.4, -1], [.4, -1], [-.4, 1], [.4, 1]]) { const l = L.pbox(.06, .5, .06, '#3a3c44', 'metal'); l.position.set(lx, .25, lz); cot.add(l); }
  const mt = L.rbox(.84, .14, 2.0, .06, '#d8d0b8', 'grain'); mt.position.y = .62; cot.add(mt);
  const bk = L.rbox(.86, .08, 1.2, .04, o.blanket ?? '#7a5a3a', 'grain'); bk.position.set(0, .72, .35); cot.add(bk);
  // tally marks of the years on the side wall (a board)
  const tally = TK.board(300, 300, 1.3, (g) => { g.strokeStyle = 'rgba(40,36,30,.75)'; g.lineWidth = 5; g.lineCap = 'round'; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const x0 = 20 + c * 56, y0 = 30 + r * 66; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x0 + i * 9, y0); g.lineTo(x0 + i * 9 + 2, y0 + 44); g.stroke(); } g.beginPath(); g.moveTo(x0 - 6, y0 + 36); g.lineTo(x0 + 36, y0 + 6); g.stroke(); } });
  tally.material.transparent = true; tally.position.set(-2.69, 2.2, .2); tally.rotation.y = Math.PI / 2; G.add(tally);
  // front bars + door, corridor (floor + opposite wall) beyond
  const bars = new THREE.Group(); bars.position.set(0, 0, 2.1); G.add(bars);
  for (let i = 0; i < 23; i++) { const b = L.pmesh(new THREE.CylinderGeometry(.035, .035, 4, 8), barM); b.position.set(-2.75 + i * .25, 2, 0); bars.add(b); }
  for (const y of [.12, 2.2, 3.95]) { const r = L.pbox(5.6, .08, .1, '#3a3c44', 'metal', { metal: .6, rough: .35 }); r.position.y = y; bars.add(r); }
  const cor = L.pmesh(new THREE.BoxGeometry(14, 4.6, .3), conc('#b4ae9e')); cor.position.set(0, 2.2, 6.4); G.add(cor);
  for (let i = -2; i <= 2; i++) { const l = new THREE.PointLight('#fff2d8', 4, 7, 1.6); l.position.set(i * 3.5, 3.8, 4.2); G.add(l); }
  const lamp = new THREE.PointLight('#ffe8c8', o.lampI ?? 5, 7, 1.5); lamp.position.set(-.6, 3.6, .6); G.add(lamp);
  return { G, sill: [.8, 2.36, -1.85], win, sky, bars, cot, sunbeam };
}

// ---------- prison seen from outside: high wall along z=-4 with a steel gate at x=0, watchtowers, coiled wire, dirt road ----------
export function prisonWall(o = {}) {
  const G = new THREE.Group();
  const gnd = L.pmesh(new THREE.PlaneGeometry(400, 400), L.paint('#c4ac84', 'grain', { scale: .3 }), false); gnd.rotation.x = -Math.PI / 2; G.add(gnd);
  const road = L.pmesh(new THREE.PlaneGeometry(6, 300), L.paint('#8c7a62', 'gravel', { scale: .5 }), false); road.rotation.x = -Math.PI / 2; road.position.set(0, .02, 150); G.add(road);
  const wallM = L.paint('#b8b0a0', 'plaster', { scale: .4 });
  for (const sx of [-1, 1]) { const w = L.pmesh(new THREE.BoxGeometry(60, 7, 1), wallM); w.position.set(sx * 32.5, 3.5, -4); G.add(w); }
  const lint = L.pmesh(new THREE.BoxGeometry(5, 1.6, 1.2), wallM); lint.position.set(0, 6.2, -4); G.add(lint);
  const sign = TK.board(512, 96, 3.6, (g) => { g.fillStyle = '#2a2c34'; g.fillRect(0, 0, 512, 96); TK.text(g, o.sign ?? 'CENTRO PENITENCIARIO', 256, 50, 40, '#e8e4d8'); });
  sign.position.set(0, 6.2, -3.38); G.add(sign);
  const gate = new THREE.Group(); gate.position.set(-2.5, 0, -4); G.add(gate); // hinged at x=-2.5
  const leaf = L.pbox(5, 5.4, .2, '#4a5060', 'metal', { metal: .5, rough: .4 }); leaf.position.set(2.5, 2.7, 0); gate.add(leaf);
  for (let i = 0; i < 6; i++) { const r = L.pbox(.1, 5.2, .26, '#353a48', 'metal'); r.position.set(.5 + i * .8, 2.7, 0); gate.add(r); }
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(5, 5.4), new THREE.MeshBasicMaterial({ color: '#1a1a20', toneMapped: false })); dark.position.set(0, 2.7, -4.3); G.add(dark);
  // coiled wire along the top
  const wireM = L.paint('#5a5e66', 'metal', { metal: .7, rough: .3 });
  for (let x = -60; x < 60; x += 1.2) { if (Math.abs(x) < 3) continue; const r = L.pmesh(new THREE.TorusGeometry(.35, .025, 4, 16), wireM, false); r.position.set(x, 7.35, -4); r.rotation.y = Math.PI / 2 + .3; G.add(r); }
  for (const sx of [-1, 1]) { const tw = new THREE.Group(); tw.position.set(sx * 14, 0, -4.6); G.add(tw);
    const p = L.rbox(2.4, 11, 2.4, .1, '#a8a090', 'plaster'); p.position.y = 5.5; tw.add(p);
    const cab = L.rbox(3.4, 2, 3.4, .1, '#8a8478', 'plaster'); cab.position.y = 12; tw.add(cab);
    const rf = L.pmesh(new THREE.ConeGeometry(2.8, 1.4, 4), L.paint('#5a4a3e', 'stone')); rf.rotation.y = Math.PI / 4; rf.position.y = 13.7; tw.add(rf);
    const wn = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .9), new THREE.MeshBasicMaterial({ color: '#2a3040', toneMapped: false })); wn.position.set(0, 12.2, 1.71); tw.add(wn); }
  // far hills + a few dry bushes
  E.srand(o.seed ?? 3);
  for (let i = 0; i < 14; i++) { const m = L.pmesh(new THREE.SphereGeometry(E.rr(8, 16), 16, 10), L.paint('#c89a6a', 'rockStrata', { scale: .3 })); m.scale.y = .35; m.position.set(E.rr(-120, 120), 0, E.rr(-90, -40)); G.add(m); }
  for (let i = 0; i < 20; i++) { const b = TK.bush(E.rr(.4, .8), i + 5); b.position.set(E.rr(-30, 30) + (E.rnd() < .5 ? -8 : 8), 0, E.rr(2, 40)); G.add(b); }
  return { G, gate, leaf };
}

// ---------- open box full of rolled notes (3D): fill 0..1 ----------
export function rollBox(n = 60) {
  const G = new THREE.Group(); const wood = L.paint('#a8743e', 'wood', { scale: .6 });
  const base = L.pbox(.62, .04, .44, '#8a5a2e', 'wood'); base.position.y = .02; G.add(base);
  for (const [w, d, x, z] of [[.62, .04, 0, .2], [.62, .04, 0, -.2], [.04, .44, .29, 0], [.04, .44, -.29, 0]]) { const s = L.pmesh(new THREE.BoxGeometry(w, .26, d), wood); s.position.set(x, .13, z); G.add(s); }
  const paper = L.paint('#f6ecd0', 'grain', { scale: 2 }), str = L.paint('#c83a2a', 'grain');
  const rolls = []; E.srand(17);
  for (let i = 0; i < n; i++) { const r = new THREE.Group(); const c = L.pmesh(new THREE.CylinderGeometry(.022, .022, .13, 10), paper, false); c.rotation.z = Math.PI / 2; r.add(c);
    const b = L.pmesh(new THREE.CylinderGeometry(.024, .024, .02, 10), str, false); b.rotation.z = Math.PI / 2; r.add(b);
    r.position.set(E.rr(-.22, .22), .06 + Math.floor(i / 20) * .045 + E.rr(0, .03), E.rr(-.15, .15)); r.rotation.set(E.rr(-.3, .3), E.rr(0, 3.14), E.rr(-.2, .2)); G.add(r); rolls.push(r); }
  G.userData.overflow = (k) => rolls.forEach((r, i) => { r.visible = i < n * k; });
  return G;
}

// ---------- a door that opens (hinge on the left), to put in front of a house facade ----------
export function doorway(col = '#2f6a5a', o = {}) {
  const G = new THREE.Group();
  const fr = L.rbox(1.5, 2.6, .2, .05, o.frame ?? '#f4ecd8', 'plaster'); fr.position.y = 1.3; G.add(fr);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.35), new THREE.MeshBasicMaterial({ color: o.inside ?? '#3a2416', toneMapped: false })); dark.position.set(0, 1.18, .11); G.add(dark);
  const hinge = new THREE.Group(); hinge.position.set(-.6, 0, .14); G.add(hinge);
  const leaf = L.rbox(1.2, 2.35, .08, .03, col, 'wood'); leaf.position.set(.6, 1.18, 0); hinge.add(leaf);
  const knob = L.pmesh(new THREE.SphereGeometry(.05, 10, 8), L.paint('#e0b040', 'metal', { metal: .6, rough: .3 })); knob.position.set(1.05, 1.15, .06); hinge.add(knob);
  const warm = new THREE.PointLight('#ffc080', 0, 5, 1.4); warm.position.set(0, 1.6, -.6); G.add(warm);
  G.userData.open = (k) => { hinge.rotation.y = k * 1.75; warm.intensity = k * 8; };
  return G;
}

// ---------- office lobby with an elevator in the back wall (z=-3); fall(k) drops the cabin down the shaft ----------
export function lobby(o = {}) {
  const G = new THREE.Group();
  const floor = L.pbox(16, .2, 14, '#e8e4dc', 'stone', { scale: .25 }); floor.position.set(0, -.1, 2); G.add(floor);
  const back = L.pbox(16, 6, .3, o.wall ?? '#c8ccd4', 'plaster', { scale: .5 }); back.position.set(0, 3, -3.15); G.add(back);
  for (const sx of [-1, 1]) { const s = L.pbox(.3, 6, 14, '#bcc0c8', 'plaster'); s.position.set(sx * 8, 3, 2); G.add(s); }
  // shaft hole: hide the back wall part behind the doors by building the wall in pieces
  back.visible = false;
  for (const [w, x] of [[6.9, -4.55], [6.9, 4.55]]) { const p = L.pbox(w, 6, .3, o.wall ?? '#c8ccd4', 'plaster', { scale: .5 }); p.position.set(x, 3, -3.15); G.add(p); }
  const over = L.pbox(2.2, 3.4, .3, o.wall ?? '#c8ccd4', 'plaster'); over.position.set(0, 4.3, -3.15); G.add(over);
  const steel = L.paint('#c8ccd6', 'metal', { metal: .8, rough: .25 });
  const frame = L.pmesh(new THREE.BoxGeometry(2.4, 2.8, .1), steel); frame.position.set(0, 1.3, -2.98); frame.scale.set(1, 1, 1); G.add(frame); frame.visible = false;
  for (const sx of [-1, 1]) { const j = L.pmesh(new THREE.BoxGeometry(.14, 2.7, .2), steel); j.position.set(sx * 1.05, 1.3, -2.95); G.add(j); }
  const top = L.pmesh(new THREE.BoxGeometry(2.24, .16, .2), steel); top.position.set(0, 2.62, -2.95); G.add(top);
  const leaves = [-1, 1].map(sx => { const l = L.pmesh(new THREE.BoxGeometry(.98, 2.5, .06), steel); l.position.set(sx * .49, 1.25, -2.9); G.add(l); return { l, sx }; });
  // shaft: dark box behind; cabin inside
  const shaft = L.pmesh(new THREE.BoxGeometry(2.4, 40, 2.4), L.paint('#2a2c32', 'plaster', { side: THREE.BackSide }), false); shaft.position.set(0, -12, -4.5); G.add(shaft);
  const cab = new THREE.Group(); cab.position.set(0, 0, -4.4); G.add(cab);
  const cfl = L.pbox(2.1, .1, 2.1, '#6a5a4a', 'wood'); cfl.position.y = 0; cab.add(cfl);
  for (const [w, d, x, z] of [[2.1, .06, 0, -1.03], [.06, 2.1, -1.03, 0], [.06, 2.1, 1.03, 0]]) { const p = L.pbox(w, 2.5, d, '#d8c8a8', 'wood'); p.position.set(x, 1.25, z); cab.add(p); }
  const cl = new THREE.PointLight('#fff4dc', 6, 4, 1.4); cl.position.set(0, 2.3, 0); cab.add(cl);
  const cables = []; for (const x of [-.3, 0, .3]) { const c = L.pmesh(new THREE.CylinderGeometry(.02, .02, 16, 6), L.paint('#1a1a1e', 'metal'), false); c.position.set(x, 10.5, -4.4); G.add(c); cables.push(c); }
  // floor indicator above the doors (screen plane)
  const ind = TK.board(256, 96, .8, (g) => {}, { glow: true }); ind.position.set(0, 3.05, -2.98); G.add(ind);
  const setInd = (s, col = '#ff5030') => { const { g, t } = ind.userData; g.fillStyle = '#101014'; g.fillRect(0, 0, 256, 96); TK.text(g, s, 128, 50, 64, col); t.needsUpdate = true; }; setInd('12 ▼');
  // potted plants + bench
  for (const sx of [-1, 1]) { const pot = L.rbox(.6, .6, .6, .1, '#3a3a40', 'stone'); pot.position.set(sx * 3, .3, -2.4); G.add(pot); const b = TK.bush(.6, 7); b.position.set(sx * 3, .6, -2.4); G.add(b); }
  const lights = []; for (let i = -1; i <= 1; i++) { const l = new THREE.PointLight('#fff6e8', 7, 9, 1.4); l.position.set(i * 4, 5.4, 0); G.add(l); lights.push(l); }
  G.userData = {
    doors: (k) => leaves.forEach(({ l, sx }) => { l.position.x = sx * (.49 + k * .92); }),
    fall: (k) => { cab.position.y = -k * k * 30; cables.forEach((c, i) => { c.position.y = 10.5 - k * 8 - i * k * 2; c.rotation.z = Math.sin(k * 20 + i) * k * .3; }); },
    setInd, cab, lights,
  };
  return G;
}

// ---------- road bridge over a river along x; the middle span (x in [-6,6]) can collapse: crack(k) ----------
export function bridge(o = {}) {
  const G = new THREE.Group();
  const water = L.pmesh(new THREE.PlaneGeometry(600, 600), L.paint(o.water ?? '#2f7ab8', 'grain', { scale: .2, rough: .15, metal: .2 }), false); water.rotation.x = -Math.PI / 2; water.position.y = -8; G.add(water);
  for (const sx of [-1, 1]) { const bank = L.pmesh(new THREE.BoxGeometry(200, 10, 200), L.paint('#7a9a4a', 'grass', { scale: .3 })); bank.position.set(sx * 130, -5, 0); G.add(bank);
    for (let i = 0; i < 18; i++) { const tr = TK.tree(E.rr(1.4, 2.2), i * 7 + 3); tr.position.set(sx * E.rr(36, 90), 0, E.rr(-60, 30)); G.add(tr); } }
  const deckM = L.paint('#5a5c64', 'gravel', { scale: .5 }), conc = L.paint('#c8c0b0', 'stone', { scale: .3 });
  const span = (x0, x1) => { const g = new THREE.Group(); const d = L.pmesh(new THREE.BoxGeometry(x1 - x0, .6, 9), conc); d.position.set((x0 + x1) / 2, -.3, 0); g.add(d);
    const r = L.pmesh(new THREE.PlaneGeometry(x1 - x0, 7), deckM, false); r.rotation.x = -Math.PI / 2; r.position.set((x0 + x1) / 2, .01, 0); g.add(r);
    for (let x = x0 + 1; x < x1; x += 4) { const dsh = L.pbox(2, .02, .2, '#f4efe0', 'grain'); dsh.position.set(x + 1, .03, 0); g.add(dsh); }
    for (const sz of [-1, 1]) { const rail = L.pbox(x1 - x0, .12, .12, '#e8e4dc', 'metal'); rail.position.set((x0 + x1) / 2, 1.0, sz * 4.3); g.add(rail);
      for (let x = x0 + .5; x < x1; x += 1.5) { const p = L.pbox(.1, 1, .1, '#e8e4dc', 'metal'); p.position.set(x, .5, sz * 4.3); g.add(p); } }
    G.add(g); return g; };
  span(-60, -6); span(6, 60);
  const mid = new THREE.Group(); G.add(mid); const m = span(-6, 6); G.remove(m); mid.add(m);
  for (const x of [-30, -6, 6, 30]) { const p = L.pmesh(new THREE.CylinderGeometry(1.1, 1.3, 8, 16), conc); p.position.set(x, -4.3, 0); G.add(p); }
  // chunks that drop with the span
  const chunks = []; E.srand(23); for (let i = 0; i < 16; i++) { const c = L.pmesh(new THREE.DodecahedronGeometry(E.rr(.3, .8), 0), conc); c.visible = false; G.add(c); chunks.push({ c, x: E.rr(-6, 6), z: E.rr(-4, 4), v: E.rr(.6, 1.3), s: E.rr(-3, 3) }); }
  G.userData.crack = (k) => { mid.position.y = -k * k * 12; mid.rotation.z = k * .5; mid.position.x = k * 1.5;
    chunks.forEach(({ c, x, z, v, s }) => { c.visible = k > 0 && k < 1; c.position.set(x + s * k, -k * k * 14 * v, z); c.rotation.set(k * s * 3, k * 2, k * s); }); };
  G.userData.crack(0);
  return G;
}

// ---------- treasure chest (3D) with gold coins and a warm glow; open(k) lifts the lid ----------
export function chest() {
  const G = new THREE.Group(); const wood = L.paint('#7a4a22', 'wood', { scale: .5 }), gold = L.paint('#f0c040', 'metal', { metal: .8, rough: .25, emissive: '#a06a10', ei: .25 });
  const box = L.rbox(1.1, .55, .7, .04, '#7a4a22', 'wood'); box.position.y = .28; G.add(box);
  for (const x of [-.4, .4]) { const b = L.pbox(.08, .57, .72, '#c89a3a', 'metal', { metal: .7, rough: .3 }); b.position.set(x, .28, 0); G.add(b); }
  const coins = new THREE.Group(); coins.position.y = .56; G.add(coins); E.srand(31);
  for (let i = 0; i < 40; i++) { const c = L.pmesh(new THREE.CylinderGeometry(.06, .06, .015, 14), gold, false); c.position.set(E.rr(-.45, .45), E.rr(-.02, .1), E.rr(-.26, .26)); c.rotation.set(E.rr(-.6, .6), 0, E.rr(-.6, .6)); coins.add(c); }
  const lid = new THREE.Group(); lid.position.set(0, .56, -.35); G.add(lid);
  const lt = L.pmesh(new THREE.CylinderGeometry(.35, .35, 1.1, 20, 1, false, 0, Math.PI), wood); lt.rotation.z = Math.PI / 2; lt.scale.set(1, 1, 1); lt.position.set(0, 0, .35); lid.add(lt);
  const lock = L.pbox(.14, .18, .05, '#c89a3a', 'metal', { metal: .7 }); lock.position.set(0, .45, .37); G.add(lock);
  const glow = new THREE.PointLight('#ffc860', 0, 5, 1.2); glow.position.set(0, 1.1, .3); G.add(glow);
  G.userData.open = (k) => { lid.rotation.x = -k * 1.8; glow.intensity = k * 14; coins.visible = k > .05; };
  G.userData.open(0); return G;
}

// ================= 2D overlays (screen space) =================
// unrolled note with handwriting; k 0..1 unrolls it; text lines written progressively with w (0..1)
export function noteCard(x, y, wdt, lines, k, w = 1, o = {}) {
  if (k <= 0) return; const h = wdt * (o.ratio ?? .72) * k;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -.03);
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
  ctx.fillStyle = o.paper ?? '#fbf1d6'; ctx.beginPath(); ctx.roundRect(-wdt / 2, -h / 2, wdt, h, 10); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  for (const sy of [-1, 1]) { ctx.beginPath(); ctx.ellipse(0, sy * h / 2, wdt / 2 + 6, 16, 0, 0, 7); ctx.fillStyle = '#efe0b8'; ctx.fill(); ctx.stroke(); }
  if (k > .9) { ctx.save(); ctx.beginPath(); ctx.rect(-wdt / 2, -h / 2, wdt, h); ctx.clip();
    const n = lines.length, tot = lines.reduce((a, l) => a + l.length, 0); let acc = 0;
    lines.forEach((ln, i) => { const kk = clamp((w * tot - acc) / ln.length); acc += ln.length; X.hand(ctx, ln, 0, (i - (n - 1) / 2) * (o.size ?? 70) * 1.25, o.size ?? 70, kk, o.ink ?? '#2a2a6a'); });
    ctx.restore(); }
  ctx.restore();
}
// pocket watch (screen space). back = 0..1 opens the back lid (seen from behind), shows key + folded note inside
export function pocketWatch(x, y, r, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); const sc = o.scale ?? 1; ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
  // chain
  ctx.strokeStyle = '#c89a3a'; ctx.lineWidth = 9; ctx.setLineDash([16, 8]); ctx.beginPath(); ctx.moveTo(0, -r - 40); ctx.quadraticCurveTo(r * 1.1, -r * 2.1, r * 1.8, -r * 1.2); ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(0, -r - 22, 24, 0, 7); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = '#d8aa40'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#d8aa40'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  const back = o.back ?? 0;
  if (back <= 0) { // the face
    ctx.beginPath(); ctx.arc(0, 0, r * .84, 0, 7); ctx.fillStyle = '#f6eedc'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = INK; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.save(); ctx.rotate(a); ctx.fillRect(-3, -r * .78, 6, i % 3 ? 14 : 26); ctx.restore(); }
    const hm = o.time ?? t * .02, mm = o.time != null ? o.time * 12 : t * .25;
    ctx.lineCap = 'round'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(hm * 6.283) * r * .42, -Math.cos(hm * 6.283) * r * .42); ctx.stroke();
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(mm * 6.283) * r * .66, -Math.cos(mm * 6.283) * r * .66); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, 7); ctx.fill();
    // scratches: it's old
    ctx.strokeStyle = 'rgba(80,60,30,.35)'; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-r * .6 + i * 30, -r * .2 + i * 8); ctx.lineTo(-r * .4 + i * 30, -r * .1 + i * 10); ctx.stroke(); }
  } else { // back: engraved lid swings open (squashes horizontally) revealing the inside
    ctx.beginPath(); ctx.arc(0, 0, r * .86, 0, 7); ctx.fillStyle = '#5a4020'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    // inside: a small key and a folded note
    if (back > .3) { const a = clamp((back - .3) / .4);
      ctx.save(); ctx.globalAlpha = a; ctx.rotate(-.5); ctx.fillStyle = '#f0c848'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(-r * .35, 0, r * .17, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(-r * .35, 0, r * .07, 0, 7); ctx.fillStyle = '#5a4020'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f0c848'; ctx.beginPath(); ctx.rect(-r * .2, -r * .05, r * .62, r * .1); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.rect(r * .26, r * .05, r * .08, r * .12); ctx.rect(r * .34, r * .05, r * .08, r * .08); ctx.fill(); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.globalAlpha = a; ctx.translate(r * .1, r * .42); ctx.rotate(.15); ctx.fillStyle = '#fbf1d6'; ctx.beginPath(); ctx.rect(-r * .32, -r * .16, r * .64, r * .32); ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-r * .32, 0); ctx.lineTo(r * .32, 0); ctx.stroke(); ctx.restore(); }
    // the lid (hinged on the left edge)
    const lw = Math.cos(clamp(back) * Math.PI * .92); ctx.save(); ctx.translate(-r, 0); ctx.scale(lw, 1); ctx.translate(r, 0);
    ctx.beginPath(); ctx.arc(0, 0, r * .98, 0, 7); ctx.fillStyle = lw > 0 ? '#e0b44a' : '#b88a2a'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
    if (lw > 0) { ctx.strokeStyle = 'rgba(90,60,20,.6)'; ctx.lineWidth = 4; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.arc(0, 0, r * .25 * i, 0, 7); ctx.stroke(); } ctx.font = `700 ${r * .22}px Hand, cursive`; ctx.fillStyle = 'rgba(90,60,20,.85)'; ctx.textAlign = 'center'; ctx.fillText('Para ti', 0, r * .08); }
    ctx.restore();
    if (back > .3 && back < .9) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - Math.abs(back - .6) / .3) * .5; const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.6); gr.addColorStop(0, '#ffe8a0'); gr.addColorStop(1, 'rgba(255,200,80,0)'); ctx.fillStyle = gr; ctx.fillRect(-r * 2, -r * 2, r * 4, r * 4); ctx.restore(); }
  }
  ctx.restore();
}
// a small key icon (screen space)
export function keyIcon(x, y, s, rot = 0, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = a; ctx.fillStyle = '#f0c848'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(-60, 0, 34, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(-60, 0, 13, 0, 7); ctx.fillStyle = '#3a2a14'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f0c848'; ctx.beginPath(); ctx.rect(-28, -10, 110, 20); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.rect(56, 10, 14, 22); ctx.rect(74, 10, 12, 14); ctx.fill(); ctx.stroke(); ctx.restore();
}
// flying bills (screen space), stamped "DEUDA"
export function bills(t, t0, n = 16, o = {}) {
  if (t < t0) return; const k = t - t0;
  for (let i = 0; i < n; i++) { E.srand(i * 19 + 3); const x0 = E.rr(-100, W + 100), sp = E.rr(200, 520), y = -200 + k * sp + E.rr(-300, 0), rot = E.rr(-.6, .6) + Math.sin(k * 2 + i) * .4, s = E.rr(.8, 1.2);
    if (y > H + 200) continue; ctx.save(); ctx.translate(x0 + Math.sin(k * 1.6 + i) * 60, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = '#fbf6ea'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.rect(-90, -120, 180, 240); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c8c4bc'; for (let l = 0; l < 6; l++) ctx.fillRect(-70, -90 + l * 26, 140 - (l % 3) * 30, 9);
    ctx.save(); ctx.rotate(-.3); ctx.strokeStyle = '#e0261c'; ctx.lineWidth = 7; ctx.strokeRect(-72, 40, 144, 50); ctx.font = '900 34px CapFont, Inter'; ctx.fillStyle = '#e0261c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.word ?? 'DEUDA', 0, 66); ctx.restore();
    ctx.restore(); }
}
// soft ghost glow around a screen point
export function ghostGlow(x, y, r, a, col = '200,230,255') {
  if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
  const gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},.55)`); gr.addColorStop(.6, `rgba(${col},.18)`); gr.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
// floating dust motes / sparkles (screen space)
export function motes(t, a = 1, col = '255,240,200', n = 26) {
  if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { E.srand(i * 7 + 1); const x = (E.rr(0, W) + t * E.rr(-20, 20)) % W, y = (E.rr(0, H) - t * E.rr(10, 40) + H * 4) % H, r = E.rr(2, 6);
    ctx.globalAlpha = a * (.4 + .4 * Math.sin(t * 2 + i)); ctx.fillStyle = `rgb(${col})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  ctx.restore();
}
// dashed flight path (screen space) from p0 to p1 with a bend
export function path2d(p0, p1, k, col = '#ffffff') {
  if (k <= 0) return; ctx.save(); ctx.setLineDash([26, 20]); ctx.lineDashOffset = -k * 200; ctx.lineWidth = 9; ctx.strokeStyle = col; ctx.lineCap = 'round';
  ctx.beginPath(); const n = 30; for (let i = 0; i <= n * k; i++) { const u = i / n, x = lerp(p0[0], p1[0], u) + Math.sin(u * 9) * 60, y = lerp(p0[1], p1[1], u); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
}
