---
author: Velxio
pubDatetime: 2026-12-28T12:00:00Z
title: "Questo robot cammina con quattro servi e senza ginocchia: la matematica dietro Otto, in 3D"
translationKey: otto-biped-robot-3d
featured: true
draft: false
tags:
  - robot
  - esp32
  - servo
  - sensori
  - simulazione
  - arduino
ogImage: "/blog/blog-shots/projects/otto-biped-3d/hero.webp"
description: "Otto è un piccolo robot stampato che cammina con quattro servi e gambe che non si piegano. Spieghiamo le onde sinusoidali dietro la sua camminata, come evita gli ostacoli e come eseguire il suo sketch ESP32 in 3D prima di costruirne uno."
---

<video src="/blog/blog-shots/projects/otto-biped-3d/stack.mp4" poster="/blog/blog-shots/projects/otto-biped-3d/stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="Una simulazione vista due volte. Sopra, il Mondo 3D: un piccolo bipede bianco con i piedi blu cammina su un pavimento a piastrelle, oscillando da un piede all'altro. Sotto, lo stesso momento sul circuito: un ESP32, quattro servi le cui squadrette oscillano, il pacco batteria con il suo convertitore a 5 V e un HC-SR04" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

La robotica mi è sempre piaciuta. Quello che non sono mai riuscito a trovare è stato un programma che girasse nel browser e mi permettesse di modellare un robot in 3D insieme al suo circuito, con dentro un ESP32 o un Arduino. Sono David e realizzo Velxio, un'app web che simula l'elettronica. Già riusciva a eseguire quelle schede, così un giorno la domanda è diventata perché non ci fosse anche il robot. È nato così il suo Mondo 3D, e Otto è uno dei primi robot che vi mostrerei.

Otto è piccolo, stampato in 3D e ha una grande testa quadrata. La cosa bella è quanto poco abbia a disposizione: quattro servi da modellismo e due gambe che non si piegano da nessuna parte. Ti aspetteresti che un robot così si limiti a strascicare i piedi sul posto. Attraversa la stanza, si ferma davanti a una scatola, torna indietro e gira.

Prima di metterlo nella nostra galleria, lo abbiamo lasciato vagare per venti minuti in una stanza simulata per vedere se inciampasse. Ha percorso circa 50 metri e non è mai caduto. La camminata che c'è dietro sono quattro onde sinusoidali, una per ogni servo, e questo articolo spiega come si incastrano tra loro.

In Velxio colleghi un circuito, scrivi lo sketch e lo esegui nel browser. Nel video, la metà inferiore è il circuito di Otto, con un ESP32, i quattro servi e un sensore di distanza HC-SR04. La metà superiore è il suo **Mondo 3D**, dove il robot si muove in base agli angoli che lo sketch scrive a quei servi.

Un circuito di solito finisce dentro qualcosa: un robot, una macchina, un modello per la scuola. Con i Mondi 3D puoi costruire anche quella parte, con un robot di tua progettazione, uno aperto come Otto o uno che si compra in negozio. E dato che un agente AI può ormai fare gran parte del lavoro 3D, non devi essere un artista 3D per arrivarci. C'è altro su questo alla fine. Se stampi un Otto e lo colleghi allo stesso modo, puoi caricare lo stesso sketch.

