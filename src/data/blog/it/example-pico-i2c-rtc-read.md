---
author: Velxio
pubDatetime: 2026-06-11T05:02:52Z
title: "Leggere un RTC DS1307 Virtuale con Raspberry Pi Pico I2C"
translationKey: example-pico-i2c-rtc-read
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - rtc
  - ds1307
  - ds3231
  - arduino
  - simulazione
  - velxio
description: "Tutorial passo-passo per leggere l'ora da un RTC DS3231 tramite I2C su un Raspberry Pi Pico usando il simulatore in-browser Velxio."
ogImage: "/blog/blog-shots/examples/pico-i2c-rtc-read/circuit-2026-12.webp"
---
## Introduzione

Hai mai desiderato aggiungere un orologio in tempo reale (RTC) al tuo progetto ma non avevi l'hardware a portata di mano? Con Velxio puoi simulare una lettura completa di un RTC I2C usando un Raspberry Pi Pico e un DS3231 virtuale, tutto nel tuo browser. Il DS3231 memorizza l'ora negli stessi registri del classico DS1307, quindi lo stesso sketch legge entrambi. In questo tutorial, esamineremo il circuito, il codice e i concetti chiave in modo che tu possa utilizzare con sicurezza la comunicazione I2C nei tuoi progetti.

## Analisi del Circuito

Iniziamo osservando il circuito. Apri l'esempio in Velxio e vedrai i seguenti componenti:

![Diagramma del circuito di pico-i2c-rtc-read sulla tela del simulatore Velxio](/blog/blog-shots/examples/pico-i2c-rtc-read/circuit-2026-12.webp)

Il circuito è semplice: un Raspberry Pi Pico e un modulo orologio in tempo reale DS3231, collegati da quattro fili.

- **SDA** (dati): dal pin **GP4** del Pico, con un filo blu.
- **SCL** (clock): dal pin **GP5**, con un filo arancione.
- **VCC** (alimentazione): dal pin **3V3**, con un filo rosso.
- **GND** (massa): dal pin **GND.1**, con un filo nero.

Il bus I2C è costituito dalle linee SDA (dati) e SCL (clock), e il DS3231 vi risponde all'indirizzo **0x68**. GP4 e GP5 sono i pin che la libreria `Wire` usa di default sul Pico. Usiamo un DS3231 perché funziona con i 3.3 V del Pico; un DS1307 ha bisogno di 5 V.

Per costruire questo circuito da solo, puoi usare il selettore di componenti di Velxio:

![Finestra modale del selettore componenti Velxio che sfoglia parti per categoria](/blog/blog-shots/static/component-picker.webp)

Cerca "Raspberry Pi Pico" e "DS3231", poi collegali come descritto. La barra degli strumenti della tela ti aiuta a zoomare e disporre i componenti:

![Barra degli strumenti della tela Velxio sopra il viewport di simulazione](/blog/blog-shots/static/canvas-toolbar.webp)

## Analisi del Codice

Ora immergiamoci nel codice. Lo sketch utilizza la libreria **Wire** (integrata) per comunicare con il DS3231 tramite I2C. Ecco il codice completo:

```cpp
// Raspberry Pi Pico - I2C RTC Read
// Reads time from the DS3231 at address 0x68 (SDA = GP4, SCL = GP5).
// A DS3231 runs from the Pico's 3.3 V and keeps the DS1307 time registers.

#include <Wire.h>

byte bcdToDec(byte val) {
  return ((val >> 4) * 10) + (val & 0x0F);
}

void setup() {
  Serial.begin(115200);
  delay(500);
  Wire.begin();
  Serial.println("=== Pico I2C RTC Read ===");
  Serial.println("Reading DS3231 at 0x68");
  Serial.println();
}

void loop() {
  // Set register pointer to 0
  Wire.beginTransmission(0x68);
  Wire.write(0x00);
  Wire.endTransmission();

  // Read 7 bytes: sec, min, hr, dow, date, month, year
  Wire.requestFrom(0x68, 7);
  if (Wire.available() >= 7) {
    byte sec = bcdToDec(Wire.read() & 0x7F);
    byte min = bcdToDec(Wire.read());
    byte hr = bcdToDec(Wire.read() & 0x3F);
    byte dow = bcdToDec(Wire.read());
    byte date = bcdToDec(Wire.read());
    byte month = bcdToDec(Wire.read());
    byte year = bcdToDec(Wire.read());

    // The chip counts the day of week 1 to 7 and leaves the meaning of the
    // numbers to whoever sets it. A clock nobody set counts Monday as 1.
    const char* days[] = { "", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun" };

    Serial.print("Time: ");
    if (hr < 10) Serial.print('0');
    Serial.print(hr);
    Serial.print(':');
    if (min < 10) Serial.print('0');
    Serial.print(min);
    Serial.print(':');
    if (sec < 10) Serial.print('0');
    Serial.print(sec);
    Serial.print("  Date: ");
    Serial.print(days[dow]);
    Serial.print(' ');
    if (date < 10) Serial.print('0');
    Serial.print(date);
    Serial.print('/');
    if (month < 10) Serial.print('0');
    Serial.print(month);
    Serial.print('/');
    Serial.print("20");
    if (year < 10) Serial.print('0');
    Serial.println(year);
  } else {
    Serial.println("RTC not responding!");
  }

  delay(1000);
}
```

### Come Funziona

