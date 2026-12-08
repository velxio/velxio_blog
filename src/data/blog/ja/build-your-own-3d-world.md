---
author: Velxio
pubDatetime: 2026-12-07T21:05:00Z
title: "Velxioで回路用の3Dワールドを作ろう"
translationKey: build-your-own-3d-world
featured: false
draft: false
tags:
  - ロボット
  - シミュレーション
  - チュートリアル
  - センサー
  - arduino
  - esp32
ogImage: "/blog/blog-shots/features/3d-world/card-wide.webp"
description: "この記事では、Velxioの回路に3Dワールドを与える方法を説明します。ワールドがシミュレーションとどのようにつながるか、自分の回路からワンクリックでワールドを始める方法、エディタでシーンを組み立ててロボットをモーターやセンサーに接続する方法、シーンがworld.htmlにどのように保存されるか、そして自分だけのワールドを手書きまたはAIで書く方法を解説します。"
---

<video src="/blog/blog-shots/features/3d-world/editor.mp4" poster="/blog/blog-shots/features/3d-world/editor-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="ワールドのシーンエディタ。Editを押し、Addメニューから壁を追加してロボットの前にドラッグし、パネルで90度に回転させる。続いてロボットのパネルにシャーシ、左右のモーター、距離センサーが表示される。Runを押すと、ロボットは目の前に新しい壁を見つけ、後退して向きを変える" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Velxioの回路には**3Dワールド**を持たせることができます。シミュレーションの隣に並ぶシーンで、ファームウェアのモーターがロボットを動かし、ロボットのセンサーがシーンを読み取って返します。[前回の記事](/blog/posts/line-follower-and-maze-robots-3d-world/)では、最初からワールドが付属する2台のロボットを紹介しました。今回は自分で作る方法を扱います。自分で設計したロボット、自作のコース、迷路、あるいはロボットですらないものにも使えます。

上の動画では、障害物コースに壁を追加し、マウスで配置して回転させると、すでにそこにいたロボットが次の実行でそれを避けます。コードは一切変わっていません。ファームウェアは超音波センサーを読み取っており、そのセンサーが壁を1枚多く認識するようになっただけです。

## 目次

## ワールドとは

ワールドはプロジェクト内の1つのファイル、`world.html`です。スケッチの隣に置かれ、プロジェクトと一緒に保存・共有され、コンパイルされたりボードに送られたりすることは決してありません。エディタの隣のサンドボックス化されたフレーム内で動作し、**Run**を押すとエディタ領域がワールドに切り替わります。

ワールドと回路は、キャンバス上のパーツを通じてつながります。

- **ワールドが回路から読み取るもの:** 各DCモーターやギアモーターの駆動値（-1から1）。L293D、トランジスタ、ボード搭載のドライバなど、それを駆動するものを通じて読み取ります。各サーボの角度。各LEDが点灯しているか、どのくらいの明るさか。
- **ワールドが回路に書き込むもの:** 各センサーが測定するはずの値。ライントラッカーはその下の床の反射率を、超音波センサー（URM09、URM37、HC-SR04）は前方の最も近い障害物までの距離を、MPU6050はロボットの加速度と旋回速度を受け取ります。

ファームウェアはこれらのセンサーを、実物のセンサーを読むのとまったく同じように、`digitalRead()`、`pulseIn()`、I2Cで読み取ります。そのため、ワールドでテストするコードはそのままロボットに書き込むコードです。ワールドはボードのシミュレーションクロックで動作します。コンピュータがシミュレーションを実時間より遅く実行すれば、ロボットもそれに合わせて遅くなり、それでも`millis()`と一致します。

ワールドには2種類あります。

- **キットのシーン。** ロボット、コース、壁、箱、ランプをデータとして宣言したもので、物理演算、センサー、3Dビューと2Dビュー、エディタを備えます。この記事の大部分はこの種類についてです。
- **フリーページ。** 独自のthree.jsシーンを持つ任意のHTMLページです。部屋の中のドローン、歩行ロボット、画面が本物のデバイスの3Dモデルなど。記事の最後の部分で扱います。

## 自分の回路から始める

ボードのあるプロジェクトには、キャンバスのヘッダーにボードセレクタの隣の**3D**ボタンがあります。

![エディタ上の3Dワールドの紹介画面。「Put your circuit in a 3D world」、3つのステップ、Create、Run、Make it yours、開始用のサンプルロボットの行、そしてCreate a world for this circuit、Build with Velxio AI、Copy AI promptのボタン](/blog/blog-shots/features/3d-world/intro.webp)

