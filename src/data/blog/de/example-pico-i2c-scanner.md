---
author: Velxio
pubDatetime: 2026-06-10T05:02:37Z
title: "Pico I2C Scanner: Geräte auf dem Bus finden"
translationKey: example-pico-i2c-scanner
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - scanner
  - arduino
  - kommunikation
  - simulation
description: "Eine Schritt-für-Schritt-Anleitung zur Erstellung eines I2C-Scanners auf dem Raspberry Pi Pico mit Velxio. Enthält Schaltungsaufbau, Code-Durchlauf und Debugging-Tipps."
ogImage: "/blog/blog-shots/examples/pico-i2c-scanner/circuit-2026-12.webp"
---
## Einleitung

I2C (Inter-Integrated Circuit) ist ein weit verbreitetes Kommunikationsprotokoll, das es Mikrocontrollern ermöglicht, mit Sensoren, Displays und anderen Peripheriegeräten über nur zwei Leitungen zu kommunizieren: SDA (Daten) und SCL (Takt). Aber beim Prototyping kennt man oft die genaue Adresse eines neuen I2C-Geräts nicht. Hier kommt ein I2C-Scanner ins Spiel. Er testet jede mögliche Adresse auf dem Bus und meldet, welche antworten.

In diesem Tutorial bauen wir einen I2C-Scanner für den **Raspberry Pi Pico** mit dem **Velxio**-Browser-Simulator. Du lernst, wie du zwei I2C-Geräte an denselben Bus anschließt, den Scan-Code in Arduino C++ schreibst und die Ergebnisse interpretierst. Keine Hardware nötig, nur dein Browser!

![Schaltplan des pico-i2c-scanners auf der Velxio-Simulator-Leinwand](/blog/blog-shots/examples/pico-i2c-scanner/circuit-2026-12.webp)

## Schaltungsaufbau

Unsere Schaltung ist minimal, aber lehrreich. Ein Scanner braucht etwas, das er finden kann, deshalb teilen sich zwei Geräte den I2C-Bus:

- **DS3231-Uhr (rtc1)**: Ein Echtzeituhr-Modul für Datum und Uhrzeit. Seine I2C-Adresse ist immer **0x68**.
- **24C01-EEPROM (eeprom1)**: Ein Speicher mit 128 Byte, der seine Daten auch ohne Strom behält. Seine Adress-Pins A0, A1 und A2 liegen an GND, dadurch hat er die Adresse **0x50**. Auch WP (Schreibschutz) liegt an GND, Schreiben ist also erlaubt.

Beide Geräte sind mit denselben vier Pins des Pico verbunden:

- **Blaue Kabel (SDA)**: von **GP4** zum SDA-Pin jedes Geräts. Sie übertragen die Daten.
- **Orangefarbene Kabel (SCL)**: von **GP5** zum SCL-Pin jedes Geräts. Sie übertragen das Taktsignal.
- **Rote Kabel (Versorgung)**: von **3V3** zum VCC-Pin jedes Geräts.
- **Schwarze Kabel (Masse)**: von **GND.1** zum GND-Pin jedes Geräts. Vier weitere verbinden A0, A1, A2 und WP mit dem GND-Pin des EEPROMs.

GP4 und GP5 sind die Standard-I2C-Pins des Pico, deshalb muss der Code sie nicht angeben. I2C-Leitungen brauchen außerdem Pull-Up-Widerstände, aber in Velxio funktioniert der Bus auch, ohne dass du sie einzeichnest. Auf echter Hardware bringen DS3231-Module eigene Widerstände an SDA und SCL mit, und das EEPROM nutzt sie mit, weil es an denselben Leitungen hängt. Ein einzelner 24C01 ohne das Modul braucht externe Widerstände von etwa 4,7kΩ.

Um diese Schaltung in Velxio aufzubauen:
1. Öffne die **Komponentenauswahl** über die Symbolleiste der Leinwand.
   ![Velxio Komponentenauswahl-Modal zum Durchsuchen von Teilen nach Kategorie](/blog/blog-shots/static/component-picker.webp)
2. Füge ein Raspberry Pi Pico-Board hinzu.
3. Suche nach `DS3231` und füge den **DS3231 RTC** hinzu.
4. Füge einen **Custom Chip** hinzu und wähle in der Galerie, die sich öffnet, **24C01 EEPROM (128 B)**.
5. Verdrahte sie wie beschrieben: GP4 → beide SDA-Pins, GP5 → beide SCL-Pins, 3V3 → beide VCC-Pins, GND → beide GND-Pins. Verbinde danach A0, A1, A2 und WP des EEPROMs mit seinem GND.
6. Verwende die **Symbolleiste der Leinwand**, um Komponenten zu zoomen und ordentlich anzuordnen.
   ![Velxio Symbolleiste der Leinwand über dem Simulations-Viewport](/blog/blog-shots/static/canvas-toolbar.webp)

## Code-Durchlauf

Jetzt tauchen wir in den Code ein. Öffne den Code-Editor in Velxio und füge den folgenden Sketch ein:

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

### Wie es funktioniert

