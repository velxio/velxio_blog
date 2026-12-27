---
author: Velxio
pubDatetime: 2027-01-01T12:00:00Z
title: "Un dron que puedes estrellar tantas veces como quieras: todo su controlador de vuelo en un solo sketch de ESP32"
translationKey: esp32-drone-flight-controller-3d
featured: false
draft: false
tags:
  - robot
  - esp32
  - sensores
  - dfrobot
  - simulación
  - arduino
ogImage: "/blog/blog-shots/projects/esp32-drone-3d/hero.webp"
description: "Un cuadricóptero cuyo controlador de vuelo cabe entero en un sketch de ESP32 y que vuela en una habitación simulada. Explicamos cómo encuentra su equilibrio, cómo trabajan juntos los lazos de control y qué ganancias cambiar cuando quieras verlo sufrir."
---

<video src="/blog/blog-shots/projects/esp32-drone-3d/stack.mp4" poster="/blog/blog-shots/projects/esp32-drone-3d/stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="Una simulación vista dos veces. Arriba, el 3D World: un pequeño cuadricóptero despega de su plataforma y vuela junto a las paredes de una habitación con suelo de madera. Abajo, el circuito: un ESP32, cuatro motores con sus transistores y diodos, un MPU-6050 y tres sensores ultrasónicos, con el monitor serie imprimiendo altura, alabeo y cabeceo" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Cualquiera que haya ajustado un dron pequeño conoce la rutina. Cambias un número, cargas la batería, despegas, chocas con algo y vas a buscar otra hélice. Luego lo repites con un número un poco más pequeño.

Este lo puedes estrellar toda la tarde. Es un cuadricóptero con un ESP32 cuyo controlador de vuelo cabe en un solo sketch, y vuela en una habitación simulada, así que una mala idea te cuesta un clic.

El proyecto se ejecuta en Velxio, una aplicación web que simula electrónica en el navegador. Abajo, en el vídeo, está el circuito: el ESP32, cuatro motores, un sensor de movimiento y tres sensores ultrasónicos. Arriba está su **3D World**, una habitación de 4 x 3 m. El World mira la potencia que recibe cada motor, calcula cómo se movería un dron de 95 g y les dice a los sensores qué medirían. No ayuda al dron en absoluto. Si el sketch se equivoca, choca contra la pared.

Eso es lo que teníamos en mente cuando añadimos 3D a Velxio. Queríamos ir un paso más allá del circuito y llegar a la máquina que controla, incluidas las que son caras de romper. Si estudias sistemas de control, un dron como este te permite practicar antes de acercarte al laboratorio.

