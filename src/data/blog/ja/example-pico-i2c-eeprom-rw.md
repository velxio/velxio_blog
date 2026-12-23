---
author: Velxio
pubDatetime: 2026-06-12T05:02:44Z
title: "Pico I2C EEPROM 読み書き：ブラウザで不揮発性メモリをシミュレート"
translationKey: example-pico-i2c-eeprom-rw
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - eeprom
  - arduino
  - シミュレーション
  - 組み込み
description: "Velxio で Raspberry Pi Pico を使った I2C EEPROM の読み書きシミュレーションをステップバイステップで解説。回路配線、コード解説、デバッグのコツを紹介します。"
ogImage: "/blog/blog-shots/examples/pico-i2c-eeprom-rw/circuit-2026-12.webp"
---
## はじめに

電源を切ってもデータを保持したいと思ったことはありませんか？組み込みシステムでは、EEPROM（電気的消去・書き換え可能な読み出し専用メモリ）が不揮発性ストレージの定番です。今回は、Raspberry Pi Pico を使い、ブラウザ上の Velxio で I2C EEPROM の読み書きをシミュレーションします。ハードウェアは不要です！

EEPROM に数バイト書き込み、それを読み戻して一致するか確認します。その過程で、I2C プロトコル、Wire ライブラリ、シリアル出力のデバッグ方法について学びましょう。さっそく始めます！

## 回路の解説

Velxio でサンプルを開くと、キャンバス上に回路が表示されます。主な部品は以下の通りです：

- **Raspberry Pi Pico**（マイクロコントローラ）
- **24C01 EEPROM**（メモリチップ）：128 バイトを保存でき、I2C バス上でアドレス `0x50` に応答します

![Velxio シミュレータキャンバス上の pico-i2c-eeprom-rw の回路図](/blog/blog-shots/examples/pico-i2c-eeprom-rw/circuit-2026-12.webp)

### 配線の詳細

| 接続元                | 接続先     | 配線色              |
|-----------------------|------------|---------------------|
| Pico GP4              | EEPROM SDA | 青（#2196f3）       |
| Pico GP5              | EEPROM SCL | オレンジ（#ff9800） |
| Pico 3V3              | EEPROM VCC | 赤（#ff0000）       |
| Pico GND.1            | EEPROM GND | 黒（#000000）       |
| EEPROM A0、A1、A2、WP | EEPROM GND | 黒（#000000）       |

GP4 と GP5 は、Pico で `Wire` ライブラリがデフォルトで使用するピンです。SDA がデータを、SCL がクロックを伝えます。最後の行は、ピンごとに 1 本ずつ、合計 4 本の配線を表します。キャンバス上では、チップの縁に沿って重なっています。

> **注意：** A0、A1、A2 はチップの I2C アドレスの下位 3 ビットを決めます。3 本とも GND に接続すると、アドレスは `0x50` になります。WP は書き込み保護ピンで、GND に接続すると書き込みが許可されます。

## コードの解説

Arduino スケッチを詳しく見ていきましょう。このコードは `Wire` ライブラリを使って I2C 通信を行います。

### インクルードと定義

```cpp
// Raspberry Pi Pico — I2C EEPROM Read/Write
// Writes data to the 24C01 EEPROM at 0x50 (SDA = GP4, SCL = GP5) and reads it back

#include <Wire.h>

#define EEPROM_ADDR 0x50
```

Wire ライブラリをインクルードし、EEPROM の I2C アドレスを `0x50` と定義します。これは、A0、A1、A2 を GND に接続した 24C01 のアドレスです。

### ヘルパー関数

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

- **`eepromWrite`**：メモリアドレスに続いてデータバイトを送信します。`delay(5)` は、EEPROM が内部の書き込みサイクル（最大 5 ms）を終えるまで待つためのものです。
- **`eepromRead`**：最初にメモリアドレスを送信（「ダミー書き込み」）、その後 EEPROM から 1 バイトを要求します。データがあればそのバイトを、なければ `0xFF` を返します。

### セットアップ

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

- シリアル通信を 115200 ボーで初期化し、`Wire.begin()` で I2C バスを開始します。
- アドレス 0～7 に 8 バイト（`0xDE, 0xAD, 0xBE, 0xEF, 0xCA, 0xFE, 0xBA, 0xBE`）を書き込みます。
- 各アドレスを読み戻し、元のデータと比較します。「OK」または「FAIL」を表示します。
- 最後に合格したテストの数を表示します。

