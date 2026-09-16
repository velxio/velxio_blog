---
author: Velxio
pubDatetime: 2026-08-19T01:10:00Z
title: "DFRobot e Velxio — UNIHIKER, HuskyLens e sei sensori Gravity da provare prima di saldare qualsiasi cosa"
translationKey: dfrobot-partnership
featured: true
draft: false
tags:
  - partner
  - dfrobot
  - unihiker
  - huskylens
  - sensori
  - annuncio
description: "DFRobot supporta Velxio. Il loro UNIHIKER M10, la fotocamera AI HuskyLens e la linea Gravity (ECG, presenza mmWave, gas CO, pH, umidità del suolo, riconoscimento vocale offline) sono nel catalogo con 42 esempi. Questo post parla dell'utilità di un sensore simulato e inizia con un orologio."
ogImage: "/blog/blog-shots/partners/dfrobot/feature-card.webp"
---

La maggior parte delle schede in un simulatore gestisce segnali puliti: un pin va alto, un LED
si accende. Il catalogo DFRobot è l'altro tipo di elettronica. Un battito cardiaco
non è pulito. Nemmeno il livello di CO in un garage, il pH di un acquario,
o la domanda "c'è qualcuno in questa stanza adesso?". Questi sono esattamente
i sensori per cui DFRobot è conosciuta, ed è ciò che questa partnership
porta in Velxio: hardware che misura il mondo fisico caotico, con
il mondo fisico caotico simulato anch'esso, come slider e controlli che puoi
trascinare mentre il tuo codice è in esecuzione.

Questo è il quarto post della nostra serie sulle aziende che supportano Velxio,
dopo [Seeed Studio](/blog/posts/seeed-studio-partnership/),
[M5Stack](/blog/posts/m5stack-partnership/) e
[Pimoroni](/blog/posts/pimoroni-partnership/).

## Iniziamo con UNIHIKER

L'UNIHIKER M10 è il single-board computer di DFRobot per l'istruzione: un
touch screen da 2,8 pollici sul davanti, un sistema Linux completo all'interno, Python come
primo linguaggio e connettori di bordo su cui una classe può agganciare componenti
senza breadboard. In Velxio si avvia per quello che è, una piccola macchina
Linux con uno schermo.

![The DFRobot UNIHIKER M10 and the HuskyLens AI camera as they appear on the Velxio canvas](/blog/blog-shots/partners/dfrobot/feature-card.webp)

