---
author: Velxio
pubDatetime: 2026-06-16T03:00:00Z
modDatetime: 2026-12-18T06:00:00Z
title: "Wokwi vs Tinkercad vs Proteus vs Fritzing vs Velxio: quale usare"
translationKey: velxio-vs-wokwi
featured: true
draft: false
tags:
  - confronto
  - wokwi
  - tinkercad
  - proteus
  - fritzing
  - simulatore
  - open-source
description: "Cosa fa bene ogni simulatore, quanto costa e cosa gli manca, verificato sui loro siti a dicembre 2026. Scritto da chi fa Velxio."
---

- **Il tuo primissimo circuito, o una classe di principianti:** Tinkercad.
- **Codice embedded in Rust o Zephyr, o un simulatore dentro VS Code:** Wokwi.
- **Un PCB con simulazione, o chip PIC e 8051:** Proteus.
- **Un disegno su breadboard, o un programma PCB open source:** Fritzing.
- **Codice insieme a un circuito analogico, un micro:bit, un Raspberry Pi o un
  robot, o un simulatore sul tuo server:** Velxio.

Facciamo Velxio, quindi leggi sapendo questo. Quello che diciamo sugli altri
strumenti viene dai loro siti, letti a dicembre 2026 e linkati alla fine, e ogni
sezione dice quando l'altro è la scelta migliore.

## A colpo d'occhio

| | Wokwi | Tinkercad Circuits | Proteus | Fritzing | Velxio |
|---|---|---|---|---|---|
| **Fatto per** | Codice embedded | Primi circuiti | Progettazione e simulazione PCB | Disegni e PCB | Codice, circuiti e robot insieme |
| **Gira su** | Browser, VS Code | Browser | Windows | Windows, macOS, Linux | Browser, o sul tuo server con Docker |
| **Schede** | Arduino, ESP32, STM32, Pico | Arduino, micro:bit | PIC, 8051, AVR, ARM, Arduino | Nessuna nel suo simulatore | Arduino, ESP32, Pico, micro:bit, STM32, Raspberry Pi |
| **Linguaggi** | Arduino, ESP-IDF, MicroPython, CircuitPython, Rust, Zephyr | Blocchi, Arduino | C, assembly, Arduino, MicroPython | Non esegue codice | Arduino, ESP-IDF, MicroPython, Python |
| **Circuiti analogici** | Di base | Sì, come approssimazione | SPICE | Solo circuiti, senza codice | SPICE, con il codice in esecuzione |
| **PCB** | Non nella sua documentazione | Esporta un file .BRD | Sì | Sì, con file Gerber | No |
| **Open source** | I suoi motori e componenti | No | No | Sì (GPLv3) | Editor e simulatori principali (AGPLv3) |

## Wokwi vs Tinkercad

Girano entrambi nel browser ed entrambi sono gratuiti per iniziare. La
differenza è a chi sono rivolti.

**Tinkercad Circuits** è per un primo circuito. Simula due schede, l'Arduino e
il micro:bit, le puoi programmare con blocchi o con testo, e un insegnante può
gestire una classe con studenti che non hanno un'email.

**Wokwi** è per chi scrive firmware. Ha la famiglia ESP32 con WiFi, diversi chip
STM32 e il Raspberry Pi Pico, e fa girare progetti in Arduino, ESP-IDF,
MicroPython, CircuitPython, Rust e Zephyr. Funziona anche dentro VS Code.

**Tinkercad ha l'ESP32?** No. Il suo centro assistenza nomina il micro:bit e
l'Arduino. Per un ESP32 ti servono Wokwi o Velxio, ed è gratis in entrambi.

**Scegli Tinkercad** per imparare o per insegnare ai principianti. **Scegli
Wokwi** quando vuoi un ESP32 o un Pico, o un linguaggio che non sia Arduino
C++.

## Fritzing vs Tinkercad

Si somigliano perché entrambi disegnano una breadboard. Quello che ci fanno è
diverso.

**Tinkercad esegue il progetto:** simula i componenti e il tuo sketch, così vedi
il LED lampeggiare.

**Fritzing lo documenta:** lo stesso progetto ha una vista breadboard, uno
schema e un PCB, ed esporta i file Gerber che servono a una fabbrica. Ha anche
un simulatore, presentato nel 2022 per circuiti in corrente continua, senza
microcontrollori nella sua lista di componenti. Le versioni recenti aggiungono
la simulazione nel tempo.

