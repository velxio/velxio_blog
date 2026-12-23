---
author: Velxio
pubDatetime: 2026-06-15T05:02:48Z
title: "Demo Multi-Protocolo Pico: Serial, I2C, SPI y ADC en RP2040"
translationKey: example-pico-multi-protocol
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - rp2040
  - i2c
  - spi
  - adc
  - serial
  - multi-protocolo
  - arduino
description: "Un tutorial completo que demuestra Serial, I2C, SPI y ADC en la Raspberry Pi Pico usando el simulador Velxio. Incluye recorrido del circuito, análisis de código y consejos de depuración."
ogImage: "/blog/blog-shots/examples/pico-multi-protocol/circuit-2026-12.webp"
---
## Introducción

¡Bienvenido a la **Demo Multi-Protocolo Pico**! En este tutorial, exploraremos cómo usar la Raspberry Pi Pico (RP2040) para comunicarse a través de múltiples protocolos simultáneamente: **Serial**, **I2C**, **SPI** y **ADC**. Este es un ejemplo avanzado que reúne varias habilidades clave para el desarrollo embebido. Construiremos el circuito en el simulador Velxio, escribiremos el código y repasaremos cada parte paso a paso.

![Diagrama del circuito pico-multi-protocolo en el lienzo del simulador Velxio](/blog/blog-shots/examples/pico-multi-protocol/circuit-2026-12.webp)

## Recorrido del Circuito

Veamos los componentes y el cableado. El circuito utiliza una Raspberry Pi Pico, varios periféricos y un cable puente:

- **Módulo de reloj DS3231 (rtc1)**: Un reloj de tiempo real (RTC) I2C en la dirección **0x68**. SDA se conecta a **GP4** (cable azul) y SCL a **GP5** (cable naranja). VCC va a 3V3, GND a GND.
- **EEPROM 24C01 (eeprom1)**: Una memoria I2C de 128 bytes en la dirección **0x50**. Comparte las dos líneas con el reloj: SDA en GP4 y SCL en GP5. VCC va a 3V3, GND a GND. Los pines de dirección A0, A1 y A2 van a GND, lo que fija la dirección en 0x50. WP (protección contra escritura) también va a GND, lo que permite escribir.
- **Potenciómetro (pot-adc)**: El pin de señal (SIG) se conecta a **A0** (GP26) con el cable morado. VCC va a 3V3, GND a GND.
- **LED verde (led-gpio)**: El ánodo (A) se conecta a **GP25** a través de una resistencia de 220 Ω: el cable verde va de GP25 a la resistencia, y uno rojo, de la resistencia al ánodo. GP25 es el pin del LED integrado de la Pico; en el lienzo, su cable sale del conector USB. El cátodo (C) va a GND.
- **Cable puente**: Un cable naranja corto une **GP19** (MOSI) con **GP16** (MISO), así que el puerto SPI lee lo mismo que envía.

Todos los componentes comparten una tierra común (cables negros). El reloj, la EEPROM y el potenciómetro se alimentan desde el pin 3V3 (cables rojos). El cableado es sencillo: usa los pines predeterminados de la Pico para I2C0 (GP4 y GP5) y SPI0 (GP16 y GP19), por lo que el código no tiene que nombrarlos.

## Análisis del Código

El código está escrito en Arduino C++ y utiliza las librerías `Wire` y `SPI`. Vamos a desglosarlo sección por sección.

### Configuración

```cpp
// Raspberry Pi Pico — Multi-Protocol Demo
// Tests Serial, I2C, SPI, and ADC all together

#include <Wire.h>
#include <SPI.h>

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.begin(115200);
  delay(500);

  Serial.println("==============================");
  Serial.println(" Pico Multi-Protocol Demo");
  Serial.println("==============================");
  Serial.println();
```

Comenzamos inicializando el LED integrado y el Serial a **115200 baudios**. La pausa da tiempo para que el monitor serie se conecte.

### 1. Escáner I2C

