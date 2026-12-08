---
author: Velxio
pubDatetime: 2026-12-07T21:00:00Z
title: "Un line follower e un risolutore di labirinti, con il loro firmware reale in un Mondo 3D"
translationKey: line-follower-and-maze-robots-3d-world
featured: true
draft: false
tags:
  - robot
  - esp32-s3
  - dfrobot
  - sensori
  - simulazione
  - arduino
ogImage: "/blog/blog-shots/projects/robots-3d-world/card-wide.webp"
description: "Questo articolo presenta due robot su una DFRobot Romeo ESP32-S3 che girano nel Mondo 3D di Velxio: un line follower a quattro ruote che si ferma davanti agli ostacoli, e un robot a due ruote che trova il centro di un labirinto con la regola della mano sinistra. Come sono collegati il circuito e la scena 3D, come ogni robot percepisce e decide, il codice che c'è dietro, e come eseguire entrambi nel browser."
---

<video src="/blog/blog-shots/projects/robots-3d-world/line-stack.mp4" poster="/blog/blog-shots/projects/robots-3d-world/line-stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="Una sola simulazione vista due volte. In alto, il Mondo 3D: un robot a quattro ruote segue un anello nastro adesivo nero, una scatola arancione appare sul rettilineo opposto e il robot si ferma davanti a essa, poi riparte quando la scatola scompare. In basso, lo stesso momento sul circuito: la scheda Romeo ESP32-S3 con i suoi quattro motori con riduttore, le cui letture di rpm scendono a zero mentre il robot attende, e il monitor seriale, dove il firmware stampa i suoi sensori di linea e una distanza che scende a 9 cm" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Il video qui sopra è una sola simulazione, vista da due lati. In basso c'è un circuito nell'editor di Velxio: una scheda DFRobot Romeo ESP32-S3, quattro motori con riduttore, tre sensori di linea e un sensore a ultrasuoni, con il monitor seriale accanto. In alto c'è il **Mondo 3D** di quel circuito: il robot che produrrebbe, su un tappetino con un anello nastro adesivo. Premi **Run** e il firmware sull'ESP32-S3 emulato aziona i motori sulla tela, i motori azionano le ruote nel Mondo, e il Mondo dice ai sensori sulla tela cosa vedono. Quando una scatola appare davanti al robot, il sensore a ultrasuoni la rileva, il firmware ferma i motori, e il monitor seriale mostra la distanza che scende a 9 cm.

Il firmware è un normale sketch Arduino per la scheda reale. Nulla in esso sa che il robot è simulato. Questo articolo esamina due robot che funzionano così, entrambi nella galleria di esempi di Velxio:

