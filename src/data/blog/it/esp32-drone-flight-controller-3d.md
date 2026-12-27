---
author: Velxio
pubDatetime: 2027-01-01T12:00:00Z
title: "Un drone che puoi schiantare tutte le volte che vuoi: l'intero flight controller in un solo sketch ESP32"
translationKey: esp32-drone-flight-controller-3d
featured: false
draft: false
tags:
  - robot
  - esp32
  - sensori
  - dfrobot
  - simulazione
  - arduino
ogImage: "/blog/blog-shots/projects/esp32-drone-3d/hero.webp"
description: "Un quadricottero il cui intero flight controller sta in un solo sketch ESP32, che vola in una stanza simulata. Spieghiamo come trova l'equilibrio, come lavorano insieme i loop di controllo e quali guadagni cambiare quando vuoi vederlo in difficoltà."
---

<video src="/blog/blog-shots/projects/esp32-drone-3d/stack.mp4" poster="/blog/blog-shots/projects/esp32-drone-3d/stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="Una simulazione vista due volte. Sopra, il 3D World: un piccolo quadricottero decolla dalla sua piattaforma e vola lungo le pareti di una stanza con il pavimento in legno. Sotto, il circuito: un ESP32, quattro motori con i loro transistor e diodi, un MPU-6050 e tre sensori a ultrasuoni, con il monitor seriale che stampa altezza, roll e pitch" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Chiunque abbia tarato un piccolo drone conosce la routine. Cambi un numero, carichi la batteria, decolli, sbatti contro qualcosa e vai a cercare un'altra elica. Poi ricominci con un numero leggermente più piccolo.

Questo lo puoi schiantare per tutto il pomeriggio. È un quadricottero con un ESP32 il cui flight controller sta in un solo sketch, e vola in una stanza simulata, così un'idea sbagliata ti costa un clic.

Il progetto gira in Velxio, un'app web che simula l'elettronica nel browser. Sotto, nel video, c'è il circuito: l'ESP32, quattro motori, un sensore di movimento e tre sensori a ultrasuoni. Sopra c'è il suo **3D World**, una stanza di 4 x 3 m. Il World guarda la potenza che riceve ogni motore, calcola come si muoverebbe un drone da 95 g e dice ai sensori cosa misurerebbero. Non aiuta il drone in alcun modo. Se lo sketch sbaglia, va a sbattere contro il muro.

È quello che avevamo in mente quando abbiamo aggiunto il 3D a Velxio. Volevamo fare un passo oltre il circuito e arrivare alla macchina che controlla, comprese quelle costose da rompere. Se studi i sistemi di controllo, un drone come questo ti permette di esercitarti prima di avvicinarti al laboratorio.

