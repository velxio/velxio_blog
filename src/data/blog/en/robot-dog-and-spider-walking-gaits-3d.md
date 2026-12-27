---
author: Velxio
pubDatetime: 2026-12-31T12:00:00Z
title: "One wrong number and this spider robot loses its footing: how four-legged robots walk"
translationKey: robot-dog-and-spider-walking-gaits-3d
featured: false
draft: false
tags:
  - robot
  - esp32
  - servo
  - simulation
  - arduino
ogImage: "/blog/blog-shots/projects/walking-robots-3d/hero.webp"
description: "Two four-legged robots walk on an ESP32: a spider with eight servos and a dog with twelve. This article explains the rule they share, the simple table of angles that moves the spider and the inverse kinematics that moves the dog. Both run in a 3D World that shows their balance."
---

<video src="/blog/blog-shots/projects/walking-robots-3d/compare.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/compare-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="510" aria-label="Two copies of the same white spider robot walk side by side. The left one goes on steadily; the right one, with one angle changed, falls behind, and the dot that marks its centre of mass turns yellow at the edge of its feet" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Both spiders in this video run the same sketch, except for one number: the angle `MID`, which is 114 on the left and 130 on the right. The one on the right rocks, drags its feet and falls behind. After 17 simulated seconds it has covered 27 cm, and the other one 41.

The reason is the one that keeps a table up: it stands on any three legs, as long as its weight is over those three. This article shows how to walk with that rule, with two robots that run in Velxio, each on a simulated ESP32 with a **3D World** beside the circuit:

