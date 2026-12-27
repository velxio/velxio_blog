---
author: Velxio
pubDatetime: 2027-01-01T12:00:00Z
title: "A drone you can crash as often as you like: its whole flight controller in one ESP32 sketch"
translationKey: esp32-drone-flight-controller-3d
featured: false
draft: false
tags:
  - robot
  - esp32
  - sensors
  - dfrobot
  - simulation
  - arduino
ogImage: "/blog/blog-shots/projects/esp32-drone-3d/hero.webp"
description: "This article walks through a flight controller for a small quadcopter, written as one ESP32 sketch. It covers the attitude estimate, the control loops and the motor mixing. The drone flies a room in a 3D World, so you can change a gain and see the result without breaking a propeller."
---

<video src="/blog/blog-shots/projects/esp32-drone-3d/stack.mp4" poster="/blog/blog-shots/projects/esp32-drone-3d/stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="One simulation seen twice. Above, the 3D World: a small quadcopter takes off from its pad and flies along the walls of a room with a wooden floor. Below, the circuit: an ESP32, four motors with their transistors and diodes, an MPU-6050 and three ultrasonic sensors, with the serial monitor printing height, roll and pitch" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Tuning a flight controller on a real drone costs propellers. A gain that is too high makes the craft shake, one that is too low lets it drift into a wall, and each try needs a charged battery and some courage.

This quadcopter is a circuit in Velxio: an ESP32, four motors, a motion sensor and three ultrasonic sensors. Its **3D World** is a room of 4 x 3 m with air in it. The World reads the PWM of each motor, turns it into thrust, moves a craft of 95 g and writes what the sensors would measure. Keeping it in the air is the job of the sketch.

