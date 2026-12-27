---
author: Velxio
pubDatetime: 2027-01-01T12:00:00Z
title: "想摔多少次就摔多少次：整台飞行控制器装进一个 ESP32 草图"
translationKey: esp32-drone-flight-controller-3d
featured: false
draft: false
tags:
  - 机器人
  - esp32
  - 传感器
  - dfrobot
  - 仿真
  - arduino
ogImage: "/blog/blog-shots/projects/esp32-drone-3d/hero.webp"
description: "一架四轴飞行器，整台飞行控制器装在一个 ESP32 草图里，在模拟房间里飞行。我们讲解它如何找到平衡、各个控制回路如何协同工作，以及想让它出问题时该改哪些增益。"
---

<video src="/blog/blog-shots/projects/esp32-drone-3d/stack.mp4" poster="/blog/blog-shots/projects/esp32-drone-3d/stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="同一个仿真看两遍。上方是 3D World：一架小型四轴飞行器从停机坪起飞，沿着木地板房间的墙壁飞行。下方是电路：一块 ESP32、四个带晶体管和二极管的电机、一个 MPU-6050 和三个超声波传感器，串口监视器打印高度、横滚角和俯仰角" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

调过小型无人机的人都知道这套流程。你改一个数字，充好电，起飞，撞上什么东西，然后去找另一副螺旋桨。接着再改一个稍微小一点的数字，重来一遍。

这一架你可以摔一整个下午。它是一架用 ESP32 的四轴飞行器，整台飞行控制器装在一个草图里，而且它在模拟房间里飞行，所以一个糟糕的想法只花你一次点击。

这个项目运行在 Velxio 里，这是一个在浏览器中模拟电子电路的网页应用。下面视频里是电路：ESP32、四个电机、一个运动传感器和三个超声波传感器。上面是它的 **3D World**，一个 4 x 3 m 的房间。World 会看每个电机得到的功率，算出 95 g 的无人机将如何运动，并告诉传感器它们会测到什么。它不会以任何方式帮助无人机。如果草图算错了，它就会撞墙。

这就是我们给 Velxio 加上 3D 时的想法。我们想比电路再往前走一步，触及它所控制的机器，包括那些摔坏了很贵的机器。如果你在学控制系统，这样一架无人机能让你在靠近实验室之前先练练手。