1. プロジェクトを開いて**3D**を押します。ワールドのないプロジェクトでは紹介画面が表示されます。
2. **Create a world for this circuit**を押します。Velxioはキャンバスを読み取り、新しい`world.html`に開始用のシーンを書き込みます。
   - モーターはロボットになります。2つの車輪、または3つ以上のモーターがあれば4つになります。
   - ロボットにライントラッカーがあれば、黒いテープのループの上から始まります。
   - 距離センサーだけがあれば、避けるための箱と円柱が与えられます。
   - モーターのないサーボは、テーブルの上のロボットアームになります。
   - DFRobot Maqueenボードには、DFRobotのトラックマップ上の専用ロボットが与えられます。
3. **Run**を押します。

<video src="/blog/blog-shots/features/3d-world/maqueen-created.mp4" poster="/blog/blog-shots/features/3d-world/maqueen-created-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="回路からワンクリックで作られたワールド。上では、DFRobot Maqueen Liteロボットが3DでDFRobotのトラックマップのラインをたどっている。下には元の回路、Maqueen Liteボード上のBBC micro:bit V2と、そのMicroPythonプログラムのシリアルモニターが表示されている" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

上の動画はDFRobot Maqueen Lite用のライントレーサーの例で、ワールドを持たないプロジェクトです。**Create a world for this circuit**を1回、**Run**を1回押すだけで、ロボットはコースをたどっています。プログラムは変わっていません。

スターターは、モーターの名前（`left`、`right`、`izq`、`der`、またはLやRのタグ）から、あるいはそれがなければキャンバス上の順序から、どちらが左でどちらが右かを判断します。ロボットが逆方向に曲がる場合は、次のセクションで示すようにエディタで修正してください。

## エディタでシーンを組み立てる

**Edit**、ワールドのツールバーの鉛筆を押します。

| 目的 | 操作 |
|---|---|
| オブジェクトを追加する | **Add**を押し、メニューから選ぶ |
| オブジェクトを選択する | クリックする。右側にパネルが開く |
| 移動する | マット上でドラッグする |
| 回転する | 白いノブをドラッグする、または**Q**と**E**を押す |
| 少しずつ動かす | 矢印キー（**Shift**を押すと大きく動く） |
| 複製または削除する | **Ctrl+D**、**Delete**、またはパネルのボタン |
| 元に戻す・やり直す | **Ctrl+Z**と**Ctrl+Y** |

**Add**メニューには以下があります。

| グループ | オブジェクト |
|---|---|
| ロボット | Robot 2WD、Robot 4WD、Robot tank（Devastator）、Maqueen Lite、Maqueen Plus、Robot arm |
| 黒いテープのコース | ループ、楕円、8の字、直線 |
| 障害物 | 箱、壁、円柱 |
| 地形 | ランプ、橋、丘 |
| マット | マット設定。サイズ、色、グリッド |

各オブジェクトのパネルにはサイズと位置が表示されます。X、Y、回転で、センチメートルと度の単位なので、ドラッグする代わりに正確な値を入力できます。変更はワールドを再読み込みせずにそのまま`world.html`に保存され、編集中もシミュレーションは動き続けます。エディタを抜けるには**Edit**をもう一度押します。

![壁を選択したシーンエディタ。マット上のAddメニューの壁と、Length 60 cm、Width 2 cm、Height 10 cm、X、Y、Rotation、Colour、そしてDuplicateとDeleteボタンを備えたパネル](/blog/blog-shots/features/3d-world/wall-panel.webp)

### ロボットを回路に接続する

ロボットは与えたモーターでしか動かず、与えたセンサーからしか入力を受け取りません。ロボットを選択し、キャンバス上のパーツから選びます。

![エディタのロボットのパネル。Chassis「2 wheels + caster」、Motors、Left motorLとRight motorR、各側のReverseチェックボックス、Sensors、Line、sonarに設定されたDistance、Sonar servo、IMU](/blog/blog-shots/features/3d-world/robot-panel.webp)

| フィールド | 選ぶもの |
|---|---|
| **Chassis** | 2輪とキャスター、4輪、DFRobot Devastatorのようなクローラー、またはMaqueen LiteかPlus |
| **Motors: LeftとRight** | 各側に1つまたは2つのモーター。各側はそのモーターの駆動値の平均に従う |
| **Reverse** | モーターが逆に配線または取り付けられている側にチェックを入れる |
| **Line** | ライントラッカー。前部の左から右へ、最大5つ |
| **Distance** | フロントバンパー上の超音波センサー |
| **Sonar servo** | 距離センサーを回転させるサーボ。0度は右、90は前方、180は左を向く |
| **IMU** | シャーシ上のMPU6050 |

