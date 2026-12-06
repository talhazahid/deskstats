# DeskStats — 简体中文

[English](../README.md) · **简体中文** · [Русский](README.ru.md) · [Español](README.es.md) · [Français](README.fr.md)

**DeskStats 是一款免费、开源的桌面系统监控工具，支持 Windows 和搭载 Apple Silicon 芯片的 Mac。** 它将电脑的运行状态显示为桌面小组件，让你在工作、游戏或直播时快速查看重要数据。

![DeskStats 桌面组件](../docs/assets/banner.jpg)

## 主要功能

- **CPU 和 GPU：** 使用率、频率，以及硬件支持的温度、风扇和功耗读数。
- **内存：** 已用和可用内存，以及占用内存较多的应用。
- **网络：** 实时上传、下载速度及会话流量。
- **磁盘：** 容量、剩余空间及读写速度。
- **其他组件：** 时钟、世界时钟、天气、正在播放的媒体和回收站。

组件可以独立放置在桌面上，也可以停靠在侧边栏中。你可以调整大小、主题、透明度和布局，并使用多个显示器。可用读数取决于硬件和平台；硬件功耗组件目前仅支持 Windows。并非每台设备都提供所有传感器数据。

## 下载与安装

从 **[官方下载页面](https://talhazahid.github.io/deskstats/)** 选择对应系统的安装包，也可以查看 [GitHub Releases](https://github.com/talhazahid/deskstats/releases)。

- **Windows：** Windows 10（2004 或更新版本）或 Windows 11，64 位。运行 EXE 安装程序并接受 UAC 提示。部分硬件读数需要管理员权限和 PawnIO 驱动。无需另行安装 .NET。
- **macOS：** macOS 11 或更新版本，Apple Silicon M1 或更新芯片；暂不支持 Intel Mac。打开 DMG，将 DeskStats 拖入“应用程序”。当前应用未经过 Apple 公证；首次启动请参阅 [英文安装说明](../README.md#macos-apple-silicon)。无需 sudo 或额外驱动。

## 开始使用

1. 启动 DeskStats，从 Windows 系统托盘或 Mac 菜单栏打开应用菜单。
2. 使用 **Add widget** 添加需要的组件。
3. 打开组件的设置，调整显示内容、主题和透明度；通过布局菜单保存布局。
4. Windows 用户可通过 **Hardware report…** 导出硬件报告，帮助排查传感器问题。

## 隐私与开源

无需注册账号。Windows 默认启用匿名安装和活动次数统计，可在应用设置中关闭。硬件数据保留在本机；天气和公共 IP 查询等功能会访问对应在线服务。详情见 [隐私政策](https://talhazahid.github.io/deskstats/privacy.html)。

DeskStats 采用 [GPLv3 许可证](../LICENSE)。完整的构建说明、平台差异和第三方项目致谢见 [英文 README](../README.md)。欢迎提交 [问题反馈](https://github.com/talhazahid/deskstats/issues)。

本页是项目文档的翻译，不表示应用界面已完整支持中文。
