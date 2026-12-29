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
description: "Otto is a small printed robot that walks with four servos and legs that don't bend. We explain the sine waves behind its walk, how it avoids obstacles and how to run its ESP32 sketch in 3D before you build one."
---

<video src="/blog/blog-shots/projects/otto-biped-3d/code.mp4" poster="/blog/blog-shots/projects/otto-biped-3d/code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="One simulation seen three ways. On the left, the sketch in the editor, stopping at its key lines: the table of moves, the sine wave that turns them into servo angles, and the loop that walks and backs away. Top right, the 3D World: a small white biped with blue feet walks across a tiled floor. Under it, the circuit: an ESP32, four servos whose horns swing, the battery pack and an HC-SR04" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

I've always liked robotics. What I could never find was a program that ran in the browser and let me model a robot in 3D together with its circuit, with an ESP32 or an Arduino inside. I'm David, and I make Velxio, a web app that simulates electronics. It could already run those boards, so one day the question became why the robot wasn't there too. That's how its 3D Worlds started, and Otto is one of the first robots I'd show you.

Otto is small, 3D-printed and has a big square head. The nice thing about it is how little it has to work with: four hobby servos and two legs that don't bend anywhere. You would expect a robot like that to shuffle on the spot. It walks across the room, stops in front of a box, backs up and turns.

Before we put it in our gallery, we let it wander around a simulated room for twenty minutes to see if it would trip. It covered about 50 meters and never fell. The walk behind that is four sine waves, one for each servo, and this article explains how they fit together.

In Velxio you wire a circuit, write the sketch and run it in the browser. In the video, the lower half is Otto's circuit, with an ESP32, the four servos and an HC-SR04 distance sensor. The upper half is its **3D World**, where the robot moves according to the angles that the sketch writes to those servos.

A circuit usually ends up inside something: a robot, a machine, a model for school. With the 3D Worlds you can build that part too, with a robot of your own design, an open one like Otto, or one you can buy in a shop. And since an AI agent can now do much of the 3D work, you don't need to be a 3D artist to get there. There's more on that at the end. If you print an Otto and wire it the same way, you can flash the same sketch.

