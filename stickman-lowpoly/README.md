# Stickman low-poly shorts

Vertical 1080x1920 shorts: 2D stickman characters (canvas-drawn billboards) in a low-poly 3D world (three.js),
with word-synced subtitles, a synthesized music bed and SFX. Rendered headless with Playwright + SwiftShader.

| Video | Shot plan | Voice |
|---|---|---|
| La Tierra deja de girar | `web/tierra.js` | ElevenLabs (`audio/tierra.mp3`) |
| GTA 6 en la vida real | `web/gta.js` | ElevenLabs (`audio/gta.mp3`) |
| 100 años en el futuro | `web/futuro.js` | ElevenLabs (`audio/futuro.mp3`) |
| Un mundo sin humanos | `web/humanos.js` | edge-tts `es-MX-JorgeNeural` (`src/tts_humanos.py`) |
| El lugar donde nunca deja de llover (cartoon 3D) | `web/lluvia.js` | edge-tts `es-MX-JorgeNeural` (`src/tts.py lluvia`) |
| El pueblo sin relojes (cartoon 3D, historia inventada) | `web/relojes.js` | edge-tts `es-MX-JorgeNeural` +10 % / +6 Hz (`src/tts.py relojes`) |
| Cómo cargar firmas (cartoon 3D, tutorial) | `web/firmas.js` + `web/firmas_ui.js` | edge-tts `es-MX-JorgeNeural` (`src/tts.py firmas`) |
| Cómo cargar firmas (didáctico 2D, sin personajes) | `web/firmas2.js` (misma voz y mezcla `firmas`) | igual que arriba |
| Registro de firmas (institucional, sobrio) | `web/firmas3.js` | edge-tts `es-CO-SalomeNeural` (`src/tts.py firmas_serio`), música `calm` |
| Guía del formulario de recolección de apoyos (institucional, papel) | `web/formulario.js` (fuente a mano: `web/fonts/ArchitectsDaughter`, OFL) | edge-tts `es-ES-AlvaroNeural` (`src/tts.py formulario`), música `calm` |
| Demo estilo cartoon 3D | `web/demo_estilo.js` | sin voz (tiempos de palabra sintéticos) |
| Muestrario de ciudades (8 tipos de `TK.city`) | `web/ciudades.js` | sin voz |
| El hombre que despertó después de 19 años (cartoon 3D) | `web/despertar.js` + `web/toonkit.js` | edge-tts `es-MX-JorgeNeural` (`src/tts.py despertar`) |
| El mensaje que recibió toda la humanidad (cartoon 3D) | `web/mensaje.js` + `web/toonkit.js` | edge-tts `es-MX-JorgeNeural` (`src/tts.py mensaje`) |
| La isla que rechaza al mundo (cartoon 3D) | `web/isla.js` + `web/toonkit.js` | edge-tts `es-MX-JorgeNeural` (`src/tts.py isla`) |
| El avión que nunca apareció (MH370) (cartoon 3D) | `web/avion.js` + `web/toonkit.js` | edge-tts `es-MX-JorgeNeural` (`src/tts.py avion`) |
| Tu vida entera fue una mentira (cartoon 3D) | `web/mentira.js` + `web/toonkit.js` | edge-tts `es-MX-JorgeNeural` (`src/tts.py mentira`) |
| ¿Y si nadie supiera quién eres? (cartoon 3D) | `web/identidad.js` + `web/toonkit.js` | edge-tts `es-MX-JorgeNeural` (`src/tts.py identidad`) |
| La factura de algo que nunca compró (cartoon 3D, historia ficticia) | `web/factura.js` + `web/toonkit.js` | edge-tts `es-MX-JorgeNeural` (`src/tts.py factura`) |
| El engaño que cambió la guerra: Normandía vs. Calais (cartoon 3D) | `web/calais.js` + `web/toonkit.js` | edge-tts `es-MX-JorgeNeural` (`src/tts.py calais`) |
| ¿Qué pasaría si cada noche desapareciera un país? (cartoon 3D, grado cine) | `web/paises.js` + `web/toonkit.js` | edge-tts `es-ES-AlvaroNeural` +17 % (`src/tts.py paises`) |
| ¿Qué pasa dentro de una mamá durante el embarazo? (cartoon 3D, muy iluminado) | `web/embarazo.js` (cuarto del bebé, útero, célula, hospital) | edge-tts `es-ES-AlvaroNeural` +2 % (`src/tts.py embarazo`) |
| Saltar dentro de Saturno es peor de lo que imaginas (cartoon 3D) | `web/saturno.js` + `web/fx2d.js` (nave, anillos de hielo, nubes, tormenta, lata, diamantes) | edge-tts `es-ES-AlvaroNeural` +10 % (`src/tts.py saturno`) |
| Esto le pasa a tu cuerpo sin agua por 7 días (cartoon 3D) | `web/agua.js` (casa, vena, riñones, hospital, vaso en cámara lenta) | edge-tts `es-ES-AlvaroNeural` +10 % (`src/tts.py agua`) |
| Si la Tierra fuera un cubo, casi todos moriríamos (cartoon 3D) | `web/cubo.js` (planeta que se transforma esfera↔cubo, burbujas de aire) | edge-tts `es-ES-AlvaroNeural` +10 % (`src/tts.py cubo`) |
| No sentir dolor es lo más peligroso que te puede pasar (cartoon 3D) | `web/dolor.js` (cocina, rayos X, apéndice, diagnóstico, neuronas) | edge-tts `es-ES-AlvaroNeural` +10 % (`src/tts.py dolor`) |
| Gravedad 10 segundos | `web/gravedad.js` | edge-tts `es-MX-JorgeNeural` +14% / +6Hz (`RATE=+14% PITCH=+6Hz python3 src/tts.py gravedad`) |
| Lluvia de diamantes (Neptuno) | `web/diamantes.js` | edge-tts, same settings |
| Todos los volcanes despiertan | `web/volcanes.js` | edge-tts, same settings |
| Tsutomu Yamaguchi | `web/yamaguchi.js` | edge-tts, same settings |
| La puerta bajo la casa | `web/sotano.js` | edge-tts, same settings |

