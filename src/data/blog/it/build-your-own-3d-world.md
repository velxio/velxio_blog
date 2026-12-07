---
author: Velxio
pubDatetime: 2026-12-07T21:05:00Z
title: "Crea il tuo mondo 3D per un circuito in Velxio"
translationKey: build-your-own-3d-world
featured: false
draft: false
tags:
  - robot
  - simulazione
  - tutorial
  - sensori
  - arduino
  - esp32
ogImage: "/blog/blog-shots/features/3d-world/card-wide.webp"
description: "Questo articolo spiega come dare un mondo 3D a un circuito in Velxio: come il mondo è collegato alla simulazione, come avviarne uno dal tuo circuito con un clic, come costruire la scena con l'editor e collegare il robot ai tuoi motori e sensori, come la scena viene salvata in world.html e come scrivere un mondo tutto tuo a mano o con un'IA."
---

<video src="/blog/blog-shots/features/3d-world/editor.mp4" poster="/blog/blog-shots/features/3d-world/editor-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="L'editor di scena del mondo: si preme Modifica, si aggiunge un muro dal menu Aggiungi, lo si trascina davanti al robot e lo si ruota a 90 gradi nel suo pannello; poi il pannello del robot mostra il suo telaio, i suoi motori sinistro e destro e il suo sensore di distanza. Dopo Esegui, il robot trova il nuovo muro proprio davanti a sé, indietreggia e si gira" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Un circuito in Velxio può avere un **mondo 3D**: una scena accanto alla simulazione in cui i motori del firmware muovono un robot, e i sensori del robot leggono la scena. L'[articolo precedente](/blog/posts/line-follower-and-maze-robots-3d-world/) mostrava due robot che ne hanno già uno. Questo invece parla di come crearne uno tuo: per un robot che hai progettato, un tracciato tuo, un labirinto, o qualcosa che non è affatto un robot.

Nel video qui sopra, un muro viene aggiunto a un percorso a ostacoli, posizionato e ruotato con il mouse, e il robot che era già lì lo evita alla corsa successiva. Nessuna riga di codice è cambiata: il firmware legge il suo sensore a ultrasuoni, e il sensore ora vede un muro in più.

## Indice

## Cos'è un mondo

Un mondo è un file del tuo progetto, `world.html`. Sta accanto allo sketch, viene salvato e condiviso con il progetto, e non viene mai compilato né inviato alla scheda. Viene eseguito in un frame isolato accanto all'editor, e quando premi **Esegui**, l'area dell'editor passa ad esso.

Il mondo e il circuito sono collegati tramite i componenti sulla tela:

- **Cosa il mondo legge dal circuito:** la potenza di ciascun motore DC o motoriduttore, da -1 a 1, letta attraverso qualunque cosa lo piloti (un L293D, un transistor, il driver integrato di una scheda); l'angolo di ciascun servo; se ciascun LED è acceso, e con quanta luminosità.
- **Cosa il mondo scrive nel circuito:** ciò che ciascun sensore misurerebbe. Un sensore di linea riceve la riflettanza del pavimento sotto di sé, un sensore a ultrasuoni (URM09, URM37 o HC-SR04) la distanza dall'ostacolo più vicino davanti a sé, un MPU6050 l'accelerazione e la velocità di rotazione del robot.

Il firmware legge quei sensori esattamente come leggerebbe quelli reali, con `digitalRead()`, `pulseIn()` o I2C, quindi il codice che provi nel mondo è il codice che carichi sul robot. Il mondo funziona anche con l'orologio simulato della scheda: se il tuo computer esegue la simulazione più lentamente del tempo reale, il robot rallenta insieme ad essa e resta comunque coerente con `millis()`.

Esistono due tipi di mondo:

- **Una scena del kit.** Robot, tracciati, muri, scatole e rampe dichiarati come dati, con fisica, sensori, una vista 3D e una 2D, e un editor. La maggior parte di questo articolo riguarda questo tipo.
- **Una pagina libera.** Qualsiasi pagina HTML con la propria scena three.js: un drone in una stanza, un robot che cammina, un modello 3D di un dispositivo il cui schermo è quello reale. L'ultima parte dell'articolo la tratta.

## Parti dal tuo circuito

Ogni progetto con una scheda ha un pulsante **3D** nell'intestazione della tela, accanto al selettore della scheda.

