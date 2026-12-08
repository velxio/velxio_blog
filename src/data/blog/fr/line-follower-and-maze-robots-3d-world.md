---
author: Velxio
pubDatetime: 2026-12-07T21:00:00Z
title: "Un suiveur de ligne et un résolveur de labyrinthe, avec leur vrai firmware dans un Monde 3D"
translationKey: line-follower-and-maze-robots-3d-world
featured: true
draft: false
tags:
  - robot
  - esp32-s3
  - dfrobot
  - capteurs
  - simulation
  - arduino
ogImage: "/blog/blog-shots/projects/robots-3d-world/card-wide.webp"
description: "Cet article présente deux robots sur une DFRobot Romeo ESP32-S3 qui fonctionnent dans le Monde 3D de Velxio : un suiveur de ligne à quatre roues qui s'arrête devant les obstacles, et un robot à deux roues qui trouve le centre d'un labyrinthe par la règle de la main gauche. Comment le circuit et la scène 3D sont reliés, comment chaque robot perçoit et décide, le code derrière tout cela, et comment exécuter les deux dans le navigateur."
---

<video src="/blog/blog-shots/projects/robots-3d-world/line-stack.mp4" poster="/blog/blog-shots/projects/robots-3d-world/line-stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="Une même simulation vue deux fois. En haut, le Monde 3D : un robot à quatre roues suit une boucle tracée au ruban noir, une boîte orange apparaît sur la ligne droite au loin et le robot s'arrête devant elle, puis repart quand la boîte disparaît. En bas, le même instant sur le circuit : la carte Romeo ESP32-S3 avec ses quatre motoréducteurs, dont les relevés de tr/min tombent à zéro pendant que le robot attend, et le moniteur série, où le firmware affiche ses capteurs de ligne et une distance qui descend à 9 cm" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

La vidéo ci-dessus est une seule simulation, vue sous deux angles. En bas se trouve un circuit dans l'éditeur de Velxio : une carte DFRobot Romeo ESP32-S3, quatre motoréducteurs, trois capteurs de ligne et un capteur à ultrasons, avec le moniteur série à côté. En haut se trouve le **Monde 3D** de ce circuit : le robot qu'il produirait, sur un tapis avec une boucle tracée au ruban. Appuyez sur **Run** et le firmware de l'ESP32-S3 émulé pilote les moteurs sur le canevas, les moteurs entraînent les roues dans le Monde, et le Monde indique aux capteurs du canevas ce qu'ils voient. Quand une boîte apparaît devant le robot, le capteur à ultrasons la détecte, le firmware arrête les moteurs, et le moniteur série affiche la distance qui descend à 9 cm.

Le firmware est un simple sketch Arduino pour la vraie carte. Rien en lui ne sait que le robot est simulé. Cet article examine deux robots qui fonctionnent ainsi, tous deux dans la galerie d'exemples de Velxio :

| Robot | Ce qu'il fait | Composants | L'ouvrir |
|---|---|---|---|
| Suiveur de ligne Romeo ESP32-S3 | Suit une boucle tracée au ruban et s'arrête devant les obstacles | 4 motoréducteurs, 3 capteurs de ligne Gravity, un capteur à ultrasons URM09 | [velxio.dev/example/dfrobot-romeo-esp32s3-line-robot-3d](https://velxio.dev/example/dfrobot-romeo-esp32s3-line-robot-3d?utm_source=blog&utm_campaign=robots-3d-world) |
| Résolveur de labyrinthe Romeo ESP32-S3 | Trouve le centre d'un labyrinthe 5 x 5 par la règle de la main gauche | 2 moteurs CC, un URM09 sur un servo, un capteur de ligne, une LED | [velxio.dev/example/dfrobot-romeo-esp32s3-maze-3d](https://velxio.dev/example/dfrobot-romeo-esp32s3-maze-3d?utm_source=blog&utm_campaign=robots-3d-world) |

## Table des matières

## Comment les exécuter

