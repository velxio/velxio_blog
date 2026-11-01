---
author: Velxio
pubDatetime: 2026-10-31T08:00:00Z
title: "Analoge Elektronik im Browser: sieben Schaltungen zum Ausführen und Messen"
translationKey: analog-electronics-in-the-browser
featured: true
draft: false
tags:
  - analog
  - elektronik
  - spice
  - transistor
  - op-amp
  - stromversorgung
  - arduino
  - esp32
ogImage: "/blog/blog-shots/projects/analog-electronics/card-wide.webp"
description: "Sieben Analogprojekte im Simulator von Velxio: das Ohmsche Gesetz mit einer LED, ein lineares 5-V-Netzteil, ein Transistor-Nachtlicht, ein Emitterverstärker, ein Op-Amp-Thermostat, ein Arduino-PWM-DAC und ein ESP32-Lüfterregler. Jedes läuft im Browser mit echten Messgeräten und einem Oszilloskop, und jede Zahl im Artikel wurde im Simulator gemessen und gegen die Formel geprüft."
---

![Das 5-V-Netzteil in Velxio: zwei Signalgeneratoren als mittelangezapfter Transformator, zwei 1N4007-Dioden, ein Ladekondensator und ein 7805-Regler, wobei das Oszilloskop die 12-V-AC-Eingangsspannung und die gleichgerichtete Spannung zeigt](/blog/blog-shots/projects/analog-electronics/power-supply.webp)

Die meisten Arduino-Tutorials springen direkt zum Code. Doch die Bauteile rund um den Mikrocontroller sind analog: der Widerstand, der eine LED am Leben hält, der Spannungsteiler, der einen Sensor in eine Spannung verwandelt, der Transistor, der einen Motor schaltet, der Regler, der aus einem Steckernetzteil 5 V macht. Wenn eines davon falsch ist, hilft kein Code der Welt.

