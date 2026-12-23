---
author: Velxio
pubDatetime: 2026-06-15T05:02:48Z
title: "Demonstração Multi-Protocolo Pico: Serial, I2C, SPI e ADC no RP2040"
translationKey: example-pico-multi-protocol
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - rp2040
  - i2c
  - spi
  - adc
  - serial
  - multi-protocol
  - arduino
description: "Um tutorial abrangente demonstrando Serial, I2C, SPI e ADC no Raspberry Pi Pico usando o simulador Velxio. Inclui análise do circuito, análise de código e dicas de depuração."
ogImage: "/blog/blog-shots/examples/pico-multi-protocol/circuit-2026-12.webp"
---
## Introdução

Bem-vindo à **Demonstração Multi-Protocolo Pico**! Neste tutorial, exploraremos como usar o Raspberry Pi Pico (RP2040) para se comunicar por meio de vários protocolos simultaneamente: **Serial**, **I2C**, **SPI** e **ADC**. Este é um exemplo avançado que reúne várias habilidades essenciais para o desenvolvimento embarcado. Construiremos o circuito no simulador Velxio, escreveremos o código e analisaremos cada parte passo a passo.

![Diagrama do circuito pico-multi-protocol na tela do simulador Velxio](/blog/blog-shots/examples/pico-multi-protocol/circuit-2026-12.webp)

## Análise do Circuito

Vamos observar os componentes e a fiação. O circuito usa um Raspberry Pi Pico, vários periféricos e um jumper:

- **Módulo de relógio DS3231 (rtc1)**: Um relógio de tempo real (RTC) I2C no endereço **0x68**. O SDA conecta-se ao **GP4** (fio azul) e o SCL ao **GP5** (fio laranja). O VCC vai para 3V3, o GND para GND.
- **EEPROM 24C01 (eeprom1)**: Uma memória I2C de 128 bytes no endereço **0x50**. Ela compartilha as duas linhas com o relógio: SDA no GP4, SCL no GP5. O VCC vai para 3V3, o GND para GND. Os pinos de endereço A0, A1 e A2 vão para GND, o que define o endereço como 0x50. O WP (proteção contra escrita) também vai para GND, o que permite a escrita.
- **Potenciômetro (pot-adc)**: O pino de sinal (SIG) conecta-se a **A0** (GP26) pelo fio roxo. O VCC vai para 3V3, o GND para GND.
- **LED Verde (led-gpio)**: O ânodo (A) conecta-se ao **GP25** através de um resistor de 220 Ω: o fio verde vai do GP25 ao resistor, e um vermelho, do resistor ao ânodo. O GP25 é o pino do LED integrado do Pico; na tela, o fio dele sai do conector USB. O cátodo (C) vai para GND.
- **Jumper de loopback**: Um fio laranja curto liga o **GP19** (MOSI) ao **GP16** (MISO), então a porta SPI lê de volta o que envia.

Todos os componentes compartilham um terra comum (fios pretos). O relógio, a EEPROM e o potenciômetro são alimentados pelo pino 3V3 (fios vermelhos). A fiação é direta: usa os pinos padrão do Pico para I2C0 (GP4 e GP5) e SPI0 (GP16 e GP19), por isso o código não precisa nomeá-los.

## Análise do Código

O código é escrito em Arduino C++ e usa as bibliotecas `Wire` e `SPI`. Vamos detalhá-lo seção por seção.

### Configuração

```cpp
// Raspberry Pi Pico — Multi-Protocol Demo
// Tests Serial, I2C, SPI, and ADC all together

#include <Wire.h>
#include <SPI.h>

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.begin(115200);
  delay(500);

  Serial.println("==============================");
  Serial.println(" Pico Multi-Protocol Demo");
  Serial.println("==============================");
  Serial.println();
```

Começamos inicializando o LED integrado e a Serial a **115200 baud**. O delay dá tempo para o monitor serial conectar.

### 1. Scanner I2C

