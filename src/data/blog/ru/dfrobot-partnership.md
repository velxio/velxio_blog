---
author: Velxio
pubDatetime: 2026-08-19T01:10:00Z
title: "DFRobot и Velxio — UNIHIKER, HuskyLens и шесть датчиков Gravity, которые можно попробовать до пайки"
translationKey: dfrobot-partnership
featured: true
draft: false
tags:
  - партнеры
  - dfrobot
  - unihiker
  - huskylens
  - датчики
  - анонс
description: "DFRobot поддерживает Velxio. Их UNIHIKER M10, AI-камера HuskyLens и линейка Gravity (ЭКГ, датчик присутствия mmWave, датчик CO, pH, влажность почвы, офлайн-распознавание речи) доступны в каталоге с 42 примерами. Этот пост о том, зачем нужен симулированный датчик, и начинается он с часов."
ogImage: "/blog/blog-shots/partners/dfrobot/feature-card.webp"
---

Большинство плат в симуляторе работают с чистыми сигналами: пин переходит в высокое состояние, светодиод загорается. Каталог DFRobot — это электроника другого рода. Сердечный ритм не бывает чистым. Как и уровень CO в гараже, pH аквариума или вопрос «есть ли кто-то в этой комнате прямо сейчас». Именно такие датчики и делают DFRobot известными, и именно их это партнёрство приносит в Velxio: оборудование, которое измеряет сложный физический мир, причём сам сложный физический мир тоже симулируется — в виде ползунков и элементов управления, которые можно перетаскивать, пока ваш код выполняется.

Это четвёртый пост в нашей серии о компаниях, поддерживающих Velxio, после [Seeed Studio](/blog/posts/seeed-studio-partnership/), [M5Stack](/blog/posts/m5stack-partnership/) и [Pimoroni](/blog/posts/pimoroni-partnership/).

## Начнём с UNIHIKER

UNIHIKER M10 — это одноплатный компьютер DFRobot для образования: 2,8-дюймовый сенсорный экран спереди, полноценная Linux-система внутри, Python как первый язык и краевые разъёмы, к которым класс может подключать компоненты без макетной платы. В Velxio он загружается как то, чем он является, — небольшой Linux-компьютер с экраном.

![The DFRobot UNIHIKER M10 and the HuskyLens AI camera as they appear on the Velxio canvas](/blog/blog-shots/partners/dfrobot/feature-card.webp)

