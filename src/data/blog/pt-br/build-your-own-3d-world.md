---
author: Velxio
pubDatetime: 2026-12-07T21:05:00Z
title: "Crie seu próprio Mundo 3D para um circuito no Velxio"
translationKey: build-your-own-3d-world
featured: false
draft: false
tags:
  - robô
  - simulação
  - tutorial
  - sensores
  - arduino
  - esp32
ogImage: "/blog/blog-shots/features/3d-world/card-wide.webp"
description: "Este artigo explica como dar um Mundo 3D a um circuito no Velxio: como o Mundo se conecta à simulação, como iniciar um a partir do seu próprio circuito com um clique, como montar a cena com o editor e conectar o robô aos seus motores e sensores, como a cena é armazenada em world.html e como escrever um Mundo seu à mão ou com uma IA."
---

<video src="/blog/blog-shots/features/3d-world/editor.mp4" poster="/blog/blog-shots/features/3d-world/editor-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="O editor de cena do Mundo: Edit é pressionado, uma parede é adicionada pelo menu Add, arrastada para a frente do robô e girada para 90 graus no seu painel; em seguida, o painel do robô mostra seu chassi, seus motores esquerdo e direito e seu sensor de distância. Depois de Run, o robô encontra a nova parede bem à sua frente, recua e desvia" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Um circuito no Velxio pode ter um **Mundo 3D**: uma cena ao lado da simulação onde os motores do firmware movem um robô, e os sensores do robô leem a cena de volta. O [artigo anterior](/blog/posts/line-follower-and-maze-robots-3d-world/) mostrou dois robôs que já vêm com um. Este é sobre criar o seu: para um robô que você projetou, uma pista sua, um labirinto, ou algo que não é um robô de jeito nenhum.

No vídeo acima, uma parede é adicionada a uma pista de obstáculos, posicionada e girada com o mouse, e o robô que já estava lá desvia dela na próxima execução. Nenhum código mudou: o firmware lê seu sensor ultrassônico, e o sensor agora vê mais uma parede.

## Índice

## O que é um Mundo

Um Mundo é um arquivo do seu projeto, `world.html`. Ele fica ao lado do sketch, é salvo e compartilhado com o projeto, e nunca é compilado nem enviado para a placa. Ele roda em um frame isolado ao lado do editor, e quando você pressiona **Run**, a área do editor muda para ele.

O Mundo e o circuito se conectam através das peças na tela:

- **O que o Mundo lê do circuito:** o acionamento de cada motor DC ou motor com redutor, de -1 a 1, lido através do que quer que o acione (um L293D, um transistor, um driver integrado de uma placa); o ângulo de cada servo; se cada LED está aceso, e com que brilho.
- **O que o Mundo escreve no circuito:** o que cada sensor mediria. Um seguidor de linha recebe a refletância do piso sob ele, um sensor ultrassônico (URM09, URM37 ou HC-SR04) a distância até o obstáculo mais próximo à sua frente, um MPU6050 a aceleração e a taxa de giro do robô.

O firmware lê esses sensores exatamente como leria os reais, com `digitalRead()`, `pulseIn()` ou I2C, então o código que você testa no Mundo é o código que você grava no robô. O Mundo também roda no relógio simulado da placa: se seu computador roda a simulação mais devagar que o tempo real, o robô desacelera junto e continua de acordo com `millis()`.

Existem dois tipos de Mundo:

- **Uma cena do kit.** Robôs, pistas, paredes, caixas e rampas declarados como dados, com física, sensores, uma visão 3D e uma 2D, e um editor. A maior parte deste artigo é sobre esse tipo.
- **Uma página livre.** Qualquer página HTML com sua própria cena three.js: um drone em uma sala, um robô que anda, um modelo 3D de um dispositivo cuja tela é a real. A última parte do artigo cobre isso.

## Comece a partir do seu próprio circuito

Todo projeto com uma placa tem um botão **3D** no cabeçalho da tela, ao lado do seletor de placa.

