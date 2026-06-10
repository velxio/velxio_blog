---
author: Velxio
pubDatetime: 2026-06-10T05:02:37Z
title: "Pico I2C Scanner: Find Devices on the Bus"
translationKey: example-pico-i2c-scanner
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - scanner
  - arduino
  - communication
  - tutorial
description: "Step-by-step guide to building an I2C scanner on the Raspberry Pi Pico using Velxio. Includes circuit wiring, code walkthrough, and debugging tips."
ogImage: "/blog/blog-shots/examples/pico-i2c-scanner/code.webp"
---
## Introduction

Ever connected a new I2C sensor to your Raspberry Pi Pico and wondered if it's actually working? The I2C scanner is the go-to tool for checking which devices are alive on the bus. In this tutorial, we'll build a simple I2C scanner that not only prints addresses to the Serial Monitor but also gives you visual feedback with two LEDs. We'll use Velxio, the in-browser circuit simulator, so you can follow along without any hardware.

## Circuit Walkthrough

Let's look at the circuit. We have a Raspberry Pi Pico (the Nano RP2040 Connect variant in Velxio) and two LEDs:

- **Blue LED (led-scan)**: connected to pin **D12** (GP12) through a current-limiting resistor (internal to the LED component). Its cathode goes to GND.
- **Green LED (led-found)**: connected to pin **D10** (GP10) through a resistor. Its cathode also goes to GND.

The wiring is straightforward:
- Wire `w1` (blue) connects Pico pin D12 to the anode of the blue LED.
- Wire `w2` (green) connects Pico pin D10 to the anode of the green LED.
- Wires `w3` and `w4` (black) connect the cathodes of both LEDs to the Pico's GND.1 pin.

No external I2C devices are added in this example — the scanner will simply report that no devices are found. But you can easily add a sensor like a BMP280 or an OLED display to test it.

## Code Walkthrough

Here's the full code. We'll go through it step by step.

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
        case 0x68: Serial.print(" (DS1307 RTC)"); break;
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

### How It Works

1. **Setup**: We start Serial at 115200 baud and initialize the I2C bus with `Wire.begin()`. On the Pico, this uses GP4 (SDA) and GP5 (SCL) by default.

2. **Loop**: Every 5 seconds, we scan all possible I2C addresses from 1 to 127. For each address, we attempt a `beginTransmission` and check the error code from `endTransmission`. If the error is 0, a device acknowledged the address.

3. **Visual Feedback**: The code doesn't directly control the LEDs — that's a modification we'll add later. But the circuit is ready for you to extend.

## Key Concepts

- **I2C Protocol**: A two-wire bus (SDA, SCL) that allows multiple devices to communicate using unique addresses.
- **Wire Library**: Arduino's built-in library for I2C communication. `Wire.begin()` initializes the master.
- **Address Scanning**: By iterating through addresses and checking for an ACK, we can discover connected devices.
- **Serial Monitor**: Essential for debugging. Use it to see which addresses respond.

## Common Pitfalls & Debugging Tips

- **Wrong pins**: On the Pico, I2C0 uses GP4 (SDA) and GP5 (SCL). If you use other pins, you must call `Wire.setSDA(pin)` and `Wire.setSCL(pin)` before `Wire.begin()`.
- **Pull-up resistors**: I2C requires pull-up resistors on SDA and SCL. Many breakout boards include them, but if you're wiring your own, add 4.7kΩ resistors to 3.3V.
- **Address conflicts**: Some devices have multiple addresses. Check the datasheet.
- **No devices found**: If you see "Found 0 device(s)", double-check your wiring and that the device is powered.

## Suggested Extensions

1. **Add LED indicators**: Modify the code to turn on the blue LED while scanning and the green LED when a device is found. Use `digitalWrite(D12, HIGH)` and `digitalWrite(D10, HIGH)`.
2. **Add a real sensor**: Connect a BMP280 (address 0x76 or 0x77) or an SSD1306 OLED (0x3C) to see the scanner in action.
3. **Display addresses on an LCD**: Use an I2C LCD backpack to show the found addresses without the Serial Monitor.
4. **Scan both I2C buses**: The Pico has two I2C peripherals. Try scanning I2C1 on GP6 (SDA) and GP7 (SCL).

## Try It Yourself

Ready to build your own I2C scanner? Open the live example in Velxio and start experimenting: [Pico I2C Scanner on Velxio](https://velxio.dev/examples/pico-i2c-scanner). You can edit the code, add components, and see the results instantly in your browser.

![Source code for pico-i2c-scanner in the Velxio Monaco editor](/blog/blog-shots/examples/pico-i2c-scanner/code.webp)

Use the toolbar to compile and run your sketch:

![Velxio editor toolbar with compile and run controls](/blog/blog-shots/static/editor-toolbar.webp)

Adjust the simulation speed and view the Serial output:

![Velxio canvas toolbar above the simulation viewport](/blog/blog-shots/static/canvas-toolbar.webp)

Need to add more components? Open the component picker:

![Velxio component picker modal browsing parts by category](/blog/blog-shots/static/component-picker.webp)

And if you need additional libraries, the Library Manager has you covered:

![Velxio Library Manager modal listing installed Arduino libraries](/blog/blog-shots/static/library-manager.webp)

Happy scanning!
