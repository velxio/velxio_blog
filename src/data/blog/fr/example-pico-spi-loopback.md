---
author: Velxio
pubDatetime: 2026-06-13T05:02:50Z
title: "Pico SPI Loopback : testez la communication série de votre RP2040"
translationKey: example-pico-spi-loopback
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - spi
  - loopback
  - communication
  - arduino
description: "Un guide pas à pas pour construire et tester une boucle de retour SPI sur le Raspberry Pi Pico à l'aide du simulateur en ligne de Velxio. Inclut le câblage du circuit, l'explication du code et des conseils de débogage."
ogImage: "/blog/blog-shots/examples/pico-spi-loopback/circuit-2026-12.webp"
---
## Introduction

Le SPI (Serial Peripheral Interface) est un protocole de communication série synchrone largement utilisé pour connecter des microcontrôleurs à des capteurs, des écrans et d'autres périphériques. Dans ce tutoriel, nous allons construire un simple test de boucle de retour SPI sur le Raspberry Pi Pico en utilisant le simulateur en ligne Velxio. Le Pico enverra cinq octets via SPI0, et un seul fil, de sa broche MOSI à sa broche MISO, lui renverra chacun d'eux aussitôt. C'est un excellent moyen de vérifier que votre matériel SPI et votre câblage fonctionnent correctement avant de passer à des projets plus complexes.

![Schéma du circuit pico-spi-loopback sur le canevas du simulateur Velxio](/blog/blog-shots/examples/pico-spi-loopback/circuit-2026-12.webp)

## Présentation du circuit

Examinons les composants et le câblage de ce circuit.

### Composants

