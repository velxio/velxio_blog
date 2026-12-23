---
author: Velxio
pubDatetime: 2026-06-13T05:02:50Z
title: "Pico SPI Loopback: Testen Sie die serielle Kommunikation Ihres RP2040"
translationKey: example-pico-spi-loopback
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - spi
  - loopback
  - kommunikation
  - arduino
description: "Eine Schritt-für-Schritt-Anleitung zum Aufbau und Test eines SPI-Loopbacks auf dem Raspberry Pi Pico mit Velxios In-Browser-Simulator. Inklusive Schaltungsaufbau, Code-Erklärung und Debugging-Tipps."
ogImage: "/blog/blog-shots/examples/pico-spi-loopback/circuit-2026-12.webp"
---
## Einführung

SPI (Serial Peripheral Interface) ist ein synchrones serielles Kommunikationsprotokoll, das häufig verwendet wird, um Mikrocontroller mit Sensoren, Displays und anderen Peripheriegeräten zu verbinden. In diesem Tutorial bauen wir einen einfachen SPI-Loopback-Test auf dem Raspberry Pi Pico mit dem Velxio In-Browser-Simulator. Der Pico sendet fünf Bytes über SPI0, und ein einziger Draht von seinem MOSI-Pin zu seinem MISO-Pin bringt jedes davon sofort zurück. Dies ist eine großartige Möglichkeit, um zu überprüfen, ob Ihre SPI-Hardware und Verkabelung korrekt funktionieren, bevor Sie zu komplexeren Projekten übergehen.

![Schaltplan des Pico-SPI-Loopbacks auf der Velxio-Simulator-Leinwand](/blog/blog-shots/examples/pico-spi-loopback/circuit-2026-12.webp)

## Schaltungsaufbau

Schauen wir uns die Komponenten und die Verkabelung in dieser Schaltung an.

### Komponenten

- **Raspberry Pi Pico** (das Gehirn der Schaltung)
- **Ein Verbindungsdraht**, im Simulator orange, der den MOSI-Pin (GP19) mit dem MISO-Pin (GP16) verbindet

### Verkabelung

Die SPI0-Pins des Pico sind wie folgt zugeordnet:
- **MOSI (Master Out Slave In)**: GP19, physischer Pin 25 (SPI0 TX im Pinout des Pico)
- **MISO (Master In Slave Out)**: GP16, physischer Pin 21 (SPI0 RX)
- **SCK (Serial Clock)**: GP18, physischer Pin 24, in diesem Test nicht angeschlossen
- **CS (Chip Select)**: GP17, physischer Pin 22, wird in diesem Loopback-Test nicht verwendet

Es ist nur ein einziger Draht anzuschließen: der orange (`#ff8800`), von GP19 zu GP16. Beide Enden liegen auf demselben Board, daher braucht die Schaltung sonst nichts, nicht einmal einen Massedraht.

Dieser einfache Aufbau schließt die Schleife: Alles, was der Pico über MOSI sendet, kommt sofort über MISO zu ihm zurück.

## Code-Erklärung

Hier ist der vollständige Arduino-Sketch für den Pico:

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

### Wie es funktioniert

1. **Serielle Einrichtung**: Wir starten die serielle Kommunikation mit 115200 Baud, um die Ergebnisse im seriellen Monitor auszugeben.
2. **SPI-Initialisierung**: `SPI.begin()` initialisiert das SPI0-Peripheriegerät. `SPI.beginTransaction()` konfiguriert den Bus mit einer Taktfrequenz von 1 MHz, MSB-first Datenreihenfolge und SPI-Modus 0 (CPOL=0, CPHA=0).
3. **Testdaten**: Wir definieren ein Array von fünf Testbytes: `0x55`, `0xAA`, `0xFF`, `0x00` und `0x42`. Diese decken alternierende Bits, alle Einsen, alle Nullen und ein gemischtes Muster ab.
4. **Loopback-Übertragung**: Für jedes Byte rufen wir `SPI.transfer()` auf. Die Funktion sendet ein Byte über MOSI und empfängt gleichzeitig eines über MISO. Da der Draht beide Pins verbindet, sollte das empfangene Byte mit dem gesendeten Byte übereinstimmen.
5. **Ergebnisanzeige**: Der Sketch gibt die gesendeten (TX) und empfangenen (RX) Bytes in hexadezimaler Form aus, zusammen mit einem "MATCH"- oder "DIFFER"-Status.
6. **Bereinigung**: `SPI.endTransaction()` gibt den SPI-Bus frei.

Wenn Sie den Sketch ausführen, zeigt der serielle Monitor Folgendes:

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

## Wichtige Konzepte

- **SPI-Protokoll**: SPI ist ein vollduplexes, synchrones Protokoll mit einem Master (dem Pico) und einem oder mehreren Slaves. Es verwendet vier Leitungen: MOSI, MISO, SCK und CS (Chip Select). In diesem Loopback-Test sind nur MOSI und MISO verdrahtet: Der Pico gibt seinen Takt weiterhin an GP18 aus, aber es gibt keinen zweiten Chip, der ihn nutzt oder der ausgewählt werden müsste.
- **Loopback**: Die Verbindung von MOSI mit MISO ermöglicht es dem Master, seine eigenen gesendeten Daten zu empfangen. Dies ist ein üblicher Test, um zu überprüfen, ob die SPI-Hardware und die Verkabelung funktionieren.
- **SPI-Modi**: Der Modus (0, 1, 2 oder 3) definiert die Taktpolarität und -phase. Modus 0 (CPOL=0, CPHA=0) ist der gebräuchlichste.
- **Baudrate**: Die Baudrate des seriellen Monitors (115200) muss mit der Einstellung `Serial.begin()` im Sketch übereinstimmen.

