---
author: Velxio
pubDatetime: 2026-06-13T05:02:50Z
title: "Pico SPIループバック：RP2040のシリアル通信をテストする"
translationKey: example-pico-spi-loopback
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - spi
  - ループバック
  - 通信
  - arduino
description: "Velxioのブラウザ内シミュレーターを使用して、Raspberry Pi PicoでSPIループバックを構築およびテストするためのステップバイステップガイド。回路配線、コード解説、デバッグのヒントを含みます。"
ogImage: "/blog/blog-shots/examples/pico-spi-loopback/circuit-2026-12.webp"
---
## はじめに

SPI（Serial Peripheral Interface）は、マイクロコントローラをセンサー、ディスプレイ、その他の周辺機器に接続するために広く使用される同期式シリアル通信プロトコルです。このチュートリアルでは、Velxioのブラウザ内シミュレーターを使用して、Raspberry Pi Pico上で簡単なSPIループバックテストを構築します。PicoはSPI0から5つのバイトを送信し、MOSIピンとMISOピンをつなぐ1本の配線が、それぞれのバイトをそのままPicoに戻します。これは、より複雑なプロジェクトに進む前に、SPIハードウェアと配線が正しく動作していることを確認するための優れた方法です。

![Velxioシミュレーターキャンバス上のpico-spi-loopbackの回路図](/blog/blog-shots/examples/pico-spi-loopback/circuit-2026-12.webp)

## 回路の解説

この回路のコンポーネントと配線を見てみましょう。

### コンポーネント

- **Raspberry Pi Pico**（この回路の頭脳）
- **ジャンパー線1本**（シミュレーターではオレンジ色）：MOSIピン（GP19）とMISOピン（GP16）をつなぎます

### 配線

PicoのSPI0ピンは次のようにマッピングされています：
- **MOSI（マスター出力スレーブ入力）**：GP19、物理ピン25（Picoのピン配置図ではSPI0 TX）
- **MISO（マスター入力スレーブ出力）**：GP16、物理ピン21（同じくSPI0 RX）
- **SCK（シリアルクロック）**：GP18、物理ピン24（このテストでは何も接続しません）
- **CS（チップセレクト）**：GP17、物理ピン22（このループバックテストでは使用しません）

接続する配線は1本だけです。オレンジ色の配線（`#ff8800`）でGP19とGP16をつなぎます。両端とも同じボード上にあるため、ほかに必要なものはなく、グランド線もいりません。

このシンプルなセットアップでループが閉じます。PicoがMOSIに送信したデータは、そのままMISOに戻ってきます。

## コード解説

以下がPico用の完全なArduinoスケッチです：

```cpp
// Raspberry Pi Pico — SPI Loopback Test
// Sends bytes over SPI0 and reads the loopback response
// Default SPI0 pins: MISO=GP16, MOSI=GP19, SCK=GP18, CS=GP17

#include <SPI.h>

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("=== Pico SPI Loopback Test ===");
  Serial.println("SPI0: MISO=GP16, MOSI=GP19, SCK=GP18");
  Serial.println();

  SPI.begin();
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE0));

  // Send test bytes
  byte testBytes[] = {0x55, 0xAA, 0xFF, 0x00, 0x42};
  int count = sizeof(testBytes);

  Serial.println("Sending bytes and reading loopback:");
  for (int i = 0; i < count; i++) {
    byte rxByte = SPI.transfer(testBytes[i]);
    Serial.print("  TX: 0x");
    if (testBytes[i] < 16) Serial.print('0');
    Serial.print(testBytes[i], HEX);
    Serial.print("  RX: 0x");
    if (rxByte < 16) Serial.print('0');
    Serial.print(rxByte, HEX);
    Serial.print("  ");
    Serial.println(rxByte == testBytes[i] ? "MATCH" : "DIFFER");
  }

  SPI.endTransaction();
  Serial.println();
  Serial.println("SPI test complete.");
}

void loop() {
  delay(10000);
}
```

### 動作の仕組み

1. **シリアル設定**：115200ボーでシリアル通信を開始し、結果をシリアルモニターに出力します。
2. **SPI初期化**：`SPI.begin()`でSPI0ペリフェラルを初期化します。`SPI.beginTransaction()`は、クロック速度1 MHz、MSBファーストのデータ順序、SPIモード0（CPOL=0、CPHA=0）でバスを設定します。
3. **テストデータ**：5つのテストバイト（`0x55`、`0xAA`、`0xFF`、`0x00`、`0x42`）の配列を定義します。これらは、交互ビット、全1、全0、および混合パターンをカバーします。
4. **ループバック転送**：各バイトに対して`SPI.transfer()`を呼び出します。この関数はMOSIに1バイトを送信し、同時にMISOから1バイトを受信します。2つのピンは配線でつながっているため、受信したバイトは送信したバイトと一致するはずです。
5. **結果表示**：スケッチは、送信（TX）および受信（RX）されたバイトを16進数で表示し、さらに「MATCH」または「DIFFER」のステータスを表示します。
6. **クリーンアップ**：`SPI.endTransaction()`でSPIバスを解放します。

