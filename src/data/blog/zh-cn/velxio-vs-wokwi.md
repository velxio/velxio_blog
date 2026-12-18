---
author: Velxio
pubDatetime: 2026-06-16T03:00:00Z
modDatetime: 2026-12-18T06:00:00Z
title: "Wokwi vs Tinkercad vs Proteus vs Fritzing vs Velxio：该用哪一个"
translationKey: velxio-vs-wokwi
featured: true
draft: false
tags:
  - 对比
  - wokwi
  - tinkercad
  - proteus
  - fritzing
  - 仿真器
  - 开源
description: "每个仿真器擅长什么、要花多少钱、缺什么，2026 年 12 月在其官网上核对。由 Velxio 的开发者撰写。"
---

- **你的第一个电路，或者一个初学者班级：** Tinkercad。
- **用 Rust 或 Zephyr 写嵌入式代码，或者在 VS Code 里用仿真器：** Wokwi。
- **带仿真的 PCB，或者 PIC 和 8051 芯片：** Proteus。
- **画面包板图，或者开源 PCB 软件：** Fritzing。
- **代码和模拟电路一起跑，micro:bit、Raspberry Pi 或机器人，或者把仿真器装在自己的服务器上：** Velxio。

我们是 Velxio 的开发者，读这篇文章时请记住这一点。关于其他工具的说法来自它们自己的官网，于 2026 年 12 月查阅，链接在文末，每一节都会说明什么时候另一个工具是更好的选择。

## 一览

| | Wokwi | Tinkercad Circuits | Proteus | Fritzing | Velxio |
|---|---|---|---|---|---|
| **面向** | 嵌入式代码 | 入门电路 | PCB 设计与仿真 | 绘图与 PCB | 代码、电路和机器人一起 |
| **运行环境** | 浏览器、VS Code | 浏览器 | Windows | Windows、macOS、Linux | 浏览器，或用 Docker 装在自己的服务器上 |
| **开发板** | Arduino、ESP32、STM32、Pico | Arduino、micro:bit | PIC、8051、AVR、ARM、Arduino | 仿真器里没有 | Arduino、ESP32、Pico、micro:bit、STM32、Raspberry Pi |
| **语言** | Arduino、ESP-IDF、MicroPython、CircuitPython、Rust、Zephyr | 积木、Arduino | C、汇编、Arduino、MicroPython | 不运行代码 | Arduino、ESP-IDF、MicroPython、Python |
| **模拟电路** | 基础 | 有，是近似 | SPICE | 只有电路，没有代码 | SPICE，代码同时运行 |
| **PCB** | 文档里没有 | 导出 .BRD 文件 | 有 | 有，带 Gerber 文件 | 没有 |
| **开源** | 引擎和元件 | 否 | 否 | 是（GPLv3） | 编辑器和主要仿真器（AGPLv3） |

## Wokwi vs Tinkercad

两者都在浏览器里运行，都可以免费开始。区别在于它们面向谁。

**Tinkercad Circuits** 面向第一个电路。它仿真两块开发板，Arduino 和 micro:bit，可以用积木或文本编程，老师可以让没有邮箱的学生一起上课。

**Wokwi** 面向写固件的人。它有带 WiFi 的 ESP32 系列、多款 STM32 芯片和 Raspberry Pi Pico，支持 Arduino、ESP-IDF、MicroPython、CircuitPython、Rust 和 Zephyr 项目。它也能在 VS Code 里使用。

**Tinkercad 有 ESP32 吗？** 没有。它的帮助中心只提到 micro:bit 和 Arduino。要用 ESP32 就得选 Wokwi 或 Velxio，两者都免费。

**选 Tinkercad** 用来学习或教初学者。**选 Wokwi**，如果你需要 ESP32 或 Pico，或者需要 Arduino C++ 以外的语言。

## Fritzing vs Tinkercad

它们看起来很像，因为都能画面包板。但用它们做的事不同。

**Tinkercad 运行项目：** 它仿真元件和你的程序，所以你能看到 LED 闪烁。

**Fritzing 记录项目：** 同一个项目有面包板视图、原理图和 PCB，还能导出工厂需要的 Gerber 文件。它也有仿真器，2022 年推出，用于直流电路，元件列表里没有微控制器。较新的版本加入了随时间变化的仿真。

