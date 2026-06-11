---
author: Velxio
pubDatetime: 2026-06-11T05:02:52Z
title: "Pico I2C RTC Read: Build a Virtual Clock with DS1307"
translationKey: example-pico-i2c-rtc-read
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - rtc
  - ds1307
  - arduino
  - simulation
  - tutorial
description: "Step-by-step tutorial to read time from a virtual DS1307 RTC over I2C on Raspberry Pi Pico using Velxio's in-browser simulator."
ogImage: "/blog/blog-shots/examples/pico-i2c-rtc-read/code.webp"
---
## Introduction

Have you ever wanted to build a real-time clock project but didn't have the hardware on hand? With Velxio, you can simulate an I2C RTC (DS1307) connected to a Raspberry Pi Pico right in your browser. This tutorial will guide you through reading the current time and date from the virtual RTC and displaying it on the Serial Monitor. No soldering, no waiting for parts – just pure learning.

![Source code for pico-i2c-rtc-read in the Velxio Monaco editor](/blog/blog-shots/examples/pico-i2c-rtc-read/code.webp)

## Circuit Walkthrough

Let's look at the components and wiring in this simulation.

### Components

| Component | ID | Purpose |
|-----------|----|---------|
| Raspberry Pi Pico | `arduino-uno` | The microcontroller that communicates over I2C |
| Blue LED | `led-i2c` | Visual indicator for SDA line activity |
| Yellow LED | `led-rtc` | Visual indicator for SCL line activity |

### Wiring

The circuit uses two LEDs to show I2C bus activity. Here's how they're connected:

- **SDA line (blue wire)**: From Pico pin **GP12** to the anode (A) of the blue LED. The cathode (C) of the blue LED goes to **GND**.
- **SCL line (yellow wire)**: From Pico pin **GP10** to the anode (A) of the yellow LED. The cathode (C) of the yellow LED goes to **GND**.

In a real circuit, you would need pull-up resistors on SDA and SCL, but Velxio's virtual DS1307 handles that internally. The LEDs are just for visual feedback – they'll blink as I2C communication occurs.

![Velxio editor toolbar with compile and run controls](/blog/blog-shots/static/editor-toolbar.webp)

## Code Walkthrough

Now let's dive into the code. Open the code editor in Velxio – you'll see the full sketch.

### Setup

```cpp
#include <Wire.h>

byte bcdToDec(byte val) {
  return ((val >> 4) * 10) + (val & 0x0F);
}

void setup() {
  Serial.begin(115200);
  delay(500);
  Wire.begin();
  Serial.println("=== Pico I2C RTC Read ===");
  Serial.println("Reading DS1307 at 0x68 (system time)");
  Serial.println();
}
```

We include the `Wire` library for I2C communication. The `bcdToDec` helper converts Binary-Coded Decimal (BCD) to normal decimal numbers – the DS1307 stores time values in BCD format. In `setup()`, we start serial communication at **115200 baud** and initialize the I2C bus with `Wire.begin()`. The DS1307's I2C address is **0x68**.

### Main Loop

```cpp
void loop() {
  // Set register pointer to 0
  Wire.beginTransmission(0x68);
  Wire.write(0x00);
  Wire.endTransmission();

  // Read 7 bytes: sec, min, hr, dow, date, month, year
  Wire.requestFrom(0x68, 7);
  if (Wire.available() >= 7) {
    byte sec   = bcdToDec(Wire.read() & 0x7F);
    byte min   = bcdToDec(Wire.read());
    byte hr    = bcdToDec(Wire.read() & 0x3F);
    byte dow   = bcdToDec(Wire.read());
    byte date  = bcdToDec(Wire.read());
    byte month = bcdToDec(Wire.read());
    byte year  = bcdToDec(Wire.read());

    const char* days[] = {"", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"};

    Serial.print("Time: ");
    if (hr < 10) Serial.print('0'); Serial.print(hr); Serial.print(':');
    if (min < 10) Serial.print('0'); Serial.print(min); Serial.print(':');
    if (sec < 10) Serial.print('0'); Serial.print(sec);
    Serial.print("  Date: ");
    Serial.print(days[dow]); Serial.print(' ');
    if (date < 10) Serial.print('0'); Serial.print(date); Serial.print('/');
    if (month < 10) Serial.print('0'); Serial.print(month); Serial.print('/');
    Serial.print("20"); if (year < 10) Serial.print('0'); Serial.println(year);
  } else {
    Serial.println("RTC not responding!");
  }

  delay(1000);
}
```

