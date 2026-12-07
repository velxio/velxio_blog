---
author: Velxio
pubDatetime: 2026-12-07T21:05:00Z
title: "Baue deine eigene 3D-Welt für einen Schaltkreis in Velxio"
translationKey: build-your-own-3d-world
featured: false
draft: false
tags:
  - Roboter
  - Simulation
  - Tutorial
  - Sensoren
  - arduino
  - esp32
ogImage: "/blog/blog-shots/features/3d-world/card-wide.webp"
description: "Dieser Artikel erklärt, wie man einem Schaltkreis in Velxio eine 3D-Welt gibt: wie die Welt mit der Simulation verbunden ist, wie man mit einem Klick aus dem eigenen Schaltkreis eine startet, wie man die Szene mit dem Editor baut und den Roboter mit den Motoren und Sensoren verbindet, wie die Szene in world.html gespeichert wird und wie man eine eigene Welt von Hand oder mit einer KI schreibt."
---

<video src="/blog/blog-shots/features/3d-world/editor.mp4" poster="/blog/blog-shots/features/3d-world/editor-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="Der Szeneneditor der Welt: Edit wird gedrückt, eine Wand wird aus dem Add-Menü hinzugefügt, vor den Roboter gezogen und in ihrem Panel auf 90 Grad gedreht; dann zeigt das Panel des Roboters sein Chassis, seine linken und rechten Motoren und seinen Abstandssensor. Nach Run findet der Roboter die neue Wand direkt vor sich, weicht zurück und dreht ab" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Ein Schaltkreis in Velxio kann eine **3D-Welt** haben: eine Szene neben der Simulation, in der die Motoren der Firmware einen Roboter bewegen und die Sensoren des Roboters die Szene zurücklesen. Der [vorherige Artikel](/blog/posts/line-follower-and-maze-robots-3d-world/) zeigte zwei Roboter, die mit einer solchen Welt geliefert werden. Dieser hier handelt davon, eine eigene zu bauen: für einen Roboter, den du selbst entworfen hast, eine eigene Strecke, ein Labyrinth oder etwas, das gar kein Roboter ist.

Im Video oben wird einem Hindernisparcours eine Wand hinzugefügt, mit der Maus platziert und gedreht, und der Roboter, der schon da war, weicht ihr im nächsten Lauf aus. Kein Code wurde geändert: die Firmware liest ihren Ultraschallsensor, und der Sensor sieht jetzt eine Wand mehr.

## Inhaltsverzeichnis

## Was eine Welt ist

Eine Welt ist eine Datei deines Projekts, `world.html`. Sie liegt neben dem Sketch, wird mit dem Projekt gespeichert und geteilt und niemals kompiliert oder auf das Board geschickt. Sie läuft in einem sandboxed Frame neben dem Editor, und wenn du **Run** drückst, wechselt der Editorbereich zu ihr.

Die Welt und der Schaltkreis sind über die Teile auf der Arbeitsfläche verbunden:

- **Was die Welt aus dem Schaltkreis liest:** den Antrieb jedes DC-Motors oder Getriebemotors, von -1 bis 1, gelesen über was auch immer ihn ansteuert (ein L293D, ein Transistor, der Onboard-Treiber eines Boards); den Winkel jedes Servos; ob jede LED leuchtet und wie hell.
- **Was die Welt in den Schaltkreis schreibt:** was jeder Sensor messen würde. Ein Linienfolger bekommt den Reflexionswert des Bodens unter sich, ein Ultraschallsensor (URM09, URM37 oder HC-SR04) den Abstand zum nächsten Hindernis vor sich, ein MPU6050 die Beschleunigung und Drehrate des Roboters.

Die Firmware liest diese Sensoren genau so, wie sie echte lesen würde, mit `digitalRead()`, `pulseIn()` oder I2C, sodass der Code, den du in der Welt testest, der Code ist, den du auf den Roboter flashst. Die Welt läuft außerdem auf der simulierten Uhr des Boards: wenn dein Computer die Simulation langsamer als Echtzeit laufen lässt, wird der Roboter mit ihr langsamer und stimmt trotzdem mit `millis()` überein.

