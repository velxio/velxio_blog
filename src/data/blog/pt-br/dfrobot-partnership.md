---
author: Velxio
pubDatetime: 2026-08-19T01:10:00Z
title: "DFRobot e Velxio: o UNIHIKER, a HuskyLens e seis sensores Gravity que você pode testar antes de conectar qualquer fio"
translationKey: dfrobot-partnership
featured: true
draft: false
tags:
  - parceiros
  - dfrobot
  - unihiker
  - huskylens
  - sensores
  - anúncio
description: "A DFRobot apoia a Velxio. O UNIHIKER M10, a câmera de IA HuskyLens e a linha Gravity (ECG, presença mmWave, gás CO, pH, umidade do solo, reconhecimento de voz offline) estão no catálogo com 42 exemplos. Este post é sobre para que serve um sensor simulado, e começa com um relógio."
ogImage: "/blog/blog-shots/partners/dfrobot/feature-card.webp"
---

A maioria das placas em um simulador lida com sinais limpos: um pino vai para o alto, um LED
acende. O catálogo da DFRobot é o outro tipo de eletrônica. Um batimento cardíaco
não é limpo. Tampouco o nível de CO em uma garagem, o pH de um aquário,
ou a pergunta "tem alguém nesta sala agora?". Esses são exatamente
os sensores pelos quais a DFRobot é conhecida, e é isso que esta parceria
traz para a Velxio: hardware que mede o mundo físico bagunçado, com
o mundo físico bagunçado também simulado, como controles deslizantes que você pode
arrastar enquanto seu código é executado.

Este é o quarto post da nossa série sobre as empresas que apoiam a Velxio,
depois de [Seeed Studio](/blog/posts/seeed-studio-partnership/),
[M5Stack](/blog/posts/m5stack-partnership/) e
[Pimoroni](/blog/posts/pimoroni-partnership/).

## Comece com o UNIHIKER

O UNIHIKER M10 é o computador de placa única da DFRobot para educação: uma
tela de toque de 2,8 polegadas na frente, um sistema Linux completo por dentro, Python como
a primeira linguagem, e conectores de borda nos quais uma sala de aula pode encaixar coisas
sem uma matriz de contatos. Na Velxio, ele inicializa como o que é, uma pequena máquina
Linux com uma tela.

![The DFRobot UNIHIKER M10 and the HuskyLens AI camera as they appear on the Velxio canvas](/blog/blog-shots/partners/dfrobot/feature-card.webp)

