---
author: Velxio
pubDatetime: 2026-12-29T12:00:00Z
title: "Ce parking Arduino a un vrai trafic : envoyez les voitures et essayez de tromper la barrière"
translationKey: smart-parking-arduino-3d
featured: true
draft: false
tags:
  - arduino
  - capteurs
  - servo
  - simulation
  - tutoriel
ogImage: "/blog/blog-shots/projects/smart-parking-3d/hero.webp"
description: "Un parking Arduino avec une barrière, quatre capteurs de distance et un LCD, et des voitures miniatures que vous envoyez en 3D. Nous passons en revue les cas qui cassent une version simple, comme deux voitures et une seule place libre, et la façon dont le sketch les gère."
---

<video src="/blog/blog-shots/projects/smart-parking-3d/code.mp4" poster="/blog/blog-shots/projects/smart-parking-3d/code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Une simulation vue de trois façons. À gauche, le sketch dans l'éditeur, qui s'arrête sur ses lignes clés : les distances qui comptent comme une voiture, le décompte des places libres et la lecture de chaque place. En haut à droite, un parking miniature en 3D : des voitures miniatures s'approchent d'une barrière rayée, elle se lève, et elles se garent sous trois capteurs à ultrasons. En dessous, le circuit : un Arduino Uno, quatre HC-SR04, un servo, deux LED et un LCD qui affiche les places libres" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Le parking Arduino est un projet scolaire classique, et la plupart fonctionnent très bien le jour de la démo : une voiture jouet entre, la barrière se lève, tout le monde applaudit. Puis quelqu'un envoie deux voitures en même temps, ou un conducteur s'arrête à mi-chemin, et le décompte sur l'écran est faux pour le reste de la journée.

Tester ces cas sur un bureau est peu pratique. Il faut une main pour chaque voiture et une autre pour le moniteur série. Nous avons donc construit une version où les voitures viennent avec le projet, et où vous pouvez être aussi méchant que vous voulez avec la barrière.

Il tourne dans Velxio, une application web qui simule l'électronique dans le navigateur. La moitié inférieure de la vidéo montre le circuit, avec un Arduino Uno, quatre capteurs de distance HC-SR04, un servo et un LCD. La moitié supérieure est son **3D World**, une maquette sur une table qui réagit à ce que fait le circuit. Notre premier essai de cette maquette avait des rues et des maisons et ressemblait à un dessin animé. Nous l'avons jeté et avons recommencé avec la vraie carte, la breadboard et les fils visibles, comme cela se présenterait sur votre propre table.

