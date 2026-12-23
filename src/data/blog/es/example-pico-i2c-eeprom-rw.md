---
author: Velxio
pubDatetime: 2026-06-12T05:02:44Z
title: "Lectura/Escritura de EEPROM I2C con Pico: Simula Memoria No Volátil en tu Navegador"
translationKey: example-pico-i2c-eeprom-rw
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - eeprom
  - arduino
  - simulación
  - embebido
description: "Una guía paso a paso para simular la lectura/escritura de una EEPROM I2C con la Raspberry Pi Pico en Velxio, incluyendo cableado del circuito, análisis del código y consejos de depuración."
ogImage: "/blog/blog-shots/examples/pico-i2c-eeprom-rw/circuit-2026-12.webp"
---
## Introducción

¿Alguna vez has querido almacenar datos que sobrevivan a un corte de corriente? En los sistemas embebidos, la EEPROM (Memoria de Solo Lectura Programable y Borrable Eléctricamente) es la opción ideal para el almacenamiento no volátil. Hoy simularemos una operación de lectura/escritura de una EEPROM I2C usando la Raspberry Pi Pico, todo dentro de tu navegador con Velxio. ¡No se necesita hardware!

Escribiremos unos pocos bytes en la EEPROM, los leeremos de vuelta y verificaremos que coincidan. En el proceso, aprenderás sobre el protocolo I2C, la librería Wire y cómo depurar la salida serie. ¡Vamos allá!

## Recorrido del Circuito

Abre el ejemplo en Velxio y verás el circuito en el lienzo. Los componentes principales son:

- **Raspberry Pi Pico** (el microcontrolador)
- **EEPROM 24C01** (el chip de memoria): guarda 128 bytes y su dirección en el bus I2C es `0x50`

![Diagrama del circuito pico-i2c-eeprom-rw en el lienzo del simulador de Velxio](/blog/blog-shots/examples/pico-i2c-eeprom-rw/circuit-2026-12.webp)

### Detalles del Cableado

