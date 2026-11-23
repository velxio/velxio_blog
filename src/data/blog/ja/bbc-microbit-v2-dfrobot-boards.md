---
author: Velxio
pubDatetime: 2026-11-23T04:47:00Z
title: "BBC micro:bit V2がVelxioで動作、専用のDFRobotボード7種類も登場"
translationKey: bbc-microbit-v2-dfrobot-boards
featured: true
draft: false
tags:
  - お知らせ
  - microbit
  - micropython
  - dfrobot
  - maqueen
  - ロボティクス
  - パートナー
description: "BBC micro:bit V2がVelxioのブラウザ上で動作するようになりました。公式MicroPythonファームウェアをブラウザ内のnRF52833エンジンで実行し、LEDマトリクス、ボタン、タッチロゴ、モーションセンサー、マイク、スピーカーを備えています。Maqueen Liteロボットからmicro:Driverまで、7種類のDFRobotボードのいずれかに載せることができ、それぞれに専用の描画、ピン、MicroPythonドライバー、サンプルが用意されています。"
ogImage: "/blog/blog-shots/features/microbit/microbit-maqueen-lite.webp"
---

BBC micro:bit V2がVelxioに登場しました。開いてMicroPythonを書き、Runを押せば、プログラムはブラウザのタブの中で動きます。机の上にボードは不要、インストールも不要、すべてのプランで利用できます。

動作するのはmicro:bit公式のMicroPythonファームウェア（2.1.1）です。実機に書き込むのと同じファイルを、nRF52833チップ向けの新しいブラウザ内エンジンで実行します。つまり、`display.scroll()`は5x5マトリクス上でスクロールし、`button_a.was_pressed()`は描画上のクリックに反応し、加速度センサーはボード下の傾きパッドに追従し、`music.play()`はセンサーパネルでサウンドをオンにすればスピーカーから流れます。

![LEDマトリクスにハートを表示した、Velxioキャンバス上のBBC micro:bit V2](/blog/blog-shots/features/microbit/microbit-v2.webp)

## Velxioでmicro:bitにできること

- 5x5のLEDマトリクス、ボタンAとB、タッチロゴ。クリックできる描画の上にあります。
- モーションセンサー（ボード下のパッドを傾けます）、方位、温度、明るさ、音の大きさ。ボードのセンサーパネルから設定します。
- スピーカーとピン。実機と同じように、エッジパッドにLED、ポテンショメーター、サーボ、Groveセンサーを配線できます。
- シリアルモニターのREPL、そしてpython.microbit.orgで作成したMicroPythonの`.hex`を書き込むUpload firmware。そのファイルはエディターで開けます。

始められるサンプルは4つです。[Hello](https://velxio.dev/example/microbit-v2-hello)、[Buttons](https://velxio.dev/example/microbit-v2-buttons)、[Spirit level](https://velxio.dev/example/microbit-v2-spirit-level)、[Thermometer](https://velxio.dev/example/microbit-v2-thermometer)。

## micro:bit用のDFRobotボード7種類

micro:bitはボードに載せるとさらに多くのことができます。DFRobotはそのためのボードファミリーを展開しています。現在Velxioには7種類が入っており、それぞれ「micro:bit V2 on」のボードとして提供されます。micro:bitはソケットに寝かせた状態で描画されるので、マトリクスが見え、ボタンも押せます。その周りにボード自身のコネクター、チップ、部品が配置されます。

![Velxioキャンバス上のDFRobot Maqueen Liteロボットに載ったmicro:bit V2](/blog/blog-shots/features/microbit/microbit-maqueen-lite.webp)

- **Maqueen Lite**（ROB0148-EN）と**Maqueen Lite V5**（MBT0046）：micro:bit用のDFRobotの小型ロボットです。ロボット自身のコントローラーの背後に2つのモーター、ラインセンサー、ヘッドライト、RGB LED、超音波センサー用ソケットを備えています。[ライントレーサー](https://velxio.dev/example/microbit-v2-maqueen-lite-line)、[走行と回避](https://velxio.dev/example/microbit-v2-maqueen-lite-drive)のサンプル、またはLite V5の[ライト](https://velxio.dev/example/microbit-v2-maqueen-lite-v5-lights)を開いてみてください。
- **micro:Driver**（DFR0548）：1つのPCA9685チップで4つのDCモーターと8つのサーボを制御します。[2つのサーボと1つのモーター](https://velxio.dev/example/microbit-v2-micro-driver-servos)。
- **micro:IO-BOX**（MBT0005）：ネジ端子に2つのモーター、9つの3ピンIOヘッダー、UARTポートとI2Cポート、ブザーを備えています。[2つのモーターの前進と後退](https://velxio.dev/example/microbit-v2-io-box-motors)。
- **IO Extender**（MBT0008）、**micro:Mate**（DFR0518）、**Robotics & Power IO Extender**（DFR1231）：Gravityセンサーやアクチュエーター用の3ピンヘッダーを備えたブレークアウトボードです。それぞれに、光センサーの値をマトリクスに表示するサンプルが付属しています。[IO Extender](https://velxio.dev/example/microbit-v2-io-extender-light)、[micro:Mate](https://velxio.dev/example/microbit-v2-micro-mate-light)、[Robotics & Power IO Extender](https://velxio.dev/example/microbit-v2-robotics-io-extender-light)。

チップを搭載したボードは、短いプログラムとMicroPythonドライバー（`maqueen.py`、`maqueen_v5.py`、`microdriver.py`、`microiobox.py`）がファイルに含まれた状態で開きます。ドライバーはDFRobot自身のMakeCodeブロックと同じバイト列を書き込むので、Velxioで学んだことはそのまま実機のボードでも活かせます。

## 3D Worldの中のMaqueen Lite

Velxio Worldは、あなたの回路を3Dシーンの中に置きます。キャンバスにMaqueen Liteがあると、WorldのロボットはMaqueenそのものになります。2つのモーター、ラインセンサー、ライトがロボットの部品となり、ファームウェアがセンサーを読み取る間、ライントレーサーがトラックを走らせます。

![Velxio 3D Worldで黒いラインに沿って走るMaqueen Lite](/blog/blog-shots/features/microbit/maqueen-world.webp)

## まだモデル化されていないもの

- 2台のmicro:bit間の無線通信、およびBluetooth。
- MakeCode：Velxioにブロックはなく、MakeCodeの`.hex`にはまだ対応していません（現時点ではMicroPythonのみ）。
- micro:bit向けのArduinoとC++。

## ボードの入手

micro:bit本体は[microbit.org](https://microbit.org/buy/)で販売されています。DFRobotのボードはこちらです。[Maqueen Lite](https://www.dfrobot.com/product-1783.html?tracking=rzqVux)、[Maqueen Lite V5](https://www.dfrobot.com/product-2937.html?tracking=rzqVux)、[micro:Driver](https://www.dfrobot.com/product-1738.html?tracking=rzqVux)、[micro:IO-BOX](https://www.dfrobot.com/product-1847.html?tracking=rzqVux)、[IO Extender](https://www.dfrobot.com/product-1867.html?tracking=rzqVux)、[micro:Mate](https://www.dfrobot.com/product-1699.html?tracking=rzqVux)、[Robotics & Power IO Extender](https://www.dfrobot.com/product-2963.html?tracking=rzqVux)。

DFRobotのリンクはアフィリエイトリンクです。これらのリンク経由での購入は、あなたに追加費用をかけることなくVelxioを支援します。

BBC micro:bitはMicro:bit Educational Foundationの商標です。Velxioはmicro:bitと連携していますが、Foundationによって製作または承認されたものではありません。
