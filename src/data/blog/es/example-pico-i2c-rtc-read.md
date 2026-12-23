---
author: Velxio
pubDatetime: 2026-06-11T05:02:52Z
title: "Leer un RTC DS1307 virtual con Raspberry Pi Pico I2C"
translationKey: example-pico-i2c-rtc-read
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - rtc
  - ds1307
  - ds3231
  - arduino
  - simulacion
  - velxio
description: "Tutorial paso a paso para leer la hora de un RTC DS3231 por I2C en una Raspberry Pi Pico usando el simulador en navegador de Velxio."
ogImage: "/blog/blog-shots/examples/pico-i2c-rtc-read/circuit-2026-12.webp"
---
## Introducción

¿Alguna vez has querido añadir un reloj en tiempo real (RTC) a tu proyecto pero no tenías el hardware a mano? Con Velxio, puedes simular una lectura completa de un RTC I2C usando una Raspberry Pi Pico y un DS3231 virtual, todo en tu navegador. El DS3231 guarda la hora en los mismos registros que el clásico DS1307, así que el mismo sketch lee los dos. En este tutorial, recorreremos el circuito, el código y los conceptos clave para que puedas usar la comunicación I2C con confianza en tus propios proyectos.

## Recorrido del Circuito

Empecemos viendo el circuito. Abre el ejemplo en Velxio y verás los siguientes componentes:

![Diagrama del circuito pico-i2c-rtc-read en el lienzo del simulador Velxio](/blog/blog-shots/examples/pico-i2c-rtc-read/circuit-2026-12.webp)

El circuito es sencillo: una Raspberry Pi Pico y un módulo de reloj en tiempo real DS3231, unidos por cuatro cables.

- **SDA** (datos): desde el pin **GP4** de la Pico, con un cable azul.
- **SCL** (reloj): desde el pin **GP5**, con un cable naranja.
- **VCC** (alimentación): desde el pin **3V3**, con un cable rojo.
- **GND** (tierra): desde el pin **GND.1**, con un cable negro.

El bus I2C consta de las líneas SDA (datos) y SCL (reloj), y la dirección del DS3231 en ese bus es **0x68**. GP4 y GP5 son los pines que la librería `Wire` usa por defecto en la Pico. Usamos un DS3231 porque funciona con los 3.3 V de la Pico; un DS1307 necesita 5 V.

Para construir este circuito tú mismo, puedes usar el selector de componentes de Velxio:

![Modal del selector de componentes de Velxio explorando piezas por categoría](/blog/blog-shots/static/component-picker.webp)

Busca "Raspberry Pi Pico" y "DS3231", luego conéctalos como se describe. La barra de herramientas del lienzo te ayuda a hacer zoom y organizar los componentes:

![Barra de herramientas del lienzo de Velxio sobre la ventana de simulación](/blog/blog-shots/static/canvas-toolbar.webp)

## Recorrido del Código

Ahora vamos a sumergirnos en el código. El sketch utiliza la librería **Wire** (integrada) para comunicarse con el DS3231 por I2C. Aquí está el código completo:

```cpp
// Raspberry Pi Pico - I2C RTC Read
// Reads time from the DS3231 at address 0x68 (SDA = GP4, SCL = GP5).
// A DS3231 runs from the Pico's 3.3 V and keeps the DS1307 time registers.

#include <Wire.h>

byte bcdToDec(byte val) {
  return ((val >> 4) * 10) + (val & 0x0F);
}

void setup() {
  Serial.begin(115200);
  delay(500);
  Wire.begin();
  Serial.println("=== Pico I2C RTC Read ===");
  Serial.println("Reading DS3231 at 0x68");
  Serial.println();
}

void loop() {
  // Set register pointer to 0
  Wire.beginTransmission(0x68);
  Wire.write(0x00);
  Wire.endTransmission();

  // Read 7 bytes: sec, min, hr, dow, date, month, year
  Wire.requestFrom(0x68, 7);
  if (Wire.available() >= 7) {
    byte sec = bcdToDec(Wire.read() & 0x7F);
    byte min = bcdToDec(Wire.read());
    byte hr = bcdToDec(Wire.read() & 0x3F);
    byte dow = bcdToDec(Wire.read());
    byte date = bcdToDec(Wire.read());
    byte month = bcdToDec(Wire.read());
    byte year = bcdToDec(Wire.read());

    // The chip counts the day of week 1 to 7 and leaves the meaning of the
    // numbers to whoever sets it. A clock nobody set counts Monday as 1.
    const char* days[] = { "", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun" };

    Serial.print("Time: ");
    if (hr < 10) Serial.print('0');
    Serial.print(hr);
    Serial.print(':');
    if (min < 10) Serial.print('0');
    Serial.print(min);
    Serial.print(':');
    if (sec < 10) Serial.print('0');
    Serial.print(sec);
    Serial.print("  Date: ");
    Serial.print(days[dow]);
    Serial.print(' ');
    if (date < 10) Serial.print('0');
    Serial.print(date);
    Serial.print('/');
    if (month < 10) Serial.print('0');
    Serial.print(month);
    Serial.print('/');
    Serial.print("20");
    if (year < 10) Serial.print('0');
    Serial.println(year);
  } else {
    Serial.println("RTC not responding!");
  }

  delay(1000);
}
```

