---
author: Velxio
pubDatetime: 2026-06-14T05:02:33Z
title: "Lire des capteurs analogiques sur Raspberry Pi Pico avec Velxio"
translationKey: example-pico-adc-read
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - adc
  - lecture-analogique
  - capteur-de-température
  - potentiomètre
  - arduino
  - débutant
description: "Un tutoriel pour débutants sur l'utilisation du convertisseur analogique-numérique (ADC) du Raspberry Pi Pico pour lire des entrées analogiques et le capteur de température interne, avec des explications sur le circuit et le code."
ogImage: "/blog/blog-shots/examples/pico-adc-read/circuit-2026-12.webp"
---
## Introduction

Bienvenue dans un nouveau tutoriel pratique sur le blog Velxio ! Aujourd'hui, nous plongeons dans le **convertisseur analogique-numérique (ADC) du Raspberry Pi Pico**. Le Pico est une carte puissante et l'une de ses fonctionnalités les plus intéressantes est la capacité de lire des tensions analogiques, ce qui est parfait pour les capteurs, les potentiomètres, etc. Dans cet exemple, nous lirons deux potentiomètres, nous verrons ce que donne une entrée analogique à laquelle rien n'est connecté, et nous apprendrons à lire le capteur de température interne. Tout cela s'exécute directement dans votre navigateur avec la simulation précise SPICE de Velxio.

![Schéma du circuit de lecture ADC du Pico sur le simulateur Velxio](/blog/blog-shots/examples/pico-adc-read/circuit-2026-12.webp)

## Présentation du Circuit

Examinons le circuit. Nous avons un Raspberry Pi Pico connecté à deux potentiomètres.

### Composants

- **Raspberry Pi Pico** : Le cerveau de l'opération.
- **Potentiomètre A0** (pot-a0) : Connecté à GPIO26 (A0). Sa broche de sortie (SIG) va à A0, VCC à 3,3 V et GND à la masse.
- **Potentiomètre A1** (pot-a1) : Connecté à GPIO27 (A1). Même câblage : SIG à A1, VCC à 3,3 V, GND à la masse.

### Détails du Câblage

- **A0 (GP26)** est connecté à la broche SIG de pot-a0 via un fil bleu (`#4488ff`).
- **A1 (GP27)** est connecté à la broche SIG de pot-a1 via un fil vert (`#44cc44`).
- **A2 (GP28)** n'est connecté à rien, même si le sketch le lit aussi.
- Les deux potentiomètres partagent le rail 3,3 V (fils rouges) et la masse (fils noirs) du Pico.

Remarque : Les broches ADC du Pico supportent le 3,3 V, nous utilisons donc l'alimentation 3,3 V. Les potentiomètres agissent comme des diviseurs de tension, fournissant une tension variable de 0 à 3,3 V à leur broche de sortie.

## Explication du Code

Examinons maintenant le code. Il est écrit en C++ de style Arduino pour le Raspberry Pi Pico.

```cpp
// Raspberry Pi Pico — ADC Read Test
// Reads analog values from A0-A2 (GPIO26-28) and the internal temp sensor

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("=== Pico ADC Read ===");
  Serial.println("A0=GP26  A1=GP27  A2=GP28  Temp=internal");
  Serial.println("12-bit resolution (0-4095), 3.3V ref");
  Serial.println();

  analogReadResolution(12);
}

void loop() {
  int a0 = analogRead(A0);
  int a1 = analogRead(A1);
  int a2 = analogRead(A2);

  // Internal temperature sensor on channel 4
  // T = 27 - (V - 0.706) / 0.001721
  int tempRaw = analogRead(A3);  // Channel 4 mapped to A3 by Pico core
  float voltage = tempRaw * 3.3f / 4095.0f;
  float tempC = 27.0f - (voltage - 0.706f) / 0.001721f;

  Serial.print("A0: ");
  Serial.print(a0);
  Serial.print("  A1: ");
  Serial.print(a1);
  Serial.print("  A2: ");
  Serial.print(a2);
  Serial.print("  Temp: ");
  Serial.print(tempC, 1);
  Serial.println(" C");

  delay(1000);
}
```

### Points Clés

