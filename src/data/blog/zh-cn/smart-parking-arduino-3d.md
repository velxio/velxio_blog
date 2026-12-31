---
author: Velxio
pubDatetime: 2026-12-29T12:00:00Z
title: "这个 Arduino 停车场有真实车流：放车进来，试着骗过道闸"
translationKey: smart-parking-arduino-3d
featured: true
draft: false
tags:
  - arduino
  - 传感器
  - 舵机
  - 仿真
  - 教程
ogImage: "/blog/blog-shots/projects/smart-parking-3d/hero.webp"
description: "一个带道闸、四个距离传感器和一块 LCD 的 Arduino 停车场，还有你在 3D 里放进去的模型车。我们会逐一分析那些会让简单版本出错的场景，比如两辆车抢一个空位，以及 sketch 是如何处理它们的。"
---

<video src="/blog/blog-shots/projects/smart-parking-3d/code.mp4" poster="/blog/blog-shots/projects/smart-parking-3d/code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="同一个仿真，三种视角。左边是编辑器里的 sketch，停在关键代码行上：判定为有车的距离、空位计数，以及每个车位的读取。右上是 3D 桌面停车场：模型车开到条纹道闸前，道闸抬起，它们停在三个超声波传感器下方。下方是电路：一块 Arduino Uno、四个 HC-SR04、一个舵机、两个 LED，以及一块显示空位数量的 LCD" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Arduino 停车场是个经典的学校项目，大多数在演示当天都表现良好：一辆玩具车开进来，道闸抬起，大家鼓掌。然后有人同时放两辆车进来，或者某位司机停在半路，显示屏上的计数就一整天都不对了。

在桌面上测试这些情况很别扭。你得一只手管一辆车，还得再有一只手去点串口监视器。所以我们做了一个版本，车是随项目一起提供的，你想怎么折腾道闸都行。

它运行在 Velxio 里，这是一个在浏览器中仿真电子电路的网页应用。视频的下半部分是电路，有一块 Arduino Uno、四个 HC-SR04 距离传感器、一个舵机和一块 LCD。上半部分是它的 **3D World**，一个放在桌面上的比例模型，会对电路的动作做出反应。我们最初做这个模型时，里面有街道和房子，看起来像卡通片。我们把它扔了，重新开始，把真实的开发板、面包板和导线都摆在视野里，就像它摆在你自己的桌上那样。