**选 Tinkercad** 看程序运行。**选 Fritzing** 画教程里的图，或者把板子做出来。

## Velxio vs Wokwi

Velxio 欠 Wokwi 很多。Wokwi 团队编写了引擎和元件图，并以开源方式发布，很多项目都在用，Velxio 也是其中之一：
[avr8js](https://github.com/wokwi/avr8js)、
[rp2040js](https://github.com/wokwi/rp2040js) 和
[wokwi-elements](https://github.com/wokwi/wokwi-elements)。我们对此心存感激。

**Velxio 能给你什么：**

- **行为正确的模拟电路。** 程序运行时，电路由 SPICE 求解，所以晶体管、运算放大器或滤波器会给出应有的电压。Wokwi 自称是“带基本模拟支持的数字仿真器”。
- **micro:bit 和 Raspberry Pi。** 支持 micro:bit V2，以及 Raspberry Pi Zero 到 5，可用 Python 或 Linux 终端。这两者都不在 Wokwi 的硬件列表中。
- **3D 中的机器人。** 电路中的电机驱动 3D 世界里的机器人，机器人的传感器读取这个世界。
- **你自己的服务器。** 编辑器以及 Arduino、Pico、ESP32、ESP32-S3 和 ESP32-C3 开发板可以用 Docker 在你的网络中运行。
- **一个 AI 智能体**，负责搭建、接线和测试项目，从 Maker 方案（每月 7 美元）起提供。

**Wokwi 有而 Velxio 没有的：**

- Rust、Zephyr、NuttX 和 CircuitPython。
- VS Code 扩展，其 Pro 方案带离线模式。
- ESP32-S2、H2 和 C61。
- 无需付费即可使用 STM32。在 Velxio 中，STM32、Raspberry Pi 和 UNIHIKER M10 开发板属于付费方案，免费账户每个系列可获得三次 15 分钟的会话。
- 免费的持续集成分钟数，每 30 天 50 分钟。Velxio 也有命令行工具和 GitHub Action，但属于付费方案。

完整表格以及每一行的来源见
[Velxio 与 Wokwi，逐项对比](https://velxio.dev/zh-cn/wokwi-alternative/)。

### Wokwi 有离线替代方案吗？

Wokwi 本身在其 VS Code 扩展中可离线工作，需要 Pro 方案。用 Velxio 时，你可以用
[Docker](https://github.com/davidmonterocrespo24/velxio) 在自己的电脑或服务器上运行开源版，编辑器、编译器和仿真器都留在你的网络中。网站 velxio.dev 需要联网。

## Velxio vs Tinkercad

Velxio 是 Tinkercad 之后的下一步。它有 80 多块开发板，包括 ESP32、Raspberry Pi Pico 和 STM32，可以安装 Arduino 索引中的任何库，除了 Arduino C++ 还支持 MicroPython 和 ESP-IDF。

它没有积木式编程，也没有无需邮箱的班级功能，而且并非完全免费。

**选 Tinkercad** 做第一个电路。**选 Velxio**，从你的项目需要的不只是 Arduino Uno 的那天开始。详情见
[Velxio 与 Tinkercad，逐项对比](https://velxio.dev/zh-cn/tinkercad-alternative/)。

## Velxio vs Proteus

Proteus 是一款专业软件，能把产品从原理图做到生产文件：PCB 布局、自动布线和让微控制器与电路一起运行的 SPICE 仿真器。它仿真 PIC、dsPIC、8051、AVR 和 ARM 芯片，还有协议分析仪和断点。Velxio 没有 PCB，没有 PIC，没有 8051，也没有协议解码和断点。

另一方面，Proteus 运行在 Windows 10 或更高版本上，需要 Intel 或 AMD 处理器，而且要购买许可证。Velxio 在任何电脑的浏览器中打开，能仿真带 WiFi 的 ESP32 和带 Linux 的 Raspberry Pi，公开项目有一个可以在任何浏览器中打开的链接。

**选 Proteus** 做 PCB，或用 PIC 和 8051。**选 Velxio** 在 Mac、Linux 或 Chromebook 上立即仿真，无需许可证。详情见
[Velxio 与 Proteus，逐项对比](https://velxio.dev/zh-cn/proteus-alternative/)。

## Velxio vs Fritzing

Fritzing 画项目，Velxio 运行项目。很多项目两者都需要：先在仿真器中让它跑起来，再用 Fritzing 画出来，用于你的教程或制作电路板。详情见
[Velxio 与 Fritzing，逐项对比](https://velxio.dev/zh-cn/fritzing-alternative/)。

## 它们免费吗？

- **Tinkercad** 免费。
- **Wokwi** 有免费方案，支持公开项目和无限次仿真。付费方案每月 5.60 欧元起，按年付费。
- **Velxio** 有免费方案，支持公开项目和每天 150 次编译。付费方案每月 4 美元起，或每年 36 美元。
- **Proteus** 以永久许可证形式出售，定制套餐“150 英镑起”。完整套餐要数千英镑。免费试用期为 14 天，可仿真微控制器，但不能保存工作。
- **Fritzing** 是开源的，采用 GPLv3 许可。

## 它们的准确度如何？

- **Wokwi** 仿真芯片并运行你编译好的固件。对于芯片外围的电路，其文档称它有“基本模拟支持”。
- **Tinkercad** 将其仿真描述为“对真实电子电路的有用近似，而非完美还原”。
- **Proteus** 将 SPICE 仿真与微控制器模型结合起来。
- **Fritzing** 仿真电路，不仿真你的代码。
- **Velxio** 在仿真的芯片上运行你编译好的程序，同时用 SPICE 求解电路。元件都取标称值，没有容差，也不会发热；没有蓝牙，而且一个从不空闲的程序可能比在真实芯片上运行得更慢。

它们都不能替代在真实开发板上的最后测试。

## Velxio 中哪些是开源的

编辑器以及 Arduino、Raspberry Pi Pico、ESP32、ESP32-S3 和 ESP32-C3 开发板的仿真以 AGPLv3 开源：你可以阅读代码、修改代码并自行托管。对于无法使用 AGPL 的公司，提供商业许可。其他 ESP32 芯片、合作开发板、3D 世界、AI 智能体，以及 STM32 和 Raspberry Pi 仿真仅在 velxio.dev 上提供。

## 试一试

[打开一个示例](https://velxio.dev/zh-cn/examples/) 然后点击“运行”。你不需要账户。

---

*首次发布于 2026 年 6 月，于 2026 年 12 月 17 日重写并再次核实事实。来源：
[Wokwi 硬件](https://docs.wokwi.com/getting-started/supported-hardware)、
[语言](https://docs.wokwi.com/guides/esp32)、
[模拟支持](https://docs.wokwi.com/chips-api/analog)、
[离线模式](https://docs.wokwi.com/vscode/offline-mode)、
[CI](https://docs.wokwi.com/wokwi-ci/getting-started) 和
[价格](https://wokwi.com/pricing)；
[Tinkercad 开发板](https://www.tinkercad.com/help-center/circuits-microcontrollers)、
[准确度](https://www.tinkercad.com/help-center/circuits-debugging-and-testing)、
[导出](https://www.tinkercad.com/help-center/exporting-circuits) 和
[课堂](https://www.tinkercad.com/teachers)；
[Proteus 系统](https://www.labcenter.com/pcb/)、
[仿真](https://www.labcenter.com/simulation/)、
[微控制器](https://www.labcenter.com/microcontrollers/)、
[编译器](https://www.labcenter.com/compilers/)、
[试用](https://www.labcenter.com/free-trial/) 和
[价格](https://www.labcenter.com/pricing/)；
[Fritzing 代码](https://github.com/fritzing/fritzing-app) 和
[仿真器](https://blog.fritzing.org/2022/06/27/Simulating-Circuits-with-Fritzing.html)。
Wokwi、Tinkercad、Proteus 和 Fritzing 是其各自所有者的商标，Velxio 与它们均无关联。如果这里有错误或已经变化，请在 [Discord](https://discord.gg/3mARjJrh4E) 上告诉我们，我们会更正。*
