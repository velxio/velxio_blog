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
description: "This project counts free parking spaces with four HC-SR04 sensors, lifts a barrier with a servo and shows the count on an LCD. The article explains the Arduino sketch and the cases that break a simple version. You can test all of them with model cars in a 3D World."
---

<video src="/blog/blog-shots/projects/smart-parking-3d/stack.mp4" poster="/blog/blog-shots/projects/smart-parking-3d/stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="One simulation seen twice. Above, a tabletop car park in 3D: model cars drive up to a striped barrier, it rises, and they park under three ultrasonic sensors. Below, the circuit: an Arduino Uno, four HC-SR04, a servo that turns with the barrier, a green and a red LED and an LCD that shows the free spaces" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Three cars are parked, a fourth one waits at the barrier, and the sign says FULL. Then one leaves. Who gets the space, and when does the arm come down, is decided by an Arduino Uno and one short sketch.

A parking lot is a popular Arduino project, and it is hard to test. The mistakes only show when cars arrive in the wrong order: two at once, one that gives up and leaves, a fourth one when there are three spaces. On a desk, that means pushing toy cars with both hands while you read the serial monitor.

This version comes with the cars. The circuit runs in Velxio, and its **3D World** is a tabletop model of the lot, with the Arduino, the breadboard and the sensors on the same table. You send the cars, the sensors measure them, and the sketch decides.

