# 蒙泰瑞 · Terry Hank

[GitHub](https://github.com/TerryHank/terry-hank-lab) · [Gitee](https://gitee.com/TerryHank/terry-hank-lab)

## 两版个人主页

| 版本 | 在线体验 | 原始源码 |
| --- | --- | --- |
| 2.0 · 山谷与点云 | [从我的故事开始](https://terryhank.github.io/terry-hank-lab/) | [查看代码](https://github.com/TerryHank/terry-hank-lab/tree/v2.0.0) · [下载 ZIP](https://github.com/TerryHank/terry-hank-lab/archive/refs/tags/v2.0.0.zip) |
| 1.0 · 机械镜头 | [直接旋转和拆解镜头](https://terryhank.github.io/terry-hank-lab/v1/) | [查看代码](https://github.com/TerryHank/terry-hank-lab/tree/v1.0.0) · [下载 ZIP](https://github.com/TerryHank/terry-hank-lab/archive/refs/tags/v1.0.0.zip) |

主分支的根目录展示第二版，第一版在 `v1/`。两个页面共用字体、视频和三维素材。在线版使用更新后的项目介绍，两个标签保留最初发布时的完整源码。

![Terry Hank · 机器人视觉与 AI 工具开发](assets/art/social.jpg)

我是蒙泰瑞，在广州做机器人视觉和 AI 系统开发。我用相机数据为机器人绘制导航地图，也做 GPU 服务器部署、跨设备任务调度和工程资料管理。这里收录了实际项目、测试记录，以及可以亲手操作的演示。

## 可以试什么

- 滚动进入山谷，看地形上的光点聚成一台视觉装置。把镜头拆开，再打开实时 3D 查看内部结构。视觉装置采用同一份原创几何，分别用于点云采样、离线渲染和按需加载的 Three.js 查看器。
- 点击「作品地图」直达十处内容。电脑横屏可以边读项目经历边操作右侧演示，窄屏按项目依次排列。点击「暂停动效」可改为静态阅读，页面也会识别系统的减少动态效果偏好。
- 扫描一间虚拟房间，切换三维点云和俯视栅格。演示用算法生成的场景解释 [OWL RGB-D](https://github.com/TerryHank/owl-rgbd-semantic-slam) 的建图思路。
- 对照 [阿克曼底盘实测记录](https://github.com/TerryHank/omnifleet-121-ackermann/releases/tag/121-wheel-speed-test-2026-11-15) 的速度指令和反馈。图表只保留相对时间与速度绝对值，指令在采样点之间采用前值保持。
- 在 [PixDol](https://github.com/TerryHank/PixelDoodle/releases/tag/pixdol-v2.1.0-bear) 的网页画板中画图，保存 PNG。调整贝塞尔曲线，观察小车航向的变化。
- [手机 Linux 移植](https://terryhank.github.io/terry-hank-lab/#linux) 记录了我从原厂 ROM 手动分析 Redmi K30 至尊纪念版的启动镜像、对照设备树整理驱动依赖，再结合社区代码编译内核并验证实机启动的过程。三维分层图是示意，另附[我整理的移植工具集](https://github.com/TerryHank/nethunter-pro-skills)。
- 在「多设备协同部署」里，了解远程转码任务如何应对断线、跨设备知识库怎样组织工程资料，以及如何评估板端视觉优化。设备点云为概念示意，网页不会连接真实硬件。

## 本地运行

网站的字体、媒体、传感器模型和脚本都随仓库提供。只需静态文件服务器，从仓库根目录启动即可。

```sh
python -m http.server 8080 --bind 127.0.0.1
```

在浏览器访问 `http://127.0.0.1:8080/`。在浏览器里切换语言，或用 `?lang=en` 进入英文版。使用方向键旋转模型，按空格拆解，用 Home 复位。弹窗可按 Escape 关闭。无 WebGL 2 支持时，保留已渲染视角和组装、拆解功能。

## 修改与检查

使用 Node.js 20 或以上版本。修改实时模型或渲染逻辑后再构建。

```sh
npm ci
npm run build
npm test
```

- `index.html`、`style.css` 与 `voyage.css` 包含页面结构、双语文本和响应式布局。开场的山谷和结尾的工作室使用 AI 生成的场景插画，人物与机器人是故事中的形象。
- `src/voyage.js` 驱动山谷、光学扫描、项目转场和星图导航。`npm run build` 会执行 `tools/sample.mjs`，从可见模型表面取 15,360 个点写入 `data/cloud.js`。手机使用隔点采样，减少绘制负担。
- `src/instrument.mjs` 为原创机械结构与光学镜头，`src/viewer.mjs` 生成摄影棚灯光和实时视图。预渲染帧单独保存在 `assets/art/frames/`。
- `src/scan.js` 与 `src/machines.js` 生成房间扫描和设备点云。前者只做原理演示，后者使用程序构造的尺寸和材质。
- `src/site.js` 处理其余交互，`data/observations.js` 包含小车测试的精简数据。
- `assets/media/` 是网页短片、封面和英文字幕。短片含原创三维动画、AI 配乐，以及两场带有合成讲解的软件实验。

网站不需要登录或云密钥，不收集相机、麦克风或访客联系方式。语言和动效偏好仅保存在浏览器本地。开源库与字体许可见 [licenses](licenses/)。