1. Ouvrez l'un des deux exemples du tableau. Le sketch, le circuit et le Monde se chargent ensemble.
2. Appuyez sur **Run**. Velxio compile le sketch pour l'ESP32-S3 et le démarre. La première compilation d'un sketch peut prendre jusqu'à une minute ; ensuite, elle provient du cache de compilation.
3. La zone de l'éditeur bascule sur le Monde, avec le circuit toujours à côté. Regardez les moteurs tourner sur le canevas pendant que le robot se déplace.
4. Ouvrez le moniteur **Serial** pour lire ce que le firmware affiche : les capteurs de ligne et la distance pour le suiveur de ligne, une ligne par cellule pour le résolveur de labyrinthe.
5. Utilisez les commandes propres au Monde : **Camera** pour orbiter, suivre le robot ou regarder depuis le dessus, le bouton plein écran pour donner toute la fenêtre au Monde, et, sur le suiveur de ligne, **Obstacle** pour déposer une boîte sur la piste.

Vous pouvez exécuter les deux sans matériel, et sans vous connecter.

## Comment le circuit et le Monde sont reliés

Le circuit et le Monde sont les deux moitiés d'une même simulation, reliées par les composants du canevas.

![La boucle entre le firmware et le Monde : l'ESP32-S3 émulé exécute le firmware et règle ses broches ; Velxio lit la commande de chaque moteur et l'angle de chaque servo et les envoie au Monde ; le Monde déplace le robot et mesure la scène, le sol sous chaque capteur de ligne et le mur le plus proche devant le capteur de distance ; Velxio écrit ces relevés dans les composants capteurs, et le firmware les lit avec digitalRead et pulseIn](/blog/blog-shots/projects/robots-3d-world/world-loop.svg)

1. **Le firmware règle les broches.** Sur la Romeo ESP32-S3, chaque moteur dispose d'un pilote DRV8876 sur la carte : une broche règle la direction, une broche PWM règle la vitesse.
2. **Velxio lit les moteurs.** Il calcule la commande de chaque moteur, de -1 à 1, à travers tout ce qui se trouve entre la broche et le moteur : un pilote intégré ici, un L293D ou un transistor dans d'autres circuits. Il en va de même pour l'angle d'un servo.
3. **Le Monde déplace le robot.** Les roues de chaque côté suivent la commande des moteurs de ce côté, avec un peu d'inertie et une petite zone morte, et le robot s'arrête contre les murs et les boîtes.
4. **Le Monde mesure la scène.** Il échantillonne le sol sous chaque capteur de ligne et lance des rayons depuis le capteur à ultrasons vers l'obstacle le plus proche.
5. **Velxio écrit les relevés dans les composants capteurs,** et le firmware les lit à son prochain `digitalRead()` ou `pulseIn()`, comme il lirait le vrai capteur.

Cela se produit environ 125 fois par seconde simulée. Le Monde fonctionne sur l'horloge simulée de la carte, pas sur l'horloge de votre mur : si votre ordinateur exécute la simulation à moitié vitesse, le robot se déplace aussi à moitié vitesse, et son mouvement reste cohérent avec le `millis()` du firmware.

## Le suiveur de ligne

Le premier robot est une voiture à quatre roues dans le style d'un kit DFRobot 4WD. Le Romeo ESP32-S3 embarque quatre pilotes de moteur sur la carte, donc le câblage est court :

| Pièce | Romeo ESP32-S3 |
|---|---|
| Moteurs à engrenages avant gauche, avant droit, arrière gauche, arrière droit (50:1) | M1, M2, M3, M4 |
| Capteurs de ligne Gravity SEN0017, gauche, centre et droite | GPIO 4, 5, 6 |
| Capteur à ultrasons Gravity URM09 (SEN0388), mode Trig | GPIO 16 |

Le Monde est un tapis de 2,4 x 1,6 m avec une boucle de ruban noir de 22 mm de 2,1 x 0,9 m. Les trois capteurs de ligne sont espacés de 18 mm sur le pare-chocs avant, donc sur une ligne droite celui du centre est au-dessus du ruban et les deux extérieurs au-dessus du blanc.

<video src="/blog/blog-shots/projects/robots-3d-world/line-follow.mp4" poster="/blog/blog-shots/projects/robots-3d-world/line-follow-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="La caméra de suivi du Monde derrière le robot à quatre roues : il roule le long du ruban noir, prend un virage, et le cône bleu clair de son capteur à ultrasons balaie devant lui" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

### Comment il décide