Es gibt zwei Arten von Welt:

- **Eine Szene des Kits.** Roboter, Strecken, Wände, Kisten und Rampen als Daten deklariert, mit Physik, Sensoren, einer 3D- und einer 2D-Ansicht und einem Editor. Der größte Teil dieses Artikels handelt von dieser Art.
- **Eine freie Seite.** Jede HTML-Seite mit ihrer eigenen three.js-Szene: eine Drohne in einem Raum, ein laufender Roboter, ein 3D-Modell eines Geräts, dessen Bildschirm der echte ist. Der letzte Teil des Artikels behandelt sie.

## Starte mit deinem eigenen Schaltkreis

Jedes Projekt mit einem Board hat eine **3D**-Schaltfläche in der Kopfzeile der Arbeitsfläche, neben der Board-Auswahl.

![Die Einführung in die 3D-Welt über dem Editor: "Put your circuit in a 3D world", drei Schritte, Create, Run und Make it yours, eine Reihe von Beispielrobotern zum Starten und die Schaltflächen Create a world for this circuit, Build with Velxio AI und Copy AI prompt](/blog/blog-shots/features/3d-world/intro.webp)

1. Öffne dein Projekt und drücke **3D**. Ein Projekt ohne Welt zeigt die Einführung.
2. Drücke **Create a world for this circuit**. Velxio liest die Arbeitsfläche und schreibt eine Startszene in eine neue `world.html`:
   - Motoren werden zu einem Roboter, mit zwei Rädern oder, bei drei oder mehr Motoren, vier;
   - hat der Roboter Linienfolger, startet er auf einer Schleife aus schwarzem Klebeband;
   - hat er nur einen Abstandssensor, bekommt er Kisten und einen Zylinder zum Ausweichen;
   - Servos ohne Motoren werden zu einem Roboterarm auf einem Tisch;
   - ein DFRobot-Maqueen-Board bekommt seinen eigenen Roboter auf der Streckenkarte von DFRobot.
3. Drücke **Run**.

<video src="/blog/blog-shots/features/3d-world/maqueen-created.mp4" poster="/blog/blog-shots/features/3d-world/maqueen-created-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="Eine Welt, mit einem Klick aus einem Schaltkreis erstellt. Oben folgt ein DFRobot Maqueen Lite Roboter der Linie der Streckenkarte von DFRobot in 3D. Unten der Schaltkreis, aus dem er entstand: ein BBC micro:bit V2 auf dem Maqueen Lite Board und der serielle Monitor seines MicroPython-Programms" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Das Video oben ist das Linienfolger-Beispiel für den DFRobot Maqueen Lite, ein Projekt, das keine Welt hatte. Ein Klick auf **Create a world for this circuit** und einer auf **Run**, und der Roboter folgt der Strecke. Das Programm ist unverändert.

Der Starter entscheidet anhand der Namen (`left`, `right`, `izq`, `der` oder ein L- bzw. R-Tag) oder, wenn das fehlschlägt, anhand ihrer Reihenfolge auf der Arbeitsfläche, welcher Motor der linke und welcher der rechte ist. Dreht der Roboter in die falsche Richtung, korrigiere das im Editor, wie der nächste Abschnitt zeigt.

## Baue die Szene mit dem Editor

Drücke **Edit**, den Stift in der Werkzeugleiste der Welt.

| Um | Tue dies |
|---|---|
| Ein Objekt hinzuzufügen | **Add**, dann im Menü auswählen |
| Ein Objekt auszuwählen | Darauf klicken: sein Panel öffnet sich rechts |
| Es zu bewegen | Es auf der Matte ziehen |
| Es zu drehen | Den weißen Knopf ziehen oder **Q** und **E** drücken |
| Es fein zu verschieben | Die Pfeiltasten (mit **Shift** für größere Schritte) |
| Es zu duplizieren oder zu löschen | **Ctrl+D**, **Delete** oder die Schaltflächen in seinem Panel |
| Rückgängig zu machen und wiederherzustellen | **Ctrl+Z** und **Ctrl+Y** |

Das **Add**-Menü enthält:

