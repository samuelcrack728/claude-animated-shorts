// CÓMO CARGAR FIRMAS — versión didáctica limpia: sin personajes ni mundo 3D, solo el celular,
// el dedo, los pasos numerados y el subtítulo. Usa la misma voz/tiempos que firmas.js.
import * as E from './engine.js';
import * as L from './look.js';
import * as K from './kit.js';
import * as U from './firmas_ui.js';
const { THREE, ss, easeOut, backOut, lerp, clamp, ctx, W, H } = E;
await L.loadFont();
const { WD, T, SEG, CUT, END } = await K.timing('firmas');
const TL = U.makeTimeline({ T, SEG });
const F = 'Inter, Arial, sans-serif';

const scr = document.createElement('canvas'); scr.width = U.SW; scr.height = U.SH; const sg = scr.getContext('2d');
const VX = 70, VY = 300, VW = 940, VH = 1340; // phone viewport
const FIT = VH / (U.SH + 90), ZOOM = 1.0;
// [segment start, zoom, focus-y]
const views = [[0, FIT, U.SH / 2], [1, ZOOM, 880], [2, ZOOM, 1040], [3, ZOOM, 1250], [4, FIT, U.SH / 2], [5, ZOOM, 1150], [6, ZOOM, 850], [7, .8, 975], [8, FIT, U.SH / 2]];
const steps = [[0, 'GUÍA', 'Cómo cargar firmas'], [1, '1', 'Ingresa tu cédula'], [2, '2', 'Regístrate'], [4, '3', 'Carga cada firma'], [6, '4', 'Mira tu contador'], [7, '5', 'Comparte tu enlace'], [8, '✓', '¡Súmate con tu firma!']];

