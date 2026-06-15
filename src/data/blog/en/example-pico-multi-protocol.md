---
author: Velxio
pubDatetime: 2026-06-15T05:02:48Z
title: "Pico Multi-Protocol Demo: Serial, I2C, SPI & ADC on Raspberry Pi Pico"
translationKey: example-pico-multi-protocol
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - arduino
  - i2c
  - spi
  - adc
  - serial
  - multi-protocol
  - tutorial
description: "A comprehensive tutorial demonstrating Serial, I2C, SPI, and ADC on the Raspberry Pi Pico using Velxio's in-browser simulator. Includes circuit wiring, code walkthrough, and debugging tips."
ogImage: "/blog/blog-shots/examples/pico-multi-protocol/code.webp"
---
## Introduction

Ever wondered how to use multiple communication protocols on a single microcontroller? The Raspberry Pi Pico is perfect for learning because it has plenty of GPIO pins and hardware support for Serial, I2C, SPI, and ADC. In this tutorial, we'll build a circuit that exercises all four protocols at once, and we'll write Arduino code that tests each one. Best of all, you can run everything right in your browser using Velxio – no hardware required!

![Source code for pico-multi-protocol in the Velxio Monaco editor](/blog/blog-shots/examples/pico-multi-protocol/code.webp)

## Circuit Walkthrough

Let's look at the components and how they connect to the Pico. The circuit has four main parts:

- **I2C LED (blue)** – connected to GP12 (SDA) via a blue wire. The LED's cathode goes to GND.
- **SPI LED (yellow)** – connected to GP7 (a SPI CS-like pin) via an orange wire. Its cathode also goes to GND.
- **Potentiometer (ADC)** – the wiper (SIG) connects to A0 (GP26) via a purple wire. VCC goes to 3V3 (red wire) and GND to GND (black wire).
- **GPIO LED (green)** – connected to GP2 via a green wire. Cathode to GND.

All grounds are tied together to the Pico's GND.1 pin. The potentiometer provides a variable voltage for the ADC.

![Velxio editor toolbar with compile and run controls](/blog/blog-shots/static/editor-toolbar.webp)

## Code Walkthrough

The code is written in Arduino C++ and uses the standard `Wire`, `SPI`, and `analogRead` functions. Let's break it down section by section.

### Setup and Serial

```cpp
pinMode(LED_BUILTIN, OUTPUT);
Serial.begin(115200);
delay(500);
```
We start serial at 115200 baud. The built-in LED is used for a heartbeat later.

### I2C Scanner

```cpp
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
Serial.print("  Total devices: "); Serial.println(found);
```
This scans all possible I2C addresses (1–126) and prints any that respond. In the simulator, no real I2C devices are attached, so you'll see 0 devices – but the code is ready for real hardware.

### I2C EEPROM R/W

```cpp
Wire.beginTransmission(0x50);
Wire.write(0x00); // register 0
Wire.write(0x42); // data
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
```
This writes 0x42 to register 0 of an EEPROM at address 0x50, then reads it back. Again, no EEPROM in the sim, but the logic is sound.

### I2C RTC

```cpp
Wire.beginTransmission(0x68);
Wire.write(0x00);
Wire.endTransmission();
Wire.requestFrom(0x68, 3);
if (Wire.available() >= 3) {
  byte sec = ((Wire.read() & 0x7F) >> 4) * 10 + (Wire.read() & 0x0F);
  byte min2 = Wire.read();
  (void)sec; (void)min2;
  Serial.println("  RTC responded OK");
}
```
This attempts to read seconds and minutes from a DS1307 RTC at 0x68. The code suppresses unused variable warnings with `(void)`.

### SPI Loopback

```cpp
SPI.begin();
SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE0));
byte tx = 0xAB;
byte rx = SPI.transfer(tx);
Serial.print("  TX: 0x"); Serial.print(tx, HEX);
Serial.print("  RX: 0x"); Serial.println(rx, HEX);
SPI.endTransaction();
```
This sends 0xAB over SPI and reads back the response. In a loopback test (MISO connected to MOSI), you'd get the same byte back. Here, without a loopback, RX will be 0xFF or garbage.

### ADC

```cpp
analogReadResolution(12);
int a0 = analogRead(A0);
Serial.print("  A0 (GP26): "); Serial.println(a0);
```
Sets ADC resolution to 12 bits (0–4095) and reads the potentiometer voltage on A0.

### GPIO Blink

```cpp
for (int i = 0; i < 3; i++) {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(200);
  digitalWrite(LED_BUILTIN, LOW);
  delay(200);
}
```
Blinks the built-in LED three times.

### Loop Heartbeat

```cpp
static unsigned long last = 0;
if (millis() - last >= 3000) {
  last = millis();
  Serial.print("[Heartbeat] ");
  Serial.print(millis() / 1000);
  Serial.println("s");
}
```
Prints a heartbeat every 3 seconds.

![Velxio canvas toolbar above the simulation viewport](/blog/blog-shots/static/canvas-toolbar.webp)

## Key Concepts

- **I2C**: A two-wire bus (SDA, SCL) for connecting multiple devices. Each device has a unique address.
- **SPI**: A four-wire bus (MOSI, MISO, SCK, CS) for high-speed communication. Often used with sensors and displays.
- **ADC**: Converts analog voltage to a digital number. The Pico has 3 ADC channels (GP26–GP28).
- **Serial**: UART communication for debugging and data exchange.
- **Pull-up resistors**: I2C lines need pull-ups; the Pico has internal pull-ups but external ones are better for real hardware.

## Common Pitfalls & Debugging Tips

- **No I2C devices found?** Check wiring and pull-up resistors. In Velxio, you can add virtual I2C components from the component picker.
- **SPI returns 0xFF?** That's normal if nothing is driving MISO. Add a loopback wire or a slave device.
- **ADC reads 0 or 4095?** The potentiometer may be at an extreme. Turn the knob in the simulation.
- **Serial output missing?** Make sure the Serial Monitor is open and baud rate matches (115200).

![Velxio component picker modal browsing parts by category](/blog/blog-shots/static/component-picker.webp)

## Suggested Extensions

1. **Add a real I2C sensor** like a temperature/humidity sensor (e.g., DHT12 or BME280).
2. **Add an SPI display** (e.g., OLED SSD1306) and show the ADC value.
3. **Use the second core** on the Pico to run the heartbeat in parallel.
4. **Log data to an SD card** via SPI.
5. **Control the LEDs** based on the potentiometer reading.

![Velxio Library Manager modal listing installed Arduino libraries](/blog/blog-shots/static/library-manager.webp)

## Try It Yourself!

Ready to experiment? Open the live example in Velxio: [https://velxio.dev/examples/pico-multi-protocol](https://velxio.dev/examples/pico-multi-protocol). You can edit the code, add components, and see the results instantly – no downloads or hardware required. Happy hacking!