スケッチを実行すると、シリアルモニターに次のように表示されます：

```text
=== Pico SPI Loopback Test ===
SPI0: MISO=GP16, MOSI=GP19, SCK=GP18

Sending bytes and reading loopback:
  TX: 0x55  RX: 0x55  MATCH
  TX: 0xAA  RX: 0xAA  MATCH
  TX: 0xFF  RX: 0xFF  MATCH
  TX: 0x00  RX: 0x00  MATCH
  TX: 0x42  RX: 0x42  MATCH

SPI test complete.
```

## 主要な概念

- **SPIプロトコル**：SPIは全二重同期プロトコルで、マスター（Pico）と1つ以上のスレーブを持ちます。4本の配線（MOSI、MISO、SCK、CS（チップセレクト））を使用します。このループバックテストで配線するのはMOSIとMISOだけです。PicoはGP18にクロックを出力しますが、それを使う2つ目のチップはなく、選択する相手もありません。
- **ループバック**：MOSIをMISOに接続することで、マスターは自身が送信したデータを受信できます。これは、SPIハードウェアと配線が機能していることを確認する一般的なテストです。
- **SPIモード**：モード（0、1、2、または3）は、クロックの極性と位相を定義します。モード0（CPOL=0、CPHA=0）が最も一般的です。
- **ボーレート**：シリアルモニターのボーレート（115200）は、スケッチの`Serial.begin()`設定と一致している必要があります。

## よくある落とし穴とデバッグのヒント

- **ピンマッピングの誤り**：スケッチはSPIピンを設定していないため、`SPI.begin()`はPicoのデフォルトのピン（MOSIはGP19、MISOはGP16）を使用します。ボード上ではこの2つの間にGP18、GND、GP17があるので、ピンを数えてから配線してください。Velxioでは、ピンの上にマウスを置くと名前が表示されます。
- **グランドの欠落**：この回路では2つのピンが同じボード上にあるため、グランド線は必要ありません。ほかのデバイスを接続するときは、そのGNDをPicoのGNDにつないでください。グランドが共通でないと、互いの信号を確実に読み取れません。
- **シリアルモニターに出力が表示されない**：シリアルモニターはスケッチを実行すると自動的に開き、キャンバスの上にある画面のアイコン（**シリアルモニタの表示切替**）で表示と非表示を切り替えられます。スケッチは115200ボーで出力するので、モニターの速度は**自動**のままにするか、115200を選んでください。
- **テストのあと何も表示されない**：テストが実行されるのは1回だけです。バイトは`setup()`で送信され、`loop()`は待機するだけです。テストを繰り返すには、シミュレーションを停止してからもう一度実行してください。
- **ループバックが機能しない**：DIFFERと表示される行がある場合、配線がGP19とGP16をつないでいません。MISOに何も接続されていないと、Velxioではすべてのバイトが0xFFとして読み取られるため、MATCHと表示されるのは0xFFの行だけで、それも偶然の一致です。実際のPicoでは、起動時にピンの内蔵プルダウン抵抗が有効になっているため、通常は0x00が読み取られ、偶然一致するのは0x00の行になります。

## 推奨される拡張

- **ループを切る**：シミュレーションを停止し、配線をクリックして削除してから、スケッチをもう一度実行します。5行のうち4行がDIFFERになります。これがMISOラインが切れたときの表示です。
- **異なるSPIモードの使用**：`SPI_MODE0`を`SPI_MODE1`、`SPI_MODE2`、または`SPI_MODE3`に変更します。Picoは同じクロックで送信と受信を行うため、5行すべてがMATCHのままです。モードが重要になるのは、バスに別のチップを接続したときです。その場合は、両方が同じモードを使う必要があります。
- **クロック速度の向上**：`1000000`を`8000000`（8 MHz）または`16000000`（16 MHz）に変更します。これほど短い配線なら、バイトは一致したままのはずです。
- **好きなバイトを送信する**：`testBytes`に値を追加します。`count`は`sizeof(testBytes)`から求めているので、追加した値も`for`ループで送信されます。
- **実際のSPIデバイスとのインターフェース**：ループバックをSPIセンサー（例：温度センサー）に置き換えて、そのデータを読み取ります。

## 自分で試してみよう

このプロジェクトを構築する準備はできましたか？Velxioでライブサンプルを開いて、実験を始めましょう：

[**VelxioでPico SPIループバックを開く**](https://velxio.dev/examples/pico-spi-loopback)

Velxioエディターツールバーを使用してコードをコンパイルおよび実行し、シリアルモニターを開いて結果を確認します。キャンバスツールバーを使用すると、回路のズームやパンができます。コンポーネントを追加する必要がある場合は、コンポーネントピッカーを使用します。

![コンパイルと実行のコントロールがあるVelxioエディターツールバー](/blog/blog-shots/static/editor-toolbar.webp)

![シミュレーションビューポートの上にあるVelxioキャンバスツールバー](/blog/blog-shots/static/canvas-toolbar.webp)

![カテゴリ別にパーツをブラウズするVelxioコンポーネントピッカーモーダル](/blog/blog-shots/static/component-picker.webp)

それでは、楽しい製作を！
