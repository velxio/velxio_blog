---
author: Velxio
pubDatetime: 2026-05-16T05:01:05Z
title: "I2C EEPROM Read/Write with Arduino: A Complete Guide"
translationKey: example-i2c-eeprom-rw
featured: false
draft: false
tags:
  - arduino
  - i2c
  - eeprom
  - wire-library
  - communication
  - tutorial
description: "A hands-on tutorial for writing and reading data from a virtual I2C EEPROM (0x50) using Arduino's Wire library in the Velxio simulator."
ogImage: "/blog/blog-shots/examples/i2c-eeprom-rw/code.webp"
---
## Introduction

Have you ever needed to store configuration data or small amounts of non-volatile information in your Arduino projects? I2C EEPROMs are a perfect solution—they're cheap, easy to use, and require only two wires for communication. In this tutorial, we'll simulate an I2C EEPROM read/write test using Velxio, an in-browser circuit simulator with SPICE-accurate analog support. You'll learn how to write data to a virtual EEPROM at address 0x50 and read it back, verifying the results over the serial monitor.

![Source code for i2c-eeprom-rw in the Velxio Monaco editor](/blog/blog-shots/examples/i2c-eeprom-rw/code.webp)

## Circuit Walkthrough

This project is remarkably simple because the I2C EEPROM is virtual—it's built into the simulation environment. The only physical component is an Arduino Uno board. No external wiring is needed because the I2C bus (SDA on A4, SCL on A5) is internally connected to the virtual EEPROM. However, if you were building this on real hardware, you would connect:

- **Arduino Uno** – the microcontroller that runs the sketch.
- **I2C EEPROM (e.g., 24LC256)** – connected to the I2C bus with pull-up resistors on SDA and SCL.
- **Pull-up resistors** – typically 4.7kΩ each, connecting SDA and SCL to 5V.

In Velxio, the virtual EEPROM is automatically available at address 0x50, so you can focus on the code.

![Velxio editor toolbar with compile and run controls](/blog/blog-shots/static/editor-toolbar.webp)

## Code Walkthrough

Let's dive into the code. The sketch uses the `Wire` library to communicate over I2C. We define the EEPROM address as `0x50`.

```cpp
#define EEPROM_ADDR 0x50
```

### Writing to the EEPROM

The `writeEEPROM` function sends a register address and a data byte to the EEPROM.

```cpp
void writeEEPROM(byte reg, byte value) {
  Wire.beginTransmission(EEPROM_ADDR);
  Wire.write(reg);    // register address
  Wire.write(value);  // data
  Wire.endTransmission();
  delay(5); // EEPROM write cycle time
}
```

- `Wire.beginTransmission(EEPROM_ADDR)` starts communication with the EEPROM.
- `Wire.write(reg)` sends the register (memory address) we want to write to.
- `Wire.write(value)` sends the data byte.
- `Wire.endTransmission()` ends the transmission.
- `delay(5)` simulates the EEPROM's write cycle time (typically 5 ms).

### Reading from the EEPROM

The `readEEPROM` function first sends the register address, then requests one byte from the EEPROM.

```cpp
byte readEEPROM(byte reg) {
  Wire.beginTransmission(EEPROM_ADDR);
  Wire.write(reg);
  Wire.endTransmission();

  Wire.requestFrom(EEPROM_ADDR, 1);
  if (Wire.available()) {
    return Wire.read();
  }
  return 0xFF;
}
```

- After sending the register address, we call `Wire.requestFrom(EEPROM_ADDR, 1)` to request one byte.
- `Wire.available()` checks if data is ready, then `Wire.read()` reads it.
- If something goes wrong, we return `0xFF` as an error indicator.

### Setup and Test

In `setup()`, we initialize the Wire library and serial communication. Then we write a test pattern: values 10, 20, 30, ... up to 80 to registers 0 through 7. After writing, we read back each register and compare it to the expected value, printing OK or FAIL.

