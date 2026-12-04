// FORMULARIO DE RECOLECCIÓN DE APOYOS — guía institucional (sobria) para diligenciar el formulario en papel.
// El formulario se recrea en canvas (sin logos); los datos escritos a mano son de EJEMPLO, nunca de personas reales.
import * as E from './engine.js';
import * as K from './kit.js';
const { THREE, ss, easeOut, lerp, clamp, ctx, W, H } = E;
const { WD, T, SEG, CUT, END } = await K.timing('formulario');
const hf = new FontFace('Hand', await (await fetch('/web/fonts/ArchitectsDaughter-400-latin.woff2')).arrayBuffer());
await hf.load(); document.fonts.add(hf);
const F = 'Inter, Arial, sans-serif', NAVY = '#0f1a33', BLUE = '#2563c9', MUTED = '#5d6782', GREEN = '#1f9d55', RED = '#d23b3b', INK = '#1c3a8a';

// ---------------- the form (form units, 2000 x 1270) ----------------
const FW = 2000, FH = 1270, RY0 = 680, RH = 36;
const C = { n: [40, 150], ced: [150, 560], nom: [560, 1520], fir: [1520, 1960] };
const rowY = (i) => RY0 + (i - 1) * RH;
const base = document.createElement('canvas'); base.width = FW; base.height = FH; const b = base.getContext('2d');
const work = document.createElement('canvas'); work.width = FW; work.height = FH; const g = work.getContext('2d');
function wrap(c, txt, maxW) { const out = ['']; for (const w of txt.split(' ')) { const tr = (out[out.length - 1] + ' ' + w).trim(); if (c.measureText(tr).width > maxW && out[out.length - 1]) out.push(w); else out[out.length - 1] = tr; } return out; }
function cell(c, txt, x0, y0, x1, y1, font, o = {}) {
  c.font = font; c.fillStyle = o.color || '#222'; c.textBaseline = 'middle'; c.textAlign = o.align || 'center';
  const lines = wrap(c, txt, x1 - x0 - 12), lh = o.lh || parseInt(font.match(/(\d+)px/)[1]) * 1.15;
  const x = o.align === 'left' ? x0 + 8 : (x0 + x1) / 2;
  lines.forEach((l, k) => c.fillText(l, x, (y0 + y1) / 2 - (lines.length - 1) * lh / 2 + k * lh));
}
const line = (c, x0, y0, x1, y1) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
const bar = (c, x0, y0, x1, y1) => { c.fillStyle = '#d4d8e0'; c.beginPath(); c.roundRect(x0 + 14, (y0 + y1) / 2 - 6, (x1 - x0) - 28, 12, 6); c.fill(); };
function drawBase() {
  b.fillStyle = '#fff'; b.fillRect(0, 0, FW, FH); b.strokeStyle = '#2a2a2a'; b.lineWidth = 2;
  const fill = (x0, y0, x1, y1, col) => { b.fillStyle = col; b.fillRect(x0, y0, x1 - x0, y1 - y0); };
  fill(40, 150, 1960, 185, '#e6e8ec'); fill(40, 460, 1960, 490, '#e6e8ec'); fill(40, 640, 1960, 680, '#e6e8ec'); fill(40, 185, 1960, 245, '#f4f5f7');
  b.strokeRect(40, 40, 1920, 1210);
  // header
  for (const x of [340, 520, 1660, 1780]) line(b, x, 40, x, 150);
  line(b, 340, 95, 520, 95); line(b, 1660, 95, 1960, 95); line(b, 40, 150, 1960, 150);
  b.strokeStyle = '#c3c8d2'; b.beginPath(); b.arc(190, 95, 36, 0, 7); b.stroke(); b.strokeStyle = '#2a2a2a';
  cell(b, 'PROCESO', 340, 40, 520, 95, '600 17px Inter'); cell(b, 'FORMATO', 340, 95, 520, 150, '600 17px Inter');
  cell(b, 'DEBATES ELECTORALES', 520, 40, 1660, 80, '600 19px Inter');
  cell(b, 'FORMULARIO DE RECOLECCIÓN DE APOYOS PARA INSCRIPCIÓN DE CANDIDATURAS APOYADAS POR GRUPOS SIGNIFICATIVOS DE CIUDADANOS O MOVIMIENTOS SOCIALES - ELECCIONES DE AUTORIDADES TERRITORIALES - CARGOS', 520, 80, 1660, 150, '500 16px Inter');
  cell(b, 'CÓDIGO', 1660, 40, 1780, 95, '600 16px Inter'); cell(b, 'DEFT26', 1780, 40, 1960, 95, '600 16px Inter');
  cell(b, 'VERSIÓN', 1660, 95, 1780, 150, '600 16px Inter'); cell(b, '3', 1780, 95, 1960, 150, '600 16px Inter');
  cell(b, 'Información general del grupo significativo de ciudadanos o movimiento social', 40, 150, 1960, 185, '700 19px Inter');
  // general information grid
  const xs = [40, 170, 330, 560, 800, 960, 1080, 1400, 1540, 1680, 1960];
  line(b, 40, 185, 1960, 185); line(b, 40, 245, 1960, 245); line(b, 40, 345, 1960, 345);
  for (const x of xs.slice(1, -1)) line(b, x, 185, x, 345);
  line(b, 740, 245, 740, 345); line(b, 560, 295, 800, 295); line(b, 1680, 298, 1960, 298); line(b, 1680, 271, 1960, 271); line(b, 1680, 321, 1960, 321);
  const heads = ['Código único GSC - MS', 'Fecha de registro del comité inscriptor', 'Fecha límite para la recolección y entrega de apoyos', 'Cargo al que aspira', 'Departamento', 'Municipio', 'Nombre del grupo significativo de ciudadanos o movimiento social', 'Número mínimo de firmas válidas requeridas', 'Fecha de la elección', 'Integrantes del comité inscriptor'];
  heads.forEach((h, k) => cell(b, h, xs[k], 185, xs[k + 1], 245, '600 13px Inter'));
  const vals = ['1110', '10/11/2026', '31/07/2027', null, 'ANTIOQUIA', '', 'NUEVA ERA', '50.000', '31/10/2027'];
  vals.forEach((v, k) => v && cell(b, v, xs[k], 245, xs[k + 1], 345, (k === 6 ? '700 20px' : '500 16px') + ' Inter'));
  cell(b, 'Gobernación', 560, 245, 740, 295, '500 15px Inter'); cell(b, 'X', 740, 245, 800, 295, '600 17px Inter'); cell(b, 'Alcaldía', 560, 295, 740, 345, '500 15px Inter');
  for (const y of [245, 271, 298, 321]) bar(b, 1680, y, 1960, y + (y === 321 ? 24 : y === 245 ? 26 : y === 271 ? 27 : 23));
  // contact row (personal contact data are not reproduced)
  line(b, 40, 385, 1960, 385);
  for (const x of [330, 1080, 1300, 1680, 1800]) line(b, x, 345, x, 385);
  cell(b, 'Dirección de correspondencia', 40, 345, 330, 385, '600 14px Inter'); bar(b, 330, 345, 1080, 385);
  cell(b, 'Correo electrónico', 1080, 345, 1300, 385, '600 14px Inter'); bar(b, 1300, 345, 1680, 385);
  cell(b, 'Teléfono de contacto', 1680, 345, 1800, 385, '600 12px Inter'); bar(b, 1800, 345, 1960, 385);
  cell(b, 'NOMBRE DEL ASPIRANTE A LA CANDIDATURA', 40, 385, 1960, 415, '700 17px Inter'); line(b, 40, 415, 1960, 415);
  cell(b, 'BRAULIO ALONSO ESPINOSA MARQUEZ', 40, 415, 1960, 460, '800 27px Inter'); line(b, 40, 460, 1960, 460);
  cell(b, 'GUÍA PARA EL CIUDADANO QUE BRINDA EL APOYO', 40, 460, 1960, 490, '700 18px Inter'); line(b, 40, 490, 1960, 490);
  const notes = ['Nota núm. 1: antes de firmar, solicite y lea la información relativa al candidato que encontrará en el presente formulario.',
    'Nota núm. 2: diligencie cada campo del renglón de su propio puño y letra de forma legible, clara, sin borrones ni tachones.',
    'Nota núm. 3: se recomienda usar mayúsculas en los espacios correspondientes a los nombres y apellidos, así como números claros en el campo de cédula.',
    'Nota núm. 4: cuando un ciudadano no sepa escribir podrá colocar su huella dactilar legible en la casilla de firma y podrá solicitar que alguien más registre sus datos (firma a ruego).',
    'Nota núm. 5: ciudadano con discapacidad (Resolución núm. 1187 de 2024): el responsable consignará sus datos y dejará constancia del tipo de discapacidad en el campo de la firma.',
    'Nota núm. 6: la RNEC dará el tratamiento a los datos personales suministrados de acuerdo con la Ley 1581 de 2012, la Ley 1712 de 2014 y demás normatividad concordante.',
    'Nota núm. 7: registre cualquiera de sus nombres, pero siempre el primer apellido.'];
  notes.forEach((n, k) => { const y0 = 490 + k * 150 / 7; b.font = '500 14px Inter'; b.fillStyle = '#333'; b.textAlign = 'left'; b.textBaseline = 'middle'; b.fillText(n, 50, y0 + 150 / 14); if (k) { b.lineWidth = 1; line(b, 40, y0, 1960, y0); b.lineWidth = 2; } });
  line(b, 40, 640, 1960, 640); line(b, 40, 680, 1960, 680);
  for (const [k, lab] of [['n', 'Núm.'], ['ced', 'Núm. de cédula'], ['nom', 'Nombres y apellidos'], ['fir', 'Firma']]) cell(b, lab, C[k][0], 640, C[k][1], 680, '700 18px Inter');
  for (const x of [150, 560, 1520]) line(b, x, 640, x, 1220);
  for (let i = 1; i <= 15; i++) { line(b, 40, rowY(i) + RH, 1960, rowY(i) + RH); cell(b, String(i), 40, rowY(i), 150, rowY(i) + RH, '500 16px Inter'); }
  cell(b, 'IMPORTANTE: recuerde que este formulario deberá ser impreso en un solo folio (anverso y reverso) en tamaño oficio.', 40, 1220, 1960, 1250, '700 14px Inter');
}
drawBase();

