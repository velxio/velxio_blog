---
author: Velxio
pubDatetime: 2026-11-04T02:30:00Z
title: "Cinco jogos portáteis para o ESP32 e o XIAO ESP32-S3, jogáveis no seu navegador"
translationKey: esp32-handheld-games
featured: true
draft: false
tags:
  - esp32
  - esp32-s3
  - xiao
  - seeed-studio
  - ili9341
  - jogo
  - portátil
  - raycasting
  - busca de caminho
ogImage: "/blog/blog-shots/projects/esp32-handheld-games/card-wide.webp"
description: "Um jogo de tiro em primeira pessoa, um combate aéreo, um RPG, um jogo de plataforma e um jogo de tower defense, cada um sendo um único sketch Arduino para um ESP32 ou um Seeed XIAO ESP32-S3 com uma tela ILI9341, um direcional e dois botões. Como cada jogo funciona, como ele é desenhado e como sua lógica opera, as taxas de quadros que medimos, e como executar cada um deles no Velxio sem nenhum hardware."
---

<video src="/blog/blog-shots/projects/esp32-handheld-games/five-games.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/five-games-poster.webp" autoplay loop muted playsinline preload="metadata" width="1288" height="968" aria-label="Quatro jogos rodando ao mesmo tempo, gravados das telas simuladas: Sky Duel com biplanos sobre colinas, XIAO Quest na vila, Gear Hop com o robô pulando sobre tijolos, e Circuit Defense com insetos seguindo uma trilha de cobre ao redor de uma parede de componentes" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

Uma tela ILI9341 de 2,4 polegadas, um direcional feito de quatro botões de pressão e mais dois botões para A e B: isso é um console de jogos portátil, e um ESP32 é mais do que suficiente para rodá-lo. Construímos cinco jogos para esse layout e os colocamos na galeria de exemplos do Velxio. Cada um é um único sketch Arduino, e cada um roda no seu navegador: pressione Run e jogue, sem placa, sem tela, sem solda.

