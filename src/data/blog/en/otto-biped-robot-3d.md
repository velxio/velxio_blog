---
author: Velxio
pubDatetime: 2026-12-28T12:00:00Z
title: "This robot walks with four servos and no knees: the math behind Otto, in 3D"
translationKey: otto-biped-robot-3d
featured: true
draft: false
tags:
  - robot
  - esp32
  - servo
  - sensors
  - simulation
  - arduino
ogImage: "/blog/blog-shots/projects/otto-biped-3d/hero.webp"
description: "Otto is a small printed robot that walks with four servos. This article explains the four sine waves behind its walk, how it backs away from an obstacle, and how to run the ESP32 sketch in a 3D World before you build the robot."
---

<video src="/blog/blog-shots/projects/otto-biped-3d/stack.mp4" poster="/blog/blog-shots/projects/otto-biped-3d/stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="One simulation seen twice. Above, the 3D World: a small white biped with blue feet walks across a tiled floor, rolling from one foot to the other. Below, the same moment on the circuit: an ESP32, four servos whose horns swing, the battery pack with its 5 V converter and an HC-SR04" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Otto cannot bend its legs. It has a box for a head, two stiff legs and four hobby servos, and it still walks across the room, stops in front of a box, backs away and turns. The whole walk is four sine waves, one for each servo. Shift two of them by half a turn and the same robot walks backwards.

In the video, the lower half is a circuit in Velxio: an ESP32, four servos and an HC-SR04. The upper half is the **3D World** of that circuit. The sketch on the simulated ESP32 writes four servo angles, and the World works out from those angles which foot carries the weight and where the body ends up. The sketch would run unchanged on the printed robot.

The example is in Velxio's gallery: [open the Otto biped](https://velxio.dev/example/esp32-otto-biped-3d?utm_source=blog&utm_campaign=otto-3d) to see the circuit, the sketch and the World together. You do not need an account to run it.

## Table of contents

## Run it

1. Open the example from the link above.
2. On the toolbar at the top, press **Run**, the green triangle. Velxio compiles the sketch for the ESP32. The first compile can take a minute or more.
3. The World opens beside the circuit. Otto stands still for a second and a half, then starts to walk.
4. In the World's own panel, at the top right, press **Balance** to show or hide the centre of mass and the area the robot stands on. Drag **Take apart** to pull the robot open and see where each servo sits while it keeps moving.

## The parts

| Part | ESP32 pin | What it does |
|---|---|---|
| Left leg servo | 23 | Turns the left leg about a vertical axis |
| Right leg servo | 22 | Turns the right leg |
| Left foot servo | 21 | Rolls the left foot from side to side |
| Right foot servo | 19 | Rolls the right foot |
| HC-SR04 | TRIG 18, ECHO 17 | The eyes: the distance ahead |

The servos take their power from a pack of two lithium-ion cells through a 5 V step-down converter, and so does the board, through VIN. All the grounds are joined. Four servos that start together ask for more current than a board's 5 V pin should give.

## One step at a time

A robot without knees cannot lift a foot by bending its leg. Otto does it by leaning:

1. **Both feet roll the same way.** The weight goes onto the edge of one foot, and the other foot leaves the floor.
2. **Both legs turn.** The body swings round over the loaded foot and carries the light foot forward.
3. **The feet roll the other way,** the legs turn back, and the other foot gets its turn.

Rolling and turning overlap, so each servo can follow a smooth wave. For every servo, the sketch computes this:

```text
angle = 90 + offset + swing * sin(phase + lag)
```

The legs swing 30 degrees to each side and the feet 20. The feet also have an offset of 4 degrees, which holds the outer edge of each foot a little down. One full wave lasts a second and contains a step with each foot. In the World it carries Otto about 5 cm forward.

## The quarter turn that decides the direction

The most interesting number is `lag`. The feet follow the same sine as the legs, a quarter of a turn behind. Put them a quarter of a turn **ahead** and the same robot, with the same swings, walks backwards:

```cpp
const Move MOVE[MOVES] = {
  { { 30, 30, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0, -HALF_PI, -HALF_PI } },   // FORWARD
  { { 30, 30, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0,  HALF_PI,  HALF_PI } },   // BACK
  { { 30, 10, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0, -HALF_PI, -HALF_PI } },   // LEFT
};
```

