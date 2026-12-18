---
author: Velxio
pubDatetime: 2026-12-18T12:00:00Z
title: "DFRobotとのVelxioハッカソンの受賞者"
translationKey: velxio-hackathon-dfrobot-2026-winners
featured: true
draft: false
tags:
  - お知らせ
  - ハッカソン
  - パートナー
  - dfrobot
  - esp32
  - センサー
ogImage: "/blog/blog-shots/projects/hackathon-dfrobot-2026-winners/og-card.webp"
description: "22か国から集まった94作品の中から、DFRobotとのVelxioハッカソンの受賞作3作品が決定しました。Pond Sensor、SagapSat Pass Console、Water Tank Level Monitorです。各受賞者にはプロジェクトのDFRobotパーツが贈られ、実際に製作します。"
---

![DFRobotとのVelxioハッカソンの受賞者](/blog/blog-shots/projects/hackathon-dfrobot-2026-winners/og-card.webp)

11月16日から12月13日までの4週間にわたり、メイカー、学生、エンジニアたちがVelxio上でDFRobotのボードやモジュールを使った電子工作プロジェクトを設計しました。オンラインで、ハードウェアなしで行う形式です。22か国の81人から94作品が寄せられ、誰でもブラウザで開いてRunを押すことができます。実際のファームウェアがシミュレーション上のボードで動きます。

私たちはすべての応募作品をルールに照らして確認し、実行し、10作品をファイナリストに選びました。審査員のDFRobotのRockets Xia氏とVelxioのDavid Montero氏は、各ファイナリストを4つの基準で評価しました。動作すること、実物のパーツで製作できること、アイデア、そして分かりやすさです。以下が受賞作3作品で、アルファベット順に紹介します。3つの賞は同じ内容です。

## Pond Sensor

[sriduttvnayak](https://velxio.dev/sriduttvnayak)氏（アメリカ）作。

![Velxioで動作するPond Sensor](/blog/blog-shots/projects/hackathon-dfrobot-2026-winners/pond-sensor.webp)

裏庭の池を監視するモニター（水温、TDS、pH、濁度）で、スマートフォンにプッシュ通知を送り、3回の測定で問題を確認し、プローブの故障と水質の悪化を見分け、自動で復帰します。

DFRobot FireBeetle 2 ESP32-Eに、Gravity: Analog pH Meter V2、Gravity: I2C OLED 128x64ディスプレイ（SSD1306）、Gravity: Analog TDS Sensor、Gravity: Analog Turbidity Sensor、Gravity: DS18B20 Temperature Sensor、Gravity: Digital Push Buttonを組み合わせて動作します。

[VelxioでPond Sensorを開いてRunを押す](https://velxio.dev/sriduttvnayak/pond-sensor)

## SagapSat Pass Console

[adr1el-m](https://velxio.dev/adr1el-m)氏（フィリピン）作。

![Velxioで動作するSagapSat Pass Console](/blog/blog-shots/projects/hackathon-dfrobot-2026-winners/sagapsat-pass-console.webp)

学生衛星の地上局向けコンソールです。実際のMeteor-M2-3のパスを再生し、信号、デコーダのロック、フレームの活動、データの新しさをそれぞれ個別に表示します。

DFRobot FireBeetle 2 ESP32-Eに、Gravity: I2C OLED 128x64ディスプレイ（SSD1306）を組み合わせて動作します。

[VelxioでSagapSat Pass Consoleを開いてRunを押す](https://velxio.dev/adr1el-m/sagapsat-pass-console)

## Water Tank Level Monitor

[altfreedom](https://velxio.dev/altfreedom)氏（ブラジル）作。

![Velxioで動作するWater Tank Level Monitor](/blog/blog-shots/projects/hackathon-dfrobot-2026-winners/water-tank-level-monitor.webp)

超音波式の水タンク水位モニターで、タンクが空であることと測定エラーを見分け、低水位アラームにヒステリシスを備えています。

DFRobot FireBeetle 2 ESP32-Eに、Gravity: I2C OLED 128x64ディスプレイ（SSD1306）とGravity: URM09 Ultrasonic Sensor（Trig）を組み合わせて動作します。

[VelxioでWater Tank Level Monitorを開いてRunを押す](https://velxio.dev/altfreedom/water-tank-level-monitor)

## ファイナリスト

さらに7作品が決勝に進みました。どれも開いてみる価値があります。

- [CellGuard: レーダーと超音波による速度・距離監視](https://velxio.dev/mrperfectme/cellguard-radar-ultrasonic-speed-and-separation-monitor)（mrperfectme氏、インド）。mmWaveレーダーと超音波センサーで、人が近づくと機械を減速または停止させます。
- [DewPilot: キャビネット結露アドバイザー](https://velxio.dev/kainnguyenntk369/dewpilot-cabinet-condensation-adviser)（kainnguyenntk369氏、ベトナム）。2つの露点と最も冷たい表面から、外気で電子機器キャビネットを安全に乾燥できるかを教えてくれます。
- [Digital Water Meter](https://velxio.dev/wallacesantana/digital-water-meter-firebeetle-2-esp32-e)（wallacesantana氏、ブラジル）。アナログ水道メーターを接続型に変え、流量、コスト、3種類の漏水アラームを備えます。
- [Drink_water](https://velxio.dev/developernitish2/drinkwater)（developernitish2氏、インド）。高齢者向けのコースターで、一口ごとに数えて飲むよう促します。
- [FLOODGUARD: 予測型IoT洪水早期警報](https://velxio.dev/tianur/floodguard-predictive-iot-flood-early-warning)（tianur氏、インドネシア）。水位の上昇速度と危険水位までの残り時間から洪水を警告します。
- [GenGuard: 寝室向け発電機CO・ガス漏れガード](https://velxio.dev/ademosuoluwatobi/smart-safety-environment-monitor)（ademosuoluwatobi氏、ナイジェリア）。発電機の一酸化炭素と調理用ガスの漏れから寝室を守ります。
- [Screw Rewind: 独立計量トレイ](https://velxio.dev/yuk1-r/screw-rewind-independent-weighing-tray)（yuk1-r氏、アメリカ）。3つの秤を備えた修理用トレイで、逆順の組み立てを案内します。

## 今後の流れ

各受賞者は2027年1月1日までに配送先住所を送り、DFRobotがプロジェクトのパーツを発送します。パーツが届いた日から8週間で、受賞者は実際にプロジェクトを製作します。パーツの写真、製作途中の写真、そして完成品の写真、動作中の動画、シミュレーションから何が変わったかを記した短い製作ガイドを提出します。製作の様子は届き次第ここで公開します。

## お礼

賞品を提供してくださったDFRobotと、審査を担当してくださったRockets Xia氏に感謝します。そして応募してくださった皆さん、ありがとうございました。プロジェクトを作り、動かし、文章にまとめるには、本当に多くの時間と丁寧さが必要です。感謝の気持ちとして、参加者全員にVelxio Makerの3か月分、ファイナリストには6か月分を付与しました。すべてのプロジェクトは公開されたままで、[ハッカソンページ](https://velxio.dev/hackathon/2026-11)に受賞者とファイナリストの印付きですべて掲載されています。
