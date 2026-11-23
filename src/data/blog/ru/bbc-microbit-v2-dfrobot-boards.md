---
author: Velxio
pubDatetime: 2026-11-23T04:47:00Z
title: "BBC micro:bit V2 работает в Velxio, вместе с семью платами DFRobot для него"
translationKey: bbc-microbit-v2-dfrobot-boards
featured: true
draft: false
tags:
  - анонс
  - microbit
  - micropython
  - dfrobot
  - maqueen
  - робототехника
  - партнёры
description: "BBC micro:bit V2 теперь работает в вашем браузере в Velxio: официальная прошивка MicroPython на браузерном движке nRF52833, со светодиодной матрицей, кнопками, сенсорным логотипом, датчиком движения, микрофоном и динамиком. Установите её на одну из семи плат DFRobot, от робота Maqueen Lite до micro:Driver, и каждая поставляется со своим рисунком, выводами, драйвером MicroPython и примерами."
ogImage: "/blog/blog-shots/features/microbit/microbit-maqueen-lite.webp"
---

BBC micro:bit V2 есть в Velxio. Откройте его, напишите MicroPython, нажмите Run,
и программа выполнится в вашей вкладке браузера: никакой платы на столе, ничего
не нужно устанавливать, на любом тарифе.

Работает собственная официальная прошивка MicroPython для micro:bit (2.1.1),
тот же файл, который вы прошили бы на настоящую плату, на новом браузерном движке
для её чипа nRF52833. Так что `display.scroll()` прокручивает текст на матрице 5x5,
`button_a.was_pressed()` отвечает на клик по рисунку, акселерометр следует за
наклоном площадки под платой, а `music.play()` звучит из ваших колонок, как только
вы включите звук в панели датчиков.

![BBC micro:bit V2 на холсте Velxio с сердечком на светодиодной матрице](/blog/blog-shots/features/microbit/microbit-v2.webp)

## Что micro:bit делает в Velxio

- Светодиодная матрица 5x5, кнопки A и B и сенсорный логотип на рисунке, по
  которому можно кликать.
- Датчик движения (наклоняйте площадку под платой), а также курс компаса,
  температура, уровень освещённости и уровень звука, задаваемые из панели
  датчиков платы.
- Динамик и выводы: подключите светодиод, потенциометр, сервопривод или
  датчик Grove к краевым контактам, как на настоящей плате.
- REPL в мониторе порта и Upload firmware для файла MicroPython
  `.hex`, созданного на python.microbit.org, файлы которого открываются в
  редакторе.

Четыре примера для старта: [Hello](https://velxio.dev/example/microbit-v2-hello),
[Buttons](https://velxio.dev/example/microbit-v2-buttons),
[Spirit level](https://velxio.dev/example/microbit-v2-spirit-level) и
[Thermometer](https://velxio.dev/example/microbit-v2-thermometer).

## Семь плат DFRobot для micro:bit

micro:bit делает больше, когда сидит на плате, и DFRobot выпускает целое
семейство таких плат. Семь из них теперь в Velxio, каждая в виде "micro:bit V2 on"
плате: micro:bit нарисован лежащим в своём разъёме, так что видно матрицу и
можно нажимать кнопки, а вокруг него расположены собственные разъёмы, чипы и
детали платы.

![micro:bit V2, установленный на роботе DFRobot Maqueen Lite на холсте Velxio](/blog/blog-shots/features/microbit/microbit-maqueen-lite.webp)

- **Maqueen Lite** (ROB0148-EN) и **Maqueen Lite V5** (MBT0046): небольшие
  роботы DFRobot для micro:bit. Два мотора за собственным контроллером робота,
  датчики линии, фары, RGB-светодиоды и разъём для ультразвукового датчика.
  Откройте пример
  [line follower](https://velxio.dev/example/microbit-v2-maqueen-lite-line),
  [drive and avoid](https://velxio.dev/example/microbit-v2-maqueen-lite-drive)
  или [lights](https://velxio.dev/example/microbit-v2-maqueen-lite-v5-lights) для Lite V5.
- **micro:Driver** (DFR0548): четыре DC-мотора и восемь сервоприводов от одного
  чипа PCA9685. [Два сервопривода и мотор](https://velxio.dev/example/microbit-v2-micro-driver-servos).
- **micro:IO-BOX** (MBT0005): два мотора на винтовом клеммнике, девять 3-контактных
  разъёмов IO, порты UART и I2C и зуммер. [Два мотора вперёд и назад](https://velxio.dev/example/microbit-v2-io-box-motors).
- **IO Extender** (MBT0008), **micro:Mate** (DFR0518) и **Robotics & Power
  IO Extender** (DFR1231): платы-разветвители с 3-контактными разъёмами для
  датчиков и исполнительных устройств Gravity. Каждая поставляется с примером,
  который показывает уровень датчика света на матрице:
  [IO Extender](https://velxio.dev/example/microbit-v2-io-extender-light),
  [micro:Mate](https://velxio.dev/example/microbit-v2-micro-mate-light),
  [Robotics & Power IO Extender](https://velxio.dev/example/microbit-v2-robotics-io-extender-light).

Плата с чипами открывается с короткой программой и драйвером MicroPython,
уже лежащим в её файлах (`maqueen.py`, `maqueen_v5.py`, `microdriver.py`,
`microiobox.py`). Драйверы пишут те же байты, что и собственные блоки
MakeCode от DFRobot, так что то, чему вы научитесь в Velxio, переносится на плату.

## Maqueen Lite в 3D-мире

Velxio World помещает вашу схему в 3D-сцену. С Maqueen Lite на холсте робот
мира это сам Maqueen: его два мотора, его датчики линии и его огни это части
робота, и line follower ведёт его по трассе, пока прошивка считывает датчики.

![Maqueen Lite, следующий по чёрной линии в 3D-мире Velxio](/blog/blog-shots/features/microbit/maqueen-world.webp)

## Что пока не смоделировано

- Радио между двумя micro:bit и Bluetooth.
- MakeCode: блоков в Velxio нет, и `.hex` от MakeCode пока не поддерживается
  (пока только MicroPython).
- Arduino и C++ для micro:bit.

## Где купить платы

Сам micro:bit продаётся через [microbit.org](https://microbit.org/buy/).
Платы DFRobot:
[Maqueen Lite](https://www.dfrobot.com/product-1783.html?tracking=rzqVux),
[Maqueen Lite V5](https://www.dfrobot.com/product-2937.html?tracking=rzqVux),
[micro:Driver](https://www.dfrobot.com/product-1738.html?tracking=rzqVux),
[micro:IO-BOX](https://www.dfrobot.com/product-1847.html?tracking=rzqVux),
[IO Extender](https://www.dfrobot.com/product-1867.html?tracking=rzqVux),
[micro:Mate](https://www.dfrobot.com/product-1699.html?tracking=rzqVux) и
[Robotics & Power IO Extender](https://www.dfrobot.com/product-2963.html?tracking=rzqVux).

Ссылки на DFRobot являются партнёрскими: покупка по ним поддерживает
Velxio без дополнительных затрат для вас.

BBC micro:bit является товарным знаком Micro:bit Educational Foundation.
Velxio работает с micro:bit; он не создан и не одобрен
Фондом.
