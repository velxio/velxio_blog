---
author: Velxio
pubDatetime: 2026-12-29T12:00:00Z
title: "Este aparcamiento de Arduino tiene tráfico de verdad: manda los coches e intenta engañar a la barrera"
translationKey: smart-parking-arduino-3d
featured: true
draft: false
tags:
  - arduino
  - sensores
  - servo
  - simulación
  - tutorial
ogImage: "/blog/blog-shots/projects/smart-parking-3d/hero.webp"
description: "Un aparcamiento de Arduino con barrera, cuatro sensores de distancia y una LCD, y coches de maqueta que mandas en 3D. Repasamos los casos que rompen una versión sencilla, como dos coches y una plaza libre, y cómo los resuelve el sketch."
---

<video src="/blog/blog-shots/projects/smart-parking-3d/code.mp4" poster="/blog/blog-shots/projects/smart-parking-3d/code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Una simulación vista de tres maneras. A la izquierda, el sketch en el editor, detenido en sus líneas clave: las distancias que cuentan como coche, la cuenta de plazas libres y la lectura de cada plaza. Arriba a la derecha, un aparcamiento de sobremesa en 3D: coches de maqueta se acercan a una barrera a rayas, esta sube y aparcan bajo tres sensores ultrasónicos. Debajo, el circuito: un Arduino Uno, cuatro HC-SR04, un servo, dos LEDs y una LCD que muestra las plazas libres" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

El aparcamiento de Arduino es un proyecto escolar clásico, y la mayoría funcionan muy bien el día de la demostración: entra un coche de juguete, sube la barrera y todo el mundo aplaude. Luego alguien manda dos coches a la vez, o un conductor se para a mitad de camino, y la cuenta de la pantalla queda mal el resto del día.

Probar esos casos en un escritorio es incómodo. Necesitas una mano para cada coche y otra para el monitor serie. Así que montamos una versión en la que los coches vienen con el proyecto y puedes ser todo lo pesado que quieras con la barrera.

Funciona en Velxio, una aplicación web que simula electrónica en el navegador. La mitad inferior del vídeo es el circuito, con un Arduino Uno, cuatro sensores de distancia HC-SR04, un servo y una LCD. La mitad superior es su **3D World**, una maqueta a escala sobre una mesa que reacciona a lo que hace el circuito. Nuestro primer intento de esa maqueta tenía calles y casas y parecía un dibujo animado. Lo tiramos y empezamos de nuevo con la placa real, la protoboard y los cables a la vista, tal como se vería en tu propia mesa.

