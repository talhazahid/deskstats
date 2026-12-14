# DeskStats for macOS

Desktop hardware monitor widgets for macOS, ported from the Windows app
[DeskStats](https://github.com/talhazahid/deskstats) by Talha Zahid.

This is a native-feeling Electron app that recreates the upstream widget set,
themes, layout model, settings dialogs and tray menu on Apple Silicon. It is
not a virtual machine or a Wine wrapper: every view is rebuilt in HTML/CSS from
the original XAML and reads real data through macOS system tools and
purpose-built helpers.

```
CPU · GPU · Memory · Network · Storage · Date & Time · World Clock
Weather · Sensors · Now Playing · Trash
```

## Requirements

- **Apple Silicon Mac** (M1 or newer). The bundled sensor helper (`macmon`) is
  an arm64 binary. Intel support is planned but not included yet.
- macOS 11 Big Sur or newer.
- **No Xcode and no Xcode licence acceptance are required** to build or run
  this app. The `.app` is assembled with `@electron/packager` and signed ad hoc
  with the system `codesign`.
- Node.js 18+ only if you build from source.

## Run the packaged app

```
dist/DeskStats.app
```

Unzip `DeskStats-<version>-arm64.zip` and **drag DeskStats.app into
Applications** before opening it. Running it straight from Documents, Desktop
or Downloads makes macOS ask for folder access first, and startup waits on that
prompt. The build is unsigned, so
the first launch needs one of:

- right-click the app → **Open** → **Open**; or
- **System Settings → Privacy & Security → Open Anyway**.

The app runs as a menu-bar utility (`LSUIElement`), so it does not appear in the
Dock. Look for the DeskStats icon in the menu bar; every widget can be opened
from there.

## Run from source

```sh
npm install
npm start
```

Build a fresh Apple Silicon bundle and zip:

```sh
npm run pack
# → dist/DeskStats-darwin-arm64/DeskStats.app
# → dist/DeskStats-1.0.44-arm64.zip
```

## What is included

**Widgets** — CPU (load graph, CPU threads, clock, temperature, package power,
voltage, fan), GPU (load, VRAM, temperature, clocks, GPU fan), Memory (RAM)
(used/total, swap, top apps grouped by owning app with their process breakdown),
Network (throughput graph, adapter picker, public IP, session totals), Storage
(per-volume ring, read/write rates and graph), **Hardware power** (CPU, GPU,
memory and Neural Engine power with explicit measurement scopes), Date & Time
(big clock, date), World Clock (searchable offline cities/countries/time zones,
12- or 24-hour time, optional seconds and title, scrolling list), Weather
(current conditions with vector icons, air quality, hourly forecast, 7-day
forecast with day/night icons, wind/dust/fog layers and a phase-lit Moon),
Hardware sensors (temperature rings, fan ring, selectable and renamable sensor
list), Now Playing (artwork, title/artist/album, progress, transport buttons)
and Trash (item count and size, empty action).

The widget set, labels and behaviour follow upstream DeskStats **1.0.43**
(Windows 1.0.15–1.0.43 changes).

**Layout modes** — floating always-on-top widgets or a docked sidebar stack.
The sidebar supports 1–3 responsive columns, Regular/Large sizing (+35 %),
resizable width, auto-hide with a hover hot zone, pinning, and an optional
background tint/vibrancy.

**Themes and appearance** — per-widget dark/light theme overrides, opacity,
card frame on/off, accent colour, layer ("always on top" / normal), click-through
with a rescue pill, snap-to-grid dragging, per-monitor placement and offsets.

**Floating widget layout** — widgets added from the tray always appear as
floating widgets (never docked into the sidebar), with a default background
opacity of 80 %. They keep their full content height (no inner
scrollbar) and pack automatically into adjacent columns with an 8 px gap
horizontally and vertically by default (Left/Right/Top/Bottom = 4 px each).
These per-side values live in **App settings → Appearance → Widget spacing**.
With the card frame off (the default) floating widgets draw **only their inner
sections**: no outer card, border or box shadow, and no reserved frame/shadow
margin around them — so the configured gap is the actual visual gap. Dropping a widget keeps it near the pointer, nudges it into the
nearest free spot and shrinks it only when the screen has no room. Widgets you
place by hand stay put while automatic ones fill the remaining space; resizing
re-fits only the changed widget. **Fluid placement** (every widget's settings →
Placement) opts a widget out of spacing, snapping and screen edges so it can
overlap others freely.

**Layouts** — the upstream presets plus custom layouts. Layouts, settings and
per-widget state are stored as JSON under:

```
~/Library/Application Support/DeskStats
```

**Tray menu** — add/remove/show widgets, switch widget/sidebar mode, choose a
layout, save the current layout, switch theme, reset positions, open the
hardware report, app settings, About, and quit.

## macOS details

- **Sensors**: `macmon` supplies CPU/GPU/ANE/memory power, clocks, per-core
  load, temperatures and memory without `sudo`. Missing readings show `—`
  instead of invented numbers. **Hardware sensors → Choose temperature and fan
  sensors…** hides or renames individual sensors.
- **Hardware power**: shows the `macmon` rails (CPU package, GPU package,
  memory, Neural Engine). macOS does not expose PSU or board telemetry, so
  total system power is reported as unavailable and component readings are
  never added into an invented total, matching the upstream wording.
- **Voltages**: Apple Silicon has no public voltage sensor, so DeskStats reads
  the SoC power manager's DVFS tables (`ioreg` → `pmgr` → `voltage-states*`)
  and looks up the voltage for the live CPU cluster / GPU frequency. **Core
  voltage** is the highest rail any CPU cluster is requesting; the hardware
  report lists each cluster. The GPU widget shows the GPU rail voltage.
- **Memory clock**: macOS reports only the memory type (LPDDR4X/5/5X), so the
  GPU widget shows the chip's rated unified-memory speed in MT/s (for example
  M3 = LPDDR5-6400), plus live memory power from `macmon`.
