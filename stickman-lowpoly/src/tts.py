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
VOICES = {'firmas_serio': ('es-CO-SalomeNeural', '+0%', '+0Hz'), **{n: ('es-ES-AlvaroNeural', '+10%', '+0Hz') for n in ('identidad', 'factura', 'calais', 'formulario', 'relojes')}, 'paises': ('es-ES-AlvaroNeural', '+17%', '+0Hz'), **{n: ('es-ES-AlvaroNeural', '+2%', '+0Hz') for n in ('sol', 'voynich', 'luna', 'embarazo')}}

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

# ---- canal "historias con giro inesperado" (2026-12-07) ----
SCRIPTS.update({
 'ladron': ["¡El ladrón que entró a la casa equivocada!",
  "Una noche, un ladrón entró por la ventana de una casa enorme.",
  "Llenó su bolsa con relojes, joyas, y hasta una televisión.",
  "Pero cuando iba a salir, la luz se encendió.",
  "Un abuelito en pijama lo estaba mirando.",
  "El ladrón se quedó congelado... pero el abuelito solo sonrió y le dijo: «¿Quieres un café?»",
  "Se sentaron en la cocina, y el anciano le contó que vivía muy solo.",
  "El ladrón se sintió tan culpable, que devolvió todo, y hasta le dejó dinero sobre la mesa.",
  "Se despidió con un abrazo, y salió por la puerta principal.",
  "Diez minutos después, el abuelito también salió... con la bolsa llena.",
  "Porque esa casa... tampoco era suya."],
 'genio': ["¿Qué pedirías si un genio te diera tres deseos?",
  "Tomás encontró una lámpara vieja en una tienda de antigüedades.",
  "Al frotarla, apareció un genio enorme que le concedió tres deseos.",
  "Primero pidió ser millonario, y su casa se llenó de oro.",
  "Después pidió ser famoso, y el mundo entero empezó a gritar su nombre.",
  "Pero pronto ya no podía salir a la calle. No tenía amigos, ni paz, ni un minuto para él.",
  "Así que usó su último deseo: «Quiero volver a mi vida normal».",
  "El genio sonrió... y por primera vez, pareció aliviado.",
  "Todo se volvió oscuro.",
  "Tomás despertó en un lugar pequeño y dorado... dentro de la lámpara.",
  "Y afuera, el genio, ahora con forma humana, susurró: «Yo también pedí lo mismo»."],
 'sofia': ["¡El mensaje que llegó desde su propio teléfono!",
  "Sofía recibió un mensaje de un número desconocido: «Mañana va a llover. Lleva paraguas».",
  "El cielo estaba despejado, pero al día siguiente cayó una tormenta.",
  "Después llegó otro: «Tu jefe te va a felicitar»... y así fue.",
  "Cada mensaje se cumplía al pie de la letra.",
  "Hasta que una noche llegó uno diferente:",
  "«Pase lo que pase, no abras la puerta».",
  "Minutos después, alguien tocó tres veces.",
  "Sofía no abrió. Revisó el número otra vez... y se le heló la sangre.",
  "Era su propio número.",
  "Y del otro lado de la puerta, se escuchó su propia voz: «Sofía, ábreme. Soy tú»."],
})

# ---- guiones del usuario (2026-12-07): propina, examen, piloto ----
SCRIPTS.update({
 'propina': ["Este hombre dejó quinientos dólares de propina... por un café.",
  "La mesera pensó que era un error, y corrió tras él.",
  "«Señor, se le olvidó esto.» Él sonrió y le dijo: «No es para ti.»",
  "«Es para la señora que trabajaba aquí hace quince años.»",
  "«Un día entré sin un peso. Tenía tanta hambre que no podía ni pararme.»",
  "«Una mesera me dio de comer... y lo pagó de su propio sueldo.»",
  "La mesera joven se quedó en silencio... esa señora era su mamá.",
  "A veces el bien que haces... regresa a tu familia. ¿Lo adivinaste?"],
 'examen': ["Este profesor puso un examen con una sola pregunta... y casi todos reprobaron.",
  "Los estudiantes pensaron que sería el examen más fácil de su vida.",
  "Hasta que leyeron la pregunta...",
  "«¿Cómo se llama la señora que limpia este salón?»",
  "«¡Eso no es justo, profe! ¿Eso qué tiene que ver?»",
  "Ella había limpiado ese salón todos los días durante cuatro años... y nadie sabía su nombre.",
  "El profesor dijo: «En la vida conocerán a muchas personas. Todas importan.»",
  "¿Tú sabes cómo se llama la persona que limpia tu lugar?"],
 'piloto': ["Este piloto se negó a despegar... y doscientos pasajeros lo odiaron.",
  "El vuelo ya llevaba una hora de retraso. Todos estaban furiosos.",
  "«Damas y caballeros, no vamos a despegar.» No dio ninguna explicación.",
  "Lo insultaron. Lo grabaron. Lo llamaron incompetente.",
  "Pero minutos antes, él había notado algo que nadie más vio...",
  "Los mecánicos revisaron el motor... y encontraron una pieza a punto de romperse.",
  "«Si hubieras despegado... ese avión no habría llegado.»",
  "Los que lo insultaron... le debían la vida. ¿Tú qué hubieras hecho?"],
})

# 2026-12-07: three user scripts (supervivencia, combinación absurda, peligro real), cartoon 3D at 60 fps, NARRADOR voice
SCRIPTS.update({
 'planetas': ["Te dejan en cada planeta sin traje. ¿Cuánto aguantas?",
  "Marte.",
  "El aire es tan delgado que la saliva te empieza a hervir en la lengua.",
  "En 15 segundos te desmayas.",
  "En dos minutos, se acabó.",
  "Venus.",
  "Hace 460 grados y la presión es como estar a casi un kilómetro bajo el mar.",
  "No alcanzas ni a gritar. Menos de un segundo.",
  "Júpiter.",
  "No hay suelo. Caes, y caes, y caes… mientras la presión te aplasta poco a poco.",
  "Neptuno.",
  "Doscientos grados bajo cero y vientos de dos mil kilómetros por hora.",
  "Solo hay un planeta donde sobrevives sin traje… y lo estás pisando ahora mismo."],
 'encendedor': ["Hace 50 mil años, un hombre de las cavernas encuentra esto.",
  "Lo aprieta sin querer… y aparece fuego.",
  "Para su tribu, hacer fuego toma horas frotando palos.",
  "Él lo hace en un segundo.",
  "Lo vuelven jefe.",
  "Le traen la mejor carne.",
  "Le temen.",
  "Lo adoran como a un dios.",
  "Pero un día…",
  "Clic.", "Clic.", "Clic.",
  "Nada.",
  "El gas se acabó.",
  "Y esa misma noche, la tribu entera descubre que su dios… era solo un hombre con suerte."],
 'carro': ["Si tu carro cae al agua, lo primero que vas a querer hacer es abrir la puerta.",
  "No lo hagas.",
  "El agua empuja la puerta con una fuerza enorme.",
  "No vas a poder abrirla, y vas a perder los segundos que importan.",
  "Tienes casi un minuto antes de que el agua llegue a las ventanas.",
  "Úsalo así:",
  "Uno: quítate el cinturón.",
  "Dos: abre o rompe la ventana de inmediato, antes de que se hunda.",
  "Tres: si vas con niños, sácalos primero.",
  "Cuatro: sal por la ventana. No esperes.",
  "Cinturón, ventana, fuera.",
  "Recuérdalo… algún día puede salvarte la vida."],
})

