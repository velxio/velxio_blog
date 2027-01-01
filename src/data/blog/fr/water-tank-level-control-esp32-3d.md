---
author: Velxio
pubDatetime: 2026-12-30T12:00:00Z
title: "Le puits se vide et cet ESP32 sauve sa propre pompe : un réservoir d'eau intelligent en 3D"
translationKey: water-tank-level-control-esp32-3d
featured: false
draft: false
tags:
  - esp32
  - capteurs
  - simulation
  - tutoriel
  - arduino
ogImage: "/blog/blog-shots/projects/water-tank-3d/hero.webp"
description: "Un réservoir d'eau qui se remplit tout seul avec un ESP32 et arrête la pompe quand le puits se vide, sans capteur supplémentaire. Nous expliquons comment il le détecte, les deux niveaux qui laissent le moteur se reposer, et comment tout tester avec de l'eau en 3D."
---

<video src="/blog/blog-shots/projects/water-tank-3d/code.mp4" poster="/blog/blog-shots/projects/water-tank-3d/code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Une simulation vue de trois façons. À gauche, le sketch dans l'éditeur, qui s'arrête sur ses lignes clés : les niveaux qui démarrent et arrêtent la pompe, la lecture du niveau et la vérification que l'eau monte. En haut à droite, un réservoir d'eau transparent en 3D : une pompe le remplit par un tuyau, un robinet le vide, et le puits se vide. En dessous, le circuit : un ESP32, le moteur de la pompe derrière un transistor, un HC-SR04, trois LED, un bouton et un buzzer" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Une pompe qui n'a plus d'eau continue de tourner comme si de rien n'était. Elle chauffe, et si personne n'est là pour la débrancher, vous finissez par en acheter une nouvelle.

Un réservoir automatique simple ne règle pas ce problème. Il mesure l'eau, allume la pompe quand le niveau est bas et l'éteint quand il est haut, et c'est la partie facile. Nous voulions que le nôtre remarque quand la pompe tourne et qu'aucune eau n'arrive, et qu'il le fasse sans acheter un capteur de plus.

Le projet tourne dans Velxio, une application web qui simule l'électronique dans le navigateur. Dans la vidéo, vous voyez son circuit en dessous, avec un ESP32, un capteur de distance HC-SR04 et une petite pompe. Au-dessus se trouve son **3D World**, un modèle avec 0,7 litre d'eau dans un réservoir transparent, un puits et un robinet. Vous pouvez ouvrir le robinet et vider le puits quand vous voulez.

