---
author: Velxio
pubDatetime: 2026-06-15T05:02:48Z
title: "Pico Multi-Protocol Demo: Serielle, I2C-, SPI- und ADC-Kommunikation auf dem RP2040"
translationKey: example-pico-multi-protocol
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - rp2040
  - i2c
  - spi
  - adc
  - serielle-schnittstelle
  - multi-protokoll
  - arduino
description: "Ein umfassendes Tutorial zur Demonstration von serieller, I2C-, SPI- und ADC-Kommunikation auf dem Raspberry Pi Pico mit dem Velxio-Simulator. Inklusive Schaltungsaufbau, Code-Analyse und Debugging-Tipps."
ogImage: "/blog/blog-shots/examples/pico-multi-protocol/circuit-2026-12.webp"
---
## Einleitung

Willkommen zur **Pico Multi-Protocol Demo**! In diesem Tutorial erkunden wir, wie man den Raspberry Pi Pico (RP2040) nutzt, um gleichzeitig über mehrere Protokolle zu kommunizieren: **Serielle Schnittstelle**, **I2C**, **SPI** und **ADC**. Dies ist ein fortgeschrittenes Beispiel, das mehrere wichtige Fähigkeiten für die eingebettete Entwicklung zusammenbringt. Wir bauen die Schaltung im Velxio-Simulator auf, schreiben den Code und gehen jeden Schritt im Detail durch.

![Schaltplan der Pico-Multi-Protocol-Demo auf der Velxio-Simulator-Leinwand](/blog/blog-shots/examples/pico-multi-protocol/circuit-2026-12.webp)

## Schaltungsaufbau

Schauen wir uns die Komponenten und die Verdrahtung an. Die Schaltung verwendet einen Raspberry Pi Pico, mehrere Peripheriegeräte und ein Loopback-Kabel:

- **DS3231-Uhrenmodul (rtc1)**: Eine I2C-Echtzeituhr (RTC) an Adresse **0x68**. SDA ist mit **GP4** verbunden (blaues Kabel), SCL mit **GP5** (oranges Kabel). VCC geht an 3V3, GND an GND.
- **24C01-EEPROM (eeprom1)**: Ein I2C-Speicherchip mit 128 Byte an Adresse **0x50**. Er teilt sich beide Leitungen mit der Uhr: SDA an GP4, SCL an GP5. VCC geht an 3V3, GND an GND. Die Adresspins A0, A1 und A2 gehen an GND, was die Adresse auf 0x50 festlegt. WP (Schreibschutz) geht ebenfalls an GND, was das Schreiben erlaubt.
- **Potentiometer (pot-adc)**: Der Signalpin (SIG) ist über das violette Kabel mit **A0** (GP26) verbunden. VCC geht an 3V3, GND an GND.
- **Grüne LED (led-gpio)**: Die Anode (A) ist über einen 220-Ω-Widerstand mit **GP25** verbunden: Das grüne Kabel führt von GP25 zum Widerstand, ein rotes vom Widerstand zur Anode. GP25 ist der Pin der eingebauten LED des Pico; auf der Leinwand beginnt sein Kabel am USB-Anschluss. Die Kathode (C) geht an GND.
- **Loopback-Kabel**: Ein kurzes oranges Kabel verbindet **GP19** (MOSI) mit **GP16** (MISO), sodass der SPI-Port zurückliest, was er sendet.

Alle Bauteile teilen sich eine gemeinsame Masse (schwarze Kabel). Die Uhr, das EEPROM und das Potentiometer werden vom 3V3-Pin versorgt (rote Kabel). Die Verdrahtung ist unkompliziert: Sie nutzt die Standard-Pins des Pico für I2C0 (GP4 und GP5) und SPI0 (GP16 und GP19), daher muss der Code sie nicht nennen.

## Code-Analyse

Der Code ist in Arduino C++ geschrieben und verwendet die Bibliotheken `Wire` und `SPI`. Lassen Sie uns ihn Abschnitt für Abschnitt aufschlüsseln.

### Setup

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

Wir beginnen mit der Initialisierung der eingebauten LED und der seriellen Schnittstelle mit **115200 Baud**. Die Verzögerung gibt dem seriellen Monitor Zeit, sich zu verbinden.

### 1. I2C-Scanner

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

Dies scannt alle möglichen I2C-Adressen (1-126) und meldet alle, die quittieren. In dieser Schaltung sind es zwei: **0x50** (EEPROM) und **0x68** (RTC). Das EEPROM ist in Velxio ein benutzerdefinierter Chip, und um ihn zu kompilieren, müssen Sie angemeldet sein: Ohne Konto findet der Scanner nur die Uhr an 0x68, und der EEPROM-Test gibt kein Ergebnis aus.

### 2. I2C-EEPROM-Lesen/Schreiben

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

Wir schreiben den Wert **0x42** in Register 0 des EEPROMs an Adresse **0x50** und lesen ihn dann zurück, um dies zu überprüfen. Stimmen beide Werte überein, endet die Zeile mit **OK**. Dies testet das grundlegende I2C-Lesen/Schreiben.

### 3. I2C-RTC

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