Apri
[velxio.dev/example/unihiker-system-time](https://velxio.dev/example/unihiker-system-time)
e premi Run. Questo è l'esercizio "system time" di DFRobot dal loro
wiki: uno script Python disegna la data e un orologio sullo schermo integrato
e lo aggiorna una volta al secondo. Nulla è stato adattato per il
simulatore; il punto è che la lezione che un insegnante già usa funziona così
come pubblicata. Da lì, gli altri esempi UNIHIKER seguono i percorsi di una
classe: un [semaforo](https://velxio.dev/example/unihiker-traffic-light)
sui pad di bordo, un
[pianoforte digitale](https://velxio.dev/example/unihiker-digital-piano),
un [cielo stellato che puoi toccare](https://velxio.dev/example/unihiker-starry-sky),
e una
[smart home IoT](https://velxio.dev/example/unihiker-iot-smart-home)
che riporta i dati nella dashboard SIoT, come insegna il wiki.

Una nota sui piani: l'UNIHIKER esegue un guest Linux completo, che è più pesante
delle schede da browser, quindi richiede un piano Velxio a pagamento. Tutto il resto
in questo post, i sensori e la HuskyLens su Arduino Uno o ESP32,
funziona con il piano gratuito.

## Un battito cardiaco con cui puoi discutere

L'esempio Gravity ECG è quello da mostrare per primo a qualcuno. Senza fili, si
apre con un front-end per frequenza cardiaca AD8232 collegato a un Uno, e un
LED rosso che lampeggia a ogni picco R, un impulso che puoi vedere sulla scheda.
Poi trascina lo slider BPM da 40 a 180 e guarda il LED tenere il passo mentre
il monitor seriale stampa la frequenza cardiaca calcolata.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/dfr-ecg-beat-led"
          title="Simulazione live: ECG DFRobot, un LED che batte con il cuore" loading="lazy" allowfullscreen></iframe>
</div>

Quello slider è l'intera idea dei sensori simulati. Su una scrivania, testare
il tuo allarme per tachicardia significa trovare una persona il cui cuore batte a 180 battiti
al minuto. In Velxio significa trascinare un controllo, e
[l'esempio dell'allarme](https://velxio.dev/example/dfr-ecg-alarm) fa esattamente
questo: soglie, isteresi, la logica che dovresti davvero far funzionare
prima che questo tipo di circuito sia utile.

## La linea Gravity, sei sensori inclusi

![Sei moduli Gravity DFRobot sulla tela Velxio: C4001 mmWave, riconoscimento vocale DF2301Q, ECG AD8232, MQ7 CO, kit pH e sonda per umidità del suolo](/blog/blog-shots/partners/dfrobot/gravity-family.webp)

Ognuno di questi è oggi nel selettore componenti, ciascuno con il suo
controllo fisico:

- **Sensore di presenza mmWave C4001.** Radar, non un PIR: vede presenza,
  distanza e direzione. Gli esempi coprono una
  [lettura di presenza](https://velxio.dev/example/dfr-c4001-presence), una
  [lampada notturna](https://velxio.dev/example/dfr-c4001-nightlight),
  [zone di distanza](https://velxio.dev/example/dfr-c4001-zones) e
  [rilevamento di avvicinamento o allontanamento](https://velxio.dev/example/dfr-c4001-direction).
- **AD8232 ECG**, come sopra: quattro esempi da una
  [traccia sul plotter seriale](https://velxio.dev/example/dfr-ecg-plotter) fino
  all'[allarme](https://velxio.dev/example/dfr-ecg-alarm).
- **MQ7 monossido di carbonio.** Da una
  [lettura grezza](https://velxio.dev/example/dfr-mq7-read) a una
  [lettura ppm calibrata](https://velxio.dev/example/dfr-mq7-ppm) fino a un
  [misuratore di qualità dell'aria a tre LED](https://velxio.dev/example/dfr-mq7-levels)
  e un [allarme a 200 ppm](https://velxio.dev/example/dfr-mq7-alarm).
- **Kit pH analogico.** Una [lettura](https://velxio.dev/example/dfr-ph-read),
  un [controllo del range per acquario](https://velxio.dev/example/dfr-ph-guard), una
  [freccia di tendenza](https://velxio.dev/example/dfr-ph-trend) e un
  [controllore di dosaggio a due pompe](https://velxio.dev/example/dfr-ph-dosing),
  che è un problema di controllo davvero complesso in venti righe.
- **Sonda per umidità del suolo.** [Irrigazione a soglia](https://velxio.dev/example/dfr-soil-threshold),
  una [percentuale calibrata con grafico a barre](https://velxio.dev/example/dfr-soil-percent),
  [auto-irrigazione con isteresi](https://velxio.dev/example/dfr-soil-pump)
  e una [lettura in millivolt su ESP32](https://velxio.dev/example/dfr-soil-esp32).
- **Riconoscimento vocale offline DF2301Q.** Il modulo che ascolta per
  "ciao robot" senza un cloud dietro. Nell'
  [esempio della luce a comando vocale](https://velxio.dev/example/unihiker-voice-light)
  digiti o scegli la frase e il modulo reagisce come lo sentirebbe quello reale.

## HuskyLens, una fotocamera AI che impara

![La DFRobot HuskyLens sulla tela Velxio, con il suo schermo, connettore Gravity e pulsante di apprendimento](/blog/blog-shots/partners/dfrobot/huskylens.webp)

La HuskyLens è la fotocamera di DFRobot con la rete neurale integrata: riconosce
volti, oggetti, colori e linee, e la insegni premendo il suo pulsante di apprendimento.
In Velxio mantiene quella personalità. Le fornisci scene, lei riporta ciò che vede tramite I2C o UART, e la
libreria Arduino ufficiale di DFRobot ci parla senza modifiche; entrambi
[gli esempi ufficiali di DFRobot](https://velxio.dev/example/dfr-huskylens-official-i2c)
funzionano come pubblicati. La galleria si basa su questo con un
[salutatore alla porta con riconoscimento facciale](https://velxio.dev/example/dfr-huskylens-greeter),
un [servo pan che segue l'oggetto](https://velxio.dev/example/dfr-huskylens-servo)
e un [segnale di sterzo per il line following](https://velxio.dev/example/dfr-huskylens-line),
che è gran parte di un robot prima ancora di possederne uno.

## Collaborare con DFRobot

DFRobot ha supportato questo lavoro e fornito l'hardware, e la loro
cultura della documentazione ha fatto gran parte del resto: ogni modulo Gravity ha una
pagina wiki pubblica con il protocollo descritto, e le lezioni UNIHIKER sono
scritte passo dopo passo. Quando un'azienda documenta l'hardware in modo così
approfondito, "fare in modo che la simulazione corrisponda alla documentazione" diventa un
affermazione verificabile, e le loro librerie che funzionano senza modifiche sono il test.

Vogliamo ringraziare il team di DFRobot per aver trattato un simulatore browser come un
luogo reale in cui il loro hardware possa vivere. Per un argomento come i sensori questo
conta più del solito: una classe può calibrare un controllore di pH senza liquidi
sul tavolo, e qualcuno che decide se un C4001 si adatta al suo
progetto può scoprirlo a costo zero.

L'hardware fisico è su [dfrobot.com](https://www.dfrobot.com/?tracking=rzqVux), e
il wiki che questi esempi seguono è su
[wiki.dfrobot.com](https://wiki.dfrobot.com/).

*I link al negozio DFRobot in questa pagina sono link di affiliazione: se acquisti tramite essi, Velxio riceve una piccola commissione senza costi aggiuntivi per te, e questo aiuta a mantenere il simulatore gratuito.*

## Ogni esempio DFRobot nella galleria

Ogni link apre il progetto pronto per essere eseguito.

**UNIHIKER M10** (piano a pagamento)

- [Orologio di sistema sullo schermo](https://velxio.dev/example/unihiker-system-time)
- [Hello sullo schermo integrato](https://velxio.dev/example/unihiker-hello-gui)
- [Lampeggio LED sul pin di bordo 2](https://velxio.dev/example/unihiker-blink-p2)
- [Semaforo sui pad di bordo 0/1/2](https://velxio.dev/example/unihiker-traffic-light)
- [Pulsanti A/B + buzzer](https://velxio.dev/example/unihiker-buttons-buzzer)
- [Pianoforte digitale](https://velxio.dev/example/unihiker-digital-piano)
- [Maestro di emoticon](https://velxio.dev/example/unihiker-emoticon-master)
- [Cielo stellato (tocca lo schermo)](https://velxio.dev/example/unihiker-starry-sky)
- [Luce a comando vocale AI](https://velxio.dev/example/unihiker-voice-light)
- [Telemetro a ultrasuoni](https://velxio.dev/example/unihiker-ultrasonic-range)
- [Controllo servomotore](https://velxio.dev/example/unihiker-servo-control)
- [Monitor di temperatura e umidità](https://velxio.dev/example/unihiker-temp-humidity)
- [Smart home IoT (SIoT)](https://velxio.dev/example/unihiker-iot-smart-home)

**HuskyLens**

- [Esempio I2C ufficiale di DFRobot](https://velxio.dev/example/dfr-huskylens-official-i2c)
- [Esempio UTILITIES ufficiale di DFRobot](https://velxio.dev/example/dfr-huskylens-official-utilities)
- [Leggi l'oggetto rilevato (I2C)](https://velxio.dev/example/dfr-huskylens-track)
- [Salutatore alla porta con riconoscimento facciale](https://velxio.dev/example/dfr-huskylens-greeter)
- [Servo pan che segue l'oggetto](https://velxio.dev/example/dfr-huskylens-servo)
- [Segnale di sterzo per il line following](https://velxio.dev/example/dfr-huskylens-line)
- [Gestisci lo schermo: algoritmi, apprendimento, testo personalizzato](https://velxio.dev/example/dfr-huskylens-screen)
- [Foto e screenshot sulla scheda TF](https://velxio.dev/example/dfr-huskylens-photo)
- [Modalità UART (TX0/RX0)](https://velxio.dev/example/dfr-huskylens-uart)

**Sensori Gravity**

- [ECG: traccia sul Serial Plotter](https://velxio.dev/example/dfr-ecg-plotter)
- [ECG: misura la frequenza cardiaca](https://velxio.dev/example/dfr-ecg-bpm)
- [ECG: un LED che batte con il cuore](https://velxio.dev/example/dfr-ecg-beat-led)
- [ECG: allarme tachicardia / bradicardia](https://velxio.dev/example/dfr-ecg-alarm)
- [C4001: presenza mmWave (I2C)](https://velxio.dev/example/dfr-c4001-presence)
- [C4001: lampada notturna a presenza](https://velxio.dev/example/dfr-c4001-nightlight)
- [C4001: zone di distanza](https://velxio.dev/example/dfr-c4001-zones)
- [C4001: avvicinamento o allontanamento](https://velxio.dev/example/dfr-c4001-direction)
- [MQ7: leggi il livello di CO](https://velxio.dev/example/dfr-mq7-read)
- [MQ7: lettura ppm calibrata](https://velxio.dev/example/dfr-mq7-ppm)
- [MQ7: misuratore di qualità dell'aria a tre LED](https://velxio.dev/example/dfr-mq7-levels)
- [MQ7: allarme CO a 200 ppm](https://velxio.dev/example/dfr-mq7-alarm)
- [pH: leggi il valore del pH](https://velxio.dev/example/dfr-ph-read)
- [pH: controllo del range per acquario](https://velxio.dev/example/dfr-ph-guard)
- [pH: lettura smussata con freccia di tendenza](https://velxio.dev/example/dfr-ph-trend)
- [pH: controllore di dosaggio a due pompe](https://velxio.dev/example/dfr-ph-dosing)
- [Umidità del suolo: soglia di irrigazione](https://velxio.dev/example/dfr-soil-threshold)
- [Umidità del suolo: percentuale calibrata + grafico a barre](https://velxio.dev/example/dfr-soil-percent)
- [Umidità del suolo: auto-irrigazione con isteresi](https://velxio.dev/example/dfr-soil-pump)
- [Umidità del suolo: lettura in millivolt su ESP32](https://velxio.dev/example/dfr-soil-esp32)

Il pinout e le capacità dell'UNIHIKER sono nel riferimento della scheda:
[UNIHIKER M10](https://velxio.dev/docs/boards/reference/unihiker-m10/).
