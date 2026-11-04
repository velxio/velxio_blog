---
author: Velxio
pubDatetime: 2026-11-04T02:30:00Z
title: "五款可在浏览器中游玩的 ESP32 与 XIAO ESP32-S3 掌机游戏"
translationKey: esp32-handheld-games
featured: true
draft: false
tags:
  - esp32
  - esp32-s3
  - xiao
  - seeed-studio
  - ili9341
  - 游戏
  - 掌机
  - 光线投射
  - 寻路
ogImage: "/blog/blog-shots/projects/esp32-handheld-games/card-wide.webp"
description: "一款第一人称射击游戏、一场空战、一款角色扮演游戏、一款平台跳跃游戏和一款塔防游戏，每一款都是一个单独的 Arduino 草图，运行在配备 ILI9341 屏幕、方向键和两个按钮的 ESP32 或 Seeed XIAO ESP32-S3 上。介绍每款游戏的玩法、绘制方式和逻辑原理、我们测得的帧率，以及如何在没有硬件的情况下在 Velxio 中运行它们中的每一个。"
---

<video src="/blog/blog-shots/projects/esp32-handheld-games/five-games.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/five-games-poster.webp" autoplay loop muted playsinline preload="metadata" width="1288" height="968" aria-label="四款游戏同时运行，录制自模拟屏幕：Sky Duel 中双翼飞机飞越山丘，XIAO Quest 在村庄中，Gear Hop 中机器人跳过砖块，以及 Circuit Defense 中虫子沿着铜线绕过元件墙" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

一块 2.4 英寸的 ILI9341 屏幕、一个由四个轻触按钮组成的方向键，再加上 A 和 B 两个按钮：这就是一台掌上游戏机，而一块 ESP32 足以驱动它。我们为这种布局打造了五款游戏，并将它们放进了 Velxio 的示例库。每一款都是一个单独的 Arduino 草图，每一款都能在你的浏览器中运行：按下 Run 即可游玩，无需开发板、无需屏幕、无需焊接。

