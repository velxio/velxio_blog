---
author: Velxio
pubDatetime: 2026-08-19T01:10:00Z
title: "DFRobot und Velxio — der UNIHIKER, die HuskyLens und sechs Gravity-Sensoren, die du testen kannst, bevor du irgendetwas verdrahtest"
translationKey: dfrobot-partnership
featured: true
draft: false
tags:
  - partner
  - dfrobot
  - unihiker
  - huskylens
  - sensoren
  - ankündigung
description: "DFRobot unterstützt Velxio. Der UNIHIKER M10, die HuskyLens-KI-Kamera und die Gravity-Serie (EKG, mmWave-Präsenz, CO-Gas, pH-Wert, Bodenfeuchte, Offline-Spracherkennung) sind mit 42 Beispielen im Katalog. Dieser Beitrag erklärt, wofür ein simulierte Sensor gut ist, und beginnt mit einer Uhr."
ogImage: "/blog/blog-shots/partners/dfrobot/feature-card.webp"
---

Die meisten Boards in einem Simulator arbeiten mit sauberen Signalen: Ein Pin geht auf High, eine LED leuchtet auf. DFRobots Katalog ist die andere Art von Elektronik. Ein Herzschlag ist nicht sauber. Ebenso wenig der CO-Gehalt in einer Garage, der pH-Wert eines Aquariums oder die Frage „Ist gerade jemand in diesem Raum?“. Genau das sind die Sensoren, für die DFRobot bekannt ist, und genau das bringt diese Partnerschaft zu Velxio: Hardware, die die unordentliche physische Welt misst, wobei auch die unordentliche physische Welt simuliert wird — als Regler und Bedienelemente, die du ziehen kannst, während dein Code läuft.

Dies ist der vierte Beitrag unserer Serie über die Unternehmen, die Velxio unterstützen, nach [Seeed Studio](/blog/posts/seeed-studio-partnership/), [M5Stack](/blog/posts/m5stack-partnership/) und [Pimoroni](/blog/posts/pimoroni-partnership/).

## Beginnen wir mit dem UNIHIKER

Der UNIHIKER M10 ist DFRobots Einplatinencomputer für die Bildung: ein 2,8-Zoll-Touchscreen auf der Vorderseite, ein vollwertiges Linux-System im Inneren, Python als erste Sprache und Edge-Connectors, an die ein Klassenzimmer Dinge anschließen kann, ohne ein Breadboard zu verwenden. In Velxio bootet er als das, was er ist: ein kleiner Linux-Rechner mit Bildschirm.

![The DFRobot UNIHIKER M10 and the HuskyLens AI camera as they appear on the Velxio canvas](/blog/blog-shots/partners/dfrobot/feature-card.webp)