[打开这架无人机](https://velxio.dev/example/esp32-quadcopter-room-3d?utm_source=blog&utm_campaign=drone-3d)，让它在你阅读时飞起来。不需要账号。

## 目录

## 起飞

1. 打开项目，按 **Run**，也就是顶部工具栏上的绿色三角形。ESP32 的首次编译可能需要一分钟甚至更久。
2. 大约三秒后螺旋桨开始转动。无人机爬升到 90 cm，沿墙飞两圈，然后落回停机坪。接着它再来一遍。
3. 在 World 右上角的面板里，按 **Gust** 推它一下，看看它如何恢复。**Sensors** 会画出三个超声波传感器的波束。
4. 如果它摔了，按 **Reset drone**。

这些是各个部件：

| 部件 | ESP32 引脚 | 作用 |
|---|---|---|
| 四个直流电机，每个配一个 2N7000 MOSFET 和一个 1N4007 二极管 | 16, 17, 18, 19 | 左前、右前、左后、右后 |
| DFRobot MPU-6050 (SEN0142) | SDA 21, SCL 22 | 转动速率和加速度 |
| 三个 DFRobot URM09 (SEN0388) | 25, 26, 27 | 向下、向前和向左的距离 |

## 草图每秒做 230 次的事

四轴飞行器会自己从天上掉下来。为了保持在空中，它必须时刻修正自己的位置，而这个草图每秒做大约 230 次。每一轮，它算出无人机倾斜了多少，决定它应该倾斜多少，然后设定四个电机。

### 找出哪边是上

有两个传感器负责这件事，而单独用哪一个都不够好。陀螺仪告诉你无人机转得多快。把它累加起来就得到角度，但小误差也会累加，过一会儿就偏了。加速度计能感受到重力，所以它知道哪边是下，直到无人机加速，它也感受到那个加速度。

两者合起来就好用了。草图跟随陀螺仪，并让加速度计每次修正一点点：

```cpp
roll += gx * dt; pitch += gy * dt; yaw += gz * dt;
float g = sqrtf(ax * ax + ay * ay + az * az);
if (g > 0.85f && g < 1.15f) {
  float k = mode == IDLE ? 0.05f : 0.001f;
  roll += k * (atan2f(ay, az) - roll);
  pitch += k * (atan2f(-ax, az) - pitch);
}
```

这叫做互补滤波器。那个 `if` 在加速度计读数远大于或远小于 1 g 时把它排除在外，因为那时它感受到的不只是重力。

陀螺仪在什么都没动的时候也会读出一点数值。草图在每次起飞前、无人机还停在停机坪上时测出这个值，并在飞行中把它减掉。

### 决定怎么倾斜

无人机靠倾斜来横向移动。所以要保持在离墙 75 cm 处，草图需要一个角度；要得到那个角度，它需要一个转动速度，依此类推。每一步都是一个简单的控制器，把结果交给下一步：

| 回路 | 读取 | 决定 |
|---|---|---|
| 位置 | 到墙的距离 | 倾斜多少，最多 4.5 度 |
| 角度 | 姿态 | 转多快 |
| 速率 | 陀螺仪 | 电机之间的差值 |
| 高度 | 朝下的传感器 | 四个电机共用的推力 |

这种安排叫做级联。如果你要调其中一个，从最里面开始。先把速率回路调好，然后是角度，位置留到最后。

### 在四个电机之间分配工作

四轴飞行器没有方向舵或襟翼。它能做的只是让某些螺旋桨转得比其他的快。如果左边的加速，它就向右横滚。如果后面的加速，机头就向下。要转向，它就让朝一个方向转的两个螺旋桨加速，让另外两个减速。在代码里，这些全都变成每个电机的一个求和：

```cpp
float mix[4] = { thrust + r - p + y, thrust - r - p - y, thrust + r + p - y, thrust - r + p + y };
for (int i = 0; i < 4; i++) duty[i] = sqrtf(constrain(mix[i], 0.0f, 1.0f));
```

平方根乍看有点奇怪。螺旋桨的推力随速度的平方增长，而开方正好抵消了这一点。这样无论无人机在悬停还是在爬升，增益的作用都一样。

<video src="/blog/blog-shots/projects/esp32-drone-3d/room.mp4" poster="/blog/blog-shots/projects/esp32-drone-3d/room-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="四轴飞行器后方的跟随镜头：它飞过一张桌子，沿着房间的墙壁飞行，恢复水平并在拐角处右转" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

## 会让它摔下来的那个函数

如果你用 Arduino 用过超声波传感器，你就用过 `pulseIn()`。它会等待回波，而这里就有问题。墙在 2 m 外时，等待是 12 ms，而在这 12 ms 里没人驾驶无人机。

所以回波用中断来计时。它记下脉冲开始和结束的时刻，控制回路从不需要停下来：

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

三个传感器轮流工作，每 15 ms 一个，这样它们不会互相听到。这一点对任何在测量时还得做别的事的项目都值得记住。

## 现在把它弄得更糟

两个最重要的增益在草图顶部：

```cpp
const float K_ANGLE = 5.0, K_RATE = 0.0147;
```

这里有几个可以先试的改动。每改一个，按 **Run**，然后按 **Gust**：

- 把 `K_RATE` 加倍。然后试试原值的四分之一，比较无人机平静下来需要多久。
- 把 `KI_Z` 设为零，并把 `HOVER` 从 0.506 降到 0.45。没有那一项，高度回路就无法弥补错误的 `HOVER`。
- 把 `WALL` 从 0.75 改成 0.5，它就会飞得离墙更近。

串口监视器每秒打印两次高度、角度和两个距离，所以你也可以比较这些数字。

## 给它另一个任务

最后一个测试里，我们没动代码，而是让 Velxio 助手来做，它是一个在你打开的项目上工作的 AI 代理：

```text
Change the mission: fly one lap at 90 cm, hover for five seconds
in front of the last wall, then fly the second lap at 60 cm and land.
```

![请求之后的 Velxio：四轴飞行器在 3D World 中处于较低的第二圈，串口监视器显示接近 0.60 m 的高度，助手在描述新的悬停状态](/blog/blog-shots/projects/esp32-drone-3d/assistant.webp)

它的第一次尝试甚至没编译通过。它把新状态叫做 `HOVER`，而草图已经用这个名字表示让无人机留在空中的功率。它读了错误信息，给状态改了名，又试了一次。图里，无人机正在飞第二圈，高度大约 60 cm。

要给它你自己的任务，打开编辑器里的助手面板，在消息框里选 **Auto**，然后描述飞行过程。**Auto** 属于 Maker 及以上套餐。用免费账号，**Ask** 可以解释飞行控制器的任何一行，**Plan** 会给你自己修改的步骤。在 Pro 套餐上，你还可以[从 Claude 或 Codex 工作](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects)。

## 在飞真机之前

请不要把这个草图刷进真无人机然后把它扔到空中。它是用来学习飞行控制器如何工作的，而真机还需要几样东西：

- **更大的晶体管。** 电路里的 2N7000 是为大约 200 mA 设计的。这种尺寸的真实电机需要能在 3.3 V 下完全导通的、可承受数安培的 MOSFET。
- **一个能停下来的办法。** 加一个开关或无线电链路来切断电机，并且让草图在无人机翻倒时也切断电机。
- **运动传感器下面垫点软的东西。** 螺旋桨会让一切震动，而我们的仿真忽略了这一点。你大概得把增益调低。
- **小心。** 先不装螺旋桨测试，然后固定住无人机并保护好眼睛再测。

第一个要找的值是 `HOVER`，即托住重量所需的全推力比例。我们的是 0.506。你的会不一样。

助手也能构建 3D 世界，所以你的下一个项目不必是无人机。如果你想手动飞这类机器，我们有[一架自带无线电的 F450](https://velxio.dev/example/arduino-f450-drone-radio-3d?utm_source=blog&utm_campaign=drone-3d)，一块板子当遥控器，另一块在空中。如果你更喜欢待在地面上的机器人，可以读读[那只不会摔倒的蜘蛛和狗](/blog/posts/robot-dog-and-spider-walking-gaits-3d/)，或者[为你自己的电路构建一个 3D 世界](/blog/posts/build-your-own-3d-world/)。