# 2026-12-08: three user scripts (giro inesperado), cartoon 3D, 60 fps, NARRADOR voice
SCRIPTS.update({
 'ventana': ["A las 3 de la mañana, Tomás agarró una piedra y rompió la ventana de su vecino.",
  "Los vidrios cayeron dentro de la casa.",
  "Se encendieron las luces.",
  "El vecino salió gritando, furioso, y llamó a la policía.",
  "Tomás no dijo nada.",
  "Solo se quedó ahí, parado, mirando la casa.",
  "Cuando llegó la patrulla, el policía entró…",
  "y salió corriendo a abrir todas las puertas.",
  "La casa estaba llena de gas.",
  "Tomás lo había olido desde la calle.",
  "Tocó el timbre diez veces.",
  "Nadie abrió.",
  "Toda la familia ya estaba dormida… y no iba a despertar.",
  "Esa piedra fue lo único que los mantuvo vivos."],
 'altura': ["En mi ciudad, cada mentira que dices te quita un centímetro de altura.",
  "Por eso aquí nadie miente.",
  "Los más altos son los más respetados.",
  "Mi mamá mide apenas un metro.",
  "En el barrio la señalan.",
  "Dicen que es la mujer más mentirosa del pueblo.",
  "Yo crecí con vergüenza de caminar a su lado.",
  "Hasta que un día encontré su diario.",
  "Tenía todas sus mentiras anotadas.",
  "«No tengo hambre, ya comí.»",
  "«No estoy cansada.»",
  "«Todo va a estar bien, hijo.»",
  "Cada centímetro que perdió… lo perdió por mí."],
 'abuelo': ["Mi abuelo nunca dejó que nadie arreglara su reloj…",
  "El reloj de mi abuelo llevaba 40 años marcando las 4:17.",
  "Le ofrecimos arreglarlo mil veces.",
  "Le regalamos relojes nuevos.",
  "Nunca se los puso.",
  "«Así está bien», decía.",
  "Cuando murió, me lo dejaron a mí.",
  "Lo llevé a un relojero para por fin repararlo.",
  "El relojero lo abrió… y me miró raro.",
  "«Este reloj no está dañado.",
  "Alguien lo detiene a mano.",
  "Todos los días.»",
  "Adentro había un papelito doblado.",
  "Decía:",
  "«4:17.",
  "La hora en que tu abuela me dijo que sí.»"],
})
# 2026-12-08 (later): canal curiosidades "¿Qué pasaría si…?", guiones del usuario, cartoon 3D, 60 fps, NARRADOR voice
SCRIPTS.update({
 'mente': ["¿Qué pasaría si mañana todo el mundo pudiera escuchar lo que piensas?",
  "Siete de la mañana.", "Tu mamá te pregunta si te gustó el desayuno.",
  "Dices «riquísimo»…", "pero todos escuchan: «sabe a cartón».",
  "Primer castigo del día.",
  "Ocho de la mañana.", "En el bus nadie habla, pero el ruido es insoportable:",
  "cuarenta cabezas pensando en comida, en sueño y en el chisme del vecino.",
  "Diez de la mañana.", "Tu jefe da una reunión.",
  "Todos sonríen…", "y todos piensan: «qué aburrido».",
  "Él lo escucha.", "Y él también piensa lo mismo.",
  "Una de la tarde.", "Las tiendas quiebran: ya nadie puede decir «solo estoy mirando».",
  "Seis de la tarde.", "Las primeras citas duran tres segundos.",
  "Pero las parejas que siguen juntas… se aman de verdad.",
  "El único que tiene un día tranquilo es tu perro.",
  "Siempre ha pensado lo mismo: «comida, comida, te quiero»."],
 'bostezo': ["¿Y si tu bostezo fuera un arma?",
  "Cada vez que bostezas, todos a tu alrededor se quedan dormidos.",
  "Día uno.", "Bostezas en clase, y se duermen treinta alumnos y la profesora.",
  "Nadie hace el examen.", "Te vuelves una leyenda.",
  "Día dos.", "Bostezas en el cine.", "Se duerme toda la sala…",
  "y tú también te pierdes el final.",
  "Día tres.", "Tu hermano no deja de gritar.",
  "Un bostezo, y paz absoluta.", "Tu mamá te ofrece dinero por cada noche.",
  "Día cuatro.", "Te contratan en un hospital para dormir a los pacientes nerviosos.",
  "Eres el empleado del mes.",
  "Día cinco.", "Error grave: bostezas en el carro…",
  "y el chofer eras tú.",
  "Despiertas.", "Estás en clase.",
  "La profesora te mira y te dice: «¿Otra vez dormido?»",
  "Y en ese momento… ella bosteza."],
 'grito': ["Ocho mil millones de personas gritando a la vez… ¿se escucharía desde el espacio?",
  "Imagina que a las doce en punto todo el planeta grita con todas sus fuerzas.",
  "Lo lógico sería que el grito se sumara y se volviera un rugido gigante.",
  "Pues no.",
  "Estamos repartidos por todo el mundo, y el sonido se apaga rápido con la distancia.",
  "Solo escucharías a tus vecinos.",
  "Y desde el espacio no se oye nada de nada, porque allí no hay aire que lleve el sonido.",
  "Pero el verdadero problema viene después:",
  "millones de bebés despertando, perros ladrando, alarmas de carro sonando…",
  "y todo el mundo con la garganta destrozada.",
  "El día del grito mundial no se acabaría el mundo…",
  "solo se acabarían las pastillas para la garganta."],
})
# 2026-12-09: canal curiosidades "¿Qué pasaría si…?", guiones del usuario, cartoon 3D, 60 fps, NARRADOR voice
SCRIPTS.update({
 'arepas': ["Llegas a Roma con arepas… y te arrestan en diez segundos.",
  "¿Por qué?", "Porque en Roma el maíz no existía.",
  "Venía de América, y faltaban más de mil años para que llegara a Europa.",
  "Para ellos eres un brujo con comida amarilla y misteriosa.",
  "Un soldado se atreve a probarla…", "y se le iluminan los ojos.",
  "Al día siguiente la fila le da la vuelta al Coliseo.",
  "Los vendedores de pan te odian.", "El Senado discute si tus arepas son legales.",
  "Pero entonces llega una orden directa del César…",
  "No viene a arrestarte.", "Te quiere como su cocinero personal.",
  "¿Y tú qué llevarías a Roma? Comenta."],
 'azteca': ["Llegas a Tenochtitlan con cien por ciento de batería… y tienes un problema enorme.",
  "Sin señal, sin wifi y sin enchufes.", "Pero te queda la cámara.",
  "Le tomas una foto a un guerrero águila…", "y él ve su cara atrapada en una piedra brillante.",
  "En minutos te llevan ante el emperador Moctezuma.",
  "Le pones música.", "Le muestras la linterna.", "Todos se arrodillan: creen que eres un dios.",
  "Durante días vives como un rey.",
  "Hasta que la pantalla te muestra lo que temías…", "uno por ciento de batería.",
  "El dios se está quedando sin poder…", "y todos te están mirando.",
  "¿Qué harías tú?"],
 'gravedad5': ["Durante cinco segundos la gravedad se apaga… y lo peor no es cuando se va.",
  "Segundo uno:", "la Tierra gira a más de mil seiscientos kilómetros por hora en el ecuador.",
  "Sin nada que te sujete, sales disparado en línea recta…",
  "Segundo dos:", "todo lo que no está anclado flota: autos, perros, el café de alguien.",
  "Segundo tres:", "los océanos, que ya no tienen nada que los empuje hacia abajo, empiezan a levantarse.",
  "Segundo cuatro:", "el aire empieza a escaparse hacia el espacio y te zumban los oídos.",
  "Segundo cinco:", "ya estás a unos cuarenta centímetros del suelo…",
  "Y entonces… la gravedad vuelve.", "Todo lo que subió cae al mismo tiempo.",
  "¿Tú sobrevivirías?"],
})
SR = 48000
# 2026-12-09: canal historias con giro, guiones del usuario (billeteras, cocinero, platos), cartoon 3D, 60 fps, NARRADOR voice
SCRIPTS.update({
 'billeteras': ["Robaba una billetera cada día… y al día siguiente la devolvía.",
  "Siempre en el mismo vagón, siempre a la misma hora.",
  "La policía lo estuvo siguiendo durante semanas.",
  "No entendían nada.",
  "Las víctimas tampoco: les volvía la billetera completa, con una notita adentro.",
  "Hasta que un día lo atrapan.",
  "«¿Por qué robas si lo devuelves todo?»",
  "Él saca una foto vieja: un hombre en ese mismo vagón.",
  "«Mi papá se murió ahí de un infarto.",
  "Nadie lo ayudó porque nadie lo miró.",
  "Yo solo quería que, por un día, la gente revisara sus bolsillos…",
  "y se diera cuenta de que hay alguien al lado.»"],
 'cocinero': ["Lo humillaron en su primer día… sin saber quién era.",
  "El chef le tiró la comida a la basura.",
  "«Esto no sirve, abuelo.»",
  "Los meseros se burlaban de él a sus espaldas.",
  "Él no decía nada.",
  "Solo observaba y anotaba todo en una libretita.",
  "Pero lo que más vio fue a la muchacha que lavaba los platos, la única que le compartía su almuerzo.",
  "Un viernes, el gerente reúne a todo el personal.",
  "«Les presento al nuevo dueño.»",
  "Era él.",
  "El chef se puso pálido.",
  "Pero no despidió a nadie.",
  "Solo hizo un anuncio: la nueva jefa de cocina sería la muchacha que lavaba los platos."],
 'platos': ["Todas las noches servía dos platos… aunque vivía solo.",
  "Los vecinos decían que había perdido la cabeza.",
  "Un día, un niño del edificio se atrevió a preguntarle:",
  "«¿Para quién es el otro plato?»",
  "«Para quien lo necesite», respondió.",
  "El niño se rió y se fue.",
  "Pero años después, ese niño ya creció y la vida se le derrumba.",
  "Perdió el trabajo y no tiene a dónde ir.",
  "Sin saber por qué, termina caminando hasta el viejo edificio.",
  "La puerta está abierta.",
  "El anciano ya no está…",
  "Pero en la mesa hay dos platos servidos, todavía calientes, y una nota:",
  "«Sabía que algún día vendrías.»"],
})
# 2026-12-10: canal curiosidades "¿Qué pasaría si…?", guiones del usuario (congelar, acelerar, crecer), cartoon 3D, 60 fps, NARRADOR voice
SCRIPTS.update({
 'congelar': ["Si detuvieras el tiempo cinco segundos, desearías no haberlo hecho.",
  "Chasqueas los dedos y el mundo entero se congela.",
  "Los carros, la gente, hasta una paloma en pleno vuelo.",
  "Todo, menos tú.",
  "Segundo uno:", "te sientes un dios.", "Podrías hacer lo que quisieras.",
  "Segundo dos:", "todo se pone negro.", "La luz también se detuvo y ya no llega a tus ojos.", "Estás ciego.",
  "Segundo tres:", "gritas pidiendo ayuda, pero no se oye nada.", "El sonido necesita aire que se mueva, y el aire está quieto.",
  "Segundo cuatro:", "intentas correr, pero no puedes mover ni un dedo.", "El aire congelado te encierra como si fuera cemento.",
  "Segundo cinco:", "intentas respirar y nada entra a tus pulmones.", "Estás atrapado, ciego y sin aire.",
  "Y de golpe, ¡todo vuelve!", "Caes al suelo, temblando.", "La gente te mira raro, porque para ellos no pasó absolutamente nada.",
  "Pero para ti fueron los cinco segundos más largos de tu vida.",
  "Ahora dime: ¿volverías a chasquear los dedos?"],
 'acelerar': ["Si empezaras a correr y no pudieras parar, en poco más de una hora saldrías de la Tierra.",
  "La regla es simple: cada segundo vas diez kilómetros por hora más rápido.",
  "Segundo cinco:", "ya superas al humano más veloz de la historia.",
  "Segundo doce:", "rebasas a los carros en la autopista.", "Los conductores no lo pueden creer.",
  "Segundo treinta y cinco:", "alcanzas a un Fórmula Uno.", "El viento te deforma la cara y casi no puedes respirar.",
  "Minuto y medio:", "vas tan rápido como un avión.", "Chocar con un mosquito se siente como una pedrada.",
  "Minuto dos:", "¡bum!", "Rompes la barrera del sonido y revientas las ventanas a tu paso.",
  "Minuto seis:", "el aire frente a ti quema más que un horno.", "Aquí ya no sobrevivirías.",
  "Pero imagina que eres indestructible.", "Minuto cuarenta y siete:", "tus pies dejan de tocar el suelo.", "Estás en órbita.",
  "Y poco después de una hora, escapas de la gravedad de la Tierra para siempre.",
  "¿Lo peor?", "Tus piernas siguen corriendo.",
  "¿En qué minuto te rendirías?"],
 'crecer': ["Si crecieras un metro cada día, en dos semanas tu propio cuerpo te destruiría.",
  "Día uno:", "mides dos metros setenta.", "Ya casi igualas al hombre más alto de la historia.",
  "Día dos:", "miras un aro de baloncesto desde arriba.", "Todos los equipos quieren ficharte.",
  "Día cuatro:", "miras a una jirafa a los ojos.", "Ya no te queda ropa, ni cama, ni zapatos.",
  "Día siete:", "tu corazón sufre para subir la sangre hasta tu cabeza.", "Te mareas con solo levantarte.",
  "Día diez:", "eres tan alto como un edificio de cuatro pisos.", "Te comes un camión de comida y sigues con hambre.",
  "Día quince:", "eres diez veces más alto, pero pesas mil veces más.", "¡Setenta toneladas!",
  "Y ese es el problema:", "tus huesos solo aguantan cien veces más.", "Das un paso y, ¡crac!, se rompen.",
  "Pero si sobrevivieras, en un año pasarías la Torre Eiffel.",
  "Y en veinticuatro años, el monte Everest te quedaría pequeño.",
  "¿En qué día te rendirías?"],
})
GAPS = {'billeteras': {0: .35, 3: .3, 5: .35, 7: .3, 9: .3}, 'cocinero': {0: .35, 2: .3, 5: .3, 6: .3, 8: .25, 9: .35, 10: .3}, 'platos': {0: .35, 1: .3, 5: .4, 8: .3, 10: .35}, 'mente': {0: .35, 5: .3, 8: .3, 14: .3, 16: .25, 19: .3, 20: .2}, 'bostezo': {0: .3, 1: .3, 5: .3, 9: .3, 13: .3, 16: .3, 18: .12, 19: .6, 20: .3, 22: .25}, 'grito': {0: .4, 2: .2, 3: .3, 5: .3, 6: .3, 9: .35}, 'ventana': {0: .3, 5: .3, 7: .35, 8: .3, 12: .35}, 'altura': {0: .3, 3: .3, 6: .35, 8: .3, 11: .4}, 'abuelo': {0: .35, 5: .3, 8: .3, 11: .3, 13: .18, 14: .3}, 'encendedor': {8: .3, 9: .38, 10: .38, 11: .55, 12: .3}, 'planetas': {0: .3, 4: .3, 7: .3, 9: .3, 11: .4}, 'carro': {1: .3, 5: .25, 10: .35}}
GAPS = {**GAPS, 'arepas': {0: .35, 1: .12, 3: .28, 6: .3, 9: .3, 10: .3, 12: .35}, 'azteca': {0: .35, 2: .15, 4: .3, 5: .25, 8: .3, 9: .3, 11: .35, 13: .35}, 'gravedad5': {0: .35, 3: .3, 5: .25, 7: .25, 9: .25, 11: .2, 12: .1, 13: .35}, 'mente': {0: .35, 5: .3, 8: .3, 14: .3, 16: .25, 19: .3, 20: .2}, 'bostezo': {0: .3, 1: .3, 5: .3, 9: .3, 13: .3, 16: .3, 18: .12, 19: .6, 20: .3, 22: .25}, 'grito': {0: .4, 2: .2, 3: .3, 5: .3, 6: .3, 9: .35}, 'ventana': {0: .3, 5: .3, 7: .35, 8: .3, 12: .35}, 'altura': {0: .3, 3: .3, 6: .35, 8: .3, 11: .4}, 'abuelo': {0: .35, 5: .3, 8: .3, 11: .3, 13: .18, 14: .3}, 'encendedor': {8: .3, 9: .38, 10: .38, 11: .55, 12: .3}, 'planetas': {0: .3, 4: .3, 7: .3, 9: .3, 11: .4}, 'carro': {1: .3, 5: .25, 10: .35}}
# 2026-12-10: historia larga del usuario «El Sol acaba de desaparecer» (8 min 20 s), cartoon 3D, 60 fps, NARRADOR voice
SCRIPTS['sol8'] = ['El Sol acaba de desaparecer.', 'Y eres la única persona en la Tierra que lo sabe.', 'Afuera el cielo sigue azul.', 'Los niños siguen jugando.', 'Tu mamá te pregunta qué quieres almorzar.', 'Te quedan ocho minutos y veinte segundos de luz.', 'Y la primera persona a la que se lo cuentes no te va a creer.', 'Son las doce en punto.', 'Tu celular vibra.', 'Es un mensaje, y viene de tu propio número.', 'Dice:', '«El Sol acaba de desaparecer.', 'Busca a Luna.', 'Toca la puerta de don Ernesto.', 'Vayan al túnel».', 'Y al final, sin ninguna explicación, un número:', 'cuarenta y siete.', 'Te ríes.', 'Tiene que ser una broma.', 'Te asomas a la ventana y ahí está el Sol, brillando como siempre.', 'Pero hay un problema.', 'Ese Sol que estás viendo es viejo.', 'Su luz tarda ocho minutos y veinte segundos en llegar a la Tierra.', 'Si desapareciera ahora mismo, lo seguirías viendo en el cielo, como una foto de alguien que ya se fue.', 'El celular vibra otra vez:', '«En diez segundos, a tu mamá se le va a caer un vaso».', 'Diez.', 'Nueve.', 'Ocho.', 'Miras hacia la cocina.', 'Tres.', 'Dos.', 'Uno.', 'El vaso explota contra el piso.', 'Ya no te estás riendo.', 'Siete minutos.', '«Mamá, sube al carro».', '«¿Qué? ¿Y el almuerzo?».', '«El Sol desapareció».', 'Ella mira por la ventana.', 'Mira el Sol.', 'Te mira a ti.', 'Y te pone la mano en la frente para ver si tienes fiebre.', 'Entonces entiendes algo terrible.', 'Nadie te va a creer, porque la prueba de que mientes está brillando en el cielo.', 'Así que dejas de explicar y dices lo único que funciona:', '«Es Luna. Tenemos que ir por ella».', 'Tu mamá agarra las llaves sin preguntar nada más.', 'Seis minutos.', 'Antes de subir, golpeas la puerta de don Ernesto, el vecino gruñón que nunca te devolvió el balón.', 'No sabes por qué está en el mensaje.', '«Necesito que venga conmigo».', '«¿Para qué?».', '«No tengo idea».', 'Don Ernesto te mira, agarra su caja de herramientas y dice:', '«Es lo más honesto que me han dicho en años».', 'Cinco minutos.', 'Mientras tu mamá maneja, llamas a Nico, tu mejor amigo.', 'Suena una vez.', 'Dos.', 'Tres.', 'Buzón de voz.', 'Le escribes: «Llámame, es urgente».', 'El mensaje queda sin leer.', 'Tres minutos.', 'Llegas al parque.', 'Hay cien niños corriendo, globos y música.', 'Es el último día soleado de la historia, y todos se están quejando del calor.', 'Ves a Luna, tu hermanita, en lo más alto del tobogán.', '«¡Cinco minutos más!», grita.', 'No tienes cinco minutos más.', 'Subes, la cargas y corres.', 'Todo el parque te mira como si estuvieras loco.', 'Un minuto.', 'Luna señala el cielo.', '«¿Por qué lloras, si está bonito?».', 'Diez segundos.', 'Miras el Sol por el reflejo de una ventana.', 'Quieres recordar ese color.', 'Tres.', 'Dos.', 'Uno.', 'Se apaga.', 'No es un atardecer.', 'No es un eclipse.', 'Es como si alguien hubiera bajado un interruptor.', 'En un instante, el mediodía se convierte en medianoche.', 'La música del parque sigue sonando.', 'Nadie grita todavía.', 'Durante tres segundos, la humanidad entera mira hacia arriba, en silencio.', 'Y aparecen las estrellas.', 'Miles.', 'A las doce y ocho de la tarde.', 'Después empiezan los gritos.', 'Pero lo peor no se ve.', 'En ese mismo instante, la Tierra quedó suelta.', 'La gravedad del Sol era la cuerda invisible que nos mantenía dando vueltas, y sus cambios también viajan a la velocidad de la luz.', 'Cuando se apagó el cielo, se cortó la cuerda.', 'Ahora el planeta entero sale disparado en línea casi recta hacia la oscuridad, a unos ciento siete mil kilómetros por hora.', 'Y tú no sientes absolutamente nada.', 'Luna señala un punto brillante.', '«¿Esa es una estrella?».', 'Es Júpiter.', 'Todavía brilla, porque la última luz del Sol sigue viajando hasta allá y rebotando hacia nosotros.', 'Es un mensaje de despedida.', 'En más o menos una hora, Júpiter también se va a apagar.', 'En la carretera todo es caos.', 'Faros, bocinas, gente parada en medio de la vía mirando hacia arriba.', 'Pero tú saliste antes que todos.', 'Esos ocho minutos son la diferencia entre avanzar y quedarte atrapado para siempre.', 'El túnel está en la montaña, en una vieja planta geotérmica.', 'Y por fin entiendes el mensaje.', 'Allá adentro hay algo que no necesita al Sol: el calor de la propia Tierra.', 'Una mujer con casco te apunta con una linterna.', 'Se llama Elena y es la ingeniera de la planta.', '«¿Cómo llegaron tan rápido?».', 'Le muestras el celular.', 'Ella lee el mensaje, ve el número cuarenta y siete y se queda pálida.', 'Pero no dice nada.', 'Primer día.', 'Afuera hace frío, pero se puede respirar.', 'La Tierra guarda calor, como una taza de café recién servida.', 'Todavía hay electricidad.']
GAPS['sol8'] = {17: 0.35, 26: 0.5, 27: 0.5, 28: 0.5, 30: 0.5, 31: 0.5, 32: 0.5, 35: 0.35, 34: 0.4, 48: 0.35, 47: 0.4, 56: 0.35, 55: 0.4, 58: 0.35, 59: 0.5, 60: 0.5, 64: 0.35, 63: 0.4, 73: 0.35, 72: 0.4, 76: 0.35, 75: 0.4, 79: 0.5, 80: 0.5, 81: 0.6, 82: 0.9, 91: 0.35, 118: 0.35, 0: 0.35}
VOICE = os.environ.get('VOICE', 'es-MX-JorgeNeural'); RATE = os.environ.get('RATE', '+12%'); PITCH = os.environ.get('PITCH', '+3Hz')
# 2026-12-11: canal curiosidades "¿Qué pasaría si…?", guiones del usuario (PDF): otro (otro tú en el universo), borde (viajar al borde del universo); cartoon 3D, 60 fps, NARRADOR voice
SCRIPTS['otro'] = ['Ahora mismo, en algún lugar del universo, hay alguien idéntico a ti, viendo este mismo video.', 'Y no es ciencia ficción.', 'Hay físicos que lo calcularon.', 'Todo lo que existe, incluido tú, está hecho de partículas.', 'Y hay un número limitado de formas de ordenarlas.', 'Si el universo es infinito, y eso todavía nadie lo sabe, tarde o temprano esas combinaciones se repiten.', 'Y una de ellas eres tú.', 'El físico Max Tegmark calculó a qué distancia estaría:', 'un uno seguido de tantos ceros que, escribiendo uno por segundo, tardarías unas veinte mil millones de veces la edad del universo.', 'Y no habría solo uno: habría infinitos tú.', 'Uno que eligió otra carrera.', 'Uno que nunca vio este video.', 'Así que sí: si el universo es infinito, existe otro tú.', 'Pero jamás lo conocerás.', '¿Qué le preguntarías?', 'Te leo en los comentarios.']
SCRIPTS['borde'] = ['Te subes a una nave a la velocidad de la luz y vas directo al borde del universo.', 'Spoiler: nunca llegas.', 'Pasas la Luna en poco más de un segundo.', 'El Sol, en ocho minutos.', 'Hasta aquí todo bien.', 'Pero la galaxia grande más cercana, Andrómeda, te toma dos millones y medio de años.', 'Y aquí viene el problema:', 'el universo se está estirando mientras viajas.', 'Las galaxias más lejanas se alejan más rápido de lo que tú avanzas.', 'El borde que vemos no es una pared.', 'Es solo hasta donde alcanzó a llegar la luz.', 'Detrás, casi seguro, hay más universo.', '¿Y fuera de todo?', 'Nadie lo sabe.', 'Algunos científicos creen que hay otros universos; otros, que la pregunta ni siquiera tiene sentido.', 'Puede que el universo no tenga afuera.', '¿Tú qué crees que hay?', 'Déjalo en los comentarios.']
GAPS['otro'] = {0: .35, 2: .3, 6: .35, 8: .3, 11: .3, 13: .35}
GAPS['borde'] = {0: .2, 1: .35, 4: .3, 5: .3, 8: .3, 11: .3, 13: .25, 14: .3}
# 2026-12-11 (b): cable de luz caído, guion del usuario; cartoon 3D, 60 fps, NARRADOR voice
SCRIPTS['cable'] = ['Si un cable de luz cae cerca de ti, lo peor que puedes hacer es salir corriendo.', 'Suena raro, ¿no?', 'Lo normal sería huir.', 'Pero correr te puede matar.', 'Cuando el cable toca el suelo, la electricidad se riega por la tierra como ondas en un charco:', 'más fuerte cerca del cable y más débil lejos.', 'Si das un paso largo, un pie queda en un anillo y el otro en otro con distinto voltaje.', 'La corriente sube por una pierna y baja por la otra.', 'Lo que hay que hacer:', 'pies juntos y pasitos cortos arrastrando los pies, sin separarlos nunca, hasta estar a unos diez metros.', 'Y si estás en un carro, quédate adentro y llama a emergencias.', 'Ahora ya sabes algo que le puede salvar la vida a alguien.', 'Compártelo.']
GAPS['cable'] = {0: .35, 3: .35, 5: .25, 7: .3, 9: .3, 10: .3}
# 2026-12-12: Alejandro Magno en Gaugamela (guion propio, al estilo de los shorts de referencia del usuario, ~62 s); cartoon 3D, 60 fps, NARRADOR voice
SCRIPTS['alejandro'] = ['Alejandro Magno tenía veinticinco años y estaba a punto de pelear contra el ejército más grande del mundo.', 'Año trescientos treinta y uno antes de Cristo, en Gaugamela.', 'Del otro lado, el rey persa Darío.', 'Dicen que tenía hasta cinco veces más soldados.', 'Darío hasta mandó aplanar el suelo para sus carros de guerra con cuchillas en las ruedas.', 'La noche antes, su general le dijo: ataquemos en la oscuridad.', 'Alejandro respondió: yo no robo victorias.', 'Y se fue a dormir.', 'Al amanecer hizo algo rarísimo.', 'En vez de atacar de frente, movió su ejército hacia la derecha.', 'Los persas lo siguieron para no quedar rodeados.', 'Darío soltó los carros con cuchillas.', 'Pero los macedonios les abrieron paso y tumbaron a los conductores con jabalinas.', 'Y entonces pasó lo que Alejandro estaba esperando:', 'de tanto estirarse, la línea persa se rompió en el centro.', 'Un hueco.', 'Alejandro agarró a su caballería, formó una cuña y entró por ahí, directo hacia Darío.', 'Darío lo vio venir y dio media vuelta.', 'El rey huyó.', 'Y sin su rey, el ejército más grande del mundo se vino abajo.', 'Con un solo movimiento, Alejandro se quedó con el Imperio persa.']
GAPS['alejandro'] = {0: .3, 1: .3, 7: .35, 14: .25, 15: .3, 18: .3}
# 2026-12-11: 3 historias del usuario (pájaro y guardabosques, gomitas = huevos de rana, carrito de balineras), cartoon 3D, 60 fps, NARRADOR voice
SCRIPTS['pajaro'] = ['Este pájaro cantaba cada mañana para una pareja que ya no existía…', 'hasta que un día, alguien le contestó.',
  'En su especie, las parejas cantaban a dúo:', 'él empezaba la canción y ella la terminaba.',
  'Pero él era el último.', 'Cada mañana cantaba su mitad…', 'y dejaba un silencio, esperando la otra parte.', 'Nunca llegaba.',
  'Don Ernesto, el viejo guardabosques, lo escuchaba todos los días desde su cabaña.', 'Y una noche tomó una decisión.',
  'Durante meses practicó a escondidas,', 'con una grabación que había hecho su abuelo, la mitad de la canción que cantaba la hembra.',
  'Un amanecer, el pájaro cantó su parte…', 'y del bosque, por primera vez en años, llegó la respuesta.', 'El pájaro voló hacia el sonido.',
  'No encontró una pareja.', 'Encontró a un viejo silbando con lágrimas en los ojos,', 'para que el último de su especie no se fuera sin que nadie le contestara.']
