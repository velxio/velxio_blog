---
author: Velxio
pubDatetime: 2026-12-29T12:00:00Z
title: "This Arduino parking lot has real traffic: send the cars and try to fool the barrier"
translationKey: smart-parking-arduino-3d
featured: true
draft: false
tags:
  - arduino
  - sensors
  - servo
  - simulation
  - tutorial
ogImage: "/blog/blog-shots/projects/smart-parking-3d/hero.webp"
description: "An Arduino parking lot with a barrier, four distance sensors and an LCD, and model cars that you send in 3D. We go through the cases that break a simple version, such as two cars and one free space, and how the sketch handles them."
---

<video src="/blog/blog-shots/projects/smart-parking-3d/code.mp4" poster="/blog/blog-shots/projects/smart-parking-3d/code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="One simulation seen three ways. On the left, the sketch in the editor, stopping at its key lines: the distances that count as a car, the count of free spaces and the reading of each space. Top right, a tabletop car park in 3D: model cars drive up to a striped barrier, it rises, and they park under three ultrasonic sensors. Under it, the circuit: an Arduino Uno, four HC-SR04, a servo, two LEDs and an LCD that shows the free spaces" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

The Arduino parking lot is a classic school project, and most of them work nicely on the day of the demo: one toy car comes in, the barrier goes up, everybody claps. Then someone sends two cars at once, or a driver stops halfway, and the count on the display is wrong for the rest of the day.

Testing those cases on a desk is awkward. You need one hand for each car and another one for the serial monitor. So we built a version where the cars come with the project, and you can be as nasty to the barrier as you like.

It runs in Velxio, a web app that simulates electronics in the browser. The lower half of the video is the circuit, with an Arduino Uno, four HC-SR04 distance sensors, a servo and an LCD. The upper half is its **3D World**, a scale model on a table that reacts to what the circuit does. Our first try at that model had streets and houses and looked like a cartoon. We threw it out and started again with the real board, the breadboard and the wires in view, the way it would look on your own table.

