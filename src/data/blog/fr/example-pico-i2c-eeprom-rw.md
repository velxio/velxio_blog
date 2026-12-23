---
author: Velxio
pubDatetime: 2026-06-12T05:02:44Z
title: "Lecture/Écriture EEPROM I2C sur Pico — Simulez une mémoire non volatile dans votre navigateur"
translationKey: example-pico-i2c-eeprom-rw
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - eeprom
  - arduino
  - simulation
  - embarqué
description: "Un guide pas à pas pour simuler la lecture et l'écriture d'une EEPROM I2C avec le Raspberry Pi Pico dans Velxio, incluant le câblage du circuit, l'analyse du code et des conseils de débogage."
ogImage: "/blog/blog-shots/examples/pico-i2c-eeprom-rw/circuit-2026-12.webp"
---
## Introduction

Avez-vous déjà souhaité stocker des données qui survivent à une coupure d'alimentation ? Dans les systèmes embarqués, l'EEPROM (mémoire morte programmable effaçable électriquement) est la solution de référence pour le stockage non volatile. Aujourd'hui, nous allons simuler une opération de lecture/écriture d'une EEPROM I2C en utilisant le Raspberry Pi Pico — le tout dans votre navigateur avec Velxio. Aucun matériel requis !

Nous allons écrire quelques octets dans l'EEPROM, les relire et vérifier qu'ils correspondent. En chemin, vous apprendrez le protocole I2C, la bibliothèque Wire et comment déboguer la sortie série. C'est parti !

## Présentation du circuit

Ouvrez l'exemple dans Velxio et vous verrez le circuit sur le canevas. Les composants principaux sont :

- **Raspberry Pi Pico** (le microcontrôleur)
- **EEPROM 24C01** (la puce mémoire) : elle contient 128 octets et répond sur le bus I2C à l'adresse `0x50`

![Schéma du circuit pico-i2c-eeprom-rw sur le canevas du simulateur Velxio](/blog/blog-shots/examples/pico-i2c-eeprom-rw/circuit-2026-12.webp)

### Détails du câblage