SCRIPTS['gomitas'] = ['Encontró dos gomitas en el campo… y estuvo a un segundo de comérselas.', '«¡Sofi, NO!», gritó el abuelo desde la cerca.',
  'Las miraron de cerca:', 'dentro de cada gomita había un puntito negro que se movía.',
  'Sofi las puso en un frasco con agua del charco.', 'Todos los días, antes de ir a la escuela, las revisaba.',
  'Un día salieron colitas.', 'Después, patitas.', 'Y una mañana, dos ranitas saltaron del frasco.',
  'Las devolvió al charco, y cada año volvía a ver si seguían ahí.', 'Siempre había más.',
  'Veinte años después, Sofi volvió a la finca.', 'El charco ahora era una laguna llena de ranas…', 'y ella, la bióloga que la protege.',
  'Todo empezó por dos gomitas que casi se come.']
SCRIPTS['carrito'] = ['Todos se rieron cuando su carrito se salió de la pista…', 'hasta que vieron la curva.',
  'Mateo tenía once años y un carrito de balineras hecho con tablas viejas.', 'Los demás llegaron con carritos nuevos, pintados y rapidísimos.',
  'La regla era una sola:', 'gana el primero que cruce la meta.', '¡Arrancaron!', 'Mateo quedó de último desde el primer metro.',
  'Antes de la curva, giró…', 'y se metió a la hierba.', 'Las carcajadas se oían desde la meta.',
  'Lo que nadie sabía es que Mateo pasaba por ahí todos los días.', 'Y esa mañana, una obra había dejado la curva llena de arena.',
  'Los carritos nuevos llegaron a la curva a toda velocidad', 'y patinaron uno tras otro.', 'Mateo, lento por la hierba, cruzó la meta solo.']