// ---------------- handwriting helpers (form units) ----------------
function pen(c, x, y) {
  c.save(); c.translate(x, y); c.rotate(-0.75);
  c.fillStyle = '#1b2a55'; c.beginPath(); c.roundRect(4, -5, 120, 10, 4); c.fill();
  c.fillStyle = '#c9ced8'; c.beginPath(); c.moveTo(4, -5); c.lineTo(-8, 0); c.lineTo(4, 5); c.fill(); c.restore();
}
// write text left to right between a and a+d seconds; returns true while writing
function hand(c, txt, x, yc, t, a, d, size = 30, col = INK) {
  if (t < a) return; const p = clamp((t - a) / d);
  c.font = `${size}px Hand`; c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'middle';
  const w = c.measureText(txt).width;
  c.save(); c.beginPath(); c.rect(x - 4, yc - size, w * p + 6, size * 2); c.clip(); c.fillText(txt, x, yc + 2); c.restore();
  if (p > 0 && p < 1) pen(c, x + w * p, yc + 8);
  return { w, p };
}
const SIG = []; for (let u = 0; u <= 1.0001; u += 1 / 220) {
  const x = 30 + u * 300 + 16 * Math.sin(u * 46), y = -9 * Math.sin(u * 23 + .6) * (1 - .5 * u) + 5 * Math.cos(u * 46);
  SIG.push([x, y]);
}
function signature(c, x0, yc, t, a, d) {
  if (t < a) return; const p = clamp((t - a) / d), n = Math.floor(p * (SIG.length - 1));
  c.strokeStyle = INK; c.lineWidth = 3; c.lineJoin = c.lineCap = 'round'; c.beginPath();
  for (let k = 0; k <= n; k++) { const [x, y] = SIG[k]; k ? c.lineTo(x0 + x, yc + y) : c.moveTo(x0 + x, yc + y); } c.stroke();
  if (p < 1) pen(c, x0 + SIG[n][0], yc + SIG[n][1]);
  if (p >= 1) { c.beginPath(); c.moveTo(x0 + 40, yc + 13); c.lineTo(x0 + 330, yc + 11); c.lineWidth = 2; c.stroke(); }
}
function fingerprint(c, x, y, o) {
  c.save(); c.globalAlpha = o; c.strokeStyle = '#4a4f63'; c.lineWidth = 1.6;
  for (let r = 2; r < 15; r += 2.2) { c.beginPath(); c.ellipse(x, y, r * .8, r, 0, .25 + r * .03, Math.PI * 2 - .3 + r * .02); c.stroke(); }
  c.restore();
}
function hilite(c, x0, y0, x1, y1, o, col = BLUE) {
  if (o <= 0) return; c.save(); c.globalAlpha = o;
  c.fillStyle = col === RED ? 'rgba(210,59,59,.10)' : 'rgba(37,99,201,.10)'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.roundRect(x0 - 3, y0 - 3, x1 - x0 + 6, y1 - y0 + 6, 8); c.stroke(); c.restore();
}
const win = (a, b, t, f = .35) => Math.min(ss(a, a + f, t), 1 - ss(b - f, b, t));
const mid = (r) => rowY(r) + RH / 2;

