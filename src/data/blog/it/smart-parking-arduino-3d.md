---
author: Velxio
pubDatetime: 2026-12-29T12:00:00Z
title: "Questo parcheggio Arduino ha traffico vero: manda le auto e prova a ingannare la sbarra"
translationKey: smart-parking-arduino-3d
featured: true
draft: false
tags:
  - arduino
  - sensori
  - servo
  - simulazione
  - tutorial
ogImage: "/blog/blog-shots/projects/smart-parking-3d/hero.webp"
description: "Un parcheggio Arduino con sbarra, quattro sensori di distanza e un LCD, e auto modello che mandi in 3D. Passiamo in rassegna i casi che mettono in crisi una versione semplice, come due auto e un solo posto libero, e come lo sketch li gestisce."
---

<video src="/blog/blog-shots/projects/smart-parking-3d/code.mp4" poster="/blog/blog-shots/projects/smart-parking-3d/code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Una simulazione vista in tre modi. A sinistra, lo sketch nell'editor, fermo sulle righe chiave: le distanze che contano come auto, il conteggio dei posti liberi e la lettura di ogni posto. In alto a destra, un parcheggio da tavolo in 3D: auto modello si avvicinano a una sbarra a strisce, questa si alza e loro parcheggiano sotto tre sensori a ultrasuoni. Sotto, il circuito: un Arduino Uno, quattro HC-SR04, un servo, due LED e un LCD che mostra i posti liberi" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Il parcheggio Arduino è un classico progetto scolastico, e la maggior parte funziona benissimo il giorno della presentazione: entra un'auto giocattolo, la sbarra si alza, tutti applaudono. Poi qualcuno manda due auto insieme, o un guidatore si ferma a metà, e il conteggio sul display resta sbagliato per tutto il resto della giornata.

Provare quei casi sulla scrivania è scomodo. Ti serve una mano per ogni auto e un'altra per il monitor seriale. Così abbiamo costruito una versione in cui le auto arrivano insieme al progetto, e puoi essere cattivo con la sbarra quanto vuoi.

Gira in Velxio, un'app web che simula l'elettronica nel browser. La metà inferiore del video è il circuito, con un Arduino Uno, quattro sensori di distanza HC-SR04, un servo e un LCD. La metà superiore è il suo **3D World**, un modello in scala su un tavolo che reagisce a ciò che fa il circuito. Il nostro primo tentativo di quel modello aveva strade e case e sembrava un cartone animato. L'abbiamo buttato e ricominciato con la scheda vera, la breadboard e i fili in vista, come apparirebbe sul tuo tavolo.

