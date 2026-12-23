---
author: Velxio
pubDatetime: 2026-06-14T05:02:33Z
title: "在树莓派Pico上使用Velxio读取模拟传感器"
translationKey: example-pico-adc-read
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - adc
  - 模拟读取
  - 温度传感器
  - 电位器
  - arduino
  - 初学者
description: "面向初学者的教程，讲解如何使用树莓派Pico的ADC读取模拟输入和内部温度传感器，包含电路和代码详解。"
ogImage: "/blog/blog-shots/examples/pico-adc-read/circuit-2026-12.webp"
---
## 引言

欢迎来到Velxio博客的又一篇动手实践教程！今天，我们将深入探讨**树莓派Pico的ADC（模数转换器）**。Pico是一款功能强大的小型开发板，其最酷的特性之一就是能够读取模拟电压，非常适合传感器、电位器等设备。在本示例中，我们将读取两个电位器，看看什么都没接的模拟输入会给出什么数值，并学习如何读取内部温度传感器。这一切都可以在浏览器中通过Velxio的SPICE精确仿真来运行。

![在Velxio仿真器画布上的pico-adc-read电路图](/blog/blog-shots/examples/pico-adc-read/circuit-2026-12.webp)

## 电路详解

让我们来看看这个电路。我们有一个树莓派Pico，连接了两个电位器。

### 组件

- **树莓派Pico**：整个系统的大脑。
- **电位器A0**（pot-a0）：连接到GPIO26（A0）。其滑动端（SIG）接A0，VCC接3.3V，GND接地。
- **电位器A1**（pot-a1）：连接到GPIO27（A1）。接线方式相同：SIG接A1，VCC接3.3V，GND接地。

### 接线细节

- **A0（GP26）** 通过蓝色导线（`#4488ff`）连接到pot-a0的SIG引脚。
- **A1（GP27）** 通过绿色导线（`#44cc44`）连接到pot-a1的SIG引脚。
- **A2（GP28）** 没有连接任何东西，不过代码也会读取它。
- 两个电位器共享Pico的3.3V电源轨（红色导线）和地线（黑色导线）。

注意：Pico的ADC引脚支持3.3V电压，因此我们使用3.3V电源。电位器充当分压器，在其滑动端提供0到3.3V的可变电压。

## 代码详解

现在我们来分析代码。代码采用Arduino风格的C++编写，适用于树莓派Pico。

```cpp
// Raspberry Pi Pico — ADC Read Test
// Reads analog values from A0-A2 (GPIO26-28) and the internal temp sensor

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("=== Pico ADC Read ===");
  Serial.println("A0=GP26  A1=GP27  A2=GP28  Temp=internal");
  Serial.println("12-bit resolution (0-4095), 3.3V ref");
  Serial.println();

  analogReadResolution(12);
}

void loop() {
  int a0 = analogRead(A0);
  int a1 = analogRead(A1);
  int a2 = analogRead(A2);

  // Internal temperature sensor on channel 4
  // T = 27 - (V - 0.706) / 0.001721
  int tempRaw = analogRead(A3);  // Channel 4 mapped to A3 by Pico core
  float voltage = tempRaw * 3.3f / 4095.0f;
  float tempC = 27.0f - (voltage - 0.706f) / 0.001721f;

  Serial.print("A0: ");
  Serial.print(a0);
  Serial.print("  A1: ");
  Serial.print(a1);
  Serial.print("  A2: ");
  Serial.print(a2);
  Serial.print("  Temp: ");
  Serial.print(tempC, 1);
  Serial.println(" C");

  delay(1000);
}
```

### 关键点

