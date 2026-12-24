# GaitSense · 三维步态监测与训练

[下载 Android 1.4 体验版](https://github.com/saxonlamburt/GaitSensor/raw/refs/heads/main/GaitSense-1.4-preview.apk) · [查看源码](./GaitSense-1.4/) · [下载源码包](https://github.com/saxonlamburt/GaitSensor/raw/refs/heads/main/GaitSense-1.4-source.zip) · [观看七项训练示范](./GaitSense-1.3-tutorial.mp4)

## 1.4 三维图表

- **3D 趋势**分层显示最近 4 秒的三轴角速度。拖动调整视角，点轴读数隐藏或恢复曲线。
- **手机转动**用三维模型展示手机在最近一秒的相对转动，标出净转角。它无法测量人体关节角度或步行路线。
- **平面波形**适合对比波峰的时间。点右上角放大或暂停，暂停显示不会停止前台计步和录制。

<img src="GaitSense-1.4/home-390.png" alt="三维趋势" width="30%"> <img src="GaitSense-1.4/phone-390.png" alt="三维手机转动" width="30%"> <img src="GaitSense-1.4/wide-390.png" alt="放大后的三轴趋势" width="30%">

截图使用模拟信号。请先停稳再操作手机。1.4 与本仓库 1.3 的包名和测试签名一致，可直接覆盖升级。升级前请导出未保存的数据。详见[安装与核对说明](./GaitSense-1.4/README.md)和 [APK SHA-256](./GaitSense-1.4/APK-SHA256.txt)。

## 保留版本 · 1.3

[下载 Android 1.3 体验版](https://github.com/saxonlamburt/GaitSensor/raw/refs/heads/main/GaitSense-1.3-preview.apk) · [观看 51 秒动作示范](./GaitSense-1.3-tutorial.mp4) · [下载源码包](https://github.com/saxonlamburt/GaitSensor/raw/refs/heads/main/GaitSense-1.3-source.zip) · [查看源码与构建说明](./GaitSense-1.3/README.md)

GaitSense 通过手机加速度计与陀螺仪估计步数和步频，支持手持、裤兜和臂包三种放置方式。应用在本机运行，无需联网。

### 1.3 人物动画教程

打开「训练」，选择慢走热身、抬头与摆臂、平稳落脚、坐站练习、扶椅提踵、扶台侧步或放松慢走。可以暂停、拖动、半速播放和重播。看完要领再放好手机练习。动画进度与个人训练计时分别控制。

<img src="GaitSense-1.3/screenshots/home-390.png" alt="监测页面" width="29%"> <img src="GaitSense-1.3/screenshots/lesson2-390.png" alt="平稳落脚动画和足部放大示范" width="29%"> <img src="GaitSense-1.3/screenshots/pose5-390.png" alt="扶台侧步动画" width="29%">

截图中的数值来自模拟信号。手持手机无法测量关节角度或左右受力。动作提示仅供一般练习参考。感到不适时，请立即停止。

### 1.3 安装与核对

- 需要 Android 7.0 或更高版本、系统 WebView、加速度计及陀螺仪。只在前台采样，退出前请导出需要保留的 CSV。
- 1.3 采用独立测试签名和包名，可与 1.1、1.2 共存，旧版进度不会自动迁移。
- 安装后可在「数据」页进行 15 秒防误计自测和手数 20 步核对。
- 可从 [SHA-256 校验文件](./GaitSense-1.3/APK-SHA256.txt) 核对安装包。

### 早期项目目录

- [GaitSense-1.3](./GaitSense-1.3/) 包含本次 APK 的传感器桥接、界面、动画、打包脚本、回归测试和视频渲染代码。
- [GaitSensor_project.xml](./GaitSensor_project.xml) 保留早期 Kotlin 项目资料。旧版 APK 仍可在仓库根目录找到。
