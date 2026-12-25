---
author: Velxio
pubDatetime: 2026-12-07T21:05:00Z
title: "Crea tu propio mundo 3D para un circuito en Velxio"
translationKey: build-your-own-3d-world
featured: false
draft: false
tags:
  - robot
  - simulación
  - tutorial
  - sensores
  - arduino
  - esp32
ogImage: "/blog/blog-shots/features/3d-world/card-wide.webp"
description: "Este artículo explica cómo darle un mundo 3D a un circuito en Velxio: cómo se conecta el mundo a la simulación, cómo crear uno a partir de tu propio circuito con un clic, cómo construir la escena con el editor y conectar el robot a tus motores y sensores, cómo se guarda la escena en world.html y cómo escribir un mundo propio a mano o con una IA."
---

<video src="/blog/blog-shots/features/3d-world/editor.mp4" poster="/blog/blog-shots/features/3d-world/editor-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="El editor de escenas del mundo: se pulsa Edit, se añade una pared desde el menú Add, se arrastra delante del robot y se gira a 90 grados en su panel; después, el panel del robot muestra su chasis, sus motores izquierdo y derecho y su sensor de distancia. Tras pulsar Run, el robot encuentra la nueva pared justo delante, retrocede y gira para esquivarla" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Un circuito en Velxio puede tener un **mundo 3D**: una escena junto a la simulación en la que los motores del firmware mueven un robot y los sensores del robot leen la escena. El [artículo anterior](/blog/posts/line-follower-and-maze-robots-3d-world/) mostraba dos robots que vienen con uno. Este trata de crear el tuyo: para un robot que hayas diseñado, una pista propia, un laberinto o algo que no sea un robot en absoluto.

En el vídeo de arriba, se añade una pared a un circuito de obstáculos, se coloca y se gira con el ratón, y el robot que ya estaba allí la esquiva en la siguiente ejecución. No cambió ningún código: el firmware lee su sensor ultrasónico, y el sensor ahora ve una pared más.

## Índice

## Qué es un mundo

Un mundo es un archivo de tu proyecto, `world.html`. Está junto al sketch, se guarda y se comparte con el proyecto, y nunca se compila ni se envía a la placa. Se ejecuta en un marco aislado junto al editor y, cuando pulsas **Run**, el área del editor cambia a él.

El mundo y el circuito se unen a través de las piezas del lienzo:

- **Lo que el mundo lee del circuito:** la marcha de cada motor de CC o motorreductor, de -1 a 1, leída a través de lo que sea que lo controle (un L293D, un transistor, el driver integrado de una placa); el ángulo de cada servo; si cada LED está encendido y con qué brillo.
- **Lo que el mundo escribe en el circuito:** lo que mediría cada sensor. Un seguidor de línea recibe la reflectancia del suelo bajo él, un sensor ultrasónico (URM09, URM37 o HC-SR04) la distancia al obstáculo más cercano que tenga delante, un MPU6050 la aceleración y la velocidad de giro del robot.

El firmware lee esos sensores exactamente como leería los reales, con `digitalRead()`, `pulseIn()` o I2C, así que el código que pruebas en el mundo es el código que flasheas en el robot. El mundo también funciona con el reloj simulado de la placa: si tu ordenador ejecuta la simulación más despacio que el tiempo real, el robot se ralentiza con ella y sigue coincidiendo con `millis()`.

Hay dos tipos de mundo:

- **Una escena del kit.** Robots, pistas, paredes, cajas y rampas declarados como datos, con física, sensores, una vista 3D y otra 2D, y un editor. La mayor parte de este artículo trata de este tipo.
- **Una página libre.** Cualquier página HTML con su propia escena de three.js: un dron en una habitación, un robot que camina, un modelo 3D de un dispositivo cuya pantalla es la real. La última parte del artículo la cubre.

## Empieza desde tu propio circuito

Todo proyecto con una placa tiene un botón **3D** en la cabecera del lienzo, junto al selector de placa.

![La introducción al mundo 3D sobre el editor: "Put your circuit in a 3D world", tres pasos, Create, Run y Make it yours, una fila de robots de ejemplo desde los que empezar, y los botones Create a world for this circuit, Build with Velxio AI y Copy AI prompt](/blog/blog-shots/features/3d-world/intro.webp)

