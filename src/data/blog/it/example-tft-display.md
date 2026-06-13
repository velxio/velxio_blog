---
author: Velxio
pubDatetime: 2026-05-10T05:01:06Z
title: "Display TFT a Colori con ILI9341 e Arduino su Velxio"
translationKey: example-tft-display
featured: false
draft: false
tags:
  - arduino
  - tft
  - ili9341
  - spi
  - display
  - animazione
  - simulatore
description: "Guida passo-passo all'uso di un display TFT ILI9341 con Arduino Uno sul simulatore Velxio. Include cablaggio del circuito, spiegazione del codice e animazione di una palla che rimbalza."
ogImage: "/blog/blog-shots/examples/tft-display/circuit.webp"
---
## Introduzione

I display TFT a colori sono un modo fantastico per aggiungere un feedback visivo ricco ai tuoi progetti Arduino. In questo tutorial, utilizzeremo il display **ILI9341** da 240x320 pixel con un Arduino Uno, tutto all'interno del simulatore in-browser Velxio. Imparerai come cablare il display tramite SPI, installare le librerie necessarie e scrivere codice che disegna elementi UI statici e anima una palla che rimbalza. Nessun hardware richiesto — solo il tuo browser!

![Schema elettrico del display TFT sul canvas del simulatore Velxio](/blog/blog-shots/examples/tft-display/circuit.webp)

## Spiegazione del Circuito

Il circuito è composto da un Arduino Uno e un display TFT ILI9341. Il display comunica tramite SPI, quindi utilizziamo le seguenti connessioni:

- **SCK (Clock Seriale)** → pin Arduino **13** (cavo arancione)
- **MOSI (Master Out Slave In)** → pin Arduino **11** (cavo arancione)
- **CS (Selezione Chip)** → pin Arduino **10** (cavo blu)
- **D/C (Dato/Comando)** → pin Arduino **9** (cavo verde)
- **RST (Reset)** → pin Arduino **8** (cavo rosso)
- **LED (Retroilluminazione)** → pin Arduino **7** (cavo bianco)