[Apri il drone](https://velxio.dev/example/esp32-quadcopter-room-3d?utm_source=blog&utm_campaign=drone-3d) e lascialo volare mentre leggi. Non serve un account.

## Indice

## Decollo

1. Apri il progetto e premi **Run**, il triangolo verde sulla barra degli strumenti in alto. La prima compilazione per l'ESP32 può richiedere un minuto o più.
2. Dopo circa tre secondi partono le eliche. Il drone sale a 90 cm, fa due giri lungo le pareti e atterra sulla sua piattaforma. Poi ricomincia tutto da capo.
3. Nel pannello in alto a destra del World, premi **Gust** per dargli una spinta e vedere come si riprende. **Sensors** disegna i fasci dei tre sensori a ultrasuoni.
4. Se si schianta, premi **Reset drone**.

Questi sono i componenti:

| Componente | Pin ESP32 | Funzione |
|---|---|---|
| Quattro motori DC, ciascuno con un MOSFET 2N7000 e un diodo 1N4007 | 16, 17, 18, 19 | Anteriore sinistro, anteriore destro, posteriore sinistro, posteriore destro |
| DFRobot MPU-6050 (SEN0142) | SDA 21, SCL 22 | Velocità di rotazione e accelerazione |
| Tre DFRobot URM09 (SEN0388) | 25, 26, 27 | Distanza in basso, davanti e a sinistra |

## Cosa fa lo sketch 230 volte al secondo

Un quadricottero cade dal cielo da solo. Per restare su, deve correggere continuamente la propria posizione, e questo sketch lo fa circa 230 volte al secondo. A ogni giro calcola come è inclinato il drone, decide come dovrebbe essere inclinato e imposta i quattro motori.

### Scoprire da che parte è l'alto

Per questo ci sono due sensori, e nessuno dei due basta da solo. Il giroscopio dice quanto velocemente sta ruotando il drone. Sommandolo si ottiene l'angolo, ma si sommano anche i piccoli errori, e dopo un po' il valore è sbagliato. L'accelerometro sente la gravità, quindi sa dov'è il basso, finché il drone non accelera e sente anche quella.

Insieme funzionano bene. Lo sketch segue il giroscopio e lascia che l'accelerometro lo corregga un pochino ogni volta:

```cpp
roll += gx * dt; pitch += gy * dt; yaw += gz * dt;
float g = sqrtf(ax * ax + ay * ay + az * az);
if (g > 0.85f && g < 1.15f) {
  float k = mode == IDLE ? 0.05f : 0.001f;
  roll += k * (atan2f(ay, az) - roll);
  pitch += k * (atan2f(-ax, az) - pitch);
}
```

Questo è noto come filtro complementare. L'`if` esclude l'accelerometro quando legge molto più o molto meno di 1 g, perché in quel caso sta sentendo qualcosa oltre alla gravità.

Anche il giroscopio legge un po' quando nulla si muove. Lo sketch misura quel valore prima di ogni decollo, con il drone fermo sulla piattaforma, e lo sottrae durante il volo.

### Decidere come inclinarsi

Un drone si sposta lateralmente inclinandosi. Quindi per restare a 75 cm da una parete, lo sketch ha bisogno di un angolo, per ottenere quell'angolo ha bisogno di una velocità di rotazione, e così via. Ogni passo è un semplice controllore che passa il risultato al successivo:

| Loop | Legge | Decide |
|---|---|---|
| Posizione | Distanza dalle pareti | Quanto inclinarsi, al massimo 4,5 gradi |
| Angolo | L'assetto | Quanto velocemente ruotare |
| Rate | Il giroscopio | La differenza tra i motori |
| Altezza | Il sensore che guarda in basso | La spinta condivisa da tutti e quattro |

Questa disposizione si chiama cascata. Se devi tararne una, parti dall'interno. Sistema prima il loop di rate, poi l'angolo, e lascia la posizione per ultima.

### Dividere il lavoro tra quattro motori

Un quadricottero non ha timone né alettoni. Tutto quello che può fare è far girare alcune eliche più veloci di altre. Se quelle di sinistra accelerano, si inclina a destra. Se quelle posteriori accelerano, il muso va giù. Per girare, accelera le due eliche che girano in una direzione e rallenta le altre due. Nel codice, tutto questo diventa una somma per motore:

```cpp
float mix[4] = { thrust + r - p + y, thrust - r - p - y, thrust + r + p - y, thrust - r + p + y };
for (int i = 0; i < 4; i++) duty[i] = sqrtf(constrain(mix[i], 0.0f, 1.0f));
```

La radice quadrata all'inizio sembra strana. La spinta di un'elica cresce con il quadrato della sua velocità, e la radice annulla questo effetto. Così i guadagni funzionano allo stesso modo quando il drone è in hovering e quando sale.

<video src="/blog/blog-shots/projects/esp32-drone-3d/room.mp4" poster="/blog/blog-shots/projects/esp32-drone-3d/room-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="La telecamera che segue il quadricottero: vola oltre un tavolo e lungo la parete della stanza, si livella e gira a destra all'angolo" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

## La funzione che lo farebbe schiantare

Se hai usato un sensore a ultrasuoni con Arduino, hai usato `pulseIn()`. Aspetta l'eco, e qui è un problema. Con una parete a 2 m di distanza, l'attesa è di 12 ms, e durante quei 12 ms nessuno sta pilotando il drone.

Quindi gli echi vengono cronometrati con un interrupt. Registra quando il impulso inizia e quando finisce, e il loop di controllo non deve mai fermarsi:

```cpp
void IRAM_ATTR onEcho(void *arg) {
  int i = *(int *)arg;
  if (digitalRead(SONAR[i])) {
    echoRise[i] = micros();
  } else if (echoRise[i]) {
    echoMicros[i] = micros() - echoRise[i];
    echoReady[i] = true;
  }
}
```

I tre sensori si alternano, uno ogni 15 ms, così non si sentono a vicenda. Vale la pena ricordarlo per qualsiasi progetto che debba fare altro mentre misura.

## Ora peggioralo

I due guadagni più importanti sono in cima allo sketch:

```cpp
const float K_ANGLE = 5.0, K_RATE = 0.0147;
```

Ecco alcune modifiche per iniziare. Dopo ognuna, premi **Run** e poi **Gust**:

- Raddoppia `K_RATE`. Poi prova un quarto del valore originale e confronta quanto tempo impiega il drone a calmarsi.
- Imposta `KI_Z` a zero e abbassa `HOVER` da 0.506 a 0.45. Senza quel termine, il loop di altezza non può compensare un `HOVER` sbagliato.
- Cambia `WALL` da 0.75 a 0.5, e volerà più vicino alle pareti.

Il monitor seriale stampa l'altezza, gli angoli e due distanze due volte al secondo, così puoi confrontare anche i numeri.

## Dagli un'altra missione

Per l'ultimo test abbiamo lasciato stare il codice e abbiamo chiesto all'assistente di Velxio, un agente AI che lavora sul tuo progetto aperto:

```text
Change the mission: fly one lap at 90 cm, hover for five seconds
in front of the last wall, then fly the second lap at 60 cm and land.
```

![Velxio dopo la richiesta: il quadricottero nel suo secondo giro più basso nel 3D World, il monitor seriale con altezze vicine a 0.60 m e l'assistente che descrive il nuovo stato di hovering](/blog/blog-shots/projects/esp32-drone-3d/assistant.webp)

Il suo primo tentativo non è nemmeno compilato. Aveva chiamato il nuovo stato `HOVER`, e lo sketch usava già quel nome per la potenza che tiene il drone in aria. Ha letto l'errore, rinominato lo stato e riprovato. Nella foto, il drone è al suo secondo giro, a circa 60 cm.

Per dargli una tua missione, apri il pannello dell'assistente nell'editor, scegli **Auto** nella casella del messaggio e descrivi il volo. **Auto** fa parte del piano Maker e superiori. Con un account gratuito, **Ask** può spiegare qualsiasi riga del flight controller, e **Plan** ti dà i passi per modificarlo da solo. Sul piano Pro puoi anche [lavorare da Claude o Codex](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects).

## Prima di far volare uno vero

Per favore, non caricare questo sketch su un drone reale e non lanciarlo in aria. Serve per imparare come funziona un flight controller, e uno vero ha bisogno di qualche cosa in più:

- **Transistor più grandi.** Il 2N7000 nel circuito è fatto per circa 200 mA. I motori veri di questa dimensione richiedono MOSFET per diversi ampere che si aprano completamente a 3,3 V.
- **Un modo per fermarlo.** Aggiungi un interruttore o un collegamento radio che tagli i motori, e fai in modo che anche lo sketch li tagli quando il drone si ribalta.
- **Qualcosa di morbido sotto il sensore di movimento.** Le eliche fanno vibrare tutto, e la nostra simulazione lo trascura. Probabilmente dovrai abbassare i guadagni.
- **Attenzione.** Prova prima senza eliche, e poi con il drone fissato e gli occhi protetti.

Il primo valore da cercare è `HOVER`, la quota della spinta massima che sostiene il peso. Per il nostro è 0.506. Il tuo sarà diverso.

L'assistente può costruire anche i 3D Worlds, quindi il tuo prossimo progetto non deve per forza essere un drone. Se ti piacerebbe pilotare a mano questo tipo di macchina, abbiamo [un F450 con la sua radio](https://velxio.dev/example/arduino-f450-drone-radio-3d?utm_source=blog&utm_campaign=drone-3d), con una scheda come telecomando e un'altra in aria. E se preferisci robot che restano a terra, leggi del [ragno e del cane che non voleva cadere](/blog/posts/robot-dog-and-spider-walking-gaits-3d/), oppure [costruisci un 3D World per il tuo circuito](/blog/posts/build-your-own-3d-world/).
