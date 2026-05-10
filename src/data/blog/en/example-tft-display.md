---
author: Velxio
pubDatetime: 2026-05-10T05:01:06Z
title: "Color TFT Display with ILI9341 and Arduino on Velxio"
translationKey: example-tft-display
featured: false
draft: false
tags:
  - arduino
  - tft
  - ili9341
  - spi
  - display
  - animation
  - simulator
description: "Step-by-step guide to using an ILI9341 TFT display with Arduino Uno on Velxio simulator. Includes circuit wiring, code walkthrough, and bouncing ball animation."
ogImage: "/blog/blog-shots/examples/tft-display/circuit.webp"
---
## Introduction

Color TFT displays are a fantastic way to add rich visual feedback to your Arduino projects. In this tutorial, we'll use the **ILI9341** 240x320 pixel display with an Arduino Uno, all inside the Velxio in-browser simulator. You'll learn how to wire the display via SPI, install the necessary libraries, and write code that draws static UI elements and animates a bouncing ball. No hardware required—just your browser!

![Circuit diagram of tft-display on the Velxio simulator canvas](/blog/blog-shots/examples/tft-display/circuit.webp)

## Circuit Walkthrough

The circuit consists of an Arduino Uno and an ILI9341 TFT display. The display communicates over SPI, so we use the following connections:

- **SCK (Serial Clock)** → Arduino pin **13** (orange wire)
- **MOSI (Master Out Slave In)** → Arduino pin **11** (orange wire)
- **CS (Chip Select)** → Arduino pin **10** (blue wire)
- **D/C (Data/Command)** → Arduino pin **9** (green wire)
- **RST (Reset)** → Arduino pin **8** (red wire)
- **LED (Backlight)** → Arduino pin **7** (white wire)

Additionally, the display needs power (VCC and GND), which are connected to the Arduino's 5V and GND pins (not shown in the wire list but implied). The backlight pin is controlled by a digital output to turn the display on.

![Velxio component picker modal browsing parts by category](/blog/blog-shots/static/component-picker.webp)

## Code Walkthrough

Let's break down the code step by step.

### Includes and Pin Definitions

```cpp
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>
#include <SPI.h>

#define TFT_CS   10
#define TFT_DC    9
#define TFT_RST   8
#define TFT_LED   7
```

We include the Adafruit GFX and ILI9341 libraries, plus the SPI library. The pins are defined as constants matching our wiring.

### Display Initialization

```cpp
Adafruit_ILI9341 tft(TFT_CS, TFT_DC, TFT_RST);

void setup() {
  pinMode(TFT_LED, OUTPUT);
  digitalWrite(TFT_LED, HIGH);

  tft.begin();
  drawStaticUI();
}
```

We create a display object with the control pins. In `setup()`, we turn on the backlight by setting pin 7 HIGH, then initialize the display and draw the static user interface.

### Static UI Drawing

```cpp
void drawStaticUI() {
  tft.fillScreen(BG_COLOR);

  // Title
  tft.setTextSize(3);
  tft.setTextColor(tft.color565(255, 220, 0));
  tft.setCursor(20, 10);
  tft.print("VELXIO TFT");

  // Subtitle
  tft.setTextSize(2);
  tft.setTextColor(tft.color565(180, 180, 255));
  tft.setCursor(30, 50);
  tft.print("ILI9341 Demo");

  // Color palette bars
  tft.fillRect(10, 82, 70, 18, tft.color565(220, 50, 50));
  tft.fillRect(85, 82, 70, 18, tft.color565(50, 200, 50));
  tft.fillRect(160, 82, 70, 18, tft.color565(50, 100, 240));

  // Play-field border
  tft.drawRect(FX, FY, FW, FH, tft.color565(80, 80, 130));
}
```

This function fills the screen with a dark blue background, prints a title and subtitle in different colors and sizes, draws three colored rectangles as a palette, and outlines a play-field area where the ball will bounce.

### Bouncing Ball Animation

```cpp
int ballX = 120, ballY = 200;
int ballDX = 3, ballDY = 2;
const int BALL_R = 10;

const int FX = 5, FY = 110, FW = 230, FH = 200;

void loop() {
  // Erase old ball
  tft.fillCircle(ballX, ballY, BALL_R, BG_COLOR);

  // Update position
  ballX += ballDX;
  ballY += ballDY;

  // Bounce off field borders
  if (ballX < FX + BALL_R + 1 || ballX > FX + FW - BALL_R - 1) ballDX = -ballDX;
  if (ballY < FY + BALL_R + 1 || ballY > FY + FH - BALL_R - 1) ballDY = -ballDY;

  // Draw ball
  tft.fillCircle(ballX, ballY, BALL_R, tft.color565(255, 140, 0));

  delay(30);
}
```

In `loop()`, we erase the ball by drawing a circle in the background color at its current position, update its coordinates by adding the velocity components, check for collisions with the play-field boundaries (reversing direction if needed), and then draw the ball in orange. A 30 ms delay creates a smooth animation.

![Source code for tft-display in the Velxio Monaco editor](/blog/blog-shots/examples/tft-display/code.webp)

## Key Concepts

- **SPI Communication**: The ILI9341 uses SPI for high-speed data transfer. Pins SCK, MOSI, CS, and D/C are essential.
- **Adafruit GFX Library**: Provides drawing primitives like `fillScreen`, `fillRect`, `drawRect`, `fillCircle`, and text rendering.
- **Color Format**: The `color565(r,g,b)` function converts 8-bit RGB to 16-bit 565 format used by the display.
- **Double Buffering (simulated)**: We erase and redraw the ball each frame. For more complex animations, consider using a framebuffer.

## Common Pitfalls and Debugging Tips

- **Wrong pin assignments**: Double-check that your #defines match the actual wiring. A mismatch can cause no display or garbled output.
- **Missing libraries**: The code requires both **Adafruit GFX Library** and **Adafruit ILI9341**. In Velxio, you can add them via the Library Manager.

![Library Manager modal showing the libraries used by tft-display](/blog/blog-shots/examples/tft-display/libraries.webp)

- **Backlight off**: If the display appears dark, ensure the LED pin is set HIGH. In Velxio, the backlight is simulated, but the code still controls it.
- **SPI conflicts**: If you add other SPI devices, ensure they have unique CS pins and are not selected simultaneously.
- **Slow animation**: The `delay(30)` is fine for a simple ball. For faster updates, reduce the delay or optimize drawing.

## Suggested Extensions

- **Add touch input**: The ILI9341 can be paired with a touch controller (e.g., XPT2046) to create interactive buttons.
- **Display sensor data**: Read a temperature sensor and show the value on the screen.
- **Game development**: Turn the bouncing ball into a Pong game with paddles controlled by potentiometers.
- **Bitmap images**: Use `drawBitmap` to display custom graphics or sprites.

## Try It Yourself!

Ready to see it in action? Open the live example on Velxio and run the simulation. You can edit the code, change colors, or adjust the ball speed. No downloads, no setup—just click and learn.

[**Launch the TFT Display Demo on Velxio**](https://velxio.dev/examples/tft-display)

![Velxio editor toolbar with compile and run controls](/blog/blog-shots/static/editor-toolbar.webp)

Happy tinkering!
