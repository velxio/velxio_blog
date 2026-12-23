---
author: Velxio
pubDatetime: 2026-06-14T05:02:33Z
title: "Leggere Sensori Analogici su Raspberry Pi Pico con Velxio"
translationKey: example-pico-adc-read
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - adc
  - lettura-analogica
  - sensore-di-temperatura
  - potenziometro
  - arduino
  - principiante
description: "Un tutorial per principianti sull'uso dell'ADC del Raspberry Pi Pico per leggere ingressi analogici e il sensore di temperatura interno, con spiegazioni dettagliate del circuito e del codice."
ogImage: "/blog/blog-shots/examples/pico-adc-read/circuit-2026-12.webp"
---
## Introduzione

Benvenuto in un altro tutorial pratico sul blog di Velxio! Oggi esploreremo l'**ADC (Convertitore Analogico-Digitale) del Raspberry Pi Pico**. Il Pico è una scheda piccola ma potente, e una delle sue caratteristiche più interessanti è la capacità di leggere tensioni analogiche, perfetta per sensori, potenziometri e altro. In questo esempio leggeremo due potenziometri, vedremo che cosa restituisce un ingresso analogico senza nulla di collegato e impareremo a leggere il sensore di temperatura interno. Il tutto funziona direttamente nel tuo browser con la simulazione SPICE-accurata di Velxio.

![Schema circuitale di pico-adc-read sul canvas del simulatore Velxio](/blog/blog-shots/examples/pico-adc-read/circuit-2026-12.webp)

## Spiegazione del Circuito

Diamo un'occhiata al circuito. Abbiamo un Raspberry Pi Pico collegato a due potenziometri.

### Componenti

- **Raspberry Pi Pico**: Il cervello dell'operazione.
- **Potenziometro A0** (pot-a0): Collegato a GPIO26 (A0). Il suo cursore (SIG) va ad A0, VCC a 3.3V e GND a massa.
- **Potenziometro A1** (pot-a1): Collegato a GPIO27 (A1). Stesso cablaggio: SIG ad A1, VCC a 3.3V, GND a massa.

### Dettagli del Cablaggio

- **A0 (GP26)** è collegato al pin SIG di pot-a0 tramite un filo blu (`#4488ff`).
- **A1 (GP27)** è collegato al pin SIG di pot-a1 tramite un filo verde (`#44cc44`).
- **A2 (GP28)** non è collegato a nulla, anche se lo sketch legge pure questo pin.
- Entrambi i potenziometri condividono la linea a 3.3V (fili rossi) e la massa (fili neri) dal Pico.

Nota: I pin ADC del Pico tollerano 3.3V, quindi utilizziamo l'alimentazione a 3.3V. I potenziometri agiscono come partitori di tensione, fornendo una tensione variabile da 0 a 3.3V al loro cursore.

## Spiegazione del Codice

Ora esaminiamo il codice. È scritto in C++ in stile Arduino per il Raspberry Pi Pico.

```cpp
// Raspberry Pi Pico — ADC Read Test
// Reads analog values from A0-A2 (GPIO26-28) and the internal temp sensor

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("=== Pico ADC Read ===");
  Serial.println("A0=GP26  A1=GP27  A2=GP28  Temp=internal");
  Serial.println("12-bit resolution (0-4095), 3.3V ref");
  Serial.println();

  analogReadResolution(12);
}

void loop() {
  int a0 = analogRead(A0);
  int a1 = analogRead(A1);
  int a2 = analogRead(A2);

  // Internal temperature sensor on channel 4
  // T = 27 - (V - 0.706) / 0.001721
  int tempRaw = analogRead(A3);  // Channel 4 mapped to A3 by Pico core
  float voltage = tempRaw * 3.3f / 4095.0f;
  float tempC = 27.0f - (voltage - 0.706f) / 0.001721f;

  Serial.print("A0: ");
  Serial.print(a0);
  Serial.print("  A1: ");
  Serial.print(a1);
  Serial.print("  A2: ");
  Serial.print(a2);
  Serial.print("  Temp: ");
  Serial.print(tempC, 1);
  Serial.println(" C");

  delay(1000);
}
```

### Punti Chiave

