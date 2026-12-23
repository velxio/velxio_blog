---
author: Velxio
pubDatetime: 2026-06-15T05:02:48Z
title: "Демонстрация нескольких протоколов на Pico: Serial, I2C, SPI и ADC на RP2040"
translationKey: example-pico-multi-protocol
featured: false
draft: false
tags:
  - raspberry-pi-pico
  - rp2040
  - i2c
  - spi
  - adc
  - serial
  - multi-protocol
  - arduino
description: "Подробное руководство по работе с Serial, I2C, SPI и ADC на Raspberry Pi Pico с использованием симулятора Velxio. Включает обзор схемы, анализ кода и советы по отладке."
ogImage: "/blog/blog-shots/examples/pico-multi-protocol/circuit-2026-12.webp"
---
## Введение

Добро пожаловать в **Демонстрацию нескольких протоколов на Pico**! В этом руководстве мы рассмотрим, как использовать Raspberry Pi Pico (RP2040) для одновременной работы с несколькими протоколами: **Serial**, **I2C**, **SPI** и **ADC**. Это продвинутый пример, объединяющий несколько ключевых навыков разработки встраиваемых систем. Мы соберем схему в симуляторе Velxio, напишем код и разберем каждый шаг.

![Схема pico-multi-protocol на холсте симулятора Velxio](/blog/blog-shots/examples/pico-multi-protocol/circuit-2026-12.webp)

## Обзор схемы

Рассмотрим компоненты и соединения. Схема использует Raspberry Pi Pico, несколько периферийных устройств и одну перемычку:

- **Модуль часов DS3231 (rtc1)**: Часы реального времени (RTC) с интерфейсом I2C и адресом **0x68**. SDA подключен к **GP4** (синий провод), а SCL к **GP5** (оранжевый провод). VCC подключен к 3V3, а GND к GND.
- **EEPROM 24C01 (eeprom1)**: Микросхема памяти I2C на 128 байт с адресом **0x50**. Она подключена к тем же двум линиям, что и часы: SDA к GP4, SCL к GP5. VCC подключен к 3V3, а GND к GND. Адресные выводы A0, A1 и A2 подключены к GND, что задает адрес 0x50. WP (защита от записи) тоже подключен к GND, поэтому запись разрешена.
- **Потенциометр (pot-adc)**: Сигнальный вывод (SIG) подключен к **A0** (GP26) фиолетовым проводом. VCC подключен к 3V3, а GND к GND.
- **Зеленый светодиод (led-gpio)**: Анод (A) подключен к **GP25** через резистор 220 Ом: зеленый провод идет от GP25 к резистору, а красный от резистора к аноду. К GP25 подключен и встроенный светодиод Pico; на холсте провод от этого вывода начинается у разъема USB. Катод (C) подключен к GND.
- **Перемычка для loopback**: Короткий оранжевый провод соединяет **GP19** (MOSI) с **GP16** (MISO), поэтому порт SPI читает то, что сам отправил.

Все компоненты подключены к общей земле (черные провода). Часы, EEPROM и потенциометр питаются от вывода 3V3 (красные провода). Соединения просты: для I2C0 (GP4 и GP5) и SPI0 (GP16 и GP19) используются стандартные выводы Pico, поэтому указывать их в коде не нужно.

## Разбор кода

Код написан на Arduino C++ и использует библиотеки `Wire` и `SPI`. Разберем его по частям.

### Setup

```cpp
// Raspberry Pi Pico — Multi-Protocol Demo
// Tests Serial, I2C, SPI, and ADC all together

#include <Wire.h>
#include <SPI.h>

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.begin(115200);
  delay(500);

  Serial.println("==============================");
  Serial.println(" Pico Multi-Protocol Demo");
  Serial.println("==============================");
  Serial.println();
```

Начинаем с инициализации встроенного светодиода и последовательного порта на скорости **115200 бод**. Задержка дает время для подключения монитора порта.

### 1. Сканер I2C