| 游戏 | 开发板 | 游戏类型 | Velxio 中的帧率 |
|---|---|---|---|
| [ESP32 Doom](https://velxio.dev/example/esp32-doom?utm_source=blog&utm_campaign=handheld-games) | ESP32 DevKit | 第一人称射击 | 约 18 FPS |
| [Sky Duel](https://velxio.dev/example/xiao-sky-duel?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | 侧视角空战 | 约 29 FPS |
| [XIAO Quest](https://velxio.dev/example/xiao-quest-rpg?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | 俯视角角色扮演 | 约 32 FPS |
| [Gear Hop](https://velxio.dev/example/xiao-gear-hop?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | 横版卷轴平台跳跃 | 约 27 FPS |
| [Circuit Defense](https://velxio.dev/example/xiao-circuit-defense?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | 塔防 | 约 31 FPS |

第一款 Doom 是最早完成的，运行在经典 ESP32 上。其余四款运行在 [Seeed Studio XIAO ESP32-S3](https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/) 上——这是我们合作伙伴 Seeed 推出的拇指大小的开发板——它们共享一个小型引擎。本文将介绍每款游戏的玩法及其内部工作原理。

## 如何在 Velxio 中游玩

1. 从上面的表格中打开任意一款游戏。草图、库和电路会一起加载。
2. 按下 **Run**。Velxio 会编译草图并启动它。草图的首次编译最多需要一分钟；之后会从构建缓存中加载。
3. 每款游戏都以一个自动播放的演示模式开始。按下任意键或按钮即可接管操作。
4. 使用键盘游玩：**方向键**是方向键，**Z** 是 A，**X** 是 B。画布上的每个按钮都会在一个小键帽中显示其对应的按键。你也可以用鼠标点击按钮，按住不放即可保持按下状态。
5. 打开 **Serial** 监视器查看游戏日志：一行 `STAT` 显示帧率，一行 `EVT` 记录每次击杀、升级、拾取和死亡。

Velxio 中的任何轻触按钮都可以通过键盘驱动，不仅限于这些。右键点击一个按钮，使用 **Keyboard control** 卡片：点击它，按下一个键，此后在模拟运行时按住该键即可按下按钮。

模拟器运行的是为真实芯片编译的固件本身：Velxio 在你的浏览器中逐条指令地模拟 ESP32 和 ESP32-S3，并绘制草图发送到 ILI9341 的任何内容。

## 掌机

![Velxio 中的 XIAO ESP32-S3 掌机：左侧是四个黑色按钮组成的方向键，中间是 XIAO，右侧是显示 Gear Hop 的 ILI9341 屏幕，屏幕下方是一个蓝色 B 按钮和一个红色 A 按钮](/blog/blog-shots/projects/esp32-handheld-games/xiao-circuit.webp)

XIAO 只有 11 个 GPIO 引脚，而一块屏幕加六个按钮需要十二个。诀窍在于屏幕不需要它通常的两条线：从来不需要从屏幕读回任何数据，所以 MISO 保持不连接，其复位引脚接到 3.3 V，随开发板一起复位。这样引脚数量就刚好够用。

| XIAO 引脚 | 连接到 | | XIAO 引脚 | 连接到 |
|---|---|---|---|---|
| D8 | 屏幕 SCK | | D0 | 方向键 上 |
| D10 | 屏幕 MOSI | | D1 | 方向键 下 |
| D7 | 屏幕 CS | | D2 | 方向键 左 |
| D9 | 屏幕 D/C | | D3 | 方向键 右 |
| 3V3 | 屏幕 VCC、LED 和 RST | | D4 | A |
| GND | 屏幕 GND、所有按钮 | | D5 | B |

每个按钮将其引脚连接到地。草图通过 `pinMode(pin, INPUT_PULLUP)` 开启芯片的内部上拉电阻，因此按钮未按下时引脚读为 HIGH，按下时读为 LOW。无论是在画布上还是在真实的面包板上，都不需要电阻。Doom 在更大的 ESP32 DevKit 上使用了相同的思路，只是引脚不同（在其下方章节中列出）。

## 为什么选择 XIAO ESP32-S3

四款 XIAO 游戏都先将整幅画面绘制到内存中，然后一次性发送到屏幕。一幅 320 x 240 的画面，每像素两字节，即 153,600 字节，必须存放在一块连续的 RAM 中。

这正是两款芯片的区别所在。我们在每块芯片上运行草图并打印了最大的空闲块：**经典 ESP32 上为 110,592 字节**，**ESP32-S3 上为 278,528 字节**。S3 可以容纳整帧还有余量；经典 ESP32 则不行，这就是为什么 Doom 改为逐列绘制画面（详见下文）。

在模拟器中 S3 也是两者中更快的。在两块开发板上运行相同的帧缓冲基准测试，Velxio 的浏览器内引擎让 ESP32 达到每秒 8100 万到 9000 万条指令，ESP32-S3 达到每秒 9600 万到 1.06 亿条，并且 S3 每秒推送 33 个完整帧，而 ESP32 为 31 个。

## 四款游戏共用一个引擎

四个 XIAO 草图都以相同的 200 行代码开头：引擎。它负责帧缓冲、按钮、少量绘图函数和帧循环。

![共享引擎的一帧：读取六个按钮，更新游戏，绘制到 RAM 中 150 KB 的帧缓冲，以 153,600 字节的一次 SPI 突发发送到屏幕，报告统计信息，然后开始下一帧](/blog/blog-shots/projects/esp32-handheld-games/engine-loop.webp)

绘制到 RAM 中意味着顺序无关紧要。游戏可以先画天空，再画山丘，再画飞机，最后在上面画爆炸效果，而屏幕只会看到最终的画面，因此不会有任何闪烁。发送它只需三次调用 Adafruit ILI9341 库：

```cpp
static void present() {
  tft.startWrite();
  tft.setAddrWindow(0, 0, SCR_W, SCR_H);  // the whole 320 x 240 screen
  tft.writePixels(fb, SCR_W * SCR_H);     // 153,600 bytes in one burst
  tft.endWrite();
}
```

在 40 MHz 下，这 153,600 字节在 SPI 线上大约需要 31 毫秒，因此仅传输本身就设定了接近每秒 30 帧的上限。帧的其余部分——游戏逻辑和绘制——必须挤进剩余的时间里，这就是为什么绘图函数都很简单：填充矩形、线条、圆形、使用 Adafruit GFX 自带的 5 x 7 字体绘制文本，以及精灵。

精灵以文本形式编写，每个字符代表一个像素，`.` 表示透明像素，其余使用一个 128 项的调色板。这是 Gear Hop 中的机器人：

```cpp
"........a.......",
"....mmmmmmmm....",
"...mMMMMMMMMm...",
"...mMllMMllMm...",   // l = the eyes, light cyan
"...mMllMMllMm...",
"...mMMMMMMMMm...",
"....mmmrrmmm....",   // r = the red mouth
```

这些游戏中的任何内容都不来自图像文件。地图图块、纹理和效果都在开发板启动时由代码绘制到 RAM 中，因此每个草图都是纯文本，你可以在编辑器中阅读和修改。
---

## Sky Duel：带有飞行模型的空战

<video src="/blog/blog-shots/projects/esp32-handheld-games/sky-duel.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/sky-duel-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="从模拟屏幕录制的 Sky Duel：蓝色双翼飞机在山丘上空追逐红色飞机，子弹、爆炸以及不断上升的波次计数器" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

你驾驶一架双翼飞机，飞越一个四屏宽、首尾相连的世界：从右边缘飞出，就会从左边缘回来。一支红色中队在追猎你，高射炮和卡车在地面上严阵以待，每一波都会多一架敌机。

**玩法。** 用方向键指向你想飞的方向，包括斜向；飞机会朝那个方向转向。按住 **A** 发射机枪，轻按 **B** 投下炸弹（每波六枚）。炸弹是摧毁地面目标的唯一方式。顶部的雷达显示整个世界，因此你能找到屏幕外的飞机。

**原理。** 飞机并非以固定速度移动。每一帧草图都会运行一个小型飞行模型：

![Sky Duel 飞行模型，每帧执行一次：以每秒 3.2 弧度朝方向键方向转向，根据爬升角改变速度，低于每秒 50 像素时失速使机头下坠，沿航向移动且世界每 1280 像素环绕一次，触地即被击落](/blog/blog-shots/projects/esp32-handheld-games/flight-model.webp)

速度会逐渐趋向巡航值，但爬升会消耗速度，俯冲则会获得速度，且与角度成正比。长时间垂直拉升，飞机就会降到失速速度以下：机头会自行朝地面下坠，你必须俯冲才能重新飞起来。敌方飞行员也使用相同的模型，同样会失速，这正是它成为空战而非打靶游戏的原因。

飞机是一个朝右的 16 x 16 精灵图。启动时，草图将它旋转成 32 个朝向并全部存储，朝左的那些则进行镜像，以免飞机倒着飞。绘制一架飞机就变成了一次查表，在屏幕上放大两倍。敌人会朝你前方的一点转向，当你在它们枪口前方时开火，并在近距离交错后脱离，以免撞上你。

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-sky-duel"
          title="实时模拟：XIAO ESP32-S3 上的 Sky Duel" loading="lazy" allowfullscreen></iframe>
</div>

## XIAO Quest：一款小型 RPG

<video src="/blog/blog-shots/projects/esp32-handheld-games/xiao-quest.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/xiao-quest-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="从模拟屏幕录制的 XIAO Quest：长老在村庄里给予钥匙，走进森林，以及与史莱姆和狼的回合制战斗" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

一位英雄、一个村庄、一片森林和一个洞穴。喷泉旁的长老告诉你，暗影之王把村庄的水晶带进了古老的洞穴，并给了你打开挡路大门的钥匙。在森林和洞穴中，怪物会袭击你，你与它们进行回合制战斗。

**玩法。** 用方向键行走。**A** 与人交谈、阅读告示、打开宝箱并确认；**B** 显示你的属性和物品。喷泉会治疗你，商人以 10 金币出售药水，三个宝箱里分别装着两瓶药水、一把铁剑和一枚银戒指。在战斗中，用方向键选择并用 **A** 确认：攻击、施放火焰（消耗 3 MP，双倍伤害，无视防御）、喝药水或逃跑。

**原理。** 游戏是一个小型状态机。每个状态都有自己的输入处理和绘制逻辑，以下是推动它从一个状态转到另一个状态的事件：

![XIAO Quest 的状态：演示中按任意键开始游戏；行走时在某人附近按 A 进入对话，在最后一页按 A 返回；在森林或洞穴中每走一步有九分之一的概率遭遇战斗，0.6 秒后进入战斗；战斗胜利或逃跑后返回行走，失败则进入倒下画面并返回村庄；与暗影之王对话开始 Boss 战，击败他则进入结局](/blog/blog-shots/projects/esp32-handheld-games/rpg-states.webp)

三张地图都是 20 x 14 个 16 像素的图块，在草图中以字符串形式编写，每个字符代表一个图块：`#` 是树，`~` 是水，`=` 是小路，`K` 是锁住的大门。英雄一次移动一个图块，并在 0.16 秒内于图块之间滑动，因此移动感觉流畅，但碰撞保持简单：一步要么允许，要么不允许。

战斗使用小型整数公式。一次攻击造成你的攻击力加上 0 到 3 的随机值，再减去敌人的防御力。经验带来等级提升，每升一级都会增加生命、魔法、攻击和防御。洞穴是黑暗的：绘制地图后，草图会将距离英雄 50 到 70 像素之间的每个像素调暗到一半亮度，更远的调暗到四分之一，因此你随身带着一盏灯笼。逐像素计算距离使帧率从约 27 降到 16。改为每行计算一次，即一个亮区、一个暗区和一个黑暗的其余部分，帧率则回到约 22。

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-quest-rpg"
          title="实时模拟：XIAO ESP32-S3 上的 XIAO Quest" loading="lazy" allowfullscreen></iframe>
</div>

## Gear Hop：一款平台跳跃游戏

<video src="/blog/blog-shots/projects/esp32-handheld-games/gear-hop.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/gear-hop-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="从模拟屏幕录制的 Gear Hop：机器人在砖砌台阶上奔跑跳跃，收集齿轮并踩踏甲虫" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

一个小机器人穿过两个关卡收集齿轮。甲虫在地面上行走，无人机在空中漂浮，有些地板布满尖刺，最宽的缺口只能通过移动平台跨越。到达每个关卡尽头的旗帜。

**玩法。** 用 LEFT 和 RIGHT 行走，按住 **B** 奔跑，按 **A** 跳跃。按住 A 更久可以跳得更高。落在敌人身上可以踩踏它，从下方跳入 **?** 方块可以敲出一个齿轮。你有三颗心；尖刺和敌人各扣一颗，掉进坑里也会扣一颗。

**原理。** 关卡是 128 x 14 个图块，由一个小脚本生成并以字符串形式粘贴到草图中。机器人是一个 10 x 14 像素的盒子，每一帧它分两步移动：先横向移动，若最终陷入墙内则被推回；再纵向移动，落在地面、单向木板或移动平台上，或者撞到方块上碰头。将两个轴分开处理，正是防止机器人粘在墙上或滑过角落的关键。

三条小规则让跳跃手感恰到好处。在落地前最多 0.12 秒内按下的跳跃，在机器人触地时仍会执行（跳跃缓冲）。在走出平台边缘后最多 0.08 秒内按下的跳跃仍然有效（土狼时间）。提前松开 A 会削减上升速度，这就是按住按键能跳得更高的原因。两层山丘分别以摄像机速度的五分之一和不到一半的速度滚动，为场景带来纵深感。

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-gear-hop"
          title="实时模拟：XIAO ESP32-S3 上的 Gear Hop" loading="lazy" allowfullscreen></iframe>
</div>

## Circuit Defense：电路板上的塔防

<video src="/blog/blog-shots/projects/esp32-handheld-games/circuit-defense.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/circuit-defense-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="从模拟屏幕录制的 Circuit Defense：零件沿一条线放置在电路板和铜走线上，虫子连同铜走线一起绕开它们重新寻路" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

虫子爬过电路板，朝芯片前进。你在电路板上搭建电子零件来阻止它们：**LED** 向一只虫子发射快速激光，**电容** 向周围所有虫子放电，**线圈** 则让虫子减速。每只到达芯片的虫子都会让芯片损失一点生命值，而一波比一波更强。

**玩法。** 用方向键移动光标。**B** 选择零件，**A** 建造它；对已建造的零件按 A 可升级，最高 3 级。消灭虫子可获得金币，每清完一波还有额外奖励。光标周围的圆圈显示你即将建造的零件的攻击范围。

**原理。** 虫子并不沿固定路线行进。它们在开放的电路板上行走，而你可以用建造的零件来引导它们：电路板上的铜走线始终是它们会走的路线。其背后是广度优先搜索，每次建造后都会重新运行：

![虫子遵循的距离场：每个格子保存它到芯片的步数，围绕着一堵由塔组成的墙计算得出，从入口出发的最短路线绕过墙向下到达芯片](/blog/blog-shots/projects/esp32-handheld-games/bfs-field.webp)

搜索从芯片旁边的格子开始，将它们编号为 0，然后向外扩散：每个已编号格子的空闲邻居都会得到该编号加一。完成后，每个格子都保存着它到芯片的距离，包括由塔组成的墙。站在某个格子上的虫子只需移动到编号更小的邻居即可。无需为每只虫子单独规划路线：一次搜索、260 个格子，就服务于所有虫子。

同样的数字让游戏唯一的规则易于执行：你可以延长路径，但绝不能封死它。当你建造时，草图会放下零件，重新运行搜索并查看入口格子。如果它不再有编号，虫子就无法通过：零件会被移除，游戏显示 THAT BLOCKS THE PATH。

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-circuit-defense"
          title="实时模拟：XIAO ESP32-S3 上的 Circuit Defense" loading="lazy" allowfullscreen></iframe>
</div>

## ESP32 Doom：一款第一人称射击游戏

<video src="/blog/blog-shots/projects/esp32-doom/gameplay.mp4" poster="/blog/blog-shots/projects/esp32-doom/gameplay-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="从模拟屏幕录制的 Doom 游戏画面：一个机器人走向并倒在爆能枪下，史莱姆喷吐绿色酸液，玩家被击中时屏幕闪红，以及一次弹药拾取" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

五款游戏中最古老的一款运行在经典的 ESP32 DevKit 上。你在贴图墙壁的迷宫中行走，射击追逐你的机器人和喷吐酸液的史莱姆，打开门，拾取医疗包和弹药，并清完一波又一波。

**玩法。** 方向键行走和转向，**A** 开火（按住可自动开火），**B** 打开你面前的门，按住 B 同时按左或右可横向移动。引脚与 XIAO 游戏不同：上在 GPIO 32，下 33，左 25，右 15，A 在 22，B 在 21，屏幕接在 ESP32 的 VSPI 总线上（SCK 18、MOSI 23、MISO 19、CS 5、D/C 2、RST 4）。

**原理。** Doom 是一个光线投射器，即《德军总部 3D》（1992）所用的技术：对屏幕的每一列，它从玩家向 20 x 20 的网格地图发射一条射线，并在第一堵墙处停止。距离决定了墙切片绘制的高度。由于经典 ESP32 没有空间容纳完整的一帧，草图在 200 像素的缓冲区中逐列构建，地板、天花板、墙壁、敌人、武器和效果都已合成好，然后一次性发送：

![Doom 单列的步骤：投射射线，填充天花板和地板，绘制墙切片，添加精灵，添加准星和武器，应用色调和文字，然后通过 SPI 发送该列。320 列构成每帧 128,000 字节](/blog/blog-shots/projects/esp32-doom/frame-pipeline.svg)

机器人径直朝你走来，每秒用爪子造成 5 点生命值伤害；史莱姆保持距离并喷吐酸液，造成 7 点伤害。只要没有更近的墙，一发子弹就会击中准星下最近的敌人。每清完一个敌人，下一波就会多出两个敌人，速度稍快、也稍强一些。

![Doom 地图：一个 20 x 20 的网格，顶部是红砖房间和科技房间，中间是开阔大厅，底部是两扇门后由青铜墙壁围成的区域，带有编号的敌人出生点、医疗包和弹药箱](/blog/blog-shots/projects/esp32-doom/map.svg)

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/esp32-doom"
          title="实时模拟：ILI9341 屏幕上的 ESP32 Doom" loading="lazy" allowfullscreen></iframe>
</div>

## 帧率

我们在服务器的无头 Chrome 浏览器中，在 velxio.dev 上对每款游戏各游玩了约一分钟进行测量。

| 游戏 | 草图报告值（中位数，范围） | 实时每秒帧数 |
|---|---|---|
| ESP32 Doom | 17.6（13 至 24） | 16.1 |
| Sky Duel | 28.9（23 至 38） | 27.2 |
| XIAO Quest | 32.2（21 至 39） | 30.8 |
| Gear Hop | 27.0（21 至 35） | 23.4 |
| Circuit Defense | 31.3（23 至 40） | 29.4 |

每款游戏有两个数字。第一个是游戏本身在串口监视器上报告的，来自芯片自己的 `millis()`：模拟板卡的帧率。第二个是浏览器在每秒钟实时内实际显示的帧数。当运行模拟的计算机无法让模拟芯片保持全速时，两者就会不同；此时模拟时间会比墙上的时钟走得稍慢一些。你自己的数字取决于你的计算机。

XIAO 游戏的帧率接近 Doom 的两倍。部分原因在于工作量：光线投射器要投射 320 条射线，并逐像素计算地板和天花板。部分原因在于传输：每帧一次突发传输，而不是 320 次小传输，每次都有自己的地址窗口。

## 打造属于你自己的版本

每款游戏都是一个草图，代码按块组织：引擎、美术、游戏状态、更新和绘制。以下是一些只需一分钟的改动：

- **Sky Duel：** 修改 `fly()` 中的巡航速度（125）或失速速度（50），感受飞机如何变化。
- **XIAO Quest：** 地图是 `MAP_V`、`MAP_F` 和 `MAP_C` 中的字符串；怪物的数值在 `FOES` 表中。
- **Gear Hop：** 跳跃强度是 `movePlayer()` 中的 `-335`，重力是 `950`；试试月球模式。
- **Circuit Defense：** 向 `TW_NAME`、`TW_COST` 和 `updateTowers()` 添加第四种零件。
- **Doom：** `MAP_SRC` 是 20 个由 20 位数字组成的字符串；每个数字是一种墙壁贴图，9 表示门。

编辑后按 Run，Velxio 会编译改动过的草图，因此你可以改一个数字，几秒钟后就能看到结果。当它按你喜欢的方式运行时，同一个草图就能在真实的 XIAO ESP32-S3 上运行，配上 ILI9341 和按上述方式接线的六个按钮。

[打开示例库](https://velxio.dev/examples?utm_source=blog&utm_campaign=handheld-games)
