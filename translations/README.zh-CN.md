<div align="center">

<img src="../docs/assets/logo-256.png" alt="DeskStats" width="112" height="112">

# DeskStats

[English](../README.md) · [简体中文](README.zh-CN.md) · [Русский](README.ru.md) · [Español](README.es.md) · [Français](README.fr.md)

[Windows (.exe)](https://deskstats.app/downloads/DeskStats-Setup-1.0.56.exe) · [macOS (.dmg)](https://deskstats.app/downloads/DeskStats-1.0.44-arm64.dmg) · [Website](https://deskstats.app/)

<img src="../docs/assets/banner.jpg" alt="DeskStats" width="100%">

</div>

**适用于 Windows 和 macOS（Apple Silicon）的免费系统监控组件。** CPU、GPU、内存、温度、网络与存储信息，可悬浮在桌面上或停靠在侧边栏。

## DeskStats 是什么？

DeskStats 是一款现代硬件监控工具。它读取处理器、显卡、内存、磁盘、网络和温度传感器的数据，以简洁的玻璃风格组件展示。组件可以悬浮在任意显示器的任意位置，也可以停靠在屏幕边缘的侧边栏，两种模式可一键切换。

| | Windows | macOS |
|---|---|---|
| 系统 | Windows 10（2004+）、Windows 11，64 位 | macOS 11 Big Sur 或更新版本 |
| 硬件 | Intel、AMD、NVIDIA、Intel Arc；笔记本与台式机 | Apple Silicon M1、M2、M3、M4、M5，含 Pro/Max/Ultra 型号 |
| 入口 | 系统托盘 | 菜单栏 |
| 传感器 | LibreHardwareMonitor + PawnIO 驱动 | macmon，无需 sudo 或内核扩展 |
| 下载 | [Windows 安装程序](https://deskstats.app/downloads/DeskStats-Setup-1.0.56.exe) | [Mac 磁盘映像](https://deskstats.app/downloads/DeskStats-1.0.44-arm64.dmg) |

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

| 天气 | 世界时钟 |
|:--:|:--:|
| <img width="320" alt="天气" src="../docs/assets/widget-weather.png"> | <img width="280" alt="世界时钟" src="../docs/assets/widget-world-clock.png"> |

---

[安装指南](https://deskstats.app/#download) · [报告问题](https://github.com/talhazahid/deskstats/issues) · [隐私政策](https://deskstats.app/privacy.html)

[源代码和许可证](../README.md#release-source-and-licenses)
