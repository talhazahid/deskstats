<div align="center">

<img src="../docs/assets/logo-256.png" alt="DeskStats" width="112" height="112">

# DeskStats

[English](../README.md) · [简体中文](README.zh-CN.md) · [Русский](README.ru.md) · [Español](README.es.md) · [Français](README.fr.md)

[Windows (.exe)](https://talhazahid.github.io/deskstats/downloads/DeskStats-Setup-1.0.36.exe) · [macOS (.dmg)](https://github.com/talhazahid/deskstats/releases/download/macos-v1.0.14/DeskStats-1.0.14-arm64.dmg) · [Website](https://talhazahid.github.io/deskstats/)

<img src="../docs/assets/banner.jpg" alt="DeskStats" width="100%">

</div>

**适用于 Windows 和 macOS（Apple Silicon）的免费开源系统监控组件。** CPU、GPU、内存、温度、网络与存储信息，可悬浮在桌面上或停靠在侧边栏。

## DeskStats 是什么？

DeskStats 是一款现代硬件监控工具。它读取处理器、显卡、内存、磁盘、网络和温度传感器的数据，以简洁的玻璃风格组件展示。组件可以悬浮在任意显示器的任意位置，也可以停靠在屏幕边缘的侧边栏，两种模式可一键切换。

| | Windows | macOS |
|---|---|---|
| 系统 | Windows 10（2004+）、Windows 11，64 位 | macOS 11 Big Sur 或更新版本 |
| 硬件 | Intel、AMD、NVIDIA、Intel Arc；笔记本与台式机 | Apple Silicon M1、M2、M3、M4、M5，含 Pro/Max/Ultra 型号 |
| 入口 | 系统托盘 | 菜单栏 |
| 传感器 | LibreHardwareMonitor + PawnIO 驱动 | macmon，无需 sudo 或内核扩展 |
| 下载 | [Windows 安装程序](https://talhazahid.github.io/deskstats/downloads/DeskStats-Setup-1.0.36.exe) | [Mac 磁盘映像](https://github.com/talhazahid/deskstats/releases/download/macos-v1.0.14/DeskStats-1.0.14-arm64.dmg) |
| 源码 | [src/](../src/)，.NET 8、WPF | [macos/](../macos/)，Electron |

暂不支持 Intel Mac。

DeskStats 是 [Sidebar Diagnostics](https://github.com/ArcadeRenegade/SidebarDiagnostics) 的现代化版本，为现代 Windows 重新构建：采用 .NET 8，以组件平台代替单一侧边栏，支持可调整大小的响应式组件、独立主题，以及 Intel、AMD、NVIDIA、Intel Arc、笔记本、多插槽系统和 ARM 相关兼容性处理。

> 本项目与原 Sidebar Diagnostics 项目及其作者没有隶属关系。来源和授权信息见下方致谢与许可证。

## 截图

<table>
<tr>
<td width="50%"><img src="../docs/assets/shot-widgets-sm.jpg" alt="悬浮组件：CPU、GPU、内存与传感器可放在桌面任意位置。" width="100%"><br><sub>悬浮组件：CPU、GPU、内存与传感器可放在桌面任意位置。</sub></td>
<td width="50%"><img src="../docs/assets/shot-sidebar-sm.jpg" alt="侧边栏：将组件停靠在任意屏幕边缘。" width="100%"><br><sub>侧边栏：将组件停靠在任意屏幕边缘。</sub></td>
</tr>
<tr>
<td width="50%"><img src="../docs/assets/shot-cpu-sm.jpg" alt="CPU：每线程负载、温度、功耗、电压与风扇。" width="100%"><br><sub>CPU：每线程负载、温度、功耗、电压与风扇。</sub></td>
<td width="50%"><img src="../docs/assets/shot-sensors-sm.jpg" alt="传感器：直接读取硬件温度和风扇转速。" width="100%"><br><sub>传感器：直接读取硬件温度和风扇转速。</sub></td>
</tr>
<tr>
<td width="50%"><img src="../docs/assets/shot-columns-sm.jpg" alt="响应式布局：加宽组件后自动排列为两列或三列。" width="100%"><br><sub>响应式布局：加宽组件后自动排列为两列或三列。</sub></td>
<td width="50%"><img src="../docs/assets/shot-customize-sm.jpg" alt="自定义：每个组件独立设置主题、透明度和层级。" width="100%"><br><sub>自定义：每个组件独立设置主题、透明度和层级。</sub></td>
</tr>
<tr>
<td width="50%"><img src="../docs/assets/mac-sidebar.jpg" alt="MacBook Air M3：CPU 电压与无风扇提示，GPU 电压及内存频率。" width="100%"><br><sub>MacBook Air M3：CPU 电压与无风扇提示，GPU 电压及内存频率。</sub></td>
<td width="50%"><img src="../docs/assets/mac-sensors.jpg" alt="无风扇 Mac：显示被动散热设备的 CPU 和 GPU 温度。" width="100%"><br><sub>无风扇 Mac：显示被动散热设备的 CPU 和 GPU 温度。</sub></td>
</tr>
</table>

Windows 图片是根据实际组件制作的设计渲染图；你的电脑上的颜色和读数会有所不同。

## 组件

每个组件都可独立悬浮或停靠侧边栏，具有自己的设置、主题和大小。读数取决于平台和硬件提供的传感器。

| 组件 | 显示内容 | Windows | macOS |
|---|---|:---:|:---:|
| CPU | 总负载与历史图；每核心/线程负载环（最多 256 线程）；频率、温度、封装功耗、核心电压、CPU 风扇 | ✅ | ✅ |
| GPU | 负载、显存、核心与热点温度、核心与显存频率、风扇和电压；在混合显卡笔记本上选择合适的 GPU | ✅ | ✅ |
| 内存（RAM） | 已用、可用、已提交、已安装内存，交换空间，以及内存占用最高的应用（最多 30 个） | ✅ | ✅ |
| 硬件传感器 | CPU/GPU 温度环、风扇环，以及硬件暴露的全部温度与风扇传感器；无风扇 Mac 显示“No fan” | ✅ | ✅ |
| 网络 | 实时上传/下载速度与历史、网卡选择、本地/公网 IP、会话流量 | ✅ | ✅ |
| 磁盘/存储 | 各磁盘容量环、剩余空间、实时读写速度与历史 | ✅ | ✅ |
| 硬件功耗 | CPU、GPU 及受支持电源的功耗读数 | ✅ | — |
| 时钟 | 大号时钟、日期与月历 | ✅ | ✅ |
| 世界时钟 | 多个自选时区的当前时间 | ✅ | ✅ |
| 天气 | 当前天气、体感温度、湿度、风、紫外线、降雨概率、空气质量（美国 AQI）、逐小时与每日预报、城市搜索 | ✅ | ✅ |
| 正在播放 | 标题、艺人、封面、进度，以及播放/暂停/下一首控制 | ✅ | ✅ |
| 回收站 | 项目数量、大小及一键清空操作 | ✅ | ✅ |

### macOS 补充说明

- 核心和 GPU 电压根据实时频率从芯片 DVFS 表推算；Apple Silicon 没有公开的电压传感器。
- 内存频率显示芯片的额定统一内存速率（如 M3：LPDDR5-6400），另显示实时内存功耗。
- 硬件报告包含性能核（P）与能效核（E）集群的频率及电压。

## 功能

### 外观与交互

- 响应式组件：拖动边缘可在 1、2、3 列之间变化；高度平衡，标题固定，内容居中。
- 每个组件可选深色或浅色主题，自动调整文字对比度以适应壁纸。
- 仅背景透明度可设为 0–100%；可选卡片边框、透明侧边栏与侧边栏标题。
- 悬浮或侧边栏模式；置顶、普通或固定到桌面；鼠标穿透并提供恢复方式；网格吸附；可创建任意数量的副本。
- 多显示器按位置和型号命名，而非仅用难以辨认的编号。
- 提供 Minimal、Gaming、Work、Streaming 布局预设，也可保存自定义布局。

### 可靠性与隐私

- 设置会保留：Windows 存于 `%LocalAppData%\DeskStats`，macOS 存于 `~/Library/Application Support/DeskStats`。更新或重装后恢复组件、位置和设置，新版本首次运行前自动备份。
- 传感器不可用时提供回退处理；系统托盘中的 **Hardware report…** 可帮助诊断特殊硬件。
- 空闲 CPU 占用低，常驻托盘或菜单栏，可选登录时启动。
- 无需账号、没有广告。Windows 默认启用匿名安装和活动次数统计，可在 App settings 中关闭。硬件数据保留在本机，详见[隐私政策](https://talhazahid.github.io/deskstats/privacy.html)。

## 安装

### Windows

1. 下载 [DeskStats-Setup-1.0.36.exe](https://talhazahid.github.io/deskstats/downloads/DeskStats-Setup-1.0.36.exe)。
2. 运行并接受 Windows UAC 提示。
3. 启动 DeskStats，右键托盘图标 → **Add widget**。

静默安装（供 IT 或包管理器使用）：

`DeskStats-Setup-x.y.z.exe /VERYSILENT /SUPPRESSMSGBOXES /NORESTART`

部分底层硬件传感器（如 CPU 温度）需要管理员权限。安装程序会在需要时安装免费的已签名 [PawnIO](https://pawnio.eu/) 驱动，用于读取 CPU 传感器。

要求：64 位 Windows 10（2004+）或 Windows 11。应用自带运行时，无需另装 .NET。

### macOS（Apple Silicon）

1. 下载 [DeskStats-1.0.14-arm64.dmg](https://github.com/talhazahid/deskstats/releases/download/macos-v1.0.14/DeskStats-1.0.14-arm64.dmg)（[Mac 版本页面](https://github.com/talhazahid/deskstats/releases/tag/macos-v1.0.14)）。
2. 打开并将 DeskStats 拖入“应用程序”。
3. 首次运行时右键 DeskStats → **Open** → **Open**，或在“系统设置 → 隐私与安全性”选择 **Open Anyway**。该免费应用尚未经过 Apple 公证。
4. 点击菜单栏 DeskStats 图标 → **Add widget**。

请从“应用程序”启动。从“下载”或“文稿”启动会使 macOS 在启动前请求文件夹访问权限。

要求：M1 或更新的 Apple Silicon Mac、macOS 11 Big Sur 或更新版本；无需 sudo 或额外驱动。

## 使用方法

| 目的 | 操作 |
|---|---|
| 添加组件 | 托盘/菜单栏图标 → **Add widget** |
| 切换悬浮与侧边栏 | 托盘图标 → **Switch to Widgets / Sidebar** |
| 调整大小 | 右键组件 → **Resize width**，拖动左/右边缘 |
| 修改主题、透明度、层级 | 右键 → **Theme**、**Background opacity**、**Layer** |
| 编辑组件设置 | 右键 → **Settings…**；窗口保持打开，方便尝试多个更改 |
| 保存/加载布局 | 托盘图标 → **Layouts** |
| 找回丢失的组件 | 托盘图标 → **Reset widget positions** |
| 报告硬件问题 | 托盘图标 → **Hardware report…**，将报告附到 issue |

## 从源码构建

Windows 要求：Windows 10/11 和 [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)。

```powershell
git clone https://github.com/talhazahid/deskstats.git
cd deskstats
dotnet build SysDash.sln -c Release
dotnet run --project src/SysDash.App
```

制作安装程序需要 [Inno Setup 6](https://jrsoftware.org/isdl.php)：

```powershell
powershell -ExecutionPolicy Bypass -File scripts\build-release.ps1 -InstallSdk
```

脚本发布自包含的单文件程序，下载 PawnIO 安装包，并生成 `artifacts\DeskStats-Setup-<version>.exe`。

### macOS 应用

需要 Apple Silicon Mac 和 Node.js 18+，不需要 Xcode。

```sh
cd macos
npm install
npm start
npm run pack
```

`npm start` 从源码运行；`npm run pack` 生成 `dist/DeskStats-darwin-arm64/DeskStats.app` 和 ZIP。

### 仓库结构

| 路径 | 用途 |
|---|---|
| [src/SysDash.Core](../src/SysDash.Core/) | 模型、MVVM 基础、单位、历史、日志、用户数据保护 |
| [src/SysDash.SDK](../src/SysDash.SDK/) | 组件接口、窗口/宿主服务、会话 |
| [src/SysDash.Monitoring](../src/SysDash.Monitoring/) | LibreHardwareMonitor 封装、回退、硬件报告 |
| [src/SysDash.Theming](../src/SysDash.Theming/) | 深浅主题、自适应对比度、响应式布局 |
| [src/SysDash.Layouts](../src/SysDash.Layouts/) | 布局保存与预设 |
| [src/SysDash.Widgets](../src/SysDash.Widgets/) | 组件实现 |
| [src/SysDash.App](../src/SysDash.App/) | 应用组装、侧边栏/悬浮窗口、托盘、设置 |
| [macos/](../macos/) | Apple Silicon Electron 应用、主进程、组件、传感器辅助程序 |
| [installer/](../installer/) | Inno Setup 安装程序，包含 PawnIO |
| [scripts/](../scripts/) | build-release.ps1 构建脚本 |
| [docs/](../docs/) | GitHub Pages 网站与合规说明 |

内部前缀 `SysDash` 是项目最初的代号；产品名为 **DeskStats**。

## 杀毒软件说明

DeskStats 通过 LibreHardwareMonitor 和 PawnIO 读取传感器。与硬件驱动交互可能触发某些安全产品的检测，但不能仅凭这一点认定是误报。若收到警报，请保留隔离，向安全软件厂商提交检测结果和文件以供分析，并在 [GitHub Issues](https://github.com/talhazahid/deskstats/issues) 报告。

## 致谢与来源

- **[Sidebar Diagnostics](https://github.com/ArcadeRenegade/SidebarDiagnostics)**，作者 **ArcadeRenegade**（GPLv3）：原始侧边栏硬件监控项目。DeskStats 将其理念现代化，并改编了传感器选择、单位转换、多显示器/DPI、磁盘及网络采样等逻辑。具体文件见 [NOTICE](../NOTICE) 和 [合规说明](../docs/COMPLIANCE.md)。
- **[LibreHardwareMonitor](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor)**（MPL-2.0）：硬件传感器访问。
- **[PawnIO](https://pawnio.eu/)**：用于读取 CPU 传感器的已签名内核驱动。
- **[Open-Meteo](https://open-meteo.com/)**：天气和空气质量数据，CC BY 4.0，非商业用途免费。
- **[ipify](https://www.ipify.org/)**：可选的公网 IP 查询。
- **[macmon](https://github.com/vladkens/macmon)**（MIT）：macOS Apple Silicon 传感器，无需 sudo。
- **[nowplaying-cli](https://github.com/kirtan-shah/nowplaying-cli)**：macOS 媒体播放信息。
- **Hardcodet.NotifyIcon.Wpf**、**Microsoft.Extensions.DependencyInjection**：托盘图标和依赖注入。

## 许可证

DeskStats 采用 **[GNU GPL v3.0](../LICENSE)**，**不是 MIT 许可证**。因为改编了 GPLv3 的 Sidebar Diagnostics 代码，整个项目必须保留 GPLv3。

- ✅ 可免费用于个人或工作用途。
- ✅ 可阅读、学习和修改源码。
- ✅ 可分享，但分发原版或修改版时必须保留 GPLv3，向接收者提供源码，保留版权及致谢（包括 Sidebar Diagnostics），并明确标注修改。
- ❌ 不可闭源、改为 MIT 等宽松许可证，或移除致谢。

**名称与美术资源：** DeskStats 名称、标志及应用图标不在 GPL 授权范围内。请为分支项目或其他产品选择自己的名称和美术资源。

第三方声明见 [NOTICE](../NOTICE)。以上为通俗摘要，不构成法律意见；以 [LICENSE](../LICENSE) 原文为准。

## 参与贡献

欢迎提交 issue 和 pull request。贡献即表示同意以 GPLv3 发布该贡献。引用其他项目代码时，请保留原始文件头，并将来源加入 [NOTICE](../NOTICE)。报告硬件问题时，请附上托盘 → **Hardware report…** 导出的文件。

## 支持

- 问题与建议：[GitHub Issues](https://github.com/talhazahid/deskstats/issues)
- X / Twitter：[@talhazahid56](https://x.com/talhazahid56)
- Discord：**talha56**
- 网站及隐私政策：[DeskStats](https://talhazahid.github.io/deskstats/)

本文翻译项目文档，不代表应用界面已完整支持中文。

© 2026 DeskStats · 为希望了解电脑运行状态的人打造。
