---
author: Velxio
pubDatetime: 2026-06-08T05:02:25Z
title: "Pico Serial Echo: Test UART on RP2040 with Velxio"
translationKey: example-pico-serial-echo
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - rp2040
  - serial
  - uart
  - arduino
  - beginner
  - communication
description: "A beginner-friendly tutorial for the Pico Serial Echo example in Velxio. Covers circuit wiring, code walkthrough, key concepts, and debugging tips."
ogImage: "/blog/blog-shots/examples/pico-serial-echo/code.webp"
---
## Introduction

Welcome to another Velxio tutorial! Today we're going to build a **Serial Echo** test for the Raspberry Pi Pico (RP2040). This project is perfect for beginners who want to verify that their serial communication is working correctly. You'll learn how to send data from your computer to the Pico and have it echo back with a timestamp, plus a heartbeat message every two seconds.

We'll also add a small yellow LED to visually indicate when data is being transmitted. The best part? You can simulate everything right in your browser using Velxio — no hardware required!

## Circuit Walkthrough

Let's look at the circuit. It's very simple:

- **Raspberry Pi Pico** (the main microcontroller)
- **Yellow LED** (labeled `led-rx`) — connected to the Pico's TX pin to indicate serial activity

The wiring is straightforward:
- The **anode (A)** of the yellow LED is connected to the **TX** pin of the Pico via an orange wire (`#ff8800`).
- The **cathode (C)** of the LED is connected to **GND.1** (ground) of the Pico via a black wire (`#000000`).

That's it! The LED will blink or glow whenever the Pico transmits data on the serial line. This gives you a visual confirmation that your serial code is running.

![Source code for pico-serial-echo in the Velxio Monaco editor](/blog/blog-shots/examples/pico-serial-echo/code.webp)

## Code Walkthrough

Now let's dive into the code. Open the Velxio editor and you'll see the following Arduino sketch:

```cpp
// Raspberry Pi Pico — Serial Echo Test
// Echoes received characters and prints a heartbeat every 2 seconds

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("=== Pico Serial Echo ===");
  Serial.println("Type something and press Enter.");
  Serial.println();
}

unsigned long lastHeartbeat = 0;

void loop() {
  // Echo any incoming characters
  while (Serial.available()) {
    char c = Serial.read();
    Serial.print("Echo: ");
    Serial.println(c);
  }

  // Heartbeat every 2 seconds
  if (millis() - lastHeartbeat >= 2000) {
    lastHeartbeat = millis();
    Serial.print("[Heartbeat] Uptime: ");
    Serial.print(millis() / 1000);
    Serial.println("s");
  }
}
```

Let's break it down:

### Setup
- `Serial.begin(115200);` — Initializes serial communication at 115200 baud. This is the speed at which the Pico talks to your computer.
- `delay(500);` — A short pause to let the serial connection stabilize.
- `Serial.println(...)` — Prints a welcome message so you know the board is alive.

### Loop
- `unsigned long lastHeartbeat = 0;` — A variable to track when we last sent a heartbeat.
- `while (Serial.available())` — Checks if any data has been received from the serial port. If yes, we read one character at a time.
- `char c = Serial.read();` — Reads the incoming character.
- `Serial.print("Echo: "); Serial.println(c);` — Echoes the character back with a prefix.
- `if (millis() - lastHeartbeat >= 2000)` — Every 2000 milliseconds (2 seconds), we print a heartbeat message showing the uptime in seconds.

This code is a great way to test that your serial connection is bidirectional: you send characters, and the Pico sends them back.

## Key Concepts

- **Serial Communication**: The UART protocol allows the Pico to talk to your computer via USB. `Serial.begin()` sets the baud rate.
- **`Serial.available()`**: Returns the number of bytes waiting to be read. Use it to avoid reading when no data is present.
- **`Serial.read()`**: Reads a single byte (character) from the serial buffer.
- **`millis()`**: Returns the number of milliseconds since the program started. Useful for timing without blocking.
- **Heartbeat**: A periodic message to confirm the program is still running.

## Common Pitfalls & Debugging Tips

- **Baud rate mismatch**: Make sure the baud rate in your code (115200) matches the one set in the Serial Monitor. If they differ, you'll see garbage characters.
- **No serial output**: Check that the Pico is properly connected and that you've selected the correct COM port in the Serial Monitor.
- **LED not lighting**: The LED is connected to the TX pin, so it will only light when data is being transmitted. If you're not sending anything, it stays off. Try typing characters in the Serial Monitor.
- **Blocking code**: Avoid using `delay()` for long periods in `loop()` because it prevents reading serial data. Our heartbeat uses `millis()` to avoid blocking.

## Suggested Extensions

Once you have the basic echo working, try these enhancements:

1. **Add an RX LED**: Connect another LED to the RX pin to show when data is received.
2. **Command parsing**: Instead of just echoing, interpret commands like `LED ON` or `LED OFF` to control an external LED.
3. **Multiple baud rates**: Let the user change the baud rate via a serial command.
4. **Log to SD card**: If you have an SD card module, log all received data with timestamps.

## Try It Yourself!

Ready to test your serial echo? Open the live example in Velxio:

[**Pico Serial Echo on Velxio**](https://velxio.dev/examples/pico-serial-echo)

You can edit the code, run the simulation, and open the Serial Monitor to see the output. Experiment with different baud rates or add your own features. Happy hacking!
