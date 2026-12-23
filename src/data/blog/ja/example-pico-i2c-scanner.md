---
author: Velxio
pubDatetime: 2026-06-10T05:02:37Z
title: "Pico I2C スキャナー：バス上のデバイスを検出する"
translationKey: example-pico-i2c-scanner
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - スキャナー
  - arduino
  - 通信
  - シミュレーション
description: "Velxio を使用して Raspberry Pi Pico で I2C スキャナーを作成するためのステップバイステップガイド。回路配線、コード解説、デバッグのヒントを含みます。"
ogImage: "/blog/blog-shots/examples/pico-i2c-scanner/circuit-2026-12.webp"
---
## はじめに

I2C（Inter-Integrated Circuit）は、マイクロコントローラがセンサー、ディスプレイ、その他の周辺機器とわずか2本の配線（SDA（データ）とSCL（クロック））で通信できる、人気のある通信プロトコルです。しかし、プロトタイピング中は、新しいI2Cデバイスの正確なアドレスがわからないことがよくあります。そんなときに便利なのがI2Cスキャナーです。バス上のすべての可能なアドレスをプローブし、応答があったものを報告します。

このチュートリアルでは、**Velxio** のブラウザ内シミュレーターを使用して、**Raspberry Pi Pico** 用のI2Cスキャナーを構築します。2つのI2Cデバイスを同じバスに接続する方法、Arduino C++でのスキャンコードの書き方、結果の解釈方法を学びます。ハードウェアは不要で、ブラウザだけでOKです！

![Velxio シミュレーターキャンバス上の pico-i2c-scanner の回路図](/blog/blog-shots/examples/pico-i2c-scanner/circuit-2026-12.webp)

## 回路の解説

私たちの回路は最小限ですが、教育的です。スキャナーには検出する相手が必要なので、2つのデバイスが同じI2Cバスを共有します。

- **DS3231 時計 (rtc1)**：日付と時刻を保持するリアルタイムクロックモジュールです。I2Cアドレスは常に **0x68** です。
- **24C01 EEPROM (eeprom1)**：電源を切ってもデータが残る128バイトのメモリです。アドレスピンのA0、A1、A2がGNDに接続されているため、アドレスは **0x50** になります。WP（書き込み保護）もGNDに接続されているので、書き込みができます。

2つのデバイスは、Picoの同じ4つのピンに接続します。

- **青色のワイヤー (SDA)**：**GP4** から各デバイスのSDAピンへ。データを運びます。
- **オレンジ色のワイヤー (SCL)**：**GP5** から各デバイスのSCLピンへ。クロック信号を運びます。
- **赤色のワイヤー (電源)**：**3V3** から各デバイスのVCCピンへ。
- **黒色のワイヤー (グランド)**：**GND.1** から各デバイスのGNDピンへ。さらに4本のワイヤーで、A0、A1、A2、WPをEEPROMのGNDピンにつなぎます。

GP4とGP5はPicoのデフォルトのI2Cピンなので、コードで指定する必要はありません。I2Cラインにはプルアップ抵抗も必要ですが、Velxioでは描かなくてもバスが動作します。実際のハードウェアでは、DS3231モジュールがSDAとSCLのプルアップ抵抗を搭載しており、同じ配線につながるEEPROMもその抵抗を共用します。モジュールなしで24C01を単体で使う場合は、約4.7kΩの外付け抵抗が必要です。

Velxioでこの回路を構築するには：
1. キャンバスツールバーから **コンポーネントピッカー** を開きます。
   ![カテゴリ別に部品を参照する Velxio コンポーネントピッカーモーダル](/blog/blog-shots/static/component-picker.webp)
2. Raspberry Pi Pico ボードを追加します。
3. `DS3231` を検索し、**DS3231 RTC** を追加します。
4. **Custom Chip** を追加し、開いたギャラリーから **24C01 EEPROM (128 B)** を選びます。
5. 説明の通りに配線します：GP4 → 両方のSDAピン、GP5 → 両方のSCLピン、3V3 → 両方のVCCピン、GND → 両方のGNDピン。続いて、EEPROMのA0、A1、A2、WPをEEPROM自身のGNDに接続します。
6. **キャンバスツールバー** を使用して、コンポーネントをズームおよび整列させます。
   ![シミュレーションビューポート上の Velxio キャンバスツールバー](/blog/blog-shots/static/canvas-toolbar.webp)

## コードの解説

それではコードを見ていきましょう。Velxioでコードエディターを開き、次のスケッチを貼り付けます：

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

### 仕組み

