---
author: Velxio
pubDatetime: 2026-06-15T05:02:48Z
title: "Pico Multi-Protocol Demo: Serial, I2C, SPI & ADC on RP2040"
translationKey: example-pico-multi-protocol
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - rp2040
  - i2c
  - spi
  - adc
  - serial
  - multi-protocol
  - arduino
description: "A comprehensive tutorial demonstrating Serial, I2C, SPI, and ADC on the Raspberry Pi Pico using the Velxio simulator. Includes circuit walkthrough, code analysis, and debugging tips."
ogImage: "/blog/blog-shots/examples/pico-multi-protocol/circuit-2026-12.webp"
---
## Introduction

Welcome to the **Pico Multi-Protocol Demo**! In this tutorial, we'll explore how to use the Raspberry Pi Pico (RP2040) to communicate over multiple protocols simultaneously: **Serial**, **I2C**, **SPI**, and **ADC**. This is an advanced example that brings together several key skills for embedded development. We'll build the circuit in the Velxio simulator, write the code, and walk through each part step by step.

![Circuit diagram of pico-multi-protocol on the Velxio simulator canvas](/blog/blog-shots/examples/pico-multi-protocol/circuit-2026-12.webp)

## Circuit Walkthrough

Let's look at the components and wiring. The circuit uses a Raspberry Pi Pico, several peripherals and a loopback wire:

- **DS3231 clock module (rtc1)**: An I2C real-time clock (RTC) at address **0x68**. SDA connects to **GP4** (blue wire) and SCL to **GP5** (orange wire). VCC goes to 3V3, GND to GND.
- **24C01 EEPROM (eeprom1)**: A 128-byte I2C memory chip at address **0x50**. It shares both lines with the clock: SDA on GP4, SCL on GP5. VCC goes to 3V3, GND to GND. The address pins A0, A1 and A2 go to GND, which sets the address to 0x50. WP (write protect) also goes to GND, which allows writing.
- **Potentiometer (pot-adc)**: The signal pin (SIG) connects to **A0** (GP26) with the purple wire. VCC goes to 3V3, GND to GND.
- **Green LED (led-gpio)**: The anode (A) connects to **GP25** through a 220 Ω resistor: the green wire runs from GP25 to the resistor, and a red one from the resistor to the anode. GP25 is the pin of the Pico's built-in LED; on the canvas, its wire starts at the USB connector. The cathode (C) goes to GND.
- **Loopback wire**: A short orange wire joins **GP19** (MOSI) to **GP16** (MISO), so the SPI port reads back what it sends.

All parts share a common ground (black wires). The clock, the EEPROM and the potentiometer are powered from the 3V3 pin (red wires). The wiring is straightforward: it uses the Pico's default pins for I2C0 (GP4 and GP5) and SPI0 (GP16 and GP19), so the code doesn't have to name them.

## Code Walkthrough

The code is written in Arduino C++ and uses the `Wire` and `SPI` libraries. Let's break it down section by section.

### Setup

```cpp
// Raspberry Pi Pico — Multi-Protocol Demo
// Tests Serial, I2C, SPI, and ADC all together

#include <Wire.h>
#include <SPI.h>

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.begin(115200);
  delay(500);

  Serial.println("==============================");
  Serial.println(" Pico Multi-Protocol Demo");
  Serial.println("==============================");
  Serial.println();
```

We start by initializing the built-in LED and Serial at **115200 baud**. The delay gives time for the serial monitor to connect.

### 1. I2C Scanner

```cpp
  // ── 1. I2C Scanner ──
  Wire.begin();
  Serial.println("[I2C] Scanning bus...");
  int found = 0;
  for (byte addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {
      found++;
      Serial.print("  Found device at 0x");
      if (addr < 16) Serial.print('0');
      Serial.println(addr, HEX);
    }
  }
  Serial.print("  Total devices: ");
  Serial.println(found);
  Serial.println();
```

This scans all possible I2C addresses (1-126) and reports any that acknowledge. In this circuit it finds two: **0x50** (EEPROM) and **0x68** (RTC). The EEPROM is a custom chip in Velxio and needs a signed-in account to compile: without one, the scanner finds only the clock at 0x68, and the EEPROM test below prints no result.

### 2. I2C EEPROM R/W

```cpp
  // ── 2. I2C EEPROM R/W ──
  Serial.println("[I2C] EEPROM test at 0x50...");
  Wire.beginTransmission(0x50);
  Wire.write(0x00);  // register 0
  Wire.write(0x42);  // data
  Wire.endTransmission();
  delay(5);

  Wire.beginTransmission(0x50);
  Wire.write(0x00);
  Wire.endTransmission();
  Wire.requestFrom(0x50, 1);
  if (Wire.available()) {
    byte val = Wire.read();
    Serial.print("  Wrote 0x42, Read 0x");
    Serial.print(val, HEX);
    Serial.println(val == 0x42 ? " — OK" : " — FAIL");
  }
  Serial.println();
```

We write the value **0x42** to register 0 of the EEPROM at address **0x50**, then read it back to verify. If both values match, the line ends in **OK**. This tests basic I2C read/write.

### 3. I2C RTC

