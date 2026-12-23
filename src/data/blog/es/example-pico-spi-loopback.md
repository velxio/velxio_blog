---
author: Velxio
pubDatetime: 2026-06-13T05:02:50Z
title: "Bucle de retorno SPI en Pico: Prueba la comunicación serie de tu RP2040"
translationKey: example-pico-spi-loopback
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - spi
  - bucle-de-retorno
  - comunicación
  - arduino
description: "Una guía paso a paso para construir y probar un bucle de retorno SPI en la Raspberry Pi Pico usando el simulador en navegador de Velxio. Incluye cableado del circuito, explicación del código y consejos de depuración."
ogImage: "/blog/blog-shots/examples/pico-spi-loopback/circuit-2026-12.webp"
---
## Introducción

SPI (Interfaz Periférica Serie) es un protocolo de comunicación serie síncrono ampliamente utilizado para conectar microcontroladores a sensores, pantallas y otros periféricos. En este tutorial, construiremos una prueba simple de bucle de retorno SPI en la Raspberry Pi Pico usando el simulador en navegador de Velxio. La Pico enviará cinco bytes a través de SPI0, y un solo cable entre su pin MOSI y su pin MISO le devolverá cada uno al instante. Esta es una excelente manera de verificar que el hardware SPI y el cableado funcionan correctamente antes de pasar a proyectos más complejos.

![Diagrama del circuito pico-spi-loopback en el lienzo del simulador Velxio](/blog/blog-shots/examples/pico-spi-loopback/circuit-2026-12.webp)

## Explicación del Circuito

Veamos los componentes y el cableado de este circuito.

### Componentes

- **Raspberry Pi Pico** (el cerebro de la operación)
- **Un cable puente**, naranja en el simulador, que une el pin MOSI (GP19) con el pin MISO (GP16)

### Cableado

Los pines SPI0 de la Pico se asignan de la siguiente manera:
- **MOSI (Salida Maestro Entrada Esclavo)**: GP19, pin físico 25 (SPI0 TX en el diagrama de pines de la Pico)
- **MISO (Entrada Maestro Salida Esclavo)**: GP16, pin físico 21 (SPI0 RX)
- **SCK (Reloj Serie)**: GP18, pin físico 24, sin nada conectado en esta prueba
- **CS (Selección de Chip)**: GP17, pin físico 22, no se usa en esta prueba de bucle de retorno

Solo hay que conectar un cable: el naranja (`#ff8800`), de GP19 a GP16. Los dos extremos están en la misma placa, así que el circuito no necesita nada más, ni siquiera un cable a tierra.

Esta configuración simple cierra el bucle: todo lo que la Pico envía por MOSI le vuelve enseguida por MISO.

## Explicación del Código

Este es el sketch completo de Arduino para la Pico:

```cpp
// Raspberry Pi Pico — SPI Loopback Test
// Sends bytes over SPI0 and reads the loopback response
// Default SPI0 pins: MISO=GP16, MOSI=GP19, SCK=GP18, CS=GP17

#include <SPI.h>

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("=== Pico SPI Loopback Test ===");
  Serial.println("SPI0: MISO=GP16, MOSI=GP19, SCK=GP18");
  Serial.println();

  SPI.begin();
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE0));

  // Send test bytes
  byte testBytes[] = {0x55, 0xAA, 0xFF, 0x00, 0x42};
  int count = sizeof(testBytes);

  Serial.println("Sending bytes and reading loopback:");
  for (int i = 0; i < count; i++) {
    byte rxByte = SPI.transfer(testBytes[i]);
    Serial.print("  TX: 0x");
    if (testBytes[i] < 16) Serial.print('0');
    Serial.print(testBytes[i], HEX);
    Serial.print("  RX: 0x");
    if (rxByte < 16) Serial.print('0');
    Serial.print(rxByte, HEX);
    Serial.print("  ");
    Serial.println(rxByte == testBytes[i] ? "MATCH" : "DIFFER");
  }

  SPI.endTransaction();
  Serial.println();
  Serial.println("SPI test complete.");
}

void loop() {
  delay(10000);
}
```

### Cómo Funciona

1. **Configuración Serie**: Iniciamos la comunicación serie a 115200 baudios para imprimir los resultados en el Monitor Serie.
2. **Inicialización SPI**: `SPI.begin()` inicializa el periférico SPI0. `SPI.beginTransaction()` configura el bus con una velocidad de reloj de 1 MHz, orden de datos MSB primero y modo SPI 0 (CPOL=0, CPHA=0).
3. **Datos de Prueba**: Definimos un array de cinco bytes de prueba: `0x55`, `0xAA`, `0xFF`, `0x00` y `0x42`. Estos cubren bits alternados, todos unos, todos ceros y un patrón mixto.
4. **Transferencia en Bucle de Retorno**: Para cada byte, llamamos a `SPI.transfer()`. La función envía un byte por MOSI y, al mismo tiempo, recibe otro por MISO. Como el cable une los dos pines, el byte recibido debería coincidir con el byte enviado.
5. **Visualización de Resultados**: El sketch imprime los bytes transmitidos (TX) y recibidos (RX) en hexadecimal, junto con un estado de "MATCH" (COINCIDENCIA) o "DIFFER" (DIFERENCIA).
6. **Limpieza**: `SPI.endTransaction()` libera el bus SPI.

