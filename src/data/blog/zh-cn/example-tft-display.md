---
author: Velxio
pubDatetime: 2026-05-10T05:01:06Z
title: "在 Velxio 上使用 ILI9341 和 Arduino 驱动彩色 TFT 显示屏"
translationKey: example-tft-display
featured: false
draft: false
tags:
  - arduino
  - tft
  - ili9341
  - spi
  - display
  - animation
  - simulator
description: "在 Velxio 模拟器上使用 Arduino Uno 驱动 ILI9341 TFT 显示屏的逐步指南，包含电路接线、代码详解和弹球动画。"
ogImage: "/blog/blog-shots/examples/tft-display/circuit.webp"
---
## 简介

彩色 TFT 显示屏是为 Arduino 项目添加丰富视觉反馈的绝佳方式。在本教程中，我们将使用 **ILI9341** 240x320 像素显示屏与 Arduino Uno，全部在 Velxio 浏览器内模拟器中完成。你将学习如何通过 SPI 连接显示屏、安装必要的库，并编写代码绘制静态 UI 元素以及动画弹球。无需硬件——只需你的浏览器！

![Velxio 模拟器画布上 TFT 显示屏的电路图](/blog/blog-shots/examples/tft-display/circuit.webp)

## 电路讲解

该电路由 Arduino Uno 和 ILI9341 TFT 显示屏组成。显示屏通过 SPI 通信，因此我们使用以下连接：

- **SCK（串行时钟）** → Arduino 引脚 **13**（橙色线）
- **MOSI（主输出从输入）** → Arduino 引脚 **11**（橙色线）
- **CS（片选）** → Arduino 引脚 **10**（蓝色线）
- **D/C（数据/命令）** → Arduino 引脚 **9**（绿色线）
- **RST（复位）** → Arduino 引脚 **8**（红色线）
- **LED（背光）** → Arduino 引脚 **7**（白色线）

此外，显示屏需要电源（VCC 和 GND），连接到 Arduino 的 5V 和 GND 引脚（未在接线列表中显示，但隐含其中）。背光引脚由数字输出控制以开启显示屏。

![Velxio 组件选择器模态框，按类别浏览零件](/blog/blog-shots/static/component-picker.webp)

## 代码讲解

让我们逐步解析代码。

### 包含文件与引脚定义

```cpp
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>
#include <SPI.h>

#define TFT_CS   10
#define TFT_DC    9
#define TFT_RST   8
#define TFT_LED   7
```

我们包含了 Adafruit GFX 和 ILI9341 库，以及 SPI 库。引脚被定义为与接线匹配的常量。

### 显示屏初始化

```cpp
Adafruit_ILI9341 tft(TFT_CS, TFT_DC, TFT_RST);

void setup() {
  pinMode(TFT_LED, OUTPUT);
  digitalWrite(TFT_LED, HIGH);

  tft.begin();
  drawStaticUI();
}
```

我们使用控制引脚创建了一个显示屏对象。在 `setup()` 中，通过将引脚 7 设为 HIGH 来开启背光，然后初始化显示屏并绘制静态用户界面。

### 静态 UI 绘制

```cpp
void drawStaticUI() {
  tft.fillScreen(BG_COLOR);

  // 标题
  tft.setTextSize(3);
  tft.setTextColor(tft.color565(255, 220, 0));
  tft.setCursor(20, 10);
  tft.print("VELXIO TFT");

  // 副标题
  tft.setTextSize(2);
  tft.setTextColor(tft.color565(180, 180, 255));
  tft.setCursor(30, 50);
  tft.print("ILI9341 Demo");

  // 调色板条
  tft.fillRect(10, 82, 70, 18, tft.color565(220, 50, 50));
  tft.fillRect(85, 82, 70, 18, tft.color565(50, 200, 50));
  tft.fillRect(160, 82, 70, 18, tft.color565(50, 100, 240));

  // 运动场边框
  tft.drawRect(FX, FY, FW, FH, tft.color565(80, 80, 130));
}
```

