// Recreated phone screens of the signature site (login → registro → panel) and the narration-driven
// UI timeline shared by the two "firmas" videos. Logical screen: SW x SH; example data only.
export const SW = 900, SH = 1950;
const BG = '#070a1f', FIELD = '#1d2133', EDGE = '#2e3348', GREY = '#9a9fb2', BLUE = '#3b8cf5', F = 'Inter, Arial, sans-serif';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };

export const R = {
  login: { cedula: [50, 850, 800, 100], continuar: [50, 990, 800, 92] },
  registro: { nombre: [50, 750, 800, 90], telefono: [50, 930, 800, 90], municipio: [50, 1110, 800, 90], check: [50, 1268, 52, 52], registrar: [50, 1370, 800, 92] },
  panel: { card: [50, 150, 800, 460], count: [80, 330, 500, 50], copiar: [270, 410, 560, 76], cedula: [50, 700, 800, 90], nombre: [50, 860, 800, 90], municipio: [50, 1020, 800, 90], telefono: [50, 1180, 800, 90], telefono2: [50, 1340, 800, 90], guardar: [50, 1480, 800, 92] },
};
export const MUNIS = ['Medellín', 'Bello', 'Envigado', 'Itagüí', 'Sabaneta', 'Rionegro'];
export const center = (r) => [r[0] + r[2] / 2, r[1] + r[3] / 2];

function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function txt(g, s, x, y, size, col, w = 400, align = 'left') { g.font = `${w} ${size}px ${F}`; g.fillStyle = col; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); }

function logo(g, cy, s = 1) {
  g.save(); g.translate(SW / 2, cy); g.scale(s, s);
  g.fillStyle = BLUE; g.beginPath(); g.moveTo(-300, -75); g.lineTo(-195, -75); g.lineTo(-195, 10); g.lineTo(-215, 30); g.lineTo(-218, -45); g.lineTo(-240, -60); g.closePath(); g.fill();
  g.font = `800 190px ${F}`; g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('ERA', -170, 0);
  g.restore();
}
function field(g, r, label, val, ph, st, key) {
  const [x, y, w, h] = r; if (label) txt(g, label, x, y - 32, 34, '#fff', 500);
  rr(g, x, y, w, h, 18); g.fillStyle = FIELD; g.fill();
  const foc = st.focus === key;
  g.lineWidth = foc ? 6 : 2; g.strokeStyle = foc ? '#ffffff' : EDGE; g.stroke();
  if (st.glow === key) { g.save(); g.shadowColor = '#ffd23a'; g.shadowBlur = 30; rr(g, x - 6, y - 6, w + 12, h + 12, 22); g.lineWidth = 6; g.strokeStyle = 'rgba(255,210,58,.9)'; g.stroke(); g.restore(); }
  if (val) txt(g, val, x + 30, y + h / 2, 38, '#fff'); else txt(g, ph, x + 30, y + h / 2, 38, '#6f7488');
  if (foc && val !== undefined && (st.blink ?? 1) > .5) { g.font = `400 38px ${F}`; const cw = val ? g.measureText(val).width : 0; g.fillStyle = BLUE; g.fillRect(x + 32 + cw, y + 24, 4, h - 48); }
}
function select(g, r, label, val, st, key) {
  field(g, r, label, val, 'Selecciona un municipio', Object.assign({}, st, { focus: st.dd?.key === key && st.dd.a > .5 ? key : null }), key);
  const [x, y, w, h] = r; g.strokeStyle = '#c8cbd6'; g.lineWidth = 4; g.lineCap = 'round';
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + w - 60, y + h / 2 + s * 8); g.lineTo(x + w - 46, y + h / 2 + s * 22); g.lineTo(x + w - 32, y + h / 2 + s * 8); g.stroke(); }
}
function button(g, r, label, st, key, o = {}) {
  const [x, y, w, h] = r; const p = st.press?.[key] || 0;
  g.save(); g.translate(x + w / 2, y + h / 2); g.scale(1 - .05 * p, 1 - .05 * p); g.translate(-(x + w / 2), -(y + h / 2));
  rr(g, x, y, w, h, o.r ?? 18); g.fillStyle = o.bg || '#fff'; g.fill(); if (o.edge) { g.lineWidth = 2; g.strokeStyle = o.edge; g.stroke(); }
  if (p > 0) { g.globalAlpha = .25 * p; g.fillStyle = '#000'; g.fill(); g.globalAlpha = 1; }
  txt(g, label, x + w / 2, y + h / 2, o.size || 38, o.fg || '#111', 500, 'center');
  g.restore();
}
function statusBar(g) {
  txt(g, '3:43', 120, 62, 40, '#fff', 600);
  g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) g.fillRect(640 + i * 16, 74 - i * 9, 10, 12 + i * 9);
  rr(g, 740, 48, 70, 34, 10); g.fillStyle = '#5fd36a'; g.fill(); txt(g, '75', 775, 66, 26, '#0a2a10', 700, 'center');
}
function urlBar(g) {
  rr(g, 200, 1830, 500, 84, 42); g.fillStyle = '#1b2040'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#2c3360'; g.stroke();
  txt(g, 'nuevaeraantioquia.com', 450, 1872, 32, '#fff', 500, 'center');
  for (const cx of [130, 770]) { g.beginPath(); g.arc(cx, 1872, 46, 0, 7); g.fillStyle = '#1b2040'; g.fill(); g.stroke(); }
}

