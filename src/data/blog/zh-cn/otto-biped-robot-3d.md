---
author: Velxio
pubDatetime: 2026-12-28T12:00:00Z
title: "这台机器人用四个舵机走路，没有膝盖：Otto 背后的数学，在 3D 中呈现"
translationKey: otto-biped-robot-3d
featured: true
draft: false
tags:
  - 机器人
  - esp32
  - 舵机
  - 传感器
  - 仿真
  - arduino
ogImage: "/blog/blog-shots/projects/otto-biped-3d/hero.webp"
description: "Otto 是一台小型 3D 打印机器人，用四个舵机和两条不会弯曲的腿走路。我们解释它行走背后的正弦波、它如何避开障碍物，以及如何在动手搭建之前就在 3D 中运行它的 ESP32 草图。"
---

<video src="/blog/blog-shots/projects/otto-biped-3d/code.mp4" poster="/blog/blog-shots/projects/otto-biped-3d/code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="同一个仿真，三种视角。左侧是编辑器中的草图，停在关键代码行上：动作表、把动作变成舵机角度的正弦波，以及让它行走和后退的循环。右上是 3D 世界：一台白色的小型双足机器人，蓝色脚掌，正走过铺着地砖的地面。下方是电路：一块 ESP32、四个舵机（舵盘在摆动）、电池组和一个 HC-SR04" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

我一直喜欢机器人。我一直找不到的是一个能在浏览器里运行、让我把机器人和它的电路一起在 3D 中建模、里面还装着 ESP32 或 Arduino 的程序。我是 David，我做的 Velxio 是一个模拟电子电路的网页应用。它早就能运行这些开发板了，于是有一天问题变成了：为什么机器人不在里面呢。它的 3D 世界就是这样开始的，而 Otto 是我最先想给你看的机器人之一。

Otto 很小，是 3D 打印的，有一个大大的方形脑袋。它讨人喜欢的地方在于它可用的东西少得可怜：四个舵机和两条哪儿都不弯的腿。你会以为这样的机器人只能在原地挪动。它却能走过整个房间，在箱子前停下，后退，然后转弯。

在把它放进我们的展示库之前，我们让它在模拟房间里闲逛了二十分钟，看它会不会绊倒。它走了大约 50 米，一次都没摔倒。支撑这一切的行走方式就是四条正弦波，每个舵机一条，本文解释它们如何配合。

在 Velxio 里，你连接电路、编写草图，然后在浏览器中运行。视频的下半部分是 Otto 的电路，有一块 ESP32、四个舵机和一个 HC-SR04 距离传感器。上半部分是它的 **3D 世界**，机器人根据草图写入那些舵机的角度来运动。

电路通常最终会被装进某个东西里：一台机器人、一台机器、一个学校用的模型。有了 3D 世界，你也可以把那一部分做出来，用你自己设计的机器人、像 Otto 这样的开源机器人，或者商店里能买到的机器人。而且既然 AI 智能体现在能完成大部分 3D 工作，你不需要成为 3D 艺术家也能做到。文末还有更多相关内容。如果你打印一台 Otto 并按同样的方式接线，就可以烧录同一份草图。

