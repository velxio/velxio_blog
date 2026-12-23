---
author: Velxio
pubDatetime: 2026-06-13T05:02:50Z
title: "Pico SPI 回环测试：验证你的 RP2040 串行通信"
translationKey: example-pico-spi-loopback
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - spi
  - 回环
  - 通信
  - arduino
description: "一份使用 Velxio 浏览器内模拟器在 Raspberry Pi Pico 上构建和测试 SPI 回环的逐步指南，包含电路接线、代码详解和调试技巧。"
ogImage: "/blog/blog-shots/examples/pico-spi-loopback/circuit-2026-12.webp"
---
## 简介

SPI（串行外设接口）是一种同步串行通信协议，广泛用于将微控制器与传感器、显示屏及其他外设连接。在本教程中，我们将使用 Velxio 浏览器内模拟器在 Raspberry Pi Pico 上构建一个简单的 SPI 回环测试。Pico 将通过 SPI0 发送五个字节，一根从 MOSI 引脚到 MISO 引脚的导线会把每个字节立即送回来。这是在转向更复杂项目之前，验证 SPI 硬件和接线是否正常工作的绝佳方式。

![Velxio 模拟器画布上的 pico-spi-loopback 电路图](/blog/blog-shots/examples/pico-spi-loopback/circuit-2026-12.webp)

## 电路详解

让我们看看这个电路中的元件和接线。

### 元件

- **Raspberry Pi Pico**（整个电路的核心）
- **一根跳线**（在模拟器中为橙色），连接 MOSI 引脚（GP19）和 MISO 引脚（GP16）

### 接线

Pico 的 SPI0 引脚映射如下：
- **MOSI（主出从入）**：GP19，物理引脚 25（在 Pico 引脚图上标为 SPI0 TX）
- **MISO（主入从出）**：GP16，物理引脚 21（标为 SPI0 RX）
- **SCK（串行时钟）**：GP18，物理引脚 24，本测试中不接任何东西
- **CS（片选）**：GP17，物理引脚 22，本回环测试中未使用

只需要连接一根导线：橙色的那根（`#ff8800`），从 GP19 到 GP16。两端都在同一块板子上，因此电路不需要其他任何东西，连地线也不需要。

这种简单的设置构成了一个闭环：Pico 从 MOSI 发出的数据会立即经由 MISO 回到它自己。

## 代码详解

以下是 Pico 的完整 Arduino 代码：

```cpp
// Raspberry Pi Pico — SPI Loopback Test
// Sends bytes over SPI0 and reads the loopback response
// Default SPI0 pins: MISO=GP16, MOSI=GP19, SCK=GP18, CS=GP17

#include <SPI.h>

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("=== Pico SPI Loopback Test ===");
  Serial.println("SPI0: MISO=GP16, MOSI=GP19, SCK=GP18");
  Serial.println();

  SPI.begin();
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE0));

  // Send test bytes
  byte testBytes[] = {0x55, 0xAA, 0xFF, 0x00, 0x42};
  int count = sizeof(testBytes);

  Serial.println("Sending bytes and reading loopback:");
  for (int i = 0; i < count; i++) {
    byte rxByte = SPI.transfer(testBytes[i]);
    Serial.print("  TX: 0x");
    if (testBytes[i] < 16) Serial.print('0');
    Serial.print(testBytes[i], HEX);
    Serial.print("  RX: 0x");
    if (rxByte < 16) Serial.print('0');
    Serial.print(rxByte, HEX);
    Serial.print("  ");
    Serial.println(rxByte == testBytes[i] ? "MATCH" : "DIFFER");
  }

  SPI.endTransaction();
  Serial.println();
  Serial.println("SPI test complete.");
}

void loop() {
  delay(10000);
}
```

### 工作原理

1. **串口设置**：我们以 115200 波特率启动串行通信，以便将结果打印到串口监视器。
2. **SPI 初始化**：`SPI.begin()` 初始化 SPI0 外设。`SPI.beginTransaction()` 将总线配置为 1 MHz 时钟速度、MSB 优先数据顺序和 SPI 模式 0（CPOL=0, CPHA=0）。
3. **测试数据**：我们定义了一个包含五个测试字节的数组：`0x55`、`0xAA`、`0xFF`、`0x00` 和 `0x42`。这些涵盖了交替位、全 1、全 0 和混合模式。
4. **回环传输**：对于每个字节，我们调用 `SPI.transfer()`。它在 MOSI 上发送一个字节，同时从 MISO 接收一个字节。由于导线把这两个引脚连在一起，接收到的字节应与发送的字节匹配。
5. **结果显示**：代码以十六进制打印发送（TX）和接收（RX）的字节，以及“MATCH”或“DIFFER”状态。
6. **清理**：`SPI.endTransaction()` 释放 SPI 总线。

