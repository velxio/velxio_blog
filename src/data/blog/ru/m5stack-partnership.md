---
author: Velxio
pubDatetime: 2026-08-19T00:30:00Z
title: "M5Stack в Velxio — Cardputer ADV и Core запускают собственные примеры M5Stack в браузере"
translationKey: m5stack-partnership
featured: true
draft: false
tags:
  - партнеры
  - m5stack
  - cardputer
  - esp32
  - анонс
description: "M5Stack поддерживает Velxio, и их оборудование теперь есть в каталоге — Cardputer ADV, M5Stack Core и светодиодные матрицы Chain, с 27 примерами, включающими официальные скетчи M5Stack, работающие без изменений. Вот как их попробовать, что делает каждая плата в симуляторе и куда движется партнерство."
ogImage: "/blog/blog-shots/partners/m5stack/feature.webp"
---

M5Stack создает оборудование, которое можно держать в одной руке и использовать сразу из коробки — экран, кнопки, динамик и аккумулятор уже на месте, когда вы открываете упаковку. Именно такую плату симулятор должен воспроизвести до мельчайших деталей, иначе он бесполезен, потому что винить макетную плату не получится. Этот пост о том, как оборудование M5Stack попало в Velxio, что работает сегодня, и о небольшом тесте, который мы себе поставили — смогут ли собственные примеры скетчей M5Stack запускаться в браузере без изменения ни одной строки?

Могут. Начнем с этого.

## Собственный тест дисплея M5Stack без изменений

M5Stack поставляет пример дисплея с библиотекой Cardputer — случайные цветные прямоугольники и текст, разбросанные по экрану, бесконечно, как быстрый способ увидеть работу LCD на полной скорости. Мы поместили его в галерею как есть.

![M5 Cardputer ADV в Velxio, запускающий собственный пример дисплея M5Stack — цветные прямоугольники и текст, разбросанные по экрану 240x135](/blog/blog-shots/partners/m5stack/cardputer-display-running.webp)

Чтобы увидеть это самостоятельно:

1. Откройте [velxio.dev/example/cardputer-adv-m5-display](https://velxio.dev/example/cardputer-adv-m5-display). Регистрация не требуется.
2. На панели инструментов вверху нажмите кнопку воспроизведения. Скетч компилируется с тем же ядром arduino-esp32 и библиотекой M5Cardputer, которые вы использовали бы в Arduino IDE. Холодная сборка занимает несколько минут; теплая — намного быстрее.
3. Когда плата загрузится, экран заполнится прямоугольниками в полном разрешении панели 240x135.
4. Нажмите на клавиатуру или нажмите на плату и используйте свою клавиатуру, затем откройте один из примеров клавиатуры, перечисленных в конце поста, чтобы увидеть, как нажатия клавиш поступают в скетч.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/cardputer-adv-m5-display"
          title="Живая симуляция — M5 Cardputer ADV, запускающий официальный пример дисплея" loading="lazy" allowfullscreen></iframe>
</div>

Этот скетч — один из пятнадцати официальных примеров M5Stack в галерее. На Cardputer ADV это примеры текстового терминала, кнопки, зуммера, дисплея, IR NEC отправки, одиночной клавиши, множественных клавиш, текстового ввода, microSD и игры-угадайки REPL. На Core это HelloWorld, Button, Display, Speaker и TFCard. Там, где пример использовал классическую библиотеку `M5Stack`, которая больше не компилируется на ядре arduino-esp32 3.x (в Arduino IDE или где-либо еще), он был портирован на M5Unified — библиотеку, которую M5Stack рекомендует сегодня. Все остальное не тронуто.

## Две платы

![M5 Cardputer ADV, как нарисован в Velxio, с экраном ST7789, 56-клавишной клавиатурой, кнопками на верхней кромке и модулем STAMP S3A](/blog/blog-shots/partners/m5stack/cardputer-adv.webp)

**M5 Cardputer ADV.** Карманный компьютер — ESP32-S3, 1.14-дюймовый экран 240x135, 56-клавишная клавиатура, IMU, микрофон и динамик через кодек ES8311, ИК-излучатель, слот microSD и аккумулятор. В Velxio экран рисует на плате, вся клавиатура печатает (нажимайте на клавиши или сфокусируйтесь на плате и печатайте на своей клавиатуре), динамик играет через ваш компьютер, а микрофон передает звук с микрофона вашего компьютера, когда вы включаете переключатель Mic в заголовке холста. Кнопка Sensors рядом с ним наклоняет IMU BMI270 и устанавливает уровень заряда батареи, так что код, реагирующий на любое из этого, можно проверить. ИК-излучатель также отвечает — точка на плате мигает при каждой декодированной передаче. microSD — это настоящая FAT-карта с панелью загрузки. Wi-Fi и MicroPython работают; радио BLE не эмулируется.

![M5Stack Core, как нарисован в Velxio, с экраном 320x240, кнопками A, B и C и цветными карточками контактов M-Bus на всех четырех краях](/blog/blog-shots/partners/m5stack/m5stack-core.webp)

**M5Stack Core (Basic v2.7).** Классический стековый ESP32 размером 54x54 мм с 2-дюймовым экраном 320x240 за стеклом, тремя передними кнопками, динамиком, слотом TF и портом Grove. Экран рисует, три кнопки нажимаются (активный низкий уровень, как подключено), тоны динамика звучат с реальной частотой скетча, а слот TF — настоящая карта. Карточка контактов M-Bus напечатана на всех четырех краях платы, с цветовой кодировкой, как у настоящего корпуса, и каждый контакт на ней можно подключать проводами, так что Core — такой же хороший хост для внешних компонентов, как любой DevKit.

Обе платы принимают Arduino C++ и MicroPython, и обе поставляются с всплывающими справочными листами в выборе компонентов, которые перечисляют распиновку и ссылаются на магазин M5Stack.

## Матрицы Chain

![M5Stack Chain RGB Matrix и Chain Mono Matrix в Velxio — две светодиодные панели 8x8 с портами цепочки HY2.0 по бокам](/blog/blog-shots/partners/m5stack/chain-matrices.webp)

В каталоге также есть два модуля M5Stack Chain — **Chain RGB Matrix** (64 светодиода WS2812E) и **Chain Mono Matrix** (64 белых светодиода). В Velxio они управляются как обычные матрицы WS2812 на их контакте DIN, именно так их используют пять примеров галереи с Arduino Uno — радуга, белая развертка, счетные цифры, прыгающий мяч и эффект огня. Реальный протокол Chain на основе UART на этом этапе не эмулируется — это в списке планов.

## Работа с M5Stack

M5Stack поддержал эту работу и предоставил оборудование. Это имело большее значение, чем обычно, потому что многое из того, что делает эти платы полезными, находится на самой плате. Cardputer ADV в Velxio был настроен по физическому устройству — идентификатор панели, который M5GFX считывает для определения дисплея, сигнатура GPIO, которая отличает версию ADV от оригинальной, сканирование клавиатуры, кодек на I2C. Когда симулированная плата отвечает на эти вопросы так же, как настоящая, библиотеки M5Stack делают все остальное, и именно поэтому их примеры работают без правок.

Мы благодарны команде M5Stack за поддержку проекта, который позволяет людям попробовать их оборудование во вкладке браузера до покупки, и за библиотеки с открытым исходным кодом (M5Unified, M5GFX, M5Cardputer), которые сделали интеграцию вопросом правильной настройки оборудования, а не переписывания программного обеспечения.

Если вы хотите физические платы, они на [shop.m5stack.com](https://shop.m5stack.com/?ref=ehphcrsn): [Cardputer ADV](https://shop.m5stack.com/products/m5stack-cardputer-adv-version-esp32-s3?ref=ehphcrsn), [Basic Core v2.7](https://shop.m5stack.com/products/esp32-basic-core-lot-development-kit-v2-7?ref=ehphcrsn), [Chain RGB Matrix](https://shop.m5stack.com/products/chain-rgb-matrix-with-8x8-leds?ref=ehphcrsn) и [Chain Mono Matrix](https://shop.m5stack.com/products/chain-mono-matrix-with-8x8-leds-white?ref=ehphcrsn). Документация M5Stack находится на [docs.m5stack.com](https://docs.m5stack.com/).

*Ссылки на магазин M5Stack на этой странице партнерские: если вы покупаете по ним, Velxio получает небольшую комиссию без дополнительных затрат для вас, и это помогает сохранять симулятор бесплатным.*

Все, что связано с M5Stack в Velxio, работает на бесплатном плане. Откройте выбор компонентов, выберите Boards, и Cardputer ADV и Core будут там рядом с другими платами ESP32.

## Каждый пример M5Stack в галерее

Каждая ссылка открывает проект, готовый к запуску.

**M5 Cardputer ADV**

- [M5 Cardputer ADV — LCD + эхо клавиатуры](https://velxio.dev/example/cardputer-adv-hello)
- [M5 Cardputer ADV — текстовый терминал (официальный пример M5Stack)](https://velxio.dev/example/cardputer-adv-terminal)
- [M5 Cardputer ADV — обзор оборудования (дисплей, клавиатура, microSD, IMU, LED, батарея, микрофон)](https://velxio.dev/example/cardputer-adv-diagnostics)
- [M5 Cardputer ADV — Brick Blaster, игра со звуком](https://velxio.dev/example/cardputer-adv-brick-blaster)
- [M5 Cardputer ADV — кнопка (официальный пример)](https://velxio.dev/example/cardputer-adv-m5-button)
- [M5 Cardputer ADV — зуммер (официальный пример)](https://velxio.dev/example/cardputer-adv-m5-buzzer)
- [M5 Cardputer ADV — дисплей (официальный пример)](https://velxio.dev/example/cardputer-adv-m5-display)
- [M5 Cardputer ADV — отправка IR NEC (официальный пример)](https://velxio.dev/example/cardputer-adv-m5-ir-nec)
- [M5 Cardputer ADV — одиночное нажатие клавиши (официальный пример)](https://velxio.dev/example/cardputer-adv-m5-key-single)
- [M5 Cardputer ADV — множественные нажатия клавиш (официальный пример)](https://velxio.dev/example/cardputer-adv-m5-key-multi)
- [M5 Cardputer ADV — текстовый ввод (официальный пример)](https://velxio.dev/example/cardputer-adv-m5-key-input)
- [M5 Cardputer ADV — microSD (официальный пример)](https://velxio.dev/example/cardputer-adv-m5-sdcard)
- [M5 Cardputer ADV — игра-угадайка REPL (официальный пример)](https://velxio.dev/example/cardputer-adv-m5-repl)

**M5Stack Core**

- [M5Stack Core — Hello LCD + кнопки](https://velxio.dev/example/m5stack-core-hello)
- [M5Stack Core — LCD (Adafruit_ILI9341)](https://velxio.dev/example/m5stack-core-tft)
- [M5Stack Core — встроенный microSD + LCD](https://velxio.dev/example/m5stack-core-sd)
- [M5Stack Core — кнопочное пианино (динамик)](https://velxio.dev/example/m5stack-core-piano)
- [M5Stack Core — HelloWorld (официальный пример)](https://velxio.dev/example/m5stack-core-m5-helloworld)
- [M5Stack Core — Button (официальный пример)](https://velxio.dev/example/m5stack-core-m5-button)
- [M5Stack Core — Display (официальный пример)](https://velxio.dev/example/m5stack-core-m5-display)
- [M5Stack Core — Speaker (официальный пример)](https://velxio.dev/example/m5stack-core-m5-speaker)
- [M5Stack Core — TFCard (официальный пример)](https://velxio.dev/example/m5stack-core-m5-tfcard)

**Матрицы Chain (на Arduino Uno)**

- [M5Stack Chain RGB Matrix — радуга](https://velxio.dev/example/m5stack-chain-rgb-rainbow)
- [M5Stack Chain RGB Matrix — счетные цифры](https://velxio.dev/example/m5stack-chain-rgb-digits)
- [M5Stack Chain RGB Matrix — прыгающий мяч](https://velxio.dev/example/m5stack-chain-rgb-bounce)
- [M5Stack Chain RGB Matrix — огонь](https://velxio.dev/example/m5stack-chain-rgb-fire)
- [M5Stack Chain Mono Matrix — белая развертка](https://velxio.dev/example/m5stack-chain-mono-sweep)

Страницы плат в документации содержат полные распиновки: [M5 Cardputer ADV](https://velxio.dev/docs/boards/reference/cardputer-adv/) и [M5Stack Core](https://velxio.dev/docs/boards/reference/m5stack-core/). Предыдущий пост в этой серии был посвящен [Seeed Studio](/blog/posts/seeed-studio-partnership/).