- **`Wire.begin()`** は、デフォルトのピン（GP4/GP5）でI2Cペリフェラルを初期化します。Picoでは、これによりI2C0がセットアップされます。
- **`for` ループ** は、1から126（0x01から0x7E）までの7ビットアドレスを順に調べます。アドレス0は一般呼び出し用に予約されているため、スキップします。
- 各アドレスに対して、**`Wire.beginTransmission(addr)`** を呼び出し、次に **`Wire.endTransmission()`** を呼び出します。`endTransmission()` の戻り値は、デバイスが応答した場合は0、それ以外の場合は0以外のエラーコードです。
- デバイスが応答した場合、そのアドレスを16進数形式で出力します。コードには、いくつかの一般的なアドレス（例：EEPROM用の0x50）にラベルを付ける **switch 文** も含まれています。ラベルはアドレスからの推測にすぎません。DS1307とDS3231はどちらも0x68を使うため、コードは両方の名前を出力します。
- スキャンが終わるたびに、見つかったデバイスの数を出力し、5秒待ってから（**`delay(5000)`**）、最初からやり直します。

コンパイルして実行するには、エディターツールバーの **実行** ボタンをクリックします。
![コンパイルと実行のコントロールがある Velxio エディターツールバー](/blog/blog-shots/static/editor-toolbar.webp)

シリアルモニターには次のように表示され、5秒ごとに新しいスキャンが始まります：

```text
=== Pico I2C Scanner ===
Default I2C0: SDA=GP4, SCL=GP5

Scanning I2C bus...
  Device found at 0x50 (EEPROM)
  Device found at 0x68 (DS1307/DS3231 RTC)
Scan complete. Found 2 device(s).
```

EEPROMはカスタムチップなので、コンパイルするにはVelxioへのサインインが必要です。アカウントがない場合、スキャナーに表示されるのは0x68の時計だけです。

## 主要な概念

- **I2C プロトコル**：マルチマスター、マルチスレーブ、パケット交換、シングルエンド、シリアル通信バス。各デバイスは固有のアドレスを持ちます。
- **Wire ライブラリ**：I2C通信用のArduino組み込みライブラリ。Picoでは、デフォルトでI2C0を使用します。
- **プルアップ抵抗**：I2CラインにはVCCへのプルアップ抵抗が必要です。Picoには有効にできる内部プルアップがありますが、多くのデバイスで信頼性の高い動作を行うには、外部の4.7kΩ抵抗が推奨されます。
- **アドレッシング**：7ビットアドレスは0x00から0x7F（127）の範囲です。一部のアドレスは予約されています（例：一般呼び出し用の0x00）。

## よくある落とし穴とデバッグのヒント

- **デバイスが見つからない？** 両方のデバイスの配線を確認してください：VCCは3V3、GNDはGND、SDAはGP4、SCLはGP5に接続します。SDAとSCLは取り違えやすいので注意してください。
- **デバイスが1つしか見つからない？** Velxioでは、EEPROMをコンパイルできるようにサインインして、もう一度実行してください。実際のハードウェアでは、見つからないデバイスの配線を確認し、A0、A1、A2は未接続のままにせず、必ずGNDか3V3に接続してください。
- **ピンが間違っている？** PicoのデフォルトのI2C0ピンはGP4（SDA）とGP5（SCL）です。異なるピンを使用する場合は、`Wire.begin()` の前に `Wire.setSDA(pin)` と `Wire.setSCL(pin)` を呼び出してください。
- **シリアルモニターに出力が表示されない？** ボーレートが一致していることを確認してください（コードでは115200）。Velxioでは、ツールバーからシリアルモニターを開きます。

## 推奨される拡張機能

- **3つ目のデバイスを追加する**：キャンバスにSSD1306 OLED（4ピン版）またはBMP280センサーを配置し、SDA、SCL、VCC、GNDを他の2つと同じように配線して、スキャナーがそれを検出するのを確認します。
- **EEPROMのアドレスを変える**：A0のワイヤーをGNDから3V3に移して、もう一度実行します。EEPROMは0x51で応答するようになります。`switch` は0x50しか知らないため、ラベルは付きません。
- **複数のバスをスキャンする**：Picoには2つのI2Cペリフェラル（I2C0とI2C1）があります。両方をスキャンするようにコードを変更します。
- **結果をLCDに表示する**：シリアルではなく、見つかったアドレスを16x2 LCDに表示します。
- **自動検出と設定**：デバイスのアドレスがわかったら、そのライブラリを自動的に初期化します。

## 自分で試してみよう！

I2Cバスをスキャンする準備はできましたか？Velxioでライブサンプルを開いて、実験を始めましょう：

[**Velxio で Pico I2C スキャナーを起動する**](https://velxio.dev/examples/pico-i2c-scanner)

ダウンロードもはんだ付けも不要、純粋なシミュレーションだけです。コードを変更し、新しいコンポーネントを追加して、結果を即座に確認できます。ハッピースキャニング！
