---
author: Velxio
pubDatetime: 2026-08-19T01:10:00Z
title: "DFRobot y Velxio: el UNIHIKER, HuskyLens y seis sensores Gravity que puedes probar antes de cablear nada"
translationKey: dfrobot-partnership
featured: true
draft: false
tags:
  - partners
  - dfrobot
  - unihiker
  - huskylens
  - sensores
  - anuncio
description: "DFRobot apoya a Velxio. Su UNIHIKER M10, la cámara IA HuskyLens y la línea Gravity (ECG, presencia mmWave, gas CO, pH, humedad del suelo, reconocimiento de voz sin conexión) están en el catálogo con 42 ejemplos. Este artículo trata sobre para qué sirve un sensor simulado, y comienza con un reloj."
ogImage: "/blog/blog-shots/partners/dfrobot/feature-card.webp"
---

La mayoría de las placas en un simulador trabajan con señales limpias: un pin se pone en alto, un LED
se enciende. El catálogo de DFRobot es el otro tipo de electrónica. Un latido
no es limpio. Tampoco lo es el nivel de CO en un garaje, el pH de un acuario,
o la pregunta "¿hay alguien en esta habitación ahora mismo?". Esos son exactamente
los sensores por los que DFRobot es conocida, y son lo que esta colaboración
aporta a Velxio: hardware que mide el mundo físico desordenado, con
el mundo físico desordenado también simulado, como deslizadores y controles que puedes
arrastrar mientras tu código se ejecuta.

Esta es la cuarta entrada de nuestra serie sobre las empresas que apoyan a Velxio,
después de [Seeed Studio](/blog/posts/seeed-studio-partnership/),
[M5Stack](/blog/posts/m5stack-partnership/) y
[Pimoroni](/blog/posts/pimoroni-partnership/).

## Empecemos con el UNIHIKER

El UNIHIKER M10 es el ordenador de placa única de DFRobot para educación: una
pantalla táctil de 2.8 pulgadas al frente, un sistema Linux completo en su interior, Python como
primer lenguaje, y conectores de borde a los que una clase puede acoplar cosas
sin necesidad de una placa de prototipos. En Velxio arranca como lo que es, una pequeña máquina
Linux con pantalla.

![The DFRobot UNIHIKER M10 and the HuskyLens AI camera as they appear on the Velxio canvas](/blog/blog-shots/partners/dfrobot/feature-card.webp)