In `loop()`, we first set the DS1307's register pointer to **0x00** (the seconds register) by sending a single byte. Then we request **7 bytes** from the RTC: seconds, minutes, hours, day-of-week, date, month, and year. Each byte is read and converted from BCD to decimal using `bcdToDec`. Note the bit masks: `& 0x7F` for seconds (bit 7 is the clock halt flag) and `& 0x3F` for hours (bits 6-5 are mode/AM-PM). The day-of-week is 1=Sunday, 2=Monday, etc. We format the output nicely with leading zeros and print it to Serial. If the RTC doesn't respond, we print an error message. The loop repeats every second.

![Velxio canvas toolbar above the simulation viewport](/blog/blog-shots/static/canvas-toolbar.webp)

## Key Concepts

### I2C Communication
I2C (Inter-Integrated Circuit) is a two-wire protocol using SDA (data) and SCL (clock). The Pico acts as the master, and the DS1307 is the slave at address **0x68**. The `Wire` library handles the low-level protocol.

### Binary-Coded Decimal (BCD)
The DS1307 stores time in BCD format, where each decimal digit is represented by 4 bits. For example, the number 42 is stored as `0100 0010`. The `bcdToDec` function converts this to decimal: `((val >> 4) * 10) + (val & 0x0F)`.

### Register Addressing
To read from the DS1307, we first write the starting register address (0x00) to set the pointer, then read consecutive bytes. The registers are:
- 0x00: Seconds (bit 7 = CH, 0 = oscillator running)
- 0x01: Minutes
- 0x02: Hours (bit 6 = 12/24 hour mode)
- 0x03: Day of week (1-7)
- 0x04: Date
- 0x05: Month
- 0x06: Year (0-99)

## Common Pitfalls and Debugging Tips

- **RTC not responding**: Ensure the I2C address is correct (0x68). Check wiring – SDA to GP12, SCL to GP10. In Velxio, the virtual RTC is always present, but if you see the error, try restarting the simulation.
- **Garbage values**: If you forget to mask the CH bit in seconds or the mode bits in hours, you'll get weird numbers. Always apply `& 0x7F` for seconds and `& 0x3F` for hours.
- **Serial Monitor not showing output**: Make sure the baud rate is set to **115200** in the Serial Monitor. In Velxio, click the Serial Monitor icon and set the baud rate.
- **LEDs not blinking**: The LEDs are optional indicators. If they don't blink, the I2C communication might not be happening. Check that the code is running (look for the green play button).

![Velxio component picker modal browsing parts by category](/blog/blog-shots/static/component-picker.webp)

## Suggested Extensions

Once you have the basic read working, try these enhancements:

1. **Set the time**: Write code to set the DS1307 time from the Serial Monitor input. You'll need to stop the oscillator (set CH bit), write the time registers, then restart.
2. **Add an LCD display**: Use an I2C LCD (like the 16x2) to show the time without the Serial Monitor.
3. **Alarm clock**: Implement an alarm that triggers an LED or buzzer at a set time.
4. **Data logging**: Log the time and sensor readings to an SD card or send them over WiFi.

![Velxio Library Manager modal listing installed Arduino libraries](/blog/blog-shots/static/library-manager.webp)

## Conclusion

You've just built a fully functional I2C RTC reader in simulation! You learned how to communicate with the DS1307 over I2C, convert BCD to decimal, and format time data. The best part? You can experiment freely without any hardware cost. Now go ahead and modify the code – try setting the time or adding more features.

Ready to try it yourself? Open the live example in Velxio and start tinkering: [https://velxio.dev/examples/pico-i2c-rtc-read](https://velxio.dev/examples/pico-i2c-rtc-read)

Happy simulating!
