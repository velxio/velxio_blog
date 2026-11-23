---
author: Velxio
pubDatetime: 2026-11-23T04:47:00Z
title: "Der BBC micro:bit V2 läuft in Velxio, mit sieben DFRobot-Boards dafür"
translationKey: bbc-microbit-v2-dfrobot-boards
featured: true
draft: false
tags:
  - Ankündigung
  - microbit
  - micropython
  - dfrobot
  - maqueen
  - Robotik
  - Partner
description: "Der BBC micro:bit V2 läuft jetzt in deinem Browser in Velxio: die offizielle MicroPython-Firmware auf einer nRF52833-Engine im Browser, mit der LED-Matrix, den Tasten, dem Touch-Logo, dem Bewegungssensor, dem Mikrofon und dem Lautsprecher. Setze ihn auf eines von sieben DFRobot-Boards, vom Maqueen Lite Roboter bis zum micro:Driver, und jedes kommt mit eigener Zeichnung, Pins, MicroPython-Treiber und Beispielen."
ogImage: "/blog/blog-shots/features/microbit/microbit-maqueen-lite.webp"
---

Der BBC micro:bit V2 ist in Velxio. Öffne einen, schreibe MicroPython, drücke Run,
und das Programm läuft in deinem Browser-Tab: kein Board auf dem Schreibtisch, nichts zu
installieren, in jedem Plan.

Was läuft, ist die offizielle MicroPython-Firmware des micro:bit selbst (2.1.1), die
gleiche Datei, die du auf das echte Board flashen würdest, auf einer neuen Engine im Browser
für seinen nRF52833-Chip. Also scrollt `display.scroll()` auf der 5x5-Matrix,
`button_a.was_pressed()` antwortet auf einen Klick auf die Zeichnung, der Beschleunigungssensor
folgt dem Neigungsfeld unter dem Board, und `music.play()` kommt aus deinen
Lautsprechern, sobald du den Ton im Sensor-Panel einschaltest.

![Der BBC micro:bit V2 auf der Velxio-Zeichenfläche mit einem Herz auf seiner LED-Matrix](/blog/blog-shots/features/microbit/microbit-v2.webp)

## Was der micro:bit in Velxio macht

- Die 5x5-LED-Matrix, die Tasten A und B und das Touch-Logo, auf einer Zeichnung, die
  du anklicken kannst.
- Der Bewegungssensor (neige das Feld unter dem Board) und der Kompasskurs,
  die Temperatur, der Lichtpegel und der Schallpegel, eingestellt im Sensor-Panel
  des Boards.
- Der Lautsprecher und die Pins: verdrahte eine LED, ein Potentiometer, einen Servo oder
  einen Grove-Sensor mit den Randkontakten wie auf dem echten Board.
- Eine REPL im seriellen Monitor und Upload firmware für eine MicroPython-
  `.hex`, die mit python.microbit.org erstellt wurde, deren Dateien sich im Editor öffnen.

