---
author: Velxio
pubDatetime: 2026-12-07T21:00:00Z
title: "ライントレーサーと迷路探索ロボット、3D Worldで実際のファームウェアを動かす"
translationKey: line-follower-and-maze-robots-3d-world
featured: true
draft: false
tags:
  - ロボット
  - esp32-s3
  - dfrobot
  - センサー
  - シミュレーション
  - arduino
ogImage: "/blog/blog-shots/projects/robots-3d-world/card-wide.webp"
description: "この記事では、Velxioの3D Worldで動作するDFRobot Romeo ESP32-S3上の2台のロボットを紹介します。障害物の前で停止する4輪ライントレーサーと、左手の法則で迷路の中央を見つける2輪ロボットです。回路と3Dシーンがどのようにつながっているか、各ロボットがどのようにセンシングして判断するか、その背後にあるコード、そして両方をブラウザで実行する方法を解説します。"
---

<video src="/blog/blog-shots/projects/robots-3d-world/line-stack.mp4" poster="/blog/blog-shots/projects/robots-3d-world/line-stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="1つのシミュレーションを2つの視点で見たもの。上は3D World。4輪ロボットが黒いテープのループをたどり、遠くの直線にオレンジ色の箱が現れるとロボットはその手前で停止し、箱が消えると再び走り出す。下は同じ瞬間の回路。4つのギアモーターを備えたRomeo ESP32-S3ボードがあり、ロボットが待機している間はrpmの読み取り値がゼロに下がる。シリアルモニターではファームウェアがラインセンサーと、9 cmまで下がる距離を出力している" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

上の動画は1つのシミュレーションを2つの側面から見たものです。下はVelxioのエディター上の回路で、DFRobot Romeo ESP32-S3ボード、4つのギアモーター、3つのライントラッカー、超音波センサーがあり、その横にシリアルモニターがあります。上はその回路の**3D World**で、テープのループが貼られたマットの上に、その回路が作るはずのロボットがいます。**Run**を押すと、エミュレートされたESP32-S3上のファームウェアがキャンバス上のモーターを駆動し、モーターがWorld内の車輪を駆動し、Worldがキャンバス上のセンサーに「見えているもの」を伝えます。ロボットの前に箱が現れると、超音波センサーがそれを読み取り、ファームウェアがモーターを停止し、シリアルモニターには距離が9 cmまで下がる様子が表示されます。

ファームウェアは実機ボード向けのごく普通のArduinoスケッチです。その中にはロボットがシミュレーションされていることを知る部分は一切ありません。この記事では、このように動作する2台のロボットを紹介します。どちらもVelxioのサンプルギャラリーにあります。

