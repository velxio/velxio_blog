---
author: Velxio
pubDatetime: 2026-08-18T10:00:00Z
title: "Оборудование Seeed Studio в Velxio — платы XIAO, Round Display, Grove и ReSpeaker в вашем браузере"
translationKey: seeed-studio-partnership
featured: true
draft: false
tags:
  - партнеры
  - seeed-studio
  - xiao
  - esp32
  - rp2040
  - анонс
description: "Velxio и Seeed Studio начинают сотрудничество. Пять плат XIAO, Round Display для XIAO, Grove Smart IR Gesture Sensor и ReSpeaker Lite уже доступны в каталоге Velxio, с 22 готовыми примерами. Этот пост показывает, что с ними можно делать, начиная с аналоговых часов на Round Display."
ogImage: "/blog/blog-shots/partners/seeed/feature.webp"
---

Seeed Studio выпускает одни из самых маленьких плат для разработки, которые можно купить. XIAO размером примерно с почтовую марку, и вокруг неё Seeed построила целое семейство: круглый сенсорный экран, который подключается прямо к плате, датчики Grove, не требующие пайки, и плату захвата голоса с настоящим DSP-процессором XMOS. Начиная с сегодняшнего дня, это семейство доступно в Velxio и работает на бесплатном тарифе.

Это первый пост в небольшой серии о компаниях-производителях оборудования, которые поддерживают Velxio. Мы начинаем с Seeed Studio, потому что их платы чаще всего просили пользователи, и потому что модули вокруг XIAO хорошо демонстрируют возможности браузерного симулятора, когда есть реальное оборудование для сравнения.

![Round Display для XIAO показывает аналоговые часы в Velxio, с XIAO ESP32S3 Sense на обратной стороне шилда](/blog/blog-shots/partners/seeed/round-display-clock-running.webp)

## Начнём с часов

Лучшее введение — сам Round Display. Шилд несёт круглый экран 1.28 дюйма, контроллер касаний, чип реального времени, слот microSD и разъём для батареи, а XIAO подключается к его обратной стороне. В Velxio он открывается так же, как поставляется: XIAO уже установлена в сокет, ничего подключать не нужно.

