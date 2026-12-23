---
author: Velxio
pubDatetime: 2026-06-14T05:02:33Z
title: "Leia Sensores Analógicos no Raspberry Pi Pico com Velxio"
translationKey: example-pico-adc-read
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - adc
  - leitura-analógica
  - sensor-de-temperatura
  - potenciômetro
  - arduino
  - iniciante
description: "Um tutorial para iniciantes sobre como usar o ADC do Raspberry Pi Pico para ler entradas analógicas e o sensor de temperatura interno, com explicações do circuito e do código."
ogImage: "/blog/blog-shots/examples/pico-adc-read/circuit-2026-12.webp"
---
## Introdução

Bem-vindo a mais um tutorial prático no blog da Velxio! Hoje, vamos mergulhar no **ADC (Conversor Analógico-Digital) do Raspberry Pi Pico**. O Pico é uma placa pequena e poderosa, e um de seus recursos mais interessantes é a capacidade de ler tensões analógicas, perfeita para sensores, potenciômetros e muito mais. Neste exemplo, vamos ler dois potenciômetros, ver o que uma entrada analógica mostra quando não há nada conectado a ela e aprender a ler o sensor de temperatura interno. Tudo isso roda diretamente no seu navegador com a simulação precisa com SPICE da Velxio.

![Diagrama do circuito de leitura ADC do Pico no canvas do simulador Velxio](/blog/blog-shots/examples/pico-adc-read/circuit-2026-12.webp)

## Explicação do Circuito

Vamos analisar o circuito. Temos um Raspberry Pi Pico conectado a dois potenciômetros.

### Componentes

- **Raspberry Pi Pico**: O cérebro da operação.
- **Potenciômetro A0** (pot-a0): Conectado ao GPIO26 (A0). Seu terminal central (SIG) vai para A0, VCC para 3.3V e GND para o terra.
- **Potenciômetro A1** (pot-a1): Conectado ao GPIO27 (A1). Mesma ligação: SIG para A1, VCC para 3.3V, GND para o terra.

### Detalhes da Ligação

- **A0 (GP26)** está conectado ao pino SIG do pot-a0 através de um fio azul (`#4488ff`).
- **A1 (GP27)** está conectado ao pino SIG do pot-a1 através de um fio verde (`#44cc44`).
- **A2 (GP28)** não está conectado a nada, embora o sketch também leia esse pino.
- Ambos os potenciômetros compartilham o barramento de 3.3V (fios vermelhos) e o terra (fios pretos) do Pico.

Observação: Os pinos ADC do Pico suportam até 3.3V, então usamos a fonte de 3.3V. Os potenciômetros atuam como divisores de tensão, fornecendo uma tensão variável de 0 a 3.3V em seu terminal central.

## Explicação do Código

Agora vamos examinar o código. Ele está escrito em C++ no estilo Arduino para o Raspberry Pi Pico.

```cpp
// Raspberry Pi Pico — ADC Read Test
// Reads analog values from A0-A2 (GPIO26-28) and the internal temp sensor

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("=== Pico ADC Read ===");
  Serial.println("A0=GP26  A1=GP27  A2=GP28  Temp=internal");
  Serial.println("12-bit resolution (0-4095), 3.3V ref");
  Serial.println();

  analogReadResolution(12);
}

void loop() {
  int a0 = analogRead(A0);
  int a1 = analogRead(A1);
  int a2 = analogRead(A2);

  // Internal temperature sensor on channel 4
  // T = 27 - (V - 0.706) / 0.001721
  int tempRaw = analogRead(A3);  // Channel 4 mapped to A3 by Pico core
  float voltage = tempRaw * 3.3f / 4095.0f;
  float tempC = 27.0f - (voltage - 0.706f) / 0.001721f;

  Serial.print("A0: ");
  Serial.print(a0);
  Serial.print("  A1: ");
  Serial.print(a1);
  Serial.print("  A2: ");
  Serial.print(a2);
  Serial.print("  Temp: ");
  Serial.print(tempC, 1);
  Serial.println(" C");

  delay(1000);
}
```

### Pontos Principais

