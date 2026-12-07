// Realistic version of the twist-story shorts: AI photos (real/img/<id>.jpg, made by real/gen.py from real/prompts.py)
// cut on the narration, each with a Ken Burns move, a zoom kick on the cut, handheld drift, film grade and grain,
// plus the same word-synced captions and key-word stamps. Loaded as web/index.html?v=real_<name>.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as TK from './toonkit.js';
import * as F from './fx2d.js';
import { INK } from './toon.js';
const { ss, easeOut, backOut, lerp, clamp, ctx, W, H } = E;

const NAME = new URLSearchParams(location.search).get('v').replace(/^real_/, '');
await L.loadFont();
const { T, CUT, END, WD } = await K.timing(NAME);
const jobs = (await (await fetch('/real/jobs.json')).json()).filter(j => j.video === NAME);
const img = {};
await Promise.all(jobs.map(j => new Promise((res, rej) => { const i = new Image(); i.onload = res; i.onerror = () => rej(new Error('img ' + j.id)); i.src = `/real/img/${j.id}.jpg`; img[j.id] = i; })));
const nSeg = Math.max(...WD.map(w => w.seg)) + 1;
const segA = (k) => k === 0 ? 0 : CUT(k), segB = (k) => k + 1 < nSeg ? CUT(k + 1) : END;

