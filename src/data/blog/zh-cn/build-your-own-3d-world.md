---
author: Velxio
pubDatetime: 2026-12-07T21:05:00Z
title: "在 Velxio 中为电路搭建你自己的 3D 世界"
translationKey: build-your-own-3d-world
featured: false
draft: false
tags:
  - 机器人
  - 仿真
  - 教程
  - 传感器
  - arduino
  - esp32
ogImage: "/blog/blog-shots/features/3d-world/card-wide.webp"
description: "本文介绍如何为 Velxio 中的电路赋予一个 3D 世界：世界如何与仿真连接，如何一键从你自己的电路创建世界，如何用编辑器搭建场景并把机器人连接到电机和传感器，场景如何存储在 world.html 中，以及如何手写或借助 AI 编写属于你自己的世界。"
---

<video src="/blog/blog-shots/features/3d-world/editor.mp4" poster="/blog/blog-shots/features/3d-world/editor-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="世界的场景编辑器：按下编辑，从添加菜单中加入一堵墙，把它拖到机器人前方并在其面板中旋转到 90 度；随后机器人的面板显示其底盘、左右电机和距离传感器。运行后，机器人发现正前方的新墙，后退并转向离开" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Velxio 中的电路可以拥有一个 **3D 世界**：一个位于仿真旁边的场景，固件中的电机在其中驱动机器人，而机器人的传感器则反过来读取场景。 [上一篇文章](/blog/posts/line-follower-and-maze-robots-3d-world/) 展示了两个自带世界的机器人。本文则讲如何制作你自己的世界：为你设计的机器人、你自己的赛道、一个迷宫，或者根本就不是机器人的东西。

在上面的视频中，一堵墙被添加到障碍赛道中，用鼠标放置并旋转，而原本就在那里的机器人在下一次运行时避开了它。没有改动任何代码：固件读取其超声波传感器，而传感器现在多看到了一堵墙。

## 目录

## 什么是世界

世界是你项目中的一个文件，`world.html`。它与草图放在一起，随项目一起保存和分享，并且永远不会被编译或发送到开发板。它在编辑器旁边的一个沙盒框架中运行，当你按下 **运行** 时，编辑区会切换到它。

世界和电路通过画布上的元件连接起来：

- **世界从电路读取的内容：** 每个直流电机或减速电机的驱动值，从 -1 到 1，通过驱动它的任何元件读取（L293D、晶体管、开发板板载驱动器）；每个舵机的角度；每个 LED 是否点亮以及亮度如何。
- **世界写入电路的内容：** 每个传感器会测量到的值。循迹传感器获得其下方地面的反射率，超声波传感器（URM09、URM37 或 HC-SR04）获得其正前方最近障碍物的距离，MPU6050 获得机器人的加速度和转向速率。

固件读取这些传感器的方式与读取真实传感器完全相同，使用 `digitalRead()`、`pulseIn()` 或 I2C，因此你在世界中测试的代码就是烧录到机器人上的代码。世界还运行在开发板的模拟时钟上：如果你的电脑运行仿真比实时慢，机器人也会随之变慢，并且仍然与 `millis()` 保持一致。

世界有两种类型：

- **套件的场景。** 机器人、赛道、墙壁、箱子和斜坡以数据形式声明，带有物理、传感器、3D 和 2D 视图以及编辑器。本文大部分内容都是关于这种类型。
- **自由页面。** 任何带有自己 three.js 场景的 HTML 页面：房间里的无人机、行走的机器人、屏幕就是真实屏幕的设备 3D 模型。文章最后一部分会介绍它。

## 从你自己的电路开始

每个带有开发板的项目在画布标题栏中都有一个 **3D** 按钮，位于开发板选择器旁边。

![编辑器上方的 3D 世界介绍："把你的电路放进 3D 世界"，三个步骤，创建、运行和让它成为你的，一排可供起步的示例机器人，以及按钮为此电路创建世界、用 Velxio AI 构建和复制 AI 提示](/blog/blog-shots/features/3d-world/intro.webp)

1. 打开你的项目并按下 **3D**。没有世界的项目会显示介绍。
2. 按下 **为此电路创建世界**。Velxio 读取画布并将起始场景写入新的 `world.html`：
   - 电机变成一个机器人，两个轮子，或者有三个或更多电机时，四个轮子；
   - 如果机器人有循迹传感器，它会从一圈黑色胶带开始；
   - 如果它只有距离传感器，它会得到一些箱子和一个圆柱体来避开；
   - 没有电机的舵机变成桌子上的机械臂；
   - DFRobot Maqueen 开发板会得到它自己的机器人，位于 DFRobot 的赛道地图上。
3. 按下 **运行**。

<video src="/blog/blog-shots/features/3d-world/maqueen-created.mp4" poster="/blog/blog-shots/features/3d-world/maqueen-created-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="一键从电路创建的世界。上方，一个 DFRobot Maqueen Lite 机器人在 3D 中沿着 DFRobot 赛道地图的线行驶。下方，它来自的电路：Maqueen Lite 板上的 BBC micro:bit V2，以及其 MicroPython 程序的串口监视器" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

