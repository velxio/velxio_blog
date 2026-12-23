---
author: Velxio
pubDatetime: 2026-06-11T05:02:52Z
title: "使用树莓派Pico I2C读取虚拟DS1307实时时钟"
translationKey: example-pico-i2c-rtc-read
featured: false
draft: false
tags:
  - 树莓派-pico
  - i2c
  - 实时时钟
  - ds1307
  - ds3231
  - arduino
  - 仿真
  - velxio
description: "逐步教程：使用Velxio浏览器内仿真器，通过树莓派Pico的I2C接口从DS3231实时时钟读取时间。"
ogImage: "/blog/blog-shots/examples/pico-i2c-rtc-read/circuit-2026-12.webp"
---
## 引言

是否曾想为项目添加实时时钟（RTC），但手头没有硬件？借助Velxio，您可以在浏览器中使用树莓派Pico和虚拟DS3231，模拟完整的I2C RTC读取过程。DS3231保存时间所用的寄存器与经典的DS1307相同，因此同一个程序可以读取这两种芯片。在本教程中，我们将逐步讲解电路、代码和关键概念，帮助您在自己的项目中自信地使用I2C通信。

## 电路讲解

我们先来看一下电路。在Velxio中打开示例，您将看到以下组件：

![pico-i2c-rtc-read在Velxio仿真器画布上的电路图](/blog/blog-shots/examples/pico-i2c-rtc-read/circuit-2026-12.webp)

电路很简单：一个树莓派Pico和一个DS3231实时时钟模块，用四根线连接。

- **SDA**（数据）：用蓝色线连接到Pico的**GP4**引脚。
- **SCL**（时钟）：用橙色线连接到**GP5**引脚。
- **VCC**（电源）：用红色线连接到**3V3**引脚。
- **GND**（地）：用黑色线连接到**GND.1**引脚。

I2C总线由SDA（数据）和SCL（时钟）线组成，DS3231在总线上以地址**0x68**响应。GP4和GP5是`Wire`库在Pico上默认使用的引脚。我们选用DS3231，是因为它可以用Pico的3.3V供电；DS1307则需要5V。

要自行搭建此电路，您可以使用Velxio的组件选择器：

![Velxio组件选择器模态框，按类别浏览零件](/blog/blog-shots/static/component-picker.webp)

搜索"Raspberry Pi Pico"和"DS3231"，然后按描述进行接线。画布工具栏可帮助您缩放和排列组件：

![Velxio画布工具栏，位于仿真视口上方](/blog/blog-shots/static/canvas-toolbar.webp)

## 代码讲解

现在我们来深入代码。该程序使用**Wire**库（内置）通过I2C与DS3231通信。以下是完整代码：

```cpp
// Raspberry Pi Pico - I2C RTC Read
// Reads time from the DS3231 at address 0x68 (SDA = GP4, SCL = GP5).
// A DS3231 runs from the Pico's 3.3 V and keeps the DS1307 time registers.

#include <Wire.h>

byte bcdToDec(byte val) {
  return ((val >> 4) * 10) + (val & 0x0F);
}

void setup() {
  Serial.begin(115200);
  delay(500);
  Wire.begin();
  Serial.println("=== Pico I2C RTC Read ===");
  Serial.println("Reading DS3231 at 0x68");
  Serial.println();
}

void loop() {
  // Set register pointer to 0
  Wire.beginTransmission(0x68);
  Wire.write(0x00);
  Wire.endTransmission();

  // Read 7 bytes: sec, min, hr, dow, date, month, year
  Wire.requestFrom(0x68, 7);
  if (Wire.available() >= 7) {
    byte sec = bcdToDec(Wire.read() & 0x7F);
    byte min = bcdToDec(Wire.read());
    byte hr = bcdToDec(Wire.read() & 0x3F);
    byte dow = bcdToDec(Wire.read());
    byte date = bcdToDec(Wire.read());
    byte month = bcdToDec(Wire.read());
    byte year = bcdToDec(Wire.read());

    // The chip counts the day of week 1 to 7 and leaves the meaning of the
    // numbers to whoever sets it. A clock nobody set counts Monday as 1.
    const char* days[] = { "", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun" };

    Serial.print("Time: ");
    if (hr < 10) Serial.print('0');
    Serial.print(hr);
    Serial.print(':');
    if (min < 10) Serial.print('0');
    Serial.print(min);
    Serial.print(':');
    if (sec < 10) Serial.print('0');
    Serial.print(sec);
    Serial.print("  Date: ");
    Serial.print(days[dow]);
    Serial.print(' ');
    if (date < 10) Serial.print('0');
    Serial.print(date);
    Serial.print('/');
    if (month < 10) Serial.print('0');
    Serial.print(month);
    Serial.print('/');
    Serial.print("20");
    if (year < 10) Serial.print('0');
    Serial.println(year);
  } else {
    Serial.println("RTC not responding!");
  }

  delay(1000);
}
```

