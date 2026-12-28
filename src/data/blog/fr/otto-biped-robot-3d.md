---
author: Velxio
pubDatetime: 2026-12-28T12:00:00Z
title: "Ce robot marche avec quatre servos et sans genoux : les maths derrière Otto, en 3D"
translationKey: otto-biped-robot-3d
featured: true
draft: false
tags:
  - robot
  - esp32
  - servo
  - capteurs
  - simulation
  - arduino
ogImage: "/blog/blog-shots/projects/otto-biped-3d/hero.webp"
description: "Otto est un petit robot imprimé qui marche avec quatre servos et des jambes qui ne plient pas. Nous expliquons les ondes sinusoïdales derrière sa marche, comment il évite les obstacles et comment exécuter son croquis ESP32 en 3D avant d'en construire un."
---

<video src="/blog/blog-shots/projects/otto-biped-3d/stack.mp4" poster="/blog/blog-shots/projects/otto-biped-3d/stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="Une même simulation vue deux fois. En haut, le Monde 3D : un petit bipède blanc aux pieds bleus marche sur un sol carrelé, en basculant d'un pied sur l'autre. En bas, le même instant sur le circuit : un ESP32, quatre servos dont les palonniers oscillent, le pack de batteries avec son convertisseur 5 V et un HC-SR04" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

J'ai toujours aimé la robotique. Ce que je n'ai jamais réussi à trouver, c'était un programme qui tourne dans le navigateur et permette de modéliser un robot en 3D en même temps que son circuit, avec un ESP32 ou un Arduino à l'intérieur. Je m'appelle David et je fais Velxio, une application web qui simule l'électronique. Elle savait déjà faire tourner ces cartes, alors un jour la question est devenue : pourquoi le robot n'y est pas aussi ? C'est ainsi que ses Mondes 3D sont nés, et Otto est l'un des premiers robots que je vous montrerais.

Otto est petit, imprimé en 3D et doté d'une grosse tête carrée. Ce qui est chouette avec lui, c'est le peu de moyens dont il dispose : quatre servos de modélisme et deux jambes qui ne plient nulle part. On s'attendrait à ce qu'un robot comme ça se dandine sur place. Il traverse la pièce, s'arrête devant une boîte, recule et tourne.

Avant de le mettre dans notre galerie, nous l'avons laissé vagabonder pendant vingt minutes dans une pièce simulée pour voir s'il trébucherait. Il a parcouru environ 50 mètres sans jamais tomber. La marche qui se cache derrière tout ça, ce sont quatre ondes sinusoïdales, une par servo, et cet article explique comment elles s'articulent.

Dans Velxio, vous câblez un circuit, écrivez le croquis et l'exécutez dans le navigateur. Dans la vidéo, la moitié inférieure est le circuit d'Otto, avec un ESP32, les quatre servos et un capteur de distance HC-SR04. La moitié supérieure est son **Monde 3D**, où le robot se déplace selon les angles que le croquis écrit dans ces servos.

Un circuit finit généralement dans quelque chose : un robot, une machine, une maquette pour l'école. Avec les Mondes 3D, vous pouvez construire cette partie aussi, avec un robot de votre conception, un modèle ouvert comme Otto, ou un modèle qu'on achète en magasin. Et comme un agent IA peut désormais faire une bonne partie du travail 3D, vous n'avez pas besoin d'être un artiste 3D pour y arriver. On en reparle à la fin. Si vous imprimez un Otto et le câblez de la même façon, vous pouvez flasher le même croquis.

