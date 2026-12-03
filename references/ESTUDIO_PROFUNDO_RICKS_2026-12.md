# Estudio profundo del estilo del canal de referencia (2026-12-03)

Solo estudio. Se copia la técnica y el estilo, nunca guiones, personajes, chistes ni tomas.

Tres shorts analizados fotograma a fotograma: samurái y la "flying thunder" (59 s), el preso que cava hasta el
banco (55 s) y el inventor de la dashcam (62 s). Las fuentes fueron grabaciones de pantalla del iPhone del usuario
(1180x2556, HEVC 60 fps), remuestreadas a 30 fps.

Herramientas, en la sesión y no en el repo:
- Cámara: ORB + RANSAC con similitud entre fotogramas (traslación, zoom y giro). Se enmascaran los subtítulos y la
  interfaz de YouTube.
- Transiciones: distancia de histograma más prueba de mezcla y de salto.
- Luz: luminancia y saturación, y la diferencia R−B como temperatura de color.
- Voz: faster-whisper `small.en` con tiempos por palabra.
- Sonido: `ebur128`.
- Revisión visual: hojas de 4 fps de los tres videos completos y tiras de 30 fps en cada transición y en cada
  momento de actuación.

Unidades: px = píxeles en un video de 1080x1920 y f = fotograma a 30 fps.

---

## 1. Resumen: lo que hay que copiar

1. **La cámara nunca está quieta.** Está quieta solo el 4-6 % de los fotogramas en los videos 1 y 2, y el 24 % en el
   de la dashcam. La racha más larga sin moverse dura 22-23 f (0,75 s). Siempre hay un empuje lento hacia adelante,
   un deslizamiento o un giro mínimo.
2. **Los movimientos son planeos largos, no golpes.** Un movimiento dura 40-85 f: acelera en 17-27 f, llega a su pico
   y frena en 21-31 f. Hay 6-9 movimientos por cada 10 s, encadenados: uno empieza antes de que termine el otro.
3. **El movimiento principal es acercarse.** Entre el 42 y el 73 % del movimiento es dolly o zoom, y de eso el
   71-75 % es empujar hacia adentro. En los momentos tranquilos el zoom sigue activo el 61-67 % del tiempo, a unos
   0,08-0,12 % por fotograma.
4. **El giro es constante y diminuto.** Se mueve unos 0,06-0,11° por fotograma (no es un temblor) en el 56-61 % de
   los fotogramas. Encima, en los momentos dramáticos, se inclina la cámara (dutch tilt) unos 3-8°.
5. **Sí hay cortes, pero se ocultan.** Hay 1-3 cortes secos por video (hasta ~8 en el de la dashcam, que es más de
   "planos"). Siempre caen al empezar una frase nueva y saltan a un plano que ya se está moviendo. Todo lo demás se
   enlaza con fundidos de 6-10 f, con movimientos continuos de grúa o dron, con barridos de primer plano o con un
   destello blanco.
6. **Personajes 2D iluminados como si fueran 3D.** Tinta gruesa, cabeza enorme brillante con un reflejo especular,
   cuerpo en forma de frijol con textura de ropa y extremidades de palito. Reciben la luz de la escena y proyectan
   sombra.
7. **Mundos 3D ricos y detallados, no low poly.** Son escenarios casi de videojuego (tipo Unreal o Unity estilizado),
   con luz real: luna, fuego, faroles, sol, neón. Los entornos del preso y de la dashcam usan además contornos tipo
   cel shading.
8. **La luz cuenta la historia.** El tiempo pasa con la luz: de la noche al amanecer mientras arde la mecha, del día al
   atardecer violeta y de ahí a la noche azul, y una mañana gris de lluvia para el giro final.
9. **Subtítulo de 1 a 3 palabras**, blanco, grueso y redondeado, con contorno negro, a unos 1200 px de altura,
   cambiando en seco con cada palabra.
