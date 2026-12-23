---
author: Velxio
pubDatetime: 2026-06-10T05:02:37Z
title: "Pico I2C 扫描仪：查找总线上的设备"
translationKey: example-pico-i2c-scanner
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - 扫描仪
  - arduino
  - 通信
  - 仿真
description: "一份使用 Velxio 在 Raspberry Pi Pico 上创建 I2C 扫描仪的分步指南。包含电路接线、代码详解和调试技巧。"
ogImage: "/blog/blog-shots/examples/pico-i2c-scanner/circuit-2026-12.webp"
---
## 简介

I2C（集成电路间总线）是一种流行的通信协议，它仅需两根线（SDA 数据线和 SCL 时钟线）就能让微控制器与传感器、显示屏及其他外设通信。但在原型开发时，你往往不知道新 I2C 设备的确切地址。这时 I2C 扫描仪就派上用场了——它会探测总线上所有可能的地址，并报告哪些设备有响应。

在本教程中，我们将使用 **Velxio** 在线仿真器为 **Raspberry Pi Pico** 构建一个 I2C 扫描仪。你将学习如何把两个 I2C 设备接到同一条总线上，用 Arduino C++ 编写扫描代码，并解读结果。无需硬件，只需浏览器！

![Velxio 仿真器画布上的 pico-i2c-scanner 电路图](/blog/blog-shots/examples/pico-i2c-scanner/circuit-2026-12.webp)

## 电路详解

我们的电路虽简单但富有启发性。扫描仪需要有设备可找，所以两个设备共用一条 I2C 总线：

- **DS3231 时钟（rtc1）**：一个提供日期和时间的实时时钟模块。它的 I2C 地址始终是 **0x68**。
- **24C01 EEPROM（eeprom1）**：一块 128 字节的存储器，断电后数据仍会保留。它的地址引脚 A0、A1 和 A2 都接到 GND，因此地址为 **0x50**。WP（写保护）也接到 GND，所以允许写入。

两个设备接到 Pico 上相同的四个引脚：

- **蓝色导线（SDA）**：从 **GP4** 到每个设备的 SDA 引脚，传输数据。
- **橙色导线（SCL）**：从 **GP5** 到每个设备的 SCL 引脚，传输时钟信号。
- **红色导线（电源）**：从 **3V3** 到每个设备的 VCC 引脚。
- **黑色导线（接地）**：从 **GND.1** 到每个设备的 GND 引脚。另外四根把 A0、A1、A2 和 WP 接到 EEPROM 的 GND 引脚。

GP4 和 GP5 是 Pico 默认的 I2C 引脚，所以代码中不必指定。I2C 线路还需要上拉电阻，不过在 Velxio 中不画出来，总线也能工作。在真实硬件上，DS3231 模块自带 SDA 和 SCL 的上拉电阻，EEPROM 接在同样的导线上，因此也共用这些电阻。如果不用这个模块、单独使用 24C01，则需要约 4.7kΩ 的外部电阻。

要在 Velxio 中构建此电路：
1. 从画布工具栏打开 **元件选择器**。
   ![Velxio 元件选择器模态框，按类别浏览零件](/blog/blog-shots/static/component-picker.webp)
2. 添加一块 Raspberry Pi Pico 开发板。
3. 搜索 `DS3231`，添加 **DS3231 RTC**。
4. 添加一个 **Custom Chip**，在打开的芯片库中选择 **24C01 EEPROM (128 B)**。
5. 按如下方式接线：GP4 → 两个 SDA 引脚，GP5 → 两个 SCL 引脚，3V3 → 两个 VCC 引脚，GND → 两个 GND 引脚。然后把 EEPROM 的 A0、A1、A2 和 WP 接到它自己的 GND。
6. 使用 **画布工具栏** 缩放并整齐排列元件。
   ![Velxio 仿真视口上方的画布工具栏](/blog/blog-shots/static/canvas-toolbar.webp)

## 代码详解

现在让我们深入代码。在 Velxio 中打开代码编辑器，粘贴以下代码：

```cpp
// Raspberry Pi Pico — I2C Scanner
// Scans I2C bus (Wire / I2C0: SDA=GP4, SCL=GP5) for devices

#include <Wire.h>

void setup() {
  Serial.begin(115200);
  delay(500);
  Wire.begin(); // SDA=GP4, SCL=GP5 by default on Pico
  Serial.println("=== Pico I2C Scanner ===");
  Serial.println("Default I2C0: SDA=GP4, SCL=GP5");
  Serial.println();
}

void loop() {
  Serial.println("Scanning I2C bus...");
  int found = 0;

  for (byte addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    byte error = Wire.endTransmission();

    if (error == 0) {
      found++;
      Serial.print("  Device found at 0x");
      if (addr < 16) Serial.print("0");
      Serial.print(addr, HEX);

      // Identify known addresses
      switch (addr) {
        case 0x48: Serial.print(" (Temperature sensor)"); break;
        case 0x50: Serial.print(" (EEPROM)"); break;
        case 0x68: Serial.print(" (DS1307/DS3231 RTC)"); break;
        case 0x27: Serial.print(" (LCD backpack)"); break;
        case 0x3C: Serial.print(" (SSD1306 OLED)"); break;
        default: break;
      }
      Serial.println();
    }
  }

  Serial.print("Scan complete. Found ");
  Serial.print(found);
  Serial.println(" device(s).");
  Serial.println();
  delay(5000);
}
```

