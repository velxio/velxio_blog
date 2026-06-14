---
author: Velxio
pubDatetime: 2026-05-10T05:01:06Z
title: "Farb-TFT-Display mit ILI9341 und Arduino auf Velxio"
translationKey: example-tft-display
featured: false
draft: false
tags:
  - arduino
  - tft
  - ili9341
  - spi
  - display
  - animation
  - simulator
description: "Schritt-für-Schritt-Anleitung zur Verwendung eines ILI9341 TFT-Displays mit Arduino Uno im Velxio Simulator. Inklusive Schaltungsaufbau, Code-Erklärung und Bouncing-Ball-Animation."
ogImage: "/blog/blog-shots/examples/tft-display/circuit.webp"
---
## Einleitung

Farb-TFT-Displays sind eine fantastische Möglichkeit, Ihren Arduino-Projekten reichhaltige visuelle Rückmeldungen hinzuzufügen. In diesem Tutorial verwenden wir das **ILI9341** 240x320 Pixel Display mit einem Arduino Uno, und zwar komplett im Velxio Browser-Simulator. Sie lernen, wie Sie das Display über SPI anschließen, die notwendigen Bibliotheken installieren und Code schreiben, der statische UI-Elemente zeichnet und einen springenden Ball animiert. Keine Hardware erforderlich – nur Ihr Browser!

![Schaltplan des TFT-Displays auf der Velxio Simulator-Leinwand](/blog/blog-shots/examples/tft-display/circuit.webp)

## Schaltungsaufbau

Die Schaltung besteht aus einem Arduino Uno und einem ILI9341 TFT-Display. Das Display kommuniziert über SPI, daher verwenden wir die folgenden Verbindungen:

- **SCK (Serial Clock)** → Arduino Pin **13** (orangefarbenes Kabel)
- **MOSI (Master Out Slave In)** → Arduino Pin **11** (orangefarbenes Kabel)
- **CS (Chip Select)** → Arduino Pin **10** (blaues Kabel)
- **D/C (Data/Command)** → Arduino Pin **9** (grünes Kabel)
- **RST (Reset)** → Arduino Pin **8** (rotes Kabel)
- **LED (Hintergrundbeleuchtung)** → Arduino Pin **7** (weißes Kabel)

Zusätzlich benötigt das Display Strom (VCC und GND), die an die 5V- und GND-Pins des Arduino angeschlossen werden (in der Kabelliste nicht aufgeführt, aber impliziert). Der Pin für die Hintergrundbeleuchtung wird über einen digitalen Ausgang gesteuert, um das Display einzuschalten.

![Velxio Komponentenauswahl-Modal mit Durchsuchen von Teilen nach Kategorie](/blog/blog-shots/static/component-picker.webp)

## Code-Erklärung

Lassen Sie uns den Code Schritt für Schritt durchgehen.

### Includes und Pin-Definitionen

```cpp
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>
#include <SPI.h>

#define TFT_CS   10
#define TFT_DC    9
#define TFT_RST   8
#define TFT_LED   7
```

Wir binden die Adafruit GFX- und ILI9341-Bibliotheken sowie die SPI-Bibliothek ein. Die Pins werden als Konstanten definiert, die unserer Verkabelung entsprechen.

### Display-Initialisierung

```cpp
Adafruit_ILI9341 tft(TFT_CS, TFT_DC, TFT_RST);

void setup() {
  pinMode(TFT_LED, OUTPUT);
  digitalWrite(TFT_LED, HIGH);

  tft.begin();
  drawStaticUI();
}
```

Wir erstellen ein Display-Objekt mit den Steuerpins. In `setup()` schalten wir die Hintergrundbeleuchtung ein, indem wir Pin 7 auf HIGH setzen, initialisieren dann das Display und zeichnen die statische Benutzeroberfläche.

### Statische UI-Zeichnung

```cpp
void drawStaticUI() {
  tft.fillScreen(BG_COLOR);

  // Titel
  tft.setTextSize(3);
  tft.setTextColor(tft.color565(255, 220, 0));
  tft.setCursor(20, 10);
  tft.print("VELXIO TFT");

  // Untertitel
  tft.setTextSize(2);
  tft.setTextColor(tft.color565(180, 180, 255));
  tft.setCursor(30, 50);
  tft.print("ILI9341 Demo");

  // Farbpaletten-Balken
  tft.fillRect(10, 82, 70, 18, tft.color565(220, 50, 50));
  tft.fillRect(85, 82, 70, 18, tft.color565(50, 200, 50));
  tft.fillRect(160, 82, 70, 18, tft.color565(50, 100, 240));

  // Spielfeld-Rahmen
  tft.drawRect(FX, FY, FW, FH, tft.color565(80, 80, 130));
}
```

Diese Funktion füllt den Bildschirm mit einem dunkelblauen Hintergrund, gibt einen Titel und Untertitel in verschiedenen Farben und Größen aus, zeichnet drei farbige Rechtecke als Palette und umrandet einen Spielfeldbereich, in dem der Ball springen wird.

