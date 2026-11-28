# Builds word timings from the known script + detected pauses (no ASR available offline).
import json, re, subprocess, sys

OFFSET = {"tierra": 0.80, "gta": 0.70, "futuro": 0.80}  # skip the spoken word "Guion"

SEGS = {
"tierra": [
 "La Tierra deja de girar",
 "Imagina que estás caminando tranquilamente y, de repente, la Tierra deja de girar durante cinco segundos.",
 "Nuestro protagonista está en una ciudad cuando todo cambia.",
 "Aunque el planeta se detenga, los objetos y la atmósfera conservarían su movimiento.",
 "Todo saldría despedido hacia el este a velocidades enormes.",
 "Los edificios, los vehículos y hasta los océanos sufrirían consecuencias devastadoras.",
 "Pero hay algo todavía más extraño...",
 "Después de cinco segundos, la Tierra volvería a girar.",
 "Y aunque pensarías que todo regresaría a la normalidad,",
 "el planeta habría sufrido un desastre de proporciones inimaginables.",
 "¿Te atreverías a vivir esos cinco segundos?",
],
"gta": [
 "GTA 6", "en la vida real",
 "Imagina despertar y descubrir que estás dentro de GTA 6.",
 "Nuestro protagonista aparece en Vice City,",
 "pero hay un pequeño problema:",
 "todo es real.",
 "Puede conducir por la ciudad, visitar tiendas y explorar lugares increíbles.",
 "Al principio parece el mejor día de su vida.",
 "Pero pronto descubre que no puede pausar el juego,",
 "que los personajes recuerdan sus acciones y que cada decisión tiene consecuencias.",
 "Entonces recibe una notificación:",
 "«Te quedan diez minutos para salir».",
 "Corre hasta el lugar indicado, pero la puerta está cerrada.",
 "Y justo cuando piensa que se quedará atrapado para siempre...",
 "¡Despierta en su habitación!",
 "¿Pero fue solamente un sueño?",
],
"futuro": [
 "100 años en el futuro",
 "Samuel se acuesta una noche normal y,",
 "cuando abre los ojos,",
 "descubre que está en el año 2126.",
 "Su habitación ha cambiado completamente.",
 "Los carros vuelan,",
 "los robots hacen casi todos los trabajos",
 "y las ciudades parecen sacadas de una película.",
 "Intenta buscar a su familia,",
 "pero descubre que todos sus conocidos ya no están.",
 "Desesperado, entra a un museo y encuentra una fotografía antigua.",
 "Es una foto suya.",
 "Debajo aparece una fecha:",
 "2026.",
 "Entonces descubre que su nombre aparece en los libros de historia como el primer hombre que despertó cien años después de su época.",
 "Pero hay algo que nadie puede explicar...",
 "¿Por qué no ha envejecido?",
]}
SPOKEN = {"6": "seis", "GTA": "ge te a", "100": "cien", "2126": "dos mil ciento veintiséis", "2026": "dos mil veintiséis"}

def syl(w):
    w = re.sub(r"[^\wáéíóúüñ ]", "", w.lower())
    w = SPOKEN.get(w.upper() if w == "gta" else w, w)
    n = len(re.findall(r"[aeiouáéíóúü]+", w))
    return max(1, n) + 0.15 * len(w) / 4

def segments(name):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-i", f"audio/{name}.mp3", "-af", "silencedetect=noise=-35dB:d=0.18", "-f", "null", "-"], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", out)]
    en = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", out)]
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"audio/{name}.mp3"], capture_output=True, text=True).stdout)
    speech, cur = [], 0.0
    for s, e in zip(st, en):
        speech.append((cur, s)); cur = e
    if cur < dur - 0.1: speech.append((cur, dur))
    return speech[1:], dur  # drop "Guion"

for name, texts in SEGS.items():
    sp, dur = segments(name)
    assert len(sp) == len(texts), (name, len(sp), len(texts))
    off = OFFSET[name]; words = []
    for si, ((a, b), txt) in enumerate(zip(sp, texts)):
        ws = txt.split(); wt = [syl(w) for w in ws]; tot = sum(wt); t = a + 0.03
        span = (b - 0.03) - t
        for w, k in zip(ws, wt):
            d = span * k / tot
            words.append({"w": w, "s": round(t - off, 3), "e": round(t + d - off, 3), "seg": si}); t += d
    json.dump({"duration": round(dur - off, 3), "offset": off, "segs": [[round(a-off,3), round(b-off,3)] for a,b in sp], "words": words}, open(f"src/{name}_words.json", "w"), ensure_ascii=False, indent=0)
    print(name, round(dur-off,2), len(words))
