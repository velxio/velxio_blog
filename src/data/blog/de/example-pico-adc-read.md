---
author: Velxio
pubDatetime: 2026-06-14T05:02:33Z
title: "Analoge Sensoren am Raspberry Pi Pico mit Velxio auslesen"
translationKey: example-pico-adc-read
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - adc
  - analog-eingabe
  - temperatursensor
  - potenziometer
  - arduino
  - anfänger
description: "Ein anfängerfreundliches Tutorial zur Nutzung des ADC des Raspberry Pi Pico zum Auslesen analoger Eingänge und des internen Temperatursensors, mit Schaltungs- und Code-Durchgängen."
ogImage: "/blog/blog-shots/examples/pico-adc-read/circuit-2026-12.webp"
---
## Einleitung

Willkommen zu einem weiteren praxisnahen Tutorial auf dem Velxio-Blog! Heute tauchen wir in den **ADC (Analog-Digital-Wandler) des Raspberry Pi Pico** ein. Der Pico ist ein leistungsstarkes kleines Board, und eine seiner coolsten Funktionen ist die Fähigkeit, analoge Spannungen auszulesen, perfekt für Sensoren, Potenziometer und mehr. In diesem Beispiel lesen wir zwei Potenziometer aus, sehen, was ein analoger Eingang liefert, an den nichts angeschlossen ist, und lernen, wie man den internen Temperatursensor ausliest. Das alles läuft direkt in Ihrem Browser mit der SPICE-genauen Simulation von Velxio.

![Schaltplan des pico-adc-read auf der Velxio-Simulator-Leinwand](/blog/blog-shots/examples/pico-adc-read/circuit-2026-12.webp)

## Schaltungsdurchgang

Schauen wir uns die Schaltung an. Wir haben einen Raspberry Pi Pico, der mit zwei Potenziometern verbunden ist.

### Komponenten

- **Raspberry Pi Pico**: Das Gehirn der Schaltung.
- **Potenziometer A0** (pot-a0): Verbunden mit GPIO26 (A0). Sein Schleifer (SIG) geht zu A0, VCC zu 3,3V und GND zu Masse.
- **Potenziometer A1** (pot-a1): Verbunden mit GPIO27 (A1). Gleiche Verdrahtung: SIG zu A1, VCC zu 3,3V, GND zu Masse.

### Verdrahtungsdetails

- **A0 (GP26)** ist über ein blaues Kabel (`#4488ff`) mit dem SIG-Pin von pot-a0 verbunden.
- **A1 (GP27)** ist über ein grünes Kabel (`#44cc44`) mit dem SIG-Pin von pot-a1 verbunden.
- **A2 (GP28)** ist mit nichts verbunden, obwohl der Sketch auch diesen Pin liest.
- Beide Potenziometer teilen sich die 3,3V-Schiene (rote Kabel) und Masse (schwarze Kabel) vom Pico.

Hinweis: Die ADC-Pins des Pico sind 3,3V-tolerant, daher verwenden wir die 3,3V-Versorgung. Die Potenziometer fungieren als Spannungsteiler und liefern eine variable Spannung von 0 bis 3,3V an ihrem Schleifer.

## Code-Durchgang

Betrachten wir nun den Code. Er ist in Arduino-ähnlichem C++ für den Raspberry Pi Pico geschrieben.

```cpp
// Raspberry Pi Pico — ADC Read Test
// Reads analog values from A0-A2 (GPIO26-28) and the internal temp sensor

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("=== Pico ADC Read ===");
  Serial.println("A0=GP26  A1=GP27  A2=GP28  Temp=internal");
  Serial.println("12-bit resolution (0-4095), 3.3V ref");
  Serial.println();

  analogReadResolution(12);
}

void loop() {
  int a0 = analogRead(A0);
  int a1 = analogRead(A1);
  int a2 = analogRead(A2);

  // Internal temperature sensor on channel 4
  // T = 27 - (V - 0.706) / 0.001721
  int tempRaw = analogRead(A3);  // Channel 4 mapped to A3 by Pico core
  float voltage = tempRaw * 3.3f / 4095.0f;
  float tempC = 27.0f - (voltage - 0.706f) / 0.001721f;

  Serial.print("A0: ");
  Serial.print(a0);
  Serial.print("  A1: ");
  Serial.print(a1);
  Serial.print("  A2: ");
  Serial.print(a2);
  Serial.print("  Temp: ");
  Serial.print(tempC, 1);
  Serial.println(" C");

  delay(1000);
}
```

### Wichtige Punkte

- **`analogReadResolution(12)`**: Lässt `analogRead()` alle 12 Bit des Pico-ADC zurückgeben (0-4095). Ohne diese Zeile liefert der Arduino-Kern für den Pico nur 10 Bit (0-1023).
- **`analogRead(A0)`**: Liest die Spannung an GPIO26 (A0). Der Pico-Kern ordnet A0 GPIO26 zu, A1 GPIO27, A2 GPIO28 und A3 GPIO29. Laut dem Kommentar im Sketch ist A3 der Temperatursensor, aber das stimmt nicht: Auf dem Pico-Board misst GPIO29 die Versorgungsspannung (VSYS geteilt durch drei).
- **Temperaturberechnung**: Der interne Sensor gibt eine Spannung aus, die sinkt, wenn der Chip wärmer wird. Die Formel `T = 27 - (V - 0.706) / 0.001721` wandelt die Spannung in Grad Celsius um. Die Konstante 0,706V ist die Spannung bei 27°C, und 0,001721 V/°C ist die Steigung. In diesem Sketch bekommt die Formel die Spannung von A3 statt der des Sensors, daher ergibt die ausgegebene Temperatur keinen Sinn. Um den echten Sensor auszulesen, der am ADC-Kanal 4 liegt, ersetzen Sie die drei Zeilen, die `tempRaw`, `voltage` und `tempC` berechnen, durch diese eine: `float tempC = analogReadTemp();`.
- **Serielle Ausgabe**: Die Ergebnisse werden jede Sekunde ausgegeben.