## Häufige Fallstricke und Debugging-Tipps

- **Falsche Pin-Zuordnung**: Der Sketch legt die SPI-Pins nicht fest, daher verwendet `SPI.begin()` die Standard-Pins des Pico: GP19 für MOSI und GP16 für MISO. Auf dem Board liegen GP18, GND und GP17 dazwischen. Zählen Sie also die Pins ab, bevor Sie den Draht anschließen. In Velxio sehen Sie den Namen eines Pins, wenn Sie die Maus darauf ruhen lassen.
- **Fehlende Masse**: Diese Schaltung braucht keinen Massedraht, weil beide Pins auf demselben Board liegen. Sobald Sie ein weiteres Gerät anschließen, verbinden Sie dessen GND mit dem GND des Pico: Ohne gemeinsame Masse kommen die Signale nicht zuverlässig an.
- **Serieller Monitor zeigt keine Ausgabe**: Der serielle Monitor öffnet sich von selbst, wenn Sie den Sketch ausführen, und das Bildschirm-Symbol über der Leinwand (**Seriellen Monitor umschalten**) blendet ihn ein oder aus. Der Sketch sendet mit 115200 Baud: Lassen Sie die Rate des Monitors auf **Auto** oder wählen Sie 115200.
- **Nach dem Test kommt keine Ausgabe mehr**: Der Test läuft nur einmal. Die Bytes werden in `setup()` gesendet, und `loop()` wartet nur. Stoppen Sie die Simulation und starten Sie sie erneut, um den Test zu wiederholen.
- **Loopback funktioniert nicht**: Wenn eine Zeile DIFFER meldet, verbindet der Draht GP19 nicht mit GP16. Ist an MISO nichts angeschlossen, liest Velxio für jedes Byte 0xFF, sodass nur die Zeile mit 0xFF MATCH meldet, und das rein zufällig. Ein echter Pico liest in diesem Fall meist 0x00, weil beim Start der interne Pull-down-Widerstand seiner Pins aktiviert ist, und dann stimmt zufällig die Zeile mit 0x00 überein.

## Vorschläge für Erweiterungen

- **Die Schleife unterbrechen**: Stoppen Sie die Simulation, klicken Sie auf den Draht, löschen Sie ihn und führen Sie den Sketch erneut aus. Vier der fünf Zeilen melden jetzt DIFFER: So sieht eine unterbrochene MISO-Leitung aus.
- **Einen anderen SPI-Modus verwenden**: Ändern Sie `SPI_MODE0` in `SPI_MODE1`, `SPI_MODE2` oder `SPI_MODE3`. Alle fünf Zeilen melden weiterhin MATCH, weil der Pico mit demselben Takt sendet und liest. Der Modus wird wichtig, sobald ein weiterer Chip am Bus hängt, denn beide müssen denselben verwenden.
- **Taktrate erhöhen**: Ändern Sie `1000000` in `8000000` (8 MHz) oder `16000000` (16 MHz). Bei einem so kurzen Draht sollten die Bytes weiterhin übereinstimmen.
- **Eigene Bytes senden**: Fügen Sie `testBytes` weitere Werte hinzu. Die `for`-Schleife sendet sie ebenfalls, weil `count` aus `sizeof(testBytes)` berechnet wird.
- **Mit einem echten SPI-Gerät verbinden**: Ersetzen Sie den Loopback durch einen SPI-Sensor (z. B. Temperatursensor) und lesen Sie dessen Daten aus.

## Probieren Sie es selbst aus

Bereit, dieses Projekt zu bauen? Öffnen Sie das Live-Beispiel in Velxio und beginnen Sie zu experimentieren:

[**Pico SPI Loopback in Velxio öffnen**](https://velxio.dev/examples/pico-spi-loopback)

Verwenden Sie die Velxio-Editor-Symbolleiste, um den Code zu kompilieren und auszuführen, und öffnen Sie den seriellen Monitor, um die Ergebnisse zu sehen. Die Leinwand-Symbolleiste ermöglicht es Ihnen, die Schaltung zu zoomen und zu verschieben. Wenn Sie Komponenten hinzufügen müssen, verwenden Sie die Komponentenauswahl.

![Velxio Editor-Symbolleiste mit Kompilieren- und Ausführen-Steuerelementen](/blog/blog-shots/static/editor-toolbar.webp)

![Velxio Leinwand-Symbolleiste über dem Simulations-Viewport](/blog/blog-shots/static/canvas-toolbar.webp)

![Velxio Komponentenauswahl-Modal zum Durchsuchen von Teilen nach Kategorie](/blog/blog-shots/static/component-picker.webp)

Viel Spaß beim Bauen!
