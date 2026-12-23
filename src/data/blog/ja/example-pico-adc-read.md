---
author: Velxio
pubDatetime: 2026-06-14T05:02:33Z
title: "Raspberry Pi Picoでアナログセンサーを読み取る — Velxio"
translationKey: example-pico-adc-read
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - adc
  - アナログ読み取り
  - 温度センサー
  - ポテンショメータ
  - arduino
  - 初心者
description: "Raspberry Pi PicoのADCを使ってアナログ入力と内蔵温度センサーを読み取る、回路とコードの解説付き初心者向けチュートリアルです。"
ogImage: "/blog/blog-shots/examples/pico-adc-read/circuit-2026-12.webp"
---
## はじめに

Velxioブログのハンズオンチュートリアルへようこそ！今回は、**Raspberry Pi PicoのADC（アナログ-デジタル変換器）** について詳しく見ていきます。Picoは非常に強力な小型ボードで、その最も優れた機能のひとつがアナログ電圧の読み取りです。センサーやポテンショメータなどに最適です。この例では、2つのポテンショメータを読み取り、何も接続していないアナログ入力がどんな値になるかを確かめ、内蔵温度センサーの読み取り方を学びます。これらすべてが、VelxioのSPICE精度のシミュレーションでブラウザ上で動作します。

![Velxioシミュレーターキャンバス上のpico-adc-read回路図](/blog/blog-shots/examples/pico-adc-read/circuit-2026-12.webp)

## 回路の解説

回路を見てみましょう。Raspberry Pi Picoに2つのポテンショメータが接続されています。

### コンポーネント

- **Raspberry Pi Pico**：処理の頭脳です。
- **ポテンショメータA0**（pot-a0）：GPIO26（A0）に接続。可動接点（SIG）はA0へ、VCCは3.3Vへ、GNDはグランドへ。
- **ポテンショメータA1**（pot-a1）：GPIO27（A1）に接続。配線は同様：SIGはA1へ、VCCは3.3Vへ、GNDはグランドへ。

### 配線の詳細

- **A0（GP26）** は青い線（`#4488ff`）でpot-a0のSIGピンに接続。
- **A1（GP27）** は緑の線（`#44cc44`）でpot-a1のSIGピンに接続。
- **A2（GP28）** には何も接続されていませんが、スケッチはこのピンも読み取ります。
- 両方のポテンショメータはPicoの3.3Vレール（赤い線）とグランド（黒い線）を共有。

注意：PicoのADCピンは3.3V対応なので、3.3V電源を使用します。ポテンショメータは分圧器として機能し、可動接点に0〜3.3Vの可変電圧を出力します。

## コードの解説

それではコードを見てみましょう。Raspberry Pi Pico用のArduinoスタイルのC++で記述されています。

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

### 重要なポイント

- **`analogReadResolution(12)`**：`analogRead()`がPicoのADCの12ビットすべて（0〜4095）を返すようにします。この行がないと、Pico用のArduinoコアは10ビット（0〜1023）しか返しません。
- **`analogRead(A0)`**：GPIO26（A0）の電圧を読み取ります。PicoコアはA0をGPIO26、A1をGPIO27、A2をGPIO28、A3をGPIO29にマッピングします。スケッチのコメントではA3が温度センサーとされていますが、実際は違います。PicoボードのGPIO29は、電源電圧（VSYSの3分の1）の測定に使われています。
- **温度計算**：内蔵センサーは、チップの温度が上がるほど低くなる電圧を出力します。式 `T = 27 - (V - 0.706) / 0.001721` で電圧を摂氏に変換します。定数0.706Vは27°Cでの電圧、0.001721 V/°Cは傾きです。このスケッチでは、式にセンサーではなくA3の電圧が渡されるため、表示される温度は意味のない値になります。ADCのチャンネル4にある本物のセンサーを読み取るには、`tempRaw`、`voltage`、`tempC`を計算する3行を、`float tempC = analogReadTemp();` の1行に置き換えます。
- **シリアル出力**：結果が1秒ごとに表示されます。

スケッチを実行すると、シリアルモニターに次のように表示されます：

```text
=== Pico ADC Read ===
A0=GP26  A1=GP27  A2=GP28  Temp=internal
12-bit resolution (0-4095), 3.3V ref

A0: 0  A1: 0  A2: 2048  Temp: -521.8 C
A0: 0  A1: 0  A2: 2048  Temp: -521.8 C
```

2つのポテンショメータはどちらも0から始まります。シミュレーションの実行中にマウスで一方を回すと、その値は4095まで上がります。A2は何も接続されていないので、2048のままです。-521.8 Cは、上で説明した誤った温度です。`analogReadTemp()`を使うと、約27 Cになります。

## 重要な概念

- **ADC解像度**：PicoのADCは12ビットで、4096段階の離散電圧レベル（0〜4095）を表現できます。基準電圧は3.3Vなので、1ステップあたり約0.8mVです。
- **アナログ vs デジタル**：ポテンショメータは連続的な電圧を提供し、ADCがそれをデジタル数値に変換します。
- **内蔵温度センサー**：外部部品なしでチップの温度を監視できる便利な機能です。
- **分圧器**：ポテンショメータは分圧器として機能し、電源電圧の一部を出力します。

## よくある落とし穴とデバッグのヒント

- **ピンのマッピング間違い**：A0はGPIO26、A1はGPIO27、A2はGPIO28です。内蔵温度センサーはどのピンにもつながっていません。`analogRead(A3)`ではなく、`analogReadTemp()`で読み取ってください。
- **フローティングピン**：ポテンショメータの可動接点が切断されていると、ADCの読み取り値がランダムになる可能性があります。常に確実な接続を確保してください。この回路ではA2がフローティングピンです。Velxioでは常に2048と表示されますが、実際のボードでは値がふらつきます。
- **シリアルモニター**：スケッチを実行すると自動的に開き、キャンバスの上にある画面のアイコン（**シリアルモニタの表示切替**）で表示と非表示を切り替えられます。スケッチは115200ボーで出力するので、モニターの速度は**自動**のままにするか、115200を選んでください。
- **読み取り値が0のまま**：ポテンショメータを回すまで、A0とA1は0と表示されます。実行直後の0は配線ミスではありません。

## 推奨拡張機能

- **3つ目のポテンショメータを追加**：3つ目のポットをGPIO28（A2）に配線し、VCCを3.3V、GNDをグランドに接続します。スケッチはすでにA2を読み取って表示しているので、コードの変更は不要です。
- **ボード上のLEDを点灯**：`setup()`に`pinMode(LED_BUILTIN, OUTPUT);`を、`loop()`の読み取りの後に`digitalWrite(LED_BUILTIN, a0 > 2048);`を追加します。1つ目のポテンショメータが中央を越えると、Pico本体のLED（GP25）が点灯します。
- **電圧を表示**：最初の読み取り値の横に`a0 * 3.3f / 4095.0f`を表示すると、可動接点の電圧（0〜3.3V）がわかります。
- **外部センサーを使用**：ポットを光センサーと温度センサーに交換します。コンポーネントピッカーには、どちらもアナログ出力付きのものがあります。**Photoresistor Sensor**のAOと**NTC Temperature Sensor**のOUTを、SIGピンがあった場所に配線すれば、同じスケッチで読み取れます。

## 自分で試してみよう！

実験の準備はできましたか？Velxioでライブサンプルを開き、回路やコードを調整してみてください。以下のリンクをクリックして、ブラウザでシミュレーションを起動してください。

[**VelxioでPico ADC読み取りサンプルを起動**](https://velxio.dev/examples/pico-adc-read)

楽しい工作を！
