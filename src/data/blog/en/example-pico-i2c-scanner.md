---
author: Velxio
pubDatetime: 2026-06-10T05:02:37Z
title: "Pico I2C Scanner: Find Devices on the Bus"
translationKey: example-pico-i2c-scanner
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - scanner
  - arduino
  - communication
  - simulation
description: "A step-by-step guide to creating an I2C scanner on the Raspberry Pi Pico using Velxio. Includes circuit wiring, code walkthrough, and debugging tips."
ogImage: "/blog/blog-shots/examples/pico-i2c-scanner/circuit-2026-12.webp"
---
## Introduction

I2C (Inter-Integrated Circuit) is a popular communication protocol that lets microcontrollers talk to sensors, displays, and other peripherals using just two wires: SDA (data) and SCL (clock). But when you're prototyping, you often don't know the exact address of a new I2C device. That's where an I2C scanner comes in handy. It probes every possible address on the bus and reports which ones respond.

In this tutorial, we'll build an I2C scanner for the **Raspberry Pi Pico** using the **Velxio** in-browser simulator. You'll learn how to connect two I2C devices to the same bus, write the scanning code in Arduino C++, and interpret the results. No hardware needed, just your browser!

![Circuit diagram of pico-i2c-scanner on the Velxio simulator canvas](/blog/blog-shots/examples/pico-i2c-scanner/circuit-2026-12.webp)

## Circuit Walkthrough

Our circuit is minimal but instructive. A scanner needs something to find, so two devices share the I2C bus:

- **DS3231 clock (rtc1)**: A real-time clock module that keeps the date and time. Its I2C address is always **0x68**.
- **24C01 EEPROM (eeprom1)**: A 128-byte memory that keeps its data without power. Its address pins A0, A1, and A2 are tied to GND, which sets its address to **0x50**. WP (write protect) is tied to GND too, so writing is allowed.

Both devices connect to the same four pins of the Pico:

- **Blue wires (SDA)**: from **GP4** to the SDA pin of each device. They carry the data.
- **Orange wires (SCL)**: from **GP5** to the SCL pin of each device. They carry the clock signal.
- **Red wires (power)**: from **3V3** to the VCC pin of each device.
- **Black wires (ground)**: from **GND.1** to the GND pin of each device. Four more join A0, A1, A2, and WP to the GND pin of the EEPROM.

GP4 and GP5 are the Pico's default I2C pins, so the code doesn't need to set them. I2C lines also need pull-up resistors, but in Velxio the bus works without drawing them. On real hardware, DS3231 modules carry their own on SDA and SCL, and the EEPROM shares them because it sits on the same wires. A bare 24C01 without the module needs external resistors of about 4.7kΩ.

To build this circuit in Velxio:
1. Open the **component picker** from the canvas toolbar.
   ![Velxio component picker modal browsing parts by category](/blog/blog-shots/static/component-picker.webp)
2. Add a Raspberry Pi Pico board.
3. Search for `DS3231` and add the **DS3231 RTC**.
4. Add a **Custom Chip** and pick **24C01 EEPROM (128 B)** in the gallery that opens.
5. Wire them as described: GP4 → both SDA pins, GP5 → both SCL pins, 3V3 → both VCC pins, GND → both GND pins. Then connect A0, A1, A2, and WP of the EEPROM to its GND.
6. Use the **canvas toolbar** to zoom and arrange components neatly.
   ![Velxio canvas toolbar above the simulation viewport](/blog/blog-shots/static/canvas-toolbar.webp)

## Code Walkthrough

Now let's dive into the code. Open the code editor in Velxio and paste the following sketch:

```cpp
// Raspberry Pi Pico — I2C Scanner
// Scans I2C bus (Wire / I2C0: SDA=GP4, SCL=GP5) for devices

#include <Wire.h>

void setup() {
  Serial.begin(115200);
  delay(500);
  Wire.begin(); // SDA=GP4, SCL=GP5 by default on Pico
  Serial.println("=== Pico I2C Scanner ===");
  Serial.println("Default I2C0: SDA=GP4, SCL=GP5");
  Serial.println();
}

void loop() {
  Serial.println("Scanning I2C bus...");
  int found = 0;

  for (byte addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    byte error = Wire.endTransmission();

    if (error == 0) {
      found++;
      Serial.print("  Device found at 0x");
      if (addr < 16) Serial.print("0");
      Serial.print(addr, HEX);

      // Identify known addresses
      switch (addr) {
        case 0x48: Serial.print(" (Temperature sensor)"); break;
        case 0x50: Serial.print(" (EEPROM)"); break;
        case 0x68: Serial.print(" (DS1307/DS3231 RTC)"); break;
        case 0x27: Serial.print(" (LCD backpack)"); break;
        case 0x3C: Serial.print(" (SSD1306 OLED)"); break;
        default: break;
      }
      Serial.println();
    }
  }

  Serial.print("Scan complete. Found ");
  Serial.print(found);
  Serial.println(" device(s).");
  Serial.println();
  delay(5000);
}
```

