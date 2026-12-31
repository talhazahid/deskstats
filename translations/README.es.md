<div align="center">

<img src="../docs/assets/logo-256.png" alt="DeskStats" width="112" height="112">

# DeskStats

[English](../README.md) · [简体中文](README.zh-CN.md) · [Русский](README.ru.md) · [Español](README.es.md) · [Français](README.fr.md)

[Windows (.exe)](https://deskstats.app/downloads/DeskStats-Setup-1.0.56.exe) · [macOS (.dmg)](https://deskstats.app/downloads/DeskStats-1.0.44-arm64.dmg) · [Website](https://deskstats.app/)

<img src="../docs/assets/banner.jpg" alt="DeskStats" width="100%">

</div>

**Widgets de monitorización gratuitos para Windows y macOS (Apple Silicon).** CPU, GPU, memoria, temperaturas, red y almacenamiento, flotando en el escritorio o en una barra lateral.

## ¿Qué es DeskStats?

DeskStats es un monitor de hardware moderno para Windows y macOS. Lee los datos de CPU, GPU, memoria, unidades, red y sensores de temperatura y los presenta como widgets de aspecto cristalino. Puedes colocarlos en cualquier monitor o acoplarlos al borde de la pantalla en una barra lateral y cambiar entre ambos modos con un clic.

| | Windows | macOS |
|---|---|---|
| Sistemas | Windows 10 (2004+) y Windows 11, 64 bits | macOS 11 Big Sur o posterior |
| Hardware | Intel, AMD, NVIDIA, Intel Arc, portátiles y sobremesa | Apple Silicon M1, M2, M3, M4, M5, incluidas variantes Pro/Max/Ultra |
| Menú | Bandeja del sistema | Barra de menús |
| Sensores | LibreHardwareMonitor + controlador PawnIO | macmon, sin sudo ni extensión del kernel |
| Descarga | [Instalador Windows](https://deskstats.app/downloads/DeskStats-Setup-1.0.56.exe) | [Imagen de disco Mac](https://deskstats.app/downloads/DeskStats-1.0.44-arm64.dmg) |

## Capturas

<table>
<tr>
<td width="50%"><img src="../docs/assets/shot-widgets-sm.jpg" alt="Widgets flotantes: CPU, GPU, memoria y sensores en cualquier parte del escritorio." width="100%"><br><sub>Widgets flotantes: CPU, GPU, memoria y sensores en cualquier parte del escritorio.</sub></td>
<td width="50%"><img src="../docs/assets/shot-sidebar-sm.jpg" alt="Barra lateral: acopla todo al borde de cualquier pantalla." width="100%"><br><sub>Barra lateral: acopla todo al borde de cualquier pantalla.</sub></td>
</tr>
<tr>
<td width="50%"><img src="../docs/assets/shot-cpu-sm.jpg" alt="CPU: carga por hilo, temperatura, potencia, voltaje y ventilador." width="100%"><br><sub>CPU: carga por hilo, temperatura, potencia, voltaje y ventilador.</sub></td>
<td width="50%"><img src="../docs/assets/shot-sensors-sm.jpg" alt="Sensores: temperaturas y ventiladores leídos del hardware." width="100%"><br><sub>Sensores: temperaturas y ventiladores leídos del hardware.</sub></td>
</tr>
<tr>
<td width="50%"><img src="../docs/assets/shot-columns-sm.jpg" alt="Diseño adaptable: amplía para distribuir tarjetas en dos o tres columnas." width="100%"><br><sub>Diseño adaptable: amplía para distribuir tarjetas en dos o tres columnas.</sub></td>
<td width="50%"><img src="../docs/assets/shot-customize-sm.jpg" alt="Personaliza tema, opacidad y capa por widget." width="100%"><br><sub>Personaliza tema, opacidad y capa por widget.</sub></td>
</tr>
<tr>
<td width="50%"><img src="../docs/assets/mac-sidebar.jpg" alt="MacBook Air M3: voltaje CPU, aviso sin ventilador, voltaje GPU y frecuencia de memoria." width="100%"><br><sub>MacBook Air M3: voltaje CPU, aviso sin ventilador, voltaje GPU y frecuencia de memoria.</sub></td>
<td width="50%"><img src="../docs/assets/mac-sensors.jpg" alt="Temperaturas CPU y GPU en un Mac con refrigeración pasiva." width="100%"><br><sub>Temperaturas CPU y GPU en un Mac con refrigeración pasiva.</sub></td>
</tr>
</table>

Las imágenes de Windows son representaciones de diseño de los widgets reales. Los colores y valores de tu ordenador pueden variar.

## Widgets

Cada widget puede flotar o estar en la barra lateral, con sus propios ajustes, tema y tamaño. Las lecturas dependen del hardware y de la plataforma.

| Widget | Información | Windows | macOS |
|---|---|:---:|:---:|
| CPU | Carga total con historial, anillos por núcleo/hilo (hasta 256 hilos), frecuencia, temperatura, potencia del paquete, voltaje del núcleo y ventilador CPU | ✅ | ✅ |
| GPU | Carga, VRAM, temperatura del núcleo y punto caliente, frecuencias del núcleo y memoria, ventilador y voltaje; selección de GPU en portátiles híbridos | ✅ | ✅ |
| Memoria (RAM) | Memoria usada, disponible, comprometida e instalada, swap y aplicaciones que más consumen (hasta 30) | ✅ | ✅ |
| Sensores | Anillos de temperatura CPU/GPU y ventilador, todos los sensores de temperatura y ventiladores expuestos; «No fan» en Mac sin ventilador | ✅ | ✅ |
| Red | Descarga/subida en tiempo real con historial, selector de adaptador, IP local y pública, totales de sesión | ✅ | ✅ |
| Discos | Capacidad por unidad, espacio libre, velocidad de lectura/escritura e historial | ✅ | ✅ |
| Potencia del hardware | Lecturas de CPU, GPU y fuentes de alimentación compatibles | ✅ | — |
| Reloj | Reloj grande, fecha y calendario mensual | ✅ | ✅ |
| Hora mundial | Hora actual en varias zonas elegidas | ✅ | ✅ |
| Tiempo meteorológico | Condiciones, sensación térmica, humedad, viento, UV, probabilidad de lluvia, US AQI, previsión por horas y días, búsqueda de ciudad | ✅ | ✅ |
| Reproducción | Título, artista, portada, progreso y controles de reproducción/pausa/siguiente | ✅ | ✅ |
| Papelera | Número y tamaño de elementos y vaciado con un clic | ✅ | ✅ |

### Extras de macOS

- Los voltajes del núcleo y GPU se obtienen de las tablas DVFS del chip a la frecuencia actual. Apple Silicon no tiene un sensor público de voltaje.
- La frecuencia de memoria muestra la velocidad nominal de la memoria unificada (por ejemplo, M3: LPDDR5-6400), además de la potencia de memoria en tiempo real.
- El informe de hardware incluye frecuencias y voltajes de los grupos P y E.

| Tiempo | Reloj mundial |
|:--:|:--:|
| <img width="320" alt="Tiempo" src="../docs/assets/widget-weather.png"> | <img width="280" alt="Reloj mundial" src="../docs/assets/widget-world-clock.png"> |

---

[Instalación](https://deskstats.app/#download) · [Informar de un problema](https://github.com/talhazahid/deskstats/issues) · [Privacidad](https://deskstats.app/privacy.html)

[Código y licencias](../README.md#release-source-and-licenses)