Al ejecutar el sketch, el Monitor Serie muestra esto:

```text
=== Pico SPI Loopback Test ===
SPI0: MISO=GP16, MOSI=GP19, SCK=GP18

Sending bytes and reading loopback:
  TX: 0x55  RX: 0x55  MATCH
  TX: 0xAA  RX: 0xAA  MATCH
  TX: 0xFF  RX: 0xFF  MATCH
  TX: 0x00  RX: 0x00  MATCH
  TX: 0x42  RX: 0x42  MATCH

SPI test complete.
```

## Conceptos Clave

- **Protocolo SPI**: SPI es un protocolo síncrono full-duplex con un maestro (la Pico) y uno o más esclavos. Utiliza cuatro cables: MOSI, MISO, SCK y CS (selección de chip). En esta prueba de bucle de retorno, solo MOSI y MISO están cableados: la Pico sigue sacando su reloj por GP18, pero no hay un segundo chip que lo use ni que haya que seleccionar.
- **Bucle de Retorno**: Conectar MOSI a MISO permite que el maestro reciba sus propios datos transmitidos. Esta es una prueba común para verificar que el hardware y el cableado SPI funcionan correctamente.
- **Modos SPI**: El modo (0, 1, 2 o 3) define la polaridad y fase del reloj. El modo 0 (CPOL=0, CPHA=0) es el más común.
- **Velocidad de Baudios**: La velocidad de baudios del monitor serie (115200) debe coincidir con la configuración de `Serial.begin()` en el sketch.

## Errores Comunes y Consejos de Depuración

- **Asignación Incorrecta de Pines**: El sketch no configura los pines SPI, así que `SPI.begin()` usa los predeterminados de la Pico: GP19 para MOSI y GP16 para MISO. En la placa, entre los dos están GP18, GND y GP17: cuenta los pines antes de conectar el cable. En Velxio, deja el ratón sobre un pin para ver su nombre.
- **Falta de Conexión a Tierra**: Este circuito no necesita cable a tierra, porque los dos pines están en la misma placa. En cuanto conectes otro dispositivo, une su GND con el GND de la Pico: sin una tierra común, uno no puede leer al otro de forma fiable.
- **El Monitor Serie No Muestra Salida**: El Monitor Serie se abre solo al ejecutar el sketch, y el icono de pantalla que está encima del lienzo (**Alternar monitor serie**) lo muestra o lo oculta. El sketch imprime a 115200 baudios: deja la velocidad del monitor en **Auto** o elige 115200.
- **La Salida Se Detiene Después de la Prueba**: La prueba se ejecuta una sola vez. Los bytes se envían en `setup()`, y `loop()` solo espera. Detén la simulación y vuelve a ejecutarla para repetir la prueba.
- **El Bucle de Retorno No Funciona**: Si una línea dice DIFFER, el cable no une GP19 con GP16. Sin nada conectado a MISO, Velxio lee 0xFF en cada byte, así que solo la línea de 0xFF dice MATCH, y por casualidad. En ese caso, una Pico real suele leer 0x00, porque sus pines arrancan con la resistencia pull-down interna activada, y entonces la línea que coincide por casualidad es la de 0x00.

## Extensiones Sugeridas

- **Romper el Bucle**: Detén la simulación, haz clic en el cable, elimínalo y vuelve a ejecutar el sketch. Ahora cuatro de las cinco líneas dicen DIFFER: así se ve una línea MISO cortada.
- **Usar un Modo SPI Diferente**: Cambia `SPI_MODE0` por `SPI_MODE1`, `SPI_MODE2` o `SPI_MODE3`. Las cinco líneas siguen diciendo MATCH, porque la Pico envía y lee con el mismo reloj. El modo importa cuando hay otro chip en el bus, ya que los dos tienen que usar el mismo.
- **Aumentar la Velocidad del Reloj**: Cambia `1000000` por `8000000` (8 MHz) o `16000000` (16 MHz). Con un cable tan corto, los bytes deberían seguir coincidiendo.
- **Enviar Tus Propios Bytes**: Añade valores a `testBytes`. El bucle `for` también los envía, porque `count` se calcula con `sizeof(testBytes)`.
- **Interactuar con un Dispositivo SPI Real**: Reemplaza el bucle de retorno con un sensor SPI (por ejemplo, un sensor de temperatura) y lee sus datos.

## Pruébalo Tú Mismo

¿Listo para construir este proyecto? Abre el ejemplo en vivo en Velxio y comienza a experimentar:

[**Abrir Pico SPI Loopback en Velxio**](https://velxio.dev/examples/pico-spi-loopback)

Usa la barra de herramientas del editor de Velxio para compilar y ejecutar el código, y abre el Monitor Serie para ver los resultados. La barra de herramientas del lienzo te permite hacer zoom y desplazar el circuito. Si necesitas añadir componentes, usa el selector de componentes.

![Barra de herramientas del editor de Velxio con controles de compilación y ejecución](/blog/blog-shots/static/editor-toolbar.webp)

![Barra de herramientas del lienzo de Velxio sobre la ventana de simulación](/blog/blog-shots/static/canvas-toolbar.webp)

![Modal del selector de componentes de Velxio navegando piezas por categoría](/blog/blog-shots/static/component-picker.webp)

¡Feliz construcción!