[Open the quadcopter project](https://velxio.dev/example/esp32-quadcopter-room-3d?utm_source=blog&utm_campaign=drone-3d) to see it fly in the browser. You do not need an account.

## Table of contents

## Run it

1. Open the project from the link above.
2. On the toolbar at the top, press **Run**, the green triangle. The first compile for the ESP32 can take a minute or more.
3. The propellers start after about three seconds. The drone climbs to 90 cm, flies two laps along the walls, lands on its pad and starts again.
4. In the World's panel, at the top right, press **Gust** to push it sideways, as a draught would, and watch it recover. **Sensors** shows or hides the beams of the three ultrasonic sensors, and **Reset drone** puts it back on its pad after a crash.

## The parts

| Part | ESP32 pins | Job |
|---|---|---|
| Four DC motors, each with a 2N7000 MOSFET and a 1N4007 diode | 16, 17, 18, 19 | Front left, front right, rear left, rear right |
| DFRobot MPU-6050 (SEN0142) | SDA 21, SCL 22 | Turn rates and acceleration |
| Three DFRobot URM09 (SEN0388) | 25, 26, 27 | Distance down, ahead and to the left |

## Three questions, 230 times a second

The sketch repeats three questions about 230 times each second.

### Which way is up

The gyroscope says how fast the craft turns. Adding that up over time gives its angle, quickly and smoothly, with an error that slowly grows. The accelerometer knows where down is, but only while nothing else pushes the craft. The sketch trusts the gyroscope and lets the accelerometer correct it a little at each pass:

```cpp
roll += gx * dt; pitch += gy * dt; yaw += gz * dt;
float g = sqrtf(ax * ax + ay * ay + az * az);
if (g > 0.85f && g < 1.15f) {
  float k = mode == IDLE ? 0.05f : 0.001f;
  roll += k * (atan2f(ay, az) - roll);
  pitch += k * (atan2f(-ax, az) - pitch);
}
```

This is a complementary filter. The `if` ignores the accelerometer when it feels much more or less than 1 g, since it then measures more than gravity.

Before each take-off, while the drone stands still, the sketch also measures what the gyroscope reads at rest and subtracts it from then on.

### Where should it lean

Several simple controllers are stacked, each one giving the next its target:

| Loop | Reads | Decides |
|---|---|---|
| Position | Distance to the walls | How far to lean, at most 4.5 degrees |
| Angle | The attitude | How fast to turn |
| Rate | The gyroscope | The difference between the motors |
| Height | The sensor that looks down | The thrust all four share |

This is called a cascade. It keeps each part small enough to understand, and you can tune it from the inside out: first the rate loop, then the angle, then the position.

### How fast should each motor spin

A quadcopter has no rudder and no flaps, only four speeds. To roll right, the left motors speed up and the right ones slow down. To lower the nose, the rear motors speed up. To turn, the two propellers that spin one way speed up and the other two slow down. The sum becomes one line for each motor:

```cpp
float mix[4] = { thrust + r - p + y, thrust - r - p - y, thrust + r + p - y, thrust - r + p + y };
for (int i = 0; i < 4; i++) duty[i] = sqrtf(constrain(mix[i], 0.0f, 1.0f));
```

The square root is there because thrust grows with the square of the speed of the motor. With it, twice the number gives twice the thrust, and the gains mean the same at low and at high power.

<video src="/blog/blog-shots/projects/esp32-drone-3d/room.mp4" poster="/blog/blog-shots/projects/esp32-drone-3d/room-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="The follow camera behind the quadcopter: it flies past a table and along the wall of the room, levels out and turns right at the corner" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

## Nothing may wait

`pulseIn()` is the usual way to read an ultrasonic sensor, and it would bring this drone down. An echo from 2 m away takes 12 ms, and during that time the sketch would not read the gyroscope at all.

Here an interrupt times the echoes. It notes when the pulse starts and when it ends, while the control loop goes on:

```cpp
void IRAM_ATTR onEcho(void *arg) {
  int i = *(int *)arg;
  if (digitalRead(SONAR[i])) {
    echoRise[i] = micros();
  } else if (echoRise[i]) {
    echoMicros[i] = micros() - echoRise[i];
    echoReady[i] = true;
  }
}
```

The three sensors take turns, one every 15 ms. The same idea helps any project that has to do something else while it measures.

## Make it wobble

The gains are together at the top of the sketch:

```cpp
const float K_ANGLE = 5.0, K_RATE = 0.0147;
```

Change one, press **Run** again and then **Gust**. These are good first experiments:

- Double `K_RATE`, then divide the original by four, and compare how the drone settles after a gust.
- Set `KI_Z` to zero and change `HOVER` from 0.506 to 0.45. The height loop then has no memory to make up for a wrong hover value.
- Change `WALL` from 0.75 to 0.5 to fly closer to the walls.

The serial monitor prints the mode, the height, the three angles and two distances twice a second, so you can compare numbers as well as impressions.

## Before you fly a real one

This sketch is for learning how a flight controller works. A real craft asks for more:

- **Other transistors.** A 2N7000 is made for about 200 mA. The motors of a drone this size need MOSFETs for several amps that open fully at 3.3 V.
- **A way to stop.** Add a switch or a radio link that cuts the motors, and a limit for a craft that has tipped over.
- **Vibration.** Propellers shake the motion sensor, and the World leaves that out. Mount the sensor softly and expect to lower the gains.
- **Safety.** Do the first tests without propellers, then with the craft tied down, indoors and with your eyes protected.

The value to measure first is `HOVER`, the share of full thrust that carries the weight. The World's craft needs 0.506. Yours will need another.

## Ask the Velxio assistant for your own version

The assistant in Velxio can explain any line of the flight controller, and it can change the mission too.

1. Open the project and press **Run** once, so you have a version that works.
2. Open the assistant's panel in the editor and pick **Auto** in the message box.
3. Write what you want, as you would tell a friend. For example:

```text
Change the mission: fly one lap at 90 cm, hover for five seconds
in front of the last wall, then fly the second lap at 60 cm and land.
```

It changes the sketch, compiles it and starts the flight. A crash costs you one press of **Reset drone**.

![Velxio after the request: the quadcopter on its lower second lap in the 3D World, the serial monitor with heights near 0.60 m, and the assistant describing the new hovering state](/blog/blog-shots/projects/esp32-drone-3d/assistant.webp)

The picture shows the answer to this request, with the drone on its second lap at 60 cm. The first build failed because two names in the sketch clashed, and the assistant found that and fixed it.

Auto comes with the Maker plan and above. On the free plan, **Ask** explains the circuit and the code, and **Plan** tells you the steps to make the change yourself. If you already work with Claude or Codex, the Pro plan lets you [connect it to Velxio](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects) and ask it there.

## Try it next

Velxio has a second drone for when you want to fly by hand: [open the F450 with its radio](https://velxio.dev/example/arduino-f450-drone-radio-3d?utm_source=blog&utm_campaign=drone-3d), where one board is the remote control and the other one flies.

If you would rather start on the ground, [see how a robot dog and a spider walk](/blog/posts/robot-dog-and-spider-walking-gaits-3d/), or [build a 3D World for a circuit of your own](/blog/posts/build-your-own-3d-world/).
