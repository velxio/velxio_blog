---
author: Velxio
pubDatetime: 2026-06-11T05:02:52Z
title: "Leia um RTC DS1307 Virtual com I2C no Raspberry Pi Pico"
translationKey: example-pico-i2c-rtc-read
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - rtc
  - ds1307
  - ds3231
  - arduino
  - simulacao
  - velxio
description: "Tutorial passo a passo para ler a hora de um RTC DS3231 via I2C em um Raspberry Pi Pico usando o simulador no navegador da Velxio."
ogImage: "/blog/blog-shots/examples/pico-i2c-rtc-read/circuit-2026-12.webp"
---
## Introdução

Já quis adicionar um relógio de tempo real (RTC) ao seu projeto, mas não tinha o hardware disponível? Com a Velxio, você pode simular uma leitura completa de um RTC I2C usando um Raspberry Pi Pico e um DS3231 virtual, tudo no seu navegador. O DS3231 guarda a hora nos mesmos registradores do clássico DS1307, então o mesmo sketch lê os dois. Neste tutorial, vamos percorrer o circuito, o código e os conceitos principais para que você possa usar a comunicação I2C com confiança em seus próprios projetos.

## Visão Geral do Circuito

Vamos começar observando o circuito. Abra o exemplo na Velxio e você verá os seguintes componentes:

![Diagrama do circuito pico-i2c-rtc-read na tela do simulador Velxio](/blog/blog-shots/examples/pico-i2c-rtc-read/circuit-2026-12.webp)

O circuito é simples: um Raspberry Pi Pico e um módulo de relógio de tempo real DS3231, ligados por quatro fios.

- **SDA** (dados): do pino **GP4** do Pico, com um fio azul.
- **SCL** (clock): do pino **GP5**, com um fio laranja.
- **VCC** (alimentação): do pino **3V3**, com um fio vermelho.
- **GND** (terra): do pino **GND.1**, com um fio preto.

O barramento I2C consiste nas linhas SDA (dados) e SCL (clock), e o endereço do DS3231 nesse barramento é **0x68**. GP4 e GP5 são os pinos que a biblioteca `Wire` usa por padrão no Pico. Usamos um DS3231 porque ele funciona com os 3,3 V do Pico; um DS1307 precisa de 5 V.

Para montar este circuito você mesmo, use o seletor de componentes da Velxio:

![Modal do seletor de componentes da Velxio navegando por peças por categoria](/blog/blog-shots/static/component-picker.webp)

Pesquise por "Raspberry Pi Pico" e "DS3231", e então conecte-os conforme descrito. A barra de ferramentas da tela ajuda a ampliar e organizar os componentes:

![Barra de ferramentas da tela da Velxio acima da viewport de simulação](/blog/blog-shots/static/canvas-toolbar.webp)

## Explicação do Código

Agora vamos mergulhar no código. O sketch utiliza a biblioteca **Wire** (embutida) para se comunicar com o DS3231 via I2C. Aqui está o código completo:

```cpp
// Raspberry Pi Pico - I2C RTC Read
// Reads time from the DS3231 at address 0x68 (SDA = GP4, SCL = GP5).
// A DS3231 runs from the Pico's 3.3 V and keeps the DS1307 time registers.

#include <Wire.h>

byte bcdToDec(byte val) {
  return ((val >> 4) * 10) + (val & 0x0F);
}

void setup() {
  Serial.begin(115200);
  delay(500);
  Wire.begin();
  Serial.println("=== Pico I2C RTC Read ===");
  Serial.println("Reading DS3231 at 0x68");
  Serial.println();
}

void loop() {
  // Set register pointer to 0
  Wire.beginTransmission(0x68);
  Wire.write(0x00);
  Wire.endTransmission();

  // Read 7 bytes: sec, min, hr, dow, date, month, year
  Wire.requestFrom(0x68, 7);
  if (Wire.available() >= 7) {
    byte sec = bcdToDec(Wire.read() & 0x7F);
    byte min = bcdToDec(Wire.read());
    byte hr = bcdToDec(Wire.read() & 0x3F);
    byte dow = bcdToDec(Wire.read());
    byte date = bcdToDec(Wire.read());
    byte month = bcdToDec(Wire.read());
    byte year = bcdToDec(Wire.read());

    // The chip counts the day of week 1 to 7 and leaves the meaning of the
    // numbers to whoever sets it. A clock nobody set counts Monday as 1.
    const char* days[] = { "", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun" };

    Serial.print("Time: ");
    if (hr < 10) Serial.print('0');
    Serial.print(hr);
    Serial.print(':');
    if (min < 10) Serial.print('0');
    Serial.print(min);
    Serial.print(':');
    if (sec < 10) Serial.print('0');
    Serial.print(sec);
    Serial.print("  Date: ");
    Serial.print(days[dow]);
    Serial.print(' ');
    if (date < 10) Serial.print('0');
    Serial.print(date);
    Serial.print('/');
    if (month < 10) Serial.print('0');
    Serial.print(month);
    Serial.print('/');
    Serial.print("20");
    if (year < 10) Serial.print('0');
    Serial.println(year);
  } else {
    Serial.println("RTC not responding!");
  }

  delay(1000);
}
```