function drawForm(t) {
  g.drawImage(base, 0, 0);
  // highlights
  hilite(g, 40, 40, 1960, 490, win(T(2, 'parte'), CUT(3), t));
  hilite(g, 40, 385, 1960, 460, win(CUT(3), CUT(4), t));
  hilite(g, 40, rowY(1), 1960, rowY(1) + RH, win(CUT(4), CUT(5), t));
  hilite(g, C.ced[0], rowY(1), C.ced[1], rowY(1) + RH, win(CUT(5), CUT(6), t));
  hilite(g, C.nom[0], rowY(1), C.nom[1], rowY(1) + RH, win(CUT(6), CUT(7), t));
  hilite(g, C.fir[0], rowY(1), C.fir[1], rowY(1) + RH, win(CUT(7), T(7, 'Un') - .2, t));
  hilite(g, C.fir[0], rowY(2), C.fir[1], rowY(2) + RH, win(T(7, 'renglón'), CUT(8), t), RED);
  hilite(g, 40, rowY(3), 1960, rowY(3) + RH, win(CUT(8), CUT(9), t));
  hilite(g, 40, rowY(4), 1960, rowY(4) + RH, win(CUT(9), CUT(10), t));
  // row 1: the worked example
  hand(g, '1234567890', C.ced[0] + 30, mid(1), t, T(5, 'escriba'), 1.6);
  const nm = hand(g, 'MARÍA GÓMEZ', C.nom[0] + 30, mid(1), t, T(6, 'escriba'), 1.4);
  if (nm) {
    g.font = '30px Hand'; const w1 = g.measureText('MARÍA').width, w0 = g.measureText('MARÍA ').width, w2 = g.measureText('MARÍA GÓMEZ').width;
    const u1 = easeOut(T(6, 'cualquiera'), T(6, 'cualquiera') + .4, t) * (1 - ss(CUT(7) - .3, CUT(7), t)), u2 = easeOut(T(6, 'primer'), T(6, 'primer') + .4, t) * (1 - ss(CUT(7) - .3, CUT(7), t));
    g.lineWidth = 4; g.strokeStyle = GREEN;
    if (u1) line(g, C.nom[0] + 30, mid(1) + 15, C.nom[0] + 30 + w1 * u1, mid(1) + 15);
    if (u2) line(g, C.nom[0] + 30 + w0, mid(1) + 15, C.nom[0] + 30 + w0 + (w2 - w0) * u2, mid(1) + 15);
  }
  signature(g, C.fir[0] + 20, mid(1) - 2, t, T(7, 'firme'), 1.3);
  // row 2: no signature
  hand(g, '1098765432', C.ced[0] + 30, mid(2), t, T(7, 'Un') - .2, .5);
  hand(g, 'CARLOS RUIZ', C.nom[0] + 30, mid(2), t, T(7, 'Un') - .2, .5);
  if (t > T(7, 'cuenta')) { const o = ss(T(7, 'cuenta'), T(7, 'cuenta') + .25, t); g.save(); g.globalAlpha = o; g.strokeStyle = RED; g.lineWidth = 5;
    const cx = (C.fir[0] + C.fir[1]) / 2, cy = mid(2); line(g, cx - 12, cy - 12, cx + 12, cy + 12); line(g, cx + 12, cy - 12, cx - 12, cy + 12); g.restore(); }
  // row 3: firma a ruego
  if (t > T(8, 'huella')) fingerprint(g, C.fir[0] + 40, mid(3), ss(T(8, 'huella'), T(8, 'huella') + .6, t));
  hand(g, '71234567', C.ced[0] + 30, mid(3), t, T(8, 'registre'), 1.0);
  hand(g, 'JOSÉ PÉREZ', C.nom[0] + 30, mid(3), t, T(8, 'registre') + .9, 1.0);
  hand(g, 'FIRMA A RUEGO', C.fir[0] + 80, mid(3), t, T(8, 'constancia'), 1.1, 26);
  // row 4: person with a disability
  hand(g, '43987654', C.ced[0] + 30, mid(4), t, T(9, 'registra'), 1.0);
  hand(g, 'ANA TORRES', C.nom[0] + 30, mid(4), t, T(9, 'nombres'), 1.0);
  hand(g, 'DISCAPACIDAD FÍSICA', C.fir[0] + 20, mid(4), t, T(9, 'constancia'), 1.4, 26);
}