- **`analogReadResolution(12)`** : Demande à `analogRead()` de renvoyer les 12 bits de l'ADC du Pico (0-4095). Sans cette ligne, le cœur Arduino du Pico ne renvoie que 10 bits (0-1023).
- **`analogRead(A0)`** : Lit la tension sur GPIO26 (A0). Le cœur du Pico mappe A0 sur GPIO26, A1 sur GPIO27, A2 sur GPIO28 et A3 sur GPIO29. D'après le commentaire du sketch, A3 serait le capteur de température, mais ce n'est pas le cas : sur la carte Pico, GPIO29 mesure la tension d'alimentation (VSYS divisée par trois).
- **Calcul de la Température** : Le capteur interne produit une tension qui baisse quand la puce chauffe. La formule `T = 27 - (V - 0.706) / 0.001721` convertit la tension en degrés Celsius. La constante 0,706 V est la tension à 27 °C et 0,001721 V/°C est la pente. Dans ce sketch, la formule reçoit la tension de A3 et non celle du capteur : la température affichée n'a donc aucun sens. Pour lire le vrai capteur, qui se trouve sur le canal 4 de l'ADC, remplacez les trois lignes qui calculent `tempRaw`, `voltage` et `tempC` par celle-ci : `float tempC = analogReadTemp();`.
- **Sortie Série** : Les résultats sont imprimés chaque seconde.

Quand vous lancez le sketch, le Moniteur Série affiche ceci :

```text
=== Pico ADC Read ===
A0=GP26  A1=GP27  A2=GP28  Temp=internal
12-bit resolution (0-4095), 3.3V ref

A0: 0  A1: 0  A2: 2048  Temp: -521.8 C
A0: 0  A1: 0  A2: 2048  Temp: -521.8 C
```

Les deux potentiomètres démarrent à zéro. Tournez-en un à la souris pendant la simulation : son nombre monte jusqu'à 4095. A2 reste à 2048, car rien n'y est connecté. Les -521.8 C sont la température erronée expliquée plus haut : avec `analogReadTemp()`, vous obtenez environ 27 C.

## Concepts Clés

- **Résolution de l'ADC** : L'ADC du Pico est de 12 bits, ce qui signifie qu'il peut représenter 4096 niveaux de tension discrets (0 à 4095). La tension de référence est de 3,3 V, donc chaque pas représente environ 0,8 mV.
- **Analogique vs Numérique** : Les potentiomètres fournissent une tension qui varie de façon continue ; l'ADC la convertit en une valeur numérique.
- **Capteur de Température Interne** : Une fonctionnalité pratique pour surveiller la température de la puce sans composants externes.
- **Diviseur de Tension** : Le potentiomètre agit comme un diviseur de tension, fournissant une fraction de la tension d'alimentation.

## Pièges Courants et Conseils de Dépannage

- **Mauvais Mappage des Broches** : Rappelez-vous que A0 est GPIO26, A1 est GPIO27 et A2 est GPIO28. Le capteur de température interne n'est relié à aucune broche : lisez-le avec `analogReadTemp()`, pas avec `analogRead(A3)`.
- **Broches Flottantes** : Si la broche de sortie d'un potentiomètre est déconnectée, la lecture ADC peut être aléatoire. Assurez-vous toujours d'une connexion solide. Dans ce circuit, A2 est une broche flottante : Velxio affiche toujours 2048, mais sur une vraie carte, le nombre varie sans cesse.
- **Moniteur Série** : Il s'ouvre tout seul quand vous lancez le sketch, et l'icône d'écran au-dessus du canevas (**Afficher/Masquer le moniteur série**) l'affiche ou le masque. Le sketch écrit à 115200 bauds : laissez la vitesse du moniteur sur **Auto** ou choisissez 115200.
- **Lectures Bloquées à 0** : A0 et A1 affichent 0 tant que vous n'avez pas tourné les potentiomètres. Un zéro juste après le lancement n'est donc pas une erreur de câblage.

## Extensions Suggérées

- **Ajouter un Troisième Potentiomètre** : Câblez un troisième potentiomètre à GPIO28 (A2), avec VCC à 3,3 V et GND à la masse. Le sketch lit et affiche déjà A2 : le code ne change pas.
- **Allumer la LED de la Carte** : Ajoutez `pinMode(LED_BUILTIN, OUTPUT);` dans `setup()` et `digitalWrite(LED_BUILTIN, a0 > 2048);` dans `loop()`, après les lectures. La LED intégrée au Pico (GP25) s'allume quand le premier potentiomètre dépasse la moitié de sa course.
- **Afficher les Volts** : Affichez `a0 * 3.3f / 4095.0f` à côté de la première lecture pour voir la tension à la broche de sortie, de 0 à 3,3 V.
- **Utiliser des Capteurs Externes** : Remplacez les potentiomètres par un capteur de lumière et un capteur de température. Le sélecteur de composants propose les deux avec une sortie analogique : reliez AO du **Photoresistor Sensor** et OUT du **NTC Temperature Sensor** là où se trouvaient les broches SIG, et le même sketch les lit.

## Essayez par Vous-Même !

Prêt à expérimenter ? Ouvrez l'exemple en direct dans Velxio et commencez à modifier le circuit ou le code. Cliquez sur le lien ci-dessous pour lancer la simulation directement dans votre navigateur.

[**Lancer l'exemple de lecture ADC du Pico sur Velxio**](https://velxio.dev/examples/pico-adc-read)

Bon bricolage !