![A introdução ao Mundo 3D sobre o editor: "Put your circuit in a 3D world", três passos, Create, Run e Make it yours, uma fileira de robôs de exemplo para começar, e os botões Create a world for this circuit, Build with Velxio AI e Copy AI prompt](/blog/blog-shots/features/3d-world/intro.webp)

1. Abra seu projeto e pressione **3D**. Um projeto sem um Mundo mostra a introdução.
2. Pressione **Create a world for this circuit**. O Velxio lê a tela e escreve uma cena inicial em um novo `world.html`:
   - motores viram um robô, com duas rodas ou, com três motores ou mais, quatro;
   - se o robô tem seguidores de linha, ele começa em um circuito de fita preta;
   - se ele tem apenas um sensor de distância, ele ganha caixas e um cilindro para desviar;
   - servos sem motores viram um braço robótico sobre uma mesa;
   - uma placa DFRobot Maqueen ganha seu próprio robô no mapa de pista da DFRobot.
3. Pressione **Run**.

<video src="/blog/blog-shots/features/3d-world/maqueen-created.mp4" poster="/blog/blog-shots/features/3d-world/maqueen-created-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="Um Mundo criado com um clique a partir de um circuito. Acima, um robô DFRobot Maqueen Lite segue a linha do mapa de pista da DFRobot em 3D. Abaixo, o circuito de onde ele veio: um BBC micro:bit V2 na placa Maqueen Lite, e o monitor serial do seu programa MicroPython" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

O vídeo acima é o exemplo de seguidor de linha para o DFRobot Maqueen Lite, um projeto que não tinha Mundo. Um clique em **Create a world for this circuit** e um em **Run**, e o robô está seguindo a pista. O programa não mudou.

O inicializador decide qual motor é o esquerdo e qual é o direito pelos seus nomes (`left`, `right`, `izq`, `der`, ou uma etiqueta L ou R) ou, na falta disso, pela sua ordem na tela. Se o robô virar para o lado errado, corrija no editor, como a próxima seção mostra.

## Monte a cena com o editor

Pressione **Edit**, o lápis na barra de ferramentas do Mundo.

| Para | Faça isto |
|---|---|
| Adicionar um objeto | **Add**, depois escolha no menu |
| Selecionar um objeto | Clique nele: seu painel abre à direita |
| Movê-lo | Arraste-o no tapete |
| Girá-lo | Arraste o botão branco, ou pressione **Q** e **E** |
| Deslocá-lo aos poucos | As setas do teclado (com **Shift** para passos maiores) |
| Duplicar ou excluir | **Ctrl+D**, **Delete**, ou os botões no seu painel |
| Desfazer e refazer | **Ctrl+Z** e **Ctrl+Y** |

O menu **Add** contém:

| Grupo | Objetos |
|---|---|
| Robôs | Robot 2WD, Robot 4WD, Robot tank (Devastator), Maqueen Lite, Maqueen Plus, Robot arm |
| Pistas de fita preta | Loop, oval, figure 8, straight |
| Obstáculos | Box, wall, cylinder |
| Terreno | Ramp, bridge, hill |
| O tapete | Configurações do tapete: seu tamanho, cor e grade |

O painel de cada objeto lista seu tamanho e seu lugar: X, Y e rotação, em centímetros e graus, para você digitar um valor exato em vez de arrastar. As mudanças são salvas em `world.html` conforme você as faz, sem recarregar o Mundo, e a simulação continua rodando enquanto você edita. Pressione **Edit** de novo para sair do editor.

![O editor de cena com uma parede selecionada: a parede do menu Add no tapete, e seu painel com Length 60 cm, Width 2 cm, Height 10 cm, X, Y, Rotation e Colour, e os botões Duplicate e Delete](/blog/blog-shots/features/3d-world/wall-panel.webp)

### Conecte o robô ao circuito

Um robô só se move com os motores que você der a ele, e só alimenta os sensores que você der a ele. Selecione o robô e escolha, entre as peças na sua tela:

![O painel do robô no editor: Chassis "2 wheels + caster"; Motors, Left motorL e Right motorR, com uma caixa Reverse para cada lado; Sensors, Line, Distance definido como o sonar, Sonar servo e IMU](/blog/blog-shots/features/3d-world/robot-panel.webp)

| Campo | O que escolher |
|---|---|
| **Chassis** | 2 rodas e um rodízio, 4 rodas, esteiras como o DFRobot Devastator, ou um Maqueen Lite ou Plus |
| **Motors: Left e Right** | Um ou dois motores para cada lado. Um lado segue o acionamento médio dos seus motores |
| **Reverse** | Marque um lado cujo motor está ligado ou montado ao contrário |
| **Line** | Seguidores de linha, da esquerda para a direita ao longo da frente, até cinco |
| **Distance** | Um sensor ultrassônico no para-choque dianteiro |
| **Sonar servo** | Um servo que gira o sensor de distância: 0 graus olha para a direita, 90 para a frente, 180 para a esquerda |
| **IMU** | Um MPU6050 no chassi |

Um braço robótico recebe quatro servos em vez disso: base, ombro, cotovelo e garra. Uma peça que o painel nomeia mas sua tela não tem é marcada como "not in the circuit", e a cena continua funcionando sem ela.

Os robôs têm os tamanhos e velocidades dos kits em que são modelados:

| Chassi | Corpo | Velocidade com acionamento total | Sobe |
|---|---|---|---|
| Robot 2WD | 15 x 10,5 cm | 0,55 m/s | 1 cm |
| Robot 4WD | 20 x 11,5 cm | 0,61 m/s | 1,5 cm |
| Robot tank (Devastator) | 22,5 x 22 cm | 0,36 m/s | 3 cm |
| Maqueen Lite | 8,5 x 8,1 cm | 0,36 m/s | 0,6 cm |
| Maqueen Plus | 10,6 x 9,9 cm | 0,37 m/s | 0,7 cm |

Os robôs param contra caixas, paredes, cilindros, a borda do tapete e uns contra os outros, e passam por cima de qualquer coisa que não seja mais alta que sua altura de subida. Em uma rampa, eles sobem a inclinação e se inclinam com ela.

### Veja de qualquer lugar

- **3D** e **2D**: a visão 2D desenha a cena vista de cima e funciona sem placa de vídeo.
- **Camera**: orbitar (arraste para girar), seguir o robô, ou olhar de cima; **Fit the mat** enquadra a cena inteira.
- **Reset** devolve os robôs para onde começaram.
- O botão de tela cheia na barra do Mundo dá ao Mundo a janela inteira. Pressione Esc para voltar.

## A cena em world.html

Por trás do editor, a cena é um bloco de JSON em `world.html`. Abra a aba **HTML** do Mundo para lê-la ou alterá-la à mão; o Mundo recarrega um instante depois que você para de digitar.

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

- As unidades são metros e graus. O tapete é centrado na origem: x para a direita, y para longe de você, rotação no sentido anti-horário.
- Todo objeto tem um `id` único, uma posição `x` e `y` e, opcionalmente, `rot`, `color` e `label`.
- O `bind` de um robô nomeia as peças do seu canvas pelos ids delas: `left` e `right` recebem listas de motores, `line` recebe os rastreadores de linha da esquerda para a direita, e `sonar`, `sonarServo` e `imu` recebem uma peça cada.
- Os outros tipos são `track` (`loop`, `oval`, `figure8` ou `line`), `box`, `wall`, `cylinder`, `ramp` (`wedge`, `bridge` ou `hill`) e `arm`.

Uma cena comporta até 200 objetos. Um id em `bind` que o circuito não tem é ignorado, então apagar uma peça nunca quebra o Mundo. O labirinto do artigo anterior é construído assim: 16 paredes, uma faixa de fita para o objetivo e um robô de duas rodas.

## Escreva um Mundo livre

Quando o kit não consegue desenhar o que você precisa, `world.html` pode ser qualquer página web. O Velxio coloca um pequeno objeto, `window.velxio`, na frente dos seus scripts; ele é o único elo da página com o circuito.