10. **El sonido** está a −14,1 LUFS, con un rango de solo 1,6-2,4 LU y picos de −2 dBFS. La voz empieza en el
    fotograma 0 y va a 3,6-4,0 palabras/s, con menos de 3 s de pausas en todo el video.

---

## 2. Cámara (medido)

| Medida | Samurái | Preso | Dashcam |
|---|---|---|---|
| Quieta (< 0,6 px/f) | 6 % | 4 % | 24 % |
| Deriva lenta (0,6-3 px/f) | 13 % | 16 % | 17 % |
| En movimiento (≥ 3 px/f) | 81 % | 80 % | 59 % |
| Velocidad mediana | 12 px/f | 10 px/f | 6,5 px/f |
| p90 / máximo | 51 / 370 px/f | 44 / 166 px/f | 32 / 244 px/f |
| Movimientos cada 10 s | 9,4 | 7,4 | 6,1 |
| Pico mediano de un movimiento | 42 px/f (p75 80) | 37 px/f (p75 64) | 22 px/f (p75 36) |
| Aceleración / frenado (mediana) | 17 f / 21 f | 27 f / 31 f | 18 f / 21 f |
| Duración de un movimiento | 40 f | 85 f | 48 f |
| Tipo dominante en movimiento | dolly/zoom 64 %, horizontal 18 %, vertical 18 % | 42 / 29 / 28 % | 73 / 21 / 5 % |
| Zoom activo en calma / % que empuja hacia adentro | 67 % / 71 % | 61 % / 75 % | 46 % / 72 % |
| Giro mediano | 0,08°/f | 0,064°/f | 0,03°/f |
| Racha quieta más larga | 23 f | 22 f | 75 f (POV parabrisas) |

Velocidad = traslación + |zoom| × radio de la esquina. Los valores están a 1080 de ancho (×2 sobre la medida a 540).

### Gramática de movimientos (visto en las tiras de 30 fps)
- **Empuje lento constante** hacia la cara de quien habla durante toda la frase, unos +3-5 % de encuadre por segundo.
  Ocurre en todas las tomas de diálogo: el capitán, el guardia que guiña, el ejecutivo al teléfono.
- **Grúa de revelación.** La cámara sube y se aleja de un grupo pequeño hasta mostrar el campamento entero bajo la
  luna (samurái, 4,1 s: ~20 f de subida acelerada y luego un planeo de dron hacia adelante). Se usa para los números
  grandes ("10 000").
- **Planeo de dron a ras de tejados.** Avanza y baja a la vez sobre aldeas, carreteras y pueblos (samurái 0:04-0:07;
  la calle del banco). Así se presenta el lugar sin cortar.
- **Paneo con barrido de primer plano.** La cámara pasa lateralmente junto a barrotes, columnas o un personaje que
  cruza muy cerca del lente, y al otro lado aparece el nuevo encuadre (preso: barrotes de celda; guardia que entra
  caminando junto al lente).
- **Seguir al objeto.** La cámara acompaña a la bomba rodando, a la bolsa de dinero o al coche, y el objeto hace de
  puente entre lugares.
- **Retroceso cómico.** Al revelar un remate (la bomba se abre con un brillo dorado), la cámara se aleja medio paso
  mientras dos personajes entran por los lados (7-8 f).
- **Corte seco**, solo al empezar una frase y siempre hacia un plano que ya se mueve: v1 39,2 s, v2 32,8 s y varios
  en v3. Nunca hay un plano fijo después de un corte.
- **POV.** Desde el asiento del conductor con el salpicadero y los relojes, desde atrás del parabrisas con el
  limpiaparabrisas cruzando, o como la grabación de la dashcam con datos REC, fecha y MPH en pantalla.
- **Vista en corte (diagrama).** Corte transversal de la tierra con capas de arcilla, grava y tuberías, y el túnel
  visto de lado (preso). La cámara se desliza sobre el corte siguiendo al personaje. Se usa para explicar mecanismos;
  en el samurái es la bomba "despiezada" flotando con el carrete y la mecha.