```cpp
  // ── 1. I2C Scanner ──
  Wire.begin();
  Serial.println("[I2C] Scanning bus...");
  int found = 0;
  for (byte addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {
      found++;
      Serial.print("  Found device at 0x");
      if (addr < 16) Serial.print('0');
      Serial.println(addr, HEX);
    }
  }
  Serial.print("  Total devices: ");
  Serial.println(found);
  Serial.println();
```

Esto escanea todas las direcciones I2C posibles (1-126) e informa de aquellas que responden. En este circuito encuentra dos: **0x50** (EEPROM) y **0x68** (RTC). La EEPROM es un chip personalizado de Velxio y para compilarlo hay que iniciar sesión: sin una cuenta, el escáner solo encuentra el reloj en 0x68 y la prueba de la EEPROM no muestra ningún resultado.

### 2. Lectura/Escritura EEPROM I2C

```cpp
  // ── 2. I2C EEPROM R/W ──
  Serial.println("[I2C] EEPROM test at 0x50...");
  Wire.beginTransmission(0x50);
  Wire.write(0x00);  // register 0
  Wire.write(0x42);  // data
  Wire.endTransmission();
  delay(5);

  Wire.beginTransmission(0x50);
  Wire.write(0x00);
  Wire.endTransmission();
  Wire.requestFrom(0x50, 1);
  if (Wire.available()) {
    byte val = Wire.read();
    Serial.print("  Wrote 0x42, Read 0x");
    Serial.print(val, HEX);
    Serial.println(val == 0x42 ? " — OK" : " — FAIL");
  }
  Serial.println();
```

Escribimos el valor **0x42** en el registro 0 de la EEPROM en la dirección **0x50**, luego lo leemos de vuelta para verificar. Si los dos valores coinciden, la línea termina en **OK**. Esto prueba la lectura/escritura básica de I2C.

### 3. RTC I2C

```cpp
  // ── 3. I2C RTC ──
  Serial.println("[I2C] Reading RTC at 0x68...");
  Wire.beginTransmission(0x68);
  Wire.write(0x00);
  Wire.endTransmission();
  Wire.requestFrom(0x68, 3);
  if (Wire.available() >= 3) {
    byte sec = ((Wire.read() & 0x7F) >> 4) * 10 + (Wire.read() & 0x0F);
    byte min2 = Wire.read();
    (void)sec;
    (void)min2;
    Serial.println("  RTC responded OK");
  }
  Serial.println();
```

Aquí leemos los registros de hora del reloj DS3231 en la dirección **0x68**. El código lee tres bytes (segundos, minutos, horas) pero solo verifica si el dispositivo respondió: descarta los valores y no muestra la hora.

### 4. Bucle de Retorno SPI

```cpp
  // ── 4. SPI Loopback ──
  Serial.println("[SPI] Loopback test...");
  SPI.begin();
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE0));
  byte tx = 0xAB;
  byte rx = SPI.transfer(tx);
  Serial.print("  TX: 0x");
  Serial.print(tx, HEX);
  Serial.print("  RX: 0x");
  Serial.println(rx, HEX);
  SPI.endTransaction();
  Serial.println();
```

Esto realiza un simple bucle de retorno SPI: envía **0xAB** y lee lo que se recibe. El cable naranja corto une MOSI (GP19) con MISO (GP16), así que el byte vuelve sin cambios y el monitor muestra `TX: 0xAB  RX: 0xAB`. Esto prueba el hardware SPI.

### 5. ADC

```cpp
  // ── 5. ADC ──
  Serial.println("[ADC] Reading analog channels...");
  analogReadResolution(12);
  int a0 = analogRead(A0);
  Serial.print("  A0 (GP26): ");
  Serial.println(a0);
  Serial.println();
```

Configuramos la resolución del ADC a **12 bits** y leemos el valor de **A0** (GP26). Se lee el voltaje del cursor del potenciómetro, dando un valor entre 0 y 4095. El potenciómetro empieza en su posición más baja, así que la primera ejecución muestra 0. Gíralo con la simulación en marcha, detenla y vuelve a ejecutarla para ver otro valor: el programa lo lee una sola vez, en `setup()`.