| Jogo | Placa | Tipo de jogo | Taxa de quadros no Velxio |
|---|---|---|---|
| [ESP32 Doom](https://velxio.dev/example/esp32-doom?utm_source=blog&utm_campaign=handheld-games) | ESP32 DevKit | tiro em primeira pessoa | cerca de 18 FPS |
| [Sky Duel](https://velxio.dev/example/xiao-sky-duel?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | combate aéreo em visão lateral | cerca de 29 FPS |
| [XIAO Quest](https://velxio.dev/example/xiao-quest-rpg?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | RPG em visão superior | cerca de 32 FPS |
| [Gear Hop](https://velxio.dev/example/xiao-gear-hop?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | plataforma com rolagem lateral | cerca de 27 FPS |
| [Circuit Defense](https://velxio.dev/example/xiao-circuit-defense?utm_source=blog&utm_campaign=handheld-games) | Seeed XIAO ESP32-S3 | tower defense | cerca de 31 FPS |

O primeiro, Doom, veio primeiro e roda no ESP32 clássico. Os outros quatro rodam no [Seeed Studio XIAO ESP32-S3](https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/), a placa do tamanho de um polegar da nossa parceira Seeed, e compartilham um pequeno motor. Este artigo explica como cada jogo funciona e como ele opera internamente.

## Como jogá-los no Velxio

1. Abra qualquer jogo da tabela acima. O sketch, as bibliotecas e o circuito carregam juntos.
2. Pressione **Run**. O Velxio compila o sketch e o inicia. A primeira compilação de um sketch leva até um minuto; depois disso, ela vem do cache de build.
3. Todo jogo começa com uma demonstração em modo atração que se joga sozinha. Pressione qualquer tecla ou botão para assumir o controle.
4. Jogue com o teclado: as **setas** são o direcional, **Z** é A e **X** é B. Cada botão na tela mostra sua tecla em um pequeno keycap. Você também pode clicar nos botões com o mouse e mantê-lo pressionado para manter o botão pressionado.
5. Abra o monitor **Serial** para acompanhar o log do jogo: uma linha `STAT` com a taxa de quadros, e uma linha `EVT` para cada abate, nível, item coletado e morte.

Qualquer botão de pressão no Velxio pode ser acionado pelo teclado, não apenas estes. Clique com o botão direito em um botão e use o cartão **Keyboard control**: clique nele, pressione uma tecla, e a partir daí manter essa tecla pressionada aciona o botão enquanto a simulação roda.

O simulador executa o próprio firmware, compilado para o chip real: o Velxio emula o ESP32 e o ESP32-S3 instrução por instrução, no seu navegador, e desenha tudo o que o sketch envia para o ILI9341.

## O portátil

![O portátil XIAO ESP32-S3 no Velxio: quatro botões pretos formando um direcional à esquerda, o XIAO no meio, a tela ILI9341 à direita mostrando Gear Hop, e um botão B azul e um botão A vermelho abaixo da tela](/blog/blog-shots/projects/esp32-handheld-games/xiao-circuit.webp)

O XIAO tem apenas 11 pinos GPIO, e uma tela e seis botões precisam de doze. O truque é que a tela não precisa de duas de suas linhas habituais: nada é lido de volta dela, então o MISO fica desconectado, e seu pino de reset é ligado a 3,3 V para que ela reinicie junto com a placa. Isso deixa exatamente o suficiente.

| Pino do XIAO | Vai para | | Pino do XIAO | Vai para |
|---|---|---|---|---|
| D8 | SCK da tela | | D0 | direcional CIMA |
| D10 | MOSI da tela | | D1 | direcional BAIXO |
| D7 | CS da tela | | D2 | direcional ESQUERDA |
| D9 | D/C da tela | | D3 | direcional DIREITA |
| 3V3 | VCC, LED e RST da tela | | D4 | A |
| GND | GND da tela, todos os botões | | D5 | B |

Cada botão conecta seu pino ao terra. O sketch ativa os resistores de pull-up internos do chip com `pinMode(pin, INPUT_PULLUP)`, então um pino lê HIGH quando o botão está solto e LOW quando está pressionado. Nenhum resistor é necessário, nem na tela nem em uma protoboard real. Doom usa a mesma ideia no ESP32 DevKit maior, com seus próprios pinos (eles estão listados na seção dele abaixo).

## Por que o XIAO ESP32-S3

Os quatro jogos do XIAO desenham a imagem inteira na memória primeiro e depois a enviam para a tela de uma só vez. Uma imagem de 320 x 240 com dois bytes por pixel tem 153.600 bytes, e ela precisa ficar em um bloco contínuo de RAM.

É aí que os dois chips diferem. Imprimimos o maior bloco livre a partir de um sketch em cada um: **110.592 bytes no ESP32 clássico** e **278.528 bytes no ESP32-S3**. O S3 consegue armazenar o quadro inteiro com folga; o ESP32 clássico não consegue, e é por isso que Doom desenha sua imagem uma coluna de cada vez (mais sobre isso abaixo).

O S3 também é o mais rápido dos dois no simulador. Com o mesmo benchmark de frame buffer nas duas placas, o motor in-browser do Velxio executou o ESP32 a 81 a 90 milhões de instruções por segundo e o ESP32-S3 a 96 a 106 milhões, e o S3 entregou 33 quadros completos por segundo contra os 31 do ESP32.

## Um motor para quatro jogos

Os quatro sketches do XIAO começam com as mesmas 200 linhas: o motor. Ele é dono do frame buffer, dos botões, de um punhado de funções de desenho e do loop de quadros.

![Um quadro do motor compartilhado: ler os seis botões, atualizar o jogo, desenhar no frame buffer de 150 KB na RAM, enviá-lo para a tela em uma única rajada SPI de 153.600 bytes, reportar estatísticas e iniciar o próximo quadro](/blog/blog-shots/projects/esp32-handheld-games/engine-loop.webp)

Desenhar na RAM significa que a ordem não importa. Um jogo pode pintar o céu, depois as colinas, depois os aviões, depois as explosões por cima, e a tela só vê a imagem finalizada, então nada pisca. Enviá-la são três chamadas à biblioteca Adafruit ILI9341:

```cpp
static void present() {
  tft.startWrite();
  tft.setAddrWindow(0, 0, SCR_W, SCR_H);  // the whole 320 x 240 screen
  tft.writePixels(fb, SCR_W * SCR_H);     // 153,600 bytes in one burst
  tft.endWrite();
}
```

A 40 MHz, esses 153.600 bytes levam cerca de 31 ms nos fios SPI, então a transferência sozinha define o teto perto de 30 quadros por segundo. O resto do quadro, a lógica do jogo e o desenho, precisa caber no que sobra, e é por isso que as funções de desenho são simples: retângulos preenchidos, linhas, círculos, texto na fonte 5 x 7 que acompanha o Adafruit GFX, e sprites.

Os sprites são escritos como texto, um caractere por pixel, com `.` para pixels transparentes e uma paleta de 128 entradas para o resto. Este é o robô do Gear Hop:

```cpp
"........a.......",
"....mmmmmmmm....",
"...mMMMMMMMMm...",
"...mMllMMllMm...",   // l = the eyes, light cyan
"...mMllMMllMm...",
"...mMMMMMMMMm...",
"....mmmrrmmm....",   // r = the red mouth
```

Nada nesses jogos vem de um arquivo de imagem. Os tiles do mapa, as texturas e os efeitos são desenhados por código na RAM quando a placa inicia, então cada sketch é texto simples que você pode ler e alterar no editor.

## Sky Duel: um combate aéreo com modelo de voo

<video src="/blog/blog-shots/projects/esp32-handheld-games/sky-duel.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/sky-duel-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="Sky Duel gravado da tela simulada: o biplano azul perseguindo aviões vermelhos sobre as colinas, balas, explosões e o contador de ondas subindo" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

Você pilota um biplano sobre um mundo com quatro telas de largura que dá a volta: voe para fora da borda direita e você volta pela esquerda. Um esquadrão vermelho te caça, canhões antiaéreos e caminhões esperam no chão, e cada onda traz mais um avião inimigo.

**Como jogar.** Aponte o D-pad para onde você quer voar, diagonais incluídas; o avião vira na direção apontada. Segure **A** para as metralhadoras e toque **B** para soltar uma bomba (seis por onda). As bombas são a única forma de destruir os alvos no chão. O radar no topo mostra o mundo inteiro, para você encontrar os aviões que estão fora da tela.

**Como funciona.** O avião não se move a uma velocidade fixa. A cada quadro o sketch executa um pequeno modelo de voo:

![O modelo de voo do Sky Duel, uma vez por quadro: virar na direção do D-pad a 3,2 radianos por segundo, mudar a velocidade com o ângulo de subida, entrar em estol abaixo de 50 pixels por segundo para o nariz cair, mover ao longo da direção com o mundo dando a volta a cada 1280 pixels, e ser abatido ao tocar o chão](/blog/blog-shots/projects/esp32-handheld-games/flight-model.webp)

A velocidade tende a um valor de cruzeiro, mas subir custa velocidade e mergulhar ganha, em proporção ao ângulo. Puxe direto para cima por tempo demais e o avião cai abaixo da velocidade de estol: o nariz cai em direção ao chão sozinho, e você tem que mergulhar para voltar a voar. Os pilotos inimigos voam o mesmo modelo, com o mesmo estol, e é isso que faz disso um combate aéreo em vez de um tiro ao alvo.

O avião é um único sprite de 16 x 16 voltado para a direita. Na inicialização o sketch o rotaciona em 32 direções e armazena todas, espelhando as que apontam para a esquerda para o avião não voar de cabeça para baixo. Desenhar um avião é então uma consulta à tabela, ampliada duas vezes na tela. Os inimigos se dirigem a um ponto logo à sua frente, atiram quando você está na frente das armas deles, e se afastam após uma passagem próxima para não te abalroarem.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-sky-duel"
          title="Simulação ao vivo: Sky Duel em um XIAO ESP32-S3" loading="lazy" allowfullscreen></iframe>
</div>

## XIAO Quest: um pequeno RPG

<video src="/blog/blog-shots/projects/esp32-handheld-games/xiao-quest.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/xiao-quest-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="XIAO Quest gravado da tela simulada: o ancião entregando a chave na vila, a caminhada até a floresta, e batalhas por turnos contra um slime e um lobo" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

Um herói, uma vila, uma floresta e uma caverna. O ancião perto da fonte te conta que o Rei das Sombras levou o cristal da vila para a caverna antiga, e te dá a chave do portão que bloqueia o caminho. Na floresta e na caverna, monstros atacam e você luta contra eles em turnos.

**Como jogar.** Ande com o D-pad. **A** conversa com as pessoas, lê placas, abre baús e confirma; **B** mostra seus atributos e itens. A fonte te cura, o mercador vende poções por 10 de ouro, e três baús guardam duas poções, uma espada de ferro e um anel de prata. Em uma batalha, escolha com o D-pad e confirme com **A**: atacar, lançar fogo (3 de MP, dano dobrado, ignora defesa), beber uma poção ou fugir.

**Como funciona.** O jogo é uma pequena máquina de estados. Cada estado tem seu próprio tratamento de entrada e seu próprio desenho, e estes são os eventos que o movem de um para outro:

![Os estados de XIAO Quest: a demo inicia o jogo em qualquer botão; andar leva a diálogo com A perto de alguém e volta na última página; um passo na floresta ou na caverna tem uma chance de um em nove de encontro, que vira batalha após 0,6 segundos; uma batalha vencida ou da qual se fugiu volta a andar, uma perdida vai para a tela de derrota e de volta à vila; falar com o Rei das Sombras inicia a batalha contra o chefe, e vencê-lo leva ao final](/blog/blog-shots/projects/esp32-handheld-games/rpg-states.webp)

Os três mapas são 20 x 14 tiles de 16 pixels, escritos no sketch como strings, um caractere por tile: `#` é uma árvore, `~` água, `=` um caminho, `K` o portão trancado. O herói se move um tile por vez e desliza entre tiles ao longo de 0,16 segundos, então o movimento parece suave mas as colisões continuam simples: um passo é permitido ou não é.

As batalhas usam pequenas fórmulas de números inteiros. Um ataque causa seu ataque mais uma rolagem de 0 a 3, menos a defesa do inimigo. Experiência traz níveis, e cada nível adiciona vida, magia, ataque e defesa. A caverna é escura: após desenhar o mapa, o sketch escurece todo pixel entre 50 e 70 pixels do herói para metade do brilho e tudo mais distante para um quarto, então você carrega uma lanterna. Medir a distância de cada pixel levou a taxa de quadros de cerca de 27 para 16. Calculando uma vez por linha em vez disso, como um trecho iluminado, um trecho esmaecido e o resto escuro, traz de volta para cerca de 22.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-quest-rpg"
          title="Simulação ao vivo: XIAO Quest em um XIAO ESP32-S3" loading="lazy" allowfullscreen></iframe>
</div>

## Gear Hop: um jogo de plataforma

<video src="/blog/blog-shots/projects/esp32-handheld-games/gear-hop.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/gear-hop-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="Gear Hop gravado da tela simulada: o robô correndo e pulando sobre escadas de tijolos, coletando engrenagens e pisando em besouros" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

Um pequeno robô corre por dois níveis coletando engrenagens. Besouros andam pelo chão, drones flutuam no ar, espinhos revestem alguns pisos, e os vãos mais largos só podem ser atravessados em plataformas móveis. Chegue à bandeira no final de cada nível.

**Como jogar.** Ande com ESQUERDA e DIREITA, segure **B** para correr, pressione **A** para pular. Segure A por mais tempo para um pulo mais alto. Aterrisse em um inimigo para pisá-lo, e pule em um bloco **?** por baixo para derrubar uma engrenagem dele. Você tem três corações; espinhos e inimigos tiram um, e cair em um buraco também.

**Como funciona.** Os níveis são 128 x 14 tiles, gerados por um pequeno script e colados no sketch como strings. O robô é uma caixa de 10 x 14 pixels, e a cada quadro ele se move em duas etapas: primeiro lateralmente, empurrado para fora de qualquer parede em que acabe dentro; depois verticalmente, aterrissando no chão, em uma plataforma de sentido único ou em uma plataforma móvel, ou batendo a cabeça em um bloco. Fazer os dois eixos separadamente é o que impede o robô de grudar nas paredes ou deslizar pelos cantos.

Três pequenas regras fazem o pulo parecer certo. Um pulo pressionado até 0,12 segundos antes de aterrissar ainda acontece quando o robô toca o chão (um buffer de pulo). Um pulo pressionado até 0,08 segundos depois de sair de uma beirada ainda conta (tempo do coiote). E soltar A cedo corta a velocidade ascendente, que é como segurar o botão dá um pulo mais alto. Duas camadas de colinas rolam a um quinto e a menos da metade da velocidade da câmera, o que dá profundidade à cena.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-gear-hop"
          title="Simulação ao vivo: Gear Hop em um XIAO ESP32-S3" loading="lazy" allowfullscreen></iframe>
</div>

## Circuit Defense: tower defense em uma placa de circuito

<video src="/blog/blog-shots/projects/esp32-handheld-games/circuit-defense.mp4" poster="/blog/blog-shots/projects/esp32-handheld-games/circuit-defense-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="Circuit Defense gravado da tela simulada: peças colocadas em uma linha pela placa e a trilha de cobre, e os insetos com ela, desviando ao redor delas" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

Insetos rastejam por uma placa de circuito em direção ao chip. Você constrói peças eletrônicas na placa para detê-los: um **LED** dispara um laser rápido contra um inseto, um **capacitor** descarrega em todos os insetos ao seu redor, e uma **bobina** desacelera os insetos. Cada inseto que alcança o chip custa um ponto de vida, e as ondas ficam cada vez mais fortes.

**Como jogar.** Mova o cursor com o direcional. **B** escolhe a peça, **A** a constrói, e A sobre uma peça que você já construiu a melhora, até o nível 3. Insetos destruídos pagam moedas, e cada onda concluída paga um bônus. O círculo ao redor do cursor mostra o alcance da peça que você está prestes a construir.

**Como funciona.** Os insetos não seguem uma trilha fixa. Eles caminham pela placa aberta, e você pode conduzi-los com o que constrói: a trilha de cobre na placa é sempre a rota que eles vão seguir. Por trás disso está uma busca em largura, executada novamente após cada construção:

![O campo de distâncias que os insetos seguem: cada célula guarda seu número de passos até o chip, calculado ao redor de uma parede de torres, e a rota mais curta a partir da entrada contorna a parede e desce até o chip](/blog/blog-shots/projects/esp32-handheld-games/bfs-field.webp)

A busca começa nas células ao lado do chip, numera-as com 0 e se espalha para fora: cada vizinho livre de uma célula numerada recebe aquele número mais um. Quando termina, cada célula guarda sua distância até o chip, incluindo as paredes de torres. Um inseto em uma célula simplesmente avança para qualquer vizinho com um número menor. Não há planejamento de rota por inseto: uma busca, 260 células, serve para todos eles.

Os mesmos números tornam fácil impor a única regra do jogo: você pode alongar o caminho, mas nunca fechá-lo. Quando você constrói, o sketch coloca a peça, executa a busca novamente e olha para a célula de entrada. Se ela não tiver mais um número, os insetos não conseguiriam passar: a peça é removida e o jogo exibe ISSO BLOQUEIA O CAMINHO.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/xiao-circuit-defense"
          title="Simulação ao vivo: Circuit Defense em um XIAO ESP32-S3" loading="lazy" allowfullscreen></iframe>
</div>

## ESP32 Doom: um jogo de tiro em primeira pessoa

<video src="/blog/blog-shots/projects/esp32-doom/gameplay.mp4" poster="/blog/blog-shots/projects/esp32-doom/gameplay-poster.webp" autoplay loop muted playsinline preload="metadata" width="640" height="480" aria-label="Gameplay de Doom gravado da tela simulada: um robô caminhando e caindo para o blaster, slimes cuspindo ácido verde, a tela piscando em vermelho quando o jogador é atingido, e um item de munição" style="display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1016; image-rendering: pixelated;"></video>

O mais antigo dos cinco roda no clássico ESP32 DevKit. Você percorre um labirinto de paredes texturizadas, atira em robôs que te perseguem e em slimes que cospem ácido, abre portas, pega kits médicos e munição, e limpa onda após onda.

**Como jogar.** O direcional anda e vira, **A** atira (segure para tiro automático), **B** abre a porta à sua frente, e B segurado com ESQUERDA ou DIREITA faz strafe. Os pinos são diferentes dos jogos do XIAO: CIMA no GPIO 32, BAIXO 33, ESQUERDA 25, DIREITA 15, A no 22, B no 21, e a tela no barramento VSPI do ESP32 (SCK 18, MOSI 23, MISO 19, CS 5, D/C 2, RST 4).

**Como funciona.** Doom é um raycaster, a técnica de Wolfenstein 3D (1992): para cada coluna da tela ele lança um raio do jogador em um mapa em grade de 20 x 20 e o interrompe na primeira parede. A distância define a altura com que a fatia da parede é desenhada. Como o ESP32 clássico não tem espaço para um quadro completo, o sketch monta uma coluna por vez em um buffer de 200 pixels, com o piso, o teto, a parede, os inimigos, a arma e os efeitos já compostos, e a envia em um único disparo:

![As etapas para uma coluna de Doom: lançar o raio, preencher o teto e o piso, desenhar a fatia da parede, adicionar sprites, adicionar a mira e a arma, aplicar tonalidades e texto, e então enviar a coluna via SPI. 320 colunas totalizam 128.000 bytes por quadro](/blog/blog-shots/projects/esp32-doom/frame-pipeline.svg)

Robôs caminham direto até você e atacam com garras causando 5 de vida por segundo; slimes mantêm distância e cospem ácido que custa 7. Um tiro atinge o inimigo mais próximo sob a mira, desde que nenhuma parede esteja mais perto. Cada inimigo eliminado traz a próxima onda com dois a mais deles, um pouco mais rápidos e um pouco mais resistentes.

![O mapa de Doom: uma grade de 20 x 20 com uma sala de tijolos vermelhos e uma sala tecnológica no topo, um salão aberto no meio e uma área de paredes de bronze na parte inferior atrás de duas portas, com pontos de surgimento de inimigos numerados, kits médicos e caixas de munição](/blog/blog-shots/projects/esp32-doom/map.svg)

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/esp32-doom"
          title="Simulação ao vivo: ESP32 Doom em uma tela ILI9341" loading="lazy" allowfullscreen></iframe>
</div>

## Taxas de quadros

Medimos cada jogo em velxio.dev em um navegador Chrome headless no nosso servidor, jogando por cerca de um minuto cada.

| Jogo | Reportado pelo sketch (mediana, intervalo) | Quadros por segundo de tempo real |
|---|---|---|
| ESP32 Doom | 17,6 (13 a 24) | 16,1 |
| Sky Duel | 28,9 (23 a 38) | 27,2 |
| XIAO Quest | 32,2 (21 a 39) | 30,8 |
| Gear Hop | 27,0 (21 a 35) | 23,4 |
| Circuit Defense | 31,3 (23 a 40) | 29,4 |

Dois números por jogo. O primeiro é o que o próprio jogo reporta no monitor serial, a partir do `millis()` do chip: a taxa de quadros da placa simulada. O segundo é quantos quadros o navegador realmente exibiu por segundo de tempo real. Eles diferem quando o computador que executa a simulação não consegue manter o chip simulado em velocidade máxima; o tempo simulado então corre um pouco mais devagar que o relógio da parede. Seus próprios números dependem do seu computador.

Os jogos do XIAO rodam a quase o dobro da taxa de quadros do Doom. Parte disso é o trabalho: um raycaster lança 320 raios e calcula o piso e o teto pixel a pixel. Parte disso é a transferência: um único disparo por quadro em vez de 320 pequenos, cada um com sua própria janela de endereço.

## Faça-os seus

Cada jogo é um sketch, e o código é organizado em blocos: a engine, a arte, o estado do jogo, a atualização e o desenho. Algumas mudanças que levam um minuto:

- **Sky Duel:** altere a velocidade de cruzeiro (125) ou a velocidade de estol (50) em `fly()` e sinta como o avião muda.
- **XIAO Quest:** os mapas são as strings em `MAP_V`, `MAP_F` e `MAP_C`; os números dos monstros estão na tabela `FOES`.
- **Gear Hop:** a força do salto é `-335` em `movePlayer()`, a gravidade é `950`; tente a lua.
- **Circuit Defense:** adicione uma quarta peça a `TW_NAME`, `TW_COST` e `updateTowers()`.
- **Doom:** `MAP_SRC` são 20 strings de 20 dígitos; cada dígito é uma textura de parede, e um 9 é uma porta.

Pressione Run após uma edição e o Velxio compila o sketch alterado, então você pode mudar um número e ver o resultado alguns segundos depois. Quando funcionar do jeito que você gosta, o mesmo sketch roda em um XIAO ESP32-S3 real com um ILI9341 e seis botões ligados como acima.

[Abra a galeria de exemplos](https://velxio.dev/examples?utm_source=blog&utm_campaign=handheld-games)