[Abre el dron](https://velxio.dev/example/esp32-quadcopter-room-3d?utm_source=blog&utm_campaign=drone-3d) y déjalo volar mientras lees. No necesitas cuenta.

## Table of contents

## Despegar

1. Abre el proyecto y pulsa **Run**, el triángulo verde de la barra de herramientas de arriba. La primera compilación para el ESP32 puede tardar un minuto o más.
2. A los tres segundos aproximadamente empiezan a girar las hélices. El dron sube hasta 90 cm, da dos vueltas junto a las paredes y aterriza en su plataforma. Después lo vuelve a hacer todo otra vez.
3. En el panel de la esquina superior derecha del World, pulsa **Gust** para darle un empujón y ver cómo se recupera. **Sensors** dibuja los haces de los tres sensores ultrasónicos.
4. Si se estrella, pulsa **Reset drone**.

Estas son las piezas:

| Pieza | Pines del ESP32 | Función |
|---|---|---|
| Cuatro motores de CC, cada uno con un MOSFET 2N7000 y un diodo 1N4007 | 16, 17, 18, 19 | Delantero izquierdo, delantero derecho, trasero izquierdo, trasero derecho |
| DFRobot MPU-6050 (SEN0142) | SDA 21, SCL 22 | Velocidades de giro y aceleración |
| Tres DFRobot URM09 (SEN0388) | 25, 26, 27 | Distancia hacia abajo, hacia delante y hacia la izquierda |

## Qué hace el sketch 230 veces por segundo

Un cuadricóptero se cae del cielo por sí solo. Para mantenerse arriba tiene que corregir su posición todo el tiempo, y este sketch lo hace unas 230 veces por segundo. En cada vuelta calcula cómo está inclinado el dron, decide cómo debería estar inclinado y fija los cuatro motores.

### Averiguar dónde está arriba

Para esto hay dos sensores, y ninguno basta por sí solo. El giroscopio dice a qué velocidad está girando el dron. Si lo vas sumando obtienes el ángulo, pero los pequeños errores también se van sumando, y al cabo de un rato está desviado. El acelerómetro nota la gravedad, así que sabe dónde está abajo, hasta que el dron acelera y también nota eso.

Juntos funcionan bien. El sketch sigue al giroscopio y deja que el acelerómetro lo corrija un poquito cada vez:

```cpp
roll += gx * dt; pitch += gy * dt; yaw += gz * dt;
float g = sqrtf(ax * ax + ay * ay + az * az);
if (g > 0.85f && g < 1.15f) {
  float k = mode == IDLE ? 0.05f : 0.001f;
  roll += k * (atan2f(ay, az) - roll);
  pitch += k * (atan2f(-ax, az) - pitch);
}
```

Esto se conoce como filtro complementario. El `if` deja fuera el acelerómetro cuando lee mucho más o mucho menos de 1 g, porque entonces está notando algo además de la gravedad.

El giroscopio también lee un poco cuando nada se mueve. El sketch mide eso antes de cada despegue, con el dron quieto en su plataforma, y lo resta durante el vuelo.

### Decidir hacia dónde inclinarse

Un dron se mueve de lado inclinándose. Así que para mantenerse a 75 cm de una pared, el sketch necesita un ángulo; para conseguir ese ángulo necesita una velocidad de giro, y así sucesivamente. Cada paso es un controlador sencillo que le pasa su resultado al siguiente:

| Lazo | Lee | Decide |
|---|---|---|
| Posición | Distancia a las paredes | Cuánto inclinarse, como máximo 4,5 grados |
| Ángulo | La actitud | A qué velocidad girar |
| Velocidad | El giroscopio | La diferencia entre los motores |
| Altura | El sensor que mira hacia abajo | El empuje que comparten los cuatro |

Esta disposición se llama cascada. Si tienes que ajustar una, empieza por dentro. Deja bien primero el lazo de velocidad, luego el de ángulo, y deja el de posición para el final.

### Repartir el trabajo entre cuatro motores

Un cuadricóptero no tiene timón ni flaps. Lo único que puede hacer es girar unas hélices más rápido que otras. Si las de la izquierda aceleran, se inclina hacia la derecha. Si las traseras aceleran, el morro baja. Para girar, acelera las dos hélices que giran en un sentido y frena las otras dos. En el código, todo eso se convierte en una suma por motor:

```cpp
float mix[4] = { thrust + r - p + y, thrust - r - p - y, thrust + r + p - y, thrust - r + p + y };
for (int i = 0; i < 4; i++) duty[i] = sqrtf(constrain(mix[i], 0.0f, 1.0f));
```

La raíz cuadrada parece rara al principio. El empuje de una hélice crece con el cuadrado de su velocidad, y la raíz lo compensa. Así las ganancias funcionan igual cuando el dron está flotando y cuando está subiendo.

<video src="/blog/blog-shots/projects/esp32-drone-3d/room.mp4" poster="/blog/blog-shots/projects/esp32-drone-3d/room-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="La cámara de seguimiento detrás del cuadricóptero: vuela junto a una mesa y a lo largo de la pared de la habitación, se nivela y gira a la derecha en la esquina" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

## La función que lo estrellaría

Si has usado un sensor ultrasónico con Arduino, has usado `pulseIn()`. Espera al eco, y eso aquí es un problema. Con una pared a 2 m, la espera es de 12 ms, y durante esos 12 ms nadie está pilotando el dron.

Por eso los ecos se cronometran con una interrupción. Anota cuándo empieza el pulso y cuándo termina, y el lazo de control nunca tiene que detenerse:

```cpp
void IRAM_ATTR onEcho(void *arg) {
  int i = *(int *)arg;
  if (digitalRead(SONAR[i])) {
    echoRise[i] = micros();
  } else if (echoRise[i]) {
    echoMicros[i] = micros() - echoRise[i];
    echoReady[i] = true;
  }
}
```

Los tres sensores se turnan, uno cada 15 ms, para no oírse entre ellos. Merece la pena recordarlo para cualquier proyecto que tenga que hacer otra cosa mientras mide.

## Ahora empeóralo

Las dos ganancias más importantes están al principio del sketch:

```cpp
const float K_ANGLE = 5.0, K_RATE = 0.0147;
```

Aquí tienes algunos cambios para empezar. Después de cada uno, pulsa **Run** y luego **Gust**:

- Duplica `K_RATE`. Luego prueba con un cuarto del valor original y compara cuánto tarda el dron en calmarse.
- Pon `KI_Z` a cero y baja `HOVER` de 0.506 a 0.45. Sin ese término, el lazo de altura no puede compensar un `HOVER` equivocado.
- Cambia `WALL` de 0.75 a 0.5, y volará más cerca de las paredes.

El monitor serie imprime la altura, los ángulos y dos distancias dos veces por segundo, así que también puedes comparar los números.

## Dale otra misión

Para la última prueba dejamos el código en paz y le pedimos al asistente de Velxio, un agente de IA que trabaja sobre tu proyecto abierto:

```text
Change the mission: fly one lap at 90 cm, hover for five seconds
in front of the last wall, then fly the second lap at 60 cm and land.
```

![Velxio después de la petición: el cuadricóptero en su segunda vuelta más baja en el 3D World, el monitor serie con alturas cerca de 0.60 m y el asistente describiendo el nuevo estado de flotación](/blog/blog-shots/projects/esp32-drone-3d/assistant.webp)

Su primer intento ni siquiera compiló. Había llamado al nuevo estado `HOVER`, y el sketch ya usaba ese nombre para la potencia que mantiene el dron en el aire. Leyó el error, renombró el estado y lo intentó de nuevo. En la imagen, el dron está en su segunda vuelta, a unos 60 cm.

Para darle tu propia misión, abre el panel del asistente en el editor, elige **Auto** en el cuadro de mensaje y describe el vuelo. **Auto** forma parte del plan Maker y superiores. Con una cuenta gratuita, **Ask** puede explicar cualquier línea del controlador de vuelo, y **Plan** te da los pasos para cambiarlo tú mismo. En el plan Pro también puedes [trabajar desde Claude o Codex](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects).

## Antes de volar uno de verdad

Por favor, no cargues este sketch en un dron real y lo lances al aire. Está pensado para aprender cómo funciona un controlador de vuelo, y uno real necesita algunas cosas más:

- **Transistores más grandes.** El 2N7000 del circuito está hecho para unos 200 mA. Los motores reales de este tamaño necesitan MOSFET de varios amperios que abran del todo a 3,3 V.
- **Una forma de pararlo.** Añade un interruptor o un enlace de radio que corte los motores, y haz que el sketch también los corte cuando el dron vuelque.
- **Algo blando debajo del sensor de movimiento.** Las hélices lo sacuden todo, y nuestra simulación se deja eso fuera. Probablemente tengas que bajar las ganancias.
- **Cuidado.** Prueba primero sin hélices, y luego con el dron sujeto y los ojos protegidos.

El primer valor que debes buscar es `HOVER`, la parte del empuje total que sostiene el peso. En el nuestro es 0.506. En el tuyo será distinto.

El asistente también puede construir mundos 3D, así que tu próximo proyecto no tiene por qué ser un dron. Si te gustaría pilotar este tipo de máquina a mano, tenemos [un F450 con su propia radio](https://velxio.dev/example/arduino-f450-drone-radio-3d?utm_source=blog&utm_campaign=drone-3d), con una placa como mando a distancia y otra en el aire. Y si prefieres robots que se queden en el suelo, lee sobre [la araña y el perro que no quería caerse](/blog/posts/robot-dog-and-spider-walking-gaits-3d/), o [construye un mundo 3D para tu propio circuito](/blog/posts/build-your-own-3d-world/).
