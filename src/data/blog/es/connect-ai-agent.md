---
author: Velxio
pubDatetime: 2026-08-26T14:44:38Z
title: "Conecta Claude Code o Codex a tu proyecto de Velxio"
translationKey: connect-ai-agent
featured: true
draft: false
tags:
  - anuncio
  - ia
  - agente
  - claude-code
  - codex
  - mcp
  - pro
description: "Velxio Pro ahora puede conectar tu propio agente de IA — Claude Code u OpenAI Codex — a un proyecto guardado a través de MCP. Tu agente construye el circuito y escribe el firmware desde tu terminal, y aparece en vivo en el lienzo de Velxio."
ogImage: "/blog/blog-shots/features/connect-ai-agent/modal.webp"
---

Velxio ha tenido un agente de IA dentro de la aplicación desde hace tiempo: pídele un circuito
y coloca las piezas, las cablea, escribe el sketch y lo ejecuta. Hoy
le damos la vuelta a eso. Con **Conectar agente de IA**, tu _propio_ agente — el
**Claude Code** u **OpenAI Codex** que ya ejecutas en tu terminal — puede
acceder a un proyecto guardado de Velxio y construirlo por ti, en vivo en el lienzo.

Funciona a través de [MCP](https://modelcontextprotocol.io), el Protocolo de Contexto de
Modelo: Velxio expone sus herramientas de circuito y código como un servidor MCP, y tú
apuntas tu agente hacia él con un token limitado a un solo proyecto.

![El modal de Conectar agente de IA en Velxio: pestañas de Claude Code y Codex, el comando de configuración de una línea, y la conexión activa con un botón de Revocar](/blog/blog-shots/features/connect-ai-agent/modal.webp)

## ¿Por qué conectar tu propio agente?

El agente integrado en la aplicación es excelente cuando ya estás en Velxio. Pero mucha gente
vive en su terminal, en medio de un proyecto más grande — un repositorio de firmware, una
puesta en marcha de hardware, una tarea de clase — y quiere que el circuito y el sketch se
materialicen allí, en la misma sesión que el resto de su trabajo. Ahora el
agente con el que ya estás hablando puede hacer la parte de hardware en Velxio, con la
placa, el cableado y el simulador gestionados por él.

## Cómo funciona, en tres pasos

1. **Guarda un proyecto** en Velxio (el agente se conecta a un proyecto guardado).
2. Abre **Archivo → Conectar agente de IA (Claude/Codex)**, elige tu CLI y haz clic en
   **Generar token de conexión**.
3. Ejecuta la línea que te da:

   ```bash
   claude mcp add --transport http velxio https://velxio.dev/api/pro/mcp \
     --header "Authorization: Bearer vlxmcp_your_token_here"
   ```

   (Los usuarios de Codex reciben un fragmento de `~/.codex/config.toml` en su lugar).

Luego simplemente pregunta, desde tu terminal:

> _"Usando las herramientas de velxio, cablea un HC-SR04 a la placa y escribe el
> firmware que imprime la distancia por el puerto serie."_

Tu agente obtiene el conjunto completo de herramientas de Velxio — añadir y cablear componentes, añadir placas,
colocar piezas en una placa de pruebas, escribir y editar el sketch, validar el circuito —
además de las **habilidades** por componente que usa el agente integrado, para que conozca los nombres
exactos de los pines para un SSD1306 o un DHT22 en lugar de adivinar. Cada cambio se refleja en
tu lienzo abierto de Velxio en unos segundos. Cuando termine, pulsa **Ejecutar**.

## Diseñado para ser seguro al pegarlo en una CLI

Un token que entregas a una herramienta de terceros debe ser algo limitado, y así es:

- **Limitado a un proyecto** — nunca puede tocar tus otros proyectos ni tu
  cuenta.
- **Almacenado con hash y mostrado una sola vez** — Velxio solo guarda un hash del mismo.
- **Revocable al instante** — el modal lista cada conexión activa con un
  botón de **Revocar** y una acción de **Revocar todo**.
- **Con límite de tiempo** — cada token caduca después de 90 días.

Si un token termina alguna vez donde no debería, un clic lo elimina.

## Disponibilidad

Conectar agente de IA es parte de **Velxio Pro** ($19/mes). El [asistente](https://velxio.dev/docs/ai/overview/)
integrado en la aplicación no necesita Pro: en Gratuito responde tus preguntas y propone los pasos
(Preguntar y Plan), y desde Maker también arma el circuito y te enseña (Auto y Tutor).

- Guía completa: [Conecta Claude Code o Codex](https://velxio.dev/docs/ai/connect-external-agent/)
- [Consulta los planes](https://velxio.dev/pricing)

Abre un proyecto, apunta tu agente hacia él y deja que construya.