| Depuis                  | Vers       | Couleur du fil   |
|-------------------------|------------|------------------|
| Pico GP4                | EEPROM SDA | Bleu (#2196f3)   |
| Pico GP5                | EEPROM SCL | Orange (#ff9800) |
| Pico 3V3                | EEPROM VCC | Rouge (#ff0000)  |
| Pico GND.1              | EEPROM GND | Noir (#000000)   |
| EEPROM A0, A1, A2 et WP | EEPROM GND | Noir (#000000)   |

GP4 et GP5 sont les broches que la bibliothèque `Wire` utilise par défaut sur le Pico : SDA transporte les données et SCL l'horloge. La dernière ligne correspond à quatre fils, un par broche ; sur le canevas, ils se superposent le long des bords de la puce.

> **Remarque :** A0, A1 et A2 fixent les trois derniers bits de l'adresse I2C de la puce : quand les trois sont reliées à GND, elle vaut `0x50`. WP est la broche de protection en écriture : reliée à GND, elle autorise les écritures.

## Analyse du code

Décortiquons le sketch Arduino. Le code utilise la bibliothèque `Wire` pour communiquer via I2C.

### Includes et définitions

```cpp
// Raspberry Pi Pico — I2C EEPROM Read/Write
// Writes data to the 24C01 EEPROM at 0x50 (SDA = GP4, SCL = GP5) and reads it back

#include <Wire.h>

#define EEPROM_ADDR 0x50
```

Nous incluons la bibliothèque Wire et définissons l'adresse I2C de l'EEPROM comme `0x50`. C'est l'adresse d'une 24C01 dont A0, A1 et A2 sont reliées à GND.

### Fonctions auxiliaires

```cpp
void eepromWrite(byte memAddr, byte data) {
  Wire.beginTransmission(EEPROM_ADDR);
  Wire.write(memAddr);
  Wire.write(data);
  Wire.endTransmission();
  delay(5);  // EEPROM write cycle
}

byte eepromRead(byte memAddr) {
  Wire.beginTransmission(EEPROM_ADDR);
  Wire.write(memAddr);
  Wire.endTransmission();
  Wire.requestFrom(EEPROM_ADDR, 1);
  return Wire.available() ? Wire.read() : 0xFF;
}
```

- **`eepromWrite`** : Envoie l'adresse mémoire suivie de l'octet de données. Le `delay(5)` laisse à l'EEPROM le temps de terminer son cycle d'écriture interne (5 ms au maximum).
- **`eepromRead`** : Envoie d'abord l'adresse mémoire (une « écriture factice »), puis demande un octet à l'EEPROM. Retourne l'octet ou `0xFF` si rien n'est disponible.

### Setup

```cpp
void setup() {
  Serial.begin(115200);
  delay(500);
  Wire.begin();
  Serial.println("=== Pico I2C EEPROM Test ===");
  Serial.println();

  // Write 8 bytes
  Serial.println("Writing 8 bytes...");
  byte testData[] = { 0xDE, 0xAD, 0xBE, 0xEF, 0xCA, 0xFE, 0xBA, 0xBE };
  for (int i = 0; i < 8; i++) {
    eepromWrite(i, testData[i]);
    Serial.print("  [");
    Serial.print(i);
    Serial.print("] = 0x");
    if (testData[i] < 16) Serial.print('0');
    Serial.println(testData[i], HEX);
  }
  Serial.println();

  // Read back
  Serial.println("Reading back...");
  int pass = 0;
  for (int i = 0; i < 8; i++) {
    byte val = eepromRead(i);
    Serial.print("  [");
    Serial.print(i);
    Serial.print("] = 0x");
    if (val < 16) Serial.print('0');
    Serial.print(val, HEX);
    if (val == testData[i]) {
      Serial.println(" OK");
      pass++;
    } else {
      Serial.print(" FAIL (expected 0x");
      Serial.print(testData[i], HEX);
      Serial.println(")");
    }
  }

  Serial.println();
  Serial.print("Result: ");
  Serial.print(pass);
  Serial.println("/8 passed");
}
```

- Initialise la liaison série à 115200 bauds et le bus I2C avec `Wire.begin()`.
- Écrit 8 octets (`0xDE, 0xAD, 0xBE, 0xEF, 0xCA, 0xFE, 0xBA, 0xBE`) aux adresses 0 à 7.
- Relit chaque adresse et compare avec les données d'origine. Affiche « OK » ou « FAIL ».
- Enfin, affiche le nombre de tests réussis.

### Loop

```cpp
void loop() {
  delay(10000);
}
```

Rien à faire en boucle — le test s'exécute une fois dans `setup()`. La boucle se contente d'une temporisation pour garder la sortie série visible.

## Concepts clés

- **Protocole I2C** : Un bus série à deux fils (SDA, SCL) pour la communication entre microcontrôleurs et périphériques. Chaque périphérique possède une adresse unique.
- **Bibliothèque Wire** : La bibliothèque intégrée d'Arduino pour l'I2C. `beginTransmission()`, `write()`, `endTransmission()`, `requestFrom()` et `read()` en sont les fonctions principales.
- **Adressage EEPROM** : La 24C01 contient 128 octets, aux adresses `0x00` à `0x7F`. On écrit un octet d'adresse mémoire avant les données.
- **Délai du cycle d'écriture** : Les EEPROM ont besoin de quelques millisecondes pour stocker les données. Le `delay(5)` garantit que l'écriture est terminée avant l'opération suivante.

## Pièges courants et conseils de débogage

1. **Mauvaise adresse I2C** : Vérifiez l'adresse de l'EEPROM. Les adresses courantes vont de `0x50` à `0x57` (selon les broches A0/A1/A2).
2. **Résistances de tirage manquantes** : Sur du matériel réel, SDA et SCL nécessitent des résistances de tirage (environ 4,7 kΩ), et une 24C01 seule n'en a pas : branchez-en une entre SDA et 3V3, et une autre entre SCL et 3V3. Dans Velxio, le bus fonctionne sans qu'il faille les dessiner.
3. **Débit en bauds du moniteur série** : Assurez-vous que le moniteur série est réglé sur **115200 bauds**. Une discordance produit du charabia.
4. **Temporisation du cycle d'écriture** : Sur une vraie puce, si vous sautez le `delay(5)`, l'octet suivant arrive alors que l'EEPROM enregistre encore le précédent, et il est perdu. La 24C01 simulée enregistre chaque octet immédiatement : dans Velxio, le test réussit dans les deux cas.
5. **Les huit octets en FAIL** : L'EEPROM ne répond pas, donc `eepromRead` retourne `0xFF` à chaque fois. Vérifiez que SDA va à GP4 et SCL à GP5, que la puce est alimentée (3V3 et GND) et que vous êtes connecté à Velxio.

## Extensions suggérées

- **Stocker et récupérer des données de capteur** : Lisez un capteur de température et enregistrez la dernière valeur dans l'EEPROM.
- **Ajouter un bouton** : Utilisez un bouton poussoir pour déclencher une lecture ou une écriture.
- **Remplir toute la puce** : Modifiez le code pour écrire et vérifier les 128 octets.
- **Utiliser l'EEPROM pour la configuration** : Stockez des valeurs d'étalonnage ou des paramètres utilisateur.

## Essayez par vous-même !

Prêt à expérimenter ? Ouvrez l'exemple en direct dans Velxio :

[**Lancer la lecture/écriture EEPROM I2C sur Pico**](https://velxio.dev/examples/pico-i2c-eeprom-rw)

Connectez-vous à Velxio (un compte gratuit suffit) et cliquez sur le bouton **Exécuter** dans la barre d'outils de l'éditeur pour compiler et simuler. La 24C01 est une puce personnalisée, et Velxio ne compile ces puces que pour les utilisateurs connectés : sans compte, le test se termine par `Result: 0/8 passed`.

![Barre d'outils de l'éditeur Velxio avec les commandes de compilation et d'exécution](/blog/blog-shots/static/editor-toolbar.webp)

Observez la sortie série dans la console. Les 8 octets devraient revenir tels qu'ils ont été écrits :

```text
Reading back...
  [0] = 0xDE OK
  [1] = 0xAD OK
  [2] = 0xBE OK
  [3] = 0xEF OK
  [4] = 0xCA OK
  [5] = 0xFE OK
  [6] = 0xBA OK
  [7] = 0xBE OK

Result: 8/8 passed
```

La puce simulée est de nouveau vide chaque fois que vous modifiez le sketch ou cliquez sur **Réinitialiser**. Une vraie 24C01 conserve ses octets même hors tension.

Utilisez la barre d'outils du canevas pour zoomer, vous déplacer et inspecter le circuit.

![Barre d'outils du canevas Velxio au-dessus de la fenêtre de simulation](/blog/blog-shots/static/canvas-toolbar.webp)

Besoin d'ajouter d'autres composants ? Ouvrez le sélecteur de composants pour parcourir les pièces.

![Sélecteur de composants Velxio affichant les pièces par catégorie](/blog/blog-shots/static/component-picker.webp)

Bonne simulation !
