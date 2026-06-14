---
author: Velxio
pubDatetime: 2026-06-14T05:02:33Z
title: "Pico ADC Read: Analog Inputs & Temperature Sensor with Velxio"
translationKey: example-pico-adc-read
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - adc
  - analog-input
  - temperature-sensor
  - arduino
  - beginner
  - velxio
description: "A beginner-friendly tutorial on reading analog inputs (GPIO26-28) and the internal temperature sensor on the Raspberry Pi Pico using Velxio's in-browser simulator."
ogImage: "/blog/blog-shots/examples/pico-adc-read/code.webp"
---
## Introduction

Analog signals are everywhere in electronics—from light sensors and potentiometers to temperature readings. The Raspberry Pi Pico, powered by the RP2040 chip, includes a 12-bit Analog-to-Digital Converter (ADC) that can read voltages from 0 to 3.3V on three dedicated pins (GPIO26-28) and even from its internal temperature sensor. In this tutorial, we'll build a simple circuit with two potentiometers and an LED, then write code to read all three external analog inputs plus the internal temperature sensor. All of this runs right in your browser using **Velxio**, the in-browser circuit and microcontroller simulator with SPICE-accurate analog support.

![Source code for pico-adc-read in the Velxio Monaco editor](/blog/blog-shots/examples/pico-adc-read/code.webp)

## Circuit Walkthrough

Let's look at the components and wiring in our Velxio simulation.

### Components

- **Raspberry Pi Pico** (nano-rp2040): The brain of the operation.
- **Potentiometer A0** (pot-a0): Connected to GPIO26 (A0).
- **Potentiometer A1** (pot-a1): Connected to GPIO27 (A1).
- **Red LED** (led-temp): Connected to GPIO2 (D2) to indicate temperature activity.

### Wiring Details

- **Potentiometer A0**:
  - VCC pin → Pico 3V3 (red wire)
  - GND pin → Pico GND.1 (black wire)
  - SIG pin → Pico A0 (GPIO26) (blue wire)
- **Potentiometer A1**:
  - VCC pin → Pico 3V3 (red wire)
  - GND pin → Pico GND.1 (black wire)
  - SIG pin → Pico A1 (GPIO27) (green wire)
- **Red LED**:
  - Anode (A) → Pico D2 (GPIO2) (red wire)
  - Cathode (C) → Pico GND.1 (black wire)

All ground connections share the same GND.1 pin on the Pico. The potentiometers act as voltage dividers: turning the knob changes the voltage on the SIG pin from 0V to 3.3V, which the Pico's ADC converts to a digital value.

![Velxio editor toolbar with compile and run controls](/blog/blog-shots/static/editor-toolbar.webp)

## Code Walkthrough

Here's the complete Arduino sketch for this project:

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
  int tempRaw = analogRead(A3); // Channel 4 mapped to A3 by Pico core
  float voltage = tempRaw * 3.3f / 4095.0f;
  float tempC = 27.0f - (voltage - 0.706f) / 0.001721f;

  Serial.print("A0: "); Serial.print(a0);
  Serial.print("  A1: "); Serial.print(a1);
  Serial.print("  A2: "); Serial.print(a2);
  Serial.print("  Temp: "); Serial.print(tempC, 1); Serial.println(" C");

  delay(1000);
}
```

### Key Points

- **`analogReadResolution(12)`**: Sets the ADC to 12-bit mode (0–4095). The Pico defaults to 12 bits, but it's good practice to set it explicitly.
- **`analogRead(A0)`**: Reads the voltage on GPIO26. The Pico core maps `A0` to GPIO26, `A1` to GPIO27, and `A2` to GPIO28.
- **Internal Temperature Sensor**: Accessed via `analogRead(A3)`, which maps to ADC channel 4. The conversion formula is:
  ```
  T = 27 - (V - 0.706) / 0.001721
  ```
  where `V` is the voltage in volts. This gives temperature in degrees Celsius.
- **Serial Output**: We print the raw ADC values for A0, A1, A2, and the calculated temperature every second.

![Velxio canvas toolbar above the simulation viewport](/blog/blog-shots/static/canvas-toolbar.webp)

## Key Concepts for Students

1. **Analog-to-Digital Conversion (ADC)**: Converts a continuous voltage to a discrete digital number. The Pico's ADC has 12-bit resolution, meaning it can represent 4096 different levels (0–4095).
2. **Voltage Divider**: A potentiometer acts as a variable voltage divider. The wiper voltage is proportional to the knob position.
3. **Reference Voltage**: The ADC compares the input voltage to a reference (here, 3.3V). The digital value is `(Vin / Vref) * 4095`.
4. **Internal Temperature Sensor**: The RP2040 includes a diode-based temperature sensor. Its voltage decreases linearly with temperature, so we use a formula to convert voltage to Celsius.
5. **Serial Monitor**: Use the Serial Monitor in Velxio to view the output. Set the baud rate to 115200 to match the code.

## Common Pitfalls & Debugging Tips

- **Wrong Pin Mapping**: Remember that `A0` is GPIO26, `A1` is GPIO27, `A2` is GPIO28. Using `A3` for the temperature sensor is a convention in the Pico Arduino core.
- **Missing `analogReadResolution`**: Without it, the ADC may default to 10 bits (0–1023). Always set it to 12 for full resolution.
- **Floating Inputs**: If a potentiometer isn't connected, the ADC pin may float and give random values. Ensure all SIG pins are connected.
- **Temperature Formula Accuracy**: The formula `T = 27 - (V - 0.706) / 0.001721` is an approximation. For precise measurements, calibrate with a known temperature.
- **Serial Baud Mismatch**: If you see garbage in the Serial Monitor, check that the baud rate in the code matches the monitor setting.

![Velxio component picker modal browsing parts by category](/blog/blog-shots/static/component-picker.webp)

## Suggested Extensions

1. **Add a Third Potentiometer**: Connect a third pot to GPIO28 (A2) and read its value.
2. **Control an LED Brightness**: Use PWM on an LED based on the potentiometer value. Map the ADC reading (0–4095) to PWM (0–255).
3. **Log Data**: Store readings in an array and print them in a formatted table.
4. **Use the Temperature to Control a Fan**: If the temperature exceeds a threshold, turn on an LED or a motor.
5. **Graph the Values**: Use Velxio's plotter or send data to a serial plotter to visualize the analog signals.

![Velxio Library Manager modal listing installed Arduino libraries](/blog/blog-shots/static/library-manager.webp)

## Conclusion

You've just learned how to read analog inputs and the internal temperature sensor on the Raspberry Pi Pico using Velxio. This foundation opens the door to countless sensor projects—from light meters to weather stations. The best part? You can simulate everything without any hardware, making it perfect for learning and prototyping.

Ready to try it yourself? Open the live example in Velxio and start tweaking the code and circuit: [https://velxio.dev/examples/pico-adc-read](https://velxio.dev/examples/pico-adc-read)

Happy tinkering!
