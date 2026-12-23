---
author: Velxio
pubDatetime: 2026-06-11T05:02:52Z
title: "Read a Virtual DS1307 RTC with Raspberry Pi Pico I2C"
translationKey: example-pico-i2c-rtc-read
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - rtc
  - ds1307
  - ds3231
  - arduino
  - simulation
  - velxio
description: "Step-by-step tutorial to read time from a DS3231 RTC over I2C on a Raspberry Pi Pico using the Velxio in-browser simulator."
ogImage: "/blog/blog-shots/examples/pico-i2c-rtc-read/circuit-2026-12.webp"
---
## Introduction

Ever wanted to add a real-time clock (RTC) to your project but didn't have the hardware handy? With Velxio, you can simulate a complete I2C RTC readout using a Raspberry Pi Pico and a virtual DS3231, all in your browser. The DS3231 keeps the time in the same registers as the classic DS1307, so the same sketch reads both. In this tutorial, we'll walk through the circuit, the code, and the key concepts so you can confidently use I2C communication in your own projects.

## Circuit Walkthrough

Let's start by looking at the circuit. Open the example in Velxio and you'll see the following components:

![Circuit diagram of pico-i2c-rtc-read on the Velxio simulator canvas](/blog/blog-shots/examples/pico-i2c-rtc-read/circuit-2026-12.webp)

The circuit is simple: a Raspberry Pi Pico and a DS3231 real-time clock module, joined by four wires.

- **SDA** (data): from pin **GP4** of the Pico, with a blue wire.
- **SCL** (clock): from pin **GP5**, with an orange wire.
- **VCC** (power): from pin **3V3**, with a red wire.
- **GND** (ground): from pin **GND.1**, with a black wire.

The I2C bus consists of the SDA (data) and SCL (clock) lines, and the DS3231 answers on it at address **0x68**. GP4 and GP5 are the pins the `Wire` library uses by default on the Pico. We use a DS3231 because it runs from the Pico's 3.3 V; a DS1307 needs 5 V.

To build this circuit yourself, you can use the Velxio component picker:

![Velxio component picker modal browsing parts by category](/blog/blog-shots/static/component-picker.webp)

Search for "Raspberry Pi Pico" and "DS3231", then wire them as described. The canvas toolbar helps you zoom and arrange components:

![Velxio canvas toolbar above the simulation viewport](/blog/blog-shots/static/canvas-toolbar.webp)

## Code Walkthrough

Now let's dive into the code. The sketch uses the **Wire** library (built-in) to communicate with the DS3231 over I2C. Here's the full code:

```cpp
// Raspberry Pi Pico - I2C RTC Read
// Reads time from the DS3231 at address 0x68 (SDA = GP4, SCL = GP5).
// A DS3231 runs from the Pico's 3.3 V and keeps the DS1307 time registers.

#include <Wire.h>

byte bcdToDec(byte val) {
  return ((val >> 4) * 10) + (val & 0x0F);
}

void setup() {
  Serial.begin(115200);
  delay(500);
  Wire.begin();
  Serial.println("=== Pico I2C RTC Read ===");
  Serial.println("Reading DS3231 at 0x68");
  Serial.println();
}

void loop() {
  // Set register pointer to 0
  Wire.beginTransmission(0x68);
  Wire.write(0x00);
  Wire.endTransmission();

  // Read 7 bytes: sec, min, hr, dow, date, month, year
  Wire.requestFrom(0x68, 7);
  if (Wire.available() >= 7) {
    byte sec = bcdToDec(Wire.read() & 0x7F);
    byte min = bcdToDec(Wire.read());
    byte hr = bcdToDec(Wire.read() & 0x3F);
    byte dow = bcdToDec(Wire.read());
    byte date = bcdToDec(Wire.read());
    byte month = bcdToDec(Wire.read());
    byte year = bcdToDec(Wire.read());

    // The chip counts the day of week 1 to 7 and leaves the meaning of the
    // numbers to whoever sets it. A clock nobody set counts Monday as 1.
    const char* days[] = { "", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun" };

    Serial.print("Time: ");
    if (hr < 10) Serial.print('0');
    Serial.print(hr);
    Serial.print(':');
    if (min < 10) Serial.print('0');
    Serial.print(min);
    Serial.print(':');
    if (sec < 10) Serial.print('0');
    Serial.print(sec);
    Serial.print("  Date: ");
    Serial.print(days[dow]);
    Serial.print(' ');
    if (date < 10) Serial.print('0');
    Serial.print(date);
    Serial.print('/');
    if (month < 10) Serial.print('0');
    Serial.print(month);
    Serial.print('/');
    Serial.print("20");
    if (year < 10) Serial.print('0');
    Serial.println(year);
  } else {
    Serial.println("RTC not responding!");
  }

  delay(1000);
}
```

