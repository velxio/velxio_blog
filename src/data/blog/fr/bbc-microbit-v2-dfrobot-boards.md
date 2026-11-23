---
author: Velxio
pubDatetime: 2026-11-23T04:47:00Z
title: "La BBC micro:bit V2 tourne dans Velxio, avec sept cartes DFRobot pour elle"
translationKey: bbc-microbit-v2-dfrobot-boards
featured: true
draft: false
tags:
  - annonce
  - microbit
  - micropython
  - dfrobot
  - maqueen
  - robotique
  - partenaires
description: "La BBC micro:bit V2 tourne désormais dans votre navigateur dans Velxio : le firmware MicroPython officiel sur un moteur nRF52833 dans le navigateur, avec la matrice de LED, les boutons, le logo tactile, le capteur de mouvement, le microphone et le haut-parleur. Posez-la sur l'une des sept cartes DFRobot, du robot Maqueen Lite au micro:Driver, et chacune vient avec son propre dessin, ses broches, son pilote MicroPython et ses exemples."
ogImage: "/blog/blog-shots/features/microbit/microbit-maqueen-lite.webp"
---

La BBC micro:bit V2 est dans Velxio. Ouvrez-en une, écrivez du MicroPython, appuyez sur Exécuter,
et le programme tourne dans l'onglet de votre navigateur : pas de carte sur votre bureau, rien à
installer, sur toutes les offres.

Ce qui tourne, c'est le firmware MicroPython officiel de la micro:bit elle-même (2.1.1), le
même fichier que vous flasheriez sur la vraie carte, sur un nouveau moteur dans le navigateur pour
sa puce nRF52833. Ainsi `display.scroll()` défile sur la matrice 5x5,
`button_a.was_pressed()` répond à un clic sur le dessin, l'accéléromètre suit le pad d'inclinaison sous la carte, et `music.play()` sort de vos
haut-parleurs une fois le son activé dans le panneau des capteurs.

![La BBC micro:bit V2 sur le canevas Velxio affichant un cœur sur sa matrice de LED](/blog/blog-shots/features/microbit/microbit-v2.webp)

## Ce que fait la micro:bit dans Velxio

- La matrice de LED 5x5, les boutons A et B et le logo tactile, sur un dessin que vous
  pouvez cliquer.
- Le capteur de mouvement (inclinez le pad sous la carte), et le cap du compas,
  la température, le niveau de lumière et le niveau sonore, réglés depuis le panneau des capteurs de la carte.
- Le haut-parleur, et les broches : câblez une LED, un potentiomètre, un servo ou un
  capteur Grove sur les pads du bord comme sur la vraie carte.
- Un REPL dans le moniteur série, et Téléverser un firmware pour un `.hex` MicroPython
  créé avec python.microbit.org, dont les fichiers s'ouvrent dans l'éditeur.