Vous pouvez [ouvrir le projet Otto](https://velxio.dev/example/esp32-otto-biped-3d?utm_source=blog&utm_campaign=otto-3d) et suivre pas à pas. Il fonctionne sans compte.

## Table des matières

## Regardez-le marcher

1. Ouvrez le projet et appuyez sur **Run**, le triangle vert de la barre d'outils en haut. La première compilation pour l'ESP32 peut prendre une minute ou plus, alors laissez-lui un moment.
2. Le Monde s'ouvre à côté du circuit. Otto reste immobile une seconde et demie, puis démarre.
3. Dans le panneau en haut à droite du Monde, appuyez sur **Balance**. Il dessine le centre de masse d'Otto et la surface sur laquelle il se tient, ce qui rend la section suivante bien plus facile à suivre.
4. Faites glisser **Take apart** pendant qu'il marche. Le robot s'ouvre et vous voyez où se trouve chaque servo.

Voici les connexions :

| Composant | Broche ESP32 | Ce qu'il fait |
|---|---|---|
| Servo de la jambe gauche | 23 | Fait tourner la jambe gauche autour d'un axe vertical |
| Servo de la jambe droite | 22 | Fait tourner la jambe droite |
| Servo du pied gauche | 21 | Fait basculer le pied gauche d'un côté à l'autre |
| Servo du pied droit | 19 | Fait basculer le pied droit |
| HC-SR04 | TRIG 18, ECHO 17 | Les yeux : la distance devant |

Les servos sont alimentés par deux cellules lithium-ion via un convertisseur 5 V, et la carte reçoit le même 5 V par VIN, tous les grounds étant reliés. N'essayez pas d'alimenter quatre servos depuis la broche 5 V de la carte. Quand ils démarrent ensemble, ils demandent plus de courant qu'elle ne devrait en fournir.

## Marcher sans genoux

L'astuce, c'est de pencher. Si vous vous tenez debout, les jambes droites, et que vous basculez d'un côté à l'autre, vous sentirez un pied s'alléger à chaque fois. Otto fait la même chose en trois mouvements :

1. Les deux pieds basculent du même côté. Le poids passe sur le bord d'un pied et l'autre se décolle du sol.
2. Les deux jambes tournent, si bien que le corps pivote autour du pied posé au sol et emmène le pied allégé vers l'avant.
3. Les pieds basculent de l'autre côté, les jambes reviennent, et c'est au tour de l'autre pied.

En pratique, le basculement et la rotation se chevauchent, si bien qu'une onde lisse fonctionne mieux que des pas séparés. Pour chaque servo, le croquis calcule ceci :

```text
angle = 90 + offset + swing * sin(phase + lag)
```

Les jambes oscillent de 30 degrés de chaque côté et les pieds de 20. Les pieds reçoivent aussi un décalage fixe de 4 degrés qui maintient leur bord extérieur légèrement plus bas. Une onde complète dure une seconde, contient un pas de chaque pied et fait avancer Otto d'environ 4 cm.

## Marcher à reculons, c'est un changement de signe

Notre nombre préféré dans le croquis, c'est `lag`. Les pieds suivent la même sinusoïde que les jambes, mais un quart de tour en retard. Si vous les placez un quart de tour en avance et ne touchez à rien d'autre, Otto marche à reculons :

```cpp
const Move MOVE[MOVES] = {
  { { 30, 30, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0, -HALF_PI, -HALF_PI } },   // FORWARD
  { { 30, 30, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0,  HALF_PI,  HALF_PI } },   // BACK
  { { 30, 10, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0, -HALF_PI, -HALF_PI } },   // LEFT
};
```

Chaque ligne contient les amplitudes, les décalages et les retards, toujours dans l'ordre jambe gauche, jambe droite, pied gauche, pied droit. Le virage à gauche, c'est la marche avant avec une jambe droite plus paresseuse, qui oscille de 10 degrés au lieu de 30.

La même fonction joue les trois mouvements. Toutes les 30 ms, elle demande à chaque onde où elle en est et envoie cet angle au servo :

```cpp
for (unsigned long at = 0; at < length; at += SAMPLE_MS) {
  waitUntil(start, at);
  float phase = TWO_PI * (float)at / PERIOD_MS;
  for (int i = 0; i < SERVOS; i++) {
    setServo(i, m.offset[i] + m.swing[i] * sinf(phase + m.lag[i]));
  }
}
```

Nous avons repris les valeurs de la marche et du virage dans la documentation de la [bibliothèque Otto DIY](https://github.com/OttoDIY/OttoDIYLib), qui a été réglée par beaucoup de gens sur de vrais robots. Le code lui-même est nouveau et tient dans un seul fichier, si bien que vous pouvez le lire de haut en bas.

## Ne pas foncer dans les choses

Otto vérifie la distance devant lui avant chaque onde. Quand quelque chose est à 15 cm ou moins, il fait deux ondes en arrière et trois à gauche, puis reprend sa route :

```cpp
void loop() {
  float cm = lookCm();
  if (cm <= STOP_CM) {
    Serial.printf("Something %.0f cm ahead: back, then left\n", cm);
    wave(BACK, 2);
    wave(LEFT, 3);
  }
  wave(FORWARD, 1);
}
```

Il y a un détail dans `lookCm()` qu'il est facile de rater. Quand aucun écho ne revient, elle renvoie 400. Si elle renvoyait zéro, Otto croirait que quelque chose lui touche le visage et reculerait devant une pièce vide.

<video src="/blog/blog-shots/projects/otto-biped-3d/walk.mp4" poster="/blog/blog-shots/projects/otto-biped-3d/walk-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="La caméra de suivi du Monde devant le bipède : il se dandine sur les carreaux, une fois et demie plus vite qu'il ne marche réellement, ses pieds bleus basculant d'un bord à l'autre" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Ce clip est accéléré une fois et demie.

## Deux choses à reprendre pour vos propres servos

La première, c'est la résolution. Par défaut, la bibliothèque ESP32Servo mesure l'impulsion avec un timer 10 bits, et chaque compte vaut environ deux degrés. Vous le remarqueriez sur un pied qui ne bascule que de vingt degrés. Le croquis appelle `setTimerWidth(16)` après `attach()`, ce qui descend à 0,03 degré.

La seconde, c'est le réglage fin. Quand on visse un palonnier sur un servo, il ne se retrouve jamais exactement au milieu. Le tableau `TRIM` contient ces quelques degrés d'erreur pour chaque servo. Réglez-le avec le robot immobile, avant de le laisser marcher.

## Apprenez-lui à danser

Nous voulions aussi voir Otto faire quelque chose de plus ridicule qu'éviter des boîtes, alors nous avons demandé à l'assistant Velxio. C'est un agent IA qui travaille sur votre projet ouvert : il lit le circuit et le croquis, effectue la modification et l'exécute pour vérifier. Voici exactement ce que nous avons tapé :

```text
Teach Otto to dance: when something is 15 cm ahead, instead of backing away,
it rolls its feet from side to side four times and then turns left.
```

![Velxio après la demande : Otto dans le 3D World, son circuit, le moniteur série affichant "four rolls of the feet, then left", et l'assistant avec ses notes pour la vraie carte](/blog/blog-shots/projects/otto-biped-3d/assistant.webp)

Cela a pris quelques minutes. L'assistant a réécrit cette partie du croquis, a attendu qu'Otto atteigne une boîte et a vérifié qu'il roulait ses pieds, restait dessus et tournait à gauche.

Pour essayer avec votre propre idée, ouvrez le panneau de l'assistant dans l'éditeur, choisissez **Auto** dans la zone de message et décrivez le mouvement. **Auto** fait partie du plan Maker et au-dessus. Avec un compte gratuit, vous pouvez utiliser **Ask**, pour faire expliquer le code, ou **Plan**, pour obtenir les étapes et faire la modification vous-même. Si vous utilisez déjà Claude ou Codex, vous pouvez [les connecter à Velxio](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects) avec le plan Pro.

L'assistant peut aussi construire le 3D World lui-même. Si vous avez un circuit avec des servos ou des moteurs et un robot en tête, demandez le World de la même manière et travaillez à partir de là.

Si vous préférez modifier le code à la main, commencez par le signe des deux décalages dans la ligne `FORWARD` et regardez dans quel sens Otto va. Puis augmentez l'amplitude des pieds à partir de 20, cinq degrés à la fois, avec **Balance** activé. Vous verrez le centre de masse se rapprocher de plus en plus du bord du pied.

## Si vous en construisez un vrai

L'Otto simulé a la vie facile. Ses servos arrivent à l'heure, ses pieds ne glissent pas sur une table polie, et personne n'a mis la batterie de travers. Prévoyez de passer du temps à ajuster `swing`, `PERIOD_MS` et `TRIM` sur le robot imprimé. Il vous faudra aussi deux résistances pour ramener l'écho 5 V du HC-SR04 à 3,3 V pour l'ESP32.

Le robot est basé sur [Otto DIY](https://www.ottodiy.com), CC BY-SA 4.0. Nous l'avons redessiné à partir de ses dimensions pour ce World, et notre dessin est partagé sous la [même licence](https://creativecommons.org/licenses/by-sa/4.0/).