**Scegli Tinkercad** per vedere uno sketch in esecuzione. **Scegli Fritzing** per
il disegno in un tutorial, o per far produrre la scheda.

## Velxio vs Wokwi

Velxio deve molto a Wokwi. Il suo team ha scritto motori e disegni dei componenti e li ha pubblicati come open source, e molti progetti li usano, Velxio compreso:
[avr8js](https://github.com/wokwi/avr8js),
[rp2040js](https://github.com/wokwi/rp2040js) e
[wokwi-elements](https://github.com/wokwi/wokwi-elements). Li ringraziamo.

**Cosa ottieni con Velxio:**

- **Circuiti analogici che si comportano bene.** Il circuito viene risolto con SPICE mentre il tuo programma gira, quindi un transistor, un op-amp o un filtro danno la tensione giusta. Wokwi si definisce "un simulatore digitale con supporto analogico di base".
- **Il micro:bit e il Raspberry Pi.** Il micro:bit V2, e il Raspberry Pi dallo Zero al 5 con Python o un terminale Linux. Nessuno dei due è nella lista dell'hardware di Wokwi.
- **Robot in 3D.** I motori del tuo circuito muovono un robot in un mondo 3D, e i suoi sensori leggono quel mondo.
- **Il tuo server.** L'editor e le schede Arduino, Pico, ESP32, ESP32-S3 ed ESP32-C3 girano con Docker nella tua rete.
- **Un agente AI** che costruisce, collega e testa il progetto, dal piano Maker
  ($7 al mese).

**Cosa ottieni con Wokwi e non con Velxio:**

- Rust, Zephyr, NuttX e CircuitPython.
- Un'estensione per VS Code, con una modalità offline nel piano Pro.
- L'ESP32-S2, H2 e C61.
- STM32 senza pagare. In Velxio le schede STM32, Raspberry Pi e UNIHIKER M10 sono nei piani a pagamento, e un account gratuito ha tre sessioni da 15 minuti con ogni famiglia.
- Minuti gratuiti di integrazione continua, 50 ogni 30 giorni. Anche Velxio ha uno strumento da riga di comando e una GitHub Action, nei piani a pagamento.

La tabella completa, con la fonte di ogni riga, è in
[Velxio e Wokwi, punto per punto](https://velxio.dev/it/wokwi-alternative/).

### Esiste un'alternativa offline a Wokwi?

Wokwi stesso funziona offline nella sua estensione per VS Code, con il piano Pro. Con Velxio fai girare l'edizione open source sul tuo computer o server con
[Docker](https://github.com/davidmonterocrespo24/velxio), e l'editor, il compilatore e il simulatore restano nella tua rete. Il sito, velxio.dev, ha bisogno di una connessione.

## Velxio vs Tinkercad

Velxio è il passo successivo a Tinkercad. Ha più di 80 schede, con ESP32, Raspberry Pi Pico e STM32 tra queste, installa qualsiasi libreria dell'indice Arduino, e fa girare MicroPython ed ESP-IDF oltre ad Arduino C++.

Non ha blocchi e non ha classi senza email, e non è gratuito al 100%.

**Scegli Tinkercad** per il primo circuito. **Scegli Velxio** il giorno in cui il tuo progetto ha bisogno di più di un Arduino Uno. Dettagli in
[Velxio e Tinkercad, punto per punto](https://velxio.dev/it/tinkercad-alternative/).

## Velxio vs Proteus

Proteus è un programma professionale che porta un prodotto dallo schema ai file di produzione: layout PCB, autorouter e un simulatore SPICE che fa girare il microcontrollore insieme al circuito. Simula chip PIC, dsPIC, 8051, AVR e ARM, e ha analizzatori di protocollo e i breakpoint. Velxio non ha PCB, PIC, 8051, decodifica dei protocolli né breakpoint.

Dall'altra parte, Proteus gira su Windows 10 o successivo con un processore
Intel o AMD, e la licenza si compra. Velxio si apre nel browser di qualsiasi
computer, simula l'ESP32 con WiFi e il Raspberry Pi con Linux, e un progetto
pubblico ha un link che si apre in qualsiasi browser.

**Scegli Proteus** per un PCB o per PIC e 8051. **Scegli Velxio** per simulare oggi, su un Mac, Linux o un Chromebook, senza licenza. Dettagli in
[Velxio e Proteus, punto per punto](https://velxio.dev/it/proteus-alternative/).

## Velxio vs Fritzing

Fritzing disegna un progetto e Velxio lo esegue. Molti progetti hanno bisogno di entrambi: prima fallo funzionare nel simulatore, poi disegnalo in Fritzing per il tuo tutorial o la tua scheda. Dettagli in
[Velxio e Fritzing, punto per punto](https://velxio.dev/it/fritzing-alternative/).

## Sono gratuiti?

- **Tinkercad** è gratuito.
- **Wokwi** ha un piano gratuito con progetti pubblici e simulazioni illimitate. I
  piani a pagamento partono da 5,60 EUR al mese, con fatturazione annuale.
- **Velxio** ha un piano gratuito con progetti pubblici e 150 compilazioni al
  giorno. I piani a pagamento partono da $4 al mese, o $36 all'anno.
- **Proteus** è venduto con licenza perpetua, "da £150" per un pacchetto su
  misura. I pacchetti completi costano migliaia di sterline. La prova gratuita
  dura 14 giorni per la simulazione dei microcontrollori, senza salvare il
  lavoro.
- **Fritzing** è open source, con licenza GPLv3.

## Quanto sono accurati?

- **Wokwi** emula il chip ed esegue il tuo firmware compilato. Per il circuito
  intorno, la sua documentazione dice che ha un "supporto analogico di base".
- **Tinkercad** descrive la sua simulazione come "un'approssimazione utile
  dell'elettronica reale, non una perfetta".
- **Proteus** combina una simulazione SPICE con il modello del microcontrollore.
- **Fritzing** simula il circuito, non il tuo codice.
- **Velxio** esegue il tuo programma compilato su un chip emulato e risolve il
  circuito con SPICE nello stesso momento. I componenti hanno i loro valori
  nominali, senza tolleranze e senza riscaldamento, non c'è il Bluetooth, e un
  programma che non si ferma mai può girare più lento che sul chip reale.

Nessuno di loro sostituisce l'ultimo test sulla scheda vera.

## Cosa è open source in Velxio

L'editor e la simulazione delle schede Arduino, Raspberry Pi Pico, ESP32,
ESP32-S3 ed ESP32-C3 sono open source con licenza AGPLv3: puoi leggere il codice, modificarlo e
ospitarlo. C'è una licenza commerciale per le aziende che non possono usare
l'AGPL. Gli altri chip ESP32, le schede partner, il mondo 3D, l'agente AI e
l'emulazione di STM32 e Raspberry Pi sono solo su velxio.dev.

## Provalo

[Apri un esempio](https://velxio.dev/it/examples/) e premi Esegui. Non ti serve un
account.

---

*Pubblicato per la prima volta a giugno 2026 e riscritto il 17 dicembre 2026 con
i fatti verificati di nuovo. Fonti:
[hardware Wokwi](https://docs.wokwi.com/getting-started/supported-hardware),
[linguaggi](https://docs.wokwi.com/guides/esp32),
[supporto analogico](https://docs.wokwi.com/chips-api/analog),
[modalità offline](https://docs.wokwi.com/vscode/offline-mode),
[CI](https://docs.wokwi.com/wokwi-ci/getting-started) e
[prezzi](https://wokwi.com/pricing);
[schede Tinkercad](https://www.tinkercad.com/help-center/circuits-microcontrollers),
[accuratezza](https://www.tinkercad.com/help-center/circuits-debugging-and-testing),
[esportazione](https://www.tinkercad.com/help-center/exporting-circuits) e
[classi](https://www.tinkercad.com/teachers);
[sistema Proteus](https://www.labcenter.com/pcb/),
[simulazione](https://www.labcenter.com/simulation/),
[microcontrollori](https://www.labcenter.com/microcontrollers/),
[compilatori](https://www.labcenter.com/compilers/),
[prova](https://www.labcenter.com/free-trial/) e
[prezzi](https://www.labcenter.com/pricing/);
[codice Fritzing](https://github.com/fritzing/fritzing-app) e
[simulatore](https://blog.fritzing.org/2022/06/27/Simulating-Circuits-with-Fritzing.html).
Wokwi, Tinkercad, Proteus e Fritzing sono marchi dei rispettivi proprietari, e
Velxio non è affiliato con nessuno di loro. Se qualcosa qui è sbagliato o è
cambiato, dillo su [Discord](https://discord.gg/3mARjJrh4E) e lo correggeremo.*