### Transiciones (contadas)
| Tipo | Samurái | Preso | Dashcam | Cómo es |
|---|---|---|---|---|
| Movimiento continuo de grúa o dron | 3 | 2 | 1 | Cambia de lugar sin cortar |
| Fundido cruzado | ~7 | ~12 | ~6 | 6-10 f, lineal. Las dos cámaras siguen moviéndose durante el fundido |
| Barrido de primer plano | 1 | 2 | 1 | Barrotes o personaje cruzando el lente |
| Corte seco | 3 | 1-2 | ~8 | En el primer fotograma de una frase |
| Destello o explosión | 1 | 0 | 0 | Fuego que llena la pantalla en 2 f, 7-8 f blanco anaranjado y fundido de 5 f a la escena siguiente |

---

## 3. Personajes

**Construcción.** Son 2D con aspecto de pegatina gruesa:
- **Cabeza:** círculo enorme (≈1/3 de la altura del cuerpo). Blanco crema (#f7f1ea) con un degradado suave: el lado
  iluminado es más claro y el de sombra tiende al color ambiente (azul en la celda, ámbar en la tienda).
  - Lleva **un reflejo especular fino en el borde** (una raya blanca curva), que la hace parecer de plástico
    brillante.
  - El contorno es **casi negro o marrón muy oscuro**, de ~10-12 px a 1080 en primeros planos, de grosor uniforme.
- **Cuerpo:** frijol o cápsula vertical con la ropa como textura plana (rayas, patrón de armadura, uniforme naranja,
  traje con corbata), también con contorno. Mide ~1,2-1,5 veces la cabeza.
- **Extremidades:** un solo trazo oscuro de grosor constante. Las manos son puntos rellenos y no hay pies (las líneas
  terminan en una punta pequeña). Las piernas son largas, ~1,5 veces el cuerpo.
- **Accesorios** con mucho detalle y en 3D real: cascos con astas doradas, gorros de oficial, gafas de aviador con
  reflejo, sombreros ceremoniales con pluma, bigotes, perillas y cintas en la frente.
- **Variedad por silueta:** cada personaje se reconoce por el sombrero o el pelo y el color del cuerpo. El principal
  repite siempre el mismo color (verde agua, naranja preso, amarillo).
- **Iluminación:** reciben la luz de la escena (cálida junto al fuego, azul bajo la luna, fría en la oficina),
  proyectan sombra al suelo y tienen sombras de contacto. Al moverse, la luz de una lámpara o del fuego les tiñe un
  lado.

**Caras y expresiones** (catálogo visto):
| Expresión | Cómo se dibuja | Qué cuenta |
|---|---|---|
| Neutral con párpados a media asta | Ojos ovalados cortados arriba y cejas rectas | El narrador "de vuelta de todo", tono seco |
| Sonrisa de lado (smug) | Una ceja alta y boca curva asimétrica | Plan astuto, "ya verás" |
| Sonrisa enorme con dientes | Boca en D con fila de dientes y lengua rosa | Triunfo, codicia |
| Sorpresa | Ojos de anillo con punto y boca en O pequeña | Algo inesperado |
| Pánico | Ojos de anillo enormes, gotas de sudor azul y líneas de vibración | Peligro |
| Esfuerzo | Ojos >< apretados, dientes y gota de sudor | Hacer fuerza |
| Ojos cerrados contentos | Arcos ∩ | Orgullo, felicidad |
| Furia | Cejas en V, ojos rojos con brillo y venas rojas en la frente | Enojo de un superior |
| Dormido | Líneas cerradas con la cabeza ladeada | Momento de colarse |
| Guiño | 4 f: el ojo se cierra en 2 f y se abre en 2 f | Complicidad, chiste |
| Cara de "no puede ser" | Ojos de punto y boca plana | Remate seco |

- **Cambio de expresión** en 1-2 f justo sobre la palabra clave, a veces con un pequeño salto de la cabeza. El
  personaje casi nunca pasa más de ~1 s con la misma cara.
- **Boca al hablar:** alterna 3-4 formas cada 2-4 f (cerrada, entreabierta, dientes, O).
- **Parpadeo:** cada 1-3 s, en 3-4 f.
- **Gotas de sudor, líneas de vibración, rubor rosado y venas de enojo** son pegatinas 2D sobre la cabeza.

**Actuación del cuerpo:**
- **Anticipación clara:** el espadazo se prepara en ~12 f y el golpe dura 2-3 f, con chispas.
- **Caminar** con rebote; al colarse, en puntillas con el cuerpo inclinado.
- **Los extras reaccionan en grupo:** se agachan a cubrirse, se apiñan alrededor de la olla o aparecen asomándose
  por los bordes del encuadre.
- **Actuación por palabra:** cada verbo del guion tiene su gesto exacto (rueda, tira, se agacha, sacude, agarra,
  señala).

---

## 4. Lugares y fondos

- **Mundos completos y creíbles**, no decorados sueltos:
  - campamento con tiendas, estandartes, antorchas y fogatas;
  - la tienda del capitán con alfombra estampada, biombo pintado y faroles;
  - la muralla de la ciudad;
  - la celda con literas, la galería de celdas, el control de rayos X y la sala de cámaras de seguridad;
  - la cámara acorazada con su puerta redonda dorada;
  - la autopista con muros antirruido, el barrio de casas blancas con césped, la piscina con luces de guirnalda y la
    oficina con rascacielos por la ventana.
- **Detalle de "chiste en el fondo"** que premia volver a ver el video: fotos enmarcadas del estafador en la pared
  de la aseguradora, el cartel "DAYS SINCE … NECK INJURY" que pasa de 2 a 0, el letrero MAIN ST BARBER, el número de
  celda 23-24 pintado en el suelo, el monitor "CAM 24 · CELL BLOCK C", la pala con la etiqueta "D.O.C. GROUNDS" y
  el patito de goma en la piscina.
- **Profundidad en capas:**
  - primer plano: un objeto cerca del lente, como una bomba, un farol o barrotes;
  - plano medio: los personajes;
  - fondo: montañas, ciudad o rascacielos, con niebla atmosférica.
  - El fondo lejano se desenfoca ligeramente.
- **Calidad:** texturas detalladas (madera, piedra, tela, asfalto con marcas), geometría con bordes biselados y
  sombras suaves de contacto.
- **Dos variantes de acabado:**
  - Samurái: casi realista, con iluminación global y niebla.
  - Preso y dashcam: estilizado, con colores planos saturados, contornos finos en los objetos (cel shading) y
    texturas pintadas.
  - En las dos, los personajes son siempre los mismos dibujos 2D.

---

## 5. Iluminación (medida y vista)

| Video | Luminancia mediana (rango) | p2 / p98 | Saturación | Temperatura R−B |
|---|---|---|---|---|
| Samurái | 0,30 (0,18-0,82) | 0,09 / 0,93 | 0,37 | +0,03 (noche azul con fuego cálido) |
| Preso | 0,46 (0,19-0,74) | 0,11 / 0,97 | 0,32 | +0,03 (alterna cálido y frío por escena) |
| Dashcam | 0,41 (0,23-0,67) | 0,02 / 0,96 | 0,39 | −0,05 (cielos azules, noche, lluvia) |

Esquemas de luz que se repiten:
1. **Noche de luna:** cielo azul marino con nubes, luna llena grande como foco, ambiente azul frío y **una fuente
   cálida local** (fogata, farol o antorcha) que crea un charco naranja en el suelo y tiñe a los personajes. Es el
   contraste más usado.
2. **Interior cálido:** luz ámbar de faroles, sombras marrones y alfombras rojas (tienda del capitán, puerta de la
   muralla).
3. **Interior frío con rayo de luz:** pared azul, ventana alta y un rayo de luz volumétrico que cae sobre la acción;
   de noche el rayo es azul luna (la celda del preso).
4. **Luz de agujero o tesoro:** brillo dorado que sale de abajo (el agujero lleno de dinero, la bomba abierta), con
   partículas y destellos.
5. **Mediodía soleado:** cielo azul saturado con nubes blancas, sombras duras y colores muy vivos (autopista,
   barrio).
6. **Atardecer violeta-rosa:** la luz rasante dora los coches y el cielo va del morado al naranja. Marca que pasa el
   tiempo.
7. **Noche suburbana:** azul profundo, guirnaldas de bombillas, faros encendidos y luz de piscina cian.
8. **Mañana de lluvia:** gris azulado, gotas, parabrisas mojado y contraste bajo. Es el tono del giro final.
9. **Paso del tiempo con la luz:** mientras la mecha arde, la escena pasa de noche (lum 0,19) a amanecer y día
   (0,54). La luz cambia de forma continua dentro de la misma toma.
10. **Fogonazo:** la explosión ocupa toda la pantalla con fuego naranja y blanco y se resuelve en un hongo sobre la
    muralla.

---

## 6. Efectos

- **Chispas** al golpear metal: un abanico de puntos amarillos y estelas que dura ~8-12 f.
- **Rayos eléctricos** blancos y azules en zigzag desde el objeto, con resplandor y grietas en el suelo; las grietas
  quedan marcadas en el terreno.
- **Explosión:** pantalla llena de fuego y luego un hongo con columna de humo.
- **Mecha encendida:** chispas pequeñas, humo fino y un punto de luz que se mueve por el carrete.
- **Objeto que se despieza:** la bomba se abre en mitades flotando con fragmentos girando a su alrededor.
- **Lluvia de dinero:** cientos de billetes que caen y llenan el encuadre, con pilas de fajos.
- **Humo y vapor:** humo de chimenea y de fogata, nubecita de choque y vapor saliendo de una taza de café.
- **Polvo y piedritas** al cavar y escombros al saltar fuera de un agujero.
- **Hojas cayendo** en el plano final de la calle y nubes de tierra al pisar.
- **Rayo de luz volumétrico**, resplandor de la luna, destello de lente leve en las luces fuertes y faros con halo.
- **Pegatinas de emoción 2D:** gotas de sudor, líneas de temblor, venas de enojo y signos de exclamación.
- **Pantallas dentro de la escena:** monitor de cámara de seguridad con REC y fecha, escáner de rayos X con el
  contenido de la caja y pantalla de la dashcam.
- **Desenfoque de movimiento** en los barridos rápidos y profundidad de campo suave.

---

## 7. Subtítulos

- **1 palabra por defecto, a veces 2-3** si son cortas ("the bomb", "he sneaks out", "into his bumper."). Cambio
  seco con cada palabra, sincronizado con el inicio de la palabra hablada.
- **Fuente:** sans muy gruesa y redondeada, parecida a Montserrat ExtraBold o Black ('a' de dos pisos, 'y' recta).
- **Color:** blanco puro. **Contorno negro** de ~5-6 px a 1080, más una sombra suave difusa. Sin caja ni animación de
  escala.
- **Mayúsculas:** solo la primera palabra de la frase y los nombres propios. Conserva la puntuación ("it.",
  "explode?", "neck,").
- **Tamaño:** altura de mayúscula de ~55 px (cuerpo de unos 76-80 px) a 1920 de alto.
- **Posición:** centrada en horizontal, con el centro a ~1200 px de 1920 (62 % de la altura), siempre en el mismo
  sitio. La acción y las caras se encuadran por encima.
- Los números se escriben con cifras ("10,000"): da más impacto que la palabra.

---

## 8. Guion y voz (medido)

| | Samurái | Preso | Dashcam |
|---|---|---|---|
| Palabras / duración | 213 / 58,5 s | 223 / 55,7 s | 238 / 61,6 s |
| Velocidad | 3,64 palabras/s | 4,01 palabras/s | 3,86 palabras/s |
| Primera palabra | 0,00 s | 0,00 s | 0,00 s |
| Pausas > 0,25 s (total) | 2,9 s | 1,4 s | 1,8 s |
| Pausa más larga | 0,48 s | 0,36 s | 0,32 s |

Estructura (los tres siguen la misma):
1. **Gancho en la primera frase:** alguien hace algo que suena absurdo, con un "pero" que lo vuelve un misterio
   (rueda una bomba que no explota; cava un túnel que no lleva a la libertad; frena en seco para que lo choquen).
2. **Contexto en 1-2 frases** con números concretos y en presente.
3. **Escalada con diálogo corto** ("Get out of my tent!", "Congrats.", "Sir, this is your fifth…").
4. **Pregunta de misterio** ("But why?", "So what's in there?").
5. **"You see,"** como bisagra hacia el mecanismo real.
6. **Giro irónico en la última frase.** El video termina en la última palabra: sin despedida y sin pedir
   suscripción.
- Una voz masculina, rápida, plana y con ritmo constante: el humor viene de la seriedad.

## 9. Sonido (medido)
- −14,1 LUFS integrados en los tres, LRA 1,6-2,4 LU y pico verdadero de −1,9 a −2,3 dBFS. La mezcla está muy
  comprimida y la voz siempre manda.
- Hay música de fondo y efectos debajo de la voz: golpes, chispas, explosión, lluvia y motor de coche.

---

## 10. Cómo aplicarlo a nuestro motor (`stickman-lowpoly/web/`)

| Qué | Dónde | Cambio |
|---|---|---|
| La cámara nunca quieta | `engine.js` `cam()` y los planes de toma | Empuje base de +0,1 %/f en todo plano, giro lento de ±0,5° con ruido suave, y ningún plano fijo (máximo 20 f quieto) |
| Movimientos largos | planes de toma | Movimientos de 40-85 f con suavizado simétrico (smootherstep), pico ≤ 40 px/f, encadenados con solape de ~10 f |
| Transiciones | `engine.js` `run()` | Añadir un fundido cruzado de 8 f entre dos escenas renderizadas, un destello o explosión (2 f hasta pantalla llena, 8 f arriba, 5 f de bajada) y el barrido de primer plano; corte seco solo en el primer fotograma de una frase |
| Grúa de revelación y dron | utilidades de cámara | Curvas de cámara con dos tramos (subir y alejarse, luego avanzar) |
| Personaje | `toon.js` | Reflejo especular fino en el borde de la cabeza, sombreado con el color ambiente, contorno uniforme de 10-12 px, accesorios más elaborados, cambio de expresión en 1-2 f por palabra clave, boca de 3-4 formas cada 2-4 f, parpadeo de 4 f cada 1-3 s y guiño |
| Pegatinas de emoción | `toon.js` | Gota de sudor, líneas de temblor, venas de enojo y ojos rojos |
| Luz | `look.js` | Preajustes: luna + fuego cálido, interior ámbar, rayo volumétrico, tesoro dorado desde abajo, mediodía, atardecer violeta, noche con guirnaldas, lluvia gris; y transición de luz dentro de una toma (paso del tiempo) |
| Efectos | `engine.js` / nuevo módulo | Chispas, rayos con grietas, hongo de explosión, lluvia de billetes, humo y vapor, polvo, hojas, despiece de objeto |
| Subtítulos | `look.js` `drawWord` | Fuente redondeada muy gruesa, blanco con contorno de 5-6 px y sombra suave, centro a y = 1200, 1-3 palabras, primera mayúscula y con puntuación |
| Planos especiales | planes de toma | POV de conductor o parabrisas, pantallas dentro de la escena y vista en corte para explicar el mecanismo |
| Sonido | `src/audio.py` | Mantener −14 LUFS y LRA ≈ 2; voz desde el fotograma 0 a ~3,8 palabras/s con pausas mínimas |

Decisión pendiente con el usuario: el canal **no usa low poly**. Sus mundos son 3D detallados (casi realistas o
estilizados con cel shading). Para parecerse mucho hay que seguir con el estilo "cartoon 3D" del motor, no con low
poly.
