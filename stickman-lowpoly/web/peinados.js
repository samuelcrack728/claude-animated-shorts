// Muestrario de peinados y gorras (sin voz): 4 elencos de castLooks() con semillas distintas.
// Regla del usuario 2026-12-14: no repetir el mismo cabello en los videos; variar peinados y poner gorras.
import * as E from './engine.js';
import * as L from './look.js';
import * as TK from './toonkit.js';
import { Toon, castLooks } from './toon.js';
const { v3 } = E;
await L.loadFont();
L.cine({ sat: 1.2, contrast: .3, split: .5, grain: .03, ca: 1.2 });
const SPECS = ['m', 'f', { g: 'm', hat: 1 }, { g: 'f', hat: 1 }, { g: 'm', age: 'kid' }, { g: 'f', age: 'kid' }, { g: 'm', age: 'old' }, { g: 'f', age: 'old', hat: 0 }];
const SEEDS = ['mapache', 'porche', 'celular', 'mentir'];
const SHIRTS = ['#ff8a2a', '#3fb39b', '#e8453c', '#7a3fd8', '#1f7fd8', '#ff5fa2', '#8a5a2a', '#f2c230'];
const D = 2.5, sets = {}, shots = [];
SEEDS.forEach((seed, i) => {
  const c = TK.city({ kind: ['colonial', 'playa', 'europea', 'pueblo'][i], seed: 3 + i }); sets['S' + i] = c.G;
  const LK = castLooks(seed, SPECS);
  const cast = LK.map((lk, k) => new Toon({ shirt: SHIRTS[(k + i * 3) % 8], pants: '#2a3a6a', build: SPECS[k].age === 'kid' ? 'kid' : 'adult', seed: k + 2, ...lk }));
  cast.forEach(t => c.G.add(t.group));
  shots.push({ a: i * D, b: (i + 1) * D, set: 'S' + i, env: c.env, hard: true, update: (t) => {
    cast.forEach((tn, k) => { const row = k < 4 ? 0 : 1; tn.set(-1.55 + (k % 4) * 1.03, .25, -5.2 + row * 1.9); tn.draw({ face: ['happy', 'cheeky', 'smug', 'neutral'][k % 4], facing: k % 2 ? -1 : 1, t }); });
    E.cam(v3(0, 1.7, 3.4), v3(0, 1.05, -4.6), 60, 0);
  } });
});
// catálogo 2D: 12 cabezas grandes por página (3 columnas × 4 filas), una página por semilla
const PAGES = SEEDS.map((seed, i) => { const LK = castLooks(seed, [...SPECS, 'm', 'f', { g: 'm', hat: 1 }, { g: 'f', hat: 1 }]);
  return LK.map((lk, k) => new Toon({ shirt: SHIRTS[(k + i * 3) % 8], pants: '#2a3a6a', build: (SPECS[k]?.age === 'kid') ? 'kid' : 'adult', seed: k + 2, ...lk })); });
const CAT = 4 * D;
// referencia (RicksClips): astronauta "NEW GUY", pelo con mechones, mono amarillo, mano en la cintura
const ref = new Toon({ shirt: '#f2c230', pants: '#2a2f3a', hair: { color: '#9a6a3a', style: 'quiff' }, outfit: 'jumpsuit', tag: 'NEW GUY', seed: 4 });
const REF = SEEDS.length * D + CAT; { const c = TK.city({ kind: 'europea', seed: 9 }); sets.R = c.G; c.G.add(ref.group);
  shots.push({ a: REF, b: REF + D, set: 'R', env: c.env, hard: true, update: (t) => { ref.set(0, .25, -5.4); ref.draw({ face: 'smug', facing: 1, armL: [60, -110], armR: [-10, -8], t }); E.cam(v3(.6, 1.6, -2.3), v3(.15, 1.45, -5.4), 55, 0); } }); }
const END = REF + D;
E.run({ duration: END, sets, shots, words: [], render: (t, shot) => { E.aimSun(v3(0, 0, 0), 30); L.tint(shot.env.tint); L.render({ focus: 6, blur: 1 }); }, overlay: (t) => { if (t < SEEDS.length * D || t >= REF) return; const pg = PAGES[Math.min(3, Math.floor((t - SEEDS.length * D) / D))], ctx = E.ctx;
  ctx.fillStyle = '#20232e'; ctx.fillRect(0, 0, 1080, 1920);
  pg.forEach((tn, k) => { tn.draw({ face: ['happy', 'cheeky', 'smug', 'neutral'][k % 4], facing: 1, t }); const x = 20 + (k % 3) * 350, y = 40 + Math.floor(k / 3) * 470; ctx.fillStyle = '#e9e2d4'; ctx.fillRect(x, y, 340, 450); ctx.drawImage(tn.c, 20, tn.top - 70, 560, 740, x, y, 340, 450); }); }, caption: () => {}, drift: { roll: 0, push: 0 } });
