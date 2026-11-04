---
author: Velxio
pubDatetime: 2026-11-04T02:30:00Z
title: "Cinco juegos portátiles para el ESP32 y el XIAO ESP32-S3, jugables en tu navegador"
translationKey: esp32-handheld-games
featured: true
draft: false
tags:
  - esp32
  - esp32-s3
  - xiao
  - seeed-studio
  - ili9341
  - juego
  - portátil
  - raycasting
  - pathfinding
ogImage: "/blog/blog-shots/projects/esp32-handheld-games/card-wide.webp"
description: "Un shooter en primera persona, un combate aéreo, un RPG, un plataformas y un tower defense, cada uno un único sketch de Arduino para un ESP32 o un Seeed XIAO ESP32-S3 con una pantalla ILI9341, un D-pad y dos botones. Cómo se juega a cada uno, cómo se dibuja y cómo funciona su lógica, los fotogramas por segundo que medimos, y cómo ejecutar todos ellos en Velxio sin ningún hardware."
---

<video src="/blog/blog-shots/projects/esp32-handheld-games/five-games.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/five-games-poster.webp" autoplay loop muted playsinline preload="metadata" width="1288" height="968" aria-label="Cuatro juegos ejecutándose a la vez, grabados desde las pantallas simuladas: Sky Duel con biplanos sobre las colinas, XIAO Quest en el pueblo, Gear Hop con el robot saltando sobre ladrillos, y Circuit Defense con bichos siguiendo una pista de cobre alrededor de un muro de componentes" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

Una pantalla ILI9341 de 2,4 pulgadas, un D-pad formado por cuatro pulsadores y dos botones más para A y B: eso es una consola portátil, y un ESP32 es más que suficiente para moverla. Hemos creado cinco juegos para ese formato y los hemos puesto en la galería de ejemplos de Velxio. Cada uno es un único sketch de Arduino, y cada uno se ejecuta en tu navegador: pulsa Run y juega, sin placa, sin pantalla, sin soldaduras.