```cpp
  // ── 1. I2C Scanner ──
  Wire.begin();
  Serial.println("[I2C] Scanning bus...");
  int found = 0;
  for (byte addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {
      found++;
      Serial.print("  Found device at 0x");
      if (addr < 16) Serial.print('0');
      Serial.println(addr, HEX);
    }
  }
  Serial.print("  Total devices: ");
  Serial.println(found);
  Serial.println();
```

Этот код сканирует все возможные адреса I2C (1-126) и сообщает о тех, которые подтвердили связь. В этой схеме таких устройств два: **0x50** (EEPROM) и **0x68** (RTC). EEPROM в Velxio сделана как пользовательский чип, и для его компиляции нужно войти в аккаунт: без аккаунта сканер найдет только часы по адресу 0x68, а тест EEPROM не выведет результат.

### 2. Чтение/запись EEPROM по I2C

```cpp
  // ── 2. I2C EEPROM R/W ──
  Serial.println("[I2C] EEPROM test at 0x50...");
  Wire.beginTransmission(0x50);
  Wire.write(0x00);  // register 0
  Wire.write(0x42);  // data
  Wire.endTransmission();
  delay(5);

  Wire.beginTransmission(0x50);
  Wire.write(0x00);
  Wire.endTransmission();
  Wire.requestFrom(0x50, 1);
  if (Wire.available()) {
    byte val = Wire.read();
    Serial.print("  Wrote 0x42, Read 0x");
    Serial.print(val, HEX);
    Serial.println(val == 0x42 ? " — OK" : " — FAIL");
  }
  Serial.println();
```

Мы записываем значение **0x42** в регистр 0 EEPROM по адресу **0x50**, затем читаем его обратно для проверки. Если оба значения совпадают, строка заканчивается на **OK**. Это тестирует базовую операцию чтения/записи по I2C.

### 3. RTC по I2C

```cpp
  // ── 3. I2C RTC ──
  Serial.println("[I2C] Reading RTC at 0x68...");
  Wire.beginTransmission(0x68);
  Wire.write(0x00);
  Wire.endTransmission();
  Wire.requestFrom(0x68, 3);
  if (Wire.available() >= 3) {
    byte sec = ((Wire.read() & 0x7F) >> 4) * 10 + (Wire.read() & 0x0F);
    byte min2 = Wire.read();
    (void)sec;
    (void)min2;
    Serial.println("  RTC responded OK");
  }
  Serial.println();
```

Здесь мы читаем регистры времени микросхемы DS3231 по адресу **0x68**. Код читает три байта (секунды, минуты, часы), но только проверяет, ответило ли устройство: значения отбрасываются, а время не выводится.

### 4. SPI Loopback

```cpp
  // ── 4. SPI Loopback ──
  Serial.println("[SPI] Loopback test...");
  SPI.begin();
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE0));
  byte tx = 0xAB;
  byte rx = SPI.transfer(tx);
  Serial.print("  TX: 0x");
  Serial.print(tx, HEX);
  Serial.print("  RX: 0x");
  Serial.println(rx, HEX);
  SPI.endTransaction();
  Serial.println();
```

Это простой тест SPI loopback: отправляется **0xAB** и читается полученное значение. Короткий оранжевый провод соединяет MOSI (GP19) с MISO (GP16), поэтому байт возвращается без изменений, и монитор порта показывает `TX: 0xAB  RX: 0xAB`. Это тестирует аппаратное обеспечение SPI.

### 5. ADC

```cpp
  // ── 5. ADC ──
  Serial.println("[ADC] Reading analog channels...");
  analogReadResolution(12);
  int a0 = analogRead(A0);
  Serial.print("  A0 (GP26): ");
  Serial.println(a0);
  Serial.println();
```

Мы устанавливаем разрешение АЦП на **12 бит** и читаем значение с **A0** (GP26). Измеряется напряжение с движка потенциометра, что дает значение от 0 до 4095. Сначала ручка стоит в крайнем нижнем положении, поэтому при первом запуске выводится 0. Поверните ее во время симуляции, затем остановите симуляцию и запустите ее снова, чтобы увидеть другое значение: программа читает его только один раз, в `setup()`.

