---
author: Velxio
pubDatetime: 2026-12-07T21:00:00Z
title: "Um seguidor de linha e um solucionador de labirinto, rodando o firmware real em um Mundo 3D"
translationKey: line-follower-and-maze-robots-3d-world
featured: true
draft: false
tags:
  - robô
  - esp32-s3
  - dfrobot
  - sensores
  - simulação
  - arduino
ogImage: "/blog/blog-shots/projects/robots-3d-world/card-wide.webp"
description: "Este artigo percorre dois robôs em uma DFRobot Romeo ESP32-S3 que rodam no Mundo 3D do Velxio: um seguidor de linha de quatro rodas que para diante de obstáculos, e um robô de duas rodas que encontra o meio de um labirinto pela regra da mão esquerda. Como o circuito e a cena 3D se conectam, como cada robô percebe e decide, o código por trás disso, e como rodar os dois no navegador."
---

<video src="/blog/blog-shots/projects/robots-3d-world/line-stack.mp4" poster="/blog/blog-shots/projects/robots-3d-world/line-stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="Uma simulação vista duas vezes. Acima, o Mundo 3D: um robô de quatro rodas segue um circuito de fita preta, uma caixa laranja aparece na reta mais distante e o robô para diante dela, depois segue em frente quando a caixa some. Abaixo, o mesmo momento no circuito: a placa Romeo ESP32-S3 com seus quatro motores com engrenagem, cujas leituras de rpm caem para zero enquanto o robô espera, e o monitor serial, onde o firmware imprime seus sensores de linha e uma distância que cai para 9 cm" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

O vídeo acima é uma simulação, vista de dois lados. Embaixo está um circuito no editor do Velxio: uma placa DFRobot Romeo ESP32-S3, quatro motores com engrenagem, três rastreadores de linha e um sensor ultrassônico, com o monitor serial ao lado deles. Em cima está o **Mundo 3D** desse circuito: o robô que ele formaria, em um tapete com um circuito de fita. Pressione **Run** e o firmware no ESP32-S3 emulado aciona os motores na tela, os motores acionam as rodas no Mundo, e o Mundo informa aos sensores na tela o que eles veem. Quando uma caixa aparece diante do robô, o sensor ultrassônico a detecta, o firmware para os motores, e o monitor serial mostra a distância caindo para 9 cm.

O firmware é um sketch Arduino comum para a placa real. Nada nele sabe que o robô é simulado. Este artigo examina dois robôs que funcionam assim, ambos na galeria de exemplos do Velxio:

| Robô | O que faz | Peças | Abrir |
|---|---|---|---|
| Seguidor de linha Romeo ESP32-S3 | Segue um circuito de fita e para diante de obstáculos | 4 motores com engrenagem, 3 rastreadores de linha Gravity, um sensor ultrassônico URM09 | [velxio.dev/example/dfrobot-romeo-esp32s3-line-robot-3d](https://velxio.dev/example/dfrobot-romeo-esp32s3-line-robot-3d?utm_source=blog&utm_campaign=robots-3d-world) |
| Solucionador de labirinto Romeo ESP32-S3 | Encontra o meio de um labirinto 5 x 5 pela regra da mão esquerda | 2 motores DC, um URM09 em um servo, um rastreador de linha, um LED | [velxio.dev/example/dfrobot-romeo-esp32s3-maze-3d](https://velxio.dev/example/dfrobot-romeo-esp32s3-maze-3d?utm_source=blog&utm_campaign=robots-3d-world) |

## Sumário

## Como rodá-los

1. Abra um dos dois exemplos da tabela. O sketch, o circuito e o Mundo carregam juntos.
2. Pressione **Run**. O Velxio compila o sketch para o ESP32-S3 e o inicia. A primeira compilação de um sketch pode levar até um minuto; depois disso, ela vem do cache de build.
3. A área do editor muda para o Mundo, com o circuito ainda ao lado. Veja os motores girarem na tela enquanto o robô se move.
4. Abra o monitor **Serial** para ler o que o firmware imprime: os sensores de linha e a distância para o seguidor de linha, uma linha por célula para o solucionador de labirinto.
5. Use os controles do próprio Mundo: **Camera** para orbitar, seguir o robô ou olhar de cima, o botão de tela cheia para dar ao Mundo a janela inteira e, no seguidor de linha, **Obstacle** para soltar uma caixa na pista.

Você pode rodar os dois sem hardware e sem fazer login.

## Como o circuito e o Mundo se conectam

O circuito e o Mundo são duas metades de uma mesma simulação, unidas pelas peças na tela.

![O ciclo entre o firmware e o Mundo: o ESP32-S3 emulado roda o firmware e define seus pinos; o Velxio lê o acionamento de cada motor e o ângulo de cada servo e os envia ao Mundo; o Mundo move o robô e mede a cena, o piso sob cada rastreador de linha e a parede mais próxima diante do sensor de distância; o Velxio grava essas leituras nas peças dos sensores, e o firmware as lê com digitalRead e pulseIn](/blog/blog-shots/projects/robots-3d-world/world-loop.svg)

1. **O firmware define os pinos.** Na Romeo ESP32-S3 cada motor tem um driver DRV8876 na placa: um pino define a direção, um pino PWM define a velocidade.
2. **O Velxio lê os motores.** Ele calcula o acionamento de cada motor, de -1 a 1, através do que estiver entre o pino e o motor: um driver embutido aqui, um L293D ou um transistor em outros circuitos. O mesmo vale para o ângulo de um servo.
3. **O Mundo move o robô.** As rodas de cada lado seguem o acionamento dos motores daquele lado, com um pouco de inércia e uma pequena zona morta, e o robô para contra paredes e caixas.
4. **O Mundo mede a cena.** Ele amostra o piso sob cada rastreador de linha e lança raios do sensor ultrassônico até o obstáculo mais próximo.
5. **O Velxio grava as leituras nas peças dos sensores,** e o firmware as lê no próximo `digitalRead()` ou `pulseIn()`, como leria o sensor real.

Isso acontece cerca de 125 vezes por segundo simulado. O Mundo roda no relógio simulado da placa, não no relógio da sua parede: se o seu computador roda a simulação na metade da velocidade, o robô também se move na metade da velocidade, e seu movimento ainda concorda com o `millis()` do firmware.

## O seguidor de linha

O primeiro robô é um carro de quatro rodas no estilo de um kit DFRobot 4WD. O Romeo ESP32-S3 tem quatro drivers de motor na placa, então a fiação é curta:

| Peça | Romeo ESP32-S3 |
|---|---|
| Motores com engrenagem dianteiro-esquerdo, dianteiro-direito, traseiro-esquerdo, traseiro-direito (50:1) | M1, M2, M3, M4 |
| Sensores de linha Gravity SEN0017, esquerdo, central e direito | GPIO 4, 5, 6 |
| Sensor ultrassônico Gravity URM09 (SEN0388), modo Trig | GPIO 16 |

O Mundo é um tapete de 2,4 x 1,6 m com um circuito de 2,1 x 0,9 m de fita preta de 22 mm. Os três sensores de linha ficam a 18 mm de distância entre si ao longo do para-choque dianteiro, então em uma reta o central fica sobre a fita e os dois externos ficam sobre o branco.

<video src="/blog/blog-shots/projects/robots-3d-world/line-follow.mp4" poster="/blog/blog-shots/projects/robots-3d-world/line-follow-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="A câmera de acompanhamento do Mundo atrás do robô de quatro rodas: ele dirige ao longo da fita preta, faz uma curva, e o cone azul-claro do seu sensor ultrassônico varre à frente dele" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

### Como ele decide

Cada sensor lê LOW sobre a fita preta e HIGH sobre o tapete branco. O sketch transforma as três leituras em um de cinco movimentos:

| Esquerdo | Central | Direito | O que o robô faz |
|---|---|---|---|
| qualquer | qualquer | qualquer | Se o URM09 ler menos de 15 cm: para e espera |
| preto | qualquer | branco | Vira à esquerda: rodas esquerdas a 40, rodas direitas a 170 |
| branco | qualquer | preto | Vira à direita: rodas esquerdas a 170, rodas direitas a 40 |
| outro | preto | outro | Em frente a 150 dos dois lados |
| sem fita sob o central ou um lado | | | Perdido: gira de volta para o lado para o qual virou por último |

As velocidades são valores de PWM de 0 a 255. Este é o loop que faz isso, como está no exemplo:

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

`drive(left, right)` define os dois motores de cada lado juntos: o pino de direção a partir do sinal, o ciclo de trabalho do PWM a partir da magnitude. O robô vira como um tanque, fazendo um lado girar mais rápido que o outro.

### Parando diante de um obstáculo

O URM09 no modo Trig usa um único pino nos dois sentidos: o sketch envia um pulso de 10 µs, transforma o pino em entrada, e mede o tempo do eco. A distância em centímetros é o tempo do eco em microssegundos dividido por 58.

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

No Mundo, o feixe do sensor é um leque de cinco raios, separados por 6 graus, e a leitura é a coisa mais próxima que eles atingem. Pressione **Obstacle** e uma caixa cai sobre a reta mais distante. O firmware decide a 15 cm, mas o robô para a 8 a 11 cm da caixa: ele faz o ping a cada 50 ms, e os motores continuam por um instante depois que o acionamento cai a zero, como em um robô real. No vídeo no topo deste artigo, o monitor serial mostra a leitura se estabilizar em 9 a 10 cm. Pressione **Obstacle** novamente e o robô segue em frente.

Uma volta do circuito leva cerca de 16 segundos de tempo simulado, e o robô nunca se afasta mais de 8 mm do meio da fita.

## O solucionador de labirinto

O segundo robô é um carro de duas rodas com um sensor ultrassônico em um servo. O trabalho dele é encontrar o meio de um labirinto que nunca viu.

<video src="/blog/blog-shots/projects/robots-3d-world/maze-stack.mp4" poster="/blog/blog-shots/projects/robots-3d-world/maze-stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="O solucionador de labirinto em três vezes a velocidade real. Acima, o labirinto visto de cima: o robô azul para em cada célula, o feixe do sonar gira para a esquerda, para a frente e para a direita, e ele avança do canto até a almofada verde no meio. Abaixo, o circuito: o Romeo ESP32-S3, os dois motores, o servo que gira o URM09, e o LED que acende quando o robô chega ao objetivo, com o monitor serial imprimindo uma linha por célula" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

O vídeo roda em três vezes a velocidade real. O labirinto tem 5 x 5 células de 30 cm, com paredes de 10 cm de altura. O robô começa no canto sudoeste, virado para o norte. O objetivo é a célula do meio, marcada com uma almofada de fita verde-escura no chão.

| Peça | Romeo ESP32-S3 |
|---|---|
| Motores DC esquerdo e direito | M1 e M2, modo PH/EN (com o jumper PMODE encaixado) |
| Sensor ultrassônico Gravity URM09, modo Trig | GPIO 16 |
| Servo que gira o URM09 | GPIO 38, alimentado pelo conector de 5 V |
| Rastreador de linha Gravity, sob o bico | GPIO 4, LOW sobre a fita |
| LED verde com resistor de 220 ohms | GPIO 5, aceso no objetivo |

### A regra da mão esquerda

O robô mantém uma parede à sua esquerda. Em cada célula ele para e olha: primeiro à esquerda, depois à frente, depois à direita, só até onde precisa. Ele pega o primeiro caminho aberto, nessa ordem, e só volta quando os três estão fechados.

![O labirinto do exemplo visto de cima com o caminho do robô: do início no canto sudoeste ele segue a parede à sua esquerda por 22 células, voltando em dois becos sem saída, até a almofada do objetivo na célula do meio](/blog/blog-shots/projects/robots-3d-world/maze-path.svg)

A regra funciona porque este labirinto tem exatamente um caminho entre quaisquer duas células. Todas as suas paredes formam então uma peça conectada com a parede externa, e um robô que mantém a mão nessa peça visita cada célula por vez, inclusive a do meio. Aqui ele chega lá depois de 22 células e dois becos sem saída, em cerca de 51 segundos de tempo simulado. Duas coisas quebram isso, e vale a pena testar as duas: tire uma parede para que o labirinto tenha um laço, e o robô pode ficar girando para sempre; tire a almofada de fita, e ele nunca sabe que chegou.

O firmware imprime uma linha por célula, com o que mediu e o que escolheu:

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

Uma parede conta como fechada quando a leitura é menor que 22 cm. Do meio de uma célula, uma parede ao lado do robô lê cerca de 13 cm e uma parede à frente cerca de 5 cm.

### Olhando com um único sensor

<video src="/blog/blog-shots/projects/robots-3d-world/maze-follow.mp4" poster="/blog/blog-shots/projects/robots-3d-world/maze-follow-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="A câmera de acompanhamento do Mundo atrás do robô do labirinto: ele para em uma célula, o feixe azul-claro do seu sensor ultrassônico gira para a parede da esquerda, depois para a frente, e o robô vira e entra na célula seguinte" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Um sensor em um servo precisa ser lido com cuidado, porque uma leitura feita enquanto o servo ainda está girando mede a parede errada. O sketch só aceita uma leitura quando três coisas valem:

- o servo teve tempo de chegar (o sketch considera 600 graus por segundo) e mais 0,12 s para se acomodar;
- o ping que a produziu foi enviado depois disso;
- ela concorda com a leitura anterior dentro de 0,3 cm.

O eco é cronometrado por uma interrupção em vez de `pulseIn()`, então o loop nunca espera por ele:

```cpp
void IRAM_ATTR onEcho() {
  if (digitalRead(SONAR)) echoRise = micros();
  else if (echoRise) { echoUs = micros() - echoRise; echoDone = true; }
}
```

O servo também não precisa de biblioteca: o sketch o aciona pelo periférico LEDC do ESP32-S3 a 50 Hz, com um pulso de 544 a 2400 µs para 0 a 180 graus.

### Movendo sem encoders

O robô não tem encoders de roda nem giroscópio. Ele anda uma célula, ou vira um quarto de volta, pelo acionamento que dá aos motores: ele sabe que o acionamento total é 0,553 m/s (rodas de 66 mm a 160 rpm), então soma acionamento vezes velocidade vezes tempo até ter coberto 30 cm ou virado 90 graus, aumentando e diminuindo o acionamento para não passar do ponto.

Navegação por estimativa assim deriva, então o robô se corrige pelas paredes que lê enquanto está parado:

- uma parede à frente diz o quão adiante na célula ele parou: antes de virar, ele avança ou recua devagar até o meio;
- uma parede ao lado diz a que distância ele está do meio do corredor;
- a parede da esquerda lida antes e depois de um movimento reto diz o quanto seu rumo virou no caminho.

Cada correção é incorporada ao próximo movimento.

## Mais robôs na galeria

O mesmo Mundo aciona outros robôs. Abra a galeria e filtre por **3D World** para ver todos; estes são os que seguem linhas ou desviam de obstáculos:

| Exemplo | Placa | O que mostra |
|---|---|---|
| [Seguidor de linha 2WD Arduino Uno](https://velxio.dev/example/uno-l293d-line-follower-3d?utm_source=blog&utm_campaign=robots-3d-world) | Arduino Uno | Um driver L293D, dois motores DC e três rastreadores de linha |
| [Dois seguidores de linha ESP32 correndo](https://velxio.dev/example/esp32-line-race-3d?utm_source=blog&utm_campaign=robots-3d-world) | 2 x ESP32 | Duas placas com seus próprios firmwares em uma pista, voltas cronometradas pelo relógio de cada placa |
| [Desviador de obstáculos ESP32](https://velxio.dev/example/esp32-obstacle-avoider-3d?utm_source=blog&utm_campaign=robots-3d-world) | ESP32 | Um HC-SR04 que faz o robô recuar e virar abaixo de 25 cm |
| [Tanque Devastator](https://velxio.dev/example/dfrobot-devastator-tank-avoidance?utm_source=blog&utm_campaign=robots-3d-world) | DFRobot Romeo BLE | O exemplo de desvio da DFRobot, um URM37 em um servo, uma arena com rampas |
| [Seguidor de linha Maqueen Lite](https://velxio.dev/example/microbit-v2-maqueen-lite-line-3d?utm_source=blog&utm_campaign=robots-3d-world) | BBC micro:bit V2 em um Maqueen Lite | MicroPython no Track Map da DFRobot, nada para ligar |
| [Seguidor de linha Maqueen Plus V2](https://velxio.dev/example/microbit-v2-maqueen-plus-v2-line-3d?utm_source=blog&utm_campaign=robots-3d-world) | BBC micro:bit V2 em um Maqueen Plus V2 | Cinco sensores de linha no mesmo mapa |

## O que a simulação deixa de fora

Os robôs do Mundo são ideais, e um real não é:

- **Sem derrapagem de roda e sem ruído de sensor.** Os dois motores de um robô são iguais, e cada um gira em proporção ao seu PWM. Um motor real precisa de mais acionamento para partir, e os dois lados diferem.
- **O feixe ultrassônico é um leque de cinco raios** dentro de 12 graus para cada lado, não um cone real com ecos em superfícies inclinadas.
- **O chão é plano**, exceto pelas rampas que você colocar.

O firmware não muda entre o simulador e o robô na sua mesa, mas os números dele podem mudar. Para o solucionador de labirinto, meça `MAX_SPEED` no seu robô primeiro, depois ajuste `MIN_DRIVE`, `STALL` e `CREEP`: o sketch os lista em "What you may tune". Para o seguidor de linha, comece com `CRUISE` e as duas velocidades de curva.

As execuções também podem variar um pouco de uma para outra, porque o Mundo recebe o tempo simulado em passos cujo tamanho depende da velocidade do seu navegador. Quando uma leitura fica perto de um limiar, como uma parede na borda dos 22 cm que o solucionador de labirinto usa, ela pode pender para um lado em uma execução e para o outro na seguinte, e o robô toma um caminho diferente. A regra da mão esquerda ainda o leva ao meio, como levaria um robô real cujo sensor lesse uma parede um pouco diferente.

## Experimente a seguir

- No seguidor de linha, mude `CRUISE` e as velocidades de curva e veja o robô cortar ou passar das curvas. Mude `STOP_CM`, pressione **Obstacle**, e veja onde ele para.
- No solucionador de labirinto, mude `WALL_CM` ou `CRUISE` e leia o log serial: ele mostra cada parede que o robô mediu e cada escolha que fez.
- Os dois Mundos podem ser editados: você pode mover a caixa, apagar uma parede do labirinto ou adicionar obstáculos seus. O próximo artigo explica como [construir seu próprio Mundo 3D](/blog/posts/build-your-own-3d-world/), para estes robôs ou para um circuito seu.
