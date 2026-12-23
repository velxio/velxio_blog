---
author: Velxio
pubDatetime: 2026-06-12T05:02:44Z
title: "Pico I2C EEPROM Lesen/Schreiben: Nichtflüchtigen Speicher im Browser simulieren"
translationKey: example-pico-i2c-eeprom-rw
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - eeprom
  - arduino
  - simulation
  - embedded
description: "Eine Schritt-für-Schritt-Anleitung zur Simulation von I2C-EEPROM-Lese-/Schreibvorgängen mit dem Raspberry Pi Pico in Velxio, inklusive Schaltungsaufbau, Code-Durchlauf und Debugging-Tipps."
ogImage: "/blog/blog-shots/examples/pico-i2c-eeprom-rw/circuit-2026-12.webp"
---
## Einleitung

Hast du schon einmal Daten speichern wollen, die einen Stromausfall überstehen? In eingebetteten Systemen ist EEPROM (Electrically Erasable Programmable Read-Only Memory) die erste Wahl für nichtflüchtigen Speicher. Heute simulieren wir einen I2C-EEPROM-Lese-/Schreibvorgang mit dem Raspberry Pi Pico – und das alles in deinem Browser mit Velxio. Keine Hardware erforderlich!

Wir schreiben ein paar Bytes auf das EEPROM, lesen sie zurück und überprüfen, ob sie übereinstimmen. Dabei lernst du das I2C-Protokoll, die Wire-Bibliothek und das Debuggen von seriellen Ausgaben kennen. Los geht's!

## Schaltungsaufbau

Öffne das Beispiel in Velxio und du siehst die Schaltung auf der Leinwand. Die Hauptkomponenten sind:

- **Raspberry Pi Pico** (der Mikrocontroller)
- **24C01-EEPROM** (der Speicherchip): fasst 128 Bytes und antwortet auf dem I2C-Bus unter der Adresse `0x50`

![Schaltplan von pico-i2c-eeprom-rw auf der Velxio-Simulator-Leinwand](/blog/blog-shots/examples/pico-i2c-eeprom-rw/circuit-2026-12.webp)

### Verdrahtungsdetails

