<div align="center">

<img src="../docs/assets/logo-256.png" alt="DeskStats" width="112" height="112">

# DeskStats

[English](../README.md) · [简体中文](README.zh-CN.md) · [Русский](README.ru.md) · [Español](README.es.md) · [Français](README.fr.md)

[Windows (.exe)](https://talhazahid.github.io/deskstats/downloads/DeskStats-Setup-1.0.36.exe) · [macOS (.dmg)](https://github.com/talhazahid/deskstats/releases/download/macos-v1.0.14/DeskStats-1.0.14-arm64.dmg) · [Website](https://talhazahid.github.io/deskstats/)

<img src="../docs/assets/banner.jpg" alt="DeskStats" width="100%">

</div>

**Widgets de monitorización gratuitos y de código abierto para Windows y macOS (Apple Silicon).** CPU, GPU, memoria, temperaturas, red y almacenamiento, flotando en el escritorio o en una barra lateral.

## ¿Qué es DeskStats?

DeskStats es un monitor de hardware moderno para Windows y macOS. Lee los datos de CPU, GPU, memoria, unidades, red y sensores de temperatura y los presenta como widgets de aspecto cristalino. Puedes colocarlos en cualquier monitor o acoplarlos al borde de la pantalla en una barra lateral y cambiar entre ambos modos con un clic.

| | Windows | macOS |
|---|---|---|
| Sistemas | Windows 10 (2004+) y Windows 11, 64 bits | macOS 11 Big Sur o posterior |
| Hardware | Intel, AMD, NVIDIA, Intel Arc, portátiles y sobremesa | Apple Silicon M1, M2, M3, M4, M5, incluidas variantes Pro/Max/Ultra |
| Menú | Bandeja del sistema | Barra de menús |
| Sensores | LibreHardwareMonitor + controlador PawnIO | macmon, sin sudo ni extensión del kernel |
| Descarga | [Instalador Windows](https://talhazahid.github.io/deskstats/downloads/DeskStats-Setup-1.0.36.exe) | [Imagen de disco Mac](https://github.com/talhazahid/deskstats/releases/download/macos-v1.0.14/DeskStats-1.0.14-arm64.dmg) |
| Código | [src/](../src/), .NET 8 y WPF | [macos/](../macos/), Electron |

Los Mac Intel todavía no son compatibles.

Es una versión modernizada de [Sidebar Diagnostics](https://github.com/ArcadeRenegade/SidebarDiagnostics), reconstruida para Windows actual: .NET 8, plataforma de widgets en lugar de una sola barra lateral, diseño adaptable y redimensionable, temas por widget y compatibilidad con Intel, AMD, NVIDIA, Intel Arc, portátiles, sistemas multisocket y particularidades de ARM.

> No está afiliado al proyecto Sidebar Diagnostics original ni a su autor. Consulta los créditos y la licencia más abajo.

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

## Funciones

### Apariencia e interacción

- Widgets adaptables: arrastra los bordes para pasar de 1 a 2 o 3 columnas, con alturas equilibradas, títulos fijos y contenido centrado.
- Tema claro y oscuro por widget; contraste automático del texto sobre distintos fondos de pantalla.
- Opacidad solo del fondo de 0 a 100 %, marco opcional, barra lateral transparente y título opcional.
- Modo flotante o lateral; siempre encima, normal o fijado al escritorio; paso de clics con recuperación, ajuste a cuadrícula y duplicados ilimitados.
- Los monitores se identifican por posición y modelo, no solo mediante números confusos.
- Diseños Minimal, Gaming, Work y Streaming, además de los tuyos.

### Fiabilidad y privacidad

- Se recuerdan widgets, posiciones y ajustes en `%LocalAppData%\DeskStats` (Windows) o `~/Library/Application Support/DeskStats` (macOS), también tras actualizar o reinstalar. Se crea una copia antes del primer inicio de una versión nueva.
- Alternativas cuando falta un sensor; **Hardware report…** en la bandeja ayuda a diagnosticar equipos particulares.
- Bajo uso de CPU en reposo, ejecución en bandeja o barra de menús e inicio de sesión opcional.
- Sin cuentas ni anuncios. Windows activa por defecto recuentos anónimos de instalaciones y actividad; pueden desactivarse en App settings. Los datos del hardware permanecen en el equipo. Consulta la [política de privacidad](https://talhazahid.github.io/deskstats/privacy.html).

## Instalación

### Windows

1. Descarga [DeskStats-Setup-1.0.36.exe](https://talhazahid.github.io/deskstats/downloads/DeskStats-Setup-1.0.36.exe).
2. Ejecútalo y acepta el aviso UAC.
3. Abre DeskStats; clic derecho en la bandeja → **Add widget**.

Instalación silenciosa para TI o gestores de paquetes:

`DeskStats-Setup-x.y.z.exe /VERYSILENT /SUPPRESSMSGBOXES /NORESTART`

Algunos sensores de bajo nivel, como la temperatura CPU, necesitan permisos elevados. El instalador añade el controlador gratuito y firmado [PawnIO](https://pawnio.eu/) si hace falta, para leer sensores CPU.

Requisitos: Windows 10 (2004+) o Windows 11 de 64 bits. Incluye su entorno de ejecución; no necesita una instalación separada de .NET.

### macOS (Apple Silicon)

1. Descarga [DeskStats-1.0.14-arm64.dmg](https://github.com/talhazahid/deskstats/releases/download/macos-v1.0.14/DeskStats-1.0.14-arm64.dmg) ([versión para Mac](https://github.com/talhazahid/deskstats/releases/tag/macos-v1.0.14)).
2. Abre el archivo y arrastra DeskStats a Aplicaciones.
3. La primera vez: clic derecho → **Open** → **Open**, o System Settings → Privacy & Security → **Open Anyway**. La aplicación es gratuita y no está notarizada por Apple.
4. Icono de DeskStats en la barra de menús → **Add widget**.

Ejecuta desde Aplicaciones. Abrir desde Descargas o Documentos provoca una petición de acceso a carpetas antes del inicio.

Requisitos: Mac Apple Silicon M1 o posterior, macOS 11 Big Sur o posterior. No requiere sudo ni controladores adicionales.

## Uso

| Quiero… | Acción |
|---|---|
| Añadir un widget | Bandeja / barra de menús → **Add widget** |
| Cambiar de modo | Bandeja → **Switch to Widgets / Sidebar** |
| Cambiar tamaño | Clic derecho → **Resize width**, arrastra el borde izquierdo o derecho |
| Tema, opacidad, capa | Clic derecho → **Theme**, **Background opacity**, **Layer** |
| Ajustar un widget | Clic derecho → **Settings…**; la ventana sigue abierta para probar varios cambios |
| Guardar/cargar diseño | Bandeja → **Layouts** |
| Recuperar un widget perdido | Bandeja → **Reset widget positions** |
| Informar de hardware | Bandeja → **Hardware report…**, adjunta el archivo al issue |

## Compilar desde el código

Para Windows: Windows 10/11 y [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0).

```powershell
git clone https://github.com/talhazahid/deskstats.git
cd deskstats
dotnet build SysDash.sln -c Release
dotnet run --project src/SysDash.App
```

Crear el instalador requiere [Inno Setup 6](https://jrsoftware.org/isdl.php):

```powershell
powershell -ExecutionPolicy Bypass -File scripts\build-release.ps1 -InstallSdk
```

El script publica una aplicación autocontenida de un solo archivo, descarga PawnIO y genera `artifacts\DeskStats-Setup-<version>.exe`.

### Aplicación macOS

Requiere un Mac Apple Silicon y Node.js 18+. No necesita Xcode.

```sh
cd macos
npm install
npm start
npm run pack
```

`npm start` ejecuta desde el código; `npm run pack` genera `dist/DeskStats-darwin-arm64/DeskStats.app` y un ZIP.

### Estructura del repositorio

| Ruta | Función |
|---|---|
| [src/SysDash.Core](../src/SysDash.Core/) | Modelos, bases MVVM, unidades, historial, registros, protección de datos |
| [src/SysDash.SDK](../src/SysDash.SDK/) | Contratos de widgets, servicios de ventanas/host, sesión |
| [src/SysDash.Monitoring](../src/SysDash.Monitoring/) | Envoltura LibreHardwareMonitor, alternativas e informe de hardware |
| [src/SysDash.Theming](../src/SysDash.Theming/) | Temas, contraste adaptable y paneles responsivos |
| [src/SysDash.Layouts](../src/SysDash.Layouts/) | Persistencia y diseños predefinidos |
| [src/SysDash.Widgets](../src/SysDash.Widgets/) | Implementación de widgets |
| [src/SysDash.App](../src/SysDash.App/) | Composición, ventanas/panel, bandeja y ajustes |
| [macos/](../macos/) | Electron Apple Silicon: proceso principal, widgets y ayudantes de sensores |
| [installer/](../installer/) | Inno Setup, incluye PawnIO |
| [scripts/](../scripts/) | build-release.ps1 |
| [docs/](../docs/) | Web GitHub Pages y notas de cumplimiento |

El prefijo interno `SysDash` es el nombre en clave original; el producto es **DeskStats**.

## Antivirus

DeskStats lee sensores mediante LibreHardwareMonitor y PawnIO. La interacción con un controlador puede provocar alertas, pero eso no demuestra por sí solo que sean falsos positivos. Si se detecta una amenaza, mantén el archivo en cuarentena, envía el archivo y los detalles al proveedor del antivirus para su análisis e informa en [GitHub Issues](https://github.com/talhazahid/deskstats/issues).

## Créditos y origen

- **[Sidebar Diagnostics](https://github.com/ArcadeRenegade/SidebarDiagnostics)**, de **ArcadeRenegade** (GPLv3): monitor lateral original. DeskStats moderniza la idea y adapta selección de sensores, conversión de unidades, monitores/DPI, muestreo de discos y red. Archivos concretos en [NOTICE](../NOTICE) y [COMPLIANCE](../docs/COMPLIANCE.md).
- **[LibreHardwareMonitor](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor)** (MPL-2.0): sensores de hardware.
- **[PawnIO](https://pawnio.eu/)**: controlador de kernel firmado para sensores CPU.
- **[Open-Meteo](https://open-meteo.com/)**: meteorología y calidad del aire, CC BY 4.0, gratuito para uso no comercial.
- **[ipify](https://www.ipify.org/)**: consulta opcional de IP pública.
- **[macmon](https://github.com/vladkens/macmon)** (MIT): sensores Apple Silicon sin sudo.
- **[nowplaying-cli](https://github.com/kirtan-shah/nowplaying-cli)**: reproducción en macOS.
- **Hardcodet.NotifyIcon.Wpf**, **Microsoft.Extensions.DependencyInjection**: bandeja e inyección de dependencias.

## Licencia

DeskStats usa **[GNU GPL v3.0](../LICENSE)**: **no es MIT**. Al adaptar código GPLv3 de Sidebar Diagnostics, el proyecto completo debe conservar GPLv3.

- ✅ Uso gratuito personal y profesional.
- ✅ Leer, estudiar y modificar el código.
- ✅ Compartir versiones originales o modificadas conservando GPLv3, facilitando el código a los destinatarios, manteniendo avisos de copyright y créditos (incluido Sidebar Diagnostics) e identificando los cambios.
- ❌ No puedes cerrar el código, cambiar a una licencia permisiva como MIT ni eliminar los créditos.

**Nombre y gráficos:** el nombre DeskStats, el logotipo y el icono no forman parte de la concesión GPL. Usa tu propio nombre y recursos gráficos para un fork u otro producto.

Avisos de terceros en [NOTICE](../NOTICE). Es un resumen explicativo, no asesoramiento legal; prevalece [LICENSE](../LICENSE).

## Contribuir

Se aceptan issues y pull requests. Tu contribución se publica bajo GPLv3. Si copias código ajeno, conserva su cabecera y añade la fuente a [NOTICE](../NOTICE). Para problemas de hardware, adjunta el archivo generado por **Hardware report…**.

## Soporte

- Errores e ideas: [GitHub Issues](https://github.com/talhazahid/deskstats/issues)
- X / Twitter: [@talhazahid56](https://x.com/talhazahid56)
- Discord: **talha56**
- Web y privacidad: [DeskStats](https://talhazahid.github.io/deskstats/)

Esta traducción es de la documentación; no garantiza una interfaz completamente traducida al español.

© 2026 DeskStats · Para quienes quieren saber qué hace su ordenador.
