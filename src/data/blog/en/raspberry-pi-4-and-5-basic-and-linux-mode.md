---
author: Velxio
pubDatetime: 2026-10-07T16:41:51.978Z
title: "Raspberry Pi 4 and 5 in the browser: basic mode and Linux mode, step by step"
translationKey: raspberry-pi-4-and-5-basic-and-linux-mode
featured: true
draft: false
tags:
  - raspberry-pi
  - python
  - tutorial
  - linux
  - sensors
  - motors
ogImage: "/blog/blog-shots/features/raspberry-pi-modes/card-robot.webp"
description: "This tutorial builds two projects on an emulated Raspberry Pi in Velxio: a two-motor robot on a Raspberry Pi 5 in basic mode, and an I2C sensor rig on a Raspberry Pi 4 that moves from basic mode to Linux mode. It covers the wiring, the Python libraries that work in each mode, the Linux terminal, and the limits of both."
---

A Raspberry Pi in Velxio is a board on the canvas that runs a Python script against the circuit you wire around it. There is nothing to compile. You write the script, press Run, and one of two engines executes it:

- **Basic mode** runs the script on a Python interpreter inside your browser tab. It starts in a few seconds and it is the mode you will use most of the time.
- **Linux mode** boots a real Linux guest on Velxio's servers and connects it to the same circuit. You get a shell, the file system and the kernel's own device files for I2C, SPI, UART and GPIO. It takes about a minute to boot.

This article builds two projects, one per mode, and shows every click along the way. The first is a two-wheel robot drive on a Raspberry Pi 5. The second is a sensor rig on a Raspberry Pi 4 with three I2C devices. Both scripts use the libraries that ship with Raspberry Pi OS, so they run unchanged on a real board.

