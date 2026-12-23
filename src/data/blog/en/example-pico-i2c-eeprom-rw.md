---
author: Velxio
pubDatetime: 2026-06-12T05:02:44Z
title: "Pico I2C EEPROM Read/Write: Simulate Non-Volatile Memory in Your Browser"
translationKey: example-pico-i2c-eeprom-rw
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - eeprom
  - arduino
  - simulation
  - embedded
description: "A step-by-step guide to simulating I2C EEPROM read/write with the Raspberry Pi Pico in Velxio, including circuit wiring, code walkthrough, and debugging tips."
ogImage: "/blog/blog-shots/examples/pico-i2c-eeprom-rw/circuit-2026-12.webp"
---
## Introduction

Have you ever wanted to store data that survives a power cycle? In embedded systems, EEPROM (Electrically Erasable Programmable Read-Only Memory) is the go‑to for non‑volatile storage. Today, we’ll simulate an I2C EEPROM read/write operation using the Raspberry Pi Pico—all inside your browser with Velxio. No hardware required!

We’ll write a few bytes to the EEPROM, read them back, and verify they match. Along the way, you’ll learn about the I2C protocol, the Wire library, and how to debug serial output. Let’s dive in!

## Circuit Walkthrough

Open the example in Velxio and you’ll see the circuit on the canvas. The main components are:

- **Raspberry Pi Pico** (the microcontroller)
- **24C01 EEPROM** (the memory chip): it holds 128 bytes and answers on the I2C bus at address `0x50`

![Circuit diagram of pico-i2c-eeprom-rw on the Velxio simulator canvas](/blog/blog-shots/examples/pico-i2c-eeprom-rw/circuit-2026-12.webp)

### Wiring Details

| From                     | To         | Wire Color       |
|--------------------------|------------|------------------|
| Pico GP4                 | EEPROM SDA | Blue (#2196f3)   |
| Pico GP5                 | EEPROM SCL | Orange (#ff9800) |
| Pico 3V3                 | EEPROM VCC | Red (#ff0000)    |
| Pico GND.1               | EEPROM GND | Black (#000000)  |
| EEPROM A0, A1, A2 and WP | EEPROM GND | Black (#000000)  |

GP4 and GP5 are the pins the `Wire` library uses by default on the Pico: SDA carries the data and SCL the clock. The last row is four wires, one per pin; on the canvas they overlap along the edges of the chip.

> **Note:** A0, A1 and A2 set the last three bits of the chip’s I2C address: with all three at GND, it is `0x50`. WP is the write‑protect pin: at GND, the chip accepts writes.

## Code Walkthrough

Let’s break down the Arduino sketch. The code uses the `Wire` library to communicate over I2C.

### Includes and Definitions

```cpp
// Raspberry Pi Pico — I2C EEPROM Read/Write
// Writes data to the 24C01 EEPROM at 0x50 (SDA = GP4, SCL = GP5) and reads it back

#include <Wire.h>

#define EEPROM_ADDR 0x50
```

We include the Wire library and define the EEPROM’s I2C address as `0x50`. That is the address of a 24C01 with A0, A1 and A2 at GND.

### Helper Functions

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

- **`eepromWrite`**: Sends the memory address followed by the data byte. The `delay(5)` gives the EEPROM time to finish its internal write cycle (up to 5 ms).
- **`eepromRead`**: First sends the memory address (a “dummy write”), then requests one byte from the EEPROM. Returns the byte or `0xFF` if nothing available.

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

- Initializes serial at 115200 baud and the I2C bus with `Wire.begin()`.
- Writes 8 bytes (`0xDE, 0xAD, 0xBE, 0xEF, 0xCA, 0xFE, 0xBA, 0xBE`) to addresses 0–7.
- Reads back each address and compares with the original data. Prints “OK” or “FAIL”.
- Finally prints the number of passed tests.

### Loop

```cpp
void loop() {
  delay(10000);
}
```

Nothing to do repeatedly—the test runs once in `setup()`. The loop just delays to keep the serial output visible.

## Key Concepts

- **I2C Protocol**: A two‑wire serial bus (SDA, SCL) for communication between microcontrollers and peripherals. Each device has a unique address.
- **Wire Library**: Arduino’s built‑in library for I2C. `beginTransmission()`, `write()`, `endTransmission()`, `requestFrom()`, and `read()` are the core functions.
- **EEPROM Addressing**: The 24C01 holds 128 bytes, at addresses `0x00` to `0x7F`. We write a memory address byte before the data.
- **Write Cycle Delay**: EEPROMs need a few milliseconds to store data. The `delay(5)` ensures the write completes before the next operation.

## Common Pitfalls & Debugging Tips

1. **Wrong I2C Address**: Double‑check the EEPROM address. Common addresses are `0x50` to `0x57` (depending on A0/A1/A2 pins).
2. **Missing Pull‑up Resistors**: In real hardware, SDA and SCL need pull‑up resistors (about 4.7 kΩ), and a bare 24C01 has none: connect one from SDA to 3V3 and another from SCL to 3V3. In Velxio the bus works without drawing them.
3. **Serial Monitor Baud Rate**: Ensure the serial monitor is set to **115200 baud**. Mismatch causes gibberish.
4. **Write Cycle Timing**: On a real chip, if you skip the `delay(5)`, the next byte arrives while the EEPROM is still storing the last one, and it gets lost. The simulated 24C01 stores each byte at once, so in Velxio the test passes either way.
5. **All Eight Bytes Say FAIL**: The EEPROM is not answering, so `eepromRead` returns `0xFF` every time. Check that SDA goes to GP4 and SCL to GP5, that the chip has power (3V3 and GND), and that you are signed in to Velxio.

## Suggested Extensions

- **Store and retrieve sensor data**: Read a temperature sensor and save the last value to EEPROM.
- **Add a button**: Use a push button to trigger a read or write.
- **Fill the whole chip**: Change the code to write and check all 128 bytes.
- **Use the EEPROM for configuration**: Store calibration values or user settings.

## Try It Yourself!

Ready to experiment? Open the live example in Velxio:

[**Launch Pico I2C EEPROM R/W**](https://velxio.dev/examples/pico-i2c-eeprom-rw)

Sign in to Velxio (a free account is enough) and click the **Run** button in the editor toolbar to compile and simulate. The 24C01 is a custom chip, and Velxio compiles those only for signed‑in users: without an account, the test ends with `Result: 0/8 passed`.

![Velxio editor toolbar with compile and run controls](/blog/blog-shots/static/editor-toolbar.webp)

Watch the serial output in the console. All 8 bytes should come back as they were written:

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

The simulated chip starts empty each time you change the sketch or press **Reset**. A real 24C01 keeps its bytes with the power off.

Use the canvas toolbar to zoom, pan, and inspect the circuit.

![Velxio canvas toolbar above the simulation viewport](/blog/blog-shots/static/canvas-toolbar.webp)

Need to add more components? Open the component picker to browse parts.

![Velxio component picker modal browsing parts by category](/blog/blog-shots/static/component-picker.webp)

Happy simulating!
