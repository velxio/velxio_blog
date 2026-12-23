---
author: Velxio
pubDatetime: 2026-06-10T05:02:37Z
title: "Scanner I2C Pico: Encontre Dispositivos no Barramento"
translationKey: example-pico-i2c-scanner
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - i2c
  - scanner
  - arduino
  - comunicacao
  - simulacao
description: "Um guia passo a passo para criar um scanner I2C no Raspberry Pi Pico usando Velxio. Inclui montagem do circuito, explicação do código e dicas de depuração."
ogImage: "/blog/blog-shots/examples/pico-i2c-scanner/circuit-2026-12.webp"
---
## Introdução

I2C (Inter-Integrated Circuit) é um protocolo de comunicação popular que permite que microcontroladores conversem com sensores, displays e outros periféricos usando apenas dois fios: SDA (dados) e SCL (clock). Mas, durante a prototipagem, muitas vezes você não sabe o endereço exato de um novo dispositivo I2C. É aí que um scanner I2C se torna útil. Ele testa todos os endereços possíveis no barramento e informa quais respondem.

Neste tutorial, vamos construir um scanner I2C para o **Raspberry Pi Pico** usando o simulador online **Velxio**. Você aprenderá a conectar dois dispositivos I2C ao mesmo barramento, escrever o código de varredura em Arduino C++ e interpretar os resultados. Nenhum hardware necessário, apenas seu navegador!

![Diagrama do circuito do scanner I2C Pico no canvas do simulador Velxio](/blog/blog-shots/examples/pico-i2c-scanner/circuit-2026-12.webp)

## Montagem do Circuito

Nosso circuito é mínimo, mas instrutivo. Um scanner precisa de algo para encontrar, então dois dispositivos compartilham o barramento I2C:

- **Relógio DS3231 (rtc1)**: Um módulo de relógio de tempo real que mantém a data e a hora. Seu endereço I2C é sempre **0x68**.
- **EEPROM 24C01 (eeprom1)**: Uma memória de 128 bytes que mantém os dados sem alimentação. Seus pinos de endereço A0, A1 e A2 estão ligados ao GND, o que define seu endereço como **0x50**. O WP (proteção contra escrita) também está ligado ao GND, então a escrita é permitida.

Os dois dispositivos se conectam aos mesmos quatro pinos do Pico:

- **Fios azuis (SDA)**: do **GP4** ao pino SDA de cada dispositivo. Levam os dados.
- **Fios laranja (SCL)**: do **GP5** ao pino SCL de cada dispositivo. Levam o sinal de clock.
- **Fios vermelhos (alimentação)**: do **3V3** ao pino VCC de cada dispositivo.
- **Fios pretos (terra)**: do **GND.1** ao pino GND de cada dispositivo. Outros quatro ligam A0, A1, A2 e WP ao pino GND da EEPROM.

GP4 e GP5 são os pinos I2C padrão do Pico, então o código não precisa indicá-los. As linhas I2C também precisam de resistores de pull-up, mas no Velxio o barramento funciona sem que você os desenhe. Em hardware real, os módulos DS3231 já trazem os seus em SDA e SCL, e a EEPROM os compartilha porque está nos mesmos fios. Um 24C01 avulso, sem o módulo, precisa de resistores externos de cerca de 4,7kΩ.

Para montar este circuito no Velxio:
1. Abra o **seletor de componentes** na barra de ferramentas do canvas.
   ![Modal do seletor de componentes do Velxio navegando por peças por categoria](/blog/blog-shots/static/component-picker.webp)
2. Adicione uma placa Raspberry Pi Pico.
3. Pesquise `DS3231` e adicione o **DS3231 RTC**.
4. Adicione um **Custom Chip** e escolha **24C01 EEPROM (128 B)** na galeria que se abre.
5. Conecte-os conforme descrito: GP4 → os dois pinos SDA, GP5 → os dois pinos SCL, 3V3 → os dois pinos VCC, GND → os dois pinos GND. Depois ligue A0, A1, A2 e WP da EEPROM ao GND dela.
6. Use a **barra de ferramentas do canvas** para ampliar e organizar os componentes de forma organizada.
   ![Barra de ferramentas do canvas do Velxio acima da viewport de simulação](/blog/blog-shots/static/canvas-toolbar.webp)

## Explicação do Código

Agora vamos mergulhar no código. Abra o editor de código no Velxio e cole o sketch a seguir:

```cpp
// Raspberry Pi Pico — I2C Scanner
// Scans I2C bus (Wire / I2C0: SDA=GP4, SCL=GP5) for devices

#include <Wire.h>

void setup() {
  Serial.begin(115200);
  delay(500);
  Wire.begin(); // SDA=GP4, SCL=GP5 by default on Pico
  Serial.println("=== Pico I2C Scanner ===");
  Serial.println("Default I2C0: SDA=GP4, SCL=GP5");
  Serial.println();
}

void loop() {
  Serial.println("Scanning I2C bus...");
  int found = 0;

  for (byte addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    byte error = Wire.endTransmission();

    if (error == 0) {
      found++;
      Serial.print("  Device found at 0x");
      if (addr < 16) Serial.print("0");
      Serial.print(addr, HEX);

      // Identify known addresses
      switch (addr) {
        case 0x48: Serial.print(" (Temperature sensor)"); break;
        case 0x50: Serial.print(" (EEPROM)"); break;
        case 0x68: Serial.print(" (DS1307/DS3231 RTC)"); break;
        case 0x27: Serial.print(" (LCD backpack)"); break;
        case 0x3C: Serial.print(" (SSD1306 OLED)"); break;
        default: break;
      }
      Serial.println();
    }
  }

  Serial.print("Scan complete. Found ");
  Serial.print(found);
  Serial.println(" device(s).");
  Serial.println();
  delay(5000);
}
```