### 6. Parpadeo GPIO

```cpp
  // ── 6. GPIO ──
  Serial.println("[GPIO] Blinking LED...");
  for (int i = 0; i < 3; i++) {
    digitalWrite(LED_BUILTIN, HIGH);
    delay(200);
    digitalWrite(LED_BUILTIN, LOW);
    delay(200);
  }
  Serial.println("  3 blinks done");
  Serial.println();

  Serial.println("=== All protocol tests complete ===");
}
```

Finalmente, hacemos parpadear el LED integrado tres veces para indicar que la configuración está completa. El LED verde está conectado al mismo pin, GP25, así que parpadea a la vez.

### Bucle Principal

```cpp
void loop() {
  // Heartbeat
  static unsigned long last = 0;
  if (millis() - last >= 3000) {
    last = millis();
    Serial.print("[Heartbeat] ");
    Serial.print(millis() / 1000);
    Serial.println("s");
  }
}
```

El bucle imprime un mensaje de latido cada **3 segundos** para mostrar que el programa sigue ejecutándose.

## Conceptos Clave

- **Integración multi-protocolo**: Combinar Serial, I2C, SPI y ADC en un solo sketch te enseña a gestionar múltiples periféricos sin conflictos.
- **Direccionamiento I2C**: Comprender cómo escanear y comunicarse con dispositivos en direcciones específicas.
- **Configuración SPI**: Ajustar la velocidad del reloj, el orden de bits y el modo.
- **Resolución del ADC**: Usar `analogReadResolution()` para obtener mayor precisión.
- **Depuración por Serial**: Usar el Monitor Serie para mostrar datos en tiempo real.

## Errores Comunes y Consejos de Depuración

- **Resistencias pull-up I2C**: En un circuito real, SDA y SCL necesitan resistencias pull-up, y las internas de la Pico son débiles. Los módulos DS3231 ya traen las suyas; una 24C01 suelta, no. Si no hay un módulo así en el bus, añade una resistencia de unos 4,7 kΩ de cada línea a 3,3 V. En Velxio el bus funciona sin dibujarlas.
- **Bucle de retorno SPI**: Si RX no es 0xAB, revisa el cable entre GP19 (MOSI) y GP16 (MISO). Sin él, el simulador lee 0xFF, y en una placa real el valor no significa nada.
- **Ruido del ADC**: Los potenciómetros pueden ser ruidosos; añadir un condensador entre el cursor y tierra ayuda.
- **Desajuste de velocidad en baudios del Serial**: Asegúrate de que tu Monitor Serie esté configurado a **115200 baudios**.
- **LED externo en una Pico real**: En una Pico real, GP25 no está en las filas de pines; solo controla el LED integrado. En una protoboard, conecta el LED verde a un pin libre como GP15 y usa ese número en lugar de `LED_BUILTIN` en el código.

## Extensiones Sugeridas

- Añade un sensor I2C externo (ej. temperatura/humedad) y muestra sus lecturas.
- Usa SPI para controlar una pantalla OLED.
- Implementa un registrador de datos simple que lea el ADC y almacene valores en la EEPROM.
- Añade un botón para activar diferentes modos de prueba.

## ¡Pruébalo Tú Mismo!

¿Listo para experimentar? Abre el ejemplo en vivo en Velxio y ejecuta la simulación. Puedes modificar el código, añadir componentes y ver los resultados al instante.

[Lanzar la Demo Multi-Protocolo Pico en Velxio](https://velxio.dev/examples/pico-multi-protocol)

![Barra de herramientas del editor de Velxio con controles de compilación y ejecución](/blog/blog-shots/static/editor-toolbar.webp)

![Barra de herramientas del lienzo de Velxio sobre la ventana de simulación](/blog/blog-shots/static/canvas-toolbar.webp)

![Selector de componentes de Velxio modal explorando piezas por categoría](/blog/blog-shots/static/component-picker.webp)

¡Feliz hacking!