| **Canal «historias con giro inesperado» (2026-12-07)** | | |
| El ladrón que entró a la casa equivocada (cartoon 3D, grado cine) | `web/ladron.js` (fachada de noche, sala, cocina) | edge-tts narrador Jorge (`src/tts.py ladron`) |
| ¿Qué pedirías si un genio te diera tres deseos? (cartoon 3D, grado cine) | `web/genio.js` (lámpara 3D, mansión con oro, fama, interior de la lámpara) | edge-tts narrador Jorge (`src/tts.py genio`) |
| El mensaje que llegó desde su propio teléfono (cartoon 3D, grado cine) | `web/sofia.js` (chat 2D, tormenta, oficina, golpes en la puerta) | edge-tts narrador Jorge (`src/tts.py sofia`) |
| Dejó 500 dólares de propina por un café (guion del usuario, cartoon 3D, grado cine) | `web/propina.js` (café, calle, flashback desaturado) | edge-tts narrador Jorge (`src/tts.py propina`) |
| El examen de una sola pregunta (guion del usuario, cartoon 3D, grado cine) | `web/examen.js` (salón, hoja 2D, carrito de limpieza) | edge-tts narrador Jorge (`src/tts.py examen`) |
| Se negó a despegar (guion del usuario, cartoon 3D, grado cine) | `web/piloto.js` (cabina de mando, cabina de pasajeros, pista con avión, pieza rota 2D) | edge-tts narrador Jorge (`src/tts.py piloto`) |
| ¿Cuánto sobrevivirías en cada planeta sin traje? (guion del usuario, cartoon 3D, 60 fps) | `web/planetas.js` (espacio, Marte, Venus, caída en Júpiter, tormenta de Neptuno, Tierra al amanecer) | edge-tts narrador Jorge (`src/tts.py planetas`) |
| ¿Qué pasaría si le dieras un encendedor a un hombre de las cavernas? (guion del usuario, cartoon 3D, 60 fps) | `web/encendedor.js` (cueva con antorchas, pinturas rupestres, trono de huesos, encendedor 3D) | edge-tts narrador Jorge (`src/tts.py encendedor`) |
| Si tu carro cae al agua, NO abras la puerta (guion del usuario, cartoon 3D, 60 fps) | `web/carro.js` (puente y río, cabina por dentro con agua que sube, bajo el agua, superficie) | edge-tts narrador Jorge (`src/tts.py carro`) |
| Rompió la ventana de su vecino a las 3 a.m. (cartoon 3D, giro inesperado, 60 fps) | `web/ventana.js` + `web/twistkit.js` | edge-tts `es-MX-JorgeNeural` +14 % / +2 Hz, narrador (`src/tts.py ventana`) |
| En mi ciudad cada mentira te hace más bajito (cartoon 3D, giro inesperado, 60 fps) | `web/altura.js` + `web/twistkit.js` | edge-tts `es-MX-JorgeNeural` +14 % / +2 Hz, narrador (`src/tts.py altura`) |
| El reloj del abuelo marcaba las 4:17 (cartoon 3D, giro inesperado, 60 fps) | `web/abuelo.js` + `web/twistkit.js` | edge-tts `es-MX-JorgeNeural` +14 % / +2 Hz, narrador (`src/tts.py abuelo`) |
| ¿Qué pasaría si todos pudieran leer tu mente un día? (cartoon 3D, curiosidades, 60 fps) | `web/mente.js` + `web/quekit.js` | edge-tts `es-MX-JorgeNeural` +14 % / +2 Hz, narrador (`src/tts.py mente`) |
| ¿Qué pasaría si cada vez que bostezas todos se durmieran? (cartoon 3D, curiosidades, 60 fps) | `web/bostezo.js` + `web/quekit.js` | edge-tts `es-MX-JorgeNeural` +14 % / +2 Hz, narrador (`src/tts.py bostezo`) |
| ¿Qué pasaría si todos gritáramos al mismo tiempo? (cartoon 3D, curiosidades, 60 fps) | `web/grito.js` + `web/quekit.js` | edge-tts `es-MX-JorgeNeural` +14 % / +2 Hz, narrador (`src/tts.py grito`) |
| El ladrón que devolvía las billeteras (guion del usuario, cartoon 3D, giro, 60 fps) | `web/billeteras.js` (vagón de metro, andén 7:15, tablero del detective, interrogatorio, flashback) | edge-tts narrador Jorge (`src/tts.py billeteras`) |
| El cocinero que nadie respetaba (guion del usuario, cartoon 3D, giro, 60 fps) | `web/cocinero.js` (cocina de lujo, libretita, delantal que cae → traje) | edge-tts narrador Jorge (`src/tts.py cocinero`) |
| Los dos platos (guion del usuario, cartoon 3D, giro, 60 fps) | `web/platos.js` (cocina cálida, pasillo, calle con lluvia, nota) | edge-tts narrador Jorge (`src/tts.py platos`) |
| ¿Qué pasaría si vendieras arepas en la Antigua Roma? (cartoon 3D, curiosidades, 60 fps) | `web/arepas.js` + `web/histkit.js` (foro, Coliseo, carrito, Senado, mapa antiguo, pergamino) | narrador Jorge (`src/tts.py arepas`) |
| ¿Qué pasaría si llevaras un celular al Imperio Azteca? (cartoon 3D, curiosidades, 60 fps) | `web/azteca.js` + `web/histkit.js` (Tenochtitlan, palacio dorado, batería, notas) | narrador Jorge (`src/tts.py azteca`) |
| ¿Qué pasaría si la gravedad desapareciera 5 segundos? (cartoon 3D, curiosidades, 60 fps) | `web/gravedad5.js` + `web/histkit.js` (cuenta de segundos, regla 40 cm) | narrador Jorge (`src/tts.py gravedad5`) |
| El Sol acaba de desaparecer: 8 minutos y 20 segundos (cartoon 3D, historia de suspenso, 60 fps) | `web/sol8.js` (casa, ciudad colonial, puerta 47, carro, parque, espacio, carretera, planta geotérmica, túnel; contador de luz restante) | narrador Jorge (`src/tts.py sol8`) |
| Si detuvieras el tiempo 5 segundos (guion del usuario, cartoon 3D, curiosidades, 60 fps) | `web/congelar.js` + `web/ifkit.js` (calle congelada, paloma en el aire, ciego/sin sonido/cemento/sin aire) | narrador Jorge (`src/tts.py congelar`) |
| Si empezaras a correr y no pudieras parar (guion del usuario, cartoon 3D, curiosidades, 60 fps) | `web/acelerar.js` + `web/ifkit.js` (pista, autopista, Fórmula 1, avión y mosquito, barrera del sonido, órbita) | narrador Jorge (`src/tts.py acelerar`) |
| Si crecieras un metro cada día (guion del usuario, cartoon 3D, curiosidades, 60 fps) | `web/crecer.js` + `web/ifkit.js` (aro, jirafa, corazón, camión de comida, 70 t, huesos, Torre Eiffel, Everest) | narrador Jorge (`src/tts.py crecer`) |
| ¿Qué pasaría si existiera otro tú en el universo? (guion del usuario, cartoon 3D, curiosidades, 60 fps) | `web/otro.js` + `web/cosmos.js` (cuarto con galaxia en la ventana, pizarra que se escribe sola, bolitas, pasillo de planetas, fila de ceros, fila infinita de versiones, dos islas en el vacío) | narrador Jorge (`src/tts.py otro`) |
| ¿Qué pasaría si viajaras hasta el borde del universo? (guion del usuario, cartoon 3D, curiosidades, 60 fps) | `web/borde.js` + `web/cosmos.js` (cabina con ventana redonda, nave, Luna, Sol, Andrómeda, camino que se estira, galaxias que huyen, burbuja de luz, universos-burbuja) | narrador Jorge (`src/tts.py borde`) |
| ¿Qué pasaría si un cable de luz cae a tu lado? (guion del usuario, cartoon 3D, curiosidades, 60 fps) | `web/cable.js` (pueblo del desierto con viento, poste y cable que cae chispeando, anillos de voltaje en el suelo, corriente por las piernas, pies juntos hasta 10 m, carro con el cable encima) | narrador Jorge (`src/tts.py cable`) |