### 工作原理

- **`Wire.begin()`** 在默认引脚（GP4/GP5）上初始化 I2C 外设。在 Pico 上，这会设置 I2C0。
- **`for` 循环** 遍历从 1 到 126（0x01 到 0x7E）的 7 位地址。地址 0 保留用于通用呼叫，因此我们跳过它。
- 对于每个地址，我们调用 **`Wire.beginTransmission(addr)`**，然后调用 **`Wire.endTransmission()`**。`endTransmission()` 的返回值在设备应答时为 0，否则为非零错误代码。
- 如果设备有响应，我们以十六进制格式打印其地址。代码还包含一个 **switch 语句**，用于标注一些常见地址（例如，EEPROM 的 0x50）。标注只是根据地址作出的推测：DS1307 和 DS3231 都使用 0x68，所以代码把两个名称都打印出来。
- 每次扫描结束时，代码会打印找到的设备数量，等待 5 秒（**`delay(5000)`**），然后重新开始。

要编译并运行，请点击编辑器工具栏中的 **运行** 按钮。
![Velxio 编辑器工具栏，包含编译和运行控件](/blog/blog-shots/static/editor-toolbar.webp)

随后串行监视器会显示以下内容，每 5 秒重新扫描一次：

```text
=== Pico I2C Scanner ===
Default I2C0: SDA=GP4, SCL=GP5

Scanning I2C bus...
  Device found at 0x50 (EEPROM)
  Device found at 0x68 (DS1307/DS3231 RTC)
Scan complete. Found 2 device(s).
```

这里的 EEPROM 是自定义芯片，登录后 Velxio 才会编译这类芯片：没有账户时，扫描仪只会列出 0x68 处的时钟。

## 关键概念

- **I2C 协议**：一种多主多从、分组交换、单端串行通信总线。每个设备都有唯一的地址。
- **Wire 库**：Arduino 内置的 I2C 通信库。在 Pico 上，默认使用 I2C0。
- **上拉电阻**：I2C 线路需要上拉电阻连接到 VCC。Pico 具有可启用的内部上拉，但为了与多个设备可靠工作，建议使用外部 4.7kΩ 电阻。
- **寻址**：7 位地址范围从 0x00 到 0x7F（127）。某些地址是保留的（例如，0x00 用于通用呼叫）。

## 常见陷阱与调试技巧

- **未发现任何设备？** 检查两个设备的接线：VCC 接 3V3，GND 接 GND，SDA 接 GP4，SCL 接 GP5。SDA 和 SCL 很容易接反。
- **只找到一个设备？** 在 Velxio 中，请先登录，这样 EEPROM 才能编译，然后重新运行。在真实硬件上，检查缺失设备的接线，并始终把 A0、A1 和 A2 接到 GND 或 3V3，不要让它们悬空。
- **引脚错误？** Pico 的默认 I2C0 引脚是 GP4（SDA）和 GP5（SCL）。如果使用不同引脚，请在 `Wire.begin()` 之前调用 `Wire.setSDA(pin)` 和 `Wire.setSCL(pin)`。
- **串行监视器无输出？** 确保波特率匹配（我们的代码中为 115200）。在 Velxio 中，从工具栏打开串行监视器。

## 建议扩展

- **添加第三个设备**：在画布上放置一个 SSD1306 OLED（4 引脚版本）或 BMP280 传感器，像另外两个设备一样接好 SDA、SCL、VCC 和 GND，观察扫描仪检测到它。
- **更改 EEPROM 的地址**：把 A0 的导线从 GND 移到 3V3，然后重新运行。现在 EEPROM 在 0x51 响应，而且没有标注，因为 `switch` 只认识 0x50。
- **扫描多个总线**：Pico 有两个 I2C 外设（I2C0 和 I2C1）。修改代码以扫描两者。
- **在 LCD 上显示结果**：不使用串行输出，而是在 16x2 LCD 上显示找到的地址。
- **自动检测并配置**：一旦知道设备地址，自动初始化其库。

## 亲自尝试！

准备好扫描 I2C 总线了吗？在 Velxio 中打开实时示例，开始实验：

[**在 Velxio 上启动 Pico I2C 扫描仪**](https://velxio.dev/examples/pico-i2c-scanner)

无需下载，无需焊接——纯仿真。修改代码，添加新元件，立即查看结果。祝扫描愉快！
