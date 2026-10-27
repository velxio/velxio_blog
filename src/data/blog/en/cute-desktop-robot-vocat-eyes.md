---
author: Velxio
pubDatetime: 2026-10-27T16:00:00Z
title: "Cute Desktop Robot: a face that listens, on the ESP-VoCat, and you can play with it right here"
translationKey: cute-desktop-robot-vocat-eyes
featured: true
draft: false
tags:
  - esp32
  - esp32-s3
  - robot
  - gemini
  - webassembly
  - raylib
  - emulator
ogImage: "/blog/blog-shots/projects/cute-desktop-robot/card-hero-wide.webp"
description: "VoCat Eyes is a desk robot on Espressif's ESP-VoCat board: 56 expressions, 47 animations, eyes that turn toward whoever speaks, and a spoken conversation through the Gemini Live API. The same C++ runs on the robot, in a desktop emulator and, compiled to WebAssembly, in this page. This post covers the hardware, the firmware, the voice pipeline and how the emulator reached the browser."
---

![The VoCat Eyes robot in the emulator's 3D view: Espressif's blue cat-eared enclosure with the robot's live face on its round screen](/blog/blog-shots/projects/cute-desktop-robot/robot-3d.webp)

I wanted a small robot on my desk that looks at me when I talk and answers back. Espressif's **ESP-VoCat v1.2** has everything that needs: an ESP32-S3, a round 360×360 touch screen, two microphones, a speaker and a battery, in a case with cat ears. I gave it a face. **VoCat Eyes** is the first robot of a series I am calling **Cute Desktop Robot**.

It has 56 facial expressions and 47 short animations. It decides on its own what to do, gets bored, falls asleep and snores. Its eyes turn toward a voice, and when you say "Hi ESP" it holds a conversation through the Gemini Live API. The Wi-Fi, the volume and the voice are all set on its own screen.

All of it is plain C++. The same code builds the firmware for the robot, a desktop emulator, and the copy of that emulator that runs below. The firmware, the emulator and this post's tooling are open source in [velxio/cute-desktop-robot](https://github.com/velxio/cute-desktop-robot).

## Play with it

This is the real firmware, not a recording. The face engine, the brain and the screens are the same code that runs on the ESP32-S3, compiled to WebAssembly together with the desktop emulator's window.

<div style="position: relative; width: 100%; aspect-ratio: 1380 / 900; margin: 1.5rem 0 0.75rem; border-radius: 10px; overflow: hidden; background: #0d1016;">
  <iframe src="/blog/blog-shots/projects/cute-desktop-robot/emulator/index.html"
          title="The VoCat Eyes emulator running in the browser"
          style="position: absolute; inset: 0; width: 100%; height: 100%; border: 0;"
          loading="lazy" allowfullscreen></iframe>
</div>

[Open the emulator full screen](/blog/blog-shots/projects/cute-desktop-robot/emulator/index.html). It needs about 1.5 MB, including the 3D model.

Things to try:

- **Touch the screen** of the 3D robot. A tap plays the next animation, a long press shows the clock and the battery, and a tap on the clock opens the settings. Dragging across the screen is petting.
- **Turn the robot**: drag anywhere off the screen, and use the mouse wheel to come closer. `M` switches to a flat view of the screen.
- **Talk from a direction**: in the panel on the right, `talk [V]` makes a pretend voice speak from the angle on the slider, and the eyes follow it. `bang [S]` is a loud noise and `Hi ESP [W]` is the wake word.
- **Watch it think.** The graph shows the 56 expressions and the routes between them. The state machine below shows what the robot is doing, why, and every timer that can change its mind.
- **Pick an act** with `‹` `›` and `PLAY`, or the keyboard: `1`-`9` faces, `Y` yes, `U` no, `H` hello. Click the emulator first so it gets the keys.

There is no network in the browser, so the microphone icon starts a pretend conversation.

![The full desktop emulator: the robot in 3D, the emotion graph, the sensors with their sliders, and the state machine with its timers](/blog/blog-shots/projects/cute-desktop-robot/emulator-desktop.webp)

## The board

The ESP-VoCat is a finished product: the case, the battery and the screen come assembled. One ESP32-S3 module does all the work. It has 16 MB of flash and 16 MB of PSRAM, and the PSRAM is what makes a 360×360 face possible. One full frame in 16-bit colour is 253 KB, which does not fit in the chip's internal RAM.

![Block diagram: the ESP32-S3 drives the ST77916 round LCD over QSPI, reads the CST816S touch and the BQ27220 battery gauge over I2C, gets the microphones through the ES7210 and plays through the ES8311 and its amplifier over I2S TDM, and talks to Gemini Live over Wi-Fi](/blog/blog-shots/projects/cute-desktop-robot/hardware.svg)

Two details that cost me an evening each:

- **The screen** came up lit but black. The init sequence I took from Espressif's driver was missing the two last commands: the pixel format (`0x3A`) and display on (`0x29`).
- **The microphones** read pure zeros until the I2S bus ran as 4-slot TDM in **both** directions. The codecs share the bit and word clocks, so a standard-mode output and a TDM input disagree about the frame. The two microphones end up in slots 0 and 2, and slot 1 carries the speaker's echo reference.

## One frame of the face

Every 33 ms the main loop does the same five steps:

![The frame pipeline: Sensors produce a SensorState for the Brain, the Brain picks an expression for the FaceEngine, the FaceEngine draws shapes into the Canvas, the Canvas finds the changed 24-pixel tiles and VocatLcd sends only those over QSPI. The Listener task feeds voice, bangs and the wake word into the Sensors, and the conversation feeds set_face and play_act into the Brain](/blog/blog-shots/projects/cute-desktop-robot/frame.svg)

The **Brain** is a small state machine: awake, showing an act, reacting, dozing, sleeping, the info screen, and manual. Each state has its reasons to leave, such as a touch, a noise, the time of day or how long the robot has been alone. The emulator's state view draws exactly that machine, with a bar for every timer. Moods move slowly. A robot that is petted often drifts toward the happy faces, and one that is poked too much gets annoyed.

The **FaceEngine** never jumps between faces. The 56 expressions sit on a graph, and changing face means walking the shortest route over it, so happy becomes sad through a believable middle. An eye is a few parameters: size, corner radius, slope, lids, pupils and colour. The engine interpolates them between expressions.

The **Canvas** keeps the frame in PSRAM and remembers which 24×24 tiles changed. A blink touches a few tiles, so the QSPI bus sends a few kilobytes instead of 253.

## Every face and every animation

These are captured from the same engine with the emulator's `facetool`, which renders the round screen to GIF without opening a window. Each grid plays every face of a group at once: the transition into the face, then a moment of it. The same grids are in the [repository's README](https://github.com/velxio/cute-desktop-robot/tree/main/vocat-eyes).

### Expressions

**Calm and thinking** (16). Normal, curious, focused, skeptical, bored, confused, listening.

![Calm and thinking expressions of the robot, all moving at once: Normal, curious, focused, skeptical, bored, confused, listening](/blog/blog-shots/projects/cute-desktop-robot/gallery/faces-normal.gif)

**Happy** (15). From a small smile to starstruck, love and laughing.

![Happy expressions of the robot, all moving at once: From a small smile to starstruck, love and laughing](/blog/blog-shots/projects/cute-desktop-robot/gallery/faces-happy.gif)

**Sad** (8). Worried, pleading, crying, lonely, guilty.

![Sad expressions of the robot, all moving at once: Worried, pleading, crying, lonely, guilty](/blog/blog-shots/projects/cute-desktop-robot/gallery/faces-sad.gif)

**Angry** (6). Annoyed up to furious, plus disgust.

![Angry expressions of the robot, all moving at once: Annoyed up to furious, plus disgust](/blog/blog-shots/projects/cute-desktop-robot/gallery/faces-angry.gif)

**Surprised and alert** (7). Surprised, scared, dizzy, knocked out, hypnotised.

![Surprised and alert expressions of the robot, all moving at once: Surprised, scared, dizzy, knocked out, hypnotised](/blog/blog-shots/projects/cute-desktop-robot/gallery/faces-alert.gif)

**Sleepy** (4). Sleepy, yawning, asleep, tired.

![Sleepy expressions of the robot, all moving at once: Sleepy, yawning, asleep, tired](/blog/blog-shots/projects/cute-desktop-robot/gallery/faces-sleepy.gif)

### Animations

Acts are short pieces of choreography with props: rain clouds, a coffee cup, a pac-man, a radar. The brain plays them when it is idle, and a tap on the screen plays the next one.

**Body language** (9)

![Body language: 9 animations of the robot, all playing at once](/blog/blog-shots/projects/cute-desktop-robot/gallery/acts-body.gif)

**Screen effects** (5)

![Screen effects: 5 animations of the robot, all playing at once](/blog/blog-shots/projects/cute-desktop-robot/gallery/acts-screen.gif)

**With props** (18)

![With props: 18 animations of the robot, all playing at once](/blog/blog-shots/projects/cute-desktop-robot/gallery/acts-props.gif)

**Everyday things** (9)

![Everyday things: 9 animations of the robot, all playing at once](/blog/blog-shots/projects/cute-desktop-robot/gallery/acts-everyday.gif)

**Games and effects made for the round screen** (6)

![Games and effects made for the round screen: 6 animations of the robot, all playing at once](/blog/blog-shots/projects/cute-desktop-robot/gallery/acts-games.gif)

## Talking

Gemini Live takes a stream of audio and answers with a stream of audio, over one WebSocket. The robot sends 16 kHz PCM from one microphone in 100 ms chunks. Gemini answers with 24 kHz speech, which the robot resamples 3:2 and plays.

![The voice pipeline: the ES7210 microphones feed the Listener task at 16 kHz, the GeminiLive task sends 100 ms chunks to the Gemini Live API and receives 24 kHz audio, which is resampled for the Player and the speaker. Tool calls go to Talk, which changes the face. The Player mutes the Listener while it plays](/blog/blog-shots/projects/cute-desktop-robot/voice.svg)

It is **half duplex**. The speaker is centimetres from the microphones, so the robot mutes the microphone while it speaks and the model never hears its own voice. Gemini's voice activity detection decides when you have finished talking.

The model also gets four **tools**: `set_face`, `play_act`, `look` and `show_text`. Ask it about something sad and it calls `set_face("sad")`. Ask it to say yes and it nods with `play_act("yes")`. The first turn of every session is a text message with the local time, so it can answer "what time is it?".

Three problems took most of the time:

1. **TLS.** `setInsecure()` in the ArduinoWebsockets library only clears the CA pointer on the ESP32, and the handshake then fails. The firmware embeds Google's two root certificates, GTS Root R1 and R4, which are valid until 2036. It also waits for NTP, because a certificate check needs the real date.
2. **Internal RAM.** The "Hi ESP" wake word runs on ESP-SR, which keeps about 100 KB of internal RAM. mbedTLS insists on internal RAM for the handshake, and the first attempt failed with `SSL - Memory allocation failed`. Now the robot stops ESP-SR when a conversation starts, which frees 107 KB, and loads it again when the conversation ends. The reload takes about 1.2 seconds.
3. **The microphone that never arrived.** For a day the robot would greet you and then ignore everything you said. The eyes still followed my voice, which hid the bug: the stream to Gemini was never switched on. The console now prints Gemini's transcription of what it heard, `you: ...`, and that line would have found the bug in a minute.

## Settings on the glass

A robot on a shelf should not need a laptop. A long press shows the clock and the Wi-Fi state, and a tap there opens the settings. They cover the volume, brightness, Gemini's voice (eight to choose from), the wake word, the face's sounds, whether it does things on its own, and how long a silence ends a conversation. Tap the left half of a row to lower a value and the right half to raise it.

The Wi-Fi row opens a scan of the networks around and an on-screen keyboard with capitals, numbers and symbols. One trap is the ESP32's own: it refuses to scan while it is trying to connect. The scan therefore runs inside the network task, which pauses its reconnection, scans, and resumes. If the password is wrong, the clock screen says so.

## One codebase, three places to run it

![The shared C++ in src/ compiles three ways: arduino-cli makes the ESP32-S3 firmware, g++ with mocked Arduino headers makes the raylib desktop emulator, and em++ makes the same emulator for the browser](/blog/blog-shots/projects/cute-desktop-robot/targets.svg)

The robot's code never includes a display library or an I2S driver directly. Everything under the face goes through a thin layer (`src/hw`, `src/audio`). The emulator replaces that layer with mocks: `Arduino.h`, `Wire.h` and `SPI.h` stand-ins that write into an `EmuHw` struct. They hold 360×360 pixels of panel memory, the touch registers of the CST816S and the BQ27220's battery readings. The sketch, `vocat-eyes.ino`, is compiled as plain C++ by a one-line wrapper.

Bringing the desktop emulator to the browser took three small changes:

1. **Raylib for the web.** raylib 5.5 builds with Emscripten (`-DPLATFORM_WEB`) into a static library, and draws through WebGL.
2. **One frame per call.** The desktop `while` loop became a `frameOnce()` function. The browser calls it through `emscripten_set_main_loop`, and the desktop calls it in its loop.
3. **A fixed window.** On the web the window is a fixed 1380×900 canvas and the page scales it with CSS. Emscripten's GLFW maps mouse positions back to canvas pixels. A resizable window grew the canvas to the browser's size and broke that mapping.

The **3D model** is Espressif's own. ESP-College published the EchoEar/ESP-VoCat enclosure as STL files on [OSHWHub](https://oshwhub.com/esp-college/echoear) under GPL-3.0. A short Python script with `trimesh` reduces the triangles and exports a 760 KB GLB, and raylib loads that directly. The emulator renders the live screen into a texture and maps it onto a disc in the round window of the lid. A ray from the mouse to that disc turns a click into a touch at the right pixel.

## Build your own

You need an [ESP-VoCat v1.2](https://www.espressif.com/) and the Arduino core for ESP32 3.3. The [repository](https://github.com/velxio/cute-desktop-robot/tree/main/vocat-eyes) explains everything step by step:

1. Copy `secrets.example.h` to `secrets.h` and put in your Gemini API key. The Wi-Fi can also be set later on the robot.
2. Compile with the `esp_sr_16` partition scheme and the sketch's own `partitions.csv`, which gives the app 6 MB.
3. Flash, together with `srmodels.bin`, the wake word model.
4. Long-press the screen, tap, choose Wi-Fi, and say "Hi ESP".

If you only want to play, the emulator above is the whole robot, minus the network. If you design firmware for the ESP32-S3 or other boards, [Velxio](https://velxio.dev/?utm_source=blog&utm_campaign=cute-desktop-robot) simulates them in the browser before they touch hardware.
