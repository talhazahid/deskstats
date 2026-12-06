# DeskStats — Español

[English](../README.md) · [简体中文](README.zh-CN.md) · [Русский](README.ru.md) · **Español** · [Français](README.fr.md)

**DeskStats es un monitor del sistema gratuito y de código abierto para Windows y Mac con Apple Silicon.** Muestra el estado del ordenador mediante widgets de escritorio para consultar los datos mientras trabajas, juegas o transmites en directo.

![Widgets de DeskStats](../docs/assets/banner.jpg)

## Funciones

- **CPU y GPU:** uso, frecuencias y, cuando el hardware lo permite, temperaturas, ventiladores y consumo de energía.
- **Memoria RAM:** memoria utilizada y disponible, y aplicaciones que más memoria consumen.
- **Red:** velocidad de descarga y subida, y tráfico de la sesión.
- **Almacenamiento:** capacidad, espacio libre y velocidades de lectura y escritura.
- **Otros widgets:** reloj, hora mundial, tiempo meteorológico, reproducción multimedia y papelera.

Coloca los widgets por separado o en una barra lateral. Personaliza tamaño, tema, transparencia y distribución en varios monitores. Los datos disponibles dependen del hardware y de la plataforma; el widget de potencia del hardware solo está disponible en Windows. No todos los equipos exponen todos los sensores.

## Instalación

Descarga el instalador de tu plataforma desde la **[página oficial](https://talhazahid.github.io/deskstats/)** o consulta [GitHub Releases](https://github.com/talhazahid/deskstats/releases).

- **Windows:** Windows 10 (2004+) o Windows 11 de 64 bits. Ejecuta el EXE y acepta el aviso de UAC. Algunos sensores necesitan permisos de administrador y el controlador PawnIO. No hace falta instalar .NET por separado.
- **macOS:** macOS 11+ con Apple Silicon M1 o posterior. Los Mac Intel aún no son compatibles. Abre el DMG y arrastra DeskStats a Aplicaciones. La aplicación todavía no está notarizada por Apple; consulta las [instrucciones del primer inicio](../README.md#macos-apple-silicon). No necesita sudo ni controladores adicionales.

## Primeros pasos

1. Abre el menú de DeskStats en la bandeja del sistema de Windows o la barra de menús de Mac.
2. Selecciona **Add widget** para añadir un widget.
3. Ajusta contenido, tema y transparencia en la configuración del widget; guarda la distribución desde el menú de diseños.
4. En Windows, **Hardware report…** permite generar un informe para investigar problemas de sensores.

## Privacidad y código abierto

No necesitas una cuenta. En Windows, los recuentos anónimos de instalaciones y actividad están activados por defecto y se pueden desactivar en los ajustes. Los datos del hardware permanecen en tu ordenador. Las funciones meteorológicas y de IP pública consultan servicios externos. Consulta la [política de privacidad](https://talhazahid.github.io/deskstats/privacy.html).

El proyecto utiliza la licencia [GPLv3](../LICENSE). Las instrucciones de compilación, diferencias entre plataformas y créditos están en el [README en inglés](../README.md). Envía errores y sugerencias a [GitHub Issues](https://github.com/talhazahid/deskstats/issues).

Esta página traduce la documentación; no implica que toda la interfaz esté disponible en español.
