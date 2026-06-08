---
author: Velxio
pubDatetime: 2026-06-08T04:03:38Z
title: "Pico Blink: Your First Raspberry Pi Pico Project in Velxio"
translationKey: example-pico-blink
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - blink
  - arduino
  - led
  - beginner
  - simulation
description: "A step-by-step guide to the classic Blink example on Raspberry Pi Pico using Velxio. Covers wiring, code, and simulation tips for beginners."
ogImage: "/blog/blog-shots/examples/pico-blink/code.webp"
---
Welcome to the world of microcontrollers! If you're just starting out, the classic "Blink" example is the perfect first project. In this tutorial, we'll use the **Raspberry Pi Pico** and the **Velxio** in-browser simulator to make the built-in LED on GPIO 25 blink on and off. No hardware needed — just your browser!

## What You'll Learn

- How to set up a simple circuit in Velxio
- How to write and upload Arduino-style code for the Pico
- How to use `pinMode()`, `digitalWrite()`, and `delay()`
- How to debug common beginner mistakes

## Circuit Walkthrough

Let's look at the circuit. The Pico has a built-in LED connected to **GPIO 25**, so we don't need any external components for the basic blink. However, the example also includes an external green LED and a 220Ω resistor for demonstration.

Here's the wiring:

- **GPIO 25** (on the Pico) connects to the **anode (A)** of the green LED via a green wire.
- The **cathode (C)** of the LED connects to one leg of the **220Ω resistor** (grey wire).
- The other leg of the resistor connects to **GND** (black wire).

![Source code for pico-blink in the Velxio Monaco editor](/blog/blog-shots/examples/pico-blink/code.webp)

In Velxio, you can see the circuit on the canvas. The components are:

| Component | ID | Value / Notes |
|-----------|----|---------------|
| Raspberry Pi Pico | `arduino-uno` (placeholder name) | Board with GPIO 25 and GND |
| Green LED | `led-blink` | Anode (A) and Cathode (C) |
| Resistor | `r1` | 220Ω, current-limiting |

**Why a resistor?** LEDs are current-sensitive. Without a resistor, too much current could flow and damage the LED or the Pico. The 220Ω resistor limits the current to a safe level (around 15 mA at 3.3V).

## Code Walkthrough

Open the code editor in Velxio. You'll see the following Arduino sketch:

```cpp
// Raspberry Pi Pico — Blink LED
// Toggles the onboard LED on GPIO 25

void setup() {
  pinMode(LED_BUILTIN, OUTPUT); // GPIO 25
  Serial.begin(115200);
  Serial.println("Pico Blink Example");
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  Serial.println("LED ON");
  delay(500);

  digitalWrite(LED_BUILTIN, LOW);
  Serial.println("LED OFF");
  delay(500);
}
```

Let's break it down:

- **`pinMode(LED_BUILTIN, OUTPUT);`** — Sets GPIO 25 as an output pin. `LED_BUILTIN` is a constant that equals 25 on the Pico.
- **`Serial.begin(115200);`** — Initializes serial communication at 115200 baud. This lets us print messages to the Serial Monitor.
- **`digitalWrite(LED_BUILTIN, HIGH);`** — Sets the pin to 3.3V, turning the LED on.
- **`delay(500);`** — Waits 500 milliseconds (half a second).
- **`digitalWrite(LED_BUILTIN, LOW);`** — Sets the pin to 0V, turning the LED off.
- **`delay(500);`** — Another half-second wait.

The `loop()` function repeats forever, so the LED blinks continuously.

## Running the Simulation

1. Click the **Compile** button in the editor toolbar to check for errors.
2. If successful, click **Run** to start the simulation.
3. Watch the LED on the canvas blink green every second.
4. Open the Serial Monitor (usually a button in the toolbar) to see the "LED ON" and "LED OFF" messages.

![Velxio editor toolbar with compile and run controls](/blog/blog-shots/static/editor-toolbar.webp)

![Velxio canvas toolbar above the simulation viewport](/blog/blog-shots/static/canvas-toolbar.webp)

## Key Concepts for Beginners

### 1. Digital Output
A digital pin can be either HIGH (3.3V on Pico) or LOW (0V). `digitalWrite()` sets the pin to one of these states.

### 2. Current-Limiting Resistor
Always use a resistor in series with an LED. The value depends on the LED's forward voltage and desired current. For a typical green LED at 3.3V, 220Ω is a safe choice.

### 3. `delay()` vs. `millis()`
`delay()` pauses the entire program. For simple blinking it's fine, but for more complex projects, consider using `millis()` for non-blocking timing.

### 4. Serial Monitor
Use `Serial.print()` to debug your code. It's invaluable for seeing what's happening inside your program.

## Common Pitfalls & Debugging Tips

- **LED not blinking?** Check that the LED is oriented correctly (anode to GPIO, cathode to resistor). In Velxio, the anode is marked with a flat edge or a + symbol.
- **Wrong pin number?** Make sure you're using GPIO 25 for the built-in LED. If using an external LED, double-check the wiring.
- **Compilation errors?** Ensure you've selected the correct board (Raspberry Pi Pico) in the board selector.
- **Serial Monitor shows nothing?** Verify the baud rate matches (115200) and that you've called `Serial.begin()` in `setup()`.

## Suggested Extensions

Once you've mastered the basic blink, try these modifications:

1. **Change the blink rate** — Modify the `delay()` values to make it faster or slower.
2. **Use an external LED** — Add an LED and resistor to another GPIO pin (e.g., GPIO 15) and blink both alternately.
3. **Fade with PWM** — Use `analogWrite()` to fade the LED in and out (PWM-capable pins on Pico are many, e.g., GPIO 0-15).
4. **Button-controlled blink** — Add a push button to turn the LED on only when pressed.

## Try It Yourself!

Ready to blink? Open the live example in Velxio and start experimenting:

[**Open Pico Blink in Velxio**](https://velxio.dev/examples/pico-blink)

No downloads, no setup — just click and code. Happy blinking!
