---
author: Velxio
pubDatetime: 2026-11-03T23:00:00Z
title: "ESP32 Doom: a handheld first-person shooter you can play in the browser"
translationKey: esp32-doom-handheld-shooter
featured: true
draft: false
tags:
  - esp32
  - ili9341
  - tft
  - game
  - raycasting
  - retro-gaming
  - handheld
  - adafruit-gfx
ogImage: "/blog/blog-shots/projects/esp32-doom/card-wide.webp"
description: "A Doom-style shooter for an ESP32 and a 320x240 ILI9341 screen, wired like a game console with a D-pad and two buttons. This article explains how the game plays, how it draws a frame column by column over SPI, the frame rates we measured in Velxio, and how to run it in your browser without any hardware."
---

![The ESP32 Doom circuit in Velxio: an ESP32 DevKit wired to an ILI9341 screen showing the game, a D-pad of four black buttons and a blue B and a red A button](/blog/blog-shots/projects/esp32-doom/circuit.webp)

The ESP32 Doom example in our gallery has been rewritten. The old version worked, but the picture came out sideways on the screen and the controls were a row of plain buttons. The new one is laid out like a handheld console: a D-pad on the left, a red A button to shoot and a blue B button for doors and strafing. The game itself has grown too: two kinds of enemies, acid projectiles, doors, medkits, ammo crates, a status bar and waves that get harder every time you clear the map.

It runs on an ESP32 DevKit with a 2.4-inch ILI9341 TFT (320x240 pixels), and you can play it right now in Velxio. The simulator runs the ESP32 firmware in your browser, so you need no board, no screen and no soldering iron.

