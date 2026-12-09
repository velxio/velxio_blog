---
author: Velxio
pubDatetime: 2026-12-07T21:00:00Z
title: "循迹机器人与迷宫求解机器人，在 3D 世界中运行它们的真实固件"
translationKey: line-follower-and-maze-robots-3d-world
featured: true
draft: false
tags:
  - 机器人
  - esp32-s3
  - dfrobot
  - 传感器
  - 仿真
  - arduino
ogImage: "/blog/blog-shots/projects/robots-3d-world/card-wide.webp"
description: "本文介绍两台基于 DFRobot Romeo ESP32-S3 的机器人，它们在 Velxio 的 3D 世界中运行：一台是遇到障碍物会停下的四轮循迹机器人，另一台是依靠左手定则找到迷宫中心的兩轮机器人。电路与 3D 场景如何连接，每台机器人如何感知与决策，背后的代码，以及如何在浏览器中运行这两台机器人。"
---

<video src="/blog/blog-shots/projects/robots-3d-world/line-stack.mp4" poster="/blog/blog-shots/projects/robots-3d-world/line-stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="同一个仿真，两种视角。上方是 3D 世界：一台四轮机器人沿着黑色胶带环路行驶，远端直道上出现一个橙色盒子，机器人停在它前面，盒子移开后继续前进。下方是同一时刻的电路：Romeo ESP32-S3 板及其四个减速电机，机器人等待时它们的转速读数降为零，还有串口监视器，固件在其中打印循迹传感器读数和降到 9 cm 的距离" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

上面的视频是同一个仿真，从两个侧面来看。底部是 Velxio 编辑器中的电路：一块 DFRobot Romeo ESP32-S3 板、四个减速电机、三个循迹传感器和一个超声波传感器，旁边是串口监视器。顶部是该电路的 **3D 世界**：它构成的机器人，位于铺有胶带环路的垫子上。按下 **Run**，模拟的 ESP32-S3 上的固件驱动画布上的电机，电机驱动世界中的车轮，世界则告诉画布上的传感器它们看到了什么。当机器人前方出现一个盒子时，超声波传感器读到它，固件停止电机，串口监视器显示距离降到 9 cm。

固件是面向真实板子的普通 Arduino 草图。其中没有任何部分知道机器人是模拟的。本文介绍两台以这种方式工作的机器人，它们都在 Velxio 的示例库中：

