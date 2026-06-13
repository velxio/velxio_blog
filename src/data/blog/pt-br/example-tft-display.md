---
author: Velxio
pubDatetime: 2026-05-10T05:01:06Z
title: "Display TFT Colorido com ILI9341 e Arduino no Velxio"
translationKey: example-tft-display
featured: false
draft: false
tags:
  - arduino
  - tft
  - ili9341
  - spi
  - display
  - animação
  - simulador
description: "Guia passo a passo para usar um display TFT ILI9341 com Arduino Uno no simulador Velxio. Inclui montagem do circuito, explicação do código e animação de bola quicando."
ogImage: "/blog/blog-shots/examples/tft-display/circuit.webp"
---
## Introdução

Displays TFT coloridos são uma maneira fantástica de adicionar feedback visual rico aos seus projetos com Arduino. Neste tutorial, usaremos o display **ILI9341** de 240x320 pixels com um Arduino Uno, tudo dentro do simulador online Velxio. Você aprenderá a conectar o display via SPI, instalar as bibliotecas necessárias e escrever código que desenha elementos de interface estáticos e anima uma bola quicando. Sem necessidade de hardware — apenas seu navegador!

![Diagrama do circuito do tft-display na tela do simulador Velxio](/blog/blog-shots/examples/tft-display/circuit.webp)

## Explicação do Circuito

O circuito consiste em um Arduino Uno e um display TFT ILI9341. O display se comunica via SPI, então usamos as seguintes conexões:

- **SCK (Clock Serial)** → pino **13** do Arduino (fio laranja)
- **MOSI (Mestre Envia, Escravo Recebe)** → pino **11** do Arduino (fio laranja)
- **CS (Seleção de Chip)** → pino **10** do Arduino (fio azul)
- **D/C (Dado/Comando)** → pino **9** do Arduino (fio verde)
- **RST (Reset)** → pino **8** do Arduino (fio vermelho)
- **LED (Luz de Fundo)** → pino **7** do Arduino (fio branco)

Além disso, o display precisa de alimentação (VCC e GND), que são conectados aos pinos 5V e GND do Arduino (não mostrados na lista de fios, mas implícitos). O pino de luz de fundo é controlado por uma saída digital para ligar o display.

![Modal do seletor de componentes do Velxio navegando por peças por categoria](/blog/blog-shots/static/component-picker.webp)

## Explicação do Código

Vamos detalhar o código passo a passo.

### Includes e Definições de Pinos

```cpp
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>
#include <SPI.h>

#define TFT_CS   10
#define TFT_DC    9
#define TFT_RST   8
#define TFT_LED   7
```

Incluímos as bibliotecas Adafruit GFX e ILI9341, além da biblioteca SPI. Os pinos são definidos como constantes de acordo com nossa montagem.

### Inicialização do Display

```cpp
Adafruit_ILI9341 tft(TFT_CS, TFT_DC, TFT_RST);

void setup() {
  pinMode(TFT_LED, OUTPUT);
  digitalWrite(TFT_LED, HIGH);

  tft.begin();
  drawStaticUI();
}
```

Criamos um objeto de display com os pinos de controle. Em `setup()`, ligamos a luz de fundo configurando o pino 7 como HIGH, então inicializamos o display e desenhamos a interface de usuário estática.

### Desenho da Interface Estática

```cpp
void drawStaticUI() {
  tft.fillScreen(BG_COLOR);

  // Título
  tft.setTextSize(3);
  tft.setTextColor(tft.color565(255, 220, 0));
  tft.setCursor(20, 10);
  tft.print("VELXIO TFT");

  // Subtítulo
  tft.setTextSize(2);
  tft.setTextColor(tft.color565(180, 180, 255));
  tft.setCursor(30, 50);
  tft.print("ILI9341 Demo");

  // Barras da paleta de cores
  tft.fillRect(10, 82, 70, 18, tft.color565(220, 50, 50));
  tft.fillRect(85, 82, 70, 18, tft.color565(50, 200, 50));
  tft.fillRect(160, 82, 70, 18, tft.color565(50, 100, 240));

  // Borda da área de jogo
  tft.drawRect(FX, FY, FW, FH, tft.color565(80, 80, 130));
}
```

