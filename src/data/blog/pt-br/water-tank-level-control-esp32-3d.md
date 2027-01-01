---
author: Velxio
pubDatetime: 2026-12-30T12:00:00Z
title: "O poço seca e este ESP32 salva a própria bomba: um tanque de água inteligente em 3D"
translationKey: water-tank-level-control-esp32-3d
featured: false
draft: false
tags:
  - esp32
  - sensores
  - simulação
  - tutorial
  - arduino
ogImage: "/blog/blog-shots/projects/water-tank-3d/hero.webp"
description: "Um tanque de água que se enche sozinho com um ESP32 e desliga a bomba quando o poço seca, sem sensor extra. Explicamos como ele percebe, os dois níveis que deixam o motor descansar e como testar tudo com água em 3D."
---

<video src="/blog/blog-shots/projects/water-tank-3d/code.mp4" poster="/blog/blog-shots/projects/water-tank-3d/code-poster.webp" autoplay loop muted playsinline preload="metadata" width="1280" height="720" aria-label="Uma simulação vista de três formas. À esquerda, o sketch no editor, parando nas linhas principais: os níveis que ligam e desligam a bomba, a leitura do nível e a verificação de que a água sobe. No alto à direita, um tanque de água transparente em 3D: uma bomba o enche por uma mangueira, uma torneira o esvazia e o poço seca. Abaixo dele, o circuito: um ESP32, o motor da bomba atrás de um transistor, um HC-SR04, três LEDs, um botão e um buzzer" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

Uma bomba que ficou sem água continua funcionando como se nada tivesse acontecido. Ela esquenta e, se ninguém estiver por perto para tirar da tomada, você acaba comprando outra.

Um tanque automático simples não ajuda nisso. Ele mede a água, liga a bomba quando o nível está baixo e desliga quando está alto, e essa é a metade fácil. Queríamos que o nosso percebesse quando a bomba está rodando e não chega água, e que fizesse isso sem comprar outro sensor.

O projeto roda no Velxio, um app web que simula eletrônica no navegador. No vídeo você vê o circuito embaixo, com um ESP32, um sensor de distância HC-SR04 e uma bomba pequena. Acima dele está o **3D World**, um modelo com 0,7 litro de água num tanque transparente, um poço e uma torneira. Você pode abrir a torneira e secar o poço quando quiser.

