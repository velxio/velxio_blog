---
author: Velxio
pubDatetime: 2026-11-23T04:47:00Z
title: "The BBC micro:bit V2 runs in Velxio, with seven DFRobot boards for it"
translationKey: bbc-microbit-v2-dfrobot-boards
featured: true
draft: false
tags:
  - announcement
  - microbit
  - micropython
  - dfrobot
  - maqueen
  - robotics
  - partners
description: "The BBC micro:bit V2 now runs in your browser in Velxio: the official MicroPython firmware on an in-browser nRF52833 engine, with the LED matrix, the buttons, the touch logo, the motion sensor, the microphone and the speaker. Seat it on one of seven DFRobot boards, from the Maqueen Lite robot to the micro:Driver, and each one comes with its own drawing, pins, MicroPython driver and examples."
ogImage: "/blog/blog-shots/features/microbit/microbit-maqueen-lite.webp"
---

The BBC micro:bit V2 is in Velxio. Open one, write MicroPython, press Run,
and the program runs in your browser tab: no board on your desk, nothing to
install, on every plan.

What runs is the micro:bit's own official MicroPython firmware (2.1.1), the
same file you would flash on the real board, on a new in-browser engine for
its nRF52833 chip. So `display.scroll()` scrolls on the 5x5 matrix,
`button_a.was_pressed()` answers a click on the drawing, the accelerometer
follows the tilt pad under the board, and `music.play()` comes out of your
speakers once you switch the sound on in the sensors panel.

![The BBC micro:bit V2 on the Velxio canvas showing a heart on its LED matrix](/blog/blog-shots/features/microbit/microbit-v2.webp)

## What the micro:bit does in Velxio

- The 5x5 LED matrix, buttons A and B and the touch logo, on a drawing you
  can click.
- The motion sensor (tilt the pad under the board), and the compass heading,
  the temperature, the light level and the sound level, set from the board's
  sensors panel.
- The speaker, and the pins: wire an LED, a potentiometer, a servo or a
  Grove sensor to the edge pads like on the real board.
- A REPL in the serial monitor, and Upload firmware for a MicroPython
  `.hex` made with python.microbit.org, whose files open in the editor.

Four examples to start from: [Hello](https://velxio.dev/example/microbit-v2-hello),
[Buttons](https://velxio.dev/example/microbit-v2-buttons),
[Spirit level](https://velxio.dev/example/microbit-v2-spirit-level) and
[Thermometer](https://velxio.dev/example/microbit-v2-thermometer).

## Seven DFRobot boards for the micro:bit

A micro:bit does more seated on a board, and DFRobot makes a family of
them. Seven are in Velxio now, each one as "micro:bit V2 on" the board:
the micro:bit drawn lying in its socket, so you can see the matrix and
press the buttons, and the board's own connectors, chips and parts around
it.

![The micro:bit V2 seated on a DFRobot Maqueen Lite robot on the Velxio canvas](/blog/blog-shots/features/microbit/microbit-maqueen-lite.webp)

- **Maqueen Lite** (ROB0148-EN) and **Maqueen Lite V5** (MBT0046): DFRobot's
  small robots for the micro:bit. Two motors behind the robot's own
  controller, line sensors, headlights, RGB LEDs and a socket for an
  ultrasonic sensor. Open the
  [line follower](https://velxio.dev/example/microbit-v2-maqueen-lite-line),
  the [drive and avoid](https://velxio.dev/example/microbit-v2-maqueen-lite-drive)
  example or the Lite V5's [lights](https://velxio.dev/example/microbit-v2-maqueen-lite-v5-lights).
- **micro:Driver** (DFR0548): four DC motors and eight servos from one
  PCA9685 chip. [Two servos and a motor](https://velxio.dev/example/microbit-v2-micro-driver-servos).
- **micro:IO-BOX** (MBT0005): two motors on a screw terminal, nine 3-pin IO
  headers, UART and I2C ports and a buzzer. [Two motors forward and back](https://velxio.dev/example/microbit-v2-io-box-motors).
- **IO Extender** (MBT0008), **micro:Mate** (DFR0518) and **Robotics & Power
  IO Extender** (DFR1231): breakout boards with 3-pin headers for Gravity
  sensors and actuators. Each comes with an example that shows a light sensor's
  level on the matrix:
  [IO Extender](https://velxio.dev/example/microbit-v2-io-extender-light),
  [micro:Mate](https://velxio.dev/example/microbit-v2-micro-mate-light),
  [Robotics & Power IO Extender](https://velxio.dev/example/microbit-v2-robotics-io-extender-light).

A board with chips opens with a short program and a MicroPython driver
already in its files (`maqueen.py`, `maqueen_v5.py`, `microdriver.py`,
`microiobox.py`). The drivers write the same bytes as DFRobot's own
MakeCode blocks, so what you learn in Velxio carries over to the board.

## The Maqueen Lite in a 3D World

A Velxio World puts your circuit in a 3D scene. With a Maqueen Lite on the
canvas, the World's robot is the Maqueen itself: its two motors, its line
sensors and its lights are the robot's parts, and the line follower drives
it round a track while the firmware reads the sensors.

![A Maqueen Lite following a black line in a Velxio 3D World](/blog/blog-shots/features/microbit/maqueen-world.webp)

## What is not modelled yet

- Radio between two micro:bits, and Bluetooth.
- MakeCode: blocks are not in Velxio, and a MakeCode `.hex` is not supported yet
  (MicroPython only for now).
- Arduino and C++ for the micro:bit.

## Get the boards

The micro:bit itself is sold through [microbit.org](https://microbit.org/buy/).
The DFRobot boards:
[Maqueen Lite](https://www.dfrobot.com/product-1783.html?tracking=rzqVux),
[Maqueen Lite V5](https://www.dfrobot.com/product-2937.html?tracking=rzqVux),
[micro:Driver](https://www.dfrobot.com/product-1738.html?tracking=rzqVux),
[micro:IO-BOX](https://www.dfrobot.com/product-1847.html?tracking=rzqVux),
[IO Extender](https://www.dfrobot.com/product-1867.html?tracking=rzqVux),
[micro:Mate](https://www.dfrobot.com/product-1699.html?tracking=rzqVux) and
[Robotics & Power IO Extender](https://www.dfrobot.com/product-2963.html?tracking=rzqVux).

The DFRobot links are affiliate links: a purchase through them supports
Velxio at no extra cost to you.

BBC micro:bit is a trademark of the Micro:bit Educational Foundation.
Velxio works with the micro:bit; it is not made or endorsed by the
Foundation.