Hier lesen wir die Zeitregister der DS3231-Uhr an Adresse **0x68**. Der Code liest drei Bytes (Sekunden, Minuten, Stunden), überprüft aber nur, ob das Gerät geantwortet hat: Er verwirft die Werte und gibt die Uhrzeit nicht aus.

### 4. SPI-Loopback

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

Dies führt einen einfachen SPI-Loopback durch: Es sendet **0xAB** und liest zurück, was empfangen wird. Das kurze orange Kabel verbindet MOSI (GP19) mit MISO (GP16), daher kommt das Byte unverändert zurück, und der Monitor zeigt `TX: 0xAB  RX: 0xAB`. Dies testet die SPI-Hardware.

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

Wir setzen die ADC-Auflösung auf **12 Bit** und lesen den Wert von **A0** (GP26). Die Schleiferspannung des Potentiometers wird gelesen, was einen Wert zwischen 0 und 4095 ergibt. Der Drehknopf steht anfangs in der niedrigsten Stellung, daher gibt der erste Lauf 0 aus. Drehen Sie ihn bei laufender Simulation, stoppen Sie die Simulation und starten Sie sie erneut, um einen anderen Wert zu sehen: Das Programm liest ihn nur einmal, in `setup()`.

### 6. GPIO-Blinken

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

Schließlich lassen wir die eingebaute LED dreimal blinken, um anzuzeigen, dass das Setup abgeschlossen ist. Die grüne LED hängt am selben Pin, GP25, und blinkt daher mit.

### Loop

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

Die Schleife gibt alle **3 Sekunden** eine Heartbeat-Nachricht aus, um zu zeigen, dass das Programm noch läuft.

## Wichtige Konzepte

- **Multi-Protokoll-Integration**: Die Kombination von serieller, I2C-, SPI- und ADC-Kommunikation in einem Sketch lehrt, wie man mehrere Peripheriegeräte ohne Konflikte verwaltet.
- **I2C-Adressierung**: Verstehen, wie man Geräte an bestimmten Adressen scannt und mit ihnen kommuniziert.
- **SPI-Konfiguration**: Einstellen von Taktgeschwindigkeit, Bit-Reihenfolge und Modus.
- **ADC-Auflösung**: Verwendung von `analogReadResolution()`, um eine höhere Präzision zu erzielen.
- **Serielles Debugging**: Verwendung des seriellen Monitors zur Ausgabe von Echtzeitdaten.

## Häufige Fallstricke & Debugging-Tipps

- **I2C-Pull-up-Widerstände**: Auf echter Hardware brauchen SDA und SCL Pull-up-Widerstände, und die internen des Pico sind schwach. DS3231-Module bringen eigene mit, ein einzelner 24C01-Chip nicht. Ohne ein solches Modul am Bus schalten Sie von jeder Leitung einen Widerstand von etwa 4,7 kΩ nach 3,3 V. In Velxio funktioniert der Bus auch ohne eingezeichnete Widerstände.
- **SPI-Loopback**: Wenn RX nicht 0xAB ist, prüfen Sie das Kabel zwischen GP19 (MOSI) und GP16 (MISO). Ohne dieses Kabel liest der Simulator 0xFF, und auf einem echten Board ist der Wert bedeutungslos.
- **ADC-Rauschen**: Potentiometer können verrauscht sein; das Hinzufügen eines Kondensators zwischen Schleifer und Masse hilft.
- **Fehlende Übereinstimmung der seriellen Baudrate**: Stellen Sie sicher, dass Ihr serieller Monitor auf **115200 Baud** eingestellt ist.
- **Externe LED an einem echten Pico**: Bei einem echten Pico ist GP25 nicht auf die Anschlussleisten herausgeführt; der Pin steuert nur die eingebaute LED. Auf einem Breadboard schließen Sie die grüne LED an einen freien Pin wie GP15 an und verwenden im Code dessen Nummer anstelle von `LED_BUILTIN`.

## Vorgeschlagene Erweiterungen

- Fügen Sie einen externen I2C-Sensor (z. B. Temperatur/Luftfeuchtigkeit) hinzu und zeigen Sie dessen Messwerte an.
- Verwenden Sie SPI, um ein OLED-Display anzusteuern.
- Implementieren Sie einen einfachen Datenlogger, der den ADC ausliest und Werte im EEPROM speichert.
- Fügen Sie einen Taster hinzu, um verschiedene Testmodi auszulösen.

## Probieren Sie es selbst aus!

Bereit zum Experimentieren? Öffnen Sie das Live-Beispiel in Velxio und führen Sie die Simulation aus. Sie können den Code ändern, Komponenten hinzufügen und die Ergebnisse sofort sehen.

[Starten Sie die Pico Multi-Protocol Demo auf Velxio](https://velxio.dev/examples/pico-multi-protocol)

![Velxio-Editor-Symbolleiste mit Kompilieren- und Ausführen-Steuerelementen](/blog/blog-shots/static/editor-toolbar.webp)

![Velxio-Leinwand-Symbolleiste über dem Simulations-Viewport](/blog/blog-shots/static/canvas-toolbar.webp)

![Velxio-Komponentenauswahl-Modal zum Durchsuchen von Teilen nach Kategorie](/blog/blog-shots/static/component-picker.webp)

Viel Spaß beim Hacken!
