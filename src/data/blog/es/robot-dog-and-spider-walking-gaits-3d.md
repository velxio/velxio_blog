---
author: Velxio
pubDatetime: 2026-12-31T12:00:00Z
title: "Un número equivocado y este robot araña pierde el equilibrio: cómo caminan los robots de cuatro patas"
translationKey: robot-dog-and-spider-walking-gaits-3d
featured: false
draft: false
tags:
  - robot
  - esp32
  - servo
  - simulación
  - arduino
ogImage: "/blog/blog-shots/projects/walking-robots-3d/hero.webp"
description: "Un robot araña con ocho servos y un robot perro con doce, ambos sobre un ESP32. Explicamos cómo mantienen el equilibrio mientras caminan, qué pasó cuando intentamos hacerlos caer y cómo repetirlo en una simulación 3D."
---

<video src="/blog/blog-shots/projects/walking-robots-3d/compare.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/compare-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="510" aria-label="Dos copias del mismo robot araña blanco caminan una al lado de la otra. La de la izquierda avanza con paso firme; la de la derecha, con un ángulo cambiado, se queda atrás, y el punto que marca su centro de masas se vuelve amarillo en el borde de sus patas" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Estas dos arañas ejecutan el mismo sketch, y solo un número es distinto. El ángulo de servo llamado `MID` es 114 en la de la izquierda y 130 en la de la derecha. Con eso basta para arruinar su forma de caminar: se balancea hacia atrás en cada paso, arrastra las patas y se queda rezagada. A los 17 segundos, la primera ha recorrido 41 cm y la otra 27.

Hicimos este clip después de una pequeña vergüenza. Nuestro plan para este artículo era coger un robot perro, cambiar un valor de su forma de caminar y grabarlo cayéndose. Lo intentamos con varios valores, y el perro se negó a caerse. La araña fue la que nos dio el vídeo. Más sobre esto abajo, porque la razón es interesante.

Ambos robots son proyectos de Velxio, una aplicación web que simula electrónica en el navegador. Cada uno tiene un ESP32 y sus servos en el circuito, y un **3D World** al lado donde el robot se mueve según los ángulos que escribe el sketch:

| Robot | Servos | Cómo piensa el sketch | Ábrelo |
|---|---|---|---|
| Araña | 8, dos en cada pata | En ángulos de servo, de una lista corta | [Abrir el robot araña](https://velxio.dev/example/esp32-quadruped-spider-3d?utm_source=blog&utm_campaign=walking-3d) |
| Perro | 12, tres en cada pata | En posiciones de las patas, con cinemática inversa | [Abrir el robot perro](https://velxio.dev/example/esp32-quadruped-dog-3d?utm_source=blog&utm_campaign=walking-3d) |

Puedes ejecutar ambos sin cuenta. Vienen de un viejo deseo nuestro, un lugar en el navegador donde puedas trabajar en el circuito de un robot y en su cuerpo al mismo tiempo. Velxio ya ejecutaba las placas, y los 3D Worlds añaden el cuerpo. Puede ser un robot que diseñes tú, como la araña, o uno que ya exista. La galería también tiene varios [robots que puedes comprar](https://velxio.dev/robot-simulator?utm_source=blog&utm_campaign=walking-3d), para que puedas escribir el código antes de que llegue la caja.

## Índice

## Ponlos a caminar

1. Abre uno de los robots de la tabla y pulsa **Run**, el triángulo verde de la barra de herramientas de arriba. La primera compilación para el ESP32 puede tardar un minuto o más.
2. En el panel de la parte superior derecha del World, activa **Balance**. Verás un punto para el centro de masas y líneas entre las patas que están en el suelo. Déjalo activado, ya que el resto del artículo trata sobre ese punto.
3. Arrastra **Take apart** para abrir el robot y ver qué servo mueve qué.

## Tres patas en el suelo

Empuja una silla hasta que se sostenga sobre tres patas. Se mantiene en pie mientras el peso esté en algún punto por encima de esas tres. Eso es todo lo que hay en la forma de caminar de estos robots, que se llama marcha lenta y se parece mucho a un gato acechando algo.

Si levantas una pata que está soportando el peso, el robot cae sobre ella. Así que la marcha va y viene entre dos movimientos:

- **Desplazar:** las cuatro patas permanecen en el suelo y el cuerpo se mueve por encima de tres de ellas.
- **Dar un paso:** la pata libre sube, avanza y baja, mientras el cuerpo espera.

Es lento, pero podrías detenerlo en cualquier momento y el robot seguiría en pie. Un perro que trota o corre no puede hacer eso.

## La araña y sus cinco ángulos

<video src="/blog/blog-shots/projects/walking-robots-3d/spider-code.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/spider-code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Una simulación vista de tres formas. A la izquierda, el sketch de la araña en el editor, detenido en los tres ángulos de cadera y en walk(), las seis líneas de un paso. Arriba a la derecha, el robot araña se arrastra por un suelo de baldosas, con una pata en el aire cada vez. Debajo, el circuito: un ESP32 y los ocho servos, girando al ritmo del robot" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Cada pata de la araña tiene dos servos. Uno balancea la pata sobre el suelo y el otro levanta la pata. Lo bueno es que el primer servo solo usa tres posiciones, y el segundo solo dos:

```cpp
const int DIAG = 90, MID = 114, SIDE = 135;
const int DOWN = 111, UP = 136;
```

Y con esos cinco números puedes escribir toda la marcha en seis líneas:

```cpp
void walk() {
  stepLeg(RL, SIDE);
  stepLeg(FL, DIAG);
  push(MID, SIDE, MID, DIAG);
  stepLeg(RR, SIDE);
  stepLeg(FR, DIAG);
  push(SIDE, MID, DIAG, MID);
}
```

`FL`, `FR`, `RL` y `RR` son las patas delantera izquierda, delantera derecha, trasera izquierda y trasera derecha. `stepLeg()` levanta una pata, balancea la pata y la vuelve a bajar. `push()` mueve las cuatro caderas a la vez con todas las patas en el suelo, y es entonces cuando la araña avanza de verdad, unos 4 cm por ciclo.

Entre ciclos mira hacia delante con un HC-SR04. Si hay algo a 20 cm o menos, gira a la izquierda: las patas derechas caminan hacia delante y las izquierdas hacia atrás.

Esta es una buena forma de escribir tu primera marcha, porque puedes leerla y ajustarla a mano. El precio es que las patas se mueven en arcos alrededor de las caderas, así que siempre rozan un poco el suelo.

## El perro piensa en sus patas

<video src="/blog/blog-shots/projects/walking-robots-3d/dog-code.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/dog-code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Una simulación vista de tres formas. A la izquierda, el sketch del perro en el editor, detenido en la cinemática inversa de una pata y en SWAY, la inclinación del cuerpo. Arriba a la derecha, el 3D World: un robot perro blanco y naranja levanta una pata cada vez y se inclina sobre las otras tres. Debajo, el circuito: un ESP32 y los doce servos de sus patas" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

El perro tiene tres servos por pata, doce en total. Elegir doce ángulos a mano para cada momento de la marcha llevaría una eternidad. Su sketch lo hace al revés: decide dónde tiene que estar cada pata, y luego calcula los ángulos que la colocan ahí. Eso se llama cinemática inversa, y suena peor de lo que es.

El muslo y la parte inferior de la pata miden 50 mm cada uno. Dibuja una línea desde la cadera hasta la pata y tienes un triángulo con tres lados conocidos. La ley de los cosenos te da el ángulo de la rodilla, y luego giras el muslo hasta que la pata apunte a la pata:

```cpp
float c = (px * px + h * h - THIGH_LEN * THIGH_LEN - SHANK_LEN * SHANK_LEN) / (2 * THIGH_LEN * SHANK_LEN);
c = constrain(c, -1.0f, 1.0f);
float knee = -acosf(c);
float thigh = atan2f(-px, h) - atan2f(SHANK_LEN * sinf(knee), THIGH_LEN + SHANK_LEN * cosf(knee));
```

`px` es lo lejos que está la pata por delante de la cadera y `h` es lo lejos que está por debajo. No quites el `constrain()`. Si pides un punto que la pata no puede alcanzar, `acosf()` recibe un número mayor que 1 y devuelve algo que no es un número, y un servo no sabe qué hacer con eso.

Una vez que esa parte funciona, la marcha se escribe en milímetros:

| Constante | Valor | Significado |
|---|---|---|
| `ADVANCE` | 25 mm | Lo lejos que avanza el cuerpo en cada inclinación |
| `SWAY` | 13 mm | Lo lejos que se inclina hacia un lado primero |
| `LIFT` | 15 mm | Lo alto que sube una pata |
| `HALF_MS` | 800 ms | Una inclinación y los pasos de las dos patas de un lado |

Con estos valores el perro camina a unos 3 cm por segundo. Recorre un cuadrado de 45 cm y gira sobre sí mismo en cada esquina. El giro es la misma marcha, con las patas colocadas en un círculo alrededor del cuerpo.

## El perro que no se caía

Volvamos a nuestro experimento fallido. `SWAY` es cuánto se inclina el perro hacia un lado antes de levantar una pata, y son 13 mm. Esperábamos que se cayera con 3, así que probamos con 3, luego con 0 y después con un número negativo, que lo hace inclinarse hacia el lado equivocado. Siguió caminando.

Lo que cambió fue el margen, la distancia entre el centro de masas y el borde del triángulo. En su punto más ajustado, pasó de 16 mm a 10, luego a 8 y después a 5. El perro mantiene las patas muy separadas, y eso bastó para salvarlo en una simulación con servos perfectos y un suelo plano. En tu mesa, con servos que ceden un poco, esos milímetros son los que echarás de menos.

A la araña le sobra menos. Puedes repetir lo que hicimos en el primer vídeo: ábrela, cambia `MID` de 114 a 130, activa **Balance** y pulsa **Run**. Con 130, las caderas no empujan el cuerpo lo suficiente antes de que se levante la siguiente pata. El punto se pone amarillo cuando llega al borde del triángulo, el robot se balancea hacia atrás sobre esa pata y las demás se deslizan por el suelo unas tres veces más que en la marcha buena.

Lo que sacamos de esto es que hay que vigilar el cuerpo. El programa se ejecuta sin errores en todos estos casos, y el monitor serie parece estar bien.

## Saluda primero

Luego quisimos que la araña fuera un poco más educada, así que se lo pedimos al asistente de Velxio. Es un agente de IA que lee el sketch de tu proyecto abierto, lo modifica y lo ejecuta:

```text
Make the spider say hello before it starts to walk: lift the front right leg,
wave it from side to side three times, put it down and then walk as before.
```

![Velxio después de la petición: la araña caminando en el 3D World con su triángulo de equilibrio dibujado, el circuito con sus servos y el asistente con las dos líneas que debería imprimir la placa real](/blog/blog-shots/projects/walking-robots-3d/assistant.webp)

Estuvo hecho en minuto y medio. La araña levanta la pata delantera derecha, saluda tres veces y empieza a caminar. También le habíamos pedido que enseñara al perro a sentarse, que es mucho más difícil, y lo detuvimos a los nueve minutos mientras seguía trabajando en la postura. Si tienes en mente un cambio grande, pídelo en pasos pequeños.

También puede construir el 3D World para un robot propio, partiendo de tu circuito, lo que viene muy bien para un proyecto de colegio o universidad cuando solo hay un robot real para toda la clase.

Lo encontrarás en el panel del asistente del editor. Elige **Auto** en el cuadro de mensaje y describe el movimiento. **Auto** viene con el plan Maker y superiores. Con una cuenta gratuita puedes usar **Ask** para que te expliquen el código y **Plan** para obtener los pasos. Con el plan Pro, también puedes [conectar Claude o Codex](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects) a tu proyecto.

## Si construyes uno

- Alimenta los servos por separado. Ambos circuitos usan dos celdas de ion-litio y un convertidor de 5 V. Para los doce servos del perro, consigue un convertidor que pueda dar 5 A o más y pon 1000 µF en su salida.
- Mide tus propias patas. `THIGH_LEN`, `SHANK_LEN`, `HIP_X` y `LEG_OUT` tienen que coincidir con tu robot, o los pies acabarán en otro sitio.
- Sujeta el robot en el aire la primera vez que lo enciendas. Los servos de las patas izquierdas y derechas van montados como imágenes especulares, y si un signo de la tabla `SIGN` está mal, querrás descubrirlo antes de que empuje contra la mesa.
- Empieza más despacio que en la simulación. Los servos reales llegan tarde, se calientan y ceden bajo carga.

Si doce servos te parecen demasiados para un primer robot, [Otto camina con cuatro](/blog/posts/otto-biped-robot-3d/).

El perro está basado en el Quadruped Robot 9G de lethic, publicado en Hackster.io bajo la licencia Apache 2.0. El cuerpo de la araña, las dos marchas y los dos sketches los hicimos nosotros para estos ejemplos.