- **`analogReadResolution(12)`**: Faz com que `analogRead()` retorne todos os 12 bits do ADC do Pico (0-4095). Sem esta linha, o núcleo Arduino do Pico retorna apenas 10 bits (0-1023).
- **`analogRead(A0)`**: Lê a tensão no GPIO26 (A0). O núcleo do Pico mapeia A0 para GPIO26, A1 para GPIO27, A2 para GPIO28 e A3 para GPIO29. Segundo o comentário do sketch, A3 é o sensor de temperatura, mas não é: na placa Pico, o GPIO29 mede a tensão de alimentação (VSYS dividida por três).
- **Cálculo da Temperatura**: O sensor interno gera uma tensão que diminui conforme o chip esquenta. A fórmula `T = 27 - (V - 0.706) / 0.001721` converte a tensão para graus Celsius. A constante 0.706V é a tensão a 27°C, e 0.001721 V/°C é a inclinação. Neste sketch, a fórmula recebe a tensão de A3, e não a do sensor, então a temperatura impressa não faz sentido. Para ler o sensor de verdade, que fica no canal 4 do ADC, troque as três linhas que calculam `tempRaw`, `voltage` e `tempC` por esta: `float tempC = analogReadTemp();`.
- **Saída Serial**: Os resultados são impressos a cada segundo.

Ao executar o sketch, o Monitor Serial mostra isto:

```text
=== Pico ADC Read ===
A0=GP26  A1=GP27  A2=GP28  Temp=internal
12-bit resolution (0-4095), 3.3V ref

A0: 0  A1: 0  A2: 2048  Temp: -521.8 C
A0: 0  A1: 0  A2: 2048  Temp: -521.8 C
```

Os dois potenciômetros começam em zero. Gire um deles com o mouse enquanto a simulação roda, e o número dele sobe até 4095. A2 fica em 2048, porque não há nada conectado a ele. Os -521.8 C são a temperatura errada explicada acima: com `analogReadTemp()`, passam a ser cerca de 27 C.

## Conceitos Principais

- **Resolução do ADC**: O ADC do Pico é de 12 bits, o que significa que pode representar 4096 níveis discretos de tensão (0 a 4095). A tensão de referência é 3.3V, então cada passo equivale a cerca de 0,8 mV.
- **Analógico vs Digital**: Potenciômetros fornecem uma tensão que varia de forma contínua; o ADC a converte em um número digital.
- **Sensor de Temperatura Interno**: Um recurso útil para monitorar a temperatura do chip sem componentes externos.
- **Divisor de Tensão**: O potenciômetro atua como um divisor de tensão, fornecendo uma fração da tensão de alimentação.

## Armadilhas Comuns e Dicas de Depuração

- **Mapeamento de Pinos Errado**: Lembre-se de que A0 é GPIO26, A1 é GPIO27 e A2 é GPIO28. O sensor de temperatura interno não está em nenhum pino: leia-o com `analogReadTemp()`, não com `analogRead(A3)`.
- **Pinos Flutuantes**: Se o terminal central de um potenciômetro estiver desconectado, a leitura do ADC pode ser aleatória. Sempre garanta uma conexão firme. Neste circuito, A2 é um pino flutuante: a Velxio mostra sempre 2048, mas em uma placa real o número fica variando.
- **Monitor Serial**: Ele abre sozinho quando você executa o sketch, e o ícone de tela acima do canvas (**Alternar Monitor Serial**) mostra ou esconde o monitor. O sketch imprime a 115200 baud: deixe a taxa do monitor em **Auto** ou escolha 115200.
- **Leituras Paradas em 0**: A0 e A1 imprimem 0 até você girar os potenciômetros, então um zero logo depois de executar o sketch não é um erro de ligação.

## Extensões Sugeridas

- **Adicione um Terceiro Potenciômetro**: Conecte um terceiro potenciômetro ao GPIO28 (A2), com VCC em 3.3V e GND no terra. O sketch já lê e imprime A2, então o código não muda.
- **Acenda o LED da Placa**: Adicione `pinMode(LED_BUILTIN, OUTPUT);` em `setup()` e `digitalWrite(LED_BUILTIN, a0 > 2048);` em `loop()`, depois das leituras. O LED do próprio Pico (GP25) acende quando o primeiro potenciômetro passa da metade.
- **Imprima os Volts**: Imprima `a0 * 3.3f / 4095.0f` ao lado da primeira leitura para ver a tensão no terminal central, de 0 a 3.3V.
- **Use Sensores Externos**: Substitua os potenciômetros por um sensor de luz e um de temperatura. O seletor de componentes tem os dois com saída analógica: ligue AO do **Photoresistor Sensor** e OUT do **NTC Temperature Sensor** onde estavam os pinos SIG, e o mesmo sketch lê os dois.

## Experimente Você Mesmo!

Pronto para experimentar? Abra o exemplo ao vivo na Velxio e comece a ajustar o circuito ou o código. Clique no link abaixo para iniciar a simulação diretamente no seu navegador.

[**Inicie o Exemplo de Leitura ADC do Pico na Velxio**](https://velxio.dev/examples/pico-adc-read)

Feliz experimentação!
