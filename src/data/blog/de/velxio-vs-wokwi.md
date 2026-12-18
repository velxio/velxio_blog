---
author: Velxio
pubDatetime: 2026-06-16T03:00:00Z
modDatetime: 2026-12-18T06:00:00Z
title: "Wokwi vs Tinkercad vs Proteus vs Fritzing vs Velxio: welcher Simulator passt zu dir"
translationKey: velxio-vs-wokwi
featured: true
draft: false
tags:
  - vergleich
  - wokwi
  - tinkercad
  - proteus
  - fritzing
  - simulator
  - open-source
description: "Was jeder Simulator gut kann, was er kostet und was ihm fehlt, geprüft auf den eigenen Websites im Dezember 2026. Geschrieben von den Leuten, die Velxio machen."
---

- **Deine allererste Schaltung oder eine Klasse mit Anfängern:** Tinkercad.
- **Embedded-Code in Rust oder Zephyr, oder ein Simulator in VS Code:** Wokwi.
- **Eine Platine mit Simulation, oder PIC- und 8051-Chips:** Proteus.
- **Eine Steckbrett-Zeichnung, oder ein Open-Source-Programm für Platinen:** Fritzing.
- **Code zusammen mit einer analogen Schaltung, einem micro:bit, einem Raspberry Pi oder einem Roboter, oder ein Simulator auf deinem eigenen Server:** Velxio.

Wir machen Velxio, also lies das mit diesem Wissen. Was wir über die anderen Werkzeuge sagen, stammt von ihren eigenen Websites, gelesen im Dezember 2026 und am Ende verlinkt, und jeder Abschnitt sagt, wann das andere Werkzeug die bessere Wahl ist.

## Auf einen Blick

| | Wokwi | Tinkercad Circuits | Proteus | Fritzing | Velxio |
|---|---|---|---|---|---|
| **Gemacht für** | Embedded-Code | Erste Schaltungen | Platinendesign und Simulation | Zeichnungen und Platinen | Code, Schaltungen und Roboter zusammen |
| **Läuft auf** | Browser, VS Code | Browser | Windows | Windows, macOS, Linux | Browser, oder deinem Server mit Docker |
| **Boards** | Arduino, ESP32, STM32, Pico | Arduino, micro:bit | PIC, 8051, AVR, ARM, Arduino | Keine in seinem Simulator | Arduino, ESP32, Pico, micro:bit, STM32, Raspberry Pi |
| **Sprachen** | Arduino, ESP-IDF, MicroPython, CircuitPython, Rust, Zephyr | Blöcke, Arduino | C, Assembler, Arduino, MicroPython | Führt keinen Code aus | Arduino, ESP-IDF, MicroPython, Python |
| **Analoge Schaltungen** | Grundlegend | Ja, als Näherung | SPICE | Nur Schaltungen, ohne Code | SPICE, mit laufendem Code |
| **Platine** | Nicht in seiner Dokumentation | Exportiert eine .BRD-Datei | Ja | Ja, mit Gerber-Dateien | Nein |
| **Open Source** | Seine Engines und Bauteile | Nein | Nein | Ja (GPLv3) | Editor und die wichtigsten Simulatoren (AGPLv3) |

## Wokwi vs Tinkercad

Beide laufen im Browser und bei beiden ist der Einstieg kostenlos. Der Unterschied ist, für wen sie gedacht sind.

**Tinkercad Circuits** ist für eine erste Schaltung. Es simuliert zwei Boards, den Arduino und den micro:bit; du kannst sie mit Blöcken oder mit Text programmieren, und eine Lehrkraft kann eine Klasse mit Schülern ohne E-Mail-Adresse unterrichten.

**Wokwi** ist für Leute, die Firmware schreiben. Es hat die ESP32-Familie mit WiFi, mehrere STM32-Chips und den Raspberry Pi Pico, und es führt Projekte in Arduino, ESP-IDF, MicroPython, CircuitPython, Rust und Zephyr aus. Es funktioniert auch in VS Code.

**Hat Tinkercad den ESP32?** Nein. Sein Help-Center nennt den micro:bit und den Arduino. Für einen ESP32 brauchst du Wokwi oder Velxio, und in beiden ist er kostenlos.

**Wähle Tinkercad**, um selbst zu lernen oder Anfänger zu unterrichten. **Wähle Wokwi**, wenn du einen ESP32 oder einen Pico willst, oder eine Sprache, die nicht Arduino C++ ist.

## Fritzing vs Tinkercad

Sie sehen ähnlich aus, weil beide ein Steckbrett zeichnen. Was sie damit machen, ist unterschiedlich.

**Tinkercad führt das Projekt aus:** Es simuliert die Bauteile und deinen Sketch, so siehst du die LED blinken.

**Fritzing dokumentiert es:** Dasselbe Projekt hat eine Steckbrett-Ansicht, einen Schaltplan und eine Platine, und es exportiert die Gerber-Dateien, die eine Fabrik braucht. Es hat auch einen Simulator, 2022 vorgestellt für Gleichstromschaltungen, ohne Mikrocontroller in seiner Bauteilliste. Die neueren Versionen fügen Simulation über die Zeit hinzu.

