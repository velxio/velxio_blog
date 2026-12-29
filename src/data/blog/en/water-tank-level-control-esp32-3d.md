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
description: "A water tank that fills itself with an ESP32 and stops the pump when the well runs dry, with no extra sensor. We explain how it notices, the two levels that let the motor rest, and how to test it all with water in 3D."
---

<video src="/blog/blog-shots/projects/water-tank-3d/code.mp4" poster="/blog/blog-shots/projects/water-tank-3d/code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="One simulation seen three ways. On the left, the sketch in the editor, stopping at its key lines: the levels that start and stop the pump, the reading of the level and the check that the water rises. Top right, a clear water tank in 3D: a pump fills it through a hose, a tap empties it, and the well runs dry. Under it, the circuit: an ESP32, the pump motor behind a transistor, an HC-SR04, three LEDs, a button and a buzzer" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

A pump that has run out of water keeps going as if nothing had happened. It heats up, and if nobody is around to unplug it, you end up buying a new one.

A simple automatic tank doesn't help with that. It measures the water, switches the pump on when the level is low and off when it's high, and that's the easy half. We wanted ours to notice when the pump is running and no water is coming, and to do it without buying another sensor.

The project runs in Velxio, a web app that simulates electronics in the browser. In the video you can see its circuit below, with an ESP32, an HC-SR04 distance sensor and a small pump. Above it is its **3D World**, a model with 0.7 liters of water in a clear tank, a well and a tap. You can open the tap and dry out the well whenever you want.

