---
author: Velxio
pubDatetime: 2026-06-14T05:02:33Z
title: "Read Analog Sensors on Raspberry Pi Pico with Velxio"
translationKey: example-pico-adc-read
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - adc
  - analog-read
  - temperature-sensor
  - potentiometer
  - arduino
  - beginner
description: "A beginner-friendly tutorial on using the Raspberry Pi Pico's ADC to read analog inputs and the internal temperature sensor, with circuit and code walkthroughs."
ogImage: "/blog/blog-shots/examples/pico-adc-read/circuit-2026-12.webp"
---
## Introduction

Welcome to another hands-on tutorial on the Velxio blog! Today, we're diving into the **Raspberry Pi Pico's ADC (Analog-to-Digital Converter)**. The Pico is a powerful little board, and one of its coolest features is the ability to read analog voltages, which makes it perfect for sensors, potentiometers, and more. In this example, we'll read two potentiometers, see what an analog input gives when nothing is connected to it, and learn how to read the internal temperature sensor. All of this runs right in your browser with Velxio's SPICE-accurate simulation.

![Circuit diagram of pico-adc-read on the Velxio simulator canvas](/blog/blog-shots/examples/pico-adc-read/circuit-2026-12.webp)

## Circuit Walkthrough

Let's look at the circuit. We have a Raspberry Pi Pico connected to two potentiometers.

### Components

- **Raspberry Pi Pico**: The brain of the operation.
- **Potentiometer A0** (pot-a0): Connected to GPIO26 (A0). Its wiper (SIG) goes to A0, VCC to 3.3V, and GND to ground.
- **Potentiometer A1** (pot-a1): Connected to GPIO27 (A1). Same wiring: SIG to A1, VCC to 3.3V, GND to ground.

### Wiring Details

- **A0 (GP26)** is connected to the SIG pin of pot-a0 via a blue wire (`#4488ff`).
- **A1 (GP27)** is connected to the SIG pin of pot-a1 via a green wire (`#44cc44`).
- **A2 (GP28)** has nothing connected to it, although the sketch reads it too.
- Both potentiometers share the 3.3V rail (red wires) and ground (black wires) from the Pico.

Note: The Pico's ADC pins are 3.3V tolerant, so we use the 3.3V supply. The potentiometers act as voltage dividers, giving a variable voltage from 0 to 3.3V at their wiper.

## Code Walkthrough

Now let's examine the code. It's written in Arduino-style C++ for the Raspberry Pi Pico.

```cpp
// Raspberry Pi Pico — ADC Read Test
// Reads analog values from A0-A2 (GPIO26-28) and the internal temp sensor

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("=== Pico ADC Read ===");
  Serial.println("A0=GP26  A1=GP27  A2=GP28  Temp=internal");
  Serial.println("12-bit resolution (0-4095), 3.3V ref");
  Serial.println();

  analogReadResolution(12);
}

void loop() {
  int a0 = analogRead(A0);
  int a1 = analogRead(A1);
  int a2 = analogRead(A2);

  // Internal temperature sensor on channel 4
  // T = 27 - (V - 0.706) / 0.001721
  int tempRaw = analogRead(A3);  // Channel 4 mapped to A3 by Pico core
  float voltage = tempRaw * 3.3f / 4095.0f;
  float tempC = 27.0f - (voltage - 0.706f) / 0.001721f;

  Serial.print("A0: ");
  Serial.print(a0);
  Serial.print("  A1: ");
  Serial.print(a1);
  Serial.print("  A2: ");
  Serial.print(a2);
  Serial.print("  Temp: ");
  Serial.print(tempC, 1);
  Serial.println(" C");

  delay(1000);
}
```

### Key Points

