// Muestrario de ciudades (sin voz): cada tipo de TK.city({ kind }) con un personaje en la acera.
// Sirve para elegir una ciudad distinta en cada video (regla del usuario 2026-12-10: no todas en la misma ciudad).
import * as E from './engine.js';
import * as L from './look.js';
import * as TK from './toonkit.js';
import { Toon } from './toon.js';
const { v3, lerp, easeOut } = E;
await L.loadFont();
L.cine({ sat: 1.2, contrast: .3, split: .5, grain: .03, ca: 1.2 });

const KINDS = [['moderna', {}], ['colonial', {}], ['neon', {}], ['nieve', {}], ['playa', {}], ['pueblo', {}], ['rascacielos', {}], ['europea', {}], ['rascacielos', { lit: true }], ['colonial', { lit: true }]];
const NAMES = { moderna: 'MODERNA', colonial: 'COLONIAL', neon: 'NEÓN', nieve: 'NIEVE', playa: 'PLAYA', pueblo: 'PUEBLO', rascacielos: 'RASCACIELOS', europea: 'EUROPEA' };
const D = 2.4, sets = {}, shots = [];
const yo = new Toon({ shirt: '#ff8a2a', pants: '#2a3a6a', hair: { color: '#2a1a12', style: 'spiky' }, seed: 3 });
let lens = {}, label = '';
KINDS.forEach(([kind, o], i) => {
  const c = TK.city({ kind, seed: 5 + i, ...o }); const key = 'C' + i; sets[key] = c.G;
  if (c.sea) c.G.userData.sea = c.sea;
  const a = i * D, b = a + D;
  shots.push({ a, b, set: key, env: c.env, hard: true, update: (t, lt) => {
    if (yo.group.parent !== c.G) c.G.add(yo.group);
    yo.set(lerp(-1, .6, lt / D), .25, -5.6); yo.draw({ face: 'happy', facing: 1, walk: t * 1.6, t });
    if (c.sea) c.sea.userData.wave(t, .6);
    const k = easeOut(0, D, lt); E.cam(v3(lerp(4.5, 3.6, k), 1.9, lerp(2.6, 2.2, k)), v3(-8, 3.0, -7), 60, 0); lens = { focus: 6, blur: 3 };
    label = NAMES[kind] + (o.lit ? ' · NOCHE' : '');
  } });
});
const END = KINDS.length * D;
E.run({
  duration: END, sets, shots, words: [],
  render: (t, shot) => { E.aimSun(v3(0, 0, 0), 30); L.tint(shot.env.tint); L.render(lens); },
  overlay: (t) => { TK.title(t, [label], END, ['#ffd23f'], 260, 96); },
  caption: () => {},
  drift: { roll: .8, push: .04 },
});
