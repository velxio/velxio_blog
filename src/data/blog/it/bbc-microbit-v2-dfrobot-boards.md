---
author: Velxio
pubDatetime: 2026-11-23T04:47:00Z
title: "Il BBC micro:bit V2 gira in Velxio, con sette schede DFRobot per lui"
translationKey: bbc-microbit-v2-dfrobot-boards
featured: true
draft: false
tags:
  - annuncio
  - microbit
  - micropython
  - dfrobot
  - maqueen
  - robotica
  - partner
description: "Il BBC micro:bit V2 ora gira nel tuo browser in Velxio: il firmware MicroPython ufficiale su un motore nRF52833 nel browser, con la matrice LED, i pulsanti, il logo touch, il sensore di movimento, il microfono e lo speaker. Inseriscilo su una delle sette schede DFRobot, dal robot Maqueen Lite al micro:Driver, e ognuna arriva con il proprio disegno, i pin, il driver MicroPython e gli esempi."
ogImage: "/blog/blog-shots/features/microbit/microbit-maqueen-lite.webp"
---

Il BBC micro:bit V2 è in Velxio. Aprine uno, scrivi MicroPython, premi Run,
e il programma gira nella scheda del tuo browser: nessuna scheda sulla
scrivania, niente da installare, su ogni piano.

Quello che gira è il firmware MicroPython ufficiale del micro:bit (2.1.1), lo
stesso file che flasheresti sulla scheda reale, su un nuovo motore nel browser
per il suo chip nRF52833. Così `display.scroll()` scorre sulla matrice 5x5,
`button_a.was_pressed()` risponde a un clic sul disegno, l'accelerometro
segue il pad di inclinazione sotto la scheda, e `music.play()` esce dai tuoi
speaker una volta attivato il suono nel pannello dei sensori.

![Il BBC micro:bit V2 sulla tela di Velxio con un cuore sulla sua matrice LED](/blog/blog-shots/features/microbit/microbit-v2.webp)

## Cosa fa il micro:bit in Velxio

- La matrice LED 5x5, i pulsanti A e B e il logo touch, su un disegno su cui
  puoi cliccare.
- Il sensore di movimento (inclina il pad sotto la scheda), e la direzione
  della bussola, la temperatura, il livello di luce e il livello sonoro,
  impostati dal pannello dei sensori della scheda.
- Lo speaker, e i pin: collega un LED, un potenziometro, un servo o un
  sensore Grove ai pad sul bordo come sulla scheda reale.
- Una REPL nel monitor seriale, e Upload firmware per un `.hex` MicroPython
  creato con python.microbit.org, i cui file si aprono nell'editor.

Quattro esempi da cui partire: [Hello](https://velxio.dev/example/microbit-v2-hello),
[Buttons](https://velxio.dev/example/microbit-v2-buttons),
[Spirit level](https://velxio.dev/example/microbit-v2-spirit-level) e
[Thermometer](https://velxio.dev/example/microbit-v2-thermometer).

## Sette schede DFRobot per il micro:bit

Un micro:bit fa di più quando è inserito su una scheda, e DFRobot ne produce
una famiglia. Sette sono ora in Velxio, ognuna come "micro:bit V2 su" la
scheda: il micro:bit disegnato sdraiato nel suo zoccolo, così puoi vedere la
matrice e premere i pulsanti, e i connettori, i chip e i componenti della
scheda intorno a esso.

![Il micro:bit V2 inserito su un robot DFRobot Maqueen Lite sulla tela di Velxio](/blog/blog-shots/features/microbit/microbit-maqueen-lite.webp)

- **Maqueen Lite** (ROB0148-EN) e **Maqueen Lite V5** (MBT0046): i piccoli
  robot di DFRobot per il micro:bit. Due motori dietro il controller del
  robot stesso, sensori di linea, fari, LED RGB e uno zoccolo per un sensore
  a ultrasuoni. Apri l'esempio
  [line follower](https://velxio.dev/example/microbit-v2-maqueen-lite-line),
  quello [drive and avoid](https://velxio.dev/example/microbit-v2-maqueen-lite-drive)
  o le [luci](https://velxio.dev/example/microbit-v2-maqueen-lite-v5-lights) del Lite V5.
- **micro:Driver** (DFR0548): quattro motori DC e otto servo da un unico
  chip PCA9685. [Due servo e un motore](https://velxio.dev/example/microbit-v2-micro-driver-servos).
- **micro:IO-BOX** (MBT0005): due motori su un morsetto a vite, nove header IO
  a 3 pin, porte UART e I2C e un buzzer. [Due motori avanti e indietro](https://velxio.dev/example/microbit-v2-io-box-motors).
- **IO Extender** (MBT0008), **micro:Mate** (DFR0518) e **Robotics & Power
  IO Extender** (DFR1231): schede breakout con header a 3 pin per sensori e
  attuatori Gravity. Ognuna arriva con un esempio che mostra il livello di un
  sensore di luce sulla matrice:
  [IO Extender](https://velxio.dev/example/microbit-v2-io-extender-light),
  [micro:Mate](https://velxio.dev/example/microbit-v2-micro-mate-light),
  [Robotics & Power IO Extender](https://velxio.dev/example/microbit-v2-robotics-io-extender-light).

Una scheda con chip si apre con un breve programma e un driver MicroPython
già nei suoi file (`maqueen.py`, `maqueen_v5.py`, `microdriver.py`,
`microiobox.py`). I driver scrivono gli stessi byte dei blocchi MakeCode di
DFRobot, quindi quello che impari in Velxio si trasferisce sulla scheda.

## Il Maqueen Lite in un mondo 3D

Un Velxio World mette il tuo circuito in una scena 3D. Con un Maqueen Lite
sulla tela, il robot del World è il Maqueen stesso: i suoi due motori, i suoi
sensori di linea e le sue luci sono le parti del robot, e il line follower lo
guida lungo un percorso mentre il firmware legge i sensori.

![Un Maqueen Lite che segue una linea nera in un mondo 3D di Velxio](/blog/blog-shots/features/microbit/maqueen-world.webp)

## Cosa non è ancora modellato

- La radio tra due micro:bit, e il Bluetooth.
- MakeCode: i blocchi non sono in Velxio, e un `.hex` di MakeCode non è ancora supportato
  (per ora solo MicroPython).
- Arduino e C++ per il micro:bit.

## Ottieni le schede

Il micro:bit stesso è venduto tramite [microbit.org](https://microbit.org/buy/).
Le schede DFRobot:
[Maqueen Lite](https://www.dfrobot.com/product-1783.html?tracking=rzqVux),
[Maqueen Lite V5](https://www.dfrobot.com/product-2937.html?tracking=rzqVux),
[micro:Driver](https://www.dfrobot.com/product-1738.html?tracking=rzqVux),
[micro:IO-BOX](https://www.dfrobot.com/product-1847.html?tracking=rzqVux),
[IO Extender](https://www.dfrobot.com/product-1867.html?tracking=rzqVux),
[micro:Mate](https://www.dfrobot.com/product-1699.html?tracking=rzqVux) e
[Robotics & Power IO Extender](https://www.dfrobot.com/product-2963.html?tracking=rzqVux).

I link DFRobot sono link affiliati: un acquisto tramite essi sostiene
Velxio senza costi aggiuntivi per te.

BBC micro:bit è un marchio della Micro:bit Educational Foundation.
Velxio funziona con il micro:bit; non è prodotto né approvato dalla
Foundation.