1. Abre tu proyecto y pulsa **3D**. Un proyecto sin mundo muestra la introducción.
2. Pulsa **Create a world for this circuit**. Velxio lee el lienzo y escribe una escena inicial en un nuevo `world.html`:
   - los motores se convierten en un robot, con dos ruedas o, con tres motores o más, cuatro;
   - si el robot tiene seguidores de línea, empieza sobre un bucle de cinta negra;
   - si solo tiene un sensor de distancia, se le dan cajas y un cilindro que evitar;
   - los servos sin motores se convierten en un brazo robótico sobre una mesa;
   - una placa DFRobot Maqueen recibe su propio robot sobre el mapa de pista de DFRobot.
3. Pulsa **Run**.

<video src="/blog/blog-shots/features/3d-world/maqueen-created.mp4" poster="/blog/blog-shots/features/3d-world/maqueen-created-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="Un mundo creado con un clic a partir de un circuito. Arriba, un robot DFRobot Maqueen Lite sigue la línea del mapa de pista de DFRobot en 3D. Abajo, el circuito del que proviene: un BBC micro:bit V2 sobre la placa Maqueen Lite, y el monitor serie de su programa MicroPython" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

El vídeo de arriba es el ejemplo de seguidor de línea para el DFRobot Maqueen Lite, un proyecto que no tenía mundo. Un clic en **Create a world for this circuit** y otro en **Run**, y el robot está siguiendo la pista. El programa no ha cambiado.

El generador decide qué motor es el izquierdo y cuál el derecho a partir de sus nombres (`left`, `right`, `izq`, `der`, o una etiqueta L o R) o, en su defecto, de su orden en el lienzo. Si el robot gira en el sentido equivocado, corrígelo en el editor, como muestra la siguiente sección.

## Construye la escena con el editor

Pulsa **Edit**, el lápiz de la barra de herramientas del mundo.

| Para | Haz esto |
|---|---|
| Añadir un objeto | **Add** y luego elígelo en el menú |
| Seleccionar un objeto | Haz clic en él: su panel se abre a la derecha |
| Moverlo | Arrástralo sobre la alfombrilla |
| Girarlo | Arrastra el tirador blanco, o pulsa **Q** y **E** |
| Desplazarlo poco a poco | Las teclas de flecha (con **Shift** para pasos mayores) |
| Duplicarlo o eliminarlo | **Ctrl+D**, **Delete**, o los botones de su panel |
| Deshacer y rehacer | **Ctrl+Z** y **Ctrl+Y** |

El menú **Add** contiene:

| Grupo | Objetos |
|---|---|
| Robots | Robot 2WD, Robot 4WD, Robot tank (Devastator), Maqueen Lite, Maqueen Plus, Robot arm |
| Pistas de cinta negra | Bucle, óvalo, ocho, recta |
| Obstáculos | Caja, pared, cilindro |
| Terreno | Rampa, puente, colina |
| La alfombrilla | Ajustes de la alfombrilla: su tamaño, color y rejilla |

El panel de cada objeto muestra su tamaño y su posición: X, Y y rotación, en centímetros y grados, para que puedas escribir un valor exacto en lugar de arrastrar. Los cambios se guardan en `world.html` a medida que los haces, sin recargar el mundo, y la simulación sigue ejecutándose mientras editas. Pulsa **Edit** de nuevo para salir del editor.

![El editor de escenas con una pared seleccionada: la pared del menú Add sobre la alfombrilla, y su panel con Length 60 cm, Width 2 cm, Height 10 cm, X, Y, Rotation y Colour, y los botones Duplicate y Delete](/blog/blog-shots/features/3d-world/wall-panel.webp)

### Conecta el robot al circuito

Un robot solo se mueve con los motores que le des, y solo alimenta los sensores que le des. Selecciona el robot y elige, entre las piezas de tu lienzo:

![El panel del robot en el editor: Chassis "2 wheels + caster"; Motors, Left motorL y Right motorR, con una casilla Reverse para cada lado; Sensors, Line, Distance ajustado al sonar, Sonar servo e IMU](/blog/blog-shots/features/3d-world/robot-panel.webp)

| Campo | Qué elegir |
|---|---|
| **Chassis** | 2 ruedas y una rueda loca, 4 ruedas, orugas como el DFRobot Devastator, o un Maqueen Lite o Plus |
| **Motors: Left y Right** | Uno o dos motores para cada lado. Un lado sigue la marcha media de sus motores |
| **Reverse** | Marca un lado cuyo motor esté cableado o montado al revés |
| **Line** | Seguidores de línea, de izquierda a derecha por el frontal, hasta cinco |
| **Distance** | Un sensor ultrasónico en el parachoques delantero |
| **Sonar servo** | Un servo que gira el sensor de distancia: 0 grados mira a la derecha, 90 al frente, 180 a la izquierda |
| **IMU** | Un MPU6050 en el chasis |