// ---------------- camera over the form ----------------
const VX = 40, VY = 292, VW = 1000, VH = 720;
const OV = [.48, 1000, 640];
const KF = () => [[0, ...OV], [CUT(3) - .2, .85, 1000, 437], [CUT(4) - .2, .5, 1000, 790], [CUT(5) - .2, 1.5, 360, 735], [CUT(6) - .2, 1.3, 900, 735],
  [CUT(7) - .2, 1.5, 1740, 735], [T(7, 'Un') - .4, .62, 1190, 770], [CUT(8) - .2, 1.5, 1740, 770], [T(8, 'pedir') - .3, .62, 1190, 790],
  [T(8, 'constancia') - .3, 1.4, 1750, 790], [CUT(9) - .2, .62, 1190, 810], [T(9, 'constancia') - .3, 1.4, 1750, 820]];
const KEYS = KF();
function cam(t) {
  let i = 0; for (let k = 0; k < KEYS.length; k++) if (t >= KEYS[k][0]) i = k;
  const cur = KEYS[i], prv = KEYS[Math.max(0, i - 1)], k = i ? E.sss(cur[0], cur[0] + .9, t) : 1;
  // interpolate in log-scale for a natural zoom
  const s = Math.exp(lerp(Math.log(prv[1]), Math.log(cur[1]), k));
  return { s, cx: lerp(prv[2], cur[2], k), cy: lerp(prv[3], cur[3], k) };
}
function viewer(t, o) {
  if (o <= 0) return;
  drawForm(t);
  const { s, cx, cy } = cam(t);
  ctx.save(); ctx.globalAlpha = o;
  ctx.shadowColor = 'rgba(15,26,51,.16)'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#e9ecf2'; ctx.beginPath(); ctx.roundRect(VX, VY, VW, VH, 22); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); ctx.beginPath(); ctx.roundRect(VX, VY, VW, VH, 22); ctx.clip();
  ctx.translate(VX + VW / 2 - cx * s, VY + VH / 2 - cy * s); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = 20 / s; ctx.drawImage(work, 0, 0); ctx.shadowColor = 'transparent';
  ctx.restore();
  ctx.strokeStyle = '#d3d9e4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(VX, VY, VW, VH, 22); ctx.stroke();
  const eo = ss(T(5, 'escriba') - .3, T(5, 'escriba'), t);
  if (eo > 0) { ctx.globalAlpha = o * eo; ctx.fillStyle = '#fff4d6'; ctx.beginPath(); ctx.roundRect(VX + VW - 236, VY + 22, 210, 54, 27); ctx.fill();
    ctx.strokeStyle = '#e0b44a'; ctx.stroke(); ctx.font = `800 26px ${F}`; ctx.fillStyle = '#8a6100'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DATOS DE EJEMPLO', VX + VW - 131, VY + 50); }
  ctx.restore();
}

// ---------------- screen-space UI ----------------
const steps = [[0, '', 'Formulario de recolección de apoyos'], [1, 'ANTES DE EMPEZAR', 'Una hoja: solo el frente'], [2, 'ANTES DE EMPEZAR', 'Información ya impresa'],
  [3, 'ANTES DE EMPEZAR', 'Lea los datos del candidato'], [4, 'ANTES DE EMPEZAR', 'Un renglón por ciudadano'], [5, 'PASO 1 DE 3', 'Número de cédula'],
  [6, 'PASO 2 DE 3', 'Nombres y apellidos'], [7, 'PASO 3 DE 3', 'Firma'], [8, 'CASO ESPECIAL', 'Firma a ruego'], [9, 'CASO ESPECIAL', 'Persona con discapacidad'],
  [10, 'ATENCIÓN', 'Errores frecuentes'], [11, 'IMPORTANTE', 'Validación y datos personales'], [12, '', 'Gracias por su apoyo']];
function header(t) {
  ctx.fillStyle = '#f3f5f9'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, 262); ctx.fillStyle = '#dfe4ee'; ctx.fillRect(0, 262, W, 2);
  ctx.fillStyle = BLUE; ctx.fillRect(60, 64, 8, 40);
  ctx.font = `700 30px ${F}`; ctx.fillStyle = MUTED; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('GUÍA · FORMULARIO DE APOYOS', 86, 86);
  let i = 0; for (let k = 0; k < steps.length; k++) if (t >= CUT(steps[k][0])) i = k;
  const [seg, lab, title] = steps[i]; const a = i ? CUT(seg) : 0, o = ss(a, a + .35, t), dy = (1 - o) * 16;
  ctx.save(); ctx.globalAlpha = o;
  if (lab) { ctx.font = `800 34px ${F}`; ctx.fillStyle = lab === 'ATENCIÓN' ? RED : BLUE; ctx.fillText(lab, 60, 152 + dy); }
  ctx.font = `700 ${lab ? 60 : 54}px ${F}`; ctx.fillStyle = NAVY; ctx.fillText(title, 60, (lab ? 210 : 180) + dy);
  ctx.restore();
  ctx.fillStyle = '#dfe4ee'; ctx.fillRect(60, 250, 960, 8); ctx.fillStyle = BLUE; ctx.fillRect(60, 250, 960 * clamp(t / (END - .6)), 8);
}
function icon(kind, x, y, r = 26) {
  ctx.save(); ctx.lineCap = ctx.lineJoin = 'round';
  if (kind === 'ok' || kind === 'no') {
    ctx.fillStyle = kind === 'ok' ? GREEN : RED; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = r * .2; ctx.beginPath();
    if (kind === 'ok') { ctx.moveTo(x - r * .42, y + r * .02); ctx.lineTo(x - r * .1, y + r * .34); ctx.lineTo(x + r * .45, y - r * .32); }
    else { ctx.moveTo(x - r * .34, y - r * .34); ctx.lineTo(x + r * .34, y + r * .34); ctx.moveTo(x + r * .34, y - r * .34); ctx.lineTo(x - r * .34, y + r * .34); }
    ctx.stroke();
  } else { ctx.fillStyle = BLUE; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.font = `800 ${r * 1.15}px ${F}`; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(kind, x, y + 2); }
  ctx.restore();
}
function card(x, y, w, h, o) { ctx.save(); ctx.globalAlpha = o; ctx.shadowColor = 'rgba(15,26,51,.10)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 24); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.strokeStyle = '#dfe4ee'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
function textLines(txt, x, y, maxW, font, col, lh) { ctx.font = font; ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; const ls = wrap(ctx, txt, maxW); ls.forEach((l, k) => ctx.fillText(l, x, y + k * lh)); return ls.length; }
// callouts under the viewer: [seg, title, [[icon, text, seg, word]...]]
const CALL = [
  [0, 'Guía paso a paso', [['1', 'Qué viene impreso y qué no se toca', 0, 'explicamos'], ['2', 'Cómo llenar cada casilla de su renglón', 0, 'paso'], ['3', 'Casos especiales y errores que debe evitar', 0, 'correctamente']]],
  [2, 'Esta parte ya viene impresa', [['ok', 'Datos del grupo significativo de ciudadanos', 2, 'grupo'], ['ok', 'Nombre del aspirante a la candidatura', 2, 'aspirante'], ['no', 'Esta sección no se modifica', 2, 'modifica']]],
  [3, 'Antes de firmar', [['1', 'Solicite la información del candidato', 3, 'solicite'], ['2', 'Léala con atención antes de firmar', 3, 'lea']]],
  [4, 'Un renglón por ciudadano', [['ok', 'De su propio puño y letra', 4, 'puño'], ['ok', 'Letra legible y clara', 4, 'legible'], ['no', 'Sin borrones ni tachones', 4, 'borrones']]],
  [5, 'Casilla «Núm. de cédula»', [['ok', 'Escriba el número completo', 5, 'completo'], ['ok', 'Use números claros', 5, 'claros']]],
  [6, 'Casilla «Nombres y apellidos»', [['ok', 'Escriba en letras MAYÚSCULAS', 6, 'mayúsculas'], ['ok', 'Puede usar cualquiera de sus nombres', 6, 'cualquiera'], ['ok', 'Siempre su primer apellido', 6, 'primer']]],
  [7, 'Casilla «Firma»', [['ok', 'Firme usted mismo', 7, 'firme'], ['no', 'Un renglón sin firma no cuenta como apoyo', 7, 'renglón']]],
  [8, 'Si la persona no sabe escribir', [['1', 'Coloca su huella dactilar legible en la casilla de firma', 8, 'huella'], ['2', 'Otra persona puede registrar sus datos', 8, 'registre'], ['3', 'Se deja constancia: «firma a ruego»', 8, 'constancia']]],
  [9, 'Si no puede escribir ni colocar su huella', [['1', 'El responsable de la recolección registra nombres, apellidos y cédula', 9, 'registra'], ['2', 'En la casilla de firma anota el tipo de discapacidad', 9, 'constancia']]],
];
function callout(t, vo) {
  let c = null; for (const k of CALL) if (t >= CUT(k[0]) && (k[0] === 0 ? t < CUT(1) : true)) c = k;
  if (!c) return; const segEnd = c[0] === 0 ? CUT(1) : c[0] === 9 ? CUT(10) : CUT(c[0] + 1);
  if (t >= segEnd || (c[0] === 0 && t >= CUT(1))) return;
  const o = vo * win(CUT(c[0]) + (c[0] ? 0 : .4), segEnd + .2, t, .3), Y = 1046;
  card(40, Y, 1000, 560, o); if (o <= 0) return;
  ctx.save(); ctx.globalAlpha = o; ctx.font = `700 44px ${F}`; ctx.fillStyle = NAVY; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(c[1], 90, Y + 70);
  ctx.fillStyle = '#e6eaf2'; ctx.fillRect(90, Y + 112, 900, 2);
  let y = Y + 180;
  for (const [ic, txt, sg, w] of c[2]) {
    const a = T(sg, w) - .1, q = easeOut(a, a + .4, t); if (q <= 0) { y += 120; continue; }
    ctx.save(); ctx.globalAlpha = o * q; ctx.translate((1 - q) * 24, 0); icon(ic, 125, y);
    const n = textLines(txt, 175, y, 800, `500 40px ${F}`, ic === 'no' ? '#8f2222' : NAVY, 50); ctx.restore(); y += 70 + n * 50;
  }
  ctx.restore();
}
// mini drawing of a form for the front/back scene
function sheets(t) {
  const a = CUT(1) - .1, b = CUT(2) + .1, o = win(a, b, t, .4); if (o <= 0) return;
  const w = 860, h = w * FH / FW, x = 110;
  ctx.save(); ctx.globalAlpha = o;
  const y1 = 330 + (1 - easeOut(a, a + .6, t)) * 40;
  ctx.shadowColor = 'rgba(15,26,51,.18)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10; ctx.drawImage(base, x, y1, w, h); ctx.shadowColor = 'transparent';
  pill('FRENTE · se diligencia', x - 20, y1 - 20, GREEN, 1);
  const ob = easeOut(T(1, 'atrás') - .2, T(1, 'atrás') + .4, t);
  if (ob > 0) {
    const y2 = 1010 + (1 - ob) * 50; ctx.globalAlpha = o * ob;
    ctx.shadowColor = 'rgba(15,26,51,.18)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10; ctx.fillStyle = '#fff'; ctx.fillRect(x, y2, w, h); ctx.shadowColor = 'transparent';
    ctx.font = `800 24px ${F}`; ctx.fillStyle = '#9aa1ae'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let k = 0; k < 6; k++) ctx.fillText('MANTENER COMO ESPACIO EN BLANCO; NO DILIGENCIAR.', x + w / 2, y2 + 90 + k * 75);
    pill('RESPALDO · en blanco', x - 20, y2 - 20, RED, 1);
    const os = ss(T(1, 'nada') - .25, T(1, 'nada') + .1, t);
    if (os > 0) { ctx.save(); ctx.translate(x + w / 2, y2 + h / 2); ctx.rotate(-.12); ctx.scale(1.4 - .4 * os, 1.4 - .4 * os); ctx.globalAlpha = o * os;
      ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 18); ctx.stroke();
      ctx.font = `900 72px ${F}`; ctx.fillStyle = RED; ctx.fillText('NO ESCRIBIR', 0, 4); ctx.restore(); }
  }
  ctx.globalAlpha = o * easeOut(T(1, 'oficio') - .3, T(1, 'oficio') + .2, t);
  const cw = 640; ctx.fillStyle = NAVY; ctx.beginPath(); ctx.roundRect(W / 2 - cw / 2, 905, cw, 66, 33); ctx.fill();
  ctx.font = `700 34px ${F}`; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Una sola hoja · tamaño oficio', W / 2, 939);
  ctx.restore();
}
function pill(txt, x, y, col, o) { ctx.save(); ctx.globalAlpha *= o; ctx.font = `800 30px ${F}`; const w = ctx.measureText(txt).width + 50; ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, w, 56, 28); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x + 25, y + 29); ctx.restore(); }
// common mistakes: 2 x 2 cards
function mistakes(t) {
  const a = CUT(10) - .1, b = CUT(11) + .1, o = win(a, b, t, .35); if (o <= 0) return;
  const items = [['Renglón sin firma', 'firma'], ['Nombres en minúscula', 'minúscula'], ['Números poco claros', 'números'], ['Borrones o tachones', 'borrones']];
  items.forEach(([title, w], k) => {
    const q = easeOut(T(10, w) - .15, T(10, w) + .35, t); if (q <= 0) return;
    const x = 40 + (k % 2) * 510, y = 300 + Math.floor(k / 2) * 650 + (1 - q) * 30, cw = 490, ch = 620;
    ctx.save(); ctx.globalAlpha = o * q; card(x, y, cw, ch, 1);
    icon('no', x + 70, y + 74, 34); textLines(title, x + 122, y + 58, 340, `700 38px ${F}`, NAVY, 44);
    // sample box
    const bx = x + 35, by = y + 200, bw = cw - 70, bh = 330; ctx.fillStyle = '#f7f8fb'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 16); ctx.fill(); ctx.strokeStyle = '#dfe4ee'; ctx.lineWidth = 2; ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    if (k === 0) {
      ctx.font = `600 22px ${F}`; ctx.fillStyle = MUTED; ctx.fillText('Nombres', bx + 30, by + 50); ctx.fillText('Firma', bx + 30, by + 190);
      ctx.font = '40px Hand'; ctx.fillStyle = INK; ctx.fillText('CARLOS RUIZ', bx + 30, by + 100);
      ctx.setLineDash([12, 10]); ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.strokeRect(bx + 30, by + 220, bw - 60, 80); ctx.setLineDash([]);
      ctx.font = `700 26px ${F}`; ctx.fillStyle = RED; ctx.textAlign = 'center'; ctx.fillText('vacía', bx + bw / 2, by + 260);
    } else if (k === 1) {
      ctx.font = '44px Hand'; ctx.fillStyle = INK; ctx.fillText('maría gómez', bx + 40, by + 90); icon('no', bx + bw - 50, by + 90, 22);
      ctx.fillStyle = '#e6eaf2'; ctx.fillRect(bx + 30, by + 165, bw - 60, 2);
      ctx.font = '44px Hand'; ctx.fillStyle = INK; ctx.fillText('MARÍA GÓMEZ', bx + 40, by + 245); icon('ok', bx + bw - 50, by + 245, 22);
    } else if (k === 2) {
      ctx.save(); ctx.font = '48px Hand'; ctx.fillStyle = INK; const s = '1z3?S6'; let xx = bx + 40;
      for (let j = 0; j < s.length; j++) { ctx.save(); ctx.translate(xx, by + 95); ctx.rotate((j % 2 ? .25 : -.2)); ctx.filter = 'blur(1.5px)'; ctx.fillText(s[j], 0, 0); ctx.restore(); xx += 44; }
      ctx.restore(); icon('no', bx + bw - 50, by + 90, 22); ctx.fillStyle = '#e6eaf2'; ctx.fillRect(bx + 30, by + 165, bw - 60, 2);
      ctx.font = '44px Hand'; ctx.fillStyle = INK; ctx.fillText('1234567890', bx + 40, by + 245); icon('ok', bx + bw - 50, by + 245, 22);
    } else {
      ctx.font = '44px Hand'; ctx.fillStyle = INK; ctx.fillText('MARIA GOMES', bx + 40, by + 120);
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); for (let j = 0; j <= 40; j++) { const xx = bx + 40 + j * 8.5, yy = by + 120 + (j % 2 ? -18 : 18); j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
      ctx.font = `600 28px ${F}`; ctx.fillStyle = MUTED; textLines('Si se equivoca, use un renglón nuevo.', bx + 30, by + 230, bw - 60, `600 28px ${F}`, MUTED, 36);
    }
    ctx.restore();
  });
}
function legal(t) {
  const a = CUT(11) - .1, b = CUT(12) + .1, o = win(a, b, t, .35); if (o <= 0) return;
  const rows = [['Validación', 'La información se valida con la base de datos de la Registraduría.', 'valida', 'db'],
    ['Protección de datos', 'Los datos personales se tratan conforme a la Ley 1581 de 2012.', 'datos', 'shield']];
  rows.forEach(([title, txt, w, ic], k) => {
    const q = easeOut(T(11, w) - .2, T(11, w) + .3, t); if (q <= 0) return;
    const y = 330 + k * 640 + (1 - q) * 30; ctx.save(); ctx.globalAlpha = o * q; card(60, y, 960, 580, 1);
    const cx = 540, cy = y + 170; ctx.fillStyle = '#e8f0fc'; ctx.beginPath(); ctx.arc(cx, cy, 100, 0, 7); ctx.fill(); ctx.strokeStyle = BLUE; ctx.lineWidth = 8; ctx.lineJoin = 'round';
    if (ic === 'db') { for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.ellipse(cx, cy - 40 + j * 38, 50, 16, 0, 0, Math.PI * (j ? 1 : 2)); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(cx - 50, cy - 40); ctx.lineTo(cx - 50, cy + 36); ctx.moveTo(cx + 50, cy - 40); ctx.lineTo(cx + 50, cy + 36); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(cx, cy - 58); ctx.lineTo(cx + 48, cy - 38); ctx.quadraticCurveTo(cx + 46, cy + 30, cx, cy + 58); ctx.quadraticCurveTo(cx - 46, cy + 30, cx - 48, cy - 38); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 20, cy + 2); ctx.lineTo(cx - 4, cy + 18); ctx.lineTo(cx + 22, cy - 14); ctx.stroke(); }
    ctx.font = `700 46px ${F}`; ctx.fillStyle = NAVY; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(title, cx, y + 340);
    ctx.font = `500 38px ${F}`; ctx.fillStyle = MUTED; wrap(ctx, txt, 820).forEach((l, j) => ctx.fillText(l, cx, y + 420 + j * 50));
    ctx.restore();
  });
}
function outro(t) {
  const a = CUT(12) - .1; if (t < a) return; const o = ss(a, a + .5, t);
  ctx.save(); ctx.globalAlpha = o; card(60, 330, 960, 1250, 1);
  ctx.font = `700 50px ${F}`; ctx.fillStyle = NAVY; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('Resumen', 120, 430);
  ctx.fillStyle = '#e6eaf2'; ctx.fillRect(120, 480, 840, 2);
  const items = ['Cédula completa, con números claros', 'Nombres en MAYÚSCULAS y su primer apellido', 'Su propia firma, sin borrones', 'El respaldo de la hoja, en blanco'];
  items.forEach((it, k) => { const q = ss(a + .3 + k * .25, a + .7 + k * .25, t), y = 590 + k * 170; ctx.save(); ctx.globalAlpha = o * q; ctx.translate((1 - q) * 20, 0);
    icon(String(k + 1), 160, y, 36); textLines(it, 225, y - (ctx.measureText(it).width > 700 ? 24 : 0), 720, `500 42px ${F}`, NAVY, 50); ctx.restore(); });
  const q = ss(a + 1.6, a + 2.1, t); ctx.globalAlpha = o * q; ctx.fillStyle = BLUE; ctx.beginPath(); ctx.roundRect(120, 1330, 840, 170, 24); ctx.fill();
  ctx.font = `800 52px ${F}`; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('¡Gracias por su apoyo!', 540, 1415);
  ctx.restore();
}
// phrase subtitles in a box (break at punctuation, max ~7 words)
const FN = new Set(['de', 'la', 'el', 'y', 'su', 'con', 'en', 'a', 'al', 'para', 'que', 'los', 'las', 'se', 'por', 'del', 'un', 'una', 'sus', 'ni', 'o']);
const chunks = []; { let cur = [];
  WD.forEach((w, i) => { cur.push(w); const nx = WD[i + 1]; if (!nx || nx.seg !== w.seg || /[,.:;]$/.test(w.w) || (cur.length >= 6 && !FN.has(w.w.toLowerCase()))) { chunks.push(cur); cur = []; } }); }
