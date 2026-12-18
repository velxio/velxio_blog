---
author: Velxio
pubDatetime: 2026-06-16T03:00:00Z
modDatetime: 2026-12-18T06:00:00Z
title: "Wokwi vs Tinkercad vs Proteus vs Fritzing vs Velxio：どれを使うべきか"
translationKey: velxio-vs-wokwi
featured: true
draft: false
tags:
  - 比較
  - wokwi
  - tinkercad
  - proteus
  - fritzing
  - シミュレータ
  - オープンソース
description: "各シミュレータが得意なこと、料金、足りない点を、2026年12月に各社の公式サイトで確認しました。Velxioを作っているチームが書いています。"
---

- **初めての回路、または初心者向けの授業：** Tinkercad。
- **RustやZephyrでの組み込みコード、またはVS Code内のシミュレータ：** Wokwi。
- **シミュレーション付きのPCB、またはPICや8051チップ：** Proteus。
- **ブレッドボードの図、またはオープンソースのPCBプログラム：** Fritzing。
- **コードとアナログ回路、micro:bit、Raspberry Pi、ロボットをまとめて扱う、または自分のサーバーで動かすシミュレータ：** Velxio。

私たちはVelxioを作っているので、その前提で読んでください。他のツールについての記述は、2026年12月に読んだ各社の公式サイトに基づいており、リンクは末尾にあります。各セクションでは、他のツールのほうが良い選択になる場合も書いています。

## 一目でわかる比較

| | Wokwi | Tinkercad Circuits | Proteus | Fritzing | Velxio |
|---|---|---|---|---|---|
| **対象** | 組み込みコード | 初めての回路 | PCB設計とシミュレーション | 図とPCB | コード、回路、ロボットをまとめて |
| **動作環境** | ブラウザ、VS Code | ブラウザ | Windows | Windows、macOS、Linux | ブラウザ、またはDockerを使った自分のサーバー |
| **ボード** | Arduino、ESP32、STM32、Pico | Arduino、micro:bit | PIC、8051、AVR、ARM、Arduino | シミュレータにはなし | Arduino、ESP32、Pico、micro:bit、STM32、Raspberry Pi |
| **言語** | Arduino、ESP-IDF、MicroPython、CircuitPython、Rust、Zephyr | ブロック、Arduino | C、アセンブリ、Arduino、MicroPython | コードは実行しない | Arduino、ESP-IDF、MicroPython、Python |
| **アナログ回路** | 基本のみ | あり（近似） | SPICE | 回路のみ、コードなし | SPICE、コードを動かしながら |
| **PCB** | ドキュメントには記載なし | .BRDファイルを書き出す | あり | あり、Gerberファイル付き | なし |
| **オープンソース** | エンジンと部品 | いいえ | いいえ | はい（GPLv3） | エディタと主要シミュレータ（AGPLv3） |

## Wokwi vs Tinkercad

どちらもブラウザで動き、どちらも無料で始められます。違いは、誰に向けたものかという点です。

**Tinkercad Circuits**は、初めての回路向けです。シミュレートできるボードはArduinoとmicro:bitの2つで、ブロックまたはテキストでプログラムできます。先生は、メールアドレスを持たない生徒ともクラスを運営できます。

**Wokwi**は、ファームウェアを書く人向けです。WiFi付きのESP32ファミリー、複数のSTM32チップ、Raspberry Pi Picoがあり、Arduino、ESP-IDF、MicroPython、CircuitPython、Rust、Zephyrのプロジェクトを動かせます。VS Codeの中でも使えます。

**TinkercadにESP32はありますか？** いいえ。ヘルプセンターに挙がっているのはmicro:bitとArduinoです。ESP32が必要ならWokwiかVelxioで、どちらも無料です。

**Tinkercadを選ぶ**のは、初心者が学ぶとき、または教えるときです。**Wokwiを選ぶ**のは、ESP32やPicoが欲しいとき、またはArduino C++以外の言語を使いたいときです。

## Fritzing vs Tinkercad

どちらもブレッドボードを描くので似て見えます。しかし、その先でやることが違います。

**Tinkercadはプロジェクトを動かします。** 部品とスケッチをシミュレートするので、LEDが点滅するのが見えます。

**Fritzingはプロジェクトを文書化します。** 同じプロジェクトにブレッドボードビュー、回路図、PCBがあり、工場が必要とするGerberファイルを書き出します。シミュレータもあり、2022年に直流回路向けとして発表されましたが、部品リストにマイクロコントローラはありません。最近のバージョンでは時間経過を含むシミュレーションが追加されています。