Esta função preenche a tela com um fundo azul escuro, imprime um título e subtítulo em cores e tamanhos diferentes, desenha três retângulos coloridos como uma paleta e contorna uma área de jogo onde a bola irá quicar.

### Animação da Bola Quicando

```cpp
int ballX = 120, ballY = 200;
int ballDX = 3, ballDY = 2;
const int BALL_R = 10;

const int FX = 5, FY = 110, FW = 230, FH = 200;

void loop() {
  // Apaga a bola antiga
  tft.fillCircle(ballX, ballY, BALL_R, BG_COLOR);

  // Atualiza a posição
  ballX += ballDX;
  ballY += ballDY;

  // Quica nas bordas do campo
  if (ballX < FX + BALL_R + 1 || ballX > FX + FW - BALL_R - 1) ballDX = -ballDX;
  if (ballY < FY + BALL_R + 1 || ballY > FY + FH - BALL_R - 1) ballDY = -ballDY;

  // Desenha a bola
  tft.fillCircle(ballX, ballY, BALL_R, tft.color565(255, 140, 0));

  delay(30);
}
```

Em `loop()`, apagamos a bola desenhando um círculo na cor de fundo em sua posição atual, atualizamos suas coordenadas adicionando os componentes de velocidade, verificamos colisões com os limites da área de jogo (invertendo a direção se necessário) e então desenhamos a bola em laranja. Um atraso de 30 ms cria uma animação suave.

![Código-fonte do tft-display no editor Monaco do Velxio](/blog/blog-shots/examples/tft-display/code.webp)

## Conceitos Principais

- **Comunicação SPI**: O ILI9341 usa SPI para transferência de dados em alta velocidade. Os pinos SCK, MOSI, CS e D/C são essenciais.
- **Biblioteca Adafruit GFX**: Fornece primitivas de desenho como `fillScreen`, `fillRect`, `drawRect`, `fillCircle` e renderização de texto.
- **Formato de Cor**: A função `color565(r,g,b)` converte RGB de 8 bits para o formato 565 de 16 bits usado pelo display.
- **Double Buffering (simulado)**: Apagamos e redesenhamos a bola a cada quadro. Para animações mais complexas, considere usar um framebuffer.

## Problemas Comuns e Dicas de Depuração

- **Atribuição errada de pinos**: Verifique novamente se seus #defines correspondem à montagem real. Uma incompatibilidade pode resultar em display sem imagem ou saída distorcida.
- **Bibliotecas faltando**: O código requer tanto a **Adafruit GFX Library** quanto a **Adafruit ILI9341**. No Velxio, você pode adicioná-las através do Gerenciador de Bibliotecas.

![Modal do Gerenciador de Bibliotecas mostrando as bibliotecas usadas pelo tft-display](/blog/blog-shots/examples/tft-display/libraries.webp)

- **Luz de fundo apagada**: Se o display parecer escuro, certifique-se de que o pino LED está configurado como HIGH. No Velxio, a luz de fundo é simulada, mas o código ainda a controla.
- **Conflitos SPI**: Se você adicionar outros dispositivos SPI, certifique-se de que eles tenham pinos CS únicos e não sejam selecionados simultaneamente.
- **Animação lenta**: O `delay(30)` é suficiente para uma bola simples. Para atualizações mais rápidas, reduza o atraso ou otimize o desenho.

## Extensões Sugeridas

- **Adicione entrada por toque**: O ILI9341 pode ser combinado com um controlador de toque (ex.: XPT2046) para criar botões interativos.
- **Exiba dados de sensores**: Leia um sensor de temperatura e mostre o valor na tela.
- **Desenvolvimento de jogos**: Transforme a bola quicando em um jogo de Pong com raquetes controladas por potenciômetros.
- **Imagens bitmap**: Use `drawBitmap` para exibir gráficos personalizados ou sprites.

## Experimente Você Mesmo!

Pronto para ver em ação? Abra o exemplo ao vivo no Velxio e execute a simulação. Você pode editar o código, mudar as cores ou ajustar a velocidade da bola. Sem downloads, sem configuração — apenas clique e aprenda.

[**Inicie a Demonstração do Display TFT no Velxio**](https://velxio.dev/examples/tft-display)

![Barra de ferramentas do editor Velxio com controles de compilar e executar](/blog/blog-shots/static/editor-toolbar.webp)

Feliz experimentação!
