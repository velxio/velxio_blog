---
author: Velxio
pubDatetime: 2026-06-11T05:02:52Z
title: "Raspberry Pi Pico I2Cで仮想DS1307 RTCを読み取る"
translationKey: example-pico-i2c-rtc-read
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - rtc
  - ds1307
  - ds3231
  - arduino
  - シミュレーション
  - velxio
description: "Velxioのブラウザ内シミュレータを使用して、Raspberry Pi Pico上でI2C経由でDS3231 RTCから時刻を読み取るステップバイステップのチュートリアル。"
ogImage: "/blog/blog-shots/examples/pico-i2c-rtc-read/circuit-2026-12.webp"
---
## はじめに

プロジェクトにリアルタイムクロック（RTC）を追加したいけれど、手元にハードウェアがないと思ったことはありませんか？Velxioを使えば、Raspberry Pi Picoと仮想DS3231を使用して、完全なI2C RTC読み出しをブラウザ上でシミュレートできます。DS3231は定番のDS1307と同じレジスタに時刻を保持するため、同じスケッチでどちらも読み取れます。このチュートリアルでは、回路、コード、主要な概念を順を追って説明し、自身のプロジェクトでI2C通信を自信を持って使用できるようにします。

## 回路の解説

まずは回路を見てみましょう。Velxioでサンプルを開くと、以下のコンポーネントが表示されます。

![Velxioシミュレータキャンバス上のpico-i2c-rtc-readの回路図](/blog/blog-shots/examples/pico-i2c-rtc-read/circuit-2026-12.webp)

回路はシンプルです。Raspberry Pi PicoとDS3231リアルタイムクロックモジュールを、4本のワイヤーで接続しています。

- **SDA**（データ）：Picoのピン**GP4**に、青いワイヤーで接続します。
- **SCL**（クロック）：ピン**GP5**に、オレンジのワイヤーで接続します。
- **VCC**（電源）：ピン**3V3**に、赤いワイヤーで接続します。
- **GND**（グラウンド）：ピン**GND.1**に、黒いワイヤーで接続します。

I2CバスはSDA（データ）ラインとSCL（クロック）ラインで構成され、DS3231はこのバス上でアドレス**0x68**に応答します。GP4とGP5は、Picoで`Wire`ライブラリがデフォルトで使用するピンです。DS3231を使うのは、Picoの3.3Vで動作するからです。DS1307には5Vが必要です。

この回路を自分で構築するには、Velxioのコンポーネントピッカーを使用できます。

![カテゴリ別に部品を参照するVelxioコンポーネントピッカーモーダル](/blog/blog-shots/static/component-picker.webp)

「Raspberry Pi Pico」と「DS3231」を検索し、説明の通りに配線します。キャンバスツールバーは、コンポーネントのズームや配置に役立ちます。

![シミュレーションビューポート上のVelxioキャンバスツールバー](/blog/blog-shots/static/canvas-toolbar.webp)

## コードの解説

それではコードを見ていきましょう。スケッチは**Wire**ライブラリ（組み込み）を使用して、I2C経由でDS3231と通信します。以下が完全なコードです。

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

### 動作の仕組み

1. **セットアップ**：**115200**ボーでシリアル通信を開始し、`Wire.begin()`でI2Cバスを初期化します。DS3231はアドレス**0x68**にあります。

2. **ループ**：1秒ごとに、以下の処理を行います。
   - アドレス**0x68**に`beginTransmission`を送信し、**0x00**（秒レジスタへのレジスタポインタ）を書き込み、`endTransmission`を実行します。
   - `Wire.requestFrom(0x68, 7)`を使用してRTCから**7バイト**を要求します。
   - 各バイトを読み取り、ヘルパー関数`bcdToDec`を使用してBCD（2進化10進数）から10進数に変換します。
   - 時刻と日付をフォーマットしてシリアルモニタに出力します。

3. **BCD変換**：DS3231は時刻値をBCD形式で保存します。例えば、バイト`0x45`はBCDで45を表します（4*10 + 5 = 45）。`bcdToDec`関数は10の位（上位ニブル）と1の位（下位ニブル）を抽出して結合します。

