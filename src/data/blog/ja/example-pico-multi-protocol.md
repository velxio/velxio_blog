---
author: Velxio
pubDatetime: 2026-06-15T05:02:48Z
title: "Pico マルチプロトコルデモ: RP2040 でのシリアル、I2C、SPI、ADC"
translationKey: example-pico-multi-protocol
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - rp2040
  - i2c
  - spi
  - adc
  - シリアル
  - マルチプロトコル
  - arduino
description: "Velxio シミュレータを使用した Raspberry Pi Pico でのシリアル、I2C、SPI、ADC の包括的なチュートリアル。回路の解説、コード分析、デバッグのヒントを含みます。"
ogImage: "/blog/blog-shots/examples/pico-multi-protocol/circuit-2026-12.webp"
---
## はじめに

**Pico マルチプロトコルデモ**へようこそ！このチュートリアルでは、Raspberry Pi Pico (RP2040) を使用して、**シリアル**、**I2C**、**SPI**、**ADC** の複数のプロトコルで同時に通信する方法を学びます。これは、組み込み開発に必要な複数の主要スキルを統合した高度な例です。Velxio シミュレータで回路を構築し、コードを書き、各部分をステップバイステップで解説します。

![Velxio シミュレータキャンバス上の pico-multi-protocol の回路図](/blog/blog-shots/examples/pico-multi-protocol/circuit-2026-12.webp)

## 回路の解説

コンポーネントと配線を見てみましょう。この回路は、Raspberry Pi Pico といくつかの周辺機器、そして 1 本のジャンパ線を使用しています。

- **DS3231 時計モジュール (rtc1)**: アドレス **0x68** の I2C リアルタイムクロック (RTC)。SDA は **GP4**（青色の線）に、SCL は **GP5**（オレンジ色の線）に接続。VCC は 3V3 に、GND は GND に接続。
- **24C01 EEPROM (eeprom1)**: アドレス **0x50** の 128 バイトの I2C メモリ。時計と同じ 2 本の信号線を使い、SDA は GP4 に、SCL は GP5 に接続。VCC は 3V3 に、GND は GND に接続。アドレスピンの A0、A1、A2 は GND に接続され、アドレスが 0x50 に決まります。WP（書き込み保護）も GND に接続され、書き込みが可能になります。
- **ポテンショメータ (pot-adc)**: 信号ピン (SIG) は紫色の線で **A0** (GP26) に接続。VCC は 3V3 に、GND は GND に接続。
- **緑色 LED (led-gpio)**: アノード (A) は 220 Ω の抵抗を介して **GP25** に接続。緑色の線が GP25 と抵抗を、赤色の線が抵抗とアノードをつなぎます。GP25 は Pico の内蔵 LED のピンで、キャンバスでは USB コネクタの位置から線が出ています。カソード (C) は GND に接続。
- **ループバック用ジャンパ線**: 短いオレンジ色の線が **GP19** (MOSI) と **GP16** (MISO) をつなぎ、SPI は自分が送信したデータを読み戻します。

すべての部品は共通のグランドを共有しています（黒色の線）。時計、EEPROM、ポテンショメータは 3V3 ピンから電源を供給されます（赤色の線）。配線は簡単です。I2C0 (GP4 と GP5) と SPI0 (GP16 と GP19) には Pico のデフォルトのピンを使っているため、コードでピンを指定する必要はありません。

## コードの解説

コードは Arduino C++ で書かれており、`Wire` ライブラリと `SPI` ライブラリを使用しています。セクションごとに詳しく見ていきましょう。

### セットアップ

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

まず、内蔵 LED とシリアルを **115200 ボー** で初期化します。delay により、シリアルモニタが接続する時間を確保します。

### 1. I2C スキャナ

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

これは、すべての可能な I2C アドレス (1-126) をスキャンし、応答があったものを報告します。この回路では、**0x50** (EEPROM) と **0x68** (RTC) の 2 つが見つかります。EEPROM は Velxio のカスタムチップで、コンパイルにはサインインが必要です。アカウントがない場合、見つかるのは 0x68 の時計だけで、次の EEPROM テストの結果も表示されません。

### 2. I2C EEPROM 読み書き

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

アドレス **0x50** の EEPROM のレジスタ 0 に値 **0x42** を書き込み、それを読み戻して検証します。2 つの値が一致すると、行の最後に **OK** と表示されます。これにより、基本的な I2C 読み書きをテストします。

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