Откройте [velxio.dev/example/unihiker-system-time](https://velxio.dev/example/unihiker-system-time) и нажмите Run. Это собственное упражнение DFRobot «системное время» из их вики: Python-скрипт рисует дату и часы на встроенном экране и обновляет их раз в секунду. Ничего не было адаптировано для симулятора; суть в том, что урок, который учитель уже использует, работает как опубликованный. Отсюда другие примеры UNIHIKER идут туда, куда идёт класс: [светофор](https://velxio.dev/example/unihiker-traffic-light) на краевых контактах, [цифровое пианино](https://velxio.dev/example/unihiker-digital-piano), [звёздное небо, которого можно касаться](https://velxio.dev/example/unihiker-starry-sky) и [IoT-умный дом](https://velxio.dev/example/unihiker-iot-smart-home), который отправляет данные в панель SIoT, как учит вики.

Одно замечание о планах: UNIHIKER запускает полноценную Linux-гостевую систему, что тяжелее браузерных плат, поэтому для него нужен платный план Velxio. Всё остальное в этом посте — датчики и HuskyLens на Arduino Uno или ESP32 — работает на бесплатном плане.

## Сердечный ритм, с которым можно поспорить

Пример Gravity ECG — тот, который стоит показать в первую очередь. Без проводов он открывается с фронтендом сердечного ритма AD8232, подключённым к Uno, и красным светодиодом, который мигает на каждом R-зубце, — пульс, который видно на плате. Затем перетащите ползунок BPM с 40 до 180 и наблюдайте, как светодиод успевает, пока последовательный монитор выводит вычисленную частоту сердечных сокращений.

<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/dfr-ecg-beat-led"
          title="Живая симуляция: ЭКГ DFRobot, светодиод, бьющийся в такт сердцу" loading="lazy" allowfullscreen></iframe>
</div>

Этот ползунок и есть вся идея симулированных датчиков. На столе проверка вашего сигнала тахикардии означает поиск человека с сердцем, бьющимся 180 раз в минуту. В Velxio это означает перетаскивание элемента управления, и [пример с сигналом тревоги](https://velxio.dev/example/dfr-ecg-alarm) делает именно это: пороги, гистерезис, логика, которую вам действительно пришлось бы правильно реализовать, прежде чем такая схема станет полезной.

## Линейка Gravity, шесть датчиков

![Шесть модулей DFRobot Gravity на холсте Velxio: C4001 mmWave, распознавание речи DF2301Q, ЭКГ AD8232, MQ7 CO, набор pH и датчик влажности почвы](/blog/blog-shots/partners/dfrobot/gravity-family.webp)

Каждый из них уже есть в палитре компонентов, и у каждого есть собственный физический элемент управления:

- **Датчик присутствия C4001 mmWave.** Радар, а не PIR: он видит присутствие, расстояние и направление. Примеры охватывают [индикацию присутствия](https://velxio.dev/example/dfr-c4001-presence), [ночник](https://velxio.dev/example/dfr-c4001-nightlight), [зоны расстояния](https://velxio.dev/example/dfr-c4001-zones) и [определение приближения или удаления](https://velxio.dev/example/dfr-c4001-direction).
- **ЭКГ AD8232**, как указано выше: четыре примера от [графика в последовательном плоттере](https://velxio.dev/example/dfr-ecg-plotter) до [сигнала тревоги](https://velxio.dev/example/dfr-ecg-alarm).
- **MQ7 угарный газ.** От [сырого показания](https://velxio.dev/example/dfr-mq7-read) до [калиброванного вывода в ppm](https://velxio.dev/example/dfr-mq7-ppm), [трёхсветодиодного индикатора качества воздуха](https://velxio.dev/example/dfr-mq7-levels) и [сигнала тревоги при 200 ppm](https://velxio.dev/example/dfr-mq7-alarm).
- **Аналоговый набор pH.** [Индикация](https://velxio.dev/example/dfr-ph-read), [контроль диапазона для аквариума](https://velxio.dev/example/dfr-ph-guard), [стрелка тренда](https://velxio.dev/example/dfr-ph-trend) и [контроллер дозирования с двумя насосами](https://velxio.dev/example/dfr-ph-dosing), что является по-настоящему сложной задачей управления в двадцать строк.
- **Датчик влажности почвы.** [Полив по порогу](https://velxio.dev/example/dfr-soil-threshold), [калиброванный процент с гистограммой](https://velxio.dev/example/dfr-soil-percent), [автополив с гистерезисом](https://velxio.dev/example/dfr-soil-pump) и [вывод в милливольтах на ESP32](https://velxio.dev/example/dfr-soil-esp32).
- **Офлайн-распознавание речи DF2301Q.** Модуль, который слушает «привет, робот» без облака за спиной. В [светильнике с голосовым управлением](https://velxio.dev/example/unihiker-voice-light) вы вводите или выбираете фразу, и модуль реагирует так, как слышит её настоящий.

## HuskyLens — AI-камера, которая обучается

![DFRobot HuskyLens на холсте Velxio с экраном, разъёмом Gravity и кнопкой обучения](/blog/blog-shots/partners/dfrobot/huskylens.webp)

HuskyLens — это камера DFRobot с нейронной сетью на борту: она распознаёт лица, объекты, цвета и линии, и вы обучаете её, нажимая кнопку обучения. В Velxio она сохраняет этот характер. Вы подаёте ей сцены, она сообщает, что видит, через I2C или UART, а собственная библиотека Arduino от DFRobot работает с ней без изменений; оба [официальных примера DFRobot](https://velxio.dev/example/dfr-huskylens-official-i2c) работают как опубликованные. Галерея развивает это с помощью [приветствия с распознаванием лиц](https://velxio.dev/example/dfr-huskylens-greeter), [поворотного сервопривода, следящего за объектом](https://velxio.dev/example/dfr-huskylens-servo) и [сигнала управления для следования по линии](https://velxio.dev/example/dfr-huskylens-line), что составляет большую часть робота до того, как у вас появится робот.

## Работа с DFRobot

DFRobot поддержал эту работу и предоставил оборудование, а их культура документирования сделала многое из остального: у каждого модуля Gravity есть публичная вики-страница с описанным протоколом, а уроки UNIHIKER записаны шаг за шагом. Когда компания так тщательно документирует оборудование, «сделать симуляцию соответствующей документации» становится проверяемым утверждением, и их библиотеки, работающие без изменений, — это и есть проверка.

Мы хотим поблагодарить команду DFRobot за то, что они относятся к браузерному симулятору как к настоящему месту для жизни их оборудования. Для такой темы, как датчики, это важнее обычного: класс может откалибровать pH-контроллер без жидкостей на столе, а тот, кто решает, подходит ли C4001 для его проекта, может узнать это бесплатно.

Физическое оборудование находится на [dfrobot.com](https://www.dfrobot.com/?tracking=rzqVux), а вики, которой следуют эти примеры, — на [wiki.dfrobot.com](https://wiki.dfrobot.com/).

*Ссылки на магазин DFRobot на этой странице партнерские: если вы покупаете по ним, Velxio получает небольшую комиссию без дополнительных затрат для вас, и это помогает сохранять симулятор бесплатным.*

## Все примеры DFRobot в галерее

Каждая ссылка открывает проект, готовый к запуску.

**UNIHIKER M10** (платный план)

- [Системные часы на экране](https://velxio.dev/example/unihiker-system-time)
- [Приветствие на встроенном экране](https://velxio.dev/example/unihiker-hello-gui)
- [Мигание светодиодом на контакте 2](https://velxio.dev/example/unihiker-blink-p2)
- [Светофор на краевых контактах 0/1/2](https://velxio.dev/example/unihiker-traffic-light)
- [Кнопки A/B + зуммер](https://velxio.dev/example/unihiker-buttons-buzzer)
- [Цифровое пианино](https://velxio.dev/example/unihiker-digital-piano)
- [Мастер эмотиконов](https://velxio.dev/example/unihiker-emoticon-master)
- [Звёздное небо (касание экрана)](https://velxio.dev/example/unihiker-starry-sky)
- [Светильник с AI-голосовым управлением](https://velxio.dev/example/unihiker-voice-light)
- [Ультразвуковой дальномер](https://velxio.dev/example/unihiker-ultrasonic-range)
- [Управление сервоприводом](https://velxio.dev/example/unihiker-servo-control)
- [Монитор температуры и влажности](https://velxio.dev/example/unihiker-temp-humidity)
- [IoT-умный дом (SIoT)](https://velxio.dev/example/unihiker-iot-smart-home)

**HuskyLens**

- [Официальный пример I2C от DFRobot](https://velxio.dev/example/dfr-huskylens-official-i2c)
- [Официальный пример UTILITIES от DFRobot](https://velxio.dev/example/dfr-huskylens-official-utilities)
- [Чтение обнаруженного объекта (I2C)](https://velxio.dev/example/dfr-huskylens-track)
- [Приветствие с распознаванием лиц](https://velxio.dev/example/dfr-huskylens-greeter)
- [Поворотный сервопривод следует за объектом](https://velxio.dev/example/dfr-huskylens-servo)
- [Сигнал управления для следования по линии](https://velxio.dev/example/dfr-huskylens-line)
- [Управление экраном: алгоритмы, обучение, пользовательский текст](https://velxio.dev/example/dfr-huskylens-screen)
- [Фото и скриншоты на TF-карту](https://velxio.dev/example/dfr-huskylens-photo)
- [Режим UART (TX0/RX0)](https://velxio.dev/example/dfr-huskylens-uart)

**Датчики Gravity**

- [ЭКГ: график в последовательном плоттере](https://velxio.dev/example/dfr-ecg-plotter)
- [ЭКГ: измерение частоты сердечных сокращений](https://velxio.dev/example/dfr-ecg-bpm)
- [ЭКГ: светодиод, бьющийся в такт сердцу](https://velxio.dev/example/dfr-ecg-beat-led)
- [ЭКГ: сигнал тахикардии / брадикардии](https://velxio.dev/example/dfr-ecg-alarm)
- [C4001: присутствие mmWave (I2C)](https://velxio.dev/example/dfr-c4001-presence)
- [C4001: ночник с датчиком присутствия](https://velxio.dev/example/dfr-c4001-nightlight)
- [C4001: зоны расстояния](https://velxio.dev/example/dfr-c4001-zones)
- [C4001: приближение или удаление](https://velxio.dev/example/dfr-c4001-direction)
- [MQ7: чтение уровня CO](https://velxio.dev/example/dfr-mq7-read)
- [MQ7: калиброванный вывод в ppm](https://velxio.dev/example/dfr-mq7-ppm)
- [MQ7: трёхсветодиодный индикатор качества воздуха](https://velxio.dev/example/dfr-mq7-levels)
- [MQ7: сигнал CO при 200 ppm](https://velxio.dev/example/dfr-mq7-alarm)
- [pH: чтение значения pH](https://velxio.dev/example/dfr-ph-read)
- [pH: контроль диапазона для аквариума](https://velxio.dev/example/dfr-ph-guard)
- [pH: сглаженное показание со стрелкой тренда](https://velxio.dev/example/dfr-ph-trend)
- [pH: контроллер дозирования с двумя насосами](https://velxio.dev/example/dfr-ph-dosing)
- [Влажность почвы: порог полива](https://velxio.dev/example/dfr-soil-threshold)
- [Влажность почвы: калиброванный процент + гистограмма](https://velxio.dev/example/dfr-soil-percent)
- [Влажность почвы: автополив с гистерезисом](https://velxio.dev/example/dfr-soil-pump)
- [Влажность почвы: вывод в милливольтах на ESP32](https://velxio.dev/example/dfr-soil-esp32)

Распиновка и возможности UNIHIKER указаны в справочнике по плате: [UNIHIKER M10](https://velxio.dev/docs/boards/reference/unihiker-m10/).
