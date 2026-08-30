---
author: Velxio
pubDatetime: 2026-08-30T12:00:00Z
title: "Custom chips grow up: one editor, live sensor sliders, Wokwi compatibility"
translationKey: custom-chips-live-sensors
featured: true
draft: false
tags:
  - announcement
  - custom-chips
  - sensors
  - wokwi
  - ai
  - pro
description: "Custom chips now live in the regular editor as chip.c and chip.json, sensors you build get sliders that work while the simulation runs, chips written for Wokwi compile unchanged — and Pro users can save chips to a personal library and reuse them anywhere."
---

Custom chips have been one of Velxio's quiet superpowers: when the part you
need isn't in the catalog, you write a few lines of C, we compile them to
WebAssembly, and the result behaves like real silicon — pins, I2C, SPI,
UART, timers, even a framebuffer. Today they stop being quiet. This release
reworks the whole experience, end to end.

## One editor for everything

The old flow split a chip across two surfaces: a modal dialog for the C
source and the manifest, and the regular editor for the program a
retro-CPU chip runs. That's gone. Every custom chip now owns a section in
the file explorer with **`chip.c`** and **`chip.json`** as ordinary files —
edited in the same Monaco editor as your sketch, with JSON-schema
validation on the manifest as you type. Press **Run** and the chip
recompiles whenever its source changed; a per-chip compile button gives
you the fast loop when you're iterating on the C alone.

If you've used custom chips on Wokwi, this is exactly the flow you know.

## Sensors you can drive while the simulation runs

A custom chip can now declare **live controls** in its manifest:

```json
"controls": [
  { "id": "ppm", "label": "CO2 (ppm)", "type": "range",
    "min": 400, "max": 5000, "step": 10, "unit": "ppm" }
]
```

Each control drives the attribute with the same id. Click the chip while
the simulation runs, drag the slider, and `vx_attr_read` returns the new
value instantly — no recompile, no restart. The gallery ships two
templates built this way: a **CO2 sensor** whose analog output tracks a
ppm slider, and an **I2C environment sensor** with temperature and
humidity sliders behind a register map. Chip DAC outputs now reach board
ADCs too, so `analogRead(A0)` follows your slider in real time.

Any existing chip whose attributes declare `min` and `max` gets sliders
automatically — no manifest change needed.

## Wokwi chips compile unchanged

Velxio's chip API is a clean-room design, but as of today it is
**source-compatible with the documented Wokwi chips C API**.
`#include "wokwi-api.h"` resolves to a compatibility header that maps
every documented symbol onto the native API at compile time — `chip_init`,
config-struct `pin_watch` and `timer_init`, microsecond timers, all of it.
Wokwi project zips import with their custom chips attached and wires
intact, and exports write the same layout back.

## My Chips: build once, reuse everywhere

Pro users get a personal chip library. Save a chip from its file-explorer
section and it appears in **your** component picker — in every project,
marked with a CUSTOM badge. Dropping it copies source, manifest and
compiled binary into the project, so projects stay self-contained and
shareable.

## The AI agent got a serious upgrade here too

Ask the in-app agent for "a CO2 sensor with a slider I can move during
the simulation" and it builds one — this whole release started with us
watching it fail at exactly that. The agent's chip knowledge was wrong in
ways that produced pinless, inert chips; that's fixed, the server now
validates chip pins on every wire, and the agent can save chips to My
Chips and reuse them. External agents connected over the
[MCP bridge](/blog/connect-ai-agent) get the same powers, including a
server-side compile tool.

The SDK — header, compatibility layer, and a growing collection of
open-source chips including our clean-room retro CPU family — lives at
[github.com/velxio/velxio-chips](https://github.com/velxio/velxio-chips).
The docs have the full story: getting started, programmable sensors,
Wokwi migration and the complete API reference.
