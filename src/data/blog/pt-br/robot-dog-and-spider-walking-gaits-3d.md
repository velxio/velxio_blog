---
author: Velxio
pubDatetime: 2026-12-31T12:00:00Z
title: "Um número errado e este robô aranha perde o equilíbrio: como andam os robôs de quatro patas"
translationKey: robot-dog-and-spider-walking-gaits-3d
featured: false
draft: false
tags:
  - robô
  - esp32
  - servo
  - simulação
  - arduino
ogImage: "/blog/blog-shots/projects/walking-robots-3d/hero.webp"
description: "Uma aranha robô com oito servos e um cachorro robô com doze, ambos em um ESP32. Explicamos como eles mantêm o equilíbrio enquanto andam, o que aconteceu quando tentamos fazê-los cair e como repetir isso em uma simulação 3D."
---

<video src="/blog/blog-shots/projects/walking-robots-3d/compare.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/compare-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="510" aria-label="Duas cópias da mesma aranha robô branca andam lado a lado. A da esquerda segue firme; a da direita, com um ângulo alterado, fica para trás, e o ponto que marca seu centro de massa fica amarelo na borda dos pés" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Essas duas aranhas rodam o mesmo sketch, e só um número é diferente. O ângulo de servo chamado `MID` é 114 na da esquerda e 130 na da direita. Isso basta para arruinar a caminhada: ela balança para trás a cada passo, arrasta os pés e fica para trás. Depois de 17 segundos, a primeira andou 41 cm e a outra, 27.

Fizemos esse clipe depois de uma pequena vergonha. Nosso plano para este artigo era pegar um cachorro robô, mudar um valor na caminhada dele e filmar ele caindo. Tentamos com vários valores, e o cachorro se recusou a cair. A aranha foi a que nos deu o vídeo. Mais sobre isso abaixo, porque o motivo é interessante.

Os dois robôs são projetos no Velxio, um app web que simula eletrônica no navegador. Cada um tem um ESP32 e seus servos no circuito, e um **3D World** ao lado, onde o robô se move de acordo com os ângulos que o sketch escreve:

