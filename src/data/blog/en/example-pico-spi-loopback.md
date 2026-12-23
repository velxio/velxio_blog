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
description: "A step-by-step guide to building and testing an SPI loopback on the Raspberry Pi Pico using Velxio's in-browser simulator. Includes circuit wiring, code walkthrough, and debugging tips."
ogImage: "/blog/blog-shots/examples/pico-spi-loopback/circuit-2026-12.webp"
---
## Introduction

SPI (Serial Peripheral Interface) is a synchronous serial communication protocol widely used to connect microcontrollers to sensors, displays, and other peripherals. In this tutorial, we'll build a simple SPI loopback test on the Raspberry Pi Pico using the Velxio in-browser simulator. The Pico will send five bytes over SPI0, and a single wire from its MOSI pin to its MISO pin will bring each one straight back. This is a great way to verify that your SPI hardware and wiring are working correctly before moving on to more complex projects.

![Circuit diagram of pico-spi-loopback on the Velxio simulator canvas](/blog/blog-shots/examples/pico-spi-loopback/circuit-2026-12.webp)

## Circuit Walkthrough

Let's look at the components and wiring in this circuit.

### Components

- **Raspberry Pi Pico** (the brain of the operation)
- **One jumper wire**, orange in the simulator, that joins the MOSI pin (GP19) to the MISO pin (GP16)

### Wiring

The Pico's SPI0 pins are mapped as follows:
- **MOSI (Master Out Slave In)**: GP19, physical pin 25 (called SPI0 TX on the Pico pinout)
- **MISO (Master In Slave Out)**: GP16, physical pin 21 (called SPI0 RX)
- **SCK (Serial Clock)**: GP18, physical pin 24, with nothing connected to it in this test
- **CS (Chip Select)**: GP17, physical pin 22, not used in this loopback test

There is only one wire to connect: the orange one (`#ff8800`), from GP19 to GP16. Both ends are on the same board, so the circuit needs nothing else, not even a ground wire.

This simple setup closes the loop: whatever the Pico sends on MOSI comes straight back to it on MISO.

## Code Walkthrough

Here's the full Arduino sketch for the Pico:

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

### How It Works

1. **Serial Setup**: We start serial communication at 115200 baud to print results to the Serial Monitor.
2. **SPI Initialization**: `SPI.begin()` initializes the SPI0 peripheral. `SPI.beginTransaction()` configures the bus with a clock speed of 1 MHz, MSB-first data order, and SPI mode 0 (CPOL=0, CPHA=0).
3. **Test Data**: We define an array of five test bytes: `0x55`, `0xAA`, `0xFF`, `0x00`, and `0x42`. These cover alternating bits, all ones, all zeros, and a mixed pattern.
4. **Loopback Transfer**: For each byte, we call `SPI.transfer()`. It sends a byte on MOSI and, at the same time, receives one on MISO. Because the wire joins the two pins, the received byte should match the sent byte.
5. **Result Display**: The sketch prints the transmitted (TX) and received (RX) bytes in hexadecimal, along with a "MATCH" or "DIFFER" status.
6. **Cleanup**: `SPI.endTransaction()` releases the SPI bus.

When you run the sketch, the Serial Monitor shows this:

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

## Key Concepts

- **SPI Protocol**: SPI is a full-duplex, synchronous protocol with a master (the Pico) and one or more slaves. It uses four wires: MOSI, MISO, SCK, and CS (chip select). In this loopback test, only MOSI and MISO are wired: the Pico still puts its clock on GP18, but there is no second chip to use it, and none to select.
- **Loopback**: Connecting MOSI to MISO allows the master to receive its own transmitted data. This is a common test to verify that the SPI hardware and wiring are functional.
- **SPI Modes**: The mode (0, 1, 2, or 3) defines the clock polarity and phase. Mode 0 (CPOL=0, CPHA=0) is the most common.
- **Baud Rate**: The serial monitor baud rate (115200) must match the sketch's `Serial.begin()` setting.

## Common Pitfalls and Debugging Tips

- **Wrong Pin Mapping**: The sketch never sets the SPI pins, so `SPI.begin()` uses the Pico's default ones: GP19 for MOSI and GP16 for MISO. On the board, GP18, GND, and GP17 sit between them, so count the pins before you connect the wire. In Velxio, rest the mouse on a pin to see its name.
- **Missing Ground**: This circuit needs no ground wire, because both pins are on the same board. As soon as you connect another device, join its GND to the Pico's GND: without a common ground, the two cannot read each other reliably.
- **Serial Monitor Not Showing Output**: The Serial Monitor opens by itself when you run the sketch, and the screen icon above the canvas (**Toggle Serial Monitor**) shows or hides it. The sketch prints at 115200 baud, so leave the monitor's rate on **Auto** or choose 115200.
- **The Output Stops After the Test**: The test runs only once. The bytes are sent in `setup()`, and `loop()` just waits. Stop the simulation and run it again to repeat the test.
- **Loopback Not Working**: If a line says DIFFER, the wire does not join GP19 and GP16. With nothing connected to MISO, Velxio reads 0xFF for every byte, so only the 0xFF line says MATCH, and only by chance. A real Pico usually reads 0x00 in that case, because its pins start with their internal pull-down enabled, and then the line that matches by chance is the 0x00 one.

## Suggested Extensions

- **Break the Loop**: Stop the simulation, click the wire, delete it, and run the sketch again. Four of the five lines now say DIFFER: that is what a cut MISO line looks like.
- **Use a Different SPI Mode**: Change `SPI_MODE0` to `SPI_MODE1`, `SPI_MODE2`, or `SPI_MODE3`. All five lines still say MATCH, because the Pico sends and reads with the same clock. The mode matters once another chip is on the bus, since both have to use the same one.
- **Increase Clock Speed**: Change `1000000` to `8000000` (8 MHz) or `16000000` (16 MHz). Over such a short wire, the bytes should still match.
- **Send Your Own Bytes**: Add values to `testBytes`. The `for` loop sends them too, because `count` comes from `sizeof(testBytes)`.
- **Interface with a Real SPI Device**: Replace the loopback with an SPI sensor (e.g., temperature sensor) and read its data.

## Try It Yourself

Ready to build this project? Open the live example in Velxio and start experimenting:

[**Open Pico SPI Loopback in Velxio**](https://velxio.dev/examples/pico-spi-loopback)

Use the Velxio editor toolbar to compile and run the code, and open the Serial Monitor to see the results. The canvas toolbar lets you zoom and pan the circuit. If you need to add components, use the component picker.

![Velxio editor toolbar with compile and run controls](/blog/blog-shots/static/editor-toolbar.webp)

![Velxio canvas toolbar above the simulation viewport](/blog/blog-shots/static/canvas-toolbar.webp)

![Velxio component picker modal browsing parts by category](/blog/blog-shots/static/component-picker.webp)

Happy building!