[Open the water tank](https://velxio.dev/example/esp32-water-tank-3d?utm_source=blog&utm_campaign=water-tank-3d) to try it. You don't need an account, or a towel.

## Table of contents

## Dry out the well

1. Open the project and press **Run**, the green triangle on the toolbar at the top. The first compile for the ESP32 can take a minute or more.
2. The tank starts at 37 %, which is low, so the pump starts by itself. It stops at 90 % and the blue LED comes on.
3. Press **Open the tap** in the World. The level drops, and below 40 % the pump starts again.
4. While the pump is running, press **Dry the well**. For a few seconds nothing seems to happen. Then the pump stops, the red LED blinks and the buzzer goes off.
5. Once there's water again, press the button in the circuit, or **Press the button** in the World, to start over.

These are the parts and their pins:

| Part | ESP32 pin | Notes |
|---|---|---|
| HC-SR04, looking down on the water | TRIG 18, ECHO 19 | Powered from 3.3 V, so its echo is safe for the ESP32 |
| Pump (DC motor) | 26 | Through a 470 ohm resistor and a 2N2222 transistor |
| 1N4007 diode | | Across the motor |
| Red, green and blue LED | 25, 33, 32 | 220 ohm, 220 ohm and 47 ohm |
| Buzzer | 27 | A piezo one |
| Pushbutton | 23, to GND | Starts again after an alarm |

If you're buying the sensor, look for the HC-SR04 that works from 3 to 5 V. The older version needs 5 V, and you'd have to add two resistors to bring its ECHO down to 3.3 V for the ESP32.

## Measuring water with sound

The sensor hangs over the tank and looks down. It sits 13 cm above the floor of the tank, and we call it full with 10 cm of water:

```cpp
return constrain(lround((SENSOR_TO_FLOOR - cm) * 100 / FULL_CM), 0, 110);
```

Those 3 cm of air at the top have a reason. An HC-SR04 can't measure anything closer than 2 cm, so you never want the water to reach it.

## Give the pump a rest

Say you want the tank at 80 %. With a single limit, the pump starts at 79, stops at 80, and starts again with the next ripple. Motors don't like that at all.

The usual answer is to use two limits, which is known as hysteresis:

```cpp
const int START_FILL = 40;                 // %: under this the pump starts
const int STOP_FILL = 90;                  // %: over this it stops
```

Below 40 % the pump starts, and it keeps going until 90. Anywhere in between, it carries on with whatever it was doing.

## Noticing that no water comes

You could add a flow sensor. But there's already something in the project that can tell you: if the pump is running, the level has to go up. So the sketch checks exactly that.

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

After every 4 seconds of pumping, the level must be at least 3 % higher than before. If it isn't, the pump stops and waits for a person to press the button. It won't try again on its own, because the ESP32 can't tell whether the well has filled up or the hose is lying on the kitchen floor.

What we like about this check is how much it covers. An empty well, a loose hose, a burnt motor and a dead transistor all end the same way, with a pump that should be running and a level that doesn't move.

<video src="/blog/blog-shots/projects/water-tank-3d/scene.mp4" poster="/blog/blog-shots/projects/water-tank-3d/scene-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="The water tank close up: the pump fills it, the tap opens and the water runs back into the well, then the well is dry and the red LED blinks" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

## The loose wire that floods the kitchen

There's a trap in `pulseIn()`, the function that times the echo. When no echo comes back, it returns 0. Depending on how you do the math after that, a disconnected sensor can look like an empty tank, and then the pump runs until somebody steps in the water.

This sketch treats a missing echo as "I don't know". It does the same with a distance longer than the tank is deep, because nothing in there can be farther away than the floor:

```cpp
if (us == 0 || cm > SENSOR_TO_FLOOR + 2) return -1;
```

One lost echo is normal, so it keeps the last good level. After five in a row it sounds the alarm.

## The transistor and its diode

An ESP32 pin gives a few milliamps, and a pump wants a lot more. That's why the pin only drives the base of a 2N2222, through a 470 ohm resistor, and the transistor switches the motor.

The diode is there for the moment the motor stops. Its winding keeps pushing current for an instant, and without a way out, that current ends up hurting the transistor. The 1N4007 gives it a path. Mount it with the band toward the positive side.

Have a look at the datasheet of your transistor before you solder it. The P2N2222A and the common 2N2222A come in the same package, with the emitter and the collector swapped.

## Break it before the real one does

Stop the simulation, delete one of these wires on the canvas and press **Run** again:

| Take out | What happens |
|---|---|
| The wire from the 470 ohm resistor to the base | The pump stands still, the level does not rise, and the alarm sounds |
| The supply wire of the pump | The same alarm, from another fault |
| The ECHO wire of the sensor, pin 19 | The alarm sounds, and the pump does not run blind |

## Add a screen

A blinking LED tells you that something is wrong, but not much more. We asked the Velxio assistant, an AI agent that works on your open project, for a small display:

```text
Add an OLED screen on SDA 21 and SCL 22 that shows the water level in percent,
a bar, and the word ALARM when the pump has stopped by itself.
```

![Velxio after the request: the water tank in the 3D World with a small OLED screen beside the board, the circuit, and the assistant with the lines that the real board should print](/blog/blog-shots/projects/water-tank-3d/assistant.webp)

It added the OLED to the circuit, wired it, wrote the code for it and then let the pump run dry to make sure that the word ALARM really showed up. The screen also appeared on the table of the 3D model, next to the board, which we hadn't asked for.

To ask for your own changes, open the assistant's panel in the editor and pick **Auto** in the message box. **Auto** is part of the Maker plan and above. A free account has **Ask**, which explains the project, and **Plan**, which gives you the steps to do it by hand. If you work with Claude or Codex, the Pro plan lets you [connect them to Velxio](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects).

If you need a model for a class, a science fair or a university assignment, this one is a good base. The assistant can build 3D Worlds as well, so you can ask for a second tank, or for a different installation around your own circuit.

Something to try on your own: set `STOP_FILL` to 41, open the tap and count how many times the pump starts in a minute. You'll see why the two limits are so far apart. And since the ESP32 has Wi-Fi, a good next step is to send the alarm to your phone over MQTT.

## If you build it for real

- Our pump is about twice as fast as a small real one, and it adds 9 % of the tank every second. With a slower pump or a bigger tank, raise `MUST_RISE_IN` until a normal fill doesn't set off the alarm.
- Keep the sensor away from the hose. Waves and foam scatter the sound.
- Put the board and all the connections higher than the water can ever reach.
- If the ESP32 restarts when the pump starts, give the pump its own 5 V supply and join the two grounds.