You can [open the Otto project](https://velxio.dev/example/esp32-otto-biped-3d?utm_source=blog&utm_campaign=otto-3d) and follow along. It runs without an account.

## Table of contents

## Watch it walk

1. Open the project and press **Run**, the green triangle on the toolbar at the top. The first compile for the ESP32 can take a minute or more, so give it a moment.
2. The World opens next to the circuit. Otto stands still for a second and a half and then sets off.
3. In the panel at the top right of the World, press **Balance**. It draws Otto's center of mass and the area it is standing on, which makes the next section much easier to follow.
4. Drag **Take apart** while it walks. The robot opens up and you can see where each servo sits.

These are the connections:

| Part | ESP32 pin | What it does |
|---|---|---|
| Left leg servo | 23 | Turns the left leg about a vertical axis |
| Right leg servo | 22 | Turns the right leg |
| Left foot servo | 21 | Rolls the left foot from side to side |
| Right foot servo | 19 | Rolls the right foot |
| HC-SR04 | TRIG 18, ECHO 17 | The eyes: the distance ahead |

The servos get their power from two lithium-ion cells through a 5 V converter, and the board takes the same 5 V through VIN, with all the grounds joined. Don't try to feed four servos from the board's 5 V pin. When they start together, they ask for more current than it should give.

## Walking without knees

The trick is to lean. If you stand up, keep your legs straight and rock from side to side, you'll feel one foot get light each time. Otto does the same thing in three moves:

1. Both feet roll to the same side. The weight goes to the edge of one foot and the other one comes off the floor.
2. Both legs turn, so the body swings around the foot that is on the ground and carries the light one forward.
3. The feet roll to the other side, the legs turn back, and it's the other foot's turn.

In practice the rolling and the turning overlap, so a smooth wave works better than separate steps. For each servo, the sketch computes this:

```text
angle = 90 + offset + swing * sin(phase + lag)
```

The legs swing 30 degrees to each side and the feet 20. The feet also get a fixed offset of 4 degrees that keeps their outer edge slightly down. A full wave takes one second, has one step with each foot in it, and moves Otto about 4 cm.

## Walking backwards is a sign change

Our favorite number in the sketch is `lag`. The feet follow the same sine as the legs, but a quarter of a turn behind. If you put them a quarter of a turn ahead and leave everything else alone, Otto walks backwards:

```cpp
const Move MOVE[MOVES] = {
  { { 30, 30, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0, -HALF_PI, -HALF_PI } },   // FORWARD
  { { 30, 30, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0,  HALF_PI,  HALF_PI } },   // BACK
  { { 30, 10, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0, -HALF_PI, -HALF_PI } },   // LEFT
};
```

Each row has the swings, the offsets and the lags, always in the order left leg, right leg, left foot, right foot. The left turn is the forward walk with a lazier right leg, which swings 10 degrees instead of 30.

The same function plays all three moves. Every 30 ms it asks each wave where it is and sends that angle to the servo:

```cpp
for (unsigned long at = 0; at < length; at += SAMPLE_MS) {
  waitUntil(start, at);
  float phase = TWO_PI * (float)at / PERIOD_MS;
  for (int i = 0; i < SERVOS; i++) {
    setServo(i, m.offset[i] + m.swing[i] * sinf(phase + m.lag[i]));
  }
}
```

We took the numbers for the walk and the turn from the documentation of the [Otto DIY library](https://github.com/OttoDIY/OttoDIYLib), which has been tuned by a lot of people on real robots. The code itself is new and fits in one file, so you can read it from top to bottom.

## Not walking into things

Otto checks the distance ahead before every wave. When something is 15 cm away or closer, it takes two waves back and three to the left, and then carries on:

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

There is one detail in `lookCm()` that is easy to get wrong. When no echo comes back, it returns 400. If it returned zero, Otto would think that something was touching its face and would back away from an empty room.

<video src="/blog/blog-shots/projects/otto-biped-3d/walk.mp4" poster="/blog/blog-shots/projects/otto-biped-3d/walk-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="The World's follow camera in front of the biped: it shuffles over the tiles, one and a half times as fast as it really walks, its blue feet rolling from edge to edge" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

This clip is sped up one and a half times.

## Two things to borrow for your own servos

The first one is the resolution. By default, the ESP32Servo library measures the pulse with a 10-bit timer, and each count is worth about two degrees. You'd notice that in a foot that only rolls twenty. The sketch calls `setTimerWidth(16)` after `attach()`, which takes it down to 0.03 degrees.

The second one is the trim. When you screw a horn onto a servo, it never ends up exactly in the middle. The `TRIM` array holds those few degrees of error for each servo. Set it with the robot standing still, before you let it walk.

## Teach it to dance

We also wanted to see Otto do something sillier than avoiding boxes, so we asked the Velxio assistant. It's an AI agent that works on your open project: it reads the circuit and the sketch, makes the change and runs it to check. This is exactly what we typed:

```text
Teach Otto to dance: when something is 15 cm ahead, instead of backing away,
it rolls its feet from side to side four times and then turns left.
```

![Velxio after the request: Otto in the 3D World, its circuit, the serial monitor printing "four rolls of the feet, then left", and the assistant with its notes for the real board](/blog/blog-shots/projects/otto-biped-3d/assistant.webp)

It took a few minutes. The assistant rewrote that part of the sketch, waited for Otto to reach a box and checked that it rolled its feet, stayed on them and turned left.

To try it with your own idea, open the assistant's panel in the editor, pick **Auto** in the message box and describe the move. **Auto** is part of the Maker plan and above. With a free account you can use **Ask**, to have the code explained, or **Plan**, to get the steps and make the change yourself. If you already use Claude or Codex, you can [connect them to Velxio](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects) on the Pro plan.

The assistant can also build the 3D World itself. If you have a circuit with servos or motors and a robot in mind, ask for the World in the same way and work on it from there.

If you'd rather change the code by hand, start with the sign of the two lags in the `FORWARD` row and see which way Otto goes. Then raise the swing of the feet from 20, five degrees at a time, with **Balance** on. You'll see the center of mass get closer and closer to the edge of the foot.

## If you build a real one

The simulated Otto has an easy life. Its servos arrive on time, its feet don't slide on a polished table, and nobody has put the battery in crooked. Expect to spend some time adjusting `swing`, `PERIOD_MS` and `TRIM` on the printed robot. You'll also need two resistors to bring the 5 V echo of the HC-SR04 down to 3.3 V for the ESP32.

The robot is based on [Otto DIY](https://www.ottodiy.com), CC BY-SA 4.0. We drew it again from its dimensions for this World, and our drawing is shared under the [same license](https://creativecommons.org/licenses/by-sa/4.0/).