// st: {screen, f:{key:text}, focus, glow, check, press:{key:0..1}, count, toast:{text,a,col}, dd:{key,a,hi}, blink}
export function drawScreen(g, st) {
  g.fillStyle = BG; g.fillRect(0, 0, SW, SH); statusBar(g);
  const f = st.f || {};
  if (st.screen === 'login') {
    logo(g, 360); txt(g, 'Bienvenido', 50, 640, 62, '#fff', 700); txt(g, 'Ingresa tu cédula para comenzar', 50, 718, 36, GREY);
    field(g, R.login.cedula, 'Cédula', f.cedula, '12.345.678', st, 'cedula');
    button(g, R.login.continuar, 'Continuar', st, 'continuar');
  } else if (st.screen === 'registro') {
    logo(g, 270); txt(g, 'Registro', 50, 545, 62, '#fff', 700); txt(g, 'Completa tus datos para comenzar', 50, 622, 36, GREY);
    const r = R.registro;
    field(g, r.nombre, 'Nombre completo', f.nombre, 'Juan Pérez', st, 'nombre');
    field(g, r.telefono, 'Teléfono', f.telefono, '(300) 123 4567', st, 'telefono');
    select(g, r.municipio, 'Municipio', f.municipio, st, 'municipio');
    const [cx, cy, cw] = r.check; rr(g, cx, cy, cw, cw, 12); g.fillStyle = st.check ? BLUE : '#fff'; g.fill();
    if (st.check) { g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx + 12, cy + 27); g.lineTo(cx + 22, cy + 38); g.lineTo(cx + 41, cy + 14); g.stroke(); }
    if (st.glow === 'check') { g.save(); g.shadowColor = '#ffd23a'; g.shadowBlur = 30; rr(g, cx - 8, cy - 8, cw + 16, cw + 16, 16); g.lineWidth = 6; g.strokeStyle = 'rgba(255,210,58,.9)'; g.stroke(); g.restore(); }
    txt(g, 'He leído y acepto los', 130, cy + 26, 33, '#d8dbe5'); g.font = `400 33px ${F}`; const tx = 130 + g.measureText('He leído y acepto los ').width;
    txt(g, 'términos y condiciones', tx, cy + 26, 33, BLUE, 500); g.fillStyle = BLUE; g.fillRect(tx, cy + 46, g.measureText('términos y condiciones').width, 2);
    button(g, r.registrar, 'Registrarme y empezar', st, 'registrar');
    txt(g, 'Cancelar', SW / 2, 1545, 36, '#fff', 500, 'center');
  } else {
    const r = R.panel; const [x, y, w, h] = r.card;
    rr(g, x, y, w, h, 24); g.fillStyle = '#f2f2f4'; g.fill();
    txt(g, 'Cargando para:', 105, 225, 40, '#14161f', 700); txt(g, 'LAURA GÓMEZ', 105, 285, 44, BLUE, 800); txt(g, '(MEDELLÍN)', 445, 287, 32, '#6a6e7c');
    const bump = st.countPop || 0;
    g.save(); g.translate(105, 355); txt(g, 'Registros en esta sesión:', 0, 0, 34, '#4a4e5c'); g.font = `800 ${34 * (1 + .6 * bump)}px ${F}`; g.fillStyle = bump > .05 ? '#1aa34a' : '#14161f'; g.textAlign = 'left'; g.fillText(String(st.count ?? 0), 405, 0); g.restore();
    if (st.glow === 'count') { g.save(); g.shadowColor = '#ffd23a'; g.shadowBlur = 30; rr(g, 85, 325, 480, 60, 14); g.lineWidth = 5; g.strokeStyle = 'rgba(255,190,30,.95)'; g.stroke(); g.restore(); }
    button(g, r.copiar, 'Copiar enlace para referidos', st, 'copiar', { bg: BLUE, fg: '#fff', size: 34, r: 14 });
    if (st.glow === 'copiar') { g.save(); g.shadowColor = '#ffd23a'; g.shadowBlur = 30; rr(g, 262, 402, 576, 92, 18); g.lineWidth = 6; g.strokeStyle = 'rgba(255,210,58,.9)'; g.stroke(); g.restore(); }
    button(g, [480, 505, 350, 72], 'Cerrar sesión', st, 'cerrar', { bg: '#3a3a3e', fg: '#fff', size: 34, r: 14, edge: '#222' });
    field(g, r.cedula, 'Cédula', f.cedula, '12.345.678', st, 'cedula');
    field(g, r.nombre, 'Nombre completo', f.nombre, 'Juan Pérez', st, 'nombre');
    select(g, r.municipio, 'Municipio', f.municipio, st, 'municipio');
    field(g, r.telefono, 'Teléfono principal', f.telefono, '(300) 123 4567', st, 'telefono');
    field(g, r.telefono2, 'Teléfono secundario (opcional)', f.telefono2, '(300) 123 4567', st, 'telefono2');
    button(g, r.guardar, 'Guardar', st, 'guardar');
  }
  urlBar(g);
  // municipality list
  if (st.dd && st.dd.a > 0) {
    const r = R[st.screen][st.dd.key]; const n = MUNIS.length, ih = 82;
    const y0 = r[1] + r[3] + 12; g.save(); g.globalAlpha = st.dd.a; g.translate(0, (1 - st.dd.a) * -20);
    g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 30; rr(g, r[0], y0, r[2], n * ih + 16, 20); g.fillStyle = '#f4f5f8'; g.fill(); g.shadowColor = 'transparent';
    MUNIS.forEach((m, i) => {
      const yy = y0 + 8 + i * ih; if (i === st.dd.hi) { rr(g, r[0] + 8, yy, r[2] - 16, ih, 14); g.fillStyle = BLUE; g.fill(); }
      txt(g, m, r[0] + 36, yy + ih / 2, 38, i === st.dd.hi ? '#fff' : '#1a1c26', 500);
    });
    g.restore();
  }
  if (st.toast && st.toast.a > 0) {
    g.save(); g.globalAlpha = st.toast.a; g.font = `700 38px ${F}`; const tw = g.measureText(st.toast.text).width + 90;
    rr(g, SW / 2 - tw / 2, 1690 + (1 - st.toast.a) * 30, tw, 92, 46); g.fillStyle = st.toast.col || '#1aa34a'; g.fill();
    txt(g, st.toast.text, SW / 2, 1736 + (1 - st.toast.a) * 30, 38, '#fff', 700, 'center'); g.restore();
  }
}