| Gruppe | Objekte |
|---|---|
| Roboter | Robot 2WD, Robot 4WD, Robot tank (Devastator), Maqueen Lite, Maqueen Plus, Robot arm |
| Strecken aus schwarzem Klebeband | Loop, oval, figure 8, straight |
| Hindernisse | Box, wall, cylinder |
| Gelände | Ramp, bridge, hill |
| Die Matte | Mat settings: ihre Größe, Farbe und ihr Raster |

Das Panel jedes Objekts listet seine Größe und seinen Platz: X, Y und Drehung, in Zentimetern und Grad, sodass du einen exakten Wert eintippen kannst, statt zu ziehen. Änderungen werden beim Erstellen in `world.html` gespeichert, ohne die Welt neu zu laden, und die Simulation läuft während des Bearbeitens weiter. Drücke erneut **Edit**, um den Editor zu verlassen.

![Der Szeneneditor mit einer ausgewählten Wand: die Wand des Add-Menüs auf der Matte und ihr Panel mit Length 60 cm, Width 2 cm, Height 10 cm, X, Y, Rotation und Colour sowie den Schaltflächen Duplicate und Delete](/blog/blog-shots/features/3d-world/wall-panel.webp)

### Verbinde den Roboter mit dem Schaltkreis

Ein Roboter bewegt sich nur mit den Motoren, die du ihm gibst, und speist nur die Sensoren, die du ihm gibst. Wähle den Roboter aus und wähle aus den Teilen auf deiner Arbeitsfläche:

![Das Panel des Roboters im Editor: Chassis "2 wheels + caster"; Motors, Left motorL und Right motorR, mit je einem Reverse-Kästchen pro Seite; Sensors, Line, Distance auf den Sonar gesetzt, Sonar servo und IMU](/blog/blog-shots/features/3d-world/robot-panel.webp)

| Feld | Was auszuwählen ist |
|---|---|
| **Chassis** | 2 Räder und eine Stützrolle, 4 Räder, Ketten wie beim DFRobot Devastator oder ein Maqueen Lite oder Plus |
| **Motors: Left und Right** | Ein oder zwei Motoren pro Seite. Eine Seite folgt dem durchschnittlichen Antrieb ihrer Motoren |
| **Reverse** | Eine Seite ankreuzen, deren Motor andersherum verdrahtet oder montiert ist |
| **Line** | Linienfolger, von links nach rechts über die Front, bis zu fünf |
| **Distance** | Ein Ultraschallsensor an der vorderen Stoßstange |
| **Sonar servo** | Ein Servo, das den Abstandssensor dreht: 0 Grad blickt nach rechts, 90 nach vorn, 180 nach links |
| **IMU** | Ein MPU6050 am Chassis |

Ein Roboterarm nimmt stattdessen vier Servos: Basis, Schulter, Ellbogen und Greifer. Ein Teil, das das Panel nennt, deine Arbeitsfläche aber nicht hat, wird als "not in the circuit" markiert, und die Szene funktioniert ohne es weiter.

Die Roboter haben die Größen und Geschwindigkeiten der Kits, denen sie nachempfunden sind:

| Chassis | Körper | Geschwindigkeit bei Vollgas | Steigt |
|---|---|---|---|
| Robot 2WD | 15 x 10,5 cm | 0,55 m/s | 1 cm |
| Robot 4WD | 20 x 11,5 cm | 0,61 m/s | 1,5 cm |
| Robot tank (Devastator) | 22,5 x 22 cm | 0,36 m/s | 3 cm |
| Maqueen Lite | 8,5 x 8,1 cm | 0,36 m/s | 0,6 cm |
| Maqueen Plus | 10,6 x 9,9 cm | 0,37 m/s | 0,7 cm |

Roboter stoppen an Kisten, Wänden, Zylindern, dem Rand der Matte und aneinander und fahren über alles, was nicht höher ist als ihre Steighöhe. Auf einer Rampe fahren sie die Steigung hinauf und neigen sich mit ihr.

### Betrachte sie von überall

