---
author: Velxio
pubDatetime: 2026-12-31T12:00:00Z
title: "数字をひとつ間違えるだけでこのクモ型ロボットは足を取られる。四足歩行ロボットの歩き方"
translationKey: robot-dog-and-spider-walking-gaits-3d
featured: false
draft: false
tags:
  - ロボット
  - esp32
  - サーボ
  - シミュレーション
  - arduino
ogImage: "/blog/blog-shots/projects/walking-robots-3d/hero.webp"
description: "サーボ8個のクモ型ロボットと12個のロボット犬、どちらもESP32で動いています。歩くときにどうやってバランスを保つのか、倒そうとしてみたら何が起きたのか、そして3Dシミュレーションで再現する方法を解説します。"
---

<video src="/blog/blog-shots/projects/walking-robots-3d/compare.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/compare-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="510" aria-label="同じ白いクモ型ロボットの2体が並んで歩いている。左は安定して進み、右は角度をひとつ変えただけで遅れを取り、重心を示す点が足の端で黄色になる" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

この2匹のクモは同じスケッチを動かしていて、違う数字はひとつだけです。`MID` というサーボ角度は、左が114、右が130です。それだけで歩行が台無しになります。一歩ごとに後ろに揺れ、足を引きずり、遅れていきます。17秒後、左は41 cm進み、右は27 cmしか進んでいません。

このクリップは、ちょっとした失敗のあとに作りました。この記事の計画は、ロボット犬の歩行の値をひとつ変えて、倒れるところを撮影するというものでした。いくつかの値で試しましたが、犬はどうしても倒れてくれませんでした。動画をくれたのはクモのほうでした。理由が面白いので、それについては後述します。

どちらのロボットもVelxioのプロジェクトです。Velxioはブラウザ上で電子回路をシミュレーションするWebアプリです。それぞれの回路にはESP32とサーボが入っていて、その隣の**3D World**では、スケッチが書き込んだ角度に従ってロボットが動きます。

