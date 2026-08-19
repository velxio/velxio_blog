---
author: Velxio
pubDatetime: 2026-08-19T01:00:00Z
title: "Pimoroni supports Velxio: the Badger 2350 e-paper badge, in a browser tab"
translationKey: pimoroni-partnership
featured: true
draft: false
tags:
  - partners
  - pimoroni
  - badger-2350
  - rp2350
  - micropython
  - announcement
description: "Pimoroni is supporting Velxio, and three of their RP2350 boards are in the catalog: the Badger 2350, the Pico Plus 2 W and the Galactic Unicorn. The Badger even boots its real factory firmware in the browser. Here is what you can do with them today, starting from a to-do list on simulated e-paper."
ogImage: "/blog/blog-shots/partners/pimoroni/feature-card.webp"
---

Pimoroni makes the kind of hardware people get attached to. A Badger 2350
is not a devkit, it is a badge: an e-paper screen with your name on it,
five buttons on the front, a battery on the back, and firmware that ships
with a to-do list, a pomodoro timer and a raycaster game. When we talked
with Pimoroni about bringing their boards to Velxio, the goal was easy to
state and hard to earn: the badge in the browser should feel like the
badge on your lanyard, buttons included.

This is the third post in our series about the hardware companies that
support Velxio, after [Seeed Studio](/blog/posts/seeed-studio-partnership/)
and [M5Stack](/blog/posts/m5stack-partnership/). Pimoroni's entry is the
first one built around e-paper, and e-paper changes how a simulation
feels: nothing animates at 60 frames per second, the screen refreshes the
way real ink does, and what you see stays there.

![The Pimoroni Badger 2350 in Velxio showing a to-do list on its e-paper screen, with the cursor on the first task](/blog/blog-shots/partners/pimoroni/feature-card.webp)

## A to-do list you can actually tick