| ロボット | 動作 | 部品 | 開く |
|---|---|---|---|
| Romeo ESP32-S3 ライントレーサー | テープのループをたどり、障害物の前で停止する | ギアモーター4つ、Gravityライントラッカー3つ、URM09超音波センサー | [velxio.dev/example/dfrobot-romeo-esp32s3-line-robot-3d](https://velxio.dev/example/dfrobot-romeo-esp32s3-line-robot-3d?utm_source=blog&utm_campaign=robots-3d-world) |
| Romeo ESP32-S3 迷路探索ロボット | 左手の法則で5 x 5の迷路の中央を見つける | DCモーター2つ、サーボ上のURM09、ライントラッカー、LED | [velxio.dev/example/dfrobot-romeo-esp32s3-maze-3d](https://velxio.dev/example/dfrobot-romeo-esp32s3-maze-3d?utm_source=blog&utm_campaign=robots-3d-world) |

## 目次

## 実行方法

1. 表から2つのサンプルのいずれかを開きます。スケッチ、回路、Worldが一緒に読み込まれます。
2. **Run**を押します。VelxioがスケッチをESP32-S3向けにコンパイルして起動します。スケッチの初回コンパイルには最大1分かかることがあります。それ以降はビルドキャッシュから読み込まれます。
3. エディター領域がWorldに切り替わり、回路はその横に残ります。ロボットが走る間、キャンバス上でモーターが回る様子を観察してください。
4. **Serial**モニターを開いて、ファームウェアが出力する内容を読みます。ライントレーサーではラインセンサーと距離、迷路探索ロボットではセルごとに1行です。
5. World独自のコントロールを使います。**Camera**で周回、ロボットの追従、真上からの表示を切り替え、全画面ボタンでWorldをウィンドウ全体に広げ、ライントレーサーでは**Obstacle**でトラック上に箱を落とせます。

どちらもハードウェアなしで、サインインなしで実行できます。

## 回路とWorldのつながり

回路とWorldは1つのシミュレーションの2つの半分であり、キャンバス上の部品によって結びついています。

![ファームウェアとWorldの間のループ。エミュレートされたESP32-S3がファームウェアを実行してピンを設定する。Velxioが各モーターの駆動と各サーボの角度を読み取り、Worldに送る。Worldはロボットを動かし、シーンを計測する。各ライントラッカーの下の床と、距離センサーの前方にある最も近い壁を測る。Velxioがそれらの読み取り値をセンサー部品に書き込み、ファームウェアがdigitalReadとpulseInでそれらを読む](/blog/blog-shots/projects/robots-3d-world/world-loop.svg)

1. **ファームウェアがピンを設定する。** Romeo ESP32-S3では各モーターにボード上のDRV8876ドライバーがあり、1つのピンが方向を設定し、PWMピンが速度を設定します。
2. **Velxioがモーターを読み取る。** ピンとモーターの間に何があっても、各モーターの駆動を-1から1の範囲で算出します。ここではオンボードのドライバーですが、他の回路ではL293Dやトランジスタの場合もあります。サーボの角度も同様です。
3. **Worldがロボットを動かす。** 各側の車輪はその側のモーターの駆動に従い、少しの慣性と小さなデッドバンドを持ち、ロボットは壁や箱に当たると止まります。
4. **Worldがシーンを計測する。** 各ライントラッカーの下の床をサンプリングし、超音波センサーから最も近い障害物へレイを飛ばします。
5. **Velxioが読み取り値をセンサー部品に書き込み、** ファームウェアは次の`digitalRead()`や`pulseIn()`でそれを読み取ります。実機のセンサーを読むのと同じです。

これはシミュレーション上の1秒あたり約125回行われます。Worldはあなたの壁時計ではなく、ボードのシミュレーションクロックで動作します。コンピューターがシミュレーションを半分の速度で実行すれば、ロボットも半分の速度で動き、その動きはファームウェアの`millis()`と依然として一致します。

## ライントレーサー

最初のロボットは、DFRobotの4WDキット風の4輪カーです。Romeo ESP32-S3にはボード上に4つのモータードライバーがあるため、配線は短く済みます。

| パーツ | Romeo ESP32-S3 |
|---|---|
| 前左、前右、後左、後右のギアモーター（50:1） | M1、M2、M3、M4 |
| Gravityライントラッカー SEN0017、左、中央、右 | GPIO 4、5、6 |
| Gravity URM09超音波センサー（SEN0388）、Trigモード | GPIO 16 |

Worldは2.4 x 1.6 mのマットで、22 mmの黒いテープによる2.1 x 0.9 mのループがあります。3つのライントラッカーはフロントバンパーに18 mm間隔で並んでいるため、直線では中央のものがテープの上にあり、両外側のものは白い部分の上にあります。

<video src="/blog/blog-shots/projects/robots-3d-world/line-follow.mp4" poster="/blog/blog-shots/projects/robots-3d-world/line-follow-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="4輪ロボットの後ろからのWorldのフォローカメラ。ロボットは黒いテープに沿って走り、カーブを曲がり、超音波センサーの水色のコーンが前方を掃引する" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

### 判断の仕組み

各トラッカーは黒いテープの上でLOW、白いマットの上でHIGHを読み取ります。スケッチは3つの読み取り値を5つの動作のいずれかに変換します。

| 左 | 中央 | 右 | ロボットの動作 |
|---|---|---|---|
| 任意 | 任意 | 任意 | URM09が15 cm未満を読み取ったら、停止して待機 |
| 黒 | 任意 | 白 | 左折、左車輪40、右車輪170 |
| 白 | 任意 | 黒 | 右折、左車輪170、右車輪40 |
| その他 | 黒 | その他 | 両側150で直進 |
| 中央または片側にテープがない | | | ロスト、最後に曲がった方向へスピンして戻る |

速度は255を最大とするPWM値です。以下がこれを実現するループで、サンプルそのままのコードです。

```cpp
void loop() {
  if (millis() - lastPing >= 50) { lastPing = millis(); cm = readCm(); }

  bool L = digitalRead(LINE_L) == LOW;
  bool C = digitalRead(LINE_C) == LOW;
  bool R = digitalRead(LINE_R) == LOW;

  if (cm < STOP_CM) {
    drive(0, 0);                                   // something ahead: wait
  } else if (L && !R) {
    drive(TURN_SLOW, TURN_FAST); lastTurn = -1;    // tape on the left
  } else if (R && !L) {
    drive(TURN_FAST, TURN_SLOW); lastTurn = +1;    // tape on the right
  } else if (C) {
    drive(CRUISE, CRUISE);                         // centred
  } else if (lastTurn < 0) {
    drive(-80, 150);                               // lost: search left
  } else {
    drive(150, -80);                               // lost: search right
  }

  if (millis() - lastPrint >= 500) {
    lastPrint = millis();
    Serial.printf("line %d%d%d  distance %.0f cm\n", L, C, R, cm);
  }
  delay(2);
}
```

`drive(left, right)`は各側の2つのモーターをまとめて設定します。方向ピンは符号から、PWMデューティは大きさから決まります。ロボットは戦車のように、片側を他方より速く動かすことで曲がります。

### 障害物の前で停止する

TrigモードのURM09は1本のピンを双方向で使います。スケッチは10 µsのパルスを送り、ピンを入力に切り替えて、エコーの時間を計測します。センチメートル単位の距離は、マイクロ秒単位のエコー時間を58で割ったものです。

```cpp
float readCm() {
  pinMode(URM09, OUTPUT);
  digitalWrite(URM09, LOW);  delayMicroseconds(2);
  digitalWrite(URM09, HIGH); delayMicroseconds(10);
  digitalWrite(URM09, LOW);
  pinMode(URM09, INPUT);
  unsigned long us = pulseIn(URM09, HIGH, 40000);
  return us == 0 ? 500 : us / 58.0;
}
```

Worldでは、センサーのビームは6度間隔で5本のレイからなる扇状で、読み取り値はそれらが当たった最も近いものです。**Obstacle**を押すと、遠くの直線に箱が落ちてきます。ファームウェアは15 cmで判断しますが、ロボットは箱から8〜11 cmの位置で停止します。50 msごとにpingを送り、実際のロボットと同様に、駆動がゼロになった後もモーターがしばらく惰性で動くためです。この記事の冒頭の動画では、シリアルモニターに読み取り値が9〜10 cmで落ち着く様子が表示されています。もう一度**Obstacle**を押すと、ロボットは走り続けます。

ループを1周するのにシミュレーション時間で約16秒かかり、ロボットはテープの中央から8 mm以上外れることはありません。

## 迷路探索ロボット

2台目のロボットは、サーボに取り付けた超音波センサーを1つ備えた2輪車です。その仕事は、見たことのない迷路の中央を見つけることです。

<video src="/blog/blog-shots/projects/robots-3d-world/maze-stack.mp4" poster="/blog/blog-shots/projects/robots-3d-world/maze-stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="実速度の3倍で動く迷路探索ロボット。上段は真上から見た迷路：青いロボットが各セルで停止し、ソナービームが左、前方、右へと向き、角から中央の緑のパッドへと進んでいく。下段は回路：Romeo ESP32-S3、2つのモーター、URM09を回転させるサーボ、ロボットがゴールに到達すると点灯するLED、そしてセルごとに1行を出力するシリアルモニター" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

動画は実速度の3倍で再生されています。迷路は30 cmのセルが5 x 5で、壁の高さは10 cmです。ロボットは南西の角から北を向いてスタートします。ゴールは中央のセルで、床に濃い緑色のテープのパッドで印が付けられています。

| 部品 | Romeo ESP32-S3 |
|---|---|
| 左右のDCモーター | M1とM2、PH/ENモード（PMODEジャンパー装着） |
| Gravity URM09超音波センサー、Trigモード | GPIO 16 |
| URM09を回転させるサーボ | GPIO 38、5 Vヘッダーから給電 |
| 機首下のGravityライントラッカー | GPIO 4、テープ上でLOW |
| 220オーム抵抗付きの緑色LED | GPIO 5、ゴールで点灯 |

### 左手の法則

ロボットは左側に壁を保ちます。各セルで停止して確認します。まず左、次に前方、そして右へと、必要な分だけ見ます。その順序で最初に開いている道を選び、3つすべてが塞がっているときだけ引き返します。

![ロボットの経路を示す例の迷路の上面図：南西の角のスタートから左側の壁に沿って22セルを進み、2つの行き止まりで引き返し、中央のセルのゴールパッドに到達する](/blog/blog-shots/projects/robots-3d-world/maze-path.svg)

この法則が機能するのは、この迷路では任意の2つのセル間にちょうど1つの経路しかないからです。するとすべての壁が外壁とともに1つの連結した部分を形成し、その部分に手を当て続けるロボットはすべてのセルを順に訪れ、中央のセルも含まれます。ここでは22セルと2つの行き止まりを経て、シミュレーション時間で約51秒で到達します。これを壊す要因は2つあり、どちらも試す価値があります。迷路にループができるように壁を1つ取り除くと、ロボットは永遠に周回し続ける可能性があります。テープのパッドを取り除くと、到着したことに永遠に気づきません。

ファームウェアはセルごとに1行を出力し、測定した内容と選択した内容を示します：

```text
cell 0,0 facing N: left wall (13.2 cm) ahead open (35.2 cm) -> ahead
cell 0,1 facing N: left wall (13.2 cm) ahead wall (6.0 cm) right open (43.2 cm) -> right
cell 1,1 facing E: left open (27.0 cm) -> left
cell 1,2 facing N: left wall (16.2 cm) ahead open (35.9 cm) -> ahead
...
cell 4,4 facing N: left wall (15.5 cm) ahead wall (4.6 cm) right wall (10.9 cm) -> back
...
cell 3,2 facing W: left wall (13.9 cm) ahead open (35.3 cm) -> ahead
In the goal: cell 2,2 after 51.0 s and 22 cells
```

壁は22 cmより近い値を読んだときに塞がっているとみなされます。セルの中央からは、ロボットの横の壁は約13 cm、前方の壁は約5 cmと読まれます。

### 1つのセンサーで見る

<video src="/blog/blog-shots/projects/robots-3d-world/maze-follow.mp4" poster="/blog/blog-shots/projects/robots-3d-world/maze-follow-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="迷路ロボットの後ろからのWorldのフォローカメラ：ロボットがセルで停止し、超音波センサーの水色のビームが左の壁、次に前方へと振られ、ロボットが旋回して次のセルへと走り出す" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

サーボ上の1つのセンサーは慎重に読み取る必要があります。サーボがまだ回転している間に取得した読み取り値は、間違った壁を測定してしまうからです。スケッチは次の3つの条件が満たされたときだけ読み取り値を受け入れます：

- サーボが到着する時間（スケッチは毎秒600度を想定）と、さらに落ち着くための0.12秒が経過していること；
- その読み取り値を生成したpingがその後に送信されていること；
- 直前の読み取り値と0.3 cm以内で一致すること。

エコーは`pulseIn()`ではなく割り込みで計測されるため、ループがそれを待つことはありません：

```cpp
void IRAM_ATTR onEcho() {
  if (digitalRead(SONAR)) echoRise = micros();
  else if (echoRise) { echoUs = micros() - echoRise; echoDone = true; }
}
```

サーボにもライブラリは不要です。スケッチはESP32-S3のLEDCペリフェラルから50 Hzで駆動し、0から180度に対して544から2400 µsのパルスを出力します。

### エンコーダーなしで動く

ロボットにはホイールエンコーダーもジャイロもありません。モーターに与える駆動量によって1セル分移動するか、4分の1回転します。フル駆動が0.553 m/s（66 mmのホイールで160 rpm）であることを知っているので、駆動量×速度×時間を積算して30 cm移動するか90度回転するまで進み、オーバーシュートしないように駆動量を徐々に上げ下げします。

このような推測航法はドリフトするため、ロボットは停止中に読み取った壁に基づいて自己補正します：

- 前方の壁は、セルのどこで停止したかを示します。旋回する前に、中央へ向かって前進または後退します；
- 横の壁は、通路の中央からどれだけ離れているかを示します；
- 直進移動の前後に読み取った左の壁は、移動中に方位がどれだけ回転したかを示します。

各補正は次の移動に反映されます。

## ギャラリーのその他のロボット

同じWorldで他のロボットも動きます。ギャラリーを開いて**3D World**でフィルタリングするとすべて見られます。以下はライントレースや障害物回避を行うものです：

| 例 | ボード | 内容 |
|---|---|---|
| [Arduino Uno 2WDライントレーサー](https://velxio.dev/example/uno-l293d-line-follower-3d?utm_source=blog&utm_campaign=robots-3d-world) | Arduino Uno | L293Dドライバー、2つのDCモーター、3つのライントラッカー |
| [2台のESP32ライントレーサーのレース](https://velxio.dev/example/esp32-line-race-3d?utm_source=blog&utm_campaign=robots-3d-world) | 2 x ESP32 | 1つのトラック上でそれぞれ独自のファームウェアを持つ2枚のボード、各ボードのクロックでラップタイムを計測 |
| [ESP32障害物回避](https://velxio.dev/example/esp32-obstacle-avoider-3d?utm_source=blog&utm_campaign=robots-3d-world) | ESP32 | 25 cm未満でロボットを後退させ旋回させるHC-SR04 |
| [Devastatorタンク](https://velxio.dev/example/dfrobot-devastator-tank-avoidance?utm_source=blog&utm_campaign=robots-3d-world) | DFRobot Romeo BLE | DFRobotの回避サンプル、サーボ上のURM37、ランプ付きアリーナ |
| [Maqueen Liteライントレーサー](https://velxio.dev/example/microbit-v2-maqueen-lite-line-3d?utm_source=blog&utm_campaign=robots-3d-world) | Maqueen Lite上のBBC micro:bit V2 | DFRobotのTrack Map上のMicroPython、配線不要 |
| [Maqueen Plus V2ライントレーサー](https://velxio.dev/example/microbit-v2-maqueen-plus-v2-line-3d?utm_source=blog&utm_campaign=robots-3d-world) | Maqueen Plus V2上のBBC micro:bit V2 | 同じマップ上の5つのラインセンサー |

## シミュレーションが省略しているもの

Worldのロボットは理想的であり、実物はそうではありません：

- **ホイールスリップもセンサーノイズもありません。** ロボットの2つのモーターは同じで、それぞれがPWMに比例して回転します。実際のモーターは始動により多くの駆動量を必要とし、左右で差があります。
- **超音波ビームは左右12度以内の5本の光線の扇**であり、斜めの面からのエコーを伴う実際の円錐ではありません。
- **床は平らです**が、配置したランプは除きます。

ファームウェアはシミュレーターと机の上のロボットで変わりませんが、その数値は変わるかもしれません。迷路探索ロボットについては、まずご自身のロボットで`MAX_SPEED`を測定し、次に`MIN_DRIVE`、`STALL`、`CREEP`を調整してください。スケッチではこれらを「What you may tune」の下にリストしています。ライントレーサーについては、`CRUISE`と2つの旋回速度から始めてください。

実行結果は、ブラウザの動作速度に依存するステップサイズでWorldがシミュレーション時間を受け取るため、実行ごとに少し異なることもあります。読み取り値がしきい値に近い場合、例えば迷路探索ロボットが使う22 cmの境界付近の壁では、ある実行では一方に傾き、次の実行では他方に傾き、ロボットは異なる経路をたどることがあります。左手の法則はそれでもロボットを中央へ導きます。センサーが壁を少し違って読んだ実物のロボットを導くのと同じように。

## 次に試すこと

- ライントレーサーで`CRUISE`と旋回速度を変更し、ロボットがカーブをショートカットしたりオーバーシュートしたりするのを観察してください。`STOP_CM`を変更し、**Obstacle**を押して、どこで停止するか見てください。
- 迷路探索ロボットで`WALL_CM`または`CRUISE`を変更し、シリアルログを読んでください。ロボットが測定した各壁と、下した各判断が表示されます。
- 両方のWorldは編集可能です。箱を移動したり、迷路の壁を削除したり、独自の障害物を追加したりできます。次の記事では、これらのロボットや独自の回路のために[独自の3D Worldを構築する](/blog/posts/build-your-own-3d-world/)方法を説明します。
