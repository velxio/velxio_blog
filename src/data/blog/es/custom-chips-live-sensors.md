---
author: Velxio
pubDatetime: 2026-08-30T12:00:00Z
title: "Los chips personalizados crecen — un solo editor, controles deslizantes en vivo para sensores, compatibilidad con Wokwi"
translationKey: custom-chips-live-sensors
featured: true
draft: false
tags:
  - anuncio
  - chips-personalizados
  - sensores
  - wokwi
  - ia
  - pro
description: "Los chips personalizados ahora viven en el editor habitual como chip.c y chip.json, los sensores que crees obtienen controles deslizantes que funcionan mientras la simulación está en marcha, los chips escritos para Wokwi compilan sin cambios — y los usuarios Pro pueden guardar chips en una biblioteca personal y reutilizarlos en cualquier lugar."
---

Los chips personalizados han sido uno de los superpoderes silenciosos de Velxio: cuando la pieza que necesitas no está en el catálogo, escribes unas líneas de C, las compilamos a WebAssembly, y el resultado se comporta como silicio real — pines, I2C, SPI, UART, temporizadores, incluso un framebuffer. Hoy dejan de ser silenciosos. Esta versión rehace toda la experiencia, de principio a fin.

## Un solo editor para todo

El flujo anterior dividía un chip entre dos superficies: un diálogo modal para el código C y el manifiesto, y el editor habitual para el programa que ejecuta un chip retro-CPU. Eso ha desaparecido. Cada chip personalizado ahora tiene una sección propia en el explorador de archivos con **`chip.c`** y **`chip.json`** como archivos ordinarios — editados en el mismo editor Monaco que tu sketch, con validación de esquema JSON en el manifiesto mientras escribes. Pulsa **Ejecutar** y el chip se recompila siempre que su código fuente haya cambiado; un botón de compilación por chip te da el bucle rápido cuando estás iterando solo sobre el C.

Si has usado chips personalizados en Wokwi, este es exactamente el flujo que conoces.

## Sensores que puedes controlar mientras la simulación está en marcha

Un chip personalizado ahora puede declarar **controles en vivo** en su manifiesto:

```json
"controls": [
  { "id": "ppm", "label": "CO2 (ppm)", "type": "range",
    "min": 400, "max": 5000, "step": 10, "unit": "ppm" }
]
```

Cada control maneja el atributo con el mismo id. Haz clic en el chip mientras la simulación está en marcha, arrastra el control deslizante, y `vx_attr_read` devuelve el nuevo valor al instante — sin recompilar, sin reiniciar. La galería incluye dos plantillas construidas de esta manera: un **sensor de CO2** cuya salida analógica sigue un control deslizante de ppm, y un **sensor de entorno I2C** con controles deslizantes de temperatura y humedad detrás de un mapa de registros. Las salidas DAC de los chips ahora también llegan a los ADC de la placa, así que `analogRead(A0)` sigue tu control deslizante en tiempo real.

Cualquier chip existente cuyos atributos declaren `min` y `max` obtiene controles deslizantes automáticamente — sin necesidad de cambiar el manifiesto.

## Los chips de Wokwi compilan sin cambios

La API de chips de Velxio es un diseño de sala limpia, pero a partir de hoy es **compatible a nivel de código fuente con la API C documentada de chips de Wokwi**. `#include "wokwi-api.h"` se resuelve a un encabezado de compatibilidad que mapea cada símbolo documentado a la API nativa en tiempo de compilación — `chip_init`, `pin_watch` y `timer_init` de la estructura de configuración, temporizadores de microsegundos, todo. Los archivos zip de proyectos de Wokwi se importan con sus chips personalizados adjuntos y las conexiones intactas, y las exportaciones escriben la misma estructura de vuelta.

## Mis Chips: construye una vez, reutiliza en cualquier lugar

Los usuarios Pro obtienen una biblioteca de chips personal. Guarda un chip desde su sección en el explorador de archivos y aparecerá en **tu** selector de componentes — en cada proyecto, marcado con una insignia CUSTOM. Al soltarlo, se copian el código fuente, el manifiesto y el binario compilado al proyecto, de modo que los proyectos permanecen autocontenidos y compartibles.

## El agente de IA también recibió una mejora importante aquí

Pídele al agente integrado "un sensor de CO2 con un control deslizante que pueda mover durante la simulación" y construirá uno — esta versión completa comenzó con nosotros viéndolo fallar exactamente en eso. El conocimiento de chips del agente era incorrecto de maneras que producían chips sin pines e inertes; eso está corregido, el servidor ahora valida los pines de los chips en cada conexión, y el agente puede guardar chips en Mis Chips y reutilizarlos. Los agentes externos conectados a través del [puente MCP](/blog/connect-ai-agent) obtienen los mismos poderes, incluida una herramienta de compilación del lado del servidor.

El SDK — encabezado, capa de compatibilidad y una colección creciente de chips de código abierto, incluida nuestra familia de CPU retro de sala limpia — vive en [github.com/velxio/velxio-chips](https://github.com/velxio/velxio-chips). La documentación tiene la historia completa: primeros pasos, sensores programables, migración desde Wokwi y la referencia completa de la API.
