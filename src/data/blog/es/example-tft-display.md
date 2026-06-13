---
author: Velxio
pubDatetime: 2026-05-10T05:01:06Z
title: "Pantalla TFT a color con ILI9341 y Arduino en Velxio"
translationKey: example-tft-display
featured: false
draft: false
tags:
  - arduino
  - tft
  - ili9341
  - spi
  - display
  - animación
  - simulador
description: "Guía paso a paso para usar una pantalla TFT ILI9341 con Arduino Uno en el simulador Velxio. Incluye cableado del circuito, explicación del código y animación de una pelota que rebota."
ogImage: "/blog/blog-shots/examples/tft-display/circuit.webp"
---
## Introducción

Las pantallas TFT a color son una forma fantástica de añadir retroalimentación visual rica a tus proyectos con Arduino. En este tutorial, usaremos la pantalla **ILI9341** de 240x320 píxeles con un Arduino Uno, todo dentro del simulador en navegador Velxio. Aprenderás a cablear la pantalla vía SPI, instalar las librerías necesarias y escribir código que dibuje elementos estáticos de interfaz y anime una pelota que rebota. Sin necesidad de hardware — ¡solo tu navegador!

![Diagrama del circuito de la pantalla TFT en el lienzo del simulador Velxio](/blog/blog-shots/examples/tft-display/circuit.webp)

## Explicación del Circuito

El circuito consta de un Arduino Uno y una pantalla TFT ILI9341. La pantalla se comunica mediante SPI, por lo que usamos las siguientes conexiones:

- **SCK (Reloj Serie)** → Pin **13** del Arduino (cable naranja)
- **MOSI (Maestro Salida, Esclavo Entrada)** → Pin **11** del Arduino (cable naranja)
- **CS (Selección de Chip)** → Pin **10** del Arduino (cable azul)
- **D/C (Datos/Comando)** → Pin **9** del Arduino (cable verde)
- **RST (Reinicio)** → Pin **8** del Arduino (cable rojo)
- **LED (Retroiluminación)** → Pin **7** del Arduino (cable blanco)

Adicionalmente, la pantalla necesita alimentación (VCC y GND), que se conectan a los pines de 5V y GND del Arduino (no se muestran en la lista de cables, pero están implícitos). El pin de retroiluminación se controla mediante una salida digital para encender la pantalla.

![Ventana modal del selector de componentes de Velxio explorando piezas por categoría](/blog/blog-shots/static/component-picker.webp)

## Explicación del Código

Analicemos el código paso a paso.

### Includes y Definiciones de Pines

```cpp
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>
#include <SPI.h>

#define TFT_CS   10
#define TFT_DC    9
#define TFT_RST   8
#define TFT_LED   7
```

Incluimos las librerías Adafruit GFX e ILI9341, además de la librería SPI. Los pines se definen como constantes que coinciden con nuestro cableado.

### Inicialización de la Pantalla

```cpp
Adafruit_ILI9341 tft(TFT_CS, TFT_DC, TFT_RST);

void setup() {
  pinMode(TFT_LED, OUTPUT);
  digitalWrite(TFT_LED, HIGH);

  tft.begin();
  drawStaticUI();
}
```

Creamos un objeto de pantalla con los pines de control. En `setup()`, encendemos la retroiluminación poniendo el pin 7 en HIGH, luego inicializamos la pantalla y dibujamos la interfaz de usuario estática.

### Dibujo de la Interfaz Estática

```cpp
void drawStaticUI() {
  tft.fillScreen(BG_COLOR);

  // Título
  tft.setTextSize(3);
  tft.setTextColor(tft.color565(255, 220, 0));
  tft.setCursor(20, 10);
  tft.print("VELXIO TFT");

  // Subtítulo
  tft.setTextSize(2);
  tft.setTextColor(tft.color565(180, 180, 255));
  tft.setCursor(30, 50);
  tft.print("ILI9341 Demo");

  // Barras de paleta de colores
  tft.fillRect(10, 82, 70, 18, tft.color565(220, 50, 50));
  tft.fillRect(85, 82, 70, 18, tft.color565(50, 200, 50));
  tft.fillRect(160, 82, 70, 18, tft.color565(50, 100, 240));

  // Borde del área de juego
  tft.drawRect(FX, FY, FW, FH, tft.color565(80, 80, 130));
}
```

