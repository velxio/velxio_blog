---
author: Velxio
pubDatetime: 2026-06-15T05:02:48Z
title: "Démo multi-protocole Pico : Serial, I2C, SPI et ADC sur RP2040"
translationKey: example-pico-multi-protocol
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - rp2040
  - i2c
  - spi
  - adc
  - serial
  - multi-protocole
  - arduino
description: "Un tutoriel complet démontrant l'utilisation du Serial, I2C, SPI et ADC sur le Raspberry Pi Pico avec le simulateur Velxio. Inclut une présentation du circuit, une analyse du code et des conseils de débogage."
ogImage: "/blog/blog-shots/examples/pico-multi-protocol/circuit-2026-12.webp"
---
## Introduction

Bienvenue dans la **Démo multi-protocole Pico** ! Dans ce tutoriel, nous allons explorer comment utiliser le Raspberry Pi Pico (RP2040) pour communiquer via plusieurs protocoles simultanément : **Serial**, **I2C**, **SPI** et **ADC**. Il s'agit d'un exemple avancé qui rassemble plusieurs compétences clés pour le développement embarqué. Nous allons construire le circuit dans le simulateur Velxio, écrire le code, et parcourir chaque étape en détail.

![Schéma du circuit pico-multi-protocole sur le canevas du simulateur Velxio](/blog/blog-shots/examples/pico-multi-protocol/circuit-2026-12.webp)

## Présentation du circuit

Examinons les composants et le câblage. Le circuit utilise un Raspberry Pi Pico, plusieurs périphériques et un fil de bouclage :

- **Module horloge DS3231 (rtc1)** : Une horloge temps réel (RTC) I2C à l'adresse **0x68**. SDA se connecte à **GP4** (fil bleu) et SCL à **GP5** (fil orange). VCC va au 3V3, GND à GND.
- **EEPROM 24C01 (eeprom1)** : Une mémoire I2C de 128 octets à l'adresse **0x50**. Elle partage les deux lignes avec l'horloge : SDA sur GP4, SCL sur GP5. VCC va au 3V3, GND à GND. Les broches d'adresse A0, A1 et A2 vont à GND, ce qui fixe l'adresse à 0x50. WP (protection en écriture) va aussi à GND, ce qui autorise l'écriture.
- **Potentiomètre (pot-adc)** : La broche de signal (SIG) se connecte à **A0** (GP26) par le fil violet. VCC va au 3V3, GND à GND.
- **LED verte (led-gpio)** : L'anode (A) se connecte à **GP25** via une résistance de 220 Ω : le fil vert va de GP25 à la résistance, et un fil rouge de la résistance à l'anode. GP25 est la broche de la LED intégrée du Pico ; sur le canevas, son fil part du connecteur USB. La cathode (C) va à GND.
- **Fil de bouclage** : Un court fil orange relie **GP19** (MOSI) à **GP16** (MISO), si bien que le port SPI relit ce qu'il envoie.

Tous les composants partagent une masse commune (fils noirs). L'horloge, l'EEPROM et le potentiomètre sont alimentés par la broche 3V3 (fils rouges). Le câblage est simple : il utilise les broches par défaut du Pico pour I2C0 (GP4 et GP5) et SPI0 (GP16 et GP19), le code n'a donc pas à les nommer.

## Analyse du code

Le code est écrit en Arduino C++ et utilise les bibliothèques `Wire` et `SPI`. Détaillons-le section par section.

### Configuration

```cpp
// Raspberry Pi Pico — Multi-Protocol Demo
// Tests Serial, I2C, SPI, and ADC all together

#include <Wire.h>
#include <SPI.h>

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.begin(115200);
  delay(500);

  Serial.println("==============================");
  Serial.println(" Pico Multi-Protocol Demo");
  Serial.println("==============================");
  Serial.println();
```

Nous commençons par initialiser la LED intégrée et le Serial à **115200 bauds**. Le délai laisse le temps au moniteur série de se connecter.

### 1. Scanner I2C

