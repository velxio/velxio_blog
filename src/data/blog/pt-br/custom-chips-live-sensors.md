---
author: Velxio
pubDatetime: 2026-08-30T12:00:00Z
title: "Chips personalizados crescem: um editor, sliders de sensores ao vivo, compatibilidade com Wokwi"
translationKey: custom-chips-live-sensors
featured: true
draft: false
tags:
  - anúncio
  - chips-personalizados
  - sensores
  - wokwi
  - ia
  - pro
description: "Chips personalizados agora vivem no editor regular como chip.c e chip.json, sensores que você cria ganham sliders que funcionam durante a simulação, chips escritos para Wokwi compilam sem alterações — e usuários Pro podem salvar chips em uma biblioteca pessoal e reutilizá-los em qualquer lugar."
---

Chips personalizados sempre foram um dos superpoderes silenciosos da Velxio: quando a peça que você precisa não está no catálogo, você escreve algumas linhas de C, nós as compilamos para WebAssembly, e o resultado se comporta como silício real — pinos, I2C, SPI, UART, temporizadores, até um framebuffer. Hoje eles deixam de ser silenciosos. Esta versão reformula toda a experiência, de ponta a ponta.

## Um editor para tudo

O fluxo antigo dividia um chip em duas superfícies: um diálogo modal para o código C e o manifesto, e o editor regular para o programa que um chip retro-CPU executa. Isso acabou. Cada chip personalizado agora possui uma seção no explorador de arquivos com **`chip.c`** e **`chip.json`** como arquivos comuns — editados no mesmo editor Monaco que o seu sketch, com validação de schema JSON no manifesto enquanto você digita. Pressione **Executar** e o chip recompila sempre que seu código-fonte mudar; um botão de compilação por chip oferece o ciclo rápido quando você está iterando apenas no C.

Se você já usou chips personalizados no Wokwi, este é exatamente o fluxo que você conhece.

## Sensores que você pode controlar durante a simulação

Um chip personalizado agora pode declarar **controles ao vivo** em seu manifesto:

```json
"controls": [
  { "id": "ppm", "label": "CO2 (ppm)", "type": "range",
    "min": 400, "max": 5000, "step": 10, "unit": "ppm" }
]
```

Cada controle aciona o atributo com o mesmo id. Clique no chip enquanto a simulação está em execução, arraste o slider, e `vx_attr_read` retorna o novo valor instantaneamente — sem recompilar, sem reiniciar. A galeria inclui dois modelos construídos dessa forma: um **sensor de CO2** cuja saída analógica acompanha um slider de ppm, e um **sensor de ambiente I2C** com sliders de temperatura e umidade por trás de um mapa de registradores. As saídas DAC do chip agora também alcançam os ADCs da placa, então `analogRead(A0)` segue seu slider em tempo real.

Qualquer chip existente cujos atributos declarem `min` e `max` ganha sliders automaticamente — sem necessidade de alterar o manifesto.

## Chips Wokwi compilam sem alterações

A API de chips da Velxio é um design de sala limpa, mas a partir de hoje ela é **compatível em nível de código-fonte com a API C documentada de chips do Wokwi**.
`#include "wokwi-api.h"` resolve para um cabeçalho de compatibilidade que mapeia cada símbolo documentado para a API nativa em tempo de compilação — `chip_init`, `pin_watch` e `timer_init` de struct de configuração, temporizadores de microssegundos, tudo isso.
Zips de projetos Wokwi são importados com seus chips personalizados anexados e fios intactos, e as exportações gravam o mesmo layout de volta.

## Meus Chips: construa uma vez, reutilize em qualquer lugar

Usuários Pro ganham uma biblioteca pessoal de chips. Salve um chip na seção do explorador de arquivos e ele aparece no **seu** seletor de componentes — em todos os projetos, marcado com um selo CUSTOM. Arrastá-lo para o projeto copia o código-fonte, o manifesto e o binário compilado, mantendo os projetos autocontidos e compartilháveis.

## O agente de IA também recebeu uma grande atualização aqui

Peça ao agente integrado "um sensor de CO2 com um slider que eu possa mover durante a simulação" e ele cria um — esta versão inteira começou com a gente vendo ele falhar exatamente nisso. O conhecimento do agente sobre chips estava errado de formas que produziam chips sem pinos e inertes; isso foi corrigido, o servidor agora valida os pinos dos chips em cada fio, e o agente pode salvar chips em Meus Chips e reutilizá-los. Agentes externos conectados pela [ponte MCP](/blog/connect-ai-agent) ganham os mesmos poderes, incluindo uma ferramenta de compilação no servidor.

O SDK — cabeçalho, camada de compatibilidade e uma coleção crescente de chips de código aberto, incluindo nossa família retro-CPU de sala limpa — está em [github.com/velxio/velxio-chips](https://github.com/velxio/velxio-chips). A documentação conta a história completa: primeiros passos, sensores programáveis, migração do Wokwi e a referência completa da API.
