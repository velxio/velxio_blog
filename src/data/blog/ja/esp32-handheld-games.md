---
author: Velxio
pubDatetime: 2026-11-04T02:30:00Z
title: "ESP32とXIAO ESP32-S3向けの携帯ゲーム5本、ブラウザで遊べる"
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
ogImage: "/blog/blog-shots/projects/esp32-handheld-games/card-wide.webp"
description: "一人称シューティング、空中戦、RPG、プラットフォーマー、タワーディフェンスの5本。どれもESP32またはSeeed XIAO ESP32-S3にILI9341スクリーン、十字キー、ボタン2つを接続して動かす単一のArduinoスケッチです。各ゲームの遊び方、描画方法、ロジックの仕組み、計測したフレームレート、そしてハードウェアなしでVelxio上で全部動かす方法を解説します。"
---

<video src="/blog/blog-shots/projects/esp32-handheld-games/five-games.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/five-games-poster.webp" autoplay loop muted playsinline preload="metadata" width="1288" height="968" aria-label="4本のゲームが同時に動いている様子をシミュレーション画面から録画したもの。丘の上を複葉機が飛ぶSky Duel、村の中のXIAO Quest、レンガを飛び越えるロボットのGear Hop、部品の壁の周りを銅の配線に沿ってバグが進むCircuit Defense" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

2.4インチのILI9341スクリーン、押しボタン4つで作る十字キー、そしてAとB用のボタン2つ。これが携帯ゲーム機の構成で、ESP32ならこれを動かすのに十分すぎる性能があります。私たちはこの構成向けに5本のゲームを作り、Velxioのサンプルギャラリーに公開しました。どれも単一のArduinoスケッチで、ブラウザ上で動きます。Runを押せば遊べます。ボードもスクリーンもハンダ付けも不要です。