```cpp
  // ── 1. I2C Scanner ──
  Wire.begin();
  Serial.println("[I2C] Scanning bus...");
  int found = 0;
  for (byte addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {
      found++;
      Serial.print("  Found device at 0x");
      if (addr < 16) Serial.print('0');
      Serial.println(addr, HEX);
    }
  }
  Serial.print("  Total devices: ");
  Serial.println(found);
  Serial.println();
```

Ceci scanne toutes les adresses I2C possibles (1-126) et signale celles qui accusent réception. Dans ce circuit, il en trouve deux : **0x50** (EEPROM) et **0x68** (RTC). L'EEPROM est une puce personnalisée de Velxio, et il faut être connecté à un compte pour la compiler : sans compte, le scanner ne trouve que l'horloge à 0x68 et le test de l'EEPROM n'affiche aucun résultat.

### 2. Lecture/Écriture EEPROM I2C

```cpp
  // ── 2. I2C EEPROM R/W ──
  Serial.println("[I2C] EEPROM test at 0x50...");
  Wire.beginTransmission(0x50);
  Wire.write(0x00);  // register 0
  Wire.write(0x42);  // data
  Wire.endTransmission();
  delay(5);

  Wire.beginTransmission(0x50);
  Wire.write(0x00);
  Wire.endTransmission();
  Wire.requestFrom(0x50, 1);
  if (Wire.available()) {
    byte val = Wire.read();
    Serial.print("  Wrote 0x42, Read 0x");
    Serial.print(val, HEX);
    Serial.println(val == 0x42 ? " — OK" : " — FAIL");
  }
  Serial.println();
```

Nous écrivons la valeur **0x42** dans le registre 0 de l'EEPROM à l'adresse **0x50**, puis nous la relisons pour vérifier. Si les deux valeurs sont identiques, la ligne se termine par **OK**. Cela teste les opérations de base de lecture/écriture I2C.

### 3. RTC I2C

```cpp
  // ── 3. I2C RTC ──
  Serial.println("[I2C] Reading RTC at 0x68...");
  Wire.beginTransmission(0x68);
  Wire.write(0x00);
  Wire.endTransmission();
  Wire.requestFrom(0x68, 3);
  if (Wire.available() >= 3) {
    byte sec = ((Wire.read() & 0x7F) >> 4) * 10 + (Wire.read() & 0x0F);
    byte min2 = Wire.read();
    (void)sec;
    (void)min2;
    Serial.println("  RTC responded OK");
  }
  Serial.println();
```

Ici, nous lisons les registres de temps de l'horloge DS3231 à l'adresse **0x68**. Le code lit trois octets (secondes, minutes, heures) mais vérifie seulement si le périphérique a répondu : il ignore les valeurs et n'affiche pas l'heure.

### 4. Boucle de retour SPI

```cpp
  // ── 4. SPI Loopback ──
  Serial.println("[SPI] Loopback test...");
  SPI.begin();
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE0));
  byte tx = 0xAB;
  byte rx = SPI.transfer(tx);
  Serial.print("  TX: 0x");
  Serial.print(tx, HEX);
  Serial.print("  RX: 0x");
  Serial.println(rx, HEX);
  SPI.endTransaction();
  Serial.println();
```

Ceci effectue une simple boucle de retour SPI : il envoie **0xAB** et lit ce qui est reçu. Le court fil orange relie MOSI (GP19) à MISO (GP16), l'octet revient donc inchangé et le moniteur affiche `TX: 0xAB  RX: 0xAB`. Cela teste le matériel SPI.

### 5. ADC

```cpp
  // ── 5. ADC ──
  Serial.println("[ADC] Reading analog channels...");
  analogReadResolution(12);
  int a0 = analogRead(A0);
  Serial.print("  A0 (GP26): ");
  Serial.println(a0);
  Serial.println();
```

Nous réglons la résolution de l'ADC sur **12 bits** et lisons la valeur de **A0** (GP26). La tension du curseur du potentiomètre est lue, donnant une valeur entre 0 et 4095. Le potentiomètre démarre à sa position la plus basse, la première exécution affiche donc 0. Tournez-le pendant la simulation, puis arrêtez-la et relancez-la pour voir une autre valeur : le programme ne la lit qu'une seule fois, dans `setup()`.