Wenn Sie den Sketch ausführen, zeigt der Serielle Monitor Folgendes:

```text
=== Pico ADC Read ===
A0=GP26  A1=GP27  A2=GP28  Temp=internal
12-bit resolution (0-4095), 3.3V ref

A0: 0  A1: 0  A2: 2048  Temp: -521.8 C
A0: 0  A1: 0  A2: 2048  Temp: -521.8 C
```

Beide Potenziometer beginnen bei null. Drehen Sie eines mit der Maus, während die Simulation läuft, und seine Zahl steigt bis auf 4095. A2 bleibt bei 2048, weil dort nichts angeschlossen ist. Die -521.8 C sind die oben erklärte falsche Temperatur: Mit `analogReadTemp()` werden daraus etwa 27 C.

## Schlüsselkonzepte

- **ADC-Auflösung**: Der ADC des Pico ist 12-Bit, was bedeutet, dass er 4096 diskrete Spannungspegel (0 bis 4095) darstellen kann. Die Referenzspannung beträgt 3,3V, daher beträgt jeder Schritt etwa 0,8 mV.
- **Analog vs. Digital**: Potenziometer liefern eine kontinuierliche Spannung; der ADC wandelt sie in eine digitale Zahl um.
- **Interner Temperatursensor**: Eine praktische Funktion zur Überwachung der Chiptemperatur ohne externe Komponenten.
- **Spannungsteiler**: Das Potenziometer fungiert als Spannungsteiler und gibt einen Bruchteil der Versorgungsspannung ab.

## Häufige Fallstricke & Debugging-Tipps

- **Falsche Pin-Zuordnung**: Denken Sie daran, dass A0 GPIO26 ist, A1 GPIO27 und A2 GPIO28. Der interne Temperatursensor liegt an keinem Pin: Lesen Sie ihn mit `analogReadTemp()` aus, nicht mit `analogRead(A3)`.
- **Schwebende Pins**: Wenn der Schleifer eines Potenziometers nicht angeschlossen ist, kann der ADC-Wert zufällig sein. Stellen Sie immer eine feste Verbindung sicher. In dieser Schaltung ist A2 ein schwebender Pin: Velxio zeigt konstant 2048 an, auf einem echten Board schwankt die Zahl dagegen.
- **Serieller Monitor**: Er öffnet sich von selbst, wenn Sie den Sketch ausführen, und das Bildschirm-Symbol über der Leinwand (**Seriellen Monitor umschalten**) blendet ihn ein oder aus. Der Sketch sendet mit 115200 Baud: Lassen Sie die Rate des Monitors auf **Auto** oder wählen Sie 115200.
- **Messwerte bleiben bei 0**: A0 und A1 geben 0 aus, bis Sie die Potenziometer drehen. Eine Null direkt nach dem Start ist also kein Verdrahtungsfehler.

## Vorschläge für Erweiterungen

- **Ein drittes Potenziometer hinzufügen**: Verdrahten Sie ein drittes Potenziometer mit GPIO28 (A2), dazu VCC mit 3,3V und GND mit Masse. Der Sketch liest A2 bereits und gibt den Wert aus, der Code bleibt also gleich.
- **Die LED auf dem Board einschalten**: Fügen Sie `pinMode(LED_BUILTIN, OUTPUT);` in `setup()` ein und `digitalWrite(LED_BUILTIN, a0 > 2048);` in `loop()`, nach den Messungen. Die eingebaute LED des Pico (GP25) leuchtet, sobald das erste Potenziometer über die Mitte hinaus gedreht ist.
- **Volt ausgeben**: Geben Sie `a0 * 3.3f / 4095.0f` neben dem ersten Messwert aus, um die Spannung am Schleifer zu sehen, von 0 bis 3,3V.
- **Externe Sensoren verwenden**: Ersetzen Sie die Potenziometer durch einen Lichtsensor und einen Temperatursensor. Die Komponentenauswahl bietet beide mit analogem Ausgang: Schließen Sie AO des **Photoresistor Sensor** und OUT des **NTC Temperature Sensor** dort an, wo die SIG-Pins waren, und derselbe Sketch liest sie aus.

## Probieren Sie es selbst aus!

Bereit zum Experimentieren? Öffnen Sie das Live-Beispiel in Velxio und beginnen Sie, die Schaltung oder den Code anzupassen. Klicken Sie auf den untenstehenden Link, um die Simulation direkt in Ihrem Browser zu starten.

[**Starten Sie das Pico ADC Read Beispiel auf Velxio**](https://velxio.dev/examples/pico-adc-read)

Viel Spaß beim Tüfteln!