```cpp
  // ── 1. I2C Scanner ──
  Wire.begin();
  Serial.println("[I2C] Scanning bus...");
  int found = 0;
  for (byte addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {
      found++;
      Serial.print("  Found device at 0x");
      if (addr < 16) Serial.print('0');
      Serial.println(addr, HEX);
    }
  }
  Serial.print("  Total devices: ");
  Serial.println(found);
  Serial.println();
```

Isso escaneia todos os endereços I2C possíveis (1-126) e relata qualquer um que confirme. Neste circuito, ele encontra dois: **0x50** (EEPROM) e **0x68** (RTC). A EEPROM é um chip personalizado do Velxio e, para compilá-lo, é preciso entrar na sua conta: sem uma conta, o scanner só encontra o relógio em 0x68, e o teste da EEPROM não mostra nenhum resultado.

### 2. Leitura/Escrita EEPROM I2C

```cpp
  // ── 2. I2C EEPROM R/W ──
  Serial.println("[I2C] EEPROM test at 0x50...");
  Wire.beginTransmission(0x50);
  Wire.write(0x00);  // register 0
  Wire.write(0x42);  // data
  Wire.endTransmission();
  delay(5);

  Wire.beginTransmission(0x50);
  Wire.write(0x00);
  Wire.endTransmission();
  Wire.requestFrom(0x50, 1);
  if (Wire.available()) {
    byte val = Wire.read();
    Serial.print("  Wrote 0x42, Read 0x");
    Serial.print(val, HEX);
    Serial.println(val == 0x42 ? " — OK" : " — FAIL");
  }
  Serial.println();
```

Escrevemos o valor **0x42** no registrador 0 da EEPROM no endereço **0x50**, depois o lemos de volta para verificar. Se os dois valores forem iguais, a linha termina com **OK**. Isso testa a leitura/escrita básica do I2C.

### 3. RTC I2C

```cpp
  // ── 3. I2C RTC ──
  Serial.println("[I2C] Reading RTC at 0x68...");
  Wire.beginTransmission(0x68);
  Wire.write(0x00);
  Wire.endTransmission();
  Wire.requestFrom(0x68, 3);
  if (Wire.available() >= 3) {
    byte sec = ((Wire.read() & 0x7F) >> 4) * 10 + (Wire.read() & 0x0F);
    byte min2 = Wire.read();
    (void)sec;
    (void)min2;
    Serial.println("  RTC responded OK");
  }
  Serial.println();
```

Aqui lemos os registradores de tempo do relógio DS3231 no endereço **0x68**. O código lê três bytes (segundos, minutos, horas), mas apenas verifica se o dispositivo respondeu: ele descarta os valores e não mostra a hora.

### 4. Loopback SPI

```cpp
  // ── 4. SPI Loopback ──
  Serial.println("[SPI] Loopback test...");
  SPI.begin();
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE0));
  byte tx = 0xAB;
  byte rx = SPI.transfer(tx);
  Serial.print("  TX: 0x");
  Serial.print(tx, HEX);
  Serial.print("  RX: 0x");
  Serial.println(rx, HEX);
  SPI.endTransaction();
  Serial.println();
```

Isso realiza um loopback SPI simples: envia **0xAB** e lê de volta o que for recebido. O fio laranja curto liga o MOSI (GP19) ao MISO (GP16), então o byte volta sem alterações e o monitor mostra `TX: 0xAB  RX: 0xAB`. Isso testa o hardware SPI.

### 5. ADC

```cpp
  // ── 5. ADC ──
  Serial.println("[ADC] Reading analog channels...");
  analogReadResolution(12);
  int a0 = analogRead(A0);
  Serial.print("  A0 (GP26): ");
  Serial.println(a0);
  Serial.println();
```

Definimos a resolução do ADC para **12 bits** e lemos o valor de **A0** (GP26). A tensão do wiper do potenciômetro é lida, fornecendo um valor entre 0 e 4095. O potenciômetro começa na posição mais baixa, então a primeira execução mostra 0. Gire-o com a simulação em andamento, pare a simulação e execute-a de novo para ver outro valor: o programa o lê uma única vez, em `setup()`.

