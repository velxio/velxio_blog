---
author: Velxio
pubDatetime: 2026-06-10T05:02:37Z
title: "Scanner I2C per Pico: Trova Dispositivi sul Bus"
translationKey: example-pico-i2c-scanner
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - scanner
  - arduino
  - comunicazione
  - simulazione
description: "Una guida passo passo per creare uno scanner I2C su Raspberry Pi Pico usando Velxio. Include cablaggio del circuito, spiegazione del codice e suggerimenti per il debug."
ogImage: "/blog/blog-shots/examples/pico-i2c-scanner/circuit-2026-12.webp"
---
## Introduzione

I2C (Inter-Integrated Circuit) è un popolare protocollo di comunicazione che permette ai microcontrollori di dialogare con sensori, display e altre periferiche usando solo due fili: SDA (dati) e SCL (clock). Ma quando si prototipa, spesso non si conosce l'indirizzo esatto di un nuovo dispositivo I2C. È qui che uno scanner I2C torna utile. Esplora ogni possibile indirizzo sul bus e segnala quali rispondono.

In questo tutorial, costruiremo uno scanner I2C per il **Raspberry Pi Pico** usando il simulatore in-browser **Velxio**. Imparerai come collegare due dispositivi I2C allo stesso bus, scrivere il codice di scansione in Arduino C++ e interpretare i risultati. Nessun hardware necessario, solo il tuo browser!

![Schema circuitale dello scanner I2C per Pico sul canvas del simulatore Velxio](/blog/blog-shots/examples/pico-i2c-scanner/circuit-2026-12.webp)

## Spiegazione del Circuito

Il nostro circuito è minimale ma istruttivo. Uno scanner ha bisogno di qualcosa da trovare, quindi due dispositivi condividono il bus I2C:

- **Orologio DS3231 (rtc1)**: Un modulo orologio in tempo reale che mantiene la data e l'ora. Il suo indirizzo I2C è sempre **0x68**.
- **EEPROM 24C01 (eeprom1)**: Una memoria da 128 byte che conserva i dati anche senza alimentazione. I suoi pin di indirizzo A0, A1 e A2 sono collegati a GND, e questo fissa il suo indirizzo a **0x50**. Anche WP (protezione da scrittura) è collegato a GND, quindi la scrittura è permessa.

Entrambi i dispositivi sono collegati agli stessi quattro pin del Pico:

- **Fili blu (SDA)**: da **GP4** al pin SDA di ogni dispositivo. Portano i dati.
- **Fili arancioni (SCL)**: da **GP5** al pin SCL di ogni dispositivo. Portano il segnale di clock.
- **Fili rossi (alimentazione)**: da **3V3** al pin VCC di ogni dispositivo.
- **Fili neri (massa)**: da **GND.1** al pin GND di ogni dispositivo. Altri quattro uniscono A0, A1, A2 e WP al pin GND della EEPROM.

GP4 e GP5 sono i pin I2C predefiniti del Pico, quindi il codice non deve indicarli. Le linee I2C hanno anche bisogno di resistori di pull-up, ma in Velxio il bus funziona senza disegnarli. Su hardware reale, i moduli DS3231 hanno già i propri su SDA e SCL, e la EEPROM li condivide perché è sugli stessi fili. Un 24C01 da solo, senza il modulo, ha bisogno di resistori esterni da circa 4,7kΩ.

Per costruire questo circuito in Velxio:
1. Apri il **selettore componenti** dalla barra degli strumenti del canvas.
   ![Finestra modale del selettore componenti Velxio che sfoglia parti per categoria](/blog/blog-shots/static/component-picker.webp)
2. Aggiungi una scheda Raspberry Pi Pico.
3. Cerca `DS3231` e aggiungi il **DS3231 RTC**.
4. Aggiungi un **Custom Chip** e scegli **24C01 EEPROM (128 B)** nella galleria che si apre.
5. Collegali come descritto: GP4 → entrambi i pin SDA, GP5 → entrambi i pin SCL, 3V3 → entrambi i pin VCC, GND → entrambi i pin GND. Poi collega A0, A1, A2 e WP della EEPROM al suo GND.
6. Usa la **barra degli strumenti del canvas** per zoomare e disporre i componenti ordinatamente.
   ![Barra degli strumenti del canvas Velxio sopra il viewport di simulazione](/blog/blog-shots/static/canvas-toolbar.webp)

## Spiegazione del Codice

Ora immergiamoci nel codice. Apri l'editor di codice in Velxio e incolla il seguente sketch:

```cpp
// Raspberry Pi Pico — I2C Scanner
// Scans I2C bus (Wire / I2C0: SDA=GP4, SCL=GP5) for devices

#include <Wire.h>

void setup() {
  Serial.begin(115200);
  delay(500);
  Wire.begin(); // SDA=GP4, SCL=GP5 by default on Pico
  Serial.println("=== Pico I2C Scanner ===");
  Serial.println("Default I2C0: SDA=GP4, SCL=GP5");
  Serial.println();
}

void loop() {
  Serial.println("Scanning I2C bus...");
  int found = 0;

  for (byte addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    byte error = Wire.endTransmission();

    if (error == 0) {
      found++;
      Serial.print("  Device found at 0x");
      if (addr < 16) Serial.print("0");
      Serial.print(addr, HEX);

      // Identify known addresses
      switch (addr) {
        case 0x48: Serial.print(" (Temperature sensor)"); break;
        case 0x50: Serial.print(" (EEPROM)"); break;
        case 0x68: Serial.print(" (DS1307/DS3231 RTC)"); break;
        case 0x27: Serial.print(" (LCD backpack)"); break;
        case 0x3C: Serial.print(" (SSD1306 OLED)"); break;
        default: break;
      }
      Serial.println();
    }
  }

  Serial.print("Scan complete. Found ");
  Serial.print(found);
  Serial.println(" device(s).");
  Serial.println();
  delay(5000);
}
```