| ゲーム | ボード | ゲームの種類 | Velxioでのフレームレート |
|---|---|---|---|
| [ESP32 Doom](https://velxio.dev/example/esp32-doom?utm_source=blog&utm_campaign=handheld-games) | ESP32 DevKit | 一人称シューティング | 約18 FPS |
| [Sky Duel](https://velxio.dev/example/xiao-sky-duel?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | 横視点の空中戦 | 約29 FPS |
| [XIAO Quest](https://velxio.dev/example/xiao-quest-rpg?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | トップダウンRPG | 約32 FPS |
| [Gear Hop](https://velxio.dev/example/xiao-gear-hop?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | 横スクロールプラットフォーマー | 約27 FPS |
| [Circuit Defense](https://velxio.dev/example/xiao-circuit-defense?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | タワーディフェンス | 約31 FPS |

最初に作ったDoomはクラシックなESP32で動きます。残りの4本はパートナーであるSeeedの親指サイズのボード、[Seeed Studio XIAO ESP32-S3](https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/)で動き、共通の小さなエンジンを共有しています。この記事では各ゲームの遊び方と内部の仕組みを説明します。

## Velxioで遊ぶ方法

1. 上の表から好きなゲームを開きます。スケッチ、ライブラリ、回路がまとめて読み込まれます。
2. **Run**を押します。Velxioがスケッチをコンパイルして起動します。スケッチの初回コンパイルには最大1分かかりますが、以降はビルドキャッシュから読み込まれます。
3. どのゲームもデモプレイ（アトラクトモード）で自動的に始まります。任意のキーかボタンを押すと操作を引き継げます。
4. キーボードで遊びます。**矢印キー**が十字キー、**Z**がA、**X**がBです。キャンバス上の各ボタンには小さなキーキャップで対応キーが表示されます。マウスでボタンをクリックすることもでき、押しっぱなしにすれば押下状態が続きます。
5. **Serial**モニターを開くとゲームのログが見られます。フレームレートを示す`STAT`行と、撃破、レベル、アイテム取得、死亡のたびに出力される`EVT`行があります。

Velxioの押しボタンはどれでもキーボードから操作できます。対象はこれらのゲームに限りません。ボタンを右クリックして**Keyboard control**カードを使います。カードをクリックしてキーを押すと、以降はシミュレーション実行中にそのキーを押している間ボタンが押されます。

シミュレータは実チップ向けにコンパイルされたファームウェアそのものを実行します。VelxioはESP32とESP32-S3をブラウザ上で命令単位でエミュレートし、スケッチがILI9341に送った内容をそのまま描画します。

## 携帯ゲーム機

![Velxio上のXIAO ESP32-S3携帯ゲーム機。左に十字キーとしての黒いボタン4つ、中央にXIAO、右にGear Hopを表示するILI9341スクリーン、スクリーンの下に青いBボタンと赤いAボタン](/blog/blog-shots/projects/esp32-handheld-games/xiao-circuit.webp)

XIAOのGPIOピンは11本しかなく、スクリーンとボタン6つには12本必要です。ここが工夫のポイントで、スクリーンは通常使う2本の線が不要です。スクリーンから読み戻すことは一切ないのでMISOは未接続のままにし、リセットピンは3.3 Vに接続してボードと一緒にリセットされるようにします。これでちょうど足ります。

| XIAOピン | 接続先 | | XIAOピン | 接続先 |
|---|---|---|---|---|
| D8 | スクリーン SCK | | D0 | 十字キー 上 |
| D10 | スクリーン MOSI | | D1 | 十字キー 下 |
| D7 | スクリーン CS | | D2 | 十字キー 左 |
| D9 | スクリーン D/C | | D3 | 十字キー 右 |
| 3V3 | スクリーン VCC、LED、RST | | D4 | A |
| GND | スクリーン GND、全ボタン | | D5 | B |

各ボタンはピンをグランドに接続します。スケッチは`pinMode(pin, INPUT_PULLUP)`でチップ内蔵のプルアップ抵抗を有効にするので、ボタンが離れているときはHIGH、押されているときはLOWになります。キャンバス上でも実際のブレッドボード上でも抵抗は不要です。Doomも同じ考え方で、より大きなESP32 DevKit上で独自のピン構成を使っています（ピンは下のセクションに記載しています）。

## XIAO ESP32-S3を選んだ理由

XIAO向けの4本のゲームは、まず画面全体をメモリに描き、それを一度にスクリーンへ送ります。320 x 240の画面を1ピクセル2バイトで表すと153,600バイトになり、これが連続した1つのRAMブロックに収まる必要があります。

ここが2つのチップの違いです。各チップでスケッチから最大の空きブロックを表示させたところ、**クラシックESP32では110,592バイト**、**ESP32-S3では278,528バイト**でした。S3ならフレーム全体を余裕を持って保持できますが、クラシックESP32には収まりません。だからこそDoomは画面を1列ずつ描画しています（詳細は後述）。

S3はシミュレータ上でも2つのうち速い方です。両ボードで同じフレームバッファのベンチマークを実行したところ、Velxioのブラウザ内エンジンはESP32で毎秒8,100万〜9,000万命令、ESP32-S3で毎秒9,600万〜1億600万命令を実行し、S3は毎秒33フレーム、ESP32は毎秒31フレームを描画しました。

## 4本のゲームで1つのエンジン

XIAO向けの4つのスケッチは、同じ200行のエンジンから始まります。エンジンがフレームバッファ、ボタン、いくつかの描画関数、フレームループを管理します。

![共有エンジンの1フレームの流れ。6つのボタンを読み取り、ゲームを更新し、RAM上の150 KBのフレームバッファに描画し、153,600バイトを1回のSPIバーストでスクリーンに送り、統計を報告して次のフレームを開始する](/blog/blog-shots/projects/esp32-handheld-games/engine-loop.webp)

RAMに描画するので順序は関係ありません。ゲームは空を描き、丘を描き、飛行機を描き、その上に爆発を描けます。スクリーンには完成した画像だけが表示されるので、ちらつきは一切ありません。送信はAdafruit ILI9341ライブラリの3つの呼び出しで行います。

```cpp
static void present() {
  tft.startWrite();
  tft.setAddrWindow(0, 0, SCR_W, SCR_H);  // the whole 320 x 240 screen
  tft.writePixels(fb, SCR_W * SCR_H);     // 153,600 bytes in one burst
  tft.endWrite();
}
```

40 MHzでは、この153,600バイトの転送にSPIの配線上で約31 msかかるため、転送だけで毎秒約30フレームが上限になります。残りの時間、つまりゲームロジックと描画を残りに収める必要があるため、描画関数はシンプルです。塗りつぶし矩形、線、円、Adafruit GFXに付属する5 x 7フォントのテキスト、そしてスプライトです。

スプライトはテキストで書かれ、1文字が1ピクセルに対応します。`.`は透明ピクセル、それ以外は128色のパレットで表現します。以下はGear Hopのロボットです。

```cpp
"........a.......",
"....mmmmmmmm....",
"...mMMMMMMMMm...",
"...mMllMMllMm...",   // l = the eyes, light cyan
"...mMllMMllMm...",
"...mMMMMMMMMm...",
"....mmmrrmmm....",   // r = the red mouth
```

これらのゲームには画像ファイル由来のものは一切ありません。マップタイル、テクスチャ、エフェクトはボード起動時にコードでRAMに描画されるので、各スケッチはエディタで読んで変更できるプレーンテキストです。

## Sky Duel — フライトモデル付きの空中戦

<video src="/blog/blog-shots/projects/esp32-handheld-games/sky-duel.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/sky-duel-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="シミュレートされた画面から録画したSky Duel — 丘の上で赤い飛行機を追う青い複葉機、弾丸、爆発、そして増えていくウェーブカウンター" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

複葉機を操り、画面4つ分の広さがあり端がつながった世界を飛びます。右端から飛び出せば左側に戻ってきます。赤い飛行隊があなたを追い、地上には対空砲とトラックが待ち構え、ウェーブが進むごとに敵機が1機ずつ増えていきます。

**遊び方。** 十字キーで飛びたい方向を指します。斜めも含み、飛行機はその方向へ向きを変えます。**A**を押し続けると機関銃を撃ち、**B**をタップすると爆弾を投下します（ウェーブごとに6発）。地上の目標を破壊できるのは爆弾だけです。画面上部のレーダーには世界全体が表示されるので、画面外の飛行機も見つけられます。

**仕組み。** 飛行機は一定速度では動きません。スケッチは毎フレーム、小さなフライトモデルを実行します。

![Sky Duelのフライトモデル（毎フレーム1回）— 十字キーの方向へ毎秒3.2ラジアンで向きを変え、上昇角に応じて速度を変え、毎秒50ピクセルを下回ると失速して機首が下がり、1280ピクセルごとに世界が折り返す中を機首方向へ進み、地面に触れると撃墜される](/blog/blog-shots/projects/esp32-handheld-games/flight-model.webp)

速度は巡航値に向かって徐々に変化しますが、上昇すると速度を失い、降下すると速度を得ます。その度合いは角度に比例します。長く真上を向き続けると失速速度を下回り、機首がひとりでに地面へ向かって落ちます。再び飛ぶには降下して速度を取り戻す必要があります。敵パイロットも同じモデル、同じ失速で飛びます。だからこそこれが射的場ではなく空中戦になるのです。

飛行機は右向きの16 x 16スプライト1枚です。起動時にスケッチがこれを32方向に回転させてすべて保存し、左向きのものは反転させて飛行機が逆さまに飛ばないようにします。飛行機の描画はテーブル参照になり、画面上では2倍に拡大されます。敵はあなたの少し先の点へ向きを変え、銃口の前にあなたがいると発砲し、接近通過の後は離脱して体当たりを避けます。

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-sky-duel"
          title="ライブシミュレーション — XIAO ESP32-S3上のSky Duel" loading="lazy" allowfullscreen></iframe>
</div>

## XIAO Quest — 小さなRPG

<video src="/blog/blog-shots/projects/esp32-handheld-games/xiao-quest.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/xiao-quest-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="シミュレートされた画面から録画したXIAO Quest — 村で長老が鍵を渡し、森へ歩き、スライムや狼とのターン制バトル" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

勇者、村、森、そして洞窟。噴水のそばの長老は、影の王が村のクリスタルを古い洞窟へ持ち去ったと告げ、道を塞ぐ門の鍵を渡します。森と洞窟ではモンスターが襲ってきて、ターン制で戦います。

**遊び方。** 十字キーで歩きます。**A**は人と話す、看板を読む、宝箱を開ける、決定する。**B**はステータスとアイテムの表示です。噴水は体力を回復し、商人は10ゴールドでポーションを売り、3つの宝箱にはポーション2つ、鉄の剣、銀の指輪が入っています。バトルでは十字キーで選び、**A**で決定します。攻撃、火炎魔法（MP3、ダメージ2倍、防御無視）、ポーションを飲む、逃げる、の4つです。

**仕組み。** このゲームは小さなステートマシンです。各状態は独自の入力処理と描画を持ち、次のイベントで状態が移ります。

![XIAO Questの状態遷移 — デモは任意のボタンでゲーム開始、歩行中に誰かの近くでAを押すと会話に入り最終ページで戻る、森や洞窟での1歩には9分の1の確率でエンカウントがあり0.6秒後にバトルになる、勝利または逃走したバトルは歩行に戻り、敗北すると倒れた画面を経て村へ戻る、影の王と話すとボス戦が始まり倒すとエンディングへ](/blog/blog-shots/projects/esp32-handheld-games/rpg-states.webp)

3つのマップは16ピクセルのタイル20 x 14で、スケッチ内に文字列として書かれ、1文字が1タイルです。`#`は木、`~`は水、`=`は道、`K`は施錠された門です。勇者は1タイルずつ移動し、0.16秒かけてタイル間を滑るので、動きは滑らかでも衝突判定は単純なままです。1歩が許されるか許されないか、それだけです。

バトルは小さな整数の式を使います。攻撃は自分の攻撃力に0から3の乱数を足し、敵の防御力を引いた値です。経験値でレベルが上がり、レベルごとに体力、魔力、攻撃力、防御力が増えます。洞窟は暗く、マップを描いた後、スケッチは勇者から50〜70ピクセルの間の全ピクセルを半分の明るさに、それより遠いものは4分の1の明るさに落とします。これでランタンを持ち歩く形になります。全ピクセルの距離を測る方法ではフレームレートが約27から16に落ちましたが、行ごとに1回だけ計算し、明るい区間、薄暗い区間、暗い残りに分ける方法で約22まで戻りました。

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-quest-rpg"
          title="ライブシミュレーション — XIAO ESP32-S3上のXIAO Quest" loading="lazy" allowfullscreen></iframe>
</div>

## Gear Hop — プラットフォーマー

<video src="/blog/blog-shots/projects/esp32-handheld-games/gear-hop.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/gear-hop-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="シミュレートされた画面から録画したGear Hop — レンガの階段を走り跳び越え、歯車を集め、カブトムシを踏みつけるロボット" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

小さなロボットが2つのレベルを走り抜け、歯車を集めます。カブトムシが地上を歩き、ドローンが空中を浮かび、床にはトゲが並び、最も広い隙間は動く足場でしか渡れません。各レベルの終点の旗を目指しましょう。

**遊び方。** LEFTとRIGHTで歩き、**B**を押し続けると走り、**A**でジャンプします。Aを長く押すほど高く跳べます。敵の上に着地すると踏みつけになり、**?**ブロックを下から叩くと歯車が出てきます。ハートは3つで、トゲや敵に触れると1つ減り、穴に落ちても1つ減ります。

**仕組み。** レベルは128 x 14タイルで、小さなスクリプトで生成してスケッチに文字列として貼り付けています。ロボットは10 x 14ピクセルの箱で、毎フレーム2段階で動きます。まず横方向に動き、壁の中に入り込んだら押し戻します。次に縦方向に動き、地面、一方通行の板、動く足場のいずれかに着地するか、ブロックに頭をぶつけます。2軸を別々に処理することが、ロボットが壁に張り付いたり角をすり抜けたりしない秘訣です。

ジャンプの感触を良くする小さなルールが3つあります。着地の最大0.12秒前に押したジャンプは、着地した瞬間に発動します（ジャンプバッファ）。足場から歩いて落ちた後0.08秒以内に押したジャンプも有効です（コヨーテタイム）。そしてAを早く離すと上昇速度が打ち切られ、ボタンを押し続けると高く跳べる仕組みになります。2層の丘がカメラ速度の5分の1と2分の1未満でスクロールし、シーンに奥行きを与えます。

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-gear-hop"
          title="ライブシミュレーション — XIAO ESP32-S3上のGear Hop" loading="lazy" allowfullscreen></iframe>
</div>

## Circuit Defense — 回路基板上のタワーディフェンス

<video src="/blog/blog-shots/projects/esp32-handheld-games/circuit-defense.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/circuit-defense-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="シミュレーション画面から録画したCircuit Defense — 基板と銅配線を横切って一列に配置された部品と、それを避けて経路を変えるバグたち" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

バグたちが回路基板を這ってチップへ向かいます。それを止めるために基板上に電子部品を建てます。**LED**は1匹のバグに高速レーザーを撃ち、**コンデンサ**は周囲のすべてのバグに放電し、**コイル**はバグの動きを遅くします。チップに到達したバグは1ポイントの体力を奪い、ウェーブはどんどん強くなっていきます。

**遊び方。** 十字キーでカーソルを動かします。**B**で部品を選び、**A**で建てます。すでに建てた部品の上でAを押すとアップグレードでき、最大レベル3まで強化できます。倒したバグはコインを落とし、ウェーブをクリアするごとにボーナスが入ります。カーソルの周りの円は、これから建てる部品の射程範囲を示しています。

**仕組み。** バグは決まった経路をたどりません。開けた基板上を歩き回り、建てたもので誘導できます。基板上の銅配線が常に彼らの進むルートになります。その裏側にあるのが、建てるたびに再実行される幅優先探索です。

![バグがたどる距離フィールド — 各セルにはチップまでの歩数が入っており、タワーの壁を回り込んで計算され、入口からの最短ルートは壁を迂回してチップへ下ります](/blog/blog-shots/projects/esp32-handheld-games/bfs-field.webp)

探索はチップに隣接するセルから始まり、それらに0を振って外側へ広がります。番号の付いたセルの空いている隣接セルには、その番号に1を足した値が入ります。完了すると、すべてのセルがチップまでの距離を持ち、タワーの壁も含まれます。あるセルに立つバグは、より小さい番号の隣接セルへ一歩進むだけです。バグごとの経路計画はありません。1回の探索、260セルで全員分をまかないます。

同じ数値のおかげで、このゲームの唯一のルールを簡単に守らせられます。経路を長くするのは自由ですが、塞いではいけません。建てるとき、スケッチは部品を置き、探索を再実行し、入口セルを確認します。そこに番号がなくなっていれば、バグは通り抜けられません。部品は取り除かれ、ゲームは「THAT BLOCKS THE PATH」と表示します。

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-circuit-defense"
          title="ライブシミュレーション — XIAO ESP32-S3上のCircuit Defense" loading="lazy" allowfullscreen></iframe>
</div>

## ESP32 Doom — ファーストパーソンシューター

<video src="/blog/blog-shots/projects/esp32-doom/gameplay.mp4" poster="/blog/blog-shots/projects/esp32-doom/gameplay-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="シミュレーション画面から録画したDoomのゲームプレイ — ブラスターに近づいて倒れるロボット、緑の酸を吐くスライム、被弾時に赤く点滅する画面、弾薬のピックアップ" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

5本の中で最も古いゲームは、クラシックなESP32 DevKitで動きます。テクスチャ付きの壁の迷路を歩き、追いかけてくるロボットや酸を吐くスライムを撃ち、ドアを開け、メディキットや弾薬を拾い、次々と押し寄せるウェーブを片付けていきます。

**遊び方。** 十字キーで歩いて向きを変え、**A**で発砲（押しっぱなしで自動連射）、**B**で目の前のドアを開け、Bを押しながらLEFTまたはRIGHTでストレイフします。ピン配置はXIAOのゲームとは異なります。UPはGPIO 32、DOWNは33、LEFTは25、RIGHTは15、Aは22、Bは21、スクリーンはESP32のVSPIバス（SCK 18、MOSI 23、MISO 19、CS 5、D/C 2、RST 4）です。

**仕組み。** Doomはレイキャスターであり、Wolfenstein 3D（1992年）の技法です。画面の各列について、プレイヤーから20×20のグリッドマップへ光線を飛ばし、最初の壁で止めます。その距離が壁スライスの描画高さを決めます。クラシックなESP32にはフルフレームを置く余裕がないため、スケッチは200ピクセルのバッファに1列ずつ組み立てます。床、天井、壁、敵、武器、エフェクトはすでに合成済みで、それを1回のバーストで送信します。

![Doomの1列分の手順 — 光線を飛ばし、天井と床を塗り、壁スライスを描き、スプライトを加え、クロスヘアと武器を加え、色味とテキストを適用し、SPIで列を送信。320列で1フレームあたり128,000バイト](/blog/blog-shots/projects/esp32-doom/frame-pipeline.svg)

ロボットはまっすぐ向かってきて、毎秒5の体力を引っかきます。スライムは距離を保ち、7のダメージを与える酸を吐きます。射撃はクロスヘア下の最も近い敵に当たり、ただしより近い壁がない場合に限ります。敵をすべて片付けると、次のウェーブは2体増え、少し速く、少ししぶとくなります。

![Doomのマップ — 20×20のグリッドで、上部に赤レンガの部屋とテックの部屋、中央に開けたホール、下部に2つのドアの奥に青銅の壁のエリアがあり、番号付きの敵スポーンポイント、メディキット、弾薬箱が配置されている](/blog/blog-shots/projects/esp32-doom/map.svg)

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/esp32-doom"
          title="ライブシミュレーション — ILI9341スクリーン上のESP32 Doom" loading="lazy" allowfullscreen></iframe>
</div>

## フレームレート

すべてのゲームをvelxio.dev上で、サーバーのヘッドレスChromeブラウザでそれぞれ約1分間プレイして計測しました。

| ゲーム | スケッチが報告する値（中央値、範囲） | 実時間あたりのフレーム毎秒 |
|---|---|---|
| ESP32 Doom | 17.6（13〜24） | 16.1 |
| Sky Duel | 28.9（23〜38） | 27.2 |
| XIAO Quest | 32.2（21〜39） | 30.8 |
| Gear Hop | 27.0（21〜35） | 23.4 |
| Circuit Defense | 31.3（23〜40） | 29.4 |

ゲームごとに2つの数値があります。1つ目はゲーム自身がシリアルモニタに報告する値で、チップ自身の`millis()`によるものです。シミュレーションされたボードのフレームレートです。2つ目はブラウザが実時間1秒あたりに実際に表示したフレーム数です。シミュレーションを動かすコンピュータがシミュレーションされたチップをフルスピードで維持できない場合、この2つはずれます。そのときシミュレーション時間は壁時計より少し遅く進みます。あなた自身の数値はお使いのコンピュータによって変わります。

XIAOのゲームはDoomのほぼ2倍のフレームレートで動きます。その一部は処理量の違いです。レイキャスターは320本の光線を飛ばし、床と天井をピクセル単位で計算します。もう一部は転送の違いです。フレームごとに1回のバーストで送るのではなく、320回の小さな転送をそれぞれ独自のアドレスウィンドウで行います。

## 自分好みに改造する

各ゲームは1つのスケッチで、コードはブロックに分かれています。エンジン、アート、ゲーム状態、更新、描画です。1分でできる変更をいくつか挙げます。

- **Sky Duel** — `fly()`内の巡航速度（125）や失速速度（50）を変えて、飛行機の挙動の変化を感じてみましょう。
- **XIAO Quest** — マップは`MAP_V`、`MAP_F`、`MAP_C`の文字列です。モンスターの数値は`FOES`テーブルにあります。
- **Gear Hop** — ジャンプの強さは`movePlayer()`内の`-335`、重力は`950`です。月面気分を試してみましょう。
- **Circuit Defense** — `TW_NAME`、`TW_COST`、`updateTowers()`に4つ目の部品を追加しましょう。
- **Doom** — `MAP_SRC`は20桁の数字からなる20個の文字列です。各桁が壁のテクスチャで、9はドアです。

編集後にRunを押すと、Velxioが変更されたスケッチをコンパイルするので、数値を変えて数秒後に結果を確認できます。気に入った形で動いたら、同じスケッチが実際のXIAO ESP32-S3とILI9341、上記のように配線した6つのボタンで動きます。

[サンプルギャラリーを開く](https://velxio.dev/examples?utm_source=blog&utm_campaign=handheld-games)