- **Raspberry Pi Pico** (le cerveau de l'opération)
- **Un fil de connexion**, orange dans le simulateur, qui relie la broche MOSI (GP19) à la broche MISO (GP16)

### Câblage

Les broches SPI0 du Pico sont mappées comme suit :
- **MOSI (Master Out Slave In)** : GP19, broche physique 25 (SPI0 TX sur le brochage du Pico)
- **MISO (Master In Slave Out)** : GP16, broche physique 21 (SPI0 RX)
- **SCK (Serial Clock)** : GP18, broche physique 24, non connectée dans ce test
- **CS (Chip Select)** : GP17, broche physique 22, non utilisée dans ce test de boucle de retour

Il n'y a qu'un seul fil à connecter : l'orange (`#ff8800`), de GP19 à GP16. Les deux extrémités sont sur la même carte : le circuit n'a besoin de rien d'autre, pas même d'un fil de masse.

Cette configuration simple ferme la boucle : tout ce que le Pico envoie sur MOSI lui revient aussitôt sur MISO.

## Explication du code

Voici le sketch Arduino complet pour le Pico :

```cpp
// Raspberry Pi Pico — SPI Loopback Test
// Sends bytes over SPI0 and reads the loopback response
// Default SPI0 pins: MISO=GP16, MOSI=GP19, SCK=GP18, CS=GP17

#include <SPI.h>

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("=== Pico SPI Loopback Test ===");
  Serial.println("SPI0: MISO=GP16, MOSI=GP19, SCK=GP18");
  Serial.println();

  SPI.begin();
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE0));

  // Send test bytes
  byte testBytes[] = {0x55, 0xAA, 0xFF, 0x00, 0x42};
  int count = sizeof(testBytes);

  Serial.println("Sending bytes and reading loopback:");
  for (int i = 0; i < count; i++) {
    byte rxByte = SPI.transfer(testBytes[i]);
    Serial.print("  TX: 0x");
    if (testBytes[i] < 16) Serial.print('0');
    Serial.print(testBytes[i], HEX);
    Serial.print("  RX: 0x");
    if (rxByte < 16) Serial.print('0');
    Serial.print(rxByte, HEX);
    Serial.print("  ");
    Serial.println(rxByte == testBytes[i] ? "MATCH" : "DIFFER");
  }

  SPI.endTransaction();
  Serial.println();
  Serial.println("SPI test complete.");
}

void loop() {
  delay(10000);
}
```

### Comment ça fonctionne

1. **Configuration série** : Nous démarrons la communication série à 115200 bauds pour afficher les résultats dans le moniteur série.
2. **Initialisation SPI** : `SPI.begin()` initialise le périphérique SPI0. `SPI.beginTransaction()` configure le bus avec une vitesse d'horloge de 1 MHz, un ordre des données MSB en premier, et le mode SPI 0 (CPOL=0, CPHA=0).
3. **Données de test** : Nous définissons un tableau de cinq octets de test : `0x55`, `0xAA`, `0xFF`, `0x00` et `0x42`. Ceux-ci couvrent des bits alternés, tous à 1, tous à 0, et un motif mixte.
4. **Transfert en boucle** : Pour chaque octet, nous appelons `SPI.transfer()`. La fonction envoie un octet sur MOSI et en reçoit un sur MISO en même temps. Comme le fil relie les deux broches, l'octet reçu devrait correspondre à l'octet envoyé.
5. **Affichage des résultats** : Le sketch affiche les octets transmis (TX) et reçus (RX) en hexadécimal, ainsi qu'un statut "MATCH" ou "DIFFER".
6. **Nettoyage** : `SPI.endTransaction()` libère le bus SPI.

Quand vous lancez le sketch, le moniteur série affiche ceci :

```text
=== Pico SPI Loopback Test ===
SPI0: MISO=GP16, MOSI=GP19, SCK=GP18

Sending bytes and reading loopback:
  TX: 0x55  RX: 0x55  MATCH
  TX: 0xAA  RX: 0xAA  MATCH
  TX: 0xFF  RX: 0xFF  MATCH
  TX: 0x00  RX: 0x00  MATCH
  TX: 0x42  RX: 0x42  MATCH

SPI test complete.
```

## Concepts clés

- **Protocole SPI** : Le SPI est un protocole synchrone full-duplex avec un maître (le Pico) et un ou plusieurs esclaves. Il utilise quatre fils : MOSI, MISO, SCK et CS (chip select). Dans ce test de boucle de retour, seuls MOSI et MISO sont câblés : le Pico sort toujours son horloge sur GP18, mais il n'y a pas d'autre puce pour s'en servir, ni rien à sélectionner.
- **Boucle de retour** : Connecter MOSI à MISO permet au maître de recevoir ses propres données transmises. C'est un test courant pour vérifier que le matériel SPI et le câblage sont fonctionnels.
- **Modes SPI** : Le mode (0, 1, 2 ou 3) définit la polarité et la phase de l'horloge. Le mode 0 (CPOL=0, CPHA=0) est le plus courant.
- **Débit en bauds** : Le débit en bauds du moniteur série (115200) doit correspondre au réglage `Serial.begin()` du sketch.

## Pièges courants et conseils de débogage

- **Mauvais mappage des broches** : Le sketch ne configure pas les broches SPI, donc `SPI.begin()` utilise celles par défaut du Pico : GP19 pour MOSI et GP16 pour MISO. Sur la carte, GP18, GND et GP17 se trouvent entre les deux : comptez les broches avant de connecter le fil. Dans Velxio, laissez la souris sur une broche pour voir son nom.
- **Masse manquante** : Ce circuit n'a pas besoin de fil de masse, car les deux broches sont sur la même carte. Dès que vous connectez un autre appareil, reliez sa broche GND à celle du Pico : sans masse commune, l'un ne peut pas lire l'autre de façon fiable.
- **Le moniteur série n'affiche rien** : Le moniteur série s'ouvre tout seul quand vous lancez le sketch, et l'icône d'écran au-dessus du canevas (**Afficher/Masquer le moniteur série**) l'affiche ou le masque. Le sketch écrit à 115200 bauds : laissez la vitesse du moniteur sur **Auto** ou choisissez 115200.
- **L'affichage s'arrête après le test** : Le test ne s'exécute qu'une fois. Les octets sont envoyés dans `setup()`, et `loop()` ne fait qu'attendre. Arrêtez la simulation et relancez-la pour refaire le test.
- **La boucle de retour ne fonctionne pas** : Si une ligne indique DIFFER, le fil ne relie pas GP19 à GP16. Quand rien n'est connecté à MISO, Velxio lit 0xFF pour chaque octet : seule la ligne 0xFF indique MATCH, et par hasard. Dans ce cas, un vrai Pico lit généralement 0x00, car ses broches démarrent avec leur résistance de pull-down interne activée, et c'est alors la ligne 0x00 qui correspond par hasard.

## Extensions suggérées

- **Couper la boucle** : Arrêtez la simulation, cliquez sur le fil, supprimez-le et relancez le sketch. Quatre des cinq lignes indiquent maintenant DIFFER : voilà à quoi ressemble une ligne MISO coupée.
- **Utiliser un mode SPI différent** : Remplacez `SPI_MODE0` par `SPI_MODE1`, `SPI_MODE2` ou `SPI_MODE3`. Les cinq lignes indiquent toujours MATCH, car le Pico envoie et lit avec la même horloge. Le mode compte dès qu'une autre puce est sur le bus, puisque les deux doivent utiliser le même.
- **Augmenter la vitesse d'horloge** : Remplacez `1000000` par `8000000` (8 MHz) ou `16000000` (16 MHz). Avec un fil aussi court, les octets devraient toujours correspondre.
- **Envoyer vos propres octets** : Ajoutez des valeurs à `testBytes`. La boucle `for` les envoie aussi, car `count` est calculé avec `sizeof(testBytes)`.
- **Interfacer avec un véritable périphérique SPI** : Remplacez la boucle de retour par un capteur SPI (par exemple, un capteur de température) et lisez ses données.

## Essayez par vous-même

Prêt à construire ce projet ? Ouvrez l'exemple en direct dans Velxio et commencez à expérimenter :

[**Ouvrir Pico SPI Loopback dans Velxio**](https://velxio.dev/examples/pico-spi-loopback)

Utilisez la barre d'outils de l'éditeur Velxio pour compiler et exécuter le code, et ouvrez le moniteur série pour voir les résultats. La barre d'outils du canevas vous permet de zoomer et de faire un panoramique sur le circuit. Si vous devez ajouter des composants, utilisez le sélecteur de composants.

![Barre d'outils de l'éditeur Velxio avec les commandes de compilation et d'exécution](/blog/blog-shots/static/editor-toolbar.webp)

![Barre d'outils du canevas Velxio au-dessus de la fenêtre de simulation](/blog/blog-shots/static/canvas-toolbar.webp)

![Fenêtre modale du sélecteur de composants Velxio parcourant les pièces par catégorie](/blog/blog-shots/static/component-picker.webp)

Bon montage !