Before you start, two things about access. Anyone can place a Raspberry Pi on the canvas and wire a circuit around it. Running it needs a signed-in account: every free account gets three trial sessions of 15 minutes on the Raspberry Pi family, in either mode, and any paid plan removes the limit. The details are in the [What it costs](#what-it-costs) section near the end.

## Two ways to run the same script

| | Basic mode | Linux mode |
|---|---|---|
| Where the script runs | A Python interpreter in your browser tab | An Alpine Linux guest under QEMU on Velxio's servers |
| Start time | A few seconds | About a minute |
| GPIO | RPi.GPIO, gpiozero, Adafruit Blinka | The same, plus `/dev/gpiochip0` and the libgpiod tools |
| I2C, SPI, UART, 1-Wire | The real smbus2, spidev, pyserial and w1thermsensor over emulated device files | The same libraries over the kernel's real device nodes |
| A shell and a file system | No | Yes, in the Serial Monitor |
| Third-party packages | From a `requirements.txt` | From a `requirements.txt`, resolved offline before the guest boots |
| Best for | Almost everything | Shell tools, subprocesses, files, and anything a tutorial does from a terminal |

The engine is chosen for you. A script that asks for something only Linux can do, such as `subprocess`, is sent to Linux mode and a chip in the toolbar tells you why. You can also force Linux mode yourself, which is what the second project does.

## Project 1: a two-motor robot on a Raspberry Pi 5

The circuit is a classic differential drive: an L293D dual H-bridge takes six GPIO lines from the Pi and drives two DC motors from a separate 9 V battery. Two PWM lines set the speed of each wheel and two direction lines per wheel pick forward or reverse.

### Step 1: start a project on the Raspberry Pi 5

Open [velxio.dev/editor](https://velxio.dev/editor). The **Start a new project** dialog opens on its own. Scroll to the **Raspberry Pi** section and click the **Raspberry Pi 5** card. The Raspberry Pi 4B card works the same way: the two boards share the 40-pin header and the same libraries, so everything below applies to both.

![The Start a new project dialog with the Raspberry Pi section; the Raspberry Pi 5 card is highlighted](/blog/blog-shots/features/raspberry-pi-modes/a1-new-project.webp)

### Step 2: add the parts

Click the blue **Add** button at the right end of the toolbar. It opens the parts catalog.

![The toolbar with the Add button highlighted](/blog/blog-shots/features/raspberry-pi-modes/a2-add-button.webp)

Type a name in the search field and click the card to drop the part on the canvas. Add these four parts, one at a time:

1. **L293D (Dual H-Bridge Motor Driver)**
2. **DC Motor / Fan**
3. **DC Motor / Fan** again, for the second wheel
4. **9V Battery**

![The Add Component dialog with L293D typed in the search field and the L293D card highlighted](/blog/blog-shots/features/raspberry-pi-modes/a2-picker-l293d.webp)

Parts can be dragged anywhere on the canvas. Leaving the Pi at the bottom and the driver above its header keeps the wires short.

### Step 3: wire it

To draw a wire, click a pin, then click the pin at the other end. The pin names appear when you hover a part. This is the full list:

| From (Raspberry Pi 5) | To | Role |
|---|---|---|
| GPIO18 | L293D EN1 | Left motor speed (PWM) |
| GPIO23 | L293D IN1 | Left motor direction |
| GPIO24 | L293D IN2 | Left motor direction |
| GPIO25 | L293D EN2 | Right motor speed (PWM) |
| GPIO17 | L293D IN3 | Right motor direction |
| GPIO27 | L293D IN4 | Right motor direction |
| 5V | L293D VCC1 | Logic supply of the driver |
| GND | L293D GND | Common ground |

| From | To | Role |
|---|---|---|
| Battery + | L293D VCC2 | Motor supply |
| Battery - | L293D GND | Motor supply return |
| L293D OUT1, OUT2 | Left motor 1, 2 | Left motor |
| L293D OUT3, OUT4 | Right motor 1, 2 | Right motor |

![The wired robot: the Raspberry Pi 5 at the bottom, the L293D above its header, one DC motor on each side and the 9 V battery under the driver, with call-outs on the driver, the left motor, the battery and the header pins](/blog/blog-shots/features/raspberry-pi-modes/a3-robot-wiring.webp)

The battery matters. The L293D has two supplies: VCC1 feeds its logic from the Pi's 5 V pin, and VCC2 feeds the motors. If you leave VCC2 unconnected the motors stay still, exactly as on a bench.

### Step 4: the script

The file explorer on the left already holds a file called `script.py` with a short blink script. Keep that name. Basic mode runs the first `.py` file it finds, but Linux mode runs `script.py` specifically, so a project whose main file keeps that name works in both.

![The code editor with script.py selected in the file explorer](/blog/blog-shots/features/raspberry-pi-modes/a4-robot-code.webp)

Paste this script. The moves run in a loop, so the robot keeps moving while you look at it:

```python
import RPi.GPIO as GPIO
import time

# Mobile robot drive: Raspberry Pi 5 -> L293D -> two DC motors.
# Differential drive: LEFT motor on channel A, RIGHT motor on channel B.
# BCM pin numbering.

EN_LEFT  = 18   # PWM -> L293D EN1  (left motor speed)
IN1      = 23   # L293D IN1 (left direction)
IN2      = 24   # L293D IN2 (left direction)
EN_RIGHT = 25   # PWM -> L293D EN2  (right motor speed)
IN3      = 17   # L293D IN3 (right direction)
IN4      = 27   # L293D IN4 (right direction)

PWM_FREQ = 1000  # Hz

GPIO.setmode(GPIO.BCM)
GPIO.setwarnings(False)
for pin in (EN_LEFT, IN1, IN2, EN_RIGHT, IN3, IN4):
    GPIO.setup(pin, GPIO.OUT)

pwm_left = GPIO.PWM(EN_LEFT, PWM_FREQ)
pwm_right = GPIO.PWM(EN_RIGHT, PWM_FREQ)
pwm_left.start(0)
pwm_right.start(0)


def motor(speed, in_a, in_b, pwm):
    """Drive one motor. speed in -100..100; the sign selects the direction."""
    speed = max(-100, min(100, int(speed)))
    GPIO.output(in_a, speed >= 0)
    GPIO.output(in_b, speed < 0)
    pwm.ChangeDutyCycle(abs(speed))


def drive(left, right):
    """Set both wheels. Positive = forward, negative = reverse."""
    motor(left, IN1, IN2, pwm_left)
    motor(right, IN3, IN4, pwm_right)


def stop():
    drive(0, 0)


MOVES = [
    ("forward", 60, 60, 3),
    ("turn left (right wheel faster)", 20, 60, 2),
    ("turn right (left wheel faster)", 60, 20, 2),
    ("reverse", -50, -50, 3),
    ("stop", 0, 0, 1),
]

try:
    while True:
        for name, left, right, seconds in MOVES:
            print(f"Robot: {name}")
            drive(left, right)
            time.sleep(seconds)
except KeyboardInterrupt:
    pass
finally:
    stop()
    pwm_left.stop()
    pwm_right.stop()
    GPIO.cleanup()
```

Nothing in it is specific to Velxio. `RPi.GPIO`, BCM numbering and `GPIO.PWM` are what a Raspberry Pi tutorial would use.

### Step 5: run it

On the toolbar, click the green triangle to run the project. The Serial Monitor opens at the bottom and reports what the engine is doing: it loads the Python runtime, installs the GPIO library, and prints a line like `[Velxio] ready in 6068 ms` followed by the name of the script it is running. From then on, every `print()` in the script lands there.

![The toolbar with the Run button highlighted](/blog/blog-shots/features/raspberry-pi-modes/a5-run-button.webp)

On the canvas, each motor shows a curved arrow for its direction and a label with its speed in rpm. During the "turn left" move the right wheel spins faster than the left one, and during "reverse" both arrows flip. The red square next to the Run button stops the script.

![The robot running in basic mode: both motors show a direction arrow and an rpm label, and the Serial Monitor shows the ready line and the Robot: forward and turn left messages](/blog/blog-shots/features/raspberry-pi-modes/a5-robot-running.webp)

That is basic mode in full. The script runs in your tab, the pins reach the canvas directly, and the whole loop from Run to a spinning motor takes seconds.

## Project 2: an I2C sensor rig on a Raspberry Pi 4, then Linux mode

The second project puts three I2C devices on the header bus and uses the real `smbus2` to talk to them: an ADS1115 analog-to-digital converter with two potentiometers, an SHT31 temperature and humidity sensor, and an SSD1306 OLED. A button and an LED on plain GPIO complete it. The same circuit works on a Raspberry Pi 5 without changing a wire or a line: the header is the same.

The ADS1115 is there for a reason that catches many people: a Raspberry Pi has no analog input. A potentiometer wired straight to a GPIO only ever reads high or low, on the real board and in Velxio, so the knobs go through the ADC.

### The circuit

Start a new project on the **Raspberry Pi 4B** card and add these parts from the catalog:

- **Grove - 4 Channel 16-bit ADC (ADS1115)**
- **Potentiometer**, twice
- **Grove - Temperature&Humidity Sensor (SHT31)**
- **SSD1306 OLED (I2C, 4-pin)**
- **LED**, **Resistor 220 Ω** and **Pushbutton**

Then wire them. All three I2C devices share GPIO2 (SDA) and GPIO3 (SCL):

| From (Raspberry Pi 4) | To |
|---|---|
| GPIO2 (SDA) | SDA of the ADS1115, the SHT31 and the OLED |
| GPIO3 (SCL) | SCL of the ADS1115, the SHT31 and the OLED |
| 3V3 | VCC of the ADS1115, the SHT31, the OLED and both potentiometers |
| GND | GND of the ADS1115, the SHT31, the OLED and both potentiometers |
| GPIO17 | LED anode; LED cathode to 220 Ω, then GND |
| GPIO24 | Pushbutton; the other side of the button to GND |

| From | To |
|---|---|
| Potentiometer 1 SIG | ADS1115 A0 |
| Potentiometer 2 SIG | ADS1115 A1 |

![The wired sensor rig: the Raspberry Pi 4 at the bottom, the ADS1115 with two potentiometers, the OLED and the SHT31 above it, and the LED and button to the right, with call-outs on the I2C pins and on each device](/blog/blog-shots/features/raspberry-pi-modes/b1-rig-wiring.webp)

### The script

Save this as `script.py`. It first asks each of the three addresses whether anyone answers, then loops: two ADC channels, temperature and humidity, the button state on the LED, and the readings on the OLED through `luma.oled`.

```python
"""Sensor rig check for a Raspberry Pi 4.

Probes the three I2C devices, then loops: two knobs through the ADS1115,
temperature and humidity from the SHT31, the readings on the OLED, and a
button that lights the LED. Everything here is what Raspberry Pi OS ships:
smbus2 for the bus, gpiozero for the LED and the button, luma.oled for
the display.

Wiring, on the 40-pin header:
    I2C   : ADS1115, SHT31 and OLED on GPIO2 (SDA) and GPIO3 (SCL), 3V3, GND
    ADC   : one potentiometer on ADS1115 A0, another on A1
    GPIO  : LED through 220 ohm on GPIO17, button between GPIO24 and GND
"""
import time

import smbus2
from gpiozero import LED, Button
from luma.core.interface.serial import i2c
from luma.core.render import canvas
from luma.oled.device import ssd1306

ADS1115, SHT31, OLED = 0x48, 0x44, 0x3C
NAMES = {ADS1115: "ADS1115", SHT31: "SHT31", OLED: "SSD1306 OLED"}

bus = smbus2.SMBus(1)
led = LED(17)
button = Button(24, pull_up=True)


def present(address):
    """True when a device acknowledges its address on bus 1."""
    try:
        bus.write_quick(address)
        return True
    except OSError:
        return False


def read_ads1115(channel):
    """One single-shot conversion, +/-4.096 V range, 128 samples per second."""
    mux = 0x4000 + (channel << 12)
    config = 0x8000 | mux | 0x0200 | 0x0100 | 0x0080 | 0x0003
    bus.write_i2c_block_data(ADS1115, 0x01, [config >> 8, config & 0xFF])
    time.sleep(0.01)
    hi, lo = bus.read_i2c_block_data(ADS1115, 0x00, 2)
    raw = (hi << 8) | lo
    if raw & 0x8000:
        raw -= 0x10000
    return raw, raw * 4.096 / 32768


def read_sht31():
    """Single shot, high repeatability, no clock stretching (command 0x2400)."""
    bus.i2c_rdwr(smbus2.i2c_msg.write(SHT31, [0x24, 0x00]))
    time.sleep(0.02)
    reply = smbus2.i2c_msg.read(SHT31, 6)
    bus.i2c_rdwr(reply)
    d = list(reply)
    temperature = -45 + 175 * ((d[0] << 8) | d[1]) / 65535
    humidity = 100 * ((d[3] << 8) | d[4]) / 65535
    return temperature, humidity


print("I2C bus 1:")
for address, name in NAMES.items():
    print(f"  0x{address:02X}  {name}: {'found' if present(address) else 'missing'}")
print()

oled = ssd1306(i2c(port=1, address=OLED))

while True:
    raw0, v0 = read_ads1115(0)
    raw1, v1 = read_ads1115(1)
    temperature, humidity = read_sht31()
    led.value = button.is_pressed
    print(f"A0 {v0:5.3f} V   A1 {v1:5.3f} V   {temperature:4.1f} C  {humidity:3.0f} %RH"
          + ("   button pressed" if button.is_pressed else ""))
    with canvas(oled) as draw:
        draw.text((0, 0), f"A0 {v0:5.3f} V", fill="white")
        draw.text((0, 14), f"A1 {v1:5.3f} V", fill="white")
        draw.text((0, 30), f"{temperature:4.1f} C  {humidity:3.0f} %RH", fill="white")
        draw.text((0, 48), "button " + ("down" if button.is_pressed else "up"), fill="white")
    time.sleep(2)
```

Three details are worth a look. The ADS1115 is read register by register, the way its datasheet describes a single-shot conversion. The SHT31 is read with `i2c_rdwr` because its measurement command is two bytes with no register address, which plain SMBus calls cannot express. And `luma.oled` is the same display library that Raspberry Pi tutorials install with pip; here it is preinstalled, like `smbus2` and `gpiozero`.

### Run it in basic mode first

Press Run. The probe finds the three chips, the loop prints the readings, and the OLED shows them. Turn a potentiometer and the A0 or A1 voltage follows; click the SHT31 and you can set the temperature and humidity it reports; hold the pushbutton and the LED lights.

![The sensor rig running in basic mode: the OLED shows the two voltages, the temperature and humidity and the button state, and the Serial Monitor shows the readings](/blog/blog-shots/features/raspberry-pi-modes/b2-rig-instant.webp)

Everything so far ran in the browser. The next steps run the very same project on a Linux machine.

### Switch to Linux mode

1. If the Serial Monitor is not open, click **Serial** on the toolbar.
2. In the Serial Monitor's title bar, on the right, click **Linux terminal**.

![The Serial Monitor title bar with the Linux terminal button highlighted](/blog/blog-shots/features/raspberry-pi-modes/b3-linux-button.webp)

3. A dialog called **Advanced Linux mode** explains what is about to happen: the project restarts, booting takes about a minute, and everything runs slower than in the browser. Click **Start Linux mode**.

![The Advanced Linux mode dialog with the Start Linux mode button highlighted](/blog/blog-shots/features/raspberry-pi-modes/b4-linux-dialog.webp)

The guest boots in the Serial Monitor, which has become a real terminal. While it boots, the chip next to the board selector in the toolbar reads **Linux**, and its tooltip says that Linux mode is on for this project.

![The toolbar with the engine chip reading Linux highlighted](/blog/blog-shots/features/raspberry-pi-modes/b5-linux-booted.webp)

When the prompt appears, Velxio copies `script.py` into the guest's home directory and starts it. On a quiet server the prompt shows up after about 20 seconds and the first readings about a minute after you clicked the button. The output is the same as before, and the OLED is driven by the same `luma.oled` call, now from inside the guest through the kernel's `/dev/i2c-1`.

![The sensor rig in Linux mode: the terminal shows the three devices found and the readings, and the OLED shows the same values](/blog/blog-shots/features/raspberry-pi-modes/b6-linux-script.webp)

### Use the shell

This is what Linux mode is for. Click inside the terminal, press Ctrl+C to stop the script, and you are at a root prompt on an Alpine Linux system. A few lines to try:

```bash
cat /etc/os-release | head -2
ls /dev/i2c* /dev/spidev* /dev/gpiochip*
gpioset gpiochip0 17=1
ls -la /home/pi
```

The second line lists the header buses as device nodes: `/dev/i2c-0`, `/dev/i2c-1`, `/dev/spidev0.0`, `/dev/spidev0.1` and `/dev/gpiochip0`. They answer the same system calls as on a Raspberry Pi, so a library that opens them itself, a C program, or your own `ioctl` code talks to the parts on the canvas.

The third line is the modern way to drive a pin from the shell, with the libgpiod tools that Raspberry Pi OS Bookworm ships. The moment you press Enter, the LED on the canvas lights. The guest has libgpiod version 1, so the chip is a positional argument, as written above, and the version 2 spelling with `--chip` is not understood.

![The Linux shell after the script was interrupted: the gpioset command is highlighted, the LED on the canvas is lit, and the Exit Linux terminal button is highlighted](/blog/blog-shots/features/raspberry-pi-modes/b7-linux-shell.webp)

To run the script again by hand, type `python3 script.py`. To go back to the browser engine, click **Exit Linux terminal** in the same title bar. The choice is not saved with the project: reopen it tomorrow and Run goes back to basic mode.

![The Serial Monitor title bar in Linux mode with the Exit Linux terminal button highlighted](/blog/blog-shots/features/raspberry-pi-modes/b8-exit-linux.webp)

## What works in each mode

The table below is the short version of the [Raspberry Pi page in the documentation](https://velxio.dev/docs/boards/raspberry-pi/), which was measured part by part against the live product.

| Module | Basic mode | Linux mode |
|---|---|---|
| `RPi.GPIO`, `gpiozero` | Preinstalled | Preinstalled |
| `smbus2`, `spidev` | Preinstalled, the real libraries | Preinstalled, the real libraries over the kernel nodes |
| `serial` (pyserial) | The Pi UART paths only | The real pyserial on a real tty, `/dev/serial0` |
| `w1thermsensor`, the 1-Wire sysfs tree | Preinstalled | Through `requirements.txt`; the sysfs tree is there |
| `luma.oled`, `RPLCD`, `ST7789`, Adafruit Blinka | Preinstalled | Preinstalled |
| `gpiod` and the `gpio*` tools | No character device in the browser | Preinstalled |
| `cv2` (OpenCV) | Yes | No build for the guest |
| `picamera2` | Yes, over your webcam | No; use `rpicam-jpeg` and its siblings |
| `requests`, `urllib` | Through an egress proxy with an allowlist | No network inside the guest |
| Anything else on PyPI | Through `requirements.txt` | Through `requirements.txt`, when PyPI has a musl aarch64 wheel |

What neither mode does, so you do not spend a trial session finding out:

- **Analog input on a GPIO.** The Pi has no ADC. Put an ADS1115 or an MCP3008 between the sensor and the board, as in the second project.
- **`pigpio`.** It maps the peripheral registers through `/dev/gpiomem`, and nothing here provides that mapping. Use RPi.GPIO, gpiozero or, in Linux mode, libgpiod.
- **`apt`, `raspi-config`, a desktop.** The guest is Alpine Linux, not Raspberry Pi OS. Python 3 and pip are there; the package manager and the Pi firmware tools are not.
- **Network from inside the guest.** Nothing in the guest can reach the internet or PyPI. Packages listed in `requirements.txt` are resolved before the boot and are importable at the prompt.
- **Large machine-learning stacks.** PyTorch and TensorFlow are refused with an explanation.

Two habits save time. Name the main file `script.py`, so that both modes run the same file. And put third-party packages in a `requirements.txt` next to it: when a script imports a package that is missing, the run console offers the line and a button writes it for you.

## What it costs

Anyone can wire a Raspberry Pi circuit without an account. Running it is gated:

- A **free account** gets three trial sessions of 15 minutes on the Raspberry Pi family. A session opens when you press Run, in either mode, and every run until it ends is free. Signed out, the toolbar shows a chip that invites you to sign in before the first run.
- Any **paid plan** removes the limit. The cheapest, No AI, is 4 USD a month or 36 USD a year and includes the Raspberry Pi and STM32 boards with unlimited run time; Maker and Pro include them too. Current prices are on the [pricing page](https://velxio.dev/pricing).

![The toolbar as a signed-out visitor sees it, with the Free trial, sign in chip highlighted](/blog/blog-shots/features/raspberry-pi-modes/a6-trial-chip.webp)

Trial sessions are the same on both engines, so a script that only needs basic mode should stay there: it starts in seconds instead of a minute, and the Linux guest is for what only Linux can do.

## Where to go next

- Gallery examples for the Pi: [a button and an LED on a Pi 4](https://velxio.dev/example/pi4-button-led), [a PIR motion alarm on a Pi 5](https://velxio.dev/example/pi5-pir-motion-alarm), [an MPU6050 over smbus2](https://velxio.dev/example/pi4-mpu6050-smbus2), and [every bus at once on a Pi 4](https://velxio.dev/example/pi4-all-buses-dashboard).
- The documentation: the [Raspberry Pi family page](https://velxio.dev/docs/boards/raspberry-pi/) with the full compatibility tables, and the pinouts of the [Raspberry Pi 4](https://velxio.dev/docs/boards/reference/raspberry-pi-4/) and the [Raspberry Pi 5](https://velxio.dev/docs/boards/reference/raspberry-pi-5/).

## Summary

Two projects, two engines. The robot drive ran in basic mode on a Raspberry Pi 5, from an empty canvas to spinning motors in a few minutes, with unmodified `RPi.GPIO` code. The sensor rig ran first in basic mode on a Raspberry Pi 4, then in Linux mode, where the same script talked to the ADS1115, the SHT31 and the OLED through the kernel's `/dev/i2c-1`, and a `gpioset` command typed at the prompt lit an LED on the canvas. Basic mode covers most of what a Raspberry Pi tutorial asks for; Linux mode is there for the terminal, the files and the system tools, at the price of a minute's boot.