Abra
[velxio.dev/example/unihiker-system-time](https://velxio.dev/example/unihiker-system-time)
e pressione Executar. Este é o exercício de "hora do sistema" da própria DFRobot, do
wiki deles: um script em Python desenha a data e um relógio na tela integrada
e o atualiza uma vez por segundo. Nada foi adaptado para o
simulador; o ponto é que a lição que um professor já usa funciona como
publicada. A partir daí, os outros exemplos do UNIHIKER seguem para onde uma sala de aula
vai: um [semáforo](https://velxio.dev/example/unihiker-traffic-light)
nos pads de borda, um
[piano digital](https://velxio.dev/example/unihiker-digital-piano),
um [céu estrelado que você pode tocar](https://velxio.dev/example/unihiker-starry-sky),
e uma
[casa inteligente IoT](https://velxio.dev/example/unihiker-iot-smart-home)
que reporta para o painel SIoT, da forma como o wiki ensina.

Uma nota sobre os planos: o UNIHIKER executa um convidado Linux completo, que é mais pesado
do que as placas de navegador, então ele precisa de um plano Velxio pago. Todo o resto
neste post, os sensores e a HuskyLens em um Arduino Uno ou ESP32,
funciona no plano gratuito.

## Um batimento cardíaco com o qual você pode discutir

O exemplo do ECG Gravity é o melhor para mostrar a alguém primeiro. Sem fios, ele
abre com um front-end de frequência cardíaca AD8232 conectado a um Uno, e um LED
vermelho que pisca a cada pico R, um pulso que você pode ver na placa.
Então arraste o controle deslizante de BPM de 40 para 180 e observe o LED acompanhar enquanto
o monitor serial imprime a frequência cardíaca calculada.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/dfr-ecg-beat-led"
          title="Simulação ao vivo: ECG DFRobot, um LED que bate com o coração" loading="lazy" allowfullscreen></iframe>
</div>

Esse controle deslizante é toda a ideia dos sensores simulados. Em uma mesa, testar
seu alarme de taquicardia significa encontrar uma pessoa cujo coração faz 180 batimentos
por minuto. Na Velxio, significa arrastar um controle, e o
[exemplo de alarme](https://velxio.dev/example/dfr-ecg-alarm) faz exatamente
isso: limites, histerese, a lógica que você realmente precisaria acertar
antes que este tipo de circuito seja útil.

## A linha Gravity, seis sensores incluídos

![Seis módulos Gravity da DFRobot no canvas da Velxio: C4001 mmWave, reconhecimento de voz DF2301Q, ECG AD8232, CO MQ7, o kit de pH e a sonda de umidade do solo](/blog/blog-shots/partners/dfrobot/gravity-family.webp)

Cada um deles está no seletor de componentes hoje, cada um com seu próprio
controle físico:

- **Sensor de presença mmWave C4001.** Radar, não um PIR: ele vê presença,
  distância e direção. Os exemplos cobrem uma
  [leitura de presença](https://velxio.dev/example/dfr-c4001-presence), uma
  [luz noturna](https://velxio.dev/example/dfr-c4001-nightlight),
  [zonas de distância](https://velxio.dev/example/dfr-c4001-zones) e
  [detecção de aproximação ou afastamento](https://velxio.dev/example/dfr-c4001-direction).
- **ECG AD8232**, como acima: quatro exemplos de um
  [traço no plotter serial](https://velxio.dev/example/dfr-ecg-plotter) ao
  [alarme](https://velxio.dev/example/dfr-ecg-alarm).
- **Monóxido de carbono MQ7.** De uma
  [leitura bruta](https://velxio.dev/example/dfr-mq7-read) a uma
  [leitura calibrada em ppm](https://velxio.dev/example/dfr-mq7-ppm) a um
  [medidor de qualidade do ar com três LEDs](https://velxio.dev/example/dfr-mq7-levels)
  e um [alarme de 200 ppm](https://velxio.dev/example/dfr-mq7-alarm).
- **Kit de pH analógico.** Uma [leitura](https://velxio.dev/example/dfr-ph-read),
  um [guarda de faixa para aquário](https://velxio.dev/example/dfr-ph-guard), uma
  [seta de tendência](https://velxio.dev/example/dfr-ph-trend) e um
  [controlador de dosagem com duas bombas](https://velxio.dev/example/dfr-ph-dosing),
  que é um problema de controle genuinamente complicado em vinte linhas.
- **Sonda de umidade do solo.** [Irrigação por limite](https://velxio.dev/example/dfr-soil-threshold),
  uma [porcentagem calibrada com gráfico de barras](https://velxio.dev/example/dfr-soil-percent),
  [auto-irrigação com histerese](https://velxio.dev/example/dfr-soil-pump)
  e uma [leitura em milivolts no ESP32](https://velxio.dev/example/dfr-soil-esp32).
- **Reconhecimento de voz offline DF2301Q.** O módulo que escuta por
  "olá robô" sem uma nuvem por trás. No
  [controle de luz por voz](https://velxio.dev/example/unihiker-voice-light)
  você digita ou escolhe a frase e o módulo reage da forma como o real a ouve.

## HuskyLens, uma câmera de IA que aprende

![A HuskyLens da DFRobot no canvas da Velxio, com sua tela, conector Gravity e botão de aprendizado](/blog/blog-shots/partners/dfrobot/huskylens.webp)

A HuskyLens é a câmera da DFRobot com a rede neural integrada: ela
reconhece rostos, objetos, cores e linhas, e você a ensina pressionando
seu botão de aprendizado. Na Velxio, ela mantém essa personalidade. Você
alimenta cenas, ela reporta o que vê via I2C ou UART, e a biblioteca
Arduino da própria DFRobot fala com ela sem modificações; ambos os
[exemplos oficiais da DFRobot](https://velxio.dev/example/dfr-huskylens-official-i2c)
funcionam como publicados. A galeria expande isso com um
[saudador de porta com reconhecimento facial](https://velxio.dev/example/dfr-huskylens-greeter),
um [servo pan que segue o objeto](https://velxio.dev/example/dfr-huskylens-servo)
e um [sinal de direção para seguir linha](https://velxio.dev/example/dfr-huskylens-line),
que é a maior parte de um robô antes de você ter um robô.

## Trabalhando com a DFRobot

A DFRobot apoiou este trabalho e forneceu o hardware, e a cultura de
documentação deles fez grande parte do resto: cada módulo Gravity tem uma
página de wiki pública com o protocolo detalhado, e as lições do UNIHIKER são
escritas passo a passo. Quando uma empresa documenta hardware de forma tão
completa, "fazer a simulação corresponder à documentação" se torna uma
afirmação testável, e as bibliotecas deles rodando sem modificações é o teste.

Queremos agradecer à equipe da DFRobot por tratar um simulador de navegador como um
lugar real para o hardware deles viver. Para um assunto como sensores, isso
importa mais do que o normal: uma turma pode calibrar um controlador de pH sem
líquidos na mesa, e alguém decidindo se um C4001 se encaixa no seu
projeto pode descobrir isso a custo zero.

O hardware físico está em [dfrobot.com](https://www.dfrobot.com/?tracking=rzqVux), e o
wiki que estes exemplos seguem está em
[wiki.dfrobot.com](https://wiki.dfrobot.com/).

*Os links para a loja da DFRobot nesta página são links de afiliado: se você comprar por meio deles, o Velxio recebe uma pequena comissão sem custo extra para você, o que ajuda a manter o simulador gratuito.*

## Todos os exemplos da DFRobot na galeria

Cada link abre o projeto pronto para executar.

**UNIHIKER M10** (plano pago)

- [Relógio do sistema na tela](https://velxio.dev/example/unihiker-system-time)
- [Olá na tela integrada](https://velxio.dev/example/unihiker-hello-gui)
- [Piscar um LED no pino de borda 2](https://velxio.dev/example/unihiker-blink-p2)
- [Semáforo nos pads de borda 0/1/2](https://velxio.dev/example/unihiker-traffic-light)
- [Botões A/B + buzzer](https://velxio.dev/example/unihiker-buttons-buzzer)
- [Piano digital](https://velxio.dev/example/unihiker-digital-piano)
- [Mestre dos emoticons](https://velxio.dev/example/unihiker-emoticon-master)
- [Céu estrelado (toque na tela)](https://velxio.dev/example/unihiker-starry-sky)
- [Luz controlada por voz com IA](https://velxio.dev/example/unihiker-voice-light)
- [Medidor de distância ultrassônico](https://velxio.dev/example/unihiker-ultrasonic-range)
- [Controle de motor servo](https://velxio.dev/example/unihiker-servo-control)
- [Monitor de temperatura e umidade](https://velxio.dev/example/unihiker-temp-humidity)
- [Casa inteligente IoT (SIoT)](https://velxio.dev/example/unihiker-iot-smart-home)

**HuskyLens**

- [Exemplo oficial I2C da DFRobot](https://velxio.dev/example/dfr-huskylens-official-i2c)
- [Exemplo oficial UTILITIES da DFRobot](https://velxio.dev/example/dfr-huskylens-official-utilities)
- [Ler o objeto detectado (I2C)](https://velxio.dev/example/dfr-huskylens-track)
- [Saudador de porta com reconhecimento facial](https://velxio.dev/example/dfr-huskylens-greeter)
- [Servo pan segue o objeto](https://velxio.dev/example/dfr-huskylens-servo)
- [Sinal de direção para seguir linha](https://velxio.dev/example/dfr-huskylens-line)
- [Controlar a tela: algoritmos, aprendizado, texto personalizado](https://velxio.dev/example/dfr-huskylens-screen)
- [Fotos e capturas de tela no cartão TF](https://velxio.dev/example/dfr-huskylens-photo)
- [Modo UART (TX0/RX0)](https://velxio.dev/example/dfr-huskylens-uart)

**Sensores Gravity**

- [ECG: traço no Plotter Serial](https://velxio.dev/example/dfr-ecg-plotter)
- [ECG: medir a frequência cardíaca](https://velxio.dev/example/dfr-ecg-bpm)
- [ECG: um LED que bate com o coração](https://velxio.dev/example/dfr-ecg-beat-led)
- [ECG: alarme de taquicardia / bradicardia](https://velxio.dev/example/dfr-ecg-alarm)
- [C4001: presença mmWave (I2C)](https://velxio.dev/example/dfr-c4001-presence)
- [C4001: luz noturna de presença](https://velxio.dev/example/dfr-c4001-nightlight)
- [C4001: zonas de distância](https://velxio.dev/example/dfr-c4001-zones)
- [C4001: aproximando ou afastando](https://velxio.dev/example/dfr-c4001-direction)
- [MQ7: ler nível de CO](https://velxio.dev/example/dfr-mq7-read)
- [MQ7: leitura calibrada em ppm](https://velxio.dev/example/dfr-mq7-ppm)
- [MQ7: medidor de qualidade do ar com três LEDs](https://velxio.dev/example/dfr-mq7-levels)
- [MQ7: alarme de CO a 200 ppm](https://velxio.dev/example/dfr-mq7-alarm)
- [pH: ler valor de pH](https://velxio.dev/example/dfr-ph-read)
- [pH: guarda de faixa para aquário](https://velxio.dev/example/dfr-ph-guard)
- [pH: leitura suavizada com seta de tendência](https://velxio.dev/example/dfr-ph-trend)
- [pH: controlador de dosagem com duas bombas](https://velxio.dev/example/dfr-ph-dosing)
- [Umidade do solo: limite de irrigação](https://velxio.dev/example/dfr-soil-threshold)
- [Umidade do solo: porcentagem calibrada + gráfico de barras](https://velxio.dev/example/dfr-soil-percent)
- [Umidade do solo: auto-irrigação com histerese](https://velxio.dev/example/dfr-soil-pump)
- [Umidade do solo: leitura em milivolts no ESP32](https://velxio.dev/example/dfr-soil-esp32)

O pinout e os recursos do UNIHIKER estão na referência da placa:
[UNIHIKER M10](https://velxio.dev/docs/boards/reference/unihiker-m10/).
