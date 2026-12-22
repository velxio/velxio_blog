---
author: Velxio
pubDatetime: 2026-08-26T14:44:38Z
title: "Claude Code oder Codex mit deinem Velxio-Projekt verbinden"
translationKey: connect-ai-agent
featured: true
draft: false
tags:
  - Ankündigung
  - KI
  - Agent
  - claude-code
  - codex
  - mcp
  - pro
description: "Mit Velxio Pro kannst du jetzt deinen eigenen KI-Agenten — Claude Code oder OpenAI Codex — über MCP mit einem gespeicherten Projekt verbinden. Dein Agent baut die Schaltung und schreibt die Firmware direkt aus deinem Terminal, und das Ergebnis erscheint live auf der Velxio-Leinwand."
ogImage: "/blog/blog-shots/features/connect-ai-agent/modal.webp"
---

Velxio hat schon seit einiger Zeit einen KI-Agenten in der App: Frag ihn nach
einer Schaltung und er platziert die Bauteile, verdrahtet sie, schreibt den
Sketch und führt ihn aus. Heute drehen wir das Ganze um. Mit **Connect AI
agent** kann dein _eigener_ Agent — der **Claude Code** oder **OpenAI Codex**,
den du bereits in deinem Terminal nutzt — auf ein gespeichertes Velxio-Projekt
zugreifen und es für dich bauen, live auf der Leinwand.

Das funktioniert über [MCP](https://modelcontextprotocol.io), das Model
Context Protocol: Velxio stellt seine Schaltungs- und Code-Tools als MCP-Server
bereit, und du weist deinen Agenten mit einem Token an, das auf ein einzelnes
Projekt beschränkt ist.

![Das Connect-AI-Agent-Modal in Velxio: Claude-Code- und Codex-Tabs, der Einzeiler-Setup-Befehl und die aktive Verbindung mit einem Widerrufen-Button](/blog/blog-shots/features/connect-ai-agent/modal.webp)

## Warum den eigenen Agenten verbinden?

Der In-App-Agent ist großartig, wenn du bereits in Velxio arbeitest. Aber viele
Leute leben in ihrem Terminal, mitten in einem größeren Projekt — einem
Firmware-Repository, einem Hardware-Aufbau, einer Kursaufgabe — und möchten,
dass die Schaltung und der Sketch dort entstehen, in derselben Sitzung wie der
Rest ihrer Arbeit. Jetzt kann der Agent, mit dem du bereits sprichst, die
Hardware-Hälfte in Velxio erledigen, wobei Board, Verdrahtung und Simulator für
ihn übernommen werden.

## So funktioniert es, in drei Schritten

1. **Speichere ein Projekt** in Velxio (der Agent verbindet sich mit einem
   gespeicherten Projekt).
2. Öffne **Datei → Connect AI agent (Claude/Codex)**, wähle deine CLI und
   klicke auf **Verbindungstoken generieren**.
3. Führe die eine Zeile aus, die du erhältst:

   ```bash
   claude mcp add --transport http velxio https://velxio.dev/api/pro/mcp \
     --header "Authorization: Bearer vlxmcp_your_token_here"
   ```

   (Codex-Benutzer erhalten stattdessen einen `~/.codex/config.toml`-Ausschnitt.)

Dann frag einfach von deinem Terminal aus:

> _"Using the velxio tools, wire an HC-SR04 to the board and write the
> firmware that prints the distance over serial."_

Dein Agent erhält Velxios vollständiges Werkzeugset — Komponenten hinzufügen
und verdrahten, Boards hinzufügen, Teile auf einem Breadboard platzieren, den
Sketch schreiben und bearbeiten, die Schaltung validieren — plus die
komponentenspezifischen **Skills**, die der In-App-Agent verwendet, sodass er
die genauen Pin-Namen für ein SSD1306 oder einen DHT22 kennt, statt zu raten.
Jede Änderung landet innerhalb weniger Sekunden auf deiner geöffneten
Velxio-Leinwand. Wenn er fertig ist, drücke **Ausführen**.

## Sicher zum Einfügen in eine CLI

Ein Token, das du einem Drittanbieter-Tool gibst, muss eng begrenzt sein, und
das ist es auch:

- **Auf ein Projekt beschränkt** — es kann niemals auf deine anderen Projekte
  oder dein Konto zugreifen.
- **Gehasht gespeichert und nur einmal angezeigt** — Velxio speichert nur
  einen Hash davon.
- **Sofort widerrufbar** — das Modal listet jede aktive Verbindung mit einem
  **Widerrufen**-Button und einer **Alle widerrufen**-Aktion auf.
- **Zeitlich begrenzt** — jedes Token läuft nach 90 Tagen ab.

Falls ein Token jemals an einen Ort gelangt, an dem es nicht sein sollte, ein
Klick beendet es.

## Verfügbarkeit

Connect AI agent ist Teil von **Velxio Pro** ($19/Monat). Der
[Assistent](https://velxio.dev/docs/ai/overview/) in der App braucht kein Pro: In Free
beantwortet er deine Fragen und schlägt die Schritte vor (Fragen und Plan), ab Maker baut
er auch die Schaltung und leitet dich an (Auto und Tutor).

- Vollständige Anleitung: [Claude Code oder Codex verbinden](https://velxio.dev/docs/ai/connect-external-agent/)
- [Pläne ansehen](https://velxio.dev/pricing)

Öffne ein Projekt, weise deinen Agenten darauf hin und lass ihn bauen.
