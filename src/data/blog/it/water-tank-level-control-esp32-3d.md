---
author: Velxio
pubDatetime: 2026-12-30T12:00:00Z
title: "Il pozzo si prosciuga e questo ESP32 salva la propria pompa: un serbatoio d'acqua intelligente in 3D"
translationKey: water-tank-level-control-esp32-3d
featured: false
draft: false
tags:
  - esp32
  - sensori
  - simulazione
  - tutorial
  - arduino
ogImage: "/blog/blog-shots/projects/water-tank-3d/hero.webp"
description: "Un serbatoio d'acqua che si riempie da solo con un ESP32 e ferma la pompa quando il pozzo si prosciuga, senza sensori aggiuntivi. Spieghiamo come se ne accorge, i due livelli che lasciano riposare il motore e come provare tutto con l'acqua in 3D."
---

<video src="/blog/blog-shots/projects/water-tank-3d/code.mp4" poster="/blog/blog-shots/projects/water-tank-3d/code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Una simulazione vista in tre modi. A sinistra, lo sketch nell'editor, che si ferma sulle sue righe chiave: i livelli che avviano e fermano la pompa, la lettura del livello e il controllo che l'acqua salga. In alto a destra, un serbatoio d'acqua trasparente in 3D: una pompa lo riempie con un tubo, un rubinetto lo svuota e il pozzo si prosciuga. Sotto, il circuito: un ESP32, il motore della pompa dietro un transistor, un HC-SR04, tre LED, un pulsante e un cicalino" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Una pompa rimasta senza acqua continua ad andare come se nulla fosse. Si scalda e, se non c'è nessuno nei paraggi a staccare la spina, finisci per comprarne una nuova.

Un semplice serbatoio automatico non risolve questo problema. Misura l'acqua, accende la pompa quando il livello è basso e la spegne quando è alto, e questa è la metà facile. Volevamo che il nostro si accorgesse quando la pompa gira e non arriva acqua, e farlo senza comprare un altro sensore.

Il progetto gira in Velxio, un'app web che simula l'elettronica nel browser. Nel video vedi il suo circuito qui sotto, con un ESP32, un sensore di distanza HC-SR04 e una piccola pompa. Sopra c'è il suo **3D World**, un modello con 0,7 litri d'acqua in un serbatoio trasparente, un pozzo e un rubinetto. Puoi aprire il rubinetto e prosciugare il pozzo quando vuoi.