- **`analogReadResolution(12)`**: Makes `analogRead()` return all 12 bits of the Pico's ADC (0-4095). Without this line, the Arduino core for the Pico returns only 10 bits (0-1023).
- **`analogRead(A0)`**: Reads the voltage on GPIO26 (A0). The Pico core maps A0 to GPIO26, A1 to GPIO27, A2 to GPIO28, and A3 to GPIO29. The comment in the sketch calls A3 the temperature sensor, but it is not: on the Pico board, GPIO29 measures the supply voltage (VSYS divided by three).
- **Temperature Calculation**: The internal sensor outputs a voltage that falls as the chip warms up. The formula `T = 27 - (V - 0.706) / 0.001721` converts the voltage to degrees Celsius. The constant 0.706V is the voltage at 27°C, and 0.001721 V/°C is the slope. In this sketch the formula gets the voltage of A3 instead of the sensor's, so the temperature it prints makes no sense. To read the real sensor, which sits on ADC channel 4, replace the three lines that set `tempRaw`, `voltage`, and `tempC` with this one: `float tempC = analogReadTemp();`.
- **Serial Output**: The results are printed every second.

When you run the sketch, the Serial Monitor shows this:

```text
=== Pico ADC Read ===
A0=GP26  A1=GP27  A2=GP28  Temp=internal
12-bit resolution (0-4095), 3.3V ref

A0: 0  A1: 0  A2: 2048  Temp: -521.8 C
A0: 0  A1: 0  A2: 2048  Temp: -521.8 C
```

Both knobs start at zero. Drag one with the mouse while the simulation runs, and its number climbs up to 4095. A2 stays at 2048, because nothing is connected to it. The -521.8 C is the wrong temperature explained above: with `analogReadTemp()` it becomes about 27 C.

## Key Concepts

- **ADC Resolution**: The Pico's ADC is 12-bit, meaning it can represent 4096 discrete voltage levels (0 to 4095). The reference voltage is 3.3V, so each step is about 0.8 mV.
- **Analog vs Digital**: Potentiometers provide a continuous voltage; the ADC converts it to a digital number.
- **Internal Temperature Sensor**: A handy feature for monitoring the chip's temperature without external components.
- **Voltage Divider**: The potentiometer acts as a voltage divider, giving a fraction of the supply voltage.

## Common Pitfalls & Debugging Tips

- **Wrong Pin Mapping**: Remember that A0 is GPIO26, A1 is GPIO27, and A2 is GPIO28. The internal temperature sensor is not on any pin: read it with `analogReadTemp()`, not with `analogRead(A3)`.
- **Floating Pins**: If a potentiometer wiper is disconnected, the ADC reading may be random. Always ensure a solid connection. A2 is a floating pin in this circuit: Velxio shows a steady 2048, but on a real board the number drifts.
- **Serial Monitor**: It opens by itself when you run the sketch, and the screen icon above the canvas (**Toggle Serial Monitor**) shows or hides it. The sketch prints at 115200 baud, so leave the monitor's rate on **Auto** or choose 115200.
- **Readings Stuck at 0**: A0 and A1 print 0 until you turn the knobs, so a zero right after you press Run is not a fault in the wiring.

## Suggested Extensions

- **Add a Third Potentiometer**: Wire a third pot to GPIO28 (A2), with VCC to 3.3V and GND to ground. The sketch already reads and prints A2, so the code stays the same.
- **Light the On-Board LED**: Add `pinMode(LED_BUILTIN, OUTPUT);` to `setup()` and `digitalWrite(LED_BUILTIN, a0 > 2048);` to `loop()`, after the readings. The Pico's own LED (GP25) turns on when the first knob passes the middle.
- **Print Volts**: Print `a0 * 3.3f / 4095.0f` next to the first reading to see the voltage at the wiper, from 0 to 3.3V.
- **Use External Sensors**: Replace the pots with a light sensor and a temperature sensor. The component picker has both with an analog output: wire AO of the **Photoresistor Sensor** and OUT of the **NTC Temperature Sensor** where the SIG pins were, and the same sketch reads them.

## Try It Yourself!

Ready to experiment? Open the live example in Velxio and start tweaking the circuit or code. Click the link below to launch the simulation right in your browser.

[**Launch the Pico ADC Read Example on Velxio**](https://velxio.dev/examples/pico-adc-read)

Happy tinkering!
