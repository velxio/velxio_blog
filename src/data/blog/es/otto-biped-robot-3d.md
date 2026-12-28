---
author: Velxio
pubDatetime: 2026-12-28T12:00:00Z
title: "Este robot camina con cuatro servos y sin rodillas: las matemáticas detrás de Otto, en 3D"
translationKey: otto-biped-robot-3d
featured: true
draft: false
tags:
  - robot
  - esp32
  - servo
  - sensores
  - simulación
  - arduino
ogImage: "/blog/blog-shots/projects/otto-biped-3d/hero.webp"
description: "Otto es un pequeño robot impreso que camina con cuatro servos y unas piernas que no se doblan. Explicamos las ondas sinusoidales que hay detrás de su forma de caminar, cómo esquiva obstáculos y cómo ejecutar su sketch de ESP32 en 3D antes de construir uno."
---

<video src="/blog/blog-shots/projects/otto-biped-3d/stack.mp4" poster="/blog/blog-shots/projects/otto-biped-3d/stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="Una simulación vista dos veces. Arriba, el Mundo 3D: un pequeño bípedo blanco con pies azules camina por un suelo de baldosas, balanceándose de un pie al otro. Abajo, el mismo momento en el circuito: un ESP32, cuatro servos cuyos brazos oscilan, la batería con su convertidor de 5 V y un HC-SR04" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Siempre me ha gustado la robótica. Lo que nunca encontraba era un programa que se ejecutara en el navegador y me dejara modelar un robot en 3D junto con su circuito, con un ESP32 o un Arduino dentro. Soy David, y hago Velxio, una aplicación web que simula electrónica. Ya podía ejecutar esas placas, así que un día la pregunta pasó a ser por qué el robot tampoco estaba ahí. Así empezaron sus Mundos 3D, y Otto es uno de los primeros robots que te enseñaría.

Otto es pequeño, está impreso en 3D y tiene una gran cabeza cuadrada. Lo bueno que tiene es lo poco con lo que trabaja: cuatro servos de hobby y dos piernas que no se doblan por ningún sitio. Esperarías que un robot así se arrastrara en el sitio. Cruza la habitación, se para delante de una caja, retrocede y gira.

Antes de ponerlo en nuestra galería, lo dejamos vagar por una habitación simulada durante veinte minutos para ver si tropezaba. Recorrió unos 50 metros y nunca se cayó. La forma de caminar que hay detrás son cuatro ondas sinusoidales, una por cada servo, y este artículo explica cómo encajan entre sí.

En Velxio cableas un circuito, escribes el sketch y lo ejecutas en el navegador. En el vídeo, la mitad inferior es el circuito de Otto, con un ESP32, los cuatro servos y un sensor de distancia HC-SR04. La mitad superior es su **Mundo 3D**, donde el robot se mueve según los ángulos que el sketch escribe en esos servos.

Un circuito suele acabar dentro de algo: un robot, una máquina, una maqueta para el colegio. Con los Mundos 3D puedes construir también esa parte, con un robot de tu propio diseño, uno abierto como Otto o uno que puedas comprar en una tienda. Y como ahora un agente de IA puede hacer gran parte del trabajo en 3D, no hace falta ser artista 3D para llegar ahí. Hay más sobre eso al final. Si imprimes un Otto y lo cableas de la misma forma, puedes flashear el mismo sketch.