GAPS['pajaro'] = {0: .2, 1: .4, 3: .3, 4: .35, 5: .5, 6: .45, 7: .45, 9: .35, 11: .3, 12: .45, 13: .3, 14: .35, 15: .35}
GAPS['gomitas'] = {0: .3, 1: .3, 2: .15, 3: .3, 5: .3, 7: .25, 8: .3, 10: .4, 12: .15, 13: .4}
GAPS['carrito'] = {0: .2, 1: .4, 3: .3, 4: .15, 5: .3, 6: .25, 7: .3, 8: .2, 9: .3, 10: .4, 12: .3, 13: .1, 14: .35}
# 2026-12-12: 3 historias con giro del usuario (paloma, martin, herencia), cartoon 3D, cámara/grado RicksClips, 60 fps, NARRADOR voice
SCRIPTS['paloma'] = ['Durante veinte años, este preso alimentó a la misma paloma…', 'y los guardias se burlaban de él.', '«Está loco», decían.', '«Habla con un pájaro».',
  'El día que salió libre, nadie lo vino a buscar.', 'Ni una sola persona.', 'Bueno… casi nadie.', 'La paloma voló sobre él y lo guió calle por calle.',
  'Hasta llegar a una casa.', 'Una anciana abrió la puerta, con una caja llena de papelitos enrollados.', '«Hijo… llevo veinte años leyendo tus cartas».',
  'Nunca estuvo loco.', 'Esa paloma era su única forma de decirle a su madre que seguía vivo.']
SCRIPTS['martin'] = ['Martín se salvó de morir TRES veces…', 'y siempre había un anciano de sombrero mirándolo.',
  'La segunda vez, un ascensor se desplomó un segundo después de que él saliera.', 'La tercera, un puente se cayó frente a su auto.',
  'Martín estaba seguro:', 'era la Muerte… y lo estaba persiguiendo.', 'Una noche lo enfrentó:', '«¿Por qué me sigues?', '¡Déjame en paz!».',
  'El anciano sonrió:', '«No soy la Muerte, Martín.', 'Soy tu abuelo.', 'Y yo sí morí… hace diez años.', 'Desde entonces, te cuido».']
SCRIPTS['herencia'] = ['Lo cuidó durante cinco años… y el abuelo le dejó toda la herencia a su hermano.',
  'Su hermano, el que nunca lo visitó, se quedó con la casa, los autos y las cuentas.', '¿Y a él?', 'Una caja… con un reloj viejo.', 'Todos se burlaron.',
  'Esa noche, el reloj se abrió por detrás.', 'Adentro había una llave… y una nota.', '«La herencia era una prueba.',
  'Todo lo que le dejé a tu hermano… son mis deudas.', 'Lo verdadero lo guardé para quien estuvo conmigo».', 'Su hermano heredó la casa…', 'y también todo lo que debía.']
GAPS['paloma'] = {0: .15, 1: .3, 3: .35, 5: .3, 6: .3, 8: .25, 9: .3, 10: .4, 11: .25}
GAPS['martin'] = {0: .15, 1: .35, 3: .35, 4: .1, 5: .35, 6: .15, 8: .4, 9: .2, 11: .3, 12: .25}
GAPS['herencia'] = {0: .3, 1: .3, 2: .15, 3: .3, 4: .4, 6: .35, 7: .2, 9: .4, 10: .15}
# 2026-12-12: 3 "¿Qué pasaría si…?" del usuario (colegio con mente de científico, crush que lee tu mente, todos los humanos desaparecen); cartoon 3D Ricks, 60 fps, NARRADOR voice
SCRIPTS['colegio'] = ['¿Qué pasaría si volvieras al colegio con la mente de un científico?', 'Tienes siete años…', 'pero en tu cabeza hay un científico de cuarenta.', 'Día uno: la maestra pregunta cuánto es dos más dos…', 'y tú le explicas por qué el cielo es azul.', 'En el recreo no juegas: calculas el ángulo perfecto.', '¡Gol desde media cancha!', 'Semana dos: el director te llama a su oficina…', 'no para regañarte, sino para pedirte ayuda.', 'Pero aquí viene el problema: tus amigos ya no te entienden.', 'Eres un genio…', 'y estás solo.', 'Y entonces lo entiendes: saber todo no te hace feliz…', 'jugar sí.', '¿Volverías al colegio con tu mente de hoy?', 'Comenta.']
SCRIPTS['crush'] = ['¿Qué pasaría si tu crush pudiera leer tu mente por veinticuatro horas?', 'Tu crush puede escuchar TODO lo que piensas…', 'durante veinticuatro horas.', 'Y tú no lo sabes.', 'Ocho de la mañana.', 'Lo ves y piensas: «qué lindo se ve hoy»…', 'y te sonríe.', 'Raro.', 'Al mediodía piensas: «ojalá me invite a salir»…', 'y se atraganta con el jugo.', 'Y ahí lo descubres: ¡te está escuchando!', 'Pánico total.', 'Piensas en matemáticas, en tu perro, en lo que sea…', 'Pero a las once y cincuenta y nueve, se acerca y te dice al oído…', '«Yo también».', '¿Dejarías que tu crush leyera tu mente?', 'Sí o no en comentarios.']
SCRIPTS['sinhumanos'] = ['¿Qué pasaría si todos los humanos desaparecieran mañana?', 'Mañana a las ocho de la mañana, todos los humanos desaparecen.', 'Esto es lo que queda.', 'Primeras horas: los autos se quedan quietos, las fábricas se detienen.', 'En pocos días, sin nadie que las controle, las plantas eléctricas se apagan.', 'Las ciudades quedan a oscuras.', 'Los animales empiezan a recuperar las calles.', 'Con los años, las plantas rompen el asfalto y la selva se traga los edificios.', 'Y siglos después, lo que más dura de nosotros…', 'es la basura plástica.', 'La Tierra no nos necesita…', 'pero nosotros sí la necesitamos a ella.', '¿Qué crees que pasaría primero?', 'Comenta.']
GAPS['colegio'] = {0: .35, 1: .15, 2: .3, 3: .2, 4: .3, 6: .35, 7: .2, 8: .3, 9: .3, 10: .2, 11: .4, 12: .2, 13: .4}
GAPS['crush'] = {0: .35, 1: .12, 3: .3, 5: .2, 6: .15, 7: .3, 8: .2, 9: .3, 11: .2, 12: .35, 13: .45, 14: .45}
GAPS['sinhumanos'] = {0: .35, 2: .3, 3: .3, 5: .3, 6: .3, 7: .3, 8: .2, 9: .35, 10: .15, 11: .35}
# 2026-12-13: 3 historias con giro del usuario (porche: luz del porche 20 años; mapache: galletas en la ventana; celular: video grabado mientras dormía), cartoon 3D Ricks, 60 fps, NARRADOR voice
SCRIPTS['porche'] = ['Mi abuelo deja la luz del porche ENCENDIDA todas las noches.', 'Desde hace VEINTE AÑOS.', 'Nadie sabe por qué.', 'Mis tíos le dicen que gasta mucha plata.', 'Él ni contesta.',
  'Cuando era niño, lo veía mirar hacia la calle CADA NOCHE…', 'como esperando a alguien.', 'Este año me dio una llave y me dijo:', '«Si un día llega… ÁBRELE».',
  'Anoche, alguien tocó la puerta.', 'Un hombre con los mismos OJOS de mi abuelo.', 'Mi abuelo susurró:', '«HIJO… sabía que verías la luz».', 'Era el tío del que NADIE me había hablado.']
SCRIPTS['mapache'] = ['Hace una semana empecé a encontrar GALLETAS en mi ventana.', 'Cada mañana.', 'No las como.', 'Obvio.', '¿Quién deja galletas a un desconocido?',
  'Sospecho del vecino de la capucha.', 'Me mira RARO todos los días.', 'Así que instalo una cámara.', 'Tres de la mañana.', 'ALGO se acerca.',
  'Una sombra pequeña.', 'Unos ojos BRILLANTES.', 'Unas manos diminutas…', '¡Un MAPACHE!', 'Y las galletas… son las que ME ROBA DE LA COCINA cada noche.', 'Me las estaba DEVOLVIENDO.']