// ---------- per-video overlays: [seg, word|null, kind, ...args] ----------
const R = '#e0261c', G = '#2aa84a', B = '#1a5ac8', D = '#1a2340', Y = '#ffd23f';
const FX = {
  ladron: { flash: [], ev: [
    [0, null, 'title', ['EL LADRÓN QUE ENTRÓ', 'A LA CASA EQUIVOCADA']], [2, 'relojes,', 'pill', 'RELOJES · JOYAS · TV', R], [3, 'luz', 'stamp', '¡CLIC!', Y],
    [5, '«¿quieres', 'say', '¿QUIERES\nUN CAFÉ?'], [6, 'solo.', 'pill', 'VIVÍA MUY SOLO', D], [7, 'devolvió', 'stamp', 'DEVOLVIÓ TODO', G],
    [9, 'diez', 'stamp', '10 MINUTOS DESPUÉS', R], [10, 'tampoco', 'stamp', 'TAMPOCO ERA SUYA', R], [10, 'suya.', 'end', '¿LO VISTE VENIR?']] },
  genio: { flash: [], ev: [
    [0, null, 'title', ['¿QUÉ PEDIRÍAS?', '3 DESEOS']], [2, 'tres', 'stamp', '3 DESEOS', Y], [3, 'millonario,', 'pill', 'DESEO 1: MILLONARIO', Y, D],
    [4, 'famoso,', 'pill', 'DESEO 2: FAMOSO', '#e85a8a'], [5, 'amigos,', 'stamp', 'SIN AMIGOS · SIN PAZ', R], [6, '«quiero', 'say', 'QUIERO VOLVER A\nMI VIDA NORMAL'],
    [7, 'aliviado.', 'pill', 'ALIVIADO', G], [9, 'dentro', 'stamp', 'DENTRO DE LA LÁMPARA', Y], [10, '«yo', 'say', 'YO TAMBIÉN PEDÍ\nLO MISMO'], [10, 'mismo».', 'end', '¿LO VISTE VENIR?']] },
  sofia: { flash: [], ev: [
    [0, null, 'title', ['EL MENSAJE QUE LLEGÓ', 'DESDE SU PROPIO TELÉFONO']],
    [1, 'mensaje', 'chat', [['Número desconocido', 0], ['Mañana va a llover.\nLleva paraguas.', 1]]], [2, 'tormenta.', 'stamp', '¡SE CUMPLIÓ!', R],
    [3, 'otro:', 'chat', [['Tu jefe te va a\nfelicitar.', 1]]], [4, 'cumplía', 'pill', 'SIEMPRE SE CUMPLÍA', B], [6, '«pase', 'chat', [['Pase lo que pase,\nNO abras la puerta.', 1, R]]],
    [7, 'tres', 'stamp', 'TOC · TOC · TOC', R], [8, 'número', 'chat', [['De: +00 555 0137', 0], ['(su propio número)', 0, R]]], [9, 'propio', 'stamp', 'ERA SU PROPIO NÚMERO', R],
    [10, '«sofía,', 'say', 'SOFÍA, ÁBREME.\nSOY TÚ.'], [10, 'tú».', 'end', '¿QUÉ HARÍAS TÚ?']] },
  propina: { flash: [4, 5], ev: [
    [0, 'quinientos', 'stamp', '$500', G], [0, 'café.', 'pill', 'POR UN CAFÉ', D], [1, 'error,', 'pill', '¿UN ERROR?', Y, D],
    [2, '«señor,', 'say', 'SEÑOR, SE LE\nOLVIDÓ ESTO'], [2, '«no', 'say2', 'NO ES PARA TI.'], [3, 'quince', 'stamp', 'HACE 15 AÑOS', Y],
    [4, 'peso.', 'stamp', 'SIN UN PESO', '#c8a070'], [5, 'sueldo.»', 'pill', 'DE SU PROPIO SUELDO', '#7a3a14'], [6, 'mamá.', 'stamp', 'ERA SU MAMÁ', R],
    [7, 'regresa', 'pill', 'EL BIEN REGRESA', G], [7, '¿lo', 'end', '¿LO ADIVINASTE?']] },
  examen: { flash: [], ev: [
    [0, 'sola', 'stamp', 'UNA SOLA PREGUNTA', B], [0, 'reprobaron.', 'stamp', 'F', R, 300], [1, 'fácil', 'pill', '¡EL MÁS FÁCIL!', G],
    [3, null, 'paper', ['¿Cómo se llama', 'la señora que', 'limpia este salón?']], [4, '«¡eso', 'say', '¡NO ES JUSTO,\nPROFE!'], [5, 'cuatro', 'stamp', '4 AÑOS', B],
    [5, 'nadie', 'pill', 'NADIE SABÍA SU NOMBRE', '#5a5a6a'], [6, '«en', 'say', '¡BUENOS DÍAS,\nROSA!'], [6, 'todas', 'stamp', 'TODAS IMPORTAN', G],
    [7, 'persona', 'end', '¿TÚ SABES SU NOMBRE?']] },
  piloto: { flash: [4], ev: [
    [0, 'negó', 'stamp', 'NO DESPEGÓ', R], [0, 'doscientos', 'pill', '200 PASAJEROS LO ODIARON', D], [1, 'hora', 'stamp', '+1 HORA', R],
    [2, '«damas', 'say', 'NO VAMOS\nA DESPEGAR.'], [2, 'ninguna', 'pill', 'SIN EXPLICACIÓN', '#5a5a6a'], [3, 'grabaron.', 'rec'], [3, 'incompetente.', 'say2', '¡INCOMPETENTE!'],
    [4, 'minutos', 'pill', 'MINUTOS ANTES', '#7a3a14'], [5, 'pieza', 'stamp', 'A PUNTO DE ROMPERSE', R], [6, '«si', 'say', 'SI HUBIERAS\nDESPEGADO...'],
    [7, 'vida.', 'pill', 'LE DEBÍAN LA VIDA', G], [7, '¿tú', 'end', '¿TÚ QUÉ HUBIERAS HECHO?']] },
}[NAME];