Chaque capteur lit LOW au-dessus du ruban noir et HIGH au-dessus du tapis blanc. L'esquisse transforme les trois lectures en l'un de cinq mouvements :

| Gauche | Centre | Droite | Ce que fait le robot |
|---|---|---|---|
| peu importe | peu importe | peu importe | Si l'URM09 lit moins de 15 cm : s'arrêter et attendre |
| noir | peu importe | blanc | Tourner à gauche : roues gauches à 40, roues droites à 170 |
| blanc | peu importe | noir | Tourner à droite : roues gauches à 170, roues droites à 40 |
| autre | noir | autre | Tout droit à 150 des deux côtés |
| pas de ruban sous le centre ou un côté | | | Perdu : tourner vers le côté du dernier virage |

Les vitesses sont des valeurs PWM sur 255. Voici la boucle qui fait le travail, telle qu'elle figure dans l'exemple :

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

`drive(left, right)` règle ensemble les deux moteurs de chaque côté : la broche de direction à partir du signe, le rapport cyclique PWM à partir de la valeur absolue. Le robot tourne comme un char, en faisant tourner un côté plus vite que l'autre.

### S'arrêter devant un obstacle

L'URM09 en mode Trig utilise une seule broche dans les deux sens : l'esquisse envoie une impulsion de 10 µs, transforme la broche en entrée, et chronomètre l'écho. La distance en centimètres est le temps d'écho en microsecondes divisé par 58.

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

Dans le Monde, le faisceau du capteur est un éventail de cinq rayons espacés de 6 degrés, et la lecture correspond à l'objet le plus proche qu'ils touchent. Appuyez sur **Obstacle** et une boîte tombe sur la ligne droite opposée. Le firmware décide à 15 cm, mais le robot s'immobilise à 8 ou 11 cm de la boîte : il mesure toutes les 50 ms, et les moteurs continuent sur leur élan un instant après que la commande est tombée à zéro, comme sur un vrai robot. Dans la vidéo en haut de cet article, le moniteur série montre la lecture se stabiliser entre 9 et 10 cm. Appuyez à nouveau sur **Obstacle** et le robot repart.

Un tour de boucle prend environ 16 secondes de temps simulé, et le robot ne s'écarte jamais de plus de 8 mm du milieu du ruban.

## Le résolveur de labyrinthe

Le second robot est une voiture à deux roues avec un capteur à ultrasons sur un servo. Sa mission est de trouver le centre d'un labyrinthe qu'il n'a jamais vu.

<video src="/blog/blog-shots/projects/robots-3d-world/maze-stack.mp4" poster="/blog/blog-shots/projects/robots-3d-world/maze-stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="Le résolveur de labyrinthe à trois fois la vitesse réelle. En haut, le labyrinthe vu de dessus : le robot bleu s'arrête dans chaque cellule, son faisceau sonar tourne à gauche, devant et à droite, et il progresse depuis le coin jusqu'au tapis vert au centre. En bas, le circuit : la Romeo ESP32-S3, les deux moteurs, le servo qui oriente l'URM09, et la LED qui s'allume lorsque le robot atteint l'objectif, avec le moniteur série affichant une ligne par cellule" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

La vidéo tourne à trois fois la vitesse réelle. Le labyrinthe comporte 5 x 5 cellules de 30 cm, avec des murs de 10 cm de haut. Le robot démarre dans le coin sud-ouest, orienté vers le nord. L'objectif est la cellule centrale, marquée par un tapis de ruban vert foncé au sol.

| Élément | Romeo ESP32-S3 |
|---|---|
| Moteurs CC gauche et droit | M1 et M2, mode PH/EN (cavalier PMODE installé) |
| Capteur à ultrasons Gravity URM09, mode Trig | GPIO 16 |
| Servo qui oriente l'URM09 | GPIO 38, alimenté depuis le connecteur 5 V |
| Suiveur de ligne Gravity, sous le nez | GPIO 4, LOW sur le ruban |
| LED verte avec une résistance de 220 ohms | GPIO 5, allumée à l'objectif |

### La règle de la main gauche

Le robot garde un mur sur sa gauche. Dans chaque cellule, il s'arrête et regarde : d'abord à gauche, puis devant, puis à droite, seulement aussi loin qu'il en a besoin. Il prend la première voie ouverte, dans cet ordre, et ne fait demi-tour que lorsque les trois sont fermées.

