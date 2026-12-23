---
author: Velxio
pubDatetime: 2026-06-13T05:02:50Z
title: "Pico SPI Loopback: Testa la Comunicazione Seriale del Tuo RP2040"
translationKey: example-pico-spi-loopback
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - spi
  - loopback
  - comunicazione
  - arduino
description: "Una guida passo passo per costruire e testare un loopback SPI sul Raspberry Pi Pico usando il simulatore in-browser di Velxio. Include cablaggio del circuito, spiegazione del codice e suggerimenti per il debug."
ogImage: "/blog/blog-shots/examples/pico-spi-loopback/circuit-2026-12.webp"
---
## Introduzione

SPI (Serial Peripheral Interface) è un protocollo di comunicazione seriale sincrono ampiamente utilizzato per collegare microcontrollori a sensori, display e altre periferiche. In questo tutorial, costruiremo un semplice test di loopback SPI sul Raspberry Pi Pico utilizzando il simulatore in-browser Velxio. Il Pico invierà cinque byte tramite SPI0, e un solo filo dal suo pin MOSI al suo pin MISO glieli riporterà subito indietro. Questo è un ottimo modo per verificare che l'hardware SPI e il cablaggio funzionino correttamente prima di passare a progetti più complessi.

![Diagramma del circuito del pico-spi-loopback sul canvas del simulatore Velxio](/blog/blog-shots/examples/pico-spi-loopback/circuit-2026-12.webp)

## Spiegazione del Circuito

Diamo un'occhiata ai componenti e al cablaggio di questo circuito.

### Componenti

