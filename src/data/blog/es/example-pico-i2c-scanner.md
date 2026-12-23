---
author: Velxio
pubDatetime: 2026-06-10T05:02:37Z
title: "Escáner I2C para Pico: Encuentra Dispositivos en el Bus"
translationKey: example-pico-i2c-scanner
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - escáner
  - arduino
  - comunicación
  - simulación
description: "Una guía paso a paso para crear un escáner I2C en la Raspberry Pi Pico usando Velxio. Incluye cableado del circuito, explicación del código y consejos de depuración."
ogImage: "/blog/blog-shots/examples/pico-i2c-scanner/circuit-2026-12.webp"
---
## Introducción

I2C (Inter-Integrated Circuit) es un protocolo de comunicación popular que permite a los microcontroladores comunicarse con sensores, pantallas y otros periféricos usando solo dos cables: SDA (datos) y SCL (reloj). Pero cuando estás prototipando, a menudo no conoces la dirección exacta de un nuevo dispositivo I2C. Ahí es donde un escáner I2C resulta útil. Sondea todas las direcciones posibles en el bus e informa cuáles responden.

En este tutorial, construiremos un escáner I2C para la **Raspberry Pi Pico** usando el simulador en navegador **Velxio**. Aprenderás a conectar dos dispositivos I2C al mismo bus, escribir el código de escaneo en Arduino C++ e interpretar los resultados. ¡Sin necesidad de hardware, solo tu navegador!

![Diagrama del circuito del escáner I2C para Pico en el lienzo del simulador Velxio](/blog/blog-shots/examples/pico-i2c-scanner/circuit-2026-12.webp)

## Explicación del Circuito

Nuestro circuito es mínimo pero instructivo. Un escáner necesita algo que encontrar, así que dos dispositivos comparten el bus I2C:

- **Reloj DS3231 (rtc1)**: Un módulo de reloj en tiempo real que lleva la fecha y la hora. Su dirección I2C es siempre **0x68**.
- **EEPROM 24C01 (eeprom1)**: Una memoria de 128 bytes que conserva sus datos sin alimentación. Sus pines de dirección A0, A1 y A2 están conectados a GND, y eso fija su dirección en **0x50**. WP (protección contra escritura) también va a GND, así que se puede escribir en ella.

Los dos dispositivos se conectan a los mismos cuatro pines de la Pico:

- **Cables azules (SDA)**: de **GP4** al pin SDA de cada dispositivo. Llevan los datos.
- **Cables naranjas (SCL)**: de **GP5** al pin SCL de cada dispositivo. Llevan la señal de reloj.
- **Cables rojos (alimentación)**: de **3V3** al pin VCC de cada dispositivo.
- **Cables negros (tierra)**: de **GND.1** al pin GND de cada dispositivo. Otros cuatro unen A0, A1, A2 y WP con el pin GND de la EEPROM.

GP4 y GP5 son los pines I2C predeterminados de la Pico, así que el código no tiene que indicarlos. Las líneas I2C también necesitan resistencias de pull-up, pero en Velxio el bus funciona sin dibujarlas. En hardware real, los módulos DS3231 ya traen las suyas en SDA y SCL, y la EEPROM las comparte porque está en los mismos cables. Un 24C01 suelto, sin el módulo, necesita resistencias externas de unos 4.7kΩ.

Para construir este circuito en Velxio:
1. Abre el **selector de componentes** desde la barra de herramientas del lienzo.
   ![Selector modal de componentes de Velxio navegando por piezas por categoría](/blog/blog-shots/static/component-picker.webp)
2. Añade una placa Raspberry Pi Pico.
3. Busca `DS3231` y añade el **DS3231 RTC**.
4. Añade un **Custom Chip** y elige **24C01 EEPROM (128 B)** en la galería que se abre.
5. Conéctalos como se describe: GP4 → los dos pines SDA, GP5 → los dos pines SCL, 3V3 → los dos pines VCC, GND → los dos pines GND. Después une A0, A1, A2 y WP de la EEPROM con su GND.
6. Usa la **barra de herramientas del lienzo** para hacer zoom y organizar los componentes de forma ordenada.
   ![Barra de herramientas del lienzo de Velxio sobre la ventana de simulación](/blog/blog-shots/static/canvas-toolbar.webp)

## Explicación del Código

Ahora vamos a sumergirnos en el código. Abre el editor de código en Velxio y pega el siguiente sketch:

```cpp
// Raspberry Pi Pico — I2C Scanner
// Scans I2C bus (Wire / I2C0: SDA=GP4, SCL=GP5) for devices

#include <Wire.h>

void setup() {
  Serial.begin(115200);
  delay(500);
  Wire.begin(); // SDA=GP4, SCL=GP5 by default on Pico
  Serial.println("=== Pico I2C Scanner ===");
  Serial.println("Default I2C0: SDA=GP4, SCL=GP5");
  Serial.println();
}

void loop() {
  Serial.println("Scanning I2C bus...");
  int found = 0;

  for (byte addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    byte error = Wire.endTransmission();

    if (error == 0) {
      found++;
      Serial.print("  Device found at 0x");
      if (addr < 16) Serial.print("0");
      Serial.print(addr, HEX);

      // Identify known addresses
      switch (addr) {
        case 0x48: Serial.print(" (Temperature sensor)"); break;
        case 0x50: Serial.print(" (EEPROM)"); break;
        case 0x68: Serial.print(" (DS1307/DS3231 RTC)"); break;
        case 0x27: Serial.print(" (LCD backpack)"); break;
        case 0x3C: Serial.print(" (SSD1306 OLED)"); break;
        default: break;
      }
      Serial.println();
    }
  }

  Serial.print("Scan complete. Found ");
  Serial.print(found);
  Serial.println(" device(s).");
  Serial.println();
  delay(5000);
}
```

