# 蒙泰瑞 · Terry Hank

[GitHub](https://github.com/TerryHank/terry-hank-lab) · [Gitee](https://gitee.com/TerryHank/terry-hank-lab)

## 两版个人主页

| 版本 | 在线体验 | 原始源码 |
| --- | --- | --- |
| 2.0 · 山谷与点云 | [从我的故事开始](https://terryhank.github.io/terry-hank-lab/) | [查看代码](https://github.com/TerryHank/terry-hank-lab/tree/v2.0.0) · [下载 ZIP](https://github.com/TerryHank/terry-hank-lab/archive/refs/tags/v2.0.0.zip) |
| 1.0 · 机械展台 | [直接操作小车二号](https://terryhank.github.io/terry-hank-lab/v1/) | [查看代码](https://github.com/TerryHank/terry-hank-lab/tree/v1.0.0) · [下载 ZIP](https://github.com/TerryHank/terry-hank-lab/archive/refs/tags/v1.0.0.zip) |

主分支的根目录展示第二版，第一版在 `v1/`。两个页面共用字体、视频和三维素材。在线版使用更新后的项目介绍，两个标签保留最初发布时的完整源码。

![Terry Hank · 机器人视觉与 AI 工具开发](assets/art/social.jpg)

我是蒙泰瑞，在广州做机器人视觉和 AI 系统开发。我用相机数据为机器人绘制导航地图，也做 GPU 服务器部署、跨设备任务调度和工程资料管理。这里收录了实际项目、测试记录，以及可以亲手操作的演示。

## 可以试什么

- [认识小车二号](https://terryhank.github.io/terry-hank-lab/#about)。山谷中的光点聚成一台四轮搬运机器人。点「演示搬运」，看它对准、夹取、抬升、运送和放下红箱子。点「分步查看」可逐步检查抓取时机。
- [打开作品地图](https://terryhank.github.io/terry-hank-lab/atlas/index.html)，查看六个领域的 54 个独立案例。可按技术、项目或能力检索，例如“室内定位”“ESP32”“机械臂”和“知识库”。拖动展品可以旋转，双击复位。拖动下方刻度或按左右键切换作品，聚焦模型时方向键改变视角。点「总览」查看完整目录。点击「暂停动效」可改为静态阅读，页面也会识别系统的减少动态效果偏好。
- 扫描一间虚拟房间，切换三维点云和俯视栅格。演示用算法生成的场景解释 [OWL RGB-D](https://github.com/TerryHank/owl-rgbd-semantic-slam) 的建图思路。
- 对照 [阿克曼底盘实测记录](https://github.com/TerryHank/omnifleet-121-ackermann/releases/tag/121-wheel-speed-test-2026-11-15) 的速度指令和反馈。图表只保留相对时间与速度绝对值，指令在采样点之间采用前值保持。
- 在 [PixDol](https://github.com/TerryHank/PixelDoodle/releases/tag/pixdol-v2.1.0-bear) 的网页画板中画图，保存 PNG。调整贝塞尔曲线，观察小车航向的变化。
- [手机 Linux 移植](https://terryhank.github.io/terry-hank-lab/#linux) 记录了我从原厂 ROM 手动分析 Redmi K30 至尊纪念版的启动镜像、对照设备树整理驱动依赖，再结合社区代码编译内核并验证实机启动的过程。三维分层图是示意，另附[我整理的移植工具集](https://github.com/TerryHank/nethunter-pro-skills)。
- 在「多设备协同部署」里，了解远程转码任务如何应对断线、跨设备知识库怎样组织工程资料，以及如何评估板端视觉优化。设备点云为概念示意，网页不会连接真实硬件。

## 为什么是小车二号

我在大学里连续三年带智能搬运队。程序可以给出色块的位置，小车却必须停得准，夹爪也要在合适的时机闭合。这次搬运把我做过的视觉识别、底盘控制和机械臂联调放到了同一段动作里。

[Smart_cars 原工程](https://github.com/TerryHank/Smart_cars) 的 XIAOCHE2 底盘模型给出了 140 mm 轴距和约 231 mm 轮距。网页沿用这个比例和四个带斜向滚子的轮子。机械臂外观、货箱、路径与配色专为演示设计，不能用于推断原车负载、精度或实际运行速度。旧版的相机头保留为[镜头拆解实验](https://terryhank.github.io/terry-hank-lab/atlas/optics.html)。

## 作品地图

[RadioTwin 无线感知](https://terryhank.github.io/terry-hank-lab/atlas/radio.html) 展示 6 个固定 ESP32-S3 节点在 6 × 4 米虚拟房间内的定位实验。拖动人物或关闭一个节点，可观察路径关系。页面把几何示意、离线指纹评估和另一轮同帧算法对照分开标注。没有将仿真误差当作真实住宅里的测量精度。

[全部作品](https://terryhank.github.io/terry-hank-lab/atlas/index.html?view=grid) · [机器人与导航](https://terryhank.github.io/terry-hank-lab/atlas/index.html?set=robotics&view=grid) · [嵌入式与感知](https://terryhank.github.io/terry-hank-lab/atlas/index.html?set=hardware&view=grid) · [AI 与工程工具](https://terryhank.github.io/terry-hank-lab/atlas/index.html?set=systems&view=grid) · [三维交互](https://terryhank.github.io/terry-hank-lab/atlas/index.html?set=studio&view=grid) · [技术影像](https://terryhank.github.io/terry-hank-lab/atlas/index.html?set=films&view=grid) · [实用软件](https://terryhank.github.io/terry-hank-lab/atlas/index.html?set=products&view=grid)

[三维建图](https://terryhank.github.io/terry-hank-lab/atlas/owl.html) · [手机移植](https://terryhank.github.io/terry-hank-lab/atlas/linux.html) · [远程 GPU](https://terryhank.github.io/terry-hank-lab/atlas/gpu.html) · [乐舞胡旋](https://terryhank.github.io/terry-hank-lab/atlas/dance.html) · [重试实验](https://terryhank.github.io/terry-hank-lab/atlas/retry.html)

每个案例都可以单独转发，含项目背景、我的工作、结果和一个可操作的演示或短片。三维展品是按项目主题设计的概念模型。没有 WebGL 2 的浏览器仍可通过高清渲染图和分类目录访问案例。

## 本地运行

网站的字体、媒体、三维模型和脚本都随仓库提供。只需静态文件服务器，从仓库根目录启动即可。

```sh
python -m http.server 8080 --bind 127.0.0.1
```

在浏览器访问 `http://127.0.0.1:8080/`。在浏览器里切换语言，或用 `?lang=en` 进入英文版。聚焦小车后使用方向键旋转模型，按空格播放或暂停，Home 复位。弹窗可按 Escape 关闭。无 WebGL 2 支持时，可用 18 个预渲染姿态查看搬运步骤。

## 修改与检查

使用 Node.js 20 或以上版本。修改实时模型或渲染逻辑后再构建。

```sh
npm ci
npm run build
npm test
```

- `index.html`、`style.css` 与 `voyage.css` 包含页面结构、双语文本和响应式布局。开场的山谷和结尾的工作室使用 AI 生成的场景插画，人物与机器人是故事中的形象。
- `src/voyage.js` 驱动山谷、光学扫描和项目转场。`npm run build` 会执行 `tools/sample.mjs`，从可见模型表面取 15,360 个点写入 `data/cloud.js`。手机使用隔点采样，减少绘制负担。
- `src/carrier.mjs` 定义小车和双连杆运动学，`src/carrier-view.mjs` 负责 WebGL 渲染，`src/carrier-player.js` 管理播放、逐步查看和降级。`assets/carrier/` 是封面与分步渲染图。
- `src/instrument.mjs`、`src/viewer.mjs` 和 `assets/art/frames/` 保留独立镜头实验的模型与分解素材。
- `src/scan.js` 与 `src/machines.js` 生成房间扫描和设备点云。前者只做原理演示，后者使用程序构造的尺寸和材质。
- `src/site.js` 处理其余交互，`data/observations.js` 包含小车测试的精简数据。
- `assets/media/` 是网页短片、封面和英文字幕。短片含原创三维动画、AI 配乐，以及两场带有合成讲解的软件实验。

网站不需要登录或云密钥，不收集相机、麦克风或访客联系方式。语言和动效偏好仅保存在浏览器本地。开源库与字体许可见 [licenses](licenses/)。

## 维护作品集

编辑 `tools/catalog.mjs` 和 `tools/studies.mjs` 的中英内容，更新 `tools/keywords.mjs` 中的搜索别名，运行 `npm run build`，由 `tools/atlas.mjs` 生成 `atlas/` 下的目录、案例和站点地图。交互代码在 `src/atlas.js`、`src/experiments.js` 与 `src/showroom.mjs` 中。两版主页共用这个目录，历史标签内容保持不变。

展品几何在 `src/artifacts.mjs` 与 `src/studies.mjs` 中。更新几何后，可用 Blender 5.2 重新渲染。以下命令在仓库根目录运行，输出目录请单独建立在仓库外。

```sh
node tools/studio.mjs ../render-work
blender --factory-startup -b --python-exit-code 1 -P tools/stills.py -- ../render-work 1920 32
```

核对预览后，将带 `-1920.webp` 后缀的成图按项目编号存为 `assets/atlas/<id>.webp`。日常构建直接使用随仓库提供的图片，不依赖 Blender。

小车封面使用同一套导出脚本，模型名为 `carrier`。分步渲染名为 `carrier-0` 至 `carrier-100`，只需生成 `src/carrier-player.js` 的 `frames` 列表中的位置。封面为 1920 像素正方形，分步图为 900 像素正方形。