[Abra o tanque de água](https://velxio.dev/example/esp32-water-tank-3d?utm_source=blog&utm_campaign=water-tank-3d) para experimentar. Você não precisa de conta, nem de toalha.

## Índice

## Seque o poço

1. Abra o projeto e pressione **Run**, o triângulo verde na barra de ferramentas no topo. A primeira compilação para o ESP32 pode levar um minuto ou mais.
2. O tanque começa em 37 %, que é baixo, então a bomba liga sozinha. Ela para em 90 % e o LED azul acende.
3. Pressione **Open the tap** no World. O nível cai e, abaixo de 40 %, a bomba liga de novo.
4. Enquanto a bomba estiver rodando, pressione **Dry the well**. Por alguns segundos parece que nada acontece. Depois a bomba para, o LED vermelho pisca e o buzzer dispara.
5. Quando houver água de novo, pressione o botão no circuito, ou **Press the button** no World, para recomeçar.

Estas são as peças e seus pinos:

| Peça | Pino do ESP32 | Observações |
|---|---|---|
| HC-SR04, olhando para a água | TRIG 18, ECHO 19 | Alimentado com 3,3 V, então o eco é seguro para o ESP32 |
| Bomba (motor DC) | 26 | Através de um resistor de 470 ohms e um transistor 2N2222 |
| Diodo 1N4007 | | Em paralelo com o motor |
| LED vermelho, verde e azul | 25, 33, 32 | 220 ohms, 220 ohms e 47 ohms |
| Buzzer | 27 | Um piezoelétrico |
| Pushbutton | 23, para GND | Reinicia depois de um alarme |

Se você for comprar o sensor, procure o HC-SR04 que funciona de 3 a 5 V. A versão mais antiga precisa de 5 V, e você teria que adicionar dois resistores para baixar o ECHO para 3,3 V no ESP32.

## Medindo água com som

O sensor fica pendurado sobre o tanque e olha para baixo. Ele está a 13 cm do fundo do tanque, e consideramos cheio com 10 cm de água:

```cpp
return constrain(lround((SENSOR_TO_FLOOR - cm) * 100 / FULL_CM), 0, 110);
```

Esses 3 cm de ar no topo têm um motivo. Um HC-SR04 não mede nada mais perto que 2 cm, então você nunca quer que a água chegue até ele.

## Dê um descanso à bomba

Digamos que você queira o tanque em 80 %. Com um único limite, a bomba liga em 79, desliga em 80 e liga de novo com a próxima ondulação. Motores não gostam nada disso.

A resposta usual é usar dois limites, o que é conhecido como histerese:

```cpp
const int START_FILL = 40;                 // %: under this the pump starts
const int STOP_FILL = 90;                  // %: over this it stops
```

Abaixo de 40 % a bomba liga, e continua até 90. Em qualquer ponto entre os dois, ela segue fazendo o que já estava fazendo.

## Percebendo que não chega água

Você poderia adicionar um sensor de fluxo. Mas já existe algo no projeto que pode dizer isso: se a bomba está rodando, o nível tem que subir. Então o sketch verifica exatamente isso.

```cpp
void checkThatItRises() {
  if (millis() - checkedAt < MUST_RISE_IN) return;
  if (level < levelBefore + MUST_RISE) {
    go(ALARM, "the pump runs and no water comes. ALARM: look at the well, then press the button");
    return;
  }
  levelBefore = level;                     // it rises: look again in a while
  checkedAt = millis();
}
```

A cada 4 segundos de bombeamento, o nível precisa estar pelo menos 3 % mais alto do que antes. Se não estiver, a bomba para e espera que uma pessoa pressione o botão. Ela não tenta de novo sozinha, porque o ESP32 não consegue saber se o poço encheu ou se a mangueira está caída no chão da cozinha.

O que gostamos nessa verificação é o quanto ela cobre. Um poço vazio, uma mangueira solta, um motor queimado e um transistor morto terminam todos do mesmo jeito, com uma bomba que deveria estar rodando e um nível que não se mexe.

<video src="/blog/blog-shots/projects/water-tank-3d/scene.mp4" poster="/blog/blog-shots/projects/water-tank-3d/scene-poster.webp" autoplay loop muted playsinline preload="metadata" width="960" height="540" aria-label="O tanque de água em close: a bomba o enche, a torneira abre e a água volta para o poço, depois o poço seca e o LED vermelho pisca" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016;"></video>

## O fio solto que inunda a cozinha

Há uma armadilha em `pulseIn()`, a função que cronometra o eco. Quando nenhum eco volta, ela retorna 0. Dependendo de como você faz a conta depois disso, um sensor desconectado pode parecer um tanque vazio, e então a bomba roda até alguém pisar na água.

Este sketch trata um eco ausente como "não sei". Faz o mesmo com uma distância maior do que a profundidade do tanque, porque nada lá dentro pode estar mais longe que o fundo:

```cpp
if (us == 0 || cm > SENSOR_TO_FLOOR + 2) return -1;
```

Um eco perdido é normal, então ele mantém o último nível bom. Depois de cinco seguidos, dispara o alarme.

## O transistor e seu diodo

Um pino do ESP32 fornece alguns miliamperes, e uma bomba quer muito mais. Por isso o pino só aciona a base de um 2N2222, através de um resistor de 470 ohms, e o transistor chaveia o motor.

O diodo está lá para o momento em que o motor para. O enrolamento dele continua empurrando corrente por um instante e, sem um caminho de saída, essa corrente acaba machucando o transistor. O 1N4007 dá esse caminho. Monte-o com a faixa voltada para o lado positivo.

Dê uma olhada no datasheet do seu transistor antes de soldar. O P2N2222A e o 2N2222A comum vêm na mesma embalagem, com o emissor e o coletor trocados.

## Quebre antes que o de verdade quebre

Pare a simulação, apague um destes fios na tela e pressione **Run** de novo:

| Tire | O que acontece |
|---|---|
| O fio do resistor de 470 ohms até a base | A bomba fica parada, o nível não sobe e o alarme dispara |
| O fio de alimentação da bomba | O mesmo alarme, por outra falha |
| O fio ECHO do sensor, pino 19 | O alarme dispara e a bomba não roda às cegas |

## Adicione uma tela

Um LED piscando diz que algo está errado, mas não muito mais. Pedimos ao assistente do Velxio, um agente de IA que trabalha no seu projeto aberto, uma tela pequena:

```text
Add an OLED screen on SDA 21 and SCL 22 that shows the water level in percent,
a bar, and the word ALARM when the pump has stopped by itself.
```

![Velxio depois do pedido: o tanque de água no 3D World com uma pequena tela OLED ao lado da placa, o circuito e o assistente com as linhas que a placa real deveria imprimir](/blog/blog-shots/projects/water-tank-3d/assistant.webp)

Ele adicionou o OLED ao circuito, ligou os fios, escreveu o código para ele e depois deixou a bomba secar o poço para garantir que a palavra ALARM realmente aparecesse. A tela também apareceu na mesa do modelo 3D, ao lado da placa, o que não tínhamos pedido.

Para pedir suas próprias mudanças, abra o painel do assistente no editor e escolha **Auto** na caixa de mensagem. **Auto** faz parte do plano Maker e acima. Uma conta gratuita tem **Ask**, que explica o projeto, e **Plan**, que dá os passos para fazer à mão. Se você trabalha com Claude ou Codex, o plano Pro permite [conectá-los ao Velxio](https://velxio.dev/mcp/?utm_source=blog&utm_campaign=3d-projects).

Se você precisa de um modelo para uma aula, uma feira de ciências ou um trabalho de faculdade, este é uma boa base. O assistente também constrói 3D Worlds, então você pode pedir um segundo tanque, ou uma instalação diferente em volta do seu próprio circuito.

Algo para tentar por conta própria: defina `STOP_FILL` como 41, abra a torneira e conte quantas vezes a bomba liga em um minuto. Você vai ver por que os dois limites estão tão distantes. E, como o ESP32 tem Wi-Fi, um bom próximo passo é enviar o alarme para o seu celular via MQTT.

## Se você for construir de verdade

- Nossa bomba é cerca de duas vezes mais rápida que uma pequena de verdade, e adiciona 9 % do tanque a cada segundo. Com uma bomba mais lenta ou um tanque maior, aumente `MUST_RISE_IN` até que um enchimento normal não dispare o alarme.
- Mantenha o sensor longe da mangueira. Ondas e espuma espalham o som.
- Coloque a placa e todas as conexões mais altas do que a água jamais pode alcançar.
- Se o ESP32 reiniciar quando a bomba liga, dê à bomba sua própria alimentação de 5 V e una os dois terras.