// ---------- narration → UI state + finger ----------
const typed = (s, a, b, t) => t < a ? '' : s.slice(0, Math.round(s.length * clamp((t - a) / (b - a))));
const pulse = (t, t0) => (t > t0 - .05 && t < t0 + .35) ? Math.sin(clamp((t - t0 + .05) / .4) * Math.PI) : 0;
const fade = (t, a, b, k = .25) => clamp((t - a) / k) * clamp((b - t) / k);

export function makeTimeline({ T, SEG }, words = {}) {
  const w = Object.assign({ escribe: 'escribe', aceptas: 'aceptas', copias: 'copias', fin: 'entra' }, words);
  const tCont = T(1, 'continuar'), tReg = tCont + .45;
  const tEmp = T(3, 'registrarme'), tPan = T(3, 'empezar') + .45;
  const tGuard = T(5, 'guardar'), tSaved = tGuard + .35, tCopy = T(7, w.copias);
  const M1 = [T(2, 'municipio') - .1, T(2, 'antioquia') + .55], M2 = [T(5, 'municipio') - .1, T(5, 'teléfono') - .15];
  // finger keyframes: [time, screen-x, screen-y] (logical coords)
  const at = (scr, k, dx = 0, dy = 0) => { const c = center(R[scr][k]); return [c[0] + dx, c[1] + dy]; };
  const ddItem = (scr, k, i) => { const r = R[scr][k]; return [r[0] + 200, r[1] + r[3] + 20 + i * 82 + 41]; };
  const keys = [
    [SEG(1) + .2, ...at('login', 'cedula', 200)], [T(1, w.escribe), ...at('login', 'cedula', 120)], [tCont - .05, ...at('login', 'continuar', 150)],
    [T(2, 'nombre') - .1, ...at('registro', 'nombre', 180)], [T(2, 'teléfono') - .1, ...at('registro', 'telefono', 180)], [M1[0] + .05, ...at('registro', 'municipio', 180)],
    [M1[1] - .3, ...ddItem('registro', 'municipio', 0)], [T(3, w.aceptas), ...at('registro', 'check')], [tEmp - .05, ...at('registro', 'registrar', 150)],
    [T(4, 'cargar'), ...at('panel', 'cedula', 250)],
    [T(5, 'cédula') - .1, ...at('panel', 'cedula', 180)], [T(5, 'nombre') - .1, ...at('panel', 'nombre', 180)], [M2[0] + .05, ...at('panel', 'municipio', 180)],
    [M2[1] - .3, ...ddItem('panel', 'municipio', 1)], [T(5, 'teléfono') + .05, ...at('panel', 'telefono', 180)], [tGuard - .05, ...at('panel', 'guardar', 150)],
    [T(6, 'contador'), ...at('panel', 'count', 200, 40)], [tCopy - .05, ...at('panel', 'copiar', 120)], [T(8, w.fin), 700, 1250],
  ];
  const taps = [T(1, w.escribe), tCont, T(2, 'nombre'), T(2, 'teléfono'), M1[0] + .05, M1[1] - .3, T(3, w.aceptas), tEmp, T(5, 'cédula'), T(5, 'nombre'), M2[0] + .05, M2[1] - .3, T(5, 'teléfono') + .05, tGuard, tCopy].map(x => x + .02);
  function finger(t) {
    let i = keys.findIndex(k => k[0] > t); if (i < 0) i = keys.length;
    const nxt = keys[Math.min(i, keys.length - 1)], prv = keys[Math.max(0, i - 1)];
    let x = prv[1], y = prv[2];
    if (i < keys.length && i > 0) { const k = ease((t - (nxt[0] - .4)) / .4); x += (nxt[1] - x) * k; y += (nxt[2] - y) * k; }
    if (i === 0) { x = nxt[1]; y = nxt[2]; }
    const press = Math.max(0, ...taps.map(a => pulse(t, a)));
    return { x, y, press, vis: clamp((t - SEG(1)) / .3) };
  }
  function state(t) {
    const st = { f: {}, press: {}, blink: (t * 1.6) % 1 };
    if (t < tReg) {
      st.screen = 'login';
      if (t > T(1, w.escribe)) st.focus = 'cedula';
      st.f.cedula = typed('12.345.678', T(1, 'número'), T(1, 'cédula') + .45, t);
      st.press.continuar = pulse(t, tCont); if (t > SEG(1) && t < T(1, w.escribe)) st.glow = 'cedula';
    } else if (t < tPan) {
      st.screen = 'registro';
      st.f.nombre = typed('Laura Gómez', T(2, 'nombre'), T(2, 'completo') + .4, t);
      st.f.telefono = typed('(300) 123 4567', T(2, 'teléfono'), T(2, 'teléfono') + .6, t);
      if (t > M1[1]) st.f.municipio = 'Medellín';
      st.focus = t > M1[0] ? null : t > T(2, 'teléfono') ? 'telefono' : t > T(2, 'nombre') ? 'nombre' : null;
      st.dd = { key: 'municipio', a: fade(t, M1[0], M1[1]), hi: t > M1[1] - .3 ? 0 : -1 };
      st.check = t > T(3, w.aceptas) + .05; if (t > SEG(3) - .2 && t < T(3, w.aceptas)) st.glow = 'check';
      st.press.registrar = pulse(t, tEmp);
    } else {
      st.screen = 'panel';
      const clear = t > tSaved; const two = (s, a, b) => clear ? '' : typed(s, a, b, t);
      st.f.cedula = two('98.765.432', T(5, 'cédula'), T(5, 'cédula') + .55);
      st.f.nombre = two('Carlos Ruiz', T(5, 'nombre'), T(5, 'completo') + .45);
      st.f.municipio = (t > M2[1] && !clear) ? 'Bello' : '';
      st.f.telefono = two('(311) 555 0199', T(5, 'teléfono') + .05, T(5, 'firma') + .35);
      if (!clear) st.focus = t > T(5, 'teléfono') ? 'telefono' : t > M2[0] ? null : t > T(5, 'nombre') ? 'nombre' : t > T(5, 'cédula') ? 'cedula' : null;
      st.dd = { key: 'municipio', a: fade(t, M2[0], M2[1]), hi: t > M2[1] - .3 ? 1 : -1 };
      st.press.guardar = pulse(t, tGuard); st.press.copiar = pulse(t, tCopy);
      st.count = t > T(6, 'suma') ? 1 : 0; st.countPop = t > T(6, 'suma') ? Math.exp(-(t - T(6, 'suma')) * 4) : 0;
      if (t > T(6, 'contador') - .2 && t < SEG(7)) st.glow = 'count';
      if (t > SEG(7) && t < tCopy) st.glow = 'copiar';
      if (t > SEG(4) - .3 && t < SEG(5) - .2) st.glow = 'card';
      const toasts = [['¡Cuenta creada!', tPan, tPan + 2.2, '#1aa34a'], ['✓ Firma guardada', tSaved, tSaved + 2.4, '#1aa34a'], ['Enlace copiado', tCopy + .2, tCopy + 2.4, '#3b8cf5']];
      for (const [text, a, b, col] of toasts) if (t > a && t < b) st.toast = { text, a: fade(t, a, b), col };
    }
    return st;
  }
  return { state, finger, tReg, tPan, tSaved, tCopy };
}