```cpp
void setup() {
  Wire.begin();
  Serial.begin(9600);

  Serial.println("============================");
  Serial.println(" I2C EEPROM R/W Test (0x50)");
  Serial.println("============================");
  Serial.println();

  // Write test pattern
  Serial.println("Writing test data...");
  for (byte i = 0; i < 8; i++) {
    byte value = (i + 1) * 10;  // 10, 20, 30, ...
    writeEEPROM(i, value);
    Serial.print("  Write reg[");
    Serial.print(i);
    Serial.print("] = ");
    Serial.println(value);
  }

  Serial.println();
  Serial.println("Reading back...");

  // Read back and verify
  byte errors = 0;
  for (byte i = 0; i < 8; i++) {
    byte expected = (i + 1) * 10;
    byte actual = readEEPROM(i);
    Serial.print("  Read  reg[");
    Serial.print(i);
    Serial.print("] = ");
    Serial.print(actual);

    if (actual == expected) {
      Serial.println("  [OK]");
    } else {
      Serial.print("  [FAIL] expected ");
      Serial.println(expected);
      errors++;
    }
  }

  Serial.println();
  if (errors == 0) {
    Serial.println("All tests PASSED!");
  } else {
    Serial.print(errors);
    Serial.println(" test(s) FAILED.");
  }
}
```

The `loop()` is empty except for a delay, as the test runs only once.

![Velxio canvas toolbar above the simulation viewport](/blog/blog-shots/static/canvas-toolbar.webp)

## Key Concepts

- **I2C Protocol**: A two-wire serial bus (SDA and SCL) that allows multiple devices to communicate. Each device has a unique address.
- **EEPROM**: Electrically Erasable Programmable Read-Only Memory. It retains data when power is off, making it ideal for storing settings.
- **Wire Library**: Arduino's built-in library for I2C communication. Functions like `beginTransmission()`, `write()`, `requestFrom()`, and `read()` are essential.
- **Write Cycle Time**: EEPROMs need a short delay after writing to complete the operation. Ignoring this can cause data corruption.

## Common Pitfalls and Debugging Tips

- **Wrong Address**: Ensure the EEPROM address matches your hardware. The virtual EEPROM uses `0x50`. If you use a different address, communication will fail.
- **Missing Pull-up Resistors**: On real hardware, I2C lines need pull-up resistors. Without them, the bus may not work. In Velxio, this is handled automatically.
- **Incorrect Register Size**: Some EEPROMs use 16-bit register addresses. Our example uses 8-bit addresses, which is fine for small EEPROMs. For larger ones, you may need to send two address bytes.
- **Serial Monitor Baud Rate**: Make sure the serial monitor is set to 9600 baud, or change `Serial.begin()` to match.
- **Delay After Write**: Always include a delay (e.g., 5 ms) after writing to allow the EEPROM to complete the write cycle.

![Velxio component picker modal browsing parts by category](/blog/blog-shots/static/component-picker.webp)

## Suggested Extensions

- **Write and Read Larger Data**: Modify the code to write and read a string or an array of bytes.
- **Use a Real EEPROM Model**: Add an external EEPROM component (like 24LC256) from the component picker and wire it up.
- **Add Error Correction**: Implement a checksum to verify data integrity.
- **Create a Menu System**: Use the EEPROM to store user preferences and build a simple menu over serial.

![Velxio Library Manager modal listing installed Arduino libraries](/blog/blog-shots/static/library-manager.webp)

## Conclusion

You've just built a complete I2C EEPROM read/write test in Velxio! This project demonstrates the fundamentals of I2C communication and non-volatile storage. The virtual EEPROM makes it easy to experiment without hardware. Now you can apply these concepts to real-world projects like data loggers, configuration storage, or even game save states.

Ready to try it yourself? Open the live example in Velxio and run the simulation: [I2C EEPROM Read/Write on Velxio](https://velxio.dev/examples/i2c-eeprom-rw). Happy coding!
