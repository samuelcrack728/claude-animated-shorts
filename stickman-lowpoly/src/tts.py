# Draft/neutral voice with exact word timings (edge-tts). Usage: python3 src/tts.py <name>
import asyncio, json, os, ssl, sys, re, subprocess, wave
import numpy as np, edge_tts, edge_tts.communicate as ec
ec._SSL_CTX = ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')
PROXY = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
SCRIPTS = {
 'pueblo': ["¡El pueblo de un dólar!",
  "Un hombre compró un pueblo entero por solamente un dólar.",
  "Se llamaba Lucas y había encontrado un anuncio de una pequeña localidad que estaba completamente abandonada.",
  "Nadie quería comprarla porque llevaba décadas sin habitantes.",
  "Lucas pensó que había conseguido el negocio de su vida.",
  "Compró las casas, las tiendas, y hasta la antigua estación de tren.",
  "Pero cuando llegó para conocer su nuevo pueblo, encontró algo imposible.",
  "Todas las casas tenían las luces encendidas.",
  "Y en la plaza había un periódico recién publicado.",
  "La fecha era de mañana.",
  "En la portada aparecía una noticia:",
  "«El nuevo dueño del pueblo desaparece esta noche»."],
}
SR = 48000
def norm(x): return re.sub(r'[^\wáéíóúñü]', '', x.lower())
async def main(name):
    sents = SCRIPTS[name]
    c = edge_tts.Communicate(' '.join(sents), 'es-MX-JorgeNeural', rate='+12%', pitch='+3Hz', boundary='WordBoundary', proxy=PROXY)
    b = []
    with open(f'audio/{name}_raw.mp3', 'wb') as f:
        async for ch in c.stream():
            if ch['type'] == 'audio': f.write(ch['data'])
            elif ch['type'] == 'WordBoundary': b.append((ch['text'], ch['offset'] / 1e7, (ch['offset'] + ch['duration']) / 1e7))
    words, j = [], 0
    for si, s in enumerate(sents):
        for tk in s.split():
            if not norm(tk): continue
            while norm(b[j][0]) != norm(tk) and not norm(tk).startswith(norm(b[j][0])): j += 1
            words.append({'w': tk, 's': b[j][1], 'e': b[j][2], 'seg': si}); j += 1
    # tighten pauses between sentences
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'audio/{name}_raw.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.float32)
    segs = {}
    for w in words: segs.setdefault(w['seg'], [w['s'], w['e']]); segs[w['seg']][1] = w['e']
    pieces, outt, shift = [np.zeros(int(.05 * SR), np.float32)], .05, {}
    for k in sorted(segs):
        s, e = segs[k]; e += .08; gap = .5 if k in (0, len(segs) - 2) else .36
        shift[k] = outt - s
        pieces += [a[int(s * SR):int(e * SR)], np.zeros(int(gap * SR), np.float32)]; outt += (int(e * SR) - int(s * SR)) / SR + gap
    out = np.concatenate(pieces)
    for w in words: w['s'] = round(w['s'] + shift[w['seg']], 3); w['e'] = round(w['e'] + shift[w['seg']], 3)
    with wave.open(f'audio/{name}.wav', 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
    json.dump({'duration': round(len(out) / SR + .8, 2), 'offset': 0, 'voice': f'audio/{name}.wav', 'words': words}, open(f'src/{name}_words.json', 'w'), ensure_ascii=False)
    for k in sorted(segs): print(k, ' '.join(f"{w['w']}@{w['s']:.2f}" for w in words if w['seg'] == k))
asyncio.run(main(sys.argv[1]))
