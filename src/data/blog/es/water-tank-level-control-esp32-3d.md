---
author: Velxio
pubDatetime: 2026-12-30T12:00:00Z
title: "El pozo se queda seco y este ESP32 salva su propia bomba: un depósito de agua inteligente en 3D"
translationKey: water-tank-level-control-esp32-3d
featured: false
draft: false
tags:
  - esp32
  - sensores
  - simulación
  - tutorial
  - arduino
ogImage: "/blog/blog-shots/projects/water-tank-3d/hero.webp"
description: "Un depósito de agua que se llena solo con un ESP32 y para la bomba cuando el pozo se queda seco, sin ningún sensor extra. Explicamos cómo se da cuenta, los dos niveles que dejan descansar al motor y cómo probarlo todo con agua en 3D."
---

<video src="/blog/blog-shots/projects/water-tank-3d/code.mp4" poster="/blog/blog-shots/projects/water-tank-3d/code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Una simulación vista de tres maneras. A la izquierda, el sketch en el editor, deteniéndose en sus líneas clave: los niveles que arrancan y paran la bomba, la lectura del nivel y la comprobación de que el agua sube. Arriba a la derecha, un depósito de agua transparente en 3D: una bomba lo llena a través de una manguera, un grifo lo vacía y el pozo se queda seco. Debajo, el circuito: un ESP32, el motor de la bomba detrás de un transistor, un HC-SR04, tres LEDs, un botón y un zumbador" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Una bomba que se ha quedado sin agua sigue funcionando como si no pasara nada. Se calienta y, si no hay nadie cerca para desenchufarla, acabas comprando otra.

Un depósito automático sencillo no ayuda con eso. Mide el agua, enciende la bomba cuando el nivel está bajo y la apaga cuando está alto, y esa es la parte fácil. Nosotros queríamos que la nuestra se diera cuenta de que la bomba está funcionando y no llega agua, y hacerlo sin comprar otro sensor.

El proyecto funciona en Velxio, una aplicación web que simula electrónica en el navegador. En el vídeo puedes ver su circuito abajo, con un ESP32, un sensor de distancia HC-SR04 y una pequeña bomba. Arriba está su **3D World**, un modelo con 0,7 litros de agua en un depósito transparente, un pozo y un grifo. Puedes abrir el grifo y secar el pozo cuando quieras.

