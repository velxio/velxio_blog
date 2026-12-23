---
author: Velxio
pubDatetime: 2026-06-12T05:02:44Z
title: "Pico I2C EEPROM 读写：在浏览器中模拟非易失性存储器"
translationKey: example-pico-i2c-eeprom-rw
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - eeprom
  - arduino
  - 模拟
  - 嵌入式
description: "一份逐步指南，教你如何在 Velxio 中使用 Raspberry Pi Pico 模拟 I2C EEPROM 读写操作，包括电路连接、代码详解和调试技巧。"
ogImage: "/blog/blog-shots/examples/pico-i2c-eeprom-rw/circuit-2026-12.webp"
---
## 引言

你是否曾想过存储那些断电后依然保留的数据？在嵌入式系统中，EEPROM（电可擦可编程只读存储器）是非易失性存储的首选。今天，我们将使用 Raspberry Pi Pico 模拟 I2C EEPROM 的读写操作——这一切都在你的浏览器中通过 Velxio 完成！无需任何硬件。

我们将向 EEPROM 写入几个字节，再读取回来，并验证它们是否匹配。在此过程中，你将学习 I2C 协议、Wire 库以及如何调试串口输出。让我们开始吧！

## 电路详解

在 Velxio 中打开示例，你会在画布上看到电路。主要组件包括：

- **Raspberry Pi Pico**（微控制器）
- **24C01 EEPROM**（存储芯片）：可存储 128 个字节，在 I2C 总线上以地址 `0x50` 响应

![pico-i2c-eeprom-rw 在 Velxio 模拟器画布上的电路图](/blog/blog-shots/examples/pico-i2c-eeprom-rw/circuit-2026-12.webp)

### 接线详情

