---
author: Velxio
pubDatetime: 2026-05-10T05:01:06Z
title: "ILI9341とArduinoを使ったカラーTFTディスプレイ on Velxio"
translationKey: example-tft-display
featured: false
draft: false
tags:
  - arduino
  - tft
  - ili9341
  - spi
  - display
  - animation
  - simulator
description: "Velxioシミュレーター上でArduino UnoとILI9341 TFTディスプレイを使用するためのステップバイステップガイド。回路配線、コード解説、バウンドボールアニメーションを含みます。"
ogImage: "/blog/blog-shots/examples/tft-display/circuit.webp"
---
## はじめに

カラーTFTディスプレイは、Arduinoプロジェクトに豊かな視覚的フィードバックを追加する素晴らしい方法です。このチュートリアルでは、**ILI9341** 240x320ピクセルディスプレイをArduino Unoとともに、すべてVelxioブラウザ内シミュレーター上で使用します。SPI経由でのディスプレイ配線、必要なライブラリのインストール、静的UI要素の描画とバウンドボールのアニメーションを行うコードの書き方を学びます。ハードウェアは不要で、ブラウザだけでOKです！

![Velxioシミュレーターキャンバス上のtft-displayの回路図](/blog/blog-shots/examples/tft-display/circuit.webp)

## 回路の解説

回路はArduino UnoとILI9341 TFTディスプレイで構成されています。ディスプレイはSPIで通信するため、以下の接続を使用します。

- **SCK（シリアルクロック）** → Arduinoピン **13**（オレンジ色の線）
- **MOSI（マスターアウトスレーブイン）** → Arduinoピン **11**（オレンジ色の線）
- **CS（チップセレクト）** → Arduinoピン **10**（青色の線）
- **D/C（データ/コマンド）** → Arduinoピン **9**（緑色の線）
- **RST（リセット）** → Arduinoピン **8**（赤色の線）
- **LED（バックライト）** → Arduinoピン **7**（白色の線）

さらに、ディスプレイには電源（VCCとGND）が必要で、これらはArduinoの5VとGNDピンに接続されます（配線リストには明示されていませんが、暗黙的に接続されています）。バックライトピンはデジタル出力で制御され、ディスプレイをオンにします。

![カテゴリ別に部品をブラウズするVelxioコンポーネントピッカーモーダル](/blog/blog-shots/static/component-picker.webp)

## コードの解説

コードをステップごとに詳しく見ていきましょう。

### インクルードとピン定義

```cpp
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>
#include <SPI.h>

#define TFT_CS   10
#define TFT_DC    9
#define TFT_RST   8
#define TFT_LED   7
```

Adafruit GFXライブラリ、ILI9341ライブラリ、そしてSPIライブラリをインクルードします。ピンは配線に合わせて定数として定義されています。

### ディスプレイの初期化

```cpp
Adafruit_ILI9341 tft(TFT_CS, TFT_DC, TFT_RST);

void setup() {
  pinMode(TFT_LED, OUTPUT);
  digitalWrite(TFT_LED, HIGH);

  tft.begin();
  drawStaticUI();
}
```

制御ピンを使ってディスプレイオブジェクトを作成します。`setup()`では、ピン7をHIGHに設定してバックライトをオンにし、ディスプレイを初期化して静的ユーザーインターフェースを描画します。

### 静的UIの描画

```cpp
void drawStaticUI() {
  tft.fillScreen(BG_COLOR);

  // タイトル
  tft.setTextSize(3);
  tft.setTextColor(tft.color565(255, 220, 0));
  tft.setCursor(20, 10);
  tft.print("VELXIO TFT");

  // サブタイトル
  tft.setTextSize(2);
  tft.setTextColor(tft.color565(180, 180, 255));
  tft.setCursor(30, 50);
  tft.print("ILI9341 Demo");

  // カラーパレットバー
  tft.fillRect(10, 82, 70, 18, tft.color565(220, 50, 50));
  tft.fillRect(85, 82, 70, 18, tft.color565(50, 200, 50));
  tft.fillRect(160, 82, 70, 18, tft.color565(50, 100, 240));

  // プレイフィールドの枠線
  tft.drawRect(FX, FY, FW, FH, tft.color565(80, 80, 130));
}
```