### 工作原理

1. **初始化**：我们以**115200**波特率启动串口通信，并通过`Wire.begin()`初始化I2C总线。DS3231的地址为**0x68**。

2. **循环**：每秒执行一次：
   - 向地址**0x68**发送`beginTransmission`，写入**0x00**（指向秒寄存器的指针），然后`endTransmission`。
   - 使用`Wire.requestFrom(0x68, 7)`从RTC请求**7个字节**。
   - 读取每个字节，并使用辅助函数`bcdToDec`从BCD（二进制编码的十进制）转换为十进制。
   - 格式化时间与日期并打印到串口监视器。

3. **BCD转换**：DS3231以BCD格式存储时间值。例如，字节`0x45`在BCD中表示45（4*10 + 5 = 45）。`bcdToDec`函数提取十位（高半字节）和个位（低半字节）并组合。

4. **掩码操作**：我们对某些寄存器应用掩码：
   - 秒：`& 0x7F`清除最高位（bit 7）。在DS3231上，这一位始终为0；在DS1307上，它是CH（时钟暂停）位。
   - 时：`& 0x3F`清除12/24小时模式位（假设为24小时模式）。

5. **星期**：芯片只是把星期从1数到7，哪一天是1由设置时钟的人决定。在Velxio中，没有人设置过的时钟把星期一记为1，`days`数组也按这个顺序排列。由于从1开始计数，数组的第一个元素为空。

## 关键概念

- **I2C协议**：一种用于微控制器与外设之间通信的双线串行总线（SDA、SCL）。每个设备都有唯一地址。
- **Wire库**：Arduino内置的I2C库。使用`Wire.begin()`加入总线，`Wire.beginTransmission(addr)`开始与设备通信，`Wire.write()`发送数据，`Wire.endTransmission()`结束通信，`Wire.requestFrom(addr, count)`读取字节。
- **BCD格式**：许多RTC使用BCD简化显示。必须转换为十进制才能输出人类可读的内容。
- **寄存器映射**：DS3231有特定的寄存器映射：秒（0x00）、分（0x01）、时（0x02）、星期（0x03）、日（0x04）、月（0x05）、年（0x06）。

## 常见陷阱与调试技巧

- **I2C地址错误**：仔细检查设备地址。DS3231始终以**0x68**（7位）响应。如果出现"RTC not responding!"，请检查程序中的地址以及SDA和SCL的接线。
- **缺少上拉电阻**：在实际硬件中，I2C线路需要上拉电阻，而DS3231模块已经自带SDA和SCL的上拉电阻。在Velxio中，不画这些电阻，总线也能工作。
- **波特率不匹配**：确保串口监视器的波特率与**115200**匹配。
- **未设置寄存器指针**：读取前务必设置寄存器指针。代码写入**0x00**以指向秒寄存器。
- **掩码错误**：忘记掩码12/24小时位（时）可能导致错误值。在DS1307上，CH位（秒）也是如此。

## 建议扩展

- **设置时间**：添加代码将当前时间写入RTC。使用`Wire.write()`设置每个寄存器。
- **闹钟功能**：实现一个闹钟，在特定时间触发LED。
- **LCD显示**：使用I2C LCD代替串口监视器显示时间。
- **一条总线，两个设备**：在同样的SDA和SCL线上再添加一个I2C组件，例如地址为**0x50**的24C01 EEPROM。再加一个DS3231则会与第一个冲突，因为它的地址始终是**0x68**。

## 亲自尝试！

准备好实验了吗？在Velxio中打开实时示例并运行仿真。您将看到时间每秒在串口监视器中打印一次。虚拟DS3231以您电脑的日期和时间开始计时，因此输出如下所示：

```text
=== Pico I2C RTC Read ===
Reading DS3231 at 0x68

Time: 09:38:49  Date: Wed 23/12/2026
Time: 09:38:50  Date: Wed 23/12/2026
Time: 09:38:51  Date: Wed 23/12/2026
```

真实的模块需要先设置一次时间。此后即使断电，纽扣电池也会让时钟继续运行。

修改代码以更改更新间隔或添加新功能。

[**启动Pico I2C RTC读取示例**](https://velxio.dev/examples/pico-i2c-rtc-read)

祝仿真愉快！
