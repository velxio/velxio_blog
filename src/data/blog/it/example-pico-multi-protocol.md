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
ogImage: "/blog/blog-shots/examples/pico-multi-protocol/circuit.webp"
---
## Introduzione

Benvenuti alla **Demo Multi-Protocollo Pico**! In questo tutorial, esploreremo come utilizzare il Raspberry Pi Pico (RP2040) per comunicare simultaneamente su più protocolli: **Serial**, **I2C**, **SPI** e **ADC**. Questo è un esempio avanzato che unisce diverse competenze chiave per lo sviluppo embedded. Costruiremo il circuito nel simulatore Velxio, scriveremo il codice e analizzeremo ogni parte passo dopo passo.

![Diagramma del circuito pico-multi-protocollo sul canvas del simulatore Velxio](/blog/blog-shots/examples/pico-multi-protocol/circuit.webp)

## Analisi del Circuito

Diamo un'occhiata ai componenti e ai collegamenti. Il circuito utilizza un Raspberry Pi Pico (Nano RP2040 Connect) e diverse periferiche:

- **LED Blu (led-i2c)**: Collegato al pin **D12** (GP12) tramite un resistore limitatore di corrente. L'anodo (A) si collega a D12, il catodo (C) a GND.
- **LED Giallo (led-spi)**: Collegato al pin **D7** (GP7) in modo simile.
- **Potenziometro (pot-adc)**: Il pin del segnale (SIG) si collega ad **A0** (GP26). VCC va a 3.3V, GND a GND.
- **LED Verde (led-gpio)**: Collegato al pin **D2** (GP2).

Tutti i LED condividono una massa comune. Il potenziometro è alimentato dalla linea a 3.3V. I collegamenti sono semplici, ma notate che stiamo utilizzando le periferiche I2C e SPI integrate del Pico (anche se non mostrate esplicitamente nello schema, il codice presuppone che siano disponibili sui pin predefiniti).

## Analisi del Codice

Il codice è scritto in Arduino C++ e utilizza le librerie `Wire` e `SPI`. Analizziamolo sezione per sezione.

### Setup

```cpp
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
  Serial.print("  Total devices: "); Serial.println(found);
  Serial.println();
```

Questo codice scansiona tutti gli indirizzi I2C possibili (1-126) e segnala quelli che rispondono. Nel simulatore, potresti vedere dispositivi virtuali agli indirizzi come **0x50** (EEPROM) e **0x68** (RTC).

### 2. Lettura/Scrittura EEPROM I2C

```cpp
  Serial.println("[I2C] EEPROM test at 0x50...");
  Wire.beginTransmission(0x50);
  Wire.write(0x00); // register 0
  Wire.write(0x42); // data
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

Scriviamo il valore **0x42** nel registro 0 dell'EEPROM all'indirizzo **0x50**, poi lo rileggiamo per verificare. Questo testa la lettura/scrittura I2C di base.

### 3. RTC I2C

```cpp
  Serial.println("[I2C] Reading DS1307 RTC at 0x68...");
  Wire.beginTransmission(0x68);
  Wire.write(0x00);
  Wire.endTransmission();
  Wire.requestFrom(0x68, 3);
  if (Wire.available() >= 3) {
    byte sec = ((Wire.read() & 0x7F) >> 4) * 10 + (Wire.read() & 0x0F);
    byte min2 = Wire.read();
    (void)sec; (void)min2;
    Serial.println("  RTC responded OK");
  }
  Serial.println();
```

Qui proviamo a leggere i registri dell'ora da un RTC DS1307 all'indirizzo **0x68**. Il codice legge tre byte (secondi, minuti, ore) ma controlla solo se il dispositivo ha risposto.

### 4. Loopback SPI

```cpp
  Serial.println("[SPI] Loopback test...");
  SPI.begin();
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE0));
  byte tx = 0xAB;
  byte rx = SPI.transfer(tx);
  Serial.print("  TX: 0x"); Serial.print(tx, HEX);
  Serial.print("  RX: 0x"); Serial.println(rx, HEX);
  SPI.endTransaction();
  Serial.println();
```

Questo esegue un semplice loopback SPI: invia **0xAB** e legge ciò che viene ricevuto. Nel simulatore, MISO e MOSI non sono collegati esternamente, quindi il valore ricevuto potrebbe essere 0xFF o altro. Questo testa l'hardware SPI.

### 5. ADC

```cpp
  Serial.println("[ADC] Reading analog channels...");
  analogReadResolution(12);
  int a0 = analogRead(A0);
  Serial.print("  A0 (GP26): "); Serial.println(a0);
  Serial.println();
```

Impostiamo la risoluzione dell'ADC a **12 bit** e leggiamo il valore da **A0** (GP26). Viene letta la tensione del cursore del potenziometro, ottenendo un valore tra 0 e 4095.

### 6. Lampeggio GPIO

```cpp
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

Infine, facciamo lampeggiare il LED integrato tre volte per indicare che il setup è completo.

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

- **Resistori di pull-up I2C**: Il Pico ha pull-up interni, ma potrebbero essere necessari quelli esterni per cavi più lunghi. Nel simulatore, questo è gestito automaticamente.
- **Loopback SPI**: Senza un loopback fisico, i dati ricevuti potrebbero essere spazzatura. Utilizza un ponticello tra MOSI e MISO per un vero test di loopback.
- **Rumore ADC**: I potenziometri possono essere rumorosi; aggiungere un condensatore tra il cursore e GND aiuta.
- **Disallineamento del baud rate seriale**: Assicurati che il tuo Monitor Seriale sia impostato a **115200 baud**.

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
