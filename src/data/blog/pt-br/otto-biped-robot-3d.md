---
author: Velxio
pubDatetime: 2026-12-28T12:00:00Z
title: "Este robô anda com quatro servos e sem joelhos: a matemática por trás do Otto, em 3D"
translationKey: otto-biped-robot-3d
featured: true
draft: false
tags:
  - robô
  - esp32
  - servo
  - sensores
  - simulação
  - arduino
ogImage: "/blog/blog-shots/projects/otto-biped-3d/hero.webp"
description: "O Otto é um pequeno robô impresso que anda com quatro servos e pernas que não dobram. Explicamos as ondas senoidais por trás da caminhada, como ele desvia de obstáculos e como rodar o sketch de ESP32 em 3D antes de montar um."
---

<video src="/blog/blog-shots/projects/otto-biped-3d/stack.mp4" poster="/blog/blog-shots/projects/otto-biped-3d/stack-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="900" aria-label="Uma simulação vista duas vezes. Em cima, o Mundo 3D: um pequeno bípede branco com pés azuis anda por um piso de ladrilhos, rolando de um pé para o outro. Embaixo, o mesmo momento no circuito: um ESP32, quatro servos cujos braços oscilam, o pacote de baterias com seu conversor de 5 V e um HC-SR04" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Sempre gostei de robótica. O que eu nunca encontrava era um programa que rodasse no navegador e me deixasse modelar um robô em 3D junto com o circuito dele, com um ESP32 ou um Arduino dentro. Sou o David, e faço o Velxio, um app web que simula eletrônica. Ele já conseguia rodar essas placas, então um dia a pergunta virou por que o robô também não estava lá. Foi assim que começaram os Mundos 3D, e o Otto é um dos primeiros robôs que eu mostraria a você.

O Otto é pequeno, impresso em 3D e tem uma cabeça quadrada grande. O legal dele é o pouco com que precisa trabalhar: quatro servos de hobby e duas pernas que não dobram em lugar nenhum. Você esperaria que um robô assim se arrastasse no mesmo lugar. Ele atravessa o cômodo, para na frente de uma caixa, dá ré e vira.

Antes de colocá-lo na nossa galeria, deixamos que ele vagasse por um cômodo simulado durante vinte minutos para ver se tropeçaria. Ele percorreu cerca de 50 metros e nunca caiu. A caminhada por trás disso são quatro ondas senoidais, uma para cada servo, e este artigo explica como elas se encaixam.

No Velxio você monta um circuito, escreve o sketch e roda no navegador. No vídeo, a metade de baixo é o circuito do Otto, com um ESP32, os quatro servos e um sensor de distância HC-SR04. A metade de cima é o **Mundo 3D** dele, onde o robô se move de acordo com os ângulos que o sketch escreve nesses servos.

Um circuito geralmente acaba dentro de alguma coisa: um robô, uma máquina, uma maquete para a escola. Com os Mundos 3D você pode construir essa parte também, com um robô do seu próprio projeto, um aberto como o Otto, ou um que você compra na loja. E como um agente de IA já consegue fazer boa parte do trabalho em 3D, você não precisa ser artista 3D para chegar lá. Tem mais sobre isso no final. Se você imprimir um Otto e montar o circuito do mesmo jeito, pode gravar o mesmo sketch.