1. Откройте [velxio.dev/example/seeed-round-display-clock](https://velxio.dev/example/seeed-round-display-clock). Аккаунт не требуется.
2. На панели инструментов вверху нажмите кнопку воспроизведения, чтобы запустить проект. Скетч компилируется на серверах Velxio (холодная сборка может занять несколько минут; последующие — гораздо быстрее), затем XIAO загружается.
3. Смотрите на круглый экран. Скетч рисует аналоговый циферблат и читает время с чипа часов PCF8563 на шилде, поэтому стрелки движутся потому, что тикают часы, а не потому, что скетч считает миллисекунды. Последовательный монитор внизу печатает то же время раз в секунду.
4. Теперь отредактируйте скетч. Измените цвет секундной стрелки или установите другое время в `setup()` и запустите снова.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/seeed-round-display-clock"
          title="Живая симуляция: аналоговые часы на Round Display для XIAO" loading="lazy" allowfullscreen></iframe>
</div>

Пины в этом скетче — собственные пины Seeed (`CS=D1`, `DC=D3`, `BL=D6`, и шина SPI на `D8`/`D10`), записанные как сырые номера GPIO, чтобы код говорил то, что имеет в виду. Если подать на пин подсветки низкий уровень, стекло погаснет, точно так же, как на стенде. Скетчи, написанные для реального шилда, работают здесь без изменений, а скетчи, написанные здесь, работают на реальном шилде.

## Что в каталоге

### Платы XIAO

![Пять плат XIAO в Velxio, слева направо: XIAO ESP32-C3, XIAO ESP32-S3, XIAO ESP32-C6, XIAO ESP32S3 Sense с модулем камеры, XIAO RP2040](/blog/blog-shots/partners/seeed/xiao-family.webp)

В селекторе доступны пять плат XIAO. Две из них — XIAO ESP32-S3 и XIAO ESP32-C3 — также являются частью открытого релиза Velxio. Остальные три размещены на velxio.dev:

- **XIAO ESP32S3 Sense.** ESP32-S3 с модулем камеры, PDM-микрофоном и слотом microSD на расширительной плате. В Velxio камера — это ваша веб-камера: `esp_camera_fb_get()` возвращает реальные кадры, а пример с галереей сохраняет JPEG-фото на эмулированную карту. Микрофон — это микрофон вашего компьютера, включаемый переключателем Mic в заголовке холста.
- **XIAO ESP32C6.** RISC-V ESP32-C6, с тем же выбором Arduino, MicroPython и ESP-IDF, что и остальное семейство ESP32 в Velxio.
- **XIAO RP2040.** RP2040 в форм-факторе XIAO, с пользовательским RGB-светодиодом, подключённым с активным низким уровнем, как на самой плате. Эта плата работает на том же браузерном движке RP2040, что и Raspberry Pi Pico.

### Round Display для XIAO

![Round Display для XIAO в Velxio: обратная сторона шилда с сокетом XIAO, разъёмом батареи и слотом TF слева, круглый экран GC9A01 справа](/blog/blog-shots/partners/seeed/round-display.webp)

Шилд из примера с часами. Каждая его часть что-то делает:

- Экран GC9A01 240x240 рисует всё, что ваш скетч отправляет по SPI, с тем же набором команд, на котором говорит реальная панель.
- Касания работают: кликните по стеклу, и контроллер CHSC6X сообщит точку по I2C.
- Часы реального времени PCF8563 хранят время и отвечают по I2C, поэтому скетчи на основе RTC ведут себя так же, как на железе.
- Слот TF — это настоящая FAT-карта. Файлы данных вашего проекта копируются на неё, и вы можете загружать свои изображения или данные через панель SD Card компонента.
- Индикатор батареи — это слайдер: двигайте симулированное напряжение батареи и наблюдайте, как меняется показание на `A0`.

### Grove Smart IR Gesture Sensor

![Grove Smart IR Gesture Sensor в Velxio, носитель с сокетом XIAO, IR-камерой PixArt, DIP-переключателями и разъёмом Grove](/blog/blog-shots/partners/seeed/grove-gesture.webp)

Датчик жестов — модуль, который удивляет людей больше всего. Установите XIAO ESP32C6 в его сокет — и ничего подключать не нужно; сокет несёт шину I2C. Когда симуляция запускается, датчик запрашивает вашу веб-камеру, и распознаваемые жесты приходят от вашей настоящей руки: свайп влево и вправо, толчок, вращение, подсчёт пальцев, щипок, захват, большой палец вверх и вниз. Результат, который ваш скетч читает по I2C, — это тот же блок регистров, который выдаёт чип PAG7660, а распознанный жест вспыхивает на шёлкографии платы, чтобы вы видели, что она увидела. Четырёхпозиционный DIP-переключатель выбирает I2C или SPI, как на железе, и для каждого есть пример.

### ReSpeaker Lite

![ReSpeaker Lite в Velxio, плата захвата голоса с сокетом XIAO, двумя микрофонами, процессором XMOS XU316, кнопками MUTE и USR и разъёмом для динамика](/blog/blog-shots/partners/seeed/respeaker-lite.webp)

Плата голосового захвата дальнего поля от Seeed, построенная на XMOS XU316. Она отправляет аудио 16 кГц на хост-XIAO по I2S и принимает управляющие команды по I2C. В Velxio она слушает через ваш микрофон, воспроизводит вывод скетча через ваши динамики, а её кнопки MUTE и USR и красный светодиод работают вживую. Четыре примера охватывают индикатор уровня микрофона, воспроизведение мелодии, отслеживание направления голоса, а также кнопки и управляющую шину.

## Работа с Seeed Studio

Правильная эмуляция модуля требует модуля на столе. Seeed Studio поддержала эту работу и предоставила оборудование, поэтому каждая плата и шилд выше моделировались рядом с реальными: распиновка Round Display взята из собственной конфигурации платы и схем Seeed, регистры датчика жестов проверены по драйверу Seeed, а скетчи в галерее — это те, которые вы бы написали по [вики Seeed Studio](https://wiki.seeedstudio.com/).

Мы хотим поблагодарить команду Seeed Studio за эту поддержку и за то, что они отнеслись к браузерному симулятору как к серьёзному месту для жизни их оборудования. Результат полезен всем, кто учит или учится с XIAO: вы можете попробовать Round Display до заказа, подготовить упражнение для класса без коробки шилдов или проверить, как ведёт себя скетч, прежде чем прошивать плату перед собой.

Если вам нужны физические компоненты, они есть на [seeedstudio.com](https://www.seeedstudio.com/): [XIAO ESP32S3 Sense](https://www.seeedstudio.com/XIAO-ESP32S3-Sense-p-5639.html), [XIAO ESP32C6](https://www.seeedstudio.com/Seeed-Studio-XIAO-ESP32C6-p-5884.html), [XIAO RP2040](https://www.seeedstudio.com/XIAO-RP2040-v1-0-p-5026.html), [Round Display для XIAO](https://www.seeedstudio.com/1-28-Round-Touch-Display-for-Seeed-Studio-XIAO-ESP32.html), [Grove Smart IR Gesture Sensor](https://www.seeedstudio.com/Grove-Smart-IR-Gesture-Sensor-p-5721.html) и [ReSpeaker Lite](https://www.seeedstudio.com/ReSpeaker-Lite-p-5928.html).

Всё оборудование Seeed Studio в Velxio доступно на бесплатном тарифе. Платы появляются в селекторе компонентов в разделе Boards, модули — в своих категориях, и у каждого есть карточка с техническими данными, распиновкой и ссылкой на страницу продукта Seeed.

## Все примеры Seeed Studio в галерее

Каждая ссылка открывает готовый к запуску проект. Плата, указанная в скобках, — это плата, с которой поставляется пример.

**Платы XIAO**

- [XIAO ESP32S3 Sense: Hello](https://velxio.dev/example/xiao-esp32s3-sense-hello) (XIAO ESP32S3 Sense)
- [XIAO ESP32S3 Sense: встроенная microSD](https://velxio.dev/example/xiao-esp32s3-sense-sd) (XIAO ESP32S3 Sense)
- [XIAO ESP32S3 Sense: уровень PDM-микрофона](https://velxio.dev/example/xiao-esp32s3-sense-mic) (XIAO ESP32S3 Sense)
- [XIAO ESP32S3 Sense: фото с камеры на microSD](https://velxio.dev/example/xiao-esp32s3-sense-camera) (XIAO ESP32S3 Sense)
- [XIAO ESP32C6: Blink](https://velxio.dev/example/xiao-esp32c6-blink) (XIAO ESP32C6)
- [XIAO RP2040: Blink](https://velxio.dev/example/xiao-rp2040-blink) (XIAO RP2040)
- [XIAO RP2040: встроенный RGB-светодиод](https://velxio.dev/example/xiao-rp2040-rgb) (XIAO RP2040)
- [XIAO RP2040: кнопка переключает встроенный RGB](https://velxio.dev/example/xiao-rp2040-button) (XIAO RP2040)
- [XIAO RP2040: светофор](https://velxio.dev/example/xiao-rp2040-traffic-light) (XIAO RP2040)

**Round Display для XIAO**

- [Round Display: аналоговые часы (GC9A01 + RTC)](https://velxio.dev/example/seeed-round-display-clock) (XIAO ESP32S3 Sense)
- [Round Display: файлы на microSD (слот TF)](https://velxio.dev/example/seeed-round-display-sd) (XIAO ESP32S3 Sense)
- [Round Display: индикатор батареи (делитель ETA3410)](https://velxio.dev/example/seeed-round-display-battery) (XIAO ESP32S3 Sense)
- [Round Display: чтение часов PCF8563 (I2C)](https://velxio.dev/example/seeed-round-display-rtc) (ESP32 DevKit)

**Grove Smart IR Gesture Sensor**

- [Grove Smart IR Gesture: XIAO в сокете, без проводов](https://velxio.dev/example/xiao-c6-grove-gesture) (XIAO ESP32C6)
- [Grove Smart IR Gesture по SPI (переключите DIP)](https://velxio.dev/example/xiao-c6-grove-gesture-spi) (XIAO ESP32C6)
- [Grove Smart IR Gesture: чтение реального IR-изображения](https://velxio.dev/example/xiao-c6-grove-gesture-image) (XIAO ESP32C6)
- [Grove Smart IR Gesture: режим большого пальца (и регистры настройки)](https://velxio.dev/example/xiao-c6-grove-gesture-thumb) (XIAO ESP32C6)
- [Grove PAG7660: чтение жеста (I2C)](https://velxio.dev/example/grove-pag7660-gesture) (ESP32 DevKit)

**ReSpeaker Lite**

- [ReSpeaker Lite: индикатор уровня микрофона дальнего поля (I2S)](https://velxio.dev/example/xiao-c6-respeaker-mic) (XIAO ESP32C6)
- [ReSpeaker Lite: воспроизведение мелодии через ваши динамики](https://velxio.dev/example/xiao-c6-respeaker-speaker) (XIAO ESP32C6)
- [ReSpeaker Lite: отслеживание говорящего (DOA + VNR по I2C)](https://velxio.dev/example/xiao-c6-respeaker-doa) (XIAO ESP32C6)
- [ReSpeaker Lite: кнопки и управляющая шина XU316](https://velxio.dev/example/xiao-c6-respeaker-buttons) (XIAO ESP32C6)

Страницы плат в документации содержат полные распиновки: [XIAO ESP32S3 Sense](https://velxio.dev/docs/boards/reference/xiao-esp32s3-sense/), [XIAO ESP32C6](https://velxio.dev/docs/boards/reference/xiao-esp32c6/) и [XIAO RP2040](https://velxio.dev/docs/boards/reference/xiao-rp2040/). Следующий пост в этой серии — о M5Stack.