| Desde                  | Hasta      | Color del cable   |
|------------------------|------------|-------------------|
| Pico GP4               | EEPROM SDA | Azul (#2196f3)    |
| Pico GP5               | EEPROM SCL | Naranja (#ff9800) |
| Pico 3V3               | EEPROM VCC | Rojo (#ff0000)    |
| Pico GND.1             | EEPROM GND | Negro (#000000)   |
| EEPROM A0, A1, A2 y WP | EEPROM GND | Negro (#000000)   |

GP4 y GP5 son los pines que la librería `Wire` usa por defecto en la Pico: SDA lleva los datos y SCL, el reloj. La última fila son cuatro cables, uno por pin; en el lienzo se superponen a lo largo de los bordes del chip.

> **Nota:** A0, A1 y A2 fijan los tres últimos bits de la dirección I2C del chip: con los tres conectados a GND, es `0x50`. WP es el pin de protección contra escritura: conectado a GND, el chip acepta escrituras.

## Análisis del Código

Analicemos el sketch de Arduino. El código usa la librería `Wire` para comunicarse a través de I2C.

### Includes y Definiciones

```cpp
// Raspberry Pi Pico — I2C EEPROM Read/Write
// Writes data to the 24C01 EEPROM at 0x50 (SDA = GP4, SCL = GP5) and reads it back

#include <Wire.h>

#define EEPROM_ADDR 0x50
```

Incluimos la librería Wire y definimos la dirección I2C de la EEPROM como `0x50`. Es la dirección de una 24C01 con A0, A1 y A2 conectados a GND.

### Funciones Auxiliares

```cpp
void eepromWrite(byte memAddr, byte data) {
  Wire.beginTransmission(EEPROM_ADDR);
  Wire.write(memAddr);
  Wire.write(data);
  Wire.endTransmission();
  delay(5);  // EEPROM write cycle
}

byte eepromRead(byte memAddr) {
  Wire.beginTransmission(EEPROM_ADDR);
  Wire.write(memAddr);
  Wire.endTransmission();
  Wire.requestFrom(EEPROM_ADDR, 1);
  return Wire.available() ? Wire.read() : 0xFF;
}
```

- **`eepromWrite`**: Envía la dirección de memoria seguida del byte de datos. El `delay(5)` le da tiempo a la EEPROM para terminar su ciclo de escritura interno (hasta 5 ms).
- **`eepromRead`**: Primero envía la dirección de memoria (una "escritura ficticia"), luego solicita un byte de la EEPROM. Devuelve el byte o `0xFF` si no hay nada disponible.

### Setup

```cpp
void setup() {
  Serial.begin(115200);
  delay(500);
  Wire.begin();
  Serial.println("=== Pico I2C EEPROM Test ===");
  Serial.println();

  // Write 8 bytes
  Serial.println("Writing 8 bytes...");
  byte testData[] = { 0xDE, 0xAD, 0xBE, 0xEF, 0xCA, 0xFE, 0xBA, 0xBE };
  for (int i = 0; i < 8; i++) {
    eepromWrite(i, testData[i]);
    Serial.print("  [");
    Serial.print(i);
    Serial.print("] = 0x");
    if (testData[i] < 16) Serial.print('0');
    Serial.println(testData[i], HEX);
  }
  Serial.println();

  // Read back
  Serial.println("Reading back...");
  int pass = 0;
  for (int i = 0; i < 8; i++) {
    byte val = eepromRead(i);
    Serial.print("  [");
    Serial.print(i);
    Serial.print("] = 0x");
    if (val < 16) Serial.print('0');
    Serial.print(val, HEX);
    if (val == testData[i]) {
      Serial.println(" OK");
      pass++;
    } else {
      Serial.print(" FAIL (expected 0x");
      Serial.print(testData[i], HEX);
      Serial.println(")");
    }
  }

  Serial.println();
  Serial.print("Result: ");
  Serial.print(pass);
  Serial.println("/8 passed");
}
```

- Inicializa el puerto serie a 115200 baudios y el bus I2C con `Wire.begin()`.
- Escribe 8 bytes (`0xDE, 0xAD, 0xBE, 0xEF, 0xCA, 0xFE, 0xBA, 0xBE`) en las direcciones 0–7.
- Lee de vuelta cada dirección y la compara con los datos originales. Imprime "OK" o "FAIL".
- Finalmente imprime el número de pruebas superadas.

### Loop

```cpp
void loop() {
  delay(10000);
}
```

No hay nada que hacer repetidamente: la prueba se ejecuta una vez en `setup()`. El bucle solo añade un retardo para mantener visible la salida serie.

## Conceptos Clave

- **Protocolo I2C**: Un bus serie de dos hilos (SDA, SCL) para la comunicación entre microcontroladores y periféricos. Cada dispositivo tiene una dirección única.
- **Librería Wire**: La librería integrada de Arduino para I2C. `beginTransmission()`, `write()`, `endTransmission()`, `requestFrom()` y `read()` son las funciones principales.
- **Direccionamiento de EEPROM**: La 24C01 guarda 128 bytes, en las direcciones `0x00` a `0x7F`. Escribimos un byte de dirección de memoria antes de los datos.
- **Retardo del Ciclo de Escritura**: Las EEPROM necesitan unos milisegundos para almacenar datos. El `delay(5)` asegura que la escritura se complete antes de la siguiente operación.

## Errores Comunes y Consejos de Depuración

1. **Dirección I2C Incorrecta**: Verifica la dirección de la EEPROM. Las direcciones comunes son `0x50` a `0x57` (dependiendo de los pines A0/A1/A2).
2. **Resistencias de Pull‑up Faltantes**: En hardware real, SDA y SCL necesitan resistencias de pull‑up (de unos 4.7 kΩ), y una 24C01 suelta no las trae: conecta una entre SDA y 3V3 y otra entre SCL y 3V3. En Velxio el bus funciona sin dibujarlas.
3. **Velocidad de Transmisión del Monitor Serie**: Asegúrate de que el monitor serie esté configurado a **115200 baudios**. Una discrepancia produce caracteres sin sentido.
4. **Temporización del Ciclo de Escritura**: En un chip real, si omites el `delay(5)`, el siguiente byte llega cuando la EEPROM todavía está guardando el anterior, y se pierde. La 24C01 simulada guarda cada byte al instante, así que en Velxio la prueba pasa en los dos casos.
5. **Los Ocho Bytes Dan FAIL**: La EEPROM no responde, así que `eepromRead` devuelve `0xFF` cada vez. Comprueba que SDA va a GP4 y SCL a GP5, que el chip tiene alimentación (3V3 y GND) y que has iniciado sesión en Velxio.

## Extensiones Sugeridas

- **Almacenar y recuperar datos de sensores**: Lee un sensor de temperatura y guarda el último valor en la EEPROM.
- **Añadir un botón**: Usa un pulsador para activar una lectura o escritura.
- **Llenar todo el chip**: Modifica el código para escribir y comprobar los 128 bytes.
- **Usar la EEPROM para configuración**: Almacena valores de calibración o ajustes de usuario.

## ¡Pruébalo Tú Mismo!

¿Listo para experimentar? Abre el ejemplo en vivo en Velxio:

[**Lanzar Lectura/Escritura de EEPROM I2C con Pico**](https://velxio.dev/examples/pico-i2c-eeprom-rw)

Inicia sesión en Velxio (basta con una cuenta gratuita) y haz clic en el botón **Ejecutar** de la barra de herramientas del editor para compilar y simular. La 24C01 es un chip personalizado, y Velxio solo compila esos chips para quienes han iniciado sesión: sin cuenta, la prueba termina en `Result: 0/8 passed`.

![Barra de herramientas del editor de Velxio con controles de compilación y ejecución](/blog/blog-shots/static/editor-toolbar.webp)

Observa la salida serie en la consola. Los 8 bytes deberían volver tal como se escribieron:

```text
Reading back...
  [0] = 0xDE OK
  [1] = 0xAD OK
  [2] = 0xBE OK
  [3] = 0xEF OK
  [4] = 0xCA OK
  [5] = 0xFE OK
  [6] = 0xBA OK
  [7] = 0xBE OK

Result: 8/8 passed
```

El chip simulado empieza vacío cada vez que cambias el sketch o pulsas **Reiniciar**. Una 24C01 real conserva sus bytes aunque se quede sin alimentación.

Usa la barra de herramientas del lienzo para hacer zoom, desplazarte e inspeccionar el circuito.

![Barra de herramientas del lienzo de Velxio sobre la ventana de simulación](/blog/blog-shots/static/canvas-toolbar.webp)

¿Necesitas añadir más componentes? Abre el selector de componentes para explorar las piezas.

![Selector de componentes de Velxio modal explorando piezas por categoría](/blog/blog-shots/static/component-picker.webp)

¡Feliz simulación!
