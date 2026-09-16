---
author: Velxio
pubDatetime: 2026-08-19T01:10:00Z
title: "DFRobot et Velxio — le UNIHIKER, le HuskyLens et six capteurs Gravity à essayer avant de brancher quoi que ce soit"
translationKey: dfrobot-partnership
featured: true
draft: false
tags:
  - partenaires
  - dfrobot
  - unihiker
  - huskylens
  - capteurs
  - annonce
description: "DFRobot soutient Velxio. Leur UNIHIKER M10, la caméra IA HuskyLens et la gamme Gravity (ECG, présence mmWave, gaz CO, pH, humidité du sol, reconnaissance vocale hors ligne) sont au catalogue avec 42 exemples. Cet article explique à quoi sert un capteur simulé, et il commence par une horloge."
ogImage: "/blog/blog-shots/partners/dfrobot/feature-card.webp"
---

La plupart des cartes dans un simulateur traitent des signaux propres — une broche passe à l'état haut, une LED s'allume. Le catalogue de DFRobot est l'autre genre d'électronique. Un battement de cœur n'est pas propre. Pas plus que le niveau de CO dans un garage, le pH d'un aquarium, ou la question « y a-t-il quelqu'un dans cette pièce en ce moment ? ». Ce sont précisément les capteurs pour lesquels DFRobot est connu, et c'est ce que ce partenariat apporte à Velxio — du matériel qui mesure le monde physique désordonné, avec le monde physique désordonné également simulé, sous forme de curseurs et de contrôles que vous pouvez faire glisser pendant que votre code s'exécute.

Ceci est le quatrième article de notre série sur les entreprises qui soutiennent Velxio, après [Seeed Studio](/blog/posts/seeed-studio-partnership/), [M5Stack](/blog/posts/m5stack-partnership/) et [Pimoroni](/blog/posts/pimoroni-partnership/).

## Commençons par le UNIHIKER

Le UNIHIKER M10 est l'ordinateur à carte unique de DFRobot pour l'éducation — un écran tactile de 2,8 pouces à l'avant, un système Linux complet à l'intérieur, Python comme premier langage, et des connecteurs sur les bords sur lesquels une salle de classe peut clipser des choses sans plaque d'essai. Dans Velxio, il démarre comme ce qu'il est — une petite machine Linux avec un écran.

![The DFRobot UNIHIKER M10 and the HuskyLens AI camera as they appear on the Velxio canvas](/blog/blog-shots/partners/dfrobot/feature-card.webp)