**Tinkercadを選ぶ**のは、スケッチが動くのを見たいときです。**Fritzingを選ぶ**のは、チュートリアル用の図が欲しいとき、または基板を製造してもらいたいときです。

## Velxio vs Wokwi

VelxioはWokwiに多くを負っています。Wokwiのチームはエンジンや部品の図面を書き、オープンソースとして公開しました。多くのプロジェクトがそれらを使っていて、Velxioもその一つです。[avr8js](https://github.com/wokwi/avr8js)、[rp2040js](https://github.com/wokwi/rp2040js)、[wokwi-elements](https://github.com/wokwi/wokwi-elements)。感謝しています。

**Velxioでできること：**

- **正しく動くアナログ回路。** プログラムの実行中に回路をSPICEで解くので、トランジスタやオペアンプ、フィルタが本来の電圧を返します。Wokwiは自らを「基本的なアナログ対応のデジタルシミュレータ」と呼んでいます。
- **micro:bitとRaspberry Pi。** micro:bit V2、そしてPythonやLinuxターミナルで動くRaspberry Pi Zeroから5まで。どちらもWokwiのハードウェア一覧にはありません。
- **3Dのロボット。** 回路のモーターが3Dワールドのロボットを動かし、そのセンサーがそのワールドを読み取ります。
- **自分のサーバー。** エディタとArduino、Pico、ESP32、ESP32-S3、ESP32-C3のボードは、Dockerで自分のネットワーク内で動きます。
- **AIエージェント**がプロジェクトの作成、配線、テストを行います。Makerプラン（月額7ドル）から利用できます。

**WokwiでできてVelxioでできないこと：**

- Rust、Zephyr、NuttX、CircuitPython。
- VS Code拡張。Proプランではオフラインモードもあります。
- ESP32-S2、H2、C61。
- 無料で使えるSTM32。VelxioではSTM32、Raspberry Pi、UNIHIKER M10のボードは有料プランに含まれ、無料アカウントでは各ファミリーにつき15分のセッションを3回利用できます。
- 継続的インテグレーションの無料枠、30日ごとに50分。VelxioにもコマンドラインツールとGitHub Actionがありますが、有料プランです。

各行の出典付きの一覧表は[VelxioとWokwiを項目ごとに比較](https://velxio.dev/ja/wokwi-alternative/)にあります。

### Wokwiのオフライン代替はありますか？

Wokwi自体はVS Code拡張でオフライン動作しますが、Proプランが必要です。Velxioではオープンソース版を[Docker](https://github.com/davidmonterocrespo24/velxio)で自分のパソコンやサーバーに置けば、エディタ、コンパイラ、シミュレータが自分のネットワーク内に収まります。ウェブサイトのvelxio.devには接続が必要です。

## Velxio vs Tinkercad

VelxioはTinkercadの次のステップです。ESP32、Raspberry Pi Pico、STM32を含む80以上のボードがあり、Arduinoのライブラリインデックスのライブラリを何でもインストールでき、Arduino C++だけでなくMicroPythonやESP-IDFも動きます。

ブロックはなく、メールなしで使えるクラスもなく、完全に無料でもありません。

**最初の回路にはTinkercad**を選んでください。**プロジェクトがArduino Uno以上のものを必要とするようになったらVelxio**を選んでください。詳しくは[VelxioとTinkercadを項目ごとに比較](https://velxio.dev/ja/tinkercad-alternative/)にあります。

## Velxio vs Proteus

Proteusは、回路図から製造ファイルまで製品を仕上げるプロ向けのプログラムです。PCBレイアウト、オートルーター、そしてマイクロコントローラを回路と一緒に動かすSPICEシミュレータがあります。PIC、dsPIC、8051、AVR、ARMのチップをシミュレートし、プロトコルアナライザやブレークポイントもあります。VelxioにはPCBもPICも8051も、プロトコルのデコードもブレークポイントもありません。

一方、ProteusはIntelまたはAMDプロセッサのWindows 10以降で動き、ライセンスを購入します。Velxioはどのパソコンのブラウザでも開け、WiFi付きのESP32やLinux付きのRaspberry Piをシミュレートし、公開プロジェクトにはどのブラウザでも開けるリンクがあります。

**PCBやPIC、8051にはProteus**を選んでください。**今すぐMacやLinux、ChromebookでライセンスなしにシミュレートするにはVelxio**を選んでください。詳しくは[VelxioとProteusを項目ごとに比較](https://velxio.dev/ja/proteus-alternative/)にあります。

## Velxio vs Fritzing

Fritzingはプロジェクトを描き、Velxioはそれを動かします。多くのプロジェクトは両方を必要とします。まずシミュレータで動くようにして、それからチュートリアルや基板のためにFritzingで描きます。詳しくは[VelxioとFritzingを項目ごとに比較](https://velxio.dev/ja/fritzing-alternative/)にあります。

## 無料で使えるのか

- **Tinkercad** は無料です。
- **Wokwi** には、公開プロジェクトと無制限のシミュレーションが使える無料プランがあります。有料プランは年払いで月額5.60ユーロからです。
- **Velxio** には、公開プロジェクトと1日150回のコンパイルが使える無料プランがあります。有料プランは月額4ドル、または年額36ドルからです。
- **Proteus** は永久ライセンスとして販売されており、カスタマイズされたパッケージで「£150から」です。フルパッケージは数千ポンドかかります。無料トライアルは14日間で、マイコンのシミュレーションができますが、作業内容を保存することはできません。
- **Fritzing** はGPLv3のオープンソースです。

## 精度はどうなのか

- **Wokwi** はチップをエミュレートし、コンパイルしたファームウェアを実行します。周辺の回路については、ドキュメントに「基本的なアナログサポート」と書かれています。
- **Tinkercad** は、そのシミュレーションを「完璧なものではなく、実世界の電子回路の役に立つ近似」と説明しています。
- **Proteus** はSPICEシミュレーションとマイコンモデルを組み合わせています。
- **Fritzing** は回路をシミュレートしますが、コードはシミュレートしません。
- **Velxio** はエミュレートしたチップ上でコンパイル済みのプログラムを実行し、同時にSPICEで回路を解きます。部品の値は公称値どおりで、許容差によるばらつきも発熱もありません。Bluetoothはなく、休みなく動き続けるプログラムは実チップより遅くなることがあります。

どれも、実基板での最終テストの代わりにはなりません。

## Velxioでオープンソースな部分

エディタと、Arduino、Raspberry Pi Pico、ESP32、ESP32-S3、ESP32-C3のボードのシミュレーションはAGPLv3のオープンソースです。コードを読んだり、変更したり、自分でホストしたりできます。AGPLを使えない企業向けに商用ライセンスもあります。そのほかのESP32チップ、パートナーボード、3Dワールド、AIエージェント、STM32とRaspberry Piのエミュレーションはvelxio.devでのみ提供しています。

## 試してみる

[サンプルを開いて](https://velxio.dev/ja/examples/)、「実行」を押してください。アカウントは不要です。

---

*2026年6月に初版を公開し、2026年12月17日に事実を再確認して書き直しました。出典：
[Wokwiのハードウェア](https://docs.wokwi.com/getting-started/supported-hardware)、
[言語](https://docs.wokwi.com/guides/esp32)、
[アナログサポート](https://docs.wokwi.com/chips-api/analog)、
[オフラインモード](https://docs.wokwi.com/vscode/offline-mode)、
[CI](https://docs.wokwi.com/wokwi-ci/getting-started)、
[料金](https://wokwi.com/pricing)；
[Tinkercadのボード](https://www.tinkercad.com/help-center/circuits-microcontrollers)、
[精度](https://www.tinkercad.com/help-center/circuits-debugging-and-testing)、
[エクスポート](https://www.tinkercad.com/help-center/exporting-circuits)、
[クラス](https://www.tinkercad.com/teachers)；
[Proteusのシステム](https://www.labcenter.com/pcb/)、
[シミュレーション](https://www.labcenter.com/simulation/)、
[マイコン](https://www.labcenter.com/microcontrollers/)、
[コンパイラ](https://www.labcenter.com/compilers/)、
[トライアル](https://www.labcenter.com/free-trial/)、
[料金](https://www.labcenter.com/pricing/)；
[Fritzingのコード](https://github.com/fritzing/fritzing-app)、
[シミュレータ](https://blog.fritzing.org/2022/06/27/Simulating-Circuits-with-Fritzing.html)。
Wokwi、Tinkercad、Proteus、Fritzingは各社の商標であり、Velxioはいずれとも提携していません。ここに誤りや変更があれば、[Discord](https://discord.gg/3mARjJrh4E)で教えてください。修正します。*
