// REGISTRO DE FIRMAS — versión institucional (sobria) para publicación oficial: fondo neutro, encabezado
// "Paso N de 5", subtítulos por frase en caja, voz formal (usted). Pantallas: firmas_ui.js.
import * as E from './engine.js';
import * as K from './kit.js';
import * as U from './firmas_ui.js';
const { THREE, ss, easeOut, lerp, clamp, ctx, W, H } = E;
const { WD, T, SEG, SEGE, CUT, END } = await K.timing('firmas_serio');
const TL = U.makeTimeline({ T, SEG }, { escribe: 'escriba', aceptas: 'acepte', copias: 'copiar', fin: 'gracias' });
const F = 'Inter, Arial, sans-serif', NAVY = '#0f1a33', BLUE = '#2563c9', MUTED = '#5d6782';

const scr = document.createElement('canvas'); scr.width = U.SW; scr.height = U.SH; const sg = scr.getContext('2d');
const VX = 70, VY = 300, VW = 940, VH = 1290;
const FIT = VH / (U.SH + 90);
const views = [[0, FIT, U.SH / 2], [1, 1.0, 880], [2, 1.0, 1040], [3, 1.0, 1250], [4, FIT, U.SH / 2], [5, 1.0, 1150], [6, 1.0, 760], [7, .8, 975], [8, FIT, U.SH / 2]];
const steps = [[0, '', 'Registro de firmas paso a paso'], [1, 'PASO 1 DE 5', 'Ingrese su cédula'], [2, 'PASO 2 DE 5', 'Complete su registro'], [4, 'PASO 3 DE 5', 'Cargue cada firma'], [6, 'PASO 4 DE 5', 'Verifique el contador'], [7, 'PASO 5 DE 5', 'Comparta su enlace'], [8, '', 'Gracias por su participación']];

