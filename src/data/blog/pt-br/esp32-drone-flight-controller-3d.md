---
author: Velxio
pubDatetime: 2027-01-01T12:00:00Z
title: "Um drone que você pode derrubar quantas vezes quiser: todo o controlador de voo em um único sketch de ESP32"
translationKey: esp32-drone-flight-controller-3d
featured: false
draft: false
tags:
  - robô
  - esp32
  - sensores
  - dfrobot
  - simulação
  - arduino
ogImage: "/blog/blog-shots/projects/esp32-drone-3d/hero.webp"
description: "Um quadricóptero cujo controlador de voo inteiro cabe em um único sketch de ESP32, voando em uma sala simulada. Explicamos como ele encontra o equilíbrio, como as malhas de controle trabalham juntas e quais ganhos mudar quando você quiser vê-lo sofrer."
---

<video src="/blog/blog-shots/projects/esp32-drone-3d/stack.mp4" poster="/blog/blog-shots/projects/esp32-drone-3d/stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="Uma simulação vista duas vezes. Acima, o 3D World: um pequeno quadricóptero decola da sua base e voa pelas paredes de uma sala com piso de madeira. Abaixo, o circuito: um ESP32, quatro motores com seus transistores e diodos, um MPU-6050 e três sensores ultrassônicos, com o monitor serial imprimindo altura, roll e pitch" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Quem já ajustou um drone pequeno conhece a rotina. Você muda um número, carrega a bateria, decola, bate em alguma coisa e vai procurar outra hélice. Depois faz tudo de novo com um número um pouco menor.

Este aqui você pode derrubar a tarde inteira. É um quadricóptero com um ESP32 cujo controlador de voo cabe em um único sketch, e ele voa em uma sala simulada, então uma ideia ruim custa um clique.

O projeto roda no Velxio, um app web que simula eletrônica no navegador. Abaixo, no vídeo, está o circuito: o ESP32, quatro motores, um sensor de movimento e três sensores ultrassônicos. Acima está o **3D World**, uma sala de 4 x 3 m. O World observa a potência que cada motor recebe, calcula como um drone de 95 g se moveria e diz aos sensores o que eles mediriam. Ele não ajuda o drone de forma alguma. Se o sketch errar, ele bate na parede.

Foi isso que tínhamos em mente quando adicionamos 3D ao Velxio. Queríamos ir um passo além do circuito e chegar à máquina que ele controla, incluindo as que são caras de quebrar. Se você estuda sistemas de controle, um drone como este permite praticar antes de chegar perto do laboratório.

