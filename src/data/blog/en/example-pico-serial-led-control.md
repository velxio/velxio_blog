---
author: Velxio
pubDatetime: 2026-06-09T05:02:29Z
title: "Pico Serial LED Control: Build Your First Command Interface"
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
description: "Build a Raspberry Pi Pico project that controls an LED via serial commands. Learn wiring, code, and debugging in Velxio's browser-based simulator."
ogImage: "/blog/blog-shots/examples/pico-serial-led-control/circuit-2026-12.webp"
---
## Introduction

Welcome to your first serial-controlled project on the Raspberry Pi Pico! In this tutorial, we'll build a simple circuit that lets you turn an LED on and off by typing commands into the serial monitor. You'll learn the basics of serial communication, digital output, and how to use the Velxio simulator to test your code without any hardware.

This project is perfect for beginners who want to understand how microcontrollers talk to a computer. By the end, you'll be able to extend the concept to control multiple LEDs, read sensors, or even build a simple menu system.

## Circuit Walkthrough

Let's look at the circuit we'll build. Open the example in Velxio and you'll see the following components:

![Circuit diagram of pico-serial-led-control on the Velxio simulator canvas](/blog/blog-shots/examples/pico-serial-led-control/circuit-2026-12.webp)

- **Raspberry Pi Pico**: The brain of the operation. We'll use GP25 as our control pin, the same pin that drives the Pico's onboard LED.
- **LED (led-status)**: A green LED that we'll turn on and off. The anode (A) connects to the Pico, and the cathode (C) connects to a current-limiting resistor.
- **Resistor (r1)**: A 220Ω resistor to limit current through the LED and prevent damage.

### Wiring Details

1. **From Pico GP25 to LED Anode**: A green wire connects pin GP25 of the Pico to the anode (A) of the LED. This is the control signal.
2. **From LED Cathode to Resistor**: A grey wire connects the cathode (C) of the LED to one end of the resistor (pin 1).
3. **From Resistor to Pico GND**: A black wire connects the other end of the resistor (pin 2) to the Pico's ground (GND.1).

On the Velxio canvas, GP25 is the point at the left edge of the USB connector, not one of the pins in the two side rows. A real Pico doesn't bring GP25 out to its header pins, so on real hardware you'd use another pin, such as GP15 (see the first extension below).

That's it! The circuit is simple but effective. The resistor is essential to avoid burning out the LED. With a 220Ω resistor and a typical LED forward voltage of about 2V, the current will be around (3.3V - 2V) / 220Ω ≈ 6mA, which is safe.

## Code Walkthrough

Now let's dive into the code. Open the editor in Velxio and you'll see the following Arduino sketch:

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

- **`setup()`**: We set the built-in LED pin as an output, start serial communication at **115200 baud**, wait 500ms for the serial connection to stabilize, then print a welcome message and instructions.
- **`loop()`**: We check if a character is available in the serial buffer. If so, we read it and use a `switch` statement to handle three commands:
  - `'1'`: Turn the LED on (`HIGH`) and print confirmation.
  - `'0'`: Turn the LED off (`LOW`) and print confirmation.
  - `'?'`: Read the current state of the LED pin and print "ON" or "OFF".
  - Any other printable character (ASCII >= 32) prints an "Unknown command" message. Non-printable characters are ignored.

Notice that we use `LED_BUILTIN`, a predefined constant for the pin of the Pico's onboard LED: 25, which is GP25. Our green LED is wired to that same pin, so each `digitalWrite()` drives both LEDs: send `1` and they light up together, send `0` and they go out together. This is true of the Pico, not of the Pico W, whose onboard LED is connected to the wireless chip instead.

## Key Concepts

- **Serial Communication**: The Pico talks to your computer via USB serial. `Serial.begin(115200)` sets the baud rate—make sure your serial monitor matches this speed.
- **Digital Output**: `pinMode(pin, OUTPUT)` and `digitalWrite(pin, HIGH/LOW)` are the basics of controlling pins.
- **Switch Statement**: A clean way to handle multiple commands. It's more efficient than a chain of `if-else` statements.
- **Input Validation**: The code ignores non-printable characters and warns about unknown commands. This is good practice for robust programs.

## Common Pitfalls & Debugging Tips

- **Serial Monitor Baud Rate**: If you see garbage characters, your serial monitor baud rate doesn't match 115200. In Velxio, the serial monitor is built-in and automatically uses the correct rate.
- **LED Not Lighting**: Check that the LED is oriented correctly (anode to GP25, cathode to resistor). Also verify the resistor value: too high and the LED will be dim; too low and it might burn out.
- **Commands Not Working**: Make sure you're sending exactly '1', '0', or '?' (without quotes). The code reads a single character, so sending "1\n" will work because the '1' is read first and the newline is ignored (since it's non-printable).
- **Using the Simulator**: Velxio's toolbar lets you compile and run your code. ![Velxio editor toolbar with compile and run controls](/blog/blog-shots/static/editor-toolbar.webp) Click the "Run" button to start the simulation. The canvas toolbar ![Velxio canvas toolbar above the simulation viewport](/blog/blog-shots/static/canvas-toolbar.webp) opens the Serial Monitor: type a command in the box at the bottom and press "Send". If you need to add components, use the component picker ![Velxio component picker modal browsing parts by category](/blog/blog-shots/static/component-picker.webp).

## Suggested Extensions

Once you have the basic project working, try these enhancements:

1. **Move the LED to Another Pin**: Wire the anode to GP15 instead of GP25 and write `15` instead of `LED_BUILTIN` in the code (it appears four times). This is also how to build the circuit with a real Pico.
2. **Add More LEDs**: Use multiple pins and commands like 'r' for red, 'g' for green, 'b' for blue.
3. **PWM Dimming**: Use `analogWrite()` to set brightness levels. Send values like '0' to '9' for 0% to 100% brightness.
4. **Two-Way Communication**: Have the Pico send sensor data (e.g., temperature) when you send a command like 't'.
5. **Menu System**: Print a menu of options and use a loop to wait for valid input.

## Call to Action

Ready to try it yourself? Open the live example in Velxio and start experimenting: [Pico Serial LED Control on Velxio](https://velxio.dev/examples/pico-serial-led-control). No downloads, no setup—just your browser and your curiosity. Happy hacking!
