---
author: Velxio
pubDatetime: 2026-06-16T03:00:00Z
modDatetime: 2026-12-18T06:00:00Z
title: "Wokwi vs Tinkercad vs Proteus vs Fritzing vs Velxio: qual usar"
translationKey: velxio-vs-wokwi
featured: true
draft: false
tags:
  - comparação
  - wokwi
  - tinkercad
  - proteus
  - fritzing
  - simulador
  - código-aberto
description: "O que cada simulador faz bem, quanto custa e o que falta, conferido nos sites deles em dezembro de 2026. Escrito por quem faz o Velxio."
---

- **Seu primeiro circuito, ou uma turma de iniciantes:** Tinkercad.
- **Código embarcado em Rust ou Zephyr, ou um simulador dentro do VS Code:** Wokwi.
- **Uma PCB com simulação, ou chips PIC e 8051:** Proteus.
- **Um desenho de protoboard, ou um programa de PCB de código aberto:** Fritzing.
- **Código junto com um circuito analógico, um micro:bit, um Raspberry Pi ou um
  robô, ou um simulador no seu próprio servidor:** Velxio.

Nós fazemos o Velxio, então leia isso sabendo disso. O que dizemos sobre as
outras ferramentas vem dos sites delas, lidos em dezembro de 2026 e linkados no
final, e cada seção diz quando a outra é a melhor escolha.

## Visão geral

| | Wokwi | Tinkercad Circuits | Proteus | Fritzing | Velxio |
|---|---|---|---|---|---|
| **Feito para** | Código embarcado | Primeiros circuitos | Projeto e simulação de PCB | Desenhos e PCBs | Código, circuitos e robôs juntos |
| **Roda em** | Navegador, VS Code | Navegador | Windows | Windows, macOS, Linux | Navegador, ou no seu servidor com Docker |
| **Placas** | Arduino, ESP32, STM32, Pico | Arduino, micro:bit | PIC, 8051, AVR, ARM, Arduino | Nenhuma no simulador | Arduino, ESP32, Pico, micro:bit, STM32, Raspberry Pi |
| **Linguagens** | Arduino, ESP-IDF, MicroPython, CircuitPython, Rust, Zephyr | Blocos, Arduino | C, assembly, Arduino, MicroPython | Não roda código | Arduino, ESP-IDF, MicroPython, Python |
| **Circuitos analógicos** | Básico | Sim, como aproximação | SPICE | Só circuitos, sem código | SPICE, com o código rodando |
| **PCB** | Não na documentação | Exporta um arquivo .BRD | Sim | Sim, com arquivos Gerber | Não |
| **Código aberto** | Os motores e as peças | Não | Não | Sim (GPLv3) | Editor e principais simuladores (AGPLv3) |

## Wokwi vs Tinkercad

Os dois rodam no navegador e os dois são grátis para começar. A diferença é para
quem eles são.

**Tinkercad Circuits** é para um primeiro circuito. Ele simula duas placas, o
Arduino e o micro:bit, você pode programá-las com blocos ou com texto, e um
professor pode dar aula para alunos que não têm e-mail.

**Wokwi** é para quem escreve firmware. Tem a família ESP32 com WiFi, vários
chips STM32 e o Raspberry Pi Pico, e roda projetos em Arduino, ESP-IDF,
MicroPython, CircuitPython, Rust e Zephyr. Também funciona dentro do VS Code.

**O Tinkercad tem ESP32?** Não. A central de ajuda dele cita o micro:bit e o
Arduino. Para um ESP32 você precisa do Wokwi ou do Velxio, e é grátis nos dois.

**Escolha o Tinkercad** para aprender ou para ensinar iniciantes. **Escolha o
Wokwi** quando você quer um ESP32 ou um Pico, ou uma linguagem que não seja
Arduino C++.

## Fritzing vs Tinkercad

Eles se parecem porque os dois desenham uma protoboard. O que eles fazem com ela
é diferente.

**O Tinkercad roda o projeto:** ele simula as peças e o seu sketch, então você
vê o LED piscar.

**O Fritzing documenta o projeto:** o mesmo projeto tem uma visão de protoboard,
um esquemático e uma PCB, e ele exporta os arquivos Gerber de que uma fábrica
precisa. Também tem um simulador, apresentado em 2022 para circuitos de corrente
contínua, sem microcontrolador na lista de peças. As versões recentes adicionam
simulação ao longo do tempo.