| **Historias del usuario (2026-12-11)** | | |
| Cantaba cada mañana para alguien que ya no existía (cartoon 3D, bosque, 60 fps) | `web/pajaro.js` + `web/natkit.js` (pájaro cantor 2D, rama, bosque, cabaña de troncos, barra de dúo él/ella, grabadora del abuelo) | narrador Jorge (`src/tts.py pajaro`) |
| Encontró dos «gomitas» en el campo… y casi se las come (cartoon 3D, finca, 60 fps) | `web/gomitas.js` + `web/natkit.js` (finca, cerca, granero, charco → laguna, huevos de rana, frasco 2D, renacuajos, ranitas) | narrador Jorge (`src/tts.py gomitas`) |
| Ganó la carrera yendo más lento que todos (cartoon 3D, ciudad colonial + pista, 60 fps) | `web/carrito.js` + `web/natkit.js` (carritos de balineras, pista con curva, arena de obra, atajo de hierba, pancartas SALIDA/META) | narrador Jorge (`src/tts.py carrito`) |
| Alimentó a una paloma durante 20 años… y los guardias se burlaban (historia con giro, cartoon 3D, cámara Ricks, 60 fps) | `web/paloma.js` + `web/giro3.js` (celda con barrotes, muro de la cárcel, ciudad colonial con la casa azul, paloma 2D, caja de papelitos) | narrador Jorge (`src/tts.py paloma`) |
| Se salvó de morir tres veces… y siempre estaba el mismo anciano (historia con giro, cartoon 3D, cámara Ricks, 60 fps) | `web/martin.js` + `web/giro3.js` (avenida de rascacielos, ascensor que cae, puente que se quiebra, ciudad neón, sombrero fedora) | narrador Jorge (`src/tts.py martin`) |
| La herencia del abuelo: un reloj viejo… y las deudas para el hermano (historia con giro, cartoon 3D, cámara Ricks, 60 fps) | `web/herencia.js` + `web/giro3.js` (cuarto del abuelo, notaría, barrio europeo con mansión embargada, reloj de bolsillo 2D con llave y nota, bóveda con cofre) | narrador Jorge (`src/tts.py herencia`) |
| La luz del porche: el abuelo la deja encendida 20 años… esperando a su hijo (historia con giro, cartoon 3D, cámara Ricks, 60 fps) | `web/porche.js` + `web/giro4.js` (pueblo de noche con casa de porche y foco, sala con los tíos y el recibo, flashback sepia, lluvia, foto familiar rota) | narrador Jorge (`src/tts.py porche`) |
| Galletas en mi ventana: puse una cámara… y era un mapache (historia con giro, cartoon 3D, cámara Ricks, 60 fps) | `web/mapache.js` + `web/giro4.js` (barrio nevado, ventana con repisa, cámara oculta con visión nocturna, cocina con frasco de galletas, mapache 2D en una rama) | narrador Jorge (`src/tts.py mapache`) |
| Un video en mi celular grabado mientras dormía (historia con giro, cartoon 3D, cámara Ricks, 60 fps) | `web/celular.js` + `web/giro4.js` (cuarto de mañana y de noche, armario que se abre, reproductor del celular encima de la escena, el doble con cara `creepy`, fecha de mañana) | narrador Jorge (`src/tts.py celular`) |
| La lámpara de don Ernesto: 30 años encendida en la montaña… y no esperaba a nadie (historia con giro, cartoon 3D, cámara Ricks, 60 fps) | `web/lampara.js` + `web/giro5.js` (montaña con curva cerrada, cabaña con lámpara, camiones, pueblo colonial de noche, cuarto de madera) | narrador Jorge (`src/tts.py lampara`) |
| Las tres mentiras: todos nacen con un número en la muñeca; mamá tenía cero… o eso creía (historia con giro, cartoon 3D, cámara Ricks con encuadre `keep`, 60 fps) | `web/mentiras.js` + `web/giro5.js` (barrio europeo, cocina humilde en sepia, cuarto con el certificado, cafetería de noche) | narrador Jorge (`src/tts.py mentiras`) |
| La «inútil»: la cajera que hacía esperar a una señora… para salvarla de un estafador (historia con giro, cartoon 3D, cámara Ricks con encuadre `keep`, 60 fps) | `web/cajera.js` + `web/giro5.js` (distrito financiero con patrulla, banco con fila y reloj, guarida del estafador con sirenas) | narrador Jorge (`src/tts.py cajera`) |
| Si la gravedad se apagara cinco segundos (v2: flotas pero no sales disparado, el aire se escapa, gotas de mar del tamaño de casas, la Tierra se expande, terremotos y tsunamis; cartoon 3D, cámara Ricks `keep`, 60 fps) | `web/gravedad5b.js` (paseo de playa, piscina, Tierra con corte de capas, ola de tsunami) | narrador Jorge (`src/tts.py gravedad5b`) |
| Las notas del almuerzo (el papá dejaba una nota diaria; tras su muerte siguen llegando; la última, en la graduación: escribió mil antes de irse; cartoon 3D, cámara Ricks `keep`, 60 fps) | `web/notas.js` (cocina, salón, cuarto con la caja de notas, flashback sepia, graduación en pueblo nevado) | narrador Jorge (`src/tts.py notas`) |
| El perro de la parada (todos creen que espera a su dueño muerto; en realidad guía a un anciano ciego a casa; cartoon 3D, cámara Ricks `keep`, 60 fps) | `web/perro.js` (pueblo del desierto al atardecer, parada y bus amarillo, casa de adobe) | narrador Jorge (`src/tts.py perro`) |
| El piso siete (el ascensor para en un piso que no existe; la señora que susurra; el hotel tiene seis pisos y la tarjeta dice 704; cartoon 3D, cámara Ricks `keep`, 60 fps) | `web/ascensor.js` (hotel en ciudad de neón, ascensor con botonera y pantalla, pasillo oscuro, recepción) | narrador Jorge (`src/tts.py ascensor`) |
| ¿Qué pasaría si vendieras Coca-Cola en el antiguo Egipto? (latas genéricas «COLA», sin logo; cartoon 3D, cámara Ricks `keep`, 60 fps) | `web/cocacola.js` (pueblo egipcio con pirámides, Nilo y puesto de «bebida mágica», fila de cien personas, salón del trono; sombrero `nemes` nuevo en `toon.js`) | narrador Jorge (`src/tts.py cocacola`) |
| ¿Qué pasaría si cayeras en un hoyo que atraviesa la Tierra? (cartoon 3D, cámara Ricks `keep`, 60 fps) | `web/hoyo.js` (plaza europea con el hoyo, túnel de roca que pasa a roca al rojo, la Tierra en corte con el recorrido, caverna del núcleo, pueblo nevado al otro lado) | narrador Jorge (`src/tts.py hoyo`) |
| ¿Qué pasaría si se apagara internet en todo el mundo por una semana? (apps genéricas, sin logos; cartoon 3D, cámara Ricks `keep`, 60 fps) | `web/internet.js` (ciudad colonial con cajero y tiendita con cortina, fila que da la vuelta a la cuadra, tu cuarto, aeropuerto, la Tierra con satélites GPS) | narrador Jorge (`src/tts.py internet`) |
| El vaso de agua (historia con giro del usuario; cartoon 3D, cámara Ricks `keep`, 60 fps) | `web/vaso.js` (calle de playa, jardín de la mansión con puerta, hospital, recepción de urgencias, cuenta «PAGADA») | narrador Jorge (`src/tts.py vaso`) |
| La nota en el libro (historia con giro del usuario; cartoon 3D, flashbacks sepia, 60 fps) | `web/libro.js` (librería de usados, cuarto de noche, parque nevado con banca y reloj, cuarto de la abuela, foto en el celular) | narrador Jorge (`src/tts.py libro`) |
| El empleado invisible (historia con giro del usuario; cartoon 3D, cámara Ricks `keep`, 60 fps) | `web/invisible.js` (avenida de rascacielos, oficina con el escritorio junto al baño, café, almuerzo, la puerta y el traje, libreta escrita a mano) | narrador Jorge (`src/tts.py invisible`) |
| Lo humillaron por su ropa en el restaurante (historia con giro del usuario; cartoon 3D, cámara Ricks `keep`, 60 fps) | `web/restaurante.js` (salón elegante con candelabro y ventanal, mesa del rincón con la sopa, calle europea con el carro de los abogados, contrato «VENDIDO», llaves para Mateo) | narrador Jorge sin aceleración (`src/tts.py restaurante`) |
| ¿Por qué compraba dos cafés cada mañana? (historia con giro del usuario; cartoon 3D, flashback sepia, 60 fps) | `web/cafes.js` (cafetería de barrio, esquina colonial con el guardia y su caseta, carro en llamas de 2006, vaso que gira con «Gracias por 2006») | narrador Jorge sin aceleración (`src/tts.py cafes`) |
| Se quedó con el cuadro feo de su abuela (historia con giro del usuario, final completado; cartoon 3D, 60 fps) | `web/pato.js` (sala de la abuela, calle de neón con la joyería, vitrina del joyero, cuarto de la menor, recuerdo sepia, cuadro escondido, balanza, nota de la abuela) | narrador Jorge sin aceleración (`src/tts.py pato`) |
| ¿Qué pasaría si vieras cuánto tiempo le queda de vida a cada persona? (guion del usuario, cartoon 3D, cámara Ricks `keep`, 60 fps) | `web/numeros.js` (número brillante sobre cada cabeza, ciudad colonial, hospital, quirófano, espejo, "DECIDE") | `python3 src/audio.py numeros` |
| ¿Qué pasaría si tu fondo de pantalla controlara el cielo? (guion del usuario, cartoon 3D, 60 fps) | `web/cielo.js` (malecón, París, globo; cielo que cambia con el celular: playa, galaxia, gato gigante, grieta con un ojo) | `python3 src/audio.py cielo` |
| ¿Qué pasaría si mañana despertaras invisible? (guion del usuario, cartoon 3D, 60 fps) | `web/invisible2.js` (cuarto con espejo, cine, avenida de rascacielos a lo largo, esquema del ojo que no atrapa la luz) | `python3 src/audio.py invisible2` |
| ¿Y si borrar una foto borrara lo que sale en ella? (guion del usuario, cartoon 3D, 60 fps) | `web/borrar.js` (París, cuarto, calle, salón, playa, parque de noche; lo borrado deja el cuadriculado transparente) | `python3 src/audio.py borrar` |
| ¿Qué pasaría si una hormiga midiera 3 metros? (guion del usuario, cartoon 3D, 60 fps) | `web/hormiga.js` (avenida moderna, jardín a escala de hormiga, laboratorio cuadriculado, salón) | `python3 src/audio.py hormiga` |
| ¿Hasta dónde aguantarías bajando al fondo del mar? (guion del usuario, cartoon 3D, 60 fps) | `web/fondo.js` (lancha, arrecife, azul abierto, zona sin luz, Titanic, fosa; medidor de profundidad) | `python3 src/audio.py fondo` |

