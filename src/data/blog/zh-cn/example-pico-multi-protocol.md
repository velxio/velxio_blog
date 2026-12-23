---
author: Velxio
pubDatetime: 2026-06-15T05:02:48Z
title: "Pico 多协议演示：RP2040 上的串行、I2C、SPI 与 ADC"
translationKey: example-pico-multi-protocol
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - rp2040
  - i2c
  - spi
  - adc
  - 串行
  - 多协议
  - arduino
description: "一份全面的教程，演示如何在 Raspberry Pi Pico 上使用 Velxio 模拟器实现串行、I2C、SPI 和 ADC 通信。包含电路讲解、代码分析和调试技巧。"
ogImage: "/blog/blog-shots/examples/pico-multi-protocol/circuit-2026-12.webp"
---
## 引言

欢迎来到 **Pico 多协议演示**！在本教程中，我们将探索如何让 Raspberry Pi Pico (RP2040) 同时通过多种协议进行通信：**串行**、**I2C**、**SPI** 和 **ADC**。这是一个高级示例，汇集了嵌入式开发的几项关键技能。我们将在 Velxio 模拟器中搭建电路、编写代码，并逐步讲解每个部分。

![Velxio 模拟器画布上的 pico-multi-protocol 电路图](/blog/blog-shots/examples/pico-multi-protocol/circuit-2026-12.webp)

## 电路讲解

让我们来看看组件和接线。该电路使用了一块 Raspberry Pi Pico、几个外设和一根跳线：

- **DS3231 时钟模块 (rtc1)**：地址为 **0x68** 的 I2C 实时时钟 (RTC)。SDA 连接到 **GP4**（蓝色导线），SCL 连接到 **GP5**（橙色导线）。VCC 接 3V3，GND 接 GND。
- **24C01 EEPROM (eeprom1)**：地址为 **0x50** 的 128 字节 I2C 存储芯片。它与时钟共用两条信号线：SDA 接 GP4，SCL 接 GP5。VCC 接 3V3，GND 接 GND。地址引脚 A0、A1 和 A2 接 GND，把地址设为 0x50。WP（写保护）也接 GND，这样才允许写入。
- **电位器 (pot-adc)**：信号引脚 (SIG) 通过紫色导线连接到 **A0** (GP26)。VCC 接 3V3，GND 接 GND。
- **绿色 LED (led-gpio)**：阳极 (A) 通过 220 Ω 电阻连接到 **GP25**：绿色导线从 GP25 接到电阻，红色导线再从电阻接到阳极。GP25 是 Pico 内置 LED 的引脚；在画布上，它的导线从 USB 接口处引出。阴极 (C) 接 GND。
- **回环跳线**：一根较短的橙色导线把 **GP19** (MOSI) 和 **GP16** (MISO) 连在一起，因此 SPI 会读回自己发送的数据。

所有元件共享一个公共地（黑色导线）。时钟、EEPROM 和电位器由 3V3 引脚供电（红色导线）。接线很简单：I2C0（GP4 和 GP5）与 SPI0（GP16 和 GP19）用的都是 Pico 的默认引脚，因此代码中无需指定引脚。

## 代码讲解

代码使用 Arduino C++ 编写，并使用了 `Wire` 和 `SPI` 库。让我们逐节分析。

### 设置

```cpp
// Raspberry Pi Pico — Multi-Protocol Demo
// Tests Serial, I2C, SPI, and ADC all together

#include <Wire.h>
#include <SPI.h>

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.begin(115200);
  delay(500);

  Serial.println("==============================");
  Serial.println(" Pico Multi-Protocol Demo");
  Serial.println("==============================");
  Serial.println();
```

我们首先初始化内置 LED 和串行通信，波特率设为 **115200**。延迟是为了给串行监视器连接留出时间。

### 1. I2C 扫描器

```cpp
  // ── 1. I2C Scanner ──
  Wire.begin();
  Serial.println("[I2C] Scanning bus...");
  int found = 0;
  for (byte addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {
      found++;
      Serial.print("  Found device at 0x");
      if (addr < 16) Serial.print('0');
      Serial.println(addr, HEX);
    }
  }
  Serial.print("  Total devices: ");
  Serial.println(found);
  Serial.println();
```

这段代码扫描所有可能的 I2C 地址（1-126），并报告任何响应的设备。在这个电路中，它会找到两个设备：**0x50** (EEPROM) 和 **0x68** (RTC)。EEPROM 是 Velxio 的自定义芯片，需要登录账户才能编译：未登录时，扫描器只会找到 0x68 的时钟，下面的 EEPROM 测试也不会打印结果。

### 2. I2C EEPROM 读写

```cpp
  // ── 2. I2C EEPROM R/W ──
  Serial.println("[I2C] EEPROM test at 0x50...");
  Wire.beginTransmission(0x50);
  Wire.write(0x00);  // register 0
  Wire.write(0x42);  // data
  Wire.endTransmission();
  delay(5);

  Wire.beginTransmission(0x50);
  Wire.write(0x00);
  Wire.endTransmission();
  Wire.requestFrom(0x50, 1);
  if (Wire.available()) {
    byte val = Wire.read();
    Serial.print("  Wrote 0x42, Read 0x");
    Serial.print(val, HEX);
    Serial.println(val == 0x42 ? " — OK" : " — FAIL");
  }
  Serial.println();
```

我们将值 **0x42** 写入地址为 **0x50** 的 EEPROM 的寄存器 0，然后读回以验证。如果两个值一致，该行以 **OK** 结尾。这测试了基本的 I2C 读写功能。

### 3. I2C RTC