### ループ

```cpp
void loop() {
  delay(10000);
}
```

繰り返し処理は不要です。テストは `setup()` 内で一度だけ実行されます。ループはシリアル出力を表示し続けるための遅延です。

## 重要な概念

- **I2C プロトコル**：マイクロコントローラと周辺機器間の通信用 2 線式シリアルバス（SDA、SCL）。各デバイスは固有のアドレスを持ちます。
- **Wire ライブラリ**：Arduino に組み込まれた I2C 用ライブラリ。`beginTransmission()`、`write()`、`endTransmission()`、`requestFrom()`、`read()` が主要な関数です。
- **EEPROM アドレッシング**：24C01 の容量は 128 バイトで、アドレスは `0x00` から `0x7F` までです。データの前にメモリアドレスバイトを書き込みます。
- **書き込みサイクルの遅延**：EEPROM はデータを保存するのに数ミリ秒必要です。`delay(5)` により、次の操作の前に書き込みが完了します。

## よくある落とし穴とデバッグのコツ

1. **I2C アドレスの間違い**：EEPROM のアドレスを再確認してください。一般的なアドレスは `0x50` から `0x57` です（A0/A1/A2 ピンに依存）。
2. **プルアップ抵抗の欠落**：実際のハードウェアでは、SDA と SCL にプルアップ抵抗（約 4.7kΩ）が必要ですが、24C01 単体には付いていません。SDA と 3V3 の間、SCL と 3V3 の間に 1 本ずつ接続してください。Velxio では、抵抗を描かなくてもバスは動作します。
3. **シリアルモニタのボーレート**：シリアルモニタを **115200 ボー**に設定してください。不一致だと文字化けが発生します。
4. **書き込みサイクルのタイミング**：実際のチップで `delay(5)` を省略すると、EEPROM が前のバイトを保存している間に次のバイトが届き、そのバイトは失われます。シミュレーションの 24C01 は各バイトを即座に保存するため、Velxio では `delay(5)` がなくてもテストに合格します。
5. **8 バイトすべてが FAIL になる**：EEPROM が応答していないため、`eepromRead` は毎回 `0xFF` を返します。SDA が GP4 に、SCL が GP5 に接続されているか、チップに電源（3V3 と GND）が接続されているか、Velxio にサインインしているかを確認してください。

## 発展の提案

- **センサーデータの保存と取得**：温度センサーを読み取り、最後の値を EEPROM に保存します。
- **ボタンの追加**：プッシュボタンを使って読み取りや書き込みをトリガーします。
- **チップ全体を使う**：128 バイトすべてを書き込んで確認するようにコードを変更します。
- **設定用 EEPROM**：キャリブレーション値やユーザー設定を保存します。

## 実際に試してみよう！

実験の準備はできましたか？Velxio でライブサンプルを開いてください：

[**Pico I2C EEPROM R/W を起動**](https://velxio.dev/examples/pico-i2c-eeprom-rw)

Velxio にサインインし（無料アカウントで十分です）、エディタツールバーの **実行** ボタンをクリックしてコンパイルとシミュレーションを実行します。24C01 はカスタムチップで、カスタムチップのコンパイルはサインインしたユーザーだけが利用できます。アカウントがない場合、テストは `Result: 0/8 passed` で終わります。

![コンパイルと実行のコントロールがある Velxio エディタツールバー](/blog/blog-shots/static/editor-toolbar.webp)

コンソールのシリアル出力を確認してください。8 バイトすべてが、書き込んだとおりに読み戻されるはずです：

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

シミュレーション上のチップは、スケッチを変更するか **リセット** を押すたびに空の状態に戻ります。実際の 24C01 は、電源を切ってもデータを保持します。

キャンバスツールバーを使って、ズーム、パン、回路の検査を行ってください。

![シミュレーションビューポート上部の Velxio キャンバスツールバー](/blog/blog-shots/static/canvas-toolbar.webp)

さらに部品を追加する必要がありますか？部品ピッカーを開いてパーツを参照してください。

![カテゴリ別に部品を参照する Velxio 部品ピッカーモーダル](/blog/blog-shots/static/component-picker.webp)

それでは、楽しいシミュレーションを！
