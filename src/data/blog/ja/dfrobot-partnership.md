---
author: Velxio
pubDatetime: 2026-08-19T01:10:00Z
title: "DFRobotとVelxio — 配線前に試せるUNIHIKER、HuskyLens、そして6つのGravityセンサー"
translationKey: dfrobot-partnership
featured: true
draft: false
tags:
  - パートナー
  - dfrobot
  - unihiker
  - huskylens
  - センサー
  - お知らせ
description: "DFRobotがVelxioをサポート。UNIHIKER M10、HuskyLens AIカメラ、そしてGravityシリーズ（心電図、mmWave人感、COガス、pH、土壌水分、オフライン音声認識）が42のサンプルとともにカタログに登場。この記事では、シミュレートされたセンサーが何に役立つのかを、時計の例から始めて解説します。"
ogImage: "/blog/blog-shots/partners/dfrobot/feature-card.webp"
---

シミュレーター上のほとんどのボードは、クリーンな信号を扱います。ピンがHighになり、LEDが点灯する。DFRobotのカタログは、もう一種類の電子工作です。心拍はクリーンではありません。ガレージのCO濃度、水槽のpH、「今この部屋に誰かいるか」という問いも同様です。これらこそが、DFRobotが知られるセンサーであり、このパートナーシップがVelxioにもたらすものです。すなわち、複雑な物理世界を測定するハードウェアであり、その複雑な物理世界も、コードの実行中にドラッグできるスライダーやコントロールとしてシミュレートされるのです。

これは、Velxioを支援する企業を紹介するシリーズの第4回目です。前回は [Seeed Studio](/blog/posts/seeed-studio-partnership/)、[M5Stack](/blog/posts/m5stack-partnership/)、[Pimoroni](/blog/posts/pimoroni-partnership/) を取り上げました。

## まずはUNIHIKERから

UNIHIKER M10は、DFRobotの教育向けシングルボードコンピューターです。前面に2.8インチのタッチスクリーン、内部に完全なLinuxシステム、第一言語としてのPython、そしてブレッドボードなしで教室が部品をクリップで取り付けられるエッジコネクタを備えています。Velxioでは、それはそのまま、スクリーンを備えた小型Linuxマシンとして起動します。

![The DFRobot UNIHIKER M10 and the HuskyLens AI camera as they appear on the Velxio canvas](/blog/blog-shots/partners/dfrobot/feature-card.webp)

