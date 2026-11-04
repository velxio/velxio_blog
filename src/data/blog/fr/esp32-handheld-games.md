---
author: Velxio
pubDatetime: 2026-11-04T02:30:00Z
title: "Cinq jeux portables pour l'ESP32 et le XIAO ESP32-S3, jouables dans votre navigateur"
translationKey: esp32-handheld-games
featured: true
draft: false
tags:
  - esp32
  - esp32-s3
  - xiao
  - seeed-studio
  - ili9341
  - jeu
  - portable
  - raycasting
  - pathfinding
ogImage: "/blog/blog-shots/projects/esp32-handheld-games/card-wide.webp"
description: "Un jeu de tir à la première personne, un combat aérien, un RPG, un jeu de plateforme et un tower defense, chacun étant un seul sketch Arduino pour un ESP32 ou un Seeed XIAO ESP32-S3 avec un écran ILI9341, un pad directionnel et deux boutons. Comment chaque jeu se joue, comment il est dessiné et comment sa logique fonctionne, les fréquences d'images que nous avons mesurées, et comment exécuter chacun d'eux dans Velxio sans aucun matériel."
---

<video src="/blog/blog-shots/projects/esp32-handheld-games/five-games.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/five-games-poster.webp" autoplay loop muted playsinline preload="metadata" width="1288" height="968" aria-label="Quatre jeux exécutés simultanément, enregistrés depuis les écrans simulés : Sky Duel avec des biplans au-dessus des collines, XIAO Quest dans le village, Gear Hop avec le robot sautant par-dessus des briques, et Circuit Defense avec des insectes suivant une piste de cuivre autour d'un mur de composants" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

Un écran ILI9341 de 2,4 pouces, un pad directionnel composé de quatre boutons poussoirs et deux boutons supplémentaires pour A et B : voilà une console de jeu portable, et un ESP32 est largement suffisant pour la faire tourner. Nous avons créé cinq jeux pour cette configuration et les avons ajoutés à la galerie d'exemples de Velxio. Chacun est un seul sketch Arduino, et chacun s'exécute dans votre navigateur : appuyez sur Run et jouez, sans carte, sans écran, sans soudure.