Open [velxio.dev/example/badger-2350-list](https://velxio.dev/example/badger-2350-list)
and press the play button. After the sketch compiles, the e-paper draws a
checklist, the same idea as the "list" app in the badge's official
firmware. Then use the board like you would use the real one:

- **UP / DOWN** (the right edge of the badge) move the cursor.
- **A** ticks the highlighted task. Ticked tasks get a filled checkbox
  and a strike-through.
- **B** clears everything, **C** ticks everything.
- The lights on the rear case fill up as you make progress.

The buttons are the point of this example. It is one thing to watch a
simulation draw a screen; it is another to click a physical-looking
button and see the ink respond. Every interaction goes through the same
GPIO reads a real Badger performs, pull-ups and active-low behaviour
included, so when this sketch later runs on a physical badge the buttons
behave identically.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/badger-2350-list"
          title="Live simulation: Pimoroni Badger 2350 to-do list" loading="lazy" allowfullscreen></iframe>
</div>

## The factory firmware, unmodified

The example above is an Arduino C++ sketch, written the way you would
write it after reading the schematic. But the Badger 2350 in Velxio can
go one step further:
[velxio.dev/example/badger-2350-badgeos](https://velxio.dev/example/badger-2350-badgeos)
boots **BadgeOS v2.0.2, the same firmware Pimoroni flashes at the
factory**. That is ARM MicroPython plus Pimoroni's C modules, the full
source tree from
[github.com/pimoroni/badger2350](https://github.com/pimoroni/badger2350),
running in the browser: the factory menu appears on the e-paper and you
can navigate to the badge app, the clock, the gallery, the hydration
counter and the rest with the five buttons.

We like this test because nobody wrote it for a simulator. BadgeOS was
written for the badge, and the badge happens to also exist in a tab now.

If MicroPython is how you work, the
[MicroPython REPL example](https://velxio.dev/example/badger-2350-micropython)
gives you a live prompt: the board boots vanilla RP2350 MicroPython,
runs `main.py` from its little filesystem, and drops you into a REPL in
the serial monitor where you can poke at pins interactively.

## Three boards, one chip family

All three Pimoroni boards in Velxio are built on the Raspberry Pi RP2350:

![The Pimoroni Badger 2350 as it appears on the Velxio canvas](/blog/blog-shots/partners/pimoroni/badger-2350.webp)

**Badger 2350** — the e-paper badge. A 264 x 176 SSD1680 e-paper panel,
five front buttons, four case lights, I2C on the side connector. Runs
Arduino C++, MicroPython and BadgeOS, as above.

![The Pimoroni Pico Plus 2 W on the Velxio canvas, with its castellated pins and the RP2350B](/blog/blog-shots/partners/pimoroni/pico-plus-2w.webp)

**Pico Plus 2 W** — Pimoroni's take on the Pico 2 form factor. In Velxio
it runs its RP2350 code on the RISC-V cores, which is a nice detail: the
same chip, the other instruction set, and the
[blink example](https://velxio.dev/example/pimoroni-pico-plus-2w-blink)
proves GPIO, timing and the UART all behave.

![The Pimoroni Galactic Unicorn on the Velxio canvas, its 53 x 11 LED matrix face forward](/blog/blog-shots/partners/pimoroni/galactic-unicorn.webp)

**Galactic Unicorn** — the 53 x 11 LED matrix. Being upfront about where
this one stands: today Velxio boots the board and runs your code
(the [heartbeat example](https://velxio.dev/example/galactic-unicorn-blink)
toggles GPIO and counts loops over serial), but the LED matrix itself is
not emulated yet. It is on the roadmap, and it is exactly the kind of
work the partnership exists for: the matrix has to look right, not
approximately right.

## Working with Pimoroni

Pimoroni supported this work and provided the hardware, and their way of
publishing things made the rest possible. The Badger's firmware is open
source, the schematics are public, and when the simulated badge answers
a question differently from the physical badge on the desk, that is a bug
report with a reproduction attached. The BadgeOS boot above is the
result: it works because the emulated board matches what the firmware
expects to find, pin by pin.

We want to thank the Pimoroni team for backing a simulator as a serious
place for their hardware to live. If you teach with Badgers, your whole
class can now try one before the box arrives; if you own one, you can
sketch an app idea on the bus and flash it at home.

The physical boards are at [shop.pimoroni.com](https://shop.pimoroni.com/):
the Badger 2350, the Pico Plus 2 W and the Galactic Unicorn, alongside
documentation at [pimoroni.com](https://pimoroni.com/).

Everything Pimoroni in Velxio runs on the free plan. Open the component
picker, choose Boards, and the three of them are in the list.

## Every Pimoroni example in the gallery

Each link opens the project ready to run.

**Badger 2350**

- [Badger 2350: to-do list (buttons + case lights)](https://velxio.dev/example/badger-2350-list)
- [Badger 2350: BadgeOS factory firmware, full boot](https://velxio.dev/example/badger-2350-badgeos)
- [Badger 2350: e-paper name badge](https://velxio.dev/example/badger-2350-badge)
- [Badger 2350: RTC alarm clock](https://velxio.dev/example/badger-2350-alarm)
- [Badger 2350: hydration counter (partial refresh)](https://velxio.dev/example/badger-2350-hydrate)
- [Badger 2350: I2C scanner on e-paper](https://velxio.dev/example/badger-2350-i2c)
- [Badger 2350: MicroPython REPL](https://velxio.dev/example/badger-2350-micropython)

**Pico Plus 2 W and Galactic Unicorn**

- [Pico Plus 2 W: blink + serial (RISC-V)](https://velxio.dev/example/pimoroni-pico-plus-2w-blink)
- [Galactic Unicorn: GPIO heartbeat (RISC-V)](https://velxio.dev/example/galactic-unicorn-blink)

The board reference pages carry the full pinouts:
[Badger 2350](https://velxio.dev/docs/boards/reference/badger-2350/),
[Pico Plus 2 W](https://velxio.dev/docs/boards/reference/pimoroni-pico-plus-2w/)
and
[Galactic Unicorn](https://velxio.dev/docs/boards/reference/galactic-unicorn/).
