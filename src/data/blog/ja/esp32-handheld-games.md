---
author: Velxio
pubDatetime: 2026-11-04T02:30:00Z
title: "ESP32とXIAO ESP32-S3向けの携帯ゲーム6本、ブラウザで遊べる"
translationKey: esp32-handheld-games
featured: true
draft: false
tags:
  - esp32
  - esp32-s3
  - xiao
  - seeed-studio
  - ili9341
  - ゲーム
  - 携帯ゲーム機
  - レイキャスティング
  - 経路探索
  - ボクセル
ogImage: "/blog/blog-shots/projects/esp32-handheld-games/card-wide.webp"
description: "一人称シューティング、3D飛行ゲーム、ドッグファイト、RPG、プラットフォーマー、タワーディフェンス。それぞれがESP32またはSeeed XIAO ESP32-S3とILI9341スクリーン、いくつかのボタンで動くArduinoスケッチです。各ゲームの遊び方、描画方法とロジックの仕組み、計測したフレームレート、そしてハードウェアなしでVelxio上で全部動かす方法を解説します。"
---

<video src="/blog/blog-shots/projects/esp32-handheld-games/six-games.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/six-games-poster.webp" autoplay loop muted playsinline preload="metadata" width="1928" height="968" aria-label="6本のゲームが同時に動いている様子をシミュレーション画面から録画したもの。迷路の中のESP32 Doom、ボクセルの谷の上でリングをくぐり抜けるグライダーを操るSkythread、丘の上で複葉機が戦うSky Duel、村の中のXIAO Quest、レンガを飛び越えるロボットのGear Hop、部品の壁の周りを銅の配線に沿って虫が進むCircuit Defense" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

2.4インチのILI9341スクリーン、4つの押しボタンで作る十字キー、そしてAとB用のボタンが2つ。これが携帯ゲーム機で、ESP32なら動かすのに十分すぎるほどです。この構成向けに5本のゲームを作り、さらにアナログスティック付きの大きめの携帯機向けに6本目のSkythreadを作って、6本すべてをVelxioのサンプルギャラリーに入れました。どれもArduinoスケッチで、どれもブラウザで動きます。Runを押せば遊べます。ボードもスクリーンもハンダ付けも不要です。

