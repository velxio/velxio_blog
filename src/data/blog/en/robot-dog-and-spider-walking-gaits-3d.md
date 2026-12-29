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
description: "A spider robot with eight servos and a robot dog with twelve, both on an ESP32. We explain how they keep their balance while they walk, what happened when we tried to make them fall, and how to repeat it in a 3D simulation."
---

<video src="/blog/blog-shots/projects/walking-robots-3d/compare.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/compare-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="510" aria-label="Two copies of the same white spider robot walk side by side. The left one goes on steadily; the right one, with one angle changed, falls behind, and the dot that marks its center of mass turns yellow at the edge of its feet" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

These two spiders run the same sketch, and only one number is different. The servo angle called `MID` is 114 in the one on the left and 130 in the one on the right. That's enough to ruin its walk: it rocks back at every step, drags its feet and gets left behind. After 17 seconds, the first one has walked 41 cm and the other one 27.

We made this clip after a small embarrassment. Our plan for this article was to take a robot dog, change one value in its walk and film it falling over. We tried with several values, and the dog refused to fall. The spider was the one that gave us the video. More on that below, because the reason is interesting.

Both robots are projects in Velxio, a web app that simulates electronics in the browser. Each one has an ESP32 and its servos in the circuit, and a **3D World** next to it where the robot moves according to the angles that the sketch writes:

| Robot | Servos | How the sketch thinks | Open it |
|---|---|---|---|
| Spider | 8, two in each leg | In servo angles, from a short list | [Open the spider robot](https://velxio.dev/example/esp32-quadruped-spider-3d?utm_source=blog&utm_campaign=walking-3d) |
| Dog | 12, three in each leg | In foot positions, with inverse kinematics | [Open the robot dog](https://velxio.dev/example/esp32-quadruped-dog-3d?utm_source=blog&utm_campaign=walking-3d) |

You can run both without an account. They come from an old wish of ours, a place in the browser where you can work on a robot's circuit and its body at the same time. Velxio already ran the boards, and the 3D Worlds add the body. It can be a robot that you design, like the spider, or one that already exists. The gallery also has several [robots you can buy](https://velxio.dev/robot-simulator?utm_source=blog&utm_campaign=walking-3d), so you can write the code before the box arrives.

## Table of contents

## Get them walking

1. Open one of the robots from the table and press **Run**, the green triangle on the toolbar at the top. The first compile for the ESP32 can take a minute or more.
2. In the panel at the top right of the World, turn on **Balance**. You'll see a dot for the center of mass and lines between the feet that are on the ground. Keep it on, since the rest of the article is about that dot.
3. Drag **Take apart** to open the robot and see which servo moves what.

## Three feet on the floor

Push a chair until it stands on three legs. It stays up as long as the weight is somewhere over those three. That's all there is to the way these robots walk, which is called a creeping gait and looks a lot like a cat stalking something.

If you lift a foot that is carrying the weight, the robot drops onto it. So the walk goes back and forth between two moves:

- **Shift:** the four feet stay on the ground and the body moves over three of them.
- **Step:** the free foot goes up, forward and down, while the body waits.

It's slow, but you could stop it at any moment and the robot would stay up. A dog that trots or runs can't do that.

## The spider and its five angles

<video src="/blog/blog-shots/projects/walking-robots-3d/spider-code.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/spider-code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="One simulation seen three ways. On the left, the spider's sketch in the editor, stopping at the three hip angles and at walk(), the six lines of one step. Top right, the spider robot crawls over a tiled floor, one leg in the air at a time. Under it, the circuit: an ESP32 and the eight servos, turning in step with the robot" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Each leg of the spider has two servos. One swings the leg over the ground and the other one lifts the foot. The nice thing about it is that the first servo only uses three positions, and the second one only two:

```cpp
const int DIAG = 90, MID = 114, SIDE = 135;
const int DOWN = 111, UP = 136;
```

And with those five numbers you can write the whole walk in six lines:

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

`FL`, `FR`, `RL` and `RR` are the front left, front right, rear left and rear right legs. `stepLeg()` lifts a foot, swings the leg and puts it down again. `push()` moves the four hips at once with all the feet on the ground, and that's when the spider really moves forward, about 4 cm per cycle.

Between cycles it looks ahead with an HC-SR04. If there's something at 20 cm or less, it turns left: the right legs walk forward and the left ones backward.

This is a good way to write your first gait, because you can read it and adjust it by hand. The price is that the feet move in arcs around the hips, so they always scrub the floor a little.

## The dog thinks about its feet

<video src="/blog/blog-shots/projects/walking-robots-3d/dog-code.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/dog-code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="One simulation seen three ways. On the left, the dog's sketch in the editor, stopping at the inverse kinematics of a leg and at SWAY, the lean of the body. Top right, the 3D World: a white and orange robot dog lifts one foot at a time and leans over the other three. Under it, the circuit: an ESP32 and the twelve servos of its legs" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

The dog has three servos per leg, twelve in total. Choosing twelve angles by hand for every moment of the walk would take forever. Its sketch does it the other way around: it decides where each foot has to be, and then works out the angles that put it there. That's called inverse kinematics, and it sounds worse than it is.

The thigh and the lower leg measure 50 mm each. Draw a line from the hip to the foot and you have a triangle with three known sides. The law of cosines gives you the angle of the knee, and then you turn the thigh until the leg points at the foot:

```cpp
float c = (px * px + h * h - THIGH_LEN * THIGH_LEN - SHANK_LEN * SHANK_LEN) / (2 * THIGH_LEN * SHANK_LEN);
c = constrain(c, -1.0f, 1.0f);
float knee = -acosf(c);
float thigh = atan2f(-px, h) - atan2f(SHANK_LEN * sinf(knee), THIGH_LEN + SHANK_LEN * cosf(knee));
```

`px` is how far the foot is ahead of the hip and `h` is how far below. Don't remove the `constrain()`. If you ask for a point that the leg can't reach, `acosf()` gets a number above 1 and returns something that isn't a number, and a servo doesn't know what to do with that.

Once that part works, the walk is written in millimeters:

| Constant | Value | Meaning |
|---|---|---|
| `ADVANCE` | 25 mm | How far the body goes in each lean |
| `SWAY` | 13 mm | How far it leans to the side first |
| `LIFT` | 15 mm | How high a foot goes |
| `HALF_MS` | 800 ms | One lean and the steps of the two legs on one side |

With these values the dog walks at about 3 cm per second. It goes around a square of 45 cm and turns on the spot at each corner. The turn is the same walk, with the feet placed on a circle around the body.

## The dog that wouldn't fall

Back to our failed experiment. `SWAY` is how far the dog leans to the side before it lifts a foot, and it's 13 mm. We expected it to fall with 3, so we tried 3, then 0, and then a negative number, which makes it lean to the wrong side. It kept walking.

What changed was the margin, the distance between the center of mass and the edge of the triangle. At its tightest, it went from 16 mm to 10, then to 8 and then to 5. The dog keeps its legs wide apart, and that was enough to save it in a simulation with perfect servos and a flat floor. On your table, with servos that give way a little, those millimeters are the ones you'll miss.

The spider has less to spare. You can repeat what we did in the first video: open it, change `MID` from 114 to 130, turn on **Balance** and press **Run**. With 130, the hips don't push the body far enough before the next foot goes up. The dot turns yellow when it reaches the edge of the triangle, the robot rocks back onto that foot, and the others slide over the floor about three times as much as in the good walk.

What we take from this is to keep an eye on the body. The program runs without errors in all of these cases, and the serial monitor looks fine.

## Say hello first

Then we wanted the spider to be a bit more polite, so we asked the Velxio assistant. It's an AI agent that reads the sketch of your open project, changes it and runs it:

```text
Make the spider say hello before it starts to walk: lift the front right leg,
wave it from side to side three times, put it down and then walk as before.
```

![Velxio after the request: the spider walking in the 3D World with its balance triangle drawn, the circuit with its servos, and the assistant with the two lines that the real board should print](/blog/blog-shots/projects/walking-robots-3d/assistant.webp)

It was done in a minute and a half. The spider lifts its front right leg, waves three times and starts to walk. We had also asked it to teach the dog to sit, which is much harder, and we stopped it after nine minutes while it was still working on the pose. If you have a big change in mind, ask for it in small steps.

It can also build the 3D World for a robot of your own, starting from your circuit, which is handy for a school or university project when there's only one real robot for the whole class.

You'll find it in the assistant's panel in the editor. Pick **Auto** in the message box and describe the move. **Auto** comes with the Maker plan and above. On a free account you can use **Ask** to have the code explained and **Plan** to get the steps. With the Pro plan, you can also [connect Claude or Codex](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects) to your project.

## If you build one

- Power the servos separately. Both circuits use two lithium-ion cells and a 5 V converter. For the twelve servos of the dog, get a converter that can give 5 A or more, and put 1000 µF across its output.
- Measure your own legs. `THIGH_LEN`, `SHANK_LEN`, `HIP_X` and `LEG_OUT` have to match your robot, or the feet will end up somewhere else.
- Hold the robot in the air the first time you switch it on. The servos on the left and right legs are mounted as mirror images, and if one sign in the `SIGN` table is wrong, you'll want to find out before it pushes against the table.
- Start slower than in the simulation. Real servos arrive late, heat up and give way under load.

If twelve servos sound like too many for a first robot, [Otto walks with four](/blog/posts/otto-biped-robot-3d/).

The dog is modeled on the Quadruped Robot 9G by lethic, published on Hackster.io under the Apache 2.0 license. We made the spider's body, both gaits and both sketches for these examples.
