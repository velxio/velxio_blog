---
author: Velxio
pubDatetime: 2026-12-07T21:00:00Z
title: "Un seguidor de línea y un resolutor de laberintos, ejecutando su firmware real en un Mundo 3D"
translationKey: line-follower-and-maze-robots-3d-world
featured: true
draft: false
tags:
  - robot
  - esp32-s3
  - dfrobot
  - sensores
  - simulación
  - arduino
ogImage: "/blog/blog-shots/projects/robots-3d-world/card-wide.webp"
description: "Este artículo recorre dos robots sobre una DFRobot Romeo ESP32-S3 que se ejecutan en el Mundo 3D de Velxio: un seguidor de línea de cuatro ruedas que se detiene ante los obstáculos, y un robot de dos ruedas que encuentra el centro de un laberinto mediante la regla de la mano izquierda. Cómo se conectan el circuito y la escena 3D, cómo percibe y decide cada robot, el código que hay detrás, y cómo ejecutar ambos en el navegador."
---

<video src="/blog/blog-shots/projects/robots-3d-world/line-stack.mp4" poster="/blog/blog-shots/projects/robots-3d-world/line-stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="Una simulación vista dos veces. Arriba, el Mundo 3D: un robot de cuatro ruedas sigue un bucle de cinta negra, aparece una caja naranja en la recta lejana y el robot se detiene frente a ella, luego continúa cuando la caja desaparece. Abajo, el mismo momento en el circuito: la placa Romeo ESP32-S3 con sus cuatro motores con reductor, cuyas lecturas de rpm caen a cero mientras el robot espera, y el monitor serie, donde el firmware imprime sus sensores de línea y una distancia que baja a 9 cm" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

El vídeo de arriba es una simulación, vista desde dos lados. Abajo hay un circuito en el editor de Velxio: una placa DFRobot Romeo ESP32-S3, cuatro motores con reductor, tres rastreadores de línea y un sensor ultrasónico, con el monitor serie al lado. Arriba está el **Mundo 3D** de ese circuito: el robot que formaría, sobre una alfombra con un bucle de cinta. Pulsa **Run** y el firmware del ESP32-S3 emulado acciona los motores en el lienzo, los motores accionan las ruedas en el Mundo, y el Mundo comunica a los sensores del lienzo lo que ven. Cuando aparece una caja frente al robot, el sensor ultrasónico la detecta, el firmware detiene los motores, y el monitor serie muestra la distancia cayendo a 9 cm.

El firmware es un sketch de Arduino normal para la placa real. Nada en él sabe que el robot está simulado. Este artículo examina dos robots que funcionan así, ambos en la galería de ejemplos de Velxio:

| Robot | Qué hace | Componentes | Abrirlo |
|---|---|---|---|
| Seguidor de línea Romeo ESP32-S3 | Sigue un bucle de cinta y se detiene ante los obstáculos | 4 motores con reductor, 3 rastreadores de línea Gravity, un sensor ultrasónico URM09 | [velxio.dev/example/dfrobot-romeo-esp32s3-line-robot-3d](https://velxio.dev/example/dfrobot-romeo-esp32s3-line-robot-3d?utm_source=blog&utm_campaign=robots-3d-world) |
| Resolutor de laberintos Romeo ESP32-S3 | Encuentra el centro de un laberinto de 5 x 5 mediante la regla de la mano izquierda | 2 motores de CC, un URM09 sobre un servo, un rastreador de línea, un LED | [velxio.dev/example/dfrobot-romeo-esp32s3-maze-3d](https://velxio.dev/example/dfrobot-romeo-esp32s3-maze-3d?utm_source=blog&utm_campaign=robots-3d-world) |

## Índice

## Cómo ejecutarlos

1. Abre uno de los dos ejemplos de la tabla. El sketch, el circuito y el Mundo se cargan juntos.
2. Pulsa **Run**. Velxio compila el sketch para el ESP32-S3 y lo inicia. La primera compilación de un sketch puede tardar hasta un minuto; después se toma de la caché de compilación.
3. El área del editor cambia al Mundo, con el circuito todavía al lado. Observa cómo giran los motores en el lienzo mientras el robot avanza.
4. Abre el monitor **Serial** para leer lo que imprime el firmware: los sensores de línea y la distancia para el seguidor de línea, una línea por celda para el resolutor de laberintos.
5. Usa los controles propios del Mundo: **Camera** para orbitar, seguir al robot o mirar desde arriba, el botón de pantalla completa para dar al Mundo toda la ventana y, en el seguidor de línea, **Obstacle** para soltar una caja en la pista.

Puedes ejecutar ambos sin hardware y sin iniciar sesión.

## Cómo se conectan el circuito y el Mundo

El circuito y el Mundo son dos mitades de una misma simulación, unidas por los componentes del lienzo.

![El bucle entre el firmware y el Mundo: el ESP32-S3 emulado ejecuta el firmware y ajusta sus pines; Velxio lee la marcha de cada motor y el ángulo de cada servo y los envía al Mundo; el Mundo mueve el robot y mide la escena, el suelo bajo cada rastreador de línea y la pared más cercana frente al sensor de distancia; Velxio escribe esas lecturas en los componentes sensores, y el firmware las lee con digitalRead y pulseIn](/blog/blog-shots/projects/robots-3d-world/world-loop.svg)

1. **El firmware ajusta los pines.** En la Romeo ESP32-S3 cada motor tiene un controlador DRV8876 en la placa: un pin fija la dirección, un pin PWM fija la velocidad.
2. **Velxio lee los motores.** Calcula la marcha de cada motor, de -1 a 1, a través de lo que haya entre el pin y el motor: un controlador integrado aquí, un L293D o un transistor en otros circuitos. Lo mismo ocurre con el ángulo de un servo.
3. **El Mundo mueve el robot.** Las ruedas de cada lado siguen la marcha de los motores de ese lado, con un poco de inercia y una pequeña banda muerta, y el robot se detiene contra paredes y cajas.
4. **El Mundo mide la escena.** Muestrea el suelo bajo cada rastreador de línea y lanza rayos desde el sensor ultrasónico hasta el obstáculo más cercano.
5. **Velxio escribe las lecturas en los componentes sensores,** y el firmware las lee en su siguiente `digitalRead()` o `pulseIn()`, como leería el sensor real.

Esto ocurre unas 125 veces por segundo simulado. El Mundo funciona con el reloj simulado de la placa, no con el reloj de tu pared: si tu ordenador ejecuta la simulación a media velocidad, el robot también se mueve a media velocidad, y su movimiento sigue concordando con el `millis()` del firmware.

## El seguidor de línea

El primer robot es un coche de cuatro ruedas al estilo de un kit DFRobot 4WD. El Romeo ESP32-S3 tiene cuatro controladores de motor en la placa, así que el cableado es corto:

| Componente | Romeo ESP32-S3 |
|---|---|
| Motores con reductor 50:1 delantero izquierdo, delantero derecho, trasero izquierdo y trasero derecho | M1, M2, M3, M4 |
| Sensores de línea Gravity SEN0017, izquierdo, central y derecho | GPIO 4, 5, 6 |
| Sensor ultrasónico Gravity URM09 (SEN0388), modo Trig | GPIO 16 |

El Mundo es una alfombra de 2,4 x 1,6 m con un circuito de 2,1 x 0,9 m de cinta negra de 22 mm. Los tres sensores de línea están separados 18 mm entre sí a lo largo del parachoques delantero, así que en una recta el central queda sobre la cinta y los dos exteriores sobre el blanco.

<video src="/blog/blog-shots/projects/robots-3d-world/line-follow.mp4" poster="/blog/blog-shots/projects/robots-3d-world/line-follow-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="La cámara de seguimiento del Mundo detrás del robot de cuatro ruedas: avanza por la cinta negra, toma una curva, y el cono azul claro de su sensor ultrasónico barre el terreno delante de él" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

### Cómo decide

Cada sensor lee LOW sobre la cinta negra y HIGH sobre la alfombra blanca. El sketch convierte las tres lecturas en uno de cinco movimientos:

| Izquierda | Centro | Derecha | Qué hace el robot |
|---|---|---|---|
| cualquiera | cualquiera | cualquiera | Si el URM09 lee menos de 15 cm: detenerse y esperar |
| negro | cualquiera | blanco | Girar a la izquierda: ruedas izquierdas a 40, ruedas derechas a 170 |
| blanco | cualquiera | negro | Girar a la derecha: ruedas izquierdas a 170, ruedas derechas a 40 |
| otro | negro | otro | Recto a 150 en ambos lados |
| sin cinta bajo el centro ni uno de los lados | | | Perdido: girar hacia el lado al que giró por última vez |

Las velocidades son valores PWM sobre 255. Este es el bucle que lo hace, tal como está en el ejemplo:

```cpp
void loop() {
  if (millis() - lastPing >= 50) { lastPing = millis(); cm = readCm(); }

  bool L = digitalRead(LINE_L) == LOW;
  bool C = digitalRead(LINE_C) == LOW;
  bool R = digitalRead(LINE_R) == LOW;

  if (cm < STOP_CM) {
    drive(0, 0);                                   // something ahead: wait
  } else if (L && !R) {
    drive(TURN_SLOW, TURN_FAST); lastTurn = -1;    // tape on the left
  } else if (R && !L) {
    drive(TURN_FAST, TURN_SLOW); lastTurn = +1;    // tape on the right
  } else if (C) {
    drive(CRUISE, CRUISE);                         // centred
  } else if (lastTurn < 0) {
    drive(-80, 150);                               // lost: search left
  } else {
    drive(150, -80);                               // lost: search right
  }

  if (millis() - lastPrint >= 500) {
    lastPrint = millis();
    Serial.printf("line %d%d%d  distance %.0f cm\n", L, C, R, cm);
  }
  delay(2);
}
```

`drive(left, right)` ajusta juntos los dos motores de cada lado: el pin de dirección según el signo, el ciclo de trabajo PWM según la magnitud. El robot gira como un tanque, haciendo que un lado vaya más rápido que el otro.

### Detenerse ante un obstáculo

El URM09 en modo Trig usa un solo pin en ambos sentidos: el sketch envía un pulso de 10 µs, convierte el pin en entrada y mide el tiempo del eco. La distancia en centímetros es el tiempo del eco en microsegundos dividido entre 58.

```cpp
float readCm() {
  pinMode(URM09, OUTPUT);
  digitalWrite(URM09, LOW);  delayMicroseconds(2);
  digitalWrite(URM09, HIGH); delayMicroseconds(10);
  digitalWrite(URM09, LOW);
  pinMode(URM09, INPUT);
  unsigned long us = pulseIn(URM09, HIGH, 40000);
  return us == 0 ? 500 : us / 58.0;
}
```

En el Mundo, el haz del sensor es un abanico de cinco rayos, separados 6 grados entre sí, y la lectura es lo más cercano que golpean. Pulsa **Obstacle** y una caja cae sobre la recta lejana. El firmware decide a 15 cm, pero el robot se detiene a entre 8 y 11 cm de la caja: hace un ping cada 50 ms, y los motores siguen por inercia un instante después de que la orden de marcha baje a cero, como en un robot real. En el vídeo al principio de este artículo, el monitor serie muestra cómo la lectura se estabiliza entre 9 y 10 cm. Pulsa **Obstacle** de nuevo y el robot sigue avanzando.

Una vuelta al circuito tarda unos 16 segundos de tiempo simulado, y el robot nunca se aleja más de 8 mm del centro de la cinta.

## El resolutor de laberintos

El segundo robot es un coche de dos ruedas con un sensor ultrasónico sobre un servo. Su tarea es encontrar el centro de un laberinto que nunca ha visto.

<video src="/blog/blog-shots/projects/robots-3d-world/maze-stack.mp4" poster="/blog/blog-shots/projects/robots-3d-world/maze-stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="El resolutor de laberintos a tres veces la velocidad real. Arriba, el laberinto visto desde arriba: el robot azul se detiene en cada celda, su haz de sonar gira a la izquierda, al frente y a la derecha, y avanza desde la esquina hasta la almohadilla verde del centro. Abajo, el circuito: el Romeo ESP32-S3, los dos motores, el servo que gira el URM09 y el LED que se enciende cuando el robot alcanza el objetivo, con el monitor serie imprimiendo una línea por celda" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

El vídeo se reproduce a tres veces la velocidad real. El laberinto tiene 5 x 5 celdas de 30 cm, con paredes de 10 cm de alto. El robot parte de la esquina suroeste, mirando al norte. El objetivo es la celda central, marcada con una almohadilla de cinta verde oscuro en el suelo.

| Componente | Romeo ESP32-S3 |
|---|---|
| Motores de CC izquierdo y derecho | M1 y M2, modo PH/EN (con el puente PMODE puesto) |
| Sensor ultrasónico Gravity URM09, modo Trig | GPIO 16 |
| Servo que gira el URM09 | GPIO 38, alimentado desde el conector de 5 V |
| Seguidor de línea Gravity, bajo el morro | GPIO 4, LOW sobre la cinta |
| LED verde con una resistencia de 220 ohmios | GPIO 5, encendido en el objetivo |

### La regla de la mano izquierda

El robot mantiene una pared a su izquierda. En cada celda se detiene y mira: primero a la izquierda, luego al frente y después a la derecha, solo hasta donde lo necesita. Toma el primer camino que esté abierto, en ese orden, y solo da media vuelta cuando los tres están cerrados.

![El laberinto del ejemplo visto desde arriba con la ruta del robot: desde el inicio en la esquina suroeste sigue la pared de su izquierda a través de 22 celdas, da media vuelta en dos callejones sin salida, hasta la almohadilla del objetivo en la celda central](/blog/blog-shots/projects/robots-3d-world/maze-path.svg)

La regla funciona porque este laberinto tiene exactamente un camino entre dos celdas cualesquiera. Todas sus paredes forman entonces una sola pieza conectada con la pared exterior, y un robot que mantiene la mano sobre esa pieza visita cada celda por turno, incluida la central. Aquí llega tras 22 celdas y dos callejones sin salida, en unos 51 segundos de tiempo simulado. Dos cosas la rompen, y ambas merecen probarse: quita una pared para que el laberinto tenga un bucle, y el robot puede dar vueltas para siempre; quita la almohadilla de cinta, y nunca sabrá que ha llegado.

El firmware imprime una línea por celda, con lo que midió y lo que eligió:

```text
cell 0,0 facing N: left wall (13.2 cm) ahead open (35.2 cm) -> ahead
cell 0,1 facing N: left wall (13.2 cm) ahead wall (6.0 cm) right open (43.2 cm) -> right
cell 1,1 facing E: left open (27.0 cm) -> left
cell 1,2 facing N: left wall (16.2 cm) ahead open (35.9 cm) -> ahead
...
cell 4,4 facing N: left wall (15.5 cm) ahead wall (4.6 cm) right wall (10.9 cm) -> back
...
cell 3,2 facing W: left wall (13.9 cm) ahead open (35.3 cm) -> ahead
In the goal: cell 2,2 after 51.0 s and 22 cells
```

Una pared cuenta como cerrada cuando se lee a menos de 22 cm. Desde el centro de una celda, una pared al lado del robot se lee a unos 13 cm y una pared al frente a unos 5 cm.

### Mirar con un solo sensor

<video src="/blog/blog-shots/projects/robots-3d-world/maze-follow.mp4" poster="/blog/blog-shots/projects/robots-3d-world/maze-follow-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="La cámara de seguimiento del Mundo detrás del robot del laberinto: se detiene en una celda, el haz azul claro de su sensor ultrasónico gira hacia la pared izquierda, luego al frente, y el robot gira y avanza hacia la siguiente celda" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Un sensor sobre un servo debe leerse con cuidado, porque una lectura tomada mientras el servo aún está girando mide la pared equivocada. El sketch solo acepta una lectura cuando se cumplen tres condiciones:

- el servo ha tenido tiempo de llegar (el sketch calcula 600 grados por segundo) y 0,12 s más para estabilizarse;
- el ping que la produjo se envió después de eso;
- concuerda con la lectura anterior con una tolerancia de 0,3 cm.

El eco se cronometra mediante una interrupción en lugar de `pulseIn()`, de modo que el bucle nunca lo espera:

```cpp
void IRAM_ATTR onEcho() {
  if (digitalRead(SONAR)) echoRise = micros();
  else if (echoRise) { echoUs = micros() - echoRise; echoDone = true; }
}
```

El servo tampoco necesita librería: el sketch lo controla desde el periférico LEDC del ESP32-S3 a 50 Hz, con un pulso de 544 a 2400 µs para 0 a 180 grados.

### Moverse sin encoders

El robot no tiene encoders de rueda ni giroscopio. Avanza una celda, o gira un cuarto de vuelta, según el impulso que da a los motores: sabe que el impulso máximo es 0,553 m/s (ruedas de 66 mm a 160 rpm), así que suma impulso por velocidad por tiempo hasta haber recorrido 30 cm o girado 90 grados, aumentando y reduciendo el impulso gradualmente para no pasarse.

La navegación por estima de este tipo acumula desviaciones, así que el robot se corrige con las paredes que lee mientras está parado:

- una pared al frente indica hasta dónde llegó dentro de la celda: antes de girar, avanza o retrocede poco a poco hasta el centro;
- una pared a su lado indica a qué distancia está del centro del pasillo;
- la pared izquierda leída antes y después de un avance recto indica cuánto giró su rumbo por el camino.

Cada corrección se incorpora al siguiente movimiento.

## Más robots en la galería

El mismo Mundo controla otros robots. Abre la galería y filtra por **3D World** para verlos todos; estos son los que siguen líneas o evitan obstáculos:

| Ejemplo | Placa | Qué muestra |
|---|---|---|
| [Seguidor de línea 2WD con Arduino Uno](https://velxio.dev/example/uno-l293d-line-follower-3d?utm_source=blog&utm_campaign=robots-3d-world) | Arduino Uno | Un driver L293D, dos motores de CC y tres seguidores de línea |
| [Dos seguidores de línea ESP32 compitiendo](https://velxio.dev/example/esp32-line-race-3d?utm_source=blog&utm_campaign=robots-3d-world) | 2 x ESP32 | Dos placas con su propio firmware en una pista, con las vueltas cronometradas por el reloj de cada placa |
| [Evitador de obstáculos ESP32](https://velxio.dev/example/esp32-obstacle-avoider-3d?utm_source=blog&utm_campaign=robots-3d-world) | ESP32 | Un HC-SR04 que hace que el robot retroceda y gire a menos de 25 cm |
| [Tanque Devastator](https://velxio.dev/example/dfrobot-devastator-tank-avoidance?utm_source=blog&utm_campaign=robots-3d-world) | DFRobot Romeo BLE | El ejemplo de evitación de DFRobot, un URM37 sobre un servo, una arena con rampas |
| [Seguidor de línea Maqueen Lite](https://velxio.dev/example/microbit-v2-maqueen-lite-line-3d?utm_source=blog&utm_campaign=robots-3d-world) | BBC micro:bit V2 sobre un Maqueen Lite | MicroPython sobre el Track Map de DFRobot, sin nada que cablear |
| [Seguidor de línea Maqueen Plus V2](https://velxio.dev/example/microbit-v2-maqueen-plus-v2-line-3d?utm_source=blog&utm_campaign=robots-3d-world) | BBC micro:bit V2 sobre un Maqueen Plus V2 | Cinco sensores de línea en el mismo mapa |

## Lo que la simulación deja fuera

Los robots del Mundo son ideales, y uno real no lo es:

- **Sin deslizamiento de ruedas ni ruido de sensores.** Los dos motores de un robot son iguales, y cada uno gira en proporción a su PWM. Un motor real necesita más impulso para arrancar, y los dos lados difieren.
- **El haz ultrasónico es un abanico de cinco rayos** dentro de 12 grados a cada lado, no un cono real con ecos en superficies inclinadas.
- **El suelo es plano** salvo por las rampas que coloques.

El firmware no cambia entre el simulador y el robot de tu escritorio, pero sus números sí pueden cambiar. Para el resolutor de laberintos, mide primero `MAX_SPEED` en tu robot y luego ajusta `MIN_DRIVE`, `STALL` y `CREEP`: el sketch los enumera en "What you may tune". Para el seguidor de línea, empieza por `CRUISE` y las dos velocidades de giro.

Las ejecuciones también pueden diferir un poco de una a otra, porque el Mundo recibe el tiempo simulado en pasos cuyo tamaño depende de la rapidez con que se ejecute tu navegador. Cuando una lectura cae cerca de un umbral, como una pared en el límite de los 22 cm que usa el resolutor de laberintos, puede inclinarse hacia un lado en una ejecución y hacia el otro en la siguiente, y el robot toma un camino distinto. La regla de la mano izquierda sigue llevándolo al centro, como llevaría a un robot real cuyo sensor leyera una pared de forma algo distinta.

## Prueba esto a continuación

- En el seguidor de línea, cambia `CRUISE` y las velocidades de giro y observa cómo el robot recorta o se pasa en las curvas. Cambia `STOP_CM`, pulsa **Obstacle** y mira dónde se detiene.
- En el resolutor de laberintos, cambia `WALL_CM` o `CRUISE` y lee el registro serie: muestra cada pared que midió el robot y cada elección que hizo.
- Ambos Mundos se pueden editar: puedes mover la caja, borrar una pared del laberinto o añadir obstáculos propios. El siguiente artículo explica cómo [crear tu propio Mundo 3D](/blog/posts/build-your-own-3d-world/), para estos robots o para un circuito propio.