Un brazo robótico usa cuatro servos en su lugar: base, hombro, codo y pinza. Una pieza que el panel nombra pero que tu lienzo no tiene aparece marcada como "not in the circuit", y la escena sigue funcionando sin ella.

Los robots tienen los tamaños y las velocidades de los kits en los que están modelados:

| Chasis | Cuerpo | Velocidad a plena marcha | Sube |
|---|---|---|---|
| Robot 2WD | 15 x 10,5 cm | 0,55 m/s | 1 cm |
| Robot 4WD | 20 x 11,5 cm | 0,61 m/s | 1,5 cm |
| Robot tank (Devastator) | 22,5 x 22 cm | 0,36 m/s | 3 cm |
| Maqueen Lite | 8,5 x 8,1 cm | 0,36 m/s | 0,6 cm |
| Maqueen Plus | 10,6 x 9,9 cm | 0,37 m/s | 0,7 cm |

Los robots se detienen contra cajas, paredes, cilindros, el borde de la alfombrilla y entre sí, y pasan por encima de cualquier cosa que no sea más alta que su altura de subida. En una rampa suben la pendiente e inclinan con ella.

### Míralo desde cualquier sitio

- **3D** y **2D**: la vista 2D dibuja la escena desde arriba y funciona sin tarjeta gráfica.
- **Camera**: orbitar (arrastra para girar), seguir al robot o mirar desde arriba; **Fit the mat** encuadra toda la escena.
- **Reset** devuelve los robots a donde empezaron.
- El botón de pantalla completa de la barra del mundo le da al mundo toda la ventana. Pulsa Esc para volver.

## La escena en world.html

Detrás del editor, la escena es un bloque de JSON en `world.html`. Abre la pestaña **HTML** del mundo para leerlo o cambiarlo a mano; el mundo se recarga un momento después de que dejes de escribir.

```html
<!doctype html>
<html><body>
<script type="application/json" id="velxio-scene">
{ "version": 1, "view": "3d", "floor": { "w": 2.4, "h": 1.6, "grid": true },
  "objects": [
    { "id": "track1", "type": "track", "shape": "loop", "x": 0, "y": 0, "w": 2.1, "h": 0.9, "tape": 0.022 },
    { "id": "robot1", "type": "robot", "preset": "diff2", "x": -0.3, "y": -0.439, "rot": 0,
      "bind": { "left": ["motorL"], "right": ["motorR"], "line": ["lineL", "lineC", "lineR"] } },
    { "id": "box1", "type": "box", "x": 0.7, "y": 0.05, "w": 0.15, "d": 0.15, "h": 0.15, "color": "#c0392b" }
  ] }
</script>
<script>velxio.kit.start();</script>
</body></html>
```

- Las unidades son metros y grados. La alfombrilla está centrada en el origen: x hacia la derecha, y alejándose de ti, y la rotación en sentido antihorario.
- Cada objeto tiene un `id` único, una posición `x` e `y` y, opcionalmente, `rot`, `color` y `label`.
- El `bind` de un robot nombra las piezas de tu lienzo por sus ids: `left` y `right` toman listas de motores, `line` toma los seguidores de línea de izquierda a derecha, y `sonar`, `sonarServo` e `imu` toman una pieza cada uno.
- Los demás tipos son `track` (`loop`, `oval`, `figure8` o `line`), `box`, `wall`, `cylinder`, `ramp` (`wedge`, `bridge` o `hill`) y `arm`.

Una escena admite hasta 200 objetos. Un id en `bind` que el circuito no tenga se ignora, así que borrar una pieza nunca rompe el mundo. El laberinto del artículo anterior está construido así: 16 paredes, una almohadilla de cinta para la meta y un robot de dos ruedas.

## Escribe un mundo libre

Cuando el kit no puede dibujar lo que necesitas, `world.html` puede ser cualquier página web. Velxio pone un pequeño objeto, `window.velxio`, delante de tus scripts; es el único enlace de la página con el circuito.