[Abre el depósito de agua](https://velxio.dev/example/esp32-water-tank-3d?utm_source=blog&utm_campaign=water-tank-3d) para probarlo. No necesitas una cuenta, ni una toalla.

## Índice

## Seca el pozo

1. Abre el proyecto y pulsa **Run**, el triángulo verde de la barra de herramientas de arriba. La primera compilación para el ESP32 puede tardar un minuto o más.
2. El depósito empieza al 37 %, que es bajo, así que la bomba arranca sola. Se para al 90 % y se enciende el LED azul.
3. Pulsa **Open the tap** en el World. El nivel baja y, por debajo del 40 %, la bomba vuelve a arrancar.
4. Mientras la bomba está funcionando, pulsa **Dry the well**. Durante unos segundos parece que no pasa nada. Después la bomba se para, el LED rojo parpadea y el zumbador suena.
5. Cuando vuelva a haber agua, pulsa el botón del circuito, o **Press the button** en el World, para empezar de nuevo.

Estas son las piezas y sus pines:

| Pieza | Pin del ESP32 | Notas |
|---|---|---|
| HC-SR04, mirando hacia abajo al agua | TRIG 18, ECHO 19 | Alimentado a 3,3 V, así que su eco es seguro para el ESP32 |
| Bomba (motor de CC) | 26 | A través de una resistencia de 470 ohmios y un transistor 2N2222 |
| Diodo 1N4007 | | En paralelo con el motor |
| LED rojo, verde y azul | 25, 33, 32 | 220 ohmios, 220 ohmios y 47 ohmios |
| Zumbador | 27 | Uno piezoeléctrico |
| Pulsador | 23, a GND | Reinicia tras una alarma |

Si vas a comprar el sensor, busca el HC-SR04 que funciona de 3 a 5 V. La versión antigua necesita 5 V y tendrías que añadir dos resistencias para bajar su ECHO a 3,3 V para el ESP32.

## Medir el agua con sonido

El sensor cuelga sobre el depósito y mira hacia abajo. Está a 13 cm del fondo del depósito, y consideramos que está lleno con 10 cm de agua:

```cpp
return constrain(lround((SENSOR_TO_FLOOR - cm) * 100 / FULL_CM), 0, 110);
```

Esos 3 cm de aire en la parte superior tienen un motivo. Un HC-SR04 no puede medir nada a menos de 2 cm, así que nunca quieres que el agua llegue hasta él.

## Dale un respiro a la bomba

Supón que quieres el depósito al 80 %. Con un solo límite, la bomba arranca al 79, se para al 80 y vuelve a arrancar con la siguiente ondulación. A los motores no les gusta nada eso.

La respuesta habitual es usar dos límites, lo que se conoce como histéresis:

```cpp
const int START_FILL = 40;                 // %: under this the pump starts
const int STOP_FILL = 90;                  // %: over this it stops
```

Por debajo del 40 % la bomba arranca y sigue funcionando hasta el 90. En cualquier punto intermedio, continúa con lo que estaba haciendo.

## Darse cuenta de que no llega agua

Podrías añadir un sensor de caudal. Pero ya hay algo en el proyecto que puede decírtelo: si la bomba está funcionando, el nivel tiene que subir. Así que el sketch comprueba exactamente eso.

```cpp
void checkThatItRises() {
  if (millis() - checkedAt < MUST_RISE_IN) return;
  if (level < levelBefore + MUST_RISE) {
    go(ALARM, "the pump runs and no water comes. ALARM: look at the well, then press the button");
    return;
  }
  levelBefore = level;                     // it rises: look again in a while
  checkedAt = millis();
}
```

Cada 4 segundos de bombeo, el nivel debe ser al menos un 3 % más alto que antes. Si no lo es, la bomba se para y espera a que una persona pulse el botón. No lo intentará de nuevo por su cuenta, porque el ESP32 no puede saber si el pozo se ha llenado o si la manguera está tirada en el suelo de la cocina.

Lo que nos gusta de esta comprobación es todo lo que cubre. Un pozo vacío, una manguera suelta, un motor quemado y un transistor estropeado acaban todos igual, con una bomba que debería estar funcionando y un nivel que no se mueve.

<video src="/blog/blog-shots/projects/water-tank-3d/scene.mp4" poster="/blog/blog-shots/projects/water-tank-3d/scene-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="El depósito de agua en primer plano: la bomba lo llena, se abre el grifo y el agua vuelve al pozo, luego el pozo se queda seco y el LED rojo parpadea" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

## El cable suelto que inunda la cocina

Hay una trampa en `pulseIn()`, la función que mide el tiempo del eco. Cuando no vuelve ningún eco, devuelve 0. Según cómo hagas los cálculos después, un sensor desconectado puede parecer un depósito vacío, y entonces la bomba funciona hasta que alguien pisa el agua.

Este sketch trata un eco ausente como "no lo sé". Hace lo mismo con una distancia mayor que la profundidad del depósito, porque nada ahí dentro puede estar más lejos que el fondo:

```cpp
if (us == 0 || cm > SENSOR_TO_FLOOR + 2) return -1;
```

Perder un eco es normal, así que conserva el último nivel bueno. Después de cinco seguidos, suena la alarma.

## El transistor y su diodo

Un pin del ESP32 da unos pocos miliamperios, y una bomba necesita mucho más. Por eso el pin solo excita la base de un 2N2222, a través de una resistencia de 470 ohmios, y el transistor conmuta el motor.

El diodo está ahí para el momento en que el motor se para. Su bobinado sigue empujando corriente durante un instante y, sin una salida, esa corriente acaba dañando el transistor. El 1N4007 le da un camino. Móntalo con la banda hacia el lado positivo.

Echa un vistazo a la hoja de datos de tu transistor antes de soldarlo. El P2N2222A y el habitual 2N2222A vienen en el mismo encapsulado, con el emisor y el colector intercambiados.

## Rómpelo antes de que lo haga el de verdad

Detén la simulación, borra uno de estos cables en el lienzo y pulsa **Run** de nuevo:

| Quita | Qué pasa |
|---|---|
| El cable de la resistencia de 470 ohmios a la base | La bomba se queda quieta, el nivel no sube y suena la alarma |
| El cable de alimentación de la bomba | La misma alarma, por otro fallo |
| El cable ECHO del sensor, pin 19 | Suena la alarma y la bomba no funciona a ciegas |

## Añade una pantalla

Un LED parpadeante te dice que algo va mal, pero poco más. Le pedimos al asistente de Velxio, un agente de IA que trabaja sobre tu proyecto abierto, una pequeña pantalla:

```text
Add an OLED screen on SDA 21 and SCL 22 that shows the water level in percent,
a bar, and the word ALARM when the pump has stopped by itself.
```

![Velxio después de la petición: el depósito de agua en el 3D World con una pequeña pantalla OLED junto a la placa, el circuito y el asistente con las líneas que debería imprimir la placa real](/blog/blog-shots/projects/water-tank-3d/assistant.webp)

Añadió la OLED al circuito, la cableó, escribió el código para ella y luego dejó que la bomba se quedara sin agua para asegurarse de que la palabra ALARM aparecía de verdad. La pantalla también apareció en la mesa del modelo 3D, junto a la placa, cosa que no habíamos pedido.

Para pedir tus propios cambios, abre el panel del asistente en el editor y elige **Auto** en el cuadro de mensaje. **Auto** forma parte del plan Maker y superiores. Una cuenta gratuita tiene **Ask**, que explica el proyecto, y **Plan**, que te da los pasos para hacerlo a mano. Si trabajas con Claude o Codex, el plan Pro te permite [conectarlos a Velxio](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects).

Si necesitas un modelo para una clase, una feria de ciencias o un trabajo de universidad, este es una buena base. El asistente también puede construir 3D Worlds, así que puedes pedirle un segundo depósito o una instalación distinta alrededor de tu propio circuito.

Algo para probar por tu cuenta: pon `STOP_FILL` en 41, abre el grifo y cuenta cuántas veces arranca la bomba en un minuto. Verás por qué los dos límites están tan separados. Y como el ESP32 tiene Wi-Fi, un buen siguiente paso es enviar la alarma a tu móvil por MQTT.

## Si lo construyes de verdad

- Nuestra bomba es aproximadamente el doble de rápida que una pequeña real, y añade un 9 % del depósito cada segundo. Con una bomba más lenta o un depósito más grande, sube `MUST_RISE_IN` hasta que un llenado normal no dispare la alarma.
- Mantén el sensor alejado de la manguera. Las olas y la espuma dispersan el sonido.
- Coloca la placa y todas las conexiones más altas de lo que el agua pueda llegar nunca.
- Si el ESP32 se reinicia cuando arranca la bomba, dale a la bomba su propia alimentación de 5 V y une las dos tierras.