SCRIPTS['celular'] = ['Esta mañana encontré un video en mi celular.', 'Grabado a las TRES Y DIECISIETE de la madrugada.', 'Soy yo… DURMIENDO.', 'Pero el celular estaba en mi mesa de noche.',
  'Al minuto dos, la puerta del ARMARIO se abre sola.', 'Una mano sale…', 'toma el celular…', 'y lo voltea hacia SU CARA.', 'Y soy YO.', 'La misma cara.',
  'Pero yo NUNCA sonrío así.', 'Me susurra:', '«NO ABRAS EL ARMARIO HOY».', 'Revisé la fecha del video…', 'y es de MAÑANA.']
VOICES.update({n: ('es-MX-JorgeNeural', '+6%', '+2Hz') for n in ('porche', 'mapache', 'celular')})  # a bit slower: the user's scripts are timed for ~43 s
GAPS['porche'] = {0: .2, 1: .35, 2: .2, 4: .35, 5: .1, 6: .35, 7: .15, 8: .4, 9: .3, 10: .35, 11: .15, 12: .45}
GAPS['mapache'] = {0: .15, 1: .3, 2: .12, 3: .2, 4: .35, 6: .3, 7: .25, 8: .2, 9: .35, 10: .2, 11: .2, 12: .3, 13: .3, 14: .3}
GAPS['celular'] = {0: .15, 1: .3, 2: .2, 3: .35, 4: .3, 5: .15, 6: .15, 7: .4, 8: .2, 9: .25, 10: .35, 11: .2, 12: .5, 13: .25}
# 2026-12-14: 3 "¿Qué pasaría si…?" del usuario (copia: otro tú en el universo; friccion: la fricción desaparece 5 s; anillos: la Tierra con anillos), cartoon 3D Ricks, cuerpo v2, 60 fps, NARRADOR voice
SCRIPTS['copia'] = ['¿Y si te dijera que ahora mismo, en algún lugar del universo, hay otra persona exactamente igual a ti…', 'leyendo esto?', 'Escucha bien.',
  'Si el universo es infinito, las combinaciones de átomos tarde o temprano se repiten.', 'Y eso significa que existe otro planeta Tierra,', 'otra casa igual a la tuya…',
  'y otro tú, con tu misma cara, tus mismos recuerdos y tu mismo celular en la mano.', 'Pero aquí viene lo inquietante:', 'está tan lejos que el número no cabría escrito ni usando todo el universo.',
  'Y en algún punto, una de esas copias tomó una decisión distinta a la tuya…', 'y su vida cambió por completo.', 'Ahora piénsalo:', '¿cuál de los dos es el original?']
SCRIPTS['friccion'] = ['¿Qué pasaría si la fricción desapareciera solo cinco segundos?', 'Segundo uno: das un paso…', 'y tus pies resbalan como si el planeta entero fuera hielo.',
  'Te caes, pero no te detienes.', 'Sigues deslizándote sin control.', 'Segundo dos: los nudos de tus zapatos se deshacen solos.', 'Los tornillos empiezan a girar y los clavos se salen de la madera.',
  'Segundo tres: los autos en movimiento no pueden frenar.', 'Las llantas giran, pero no agarran nada.', 'Segundo cuatro: los muebles, los platos, las personas…', 'todo resbala hacia el punto más bajo.',
  'Y segundo cinco: la fricción vuelve de golpe.', 'Todo lo que estaba en movimiento se detiene en seco…', 'al mismo tiempo.', 'Cinco segundos.', 'Eso es todo lo que necesitaríamos para que el mundo quedara irreconocible.']
SCRIPTS['anillos'] = ['¿Qué pasaría si la Tierra tuviera anillos como Saturno?', 'Imagínalo: sales de tu casa, miras al cielo…', 'y ves un arco gigante y brillante cruzándolo de lado a lado.',
  'Desde Colombia o México lo verías como un puente de luz enorme sobre tu cabeza.', 'Las noches ya no serían oscuras,', 'porque los anillos reflejarían la luz del Sol y todo se vería plateado.',
  'Pero no todo sería hermoso.', 'La sombra de los anillos taparía el Sol en algunas regiones durante meses,', 'creando inviernos más fríos.', 'Y de vez en cuando, pedazos de roca y hielo caerían como meteoritos.',
  'El cielo más espectacular de la historia…', 'con un precio que tal vez no querríamos pagar.']
GAPS['copia'] = {0: .1, 1: .3, 2: .3, 3: .3, 4: .12, 5: .15, 6: .3, 7: .15, 8: .35, 9: .15, 10: .35, 11: .15}
GAPS['friccion'] = {0: .35, 1: .1, 2: .3, 3: .15, 4: .3, 5: .25, 6: .3, 7: .25, 8: .3, 9: .1, 10: .3, 11: .2, 12: .1, 13: .35, 14: .2}
GAPS['anillos'] = {0: .35, 1: .1, 2: .3, 3: .3, 4: .1, 5: .3, 6: .25, 7: .1, 8: .3, 9: .35, 10: .15}
# 2026-12-14: 3 historias con giro del usuario (lampara: la lámpara de don Ernesto y la curva; mentiras: el número de la muñeca, las tres mentiras de mamá; cajera: la "inútil" que detuvo una estafa), cartoon 3D Ricks, cuerpo v2, 60 fps, NARRADOR voice
SCRIPTS['lampara'] = ['Durante TREINTA AÑOS, don Ernesto dejó encendida una lámpara en la ventana de su casa,', 'en lo alto de la montaña.', 'Todas las noches, sin falta.', 'El pueblo decía que estaba LOCO.',
  'Que esperaba a una esposa que nunca volvió.', 'Los vecinos se quejaban,', 'le pedían que la apagara,', 'pero él solo sonreía.', 'Un día, don Ernesto murió…', 'y por primera vez en treinta años, la lámpara quedó APAGADA.',
  'Esa misma noche, el pueblo escuchó MOTORES.', 'Decenas de camiones se detuvieron frente a su casa.', 'Los conductores bajaron preocupados,', 'preguntando qué había pasado con la luz.',
  'Durante años, esa lámpara había sido la ÚNICA señal', 'que les avisaba de la curva más PELIGROSA de la montaña.', 'Don Ernesto nunca estuvo esperando a nadie.', 'Estuvo CUIDANDO a todos.', 'Hoy, el pueblo la enciende cada noche.']
SCRIPTS['mentiras'] = ['En mi mundo, todos nacemos con un NÚMERO en la muñeca.', 'Es la cantidad de MENTIRAS que podemos decir en toda la vida.', 'Yo tengo novecientas doce.', 'Mi mamá siempre tuvo CERO.',
  'Desde niño la admiré por eso.', 'Pensaba que era la persona más honesta del mundo.', 'Nunca había mentido ni una sola vez.', 'Hasta que un día encontré su certificado de nacimiento.',
  'Ella no nació con cero.', 'Nació con TRES.', 'Solo tres mentiras para toda la vida.', 'Y entonces lo recordé.', 'Aquella noche que no había comida y me dijo:', '«Yo ya comí».',
  'El día que la vi llorando y me dijo:', '«Estoy bien».', 'Y cuando trabajaba doble turno y me dijo:', '«No estoy cansada».', 'Gastó todas sus mentiras…', 'en MÍ.']
SCRIPTS['cajera'] = ['Una señora de setenta años llegó al banco y pidió retirar TODOS sus ahorros.', 'Urgente.', 'La cajera revisó la cuenta…', 'y le dijo que el sistema estaba caído.', 'La señora insistió.',
  'La cajera le pidió otro documento.', 'Luego otra firma.', 'Luego le dijo que tenía que esperar al gerente.', 'La fila crecía.', 'La gente se quejaba.', 'Alguien gritó que la cajera era una INÚTIL.',
  'La señora lloraba, con el teléfono en la mano,', 'porque su nieto la estaba esperando.', 'Veinte minutos después, entraron dos POLICÍAS.', 'Pero no venían por la señora.',
  'Venían por el hombre que estaba al otro lado del teléfono.', 'No era su nieto.', 'Era un ESTAFADOR.', 'La cajera lo había notado desde el principio…', 'y solo estaba ganando tiempo.', 'Ese día, la «inútil» salvó los ahorros de toda una vida.']
GAPS['lampara'] = {0: .08, 1: .3, 2: .3, 3: .15, 4: .3, 5: .06, 6: .1, 7: .4, 8: .2, 9: .45, 10: .25, 11: .25, 12: .08, 13: .35, 14: .06, 15: .4, 16: .25, 17: .45}
GAPS['mentiras'] = {0: .25, 1: .3, 2: .2, 3: .35, 4: .15, 5: .15, 6: .3, 7: .3, 8: .15, 9: .3, 10: .35, 11: .3, 12: .1, 13: .3, 14: .1, 15: .3, 16: .1, 17: .4, 18: .2}
GAPS['cajera'] = {0: .15, 1: .3, 2: .1, 3: .25, 4: .2, 5: .12, 6: .2, 7: .3, 8: .12, 9: .2, 10: .35, 11: .06, 12: .4, 13: .2, 14: .2, 15: .2, 16: .25, 17: .35, 18: .1, 19: .4}
def norm(x): return re.sub(r'[^\wáéíóúñü]', '', x.lower())
# 2026-12-15: "¿Qué pasaría si la gravedad se apagara 5 segundos?" (guion del usuario, versión 2: flotas pero no sales disparado, el aire escapa, gotas de mar del tamaño de casas, la Tierra se expande, terremotos y tsunamis), cartoon 3D Ricks, cuerpo v2, playa, 60 fps, NARRADOR voice
SCRIPTS['gravedad5b'] = ['Si la gravedad se apagara cinco segundos,', 'no saldrías volando…', 'pasaría algo MUCHO peor.',
  'Segundo uno: todo flota.', 'Tú, tu perro, tu café.', 'Pero tranquilo: no sales disparado,', 'porque giras junto con la Tierra.',
  'Segundo dos: el aire, que estaba aplastado contra el suelo,', 'empieza a escaparse hacia el espacio.', 'Tus oídos truenan.',
  'Segundo tres: ríos, piscinas y mares se despegan del suelo', 'en gotas del tamaño de casas.',
  'Segundo cuatro: lo más aterrador.', 'El centro de la Tierra está aplastado por su propio peso.', 'Sin gravedad…', 'el planeta empieza a EXPANDIRSE.',
  'Segundo cinco: la gravedad vuelve.', 'Todo cae al mismo tiempo.', 'Terremotos en todo el mundo', 'y tsunamis en cada costa.',
  'Cinco segundos.', 'Eso bastaría.', '¿Qué harías tú en esos cinco segundos?']
GAPS['gravedad5b'] = {0: .06, 1: .15, 2: .4, 3: .15, 4: .3, 5: .06, 6: .4, 7: .06, 8: .2, 9: .4, 10: .06, 11: .4, 12: .25, 13: .3, 14: .1, 15: .45, 16: .2, 17: .25, 18: .06, 19: .45, 20: .2, 21: .35}

# 2026-12-15: 3 historias con giro del usuario (notas: las mil notas del papá; perro: el perro de la parada del bus y el anciano ciego; ascensor: el piso siete de un hotel de seis pisos), cartoon 3D Ricks, cuerpo v2, 60 fps, NARRADOR voice
SCRIPTS['notas'] = ['Durante años, mi papá me dejó una nota en el almuerzo.', 'Todos los días.', 'Sin fallar uno.', 'Chistes malos, dibujitos, frases de ánimo.', 'Yo me burlaba…', 'pero las guardaba todas.',
  'Cuando cumplí quince, mi papá murió.', 'Pero a la mañana siguiente…', 'había una nota.', 'Y al otro día también.', 'Misma letra.', 'Pensé que era mi mamá imitándolo.', 'Nunca le pregunté.',
  'El día de mi graduación encontré la última.', 'Decía:', '«Si lees esto, ya terminaste el colegio.', 'Supe que estaba enfermo y escribí mil notas antes de irme.', 'Esta es la última.', 'Estoy orgulloso de ti».',
  'Él nunca se perdió un solo día.']