Puoi [aprire il progetto Otto](https://velxio.dev/example/esp32-otto-biped-3d?utm_source=blog&utm_campaign=otto-3d) e seguire il tutto. Funziona senza account.

## Indice

## Guardalo camminare

1. Apri il progetto e premi **Esegui**, il triangolo verde sulla barra degli strumenti in alto. La prima compilazione per l'ESP32 può richiedere un minuto o più, quindi dàgli un momento.
2. Il Mondo si apre accanto al circuito. Otto resta fermo per un secondo e mezzo e poi parte.
3. Nel pannello in alto a destra del Mondo, premi **Equilibrio**. Disegna il centro di massa di Otto e l'area su cui è appoggiato, il che rende la sezione successiva molto più facile da seguire.
4. Trascina **Smonta** mentre cammina. Il robot si apre e puoi vedere dove si trova ogni servo.

Questi sono i collegamenti:

| Componente | Pin ESP32 | Cosa fa |
|---|---|---|
| Servo gamba sinistra | 23 | Ruota la gamba sinistra attorno a un asse verticale |
| Servo gamba destra | 22 | Ruota la gamba destra |
| Servo piede sinistro | 21 | Fa oscillare il piede sinistro da un lato all'altro |
| Servo piede destro | 19 | Fa oscillare il piede destro |
| HC-SR04 | TRIG 18, ECHO 17 | Gli occhi: la distanza davanti |

I servi prendono l'alimentazione da due celle agli ioni di litio attraverso un convertitore a 5 V, e la scheda riceve gli stessi 5 V tramite VIN, con tutte le masse collegate. Non provare ad alimentare quattro servi dal pin 5 V della scheda. Quando partono insieme, chiedono più corrente di quanta dovrebbe fornirne.

## Camminare senza ginocchia

Il trucco è inclinarsi. Se stai in piedi, tieni le gambe dritte e ti dondoli da un lato all'altro, sentirai un piede alleggerirsi ogni volta. Otto fa la stessa cosa in tre mosse:

1. Entrambi i piedi oscillano dallo stesso lato. Il peso va sul bordo di un piede e l'altro si stacca dal pavimento.
2. Entrambe le gambe ruotano, così il corpo oscilla attorno al piede che è a terra e porta avanti quello leggero.
3. I piedi oscillano dall'altro lato, le gambe tornano indietro, e tocca all'altro piede.

In pratica l'oscillazione e la rotazione si sovrappongono, quindi un'onda morbida funziona meglio di passi separati. Per ogni servo, lo sketch calcola questo:

```text
angle = 90 + offset + swing * sin(phase + lag)
```

Le gambe oscillano di 30 gradi per lato e i piedi di 20. I piedi ricevono anche un offset fisso di 4 gradi che tiene il loro bordo esterno leggermente abbassato. Un'onda completa dura un secondo, contiene un passo con ciascun piede e sposta Otto di circa 4 cm.

## Camminare all'indietro è un cambio di segno

Il nostro numero preferito nello sketch è `lag`. I piedi seguono lo stesso seno delle gambe, ma con un quarto di giro di ritardo. Se li metti un quarto di giro in anticipo e lasci tutto il resto com'è, Otto cammina all'indietro:

```cpp
const Move MOVE[MOVES] = {
  { { 30, 30, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0, -HALF_PI, -HALF_PI } },   // FORWARD
  { { 30, 30, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0,  HALF_PI,  HALF_PI } },   // BACK
  { { 30, 10, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0, -HALF_PI, -HALF_PI } },   // LEFT
};
```

Ogni riga contiene le oscillazioni, gli offset e i ritardi, sempre nell'ordine gamba sinistra, gamba destra, piede sinistro, piede destro. La svolta a sinistra è la camminata in avanti con una gamba destra più pigra, che oscilla di 10 gradi invece di 30.

La stessa funzione esegue tutte e tre le mosse. Ogni 30 ms chiede a ciascuna onda dove si trova e invia quell'angolo al servo:

```cpp
for (unsigned long at = 0; at < length; at += SAMPLE_MS) {
  waitUntil(start, at);
  float phase = TWO_PI * (float)at / PERIOD_MS;
  for (int i = 0; i < SERVOS; i++) {
    setServo(i, m.offset[i] + m.swing[i] * sinf(phase + m.lag[i]));
  }
}
```

Abbiamo preso i numeri per la camminata e la svolta dalla documentazione della [libreria Otto DIY](https://github.com/OttoDIY/OttoDIYLib), che è stata messa a punto da molte persone su robot reali. Il codice invece è nuovo e sta in un solo file, così puoi leggerlo dall'inizio alla fine.

## Non andare a sbattere contro le cose

Otto controlla la distanza davanti prima di ogni onda. Quando qualcosa è a 15 cm o meno, fa due onde all'indietro e tre a sinistra, poi riprende:

```cpp
void loop() {
  float cm = lookCm();
  if (cm <= STOP_CM) {
    Serial.printf("Something %.0f cm ahead: back, then left\n", cm);
    wave(BACK, 2);
    wave(LEFT, 3);
  }
  wave(FORWARD, 1);
}
```

C'è un dettaglio in `lookCm()` che è facile sbagliare. Quando non torna indietro nessun eco, restituisce 400. Se restituisse zero, Otto penserebbe che qualcosa gli stia toccando la faccia e arretrerebbe da una stanza vuota.

<video src="/blog/blog-shots/projects/otto-biped-3d/walk.mp4" poster="/blog/blog-shots/projects/otto-biped-3d/walk-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="La telecamera inseguitrice del Mondo davanti al bipede: si sposta sulle piastrelle, una volta e mezza più veloce di quanto cammini davvero, con i piedi blu che oscillano da un bordo all'altro" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Questa clip è accelerata di una volta e mezza.

## Due cose da prendere in prestito per i tuoi servi

La prima è la risoluzione. Per impostazione predefinita, la libreria ESP32Servo misura l'impulso con un timer a 10 bit, e ogni conteggio vale circa due gradi. Lo noteresti in un piede che oscilla solo di venti. Lo sketch chiama `setTimerWidth(16)` dopo `attach()`, che lo porta a 0,03 gradi.

La seconda è la taratura. Quando avviti una squadretta su un servo, non finisce mai esattamente al centro. L'array `TRIM` contiene quei pochi gradi di errore per ogni servo. Impostalo con il robot fermo, prima di lasciarlo camminare.

## Insegnagli a ballare

Volevamo anche vedere Otto fare qualcosa di più buffo che evitare scatole, così abbiamo chiesto all'assistente di Velxio. È un agente AI che lavora sul tuo progetto aperto: legge il circuito e lo sketch, apporta la modifica e lo esegue per verificare. Questo è esattamente ciò che abbiamo digitato:

```text
Teach Otto to dance: when something is 15 cm ahead, instead of backing away,
it rolls its feet from side to side four times and then turns left.
```

![Velxio dopo la richiesta: Otto nel Mondo 3D, il suo circuito, il monitor seriale che stampa "four rolls of the feet, then left", e l'assistente con le sue note per la scheda reale](/blog/blog-shots/projects/otto-biped-3d/assistant.webp)

Ci sono voluti alcuni minuti. L'assistente ha riscritto quella parte dello sketch, ha aspettato che Otto raggiungesse una scatola e ha verificato che facesse rotolare i piedi, restasse in piedi e girasse a sinistra.

Per provarlo con una tua idea, apri il pannello dell'assistente nell'editor, scegli **Auto** nella casella dei messaggi e descrivi la mossa. **Auto** fa parte del piano Maker e superiori. Con un account gratuito puoi usare **Ask**, per farti spiegare il codice, o **Plan**, per ottenere i passaggi e fare la modifica da solo. Se usi già Claude o Codex, puoi [collegarli a Velxio](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects) con il piano Pro.

L'assistente può anche costruire il Mondo 3D stesso. Se hai un circuito con servi o motori e un robot in mente, chiedi il Mondo allo stesso modo e lavora da lì.

Se preferisci modificare il codice a mano, inizia dal segno dei due ritardi nella riga `FORWARD` e osserva in che direzione va Otto. Poi aumenta l'oscillazione dei piedi da 20, cinque gradi alla volta, con **Balance** attivo. Vedrai il centro di massa avvicinarsi sempre di più al bordo del piede.

## Se ne costruisci uno reale

L'Otto simulato ha una vita facile. I suoi servi arrivano puntuali, i suoi piedi non scivolano su un tavolo lucido e nessuno ha messo la batteria storta. Aspettati di passare un po' di tempo a regolare `swing`, `PERIOD_MS` e `TRIM` sul robot stampato. Ti serviranno anche due resistori per portare l'eco a 5 V dell'HC-SR04 a 3,3 V per l'ESP32.

Il robot è basato su [Otto DIY](https://www.ottodiy.com), CC BY-SA 4.0. L'abbiamo ridisegnato dalle sue dimensioni per questo Mondo, e il nostro disegno è condiviso con la [stessa licenza](https://creativecommons.org/licenses/by-sa/4.0/).
