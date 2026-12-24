# GaitSense · 步态监测与训练

[下载 Android 1.3 体验版](https://github.com/saxonlamburt/GaitSensor/raw/refs/heads/main/GaitSense-1.3-preview.apk) · [观看 51 秒动作示范](./GaitSense-1.3-tutorial.mp4) · [下载源码包](https://github.com/saxonlamburt/GaitSensor/raw/refs/heads/main/GaitSense-1.3-source.zip) · [查看源码与构建说明](./GaitSense-1.3/README.md)

GaitSense 通过手机加速度计与陀螺仪估计步数和步频，支持手持、裤兜和臂包三种放置方式。应用在本机运行，无需联网。

## 1.3 人物动画教程

打开「训练」，选择慢走热身、抬头与摆臂、平稳落脚、坐站练习、扶椅提踵、扶台侧步或放松慢走。可以暂停、拖动、半速播放和重播。看完要领再放好手机练习。动画进度与个人训练计时分别控制。

<img src="GaitSense-1.3/screenshots/home-390.png" alt="监测页面" width="29%"> <img src="GaitSense-1.3/screenshots/lesson2-390.png" alt="平稳落脚动画和足部放大示范" width="29%"> <img src="GaitSense-1.3/screenshots/pose5-390.png" alt="扶台侧步动画" width="29%">

截图中的数值来自模拟信号。手持手机无法测量关节角度或左右受力。动作提示仅供一般练习参考。感到不适时，请立即停止。

## 安装与核对

- 需要 Android 7.0 或更高版本、系统 WebView、加速度计及陀螺仪。只在前台采样，退出前请导出需要保留的 CSV。
- 1.3 采用独立测试签名和包名，可与 1.1、1.2 共存，旧版进度不会自动迁移。
- 安装后可在「数据」页进行 15 秒防误计自测和手数 20 步核对。
- 可从 [SHA-256 校验文件](./GaitSense-1.3/APK-SHA256.txt) 核对安装包。

## 项目目录

- [GaitSense-1.3](./GaitSense-1.3/) 包含本次 APK 的传感器桥接、界面、动画、打包脚本、回归测试和视频渲染代码。
- [GaitSensor_project.xml](./GaitSensor_project.xml) 保留早期 Kotlin 项目资料。旧版 APK 仍可在仓库根目录找到。
