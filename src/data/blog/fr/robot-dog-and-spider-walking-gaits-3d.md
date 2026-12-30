---
author: Velxio
pubDatetime: 2026-12-31T12:00:00Z
title: "Un mauvais nombre et ce robot araignée perd pied : comment marchent les robots à quatre pattes"
translationKey: robot-dog-and-spider-walking-gaits-3d
featured: false
draft: false
tags:
  - robot
  - esp32
  - servo
  - simulation
  - arduino
ogImage: "/blog/blog-shots/projects/walking-robots-3d/hero.webp"
description: "Une araignée robot à huit servos et un chien robot à douze, tous deux sur un ESP32. Nous expliquons comment ils gardent l'équilibre en marchant, ce qui s'est passé quand nous avons essayé de les faire tomber, et comment reproduire tout cela dans une simulation 3D."
---

<video src="/blog/blog-shots/projects/walking-robots-3d/compare.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/compare-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="510" aria-label="Deux copies du même robot araignée blanc marchent côte à côte. Celui de gauche avance régulièrement ; celui de droite, avec un angle modifié, prend du retard, et le point qui marque son centre de masse devient jaune au bord de ses pieds" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Ces deux araignées exécutent le même sketch, et un seul nombre diffère. L'angle de servo appelé `MID` vaut 114 chez celle de gauche et 130 chez celle de droite. Cela suffit à ruiner sa marche : elle bascule en arrière à chaque pas, traîne des pieds et se fait distancer. Au bout de 17 secondes, la première a parcouru 41 cm et l'autre 27.

Nous avons réalisé ce clip après une petite humiliation. Notre plan pour cet article était de prendre un chien robot, de modifier une valeur de sa marche et de le filmer en train de tomber. Nous avons essayé avec plusieurs valeurs, et le chien a refusé de tomber. C'est l'araignée qui nous a donné la vidéo. On y revient plus bas, car la raison est intéressante.

Les deux robots sont des projets dans Velxio, une application web qui simule l'électronique dans le navigateur. Chacun a un ESP32 et ses servos dans le circuit, et un **3D World** à côté où le robot se déplace selon les angles que le sketch écrit :