function view(t) {
  let i = 0; for (let k = 0; k < views.length; k++) if (t >= CUT(views[k][0]) - .3) i = k;
  const cur = views[i], prv = views[Math.max(0, i - 1)];
  const k = i ? E.sss(CUT(cur[0]) - .3, CUT(cur[0]) + .45, t) : 1;
  return { s: lerp(prv[1], cur[1], k), fy: lerp(prv[2], cur[2], k) };
}
function bg(t) {
  const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f6f9ff'); gr.addColorStop(1, '#dde8fa');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(59,140,245,.10)';
  for (let y = 40; y < H; y += 60) for (let x = 30 + ((y / 60) % 2) * 30; x < W; x += 60) { ctx.beginPath(); ctx.arc(x, y + (t * 8) % 60, 3, 0, 7); ctx.fill(); }
}
function header(t) {
  let i = 0; for (let k = 0; k < steps.length; k++) if (t >= CUT(steps[k][0])) i = k;
  const [seg, badge, title] = steps[i]; const a = i ? CUT(seg) : 0, p = backOut(a, a + .35, t), o = clamp((t - a) / .2);
  ctx.save(); ctx.globalAlpha = o; ctx.translate(W / 2, 170); ctx.scale(.85 + .15 * p, .85 + .15 * p);
  ctx.font = `800 64px ${F}`; const tw = ctx.measureText(title).width; const bw = badge.length > 1 ? 170 : 104, tot = bw + 24 + tw;
  let x = -tot / 2;
  ctx.shadowColor = 'rgba(30,60,120,.25)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  ctx.beginPath(); ctx.roundRect(x, -52, bw, 104, 52); ctx.fillStyle = badge === '✓' ? '#1aa34a' : '#3b8cf5'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.font = `900 ${badge.length > 1 ? 46 : 60}px ${F}`; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(badge, x + bw / 2, 3);
  ctx.font = `800 64px ${F}`; ctx.fillStyle = '#0f1a33'; ctx.textAlign = 'left'; ctx.fillText(title, x + bw + 24, 3);
  ctx.restore();
  // progress dots (steps 1-5)
  const n = Math.min(5, Math.max(0, i)); for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(W / 2 - 100 + k * 50, 262, k < n ? 12 : 9, 0, 7); ctx.fillStyle = k < n ? '#3b8cf5' : '#b9c7e2'; ctx.fill(); }
}
function phone(t) {
  const { s, fy } = view(t); const enter = easeOut(0, .7, t);
  U.drawScreen(sg, TL.state(t));
  ctx.save(); ctx.beginPath(); ctx.roundRect(VX, VY, VW, VH, 48); ctx.clip();
  ctx.fillStyle = 'rgba(15,26,51,.06)'; ctx.fillRect(VX, VY, VW, VH);
  const ox = VX + VW / 2 - U.SW / 2 * s, oy = VY + VH / 2 - fy * s + (1 - enter) * 900;
  ctx.translate(ox, oy); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(15,26,51,.35)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 20;
  ctx.beginPath(); ctx.roundRect(-34, -34, U.SW + 68, U.SH + 68, 110); ctx.fillStyle = '#10121a'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, U.SW, U.SH, 80); ctx.clip(); ctx.drawImage(scr, 0, 0); ctx.restore();
  ctx.restore();
  const fg = TL.finger(t);
  ctx.save(); ctx.beginPath(); ctx.rect(0, VY, W, VH + 40); ctx.clip();
  U.drawHand(ctx, ox + fg.x * s, oy + fg.y * s, Math.max(.75, s) * 1.05, fg.press, fg.vis * (1 - ss(CUT(8), CUT(8) + .3, t)));
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.roundRect(VX, VY, VW, VH, 48); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(59,140,245,.35)'; ctx.stroke(); ctx.restore();
}
function extras(t) {
  const tSuma = T(6, 'suma');
  if (t > tSuma && t < CUT(7)) E.bigText('+1', W / 2 + 370, 440, 140, { scale: backOut(tSuma, tSuma + .3, t), color: '#1aa34a' });
  const tW = T(7, 'whatsapp');
  if (t > tW - .1 && t < CUT(8) + .2) { // generic green share bubble
    const p = backOut(tW - .1, tW + .25, t), o = 1 - ss(CUT(8), CUT(8) + .2, t);
    ctx.save(); ctx.globalAlpha = o; ctx.translate(W / 2 + 170, 1380); ctx.scale(p, p);
    ctx.beginPath(); ctx.arc(0, 0, 130, 0, 7); ctx.moveTo(-70, 90); ctx.lineTo(-110, 140); ctx.lineTo(-20, 115); ctx.fillStyle = '#25d366'; ctx.fill();
    ctx.lineWidth = 10; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.font = `800 40px ${F}`; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Compartir', 0, 4); ctx.restore();
  }
  if (t > CUT(8)) { // outro checklist
    const items = ['Cédula', 'Registro', 'Cargar firmas', 'Compartir enlace']; const a = CUT(8);
    ctx.save(); ctx.globalAlpha = ss(a, a + .3, t) * .97; ctx.fillStyle = '#f6f9ff'; ctx.beginPath(); ctx.roundRect(140, 560, 800, 620, 40); ctx.fill(); ctx.restore();
    items.forEach((s, i) => {
      const p = backOut(a + .2 + i * .25, a + .5 + i * .25, t); if (p <= 0) return;
      ctx.save(); ctx.translate(220, 660 + i * 135); ctx.scale(p, p);
      ctx.beginPath(); ctx.arc(0, 0, 42, 0, 7); ctx.fillStyle = '#1aa34a'; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-18, 2); ctx.lineTo(-5, 16); ctx.lineTo(20, -14); ctx.stroke();
      ctx.font = `700 60px ${F}`; ctx.fillStyle = '#0f1a33'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, 80, 4); ctx.restore();
    });
  }
}

const shots = [{ a: 0, b: END + 1, set: 'X', env: null, update: () => {} }];
E.run({
  duration: END, sets: { X: new THREE.Group() }, shots, words: WD,
  render: () => {},
  overlay: (t) => { bg(t); header(t); phone(t); extras(t); },
  caption: (t) => L.drawWord(WD, t, 1780, { size: 104 }),
});