该函数用深蓝色背景填充屏幕，以不同颜色和大小打印标题和副标题，绘制三个彩色矩形作为调色板，并勾勒出球将弹跳的运动场区域。

### 弹球动画

```cpp
int ballX = 120, ballY = 200;
int ballDX = 3, ballDY = 2;
const int BALL_R = 10;

const int FX = 5, FY = 110, FW = 230, FH = 200;

void loop() {
  // 擦除旧球
  tft.fillCircle(ballX, ballY, BALL_R, BG_COLOR);

  // 更新位置
  ballX += ballDX;
  ballY += ballDY;

  // 在场地边界反弹
  if (ballX < FX + BALL_R + 1 || ballX > FX + FW - BALL_R - 1) ballDX = -ballDX;
  if (ballY < FY + BALL_R + 1 || ballY > FY + FH - BALL_R - 1) ballDY = -ballDY;

  // 绘制球
  tft.fillCircle(ballX, ballY, BALL_R, tft.color565(255, 140, 0));

  delay(30);
}
```

在 `loop()` 中，我们通过用背景色在当前球位置绘制一个圆形来擦除旧球，通过添加速度分量更新其坐标，检查与运动场边界的碰撞（必要时反转方向），然后用橙色绘制球。30 毫秒的延迟创建了平滑的动画。

![Velxio Monaco 编辑器中 TFT 显示屏的源代码](/blog/blog-shots/examples/tft-display/code.webp)

## 关键概念

- **SPI 通信**：ILI9341 使用 SPI 进行高速数据传输。SCK、MOSI、CS 和 D/C 引脚至关重要。
- **Adafruit GFX 库**：提供绘图原语，如 `fillScreen`、`fillRect`、`drawRect`、`fillCircle` 和文本渲染。
- **颜色格式**：`color565(r,g,b)` 函数将 8 位 RGB 转换为显示屏使用的 16 位 565 格式。
- **双缓冲（模拟）**：我们每帧擦除并重绘球。对于更复杂的动画，考虑使用帧缓冲。

## 常见陷阱与调试技巧

- **引脚分配错误**：请仔细检查你的 #define 是否与实际接线匹配。不匹配可能导致无显示或输出乱码。
- **缺少库**：代码需要 **Adafruit GFX Library** 和 **Adafruit ILI9341** 两个库。在 Velxio 中，你可以通过库管理器添加它们。

![库管理器模态框，显示 TFT 显示屏使用的库](/blog/blog-shots/examples/tft-display/libraries.webp)

- **背光关闭**：如果显示屏看起来暗，请确保 LED 引脚设为 HIGH。在 Velxio 中，背光是模拟的，但代码仍然控制它。
- **SPI 冲突**：如果添加其他 SPI 设备，请确保它们有唯一的 CS 引脚，并且不会同时被选中。
- **动画缓慢**：对于简单的球，`delay(30)` 是合适的。如需更快的更新，请减少延迟或优化绘图。

## 建议的扩展

- **添加触摸输入**：ILI9341 可以与触摸控制器（例如 XPT2046）配对，创建交互式按钮。
- **显示传感器数据**：读取温度传感器并在屏幕上显示数值。
- **游戏开发**：将弹球变成乒乓球游戏，用电位器控制挡板。
- **位图图像**：使用 `drawBitmap` 显示自定义图形或精灵。

## 亲自试试吧！

准备好看看效果了吗？在 Velxio 上打开实时示例并运行模拟。你可以编辑代码、更改颜色或调整球速。无需下载，无需设置——只需点击即可学习。

[**在 Velxio 上启动 TFT 显示屏演示**](https://velxio.dev/examples/tft-display)

![Velxio 编辑器工具栏，包含编译和运行控件](/blog/blog-shots/static/editor-toolbar.webp)

祝你玩得开心！
