---
author: Velxio
pubDatetime: 2026-06-10T05:02:37Z
title: "Scanner I2C Pico : Trouver des périphériques sur le bus"
translationKey: example-pico-i2c-scanner
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - scanner
  - arduino
  - communication
  - simulation
description: "Un guide pas à pas pour créer un scanner I2C sur le Raspberry Pi Pico avec Velxio. Inclut le câblage du circuit, l'explication du code et des conseils de débogage."
ogImage: "/blog/blog-shots/examples/pico-i2c-scanner/circuit-2026-12.webp"
---
## Introduction

I2C (Inter-Integrated Circuit) est un protocole de communication populaire qui permet aux microcontrôleurs de dialoguer avec des capteurs, des écrans et d'autres périphériques en utilisant seulement deux fils : SDA (données) et SCL (horloge). Mais lors du prototypage, on ne connaît souvent pas l'adresse exacte d'un nouveau périphérique I2C. C'est là qu'un scanner I2C devient utile. Il sonde toutes les adresses possibles sur le bus et rapporte celles qui répondent.

Dans ce tutoriel, nous allons construire un scanner I2C pour le **Raspberry Pi Pico** en utilisant le simulateur en ligne **Velxio**. Vous apprendrez à brancher deux périphériques I2C sur le même bus, à écrire le code de balayage en Arduino C++ et à interpréter les résultats. Aucun matériel nécessaire, juste votre navigateur !

![Schéma du circuit du scanner I2C Pico sur le canevas du simulateur Velxio](/blog/blog-shots/examples/pico-i2c-scanner/circuit-2026-12.webp)

## Présentation du circuit

Notre circuit est minimal mais instructif. Un scanner a besoin de quelque chose à trouver, donc deux périphériques partagent le bus I2C :

- **Horloge DS3231 (rtc1)** : Un module d'horloge temps réel qui garde la date et l'heure. Son adresse I2C est toujours **0x68**.
- **EEPROM 24C01 (eeprom1)** : Une mémoire de 128 octets qui conserve ses données sans alimentation. Ses broches d'adresse A0, A1 et A2 sont reliées à GND, ce qui fixe son adresse à **0x50**. La broche WP (protection en écriture) est elle aussi reliée à GND, donc l'écriture est autorisée.

Les deux périphériques sont reliés aux quatre mêmes broches du Pico :

- **Fils bleus (SDA)** : de **GP4** à la broche SDA de chaque périphérique. Ils transportent les données.
- **Fils orange (SCL)** : de **GP5** à la broche SCL de chaque périphérique. Ils transportent le signal d'horloge.
- **Fils rouges (alimentation)** : de **3V3** à la broche VCC de chaque périphérique.
- **Fils noirs (masse)** : de **GND.1** à la broche GND de chaque périphérique. Quatre autres relient A0, A1, A2 et WP à la broche GND de l'EEPROM.

GP4 et GP5 sont les broches I2C par défaut du Pico, le code n'a donc pas besoin de les indiquer. Les lignes I2C ont aussi besoin de résistances de tirage, mais dans Velxio le bus fonctionne sans qu'on les dessine. Sur du matériel réel, les modules DS3231 ont déjà les leurs sur SDA et SCL, et l'EEPROM en profite puisqu'elle est sur les mêmes fils. Un 24C01 seul, sans le module, a besoin de résistances externes d'environ 4,7 kΩ.

Pour construire ce circuit dans Velxio :
1. Ouvrez le **sélecteur de composants** depuis la barre d'outils du canevas.
   ![Fenêtre modale du sélecteur de composants Velxio parcourant les pièces par catégorie](/blog/blog-shots/static/component-picker.webp)
