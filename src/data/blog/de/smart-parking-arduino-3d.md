---
author: Velxio
pubDatetime: 2026-12-29T12:00:00Z
title: "Dieser Arduino-Parkplatz hat echten Verkehr: Schick die Autos los und versuch, die Schranke auszutricksen"
translationKey: smart-parking-arduino-3d
featured: true
draft: false
tags:
  - arduino
  - sensoren
  - servo
  - simulation
  - tutorial
ogImage: "/blog/blog-shots/projects/smart-parking-3d/hero.webp"
description: "Ein Arduino-Parkplatz mit Schranke, vier Abstandssensoren und einem LCD, dazu Modellautos, die du in 3D losschickst. Wir gehen die Fälle durch, die eine einfache Version zum Scheitern bringen, etwa zwei Autos und ein freier Platz, und wie der Sketch sie meistert."
---

<video src="/blog/blog-shots/projects/smart-parking-3d/code.mp4" poster="/blog/blog-shots/projects/smart-parking-3d/code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Eine Simulation in drei Ansichten. Links der Sketch im Editor, der an seinen wichtigsten Zeilen anhält: die Abstände, die als Auto zählen, die Anzahl der freien Plätze und das Auslesen jedes Platzes. Oben rechts ein Tischparkplatz in 3D: Modellautos fahren an eine gestreifte Schranke heran, sie hebt sich, und sie parken unter drei Ultraschallsensoren. Darunter die Schaltung: ein Arduino Uno, vier HC-SR04, ein Servo, zwei LEDs und ein LCD, das die freien Plätze anzeigt" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Der Arduino-Parkplatz ist ein klassisches Schulprojekt, und die meisten davon funktionieren am Tag der Vorführung wunderbar: Ein Spielzeugauto kommt herein, die Schranke geht hoch, alle klatschen. Dann schickt jemand zwei Autos gleichzeitig los, oder ein Fahrer bleibt auf halbem Weg stehen, und die Zahl auf dem Display stimmt für den Rest des Tages nicht mehr.

Diese Fälle am Schreibtisch zu testen ist umständlich. Man braucht eine Hand für jedes Auto und noch eine für den seriellen Monitor. Deshalb haben wir eine Version gebaut, bei der die Autos zum Projekt dazugehören und du die Schranke so gemein behandeln kannst, wie du willst.

Sie läuft in Velxio, einer Web-App, die Elektronik im Browser simuliert. Die untere Hälfte des Videos ist die Schaltung, mit einem Arduino Uno, vier HC-SR04-Abstandssensoren, einem Servo und einem LCD. Die obere Hälfte ist ihre **3D World**, ein maßstabsgetreues Modell auf einem Tisch, das auf das reagiert, was die Schaltung tut. Unser erster Versuch mit diesem Modell hatte Straßen und Häuser und sah aus wie ein Cartoon. Wir haben ihn verworfen und neu angefangen, mit dem echten Board, dem Breadboard und den Kabeln im Blick, so wie es auf deinem eigenen Tisch aussehen würde.