Audio files are not committed: put the voice MP3s in `audio/` before rebuilding.

## Cámara, cortes y luz de RicksClips medidos (regla desde 2026-12-12, para TODOS los videos)

Medición cuadro a cuadro a 30 fps en `../references/MEDICION_CAMARA_RICKS_vs_NUESTRO_2026-12-12.md` (herramientas en `../references/tools/`).
Todo video nuevo se hace así:

- `E.run({ ..., drift: { roll: .3, ricks: true }, xfade: 3 / 30 })` — cámara `ricksMove` en engine.js: nunca quieta, lomas de
  velocidad que entran y salen suave (~0,2 s acelerar / ~0,2 s frenar), sin salto de zoom en el corte, ~46 % paneo/desplazamiento,
  mediana ~20 % del ancho por segundo. Calibrada en `web/camcal.js` (escena limpia): mediana 23,8 %/s vs 22 de Ricks.
- `L.cine(L.RICKS)` (o `L.RICKS_DAY` en exteriores a pleno sol, que con RICKS salen muy claros) — grado: negros ~14, medios ~49, sombra ~26 %, sombras cálidas (a +14, b −3), saturación ~45 %.
- Planos de ~1,4 s (~30 cortes/min): un plano por frase corta o por palabra clave.
- Verificar el render: `python3 -I ../references/tools/camstats.py <mp4> ours stats/ours.json` y luego report/ease/bumps.

