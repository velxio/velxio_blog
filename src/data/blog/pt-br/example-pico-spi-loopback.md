---
author: Velxio
pubDatetime: 2026-06-13T05:02:50Z
title: "Loopback SPI no Pico: Teste a Comunicação Serial do seu RP2040"
translationKey: example-pico-spi-loopback
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - spi
  - loopback
  - comunicação
  - arduino
description: "Um guia passo a passo para construir e testar um loopback SPI no Raspberry Pi Pico usando o simulador no navegador da Velxio. Inclui montagem do circuito, explicação do código e dicas de depuração."
ogImage: "/blog/blog-shots/examples/pico-spi-loopback/circuit-2026-12.webp"
---
## Introdução

SPI (Interface Serial Periférica) é um protocolo de comunicação serial síncrona amplamente usado para conectar microcontroladores a sensores, displays e outros periféricos. Neste tutorial, vamos construir um teste simples de loopback SPI no Raspberry Pi Pico usando o simulador no navegador da Velxio. O Pico enviará cinco bytes via SPI0, e um único fio do seu pino MOSI ao seu pino MISO trará cada um de volta na hora. Esta é uma ótima maneira de verificar se o hardware SPI e a fiação estão funcionando corretamente antes de avançar para projetos mais complexos.

![Diagrama do circuito do pico-spi-loopback no canvas do simulador Velxio](/blog/blog-shots/examples/pico-spi-loopback/circuit-2026-12.webp)

## Explicação do Circuito

Vamos analisar os componentes e a fiação deste circuito.

### Componentes

- **Raspberry Pi Pico** (o cérebro da operação)
- **Um fio jumper**, laranja no simulador, que liga o pino MOSI (GP19) ao pino MISO (GP16)

### Fiação

Os pinos SPI0 do Pico são mapeados da seguinte forma:
- **MOSI (Master Out Slave In)**: GP19, pino físico 25 (SPI0 TX no pinout do Pico)
- **MISO (Master In Slave Out)**: GP16, pino físico 21 (SPI0 RX)
- **SCK (Serial Clock)**: GP18, pino físico 24, sem nada conectado neste teste
- **CS (Chip Select)**: GP17, pino físico 22, não utilizado neste teste de loopback

Só há um fio para conectar: o laranja (`#ff8800`), de GP19 a GP16. As duas pontas ficam na mesma placa, então o circuito não precisa de mais nada, nem mesmo de um fio de terra.

Esta configuração simples fecha o loop: tudo o que o Pico envia pelo MOSI volta para ele na hora pelo MISO.

## Explicação do Código

Aqui está o sketch Arduino completo para o Pico:

```cpp
// Raspberry Pi Pico — SPI Loopback Test
// Sends bytes over SPI0 and reads the loopback response
// Default SPI0 pins: MISO=GP16, MOSI=GP19, SCK=GP18, CS=GP17

#include <SPI.h>

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("=== Pico SPI Loopback Test ===");
  Serial.println("SPI0: MISO=GP16, MOSI=GP19, SCK=GP18");
  Serial.println();

  SPI.begin();
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE0));

  // Send test bytes
  byte testBytes[] = {0x55, 0xAA, 0xFF, 0x00, 0x42};
  int count = sizeof(testBytes);

  Serial.println("Sending bytes and reading loopback:");
  for (int i = 0; i < count; i++) {
    byte rxByte = SPI.transfer(testBytes[i]);
    Serial.print("  TX: 0x");
    if (testBytes[i] < 16) Serial.print('0');
    Serial.print(testBytes[i], HEX);
    Serial.print("  RX: 0x");
    if (rxByte < 16) Serial.print('0');
    Serial.print(rxByte, HEX);
    Serial.print("  ");
    Serial.println(rxByte == testBytes[i] ? "MATCH" : "DIFFER");
  }

  SPI.endTransaction();
  Serial.println();
  Serial.println("SPI test complete.");
}

void loop() {
  delay(10000);
}
```

### Como Funciona

1. **Configuração Serial**: Iniciamos a comunicação serial a 115200 baud para imprimir os resultados no Monitor Serial.
2. **Inicialização SPI**: `SPI.begin()` inicializa o periférico SPI0. `SPI.beginTransaction()` configura o barramento com velocidade de clock de 1 MHz, ordem de dados MSB primeiro e modo SPI 0 (CPOL=0, CPHA=0).
3. **Dados de Teste**: Definimos um array de cinco bytes de teste: `0x55`, `0xAA`, `0xFF`, `0x00` e `0x42`. Eles cobrem bits alternados, todos 1, todos 0 e um padrão misto.
4. **Transferência em Loopback**: Para cada byte, chamamos `SPI.transfer()`. A função envia um byte pelo MOSI e, ao mesmo tempo, recebe outro pelo MISO. Como o fio une os dois pinos, o byte recebido deve corresponder ao byte enviado.
5. **Exibição dos Resultados**: O sketch imprime os bytes transmitidos (TX) e recebidos (RX) em hexadecimal, junto com um status "MATCH" (igual) ou "DIFFER" (diferente).
6. **Limpeza**: `SPI.endTransaction()` libera o barramento SPI.