| 来自                    | 连接到     | 导线颜色       |
|-------------------------|------------|----------------|
| Pico GP4                | EEPROM SDA | 蓝色 (#2196f3) |
| Pico GP5                | EEPROM SCL | 橙色 (#ff9800) |
| Pico 3V3                | EEPROM VCC | 红色 (#ff0000) |
| Pico GND.1              | EEPROM GND | 黑色 (#000000) |
| EEPROM A0、A1、A2 和 WP | EEPROM GND | 黑色 (#000000) |

GP4 和 GP5 是 `Wire` 库在 Pico 上默认使用的引脚：SDA 传输数据，SCL 传输时钟。最后一行表示四根导线，每个引脚一根；在画布上，它们沿芯片边缘重叠在一起。

> **注意：** A0、A1 和 A2 决定芯片 I2C 地址的最低三位：三个引脚都接 GND 时，地址为 `0x50`。WP 是写保护引脚：接 GND 时允许写入。

## 代码详解

让我们来分解这个 Arduino 代码。代码使用 `Wire` 库通过 I2C 进行通信。

### 包含头文件和定义

```cpp
// Raspberry Pi Pico — I2C EEPROM Read/Write
// Writes data to the 24C01 EEPROM at 0x50 (SDA = GP4, SCL = GP5) and reads it back

#include <Wire.h>

#define EEPROM_ADDR 0x50
```

我们包含 Wire 库，并将 EEPROM 的 I2C 地址定义为 `0x50`。这就是 A0、A1 和 A2 都接 GND 时 24C01 的地址。

### 辅助函数

```cpp
void eepromWrite(byte memAddr, byte data) {
  Wire.beginTransmission(EEPROM_ADDR);
  Wire.write(memAddr);
  Wire.write(data);
  Wire.endTransmission();
  delay(5);  // EEPROM write cycle
}

byte eepromRead(byte memAddr) {
  Wire.beginTransmission(EEPROM_ADDR);
  Wire.write(memAddr);
  Wire.endTransmission();
  Wire.requestFrom(EEPROM_ADDR, 1);
  return Wire.available() ? Wire.read() : 0xFF;
}
```

- **`eepromWrite`**：发送内存地址，后跟数据字节。`delay(5)` 给 EEPROM 留出时间来完成内部写入周期（最长 5 毫秒）。
- **`eepromRead`**：首先发送内存地址（一个“虚拟写入”），然后从 EEPROM 请求一个字节。返回该字节，如果没有可用数据则返回 `0xFF`。

### 初始化

```cpp
void setup() {
  Serial.begin(115200);
  delay(500);
  Wire.begin();
  Serial.println("=== Pico I2C EEPROM Test ===");
  Serial.println();

  // Write 8 bytes
  Serial.println("Writing 8 bytes...");
  byte testData[] = { 0xDE, 0xAD, 0xBE, 0xEF, 0xCA, 0xFE, 0xBA, 0xBE };
  for (int i = 0; i < 8; i++) {
    eepromWrite(i, testData[i]);
    Serial.print("  [");
    Serial.print(i);
    Serial.print("] = 0x");
    if (testData[i] < 16) Serial.print('0');
    Serial.println(testData[i], HEX);
  }
  Serial.println();

  // Read back
  Serial.println("Reading back...");
  int pass = 0;
  for (int i = 0; i < 8; i++) {
    byte val = eepromRead(i);
    Serial.print("  [");
    Serial.print(i);
    Serial.print("] = 0x");
    if (val < 16) Serial.print('0');
    Serial.print(val, HEX);
    if (val == testData[i]) {
      Serial.println(" OK");
      pass++;
    } else {
      Serial.print(" FAIL (expected 0x");
      Serial.print(testData[i], HEX);
      Serial.println(")");
    }
  }

  Serial.println();
  Serial.print("Result: ");
  Serial.print(pass);
  Serial.println("/8 passed");
}
```

- 以 115200 波特率初始化串口，并用 `Wire.begin()` 初始化 I2C 总线。
- 将 8 个字节（`0xDE, 0xAD, 0xBE, 0xEF, 0xCA, 0xFE, 0xBA, 0xBE`）写入地址 0–7。
- 读取每个地址并与原始数据比较。打印“OK”或“FAIL”。
- 最后打印通过的测试数量。

### 主循环

```cpp
void loop() {
  delay(10000);
}
```

无需重复执行任何操作——测试在 `setup()` 中只运行一次。主循环仅用于延迟，以便串口输出保持可见。

## 关键概念

- **I2C 协议**：一种用于微控制器和外设之间通信的两线串行总线（SDA, SCL）。每个设备都有一个唯一地址。
- **Wire 库**：Arduino 内置的 I2C 库。`beginTransmission()`、`write()`、`endTransmission()`、`requestFrom()` 和 `read()` 是其核心函数。
- **EEPROM 寻址**：24C01 可存储 128 个字节，地址为 `0x00` 到 `0x7F`。我们在数据之前写入一个内存地址字节。
- **写入周期延迟**：EEPROM 需要几毫秒来存储数据。`delay(5)` 确保写入操作在下一次操作之前完成。

## 常见陷阱与调试技巧

1. **错误的 I2C 地址**：仔细检查 EEPROM 地址。常见地址为 `0x50` 到 `0x57`（取决于 A0/A1/A2 引脚）。
2. **缺少上拉电阻**：在实际硬件中，SDA 和 SCL 需要上拉电阻（约 4.7kΩ），而 24C01 芯片本身不带上拉电阻：请在 SDA 与 3V3 之间、SCL 与 3V3 之间各接一个。在 Velxio 中，不画这些电阻，总线也能工作。
3. **串口监视器波特率**：确保串口监视器设置为 **115200 波特率**。不匹配会导致乱码。
4. **写入周期时序**：在真实芯片上，如果跳过 `delay(5)`，下一个字节到达时 EEPROM 仍在存储上一个字节，新到的字节就会丢失。模拟的 24C01 会立即存储每个字节，因此在 Velxio 中，有没有这个延迟，测试都能通过。
5. **8 个字节全部显示 FAIL**：EEPROM 没有响应，因此 `eepromRead` 每次都返回 `0xFF`。请检查 SDA 是否接到 GP4、SCL 是否接到 GP5，芯片是否接好电源（3V3 和 GND），以及你是否已登录 Velxio。

## 建议扩展

- **存储和检索传感器数据**：读取温度传感器并将最后的值保存到 EEPROM。
- **添加按钮**：使用按钮触发读取或写入操作。
- **写满整个芯片**：修改代码，写入并检查全部 128 个字节。
- **使用 EEPROM 进行配置**：存储校准值或用户设置。

## 亲自尝试！

准备好实验了吗？在 Velxio 中打开实时示例：

[**启动 Pico I2C EEPROM 读写**](https://velxio.dev/examples/pico-i2c-eeprom-rw)

登录 Velxio（免费账户即可），然后点击编辑器工具栏中的 **运行** 按钮进行编译和模拟。24C01 是自定义芯片，Velxio 只为已登录的用户编译这类芯片：没有账户时，测试会以 `Result: 0/8 passed` 结束。

![带有编译和运行控件的 Velxio 编辑器工具栏](/blog/blog-shots/static/editor-toolbar.webp)

在控制台中观察串口输出。所有 8 个字节都应该与写入时一致：

```text
Reading back...
  [0] = 0xDE OK
  [1] = 0xAD OK
  [2] = 0xBE OK
  [3] = 0xEF OK
  [4] = 0xCA OK
  [5] = 0xFE OK
  [6] = 0xBA OK
  [7] = 0xBE OK

Result: 8/8 passed
```

每次修改代码或点击 **重置** 后，模拟芯片都会变回空白。真实的 24C01 断电后仍会保留数据。

使用画布工具栏进行缩放、平移和检查电路。

![模拟视口上方的 Velxio 画布工具栏](/blog/blog-shots/static/canvas-toolbar.webp)

需要添加更多组件？打开组件选择器浏览零件。

![按类别浏览零件的 Velxio 组件选择器模态框](/blog/blog-shots/static/component-picker.webp)

祝模拟愉快！