| 机器人 | 功能 | 部件 | 打开 |
|---|---|---|---|
| Romeo ESP32-S3 循迹机器人 | 沿胶带环路行驶，遇到障碍物停下 | 4 个减速电机、3 个 Gravity 循迹传感器、一个 URM09 超声波传感器 | [velxio.dev/example/dfrobot-romeo-esp32s3-line-robot-3d](https://velxio.dev/example/dfrobot-romeo-esp32s3-line-robot-3d?utm_source=blog&utm_campaign=robots-3d-world) |
| Romeo ESP32-S3 迷宫求解机器人 | 依靠左手定则找到 5 x 5 迷宫的中心 | 2 个直流电机、一个装在舵机上的 URM09、一个循迹传感器、一个 LED | [velxio.dev/example/dfrobot-romeo-esp32s3-maze-3d](https://velxio.dev/example/dfrobot-romeo-esp32s3-maze-3d?utm_source=blog&utm_campaign=robots-3d-world) |

## 目录

## 如何运行它们

1. 从表格中打开两个示例之一。草图、电路和世界会一起加载。
2. 按下 **Run**。Velxio 为 ESP32-S3 编译草图并启动它。草图的首次编译可能需要长达一分钟；之后会从构建缓存中获取。
3. 编辑器区域切换到世界，电路仍在旁边。观察画布上的电机转动，同时机器人行驶。
4. 打开 **Serial** 监视器，读取固件打印的内容：循迹机器人输出循迹传感器读数和距离，迷宫求解机器人每个格子输出一行。
5. 使用世界自带的控件：**Camera** 用于环绕、跟随机器人或从上方俯视，全屏按钮让世界占据整个窗口，在循迹机器人上还有 **Obstacle** 用于在赛道上放置一个盒子。

你可以在没有硬件、也无需登录的情况下运行这两者。

## 电路与世界如何连接

电路和世界是同一个仿真的两半，由画布上的部件连接起来。

![固件与世界之间的循环：模拟的 ESP32-S3 运行固件并设置其引脚；Velxio 读取每个电机的驱动和每个舵机的角度，并将它们发送到世界；世界移动机器人并测量场景，即每个循迹传感器下方的地面和距离传感器前方最近的墙壁；Velxio 将这些读数写入传感器部件，固件通过 digitalRead 和 pulseIn 读取它们](/blog/blog-shots/projects/robots-3d-world/world-loop.svg)

1. **固件设置引脚。** 在 Romeo ESP32-S3 上，每个电机在板上都有一个 DRV8876 驱动器：一个引脚设置方向，一个 PWM 引脚设置速度。
2. **Velxio 读取电机。** 它计算出每个电机的驱动值，从 -1 到 1，穿过引脚与电机之间的一切：这里是板载驱动器，其他电路中可能是 L293D 或晶体管。舵机的角度也是如此。
3. **世界移动机器人。** 每侧的车轮跟随该侧电机的驱动，带有少许惯性和一个小的死区，机器人会停在墙壁和盒子前。
4. **世界测量场景。** 它对每个循迹传感器下方的地面进行采样，并从超声波传感器向最近的障碍物投射射线。
5. **Velxio 将读数写入传感器部件，** 固件在下一次 `digitalRead()` 或 `pulseIn()` 时读取它们，就像读取真实传感器一样。

这大约每个模拟秒发生 125 次。世界运行在板子的模拟时钟上，而不是你墙上的时钟：如果你的电脑以半速运行仿真，机器人也以半速移动，其运动仍然与固件的 `millis()` 一致。

## 循迹小车

第一台机器人是一辆四轮小车，风格类似 DFRobot 4WD 套件。Romeo ESP32-S3 板载四个电机驱动，所以接线很短：

| 部件 | Romeo ESP32-S3 |
|---|---|
| 左前、右前、左后、右后减速电机（50:1） | M1、M2、M3、M4 |
| Gravity 循迹传感器 SEN0017，左、中、右 | GPIO 4、5、6 |
| Gravity URM09 超声波传感器（SEN0388），Trig 模式 | GPIO 16 |

世界是一块 2.4 x 1.6 m 的垫子，上面有一圈 2.1 x 0.9 m、宽 22 mm 的黑色胶带。三个循迹传感器在前保险杠上相距 18 mm，所以在直道上，中间那个位于胶带上方，两侧的两个位于白色区域上方。

<video src="/blog/blog-shots/projects/robots-3d-world/line-follow.mp4" poster="/blog/blog-shots/projects/robots-3d-world/line-follow-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="世界中的跟随相机位于四轮机器人后方：它沿着黑色胶带行驶，转过一个弯，其超声波传感器的浅蓝色锥形波束在它前方扫过" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

### 它如何决策

每个循迹传感器在黑色胶带上方读到 LOW，在白色垫子上读到 HIGH。程序把三个读数转换成五种动作之一：

| 左 | 中 | 右 | 机器人做什么 |
|---|---|---|---|
| 任意 | 任意 | 任意 | 如果 URM09 读数低于 15 cm：停下等待 |
| 黑 | 任意 | 白 | 左转：左轮 40，右轮 170 |
| 白 | 任意 | 黑 | 右转：左轮 170，右轮 40 |
| 其他 | 黑 | 其他 | 两侧都以 150 直行 |
| 中间或某一侧下方没有胶带 | | | 丢失：朝上次转弯的方向旋转搜索 |

速度是 0 到 255 的 PWM 值。下面是实现这一点的循环，与示例中一致：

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

`drive(left, right)` 同时设置每一侧的两个电机：方向引脚来自符号，PWM 占空比来自数值大小。机器人像坦克一样转弯，让一侧比另一侧转得快。

### 为障碍物停下

Trig 模式下的 URM09 用一个引脚双向工作：程序发送一个 10 µs 的脉冲，把引脚切换为输入，然后测量回波时间。以厘米为单位的距离等于以微秒为单位的回波时间除以 58。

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

在世界中，传感器的波束是由五条射线组成的扇形，彼此相隔 6 度，读数是它们击中最近物体的距离。按下 **Obstacle**，一个箱子会落到远处的直道上。固件在 15 cm 处做出判断，但机器人会停在距箱子 8 到 11 cm 处：它每 50 ms 测一次距，而且驱动降到零后电机会滑行一小会儿，就像真实机器人一样。在本文顶部的视频中，串口监视器显示读数稳定在 9 到 10 cm。再次按下 **Obstacle**，机器人便继续行驶。

绕一圈大约需要 16 秒的仿真时间，机器人偏离胶带中心从不超过 8 mm。

## 迷宫求解机器人

第二台机器人是一辆两轮小车，上面装有一个带舵机的超声波传感器。它的任务是找到一座它从未见过的迷宫的中心。

<video src="/blog/blog-shots/projects/robots-3d-world/maze-stack.mp4" poster="/blog/blog-shots/projects/robots-3d-world/maze-stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="迷宫求解机器人以三倍真实速度运行。上方是迷宫的俯视图：蓝色机器人在每个格子中停下，它的声呐波束依次转向左侧、前方和右侧，从角落一路走到中央的绿色垫子。下方是电路：Romeo ESP32-S3、两个电机、转动 URM09 的舵机，以及机器人到达目标时点亮的 LED，串口监视器每格打印一行" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

视频以三倍真实速度播放。迷宫为 5 x 5 个格子，每格 30 cm，墙壁高 10 cm。机器人从西南角出发，面朝北。目标是中央的格子，地面上用深绿色胶带标出了一个垫子。

| 部件 | Romeo ESP32-S3 |
|---|---|
| 左右直流电机 | M1 和 M2，PH/EN 模式（已安装 PMODE 跳线） |
| Gravity URM09 超声波传感器，Trig 模式 | GPIO 16 |
| 转动 URM09 的舵机 | GPIO 38，由 5 V 排针供电 |
| 车头下方的 Gravity 循迹传感器 | GPIO 4，胶带上方为低电平 |
| 带 220 欧姆电阻的绿色 LED | GPIO 5，到达目标时点亮 |

### 左手定则

机器人始终让左侧贴着墙壁。在每个格子中它都会停下观察：先看左边，再看前方，最后看右边，且只看必要的距离。它按这个顺序选择第一条畅通的路径，只有当三个方向都被封死时才掉头。

![示例迷宫的俯视图与机器人的路径：从西南角的起点出发，它沿着左侧的墙壁穿过 22 个格子，在两个死胡同处掉头，最终到达中央的目标垫子](/blog/blog-shots/projects/robots-3d-world/maze-path.svg)

这条规则之所以有效，是因为这座迷宫中任意两个格子之间恰好只有一条通路。于是所有墙壁与外墙连成一个整体，而一只始终把手贴在这个整体上的机器人会依次访问每个格子，包括中央那个。在这里，它经过 22 个格子和两个死胡同后到达目标，模拟时间约 51 秒。有两种情况会破坏它，两者都值得一试：拆掉一面墙让迷宫出现环路，机器人就会永远绕圈；拿走胶带垫子，它就永远不知道自己已经到达。

固件每格打印一行，记录它测量到的数值和做出的选择：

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

当读数小于 22 cm 时，墙壁被视为封闭。从格子中央看，机器人旁边的墙壁读数约为 13 cm，前方的墙壁约为 5 cm。

### 用一个传感器观察

<video src="/blog/blog-shots/projects/robots-3d-world/maze-follow.mp4" poster="/blog/blog-shots/projects/robots-3d-world/maze-follow-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="World 的跟随相机位于迷宫机器人后方：它在一个格子中停下，超声波传感器的浅蓝色波束转向左侧墙壁，然后转向前方，机器人随即转向并驶入下一个格子" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

装在舵机上的单个传感器必须小心读取，因为舵机还在转动时取得的读数测量的是错误的墙壁。草图只在满足以下三个条件时才接受一个读数：

- 舵机已有足够时间到位（草图按每秒 600 度计算），并额外留出 0.12 秒稳定；
- 产生该读数的 ping 是在此之后发出的；
- 它与前一个读数的偏差在 0.3 cm 以内。

回波由中断计时，而不是用 `pulseIn()`，因此主循环从不需要等待它：

```cpp
void IRAM_ATTR onEcho() {
  if (digitalRead(SONAR)) echoRise = micros();
  else if (echoRise) { echoUs = micros() - echoRise; echoDone = true; }
}
```

舵机也不需要任何库：草图通过 ESP32-S3 的 LEDC 外设以 50 Hz 驱动它，0 到 180 度对应 544 到 2400 µs 的脉冲。

### 没有编码器也能移动

机器人没有轮式编码器，也没有陀螺仪。它靠给电机的驱动量来移动一个格子或转四分之一圈：它知道满驱动是 0.553 m/s（160 rpm 的轮子，直径 66 mm），因此它累加驱动量乘以时间，直到走完 30 cm 或转过 90 度，并在过程中逐渐加速和减速，以免过冲。

这样的航位推算会漂移，所以机器人利用静止时读到的墙壁来修正自己：

- 前方的墙壁说明它在格子中停下的位置：转向之前，它向前或向后微移回到中央；
- 旁边的墙壁说明它离走廊中线的距离；
- 直行前后读到的左侧墙壁说明它在途中航向偏转了多少。

每次修正都会并入下一次移动。

## 图库中的更多机器人

同一个 World 还能驱动其他机器人。打开图库并按 **3D World** 筛选即可看到全部；以下是循迹或避障的那些：

| 示例 | 开发板 | 展示内容 |
|---|---|---|
| [Arduino Uno 2WD 循迹机器人](https://velxio.dev/example/uno-l293d-line-follower-3d?utm_source=blog&utm_campaign=robots-3d-world) | Arduino Uno | 一个 L293D 驱动器、两个直流电机和三个循迹传感器 |
| [两台 ESP32 循迹机器人竞速](https://velxio.dev/example/esp32-line-race-3d?utm_source=blog&utm_campaign=robots-3d-world) | 2 x ESP32 | 两块板各自运行自己的固件在同一条赛道上比赛，圈速由各板自己的时钟计时 |
| [ESP32 避障机器人](https://velxio.dev/example/esp32-obstacle-avoider-3d?utm_source=blog&utm_campaign=robots-3d-world) | ESP32 | 一个 HC-SR04，让机器人在 25 cm 以内后退并转向 |
| [Devastator 坦克](https://velxio.dev/example/dfrobot-devastator-tank-avoidance?utm_source=blog&utm_campaign=robots-3d-world) | DFRobot Romeo BLE | DFRobot 的避障示例，舵机上的 URM37，带坡道的竞技场 |
| [Maqueen Lite 循迹机器人](https://velxio.dev/example/microbit-v2-maqueen-lite-line-3d?utm_source=blog&utm_campaign=robots-3d-world) | BBC micro:bit V2 搭载于 Maqueen Lite | 在 DFRobot 的 Track Map 上运行 MicroPython，无需接线 |
| [Maqueen Plus V2 循迹机器人](https://velxio.dev/example/microbit-v2-maqueen-plus-v2-line-3d?utm_source=blog&utm_campaign=robots-3d-world) | BBC micro:bit V2 搭载于 Maqueen Plus V2 | 同一张地图上的五个循迹传感器 |

## 仿真省略了什么

World 中的机器人是理想化的，而真实的机器人并非如此：

- **没有车轮打滑，也没有传感器噪声。** 机器人的两个电机完全相同，各自按 PWM 成比例转动。真实的电机需要更大的驱动才能启动，而且两侧存在差异。
- **超声波波束是五条射线的扇形**，分布在左右各 12 度以内，而不是一个会从倾斜表面产生回波的真实锥体。
- **地面是平的**，除了你放置的坡道。

固件在模拟器和你桌上的机器人之间不需要改动，但它的数值可能需要。对于迷宫求解机器人，先在你的机器人上测量 `MAX_SPEED`，然后调整 `MIN_DRIVE`、`STALL` 和 `CREEP`：草图在 "What you may tune" 下列出了它们。对于循迹机器人，从 `CRUISE` 和两个转向速度开始。

每次运行之间也可能略有差异，因为 World 以步长接收模拟时间，而步长大小取决于浏览器运行的速度。当某个读数接近阈值时，例如迷宫求解机器人使用的 22 cm 边缘处的墙壁，它可能在一次运行中偏向一边，在下一次运行中偏向另一边，机器人就会走不同的路径。左手定则仍会把它带到中央，就像它会把一个传感器读数略有不同的真实机器人带到中央一样。

## 接下来试试

- 在循迹机器人上，修改 `CRUISE` 和转向速度，观察机器人是切弯还是冲出弯道。修改 `STOP_CM`，按下 **Obstacle**，看看它在哪里停下。
- 在迷宫求解机器人上，修改 `WALL_CM` 或 `CRUISE`，并阅读串口日志：它会显示机器人测量到的每一面墙和做出的每一个选择。
- 两个 World 都可以编辑：你可以移动箱子、删除迷宫的一面墙，或添加自己的障碍物。下一篇文章讲解如何[构建你自己的 3D World](/blog/posts/build-your-own-3d-world/)，用于这些机器人或你自己的电路。
