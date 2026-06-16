---
author: Velxio
pubDatetime: 2026-06-08T05:02:25Z
title: "Pico Serial Echo: VelxioでRP2040のUARTをテストする"
translationKey: example-pico-serial-echo
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - rp2040
  - シリアル
  - uart
  - エコー
  - led
  - 初心者
description: "VelxioでPico Serial Echoの例を学ぶ初心者向けチュートリアル。RP2040を使ったUART通信、シリアルエコー、ハートビートタイミングを解説します。"
ogImage: "/blog/blog-shots/examples/pico-serial-echo/circuit.webp"
---
## はじめに

Velxioチュートリアルへようこそ！今日は、Raspberry Pi Pico（RP2040）向けの**シリアルエコー**テストを構築します。このプロジェクトは、マイクロコントローラでのシリアル通信の仕組みを理解したい初心者に最適です。UARTを介したデータの送受信、LEDを使った視覚的なインジケーターの追加、そしてシンプルなハートビートタイマーの実装方法を学べます。

![Velxioシミュレーターキャンバス上のpico-serial-echoの回路図](/blog/blog-shots/examples/pico-serial-echo/circuit.webp)

## 回路の解説

この回路は驚くほどシンプルです。必要な部品はたった2つだけです：

- **Raspberry Pi Pico**（頭脳）
- **黄色LED**（シリアルアクティビティの視覚的インジケーター）

### 配線

1. 黄色LEDの**アノード（A）**をPicoの**TX**ピンに接続します。TXピンはシリアル送信に使用されるため、Picoがデータを送信するたびにLEDが点滅します。
2. LEDの**カソード（C）**を**GND**（Picoの任意のグランドピン）に接続します。

これで完了です！LEDはTXラインに直列に配線されているため、Picoが送信するときに点灯します。これにより、シリアルデータが流れていることを視覚的に確認できます。

![コンパイルと実行のコントロールがあるVelxioエディターツールバー](/blog/blog-shots/static/editor-toolbar.webp)

## コードの解説

コードを見ていきましょう。Velxioエディターを開くと、以下のスケッチが表示されます：

```cpp
// Raspberry Pi Pico — Serial Echo Test
// Echoes received characters and prints a heartbeat every 2 seconds

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("=== Pico Serial Echo ===");
  Serial.println("Type something and press Enter.");
  Serial.println();
}

unsigned long lastHeartbeat = 0;

void loop() {
  // Echo any incoming characters
  while (Serial.available()) {
    char c = Serial.read();
    Serial.print("Echo: ");
    Serial.println(c);
  }

  // Heartbeat every 2 seconds
  if (millis() - lastHeartbeat >= 2000) {
    lastHeartbeat = millis();
    Serial.print("[Heartbeat] Uptime: ");
    Serial.print(millis() / 1000);
    Serial.println("s");
  }
}
```

### 動作の仕組み

- **`setup()`**：シリアル通信を**115200ボー**で初期化します。短い遅延の後、ウェルカムメッセージを表示します。
- **`loop()`**：2つの主要なタスクを実行します：
  1. **エコー**：シリアルポートにデータが利用可能かどうかを確認します。ある場合、1文字を読み取り、「Echo:」というプレフィックスを付けて返信します。
  2. **ハートビート**：2000ミリ秒（2秒）ごとに、システムの稼働時間を秒単位で表示するハートビートメッセージを出力します。

`lastHeartbeat`変数は、`millis()`を使用してノンブロッキングなタイミングで、最後にハートビートが出力された時刻を追跡します。

## 主要な概念

### シリアル通信（UART）

UART（Universal Asynchronous Receiver/Transmitter）はシンプルなシリアルプロトコルです。PicoのTXピンはデータを送信し、RXピンはデータを受信します。この例では出力にTXのみを使用していますが、エコー機能は（シリアルモニターを介して）RXも使用します。

### `millis()`を使ったノンブロッキングタイミング

プログラム全体を停止させる`delay()`の代わりに、`millis()`を使用して経過時間をチェックします。これにより、エコーループを継続的に実行しながら、定期的にハートビートを出力できます。

### 視覚的インジケーターとしてのLED

LEDをTXピンに接続することで、シリアルアクティビティをリアルタイムで視覚化できます。Picoが文字を送信するたびに、LEDが短く点滅します。

## よくある落とし穴とデバッグのヒント

- **ボーレートの不一致**：シリアルモニターが**115200ボー**に設定されていることを確認してください。文字化けが表示される場合は、ボーレートを確認してください。
- **LEDが点滅しない**：LEDの極性（アノードをTXに、カソードをGNDに）を確認してください。また、Picoが実際に送信しているかどうか（例：シリアルモニターに何か入力する）も確認してください。
- **エコーが返ってこない**：PicoのRXピンにデータを送信していることを確認してください。Velxioでは、シリアルモニターがこれを自動的に処理します。
- **ハートビートが出力されない**：`lastHeartbeat`が`unsigned long`として宣言されていること、および比較ロジックが正しいことを確認してください。

![シミュレーションビューポートの上にあるVelxioキャンバスツールバー](/blog/blog-shots/static/canvas-toolbar.webp)

## 推奨される拡張機能

基本的なエコーが動作したら、以下の拡張に挑戦してみてください：

1. **RX LEDの追加**：もう1つのLEDをRXピンに接続し、データ受信時に点灯させます。
2. **コマンド解析**：単にエコーするだけでなく、「LED ON」や「LED OFF」のようなコマンドを解釈して外部LEDを制御します。
3. **複数のボーレート**：シリアルコマンドでボーレートを変更できるようにします。
4. **コンソールへのログ**：受信データをバッファに保存し、要求に応じて出力します。

![カテゴリ別に部品をブラウズするVelxioコンポーネントピッカーモーダル](/blog/blog-shots/static/component-picker.webp)

## 行動を促す

実際に試してみませんか？Velxioでライブサンプルを開いて、実験を始めましょう：[Pico Serial Echo on Velxio](https://velxio.dev/examples/pico-serial-echo)。コードを変更したり、LEDの色を変えたり、新しい部品を追加したりできます。楽しいハッキングを！