Abre
[velxio.dev/example/unihiker-system-time](https://velxio.dev/example/unihiker-system-time)
y pulsa Ejecutar. Este es el ejercicio de "hora del sistema" de DFRobot de su
wiki: un script de Python dibuja la fecha y un reloj en la pantalla integrada
y lo actualiza una vez por segundo. Nada de esto fue adaptado para el
simulador; el punto es que la lección que un profesor ya utiliza funciona tal como
se publicó. A partir de ahí, los otros ejemplos del UNIHIKER van a donde va una
clase: un [semáforo](https://velxio.dev/example/unihiker-traffic-light)
en los pads de borde, un
[piano digital](https://velxio.dev/example/unihiker-digital-piano),
un [cielo estrellado que puedes tocar](https://velxio.dev/example/unihiker-starry-sky),
y un
[hogar inteligente IoT](https://velxio.dev/example/unihiker-iot-smart-home)
que informa al panel de SIoT, tal como lo enseña la wiki.

Una nota sobre los planes: el UNIHIKER ejecuta un invitado Linux completo, que es más pesado
que las placas de navegador, por lo que necesita un plan de pago de Velxio. Todo lo demás
en este artículo, los sensores y el HuskyLens en un Arduino Uno o ESP32,
se ejecuta en el plan gratuito.

## Un latido con el que puedes discutir

El ejemplo de ECG Gravity es el que hay que mostrar primero a alguien. Sin cables, se
abre con un front-end de frecuencia cardíaca AD8232 conectado a un Uno, y un LED
rojo que parpadea en cada pico R, un pulso que puedes ver en la placa.
Luego arrastra el deslizador de BPM de 40 a 180 y observa cómo el LED sigue el ritmo mientras
el monitor serie imprime la frecuencia cardíaca calculada.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/dfr-ecg-beat-led"
          title="Simulación en vivo: ECG de DFRobot, un LED que late con el corazón" loading="lazy" allowfullscreen></iframe>
</div>

Ese deslizador es toda la idea de los sensores simulados. En un escritorio, probar
tu alarma de taquicardia significa encontrar a una persona cuyo corazón late a 180 pulsaciones
por minuto. En Velxio significa arrastrar un control, y el
[ejemplo de alarma](https://velxio.dev/example/dfr-ecg-alarm) hace exactamente
eso: umbrales, histéresis, la lógica que realmente tendrías que
acertar antes de que este tipo de circuito sea útil.

## La línea Gravity, seis sensores incluidos

![Seis módulos DFRobot Gravity en el lienzo de Velxio: C4001 mmWave, reconocimiento de voz DF2301Q, ECG AD8232, CO MQ7, el kit de pH y la sonda de humedad del suelo](/blog/blog-shots/partners/dfrobot/gravity-family.webp)

Cada uno de estos está en el selector de componentes hoy, cada uno con su propio
control físico:

- **Sensor de presencia mmWave C4001.** Radar, no un PIR: ve presencia,
  distancia y dirección. Los ejemplos cubren una
  [lectura de presencia](https://velxio.dev/example/dfr-c4001-presence), una
  [luz nocturna](https://velxio.dev/example/dfr-c4001-nightlight),
  [zonas de distancia](https://velxio.dev/example/dfr-c4001-zones) y
  [detección de acercamiento o alejamiento](https://velxio.dev/example/dfr-c4001-direction).
- **ECG AD8232**, como arriba: cuatro ejemplos desde una
  [traza del plotter serie](https://velxio.dev/example/dfr-ecg-plotter) hasta la
  [alarma](https://velxio.dev/example/dfr-ecg-alarm).
- **Monóxido de carbono MQ7.** Desde una
  [lectura cruda](https://velxio.dev/example/dfr-mq7-read) hasta una
  [lectura calibrada en ppm](https://velxio.dev/example/dfr-mq7-ppm) y un
  [medidor de calidad del aire de tres LED](https://velxio.dev/example/dfr-mq7-levels)
  y una [alarma de 200 ppm](https://velxio.dev/example/dfr-mq7-alarm).
- **Kit de pH analógico.** Una [lectura](https://velxio.dev/example/dfr-ph-read),
  un [guardián de rango para acuarios](https://velxio.dev/example/dfr-ph-guard), una
  [flecha de tendencia](https://velxio.dev/example/dfr-ph-trend) y un
  [controlador de dosificación de dos bombas](https://velxio.dev/example/dfr-ph-dosing),
  que es un problema de control genuinamente complicado en veinte líneas.
- **Sonda de humedad del suelo.** [Riego por umbral](https://velxio.dev/example/dfr-soil-threshold),
  un [porcentaje calibrado con gráfico de barras](https://velxio.dev/example/dfr-soil-percent),
  [auto-riego con histéresis](https://velxio.dev/example/dfr-soil-pump)
  y una [lectura en milivoltios para ESP32](https://velxio.dev/example/dfr-soil-esp32).
- **Reconocimiento de voz sin conexión DF2301Q.** El módulo que escucha
  "hola robot" sin una nube detrás. En la
  [luz controlada por voz](https://velxio.dev/example/unihiker-voice-light)
  escribes o eliges la frase y el módulo reacciona como lo haría el real
  al escucharla.

## HuskyLens, una cámara de IA que aprende

![El DFRobot HuskyLens en el lienzo de Velxio, con su pantalla, conector Gravity y botón de aprendizaje](/blog/blog-shots/partners/dfrobot/huskylens.webp)

El HuskyLens es la cámara de DFRobot con la red neuronal integrada: reconoce
caras, objetos, colores y líneas, y lo enseñas pulsando su botón de aprendizaje.
En Velxio conserva esa personalidad. Le alimentas
escenas, informa de lo que ve a través de I2C o UART, y la propia
biblioteca de Arduino de DFRobot habla con él sin modificaciones; ambos
[ejemplos oficiales de DFRobot](https://velxio.dev/example/dfr-huskylens-official-i2c)
se ejecutan tal como se publicaron. La galería se basa en eso con un
[recibidor de puerta con reconocimiento facial](https://velxio.dev/example/dfr-huskylens-greeter),
un [servo panorámico que sigue al objeto](https://velxio.dev/example/dfr-huskylens-servo)
y una [señal de dirección para seguir líneas](https://velxio.dev/example/dfr-huskylens-line),
que es la mayor parte de un robot antes de tener un robot.

## Trabajando con DFRobot

DFRobot apoyó este trabajo y proporcionó el hardware, y su cultura de
documentación hizo gran parte del resto: cada módulo Gravity tiene una
página wiki pública con el protocolo detallado, y las lecciones del UNIHIKER están
escritas paso a paso. Cuando una empresa documenta el hardware de forma tan
exhaustiva, "hacer que la simulación coincida con la documentación" se convierte en una
afirmación comprobable, y sus bibliotecas ejecutándose sin modificaciones es la prueba.

Queremos agradecer al equipo de DFRobot por tratar un simulador de navegador como un
lugar real para que su hardware viva. Para un tema como los sensores, esto
importa más de lo habitual: una clase puede calibrar un controlador de pH sin
líquidos sobre la mesa, y alguien que decida si un C4001 encaja en su
proyecto puede averiguarlo a coste cero.

El hardware físico está en [dfrobot.com](https://www.dfrobot.com/?tracking=rzqVux), y
la wiki que siguen estos ejemplos está en
[wiki.dfrobot.com](https://wiki.dfrobot.com/).

*Los enlaces a la tienda de DFRobot de esta página son de afiliado: si compras a través de ellos, Velxio recibe una pequeña comisión sin coste extra para ti, y eso ayuda a mantener el simulador gratuito.*

## Todos los ejemplos de DFRobot en la galería

Cada enlace abre el proyecto listo para ejecutarse.

**UNIHIKER M10** (plan de pago)

- [Reloj del sistema en la pantalla](https://velxio.dev/example/unihiker-system-time)
- [Hola en la pantalla integrada](https://velxio.dev/example/unihiker-hello-gui)
- [Parpadeo de un LED en el pin de borde 2](https://velxio.dev/example/unihiker-blink-p2)
- [Semáforo en los pads de borde 0/1/2](https://velxio.dev/example/unihiker-traffic-light)
- [Botones A/B + zumbador](https://velxio.dev/example/unihiker-buttons-buzzer)
- [Piano digital](https://velxio.dev/example/unihiker-digital-piano)
- [Maestro de emoticonos](https://velxio.dev/example/unihiker-emoticon-master)
- [Cielo estrellado (toca la pantalla)](https://velxio.dev/example/unihiker-starry-sky)
- [Luz controlada por voz con IA](https://velxio.dev/example/unihiker-voice-light)
- [Telémetro ultrasónico](https://velxio.dev/example/unihiker-ultrasonic-range)
- [Control de motor servo](https://velxio.dev/example/unihiker-servo-control)
- [Monitor de temperatura y humedad](https://velxio.dev/example/unihiker-temp-humidity)
- [Hogar inteligente IoT (SIoT)](https://velxio.dev/example/unihiker-iot-smart-home)

**HuskyLens**

- [Ejemplo oficial I2C de DFRobot](https://velxio.dev/example/dfr-huskylens-official-i2c)
- [Ejemplo oficial UTILITIES de DFRobot](https://velxio.dev/example/dfr-huskylens-official-utilities)
- [Leer el objeto detectado (I2C)](https://velxio.dev/example/dfr-huskylens-track)
- [Recibidor de puerta con reconocimiento facial](https://velxio.dev/example/dfr-huskylens-greeter)
- [Servo panorámico que sigue al objeto](https://velxio.dev/example/dfr-huskylens-servo)
- [Señal de dirección para seguir líneas](https://velxio.dev/example/dfr-huskylens-line)
- [Controlar la pantalla: algoritmos, aprendizaje, texto personalizado](https://velxio.dev/example/dfr-huskylens-screen)
- [Fotos y capturas de pantalla en la tarjeta TF](https://velxio.dev/example/dfr-huskylens-photo)
- [Modo UART (TX0/RX0)](https://velxio.dev/example/dfr-huskylens-uart)

**Sensores Gravity**

- [ECG: traza en el plotter serie](https://velxio.dev/example/dfr-ecg-plotter)
- [ECG: medir la frecuencia cardíaca](https://velxio.dev/example/dfr-ecg-bpm)
- [ECG: un LED que late con el corazón](https://velxio.dev/example/dfr-ecg-beat-led)
- [ECG: alarma de taquicardia / bradicardia](https://velxio.dev/example/dfr-ecg-alarm)
- [C4001: presencia mmWave (I2C)](https://velxio.dev/example/dfr-c4001-presence)
- [C4001: luz nocturna de presencia](https://velxio.dev/example/dfr-c4001-nightlight)
- [C4001: zonas de distancia](https://velxio.dev/example/dfr-c4001-zones)
- [C4001: acercamiento o alejamiento](https://velxio.dev/example/dfr-c4001-direction)
- [MQ7: leer nivel de CO](https://velxio.dev/example/dfr-mq7-read)
- [MQ7: lectura calibrada en ppm](https://velxio.dev/example/dfr-mq7-ppm)
- [MQ7: medidor de calidad del aire de tres LED](https://velxio.dev/example/dfr-mq7-levels)
- [MQ7: alarma de CO a 200 ppm](https://velxio.dev/example/dfr-mq7-alarm)
- [pH: leer valor de pH](https://velxio.dev/example/dfr-ph-read)
- [pH: guardián de rango para acuarios](https://velxio.dev/example/dfr-ph-guard)
- [pH: lectura suavizada con flecha de tendencia](https://velxio.dev/example/dfr-ph-trend)
- [pH: controlador de dosificación de dos bombas](https://velxio.dev/example/dfr-ph-dosing)
- [Humedad del suelo: umbral de riego](https://velxio.dev/example/dfr-soil-threshold)
- [Humedad del suelo: porcentaje calibrado + gráfico de barras](https://velxio.dev/example/dfr-soil-percent)
- [Humedad del suelo: auto-riego con histéresis](https://velxio.dev/example/dfr-soil-pump)
- [Humedad del suelo: lectura en milivoltios para ESP32](https://velxio.dev/example/dfr-soil-esp32)

El pinout y las capacidades del UNIHIKER están en la referencia de la placa:
[UNIHIKER M10](https://velxio.dev/docs/boards/reference/unihiker-m10/).
