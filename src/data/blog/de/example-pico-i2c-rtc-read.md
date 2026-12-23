---
author: Velxio
pubDatetime: 2026-06-11T05:02:52Z
title: "Virtuelle DS1307 Echtzeituhr mit Raspberry Pi Pico I2C auslesen"
translationKey: example-pico-i2c-rtc-read
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - rtc
  - ds1307
  - ds3231
  - arduino
  - simulation
  - velxio
description: "Schritt-für-Schritt-Anleitung zum Auslesen einer DS3231 Echtzeituhr über I2C auf einem Raspberry Pi Pico mit dem Velxio Browser-Simulator."
ogImage: "/blog/blog-shots/examples/pico-i2c-rtc-read/circuit-2026-12.webp"
---
## Einleitung

Schon einmal eine Echtzeituhr (RTC) zu deinem Projekt hinzufügen wollen, aber die Hardware nicht zur Hand gehabt? Mit Velxio kannst du einen kompletten I2C-RTC-Auslesevorgang mit einem Raspberry Pi Pico und einer virtuellen DS3231 simulieren, und das alles in deinem Browser. Die DS3231 hält die Zeit in denselben Registern wie die klassische DS1307, also liest derselbe Sketch beide aus. In diesem Tutorial gehen wir die Schaltung, den Code und die wichtigsten Konzepte durch, damit du I2C-Kommunikation sicher in deinen eigenen Projekten einsetzen kannst.

## Schaltungsaufbau

Beginnen wir mit einem Blick auf die Schaltung. Öffne das Beispiel in Velxio und du siehst die folgenden Komponenten:

![Schaltplan von pico-i2c-rtc-read auf der Velxio-Simulator-Leinwand](/blog/blog-shots/examples/pico-i2c-rtc-read/circuit-2026-12.webp)

Die Schaltung ist einfach: ein Raspberry Pi Pico und ein DS3231-Echtzeituhrmodul, verbunden mit vier Kabeln.

- **SDA** (Daten): von Pin **GP4** des Pico, mit einem blauen Kabel.
- **SCL** (Takt): von Pin **GP5**, mit einem orangefarbenen Kabel.
- **VCC** (Versorgung): von Pin **3V3**, mit einem roten Kabel.
- **GND** (Masse): von Pin **GND.1**, mit einem schwarzen Kabel.

Der I2C-Bus besteht aus den Leitungen SDA (Daten) und SCL (Takt); die DS3231 ist dort unter der Adresse **0x68** erreichbar. GP4 und GP5 sind die Pins, die die `Wire`-Bibliothek auf dem Pico standardmäßig verwendet. Wir nehmen eine DS3231, weil sie mit den 3,3 V des Pico läuft; eine DS1307 braucht 5 V.

Um diese Schaltung selbst aufzubauen, kannst du die Velxio-Komponentenauswahl verwenden:

![Velxio Komponentenauswahl-Modal zum Durchsuchen von Teilen nach Kategorie](/blog/blog-shots/static/component-picker.webp)

Suche nach "Raspberry Pi Pico" und "DS3231" und verdrahte sie wie beschrieben. Die Leinwand-Symbolleiste hilft dir beim Zoomen und Anordnen der Komponenten:

![Velxio Leinwand-Symbolleiste über dem Simulations-Viewport](/blog/blog-shots/static/canvas-toolbar.webp)

## Code-Erklärung

Jetzt tauchen wir in den Code ein. Der Sketch verwendet die **Wire**-Bibliothek (vorinstalliert), um mit der DS3231 über I2C zu kommunizieren. Hier ist der vollständige Code:

```cpp
// Raspberry Pi Pico - I2C RTC Read
// Reads time from the DS3231 at address 0x68 (SDA = GP4, SCL = GP5).
// A DS3231 runs from the Pico's 3.3 V and keeps the DS1307 time registers.

#include <Wire.h>

byte bcdToDec(byte val) {
  return ((val >> 4) * 10) + (val & 0x0F);
}

void setup() {
  Serial.begin(115200);
  delay(500);
  Wire.begin();
  Serial.println("=== Pico I2C RTC Read ===");
  Serial.println("Reading DS3231 at 0x68");
  Serial.println();
}

void loop() {
  // Set register pointer to 0
  Wire.beginTransmission(0x68);
  Wire.write(0x00);
  Wire.endTransmission();

  // Read 7 bytes: sec, min, hr, dow, date, month, year
  Wire.requestFrom(0x68, 7);
  if (Wire.available() >= 7) {
    byte sec = bcdToDec(Wire.read() & 0x7F);
    byte min = bcdToDec(Wire.read());
    byte hr = bcdToDec(Wire.read() & 0x3F);
    byte dow = bcdToDec(Wire.read());
    byte date = bcdToDec(Wire.read());
    byte month = bcdToDec(Wire.read());
    byte year = bcdToDec(Wire.read());

    // The chip counts the day of week 1 to 7 and leaves the meaning of the
    // numbers to whoever sets it. A clock nobody set counts Monday as 1.
    const char* days[] = { "", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun" };

    Serial.print("Time: ");
    if (hr < 10) Serial.print('0');
    Serial.print(hr);
    Serial.print(':');
    if (min < 10) Serial.print('0');
    Serial.print(min);
    Serial.print(':');
    if (sec < 10) Serial.print('0');
    Serial.print(sec);
    Serial.print("  Date: ");
    Serial.print(days[dow]);
    Serial.print(' ');
    if (date < 10) Serial.print('0');
    Serial.print(date);
    Serial.print('/');
    if (month < 10) Serial.print('0');
    Serial.print(month);
    Serial.print('/');
    Serial.print("20");
    if (year < 10) Serial.print('0');
    Serial.println(year);
  } else {
    Serial.println("RTC not responding!");
  }

  delay(1000);
}
```

### Wie es funktioniert

1. **Setup**: Wir starten die serielle Kommunikation mit **115200** Baud und initialisieren den I2C-Bus mit `Wire.begin()`. Die DS3231 hat die Adresse **0x68**.

2. **Loop**: Jede Sekunde führen wir folgende Schritte aus:
   - Sende einen `beginTransmission` an Adresse **0x68**, schreibe **0x00** (den Registerzeiger auf das Sekundenregister) und führe `endTransmission` aus.
   - Fordere **7 Bytes** von der RTC an mit `Wire.requestFrom(0x68, 7)`.
   - Lies jedes Byte und konvertiere es mit der Hilfsfunktion `bcdToDec` von BCD (Binary-Coded Decimal) in Dezimal.
   - Formatiere und gib die Uhrzeit und das Datum im seriellen Monitor aus.

3. **BCD-Konvertierung**: Die DS3231 speichert Zeitwerte im BCD-Format. Zum Beispiel repräsentiert das Byte `0x45` die 45 in BCD (4*10 + 5 = 45). Die Funktion `bcdToDec` extrahiert die Zehnerstelle (hohes Nibble) und die Einerstelle (niedriges Nibble) und kombiniert sie.

4. **Maskierung**: Wir wenden Masken auf bestimmte Register an:
   - Sekunden: `& 0x7F` löscht Bit 7. Bei einer DS3231 ist dieses Bit immer 0, bei einer DS1307 ist es das CH-Bit (Clock Halt).
   - Stunden: `& 0x3F` löscht das Bit für den 12/24-Stunden-Modus (unter Annahme des 24-Stunden-Modus).

5. **Wochentag**: Der Chip zählt die Tage nur von 1 bis 7, und wer die Uhr stellt, legt fest, welcher Tag die 1 ist. In Velxio zählt eine Uhr, die niemand gestellt hat, den Montag als 1, und das Array `days` folgt dieser Reihenfolge. Sein erster Eintrag ist leer, weil die Zählung bei 1 beginnt.

## Wichtige Konzepte