Ao executar o sketch, o Monitor Serial mostra isto:

```text
=== Pico SPI Loopback Test ===
SPI0: MISO=GP16, MOSI=GP19, SCK=GP18

Sending bytes and reading loopback:
  TX: 0x55  RX: 0x55  MATCH
  TX: 0xAA  RX: 0xAA  MATCH
  TX: 0xFF  RX: 0xFF  MATCH
  TX: 0x00  RX: 0x00  MATCH
  TX: 0x42  RX: 0x42  MATCH

SPI test complete.
```

## Conceitos Principais

- **Protocolo SPI**: SPI é um protocolo síncrono full-duplex com um mestre (o Pico) e um ou mais escravos. Ele usa quatro fios: MOSI, MISO, SCK e CS (chip select). Neste teste de loopback, só MOSI e MISO estão ligados: o Pico continua gerando o clock no GP18, mas não há um segundo chip para usá-lo nem para ser selecionado.
- **Loopback**: Conectar MOSI a MISO permite que o mestre receba seus próprios dados transmitidos. Este é um teste comum para verificar se o hardware SPI e a fiação estão funcionais.
- **Modos SPI**: O modo (0, 1, 2 ou 3) define a polaridade e a fase do clock. O modo 0 (CPOL=0, CPHA=0) é o mais comum.
- **Taxa de Transmissão**: A taxa de transmissão do monitor serial (115200) deve corresponder à configuração de `Serial.begin()` no sketch.

## Problemas Comuns e Dicas de Depuração

- **Mapeamento de Pinos Incorreto**: O sketch não define os pinos SPI, então `SPI.begin()` usa os pinos padrão do Pico: GP19 para MOSI e GP16 para MISO. Na placa, GP18, GND e GP17 ficam entre os dois: conte os pinos antes de conectar o fio. No Velxio, deixe o mouse sobre um pino para ver o nome dele.
- **Falta de Conexão ao Terra**: Este circuito não precisa de fio de terra, porque os dois pinos ficam na mesma placa. Assim que você conectar outro dispositivo, ligue o GND dele ao GND do Pico: sem um terra comum, um não consegue ler o outro de forma confiável.
- **Monitor Serial Sem Exibição**: O Monitor Serial abre sozinho quando você executa o sketch, e o ícone de tela acima do canvas (**Alternar Monitor Serial**) mostra ou esconde o monitor. O sketch imprime a 115200 baud: deixe a taxa do monitor em **Auto** ou escolha 115200.
- **Nada Mais Aparece Depois do Teste**: O teste roda uma única vez. Os bytes são enviados em `setup()`, e `loop()` apenas espera. Pare a simulação e execute de novo para repetir o teste.
- **Loopback Não Funciona**: Se uma linha diz DIFFER, o fio não está ligando GP19 a GP16. Sem nada conectado ao MISO, o Velxio lê 0xFF em todos os bytes, então só a linha do 0xFF diz MATCH, e por coincidência. Um Pico real, nesse caso, costuma ler 0x00, porque os pinos dele começam com o resistor de pull-down interno ativado, e aí a linha que coincide por acaso é a do 0x00.

## Extensões Sugeridas

- **Interrompa o Loopback**: Pare a simulação, clique no fio, exclua-o e execute o sketch de novo. Agora quatro das cinco linhas dizem DIFFER: é assim que aparece uma linha MISO interrompida.
- **Use um Modo SPI Diferente**: Altere `SPI_MODE0` para `SPI_MODE1`, `SPI_MODE2` ou `SPI_MODE3`. As cinco linhas continuam dizendo MATCH, porque o Pico envia e lê com o mesmo clock. O modo importa quando há outro chip no barramento, já que os dois precisam usar o mesmo.
- **Aumente a Velocidade do Clock**: Altere `1000000` para `8000000` (8 MHz) ou `16000000` (16 MHz). Com um fio tão curto, os bytes devem continuar correspondendo.
- **Envie Seus Próprios Bytes**: Adicione valores a `testBytes`. O loop `for` também os envia, porque `count` é calculado com `sizeof(testBytes)`.
- **Interaja com um Dispositivo SPI Real**: Substitua o loopback por um sensor SPI (por exemplo, sensor de temperatura) e leia seus dados.

## Experimente Você Mesmo

Pronto para construir este projeto? Abra o exemplo ao vivo no Velxio e comece a experimentar:

[**Abrir Loopback SPI no Pico no Velxio**](https://velxio.dev/examples/pico-spi-loopback)

Use a barra de ferramentas do editor Velxio para compilar e executar o código, e abra o Monitor Serial para ver os resultados. A barra de ferramentas do canvas permite ampliar e mover o circuito. Se precisar adicionar componentes, use o seletor de componentes.

![Barra de ferramentas do editor Velxio com controles de compilar e executar](/blog/blog-shots/static/editor-toolbar.webp)

![Barra de ferramentas do canvas Velxio acima da viewport de simulação](/blog/blog-shots/static/canvas-toolbar.webp)

![Modal do seletor de componentes Velxio navegando por peças por categoria](/blog/blog-shots/static/component-picker.webp)

Boa construção!