Ouvrez [velxio.dev/example/unihiker-system-time](https://velxio.dev/example/unihiker-system-time) et appuyez sur Run. C'est l'exercice « system time » de DFRobot tiré de leur wiki — un script Python dessine la date et une horloge sur l'écran intégré et l'actualise une fois par seconde. Rien n'a été adapté pour le simulateur — le but est que la leçon qu'un enseignant utilise déjà fonctionne telle quelle. De là, les autres exemples UNIHIKER suivent les besoins d'une salle de classe — un [feu de signalisation](https://velxio.dev/example/unihiker-traffic-light) sur les pads de bord, un [piano numérique](https://velxio.dev/example/unihiker-digital-piano), un [ciel étoilé que l'on peut toucher](https://velxio.dev/example/unihiker-starry-sky), et une [maison intelligente IoT](https://velxio.dev/example/unihiker-iot-smart-home) qui se connecte au tableau de bord SIoT, comme l'enseigne le wiki.

Une note sur les formules — le UNIHIKER exécute un invité Linux complet, plus lourd que les cartes navigateur, il nécessite donc une formule Velxio payante. Tout le reste dans cet article, les capteurs et le HuskyLens sur un Arduino Uno ou ESP32, fonctionne avec la formule gratuite.

## Un battement de cœur avec lequel on peut discuter

L'exemple Gravity ECG est celui à montrer en premier. Sans fil, il s'ouvre avec un frontal de fréquence cardiaque AD8232 connecté à un Uno, et une LED rouge qui clignote à chaque pic R — une impulsion visible sur la carte. Ensuite, faites glisser le curseur BPM de 40 à 180 et regardez la LED suivre le rythme pendant que le moniteur série imprime la fréquence cardiaque calculée.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/dfr-ecg-beat-led"
          title="Simulation en direct — ECG DFRobot, une LED qui bat au rythme du cœur" loading="lazy" allowfullscreen></iframe>
</div>

Ce curseur est toute l'idée des capteurs simulés. Sur un bureau, tester votre alarme de tachycardie signifie trouver une personne dont le cœur bat à 180 pulsations par minute. Dans Velxio, cela signifie faire glisser un contrôle, et l'[exemple d'alarme](https://velxio.dev/example/dfr-ecg-alarm) fait exactement cela — seuils, hystérésis, la logique que vous devriez réellement maîtriser avant que ce type de circuit soit utile.

## La gamme Gravity, six capteurs

![Six modules DFRobot Gravity sur le canevas Velxio — C4001 mmWave, reconnaissance vocale DF2301Q, ECG AD8232, CO MQ7, le kit pH et la sonde d'humidité du sol](/blog/blog-shots/partners/dfrobot/gravity-family.webp)

Chacun d'eux est dans le sélecteur de composants aujourd'hui, chacun avec son propre contrôle physique :

- **Capteur de présence mmWave C4001.** Radar, pas un PIR — il voit la présence, la distance et la direction. Les exemples couvrent un [affichage de présence](https://velxio.dev/example/dfr-c4001-presence), une [veilleuse](https://velxio.dev/example/dfr-c4001-nightlight), des [zones de distance](https://velxio.dev/example/dfr-c4001-zones) et une [détection d'approche ou de départ](https://velxio.dev/example/dfr-c4001-direction).
- **AD8232 ECG**, comme ci-dessus — quatre exemples, d'une [trace sur le traceur série](https://velxio.dev/example/dfr-ecg-plotter) à l'[alarme](https://velxio.dev/example/dfr-ecg-alarm).
- **MQ7 monoxyde de carbone.** D'une [lecture brute](https://velxio.dev/example/dfr-mq7-read) à un [affichage ppm calibré](https://velxio.dev/example/dfr-mq7-ppm), en passant par un [indicateur de qualité d'air à trois LED](https://velxio.dev/example/dfr-mq7-levels) et une [alarme à 200 ppm](https://velxio.dev/example/dfr-mq7-alarm).
- **Kit pH analogique.** Un [affichage](https://velxio.dev/example/dfr-ph-read), une [garde de plage pour aquarium](https://velxio.dev/example/dfr-ph-guard), une [flèche de tendance](https://velxio.dev/example/dfr-ph-trend) et un [contrôleur de dosage à deux pompes](https://velxio.dev/example/dfr-ph-dosing), qui est un problème de contrôle vraiment délicat en vingt lignes.
- **Sonde d'humidité du sol.** [Arrosage à seuil](https://velxio.dev/example/dfr-soil-threshold), un [pourcentage calibré avec graphique à barres](https://velxio.dev/example/dfr-soil-percent), une [irrigation automatique avec hystérésis](https://velxio.dev/example/dfr-soil-pump) et un [affichage millivolt ESP32](https://velxio.dev/example/dfr-soil-esp32).
- **Reconnaissance vocale hors ligne DF2301Q.** Le module qui écoute « bonjour robot » sans cloud derrière. Dans la [lumière commandée par la voix](https://velxio.dev/example/unihiker-voice-light), vous tapez ou choisissez la phrase et le module réagit comme le vrai l'entend.

## HuskyLens, une caméra IA qui apprend

![Le DFRobot HuskyLens sur le canevas Velxio, avec son écran, son connecteur Gravity et son bouton d'apprentissage](/blog/blog-shots/partners/dfrobot/huskylens.webp)

Le HuskyLens est la caméra de DFRobot avec le réseau de neurones intégré — elle reconnaît les visages, les objets, les couleurs et les lignes, et vous l'enseignez en appuyant sur son bouton d'apprentissage. Dans Velxio, elle garde cette personnalité. Vous lui fournissez des scènes, elle rapporte ce qu'elle voit via I2C ou UART, et la bibliothèque Arduino officielle de DFRobot lui parle sans modification — les deux [exemples officiels de DFRobot](https://velxio.dev/example/dfr-huskylens-official-i2c) fonctionnent tels quels. La galerie s'appuie là-dessus avec un [accueil par reconnaissance faciale](https://velxio.dev/example/dfr-huskylens-greeter), un [servo panoramique qui suit l'objet](https://velxio.dev/example/dfr-huskylens-servo) et un [signal de direction pour suivi de ligne](https://velxio.dev/example/dfr-huskylens-line), ce qui constitue l'essentiel d'un robot avant même d'en posséder un.

## Travailler avec DFRobot

DFRobot a soutenu ce travail et fourni le matériel, et leur culture de documentation a fait une grande partie du reste — chaque module Gravity a une page wiki publique avec le protocole détaillé, et les leçons UNIHIKER sont écrites étape par étape. Quand une entreprise documente son matériel aussi minutieusement, « faire correspondre la simulation à la documentation » devient une affirmation testable, et leurs bibliothèques fonctionnant sans modification en est le test.

Nous tenons à remercier l'équipe DFRobot pour avoir traité un simulateur navigateur comme un véritable lieu d'accueil pour leur matériel. Pour un sujet comme les capteurs, cela compte plus que d'habitude — une classe peut calibrer un contrôleur de pH sans liquides sur la table, et quelqu'un qui décide si un C4001 convient à son projet peut le découvrir à coût nul.

Le matériel physique est sur [dfrobot.com](https://www.dfrobot.com/?tracking=rzqVux), et le wiki que ces exemples suivent est sur [wiki.dfrobot.com](https://wiki.dfrobot.com/).

*Les liens vers la boutique DFRobot sur cette page sont des liens d'affiliation : si vous achetez par leur intermédiaire, Velxio touche une petite commission sans surcoût pour vous, ce qui aide à garder le simulateur gratuit.*

## Chaque exemple DFRobot dans la galerie

Chaque lien ouvre le projet prêt à être exécuté.

**UNIHIKER M10** (formule payante)

- [Horloge système sur l'écran](https://velxio.dev/example/unihiker-system-time)
- [Bonjour sur l'écran intégré](https://velxio.dev/example/unihiker-hello-gui)
- [Faire clignoter une LED sur la broche de bord 2](https://velxio.dev/example/unihiker-blink-p2)
- [Feu de signalisation sur les pads de bord 0/1/2](https://velxio.dev/example/unihiker-traffic-light)
- [Boutons A/B + buzzer](https://velxio.dev/example/unihiker-buttons-buzzer)
- [Piano numérique](https://velxio.dev/example/unihiker-digital-piano)
- [Maître des émoticônes](https://velxio.dev/example/unihiker-emoticon-master)
- [Ciel étoilé (touchez l'écran)](https://velxio.dev/example/unihiker-starry-sky)
- [Lumière commandée par IA vocale](https://velxio.dev/example/unihiker-voice-light)
- [Télémètre à ultrasons](https://velxio.dev/example/unihiker-ultrasonic-range)
- [Contrôle de servomoteur](https://velxio.dev/example/unihiker-servo-control)
- [Moniteur de température et d'humidité](https://velxio.dev/example/unihiker-temp-humidity)
- [Maison intelligente IoT (SIoT)](https://velxio.dev/example/unihiker-iot-smart-home)

**HuskyLens**

- [Exemple I2C officiel de DFRobot](https://velxio.dev/example/dfr-huskylens-official-i2c)
- [Exemple UTILITIES officiel de DFRobot](https://velxio.dev/example/dfr-huskylens-official-utilities)
- [Lire l'objet détecté (I2C)](https://velxio.dev/example/dfr-huskylens-track)
- [Accueil par reconnaissance faciale](https://velxio.dev/example/dfr-huskylens-greeter)
- [Servo panoramique qui suit l'objet](https://velxio.dev/example/dfr-huskylens-servo)
- [Signal de direction pour suivi de ligne](https://velxio.dev/example/dfr-huskylens-line)
- [Piloter l'écran — algorithmes, apprentissage, texte personnalisé](https://velxio.dev/example/dfr-huskylens-screen)
- [Photos et captures d'écran sur la carte TF](https://velxio.dev/example/dfr-huskylens-photo)
- [Mode UART (TX0/RX0)](https://velxio.dev/example/dfr-huskylens-uart)

**Capteurs Gravity**

- [ECG — trace sur le traceur série](https://velxio.dev/example/dfr-ecg-plotter)
- [ECG — mesurer la fréquence cardiaque](https://velxio.dev/example/dfr-ecg-bpm)
- [ECG — une LED qui bat au rythme du cœur](https://velxio.dev/example/dfr-ecg-beat-led)
- [ECG — alarme tachycardie / bradycardie](https://velxio.dev/example/dfr-ecg-alarm)
- [C4001 — présence mmWave (I2C)](https://velxio.dev/example/dfr-c4001-presence)
- [C4001 — veilleuse de présence](https://velxio.dev/example/dfr-c4001-nightlight)
- [C4001 — zones de distance](https://velxio.dev/example/dfr-c4001-zones)
- [C4001 — approche ou départ](https://velxio.dev/example/dfr-c4001-direction)
- [MQ7 — lire le niveau de CO](https://velxio.dev/example/dfr-mq7-read)
- [MQ7 — affichage ppm calibré](https://velxio.dev/example/dfr-mq7-ppm)
- [MQ7 — indicateur de qualité d'air à trois LED](https://velxio.dev/example/dfr-mq7-levels)
- [MQ7 — alarme CO à 200 ppm](https://velxio.dev/example/dfr-mq7-alarm)
- [pH — lire la valeur du pH](https://velxio.dev/example/dfr-ph-read)
- [pH — garde de plage pour aquarium](https://velxio.dev/example/dfr-ph-guard)
- [pH — lecture lissée avec flèche de tendance](https://velxio.dev/example/dfr-ph-trend)
- [pH — contrôleur de dosage à deux pompes](https://velxio.dev/example/dfr-ph-dosing)
- [Humidité du sol — seuil d'arrosage](https://velxio.dev/example/dfr-soil-threshold)
- [Humidité du sol — pourcentage calibré + graphique à barres](https://velxio.dev/example/dfr-soil-percent)
- [Humidité du sol — irrigation automatique avec hystérésis](https://velxio.dev/example/dfr-soil-pump)
- [Humidité du sol — affichage millivolt ESP32](https://velxio.dev/example/dfr-soil-esp32)

Le brochage et les capacités du UNIHIKER sont dans la référence de la carte — [UNIHIKER M10](https://velxio.dev/docs/boards/reference/unihiker-m10/).
