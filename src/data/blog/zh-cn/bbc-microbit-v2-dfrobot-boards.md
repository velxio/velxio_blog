---
author: Velxio
pubDatetime: 2026-11-23T04:47:00Z
title: "BBC micro:bit V2 在 Velxio 中运行，并为其提供七款 DFRobot 扩展板"
translationKey: bbc-microbit-v2-dfrobot-boards
featured: true
draft: false
tags:
  - 公告
  - microbit
  - micropython
  - dfrobot
  - maqueen
  - 机器人
  - 合作伙伴
description: "BBC micro:bit V2 现已在 Velxio 中于浏览器内运行：官方 MicroPython 固件运行在浏览器内的 nRF52833 引擎上，包含 LED 点阵、按键、触摸徽标、运动传感器、麦克风和扬声器。将它插到七款 DFRobot 扩展板之一上，从 Maqueen Lite 机器人到 micro:Driver，每款都自带绘图、引脚、MicroPython 驱动和示例。"
ogImage: "/blog/blog-shots/features/microbit/microbit-maqueen-lite.webp"
---

BBC micro:bit V2 已登陆 Velxio。打开一块，编写 MicroPython，按下运行，程序就在你的浏览器标签页中运行：桌上无需实体板，无需安装任何东西，所有套餐均可用。

运行的是 micro:bit 自带的官方 MicroPython 固件（2.1.1），与你在真实板子上烧录的是同一个文件，运行在为其 nRF52833 芯片全新打造的浏览器内引擎上。因此 `display.scroll()` 会在 5x5 点阵上滚动，`button_a.was_pressed()` 会响应绘图上的点击，加速度计会跟随板子下方的倾斜控制板，而在传感器面板中打开声音后，`music.play()` 会从你的扬声器中传出。

![Velxio 画布上的 BBC micro:bit V2，LED 点阵上显示一颗心](/blog/blog-shots/features/microbit/microbit-v2.webp)

## micro:bit 在 Velxio 中能做什么

- 5x5 LED 点阵、A 和 B 按键以及触摸徽标，都在可点击的绘图上。
- 运动传感器（倾斜板子下方的控制板），以及指南针方向、温度、光照强度和声音强度，均可从板子的传感器面板设置。
- 扬声器和引脚：像在真实板子上一样，将 LED、电位器、舵机或 Grove 传感器连接到边缘焊盘。
- 串口监视器中的 REPL，以及上传固件功能，可上传用 python.microbit.org 制作的 MicroPython `.hex` 文件，其文件会在编辑器中打开。

四个入门示例：[Hello](https://velxio.dev/example/microbit-v2-hello)、
[Buttons](https://velxio.dev/example/microbit-v2-buttons)、
[Spirit level](https://velxio.dev/example/microbit-v2-spirit-level) 和
[Thermometer](https://velxio.dev/example/microbit-v2-thermometer)。

## 七款适用于 micro:bit 的 DFRobot 扩展板

micro:bit 插在扩展板上能发挥更大作用，而 DFRobot 打造了一系列这样的扩展板。目前 Velxio 中有七款，每一款都以"micro:bit V2 插在"该扩展板上的形式呈现：micro:bit 平放在其插槽中绘制，因此你可以看到点阵并按下按键，周围则是扩展板自身的连接器、芯片和部件。

![Velxio 画布上插在 DFRobot Maqueen Lite 机器人上的 micro:bit V2](/blog/blog-shots/features/microbit/microbit-maqueen-lite.webp)

- **Maqueen Lite**（ROB0148-EN）和 **Maqueen Lite V5**（MBT0046）：DFRobot 为 micro:bit 打造的小型机器人。机器人自带控制器驱动两个电机，配有循线传感器、车头灯、RGB LED 以及一个超声波传感器插槽。打开
  [循线](https://velxio.dev/example/microbit-v2-maqueen-lite-line)、
  [行驶与避障](https://velxio.dev/example/microbit-v2-maqueen-lite-drive)
  示例，或 Lite V5 的[灯光](https://velxio.dev/example/microbit-v2-maqueen-lite-v5-lights)示例。
- **micro:Driver**（DFR0548）：通过一颗 PCA9685 芯片驱动四个直流电机和八个舵机。[两个舵机和一个电机](https://velxio.dev/example/microbit-v2-micro-driver-servos)。
- **micro:IO-BOX**（MBT0005）：螺丝端子上的两个电机、九个 3 针 IO 排针、UART 和 I2C 端口以及一个蜂鸣器。[两个电机正转与反转](https://velxio.dev/example/microbit-v2-io-box-motors)。
- **IO Extender**（MBT0008）、**micro:Mate**（DFR0518）和 **Robotics & Power
  IO Extender**（DFR1231）：带有 3 针排针的转接板，用于连接 Gravity 传感器和执行器。每款都附带一个示例，在点阵上显示光照传感器的读数：
  [IO Extender](https://velxio.dev/example/microbit-v2-io-extender-light)、
  [micro:Mate](https://velxio.dev/example/microbit-v2-micro-mate-light)、
  [Robotics & Power IO Extender](https://velxio.dev/example/microbit-v2-robotics-io-extender-light)。

带芯片的扩展板打开时，其文件中已包含一段简短程序和 MicroPython 驱动（`maqueen.py`、`maqueen_v5.py`、`microdriver.py`、`microiobox.py`）。这些驱动写入的字节与 DFRobot 自家 MakeCode 积木相同，因此你在 Velxio 中学到的内容可以直接沿用到实体扩展板上。

## 3D 世界中的 Maqueen Lite

Velxio 世界将你的电路放入 3D 场景中。当画布上有一台 Maqueen Lite 时，世界中的机器人就是 Maqueen 本身：它的两个电机、循线传感器和灯光就是机器人的部件，循线程序驱动它绕赛道行驶，同时固件读取传感器。

![在 Velxio 3D 世界中沿黑线行驶的 Maqueen Lite](/blog/blog-shots/features/microbit/maqueen-world.webp)

## 尚未建模的功能

- 两块 micro:bit 之间的无线电通信，以及蓝牙。
- MakeCode：Velxio 中没有积木，MakeCode 的 `.hex` 文件暂不支持（目前仅支持 MicroPython）。
- micro:bit 的 Arduino 和 C++。

## 获取扩展板

micro:bit 本身通过 [microbit.org](https://microbit.org/buy/) 销售。
DFRobot 扩展板：
[Maqueen Lite](https://www.dfrobot.com/product-1783.html?tracking=rzqVux)、
[Maqueen Lite V5](https://www.dfrobot.com/product-2937.html?tracking=rzqVux)、
[micro:Driver](https://www.dfrobot.com/product-1738.html?tracking=rzqVux)、
[micro:IO-BOX](https://www.dfrobot.com/product-1847.html?tracking=rzqVux)、
[IO Extender](https://www.dfrobot.com/product-1867.html?tracking=rzqVux)、
[micro:Mate](https://www.dfrobot.com/product-1699.html?tracking=rzqVux) 和
[Robotics & Power IO Extender](https://www.dfrobot.com/product-2963.html?tracking=rzqVux)。

DFRobot 链接为联盟链接：通过它们购买将以不增加你额外成本的方式支持 Velxio。

BBC micro:bit 是 Micro:bit Educational Foundation 的商标。Velxio 与 micro:bit 配合使用；它并非由该基金会制造或认可。
