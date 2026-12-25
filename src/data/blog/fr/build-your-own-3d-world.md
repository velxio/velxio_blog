---
author: Velxio
pubDatetime: 2026-12-07T21:05:00Z
title: "Créez votre propre monde 3D pour un circuit dans Velxio"
translationKey: build-your-own-3d-world
featured: false
draft: false
tags:
  - robot
  - simulation
  - tutoriel
  - capteurs
  - arduino
  - esp32
ogImage: "/blog/blog-shots/features/3d-world/card-wide.webp"
description: "Cet article explique comment donner un monde 3D à un circuit dans Velxio : comment le monde est relié à la simulation, comment en démarrer un depuis votre propre circuit en un clic, comment construire la scène avec l'éditeur et relier le robot à vos moteurs et capteurs, comment la scène est stockée dans world.html, et comment écrire un monde vous-même à la main ou avec une IA."
---

<video src="/blog/blog-shots/features/3d-world/editor.mp4" poster="/blog/blog-shots/features/3d-world/editor-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="L'éditeur de scène du monde : on appuie sur Éditer, un mur est ajouté depuis le menu Ajouter, glissé devant le robot et tourné à 90 degrés dans son panneau ; puis le panneau du robot montre son châssis, ses moteurs gauche et droit et son capteur de distance. Après Exécuter, le robot trouve le nouveau mur juste devant lui, recule et tourne pour l'éviter" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Un circuit dans Velxio peut avoir un **monde 3D** : une scène à côté de la simulation où les moteurs du firmware déplacent un robot, et où les capteurs du robot relisent la scène. L'[article précédent](/blog/posts/line-follower-and-maze-robots-3d-world/) présentait deux robots qui en sont équipés. Celui-ci explique comment créer le vôtre : pour un robot que vous avez conçu, une piste de votre fabrication, un labyrinthe, ou quelque chose qui n'est pas un robot du tout.

Dans la vidéo ci-dessus, un mur est ajouté à un parcours d'obstacles, placé et tourné à la souris, et le robot déjà présent l'évite à l'exécution suivante. Aucun code n'a changé : le firmware lit son capteur à ultrasons, et le capteur voit désormais un mur de plus.

## Table des matières

## Ce qu'est un monde

Un monde est un fichier de votre projet, `world.html`. Il se trouve à côté du sketch, il est enregistré et partagé avec le projet, et il n'est jamais compilé ni envoyé à la carte. Il s'exécute dans un cadre isolé à côté de l'éditeur, et lorsque vous appuyez sur **Exécuter**, la zone de l'éditeur bascule dessus.

Le monde et le circuit sont reliés par les composants du canevas :

