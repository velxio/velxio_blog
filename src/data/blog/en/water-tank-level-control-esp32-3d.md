---
author: Velxio
pubDatetime: 2026-12-30T12:00:00Z
title: "The well runs dry and this ESP32 saves its own pump: a smart water tank in 3D"
translationKey: water-tank-level-control-esp32-3d
featured: false
draft: false
tags:
  - esp32
  - sensors
  - simulation
  - tutorial
  - arduino
ogImage: "/blog/blog-shots/projects/water-tank-3d/hero.webp"
description: "This project keeps a water tank between two levels with an ESP32, an ultrasonic sensor and a small pump. The article explains the two limits, the alarm that protects the pump when no water comes, and the transistor circuit. You can open the tap and dry the well in a 3D World."
---

<video src="/blog/blog-shots/projects/water-tank-3d/stack.mp4" poster="/blog/blog-shots/projects/water-tank-3d/stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="One simulation seen twice. Above, a clear water tank on a wooden box in 3D: a pump in the well fills it through a hose, a tap empties it, and the well runs dry. Below, the circuit: an ESP32, the pump motor behind a 2N2222 transistor, an HC-SR04, three LEDs, a button and a buzzer" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

The pump is running, the well is dry, and nobody is at home. A simple automatic tank has no answer for this moment, and it is the one that burns the pump. A tank that fills itself needs a sensor, a pump and an `if`. A tank you can leave alone for a week also has to notice a dry well, a loose hose and a broken wire.

This project notices all three. An ESP32 measures the water with an HC-SR04, fills the tank between two limits, and stops with an alarm when the pump runs and the level does not rise. Its **3D World** holds the water: 0.7 litres in a clear tank, a well with a pump in it, and a tap.