| Jeu | Carte | Type de jeu | Fréquence d'images dans Velxio |
|---|---|---|---|
| [ESP32 Doom](https://velxio.dev/example/esp32-doom?utm_source=blog&utm_campaign=handheld-games) | ESP32 DevKit | jeu de tir à la première personne | environ 18 FPS |
| [Sky Duel](https://velxio.dev/example/xiao-sky-duel?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | combat aérien en vue de côté | environ 29 FPS |
| [XIAO Quest](https://velxio.dev/example/xiao-quest-rpg?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | RPG en vue de dessus | environ 32 FPS |
| [Gear Hop](https://velxio.dev/example/xiao-gear-hop?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | jeu de plateforme à défilement latéral | environ 27 FPS |
| [Circuit Defense](https://velxio.dev/example/xiao-circuit-defense?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | tower defense | environ 31 FPS |

Le premier, Doom, est arrivé en premier et tourne sur l'ESP32 classique. Les quatre autres tournent sur le [Seeed Studio XIAO ESP32-S3](https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/), la carte de la taille d'un pouce de notre partenaire Seeed, et ils partagent un petit moteur commun. Cet article explique comment chaque jeu se joue et comment il fonctionne à l'intérieur.

## Comment y jouer dans Velxio

1. Ouvrez n'importe quel jeu du tableau ci-dessus. Le sketch, les bibliothèques et le circuit se chargent ensemble.
2. Appuyez sur **Run**. Velxio compile le sketch et le démarre. La première compilation d'un sketch prend jusqu'à une minute ; ensuite, elle provient du cache de compilation.
3. Chaque jeu démarre avec une démo en mode attract qui se joue toute seule. Appuyez sur n'importe quelle touche ou bouton pour prendre la main.
4. Jouez au clavier : les **flèches** correspondent au pad directionnel, **Z** est A et **X** est B. Chaque bouton sur le canvas affiche sa touche dans un petit keycap. Vous pouvez aussi cliquer sur les boutons à la souris, et maintenir un clic pour garder le bouton enfoncé.
5. Ouvrez le moniteur **Serial** pour suivre le journal du jeu : une ligne `STAT` avec la fréquence d'images, et une ligne `EVT` pour chaque élimination, niveau, ramassage et mort.

Dans Velxio, n'importe quel bouton poussoir peut être piloté au clavier, pas seulement ceux-ci. Faites un clic droit sur un bouton et utilisez la carte **Keyboard control** : cliquez dessus, appuyez sur une touche, et à partir de ce moment, maintenir cette touche enfonce le bouton pendant que la simulation tourne.

Le simulateur exécute le firmware lui-même, compilé pour la puce réelle : Velxio émule l'ESP32 et l'ESP32-S3 instruction par instruction, dans votre navigateur, et dessine tout ce que le sketch envoie à l'ILI9341.

## La console portable

![La console portable XIAO ESP32-S3 dans Velxio : quatre boutons noirs formant un pad directionnel à gauche, le XIAO au milieu, l'écran ILI9341 à droite affichant Gear Hop, et un bouton B bleu et un bouton A rouge sous l'écran](/blog/blog-shots/projects/esp32-handheld-games/xiao-circuit.webp)

Le XIAO ne dispose que de 11 broches GPIO, et un écran plus six boutons en nécessitent douze. L'astuce est que l'écran n'a pas besoin de deux de ses lignes habituelles : rien n'est jamais relu depuis l'écran, donc MISO reste non connectée, et sa broche de reset est reliée au 3,3 V pour qu'il se réinitialise avec la carte. Cela laisse exactement assez de broches.

| Broche XIAO | Va vers | | Broche XIAO | Va vers |
|---|---|---|---|---|
| D8 | écran SCK | | D0 | pad directionnel HAUT |
| D10 | écran MOSI | | D1 | pad directionnel BAS |
| D7 | écran CS | | D2 | pad directionnel GAUCHE |
| D9 | écran D/C | | D3 | pad directionnel DROITE |
| 3V3 | écran VCC, LED et RST | | D4 | A |
| GND | écran GND, tous les boutons | | D5 | B |

Chaque bouton relie sa broche à la masse. Le sketch active les résistances de pull-up internes de la puce avec `pinMode(pin, INPUT_PULLUP)`, de sorte qu'une broche lit HIGH lorsque le bouton est relâché et LOW lorsqu'il est enfoncé. Aucune résistance n'est nécessaire, ni sur le canvas ni sur une vraie breadboard. Doom utilise la même idée sur le plus grand ESP32 DevKit, avec ses propres broches (elles sont listées dans sa section ci-dessous).

## Pourquoi le XIAO ESP32-S3

Les quatre jeux XIAO dessinent d'abord l'image complète en mémoire, puis l'envoient à l'écran d'un seul coup. Une image de 320 x 240 à deux octets par pixel représente 153 600 octets, et elle doit tenir dans un seul bloc continu de RAM.

C'est là que les deux puces diffèrent. Nous avons affiché le plus grand bloc libre depuis un sketch sur chacune d'elles : **110 592 octets sur l'ESP32 classique** et **278 528 octets sur l'ESP32-S3**. Le S3 peut contenir l'image complète avec de la marge ; l'ESP32 classique ne le peut pas, c'est pourquoi Doom dessine son image colonne par colonne à la place (plus de détails ci-dessous).

Le S3 est aussi le plus rapide des deux dans le simulateur. Avec le même benchmark de frame buffer sur les deux cartes, le moteur in-browser de Velxio a exécuté l'ESP32 à 81 à 90 millions d'instructions par seconde et l'ESP32-S3 à 96 à 106 millions, et le S3 a produit 33 images complètes par seconde contre 31 pour l'ESP32.

## Un moteur pour quatre jeux

Les quatre sketches XIAO commencent par les mêmes 200 lignes : le moteur. Il gère le frame buffer, les boutons, une poignée de fonctions de dessin et la boucle de frame.

![Une frame du moteur partagé : lire les six boutons, mettre à jour le jeu, dessiner dans le frame buffer de 150 Ko en RAM, l'envoyer à l'écran en une seule rafale SPI de 153 600 octets, rapporter les statistiques, et commencer la frame suivante](/blog/blog-shots/projects/esp32-handheld-games/engine-loop.webp)

Dessiner en RAM signifie que l'ordre n'a pas d'importance. Un jeu peut peindre le ciel, puis les collines, puis les avions, puis les explosions par-dessus, et l'écran ne voit jamais que l'image terminée, donc rien ne scintille. L'envoyer se fait en trois appels à la bibliothèque Adafruit ILI9341 :

```cpp
static void present() {
  tft.startWrite();
  tft.setAddrWindow(0, 0, SCR_W, SCR_H);  // the whole 320 x 240 screen
  tft.writePixels(fb, SCR_W * SCR_H);     // 153,600 bytes in one burst
  tft.endWrite();
}
```

À 40 MHz, ces 153 600 octets prennent environ 31 ms sur les fils SPI, donc le transfert seul fixe le plafond près de 30 images par seconde. Le reste de la frame, la logique du jeu et le dessin, doit tenir dans ce qui reste, c'est pourquoi les fonctions de dessin sont simples : rectangles remplis, lignes, cercles, texte dans la police 5 x 7 fournie avec Adafruit GFX, et sprites.

Les sprites sont écrits sous forme de texte, un caractère par pixel, avec `.` pour les pixels transparents et une palette de 128 entrées pour le reste. Voici le robot de Gear Hop :

```cpp
"........a.......",
"....mmmmmmmm....",
"...mMMMMMMMMm...",
"...mMllMMllMm...",   // l = the eyes, light cyan
"...mMllMMllMm...",
"...mMMMMMMMMm...",
"....mmmrrmmm....",   // r = the red mouth
```

Rien dans ces jeux ne provient d'un fichier image. Les tuiles de la carte, les textures et les effets sont dessinés par le code en RAM au démarrage de la carte, donc chaque sketch est du texte brut que vous pouvez lire et modifier dans l'éditeur.

## Sky Duel — un combat aérien avec un modèle de vol

<video src="/blog/blog-shots/projects/esp32-handheld-games/sky-duel.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/sky-duel-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="Sky Duel enregistré depuis l'écran simulé — le biplan bleu poursuit des avions rouges au-dessus des collines, balles, explosions et le compteur de vagues qui augmente" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

Vous pilotez un biplan au-dessus d'un monde large de quatre écrans qui se répète — franchissez le bord droit et vous réapparaissez à gauche. Un escadron rouge vous traque, des canons antiaériens et des camions attendent au sol, et chaque vague apporte un avion ennemi de plus.

**Comment jouer.** Pointez le pad directionnel là où vous voulez voler, diagonales comprises ; l'avion tourne vers cette direction. Maintenez **A** pour les mitrailleuses et appuyez sur **B** pour larguer une bombe (six par vague). Les bombes sont le seul moyen de détruire les cibles au sol. Le radar en haut montre le monde entier, ce qui vous permet de repérer les avions hors écran.

**Comment ça marche.** L'avion ne se déplace pas à vitesse fixe. À chaque image, le croquis exécute un petit modèle de vol :

![Le modèle de vol de Sky Duel, une fois par image — diriger vers le pad directionnel à 3,2 radians par seconde, changer de vitesse selon l'angle de montée, décrocher en dessous de 50 pixels par seconde pour que le nez pique, avancer selon le cap avec le monde qui se répète tous les 1280 pixels, et être abattu au contact du sol](/blog/blog-shots/projects/esp32-handheld-games/flight-model.webp)

La vitesse dérive vers une valeur de croisière, mais monter coûte de la vitesse et piquer en gagne, proportionnellement à l'angle. Tirez tout droit vers le haut trop longtemps et l'avion passe sous la vitesse de décrochage — le nez tombe vers le sol de lui-même, et vous devez piquer pour reprendre le vol. Les pilotes ennemis suivent le même modèle, avec le même décrochage, ce qui en fait un combat aérien plutôt qu'un stand de tir.

L'avion est un seul sprite de 16 x 16 orienté vers la droite. Au démarrage, le croquis le fait pivoter en 32 caps et les stocke tous, en miroir pour ceux qui pointent vers la gauche afin que l'avion ne vole pas à l'envers. Dessiner un avion n'est alors qu'une lecture de table, agrandie deux fois à l'écran. Les ennemis se dirigent vers un point juste devant vous, tirent quand vous êtes devant leurs canons, et s'écartent après un passage rapproché pour ne pas vous percuter.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-sky-duel"
          title="Simulation en direct — Sky Duel sur un XIAO ESP32-S3" loading="lazy" allowfullscreen></iframe>
</div>

## XIAO Quest — un petit jeu de rôle

<video src="/blog/blog-shots/projects/esp32-handheld-games/xiao-quest.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/xiao-quest-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="XIAO Quest enregistré depuis l'écran simulé — l'ancien donnant la clé dans le village, la marche vers la forêt, et des combats au tour par tour contre un slime et un loup" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

Un héros, un village, une forêt et une grotte. L'ancien près de la fontaine vous dit que le Roi de l'Ombre a emporté le cristal du village dans la vieille grotte, et vous donne la clé de la porte qui bloque le passage. Dans la forêt et la grotte, des monstres attaquent et vous les combattez au tour par tour.

**Comment jouer.** Marchez avec le pad directionnel. **A** parle aux gens, lit les panneaux, ouvre les coffres et confirme ; **B** affiche vos statistiques et vos objets. La fontaine vous soigne, le marchand vend des potions pour 10 pièces d'or, et trois coffres contiennent deux potions, une épée de fer et un anneau d'argent. En combat, choisissez avec le pad directionnel et confirmez avec **A** — attaquer, lancer une boule de feu (3 PM, dégâts doublés, ignore la défense), boire une potion ou fuir.

**Comment ça marche.** Le jeu est une petite machine à états. Chaque état a sa propre gestion des entrées et son propre dessin, et voici les événements qui le font passer de l'un à l'autre :

![Les états de XIAO Quest — la démo démarre le jeu sur n'importe quel bouton ; la marche mène au dialogue avec A près de quelqu'un et revient à la dernière page ; un pas dans la forêt ou la grotte a une chance sur neuf de déclencher une rencontre, qui devient un combat après 0,6 seconde ; un combat gagné ou fui revient à la marche, un combat perdu mène à l'écran de défaite puis au village ; parler au Roi de l'Ombre lance le combat de boss, et le battre mène à la fin](/blog/blog-shots/projects/esp32-handheld-games/rpg-states.webp)

Les trois cartes font 20 x 14 tuiles de 16 pixels, écrites dans le croquis sous forme de chaînes, un caractère par tuile — `#` est un arbre, `~` de l'eau, `=` un chemin, `K` la porte verrouillée. Le héros se déplace d'une tuile à la fois et glisse entre les tuiles en 0,16 seconde, ce qui rend le mouvement fluide tout en gardant des collisions simples — un pas est autorisé ou il ne l'est pas.

Les combats utilisent de petites formules en nombres entiers. Une attaque inflige votre attaque plus un jet de 0 à 3, moins la défense de l'ennemi. L'expérience apporte des niveaux, et chaque niveau ajoute santé, magie, attaque et défense. La grotte est sombre — après avoir dessiné la carte, le croquis atténue chaque pixel entre 50 et 70 pixels du héros à demi-brillance et tout ce qui est plus loin au quart, si bien que vous portez une lanterne. Mesurer la distance de chaque pixel faisait chuter la fréquence d'images d'environ 27 à 16. En la calculant une fois par ligne à la place, sous forme d'une portion éclairée, d'une portion atténuée et d'un reste sombre, on remonte à environ 22.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-quest-rpg"
          title="Simulation en direct — XIAO Quest sur un XIAO ESP32-S3" loading="lazy" allowfullscreen></iframe>
</div>

## Gear Hop — un jeu de plateforme

<video src="/blog/blog-shots/projects/esp32-handheld-games/gear-hop.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/gear-hop-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="Gear Hop enregistré depuis l'écran simulé — le robot court et saute par-dessus des escaliers de briques, ramasse des engrenages et écrase des scarabées" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

Un petit robot traverse deux niveaux en ramassant des engrenages. Des scarabées marchent au sol, des drones flottent dans les airs, des pics bordent certains sols, et les plus grands gouffres ne peuvent être franchis que sur des plateformes mobiles. Atteignez le drapeau à la fin de chaque niveau.

**Comment jouer.** Marchez avec GAUCHE et DROITE, maintenez **B** pour courir, appuyez sur **A** pour sauter. Maintenez A plus longtemps pour sauter plus haut. Atterrissez sur un ennemi pour l'écraser, et sautez dans un bloc **?** par en dessous pour en faire sortir un engrenage. Vous avez trois cœurs ; les pics et les ennemis en retirent un, tout comme une chute dans un gouffre.

**Comment ça marche.** Les niveaux font 128 x 14 tuiles, générés par un petit script et collés dans le croquis sous forme de chaînes. Le robot est une boîte de 10 x 14 pixels, et à chaque image il se déplace en deux étapes — d'abord latéralement, repoussé hors de tout mur dans lequel il se retrouve ; puis verticalement, atterrissant sur le sol, sur une planche à sens unique ou sur une plateforme mobile, ou se cognant la tête contre un bloc. Traiter les deux axes séparément est ce qui empêche le robot de coller aux murs ou de glisser à travers les coins.

Trois petites règles rendent le saut agréable. Un saut pressé jusqu'à 0,12 seconde avant l'atterrissage se produit quand même au contact du sol (un tampon de saut). Un saut pressé jusqu'à 0,08 seconde après avoir quitté un rebord compte quand même (temps coyote). Et relâcher A tôt coupe la vitesse ascendante, ce qui fait que maintenir le bouton donne un saut plus haut. Deux couches de collines défilent à un cinquième et à moins de la moitié de la vitesse de la caméra, ce qui donne de la profondeur à la scène.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-gear-hop"
          title="Simulation en direct — Gear Hop sur un XIAO ESP32-S3" loading="lazy" allowfullscreen></iframe>
</div>

## Circuit Defense — tower defense sur une carte de circuit imprimé

<video src="/blog/blog-shots/projects/esp32-handheld-games/circuit-defense.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/circuit-defense-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="Circuit Defense enregistré depuis l'écran simulé — des composants placés en ligne sur la carte et la piste de cuivre, et les insectes qui, avec elle, se réacheminent autour d'eux" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

Des insectes rampent sur une carte de circuit imprimé vers la puce. Vous construisez des composants électroniques sur la carte pour les arrêter — une **LED** tire un laser rapide sur un insecte, un **condensateur** se décharge dans tous les insectes autour de lui, et une **bobine** ralentit les insectes. Chaque insecte qui atteint la puce lui coûte un point de vie, et les vagues ne cessent de gagner en puissance.

**Comment jouer.** Déplacez le curseur avec le pad directionnel. **B** choisit le composant, **A** le construit, et A sur un composant déjà construit l'améliore, jusqu'au niveau 3. Les insectes détruits rapportent des pièces, et chaque vague terminée rapporte un bonus. Le cercle autour du curseur montre la portée du composant que vous êtes sur le point de construire.

**Comment ça marche.** Les insectes ne suivent pas un tracé fixe. Ils marchent sur la carte libre, et vous pouvez les orienter avec ce que vous construisez — la piste de cuivre sur la carte est toujours l'itinéraire qu'ils emprunteront. Derrière cela se trouve une recherche en largeur d'abord, relancée après chaque construction :

![Le champ de distances que suivent les insectes — chaque cellule contient son nombre de pas jusqu'à la puce, calculé autour d'un mur de tours, et le chemin le plus court depuis l'entrée contourne le mur et descend jusqu'à la puce](/blog/blog-shots/projects/esp32-handheld-games/bfs-field.webp)

La recherche part des cellules voisines de la puce, les numérote 0, et se propage vers l'extérieur — chaque voisin libre d'une cellule numérotée reçoit ce numéro plus un. Une fois terminée, chaque cellule contient sa distance à la puce, murs de tours compris. Un insecte posé sur une cellule se contente de passer à n'importe quel voisin portant un numéro plus petit. Il n'y a pas de planification d'itinéraire par insecte — une seule recherche, 260 cellules, sert pour tous.

Ces mêmes numéros rendent facile l'application de la seule règle du jeu — vous pouvez allonger le chemin, mais jamais le fermer. Quand vous construisez, le croquis pose le composant, relance la recherche et regarde la cellule d'entrée. Si elle n'a plus de numéro, les insectes ne pourraient pas passer — le composant est retiré et le jeu affiche THAT BLOCKS THE PATH.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-circuit-defense"
          title="Simulation en direct — Circuit Defense sur un XIAO ESP32-S3" loading="lazy" allowfullscreen></iframe>
</div>

## ESP32 Doom — un jeu de tir à la première personne

<video src="/blog/blog-shots/projects/esp32-doom/gameplay.mp4" poster="/blog/blog-shots/projects/esp32-doom/gameplay-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="Partie de Doom enregistrée depuis l'écran simulé — un robot qui avance et tombe sous le blaster, des slimes qui crachent de l'acide vert, l'écran qui clignote en rouge quand le joueur est touché, et un ramassage de munitions" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

Le plus ancien des cinq tourne sur l'ESP32 DevKit classique. Vous parcourez un labyrinthe aux murs texturés, tirez sur des robots qui vous poursuivent et sur des slimes qui crachent de l'acide, ouvrez des portes, ramassez des trousses de soin et des munitions, et nettoyez vague après vague.

**Comment jouer.** Le pad directionnel fait marcher et tourner, **A** tire (maintenez-le pour le tir automatique), **B** ouvre la porte devant vous, et B maintenu avec GAUCHE ou DROITE fait des pas de côté. Les broches diffèrent de celles des jeux XIAO — HAUT sur GPIO 32, BAS 33, GAUCHE 25, DROITE 15, A sur 22, B sur 21, et l'écran sur le bus VSPI de l'ESP32 (SCK 18, MOSI 23, MISO 19, CS 5, D/C 2, RST 4).

**Comment ça marche.** Doom est un lanceur de rayons, la technique de Wolfenstein 3D (1992) — pour chaque colonne de l'écran, il envoie un rayon depuis le joueur dans une carte en grille de 20 x 20 et l'arrête au premier mur. La distance détermine la hauteur à laquelle la tranche de mur est dessinée. Comme l'ESP32 classique n'a pas la place pour une image complète, le croquis construit une colonne à la fois dans un tampon de 200 pixels, avec le sol, le plafond, le mur, les ennemis, l'arme et les effets déjà composés, et l'envoie en une seule rafale :

![Les étapes pour une colonne de Doom — lancer le rayon, remplir le plafond et le sol, dessiner la tranche de mur, ajouter les sprites, ajouter le réticule et l'arme, appliquer les teintes et le texte, puis envoyer la colonne par SPI. 320 colonnes font 128 000 octets par image](/blog/blog-shots/projects/esp32-doom/frame-pipeline.svg)

Les robots marchent droit sur vous et griffent pour 5 points de vie par seconde ; les slimes gardent leurs distances et crachent de l'acide qui coûte 7. Un tir touche l'ennemi le plus proche sous le réticule, tant qu'aucun mur n'est plus près. Chaque ennemi éliminé amène la vague suivante avec deux de plus, un peu plus rapides et un peu plus coriaces.

![La carte de Doom — une grille de 20 x 20 avec une salle en briques rouges et une salle technologique en haut, un hall ouvert au milieu et une zone aux murs de bronze en bas derrière deux portes, avec des points d'apparition d'ennemis numérotés, des trousses de soin et des caisses de munitions](/blog/blog-shots/projects/esp32-doom/map.svg)

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/esp32-doom"
          title="Simulation en direct — ESP32 Doom sur un écran ILI9341" loading="lazy" allowfullscreen></iframe>
</div>

## Fréquences d'images

Nous avons mesuré chaque jeu sur velxio.dev dans un navigateur Chrome sans interface graphique sur notre serveur, en jouant environ une minute chacun.

| Jeu | Rapporté par le croquis (médiane, plage) | Images par seconde en temps réel |
|---|---|---|
| ESP32 Doom | 17,6 (13 à 24) | 16,1 |
| Sky Duel | 28,9 (23 à 38) | 27,2 |
| XIAO Quest | 32,2 (21 à 39) | 30,8 |
| Gear Hop | 27,0 (21 à 35) | 23,4 |
| Circuit Defense | 31,3 (23 à 40) | 29,4 |

Deux chiffres par jeu. Le premier est ce que le jeu lui-même rapporte sur le moniteur série, à partir du `millis()` de la puce — la fréquence d'images de la carte simulée. Le second est le nombre d'images que le navigateur a réellement affichées par seconde de temps réel. Ils diffèrent lorsque l'ordinateur qui exécute la simulation ne peut pas maintenir la puce simulée à pleine vitesse ; le temps simulé s'écoule alors un peu plus lentement que l'horloge murale. Vos propres chiffres dépendent de votre ordinateur.

Les jeux XIAO tournent à près du double de la fréquence d'images de Doom. Une partie vient du travail — un lanceur de rayons lance 320 rayons et calcule le sol et le plafond pixel par pixel. Une partie vient du transfert — une seule rafale par image au lieu de 320 petites, chacune avec sa propre fenêtre d'adressage.

## Faites-les vôtres

Chaque jeu est un seul croquis, et le code est organisé en blocs — le moteur, les graphismes, l'état du jeu, la mise à jour et le dessin. Quelques modifications qui prennent une minute :

- **Sky Duel** — changez la vitesse de croisière (125) ou la vitesse de décrochage (50) dans `fly()` et sentez comment l'avion change.
- **XIAO Quest** — les cartes sont les chaînes dans `MAP_V`, `MAP_F` et `MAP_C` ; les numéros des monstres sont dans la table `FOES`.
- **Gear Hop** — la force de saut est `-335` dans `movePlayer()`, la gravité est `950` ; essayez la lune.
- **Circuit Defense** — ajoutez un quatrième composant à `TW_NAME`, `TW_COST` et `updateTowers()`.
- **Doom** — `MAP_SRC` est composé de 20 chaînes de 20 chiffres ; chaque chiffre est une texture de mur, et un 9 est une porte.

Appuyez sur Run après une modification et Velxio compile le croquis modifié, vous pouvez donc changer un nombre et voir le résultat quelques secondes plus tard. Quand cela fonctionne comme vous le souhaitez, le même croquis tourne sur un vrai XIAO ESP32-S3 avec un ILI9341 et six boutons câblés comme ci-dessus.

[Ouvrir la galerie d'exemples](https://velxio.dev/examples?utm_source=blog&utm_campaign=handheld-games)