### How It Works

1. **Setup**: We start serial communication at **115200** baud and initialize the I2C bus with `Wire.begin()`. The DS3231 is at address **0x68**.

2. **Loop**: Every second, we:
   - Send a `beginTransmission` to address **0x68**, write **0x00** (the register pointer to the seconds register), and `endTransmission`.
   - Request **7 bytes** from the RTC using `Wire.requestFrom(0x68, 7)`.
   - Read each byte and convert from BCD (Binary-Coded Decimal) to decimal using the helper function `bcdToDec`.
   - Format and print the time and date to the Serial Monitor.

3. **BCD Conversion**: The DS3231 stores time values in BCD format. For example, the byte `0x45` represents 45 in BCD (4*10 + 5 = 45). The `bcdToDec` function extracts the tens digit (high nibble) and ones digit (low nibble) and combines them.

4. **Masking**: We apply masks to certain registers:
   - Seconds: `& 0x7F` clears bit 7. On a DS3231 that bit is always 0; on a DS1307 it is the CH (clock halt) bit.
   - Hours: `& 0x3F` clears the 12/24-hour mode bit (assuming 24-hour mode).

5. **Day of the Week**: The chip only counts the days from 1 to 7, and whoever sets the clock decides which day is 1. In Velxio, a clock nobody has set counts Monday as 1, and the `days` array follows that order. Its first entry is empty because the count starts at 1.

## Key Concepts

- **I2C Protocol**: A two-wire serial bus (SDA, SCL) for communication between microcontrollers and peripherals. Each device has a unique address.
- **Wire Library**: Arduino's built-in I2C library. Use `Wire.begin()` to join the bus, `Wire.beginTransmission(addr)` to start talking to a device, `Wire.write()` to send data, `Wire.endTransmission()` to finish, and `Wire.requestFrom(addr, count)` to read bytes.
- **BCD Format**: Many RTCs use BCD to simplify display. You must convert to decimal for human-readable output.
- **Register Mapping**: The DS3231 has a specific register map: seconds (0x00), minutes (0x01), hours (0x02), day-of-week (0x03), date (0x04), month (0x05), year (0x06).

## Common Pitfalls & Debugging Tips

- **Wrong I2C Address**: Double-check the device address. The DS3231 always answers at **0x68** (7-bit). If you get "RTC not responding!", check the address in the sketch and the SDA and SCL wires.
- **Missing Pull-up Resistors**: In real hardware, I2C lines need pull-up resistors, and DS3231 modules already carry them on SDA and SCL. In Velxio, the bus works without drawing them.
- **Baud Rate Mismatch**: Ensure the Serial Monitor baud rate matches **115200**.
- **Register Pointer Not Set**: Always set the register pointer before reading. The code writes **0x00** to point to the seconds register.
- **Masking Errors**: Forgetting to mask the 12/24-hour bit (hours) can give incorrect values. The same goes for the CH bit (seconds) on a DS1307.

## Suggested Extensions

- **Set the Time**: Add code to write the current time to the RTC. Use `Wire.write()` to set each register.
- **Alarm Function**: Implement an alarm that triggers an LED when a certain time is reached.
- **Display on LCD**: Use an I2C LCD to show the time instead of the Serial Monitor.
- **Two Devices, One Bus**: Add a second I2C part, such as a 24C01 EEPROM at **0x50**, to the same SDA and SCL lines. A second DS3231 would clash with the first: its address is always **0x68**.

## Try It Yourself!

Ready to experiment? Open the live example in Velxio and run the simulation. You'll see the time printed in the Serial Monitor every second. The virtual DS3231 starts with your computer's date and time, so the output looks like this:

```text
=== Pico I2C RTC Read ===
Reading DS3231 at 0x68

Time: 09:38:49  Date: Wed 23/12/2026
Time: 09:38:50  Date: Wed 23/12/2026
Time: 09:38:51  Date: Wed 23/12/2026
```

A real module has to be set once. After that, its coin cell keeps the clock running with the power off.

Modify the code to change the update interval or add new features.

[**Launch the Pico I2C RTC Read Example**](https://velxio.dev/examples/pico-i2c-rtc-read)

Happy simulating!