### How It Works

- **`Wire.begin()`** initializes the I2C peripheral on the default pins (GP4/GP5). On the Pico, this sets up I2C0.
- The **`for` loop** goes through the 7-bit addresses from 1 to 126 (0x01 to 0x7E). Address 0 is reserved for general call, so we skip it.
- For each address, we call **`Wire.beginTransmission(addr)`** and then **`Wire.endTransmission()`**. The return value of `endTransmission()` is 0 if the device acknowledged, or a non-zero error code otherwise.
- If a device responds, we print its address in hexadecimal format. The code also includes a **switch statement** that labels some common addresses (e.g., 0x50 for an EEPROM). The label is only a guess from the address: the DS1307 and the DS3231 both use 0x68, so the code prints both names.
- At the end of each scan, the code prints how many devices it found, waits 5 seconds (**`delay(5000)`**), and starts over.

To compile and run, click the **Run** button in the editor toolbar.
![Velxio editor toolbar with compile and run controls](/blog/blog-shots/static/editor-toolbar.webp)

The Serial Monitor then shows this, with a new scan every 5 seconds:

```text
=== Pico I2C Scanner ===
Default I2C0: SDA=GP4, SCL=GP5

Scanning I2C bus...
  Device found at 0x50 (EEPROM)
  Device found at 0x68 (DS1307/DS3231 RTC)
Scan complete. Found 2 device(s).
```

The EEPROM is a custom chip, and Velxio compiles those only if you're signed in: without an account, the scanner lists only the clock at 0x68.

## Key Concepts

- **I2C Protocol**: A multi-master, multi-slave, packet-switched, single-ended, serial communication bus. Each device has a unique address.
- **Wire Library**: Arduino's built-in library for I2C communication. On the Pico, it uses I2C0 by default.
- **Pull-up Resistors**: I2C lines need pull-up resistors to VCC. The Pico has internal pull-ups that can be enabled, but for reliable operation with many devices, external 4.7kΩ resistors are recommended.
- **Addressing**: 7-bit addresses range from 0x00 to 0x7F (127). Some addresses are reserved (e.g., 0x00 for general call).

## Common Pitfalls & Debugging Tips

- **No devices found?** Check the wires of both devices: VCC to 3V3, GND to GND, SDA to GP4, and SCL to GP5. It's easy to swap SDA and SCL.
- **Only one device found?** In Velxio, sign in so the EEPROM can be compiled, then run it again. On real hardware, check the wires of the missing device, and always tie A0, A1, and A2 to GND or 3V3 instead of leaving them unconnected.
- **Wrong pins?** The Pico's default I2C0 pins are GP4 (SDA) and GP5 (SCL). If you're using different pins, call `Wire.setSDA(pin)` and `Wire.setSCL(pin)` before `Wire.begin()`.
- **Serial Monitor not showing output?** Make sure the baud rate matches (115200 in our code). In Velxio, open the Serial Monitor from the toolbar.

## Suggested Extensions

- **Add a third device**: Place an SSD1306 OLED (the 4-pin one) or a BMP280 sensor on the canvas, wire its SDA, SCL, VCC, and GND like the other two, and see the scanner detect it.
- **Change the EEPROM's address**: Move the A0 wire from GND to 3V3 and run it again. The EEPROM now answers at 0x51, and without a label, because the `switch` only knows 0x50.
- **Scan multiple buses**: The Pico has two I2C peripherals (I2C0 and I2C1). Modify the code to scan both.
- **Display results on an LCD**: Instead of Serial, show the found addresses on a 16x2 LCD.
- **Auto-detect and configure**: Once you know a device's address, automatically initialize its library.

## Try It Yourself!

Ready to scan the I2C bus? Open the live example in Velxio and start experimenting:

[**Launch the Pico I2C Scanner on Velxio**](https://velxio.dev/examples/pico-i2c-scanner)

No downloads, no soldering—just pure simulation. Modify the code, add new components, and see the results instantly. Happy scanning!