Você pode [abrir o projeto do Otto](https://velxio.dev/example/esp32-otto-biped-3d?utm_source=blog&utm_campaign=otto-3d) e acompanhar. Ele roda sem conta.

## Índice

## Veja ele andar

1. Abra o projeto e aperte **Run**, o triângulo verde na barra de ferramentas no topo. A primeira compilação para o ESP32 pode levar um minuto ou mais, então dê um tempo.
2. O Mundo abre ao lado do circuito. O Otto fica parado por um segundo e meio e depois sai andando.
3. No painel no canto superior direito do Mundo, aperte **Balance**. Ele desenha o centro de massa do Otto e a área em que ele está apoiado, o que deixa a próxima seção muito mais fácil de acompanhar.
4. Arraste **Take apart** enquanto ele anda. O robô se abre e você vê onde cada servo fica.

Estas são as conexões:

| Peça | Pino do ESP32 | O que faz |
|---|---|---|
| Servo da perna esquerda | 23 | Gira a perna esquerda em torno de um eixo vertical |
| Servo da perna direita | 22 | Gira a perna direita |
| Servo do pé esquerdo | 21 | Rola o pé esquerdo de um lado para o outro |
| Servo do pé direito | 19 | Rola o pé direito |
| HC-SR04 | TRIG 18, ECHO 17 | Os olhos: a distância à frente |

Os servos recebem energia de duas células de íon-lítio através de um conversor de 5 V, e a placa recebe os mesmos 5 V pelo VIN, com todos os terras ligados juntos. Não tente alimentar quatro servos pelo pino de 5 V da placa. Quando eles partem juntos, pedem mais corrente do que ela deveria fornecer.

## Andar sem joelhos

O truque é se inclinar. Se você ficar de pé, manter as pernas retas e balançar de um lado para o outro, vai sentir um pé ficar leve a cada vez. O Otto faz a mesma coisa em três movimentos:

1. Os dois pés rolam para o mesmo lado. O peso vai para a borda de um pé e o outro sai do chão.
2. As duas pernas giram, então o corpo balança em torno do pé que está no chão e leva o pé leve para a frente.
3. Os pés rolam para o outro lado, as pernas giram de volta, e é a vez do outro pé.

Na prática, o rolar e o girar se sobrepõem, então uma onda suave funciona melhor do que passos separados. Para cada servo, o sketch calcula isto:

```text
angle = 90 + offset + swing * sin(phase + lag)
```

As pernas balançam 30 graus para cada lado e os pés 20. Os pés também recebem um deslocamento fixo de 4 graus que mantém a borda externa um pouco mais para baixo. Uma onda completa leva um segundo, tem um passo com cada pé, e move o Otto cerca de 4 cm.

## Andar para trás é uma troca de sinal

Nosso número favorito no sketch é `lag`. Os pés seguem a mesma senoide das pernas, mas um quarto de volta atrás. Se você os colocar um quarto de volta à frente e deixar todo o resto igual, o Otto anda para trás:

```cpp
const Move MOVE[MOVES] = {
  { { 30, 30, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0, -HALF_PI, -HALF_PI } },   // FORWARD
  { { 30, 30, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0,  HALF_PI,  HALF_PI } },   // BACK
  { { 30, 10, 20, 20 }, { 0, 0, 4, -4 }, { 0, 0, -HALF_PI, -HALF_PI } },   // LEFT
};
```

Cada linha tem os balanços, os deslocamentos e as defasagens, sempre na ordem perna esquerda, perna direita, pé esquerdo, pé direito. A curva à esquerda é a caminhada para a frente com a perna direita mais preguiçosa, que balança 10 graus em vez de 30.

A mesma função toca os três movimentos. A cada 30 ms ela pergunta a cada onda onde ela está e manda esse ângulo para o servo:

```cpp
for (unsigned long at = 0; at < length; at += SAMPLE_MS) {
  waitUntil(start, at);
  float phase = TWO_PI * (float)at / PERIOD_MS;
  for (int i = 0; i < SERVOS; i++) {
    setServo(i, m.offset[i] + m.swing[i] * sinf(phase + m.lag[i]));
  }
}
```

Pegamos os números da caminhada e da curva na documentação da [biblioteca Otto DIY](https://github.com/OttoDIY/OttoDIYLib), que foi ajustada por muita gente em robôs de verdade. O código em si é novo e cabe em um arquivo só, então você pode lê-lo de cima a baixo.

## Não bater nas coisas

O Otto confere a distância à frente antes de cada onda. Quando algo está a 15 cm ou menos, ele dá duas ondas para trás e três para a esquerda, e depois segue em frente:

```cpp
void loop() {
  float cm = lookCm();
  if (cm <= STOP_CM) {
    Serial.printf("Something %.0f cm ahead: back, then left\n", cm);
    wave(BACK, 2);
    wave(LEFT, 3);
  }
  wave(FORWARD, 1);
}
```

Tem um detalhe em `lookCm()` que é fácil errar. Quando nenhum eco volta, ela retorna 400. Se retornasse zero, o Otto acharia que algo estava encostando na cara dele e recuaria de um cômodo vazio.

<video src="/blog/blog-shots/projects/otto-biped-3d/walk.mp4" poster="/blog/blog-shots/projects/otto-biped-3d/walk-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="A câmera de acompanhamento do Mundo na frente do bípede: ele se arrasta pelos ladrilhos, uma vez e meia mais rápido do que anda de verdade, com os pés azuis rolando de borda a borda" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Este clipe está acelerado uma vez e meia.

## Duas coisas para pegar emprestado para os seus próprios servos

A primeira é a resolução. Por padrão, a biblioteca ESP32Servo mede o pulso com um timer de 10 bits, e cada contagem vale cerca de dois graus. Você notaria isso num pé que só rola vinte. O sketch chama `setTimerWidth(16)` depois de `attach()`, o que baixa isso para 0,03 graus.

A segunda é o ajuste fino. Quando você parafusa um braço num servo, ele nunca fica exatamente no meio. O array `TRIM` guarda esses poucos graus de erro de cada servo. Ajuste com o robô parado, antes de deixá-lo andar.

## Ensine-o a dançar

Também queríamos ver o Otto fazer algo mais bobo do que desviar de caixas, então pedimos ao assistente do Velxio. Ele é um agente de IA que trabalha no seu projeto aberto: lê o circuito e o sketch, faz a mudança e executa para conferir. Foi exatamente isto que digitamos:

```text
Teach Otto to dance: when something is 15 cm ahead, instead of backing away,
it rolls its feet from side to side four times and then turns left.
```

![Velxio depois do pedido: o Otto no Mundo 3D, o circuito dele, o monitor serial imprimindo "four rolls of the feet, then left", e o assistente com suas anotações para a placa real](/blog/blog-shots/projects/otto-biped-3d/assistant.webp)

Levou alguns minutos. O assistente reescreveu aquela parte do sketch, esperou o Otto chegar a uma caixa e conferiu que ele rolou os pés, continuou de pé e virou à esquerda.

Para testar com a sua própria ideia, abra o painel do assistente no editor, escolha **Auto** na caixa de mensagem e descreva o movimento. **Auto** faz parte do plano Maker e superiores. Com uma conta gratuita você pode usar **Ask**, para ter o código explicado, ou **Plan**, para receber os passos e fazer a mudança você mesmo. Se você já usa Claude ou Codex, pode [conectá-los ao Velxio](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects) no plano Pro.

O assistente também pode construir o próprio Mundo 3D. Se você tem um circuito com servos ou motores e um robô em mente, peça o Mundo do mesmo jeito e trabalhe a partir dele.

Se preferir mudar o código à mão, comece pelo sinal dos dois atrasos na linha `FORWARD` e veja para que lado o Otto vai. Depois aumente a oscilação dos pés a partir de 20, cinco graus por vez, com **Balance** ligado. Você verá o centro de massa se aproximar cada vez mais da borda do pé.

## Se você construir um de verdade

O Otto simulado tem uma vida fácil. Os servos dele chegam na hora, os pés não escorregam numa mesa polida e ninguém colocou a bateria torta. Espere gastar algum tempo ajustando `swing`, `PERIOD_MS` e `TRIM` no robô impresso. Você também vai precisar de dois resistores para baixar o eco de 5 V do HC-SR04 para 3,3 V no ESP32.

O robô é baseado no [Otto DIY](https://www.ottodiy.com), CC BY-SA 4.0. Nós o desenhamos de novo a partir das dimensões dele para este Mundo, e nosso desenho é compartilhado sob a [mesma licença](https://creativecommons.org/licenses/by-sa/4.0/).
