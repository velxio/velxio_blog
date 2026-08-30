---
author: Velxio
pubDatetime: 2026-08-30T12:00:00Z
title: "Eigene Chips werden erwachsen — ein Editor, Live-Sensor-Regler, Wokwi-Kompatibilität"
translationKey: custom-chips-live-sensors
featured: true
draft: false
tags:
  - Ankündigung
  - eigene-chips
  - sensoren
  - wokwi
  - ai
  - pro
description: "Eigene Chips leben jetzt im normalen Editor als chip.c und chip.json, selbst gebaute Sensoren erhalten Regler, die während der Simulation funktionieren, für Wokwi geschriebene Chips kompilieren unverändert — und Pro-Nutzer können Chips in einer persönlichen Bibliothek speichern und überall wiederverwenden."
---

Eigene Chips waren eine von Velxios stillen Superkräften: Wenn das benötigte Bauteil nicht im Katalog ist, schreibt man ein paar Zeilen C, wir kompilieren sie zu WebAssembly, und das Ergebnis verhält sich wie echtes Silizium — Pins, I2C, SPI, UART, Timer, sogar ein Framebuffer. Heute hören sie auf, still zu sein. Dieses Release überarbeitet das gesamte Erlebnis von Anfang bis Ende.

## Ein Editor für alles

Der alte Ablauf verteilte einen Chip auf zwei Oberflächen: einen modalen Dialog für den C-Quellcode und das Manifest sowie den normalen Editor für das Programm, das ein Retro-CPU-Chip ausführt. Das ist vorbei. Jeder eigene Chip besitzt jetzt einen Abschnitt im Datei-Explorer mit **`chip.c`** und **`chip.json`** als gewöhnlichen Dateien — bearbeitet im selben Monaco-Editor wie dein Sketch, mit JSON-Schema-Validierung des Manifests während der Eingabe. Drücke **Ausführen** und der Chip wird neu kompiliert, sobald sich sein Quellcode geändert hat; ein pro-Chip-Kompilierknopf gibt dir die schnelle Schleife, wenn du nur am C-Code arbeitest.

Wenn du eigene Chips auf Wokwi verwendet hast, ist das genau der Ablauf, den du kennst.

## Sensoren, die du während der Simulation steuern kannst

Ein eigener Chip kann jetzt **Live-Regler** in seinem Manifest deklarieren:

```json
"controls": [
  { "id": "ppm", "label": "CO2 (ppm)", "type": "range",
    "min": 400, "max": 5000, "step": 10, "unit": "ppm" }
]
```

Jeder Regler steuert das Attribut mit derselben ID. Klicke den Chip während die Simulation läuft, ziehe den Regler, und `vx_attr_read` gibt sofort den neuen Wert zurück — kein Neukompilieren, kein Neustart. Die Galerie enthält zwei so aufgebaute Vorlagen: einen **CO2-Sensor**, dessen analoger Ausgang einem ppm-Regler folgt, und einen **I2C-Umweltsensor** mit Temperatur- und Feuchtigkeitsreglern hinter einer Registerkarte. Chip-DAC-Ausgänge erreichen jetzt auch Board-ADCs, sodass `analogRead(A0)` deinem Regler in Echtzeit folgt.

Jeder bestehende Chip, dessen Attribute `min` und `max` deklarieren, erhält automatisch Regler — keine Manifest-Änderung nötig.

## Wokwi-Chips kompilieren unverändert

Velxios Chip-API ist ein Clean-Room-Design, aber ab heute ist sie **quellkompatibel mit der dokumentierten Wokwi-Chips-C-API**. `#include "wokwi-api.h"` wird zu einem Kompatibilitäts-Header aufgelöst, der jedes dokumentierte Symbol zur Kompilierzeit auf die native API abbildet — `chip_init`, Config-Struct `pin_watch` und `timer_init`, Mikrosekunden-Timer, alles. Wokwi-Projekt-ZIPs werden mit ihren eigenen Chips und intakten Verbindungen importiert, und Exporte schreiben dasselbe Layout zurück.

## Meine Chips: einmal bauen, überall wiederverwenden

Pro-Nutzer erhalten eine persönliche Chip-Bibliothek. Speichere einen Chip aus seinem Datei-Explorer-Abschnitt, und er erscheint in **deiner** Komponentenauswahl — in jedem Projekt, markiert mit einem CUSTOM-Abzeichen. Durch Ziehen werden Quelle, Manifest und kompilierte Binärdatei in das Projekt kopiert, sodass Projekte eigenständig und teilbar bleiben.

## Auch der KI-Agent hat hier ein ernsthaftes Upgrade bekommen

Bitte den In-App-Agenten um „einen CO2-Sensor mit einem Regler, den ich während der Simulation bewegen kann", und er baut einen — dieses gesamte Release begann damit, dass wir zusahen, wie er genau daran scheiterte. Das Chip-Wissen des Agenten war auf eine Weise falsch, die pinlose, träge Chips produzierte; das ist behoben, der Server validiert jetzt Chip-Pins bei jeder Verbindung, und der Agent kann Chips in Meine Chips speichern und wiederverwenden. Externe Agenten, die über die [MCP-Brücke](/blog/connect-ai-agent) verbunden sind, erhalten dieselben Fähigkeiten, einschließlich eines serverseitigen Kompilierwerkzeugs.

Das SDK — Header, Kompatibilitätsschicht und eine wachsende Sammlung von Open-Source-Chips, einschließlich unserer Clean-Room-Retro-CPU-Familie — lebt unter [github.com/velxio/velxio-chips](https://github.com/velxio/velxio-chips). Die Dokumentation enthält die vollständige Geschichte: Erste Schritte, programmierbare Sensoren, Wokwi-Migration und die vollständige API-Referenz.