Puoi [aprire il parcheggio](https://velxio.dev/example/uno-smart-parking-3d?utm_source=blog&utm_campaign=parking-3d) ed eseguirlo senza account.

## Indice

## Manda qualche auto

1. Apri il progetto e premi **Run**, il triangolo verde sulla barra degli strumenti in alto.
2. Aspetta la prima auto, che arriva da sola. La sbarra si alza, l'auto parcheggia e l'LCD passa da 3 posti liberi a 2.
3. Ora tocca a te. **A car comes** manda un'altra auto, **A car leaves** libera un posto e **Rush hour** le lascia entrare e uscire da sole. Puoi anche cliccare su un'auto parcheggiata per mandarla via.
4. Premi **Sensors** se vuoi vedere cosa sta guardando ciascun HC-SR04.

Prova a riempire il parcheggio e poi a mandarne una in più. Il LED rosso si accende, l'LCD dice `FULL: wait here` e la quarta auto deve aspettare che qualcuno esca.

Ecco come è collegato tutto:

| Componente | Pin di Arduino Uno | Funzione |
|---|---|---|
| HC-SR04 all'ingresso | TRIG 2, ECHO 3 | Vede un'auto alla sbarra |
| HC-SR04 del posto 1 | TRIG 4, ECHO 5 | C'è un'auto dentro |
| HC-SR04 del posto 2 | TRIG 6, ECHO 7 | Lo stesso |
| HC-SR04 del posto 3 | TRIG 8, ECHO 12 | Lo stesso |
| Servo | 9 | La sbarra: 0 gradi giù, 90 su |
| LED verde e rosso, 220 ohm ciascuno | 10 e 11 | C'è posto, o è pieno |
| LCD 16x2 con I2C, indirizzo 0x27 | SDA A4, SCL A5 | Il numero di posti liberi |

Lo sketch usa le librerie `Servo` e `LiquidCrystal_I2C`. Le nostre auto sono lunghe 7 cm. Se le tue sono più grandi, queste sono le tre distanze da cambiare:

```cpp
const int CAR_WAITING = 12;      // a car this near is at the barrier
const int CAR_UNDER = 5;         // this near, it is driving under the arm
const int SPACE_TAKEN = 8;       // something nearer than this is parked
```

## Abbassare la sbarra al momento giusto

La prima idea che viene a tutti è aprire la sbarra, aspettare tre secondi e chiuderla. Va bene finché un guidatore lento non si ritrova il braccio sul tetto.

Un modo migliore è lasciare decidere al sensore. La sbarra in questo sketch è sempre in uno di tre stati, e lascia ciascuno solo quando succede qualcosa davanti a lei:

| Stato | Passa a | Quando |
|---|---|---|
| `CLOSED` | `OPEN` | Un'auto è più vicina di 12 cm **e** c'è un posto libero |
| `OPEN` | `CAR_PASSING` | L'auto è più vicina di 5 cm: è sotto il braccio |
| `OPEN` | `CLOSED` | Nessuno è stato vicino per 3 secondi: l'auto se n'è andata |
| `CAR_PASSING` | `CLOSED` | Niente è stato sotto il braccio per 0,6 secondi |

Così il braccio resta su finché c'è un'auto sotto, per un secondo o per dieci. E se un guidatore cambia idea e fa retromarcia, la sbarra si accorge che non c'è più nessuno e si chiude.

## L'auto che nessuno vede

Questo è il caso che ci interessa di più. Immagina che resti un solo posto e che un'auto sia appena passata dalla sbarra. Non ha ancora parcheggiato, quindi il sensore di quel posto dice ancora che è vuoto. Se in quel momento arriva un'altra auto, uno sketch semplice la fa entrare, e ora hai due guidatori e un solo posto.

La soluzione è contare anche le auto che sono in arrivo:

```cpp
int now = countTaken();
if (now > taken && onTheirWay > 0) onTheirWay--;
if (millis() - lastIn > GIVE_UP) onTheirWay = 0;
taken = now;
int freeSpaces = max(0, SPACES - taken - onTheirWay);
```

Un'auto occupa un posto appena passa la sbarra. Quando un sensore la vede parcheggiata, passa da un conteggio all'altro e il totale non cambia. C'è anche un limite di tempo: se dopo 20 secondi nessuno ha parcheggiato, lo sketch presume che il guidatore sia andato a prendere un caffè altrove e restituisce il posto.

<video src="/blog/blog-shots/projects/smart-parking-3d/scene.mp4" poster="/blog/blog-shots/projects/smart-parking-3d/scene-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="Il parcheggio da vicino: un'auto aspetta alla sbarra, il braccio si alza, l'auto prende il primo posto libero e il numero sull'LCD scende" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

## Sensori che sfarfallano

Ogni tanto un HC-SR04 perde un eco. Se credi a ogni singola lettura, il numero sull'LCD sfarfallerà mentre le auto sono ferme. Quindi basta una lettura buona per segnare un posto come occupato, ma servono 0,6 secondi senza auto per liberarlo di nuovo:

```cpp
if (readCm(SPACE_TRIG[i], SPACE_ECHO[i]) < SPACE_TAKEN) {
  parked[i] = true;
  lastSeen[i] = millis();
} else if (millis() - lastSeen[i] > CLEAR) {
  parked[i] = false;
}
```

In `readCm()` trovi anche una pausa di 30 ms dopo ogni lettura. I quattro sensori sono vicini, e senza quella pausa uno di loro può captare l'eco del vicino.

## Stacca un filo

Questa è una cosa che non suggeriremmo mai con un progetto vero cinque minuti prima di consegnarlo. Qui non costa nulla. Ferma la simulazione, clicca su un filo sulla canvas, cancellalo e premi di nuovo **Run**:

| Cosa togli | Cosa succede |
|---|---|
| Il filo ECHO dell'ingresso, pin 3 | L'auto aspetta al braccio, e il braccio non si muove mai |
| Il filo del segnale del servo, pin 9 | Il LED verde dice che c'è posto, e il braccio resta giù |
| Il filo 5 V del servo | Lo stesso: lo sketch fa la sua parte e il servo non ha alimentazione |

Gli ultimi due vale la pena provarli, perché non riesci a distinguerli guardando la sbarra. In entrambi i casi il monitor seriale stampa `A car: barrier up`, quindi il programma ha fatto il suo lavoro e il problema è nel cablaggio. È una buona cosa da controllare per prima la prossima volta che un servo vero non si muove.

## Aggiungi un cicalino

Volevamo che il parcheggio protestasse quando è pieno, così abbiamo chiesto all'assistente di Velxio. È un agente AI che può modificare il circuito oltre al codice. Abbiamo scritto questo:

```text
Add a buzzer on pin A0 that gives two short beeps when the lot is full
and a car is waiting at the barrier.
```

![Velxio dopo la richiesta: il parcheggio nel 3D World con un cicalino sulla breadboard, il circuito con un nuovo filo su A0 e l'assistente che spiega come ha testato i bip](/blog/blog-shots/projects/smart-parking-3d/assistant.webp)

Ha messo un cicalino sulla tela, l'ha collegato, ha modificato lo sketch e poi ha simulato un parcheggio pieno impostando i sensori, per verificare che il cicalino si accendesse e si spegnesse. Nell'immagine si vede anche il nuovo componente sulla breadboard del modello.

Se vuoi chiedere qualcos'altro, apri il pannello dell'assistente nell'editor, scegli **Auto** nella casella del messaggio e descrivilo con parole tue. **Auto** è incluso nel piano Maker e superiori. Con un account gratuito, **Ask** spiega il circuito e il codice, mentre **Plan** ti dà i passi da fare da solo. Puoi anche [collegare Claude o Codex a Velxio](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects) con il piano Pro.

Puoi chiedergli anche un modello intero. Ci piacerebbe vedere questo usato per progetti scolastici e universitari: descrivi il plastico che hai in mente, come un garage, una serra o un passaggio a livello, e l'assistente costruisce un 3D World attorno al tuo circuito. Puoi mostrare come funziona in classe prima di tagliare il primo pezzo di cartone, e avrai già il cablaggio e il codice quando lo farai.

Una bella modifica da fare a mano è impostare `CLEAR` a 0 e osservare il display. Un'altra è un LED per ogni posto, così che gli automobilisti possano vedere dall'ingresso quale è libero.

## Se lo costruisci per davvero

- Se l'Arduino si riavvia quando il braccio si muove, il servo assorbe troppa corrente. Dagli un'alimentazione a 5 V separata e unisci le due masse.
- Se l'LCD si illumina ma non mostra nulla, controlla il suo indirizzo. Molti moduli I2C usano 0x27 e altri 0x3F.
- Le auto vere sono curve e rimandano parte del suono altrove, quindi le letture saranno peggiori rispetto alla simulazione. Testa ogni sensore al suo posto prima di prendere la colla.