SCRIPTS['perro'] = ['Todos los días, a las seis en punto, este perro se sentaba en la parada del bus.', 'El pueblo entero tenía una teoría:', 'su dueño había muerto,', 'y él lo seguía esperando.',
  'Le llevaban comida,', 'le tomaban fotos,', 'lloraban.', 'Un día, una niña decidió seguirlo.', 'Quería ver qué hacía cuando el bus se iba.', 'El bus llegó.', 'Se bajó un anciano ciego.',
  'El perro se levantó,', 'se pegó a su pierna…', 'y lo guio, paso a paso, hasta su casa.', 'Nadie lo había notado.', 'El perro no estaba esperando a nadie.', 'Alguien lo estaba esperando a ÉL.']
SCRIPTS['ascensor'] = ['Yo marqué el piso tres.', 'El ascensor se detuvo en el siete.', 'Las puertas se abrieron a un pasillo oscuro.', 'Nadie.', 'Silencio total.', 'Pensé que era una falla…',
  'hasta que pasó la noche siguiente.', 'Y la otra.', 'La tercera noche, una señora entró conmigo.', 'Sin mirarme, susurró:', '«No te bajes en el siete».', 'Y salió en el piso dos.',
  'A la mañana fui a quejarme.', 'El recepcionista me miró confundido y dijo:', '«Señor… este hotel solo tiene seis pisos».', 'Bajé la vista hacia mi tarjeta.', 'Habitación setecientos cuatro.', 'Y esa noche…', 'el ascensor vino a buscarme.']
GAPS['notas'] = {0: .25, 1: .1, 2: .3, 3: .25, 4: .1, 5: .45, 6: .45, 7: .1, 8: .3, 9: .2, 10: .3, 11: .2, 12: .45, 13: .2, 14: .2, 15: .2, 16: .25, 17: .25, 18: .5}
GAPS['perro'] = {0: .3, 1: .1, 2: .1, 3: .4, 4: .08, 5: .08, 6: .4, 7: .2, 8: .35, 9: .2, 10: .3, 11: .1, 12: .1, 13: .4, 14: .3, 15: .25}
GAPS['ascensor'] = {0: .2, 1: .3, 2: .3, 3: .25, 4: .3, 5: .1, 6: .2, 7: .35, 8: .2, 9: .15, 10: .3, 11: .45, 12: .2, 13: .15, 14: .4, 15: .25, 16: .45, 17: .15}

# 2026-12-18: 3 "¿Qué pasaría si…?" del usuario (cocacola: vender Coca-Cola en el antiguo Egipto; hoyo: caer por un hoyo que atraviesa la Tierra; internet: internet se apaga una semana), cartoon 3D Ricks, cuerpo v2, 60 fps, NARRADOR voice
SCRIPTS['cocacola'] = ['¡Llegas al antiguo Egipto con mil latas de Coca-Cola…', 'y casi te ejecutan!', 'Abres la primera lata y…', '¡PSSST!', 'Todos gritan.', 'Creen que es una serpiente atrapada adentro.',
  'Un guardia la prueba…', 'y abre los ojos como platos.', 'En Egipto no existía el azúcar.', 'Lo más dulce que habían probado era la miel.', 'En minutos tienes una fila de cien personas.',
  'Pero hay un problema: no existen las monedas.', 'Te pagan con pan…', 'y con cerveza.', 'Sí, a los constructores de las pirámides les pagaban con cerveza.', 'Pero entonces llega el faraón.',
  'Prueba tu bebida…', 'y declara que es una poción de los dioses.', 'Ahora eres rico…', 'pero te quedan solo diez latas.', '¿Y cuando se acaben?', 'Te van a acusar de brujo.', '¿Tú qué harías con la última lata?']
SCRIPTS['hoyo'] = ['¡Saltas a un hoyo que atraviesa todo el planeta…', 'y vas a caer durante cuarenta y dos minutos!', 'Los primeros segundos sientes el vacío en el estómago.', 'Vas cada vez más rápido.',
  'A los pocos kilómetros, el calor es insoportable.', 'Más abajo las rocas brillan rojas.', 'Al llegar al centro de la Tierra vas a casi veintiocho mil kilómetros por hora…',
  'y allí abajo hace tanto calor como en la superficie del Sol.', 'Pero aquí viene lo loco:', 'después del centro, empiezas a frenar.', 'La gravedad ahora te jala hacia atrás.',
  'Llegas al otro lado del mundo…', 'asomas la cabeza…', '¡y vuelves a caer!', 'Y si hay aire en el túnel, el roce te va frenando poco a poco…', 'hasta quedar flotando para siempre en el centro de la Tierra.', '¿Te atreverías a saltar?']
SCRIPTS['internet'] = ['¡Mañana a las ocho de la mañana se apaga internet en todo el planeta…', 'y nadie sabe por qué!', 'Día uno: no hay WhatsApp, no hay TikTok, no hay YouTube.',
  'Millones de personas miran el celular…', 'cada cinco segundos.', 'Día dos: las tarjetas dejan de funcionar.', 'Nadie puede pagar.', 'Las filas en los cajeros dan la vuelta a la cuadra…',
  'y los cajeros tampoco sirven.', 'Día tres: los vuelos se retrasan, las tiendas cierran y la gente empieza a guardar comida.', 'Pero hay algo que sí sigue funcionando: el GPS.',
  'Porque no depende de internet, sino de satélites.', 'Día siete: algo extraño pasa.', 'La gente sale a la calle…', 'y empieza a hablar con sus vecinos.', 'Y cuando internet regresa…',
  'muchos ni siquiera se dan cuenta.', '¿Tú sobrevivirías una semana sin internet?']
GAPS['cocacola'] = {0: .06, 1: .35, 2: .1, 3: .2, 4: .15, 5: .35, 6: .1, 7: .3, 8: .2, 9: .35, 10: .3, 11: .2, 12: .1, 13: .25, 14: .4, 15: .25, 16: .1, 17: .35, 18: .1, 19: .3, 20: .15, 21: .45}
GAPS['hoyo'] = {0: .06, 1: .4, 2: .2, 3: .3, 4: .2, 5: .35, 6: .1, 7: .4, 8: .15, 9: .2, 10: .35, 11: .1, 12: .1, 13: .4, 14: .1, 15: .45}
GAPS['internet'] = {0: .06, 1: .4, 2: .25, 3: .06, 4: .35, 5: .2, 6: .3, 7: .1, 8: .35, 9: .3, 10: .2, 11: .4, 12: .25, 13: .1, 14: .4, 15: .1, 16: .45}

# 2026-12-19: 3 historias con giro del usuario (vaso: el vaso de agua y el médico jefe; libro: la nota en el libro usado y la abuela; invisible: el empleado invisible que era el dueño), cartoon 3D Ricks, cuerpo v2, 60 fps, NARRADOR voice
SCRIPTS['vaso'] = ['Un mendigo le pidió a un millonario solo un vaso de agua…', 'y veinte años después, eso le salvó la vida.', 'Era un día de calor terrible.', 'El hombre, sucio y cansado, tocó la puerta de la mansión.',
  'El millonario lo miró de arriba abajo…', 'y en vez de cerrarle la puerta,', 'le dio agua, comida y un billete.', 'El mendigo solo le dijo:', '«Nunca voy a olvidar su cara».',
  'Pasaron veinte años.', 'El millonario lo perdió todo', 'y cayó gravemente enfermo.', 'Nadie quería atenderlo.', 'No tenía cómo pagar.', 'Hasta que entró el médico jefe del hospital.',
  'Lo miró fijamente…', 'y le dijo:', '«Usted me dio agua cuando nadie me abría la puerta».', 'Y la cuenta del hospital apareció con una nota:', '«Pagada hace veinte años…', 'con un vaso de agua».']
SCRIPTS['libro'] = ['Compró un libro usado por un dólar…', 'y adentro encontró una nota que le cambió la vida.', 'La nota decía:', '«Si encuentras esto, ve a la banca del parque central el domingo a las cinco».',
  'Pensó que era una broma…', 'pero la curiosidad le ganó.', 'El domingo llegó al parque.', 'En la banca había un anciano esperando.', 'Ella le mostró la nota.', 'El hombre empezó a llorar.',
  '«Escribí esa nota hace treinta años», le dijo.', '«Se la dejé a la mujer que amaba…', 'en su libro favorito.', 'Ella nunca vino».', 'La joven se quedó en silencio.', 'Sacó su celular…', 'y le mostró una foto.',
  '«¿Es ella?».', 'El anciano asintió.', '«Es mi abuela», dijo la joven.', '«Ese libro era suyo.', 'Y murió esperando a un hombre que le dejó una nota…', 'que nunca encontró».']
SCRIPTS['invisible'] = ['Todos en la oficina ignoraban al nuevo empleado…', 'sin saber quién era en realidad.', 'Llegó un lunes con ropa sencilla y una mochila vieja.', 'Le dieron el escritorio junto al baño.',
  'Nadie lo saludaba.', 'Lo mandaban por café,', 'le hacían burla en el almuerzo', 'y el gerente le gritaba frente a todos.', 'Pero él nunca se quejaba.', 'Solo observaba…', 'y anotaba todo en una libreta.',
  'Un mes después, el gerente reunió a todos:', '«Hoy viene el dueño de la empresa a conocernos».', 'La puerta se abrió…', 'y entró el chico nuevo.', 'Con traje.', 'Abrió su libreta y dijo:',
  '«Vine a ver cómo tratan a las personas cuando creen que no son nadie».', 'Esa tarde,', 'el chico del café se convirtió en el nuevo gerente.']
GAPS['vaso'] = {0: .06, 1: .4, 2: .25, 3: .3, 4: .1, 5: .06, 6: .3, 7: .1, 8: .45, 9: .3, 10: .06, 11: .25, 12: .15, 13: .3, 14: .3, 15: .1, 16: .1, 17: .4, 18: .15, 19: .1}
GAPS['libro'] = {0: .06, 1: .35, 2: .1, 3: .35, 4: .1, 5: .3, 6: .2, 7: .3, 8: .2, 9: .4, 10: .15, 11: .06, 12: .15, 13: .4, 14: .25, 15: .06, 16: .3, 17: .3, 18: .3, 19: .15, 20: .1, 21: .1}
GAPS['invisible'] = {0: .06, 1: .35, 2: .2, 3: .3, 4: .15, 5: .06, 6: .06, 7: .3, 8: .2, 9: .06, 10: .35, 11: .15, 12: .3, 13: .1, 14: .15, 15: .35, 16: .1, 17: .4, 18: .06}

# 2026-12-20: 3 historias con giro del usuario (restaurante: el señor humillado por su ropa era el comprador, Mateo nuevo gerente; cafes: dos cafés cada mañana para el guardia que lo salvó en 2006; pato: las joyas falsas y el cuadro escondido detrás del pato), cartoon 3D Ricks, cuerpo v2, 60 fps, NARRADOR voice, ~50 s
SCRIPTS['restaurante'] = ['Lo querían echar por su ropa…', '¡sin saber lo que iba a pasar en diez minutos!', 'El gerente le dijo que ahí no se servía a gente como él.', 'Los clientes se reían.',
  'Pero un mesero joven, Mateo, le llevó agua.', 'Le sirvió una sopa…', 'y la pagó de su propio bolsillo.', 'El gerente lo vio.', 'Y le dijo: «Mañana no vuelvas».',
  'Entonces entraron tres abogados.', 'Le entregaron una carpeta al señor…', 'y dijeron:', '«Señor, la compra del restaurante está lista».', 'Él era el nuevo dueño.', '¿Y el nuevo gerente?', 'Mateo.', 'Comenta JUSTICIA si te gustó el final.']