- **Ce que le monde lit depuis le circuit :** la commande de chaque moteur à courant continu ou motoréducteur, de -1 à 1, lue à travers ce qui le pilote (un L293D, un transistor, le pilote intégré d'une carte) ; l'angle de chaque servo ; si chaque LED est allumée, et avec quelle intensité.
- **Ce que le monde écrit dans le circuit :** ce que mesurerait chaque capteur. Un capteur de ligne reçoit la réflectance du sol sous lui, un capteur à ultrasons (URM09, URM37 ou HC-SR04) la distance à l'obstacle le plus proche devant lui, un MPU6050 l'accélération et la vitesse de rotation du robot.

Le firmware lit ces capteurs exactement comme il lirait de vrais capteurs, avec `digitalRead()`, `pulseIn()` ou I2C, si bien que le code que vous testez dans le monde est celui que vous flashez sur le robot. Le monde s'exécute aussi sur l'horloge simulée de la carte : si votre ordinateur fait tourner la simulation plus lentement que le temps réel, le robot ralentit avec elle et reste cohérent avec `millis()`.

Il existe deux types de mondes :

- **Une scène du kit.** Robots, pistes, murs, boîtes et rampes déclarés sous forme de données, avec physique, capteurs, une vue 3D et une vue 2D, et un éditeur. L'essentiel de cet article porte sur ce type.
- **Une page libre.** N'importe quelle page HTML avec sa propre scène three.js : un drone dans une pièce, un robot marcheur, un modèle 3D d'un appareil dont l'écran est le vrai. La dernière partie de l'article en parle.

## Partir de votre propre circuit

Chaque projet doté d'une carte a un bouton **3D** dans l'en-tête du canevas, à côté du sélecteur de carte.

![L'introduction du monde 3D par-dessus l'éditeur : « Placez votre circuit dans un monde 3D », trois étapes, Créer, Exécuter et Personnalisez, une rangée de robots d'exemple pour démarrer, et les boutons Créer un monde pour ce circuit, Construire avec Velxio AI et Copier le prompt IA](/blog/blog-shots/features/3d-world/intro.webp)

1. Ouvrez votre projet et appuyez sur **3D**. Un projet sans monde affiche l'introduction.
2. Appuyez sur **Créer un monde pour ce circuit**. Velxio lit le canevas et écrit une scène de départ dans un nouveau `world.html` :
   - les moteurs deviennent un robot, à deux roues ou, avec trois moteurs ou plus, à quatre ;
   - si le robot a des capteurs de ligne, il démarre sur une boucle de ruban noir ;
   - s'il n'a qu'un capteur de distance, il reçoit des boîtes et un cylindre à éviter ;
   - les servos sans moteurs deviennent un bras robotisé sur une table ;
   - une carte DFRobot Maqueen reçoit son propre robot sur la carte de piste de DFRobot.
3. Appuyez sur **Exécuter**.

<video src="/blog/blog-shots/features/3d-world/maqueen-created.mp4" poster="/blog/blog-shots/features/3d-world/maqueen-created-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="Un monde créé en un clic depuis un circuit. En haut, un robot DFRobot Maqueen Lite suit la ligne de la carte de piste de DFRobot en 3D. En bas, le circuit d'origine : un BBC micro:bit V2 sur la carte Maqueen Lite, et le moniteur série de son programme MicroPython" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

La vidéo ci-dessus est l'exemple du suiveur de ligne pour le DFRobot Maqueen Lite, un projet qui n'avait pas de monde. Un clic sur **Créer un monde pour ce circuit** et un sur **Exécuter**, et le robot suit la piste. Le programme est inchangé.

Le point de départ détermine quel moteur est le gauche et quel est le droit à partir de leurs noms (`left`, `right`, `izq`, `der`, ou une étiquette L ou R) ou, à défaut, de leur ordre sur le canevas. Si le robot tourne dans le mauvais sens, corrigez-le dans l'éditeur, comme le montre la section suivante.

## Construire la scène avec l'éditeur

Appuyez sur **Éditer**, le crayon dans la barre d'outils du monde.

| Pour | Faites ceci |
|---|---|
| Ajouter un objet | **Ajouter**, puis choisissez-le dans le menu |
| Sélectionner un objet | Cliquez dessus : son panneau s'ouvre à droite |
| Le déplacer | Faites-le glisser sur le tapis |
| Le tourner | Faites glisser la poignée blanche, ou appuyez sur **Q** et **E** |
| Le décaler finement | Les flèches du clavier (avec **Maj** pour des pas plus grands) |
| Le dupliquer ou le supprimer | **Ctrl+D**, **Suppr**, ou les boutons de son panneau |
| Annuler et rétablir | **Ctrl+Z** et **Ctrl+Y** |

Le menu **Ajouter** contient :

| Groupe | Objets |
|---|---|
| Robots | Robot 2 roues motrices, Robot 4 roues motrices, Robot chenillé (Devastator), Maqueen Lite, Maqueen Plus, Bras robotisé |
| Pistes de ruban noir | Boucle, ovale, en huit, ligne droite |
| Obstacles | Boîte, mur, cylindre |
| Terrain | Rampe, pont, colline |
| Le tapis | Réglages du tapis : sa taille, sa couleur et sa grille |

Le panneau de chaque objet liste sa taille et sa position : X, Y et rotation, en centimètres et en degrés, pour que vous puissiez saisir une valeur exacte au lieu de faire glisser. Les modifications sont enregistrées dans `world.html` au fur et à mesure, sans recharger le monde, et la simulation continue de tourner pendant que vous éditez. Appuyez de nouveau sur **Éditer** pour quitter l'éditeur.

![L'éditeur de scène avec un mur sélectionné : le mur du menu Ajouter sur le tapis, et son panneau avec Longueur 60 cm, Largeur 2 cm, Hauteur 10 cm, X, Y, Rotation et Couleur, et les boutons Dupliquer et Supprimer](/blog/blog-shots/features/3d-world/wall-panel.webp)

### Relier le robot au circuit

Un robot ne bouge qu'avec les moteurs que vous lui donnez, et n'alimente que les capteurs que vous lui donnez. Sélectionnez le robot et choisissez, parmi les composants de votre canevas :

![Le panneau du robot dans l'éditeur : Châssis « 2 roues + roulette » ; Moteurs, Moteur gaucheL et Moteur droitR, avec une case Inverser pour chaque côté ; Capteurs, Ligne, Distance réglé sur le sonar, Servo du sonar et IMU](/blog/blog-shots/features/3d-world/robot-panel.webp)

| Champ | Quoi choisir |
|---|---|
| **Châssis** | 2 roues et une roulette, 4 roues, des chenilles comme le DFRobot Devastator, ou un Maqueen Lite ou Plus |
| **Moteurs : Gauche et Droite** | Un ou deux moteurs pour chaque côté. Un côté suit la commande moyenne de ses moteurs |
| **Inverser** | Cochez un côté dont le moteur est câblé ou monté dans l'autre sens |
| **Ligne** | Capteurs de ligne, de gauche à droite sur l'avant, jusqu'à cinq |
| **Distance** | Un capteur à ultrasons sur le pare-chocs avant |
| **Servo du sonar** | Un servo qui oriente le capteur de distance : 0 degré regarde à droite, 90 devant, 180 à gauche |
| **IMU** | Un MPU6050 sur le châssis |

Un bras robotisé prend à la place quatre servos : base, épaule, coude et pince. Un composant que le panneau nomme mais que votre canevas ne possède pas est marqué « absent du circuit », et la scène continue de fonctionner sans lui.

Les robots ont les tailles et les vitesses des kits dont ils sont inspirés :

| Châssis | Corps | Vitesse à pleine commande | Franchit |
|---|---|---|---|
| Robot 2 roues motrices | 15 x 10,5 cm | 0,55 m/s | 1 cm |
| Robot 4 roues motrices | 20 x 11,5 cm | 0,61 m/s | 1,5 cm |
| Robot chenillé (Devastator) | 22,5 x 22 cm | 0,36 m/s | 3 cm |
| Maqueen Lite | 8,5 x 8,1 cm | 0,36 m/s | 0,6 cm |
| Maqueen Plus | 10,6 x 9,9 cm | 0,37 m/s | 0,7 cm |

Les robots s'arrêtent contre les boîtes, les murs, les cylindres, le bord du tapis et les uns contre les autres, et franchissent tout ce qui n'est pas plus haut que leur hauteur de franchissement. Sur une rampe, ils montent la pente et s'inclinent avec elle.

### Regarder depuis n'importe où

- **3D** et **2D** : la vue 2D dessine la scène vue de dessus et fonctionne sans carte graphique.
- **Caméra** : orbite (faites glisser pour tourner), suivre le robot, ou vue de dessus ; **Cadrer le tapis** encadre toute la scène.
- **Réinitialiser** remet les robots là où ils ont commencé.
- Le bouton plein écran dans la barre du monde donne tout l'écran au monde. Appuyez sur Échap pour revenir.

## La scène dans world.html

Derrière l'éditeur, la scène est un bloc de JSON dans `world.html`. Ouvrez l'onglet **HTML** du monde pour le lire ou le modifier à la main ; le monde se recharge un instant après que vous avez cessé de taper.

```html
<!doctype html>
<html><body>
<script type="application/json" id="velxio-scene">
{ "version": 1, "view": "3d", "floor": { "w": 2.4, "h": 1.6, "grid": true },
  "objects": [
    { "id": "track1", "type": "track", "shape": "loop", "x": 0, "y": 0, "w": 2.1, "h": 0.9, "tape": 0.022 },
    { "id": "robot1", "type": "robot", "preset": "diff2", "x": -0.3, "y": -0.439, "rot": 0,
      "bind": { "left": ["motorL"], "right": ["motorR"], "line": ["lineL", "lineC", "lineR"] } },
    { "id": "box1", "type": "box", "x": 0.7, "y": 0.05, "w": 0.15, "d": 0.15, "h": 0.15, "color": "#c0392b" }
  ] }
</script>
<script>velxio.kit.start();</script>
</body></html>
```

- Les unités sont le mètre et le degré. Le tapis est centré sur l'origine : x vers la droite, y en s'éloignant de vous, rotation dans le sens antihoraire.
- Chaque objet a un `id` unique, une position `x` et `y`, et éventuellement `rot`, `color` et `label`.
- Le `bind` d'un robot nomme les pièces de votre canevas par leurs ids : `left` et `right` prennent des listes de moteurs, `line` prend les capteurs de ligne de gauche à droite, et `sonar`, `sonarServo` et `imu` prennent une pièce chacun.
- Les autres types sont `track` (`loop`, `oval`, `figure8` ou `line`), `box`, `wall`, `cylinder`, `ramp` (`wedge`, `bridge` ou `hill`) et `arm`.

Une scène contient jusqu'à 200 objets. Un id dans `bind` que le circuit ne possède pas est ignoré, donc supprimer une pièce ne casse jamais le monde. Le labyrinthe de l'article précédent est construit ainsi : 16 murs, un carré de ruban adhésif pour l'arrivée et un robot à deux roues.

## Écrire un monde libre

Quand le kit ne peut pas dessiner ce dont vous avez besoin, `world.html` peut être n'importe quelle page web. Velxio place un petit objet, `window.velxio`, devant vos scripts ; c'est le seul lien de la page avec le circuit.

<video src="/blog/blog-shots/features/3d-world/free-worlds.mp4" poster="/blog/blog-shots/features/3d-world/free-worlds-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Quatre mondes libres de la galerie, accélérés : un robot bipède à quatorze servomoteurs qui marche, un quadricoptère qui vole dans une pièce, un robot de bureau avec un visage OLED et des oreilles à servomoteurs, et un lecteur de musique dont le modèle 3D montre le véritable écran ILI9341" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Ces quatre sont des mondes libres de la galerie : un [bipède à quatorze servomoteurs](https://velxio.dev/example/esp32-biped-humanoid-3d?utm_source=blog&utm_campaign=3d-world) dont la marche est calculée à partir de ses angles articulaires, un [quadricoptère](https://velxio.dev/example/esp32-quadcopter-room-3d?utm_source=blog&utm_campaign=3d-world) dont le contrôleur de vol lit un MPU-6050 et trois capteurs de distance, un [robot de bureau](https://velxio.dev/example/esp32-desk-robot-3d?utm_source=blog&utm_campaign=3d-world) qui perçoit sa pièce grâce à un capteur de mouvement, un capteur de lumière et un DHT22, et un [lecteur de musique](https://velxio.dev/example/esp32-music-player-3d?utm_source=blog&utm_campaign=3d-world) dont le modèle 3D montre l'écran ILI9341 que le firmware dessine.

Un monde libre communique avec le circuit comme ceci :

```js
const info = await velxio.ready();   // the boards, the parts and what each one reads or writes

velxio.onFrame((f) => {              // about 125 times per simulated second
  // f.t, f.dt  simulated time and the step since the last frame
  // f.running  true while the firmware runs
  // f.parts    { motorL: { drive, rpm }, servo1: { angle }, led1: { on, brightness } }
});

velxio.set('urm09', { distance: 42 });   // write a sensor
velxio.press('btnA');                    // press a pushbutton on the canvas
velxio.on('reset', () => { /* the firmware restarted: put the world back */ });
```

Trois règles font qu'un monde se comporte bien :

1. **Déplacez les choses sur le temps simulé.** Additionnez `f.dt` et faites avancer la physique avec un pas fixe ; dessinez avec `requestAnimationFrame`, mais ne déplacez jamais rien selon l'horloge murale.
2. **Ne déplacez les choses que tant que `f.running` est vrai**, et remettez tout à son état initial sur `reset`.
3. **N'écrivez un capteur que lorsque sa valeur change,** et mesurez-la depuis la scène : échantillonnez le sol sous un capteur de ligne, lancez un rayon pour un capteur de distance.

La page s'exécute dans un bac à sable sans accès à l'API de Velxio, à votre compte ni à vos cookies. Les scripts se chargent depuis jsDelivr, cdnjs, unpkg et esm.sh, d'où provient three.js.

## Laissez une IA l'écrire

Vous n'êtes pas obligé d'écrire `world.html` vous-même. La barre du monde propose deux façons de le faire écrire :

- **Velxio AI** ouvre l'assistant avec une requête déjà rédigée à partir de votre circuit. En mode Auto, sur le plan Maker et au-dessus, il écrit ou modifie le monde et lit la scène en cours d'exécution pour vérifier le résultat. Sur le plan gratuit, il propose le démarrage en un clic de la section précédente.
- **Copier le prompt IA** copie un brief complet pour ChatGPT, Claude, Gemini ou toute autre messagerie : vos cartes, pièces, câblage et firmware, ce qu'un monde peut lire et écrire, l'API `velxio` et les règles ci-dessus. Collez-le, décrivez ce que vous voulez à la fin dans n'importe quelle langue (« un bras robotique qui prend le cube rouge et le dépose dans la boîte »), puis collez la réponse dans l'onglet **HTML** et appuyez sur **Exécuter**.

## Ce qu'il faut garder en tête

- **Les cartes qui pilotent un monde** sont celles que Velxio émule dans votre navigateur : les cartes Arduino AVR, la Raspberry Pi Pico, la famille ESP32 et les cartes STM32. Sur un Raspberry Pi sous Linux ou un ESP32 sur l'émulateur côté serveur, rien ne bouge dans le monde.
- **La 3D nécessite WebGL.** Sans cela, le monde bascule sur la vue 2D.
- **La physique est volontairement simple :** les roues ne patinent pas, les capteurs n'ont pas de bruit, les collisions poussent un robot sans rebond, et le bras bouge ses articulations mais ne peut pas porter d'objets.
- **Le son, le toucher, les boutons rotatifs et les interrupteurs** ne font pas encore partie d'un monde.

Le filtre **Monde 3D** de la galerie liste tous les exemples qui en embarquent un. Ouvrez l'un d'eux et appuyez sur **3D** pour voir sa scène, puis sur **Modifier**, ou ouvrez l'onglet **HTML** et lisez comment il est fait. La [documentation des mondes](https://velxio.dev/docs/worlds/overview/) contient le format complet de la scène et l'API.