- **I2C-Protokoll**: Ein serieller Zweidraht-Bus (SDA, SCL) für die Kommunikation zwischen Mikrocontrollern und Peripheriegeräten. Jedes Gerät hat eine eindeutige Adresse.
- **Wire-Bibliothek**: Die in Arduino integrierte I2C-Bibliothek. Verwende `Wire.begin()`, um dem Bus beizutreten, `Wire.beginTransmission(addr)`, um mit einem Gerät zu sprechen, `Wire.write()`, um Daten zu senden, `Wire.endTransmission()`, um abzuschließen, und `Wire.requestFrom(addr, count)`, um Bytes zu lesen.
- **BCD-Format**: Viele RTCs verwenden BCD, um die Anzeige zu vereinfachen. Du musst für die menschenlesbare Ausgabe in Dezimal umwandeln.
- **Registerbelegung**: Die DS3231 hat eine spezifische Registerkarte: Sekunden (0x00), Minuten (0x01), Stunden (0x02), Wochentag (0x03), Datum (0x04), Monat (0x05), Jahr (0x06).

## Häufige Fehler & Debugging-Tipps

- **Falsche I2C-Adresse**: Überprüfe die Geräteadresse. Die DS3231 antwortet immer unter **0x68** (7-Bit). Wenn "RTC not responding!" erscheint, überprüfe die Adresse im Sketch und die Kabel an SDA und SCL.
- **Fehlende Pull-up-Widerstände**: In echter Hardware benötigen I2C-Leitungen Pull-up-Widerstände, und DS3231-Module bringen sie für SDA und SCL schon mit. In Velxio funktioniert der Bus, ohne dass du sie einzeichnest.
- **Falsche Baudrate**: Stelle sicher, dass die Baudrate des seriellen Monitors **115200** entspricht.
- **Registerzeiger nicht gesetzt**: Setze immer den Registerzeiger vor dem Lesen. Der Code schreibt **0x00**, um auf das Sekundenregister zu zeigen.
- **Maskierungsfehler**: Das Vergessen, das 12/24-Stunden-Bit (Stunden) zu maskieren, kann falsche Werte liefern. Bei einer DS1307 gilt das auch für das CH-Bit (Sekunden).

## Vorschläge für Erweiterungen

- **Zeit einstellen**: Füge Code hinzu, um die aktuelle Zeit in die RTC zu schreiben. Verwende `Wire.write()`, um jedes Register zu setzen.
- **Alarmfunktion**: Implementiere einen Alarm, der eine LED auslöst, wenn eine bestimmte Zeit erreicht ist.
- **Anzeige auf LCD**: Verwende ein I2C-LCD, um die Zeit anstelle des seriellen Monitors anzuzeigen.
- **Zwei Geräte, ein Bus**: Schließe ein zweites I2C-Bauteil, etwa ein 24C01-EEPROM mit der Adresse **0x50**, an dieselben SDA- und SCL-Leitungen an. Eine zweite DS3231 käme der ersten in die Quere: Ihre Adresse ist immer **0x68**.

## Probier es selbst aus!

Bereit zum Experimentieren? Öffne das Live-Beispiel in Velxio und starte die Simulation. Du siehst die Zeit jede Sekunde im seriellen Monitor ausgegeben. Die virtuelle DS3231 startet mit Datum und Uhrzeit deines Computers, die Ausgabe sieht also so aus:

```text
=== Pico I2C RTC Read ===
Reading DS3231 at 0x68

Time: 09:38:49  Date: Wed 23/12/2026
Time: 09:38:50  Date: Wed 23/12/2026
Time: 09:38:51  Date: Wed 23/12/2026
```

Ein echtes Modul musst du einmal stellen. Danach hält seine Knopfzelle die Uhr auch ohne Strom am Laufen.

Ändere den Code, um das Aktualisierungsintervall anzupassen oder neue Funktionen hinzuzufügen.

[**Starte das Pico I2C RTC Read Beispiel**](https://velxio.dev/examples/pico-i2c-rtc-read)

Viel Spaß beim Simulieren!
