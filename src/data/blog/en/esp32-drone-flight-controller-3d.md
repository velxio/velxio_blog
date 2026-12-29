---
author: Velxio
pubDatetime: 2027-01-01T12:00:00Z
title: "A drone you can crash as often as you like: its whole flight controller in one ESP32 sketch"
translationKey: esp32-drone-flight-controller-3d
featured: false
draft: false
tags:
  - robot
  - esp32
  - sensors
  - dfrobot
  - simulation
  - arduino
ogImage: "/blog/blog-shots/projects/esp32-drone-3d/hero.webp"
description: "A quadcopter whose whole flight controller fits in one ESP32 sketch, flying in a simulated room. We explain how it finds its balance, how the control loops work together and which gains to change when you want to see it struggle."
---

<video src="/blog/blog-shots/projects/esp32-drone-3d/code.mp4" poster="/blog/blog-shots/projects/esp32-drone-3d/code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="One simulation seen three ways. On the left, the sketch in the editor, stopping at its key lines: the gyro added up into angles, the mix that shares the thrust among four motors, and the two gains. Top right, the 3D World: a small quadcopter takes off from its pad and flies along the walls of a room. Under it, the circuit: an ESP32, four motors with their transistors, an MPU-6050 and three ultrasonic sensors" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Anyone who has tuned a small drone knows the routine. You change a number, charge the battery, take off, hit something and go look for another propeller. Then you do it again with a slightly smaller number.

This one you can crash all afternoon. It's a quadcopter with an ESP32 whose flight controller fits in a single sketch, and it flies in a simulated room, so a bad idea costs you a click.

The project runs in Velxio, a web app that simulates electronics in the browser. Below, in the video, is the circuit: the ESP32, four motors, a motion sensor and three ultrasonic sensors. Above is its **3D World**, a room of 4 x 3 m. The World looks at the power that each motor gets, works out how a 95 g drone would move and tells the sensors what they would measure. It doesn't help the drone in any way. If the sketch gets it wrong, it hits the wall.

That's what we had in mind when we added 3D to Velxio. We wanted to go one step past the circuit and reach the machine it controls, including the ones that are expensive to break. If you study control systems, a drone like this one lets you practice before you get near the lab.

