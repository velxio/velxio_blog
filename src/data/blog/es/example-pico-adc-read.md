---
author: Velxio
pubDatetime: 2026-06-14T05:02:33Z
title: "Lectura de sensores analógicos en Raspberry Pi Pico con Velxio"
translationKey: example-pico-adc-read
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - adc
  - lectura-analógica
  - sensor-de-temperatura
  - potenciómetro
  - arduino
  - principiante
description: "Un tutorial para principiantes sobre el uso del ADC de la Raspberry Pi Pico para leer entradas analógicas y el sensor de temperatura interno, con explicaciones del circuito y el código."
ogImage: "/blog/blog-shots/examples/pico-adc-read/circuit-2026-12.webp"
---
## Introducción

¡Bienvenido a otro tutorial práctico en el blog de Velxio! Hoy nos adentramos en el **ADC (Convertidor Analógico-Digital) de la Raspberry Pi Pico**. La Pico es una placa pequeña pero potente, y una de sus características más interesantes es la capacidad de leer voltajes analógicos, perfecta para sensores, potenciómetros y más. En este ejemplo leeremos dos potenciómetros, veremos qué da una entrada analógica sin nada conectado y aprenderemos a leer el sensor de temperatura interno. Todo esto se ejecuta directamente en tu navegador con la simulación de precisión SPICE de Velxio.

![Diagrama del circuito de pico-adc-read en el lienzo del simulador de Velxio](/blog/blog-shots/examples/pico-adc-read/circuit-2026-12.webp)

## Explicación del circuito

Veamos el circuito. Tenemos una Raspberry Pi Pico conectada a dos potenciómetros.

### Componentes

- **Raspberry Pi Pico**: El cerebro de la operación.
- **Potenciómetro A0** (pot-a0): Conectado a GPIO26 (A0). Su terminal central (SIG) va a A0, VCC a 3.3V y GND a tierra.
- **Potenciómetro A1** (pot-a1): Conectado a GPIO27 (A1). Mismo cableado: SIG a A1, VCC a 3.3V, GND a tierra.

### Detalles del cableado

- **A0 (GP26)** está conectado al pin SIG de pot-a0 mediante un cable azul (`#4488ff`).
- **A1 (GP27)** está conectado al pin SIG de pot-a1 mediante un cable verde (`#44cc44`).
- **A2 (GP28)** no tiene nada conectado, aunque el sketch también lo lee.
- Ambos potenciómetros comparten la línea de 3.3V (cables rojos) y tierra (cables negros) de la Pico.

Nota: Los pines ADC de la Pico toleran 3.3V, por lo que usamos la fuente de 3.3V. Los potenciómetros actúan como divisores de tensión, proporcionando un voltaje variable de 0 a 3.3V en su terminal central.

## Explicación del código

Ahora examinemos el código. Está escrito en C++ estilo Arduino para la Raspberry Pi Pico.

```cpp
// Raspberry Pi Pico — ADC Read Test
// Reads analog values from A0-A2 (GPIO26-28) and the internal temp sensor

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("=== Pico ADC Read ===");
  Serial.println("A0=GP26  A1=GP27  A2=GP28  Temp=internal");
  Serial.println("12-bit resolution (0-4095), 3.3V ref");
  Serial.println();

  analogReadResolution(12);
}

void loop() {
  int a0 = analogRead(A0);
  int a1 = analogRead(A1);
  int a2 = analogRead(A2);

  // Internal temperature sensor on channel 4
  // T = 27 - (V - 0.706) / 0.001721
  int tempRaw = analogRead(A3);  // Channel 4 mapped to A3 by Pico core
  float voltage = tempRaw * 3.3f / 4095.0f;
  float tempC = 27.0f - (voltage - 0.706f) / 0.001721f;

  Serial.print("A0: ");
  Serial.print(a0);
  Serial.print("  A1: ");
  Serial.print(a1);
  Serial.print("  A2: ");
  Serial.print(a2);
  Serial.print("  Temp: ");
  Serial.print(tempC, 1);
  Serial.println(" C");

  delay(1000);
}
```

### Puntos clave