```cpp
  // ── 3. I2C RTC ──
  Serial.println("[I2C] Reading RTC at 0x68...");
  Wire.beginTransmission(0x68);
  Wire.write(0x00);
  Wire.endTransmission();
  Wire.requestFrom(0x68, 3);
  if (Wire.available() >= 3) {
    byte sec = ((Wire.read() & 0x7F) >> 4) * 10 + (Wire.read() & 0x0F);
    byte min2 = Wire.read();
    (void)sec;
    (void)min2;
    Serial.println("  RTC responded OK");
  }
  Serial.println();
```

Here we read the time registers of the DS3231 clock at address **0x68**. The code reads three bytes (seconds, minutes, hours) but only checks if the device responded: it discards the values and doesn't print the time.

### 4. SPI Loopback

```cpp
  // ── 4. SPI Loopback ──
  Serial.println("[SPI] Loopback test...");
  SPI.begin();
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE0));
  byte tx = 0xAB;
  byte rx = SPI.transfer(tx);
  Serial.print("  TX: 0x");
  Serial.print(tx, HEX);
  Serial.print("  RX: 0x");
  Serial.println(rx, HEX);
  SPI.endTransaction();
  Serial.println();
```

This performs a simple SPI loopback: it sends **0xAB** and reads back whatever is received. The short orange wire joins MOSI (GP19) to MISO (GP16), so the byte comes back unchanged and the monitor shows `TX: 0xAB  RX: 0xAB`. This tests the SPI hardware.

### 5. ADC

```cpp
  // ── 5. ADC ──
  Serial.println("[ADC] Reading analog channels...");
  analogReadResolution(12);
  int a0 = analogRead(A0);
  Serial.print("  A0 (GP26): ");
  Serial.println(a0);
  Serial.println();
```

We set the ADC resolution to **12 bits** and read the value from **A0** (GP26). The potentiometer's wiper voltage is read, giving a value between 0 and 4095. The knob starts at its lowest position, so the first run prints 0. Turn it while the simulation runs, then stop and run it again to see another value: the program reads it only once, in `setup()`.

### 6. GPIO Blink

```cpp
  // ── 6. GPIO ──
  Serial.println("[GPIO] Blinking LED...");
  for (int i = 0; i < 3; i++) {
    digitalWrite(LED_BUILTIN, HIGH);
    delay(200);
    digitalWrite(LED_BUILTIN, LOW);
    delay(200);
  }
  Serial.println("  3 blinks done");
  Serial.println();

  Serial.println("=== All protocol tests complete ===");
}
```

Finally, we blink the built-in LED three times to indicate the setup is complete. The green LED is wired to the same pin, GP25, so it blinks along with it.

### Loop

```cpp
void loop() {
  // Heartbeat
  static unsigned long last = 0;
  if (millis() - last >= 3000) {
    last = millis();
    Serial.print("[Heartbeat] ");
    Serial.print(millis() / 1000);
    Serial.println("s");
  }
}
```

The loop prints a heartbeat message every **3 seconds** to show the program is still running.

## Key Concepts

- **Multi-protocol integration**: Combining Serial, I2C, SPI, and ADC in one sketch teaches you how to manage multiple peripherals without conflicts.
- **I2C addressing**: Understanding how to scan and communicate with devices at specific addresses.
- **SPI configuration**: Setting clock speed, bit order, and mode.
- **ADC resolution**: Using `analogReadResolution()` to get higher precision.
- **Serial debugging**: Using the Serial Monitor to output real-time data.

## Common Pitfalls & Debugging Tips

- **I2C pull-up resistors**: On real hardware, SDA and SCL need pull-up resistors, and the Pico's internal ones are weak. DS3231 modules carry their own; a bare 24C01 does not. Without such a module on the bus, add a resistor of about 4.7 kΩ from each line to 3.3 V. In Velxio the bus works without drawing them.
- **SPI loopback**: If RX is not 0xAB, check the wire between GP19 (MOSI) and GP16 (MISO). Without it the simulator reads 0xFF, and on a real board the value means nothing.
- **ADC noise**: Potentiometers can be noisy; adding a capacitor across the wiper to ground helps.
- **Serial baud rate mismatch**: Ensure your Serial Monitor is set to **115200 baud**.
- **External LED on a real Pico**: GP25 is not on the header pins of a real Pico; it only drives the built-in LED. On a breadboard, wire the green LED to a free pin such as GP15 and use that number instead of `LED_BUILTIN` in the code.

## Suggested Extensions

- Add an external I2C sensor (e.g., temperature/humidity) and display its readings.
- Use SPI to control an OLED display.
- Implement a simple data logger that reads the ADC and stores values in the EEPROM.
- Add a button to trigger different test modes.

## Try It Yourself!

Ready to experiment? Open the live example in Velxio and run the simulation. You can modify the code, add components, and see the results instantly.

[Launch the Pico Multi-Protocol Demo on Velxio](https://velxio.dev/examples/pico-multi-protocol)

![Velxio editor toolbar with compile and run controls](/blog/blog-shots/static/editor-toolbar.webp)

![Velxio canvas toolbar above the simulation viewport](/blog/blog-shots/static/canvas-toolbar.webp)

![Velxio component picker modal browsing parts by category](/blog/blog-shots/static/component-picker.webp)

Happy hacking!
