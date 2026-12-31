<div align="center">

<img src="docs/assets/logo-256.png" alt="DeskStats logo" width="112" height="112">

# DeskStats

[English](README.md) · [简体中文](translations/README.zh-CN.md) · [Русский](translations/README.ru.md) · [Español](translations/README.es.md) · [Français](translations/README.fr.md)

**Free system monitor widgets for Windows and macOS (Apple Silicon).**
**CPU, GPU, memory, temperatures, network and storage, floating on your desktop or docked in a sidebar.**

[![Download for Windows](https://img.shields.io/badge/Download-Windows%2010%20%7C%2011-3d8bff?style=for-the-badge&logo=windows11&logoColor=white)](https://deskstats.app/downloads/DeskStats-Setup-1.0.56.exe)
&nbsp;
[![Download for Mac](https://img.shields.io/badge/Download-Mac%20(Apple%20Silicon)-e8f1ff?style=for-the-badge&logo=apple&logoColor=black)](https://deskstats.app/downloads/DeskStats-1.0.44-arm64.dmg)
&nbsp;
[![Website](https://img.shields.io/badge/Website-deskstats.app-1c1c20?style=for-the-badge)](https://deskstats.app/)

![Windows](https://img.shields.io/badge/Windows-10%20%7C%2011-0b1020?style=flat-square&logo=windows&logoColor=white)
![macOS](https://img.shields.io/badge/macOS-11%2B%20Apple%20Silicon-0b1020?style=flat-square&logo=apple&logoColor=white)
![Chips](https://img.shields.io/badge/M1%20%7C%20M2%20%7C%20M3%20%7C%20M4%20%7C%20M5-supported-3d8bff?style=flat-square)

<br>

<img src="docs/assets/banner.jpg" alt="DeskStats widgets on a Windows desktop: CPU, GPU, memory and sensors" width="100%">

</div>

## What is DeskStats?

DeskStats is a modern hardware monitor for **Windows** and **macOS**. It reads your CPU, GPU,
memory, drives, network and temperature sensors, and shows them as clean, glass-style widgets
that you can

- **float anywhere** on any monitor, or
- **dock into a sidebar** on the edge of the screen. Switch between the two in one click.

| | Windows | macOS |
|---|---|---|
| **Supported systems** | Windows 10 (2004+) and Windows 11, 64-bit | macOS 11 Big Sur or later |
| **Hardware** | Intel, AMD, NVIDIA, Intel Arc, laptops and desktops | Apple Silicon: M1, M2, M3, M4, M5 (all Pro/Max/Ultra variants) |
| **Lives in** | System tray | Menu bar |
| **Sensors via** | LibreHardwareMonitor + PawnIO driver | macmon (no sudo, no kernel extension) |
| **Download** | [Windows installer (.exe)](https://deskstats.app/downloads/DeskStats-Setup-1.0.56.exe) | [Mac disk image (.dmg)](https://deskstats.app/downloads/DeskStats-1.0.44-arm64.dmg) |

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/assets/shot-widgets-sm.jpg" alt="Floating widgets"><br><sub><b>Floating widgets</b>: CPU, GPU, memory and sensors, anywhere on the desktop.</sub></td>
    <td width="50%"><img src="docs/assets/shot-sidebar-sm.jpg" alt="Sidebar mode"><br><sub><b>Sidebar mode</b>: dock everything to the edge of any screen.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/shot-cpu-sm.jpg" alt="CPU widget"><br><sub><b>Every core, every clock</b>: per-thread load, real temperature, power, voltage and fan.</sub></td>
    <td width="50%"><img src="docs/assets/shot-sensors-sm.jpg" alt="Sensors widget"><br><sub><b>Real sensors</b>: temperatures and fan speeds read straight from your hardware.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/shot-columns-sm.jpg" alt="Responsive columns"><br><sub><b>Responsive</b>: drag a widget wider and its cards flow into 2 or 3 columns.</sub></td>
    <td width="50%"><img src="docs/assets/shot-customize-sm.jpg" alt="Customisation menu"><br><sub><b>Make it yours</b>: theme, opacity and layer per widget.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/mac-sidebar.jpg" alt="DeskStats on a MacBook Air M3" width="320"><br><sub><b>On a MacBook Air (M3)</b>: CPU with core voltage and “No fan”, GPU with voltage and memory clock.</sub></td>
    <td width="50%"><img src="docs/assets/mac-sensors.jpg" alt="DeskStats sensors on a fanless Mac"><br><sub><b>Fanless aware</b>: CPU and GPU temperatures on a passively cooled Mac.</sub></td>
  </tr>
</table>

<sub>Windows images are design renders of the real widgets. Colours and values on your PC will differ.</sub>

## Widgets

Every widget can float on its own or sit in the sidebar, and each one has its own settings, theme and size.

| Widget | What it shows | Windows | macOS |
|---|---|:---:|:---:|
| **CPU** | Total load with history graph, per-core/thread load rings (up to 256 threads), clock speed, temperature, package power, core voltage and CPU fan | ✅ | ✅ |
| **GPU** | Load, video memory (VRAM), core and hot-spot temperature, core and memory clock, fan and voltage. Picks the right GPU on hybrid laptops | ✅ | ✅ |
| **Memory (RAM)** | Used, available, committed and installed memory, swap, and the top apps by memory (up to 30) | ✅ | ✅ |
| **Hardware sensors** | CPU/GPU temperature rings, fan ring, and every temperature and fan sensor the hardware exposes. Fanless Macs show “No fan” | ✅ | ✅ |
| **Network** | Live download/upload speed with history, adapter picker, local and public IP, session totals | ✅ | ✅ |
| **Disks / Storage** | Capacity ring per drive, free space, live read/write speed and history | ✅ | ✅ |
| **Hardware power** | CPU, GPU and supported PSU power readings | ✅ | — |
| **Clock** | Big clock with date and a month calendar | ✅ | ✅ |
| **World Clock** | Current time in several time zones of your choice | ✅ | ✅ |
| **Weather** | Current conditions, feels-like, humidity, wind, UV, rain chance, air quality (US AQI), hourly and daily forecast, city search | ✅ | ✅ |
| **Now Playing** | Title, artist, album art, progress and play/pause/next controls for the media you are playing | ✅ | ✅ |
| **Recycle Bin / Trash** | Item count and size with a one-click empty action | ✅ | ✅ |

**macOS extras**

- **Core and GPU voltage** come from the chip's own DVFS tables at the live clock speed. Apple Silicon has no public voltage sensor.
- **Memory clock** shows the chip's rated unified-memory speed (for example M3: LPDDR5-6400), plus live memory power.
- **P- and E-cluster** clocks and voltages in the hardware report.

| Weather | World Clock |
|:--:|:--:|
| <img width="320" alt="Weather" src="docs/assets/widget-weather.png"> | <img width="280" alt="World Clock" src="docs/assets/widget-world-clock.png"> |

---

[Installation guide](https://deskstats.app/#download) · [Report an issue](https://github.com/talhazahid/deskstats/issues) · [Privacy](https://deskstats.app/privacy.html)

## Release source and licenses

[Browse the source for Windows 1.0.43 and macOS 1.0.44](https://github.com/talhazahid/deskstats/tree/macos-v1.0.44) or [download the archive](https://github.com/talhazahid/deskstats/archive/refs/tags/macos-v1.0.44.zip). Earlier releases remain in the repository history, including the Windows-only [source-1.0.43](https://github.com/talhazahid/deskstats/tree/source-1.0.43) snapshot.

See [LICENSE](LICENSE) and [NOTICE](NOTICE) for GPL terms and third-party credits, including SidebarDiagnostics.