**Wähle Tinkercad**, um einen Sketch laufen zu sehen. **Wähle Fritzing** für die Zeichnung in einem Tutorial, oder um die Platine fertigen zu lassen.

## Velxio vs Wokwi

Velxio hat Wokwi viel zu verdanken. Das Wokwi-Team hat Engines und Bauteilzeichnungen geschrieben und als Open Source veröffentlicht, und viele Projekte nutzen sie, Velxio eingeschlossen:
[avr8js](https://github.com/wokwi/avr8js),
[rp2040js](https://github.com/wokwi/rp2040js) und
[wokwi-elements](https://github.com/wokwi/wokwi-elements). Wir sind ihnen dankbar.

**Was du mit Velxio bekommst:**

- **Analoge Schaltungen, die sich richtig verhalten.** Die Schaltung wird mit SPICE gelöst, während dein Programm läuft. Ein Transistor, ein Op-Amp oder ein Filter liefert also die Spannung, die er liefern soll. Wokwi nennt sich selbst "ein digitaler Simulator mit grundlegender Analog-Unterstützung".
- **Den micro:bit und den Raspberry Pi.** Den micro:bit V2 und den Raspberry Pi Zero bis 5 mit Python oder einem Linux-Terminal. Beide stehen nicht in der Hardware-Liste von Wokwi.
- **Roboter in 3D.** Die Motoren deiner Schaltung treiben einen Roboter in einer 3D-Welt an, und seine Sensoren lesen diese Welt.
- **Deinen eigenen Server.** Der Editor und die Boards Arduino, Pico, ESP32, ESP32-S3 und ESP32-C3 laufen mit Docker in deinem Netzwerk.
- **Einen KI-Agenten**, der das Projekt baut, verdrahtet und testet, ab dem Maker-Plan ($7 im Monat).

**Was du mit Wokwi bekommst und nicht mit Velxio:**

- Rust, Zephyr, NuttX und CircuitPython.
- Eine VS-Code-Erweiterung, mit einem Offline-Modus im Pro-Plan.
- Den ESP32-S2, H2 und C61.
- STM32 ohne zu bezahlen. In Velxio gehören die STM32-, Raspberry-Pi- und UNIHIKER-M10-Boards zu den kostenpflichtigen Plänen, und ein kostenloses Konto bekommt drei 15-Minuten-Sitzungen pro Familie.
- Kostenlose Minuten für Continuous Integration, 50 alle 30 Tage. Velxio hat auch ein Kommandozeilen-Tool und eine GitHub Action, in den kostenpflichtigen Plänen.

Die ganze Tabelle, mit der Quelle jeder Zeile, steht in
[Velxio und Wokwi, Punkt für Punkt](https://velxio.dev/de/wokwi-alternative/).

### Gibt es eine Offline-Alternative zu Wokwi?

Wokwi selbst funktioniert offline in seiner VS-Code-Erweiterung, mit dem Pro-Plan. Mit Velxio betreibst du die Open-Source-Edition auf deinem eigenen Computer oder Server mit
[Docker](https://github.com/davidmonterocrespo24/velxio), und Editor, Compiler und Simulator bleiben in deinem Netzwerk. Die Website velxio.dev braucht eine Verbindung.

## Velxio vs Tinkercad

Velxio ist der Schritt nach Tinkercad. Es hat mehr als 80 Boards, darunter den ESP32, den Raspberry Pi Pico und den STM32, es installiert jede Bibliothek aus dem Arduino-Index, und es führt MicroPython und ESP-IDF genauso aus wie Arduino C++.

Es hat keine Blöcke und keine Klassen ohne E-Mail, und es ist nicht vollständig kostenlos.

**Wähle Tinkercad** für die erste Schaltung. **Wähle Velxio** an dem Tag, an dem dein Projekt mehr braucht als einen Arduino Uno. Details in
[Velxio und Tinkercad, Punkt für Punkt](https://velxio.dev/de/tinkercad-alternative/).

## Velxio vs Proteus

Proteus ist ein professionelles Programm, das ein Produkt vom Schaltplan bis zu den Fertigungsdateien bringt: PCB-Layout, Autorouter und ein SPICE-Simulator, der den Mikrocontroller mit der Schaltung laufen lässt. Es simuliert PIC-, dsPIC-, 8051-, AVR- und ARM-Chips, und es hat Protokollanalysatoren und Haltepunkte. Velxio hat kein Platinendesign, kein PIC, kein 8051, keine Protokolldekodierung und keine Haltepunkte.

Auf der anderen Seite läuft Proteus auf Windows 10 oder neuer mit einem Intel- oder AMD-Prozessor, und du kaufst eine Lizenz. Velxio öffnet sich im Browser jedes Computers, es simuliert den ESP32 mit WiFi und den Raspberry Pi mit Linux, und ein öffentliches Projekt hat einen Link, der sich in jedem Browser öffnen lässt.

**Wähle Proteus** für eine Platine oder für PIC und 8051. **Wähle Velxio**, um heute zu simulieren, auf einem Mac, Linux oder einem Chromebook, ohne Lizenz. Details in
[Velxio und Proteus, Punkt für Punkt](https://velxio.dev/de/proteus-alternative/).

## Velxio vs Fritzing

Fritzing zeichnet ein Projekt und Velxio führt es aus. Viele Projekte brauchen beides: erst im Simulator zum Laufen bringen, dann in Fritzing zeichnen für dein Tutorial oder deine Platine. Details in
[Velxio und Fritzing, Punkt für Punkt](https://velxio.dev/de/fritzing-alternative/).

## Sind sie kostenlos?

- **Tinkercad** ist kostenlos.
- **Wokwi** hat einen Free-Plan mit öffentlichen Projekten und unbegrenzten Simulationen. Bezahlpläne starten bei 5,60 EUR im Monat, bei jährlicher Abrechnung.
- **Velxio** hat einen Free-Plan mit öffentlichen Projekten und 150 Kompilierungen pro Tag. Bezahlpläne starten bei $4 im Monat oder $36 im Jahr.
- **Proteus** wird als unbefristete Lizenz verkauft, "ab £150" für ein maßgeschneidertes Paket. Die vollständigen Pakete kosten tausende Pfund. Die kostenlose Testversion dauert 14 Tage für die Simulation von Mikrocontrollern, ohne dass du deine Arbeit speichern kannst.
- **Fritzing** ist Open Source, unter der GPLv3.

## Wie genau sind sie?

- **Wokwi** emuliert den Chip und führt deine kompilierte Firmware aus. Für die Schaltung drumherum sagt die Dokumentation, dass es "grundlegende Analog-Unterstützung" gibt.
- **Tinkercad** beschreibt seine Simulation als "eine hilfreiche Annäherung an echte Elektronik, keine perfekte".
- **Proteus** kombiniert eine SPICE-Simulation mit dem Mikrocontroller-Modell.
- **Fritzing** simuliert die Schaltung, nicht deinen Code.
- **Velxio** führt dein kompiliertes Programm auf einem emulierten Chip aus und löst die Schaltung gleichzeitig mit SPICE. Die Bauteile haben ihre Nennwerte, ohne Toleranzen und ohne Erwärmung, es gibt kein Bluetooth, und ein Programm, das nie zur Ruhe kommt, kann langsamer laufen als auf dem echten Chip.

Keiner von ihnen ersetzt den letzten Test auf dem echten Board.

## Was in Velxio Open Source ist

Der Editor und die Simulation der Boards Arduino, Raspberry Pi Pico, ESP32, ESP32-S3 und ESP32-C3 sind Open Source unter der AGPLv3: Du kannst den Code lesen, ändern und selbst hosten. Es gibt eine kommerzielle Lizenz für Firmen, die die AGPL nicht nutzen können. Die anderen ESP32-Chips, die Partner-Boards, die 3D-Welt, der KI-Agent sowie die STM32- und Raspberry-Pi-Emulation gibt es nur auf velxio.dev.

## Probier es aus

[Öffne ein Beispiel](https://velxio.dev/de/examples/) und klick auf Ausführen. Du brauchst kein Konto.

---

*Erstmals veröffentlicht im Juni 2026 und neu geschrieben am 17. Dezember 2026, mit erneut geprüften Fakten. Quellen:
[Wokwi-Hardware](https://docs.wokwi.com/getting-started/supported-hardware),
[Sprachen](https://docs.wokwi.com/guides/esp32),
[Analog-Unterstützung](https://docs.wokwi.com/chips-api/analog),
[Offline-Modus](https://docs.wokwi.com/vscode/offline-mode),
[CI](https://docs.wokwi.com/wokwi-ci/getting-started) und
[Preise](https://wokwi.com/pricing);
[Tinkercad-Boards](https://www.tinkercad.com/help-center/circuits-microcontrollers),
[Genauigkeit](https://www.tinkercad.com/help-center/circuits-debugging-and-testing),
[Export](https://www.tinkercad.com/help-center/exporting-circuits) und
[Klassen](https://www.tinkercad.com/teachers);
[Proteus-System](https://www.labcenter.com/pcb/),
[Simulation](https://www.labcenter.com/simulation/),
[Mikrocontroller](https://www.labcenter.com/microcontrollers/),
[Compiler](https://www.labcenter.com/compilers/),
[Testversion](https://www.labcenter.com/free-trial/) und
[Preise](https://www.labcenter.com/pricing/);
[Fritzing-Code](https://github.com/fritzing/fritzing-app) und
[Simulator](https://blog.fritzing.org/2022/06/27/Simulating-Circuits-with-Fritzing.html).
Wokwi, Tinkercad, Proteus und Fritzing sind Marken ihrer jeweiligen Inhaber, und Velxio ist mit keinem von ihnen verbunden. Wenn hier etwas falsch ist oder sich geändert hat, sag es uns auf [Discord](https://discord.gg/3mARjJrh4E) und wir korrigieren es.*
