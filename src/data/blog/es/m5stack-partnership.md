---
author: Velxio
pubDatetime: 2026-08-19T00:30:00Z
title: "M5Stack en Velxio: la Cardputer ADV y el Core ejecutan los ejemplos propios de M5Stack en el navegador"
translationKey: m5stack-partnership
featured: true
draft: false
tags:
  - partners
  - m5stack
  - cardputer
  - esp32
  - announcement
description: "M5Stack apoya a Velxio, y su hardware ya está en el catálogo: la Cardputer ADV, el M5Stack Core y las matrices Chain LED, con 27 ejemplos que incluyen los sketches oficiales de M5Stack ejecutándose sin modificaciones. Aquí te contamos cómo probarlos, qué hace cada placa en el simulador y hacia dónde se dirige esta colaboración."
ogImage: "/blog/blog-shots/partners/m5stack/feature.webp"
---

M5Stack fabrica hardware que puedes sostener en una mano y usar nada más sacarlo de la caja: una pantalla, botones, un altavoz y una batería ya están ahí cuando abres el paquete. Ese es exactamente el tipo de placa que un simulador debe reproducir al detalle o no sirve de nada, porque no hay una placa de prototipos a la que echarle la culpa. Este artículo trata sobre cómo el hardware de M5Stack llegó a Velxio, qué funciona hoy y la pequeña prueba que nos propusimos por el camino: ¿podían los sketches de ejemplo de M5Stack ejecutarse en el navegador sin cambiar ni una línea?

Pueden. Empecemos por ahí.

## La prueba de pantalla de M5Stack, sin modificar

M5Stack incluye un ejemplo de pantalla con la librería Cardputer: rectángulos de colores aleatorios y texto disperso por la pantalla, para siempre, como una forma rápida de ver el trazado LCD a toda velocidad. Lo hemos puesto en la galería tal cual.

![La M5 Cardputer ADV en Velxio ejecutando el ejemplo de pantalla de M5Stack, rectángulos de colores y texto dispersos en la pantalla de 240x135](/blog/blog-shots/partners/m5stack/cardputer-display-running.webp)

Para verlo tú mismo:

1. Abre [velxio.dev/example/cardputer-adv-m5-display](https://velxio.dev/example/cardputer-adv-m5-display). No es necesario registrarse.
2. En la barra de herramientas superior, haz clic en el botón de reproducción. El sketch se compila con el mismo núcleo arduino-esp32 y la librería M5Cardputer que usarías en el IDE de Arduino. Una compilación en frío tarda unos minutos; una en caliente es mucho más rápida.
3. Cuando la placa arranque, la pantalla se llenará de rectángulos a la resolución completa de 240x135 del panel.
4. Haz clic en el teclado, o haz clic en la placa y usa tu propio teclado, y abre uno de los ejemplos de teclado listados al final del artículo para ver cómo llegan las pulsaciones al sketch.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/cardputer-adv-m5-display"
          title="Simulación en vivo: M5 Cardputer ADV ejecutando el ejemplo de pantalla oficial" loading="lazy" allowfullscreen></iframe>
</div>

Ese sketch es uno de los quince ejemplos oficiales de M5Stack en la galería. En la Cardputer ADV son los ejemplos de terminal de texto, botón, zumbador, pantalla, envío IR NEC, tecla única, teclas múltiples, entrada de texto, microSD y el juego de adivinanzas REPL. En el Core son HelloWorld, Button, Display, Speaker y TFCard. Cuando un ejemplo usaba la librería clásica `M5Stack`, que ya no compila con el núcleo arduino-esp32 3.x (ni en el IDE de Arduino ni en ningún otro sitio), se portó a M5Unified, la librería que M5Stack recomienda hoy en día. Todo lo demás está intacto.

## Las dos placas

![La M5 Cardputer ADV tal como se dibuja en Velxio, con su pantalla ST7789, teclado de 56 teclas, botones en el borde superior y el módulo STAMP S3A](/blog/blog-shots/partners/m5stack/cardputer-adv.webp)

**M5 Cardputer ADV.** El ordenador con formato de tarjeta: un ESP32-S3, una pantalla de 1,14 pulgadas y 240x135, un teclado de 56 teclas, una IMU, un micrófono y un altavoz a través de un códec ES8311, un emisor IR, una ranura microSD y una batería. En Velxio, la pantalla se dibuja en la placa, todo el teclado escribe (haz clic en las teclas, o enfoca la placa y escribe con tu propio teclado), el altavoz suena a través de tu ordenador y el micrófono transmite el micrófono de tu ordenador cuando activas el interruptor de Mic en la cabecera del lienzo. El botón de Sensores, junto a él, inclina la IMU BMI270 y ajusta el nivel de batería, de modo que el código que reacciona a cualquiera de ellos puede probarse. El emisor IR también responde: un punto en la placa parpadea con cada transmisión decodificada. La microSD es una tarjeta FAT real con un panel de carga. Wi-Fi y MicroPython funcionan; la radio BLE no está emulada.

![El M5Stack Core tal como se dibuja en Velxio, con la pantalla de 320x240, los botones A, B y C, y las tarjetas de pines M-Bus codificadas por colores en los cuatro bordes](/blog/blog-shots/partners/m5stack/m5stack-core.webp)

**M5Stack Core (Basic v2.7).** El clásico ESP32 apilable de 54x54 mm con una pantalla de 2 pulgadas y 320x240 tras el cristal, tres botones frontales, un altavoz, una ranura TF y un puerto Grove. La pantalla pinta, los tres botones hacen clic (activos en bajo, como están cableados), los tonos del altavoz suenan al tono real del sketch y la ranura TF es una tarjeta real. La tarjeta de pines M-Bus está impresa en los cuatro bordes de la placa, codificada por colores como en la carcasa real, y cada pin es cableable, por lo que el Core es un anfitrión tan bueno para piezas externas como cualquier DevKit.

Ambas placas aceptan Arduino C++ y MicroPython, y ambas incluyen hojas de datos flotantes en el selector de componentes que enumeran el pinout y enlazan a la tienda de M5Stack.

## Las matrices Chain

![La M5Stack Chain RGB Matrix y la Chain Mono Matrix en Velxio, dos paneles LED de 8x8 con puertos de cadena HY2.0 en los laterales](/blog/blog-shots/partners/m5stack/chain-matrices.webp)

También hay dos módulos M5Stack Chain en el catálogo: la **Chain RGB Matrix** (64 LEDs WS2812E) y la **Chain Mono Matrix** (64 LEDs blancos). En Velxio se manejan como matrices WS2812 normales en su pin DIN, que es como los cinco ejemplos de la galería las usan desde un Arduino Uno: un arcoíris, un barrido blanco, dígitos contadores, una pelota que rebota y un efecto de fuego. El protocolo Chain real basado en UART no está emulado en esta fase; eso está en la lista.

## Colaborando con M5Stack

M5Stack apoyó este trabajo y proporcionó el hardware. Eso importó más de lo habitual aquí, porque gran parte de lo que hace útiles a estas placas está en la propia placa. La Cardputer ADV en Velxio se puso a punto contra una unidad física: el ID del panel que M5GFX lee para detectar la pantalla, la firma GPIO que distingue la revisión ADV de la original, el escaneo del teclado, el códec en I2C. Cuando la placa simulada responde a esas preguntas como lo hace la real, las librerías de M5Stack hacen el resto, y por eso sus ejemplos se ejecutan sin ediciones.

Agradecemos al equipo de M5Stack que respalde un proyecto que permite a la gente probar su hardware en una pestaña del navegador antes de comprarlo, y por las librerías de código abierto (M5Unified, M5GFX, M5Cardputer) que hicieron que la integración fuera cuestión de conseguir el hardware correcto en lugar de reescribir software.

Si quieres las placas físicas, están en [shop.m5stack.com](https://shop.m5stack.com/?ref=ehphcrsn): la [Cardputer ADV](https://shop.m5stack.com/products/m5stack-cardputer-adv-version-esp32-s3?ref=ehphcrsn), el [Basic Core v2.7](https://shop.m5stack.com/products/esp32-basic-core-lot-development-kit-v2-7?ref=ehphcrsn), la [Chain RGB Matrix](https://shop.m5stack.com/products/chain-rgb-matrix-with-8x8-leds?ref=ehphcrsn) y la [Chain Mono Matrix](https://shop.m5stack.com/products/chain-mono-matrix-with-8x8-leds-white?ref=ehphcrsn). La documentación de M5Stack está en [docs.m5stack.com](https://docs.m5stack.com/).

*Los enlaces a la tienda de M5Stack de esta página son de afiliado: si compras a través de ellos, Velxio recibe una pequeña comisión sin coste extra para ti, y eso ayuda a mantener el simulador gratuito.*

Todo lo de M5Stack en Velxio funciona en el plan gratuito. Abre el selector de componentes, elige Boards, y la Cardputer ADV y el Core están ahí junto a las otras placas ESP32.

## Todos los ejemplos de M5Stack en la galería

Cada enlace abre el proyecto listo para ejecutarse.

**M5 Cardputer ADV**

- [M5 Cardputer ADV: eco de LCD + teclado](https://velxio.dev/example/cardputer-adv-hello)
- [M5 Cardputer ADV: terminal de texto (ejemplo oficial de M5Stack)](https://velxio.dev/example/cardputer-adv-terminal)
- [M5 Cardputer ADV: recorrido por el hardware (pantalla, teclado, microSD, IMU, LED, batería, mic)](https://velxio.dev/example/cardputer-adv-diagnostics)
- [M5 Cardputer ADV: Brick Blaster, un juego con sonido](https://velxio.dev/example/cardputer-adv-brick-blaster)
- [M5 Cardputer ADV: botón (ejemplo oficial)](https://velxio.dev/example/cardputer-adv-m5-button)
- [M5 Cardputer ADV: zumbador (ejemplo oficial)](https://velxio.dev/example/cardputer-adv-m5-buzzer)
- [M5 Cardputer ADV: pantalla (ejemplo oficial)](https://velxio.dev/example/cardputer-adv-m5-display)
- [M5 Cardputer ADV: envío IR NEC (ejemplo oficial)](https://velxio.dev/example/cardputer-adv-m5-ir-nec)
- [M5 Cardputer ADV: pulsación de tecla única (ejemplo oficial)](https://velxio.dev/example/cardputer-adv-m5-key-single)
- [M5 Cardputer ADV: pulsación de teclas múltiples (ejemplo oficial)](https://velxio.dev/example/cardputer-adv-m5-key-multi)
- [M5 Cardputer ADV: entrada de texto (ejemplo oficial)](https://velxio.dev/example/cardputer-adv-m5-key-input)
- [M5 Cardputer ADV: microSD (ejemplo oficial)](https://velxio.dev/example/cardputer-adv-m5-sdcard)
- [M5 Cardputer ADV: juego de adivinanzas REPL (ejemplo oficial)](https://velxio.dev/example/cardputer-adv-m5-repl)

**M5Stack Core**

- [M5Stack Core: Hello LCD + Botones](https://velxio.dev/example/m5stack-core-hello)
- [M5Stack Core: LCD (Adafruit_ILI9341)](https://velxio.dev/example/m5stack-core-tft)
- [M5Stack Core: microSD integrada + LCD](https://velxio.dev/example/m5stack-core-sd)
- [M5Stack Core: piano de botones (altavoz)](https://velxio.dev/example/m5stack-core-piano)
- [M5Stack Core: HelloWorld (ejemplo oficial)](https://velxio.dev/example/m5stack-core-m5-helloworld)
- [M5Stack Core: Button (ejemplo oficial)](https://velxio.dev/example/m5stack-core-m5-button)
- [M5Stack Core: Display (ejemplo oficial)](https://velxio.dev/example/m5stack-core-m5-display)
- [M5Stack Core: Speaker (ejemplo oficial)](https://velxio.dev/example/m5stack-core-m5-speaker)
- [M5Stack Core: TFCard (ejemplo oficial)](https://velxio.dev/example/m5stack-core-m5-tfcard)

**Matrices Chain (en un Arduino Uno)**

- [M5Stack Chain RGB Matrix: arcoíris](https://velxio.dev/example/m5stack-chain-rgb-rainbow)
- [M5Stack Chain RGB Matrix: dígitos contadores](https://velxio.dev/example/m5stack-chain-rgb-digits)
- [M5Stack Chain RGB Matrix: pelota que rebota](https://velxio.dev/example/m5stack-chain-rgb-bounce)
- [M5Stack Chain RGB Matrix: fuego](https://velxio.dev/example/m5stack-chain-rgb-fire)
- [M5Stack Chain Mono Matrix: barrido blanco](https://velxio.dev/example/m5stack-chain-mono-sweep)

Las páginas de las placas en la documentación incluyen los pinouts completos: [M5 Cardputer ADV](https://velxio.dev/docs/boards/reference/cardputer-adv/) y [M5Stack Core](https://velxio.dev/docs/boards/reference/m5stack-core/). El artículo anterior de esta serie cubría [Seeed Studio](/blog/posts/seeed-studio-partnership/).
