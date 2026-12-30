---
author: Velxio
pubDatetime: 2026-12-31T12:00:00Z
title: "Eine falsche Zahl und dieser Spinnenroboter verliert den Halt: wie vierbeinige Roboter laufen"
translationKey: robot-dog-and-spider-walking-gaits-3d
featured: false
draft: false
tags:
  - Roboter
  - esp32
  - Servo
  - Simulation
  - Arduino
ogImage: "/blog/blog-shots/projects/walking-robots-3d/hero.webp"
description: "Ein Spinnenroboter mit acht Servos und ein Roboterhund mit zwölf, beide auf einem ESP32. Wir erklären, wie sie beim Laufen das Gleichgewicht halten, was passierte, als wir versuchten, sie umfallen zu lassen, und wie man das in einer 3D-Simulation nachbaut."
---

<video src="/blog/blog-shots/projects/walking-robots-3d/compare.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/compare-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="510" aria-label="Zwei Kopien desselben weißen Spinnenroboters laufen nebeneinander. Der linke läuft gleichmäßig weiter; der rechte, bei dem ein Winkel geändert wurde, fällt zurück, und der Punkt, der seinen Massenschwerpunkt markiert, wird am Rand seiner Füße gelb" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Diese beiden Spinnen führen denselben Sketch aus, und nur eine Zahl ist anders. Der Servowinkel namens `MID` ist bei der linken 114 und bei der rechten 130. Das reicht, um ihren Gang zu ruinieren: Sie schaukelt bei jedem Schritt zurück, schleift mit den Füßen und bleibt zurück. Nach 17 Sekunden ist die erste 41 cm gelaufen und die andere 27.

Wir haben diesen Clip nach einer kleinen Peinlichkeit gemacht. Unser Plan für diesen Artikel war, einen Roboterhund zu nehmen, einen Wert in seinem Gang zu ändern und zu filmen, wie er umfällt. Wir haben es mit mehreren Werten versucht, und der Hund weigerte sich umzufallen. Die Spinne war diejenige, die uns das Video geliefert hat. Mehr dazu weiter unten, denn der Grund ist interessant.

Beide Roboter sind Projekte in Velxio, einer Web-App, die Elektronik im Browser simuliert. Bei jedem sind ein ESP32 und seine Servos im Schaltkreis, und daneben eine **3D World**, in der sich der Roboter entsprechend den Winkeln bewegt, die der Sketch schreibt:

| Roboter | Servos | Wie der Sketch denkt | Öffnen |
|---|---|---|---|
| Spinne | 8, zwei in jedem Bein | In Servowinkeln, aus einer kurzen Liste | [Den Spinnenroboter öffnen](https://velxio.dev/example/esp32-quadruped-spider-3d?utm_source=blog&utm_campaign=walking-3d) |
| Hund | 12, drei in jedem Bein | In Fußpositionen, mit inverser Kinematik | [Den Roboterhund öffnen](https://velxio.dev/example/esp32-quadruped-dog-3d?utm_source=blog&utm_campaign=walking-3d) |

Du kannst beide ohne Konto ausführen. Sie stammen aus einem alten Wunsch von uns, einem Ort im Browser, an dem man gleichzeitig am Schaltkreis und am Körper eines Roboters arbeiten kann. Velxio führte die Boards schon aus, und die 3D Worlds fügen den Körper hinzu. Es kann ein Roboter sein, den du selbst entwirfst, wie die Spinne, oder einer, den es schon gibt. In der Galerie gibt es außerdem mehrere [Roboter, die man kaufen kann](https://velxio.dev/robot-simulator?utm_source=blog&utm_campaign=walking-3d), damit du den Code schreiben kannst, bevor das Paket ankommt.

## Inhaltsverzeichnis

## Bring sie zum Laufen

1. Öffne einen der Roboter aus der Tabelle und drücke **Run**, das grüne Dreieck in der Werkzeugleiste oben. Der erste Kompilierlauf für den ESP32 kann eine Minute oder länger dauern.
2. Im Panel oben rechts in der World schaltest du **Balance** ein. Du siehst einen Punkt für den Massenschwerpunkt und Linien zwischen den Füßen, die auf dem Boden stehen. Lass es eingeschaltet, denn im Rest des Artikels geht es um diesen Punkt.
3. Ziehe **Take apart**, um den Roboter zu öffnen und zu sehen, welcher Servo was bewegt.

## Drei Füße auf dem Boden

Schieb einen Stuhl, bis er auf drei Beinen steht. Er bleibt stehen, solange das Gewicht irgendwo über diesen drei liegt. Das ist alles, was hinter der Art und Weise steckt, wie diese Roboter laufen, die man Kriechgang nennt und die stark an eine Katze erinnert, die etwas beschleicht.

Wenn du einen Fuß anhebst, der das Gewicht trägt, fällt der Roboter darauf. Der Gang wechselt also zwischen zwei Bewegungen hin und her:

- **Verschieben:** Die vier Füße bleiben auf dem Boden und der Körper bewegt sich über drei von ihnen.
- **Schritt:** Der freie Fuß geht hoch, nach vorn und wieder runter, während der Körper wartet.

Es ist langsam, aber man könnte ihn jederzeit anhalten und der Roboter würde stehen bleiben. Ein Hund, der trabt oder rennt, kann das nicht.

## Die Spinne und ihre fünf Winkel

<video src="/blog/blog-shots/projects/walking-robots-3d/spider-code.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/spider-code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Eine Simulation in drei Ansichten. Links der Sketch der Spinne im Editor, der bei den drei Hüftwinkeln und bei walk() anhält, den sechs Zeilen eines Schritts. Oben rechts krabbelt der Spinnenroboter über einen gefliesten Boden, jeweils ein Bein in der Luft. Darunter der Schaltkreis: ein ESP32 und die acht Servos, die sich im Takt mit dem Roboter drehen" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Jedes Bein der Spinne hat zwei Servos. Einer schwenkt das Bein über den Boden und der andere hebt den Fuß. Das Schöne daran ist, dass der erste Servo nur drei Positionen nutzt und der zweite nur zwei:

```cpp
const int DIAG = 90, MID = 114, SIDE = 135;
const int DOWN = 111, UP = 136;
```

Und mit diesen fünf Zahlen kannst du den ganzen Gang in sechs Zeilen schreiben:

```cpp
void walk() {
  stepLeg(RL, SIDE);
  stepLeg(FL, DIAG);
  push(MID, SIDE, MID, DIAG);
  stepLeg(RR, SIDE);
  stepLeg(FR, DIAG);
  push(SIDE, MID, DIAG, MID);
}
```

`FL`, `FR`, `RL` und `RR` sind die vorderen linken, vorderen rechten, hinteren linken und hinteren rechten Beine. `stepLeg()` hebt einen Fuß, schwenkt das Bein und setzt ihn wieder ab. `push()` bewegt die vier Hüften gleichzeitig, während alle Füße auf dem Boden stehen, und dann bewegt sich die Spinne wirklich vorwärts, etwa 4 cm pro Zyklus.

Zwischen den Zyklen späht sie mit einem HC-SR04 nach vorn. Wenn etwas auf 20 cm oder weniger ist, dreht sie nach links: Die rechten Beine laufen vorwärts und die linken rückwärts.

Das ist eine gute Art, deinen ersten Gang zu schreiben, weil du ihn lesen und von Hand anpassen kannst. Der Preis dafür ist, dass sich die Füße in Bögen um die Hüften bewegen und deshalb immer ein wenig über den Boden schaben.

## Der Hund denkt über seine Füße nach

<video src="/blog/blog-shots/projects/walking-robots-3d/dog-code.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/dog-code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Eine Simulation in drei Ansichten. Links der Sketch des Hundes im Editor, der bei der inversen Kinematik eines Beins und bei SWAY anhält, der Neigung des Körpers. Oben rechts die 3D World: ein weiß-oranger Roboterhund hebt jeweils einen Fuß und neigt sich über die anderen drei. Darunter der Schaltkreis: ein ESP32 und die zwölf Servos seiner Beine" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Der Hund hat drei Servos pro Bein, insgesamt zwölf. Zwölf Winkel für jeden Moment des Gangs von Hand zu wählen, würde ewig dauern. Sein Sketch macht es umgekehrt: Er entscheidet, wo jeder Fuß sein muss, und rechnet dann die Winkel aus, die ihn dorthin bringen. Das nennt man inverse Kinematik, und es klingt schlimmer, als es ist.

Oberschenkel und Unterschenkel messen jeweils 50 mm. Zieh eine Linie von der Hüfte zum Fuß und du hast ein Dreieck mit drei bekannten Seiten. Der Kosinussatz liefert dir den Winkel des Knies, und dann drehst du den Oberschenkel, bis das Bein auf den Fuß zeigt:

```cpp
float c = (px * px + h * h - THIGH_LEN * THIGH_LEN - SHANK_LEN * SHANK_LEN) / (2 * THIGH_LEN * SHANK_LEN);
c = constrain(c, -1.0f, 1.0f);
float knee = -acosf(c);
float thigh = atan2f(-px, h) - atan2f(SHANK_LEN * sinf(knee), THIGH_LEN + SHANK_LEN * cosf(knee));
```

`px` ist, wie weit der Fuß vor der Hüfte ist, und `h`, wie weit darunter. Entferne nicht das `constrain()`. Wenn du einen Punkt verlangst, den das Bein nicht erreichen kann, bekommt `acosf()` eine Zahl über 1 und liefert etwas, das keine Zahl ist, und ein Servo weiß damit nichts anzufangen.

Sobald dieser Teil funktioniert, ist der Gang in Millimetern geschrieben:

| Konstante | Wert | Bedeutung |
|---|---|---|
| `ADVANCE` | 25 mm | Wie weit der Körper bei jeder Neigung vorankommt |
| `SWAY` | 13 mm | Wie weit er sich zuerst zur Seite neigt |
| `LIFT` | 15 mm | Wie hoch ein Fuß geht |
| `HALF_MS` | 800 ms | Eine Neigung und die Schritte der beiden Beine auf einer Seite |

Mit diesen Werten läuft der Hund etwa 3 cm pro Sekunde. Er läuft ein Quadrat von 45 cm ab und dreht sich an jeder Ecke auf der Stelle. Die Drehung ist derselbe Gang, nur werden die Füße auf einem Kreis um den Körper platziert.

## Der Hund, der nicht fallen wollte

Zurück zu unserem gescheiterten Experiment. `SWAY` gibt an, wie weit sich der Hund zur Seite neigt, bevor er einen Fuß hebt, und der Wert beträgt 13 mm. Wir hatten erwartet, dass er bei 3 fällt, also haben wir 3 ausprobiert, dann 0 und dann eine negative Zahl, bei der er sich zur falschen Seite neigt. Er lief weiter.

Was sich änderte, war der Spielraum, der Abstand zwischen dem Massenschwerpunkt und der Kante des Dreiecks. Im engsten Fall ging er von 16 mm auf 10 zurück, dann auf 8 und dann auf 5. Der Hund stellt seine Beine weit auseinander, und das reichte, um ihn in einer Simulation mit perfekten Servos und einem ebenen Boden zu retten. Auf deinem Tisch, mit Servos, die ein wenig nachgeben, sind es genau diese Millimeter, die dir fehlen werden.

Die Spinne hat weniger Reserve. Du kannst wiederholen, was wir im ersten Video gemacht haben: Öffne sie, ändere `MID` von 114 auf 130, schalte **Balance** ein und drücke **Run**. Bei 130 schieben die Hüften den Körper nicht weit genug, bevor der nächste Fuß hochgeht. Der Punkt wird gelb, wenn er die Kante des Dreiecks erreicht, der Roboter kippt auf diesen Fuß zurück, und die anderen rutschen etwa dreimal so stark über den Boden wie beim guten Lauf.

Was wir daraus mitnehmen, ist, den Körper im Auge zu behalten. Das Programm läuft in all diesen Fällen fehlerfrei durch, und der serielle Monitor sieht gut aus.

## Erst einmal Hallo sagen

Dann wollten wir, dass die Spinne ein bisschen höflicher ist, also haben wir den Velxio-Assistenten gefragt. Er ist ein KI-Agent, der den Sketch deines geöffneten Projekts liest, ihn ändert und ausführt:

```text
Make the spider say hello before it starts to walk: lift the front right leg,
wave it from side to side three times, put it down and then walk as before.
```

![Velxio nach der Anfrage: die Spinne läuft in der 3D World mit eingezeichnetem Gleichgewichtsdreieck, die Schaltung mit ihren Servos und der Assistent mit den zwei Zeilen, die das echte Board ausgeben sollte](/blog/blog-shots/projects/walking-robots-3d/assistant.webp)

Es war in anderthalb Minuten erledigt. Die Spinne hebt ihr vorderes rechtes Bein, winkt dreimal und beginnt zu laufen. Wir hatten auch darum gebeten, dem Hund das Sitzen beizubringen, was viel schwieriger ist, und wir haben es nach neun Minuten abgebrochen, während er noch an der Pose arbeitete. Wenn du eine große Änderung im Sinn hast, frag in kleinen Schritten danach.

Er kann auch die 3D World für einen eigenen Roboter aufbauen, ausgehend von deiner Schaltung, was praktisch ist für ein Schul- oder Universitätsprojekt, wenn es nur einen echten Roboter für die ganze Klasse gibt.

Du findest ihn im Panel des Assistenten im Editor. Wähle **Auto** im Nachrichtenfeld und beschreibe die Bewegung. **Auto** ist im Maker-Tarif und darüber enthalten. Mit einem kostenlosen Konto kannst du **Ask** nutzen, um den Code erklären zu lassen, und **Plan**, um die Schritte zu bekommen. Mit dem Pro-Tarif kannst du außerdem [Claude oder Codex](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects) mit deinem Projekt verbinden.

## Wenn du einen baust

- Versorge die Servos separat. Beide Schaltungen verwenden zwei Lithium-Ionen-Zellen und einen 5-V-Wandler. Für die zwölf Servos des Hundes nimm einen Wandler, der 5 A oder mehr liefern kann, und setze 1000 µF an seinen Ausgang.
- Miss deine eigenen Beine. `THIGH_LEN`, `SHANK_LEN`, `HIP_X` und `LEG_OUT` müssen zu deinem Roboter passen, sonst landen die Füße woanders.
- Halte den Roboter beim ersten Einschalten in der Luft. Die Servos an den linken und rechten Beinen sind spiegelbildlich montiert, und wenn ein Vorzeichen in der `SIGN`-Tabelle falsch ist, willst du das herausfinden, bevor er gegen den Tisch drückt.
- Starte langsamer als in der Simulation. Echte Servos kommen verspätet, werden warm und geben unter Last nach.

Wenn dir zwölf Servos für einen ersten Roboter zu viele sind, [läuft Otto mit vier](/blog/posts/otto-biped-robot-3d/).

Der Hund ist dem Quadruped Robot 9G von lethic nachempfunden, veröffentlicht auf Hackster.io unter der Apache-2.0-Lizenz. Den Körper der Spinne, beide Gangarten und beide Sketches für diese Beispiele haben wir gemacht.