![Le labyrinthe de l'exemple vu de dessus avec le trajet du robot : depuis le départ dans le coin sud-ouest, il suit le mur sur sa gauche à travers 22 cellules, faisant demi-tour à deux impasses, jusqu'au tapis d'arrivée dans la cellule centrale](/blog/blog-shots/projects/robots-3d-world/maze-path.svg)

La règle fonctionne parce que ce labyrinthe n'a qu'un seul chemin entre deux cellules quelconques. Tous ses murs forment alors une seule pièce connexe avec le mur extérieur, et un robot qui garde la main sur cette pièce visite chaque cellule à son tour, y compris celle du centre. Ici, il y arrive après 22 cellules et deux impasses, en environ 51 secondes de temps simulé. Deux choses la mettent en échec, et les deux valent la peine d'être essayées : retirez un mur pour que le labyrinthe comporte une boucle, et le robot peut tourner indéfiniment ; retirez le tapis de ruban, et il ne sait jamais qu'il est arrivé.

Le firmware affiche une ligne par cellule, avec ce qu'il a mesuré et ce qu'il a choisi :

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

Un mur est considéré comme fermé lorsqu'il est mesuré à moins de 22 cm. Depuis le centre d'une cellule, un mur à côté du robot mesure environ 13 cm et un mur devant environ 5 cm.

### Voir avec un seul capteur

<video src="/blog/blog-shots/projects/robots-3d-world/maze-follow.mp4" poster="/blog/blog-shots/projects/robots-3d-world/maze-follow-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="La caméra de suivi du Monde derrière le robot du labyrinthe : il s'arrête dans une cellule, le faisceau bleu clair de son capteur à ultrasons pivote vers le mur de gauche, puis devant, et le robot tourne et avance dans la cellule suivante" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Un capteur sur un servo doit être lu avec précaution, car une mesure prise pendant que le servo tourne encore mesure le mauvais mur. L'esquisse n'accepte une mesure que lorsque trois conditions sont réunies :

- le servo a eu le temps d'arriver (l'esquisse prévoit 600 degrés par seconde) plus 0,12 s supplémentaires pour se stabiliser ;
- l'impulsion qui l'a produite a été envoyée après cela ;
- elle concorde avec la mesure précédente à 0,3 cm près.

L'écho est chronométré par une interruption plutôt que par `pulseIn()`, de sorte que la boucle ne l'attend jamais :

```cpp
void IRAM_ATTR onEcho() {
  if (digitalRead(SONAR)) echoRise = micros();
  else if (echoRise) { echoUs = micros() - echoRise; echoDone = true; }
}
```

Le servo n'a pas besoin de bibliothèque non plus : l'esquisse le pilote depuis le périphérique LEDC de l'ESP32-S3 à 50 Hz, avec une impulsion de 544 à 2400 µs pour 0 à 180 degrés.

### Se déplacer sans encodeurs

Le robot n'a ni encodeurs de roue ni gyroscope. Il avance d'une cellule, ou tourne d'un quart de tour, grâce à la commande qu'il donne aux moteurs : il sait que la commande maximale correspond à 0,553 m/s (roues de 66 mm à 160 tr/min), il additionne donc commande fois vitesse fois temps jusqu'à avoir parcouru 30 cm ou tourné de 90 degrés, en augmentant et diminuant progressivement la commande pour ne pas dépasser.

Une navigation à l'estime comme celle-ci dérive, aussi le robot se corrige-t-il sur les murs qu'il mesure pendant qu'il est à l'arrêt :

- un mur devant indique où il s'est arrêté le long de la cellule : avant de tourner, il avance ou recule doucement jusqu'au centre ;
- un mur à côté indique sa distance par rapport au centre du couloir ;
- le mur de gauche mesuré avant et après un déplacement en ligne droite indique de combien son cap a tourné en chemin.

Chaque correction est intégrée au déplacement suivant.

## D'autres robots dans la galerie

Le même Monde pilote d'autres robots. Ouvrez la galerie et filtrez par **3D World** pour les voir tous ; voici ceux qui suivent des lignes ou évitent des obstacles :

