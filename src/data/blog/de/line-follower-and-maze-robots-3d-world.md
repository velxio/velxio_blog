---
author: Velxio
pubDatetime: 2026-12-07T21:00:00Z
title: "Ein Linienfolger und ein Labyrinthlöser mit ihrer echten Firmware in einer 3D-Welt"
translationKey: line-follower-and-maze-robots-3d-world
featured: true
draft: false
tags:
  - Roboter
  - esp32-s3
  - dfrobot
  - Sensoren
  - Simulation
  - arduino
ogImage: "/blog/blog-shots/projects/robots-3d-world/card-wide.webp"
description: "Dieser Artikel stellt zwei Roboter auf einem DFRobot Romeo ESP32-S3 vor, die in Velxios 3D-Welt laufen: einen vierrädrigen Linienfolger, der vor Hindernissen anhält, und einen zweirädrigen Roboter, der mit der Linke-Hand-Regel die Mitte eines Labyrinths findet. Wie die Schaltung und die 3D-Szene verbunden sind, wie jeder Roboter seine Umgebung wahrnimmt und Entscheidungen trifft, der Code dahinter und wie man beide im Browser ausführt."
---

<video src="/blog/blog-shots/projects/robots-3d-world/line-stack.mp4" poster="/blog/blog-shots/projects/robots-3d-world/line-stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="Eine Simulation, zweimal gesehen. Oben die 3D-Welt: Ein vierrädriger Roboter folgt einer schwarzen Klebeschleife, auf der gegenüberliegenden Geraden erscheint eine orange Kiste und der Roboter hält davor an, dann fährt er weiter, als die Kiste verschwindet. Unten derselbe Moment auf der Schaltung: das Romeo-ESP32-S3-Board mit seinen vier Getriebemotoren, deren Drehzahlwerte auf null fallen, während der Roboter wartet, und der serielle Monitor, auf dem die Firmware ihre Liniensensoren und eine Distanz ausgibt, die auf 9 cm fällt" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Das Video oben ist eine Simulation, von zwei Seiten gesehen. Unten ist eine Schaltung im Velxio-Editor: ein DFRobot Romeo ESP32-S3 Board, vier Getriebemotoren, drei Linientracker und ein Ultraschallsensor, daneben der serielle Monitor. Oben ist die **3D-Welt** dieser Schaltung: der Roboter, den sie ergeben würde, auf einer Matte mit einer Klebeschleife. Drückt man **Run**, treibt die Firmware auf dem emulierten ESP32-S3 die Motoren auf der Zeichenfläche an, die Motoren treiben die Räder in der Welt an, und die Welt teilt den Sensoren auf der Zeichenfläche mit, was sie sehen. Wenn vor dem Roboter eine Kiste erscheint, liest der Ultraschallsensor sie, die Firmware stoppt die Motoren, und der serielle Monitor zeigt die Distanz, die auf 9 cm fällt.

Die Firmware ist ein gewöhnlicher Arduino-Sketch für das echte Board. Nichts darin weiß, dass der Roboter simuliert wird. Dieser Artikel betrachtet zwei Roboter, die so funktionieren, beide in Velxios Beispielgalerie:

| Roboter | Was er tut | Bauteile | Öffnen |
|---|---|---|---|
| Romeo ESP32-S3 Linienfolger | Folgt einer Klebeschleife und hält vor Hindernissen an | 4 Getriebemotoren, 3 Gravity Linientracker, ein URM09 Ultraschallsensor | [velxio.dev/example/dfrobot-romeo-esp32s3-line-robot-3d](https://velxio.dev/example/dfrobot-romeo-esp32s3-line-robot-3d?utm_source=blog&utm_campaign=robots-3d-world) |
| Romeo ESP32-S3 Labyrinthlöser | Findet mit der Linke-Hand-Regel die Mitte eines 5 x 5 Labyrinths | 2 DC-Motoren, ein URM09 auf einem Servo, ein Linientracker, eine LED | [velxio.dev/example/dfrobot-romeo-esp32s3-maze-3d](https://velxio.dev/example/dfrobot-romeo-esp32s3-maze-3d?utm_source=blog&utm_campaign=robots-3d-world) |

## Inhaltsverzeichnis

## So führt man sie aus

1. Öffne eines der beiden Beispiele aus der Tabelle. Der Sketch, die Schaltung und die Welt werden zusammen geladen.
2. Drücke **Run**. Velxio kompiliert den Sketch für den ESP32-S3 und startet ihn. Die erste Kompilierung eines Sketches kann bis zu einer Minute dauern; danach kommt sie aus dem Build-Cache.
3. Der Editorbereich wechselt zur Welt, die Schaltung bleibt daneben sichtbar. Beobachte, wie sich die Motoren auf der Zeichenfläche drehen, während der Roboter fährt.
4. Öffne den **Serial**-Monitor, um zu lesen, was die Firmware ausgibt: die Liniensensoren und die Distanz beim Linienfolger, eine Zeile pro Zelle beim Labyrinthlöser.
5. Nutze die eigenen Steuerelemente der Welt: **Camera** zum Umkreisen, Folgen des Roboters oder Blick von oben, die Vollbild-Schaltfläche, um der Welt das ganze Fenster zu geben, und beim Linienfolger **Obstacle**, um eine Kiste auf die Strecke zu setzen.

Du kannst beide ohne Hardware und ohne Anmeldung ausführen.

## Wie die Schaltung und die Welt verbunden sind

Die Schaltung und die Welt sind zwei Hälften einer Simulation, verbunden durch die Bauteile auf der Zeichenfläche.

![Die Schleife zwischen der Firmware und der Welt: Der emulierte ESP32-S3 führt die Firmware aus und setzt seine Pins; Velxio liest den Antrieb jedes Motors und den Winkel jedes Servos und sendet sie an die Welt; die Welt bewegt den Roboter und vermisst die Szene, den Boden unter jedem Linientracker und die nächste Wand vor dem Distanzsensor; Velxio schreibt diese Messwerte in die Sensorbauteile, und die Firmware liest sie mit digitalRead und pulseIn](/blog/blog-shots/projects/robots-3d-world/world-loop.svg)

1. **Die Firmware setzt Pins.** Auf dem Romeo ESP32-S3 hat jeder Motor einen DRV8876-Treiber auf dem Board: Ein Pin legt die Richtung fest, ein PWM-Pin die Geschwindigkeit.
2. **Velxio liest die Motoren.** Es ermittelt den Antrieb jedes Motors, von -1 bis 1, durch alles, was zwischen Pin und Motor liegt: hier ein Onboard-Treiber, in anderen Schaltungen ein L293D oder ein Transistor. Dasselbe gilt für den Winkel eines Servos.
3. **Die Welt bewegt den Roboter.** Die Räder jeder Seite folgen dem Antrieb der Motoren dieser Seite, mit etwas Trägheit und einer kleinen Totzone, und der Roboter hält an Wänden und Kisten an.
4. **Die Welt vermisst die Szene.** Sie tastet den Boden unter jedem Linientracker ab und wirft Strahlen vom Ultraschallsensor zum nächsten Hindernis.
5. **Velxio schreibt die Messwerte in die Sensorbauteile,** und die Firmware liest sie bei ihrem nächsten `digitalRead()` oder `pulseIn()`, so wie sie den echten Sensor lesen würde.

Das geschieht etwa 125 Mal pro simulierter Sekunde. Die Welt läuft auf der simulierten Uhr des Boards, nicht auf der Uhr an deiner Wand: Wenn dein Computer die Simulation mit halber Geschwindigkeit ausführt, bewegt sich der Roboter ebenfalls mit halber Geschwindigkeit, und seine Bewegung stimmt weiterhin mit dem `millis()` der Firmware überein.

## Der Linienfolger

Der erste Roboter ist ein vierrädriges Auto im Stil eines DFRobot-4WD-Kits. Der Romeo ESP32-S3 hat vier Motortreiber auf der Platine, daher ist die Verkabelung kurz:

| Bauteil | Romeo ESP32-S3 |
|---|---|
| Getriebemotoren vorne links, vorne rechts, hinten links, hinten rechts (50:1) | M1, M2, M3, M4 |
| Gravity-Liniensensoren SEN0017, links, Mitte und rechts | GPIO 4, 5, 6 |
| Gravity-Ultraschallsensor URM09 (SEN0388), Trig-Modus | GPIO 16 |

Die Welt ist eine Matte von 2,4 x 1,6 m mit einer Schleife aus 22 mm schwarzem Klebeband von 2,1 x 0,9 m. Die drei Liniensensoren sitzen 18 mm voneinander entfernt an der vorderen Stoßstange, sodass auf einer Geraden der mittlere über dem Klebeband und die beiden äußeren über Weiß liegen.

<video src="/blog/blog-shots/projects/robots-3d-world/line-follow.mp4" poster="/blog/blog-shots/projects/robots-3d-world/line-follow-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="Die Follow-Kamera der Welt hinter dem vierrädrigen Roboter: Er fährt entlang des schwarzen Klebebands, nimmt eine Kurve, und der hellblaue Kegel seines Ultraschallsensors schwenkt vor ihm" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

### Wie er entscheidet

Jeder Sensor liest LOW über dem schwarzen Klebeband und HIGH über der weißen Matte. Der Sketch verwandelt die drei Messwerte in eine von fünf Bewegungen:

| Links | Mitte | Rechts | Was der Roboter tut |
|---|---|---|---|
| beliebig | beliebig | beliebig | Wenn der URM09 unter 15 cm misst: anhalten und warten |
| schwarz | beliebig | weiß | Links abbiegen: linke Räder auf 40, rechte Räder auf 170 |
| weiß | beliebig | schwarz | Rechts abbiegen: linke Räder auf 170, rechte Räder auf 40 |
| sonst | schwarz | sonst | Geradeaus mit 150 auf beiden Seiten |
| kein Klebeband unter der Mitte oder einer Seite | | | Verloren: zurück zur zuletzt eingeschlagenen Seite drehen |

Die Geschwindigkeiten sind PWM-Werte von 255. Dies ist die Schleife, die das erledigt, so wie sie im Beispiel steht:

```cpp
void loop() {
  if (millis() - lastPing >= 50) { lastPing = millis(); cm = readCm(); }

  bool L = digitalRead(LINE_L) == LOW;
  bool C = digitalRead(LINE_C) == LOW;
  bool R = digitalRead(LINE_R) == LOW;

  if (cm < STOP_CM) {
    drive(0, 0);                                   // something ahead: wait
  } else if (L && !R) {
    drive(TURN_SLOW, TURN_FAST); lastTurn = -1;    // tape on the left
  } else if (R && !L) {
    drive(TURN_FAST, TURN_SLOW); lastTurn = +1;    // tape on the right
  } else if (C) {
    drive(CRUISE, CRUISE);                         // centred
  } else if (lastTurn < 0) {
    drive(-80, 150);                               // lost: search left
  } else {
    drive(150, -80);                               // lost: search right
  }

  if (millis() - lastPrint >= 500) {
    lastPrint = millis();
    Serial.printf("line %d%d%d  distance %.0f cm\n", L, C, R, cm);
  }
  delay(2);
}
```

`drive(left, right)` setzt die beiden Motoren jeder Seite gemeinsam: die Richtung aus dem Vorzeichen, den PWM-Tastgrad aus dem Betrag. Der Roboter dreht sich wie ein Panzer, indem eine Seite schneller läuft als die andere.

### Anhalten vor einem Hindernis

Der URM09 im Trig-Modus nutzt einen Pin in beide Richtungen: Der Sketch sendet einen 10-µs-Impuls, schaltet den Pin auf Eingang und misst die Echozeit. Die Entfernung in Zentimetern ist die Echozeit in Mikrosekunden geteilt durch 58.

```cpp
float readCm() {
  pinMode(URM09, OUTPUT);
  digitalWrite(URM09, LOW);  delayMicroseconds(2);
  digitalWrite(URM09, HIGH); delayMicroseconds(10);
  digitalWrite(URM09, LOW);
  pinMode(URM09, INPUT);
  unsigned long us = pulseIn(URM09, HIGH, 40000);
  return us == 0 ? 500 : us / 58.0;
}
```

In der Welt ist der Strahl des Sensors ein Fächer aus fünf Strahlen im Abstand von 6 Grad, und der Messwert ist das nächste Objekt, das sie treffen. Drücke **Obstacle**, und eine Kiste fällt auf die gegenüberliegende Gerade. Die Firmware entscheidet bei 15 cm, aber der Roboter kommt 8 bis 11 cm vor der Kiste zum Stehen: Er misst alle 50 ms, und die Motoren laufen nach dem Abschalten des Antriebs noch einen Moment nach, wie bei einem echten Roboter. Im Video oben in diesem Artikel zeigt der serielle Monitor, wie sich der Messwert bei 9 bis 10 cm einpendelt. Drücke **Obstacle** erneut, und der Roboter fährt weiter.

Eine Runde auf der Schleife dauert etwa 16 Sekunden simulierte Zeit, und der Roboter weicht nie mehr als 8 mm von der Mitte des Klebebands ab.

## Der Labyrinthlöser

Der zweite Roboter ist ein zweirädriges Auto mit einem Ultraschallsensor auf einem Servo. Seine Aufgabe ist es, die Mitte eines Labyrinths zu finden, das er noch nie gesehen hat.

<video src="/blog/blog-shots/projects/robots-3d-world/maze-stack.mp4" poster="/blog/blog-shots/projects/robots-3d-world/maze-stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="Der Labyrinthlöser in dreifacher Echtzeitgeschwindigkeit. Oben das Labyrinth von oben: Der blaue Roboter hält in jeder Zelle an, sein Sonarstrahl schwenkt nach links, nach vorn und nach rechts, und er arbeitet sich von der Ecke zum grünen Feld in der Mitte vor. Unten die Schaltung: der Romeo ESP32-S3, die beiden Motoren, der Servo, der den URM09 dreht, und die LED, die aufleuchtet, wenn der Roboter das Ziel erreicht, während der serielle Monitor eine Zeile pro Zelle ausgibt" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Das Video läuft in dreifacher Echtzeitgeschwindigkeit. Das Labyrinth hat 5 x 5 Zellen von 30 cm, mit 10 cm hohen Wänden. Der Roboter startet in der Südwestecke und blickt nach Norden. Das Ziel ist die mittlere Zelle, markiert mit einem Feld aus dunkelgrünem Klebeband auf dem Boden.

| Bauteil | Romeo ESP32-S3 |
|---|---|
| Linker und rechter Gleichstrommotor | M1 und M2, PH/EN-Modus (der PMODE-Jumper gesteckt) |
| Gravity URM09 Ultraschallsensor, Trig-Modus | GPIO 16 |
| Servo, der den URM09 dreht | GPIO 38, versorgt über den 5-V-Header |
| Gravity Linienfolger, unter der Nase | GPIO 4, LOW über dem Klebeband |
| Grüne LED mit einem 220-Ohm-Widerstand | GPIO 5, leuchtet im Ziel |

### Die Linke-Hand-Regel

Der Roboter hält eine Wand an seiner Linken. In jeder Zelle hält er an und schaut: zuerst nach links, dann nach vorn, dann nach rechts, nur so weit wie nötig. Er nimmt den ersten Weg, der offen ist, in dieser Reihenfolge, und kehrt erst um, wenn alle drei geschlossen sind.

![Das Labyrinth des Beispiels von oben mit dem Weg des Roboters: Vom Start in der Südwestecke folgt er der Wand an seiner Linken durch 22 Zellen, kehrt an zwei Sackgassen um und erreicht das Zielfeld in der mittleren Zelle](/blog/blog-shots/projects/robots-3d-world/maze-path.svg)

Die Regel funktioniert, weil dieses Labyrinth zwischen je zwei Zellen genau einen Weg hat. Alle seine Wände bilden dann ein zusammenhängendes Stück mit der Außenwand, und ein Roboter, der seine Hand auf diesem Stück hält, besucht jede Zelle der Reihe nach, die mittlere eingeschlossen. Hier kommt er nach 22 Zellen und zwei Sackgassen an, in etwa 51 Sekunden simulierter Zeit. Zwei Dinge bringen sie zum Scheitern, und beide sind einen Versuch wert: Nimmt man eine Wand heraus, sodass das Labyrinth eine Schleife hat, kann der Roboter endlos im Kreis fahren; nimmt man das Klebebandfeld weg, erfährt er nie, dass er angekommen ist.

Die Firmware gibt eine Zeile pro Zelle aus, mit dem, was sie gemessen hat, und dem, was sie gewählt hat:

```text
cell 0,0 facing N: left wall (13.2 cm) ahead open (35.2 cm) -> ahead
cell 0,1 facing N: left wall (13.2 cm) ahead wall (6.0 cm) right open (43.2 cm) -> right
cell 1,1 facing E: left open (27.0 cm) -> left
cell 1,2 facing N: left wall (16.2 cm) ahead open (35.9 cm) -> ahead
...
cell 4,4 facing N: left wall (15.5 cm) ahead wall (4.6 cm) right wall (10.9 cm) -> back
...
cell 3,2 facing W: left wall (13.9 cm) ahead open (35.3 cm) -> ahead
In the goal: cell 2,2 after 51.0 s and 22 cells
```

Eine Wand gilt als geschlossen, wenn sie näher als 22 cm misst. Von der Mitte einer Zelle aus misst eine Wand neben dem Roboter etwa 13 cm und eine Wand vor ihm etwa 5 cm.

### Mit einem Sensor schauen

<video src="/blog/blog-shots/projects/robots-3d-world/maze-follow.mp4" poster="/blog/blog-shots/projects/robots-3d-world/maze-follow-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="Die Follow-Kamera der Welt hinter dem Labyrinthroboter: Er hält in einer Zelle an, der hellblaue Strahl seines Ultraschallsensors schwenkt zur linken Wand, dann nach vorn, und der Roboter dreht sich und fährt in die nächste Zelle" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Ein Sensor auf einem Servo muss sorgfältig ausgelesen werden, denn eine Messung, die aufgenommen wird, während sich der Servo noch dreht, misst die falsche Wand. Der Sketch akzeptiert eine Messung nur, wenn drei Bedingungen erfüllt sind:

- der Servo hatte Zeit anzukommen (der Sketch rechnet mit 600 Grad pro Sekunde) und 0,12 s mehr zum Einschwingen;
- der Ping, der sie erzeugt hat, wurde danach gesendet;
- sie stimmt mit der Messung davor bis auf 0,3 cm überein.

Das Echo wird per Interrupt zeitlich erfasst statt mit `pulseIn()`, sodass die Schleife nie darauf wartet:

```cpp
void IRAM_ATTR onEcho() {
  if (digitalRead(SONAR)) echoRise = micros();
  else if (echoRise) { echoUs = micros() - echoRise; echoDone = true; }
}
```

Auch der Servo braucht keine Bibliothek: Der Sketch treibt ihn über die LEDC-Peripherie des ESP32-S3 mit 50 Hz an, mit einem Puls von 544 bis 2400 µs für 0 bis 180 Grad.

### Fahren ohne Encoder

Der Roboter hat keine Radencoder und kein Gyroskop. Er fährt eine Zelle weit oder dreht sich um eine Vierteldrehung, indem er die Motoren entsprechend ansteuert: Er weiß, dass volle Ansteuerung 0,553 m/s bedeutet (Räder mit 66 mm bei 160 U/min), also summiert er Ansteuerung mal Geschwindigkeit mal Zeit auf, bis er 30 cm zurückgelegt oder sich um 90 Grad gedreht hat, wobei er die Ansteuerung rampenförmig erhöht und verringert, damit er nicht überschwingt.

Eine solche Koppelnavigation driftet, deshalb korrigiert sich der Roboter anhand der Wände, die er im Stillstand misst:

- eine Wand vor ihm sagt, wie weit er in der Zelle stehen geblieben ist: bevor er sich dreht, kriecht er vorwärts oder rückwärts zur Mitte;
- eine Wand neben ihm sagt, wie weit er von der Mitte des Korridors entfernt ist;
- die linke Wand, gemessen vor und nach einer Geradeausfahrt, sagt, wie weit sich sein Kurs unterwegs gedreht hat.

Jede Korrektur fließt in die nächste Bewegung ein.

## Weitere Roboter in der Galerie

Dieselbe Welt treibt auch andere Roboter an. Öffne die Galerie und filtere nach **3D World**, um sie alle zu sehen; diese hier folgen Linien oder weichen Hindernissen aus:

| Beispiel | Board | Was es zeigt |
|---|---|---|
| [Arduino Uno 2WD Linienfolger](https://velxio.dev/example/uno-l293d-line-follower-3d?utm_source=blog&utm_campaign=robots-3d-world) | Arduino Uno | Ein L293D-Treiber, zwei Gleichstrommotoren und drei Linienfolger |
| [Zwei ESP32-Linienfolger im Rennen](https://velxio.dev/example/esp32-line-race-3d?utm_source=blog&utm_campaign=robots-3d-world) | 2 x ESP32 | Zwei Boards mit eigener Firmware auf einer Strecke, Rundenzeit auf der Uhr jedes Boards gemessen |
| [ESP32-Hindernisausweicher](https://velxio.dev/example/esp32-obstacle-avoider-3d?utm_source=blog&utm_campaign=robots-3d-world) | ESP32 | Ein HC-SR04, der den Roboter unter 25 cm zurücksetzen und abdrehen lässt |
| [Devastator-Panzer](https://velxio.dev/example/dfrobot-devastator-tank-avoidance?utm_source=blog&utm_campaign=robots-3d-world) | DFRobot Romeo BLE | DFRobots Ausweichbeispiel, ein URM37 auf einem Servo, eine Arena mit Rampen |
| [Maqueen Lite Linienfolger](https://velxio.dev/example/microbit-v2-maqueen-lite-line-3d?utm_source=blog&utm_campaign=robots-3d-world) | BBC micro:bit V2 auf einem Maqueen Lite | MicroPython auf DFRobots Track Map, nichts zu verdrahten |
| [Maqueen Plus V2 Linienfolger](https://velxio.dev/example/microbit-v2-maqueen-plus-v2-line-3d?utm_source=blog&utm_campaign=robots-3d-world) | BBC micro:bit V2 auf einem Maqueen Plus V2 | Fünf Liniensensoren auf derselben Karte |

## Was die Simulation weglässt

Die Roboter der Welt sind ideal, und ein echter ist es nicht:

- **Kein Radschlupf und kein Sensorrauschen.** Die beiden Motoren eines Roboters sind gleich, und jeder dreht sich proportional zu seinem PWM-Signal. Ein echter Motor braucht mehr Ansteuerung zum Anlaufen, und die beiden Seiten unterscheiden sich.
- **Der Ultraschallstrahl ist ein Fächer aus fünf Strahlen** innerhalb von 12 Grad zu jeder Seite, kein echter Kegel mit Echos von schrägen Oberflächen.
- **Der Boden ist flach**, abgesehen von den Rampen, die du platzierst.

Die Firmware ändert sich nicht zwischen dem Simulator und dem Roboter auf deinem Schreibtisch, aber ihre Zahlen vielleicht. Messe für den Labyrinthlöser zuerst `MAX_SPEED` an deinem Roboter und stimme dann `MIN_DRIVE`, `STALL` und `CREEP` ab: Der Sketch listet sie unter "What you may tune" auf. Beginne beim Linienfolger mit `CRUISE` und den beiden Wendegeschwindigkeiten.

Läufe können sich auch von einem zum nächsten ein wenig unterscheiden, weil die Welt die simulierte Zeit in Schritten erhält, deren Größe davon abhängt, wie schnell dein Browser läuft. Wenn eine Messung nahe an einem Schwellenwert liegt, etwa eine Wand am Rand der 22 cm, die der Labyrinthlöser verwendet, kann sie in einem Lauf in die eine und im nächsten in die andere Richtung ausschlagen, und der Roboter nimmt einen anderen Weg. Die Linke-Hand-Regel bringt ihn trotzdem zur Mitte, so wie sie einen echten Roboter dorthin bringen würde, dessen Sensor eine Wand etwas anders misst.

## Probiere es als Nächstes aus

- Ändere beim Linienfolger `CRUISE` und die Wendegeschwindigkeiten und beobachte, wie der Roboter die Kurven schneidet oder überschießt. Ändere `STOP_CM`, drücke **Obstacle** und sieh, wo er anhält.
- Ändere beim Labyrinthlöser `WALL_CM` oder `CRUISE` und lies das serielle Log: Es zeigt jede Wand, die der Roboter gemessen hat, und jede Wahl, die er getroffen hat.
- Beide Welten lassen sich bearbeiten: Du kannst die Kiste verschieben, eine Wand des Labyrinths löschen oder eigene Hindernisse hinzufügen. Der nächste Artikel erklärt, wie du [deine eigene 3D-Welt baust](/blog/posts/build-your-own-3d-world/), für diese Roboter oder für eine eigene Schaltung.
