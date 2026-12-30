---
author: Velxio
pubDatetime: 2026-12-31T12:00:00Z
title: "一个错误的数字就让这只蜘蛛机器人站不稳：四足机器人是如何行走的"
translationKey: robot-dog-and-spider-walking-gaits-3d
featured: false
draft: false
tags:
  - 机器人
  - esp32
  - 舵机
  - 仿真
  - arduino
ogImage: "/blog/blog-shots/projects/walking-robots-3d/hero.webp"
description: "一只装有八个舵机的蜘蛛机器人和一只装有十二个舵机的机器狗，两者都基于 ESP32。我们解释它们行走时如何保持平衡，我们试图让它们摔倒时发生了什么，以及如何在 3D 仿真中复现这一切。"
---

<video src="/blog/blog-shots/projects/walking-robots-3d/compare.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/compare-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="510" aria-label="两只相同的白色蜘蛛机器人并排行走。左边那只稳步前进；右边那只改动了一个角度，落在后面，标记其质心的圆点在脚部边缘处变成黄色" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

这两只蜘蛛运行同一份 sketch，只有一个数字不同。名为 `MID` 的舵机角度在左边那只上是 114，在右边那只上是 130。这就足以毁掉它的行走：它每一步都向后摇晃，拖着脚走，被甩在后面。17 秒后，第一只走了 41 cm，另一只走了 27 cm。

我们做这段视频是因为一次小小的尴尬。我们为这篇文章制定的计划是拿一只机器狗，改动它行走中的一个值，然后拍下它摔倒的样子。我们试了好几个值，狗就是不肯摔倒。最后是蜘蛛给了我们这段视频。下面会详细说明原因，因为其中的道理很有意思。

两个机器人都是 Velxio 中的项目，Velxio 是一个在浏览器中仿真电子电路的网页应用。每个项目的电路里都有一块 ESP32 和它的舵机，旁边还有一个 **3D World**，机器人根据 sketch 写入的角度在其中运动：