### 6. Clignotement GPIO

```cpp
  // ── 6. GPIO ──
  Serial.println("[GPIO] Blinking LED...");
  for (int i = 0; i < 3; i++) {
    digitalWrite(LED_BUILTIN, HIGH);
    delay(200);
    digitalWrite(LED_BUILTIN, LOW);
    delay(200);
  }
  Serial.println("  3 blinks done");
  Serial.println();

  Serial.println("=== All protocol tests complete ===");
}
```

Enfin, nous faisons clignoter la LED intégrée trois fois pour indiquer que la configuration est terminée. La LED verte est reliée à la même broche, GP25, et clignote donc en même temps.

### Boucle principale

```cpp
void loop() {
  // Heartbeat
  static unsigned long last = 0;
  if (millis() - last >= 3000) {
    last = millis();
    Serial.print("[Heartbeat] ");
    Serial.print(millis() / 1000);
    Serial.println("s");
  }
}
```

La boucle affiche un message de pulsation toutes les **3 secondes** pour montrer que le programme est toujours en cours d'exécution.

## Concepts clés

- **Intégration multi-protocole** : Combiner Serial, I2C, SPI et ADC dans un seul sketch vous apprend à gérer plusieurs périphériques sans conflits.
- **Adressage I2C** : Comprendre comment scanner et communiquer avec des périphériques à des adresses spécifiques.
- **Configuration SPI** : Régler la vitesse d'horloge, l'ordre des bits et le mode.
- **Résolution ADC** : Utiliser `analogReadResolution()` pour obtenir une précision plus élevée.
- **Débogage série** : Utiliser le moniteur série pour afficher des données en temps réel.

## Pièges courants et conseils de débogage

- **Résistances de tirage I2C** : Sur un circuit réel, SDA et SCL ont besoin de résistances de tirage, et celles intégrées au Pico sont faibles. Les modules DS3231 portent déjà les leurs ; une 24C01 seule, non. Sans un tel module sur le bus, ajoutez une résistance d'environ 4,7 kΩ entre chaque ligne et le 3,3 V. Dans Velxio, le bus fonctionne sans qu'il faille les dessiner.
- **Boucle de retour SPI** : Si RX ne vaut pas 0xAB, vérifiez le fil entre GP19 (MOSI) et GP16 (MISO). Sans lui, le simulateur lit 0xFF, et sur une vraie carte la valeur ne veut rien dire.
- **Bruit ADC** : Les potentiomètres peuvent introduire du bruit ; l'ajout d'un condensateur entre le curseur et la masse aide.
- **Décalage de débit en bauds série** : Assurez-vous que votre moniteur série est réglé sur **115200 bauds**.
- **LED externe sur un vrai Pico** : Sur un vrai Pico, GP25 n'est pas disponible sur les rangées de broches : cette broche ne pilote que la LED intégrée. Sur une platine d'essai, reliez la LED verte à une broche libre comme GP15 et utilisez ce numéro à la place de `LED_BUILTIN` dans le code.

## Extensions suggérées

- Ajoutez un capteur I2C externe (par exemple, température/humidité) et affichez ses lectures.
- Utilisez SPI pour contrôler un écran OLED.
- Implémentez un enregistreur de données simple qui lit l'ADC et stocke les valeurs dans l'EEPROM.
- Ajoutez un bouton pour déclencher différents modes de test.

## Essayez par vous-même !

Prêt à expérimenter ? Ouvrez l'exemple en direct dans Velxio et lancez la simulation. Vous pouvez modifier le code, ajouter des composants et voir les résultats instantanément.

[Lancer la Démo multi-protocole Pico sur Velxio](https://velxio.dev/examples/pico-multi-protocol)

![Barre d'outils de l'éditeur Velxio avec les commandes de compilation et d'exécution](/blog/blog-shots/static/editor-toolbar.webp)

![Barre d'outils du canevas Velxio au-dessus de la fenêtre de simulation](/blog/blog-shots/static/canvas-toolbar.webp)

![Fenêtre modale de sélection de composants Velxio parcourant les pièces par catégorie](/blog/blog-shots/static/component-picker.webp)

Bon bricolage !
