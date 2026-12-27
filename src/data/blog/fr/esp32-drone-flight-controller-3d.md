---
author: Velxio
pubDatetime: 2027-01-01T12:00:00Z
title: "Un drone que vous pouvez écraser autant que vous voulez : tout son contrôleur de vol dans un seul croquis ESP32"
translationKey: esp32-drone-flight-controller-3d
featured: false
draft: false
tags:
  - robot
  - esp32
  - capteurs
  - dfrobot
  - simulation
  - arduino
ogImage: "/blog/blog-shots/projects/esp32-drone-3d/hero.webp"
description: "Un quadricoptère dont tout le contrôleur de vol tient dans un seul croquis ESP32, qui vole dans une pièce simulée. Nous expliquons comment il trouve son équilibre, comment les boucles de contrôle travaillent ensemble et quels gains modifier quand vous voulez le voir peiner."
---

<video src="/blog/blog-shots/projects/esp32-drone-3d/stack.mp4" poster="/blog/blog-shots/projects/esp32-drone-3d/stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="Une même simulation vue deux fois. En haut, le Monde 3D : un petit quadricoptère décolle de sa plateforme et vole le long des murs d'une pièce au sol en bois. En bas, le circuit : un ESP32, quatre moteurs avec leurs transistors et diodes, un MPU-6050 et trois capteurs à ultrasons, avec le moniteur série qui affiche la hauteur, le roulis et le tangage" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Quiconque a réglé un petit drone connaît la routine. Vous changez un nombre, chargez la batterie, décollez, tapez quelque chose et partez chercher une autre hélice. Puis vous recommencez avec un nombre un peu plus petit.

Celui-ci, vous pouvez l'écraser tout l'après-midi. C'est un quadricoptère équipé d'un ESP32 dont le contrôleur de vol tient dans un seul croquis, et il vole dans une pièce simulée, si bien qu'une mauvaise idée ne vous coûte qu'un clic.

Le projet tourne dans Velxio, une application web qui simule l'électronique dans le navigateur. En bas, dans la vidéo, se trouve le circuit : l'ESP32, quatre moteurs, un capteur de mouvement et trois capteurs à ultrasons. En haut se trouve son **Monde 3D**, une pièce de 4 x 3 m. Le Monde regarde la puissance que reçoit chaque moteur, calcule comment se déplacerait un drone de 95 g et indique aux capteurs ce qu'ils mesureraient. Il n'aide en rien le drone. Si le croquis se trompe, il tape le mur.

C'est ce que nous avions en tête quand nous avons ajouté la 3D à Velxio. Nous voulions aller un pas au-delà du circuit et atteindre la machine qu'il contrôle, y compris celles qui coûtent cher à casser. Si vous étudiez les systèmes de contrôle, un drone comme celui-ci vous permet de vous entraîner avant d'approcher le laboratoire.

