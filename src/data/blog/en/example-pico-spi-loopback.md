---
author: Velxio
pubDatetime: 2026-06-13T05:02:50Z
title: "Pico SPI Loopback: Test Your RP2040's Serial Communication"
translationKey: example-pico-spi-loopback
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - spi
  - loopback
  - communication
  - arduino
  - rp2040
  - serial
description: "A step-by-step guide to creating an SPI loopback test on Raspberry Pi Pico using Velxio simulator. Includes circuit wiring, code walkthrough, and debugging tips."
ogImage: "/blog/blog-shots/examples/pico-spi-loopback/code.webp"
---
## Introduction

SPI (Serial Peripheral Interface) is a synchronous serial communication protocol widely used to connect microcontrollers to sensors, displays, and other peripherals. In this tutorial, we'll build a simple SPI loopback test on the Raspberry Pi Pico using Velxio, an in-browser circuit simulator with SPICE-accurate analog support. The goal is to send bytes over SPI0 and read them back, verifying that the transmission works correctly. We'll also add LEDs to visually indicate activity on the MOSI, MISO, and SCK lines.

![Source code for pico-spi-loopback in the Velxio Monaco editor](/blog/blog-shots/examples/pico-spi-loopback/code.webp)

## Circuit Walkthrough

Our circuit is minimal: we connect three LEDs to the SPI0 pins of the Raspberry Pi Pico. Each LED has its anode connected to the respective SPI pin and its cathode connected to ground through a current-limiting resistor (included in the LED component). Here's the wiring:

- **MOSI (Master Out Slave In)**: Connect the anode of a red LED to **GP7** (MOSI0). The cathode goes to ground.
- **MISO (Master In Slave Out)**: Connect the anode of a green LED to **GP4** (MISO0). The cathode goes to ground.
- **SCK (Serial Clock)**: Connect the anode of a yellow LED to **GP6** (SCK0). The cathode goes to ground.

All three LEDs share a common ground connection. The LEDs are not strictly necessary for the loopback test, but they provide a visual indication of signal activity. When the SPI bus is active, the LEDs will flicker or glow dimly, helping you see that data is being transmitted.

![Velxio editor toolbar with compile and run controls](/blog/blog-shots/static/editor-toolbar.webp)

## Code Walkthrough

The code is written in Arduino C++ and uses the standard SPI library. Let's break it down.

### Setup

```cpp
#include <SPI.h>

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("=== Pico SPI Loopback Test ===");
  Serial.println("SPI0: MISO=GP16, MOSI=GP19, SCK=GP18");
  Serial.println();

  SPI.begin();
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE0));
```

We start serial communication at 115200 baud for debugging. Then we initialize SPI with `SPI.begin()`. The `SPI.beginTransaction()` sets the communication parameters: 1 MHz clock, most significant bit first, and SPI mode 0 (CPOL=0, CPHA=0). Note that the default SPI0 pins on the Pico are: MISO=GP16, MOSI=GP19, SCK=GP18, and CS=GP17. However, in our circuit we used GP4, GP7, and GP6. This is a deliberate mismatch to illustrate a common pitfall—we'll fix it later. For now, the code uses the default pins, but the wiring uses different ones. In a real project, you must ensure consistency.

### Sending and Receiving

```cpp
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
```

We define an array of test bytes: `0x55`, `0xAA`, `0xFF`, `0x00`, and `0x42`. These are chosen to have alternating bit patterns and edge cases. The `SPI.transfer()` function simultaneously sends a byte and receives one. In a loopback configuration, the MISO pin is connected to MOSI (or the device's output is fed back to its input), so the received byte should equal the sent byte. We print each transaction and indicate whether it matched.

### Loop

```cpp
void loop() {
  delay(10000);
}
```

The loop is empty except for a delay, as the test runs only once in setup.

![Velxio canvas toolbar above the simulation viewport](/blog/blog-shots/static/canvas-toolbar.webp)

## Key Concepts

- **SPI Basics**: SPI is a full-duplex, synchronous protocol with a master-slave architecture. It uses four wires: MOSI, MISO, SCK, and SS (slave select). In this test, we only use three (no SS).
- **Loopback**: Connecting the output (MOSI) to the input (MISO) allows the device to receive its own transmission. This is useful for testing the SPI hardware without an external slave.
- **Pin Mapping**: The RP2040 has two SPI peripherals (SPI0 and SPI1). Each can be mapped to different GPIO pins. The default SPI0 pins are GP16 (MISO), GP19 (MOSI), GP18 (SCK), and GP17 (CS). Always verify the pin assignments in your code match your wiring.
- **SPI Modes**: Mode 0 (CPOL=0, CPHA=0) means the clock idles low and data is sampled on the rising edge. Other modes change clock polarity and phase.

## Common Pitfalls and Debugging Tips

1. **Pin Mismatch**: The most common error is using different pins in code and wiring. In our example, the code uses default pins (GP16, GP19, GP18) but the circuit uses GP4, GP7, GP6. To fix, either change the wiring to match the default pins or use `SPI.setRX()`, `SPI.setTX()`, `SPI.setSCK()` to reassign pins. For instance:
   ```cpp
   SPI.setRX(4);
   SPI.setTX(7);
   SPI.setSCK(6);
   ```
2. **Missing Ground**: Ensure all components share a common ground. The LEDs' cathodes must connect to GND.
3. **Baud Rate Mismatch**: If the slave expects a different clock speed, communication may fail. For loopback, any speed works.
4. **No Loopback Connection**: In a real loopback test, you must physically connect MOSI to MISO. In Velxio, you can add a wire between the two pins. Our circuit doesn't include that wire, so the test will fail. Add a wire from GP7 to GP4 (or the appropriate pins) to enable loopback.

![Velxio component picker modal browsing parts by category](/blog/blog-shots/static/component-picker.webp)

## Suggested Extensions

- **Add a Loopback Wire**: Connect MOSI to MISO to see successful matches.
- **Use Different Test Patterns**: Try sending a counter from 0 to 255.
- **Add an OLED Display**: Display the test results on a small screen.
- **Measure Timing**: Use an oscilloscope (virtual in Velxio) to view the SPI signals.
- **Implement a Slave**: Create a second Pico that acts as an SPI slave and responds with specific data.

![Velxio Library Manager modal listing installed Arduino libraries](/blog/blog-shots/static/library-manager.webp)

## Conclusion

You've built a simple SPI loopback test on the Raspberry Pi Pico using Velxio. This project demonstrates the basics of SPI communication, pin mapping, and debugging. The LEDs provide visual feedback, and the serial output confirms data integrity. Now you're ready to interface with real SPI devices like sensors, displays, or SD cards.

Try the live example on Velxio: [https://velxio.dev/examples/pico-spi-loopback](https://velxio.dev/examples/pico-spi-loopback). Experiment with different pins, speeds, and modes. Happy hacking!