SCRIPTS['cafes'] = ['Durante quince años compró dos cafés cada mañana…', '¡y nadie sabía para quién era el segundo!', 'La cajera pensaba que era para su esposa fallecida.', 'Los vecinos decían que estaba perdiendo la memoria.',
  'Pero un día lo siguió.', 'El abuelo le dio el café a un guardia de seguridad…', 'que ni siquiera sabía su nombre.', 'Veinte años atrás, en esa misma esquina,', 'alguien sacó a un hombre de un carro en llamas…', 'y se fue sin decir nada.',
  'Ese día, el guardia por fin giró el vaso.', 'Y leyó:', '«Gracias por 2006».', '¿Tú habrías hecho lo mismo?']
SCRIPTS['pato'] = ['Su hermana se quedó con todas las joyas…', '¡y a ella le dejó un cuadro horrible de un pato!', 'Cuando murió la abuela, la hermana mayor se lo llevó todo.', '«Quédate con el pato», le dijo riéndose.',
  'Fue a vender las joyas…', 'y el joyero le dijo:', '«Son falsas. Todas».', 'Mientras tanto, la menor colgó el pato en su cuarto,', 'porque a la abuela le encantaba.', 'Pero el marco estaba flojo…', 'y se cayó.',
  'Detrás del pato había otro cuadro escondido.', 'Una pintura original de un pintor famoso.', 'Valía más que todas las joyas juntas.', 'Y pegada atrás, una nota de la abuela:', '«Lo que brilla no siempre vale.', 'Y lo que vale casi nunca brilla».', '¿Tú qué habrías elegido?']
VOICES.update({n: ('es-MX-JorgeNeural', '+0%', '+2Hz') for n in ('restaurante', 'cafes', 'pato')})  # the user's scripts are timed for ~50 s
GAPS['restaurante'] = {0: .1, 1: .45, 2: .3, 3: .45, 4: .25, 5: .1, 6: .45, 7: .3, 8: .5, 9: .3, 10: .1, 11: .15, 12: .5, 13: .45, 14: .35, 15: .5}
GAPS['cafes'] = {0: .1, 1: .5, 2: .35, 3: .45, 4: .35, 5: .1, 6: .5, 7: .1, 8: .1, 9: .55, 10: .35, 11: .25, 12: .6}
GAPS['pato'] = {0: .1, 1: .5, 2: .35, 3: .5, 4: .1, 5: .15, 6: .5, 7: .1, 8: .4, 9: .15, 10: .5, 11: .35, 12: .3, 13: .45, 14: .3, 15: .15, 16: .6}
# 2026-12-20: 3 "¿Qué pasaría si…?" del usuario (bateria: celular al 100 % en la antigua Roma; pizzeria: pizzería en el antiguo Egipto; anillos2: la Tierra con anillos, versión 2), cartoon 3D Ricks, cuerpo v2, 60 fps, NARRADOR voice
SCRIPTS['bateria'] = ['¡Llegaste a Roma con un celular al cien por ciento…', 'y en cinco minutos te quieren arrestar!', 'Pones música…', 'y todos piensan que tienes a los dioses atrapados en una piedra.',
  'Prendes la linterna…', 'y los soldados creen que robaste el fuego de Júpiter.', 'Te llevan con el César.', 'Le haces una selfie…', '¡y se ve la cara por primera vez en alta definición!',
  'Pero hay un problema:', 'no hay enchufes.', 'Y cuando la pantalla se apague…', 'ya no eres un dios.', '¿Tú qué harías con el último uno por ciento?', 'Te leo en comentarios.']
SCRIPTS['pizzeria'] = ['¡Abriste una pizzería en Egipto…', 'y el faraón quiere comprarte el negocio!', 'Primer problema: no hay mozzarella.', 'Tienes que inventarla con leche de cabra…', 'y casi te sale.',
  'Segundo problema: el tomate es de América.', 'Todavía no existe aquí.', 'Así que pruebas con dátiles…', 'y queda raro, pero dulce.', 'Pero los obreros de las pirámides prueban una porción…',
  'y ahora tienes una fila de dos kilómetros.', 'El faraón llega en persona y te ofrece oro.', 'Mucho oro…', 'a cambio de que la pizza sea solo para él.', '¿Aceptas el oro…', 'o te quedas con el pueblo?',
  'Comenta ocho si te quedas con los obreros.']
SCRIPTS['anillos2'] = ['Mira arriba…', '¡y hay un anillo gigante atravesando el cielo!', 'Si la Tierra tuviera anillos, estarían sobre el ecuador.', 'Y según dónde vivas, los verías distinto.',
  'En el ecuador verías solo una línea delgada.', 'Pero un poco más al norte o al sur…', 'tendrías un arco gigante encima de tu ciudad.', 'De noche el anillo reflejaría la luz del Sol.',
  'Las noches serían mucho más claras.', 'Pero cuidado:', 'el anillo proyectaría sombra sobre una parte del planeta.', 'Algunas ciudades tendrían inviernos mucho más fríos.',
  '¿Te gustaría ver esto desde tu casa?', 'Sí o no, en comentarios.']
GAPS['bateria'] = {0: .06, 1: .4, 2: .1, 3: .4, 4: .1, 5: .4, 6: .3, 7: .1, 8: .45, 9: .1, 10: .4, 11: .1, 12: .5, 13: .25}
GAPS['pizzeria'] = {0: .06, 1: .45, 2: .25, 3: .1, 4: .45, 5: .25, 6: .3, 7: .1, 8: .45, 9: .1, 10: .45, 11: .25, 12: .1, 13: .45, 14: .1, 15: .3}
GAPS['anillos2'] = {0: .1, 1: .45, 2: .3, 3: .45, 4: .3, 5: .1, 6: .45, 7: .25, 8: .45, 9: .1, 10: .3, 11: .5, 12: .2}

# 2026-12-23: 3 historias con giro del usuario (boveda: el rey, el cerrajero y el túnel; dostazas: el anciano de los dos cafés y la mamá de Laura; reflejo: Mateo, los mensajes de su propio número y el espejo), cartoon 3D Ricks, cuerpo v2, 60 fps, NARRADOR voice
SCRIPTS['boveda'] = ['Un rey le robó el oro a todo su pueblo…', 'y le ordenó a un cerrajero:', '«Hazme una bóveda con una puerta que nadie más que yo pueda abrir.', 'Si fallas, mueres».', 'El cerrajero trabajó cien días.',
  'La puerta resistió martillos,', 'fuego,', 'y hasta cañones.', 'El rey guardó allí todo el oro y se burló:', '«Trabajaste para mí contra tu propia gente».', 'El pueblo lo llamó traidor.', 'Él solo sonrió.', 'Pasó un año.',
  'El rey quiso presumir su fortuna, giró la llave…', 'y abrió.', 'No había ni una moneda.', 'Solo una nota:', '«Majestad, usted pidió una puerta imposible.', 'Nunca preguntó por el piso».', 'Debajo había un túnel.',
  'Y cada noche, durante un año,', 'el traidor había devuelto el oro casa por casa.']
SCRIPTS['dostazas'] = ['Este anciano pedía dos cafés todos los días…', 'pero solo se tomaba uno.', 'El otro se enfriaba frente a una silla vacía.', 'Laura, la mesera, pensaba que esperaba a su esposa.', 'Nunca se atrevió a preguntar.',
  'Hasta que un lunes, el anciano no llegó.', 'En su mesa había un sobre con el nombre de ella.', 'Adentro, una carta:', '«Hace treinta años lo perdí todo.', 'En esta mesa, una mesera me regaló un café…', 'y me dijo: mañana será mejor.',
  'Volví para agradecerle, pero ya no estaba».', 'Laura siguió leyendo, temblando.', '«El segundo café siempre fue para ella.', 'Para tu mamá».', 'Junto a la carta había un recibo:', 'su universidad, pagada completa.', 'Y una última línea:', '«Mañana será mejor».']
SCRIPTS['reflejo'] = ['A las tres de la mañana, Mateo recibió un mensaje de su propio número:', '«No abras la puerta».', 'Pensó que era una broma.', 'Entonces tocaron.', 'Toc, toc, toc.', 'Otro mensaje:', '«No hagas ruido».',
  'Mateo caminó descalzo hasta la puerta…', 'y miró por el agujero.', 'Afuera había un chico temblando, con un celular en la mano.', 'Era él.', 'Misma cara. Misma pijama.', 'El chico de afuera escribió algo…', 'y el celular de Mateo vibró:',
  '«Ya logré salir. Ahora sal tú».', 'Mateo respondió: «¿Salir de dónde?».', 'Tres puntitos.', 'Y llegó la respuesta:', '«Mira el espejo».', 'Mateo giró la cabeza, muy despacio.', 'Su reflejo no giró.', 'Su reflejo ya lo estaba mirando.']
VOICES.update({n: ('es-MX-JorgeNeural', '+8%', '+2Hz') for n in ('dostazas', 'reflejo')})  # a touch slower: emotion / suspense
GAPS['boveda'] = {0: .1, 1: .15, 2: .15, 3: .45, 4: .35, 5: .08, 6: .08, 7: .4, 8: .15, 9: .4, 10: .3, 11: .5, 12: .3, 13: .3, 14: .5, 15: .35, 16: .2, 17: .3, 18: .55, 19: .4, 20: .1, 21: .5}
GAPS['dostazas'] = {0: .1, 1: .4, 2: .4, 3: .3, 4: .4, 5: .5, 6: .3, 7: .2, 8: .35, 9: .1, 10: .4, 11: .5, 12: .35, 13: .45, 14: .7, 15: .2, 16: .55, 17: .25, 18: .7}
GAPS['reflejo'] = {0: .15, 1: .45, 2: .45, 3: .35, 4: .5, 5: .15, 6: .45, 7: .15, 8: .5, 9: .4, 10: .45, 11: .45, 12: .1, 13: .2, 14: .5, 15: .5, 16: .5, 17: .2, 18: .6, 19: .55, 20: .6, 21: .8}
# 2026-12-20: 3 historias con giro del usuario (restaurante: el señor humillado por su ropa era el comprador, Mateo nuevo gerente; cafes: dos cafés cada mañana para el guardia que lo salvó en 2006; pato: las joyas falsas y el cuadro escondido detrás del pato), cartoon 3D Ricks, cuerpo v2, 60 fps, NARRADOR voice, ~50 s
SCRIPTS['restaurante'] = ['Lo querían echar por su ropa…', '¡sin saber lo que iba a pasar en diez minutos!', 'El gerente le dijo que ahí no se servía a gente como él.', 'Los clientes se reían.',
  'Pero un mesero joven, Mateo, le llevó agua.', 'Le sirvió una sopa…', 'y la pagó de su propio bolsillo.', 'El gerente lo vio.', 'Y le dijo: «Mañana no vuelvas».',
  'Entonces entraron tres abogados.', 'Le entregaron una carpeta al señor…', 'y dijeron:', '«Señor, la compra del restaurante está lista».', 'Él era el nuevo dueño.', '¿Y el nuevo gerente?', 'Mateo.', 'Comenta JUSTICIA si te gustó el final.']
SCRIPTS['cafes'] = ['Durante quince años compró dos cafés cada mañana…', '¡y nadie sabía para quién era el segundo!', 'La cajera pensaba que era para su esposa fallecida.', 'Los vecinos decían que estaba perdiendo la memoria.',
  'Pero un día lo siguió.', 'El abuelo le dio el café a un guardia de seguridad…', 'que ni siquiera sabía su nombre.', 'Veinte años atrás, en esa misma esquina,', 'alguien sacó a un hombre de un carro en llamas…', 'y se fue sin decir nada.',
  'Ese día, el guardia por fin giró el vaso.', 'Y leyó:', '«Gracias por 2006».', '¿Tú habrías hecho lo mismo?']