Vier Beispiele zum Starten: [Hello](https://velxio.dev/example/microbit-v2-hello),
[Buttons](https://velxio.dev/example/microbit-v2-buttons),
[Spirit level](https://velxio.dev/example/microbit-v2-spirit-level) und
[Thermometer](https://velxio.dev/example/microbit-v2-thermometer).

## Sieben DFRobot-Boards für den micro:bit

Ein micro:bit kann mehr, wenn er auf einem Board sitzt, und DFRobot stellt eine ganze Familie
davon her. Sieben sind jetzt in Velxio, jedes als "micro:bit V2 auf" dem Board:
der micro:bit liegend in seinem Sockel gezeichnet, sodass du die Matrix siehst und
die Tasten drücken kannst, und die Anschlüsse, Chips und Bauteile des Boards drumherum.

![Der micro:bit V2 in einem DFRobot Maqueen Lite Roboter auf der Velxio-Zeichenfläche](/blog/blog-shots/features/microbit/microbit-maqueen-lite.webp)

- **Maqueen Lite** (ROB0148-EN) und **Maqueen Lite V5** (MBT0046): DFRobots
  kleine Roboter für den micro:bit. Zwei Motoren hinter dem eigenen Controller
  des Roboters, Liniensensoren, Scheinwerfer, RGB-LEDs und ein Sockel für einen
  Ultraschallsensor. Öffne den
  [Linienfolger](https://velxio.dev/example/microbit-v2-maqueen-lite-line),
  das [Fahren und Ausweichen](https://velxio.dev/example/microbit-v2-maqueen-lite-drive)-
  Beispiel oder die [Lichter](https://velxio.dev/example/microbit-v2-maqueen-lite-v5-lights) des Lite V5.
- **micro:Driver** (DFR0548): vier DC-Motoren und acht Servos von einem
  PCA9685-Chip. [Zwei Servos und ein Motor](https://velxio.dev/example/microbit-v2-micro-driver-servos).
- **micro:IO-BOX** (MBT0005): zwei Motoren an einer Schraubklemme, neun 3-polige IO-
  Header, UART- und I2C-Ports und ein Buzzer. [Zwei Motoren vor und zurück](https://velxio.dev/example/microbit-v2-io-box-motors).
- **IO Extender** (MBT0008), **micro:Mate** (DFR0518) und **Robotics & Power
  IO Extender** (DFR1231): Breakout-Boards mit 3-poligen Headern für Gravity-
  Sensoren und Aktoren. Jedes kommt mit einem Beispiel, das den Pegel eines Lichtsensors
  auf der Matrix zeigt:
  [IO Extender](https://velxio.dev/example/microbit-v2-io-extender-light),
  [micro:Mate](https://velxio.dev/example/microbit-v2-micro-mate-light),
  [Robotics & Power IO Extender](https://velxio.dev/example/microbit-v2-robotics-io-extender-light).

Ein Board mit Chips öffnet sich mit einem kurzen Programm und einem MicroPython-Treiber
bereits in seinen Dateien (`maqueen.py`, `maqueen_v5.py`, `microdriver.py`,
`microiobox.py`). Die Treiber schreiben die gleichen Bytes wie DFRobots eigene
MakeCode-Blöcke, sodass das, was du in Velxio lernst, auf das Board übertragbar ist.

## Der Maqueen Lite in einer 3D-Welt

Eine Velxio-Welt stellt deine Schaltung in eine 3D-Szene. Mit einem Maqueen Lite auf der
Zeichenfläche ist der Roboter der Welt der Maqueen selbst: seine zwei Motoren, seine
Liniensensoren und seine Lichter sind die Teile des Roboters, und der Linienfolger fährt
ihn über eine Strecke, während die Firmware die Sensoren liest.

![Ein Maqueen Lite folgt einer schwarzen Linie in einer Velxio-3D-Welt](/blog/blog-shots/features/microbit/maqueen-world.webp)

## Was noch nicht modelliert ist

- Funk zwischen zwei micro:bits und Bluetooth.
- MakeCode: Blöcke gibt es nicht in Velxio, und eine MakeCode-`.hex` wird noch nicht unterstützt
  (vorerst nur MicroPython).
- Arduino und C++ für den micro:bit.

## Die Boards besorgen

Der micro:bit selbst wird über [microbit.org](https://microbit.org/buy/) verkauft.
Die DFRobot-Boards:
[Maqueen Lite](https://www.dfrobot.com/product-1783.html?tracking=rzqVux),
[Maqueen Lite V5](https://www.dfrobot.com/product-2937.html?tracking=rzqVux),
[micro:Driver](https://www.dfrobot.com/product-1738.html?tracking=rzqVux),
[micro:IO-BOX](https://www.dfrobot.com/product-1847.html?tracking=rzqVux),
[IO Extender](https://www.dfrobot.com/product-1867.html?tracking=rzqVux),
[micro:Mate](https://www.dfrobot.com/product-1699.html?tracking=rzqVux) und
[Robotics & Power IO Extender](https://www.dfrobot.com/product-2963.html?tracking=rzqVux).

Die DFRobot-Links sind Affiliate-Links: ein Kauf darüber unterstützt
Velxio ohne zusätzliche Kosten für dich.

BBC micro:bit ist eine Marke der Micro:bit Educational Foundation.
Velxio arbeitet mit dem micro:bit; es wird nicht von der
Foundation hergestellt oder unterstützt.