ロボットアームは代わりに4つのサーボを使います。ベース、肩、肘、グリッパーです。パネルが名前を挙げているがキャンバスにないパーツは「not in the circuit」と表示され、シーンはそれなしで動作を続けます。

ロボットはモデル元のキットのサイズと速度を持っています。

| シャーシ | 本体 | 全速時の速度 | 乗り越えられる高さ |
|---|---|---|---|
| Robot 2WD | 15 x 10.5 cm | 0.55 m/s | 1 cm |
| Robot 4WD | 20 x 11.5 cm | 0.61 m/s | 1.5 cm |
| Robot tank（Devastator） | 22.5 x 22 cm | 0.36 m/s | 3 cm |
| Maqueen Lite | 8.5 x 8.1 cm | 0.36 m/s | 0.6 cm |
| Maqueen Plus | 10.6 x 9.9 cm | 0.37 m/s | 0.7 cm |

ロボットは箱、壁、円柱、マットの端、そして互いにぶつかると止まり、乗り越えられる高さ以下のものは乗り越えて進みます。ランプの上では斜面を登り、それに合わせて傾きます。

### どこからでも見る

- **3D**と**2D**: 2Dビューはシーンを上から描画し、グラフィックスカードなしで動作します。
- **Camera**: オービット（ドラッグで回転）、ロボットの追従、または上からの視点。**Fit the mat**はシーン全体を収めます。
- **Reset**はロボットを開始位置に戻します。
- ワールドのバーの全画面ボタンで、ワールドがウィンドウ全体を占めます。戻るにはEscを押します。

## world.htmlの中のシーン

エディタの裏側では、シーンは`world.html`内のJSONブロックです。ワールドの**HTML**タブを開けば、それを読んだり手で変更したりできます。入力が止まって少しすると、ワールドが再読み込みされます。

```html
<!doctype html>
<html><body>
<script type="application/json" id="velxio-scene">
{ "version": 1, "view": "3d", "floor": { "w": 2.4, "h": 1.6, "grid": true },
  "objects": [
    { "id": "track1", "type": "track", "shape": "loop", "x": 0, "y": 0, "w": 2.1, "h": 0.9, "tape": 0.022 },
    { "id": "robot1", "type": "robot", "preset": "diff2", "x": -0.3, "y": -0.439, "rot": 0,
      "bind": { "left": ["motorL"], "right": ["motorR"], "line": ["lineL", "lineC", "lineR"] } },
    { "id": "box1", "type": "box", "x": 0.7, "y": 0.05, "w": 0.15, "d": 0.15, "h": 0.15, "color": "#c0392b" }
  ] }
</script>
<script>velxio.kit.start();</script>
</body></html>
```

- 単位はメートルと度です。マットは原点を中心に配置されます。xは右方向、yは手前から奥へ向かう方向、回転は反時計回りです。
- すべてのオブジェクトには一意の`id`、位置`x`と`y`があり、任意で`rot`、`color`、`label`を持てます。
- ロボットの`bind`は、キャンバス上のパーツをそのidで指定します。`left`と`right`はモーターのリストを、`line`は左から右へのライントラッカーを、`sonar`、`sonarServo`、`imu`はそれぞれ1つのパーツを取ります。
- その他のタイプは`track`（`loop`、`oval`、`figure8`、`line`）、`box`、`wall`、`cylinder`、`ramp`（`wedge`、`bridge`、`hill`）、`arm`です。

シーンは最大200個のオブジェクトを保持できます。回路に存在しない`bind`内のidは無視されるので、パーツを削除してもワールドが壊れることはありません。前回の記事の迷路はこの方法で作られています。16枚の壁、ゴール用のテープのパッド、そして二輪ロボットです。

## 自由なワールドを書く

キットで必要なものを描けないときは、`world.html`は任意のWebページにできます。Velxioはスクリプトの前に小さなオブジェクト`window.velxio`を置きます。これがページと回路をつなぐ唯一の窓口です。