`web/fotokit.js` (2026-12-26) trae `avenue()` (ciudad girada hacia la cámara), `steady()` (cámara Ricks estable con puntos de mira lejanos), `poof()`, celular con fotos, hormiga 3D articulada y el kit de océano (arrecife, medusas, pez abisal, Titanic, fosa, sumergible, equipo de buceo, `depthHud`). Un `ENV` puede llevar `grade` para cambiar el grado de color (el agua necesita sombras azules).

`web/sikit.js` (2026-12-23) trae lo compartido de los tres «¿Qué pasaría si…?»: `rig()` (planos, luz y foco por plano), `makeSky()` (cielo pintado que cambia y se agrieta), `glowNum/life` (números brillantes), `ghost()` (personaje invisible), `eyeDiagram()`. `node render.mjs <v> --stills k/n@0.6` saca un fotograma por plano.

## Ciudades distintas en cada video (regla desde 2026-12-10)

No todos los videos pasan en la misma ciudad. Hasta ahora 16 videos usaban la misma calle `TK.city()` (torres pastel,
acera de damero). Desde ahora cada video nuevo elige un tipo con `TK.city({ kind, seed, lit })` según la historia, y
**dos videos seguidos (o del mismo lote) nunca repiten el mismo tipo**. Muestrario sin voz: `web/ciudades.js`.

