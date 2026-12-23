---
author: Velxio
pubDatetime: 2026-06-12T05:02:44Z
title: "Lettura/Scrittura EEPROM I2C su Pico: Simula Memoria Non Volatile nel Tuo Browser"
translationKey: example-pico-i2c-eeprom-rw
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - eeprom
  - arduino
  - simulazione
  - embedded
description: "Una guida passo passo per simulare la lettura/scrittura di una EEPROM I2C con Raspberry Pi Pico in Velxio, inclusi cablaggio del circuito, analisi del codice e suggerimenti per il debug."
ogImage: "/blog/blog-shots/examples/pico-i2c-eeprom-rw/circuit-2026-12.webp"
---
## Introduzione

Hai mai desiderato memorizzare dati che sopravvivano a un ciclo di accensione? Nei sistemi embedded, l'EEPROM (Electrically Erasable Programmable Read-Only Memory) è la scelta ideale per l'archiviazione non volatile. Oggi simuleremo un'operazione di lettura/scrittura su EEPROM I2C utilizzando il Raspberry Pi Pico, tutto all'interno del tuo browser con Velxio. Nessun hardware richiesto!

Scriveremo alcuni byte sull'EEPROM, li rileggeremo e verificheremo che corrispondano. Lungo il percorso, imparerai il protocollo I2C, la libreria Wire e come eseguire il debug dell'output seriale. Iniziamo!

## Analisi del Circuito

Apri l'esempio in Velxio e vedrai il circuito sulla tela. I componenti principali sono:

- **Raspberry Pi Pico** (il microcontrollore)
- **EEPROM 24C01** (il chip di memoria): contiene 128 byte e risponde sul bus I2C all'indirizzo `0x50`

![Diagramma del circuito pico-i2c-eeprom-rw sulla tela del simulatore Velxio](/blog/blog-shots/examples/pico-i2c-eeprom-rw/circuit-2026-12.webp)

### Dettagli di Cablaggio