<video src="/blog/blog-shots/features/3d-world/free-worlds.mp4" poster="/blog/blog-shots/features/3d-world/free-worlds-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="ギャラリーの4つの自由なワールドを早送りで。14個のサーボを持つ二足歩行ロボットが歩き、クアッドコプターが部屋を飛び、OLEDの顔とサーボの耳を持つデスクロボット、そして3Dモデルが実際のILI9341画面を表示する音楽プレーヤー" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

この4つはギャラリーの自由なワールドです。[14個のサーボを持つ二足歩行ロボット](https://velxio.dev/example/esp32-biped-humanoid-3d?utm_source=blog&utm_campaign=3d-world)は関節角度から歩行を計算し、[クアッドコプター](https://velxio.dev/example/esp32-quadcopter-room-3d?utm_source=blog&utm_campaign=3d-world)のフライトコントローラーはMPU-6050と3つの距離センサーを読み取り、[デスクロボット](https://velxio.dev/example/esp32-desk-robot-3d?utm_source=blog&utm_campaign=3d-world)はモーションセンサー、光センサー、DHT22で部屋を感じ取り、[音楽プレーヤー](https://velxio.dev/example/esp32-music-player-3d?utm_source=blog&utm_campaign=3d-world)の3Dモデルはファームウェアが描画するILI9341画面を表示します。

自由なワールドは次のように回路と対話します。

```js
const info = await velxio.ready();   // the boards, the parts and what each one reads or writes

velxio.onFrame((f) => {              // about 125 times per simulated second
  // f.t, f.dt  simulated time and the step since the last frame
  // f.running  true while the firmware runs
  // f.parts    { motorL: { drive, rpm }, servo1: { angle }, led1: { on, brightness } }
});

velxio.set('urm09', { distance: 42 });   // write a sensor
velxio.press('btnA');                    // press a pushbutton on the canvas
velxio.on('reset', () => { /* the firmware restarted: put the world back */ });
```

ワールドを正しく動作させる3つのルールがあります。

1. **シミュレーション時間で物を動かす。** `f.dt`を合計し、固定ステップで物理を進めます。描画は`requestAnimationFrame`で行いますが、実時間で物を動かしてはいけません。
2. **`f.running`がtrueの間だけ動かし**、`reset`で開始時の状態にすべて戻します。
3. **センサーは値が変わったときだけ書き込み**、シーンから測定します。ラインセンサーの下の床をサンプリングし、距離センサーにはレイを飛ばします。

ページはサンドボックス内で実行され、VelxioのAPI、あなたのアカウント、Cookieにはアクセスできません。スクリプトはjsDelivr、cdnjs、unpkg、esm.shから読み込まれ、three.jsもそこから取得します。

## AIに書かせる

`world.html`を自分で書く必要はありません。ワールドのバーには、書かせる方法が2つあります。

- **Velxio AI**は、あなたの回路からすでに作成されたリクエストでアシスタントを開きます。Makerプラン以上のエージェントモードでは、ワールドを書いたり変更したりし、実行中のシーンを読んで結果を確認します。無料プランでは、前のセクションのワンクリックスターターを提案します。
- **Copy AI prompt**は、ChatGPT、Claude、Gemini、その他のチャット用の完全なブリーフをコピーします。あなたのボード、パーツ、配線、ファームウェア、ワールドが読み書きできるもの、`velxio` API、そして上記のルールが含まれます。それを貼り付け、最後に希望を任意の言語で説明し（「赤いキューブをつかんで箱に入れるロボットアーム」など）、答えを**HTML**タブに貼り付けて**Run**を押します。

## 覚えておきたいこと

- **ワールドを動かすボード**は、Velxioがブラウザ内でエミュレートするものです。Arduino AVRボード、Raspberry Pi Pico、ESP32ファミリーです。STM32、Linuxが動くRaspberry Pi、サーバー側エミュレータ上のESP32では、ワールド内の何も動きません。
- **3DにはWebGLが必要です。** ない場合は、ワールドは2Dビューにフォールバックします。
- **物理は意図的にシンプルです。** 車輪は滑らず、センサーにノイズはなく、衝突は跳ね返らずにロボットを押し出し、アームは関節を動かせても物を運ぶことはできません。
- **音、タッチ、ノブ、スイッチ**はまだワールドの一部ではありません。

ギャラリーの**3D World**フィルターには、ワールドを同梱するすべての例が一覧表示されます。どれかを開いて**3D**を押せばシーンが見え、**Edit**で編集できます。または**HTML**タブを開いて、どう作られているかを読めます。[ワールドのドキュメント](https://velxio.dev/docs/worlds/overview/)には、完全なシーン形式とAPIが記載されています。