| Exemple | Carte | Ce qu'il montre |
|---|---|---|
| [Suiveur de ligne 2WD Arduino Uno](https://velxio.dev/example/uno-l293d-line-follower-3d?utm_source=blog&utm_campaign=robots-3d-world) | Arduino Uno | Un pilote L293D, deux moteurs CC et trois suiveurs de ligne |
| [Deux suiveurs de ligne ESP32 en course](https://velxio.dev/example/esp32-line-race-3d?utm_source=blog&utm_campaign=robots-3d-world) | 2 x ESP32 | Deux cartes avec leur propre firmware sur une même piste, tours chronométrés sur l'horloge de chaque carte |
| [Éviteur d'obstacles ESP32](https://velxio.dev/example/esp32-obstacle-avoider-3d?utm_source=blog&utm_campaign=robots-3d-world) | ESP32 | Un HC-SR04 qui fait reculer et tourner le robot à moins de 25 cm |
| [Char Devastator](https://velxio.dev/example/dfrobot-devastator-tank-avoidance?utm_source=blog&utm_campaign=robots-3d-world) | DFRobot Romeo BLE | L'exemple d'évitement de DFRobot, un URM37 sur un servo, une arène avec des rampes |
| [Suiveur de ligne Maqueen Lite](https://velxio.dev/example/microbit-v2-maqueen-lite-line-3d?utm_source=blog&utm_campaign=robots-3d-world) | BBC micro:bit V2 sur une Maqueen Lite | MicroPython sur la Track Map de DFRobot, rien à câbler |
| [Suiveur de ligne Maqueen Plus V2](https://velxio.dev/example/microbit-v2-maqueen-plus-v2-line-3d?utm_source=blog&utm_campaign=robots-3d-world) | BBC micro:bit V2 sur une Maqueen Plus V2 | Cinq capteurs de ligne sur la même carte |

## Ce que la simulation laisse de côté

Les robots du Monde sont idéaux, et un robot réel ne l'est pas :

- **Aucun patinage de roue et aucun bruit de capteur.** Les deux moteurs d'un robot sont identiques, et chacun tourne proportionnellement à son PWM. Un moteur réel a besoin de plus de commande pour démarrer, et les deux côtés diffèrent.
- **Le faisceau ultrasonore est un éventail de cinq rayons** à 12 degrés de part et d'autre, et non un vrai cône avec des échos sur les surfaces inclinées.
- **Le sol est plat**, hormis les rampes que vous placez.

Le firmware ne change pas entre le simulateur et le robot sur votre bureau, mais ses valeurs numériques peuvent changer. Pour le résolveur de labyrinthe, mesurez d'abord `MAX_SPEED` sur votre robot, puis ajustez `MIN_DRIVE`, `STALL` et `CREEP` : l'esquisse les liste sous « What you may tune ». Pour le suiveur de ligne, commencez par `CRUISE` et les deux vitesses de rotation.

Les exécutions peuvent aussi varier légèrement d'une fois à l'autre, car le Monde reçoit le temps simulé par pas dont la taille dépend de la vitesse de votre navigateur. Lorsqu'une mesure tombe près d'un seuil, comme un mur à la limite des 22 cm utilisés par le résolveur de labyrinthe, elle peut basculer d'un côté lors d'une exécution et de l'autre lors de la suivante, et le robot emprunte un chemin différent. La règle de la main gauche le ramène tout de même au centre, comme elle ramènerait un robot réel dont le capteur aurait lu un mur un peu différemment.

## À essayer ensuite

- Sur le suiveur de ligne, modifiez `CRUISE` et les vitesses de rotation et observez le robot couper ou dépasser les virages. Modifiez `STOP_CM`, appuyez sur **Obstacle**, et voyez où il s'arrête.
- Sur le résolveur de labyrinthe, modifiez `WALL_CM` ou `CRUISE` et lisez le journal série : il montre chaque mur mesuré par le robot et chaque choix qu'il a fait.
- Les deux Mondes sont modifiables : vous pouvez déplacer la boîte, supprimer un mur du labyrinthe ou ajouter vos propres obstacles. Le prochain article explique comment [construire votre propre Monde 3D](/blog/posts/build-your-own-3d-world/), pour ces robots ou pour un circuit de votre conception.