### Come Funziona

- **`Wire.begin()`** inizializza la periferica I2C sui pin predefiniti (GP4/GP5). Sul Pico, questo imposta I2C0.
- Il **ciclo `for`** percorre gli indirizzi a 7 bit da 1 a 126 (da 0x01 a 0x7E). L'indirizzo 0 è riservato per la chiamata generale, quindi lo saltiamo.
- Per ogni indirizzo, chiamiamo **`Wire.beginTransmission(addr)`** e poi **`Wire.endTransmission()`**. Il valore restituito da `endTransmission()` è 0 se il dispositivo ha riconosciuto, o un codice di errore diverso da zero altrimenti.
- Se un dispositivo risponde, stampiamo il suo indirizzo in formato esadecimale. Il codice include anche un'**istruzione switch** che etichetta alcuni indirizzi comuni (ad esempio, 0x50 per una EEPROM). L'etichetta è solo un'ipotesi basata sull'indirizzo: il DS1307 e il DS3231 usano entrambi 0x68, quindi il codice stampa tutti e due i nomi.
- Alla fine di ogni scansione, il codice stampa quanti dispositivi ha trovato, aspetta 5 secondi (**`delay(5000)`**) e ricomincia.

Per compilare ed eseguire, clicca sul pulsante **Esegui** nella barra degli strumenti dell'editor.
![Barra degli strumenti dell'editor Velxio con controlli di compilazione ed esecuzione](/blog/blog-shots/static/editor-toolbar.webp)

Il Monitor Seriale mostrerà quanto segue, con una nuova scansione ogni 5 secondi:

```text
=== Pico I2C Scanner ===
Default I2C0: SDA=GP4, SCL=GP5

Scanning I2C bus...
  Device found at 0x50 (EEPROM)
  Device found at 0x68 (DS1307/DS3231 RTC)
Scan complete. Found 2 device(s).
```

La EEPROM è un chip personalizzato, e Velxio compila questi chip solo se hai effettuato l'accesso: senza un account, lo scanner elenca solo l'orologio a 0x68.

## Concetti Chiave

- **Protocollo I2C**: Un bus di comunicazione seriale multi-master, multi-slave, a commutazione di pacchetti, single-ended. Ogni dispositivo ha un indirizzo unico.
- **Libreria Wire**: La libreria integrata di Arduino per la comunicazione I2C. Sul Pico, utilizza I2C0 per impostazione predefinita.
- **Resistori di Pull-up**: Le linee I2C necessitano di resistori di pull-up verso VCC. Il Pico ha pull-up interni che possono essere abilitati, ma per un funzionamento affidabile con molti dispositivi, si consigliano resistori esterni da 4,7kΩ.
- **Indirizzamento**: Gli indirizzi a 7 bit vanno da 0x00 a 0x7F (127). Alcuni indirizzi sono riservati (ad esempio, 0x00 per la chiamata generale).

## Insidie Comuni e Suggerimenti per il Debug

- **Nessun dispositivo trovato?** Controlla i fili di entrambi i dispositivi: VCC a 3V3, GND a GND, SDA a GP4 e SCL a GP5. È facile scambiare SDA e SCL.
- **Solo un dispositivo trovato?** In Velxio, accedi al tuo account in modo che la EEPROM possa essere compilata, poi esegui di nuovo. Su hardware reale, controlla i fili del dispositivo che manca e collega sempre A0, A1 e A2 a GND o a 3V3 invece di lasciarli scollegati.
- **Pin sbagliati?** I pin predefiniti I2C0 del Pico sono GP4 (SDA) e GP5 (SCL). Se stai usando pin diversi, chiama `Wire.setSDA(pin)` e `Wire.setSCL(pin)` prima di `Wire.begin()`.
- **Il Monitor Seriale non mostra output?** Assicurati che il baud rate corrisponda (115200 nel nostro codice). In Velxio, apri il Monitor Seriale dalla barra degli strumenti.

## Estensioni Suggerite

- **Aggiungi un terzo dispositivo**: Posiziona un OLED SSD1306 (quello a 4 pin) o un sensore BMP280 sul canvas, collega i suoi pin SDA, SCL, VCC e GND come negli altri due e vedi lo scanner rilevarlo.
- **Cambia l'indirizzo della EEPROM**: Sposta il filo di A0 da GND a 3V3 ed esegui di nuovo. Ora la EEPROM risponde a 0x51, e senza etichetta, perché lo `switch` conosce solo 0x50.
- **Scansiona più bus**: Il Pico ha due periferiche I2C (I2C0 e I2C1). Modifica il codice per scansionare entrambi.
- **Mostra i risultati su un LCD**: Invece del Seriale, mostra gli indirizzi trovati su un LCD 16x2.
- **Rilevamento e configurazione automatici**: Una volta che conosci l'indirizzo di un dispositivo, inizializza automaticamente la sua libreria.

## Provalo Tu Stesso!

Pronto a scansionare il bus I2C? Apri l'esempio live in Velxio e inizia a sperimentare:

[**Avvia lo Scanner I2C per Pico su Velxio**](https://velxio.dev/examples/pico-i2c-scanner)

Niente download, niente saldatura — solo pura simulazione. Modifica il codice, aggiungi nuovi componenti e vedi i risultati istantaneamente. Buona scansione!
