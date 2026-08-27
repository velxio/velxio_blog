---
author: Velxio
pubDatetime: 2026-08-27T12:00:00Z
title: "Trae tu propio WiFi: puntos de acceso personalizados, captura de paquetes y tu red local"
translationKey: custom-wifi-access-points
featured: true
draft: false
tags:
  - anuncio
  - wifi
  - esp32
  - iot
  - pro
description: "Velxio Maker ahora te permite poner tus propias redes WiFi en el aire simulado: nombra el SSID, elige el canal, activa o desactiva internet. Abre el panel WiFi para ver cada red, descarga un PCAP para Wireshark y empareja una puerta de enlace local para que la placa simulada alcance tu LAN real."
ogImage: "/blog/blog-shots/features/custom-wifi/panel.webp"
---

Un ESP32 simulado en Velxio siempre ha tenido WiFi funcional: se une a una red
integrada, obtiene una IP y llega a internet, ejecutando la pila WiFi real.
Lo único que no podías hacer era decirle **a cuál** red unirse. Hoy ya puedes:
con un plan Maker, colocas una parte de **Punto de Acceso WiFi** en el lienzo y
la radio emulada transmite *tu* SSID.

![La parte de Punto de Acceso WiFi en el lienzo junto a un ESP32, transmitiendo HomeNet en el canal 6](/blog/blog-shots/features/custom-wifi/access-point.webp)

## Tu SSID, tu canal, tus reglas

Esta parte es la primera del catálogo sin pines: no es un componente eléctrico,
es espacio aéreo. Dale un nombre, un canal y una intensidad de señal, y tu
sketch se conecta a la red que realmente nombra:

```cpp
WiFi.begin("HomeNet", "");   // el SSID en tu parte de Punto de Acceso
```

![Monitor serie: el escaneo solo lista HomeNet, luego la placa se conecta y obtiene una IP](/blog/blog-shots/features/custom-wifi/serial.webp)

Sin reescrituras, sin redes de demostración. El SSID que escribes es el SSID que
existe. Y como el lienzo define el espacio aéreo, un escaneo ve exactamente lo
que pones ahí: añade varios puntos de acceso para construir y probar una
interfaz de selección de red, cada uno con su propio canal e intensidad, y el
escaneo incluso varía unos pocos dB entre pasadas, como haría uno real.

Hay dos interruptores que merece la pena conocer:

- **Internet** — apágalo y la red queda aislada: la placa se asocia y obtiene
  una concesión DHCP, pero nada sale hacia fuera. Ese es el escenario de
  aprovisionamiento / portal cautivo, comprobable en el simulador por primera
  vez.
- **Contraseña** — se guarda con la parte y se muestra en su tarjeta. Los
  sketches que pasan una contraseña se conectan sin problema.

En cuanto tu proyecto tiene una parte de punto de acceso, las redes de
demostración integradas se silencian: el lienzo es ahora todo el espectro.

## El panel WiFi y una captura de paquetes real

El icono de WiFi en la barra de herramientas ahora es un botón dividido. El
icono en sí mantiene su acción de un clic: con una IP abre el servidor web de
la placa. El pequeño indicador junto a él abre el nuevo **panel WiFi**:

![El panel WiFi: redes en el aire con canal y señal, la asociación e IP de la placa, un botón de Descargar PCAP y el emparejamiento de la puerta de enlace local](/blog/blog-shots/features/custom-wifi/panel.webp)

Muestra las redes actualmente en el aire, a cuál se ha unido la placa y su IP,
y — la parte que todo desarrollador embebido buscará — **Descargar PCAP**. Eso
te entrega el tráfico 802.11 de la ejecución como un archivo de captura que
Wireshark abre directamente: el handshake de asociación, DHCP, DNS, el TCP que
tu sketch realizó, con marcas de tiempo simuladas. Nada se sube; el archivo se
genera en tu navegador. La próxima vez que una conexión "simplemente no
funcione", podrás ver exactamente dónde se detuvo en lugar de adivinar con
`Serial.println`.

## Alcanza tu propia red

La placa simulada llega a internet a través de la puerta de enlace en la nube
de Velxio por defecto — pero no a tu red local. La nueva **puerta de enlace de
red local** elimina ese límite: un pequeño programa que ejecutas en tu propia
máquina ([velxiogw](https://github.com/velxio/velxiogw), código fuente público,
binarios gratuitos), emparejado desde el panel WiFi con un código de un solo
uso. Desde la siguiente ejecución, el tráfico de la placa sale desde *tu*
máquina — tu broker MQTT, tu Home Assistant, la API que estás desarrollando en
`localhost`, todo alcanzable desde el sketch, y la propia máquina direccionable
como `host.velxio.internal`.

En la aplicación de escritorio de Velxio ni siquiera necesitas eso: la
simulación ya se ejecuta en tu máquina, así que la placa está en tu red por
construcción.

## Pruébalo

Abre el ejemplo **Conéctate a tu propia red WiFi** — viene con el punto de
acceso ya colocado — o busca "Punto de Acceso WiFi" en el selector de partes.
Los detalles completos están en la [guía de WiFi para ESP32](https://velxio.dev/docs/wifi-iot/esp32-wifi/)
y en el [tutorial de la puerta de enlace local](https://velxio.dev/docs/wifi-iot/local-gateway/).

Los puntos de acceso personalizados y la puerta de enlace local son funciones
del plan Maker; el panel WiFi y la exportación PCAP son gratuitos para todos.