上面的视频是 DFRobot Maqueen Lite 的循迹示例，一个原本没有世界的项目。一键 **为此电路创建世界**，再一键 **运行**，机器人就在沿着赛道行驶。程序没有改变。

起始场景根据电机名称（`left`、`right`、`izq`、`der`，或 L 或 R 标签）来决定哪个是左电机、哪个是右电机，如果名称无法判断，则根据它们在画布上的顺序。如果机器人转向错误，在编辑器中修正它，如下一节所示。

## 用编辑器搭建场景

按下 **编辑**，即世界工具栏中的铅笔图标。

| 要做的事 | 操作方法 |
|---|---|
| 添加物体 | **添加**，然后从菜单中选择 |
| 选择物体 | 点击它：其面板会在右侧打开 |
| 移动它 | 在地垫上拖动它 |
| 旋转它 | 拖动白色旋钮，或按 **Q** 和 **E** |
| 微调它 | 方向键（配合 **Shift** 进行更大步进） |
| 复制或删除它 | **Ctrl+D**、**Delete**，或其面板中的按钮 |
| 撤销和重做 | **Ctrl+Z** 和 **Ctrl+Y** |

**添加** 菜单包含：

| 分组 | 物体 |
|---|---|
| 机器人 | 2WD 机器人、4WD 机器人、坦克机器人（Devastator）、Maqueen Lite、Maqueen Plus、机械臂 |
| 黑色胶带赛道 | 环形、椭圆形、8 字形、直线 |
| 障碍物 | 箱子、墙、圆柱体 |
| 地形 | 斜坡、桥、小山 |
| 地垫 | 地垫设置：其大小、颜色和网格 |

每个物体的面板都会列出其尺寸和位置：X、Y 和旋转，以厘米和度为单位，因此你可以输入精确值而不是拖动。更改会随着你的操作保存到 `world.html` 中，无需重新加载世界，并且在你编辑时仿真会继续运行。再次按下 **编辑** 即可离开编辑器。

![场景编辑器中选中了一堵墙：添加菜单中的墙在地垫上，其面板显示长度 60 厘米、宽度 2 厘米、高度 10 厘米、X、Y、旋转和颜色，以及复制和删除按钮](/blog/blog-shots/features/3d-world/wall-panel.webp)

### 将机器人连接到电路

机器人只会在你给它的电机驱动下移动，并且只向你给它的传感器提供数据。选择机器人，然后从你的画布上的元件中挑选：

![编辑器中机器人的面板：底盘"2 个轮子 + 万向轮"；电机，左电机 L 和右电机 R，每侧都有一个反向复选框；传感器，循迹、距离设为声呐、声呐舵机和 IMU](/blog/blog-shots/features/3d-world/robot-panel.webp)

| 字段 | 选择什么 |
|---|---|
| **底盘** | 2 个轮子加万向轮、4 个轮子、像 DFRobot Devastator 那样的履带，或 Maqueen Lite 或 Plus |
| **电机：左和右** | 每侧一个或两个电机。一侧跟随其电机的平均驱动值 |
| **反向** | 勾选接线或安装方向相反的一侧 |
| **循迹** | 循迹传感器，从前部从左到右，最多五个 |
| **距离** | 前保险杠上的超声波传感器 |
| **声呐舵机** | 转动距离传感器的舵机：0 度朝右，90 度朝前，180 度朝左 |
| **IMU** | 底盘上的 MPU6050 |

机械臂则使用四个舵机：底座、肩部、肘部和夹爪。面板中列出但你的画布上没有的元件会标记为"不在电路中"，场景在没有它的情况下仍可正常工作。

机器人具有其所模仿套件的尺寸和速度：

| 底盘 | 机身 | 全速驱动速度 | 可攀爬高度 |
|---|---|---|---|
| 2WD 机器人 | 15 x 10.5 厘米 | 0.55 米/秒 | 1 厘米 |
| 4WD 机器人 | 20 x 11.5 厘米 | 0.61 米/秒 | 1.5 厘米 |
| 坦克机器人（Devastator） | 22.5 x 22 厘米 | 0.36 米/秒 | 3 厘米 |
| Maqueen Lite | 8.5 x 8.1 厘米 | 0.36 米/秒 | 0.6 厘米 |
| Maqueen Plus | 10.6 x 9.9 厘米 | 0.37 米/秒 | 0.7 厘米 |

机器人会撞上箱子、墙壁、圆柱体、地垫边缘以及彼此而停下，并且会驶过任何不高于其攀爬高度的物体。在斜坡上，它们会沿坡面爬升并随之俯仰。

### 从任意角度观察

- **3D** 和 **2D**：2D 视图从上方绘制场景，无需显卡即可工作。
- **相机**：环绕（拖动以旋转）、跟随机器人，或从上方观察；**适配地垫** 会框住整个场景。
- **重置** 将机器人放回它们开始的位置。
- 世界栏中的全屏按钮会让世界占据整个窗口。按 Esc 返回。

## world.html 中的场景