| ゲーム | ボード | ゲームの種類 | Velxioでのフレームレート |
|---|---|---|---|
| [ESP32 Doom](https://velxio.dev/example/esp32-doom?utm_source=blog&utm_campaign=handheld-games) | ESP32 DevKit | 一人称シューティング | 約18 FPS |
| [Sky Duel](https://velxio.dev/example/xiao-sky-duel?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | 横視点のドッグファイト | 約29 FPS |
| [XIAO Quest](https://velxio.dev/example/xiao-quest-rpg?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | トップダウンRPG | 約32 FPS |
| [Gear Hop](https://velxio.dev/example/xiao-gear-hop?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | 横スクロールプラットフォーマー | 約27 FPS |
| [Circuit Defense](https://velxio.dev/example/xiao-circuit-defense?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | タワーディフェンス | 約31 FPS |
| [Skythread](https://velxio.dev/example/xiao-skythread-3d?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 Sense | 生成された地形の上を飛ぶ3D飛行 | 約20 FPS |

最初のDoomが最初に作られ、クラシックなESP32で動きます。続く4本は[Seeed Studio XIAO ESP32-S3](https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/)で動きます。パートナーであるSeeedの親指サイズのボードで、4本は1つの小さなエンジンを共有しています。最後のSkythreadはXIAO ESP32-S3 Senseで動きます。同じチップに8 MBのPSRAMを搭載したもので、地形全体をメモリに保持するためにそれが必要です。この記事では、各ゲームの遊び方と内部の仕組みを解説します。

## Velxioで遊ぶ方法

1. 上の表から好きなゲームを開きます。スケッチ、ライブラリ、回路がまとめて読み込まれます。
2. **Run**を押します。Velxioがスケッチをコンパイルして起動します。スケッチの初回コンパイルには最大1分かかりますが、以降はビルドキャッシュから読み込まれます。
3. どのゲームも自動で動くアトラクトモードのデモから始まります。任意のキーかボタンを押すと操作を引き継げます。
4. キーボードで遊びます。**矢印キー**が十字キー、**Z**がA、**X**がBです。キャンバス上の各ボタンには、小さなキーキャップで対応するキーが表示されています。マウスでボタンをクリックすることもでき、押しっぱなしにすれば押されたままになります。Skythreadにはアナログスティックとより多くのボタンがあり、操作方法は下の専用セクションにあります。
5. **Serial**モニターを開くとゲームのログが見られます。フレームレートを示す`STAT`行と、キル、レベル、アイテム取得、死亡のたびに出力される`EVT`行があります。Skythreadは2秒ごとに独自の行を出力し、フレームレート、描画と送信にかかった1フレームあたりの時間、スコアを表示します。

Velxioの押しボタンはどれでもキーボードから操作できます。これらのゲームに限りません。ボタンを右クリックして**Keyboard control**カードを使います。カードをクリックしてキーを押すと、以降はシミュレーション実行中にそのキーを押している間ボタンが押されます。

シミュレーターはファームウェアそのものを実行します。実チップ向けにコンパイルされたものを、VelxioがESP32とESP32-S3をブラウザ上で1命令ずつエミュレートし、スケッチがILI9341に送った内容をそのまま描画します。

## 携帯ゲーム機

![Velxio上のXIAO ESP32-S3携帯ゲーム機。左に十字キーとしての黒いボタン4つ、中央にXIAO、右にGear Hopを表示するILI9341スクリーン、スクリーンの下に青いBボタンと赤いAボタン](/blog/blog-shots/projects/esp32-handheld-games/xiao-circuit.webp)

XIAOのGPIOピンは11本しかなく、スクリーンと6つのボタンには12本必要です。コツは、スクリーンが通常使う2本の線を必要としないことです。スクリーンから読み戻すことは一切ないのでMISOは未接続のままにし、リセットピンは3.3 Vに接続してボードと一緒にリセットされるようにします。これでちょうど足ります。

| XIAOピン | 接続先 | | XIAOピン | 接続先 |
|---|---|---|---|---|
| D8 | スクリーン SCK | | D0 | 十字キー UP |
| D10 | スクリーン MOSI | | D1 | 十字キー DOWN |
| D7 | スクリーン CS | | D2 | 十字キー LEFT |
| D9 | スクリーン D/C | | D3 | 十字キー RIGHT |
| 3V3 | スクリーン VCC、LED、RST | | D4 | A |
| GND | スクリーン GND、全ボタン | | D5 | B |

各ボタンはそのピンをグランドに接続します。スケッチは`pinMode(pin, INPUT_PULLUP)`でチップ内蔵のプルアップ抵抗を有効にするので、ボタンが離れているときはHIGH、押されているときはLOWを読み取ります。キャンバス上でも実際のブレッドボード上でも抵抗は不要です。Doomはより大きなESP32 DevKitで同じ考え方を使い、独自のピンを使っています（下のセクションに記載）。

## XIAO ESP32-S3を選ぶ理由

XIAO向けの4本のゲームは、まず画面全体をメモリに描き、それから一気にスクリーンへ送ります。320 x 240の画面を1ピクセル2バイトで表すと153,600バイトになり、これが連続した1つのRAMブロックに収まる必要があります。

ここが2つのチップの違いです。各チップでスケッチから最大の空きブロックを出力しました。**クラシックなESP32では110,592バイト**、**ESP32-S3では278,528バイト**でした。S3はフレーム全体を余裕を持って保持できますが、クラシックなESP32にはできません。だからこそDoomは画面を1列ずつ描画しているのです（詳細は後述）。

S3はシミュレーター上でも2つのうち速い方です。両ボードで同じフレームバッファのベンチマークを実行したところ、Velxioのブラウザ内エンジンはESP32を毎秒8,100万から9,000万命令で、ESP32-S3を毎秒9,600万から1億600万命令で実行し、S3はESP32の31フレームに対して33フルフレームを毎秒描画しました。

## 4本のゲームで1つのエンジン

XIAO向けの4つのスケッチは、同じ200行から始まります。エンジンです。フレームバッファ、ボタン、いくつかの描画関数、フレームループを担当します。

![共有エンジンの1フレーム。6つのボタンを読み取り、ゲームを更新し、RAM上の150 KBのフレームバッファに描画し、153,600バイトのSPIバーストで一気にスクリーンへ送り、統計を報告して次のフレームを開始する](/blog/blog-shots/projects/esp32-handheld-games/engine-loop.webp)

RAMに描画するので順序は関係ありません。ゲームは空を塗り、丘を描き、飛行機を描き、その上に爆発を描くことができ、スクリーンは完成した画像しか見ないのでちらつきません。送信はAdafruit ILI9341ライブラリへの3回の呼び出しです。

```cpp
static void present() {
  tft.startWrite();
  tft.setAddrWindow(0, 0, SCR_W, SCR_H);  // the whole 320 x 240 screen
  tft.writePixels(fb, SCR_W * SCR_H);     // 153,600 bytes in one burst
  tft.endWrite();
}
```

40 MHzでは、この153,600バイトがSPIの配線上で約31 msかかるので、転送だけで毎秒約30フレームが上限になります。フレームの残り、つまりゲームロジックと描画は残り時間に収める必要があり、だからこそ描画関数はシンプルです。塗りつぶした矩形、線、円、Adafruit GFXに同梱の5 x 7フォントのテキスト、そしてスプライトです。

スプライトはテキストで書かれ、1文字が1ピクセルで、`.`は透明なピクセル、それ以外は128色のパレットで表現されます。これがGear Hopのロボットです。

```cpp
"........a.......",
"....mmmmmmmm....",
"...mMMMMMMMMm...",
"...mMllMMllMm...",   // l = the eyes, light cyan
"...mMllMMllMm...",
"...mMMMMMMMMm...",
"....mmmrrmmm....",   // r = the red mouth
```

これらのゲームには画像ファイルから来たものは何もありません。マップのタイル、テクスチャ、エフェクトはボード起動時にコードがRAMに描画するので、各スケッチはエディターで読んで変更できるプレーンテキストです。

## Sky Duel: フライトモデル付きのドッグファイト

<video src="/blog/blog-shots/projects/esp32-handheld-games/sky-duel.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/sky-duel-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="シミュレートされた画面から録画したSky Duel: 青い複葉機が丘の上で赤い飛行機を追いかけ、弾や爆発、ウェーブカウンターが増えていく" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

あなたは複葉機を操り、画面4つ分の幅を持つ世界を飛びます。世界はループしていて、右端から飛び出すと左側に戻ってきます。赤い飛行隊があなたを追い、地上には対空砲とトラックが待ち構え、ウェーブが進むごとに敵機が1機ずつ増えていきます。

**遊び方。** D-padを飛びたい方向に向けます（斜めも含む）。飛行機はその方向へ旋回します。**A**を押し続けると機関銃を撃ち、**B**をタップすると爆弾を投下します（ウェーブごとに6発）。地上のターゲットを破壊できるのは爆弾だけです。画面上部のレーダーには世界全体が表示されるので、画面外の飛行機も見つけられます。

**仕組み。** 飛行機は一定速度では動きません。スケッチは毎フレーム小さなフライトモデルを実行します。

![Sky Duelのフライトモデル、1フレームごと: D-padの方向へ毎秒3.2ラジアンで旋回し、上昇角に応じて速度を変え、毎秒50ピクセルを下回るとストールして機首が下がり、1280ピクセルごとにループする世界の中を機首方向へ進み、地面に接触すると撃墜される](/blog/blog-shots/projects/esp32-handheld-games/flight-model.webp)

速度は巡航値に向かって変化しますが、上昇すると速度を失い、降下すると速度を得ます。その度合いは角度に比例します。長く真上に引くと速度がストール速度を下回り、機首がひとりでに地面へ向かって落ちます。再び飛ぶには降下して速度を取り戻す必要があります。敵パイロットも同じモデル、同じストールで飛びます。だからこそこれが射撃場ではなくドッグファイトになるのです。

飛行機は右向きの16 x 16スプライト1枚です。起動時にスケッチがこれを32方向に回転させてすべて保存し、左向きのものは反転させて飛行機が逆さまに飛ばないようにします。飛行機の描画はテーブル参照になり、画面上で2倍に拡大されます。敵はあなたの少し先の点へ向かって旋回し、あなたが銃口の前にいると発砲し、接近通過の後は離脱して衝突を避けます。

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-sky-duel"
          title="ライブシミュレーション: XIAO ESP32-S3上のSky Duel" loading="lazy" allowfullscreen></iframe>
</div>

## XIAO Quest: 小さなRPG

<video src="/blog/blog-shots/projects/esp32-handheld-games/xiao-quest.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/xiao-quest-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="シミュレートされた画面から録画したXIAO Quest: 村で長老が鍵を渡し、森へ歩き、スライムや狼とのターン制バトル" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

勇者、村、森、そして洞窟。噴水のそばの長老は、影の王が村のクリスタルを古い洞窟へ持ち去ったと告げ、道を塞ぐ門の鍵を渡します。森と洞窟ではモンスターが襲ってきて、ターン制で戦います。

**遊び方。** D-padで歩きます。**A**は人と話す、看板を読む、宝箱を開ける、決定する、に使います。**B**はステータスとアイテムを表示します。噴水は体力を回復し、商人は10ゴールドでポーションを売り、3つの宝箱にはポーション2つ、鉄の剣、銀の指輪が入っています。バトルではD-padで選び、**A**で決定します。攻撃、火の魔法（MP3、ダメージ2倍、防御無視）、ポーションを飲む、逃げる、の4つです。

**仕組み。** このゲームは小さなステートマシンです。各状態は独自の入力処理と描画を持ち、次のイベントで状態が移ります。

![XIAO Questの状態: デモは任意のボタンでゲームを開始し、歩行中に誰かの近くでAを押すと会話に入り、最後のページで戻る。森や洞窟での1歩には9分の1の確率でエンカウントがあり、0.6秒後にバトルになる。勝利または逃走したバトルは歩行に戻り、敗北すると倒れた画面を経て村に戻る。影の王と話すとボス戦が始まり、倒すとエンディングへ進む](/blog/blog-shots/projects/esp32-handheld-games/rpg-states.webp)

3つのマップは16ピクセルのタイル20 x 14で、スケッチ内に文字列として書かれ、1文字が1タイルです。`#`は木、`~`は水、`=`は道、`K`は施錠された門です。勇者は1タイルずつ移動し、0.16秒かけてタイル間を滑るので、動きは滑らかでも衝突判定は単純なままです。1歩が許されるか、許されないかだけです。

バトルは小さな整数の式を使います。攻撃は自分の攻撃力に0から3の乱数を足し、敵の防御力を引いた値です。経験値でレベルが上がり、レベルごとに体力、魔力、攻撃力、防御力が増えます。洞窟は暗く、マップを描いた後、スケッチは勇者から50〜70ピクセルの範囲のピクセルを半分の明るさに、それより遠いものは4分の1の明るさに落とします。これがランタンの役割です。全ピクセルの距離を測るとフレームレートは約27から16に落ちましたが、行ごとに1回だけ計算し、明るい区間、薄暗い区間、暗い残りに分けると約22に戻ります。

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-quest-rpg"
          title="ライブシミュレーション: XIAO ESP32-S3上のXIAO Quest" loading="lazy" allowfullscreen></iframe>
</div>

## Gear Hop: プラットフォーマー

<video src="/blog/blog-shots/projects/esp32-handheld-games/gear-hop.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/gear-hop-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="シミュレートされた画面から録画したGear Hop: ロボットがレンガの階段を走って飛び越え、歯車を集め、カブトムシを踏みつける" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

小さなロボットが2つのレベルを駆け抜けて歯車を集めます。カブトムシが地面を歩き、ドローンが空中を浮かび、床にはトゲが並び、最も広い隙間は動く足場でしか渡れません。各レベルの終わりにある旗を目指しましょう。

**遊び方。** LEFTとRIGHTで歩き、**B**を押し続けると走り、**A**でジャンプします。Aを長く押すほど高くジャンプします。敵の上に着地すると踏みつけになり、**?**ブロックを下から叩くと歯車が出てきます。ハートは3つで、トゲや敵に触れると1つ減り、穴に落ちても1つ減ります。

**仕組み。** レベルは128 x 14タイルで、小さなスクリプトで生成され、スケッチに文字列として貼り付けられています。ロボットは10 x 14ピクセルの箱で、毎フレーム2段階で動きます。まず横方向に動き、壁の中に入り込んだら押し戻します。次に縦方向に動き、地面、一方通行の板、動く足場に着地するか、ブロックに頭をぶつけます。2軸を別々に処理することで、ロボットが壁に張り付いたり角をすり抜けたりするのを防ぎます。

ジャンプの感触を良くする小さなルールが3つあります。着地の最大0.12秒前に押したジャンプは、着地した瞬間に実行されます（ジャンプバッファ）。足場から歩いて落ちた後0.08秒以内に押したジャンプも有効です（コヨーテタイム）。そしてAを早く離すと上昇速度が抑えられ、ボタンを押し続けると高くジャンプできます。2層の丘がカメラ速度の5分の1と2分の1未満でスクロールし、シーンに奥行きを与えます。

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-gear-hop"
          title="ライブシミュレーション: XIAO ESP32-S3上のGear Hop" loading="lazy" allowfullscreen></iframe>
</div>

## Circuit Defense: 回路基板上のタワーディフェンス

<video src="/blog/blog-shots/projects/esp32-handheld-games/circuit-defense.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/circuit-defense-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="シミュレーション画面から録画したCircuit Defense: 基板と銅配線を横切って一列に配置された部品、そしてそれを避けて経路を変えるバグたち" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

バグが回路基板を這ってチップへ向かいます。あなたは電子部品を基板上に建ててそれを止めます。**LED**は1匹のバグに高速レーザーを放ち、**コンデンサ**は周囲のすべてのバグに放電し、**コイル**はバグの動きを遅くします。チップに到達したバグは1ポイントの体力を奪い、ウェーブはどんどん強くなっていきます。

**遊び方。** D-padでカーソルを動かします。**B**で部品を選び、**A**で建てます。すでに建てた部品の上でAを押すとアップグレードでき、最大レベル3まで上がります。倒したバグはコインを落とし、ウェーブをクリアするごとにボーナスが入ります。カーソルの周りの円は、これから建てる部品の射程を示します。

**仕組み。** バグは決まった経路をたどりません。開けた基板上を歩き、あなたは建てたもので彼らを誘導できます。基板上の銅配線が常に彼らの進むルートになります。その裏側にあるのが、建てるたびに再実行される幅優先探索です:

![バグがたどる距離フィールド: 各セルにチップまでの歩数が入り、タワーの壁の周りで計算され、入口からの最短ルートは壁を回り込んでチップへ下ります](/blog/blog-shots/projects/esp32-handheld-games/bfs-field.webp)

探索はチップに隣接するセルから始まり、それらに0を割り当てて外側へ広がります。番号の付いたセルの空いている隣接セルには、その番号に1を足した値が入ります。完了すると、すべてのセルがチップまでの距離を持ち、タワーの壁も含まれます。あるセルに立つバグは、単により小さい番号の隣接セルへ移動するだけです。バグごとの経路計画はありません。1回の探索、260セルがすべてのバグに使われます。

同じ数値のおかげで、ゲームの唯一のルールを簡単に守らせることができます。経路を長くすることはできますが、閉ざすことはできません。建てるとき、スケッチは部品を置き、探索を再実行し、入口のセルを見ます。そこに番号がなくなっていれば、バグは通れません。部品は取り除かれ、ゲームはTHAT BLOCKS THE PATHと表示します。

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-circuit-defense"
          title="ライブシミュレーション: XIAO ESP32-S3上のCircuit Defense" loading="lazy" allowfullscreen></iframe>
</div>

## ESP32 Doom: ファーストパーソンシューター

<video src="/blog/blog-shots/projects/esp32-doom/gameplay.mp4" poster="/blog/blog-shots/projects/esp32-doom/gameplay-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="シミュレーション画面から録画したDoomのゲームプレイ: ブラスターに近づいて倒れるロボット、緑の酸を吐くスライム、プレイヤーが攻撃されると赤く点滅する画面、弾薬のピックアップ" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

5本の中で最も古いものは、クラシックなESP32 DevKitで動きます。テクスチャ付きの壁の迷路を歩き、追いかけてくるロボットや酸を吐くスライムを撃ち、ドアを開け、メディキットや弾薬を拾い、次々とウェーブを片付けます。

**遊び方。** D-padで歩き、向きを変えます。**A**で発射(押しっぱなしで自動連射)、**B**で目の前のドアを開け、Bを押しながらLEFTまたはRIGHTで横移動します。ピン配置はXIAOのゲームとは異なります。UPはGPIO 32、DOWNは33、LEFTは25、RIGHTは15、Aは22、Bは21、スクリーンはESP32のVSPIバス(SCK 18、MOSI 23、MISO 19、CS 5、D/C 2、RST 4)です。

**仕組み。** Doomはレイキャスターであり、Wolfenstein 3D(1992)の技法です。画面の各列について、プレイヤーから20 x 20のグリッドマップへ光線を飛ばし、最初の壁で止めます。その距離が壁スライスの描画高さを決めます。クラシックなESP32にはフルフレームを収める余裕がないため、スケッチは200ピクセルのバッファに1列ずつ構築します。床、天井、壁、敵、武器、エフェクトはすでに合成済みで、それを1回のバーストで送信します:

![Doomの1列分の手順: 光線を飛ばし、天井と床を塗り、壁スライスを描き、スプライトを追加し、クロスヘアと武器を追加し、色合いとテキストを適用し、SPIで列を送信する。320列で1フレームあたり128,000バイト](/blog/blog-shots/projects/esp32-doom/frame-pipeline.svg)

ロボットはまっすぐ向你かって歩き、毎秒5の体力を引っかきます。スライムは距離を保ち、7のダメージを与える酸を吐きます。射撃はクロスヘアの下の最も近い敵に当たりますが、より近い壁がない場合に限ります。敵をすべて倒すと次のウェーブが2体増え、少し速く、少し強くなります。

![Doomのマップ: 20 x 20のグリッドで、上部に赤レンガの部屋とテックの部屋、中央に開けたホール、下部に2つのドアの奥に青銅の壁のエリアがあり、番号付きの敵スポーンポイント、メディキット、弾薬箱が配置されている](/blog/blog-shots/projects/esp32-doom/map.svg)

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/esp32-doom"
          title="ライブシミュレーション: ILI9341スクリーン上のESP32 Doom" loading="lazy" allowfullscreen></iframe>
</div>

## Skythread: 生成された世界の上を飛ぶ3D飛行

<video src="/blog/blog-shots/projects/esp32-handheld-games/skythread.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/skythread-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="シミュレートされた画面から録画したSkythread: グライダーが川の谷に沿って低空飛行し、オレンジ色のリングをくぐり、画面にPERFECTボーナスが表示され、空が夕焼けから夜、そして昼へと変わっていく" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

Doomは屋内の3Dです。Skythreadは屋外の3Dです。デルタ翼のグライダーで広大な田園地帯の上を低空飛行し、川の谷に沿って進み、山を越え、湖の上を飛びます。地平線に向かって霧がかかり、空は昼からゴールデンアワー、そして夜へと移り変わります。前方の空中にはリングが浮かび、時計は刻々と進みます。最初は45秒で、リングをくぐるたびに数秒が追加されます。連続でリングをくぐるとコンボが上がり、最大5倍のポイントになります。リングの中央をくぐるとPERFECTです。リングを逃すとコンボはリセットされ、地面に触れると跳ね返されて速度が落ち、3秒を失います。他のゲームと同様、最初は自動操縦のデモから始まります。

**携帯機について。** Skythreadは、他の4本のD-padレイアウトではなく、私たちの[Metal Gear Solid](/blog/posts/metal-gear-solid-on-esp32-s3/)と[Castlevania](/blog/posts/castlevania-sotn-on-esp32-s3/)の移植版を動かす携帯機向けに書かれました。[Seeed Studio XIAO ESP32-S3 Sense](https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/)に同じILI9341スクリーン、2軸アナログスティック、専用ピンに2つのボタン、そして1本のピンにさらに6つのボタンを備えています。Velxioでは、この例はその携帯機と同じレイアウトで開きます。スティックが左、スクリーンが中央、ボタンが右とスクリーンの下です。

| XIAOピン | 接続先 | | XIAOピン | 接続先 |
|---|---|---|---|---|
| D8 | スクリーン SCK | | D0 | スティック X（左右） |
| D10 | スクリーン MOSI | | D1 | スティック Y（上下） |
| D9 | スクリーン MISO | | D2 | 6つのボタン、抵抗ラダー経由 |
| D3 | スクリーン CS | | D5 | FIRE |
| D6 | スクリーン D/C | | D7 | BRAKE |
| D4 | スクリーン RST | | 3V3、GND | スクリーン、スティック、ラダーの電源 |

**遊び方。** スティックで操縦します。キャンバス上でクリックして矢印キーを使うか、スティックの矢印の上でマウスを押し続けます。下に引くと上昇、前に倒すと降下、左右でバンクして旋回します。**FIRE**（Z）は青いバーを消費するブーストで、ゲームの開始にも使います。**BRAKE**（X）は急旋回のために減速します。**START**（Enter）で開始と一時停止、**CROSS**（C）でもゲームを開始、**SELECT**（Q）でデモに戻り、**CIRCLE**（T）で時間帯を変更、**TRIANGLE**（W）で新しい世界を生成、**L1**（F）でフレームレートを表示します。

**1本のピンに6つのボタン。** XIAOには11本のピンがあり、スクリーン、スティック、8つのボタンには16本必要です。6つのボタンのための工夫が抵抗ラダーです。10 kΩの抵抗がD2を3.3 Vにプルアップし、各ボタンは異なる抵抗を介してD2をグランドに接続するため、それぞれが異なる分圧回路を形成します。ピンは3.3 V × R / (R + 10 kΩ)を読み取ります。

| ボタン | グランドへの抵抗 | 期待値 | Velxioでの実測値 |
|---|---|---|---|
| CIRCLE | 0 Ω | 0 V | 0 mV |
| CROSS | 2.2 kΩ | 0.595 V | 612 mV |
| TRIANGLE | 4.7 kΩ | 1.055 V | 1065 mV |
| L1 | 10 kΩ | 1.650 V | 1651 mV |
| START | 22 kΩ | 2.269 V | 2258 mV |
| SELECT | 47 kΩ | 2.721 V | 2665 mV |

スケッチは`analogReadMilliVolts()`でD2を読み取り、電圧が最も近いボタンを選びます。しきい値は隣同士の中間（300、824、1350、1960、2496、2960 mV）です。Velxioはラダーを実際の回路として解きます。最後の列は、キャンバス上で各ボタンを押したときにスケッチがシリアルモニタに出力した値です。ラダーは一度に1つのボタンしか読めません。2つ同時に押すと、より小さな抵抗を持つ1つのボタンのように見えるからです。だからこそゲームは、飛行中に押し続けるFIREとBRAKEを専用ピンに置いています。また、一度ラダーが離されたのを確認するまでラダーを無視するので、D2が未接続のままでも幻のボタンが押されることはありません。

**仕組み。** 世界はボードの起動時に生成されます。ダイヤモンドスクエアノイズで作られた512 x 512の地形マップで、各セルは2バイト、高さに1バイト、パレットの色に1バイトを使います。遠距離用の半分サイズのコピーと2つのフレームバッファを含めて約940 KBになり、SkythreadがSenseとそのPSRAMを必要とする理由です。Velxioでは世界の構築にシミュレート時間で3秒かかり、最初のフレームが画面に届くのは電源投入から3.4秒後です。

描画には1990年代初頭のボクセル飛行ゲームのコラムレイキャスティングを使います。スクリーンの各列について、スケッチはカメラからマップ上へ、手前から奥へとレイを進め、最大160ステップ、340セル先まで進みます。110セルを超えると半分サイズのマップを読むようになります。各ステップでその地点の地形の高さをスクリーンの行に変換します。その行がその列でこれまで描いたどの行よりも高ければ、そのセルの色で隙間を埋め、新しい上端を記録します。

![Skythreadがスクリーンの1列を描く方法: カメラから始め、レイに沿って高さと色を読みながら進み、高さをスクリーンの行に投影し、その行がこれまでの上端より高ければ隙間を埋めて上端を上げる。列が埋まるかレイが340セルを超えるまで繰り返し、次の列へ移る](/blog/blog-shots/projects/esp32-handheld-games/voxel-column.webp)

この列ごとに記録された上端はyバッファと呼ばれます。手前の地面が常に最初に描かれるので、奥の地面はその上にしか現れず、同じピクセルが二度描かれることはありません。霧は20のパレットで、それぞれが空の色に向かって少しずつ混ざり、距離の帯ごとに1つです。バンクはシアー（せん断）で表現します。各列の地平線がスクリーン中央からの距離に比例して上下し、ロールのように見えます。リング、グライダーの影、太陽はそれぞれの距離で同じyバッファと照合されるので、リングの前の山がリングを隠します。

フレームは列ごとに保存され、すでにILI9341が期待するバイト順になっています。パネル自身の縦向きアドレッシングでは、風景画像の1列がパネルの1行になるため、フレーム全体が1回のバーストで送り出されます。2つのフレームバッファを使い、チップの2つのコアが同時に働きます。コア0のタスクが40 MHzのSPIで1フレームをスクリーンに送る間に、コア1が次のフレームを描画します。

スケッチは自身の速度も監視します。フレームの描画に平均22 ms以上かかると、320本ではなく160本のレイをキャストし、各列を2ピクセル幅で描きます。7 msを下回ると全幅に戻ります。45 msを超えると、コメントでブラウザシミュレータのような遅いホスト用とされているケースですが、2つのコアのオーバーラップをやめ、各フレームの送出が完了するのを待ってから次を描きます。これによりシミュレートされたパネルは常に完全なフレームを受け取ります。Velxioではずっとこのモードで動作し、160列で、各フレームをシミュレート時間で33〜50 msかけて描画しました。

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-skythread-3d"
          title="ライブシミュレーション: XIAO ESP32-S3 Sense上のSkythread" loading="lazy" allowfullscreen></iframe>
</div>

## フレームレート

すべてのゲームをサーバー上のヘッドレスChromeブラウザでvelxio.dev上で計測し、それぞれ約1分間プレイしました。

| ゲーム | スケッチによる報告値（中央値、範囲） | 実時間あたりのフレーム毎秒 |
|---|---|---|
| ESP32 Doom | 17.6（13〜24） | 16.1 |
| Sky Duel | 28.9（23〜38） | 27.2 |
| XIAO Quest | 32.2（21〜39） | 30.8 |
| Gear Hop | 27.0（21〜35） | 23.4 |
| Circuit Defense | 31.3（23〜40） | 29.4 |
| Skythread | 20.4（16〜23） | 17.7 |

ゲームごとに2つの数値があります。1つ目はゲーム自体がシリアルモニタに報告する値で、チップ自身の`millis()`によるものです。シミュレートされたボードのフレームレートです。2つ目はブラウザが実時間1秒あたりに実際に表示したフレーム数です。シミュレーションを動かすコンピュータがシミュレートされたチップをフルスピードで維持できない場合、これらは異なります。その場合、シミュレート時間は壁時計より少し遅く進みます。あなた自身の数値はあなたのコンピュータによって変わります。

2DのXIAOゲーム4本はDoomのほぼ2倍のフレームレートで動作します。その一部は処理量によるものです。レイキャスターは320本のレイをキャストし、床と天井をピクセル単位で計算します。一部は転送によるものです。320回の小さな転送ではなく、それぞれが独自のアドレスウィンドウを持つ1回のバーストで済みます。3D風景を描く唯一のゲームであるSkythreadは、320本ではなく160本のレイをキャストすることで約20フレーム毎秒を維持しています。これはフレームの描画に22 ms以上かかるたびに自身のコードが行うトレードオフです。

## 自分好みに改造しよう

各ゲームは1つのスケッチで、コードはブロックごとに整理されています。エンジン、アート、ゲーム状態、更新処理、描画です。1分でできる変更をいくつか挙げます。

- **Sky Duel:** `fly()` の巡航速度（125）や失速速度（50）を変えて、飛行機の挙動の変化を体感してみてください。
- **XIAO Quest:** マップは `MAP_V`、`MAP_F`、`MAP_C` の文字列です。モンスターの数値は `FOES` テーブルにあります。
- **Gear Hop:** ジャンプの強さは `movePlayer()` の `-335`、重力は `950` です。月面気分も試せます。
- **Circuit Defense:** `TW_NAME`、`TW_COST`、`updateTowers()` に4つ目のパーツを追加してみてください。
- **Doom:** `MAP_SRC` は20桁の数字からなる20個の文字列です。各桁が壁のテクスチャで、9はドアです。
- **Skythread:** スケッチ冒頭の `WORLD_SEED` が起動時のワールドを決めます。`PITCH_PULL_TO_CLIMB` を0にすると、スティックを前に倒すと上昇するようになります。

編集後にRunを押すと、Velxioが変更されたスケッチをコンパイルするので、数値を変えて数秒後に結果を確認できます。気に入った動きになったら、同じスケッチがILI9341と上記のように配線した6つのボタンを備えた実機のXIAO ESP32-S3で動きます。Skythreadは、そのセクションで紹介したスティックとボタンを備えたXIAO ESP32-S3 Senseで動きます。

[サンプルギャラリーを開く](https://velxio.dev/examples?utm_source=blog&utm_campaign=handheld-games)
