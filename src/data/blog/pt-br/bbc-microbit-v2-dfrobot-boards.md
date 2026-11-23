---
author: Velxio
pubDatetime: 2026-11-23T04:47:00Z
title: "O BBC micro:bit V2 roda no Velxio, com sete placas DFRobot para ele"
translationKey: bbc-microbit-v2-dfrobot-boards
featured: true
draft: false
tags:
  - anúncio
  - microbit
  - micropython
  - dfrobot
  - maqueen
  - robótica
  - parceiros
description: "O BBC micro:bit V2 agora roda no seu navegador no Velxio: o firmware oficial MicroPython em um motor nRF52833 no navegador, com a matriz de LEDs, os botões, o logo de toque, o sensor de movimento, o microfone e o alto-falante. Encaixe-o em uma das sete placas DFRobot, do robô Maqueen Lite ao micro:Driver, e cada uma vem com seu próprio desenho, pinos, driver MicroPython e exemplos."
ogImage: "/blog/blog-shots/features/microbit/microbit-maqueen-lite.webp"
---

O BBC micro:bit V2 está no Velxio. Abra um, escreva MicroPython, pressione Run,
e o programa roda na aba do seu navegador: sem placa na sua mesa, nada para
instalar, em todos os planos.

O que roda é o firmware oficial MicroPython do próprio micro:bit (2.1.1), o
mesmo arquivo que você gravaria na placa real, em um novo motor no navegador para
seu chip nRF52833. Então `display.scroll()` rola na matriz 5x5,
`button_a.was_pressed()` responde a um clique no desenho, o acelerômetro
acompanha o pad de inclinação sob a placa, e `music.play()` sai dos seus
alto-falantes assim que você liga o som no painel de sensores.

![O BBC micro:bit V2 na tela do Velxio mostrando um coração em sua matriz de LEDs](/blog/blog-shots/features/microbit/microbit-v2.webp)

## O que o micro:bit faz no Velxio

- A matriz de LEDs 5x5, os botões A e B e o logo de toque, em um desenho que
  você pode clicar.
- O sensor de movimento (incline o pad sob a placa), e a direção da bússola,
  a temperatura, o nível de luz e o nível de som, definidos no painel de
  sensores da placa.
- O alto-falante, e os pinos: conecte um LED, um potenciômetro, um servo ou um
  sensor Grove aos pads da borda como na placa real.
- Um REPL no monitor serial, e Upload firmware para um `.hex` MicroPython
  feito com python.microbit.org, cujos arquivos abrem no editor.

Quatro exemplos para começar: [Hello](https://velxio.dev/example/microbit-v2-hello),
[Buttons](https://velxio.dev/example/microbit-v2-buttons),
[Spirit level](https://velxio.dev/example/microbit-v2-spirit-level) e
[Thermometer](https://velxio.dev/example/microbit-v2-thermometer).

## Sete placas DFRobot para o micro:bit

Um micro:bit faz mais encaixado em uma placa, e a DFRobot fabrica uma família
delas. Sete estão no Velxio agora, cada uma como "micro:bit V2 on" a placa:
o micro:bit desenhado deitado em seu soquete, para que você possa ver a matriz e
pressionar os botões, e os conectores, chips e peças da própria placa ao
redor dele.

![O micro:bit V2 encaixado em um robô DFRobot Maqueen Lite na tela do Velxio](/blog/blog-shots/features/microbit/microbit-maqueen-lite.webp)

- **Maqueen Lite** (ROB0148-EN) e **Maqueen Lite V5** (MBT0046): os
  pequenos robôs da DFRobot para o micro:bit. Dois motores atrás do controlador
  do próprio robô, sensores de linha, faróis, LEDs RGB e um soquete para um
  sensor ultrassônico. Abra o
  [seguidor de linha](https://velxio.dev/example/microbit-v2-maqueen-lite-line),
  o exemplo [dirigir e desviar](https://velxio.dev/example/microbit-v2-maqueen-lite-drive)
  ou as [luzes](https://velxio.dev/example/microbit-v2-maqueen-lite-v5-lights) do Lite V5.
- **micro:Driver** (DFR0548): quatro motores DC e oito servos a partir de um
  chip PCA9685. [Dois servos e um motor](https://velxio.dev/example/microbit-v2-micro-driver-servos).
- **micro:IO-BOX** (MBT0005): dois motores em um borne de parafuso, nove headers
  IO de 3 pinos, portas UART e I2C e um buzzer. [Dois motores para frente e para trás](https://velxio.dev/example/microbit-v2-io-box-motors).
- **IO Extender** (MBT0008), **micro:Mate** (DFR0518) e **Robotics & Power
  IO Extender** (DFR1231): placas de breakout com headers de 3 pinos para sensores
  e atuadores Gravity. Cada uma vem com um exemplo que mostra o nível de um sensor de luz
  na matriz:
  [IO Extender](https://velxio.dev/example/microbit-v2-io-extender-light),
  [micro:Mate](https://velxio.dev/example/microbit-v2-micro-mate-light),
  [Robotics & Power IO Extender](https://velxio.dev/example/microbit-v2-robotics-io-extender-light).

Uma placa com chips abre com um pequeno programa e um driver MicroPython
já em seus arquivos (`maqueen.py`, `maqueen_v5.py`, `microdriver.py`,
`microiobox.py`). Os drivers escrevem os mesmos bytes que os próprios
blocos MakeCode da DFRobot, então o que você aprende no Velxio se aplica à placa.

## O Maqueen Lite em um Mundo 3D

Um Mundo Velxio coloca seu circuito em uma cena 3D. Com um Maqueen Lite na
tela, o robô do Mundo é o próprio Maqueen: seus dois motores, seus sensores de linha
e suas luzes são as peças do robô, e o seguidor de linha o conduz
por uma pista enquanto o firmware lê os sensores.

![Um Maqueen Lite seguindo uma linha preta em um Mundo 3D do Velxio](/blog/blog-shots/features/microbit/maqueen-world.webp)

## O que ainda não é modelado

- Rádio entre dois micro:bits, e Bluetooth.
- MakeCode: blocos não estão no Velxio, e um `.hex` do MakeCode ainda não é suportado
  (apenas MicroPython por enquanto).
- Arduino e C++ para o micro:bit.

## Obtenha as placas

O micro:bit em si é vendido através de [microbit.org](https://microbit.org/buy/).
As placas DFRobot:
[Maqueen Lite](https://www.dfrobot.com/product-1783.html?tracking=rzqVux),
[Maqueen Lite V5](https://www.dfrobot.com/product-2937.html?tracking=rzqVux),
[micro:Driver](https://www.dfrobot.com/product-1738.html?tracking=rzqVux),
[micro:IO-BOX](https://www.dfrobot.com/product-1847.html?tracking=rzqVux),
[IO Extender](https://www.dfrobot.com/product-1867.html?tracking=rzqVux),
[micro:Mate](https://www.dfrobot.com/product-1699.html?tracking=rzqVux) e
[Robotics & Power IO Extender](https://www.dfrobot.com/product-2963.html?tracking=rzqVux).

Os links da DFRobot são links de afiliado: uma compra através deles apoia
o Velxio sem custo extra para você.

BBC micro:bit é uma marca registrada da Micro:bit Educational Foundation.
O Velxio funciona com o micro:bit; ele não é fabricado nem endossado pela
Foundation.
