---
author: Velxio
pubDatetime: 2026-11-23T04:47:00Z
title: "La BBC micro:bit V2 funciona en Velxio, con siete placas DFRobot para ella"
translationKey: bbc-microbit-v2-dfrobot-boards
featured: true
draft: false
tags:
  - anuncio
  - microbit
  - micropython
  - dfrobot
  - maqueen
  - robótica
  - partners
description: "La BBC micro:bit V2 ya funciona en tu navegador en Velxio: el firmware oficial de MicroPython sobre un motor nRF52833 en el navegador, con la matriz de LEDs, los botones, el logo táctil, el sensor de movimiento, el micrófono y el altavoz. Colócala sobre una de las siete placas DFRobot, desde el robot Maqueen Lite hasta el micro:Driver, y cada una viene con su propio dibujo, pines, driver de MicroPython y ejemplos."
ogImage: "/blog/blog-shots/features/microbit/microbit-maqueen-lite.webp"
---

La BBC micro:bit V2 ya está en Velxio. Abre una, escribe MicroPython, pulsa Run
y el programa se ejecuta en la pestaña de tu navegador: sin placa en tu mesa, sin
nada que instalar, en todos los planes.

Lo que se ejecuta es el firmware oficial de MicroPython de la propia micro:bit (2.1.1), el
mismo archivo que grabarías en la placa real, sobre un nuevo motor en el navegador para
su chip nRF52833. Así, `display.scroll()` se desplaza por la matriz de 5x5,
`button_a.was_pressed()` responde a un clic en el dibujo, el acelerómetro
sigue el pad de inclinación bajo la placa y `music.play()` sale por tus
altavoces en cuanto activas el sonido en el panel de sensores.

![La BBC micro:bit V2 en el lienzo de Velxio mostrando un corazón en su matriz de LEDs](/blog/blog-shots/features/microbit/microbit-v2.webp)

## Qué hace la micro:bit en Velxio

- La matriz de LEDs de 5x5, los botones A y B y el logo táctil, en un dibujo
  sobre el que puedes hacer clic.
- El sensor de movimiento (inclina el pad bajo la placa), y el rumbo de la brújula,
  la temperatura, el nivel de luz y el nivel de sonido, ajustados desde el panel
  de sensores de la placa.
- El altavoz, y los pines: conecta un LED, un potenciómetro, un servo o un
  sensor Grove a los pads del borde como en la placa real.
- Un REPL en el monitor serie, y Upload firmware para un `.hex` de MicroPython
  hecho con python.microbit.org, cuyos archivos se abren en el editor.

Cuatro ejemplos para empezar: [Hello](https://velxio.dev/example/microbit-v2-hello),
[Buttons](https://velxio.dev/example/microbit-v2-buttons),
[Spirit level](https://velxio.dev/example/microbit-v2-spirit-level) y
[Thermometer](https://velxio.dev/example/microbit-v2-thermometer).

## Siete placas DFRobot para la micro:bit

Una micro:bit hace más sentada sobre una placa, y DFRobot fabrica toda una familia
de ellas. Siete están ya en Velxio, cada una como "micro:bit V2 sobre" la placa:
la micro:bit dibujada tumbada en su zócalo, para que puedas ver la matriz y
pulsar los botones, y los propios conectores, chips y piezas de la placa a su
alrededor.

![La micro:bit V2 sentada sobre un robot DFRobot Maqueen Lite en el lienzo de Velxio](/blog/blog-shots/features/microbit/microbit-maqueen-lite.webp)

- **Maqueen Lite** (ROB0148-EN) y **Maqueen Lite V5** (MBT0046): los
  pequeños robots de DFRobot para la micro:bit. Dos motores tras el propio
  controlador del robot, sensores de línea, faros, LEDs RGB y un zócalo para un
  sensor ultrasónico. Abre el
  [line follower](https://velxio.dev/example/microbit-v2-maqueen-lite-line),
  el ejemplo [drive and avoid](https://velxio.dev/example/microbit-v2-maqueen-lite-drive)
  o las [luces](https://velxio.dev/example/microbit-v2-maqueen-lite-v5-lights) del Lite V5.
- **micro:Driver** (DFR0548): cuatro motores DC y ocho servos desde un único
  chip PCA9685. [Dos servos y un motor](https://velxio.dev/example/microbit-v2-micro-driver-servos).
- **micro:IO-BOX** (MBT0005): dos motores en un borne de tornillo, nueve conectores IO
  de 3 pines, puertos UART e I2C y un zumbador. [Dos motores adelante y atrás](https://velxio.dev/example/microbit-v2-io-box-motors).
- **IO Extender** (MBT0008), **micro:Mate** (DFR0518) y **Robotics & Power
  IO Extender** (DFR1231): placas de expansión con conectores de 3 pines para sensores
  y actuadores Gravity. Cada una viene con un ejemplo que muestra el nivel de un sensor de luz
  en la matriz:
  [IO Extender](https://velxio.dev/example/microbit-v2-io-extender-light),
  [micro:Mate](https://velxio.dev/example/microbit-v2-micro-mate-light),
  [Robotics & Power IO Extender](https://velxio.dev/example/microbit-v2-robotics-io-extender-light).

Una placa con chips se abre con un programa corto y un driver de MicroPython
ya en sus archivos (`maqueen.py`, `maqueen_v5.py`, `microdriver.py`,
`microiobox.py`). Los drivers escriben los mismos bytes que los propios
bloques de MakeCode de DFRobot, así que lo que aprendes en Velxio se traslada a la placa.

## La Maqueen Lite en un mundo 3D

Un mundo de Velxio pone tu circuito en una escena 3D. Con una Maqueen Lite en el
lienzo, el robot del mundo es la propia Maqueen: sus dos motores, sus sensores
de línea y sus luces son las piezas del robot, y el line follower la lleva
por un circuito mientras el firmware lee los sensores.

![Una Maqueen Lite siguiendo una línea negra en un mundo 3D de Velxio](/blog/blog-shots/features/microbit/maqueen-world.webp)

## Qué no está modelado todavía

- La radio entre dos micro:bits, y Bluetooth.
- MakeCode: los bloques no están en Velxio, y un `.hex` de MakeCode todavía no está soportado
  (solo MicroPython por ahora).
- Arduino y C++ para la micro:bit.

## Consigue las placas

La micro:bit en sí se vende a través de [microbit.org](https://microbit.org/buy/).
Las placas DFRobot:
[Maqueen Lite](https://www.dfrobot.com/product-1783.html?tracking=rzqVux),
[Maqueen Lite V5](https://www.dfrobot.com/product-2937.html?tracking=rzqVux),
[micro:Driver](https://www.dfrobot.com/product-1738.html?tracking=rzqVux),
[micro:IO-BOX](https://www.dfrobot.com/product-1847.html?tracking=rzqVux),
[IO Extender](https://www.dfrobot.com/product-1867.html?tracking=rzqVux),
[micro:Mate](https://www.dfrobot.com/product-1699.html?tracking=rzqVux) y
[Robotics & Power IO Extender](https://www.dfrobot.com/product-2963.html?tracking=rzqVux).

Los enlaces de DFRobot son enlaces de afiliado: una compra a través de ellos apoya
a Velxio sin coste adicional para ti.

BBC micro:bit es una marca registrada de la Micro:bit Educational Foundation.
Velxio funciona con la micro:bit; no está fabricado ni respaldado por la
Fundación.