在编辑器背后，场景是 `world.html` 中的一段 JSON。打开世界的 **HTML** 标签页即可阅读它或手动修改；停止输入片刻后，世界会重新加载。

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

- 单位是米和度。垫子以原点为中心：x 轴向右，y 轴远离你，旋转为逆时针方向。
- 每个对象都有一个唯一的 `id`、位置 `x` 和 `y`，以及可选的 `rot`、`color` 和 `label`。
- 机器人的 `bind` 通过 id 指定画布上的部件：`left` 和 `right` 接受电机列表，`line` 从左到右接受循迹传感器，`sonar`、`sonarServo` 和 `imu` 各接受一个部件。
- 其他类型包括 `track`（`loop`、`oval`、`figure8` 或 `line`）、`box`、`wall`、`cylinder`、`ramp`（`wedge`、`bridge` 或 `hill`）以及 `arm`。

一个场景最多容纳 200 个对象。`bind` 中电路里不存在的 id 会被忽略，因此删除部件永远不会破坏世界。上一篇文章中的迷宫就是这样搭建的：16 面墙、一块作为终点的胶带垫，以及一个两轮机器人。

## 编写自由世界

当套件无法绘制你所需的内容时，`world.html` 可以是任意网页。Velxio 会在你的脚本前放置一个小对象 `window.velxio`；它是页面与电路之间的唯一连接。

<video src="/blog/blog-shots/features/3d-world/free-worlds.mp4" poster="/blog/blog-shots/features/3d-world/free-worlds-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="来自画廊的四个自由世界，加速播放：一个拥有十四个舵机的双足机器人行走，一架四轴飞行器在房间中飞行，一个带有 OLED 脸和舵机耳朵的桌面机器人，以及一个 3D 模型显示真实 ILI9341 屏幕的音乐播放器" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

这四个是来自画廊的自由世界：一个[拥有十四个舵机的双足机器人](https://velxio.dev/example/esp32-biped-humanoid-3d?utm_source=blog&utm_campaign=3d-world)，其行走由关节角度计算得出；一架[四轴飞行器](https://velxio.dev/example/esp32-quadcopter-room-3d?utm_source=blog&utm_campaign=3d-world)，其飞控读取 MPU-6050 和三个距离传感器；一个[桌面机器人](https://velxio.dev/example/esp32-desk-robot-3d?utm_source=blog&utm_campaign=3d-world)，通过运动传感器、光传感器和 DHT22 感知房间；以及一个[音乐播放器](https://velxio.dev/example/esp32-music-player-3d?utm_source=blog&utm_campaign=3d-world)，其 3D 模型显示固件绘制的 ILI9341 屏幕。

自由世界与电路的交互方式如下：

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

三条规则让世界正常运作：

1. **按仿真时间移动物体。** 累加 `f.dt` 并以固定步长推进物理；用 `requestAnimationFrame` 绘制，但绝不要按墙钟时间移动任何东西。
2. **仅在 `f.running` 为 true 时移动**，并在 `reset` 时将所有内容恢复到初始状态。
3. **仅在传感器值变化时写入**，并从场景中测量它：在循迹传感器下方采样地面，为距离传感器投射射线。

页面在沙箱中运行，无法访问 Velxio 的 API、你的账户或你的 cookie。脚本从 jsDelivr、cdnjs、unpkg 和 esm.sh 加载，three.js 就来自那里。

## 让 AI 来编写

你不必自己编写 `world.html`。世界的工具栏提供两种让它被编写的方式：

- **Velxio AI** 会打开助手，并已根据你的电路写好请求。在 Auto 模式下（Maker 计划及以上），它会编写或修改世界，并读取运行中的场景来检查结果。在免费计划中，它提供上一节中的一键入门。
- **复制 AI 提示词** 会复制一份完整的简报，供 ChatGPT、Claude、Gemini 或任何其他聊天工具使用：你的开发板、部件、接线和固件，世界可以读写什么，`velxio` API 以及上述规则。粘贴它，在末尾用任何语言描述你想要的内容（"一个捡起红色方块并放入盒子中的机械臂"），然后将答案粘贴到 **HTML** 标签页并按下 **运行**。

## 需要注意的事项

- **驱动世界的开发板**是 Velxio 在你的浏览器中仿真的那些：Arduino AVR 开发板、Raspberry Pi Pico、ESP32 系列和 STM32 开发板。在运行 Linux 的 Raspberry Pi，或服务器端仿真器上的 ESP32 上，世界中的任何东西都不会移动。
- **3D 需要 WebGL。** 没有它，世界会回退到 2D 视图。
- **物理是刻意简化的：** 轮子不会打滑，传感器没有噪声，碰撞会将机器人推出而不会反弹，机械臂会移动关节但无法搬运物体。
- **声音、触摸、旋钮和开关** 尚未成为世界的一部分。

画廊的 **3D World** 筛选器列出了所有附带世界的示例。打开其中任何一个并按下 **3D** 查看其场景，然后 **编辑** 它，或打开 **HTML** 标签页阅读它是如何制作的。[世界文档](https://velxio.dev/docs/worlds/overview/) 包含完整的场景格式和 API。
