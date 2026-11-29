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

SCRIPTS.update({
 'dolar': ["¡El dólar infinito!",
  "Mateo encuentra un billete de un dólar en la calle.",
  "Cuando intenta comprar una botella de agua, el vendedor le entrega el producto, y también una mansión.",
  "Confundido, descubre que ese billete tiene un poder increíble: puede comprar absolutamente cualquier cosa.",
  "Primero consigue un carro, después una casa, y finalmente un avión privado.",
  "Pero pronto comienza a notar algo extraño.",
  "Cada vez que compra algo, el billete se vuelve más pequeño.",
  "Hasta que decide comprar el objeto más caro del planeta.",
  "El vendedor acepta, pero le advierte:",
  "«Esta es tu última compra».",
  "Mateo entrega el dólar...",
  "Y desaparece todo lo que había comprado."],
 'puerta': ["¡La puerta secreta!",
  "Andrés vive en la misma casa desde que era pequeño.",
  "Pero una mañana descubre una puerta detrás de un armario.",
  "Está seguro de que nunca había estado allí.",
  "La abre, y encuentra un pasillo idéntico al de su casa.",
  "Camina hasta el final, y encuentra otra puerta.",
  "Al abrirla, descubre su propia habitación.",
  "Pero hay algo extraño: en esa habitación hay otro Andrés, sentado frente a su computadora.",
  "El protagonista intenta hablarle.",
  "El otro Andrés levanta lentamente la cabeza, y dice:",
  "«No debiste encontrar esta puerta».",
  "Y entonces...",
  "Alguien toca la puerta detrás de él."],
 'noche': ["¿Qué pasaría si la noche durara un año entero?",
  "Imagina que un día el Sol se oculta... y no vuelve a salir durante un año entero.",
  "Nuestro protagonista, Daniel, sale de su casa y descubre que el mundo está completamente oscuro.",
  "Al principio, todos creen que será algo temporal.",
  "Pero pasan los días, las temperaturas comienzan a bajar, y las ciudades quedan iluminadas artificialmente.",
  "Las plantas empiezan a morir, los cultivos desaparecen, y conseguir comida se vuelve cada vez más difícil.",
  "Daniel consigue refugio en una ciudad subterránea.",
  "Pero después de varios meses, recibe una noticia increíble:",
  "¡El Sol está a punto de regresar!",
  "Sin embargo, cuando todos salen a celebrar, descubren algo inesperado...",
  "La oscuridad no era el verdadero problema."],
 'millon': ["¿Qué pasaría si recibieras un millón de dólares cada día?",
  "Imagina despertar y descubrir que tienes un millón de dólares en tu cuenta bancaria.",
  "Y lo mejor es que recibirás otro millón cada día.",
  "Nuestro protagonista, Mateo, comienza comprando una mansión, autos de lujo, y hasta una isla privada.",
  "En una semana ya es una de las personas más ricas del planeta.",
  "Pero después de un mes, recibe una llamada de un número desconocido.",
  "Una voz le dice:",
  "«Disfruta tu último millón».",
  "Mateo revisa su cuenta, y descubre que el dinero sigue llegando.",
  "Pero hay una condición que nunca había leído...",
  "Si deja de gastar dinero durante veinticuatro horas, perderá absolutamente todo."],
 'edad': ["¿Qué pasaría si todos los humanos dejaran de envejecer?",
  "Imagina que mañana despiertas y descubres que ningún ser humano vuelve a envejecer.",
  "Nuestro protagonista, Lucas, descubre que puede vivir para siempre con la misma edad.",
  "Al principio, todo parece perfecto.",
  "Ya nadie envejece, las personas pueden pasar siglos aprendiendo, y la humanidad tiene tiempo para conseguir casi cualquier cosa.",
  "Pero pasan cien años.",
  "La población comienza a crecer sin parar, y las ciudades se quedan sin espacio.",
  "Los gobiernos intentan encontrar una solución.",
  "Entonces Lucas descubre algo que lo cambia todo:",
  "Aunque nadie envejece, las personas todavía pueden morir por accidentes y enfermedades.",
  "La humanidad no consiguió la vida eterna...",
  "Solo consiguió dejar de envejecer."],
})

