---
author: Velxio
pubDatetime: 2026-12-28T12:00:00Z
title: "Dieser Roboter läuft mit vier Servos und ohne Knie: die Mathematik hinter Otto, in 3D"
translationKey: otto-biped-robot-3d
featured: true
draft: false
tags:
  - Roboter
  - esp32
  - Servo
  - Sensoren
  - Simulation
  - arduino
ogImage: "/blog/blog-shots/projects/otto-biped-3d/hero.webp"
description: "Otto ist ein kleiner gedruckter Roboter, der mit vier Servos und Beinen läuft, die sich nicht biegen. Wir erklären die Sinuswellen hinter seinem Gang, wie er Hindernissen ausweicht und wie du seinen ESP32-Sketch in 3D laufen lässt, bevor du einen baust."
---

<video src="/blog/blog-shots/projects/otto-biped-3d/code.mp4" poster="/blog/blog-shots/projects/otto-biped-3d/code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Eine Simulation, dreifach gesehen. Links der Sketch im Editor, der an seinen Schlüsselzeilen hält: die Tabelle der Bewegungen, die Sinuswelle, die sie in Servowinkel verwandelt, und die Schleife, die läuft und zurückweicht. Oben rechts die 3D-Welt: ein kleiner weißer Zweibeiner mit blauen Füßen läuft über einen gefliesten Boden. Darunter die Schaltung: ein ESP32, vier Servos, deren Hörner schwingen, das Akkupack und ein HC-SR04" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Robotik hat mir schon immer gefallen. Was ich nie finden konnte, war ein Programm, das im Browser läuft und mir erlaubt, einen Roboter in 3D zusammen mit seiner Schaltung zu modellieren, mit einem ESP32 oder einem Arduino darin. Ich bin David, und ich mache Velxio, eine Web-App, die Elektronik simuliert. Sie konnte diese Boards schon ausführen, also wurde eines Tages die Frage daraus, warum der Roboter nicht auch da war. So entstanden die 3D-Welten, und Otto ist einer der ersten Roboter, die ich euch zeigen würde.

Otto ist klein, 3D-gedruckt und hat einen großen quadratischen Kopf. Das Schöne an ihm ist, wie wenig er zur Verfügung hat: vier Hobby-Servos und zwei Beine, die sich nirgends biegen. Man würde erwarten, dass so ein Roboter auf der Stelle schlurft. Er läuft durch den Raum, bleibt vor einer Kiste stehen, weicht zurück und dreht sich.

Bevor wir ihn in unsere Galerie aufgenommen haben, ließen wir ihn zwanzig Minuten lang durch einen simulierten Raum wandern, um zu sehen, ob er stolpern würde. Er legte etwa 50 Meter zurück und fiel nie hin. Der Gang dahinter sind vier Sinuswellen, eine für jeden Servo, und dieser Artikel erklärt, wie sie zusammenpassen.

In Velxio verdrahtest du eine Schaltung, schreibst den Sketch und führst ihn im Browser aus. Im Video ist die untere Hälfte Ottos Schaltung, mit einem ESP32, den vier Servos und einem HC-SR04-Abstandssensor. Die obere Hälfte ist seine **3D-Welt**, in der sich der Roboter nach den Winkeln bewegt, die der Sketch an diese Servos schreibt.

Eine Schaltung landet meist in irgendetwas: einem Roboter, einer Maschine, einem Modell für die Schule. Mit den 3D-Welten kannst du auch diesen Teil bauen, mit einem Roboter deines eigenen Entwurfs, einem offenen wie Otto oder einem, den du im Laden kaufen kannst. Und da ein KI-Agent inzwischen einen Großteil der 3D-Arbeit erledigen kann, musst du kein 3D-Künstler sein, um dorthin zu kommen. Mehr dazu am Ende. Wenn du einen Otto druckst und ihn genauso verdrahtest, kannst du denselben Sketch flashen.

