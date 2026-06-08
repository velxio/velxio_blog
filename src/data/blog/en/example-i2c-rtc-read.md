---
author: Velxio
pubDatetime: 2026-05-15T05:01:02Z
title: "I2C RTC Clock with DS1307 on Arduino"
translationKey: example-i2c-rtc-read
featured: false
draft: false
tags:
  - arduino
  - i2c
  - rtc
  - ds1307
  - clock
  - serial
description: "Step-by-step tutorial for reading time from a DS1307 RTC via I2C on Arduino Uno using Velxio simulator. Includes circuit, code, and debugging tips."
ogImage: "/blog/blog-shots/examples/i2c-rtc-read/code.webp"
---
## Introduction

Have you ever wanted to add a real-time clock to your Arduino project? The DS1307 is a popular I2C RTC chip that keeps track of time even when the power is off. In this tutorial, we'll use Velxio's in-browser simulator to read the current time from a virtual DS1307 and print it to the Serial Monitor. No hardware needed!

This example is perfect for learning I2C communication (also called TWI) and understanding how to read data from an external sensor. Let's dive in.

## Circuit Walkthrough

In this simulation, the only component is an Arduino Uno. The DS1307 is built into the virtual environment and is connected to the Arduino's I2C pins: **A4 (SDA)** and **A5 (SCL)**. No external wiring is needed because the simulator handles the connection internally.

![Source code for i2c-rtc-read in the Velxio Monaco editor](/blog/blog-shots/examples/i2c-rtc-read/code.webp)

The code is written in the Arduino IDE-style editor. You can see the full listing in the screenshot above.

## Code Walkthrough

Let's break down the code step by step.

### Libraries and Constants

```cpp
#include <Wire.h>

#define DS1307_ADDR 0x68
```

We include the `Wire` library for I2C communication. The DS1307 has a fixed I2C address of **0x68**.

### BCD to Decimal Conversion

```cpp
byte bcdToDec(byte val) {
  return ((val >> 4) * 10) + (val & 0x0F);
}
```

The DS1307 stores time values in Binary-Coded Decimal (BCD) format. This helper function converts a BCD byte to a regular decimal number. For example, `0x59` becomes `59`.

### Setup

```cpp
void setup() {
  Wire.begin();
  Serial.begin(9600);

  Serial.println("===========================");
  Serial.println("  DS1307 RTC Reader (I2C)");
  Serial.println("===========================");
  Serial.println();
}
```

We initialize the I2C bus and Serial communication at 9600 baud. Then we print a header.

### Main Loop

```cpp
void loop() {
  // Set register pointer to 0 (seconds)
  Wire.beginTransmission(DS1307_ADDR);
  Wire.write(0x00);
  Wire.endTransmission();

  // Request 7 bytes: sec, min, hr, dow, date, month, year
  Wire.requestFrom(DS1307_ADDR, 7);

  if (Wire.available() >= 7) {
    byte sec   = bcdToDec(Wire.read() & 0x7F);
    byte min   = bcdToDec(Wire.read());
    byte hr    = bcdToDec(Wire.read() & 0x3F);
    byte dow   = bcdToDec(Wire.read());
    byte date  = bcdToDec(Wire.read());
    byte month = bcdToDec(Wire.read());
    byte year  = bcdToDec(Wire.read());

    // Print formatted time
    Serial.print("Time: ");
    if (hr < 10) Serial.print("0");
    Serial.print(hr);
    Serial.print(":");
    if (min < 10) Serial.print("0");
    Serial.print(min);
    Serial.print(":");
    if (sec < 10) Serial.print("0");
    Serial.print(sec);

    Serial.print("  Date: ");
    if (date < 10) Serial.print("0");
    Serial.print(date);
    Serial.print("/");
    if (month < 10) Serial.print("0");
    Serial.print(month);
    Serial.print("/20");
    if (year < 10) Serial.print("0");
    Serial.println(year);
  } else {
    Serial.println("Error: Could not read RTC");
  }

  delay(1000);
}
```

Here's what happens:
1. We start a transmission to the DS1307 and write `0x00` to set the register pointer to the seconds register.
2. We request 7 bytes from the DS1307 (seconds, minutes, hours, day-of-week, date, month, year).
3. We read each byte, apply a mask to ignore unused bits (seconds bit 7 is CH, hours bits 7-6 are mode), and convert from BCD to decimal.
4. We print the time and date with leading zeros.
5. If we don't get 7 bytes, we print an error.
6. We wait 1 second before repeating.

## Key Concepts

- **I2C Communication**: The DS1307 uses the I2C protocol. The Arduino is the master, the RTC is the slave. We use `Wire.beginTransmission()`, `Wire.write()`, `Wire.endTransmission()`, and `Wire.requestFrom()` to communicate.
- **BCD Format**: The DS1307 stores time in BCD. Each digit (0-9) is represented by 4 bits. For example, `0x45` means 45. We convert using bit shifts and addition.
- **Register Addressing**: The DS1307 has internal registers starting at address 0x00 for seconds. We set the register pointer before reading.
- **Masking Bits**: Some registers have control bits in the high bits. For seconds, bit 7 is the clock halt flag; we mask with `0x7F`. For hours, bits 7-6 indicate 12/24 hour mode; we mask with `0x3F`.

## Common Pitfalls and Debugging Tips

- **I2C Address Wrong**: Double-check the address. The DS1307 is **0x68** (7-bit address). If you use the wrong address, the device won't respond.
- **Missing Pull-up Resistors**: In real hardware, you need pull-up resistors on SDA and SCL. In Velxio, they are simulated internally.
- **Register Pointer Not Set**: If you forget to set the register pointer, you'll read from the wrong register. Always write the register address before reading.
- **Serial Monitor Baud Rate**: Make sure the Serial Monitor is set to 9600 baud. Otherwise, you'll see garbage.
- **Error Handling**: The code checks if 7 bytes are available. If not, it prints an error. This helps catch communication issues.

## Suggested Extensions

- **Set the Time**: Add code to set the DS1307 time from the Serial Monitor. You'll need to write to the registers (remember to clear the CH bit).
- **Display on LCD**: Use an I2C LCD to show the time instead of Serial.
- **Alarm Clock**: Use the DS1307's alarm features to trigger an output.
- **Data Logging**: Log the time and sensor readings to an SD card.

## Try It Yourself!

Ready to experiment? Open the live example in Velxio: [I2C RTC Clock (DS1307)](https://velxio.dev/examples/i2c-rtc-read). You can edit the code, run the simulation, and see the output in the Serial Monitor. Use the editor toolbar to compile and run:

![Velxio editor toolbar with compile and run controls](/blog/blog-shots/static/editor-toolbar.webp)

The canvas toolbar lets you control the simulation:

![Velxio canvas toolbar above the simulation viewport](/blog/blog-shots/static/canvas-toolbar.webp)

If you want to add more components, use the component picker:

![Velxio component picker modal browsing parts by category](/blog/blog-shots/static/component-picker.webp)

And if you need additional libraries, the Library Manager has you covered:

![Velxio Library Manager modal listing installed Arduino libraries](/blog/blog-shots/static/library-manager.webp)

Happy coding!