function subs(t) {
  const i = chunks.findIndex((c, k) => t >= c[0].s - .05 && t < (chunks[k + 1] ? Math.min(chunks[k + 1][0].s - .05, c[c.length - 1].e + .8) : c[c.length - 1].e + .8));
  if (i < 0) return; const c = chunks[i]; const txt = c.map(w => w.w).join(' ');
  ctx.font = `600 50px ${F}`; const words = txt.split(' '), lines = ['']; for (const w of words) { const tr = (lines[lines.length - 1] + ' ' + w).trim(); if (ctx.measureText(tr).width > 900 && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tr; }
  const bw = Math.max(...lines.map(l => ctx.measureText(l).width)) + 70, bh = lines.length * 64 + 40, y = 1760;
  ctx.fillStyle = 'rgba(15,26,51,.92)'; ctx.beginPath(); ctx.roundRect(W / 2 - bw / 2, y - bh / 2, bw, bh, 18); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, k) => ctx.fillText(l, W / 2, y - (lines.length - 1) * 32 + k * 64 + 2));
}

E.run({
  duration: END, sets: { X: new THREE.Group() }, shots: [{ a: 0, b: END + 1, set: 'X', env: null, update: () => {} }], words: WD,
  render: () => {},
  overlay: (t) => {
    header(t);
    const vo = Math.max(win(.2, CUT(1) + .1, t, .45), win(CUT(2) - .1, CUT(10) + .1, t, .4));
    viewer(t, vo); callout(t, 1); sheets(t); mistakes(t); legal(t); outro(t);
  },
  caption: (t) => subs(t),
});
