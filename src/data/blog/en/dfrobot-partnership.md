---
author: Velxio
pubDatetime: 2026-08-19T01:10:00Z
title: "DFRobot and Velxio: the UNIHIKER, HuskyLens and six Gravity sensors you can try before you wire anything"
translationKey: dfrobot-partnership
featured: true
draft: false
tags:
  - partners
  - dfrobot
  - unihiker
  - huskylens
  - sensors
  - announcement
description: "DFRobot supports Velxio. Their UNIHIKER M10, the HuskyLens AI camera and the Gravity line (ECG, mmWave presence, CO gas, pH, soil moisture, offline voice recognition) are in the catalog with 42 examples. This post is about what a simulated sensor is good for, and it starts with a clock."
ogImage: "/blog/blog-shots/partners/dfrobot/feature-card.webp"
---

Most boards in a simulator deal in clean signals: a pin goes high, an LED
turns on. DFRobot's catalog is the other kind of electronics. A heartbeat
is not clean. Neither is the CO level in a garage, the pH of an aquarium,
or the question "is somebody in this room right now". Those are exactly
the sensors DFRobot is known for, and they are what this partnership
brings to Velxio: hardware that measures the messy physical world, with
the messy physical world simulated too, as sliders and controls you can
drag while your code runs.

This is the fourth post in our series on the companies supporting Velxio,
after [Seeed Studio](/blog/posts/seeed-studio-partnership/),
[M5Stack](/blog/posts/m5stack-partnership/) and
[Pimoroni](/blog/posts/pimoroni-partnership/).

## Start with the UNIHIKER

The UNIHIKER M10 is DFRobot's single-board computer for education: a
2.8 inch touch screen on the front, a full Linux system inside, Python as
the first language, and edge connectors a classroom can clip things onto
without a breadboard. In Velxio it boots as what it is, a small Linux
machine with a screen.

![The DFRobot UNIHIKER M10 and the HuskyLens AI camera as they appear on the Velxio canvas](/blog/blog-shots/partners/dfrobot/feature-card.webp)