- **3D** und **2D**: die 2D-Ansicht zeichnet die Szene von oben und funktioniert ohne Grafikkarte.
- **Camera**: orbit (ziehen zum Drehen), dem Roboter folgen oder von oben schauen; **Fit the mat** rahmt die ganze Szene ein.
- **Reset** setzt die Roboter an ihren Startpunkt zurück.
- Die Vollbild-Schaltfläche in der Leiste der Welt gibt der Welt das ganze Fenster. Drücke Esc, um zurückzukommen.

## Die Szene in world.html

Hinter dem Editor ist die Szene ein JSON-Block in `world.html`. Öffne den Tab **HTML** der Welt, um ihn zu lesen oder von Hand zu ändern; die Welt lädt kurz nach, sobald du aufhörst zu tippen.

```html
<!doctype html>
<html><body>
<script type="application/json" id="velxio-scene">
{ "version": 1, "view": "3d", "floor": { "w": 2.4, "h": 1.6, "grid": true },
  "objects": [
    { "id": "track1", "type": "track", "shape": "loop", "x": 0, "y": 0, "w": 2.1, "h": 0.9, "tape": 0.022 },
    { "id": "robot1", "type": "robot", "preset": "diff2", "x": -0.3, "y": -0.439, "rot": 0,
      "bind": { "left": ["motorL"], "right": ["motorR"], "line": ["lineL", "lineC", "lineR"] } },
    { "id": "box1", "type": "box", "x": 0.7, "y": 0.05, "w": 0.15, "d": 0.15, "h": 0.15, "color": "#c0392b" }
  ] }
</script>
<script>velxio.kit.start();</script>
</body></html>
```

- Die Einheiten sind Meter und Grad. Die Matte ist auf den Ursprung zentriert: x nach rechts, y von dir weg, die Drehung gegen den Uhrzeigersinn.
- Jedes Objekt hat eine eindeutige `id`, eine Position `x` und `y` und optional `rot`, `color` und `label`.
- Das `bind` eines Roboters benennt die Teile auf deiner Arbeitsfläche über ihre ids: `left` und `right` nehmen Listen von Motoren, `line` nimmt die Linienverfolger von links nach rechts, und `sonar`, `sonarServo` und `imu` nehmen je ein Teil.
- Die anderen Typen sind `track` (`loop`, `oval`, `figure8` oder `line`), `box`, `wall`, `cylinder`, `ramp` (`wedge`, `bridge` oder `hill`) und `arm`.

Eine Szene fasst bis zu 200 Objekte. Eine id in `bind`, die die Schaltung nicht hat, wird ignoriert, sodass das Löschen eines Teils die Welt nie kaputt macht. Das Labyrinth aus dem vorigen Artikel ist so gebaut: 16 Wände, ein Klebebandfeld für das Ziel und ein Zweirad-Roboter.

## Schreibe eine freie Welt

Wenn das Kit nicht zeichnen kann, was du brauchst, kann `world.html` eine beliebige Webseite sein. Velxio stellt deinen Skripten ein kleines Objekt voran, `window.velxio`; es ist die einzige Verbindung der Seite zur Schaltung.