1. **Setup**: Avviamo la comunicazione seriale a **115200** baud e inizializziamo il bus I2C con `Wire.begin()`. Il DS3231 si trova all'indirizzo **0x68**.

2. **Loop**: Ogni secondo, eseguiamo:
   - Inviamo un `beginTransmission` all'indirizzo **0x68**, scriviamo **0x00** (il puntatore del registro al registro dei secondi), e `endTransmission`.
   - Richiediamo **7 byte** dall'RTC usando `Wire.requestFrom(0x68, 7)`.
   - Leggiamo ogni byte e lo convertiamo da BCD (Binary-Coded Decimal) a decimale usando la funzione di supporto `bcdToDec`.
   - Formattiamo e stampiamo l'ora e la data sul Monitor Seriale.

3. **Conversione BCD**: Il DS3231 memorizza i valori temporali in formato BCD. Ad esempio, il byte `0x45` rappresenta 45 in BCD (4*10 + 5 = 45). La funzione `bcdToDec` estrae la cifra delle decine (nibble alto) e la cifra delle unità (nibble basso) e le combina.

4. **Mascheramento**: Applichiamo maschere a certi registri:
   - Secondi: `& 0x7F` cancella il bit 7. Su un DS3231 quel bit è sempre 0; su un DS1307 è il bit CH (clock halt).
   - Ore: `& 0x3F` cancella il bit della modalità 12/24 ore (assumendo modalità 24 ore).

5. **Giorno della Settimana**: Il chip si limita a contare i giorni da 1 a 7, ed è chi regola l'orologio a decidere quale giorno è l'1. In Velxio, un orologio che nessuno ha regolato conta il lunedì come 1, e l'array `days` segue quell'ordine. La sua prima voce è vuota perché il conteggio parte da 1.

## Concetti Chiave

- **Protocollo I2C**: Un bus seriale a due fili (SDA, SCL) per la comunicazione tra microcontrollori e periferiche. Ogni dispositivo ha un indirizzo univoco.
- **Libreria Wire**: La libreria I2C integrata di Arduino. Usa `Wire.begin()` per unirti al bus, `Wire.beginTransmission(addr)` per iniziare a parlare con un dispositivo, `Wire.write()` per inviare dati, `Wire.endTransmission()` per terminare, e `Wire.requestFrom(addr, count)` per leggere byte.
- **Formato BCD**: Molti RTC usano BCD per semplificare la visualizzazione. Devi convertire in decimale per un output leggibile dall'uomo.
- **Mappatura dei Registri**: Il DS3231 ha una mappa di registri specifica: secondi (0x00), minuti (0x01), ore (0x02), giorno della settimana (0x03), data (0x04), mese (0x05), anno (0x06).

## Errori Comuni e Suggerimenti per il Debug

- **Indirizzo I2C Errato**: Ricontrolla l'indirizzo del dispositivo. Il DS3231 risponde sempre a **0x68** (7 bit). Se ottieni "RTC not responding!", controlla l'indirizzo nello sketch e i fili di SDA e SCL.
- **Resistenze di Pull-up Mancanti**: Nell'hardware reale, le linee I2C necessitano di resistenze di pull-up, e i moduli DS3231 le hanno già su SDA e SCL. In Velxio, il bus funziona anche senza disegnarle.
- **Disallineamento del Baud Rate**: Assicurati che il baud rate del Monitor Seriale corrisponda a **115200**.
- **Puntatore del Registro Non Impostato**: Imposta sempre il puntatore del registro prima di leggere. Il codice scrive **0x00** per puntare al registro dei secondi.
- **Errori di Mascheramento**: Dimenticare di mascherare il bit della modalità 12/24 ore (ore) può dare valori errati. Su un DS1307 lo stesso vale per il bit CH (secondi).

## Estensioni Suggerite

- **Imposta l'Ora**: Aggiungi codice per scrivere l'ora corrente nell'RTC. Usa `Wire.write()` per impostare ogni registro.
- **Funzione Sveglia**: Implementa una sveglia che attiva un LED quando viene raggiunta una certa ora.
- **Visualizzazione su LCD**: Usa un LCD I2C per mostrare l'ora invece del Monitor Seriale.
- **Due Dispositivi, un Solo Bus**: Aggiungi un secondo componente I2C, per esempio una EEPROM 24C01 all'indirizzo **0x50**, alle stesse linee SDA e SCL. Un secondo DS3231 andrebbe in conflitto con il primo: il suo indirizzo è sempre **0x68**.

## Provalo Tu Stesso!

Pronto per sperimentare? Apri l'esempio live in Velxio ed esegui la simulazione. Vedrai l'ora stampata nel Monitor Seriale ogni secondo. Il DS3231 virtuale parte con la data e l'ora del tuo computer, quindi l'output si presenta così:

```text
=== Pico I2C RTC Read ===
Reading DS3231 at 0x68

Time: 09:38:49  Date: Wed 23/12/2026
Time: 09:38:50  Date: Wed 23/12/2026
Time: 09:38:51  Date: Wed 23/12/2026
```

Un modulo reale va regolato una volta. Da quel momento, la sua batteria a bottone tiene in funzione l'orologio anche senza alimentazione.

Modifica il codice per cambiare l'intervallo di aggiornamento o aggiungere nuove funzionalità.

[**Avvia l'Esempio di Lettura RTC I2C per Pico**](https://velxio.dev/examples/pico-i2c-rtc-read)

Buona simulazione!