- **`analogReadResolution(12)`**: Hace que `analogRead()` devuelva los 12 bits del ADC de la Pico (0-4095). Sin esta línea, el núcleo de Arduino para la Pico devuelve solo 10 bits (0-1023).
- **`analogRead(A0)`**: Lee el voltaje en GPIO26 (A0). El núcleo de la Pico mapea A0 a GPIO26, A1 a GPIO27, A2 a GPIO28 y A3 a GPIO29. Según el comentario del sketch, A3 es el sensor de temperatura, pero no lo es: en la placa Pico, GPIO29 mide el voltaje de alimentación (VSYS dividido entre tres).
- **Cálculo de temperatura**: El sensor interno genera un voltaje que baja a medida que el chip se calienta. La fórmula `T = 27 - (V - 0.706) / 0.001721` convierte el voltaje a grados Celsius. La constante 0.706V es el voltaje a 27°C y 0.001721 V/°C es la pendiente. En este sketch la fórmula recibe el voltaje de A3 y no el del sensor, así que la temperatura que imprime no tiene sentido. Para leer el sensor real, que está en el canal 4 del ADC, cambia las tres líneas que calculan `tempRaw`, `voltage` y `tempC` por esta: `float tempC = analogReadTemp();`.
- **Salida serie**: Los resultados se imprimen cada segundo.

Al ejecutar el sketch, el Monitor Serie muestra esto:

```text
=== Pico ADC Read ===
A0=GP26  A1=GP27  A2=GP28  Temp=internal
12-bit resolution (0-4095), 3.3V ref

A0: 0  A1: 0  A2: 2048  Temp: -521.8 C
A0: 0  A1: 0  A2: 2048  Temp: -521.8 C
```

Los dos potenciómetros empiezan en cero. Gira uno arrastrándolo con el ratón mientras corre la simulación y su número subirá hasta 4095. A2 se queda en 2048, porque no tiene nada conectado. Los -521.8 C son la temperatura equivocada que explicamos arriba: con `analogReadTemp()` pasan a ser unos 27 C.

## Conceptos clave

- **Resolución del ADC**: El ADC de la Pico es de 12 bits, lo que significa que puede representar 4096 niveles de voltaje discretos (de 0 a 4095). El voltaje de referencia es de 3.3V, por lo que cada paso es de aproximadamente 0.8 mV.
- **Analógico vs Digital**: Los potenciómetros proporcionan un voltaje que varía de forma continua; el ADC lo convierte en un número digital.
- **Sensor de temperatura interno**: Una función útil para monitorizar la temperatura del chip sin componentes externos.
- **Divisor de tensión**: El potenciómetro actúa como un divisor de tensión, dando una fracción del voltaje de alimentación.

## Errores comunes y consejos de depuración

- **Mapeo de pines incorrecto**: Recuerda que A0 es GPIO26, A1 es GPIO27 y A2 es GPIO28. El sensor de temperatura interno no está en ningún pin: léelo con `analogReadTemp()`, no con `analogRead(A3)`.
- **Pines flotantes**: Si el terminal central de un potenciómetro está desconectado, la lectura del ADC puede ser aleatoria. Asegúrate siempre de una conexión sólida. En este circuito, A2 es un pin flotante: Velxio muestra siempre 2048, pero en una placa real el número va cambiando.
- **Monitor serie**: Se abre solo al ejecutar el sketch, y el icono de pantalla que está encima del lienzo (**Alternar monitor serie**) lo muestra o lo oculta. El sketch imprime a 115200 baudios: deja la velocidad del monitor en **Auto** o elige 115200.
- **Lecturas siempre en 0**: A0 y A1 imprimen 0 hasta que giras los potenciómetros, así que un cero nada más ejecutar el sketch no es un fallo del cableado.

## Extensiones sugeridas

- **Añadir un tercer potenciómetro**: Conecta un tercer potenciómetro a GPIO28 (A2), con VCC a 3.3V y GND a tierra. El sketch ya lee e imprime A2, así que el código no cambia.
- **Encender el LED de la placa**: Añade `pinMode(LED_BUILTIN, OUTPUT);` en `setup()` y `digitalWrite(LED_BUILTIN, a0 > 2048);` en `loop()`, después de las lecturas. El LED de la propia Pico (GP25) se enciende cuando el primer potenciómetro pasa de la mitad.
- **Imprimir voltios**: Imprime `a0 * 3.3f / 4095.0f` junto a la primera lectura para ver el voltaje del terminal central, de 0 a 3.3V.
- **Usar sensores externos**: Reemplaza los potenciómetros por un sensor de luz y uno de temperatura. El selector de componentes tiene los dos con salida analógica: conecta AO del **Photoresistor Sensor** y OUT del **NTC Temperature Sensor** donde estaban los pines SIG, y el mismo sketch los lee.

## ¡Pruébalo tú mismo!

¿Listo para experimentar? Abre el ejemplo en vivo en Velxio y empieza a modificar el circuito o el código. Haz clic en el enlace de abajo para lanzar la simulación directamente en tu navegador.

[**Lanzar el ejemplo de lectura ADC de la Pico en Velxio**](https://velxio.dev/examples/pico-adc-read)

¡Feliz experimentación!