[velxio.dev/example/unihiker-system-time](https://velxio.dev/example/unihiker-system-time) を開いて、Runを押してください。これはDFRobot自身のwikiにある「システム時刻」演習です。Pythonスクリプトが内蔵スクリーンに日付と時計を描画し、毎秒更新します。シミュレーター用に調整されたものは何もありません。重要なのは、教師がすでに使っているレッスンが、公開されたまま動作するということです。そこから、他のUNIHIKERの例は教室のニーズに沿って続きます。エッジパッド上の[信号機](https://velxio.dev/example/unihiker-traffic-light)、[デジタルピアノ](https://velxio.dev/example/unihiker-digital-piano)、[触れる星空](https://velxio.dev/example/unihiker-starry-sky)、そしてwikiで教えられている方法でSIoTダッシュボードにレポートする[IoTスマートホーム](https://velxio.dev/example/unihiker-iot-smart-home)です。

プランに関する注意点が一つあります。UNIHIKERは完全なLinuxゲストOSを実行するため、ブラウザベースのボードよりも負荷が高く、有料のVelxioプランが必要です。この記事の他のすべて、つまりArduino UnoまたはESP32上のセンサーとHuskyLensは、無料プランで実行できます。

## 議論を呼ぶ心拍

Gravity ECGの例は、最初に見せるのに最適です。配線不要で、AD8232心拍数フロントエンドがUnoに接続され、すべてのRスパイクで点滅する赤いLEDがボード上で確認できるパルスを表示します。次に、BPMスライダーを40から180までドラッグすると、シリアルモニターが計算された心拍数を出力する間、LEDがそれに追従するのを確認できます。

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/dfr-ecg-beat-led"
          title="ライブシミュレーション：DFRobot ECG、心臓の鼓動に合わせて光るLED" loading="lazy" allowfullscreen></iframe>
</div>

このスライダーこそが、シミュレートされたセンサーの全体的なアイデアです。机の上で頻脈アラームをテストするには、心拍数が毎分180回の人物を見つける必要があります。Velxioでは、コントロールをドラッグすることを意味し、[アラームの例](https://velxio.dev/example/dfr-ecg-alarm)はまさにそれを行います。しきい値、ヒステリシス、そしてこの種の回路が実用的になる前に実際に正しく理解しておく必要があるロジックです。

## Gravityシリーズ、6つのセンサー

![Velxioキャンバス上の6つのDFRobot Gravityモジュール：C4001 mmWave、DF2301Q音声認識、AD8232 ECG、MQ7 CO、pHキット、土壌水分プローブ](/blog/blog-shots/partners/dfrobot/gravity-family.webp)

これらはそれぞれ、今日からコンポーネントピッカーに含まれており、それぞれに独自の物理コントロールがあります。

- **C4001 mmWave人感センサー。** PIRではなくレーダーです。存在、距離、方向を認識します。例としては、[存在の読み取り](https://velxio.dev/example/dfr-c4001-presence)、[ナイトライト](https://velxio.dev/example/dfr-c4001-nightlight)、[距離ゾーン](https://velxio.dev/example/dfr-c4001-zones)、[接近・離脱の検出](https://velxio.dev/example/dfr-c4001-direction)があります。
- **AD8232 ECG**、上記の通り：[シリアルプロッタトレース](https://velxio.dev/example/dfr-ecg-plotter)から[アラーム](https://velxio.dev/example/dfr-ecg-alarm)までの4つの例があります。
- **MQ7 一酸化炭素。** [生の読み取り](https://velxio.dev/example/dfr-mq7-read)から、[校正済みppm読み取り](https://velxio.dev/example/dfr-mq7-ppm)、[3つのLEDによる空気質メーター](https://velxio.dev/example/dfr-mq7-levels)、[200 ppmアラーム](https://velxio.dev/example/dfr-mq7-alarm)まで。
- **アナログpHキット。** [読み取り](https://velxio.dev/example/dfr-ph-read)、[水槽の範囲ガード](https://velxio.dev/example/dfr-ph-guard)、[トレンド矢印](https://velxio.dev/example/dfr-ph-trend)、そして[2ポンプの投与コントローラー](https://velxio.dev/example/dfr-ph-dosing)。これは20行で実現する、本当に難しい制御問題です。
- **土壌水分プローブ。** [しきい値による散水](https://velxio.dev/example/dfr-soil-threshold)、[棒グラフ付きの校正済みパーセンテージ](https://velxio.dev/example/dfr-soil-percent)、[ヒステリシス付き自動灌漑](https://velxio.dev/example/dfr-soil-pump)、[ESP32ミリボルト読み取り](https://velxio.dev/example/dfr-soil-esp32)。
- **DF2301Q オフライン音声認識。** クラウドを介さずに「ハローロボット」を聞き取るモジュール。[音声制御ライト](https://velxio.dev/example/unihiker-voice-light)では、フレーズを入力または選択すると、モジュールは実際のモジュールが聞くのと同じように反応します。

## HuskyLens、学習するAIカメラ

![Velxioキャンバス上のDFRobot HuskyLens。スクリーン、Gravityコネクタ、学習ボタンを備えています](/blog/blog-shots/partners/dfrobot/huskylens.webp)

HuskyLensは、ニューラルネットワークを搭載したDFRobotのカメラです。顔、物体、色、線を認識し、学習ボタンを押すことで教えることができます。Velxioでもその個性は維持されます。シーンを与えると、I2CまたはUART経由で認識したものを報告し、DFRobot自身のArduinoライブラリは変更なしで通信します。[DFRobotの公式サンプル2つ](https://velxio.dev/example/dfr-huskylens-official-i2c)は、公開されたまま実行されます。ギャラリーはさらに、[顔認識ドアグリーター](https://velxio.dev/example/dfr-huskylens-greeter)、[物体を追跡するパンサーボ](https://velxio.dev/example/dfr-huskylens-servo)、[ライントレース用ステアリング信号](https://velxio.dev/example/dfr-huskylens-line)で構成されており、ロボットを所有する前にロボットの大部分を体験できます。

## DFRobotとの協業

DFRobotはこの作業を支援し、ハードウェアを提供してくれました。そして、彼らのドキュメント文化が残りの多くを成し遂げました。すべてのGravityモジュールには、プロトコルが詳細に記載された公開wikiページがあり、UNIHIKERのレッスンはステップバイステップで記述されています。企業がこれほど徹底的にハードウェアを文書化する場合、「シミュレーションをドキュメントに一致させる」ことはテスト可能な主張となり、彼らのライブラリが変更なしで実行されることがそのテストとなります。

ブラウザベースのシミュレーターを、自社ハードウェアが動作する本物の場所として扱ってくれたDFRobotチームに感謝します。センサーのようなテーマでは、これは通常以上に重要です。クラスはテーブルに液体を置かずにpHコントローラーを校正でき、C4001が自分のプロジェクトに適合するかどうかを検討している人は、ゼロコストで知ることができます。

物理ハードウェアは [dfrobot.com](https://www.dfrobot.com/?tracking=rzqVux) に、これらの例が従うwikiは [wiki.dfrobot.com](https://wiki.dfrobot.com/) にあります。

*このページの DFRobot ストアへのリンクはアフィリエイトリンクです。リンク経由で購入すると、お客様の追加負担なしに Velxio が少額の手数料を受け取り、シミュレーターを無料で提供し続ける助けになります。*

## ギャラリーのすべてのDFRobotサンプル

各リンクは、実行可能なプロジェクトを開きます。

**UNIHIKER M10** (有料プラン)

- [スクリーン上のシステムクロック](https://velxio.dev/example/unihiker-system-time)
- [内蔵スクリーンへのHello表示](https://velxio.dev/example/unihiker-hello-gui)
- [エッジピン2でLEDを点滅](https://velxio.dev/example/unihiker-blink-p2)
- [エッジパッド0/1/2の信号機](https://velxio.dev/example/unihiker-traffic-light)
- [ボタンA/B + ブザー](https://velxio.dev/example/unihiker-buttons-buzzer)
- [デジタルピアノ](https://velxio.dev/example/unihiker-digital-piano)
- [絵文字マスター](https://velxio.dev/example/unihiker-emoticon-master)
- [星空（スクリーンにタッチ）](https://velxio.dev/example/unihiker-starry-sky)
- [AI音声制御ライト](https://velxio.dev/example/unihiker-voice-light)
- [超音波距離計](https://velxio.dev/example/unihiker-ultrasonic-range)
- [サーボモーター制御](https://velxio.dev/example/unihiker-servo-control)
- [温湿度モニター](https://velxio.dev/example/unihiker-temp-humidity)
- [IoTスマートホーム (SIoT)](https://velxio.dev/example/unihiker-iot-smart-home)

**HuskyLens**

- [DFRobot公式I2Cサンプル](https://velxio.dev/example/dfr-huskylens-official-i2c)
- [DFRobot公式UTILITIESサンプル](https://velxio.dev/example/dfr-huskylens-official-utilities)
- [検出オブジェクトの読み取り (I2C)](https://velxio.dev/example/dfr-huskylens-track)
- [顔認識ドアグリーター](https://velxio.dev/example/dfr-huskylens-greeter)
- [物体を追跡するパンサーボ](https://velxio.dev/example/dfr-huskylens-servo)
- [ライントレース用ステアリング信号](https://velxio.dev/example/dfr-huskylens-line)
- [スクリーン制御：アルゴリズム、学習、カスタムテキスト](https://velxio.dev/example/dfr-huskylens-screen)
- [TFカードへの写真とスクリーンショット](https://velxio.dev/example/dfr-huskylens-photo)
- [UARTモード (TX0/RX0)](https://velxio.dev/example/dfr-huskylens-uart)

**Gravityセンサー**

- [ECG：シリアルプロッタでのトレース](https://velxio.dev/example/dfr-ecg-plotter)
- [ECG：心拍数の測定](https://velxio.dev/example/dfr-ecg-bpm)
- [ECG：心臓の鼓動に合わせて光るLED](https://velxio.dev/example/dfr-ecg-beat-led)
- [ECG：頻脈/徐脈アラーム](https://velxio.dev/example/dfr-ecg-alarm)
- [C4001：mmWave人感 (I2C)](https://velxio.dev/example/dfr-c4001-presence)
- [C4001：人感ナイトライト](https://velxio.dev/example/dfr-c4001-nightlight)
- [C4001：距離ゾーン](https://velxio.dev/example/dfr-c4001-zones)
- [C4001：接近または離脱](https://velxio.dev/example/dfr-c4001-direction)
- [MQ7：COレベルの読み取り](https://velxio.dev/example/dfr-mq7-read)
- [MQ7：校正済みppm読み取り](https://velxio.dev/example/dfr-mq7-ppm)
- [MQ7：3つのLEDによる空気質メーター](https://velxio.dev/example/dfr-mq7-levels)
- [MQ7：200 ppmでのCOアラーム](https://velxio.dev/example/dfr-mq7-alarm)
- [pH：pH値の読み取り](https://velxio.dev/example/dfr-ph-read)
- [pH：水槽の範囲ガード](https://velxio.dev/example/dfr-ph-guard)
- [pH：トレンド矢印付きスムーズな読み取り](https://velxio.dev/example/dfr-ph-trend)
- [pH：2ポンプ投与コントローラー](https://velxio.dev/example/dfr-ph-dosing)
- [土壌水分：散水しきい値](https://velxio.dev/example/dfr-soil-threshold)
- [土壌水分：校正済みパーセンテージ + 棒グラフ](https://velxio.dev/example/dfr-soil-percent)
- [土壌水分：ヒステリシス付き自動灌漑](https://velxio.dev/example/dfr-soil-pump)
- [土壌水分：ESP32ミリボルト読み取り](https://velxio.dev/example/dfr-soil-esp32)

UNIHIKERのピン配置と機能は、ボードリファレンスに記載されています：[UNIHIKER M10](https://velxio.dev/docs/boards/reference/unihiker-m10/)。
