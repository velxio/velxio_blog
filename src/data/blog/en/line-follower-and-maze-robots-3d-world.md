---
author: Velxio
pubDatetime: 2026-12-07T21:00:00Z
title: "A line follower and a maze solver, driving their real firmware in a 3D World"
translationKey: line-follower-and-maze-robots-3d-world
featured: true
draft: false
tags:
  - robot
  - esp32-s3
  - dfrobot
  - sensors
  - simulation
  - arduino
ogImage: "/blog/blog-shots/projects/robots-3d-world/card-wide.webp"
description: "This article walks through two robots on a DFRobot Romeo ESP32-S3 that run in Velxio's 3D World: a four-wheel line follower that stops for obstacles, and a two-wheel robot that finds the middle of a maze by the left-hand rule. How the circuit and the 3D scene are connected, how each robot senses and decides, the code behind it, and how to run both in the browser."
---

<video src="/blog/blog-shots/projects/robots-3d-world/line-stack.mp4" poster="/blog/blog-shots/projects/robots-3d-world/line-stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="One simulation seen twice. Above, the 3D World: a four-wheel robot follows a black taped loop, an orange box appears on the far straight and the robot stops in front of it, then drives on when the box goes away. Below, the same moment on the circuit: the Romeo ESP32-S3 board with its four gear motors, whose rpm readings drop to zero while the robot waits, and the serial monitor, where the firmware prints its line sensors and a distance that falls to 9 cm" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

The video above is one simulation, seen from two sides. At the bottom is a circuit in Velxio's editor: a DFRobot Romeo ESP32-S3 board, four gear motors, three line trackers and an ultrasonic sensor, with the serial monitor beside them. At the top is the **3D World** of that circuit: the robot it would make, on a mat with a taped loop. Press **Run** and the firmware on the emulated ESP32-S3 drives the motors on the canvas, the motors drive the wheels in the World, and the World tells the sensors on the canvas what they see. When a box appears in front of the robot, the ultrasonic sensor reads it, the firmware stops the motors, and the serial monitor shows the distance falling to 9 cm.

The firmware is a plain Arduino sketch for the real board. Nothing in it knows that the robot is simulated. This article looks at two robots that work this way, both in Velxio's example gallery:

| Robot | What it does | Parts | Open it |
|---|---|---|---|
| Romeo ESP32-S3 line follower | Follows a taped loop and stops for obstacles | 4 gear motors, 3 Gravity line trackers, a URM09 ultrasonic sensor | [velxio.dev/example/dfrobot-romeo-esp32s3-line-robot-3d](https://velxio.dev/example/dfrobot-romeo-esp32s3-line-robot-3d?utm_source=blog&utm_campaign=robots-3d-world) |
| Romeo ESP32-S3 maze solver | Finds the middle of a 5 x 5 maze by the left-hand rule | 2 DC motors, a URM09 on a servo, a line tracker, an LED | [velxio.dev/example/dfrobot-romeo-esp32s3-maze-3d](https://velxio.dev/example/dfrobot-romeo-esp32s3-maze-3d?utm_source=blog&utm_campaign=robots-3d-world) |

## Table of contents

## How to run them

1. Open one of the two examples from the table. The sketch, the circuit and the World load together.
2. Press **Run**. Velxio compiles the sketch for the ESP32-S3 and starts it. The first compile of a sketch can take up to a minute; after that it comes from the build cache.
3. The editor area switches to the World, with the circuit still beside it. Watch the motors turn on the canvas while the robot drives.
4. Open the **Serial** monitor to read what the firmware prints: the line sensors and the distance for the line follower, one line per cell for the maze solver.
5. Use the World's own controls: **Camera** to orbit, follow the robot or look from above, the full-screen button to give the World the whole window, and, on the line follower, **Obstacle** to drop a box on the track.

You can run both without hardware, and without signing in.

## How the circuit and the World are connected

The circuit and the World are two halves of one simulation, joined by the parts on the canvas.

![The loop between the firmware and the World: the emulated ESP32-S3 runs the firmware and sets its pins; Velxio reads the drive of each motor and the angle of each servo and sends them to the World; the World moves the robot and measures the scene, the floor under each line tracker and the nearest wall in front of the distance sensor; Velxio writes those readings into the sensor parts, and the firmware reads them with digitalRead and pulseIn](/blog/blog-shots/projects/robots-3d-world/world-loop.svg)

1. **The firmware sets pins.** On the Romeo ESP32-S3 each motor has a DRV8876 driver on the board: one pin sets the direction, a PWM pin sets the speed.
2. **Velxio reads the motors.** It works out each motor's drive, from -1 to 1, through whatever stands between the pin and the motor: an onboard driver here, an L293D or a transistor in other circuits. The same goes for a servo's angle.
3. **The World moves the robot.** Each side's wheels follow the drive of that side's motors, with a little inertia and a small deadband, and the robot stops against walls and boxes.
4. **The World measures the scene.** It samples the floor under each line tracker and casts rays from the ultrasonic sensor to the nearest obstacle.
5. **Velxio writes the readings into the sensor parts,** and the firmware reads them on its next `digitalRead()` or `pulseIn()`, as it would read the real sensor.

This happens about 125 times per simulated second. The World runs on the board's simulated clock, not on the clock on your wall: if your computer runs the simulation at half speed, the robot moves at half speed too, and its motion still agrees with the firmware's `millis()`.

## The line follower

The first robot is a four-wheel car in the style of a DFRobot 4WD kit. The Romeo ESP32-S3 has four motor drivers on the board, so the wiring is short:

| Part | Romeo ESP32-S3 |
|---|---|
| Front-left, front-right, rear-left, rear-right gear motors (50:1) | M1, M2, M3, M4 |
| Gravity line trackers SEN0017, left, centre and right | GPIO 4, 5, 6 |
| Gravity URM09 ultrasonic sensor (SEN0388), Trig mode | GPIO 16 |

The World is a mat of 2.4 x 1.6 m with a 2.1 x 0.9 m loop of 22 mm black tape. The three line trackers sit 18 mm apart across the front bumper, so on a straight the centre one is over the tape and the two outer ones are over white.

<video src="/blog/blog-shots/projects/robots-3d-world/line-follow.mp4" poster="/blog/blog-shots/projects/robots-3d-world/line-follow-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="The World's follow camera behind the four-wheel robot: it drives along the black tape, takes a bend, and the light blue cone of its ultrasonic sensor sweeps ahead of it" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

### How it decides

Each tracker reads LOW over the black tape and HIGH over the white mat. The sketch turns the three readings into one of five moves:

| Left | Centre | Right | What the robot does |
|---|---|---|---|
| any | any | any | If the URM09 reads under 15 cm: stop and wait |
| black | any | white | Turn left: left wheels at 40, right wheels at 170 |
| white | any | black | Turn right: left wheels at 170, right wheels at 40 |
| other | black | other | Straight ahead at 150 on both sides |
| no tape under the centre or one side | | | Lost: spin back toward the side it last turned |

The speeds are PWM values out of 255. This is the loop that does it, as it is in the example:

```cpp
void loop() {
  if (millis() - lastPing >= 50) { lastPing = millis(); cm = readCm(); }

  bool L = digitalRead(LINE_L) == LOW;
  bool C = digitalRead(LINE_C) == LOW;
  bool R = digitalRead(LINE_R) == LOW;

  if (cm < STOP_CM) {
    drive(0, 0);                                   // something ahead: wait
  } else if (L && !R) {
    drive(TURN_SLOW, TURN_FAST); lastTurn = -1;    // tape on the left
  } else if (R && !L) {
    drive(TURN_FAST, TURN_SLOW); lastTurn = +1;    // tape on the right
  } else if (C) {
    drive(CRUISE, CRUISE);                         // centred
  } else if (lastTurn < 0) {
    drive(-80, 150);                               // lost: search left
  } else {
    drive(150, -80);                               // lost: search right
  }

  if (millis() - lastPrint >= 500) {
    lastPrint = millis();
    Serial.printf("line %d%d%d  distance %.0f cm\n", L, C, R, cm);
  }
  delay(2);
}
```

`drive(left, right)` sets the two motors of each side together: the direction pin from the sign, the PWM duty from the size. The robot turns the way a tank does, by running one side faster than the other.

### Stopping for an obstacle

The URM09 in Trig mode uses one pin both ways: the sketch sends a 10 µs pulse, turns the pin into an input, and times the echo. The distance in centimetres is the echo time in microseconds divided by 58.

```cpp
float readCm() {
  pinMode(URM09, OUTPUT);
  digitalWrite(URM09, LOW);  delayMicroseconds(2);
  digitalWrite(URM09, HIGH); delayMicroseconds(10);
  digitalWrite(URM09, LOW);
  pinMode(URM09, INPUT);
  unsigned long us = pulseIn(URM09, HIGH, 40000);
  return us == 0 ? 500 : us / 58.0;
}
```

In the World, the sensor's beam is a fan of five rays, 6 degrees apart, and the reading is the nearest thing they hit. Press **Obstacle** and a box drops onto the far straight. The firmware decides at 15 cm, but the robot comes to rest 8 to 11 cm from the box: it pings every 50 ms, and the motors coast for a moment after the drive drops to zero, as on a real robot. In the video at the top of this article, the serial monitor shows the reading settle at 9 to 10 cm. Press **Obstacle** again and the robot drives on.

One lap of the loop takes about 16 seconds of simulated time, and the robot never strays more than 8 mm from the middle of the tape.

## The maze solver

The second robot is a two-wheel car with one ultrasonic sensor on a servo. Its job is to find the middle of a maze it has never seen.

<video src="/blog/blog-shots/projects/robots-3d-world/maze-stack.mp4" poster="/blog/blog-shots/projects/robots-3d-world/maze-stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="The maze solver at three times real speed. Above, the maze from above: the blue robot stops in each cell, its sonar beam turns left, ahead and right, and it works its way from the corner to the green pad in the middle. Below, the circuit: the Romeo ESP32-S3, the two motors, the servo that turns the URM09, and the LED that lights when the robot reaches the goal, with the serial monitor printing one line per cell" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

The video runs at three times real speed. The maze has 5 x 5 cells of 30 cm, with walls 10 cm high. The robot starts in the south-west corner, facing north. The goal is the middle cell, marked with a pad of dark green tape on the floor.

| Part | Romeo ESP32-S3 |
|---|---|
| Left and right DC motors | M1 and M2, PH/EN mode (the PMODE jumper fitted) |
| Gravity URM09 ultrasonic sensor, Trig mode | GPIO 16 |
| Servo that turns the URM09 | GPIO 38, powered from the 5 V header |
| Gravity line tracker, under the nose | GPIO 4, LOW over the tape |
| Green LED with a 220 ohm resistor | GPIO 5, lit in the goal |

### The left-hand rule

The robot keeps a wall on its left. In every cell it stops and looks: left first, then ahead, then right, only as far as it needs to. It takes the first way that is open, in that order, and turns back only when all three are closed.

![The example's maze from above with the robot's path: from the start in the south-west corner it follows the wall on its left through 22 cells, turning back at two dead ends, to the goal pad in the middle cell](/blog/blog-shots/projects/robots-3d-world/maze-path.svg)

The rule works because this maze has exactly one way between any two cells. All its walls then form one connected piece with the outer wall, and a robot that keeps its hand on that piece visits every cell in turn, the middle one included. Here it gets there after 22 cells and two dead ends, in about 51 seconds of simulated time. Two things break it, and both are worth trying: take a wall out so that the maze has a loop, and the robot can circle forever; take the pad of tape away, and it never knows it has arrived.

The firmware prints one line per cell, with what it measured and what it chose:

```text
cell 0,0 facing N: left wall (13.2 cm) ahead open (35.2 cm) -> ahead
cell 0,1 facing N: left wall (13.2 cm) ahead wall (6.0 cm) right open (43.2 cm) -> right
cell 1,1 facing E: left open (27.0 cm) -> left
cell 1,2 facing N: left wall (16.2 cm) ahead open (35.9 cm) -> ahead
...
cell 4,4 facing N: left wall (15.5 cm) ahead wall (4.6 cm) right wall (10.9 cm) -> back
...
cell 3,2 facing W: left wall (13.9 cm) ahead open (35.3 cm) -> ahead
In the goal: cell 2,2 after 51.0 s and 22 cells
```

A wall counts as closed when it reads nearer than 22 cm. From the middle of a cell, a wall beside the robot reads about 13 cm and a wall ahead about 5 cm.

### Looking with one sensor

<video src="/blog/blog-shots/projects/robots-3d-world/maze-follow.mp4" poster="/blog/blog-shots/projects/robots-3d-world/maze-follow-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="The World's follow camera behind the maze robot: it stops in a cell, the light blue beam of its ultrasonic sensor swings to the left wall, then ahead, and the robot turns and drives into the next cell" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

One sensor on a servo has to be read with care, because a reading taken while the servo is still turning measures the wrong wall. The sketch only accepts a reading when three things hold:

- the servo has had time to arrive (the sketch allows for 600 degrees per second) and 0.12 s more to settle;
- the ping that produced it was sent after that;
- it agrees with the reading before it to within 0.3 cm.

The echo is timed by an interrupt instead of `pulseIn()`, so the loop never waits for it:

```cpp
void IRAM_ATTR onEcho() {
  if (digitalRead(SONAR)) echoRise = micros();
  else if (echoRise) { echoUs = micros() - echoRise; echoDone = true; }
}
```

The servo needs no library either: the sketch drives it from the ESP32-S3's LEDC peripheral at 50 Hz, with a pulse from 544 to 2400 µs for 0 to 180 degrees.

### Moving without encoders

The robot has no wheel encoders and no gyro. It moves one cell, or turns a quarter, by the drive it gives the motors: it knows that full drive is 0.553 m/s (160 rpm wheels of 66 mm), so it adds up drive times speed times time until it has covered 30 cm or turned 90 degrees, ramping the drive up and down so it does not overshoot.

Dead reckoning like this drifts, so the robot corrects itself on the walls it reads while it stands still:

- a wall ahead says how far along the cell it stopped: before it turns, it creeps forward or back to the middle;
- a wall beside it says how far it is from the middle of the corridor;
- the left wall read before and after a straight move says how far its heading turned on the way.

Each correction is folded into the next move.

## More robots in the gallery

The same World drives other robots. Open the gallery and filter by **3D World** to see them all; these are the ones that follow lines or avoid obstacles:

| Example | Board | What it shows |
|---|---|---|
| [Arduino Uno 2WD line follower](https://velxio.dev/example/uno-l293d-line-follower-3d?utm_source=blog&utm_campaign=robots-3d-world) | Arduino Uno | An L293D driver, two DC motors and three line trackers |
| [Two ESP32 line followers racing](https://velxio.dev/example/esp32-line-race-3d?utm_source=blog&utm_campaign=robots-3d-world) | 2 x ESP32 | Two boards with their own firmware on one track, laps timed on each board's clock |
| [ESP32 obstacle avoider](https://velxio.dev/example/esp32-obstacle-avoider-3d?utm_source=blog&utm_campaign=robots-3d-world) | ESP32 | An HC-SR04 that makes the robot back off and turn under 25 cm |
| [Devastator tank](https://velxio.dev/example/dfrobot-devastator-tank-avoidance?utm_source=blog&utm_campaign=robots-3d-world) | DFRobot Romeo BLE | DFRobot's avoidance sample, a URM37 on a servo, an arena with ramps |
| [Maqueen Lite line follower](https://velxio.dev/example/microbit-v2-maqueen-lite-line-3d?utm_source=blog&utm_campaign=robots-3d-world) | BBC micro:bit V2 on a Maqueen Lite | MicroPython on DFRobot's Track Map, nothing to wire |
| [Maqueen Plus V2 line follower](https://velxio.dev/example/microbit-v2-maqueen-plus-v2-line-3d?utm_source=blog&utm_campaign=robots-3d-world) | BBC micro:bit V2 on a Maqueen Plus V2 | Five line sensors on the same map |

## What the simulation leaves out

The World's robots are ideal, and a real one is not:

- **No wheel slip and no sensor noise.** The two motors of a robot are alike, and each turns in proportion to its PWM. A real motor needs more drive to start, and the two sides differ.
- **The ultrasonic beam is a fan of five rays** within 12 degrees either side, not a real cone with echoes off angled surfaces.
- **The floor is flat** apart from the ramps you place.

The firmware does not change between the simulator and the robot on your desk, but its numbers may. For the maze solver, measure `MAX_SPEED` on your robot first, then tune `MIN_DRIVE`, `STALL` and `CREEP`: the sketch lists them under "What you may tune". For the line follower, start with `CRUISE` and the two turn speeds.

Runs can also differ a little from one to the next, because the World receives the simulated time in steps whose size depends on how fast your browser runs. When a reading falls close to a threshold, such as a wall at the edge of the 22 cm the maze solver uses, it can tip one way in one run and the other way in the next, and the robot takes a different path. The left-hand rule still brings it to the middle, as it would bring a real robot whose sensor read a wall a little differently.

## Try it next

- On the line follower, change `CRUISE` and the turn speeds and watch the robot cut or overshoot the bends. Change `STOP_CM`, press **Obstacle**, and see where it stops.
- On the maze solver, change `WALL_CM` or `CRUISE` and read the serial log: it shows each wall the robot measured and each choice it made.
- Both Worlds can be edited: you can move the box, delete a wall of the maze or add obstacles of your own. The next article explains how to [build your own 3D World](/blog/posts/build-your-own-3d-world/), for these robots or for a circuit of your own.
