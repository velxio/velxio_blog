---
author: Velxio
pubDatetime: 2027-01-01T12:00:00Z
title: "Eine Drohne, die du so oft abstürzen lassen kannst, wie du willst: ihr gesamter Flugcontroller in einem einzigen ESP32-Sketch"
translationKey: esp32-drone-flight-controller-3d
featured: false
draft: false
tags:
  - roboter
  - esp32
  - sensoren
  - dfrobot
  - simulation
  - arduino
ogImage: "/blog/blog-shots/projects/esp32-drone-3d/hero.webp"
description: "Ein Quadcopter, dessen gesamter Flugcontroller in einen einzigen ESP32-Sketch passt und der in einem simulierten Raum fliegt. Wir erklären, wie er sein Gleichgewicht findet, wie die Regelkreise zusammenarbeiten und welche Verstärkungen du ändern musst, wenn du ihn ins Schwanken bringen willst."
---

<video src="/blog/blog-shots/projects/esp32-drone-3d/stack.mp4" poster="/blog/blog-shots/projects/esp32-drone-3d/stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="Eine Simulation, zweimal gesehen. Oben die 3D-Welt: Ein kleiner Quadcopter hebt von seiner Plattform ab und fliegt an den Wänden eines Raums mit Holzboden entlang. Unten die Schaltung: ein ESP32, vier Motoren mit ihren Transistoren und Dioden, ein MPU-6050 und drei Ultraschallsensoren, während der serielle Monitor Höhe, Roll und Pitch ausgibt" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Wer schon einmal eine kleine Drohne abgestimmt hat, kennt die Routine. Du änderst eine Zahl, lädst den Akku, hebst ab, triffst etwas und machst dich auf die Suche nach einem neuen Propeller. Dann machst du es wieder, mit einer etwas kleineren Zahl.

Diese hier kannst du den ganzen Nachmittag abstürzen lassen. Es ist ein Quadcopter mit einem ESP32, dessen Flugcontroller in einen einzigen Sketch passt, und er fliegt in einem simulierten Raum, sodass eine schlechte Idee dich nur einen Klick kostet.

Das Projekt läuft in Velxio, einer Web-App, die Elektronik im Browser simuliert. Unten im Video siehst du die Schaltung: den ESP32, vier Motoren, einen Bewegungssensor und drei Ultraschallsensoren. Oben ist ihre **3D-Welt**, ein Raum von 4 x 3 m. Die Welt schaut sich die Leistung an, die jeder Motor bekommt, berechnet, wie sich eine 95 g schwere Drohne bewegen würde, und sagt den Sensoren, was sie messen würden. Sie hilft der Drohne in keiner Weise. Wenn der Sketch es falsch macht, knallt sie an die Wand.

Das hatten wir im Sinn, als wir 3D zu Velxio hinzugefügt haben. Wir wollten einen Schritt über die Schaltung hinausgehen und die Maschine erreichen, die sie steuert, auch die, deren Bruch teuer ist. Wenn du Regelungstechnik lernst, kannst du mit einer Drohne wie dieser üben, bevor du dich dem Labor näherst.