[Open the water tank project](https://velxio.dev/example/esp32-water-tank-3d?utm_source=blog&utm_campaign=water-tank-3d) to run it in the browser. You do not need an account, or a towel.

## Table of contents

## Run it

1. Open the project from the link above.
2. On the toolbar at the top, press **Run**, the green triangle. The first compile for the ESP32 can take a minute or more.
3. The tank starts at 37 %, under the lower limit, so the pump starts by itself. It stops at 90 %, and the blue LED is on.
4. Press **Open the tap** in the World, or click the tap. The water goes down, and the pump starts again below 40 %.
5. Press **Dry the well** while the pump runs. After a few seconds the pump stops, the red LED blinks and the buzzer sounds. Press the button in the circuit, or **Press the button** in the World, once there is water again.

## The parts

| Part | ESP32 pin | Notes |
|---|---|---|
| HC-SR04, looking down on the water | TRIG 18, ECHO 19 | Powered from 3.3 V, so its echo is safe for the ESP32 |
| Pump (DC motor) | 26 | Through a 470 ohm resistor and a 2N2222 transistor |
| 1N4007 diode | | Across the motor |
| Red, green and blue LED | 25, 33, 32 | 220 ohm, 220 ohm and 47 ohm |
| Buzzer | 27 | A piezo one |
| Pushbutton | 23, to GND | Starts again after an alarm |

Buy the HC-SR04 version that works from 3 to 5 V. The older one needs 5 V, and then its ECHO needs two resistors to bring the signal down to 3.3 V.

## From distance to percent

The sensor sits over the tank and measures the distance down to the water. It is 13 cm from the floor of the tank, and the tank is full with 10 cm of water:

```cpp
return constrain(lround((SENSOR_TO_FLOOR - cm) * 100 / FULL_CM), 0, 110);
```

The 3 cm that stay free are needed: an HC-SR04 cannot measure anything nearer than 2 cm.

## Two limits

With a single limit at 80 %, the pump would start at 79, stop at 80, and start again with the first ripple. Every start is hard on a motor. The sketch uses two limits instead, which is called hysteresis:

```cpp
const int START_FILL = 40;                 // %: under this the pump starts
const int STOP_FILL = 90;                  // %: over this it stops
```

Between 40 and 90 % nothing changes. A pump that is filling goes on, and a pump that rests keeps resting.

## The question that protects the pump

A small pump is cooled and lubricated by the water it moves. Running dry ruins it. A flow sensor would notice, but the project already has a way to know: when the pump runs, the water has to rise.

```cpp
void checkThatItRises() {
  if (millis() - checkedAt < MUST_RISE_IN) return;
  if (level < levelBefore + MUST_RISE) {
    go(ALARM, "the pump runs and no water comes. ALARM: look at the well, then press the button");
    return;
  }
  levelBefore = level;                     // it rises: look again in a while
  checkedAt = millis();
}
```

Every 4 seconds of pumping, the level must be at least 3 % higher. If it is not, the sketch stops the pump and waits for a person to press the button. It does not try again by itself, because it cannot know whether the well has filled up or the hose is on the floor.

One check covers several faults. A dry well, a loose hose, a dead motor and a broken transistor all look the same from here: the pump should be running, and no water comes.

<video src="/blog/blog-shots/projects/water-tank-3d/scene.mp4" poster="/blog/blog-shots/projects/water-tank-3d/scene-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="The water tank close up: the pump fills it, the tap opens and the water runs back into the well, then the well is dry and the red LED blinks" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

## A silent sensor is not an empty tank

The most expensive mistake in this project hides in `pulseIn()`. When no echo comes back, it returns 0. Depending on how you turn that into centimetres, a loose wire can look like an empty tank, and the pump floods the floor.

This sketch treats a missing echo as no answer at all. The same goes for any distance longer than the tank is deep, since nothing in the tank can be further away than its floor:

```cpp
if (us == 0 || cm > SENSOR_TO_FLOOR + 2) return -1;
```

One lost echo is normal, so the sketch keeps the last good level. Five in a row are an alarm.

## The transistor and the diode

A pin of the ESP32 gives a few milliamps, and a pump needs far more. The pin only switches the 2N2222, through 470 ohm at its base, and the transistor carries the current of the motor from VIN to GND.

The diode is for the moment the pump stops. The winding of the motor keeps pushing current and the voltage at the transistor jumps. The 1N4007 gives that current a way round. Its band goes to the positive side.

Look up which leg is which on your transistor. A P2N2222A has its emitter and collector the other way round from a common 2N2222A in the same package.

## Break it on purpose

Stop the simulation, delete one wire on the canvas and press **Run**.

| Take out | What happens |
|---|---|
| The wire from the 470 ohm resistor to the base | The pump stands still, the level does not rise, and the alarm sounds |
| The supply wire of the pump | The same alarm, from another fault |
| The ECHO wire of the sensor, pin 19 | The alarm sounds, and the pump does not run blind |

## Before you build it

- The pump in the World brings 9 % of the tank each second, about twice as fast as a small real one. With a larger tank or a slower pump, raise `MUST_RISE_IN` until a normal fill never sets off the alarm.
- Waves and foam scatter the sound. Place the sensor away from the hose.
- Keep the board and every connection above the highest level the water can reach.
- If the board restarts when the pump starts, give the pump its own 5 V supply and join the two grounds.

## Ask the Velxio assistant for your own version

The assistant in Velxio reads the circuit and the sketch of this project and can change both, wires included.

1. Open the project and press **Run** once, so you have a version that works.
2. Open the assistant's panel in the editor and pick **Auto** in the message box.
3. Write what you want, as you would tell a friend. For example:

```text
Add an OLED screen on SDA 21 and SCL 22 that shows the water level in percent,
a bar, and the word ALARM when the pump has stopped by itself.
```

It adds the display, wires it, changes the sketch and runs it, and you can dry the well to test the new screen.

![Velxio after the request: the water tank in the 3D World with a small OLED screen beside the board, the circuit, and the assistant with the lines that the real board should print](/blog/blog-shots/projects/water-tank-3d/assistant.webp)

The picture shows the answer to this request. The new screen is on the canvas and on the table of the World too, and the assistant made the pump stop to see the word ALARM on it.

Auto comes with the Maker plan and above. On the free plan, **Ask** explains the circuit and the code, and **Plan** tells you the steps to make the change yourself. If you already work with Claude or Codex, the Pro plan lets you [connect it to Velxio](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects) and ask it there.

## Try it next

- Open the tap and dry the well at the same time, and see that the pump stays off when the tank runs dry.
- Set `STOP_FILL` to 41, one above the lower limit, and count how often the pump starts with the tap open.
- The ESP32 has Wi-Fi. Publish the level and the alarm over MQTT, so the alarm reaches you when you are not beside the tank.
