// Calibration scene for the RicksClips camera (engine ricksMove): static daylight street, static base cameras,
// 1.4 s shots, no shake — so the measured image motion is the Ricks camera alone. Not a video.
import * as E from './engine.js';
import * as L from './look.js';
import * as TK from './toonkit.js';
import { Toon } from './toon.js';
const { v3 } = E;
await L.loadFont();
L.cine(L.RICKS_DAY);
const CT = TK.city({ kind: 'pueblo', seed: 12 }); const ST = CT.G;
const ENV = { clear: { ...CT.env, skyTop: '#3a86d8', skyBot: '#ffe2b0', fog: ['#f4d8b0', 60, 260], hemiSky: '#d8e8ff', hemiGround: '#a0704a', hemiI: 1.2, sunI: 2.5, sunColor: '#ffe6c0', sunDir: [-.5, 1, .7], exposure: 1.12, tint: '#fff2e0' } };
const a = new Toon({ shirt: '#ffc23a', pants: '#2a3a6a', hair: { color: '#2a1a12', style: 'spiky' }, seed: 8 });
const b = new Toon({ shirt: '#3fb39b', pants: '#2a3a4a', hair: { color: '#6a3a1e', style: 'bun' }, h: 1.7, seed: 31 });
ST.add(a.group); ST.add(b.group);
const CAMS = [[v3(0, 1.6, 6), v3(0, 1.2, 0), 42], [v3(3, 2.4, 5), v3(-.5, 1, 0), 38], [v3(-2.5, 1.3, 3.5), v3(.5, 1.3, 0), 46],
  [v3(1, 4, 9), v3(0, .8, 0), 40], [v3(-4, 1.8, 6), v3(1, 1.1, -1), 36], [v3(.6, 1.5, 3), v3(.6, 1.45, 0), 34]];
const shots = [], D = 1.4, END = 21;
for (let i = 0; i * D < END; i++) { const [p, l, f] = CAMS[i % CAMS.length];
  shots.push({ a: i * D, b: Math.min(END, (i + 1) * D), set: 'ST', env: ENV.clear, hard: false, update: (t) => {
    a.set(-.8, 0, 0); a.draw({ face: 'smile', facing: 1, t }); b.set(1, 0, -.3); b.draw({ face: 'happy', facing: -1, t });
    E.cam(p, l, f, 0); } }); }
E.run({ duration: END, sets: { ST }, shots, words: [],
  render: (t, shot) => { const p = E.camera.position; E.aimSun(v3(p.x, 0, p.z - 4), 24); L.tint(shot.env.tint); L.render({}); },
  overlay: () => {}, caption: () => {}, drift: { roll: .3, ricks: true }, xfade: 3 / 30 });
