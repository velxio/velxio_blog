---
author: Velxio
pubDatetime: 2026-08-26T14:44:38Z
title: "Collega Claude Code o Codex al tuo progetto Velxio"
translationKey: connect-ai-agent
featured: true
draft: false
tags:
  - annuncio
  - ai
  - agente
  - claude-code
  - codex
  - mcp
  - pro
description: "Velxio Pro ora può collegare il tuo agente AI personale — Claude Code o OpenAI Codex — a un progetto salvato tramite MCP. Il tuo agente costruisce il circuito e scrive il firmware dal tuo terminale, e appare in tempo reale sulla tela di Velxio."
ogImage: "/blog/blog-shots/features/connect-ai-agent/modal.webp"
---

Velxio ha avuto un agente AI integrato nell'app per un po': chiedigli un circuito
e posiziona i componenti, li collega, scrive lo sketch e lo esegue. Oggi
invertiamo la prospettiva. Con **Connetti agente AI**, il tuo _proprio_ agente — il
**Claude Code** o **OpenAI Codex** che già usi nel tuo terminale — può
accedere a un progetto Velxio salvato e costruirlo per te, in tempo reale sulla tela.

Funziona tramite [MCP](https://modelcontextprotocol.io), il Model Context
Protocol: Velxio espone i suoi strumenti per circuiti e codice come server MCP, e tu
punti il tuo agente verso di esso con un token limitato a un singolo progetto.

![La finestra Connetti agente AI in Velxio: schede Claude Code e Codex, il comando di configurazione in una riga, e la connessione attiva con un pulsante Revoca](/blog/blog-shots/features/connect-ai-agent/modal.webp)

## Perché collegare il tuo agente?

L'agente integrato è ottimo quando sei già in Velxio. Ma molte persone
vivono nel loro terminale, nel mezzo di un progetto più ampio — un repository di firmware, una
messa in servizio hardware, un compito universitario — e vogliono che il circuito e lo sketch
prendano forma lì, nella stessa sessione del resto del loro lavoro. Ora
l'agente con cui stai già parlando può gestire la parte hardware in Velxio, con
scheda, cablaggio e simulatore gestiti per lui.

## Come funziona, in tre passaggi

1. **Salva un progetto** in Velxio (l'agente si collega a un progetto salvato).
2. Apri **File → Connetti agente AI (Claude/Codex)**, scegli il tuo CLI e clicca
   **Genera token di connessione**.
3. Esegui la riga che ti viene fornita:

   ```bash
   claude mcp add --transport http velxio https://velxio.dev/api/pro/mcp \
     --header "Authorization: Bearer vlxmcp_your_token_here"
   ```

   (Gli utenti Codex ricevono invece un frammento `~/.codex/config.toml`.)

Poi basta chiedere, dal tuo terminale:

> _"Usando gli strumenti velxio, collega un HC-SR04 alla scheda e scrivi il
> firmware che stampa la distanza tramite seriale."_

Il tuo agente riceve l'intero set di strumenti di Velxio — aggiungi e collega componenti, aggiungi schede,
posiziona parti su una breadboard, scrivi e modifica lo sketch, valida il circuito —
più le **skill** per componente che usa l'agente integrato, così conosce i nomi
esatti dei pin per un SSD1306 o un DHT22 invece di fare supposizioni. Ogni modifica arriva
sulla tua tela Velxio aperta entro pochi secondi. Quando ha finito, premi **Esegui**.

## Progettato per essere sicuro da incollare in un CLI

Un token che affidi a uno strumento di terze parti deve essere una cosa limitata, e così è:

- **Limitato a un progetto** — non può mai toccare i tuoi altri progetti o il tuo
  account.
- **Memorizzato come hash e mostrato una sola volta** — Velxio conserva solo un hash del token.
- **Revocabile all'istante** — la finestra elenca ogni connessione attiva con un
  pulsante **Revoca** e un'azione **Revoca tutto**.
- **Con scadenza** — ogni token scade dopo 90 giorni.

Se un token finisce mai dove non dovrebbe, un clic lo uccide.

## Disponibilità

Connetti agente AI fa parte di **Velxio Pro** ($19/mese). L'[assistente](https://velxio.dev/docs/ai/overview/)
integrato non richiede Pro: su Free risponde alle tue domande e propone i passi (Chiedi e Piano),
e da Maker in su monta anche il circuito e ti insegna (Auto e Tutor).

- Guida completa: [Connetti Claude Code o Codex](https://velxio.dev/docs/ai/connect-external-agent/)
- [Vedi i piani](https://velxio.dev/pricing)

Apri un progetto, punta il tuo agente verso di esso e lascia che costruisca.