この関数は、画面を暗い青色で塗りつぶし、異なる色とサイズでタイトルとサブタイトルを表示し、3つの色付き長方形をパレットとして描画し、ボールがバウンドするプレイフィールドエリアの輪郭を描きます。

### バウンドボールアニメーション

```cpp
int ballX = 120, ballY = 200;
int ballDX = 3, ballDY = 2;
const int BALL_R = 10;

const int FX = 5, FY = 110, FW = 230, FH = 200;

void loop() {
  // 古いボールを消去
  tft.fillCircle(ballX, ballY, BALL_R, BG_COLOR);

  // 位置を更新
  ballX += ballDX;
  ballY += ballDY;

  // フィールド境界でバウンド
  if (ballX < FX + BALL_R + 1 || ballX > FX + FW - BALL_R - 1) ballDX = -ballDX;
  if (ballY < FY + BALL_R + 1 || ballY > FY + FH - BALL_R - 1) ballDY = -ballDY;

  // ボールを描画
  tft.fillCircle(ballX, ballY, BALL_R, tft.color565(255, 140, 0));

  delay(30);
}
```

`loop()`では、現在の位置に背景色で円を描いてボールを消去し、速度成分を加算して座標を更新し、プレイフィールドの境界との衝突をチェック（必要に応じて方向を反転）し、オレンジ色でボールを描画します。30ミリ秒の遅延でスムーズなアニメーションを作成します。

![Velxio Monacoエディタでのtft-displayのソースコード](/blog/blog-shots/examples/tft-display/code.webp)

## 主要な概念

- **SPI通信**: ILI9341は高速データ転送にSPIを使用します。SCK、MOSI、CS、D/Cの各ピンが不可欠です。
- **Adafruit GFXライブラリ**: `fillScreen`、`fillRect`、`drawRect`、`fillCircle`、テキストレンダリングなどの描画プリミティブを提供します。
- **カラーフォーマット**: `color565(r,g,b)`関数は、8ビットRGBをディスプレイで使用される16ビット565形式に変換します。
- **ダブルバッファリング（シミュレート）**: 毎フレームボールを消去して再描画します。より複雑なアニメーションには、フレームバッファの使用を検討してください。

## よくある落とし穴とデバッグのヒント

- **ピン割り当ての誤り**: #defineが実際の配線と一致しているか再確認してください。不一致があると、表示されないか出力が乱れる可能性があります。
- **ライブラリの欠落**: コードには**Adafruit GFX Library**と**Adafruit ILI9341**の両方が必要です。Velxioでは、ライブラリマネージャーから追加できます。

![tft-displayで使用されているライブラリを示すライブラリマネージャーモーダル](/blog/blog-shots/examples/tft-display/libraries.webp)

- **バックライトがオフ**: ディスプレイが暗く見える場合は、LEDピンがHIGHに設定されていることを確認してください。Velxioではバックライトはシミュレートされますが、コードで制御されています。
- **SPIの競合**: 他のSPIデバイスを追加する場合は、それぞれに固有のCSピンがあり、同時に選択されないようにしてください。
- **アニメーションが遅い**: シンプルなボールには`delay(30)`で十分です。より高速な更新が必要な場合は、遅延を減らすか描画を最適化してください。

## 推奨拡張機能

- **タッチ入力の追加**: ILI9341はタッチコントローラー（例：XPT2046）と組み合わせて、インタラクティブなボタンを作成できます。
- **センサーデータの表示**: 温度センサーを読み取り、画面に値を表示します。
- **ゲーム開発**: バウンドボールを、ポテンショメータで制御するパドルを使ったPongゲームに変えます。
- **ビットマップ画像**: `drawBitmap`を使用して、カスタムグラフィックやスプライトを表示します。

## 自分で試してみよう！

実際に動作を確認してみませんか？Velxioでライブサンプルを開き、シミュレーションを実行してください。コードの編集、色の変更、ボールの速度調整が可能です。ダウンロードもセットアップも不要で、クリックするだけで学べます。

[**VelxioでTFTディスプレイデモを起動する**](https://velxio.dev/examples/tft-display)

![コンパイルと実行のコントロールがあるVelxioエディターツールバー](/blog/blog-shots/static/editor-toolbar.webp)

楽しい工作を！