### Bouncing-Ball-Animation

```cpp
int ballX = 120, ballY = 200;
int ballDX = 3, ballDY = 2;
const int BALL_R = 10;

const int FX = 5, FY = 110, FW = 230, FH = 200;

void loop() {
  // Alten Ball löschen
  tft.fillCircle(ballX, ballY, BALL_R, BG_COLOR);

  // Position aktualisieren
  ballX += ballDX;
  ballY += ballDY;

  // Abprallen von den Feldrändern
  if (ballX < FX + BALL_R + 1 || ballX > FX + FW - BALL_R - 1) ballDX = -ballDX;
  if (ballY < FY + BALL_R + 1 || ballY > FY + FH - BALL_R - 1) ballDY = -ballDY;

  // Ball zeichnen
  tft.fillCircle(ballX, ballY, BALL_R, tft.color565(255, 140, 0));

  delay(30);
}
```

In `loop()` löschen wir den Ball, indem wir an seiner aktuellen Position einen Kreis in der Hintergrundfarbe zeichnen, aktualisieren seine Koordinaten durch Hinzufügen der Geschwindigkeitskomponenten, prüfen auf Kollisionen mit den Spielfeldgrenzen (Richtungsumkehr bei Bedarf) und zeichnen dann den Ball in Orange. Eine Verzögerung von 30 ms erzeugt eine flüssige Animation.

![Quellcode für das TFT-Display im Velxio Monaco Editor](/blog/blog-shots/examples/tft-display/code.webp)

## Wichtige Konzepte

- **SPI-Kommunikation**: Der ILI9341 verwendet SPI für schnelle Datenübertragung. Die Pins SCK, MOSI, CS und D/C sind essenziell.
- **Adafruit GFX Bibliothek**: Stellt Zeichenprimitive wie `fillScreen`, `fillRect`, `drawRect`, `fillCircle` und Textdarstellung bereit.
- **Farbformat**: Die Funktion `color565(r,g,b)` konvertiert 8-Bit RGB in das 16-Bit 565-Format, das vom Display verwendet wird.
- **Double Buffering (simuliert)**: Wir löschen und zeichnen den Ball in jedem Frame neu. Für komplexere Animationen sollten Sie einen Framebuffer in Betracht ziehen.

## Häufige Fallstricke und Debugging-Tipps

- **Falsche Pin-Zuordnung**: Überprüfen Sie, ob Ihre #defines mit der tatsächlichen Verkabelung übereinstimmen. Eine Abweichung kann zu keinem Display oder verstümmelter Ausgabe führen.
- **Fehlende Bibliotheken**: Der Code benötigt sowohl die **Adafruit GFX Bibliothek** als auch **Adafruit ILI9341**. In Velxio können Sie diese über den Bibliotheksmanager hinzufügen.

![Bibliotheksmanager-Modal mit den vom TFT-Display verwendeten Bibliotheken](/blog/blog-shots/examples/tft-display/libraries.webp)

- **Hintergrundbeleuchtung aus**: Wenn das Display dunkel erscheint, stellen Sie sicher, dass der LED-Pin auf HIGH gesetzt ist. In Velxio wird die Hintergrundbeleuchtung simuliert, aber der Code steuert sie trotzdem.
- **SPI-Konflikte**: Wenn Sie weitere SPI-Geräte hinzufügen, stellen Sie sicher, dass diese eindeutige CS-Pins haben und nicht gleichzeitig ausgewählt werden.
- **Langsame Animation**: Das `delay(30)` ist für einen einfachen Ball in Ordnung. Für schnellere Updates reduzieren Sie die Verzögerung oder optimieren Sie die Zeichnung.

## Vorgeschlagene Erweiterungen

- **Touch-Eingabe hinzufügen**: Der ILI9341 kann mit einem Touch-Controller (z.B. XPT2046) gekoppelt werden, um interaktive Schaltflächen zu erstellen.
- **Sensordaten anzeigen**: Lesen Sie einen Temperatursensor aus und zeigen Sie den Wert auf dem Bildschirm an.
- **Spieleentwicklung**: Verwandeln Sie den springenden Ball in ein Pong-Spiel mit Schlägern, die über Potentiometer gesteuert werden.
- **Bitmap-Bilder**: Verwenden Sie `drawBitmap`, um benutzerdefinierte Grafiken oder Sprites anzuzeigen.

## Probieren Sie es selbst aus!

Bereit, es in Aktion zu sehen? Öffnen Sie das Live-Beispiel auf Velxio und starten Sie die Simulation. Sie können den Code bearbeiten, Farben ändern oder die Ballgeschwindigkeit anpassen. Keine Downloads, keine Einrichtung – einfach klicken und lernen.

[**Starten Sie die TFT-Display Demo auf Velxio**](https://velxio.dev/examples/tft-display)

![Velxio Editor-Symbolleiste mit Compile- und Run-Steuerelementen](/blog/blog-shots/static/editor-toolbar.webp)

Viel Spaß beim Tüfteln!