ここでは、アドレス **0x68** の DS3231 時計から時刻レジスタを読み取ります。コードは 3 バイト（秒、分、時）を読み取りますが、デバイスが応答したかどうかのみを確認します。読み取った値は使わず、時刻も表示しません。

### 4. SPI ループバック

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

これは単純な SPI ループバックを実行します。**0xAB** を送信し、受信した値を読み戻します。短いオレンジ色の線が MOSI (GP19) と MISO (GP16) をつないでいるため、バイトはそのまま戻り、モニタには `TX: 0xAB  RX: 0xAB` と表示されます。これにより、SPI ハードウェアをテストします。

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

ADC の解像度を **12 ビット** に設定し、**A0** (GP26) から値を読み取ります。ポテンショメータのワイパー電圧が読み取られ、0 から 4095 の間の値が得られます。つまみは最初いちばん低い位置にあるため、1 回目の実行では 0 と表示されます。シミュレーションの実行中につまみを回し、停止してからもう一度実行すると、別の値が表示されます。プログラムが値を読み取るのは、`setup()` の中で 1 回だけです。

### 6. GPIO 点滅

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

最後に、内蔵 LED を 3 回点滅させて、セットアップが完了したことを示します。緑色 LED も同じピン GP25 に接続されているため、一緒に点滅します。

### ループ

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

ループは **3 秒** ごとにハートビートメッセージを出力し、プログラムが実行中であることを示します。

## 主要な概念

- **マルチプロトコル統合**: シリアル、I2C、SPI、ADC を 1 つのスケッチに組み合わせることで、競合なく複数のペリフェラルを管理する方法を学べます。
- **I2C アドレッシング**: 特定のアドレスでデバイスをスキャンし通信する方法の理解。
- **SPI 設定**: クロック速度、ビット順序、モードの設定。
- **ADC 解像度**: `analogReadResolution()` を使用してより高い精度を得る方法。
- **シリアルデバッグ**: シリアルモニタを使用してリアルタイムデータを出力する方法。

## よくある落とし穴とデバッグのヒント

- **I2C プルアップ抵抗**: 実際の回路では SDA と SCL にプルアップ抵抗が必要ですが、Pico の内部プルアップは弱めです。DS3231 モジュールにはプルアップ抵抗が付いていますが、単体の 24C01 には付いていません。そのようなモジュールがバスにない場合は、それぞれの線と 3.3 V の間に約 4.7 kΩ の抵抗を追加してください。Velxio では、抵抗を描かなくてもバスは動作します。
- **SPI ループバック**: RX が 0xAB にならない場合は、GP19 (MOSI) と GP16 (MISO) の間の線を確認してください。この線がないと、シミュレータでは 0xFF が読み取られ、実際のボードでは意味のない値になります。
- **ADC ノイズ**: ポテンショメータはノイズが発生する可能性があります。ワイパーとグランドの間にコンデンサを追加すると効果的です。
- **シリアルボーレートの不一致**: シリアルモニタが **115200 ボー** に設定されていることを確認してください。
- **実際の Pico での外付け LED**: 実際の Pico では、GP25 は両側のピンに出ておらず、内蔵 LED だけを駆動します。ブレッドボードで組む場合は、緑色 LED を GP15 などの空いているピンに接続し、コードの `LED_BUILTIN` をその番号に置き換えてください。

## 推奨拡張機能

- 外部 I2C センサー（例：温度/湿度）を追加し、その読み取り値を表示する。
- SPI を使用して OLED ディスプレイを制御する。
- ADC を読み取り、値を EEPROM に保存するシンプルなデータロガーを実装する。
- ボタンを追加して、異なるテストモードをトリガーする。

## 自分で試してみよう！

実験する準備はできましたか？Velxio でライブサンプルを開き、シミュレーションを実行してください。コードを変更したり、コンポーネントを追加したり、結果を即座に確認できます。

[Velxio で Pico マルチプロトコルデモを起動](https://velxio.dev/examples/pico-multi-protocol)

![コンパイルと実行のコントロールがある Velxio エディタツールバー](/blog/blog-shots/static/editor-toolbar.webp)

![シミュレーションビューポートの上にある Velxio キャンバスツールバー](/blog/blog-shots/static/canvas-toolbar.webp)

![カテゴリ別にパーツをブラウズする Velxio コンポーネントピッカーモーダル](/blog/blog-shots/static/component-picker.webp)

ハッピーハッキング！