| Juego | Placa | Tipo de juego | Fotogramas por segundo en Velxio |
|---|---|---|---|
| [ESP32 Doom](https://velxio.dev/example/esp32-doom?utm_source=blog&utm_campaign=handheld-games) | ESP32 DevKit | shooter en primera persona | unos 18 FPS |
| [Sky Duel](https://velxio.dev/example/xiao-sky-duel?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | combate aéreo de vista lateral | unos 29 FPS |
| [XIAO Quest](https://velxio.dev/example/xiao-quest-rpg?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | RPG de vista cenital | unos 32 FPS |
| [Gear Hop](https://velxio.dev/example/xiao-gear-hop?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | plataformas de desplazamiento lateral | unos 27 FPS |
| [Circuit Defense](https://velxio.dev/example/xiao-circuit-defense?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | tower defense | unos 31 FPS |

El primero, Doom, llegó antes y funciona en el ESP32 clásico. Los otros cuatro funcionan en el [Seeed Studio XIAO ESP32-S3](https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/), la placa del tamaño de un pulgar de nuestro socio Seeed, y comparten un pequeño motor. Este artículo explica cómo se juega a cada uno y cómo funciona por dentro.

## Cómo jugarlos en Velxio

1. Abre cualquier juego de la tabla de arriba. El sketch, las librerías y el circuito se cargan juntos.
2. Pulsa **Run**. Velxio compila el sketch y lo arranca. La primera compilación de un sketch tarda hasta un minuto; después se sirve desde la caché de compilación.
3. Todos los juegos empiezan con una demo en modo attract que se juega sola. Pulsa cualquier tecla o botón para tomar el control.
4. Juega con el teclado: las **teclas de flecha** son el D-pad, **Z** es A y **X** es B. Cada botón del lienzo muestra su tecla en una pequeña tecla dibujada. También puedes hacer clic en los botones con el ratón, y mantener uno pulsado para que siga presionado.
5. Abre el monitor **Serial** para ver el registro del juego: una línea `STAT` con los fotogramas por segundo, y una línea `EVT` por cada baja, nivel, objeto recogido y muerte.

Cualquier pulsador de Velxio se puede controlar desde el teclado, no solo estos. Haz clic derecho en un botón y usa la tarjeta **Keyboard control**: haz clic en ella, pulsa una tecla, y a partir de entonces mantener esa tecla pulsada presionará el botón mientras la simulación esté en marcha.

El simulador ejecuta el propio firmware, compilado para el chip real: Velxio emula el ESP32 y el ESP32-S3 instrucción a instrucción, en tu navegador, y dibuja lo que el sketch envía al ILI9341.

## La consola portátil

![La consola portátil XIAO ESP32-S3 en Velxio: cuatro botones negros formando un D-pad a la izquierda, el XIAO en el centro, la pantalla ILI9341 a la derecha mostrando Gear Hop, y un botón B azul y un botón A rojo debajo de la pantalla](/blog/blog-shots/projects/esp32-handheld-games/xiao-circuit.webp)

El XIAO solo tiene 11 pines GPIO, y una pantalla y seis botones necesitan doce. El truco es que la pantalla no necesita dos de sus líneas habituales: nunca se lee nada de ella, así que MISO queda sin conectar, y su pin de reset va atado a 3,3 V para que se reinicie con la placa. Eso deja exactamente los suficientes.

| Pin del XIAO | Va a | | Pin del XIAO | Va a |
|---|---|---|---|---|
| D8 | SCK de la pantalla | | D0 | D-pad ARRIBA |
| D10 | MOSI de la pantalla | | D1 | D-pad ABAJO |
| D7 | CS de la pantalla | | D2 | D-pad IZQUIERDA |
| D9 | D/C de la pantalla | | D3 | D-pad DERECHA |
| 3V3 | VCC, LED y RST de la pantalla | | D4 | A |
| GND | GND de la pantalla, todos los botones | | D5 | B |

Cada botón conecta su pin a masa. El sketch activa las resistencias pull-up internas del chip con `pinMode(pin, INPUT_PULLUP)`, así que un pin lee HIGH cuando el botón está suelto y LOW cuando está pulsado. No hacen falta resistencias, ni en el lienzo ni en una protoboard real. Doom usa la misma idea en el ESP32 DevKit más grande, con sus propios pines (se listan en su sección más abajo).

## Por qué el XIAO ESP32-S3

Los cuatro juegos del XIAO dibujan la imagen completa en memoria primero y luego la envían a la pantalla de una vez. Una imagen de 320 x 240 a dos bytes por píxel son 153.600 bytes, y tiene que caber en un bloque continuo de RAM.

Ahí es donde difieren los dos chips. Imprimimos el bloque libre más grande desde un sketch en cada uno: **110.592 bytes en el ESP32 clásico** y **278.528 bytes en el ESP32-S3**. El S3 puede contener el fotograma completo con espacio de sobra; el ESP32 clásico no, y por eso Doom dibuja su imagen columna a columna (más sobre esto abajo).

El S3 también es el más rápido de los dos en el simulador. Con el mismo benchmark de frame buffer en ambas placas, el motor en el navegador de Velxio ejecutó el ESP32 a entre 81 y 90 millones de instrucciones por segundo y el ESP32-S3 a entre 96 y 106 millones, y el S3 alcanzó 33 fotogramas completos por segundo frente a los 31 del ESP32.

## Un motor para cuatro juegos

Los cuatro sketches del XIAO empiezan con las mismas 200 líneas: el motor. Es el dueño del frame buffer, de los botones, de un puñado de funciones de dibujo y del bucle de fotogramas.

![Un fotograma del motor compartido: leer los seis botones, actualizar el juego, dibujar en el frame buffer de 150 KB en RAM, enviarlo a la pantalla en una sola ráfaga SPI de 153.600 bytes, informar de las estadísticas y empezar el siguiente fotograma](/blog/blog-shots/projects/esp32-handheld-games/engine-loop.webp)

Dibujar en RAM significa que el orden no importa. Un juego puede pintar el cielo, luego las colinas, luego los aviones, luego las explosiones encima, y la pantalla solo ve la imagen terminada, así que nada parpadea. Enviarla son tres llamadas a la librería Adafruit ILI9341:

```cpp
static void present() {
  tft.startWrite();
  tft.setAddrWindow(0, 0, SCR_W, SCR_H);  // the whole 320 x 240 screen
  tft.writePixels(fb, SCR_W * SCR_H);     // 153,600 bytes in one burst
  tft.endWrite();
}
```

A 40 MHz, esos 153.600 bytes tardan unos 31 ms en los cables SPI, así que solo la transferencia ya fija el techo cerca de los 30 fotogramas por segundo. El resto del fotograma, la lógica del juego y el dibujo, tiene que caber en lo que queda, y por eso las funciones de dibujo son sencillas: rectángulos rellenos, líneas, círculos, texto con la fuente de 5 x 7 que viene con Adafruit GFX, y sprites.

Los sprites se escriben como texto, un carácter por píxel, con `.` para los píxeles transparentes y una paleta de 128 entradas para el resto. Este es el robot de Gear Hop:

```cpp
"........a.......",
"....mmmmmmmm....",
"...mMMMMMMMMm...",
"...mMllMMllMm...",   // l = the eyes, light cyan
"...mMllMMllMm...",
"...mMMMMMMMMm...",
"....mmmrrmmm....",   // r = the red mouth
```

Nada en estos juegos viene de un archivo de imagen. Las teselas del mapa, las texturas y los efectos los dibuja el código en RAM cuando arranca la placa, así que cada sketch es texto plano que puedes leer y cambiar en el editor.

## Sky Duel: un combate aéreo con modelo de vuelo

<video src="/blog/blog-shots/projects/esp32-handheld-games/sky-duel.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/sky-duel-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="Sky Duel grabado desde la pantalla simulada: el biplano azul persiguiendo aviones rojos sobre las colinas, balas, explosiones y el contador de oleadas subiendo" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

Pilotas un biplano sobre un mundo de cuatro pantallas de ancho que se repite: si sales por el borde derecho, vuelves a aparecer por el izquierdo. Un escuadrón rojo te persigue, cañones antiaéreos y camiones esperan en el suelo, y cada oleada trae un avión enemigo más.

**Cómo se juega.** Apunta el D-pad hacia donde quieras volar, diagonales incluidas; el avión gira hacia esa dirección. Mantén **A** para las ametralladoras y pulsa **B** para soltar una bomba (seis por oleada). Las bombas son la única forma de destruir los objetivos terrestres. El radar de la parte superior muestra el mundo entero, para que puedas encontrar los aviones que están fuera de pantalla.

**Cómo funciona.** El avión no se mueve a una velocidad fija. En cada fotograma el sketch ejecuta un pequeño modelo de vuelo:

![El modelo de vuelo de Sky Duel, una vez por fotograma: girar hacia el D-pad a 3,2 radianes por segundo, cambiar la velocidad según el ángulo de ascenso, entrar en pérdida por debajo de 50 píxeles por segundo para que la nariz caiga, avanzar según el rumbo con el mundo repitiéndose cada 1280 píxeles, y ser derribado al tocar el suelo](/blog/blog-shots/projects/esp32-handheld-games/flight-model.webp)

La velocidad tiende hacia un valor de crucero, pero ascender cuesta velocidad y picar la gana, en proporción al ángulo. Si tiras hacia arriba demasiado tiempo, el avión cae por debajo de la velocidad de pérdida: la nariz cae hacia el suelo por sí sola y tienes que picar para volver a volar. Los pilotos enemigos vuelan con el mismo modelo, con la misma pérdida, y eso es lo que lo convierte en un combate aéreo y no en un tiro al blanco.

El avión es un único sprite de 16 x 16 orientado a la derecha. Al arrancar, el sketch lo rota en 32 rumbos y los guarda todos, reflejando los que apuntan a la izquierda para que el avión no vuele boca abajo. Dibujar un avión es entonces una consulta a una tabla, escalada al doble en pantalla. Los enemigos giran hacia un punto justo delante de ti, disparan cuando estás frente a sus cañones y se alejan tras un paso cercano para no embestirte.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-sky-duel"
          title="Simulación en vivo: Sky Duel en un XIAO ESP32-S3" loading="lazy" allowfullscreen></iframe>
</div>

## XIAO Quest: un pequeño RPG

<video src="/blog/blog-shots/projects/esp32-handheld-games/xiao-quest.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/xiao-quest-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="XIAO Quest grabado desde la pantalla simulada: el anciano entregando la llave en la aldea, el paseo hacia el bosque y combates por turnos contra un slime y un lobo" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

Un héroe, una aldea, un bosque y una cueva. El anciano junto a la fuente te cuenta que el Rey de las Sombras se llevó el cristal de la aldea a la vieja cueva y te da la llave de la puerta que bloquea el camino. En el bosque y en la cueva, los monstruos atacan y luchas contra ellos por turnos.

**Cómo se juega.** Camina con el D-pad. **A** habla con la gente, lee carteles, abre cofres y confirma; **B** muestra tus estadísticas y objetos. La fuente te cura, el mercader vende pociones por 10 de oro y tres cofres contienen dos pociones, una espada de hierro y un anillo de plata. En un combate, elige con el D-pad y confirma con **A**: atacar, lanzar fuego (3 PM, daño doble, ignora la defensa), beber una poción o huir.

**Cómo funciona.** El juego es una pequeña máquina de estados. Cada estado tiene su propio manejo de la entrada y su propio dibujado, y estos son los eventos que lo hacen pasar de uno a otro:

![Los estados de XIAO Quest: la demo inicia el juego con cualquier botón; caminar lleva al diálogo con A cerca de alguien y vuelve en la última página; un paso en el bosque o en la cueva tiene una probabilidad de uno entre nueve de encuentro, que se convierte en combate tras 0,6 segundos; un combate ganado o del que se huye vuelve a caminar, uno perdido va a la pantalla de derrota y de vuelta a la aldea; hablar con el Rey de las Sombras inicia el combate contra el jefe, y vencerlo lleva al final](/blog/blog-shots/projects/esp32-handheld-games/rpg-states.webp)

Los tres mapas son de 20 x 14 tiles de 16 píxeles, escritos en el sketch como cadenas, un carácter por tile: `#` es un árbol, `~` agua, `=` un camino, `K` la puerta cerrada. El héroe se mueve de tile en tile y se desliza entre tiles durante 0,16 segundos, así que el movimiento se siente fluido pero las colisiones siguen siendo simples: un paso está permitido o no lo está.

Los combates usan pequeñas fórmulas con números enteros. Un ataque hace tu ataque más una tirada de 0 a 3, menos la defensa del enemigo. La experiencia da niveles, y cada nivel suma salud, magia, ataque y defensa. La cueva está oscura: tras dibujar el mapa, el sketch atenúa a la mitad el brillo de cada píxel que esté entre 50 y 70 píxeles del héroe y a un cuarto todo lo que esté más lejos, así que llevas una linterna. Medir la distancia de cada píxel hacía bajar los fotogramas por segundo de unos 27 a 16. Calculándolo una vez por fila en su lugar, como un tramo iluminado, un tramo tenue y un resto oscuro, vuelve a unos 22.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-quest-rpg"
          title="Simulación en vivo: XIAO Quest en un XIAO ESP32-S3" loading="lazy" allowfullscreen></iframe>
</div>

## Gear Hop: un plataformas

<video src="/blog/blog-shots/projects/esp32-handheld-games/gear-hop.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/gear-hop-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="Gear Hop grabado desde la pantalla simulada: el robot corriendo y saltando sobre escaleras de ladrillo, recogiendo engranajes y pisoteando escarabajos" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

Un pequeño robot recorre dos niveles recogiendo engranajes. Los escarabajos caminan por el suelo, los drones flotan en el aire, los pinchos bordean algunos suelos y los huecos más anchos solo se pueden cruzar en plataformas móviles. Llega a la bandera al final de cada nivel.

**Cómo se juega.** Camina con IZQUIERDA y DERECHA, mantén **B** para correr y pulsa **A** para saltar. Mantén A más tiempo para un salto más alto. Cae sobre un enemigo para pisarlo, y salta hacia un bloque **?** desde abajo para sacar un engranaje. Tienes tres corazones; los pinchos y los enemigos quitan uno, y caer a un pozo también.

**Cómo funciona.** Los niveles son de 128 x 14 tiles, generados por un pequeño script y pegados en el sketch como cadenas. El robot es una caja de 10 x 14 píxeles, y en cada fotograma se mueve en dos pasos: primero en horizontal, empujado hacia fuera de cualquier pared en la que acabe dentro; luego en vertical, aterrizando en el suelo, en una tabla de un solo sentido o en una plataforma móvil, o golpeándose la cabeza con un bloque. Hacer los dos ejes por separado es lo que evita que el robot se quede pegado a las paredes o se cuele por las esquinas.

Tres pequeñas reglas hacen que el salto se sienta bien. Un salto pulsado hasta 0,12 segundos antes de aterrizar se ejecuta igualmente cuando el robot toca el suelo (un buffer de salto). Un salto pulsado hasta 0,08 segundos después de salir de una cornisa también cuenta (tiempo coyote). Y soltar A antes de tiempo recorta la velocidad ascendente, que es como mantener el botón da un salto más alto. Dos capas de colinas se desplazan a un quinto y a menos de la mitad de la velocidad de la cámara, lo que da profundidad a la escena.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-gear-hop"
          title="Simulación en vivo: Gear Hop en un XIAO ESP32-S3" loading="lazy" allowfullscreen></iframe>
</div>

## Circuit Defense: defensa de torres en una placa de circuito

<video src="/blog/blog-shots/projects/esp32-handheld-games/circuit-defense.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/circuit-defense-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="Circuit Defense grabado desde la pantalla simulada: piezas colocadas en línea a través de la placa y la pista de cobre, y los bichos, junto con ella, redirigiéndose a su alrededor" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

Los bichos se arrastran por una placa de circuito hacia el chip. Construyes piezas electrónicas en la placa para detenerlos: un **LED** dispara un láser rápido contra un bicho, un **condensador** se descarga sobre todos los bichos que lo rodean y una **bobina** ralentiza a los bichos. Cada bicho que llega al chip le cuesta un punto de salud, y las oleadas no dejan de hacerse más fuertes.

**Cómo se juega.** Mueve el cursor con el D-pad. **B** elige la pieza, **A** la construye, y A sobre una pieza que ya has construido la mejora, hasta el nivel 3. Los bichos destruidos pagan monedas, y cada oleada superada paga una bonificación. El círculo alrededor del cursor muestra el alcance de la pieza que estás a punto de construir.

**Cómo funciona.** Los bichos no siguen un recorrido fijo. Caminan por la placa abierta, y puedes guiarlos con lo que construyes: la pista de cobre de la placa es siempre la ruta que tomarán. Detrás hay una búsqueda en anchura, que se ejecuta de nuevo después de cada construcción:

![El campo de distancias que siguen los bichos: cada celda guarda su número de pasos hasta el chip, calculado alrededor de un muro de torres, y la ruta más corta desde la entrada rodea el muro y baja hasta el chip](/blog/blog-shots/projects/esp32-handheld-games/bfs-field.webp)

La búsqueda empieza en las celdas contiguas al chip, las numera con 0 y se propaga hacia fuera: cada vecino libre de una celda numerada recibe ese número más uno. Cuando termina, cada celda guarda su distancia al chip, incluidos los muros de torres. Un bicho que está en una celda simplemente se mueve a cualquier vecino con un número menor. No hay planificación de ruta por bicho: una sola búsqueda, 260 celdas, sirve para todos ellos.

Esos mismos números hacen fácil aplicar la única regla del juego: puedes alargar el camino, pero nunca cerrarlo. Cuando construyes, el sketch coloca la pieza, ejecuta la búsqueda de nuevo y mira la celda de entrada. Si ya no tiene número, los bichos no podrían pasar: la pieza se retira y el juego muestra THAT BLOCKS THE PATH.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-circuit-defense"
          title="Simulación en vivo: Circuit Defense en un XIAO ESP32-S3" loading="lazy" allowfullscreen></iframe>
</div>

## ESP32 Doom: un shooter en primera persona

<video src="/blog/blog-shots/projects/esp32-doom/gameplay.mp4" poster="/blog/blog-shots/projects/esp32-doom/gameplay-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="Partida de Doom grabada desde la pantalla simulada: un robot acercándose y cayendo ante el bláster, babas escupiendo ácido verde, la pantalla parpadeando en rojo cuando el jugador recibe un impacto y una recogida de munición" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

El más antiguo de los cinco se ejecuta en el clásico ESP32 DevKit. Recorres un laberinto de paredes texturizadas, disparas a robots que te persiguen y a babas que escupen ácido, abres puertas, recoges botiquines y munición, y superas oleada tras oleada.

**Cómo se juega.** El D-pad camina y gira, **A** dispara (mantenlo pulsado para disparo automático), **B** abre la puerta que tienes delante, y B mantenido con IZQUIERDA o DERECHA hace strafe. Los pines son distintos de los de los juegos del XIAO: ARRIBA en GPIO 32, ABAJO 33, IZQUIERDA 25, DERECHA 15, A en 22, B en 21, y la pantalla en el bus VSPI del ESP32 (SCK 18, MOSI 23, MISO 19, CS 5, D/C 2, RST 4).

**Cómo funciona.** Doom es un raycaster, la técnica de Wolfenstein 3D (1992): para cada columna de la pantalla lanza un rayo desde el jugador hacia un mapa de rejilla de 20 x 20 y lo detiene en la primera pared. La distancia determina la altura con la que se dibuja la franja de pared. Como el ESP32 clásico no tiene espacio para un fotograma completo, el sketch construye una columna cada vez en un búfer de 200 píxeles, con el suelo, el techo, la pared, los enemigos, el arma y los efectos ya compuestos, y la envía en una sola ráfaga:

![Los pasos para una columna de Doom: lanzar el rayo, rellenar el techo y el suelo, dibujar la franja de pared, añadir los sprites, añadir la mira y el arma, aplicar tintes y texto, y luego enviar la columna por SPI. 320 columnas hacen 128.000 bytes por fotograma](/blog/blog-shots/projects/esp32-doom/frame-pipeline.svg)

Los robots caminan directamente hacia ti y te arañan 5 de salud por segundo; las babas mantienen la distancia y escupen ácido que cuesta 7. Un disparo alcanza al enemigo más cercano bajo la mira, siempre que no haya una pared más cerca. Cada enemigo eliminado trae la siguiente oleada con dos más, un poco más rápidos y un poco más duros.

![El mapa de Doom: una rejilla de 20 x 20 con una sala de ladrillo rojo y una sala tecnológica arriba, una sala abierta en el centro y una zona de paredes de bronce abajo detrás de dos puertas, con puntos de aparición de enemigos numerados, botiquines y cajas de munición](/blog/blog-shots/projects/esp32-doom/map.svg)

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/esp32-doom"
          title="Simulación en vivo: ESP32 Doom en una pantalla ILI9341" loading="lazy" allowfullscreen></iframe>
</div>

## Fotogramas por segundo

Medimos cada juego en velxio.dev en un navegador Chrome sin interfaz en nuestro servidor, jugando aproximadamente un minuto a cada uno.

| Juego | Reportado por el sketch (mediana, rango) | Fotogramas por segundo de tiempo real |
|---|---|---|
| ESP32 Doom | 17,6 (13 a 24) | 16,1 |
| Sky Duel | 28,9 (23 a 38) | 27,2 |
| XIAO Quest | 32,2 (21 a 39) | 30,8 |
| Gear Hop | 27,0 (21 a 35) | 23,4 |
| Circuit Defense | 31,3 (23 a 40) | 29,4 |

Dos números por juego. El primero es lo que el propio juego reporta en el monitor serie, a partir del `millis()` del chip: la tasa de fotogramas de la placa simulada. El segundo es cuántos fotogramas mostró realmente el navegador por segundo de tiempo real. Difieren cuando el ordenador que ejecuta la simulación no puede mantener el chip simulado a plena velocidad; el tiempo simulado entonces avanza un poco más despacio que el reloj de pared. Tus propios números dependen de tu ordenador.

Los juegos del XIAO se ejecutan a casi el doble de la tasa de fotogramas de Doom. Parte de ello es el trabajo: un raycaster lanza 320 rayos y calcula el suelo y el techo píxel a píxel. Parte es la transferencia: una sola ráfaga por fotograma en lugar de 320 pequeñas, cada una con su propia ventana de direcciones.

## Hazlos tuyos

Cada juego es un sketch, y el código está organizado en bloques: el motor, el arte, el estado del juego, la actualización y el dibujo. Algunos cambios que llevan un minuto:

- **Sky Duel:** cambia la velocidad de crucero (125) o la velocidad de pérdida (50) en `fly()` y siente cómo cambia el avión.
- **XIAO Quest:** los mapas son las cadenas de `MAP_V`, `MAP_F` y `MAP_C`; los números de los monstruos están en la tabla `FOES`.
- **Gear Hop:** la fuerza del salto es `-335` en `movePlayer()`, la gravedad es `950`; prueba la luna.
- **Circuit Defense:** añade una cuarta pieza a `TW_NAME`, `TW_COST` y `updateTowers()`.
- **Doom:** `MAP_SRC` son 20 cadenas de 20 dígitos; cada dígito es una textura de pared, y un 9 es una puerta.

Pulsa Run después de una edición y Velxio compila el sketch modificado, así que puedes cambiar un número y ver el resultado unos segundos después. Cuando funcione como te gusta, el mismo sketch se ejecuta en un XIAO ESP32-S3 real con una ILI9341 y seis botones cableados como se indica arriba.

[Abrir la galería de ejemplos](https://velxio.dev/examples?utm_source=blog&utm_campaign=handheld-games)