```cpp
  // ── 3. I2C RTC ──
  Serial.println("[I2C] Reading RTC at 0x68...");
  Wire.beginTransmission(0x68);
  Wire.write(0x00);
  Wire.endTransmission();
  Wire.requestFrom(0x68, 3);
  if (Wire.available() >= 3) {
    byte sec = ((Wire.read() & 0x7F) >> 4) * 10 + (Wire.read() & 0x0F);
    byte min2 = Wire.read();
    (void)sec;
    (void)min2;
    Serial.println("  RTC responded OK");
  }
  Serial.println();
```

这里我们从地址为 **0x68** 的 DS3231 时钟读取时间寄存器。代码读取了三个字节（秒、分钟、小时），但只检查了设备是否响应：读到的数值会被丢弃，也不会显示时间。

### 4. SPI 回环

```cpp
  // ── 4. SPI Loopback ──
  Serial.println("[SPI] Loopback test...");
  SPI.begin();
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE0));
  byte tx = 0xAB;
  byte rx = SPI.transfer(tx);
  Serial.print("  TX: 0x");
  Serial.print(tx, HEX);
  Serial.print("  RX: 0x");
  Serial.println(rx, HEX);
  SPI.endTransaction();
  Serial.println();
```

这执行了一个简单的 SPI 回环测试：发送 **0xAB** 并读回接收到的数据。这根较短的橙色导线把 MOSI (GP19) 和 MISO (GP16) 连在一起，因此字节会原样返回，监视器显示 `TX: 0xAB  RX: 0xAB`。这测试了 SPI 硬件。

### 5. ADC

```cpp
  // ── 5. ADC ──
  Serial.println("[ADC] Reading analog channels...");
  analogReadResolution(12);
  int a0 = analogRead(A0);
  Serial.print("  A0 (GP26): ");
  Serial.println(a0);
  Serial.println();
```

我们将 ADC 分辨率设置为 **12 位**，并从 **A0** (GP26) 读取值。读取电位器滑臂的电压，得到一个介于 0 到 4095 之间的值。旋钮一开始处于最低位置，因此第一次运行会打印 0。在模拟运行时转动旋钮，然后停止并重新运行，就能看到不同的数值：程序只在 `setup()` 中读取一次。

### 6. GPIO 闪烁

```cpp
  // ── 6. GPIO ──
  Serial.println("[GPIO] Blinking LED...");
  for (int i = 0; i < 3; i++) {
    digitalWrite(LED_BUILTIN, HIGH);
    delay(200);
    digitalWrite(LED_BUILTIN, LOW);
    delay(200);
  }
  Serial.println("  3 blinks done");
  Serial.println();

  Serial.println("=== All protocol tests complete ===");
}
```

最后，我们让内置 LED 闪烁三次，表示设置完成。绿色 LED 接在同一个引脚 GP25 上，因此会一起闪烁。

### 主循环

```cpp
void loop() {
  // Heartbeat
  static unsigned long last = 0;
  if (millis() - last >= 3000) {
    last = millis();
    Serial.print("[Heartbeat] ");
    Serial.print(millis() / 1000);
    Serial.println("s");
  }
}
```

主循环每 **3 秒** 打印一次心跳消息，以显示程序仍在运行。

## 关键概念

- **多协议集成**：在一个程序中结合串行、I2C、SPI 和 ADC，教你如何管理多个外设而不产生冲突。
- **I2C 寻址**：理解如何扫描并与特定地址的设备通信。
- **SPI 配置**：设置时钟速度、位序和模式。
- **ADC 分辨率**：使用 `analogReadResolution()` 获得更高精度。
- **串行调试**：使用串行监视器输出实时数据。

## 常见陷阱与调试技巧

- **I2C 上拉电阻**：在实际电路中，SDA 和 SCL 需要上拉电阻，而 Pico 的内部上拉较弱。DS3231 模块自带上拉电阻，单独的 24C01 芯片则没有。如果总线上没有这样的模块，请在每条线与 3.3 V 之间加一个约 4.7 kΩ 的电阻。在 Velxio 中，不画出这些电阻，总线也能工作。
- **SPI 回环**：如果 RX 不是 0xAB，请检查 GP19 (MOSI) 和 GP16 (MISO) 之间的导线。没有这根导线时，模拟器读到 0xFF，而在真实的开发板上，读到的值没有意义。
- **ADC 噪声**：电位器可能有噪声；在滑臂和地之间添加一个电容有助于抑制噪声。
- **串行波特率不匹配**：确保你的串行监视器设置为 **115200 波特**。
- **真实 Pico 上的外接 LED**：真实的 Pico 没有把 GP25 引出到两侧的引脚，它只驱动内置 LED。在面包板上搭建时，请把绿色 LED 接到 GP15 之类的空闲引脚，并在代码中用这个编号代替 `LED_BUILTIN`。

## 建议的扩展

- 添加一个外部 I2C 传感器（例如温湿度传感器）并显示其读数。
- 使用 SPI 控制 OLED 显示屏。
- 实现一个简单的数据记录器，读取 ADC 值并存储在 EEPROM 中。
- 添加一个按钮来触发不同的测试模式。

## 亲自尝试！

准备好实验了吗？在 Velxio 中打开实时示例并运行模拟。你可以修改代码、添加组件，并立即看到结果。

[在 Velxio 上启动 Pico 多协议演示](https://velxio.dev/examples/pico-multi-protocol)

![带有编译和运行控件的 Velxio 编辑器工具栏](/blog/blog-shots/static/editor-toolbar.webp)

![模拟视口上方的 Velxio 画布工具栏](/blog/blog-shots/static/canvas-toolbar.webp)

![按类别浏览部件的 Velxio 组件选择器弹窗](/blog/blog-shots/static/component-picker.webp)

祝你编程愉快！