Esta función llena la pantalla con un fondo azul oscuro, imprime un título y un subtítulo en diferentes colores y tamaños, dibuja tres rectángulos de colores como paleta y delinea un área de juego donde la pelota rebotará.

### Animación de la Pelota que Rebota

```cpp
int ballX = 120, ballY = 200;
int ballDX = 3, ballDY = 2;
const int BALL_R = 10;

const int FX = 5, FY = 110, FW = 230, FH = 200;

void loop() {
  // Borrar pelota anterior
  tft.fillCircle(ballX, ballY, BALL_R, BG_COLOR);

  // Actualizar posición
  ballX += ballDX;
  ballY += ballDY;

  // Rebotar en los bordes del campo
  if (ballX < FX + BALL_R + 1 || ballX > FX + FW - BALL_R - 1) ballDX = -ballDX;
  if (ballY < FY + BALL_R + 1 || ballY > FY + FH - BALL_R - 1) ballDY = -ballDY;

  // Dibujar pelota
  tft.fillCircle(ballX, ballY, BALL_R, tft.color565(255, 140, 0));

  delay(30);
}
```

En `loop()`, borramos la pelota dibujando un círculo del color de fondo en su posición actual, actualizamos sus coordenadas sumando los componentes de velocidad, comprobamos colisiones con los límites del área de juego (invirtiendo la dirección si es necesario) y luego dibujamos la pelota en naranja. Un retardo de 30 ms crea una animación suave.

![Código fuente de la pantalla TFT en el editor Monaco de Velxio](/blog/blog-shots/examples/tft-display/code.webp)

## Conceptos Clave

- **Comunicación SPI**: El ILI9341 usa SPI para la transferencia de datos a alta velocidad. Los pines SCK, MOSI, CS y D/C son esenciales.
- **Librería Adafruit GFX**: Proporciona primitivas de dibujo como `fillScreen`, `fillRect`, `drawRect`, `fillCircle` y renderizado de texto.
- **Formato de Color**: La función `color565(r,g,b)` convierte RGB de 8 bits al formato 565 de 16 bits usado por la pantalla.
- **Doble Buffer (simulado)**: Borramos y redibujamos la pelota en cada fotograma. Para animaciones más complejas, considera usar un framebuffer.

## Errores Comunes y Consejos de Depuración

- **Asignación incorrecta de pines**: Verifica que tus #defines coincidan con el cableado real. Una discrepancia puede provocar que no se vea nada o una salida distorsionada.
- **Librerías faltantes**: El código requiere tanto la **Librería Adafruit GFX** como la **Adafruit ILI9341**. En Velxio, puedes añadirlas a través del Gestor de Librerías.

![Ventana modal del Gestor de Librerías mostrando las librerías usadas por la pantalla TFT](/blog/blog-shots/examples/tft-display/libraries.webp)

- **Retroiluminación apagada**: Si la pantalla se ve oscura, asegúrate de que el pin LED esté en HIGH. En Velxio, la retroiluminación se simula, pero el código sigue controlandola.
- **Conflictos SPI**: Si añades otros dispositivos SPI, asegúrate de que tengan pines CS únicos y no estén seleccionados simultáneamente.
- **Animación lenta**: El `delay(30)` es suficiente para una pelota simple. Para actualizaciones más rápidas, reduce el retardo u optimiza el dibujo.

## Extensiones Sugeridas

- **Añadir entrada táctil**: El ILI9341 se puede emparejar con un controlador táctil (ej. XPT2046) para crear botones interactivos.
- **Mostrar datos de sensores**: Lee un sensor de temperatura y muestra el valor en la pantalla.
- **Desarrollo de juegos**: Convierte la pelota que rebota en un juego de Pong con paletas controladas por potenciómetros.
- **Imágenes de mapa de bits**: Usa `drawBitmap` para mostrar gráficos personalizados o sprites.

## ¡Pruébalo Tú Mismo!

¿Listo para verlo en acción? Abre el ejemplo en vivo en Velxio y ejecuta la simulación. Puedes editar el código, cambiar colores o ajustar la velocidad de la pelota. Sin descargas, sin configuración — solo haz clic y aprende.

[**Lanzar la Demo de Pantalla TFT en Velxio**](https://velxio.dev/examples/tft-display)

![Barra de herramientas del editor de Velxio con controles de compilación y ejecución](/blog/blog-shots/static/editor-toolbar.webp)

¡Feliz experimentación!
