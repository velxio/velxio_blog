---
author: Velxio
pubDatetime: 2026-06-12T05:02:44Z
title: "Leitura/Gravação de EEPROM I2C com Pico: Simule Memória Não Volátil no Seu Navegador"
translationKey: example-pico-i2c-eeprom-rw
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - eeprom
  - arduino
  - simulacao
  - embarcados
description: "Um guia passo a passo para simular leitura/gravação de EEPROM I2C com o Raspberry Pi Pico no Velxio, incluindo montagem do circuito, explicação do código e dicas de depuração."
ogImage: "/blog/blog-shots/examples/pico-i2c-eeprom-rw/circuit-2026-12.webp"
---
## Introdução

Você já quis armazenar dados que sobrevivem a um ciclo de energia? Em sistemas embarcados, a EEPROM (Memória Somente de Leitura Programável e Apagável Eletricamente) é a escolha ideal para armazenamento não volátil. Hoje, vamos simular uma operação de leitura/gravação de EEPROM I2C usando o Raspberry Pi Pico — tudo dentro do seu navegador com o Velxio. Nenhum hardware necessário!

Vamos escrever alguns bytes na EEPROM, lê-los de volta e verificar se eles coincidem. Ao longo do caminho, você aprenderá sobre o protocolo I2C, a biblioteca Wire e como depurar a saída serial. Vamos mergulhar!

## Montagem do Circuito

Abra o exemplo no Velxio e você verá o circuito na tela. Os componentes principais são:

- **Raspberry Pi Pico** (o microcontrolador)
- **EEPROM 24C01** (o chip de memória): guarda 128 bytes e seu endereço no barramento I2C é `0x50`

![Diagrama do circuito pico-i2c-eeprom-rw na tela de simulação do Velxio](/blog/blog-shots/examples/pico-i2c-eeprom-rw/circuit-2026-12.webp)

### Detalhes da Fiação