| Robot | Servos | Comment le sketch raisonne | L'ouvrir |
|---|---|---|---|
| Araignée | 8, deux dans chaque patte | En angles de servo, à partir d'une courte liste | [Ouvrir le robot araignée](https://velxio.dev/example/esp32-quadruped-spider-3d?utm_source=blog&utm_campaign=walking-3d) |
| Chien | 12, trois dans chaque patte | En positions de pieds, avec la cinématique inverse | [Ouvrir le chien robot](https://velxio.dev/example/esp32-quadruped-dog-3d?utm_source=blog&utm_campaign=walking-3d) |

Vous pouvez lancer les deux sans compte. Ils viennent d'un vieux souhait de notre part, un endroit dans le navigateur où l'on peut travailler en même temps sur le circuit d'un robot et sur son corps. Velxio faisait déjà tourner les cartes, et les 3D Worlds ajoutent le corps. Cela peut être un robot que vous concevez, comme l'araignée, ou un robot qui existe déjà. La galerie contient aussi plusieurs [robots que vous pouvez acheter](https://velxio.dev/robot-simulator?utm_source=blog&utm_campaign=walking-3d), pour écrire le code avant l'arrivée du colis.

## Table des matières

## Les faire marcher

1. Ouvrez l'un des robots du tableau et appuyez sur **Run**, le triangle vert de la barre d'outils en haut. La première compilation pour l'ESP32 peut prendre une minute ou plus.
2. Dans le panneau en haut à droite du World, activez **Balance**. Vous verrez un point pour le centre de masse et des lignes entre les pieds posés au sol. Laissez-le activé, car le reste de l'article porte sur ce point.
3. Faites glisser **Take apart** pour ouvrir le robot et voir quel servo fait bouger quoi.

## Trois pieds au sol

Poussez une chaise jusqu'à ce qu'elle tienne sur trois pieds. Elle reste debout tant que le poids se trouve quelque part au-dessus de ces trois-là. C'est tout ce qu'il y a dans la façon dont ces robots marchent, ce qu'on appelle une allure rampante et qui ressemble beaucoup à un chat qui traque quelque chose.

Si vous soulevez un pied qui porte le poids, le robot s'effondre dessus. La marche alterne donc entre deux mouvements :

- **Décaler :** les quatre pieds restent au sol et le corps se déplace au-dessus de trois d'entre eux.
- **Faire un pas :** le pied libre monte, avance et redescend, pendant que le corps attend.

C'est lent, mais on pourrait l'arrêter à n'importe quel moment et le robot resterait debout. Un chien qui trotte ou qui court ne peut pas faire ça.

## L'araignée et ses cinq angles

<video src="/blog/blog-shots/projects/walking-robots-3d/spider-code.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/spider-code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Une simulation vue de trois façons. À gauche, le sketch de l'araignée dans l'éditeur, arrêté sur les trois angles de hanche et sur walk(), les six lignes d'un pas. En haut à droite, le robot araignée rampe sur un sol carrelé, une patte en l'air à la fois. En dessous, le circuit : un ESP32 et les huit servos, qui tournent en même temps que le robot" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Chaque patte de l'araignée a deux servos. L'un fait pivoter la patte au-dessus du sol et l'autre soulève le pied. L'avantage, c'est que le premier servo n'utilise que trois positions, et le second seulement deux :

```cpp
const int DIAG = 90, MID = 114, SIDE = 135;
const int DOWN = 111, UP = 136;
```

Et avec ces cinq nombres, on peut écrire toute la marche en six lignes :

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

`FL`, `FR`, `RL` et `RR` désignent les pattes avant gauche, avant droite, arrière gauche et arrière droite. `stepLeg()` soulève un pied, fait pivoter la patte et le repose. `push()` déplace les quatre hanches en même temps, tous les pieds au sol, et c'est là que l'araignée avance vraiment, d'environ 4 cm par cycle.

Entre deux cycles, elle regarde devant elle avec un HC-SR04. S'il y a quelque chose à 20 cm ou moins, elle tourne à gauche : les pattes de droite avancent et celles de gauche reculent.

C'est une bonne façon d'écrire votre première allure, parce qu'on peut la lire et l'ajuster à la main. Le prix à payer, c'est que les pieds se déplacent en arcs autour des hanches et frottent donc toujours un peu le sol.

## Le chien pense à ses pieds

<video src="/blog/blog-shots/projects/walking-robots-3d/dog-code.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/dog-code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Une simulation vue de trois façons. À gauche, le sketch du chien dans l'éditeur, arrêté sur la cinématique inverse d'une patte et sur SWAY, l'inclinaison du corps. En haut à droite, le 3D World : un chien robot blanc et orange soulève un pied à la fois et s'incline au-dessus des trois autres. En dessous, le circuit : un ESP32 et les douze servos de ses pattes" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Le chien a trois servos par patte, douze en tout. Choisir douze angles à la main pour chaque instant de la marche prendrait une éternité. Son sketch fait l'inverse : il décide où chaque pied doit se trouver, puis calcule les angles qui l'y amènent. Cela s'appelle la cinématique inverse, et ça a l'air plus compliqué que ça ne l'est.

La cuisse et le tibia mesurent 50 mm chacun. Tracez une ligne de la hanche au pied et vous obtenez un triangle dont les trois côtés sont connus. La loi des cosinus donne l'angle du genou, puis on fait pivoter la cuisse jusqu'à ce que la patte pointe vers le pied :

```cpp
float c = (px * px + h * h - THIGH_LEN * THIGH_LEN - SHANK_LEN * SHANK_LEN) / (2 * THIGH_LEN * SHANK_LEN);
c = constrain(c, -1.0f, 1.0f);
float knee = -acosf(c);
float thigh = atan2f(-px, h) - atan2f(SHANK_LEN * sinf(knee), THIGH_LEN + SHANK_LEN * cosf(knee));
```

`px` est la distance dont le pied est en avance sur la hanche et `h` la distance dont il est en dessous. Ne retirez pas le `constrain()`. Si vous demandez un point que la patte ne peut pas atteindre, `acosf()` reçoit un nombre supérieur à 1 et renvoie quelque chose qui n'est pas un nombre, et un servo ne sait pas quoi en faire.

Une fois cette partie au point, la marche s'écrit en millimètres :

| Constante | Valeur | Signification |
|---|---|---|
| `ADVANCE` | 25 mm | De combien le corps avance à chaque inclinaison |
| `SWAY` | 13 mm | De combien il s'incline d'abord sur le côté |
| `LIFT` | 15 mm | À quelle hauteur monte un pied |
| `HALF_MS` | 800 ms | Une inclinaison et les pas des deux pattes d'un même côté |

Avec ces valeurs, le chien marche à environ 3 cm par seconde. Il parcourt un carré de 45 cm et tourne sur place à chaque coin. La rotation est la même marche, avec les pieds placés sur un cercle autour du corps.

## Le chien qui ne voulait pas tomber

Retour à notre expérience ratée. `SWAY` est de combien le chien se penche sur le côté avant de lever un pied, et il vaut 13 mm. On s'attendait à ce qu'il tombe avec 3, alors on a essayé 3, puis 0, puis un nombre négatif, qui le fait pencher du mauvais côté. Il a continué à marcher.

Ce qui a changé, c'est la marge, la distance entre le centre de masse et le bord du triangle. Au plus serré, elle est passée de 16 mm à 10, puis à 8 et enfin à 5. Le chien garde les pattes bien écartées, et cela a suffi à le sauver dans une simulation avec des servos parfaits et un sol plat. Sur votre table, avec des servos qui cèdent un peu, ce sont ces millimètres-là qui vous manqueront.

L'araignée a moins de marge. Vous pouvez refaire ce que nous avons fait dans la première vidéo : ouvrez-la, passez `MID` de 114 à 130, activez **Balance** et appuyez sur **Run**. Avec 130, les hanches ne poussent pas assez le corps avant que le pied suivant se lève. Le point devient jaune quand il atteint le bord du triangle, le robot bascule en arrière sur ce pied, et les autres glissent sur le sol environ trois fois plus que dans la bonne marche.

Ce qu'on en retient, c'est de garder un œil sur le corps. Le programme tourne sans erreur dans tous ces cas, et le moniteur série a l'air normal.

## Dites bonjour d'abord

Ensuite, nous avons voulu que l'araignée soit un peu plus polie, alors nous avons demandé à l'assistant Velxio. C'est un agent IA qui lit le sketch de votre projet ouvert, le modifie et l'exécute :

```text
Make the spider say hello before it starts to walk: lift the front right leg,
wave it from side to side three times, put it down and then walk as before.
```

![Velxio après la demande : l'araignée qui marche dans le 3D World avec son triangle d'équilibre dessiné, le circuit avec ses servos, et l'assistant avec les deux lignes que la vraie carte devrait afficher](/blog/blog-shots/projects/walking-robots-3d/assistant.webp)

C'était fait en une minute et demie. L'araignée lève sa patte avant droite, salue trois fois et commence à marcher. Nous lui avions aussi demandé d'apprendre au chien à s'asseoir, ce qui est bien plus difficile, et nous l'avons arrêté au bout de neuf minutes alors qu'il travaillait encore sur la pose. Si vous avez un gros changement en tête, demandez-le par petites étapes.

Il peut aussi construire le 3D World pour un robot à vous, à partir de votre circuit, ce qui est pratique pour un projet scolaire ou universitaire quand il n'y a qu'un seul vrai robot pour toute la classe.

Vous le trouverez dans le panneau de l'assistant de l'éditeur. Choisissez **Auto** dans la zone de message et décrivez le mouvement. **Auto** est inclus à partir du plan Maker. Sur un compte gratuit, vous pouvez utiliser **Ask** pour faire expliquer le code et **Plan** pour obtenir les étapes. Avec le plan Pro, vous pouvez aussi [connecter Claude ou Codex](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects) à votre projet.

## Si vous en construisez un

- Alimentez les servos séparément. Les deux circuits utilisent deux cellules lithium-ion et un convertisseur 5 V. Pour les douze servos du chien, prenez un convertisseur capable de fournir 5 A ou plus, et placez 1000 µF à sa sortie.
- Mesurez vos propres pattes. `THIGH_LEN`, `SHANK_LEN`, `HIP_X` et `LEG_OUT` doivent correspondre à votre robot, sinon les pieds finiront ailleurs.
- Tenez le robot en l'air la première fois que vous l'allumez. Les servos des pattes gauche et droite sont montés en images miroir, et si un signe de la table `SIGN` est faux, vous voudrez le découvrir avant qu'il ne pousse contre la table.
- Commencez plus lentement que dans la simulation. Les vrais servos arrivent en retard, chauffent et cèdent sous la charge.

Si douze servos vous semblent trop pour un premier robot, [Otto marche avec quatre](/blog/posts/otto-biped-robot-3d/).

Le chien est modélisé d'après le Quadruped Robot 9G de lethic, publié sur Hackster.io sous licence Apache 2.0. Nous avons réalisé le corps de l'araignée, les deux démarches et les deux sketches pour ces exemples.
