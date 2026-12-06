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
SCRIPTS['relojes'] = ["En este pueblo, saber la hora estaba prohibido.",
  "Y tenían una muy buena razón.",
  "En Villaquieta no había relojes, ni campanas, ni calendarios.",
  "Si le preguntabas la hora a alguien, siempre te respondía lo mismo: «Es temprano».",
  "Un día llegó Martín, un turista, con un reloj de bolsillo.",
  "Tic, tac.",
  "Toda la plaza se quedó en silencio.",
  "La panadera le suplicó: «Guárdelo, por favor».",
  "Martín se rió y lo dejó sobre la fuente.",
  "Y entonces, las flores se marchitaron.",
  "Al alcalde se le puso el pelo blanco.",
  "El pan de la panadera se volvió piedra.",
  "Porque en Villaquieta nadie había envejecido en trescientos años.",
  "El tiempo solo existe donde alguien lo cuenta.",
  "Y la panadera... tenía trescientos doce.",
  "Martín rompió el reloj.",
  "Todo se detuvo.",
  "Y se quedó a vivir ahí.",
  "¿Que cuánto tiempo lleva?",
  "Es temprano."]
SCRIPTS['paises'] = ["¿Qué pasaría si cada noche desapareciera un país?",
  "Imagina despertar mañana y descubrir que un país entero ha desaparecido... sin dejar rastro.",
  "Y lo peor: esta noche desaparecerá otro.",
  "Al principio, el mundo pensaría que es un error.",
  "Pero los satélites confirmarían algo imposible:",
  "donde antes había ciudades, carreteras y millones de personas, ahora solo habría un enorme vacío.",
  "Los gobiernos entrarían en pánico.",
  "Las fronteras dejarían de tener sentido.",
  "Los vuelos serían cancelados y millones de personas intentarían descubrir qué lugar sería el siguiente.",
  "Pero entonces ocurriría algo todavía más aterrador:",
  "todos los mapas comenzarían a cambiar solos.",
  "Un país desaparecería de internet, de los libros y hasta de los recuerdos de algunas personas.",
  "Hasta que un grupo de científicos descubriría un patrón:",
  "los países no estaban desapareciendo al azar.",
  "Todos tenían algo en común... y el siguiente sería el país desde donde estaban investigando.",
  "Entonces aparecería una última señal en las pantallas de todo el planeta:",
  "«El siguiente país ya ha sido elegido».",
  "Y debajo... aparecería el nombre de tu país.",
  "¿Tú qué harías?"]