### 6. Piscar GPIO

```cpp
  // ── 6. GPIO ──
  Serial.println("[GPIO] Blinking LED...");
  for (int i = 0; i < 3; i++) {
    digitalWrite(LED_BUILTIN, HIGH);
    delay(200);
    digitalWrite(LED_BUILTIN, LOW);
    delay(200);
  }
  Serial.println("  3 blinks done");
  Serial.println();

  Serial.println("=== All protocol tests complete ===");
}
```

Finalmente, piscamos o LED integrado três vezes para indicar que a configuração está completa. O LED verde está ligado ao mesmo pino, GP25, então pisca junto.

### Loop

```cpp
void loop() {
  // Heartbeat
  static unsigned long last = 0;
  if (millis() - last >= 3000) {
    last = millis();
    Serial.print("[Heartbeat] ");
    Serial.print(millis() / 1000);
    Serial.println("s");
  }
}
```

O loop imprime uma mensagem de heartbeat a cada **3 segundos** para mostrar que o programa ainda está em execução.

## Conceitos-Chave

- **Integração multi-protocolo**: Combinar Serial, I2C, SPI e ADC em um único sketch ensina como gerenciar vários periféricos sem conflitos.
- **Endereçamento I2C**: Entender como escanear e se comunicar com dispositivos em endereços específicos.
- **Configuração SPI**: Definir velocidade do clock, ordem dos bits e modo.
- **Resolução do ADC**: Usar `analogReadResolution()` para obter maior precisão.
- **Depuração Serial**: Usar o Monitor Serial para exibir dados em tempo real.

## Armadilhas Comuns e Dicas de Depuração

- **Resistores de pull-up I2C**: Em um circuito real, SDA e SCL precisam de resistores de pull-up, e os internos do Pico são fracos. Os módulos DS3231 já trazem os seus; uma 24C01 avulsa, não. Sem um módulo desses no barramento, adicione um resistor de cerca de 4,7 kΩ de cada linha para 3,3 V. No Velxio, o barramento funciona sem desenhá-los.
- **Loopback SPI**: Se o RX não for 0xAB, verifique o fio entre GP19 (MOSI) e GP16 (MISO). Sem ele, o simulador lê 0xFF e, em uma placa real, o valor não significa nada.
- **Ruído do ADC**: Potenciômetros podem ser ruidosos; adicionar um capacitor entre o wiper e o terra ajuda.
- **Incompatibilidade de taxa de transmissão Serial**: Certifique-se de que seu Monitor Serial está configurado para **115200 baud**.
- **LED externo em um Pico real**: Em um Pico real, o GP25 não está nas fileiras de pinos; ele só aciona o LED integrado. Em uma protoboard, ligue o LED verde a um pino livre, como o GP15, e use esse número no lugar de `LED_BUILTIN` no código.

## Extensões Sugeridas

- Adicione um sensor I2C externo (por exemplo, temperatura/umidade) e exiba suas leituras.
- Use SPI para controlar um display OLED.
- Implemente um registrador de dados simples que leia o ADC e armazene valores na EEPROM.
- Adicione um botão para acionar diferentes modos de teste.

## Experimente Você Mesmo!

Pronto para experimentar? Abra o exemplo ao vivo no Velxio e execute a simulação. Você pode modificar o código, adicionar componentes e ver os resultados instantaneamente.

[Inicie a Demonstração Multi-Protocolo Pico no Velxio](https://velxio.dev/examples/pico-multi-protocol)

![Barra de ferramentas do editor Velxio com controles de compilar e executar](/blog/blog-shots/static/editor-toolbar.webp)

![Barra de ferramentas da tela Velxio acima da janela de simulação](/blog/blog-shots/static/canvas-toolbar.webp)

![Modal do seletor de componentes Velxio navegando por peças por categoria](/blog/blog-shots/static/component-picker.webp)

Feliz programação!