| De                     | Para       | Cor do Fio         |
|------------------------|------------|--------------------|
| Pico GP4               | EEPROM SDA | Azul (#2196f3)     |
| Pico GP5               | EEPROM SCL | Laranja (#ff9800)  |
| Pico 3V3               | EEPROM VCC | Vermelho (#ff0000) |
| Pico GND.1             | EEPROM GND | Preto (#000000)    |
| EEPROM A0, A1, A2 e WP | EEPROM GND | Preto (#000000)    |

GP4 e GP5 são os pinos que a biblioteca `Wire` usa por padrão no Pico: SDA leva os dados e SCL leva o clock. A última linha são quatro fios, um por pino; na tela, eles se sobrepõem ao longo das bordas do chip.

> **Nota:** A0, A1 e A2 definem os três últimos bits do endereço I2C do chip: com os três ligados ao GND, ele é `0x50`. WP é o pino de proteção contra gravação: ligado ao GND, ele permite gravações.

## Explicação do Código

Vamos detalhar o sketch Arduino. O código usa a biblioteca `Wire` para se comunicar via I2C.

### Includes e Definições

```cpp
// Raspberry Pi Pico — I2C EEPROM Read/Write
// Writes data to the 24C01 EEPROM at 0x50 (SDA = GP4, SCL = GP5) and reads it back

#include <Wire.h>

#define EEPROM_ADDR 0x50
```

Incluímos a biblioteca Wire e definimos o endereço I2C da EEPROM como `0x50`. É o endereço de uma 24C01 com A0, A1 e A2 ligados ao GND.

### Funções Auxiliares

```cpp
void eepromWrite(byte memAddr, byte data) {
  Wire.beginTransmission(EEPROM_ADDR);
  Wire.write(memAddr);
  Wire.write(data);
  Wire.endTransmission();
  delay(5);  // EEPROM write cycle
}

byte eepromRead(byte memAddr) {
  Wire.beginTransmission(EEPROM_ADDR);
  Wire.write(memAddr);
  Wire.endTransmission();
  Wire.requestFrom(EEPROM_ADDR, 1);
  return Wire.available() ? Wire.read() : 0xFF;
}
```

- **`eepromWrite`**: Envia o endereço de memória seguido pelo byte de dados. O `delay(5)` dá tempo para a EEPROM terminar seu ciclo interno de gravação (até 5 ms).
- **`eepromRead`**: Primeiro envia o endereço de memória (uma "gravação fictícia"), depois solicita um byte da EEPROM. Retorna o byte ou `0xFF` se nada estiver disponível.

### Setup

```cpp
void setup() {
  Serial.begin(115200);
  delay(500);
  Wire.begin();
  Serial.println("=== Pico I2C EEPROM Test ===");
  Serial.println();

  // Write 8 bytes
  Serial.println("Writing 8 bytes...");
  byte testData[] = { 0xDE, 0xAD, 0xBE, 0xEF, 0xCA, 0xFE, 0xBA, 0xBE };
  for (int i = 0; i < 8; i++) {
    eepromWrite(i, testData[i]);
    Serial.print("  [");
    Serial.print(i);
    Serial.print("] = 0x");
    if (testData[i] < 16) Serial.print('0');
    Serial.println(testData[i], HEX);
  }
  Serial.println();

  // Read back
  Serial.println("Reading back...");
  int pass = 0;
  for (int i = 0; i < 8; i++) {
    byte val = eepromRead(i);
    Serial.print("  [");
    Serial.print(i);
    Serial.print("] = 0x");
    if (val < 16) Serial.print('0');
    Serial.print(val, HEX);
    if (val == testData[i]) {
      Serial.println(" OK");
      pass++;
    } else {
      Serial.print(" FAIL (expected 0x");
      Serial.print(testData[i], HEX);
      Serial.println(")");
    }
  }

  Serial.println();
  Serial.print("Result: ");
  Serial.print(pass);
  Serial.println("/8 passed");
}
```

- Inicializa a serial a 115200 baud e o barramento I2C com `Wire.begin()`.
- Grava 8 bytes (`0xDE, 0xAD, 0xBE, 0xEF, 0xCA, 0xFE, 0xBA, 0xBE`) nos endereços 0–7.
- Lê cada endereço de volta e compara com os dados originais. Imprime "OK" ou "FAIL".
- Por fim, imprime o número de testes aprovados.

### Loop

```cpp
void loop() {
  delay(10000);
}
```

Nada a fazer repetidamente — o teste é executado uma vez no `setup()`. O loop apenas atrasa para manter a saída serial visível.

## Conceitos Principais

- **Protocolo I2C**: Um barramento serial de dois fios (SDA, SCL) para comunicação entre microcontroladores e periféricos. Cada dispositivo tem um endereço único.
- **Biblioteca Wire**: Biblioteca embutida do Arduino para I2C. `beginTransmission()`, `write()`, `endTransmission()`, `requestFrom()` e `read()` são as funções principais.
- **Endereçamento de EEPROM**: A 24C01 guarda 128 bytes, nos endereços `0x00` a `0x7F`. Escrevemos um byte de endereço de memória antes dos dados.
- **Atraso do Ciclo de Gravação**: EEPROMs precisam de alguns milissegundos para armazenar dados. O `delay(5)` garante que a gravação seja concluída antes da próxima operação.

## Armadilhas Comuns e Dicas de Depuração

1. **Endereço I2C Errado**: Verifique novamente o endereço da EEPROM. Endereços comuns são `0x50` a `0x57` (dependendo dos pinos A0/A1/A2).
2. **Resistores de Pull-up Ausentes**: Em hardware real, SDA e SCL precisam de resistores de pull-up (cerca de 4,7 kΩ), e uma 24C01 avulsa não tem nenhum: ligue um entre SDA e 3V3 e outro entre SCL e 3V3. No Velxio, o barramento funciona sem desenhá-los.
3. **Taxa de Baud do Monitor Serial**: Certifique-se de que o monitor serial está configurado para **115200 baud**. Incompatibilidade causa caracteres ilegíveis.
4. **Tempo do Ciclo de Gravação**: Em um chip real, se você pular o `delay(5)`, o próximo byte chega enquanto a EEPROM ainda está gravando o anterior, e ele se perde. A 24C01 simulada grava cada byte na hora, então no Velxio o teste passa nos dois casos.
5. **Os Oito Bytes Dão FAIL**: A EEPROM não está respondendo, então `eepromRead` retorna `0xFF` todas as vezes. Verifique se o SDA vai ao GP4 e o SCL ao GP5, se o chip tem alimentação (3V3 e GND) e se você entrou na sua conta do Velxio.

## Extensões Sugeridas

- **Armazenar e recuperar dados de sensor**: Leia um sensor de temperatura e salve o último valor na EEPROM.
- **Adicionar um botão**: Use um botão de pressão para acionar uma leitura ou gravação.
- **Preencher o chip inteiro**: Modifique o código para gravar e conferir todos os 128 bytes.
- **Usar a EEPROM para configuração**: Armazene valores de calibração ou configurações do usuário.

## Experimente Você Mesmo!

Pronto para experimentar? Abra o exemplo ao vivo no Velxio:

[**Iniciar Leitura/Gravação de EEPROM I2C com Pico**](https://velxio.dev/examples/pico-i2c-eeprom-rw)

Entre na sua conta do Velxio (uma conta gratuita basta) e clique no botão **Executar** na barra de ferramentas do editor para compilar e simular. A 24C01 é um chip personalizado, e o Velxio só compila esses chips para quem entrou na conta: sem ela, o teste termina com `Result: 0/8 passed`.

![Barra de ferramentas do editor Velxio com controles de compilar e executar](/blog/blog-shots/static/editor-toolbar.webp)

Observe a saída serial no console. Todos os 8 bytes devem voltar como foram gravados:

```text
Reading back...
  [0] = 0xDE OK
  [1] = 0xAD OK
  [2] = 0xBE OK
  [3] = 0xEF OK
  [4] = 0xCA OK
  [5] = 0xFE OK
  [6] = 0xBA OK
  [7] = 0xBE OK

Result: 8/8 passed
```

O chip simulado volta a ficar vazio sempre que você altera o sketch ou clica em **Resetar**. Uma 24C01 real mantém seus bytes mesmo sem energia.

Use a barra de ferramentas da tela para ampliar, mover e inspecionar o circuito.

![Barra de ferramentas da tela Velxio acima da janela de simulação](/blog/blog-shots/static/canvas-toolbar.webp)

Precisa adicionar mais componentes? Abra o seletor de componentes para navegar pelas peças.

![Seletor de componentes Velxio navegando por peças por categoria](/blog/blog-shots/static/component-picker.webp)

Boas simulações!