Each row holds the swings, the offsets and the lags, in the order left leg, right leg, left foot, right foot. Turning left is the forward walk with a smaller swing on the right leg: 10 degrees where the left one has 30.

One function plays any of the three. Every 30 ms it gives each servo the angle its wave has at that moment:

```cpp
for (unsigned long at = 0; at < length; at += SAMPLE_MS) {
  waitUntil(start, at);
  float phase = TWO_PI * (float)at / PERIOD_MS;
  for (int i = 0; i < SERVOS; i++) {
    setServo(i, m.offset[i] + m.swing[i] * sinf(phase + m.lag[i]));
  }
}
```

The numbers of the walk and the turn are the ones the [Otto DIY library](https://github.com/OttoDIY/OttoDIYLib) documents. The code is written for this example, so you can read all of it in one file.

## Looking where it goes

Before each wave, Otto measures the distance ahead. At 15 cm or less it walks back for two waves, turns left for three, and goes on.

```cpp
void loop() {
  float cm = lookCm();
  if (cm <= STOP_CM) {
    Serial.printf("Something %.0f cm ahead: back, then left\n", cm);
    wave(BACK, 2);
    wave(LEFT, 3);
  }
  wave(FORWARD, 1);
}
```

`lookCm()` returns 400 when no echo comes back. A plain zero would read as an obstacle touching the robot, and Otto would back away from an empty room.

<video src="/blog/blog-shots/projects/otto-biped-3d/walk.mp4" poster="/blog/blog-shots/projects/otto-biped-3d/walk-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="The World's follow camera in front of the biped: it shuffles over the tiles, one and a half times as fast as it really walks, its blue feet rolling from edge to edge" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

This second clip plays at one and a half times real speed.

## Two details to copy

**Ask for a finer servo pulse.** The ESP32Servo library counts the pulse on a 10-bit timer unless you tell it otherwise, and one count is then about two degrees of servo. That is coarse for a foot that rolls by twenty. The sketch calls `setTimerWidth(16)` after `attach()`, which brings a count down to 0.03 degrees.

**Leave room for trim.** On a printed robot, a servo horn never sits exactly in the middle. The sketch has a `TRIM` array for the few degrees each servo is off. Set it with the robot standing, before you try to walk.

## Ask the Velxio assistant for your own version

You can change this robot without writing the code yourself. The assistant in Velxio reads your circuit and your sketch, changes them and runs the result.

1. Open the project and press **Run** once, so you have a version that works.
2. Open the assistant's panel in the editor and pick **Auto** in the message box.
3. Write what you want, as you would tell a friend. For example:

```text
Teach Otto to dance: when something is 15 cm ahead, instead of backing away,
it rolls its feet from side to side four times and then turns left.
```

It edits the sketch, compiles it and starts the simulation, and you watch the new move in the World.

![Velxio after the request: Otto in the 3D World, its circuit, the serial monitor printing "four rolls of the feet, then left", and the assistant with its notes for the real board](/blog/blog-shots/projects/otto-biped-3d/assistant.webp)

The picture shows the answer to this request. The assistant changed the sketch, ran it and watched Otto reach the box before it said that it was done.

Auto comes with the Maker plan and above. On the free plan, **Ask** explains the circuit and the code, and **Plan** tells you the steps to make the change yourself. If you already work with Claude or Codex, the Pro plan lets you [connect it to Velxio](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects) and ask it there.

## Try it next

- Change the sign of the two lags in the `FORWARD` row, press **Run** again and watch the direction.
- Raise the swing of the feet from 20 in steps of 5, with **Balance** on, and watch how close the centre of mass comes to the edge of the foot.
- Add a fourth row to `MOVE` for a turn to the right. The `LEFT` row shows which number to change.

## From the World to your desk

The World finds the pose of the body from the servo angles: which foot is down, whether the centre of mass is over it, and whether the robot falls. Real servos lag behind their commands, soles slip on a smooth table, and a battery under the head moves the balance. Expect to tune `swing`, `PERIOD_MS` and `TRIM` on the real robot. The HC-SR04 also needs its 5 V echo divided down to 3.3 V before it reaches the ESP32.

The robot is based on [Otto DIY](https://www.ottodiy.com), CC BY-SA 4.0, modified: it was drawn again from its dimensions for this World, and the drawing shown here is shared under the [same licence](https://creativecommons.org/licenses/by-sa/4.0/).
