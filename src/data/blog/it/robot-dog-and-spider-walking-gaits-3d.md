---
author: Velxio
pubDatetime: 2026-12-31T12:00:00Z
title: "Un numero sbagliato e questo ragno robot perde l'equilibrio: come camminano i robot a quattro zampe"
translationKey: robot-dog-and-spider-walking-gaits-3d
featured: false
draft: false
tags:
  - robot
  - esp32
  - servo
  - simulazione
  - arduino
ogImage: "/blog/blog-shots/projects/walking-robots-3d/hero.webp"
description: "Un ragno robot con otto servo e un cane robot con dodici, entrambi su ESP32. Spieghiamo come mantengono l'equilibrio mentre camminano, cosa è successo quando abbiamo provato a farli cadere e come ripeterlo in una simulazione 3D."
---

<video src="/blog/blog-shots/projects/walking-robots-3d/compare.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/compare-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="510" aria-label="Due copie dello stesso ragno robot bianco camminano fianco a fianco. Quello a sinistra procede costante; quello a destra, con un angolo cambiato, resta indietro, e il punto che segna il suo centro di massa diventa giallo al bordo dei suoi piedi" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Questi due ragni eseguono lo stesso sketch, e solo un numero è diverso. L'angolo del servo chiamato `MID` è 114 in quello a sinistra e 130 in quello a destra. Basta questo a rovinarne la camminata: si dondola indietro a ogni passo, trascina i piedi e resta indietro. Dopo 17 secondi, il primo ha camminato per 41 cm e l'altro per 27.

Abbiamo fatto questo clip dopo una piccola figuraccia. Il nostro piano per questo articolo era prendere un cane robot, cambiare un valore nella sua camminata e filmarlo mentre cadeva. Abbiamo provato con diversi valori, e il cane si è rifiutato di cadere. È stato il ragno a darci il video. Ne parliamo più avanti, perché il motivo è interessante.

Entrambi i robot sono progetti in Velxio, un'app web che simula l'elettronica nel browser. Ognuno ha un ESP32 e i suoi servo nel circuito, e un **3D World** accanto dove il robot si muove secondo gli angoli che lo sketch scrive:

| Robot | Servo | Come ragiona lo sketch | Aprilo |
|---|---|---|---|
| Ragno | 8, due in ogni zampa | In angoli dei servo, da una lista corta | [Apri il ragno robot](https://velxio.dev/example/esp32-quadruped-spider-3d?utm_source=blog&utm_campaign=walking-3d) |
| Cane | 12, tre in ogni zampa | In posizioni dei piedi, con cinematica inversa | [Apri il cane robot](https://velxio.dev/example/esp32-quadruped-dog-3d?utm_source=blog&utm_campaign=walking-3d) |

Puoi eseguirli entrambi senza account. Nascono da un nostro vecchio desiderio, un posto nel browser dove puoi lavorare sul circuito di un robot e sul suo corpo allo stesso tempo. Velxio già eseguiva le schede, e i 3D World aggiungono il corpo. Può essere un robot che progetti tu, come il ragno, o uno che esiste già. La galleria ha anche diversi [robot che puoi comprare](https://velxio.dev/robot-simulator?utm_source=blog&utm_campaign=walking-3d), così puoi scrivere il codice prima che arrivi il pacco.

## Indice

## Falli camminare

1. Apri uno dei robot dalla tabella e premi **Run**, il triangolo verde sulla barra degli strumenti in alto. La prima compilazione per l'ESP32 può richiedere un minuto o più.
2. Nel pannello in alto a destra del World, attiva **Balance**. Vedrai un punto per il centro di massa e delle linee tra i piedi che sono a terra. Tienilo attivo, visto che il resto dell'articolo parla di quel punto.
3. Trascina **Take apart** per aprire il robot e vedere quale servo muove cosa.

## Tre piedi a terra

Spingi una sedia finché non sta su tre gambe. Resta in piedi finché il peso è da qualche parte sopra quelle tre. È tutto qui il modo in cui camminano questi robot, che si chiama andatura strisciante e assomiglia molto a un gatto che si avvicina di soppiatto a qualcosa.

Se sollevi un piede che sta portando il peso, il robot ci cade sopra. Quindi la camminata va avanti e indietro tra due mosse:

- **Spostamento:** i quattro piedi restano a terra e il corpo si sposta sopra tre di essi.
- **Passo:** il piede libero va su, avanti e giù, mentre il corpo aspetta.

È lento, ma potresti fermarlo in qualsiasi momento e il robot resterebbe in piedi. Un cane che trotta o corre non può farlo.

## Il ragno e i suoi cinque angoli

<video src="/blog/blog-shots/projects/walking-robots-3d/spider-code.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/spider-code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Una simulazione vista in tre modi. A sinistra, lo sketch del ragno nell'editor, fermo sui tre angoli dell'anca e su walk(), le sei righe di un passo. In alto a destra, il ragno robot striscia su un pavimento a piastrelle, una zampa per aria alla volta. Sotto, il circuito: un ESP32 e gli otto servo, che girano al passo con il robot" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Ogni zampa del ragno ha due servo. Uno fa oscillare la zampa sopra il terreno e l'altro solleva il piede. La cosa bella è che il primo servo usa solo tre posizioni, e il secondo solo due:

```cpp
const int DIAG = 90, MID = 114, SIDE = 135;
const int DOWN = 111, UP = 136;
```

E con quei cinque numeri puoi scrivere l'intera camminata in sei righe:

```cpp
void walk() {
  stepLeg(RL, SIDE);
  stepLeg(FL, DIAG);
  push(MID, SIDE, MID, DIAG);
  stepLeg(RR, SIDE);
  stepLeg(FR, DIAG);
  push(SIDE, MID, DIAG, MID);
}
```

`FL`, `FR`, `RL` e `RR` sono le zampe anteriore sinistra, anteriore destra, posteriore sinistra e posteriore destra. `stepLeg()` solleva un piede, fa oscillare la zampa e lo appoggia di nuovo. `push()` muove le quattro anche insieme con tutti i piedi a terra, ed è lì che il ragno avanza davvero, circa 4 cm per ciclo.

Tra un ciclo e l'altro guarda avanti con un HC-SR04. Se c'è qualcosa a 20 cm o meno, gira a sinistra: le zampe destre camminano avanti e quelle sinistre indietro.

È un buon modo per scrivere la tua prima andatura, perché puoi leggerla e regolarla a mano. Il prezzo è che i piedi si muovono in archi attorno alle anche, quindi strisciano sempre un po' sul pavimento.

## Il cane ragiona sui suoi piedi

<video src="/blog/blog-shots/projects/walking-robots-3d/dog-code.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/dog-code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Una simulazione vista in tre modi. A sinistra, lo sketch del cane nell'editor, fermo sulla cinematica inversa di una zampa e su SWAY, l'inclinazione del corpo. In alto a destra, il 3D World: un cane robot bianco e arancione solleva un piede alla volta e si inclina sopra gli altri tre. Sotto, il circuito: un ESP32 e i dodici servo delle sue zampe" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Il cane ha tre servo per zampa, dodici in totale. Scegliere dodici angoli a mano per ogni momento della camminata richiederebbe un'eternità. Il suo sketch fa il contrario: decide dove deve stare ogni piede, e poi calcola gli angoli che ce lo portano. Si chiama cinematica inversa, e sembra peggio di quanto sia.

La coscia e la parte inferiore della zampa misurano 50 mm ciascuna. Traccia una linea dall'anca al piede e hai un triangolo con tre lati noti. Il teorema del coseno ti dà l'angolo del ginocchio, e poi ruoti la coscia finché la zampa non punta al piede:

```cpp
float c = (px * px + h * h - THIGH_LEN * THIGH_LEN - SHANK_LEN * SHANK_LEN) / (2 * THIGH_LEN * SHANK_LEN);
c = constrain(c, -1.0f, 1.0f);
float knee = -acosf(c);
float thigh = atan2f(-px, h) - atan2f(SHANK_LEN * sinf(knee), THIGH_LEN + SHANK_LEN * cosf(knee));
```

`px` è quanto il piede è avanti rispetto all'anca e `h` è quanto è sotto. Non togliere il `constrain()`. Se chiedi un punto che la zampa non può raggiungere, `acosf()` riceve un numero maggiore di 1 e restituisce qualcosa che non è un numero, e un servo non sa cosa farsene.

Una volta che quella parte funziona, la camminata è scritta in millimetri:

| Costante | Valore | Significato |
|---|---|---|
| `ADVANCE` | 25 mm | Quanto va avanti il corpo a ogni inclinazione |
| `SWAY` | 13 mm | Quanto si inclina prima di lato |
| `LIFT` | 15 mm | Quanto in alto va un piede |
| `HALF_MS` | 800 ms | Un'inclinazione e i passi delle due zampe su un lato |

Con questi valori il cane cammina a circa 3 cm al secondo. Fa il giro di un quadrato di 45 cm e gira sul posto a ogni angolo. La svolta è la stessa camminata, con i piedi posizionati su un cerchio attorno al corpo.

## Il cane che non voleva cadere

Torniamo al nostro esperimento fallito. `SWAY` è quanto il cane si inclina di lato prima di sollevare una zampa, ed è 13 mm. Ci aspettavamo che cadesse con 3, quindi abbiamo provato 3, poi 0 e poi un numero negativo, che lo fa inclinare dal lato sbagliato. Ha continuato a camminare.

Quello che è cambiato è il margine, la distanza tra il centro di massa e il bordo del triangolo. Nel punto più stretto, è passato da 16 mm a 10, poi a 8 e poi a 5. Il cane tiene le zampe ben divaricate, e questo è bastato a salvarlo in una simulazione con servo perfetti e un pavimento piatto. Sul tuo tavolo, con servo che cedono un po', quei millimetri sono quelli che ti mancheranno.

Il ragno ha meno margine. Puoi ripetere quello che abbiamo fatto nel primo video: aprilo, cambia `MID` da 114 a 130, attiva **Balance** e premi **Run**. Con 130, le anche non spingono il corpo abbastanza lontano prima che la zampa successiva si sollevi. Il puntino diventa giallo quando raggiunge il bordo del triangolo, il robot si ribalta su quella zampa e le altre scivolano sul pavimento circa tre volte tanto rispetto alla camminata buona.

Quello che ne ricaviamo è di tenere d'occhio il corpo. Il programma gira senza errori in tutti questi casi, e il monitor seriale sembra a posto.

## Saluta prima

Poi volevamo che il ragno fosse un po' più educato, così abbiamo chiesto all'assistente di Velxio. È un agente AI che legge lo sketch del tuo progetto aperto, lo modifica e lo esegue:

```text
Make the spider say hello before it starts to walk: lift the front right leg,
wave it from side to side three times, put it down and then walk as before.
```

![Velxio dopo la richiesta: il ragno che cammina nel 3D World con il triangolo di equilibrio disegnato, il circuito con i suoi servo e l'assistente con le due righe che la scheda reale dovrebbe stampare](/blog/blog-shots/projects/walking-robots-3d/assistant.webp)

Ci ha messo un minuto e mezzo. Il ragno solleva la zampa anteriore destra, saluta tre volte e inizia a camminare. Avevamo anche chiesto di insegnare al cane a sedersi, che è molto più difficile, e lo abbiamo fermato dopo nove minuti mentre stava ancora lavorando alla posa. Se hai in mente una modifica grande, chiedila a piccoli passi.

Può anche costruire il 3D World per un robot tutto tuo, partendo dal tuo circuito, cosa comoda per un progetto scolastico o universitario quando c'è un solo robot reale per tutta la classe.

Lo trovi nel pannello dell'assistente nell'editor. Scegli **Auto** nella casella del messaggio e descrivi il movimento. **Auto** è incluso nel piano Maker e superiori. Con un account gratuito puoi usare **Ask** per farti spiegare il codice e **Plan** per ottenere i passaggi. Con il piano Pro puoi anche [collegare Claude o Codex](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects) al tuo progetto.

## Se ne costruisci uno

- Alimenta i servo separatamente. Entrambi i circuiti usano due celle agli ioni di litio e un convertitore a 5 V. Per i dodici servo del cane, prendi un convertitore che possa erogare 5 A o più e metti 1000 µF sulla sua uscita.
- Misura le tue zampe. `THIGH_LEN`, `SHANK_LEN`, `HIP_X` e `LEG_OUT` devono corrispondere al tuo robot, altrimenti le zampe finiranno da un'altra parte.
- Tieni il robot in aria la prima volta che lo accendi. I servo delle zampe sinistre e destre sono montati come immagini speculari, e se un segno nella tabella `SIGN` è sbagliato, vorrai scoprirlo prima che spinga contro il tavolo.
- Parti più lentamente che nella simulazione. I servo reali arrivano in ritardo, si scaldano e cedono sotto carico.

Se dodici servo sembrano troppi per un primo robot, [Otto cammina con quattro](/blog/posts/otto-biped-robot-3d/).

Il cane è modellato sul Quadruped Robot 9G di lethic, pubblicato su Hackster.io con licenza Apache 2.0. Abbiamo realizzato il corpo del ragno, entrambe le andature e entrambi gli sketch per questi esempi.