[Abra o drone](https://velxio.dev/example/esp32-quadcopter-room-3d?utm_source=blog&utm_campaign=drone-3d) e deixe-o voar enquanto você lê. Você não precisa de conta.

## Sumário

## Decolar

1. Abra o projeto e pressione **Run**, o triângulo verde na barra de ferramentas no topo. A primeira compilação para o ESP32 pode levar um minuto ou mais.
2. Depois de cerca de três segundos as hélices começam a girar. O drone sobe até 90 cm, dá duas voltas pelas paredes e pousa na sua base. Depois faz tudo de novo.
3. No painel no canto superior direito do World, pressione **Gust** para dar um empurrão e ver como ele se recupera. **Sensors** desenha os feixes dos três sensores ultrassônicos.
4. Se ele cair, pressione **Reset drone**.

Estas são as peças:

| Peça | Pinos do ESP32 | Função |
|---|---|---|
| Quatro motores DC, cada um com um MOSFET 2N7000 e um diodo 1N4007 | 16, 17, 18, 19 | Dianteiro esquerdo, dianteiro direito, traseiro esquerdo, traseiro direito |
| DFRobot MPU-6050 (SEN0142) | SDA 21, SCL 22 | Taxas de rotação e aceleração |
| Três DFRobot URM09 (SEN0388) | 25, 26, 27 | Distância para baixo, para frente e para a esquerda |

## O que o sketch faz 230 vezes por segundo

Um quadricóptero cai do céu sozinho. Para se manter no ar, ele precisa corrigir sua posição o tempo todo, e este sketch faz isso cerca de 230 vezes por segundo. A cada volta, ele calcula como o drone está inclinado, decide como ele deveria estar inclinado e define os quatro motores.

### Descobrindo qual lado é para cima

Há dois sensores para isso, e nenhum deles é bom o suficiente sozinho. O giroscópio diz a que velocidade o drone está girando. Se você somar isso, obtém o ângulo, mas os pequenos erros também se acumulam, e depois de um tempo ele está errado. O acelerômetro sente a gravidade, então sabe onde é para baixo, até o drone acelerar e ele sentir isso também.

Juntos eles funcionam bem. O sketch segue o giroscópio e deixa o acelerômetro corrigi-lo um pouquinho a cada vez:

```cpp
roll += gx * dt; pitch += gy * dt; yaw += gz * dt;
float g = sqrtf(ax * ax + ay * ay + az * az);
if (g > 0.85f && g < 1.15f) {
  float k = mode == IDLE ? 0.05f : 0.001f;
  roll += k * (atan2f(ay, az) - roll);
  pitch += k * (atan2f(-ax, az) - pitch);
}
```

Isso é conhecido como filtro complementar. O `if` deixa o acelerômetro de fora quando ele lê muito mais ou muito menos que 1 g, porque então ele está sentindo algo além da gravidade.

O giroscópio também lê um pouco quando nada está se movendo. O sketch mede isso antes de cada decolagem, com o drone parado na base, e subtrai durante o voo.

### Decidindo como se inclinar

Um drone se move para os lados se inclinando. Então, para ficar a 75 cm de uma parede, o sketch precisa de um ângulo, para obter esse ângulo precisa de uma velocidade de rotação, e assim por diante. Cada etapa é um controlador simples que entrega seu resultado para o próximo:

| Malha | Lê | Decide |
|---|---|---|
| Posição | Distância até as paredes | Quanto se inclinar, no máximo 4,5 graus |
| Ângulo | A atitude | A que velocidade girar |
| Taxa | O giroscópio | A diferença entre os motores |
| Altura | O sensor que olha para baixo | O empuxo que os quatro compartilham |

Essa organização é chamada de cascata. Se você tiver que ajustar uma, comece por dentro. Acerte primeiro a malha de taxa, depois a de ângulo, e deixe a de posição para o final.

### Dividindo o trabalho entre quatro motores

Um quadricóptero não tem leme nem flaps. Tudo o que ele pode fazer é girar algumas hélices mais rápido que outras. Se as da esquerda aceleram, ele rola para a direita. Se as de trás aceleram, o nariz desce. Para girar, ele acelera as duas hélices que giram em um sentido e desacelera as outras duas. No código, tudo isso vira uma soma por motor:

```cpp
float mix[4] = { thrust + r - p + y, thrust - r - p - y, thrust + r + p - y, thrust - r + p + y };
for (int i = 0; i < 4; i++) duty[i] = sqrtf(constrain(mix[i], 0.0f, 1.0f));
```

A raiz quadrada parece estranha à primeira vista. O empuxo de uma hélice cresce com o quadrado da sua velocidade, e a raiz cancela isso. Dessa forma os ganhos funcionam igual quando o drone está pairando e quando está subindo.

<video src="/blog/blog-shots/projects/esp32-drone-3d/room.mp4" poster="/blog/blog-shots/projects/esp32-drone-3d/room-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="A câmera de acompanhamento atrás do quadricóptero: ele voa por uma mesa e ao longo da parede da sala, se nivela e vira à direita na esquina" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

## A função que o derrubaria

Se você já usou um sensor ultrassônico com Arduino, já usou `pulseIn()`. Ela espera o eco, e isso é um problema aqui. Com uma parede a 2 m de distância, a espera é de 12 ms, e durante esses 12 ms ninguém está pilotando o drone.

Então os ecos são cronometrados com uma interrupção. Ela anota quando o pulso começa e quando termina, e a malha de controle nunca precisa parar:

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

Os três sensores se revezam, um a cada 15 ms, para não se ouvirem. Vale lembrar disso em qualquer projeto que precise fazer outra coisa enquanto mede.

## Agora piore

Os dois ganhos mais importantes estão no topo do sketch:

```cpp
const float K_ANGLE = 5.0, K_RATE = 0.0147;
```

Aqui estão algumas mudanças para começar. Depois de cada uma, pressione **Run** e depois **Gust**:

- Dobre `K_RATE`. Depois tente um quarto do valor original e compare quanto tempo o drone leva para se acalmar.
- Zere `KI_Z` e baixe `HOVER` de 0.506 para 0.45. Sem esse termo, a malha de altura não consegue compensar um `HOVER` errado.
- Mude `WALL` de 0.75 para 0.5, e ele vai voar mais perto das paredes.

O monitor serial imprime a altura, os ângulos e duas distâncias duas vezes por segundo, então você também pode comparar os números.

## Dê a ele outra missão

Para o último teste deixamos o código em paz e pedimos ao assistente do Velxio, um agente de IA que trabalha no seu projeto aberto:

```text
Change the mission: fly one lap at 90 cm, hover for five seconds
in front of the last wall, then fly the second lap at 60 cm and land.
```

![Velxio depois do pedido: o quadricóptero na sua segunda volta mais baixa no 3D World, o monitor serial com alturas perto de 0,60 m e o assistente descrevendo o novo estado de pairar](/blog/blog-shots/projects/esp32-drone-3d/assistant.webp)

A primeira tentativa dele nem compilou. Ele tinha chamado o novo estado de `HOVER`, e o sketch já usava esse nome para a potência que mantém o drone no ar. Ele leu o erro, renomeou o estado e tentou de novo. Na imagem, o drone está na segunda volta, a cerca de 60 cm.

Para dar a ele sua própria missão, abra o painel do assistente no editor, escolha **Auto** na caixa de mensagem e descreva o voo. **Auto** faz parte do plano Maker e acima. Com uma conta gratuita, **Ask** pode explicar qualquer linha do controlador de voo, e **Plan** dá a você os passos para mudá-lo por conta própria. No plano Pro você também pode [trabalhar a partir do Claude ou do Codex](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects).

## Antes de voar com um de verdade

Por favor, não grave este sketch em um drone real e o jogue para o alto. Ele serve para aprender como funciona um controlador de voo, e um de verdade precisa de mais algumas coisas:

- **Transistores maiores.** O 2N7000 do circuito foi feito para cerca de 200 mA. Motores reais desse tamanho precisam de MOSFETs para vários ampères que abram totalmente com 3,3 V.
- **Um jeito de pará-lo.** Adicione uma chave ou um enlace de rádio que corte os motores, e faça o sketch cortá-los também quando o drone capotar.
- **Algo macio embaixo do sensor de movimento.** As hélices sacodem tudo, e nossa simulação deixa isso de fora. Você provavelmente vai precisar baixar os ganhos.
- **Cuidado.** Teste primeiro sem hélices, e depois com o drone preso e os olhos protegidos.

O primeiro valor a procurar é `HOVER`, a fração do empuxo total que sustenta o peso. Para o nosso, é 0.506. O seu será diferente.

O assistente também consegue construir Mundos 3D, então seu próximo projeto não precisa ser um drone. Se você quiser pilotar esse tipo de máquina na mão, temos [um F450 com seu próprio rádio](https://velxio.dev/example/arduino-f450-drone-radio-3d?utm_source=blog&utm_campaign=drone-3d), com uma placa como controle remoto e outra no ar. E se você preferir robôs que ficam no chão, leia sobre [a aranha e o cachorro que não caía](/blog/posts/robot-dog-and-spider-walking-gaits-3d/), ou [construa um Mundo 3D para o seu próprio circuito](/blog/posts/build-your-own-3d-world/).