| ロボット | サーボ | スケッチの考え方 | 開く |
|---|---|---|---|
| クモ | 8個、各脚に2個 | サーボ角度で、短いリストから | [クモ型ロボットを開く](https://velxio.dev/example/esp32-quadruped-spider-3d?utm_source=blog&utm_campaign=walking-3d) |
| 犬 | 12個、各脚に3個 | 足先の位置で、逆運動学を使って | [ロボット犬を開く](https://velxio.dev/example/esp32-quadruped-dog-3d?utm_source=blog&utm_campaign=walking-3d) |

どちらもアカウントなしで実行できます。これは私たちの昔からの願い、ブラウザ上でロボットの回路とボディを同時にいじれる場所から生まれたものです。Velxioはすでにボードを動かしていましたが、3D Worldsがボディを加えます。クモのように自分で設計したロボットでも、すでに存在するロボットでもかまいません。ギャラリーには[購入できるロボット](https://velxio.dev/robot-simulator?utm_source=blog&utm_campaign=walking-3d)もいくつかあるので、箱が届く前にコードを書けます。

## 目次

## 歩かせてみる

1. 表からロボットをひとつ開き、上部ツールバーの緑の三角形である**Run**を押します。ESP32の初回コンパイルには1分以上かかることがあります。
2. Worldの右上のパネルで**Balance**をオンにします。重心を示す点と、接地している足の間の線が表示されます。この後の記事はその点の話なので、オンのままにしておいてください。
3. **Take apart**をドラッグしてロボットを分解し、どのサーボが何を動かすか確認します。

## 3本の足で床に立つ

椅子を押して3本脚で立たせてみてください。重さがその3本の上にある限り、倒れずに立ち続けます。これらのロボットの歩き方はこれだけのことです。これは這行歩容と呼ばれ、何かを狙う猫の姿によく似ています。

体重を支えている足を持ち上げれば、ロボットはそちらに倒れ込みます。だから歩行は2つの動きの間を行き来します。

- **Shift**：4本の足は床についたままで、ボディがそのうちの3本の上に移動します。
- **Step**：自由になった足が上がり、前に出て、下りる。その間ボディは待ちます。

遅いですが、いつ止めてもロボットは立っていられます。トロットや走りをする犬にはできません。

## クモと5つの角度

<video src="/blog/blog-shots/projects/walking-robots-3d/spider-code.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/spider-code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="ひとつのシミュレーションを3通りに見たもの。左はエディタのクモのスケッチで、3つの股関節角度と、1歩分の6行であるwalk()で止まっている。右上はタイルの床を這うクモ型ロボットで、一度に1本の脚が宙に浮いている。その下は回路で、ESP32と8個のサーボがロボットと足並みをそろえて回っている" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

クモの各脚にはサーボが2個あります。ひとつは脚を地面の上で振り、もうひとつは足を持ち上げます。ありがたいのは、最初のサーボが3つの位置しか使わず、2つ目が2つしか使わないことです。

```cpp
const int DIAG = 90, MID = 114, SIDE = 135;
const int DOWN = 111, UP = 136;
```

そしてこの5つの数字があれば、歩行全体を6行で書けます。

```cpp
void walk() {
  stepLeg(RL, SIDE);
  stepLeg(FL, DIAG);
  push(MID, SIDE, MID, DIAG);
  stepLeg(RR, SIDE);
  stepLeg(FR, DIAG);
  push(SIDE, MID, DIAG, MID);
}
```

`FL`、`FR`、`RL`、`RR`は左前、右前、左後、右後の脚です。`stepLeg()`は足を持ち上げ、脚を振り、また下ろします。`push()`は4本の足をすべて床につけたまま4つの股関節を同時に動かします。クモが本当に前に進むのはこのときで、1サイクルあたり約4 cmです。

サイクルの合間にはHC-SR04で前方を見ます。20 cm以下に何かがあれば左に曲がります。右の脚が前に、左の脚が後ろに歩きます。

これは最初の歩容を書くのに良い方法です。読めて、手で調整できるからです。代償は、足が股関節を中心に弧を描いて動くため、床を少し擦ってしまうことです。

## 犬は足先のことを考える

<video src="/blog/blog-shots/projects/walking-robots-3d/dog-code.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/dog-code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="ひとつのシミュレーションを3通りに見たもの。左はエディタの犬のスケッチで、脚の逆運動学と、ボディの傾きであるSWAYで止まっている。右上は3D Worldで、白とオレンジのロボット犬が一度に1本の足を持ち上げ、残りの3本の上に傾いている。その下は回路で、ESP32と脚の12個のサーボ" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

犬は各脚にサーボが3個、合計12個あります。歩行のあらゆる瞬間について12個の角度を手で選ぶのは、いつまでもかかります。そのスケッチは逆のことをします。各足先がどこにあるべきかを決め、そこに置くための角度を計算するのです。これは逆運動学と呼ばれ、聞こえほど悪くありません。

太ももと下腿はそれぞれ50 mmです。股関節から足先まで線を引けば、3辺のわかっている三角形になります。余弦定理で膝の角度が求まり、あとは脚が足先を指すまで太ももを回します。

```cpp
float c = (px * px + h * h - THIGH_LEN * THIGH_LEN - SHANK_LEN * SHANK_LEN) / (2 * THIGH_LEN * SHANK_LEN);
c = constrain(c, -1.0f, 1.0f);
float knee = -acosf(c);
float thigh = atan2f(-px, h) - atan2f(SHANK_LEN * sinf(knee), THIGH_LEN + SHANK_LEN * cosf(knee));
```

`px`は足先が股関節よりどれだけ前にあるか、`h`はどれだけ下にあるかです。`constrain()`は外さないでください。脚が届かない点を指定すると、`acosf()`は1より大きい数を受け取って数値でないものを返し、サーボはそれをどう扱えばいいかわかりません。

この部分が動けば、歩行はミリメートル単位で書けます。

| 定数 | 値 | 意味 |
|---|---|---|
| `ADVANCE` | 25 mm | 1回の傾きでボディが進む距離 |
| `SWAY` | 13 mm | まず横にどれだけ傾くか |
| `LIFT` | 15 mm | 足を持ち上げる高さ |
| `HALF_MS` | 800 ms | 1回の傾きと、片側2本の脚のステップ |

この値で犬は毎秒約3 cmで歩きます。45 cmの正方形を回り、角ごとにその場で回転します。回転も同じ歩行で、足先をボディの周りの円上に置くだけです。

## 倒れなかった犬

失敗した実験の話に戻ります。`SWAY` は犬が足を上げる前に横へ傾く量で、13 mmです。3なら倒れるはずだと思って3を試し、次に0、さらに負の値（逆側に傾く）まで試しました。それでも歩き続けました。

変わったのはマージン、つまり重心と三角形の辺との距離です。最も厳しいときで16 mmから10、8、そして5へと減っていきました。犬は脚を大きく開いており、サーボが完璧で床が平らなシミュレーションではそれだけで持ちこたえられたのです。実際のテーブルの上では、サーボが少しへたるぶん、この数ミリが足りなくなります。

クモのほうは余裕がありません。最初の動画でやったことを再現できます。開いて `MID` を114から130に変え、**Balance** をオンにして **Run** を押してください。130だと、次の足が上がる前に股関節が体を十分に押し出せません。ドットが三角形の辺に達すると黄色になり、ロボットはその足のほうへ揺れ戻り、他の足は正常な歩行の約3倍も床の上を滑ります。

ここから学べるのは、体の動きに気を配ることです。どのケースでもプログラムはエラーなく動き、シリアルモニタも問題なさそうに見えます。

## まずはあいさつから

次にクモをもう少し礼儀正しくしたくなったので、Velxioのアシスタントに頼みました。開いているプロジェクトのスケッチを読み、変更して実行するAIエージェントです。

```text
Make the spider say hello before it starts to walk: lift the front right leg,
wave it from side to side three times, put it down and then walk as before.
```

![リクエスト後のVelxio：バランス三角形が描かれた3D Worldで歩くクモ、サーボ付きの回路、そして実機のボードが出力すべき2行を示すアシスタント](/blog/blog-shots/projects/walking-robots-3d/assistant.webp)

1分半で完了しました。クモは右前脚を持ち上げ、3回振ってから歩き始めます。犬にお座りを教えることも頼みましたが、こちらははるかに難しく、9分経ってもポーズを調整中だったので止めました。大きな変更を考えているなら、小さなステップに分けて頼んでください。

自分の回路から自分のロボット用の3D Worldを組み立てることもできます。クラスに実機が1台しかない学校や大学のプロジェクトでは便利です。

エディタのアシスタントパネルにあります。メッセージボックスで **Auto** を選び、動きを説明してください。**Auto** はMakerプラン以上で使えます。無料アカウントでは **Ask** でコードの説明を受け、**Plan** で手順を得られます。Proプランでは、[ClaudeやCodexをプロジェクトに接続](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects)することもできます。

## 自分で作るなら

- サーボには別電源を用意しましょう。どちらの回路もリチウムイオン電池2本と5 Vコンバータを使っています。犬の12個のサーボには5 A以上出せるコンバータを選び、出力に1000 µFを入れてください。
- 自分の脚を測りましょう。`THIGH_LEN`、`SHANK_LEN`、`HIP_X`、`LEG_OUT` は自分のロボットに合わせる必要があります。合っていないと足が別の場所に着きます。
- 初めて電源を入れるときはロボットを空中に持ち上げておきましょう。左右の脚のサーボは鏡像の向きに取り付けられており、`SIGN` テーブルの符号がひとつでも間違っていると、テーブルに押しつけられる前に気づきたいはずです。
- シミュレーションより遅めに始めましょう。実物のサーボは反応が遅れ、熱を持ち、負荷でへたります。

最初のロボットには12個のサーボは多すぎると思うなら、[Ottoは4個で歩きます](/blog/posts/otto-biped-robot-3d/)。

犬は lethic による Quadruped Robot 9G をモデルにしており、Hackster.io で Apache 2.0 ライセンスの下に公開されています。クモの体、2つの歩容、そしてこれらの例の2つのスケッチは私たちが作りました。