| `kind` | Qué es | Bueno para |
|---|---|---|
| `moderna` | la calle de siempre (torres pastel); es el valor por defecto, para no cambiar los videos viejos | evitarla en videos nuevos salvo que haga falta |
| `colonial` | centro histórico latino: casas de colores pared con pared, balcones de madera, buganvillas, iglesia, adoquín | historias de barrio, familia, pueblo latino |
| `neon` | noche con letreros de neón y calle mojada (siempre de noche; `signs` cambia los letreros) | misterio, ciudad grande, giros nocturnos |
| `nieve` | pueblo de montaña nevado: casas de techo a dos aguas, pinos, montañas | frío, Navidad, aislamiento |
| `playa` | malecón: atrás arena, sombrillas, palmeras y mar (`sea.userData.wave(t)` lo anima); casas bajas al frente | vacaciones, costa, calor |
| `pueblo` | pueblo del desierto: adobe, vigas, cactus, tanque de agua, mesetas rojas | historias de pueblo, viejo oeste, calor |
| `rascacielos` | distrito financiero de vidrio, avenida ancha | oficina, dinero, poder |
| `europea` | barrio viejo europeo: fachadas altas, tejados de pizarra, toldos de café | viajes, historia, Europa |

Todas mantienen el mismo trazado (calle en z=0, aceras en z=±5.8, fila del fondo desde z≈-7.6), así que los planos
existentes funcionan con cualquier tipo. `lit: true` da la versión de noche (ventanas encendidas). Cada una devuelve
`env`, un preset de cielo/luz sugerido (mismos campos que los `ENV` de los videos), p. ej. `ENV.calle = CT.env`.