### Como Funciona

1. **Configuração**: Iniciamos a comunicação serial a **115200** baud e inicializamos o barramento I2C com `Wire.begin()`. O DS3231 está no endereço **0x68**.

2. **Loop**: A cada segundo, nós:
   - Enviamos um `beginTransmission` para o endereço **0x68**, escrevemos **0x00** (o ponteiro de registrador para o registrador de segundos) e `endTransmission`.
   - Solicitamos **7 bytes** do RTC usando `Wire.requestFrom(0x68, 7)`.
   - Lemos cada byte e convertemos de BCD (Decimal Codificado em Binário) para decimal usando a função auxiliar `bcdToDec`.
   - Formatamos e imprimimos a hora e a data no Monitor Serial.

3. **Conversão BCD**: O DS3231 armazena valores de tempo no formato BCD. Por exemplo, o byte `0x45` representa 45 em BCD (4*10 + 5 = 45). A função `bcdToDec` extrai o dígito das dezenas (nibble alto) e o dígito das unidades (nibble baixo) e os combina.

4. **Mascaramento**: Aplicamos máscaras a certos registradores:
   - Segundos: `& 0x7F` limpa o bit 7. Em um DS3231 esse bit é sempre 0; em um DS1307 ele é o bit CH (parada do clock).
   - Horas: `& 0x3F` limpa o bit de modo 12/24 horas (assumindo modo 24 horas).

5. **Dia da Semana**: O chip só conta os dias de 1 a 7, e quem acerta o relógio decide qual dia é o 1. Na Velxio, um relógio que ninguém acertou conta a segunda-feira como 1, e o array `days` segue essa ordem. Sua primeira posição fica vazia porque a contagem começa em 1.

## Conceitos Principais

- **Protocolo I2C**: Um barramento serial de dois fios (SDA, SCL) para comunicação entre microcontroladores e periféricos. Cada dispositivo tem um endereço único.
- **Biblioteca Wire**: A biblioteca I2C embutida do Arduino. Use `Wire.begin()` para entrar no barramento, `Wire.beginTransmission(addr)` para começar a falar com um dispositivo, `Wire.write()` para enviar dados, `Wire.endTransmission()` para finalizar, e `Wire.requestFrom(addr, count)` para ler bytes.
- **Formato BCD**: Muitos RTCs usam BCD para simplificar a exibição. Você deve converter para decimal para uma saída legível por humanos.
- **Mapeamento de Registradores**: O DS3231 tem um mapa de registradores específico: segundos (0x00), minutos (0x01), horas (0x02), dia da semana (0x03), data (0x04), mês (0x05), ano (0x06).

## Problemas Comuns e Dicas de Depuração

- **Endereço I2C Errado**: Verifique novamente o endereço do dispositivo. O DS3231 responde sempre em **0x68** (7 bits). Se você receber "RTC not responding!", verifique o endereço no sketch e os fios de SDA e SCL.
- **Resistores de Pull-up Ausentes**: Em hardware real, as linhas I2C precisam de resistores de pull-up, e os módulos DS3231 já os trazem em SDA e SCL. Na Velxio, o barramento funciona sem desenhá-los.
- **Incompatibilidade de Baud Rate**: Certifique-se de que a taxa de baud do Monitor Serial corresponde a **115200**.
- **Ponteiro de Registrador Não Definido**: Sempre defina o ponteiro de registrador antes de ler. O código escreve **0x00** para apontar para o registrador de segundos.
- **Erros de Mascaramento**: Esquecer de mascarar o bit de modo 12/24 horas (horas) pode fornecer valores incorretos. Em um DS1307, isso vale também para o bit CH (segundos).

## Extensões Sugeridas

- **Ajustar a Hora**: Adicione código para escrever a hora atual no RTC. Use `Wire.write()` para definir cada registrador.
- **Função de Alarme**: Implemente um alarme que acione um LED quando uma determinada hora for atingida.
- **Exibir em LCD**: Use um LCD I2C para mostrar a hora em vez do Monitor Serial.
- **Dois Dispositivos, um Barramento**: Adicione um segundo componente I2C, como uma EEPROM 24C01 no endereço **0x50**, às mesmas linhas SDA e SCL. Um segundo DS3231 entraria em conflito com o primeiro: o endereço dele é sempre **0x68**.

## Experimente Você Mesmo!

Pronto para experimentar? Abra o exemplo ao vivo na Velxio e execute a simulação. Você verá a hora impressa no Monitor Serial a cada segundo. O DS3231 virtual começa com a data e a hora do seu computador, então a saída fica assim:

```text
=== Pico I2C RTC Read ===
Reading DS3231 at 0x68

Time: 09:38:49  Date: Wed 23/12/2026
Time: 09:38:50  Date: Wed 23/12/2026
Time: 09:38:51  Date: Wed 23/12/2026
```

Em um módulo real, é preciso acertar a hora uma vez. Depois disso, a bateria tipo moeda mantém o relógio funcionando mesmo sem energia.

Modifique o código para alterar o intervalo de atualização ou adicionar novos recursos.

[**Inicie o Exemplo de Leitura do RTC I2C Pico**](https://velxio.dev/examples/pico-i2c-rtc-read)

Feliz simulação!