| Von                      | Nach       | Kabelfarbe        |
|--------------------------|------------|-------------------|
| Pico GP4                 | EEPROM SDA | Blau (#2196f3)    |
| Pico GP5                 | EEPROM SCL | Orange (#ff9800)  |
| Pico 3V3                 | EEPROM VCC | Rot (#ff0000)     |
| Pico GND.1               | EEPROM GND | Schwarz (#000000) |
| EEPROM A0, A1, A2 und WP | EEPROM GND | Schwarz (#000000) |

GP4 und GP5 sind die Pins, die die `Wire`-Bibliothek auf dem Pico standardmäßig verwendet: SDA überträgt die Daten, SCL den Takt. Die letzte Zeile steht für vier Kabel, eines pro Pin; auf der Leinwand liegen sie an den Rändern des Chips übereinander.

> **Hinweis:** A0, A1 und A2 legen die letzten drei Bits der I2C-Adresse des Chips fest: Liegen alle drei an GND, lautet sie `0x50`. WP ist der Schreibschutz-Pin: Liegt er an GND, nimmt der Chip Schreibvorgänge an.

## Code-Durchlauf

Lass uns den Arduino-Sketch Schritt für Schritt durchgehen. Der Code verwendet die `Wire`-Bibliothek zur Kommunikation über I2C.

### Includes und Definitionen

```cpp
// Raspberry Pi Pico — I2C EEPROM Read/Write
// Writes data to the 24C01 EEPROM at 0x50 (SDA = GP4, SCL = GP5) and reads it back

#include <Wire.h>

#define EEPROM_ADDR 0x50
```

Wir binden die Wire-Bibliothek ein und definieren die I2C-Adresse des EEPROMs als `0x50`. Das ist die Adresse eines 24C01, bei dem A0, A1 und A2 an GND liegen.

### Hilfsfunktionen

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

- **`eepromWrite`**: Sendet die Speicheradresse gefolgt vom Datenbyte. Der `delay(5)` gibt dem EEPROM Zeit, seinen internen Schreibzyklus abzuschließen (bis zu 5 ms).
- **`eepromRead`**: Sendet zuerst die Speicheradresse (ein „Dummy-Schreibvorgang“) und fordert dann ein Byte vom EEPROM an. Gibt das Byte oder `0xFF` zurück, wenn nichts verfügbar ist.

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

- Initialisiert die serielle Schnittstelle mit 115200 Baud und den I2C-Bus mit `Wire.begin()`.
- Schreibt 8 Bytes (`0xDE, 0xAD, 0xBE, 0xEF, 0xCA, 0xFE, 0xBA, 0xBE`) auf die Adressen 0–7.
- Liest jede Adresse zurück und vergleicht sie mit den ursprünglichen Daten. Gibt „OK“ oder „FAIL“ aus.
- Gibt schließlich die Anzahl der bestandenen Tests aus.

### Loop

```cpp
void loop() {
  delay(10000);
}
```

Es gibt nichts, das wiederholt ausgeführt werden muss – der Test läuft einmal in `setup()`. Die Loop verzögert nur, um die serielle Ausgabe sichtbar zu halten.

## Wichtige Konzepte

- **I2C-Protokoll**: Ein serieller Zweidraht-Bus (SDA, SCL) für die Kommunikation zwischen Mikrocontrollern und Peripheriegeräten. Jedes Gerät hat eine eindeutige Adresse.
- **Wire-Bibliothek**: Arduinos integrierte Bibliothek für I2C. `beginTransmission()`, `write()`, `endTransmission()`, `requestFrom()` und `read()` sind die Kernfunktionen.
- **EEPROM-Adressierung**: Das 24C01 fasst 128 Bytes, an den Adressen `0x00` bis `0x7F`. Wir schreiben ein Speicheradress-Byte vor den Daten.
- **Schreibzyklus-Verzögerung**: EEPROMs benötigen einige Millisekunden, um Daten zu speichern. Der `delay(5)` stellt sicher, dass der Schreibvorgang abgeschlossen ist, bevor die nächste Operation beginnt.

## Häufige Fallstricke & Debugging-Tipps

1. **Falsche I2C-Adresse**: Überprüfe die EEPROM-Adresse. Gängige Adressen sind `0x50` bis `0x57` (abhängig von den A0/A1/A2-Pins).
2. **Fehlende Pull-Up-Widerstände**: In echter Hardware benötigen SDA und SCL Pull-Up-Widerstände (etwa 4,7 kΩ), und ein einzelnes 24C01 hat keine: Schließe einen zwischen SDA und 3V3 an und einen zweiten zwischen SCL und 3V3. In Velxio funktioniert der Bus, ohne dass du sie einzeichnest.
3. **Baudrate des seriellen Monitors**: Stelle sicher, dass der serielle Monitor auf **115200 Baud** eingestellt ist. Eine falsche Einstellung führt zu unleserlichen Zeichen.
4. **Timing des Schreibzyklus**: Wenn du den `delay(5)` bei einem echten Chip auslässt, kommt das nächste Byte an, während das EEPROM noch das vorige speichert, und geht verloren. Das simulierte 24C01 speichert jedes Byte sofort, deshalb läuft der Test in Velxio in beiden Fällen durch.
5. **Alle acht Bytes mit FAIL**: Das EEPROM antwortet nicht, deshalb gibt `eepromRead` jedes Mal `0xFF` zurück. Prüfe, ob SDA an GP4 und SCL an GP5 liegt, ob der Chip mit Strom versorgt ist (3V3 und GND) und ob du bei Velxio angemeldet bist.

## Vorschläge für Erweiterungen

- **Sensordaten speichern und abrufen**: Lies einen Temperatursensor aus und speichere den letzten Wert im EEPROM.
- **Einen Taster hinzufügen**: Verwende einen Drucktaster, um einen Lese- oder Schreibvorgang auszulösen.
- **Den ganzen Chip füllen**: Ändere den Code, um alle 128 Bytes zu schreiben und zu prüfen.
- **EEPROM für Konfiguration nutzen**: Speichere Kalibrierungswerte oder Benutzereinstellungen.

## Probier es selbst aus!

Bereit zum Experimentieren? Öffne das Live-Beispiel in Velxio:

[**Pico I2C EEPROM R/W starten**](https://velxio.dev/examples/pico-i2c-eeprom-rw)

Melde dich bei Velxio an (ein kostenloses Konto genügt) und klicke auf die Schaltfläche **Ausführen** in der Editor-Symbolleiste, um zu kompilieren und zu simulieren. Das 24C01 ist ein benutzerdefinierter Chip, und solche Chips kompiliert Velxio nur für angemeldete Benutzer: Ohne Konto endet der Test mit `Result: 0/8 passed`.

![Velxio-Editor-Symbolleiste mit Kompilieren- und Ausführen-Steuerelementen](/blog/blog-shots/static/editor-toolbar.webp)

Beobachte die serielle Ausgabe in der Konsole. Alle 8 Bytes sollten so zurückkommen, wie sie geschrieben wurden:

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

Der simulierte Chip ist nach jeder Änderung am Sketch und nach jedem Klick auf **Zurücksetzen** wieder leer. Ein echtes 24C01 behält seine Bytes auch ohne Strom.

Nutze die Leinwand-Symbolleiste, um zu zoomen, zu schwenken und die Schaltung zu inspizieren.

![Velxio-Leinwand-Symbolleiste über dem Simulations-Viewport](/blog/blog-shots/static/canvas-toolbar.webp)

Musst du weitere Komponenten hinzufügen? Öffne die Komponentenauswahl, um Teile zu durchsuchen.

![Velxio-Komponentenauswahl-Modal zum Durchsuchen von Teilen nach Kategorie](/blog/blog-shots/static/component-picker.webp)

Viel Spaß beim Simulieren!