| 机器人 | 舵机 | sketch 的思考方式 | 打开它 |
|---|---|---|---|
| 蜘蛛 | 8 个，每条腿两个 | 用舵机角度，来自一份简短的列表 | [打开蜘蛛机器人](https://velxio.dev/example/esp32-quadruped-spider-3d?utm_source=blog&utm_campaign=walking-3d) |
| 狗 | 12 个，每条腿三个 | 用脚的位置，配合逆运动学 | [打开机器狗](https://velxio.dev/example/esp32-quadruped-dog-3d?utm_source=blog&utm_campaign=walking-3d) |

两者都无需账号即可运行。它们源于我们长久以来的一个愿望：在浏览器里有一个地方，可以同时处理机器人的电路和它的身体。Velxio 已经能运行开发板，而 3D Worlds 补上了身体。它可以是你自己设计的机器人，比如这只蜘蛛，也可以是已经存在的机器人。图库里还有几款[可以买到的机器人](https://velxio.dev/robot-simulator?utm_source=blog&utm_campaign=walking-3d)，这样你就能在包裹送到之前先写好代码。

## 目录

## 让它们走起来

1. 从表格中打开一个机器人，然后按 **Run**，也就是顶部工具栏上的绿色三角形。ESP32 的首次编译可能需要一分钟甚至更久。
2. 在 World 右上角的面板中，打开 **Balance**。你会看到一个表示质心的圆点，以及连接着地脚之间的线。保持它开启，因为本文剩下的内容都围绕那个圆点展开。
3. 拖动 **Take apart** 拆开机器人，看看哪个舵机驱动哪个部位。

## 三只脚着地

推一把椅子，直到它只用三条腿站立。只要重量落在三条腿围成的范围内，它就不会倒。这些机器人的行走方式就是这么回事，它被称为爬行步态，看起来很像一只猫在悄悄靠近猎物。

如果你抬起一只正在承重的脚，机器人就会朝它倒下去。所以行走在两种动作之间来回切换：

- **转移：** 四只脚都留在地面上，身体移到其中三只脚的上方。
- **迈步：** 空出来的脚抬起、向前、落下，同时身体保持不动。

这样很慢，但你可以在任何时刻让它停下，机器人都会站得住。会小跑或奔跑的狗做不到这一点。

## 蜘蛛和它的五个角度

<video src="/blog/blog-shots/projects/walking-robots-3d/spider-code.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/spider-code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="同一个仿真以三种方式呈现。左侧是编辑器中的蜘蛛 sketch，停在三个髋部角度和 walk() 处，即一步的六行代码。右上方，蜘蛛机器人在瓷砖地面上爬行，一次抬起一条腿。下方是电路：一块 ESP32 和八个舵机，与机器人同步转动" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

蜘蛛的每条腿有两个舵机。一个让腿在地面上摆动，另一个抬起脚。它的妙处在于，第一个舵机只用到三个位置，第二个只用到两个：

```cpp
const int DIAG = 90, MID = 114, SIDE = 135;
const int DOWN = 111, UP = 136;
```

有了这五个数字，你就能用六行代码写出整个行走过程：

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

`FL`、`FR`、`RL` 和 `RR` 分别是左前、右前、左后和右后腿。`stepLeg()` 抬起一只脚，摆动腿，再把它放下。`push()` 在四只脚都着地时同时移动四个髋部，蜘蛛正是在这时真正向前移动，每个周期大约 4 cm。

在周期之间，它用 HC-SR04 向前探测。如果 20 cm 以内有东西，它就向左转：右侧的腿向前走，左侧的腿向后走。

这是编写第一个步态的好方法，因为你可以读懂它并手动调整。代价是脚会绕着髋部走弧线，所以总会在地面上蹭一点。

## 狗考虑的是它的脚

<video src="/blog/blog-shots/projects/walking-robots-3d/dog-code.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/dog-code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="同一个仿真以三种方式呈现。左侧是编辑器中的狗 sketch，停在一条腿的逆运动学和 SWAY 处，即身体的倾斜。右上方是 3D World：一只白橙相间的机器狗一次抬起一只脚，并向另外三只脚倾斜。下方是电路：一块 ESP32 和它腿上的十二个舵机" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

狗每条腿有三个舵机，总共十二个。为行走的每一刻手动挑选十二个角度会花上永远。它的 sketch 反过来做：先决定每只脚应该在哪里，再算出把脚放到那里的角度。这叫做逆运动学，听起来比实际要难。

大腿和小腿各长 50 mm。从髋部到脚画一条线，你就得到一个三条边都已知的三角形。余弦定理给出膝盖的角度，然后你转动大腿，直到腿指向脚：

```cpp
float c = (px * px + h * h - THIGH_LEN * THIGH_LEN - SHANK_LEN * SHANK_LEN) / (2 * THIGH_LEN * SHANK_LEN);
c = constrain(c, -1.0f, 1.0f);
float knee = -acosf(c);
float thigh = atan2f(-px, h) - atan2f(SHANK_LEN * sinf(knee), THIGH_LEN + SHANK_LEN * cosf(knee));
```

`px` 是脚在髋部前方多远，`h` 是脚在髋部下方多深。不要删掉 `constrain()`。如果你要求一个腿够不到的点，`acosf()` 会得到一个大于 1 的数，返回一个不是数的东西，而舵机不知道该怎么处理它。

这部分一旦能工作，行走就可以用毫米来写了：

| 常量 | 值 | 含义 |
|---|---|---|
| `ADVANCE` | 25 mm | 每次倾斜时身体前进的距离 |
| `SWAY` | 13 mm | 身体先向侧面倾斜的距离 |
| `LIFT` | 15 mm | 脚抬起的高度 |
| `HALF_MS` | 800 ms | 一次倾斜加上一侧两条腿迈步的时间 |

用这些值，狗以大约每秒 3 cm 的速度行走。它绕着一个 45 cm 的正方形走，并在每个角上原地转身。转身用的是同样的行走方式，只是把脚放在围绕身体的一个圆上。

## 摔不倒的狗

回到我们那个失败的实验。`SWAY` 是狗在抬起一只脚之前向侧面倾斜的距离，它是 13 mm。我们以为设成 3 它就会摔倒，于是试了 3，又试了 0，最后试了个负数，这会让它往错误的一侧倾斜。它照样在走。

变化的是余量，也就是质心到三角形边缘的距离。在最紧的时候，它从 16 mm 降到 10，再降到 8，最后降到 5。狗把腿张得很开，在舵机完美、地面平整的仿真里，这就足够救它了。而在你的桌子上，舵机多少会有点让位，那几毫米正是你会丢掉的东西。

蜘蛛的余量就没那么宽裕了。你可以重复我们在第一个视频里做的事：打开它，把 `MID` 从 114 改成 130，打开 **Balance**，然后按 **Run**。设成 130 时，髋部在下一只脚抬起之前没能把身体推得足够远。当那个点到达三角形边缘时它会变黄，机器人向后晃到那只脚上，其他脚在地面上滑动的距离大约是正常行走时的三倍。

我们从中得到的教训是要盯紧身体。在所有这些情况下程序都能无报错地运行，串口监视器看起来也一切正常。

## 先打个招呼

然后我们想让蜘蛛稍微礼貌一点，于是去问了 Velxio 助手。它是一个 AI 智能体，会读取你当前打开项目的 sketch，修改它并运行它：

```text
Make the spider say hello before it starts to walk: lift the front right leg,
wave it from side to side three times, put it down and then walk as before.
```

![Velxio 完成请求后的样子：蜘蛛在 3D World 里行走，画出了它的平衡三角形，旁边是带舵机的电路，以及助手面板上真实开发板应该打印出的那两行](/blog/blog-shots/projects/walking-robots-3d/assistant.webp)

一分半钟就搞定了。蜘蛛抬起右前腿，挥了三下，然后开始走路。我们还让它教狗坐下，这要难得多，九分钟后它还在琢磨姿势，我们就把它停了。如果你心里有个大改动，就分小步来提。

它还能根据你的电路，为你自己的机器人搭建 3D World，这在只有一台真机供全班使用的学校或大学项目里很方便。

你可以在编辑器的助手面板里找到它。在消息框里选 **Auto**，然后描述动作。**Auto** 随 Maker 套餐及以上提供。免费账号可以用 **Ask** 让代码得到解释，用 **Plan** 获取步骤。使用 Pro 套餐，你还可以[把 Claude 或 Codex 连接到你的项目](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects)。

## 如果你要自己做一个

- 给舵机单独供电。两个电路都用两节锂离子电池和一个 5 V 转换器。狗的那十二个舵机，要选一个能输出 5 A 或以上的转换器，并在它的输出端并上 1000 µF 电容。
- 量一量你自己的腿。`THIGH_LEN`、`SHANK_LEN`、`HIP_X` 和 `LEG_OUT` 必须和你的机器人对得上，否则脚会落到别的地方去。
- 第一次通电时把机器人举在空中。左右腿的舵机是镜像安装的，如果 `SIGN` 表里有一个符号写错了，你最好在它顶着桌子之前就发现。
- 起步比仿真里慢一点。真实的舵机会迟到、会发热，也会在负载下让位。

如果十二个舵机对第一个机器人来说太多了，[Otto 用四个舵机就能走](/blog/posts/otto-biped-robot-3d/)。

这只狗的原型是 lethic 的 Quadruped Robot 9G，以 Apache 2.0 许可证发布在 Hackster.io 上。蜘蛛的身体、两种步态以及这两个示例的 sketch 都是我们做的。