Puedes [abrir el aparcamiento](https://velxio.dev/example/uno-smart-parking-3d?utm_source=blog&utm_campaign=parking-3d) y ejecutarlo sin cuenta.

## Índice

## Manda algunos coches

1. Abre el proyecto y pulsa **Run**, el triángulo verde de la barra de herramientas de arriba.
2. Espera al primer coche, que llega solo. La barrera sube, el coche aparca y la LCD pasa de 3 plazas libres a 2.
3. Ahora te toca a ti. **A car comes** manda otro, **A car leaves** libera una plaza y **Rush hour** deja que entren y salgan por su cuenta. También puedes hacer clic en un coche aparcado para mandarlo fuera.
4. Pulsa **Sensors** si quieres ver qué está mirando cada HC-SR04.

Intenta llenar el aparcamiento y luego manda uno más. El LED rojo se enciende, la LCD dice `FULL: wait here` y el cuarto coche tiene que esperar hasta que alguien se vaya.

Así está conectado todo:

| Pieza | Pines del Arduino Uno | Función |
|---|---|---|
| HC-SR04 de la entrada | TRIG 2, ECHO 3 | Ve un coche en la barrera |
| HC-SR04 de la plaza 1 | TRIG 4, ECHO 5 | Hay un coche en ella |
| HC-SR04 de la plaza 2 | TRIG 6, ECHO 7 | Lo mismo |
| HC-SR04 de la plaza 3 | TRIG 8, ECHO 12 | Lo mismo |
| Servo | 9 | La barrera: 0 grados abajo, 90 arriba |
| LED verde y rojo, 220 ohmios cada uno | 10 y 11 | Hay sitio, o está lleno |
| LCD 16x2 con I2C, dirección 0x27 | SDA A4, SCL A5 | El número de plazas libres |

El sketch usa las librerías `Servo` y `LiquidCrystal_I2C`. Nuestros coches miden 7 cm de largo. Si los tuyos son más grandes, estas son las tres distancias que hay que cambiar:

```cpp
const int CAR_WAITING = 12;      // a car this near is at the barrier
const int CAR_UNDER = 5;         // this near, it is driving under the arm
const int SPACE_TAKEN = 8;       // something nearer than this is parked
```

## Bajar la barrera en el momento adecuado

La primera idea que se le ocurre a todo el mundo es abrir la barrera, esperar tres segundos y cerrarla. Eso va bien hasta que un conductor lento se lleva el brazo en el techo.

Una forma mejor es dejar que decida el sensor. La barrera de este sketch está siempre en uno de tres estados, y solo sale de cada uno cuando pasa algo delante:

| Estado | Pasa a | Cuándo |
|---|---|---|
| `CLOSED` | `OPEN` | Un coche está a menos de 12 cm **y** hay una plaza libre |
| `OPEN` | `CAR_PASSING` | El coche está a menos de 5 cm: está bajo el brazo |
| `OPEN` | `CLOSED` | Nadie se ha acercado en 3 segundos: el coche se fue |
| `CAR_PASSING` | `CLOSED` | No ha habido nada bajo el brazo en 0,6 segundos |

Con esto, el brazo sigue arriba mientras hay un coche debajo, ya sea un segundo o diez. Y si un conductor cambia de opinión y da marcha atrás, la barrera nota que no hay nadie y se cierra.

## El coche que nadie ve

Este es el caso que más nos interesa. Imagina que queda una plaza libre y un coche acaba de pasar la barrera. Todavía no ha aparcado, así que el sensor de esa plaza sigue diciendo que está vacía. Si otro coche llega en ese momento, un sketch sencillo lo deja entrar, y ahora tienes dos conductores y una plaza.

La solución es contar también los coches que van de camino:

```cpp
int now = countTaken();
if (now > taken && onTheirWay > 0) onTheirWay--;
if (millis() - lastIn > GIVE_UP) onTheirWay = 0;
taken = now;
int freeSpaces = max(0, SPACES - taken - onTheirWay);
```

Un coche ocupa una plaza en cuanto cruza la barrera. Cuando un sensor lo ve aparcado, pasa de una cuenta a la otra y el total no cambia. También hay un límite de tiempo: si nadie ha aparcado a los 20 segundos, el sketch da por hecho que el conductor se ha ido a tomar un café a otro sitio y devuelve la plaza.

<video src="/blog/blog-shots/projects/smart-parking-3d/scene.mp4" poster="/blog/blog-shots/projects/smart-parking-3d/scene-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="El aparcamiento en primer plano: un coche espera en la barrera, el brazo sube, el coche ocupa la primera plaza libre y el número de la LCD baja" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

## Sensores que parpadean

De vez en cuando un HC-SR04 pierde un eco. Si te crees cada lectura, el número de la LCD parpadeará mientras los coches están quietos. Por eso basta una lectura buena para marcar una plaza como ocupada, pero hacen falta 0,6 segundos sin coche para liberarla de nuevo:

```cpp
if (readCm(SPACE_TRIG[i], SPACE_ECHO[i]) < SPACE_TAKEN) {
  parked[i] = true;
  lastSeen[i] = millis();
} else if (millis() - lastSeen[i] > CLEAR) {
  parked[i] = false;
}
```

También encontrarás una pausa de 30 ms después de cada lectura en `readCm()`. Los cuatro sensores están muy juntos y, sin esa pausa, uno de ellos puede captar el eco de su vecino.

## Quita un cable

Esto es algo que nunca sugeriríamos con un proyecto real cinco minutos antes de entregarlo. Aquí no cuesta nada. Detén la simulación, haz clic en un cable del lienzo, bórralo y pulsa **Run** otra vez:

| Quitas | Qué pasa |
|---|---|
| El cable ECHO de la entrada, pin 3 | El coche espera en el brazo y el brazo no se mueve nunca |
| El cable de señal del servo, pin 9 | El LED verde dice que hay sitio y el brazo se queda abajo |
| El cable de 5 V del servo | Lo mismo: el sketch hace su parte y el servo no tiene alimentación |

Los dos últimos merecen un intento, porque no se distinguen mirando la barrera. En ambos casos el monitor serie imprime `A car: barrier up`, así que el programa hizo su trabajo y el problema está en el cableado. Es una buena cosa que comprobar primero la próxima vez que un servo real no se mueva.

## Añade un claxon

Queríamos que el aparcamiento se quejara cuando está lleno, así que se lo pedimos al asistente de Velxio. Es un agente de IA que puede modificar tanto el circuito como el código. Escribimos esto:

```text
Add a buzzer on pin A0 that gives two short beeps when the lot is full
and a car is waiting at the barrier.
```

![Velxio después de la petición: el aparcamiento en el World 3D con un zumbador en su protoboard, el circuito con un cable nuevo en A0 y el asistente explicando cómo probó los pitidos](/blog/blog-shots/projects/smart-parking-3d/assistant.webp)

Colocó un zumbador en el lienzo, lo cableó, cambió el sketch y luego simuló un aparcamiento lleno ajustando los sensores, para comprobar que el zumbador se encendía y se apagaba. En la imagen también se ve la pieza nueva en la protoboard de la maqueta.

Si quieres pedir otra cosa, abre el panel del asistente en el editor, elige **Auto** en el cuadro de mensaje y descríbelo con tus palabras. **Auto** viene con el plan Maker y superiores. En una cuenta gratuita, **Ask** explica el circuito y el código, y **Plan** te da los pasos para hacerlo tú mismo. También puedes [conectar Claude o Codex a Velxio](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects) en el plan Pro.

También puedes pedirle una maqueta completa. Nos encantaría ver esto usado en proyectos de colegio y universidad: describe la maqueta que tienes en mente, como un garaje, un invernadero o un paso a nivel, y el asistente construye un World 3D alrededor de tu circuito. Puedes mostrar cómo funciona en clase antes de cortar el primer trozo de cartón, y ya tendrás el cableado y el código cuando lo hagas.

Un cambio interesante para hacer a mano es poner `CLEAR` a 0 y observar la pantalla. Otro es un LED por cada plaza, para que los conductores vean desde la entrada cuál está libre.

## Si lo construyes de verdad

- Si el Arduino se reinicia cuando se mueve el brazo, el servo consume demasiada corriente. Dale su propia alimentación de 5 V y une las dos masas.
- Si la LCD se ilumina pero no muestra nada, comprueba su dirección. Muchos módulos I2C usan 0x27 y otros 0x3F.
- Los coches reales son curvos y desvían parte del sonido hacia otro lado, así que las lecturas serán peores que en la simulación. Prueba cada sensor en su sitio antes de echar mano del pegamento.