## Peinados y gorras variados (desde 2026-12-14)

No repetir el mismo cabello en todos los videos. Cada elenco sale de `castLooks(semilla, specs)` en `web/toon.js`:

```js
import { Toon, castLooks } from './toon.js';
const LK = castLooks('mapache', ['m', 'f', { g: 'm', age: 'old' }, { g: 'f', age: 'kid', hat: 1 }]);
const ana = new Toon({ shirt: '#ff5fa2', ...LK[1] });
```

- La semilla es el nombre del video: cada video sale distinto y un re-render da lo mismo.
- Dentro de un elenco no se repite peinado, color de pelo ni gorra.
- `hat` es la probabilidad de gorra (por defecto .5); `style`, `color` o `hatKind` fijan uno a mano.
- Peinados nuevos: `short`, `buzz`, `curly`, `afro`, `long`, `wavy`, `wavy-long`, `ponytail`, `pigtails`,
  `mohawk`, `slick`, `parted`, `topknot`, `bald` (además de `side`, `bowl`, `spiky`, `bun`).
- Gorras nuevas: `backcap` (gorra al revés), `snapback`, `bucket`, `visor`, `bandana`, `pompom`
  (gorro con pompón); `beanie` admite `hatStripes`. Colores extra: `hatTrim`, `hatStripes`, `hair.tie`.
- Muestrario: `node render.mjs peinados --stills 330,405,480,555`.

## Cuerpo v2 y ropa (desde 2026-12-14)

`Toon` usa por defecto el cuerpo **v2** (como los shorts de RicksClips que mandó el usuario): cabeza más grande
y redonda, torso más delgado, brazos de tinta negra y pelo dibujado como un casco con mechones que sobresale
del contorno de la cabeza (`hairShell`). `body: 'v1'` vuelve al cuerpo anterior para re-renderizar videos viejos.
Peinados extra: `quiff` (el de la referencia), `messy`, `curtain`, `undercut`.

Ropa (`outfit`): `jumpsuit` (mono con parche y etiqueta `tag: 'NEW GUY'`), `hoodie`, `suit` (`outfitColor`,
`tieCol`), `overalls`, `tee` (`print`: star, heart, bolt, smile, stripe o un texto; `printCol`), `jersey` (`number`),
`labcoat`, `apron`, `sweater`, `police`, `puffer`, `polo`, `dress`. Accesorios: `scarf`, `backpack`, `bowtie`,
`necklace` (cada uno es un color). `castLooks()` también reparte ropa y accesorios distintos a cada personaje
(`outfit: false` o `outfit: 'labcoat'` en el spec para controlarlo).