你可以[打开 Otto 项目](https://velxio.dev/example/esp32-otto-biped-3d?utm_source=blog&utm_campaign=otto-3d)跟着一起做。它无需账号即可运行。

## 目录

## 看它走路

1. 打开项目并按下 **Run**，也就是顶部工具栏上的绿色三角形。ESP32 的首次编译可能需要一分钟甚至更久，所以稍等片刻。
2. 世界会在电路旁边打开。Otto 静止一秒半，然后出发。
3. 在世界右上角的面板中，按下 **Balance**。它会画出 Otto 的质心以及它站立的支撑区域，这让下一节容易理解得多。
4. 在它行走时拖动 **Take apart**。机器人会展开，你能看到每个舵机的位置。

这些是连接关系：

| 部件 | ESP32 引脚 | 作用 |
|---|---|---|
| 左腿舵机 | 23 | 让左腿绕竖直轴转动 |
| 右腿舵机 | 22 | 让右腿转动 |
| 左脚舵机 | 21 | 让左脚左右翻滚 |
| 右脚舵机 | 19 | 让右脚翻滚 |
| HC-SR04 | TRIG 18, ECHO 17 | 眼睛：前方的距离 |

舵机通过一个 5 V 转换器由两节锂离子电池供电，开发板通过 VIN 接收同样的 5 V，所有地线连在一起。不要试图用开发板的 5 V 引脚给四个舵机供电。它们同时启动时需要的电流超过了它应该提供的量。

## 没有膝盖也能走路

诀窍是倾斜。如果你站起来，保持双腿伸直，左右摇晃，你会感到每次有一只脚变轻。Otto 用三个动作做同样的事：

1. 两只脚向同一侧翻滚。重量转移到一只脚的边缘，另一只脚离开地面。
2. 两条腿转动，于是身体绕着踩在地上的那只脚摆动，把轻的那只脚带到前面。
3. 双脚向另一侧翻滚，双腿转回来，轮到另一只脚了。

实际上翻滚和转动是重叠的，所以平滑的波比分开的步骤效果更好。对于每个舵机，草图计算这个：

```text
angle = 90 + offset + swing * sin(phase + lag)
```

腿向每侧摆动 30 度，脚摆动 20 度。脚还得到一个固定的 4 度偏移，让它们的外缘略微朝下。一个完整的波持续一秒，包含每只脚各一步，让 Otto 前进约 4 厘米。

## 向后走就是改变一个符号

草图中我们最喜欢的数字是 `lag`。脚跟随与腿相同的正弦波，但落后四分之一圈。如果你把它们提前四分之一圈，其他什么都不动，Otto 就会向后走：

```cpp
const Move MOVE[MOVES] = {
  { { 30, 30, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0, -HALF_PI, -HALF_PI } },   // FORWARD
  { { 30, 30, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0,  HALF_PI,  HALF_PI } },   // BACK
  { { 30, 10, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0, -HALF_PI, -HALF_PI } },   // LEFT
};
```

每一行包含摆幅、偏移和滞后，顺序始终是左腿、右腿、左脚、右脚。左转就是前进的行走，只是右腿更懒，摆动 10 度而不是 30 度。

同一个函数播放全部三个动作。每 30 ms 它询问每条波当前的位置，并把那个角度发送给舵机：

```cpp
for (unsigned long at = 0; at < length; at += SAMPLE_MS) {
  waitUntil(start, at);
  float phase = TWO_PI * (float)at / PERIOD_MS;
  for (int i = 0; i < SERVOS; i++) {
    setServo(i, m.offset[i] + m.swing[i] * sinf(phase + m.lag[i]));
  }
}
```

行走和转弯的数字取自 [Otto DIY 库](https://github.com/OttoDIY/OttoDIYLib)的文档，它已经被很多人在真实机器人上调校过。代码本身是新的，装在一个文件里，所以你可以从头读到尾。

## 不撞到东西

Otto 在每个波之前检查前方的距离。当有东西在 15 厘米以内时，它后退两个波、向左转三个波，然后继续：

```cpp
void loop() {
  float cm = lookCm();
  if (cm <= STOP_CM) {
    Serial.printf("Something %.0f cm ahead: back, then left\n", cm);
    wave(BACK, 2);
    wave(LEFT, 3);
  }
  wave(FORWARD, 1);
}
```

`lookCm()` 里有一个容易搞错的细节。当没有回波返回时，它返回 400。如果它返回零，Otto 会以为有东西贴着它的脸，于是会从一个空房间里后退。

<video src="/blog/blog-shots/projects/otto-biped-3d/walk.mp4" poster="/blog/blog-shots/projects/otto-biped-3d/walk-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="世界中的跟随相机位于双足机器人前方：它在瓷砖上挪动，速度是实际行走的一点五倍，蓝色脚掌从一边边缘滚到另一边" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

这段视频加速了一点五倍。

## 两个可以借用到你自己舵机上的技巧

第一个是分辨率。默认情况下，ESP32Servo 库用 10 位定时器测量脉冲，每个计数大约值两度。对于只翻滚二十度的脚，你会注意到这一点。草图在 `attach()` 之后调用 `setTimerWidth(16)`，把它降到 0.03 度。

第二个是微调。当你把舵盘拧到舵机上时，它永远不会正好在中间。`TRIM` 数组保存每个舵机那几度的误差。在机器人静止站立时设置它，然后再让它行走。

## 教它跳舞

我们还想看看 Otto 做点比躲避盒子更傻的事，于是我们问了 Velxio 助手。它是一个在你打开的项目上工作的 AI 代理：它会读取电路和草图，做出修改并运行来检查。这正是我们输入的内容：

```text
Teach Otto to dance: when something is 15 cm ahead, instead of backing away,
it rolls its feet from side to side four times and then turns left.
```

![Velxio 处理请求之后：3D World 中的 Otto、它的电路、串口监视器打印出 "four rolls of the feet, then left"，以及助手和它给真实开发板的笔记](/blog/blog-shots/projects/otto-biped-3d/assistant.webp)

花了几分钟。助手重写了草图的那部分，等 Otto 走到一个盒子前，并检查它是否滚动双脚、保持站立并左转。

想用你自己的想法试一试，就在编辑器中打开助手面板，在消息框中选择 **Auto** 并描述动作。**Auto** 属于 Maker 及以上套餐。使用免费账户，你可以用 **Ask** 让代码得到解释，或用 **Plan** 获取步骤并自己动手修改。如果你已经在用 Claude 或 Codex，可以在 Pro 套餐中[将它们连接到 Velxio](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects)。

助手也可以自己构建 3D World。如果你有一个带舵机或电机的电路，并且心里有一个机器人的构想，就用同样的方式请求这个 World，然后从那里开始工作。

如果你更愿意手动改代码，先从 `FORWARD` 行中两个滞后的符号开始，看看 Otto 往哪个方向走。然后在开启 **Balance** 的情况下，把双脚的摆动幅度从 20 开始，每次增加五度。你会看到质心越来越接近脚的边缘。

## 如果你要搭建一台真实的

仿真中的 Otto 过着轻松的生活。它的舵机准时到位，它的脚不会在光滑的桌面上打滑，也没有人把电池装歪。预计你需要花些时间在打印出来的机器人上调整 `swing`、`PERIOD_MS` 和 `TRIM`。你还需要两个电阻，把 HC-SR04 的 5 V 回波降到 3.3 V 供 ESP32 使用。

这台机器人基于 [Otto DIY](https://www.ottodiy.com)，采用 CC BY-SA 4.0 许可。我们根据它的尺寸为这个 World 重新绘制了它，我们的绘图也以[相同许可](https://creativecommons.org/licenses/by-sa/4.0/)共享。