| Robot | Cosa fa | Componenti | Aprilo |
|---|---|---|---|
| Line follower Romeo ESP32-S3 | Segue un anello nastro adesivo e si ferma davanti agli ostacoli | 4 motori con riduttore, 3 sensori di linea Gravity, un sensore a ultrasuoni URM09 | [velxio.dev/example/dfrobot-romeo-esp32s3-line-robot-3d](https://velxio.dev/example/dfrobot-romeo-esp32s3-line-robot-3d?utm_source=blog&utm_campaign=robots-3d-world) |
| Risolutore di labirinti Romeo ESP32-S3 | Trova il centro di un labirinto 5 x 5 con la regola della mano sinistra | 2 motori DC, un URM09 su un servo, un sensore di linea, un LED | [velxio.dev/example/dfrobot-romeo-esp32s3-maze-3d](https://velxio.dev/example/dfrobot-romeo-esp32s3-maze-3d?utm_source=blog&utm_campaign=robots-3d-world) |

## Indice

## Come eseguirli

1. Apri uno dei due esempi dalla tabella. Lo sketch, il circuito e il Mondo si caricano insieme.
2. Premi **Run**. Velxio compila lo sketch per l'ESP32-S3 e lo avvia. La prima compilazione di uno sketch può richiedere fino a un minuto; dopo di che proviene dalla cache di build.
3. L'area dell'editor passa al Mondo, con il circuito ancora accanto. Guarda i motori girare sulla tela mentre il robot si muove.
4. Apri il monitor **Serial** per leggere cosa stampa il firmware: i sensori di linea e la distanza per il line follower, una riga per cella per il risolutore di labirinti.
5. Usa i controlli del Mondo: **Camera** per orbitare, seguire il robot o guardare dall'alto, il pulsante a schermo intero per dare al Mondo tutta la finestra, e, sul line follower, **Obstacle** per far cadere una scatola sul percorso.

Puoi eseguire entrambi senza hardware e senza effettuare l'accesso.

## Come sono collegati il circuito e il Mondo

Il circuito e il Mondo sono due metà di un'unica simulazione, unite dai componenti sulla tela.

![Il ciclo tra il firmware e il Mondo: l'ESP32-S3 emulato esegue il firmware e imposta i suoi pin; Velxio legge la potenza di ciascun motore e l'angolo di ciascun servo e li invia al Mondo; il Mondo muove il robot e misura la scena, il pavimento sotto ciascun sensore di linea e la parete più vicina davanti al sensore di distanza; Velxio scrive quelle letture nei componenti sensore, e il firmware le legge con digitalRead e pulseIn](/blog/blog-shots/projects/robots-3d-world/world-loop.svg)

1. **Il firmware imposta i pin.** Sulla Romeo ESP32-S3 ogni motore ha un driver DRV8876 sulla scheda: un pin imposta la direzione, un pin PWM imposta la velocità.
2. **Velxio legge i motori.** Calcola la potenza di ciascun motore, da -1 a 1, attraverso qualunque cosa stia tra il pin e il motore: un driver integrato qui, un L293D o un transistor in altri circuiti. Lo stesso vale per l'angolo di un servo.
3. **Il Mondo muove il robot.** Le ruote di ciascun lato seguono la potenza dei motori di quel lato, con un po' di inerzia e una piccola zona morta, e il robot si ferma contro pareti e scatole.
4. **Il Mondo misura la scena.** Campiona il pavimento sotto ciascun sensore di linea e lancia raggi dal sensore a ultrasuoni verso l'ostacolo più vicino.
5. **Velxio scrive le letture nei componenti sensore,** e il firmware le legge alla sua successiva `digitalRead()` o `pulseIn()`, come leggerebbe il sensore reale.

Questo avviene circa 125 volte per secondo simulato. Il Mondo funziona sull'orologio simulato della scheda, non sull'orologio al tuo muro: se il tuo computer esegue la simulazione a metà velocità, anche il robot si muove a metà velocità, e il suo movimento concorda comunque con il `millis()` del firmware.

## Il line follower

Il primo robot è un'auto a quattro ruote nello stile di un kit DFRobot 4WD. Il Romeo ESP32-S3 ha quattro driver per motori sulla scheda, quindi il cablaggio è breve:

| Componente | Romeo ESP32-S3 |
|---|---|
| Motori con riduttore anteriore sinistro, anteriore destro, posteriore sinistro, posteriore destro (50:1) | M1, M2, M3, M4 |
| Sensori di linea Gravity SEN0017, sinistro, centrale e destro | GPIO 4, 5, 6 |
| Sensore a ultrasuoni Gravity URM09 (SEN0388), modalità Trig | GPIO 16 |

Il Mondo è un tappeto di 2,4 x 1,6 m con un anello di nastro nero da 22 mm lungo 2,1 x 0,9 m. I tre sensori di linea sono distanziati di 18 mm lungo il paraurti anteriore, quindi su un rettilineo quello centrale è sopra il nastro e i due esterni sono sul bianco.

<video src="/blog/blog-shots/projects/robots-3d-world/line-follow.mp4" poster="/blog/blog-shots/projects/robots-3d-world/line-follow-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="La telecamera follow del Mondo dietro il robot a quattro ruote: percorre il nastro nero, affronta una curva e il cono azzurro del suo sensore a ultrasuoni spazza davanti a sé" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

### Come decide

Ogni sensore legge LOW sopra il nastro nero e HIGH sopra il tappeto bianco. Lo sketch trasforma le tre letture in una delle cinque mosse:

| Sinistro | Centrale | Destro | Cosa fa il robot |
|---|---|---|---|
| qualsiasi | qualsiasi | qualsiasi | Se l'URM09 legge meno di 15 cm: fermati e attendi |
| nero | qualsiasi | bianco | Gira a sinistra: ruote sinistre a 40, ruote destre a 170 |
| bianco | qualsiasi | nero | Gira a destra: ruote sinistre a 170, ruote destre a 40 |
| altro | nero | altro | Dritto a 150 su entrambi i lati |
| nessun nastro sotto il centro o un lato | | | Perso: ruota verso il lato dell'ultima curva |

Le velocità sono valori PWM su 255. Questo è il loop che lo fa, così com'è nell'esempio:

```cpp
void loop() {
  if (millis() - lastPing >= 50) { lastPing = millis(); cm = readCm(); }

  bool L = digitalRead(LINE_L) == LOW;
  bool C = digitalRead(LINE_C) == LOW;
  bool R = digitalRead(LINE_R) == LOW;

  if (cm < STOP_CM) {
    drive(0, 0);                                   // something ahead: wait
  } else if (L && !R) {
    drive(TURN_SLOW, TURN_FAST); lastTurn = -1;    // tape on the left
  } else if (R && !L) {
    drive(TURN_FAST, TURN_SLOW); lastTurn = +1;    // tape on the right
  } else if (C) {
    drive(CRUISE, CRUISE);                         // centred
  } else if (lastTurn < 0) {
    drive(-80, 150);                               // lost: search left
  } else {
    drive(150, -80);                               // lost: search right
  }

  if (millis() - lastPrint >= 500) {
    lastPrint = millis();
    Serial.printf("line %d%d%d  distance %.0f cm\n", L, C, R, cm);
  }
  delay(2);
}
```

`drive(left, right)` imposta insieme i due motori di ciascun lato: il pin di direzione dal segno, il duty PWM dall'ampiezza. Il robot gira come un carro armato, facendo andare un lato più veloce dell'altro.

### Fermarsi davanti a un ostacolo

L'URM09 in modalità Trig usa un solo pin in entrambe le direzioni: lo sketch invia un impulso di 10 µs, trasforma il pin in un ingresso e misura il tempo dell'eco. La distanza in centimetri è il tempo dell'eco in microsecondi diviso per 58.

```cpp
float readCm() {
  pinMode(URM09, OUTPUT);
  digitalWrite(URM09, LOW);  delayMicroseconds(2);
  digitalWrite(URM09, HIGH); delayMicroseconds(10);
  digitalWrite(URM09, LOW);
  pinMode(URM09, INPUT);
  unsigned long us = pulseIn(URM09, HIGH, 40000);
  return us == 0 ? 500 : us / 58.0;
}
```

Nel Mondo, il fascio del sensore è un ventaglio di cinque raggi, distanziati di 6 gradi, e la lettura è la cosa più vicina che colpiscono. Premi **Obstacle** e una scatola cade sul rettilineo opposto. Il firmware decide a 15 cm, ma il robot si ferma a 8-11 cm dalla scatola: invia un ping ogni 50 ms e i motori continuano per un momento dopo che la velocità scende a zero, come su un robot reale. Nel video all'inizio di questo articolo, il monitor seriale mostra la lettura che si stabilizza tra 9 e 10 cm. Premi di nuovo **Obstacle** e il robot riparte.

Un giro dell'anello richiede circa 16 secondi di tempo simulato e il robot non si allontana mai più di 8 mm dal centro del nastro.

## Il risolutore di labirinti

Il secondo robot è un'auto a due ruote con un sensore a ultrasuoni su un servo. Il suo compito è trovare il centro di un labirinto che non ha mai visto.

<video src="/blog/blog-shots/projects/robots-3d-world/maze-stack.mp4" poster="/blog/blog-shots/projects/robots-3d-world/maze-stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="Il risolutore di labirinti a tre volte la velocità reale. In alto, il labirinto visto dall'alto: il robot blu si ferma in ogni cella, il fascio del suo sonar ruota a sinistra, davanti e a destra, e si fa strada dall'angolo al tappetino verde al centro. In basso, il circuito: la Romeo ESP32-S3, i due motori, il servo che ruota l'URM09 e il LED che si accende quando il robot raggiunge l'obiettivo, con il monitor seriale che stampa una riga per cella" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Il video va a tre volte la velocità reale. Il labirinto ha 5 x 5 celle da 30 cm, con pareti alte 10 cm. Il robot parte dall'angolo sud-ovest, rivolto a nord. L'obiettivo è la cella centrale, contrassegnata da un tappetino di nastro verde scuro sul pavimento.

| Componente | Romeo ESP32-S3 |
|---|---|
| Motori DC sinistro e destro | M1 e M2, modalità PH/EN (jumper PMODE inserito) |
| Sensore a ultrasuoni Gravity URM09, modalità Trig | GPIO 16 |
| Servo che ruota l'URM09 | GPIO 38, alimentato dal connettore 5 V |
| Line tracker Gravity, sotto il muso | GPIO 4, LOW sul nastro |
| LED verde con resistenza da 220 ohm | GPIO 5, acceso nell'obiettivo |

### La regola della mano sinistra

Il robot tiene una parete alla sua sinistra. In ogni cella si ferma e guarda: prima a sinistra, poi davanti, poi a destra, solo quanto basta. Prende la prima via libera, in quest'ordine, e torna indietro solo quando tutte e tre sono chiuse.

![Il labirinto dell'esempio visto dall'alto con il percorso del robot: dalla partenza nell'angolo sud-ovest segue la parete alla sua sinistra attraverso 22 celle, tornando indietro a due vicoli ciechi, fino al tappetino obiettivo nella cella centrale](/blog/blog-shots/projects/robots-3d-world/maze-path.svg)

La regola funziona perché questo labirinto ha esattamente un percorso tra due celle qualsiasi. Tutte le sue pareti formano quindi un unico pezzo connesso con la parete esterna, e un robot che tiene la mano su quel pezzo visita ogni cella a turno, compresa quella centrale. Qui ci arriva dopo 22 celle e due vicoli ciechi, in circa 51 secondi di tempo simulato. Due cose la mandano in crisi, ed entrambe vale la pena provarle: togli una parete in modo che il labirinto abbia un anello, e il robot può girare all'infinito; togli il tappetino di nastro, e non saprà mai di essere arrivato.

Il firmware stampa una riga per cella, con ciò che ha misurato e ciò che ha scelto:

```text
cell 0,0 facing N: left wall (13.2 cm) ahead open (35.2 cm) -> ahead
cell 0,1 facing N: left wall (13.2 cm) ahead wall (6.0 cm) right open (43.2 cm) -> right
cell 1,1 facing E: left open (27.0 cm) -> left
cell 1,2 facing N: left wall (16.2 cm) ahead open (35.9 cm) -> ahead
...
cell 4,4 facing N: left wall (15.5 cm) ahead wall (4.6 cm) right wall (10.9 cm) -> back
...
cell 3,2 facing W: left wall (13.9 cm) ahead open (35.3 cm) -> ahead
In the goal: cell 2,2 after 51.0 s and 22 cells
```

Una parete conta come chiusa quando la lettura è inferiore a 22 cm. Dal centro di una cella, una parete accanto al robot legge circa 13 cm e una parete davanti circa 5 cm.

### Guardare con un solo sensore

<video src="/blog/blog-shots/projects/robots-3d-world/maze-follow.mp4" poster="/blog/blog-shots/projects/robots-3d-world/maze-follow-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="La telecamera follow del Mondo dietro il robot del labirinto: si ferma in una cella, il fascio azzurro del suo sensore a ultrasuoni oscilla verso la parete sinistra, poi davanti, e il robot gira e guida nella cella successiva" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Un solo sensore su un servo va letto con attenzione, perché una lettura presa mentre il servo sta ancora girando misura la parete sbagliata. Lo sketch accetta una lettura solo quando valgono tre condizioni:

- il servo ha avuto il tempo di arrivare (lo sketch prevede 600 gradi al secondo) e altri 0,12 s per assestarsi;
- il ping che l'ha prodotta è stato inviato dopo;
- concorda con la lettura precedente entro 0,3 cm.

L'eco è cronometrato da un interrupt invece che con `pulseIn()`, così il loop non lo aspetta mai:

```cpp
void IRAM_ATTR onEcho() {
  if (digitalRead(SONAR)) echoRise = micros();
  else if (echoRise) { echoUs = micros() - echoRise; echoDone = true; }
}
```

Anche il servo non richiede librerie: lo sketch lo pilota dalla periferica LEDC dell'ESP32-S3 a 50 Hz, con un impulso da 544 a 2400 µs per 0 a 180 gradi.

### Muoversi senza encoder

Il robot non ha encoder sulle ruote né giroscopio. Si sposta di una cella, o gira di un quarto, in base alla potenza che dà ai motori: sa che la potenza massima è 0,553 m/s (ruote da 66 mm a 160 rpm), quindi somma potenza per velocità per tempo finché non ha coperto 30 cm o girato di 90 gradi, aumentando e diminuendo la potenza gradualmente per non superare il bersaglio.

La navigazione a stima come questa va alla deriva, quindi il robot si corregge sulle pareti che legge mentre è fermo:

- una parete davanti dice quanto avanti nella cella si è fermato: prima di girare, avanza o indietreggia lentamente fino al centro;
- una parete accanto dice quanto è lontano dal centro del corridoio;
- la parete sinistra letta prima e dopo uno spostamento rettilineo dice di quanto è cambiata la sua direzione lungo il percorso.

Ogni correzione viene incorporata nel movimento successivo.

## Altri robot nella galleria

Lo stesso Mondo pilota altri robot. Apri la galleria e filtra per **3D World** per vederli tutti; questi sono quelli che seguono linee o evitano ostacoli:

| Esempio | Scheda | Cosa mostra |
|---|---|---|
| [Line follower 2WD Arduino Uno](https://velxio.dev/example/uno-l293d-line-follower-3d?utm_source=blog&utm_campaign=robots-3d-world) | Arduino Uno | Un driver L293D, due motori DC e tre line tracker |
| [Due line follower ESP32 in gara](https://velxio.dev/example/esp32-line-race-3d?utm_source=blog&utm_campaign=robots-3d-world) | 2 x ESP32 | Due schede con il proprio firmware su un'unica pista, giri cronometrati sull'orologio di ciascuna scheda |
| [Evita-ostacoli ESP32](https://velxio.dev/example/esp32-obstacle-avoider-3d?utm_source=blog&utm_campaign=robots-3d-world) | ESP32 | Un HC-SR04 che fa indietreggiare e girare il robot sotto i 25 cm |
| [Carro armato Devastator](https://velxio.dev/example/dfrobot-devastator-tank-avoidance?utm_source=blog&utm_campaign=robots-3d-world) | DFRobot Romeo BLE | L'esempio di evitamento di DFRobot, un URM37 su un servo, un'arena con rampe |
| [Line follower Maqueen Lite](https://velxio.dev/example/microbit-v2-maqueen-lite-line-3d?utm_source=blog&utm_campaign=robots-3d-world) | BBC micro:bit V2 su una Maqueen Lite | MicroPython sulla Track Map di DFRobot, niente da cablare |
| [Line follower Maqueen Plus V2](https://velxio.dev/example/microbit-v2-maqueen-plus-v2-line-3d?utm_source=blog&utm_campaign=robots-3d-world) | BBC micro:bit V2 su una Maqueen Plus V2 | Cinque sensori di linea sulla stessa mappa |

## Cosa omette la simulazione

I robot del Mondo sono ideali, e uno reale non lo è:

- **Nessuno slittamento delle ruote e nessun rumore dei sensori.** I due motori di un robot sono uguali, e ciascuno gira in proporzione al proprio PWM. Un motore reale ha bisogno di più potenza per partire, e i due lati differiscono.
- **Il fascio a ultrasuoni è un ventaglio di cinque raggi** entro 12 gradi per lato, non un vero cono con echi da superfici inclinate.
- **Il pavimento è piatto** a parte le rampe che posizioni.

Il firmware non cambia tra il simulatore e il robot sulla tua scrivania, ma i suoi numeri potrebbero. Per il risolutore di labirinti, misura prima `MAX_SPEED` sul tuo robot, poi regola `MIN_DRIVE`, `STALL` e `CREEP`: lo sketch li elenca sotto "What you may tune". Per il line follower, inizia con `CRUISE` e le due velocità di svolta.

Le esecuzioni possono anche differire un po' l'una dall'altra, perché il Mondo riceve il tempo simulato in passi la cui dimensione dipende da quanto velocemente gira il tuo browser. Quando una lettura cade vicino a una soglia, come una parete al limite dei 22 cm usati dal risolutore di labirinti, può pendere da una parte in un'esecuzione e dall'altra in quella successiva, e il robot prende un percorso diverso. La regola della mano sinistra lo porta comunque al centro, come porterebbe un robot reale il cui sensore leggesse una parete in modo un po' diverso.

## Prova adesso

- Sul line follower, cambia `CRUISE` e le velocità di svolta e osserva il robot tagliare o superare le curve. Cambia `STOP_CM`, premi **Obstacle** e guarda dove si ferma.
- Sul risolutore di labirinti, cambia `WALL_CM` o `CRUISE` e leggi il log seriale: mostra ogni parete misurata dal robot e ogni scelta fatta.
- Entrambi i Mondi sono modificabili: puoi spostare la scatola, eliminare una parete del labirinto o aggiungere ostacoli tuoi. Il prossimo articolo spiega come [costruire il tuo Mondo 3D](/blog/posts/build-your-own-3d-world/), per questi robot o per un circuito tuo.