[Open the drone](https://velxio.dev/example/esp32-quadcopter-room-3d?utm_source=blog&utm_campaign=drone-3d) and let it fly while you read. You don't need an account.

## Table of contents

## Take off

1. Open the project and press **Run**, the green triangle on the toolbar at the top. The first compile for the ESP32 can take a minute or more.
2. After about three seconds the propellers start. The drone climbs to 90 cm, flies two laps along the walls and lands on its pad. Then it does it all again.
3. In the panel at the top right of the World, press **Gust** to give it a shove and see how it recovers. **Sensors** draws the beams of the three ultrasonic sensors.
4. If it crashes, press **Reset drone**.

These are the parts:

| Part | ESP32 pins | Job |
|---|---|---|
| Four DC motors, each with a 2N7000 MOSFET and a 1N4007 diode | 16, 17, 18, 19 | Front left, front right, rear left, rear right |
| DFRobot MPU-6050 (SEN0142) | SDA 21, SCL 22 | Turn rates and acceleration |
| Three DFRobot URM09 (SEN0388) | 25, 26, 27 | Distance down, ahead and to the left |

## What the sketch does 230 times a second

A quadcopter falls out of the sky by itself. To stay up, it has to correct its position all the time, and this sketch does it about 230 times per second. Each time around, it works out how the drone is tilted, decides how it should be tilted, and sets the four motors.

### Finding out which way is up

There are two sensors for this, and neither is good enough alone. The gyroscope says how fast the drone is turning. If you add that up you get the angle, but the small errors add up as well, and after a while it's off. The accelerometer feels gravity, so it knows where down is, until the drone speeds up and it feels that too.

Together they work well. The sketch follows the gyroscope and lets the accelerometer correct it a tiny bit each time:

```cpp
roll += gx * dt; pitch += gy * dt; yaw += gz * dt;
float g = sqrtf(ax * ax + ay * ay + az * az);
if (g > 0.85f && g < 1.15f) {
  float k = mode == IDLE ? 0.05f : 0.001f;
  roll += k * (atan2f(ay, az) - roll);
  pitch += k * (atan2f(-ax, az) - pitch);
}
```

This is known as a complementary filter. The `if` leaves the accelerometer out when it reads much more or much less than 1 g, because then it's feeling something besides gravity.

The gyroscope also reads a little when nothing is moving. The sketch measures that before each takeoff, with the drone still on its pad, and subtracts it during the flight.

### Deciding how to lean

A drone moves sideways by leaning. So to stay at 75 cm from a wall, the sketch needs an angle, to get that angle it needs a turning speed, and so on. Each step is a simple controller that hands its result to the next one:

| Loop | Reads | Decides |
|---|---|---|
| Position | Distance to the walls | How far to lean, at most 4.5 degrees |
| Angle | The attitude | How fast to turn |
| Rate | The gyroscope | The difference between the motors |
| Height | The sensor that looks down | The thrust all four share |

This arrangement is called a cascade. If you have to tune one, start from the inside. Get the rate loop right first, then the angle, and leave the position for last.

### Sharing the work between four motors

A quadcopter doesn't have a rudder or flaps. All it can do is spin some propellers faster than others. If the left ones speed up, it rolls to the right. If the rear ones speed up, the nose goes down. To turn, it speeds up the two propellers that spin in one direction and slows down the other two. In the code, all of that becomes one sum per motor:

```cpp
float mix[4] = { thrust + r - p + y, thrust - r - p - y, thrust + r + p - y, thrust - r + p + y };
for (int i = 0; i < 4; i++) duty[i] = sqrtf(constrain(mix[i], 0.0f, 1.0f));
```

The square root looks odd at first. The thrust of a propeller grows with the square of its speed, and the root cancels that out. This way the gains work the same when the drone is hovering and when it's climbing.

<video src="/blog/blog-shots/projects/esp32-drone-3d/room.mp4" poster="/blog/blog-shots/projects/esp32-drone-3d/room-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="The follow camera behind the quadcopter: it flies past a table and along the wall of the room, levels out and turns right at the corner" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

## The function that would crash it

If you've used an ultrasonic sensor with Arduino, you've used `pulseIn()`. It waits for the echo, and that's a problem here. With a wall 2 m away, the wait is 12 ms, and during those 12 ms nobody is flying the drone.

So the echoes are timed with an interrupt. It writes down when the pulse starts and when it ends, and the control loop never has to stop:

```cpp
void IRAM_ATTR onEcho(void *arg) {
  int i = *(int *)arg;
  if (digitalRead(SONAR[i])) {
    echoRise[i] = micros();
  } else if (echoRise[i]) {
    echoMicros[i] = micros() - echoRise[i];
    echoReady[i] = true;
  }
}
```

The three sensors take turns, one every 15 ms, so they don't hear each other. This is worth remembering for any project that has to do something else while it measures.

## Now make it worse

The two most important gains are at the top of the sketch:

```cpp
const float K_ANGLE = 5.0, K_RATE = 0.0147;
```

Here are some changes to begin with. After each one, press **Run** and then **Gust**:

- Double `K_RATE`. Then try a quarter of the original value, and compare how long the drone takes to calm down.
- Set `KI_Z` to zero and lower `HOVER` from 0.506 to 0.45. Without that term, the height loop can't make up for a wrong `HOVER`.
- Change `WALL` from 0.75 to 0.5, and it will fly closer to the walls.

The serial monitor prints the height, the angles and two distances twice a second, so you can compare the numbers as well.

## Give it another mission

For the last test we left the code alone and asked the Velxio assistant, an AI agent that works on your open project:

```text
Change the mission: fly one lap at 90 cm, hover for five seconds
in front of the last wall, then fly the second lap at 60 cm and land.
```

![Velxio after the request: the quadcopter on its lower second lap in the 3D World, the serial monitor with heights near 0.60 m, and the assistant describing the new hovering state](/blog/blog-shots/projects/esp32-drone-3d/assistant.webp)

Its first attempt didn't even compile. It had called the new state `HOVER`, and the sketch already used that name for the power that keeps the drone in the air. It read the error, renamed the state and tried again. In the picture, the drone is on its second lap, at about 60 cm.

To give it your own mission, open the assistant's panel in the editor, pick **Auto** in the message box and describe the flight. **Auto** is part of the Maker plan and above. With a free account, **Ask** can explain any line of the flight controller, and **Plan** gives you the steps to change it yourself. On the Pro plan you can also [work from Claude or Codex](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects).

## Before you fly a real one

Please don't flash this sketch to a real drone and throw it in the air. It's meant for learning how a flight controller works, and a real one needs a few more things:

- **Bigger transistors.** The 2N7000 in the circuit is made for about 200 mA. Real motors of this size need MOSFETs for several amps that open fully at 3.3 V.
- **A way to stop it.** Add a switch or a radio link that cuts the motors, and make the sketch cut them too when the drone tips over.
- **Something soft under the motion sensor.** Propellers shake everything, and our simulation leaves that out. You'll probably have to lower the gains.
- **Care.** Test first without propellers, and then with the drone tied down and your eyes protected.

The first value to look for is `HOVER`, the share of the full thrust that holds the weight. It's 0.506 for ours. Yours will be different.

The assistant can build 3D Worlds too, so your next project doesn't have to be a drone. If you'd like to fly this kind of machine by hand, we have [an F450 with its own radio](https://velxio.dev/example/arduino-f450-drone-radio-3d?utm_source=blog&utm_campaign=drone-3d), with one board as the remote control and another one in the air. And if you prefer robots that stay on the ground, read about [the spider and the dog that wouldn't fall](/blog/posts/robot-dog-and-spider-walking-gaits-3d/), or [build a 3D World for your own circuit](/blog/posts/build-your-own-3d-world/).
