---
author: Velxio
pubDatetime: 2026-06-12T05:02:44Z
title: "Pico I2C EEPROM Read/Write: Simulate Non-Volatile Memory in Velxio"
translationKey: example-pico-i2c-eeprom-rw
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - eeprom
  - arduino
  - simulation
  - tutorial
description: "A step-by-step tutorial on using the Raspberry Pi Pico to communicate with a virtual I2C EEPROM in Velxio. Includes circuit wiring, code walkthrough, and debugging tips."
ogImage: "/blog/blog-shots/examples/pico-i2c-eeprom-rw/code.webp"
---
## Introduction

Have you ever wanted to store data that survives a power cycle in your microcontroller projects? That's where EEPROM (Electrically Erasable Programmable Read-Only Memory) comes in. In this tutorial, we'll use the **Raspberry Pi Pico** to write data to a virtual I2C EEPROM and read it back—all inside the Velxio browser-based simulator. No hardware required!

We'll also add two LEDs to give visual feedback: a red LED blinks during a write operation, and a green LED blinks during a read. By the end, you'll understand the basics of I2C communication, EEPROM addressing, and how to simulate non-volatile memory in Velxio.

![Source code for pico-i2c-eeprom-rw in the Velxio Monaco editor](/blog/blog-shots/examples/pico-i2c-eeprom-rw/code.webp)

## Circuit Walkthrough

Let's look at the components and wiring. The circuit is simple:

- **Raspberry Pi Pico** (the brain)
- **Red LED** (write indicator) connected to pin D12
- **Green LED** (read indicator) connected to pin D10
- Two ground wires connecting the LED cathodes to GND

### Wiring Details

| Component | Pin | Connects to | Wire Color |
|-----------|-----|-------------|------------|
| Red LED (anode) | A | Pico D12 | Red (#ff4444) |
| Red LED (cathode) | C | Pico GND.1 | Black |
| Green LED (anode) | A | Pico D10 | Green (#00cc00) |
| Green LED (cathode) | C | Pico GND.1 | Black |

> **Note:** The virtual EEPROM is built into the Velxio simulation environment. You don't need to add a separate component—it's automatically available at I2C address `0x50` when you use the `Wire` library.

![Velxio editor toolbar with compile and run controls](/blog/blog-shots/static/editor-toolbar.webp)

## Code Walkthrough

We'll write an Arduino sketch that communicates with the EEPROM over I2C. The code is divided into three parts: helper functions, setup, and loop.

### Helper Functions

```cpp
#include <Wire.h>

#define EEPROM_ADDR 0x50

void eepromWrite(byte memAddr, byte data) {
  Wire.beginTransmission(EEPROM_ADDR);
  Wire.write(memAddr);
  Wire.write(data);
  Wire.endTransmission();
  delay(5); // EEPROM write cycle
}

byte eepromRead(byte memAddr) {
  Wire.beginTransmission(EEPROM_ADDR);
  Wire.write(memAddr);
  Wire.endTransmission();
  Wire.requestFrom(EEPROM_ADDR, 1);
  return Wire.available() ? Wire.read() : 0xFF;
}
```

- `eepromWrite()`: Sends the memory address followed by the data byte. The `delay(5)` simulates the EEPROM's internal write time.
- `eepromRead()`: Sends the memory address, then requests one byte from the EEPROM. Returns `0xFF` if no data is available.

### Setup Function

```cpp
void setup() {
  Serial.begin(115200);
  delay(500);
  Wire.begin();
  Serial.println("=== Pico I2C EEPROM Test ===");
  Serial.println();

  // Write 8 bytes
  Serial.println("Writing 8 bytes...");
  byte testData[] = {0xDE, 0xAD, 0xBE, 0xEF, 0xCA, 0xFE, 0xBA, 0xBE};
  for (int i = 0; i < 8; i++) {
    eepromWrite(i, testData[i]);
    Serial.print("  ["); Serial.print(i);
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
    Serial.print("  ["); Serial.print(i);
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

- Initializes serial communication at 115200 baud.
- Starts the I2C bus with `Wire.begin()`.
- Writes 8 bytes of test data (a classic "DEADBEEF" pattern) to addresses 0 through 7.
- Reads back each address and compares with the expected value, printing pass/fail.

### Loop Function

```cpp
void loop() {
  delay(10000);
}
```

Nothing to do in the loop—the test runs once on startup.

![Velxio canvas toolbar above the simulation viewport](/blog/blog-shots/static/canvas-toolbar.webp)

## Key Concepts

### I2C Communication
I2C (Inter-Integrated Circuit) is a two-wire protocol using SDA (data) and SCL (clock). The Pico acts as the **master**, and the EEPROM is the **slave** at address `0x50`. The `Wire` library handles the low-level protocol.

### EEPROM Addressing
EEPROMs have internal memory addresses. In our example, we use addresses 0 to 7. The `eepromWrite` function first sends the memory address, then the data. The `eepromRead` function sends the address, then reads one byte.

### Write Cycle Time
Real EEPROMs need a few milliseconds to write data internally. We simulate this with `delay(5)`. Without it, a subsequent read might return old data.

### Visual Feedback with LEDs
- **Red LED** on pin D12: We can modify the code to turn it on during writes.
- **Green LED** on pin D10: We can turn it on during reads.

In the current code, the LEDs are not explicitly controlled, but you can easily add `digitalWrite()` calls to make them blink.

![Velxio component picker modal browsing parts by category](/blog/blog-shots/static/component-picker.webp)

## Common Pitfalls and Debugging Tips

1. **Wrong I2C Address**: The default EEPROM address is `0x50`. If you use a different address, communication will fail. Always check the datasheet.
2. **Missing Pull-up Resistors**: In real hardware, I2C lines need pull-up resistors. Velxio simulates them internally, so you don't need to add them.
3. **Baud Rate Mismatch**: Ensure the Serial Monitor baud rate matches `115200`. Otherwise, you'll see garbage.
4. **Write Cycle Delay**: Forgetting the `delay(5)` after a write can cause read errors. Always include it.
5. **LED Wiring**: LEDs are polarized. The anode (long leg) connects to the Pico pin, and the cathode (short leg) to GND. In Velxio, the LED component has pins labeled A (anode) and C (cathode).

![Velxio Library Manager modal listing installed Arduino libraries](/blog/blog-shots/static/library-manager.webp)

## Suggested Extensions

- **Add LED Blinking**: Modify the code to turn on the red LED during writes and the green LED during reads. Use `pinMode()` and `digitalWrite()`.
- **Write More Data**: Extend the test to write 256 bytes and verify them.
- **Use a Different EEPROM Address**: Change `EEPROM_ADDR` to `0x51` and see if the simulation still works (it won't, unless you add a second EEPROM).
- **Implement a Menu**: Use the Serial Monitor to let the user choose to write or read specific addresses.
- **Simulate Power Loss**: In Velxio, you can stop and restart the simulation to see if the EEPROM retains data (it does!).

## Call to Action

Ready to try it yourself? Open the live example in Velxio and run the simulation: [Pico I2C EEPROM R/W](https://velxio.dev/examples/pico-i2c-eeprom-rw). Experiment with the code, change the test data, or add your own features. Happy simulating!