[Öffne die Drohne](https://velxio.dev/example/esp32-quadcopter-room-3d?utm_source=blog&utm_campaign=drone-3d) und lass sie fliegen, während du liest. Du brauchst kein Konto.

## Inhaltsverzeichnis

## Abheben

1. Öffne das Projekt und drücke **Run**, das grüne Dreieck in der Werkzeugleiste oben. Der erste Kompilierlauf für den ESP32 kann eine Minute oder länger dauern.
2. Nach etwa drei Sekunden starten die Propeller. Die Drohne steigt auf 90 cm, fliegt zwei Runden an den Wänden entlang und landet auf ihrer Plattform. Dann macht sie alles noch einmal.
3. Drücke im Panel oben rechts in der Welt auf **Gust**, um ihr einen Schubs zu geben und zu sehen, wie sie sich erholt. **Sensors** zeichnet die Strahlen der drei Ultraschallsensoren.
4. Wenn sie abstürzt, drücke **Reset drone**.

Das sind die Bauteile:

| Bauteil | ESP32-Pins | Aufgabe |
|---|---|---|
| Vier Gleichstrommotoren, jeweils mit einem 2N7000-MOSFET und einer 1N4007-Diode | 16, 17, 18, 19 | Vorne links, vorne rechts, hinten links, hinten rechts |
| DFRobot MPU-6050 (SEN0142) | SDA 21, SCL 22 | Drehraten und Beschleunigung |
| Drei DFRobot URM09 (SEN0388) | 25, 26, 27 | Abstand nach unten, nach vorn und nach links |

## Was der Sketch 230 Mal pro Sekunde macht

Ein Quadcopter fällt von selbst vom Himmel. Um oben zu bleiben, muss er seine Position ständig korrigieren, und dieser Sketch macht das etwa 230 Mal pro Sekunde. Bei jedem Durchlauf berechnet er, wie die Drohne geneigt ist, entscheidet, wie sie geneigt sein sollte, und stellt die vier Motoren ein.

### Herausfinden, wo oben ist

Dafür gibt es zwei Sensoren, und keiner von beiden reicht allein aus. Das Gyroskop sagt, wie schnell sich die Drohne dreht. Wenn du das aufsummierst, bekommst du den Winkel, aber die kleinen Fehler summieren sich ebenfalls auf, und nach einer Weile stimmt es nicht mehr. Der Beschleunigungssensor spürt die Schwerkraft, kennt also, wo unten ist, bis die Drohne schneller wird und er das ebenfalls spürt.

Zusammen funktionieren sie gut. Der Sketch folgt dem Gyroskop und lässt den Beschleunigungssensor ihn jedes Mal ein winziges Stück korrigieren:

```cpp
roll += gx * dt; pitch += gy * dt; yaw += gz * dt;
float g = sqrtf(ax * ax + ay * ay + az * az);
if (g > 0.85f && g < 1.15f) {
  float k = mode == IDLE ? 0.05f : 0.001f;
  roll += k * (atan2f(ay, az) - roll);
  pitch += k * (atan2f(-ax, az) - pitch);
}
```

Das nennt man einen Komplementärfilter. Das `if` lässt den Beschleunigungssensor aus, wenn er deutlich mehr oder deutlich weniger als 1 g misst, denn dann spürt er etwas anderes als die Schwerkraft.

Das Gyroskop liest auch ein wenig, wenn sich nichts bewegt. Der Sketch misst das vor jedem Start, während die Drohne still auf ihrer Plattform steht, und zieht es während des Flugs ab.

### Entscheiden, wie sie sich neigen soll

Eine Drohne bewegt sich seitwärts, indem sie sich neigt. Um also 75 cm von einer Wand entfernt zu bleiben, braucht der Sketch einen Winkel, für diesen Winkel braucht er eine Drehgeschwindigkeit, und so weiter. Jeder Schritt ist ein einfacher Regler, der sein Ergebnis an den nächsten weitergibt:

| Regelkreis | Liest | Entscheidet |
|---|---|---|
| Position | Abstand zu den Wänden | Wie weit sie sich neigen soll, höchstens 4,5 Grad |
| Winkel | Die Lage | Wie schnell sie sich drehen soll |
| Rate | Das Gyroskop | Den Unterschied zwischen den Motoren |
| Höhe | Den Sensor, der nach unten schaut | Den Schub, den alle vier gemeinsam liefern |

Diese Anordnung nennt man Kaskade. Wenn du eine davon abstimmen musst, fang innen an. Bring zuerst den Ratenregler in Ordnung, dann den Winkelregler, und lass die Position für zuletzt.

### Die Arbeit auf vier Motoren verteilen

Ein Quadcopter hat kein Ruder und keine Klappen. Alles, was er kann, ist, einige Propeller schneller drehen zu lassen als andere. Wenn die linken schneller werden, rollt er nach rechts. Wenn die hinteren schneller werden, geht die Nase nach unten. Zum Drehen beschleunigt er die beiden Propeller, die sich in eine Richtung drehen, und bremst die anderen beiden ab. Im Code wird all das zu einer Summe pro Motor:

```cpp
float mix[4] = { thrust + r - p + y, thrust - r - p - y, thrust + r + p - y, thrust - r + p + y };
for (int i = 0; i < 4; i++) duty[i] = sqrtf(constrain(mix[i], 0.0f, 1.0f));
```

Die Quadratwurzel wirkt zunächst seltsam. Der Schub eines Propellers wächst mit dem Quadrat seiner Drehzahl, und die Wurzel hebt das auf. So wirken die Verstärkungen gleich, wenn die Drohne schwebt und wenn sie steigt.

<video src="/blog/blog-shots/projects/esp32-drone-3d/room.mp4" poster="/blog/blog-shots/projects/esp32-drone-3d/room-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="Die Verfolgerkamera hinter dem Quadcopter: Er fliegt an einem Tisch vorbei und an der Wand des Raums entlang, richtet sich aus und biegt an der Ecke nach rechts ab" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

## Die Funktion, die ihn abstürzen lassen würde

Wenn du schon einmal einen Ultraschallsensor mit Arduino verwendet hast, hast du `pulseIn()` verwendet. Es wartet auf das Echo, und das ist hier ein Problem. Bei einer Wand 2 m entfernt dauert das Warten 12 ms, und während dieser 12 ms fliegt niemand die Drohne.

Deshalb werden die Echos mit einem Interrupt gemessen. Er schreibt auf, wann der Puls beginnt und wann er endet, und der Regelkreis muss nie anhalten:

```cpp
void IRAM_ATTR onEcho(void *arg) {
  int i = *(int *)arg;
  if (digitalRead(SONAR[i])) {
    echoRise[i] = micros();
  } else if (echoRise[i]) {
    echoMicros[i] = micros() - echoRise[i];
    echoReady[i] = true;
  }
}
```

Die drei Sensoren sind abwechselnd dran, einer alle 15 ms, damit sie sich nicht gegenseitig hören. Das lohnt sich für jedes Projekt zu merken, das während der Messung noch etwas anderes tun muss.

## Jetzt mach es schlimmer

Die beiden wichtigsten Verstärkungen stehen oben im Sketch:

```cpp
const float K_ANGLE = 5.0, K_RATE = 0.0147;
```

Hier sind ein paar Änderungen für den Anfang. Drücke nach jeder **Run** und dann **Gust**:

- Verdopple `K_RATE`. Probiere dann ein Viertel des ursprünglichen Werts und vergleiche, wie lange die Drohne braucht, um sich zu beruhigen.
- Setze `KI_Z` auf null und senke `HOVER` von 0.506 auf 0.45. Ohne diesen Term kann der Höhenregler einen falschen `HOVER` nicht ausgleichen.
- Ändere `WALL` von 0.75 auf 0.5, und sie fliegt näher an den Wänden.

Der serielle Monitor gibt zweimal pro Sekunde die Höhe, die Winkel und zwei Abstände aus, sodass du auch die Zahlen vergleichen kannst.

## Gib ihr eine andere Mission

Für den letzten Test haben wir den Code in Ruhe gelassen und den Velxio-Assistenten gefragt, einen KI-Agenten, der an deinem geöffneten Projekt arbeitet:

```text
Change the mission: fly one lap at 90 cm, hover for five seconds
in front of the last wall, then fly the second lap at 60 cm and land.
```

![Velxio nach der Anfrage: der Quadcopter auf seiner niedrigeren zweiten Runde in der 3D-Welt, der serielle Monitor mit Höhen nahe 0.60 m und der Assistent, der den neuen Schwebzustand beschreibt](/blog/blog-shots/projects/esp32-drone-3d/assistant.webp)

Sein erster Versuch ließ sich nicht einmal kompilieren. Er hatte den neuen Zustand `HOVER` genannt, und der Sketch verwendete diesen Namen bereits für die Leistung, die die Drohne in der Luft hält. Er las die Fehlermeldung, benannte den Zustand um und versuchte es erneut. Auf dem Bild ist die Drohne auf ihrer zweiten Runde, bei etwa 60 cm.

Um ihm deine eigene Mission zu geben, öffne das Panel des Assistenten im Editor, wähle **Auto** im Nachrichtenfeld und beschreibe den Flug. **Auto** ist Teil des Maker-Plans und höher. Mit einem kostenlosen Konto kann **Ask** jede Zeile des Flugcontrollers erklären, und **Plan** gibt dir die Schritte, um ihn selbst zu ändern. Im Pro-Plan kannst du außerdem [mit Claude oder Codex arbeiten](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects).

## Bevor du eine echte fliegst

Bitte spiele diesen Sketch nicht auf eine echte Drohne und wirf sie in die Luft. Er soll dir zeigen, wie ein Flugcontroller funktioniert, und eine echte braucht noch ein paar Dinge mehr:

- **Größere Transistoren.** Der 2N7000 im Schaltkreis ist für etwa 200 mA ausgelegt. Echte Motoren dieser Größe brauchen MOSFETs für mehrere Ampere, die bei 3,3 V vollständig durchschalten.
- **Eine Möglichkeit, sie zu stoppen.** Füge einen Schalter oder eine Funkverbindung hinzu, die die Motoren abschaltet, und lass den Sketch sie ebenfalls abschalten, wenn die Drohne kippt.
- **Etwas Weiches unter dem Bewegungssensor.** Propeller lassen alles vibrieren, und unsere Simulation lässt das weg. Wahrscheinlich musst du die Verstärkungen senken.
- **Vorsicht.** Teste zuerst ohne Propeller und dann mit festgebundener Drohne und geschützten Augen.

Der erste Wert, nach dem du suchen solltest, ist `HOVER`, der Anteil des vollen Schubs, der das Gewicht trägt. Bei unserer beträgt er 0.506. Bei deiner wird er anders sein.

Der Assistent kann auch 3D-Welten bauen, dein nächstes Projekt muss also keine Drohne sein. Wenn du eine solche Maschine lieber von Hand fliegen möchtest, haben wir [eine F450 mit eigener Funksteuerung](https://velxio.dev/example/arduino-f450-drone-radio-3d?utm_source=blog&utm_campaign=drone-3d), mit einem Board als Fernbedienung und einem anderen in der Luft. Und wenn du Roboter bevorzugst, die auf dem Boden bleiben, lies über [die Spinne und den Hund, der nicht fallen wollte](/blog/posts/robot-dog-and-spider-walking-gaits-3d/) oder [baue eine 3D-Welt für deinen eigenen Schaltkreis](/blog/posts/build-your-own-3d-world/).