你可以[打开这个停车场](https://velxio.dev/example/uno-smart-parking-3d?utm_source=blog&utm_campaign=parking-3d)，无需账号即可运行。

## 目录

## 放几辆车进来

1. 打开项目，按 **Run**，也就是顶部工具栏上的绿色三角形。
2. 等第一辆车，它会自己开过来。道闸抬起，车停好，LCD 上的空位数从 3 变成 2。
3. 现在轮到你了。**A car comes** 会再放一辆车进来，**A car leaves** 会空出一个车位，**Rush hour** 则让车自己进进出出。你也可以点击一辆停着的车把它送走。
4. 如果你想看每个 HC-SR04 正对着什么，按 **Sensors**。

试着把停车场停满，然后再放一辆进来。红色 LED 亮起，LCD 显示 `FULL: wait here`，第四辆车必须等到有人离开。

这是所有部件的连接方式：

| 部件 | Arduino Uno 引脚 | 作用 |
|---|---|---|
| 入口处的 HC-SR04 | TRIG 2, ECHO 3 | 检测道闸前是否有车 |
| 1 号车位的 HC-SR04 | TRIG 4, ECHO 5 | 车位里是否有车 |
| 2 号车位的 HC-SR04 | TRIG 6, ECHO 7 | 同上 |
| 3 号车位的 HC-SR04 | TRIG 8, ECHO 12 | 同上 |
| 舵机 | 9 | 道闸：0 度为放下，90 度为抬起 |
| 绿色和红色 LED，各配 220 欧姆电阻 | 10 和 11 | 有空位，或已满 |
| 带 I2C 的 16x2 LCD，地址 0x27 | SDA A4, SCL A5 | 空位数量 |

这个 sketch 用到了 `Servo` 和 `LiquidCrystal_I2C` 库。我们的车长 7 厘米。如果你的车更大，需要改的就是这三个距离：

```cpp
const int CAR_WAITING = 12;      // a car this near is at the barrier
const int CAR_UNDER = 5;         // this near, it is driving under the arm
const int SPACE_TAKEN = 8;       // something nearer than this is parked
```

## 在正确的时机放下道闸

每个人最先想到的办法都是抬起道闸，等三秒，再放下。这办法没问题，直到一位慢吞吞的司机让闸杆砸在车顶上。

更好的办法是让传感器来决定。这个 sketch 里的道闸始终处于三种状态之一，而且只有在它面前发生了某件事时才会离开当前状态：

| 状态 | 转到 | 条件 |
|---|---|---|
| `CLOSED` | `OPEN` | 有车距离小于 12 厘米**并且**还有空位 |
| `OPEN` | `CAR_PASSING` | 车距离小于 5 厘米：它正在闸杆下方 |
| `OPEN` | `CLOSED` | 3 秒内没有车靠近：车开走了 |
| `CAR_PASSING` | `CLOSED` | 闸杆下方 0.6 秒内没有东西 |

这样一来，只要闸杆下有车，它就保持抬起，不管是一秒还是十秒。而如果司机改变主意倒车出去，道闸会察觉那里没人，然后放下。

## 谁也看不见的那辆车

这是我们觉得最有趣的情况。假设只剩一个空位，而一辆车刚刚通过道闸。它还没停好，所以那个车位的传感器仍然显示为空。如果这时又有一辆车到达，简单的 sketch 会放它进来，于是你就有了两位司机和一个车位。

解决办法是把正在路上的车也算进去：

```cpp
int now = countTaken();
if (now > taken && onTheirWay > 0) onTheirWay--;
if (millis() - lastIn > GIVE_UP) onTheirWay = 0;
taken = now;
int freeSpaces = max(0, SPACES - taken - onTheirWay);
```

一辆车通过道闸时就占用一个车位。一旦传感器看到它停好，它就从一种计数转到另一种计数，总数不变。这里还有一个时间限制：如果 20 秒后还没有车停好，sketch 就认为司机去别处喝咖啡了，把车位还回来。

<video src="/blog/blog-shots/projects/smart-parking-3d/scene.mp4" poster="/blog/blog-shots/projects/smart-parking-3d/scene-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="停车场特写：一辆车在道闸前等待，闸杆抬起，车驶入第一个空位，LCD 上的数字随之减少" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

## 会闪的传感器

HC-SR04 时不时会漏掉一次回波。如果你相信每一次读数，那么车停着不动时 LCD 上的数字也会闪烁。所以一次有效读数就足以把车位标记为已占用，但要重新释放它，需要连续 0.6 秒没有车：

```cpp
if (readCm(SPACE_TRIG[i], SPACE_ECHO[i]) < SPACE_TAKEN) {
  parked[i] = true;
  lastSeen[i] = millis();
} else if (millis() - lastSeen[i] > CLEAR) {
  parked[i] = false;
}
```

你还会在 `readCm()` 里发现每次读数后有一个 30 毫秒的停顿。四个传感器靠得很近，没有这个停顿，其中一个可能会收到邻居的回波。

## 拔掉一根线

这种事我们绝不会建议你在交作业前五分钟对真实项目做。但在这里它不花任何代价。停止仿真，点击画布上的一根线，删掉它，再按一次 **Run**：

| 拔掉 | 会发生什么 |
|---|---|
| 入口的 ECHO 线，引脚 3 | 车在闸杆前等待，闸杆始终不动 |
| 舵机的信号线，引脚 9 | 绿色 LED 显示还有空位，闸杆却一直放下 |
| 舵机的 5 V 线 | 一样：sketch 做了它该做的，舵机却没有电 |

后两种值得一试，因为光看道闸你分不出它们的区别。两种情况下串口监视器都会打印 `A car: barrier up`，所以程序完成了它的工作，问题出在接线上。下次真实的舵机不动时，这是个值得先检查的地方。

## 加一个喇叭

我们希望停车场满了的时候能发出抱怨，于是我们问了 Velxio 助手。它是一个 AI 智能体，既能改电路，也能改代码。我们输入了这段：

```text
Add a buzzer on pin A0 that gives two short beeps when the lot is full
and a car is waiting at the barrier.
```

![Velxio 处理请求后的样子：3D World 里的停车场，面包板上多了一个蜂鸣器，电路上 A0 多了一根新导线，助手正在解释它是如何测试蜂鸣声的](/blog/blog-shots/projects/smart-parking-3d/assistant.webp)

它在画布上放了一个蜂鸣器，接好了线，修改了 sketch，然后通过设置传感器来伪造一个满位的停车场，以检查蜂鸣器是否会响和停。在图片里你也能看到模型面包板上的这个新元件。

如果你想让它做别的事，打开编辑器里的助手面板，在消息框中选择 **Auto**，然后用你自己的话描述需求。**Auto** 包含在 Maker 套餐及以上版本中。在免费账户上，**Ask** 会解释电路和代码，**Plan** 会给你自己动手的步骤。你也可以在 Pro 套餐中[把 Claude 或 Codex 连接到 Velxio](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects)。

你也可以让它做一个完整的模型。我们很希望看到它被用于学校和大学的项目：描述你脑海中的比例模型，比如车库、温室或铁路道口，助手就会围绕你的电路搭建一个 3D World。你可以在课堂上先演示它如何工作，再去剪第一块纸板，而且到时候接线和代码都已经准备好了。

一个很适合手动尝试的改动是把 `CLEAR` 设为 0，然后观察显示屏。另一个改动是为每个车位配一个 LED，这样司机从入口就能看出哪个车位是空的。

## 如果你要真的做出来

- 如果机械臂移动时 Arduino 重启，说明舵机耗电太多。给它单独的 5 V 电源，并把两个地线连在一起。
- 如果 LCD 亮了但什么都不显示，检查它的地址。很多 I2C 模块用 0x27，另一些用 0x3F。
- 真车是弧形的，会把一部分声音反射到别处，所以读数会比仿真里差。在拿起胶水之前，先逐个在安装位置测试每个传感器。
