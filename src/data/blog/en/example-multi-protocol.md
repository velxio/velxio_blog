---
author: Velxio
pubDatetime: 2026-05-18T05:01:19Z
title: "Master Serial, I2C, and SPI with Velxio's Multi-Protocol Demo"
translationKey: example-multi-protocol
featured: false
draft: false
tags:
  - arduino
  - serial
  - i2c
  - spi
  - multi-protocol
  - communication
  - advanced
description: "A walkthrough of a multi-protocol Arduino sketch that uses Serial, I2C, and SPI simultaneously, with code explanations and debugging tips."
ogImage: "/blog/blog-shots/examples/multi-protocol/code.webp"
---
## Introduction

Welcome to the **Multi-Protocol Demo** on Velxio! In this advanced tutorial, we'll explore how to combine three of the most common communication protocols in embedded systems: **Serial (USART)**, **I2C (TWI)**, and **SPI**. You'll see them all working together in a single Arduino sketch, reading a real-time clock (RTC) via I2C, performing SPI transfers, and logging everything to the Serial Monitor.

This demo is perfect for students and hobbyists who have already mastered basic Arduino projects and want to level up their skills. By the end, you'll understand how to integrate multiple protocols in one project—a must for complex builds like data loggers, sensor arrays, or IoT devices.

![Source code for multi-protocol in the Velxio Monaco editor](/blog/blog-shots/examples/multi-protocol/code.webp)

## Circuit Walkthrough

This demo is purely software-based—no external components are required! The Arduino Uno itself provides all the necessary hardware:

- **Serial (USART)**: Uses the built-in USB-to-serial converter (pins 0 and 1) for communication with the Serial Monitor.
- **I2C (TWI)**: Uses pins A4 (SDA) and A5 (SCL) to communicate with simulated I2C devices (RTC and EEPROM).
- **SPI**: Uses pins 10 (SS), 11 (MOSI), 12 (MISO), and 13 (SCK) for SPI transfers.

In a real-world scenario, you would connect:
- A DS1307 RTC module to the I2C bus (VCC, GND, SDA, SCL).
- An AT24C32 EEPROM (or similar) also on I2C.
- A SPI device (e.g., an SD card module or another microcontroller) to the SPI pins.

But for this simulation, Velxio's virtual environment handles everything internally. You can focus on the code without worrying about wiring.

![Velxio editor toolbar with compile and run controls](/blog/blog-shots/static/editor-toolbar.webp)

## Code Walkthrough

Let's break down the sketch step by step. The full code is available in the Velxio editor.

### Includes and Definitions

```cpp
#include <Wire.h>
#include <SPI.h>

#define DS1307_ADDR 0x68
#define EEPROM_ADDR 0x50
#define SS_PIN 10
```

We include the `Wire` library for I2C and the `SPI` library for SPI. The `DS1307_ADDR` is the I2C address of the RTC, and `EEPROM_ADDR` is the address of the EEPROM. `SS_PIN` is the Slave Select pin for SPI.

### Helper Functions

```cpp
byte bcdToDec(byte val) {
  return ((val >> 4) * 10) + (val & 0x0F);
}
```

This converts Binary-Coded Decimal (BCD) to decimal. The DS1307 stores time values in BCD format.

```cpp
void readRTC(byte &hr, byte &min, byte &sec) {
  Wire.beginTransmission(DS1307_ADDR);
  Wire.write(0x00);
  Wire.endTransmission();
  Wire.requestFrom(DS1307_ADDR, 3);
  sec = bcdToDec(Wire.read() & 0x7F);
  min = bcdToDec(Wire.read());
  hr  = bcdToDec(Wire.read() & 0x3F);
}
```

This reads the time from the DS1307. It sets the register pointer to 0x00 (seconds register), then requests 3 bytes. The `& 0x7F` and `& 0x3F` mask out unused bits.

```cpp
void writeEEPROM(byte reg, byte value) {
  Wire.beginTransmission(EEPROM_ADDR);
  Wire.write(reg);
  Wire.write(value);
  Wire.endTransmission();
  delay(5);
}

byte readEEPROM(byte reg) {
  Wire.beginTransmission(EEPROM_ADDR);
  Wire.write(reg);
  Wire.endTransmission();
  Wire.requestFrom(EEPROM_ADDR, 1);
  return Wire.available() ? Wire.read() : 0xFF;
}
```

These functions write and read a single byte from the EEPROM. The `delay(5)` is necessary because EEPROMs have a write cycle time.

```cpp
byte spiTransfer(byte data) {
  digitalWrite(SS_PIN, LOW);
  byte result = SPI.transfer(data);
  digitalWrite(SS_PIN, HIGH);
  return result;
}
```

This performs a full-duplex SPI transfer. We pull SS low, send a byte, receive the response, then pull SS high.

### Setup

