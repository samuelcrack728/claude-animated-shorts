# Stickman low-poly shorts

Vertical 1080x1920 shorts: 2D stickman characters (canvas-drawn billboards) in a low-poly 3D world (three.js),
with word-synced subtitles, a synthesized music bed and SFX. Rendered headless with Playwright + SwiftShader.

| Video | Shot plan | Voice |
|---|---|---|
| La Tierra deja de girar | `web/tierra.js` | ElevenLabs (`audio/tierra.mp3`) |
| GTA 6 en la vida real | `web/gta.js` | ElevenLabs (`audio/gta.mp3`) |
| 100 años en el futuro | `web/futuro.js` | ElevenLabs (`audio/futuro.mp3`) |
| Un mundo sin humanos | `web/humanos.js` | edge-tts `es-MX-JorgeNeural` (`src/tts_humanos.py`) |
| Gravedad 10 segundos | `web/gravedad.js` | edge-tts `es-MX-JorgeNeural` +14% / +6Hz (`RATE=+14% PITCH=+6Hz python3 src/tts.py gravedad`) |
| Lluvia de diamantes (Neptuno) | `web/diamantes.js` | edge-tts, same settings |
| Todos los volcanes despiertan | `web/volcanes.js` | edge-tts, same settings |
| Tsutomu Yamaguchi | `web/yamaguchi.js` | edge-tts, same settings |
| La puerta bajo la casa | `web/sotano.js` | edge-tts, same settings |

Audio files are not committed: put the voice MP3s in `audio/` before rebuilding.

## Files
- `web/engine.js` — renderer, low-poly builders (buildings, trees, palms, cars, globe, clouds), `Stick` stickman class
  with poses/faces/walk/run, camera helpers, 2D overlays (flash, glitch, speed lines, big text) and subtitles.
- `web/<video>.js` — one shot list per video: `S(start, end, set, env, update)`, all timed to the words JSON.
- `src/timing.py` — word timings for ElevenLabs audio from the known script + detected pauses
  (skips the spoken word "Guion" at the start; `OFFSET` per video).
- `src/tts_humanos.py` — generates the voice + exact word boundaries with edge-tts (needs `speech.platform.bing.com`).
- `src/audio.py` — music bed, SFX event lists per video, ducking under the voice → `audio/out/<video>_mix.wav`.
- `render.mjs` — renders frames in headless Chromium and pipes them to ffmpeg.

## Build one video
```bash
npm install
python3 src/timing.py                      # ElevenLabs videos: words JSON
node render.mjs tierra --stills 30,300,900 # look checks -> out/tierra/s_*.jpg
node render.mjs tierra --full              # -> out/tierra/part_0000.mp4 (~0.3 s/frame)
python3 src/audio.py tierra                # -> audio/out/tierra_mix.wav
ffmpeg -i out/tierra/part_0000.mp4 -i audio/out/tierra_mix.wav -map 0:v:0 -map 1:a:0 -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -ac 2 -c:a aac -b:a 192k -shortest -movflags +faststart final.mp4
```
Export audio in **stereo** (`-ac 2`): mono AAC played too quietly on some phones.

## Gotchas
- Portrait frames have a narrow horizontal FOV (~27° at fov 46): keep characters within ±2-3 m of the look point.
- Keep characters above y≈65 % of the frame; subtitles sit at y≈1360-1380.
- Characters are sprites in one set; move them with `set.add(stick.group)` when a shot changes set.