// pointing hand (fingertip at 0,0), drawn on a 2D context; s = scale, press 0..1
export function drawHand(g, x, y, s = 1, press = 0, alpha = 1, flat = false) {
  if (alpha <= 0) return;
  g.save(); g.globalAlpha = alpha; g.translate(x, y); g.scale(s * (1 - .1 * press), s * (1 - .1 * press));
  if (press > 0) { g.beginPath(); g.arc(0, 0, 40 + 50 * press, 0, 7); g.lineWidth = 8; g.strokeStyle = flat ? `rgba(59,140,245,${.9 * press})` : `rgba(255,255,255,${.8 * press})`; g.stroke(); }
  const skin = flat ? '#f7f8fb' : '#ffd9b8', ink = flat ? '#4a5266' : '#1c1519', cuff = flat ? '#4a5266' : '#3b8cf5';
  g.rotate(-.35); g.lineJoin = 'round'; g.lineCap = 'round';
  const p = () => { g.beginPath(); g.roundRect(-16, 0, 32, 110, 16); g.roundRect(-30, 80, 110, 120, 34); g.roundRect(12, 70, 30, 60, 14); g.roundRect(40, 78, 30, 56, 14); };
  g.save(); g.translate(5, 7); p(); g.fillStyle = 'rgba(0,0,0,.35)'; g.fill(); g.restore();
  p(); g.fillStyle = skin; g.fill(); g.lineWidth = flat ? 5 : 7; g.strokeStyle = ink; g.stroke();
  g.beginPath(); g.roundRect(-16, 0, 32, 110, 16); g.fillStyle = skin; g.fill(); g.stroke();
  g.beginPath(); g.roundRect(-30, 200, 110, 60, 10); g.fillStyle = cuff; g.fill(); g.stroke();
  g.restore();
}