// ---------- 2D helpers ----------
function say(s, x, y, t0, t, o = {}) {
  if (t < t0) return; const k = backOut(t0, t0 + .22, t); const size = o.size ?? 62; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(o.rot ?? -.03);
  ctx.font = `900 ${size}px CapFont, Inter`; const lines = s.split('\n'); const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 100, h = size * (lines.length * 1.15 + .7);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; E.roundRect(-w / 2, -h / 2, w, h, h * .35); ctx.fillStyle = o.bg ?? '#ffffff'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  const tx = o.tail ?? -1; ctx.beginPath(); ctx.moveTo(tx * 50, h / 2 - 4); ctx.lineTo(tx * 110, h / 2 + 70); ctx.lineTo(0, h / 2 - 4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(Math.min(0, tx * 50) + 4, h / 2 - 14, 44, 12);
  lines.forEach((l, i) => TK.text(ctx, l, 0, (i - (lines.length - 1) / 2) * size * 1.15 + 4, size, o.col ?? INK)); ctx.restore();
}
function chat(msgs, t0, t) {
  if (t < t0) return; const k = backOut(t0, t0 + .25, t);
  TK.phone(W - 210, 1560, 300, (g, w, h) => {
    g.fillStyle = '#e8ecf4'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a2340'; g.fillRect(0, 0, w, 90); TK.text(g, 'Mensajes', w / 2, 52, 30, '#ffffff');
    let y = 130; msgs.forEach(([m, bubble, col], i) => { if (t < t0 + .25 + i * .35) return; const lines = m.split('\n');
      if (!bubble) { lines.forEach(l => { TK.text(g, l, w / 2, y + 10, 22, col ?? '#5a6070', { weight: 800 }); y += 32; }); y += 10; return; }
      const bh = lines.length * 34 + 30; g.fillStyle = col ?? '#ffffff'; g.beginPath(); g.roundRect(18, y, w - 50, bh, 22); g.fill();
      lines.forEach((l, j) => TK.text(g, l, 38, y + 32 + j * 34, 25, col ? '#ffffff' : '#1a2030', { align: 'left', weight: 800 })); y += bh + 18; });
  }, { rot: .06, scale: k });
}
function stamp(s, x, y, size, t0, t, rot, col) {
  const k = lerp(2.2, 1, easeOut(t0, t0 + .16, t)); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.globalAlpha = clamp((t - t0) / .08);
  ctx.font = `900 ${size}px CapFont, Inter`; const w = ctx.measureText(s).width + size * .6;
  E.roundRect(-w / 2, -size * .7, w, size * 1.4, size * .2); ctx.fillStyle = 'rgba(12,12,18,.72)'; ctx.fill(); ctx.lineWidth = size * .1; ctx.strokeStyle = col; ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, size * .05); ctx.restore();
}
function paper(lines, t0, t) {
  if (t < t0) return; const s = backOut(t0, t0 + .22, t), w = lerp(780, 860, easeOut(t0, t0 + 3, t)), h = w * 1.3; ctx.save(); ctx.translate(W / 2, 760); ctx.rotate(.03); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20; ctx.fillStyle = '#fbfbf6'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#c8ccd8'; for (let y = -h / 2 + 240; y < h / 2 - 30; y += 52) ctx.fillRect(-w / 2 + 40, y, w - 80, 4); ctx.fillStyle = '#e8453c'; ctx.fillRect(-w / 2 + 70, -h / 2, 5, h);
  TK.text(ctx, 'EXAMEN FINAL', 0, -h / 2 + 80, w * .1, '#1a2030'); TK.text(ctx, 'Pregunta 1:', -w / 2 + 110, -h / 2 + 250, w * .07, '#e8453c', { align: 'left' });
  lines.forEach((l, i) => TK.text(ctx, l, -w / 2 + 110, -h / 2 + 340 + i * w * .1, w * .072, '#1a2030', { align: 'left' })); ctx.restore();
}
function rec(t0, t) {
  if (t < t0) return; TK.phone(W - 240, 620, 300, (g, w, h) => { g.fillStyle = '#2a3040'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a6478'; g.beginPath(); g.ellipse(w / 2, h * .62, w * .22, h * .3, 0, 0, 7); g.fill(); g.beginPath(); g.arc(w / 2, h * .32, w * .17, 0, 7); g.fill();
    if (Math.sin(t * 8) > -.3) { g.fillStyle = R; g.beginPath(); g.arc(34, 40, 13, 0, 7); g.fill(); } TK.text(g, 'REC', 90, 41, 26, R); }, { rot: .1, scale: backOut(t0, t0 + .2, t) });
}
function title(lines, t) { const k = 1 - ss(segB(0) - .4, segB(0), t); if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; lines.forEach((l, i) => E.bigText(l, W / 2, 300 + i * 120, Math.min(i ? 76 : 86, 980 / (l.length * .62)), { scale: backOut(.05 + i * .2, .3 + i * .2, t), color: i ? Y : '#ffffff', stroke: INK })); ctx.restore(); }

// ---------- grain + grade ----------
const grain = document.createElement('canvas'); grain.width = 512; grain.height = 512;
{ const g = grain.getContext('2d'), d = g.createImageData(512, 512); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 22; } g.putImageData(d, 0, 0); }
function drawGrain(t) { const ox = (Math.floor(t * 24) * 97) % 512, oy = (Math.floor(t * 24) * 61) % 512; ctx.save(); ctx.globalCompositeOperation = 'overlay'; for (let x = -ox; x < W; x += 512) for (let y = -oy; y < H; y += 512) ctx.drawImage(grain, x, y); ctx.restore(); }

