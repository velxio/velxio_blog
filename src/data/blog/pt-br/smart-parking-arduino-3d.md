---
author: Velxio
pubDatetime: 2026-12-29T12:00:00Z
title: "Este estacionamento Arduino tem trânsito de verdade: mande os carros e tente enganar a cancela"
translationKey: smart-parking-arduino-3d
featured: true
draft: false
tags:
  - arduino
  - sensores
  - servo
  - simulação
  - tutorial
ogImage: "/blog/blog-shots/projects/smart-parking-3d/hero.webp"
description: "Um estacionamento Arduino com cancela, quatro sensores de distância e um LCD, e carrinhos que você manda em 3D. Passamos pelos casos que quebram uma versão simples, como dois carros e uma vaga livre, e por como o sketch lida com eles."
---

<video src="/blog/blog-shots/projects/smart-parking-3d/code.mp4" poster="/blog/blog-shots/projects/smart-parking-3d/code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Uma simulação vista de três formas. À esquerda, o sketch no editor, parando nas linhas principais: as distâncias que contam como carro, a contagem de vagas livres e a leitura de cada vaga. No alto à direita, um estacionamento de mesa em 3D: carrinhos chegam até uma cancela listrada, ela sobe e eles estacionam sob três sensores ultrassônicos. Embaixo, o circuito: um Arduino Uno, quatro HC-SR04, um servo, dois LEDs e um LCD que mostra as vagas livres" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

O estacionamento Arduino é um projeto escolar clássico, e a maioria funciona bem no dia da apresentação: um carrinho de brinquedo entra, a cancela sobe, todo mundo aplaude. Depois alguém manda dois carros ao mesmo tempo, ou um motorista para no meio do caminho, e a contagem no display fica errada pelo resto do dia.

Testar esses casos em cima da mesa é desconfortável. Você precisa de uma mão para cada carro e de mais uma para o monitor serial. Então construímos uma versão em que os carros já vêm com o projeto, e você pode ser tão cruel com a cancela quanto quiser.

Ele roda no Velxio, um app web que simula eletrônica no navegador. A metade de baixo do vídeo é o circuito, com um Arduino Uno, quatro sensores de distância HC-SR04, um servo e um LCD. A metade de cima é o **3D World** dele, uma maquete em escala sobre uma mesa que reage ao que o circuito faz. Nossa primeira tentativa desse modelo tinha ruas e casas e parecia um desenho animado. Jogamos fora e começamos de novo com a placa de verdade, a protoboard e os fios à vista, do jeito que ficaria na sua própria mesa.