| Da                     | A          | Colore Cavo         |
|------------------------|------------|---------------------|
| Pico GP4               | EEPROM SDA | Blu (#2196f3)       |
| Pico GP5               | EEPROM SCL | Arancione (#ff9800) |
| Pico 3V3               | EEPROM VCC | Rosso (#ff0000)     |
| Pico GND.1             | EEPROM GND | Nero (#000000)      |
| EEPROM A0, A1, A2 e WP | EEPROM GND | Nero (#000000)      |

GP4 e GP5 sono i pin che la libreria `Wire` usa di default sul Pico: SDA porta i dati e SCL il clock. L'ultima riga corrisponde a quattro cavi, uno per pin; sulla tela si sovrappongono lungo i bordi del chip.

> **Nota:** A0, A1 e A2 impostano gli ultimi tre bit dell'indirizzo I2C del chip: con tutti e tre collegati a GND, è `0x50`. WP è il pin di protezione dalla scrittura: collegato a GND, permette le scritture.

## Analisi del Codice

Analizziamo lo sketch Arduino. Il codice utilizza la libreria `Wire` per comunicare tramite I2C.

### Include e Definizioni

```cpp
// Raspberry Pi Pico — I2C EEPROM Read/Write
// Writes data to the 24C01 EEPROM at 0x50 (SDA = GP4, SCL = GP5) and reads it back

#include <Wire.h>

#define EEPROM_ADDR 0x50
```

Includiamo la libreria Wire e definiamo l'indirizzo I2C dell'EEPROM come `0x50`. È l'indirizzo di una 24C01 con A0, A1 e A2 collegati a GND.

### Funzioni di Supporto

```cpp
void eepromWrite(byte memAddr, byte data) {
  Wire.beginTransmission(EEPROM_ADDR);
  Wire.write(memAddr);
  Wire.write(data);
  Wire.endTransmission();
  delay(5);  // EEPROM write cycle
}

byte eepromRead(byte memAddr) {
  Wire.beginTransmission(EEPROM_ADDR);
  Wire.write(memAddr);
  Wire.endTransmission();
  Wire.requestFrom(EEPROM_ADDR, 1);
  return Wire.available() ? Wire.read() : 0xFF;
}
```

- **`eepromWrite`**: Invia l'indirizzo di memoria seguito dal byte di dati. Il `delay(5)` dà all'EEPROM il tempo di completare il suo ciclo di scrittura interno (fino a 5 ms).
- **`eepromRead`**: Prima invia l'indirizzo di memoria (una "scrittura fittizia"), poi richiede un byte dall'EEPROM. Restituisce il byte o `0xFF` se non è disponibile nulla.

### Setup

```cpp
void setup() {
  Serial.begin(115200);
  delay(500);
  Wire.begin();
  Serial.println("=== Pico I2C EEPROM Test ===");
  Serial.println();

  // Write 8 bytes
  Serial.println("Writing 8 bytes...");
  byte testData[] = { 0xDE, 0xAD, 0xBE, 0xEF, 0xCA, 0xFE, 0xBA, 0xBE };
  for (int i = 0; i < 8; i++) {
    eepromWrite(i, testData[i]);
    Serial.print("  [");
    Serial.print(i);
    Serial.print("] = 0x");
    if (testData[i] < 16) Serial.print('0');
    Serial.println(testData[i], HEX);
  }
  Serial.println();

  // Read back
  Serial.println("Reading back...");
  int pass = 0;
  for (int i = 0; i < 8; i++) {
    byte val = eepromRead(i);
    Serial.print("  [");
    Serial.print(i);
    Serial.print("] = 0x");
    if (val < 16) Serial.print('0');
    Serial.print(val, HEX);
    if (val == testData[i]) {
      Serial.println(" OK");
      pass++;
    } else {
      Serial.print(" FAIL (expected 0x");
      Serial.print(testData[i], HEX);
      Serial.println(")");
    }
  }

  Serial.println();
  Serial.print("Result: ");
  Serial.print(pass);
  Serial.println("/8 passed");
}
```

- Inizializza la seriale a 115200 baud e il bus I2C con `Wire.begin()`.
- Scrive 8 byte (`0xDE, 0xAD, 0xBE, 0xEF, 0xCA, 0xFE, 0xBA, 0xBE`) agli indirizzi da 0 a 7.
- Rilegge ogni indirizzo e lo confronta con i dati originali. Stampa "OK" o "FAIL".
- Infine stampa il numero di test superati.

### Loop

```cpp
void loop() {
  delay(10000);
}
```

Non c'è nulla da fare ripetutamente: il test viene eseguito una volta in `setup()`. Il loop si limita a ritardare per mantenere visibile l'output seriale.

## Concetti Chiave

- **Protocollo I2C**: Un bus seriale a due fili (SDA, SCL) per la comunicazione tra microcontrollori e periferiche. Ogni dispositivo ha un indirizzo univoco.
- **Libreria Wire**: La libreria integrata di Arduino per I2C. `beginTransmission()`, `write()`, `endTransmission()`, `requestFrom()` e `read()` sono le funzioni principali.
- **Indirizzamento EEPROM**: La 24C01 contiene 128 byte, agli indirizzi da `0x00` a `0x7F`. Scriviamo un byte di indirizzo di memoria prima dei dati.
- **Ritardo del Ciclo di Scrittura**: Le EEPROM necessitano di alcuni millisecondi per memorizzare i dati. Il `delay(5)` garantisce che la scrittura sia completata prima dell'operazione successiva.

## Errori Comuni e Suggerimenti per il Debug

1. **Indirizzo I2C Errato**: Ricontrolla l'indirizzo dell'EEPROM. Gli indirizzi comuni vanno da `0x50` a `0x57` (a seconda dei pin A0/A1/A2).
2. **Resistenze di Pull-up Mancanti**: Nell'hardware reale, SDA e SCL necessitano di resistenze di pull-up (circa 4.7 kΩ), e una 24C01 da sola non ne ha: collegane una tra SDA e 3V3 e un'altra tra SCL e 3V3. In Velxio il bus funziona anche senza disegnarle.
3. **Baud Rate del Monitor Seriale**: Assicurati che il monitor seriale sia impostato a **115200 baud**. Una mancata corrispondenza causa caratteri illeggibili.
4. **Temporizzazione del Ciclo di Scrittura**: Su un chip reale, se salti il `delay(5)`, il byte successivo arriva mentre l'EEPROM sta ancora memorizzando quello precedente, e va perso. La 24C01 simulata memorizza ogni byte all'istante, quindi in Velxio il test passa in entrambi i casi.
5. **Tutti gli Otto Byte in FAIL**: L'EEPROM non risponde, quindi `eepromRead` restituisce ogni volta `0xFF`. Controlla che SDA vada a GP4 e SCL a GP5, che il chip sia alimentato (3V3 e GND) e di aver effettuato l'accesso a Velxio.

## Estensioni Suggerite

- **Memorizza e recupera dati da sensori**: Leggi un sensore di temperatura e salva l'ultimo valore sull'EEPROM.
- **Aggiungi un pulsante**: Usa un pulsante per attivare una lettura o scrittura.
- **Riempi tutto il chip**: Modifica il codice per scrivere e verificare tutti i 128 byte.
- **Usa l'EEPROM per la configurazione**: Memorizza valori di calibrazione o impostazioni utente.

## Provalo Tu Stesso!

Pronto a sperimentare? Apri l'esempio live in Velxio:

[**Avvia Lettura/Scrittura EEPROM I2C su Pico**](https://velxio.dev/examples/pico-i2c-eeprom-rw)

Accedi a Velxio (basta un account gratuito) e clicca il pulsante **Esegui** nella barra degli strumenti dell'editor per compilare e simulare. La 24C01 è un chip personalizzato, e Velxio compila questi chip solo per chi ha effettuato l'accesso: senza account, il test termina con `Result: 0/8 passed`.

![Barra degli strumenti dell'editor Velxio con i controlli di compilazione ed esecuzione](/blog/blog-shots/static/editor-toolbar.webp)

Osserva l'output seriale nella console. Tutti gli 8 byte dovrebbero tornare così come sono stati scritti:

```text
Reading back...
  [0] = 0xDE OK
  [1] = 0xAD OK
  [2] = 0xBE OK
  [3] = 0xEF OK
  [4] = 0xCA OK
  [5] = 0xFE OK
  [6] = 0xBA OK
  [7] = 0xBE OK

Result: 8/8 passed
```

Il chip simulato torna vuoto ogni volta che modifichi lo sketch o premi **Ripristina**. Una 24C01 reale conserva i suoi byte anche senza alimentazione.

Usa la barra degli strumenti della tela per zoomare, spostarti e ispezionare il circuito.

![Barra degli strumenti della tela Velxio sopra il viewport di simulazione](/blog/blog-shots/static/canvas-toolbar.webp)

Devi aggiungere altri componenti? Apri il selettore di componenti per sfogliare le parti.

![Finestra modale del selettore di componenti Velxio che sfoglia parti per categoria](/blog/blog-shots/static/component-picker.webp)

Buona simulazione!
