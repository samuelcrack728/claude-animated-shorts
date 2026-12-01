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
 'lluvia': ["¿Te imaginas vivir en un lugar donde puede llover durante días enteros y el sol parece desaparecer?",
  "Pues este lugar existe y se encuentra en India.",
  "Se llama Mawsynram y es considerado uno de los lugares más lluviosos del planeta.",
  "Pero, ¿por qué llueve tanto?",
  "Todo se debe a los vientos húmedos del océano Índico, que chocan contra enormes montañas y provocan lluvias extraordinarias.",
  "¡En promedio, este lugar recibe alrededor de once mil milímetros de lluvia al año!",
  "Para que te hagas una idea, es una cantidad impresionante de agua cayendo sobre una misma región.",
  "Sus habitantes han aprendido a vivir entre lluvias intensas, vegetación abundante y paisajes cubiertos de nubes.",
  "Y aunque parezca increíble, no llueve así durante todo el año: la mayor parte de las precipitaciones ocurre durante la temporada del monzón.",
  "¿Podrías vivir en un lugar donde la lluvia forma parte de casi todos tus días?"],
})
SCRIPTS.update({
 'firmas': ["¿Quieres apoyar con tu firma? Te enseño cómo hacerlo en menos de un minuto.",
  "Primero, entra al enlace, escribe tu número de cédula y toca continuar.",
  "Si es tu primera vez, te pide registrarte: escribe tu nombre completo, tu teléfono y elige tu municipio de Antioquia.",
  "Marca que aceptas los términos y condiciones, y toca registrarme y empezar.",
  "¡Listo! Ya tienes tu cuenta, y ahora puedes cargar las firmas de otras personas.",
  "Escribe la cédula, el nombre completo, el municipio y el teléfono de quien firma, y toca guardar.",
  "Cada firma guardada suma en tu contador de registros.",
  "Y con el botón azul copias tu enlace para referidos y lo compartes por WhatsApp.",
  "¡Entra ya y súmate con tu firma!"],
})
SCRIPTS.update({
 'firmas_serio': ["Guía para el registro de firmas. A continuación le explicamos el proceso, paso a paso.",
  "Paso uno. Ingrese al enlace, escriba su número de cédula y seleccione Continuar.",
  "Paso dos. Si es su primer ingreso, complete el registro con su nombre completo, su número de teléfono y su municipio de residencia en Antioquia.",
  "Lea y acepte los términos y condiciones, y seleccione Registrarme y empezar.",
  "Paso tres. Una vez dentro de su cuenta, podrá cargar las firmas de otras personas.",
  "Ingrese la cédula, el nombre completo, el municipio y el teléfono de la persona que firma, y seleccione Guardar.",
  "Paso cuatro. Cada firma guardada se suma al contador de registros de la sesión.",
  "Paso cinco. Con el botón Copiar enlace para referidos, puede compartir su enlace con otras personas.",
  "Gracias por su participación."],
})
# per-video voice: (voice, rate, pitch); default is the energetic shorts voice
VOICES = {'firmas_serio': ('es-CO-SalomeNeural', '+0%', '+0Hz')}
SR = 48000
def norm(x): return re.sub(r'[^\wáéíóúñü]', '', x.lower())
async def main(name):
    sents = SCRIPTS[name]
    vo, rate, pitch = VOICES.get(name, ('es-MX-JorgeNeural', '+12%', '+3Hz'))
    c = edge_tts.Communicate(' '.join(sents), vo, rate=rate, pitch=pitch, boundary='WordBoundary', proxy=PROXY)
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