SCRIPTS.update({
 'embarazo': ["¿Qué pasa dentro de una mamá durante el embarazo?",
  "Todo empieza con una sola célula, más pequeña que un grano de sal.",
  "Alrededor de la quinta semana, ya tiene un corazón diminuto que empieza a latir.",
  "A los tres meses mide como un limón, y ya puede mover sus manos y sus pies.",
  "Mientras tanto, la placenta y el cordón umbilical le llevan oxígeno y alimento desde la mamá.",
  "Alrededor de los cinco meses, el bebé empieza a escuchar sonidos, y con el tiempo aprende a reconocer la voz de su mamá.",
  "El cuerpo de la mamá también cambia: su corazón bombea casi un cincuenta por ciento más de sangre.",
  "En los últimos meses, el bebé gana peso rápidamente y se acomoda cabeza abajo.",
  "Y después de unas cuarenta semanas, llega el gran momento.",
  "Una sola célula se convirtió en una persona nueva.",
  "¿Sabías todo lo que pasa en solo nueve meses?"],
})
SCRIPTS.update({
 'saturno': ["Saltaste dentro de Saturno… y nunca vas a tocar el suelo.",
  "Primero cruzas los anillos: millones de rocas de hielo que se mueven más rápido que una bala.",
  "Entras a las nubes a unos 140 grados bajo cero.",
  "Te golpean vientos de casi 1.800 kilómetros por hora y rayos miles de veces más potentes que los de la Tierra.",
  "Sigues cayendo, pero Saturno no tiene suelo: es gas. La presión aumenta tanto que te aplastaría como una lata.",
  "Y más abajo, los científicos creen que llueven diamantes.",
  "Nadie sabría jamás que estuviste ahí. ¿Saltarías?"],
 'agua': ["La mayoría de personas no llegaría al día 7.",
  "Día 1: sed intensa, dolor de cabeza y la orina se pone oscura.",
  "Día 2: tu sangre se espesa y el corazón late más rápido para moverla.",
  "Día 3: los riñones empiezan a fallar. Te confundes, te mareas y ya no puedes pensar con claridad.",
  "Entre el día 3 y el 4, el cuerpo de casi cualquier persona colapsa.",
  "Llegar al día 7 depende del clima, de la temperatura y de mucha suerte.",
  "Tu cuerpo es 60% agua. Toma agua ahora mismo."],
 'cubo': ["Imagina que mañana la Tierra amanece convertida en un cubo.",
  "La gravedad jala todo hacia el centro, así que los océanos se juntan en el medio de cada cara.",
  "Si caminas hacia un borde, sentirías que subes una montaña cada vez más empinada.",
  "Y el aire también se va al centro: los bordes y las esquinas quedarían sin aire, como el espacio.",
  "La vida solo sobreviviría en seis zonas, una en cada cara del cubo.",
  "Pero no duraría: la propia gravedad aplastaría las esquinas…",
  "…hasta convertirla otra vez en una esfera. Por eso los planetas son redondos."],
 'dolor': ["Suena como un superpoder, pero no sentir dolor podría matarte.",
  "Te podrías romper un hueso y seguir caminando como si nada, empeorándolo.",
  "Te quemarías sin darte cuenta, hasta que alguien viera la herida.",
  "Una apendicitis o una infección avanzarían en silencio, sin ninguna alarma.",
  "Esto existe: hay personas que nacen sin sentir dolor, y su vida es mucho más peligrosa.",
  "El dolor es la alarma de tu cuerpo. Te avisa que algo anda mal.",
  "Así que la próxima vez que te duela algo… agradécele a tu cuerpo."],
})
# per-video voice: (voice, rate, pitch); default is the original draft voice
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
SCRIPTS.update({
 'despertar': ["¡El hombre que despertó después de 19 años!",
  "Imagina dormirte y despertar cuando el mundo ya no es el mismo...",
  "En 1969, un hombre llamado Edward se sometió a una operación y pasó años enfrentando graves problemas de salud.",
  "Pero imagina despertar después de casi dos décadas y descubrir que todo ha cambiado: la tecnología, las personas y hasta la forma de vivir.",
  "Ahora piensa en esto: ¿qué sería lo primero que intentarías recuperar si perdieras 19 años de tu vida?"],
 'mensaje': ["¡El mensaje que recibió toda la humanidad!",
  "Son las 8 de la mañana y, de repente, todos los teléfonos del planeta reciben exactamente el mismo mensaje.",
  "No importa si estás en Colombia, Japón o Estados Unidos.",
  "Todos leen una sola frase:",
  "«No miren al cielo esta noche».",
  "Al principio, muchos creen que es una broma.",
  "Pero los gobiernos empiezan a cancelar vuelos y los observatorios dejan de transmitir.",
  "Y cuando llega la noche, millones de personas descubren por qué recibieron aquella advertencia.",
  "¿Qué crees que había en el cielo?"],
 'isla': ["¡La isla que rechaza al mundo!",
  "Existe una isla donde acercarte demasiado puede costarte la vida.",
  "Se llama Sentinel del Norte y está habitada por los sentineleses, uno de los pueblos más aislados del planeta.",
  "Han rechazado durante generaciones el contacto con el exterior.",
  "No quieren turistas, visitas ni tecnología moderna impuesta desde fuera.",
  "Incluso existen leyes que prohíben acercarse a la isla para protegerlos.",
  "Pero aquí viene lo más sorprendente: nadie sabe exactamente cómo es su vida cotidiana.",
  "¿Qué secretos guarda esta isla?"],
 'avion': ["¡El avión que nunca apareció!",
  "Un avión desaparece y, más de diez años después, todavía hay personas buscando respuestas.",
  "El vuelo MH370 de Malaysia Airlines desapareció el 8 de marzo de 2014 con 239 personas a bordo.",
  "Los radares perdieron su rastro y comenzó una de las búsquedas más grandes de la historia de la aviación.",
  "Se encontraron fragmentos que fueron relacionados con el avión, pero nunca se ha localizado su ubicación principal.",
  "Y la pregunta sigue siendo la misma:",
  "¿Qué ocurrió realmente con el MH370?"],
 'identidad': ["Imagina despertar mañana y descubrir que absolutamente nadie sabe quién eres...",
  "Tu familia no te reconocería.",
  "Tus amigos te mirarían como a un completo desconocido, y hasta tus propias fotografías parecerían pertenecerle a otra persona.",
  "Intentarías demostrar quién eres, pero tus documentos serían lo único que te conectaría con tu antigua vida.",
  "Y lo peor es que, aunque tú recuerdes perfectamente a todos... para ellos, nunca has existido.",
  "Pero hay una pregunta aterradora:",
  "¿cómo demostrarías que eres tú?"],
 'factura': ["Un día recibió una factura por algo que jamás había comprado... y cuando investigó, descubrió algo absurdo.",
  "Todo comenzó cuando un hombre recibió un cobro inesperado a su nombre.",
  "Él estaba convencido de que se trataba de un error, así que decidió investigar.",
  "Pero cuanto más revisaba los datos, más extraño parecía todo.",
  "Había información que coincidía con la suya, aunque él aseguraba no haber realizado esa compra.",
  "¿Un error administrativo? ¿Una identidad equivocada? ¿O alguien estaba utilizando sus datos?",
  "Y lo más extraño es que la historia todavía necesitaba una explicación."],
 'calais': ["Una decisión equivocada pudo cambiar el destino de una guerra... y todo dependía de un solo hombre.",
  "Durante la Segunda Guerra Mundial, los Aliados preparaban una de las operaciones militares más importantes de la historia: el desembarco de Normandía.",
  "Pero había un problema: los alemanes esperaban una invasión en otro lugar.",
  "Los Aliados utilizaron engaños, información falsa y estrategias para convencer a Hitler de que el ataque principal ocurriría en el paso de Calais.",
  "Los alemanes mantuvieron fuerzas esperando allí, mientras el desembarco real se desarrollaba en Normandía.",
  "Una operación de engaño que ayudó a cambiar el rumbo de la guerra."],
 'mentira': ["¡Tu vida entera fue una mentira!",
  "Imagina descubrir que todas las personas que conoces te han estado mintiendo.",
  "Un día encuentras un teléfono escondido en tu habitación.",
  "Lo enciendes y descubres una carpeta con cientos de fotografías tuyas.",
  "Pero hay algo extraño: algunas fueron tomadas antes de que nacieras.",
  "Abres el último archivo y encuentras un vídeo.",
  "En él aparece tu propia voz diciendo:",
  "«Si estás viendo esto, significa que ya descubrieron que lo sabes».",
  "Y entonces alguien toca la puerta.",
  "Pero tú vives solo."],
})
SCRIPTS.update({
 'formulario': ["Guía para diligenciar el formulario de recolección de apoyos. A continuación le explicamos, paso a paso, cómo llenarlo correctamente.",
  "El formulario se imprime en una sola hoja tamaño oficio. Por el frente va el formulario, y la parte de atrás se mantiene completamente en blanco: allí no se escribe nada.",
  "La parte superior ya viene impresa con la información del grupo significativo de ciudadanos y el nombre del aspirante. Esa sección no se modifica.",
  "Antes de firmar, solicite y lea la información del candidato que aparece en el formulario.",
  "Cada ciudadano diligencia un solo renglón, de su propio puño y letra, con letra legible y clara, sin borrones ni tachones.",
  "Paso uno. En la casilla Número de cédula, escriba su número completo, con números claros.",
  "Paso dos. En Nombres y apellidos, escriba en letras mayúsculas. Puede registrar cualquiera de sus nombres, pero siempre su primer apellido.",
  "Paso tres. En la casilla Firma, firme usted mismo. Un renglón sin firma no cuenta como apoyo.",
  "Si la persona no sabe escribir, puede colocar su huella dactilar legible en la casilla de firma, y pedir que alguien más registre sus datos, dejando constancia de que se trata de una firma a ruego.",
  "Si una persona con discapacidad no puede escribir ni colocar su huella, el responsable de la recolección registra sus nombres, apellidos y cédula, y en la casilla de firma deja constancia del tipo de discapacidad.",
  "Evite estos errores: renglones sin firma, nombres en minúscula, números poco claros, y borrones o tachones.",
  "Recuerde que la información se valida con la base de datos de la Registraduría, y que los datos personales se tratan conforme a la Ley 1581 de 2012.",
  "Gracias por su apoyo y por diligenciar el formulario correctamente."],
})
SCRIPTS.update({
 'sol': ["¿Qué pasaría si el Sol desapareciera?",
  "Imagina que miras al cielo mañana... y el Sol simplemente ha desaparecido.",
  "Pero hay algo todavía más extraño:",
  "durante aproximadamente 8 minutos y 20 segundos, la Tierra no notaría absolutamente nada.",
  "¿Por qué? Porque ese es el tiempo que tarda la luz solar en llegar hasta nosotros.",
  "Después... el cielo comenzaría a oscurecerse.",
  "Las temperaturas empezarían a caer,",
  "las plantas dejarían de realizar la fotosíntesis y los ecosistemas entrarían en una crisis.",
  "Pero hay algo que pocos saben:",
  "la Tierra también dejaría de orbitar alrededor del Sol y continuaría moviéndose en línea recta por el espacio.",
  "Y entonces nuestro planeta se convertiría en un mundo oscuro y helado."],
 'voynich': ["El libro que nadie ha conseguido descifrar.",
  "Existe un libro que lleva siglos desafiando a los expertos... y nadie sabe con certeza qué significa.",
  "Se llama manuscrito Voynich.",
  "Fue escrito hace aproximadamente 600 años,",
  "y contiene cientos de páginas llenas de símbolos, plantas extrañas, diagramas y dibujos que parecen sacados de otro mundo.",
  "Lo más extraño es que su escritura no corresponde a ningún idioma identificado.",
  "Criptógrafos, lingüistas y especialistas han intentado descifrarlo durante generaciones.",
  "Incluso se ha propuesto que podría ser un código, un idioma desconocido o una obra inventada.",
  "Pero ninguna explicación ha conseguido demostrar de forma definitiva qué significa.",
  "Y aquí viene la pregunta:",
  "¿esconde un conocimiento perdido... o es el engaño más elaborado de la historia?"],
 'luna': ["¿Qué pasaría si la Luna desapareciera esta noche?",
  "Esta noche miras al cielo... pero hay algo que falta.",
  "La Luna ha desaparecido.",
  "Y aunque parezca imposible, nuestro planeta empezaría a experimentar cambios importantes.",
  "Lo primero: las mareas cambiarían drásticamente,",
  "porque la Luna es la principal responsable de las mareas oceánicas.",
  "Pero eso no es todo.",
  "Muchas especies que dependen de la luz lunar para orientarse, alimentarse o reproducirse tendrían que adaptarse.",
  "Y existe algo todavía más importante:",
  "a lo largo de millones de años, la Luna ha contribuido a estabilizar la inclinación del eje terrestre.",
  "Sin ella, esa inclinación podría variar mucho más.",
  "La Tierra seguiría existiendo... pero su futuro podría ser muy diferente.",
  "¿Te imaginas un cielo sin Luna?"],
})
SCRIPTS.update({
 'embarazo': ["¿Qué pasa dentro de una mamá durante el embarazo?",
  "Todo empieza con una sola célula, más pequeña que un grano de sal.",
  "Alrededor de la quinta semana, ya tiene un corazón diminuto que empieza a latir.",
  "A los tres meses mide como un limón, y ya puede mover sus manos y sus pies.",
  "Mientras tanto, la placenta y el cordón umbilical le llevan oxígeno y alimento desde la mamá.",
  "Alrededor de los cinco meses, el bebé empieza a escuchar sonidos, y con el tiempo aprende a reconocer la voz de su mamá.",
  "El cuerpo de la mamá también cambia: su corazón bombea casi un cincuenta por ciento más de sangre.",
  "En los últimos meses, el bebé gana peso rápidamente y se acomoda cabeza abajo.",
  "Y después de unas cuarenta semanas, llega el gran momento.",
  "Una sola célula se convirtió en una persona nueva.",
  "¿Sabías todo lo que pasa en solo nueve meses?"],
})
# per-video voice: (voice, rate, pitch). Default = NARRADOR: male adult, neutral Latin-American Spanish,
# fast/energetic/persuasive curiosity-narrator style (closest free match to ElevenLabs 'Fernando Martinez').
NARRADOR = ('es-MX-JorgeNeural', '+14%', '+2Hz')
# punchy narrator polish: presence EQ + compression (applied to the raw voice before timing)
NARRADOR_FX = 'highpass=f=80,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3200:t=q:w=1.2:g=3.5,equalizer=f=9000:t=q:w=1:g=1.5,acompressor=threshold=-20dB:ratio=3.5:attack=5:release=60:makeup=3'
VOICES = {'firmas_serio': ('es-CO-SalomeNeural', '+0%', '+0Hz'), **{n: ('es-ES-AlvaroNeural', '+10%', '+0Hz') for n in ('identidad', 'factura', 'calais', 'formulario', 'relojes')}, 'paises': ('es-ES-AlvaroNeural', '+17%', '+0Hz'), **{n: ('es-ES-AlvaroNeural', '+2%', '+0Hz') for n in ('sol', 'voynich', 'luna', 'embarazo')}, **{n: ('es-ES-AlvaroNeural', '+10%', '+0Hz') for n in ('saturno', 'agua', 'cubo', 'dolor')}}
SR = 48000
def norm(x): return re.sub(r'[^\wáéíóúñü]', '', x.lower())
async def main(name):
    sents = SCRIPTS[name]
    vo, rate, pitch = VOICES.get(name, NARRADOR)
    c = edge_tts.Communicate(' '.join(sents), vo, rate=rate, pitch=pitch, boundary='WordBoundary', proxy=PROXY)
    b = []
    with open(f'audio/{name}_raw.mp3', 'wb') as f:
        async for ch in c.stream():
            if ch['type'] == 'audio': f.write(ch['data'])
            elif ch['type'] == 'WordBoundary': b.append((ch['text'], ch['offset'] / 1e7, (ch['offset'] + ch['duration']) / 1e7))
    # edge-tts merges numbers with the next word ("19 años"): split those boundaries proportionally
    sb = []
    for txt, s0, e0 in b:
        parts = txt.split()
        if len(parts) < 2: sb.append((txt, s0, e0)); continue
        tot = sum(len(x) for x in parts); acc = s0
        for x in parts: d = (e0 - s0) * len(x) / tot; sb.append((x, acc, acc + d)); acc += d
    b = sb
    words, j = [], 0
    for si, s in enumerate(sents):
        for tk in s.split():
            if not norm(tk): continue
            while norm(b[j][0]) != norm(tk) and not norm(tk).startswith(norm(b[j][0])): j += 1
            words.append({'w': tk, 's': b[j][1], 'e': b[j][2], 'seg': si}); j += 1
    # tighten pauses between sentences
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'audio/{name}_raw.mp3', '-af', NARRADOR_FX, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.float32)
    segs = {}
    for w in words: segs.setdefault(w['seg'], [w['s'], w['e']]); segs[w['seg']][1] = w['e']
    pieces, outt, shift = [np.zeros(int(.05 * SR), np.float32)], .05, {}
    for k in sorted(segs):
        s, e = segs[k]; e += .08; gap = .34 if k in (0, len(segs) - 2) else .22  # narrador: no long pauses
        shift[k] = outt - s
        pieces += [a[int(s * SR):int(e * SR)], np.zeros(int(gap * SR), np.float32)]; outt += (int(e * SR) - int(s * SR)) / SR + gap
    out = np.concatenate(pieces)
    for w in words: w['s'] = round(w['s'] + shift[w['seg']], 3); w['e'] = round(w['e'] + shift[w['seg']], 3)
    with wave.open(f'audio/{name}.wav', 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
    json.dump({'duration': round(len(out) / SR + .8, 2), 'offset': 0, 'voice': f'audio/{name}.wav', 'words': words}, open(f'src/{name}_words.json', 'w'), ensure_ascii=False)
    for k in sorted(segs): print(k, ' '.join(f"{w['w']}@{w['s']:.2f}" for w in words if w['seg'] == k))
asyncio.run(main(sys.argv[1]))
