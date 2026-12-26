// node render.mjs <video> [--stills 10,50,90 | --shots .3,.8 | --range a:b] [--out file]
// Pages are served from this folder through Playwright request routing (no local server needed).
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
const ROOT = path.dirname(new URL(import.meta.url).pathname);
const [, , vid, mode, arg, , outArg] = process.argv;
const FPS = +(process.env.FPS || 30);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('PAGE', m.text()); });
let READY = false; page.on('pageerror', e => { console.log('PAGEERR', e.message, (e.stack || '').split('\n')[1] ?? ''); if (!READY) process.exit(1); });
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };
await page.route('http://shorts.local/**', async (route) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(route.request().url()).pathname));
  if (!fs.existsSync(p)) return route.fulfill({ status: 404, body: 'nf' });
  route.fulfill({ status: 200, body: fs.readFileSync(p), contentType: types[path.extname(p)] || 'application/octet-stream' });
});
if (process.env.INKDBG) await page.addInitScript((v) => { window.__inkDbg = +v; }, process.env.INKDBG);
await page.goto(`http://shorts.local/web/index.html?v=${vid}&fps=${FPS}${process.env.GRADE ? `&grade=${encodeURIComponent(process.env.GRADE)}` : ""}`);
await page.waitForFunction(() => window.__ready, null, { timeout: 120000 });
READY = true; const { frames, cuts } = await page.evaluate(() => window.__video);
const b64 = (s) => Buffer.from(s.slice(s.indexOf(',') + 1), 'base64');
fs.mkdirSync(`${ROOT}/out/${vid}`, { recursive: true });
if (mode === '--shots') { // --shots <fraction> [part/parts]: one still per shot at that fraction of its length
  const [k, n] = (process.env.PART || '0/1').split('/').map(Number);
  for (let i = k; i < cuts.length; i += n) for (const q of arg.split(',').map(Number)) { const [a, b] = cuts[i], f = Math.min(frames - 1, Math.round((a + (b - a) * q) * FPS));
    fs.writeFileSync(`${ROOT}/out/${vid}/sh_${String(i).padStart(2, '0')}_${q}.jpg`, b64(await page.evaluate((f) => window.renderFrame(f, 0.85), f))); }
} else if (mode === '--stills') {
  // "k/n@frac" = one still per shot (every n-th from k), taken at that fraction of the shot (needs window.__shots)
  const m = /^(\d+)\/(\d+)@([\d.]+)$/.exec(arg), list = m ? (await page.evaluate(() => window.__shots)).map(([a, b]) => Math.round((a + (b - a) * +m[3]) * FPS)).filter((_, i) => i % +m[2] === +m[1]) : arg.split(',').map(Number);
  for (const f of list) {
    const t0 = Date.now();
    const d = await page.evaluate((f) => window.renderFrame(f, 0.85), f);
    fs.writeFileSync(`${ROOT}/out/${vid}/s_${String(f).padStart(4, '0')}.jpg`, b64(d));
    console.log('still', f, Date.now() - t0, 'ms');
  }
} else {
  const [a, b] = mode === '--range' ? arg.split(':').map(Number) : [0, frames];
  const out = outArg || (mode === '--range' ? `${ROOT}/out/${vid}/range_${a}_${b}.mp4` : `${ROOT}/out/${vid}/part_0000.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = a; f < Math.min(b, frames); f++) {
    const d = await page.evaluate((f) => window.renderFrame(f, 0.93), f);
    if (!ff.stdin.write(b64(d))) await new Promise(r => ff.stdin.once('drain', r));
    if ((f - a) % 60 === 0) console.log(vid, f, '/', frames, ((Date.now() - t0) / (f - a + 1)).toFixed(0), 'ms/f');
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  console.log('done', out);
}
await browser.close();