Du kannst [das Otto-Projekt öffnen](https://velxio.dev/example/esp32-otto-biped-3d?utm_source=blog&utm_campaign=otto-3d) und mitmachen. Es läuft ohne Konto.

## Inhaltsverzeichnis

## Sieh ihm beim Laufen zu

1. Öffne das Projekt und drücke **Run**, das grüne Dreieck in der Werkzeugleiste oben. Der erste Kompilierlauf für den ESP32 kann eine Minute oder länger dauern, also gib ihm einen Moment.
2. Die Welt öffnet sich neben der Schaltung. Otto steht anderthalb Sekunden still und legt dann los.
3. Drücke im Panel oben rechts in der Welt auf **Balance**. Es zeichnet Ottos Massenschwerpunkt und die Fläche, auf der er steht, und macht den nächsten Abschnitt viel leichter nachzuvollziehen.
4. Ziehe **Take apart**, während er läuft. Der Roboter klappt auseinander und du siehst, wo jeder Servo sitzt.

Das sind die Verbindungen:

| Bauteil | ESP32-Pin | Was er tut |
|---|---|---|
| Servo linkes Bein | 23 | Dreht das linke Bein um eine senkrechte Achse |
| Servo rechtes Bein | 22 | Dreht das rechte Bein |
| Servo linker Fuß | 21 | Rollt den linken Fuß von einer Seite zur anderen |
| Servo rechter Fuß | 19 | Rollt den rechten Fuß |
| HC-SR04 | TRIG 18, ECHO 17 | Die Augen: der Abstand nach vorn |

Die Servos bekommen ihren Strom aus zwei Lithium-Ionen-Zellen über einen 5-V-Wandler, und das Board nimmt dieselben 5 V über VIN, mit allen Massen verbunden. Versuch nicht, vier Servos aus dem 5-V-Pin des Boards zu versorgen. Wenn sie gemeinsam anlaufen, verlangen sie mehr Strom, als er liefern sollte.

## Laufen ohne Knie

Der Trick ist, sich zu neigen. Wenn du aufstehst, die Beine gerade hältst und dich von einer Seite zur anderen wiegst, spürst du, wie jedes Mal ein Fuß leicht wird. Otto macht dasselbe in drei Bewegungen:

1. Beide Füße rollen auf dieselbe Seite. Das Gewicht geht auf die Kante eines Fußes und der andere hebt sich vom Boden.
2. Beide Beine drehen sich, sodass der Körper um den Fuß auf dem Boden schwingt und den leichten nach vorn trägt.
3. Die Füße rollen auf die andere Seite, die Beine drehen zurück, und der andere Fuß ist dran.

In der Praxis überlappen sich das Rollen und das Drehen, daher funktioniert eine glatte Welle besser als getrennte Schritte. Für jeden Servo berechnet der Sketch Folgendes:

```text
angle = 90 + offset + swing * sin(phase + lag)
```

Die Beine schwingen 30 Grad zu jeder Seite und die Füße 20. Die Füße bekommen außerdem einen festen Versatz von 4 Grad, der ihre Außenkante leicht unten hält. Eine volle Welle dauert eine Sekunde, enthält einen Schritt mit jedem Fuß und bewegt Otto etwa 4 cm.

## Rückwärts laufen ist eine Vorzeichenänderung

Unsere Lieblingszahl im Sketch ist `lag`. Die Füße folgen derselben Sinuswelle wie die Beine, aber eine Vierteldrehung später. Wenn du sie eine Vierteldrehung früher setzt und alles andere unverändert lässt, läuft Otto rückwärts:

```cpp
const Move MOVE[MOVES] = {
  { { 30, 30, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0, -HALF_PI, -HALF_PI } },   // FORWARD
  { { 30, 30, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0,  HALF_PI,  HALF_PI } },   // BACK
  { { 30, 10, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0, -HALF_PI, -HALF_PI } },   // LEFT
};
```

Jede Zeile enthält die Schwingungen, die Versätze und die Verzögerungen, immer in der Reihenfolge linkes Bein, rechtes Bein, linker Fuß, rechter Fuß. Die Linksdrehung ist der Vorwärtsgang mit einem trägeren rechten Bein, das 10 Grad statt 30 schwingt.

Dieselbe Funktion spielt alle drei Bewegungen ab. Alle 30 ms fragt sie jede Welle, wo sie gerade steht, und schickt diesen Winkel an den Servo:

```cpp
for (unsigned long at = 0; at < length; at += SAMPLE_MS) {
  waitUntil(start, at);
  float phase = TWO_PI * (float)at / PERIOD_MS;
  for (int i = 0; i < SERVOS; i++) {
    setServo(i, m.offset[i] + m.swing[i] * sinf(phase + m.lag[i]));
  }
}
```

Die Zahlen für den Gang und die Drehung haben wir aus der Dokumentation der [Otto DIY Library](https://github.com/OttoDIY/OttoDIYLib) übernommen, die von vielen Leuten an echten Robotern abgestimmt wurde. Der Code selbst ist neu und passt in eine Datei, sodass du ihn von oben bis unten lesen kannst.

## Nicht gegen Dinge laufen

Otto prüft vor jeder Welle den Abstand nach vorn. Wenn etwas 15 cm entfernt oder näher ist, macht er zwei Wellen rückwärts und drei nach links und macht dann weiter:

```cpp
void loop() {
  float cm = lookCm();
  if (cm <= STOP_CM) {
    Serial.printf("Something %.0f cm ahead: back, then left\n", cm);
    wave(BACK, 2);
    wave(LEFT, 3);
  }
  wave(FORWARD, 1);
}
```

Es gibt ein Detail in `lookCm()`, das man leicht falsch macht. Wenn kein Echo zurückkommt, gibt es 400 zurück. Würde es null zurückgeben, dächte Otto, etwas berühre sein Gesicht, und würde vor einem leeren Raum zurückweichen.

<video src="/blog/blog-shots/projects/otto-biped-3d/walk.mp4" poster="/blog/blog-shots/projects/otto-biped-3d/walk-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="Die Verfolgungskamera der Welt vor dem Zweibeiner: er schlurft über die Fliesen, anderthalbmal so schnell, wie er wirklich läuft, seine blauen Füße rollen von Kante zu Kante" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Dieser Clip ist anderthalbmal so schnell.

## Zwei Dinge zum Ausleihen für deine eigenen Servos

Das erste ist die Auflösung. Standardmäßig misst die ESP32Servo-Bibliothek den Puls mit einem 10-Bit-Timer, und jeder Zählschritt ist etwa zwei Grad wert. Das würdest du bei einem Fuß bemerken, der nur zwanzig Grad rollt. Der Sketch ruft nach `attach()` `setTimerWidth(16)` auf, was es auf 0,03 Grad herunterbringt.

Das zweite ist der Trimm. Wenn du ein Servohorn auf einen Servo schraubst, landet es nie genau in der Mitte. Das Array `TRIM` enthält diese paar Grad Fehler für jeden Servo. Stell es ein, während der Roboter stillsteht, bevor du ihn laufen lässt.

## Bring ihm das Tanzen bei

Wir wollten auch sehen, wie Otto etwas Alberneres macht, als Kisten auszuweichen, also haben wir den Velxio-Assistenten gefragt. Er ist ein KI-Agent, der an deinem offenen Projekt arbeitet: Er liest die Schaltung und den Sketch, nimmt die Änderung vor und führt sie aus, um sie zu prüfen. Genau das haben wir eingetippt:

```text
Teach Otto to dance: when something is 15 cm ahead, instead of backing away,
it rolls its feet from side to side four times and then turns left.
```

![Velxio nach der Anfrage: Otto in der 3D-Welt, seine Schaltung, der serielle Monitor mit der Ausgabe "four rolls of the feet, then left" und der Assistent mit seinen Notizen für die echte Platine](/blog/blog-shots/projects/otto-biped-3d/assistant.webp)

Es hat ein paar Minuten gedauert. Der Assistent hat diesen Teil des Sketches neu geschrieben, gewartet, bis Otto eine Kiste erreicht, und geprüft, dass er seine Füße rollt, auf ihnen stehen bleibt und nach links abbiegt.

Um es mit deiner eigenen Idee auszuprobieren, öffne das Panel des Assistenten im Editor, wähle **Auto** im Nachrichtenfeld und beschreibe die Bewegung. **Auto** ist Teil des Maker-Tarifs und höher. Mit einem kostenlosen Konto kannst du **Ask** nutzen, um den Code erklären zu lassen, oder **Plan**, um die Schritte zu bekommen und die Änderung selbst vorzunehmen. Wenn du bereits Claude oder Codex verwendest, kannst du sie im Pro-Tarif [mit Velxio verbinden](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects).

Der Assistent kann auch die 3D-Welt selbst bauen. Wenn du eine Schaltung mit Servos oder Motoren und einen Roboter im Kopf hast, frag auf dieselbe Weise nach der Welt und arbeite von dort aus weiter.

Wenn du den Code lieber von Hand änderst, beginne mit dem Vorzeichen der beiden Verzögerungen in der Zeile `FORWARD` und schau, in welche Richtung Otto läuft. Erhöhe dann den Ausschlag der Füße von 20 aus in Fünf-Grad-Schritten, mit aktiviertem **Balance**. Du wirst sehen, wie der Massenschwerpunkt immer näher an den Rand des Fußes rückt.

## Wenn du einen echten baust

Der simulierte Otto hat ein leichtes Leben. Seine Servos kommen pünktlich, seine Füße rutschen nicht auf einem polierten Tisch, und niemand hat die Batterie schief eingesetzt. Rechne damit, dass du einige Zeit damit verbringst, `swing`, `PERIOD_MS` und `TRIM` am gedruckten Roboter anzupassen. Außerdem brauchst du zwei Widerstände, um das 5-V-Echo des HC-SR04 für den ESP32 auf 3,3 V herunterzubringen.

Der Roboter basiert auf [Otto DIY](https://www.ottodiy.com), CC BY-SA 4.0. Wir haben ihn für diese Welt anhand seiner Maße neu gezeichnet, und unsere Zeichnung steht unter der [gleichen Lizenz](https://creativecommons.org/licenses/by-sa/4.0/).