[Apri il serbatoio d'acqua](https://velxio.dev/example/esp32-water-tank-3d?utm_source=blog&utm_campaign=water-tank-3d) per provarlo. Non serve un account, né un asciugamano.

## Indice

## Prosciuga il pozzo

1. Apri il progetto e premi **Run**, il triangolo verde sulla barra degli strumenti in alto. La prima compilazione per l'ESP32 può richiedere un minuto o più.
2. Il serbatoio parte al 37 %, che è basso, quindi la pompa si avvia da sola. Si ferma al 90 % e il LED blu si accende.
3. Premi **Open the tap** nel World. Il livello scende e sotto il 40 % la pompa riparte.
4. Mentre la pompa è in funzione, premi **Dry the well**. Per qualche secondo sembra non succedere nulla. Poi la pompa si ferma, il LED rosso lampeggia e il cicalino suona.
5. Quando c'è di nuovo acqua, premi il pulsante nel circuito, oppure **Press the button** nel World, per ricominciare.

Questi sono i componenti e i loro pin:

| Componente | Pin ESP32 | Note |
|---|---|---|
| HC-SR04, rivolto verso l'acqua | TRIG 18, ECHO 19 | Alimentato a 3,3 V, così il suo eco è sicuro per l'ESP32 |
| Pompa (motore DC) | 26 | Attraverso una resistenza da 470 ohm e un transistor 2N2222 |
| Diodo 1N4007 | | Ai capi del motore |
| LED rosso, verde e blu | 25, 33, 32 | 220 ohm, 220 ohm e 47 ohm |
| Cicalino | 27 | Di tipo piezoelettrico |
| Pulsante | 23, verso GND | Fa ripartire dopo un allarme |

Se devi comprare il sensore, cerca l'HC-SR04 che funziona da 3 a 5 V. La versione più vecchia richiede 5 V e dovresti aggiungere due resistenze per portare il suo ECHO a 3,3 V per l'ESP32.

## Misurare l'acqua con il suono

Il sensore è sospeso sopra il serbatoio e guarda verso il basso. Si trova a 13 cm dal fondo del serbatoio e consideriamo pieno il livello con 10 cm d'acqua:

```cpp
return constrain(lround((SENSOR_TO_FLOOR - cm) * 100 / FULL_CM), 0, 110);
```

Quei 3 cm d'aria in cima hanno un motivo. Un HC-SR04 non riesce a misurare nulla a meno di 2 cm, quindi non vuoi mai che l'acqua arrivi fino a lui.

## Lascia riposare la pompa

Diciamo che vuoi il serbatoio all'80 %. Con un solo limite, la pompa parte al 79, si ferma all'80 e riparte con la prima increspatura. I motori non lo sopportano affatto.

La risposta abituale è usare due limiti, cosa nota come isteresi:

```cpp
const int START_FILL = 40;                 // %: under this the pump starts
const int STOP_FILL = 90;                  // %: over this it stops
```

Sotto il 40 % la pompa parte e continua fino al 90. In qualsiasi punto intermedio, prosegue con quello che stava facendo.

## Accorgersi che non arriva acqua

Potresti aggiungere un sensore di flusso. Ma nel progetto c'è già qualcosa che può dirtelo: se la pompa è in funzione, il livello deve salire. Così lo sketch controlla esattamente questo.

```cpp
void checkThatItRises() {
  if (millis() - checkedAt < MUST_RISE_IN) return;
  if (level < levelBefore + MUST_RISE) {
    go(ALARM, "the pump runs and no water comes. ALARM: look at the well, then press the button");
    return;
  }
  levelBefore = level;                     // it rises: look again in a while
  checkedAt = millis();
}
```

Dopo ogni 4 secondi di pompaggio, il livello deve essere almeno il 3 % più alto di prima. Se non lo è, la pompa si ferma e aspetta che una persona prema il pulsante. Non riprova da sola, perché l'ESP32 non può sapere se il pozzo si è riempito o se il tubo è steso sul pavimento della cucina.

Quello che ci piace di questo controllo è quanto copre. Un pozzo vuoto, un tubo allentato, un motore bruciato e un transistor guasto finiscono tutti allo stesso modo, con una pompa che dovrebbe girare e un livello che non si muove.

<video src="/blog/blog-shots/projects/water-tank-3d/scene.mp4" poster="/blog/blog-shots/projects/water-tank-3d/scene-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="Il serbatoio d'acqua da vicino: la pompa lo riempie, il rubinetto si apre e l'acqua torna nel pozzo, poi il pozzo è a secco e il LED rosso lampeggia" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

## Il filo allentato che allaga la cucina

C'è una trappola in `pulseIn()`, la funzione che misura il tempo dell'eco. Quando non torna nessun eco, restituisce 0. A seconda di come fai i calcoli dopo, un sensore scollegato può sembrare un serbatoio vuoto, e allora la pompa gira finché qualcuno non mette i piedi nell'acqua.

Questo sketch tratta un eco mancante come "non lo so". Fa lo stesso con una distanza maggiore della profondità del serbatoio, perché là dentro nulla può essere più lontano del fondo:

```cpp
if (us == 0 || cm > SENSOR_TO_FLOOR + 2) return -1;
```

Un eco perso è normale, quindi mantiene l'ultimo livello valido. Dopo cinque di fila fa scattare l'allarme.

## Il transistor e il suo diodo

Un pin dell'ESP32 fornisce qualche milliampere, e una pompa ne vuole molti di più. Per questo il pin pilota solo la base di un 2N2222, attraverso una resistenza da 470 ohm, e il transistor commuta il motore.

Il diodo serve per il momento in cui il motore si ferma. Il suo avvolgimento continua a spingere corrente per un istante e, senza una via d'uscita, quella corrente finisce per danneggiare il transistor. L'1N4007 gli offre un percorso. Montalo con la fascia verso il lato positivo.

Dai un'occhiata al datasheet del tuo transistor prima di saldarlo. Il P2N2222A e il comune 2N2222A hanno lo stesso contenitore, con emettitore e collettore scambiati.

## Rompilo prima che lo faccia quello vero

Ferma la simulazione, elimina uno di questi fili sulla tela e premi di nuovo **Run**:

| Togli | Cosa succede |
|---|---|
| Il filo dalla resistenza da 470 ohm alla base | La pompa resta ferma, il livello non sale e l'allarme suona |
| Il filo di alimentazione della pompa | Lo stesso allarme, da un altro guasto |
| Il filo ECHO del sensore, pin 19 | L'allarme suona e la pompa non gira alla cieca |

## Aggiungi uno schermo

Un LED che lampeggia ti dice che qualcosa non va, ma non molto di più. Abbiamo chiesto all'assistente di Velxio, un agente AI che lavora sul tuo progetto aperto, un piccolo display:

```text
Add an OLED screen on SDA 21 and SCL 22 that shows the water level in percent,
a bar, and the word ALARM when the pump has stopped by itself.
```

![Velxio dopo la richiesta: il serbatoio d'acqua nel 3D World con un piccolo schermo OLED accanto alla scheda, il circuito e l'assistente con le righe che la scheda reale dovrebbe stampare](/blog/blog-shots/projects/water-tank-3d/assistant.webp)

Ha aggiunto l'OLED al circuito, l'ha collegato, ha scritto il codice e poi ha lasciato prosciugare la pompa per assicurarsi che la parola ALARM comparisse davvero. Lo schermo è apparso anche sul tavolo del modello 3D, accanto alla scheda, cosa che non avevamo chiesto.

Per chiedere le tue modifiche, apri il pannello dell'assistente nell'editor e scegli **Auto** nella casella del messaggio. **Auto** fa parte del piano Maker e superiori. Un account gratuito ha **Ask**, che spiega il progetto, e **Plan**, che ti dà i passi da fare a mano. Se lavori con Claude o Codex, il piano Pro ti permette di [collegarli a Velxio](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects).

Se ti serve un modello per una classe, una fiera della scienza o un compito universitario, questo è una buona base. L'assistente sa costruire anche i 3D World, quindi puoi chiedere un secondo serbatoio o un'installazione diversa attorno al tuo circuito.

Qualcosa da provare per conto tuo: imposta `STOP_FILL` a 41, apri il rubinetto e conta quante volte parte la pompa in un minuto. Capirai perché i due limiti sono così distanti. E visto che l'ESP32 ha il Wi-Fi, un buon passo successivo è inviare l'allarme al telefono via MQTT.

## Se lo costruisci per davvero

- La nostra pompa è circa due volte più veloce di una piccola pompa reale e aggiunge il 9 % del serbatoio ogni secondo. Con una pompa più lenta o un serbatoio più grande, alza `MUST_RISE_IN` finché un riempimento normale non fa scattare l'allarme.
- Tieni il sensore lontano dal tubo. Le onde e la schiuma disperdono il suono.
- Metti la scheda e tutti i collegamenti più in alto di quanto l'acqua possa mai arrivare.
- Se l'ESP32 si riavvia quando parte la pompa, dai alla pompa un'alimentazione a 5 V separata e unisci le due masse.