- **`analogReadResolution(12)`**：让`analogRead()`返回Pico的ADC的全部12位（0-4095）。如果没有这一行，Pico的Arduino核心只返回10位（0-1023）。
- **`analogRead(A0)`**：读取GPIO26（A0）上的电压。Pico核心将A0映射到GPIO26，A1映射到GPIO27，A2映射到GPIO28，A3映射到GPIO29。代码中的注释把A3称为温度传感器，但其实不是：在Pico板上，GPIO29测量的是电源电压（VSYS的三分之一）。
- **温度计算**：内部传感器输出的电压会随着芯片升温而降低。公式 `T = 27 - (V - 0.706) / 0.001721` 将电压转换为摄氏度。常数0.706V是27°C时的电压，0.001721 V/°C是斜率。在这段代码中，公式得到的是A3的电压，而不是传感器的电压，因此打印出来的温度没有意义。真正的传感器位于ADC通道4，要读取它，请把计算`tempRaw`、`voltage`和`tempC`的三行替换为这一行：`float tempC = analogReadTemp();`。
- **串口输出**：结果每秒打印一次。

运行代码后，串口监视器会显示：

```text
=== Pico ADC Read ===
A0=GP26  A1=GP27  A2=GP28  Temp=internal
12-bit resolution (0-4095), 3.3V ref

A0: 0  A1: 0  A2: 2048  Temp: -521.8 C
A0: 0  A1: 0  A2: 2048  Temp: -521.8 C
```

两个电位器一开始都在零位。仿真运行时用鼠标转动其中一个，它的数值会一直升到4095。A2保持在2048，因为它没有连接任何东西。-521.8 C就是上面解释过的错误温度：换成`analogReadTemp()`后，读数约为27 C。

## 关键概念

- **ADC分辨率**：Pico的ADC是12位，意味着它可以表示4096个离散电压等级（0到4095）。参考电压为3.3V，因此每一步约为0.8 mV。
- **模拟与数字**：电位器提供连续电压；ADC将其转换为数字值。
- **内部温度传感器**：一个方便的功能，无需外部元件即可监测芯片温度。
- **分压器**：电位器充当分压器，提供电源电压的一部分。

## 常见问题与调试技巧

- **引脚映射错误**：记住A0是GPIO26，A1是GPIO27，A2是GPIO28。内部温度传感器不在任何引脚上：请用`analogReadTemp()`读取，而不是`analogRead(A3)`。
- **浮空引脚**：如果电位器滑动端断开连接，ADC读数可能随机。务必确保连接牢固。在这个电路中，A2就是一个浮空引脚：Velxio始终显示2048，而在真实的板子上，这个数值会不断漂移。
- **串口监视器**：运行代码时它会自动打开，点击画布上方的屏幕图标（**切换串行监视器**）可以显示或隐藏它。代码以115200波特率输出，因此请将监视器的速率保持为**自动**，或选择115200。
- **读数一直为0**：在转动电位器之前，A0和A1都会打印0，因此刚开始运行时出现0并不是接线错误。

## 建议扩展

- **添加第三个电位器**：将第三个电位器连接到GPIO28（A2），VCC接3.3V，GND接地。代码已经会读取并打印A2，因此无需修改。
- **点亮板载LED**：在`setup()`中添加`pinMode(LED_BUILTIN, OUTPUT);`，并在`loop()`的读数之后添加`digitalWrite(LED_BUILTIN, a0 > 2048);`。当第一个电位器转过中间位置时，Pico自带的LED（GP25）就会亮起。
- **打印电压**：在第一个读数旁边打印`a0 * 3.3f / 4095.0f`，就能看到滑动端的电压（0到3.3V）。
- **使用外部传感器**：把电位器换成光线传感器和温度传感器。元件选择器里有这两种传感器，而且都带模拟输出：把**Photoresistor Sensor**的AO和**NTC Temperature Sensor**的OUT接到原来SIG引脚所在的位置，同一段代码就能读取它们。

## 亲自尝试！

准备好实验了吗？在Velxio中打开实时示例，开始调整电路或代码。点击下方链接，即可在浏览器中启动仿真。

[**在Velxio上启动Pico ADC读取示例**](https://velxio.dev/examples/pico-adc-read)

祝您玩得开心！