Open
[velxio.dev/example/unihiker-system-time](https://velxio.dev/example/unihiker-system-time)
and press Run. This is DFRobot's own "system time" exercise from their
wiki: a Python script draws the date and a clock on the built-in screen
and refreshes it once a second. Nothing about it was adapted for the
simulator; the point is that the lesson a teacher already uses works as
published. From there the other UNIHIKER examples go where a classroom
goes: a [traffic light](https://velxio.dev/example/unihiker-traffic-light)
on the edge pads, a
[digital piano](https://velxio.dev/example/unihiker-digital-piano),
a [starry sky you can touch](https://velxio.dev/example/unihiker-starry-sky),
and an
[IoT smart home](https://velxio.dev/example/unihiker-iot-smart-home)
that reports into the SIoT dashboard, the way the wiki teaches it.

One note on plans: the UNIHIKER runs a full Linux guest, which is heavier
than the browser boards, so it needs a paid Velxio plan. Everything else
in this post, the sensors and the HuskyLens on an Arduino Uno or ESP32,
runs on the free plan.

## A heartbeat you can argue with

The Gravity ECG example is the one to show someone first. Wire-free, it
opens with an AD8232 heart-rate front end connected to an Uno, and a red
LED that flashes on every R spike, a pulse you can see on the board.
Then drag the BPM slider from 40 to 180 and watch the LED keep up while
the serial monitor prints the computed heart rate.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/dfr-ecg-beat-led"
          title="Live simulation: DFRobot ECG, a LED that beats with the heart" loading="lazy" allowfullscreen></iframe>
</div>

That slider is the whole idea of simulated sensors. On a desk, testing
your tachycardia alarm means finding a person whose heart does 180 beats
per minute. In Velxio it means dragging a control, and the
[alarm example](https://velxio.dev/example/dfr-ecg-alarm) does exactly
that: thresholds, hysteresis, the logic you would actually have to get
right before this kind of circuit is useful.

## The Gravity line, six sensors in

![Six DFRobot Gravity modules on the Velxio canvas: C4001 mmWave, DF2301Q voice recognition, AD8232 ECG, MQ7 CO, the pH kit and the soil moisture probe](/blog/blog-shots/partners/dfrobot/gravity-family.webp)

Each of these is in the component picker today, each with its own
physical control:

- **C4001 mmWave presence sensor.** Radar, not a PIR: it sees presence,
  distance and direction. The examples cover a
  [presence readout](https://velxio.dev/example/dfr-c4001-presence), a
  [night-light](https://velxio.dev/example/dfr-c4001-nightlight),
  [distance zones](https://velxio.dev/example/dfr-c4001-zones) and
  [approaching-or-leaving detection](https://velxio.dev/example/dfr-c4001-direction).
- **AD8232 ECG**, as above: four examples from a
  [serial-plotter trace](https://velxio.dev/example/dfr-ecg-plotter) to the
  [alarm](https://velxio.dev/example/dfr-ecg-alarm).
- **MQ7 carbon monoxide.** From a
  [raw reading](https://velxio.dev/example/dfr-mq7-read) to a
  [calibrated ppm readout](https://velxio.dev/example/dfr-mq7-ppm) to a
  [three-LED air quality meter](https://velxio.dev/example/dfr-mq7-levels)
  and a [200 ppm alarm](https://velxio.dev/example/dfr-mq7-alarm).
- **Analog pH kit.** A [readout](https://velxio.dev/example/dfr-ph-read),
  an [aquarium range guard](https://velxio.dev/example/dfr-ph-guard), a
  [trend arrow](https://velxio.dev/example/dfr-ph-trend) and a
  [two-pump dosing controller](https://velxio.dev/example/dfr-ph-dosing),
  which is a genuinely tricky control problem in twenty lines.
- **Soil moisture probe.** [Threshold watering](https://velxio.dev/example/dfr-soil-threshold),
  a [calibrated percentage with a bar graph](https://velxio.dev/example/dfr-soil-percent),
  [auto-irrigation with hysteresis](https://velxio.dev/example/dfr-soil-pump)
  and an [ESP32 millivolt readout](https://velxio.dev/example/dfr-soil-esp32).
- **DF2301Q offline voice recognition.** The module that listens for
  "hello robot" without a cloud behind it. In the
  [voice-controlled light](https://velxio.dev/example/unihiker-voice-light)
  you type or pick the phrase and the module reacts the way the real one
  hears it.

## HuskyLens, an AI camera that learns

![The DFRobot HuskyLens on the Velxio canvas, with its screen, Gravity connector and learn button](/blog/blog-shots/partners/dfrobot/huskylens.webp)

The HuskyLens is DFRobot's camera with the neural network on board: it
recognises faces, objects, colours and lines, and you teach it by
pressing its learn button. In Velxio it keeps that personality. You feed
it scenes, it reports what it sees over I2C or UART, and DFRobot's own
Arduino library talks to it unmodified; both of
[DFRobot's official examples](https://velxio.dev/example/dfr-huskylens-official-i2c)
run as published. The gallery builds on that with a
[face-recognition door greeter](https://velxio.dev/example/dfr-huskylens-greeter),
a [pan servo that follows the object](https://velxio.dev/example/dfr-huskylens-servo)
and a [line-following steering signal](https://velxio.dev/example/dfr-huskylens-line),
which is most of a robot before you own a robot.

## Working with DFRobot

DFRobot supported this work and provided the hardware, and their
documentation culture did a lot of the rest: every Gravity module has a
public wiki page with the protocol laid out, and the UNIHIKER lessons are
written down step by step. When a company documents hardware that
thoroughly, "make the simulation match the documentation" becomes a
testable claim, and their libraries running unmodified is the test.

We want to thank the DFRobot team for treating a browser simulator as a
real place for their hardware to live. For a subject like sensors this
matters more than usual: a class can calibrate a pH controller with no
liquids on the table, and someone deciding whether a C4001 fits their
project can find out at zero cost.

The physical hardware is at [dfrobot.com](https://www.dfrobot.com/?tracking=rzqVux), and
the wiki that these examples follow is at
[wiki.dfrobot.com](https://wiki.dfrobot.com/).

*Links to the DFRobot store on this page are affiliate links: if you buy through them, Velxio earns a small commission at no extra cost to you, and it helps keep the simulator free.*

## Every DFRobot example in the gallery

Each link opens the project ready to run.

**UNIHIKER M10** (paid plan)

- [System clock on the screen](https://velxio.dev/example/unihiker-system-time)
- [Hello on the built-in screen](https://velxio.dev/example/unihiker-hello-gui)
- [Blink an LED on edge pin 2](https://velxio.dev/example/unihiker-blink-p2)
- [Traffic light on edge pads 0/1/2](https://velxio.dev/example/unihiker-traffic-light)
- [Buttons A/B + buzzer](https://velxio.dev/example/unihiker-buttons-buzzer)
- [Digital piano](https://velxio.dev/example/unihiker-digital-piano)
- [Emoticon master](https://velxio.dev/example/unihiker-emoticon-master)
- [Starry sky (touch the screen)](https://velxio.dev/example/unihiker-starry-sky)
- [AI voice-controlled light](https://velxio.dev/example/unihiker-voice-light)
- [Ultrasonic range finder](https://velxio.dev/example/unihiker-ultrasonic-range)
- [Servo motor control](https://velxio.dev/example/unihiker-servo-control)
- [Temperature and humidity monitor](https://velxio.dev/example/unihiker-temp-humidity)
- [IoT smart home (SIoT)](https://velxio.dev/example/unihiker-iot-smart-home)

**HuskyLens**

- [DFRobot's official I2C example](https://velxio.dev/example/dfr-huskylens-official-i2c)
- [DFRobot's official UTILITIES example](https://velxio.dev/example/dfr-huskylens-official-utilities)
- [Read the detected object (I2C)](https://velxio.dev/example/dfr-huskylens-track)
- [Face-recognition door greeter](https://velxio.dev/example/dfr-huskylens-greeter)
- [Pan servo follows the object](https://velxio.dev/example/dfr-huskylens-servo)
- [Line-following steering signal](https://velxio.dev/example/dfr-huskylens-line)
- [Drive the screen: algorithms, learning, custom text](https://velxio.dev/example/dfr-huskylens-screen)
- [Photos and screenshots onto the TF card](https://velxio.dev/example/dfr-huskylens-photo)
- [UART mode (TX0/RX0)](https://velxio.dev/example/dfr-huskylens-uart)

**Gravity sensors**

- [ECG: trace on the Serial Plotter](https://velxio.dev/example/dfr-ecg-plotter)
- [ECG: measure the heart rate](https://velxio.dev/example/dfr-ecg-bpm)
- [ECG: a LED that beats with the heart](https://velxio.dev/example/dfr-ecg-beat-led)
- [ECG: tachycardia / bradycardia alarm](https://velxio.dev/example/dfr-ecg-alarm)
- [C4001: mmWave presence (I2C)](https://velxio.dev/example/dfr-c4001-presence)
- [C4001: presence night-light](https://velxio.dev/example/dfr-c4001-nightlight)
- [C4001: distance zones](https://velxio.dev/example/dfr-c4001-zones)
- [C4001: approaching or leaving](https://velxio.dev/example/dfr-c4001-direction)
- [MQ7: read CO level](https://velxio.dev/example/dfr-mq7-read)
- [MQ7: calibrated ppm readout](https://velxio.dev/example/dfr-mq7-ppm)
- [MQ7: three-LED air quality meter](https://velxio.dev/example/dfr-mq7-levels)
- [MQ7: CO alarm at 200 ppm](https://velxio.dev/example/dfr-mq7-alarm)
- [pH: read pH value](https://velxio.dev/example/dfr-ph-read)
- [pH: aquarium range guard](https://velxio.dev/example/dfr-ph-guard)
- [pH: smoothed reading with trend arrow](https://velxio.dev/example/dfr-ph-trend)
- [pH: two-pump dosing controller](https://velxio.dev/example/dfr-ph-dosing)
- [Soil moisture: watering threshold](https://velxio.dev/example/dfr-soil-threshold)
- [Soil moisture: calibrated percentage + bar graph](https://velxio.dev/example/dfr-soil-percent)
- [Soil moisture: auto-irrigation with hysteresis](https://velxio.dev/example/dfr-soil-pump)
- [Soil moisture: ESP32 millivolt readout](https://velxio.dev/example/dfr-soil-esp32)

The UNIHIKER's pinout and capabilities are in the board reference:
[UNIHIKER M10](https://velxio.dev/docs/boards/reference/unihiker-m10/).
