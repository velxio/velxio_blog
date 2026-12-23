---
author: Velxio
pubDatetime: 2026-06-15T05:02:48Z
title: "Demo Multi-Protocollo Pico: Serial, I2C, SPI e ADC su RP2040"
translationKey: example-pico-multi-protocol
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - rp2040
  - i2c
  - spi
  - adc
  - serial
  - multi-protocollo
  - arduino
description: "Un tutorial completo che dimostra l'uso di Serial, I2C, SPI e ADC sul Raspberry Pi Pico utilizzando il simulatore Velxio. Include analisi del circuito, analisi del codice e suggerimenti per il debug."
ogImage: "/blog/blog-shots/examples/pico-multi-protocol/circuit-2026-12.webp"
---
## Introduzione

Benvenuti alla **Demo Multi-Protocollo Pico**! In questo tutorial, esploreremo come utilizzare il Raspberry Pi Pico (RP2040) per comunicare simultaneamente su più protocolli: **Serial**, **I2C**, **SPI** e **ADC**. Questo è un esempio avanzato che unisce diverse competenze chiave per lo sviluppo embedded. Costruiremo il circuito nel simulatore Velxio, scriveremo il codice e analizzeremo ogni parte passo dopo passo.

![Diagramma del circuito pico-multi-protocollo sul canvas del simulatore Velxio](/blog/blog-shots/examples/pico-multi-protocol/circuit-2026-12.webp)

## Analisi del Circuito

Diamo un'occhiata ai componenti e ai collegamenti. Il circuito utilizza un Raspberry Pi Pico, diverse periferiche e un ponticello:

- **Modulo orologio DS3231 (rtc1)**: Un orologio in tempo reale (RTC) I2C all'indirizzo **0x68**. SDA si collega a **GP4** (filo blu) e SCL a **GP5** (filo arancione). VCC va a 3V3, GND a GND.
- **EEPROM 24C01 (eeprom1)**: Una memoria I2C da 128 byte all'indirizzo **0x50**. Condivide le due linee con l'orologio: SDA su GP4, SCL su GP5. VCC va a 3V3, GND a GND. I pin di indirizzo A0, A1 e A2 vanno a GND, e questo fissa l'indirizzo a 0x50. Anche WP (protezione da scrittura) va a GND, e questo consente la scrittura.
- **Potenziometro (pot-adc)**: Il pin del segnale (SIG) si collega ad **A0** (GP26) con il filo viola. VCC va a 3V3, GND a GND.
- **LED Verde (led-gpio)**: L'anodo (A) si collega a **GP25** tramite un resistore da 220 Ω: il filo verde va da GP25 al resistore, e uno rosso dal resistore all'anodo. GP25 è il pin del LED integrato del Pico; sul canvas, il suo filo parte dal connettore USB. Il catodo (C) va a GND.
- **Ponticello di loopback**: Un filo arancione corto unisce **GP19** (MOSI) a **GP16** (MISO), così la porta SPI rilegge ciò che invia.

Tutti i componenti condividono una massa comune (fili neri). L'orologio, l'EEPROM e il potenziometro sono alimentati dal pin 3V3 (fili rossi). I collegamenti sono semplici: usano i pin predefiniti del Pico per I2C0 (GP4 e GP5) e SPI0 (GP16 e GP19), quindi il codice non deve nominarli.

## Analisi del Codice

Il codice è scritto in Arduino C++ e utilizza le librerie `Wire` e `SPI`. Analizziamolo sezione per sezione.

### Setup

```cpp
// Raspberry Pi Pico — Multi-Protocol Demo
// Tests Serial, I2C, SPI, and ADC all together

#include <Wire.h>
#include <SPI.h>

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.begin(115200);
  delay(500);

  Serial.println("==============================");
  Serial.println(" Pico Multi-Protocol Demo");
  Serial.println("==============================");
  Serial.println();
```

Inizializziamo il LED integrato e la Serial a **115200 baud**. Il ritardo dà il tempo al monitor seriale di connettersi.

### 1. Scanner I2C

