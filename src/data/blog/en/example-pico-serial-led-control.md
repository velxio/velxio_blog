---
author: Velxio
pubDatetime: 2026-06-09T05:02:29Z
title: "Pico Serial LED Control: Build a Command-Controlled LED in Velxio"
translationKey: example-pico-serial-led-control
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - serial
  - led
  - beginner
  - communication
  - arduino
description: "Build a Raspberry Pi Pico project that controls an LED via serial commands. Includes circuit wiring, code walkthrough, and debugging tips."
ogImage: "/blog/blog-shots/examples/pico-serial-led-control/code.webp"
---
## Introduction

Welcome to another hands-on tutorial on **Velxio**, the in-browser circuit and microcontroller simulator with SPICE-accurate analog support. Today, we're building a simple yet instructive project: **Serial LED Control** using a Raspberry Pi Pico. You'll learn how to send commands from the Serial Monitor to turn an LED on and off, and even query its current state. This project is perfect for beginners who want to understand serial communication and basic digital I/O.

By the end of this post, you'll have a working simulation that you can run entirely in your browser—no hardware required! Let's dive in.

## Circuit Walkthrough

Let's look at the circuit we'll build. It's minimal: just an LED, a current-limiting resistor, and the Pico.

![Source code for pico-serial-led-control in the Velxio Monaco editor](/blog/blog-shots/examples/pico-serial-led-control/code.webp)

### Components

- **Raspberry Pi Pico** (the brain)
- **LED** (green, but any color works)
- **Resistor** (220 Ω)

### Wiring

1. Connect the **anode (A)** of the LED to **GP2** on the Pico. The wire is green (`#00cc00`).
2. Connect the **cathode (C)** of the LED to one end of the resistor (pin 1). The wire is gray (`#999999`).
3. Connect the other end of the resistor (pin 2) to **GND** on the Pico. The wire is black (`#000000`).

That's it! The resistor limits current through the LED to prevent damage. With a 220 Ω resistor and a typical LED forward voltage of ~2V, the current is about (3.3V - 2V) / 220 Ω ≈ 6 mA, which is safe.

## Code Walkthrough

Now let's examine the code that makes this work. Open the code editor in Velxio—you'll see the full sketch.

```cpp
// Raspberry Pi Pico — Serial LED Control
// Send '1' to turn LED ON, '0' to turn OFF, '?' for status

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.begin(115200);
  delay(500);
  Serial.println("=== Pico LED Control ===");
  Serial.println("Commands: 1=ON  0=OFF  ?=status");
}

void loop() {
  if (Serial.available()) {
    char cmd = Serial.read();
    switch (cmd) {
      case '1':
        digitalWrite(LED_BUILTIN, HIGH);
        Serial.println("LED: ON");
        break;
      case '0':
        digitalWrite(LED_BUILTIN, LOW);
        Serial.println("LED: OFF");
        break;
      case '?':
        Serial.print("LED: ");
        Serial.println(digitalRead(LED_BUILTIN) ? "ON" : "OFF");
        break;
      default:
        if (cmd >= ' ') {
          Serial.print("Unknown command: ");
          Serial.println(cmd);
        }
        break;
    }
  }
}
```

### How It Works

- **`setup()`**: We set the built-in LED pin as an output and start serial communication at **115200 baud**. After a short delay, we print a welcome message and command instructions.
- **`loop()`**: We check if a character is available on the serial port. If so, we read it and use a `switch` statement to handle three commands:
  - `'1'`: Turn the LED on (`HIGH`) and print confirmation.
  - `'0'`: Turn the LED off (`LOW`) and print confirmation.
  - `'?'`: Read the current state of the LED pin using `digitalRead()` and print "ON" or "OFF".
  - Any other printable character triggers an "Unknown command" message.

Notice that we use `LED_BUILTIN` which is predefined for the Pico (usually GP25). However, in our circuit we connected the external LED to **GP2**. To control the external LED, you should change `LED_BUILTIN` to `2` in the code. The example code uses the built-in LED for simplicity, but you can easily adapt it.

## Key Concepts

- **Serial Communication**: The Pico communicates with your computer via USB serial. `Serial.begin()` sets the baud rate, and `Serial.available()` checks for incoming data.
- **Digital Output**: `pinMode()` configures a pin as output, and `digitalWrite()` sets it HIGH (3.3V) or LOW (0V).
- **Digital Input**: `digitalRead()` reads the current state of a pin (HIGH or LOW).
- **Switch Statement**: A clean way to handle multiple commands without many if-else statements.
- **Current Limiting Resistor**: Essential to protect the LED from excessive current.

## Common Pitfalls and Debugging Tips

1. **Wrong Baud Rate**: Make sure the Serial Monitor in Velxio is set to **115200 baud**. If you see gibberish, check the baud rate.
2. **Pin Number Mismatch**: If the LED doesn't respond, verify that the code uses the correct pin number (e.g., `2` for GP2).
3. **Missing Newline**: When sending commands, ensure you send just the character without extra whitespace. In Velxio's Serial Monitor, you can type '1' and press Send.
4. **LED Not Lighting**: Check the wiring—anode to GPIO, cathode to resistor to GND. Also confirm the resistor value is not too high (e.g., 10kΩ would make the LED very dim).
5. **Serial Not Available**: If `Serial.available()` never returns true, make sure the Serial Monitor is open and connected.

## Suggested Extensions

Once you have the basic project working, try these enhancements:

- **Blink Pattern**: Add commands like 'b' to blink the LED at 1 Hz.
- **PWM Dimming**: Use `analogWrite()` to set brightness (e.g., send '150' to set PWM to 150).
- **Multiple LEDs**: Add more LEDs on different pins and control them individually (e.g., 'r1' for red on, 'g0' for green off).
- **Temperature Sensor**: Read an analog temperature sensor and print the value via serial.

## Try It Yourself!

Ready to build this project? Open the live example in Velxio:

[**https://velxio.dev/examples/pico-serial-led-control**](https://velxio.dev/examples/pico-serial-led-control)

You'll see the circuit and code already set up. Click the **Run** button (the play icon in the toolbar) to start the simulation. Then open the Serial Monitor from the canvas toolbar to send commands.

![Velxio editor toolbar with compile and run controls](/blog/blog-shots/static/editor-toolbar.webp)

![Velxio canvas toolbar above the simulation viewport](/blog/blog-shots/static/canvas-toolbar.webp)

If you want to modify the circuit, use the component picker to add parts.

![Velxio component picker modal browsing parts by category](/blog/blog-shots/static/component-picker.webp)

And if you need to add libraries, the Library Manager has you covered.

![Velxio Library Manager modal listing installed Arduino libraries](/blog/blog-shots/static/library-manager.webp)

Happy building! Let us know in the comments what extensions you create.