Quatre exemples pour commencer : [Hello](https://velxio.dev/example/microbit-v2-hello),
[Buttons](https://velxio.dev/example/microbit-v2-buttons),
[Spirit level](https://velxio.dev/example/microbit-v2-spirit-level) et
[Thermometer](https://velxio.dev/example/microbit-v2-thermometer).

## Sept cartes DFRobot pour la micro:bit

Une micro:bit fait plus de choses posée sur une carte, et DFRobot en fabrique toute une famille.
Sept sont dans Velxio maintenant, chacune sous la forme « micro:bit V2 sur » la carte :
la micro:bit dessinée couchée dans son support, pour que vous puissiez voir la matrice et
appuyer sur les boutons, et les connecteurs, puces et pièces de la carte autour
d'elle.

![La micro:bit V2 posée sur un robot DFRobot Maqueen Lite sur le canevas Velxio](/blog/blog-shots/features/microbit/microbit-maqueen-lite.webp)

- **Maqueen Lite** (ROB0148-EN) et **Maqueen Lite V5** (MBT0046) : les
  petits robots de DFRobot pour la micro:bit. Deux moteurs derrière le contrôleur
  propre au robot, des capteurs de ligne, des phares, des LED RGB et un support pour un
  capteur à ultrasons. Ouvrez l'exemple
  [suiveur de ligne](https://velxio.dev/example/microbit-v2-maqueen-lite-line),
  [conduire et éviter](https://velxio.dev/example/microbit-v2-maqueen-lite-drive)
  ou les [lumières](https://velxio.dev/example/microbit-v2-maqueen-lite-v5-lights) du Lite V5.
- **micro:Driver** (DFR0548) : quatre moteurs DC et huit servos depuis une seule
  puce PCA9685. [Deux servos et un moteur](https://velxio.dev/example/microbit-v2-micro-driver-servos).
- **micro:IO-BOX** (MBT0005) : deux moteurs sur un bornier à vis, neuf connecteurs IO 3 broches,
  des ports UART et I2C et un buzzer. [Deux moteurs en avant et en arrière](https://velxio.dev/example/microbit-v2-io-box-motors).
- **IO Extender** (MBT0008), **micro:Mate** (DFR0518) et **Robotics & Power
  IO Extender** (DFR1231) : des cartes d'extension avec des connecteurs 3 broches pour les capteurs
  et actionneurs Gravity. Chacune vient avec un exemple qui affiche le niveau d'un capteur de lumière
  sur la matrice :
  [IO Extender](https://velxio.dev/example/microbit-v2-io-extender-light),
  [micro:Mate](https://velxio.dev/example/microbit-v2-micro-mate-light),
  [Robotics & Power IO Extender](https://velxio.dev/example/microbit-v2-robotics-io-extender-light).

Une carte avec des puces s'ouvre avec un court programme et un pilote MicroPython
déjà dans ses fichiers (`maqueen.py`, `maqueen_v5.py`, `microdriver.py`,
`microiobox.py`). Les pilotes écrivent les mêmes octets que les blocs MakeCode
de DFRobot, donc ce que vous apprenez dans Velxio se transpose sur la carte.

## La Maqueen Lite dans un monde 3D

Un monde Velxio place votre circuit dans une scène 3D. Avec une Maqueen Lite sur le
canevas, le robot du monde est la Maqueen elle-même : ses deux moteurs, ses capteurs de ligne
et ses lumières sont les pièces du robot, et le suiveur de ligne la fait rouler
sur une piste pendant que le firmware lit les capteurs.

![Une Maqueen Lite suivant une ligne noire dans un monde 3D Velxio](/blog/blog-shots/features/microbit/maqueen-world.webp)

## Ce qui n'est pas encore modélisé

- La radio entre deux micro:bits, et le Bluetooth.
- MakeCode : les blocs ne sont pas dans Velxio, et un `.hex` MakeCode n'est pas encore pris en charge
  (MicroPython uniquement pour l'instant).
- Arduino et C++ pour la micro:bit.

## Obtenir les cartes

La micro:bit elle-même est vendue via [microbit.org](https://microbit.org/buy/).
Les cartes DFRobot :
[Maqueen Lite](https://www.dfrobot.com/product-1783.html?tracking=rzqVux),
[Maqueen Lite V5](https://www.dfrobot.com/product-2937.html?tracking=rzqVux),
[micro:Driver](https://www.dfrobot.com/product-1738.html?tracking=rzqVux),
[micro:IO-BOX](https://www.dfrobot.com/product-1847.html?tracking=rzqVux),
[IO Extender](https://www.dfrobot.com/product-1867.html?tracking=rzqVux),
[micro:Mate](https://www.dfrobot.com/product-1699.html?tracking=rzqVux) et
[Robotics & Power IO Extender](https://www.dfrobot.com/product-2963.html?tracking=rzqVux).

Les liens DFRobot sont des liens d'affiliation : un achat via ceux-ci soutient
Velxio sans coût supplémentaire pour vous.

BBC micro:bit est une marque de la Micro:bit Educational Foundation.
Velxio fonctionne avec la micro:bit ; il n'est ni fabriqué ni approuvé par la
Fondation.