```cpp
  // ── 1. I2C Scanner ──
  Wire.begin();
  Serial.println("[I2C] Scanning bus...");
  int found = 0;
  for (byte addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {
      found++;
      Serial.print("  Found device at 0x");
      if (addr < 16) Serial.print('0');
      Serial.println(addr, HEX);
    }
  }
  Serial.print("  Total devices: ");
  Serial.println(found);
  Serial.println();
```

Questo codice scansiona tutti gli indirizzi I2C possibili (1-126) e segnala quelli che rispondono. In questo circuito ne trova due: **0x50** (EEPROM) e **0x68** (RTC). L'EEPROM è un chip personalizzato di Velxio e per compilarlo bisogna accedere al proprio account: senza un account, lo scanner trova solo l'orologio a 0x68 e il test dell'EEPROM non mostra alcun risultato.

### 2. Lettura/Scrittura EEPROM I2C

```cpp
  // ── 2. I2C EEPROM R/W ──
  Serial.println("[I2C] EEPROM test at 0x50...");
  Wire.beginTransmission(0x50);
  Wire.write(0x00);  // register 0
  Wire.write(0x42);  // data
  Wire.endTransmission();
  delay(5);

  Wire.beginTransmission(0x50);
  Wire.write(0x00);
  Wire.endTransmission();
  Wire.requestFrom(0x50, 1);
  if (Wire.available()) {
    byte val = Wire.read();
    Serial.print("  Wrote 0x42, Read 0x");
    Serial.print(val, HEX);
    Serial.println(val == 0x42 ? " — OK" : " — FAIL");
  }
  Serial.println();
```

Scriviamo il valore **0x42** nel registro 0 dell'EEPROM all'indirizzo **0x50**, poi lo rileggiamo per verificare. Se i due valori coincidono, la riga termina con **OK**. Questo testa la lettura/scrittura I2C di base.

### 3. RTC I2C

```cpp
  // ── 3. I2C RTC ──
  Serial.println("[I2C] Reading RTC at 0x68...");
  Wire.beginTransmission(0x68);
  Wire.write(0x00);
  Wire.endTransmission();
  Wire.requestFrom(0x68, 3);
  if (Wire.available() >= 3) {
    byte sec = ((Wire.read() & 0x7F) >> 4) * 10 + (Wire.read() & 0x0F);
    byte min2 = Wire.read();
    (void)sec;
    (void)min2;
    Serial.println("  RTC responded OK");
  }
  Serial.println();
```

Qui leggiamo i registri dell'ora dell'orologio DS3231 all'indirizzo **0x68**. Il codice legge tre byte (secondi, minuti, ore) ma controlla solo se il dispositivo ha risposto: scarta i valori e non mostra l'ora.

### 4. Loopback SPI

```cpp
  // ── 4. SPI Loopback ──
  Serial.println("[SPI] Loopback test...");
  SPI.begin();
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE0));
  byte tx = 0xAB;
  byte rx = SPI.transfer(tx);
  Serial.print("  TX: 0x");
  Serial.print(tx, HEX);
  Serial.print("  RX: 0x");
  Serial.println(rx, HEX);
  SPI.endTransaction();
  Serial.println();
```

Questo esegue un semplice loopback SPI: invia **0xAB** e legge ciò che viene ricevuto. Il filo arancione corto unisce MOSI (GP19) a MISO (GP16), quindi il byte torna invariato e il monitor mostra `TX: 0xAB  RX: 0xAB`. Questo testa l'hardware SPI.

### 5. ADC

```cpp
  // ── 5. ADC ──
  Serial.println("[ADC] Reading analog channels...");
  analogReadResolution(12);
  int a0 = analogRead(A0);
  Serial.print("  A0 (GP26): ");
  Serial.println(a0);
  Serial.println();
```

Impostiamo la risoluzione dell'ADC a **12 bit** e leggiamo il valore da **A0** (GP26). Viene letta la tensione del cursore del potenziometro, ottenendo un valore tra 0 e 4095. La manopola parte dalla posizione più bassa, quindi la prima esecuzione mostra 0. Ruotala mentre la simulazione è in corso, poi ferma la simulazione e avviala di nuovo per vedere un altro valore: il programma lo legge una sola volta, in `setup()`.