## Estilo por defecto desde 2026-11-29: cartoon 3D
Todos los videos nuevos usan este estilo (los anteriores siguen en low poly). Demo: `web/demo_estilo.js`.
Referencia estudiada: `../references/STYLE_BIBLE.md` y `../references/reports/` (solo estudio, nunca copiar guiones, personajes ni tomas).

- **Personajes** (`web/toon.js`, clase `Toon`, misma API de poses que `Stick`): cabeza blanca grande en forma de frijol
  (~3.5 cabezas de alto), tinta casi negra más gruesa abajo, sombra suave en media luna, cuerpo de color en forma de
  frijol con ropa (rayas, chaleco, corbata, cinturón), brazos y piernas de un trazo fino, manos de punto, pies cortos.
  Caras: `neutral` (párpados a media asta), `smug`, `stern`, `happy`, `content`, `grin`, `smile`, `shock`, `scared`,
  `sad`, `pain`, `sleep`, `think`. Sin rubor, sin brillos en los ojos. Gorros: `flatcap` (+`hatStripes`), `cap`,
  `helmet`, `galea` (casco romano, `crest`), `laurel`, `plumes` (penacho azteca), `eagle` (guerrero águila), `band`, `tophat`, `cowboy`, `chef`, `beanie`; pelo `side`, `bowl`, `spiky`, `bun`.
- **Mundo** (`web/look.js`): nada de low poly. Geometría suave con texturas pintadas (`paint(color, 'sand'|'rockStrata'|
  'wood'|'stone'|'gravel'|'grass'|'tiles'|'metal'|'plaster'|'grain')`, proyección triplanar), colores saturados,
  luz cálida + sombras azuladas, niebla del color del horizonte, cielo en degradado.
- **Post** (`L.render(lens)`): línea de tinta en siluetas y pliegues del 3D → desenfoque de lente en lo que no está
  en foco (`focus` en metros, `blur` 8-14 px en primeros planos, 0 en planos generales) → grado (saturación, viñeta) →
  personajes encima. Efectos (fuego, chispas, estrellas) también son tarjetas 2D planas (capa 1).
- **Cámara**: casi siempre quieta con un push-in lento; movimientos con ease-out; cortes solo al cambiar de lugar;
  sacudidas que alternan signo en impactos; inclinaciones de 3-5° en momentos dramáticos.
- **Subtítulos** (`L.drawWord`): UNA palabra a la vez, minúsculas como se dice, blanca, borde negro, Nunito Black,
  en y≈1215 (debajo de las caras, sobre los torsos). Ilustrar cada frase literalmente.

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
FPS=60 node render.mjs planetas --range 0:600   # 60 fps (default 30); render parts in parallel, then concat
python3 src/audio.py tierra                # -> audio/out/tierra_mix.wav
ffmpeg -i out/tierra/part_0000.mp4 -i audio/out/tierra_mix.wav -map 0:v:0 -map 1:a:0 -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -ac 2 -c:a aac -b:a 192k -shortest -movflags +faststart final.mp4
```
Export audio in **stereo** (`-ac 2`): mono AAC played too quietly on some phones.

## Gotchas
- Portrait frames have a narrow horizontal FOV (~27° at fov 46): keep characters within ±2-3 m of the look point.
- Keep characters above y≈65 % of the frame; subtitles sit at y≈1360-1380.
- Characters are sprites in one set; move them with `set.add(stick.group)` when a shot changes set.

## Nuestro estilo (desde 2026-12, estudio en `references/ESTUDIO_PROFUNDO_RICKS_2026-12.md`)

Activalo en `E.run({... drift: { roll: 1.2, push: .03 }, xfade: 8 / 30, caption: (t) => L.drawCaption(WD, t, 1200) })`:
- `drift`: la cámara nunca se queda quieta (deriva a mano, roll lento y push-in constante de ~0.1 %/f).
- `xfade`: fundido de 8 f entre planos; `S(a, b, env, update, { hard: true })` marca un corte seco (solo en golpes, 1-3 por video).
- `L.drawCaption`: 1-3 palabras, Montserrat ExtraBold blanca, contorno fino y sombra suave, y≈1200, mayúsculas normales con puntuación.
- Toon: brillo especular en la cabeza (`shine: false` lo quita), `talk` (0..1) abre la boca al hablar, `sticker: 'sweat'|'vein'|'sparkle'|'tear'` con `stickerK`.