[Open ESP32 Doom in Velxio](https://velxio.dev/example/esp32-doom?utm_source=blog&utm_campaign=esp32-doom)

This is what a minute of play looks like. The clip was recorded from the simulated screen at real speed:

<video src="/blog/blog-shots/projects/esp32-doom/gameplay.mp4" poster="/blog/blog-shots/projects/esp32-doom/gameplay-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="Gameplay recorded from the simulated ILI9341: the LEVEL 1 banner, a robot walking up and falling to the blaster, slimes spitting green acid, the screen flashing red when the player is hit, an ammo crate pickup and the health counter dropping" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

## How to run it

1. Open the [example](https://velxio.dev/example/esp32-doom?utm_source=blog&utm_campaign=esp32-doom). The sketch, the libraries and the circuit load together.
2. Press **Run**. Velxio compiles the sketch for the ESP32 and starts it. The title screen appears, then a demo that plays itself.
3. Click any of the six buttons on the canvas to start a game. Hold a button down with the mouse to keep it pressed: hold A for auto-fire, hold UP to keep walking.
4. Open the **Serial** monitor to watch the game's log: a `STAT` line every 10 frames with the frame rate, and an `EVT` line for every kill, pickup, door, level and death.

Or try it right here:

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/esp32-doom"
          title="Live simulation: ESP32 Doom on an ILI9341 screen" loading="lazy" allowfullscreen></iframe>
</div>

## The controls

![The console layout: a D-pad on GPIO 32, 33, 25 and 15, B on GPIO 21 and A on GPIO 22, with what each button does](/blog/blog-shots/projects/esp32-doom/controls.svg)

Each button connects a GPIO pin straight to ground. The sketch turns on the ESP32's internal pull-up resistors with `pinMode(pin, INPUT_PULLUP)`, so a pin reads HIGH when the button is up and LOW when it is pressed. No external resistors are needed. On a real breadboard the circuit is the same: six tactile switches, each between its GPIO and GND.

The screen uses the ESP32's VSPI hardware bus: SCK on GPIO 18, MOSI on 23, MISO on 19, chip select on 5, data/command on 2 and reset on 4.

## How the game plays

You start in the middle of the map, facing north. The status bar under the view shows your health, your ammo, the kills you need to clear the wave, the level and the frame rate.

![The game map: a 20 x 20 grid with a red-brick room and a tech room at the top, an open hall in the middle and a bronze-walled area at the bottom behind two doors, with numbered enemy spawn points, medkits and ammo crates](/blog/blog-shots/projects/esp32-doom/map.svg)

**Your blaster.** A shoots along the crosshair. It fires about 3.5 shots per second and each shot costs one round. You start with 30. A shot hits the nearest enemy whose sprite covers the middle of the screen, as long as it is in front of the wall there. Only the central three fifths of a sprite count as a hit, so aim at the body, not at the edges.

**Robots** walk straight at you at 1.25 tiles per second (faster on every level). When one reaches you it claws for 5 health once per second. A robot takes 3 hits to destroy.

**Slimes** are slower and keep about 3 tiles away. When they have a clear line to you, they spit a ball of green acid that flies at 3 tiles per second and costs 7 health if it hits. A wall stops it. A slime takes 2 hits.

**Being noticed.** An enemy wakes up when it can see you within 8 tiles. From then on it keeps coming, even after you step out of sight. It walks in a straight line towards you, so a wall can hold it up for a while. For the first 3 seconds of each level no enemy attacks, which gives you time to look around.

**Doors and pickups.** The yellow and black striped walls are doors: stand in front of one and tap B. Walking over a medkit gives back 25 health (it stays on the floor if you are already at 100). An ammo crate adds 12 rounds.

**Waves.** Kill every enemy and the screen says LEVEL CLEAR. Two and a half seconds later the next wave starts on the same map, with two more enemies: 5 on level 1, then 7, 9 and finally 10. Robots get a little faster on every level, enemies gain one hit point every two levels, and slimes spit more often. Your health and ammo carry over, so the pickups matter more as the game goes on.

**Dying.** When your health reaches zero the screen turns red and shows YOU DIED. Press A to start again from level 1.

**The demo.** If nobody touches a button, the game plays itself: it wanders the map, opens doors, turns to face the nearest enemy it can see and shoots it. The demo player cannot die and never runs out of ammo. Any button takes over.

## How it draws a frame

The game is a raycaster, the technique behind Wolfenstein 3D (1992). The map is a flat grid. For every column of the screen the program sends a ray from the player into the grid and stops it at the first wall it meets. The distance to that wall sets how tall the wall slice is drawn: near walls are tall, far ones are short.

The trick on this hardware is how the pixels get to the screen. The ILI9341 has its own memory, and the ESP32 talks to it over SPI. Drawing the walls, then the floor, then the enemies on top would send many pixels two or three times, and you would see each layer appear. Instead, the sketch builds each column completely in a 200-pixel buffer in RAM and sends it once:

![The steps for one column: cast the ray, fill the ceiling and floor, draw the wall slice, add sprites, add the crosshair and weapon, apply tints and text, then send the column over SPI. 320 columns make 128,000 bytes per frame](/blog/blog-shots/projects/esp32-doom/frame-pipeline.svg)

The last step is two calls to the Adafruit ILI9341 library:

```cpp
tft.setAddrWindow(x, 0, 1, VIEW_H);  // a 1 x 200 window at column x
tft.writePixels(colbuf, VIEW_H);     // 200 pixels in one burst
```

Some details that make it look better than a plain raycaster:

- **Textures.** Walls use six 32x32 textures: slate blocks, red brick, wooden planks, a tech panel with a glowing green strip, bronze plates with bolts, and the striped steel door. Walls facing north and south are drawn a little darker than walls facing east and west, so corners read clearly.
- **Fog.** Everything gets darker with distance, down to 12% brightness about ten tiles away.
- **A real floor and ceiling.** Each row above and below the wall is projected back onto the map, so the checkerboard tiles move correctly as you walk and turn.
- **Sprites with depth.** The program remembers the wall distance of every column. Enemies and pickups are drawn far to near, and a column of a sprite is skipped when a wall is closer. A robot half behind a corner is drawn half.
- **Screen effects.** The view flashes red when you are hit and yellow when you pick something up. The blaster bobs while you walk and kicks back with a muzzle flash when it fires.

None of the graphics come from image files. The textures, the robot, the slime, the acid, the medkit, the ammo crate and the blaster are drawn by code into RAM when the ESP32 boots: about 42 KB of tables in total. The banners (LEVEL 1, NO AMMO, YOU DIED) use the 5x7 font that ships with Adafruit GFX, drawn into the same column buffer.

The status bar is the one part drawn the ordinary way, with Adafruit GFX text calls. It sits below the 200-pixel view and is redrawn only when one of its numbers changes.

## Frame rates

We measured the game on velxio.dev with a headless Chrome browser on our server, in several runs of one to three minutes.

| Measurement | Value |
|---|---|
| Frame rate shown on the status bar (simulated ESP32 time) | 14 to 19 FPS |
| Frames per second of real time | 12 to 19 FPS |
| Simulated time compared with real time | 84% to 93% |
| ESP32 instructions per second in the browser | about 44 million |
| Pixel data sent per frame | 128,000 bytes (131,520 with SPI commands) |
| Time on the SPI wire per frame at 40 MHz | at least 26 ms |
| Previous version of the example | about 13 FPS |

The number in the corner of the status bar comes from the ESP32's own `millis()`, so it measures simulated time: how fast the game would run if the simulated chip were a real one. When your computer cannot keep the simulation at full speed, simulated time runs a little slower than the clock on your wall, and the picture you see updates a little less often. The figures depend on your computer.

The SPI line puts a ceiling of about 38 FPS on the game: 131,520 bytes at 40 MHz take 26 ms. At 15 FPS a frame takes about 66 ms, so most of the time goes into computing the pixels, especially the floor and ceiling, which are calculated for every pixel. Better frame rates would come from that side, for example from drawing the floor in plain color bands.

## What the sketch prints

Every 10 frames the sketch prints a line like this on the serial monitor:

```text
STAT frame=480 t_ms=33546 devfps=18.4
```

and one line per game event:

```text
EVT level 1
EVT start
EVT kill 1/5
EVT door
EVT ammo
EVT died
```

They are handy if you change the game: you can see the frame rate move when you change the rendering, and check that a new rule fires when you expect it to.

## Ideas for changes

The whole game is one sketch of about 1,100 lines, and it is organized in blocks: the map, textures, sprites, weapon, game state, input, actors, rendering and status bar. Some changes are small:

- **Edit the map.** `MAP_SRC` is 20 strings of 20 digits. Change a `0` to `3` and a wooden wall appears there; a `9` makes a door.
- **Change the balance.** Enemy health is set in `addActor()`, robot speed and damage in `updateActors()`, the fire rate in `shoot()`.
- **Add an enemy.** Draw a sprite in `makeSprites()`, add a kind to the `K_` list and give it a behavior in `updateActors()`.
- **Add sound.** A passive buzzer on a free GPIO and a short `tone()` in `shoot()` makes the blaster audible.

Press Run after an edit and Velxio compiles the changed sketch, so you can change a number and see the result a few seconds later.

[Open ESP32 Doom in Velxio](https://velxio.dev/example/esp32-doom?utm_source=blog&utm_campaign=esp32-doom)