| Robot | Servos | How the sketch thinks | Open it |
|---|---|---|---|
| Spider | 8, two in each leg | In servo angles, from a short list | [Open the spider robot](https://velxio.dev/example/esp32-quadruped-spider-3d?utm_source=blog&utm_campaign=walking-3d) |
| Dog | 12, three in each leg | In foot positions, with inverse kinematics | [Open the robot dog](https://velxio.dev/example/esp32-quadruped-dog-3d?utm_source=blog&utm_campaign=walking-3d) |

Both links open the circuit, the sketch and the World together, and you can run them without an account.

## Table of contents

## Run them

1. Open one of the two robots from the table.
2. On the toolbar at the top, press **Run**, the green triangle. The first compile for the ESP32 can take a minute or more.
3. In the World's panel, at the top right, turn **Balance** on. It draws the centre of mass and the area between the feet that are on the ground.
4. Drag **Take apart** to open the robot and see which servo moves what. If it ever falls, **Stand up** puts it back at the start.

## The rule they share

Both robots use a creeping gait, the slow walk of a cat. Three feet are always on the ground, and the centre of mass stays inside the triangle they form.

If you lift a foot while the weight is over it, the robot falls onto that foot. So a creep always has two parts that take turns:

- **Shift:** all four feet stay down, and the body moves.
- **Step:** one foot goes up, forward and down, and the body waits.

This gait is slow, and at every moment you could freeze the robot and it would stay up. Running gaits give that up in return for speed.

## The spider: a list of angles

<video src="/blog/blog-shots/projects/walking-robots-3d/spider.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/spider-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="The spider robot crawls over a tiled floor, one leg in the air at a time, and turns left when its ultrasonic sensor sees an orange box" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Each leg of the spider has two servos. The hip swings the leg over the ground, and the servo at the knee lifts the foot. The hip only ever stands in three places, 90, 114 and 135 degrees, and the foot is either down or up:

```cpp
const int DIAG = 90, MID = 114, SIDE = 135;
const int DOWN = 111, UP = 136;
```

With those five numbers, one cycle of the walk fits in six lines:

```cpp
void walk() {
  stepLeg(RL, SIDE);
  stepLeg(FL, DIAG);
  push(MID, SIDE, MID, DIAG);
  stepLeg(RR, SIDE);
  stepLeg(FR, DIAG);
  push(SIDE, MID, DIAG, MID);
}
```

`FL`, `FR`, `RL` and `RR` are the front left, front right, rear left and rear right legs. `stepLeg()` lifts one foot, swings its leg and puts it down. `push()` moves the four hips together with every foot on the ground, and that is what carries the body forward: about 4 cm in each cycle.

Between two cycles the spider looks ahead with an HC-SR04. At 20 cm or less it turns left by a quarter turn, with the right legs walking forward and the left legs backward.

This way of writing a gait is easy to read and to tune by hand. Its limit is that the feet move on arcs around the hips, so they scrub a little on the floor.

## The dog: a place for each foot

<video src="/blog/blog-shots/projects/walking-robots-3d/dog-stack.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/dog-stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="One simulation seen twice. Above, the 3D World: a white and orange robot dog lifts one foot at a time and leans its body over the other three. Below, the circuit: an ESP32 and the twelve servos of its legs, turning in step with the robot" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

The dog has three servos in each leg: hip, thigh and knee. Picking twelve angles by hand for every moment of a walk is slow work. Its sketch decides something simpler, where each foot should be, and works out the angles from that. This is inverse kinematics.

The thigh and the lower leg are both 50 mm long. With the line from the hip to the foot, they make a triangle, and once you know its three sides, you know its angles. The law of cosines gives the knee, and the thigh then points the leg at the foot:

```cpp
float c = (px * px + h * h - THIGH_LEN * THIGH_LEN - SHANK_LEN * SHANK_LEN) / (2 * THIGH_LEN * SHANK_LEN);
c = constrain(c, -1.0f, 1.0f);
float knee = -acosf(c);
float thigh = atan2f(-px, h) - atan2f(SHANK_LEN * sinf(knee), THIGH_LEN + SHANK_LEN * cosf(knee));
```

`px` is how far the foot is ahead of the hip, and `h` how far below it. The `constrain()` matters: a foot that is asked to go further than the leg can reach would give `acosf()` a number above 1, and its answer would not be a number.

Now the walk can be written in millimetres:

| Constant | Value | Meaning |
|---|---|---|
| `ADVANCE` | 25 mm | How far the body goes in each lean |
| `SWAY` | 13 mm | How far it leans to the side first |
| `LIFT` | 15 mm | How high a foot goes |
| `HALF_MS` | 800 ms | One lean and the steps of the two legs on one side |

That makes about 3 cm per second. The dog walks a square with sides of 45 cm and turns on the spot at each corner. A turn is the same walk with the feet placed on a circle around the body.

## Take its balance away

This is how to repeat the experiment from the start of the article. Open the spider, change `MID` from 114 to 130 in the sketch, turn **Balance** on and press **Run**.

`MID` decides how far the hips push the body before the next foot lifts. At 130 they push too little, and the weight is still over the foot that is about to go up. The dot of the centre of mass turns yellow: it has reached the edge of the triangle. The robot rocks back onto that foot, and the others scrub over the floor, about three times as far as in the good walk.

On the dog, the number to watch is `SWAY`. Lower it from 13 to 3 and the dog still walks, but the centre of mass passes much closer to the edge. In the World that is enough. On a real robot, with soft servos and an uneven floor, that lost margin is what makes it fall.

In both cases the program runs perfectly, and nothing on the serial monitor looks wrong. You need to see the body to find the mistake.

## From the World to your desk

- **Feed the servos separately.** In both circuits, a pack of two lithium-ion cells goes through a 5 V converter to the servos. For the twelve servos of the dog, choose a converter good for 5 A or more, with 1000 µF across its output.
- **Measure your own legs.** `THIGH_LEN`, `SHANK_LEN`, `HIP_X` and `LEG_OUT` have to match the robot you built, or the feet will not go where the sketch thinks.
- **Mind the mirrored servos.** The servos on the left and right legs of the dog are mounted as mirror images. The `SIGN` table in the sketch turns each one the right way.
- **Start with the robot held in the air.** A wrong sign shows there, before the robot pushes against the table.

The World works out the balance from the angles of the servos. A real servo is late, gets hot and gives way under load, so begin with a slower walk and speed it up from there.

## Ask the Velxio assistant for your own version

Gaits are a good job for an assistant, because you can describe the movement and look at the result. The one in Velxio reads the sketch, changes it and runs it.

1. Open the spider and press **Run** once, so you have a version that works.
2. Open the assistant's panel in the editor and pick **Auto** in the message box.
3. Write what you want, as you would tell a friend. For example:

```text
Make the spider say hello before it starts to walk: lift the front right leg,
wave it from side to side three times, put it down and then walk as before.
```

It works on the sketch and starts the simulation again. If the robot loses its balance, tell the assistant what you see.

![Velxio after the request: the spider walking in the 3D World with its balance triangle drawn, the circuit with its servos, and the assistant with the two lines that the real board should print](/blog/blog-shots/projects/walking-robots-3d/assistant.webp)

The picture shows the answer to this request, once the spider has waved and walked away. The assistant wrote the greeting, ran it and checked that the robot started to walk after it.

Auto comes with the Maker plan and above. On the free plan, **Ask** explains the circuit and the code, and **Plan** tells you the steps to make the change yourself. If you already work with Claude or Codex, the Pro plan lets you [connect it to Velxio](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects) and ask it there.

## Try it next

- Raise `LIFT` on the dog to 25 and see whether the walk is still steady.
- Give the spider a turn to the right, by swapping the legs in `turnLeft()`.
- If you want to begin with fewer servos, [Otto walks with four](/blog/posts/otto-biped-robot-3d/).

The dog is modelled on the Quadruped Robot 9G by lethic, published on Hackster.io under the Apache 2.0 licence. The spider's body, both gaits and both sketches were made for these examples.