- **`Wire.begin()`** initialisiert das I2C-Peripheriegerät auf den Standard-Pins (GP4/GP5). Auf dem Pico richtet dies I2C0 ein.
- Die **`for`-Schleife** durchläuft die 7-Bit-Adressen von 1 bis 126 (0x01 bis 0x7E). Adresse 0 ist für den allgemeinen Aufruf reserviert, daher überspringen wir sie.
- Für jede Adresse rufen wir **`Wire.beginTransmission(addr)`** und dann **`Wire.endTransmission()`** auf. Der Rückgabewert von `endTransmission()` ist 0, wenn das Gerät bestätigt hat, oder ein Nicht-Null-Fehlercode.
- Wenn ein Gerät antwortet, geben wir seine Adresse im Hexadezimalformat aus. Der Code enthält auch eine **switch-Anweisung**, die einige gängige Adressen kennzeichnet (z. B. 0x50 für ein EEPROM). Die Bezeichnung ist nur eine Vermutung anhand der Adresse: DS1307 und DS3231 verwenden beide 0x68, deshalb gibt der Code beide Namen aus.
- Am Ende jedes Scans gibt der Code aus, wie viele Geräte er gefunden hat, wartet 5 Sekunden (**`delay(5000)`**) und beginnt von vorn.

Zum Kompilieren und Ausführen klicke auf die Schaltfläche **Ausführen** in der Editor-Symbolleiste.
![Velxio Editor-Symbolleiste mit Kompilieren- und Ausführen-Steuerelementen](/blog/blog-shots/static/editor-toolbar.webp)

Der Serielle Monitor zeigt dann Folgendes, mit einem neuen Scan alle 5 Sekunden:

```text
=== Pico I2C Scanner ===
Default I2C0: SDA=GP4, SCL=GP5

Scanning I2C bus...
  Device found at 0x50 (EEPROM)
  Device found at 0x68 (DS1307/DS3231 RTC)
Scan complete. Found 2 device(s).
```

Das EEPROM ist ein benutzerdefinierter Chip, und solche Chips kompiliert Velxio nur, wenn du angemeldet bist: Ohne Konto listet der Scanner nur die Uhr unter 0x68 auf.

## Wichtige Konzepte

- **I2C-Protokoll**: Ein serieller Kommunikationsbus mit mehreren Mastern, mehreren Slaves, paketvermittelt und single-ended. Jedes Gerät hat eine eindeutige Adresse.
- **Wire-Bibliothek**: Arduinos integrierte Bibliothek für die I2C-Kommunikation. Auf dem Pico verwendet sie standardmäßig I2C0.
- **Pull-Up-Widerstände**: I2C-Leitungen benötigen Pull-Up-Widerstände zu VCC. Der Pico hat interne Pull-Ups, die aktiviert werden können, aber für einen zuverlässigen Betrieb mit vielen Geräten werden externe 4,7kΩ-Widerstände empfohlen.
- **Adressierung**: 7-Bit-Adressen reichen von 0x00 bis 0x7F (127). Einige Adressen sind reserviert (z. B. 0x00 für den allgemeinen Aufruf).

## Häufige Fallstricke & Debugging-Tipps

- **Keine Geräte gefunden?** Überprüfe die Kabel beider Geräte: VCC an 3V3, GND an GND, SDA an GP4 und SCL an GP5. SDA und SCL sind schnell vertauscht.
- **Nur ein Gerät gefunden?** Melde dich bei Velxio an, damit das EEPROM kompiliert werden kann, und starte dann erneut. Überprüfe auf echter Hardware die Kabel des fehlenden Geräts und verbinde A0, A1 und A2 immer mit GND oder 3V3, statt sie offen zu lassen.
- **Falsche Pins?** Die Standard-I2C0-Pins des Pico sind GP4 (SDA) und GP5 (SCL). Wenn du andere Pins verwendest, rufe `Wire.setSDA(pin)` und `Wire.setSCL(pin)` vor `Wire.begin()` auf.
- **Serieller Monitor zeigt keine Ausgabe?** Stelle sicher, dass die Baudrate übereinstimmt (115200 in unserem Code). Öffne in Velxio den Seriellen Monitor über die Symbolleiste.

## Vorgeschlagene Erweiterungen

- **Ein drittes Gerät hinzufügen**: Platziere ein SSD1306 OLED (das mit 4 Pins) oder einen BMP280-Sensor auf der Leinwand, verdrahte SDA, SCL, VCC und GND wie bei den anderen beiden und beobachte, wie der Scanner es erkennt.
- **Die Adresse des EEPROMs ändern**: Stecke das A0-Kabel von GND auf 3V3 um und starte erneut. Das EEPROM antwortet jetzt unter 0x51, und zwar ohne Bezeichnung, weil das `switch` nur 0x50 kennt.
- **Mehrere Busse scannen**: Der Pico hat zwei I2C-Peripheriegeräte (I2C0 und I2C1). Ändere den Code, um beide zu scannen.
- **Ergebnisse auf einem LCD anzeigen**: Zeige die gefundenen Adressen anstelle von Serial auf einem 16x2 LCD an.
- **Automatische Erkennung und Konfiguration**: Sobald du die Adresse eines Geräts kennst, initialisiere automatisch seine Bibliothek.

## Probier es selbst aus!

Bereit, den I2C-Bus zu scannen? Öffne das Live-Beispiel in Velxio und beginne zu experimentieren:

[**Starte den Pico I2C Scanner auf Velxio**](https://velxio.dev/examples/pico-i2c-scanner)

Keine Downloads, kein Löten – nur reine Simulation. Ändere den Code, füge neue Komponenten hinzu und sieh die Ergebnisse sofort. Viel Spaß beim Scannen!