| Robô | Servos | Como o sketch pensa | Abrir |
|---|---|---|---|
| Aranha | 8, dois em cada perna | Em ângulos de servo, a partir de uma lista curta | [Abrir a aranha robô](https://velxio.dev/example/esp32-quadruped-spider-3d?utm_source=blog&utm_campaign=walking-3d) |
| Cachorro | 12, três em cada perna | Em posições dos pés, com cinemática inversa | [Abrir o cachorro robô](https://velxio.dev/example/esp32-quadruped-dog-3d?utm_source=blog&utm_campaign=walking-3d) |

Você pode rodar os dois sem conta. Eles vêm de um desejo antigo nosso, um lugar no navegador onde dá para trabalhar no circuito e no corpo de um robô ao mesmo tempo. O Velxio já rodava as placas, e os 3D Worlds acrescentam o corpo. Pode ser um robô que você projeta, como a aranha, ou um que já existe. A galeria também tem vários [robôs que você pode comprar](https://velxio.dev/robot-simulator?utm_source=blog&utm_campaign=walking-3d), para você escrever o código antes de a caixa chegar.

## Sumário

## Coloque-os para andar

1. Abra um dos robôs da tabela e pressione **Run**, o triângulo verde na barra de ferramentas no topo. A primeira compilação para o ESP32 pode levar um minuto ou mais.
2. No painel no canto superior direito do World, ative **Balance**. Você verá um ponto para o centro de massa e linhas entre os pés que estão no chão. Deixe ativado, já que o resto do artigo é sobre esse ponto.
3. Arraste **Take apart** para abrir o robô e ver qual servo move o quê.

## Três pés no chão

Empurre uma cadeira até que ela fique apoiada em três pernas. Ela se mantém de pé enquanto o peso estiver em algum lugar sobre essas três. É só isso que existe na forma como esses robôs andam, chamada de marcha rasteira, que se parece muito com um gato espreitando algo.

Se você levantar um pé que está sustentando o peso, o robô cai sobre ele. Então a caminhada vai e volta entre dois movimentos:

- **Deslocar:** os quatro pés ficam no chão e o corpo se move sobre três deles.
- **Dar o passo:** o pé livre sobe, avança e desce, enquanto o corpo espera.

É lento, mas você poderia pará-lo a qualquer momento e o robô continuaria de pé. Um cachorro que trota ou corre não consegue fazer isso.

## A aranha e seus cinco ângulos

<video src="/blog/blog-shots/projects/walking-robots-3d/spider-code.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/spider-code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Uma simulação vista de três formas. À esquerda, o sketch da aranha no editor, parando nos três ângulos do quadril e em walk(), as seis linhas de um passo. No alto à direita, a aranha robô rasteja sobre um piso de ladrilhos, uma perna no ar por vez. Abaixo, o circuito: um ESP32 e os oito servos, girando no ritmo do robô" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Cada perna da aranha tem dois servos. Um balança a perna sobre o chão e o outro levanta o pé. O legal é que o primeiro servo só usa três posições, e o segundo, apenas duas:

```cpp
const int DIAG = 90, MID = 114, SIDE = 135;
const int DOWN = 111, UP = 136;
```

E com esses cinco números você pode escrever a caminhada inteira em seis linhas:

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

`FL`, `FR`, `RL` e `RR` são as pernas dianteira esquerda, dianteira direita, traseira esquerda e traseira direita. `stepLeg()` levanta um pé, balança a perna e o coloca de volta no chão. `push()` move os quatro quadris de uma vez com todos os pés no chão, e é aí que a aranha realmente avança, cerca de 4 cm por ciclo.

Entre os ciclos, ela olha para a frente com um HC-SR04. Se houver algo a 20 cm ou menos, ela vira à esquerda: as pernas direitas andam para a frente e as esquerdas, para trás.

Essa é uma boa forma de escrever sua primeira marcha, porque você consegue ler e ajustar à mão. O preço é que os pés se movem em arcos ao redor dos quadris, então eles sempre raspam um pouco o chão.

## O cachorro pensa nos pés

<video src="/blog/blog-shots/projects/walking-robots-3d/dog-code.mp4" poster="/blog/blog-shots/projects/walking-robots-3d/dog-code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Uma simulação vista de três formas. À esquerda, o sketch do cachorro no editor, parando na cinemática inversa de uma perna e em SWAY, a inclinação do corpo. No alto à direita, o 3D World: um cachorro robô branco e laranja levanta um pé por vez e se inclina sobre os outros três. Abaixo, o circuito: um ESP32 e os doze servos de suas pernas" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

O cachorro tem três servos por perna, doze no total. Escolher doze ângulos à mão para cada momento da caminhada levaria uma eternidade. O sketch dele faz o contrário: decide onde cada pé precisa estar e depois calcula os ângulos que o colocam lá. Isso se chama cinemática inversa, e parece pior do que é.

A coxa e a canela medem 50 mm cada. Trace uma linha do quadril até o pé e você tem um triângulo com três lados conhecidos. A lei dos cossenos dá o ângulo do joelho, e então você gira a coxa até a perna apontar para o pé:

```cpp
float c = (px * px + h * h - THIGH_LEN * THIGH_LEN - SHANK_LEN * SHANK_LEN) / (2 * THIGH_LEN * SHANK_LEN);
c = constrain(c, -1.0f, 1.0f);
float knee = -acosf(c);
float thigh = atan2f(-px, h) - atan2f(SHANK_LEN * sinf(knee), THIGH_LEN + SHANK_LEN * cosf(knee));
```

`px` é o quanto o pé está à frente do quadril e `h` é o quanto abaixo. Não remova o `constrain()`. Se você pedir um ponto que a perna não alcança, `acosf()` recebe um número acima de 1 e retorna algo que não é um número, e um servo não sabe o que fazer com isso.

Depois que essa parte funciona, a caminhada é escrita em milímetros:

| Constante | Valor | Significado |
|---|---|---|
| `ADVANCE` | 25 mm | Quanto o corpo avança em cada inclinação |
| `SWAY` | 13 mm | Quanto ele se inclina para o lado primeiro |
| `LIFT` | 15 mm | Quão alto um pé sobe |
| `HALF_MS` | 800 ms | Uma inclinação e os passos das duas pernas de um lado |

Com esses valores, o cachorro anda a cerca de 3 cm por segundo. Ele dá a volta em um quadrado de 45 cm e gira no próprio eixo em cada canto. O giro é a mesma caminhada, com os pés posicionados em um círculo ao redor do corpo.

## O cachorro que não caía

De volta ao nosso experimento fracassado. `SWAY` é o quanto o cachorro se inclina para o lado antes de levantar uma pata, e vale 13 mm. Esperávamos que ele caísse com 3, então tentamos 3, depois 0 e depois um número negativo, que o faz inclinar para o lado errado. Ele continuou andando.

O que mudou foi a margem, a distância entre o centro de massa e a borda do triângulo. No seu ponto mais apertado, ela passou de 16 mm para 10, depois para 8 e depois para 5. O cachorro mantém as patas bem afastadas, e isso foi suficiente para salvá-lo em uma simulação com servos perfeitos e um piso plano. Na sua mesa, com servos que cedem um pouco, esses milímetros são os que vão fazer falta.

A aranha tem menos folga. Você pode repetir o que fizemos no primeiro vídeo: abra o projeto, mude `MID` de 114 para 130, ative **Balance** e pressione **Run**. Com 130, os quadris não empurram o corpo o suficiente antes de a próxima pata subir. O ponto fica amarelo quando chega à borda do triângulo, o robô balança de volta sobre aquela pata e as outras deslizam pelo chão cerca de três vezes mais do que na caminhada boa.

O que tiramos disso é ficar de olho no corpo. O programa roda sem erros em todos esses casos, e o monitor serial parece normal.

## Diga oi primeiro

Depois quisemos que a aranha fosse um pouco mais educada, então pedimos ao assistente do Velxio. É um agente de IA que lê o sketch do seu projeto aberto, altera e executa:

```text
Make the spider say hello before it starts to walk: lift the front right leg,
wave it from side to side three times, put it down and then walk as before.
```

![Velxio depois do pedido: a aranha andando no 3D World com seu triângulo de equilíbrio desenhado, o circuito com seus servos e o assistente com as duas linhas que a placa real deveria imprimir](/blog/blog-shots/projects/walking-robots-3d/assistant.webp)

Ficou pronto em um minuto e meio. A aranha levanta a pata dianteira direita, acena três vezes e começa a andar. Também tínhamos pedido que ele ensinasse o cachorro a sentar, o que é bem mais difícil, e interrompemos depois de nove minutos, enquanto ele ainda trabalhava na pose. Se você tem uma mudança grande em mente, peça em passos pequenos.

Ele também consegue montar o 3D World para um robô seu, partindo do seu circuito, o que é útil para um projeto escolar ou universitário quando há só um robô real para a turma inteira.

Você o encontra no painel do assistente no editor. Escolha **Auto** na caixa de mensagem e descreva o movimento. **Auto** vem com o plano Maker e acima. Em uma conta gratuita, você pode usar **Ask** para ter o código explicado e **Plan** para obter os passos. Com o plano Pro, você também pode [conectar Claude ou Codex](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects) ao seu projeto.

## Se você for construir um

- Alimente os servos separadamente. Os dois circuitos usam duas células de íon-lítio e um conversor de 5 V. Para os doze servos do cachorro, use um conversor que forneça 5 A ou mais e coloque 1000 µF na saída dele.
- Meça suas próprias pernas. `THIGH_LEN`, `SHANK_LEN`, `HIP_X` e `LEG_OUT` precisam corresponder ao seu robô, ou os pés vão parar em outro lugar.
- Segure o robô no ar na primeira vez que ligá-lo. Os servos das pernas esquerda e direita são montados como imagens espelhadas, e se um sinal na tabela `SIGN` estiver errado, você vai querer descobrir antes que ele empurre contra a mesa.
- Comece mais devagar do que na simulação. Servos reais chegam atrasados, esquentam e cedem sob carga.

Se doze servos parecem muitos para um primeiro robô, [o Otto anda com quatro](/blog/posts/otto-biped-robot-3d/).

O cachorro é baseado no Quadruped Robot 9G, de lethic, publicado no Hackster.io sob a licença Apache 2.0. Fizemos o corpo da aranha, as duas marchas e os dois sketches para esses exemplos.