- **Raspberry Pi Pico** (il cervello dell'operazione)
- **Un filo di collegamento**, arancione nel simulatore, che unisce il pin MOSI (GP19) al pin MISO (GP16)

### Cablaggio

I pin SPI0 del Pico sono mappati come segue:
- **MOSI (Master Out Slave In)**: GP19, pin fisico 25 (SPI0 TX sul pinout del Pico)
- **MISO (Master In Slave Out)**: GP16, pin fisico 21 (SPI0 RX)
- **SCK (Serial Clock)**: GP18, pin fisico 24, senza nulla di collegato in questo test
- **CS (Chip Select)**: GP17, pin fisico 22, non utilizzato in questo test di loopback

C'è un solo filo da collegare: quello arancione (`#ff8800`), da GP19 a GP16. Entrambe le estremità sono sulla stessa scheda, quindi il circuito non ha bisogno di altro, nemmeno di un filo di massa.

Questa semplice configurazione chiude l'anello: tutto ciò che il Pico invia su MOSI gli torna subito indietro su MISO.

## Spiegazione del Codice

Ecco lo sketch Arduino completo per il Pico:

```cpp
// Raspberry Pi Pico — SPI Loopback Test
// Sends bytes over SPI0 and reads the loopback response
// Default SPI0 pins: MISO=GP16, MOSI=GP19, SCK=GP18, CS=GP17

#include <SPI.h>

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("=== Pico SPI Loopback Test ===");
  Serial.println("SPI0: MISO=GP16, MOSI=GP19, SCK=GP18");
  Serial.println();

  SPI.begin();
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE0));

  // Send test bytes
  byte testBytes[] = {0x55, 0xAA, 0xFF, 0x00, 0x42};
  int count = sizeof(testBytes);

  Serial.println("Sending bytes and reading loopback:");
  for (int i = 0; i < count; i++) {
    byte rxByte = SPI.transfer(testBytes[i]);
    Serial.print("  TX: 0x");
    if (testBytes[i] < 16) Serial.print('0');
    Serial.print(testBytes[i], HEX);
    Serial.print("  RX: 0x");
    if (rxByte < 16) Serial.print('0');
    Serial.print(rxByte, HEX);
    Serial.print("  ");
    Serial.println(rxByte == testBytes[i] ? "MATCH" : "DIFFER");
  }

  SPI.endTransaction();
  Serial.println();
  Serial.println("SPI test complete.");
}

void loop() {
  delay(10000);
}
```

### Come Funziona

1. **Configurazione Seriale**: Avviamo la comunicazione seriale a 115200 baud per stampare i risultati sul Monitor Seriale.
2. **Inizializzazione SPI**: `SPI.begin()` inizializza la periferica SPI0. `SPI.beginTransaction()` configura il bus con una velocità di clock di 1 MHz, ordine dei dati MSB-first e modalità SPI 0 (CPOL=0, CPHA=0).
3. **Dati di Test**: Definiamo un array di cinque byte di test: `0x55`, `0xAA`, `0xFF`, `0x00` e `0x42`. Questi coprono bit alternati, tutti uno, tutti zero e un pattern misto.
4. **Trasferimento Loopback**: Per ogni byte, chiamiamo `SPI.transfer()`. La funzione invia un byte su MOSI e, nello stesso momento, ne riceve uno su MISO. Poiché il filo unisce i due pin, il byte ricevuto dovrebbe corrispondere al byte inviato.
5. **Visualizzazione dei Risultati**: Lo sketch stampa i byte trasmessi (TX) e ricevuti (RX) in esadecimale, insieme a uno stato "MATCH" o "DIFFER".
6. **Pulizia**: `SPI.endTransaction()` rilascia il bus SPI.

Quando esegui lo sketch, il Monitor Seriale mostra questo:

```text
=== Pico SPI Loopback Test ===
SPI0: MISO=GP16, MOSI=GP19, SCK=GP18

Sending bytes and reading loopback:
  TX: 0x55  RX: 0x55  MATCH
  TX: 0xAA  RX: 0xAA  MATCH
  TX: 0xFF  RX: 0xFF  MATCH
  TX: 0x00  RX: 0x00  MATCH
  TX: 0x42  RX: 0x42  MATCH

SPI test complete.
```

## Concetti Chiave

- **Protocollo SPI**: SPI è un protocollo sincrono full-duplex con un master (il Pico) e uno o più slave. Utilizza quattro fili: MOSI, MISO, SCK e CS (chip select). In questo test di loopback sono cablati solo MOSI e MISO: il Pico emette comunque il clock su GP18, ma non c'è un secondo chip che lo usi o che vada selezionato.
- **Loopback**: Collegare MOSI a MISO permette al master di ricevere i propri dati trasmessi. Questo è un test comune per verificare che l'hardware SPI e il cablaggio siano funzionanti.
- **Modalità SPI**: La modalità (0, 1, 2 o 3) definisce la polarità e la fase del clock. La modalità 0 (CPOL=0, CPHA=0) è la più comune.
- **Baud Rate**: Il baud rate del monitor seriale (115200) deve corrispondere all'impostazione `Serial.begin()` dello sketch.

## Insidie Comuni e Suggerimenti per il Debug

- **Mappatura Pin Errata**: Lo sketch non imposta i pin SPI, quindi `SPI.begin()` usa quelli predefiniti del Pico: GP19 per MOSI e GP16 per MISO. Sulla scheda, tra i due ci sono GP18, GND e GP17: conta i pin prima di collegare il filo. In Velxio, lascia il mouse su un pin per vederne il nome.
- **Massa Mancante**: Questo circuito non ha bisogno di un filo di massa, perché i due pin sono sulla stessa scheda. Appena aggiungi un altro dispositivo, collega il suo GND al GND del Pico: senza una massa comune, uno non può leggere l'altro in modo affidabile.
- **Monitor Seriale che non Mostra Output**: Il Monitor Seriale si apre da solo quando esegui lo sketch, e l'icona dello schermo sopra il canvas (**Attiva/Disattiva monitor seriale**) lo mostra o lo nasconde. Lo sketch stampa a 115200 baud: lascia la velocità del monitor su **Auto** o scegli 115200.
- **Output che si Ferma Dopo il Test**: Il test viene eseguito una sola volta. I byte vengono inviati in `setup()`, e `loop()` si limita ad aspettare. Ferma la simulazione e avviala di nuovo per ripetere il test.
- **Loopback che non Funziona**: Se una riga riporta DIFFER, il filo non unisce GP19 e GP16. Senza nulla di collegato a MISO, Velxio legge 0xFF per ogni byte, quindi solo la riga di 0xFF riporta MATCH, e per pura coincidenza. Un Pico reale, in questa situazione, legge di solito 0x00, perché i suoi pin partono con la resistenza di pull-down interna attivata, e allora la riga che corrisponde per coincidenza è quella di 0x00.

## Estensioni Suggerite

- **Interrompi il Loopback**: Ferma la simulazione, clicca sul filo, eliminalo ed esegui di nuovo lo sketch. Ora quattro righe su cinque riportano DIFFER: ecco come appare una linea MISO interrotta.
- **Usa una Modalità SPI Diversa**: Cambia `SPI_MODE0` in `SPI_MODE1`, `SPI_MODE2` o `SPI_MODE3`. Tutte e cinque le righe riportano ancora MATCH, perché il Pico invia e legge con lo stesso clock. La modalità conta quando sul bus c'è un altro chip, perché entrambi devono usare la stessa.
- **Aumenta la Velocità del Clock**: Cambia `1000000` in `8000000` (8 MHz) o `16000000` (16 MHz). Con un filo così corto, i byte dovrebbero corrispondere ancora.
- **Invia i Tuoi Byte**: Aggiungi valori a `testBytes`. Il ciclo `for` invia anche quelli, perché `count` viene calcolato con `sizeof(testBytes)`.
- **Interfacciati con un Dispositivo SPI Reale**: Sostituisci il loopback con un sensore SPI (ad esempio, un sensore di temperatura) e leggine i dati.

## Provalo Tu Stesso

Pronto a costruire questo progetto? Apri l'esempio live in Velxio e inizia a sperimentare:

[**Apri Pico SPI Loopback in Velxio**](https://velxio.dev/examples/pico-spi-loopback)

Usa la barra degli strumenti dell'editor Velxio per compilare ed eseguire il codice, e apri il Monitor Seriale per vedere i risultati. La barra degli strumenti del canvas ti permette di zoomare e spostare il circuito. Se hai bisogno di aggiungere componenti, usa il selettore di componenti.

![Barra degli strumenti dell'editor Velxio con i controlli di compilazione ed esecuzione](/blog/blog-shots/static/editor-toolbar.webp)

![Barra degli strumenti del canvas Velxio sopra il viewport di simulazione](/blog/blog-shots/static/canvas-toolbar.webp)

![Modale del selettore di componenti Velxio che sfoglia le parti per categoria](/blog/blog-shots/static/component-picker.webp)

Buona costruzione!