<video src="/blog/blog-shots/features/3d-world/free-worlds.mp4" poster="/blog/blog-shots/features/3d-world/free-worlds-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Quatro Mundos livres da galeria, acelerados: um robô bípede com catorze servos andando, um quadricóptero voando por uma sala, um robô de mesa com um rosto em OLED e orelhas com servo, e um tocador de música cujo modelo 3D mostra a tela ILI9341 real" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Estes quatro são Mundos livres da galeria: um [bípede com catorze servos](https://velxio.dev/example/esp32-biped-humanoid-3d?utm_source=blog&utm_campaign=3d-world) cujo caminhar é calculado a partir dos ângulos das suas juntas, um [quadricóptero](https://velxio.dev/example/esp32-quadcopter-room-3d?utm_source=blog&utm_campaign=3d-world) cujo controlador de voo lê um MPU-6050 e três sensores de distância, um [robô de mesa](https://velxio.dev/example/esp32-desk-robot-3d?utm_source=blog&utm_campaign=3d-world) que percebe o ambiente por meio de um sensor de movimento, um sensor de luz e um DHT22, e um [tocador de música](https://velxio.dev/example/esp32-music-player-3d?utm_source=blog&utm_campaign=3d-world) cujo modelo 3D mostra a tela ILI9341 que o firmware desenha.

Um Mundo livre conversa com o circuito assim:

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

Três regras fazem um Mundo se comportar:

1. **Mova as coisas no tempo simulado.** Some `f.dt` e avance a física com um passo fixo; desenhe com `requestAnimationFrame`, mas nunca mova nada pelo relógio de parede.
2. **Mova apenas enquanto `f.running` for verdadeiro**, e coloque tudo de volta no estado inicial em `reset`.
3. **Escreva um sensor apenas quando o valor dele mudar,** e meça-o a partir da cena: amostre o chão sob um sensor de linha, lance um raio para um sensor de distância.

A página roda em uma sandbox sem acesso à API do Velxio, à sua conta ou aos seus cookies. Os scripts carregam do jsDelivr, cdnjs, unpkg e esm.sh, de onde vem o three.js.

## Deixe uma IA escrever

Você não precisa escrever o `world.html` sozinho. A barra do Mundo tem duas formas de tê-lo escrito:

- **Velxio AI** abre o assistente com um pedido já escrito a partir do seu circuito. No modo agente, no plano Maker e acima, ele escreve ou altera o Mundo e lê a cena em execução para conferir o resultado. No plano gratuito, ele oferece o modelo inicial de um clique da seção anterior.
- **Copy AI prompt** copia um briefing completo para o ChatGPT, Claude, Gemini ou qualquer outro chat: suas placas, peças, ligações e firmware, o que um Mundo pode ler e escrever, a API `velxio` e as regras acima. Cole, descreva o que você quer no final em qualquer idioma ("um braço robótico que pega o cubo vermelho e o solta na caixa"), depois cole a resposta na aba **HTML** e pressione **Run**.

## O que ter em mente

- **As placas que movem um Mundo** são as que o Velxio emula no seu navegador: as placas Arduino AVR, a Raspberry Pi Pico e a família ESP32. Em um STM32, em uma Raspberry Pi rodando Linux ou em um ESP32 no emulador do lado do servidor, nada no Mundo se move.
- **3D precisa de WebGL.** Sem ele, o Mundo recorre à visualização 2D.
- **A física é simples de propósito:** as rodas não derrapam, os sensores não têm ruído, as colisões empurram um robô para fora sem quicar, e o braço move suas juntas mas não consegue carregar coisas.
- **Som, toque, botões giratórios e interruptores** ainda não fazem parte de um Mundo.

O filtro **3D World** da galeria lista todos os exemplos que trazem um. Abra qualquer um deles e pressione **3D** para ver a cena, depois **Edit** nela, ou abra a aba **HTML** e leia como ela é feita. A [documentação de Mundos](https://velxio.dev/docs/worlds/overview/) tem o formato completo da cena e a API.