You can [open the parking lot](https://velxio.dev/example/uno-smart-parking-3d?utm_source=blog&utm_campaign=parking-3d) and run it without an account.

## Table of contents

## Send some cars

1. Open the project and press **Run**, the green triangle on the toolbar at the top.
2. Wait for the first car, which arrives by itself. The barrier goes up, the car parks, and the LCD goes from 3 free spaces to 2.
3. Now it's your turn. **A car comes** sends another one, **A car leaves** frees a space, and **Rush hour** lets them come and go on their own. You can also click a parked car to send it away.
4. Press **Sensors** if you want to see what each HC-SR04 is looking at.

Try to fill the lot and then send one more. The red LED comes on, the LCD says `FULL: wait here`, and the fourth car has to wait until somebody leaves.

This is how everything is connected:

| Part | Arduino Uno pins | Job |
|---|---|---|
| HC-SR04 at the entrance | TRIG 2, ECHO 3 | Sees a car at the barrier |
| HC-SR04 of space 1 | TRIG 4, ECHO 5 | Is there a car in it |
| HC-SR04 of space 2 | TRIG 6, ECHO 7 | The same |
| HC-SR04 of space 3 | TRIG 8, ECHO 12 | The same |
| Servo | 9 | The barrier: 0 degrees down, 90 up |
| Green and red LED, 220 ohm each | 10 and 11 | Room, or full |
| LCD 16x2 with I2C, address 0x27 | SDA A4, SCL A5 | The number of free spaces |

The sketch uses the `Servo` and `LiquidCrystal_I2C` libraries. Our cars are 7 cm long. If yours are bigger, these are the three distances to change:

```cpp
const int CAR_WAITING = 12;      // a car this near is at the barrier
const int CAR_UNDER = 5;         // this near, it is driving under the arm
const int SPACE_TAKEN = 8;       // something nearer than this is parked
```

## Bringing the barrier down at the right time

The first idea everyone has is to open the barrier, wait three seconds and close it. That's fine until a slow driver gets the arm on the roof.

A better way is to let the sensor decide. The barrier in this sketch is always in one of three states, and it only leaves each one when something happens in front of it:

| State | Goes to | When |
|---|---|---|
| `CLOSED` | `OPEN` | A car is nearer than 12 cm **and** a space is free |
| `OPEN` | `CAR_PASSING` | The car is nearer than 5 cm: it is under the arm |
| `OPEN` | `CLOSED` | Nobody has been near for 3 seconds: the car drove away |
| `CAR_PASSING` | `CLOSED` | Nothing has been under the arm for 0.6 seconds |

With this, the arm stays up while there's a car under it, for one second or for ten. And if a driver changes their mind and reverses out, the barrier notices that nobody is there and closes.

## The car nobody can see

This is the case we find most interesting. Imagine there's one space left and a car has just gone through the barrier. It hasn't parked yet, so the sensor of that space still says it's empty. If another car arrives at that moment, a simple sketch lets it in, and now you have two drivers and one space.

The fix is to count the cars that are on their way too:

```cpp
int now = countTaken();
if (now > taken && onTheirWay > 0) onTheirWay--;
if (millis() - lastIn > GIVE_UP) onTheirWay = 0;
taken = now;
int freeSpaces = max(0, SPACES - taken - onTheirWay);
```

A car takes a space as soon as it comes through the barrier. Once a sensor sees it parked, it moves from one count to the other and the total doesn't change. There's also a time limit: if nobody has parked after 20 seconds, the sketch assumes that the driver went for a coffee somewhere else and gives the space back.

<video src="/blog/blog-shots/projects/smart-parking-3d/scene.mp4" poster="/blog/blog-shots/projects/smart-parking-3d/scene-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="The car park close up: a car waits at the barrier, the arm lifts, the car takes the first empty space, and the number on the LCD goes down" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

## Sensors that blink

Every now and then an HC-SR04 misses an echo. If you believe every single reading, the number on the LCD will flicker while the cars are standing still. So one good reading is enough to mark a space as taken, but it takes 0.6 seconds without a car to free it again:

```cpp
if (readCm(SPACE_TRIG[i], SPACE_ECHO[i]) < SPACE_TAKEN) {
  parked[i] = true;
  lastSeen[i] = millis();
} else if (millis() - lastSeen[i] > CLEAR) {
  parked[i] = false;
}
```

You'll also find a pause of 30 ms after each reading in `readCm()`. The four sensors are close together, and without that pause one of them can pick up the echo of its neighbor.

## Pull out a wire

This is something we'd never suggest with a real project five minutes before handing it in. Here it costs nothing. Stop the simulation, click a wire on the canvas, delete it and press **Run** again:

| Take out | What happens |
|---|---|
| The ECHO wire of the entrance, pin 3 | The car waits at the arm, and the arm never moves |
| The signal wire of the servo, pin 9 | The green LED says there is room, and the arm stays down |
| The 5 V wire of the servo | The same: the sketch does its part and the servo has no power |

The last two are worth a try, because you can't tell them apart by looking at the barrier. In both cases the serial monitor prints `A car: barrier up`, so the program did its job and the problem is in the wiring. That's a good thing to check first the next time a real servo doesn't move.

## Add a horn

We wanted the lot to complain when it's full, so we asked the Velxio assistant. It's an AI agent that can change the circuit as well as the code. We typed this:

```text
Add a buzzer on pin A0 that gives two short beeps when the lot is full
and a car is waiting at the barrier.
```

![Velxio after the request: the car park in the 3D World with a buzzer on its breadboard, the circuit with a new wire on A0, and the assistant explaining how it tested the beeps](/blog/blog-shots/projects/smart-parking-3d/assistant.webp)

It put a buzzer on the canvas, wired it, changed the sketch and then faked a full lot by setting the sensors, to check that the buzzer went on and off. In the picture you can see the new part on the breadboard of the model as well.

If you want to ask for something else, open the assistant's panel in the editor, pick **Auto** in the message box and describe it in your own words. **Auto** comes with the Maker plan and above. On a free account, **Ask** explains the circuit and the code, and **Plan** gives you the steps to do it yourself. You can also [connect Claude or Codex to Velxio](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects) on the Pro plan.

You can ask it for a whole model too. We'd love to see this used for school and university projects: describe the scale model you have in mind, such as a garage, a greenhouse or a railway crossing, and the assistant builds a 3D World around your circuit. You can show how it works in class before you cut the first piece of cardboard, and you'll already have the wiring and the code when you do.

A nice change to make by hand is to set `CLEAR` to 0 and watch the display. Another one is an LED for each space, so that drivers can see from the entrance which one is free.

## If you build it for real

- If the Arduino restarts when the arm moves, the servo is taking too much current. Give it its own 5 V supply and join the two grounds.
- If the LCD lights up but shows nothing, check its address. Many I2C modules use 0x27 and others 0x3F.
- Real cars are curved and send part of the sound somewhere else, so the readings will be worse than in the simulation. Test each sensor in its place before you reach for the glue.