<video src="/blog/blog-shots/features/3d-world/free-worlds.mp4" poster="/blog/blog-shots/features/3d-world/free-worlds-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Cuatro mundos libres de la galería, acelerados: un robot bípedo con catorce servos caminando, un cuadricóptero volando por una habitación, un robot de escritorio con una cara OLED y orejas de servo, y un reproductor de música cuyo modelo 3D muestra la pantalla ILI9341 real" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Estos cuatro son mundos libres de la galería: un [bípedo con catorce servos](https://velxio.dev/example/esp32-biped-humanoid-3d?utm_source=blog&utm_campaign=3d-world) cuyo caminar se calcula a partir de los ángulos de sus articulaciones, un [cuadricóptero](https://velxio.dev/example/esp32-quadcopter-room-3d?utm_source=blog&utm_campaign=3d-world) cuyo controlador de vuelo lee un MPU-6050 y tres sensores de distancia, un [robot de escritorio](https://velxio.dev/example/esp32-desk-robot-3d?utm_source=blog&utm_campaign=3d-world) que percibe su habitación mediante un sensor de movimiento, un sensor de luz y un DHT22, y un [reproductor de música](https://velxio.dev/example/esp32-music-player-3d?utm_source=blog&utm_campaign=3d-world) cuyo modelo 3D muestra la pantalla ILI9341 que dibuja el firmware.

Un mundo libre se comunica con el circuito así:

```js
const info = await velxio.ready();   // the boards, the parts and what each one reads or writes

velxio.onFrame((f) => {              // about 125 times per simulated second
  // f.t, f.dt  simulated time and the step since the last frame
  // f.running  true while the firmware runs
  // f.parts    { motorL: { drive, rpm }, servo1: { angle }, led1: { on, brightness } }
});

velxio.set('urm09', { distance: 42 });   // write a sensor
velxio.press('btnA');                    // press a pushbutton on the canvas
velxio.on('reset', () => { /* the firmware restarted: put the world back */ });
```

Tres reglas hacen que un mundo se comporte bien:

1. **Mueve las cosas en tiempo simulado.** Suma `f.dt` y avanza la física con un paso fijo; dibuja con `requestAnimationFrame`, pero nunca muevas nada según el reloj real.
2. **Muévete solo mientras `f.running` sea true**, y devuelve todo a su estado inicial en `reset`.
3. **Escribe un sensor solo cuando cambie su valor,** y mídelo desde la escena: muestrea el suelo bajo un sensor de línea, lanza un rayo para un sensor de distancia.

La página se ejecuta en un entorno aislado sin acceso a la API de Velxio, tu cuenta ni tus cookies. Los scripts se cargan desde jsDelivr, cdnjs, unpkg y esm.sh, que es de donde viene three.js.

## Deja que lo escriba una IA

No tienes que escribir `world.html` tú mismo. La barra del mundo tiene dos formas de que lo escriba:

- **Velxio AI** abre el asistente con una petición ya redactada a partir de tu circuito. En Auto, en el plan Maker y superiores, escribe o cambia el mundo y lee la escena en ejecución para comprobar el resultado. En el plan gratuito, ofrece el iniciador de un clic de la sección anterior.
- **Copiar prompt de IA** copia un encargo completo para ChatGPT, Claude, Gemini o cualquier otro chat: tus placas, piezas, cableado y firmware, lo que un mundo puede leer y escribir, la API de `velxio` y las reglas anteriores. Pégalo, describe al final lo que quieres en cualquier idioma ("un brazo robot que coge el cubo rojo y lo deja en la caja"), y luego pega la respuesta en la pestaña **HTML** y pulsa **Ejecutar**.

## Qué tener en cuenta

- **Las placas que mueven un mundo** son las que Velxio emula en tu navegador: las placas Arduino AVR, la Raspberry Pi Pico, la familia ESP32 y las placas STM32. En una Raspberry Pi con Linux o un ESP32 en el emulador del lado del servidor, nada se mueve en el mundo.
- **El 3D necesita WebGL.** Sin él, el mundo recurre a la vista 2D.
- **La física es sencilla a propósito:** las ruedas no patinan, los sensores no tienen ruido, las colisiones empujan a un robot sin rebote, y el brazo mueve sus articulaciones pero no puede transportar cosas.
- **El sonido, el tacto, los mandos giratorios y los interruptores** todavía no forman parte de un mundo.

El filtro **Mundo 3D** de la galería lista todos los ejemplos que incluyen uno. Abre cualquiera de ellos y pulsa **3D** para ver su escena, luego **Editar**, o abre la pestaña **HTML** y lee cómo está hecho. La [documentación de los mundos](https://velxio.dev/docs/worlds/overview/) tiene el formato completo de la escena y la API.