SCRIPTS['pato'] = ['Su hermana se quedó con todas las joyas…', '¡y a ella le dejó un cuadro horrible de un pato!', 'Cuando murió la abuela, la hermana mayor se lo llevó todo.', '«Quédate con el pato», le dijo riéndose.',
  'Fue a vender las joyas…', 'y el joyero le dijo:', '«Son falsas. Todas».', 'Mientras tanto, la menor colgó el pato en su cuarto,', 'porque a la abuela le encantaba.', 'Pero el marco estaba flojo…', 'y se cayó.',
  'Detrás del pato había otro cuadro escondido.', 'Una pintura original de un pintor famoso.', 'Valía más que todas las joyas juntas.', 'Y pegada atrás, una nota de la abuela:', '«Lo que brilla no siempre vale.', 'Y lo que vale casi nunca brilla».', '¿Tú qué habrías elegido?']
VOICES.update({n: ('es-MX-JorgeNeural', '+0%', '+2Hz') for n in ('restaurante', 'cafes', 'pato')})  # the user's scripts are timed for ~50 s
GAPS['restaurante'] = {0: .1, 1: .45, 2: .3, 3: .45, 4: .25, 5: .1, 6: .45, 7: .3, 8: .5, 9: .3, 10: .1, 11: .15, 12: .5, 13: .45, 14: .35, 15: .5}
GAPS['cafes'] = {0: .1, 1: .5, 2: .35, 3: .45, 4: .35, 5: .1, 6: .5, 7: .1, 8: .1, 9: .55, 10: .35, 11: .25, 12: .6}
GAPS['pato'] = {0: .1, 1: .5, 2: .35, 3: .5, 4: .1, 5: .15, 6: .5, 7: .1, 8: .4, 9: .15, 10: .5, 11: .35, 12: .3, 13: .45, 14: .3, 15: .15, 16: .6}

# 2026-12-23: 3 "¿Qué pasaría si…?" del usuario (numeros: ver cuánto le queda de vida a cada persona; cielo: tu fondo de pantalla controla el cielo; invisible2: despertar invisible… y ciego), cartoon 3D Ricks, cuerpo v2, 60 fps, NARRADOR voice
SCRIPTS['numeros'] = ['¿Qué pasaría si vieras cuánto tiempo le queda de vida a cada persona?', 'Despiertas y tu mamá tiene un número brillante sobre la cabeza:', 'treinta y un años.', 'Sales a la calle y todos tienen uno.', 'Un bebé: noventa y cuatro.', 'Un anciano: doce.',
  '¡Hasta parece divertido!', 'Hasta que llega tu mejor amigo.', 'Tres días.', 'Se te congela la sangre.', 'Lo llevas al hospital casi a la fuerza.', 'Los médicos encuentran un problema en su corazón', 'y lo operan justo a tiempo.',
  'Miras otra vez el número y cambia:', '¡cincuenta y dos años!', 'Entonces lo entiendes:', 'no era un destino, era una advertencia.', 'Corres al espejo para ver el tuyo.', 'Y sobre tu cabeza no hay ningún número.', 'Solo una palabra:', '«Decide».', '¿Tú querrías ver el tuyo?']
SCRIPTS['cielo'] = ['¿Qué pasaría si tu fondo de pantalla controlara el cielo de todo el planeta?', 'Pones una playa y ¡bum!,', 'atardecer naranja en el mundo entero.', 'Pones una galaxia y a las tres de la tarde se hace de noche.', 'La gente grita,', 'los pájaros se duermen', 'y tú te mueres de risa.',
  'Pones un meme de tu gato', 'y ahora hay un gato gigante mirando a ocho mil millones de personas.', 'Sales en todas las noticias.', 'Los gobiernos te buscan.', 'Asustado, intentas arreglarlo,', 'pero el celular se te cae', 'y la pantalla se quiebra.',
  'Miras hacia arriba, muy despacio.', 'El cielo también tiene una grieta.', 'Y algo, del otro lado,', 'acaba de asomarse.', '¿Qué fondo de pantalla pondrías tú?']
SCRIPTS['invisible2'] = ['¿Qué pasaría si mañana despertaras invisible?', 'Primer minuto: ¡el mejor día de tu vida!', 'Entras gratis al cine,', 'asustas a tu hermano', 'y nadie sabe que fuiste tú.', 'Pero hay un problema del que nadie te habla.', 'Para ver, tus ojos necesitan atrapar la luz.',
  'Y si eres totalmente invisible, la luz te atraviesa por completo.', 'También atraviesa tus ojos.', '¿Resultado?', 'Oscuridad total.', '¡Estás ciego!', 'Intentas cruzar la calle,', 'pero ningún carro frena, porque nadie te ve.', 'Gritas pidiendo ayuda', 'y la gente sale corriendo de una voz sin cuerpo.',
  'Querías que nadie pudiera verte.', 'Y ahora tú tampoco puedes ver a nadie.', '¿Todavía elegirías este poder?']
GAPS['numeros'] = {0: .3, 1: .12, 2: .4, 3: .2, 4: .18, 5: .22, 6: .3, 7: .35, 8: .55, 9: .3, 10: .25, 11: .08, 12: .35, 13: .15, 14: .4, 15: .12, 16: .4, 17: .25, 18: .25, 19: .35, 20: .55}
GAPS['cielo'] = {0: .3, 1: .06, 2: .35, 3: .25, 4: .06, 5: .06, 6: .3, 7: .1, 8: .4, 9: .18, 10: .3, 11: .08, 12: .08, 13: .5, 14: .45, 15: .45, 16: .12, 17: .55}
GAPS['invisible2'] = {0: .3, 1: .25, 2: .08, 3: .08, 4: .4, 5: .3, 6: .25, 7: .25, 8: .3, 9: .2, 10: .25, 11: .35, 12: .08, 13: .3, 14: .08, 15: .4, 16: .25, 17: .45}

# 2026-12-26: 3 historias con giro del usuario (guardia: el peor guardia del mundo era el detective; habitacion: la 12, el papá que espera 20 años; septimo: el vecino del séptimo es el único vivo del edificio), cartoon 3D Ricks, cuerpo v2, 60 fps, NARRADOR voice
SCRIPTS['guardia'] = ['Este guardia se dormía todas las noches…', 'y el museo le subió el sueldo.', 'La primera noche robaron un cuadro.', 'Él, roncando.', 'La segunda noche, otro.', 'Él, abrazado a su almohada.', 'En una semana desaparecieron siete pinturas.',
  'Los empleados estaban furiosos:', '«¡Despídalo!».', 'Pero el director solo sonreía.', '«¿Siete ya? Perfecto».', 'Los ladrones se burlaban.', '«¡Era el museo más fácil del mundo!».', 'Hasta que la octava noche, la policía tumbó la puerta de su bodega.', 'Adentro estaban las siete pinturas…', 'y otras cuarenta, robadas de todo el país.',
  '¿Cómo los encontraron?', 'Los siete cuadros eran falsos.', 'Y cada uno llevaba un rastreador escondido.', 'El guardia no era un inútil.', 'Era el detective.', 'Solo quedó una pregunta:', '«¿Y las pinturas verdaderas?».', 'El guardia bostezó,', 'levantó su colchón…', 'y dijo:', '«¿Por qué creen que nunca me levanté?».']
SCRIPTS['habitacion'] = ['Durante veinte años, un hombre pagó la misma habitación de hotel…', 'y jamás durmió en ella.', 'Cada noche llegaba, dejaba el dinero y preguntaba:', '«¿Alguien vino a la doce?».', '«No, señor».', 'Y se iba.', 'Todos decían que estaba loco.', 'Una noche de lluvia, no llegó.', 'La recepcionista, preocupada, abrió la habitación.',
  'Había una cama pequeña.', 'Un oso de peluche.', 'Y una nota:', '«Hijo, si vuelves, no te muevas de aquí».', 'Veinte años antes, en ese hotel, su niño se había perdido.', 'Y su papá siempre le decía:', '«Si algún día te pierdes, espérame en nuestra habitación».', 'De pronto, tocaron la puerta.', 'Era un joven, empapado.', '«Disculpe… creo que de niño estuve aquí».',
  'Ella no pudo hablar.', 'Porque detrás de él, subiendo la escalera despacio, venía un anciano:', '«Perdón por la demora, señorita.', '¿Alguien vino a la doce?».']
SCRIPTS['septimo'] = ['En mi edificio solo hay una regla:', '«Nunca saludes al vecino del séptimo».', 'Si entra al ascensor, te callas.', 'Si te mira, no te mueves.', 'Mi mamá temblaba cada vez que lo veía.', 'Pero a mí me daba lástima.', 'Siempre solo.', 'Siempre con flores en la mano.', 'Así que un día rompí la regla:', '«Hola, señor».', 'El hombre se puso pálido.', 'Soltó las flores.', 'Y miró hacia todos lados…', 'como si no me viera.',
  'Entonces miré el espejo del ascensor.', 'Ahí estaba él.', 'Pero yo… no.', 'Corrí donde mi mamá:', '«¿Por qué nunca me dijiste?».', 'Ella me abrazó:', '«La regla no era para protegerte de él.', 'Era para no asustarlo a él.', 'Es el único vivo del edificio».', 'Al día siguiente, el señor se mudó.', 'Hoy llegó una familia nueva.', 'Y la niña me miró directo a los ojos,', 'y susurró:', '«Tranquilo… yo tampoco salgo en el espejo».']
VOICES.update({n: ('es-MX-JorgeNeural', '+8%', '+2Hz') for n in ('habitacion', 'septimo')})  # a touch slower: emotion / suspense
GAPS['guardia'] = {0: .12, 1: .45, 2: .2, 3: .4, 4: .15, 5: .4, 6: .35, 7: .1, 8: .35, 9: .2, 10: .45, 11: .15, 12: .4, 13: .35, 14: .12, 15: .45, 16: .3, 17: .35, 18: .45, 19: .3, 20: .55, 21: .2, 22: .4, 23: .1, 24: .4, 25: .15, 26: .8}
GAPS['habitacion'] = {0: .12, 1: .45, 2: .2, 3: .4, 4: .35, 5: .35, 6: .45, 7: .45, 8: .35, 9: .3, 10: .35, 11: .2, 12: .6, 13: .4, 14: .15, 15: .6, 16: .4, 17: .3, 18: .55, 19: .4, 20: .3, 21: .35, 22: 1.0}
GAPS['septimo'] = {0: .15, 1: .45, 2: .3, 3: .4, 4: .35, 5: .3, 6: .2, 7: .4, 8: .15, 9: .5, 10: .25, 11: .3, 12: .1, 13: .45, 14: .3, 15: .4, 16: .7, 17: .15, 18: .4, 19: .2, 20: .25, 21: .35, 22: .65, 23: .4, 24: .35, 25: .12, 26: .25, 27: 1.0}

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
        s, e = segs[k]; e += .08; gap = GAPS.get(name, {}).get(k, .34 if k in (0, len(segs) - 2) else .22)  # narrador: no long pauses
        shift[k] = outt - s
        pieces += [a[int(s * SR):int(e * SR)], np.zeros(int(gap * SR), np.float32)]; outt += (int(e * SR) - int(s * SR)) / SR + gap
    out = np.concatenate(pieces)
    for w in words: w['s'] = round(w['s'] + shift[w['seg']], 3); w['e'] = round(w['e'] + shift[w['seg']], 3)
    with wave.open(f'audio/{name}.wav', 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
    json.dump({'duration': round(len(out) / SR + .8, 2), 'offset': 0, 'voice': f'audio/{name}.wav', 'words': words}, open(f'src/{name}_words.json', 'w'), ensure_ascii=False)
    for k in sorted(segs): print(k, ' '.join(f"{w['w']}@{w['s']:.2f}" for w in words if w['seg'] == k))
asyncio.run(main(sys.argv[1]))