Você pode [abrir o estacionamento](https://velxio.dev/example/uno-smart-parking-3d?utm_source=blog&utm_campaign=parking-3d) e rodar sem criar conta.

## Índice

## Mande alguns carros

1. Abra o projeto e aperte **Run**, o triângulo verde na barra de ferramentas no topo.
2. Espere o primeiro carro, que chega sozinho. A cancela sobe, o carro estaciona e o LCD passa de 3 vagas livres para 2.
3. Agora é a sua vez. **A car comes** manda mais um, **A car leaves** libera uma vaga, e **Rush hour** deixa eles irem e virem sozinhos. Você também pode clicar em um carro estacionado para mandá-lo embora.
4. Aperte **Sensors** se quiser ver o que cada HC-SR04 está enxergando.

Tente lotar o estacionamento e depois mandar mais um. O LED vermelho acende, o LCD mostra `FULL: wait here`, e o quarto carro tem que esperar até alguém sair.

É assim que tudo está conectado:

| Peça | Pinos do Arduino Uno | Função |
|---|---|---|
| HC-SR04 na entrada | TRIG 2, ECHO 3 | Vê um carro na cancela |
| HC-SR04 da vaga 1 | TRIG 4, ECHO 5 | Tem um carro nela |
| HC-SR04 da vaga 2 | TRIG 6, ECHO 7 | O mesmo |
| HC-SR04 da vaga 3 | TRIG 8, ECHO 12 | O mesmo |
| Servo | 9 | A cancela: 0 graus para baixo, 90 para cima |
| LED verde e vermelho, 220 ohms cada | 10 e 11 | Tem vaga, ou está lotado |
| LCD 16x2 com I2C, endereço 0x27 | SDA A4, SCL A5 | O número de vagas livres |

O sketch usa as bibliotecas `Servo` e `LiquidCrystal_I2C`. Nossos carros têm 7 cm de comprimento. Se os seus forem maiores, estas são as três distâncias a mudar:

```cpp
const int CAR_WAITING = 12;      // a car this near is at the barrier
const int CAR_UNDER = 5;         // this near, it is driving under the arm
const int SPACE_TAKEN = 8;       // something nearer than this is parked
```

## Baixando a cancela na hora certa

A primeira ideia que todo mundo tem é abrir a cancela, esperar três segundos e fechar. Isso funciona até um motorista lento levar a haste no teto.

Um jeito melhor é deixar o sensor decidir. A cancela neste sketch está sempre em um de três estados, e só sai de cada um quando algo acontece na frente dela:

| Estado | Vai para | Quando |
|---|---|---|
| `CLOSED` | `OPEN` | Um carro está a menos de 12 cm **e** há uma vaga livre |
| `OPEN` | `CAR_PASSING` | O carro está a menos de 5 cm: está sob a haste |
| `OPEN` | `CLOSED` | Ninguém esteve perto por 3 segundos: o carro foi embora |
| `CAR_PASSING` | `CLOSED` | Nada esteve sob a haste por 0,6 segundos |

Com isso, a haste fica levantada enquanto houver um carro embaixo dela, por um segundo ou por dez. E se um motorista mudar de ideia e der ré para sair, a cancela percebe que não tem ninguém ali e fecha.

## O carro que ninguém consegue ver

Este é o caso que achamos mais interessante. Imagine que sobrou uma vaga e um carro acabou de passar pela cancela. Ele ainda não estacionou, então o sensor daquela vaga ainda diz que ela está vazia. Se outro carro chegar naquele momento, um sketch simples deixa ele entrar, e agora você tem dois motoristas e uma vaga.

A correção é contar também os carros que estão a caminho:

```cpp
int now = countTaken();
if (now > taken && onTheirWay > 0) onTheirWay--;
if (millis() - lastIn > GIVE_UP) onTheirWay = 0;
taken = now;
int freeSpaces = max(0, SPACES - taken - onTheirWay);
```

Um carro ocupa uma vaga assim que passa pela cancela. Quando um sensor o vê estacionado, ele passa de uma contagem para a outra e o total não muda. Há também um limite de tempo: se ninguém estacionar depois de 20 segundos, o sketch assume que o motorista foi tomar um café em outro lugar e devolve a vaga.

<video src="/blog/blog-shots/projects/smart-parking-3d/scene.mp4" poster="/blog/blog-shots/projects/smart-parking-3d/scene-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="O estacionamento de perto: um carro espera na cancela, a haste levanta, o carro ocupa a primeira vaga vazia e o número no LCD diminui" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

## Sensores que piscam

De vez em quando um HC-SR04 perde um eco. Se você acreditar em cada leitura, o número no LCD vai piscar enquanto os carros estão parados. Então uma leitura boa já basta para marcar uma vaga como ocupada, mas são necessários 0,6 segundos sem carro para liberá-la de novo:

```cpp
if (readCm(SPACE_TRIG[i], SPACE_ECHO[i]) < SPACE_TAKEN) {
  parked[i] = true;
  lastSeen[i] = millis();
} else if (millis() - lastSeen[i] > CLEAR) {
  parked[i] = false;
}
```

Você também vai encontrar uma pausa de 30 ms depois de cada leitura em `readCm()`. Os quatro sensores ficam perto um do outro, e sem essa pausa um deles pode captar o eco do vizinho.

## Puxe um fio

Isso é algo que a gente nunca sugeriria com um projeto de verdade cinco minutos antes de entregar. Aqui não custa nada. Pare a simulação, clique em um fio na tela, apague e aperte **Run** de novo:

| Tire fora | O que acontece |
|---|---|
| O fio ECHO da entrada, pino 3 | O carro espera na haste, e a haste nunca se move |
| O fio de sinal do servo, pino 9 | O LED verde diz que tem vaga, e a haste fica abaixada |
| O fio de 5 V do servo | O mesmo: o sketch faz a parte dele e o servo não tem energia |

Os dois últimos valem a tentativa, porque você não consegue distingui-los olhando para a cancela. Nos dois casos o monitor serial imprime `A car: barrier up`, então o programa fez o trabalho dele e o problema está na fiação. Isso é uma boa coisa para checar primeiro na próxima vez que um servo de verdade não se mexer.

## Adicione uma buzina

Queríamos que o estacionamento reclamasse quando estivesse cheio, então pedimos ao assistente do Velxio. É um agente de IA que consegue alterar o circuito e também o código. Digitamos isto:

```text
Add a buzzer on pin A0 that gives two short beeps when the lot is full
and a car is waiting at the barrier.
```

![Velxio depois do pedido: o estacionamento no Mundo 3D com um buzzer na protoboard, o circuito com um novo fio em A0 e o assistente explicando como testou os bipes](/blog/blog-shots/projects/smart-parking-3d/assistant.webp)

Ele colocou um buzzer na tela, fez a ligação, alterou o sketch e depois simulou um estacionamento cheio ajustando os sensores, para verificar se o buzzer ligava e desligava. Na imagem você também vê a nova peça na protoboard do modelo.

Se quiser pedir outra coisa, abra o painel do assistente no editor, escolha **Auto** na caixa de mensagem e descreva com suas próprias palavras. **Auto** vem com o plano Maker e acima. Em uma conta gratuita, **Ask** explica o circuito e o código, e **Plan** dá os passos para você fazer sozinho. Você também pode [conectar o Claude ou o Codex ao Velxio](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects) no plano Pro.

Você também pode pedir um modelo inteiro. Adoraríamos ver isso sendo usado em projetos escolares e universitários: descreva a maquete que você tem em mente, como uma garagem, uma estufa ou uma passagem de nível, e o assistente monta um Mundo 3D em volta do seu circuito. Você pode mostrar como funciona em aula antes de cortar a primeira peça de papelão, e já terá a fiação e o código quando for fazer isso.

Uma boa mudança para fazer à mão é definir `CLEAR` como 0 e observar o display. Outra é um LED para cada vaga, para que os motoristas vejam da entrada qual está livre.

## Se você for construir de verdade

- Se o Arduino reiniciar quando o braço se mover, o servo está consumindo corrente demais. Dê a ele uma fonte de 5 V própria e una os dois terras.
- Se o LCD acender mas não mostrar nada, verifique o endereço dele. Muitos módulos I2C usam 0x27 e outros 0x3F.
- Carros de verdade são curvos e mandam parte do som para outro lugar, então as leituras serão piores do que na simulação. Teste cada sensor no lugar dele antes de pegar a cola.