**Escolha o Tinkercad** para ver um sketch rodar. **Escolha o Fritzing** para o
desenho em um tutorial, ou para mandar fabricar a placa.

## Velxio vs Wokwi

O Velxio deve muito ao Wokwi. A equipe deles escreveu motores e desenhos de componentes e publicou tudo como código aberto, e muitos projetos usam esses materiais, o Velxio entre eles:
[avr8js](https://github.com/wokwi/avr8js),
[rp2040js](https://github.com/wokwi/rp2040js) e
[wokwi-elements](https://github.com/wokwi/wokwi-elements). Somos gratos por isso.

**O que você tem com o Velxio:**

- **Circuitos analógicos que se comportam.** O circuito é resolvido com SPICE enquanto o seu programa roda, então um transistor, um amp op ou um filtro dá a tensão que deveria. O Wokwi se descreve como "um simulador digital com suporte analógico básico".
- **O micro:bit e o Raspberry Pi.** O micro:bit V2, e o Raspberry Pi Zero ao 5 com Python ou um terminal Linux. Nenhum dos dois está na lista de hardware do Wokwi.
- **Robôs em 3D.** Os motores do seu circuito movem um robô em um mundo 3D, e os sensores dele leem esse mundo.
- **O seu próprio servidor.** O editor e as placas Arduino, Pico, ESP32, ESP32-S3 e ESP32-C3 rodam com Docker na sua rede.
- **Um agente de IA** que monta, faz a fiação e testa o projeto, a partir do plano Maker (US$ 7 por mês).

**O que você tem com o Wokwi e não com o Velxio:**

- Rust, Zephyr, NuttX e CircuitPython.
- Uma extensão para VS Code, com modo offline no plano Pro.
- O ESP32-S2, H2 e C61.
- STM32 sem pagar. No Velxio as placas STM32, Raspberry Pi e UNIHIKER M10 vêm nos planos pagos, e uma conta gratuita ganha três sessões de 15 minutos com cada família.
- Minutos gratuitos de integração contínua, 50 a cada 30 dias. O Velxio também tem uma ferramenta de linha de comando e uma GitHub Action, nos planos pagos.

A tabela completa, com a fonte de cada linha, está em
[Velxio e Wokwi, ponto por ponto](https://velxio.dev/pt-br/wokwi-alternative/).

### Existe uma alternativa offline ao Wokwi?

O próprio Wokwi funciona offline na extensão para VS Code, com o plano Pro. Com o Velxio você roda a edição de código aberto no seu computador ou servidor com
[Docker](https://github.com/davidmonterocrespo24/velxio), e o editor, o compilador e o simulador ficam na sua rede. O site, velxio.dev, precisa de conexão.

## Velxio vs Tinkercad

O Velxio é o passo seguinte ao Tinkercad. Tem mais de 80 placas, com o ESP32, o Raspberry Pi Pico e o STM32 entre elas, instala qualquer biblioteca do índice do Arduino, e roda MicroPython e ESP-IDF além de Arduino C++.

Não tem blocos nem turmas sem e-mail, e não é gratuito por completo.

**Escolha o Tinkercad** para o primeiro circuito. **Escolha o Velxio** no dia em que o seu projeto precisar de mais que um Arduino Uno. Detalhes em
[Velxio e Tinkercad, ponto por ponto](https://velxio.dev/pt-br/tinkercad-alternative/).

## Velxio vs Proteus

O Proteus é um programa profissional que leva um produto do esquemático aos arquivos de fabricação: layout de PCB, autorouter e um simulador SPICE que roda o microcontrolador junto com o circuito. Ele simula chips PIC, dsPIC, 8051, AVR e ARM, e tem analisadores de protocolo e breakpoints. O Velxio não tem PCB, nem PIC, nem 8051, nem decodificação de protocolos, nem breakpoints.

Do outro lado, o Proteus roda no Windows 10 ou mais recente com processador Intel ou AMD, e você compra uma licença. O Velxio abre no navegador de qualquer computador, simula o ESP32 com WiFi e o Raspberry Pi com Linux, e um projeto público tem um link que abre em qualquer navegador.

**Escolha o Proteus** para uma PCB ou para PIC e 8051. **Escolha o Velxio** para simular hoje, em um Mac, Linux ou Chromebook, sem licença. Detalhes em
[Velxio e Proteus, ponto por ponto](https://velxio.dev/pt-br/proteus-alternative/).

## Velxio vs Fritzing

O Fritzing desenha um projeto e o Velxio o executa. Muitos projetos precisam dos dois: primeiro faça funcionar no simulador, depois desenhe no Fritzing para o seu tutorial ou a sua placa. Detalhes em
[Velxio e Fritzing, ponto por ponto](https://velxio.dev/pt-br/fritzing-alternative/).

## Eles são gratuitos?

- O **Tinkercad** é gratuito.
- O **Wokwi** tem um plano gratuito com projetos públicos e simulações ilimitadas. Os planos pagos começam em 5,60 EUR por mês, no pagamento anual.
- O **Velxio** tem um plano gratuito com projetos públicos e 150 compilações por dia. Os planos pagos começam em US$ 4 por mês, ou US$ 36 por ano.
- O **Proteus** é vendido como licença perpétua, "a partir de £150" por um pacote sob medida. Os pacotes completos custam milhares de libras. O teste gratuito dura 14 dias para a simulação de microcontroladores, sem salvar o seu trabalho.
- O **Fritzing** é de código aberto, sob a GPLv3.

## Quão precisos eles são?

- O **Wokwi** emula o chip e executa o seu firmware compilado. Para o circuito ao redor dele, a documentação diz que tem "suporte analógico básico".
- O **Tinkercad** descreve a simulação como "uma aproximação útil da eletrônica do mundo real, não uma perfeita".
- O **Proteus** combina uma simulação SPICE com o modelo do microcontrolador.
- O **Fritzing** simula o circuito, não o seu código.
- O **Velxio** executa o seu programa compilado em um chip emulado e resolve o circuito com SPICE ao mesmo tempo. Os componentes têm seus valores nominais, sem tolerâncias e sem aquecimento, não há Bluetooth, e um programa que nunca para pode rodar mais devagar do que no chip real.

Nenhum deles substitui o último teste na placa real.

## O que é código aberto no Velxio

O editor e a simulação das placas Arduino, Raspberry Pi Pico, ESP32, ESP32-S3 e ESP32-C3 são de código aberto sob a AGPLv3: você pode ler o código, alterá-lo e hospedá-lo. Há uma licença comercial para empresas que não podem usar a AGPL. Os outros chips ESP32, as placas parceiras, o mundo 3D, o agente de IA e a emulação de STM32 e Raspberry Pi só existem no velxio.dev.

## Experimente

[Abra um exemplo](https://velxio.dev/pt-br/examples/) e clique em Executar. Você não precisa de conta.

---

*Publicado pela primeira vez em junho de 2026 e reescrito em 17 de dezembro de 2026 com os fatos verificados de novo. Fontes:
[hardware do Wokwi](https://docs.wokwi.com/getting-started/supported-hardware),
[linguagens](https://docs.wokwi.com/guides/esp32),
[suporte analógico](https://docs.wokwi.com/chips-api/analog),
[modo offline](https://docs.wokwi.com/vscode/offline-mode),
[CI](https://docs.wokwi.com/wokwi-ci/getting-started) e
[preços](https://wokwi.com/pricing);
[placas do Tinkercad](https://www.tinkercad.com/help-center/circuits-microcontrollers),
[precisão](https://www.tinkercad.com/help-center/circuits-debugging-and-testing),
[exportação](https://www.tinkercad.com/help-center/exporting-circuits) e
[turmas](https://www.tinkercad.com/teachers);
[sistema do Proteus](https://www.labcenter.com/pcb/),
[simulação](https://www.labcenter.com/simulation/),
[microcontroladores](https://www.labcenter.com/microcontrollers/),
[compiladores](https://www.labcenter.com/compilers/),
[teste](https://www.labcenter.com/free-trial/) e
[preços](https://www.labcenter.com/pricing/);
[código do Fritzing](https://github.com/fritzing/fritzing-app) e
[simulador](https://blog.fritzing.org/2022/06/27/Simulating-Circuits-with-Fritzing.html).
Wokwi, Tinkercad, Proteus e Fritzing são marcas registradas de seus donos, e o Velxio não tem afiliação com nenhum deles. Se algo aqui estiver errado ou tiver mudado, nos avise no [Discord](https://discord.gg/3mARjJrh4E) e vamos corrigir.*