### 6. Мигание GPIO

```cpp
  // ── 6. GPIO ──
  Serial.println("[GPIO] Blinking LED...");
  for (int i = 0; i < 3; i++) {
    digitalWrite(LED_BUILTIN, HIGH);
    delay(200);
    digitalWrite(LED_BUILTIN, LOW);
    delay(200);
  }
  Serial.println("  3 blinks done");
  Serial.println();

  Serial.println("=== All protocol tests complete ===");
}
```

В конце мы трижды мигаем встроенным светодиодом, чтобы показать завершение настройки. Зеленый светодиод подключен к тому же выводу GP25 и мигает вместе с ним.

### Loop

```cpp
void loop() {
  // Heartbeat
  static unsigned long last = 0;
  if (millis() - last >= 3000) {
    last = millis();
    Serial.print("[Heartbeat] ");
    Serial.print(millis() / 1000);
    Serial.println("s");
  }
}
```

Цикл выводит сообщение пульса каждые **3 секунды**, показывая, что программа все еще работает.

## Ключевые концепции

- **Интеграция нескольких протоколов**: Объединение Serial, I2C, SPI и ADC в одном скетче учит управлять несколькими периферийными устройствами без конфликтов.
- **Адресация I2C**: Понимание того, как сканировать и общаться с устройствами по конкретным адресам.
- **Настройка SPI**: Установка тактовой частоты, порядка битов и режима.
- **Разрешение АЦП**: Использование `analogReadResolution()` для получения более высокой точности.
- **Отладка через Serial**: Использование монитора порта для вывода данных в реальном времени.

## Частые ошибки и советы по отладке

- **Подтягивающие резисторы I2C**: В реальной схеме линиям SDA и SCL нужны подтягивающие резисторы, а внутренние подтяжки Pico слабые. На модулях DS3231 такие резисторы уже есть, а у отдельной микросхемы 24C01 их нет. Если такого модуля на шине нет, подключите каждую линию к 3,3 В через резистор около 4,7 кОм. В Velxio шина работает и без этих резисторов на схеме.
- **SPI loopback**: Если RX не равен 0xAB, проверьте провод между GP19 (MOSI) и GP16 (MISO). Без него симулятор читает 0xFF, а на реальной плате значение ничего не означает.
- **Шум АЦП**: Потенциометры могут быть шумными; добавление конденсатора между движком и землей помогает.
- **Несоответствие скорости Serial**: Убедитесь, что ваш монитор порта настроен на **115200 бод**.
- **Внешний светодиод на реальной плате Pico**: На реальной плате Pico вывода GP25 нет в рядах контактов: он управляет только встроенным светодиодом. На макетной плате подключите зеленый светодиод к свободному выводу, например GP15, и укажите в коде этот номер вместо `LED_BUILTIN`.

## Предлагаемые расширения

- Добавьте внешний датчик I2C (например, температуры/влажности) и выводите его показания.
- Используйте SPI для управления OLED-дисплеем.
- Реализуйте простой регистратор данных, который читает АЦП и сохраняет значения в EEPROM.
- Добавьте кнопку для переключения режимов тестирования.

## Попробуйте сами!

Готовы экспериментировать? Откройте живой пример в Velxio и запустите симуляцию. Вы можете изменять код, добавлять компоненты и видеть результаты мгновенно.

[Запустить демонстрацию нескольких протоколов на Pico в Velxio](https://velxio.dev/examples/pico-multi-protocol)

![Панель инструментов редактора Velxio с кнопками компиляции и запуска](/blog/blog-shots/static/editor-toolbar.webp)

![Панель инструментов холста Velxio над окном симуляции](/blog/blog-shots/static/canvas-toolbar.webp)

![Модальное окно выбора компонентов Velxio с просмотром деталей по категориям](/blog/blog-shots/static/component-picker.webp)

Удачного программирования!