### Como Funciona

- **`Wire.begin()`** inicializa o periférico I2C nos pinos padrão (GP4/GP5). No Pico, isso configura o I2C0.
- O **loop `for`** percorre os endereços de 7 bits de 1 a 126 (0x01 a 0x7E). O endereço 0 é reservado para chamada geral, então o pulamos.
- Para cada endereço, chamamos **`Wire.beginTransmission(addr)`** e depois **`Wire.endTransmission()`**. O valor de retorno de `endTransmission()` é 0 se o dispositivo confirmou, ou um código de erro diferente de zero caso contrário.
- Se um dispositivo responder, imprimimos seu endereço em formato hexadecimal. O código também inclui uma **instrução switch** que rotula alguns endereços comuns (por exemplo, 0x50 para uma EEPROM). O rótulo é só um palpite a partir do endereço: o DS1307 e o DS3231 usam o mesmo, 0x68, então o código imprime os dois nomes.
- No fim de cada varredura, o código imprime quantos dispositivos encontrou, espera 5 segundos (**`delay(5000)`**) e recomeça.

Para compilar e executar, clique no botão **Executar** na barra de ferramentas do editor.
![Barra de ferramentas do editor Velxio com controles de compilar e executar](/blog/blog-shots/static/editor-toolbar.webp)

Você verá isto no Monitor Serial, com uma nova varredura a cada 5 segundos:

```text
=== Pico I2C Scanner ===
Default I2C0: SDA=GP4, SCL=GP5

Scanning I2C bus...
  Device found at 0x50 (EEPROM)
  Device found at 0x68 (DS1307/DS3231 RTC)
Scan complete. Found 2 device(s).
```

A EEPROM é um chip personalizado, e o Velxio só compila esses chips para quem fez login: sem uma conta, o scanner lista apenas o relógio em 0x68.

## Conceitos Principais

- **Protocolo I2C**: Um barramento de comunicação serial multi-mestre, multi-escravo, com comutação de pacotes e terminação única. Cada dispositivo possui um endereço único.
- **Biblioteca Wire**: Biblioteca integrada do Arduino para comunicação I2C. No Pico, ela usa I2C0 por padrão.
- **Resistores de Pull-up**: As linhas I2C precisam de resistores de pull-up para VCC. O Pico possui pull-ups internos que podem ser habilitados, mas para operação confiável com muitos dispositivos, resistores externos de 4,7kΩ são recomendados.
- **Endereçamento**: Endereços de 7 bits variam de 0x00 a 0x7F (127). Alguns endereços são reservados (por exemplo, 0x00 para chamada geral).

## Armadilhas Comuns e Dicas de Depuração

- **Nenhum dispositivo encontrado?** Verifique os fios dos dois dispositivos: VCC no 3V3, GND no GND, SDA no GP4 e SCL no GP5. É fácil trocar SDA e SCL.
- **Só um dispositivo encontrado?** No Velxio, faça login para que a EEPROM possa ser compilada e execute de novo. Em hardware real, verifique os fios do dispositivo que falta e sempre ligue A0, A1 e A2 ao GND ou ao 3V3 em vez de deixá-los soltos.
- **Pinos errados?** Os pinos padrão I2C0 do Pico são GP4 (SDA) e GP5 (SCL). Se você estiver usando pinos diferentes, chame `Wire.setSDA(pin)` e `Wire.setSCL(pin)` antes de `Wire.begin()`.
- **Monitor Serial não está mostrando saída?** Certifique-se de que a taxa de transmissão corresponde (115200 em nosso código). No Velxio, abra o Monitor Serial na barra de ferramentas.

## Extensões Sugeridas

- **Adicione um terceiro dispositivo**: Coloque um OLED SSD1306 (o de 4 pinos) ou um sensor BMP280 no canvas, ligue os pinos SDA, SCL, VCC e GND como nos outros dois e veja o scanner detectá-lo.
- **Mude o endereço da EEPROM**: Passe o fio do A0 do GND para o 3V3 e execute de novo. Agora a EEPROM responde em 0x51, e sem rótulo, porque o `switch` só conhece 0x50.
- **Varra múltiplos barramentos**: O Pico possui dois periféricos I2C (I2C0 e I2C1). Modifique o código para varrer ambos.
- **Exiba resultados em um LCD**: Em vez do Serial, mostre os endereços encontrados em um LCD 16x2.
- **Detecção e configuração automáticas**: Depois de saber o endereço de um dispositivo, inicialize automaticamente sua biblioteca.

## Experimente Você Mesmo!

Pronto para varrer o barramento I2C? Abra o exemplo ao vivo no Velxio e comece a experimentar:

[**Inicie o Scanner I2C Pico no Velxio**](https://velxio.dev/examples/pico-i2c-scanner)

Sem downloads, sem solda — apenas simulação pura. Modifique o código, adicione novos componentes e veja os resultados instantaneamente. Boa varredura!