Velxio simuliert auch diese Hälfte. Es führt [ngspice](https://ngspice.sourceforge.io/) aus, den quelloffenen SPICE-Schaltungssimulator, kompiliert zu WebAssembly, sodass sich Widerstände, Kondensatoren, Dioden, Transistoren, Op-Amps und Regler in deinem Browser wie ihre realen Gegenstücke verhalten. Du kannst sie mit einem Voltmeter, einem Amperemeter und einem Oszilloskop messen und jeden Wert ändern, während die Schaltung läuft.

Dieser Artikel führt durch sieben Projekte. Die ersten fünf haben überhaupt keinen Mikrocontroller, nur Bauteile. Die letzten beiden mischen analoge Schaltungen mit einem Arduino und einem ESP32. Jedes Projekt ist in der Beispielgalerie, und jede Zahl unten wurde aus dem Simulator abgelesen und gegen die Formel geprüft, die sie erklärt.

## Bevor du beginnst: die drei Messinstrumente

- **Schaltungen ohne Board laufen, sobald sie geöffnet werden.** Klicke mit der rechten Maustaste auf ein Bauteil, um seinen Inspektor zu öffnen und seinen Wert dort zu ändern: den Widerstandswert eines Widerstands, die Kapazität eines Kondensators, den Lichtpegel oder die Temperatur eines Sensors. Die Schaltung wird mit dem neuen Wert erneut gelöst.
- **Voltmeter und Amperemeter** sind Bauteile wie jedes andere: Das Voltmeter kommt parallel zu dem, was du messen willst, das Amperemeter in Reihe. In einer Gleichstromschaltung zeigen sie eine Zahl. In einer Wechselstromschaltung zeigen sie den Effektivwert, die Spitze und den Gleichspannungsmittelwert, gemessen sobald sich die Schaltung eingeschwungen hat.
- **Das Oszilloskop** zeigt, wie sich eine Spannung über die Zeit ändert. Klicke mit der rechten Maustaste auf einen Draht und wähle **Zum Scope hinzufügen**; jeder Kanal skaliert sich selbst, um das Signal einzupassen. Mit einem Board auf der Arbeitsfläche stoppe zuerst die Simulation: Während ein Sketch läuft, behält die Arbeitsfläche ihre Klicks für die Bauteile.

Eines solltest du wissen: Bei Schaltungen mit Wechselstromquellen löst Velxio ein kurzes Zeitfenster ab dem Einschalten der Versorgung (einige Zyklen des Signals) und zeigt den Scope-Verlauf dieses Fensters. Es wiederholt die Lösung, während du Dinge änderst, sodass das Bild aktuell bleibt, aber es ist keine kontinuierliche Aufzeichnung.

## 1. Eine LED und ein Widerstand: das Ohmsche Gesetz

![Eine 9-V-Batterie, ein Amperemeter mit 15,18 mA, ein 470-Ohm-Widerstand mit einem parallel geschalteten Voltmeter, das 7,136 V anzeigt, und eine leuchtende rote LED](/blog/blog-shots/projects/analog-electronics/led-ohms-law.webp)

Die erste Schaltung, die jeder Anfänger baut, und die am häufigsten falsch gebaute: Eine LED, die direkt an eine Batterie angeschlossen wird, brennt durch, weil nichts ihren Strom begrenzt. Der Widerstand in Reihe erledigt diese Aufgabe.

Die Messgeräte erzählen die ganze Geschichte:

- Das Voltmeter am 470-Ω-Widerstand zeigt **7,136 V**.
- Das Amperemeter zeigt **15,18 mA**. Das Ohmsche Gesetz sagt dasselbe: 7,136 V / 470 Ω = 15,2 mA.
- Der Rest der 9 V fällt an der LED ab: etwa **1,84 V**, die Durchlassspannung einer roten LED.

Das ist die Formel zur Wahl des Widerstands: **R = (V<sub>Versorgung</sub> − V<sub>LED</sub>) / I**. Für 15 mA aus einer 9-V-Batterie: (9 − 1,8) / 0,015 = 480 Ω, also ist 470 Ω der nächste Normwert.

**Probier es aus:** Klicke mit der rechten Maustaste auf den Widerstand und ändere ihn auf 1 kΩ. Der Strom fällt auf 7,2 mA und die LED wird dunkler, während sich ihre eigene Spannung kaum bewegt (1,81 V). Eine LED hält ihre Spannung nahezu konstant und lässt den Widerstand den Strom bestimmen.

[Öffne die Schaltung LED und Ohmsches Gesetz in Velxio](https://velxio.dev/example/analog-led-ohms-law?utm_source=blog&utm_campaign=analog-electronics)

## 2. Ein 5-V-Netzteil: Gleichrichter, Kondensator und Regler

Das klassische lineare Netzteil, das in jedem alten Steckernetzteil steckt, in vier Stufen:

1. **Transformator.** Er wandelt Netz-Wechselspannung in eine sicherere, niedrigere Wechselspannung um. Hier ist es eine mittelangezapfte 12-0-12-V-Sekundärwicklung, dargestellt als zwei Signalgeneratoren in Gegenphase (je 12 V Spitze, 50 Hz).
2. **Gleichrichter.** Zwei 1N4007-Dioden, eine pro Hälfte der Sekundärwicklung. Jede leitet in ihrer eigenen Halbwelle, sodass der Ausgang alle 10 ms einen positiven Impuls erhält: Vollwellengleichrichtung.
3. **Ladekondensator.** Der 220-µF-Kondensator lädt sich bei jeder Spitze auf und versorgt dazwischen die Last. Die Spannung, die er hält, ist nicht flach: Sie sackt zwischen den Spitzen ab. Dieser Einbruch ist die Brummspannung.
4. **Regler.** Der 7805 nimmt diese schwankende Spannung und hält seinen Ausgang exakt bei 5 V, solange sein Eingang mindestens etwa 2 V über dem Ausgang bleibt.

Das Scope-Bild oben in diesem Artikel zeigt die 12 V AC vom Transformator und die gleichgerichtete Spannung am Kondensator. Der Kondensator schwankt zwischen **10,1 V und 11,8 V**, etwa 1,7 V Brummspannung bei 50 mA Last, und das Voltmeter am Ausgang zeigt stabile **5,000 V**.

Die schnelle Schätzung für die Brummspannung ist **ΔV ≈ I / (2·f·C)**: 0,05 A / (2 × 50 Hz × 220 µF) = 2,3 V. Diese Formel geht davon aus, dass der Kondensator die Last während der gesamten Halbwelle versorgt; in Wirklichkeit laden die Dioden ihn etwas früher wieder auf, sodass die gemessenen 1,7 V niedriger sind.

**Probier es aus:** Klicke mit der rechten Maustaste auf den Kondensator und ändere ihn auf 47 µF. Die Brummspannung wächst auf 6 V, die Täler fallen auf 5,9 V, unter das, was der 7805 braucht, und sein Ausgang sackt in jedem Zyklus auf 3,9 V ab. Deshalb verwenden Netzteile große Kondensatoren.

[Öffne das 5-V-Netzteil in Velxio](https://velxio.dev/example/analog-5v-power-supply?utm_source=blog&utm_campaign=analog-electronics)

## 3. Ein Nachtlicht mit LDR und zwei Transistoren

![Nachtlicht im Dunkeln: das Lichtsensormodul, die Transistoren Q1 und Q2 und eine leuchtende gelbe LED](/blog/blog-shots/projects/analog-electronics/night-light-dark.webp)

Ein automatisches Nachtlicht, ohne Mikrocontroller und ohne Code. Ein Fotowiderstand (LDR) misst das Licht, und zwei Transistoren schalten die LED ein, wenn es dunkel wird.

Das Lichtsensormodul ist ein Spannungsteiler: der LDR oben und ein 10-kΩ-Widerstand unten. Bei Tageslicht ist der Widerstand des LDR niedrig und der Ausgang des Moduls (AO) hoch; im Dunkeln steigt er auf Hunderte von kΩ und AO fällt in Richtung 0 V.

- **Q1** ist der Schalter des Sensors. Wenn AO über etwa 0,6 V liegt, leitet Q1 und zieht die Basis von Q2 auf fast 0 V herunter.
- **Q2** treibt die LED. Solange Q1 leitet, ist Q2 aus und die LED ist dunkel. Wenn das Licht nachlässt, hört Q1 auf zu leiten, der 10-kΩ-Widerstand zieht die Basis von Q2 nach oben, Q2 schaltet ein und die LED leuchtet.

Warum zwei Transistoren? Weil einer allein das Gegenteil bewirken würde: die LED einschalten, wenn es hell ist. Die erste Stufe invertiert das Signal.

In der Simulation liegt AO bei **20 Lux** (einem dämmrigen Raum) bei 0,50 V, Q1 ist aus und die LED führt **13 mA**. Bei **30 Lux** liegt AO bei 0,67 V, Q1 schaltet ein und die LED erlischt. Klicke mit der rechten Maustaste auf den Lichtsensor und ändere **Illumination (lux)** über diesen Bereich, um ihn umzuschalten:

![Dieselbe Schaltung bei Tageslicht: die gelbe LED ist aus](/blog/blog-shots/projects/analog-electronics/night-light-day.webp)

[Öffne das Nachtlicht in Velxio](https://velxio.dev/example/analog-night-light?utm_source=blog&utm_campaign=analog-electronics)

## 4. Ein Transistorverstärker: die Emitterschaltung

![Emitterverstärker mit dem Oszilloskop: das Basissignal (grün) ist klein, das Kollektorsignal (rot) ist größer und steht auf dem Kopf](/blog/blog-shots/projects/analog-electronics/amplifier.webp)

So wird aus einem kleinen Signal ein großes: der Emitterverstärker, der Baustein jedes diskreten Audioverstärkers. Ein 1-kHz-Sinus von 0,4 V Spitze-Spitze gelangt über einen Koppelkondensator hinein und kommt am Kollektor etwa viereinhalbmal größer und auf dem Kopf stehend wieder heraus. (Die 9-V-Versorgung ist das Labornetzteil-Symbol oben links; der Signalgenerator befindet sich darunter.)

Zwei Dinge sorgen dafür, dass es funktioniert.

**Die Vorspannung.** Ein Transistor verstärkt nur, wenn er teilweise leitend ist. Der Spannungsteiler aus 47 kΩ und 10 kΩ legt die Basis auf **1,54 V**. Der Emitter liegt eine Diodenspannung tiefer, bei **0,89 V**, sodass 0,89 mA durch den 1-kΩ-Emitterwiderstand fließen. Derselbe Strom verursacht am 4,7-kΩ-Kollektorwiderstand einen Abfall von 4,2 V, sodass der Kollektor bei **4,83 V** liegt, nahe der Mitte der Versorgungsspannung, mit Spielraum in beide Richtungen.

**Die Verstärkung.** Eine Änderung an der Basis erscheint nahezu unverändert am Emitter, sodass sie den Strom um ΔV / R<sub>e</sub> ändert. Diese Stromänderung fließt durch R<sub>c</sub> und verschiebt den Kollektor um ΔV × R<sub>c</sub> / R<sub>e</sub>, und zwar in die entgegengesetzte Richtung. Die Verstärkung beträgt also **−R<sub>c</sub>/R<sub>e</sub> = −4,7**. Der Simulator misst **4,54**: Der Transistor fügt einen kleinen internen Emitterwiderstand von etwa 26 mV / I<sub>e</sub> ≈ 29 Ω hinzu, und 4700 / 1029 = 4,57.

Auf dem Oszilloskop bewegt sich die Basis (grün) um 0,4 V um 1,5 V, und der Kollektor (rot) bewegt sich um 1,8 V um 4,8 V, mit seinen Spitzen dort, wo die Basis ihre Täler hat.

**Probier es aus:** Klicke mit der rechten Maustaste auf den Signalgenerator und erhöhe seine Amplitude auf 1 V. Der Kollektor müsste dann 9 V schwingen, mehr als die Versorgung zulässt, also flacht die Spitze der Welle bei 9 V ab und der Boden bei der Sättigung: Clipping, der Klang eines übersteuerten Verstärkers.

[Den Emitterverstärker in Velxio öffnen](https://velxio.dev/example/analog-common-emitter-amp?utm_source=blog&utm_campaign=analog-electronics)

## 5. Ein Thermostat mit einem Op-Amp-Komparator

![Thermostat über seinem Sollwert: der Ausgang des LM358 ist hoch und die rote LED, die einen Lüfter darstellt, leuchtet](/blog/blog-shots/projects/analog-electronics/thermostat-hot.webp)

Ein Thermostat, der einen Lüfter einschaltet, wenn es warm wird, mit einem einzigen LM358-Op-Amp und ohne Code.

**Der Sensor.** Der Widerstand des NTC-Thermistors fällt, wenn er sich erwärmt (10 kΩ bei 25 °C, etwa 7,4 kΩ bei 32 °C). Das Modul schaltet ihn unter einen festen 10-kΩ-Widerstand, sodass seine Ausgangsspannung mit der Temperatur fällt: 2,50 V bei 25 °C, 2,12 V bei 32 °C.

**Der Sollwert.** Das Potentiometer ist ein zweiter Spannungsteiler. Sein Schleifer liegt bei **2,336 V**, der Spannung, die der Thermistor bei 28 °C liefert. Das Voltmeter zeigt sie an.

**Der Komparator.** Ein Op-Amp ohne Rückkopplung hat so viel Verstärkung, dass sein Ausgang je nachdem, welcher Eingang höher liegt, auf die eine oder andere Versorgungsschiene springt. Der Sollwert geht an den +-Eingang und der Thermistor an den −-Eingang: unterhalb von 28 °C ist die Spannung des Thermistors höher und der Ausgang liegt bei 0 V; oberhalb von 28 °C ist sie niedriger und der Ausgang springt auf etwa **3,7 V** und bringt die LED zum Leuchten. Bei 27 °C ist die LED aus, bei 29 °C ist sie an.

Warum 3,7 V und nicht 5 V? Der LM358 kann seinen Ausgang nicht bis ganz an seine positive Versorgung treiben; er bleibt etwa 1,3 V davor stehen. Projekt 6 stößt an dieselbe Grenze.

Ein echtes Thermostat fügt eine Hysterese hinzu, damit es nicht ständig ein- und ausschaltet, während die Temperatur um die Schwelle schwankt. Projekt 7 macht das im Code.

**Probier es aus:** Klicke mit der rechten Maustaste auf den Thermistor und ändere seine Temperatur, oder klicke mit der rechten Maustaste auf das Potentiometer und ändere seine Position (0 bis 1023), um den Sollwert zu verschieben.

[Das Op-Amp-Thermostat in Velxio öffnen](https://velxio.dev/example/analog-thermostat-comparator?utm_source=blog&utm_campaign=analog-electronics)

## 6. Arduino: PWM in eine echte analoge Spannung verwandeln

![Ein Arduino Uno, dessen Pin 9 einen RC-Filter und einen LM358-Spannungsfolger zurück in A0 speist, und der serielle Monitor, der die erwarteten und die gemessenen Spannungen vergleicht](/blog/blog-shots/projects/analog-electronics/arduino-dac.webp)

Ein Arduino Uno hat keinen DAC: `analogWrite()` gibt keine Spannung aus, sondern PWM, eine 490-Hz-Rechteckwelle, deren Tastverhältnis den Mittelwert bestimmt. Eine LED oder ein Motor kümmert das nicht, aber viele Schaltungen brauchen eine echte, konstante Spannung. Ein analoger Filter erzeugt eine.

- **RC-Tiefpassfilter.** 10 kΩ und 10 µF mitteln das PWM. Seine Zeitkonstante τ = R·C = 0,1 s ist fünfzigmal so groß wie die PWM-Periode, sodass die 490-Hz-Welligkeit fast vollständig entfernt wird. Der Preis ist die Geschwindigkeit: Nach einer Änderung braucht der Ausgang etwa 5τ = 0,5 s, um sich einzuschwingen.
- **Spannungsfolger.** Ein LM358, dessen Ausgang mit seinem −-Eingang verbunden ist, kopiert die Spannung des Filters auf seinen Ausgang. Er entnimmt dem Filter fast keinen Strom, sodass alles, was du als Nächstes anschließt, die Spannung nicht herunterzieht.
- **Rückkopplung.** A0 liest das Ergebnis zurück, und der Sketch gibt aus, was angefordert wurde und was herauskam.

```
PWM 0    expected 0.00 V  measured 0.02 V
PWM 64   expected 1.25 V  measured 1.26 V
PWM 128  expected 2.51 V  measured 2.51 V
PWM 192  expected 3.76 V  measured 3.77 V
PWM 255  expected 5.00 V  measured 4.03 V
```

Bis 192 ist der DAC auf 10 mV genau. Bei 255 bleibt er bei 4,03 V stehen: Der Filter erreicht zwar 5 V, aber der LM358, der mit 5 V versorgt wird, kann seinen Ausgang nicht so hoch treiben. Die Lösung ist ein Rail-to-Rail-Op-Amp wie der MCP6002, oder man nutzt nur den Bereich, den der LM358 erreichen kann.

[Den Arduino-PWM-DAC in Velxio öffnen](https://velxio.dev/example/arduino-pwm-dac-opamp?utm_source=blog&utm_campaign=analog-electronics)

## 7. ESP32: ein Thermometer, das einen Lüfter schaltet

![Ein ESP32, der einen NTC-Thermistor an GPIO34 liest und einen Lüfter (eine grüne LED) über einen 2N7000-MOSFET schaltet, während der serielle Monitor 35.0 C fan ON ausgibt](/blog/blog-shots/projects/analog-electronics/esp32-fan.webp)

Wieder das Thermostat, diesmal entscheidet ein Mikrocontroller, sodass er Dinge tun kann, die ein Komparator nicht kann: die Temperatur in Grad anzeigen und eine Hysterese hinzufügen.

**Die Temperatur messen.** Der Ausgang des NTC-Moduls geht an GPIO34, einen reinen Eingangspin am ersten ADC des ESP32. Der Sketch mittelt 16 Messungen, berechnet den Widerstand des Thermistors aus dem Spannungsteiler (R = 10 kΩ × V / (3,3 V − V)) und rechnet ihn mit der Beta-Gleichung aus dem Datenblatt des Thermistors in Grad um: 1/T = 1/T₀ + ln(R/R₀)/β, mit R₀ = 10 kΩ bei T₀ = 25 °C und β = 3950. Der serielle Monitor gibt 25,0 °C aus, wenn der Thermistor auf 25 °C eingestellt ist, und 35,0 °C bei 35 °C.

**Die Last schalten.** Ein GPIO-Pin kann ein paar Milliampere liefern, nicht die Hunderte, die ein Lüfter braucht. Stattdessen treibt GPIO25 das Gate eines 2N7000-MOSFET über einen 100-Ω-Widerstand an, und der MOSFET verbindet den Lüfter (hier eine grüne LED) mit Masse. Bei 35 °C liegt der Drain bei 0,06 V: Der MOSFET ist vollständig leitend.

**Hysterese.** Der Lüfter schaltet sich bei 30 °C ein und erst unterhalb von 28 °C wieder aus. Ohne diese 2-°C-Lücke würde eine Temperatur, die um die Schwelle schwankt, den Lüfter jede Sekunde ein- und ausschalten.

Für einen echten Lüfter verwende einen Logic-Level-MOSFET, der für den Strom des Lüfters ausgelegt ist (der 2N7000 eignet sich nur für kleine Lasten), und eine Diode parallel zum Lüfter, um die Spannungsspitze des Motors beim Abschalten aufzunehmen.

[Das ESP32-Thermometer und den Lüfter in Velxio öffnen](https://velxio.dev/example/esp32-ntc-fan-control?utm_source=blog&utm_campaign=analog-electronics)

## Was wir beim Bauen dieser Projekte behoben haben

Diesen Artikel zu schreiben bedeutete, jede Schaltung zu messen, und die Messungen brachten Probleme im Simulator ans Licht, die alle vor der Veröffentlichung behoben wurden:

- Nach `analogWrite(pin, 0)` oder `analogWrite(pin, 255)` im Anschluss an einen PWM-Wert sah die Schaltung weiterhin den alten PWM-Pegel. Die Tabelle von Projekt 6 hat das aufgedeckt.
- Das Voltmeter und das Amperemeter mittelten den Einschaltvorgang in ihre AC-Messwerte ein: Der Ausgang des 7805 zeigte 3,47 V statt 5 V.
- Die analogen Kanäle des Oszilloskops hatten einen festen Bereich von ±4 V, sodass ein 5-V- oder 12-V-Signal außerhalb des Bildschirms gezeichnet wurde. Sie skalieren sich jetzt selbst.
- Spannungsregler entnahmen ihrem Eingang keinen Strom, sodass ein Netzteil überhaupt keine Welligkeit zeigte.

Wenn du eine analoge Schaltung in Velxio baust und die Werte nicht zur Formel passen, sag uns Bescheid auf [GitHub](https://github.com/davidmonterocrespo24/velxio/issues). So wurden diese gefunden.