![L'introduzione al mondo 3D sopra l'editor: "Metti il tuo circuito in un mondo 3D", tre passaggi, Crea, Esegui e Rendilo tuo, una fila di robot di esempio da cui partire, e i pulsanti Crea un mondo per questo circuito, Costruisci con Velxio AI e Copia il prompt per l'IA](/blog/blog-shots/features/3d-world/intro.webp)

1. Apri il tuo progetto e premi **3D**. Un progetto senza un mondo mostra l'introduzione.
2. Premi **Crea un mondo per questo circuito**. Velxio legge la tela e scrive una scena iniziale in un nuovo `world.html`:
   - i motori diventano un robot, con due ruote o, con tre motori o più, quattro;
   - se il robot ha sensori di linea, parte su un anello di nastro nero;
   - se ha solo un sensore di distanza, riceve scatole e un cilindro da evitare;
   - i servo senza motori diventano un braccio robotico su un tavolo;
   - una scheda DFRobot Maqueen riceve il proprio robot sulla mappa del tracciato di DFRobot.
3. Premi **Esegui**.

<video src="/blog/blog-shots/features/3d-world/maqueen-created.mp4" poster="/blog/blog-shots/features/3d-world/maqueen-created-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="Un mondo creato con un clic da un circuito. Sopra, un robot DFRobot Maqueen Lite segue la linea della mappa del tracciato di DFRobot in 3D. Sotto, il circuito da cui proviene: un BBC micro:bit V2 sulla scheda Maqueen Lite, e il monitor seriale del suo programma MicroPython" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Il video qui sopra è l'esempio del line follower per il DFRobot Maqueen Lite, un progetto che non aveva un mondo. Un clic su **Crea un mondo per questo circuito** e uno su **Esegui**, e il robot sta seguendo il tracciato. Il programma è invariato.

La scena iniziale decide quale motore è il sinistro e quale il destro in base ai loro nomi (`left`, `right`, `izq`, `der`, o un tag L o R) o, in mancanza di ciò, in base al loro ordine sulla tela. Se il robot gira dalla parte sbagliata, correggilo nell'editor, come mostra la sezione successiva.

## Costruisci la scena con l'editor

Premi **Modifica**, la matita nella barra degli strumenti del mondo.

| Per | Fai questo |
|---|---|
| Aggiungere un oggetto | **Aggiungi**, poi scegliilo dal menu |
| Selezionare un oggetto | Cliccalo: il suo pannello si apre a destra |
| Spostarlo | Trascinalo sul tappetino |
| Ruotarlo | Trascina la manopola bianca, o premi **Q** ed **E** |
| Spostarlo di poco | I tasti freccia (con **Shift** per passi più grandi) |
| Duplicarlo o eliminarlo | **Ctrl+D**, **Canc**, o i pulsanti nel suo pannello |
| Annullare e ripristinare | **Ctrl+Z** e **Ctrl+Y** |

Il menu **Aggiungi** contiene:

| Gruppo | Oggetti |
|---|---|
| Robot | Robot 2WD, Robot 4WD, Robot cingolato (Devastator), Maqueen Lite, Maqueen Plus, Braccio robotico |
| Tracciati di nastro nero | Anello, ovale, a otto, rettilineo |
| Ostacoli | Scatola, muro, cilindro |
| Terreno | Rampa, ponte, collina |
| Il tappetino | Impostazioni del tappetino: dimensione, colore e griglia |

Il pannello di ogni oggetto elenca la sua dimensione e la sua posizione: X, Y e rotazione, in centimetri e gradi, così puoi digitare un valore esatto invece di trascinare. Le modifiche vengono salvate in `world.html` mentre le fai, senza ricaricare il mondo, e la simulazione continua a funzionare mentre modifichi. Premi di nuovo **Modifica** per uscire dall'editor.

![L'editor di scena con un muro selezionato: il muro del menu Aggiungi sul tappetino, e il suo pannello con Lunghezza 60 cm, Larghezza 2 cm, Altezza 10 cm, X, Y, Rotazione e Colore, e i pulsanti Duplica ed Elimina](/blog/blog-shots/features/3d-world/wall-panel.webp)

### Collega il robot al circuito

Un robot si muove solo con i motori che gli dai, e alimenta solo i sensori che gli dai. Seleziona il robot e scegli, tra i componenti sulla tua tela:

![Il pannello del robot nell'editor: Telaio "2 ruote + rotella"; Motori, Motore sinistroL e Motore destroR, con una casella Inverti per ciascun lato; Sensori, Linea, Distanza impostato sul sonar, Servo del sonar e IMU](/blog/blog-shots/features/3d-world/robot-panel.webp)

| Campo | Cosa scegliere |
|---|---|
| **Telaio** | 2 ruote e una rotella, 4 ruote, cingoli come il DFRobot Devastator, o un Maqueen Lite o Plus |
| **Motori: Sinistro e Destro** | Uno o due motori per ciascun lato. Un lato segue la potenza media dei suoi motori |
| **Inverti** | Spunta un lato il cui motore è cablato o montato al contrario |
| **Linea** | Sensori di linea, da sinistra a destra lungo la parte anteriore, fino a cinque |
| **Distanza** | Un sensore a ultrasuoni sul paraurti anteriore |
| **Servo del sonar** | Un servo che ruota il sensore di distanza: 0 gradi guarda a destra, 90 davanti, 180 a sinistra |
| **IMU** | Un MPU6050 sul telaio |

Un braccio robotico richiede invece quattro servo: base, spalla, gomito e pinza. Un componente che il pannello nomina ma che la tua tela non ha viene contrassegnato come "non nel circuito", e la scena continua a funzionare senza di esso.

I robot hanno le dimensioni e le velocità dei kit a cui sono ispirati:

| Telaio | Corpo | Velocità a piena potenza | Supera |
|---|---|---|---|
| Robot 2WD | 15 x 10,5 cm | 0,55 m/s | 1 cm |
| Robot 4WD | 20 x 11,5 cm | 0,61 m/s | 1,5 cm |
| Robot cingolato (Devastator) | 22,5 x 22 cm | 0,36 m/s | 3 cm |
| Maqueen Lite | 8,5 x 8,1 cm | 0,36 m/s | 0,6 cm |
| Maqueen Plus | 10,6 x 9,9 cm | 0,37 m/s | 0,7 cm |

I robot si fermano contro scatole, muri, cilindri, il bordo del tappetino e l'un l'altro, e passano sopra a qualsiasi cosa non più alta della loro altezza di superamento. Su una rampa salgono lungo il pendio e si inclinano con esso.

### Guardalo da qualsiasi punto

- **3D** e **2D**: la vista 2D disegna la scena dall'alto e funziona senza scheda grafica.
- **Camera**: orbita (trascina per ruotare), segui il robot, o guarda dall'alto; **Inquadra il tappetino** incornicia l'intera scena.
- **Reimposta** riporta i robot dove hanno iniziato.
- Il pulsante a schermo intero nella barra del mondo dà al mondo l'intera finestra. Premi Esc per tornare.

## La scena in world.html

Dietro l'editor, la scena è un blocco di JSON in `world.html`. Apri la scheda **HTML** del mondo per leggerlo o modificarlo a mano; il mondo si ricarica un attimo dopo che smetti di digitare.

```html
<!doctype html>
<html><body>
<script type="application/json" id="velxio-scene">
{ "version": 1, "view": "3d", "floor": { "w": 2.4, "h": 1.6, "grid": true },
  "objects": [
    { "id": "track1", "type": "track", "shape": "loop", "x": 0, "y": 0, "w": 2.1, "h": 0.9, "tape": 0.022 },
    { "id": "robot1", "type": "robot", "preset": "diff2", "x": -0.3, "y": -0.439, "rot": 0,
      "bind": { "left": ["motorL"], "right": ["motorR"], "line": ["lineL", "lineC", "lineR"] } },
    { "id": "box1", "type": "box", "x": 0.7, "y": 0.05, "w": 0.15, "d": 0.15, "h": 0.15, "color": "#c0392b" }
  ] }
</script>
<script>velxio.kit.start();</script>
</body></html>
```

- Le unità sono metri e gradi. Il tappetino è centrato sull'origine: x verso destra, y in allontanamento da te, rotazione in senso antiorario.
- Ogni oggetto ha un `id` univoco, una posizione `x` e `y`, e facoltativamente `rot`, `color` e `label`.
- Il `bind` di un robot nomina le parti sulla tua tela tramite i loro id: `left` e `right` accettano liste di motori, `line` accetta i sensori di linea da sinistra a destra, e `sonar`, `sonarServo` e `imu` accettano una parte ciascuno.
- Gli altri tipi sono `track` (`loop`, `oval`, `figure8` o `line`), `box`, `wall`, `cylinder`, `ramp` (`wedge`, `bridge` o `hill`) e `arm`.

Una scena contiene fino a 200 oggetti. Un id in `bind` che il circuito non ha viene ignorato, quindi eliminare una parte non rompe mai il mondo. Il labirinto dell'articolo precedente è costruito così: 16 muri, un tappetino di nastro per il traguardo e un robot a due ruote.

## Scrivi un mondo libero

Quando il kit non riesce a disegnare ciò che ti serve, `world.html` può essere qualsiasi pagina web. Velxio mette un piccolo oggetto, `window.velxio`, davanti ai tuoi script; è l'unico collegamento della pagina al circuito.

<video src="/blog/blog-shots/features/3d-world/free-worlds.mp4" poster="/blog/blog-shots/features/3d-world/free-worlds-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Quattro mondi liberi dalla galleria, accelerati: un robot bipede con quattordici servi che cammina, un quadricottero che vola in una stanza, un robot da scrivania con un volto OLED e orecchie a servo, e un lettore musicale il cui modello 3D mostra il vero schermo ILI9341" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Questi quattro sono mondi liberi dalla galleria: un [bipede con quattordici servi](https://velxio.dev/example/esp32-biped-humanoid-3d?utm_source=blog&utm_campaign=3d-world) la cui camminata è calcolata dai suoi angoli articolari, un [quadricottero](https://velxio.dev/example/esp32-quadcopter-room-3d?utm_source=blog&utm_campaign=3d-world) il cui controllore di volo legge un MPU-6050 e tre sensori di distanza, un [robot da scrivania](https://velxio.dev/example/esp32-desk-robot-3d?utm_source=blog&utm_campaign=3d-world) che percepisce la sua stanza tramite un sensore di movimento, un sensore di luce e un DHT22, e un [lettore musicale](https://velxio.dev/example/esp32-music-player-3d?utm_source=blog&utm_campaign=3d-world) il cui modello 3D mostra lo schermo ILI9341 che il firmware disegna.

Un mondo libero comunica con il circuito così:

```js
const info = await velxio.ready();   // the boards, the parts and what each one reads or writes

velxio.onFrame((f) => {              // about 125 times per simulated second
  // f.t, f.dt  simulated time and the step since the last frame
  // f.running  true while the firmware runs
  // f.parts    { motorL: { drive, rpm }, servo1: { angle }, led1: { on, brightness } }
});

velxio.set('urm09', { distance: 42 });   // write a sensor
velxio.press('btnA');                    // press a pushbutton on the canvas
velxio.on('reset', () => { /* the firmware restarted: put the world back */ });
```

Tre regole fanno comportare bene un mondo:

1. **Muovi le cose sul tempo simulato.** Somma `f.dt` e avanza la fisica con un passo fisso; disegna con `requestAnimationFrame`, ma non muovere mai nulla in base all'orologio reale.
2. **Muovi solo mentre `f.running` è vero**, e riporta tutto al suo stato iniziale su `reset`.
3. **Scrivi un sensore solo quando il suo valore cambia,** e misuralo dalla scena: campiona il pavimento sotto un sensore di linea, lancia un raggio per un sensore di distanza.

La pagina viene eseguita in una sandbox senza accesso all'API di Velxio, al tuo account o ai tuoi cookie. Gli script si caricano da jsDelivr, cdnjs, unpkg ed esm.sh, che è da dove arriva three.js.

## Lascia che lo scriva un'IA

Non devi scrivere `world.html` da solo. La barra del mondo ha due modi per farlo scrivere:

- **Velxio AI** apre l'assistente con una richiesta già scritta a partire dal tuo circuito. In modalità agente, sul piano Maker e superiori, scrive o modifica il mondo e legge la scena in esecuzione per verificare il risultato. Sul piano gratuito, offre lo starter con un clic della sezione precedente.
- **Copia prompt IA** copia un brief completo per ChatGPT, Claude, Gemini o qualsiasi altra chat: le tue schede, parti, cablaggio e firmware, cosa un mondo può leggere e scrivere, l'API `velxio` e le regole qui sopra. Incollalo, descrivi ciò che vuoi alla fine in qualsiasi lingua ("un braccio robotico che prende il cubo rosso e lo lascia nella scatola"), poi incolla la risposta nella scheda **HTML** e premi **Esegui**.

## Cosa tenere a mente

- **Le schede che pilotano un mondo** sono quelle che Velxio emula nel tuo browser: le schede Arduino AVR, il Raspberry Pi Pico e la famiglia ESP32. Su un STM32, su un Raspberry Pi con Linux o su un ESP32 sull'emulatore lato server, nulla nel mondo si muove.
- **Il 3D richiede WebGL.** Senza di esso, il mondo ripiega sulla vista 2D.
- **La fisica è semplice di proposito:** le ruote non slittano, i sensori non hanno rumore, le collisioni spingono un robot fuori senza rimbalzo, e il braccio muove le sue articolazioni ma non può trasportare oggetti.
- **Suono, tocco, manopole e interruttori** non fanno ancora parte di un mondo.

Il filtro **Mondo 3D** della galleria elenca ogni esempio che ne include uno. Apri uno qualsiasi di essi e premi **3D** per vedere la sua scena, poi **Modifica**, oppure apri la scheda **HTML** e leggi come è fatto. La [documentazione dei mondi](https://velxio.dev/docs/worlds/overview/) contiene il formato completo della scena e l'API.
