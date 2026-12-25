---
author: Velxio
pubDatetime: 2026-12-07T21:05:00Z
title: "Build your own 3D World for a circuit in Velxio"
translationKey: build-your-own-3d-world
featured: false
draft: false
tags:
  - robot
  - simulation
  - tutorial
  - sensors
  - arduino
  - esp32
ogImage: "/blog/blog-shots/features/3d-world/card-wide.webp"
description: "This article explains how to give a circuit in Velxio a 3D World: how the World is connected to the simulation, how to start one from your own circuit in one click, how to build the scene with the editor and connect the robot to your motors and sensors, how the scene is stored in world.html, and how to write a World of your own by hand or with an AI."
---

<video src="/blog/blog-shots/features/3d-world/editor.mp4" poster="/blog/blog-shots/features/3d-world/editor-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="The World's scene editor: Edit is pressed, a wall is added from the Add menu, dragged in front of the robot and turned to 90 degrees in its panel; then the robot's panel shows its chassis, its left and right motors and its distance sensor. After Run, the robot finds the new wall right in front of it, backs off and turns away" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

A circuit in Velxio can have a **3D World**: a scene beside the simulation where the firmware's motors move a robot, and the robot's sensors read the scene back. The [previous article](/blog/posts/line-follower-and-maze-robots-3d-world/) showed two robots that come with one. This one is about making your own: for a robot you designed, a track of your own, a maze, or something that is not a robot at all.

In the video above, a wall is added to an obstacle course, placed and turned with the mouse, and the robot that was already there avoids it on the next run. No code changed: the firmware reads its ultrasonic sensor, and the sensor now sees one more wall.

## Table of contents

## What a World is

A World is one file of your project, `world.html`. It sits next to the sketch, it is saved and shared with the project, and it is never compiled or sent to the board. It runs in a sandboxed frame beside the editor, and when you press **Run**, the editor area switches to it.

The World and the circuit are joined through the parts on the canvas:

- **What the World reads from the circuit:** the drive of each DC motor or gear motor, from -1 to 1, read through whatever drives it (an L293D, a transistor, a board's onboard driver); the angle of each servo; whether each LED is lit, and how brightly.
- **What the World writes into the circuit:** what each sensor would measure. A line tracker gets the reflectance of the floor under it, an ultrasonic sensor (URM09, URM37 or HC-SR04) the distance to the nearest obstacle in front of it, an MPU6050 the robot's acceleration and turn rate.

The firmware reads those sensors exactly as it would read real ones, with `digitalRead()`, `pulseIn()` or I2C, so the code you test in the World is the code you flash on the robot. The World also runs on the board's simulated clock: if your computer runs the simulation slower than real time, the robot slows down with it and still agrees with `millis()`.

There are two kinds of World:

- **A scene of the kit.** Robots, tracks, walls, boxes and ramps declared as data, with physics, sensors, a 3D and a 2D view, and an editor. Most of this article is about this kind.
- **A free page.** Any HTML page with its own three.js scene: a drone in a room, a walking robot, a 3D model of a device whose screen is the real one. The last part of the article covers it.

## Start from your own circuit

Every project with a board has a **3D** button in the canvas header, next to the board selector.

![The 3D World introduction over the editor: "Put your circuit in a 3D world", three steps, Create, Run and Make it yours, a row of example robots to start from, and the buttons Create a world for this circuit, Build with Velxio AI and Copy AI prompt](/blog/blog-shots/features/3d-world/intro.webp)

1. Open your project and press **3D**. A project without a World shows the introduction.
2. Press **Create a world for this circuit**. Velxio reads the canvas and writes a starting scene into a new `world.html`:
   - motors become a robot, with two wheels or, with three motors or more, four;
   - if the robot has line trackers, it starts on a loop of black tape;
   - if it has only a distance sensor, it gets boxes and a cylinder to avoid;
   - servos with no motors become a robot arm on a table;
   - a DFRobot Maqueen board gets its own robot on DFRobot's track map.
3. Press **Run**.

<video src="/blog/blog-shots/features/3d-world/maqueen-created.mp4" poster="/blog/blog-shots/features/3d-world/maqueen-created-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="A World made with one click from a circuit. Above, a DFRobot Maqueen Lite robot follows the line of DFRobot's track map in 3D. Below, the circuit it came from: a BBC micro:bit V2 on the Maqueen Lite board, and the serial monitor of its MicroPython program" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

The video above is the line follower example for the DFRobot Maqueen Lite, a project that had no World. One click on **Create a world for this circuit** and one on **Run**, and the robot is following the track. The program is unchanged.

The starter decides which motor is the left one and which the right one from their names (`left`, `right`, `izq`, `der`, or an L or R tag) or, failing that, from their order on the canvas. If the robot turns the wrong way, fix it in the editor, as the next section shows.

## Build the scene with the editor

Press **Edit**, the pencil in the World's toolbar.

| To | Do this |
|---|---|
| Add an object | **Add**, then pick it from the menu |
| Select an object | Click it: its panel opens on the right |
| Move it | Drag it on the mat |
| Turn it | Drag the white knob, or press **Q** and **E** |
| Nudge it | The arrow keys (with **Shift** for bigger steps) |
| Duplicate or delete it | **Ctrl+D**, **Delete**, or the buttons in its panel |
| Undo and redo | **Ctrl+Z** and **Ctrl+Y** |

The **Add** menu holds:

| Group | Objects |
|---|---|
| Robots | Robot 2WD, Robot 4WD, Robot tank (Devastator), Maqueen Lite, Maqueen Plus, Robot arm |
| Tracks of black tape | Loop, oval, figure 8, straight |
| Obstacles | Box, wall, cylinder |
| Terrain | Ramp, bridge, hill |
| The mat | Mat settings: its size, colour and grid |

Every object's panel lists its size and its place: X, Y and rotation, in centimetres and degrees, so you can type an exact value instead of dragging. Changes are saved into `world.html` as you make them, without reloading the World, and the simulation keeps running while you edit. Press **Edit** again to leave the editor.

![The scene editor with a wall selected: the Add menu's wall on the mat, and its panel with Length 60 cm, Width 2 cm, Height 10 cm, X, Y, Rotation and Colour, and the Duplicate and Delete buttons](/blog/blog-shots/features/3d-world/wall-panel.webp)

### Connect the robot to the circuit

A robot moves only with the motors you give it, and feeds only the sensors you give it. Select the robot and pick, from the parts on your canvas:

![The robot's panel in the editor: Chassis "2 wheels + caster"; Motors, Left motorL and Right motorR, with a Reverse box for each side; Sensors, Line, Distance set to the sonar, Sonar servo and IMU](/blog/blog-shots/features/3d-world/robot-panel.webp)

| Field | What to pick |
|---|---|
| **Chassis** | 2 wheels and a caster, 4 wheels, tracks like the DFRobot Devastator, or a Maqueen Lite or Plus |
| **Motors: Left and Right** | One or two motors for each side. A side follows the average drive of its motors |
| **Reverse** | Tick a side whose motor is wired or mounted the other way round |
| **Line** | Line trackers, from left to right across the front, up to five |
| **Distance** | An ultrasonic sensor on the front bumper |
| **Sonar servo** | A servo that turns the distance sensor: 0 degrees looks right, 90 ahead, 180 left |
| **IMU** | An MPU6050 on the chassis |

A robot arm takes four servos instead: base, shoulder, elbow and gripper. A part the panel names but your canvas does not have is marked "not in the circuit", and the scene keeps working without it.

The robots have the sizes and speeds of the kits they are modelled on:

| Chassis | Body | Full-drive speed | Climbs |
|---|---|---|---|
| Robot 2WD | 15 x 10.5 cm | 0.55 m/s | 1 cm |
| Robot 4WD | 20 x 11.5 cm | 0.61 m/s | 1.5 cm |
| Robot tank (Devastator) | 22.5 x 22 cm | 0.36 m/s | 3 cm |
| Maqueen Lite | 8.5 x 8.1 cm | 0.36 m/s | 0.6 cm |
| Maqueen Plus | 10.6 x 9.9 cm | 0.37 m/s | 0.7 cm |

Robots stop against boxes, walls, cylinders, the edge of the mat and each other, and drive over anything no taller than their climb height. On a ramp they ride up the slope and pitch with it.

### Look at it from anywhere

- **3D** and **2D**: the 2D view draws the scene from above and works without a graphics card.
- **Camera**: orbit (drag to turn), follow the robot, or look from above; **Fit the mat** frames the whole scene.
- **Reset** puts the robots back where they started.
- The full-screen button in the World's bar gives the World the whole window. Press Esc to come back.

## The scene in world.html

Behind the editor, the scene is a block of JSON in `world.html`. Open the **HTML** tab of the World to read it or change it by hand; the World reloads a moment after you stop typing.

```html
<!doctype html>
<html><body>
<script type="application/json" id="velxio-scene">
{ "version": 1, "view": "3d", "floor": { "w": 2.4, "h": 1.6, "grid": true },
  "objects": [
    { "id": "track1", "type": "track", "shape": "loop", "x": 0, "y": 0, "w": 2.1, "h": 0.9, "tape": 0.022 },
    { "id": "robot1", "type": "robot", "preset": "diff2", "x": -0.3, "y": -0.439, "rot": 0,
      "bind": { "left": ["motorL"], "right": ["motorR"], "line": ["lineL", "lineC", "lineR"] } },
    { "id": "box1", "type": "box", "x": 0.7, "y": 0.05, "w": 0.15, "d": 0.15, "h": 0.15, "color": "#c0392b" }
  ] }
</script>
<script>velxio.kit.start();</script>
</body></html>
```

- Units are metres and degrees. The mat is centred on the origin: x to the right, y away from you, rotation counter-clockwise.
- Every object has a unique `id`, a position `x` and `y`, and optionally `rot`, `color` and `label`.
- A robot's `bind` names the parts on your canvas by their ids: `left` and `right` take lists of motors, `line` takes the line trackers from left to right, and `sonar`, `sonarServo` and `imu` take one part each.
- The other types are `track` (`loop`, `oval`, `figure8` or `line`), `box`, `wall`, `cylinder`, `ramp` (`wedge`, `bridge` or `hill`) and `arm`.

A scene holds up to 200 objects. An id in `bind` that the circuit does not have is ignored, so deleting a part never breaks the World. The maze of the previous article is built this way: 16 walls, a pad of tape for the goal and a two-wheel robot.

## Write a free World

When the kit cannot draw what you need, `world.html` can be any web page. Velxio puts a small object, `window.velxio`, in front of your scripts; it is the page's only link to the circuit.

<video src="/blog/blog-shots/features/3d-world/free-worlds.mp4" poster="/blog/blog-shots/features/3d-world/free-worlds-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Four free Worlds from the gallery, sped up: a biped robot with fourteen servos walking, a quadcopter flying a room, a desk robot with an OLED face and servo ears, and a music player whose 3D model shows the real ILI9341 screen" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

These four are free Worlds from the gallery: a [biped with fourteen servos](https://velxio.dev/example/esp32-biped-humanoid-3d?utm_source=blog&utm_campaign=3d-world) whose walk is worked out from its joint angles, a [quadcopter](https://velxio.dev/example/esp32-quadcopter-room-3d?utm_source=blog&utm_campaign=3d-world) whose flight controller reads an MPU-6050 and three distance sensors, a [desk robot](https://velxio.dev/example/esp32-desk-robot-3d?utm_source=blog&utm_campaign=3d-world) that feels its room through a motion sensor, a light sensor and a DHT22, and a [music player](https://velxio.dev/example/esp32-music-player-3d?utm_source=blog&utm_campaign=3d-world) whose 3D model shows the ILI9341 screen the firmware draws.

A free World talks to the circuit like this:

```js
const info = await velxio.ready();   // the boards, the parts and what each one reads or writes

velxio.onFrame((f) => {              // about 125 times per simulated second
  // f.t, f.dt  simulated time and the step since the last frame
  // f.running  true while the firmware runs
  // f.parts    { motorL: { drive, rpm }, servo1: { angle }, led1: { on, brightness } }
});

velxio.set('urm09', { distance: 42 });   // write a sensor
velxio.press('btnA');                    // press a pushbutton on the canvas
velxio.on('reset', () => { /* the firmware restarted: put the world back */ });
```

Three rules make a World behave:

1. **Move things on simulated time.** Add up `f.dt` and step the physics with a fixed step; draw with `requestAnimationFrame`, but never move anything by the wall clock.
2. **Move only while `f.running` is true**, and put everything back at its start on `reset`.
3. **Write a sensor only when its value changes,** and measure it from the scene: sample the floor under a line sensor, cast a ray for a distance sensor.

The page runs in a sandbox with no access to Velxio's API, your account or your cookies. Scripts load from jsDelivr, cdnjs, unpkg and esm.sh, which is where three.js comes from.

## Let an AI write it

You do not have to write `world.html` yourself. The World's bar has two ways to have it written:

- **Velxio AI** opens the assistant with a request already written from your circuit. In Auto, on the Maker plan and above, it writes or changes the World and reads the running scene to check the result. On the free plan, it offers the one-click starter from the previous section.
- **Copy AI prompt** copies a complete brief for ChatGPT, Claude, Gemini or any other chat: your boards, parts, wiring and firmware, what a World can read and write, the `velxio` API and the rules above. Paste it, describe what you want at the end in any language ("a robot arm that picks the red cube and drops it in the box"), then paste the answer into the **HTML** tab and press **Run**.

## What to keep in mind

- **The boards that drive a World** are the ones Velxio emulates in your browser: the Arduino AVR boards, the Raspberry Pi Pico, the ESP32 family and the STM32 boards. On a Raspberry Pi running Linux, or an ESP32 on the server-side emulator, nothing in the World moves.
- **3D needs WebGL.** Without it, the World falls back to the 2D view.
- **The physics is simple on purpose:** wheels do not slip, sensors have no noise, collisions push a robot out without a bounce, and the arm moves its joints but cannot carry things.
- **Sound, touch, knobs and switches** are not part of a World yet.

The gallery's **3D World** filter lists every example that ships one. Open any of them and press **3D** to see its scene, then **Edit** it, or open the **HTML** tab and read how it is made. The [World documentation](https://velxio.dev/docs/worlds/overview/) has the full scene format and the API.