Du kannst den [Parkplatz öffnen](https://velxio.dev/example/uno-smart-parking-3d?utm_source=blog&utm_campaign=parking-3d) und ihn ohne Konto laufen lassen.

## Inhaltsverzeichnis

## Schick ein paar Autos los

1. Öffne das Projekt und drücke **Run**, das grüne Dreieck in der Werkzeugleiste oben.
2. Warte auf das erste Auto, das von selbst ankommt. Die Schranke geht hoch, das Auto parkt, und das LCD springt von 3 freien Plätzen auf 2.
3. Jetzt bist du dran. **A car comes** schickt ein weiteres Auto, **A car leaves** gibt einen Platz frei, und **Rush hour** lässt sie von selbst kommen und gehen. Du kannst auch auf ein geparktes Auto klicken, um es wegzuschicken.
4. Drücke **Sensors**, wenn du sehen willst, worauf jeder HC-SR04 gerade blickt.

Versuch, den Parkplatz zu füllen, und schick dann noch eins. Die rote LED leuchtet auf, das LCD zeigt `FULL: wait here`, und das vierte Auto muss warten, bis jemand wegfährt.

So ist alles verbunden:

| Bauteil | Arduino-Uno-Pins | Aufgabe |
|---|---|---|
| HC-SR04 am Eingang | TRIG 2, ECHO 3 | Sieht ein Auto an der Schranke |
| HC-SR04 von Platz 1 | TRIG 4, ECHO 5 | Steht ein Auto darin |
| HC-SR04 von Platz 2 | TRIG 6, ECHO 7 | Dasselbe |
| HC-SR04 von Platz 3 | TRIG 8, ECHO 12 | Dasselbe |
| Servo | 9 | Die Schranke: 0 Grad unten, 90 oben |
| Grüne und rote LED, je 220 Ohm | 10 und 11 | Platz frei oder voll |
| LCD 16x2 mit I2C, Adresse 0x27 | SDA A4, SCL A5 | Die Anzahl der freien Plätze |

Der Sketch verwendet die Bibliotheken `Servo` und `LiquidCrystal_I2C`. Unsere Autos sind 7 cm lang. Wenn deine größer sind, sind das die drei Abstände, die du ändern musst:

```cpp
const int CAR_WAITING = 12;      // a car this near is at the barrier
const int CAR_UNDER = 5;         // this near, it is driving under the arm
const int SPACE_TAKEN = 8;       // something nearer than this is parked
```

## Die Schranke zum richtigen Zeitpunkt senken

Die erste Idee, die jeder hat, ist, die Schranke zu öffnen, drei Sekunden zu warten und sie dann zu schließen. Das ist so lange gut, bis ein langsamer Fahrer den Arm aufs Dach bekommt.

Besser ist es, den Sensor entscheiden zu lassen. Die Schranke in diesem Sketch befindet sich immer in einem von drei Zuständen, und sie verlässt jeden davon nur, wenn vor ihr etwas passiert:

| Zustand | Geht über in | Wann |
|---|---|---|
| `CLOSED` | `OPEN` | Ein Auto ist näher als 12 cm **und** ein Platz ist frei |
| `OPEN` | `CAR_PASSING` | Das Auto ist näher als 5 cm: es ist unter dem Arm |
| `OPEN` | `CLOSED` | Drei Sekunden lang war niemand in der Nähe: das Auto ist weggefahren |
| `CAR_PASSING` | `CLOSED` | 0,6 Sekunden lang war nichts unter dem Arm |

Damit bleibt der Arm oben, solange ein Auto darunter ist, eine Sekunde oder zehn. Und wenn ein Fahrer es sich anders überlegt und zurücksetzt, merkt die Schranke, dass niemand da ist, und schließt.

## Das Auto, das niemand sehen kann

Das ist der Fall, den wir am interessantesten finden. Stell dir vor, es ist noch ein Platz frei und ein Auto hat gerade die Schranke passiert. Es hat noch nicht geparkt, also meldet der Sensor dieses Platzes noch, dass er leer ist. Kommt in diesem Moment ein weiteres Auto an, lässt ein einfacher Sketch es herein, und nun hast du zwei Fahrer und einen Platz.

Die Lösung ist, auch die Autos mitzuzählen, die noch unterwegs sind:

```cpp
int now = countTaken();
if (now > taken && onTheirWay > 0) onTheirWay--;
if (millis() - lastIn > GIVE_UP) onTheirWay = 0;
taken = now;
int freeSpaces = max(0, SPACES - taken - onTheirWay);
```

Ein Auto belegt einen Platz, sobald es durch die Schranke kommt. Sobald ein Sensor es als geparkt erkennt, wandert es von einem Zähler zum anderen, und die Summe ändert sich nicht. Es gibt außerdem ein Zeitlimit: Wenn nach 20 Sekunden niemand geparkt hat, geht der Sketch davon aus, dass der Fahrer woanders einen Kaffee trinken gegangen ist, und gibt den Platz zurück.

<video src="/blog/blog-shots/projects/smart-parking-3d/scene.mp4" poster="/blog/blog-shots/projects/smart-parking-3d/scene-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="Der Parkplatz aus der Nähe: Ein Auto wartet an der Schranke, der Arm hebt sich, das Auto nimmt den ersten freien Platz, und die Zahl auf dem LCD geht herunter" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

## Sensoren, die blinken

Ab und zu verpasst ein HC-SR04 ein Echo. Wenn du jeder einzelnen Messung glaubst, flackert die Zahl auf dem LCD, während die Autos stillstehen. Deshalb reicht eine gute Messung, um einen Platz als belegt zu markieren, aber es braucht 0,6 Sekunden ohne Auto, um ihn wieder freizugeben:

```cpp
if (readCm(SPACE_TRIG[i], SPACE_ECHO[i]) < SPACE_TAKEN) {
  parked[i] = true;
  lastSeen[i] = millis();
} else if (millis() - lastSeen[i] > CLEAR) {
  parked[i] = false;
}
```

In `readCm()` findest du außerdem eine Pause von 30 ms nach jeder Messung. Die vier Sensoren liegen dicht beieinander, und ohne diese Pause kann einer von ihnen das Echo seines Nachbarn auffangen.

## Zieh ein Kabel heraus

Das würden wir bei einem echten Projekt fünf Minuten vor der Abgabe nie empfehlen. Hier kostet es nichts. Stoppe die Simulation, klicke ein Kabel auf der Zeichenfläche an, lösche es und drücke erneut **Run**:

| Nimm heraus | Was passiert |
|---|---|
| Das ECHO-Kabel des Eingangs, Pin 3 | Das Auto wartet am Arm, und der Arm bewegt sich nie |
| Das Signalkabel des Servos, Pin 9 | Die grüne LED meldet, dass Platz ist, und der Arm bleibt unten |
| Das 5-V-Kabel des Servos | Dasselbe: Der Sketch tut seinen Teil, und der Servo hat keinen Strom |

Die letzten beiden sind einen Versuch wert, denn man kann sie an der Schranke nicht auseinanderhalten. In beiden Fällen gibt der serielle Monitor `A car: barrier up` aus, das Programm hat also seine Arbeit getan und das Problem liegt in der Verkabelung. Das ist eine gute Sache, die du das nächste Mal zuerst prüfen solltest, wenn ein echter Servo sich nicht bewegt.

## Eine Hupe hinzufügen

Wir wollten, dass der Parkplatz sich beschwert, wenn er voll ist, also haben wir den Velxio-Assistenten gefragt. Er ist ein KI-Agent, der sowohl die Schaltung als auch den Code ändern kann. Wir haben Folgendes eingegeben:

```text
Add a buzzer on pin A0 that gives two short beeps when the lot is full
and a car is waiting at the barrier.
```

![Velxio nach der Anfrage: der Parkplatz in der 3D World mit einem Buzzer auf dem Breadboard, die Schaltung mit einem neuen Kabel an A0 und der Assistent, der erklärt, wie er die Pieptöne getestet hat](/blog/blog-shots/projects/smart-parking-3d/assistant.webp)

Er hat einen Buzzer auf die Zeichenfläche gesetzt, ihn verdrahtet, den Sketch geändert und dann durch Setzen der Sensoren einen vollen Parkplatz vorgetäuscht, um zu prüfen, ob der Buzzer an- und ausging. Auf dem Bild siehst du das neue Bauteil auch auf dem Breadboard des Modells.

Wenn du etwas anderes fragen möchtest, öffne das Panel des Assistenten im Editor, wähle **Auto** im Nachrichtenfeld und beschreibe es mit deinen eigenen Worten. **Auto** ist im Maker-Tarif und höher enthalten. Mit einem kostenlosen Konto erklärt **Ask** die Schaltung und den Code, und **Plan** gibt dir die Schritte, um es selbst zu machen. Du kannst auch [Claude oder Codex mit Velxio verbinden](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects) im Pro-Tarif.

Du kannst ihn auch um ein ganzes Modell bitten. Wir würden uns freuen, wenn das für Schul- und Universitätsprojekte genutzt wird: Beschreibe das Modell, das dir vorschwebt, etwa eine Garage, ein Gewächshaus oder einen Bahnübergang, und der Assistent baut eine 3D World um deine Schaltung herum. Du kannst in der Klasse zeigen, wie es funktioniert, bevor du das erste Stück Pappe zuschneidest, und hast dann schon die Verdrahtung und den Code parat.

Eine schöne Änderung, die du von Hand vornehmen kannst, ist, `CLEAR` auf 0 zu setzen und das Display zu beobachten. Eine weitere ist eine LED pro Platz, damit Fahrer schon am Eingang sehen, welcher frei ist.

## Wenn du es für echt baust

- Wenn der Arduino neu startet, während sich der Arm bewegt, zieht der Servo zu viel Strom. Gib ihm eine eigene 5-V-Versorgung und verbinde die beiden Massen.
- Wenn das LCD leuchtet, aber nichts anzeigt, prüfe seine Adresse. Viele I2C-Module verwenden 0x27 und andere 0x3F.
- Echte Autos sind gekrümmt und lenken einen Teil des Schalls woandershin, daher werden die Messwerte schlechter sein als in der Simulation. Teste jeden Sensor an seinem Platz, bevor du zum Kleber greifst.