<video src="/blog/blog-shots/features/3d-world/free-worlds.mp4" poster="/blog/blog-shots/features/3d-world/free-worlds-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Vier freie Welten aus der Galerie, beschleunigt: ein zweibeiniger Roboter mit vierzehn Servos beim Gehen, ein Quadrocopter, der durch einen Raum fliegt, ein Schreibtischroboter mit OLED-Gesicht und Servo-Ohren und ein Musikplayer, dessen 3D-Modell den echten ILI9341-Bildschirm zeigt" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Diese vier sind freie Welten aus der Galerie: ein [Zweibeiner mit vierzehn Servos](https://velxio.dev/example/esp32-biped-humanoid-3d?utm_source=blog&utm_campaign=3d-world), dessen Gang aus seinen Gelenkwinkeln berechnet wird, ein [Quadrocopter](https://velxio.dev/example/esp32-quadcopter-room-3d?utm_source=blog&utm_campaign=3d-world), dessen Flugcontroller einen MPU-6050 und drei Abstandssensoren liest, ein [Schreibtischroboter](https://velxio.dev/example/esp32-desk-robot-3d?utm_source=blog&utm_campaign=3d-world), der seinen Raum über einen Bewegungssensor, einen Lichtsensor und einen DHT22 wahrnimmt, und ein [Musikplayer](https://velxio.dev/example/esp32-music-player-3d?utm_source=blog&utm_campaign=3d-world), dessen 3D-Modell den ILI9341-Bildschirm zeigt, den die Firmware zeichnet.

Eine freie Welt spricht so mit der Schaltung:

```js
const info = await velxio.ready();   // the boards, the parts and what each one reads or writes

velxio.onFrame((f) => {              // about 125 times per simulated second
  // f.t, f.dt  simulated time and the step since the last frame
  // f.running  true while the firmware runs
  // f.parts    { motorL: { drive, rpm }, servo1: { angle }, led1: { on, brightness } }
});

velxio.set('urm09', { distance: 42 });   // write a sensor
velxio.press('btnA');                    // press a pushbutton on the canvas
velxio.on('reset', () => { /* the firmware restarted: put the world back */ });
```

Drei Regeln lassen eine Welt sich richtig verhalten:

1. **Bewege Dinge auf Simulationszeit.** Summiere `f.dt` auf und schreite die Physik mit einem festen Schritt voran; zeichne mit `requestAnimationFrame`, aber bewege nie etwas nach der Wanduhr.
2. **Bewege nur, solange `f.running` true ist**, und setze bei `reset` alles an seinen Ausgangszustand zurück.
3. **Schreibe einen Sensor nur, wenn sich sein Wert ändert,** und miss ihn aus der Szene: taste den Boden unter einem Liniensensor ab, wirf einen Strahl für einen Abstandssensor.

Die Seite läuft in einer Sandbox ohne Zugriff auf Velxios API, dein Konto oder deine Cookies. Skripte werden von jsDelivr, cdnjs, unpkg und esm.sh geladen, woher auch three.js kommt.

## Lass es von einer KI schreiben

Du musst `world.html` nicht selbst schreiben. Die Leiste der Welt bietet zwei Wege, es schreiben zu lassen:

- **Velxio AI** öffnet den Assistenten mit einer bereits aus deiner Schaltung formulierten Anfrage. Im Agent-Modus, im Maker-Plan und darüber, schreibt oder ändert er die Welt und liest die laufende Szene, um das Ergebnis zu prüfen. Im kostenlosen Plan bietet er den Ein-Klick-Starter aus dem vorigen Abschnitt an.
- **Copy AI prompt** kopiert eine vollständige Anleitung für ChatGPT, Claude, Gemini oder einen anderen Chat: deine Boards, Teile, Verdrahtung und Firmware, was eine Welt lesen und schreiben kann, die `velxio`-API und die obigen Regeln. Füge sie ein, beschreibe am Ende in beliebiger Sprache, was du willst ("ein Roboterarm, der den roten Würfel aufnimmt und in die Kiste legt"), und füge dann die Antwort in den Tab **HTML** ein und drücke **Run**.

## Was du beachten solltest

- **Die Boards, die eine Welt antreiben,** sind die, die Velxio in deinem Browser emuliert: die Arduino-AVR-Boards, der Raspberry Pi Pico und die ESP32-Familie. Auf einem STM32, einem Raspberry Pi mit Linux oder einem ESP32 auf dem serverseitigen Emulator bewegt sich in der Welt nichts.
- **3D braucht WebGL.** Ohne WebGL fällt die Welt auf die 2D-Ansicht zurück.
- **Die Physik ist bewusst einfach:** Räder rutschen nicht, Sensoren haben kein Rauschen, Kollisionen schieben einen Roboter heraus, ohne dass er abprallt, und der Arm bewegt seine Gelenke, kann aber nichts tragen.
- **Ton, Berührung, Drehregler und Schalter** sind noch nicht Teil einer Welt.

Der Filter **3D World** der Galerie listet jedes Beispiel auf, das eine mitbringt. Öffne eines davon und drücke **3D**, um seine Szene zu sehen, dann **Edit**, oder öffne den Tab **HTML** und lies nach, wie es gemacht ist. Die [Welt-Dokumentation](https://velxio.dev/docs/worlds/overview/) enthält das vollständige Szenenformat und die API.
