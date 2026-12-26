# 蒙泰瑞 · Terry Hank

[打开主页](https://terryhank.github.io/terry-hank-lab/) · [GitHub](https://github.com/TerryHank/terry-hank-lab) · [Gitee](https://gitee.com/TerryHank/terry-hank-lab)

![Terry Hank · 机器人视觉与 AI 工具开发](assets/art/social.jpg)

我喜欢把软件和设备连在一起，看看代码在真实世界里做了什么。这个双语主页把我的机器人、计算机视觉、交互项目和 AI 工具做成可以亲手操作的展示。

## 可以试什么

- 拖动首页的视觉装置，打开镜组，或进入实时 3D 观察零件轮廓。首屏使用同一原创几何的离线渲染，实时查看器按需加载 Three.js。支持关闭自动动效。
- 扫描一间虚拟房间，切换三维点云和俯视栅格。演示用算法生成的场景解释 [OWL RGB-D](https://github.com/TerryHank/owl-rgbd-semantic-slam) 的建图思路。
- 对照 [阿克曼底盘实测记录](https://github.com/TerryHank/omnifleet-121-ackermann/releases/tag/121-wheel-speed-test-2026-11-15) 的速度指令和反馈。图表只保留相对时间与速度绝对值，指令在采样点之间采用前值保持。
- 在 [PixDol](https://github.com/TerryHank/PixelDoodle/releases/tag/pixdol-v2.1.0-bear) 的网页画板中画图，保存 PNG。调整贝塞尔曲线，观察小车航向的变化。
- 打开三部短片，或把工作站、笔记本与板端设备的点云模型转个角度。设备外形为概念示意，交互不会连接任何真实硬件。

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

- `index.html` 与 `style.css` 包含页面结构、双语文本和响应式布局。
- `src/instrument.mjs` 为原创机械结构与光学镜头，`src/viewer.mjs` 生成摄影棚灯光和实时视图。预渲染帧单独保存在 `assets/art/frames/`。
- `src/scan.js` 与 `src/machines.js` 生成房间扫描和设备点云。前者只做原理演示，后者使用程序构造的尺寸和材质。
- `src/site.js` 处理其余交互，`data/observations.js` 包含小车测试的精简数据。
- `assets/media/` 是网页短片、封面和英文字幕。短片含原创三维动画、AI 配乐，以及两场带有合成讲解的软件实验。

网站不需要登录或云密钥，不收集相机、麦克风或访客联系方式。语言和动效偏好仅保存在浏览器本地。开源库与字体许可见 [licenses](licenses/)。