- **Fanless Macs**: when the helper reports no fans (MacBook Air and other
  passively cooled models), the CPU/GPU details say **No fan** and the Sensors
  widget shows a **No fan / FANLESS** ring. No fake 0 RPM reading.
- **Now Playing**: uses the bundled `nowplaying-cli` against the system media
  session.
- **Weather**: Open-Meteo forecast, air-quality (including dust) and geocoding
  APIs, called directly with no API key. 7-day forecast starting today, vector
  day/night icons with wind (≥ 30 km/h), dust (≥ 50 µg/m³) and fog layers, a
  golden solar disk rendered from bundled NASA SDO 304 Å imagery and a
  phase-lit Moon rendered from NASA LRO imagery. Attribution: weather data by
  [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0).
- **World Clock**: searches the bundled offline city index (7,280 cities and
  countries, derived from city-timezones — MIT) plus the system IANA zones, with
  up to 20 clocks, per-city "Show country" toggle, 12/24-hour time and optional
  seconds. Labels, dates and UTC offsets refresh every second.
- **Memory (RAM)**: processes are grouped by owning `.app` bundle (helpers and
  renderers roll up into the app) and each row lists the process names with
  counts, e.g. `Google Chrome Helper (Renderer) ×8`.
- **Logs**: daily log files are kept for 7 days and capped at 10 MB per day for
  routine messages, matching upstream.
- **Launch at login**: the upstream “Start with Windows” setting maps to
  macOS Login Items.
- **Trash**: replaces the Recycle Bin widget; “Empty” clears the user’s Trash.

## Known limitations

- **Apple Silicon only** in this build.
- **“On desktop” layer**: macOS has no public equivalent of the Windows
  desktop layer. Widgets pinned to the desktop behave like normal-level
  windows (they stay behind always-on-top windows but can still be covered).
- **Ctrl-hover click-through rescue**: macOS does not expose global modifier
  state to the app without extra permissions, so the Ctrl-hover interaction is
  not implemented. Click-through widgets instead show a small rescue pill after
  hovering, and the tray menu can always restore interactivity.
- **Sensor coverage** is smaller than on Windows: macOS does not expose every
  voltage, per-sensor temperature or fan reading.
- **PSU / total board power** is not available on macOS; the Hardware power
  widget lists the SoC rails only.
- **Usage counts**: upstream Windows 1.0.32+ shares anonymous installation and
  activity counts with the project's statistics endpoint. The macOS build does
  not send usage telemetry.
- **Updates**: the app checks the upstream GitHub releases feed. Because this
  is a macOS port, a newer upstream Windows release is reported only in the log
  (automatic checks are silent); “Check for updates…” in App settings shows the
  result.

## Project layout

```
src/main/       Electron main process: windows, trays, metrics, helpers, IPC
src/renderer/   Widgets, sidebar, dialogs and shared styling
resources/      macmon binary + licence, nowplaying-cli bundle, cities.txt
assets/weather/ Source NASA SDO / LRO imagery used to pre-render icon sprites
src/renderer/   Widgets, sidebar, dialogs, weather-icons.js, shared styling
build/          DeskStats.icns and packaging assets
scripts/        pack.js (packaging + ad-hoc signing + zip),
                gen-weather-assets.js (pre-renders sun and Moon sprites)
```

## Licence and credits

DeskStats for macOS is free software under the **GNU GPL v3** (see
[LICENSE](LICENSE)). It is a derivative work of the GPLv3 DeskStats / SysDash
project and, through it, of SidebarDiagnostics.

- Original Windows app: [talhazahid/deskstats](https://github.com/talhazahid/deskstats)
- Sensor helper: [macmon](https://github.com/vladkens/macmon) (MIT)
- Media helper: [nowplaying-cli](https://github.com/kirtan-shah/nowplaying-cli) (GPLv3)
- Runtime: [Electron](https://www.electronjs.org) (MIT)
- Weather: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0)

See [NOTICE](NOTICE) for the complete third-party attribution.