### Cómo Funciona

1. **Configuración**: Iniciamos la comunicación serie a **115200** baudios e inicializamos el bus I2C con `Wire.begin()`. El DS3231 está en la dirección **0x68**.

2. **Bucle**: Cada segundo, hacemos lo siguiente:
   - Enviamos un `beginTransmission` a la dirección **0x68**, escribimos **0x00** (el puntero de registro al registro de segundos) y `endTransmission`.
   - Solicitamos **7 bytes** al RTC usando `Wire.requestFrom(0x68, 7)`.
   - Leemos cada byte y lo convertimos de BCD (Decimal Codificado en Binario) a decimal usando la función auxiliar `bcdToDec`.
   - Formateamos e imprimimos la hora y la fecha en el Monitor Serie.

3. **Conversión BCD**: El DS3231 almacena los valores de tiempo en formato BCD. Por ejemplo, el byte `0x45` representa 45 en BCD (4*10 + 5 = 45). La función `bcdToDec` extrae el dígito de las decenas (nibble alto) y el dígito de las unidades (nibble bajo) y los combina.

4. **Enmascaramiento**: Aplicamos máscaras a ciertos registros:
   - Segundos: `& 0x7F` limpia el bit 7. En un DS3231 ese bit siempre es 0; en un DS1307 es el bit CH (parada del reloj).
   - Horas: `& 0x3F` limpia el bit de modo 12/24 horas (asumiendo modo 24 horas).

5. **Día de la Semana**: El chip solo cuenta los días del 1 al 7, y quien pone la hora decide qué día es el 1. En Velxio, un reloj que nadie ha puesto en hora cuenta el lunes como 1, y el array `days` sigue ese orden. Su primera entrada está vacía porque la cuenta empieza en 1.

## Conceptos Clave

- **Protocolo I2C**: Un bus serie de dos hilos (SDA, SCL) para la comunicación entre microcontroladores y periféricos. Cada dispositivo tiene una dirección única.
- **Librería Wire**: La librería I2C integrada de Arduino. Usa `Wire.begin()` para unirte al bus, `Wire.beginTransmission(dir)` para empezar a hablar con un dispositivo, `Wire.write()` para enviar datos, `Wire.endTransmission()` para finalizar, y `Wire.requestFrom(dir, cantidad)` para leer bytes.
- **Formato BCD**: Muchos RTC usan BCD para simplificar la visualización. Debes convertir a decimal para una salida legible por humanos.
- **Mapa de Registros**: El DS3231 tiene un mapa de registros específico: segundos (0x00), minutos (0x01), horas (0x02), día de la semana (0x03), día del mes (0x04), mes (0x05), año (0x06).

## Errores Comunes y Consejos de Depuración

- **Dirección I2C Incorrecta**: Verifica la dirección del dispositivo. El DS3231 responde siempre en **0x68** (7 bits). Si obtienes "RTC not responding!", comprueba la dirección en el sketch y los cables de SDA y SCL.
- **Resistencias de Pull-up Faltantes**: En hardware real, las líneas I2C necesitan resistencias de pull-up, y los módulos DS3231 ya las traen en SDA y SCL. En Velxio, el bus funciona sin dibujarlas.
- **Velocidad de Baudios Incorrecta**: Asegúrate de que la velocidad de baudios del Monitor Serie coincida con **115200**.
- **Puntero de Registro No Establecido**: Siempre establece el puntero de registro antes de leer. El código escribe **0x00** para apuntar al registro de segundos.
- **Errores de Enmascaramiento**: Olvidar enmascarar el bit de modo 12/24 horas (horas) puede dar valores incorrectos. En un DS1307 pasa lo mismo con el bit CH (segundos).

## Extensiones Sugeridas

- **Establecer la Hora**: Añade código para escribir la hora actual en el RTC. Usa `Wire.write()` para configurar cada registro.
- **Función de Alarma**: Implementa una alarma que active un LED cuando se alcance una hora determinada.
- **Mostrar en LCD**: Usa un LCD I2C para mostrar la hora en lugar del Monitor Serie.
- **Dos Dispositivos, un Bus**: Añade un segundo componente I2C, como una EEPROM 24C01 en **0x50**, a las mismas líneas SDA y SCL. Un segundo DS3231 chocaría con el primero: su dirección siempre es **0x68**.

## ¡Pruébalo Tú Mismo!

¿Listo para experimentar? Abre el ejemplo en vivo en Velxio y ejecuta la simulación. Verás la hora impresa en el Monitor Serie cada segundo. El DS3231 virtual empieza con la fecha y la hora de tu ordenador, así que la salida se ve así:

```text
=== Pico I2C RTC Read ===
Reading DS3231 at 0x68

Time: 09:38:49  Date: Wed 23/12/2026
Time: 09:38:50  Date: Wed 23/12/2026
Time: 09:38:51  Date: Wed 23/12/2026
```

Un módulo real hay que ponerlo en hora una vez. Después, su pila de botón mantiene el reloj en marcha aunque el módulo se quede sin alimentación.

Modifica el código para cambiar el intervalo de actualización o añadir nuevas funcionalidades.

[**Lanzar el Ejemplo de Lectura de RTC I2C con Pico**](https://velxio.dev/examples/pico-i2c-rtc-read)

¡Feliz simulación!