SCRIPTS.update({
 'gravedad': ["¿Qué pasaría si la gravedad desapareciera durante 10 segundos?",
  "Lo que ocurriría sería una auténtica locura.",
  "En el instante en que desapareciera, todo lo que no estuviera sujeto al suelo comenzaría a flotar:",
  "personas, autos, muebles, e incluso los océanos.",
  "Los aviones perderían la fuerza que los mantiene atraídos hacia la Tierra,",
  "y la atmósfera también empezaría a expandirse hacia el espacio.",
  "Pero aquí viene lo peor:",
  "cuando la gravedad regresara, todo comenzaría a caer nuevamente.",
  "Y aunque solo hubieran pasado 10 segundos, las consecuencias podrían ser enormes.",
  "¿Te imaginas que esto sucediera de verdad?"],
 'diamantes': ["¿Sabías que existe un planeta donde podrían caer diamantes del cielo?",
  "Se trata de Neptuno,",
  "un mundo tan extraño que sus condiciones podrían transformar el carbono de su interior en auténticos diamantes.",
  "Los científicos creen que la enorme presión y temperatura del planeta pueden hacer que el carbono se comprima hasta formar diamantes.",
  "Y aquí viene lo más increíble:",
  "esos diamantes podrían hundirse hacia las profundidades del planeta, como si fueran una lluvia interminable.",
  "Pero hay un detalle:",
  "¡nadie ha podido observar directamente esta lluvia!",
  "¿Te imaginas un planeta donde los diamantes caen del cielo?"],
 'volcanes': ["¿Qué pasaría si todos los volcanes del mundo despertaran?",
  "Imagina despertar una mañana y descubrir que volcanes de todo el planeta están entrando en erupción al mismo tiempo.",
  "El cielo comenzaría a llenarse de cenizas,",
  "algunas ciudades tendrían que ser evacuadas,",
  "y enormes cantidades de gases y partículas llegarían a la atmósfera.",
  "La ceniza podría afectar los vuelos, contaminar fuentes de agua y dificultar la respiración.",
  "Pero lo más preocupante sería lo que ocurriría después:",
  "si las erupciones fueran suficientemente grandes, algunas partículas podrían bloquear parte de la luz solar y alterar el clima durante un tiempo.",
  "La Tierra podría enfrentarse a una crisis global.",
  "Por suerte, que todos los volcanes entren en erupción simultáneamente es un escenario hipotético, no algo que los científicos esperen."],
 'yamaguchi': ["¡Este hombre sobrevivió a dos explosiones nucleares en apenas tres días!",
  "Su nombre era Tsutomu Yamaguchi.",
  "El 6 de agosto de 1945 estaba en Hiroshima cuando cayó la primera bomba atómica.",
  "Aunque sufrió graves heridas, consiguió sobrevivir.",
  "Pero lo más increíble todavía estaba por ocurrir.",
  "Regresó a su ciudad natal, Nagasaki,",
  "y el 9 de agosto, mientras contaba lo que había sucedido en Hiroshima, una segunda bomba atómica explotó.",
  "¡Y volvió a sobrevivir!",
  "Yamaguchi fue reconocido oficialmente por el Gobierno japonés como superviviente de ambos bombardeos.",
  "Una de las historias de supervivencia más extraordinarias de la historia."],
 'sotano': ["Una familia compró una casa antigua, pero jamás imaginó lo que encontraría debajo del suelo.",
  "Todo comenzó cuando escucharon un ruido extraño mientras caminaban por la sala.",
  "Al revisar, descubrieron una pequeña puerta escondida debajo de una alfombra.",
  "La abrieron, y encontraron unas escaleras que descendían hacia la oscuridad.",
  "Al bajar, descubrieron un pasillo lleno de habitaciones, objetos antiguos y dibujos en las paredes.",
  "Pero había algo todavía más extraño:",
  "todas las habitaciones tenían fotografías de la misma familia.",
  "Incluso había una fotografía de ellos mismos entrando a la casa.",
  "¿Cómo podía existir una fotografía de algo que acababa de suceder?"],
})
SR = 48000
GAPS = {}
VOICE = os.environ.get('VOICE', 'es-MX-JorgeNeural'); RATE = os.environ.get('RATE', '+12%'); PITCH = os.environ.get('PITCH', '+3Hz')
def norm(x): return re.sub(r'[^\wáéíóúñü]', '', x.lower())
async def main(name):
    sents = SCRIPTS[name]
    c = edge_tts.Communicate(' '.join(sents), VOICE, rate=RATE, pitch=PITCH, boundary='WordBoundary', proxy=PROXY)
    b = []
    with open(f'audio/{name}_raw.mp3', 'wb') as f:
        async for ch in c.stream():
            if ch['type'] == 'audio': f.write(ch['data'])
            elif ch['type'] == 'WordBoundary': b.append((ch['text'], ch['offset'] / 1e7, (ch['offset'] + ch['duration']) / 1e7))
    bb = []  # split multi-word boundaries ("10 segundos") proportionally by length
    for tx, s0, e0 in b:
        parts = tx.split(); L = sum(len(p) for p in parts) or 1; acc = s0
        for p in parts: d = (e0 - s0) * len(p) / L; bb.append((p, acc, acc + d)); acc += d
    b = bb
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
        s, e = segs[k]; e += .08; gap = GAPS.get(name, {}).get(k, .5 if k in (0, len(segs) - 2) else .36)
        shift[k] = outt - s
        pieces += [a[int(s * SR):int(e * SR)], np.zeros(int(gap * SR), np.float32)]; outt += (int(e * SR) - int(s * SR)) / SR + gap
    out = np.concatenate(pieces)
    for w in words: w['s'] = round(w['s'] + shift[w['seg']], 3); w['e'] = round(w['e'] + shift[w['seg']], 3)
    with wave.open(f'audio/{name}.wav', 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
    json.dump({'duration': round(len(out) / SR + .8, 2), 'offset': 0, 'voice': f'audio/{name}.wav', 'words': words}, open(f'src/{name}_words.json', 'w'), ensure_ascii=False)
    for k in sorted(segs): print(k, ' '.join(f"{w['w']}@{w['s']:.2f}" for w in words if w['seg'] == k))
asyncio.run(main(sys.argv[1]))