2. Ajoutez une carte Raspberry Pi Pico.
3. Recherchez `DS3231` et ajoutez le **DS3231 RTC**.
4. Ajoutez un **Custom Chip** et choisissez **24C01 EEPROM (128 B)** dans la galerie qui s'ouvre.
5. Câblez-les comme décrit : GP4 → les deux broches SDA, GP5 → les deux broches SCL, 3V3 → les deux broches VCC, GND → les deux broches GND. Reliez ensuite A0, A1, A2 et WP de l'EEPROM à son GND.
6. Utilisez la **barre d'outils du canevas** pour zoomer et disposer les composants proprement.
   ![Barre d'outils du canevas Velxio au-dessus de la fenêtre de simulation](/blog/blog-shots/static/canvas-toolbar.webp)

## Explication du code

Plongeons maintenant dans le code. Ouvrez l'éditeur de code dans Velxio et collez le sketch suivant :

```cpp
// Raspberry Pi Pico — I2C Scanner
// Scans I2C bus (Wire / I2C0: SDA=GP4, SCL=GP5) for devices

#include <Wire.h>

void setup() {
  Serial.begin(115200);
  delay(500);
  Wire.begin(); // SDA=GP4, SCL=GP5 by default on Pico
  Serial.println("=== Pico I2C Scanner ===");
  Serial.println("Default I2C0: SDA=GP4, SCL=GP5");
  Serial.println();
}

void loop() {
  Serial.println("Scanning I2C bus...");
  int found = 0;

  for (byte addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    byte error = Wire.endTransmission();

    if (error == 0) {
      found++;
      Serial.print("  Device found at 0x");
      if (addr < 16) Serial.print("0");
      Serial.print(addr, HEX);

      // Identify known addresses
      switch (addr) {
        case 0x48: Serial.print(" (Temperature sensor)"); break;
        case 0x50: Serial.print(" (EEPROM)"); break;
        case 0x68: Serial.print(" (DS1307/DS3231 RTC)"); break;
        case 0x27: Serial.print(" (LCD backpack)"); break;
        case 0x3C: Serial.print(" (SSD1306 OLED)"); break;
        default: break;
      }
      Serial.println();
    }
  }

  Serial.print("Scan complete. Found ");
  Serial.print(found);
  Serial.println(" device(s).");
  Serial.println();
  delay(5000);
}
```

### Comment ça fonctionne

- **`Wire.begin()`** initialise le périphérique I2C sur les broches par défaut (GP4/GP5). Sur le Pico, cela configure I2C0.
- La **boucle `for`** parcourt les adresses 7 bits de 1 à 126 (0x01 à 0x7E). L'adresse 0 est réservée pour l'appel général, nous l'ignorons donc.
- Pour chaque adresse, nous appelons **`Wire.beginTransmission(addr)`** puis **`Wire.endTransmission()`**. La valeur de retour de `endTransmission()` est 0 si le périphérique a accusé réception, ou un code d'erreur non nul sinon.
- Si un périphérique répond, nous affichons son adresse au format hexadécimal. Le code inclut également une **instruction switch** qui étiquette certaines adresses courantes (par exemple, 0x50 pour une EEPROM). L'étiquette n'est qu'une supposition faite à partir de l'adresse : le DS1307 et le DS3231 utilisent tous deux 0x68, le code affiche donc les deux noms.
- À la fin de chaque balayage, le code affiche le nombre de périphériques trouvés, attend 5 secondes (**`delay(5000)`**) et recommence.

Pour compiler et exécuter, cliquez sur le bouton **Exécuter** dans la barre d'outils de l'éditeur.
![Barre d'outils de l'éditeur Velxio avec les contrôles de compilation et d'exécution](/blog/blog-shots/static/editor-toolbar.webp)

Le moniteur série affiche alors ceci, avec un nouveau balayage toutes les 5 secondes :

```text
=== Pico I2C Scanner ===
Default I2C0: SDA=GP4, SCL=GP5

Scanning I2C bus...
  Device found at 0x50 (EEPROM)
  Device found at 0x68 (DS1307/DS3231 RTC)
Scan complete. Found 2 device(s).
```

L'EEPROM est une puce personnalisée, et Velxio ne compile ces puces que si vous êtes connecté à un compte : sinon, le scanner n'affiche que l'horloge à l'adresse 0x68.

## Concepts clés

- **Protocole I2C** : Un bus de communication série, multi-maître, multi-esclave, à commutation de paquets et à signalisation asymétrique (non différentielle). Chaque périphérique possède une adresse unique.
- **Bibliothèque Wire** : La bibliothèque intégrée d'Arduino pour la communication I2C. Sur le Pico, elle utilise I2C0 par défaut.
- **Résistances de tirage** : Les lignes I2C nécessitent des résistances de tirage vers VCC. Le Pico dispose de résistances de tirage internes qui peuvent être activées, mais pour un fonctionnement fiable avec de nombreux périphériques, des résistances externes de 4,7 kΩ sont recommandées.
- **Adressage** : Les adresses 7 bits vont de 0x00 à 0x7F (127). Certaines adresses sont réservées (par exemple, 0x00 pour l'appel général).

## Pièges courants et conseils de débogage

- **Aucun périphérique trouvé ?** Vérifiez les fils des deux périphériques : VCC sur 3V3, GND sur GND, SDA sur GP4 et SCL sur GP5. Il est facile d'inverser SDA et SCL.
- **Un seul périphérique trouvé ?** Dans Velxio, connectez-vous à votre compte pour que l'EEPROM puisse être compilée, puis relancez l'exécution. Sur du matériel réel, vérifiez les fils du périphérique manquant et reliez toujours A0, A1 et A2 à GND ou à 3V3 au lieu de les laisser en l'air.
- **Mauvaises broches ?** Les broches I2C0 par défaut du Pico sont GP4 (SDA) et GP5 (SCL). Si vous utilisez des broches différentes, appelez `Wire.setSDA(pin)` et `Wire.setSCL(pin)` avant `Wire.begin()`.
- **Le moniteur série n'affiche rien ?** Assurez-vous que le débit en bauds correspond (115200 dans notre code). Dans Velxio, ouvrez le moniteur série depuis la barre d'outils.

## Extensions suggérées

- **Ajoutez un troisième périphérique** : Placez un OLED SSD1306 (celui à 4 broches) ou un capteur BMP280 sur le canevas, câblez ses broches SDA, SCL, VCC et GND comme celles des deux autres et voyez le scanner le détecter.
- **Changez l'adresse de l'EEPROM** : Déplacez le fil de A0 de GND vers 3V3 et relancez l'exécution. L'EEPROM répond maintenant à l'adresse 0x51, et sans étiquette, car le `switch` ne connaît que 0x50.
- **Balayez plusieurs bus** : Le Pico dispose de deux périphériques I2C (I2C0 et I2C1). Modifiez le code pour balayer les deux.
- **Affichez les résultats sur un LCD** : Au lieu du moniteur série, montrez les adresses trouvées sur un LCD 16x2.
- **Détection et configuration automatiques** : Une fois que vous connaissez l'adresse d'un périphérique, initialisez automatiquement sa bibliothèque.

## Essayez par vous-même !

Prêt à balayer le bus I2C ? Ouvrez l'exemple en direct dans Velxio et commencez à expérimenter :

[**Lancez le scanner I2C Pico sur Velxio**](https://velxio.dev/examples/pico-i2c-scanner)

Pas de téléchargement, pas de soudure — juste de la pure simulation. Modifiez le code, ajoutez de nouveaux composants et voyez les résultats instantanément. Bon balayage !