Öffne [velxio.dev/example/unihiker-system-time](https://velxio.dev/example/unihiker-system-time) und drücke Run. Dies ist DFRobots eigene „Systemzeit“-Übung aus ihrem Wiki: Ein Python-Skript zeichnet Datum und Uhrzeit auf dem integrierten Bildschirm und aktualisiert sie einmal pro Sekunde. Nichts davon wurde für den Simulator angepasst; der Punkt ist, dass die Lektion, die ein Lehrer bereits verwendet, genau so funktioniert, wie sie veröffentlicht wurde. Von dort aus gehen die anderen UNIHIKER-Beispiele dorthin, wo ein Klassenzimmer hingeht: eine [Ampel](https://velxio.dev/example/unihiker-traffic-light) auf den Edge-Pads, ein [digitales Klavier](https://velxio.dev/example/unihiker-digital-piano), ein [berührbarer Sternenhimmel](https://velxio.dev/example/unihiker-starry-sky) und ein [IoT-Smart-Home](https://velxio.dev/example/unihiker-iot-smart-home), das in das SIoT-Dashboard berichtet, so wie es das Wiki lehrt.

Ein Hinweis zu den Plänen: Der UNIHIKER läuft als vollwertiger Linux-Gast, was schwergewichtiger ist als die Browser-Boards, daher benötigt er einen kostenpflichtigen Velxio-Plan. Alles andere in diesem Beitrag — die Sensoren und die HuskyLens auf einem Arduino Uno oder ESP32 — läuft im kostenlosen Plan.

## Ein Herzschlag, mit dem man diskutieren kann

Das Gravity-EKG-Beispiel ist das, das man zuerst zeigen sollte. Drahtlos geöffnet, startet es mit einem AD8232-Herzfrequenz-Frontend, das mit einem Uno verbunden ist, und einer roten LED, die bei jeder R-Zacke aufblitzt — ein Puls, den man auf dem Board sehen kann. Ziehe dann den BPM-Regler von 40 auf 180 und beobachte, wie die LED mithält, während der serielle Monitor die berechnete Herzfrequenz ausgibt.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/dfr-ecg-beat-led"
          title="Live-Simulation: DFRobot-EKG, eine LED, die mit dem Herzen schlägt" loading="lazy" allowfullscreen></iframe>
</div>

Dieser Regler ist die ganze Idee simulierter Sensoren. Auf einem Schreibtisch bedeutet das Testen deines Tachykardie-Alarms, eine Person zu finden, deren Herz 180 Schläge pro Minute macht. In Velxio bedeutet es, einen Regler zu ziehen, und das [Alarm-Beispiel](https://velxio.dev/example/dfr-ecg-alarm) macht genau das: Schwellwerte, Hysterese, die Logik, die man tatsächlich richtig hinbekommen müsste, bevor diese Art von Schaltung nützlich ist.

## Die Gravity-Serie, sechs Sensoren im Überblick

![Sechs DFRobot-Gravity-Module auf der Velxio-Leinwand: C4001-mmWave, DF2301Q-Spracherkennung, AD8232-EKG, MQ7-CO, das pH-Kit und die Bodenfeuchtesonde](/blog/blog-shots/partners/dfrobot/gravity-family.webp)

Jedes davon ist heute in der Komponentenauswahl, jedes mit seiner eigenen physischen Steuerung:

- **C4001-mmWave-Präsenzsensor.** Radar, kein PIR: Er erkennt Präsenz, Entfernung und Richtung. Die Beispiele umfassen eine [Präsenzanzeige](https://velxio.dev/example/dfr-c4001-presence), ein [Nachtlicht](https://velxio.dev/example/dfr-c4001-nightlight), [Entfernungszonen](https://velxio.dev/example/dfr-c4001-zones) und [Annäherungs- oder Entfernungs-Erkennung](https://velxio.dev/example/dfr-c4001-direction).
- **AD8232-EKG**, wie oben: vier Beispiele von einer [Seriell-Plotter-Kurve](https://velxio.dev/example/dfr-ecg-plotter) bis zum [Alarm](https://velxio.dev/example/dfr-ecg-alarm).
- **MQ7-Kohlenmonoxid.** Von einem [Rohwert](https://velxio.dev/example/dfr-mq7-read) über eine [kalibrierte ppm-Anzeige](https://velxio.dev/example/dfr-mq7-ppm) bis zu einem [Drei-LED-Luftqualitätsmesser](https://velxio.dev/example/dfr-mq7-levels) und einem [200-ppm-Alarm](https://velxio.dev/example/dfr-mq7-alarm).
- **Analoges pH-Kit.** Eine [Anzeige](https://velxio.dev/example/dfr-ph-read), ein [Aquarium-Bereichswächter](https://velxio.dev/example/dfr-ph-guard), ein [Trendpfeil](https://velxio.dev/example/dfr-ph-trend) und ein [Zwei-Pumpen-Dosierregler](https://velxio.dev/example/dfr-ph-dosing), was ein wirklich kniffliges Regelungsproblem in zwanzig Zeilen ist.
- **Bodenfeuchtesonde.** [Schwellwert-Bewässerung](https://velxio.dev/example/dfr-soil-threshold), ein [kalibrierter Prozentwert mit Balkendiagramm](https://velxio.dev/example/dfr-soil-percent), [automatische Bewässerung mit Hysterese](https://velxio.dev/example/dfr-soil-pump) und eine [ESP32-Millivolt-Anzeige](https://velxio.dev/example/dfr-soil-esp32).
- **DF2301Q-Offline-Spracherkennung.** Das Modul, das auf „Hallo Roboter“ hört, ohne eine Cloud dahinter. Beim [sprachgesteuerten Licht](https://velxio.dev/example/unihiker-voice-light) tippst oder wählst du den Satz und das Modul reagiert so, wie das echte ihn hört.

## HuskyLens, eine KI-Kamera, die lernt

![Die DFRobot-HuskyLens auf der Velxio-Leinwand, mit Bildschirm, Gravity-Anschluss und Lern-Taste](/blog/blog-shots/partners/dfrobot/huskylens.webp)

Die HuskyLens ist DFRobots Kamera mit dem neuronalen Netzwerk an Bord: Sie erkennt Gesichter, Objekte, Farben und Linien, und man bringt ihr etwas bei, indem man ihre Lern-Taste drückt. In Velxio behält sie diese Persönlichkeit. Du fütterst sie mit Szenen, sie berichtet, was sie über I2C oder UART sieht, und DFRobots eigene Arduino-Bibliothek kommuniziert unverändert mit ihr; beide [offiziellen DFRobot-Beispiele](https://velxio.dev/example/dfr-huskylens-official-i2c) laufen wie veröffentlicht. Die Galerie baut darauf mit einem [Türbegrüßer mit Gesichtserkennung](https://velxio.dev/example/dfr-huskylens-greeter), einem [Schwenkservo, der dem Objekt folgt](https://velxio.dev/example/dfr-huskylens-servo) und einem [Lenksignal für die Linienverfolgung](https://velxio.dev/example/dfr-huskylens-line) auf — das ist der Großteil eines Roboters, bevor man einen Roboter besitzt.

## Zusammenarbeit mit DFRobot

DFRobot hat diese Arbeit unterstützt und die Hardware bereitgestellt, und ihre Dokumentationskultur hat den Rest erledigt: Jedes Gravity-Modul hat eine öffentliche Wiki-Seite mit dem Protokoll, und die UNIHIKER-Lektionen sind Schritt für Schritt aufgeschrieben. Wenn ein Unternehmen Hardware so gründlich dokumentiert, wird „die Simulation muss der Dokumentation entsprechen“ zu einer testbaren Behauptung, und ihre unverändert laufenden Bibliotheken sind der Test.

Wir möchten dem DFRobot-Team dafür danken, dass es einen Browser-Simulator als einen echten Ort für ihre Hardware betrachtet. Für ein Thema wie Sensoren ist das wichtiger als sonst: Eine Klasse kann einen pH-Regler kalibrieren, ohne dass Flüssigkeiten auf dem Tisch stehen, und jemand, der entscheidet, ob ein C4001 zu seinem Projekt passt, kann das kostenlos herausfinden.

Die physische Hardware ist unter [dfrobot.com](https://www.dfrobot.com/?tracking=rzqVux) erhältlich, und das Wiki, dem diese Beispiele folgen, ist unter [wiki.dfrobot.com](https://wiki.dfrobot.com/) zu finden.

*Die Links zum DFRobot-Shop auf dieser Seite sind Affiliate-Links: Wenn Sie darüber kaufen, erhält Velxio eine kleine Provision, ohne Mehrkosten für Sie, und das hilft, den Simulator kostenlos zu halten.*

## Jedes DFRobot-Beispiel in der Galerie

Jeder Link öffnet das Projekt startbereit.

**UNIHIKER M10** (kostenpflichtiger Plan)

- [Systemuhr auf dem Bildschirm](https://velxio.dev/example/unihiker-system-time)
- [Hallo auf dem integrierten Bildschirm](https://velxio.dev/example/unihiker-hello-gui)
- [LED an Edge-Pin 2 blinken lassen](https://velxio.dev/example/unihiker-blink-p2)
- [Ampel auf Edge-Pads 0/1/2](https://velxio.dev/example/unihiker-traffic-light)
- [Tasten A/B + Summer](https://velxio.dev/example/unihiker-buttons-buzzer)
- [Digitales Klavier](https://velxio.dev/example/unihiker-digital-piano)
- [Emoticon-Meister](https://velxio.dev/example/unihiker-emoticon-master)
- [Sternenhimmel (Bildschirm berühren)](https://velxio.dev/example/unihiker-starry-sky)
- [KI-sprachgesteuertes Licht](https://velxio.dev/example/unihiker-voice-light)
- [Ultraschall-Entfernungsmesser](https://velxio.dev/example/unihiker-ultrasonic-range)
- [Servomotor-Steuerung](https://velxio.dev/example/unihiker-servo-control)
- [Temperatur- und Feuchtigkeitsmonitor](https://velxio.dev/example/unihiker-temp-humidity)
- [IoT-Smart-Home (SIoT)](https://velxio.dev/example/unihiker-iot-smart-home)

**HuskyLens**

- [DFRobots offizielles I2C-Beispiel](https://velxio.dev/example/dfr-huskylens-official-i2c)
- [DFRobots offizielles UTILITIES-Beispiel](https://velxio.dev/example/dfr-huskylens-official-utilities)
- [Erkanntes Objekt lesen (I2C)](https://velxio.dev/example/dfr-huskylens-track)
- [Türbegrüßer mit Gesichtserkennung](https://velxio.dev/example/dfr-huskylens-greeter)
- [Schwenkservo folgt dem Objekt](https://velxio.dev/example/dfr-huskylens-servo)
- [Lenksignal für die Linienverfolgung](https://velxio.dev/example/dfr-huskylens-line)
- [Bildschirm steuern: Algorithmen, Lernen, eigener Text](https://velxio.dev/example/dfr-huskylens-screen)
- [Fotos und Screenshots auf die TF-Karte](https://velxio.dev/example/dfr-huskylens-photo)
- [UART-Modus (TX0/RX0)](https://velxio.dev/example/dfr-huskylens-uart)

**Gravity-Sensoren**

- [EKG: Kurve im Seriellen Plotter](https://velxio.dev/example/dfr-ecg-plotter)
- [EKG: Herzfrequenz messen](https://velxio.dev/example/dfr-ecg-bpm)
- [EKG: eine LED, die mit dem Herzen schlägt](https://velxio.dev/example/dfr-ecg-beat-led)
- [EKG: Tachykardie-/Bradykardie-Alarm](https://velxio.dev/example/dfr-ecg-alarm)
- [C4001: mmWave-Präsenz (I2C)](https://velxio.dev/example/dfr-c4001-presence)
- [C4001: Präsenz-Nachtlicht](https://velxio.dev/example/dfr-c4001-nightlight)
- [C4001: Entfernungszonen](https://velxio.dev/example/dfr-c4001-zones)
- [C4001: Annäherung oder Entfernung](https://velxio.dev/example/dfr-c4001-direction)
- [MQ7: CO-Gehalt lesen](https://velxio.dev/example/dfr-mq7-read)
- [MQ7: kalibrierte ppm-Anzeige](https://velxio.dev/example/dfr-mq7-ppm)
- [MQ7: Drei-LED-Luftqualitätsmesser](https://velxio.dev/example/dfr-mq7-levels)
- [MQ7: CO-Alarm bei 200 ppm](https://velxio.dev/example/dfr-mq7-alarm)
- [pH: pH-Wert lesen](https://velxio.dev/example/dfr-ph-read)
- [pH: Aquarium-Bereichswächter](https://velxio.dev/example/dfr-ph-guard)
- [pH: geglätteter Messwert mit Trendpfeil](https://velxio.dev/example/dfr-ph-trend)
- [pH: Zwei-Pumpen-Dosierregler](https://velxio.dev/example/dfr-ph-dosing)
- [Bodenfeuchte: Bewässerungsschwellwert](https://velxio.dev/example/dfr-soil-threshold)
- [Bodenfeuchte: kalibrierter Prozentwert + Balkendiagramm](https://velxio.dev/example/dfr-soil-percent)
- [Bodenfeuchte: automatische Bewässerung mit Hysterese](https://velxio.dev/example/dfr-soil-pump)
- [Bodenfeuchte: ESP32-Millivolt-Anzeige](https://velxio.dev/example/dfr-soil-esp32)

Der Pinbelegung und die Fähigkeiten des UNIHIKER findest du in der Board-Referenz: [UNIHIKER M10](https://velxio.dev/docs/boards/reference/unihiker-m10/).