// ---------- shots ----------
const MOVES = [[1.0, 1.12, 0, 0, 0, -.02], [1.14, 1.02, .03, -.02, 0, 0], [1.08, 1.08, -.05, .05, 0, 0], [1.1, 1.18, 0, 0, .03, -.03], [1.08, 1.08, .05, -.05, -.01, .01]];
const shots = [];
for (let k = 0; k < nSeg; k++) {
  const list = jobs.filter(j => j.seg === k); const a = segA(k), b = segB(k);
  list.forEach((j, i) => shots.push({ a: lerp(a, b, i / list.length), b: lerp(a, b, (i + 1) / list.length), set: 'X', seg: k, id: j.id, mv: MOVES[shots.length % MOVES.length], update: () => {} }));
}
function drawPhoto(shot, t) {
  const im = img[shot.id], [z0, z1, x0, x1, y0, y1] = shot.mv, p = easeOut(shot.a, shot.b + .3, t);
  const kick = 1 + .07 * (1 - easeOut(shot.a, shot.a + .35, t));
  const z = lerp(z0, z1, p) * kick, sc = Math.max(W / im.width, H / im.height) * z;
  const hx = Math.sin(t * 1.3 + shot.a) * 6 + Math.sin(t * 2.9) * 3, hy = Math.cos(t * 1.1 + shot.a) * 6;
  const flash = FX.flash.includes(shot.seg);
  ctx.save(); ctx.filter = flash ? 'sepia(.55) saturate(.6) contrast(1.05) brightness(.95)' : 'contrast(1.1) saturate(1.22)';
  ctx.translate(W / 2 + lerp(x0, x1, p) * W + hx, H / 2 + lerp(y0, y1, p) * H + hy); ctx.drawImage(im, -im.width * sc / 2, -im.height * sc / 2, im.width * sc, im.height * sc); ctx.restore();
  // teal shadows / warm highlights split tone
  ctx.save(); ctx.globalCompositeOperation = 'soft-light'; const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, flash ? 'rgba(200,140,60,.35)' : 'rgba(255,170,90,.22)'); gr.addColorStop(1, flash ? 'rgba(120,80,40,.3)' : 'rgba(20,90,120,.3)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.restore();
  if (flash) TK.sepiaFrame(t, shot === shots.find(s => s.seg === shot.seg) ? shot.a : -1, .8);
  E.vignette(.45);
}
function overlays(t) {
  for (const [seg, word, kind, ...a] of FX.ev) {
    const t0 = word ? T(seg, word) - .05 : segA(seg) + .05, t1 = kind === 'end' ? END : segB(seg) - .02; if (t < t0 || t > t1) continue;
    if (kind === 'stamp') stamp(a[0], W / 2, 300, a[2] ?? Math.min(120, 820 / (a[0].length * .66 + .6)), t0, t, -.05, a[1]);
    else if (kind === 'pill') F.pill(a[0], W / 2, 470, 62, a[1], t0, t, a[2] ?? '#ffffff');
    else if (kind === 'say') say(a[0], W / 2 + 40, 640, t0, t, { tail: -1 });
    else if (kind === 'say2') say(a[0], W / 2 - 40, 900, t0, t, { tail: 1, bg: '#fff6d8', rot: .04 });
    else if (kind === 'title') title(a[0], t);
    else if (kind === 'chat') chat(a[0], t0, t);
    else if (kind === 'paper') paper(a[0], t0, t);
    else if (kind === 'rec') rec(t0, t);
    else if (kind === 'end') TK.sticker(a[0], W / 2, 220, 64, '#ffffff', t0, t, -.03);
  }
}

let cur = null;
E.run({
  duration: END, sets: { X: new E.THREE.Group() }, shots: shots.map(s => Object.assign(s, { update: () => { cur = s; } })), words: WD,
  render: () => {}, overlay: (t, shot) => drawPhoto(shot, t),
  caption: (t) => { overlays(t); drawGrain(t); TK.blackout(ss(END - .35, END, t)); L.drawCaption(WD, t, 1200); },
  xfade: 3 / 30,
});