Vous pouvez [ouvrir le parking](https://velxio.dev/example/uno-smart-parking-3d?utm_source=blog&utm_campaign=parking-3d) et le lancer sans compte.

## Table des matières

## Envoyez quelques voitures

1. Ouvrez le projet et appuyez sur **Run**, le triangle vert de la barre d'outils en haut.
2. Attendez la première voiture, qui arrive toute seule. La barrière se lève, la voiture se gare, et le LCD passe de 3 places libres à 2.
3. À vous maintenant. **A car comes** envoie une autre voiture, **A car leaves** libère une place, et **Rush hour** les laisse aller et venir toutes seules. Vous pouvez aussi cliquer sur une voiture garée pour la renvoyer.
4. Appuyez sur **Sensors** si vous voulez voir ce que regarde chaque HC-SR04.

Essayez de remplir le parking puis d'en envoyer une de plus. La LED rouge s'allume, le LCD affiche `FULL: wait here`, et la quatrième voiture doit attendre que quelqu'un parte.

Voici comment tout est connecté :

| Élément | Broches de l'Arduino Uno | Rôle |
|---|---|---|
| HC-SR04 à l'entrée | TRIG 2, ECHO 3 | Voit une voiture à la barrière |
| HC-SR04 de la place 1 | TRIG 4, ECHO 5 | Y a-t-il une voiture dedans |
| HC-SR04 de la place 2 | TRIG 6, ECHO 7 | La même chose |
| HC-SR04 de la place 3 | TRIG 8, ECHO 12 | La même chose |
| Servo | 9 | La barrière : 0 degré en bas, 90 en haut |
| LED verte et rouge, 220 ohms chacune | 10 et 11 | De la place, ou complet |
| LCD 16x2 avec I2C, adresse 0x27 | SDA A4, SCL A5 | Le nombre de places libres |

Le sketch utilise les bibliothèques `Servo` et `LiquidCrystal_I2C`. Nos voitures mesurent 7 cm de long. Si les vôtres sont plus grandes, voici les trois distances à modifier :

```cpp
const int CAR_WAITING = 12;      // a car this near is at the barrier
const int CAR_UNDER = 5;         // this near, it is driving under the arm
const int SPACE_TAKEN = 8;       // something nearer than this is parked
```

## Abaisser la barrière au bon moment

La première idée de tout le monde est d'ouvrir la barrière, d'attendre trois secondes et de la refermer. Ça marche jusqu'à ce qu'un conducteur lent reçoive le bras sur le toit.

Une meilleure façon de faire est de laisser le capteur décider. La barrière de ce sketch est toujours dans l'un de trois états, et elle ne quitte chacun d'eux que lorsqu'il se passe quelque chose devant elle :

| État | Passe à | Quand |
|---|---|---|
| `CLOSED` | `OPEN` | Une voiture est à moins de 12 cm **et** une place est libre |
| `OPEN` | `CAR_PASSING` | La voiture est à moins de 5 cm : elle est sous le bras |
| `OPEN` | `CLOSED` | Personne n'est passé près depuis 3 secondes : la voiture est repartie |
| `CAR_PASSING` | `CLOSED` | Rien n'est passé sous le bras depuis 0,6 seconde |

Avec cela, le bras reste levé tant qu'il y a une voiture dessous, que ce soit une seconde ou dix. Et si un conducteur change d'avis et recule, la barrière remarque que personne n'est là et se referme.

## La voiture que personne ne voit

C'est le cas que nous trouvons le plus intéressant. Imaginez qu'il reste une place et qu'une voiture vient de franchir la barrière. Elle n'est pas encore garée, donc le capteur de cette place dit toujours qu'elle est vide. Si une autre voiture arrive à ce moment-là, un sketch simple la laisse entrer, et vous avez maintenant deux conducteurs pour une place.

La solution consiste à compter aussi les voitures qui sont en chemin :

```cpp
int now = countTaken();
if (now > taken && onTheirWay > 0) onTheirWay--;
if (millis() - lastIn > GIVE_UP) onTheirWay = 0;
taken = now;
int freeSpaces = max(0, SPACES - taken - onTheirWay);
```

Une voiture prend une place dès qu'elle franchit la barrière. Dès qu'un capteur la voit garée, elle passe d'un décompte à l'autre et le total ne change pas. Il y a aussi une limite de temps : si personne ne s'est garé au bout de 20 secondes, le sketch suppose que le conducteur est parti prendre un café ailleurs et rend la place.

<video src="/blog/blog-shots/projects/smart-parking-3d/scene.mp4" poster="/blog/blog-shots/projects/smart-parking-3d/scene-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="Le parking en gros plan : une voiture attend à la barrière, le bras se lève, la voiture prend la première place libre, et le nombre sur le LCD diminue" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

## Des capteurs qui clignotent

De temps en temps, un HC-SR04 rate un écho. Si vous croyez chaque mesure, le nombre sur le LCD va clignoter alors que les voitures ne bougent pas. Donc une seule bonne mesure suffit à marquer une place comme prise, mais il faut 0,6 seconde sans voiture pour la libérer à nouveau :

```cpp
if (readCm(SPACE_TRIG[i], SPACE_ECHO[i]) < SPACE_TAKEN) {
  parked[i] = true;
  lastSeen[i] = millis();
} else if (millis() - lastSeen[i] > CLEAR) {
  parked[i] = false;
}
```

Vous trouverez aussi une pause de 30 ms après chaque mesure dans `readCm()`. Les quatre capteurs sont proches les uns des autres, et sans cette pause l'un d'eux peut capter l'écho de son voisin.

## Débranchez un fil

C'est quelque chose que nous ne suggérerions jamais avec un vrai projet cinq minutes avant de le rendre. Ici, ça ne coûte rien. Arrêtez la simulation, cliquez sur un fil dans le canvas, supprimez-le et appuyez à nouveau sur **Run** :

| Retirez | Ce qui se passe |
|---|---|
| Le fil ECHO de l'entrée, broche 3 | La voiture attend au bras, et le bras ne bouge jamais |
| Le fil de signal du servo, broche 9 | La LED verte dit qu'il y a de la place, et le bras reste baissé |
| Le fil 5 V du servo | La même chose : le sketch fait sa part et le servo n'a pas de courant |

Les deux derniers valent un essai, car on ne peut pas les distinguer en regardant la barrière. Dans les deux cas, le moniteur série affiche `A car: barrier up`, donc le programme a fait son travail et le problème est dans le câblage. C'est une bonne chose à vérifier en premier la prochaine fois qu'un vrai servo ne bouge pas.

## Ajouter un avertisseur sonore

Nous voulions que le parking râle quand il est plein, alors nous avons demandé à l'assistant Velxio. C'est un agent IA qui peut modifier le circuit aussi bien que le code. Nous avons tapé ceci :

```text
Add a buzzer on pin A0 that gives two short beeps when the lot is full
and a car is waiting at the barrier.
```

![Velxio après la demande : le parking dans le 3D World avec un buzzer sur sa breadboard, le circuit avec un nouveau fil sur A0, et l'assistant expliquant comment il a testé les bips](/blog/blog-shots/projects/smart-parking-3d/assistant.webp)

Il a placé un buzzer sur le canevas, l'a câblé, a modifié le sketch puis a simulé un parking plein en réglant les capteurs, pour vérifier que le buzzer s'allumait et s'éteignait. Sur l'image, on voit aussi le nouveau composant sur la breadboard de la maquette.

Si vous voulez demander autre chose, ouvrez le panneau de l'assistant dans l'éditeur, choisissez **Auto** dans la zone de message et décrivez-le avec vos propres mots. **Auto** est inclus à partir du plan Maker. Sur un compte gratuit, **Ask** explique le circuit et le code, et **Plan** vous donne les étapes à suivre pour le faire vous-même. Vous pouvez aussi [connecter Claude ou Codex à Velxio](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects) avec le plan Pro.

Vous pouvez aussi lui demander une maquette complète. Nous aimerions beaucoup que cela serve aux projets scolaires et universitaires : décrivez la maquette que vous avez en tête, comme un garage, une serre ou un passage à niveau, et l'assistant construit un 3D World autour de votre circuit. Vous pourrez montrer son fonctionnement en classe avant de découper le premier morceau de carton, et vous aurez déjà le câblage et le code le moment venu.

Une modification sympa à faire à la main consiste à mettre `CLEAR` à 0 et à observer l'écran. Une autre consiste à ajouter une LED par place, pour que les conducteurs voient depuis l'entrée laquelle est libre.

## Si vous le construisez pour de vrai

- Si l'Arduino redémarre quand le bras bouge, le servo consomme trop de courant. Donnez-lui sa propre alimentation 5 V et reliez les deux masses.
- Si l'écran LCD s'allume mais n'affiche rien, vérifiez son adresse. Beaucoup de modules I2C utilisent 0x27 et d'autres 0x3F.
- Les vraies voitures sont courbes et renvoient une partie du son ailleurs, donc les mesures seront moins bonnes que dans la simulation. Testez chaque capteur à sa place avant de sortir la colle.