运行代码后，串口监视器会显示：

```text
=== Pico SPI Loopback Test ===
SPI0: MISO=GP16, MOSI=GP19, SCK=GP18

Sending bytes and reading loopback:
  TX: 0x55  RX: 0x55  MATCH
  TX: 0xAA  RX: 0xAA  MATCH
  TX: 0xFF  RX: 0xFF  MATCH
  TX: 0x00  RX: 0x00  MATCH
  TX: 0x42  RX: 0x42  MATCH

SPI test complete.
```

## 关键概念

- **SPI 协议**：SPI 是一种全双工同步协议，有一个主设备（Pico）和一个或多个从设备。它使用四根线：MOSI、MISO、SCK 和 CS（片选）。在此回环测试中，只有 MOSI 和 MISO 接了线：Pico 仍会在 GP18 上输出时钟，但没有第二个芯片使用它，也没有需要选中的芯片。
- **回环**：将 MOSI 连接到 MISO 允许主设备接收自己发送的数据。这是验证 SPI 硬件和接线是否正常工作的常见测试。
- **SPI 模式**：模式（0、1、2 或 3）定义了时钟极性和相位。模式 0（CPOL=0, CPHA=0）是最常见的。
- **波特率**：串口监视器波特率（115200）必须与代码中的 `Serial.begin()` 设置一致。

## 常见陷阱与调试技巧

- **引脚映射错误**：代码没有设置 SPI 引脚，因此 `SPI.begin()` 使用 Pico 的默认引脚：MOSI 为 GP19，MISO 为 GP16。在板子上，这两个引脚之间隔着 GP18、GND 和 GP17，接线前请数清引脚。在 Velxio 中，把鼠标停在引脚上就能看到它的名称。
- **缺少接地**：这个电路不需要地线，因为两个引脚在同一块板子上。一旦连接其他设备，就要把它的 GND 与 Pico 的 GND 相连：没有公共地，双方就无法可靠地读取对方的信号。
- **串口监视器无输出**：运行代码时，串口监视器会自动打开，点击画布上方的屏幕图标（**切换串行监视器**）可以显示或隐藏它。代码以 115200 波特率输出，因此请将监视器的速率保持为**自动**，或选择 115200。
- **测试结束后不再有输出**：测试只运行一次。字节在 `setup()` 中发送，而 `loop()` 只是等待。要重复测试，请停止模拟，然后重新运行。
- **回环不工作**：如果某一行显示 DIFFER，说明导线没有把 GP19 和 GP16 连在一起。MISO 上没有任何连接时，Velxio 读到的每个字节都是 0xFF，因此只有 0xFF 那一行显示 MATCH，而且只是巧合。真实的 Pico 在这种情况下通常读到 0x00，因为它的引脚在启动时启用了内部下拉电阻，这时碰巧匹配的就是 0x00 那一行。

## 建议的扩展

- **断开回环**：停止模拟，点击导线并将其删除，然后重新运行代码。现在五行中有四行显示 DIFFER：这就是 MISO 线断开时的样子。
- **使用不同的 SPI 模式**：将 `SPI_MODE0` 改为 `SPI_MODE1`、`SPI_MODE2` 或 `SPI_MODE3`。五行仍然都显示 MATCH，因为 Pico 用同一个时钟发送和读取。当总线上有另一个芯片时，模式才重要，因为双方必须使用相同的模式。
- **提高时钟速度**：将 `1000000` 改为 `8000000`（8 MHz）或 `16000000`（16 MHz）。导线这么短，字节应该仍然匹配。
- **发送你自己的字节**：在 `testBytes` 中添加数值。`for` 循环也会发送它们，因为 `count` 是由 `sizeof(testBytes)` 得出的。
- **与真实 SPI 设备交互**：用 SPI 传感器（例如温度传感器）替换回环，并读取其数据。

## 亲自尝试

准备好构建这个项目了吗？在 Velxio 中打开实时示例并开始实验：

[**在 Velxio 中打开 Pico SPI 回环**](https://velxio.dev/examples/pico-spi-loopback)

使用 Velxio 编辑器工具栏编译并运行代码，然后打开串口监视器查看结果。画布工具栏允许你缩放和平移电路。如果需要添加元件，请使用元件选择器。

![包含编译和运行控件的 Velxio 编辑器工具栏](/blog/blog-shots/static/editor-toolbar.webp)

![模拟视口上方的 Velxio 画布工具栏](/blog/blog-shots/static/canvas-toolbar.webp)

![按类别浏览元件的 Velxio 元件选择器弹窗](/blog/blog-shots/static/component-picker.webp)

祝你构建愉快！