### 6. Lampeggio GPIO

```cpp
  // ── 6. GPIO ──
  Serial.println("[GPIO] Blinking LED...");
  for (int i = 0; i < 3; i++) {
    digitalWrite(LED_BUILTIN, HIGH);
    delay(200);
    digitalWrite(LED_BUILTIN, LOW);
    delay(200);
  }
  Serial.println("  3 blinks done");
  Serial.println();

  Serial.println("=== All protocol tests complete ===");
}
```

Infine, facciamo lampeggiare il LED integrato tre volte per indicare che il setup è completo. Il LED verde è collegato allo stesso pin, GP25, quindi lampeggia insieme a quello integrato.

### Loop

```cpp
void loop() {
  // Heartbeat
  static unsigned long last = 0;
  if (millis() - last >= 3000) {
    last = millis();
    Serial.print("[Heartbeat] ");
    Serial.print(millis() / 1000);
    Serial.println("s");
  }
}
```

Il loop stampa un messaggio di heartbeat ogni **3 secondi** per mostrare che il programma è ancora in esecuzione.

## Concetti Chiave

- **Integrazione multi-protocollo**: Combinare Serial, I2C, SPI e ADC in un unico sketch insegna come gestire più periferiche senza conflitti.
- **Indirizzamento I2C**: Comprendere come scansionare e comunicare con dispositivi a indirizzi specifici.
- **Configurazione SPI**: Impostare velocità di clock, ordine dei bit e modalità.
- **Risoluzione ADC**: Utilizzare `analogReadResolution()` per ottenere una precisione maggiore.
- **Debug seriale**: Utilizzare il Monitor Seriale per visualizzare dati in tempo reale.

## Insidie Comuni e Suggerimenti per il Debug

- **Resistori di pull-up I2C**: In un circuito reale SDA e SCL hanno bisogno di resistori di pull-up, e quelli interni del Pico sono deboli. I moduli DS3231 hanno già i propri; una 24C01 da sola no. Senza un modulo di questo tipo sul bus, aggiungi un resistore da circa 4,7 kΩ tra ogni linea e i 3,3 V. In Velxio il bus funziona anche senza disegnarli.
- **Loopback SPI**: Se RX non è 0xAB, controlla il filo tra GP19 (MOSI) e GP16 (MISO). Senza quel filo il simulatore legge 0xFF, e su una scheda reale il valore non significa nulla.
- **Rumore ADC**: I potenziometri possono essere rumorosi; aggiungere un condensatore tra il cursore e GND aiuta.
- **Disallineamento del baud rate seriale**: Assicurati che il tuo Monitor Seriale sia impostato a **115200 baud**.
- **LED esterno su un Pico reale**: Su un Pico reale GP25 non si trova sulle file di pin; pilota solo il LED integrato. Su una breadboard, collega il LED verde a un pin libero come GP15 e usa quel numero al posto di `LED_BUILTIN` nel codice.

## Estensioni Suggerite

- Aggiungi un sensore I2C esterno (es. temperatura/umidità) e visualizza le sue letture.
- Utilizza SPI per controllare un display OLED.
- Implementa un semplice data logger che legge l'ADC e memorizza i valori nell'EEPROM.
- Aggiungi un pulsante per attivare diverse modalità di test.

## Provalo Tu Stesso!

Pronto a sperimentare? Apri l'esempio live in Velxio ed esegui la simulazione. Puoi modificare il codice, aggiungere componenti e vedere i risultati istantaneamente.

[Avvia la Demo Multi-Protocollo Pico su Velxio](https://velxio.dev/examples/pico-multi-protocol)

![Barra degli strumenti dell'editor Velxio con controlli di compilazione ed esecuzione](/blog/blog-shots/static/editor-toolbar.webp)

![Barra degli strumenti del canvas Velxio sopra il viewport di simulazione](/blog/blog-shots/static/canvas-toolbar.webp)

![Finestra modale del selettore componenti Velxio che sfoglia parti per categoria](/blog/blog-shots/static/component-picker.webp)

Buon hacking!