[Open the smart parking project](https://velxio.dev/example/uno-smart-parking-3d?utm_source=blog&utm_campaign=parking-3d) to follow along. It runs in the browser, without an account.

## Table of contents

## Run it

1. Open the project from the link above.
2. On the toolbar at the top, press **Run**, the green triangle.
3. The first car arrives by itself. The barrier rises, the car parks, and the LCD goes from 3 free spaces to 2.
4. Use the buttons of the World to make things happen: **A car comes**, **A car leaves** and **Rush hour**, where cars come and go by themselves. You can also click a parked car to make it leave.
5. Press **Sensors** to show or hide what each HC-SR04 sees, and **Electronics** to move the camera to the board.

## The parts

| Part | Arduino Uno pins | Job |
|---|---|---|
| HC-SR04 at the entrance | TRIG 2, ECHO 3 | Sees a car at the barrier |
| HC-SR04 of space 1 | TRIG 4, ECHO 5 | Is there a car in it |
| HC-SR04 of space 2 | TRIG 6, ECHO 7 | The same |
| HC-SR04 of space 3 | TRIG 8, ECHO 12 | The same |
| Servo | 9 | The barrier: 0 degrees down, 90 up |
| Green and red LED, 220 ohm each | 10 and 11 | Room, or full |
| LCD 16x2 with I2C, address 0x27 | SDA A4, SCL A5 | The number of free spaces |

The sketch uses the `Servo` and `LiquidCrystal_I2C` libraries. The distances are for model cars of 7 cm. For a larger model, change three constants:

```cpp
const int CAR_WAITING = 12;      // a car this near is at the barrier
const int CAR_UNDER = 5;         // this near, it is driving under the arm
const int SPACE_TAKEN = 8;       // something nearer than this is parked
```

## The barrier is a small state machine

A first version of this project often says: car seen, barrier up, wait three seconds, barrier down. It works until a driver is slow. This sketch gives the barrier three states and lets the sensor decide when to leave each one.

| State | Goes to | When |
|---|---|---|
| `CLOSED` | `OPEN` | A car is nearer than 12 cm **and** a space is free |
| `OPEN` | `CAR_PASSING` | The car is nearer than 5 cm: it is under the arm |
| `OPEN` | `CLOSED` | Nobody has been near for 3 seconds: the car drove away |
| `CAR_PASSING` | `CLOSED` | Nothing has been under the arm for 0.6 seconds |

The arm stays up for as long as a car is under it, whether it takes one second or ten.

## The car that is already inside

Between the barrier and the parking space there is a car that no sensor sees. If the sketch only counted parked cars, a second car could get in for the same last space.

So the sketch also counts the cars on their way:

```cpp
int now = countTaken();
if (now > taken && onTheirWay > 0) onTheirWay--;
if (millis() - lastIn > GIVE_UP) onTheirWay = 0;
taken = now;
int freeSpaces = max(0, SPACES - taken - onTheirWay);
```

A car that comes through the barrier takes a space at once. When a sensor sees it parked, it moves from one count to the other, and the sum stays the same. If nobody parks within 20 seconds, the sketch assumes the car went somewhere else and frees the space again.

<video src="/blog/blog-shots/projects/smart-parking-3d/scene.mp4" poster="/blog/blog-shots/projects/smart-parking-3d/scene-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="The car park close up: a car waits at the barrier, the arm lifts, the car takes the first empty space, and the number on the LCD goes down" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

## Echoes get lost

An HC-SR04 misses an echo now and then. If one empty reading freed a space, the number on the LCD would flicker. The sketch marks a space as taken on the first good reading and frees it only after 0.6 seconds without any car:

```cpp
if (readCm(SPACE_TRIG[i], SPACE_ECHO[i]) < SPACE_TAKEN) {
  parked[i] = true;
  lastSeen[i] = millis();
} else if (millis() - lastSeen[i] > CLEAR) {
  parked[i] = false;
}
```

There is a related detail in `readCm()`: a pause of 30 ms after each reading. Four sensors share one table, and without the pause a sensor can hear the echo of the one before it.

## Break it on purpose

The World follows the circuit, so you can see what a loose wire does. Stop the simulation, click a wire on the canvas, delete it and press **Run** again.

| Take out | What happens |
|---|---|
| The ECHO wire of the entrance, pin 3 | The car waits at the arm, and the arm never moves |
| The signal wire of the servo, pin 9 | The green LED says there is room, and the arm stays down |
| The 5 V wire of the servo | The same: the sketch does its part and the servo has no power |

The last two look alike from the outside, and that is a useful lesson for the real circuit. The serial monitor prints `A car: barrier up` in both, so the program is not where you should look.

To test a full lot, press **A car comes** until three cars are parked and send a fourth. The red LED lights, the LCD says `FULL: wait here`, and the car waits. Make one leave and the fourth one gets in.

## Before you build it

- **Power the servo well.** If the board restarts when the arm moves, give the servo its own 5 V supply and join the two grounds.
- **Check the address of your LCD.** Many I2C modules answer at 0x27, others at 0x3F.
- **Expect worse echoes.** In the World, a sensor measures the car in front of it. A real car body is curved and sends part of the sound elsewhere, so try each sensor in its place before you glue it down.

## Ask the Velxio assistant for your own version

The assistant in Velxio reads the circuit and the sketch of this project and can change both, wires included.

1. Open the project and press **Run** once, so you have a version that works.
2. Open the assistant's panel in the editor and pick **Auto** in the message box.
3. Write what you want, as you would tell a friend. For example:

```text
Add a buzzer on pin A0 that gives two short beeps when the lot is full
and a car is waiting at the barrier.
```

It adds the part, wires it, changes the sketch and runs it. Then send four cars and listen.

![Velxio after the request: the car park in the 3D World with a buzzer on its breadboard, the circuit with a new wire on A0, and the assistant explaining how it tested the beeps](/blog/blog-shots/projects/smart-parking-3d/assistant.webp)

The picture shows the answer to this request. The assistant filled the lot by setting the sensors, and checked that the buzzer went on and off.

Auto comes with the Maker plan and above. On the free plan, **Ask** explains the circuit and the code, and **Plan** tells you the steps to make the change yourself. If you already work with Claude or Codex, the Pro plan lets you [connect it to Velxio](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects) and ask it there.

## Try it next

- Change `CLEAR` from 600 to 0 and see what the sign does.
- Add a fourth space. `SPACES`, `SPACE_TRIG` and `SPACE_ECHO` are the only places in the sketch that know how many there are, and the World shows the three it was made for.
- Give each space its own LED, so that a driver sees from the barrier which one is free.