[Ouvrir le réservoir d'eau](https://velxio.dev/example/esp32-water-tank-3d?utm_source=blog&utm_campaign=water-tank-3d) pour l'essayer. Vous n'avez besoin ni de compte, ni de serviette.

## Table des matières

## Videz le puits

1. Ouvrez le projet et appuyez sur **Run**, le triangle vert de la barre d'outils en haut. La première compilation pour l'ESP32 peut prendre une minute ou plus.
2. Le réservoir démarre à 37 %, ce qui est bas, donc la pompe démarre toute seule. Elle s'arrête à 90 % et la LED bleue s'allume.
3. Appuyez sur **Open the tap** dans le World. Le niveau baisse, et sous 40 % la pompe redémarre.
4. Pendant que la pompe tourne, appuyez sur **Dry the well**. Pendant quelques secondes, rien ne semble se passer. Puis la pompe s'arrête, la LED rouge clignote et le buzzer retentit.
5. Une fois qu'il y a de nouveau de l'eau, appuyez sur le bouton du circuit, ou sur **Press the button** dans le World, pour recommencer.

Voici les composants et leurs broches :

| Composant | Broche ESP32 | Remarques |
|---|---|---|
| HC-SR04, pointé vers le bas sur l'eau | TRIG 18, ECHO 19 | Alimenté en 3,3 V, son écho est donc sûr pour l'ESP32 |
| Pompe (moteur DC) | 26 | À travers une résistance de 470 ohms et un transistor 2N2222 |
| Diode 1N4007 | | Aux bornes du moteur |
| LED rouge, verte et bleue | 25, 33, 32 | 220 ohms, 220 ohms et 47 ohms |
| Buzzer | 27 | Un modèle piézo |
| Bouton-poussoir | 23, vers GND | Redémarre après une alarme |

Si vous achetez le capteur, cherchez le HC-SR04 qui fonctionne de 3 à 5 V. L'ancienne version a besoin de 5 V, et il faudrait ajouter deux résistances pour ramener son ECHO à 3,3 V pour l'ESP32.

## Mesurer l'eau avec du son

Le capteur est suspendu au-dessus du réservoir et regarde vers le bas. Il se trouve à 13 cm du fond du réservoir, et nous le considérons plein avec 10 cm d'eau :

```cpp
return constrain(lround((SENSOR_TO_FLOOR - cm) * 100 / FULL_CM), 0, 110);
```

Ces 3 cm d'air en haut ont une raison. Un HC-SR04 ne peut rien mesurer à moins de 2 cm, donc vous ne voulez jamais que l'eau l'atteigne.

## Laissez la pompe se reposer

Disons que vous voulez le réservoir à 80 %. Avec une seule limite, la pompe démarre à 79, s'arrête à 80, et redémarre à la première ondulation suivante. Les moteurs n'aiment pas ça du tout.

La réponse habituelle consiste à utiliser deux limites, ce qu'on appelle l'hystérésis :

```cpp
const int START_FILL = 40;                 // %: under this the pump starts
const int STOP_FILL = 90;                  // %: over this it stops
```

Sous 40 %, la pompe démarre, et elle continue jusqu'à 90. Entre les deux, elle poursuit ce qu'elle faisait.

## Remarquer qu'aucune eau n'arrive

Vous pourriez ajouter un capteur de débit. Mais il y a déjà quelque chose dans le projet qui peut vous le dire : si la pompe tourne, le niveau doit monter. Le sketch vérifie donc exactement cela.

```cpp
void checkThatItRises() {
  if (millis() - checkedAt < MUST_RISE_IN) return;
  if (level < levelBefore + MUST_RISE) {
    go(ALARM, "the pump runs and no water comes. ALARM: look at the well, then press the button");
    return;
  }
  levelBefore = level;                     // it rises: look again in a while
  checkedAt = millis();
}
```

Après chaque tranche de 4 secondes de pompage, le niveau doit être au moins 3 % plus haut qu'avant. Sinon, la pompe s'arrête et attend qu'une personne appuie sur le bouton. Elle ne réessaiera pas toute seule, car l'ESP32 ne peut pas savoir si le puits s'est rempli ou si le tuyau traîne sur le carrelage de la cuisine.

Ce que nous aimons dans cette vérification, c'est tout ce qu'elle couvre. Un puits vide, un tuyau débranché, un moteur grillé et un transistor mort finissent tous de la même façon, avec une pompe qui devrait tourner et un niveau qui ne bouge pas.

<video src="/blog/blog-shots/projects/water-tank-3d/scene.mp4" poster="/blog/blog-shots/projects/water-tank-3d/scene-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="Le réservoir d'eau en gros plan : la pompe le remplit, le robinet s'ouvre et l'eau retourne dans le puits, puis le puits est vide et la LED rouge clignote" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

## Le fil desserré qui inonde la cuisine

Il y a un piège dans `pulseIn()`, la fonction qui chronomètre l'écho. Quand aucun écho ne revient, elle renvoie 0. Selon la façon dont vous faites le calcul ensuite, un capteur débranché peut ressembler à un réservoir vide, et la pompe tourne alors jusqu'à ce que quelqu'un mette les pieds dans l'eau.

Ce sketch traite un écho manquant comme « je ne sais pas ». Il fait de même avec une distance supérieure à la profondeur du réservoir, car rien à l'intérieur ne peut être plus loin que le fond :

```cpp
if (us == 0 || cm > SENSOR_TO_FLOOR + 2) return -1;
```

Un écho perdu est normal, il conserve donc le dernier niveau valide. Après cinq d'affilée, il déclenche l'alarme.

## Le transistor et sa diode

Une broche de l'ESP32 fournit quelques milliampères, et une pompe en veut beaucoup plus. C'est pourquoi la broche ne pilote que la base d'un 2N2222, à travers une résistance de 470 ohms, et le transistor commute le moteur.

La diode est là pour le moment où le moteur s'arrête. Son bobinage continue de pousser du courant pendant un instant, et sans issue, ce courant finit par abîmer le transistor. La 1N4007 lui offre un chemin. Montez-la avec la bague du côté positif.

Jetez un œil à la fiche technique de votre transistor avant de le souder. Le P2N2222A et le 2N2222A courant se présentent dans le même boîtier, avec l'émetteur et le collecteur inversés.

## Cassez-le avant que le vrai ne le fasse

Arrêtez la simulation, supprimez l'un de ces fils sur le canevas et appuyez de nouveau sur **Run** :

| À retirer | Ce qui se passe |
|---|---|
| Le fil de la résistance de 470 ohms à la base | La pompe reste immobile, le niveau ne monte pas, et l'alarme retentit |
| Le fil d'alimentation de la pompe | La même alarme, à cause d'une autre panne |
| Le fil ECHO du capteur, broche 19 | L'alarme retentit, et la pompe ne tourne pas à l'aveugle |

## Ajoutez un écran

Une LED qui clignote vous dit que quelque chose ne va pas, mais pas grand-chose de plus. Nous avons demandé à l'assistant Velxio, un agent IA qui travaille sur votre projet ouvert, un petit écran :

```text
Add an OLED screen on SDA 21 and SCL 22 that shows the water level in percent,
a bar, and the word ALARM when the pump has stopped by itself.
```

![Velxio après la demande : le réservoir d'eau dans le 3D World avec un petit écran OLED à côté de la carte, le circuit, et l'assistant avec les lignes que la vraie carte devrait afficher](/blog/blog-shots/projects/water-tank-3d/assistant.webp)

Il a ajouté l'OLED au circuit, l'a câblé, a écrit le code correspondant, puis a laissé la pompe tourner à sec pour s'assurer que le mot ALARM s'affichait bien. L'écran est aussi apparu sur la table du modèle 3D, à côté de la carte, ce que nous n'avions pas demandé.

Pour demander vos propres modifications, ouvrez le panneau de l'assistant dans l'éditeur et choisissez **Auto** dans la zone de message. **Auto** fait partie du plan Maker et au-dessus. Un compte gratuit dispose de **Ask**, qui explique le projet, et de **Plan**, qui vous donne les étapes à faire à la main. Si vous travaillez avec Claude ou Codex, le plan Pro vous permet de [les connecter à Velxio](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects).

Si vous avez besoin d'un modèle pour un cours, une foire scientifique ou un devoir universitaire, celui-ci est une bonne base. L'assistant peut aussi construire des 3D Worlds, vous pouvez donc demander un second réservoir, ou une installation différente autour de votre propre circuit.

Quelque chose à essayer vous-même : réglez `STOP_FILL` à 41, ouvrez le robinet et comptez combien de fois la pompe démarre en une minute. Vous verrez pourquoi les deux limites sont si éloignées. Et comme l'ESP32 a le Wi-Fi, une bonne étape suivante consiste à envoyer l'alarme sur votre téléphone via MQTT.

## Si vous le construisez pour de vrai

- Notre pompe est environ deux fois plus rapide qu'une petite pompe réelle, et elle ajoute 9 % du réservoir chaque seconde. Avec une pompe plus lente ou un réservoir plus grand, augmentez `MUST_RISE_IN` jusqu'à ce qu'un remplissage normal ne déclenche plus l'alarme.
- Gardez le capteur à l'écart du tuyau. Les vagues et la mousse dispersent le son.
- Placez la carte et tous les branchements plus haut que le niveau que l'eau peut atteindre.
- Si l'ESP32 redémarre au démarrage de la pompe, alimentez la pompe avec sa propre alimentation 5 V et reliez les deux masses.