```cpp
void setup() {
  Serial.begin(9600);
  Wire.begin();
  pinMode(SS_PIN, OUTPUT);
  digitalWrite(SS_PIN, HIGH);
  SPI.begin();

  Serial.println("===================================");
  Serial.println(" Multi-Protocol Demo");
  Serial.println(" Serial (USART) + I2C (TWI) + SPI");
  Serial.println("===================================");
  Serial.println();

  // ── I2C: Scan bus ──
  Serial.println("[I2C] Scanning bus...");
  int found = 0;
  for (byte addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {
      Serial.print("  Found device at 0x");
      if (addr < 16) Serial.print("0");
      Serial.println(addr, HEX);
      found++;
    }
  }
  Serial.print("  ");
  Serial.print(found);
  Serial.println(" device(s) on I2C bus.");
  Serial.println();

  // ── I2C: Write/read EEPROM ──
  Serial.println("[I2C] EEPROM write/read test:");
  writeEEPROM(0, 42);
  writeEEPROM(1, 99);
  byte v0 = readEEPROM(0);
  byte v1 = readEEPROM(1);
  Serial.print("  Wrote 42, read ");
  Serial.print(v0);
  Serial.println(v0 == 42 ? " [OK]" : " [FAIL]");
  Serial.print("  Wrote 99, read ");
  Serial.print(v1);
  Serial.println(v1 == 99 ? " [OK]" : " [FAIL]");
  Serial.println();

  // ── SPI: Transfer test ──
  Serial.println("[SPI] Transfer test:");
  byte spiData[] = {0xAA, 0x55, 0x42};
  for (int i = 0; i < 3; i++) {
    byte rx = spiTransfer(spiData[i]);
    Serial.print("  TX=0x");
    if (spiData[i] < 16) Serial.print("0");
    Serial.print(spiData[i], HEX);
    Serial.print(" RX=0x");
    if (rx < 16) Serial.print("0");
    Serial.println(rx, HEX);
  }
  Serial.println();

  Serial.println("Setup complete. Reading RTC...");
  Serial.println();
}
```

In `setup()`, we initialize all three protocols. Then we:
1. Scan the I2C bus for devices.
2. Write and read back values from the EEPROM to verify it works.
3. Perform a loopback SPI test (since no external device is connected, the MISO line may return the same byte or 0xFF depending on the simulator).

### Loop

```cpp
void loop() {
  // ── Serial: Print RTC time every 2 seconds ──
  byte hr, min, sec;
  readRTC(hr, min, sec);

  Serial.print("[RTC] ");
  if (hr < 10) Serial.print("0");
  Serial.print(hr);
  Serial.print(":");
  if (min < 10) Serial.print("0");
  Serial.print(min);
  Serial.print(":");
  if (sec < 10) Serial.print("0");
  Serial.print(sec);

  Serial.print("  |  Uptime: ");
  Serial.print(millis() / 1000);
  Serial.println("s");

  delay(2000);
}
```

Every 2 seconds, we read the RTC and print the time along with the system uptime. This demonstrates continuous use of all three protocols: I2C (reading RTC), Serial (printing), and SPI (though not used in loop, it's ready for use).

![Velxio canvas toolbar above the simulation viewport](/blog/blog-shots/static/canvas-toolbar.webp)

## Key Concepts

- **Protocol Multiplexing**: You can use multiple communication protocols on the same microcontroller without interference, as long as you manage the bus access correctly.
- **I2C Addressing**: Each I2C device has a unique address. The scan loop shows how to discover them.
- **SPI Chip Select**: Each SPI device needs its own SS pin. We use pin 10 here.
- **Serial Debugging**: Use Serial.print() to monitor what's happening inside your code.

## Common Pitfalls and Debugging Tips

- **I2C Address Conflicts**: Ensure no two devices share the same address. The scan helps detect this.
- **Missing Pull-up Resistors**: I2C requires pull-up resistors on SDA and SCL. In simulation, they are built-in, but on real hardware, don't forget them.
- **SPI Mode Mismatch**: Make sure the SPI mode (polarity and phase) matches your device. The default is mode 0.
- **Baud Rate Mismatch**: Serial communication requires matching baud rates. We use 9600.

![Velxio component picker modal browsing parts by category](/blog/blog-shots/static/component-picker.webp)

## Suggested Extensions

- **Add a Real Sensor**: Connect a real I2C sensor (e.g., BMP280) and log its data alongside the RTC.
- **SPI SD Card**: Add an SD card module to log data to a file.
- **Wireless Communication**: Use an ESP32 or add a Bluetooth module via Serial.
- **Visualize Data**: Send data to a Python script via Serial and plot it in real time.

![Velxio Library Manager modal listing installed Arduino libraries](/blog/blog-shots/static/library-manager.webp)

## Conclusion

You've just seen how to combine Serial, I2C, and SPI in one Arduino sketch. This multi-protocol approach is essential for advanced projects. Now it's your turn: open the example in Velxio, experiment with the code, and try adding your own devices.

**Ready to dive in?** [Launch the Multi-Protocol Demo on Velxio](https://velxio.dev/examples/multi-protocol) and start coding!