4. **マスキング**：特定のレジスタにマスクを適用します。
   - 秒：`& 0x7F`でビット7をクリアします。このビットは、DS3231では常に0で、DS1307ではCH（クロック停止）ビットです。
   - 時：`& 0x3F`で12/24時間モードビットをクリアします（24時間モードを想定）。

5. **曜日**：チップは曜日を1から7の数字で数えるだけで、どの曜日を1とするかは時計を合わせる人が決めます。Velxioでは、誰も合わせていない時計は月曜日を1と数え、配列`days`もその順番に従っています。1から数え始めるため、最初の要素は空です。

## 主要な概念

- **I2Cプロトコル**：マイクロコントローラとペリフェラル間の通信用の2線式シリアルバス（SDA、SCL）。各デバイスは固有のアドレスを持ちます。
- **Wireライブラリ**：Arduinoの組み込みI2Cライブラリ。`Wire.begin()`でバスに参加し、`Wire.beginTransmission(addr)`でデバイスとの通信を開始し、`Wire.write()`でデータを送信し、`Wire.endTransmission()`で終了し、`Wire.requestFrom(addr, count)`でバイトを読み取ります。
- **BCD形式**：多くのRTCは表示を簡略化するためにBCDを使用します。人間が読める出力にするには、10進数に変換する必要があります。
- **レジスタマッピング**：DS3231には特定のレジスタマップがあります：秒（0x00）、分（0x01）、時（0x02）、曜日（0x03）、日付（0x04）、月（0x05）、年（0x06）。

## よくある落とし穴とデバッグのヒント

- **I2Cアドレスの間違い**：デバイスアドレスを再確認してください。DS3231は常に**0x68**（7ビット）で応答します。「RTC not responding!」と表示された場合は、スケッチ内のアドレスと、SDAとSCLのワイヤーを確認してください。
- **プルアップ抵抗の欠落**：実際のハードウェアでは、I2Cラインにプルアップ抵抗が必要です。DS3231モジュールには、SDAとSCLのプルアップ抵抗がすでに付いています。Velxioでは、抵抗を描かなくてもバスは動作します。
- **ボーレートの不一致**：シリアルモニタのボーレートが**115200**と一致していることを確認してください。
- **レジスタポインタが設定されていない**：読み取り前に必ずレジスタポインタを設定してください。コードでは**0x00**を書き込んで秒レジスタを指すようにしています。
- **マスキングエラー**：12/24時間ビット（時）のマスキングを忘れると、誤った値になる可能性があります。DS1307では、CHビット（秒）も同様です。

## 推奨される拡張機能

- **時刻の設定**：現在時刻をRTCに書き込むコードを追加します。各レジスタを設定するには`Wire.write()`を使用します。
- **アラーム機能**：特定の時刻に達したときにLEDをトリガーするアラームを実装します。
- **LCDへの表示**：シリアルモニタの代わりにI2C LCDを使用して時刻を表示します。
- **1つのバスに2つのデバイス**：アドレス**0x50**の24C01 EEPROMなど、2つ目のI2C部品を同じSDAラインとSCLラインに追加します。DS3231をもう1つ追加すると、アドレスが常に**0x68**のため競合します。

## 実際に試してみよう！

実験の準備はできましたか？Velxioでライブサンプルを開き、シミュレーションを実行してください。シリアルモニタに毎秒時刻が表示されます。仮想DS3231はお使いのコンピュータの日付と時刻から始まるため、出力は次のようになります：

```text
=== Pico I2C RTC Read ===
Reading DS3231 at 0x68

Time: 09:38:49  Date: Wed 23/12/2026
Time: 09:38:50  Date: Wed 23/12/2026
Time: 09:38:51  Date: Wed 23/12/2026
```

実際のモジュールでは、最初に一度だけ時刻を合わせる必要があります。その後は、電源を切ってもコイン電池で時計が動き続けます。

コードを変更して更新間隔を変更したり、新しい機能を追加したりできます。

[**Pico I2C RTC Readサンプルを起動する**](https://velxio.dev/examples/pico-i2c-rtc-read)

楽しいシミュレーションを！