Puedes [abrir el proyecto de Otto](https://velxio.dev/example/esp32-otto-biped-3d?utm_source=blog&utm_campaign=otto-3d) y seguirlo. Se ejecuta sin cuenta.

## Índice

## Verlo caminar

1. Abre el proyecto y pulsa **Run**, el triángulo verde de la barra de herramientas de arriba. La primera compilación para el ESP32 puede tardar un minuto o más, así que dale un momento.
2. El Mundo se abre junto al circuito. Otto se queda quieto durante un segundo y medio y luego arranca.
3. En el panel de la parte superior derecha del Mundo, pulsa **Balance**. Dibuja el centro de masas de Otto y la zona sobre la que se apoya, lo que hace mucho más fácil seguir la siguiente sección.
4. Arrastra **Take apart** mientras camina. El robot se abre y puedes ver dónde está cada servo.

Estas son las conexiones:

| Pieza | Pin del ESP32 | Qué hace |
|---|---|---|
| Servo de la pierna izquierda | 23 | Gira la pierna izquierda sobre un eje vertical |
| Servo de la pierna derecha | 22 | Gira la pierna derecha |
| Servo del pie izquierdo | 21 | Balancea el pie izquierdo de un lado a otro |
| Servo del pie derecho | 19 | Balancea el pie derecho |
| HC-SR04 | TRIG 18, ECHO 17 | Los ojos: la distancia que hay delante |

Los servos reciben la alimentación de dos celdas de ion-litio a través de un convertidor de 5 V, y la placa toma esos mismos 5 V por VIN, con todas las masas unidas. No intentes alimentar cuatro servos desde el pin de 5 V de la placa. Cuando arrancan a la vez, piden más corriente de la que debería dar.

## Caminar sin rodillas

El truco es inclinarse. Si te pones de pie, mantienes las piernas rectas y te balanceas de un lado a otro, notarás que un pie se aligera cada vez. Otto hace lo mismo en tres movimientos:

1. Los dos pies se balancean hacia el mismo lado. El peso pasa al borde de un pie y el otro se despega del suelo.
2. Las dos piernas giran, así que el cuerpo oscila alrededor del pie que está en el suelo y lleva el pie ligero hacia delante.
3. Los pies se balancean hacia el otro lado, las piernas giran de vuelta y le toca al otro pie.

En la práctica, el balanceo y el giro se solapan, así que una onda suave funciona mejor que pasos separados. Para cada servo, el sketch calcula esto:

```text
angle = 90 + offset + swing * sin(phase + lag)
```

Las piernas oscilan 30 grados a cada lado y los pies 20. Los pies reciben además un desplazamiento fijo de 4 grados que mantiene su borde exterior ligeramente hacia abajo. Una onda completa dura un segundo, incluye un paso con cada pie y desplaza a Otto unos 4 cm.

## Caminar hacia atrás es un cambio de signo

Nuestro número favorito del sketch es `lag`. Los pies siguen la misma senoide que las piernas, pero un cuarto de vuelta por detrás. Si los pones un cuarto de vuelta por delante y dejas todo lo demás igual, Otto camina hacia atrás:

```cpp
const Move MOVE[MOVES] = {
  { { 30, 30, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0, -HALF_PI, -HALF_PI } },   // FORWARD
  { { 30, 30, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0,  HALF_PI,  HALF_PI } },   // BACK
  { { 30, 10, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0, -HALF_PI, -HALF_PI } },   // LEFT
};
```

Cada fila tiene las oscilaciones, los desplazamientos y los desfases, siempre en el orden pierna izquierda, pierna derecha, pie izquierdo, pie derecho. El giro a la izquierda es el caminar hacia delante con una pierna derecha más perezosa, que oscila 10 grados en lugar de 30.

La misma función reproduce los tres movimientos. Cada 30 ms pregunta a cada onda dónde está y envía ese ángulo al servo:

```cpp
for (unsigned long at = 0; at < length; at += SAMPLE_MS) {
  waitUntil(start, at);
  float phase = TWO_PI * (float)at / PERIOD_MS;
  for (int i = 0; i < SERVOS; i++) {
    setServo(i, m.offset[i] + m.swing[i] * sinf(phase + m.lag[i]));
  }
}
```

Tomamos los números del caminar y del giro de la documentación de la [biblioteca Otto DIY](https://github.com/OttoDIY/OttoDIYLib), que mucha gente ha ajustado en robots reales. El código en sí es nuevo y cabe en un solo archivo, así que puedes leerlo de principio a fin.

## No chocar con las cosas

Otto comprueba la distancia que tiene delante antes de cada onda. Cuando algo está a 15 cm o menos, da dos ondas hacia atrás y tres a la izquierda, y luego sigue:

```cpp
void loop() {
  float cm = lookCm();
  if (cm <= STOP_CM) {
    Serial.printf("Something %.0f cm ahead: back, then left\n", cm);
    wave(BACK, 2);
    wave(LEFT, 3);
  }
  wave(FORWARD, 1);
}
```

Hay un detalle en `lookCm()` que es fácil de hacer mal. Cuando no vuelve ningún eco, devuelve 400. Si devolviera cero, Otto pensaría que algo le está tocando la cara y retrocedería ante una habitación vacía.

<video src="/blog/blog-shots/projects/otto-biped-3d/walk.mp4" poster="/blog/blog-shots/projects/otto-biped-3d/walk-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="La cámara de seguimiento del Mundo delante del bípedo: se arrastra sobre las baldosas, una vez y media más rápido de lo que camina en realidad, con sus pies azules balanceándose de borde a borde" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Este clip está acelerado una vez y media.

## Dos cosas que tomar prestadas para tus propios servos

La primera es la resolución. Por defecto, la biblioteca ESP32Servo mide el pulso con un temporizador de 10 bits, y cada cuenta vale unos dos grados. Lo notarías en un pie que solo se balancea veinte. El sketch llama a `setTimerWidth(16)` después de `attach()`, lo que lo baja a 0,03 grados.

La segunda es el ajuste. Cuando atornillas un brazo a un servo, nunca queda exactamente en el centro. El array `TRIM` guarda esos pocos grados de error de cada servo. Ajústalo con el robot quieto, antes de dejarlo caminar.

## Enséñale a bailar

También queríamos ver a Otto hacer algo más tonto que esquivar cajas, así que se lo pedimos al asistente de Velxio. Es un agente de IA que trabaja sobre tu proyecto abierto: lee el circuito y el sketch, hace el cambio y lo ejecuta para comprobarlo. Esto es exactamente lo que escribimos:

```text
Teach Otto to dance: when something is 15 cm ahead, instead of backing away,
it rolls its feet from side to side four times and then turns left.
```

![Velxio después de la petición: Otto en el Mundo 3D, su circuito, el monitor serie imprimiendo "four rolls of the feet, then left", y el asistente con sus notas para la placa real](/blog/blog-shots/projects/otto-biped-3d/assistant.webp)

Tardó unos minutos. El asistente reescribió esa parte del sketch, esperó a que Otto llegara a una caja y comprobó que rodaba los pies, se mantenía sobre ellos y giraba a la izquierda.

Para probarlo con tu propia idea, abre el panel del asistente en el editor, elige **Auto** en el cuadro de mensaje y describe el movimiento. **Auto** forma parte del plan Maker y superiores. Con una cuenta gratuita puedes usar **Ask**, para que te expliquen el código, o **Plan**, para obtener los pasos y hacer el cambio tú mismo. Si ya usas Claude o Codex, puedes [conectarlos a Velxio](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects) en el plan Pro.

El asistente también puede construir el propio Mundo 3D. Si tienes un circuito con servos o motores y un robot en mente, pide el Mundo de la misma forma y trabaja sobre él desde ahí.

Si prefieres cambiar el código a mano, empieza por el signo de los dos desfases de la fila `FORWARD` y mira hacia dónde va Otto. Después sube el balanceo de los pies desde 20, de cinco en cinco grados, con **Balance** activado. Verás cómo el centro de masas se acerca cada vez más al borde del pie.

## Si construyes uno real

El Otto simulado tiene una vida fácil. Sus servos llegan a tiempo, sus pies no resbalan sobre una mesa pulida y nadie ha colocado la batería torcida. Cuenta con dedicar algo de tiempo a ajustar `swing`, `PERIOD_MS` y `TRIM` en el robot impreso. También necesitarás dos resistencias para bajar el eco de 5 V del HC-SR04 a 3,3 V para el ESP32.

El robot está basado en [Otto DIY](https://www.ottodiy.com), CC BY-SA 4.0. Lo volvimos a dibujar a partir de sus dimensiones para este Mundo, y nuestro dibujo se comparte bajo la [misma licencia](https://creativecommons.org/licenses/by-sa/4.0/).