Inoltre, il display necessita di alimentazione (VCC e GND), che sono collegati ai pin 5V e GND di Arduino (non mostrati nell'elenco dei cavi ma impliciti). Il pin di retroilluminazione è controllato da un'uscita digitale per accendere il display.

![Finestra modale di selezione componenti di Velxio che sfoglia parti per categoria](/blog/blog-shots/static/component-picker.webp)

## Spiegazione del Codice

Analizziamo il codice passo dopo passo.

### Include e Definizioni dei Pin

```cpp
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>
#include <SPI.h>

#define TFT_CS   10
#define TFT_DC    9
#define TFT_RST   8
#define TFT_LED   7
```

Includiamo le librerie Adafruit GFX e ILI9341, oltre alla libreria SPI. I pin sono definiti come costanti in base al nostro cablaggio.

### Inizializzazione del Display

```cpp
Adafruit_ILI9341 tft(TFT_CS, TFT_DC, TFT_RST);

void setup() {
  pinMode(TFT_LED, OUTPUT);
  digitalWrite(TFT_LED, HIGH);

  tft.begin();
  drawStaticUI();
}
```

Creiamo un oggetto display con i pin di controllo. In `setup()`, accendiamo la retroilluminazione impostando il pin 7 su HIGH, quindi inizializziamo il display e disegniamo l'interfaccia utente statica.

### Disegno dell'Interfaccia Utente Statica

```cpp
void drawStaticUI() {
  tft.fillScreen(BG_COLOR);

  // Titolo
  tft.setTextSize(3);
  tft.setTextColor(tft.color565(255, 220, 0));
  tft.setCursor(20, 10);
  tft.print("VELXIO TFT");

  // Sottotitolo
  tft.setTextSize(2);
  tft.setTextColor(tft.color565(180, 180, 255));
  tft.setCursor(30, 50);
  tft.print("ILI9341 Demo");

  // Barre della tavolozza colori
  tft.fillRect(10, 82, 70, 18, tft.color565(220, 50, 50));
  tft.fillRect(85, 82, 70, 18, tft.color565(50, 200, 50));
  tft.fillRect(160, 82, 70, 18, tft.color565(50, 100, 240));

  // Bordo dell'area di gioco
  tft.drawRect(FX, FY, FW, FH, tft.color565(80, 80, 130));
}
```

Questa funzione riempie lo schermo con uno sfondo blu scuro, stampa un titolo e un sottotitolo in diversi colori e dimensioni, disegna tre rettangoli colorati come tavolozza e delinea un'area di gioco dove la palla rimbalzerà.

### Animazione della Palla che Rimbalza

```cpp
int ballX = 120, ballY = 200;
int ballDX = 3, ballDY = 2;
const int BALL_R = 10;

const int FX = 5, FY = 110, FW = 230, FH = 200;

void loop() {
  // Cancella la vecchia palla
  tft.fillCircle(ballX, ballY, BALL_R, BG_COLOR);

  // Aggiorna la posizione
  ballX += ballDX;
  ballY += ballDY;

  // Rimbalzo sui bordi del campo
  if (ballX < FX + BALL_R + 1 || ballX > FX + FW - BALL_R - 1) ballDX = -ballDX;
  if (ballY < FY + BALL_R + 1 || ballY > FY + FH - BALL_R - 1) ballDY = -ballDY;

  // Disegna la palla
  tft.fillCircle(ballX, ballY, BALL_R, tft.color565(255, 140, 0));

  delay(30);
}
```

In `loop()`, cancelliamo la palla disegnando un cerchio nel colore di sfondo alla sua posizione corrente, aggiorniamo le sue coordinate aggiungendo le componenti di velocità, controlliamo le collisioni con i confini dell'area di gioco (invertendo la direzione se necessario), e poi disegniamo la palla in arancione. Un ritardo di 30 ms crea un'animazione fluida.

![Codice sorgente per il display TFT nell'editor Monaco di Velxio](/blog/blog-shots/examples/tft-display/code.webp)

## Concetti Chiave

- **Comunicazione SPI**: L'ILI9341 utilizza SPI per il trasferimento dati ad alta velocità. I pin SCK, MOSI, CS e D/C sono essenziali.
- **Libreria Adafruit GFX**: Fornisce primitive di disegno come `fillScreen`, `fillRect`, `drawRect`, `fillCircle` e rendering del testo.
- **Formato Colore**: La funzione `color565(r,g,b)` converte RGB a 8 bit nel formato 565 a 16 bit utilizzato dal display.
- **Doppio Buffer (simulato)**: Cancelliamo e ridisegniamo la palla ogni frame. Per animazioni più complesse, considera l'uso di un framebuffer.

## Errori Comuni e Suggerimenti per il Debug

- **Assegnazione errata dei pin**: Ricontrolla che i tuoi #define corrispondano al cablaggio effettivo. Una discrepanza può causare l'assenza di visualizzazione o output distorto.
- **Librerie mancanti**: Il codice richiede sia **Adafruit GFX Library** che **Adafruit ILI9341**. In Velxio, puoi aggiungerle tramite il Gestore Librerie.

![Finestra del Gestore Librerie che mostra le librerie utilizzate dal display TFT](/blog/blog-shots/examples/tft-display/libraries.webp)

- **Retroilluminazione spenta**: Se il display appare scuro, assicurati che il pin LED sia impostato su HIGH. In Velxio, la retroilluminazione è simulata, ma il codice la controlla comunque.
- **Conflitti SPI**: Se aggiungi altri dispositivi SPI, assicurati che abbiano pin CS unici e non siano selezionati contemporaneamente.
- **Animazione lenta**: Il `delay(30)` è adatto per una palla semplice. Per aggiornamenti più veloci, riduci il ritardo o ottimizza il disegno.

## Estensioni Suggerite

- **Aggiungi input tattile**: L'ILI9341 può essere abbinato a un controller touch (es. XPT2046) per creare pulsanti interattivi.
- **Visualizza dati dei sensori**: Leggi un sensore di temperatura e mostra il valore sullo schermo.
- **Sviluppo di giochi**: Trasforma la palla che rimbalza in un gioco Pong con racchette controllate da potenziometri.
- **Immagini bitmap**: Usa `drawBitmap` per visualizzare grafica personalizzata o sprite.

## Provalo Tu Stesso!

Pronto a vederlo in azione? Apri l'esempio live su Velxio ed esegui la simulazione. Puoi modificare il codice, cambiare i colori o regolare la velocità della palla. Nessun download, nessuna configurazione — basta cliccare e imparare.

[**Avvia la Demo del Display TFT su Velxio**](https://velxio.dev/examples/tft-display)

![Barra degli strumenti dell'editor Velxio con controlli di compilazione ed esecuzione](/blog/blog-shots/static/editor-toolbar.webp)

Buon divertimento con i tuoi esperimenti!