- **`analogReadResolution(12)`**: Fa restituire ad `analogRead()` tutti i 12 bit dell'ADC del Pico (0-4095). Senza questa riga, il core Arduino del Pico restituisce solo 10 bit (0-1023).
- **`analogRead(A0)`**: Legge la tensione su GPIO26 (A0). Il core del Pico mappa A0 su GPIO26, A1 su GPIO27, A2 su GPIO28 e A3 su GPIO29. Secondo il commento nello sketch A3 è il sensore di temperatura, ma non è così: sulla scheda Pico, GPIO29 misura la tensione di alimentazione (VSYS divisa per tre).
- **Calcolo della Temperatura**: Il sensore interno produce una tensione che diminuisce quando il chip si scalda. La formula `T = 27 - (V - 0.706) / 0.001721` converte la tensione in gradi Celsius. La costante 0.706V è la tensione a 27°C, e 0.001721 V/°C è la pendenza. In questo sketch la formula riceve la tensione di A3 e non quella del sensore, quindi la temperatura stampata non ha senso. Per leggere il sensore vero, che si trova sul canale 4 dell'ADC, sostituisci le tre righe che calcolano `tempRaw`, `voltage` e `tempC` con questa: `float tempC = analogReadTemp();`.
- **Uscita Seriale**: I risultati vengono stampati ogni secondo.

Quando esegui lo sketch, il Monitor Seriale mostra questo:

```text
=== Pico ADC Read ===
A0=GP26  A1=GP27  A2=GP28  Temp=internal
12-bit resolution (0-4095), 3.3V ref

A0: 0  A1: 0  A2: 2048  Temp: -521.8 C
A0: 0  A1: 0  A2: 2048  Temp: -521.8 C
```

Entrambi i potenziometri partono da zero. Ruotane uno con il mouse mentre la simulazione è in corso e il suo numero salirà fino a 4095. A2 resta a 2048, perché non è collegato a nulla. I -521.8 C sono la temperatura sbagliata spiegata sopra: con `analogReadTemp()` diventano circa 27 C.

## Concetti Chiave

- **Risoluzione dell'ADC**: L'ADC del Pico è a 12 bit, il che significa che può rappresentare 4096 livelli di tensione discreti (da 0 a 4095). La tensione di riferimento è 3.3V, quindi ogni passo è di circa 0.8 mV.
- **Analogico vs Digitale**: I potenziometri forniscono una tensione che varia in modo continuo; l'ADC la converte in un numero digitale.
- **Sensore di Temperatura Interno**: Una funzione utile per monitorare la temperatura del chip senza componenti esterni.
- **Partitore di Tensione**: Il potenziometro agisce come un partitore di tensione, fornendo una frazione della tensione di alimentazione.

## Errori Comuni e Suggerimenti per il Debug

- **Mappatura dei Pin Errata**: Ricorda che A0 è GPIO26, A1 è GPIO27 e A2 è GPIO28. Il sensore di temperatura interno non è su nessun pin: leggilo con `analogReadTemp()`, non con `analogRead(A3)`.
- **Pin Flottanti**: Se il cursore di un potenziometro è scollegato, la lettura dell'ADC potrebbe essere casuale. Assicurati sempre una connessione solida. In questo circuito A2 è un pin flottante: Velxio mostra sempre 2048, ma su una scheda reale il numero cambia di continuo.
- **Monitor Seriale**: Si apre da solo quando esegui lo sketch, e l'icona dello schermo sopra il canvas (**Attiva/Disattiva monitor seriale**) lo mostra o lo nasconde. Lo sketch stampa a 115200 baud: lascia la velocità del monitor su **Auto** o scegli 115200.
- **Letture Ferme a 0**: A0 e A1 stampano 0 finché non ruoti i potenziometri, quindi uno zero subito dopo l'avvio non è un errore di cablaggio.

## Estensioni Suggerite

- **Aggiungi un Terzo Potenziometro**: Collega un terzo potenziometro a GPIO28 (A2), con VCC a 3.3V e GND a massa. Lo sketch legge e stampa già A2, quindi il codice non cambia.
- **Accendi il LED della Scheda**: Aggiungi `pinMode(LED_BUILTIN, OUTPUT);` in `setup()` e `digitalWrite(LED_BUILTIN, a0 > 2048);` in `loop()`, dopo le letture. Il LED integrato del Pico (GP25) si accende quando il primo potenziometro supera la metà della corsa.
- **Stampa i Volt**: Stampa `a0 * 3.3f / 4095.0f` accanto alla prima lettura per vedere la tensione al cursore, da 0 a 3.3V.
- **Usa Sensori Esterni**: Sostituisci i potenziometri con un sensore di luce e uno di temperatura. Il selettore di componenti li ha entrambi con uscita analogica: collega AO del **Photoresistor Sensor** e OUT dell'**NTC Temperature Sensor** dove c'erano i pin SIG, e lo stesso sketch li legge.

## Prova Tu Stesso!

Pronto a sperimentare? Apri l'esempio live in Velxio e inizia a modificare il circuito o il codice. Clicca sul link qui sotto per avviare la simulazione direttamente nel tuo browser.

[**Avvia l'Esempio di Lettura ADC su Pico in Velxio**](https://velxio.dev/examples/pico-adc-read)

Buon divertimento con il tinkering!