function view(t) {
  let i = 0; for (let k = 0; k < views.length; k++) if (t >= CUT(views[k][0]) - .3) i = k;
  const cur = views[i], prv = views[Math.max(0, i - 1)];
  const k = i ? E.sss(CUT(cur[0]) - .3, CUT(cur[0]) + .6, t) : 1;
  return { s: lerp(prv[1], cur[1], k), fy: lerp(prv[2], cur[2], k) };
}
function header(t) {
  ctx.fillStyle = '#f3f5f9'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, 262); ctx.fillStyle = '#dfe4ee'; ctx.fillRect(0, 262, W, 2);
  ctx.fillStyle = BLUE; ctx.fillRect(60, 64, 8, 40);
  ctx.font = `700 30px ${F}`; ctx.fillStyle = MUTED; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('GUÍA DE REGISTRO DE FIRMAS', 86, 86);
  let i = 0; for (let k = 0; k < steps.length; k++) if (t >= CUT(steps[k][0])) i = k;
  const [seg, lab, title] = steps[i]; const a = i ? CUT(seg) : 0, o = ss(a, a + .35, t), dy = (1 - o) * 16;
  ctx.save(); ctx.globalAlpha = o;
  if (lab) { ctx.font = `800 34px ${F}`; ctx.fillStyle = BLUE; ctx.fillText(lab, 60, 152 + dy); }
  ctx.font = `700 ${lab ? 60 : 56}px ${F}`; ctx.fillStyle = NAVY; ctx.fillText(title, 60, (lab ? 210 : 180) + dy);
  ctx.restore();
  // 5-part progress bar
  const n = steps[i][1] ? +steps[i][1].split(' ')[1] : (i ? 5 : 0);
  for (let k = 0; k < 5; k++) { ctx.fillStyle = k < n ? BLUE : '#dfe4ee'; ctx.fillRect(60 + k * 196, 250, 184, 8); }
}
function phone(t) {
  const { s, fy } = view(t); const enter = easeOut(0, .9, t);
  U.drawScreen(sg, TL.state(t));
  ctx.save(); ctx.beginPath(); ctx.rect(0, VY, W, VH); ctx.clip(); ctx.globalAlpha = enter;
  const ox = VX + VW / 2 - U.SW / 2 * s, oy = VY + VH / 2 - fy * s + (1 - enter) * 60;
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(15,26,51,.22)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 16;
  ctx.beginPath(); ctx.roundRect(-30, -30, U.SW + 60, U.SH + 60, 100); ctx.fillStyle = '#1a1d26'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, U.SW, U.SH, 76); ctx.clip(); ctx.drawImage(scr, 0, 0); ctx.restore();
  ctx.restore();
  const fg = TL.finger(t);
  U.drawHand(ctx, ox + fg.x * s, oy + fg.y * s, Math.max(.75, s), fg.press, fg.vis * (1 - ss(CUT(8), CUT(8) + .3, t)), true);
  ctx.restore();
}
function outro(t) {
  const a = CUT(8); if (t < a) return; const o = ss(a, a + .5, t);
  ctx.save(); ctx.globalAlpha = o; ctx.fillStyle = '#f3f5f9'; ctx.fillRect(0, VY - 30, W, VH + 60);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(80, 380, 920, 1060, 28); ctx.fill(); ctx.strokeStyle = '#dfe4ee'; ctx.lineWidth = 2; ctx.stroke();
  ctx.font = `700 46px ${F}`; ctx.fillStyle = NAVY; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('Resumen', 140, 470);
  const items = ['Ingrese su cédula', 'Complete su registro', 'Cargue cada firma y guarde', 'Verifique el contador', 'Comparta su enlace'];
  items.forEach((it, k) => {
    const q = ss(a + .3 + k * .18, a + .6 + k * .18, t), y = 590 + k * 140;
    ctx.save(); ctx.globalAlpha = o * q; ctx.translate((1 - q) * 20, 0);
    ctx.beginPath(); ctx.arc(175, y, 36, 0, 7); ctx.fillStyle = BLUE; ctx.fill();
    ctx.font = `800 36px ${F}`; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(String(k + 1), 175, y + 2);
    ctx.font = `500 44px ${F}`; ctx.fillStyle = NAVY; ctx.textAlign = 'left'; ctx.fillText(it, 240, y + 2); ctx.restore();
  });
  ctx.fillStyle = '#dfe4ee'; ctx.fillRect(140, 1300, 800, 2);
  ctx.font = `500 34px ${F}`; ctx.fillStyle = MUTED; ctx.fillText('Ingrese en:', 140, 1355);
  ctx.font = `700 40px ${F}`; ctx.fillStyle = BLUE; ctx.fillText('firmas.nuevaeraantioquia.com', 140, 1400);
  ctx.restore();
}
// phrase subtitles in a box (break at punctuation, max 7 words)
const FN = new Set(['de', 'la', 'el', 'y', 'su', 'con', 'en', 'a', 'al', 'para', 'que', 'los', 'las', 'se', 'por']);
const chunks = []; { let cur = [];
  WD.forEach((w, i) => { cur.push(w); const nx = WD[i + 1]; if (!nx || nx.seg !== w.seg || /[,.:;]$/.test(w.w) || (cur.length >= 6 && !FN.has(w.w.toLowerCase()))) { chunks.push(cur); cur = []; } }); }
function subs(t) {
  const i = chunks.findIndex((c, k) => t >= c[0].s - .05 && t < (chunks[k + 1] ? Math.min(chunks[k + 1][0].s - .05, c[c.length - 1].e + .8) : c[c.length - 1].e + .8));
  if (i < 0) return; const c = chunks[i]; const txt = c.map(w => w.w).join(' ');
  ctx.font = `600 50px ${F}`; const words = txt.split(' '), lines = ['']; for (const w of words) { const tr = (lines[lines.length - 1] + ' ' + w).trim(); if (ctx.measureText(tr).width > 880 && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tr; }
  const bw = Math.max(...lines.map(l => ctx.measureText(l).width)) + 70, bh = lines.length * 64 + 40, y = 1745;
  ctx.fillStyle = 'rgba(15,26,51,.9)'; ctx.beginPath(); ctx.roundRect(W / 2 - bw / 2, y - bh / 2, bw, bh, 18); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, k) => ctx.fillText(l, W / 2, y - (lines.length - 1) * 32 + k * 64 + 2));
}

E.run({
  duration: END, sets: { X: new THREE.Group() }, shots: [{ a: 0, b: END + 1, set: 'X', env: null, update: () => {} }], words: WD,
  render: () => {},
  overlay: (t) => { header(t); phone(t); outro(t); },
  caption: (t) => subs(t),
});