### Cómo Funciona

- **`Wire.begin()`** inicializa el periférico I2C en los pines predeterminados (GP4/GP5). En la Pico, esto configura I2C0.
- El bucle **`for`** recorre las direcciones de 7 bits desde 1 hasta 126 (de 0x01 a 0x7E). La dirección 0 está reservada para llamada general, así que la saltamos.
- Para cada dirección, llamamos a **`Wire.beginTransmission(addr)`** y luego a **`Wire.endTransmission()`**. El valor de retorno de `endTransmission()` es 0 si el dispositivo confirmó la recepción, o un código de error distinto de cero en caso contrario.
- Si un dispositivo responde, imprimimos su dirección en formato hexadecimal. El código también incluye una **sentencia switch** que etiqueta algunas direcciones comunes (por ejemplo, 0x50 para una EEPROM). La etiqueta es solo una suposición a partir de la dirección: el DS1307 y el DS3231 usan la misma, 0x68, así que el código imprime los dos nombres.
- Al final de cada escaneo, el código imprime cuántos dispositivos encontró, espera 5 segundos (**`delay(5000)`**) y vuelve a empezar.

Para compilar y ejecutar, haz clic en el botón **Ejecutar** en la barra de herramientas del editor.
![Barra de herramientas del editor de Velxio con controles de compilación y ejecución](/blog/blog-shots/static/editor-toolbar.webp)

Verás esto en el Monitor Serie, con un escaneo nuevo cada 5 segundos:

```text
=== Pico I2C Scanner ===
Default I2C0: SDA=GP4, SCL=GP5

Scanning I2C bus...
  Device found at 0x50 (EEPROM)
  Device found at 0x68 (DS1307/DS3231 RTC)
Scan complete. Found 2 device(s).
```

La EEPROM es un chip personalizado, y Velxio solo compila esos chips si has iniciado sesión: sin una cuenta, el escáner muestra solo el reloj en 0x68.

## Conceptos Clave

- **Protocolo I2C**: Un bus de comunicación serie, multipunto, multimaestro y multiesclavo, con conmutación de paquetes y señalización asimétrica. Cada dispositivo tiene una dirección única.
- **Librería Wire**: La librería integrada de Arduino para comunicación I2C. En la Pico, usa I2C0 por defecto.
- **Resistencias de Pull-up**: Las líneas I2C necesitan resistencias de pull-up a VCC. La Pico tiene pull-ups internos que se pueden habilitar, pero para un funcionamiento fiable con muchos dispositivos, se recomiendan resistencias externas de 4.7kΩ.
- **Direccionamiento**: Las direcciones de 7 bits van desde 0x00 hasta 0x7F (127). Algunas direcciones están reservadas (por ejemplo, 0x00 para llamada general).

## Errores Comunes y Consejos de Depuración

- **¿No se encuentran dispositivos?** Revisa los cables de los dos dispositivos: VCC a 3V3, GND a GND, SDA a GP4 y SCL a GP5. Es fácil intercambiar SDA y SCL por error.
- **¿Solo aparece un dispositivo?** En Velxio, inicia sesión para que la EEPROM se pueda compilar y ejecuta de nuevo. En hardware real, revisa los cables del dispositivo que falta y conecta siempre A0, A1 y A2 a GND o a 3V3 en lugar de dejarlos al aire.
- **¿Pines incorrectos?** Los pines predeterminados de I2C0 en la Pico son GP4 (SDA) y GP5 (SCL). Si estás usando pines diferentes, llama a `Wire.setSDA(pin)` y `Wire.setSCL(pin)` antes de `Wire.begin()`.
- **¿El Monitor Serie no muestra salida?** Asegúrate de que la velocidad en baudios coincida (115200 en nuestro código). En Velxio, abre el Monitor Serie desde la barra de herramientas.

## Extensiones Sugeridas

- **Añade un tercer dispositivo**: Coloca un OLED SSD1306 (el de 4 pines) o un sensor BMP280 en el lienzo, conecta sus pines SDA, SCL, VCC y GND como en los otros dos y observa cómo el escáner lo detecta.
- **Cambia la dirección de la EEPROM**: Mueve el cable de A0 de GND a 3V3 y ejecuta de nuevo. Ahora la EEPROM responde en 0x51, y sin etiqueta, porque el `switch` solo conoce 0x50.
- **Escanea múltiples buses**: La Pico tiene dos periféricos I2C (I2C0 e I2C1). Modifica el código para escanear ambos.
- **Muestra los resultados en un LCD**: En lugar del Serial, muestra las direcciones encontradas en un LCD de 16x2.
- **Detección y configuración automáticas**: Una vez que conozcas la dirección de un dispositivo, inicializa su librería automáticamente.

## ¡Pruébalo Tú Mismo!

¿Listo para escanear el bus I2C? Abre el ejemplo en vivo en Velxio y empieza a experimentar:

[**Inicia el Escáner I2C para Pico en Velxio**](https://velxio.dev/examples/pico-i2c-scanner)

Sin descargas, sin soldaduras, solo simulación pura. Modifica el código, añade nuevos componentes y ve los resultados al instante. ¡Feliz escaneo!