[Ouvrez le drone](https://velxio.dev/example/esp32-quadcopter-room-3d?utm_source=blog&utm_campaign=drone-3d) et laissez-le voler pendant votre lecture. Vous n'avez pas besoin de compte.

## Table des matières

## Décoller

1. Ouvrez le projet et appuyez sur **Run**, le triangle vert de la barre d'outils en haut. La première compilation pour l'ESP32 peut prendre une minute ou plus.
2. Au bout de trois secondes environ, les hélices démarrent. Le drone monte à 90 cm, fait deux tours le long des murs et se pose sur sa plateforme. Puis il recommence tout.
3. Dans le panneau en haut à droite du Monde, appuyez sur **Gust** pour lui donner une poussée et voir comment il se rétablit. **Sensors** dessine les faisceaux des trois capteurs à ultrasons.
4. S'il s'écrase, appuyez sur **Reset drone**.

Voici les composants :

| Composant | Broches ESP32 | Rôle |
|---|---|---|
| Quatre moteurs DC, chacun avec un MOSFET 2N7000 et une diode 1N4007 | 16, 17, 18, 19 | Avant gauche, avant droit, arrière gauche, arrière droit |
| DFRobot MPU-6050 (SEN0142) | SDA 21, SCL 22 | Vitesses de rotation et accélération |
| Trois DFRobot URM09 (SEN0388) | 25, 26, 27 | Distance vers le bas, vers l'avant et vers la gauche |

## Ce que fait le croquis 230 fois par seconde

Un quadricoptère tombe du ciel tout seul. Pour rester en l'air, il doit corriger sa position en permanence, et ce croquis le fait environ 230 fois par seconde. À chaque tour, il calcule l'inclinaison du drone, décide de l'inclinaison qu'il devrait avoir et règle les quatre moteurs.

### Découvrir où est le haut

Il y a deux capteurs pour cela, et aucun n'est suffisant seul. Le gyroscope indique à quelle vitesse le drone tourne. Si vous additionnez cela, vous obtenez l'angle, mais les petites erreurs s'additionnent aussi, et au bout d'un moment il est faux. L'accéléromètre ressent la gravité, il sait donc où est le bas, jusqu'à ce que le drone accélère et qu'il ressente cela aussi.

Ensemble, ils fonctionnent bien. Le croquis suit le gyroscope et laisse l'accéléromètre le corriger un tout petit peu à chaque fois :

```cpp
roll += gx * dt; pitch += gy * dt; yaw += gz * dt;
float g = sqrtf(ax * ax + ay * ay + az * az);
if (g > 0.85f && g < 1.15f) {
  float k = mode == IDLE ? 0.05f : 0.001f;
  roll += k * (atan2f(ay, az) - roll);
  pitch += k * (atan2f(-ax, az) - pitch);
}
```

C'est ce qu'on appelle un filtre complémentaire. Le `if` écarte l'accéléromètre quand il lit beaucoup plus ou beaucoup moins que 1 g, car il ressent alors autre chose que la gravité.

Le gyroscope lit aussi un peu quand rien ne bouge. Le croquis mesure cela avant chaque décollage, avec le drone immobile sur sa plateforme, et le soustrait pendant le vol.

### Décider comment s'incliner

Un drone se déplace latéralement en s'inclinant. Donc pour rester à 75 cm d'un mur, le croquis a besoin d'un angle, pour obtenir cet angle il a besoin d'une vitesse de rotation, et ainsi de suite. Chaque étape est un contrôleur simple qui transmet son résultat au suivant :

| Boucle | Lit | Décide |
|---|---|---|
| Position | Distance aux murs | De combien s'incliner, au maximum 4,5 degrés |
| Angle | L'assiette | À quelle vitesse tourner |
| Vitesse | Le gyroscope | La différence entre les moteurs |
| Hauteur | Le capteur qui regarde vers le bas | La poussée que partagent les quatre |

Cette disposition s'appelle une cascade. Si vous devez en régler une, commencez par l'intérieur. Réglez d'abord la boucle de vitesse, puis l'angle, et gardez la position pour la fin.

### Répartir le travail entre quatre moteurs

Un quadricoptère n'a ni gouvernail ni volets. Tout ce qu'il peut faire, c'est faire tourner certaines hélices plus vite que d'autres. Si celles de gauche accélèrent, il roule vers la droite. Si celles de l'arrière accélèrent, le nez pique. Pour tourner, il accélère les deux hélices qui tournent dans un sens et ralentit les deux autres. Dans le code, tout cela devient une somme par moteur :

```cpp
float mix[4] = { thrust + r - p + y, thrust - r - p - y, thrust + r + p - y, thrust - r + p + y };
for (int i = 0; i < 4; i++) duty[i] = sqrtf(constrain(mix[i], 0.0f, 1.0f));
```

La racine carrée paraît étrange au premier abord. La poussée d'une hélice croît avec le carré de sa vitesse, et la racine annule cela. Ainsi, les gains fonctionnent de la même manière quand le drone est en vol stationnaire et quand il monte.

<video src="/blog/blog-shots/projects/esp32-drone-3d/room.mp4" poster="/blog/blog-shots/projects/esp32-drone-3d/room-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="La caméra de suivi derrière le quadricoptère : il passe devant une table et le long du mur de la pièce, se stabilise et tourne à droite dans le coin" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

## La fonction qui le ferait s'écraser

Si vous avez utilisé un capteur à ultrasons avec Arduino, vous avez utilisé `pulseIn()`. Elle attend l'écho, et c'est un problème ici. Avec un mur à 2 m, l'attente est de 12 ms, et pendant ces 12 ms personne ne pilote le drone.

Les échos sont donc chronométrés avec une interruption. Elle note quand l'impulsion commence et quand elle se termine, et la boucle de contrôle n'a jamais besoin de s'arrêter :

```cpp
void IRAM_ATTR onEcho(void *arg) {
  int i = *(int *)arg;
  if (digitalRead(SONAR[i])) {
    echoRise[i] = micros();
  } else if (echoRise[i]) {
    echoMicros[i] = micros() - echoRise[i];
    echoReady[i] = true;
  }
}
```

Les trois capteurs passent à tour de rôle, un toutes les 15 ms, pour ne pas s'entendre entre eux. Cela vaut la peine de s'en souvenir pour tout projet qui doit faire autre chose pendant qu'il mesure.

## Maintenant, faites pire

Les deux gains les plus importants sont en haut du croquis :

```cpp
const float K_ANGLE = 5.0, K_RATE = 0.0147;
```

Voici quelques modifications pour commencer. Après chacune, appuyez sur **Run** puis sur **Gust** :

- Doublez `K_RATE`. Essayez ensuite un quart de la valeur d'origine, et comparez combien de temps le drone met à se calmer.
- Mettez `KI_Z` à zéro et baissez `HOVER` de 0,506 à 0,45. Sans ce terme, la boucle de hauteur ne peut pas compenser un `HOVER` erroné.
- Changez `WALL` de 0,75 à 0,5, et il volera plus près des murs.

Le moniteur série affiche la hauteur, les angles et deux distances deux fois par seconde, vous pouvez donc aussi comparer les nombres.

## Donnez-lui une autre mission

Pour le dernier test, nous avons laissé le code tranquille et demandé à l'assistant Velxio, un agent IA qui travaille sur votre projet ouvert :

```text
Change the mission: fly one lap at 90 cm, hover for five seconds
in front of the last wall, then fly the second lap at 60 cm and land.
```

![Velxio après la demande : le quadricoptère sur son second tour plus bas dans le Monde 3D, le moniteur série avec des hauteurs proches de 0,60 m, et l'assistant décrivant le nouvel état de vol stationnaire](/blog/blog-shots/projects/esp32-drone-3d/assistant.webp)

Sa première tentative n'a même pas compilé. Il avait appelé le nouvel état `HOVER`, et le croquis utilisait déjà ce nom pour la puissance qui maintient le drone en l'air. Il a lu l'erreur, renommé l'état et réessayé. Sur l'image, le drone est sur son second tour, à environ 60 cm.

Pour lui donner votre propre mission, ouvrez le panneau de l'assistant dans l'éditeur, choisissez **Auto** dans la zone de message et décrivez le vol. **Auto** fait partie du plan Maker et au-dessus. Avec un compte gratuit, **Ask** peut expliquer n'importe quelle ligne du contrôleur de vol, et **Plan** vous donne les étapes pour le modifier vous-même. Sur le plan Pro, vous pouvez aussi [travailler depuis Claude ou Codex](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects).

## Avant de faire voler un vrai

N'envoyez pas ce croquis sur un vrai drone et ne le lancez pas en l'air. Il est conçu pour apprendre comment fonctionne un contrôleur de vol, et un vrai en a besoin de quelques choses de plus :

- **Des transistors plus gros.** Le 2N7000 du circuit est prévu pour environ 200 mA. De vrais moteurs de cette taille demandent des MOSFET pour plusieurs ampères qui s'ouvrent complètement à 3,3 V.
- **Un moyen de l'arrêter.** Ajoutez un interrupteur ou une liaison radio qui coupe les moteurs, et faites en sorte que le croquis les coupe aussi quand le drone bascule.
- **Quelque chose de souple sous le capteur de mouvement.** Les hélices font tout vibrer, et notre simulation ne tient pas compte de ça. Vous devrez probablement baisser les gains.
- **De la prudence.** Testez d'abord sans hélices, puis avec le drone attaché et les yeux protégés.

La première valeur à chercher est `HOVER`, la part de la poussée maximale qui porte le poids. Elle vaut 0,506 pour le nôtre. Le vôtre sera différent.

L'assistant peut aussi construire des mondes 3D, donc votre prochain projet n'a pas besoin d'être un drone. Si vous aimeriez piloter ce genre de machine à la main, nous avons [un F450 avec sa propre radio](https://velxio.dev/example/arduino-f450-drone-radio-3d?utm_source=blog&utm_campaign=drone-3d), avec une carte comme télécommande et une autre en l'air. Et si vous préférez les robots qui restent au sol, lisez l'article sur [l'araignée et le chien qui ne voulait pas tomber](/blog/posts/robot-dog-and-spider-walking-gaits-3d/), ou [construisez un monde 3D pour votre propre circuit](/blog/posts/build-your-own-3d-world/).
