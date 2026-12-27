// Display only portfolio prose and aggregate results. The website never reads a private workspace.
export function addStudies(add) {
 add('radio',1,19,'ESP32-S3 · WI-FI CSI','',`
用 Wi-Fi 感知人在房间里的位置 | Locating a person with Wi-Fi
六个固定节点，一间 6 × 4 米的虚拟房间。人不戴标签，能否仅靠无线信号估计他走到了哪里？ | Six fixed nodes, a virtual 6 × 4 m room and a person wearing no tag. What can changes in the radio signals tell us?
RadioTwin · 无设备定位仿真 | RadioTwin · Device-free localization
人走过房间会改变无线信号的传播。我的目标是从这些变化中估计二维轨迹。实验中，人体只遮挡和散射信号，既不发射信号，也不携带定位器。 | A person walking across a room changes radio propagation. My goal was to recover a 2D track from these changes. In the simulation the person only blocks and scatters signals, without a transmitter or tag.
我用 Sionna RT 模拟六个 ESP32-S3 节点间的 30 条有向链路。模型根据 Wi-Fi 信号强度和信道状态信息（CSI）估计位置，再用滤波器平滑轨迹。参考坐标只用来评分和对照。 | I simulated 30 directed links between six ESP32-S3 nodes in Sionna RT. Signal strength and channel-state changes feed the position model and temporal filtering smooths the track. Reference coordinates are kept separate for evaluation.
同一间已标定的虚拟房间里，轻量指纹模型在一条未参与训练的轨迹上，中位误差为 0.344 米。另一组测试的中位误差为 0.832 米。实验没有验证实体基站或换房后的精度。 | In the same calibrated virtual room, the lightweight fingerprint model reached a median error of 0.344 m on a held-out route. The second test gave 0.832 m. Neither result establishes hardware accuracy or performance in a different room.
移动人物，观察信号路径 | Move the person to explore the radio links
`);
 add('follow',0,20,'POSE · TENSORRT','',`
小车跟丢了人，应该怎么办？ | When a rover loses its target
让跟随系统记住选中的人，在目标消失时暂停，避免转而跟随旁人。 | Preserve the selected person’s identity through occlusion instead of following a bystander.
视觉跟随与手势联调 | Visual tracking and gestures
人被遮挡后再出现，检测器可能给他分配一个新的编号。只按编号或者距离选人，都可能跟错目标。 | A detector can assign a new ID after an occlusion. Picking by ID or proximity alone can switch the target.
我将姿态检测、深度测距、位置预测和外观匹配接到跟随逻辑里。目标消失时停止输出运动指令，保留绑定，重新匹配后才恢复跟随。 | I integrated pose estimation, depth, position prediction and appearance matching. Losing the target stops motion requests but preserves the selection for reacquisition.
隔离测试覆盖了目标丢失、旁人出现和原目标返回。另一段右臂侧举的 31 帧回放里，修正左右关节标号后，误判为前进的帧数从 9 降到 0。这里展示的是回放结果。 | Isolated tests covered loss, distraction and return. On a separate 31-frame right-arm replay, correcting left and right joint labels reduced incorrect forward classifications from nine to zero. This is replay evidence.
对照同一段手势回放 | Compare the gesture replay
`);
 add('packing',0,21,'GAZEBO · ROS 2','',`
第八箱去哪了？ | Where did the eighth carton go?
在一条虚拟装箱线上，夹具松开的那一刻，计数器仍然停在七。 | On a simulated packing line, the counter still reads seven when the gripper lets go.
机器人产线仿真 | Robotic workcell simulation
64 盒鸡蛋，每 8 盒装成一箱。整箱贴标后再送上托盘。最后一箱刚松开时还在运动，这时计数会把放手和放稳混为一谈。 | Sixty-four packs fill eight cartons. The line labels and stacks each carton. Registering the last carton at release would count it while it was still moving.
我在 Gazebo 里把 SCARA 和并联机械臂的装箱工位与贴标、龙门码垛流程接起来，用位置和姿态判断箱子是否真正落座。 | In Gazebo I connected SCARA and parallel-arm packing stations to a shared labeling and palletizing workflow. Position and orientation determine whether a carton has settled.
在这次仿真记录中，夹具松开后箱子又落了近 5 毫米。程序等了 0.43 秒，再核对位置和角度，才确认第八箱。数值来自这次仿真。 | In this run the box dropped nearly 5 mm after release. The simulation waited 0.43 s, checked pose and only then registered carton eight. Those numbers describe this run.
回放最后一箱的确认时刻 | Step through the final handoff
`);
 add('fleet',0,22,'JETSON · NAV2','',`
让移动机器人沿地图行驶 | From a 3D map to a driving route
把激光雷达、惯性测量和轮速反馈接到同一套导航系统里。 | Connect lidar, inertial measurements and wheel feedback to a navigation stack.
ROS 2 导航系统集成 | ROS 2 navigation integration
导航需要同时回答两个问题。车现在在哪里，车前面还能不能走？昨天建立的地图无法反映今天刚被挪动的障碍物。 | Navigation needs both a pose and a current view of free space. Yesterday’s map cannot show an obstacle moved today.
我在 Jetson 上集成激光与惯性里程计，将三维地图投影给 Nav2，再把深度相机点云接入近场障碍物图层。STM32 提供底盘反馈。 | I integrated lidar-inertial odometry on Jetson, projected a map for Nav2 and used RGB-D points for nearby obstacles. An STM32 provided chassis feedback.
全局地图负责路线，局部观测补上眼前的变化。演示只呈现路线和障碍物的关系，没有连接实车。 | The global map supplies a route while the local layer reflects recent changes. The example only illustrates this distinction and has no vehicle connection.
在示例地图上移动障碍物 | Move a sample obstacle
`);
 add('sixaxis',0,23,'ROS 2 · FOXGLOVE','',`
让六轴机械臂动起来 | Bringing a six-axis arm to life
从 CAD 模型到关节反馈，把一次动作同时画成三维姿态和角度曲线。 | Follow a joint command from CAD geometry to an animated arm and angle traces.
机械臂运动仿真 | Manipulator simulation
静态装配图看不出关节是否绕正确的轴旋转。要验证模型的运动关系，得让每一节连杆都跟随控制器的反馈。 | A static assembly cannot show whether each link turns about the right axis. Every joint needs to follow its controller state.
我整理六轴结构，在仿真中接入控制器与坐标变换，再让 Foxglove 把关节数据和模型姿态放到同一时间轴。 | I organized the six-axis model and integrated controllers and coordinate transforms. Foxglove shows joint positions and movement on one timeline.
联调中两个控制器运行，六轴反馈持续变化。模型的质量、惯量和碰撞体采用近似值，演示只说明运动关系。 | Two controllers ran with changing feedback on all six axes. Approximate masses, inertia and collision geometry limit this demonstration to kinematics.
拖动时间查看六轴示例角度 | Scrub six sample joint angles
`);
 add('cart',0,24,'URDF · RVIZ','service_robot_cart_description',`
从送餐车到关节树 | Turning a service cart into a joint tree
拆开一台服务机器人，检查每个轮子和托盘如何连接到车体。 | Trace each tray and wheel back to the frame of a service robot.
机器人结构建模 | Robot modeling
URDF 能正常显示，并不保证关节方向、父子连接和惯量都正确。一个轮轴定义错误，就会让仿真中的车轮朝错误的方向转动。 | A visible URDF can still contain reversed axes, broken links or invalid inertia. A wrong wheel axis becomes obvious only in motion.
我用基本几何体重建服务车，分别核对轮轴、连接关系、根节点和惯性参数，并把检查结果留在工程内。 | I modeled the cart with geometric primitives and checked wheel axes, connectivity, root links and inertia. The report stays with the model.
公开检查报告列出 24 个连杆和 23 个关节。单根、连通、无环以及轮轴检查通过。这里展示结构检查的思路。 | The published report lists 24 links and 23 joints. The root, connectivity, cycle and wheel checks passed. The example illustrates one structural condition.
改变连接数，检查树结构的必要条件 | Check the link and joint counts
`);
 add('visualimu',0,25,'RGB-D · IMU','',`
转弯时，地图为什么会漂？ | When a map drifts in a turn
把实时定位和地图去噪拆成两条处理路径，分别检查延迟与建图质量。 | Separate live localization from map cleanup and measure each on its own terms.
多传感器融合实验 | Multisensor integration study
深度相机、轮速和惯性传感器更新节奏不同。为了得到干净的点云而增加的处理，也会推迟定位结果。 | Cameras, wheels and inertial sensors update at different rates. Cleaning up a point cloud can delay the next pose estimate.
我让定位先使用配准深度，地图分支在自己的副本上做去噪，再用轮速和惯性数据辅助状态估计。 | I sent registered depth to localization first. A separate map branch cleans its own copy, with wheel and inertial data supporting pose estimation.
工程验证过后端吞吐。快速旋转和近距离深度缺失仍会影响地图质量，尚未通过完整建图验收。 | I measured backend throughput. Rapid turns and missing near-field depth still affect the map, so mapping quality remains unverified.
比较两种处理顺序的示例延迟 | Compare two sample processing paths
`);
 add('foxglove',0,26,'ARM64 · ROS 2','foxglove-studio-cn',`
一屏读懂机器人状态 | Robot telemetry at a glance
在 ARM64 桌面和网页上，让操作者看懂地图、点云和车体反馈。 | Make maps, point clouds and vehicle feedback readable on ARM64 and the web.
Foxglove 中文适配与可视化 | Foxglove localization and visualization
机器人在动，地图、关节和仪表却各有自己的刷新速度。联调时，操作者需要知道哪一路数据刚刚更新。 | A robot may be moving while its map, joints and gauges refresh at different rates. Operators need to know which measurement is current.
我基于 Foxglove Studio 适配简体中文，补齐 374 个资源键，并处理常用面板中的硬编码文案。网页端把点云、地图和遥测安排在同一视图。 | I adapted Foxglove Studio for Simplified Chinese, filling 374 resource keys and translating strings in commonly used panels. The web layout combines maps, point clouds and telemetry.
公开仓库保留 ARM64 中文桌面版本和构建说明。这里用模拟数据说明刷新频率怎样影响仪表读数的时效。 | The public repository provides the Chinese ARM64 build and build notes. The demo uses synthetic readings to explain refresh cadence.
调整刷新频率，观察读数间隔 | Change the telemetry refresh rate
`);
 add('vesc',1,27,'ESP32-S3 · VESC','xiaozhi-vesc-carcyd-waveshare-s3',`
一块屏，语音和仪表一起跑 | A talking dashboard
在 3.5 英寸触屏上同时运行小智语音助手、中文仪表和只读遥测。 | Run a voice assistant, a Chinese dashboard and read-only telemetry on a 3.5-inch display.
嵌入式界面与性能调优 | Embedded UI optimization
一边刷新仪表，一边滚动聊天记录，小屏最容易暴露像素搬运和局部刷新的成本。 | Redrawing a gauge while scrolling a chat window exposes the cost of moving pixels on a microcontroller.
我把小智和 CarCYD 仪表集成到 ESP32-S3 上，分别测试全屏重绘、圆环和聊天滚动，还对齐了旋转后的触摸坐标。 | I integrated the voice assistant and CarCYD on ESP32-S3, tested full repaints, gauges and chat scrolling separately, and aligned touch after rotation.
同一设备上，圆环从 45.51 提升到 58.76 FPS，聊天页从 8.68 提升到 19.28 FPS。显示、语音和触控已验证，控制器通讯和车速标定未做实车验证。 | On the same board the gauge rose from 45.51 to 58.76 FPS and chat scrolling from 8.68 to 19.28 FPS. Display, voice and touch were checked. Vehicle telemetry and speed calibration remain unverified.
切换三组设备端帧率记录 | Compare three on-device benchmarks
`);
 add('uvc',1,28,'USB HOST · W5500','',`
把 USB 相机接上网线 | A USB camera over Ethernet
用 ESP32-S3 采集相机画面，通过有线网络送到浏览器。 | Carry frames from a USB camera through an ESP32-S3 to a browser.
视频采集与传输 | Video capture and transport
一台只提供 USB 接口的相机，怎样把画面送到另一台电脑，还能看到接收状态？ | How do you preview a USB-only camera from a different machine and check whether frames are arriving?
我让 ESP32-S3 做 USB 主机，读取 UVC 相机的 MJPEG 帧，经 W5500 转发到 Python 接收端。接收端提供浏览器预览和视频流。 | I used the ESP32-S3 as the USB host, forwarding MJPEG frames over W5500 Ethernet to a Python receiver with a browser preview and stream.
硬件记录中的视频模式为 160 × 120、20 帧每秒。带宽演示按假设的平均帧大小计算，实际 JPEG 帧长随画面变化。 | The hardware setup used a 160 × 120 mode at 20 fps. The estimate below assumes an average compressed frame size, which varies by scene.
改变每帧大小，估算传输量 | Estimate traffic from frame size
`);
 add('palm',1,29,'ONNX · TOF','nyx310-palm-pose-onnx-20261017',`
从手势到掌心距离 | Giving gestures depth
捏合和握拳之外，怎样知道手离镜头有多远？ | Beyond classifying a pinch or grip, how far is the hand from the camera?
手势识别与深度融合 | Hand pose and depth fusion
掌心附近可能同时出现手指边缘和远处背景。只取一个像素的深度，显示距离就容易跳动。 | A palm region can include fingers and distant background. One depth pixel can make the displayed distance jump.
我在电脑端接入手掌检测和手部关键点模型，用掌内区域的 ToF 深度中位数估距，结合单手跟踪和状态规则区分张开、捏合与握拳。 | I integrated palm and landmark models on the host, took median ToF depth inside the palm and applied tracking and pose rules for open, pinch and grip.
电脑端以 NYX310 为测试设备，页面可对照骨架、掌心区域和坐标。这里的深度样本用于解释统计方法。 | I tested the host pipeline with an NYX310. The display links the skeleton, palm region and coordinates. The example below illustrates median depth.
把一个背景点混入掌心样本 | Add a background depth outlier
`);
 add('teaching',1,30,'STM32 · GLB','stm32-teaching-model-deploy-skill',`
让电路板成为三维教材 | An interactive board for teaching
学生点到一个元件时，网页应该指向电路板上真正的那一颗。 | A lesson hotspot should point to the actual component on the board.
CAD 模型与课程交付 | CAD assets for interactive lessons
板卡从 CAD 导出以后，如果所有元件合并成一块，课程就无法单独高亮芯片、排针或接口。 | A single merged mesh makes it hard to highlight a chip, header or connector independently.
我把 STEP、3MF 或 GLB 板卡接入教学网页的流程整理成工具，保留独立几何，更新课程热点和分解视图，再检查网页构建与部署。 | I packaged a workflow for STEP, 3MF and GLB boards, keeping geometry separate and updating hotspots, exploded views and deployment checks.
公开工具覆盖模型交接和网页验收。下面通过概念板的部件选择演示热点对应关系。 | The public workflow covers asset handoff and web checks. The board below is an illustrative component selector.
选择开发板上的元件 | Explore board components
`);
 add('espclass',1,31,'ESP32 · BLE · RFID','',`
从点亮屏幕到读卡 | Embedded labs, one signal at a time
把一块 ESP 开发板拆成可逐个验证的接口实验。 | Break an ESP board into small experiments with observable outputs.
嵌入式实验设计 | Embedded lab design
当屏幕、蓝牙、读卡器和音频一起出问题，很难判断是哪条链路先出了错。 | When the screen, radio, reader and audio all fail together, the first broken connection is hard to spot.
我按外设组织实验，先做引脚和显示检查，再分别验证蓝牙、RFID、声音和无线通信，保留每个环节可单独运行的入口。 | I organized the labs by peripheral, beginning with pin and display checks before separating Bluetooth, RFID, audio and wireless communication.
本地实验目录包含 33 个条目，其中蓝牙 8 个、RFID 9 个、声音 8 个、Wi-Fi 3 个。条目数反映课程覆盖范围，不等于硬件通过率。 | The local set includes 33 entries, with eight Bluetooth, nine RFID, eight sound and three Wi-Fi labs. The counts describe curriculum coverage, not hardware pass rates.
比较各组实验的覆盖范围 | Compare the lab groups
`);
 add('prism',1,32,'CAMERA2 · GTK 4','',`
同一台相机，两套系统 | A camera across two systems
在 Android 和 ARM64 Linux 上，分别走通取景、拍摄和文件回读。 | Follow capture from preview to saved file on Android and ARM64 Linux.
移动影像开发 · 离线测试 | Mobile camera development · offline tests
按下快门只是中间一步。预览能显示，不能证明最终保存的照片可以重新打开。 | A working preview does not guarantee a readable photo on disk. The shutter is only one step in the workflow.
我在 Android 上使用 Camera2，在 Linux 端用 GTK4、PipeWire 和 V4L2 组织采集与界面。两侧都检查取景、拍摄和回读。 | I used Camera2 on Android and GTK4, PipeWire and V4L2 on Linux. Both paths check preview, capture and readback.
Android 14 模拟器与 Linux 测试视频源完成了流程验证。真机多摄切换、镜头标定和实拍画质仍需分别验收。 | An Android 14 emulator and a Linux test source completed the workflow. Physical camera switching, calibration and image quality still require device tests.
切换两套图像采集路径 | Compare the two capture paths
`);
 add('mi8',1,33,'SDM845 · LINUX','',`
第二台手机的 Linux 适配 | Porting Linux to a second phone
换到小米 8 屏幕指纹版，哪些移植经验还可以沿用？ | Which parts of a phone port transfer to the Mi 8 Pro?
移动 Linux 与硬件适配 | Mobile Linux integration
两部手机都能运行 ARM64 程序，但芯片平台和外设不同，内核与固件不能照搬。 | ARM64 applications can run on both phones, but the chipset, firmware and peripherals differ.
我整理小米 8 屏幕指纹版的内核与根文件系统适配，把蜂窝、定位和传感器相关的服务与固件分别记录，方便换版本时逐项检查。 | I organized the kernel and root filesystem work for the Mi 8 Pro, tracking cellular, positioning and sensor services separately for later checks.
这次工程快照记录了 SDM845 内核与 Linux 根文件系统的组合。能进入系统和每个外设都能使用是两项独立验收。 | The snapshot records the SDM845 kernel and Linux root filesystem pairing. Boot and complete peripheral support remain separate milestones.
对照两台手机的适配记录 | Compare the two port snapshots
`);
 add('notch',3,34,'NOTCH · OSC','',`
动作怎样变成舞台信号 | Motion as a stage signal
把 Kinect 的骨骼变化送进 Notch，让画面参数跟着表演动作变化。 | Feed Kinect motion into Notch to drive a scene parameter.
舞台交互与数据联调 | Live interaction and signal routing
舞台画面没有响应时，问题可能出在动作采集、消息转发或场景节点，单看最后一帧很难区分。 | When a scene stops responding, capture, message delivery and scene controls can all be responsible.
我梳理 Kinect 骨骼、OSC 消息与 Notch 参数之间的对应关系，并把工程素材和数据流说明放在一起，便于复查现场效果。 | I mapped skeletal inputs to OSC messages and Notch controls, keeping the signal diagram alongside the scene assets.
页面用手臂高度模拟一条控制信号，展示取值映射。原展项的场景与媒体素材没有嵌入。 | This illustration maps an arm height to one control value. It does not include the original show media.
用动作幅度控制光环 | Drive the light rings
`);
 add('leap',3,35,'LMC2 · ONNX','',`
让手部追踪可以重复验证 | Repeatable hand-tracking tests
同一对双目图像，多跑一次会不会得到相同输出？ | Does replaying the same stereo input give the same result?
双目手部追踪研究 | Stereo hand-tracking research
依赖上一帧状态的跟踪程序，冷启动和预热后的结果可能不同。只看关节有没有动，很难判断实现是否一致。 | A tracker can behave differently at startup and after warm-up. Watching joints move does not prove reproducibility.
我分别保留初始状态、回放输入和逐值对照结果，用相同图像比较不同运行模式，并检查冷启动和连续回放。 | I kept initial state, stereo inputs and value-level comparisons together, testing startup and continuous replay under multiple modes.
六个共享结构模式各用 32 对图与独立 C++ 实现逐值核对。这个结果限定在相应模式和样本内，不能代表任意手势的真实空间精度。 | Six shared-structure modes were checked value by value against an independent C++ implementation on 32 pairs each. This does not measure absolute hand accuracy in new scenes.
查看模式与图像对的测试矩阵 | Explore the test matrix
`);
 add('body',3,36,'KINECT · 3D POSE','',`
把每一帧骨架对齐 | Matching a skeleton frame by frame
24 帧、每帧 32 个关节。把整段动作拆开，定位偏差从哪一帧开始。 | Compare 32 joints on each of 24 frames to isolate where a difference starts.
离线人体骨骼拟合 | Offline body fitting
两套骨架看起来很像，一个指尖仍可能相差十几厘米。验证时，我关心每一个关节在每一帧的位置。 | Two skeletons can look alike while a fingertip is several centimeters off. I needed a position check for every joint in every frame.
我用同步深度、主动红外和标定数据做单人离线拟合，与原厂程序在同一录像上的三维关节输出逐项比较。 | I used synchronized depth, active infrared and calibration data for offline fitting, then compared joint positions with the vendor program on the same recording.
在这段指定录像的 24 帧内，768 个关节位置与参考输出逐位一致。这是实现一致性验证，不是人体真实位置的零误差声明。 | All 768 joint positions matched the reference bit for bit in that 24-frame clip. This is an implementation comparison, not a claim of zero physical error.
按帧查看一致性检查的覆盖量 | Count joint comparisons by frame
`);
 add('colab',2,37,'COLAB · PYTHON','codex-colab-node',`
合上电脑后，任务怎么办？ | Keeping track of a cloud job
为远程计算记录任务状态，让重新打开的客户端知道该从哪里继续。 | Preserve job state so a returning client can pick up a cloud workflow.
云端任务管理 | Cloud jobs
浏览器断开后，一个运行中的任务可能已经完成、仍在执行，或者计算环境已回收。盲目重跑会浪费算力。 | After a disconnect the job may have finished, still be running or lost its runtime. A blind retry wastes compute.
我在 Colab 接入层保存请求和运行环境标识，用后台任务定期同步状态，重连时先查原任务，再处理结果回传。 | I retained request and runtime IDs in a Colab integration. A background worker syncs state, checks the existing job and collects results after reconnecting.
公开实现包含任务状态机和回传逻辑。能否续作仍取决于云端环境与已保存的结果。 | The public implementation includes a job state machine and retrieval logic. Recovery depends on the remote runtime and saved outputs.
模拟重连时的三种状态 | Explore three reconnection states
`);
 add('graph',2,38,'MCP · SVG','fireworks-graph-mcp',`
让技术图能自动检查 | Checking diagrams before rendering
先检查节点位置和连线，再把一份结构数据输出成多种图。 | Check a graph’s layout before producing a family of diagrams.
技术图形服务 | Diagram service
一张流程图导出成功，两个节点仍可能叠在一起。图形能生成和内容能读清，需要分别检查。 | Two overlapping nodes can survive an otherwise successful export. Readability needs its own checks.
我把图数据接收、几何校验和渲染封装为 MCP 服务，支持 SVG、PNG 和离线 HTML，并为大文件提供分块下载与校验。 | My MCP service joins graph input, geometry checks and export to SVG, PNG and standalone HTML. Large outputs support chunked retrieval and verification.
下方用两个可移动节点演示重叠检查。排版判断依据是图形边界，语义正确性仍由作者核对。 | Move the nodes to see a bounding-box collision test. The author still checks what the diagram means.
移动节点，找出重叠边界 | Find a node collision
`);
 add('disk',2,39,'GDU · WIZTREE','disk-tools-mcp',`
空间被什么占了？ | What filled the drive?
让目录体积、文件类型和磁盘使用情况能在同一份报告里核对。 | Compare directory sizes and file types in a single storage report.
跨平台工具封装 | Cross-platform tooling
工程目录中，源文件、构建缓存和测试结果常常混在一起。只看文件夹大小，无法判断里面是什么。 | Source, caches and test artifacts often share a folder. Its total size does not explain the contents.
我用 MCP 统一调用 gdu 目录扫描和 Windows 上可选的 WizTree 导出，给助手提供结构化结果，便于按目录与类型比较。 | I wrapped gdu directory scans and optional WizTree exports on Windows, exposing structured results for comparison by folder and type.
演示使用虚构的存储清单，可以试算不同类别占比。网页不扫描电脑，也不会删除任何文件。 | The sample inventory illustrates proportions. This page never scans your computer or removes files.
对照三类文件的占用 | Compare three storage categories
`);
 add('docsite',2,40,'MARKDOWN · MCP','md_crawl_mcp',`
把技术文档带到离线环境 | Taking documentation offline
识别文档站的目录和 Markdown 源文，保留页面之间的阅读顺序。 | Identify a documentation tree and preserve its reading order offline.
文档采集与整理 | Documentation tooling
有些文档站在浏览器中用脚本载入正文。只保存首页，断网后打开可能只剩一个空壳。 | Some documentation sites load the text separately. Saving the shell alone can leave an empty page offline.
我为公开提供 Markdown 的站点做了 Docsify 优先的检测与采集工具，按目录遍历源文。另一个服务封装网页采集流程。 | I built a Docsify-first tool that follows public Markdown sources through the navigation tree. A separate service wraps general page collection.
工具有明确的适用范围，动态渲染站点需要其他处理。下方只遍历一组内置示例链接。 | The Markdown tool requires accessible source documents. The example traverses a bundled link graph only.
改变遍历深度，查看收录页面 | Explore a sample document tree
`);
 add('agent',2,41,'DESKTOP · I18N','agent-orchestrator-zh',`
让协作面板说中文 | A Chinese workspace for agents
把任务进度、消息和待决事项放在同一套中文界面里。 | Put task progress, messages and pending decisions in one Chinese interface.
开源软件本地化 | Open-source localization
多人或多个开发工具一起工作时，最容易漏掉的往往是某一项任务为什么停下，以及谁能作决定。 | When several tools contribute, the hard question is often who can resolve a blocked task.
我在上游 Agent Orchestrator 的基础上制作中文监控面板，保留项目、计划、审查和用量视图，区分执行细节与需要用户决定的问题。 | I localized the upstream Agent Orchestrator dashboard while keeping its projects, plans, reviews and usage views. It distinguishes routine details from decisions for the user.
中文版保留上游说明和版本信息。示例只展示问题如何分流，不会发起任务或调用外部服务。 | The Chinese edition retains upstream documentation and version information. This example illustrates routing without starting any external work.
看看哪些问题需要人工决定 | Classify a sample project decision
`);
 add('thermal',2,42,'TELEMETRY · POWER','pc-power-thermal',`
读懂电脑的功耗曲线 | Reading a laptop power trace
同一个数字，可能是上限、驱动请求，也可能是当下真正消耗的功率。 | A power figure may be a limit, a request or an actual measurement.
系统性能诊断 | Systems diagnostics
一台笔记本显示 41 W，持续负载时却只有 22 W。若先把显示值当成实际功耗，就会沿着错误方向排查。 | A laptop displayed 41 W but sustained only 22 W. The two readings described different things.
我把供电、温度、限频和风扇采样整理成诊断工具，区分物理主机和子系统，再将不同来源的数据按时间对齐。 | I built a sampling workflow for power, temperature, throttling and fans. It distinguishes physical hosts from subsystems and aligns observations by time.
两轮各 120 秒的记录分别对齐了 103 和 107 个有效样本。网页示例只读展示覆盖率，不会调整设备设置。 | Two 120-second runs produced 103 and 107 aligned samples. This example compares counts without changing device settings.
切换两轮采样记录 | Compare the two measurement runs
`);
 add('engineering',2,43,'PREFECT · GIT','',`
让几台电脑分工协作 | One workspace across machines
把知识文件、任务记录和远程 GPU 回执放进一个工程站。 | Bring notes, job records and remote GPU receipts into one workstation view.
多机部署与工程管理 | Multi-host deployment
资料、算力和交付文件分散在不同机器上。工作电脑上的一份旧预览，并不能证明服务器刚刚完成了新任务。 | Notes, compute and output files live on different machines. A local preview may belong to an older job.
我把运行台、任务调度、GPU 执行和文件回传接起来。知识文件按 Git 版本同步，任务按编号核对时间、执行状态与产物。 | I integrated the dashboard, scheduler, GPU worker and verified delivery. Git tracks notes while job IDs connect timestamps, status and outputs.
交付记录覆盖四个桌面端环境。演示使用匿名角色展示职责，工程文件的跨设备引用和依赖管理仍是另一项设计。 | The deployment records cover four desktop environments. This diagram anonymizes their roles. A full cross-device dependency index remains a separate design.
追踪一个任务怎样回到工作端 | Trace a job through the workspace
`);
 add('localai',2,44,'CPU · GPU · NPU','',`
本地模型究竟跑在哪里？ | Where is inference running?
在同一台笔记本上比较不同推理后端，先弄清是哪一个模型在回答。 | Before comparing accelerators, confirm which model actually served the request.
本地推理与环境验证 | Local inference checks
切换后端时，旧服务可能还占着原来的端口。界面选了新配置，发出的请求却可能仍然命中旧模型。 | When switching backends, an old server can retain its port and keep answering requests.
我用相同的中文短题比较 CPU、核显和 NPU 方案，同时检查服务返回的模型编号和关闭后的端口释放情况。 | I compared CPU, integrated GPU and NPU options on the same Chinese prompts, checking the returned model ID and port release at shutdown.
这个流程验证测试对象是否一致。不同设备支持的模型和算子范围不同，页面不提供没有统一条件的速度排名。 | These checks establish test identity. Hardware support differs, so no performance ranking is inferred here.
比对请求和返回的模型编号 | Compare request and response IDs
`);
 add('cattle',2,45,'POINTNET · 3D','',`
从三维点云估算牛只体重 | Estimating weight from point clouds
合并两套记录，先去掉 103 条重复项，再从头比较三种估重方法。 | I removed 103 duplicate records before comparing three weight estimation methods.
数据治理与模型复测 | Dataset curation and benchmarking
同一头牛在两个目录里可能有不同编号。混着计算会让部分样本被重复计权，也会模糊作者筛选集和全量数据的区别。 | The same animal may have different IDs in two collections. Counting it twice biases the sample and obscures differences between subsets.
我把 257 条记录整理成 154 头牛，保留编号映射和不同视角。用每头牛的人工测量值对照 PointNet、DeepCowNet 和几何回归预测。 | I reconciled 257 records into 154 animals, retained ID mappings and views, and checked three methods against measured weights.
全部 154 头的平均绝对百分比误差分别为 12.49%、35.84% 和 10.59%。几何法多用了右视数据并采用留一验证，因此不能直接据此判断模型优劣。 | On 154 animals, MAPE was 12.49%, 35.84% and 10.59% respectively. The geometric method also used a side view and leave-one-out validation, so the figures are not a controlled ranking.
切换方法，核对输入和验证口径 | Check the inputs behind each result
`);
 add('multiview',3,46,'PBR · BLENDER','multiview-image-to-3d',`
从几张照片到可编辑模型 | From multiple views to a 3D asset
把外形重建和表面着色拆开，方便从不同阶段继续制作。 | Separate geometry reconstruction from surface work so each can be revised independently.
三维资产制作流程 | 3D asset production
正面轮廓吻合，不代表背面的体积也正确。贴图还可能把几何缺陷暂时盖住。 | A good front silhouette does not guarantee a correct back. A texture can hide geometry errors.
我将 Pixal3D 多视图重建、SUPRA-Tex 材质生成与 Blender 复查连起来。已有网格时直接进入材质环节，保留独立检查几何的机会。 | I linked Pixal3D reconstruction, SUPRA-Tex material generation and Blender inspection. Existing meshes can enter at the material stage.
流程已整理成公开工具。下方用示意机位解释视角覆盖范围，不能据此推算真实重建精度。 | The public workflow includes inspection steps. The sample illustrates camera coverage, not reconstruction accuracy.
改变机位数量，比较角度间隔 | Compare camera spacing
`);
 add('letters',3,47,'SVG · TYPOGRAPHY','',`
让中文海报保留可改的字 | Keeping poster text editable
把文字作为独立排版层，改一个字时保留底图和布局。 | Keep type on an editable layer so a correction preserves the artwork.
图形排版与导出 | Typography and export
用图像直接承载整段中文，发现错字时可能需要重做画面。工程图里，数字和单位还必须逐个核对。 | Text embedded in an image is difficult to correct. Measurements and units also require exact spelling.
我把原生文字保留在 SVG 中，再导出 PNG，借助独立的文字层调整字号、间距和换行。 | I keep native SVG text editable and export PNGs after adjusting type size, spacing and line breaks.
这套制作流程可以复用在海报和示意图上。试着修改标题，观察文字层怎样随内容变化。 | The workflow applies to posters and technical graphics. Try editing the title to update the text layer.
编辑一行矢量标题 | Edit an SVG heading
`);
 add('wing',3,48,'GLB · ANIMATION','',`
小羽的前脚藏在哪？ | Where is the bird’s front foot?
骨骼名字叫 FrontFoot，沿着层级追过去，它竟然在翅膀里。 | A bone called FrontFoot turns out to belong to the wing.
角色绑定与科普影像 | Rig inspection and visual storytelling
一只鸟的骨架里为什么会有“前脚”？单看节点名字很容易误判它控制的是哪一部分。 | A bone’s name alone can be misleading. The parent chain tells us which part of the mesh moves with it.
我核对 GLB 里的 35 根骨骼和 16 段动作，把模型表面、顶点点云和骨骼连线放在同一动画时间轴上，跟踪收翼动作。 | I examined 35 bones and 16 clips in the GLB, aligning the surface, vertices and joint connections to inspect wing folding.
这套模型中，FrontFoot 位于肩膀和前臂下游。真正的脚爪属于另一条腿部链路。“前脚”是模型里的命名。 | In this rig, FrontFoot descends from the shoulder and forearm. The claws belong to a separate leg chain. The name is specific to this model.
对比翅膀和脚爪的骨骼层级 | Compare wing and foot hierarchies
`);
 add('fit',5,49,'A4 · PDF','tiny-automation-lab',`
图纸为什么越拼越偏？ | Why the last peg drifts
第一个孔对齐后，最后一个孔偏了一格。差别藏在打印比例里。 | The first hole lines up but the last one misses a peg. Print scale explains the drift.
打印校准与教学设计 | Print calibration
29 根定位柱之间只有 28 段间距。若把整张图纸的外框尺寸当作首尾中心距，会把测量误差带进校准。 | Twenty-nine pegs form 28 gaps. The outer paper dimensions are not the center-to-center distance.
我用 5 毫米间距的拼豆板做例子，按首尾中心距生成对照标尺，把打印缩放换算成毫米偏移。 | For a 5 mm peg pitch I used the end-to-end center distance to convert print scaling into millimeters of drift.
设计距离为 140 毫米。按 96% 打印会缩成 134.4 毫米，相差 5.6 毫米。这里是几何计算，没有使用真实打印机测量。 | The design spans 140 mm. At 96% scale it becomes 134.4 mm, a 5.6 mm difference. These are geometric calculations, not printer measurements.
调整比例，观察末端偏移 | Adjust the print scale
`);
 add('stock',5,50,'CSV · INVENTORY','tiny-automation-lab',`
少一百颗，为什么多买一包？ | When 100 beads cost a whole bag
把一张图纸换算成一堂手工课的采购清单。 | Turn a pattern into a shopping list for a craft class.
豆量单 · 分色库存与补货 | Inventory planning
同一幅图案做八份，需要把每种颜色的用量分别乘以人数，再扣掉库存。只算总粒数会漏掉某种颜色的缺口。 | For a class of eight, demand must be calculated by color before subtracting inventory. A grand total can hide a shortage.
我让工具导入用豆表，按颜色算出需求、缺口和整包采购量。小芽鸟图纸里，每份需要 148 颗 F11。 | My tool imports a bead table and calculates demand, shortage and whole bags per color. Each bird pattern needs 148 beads of F11.
八份共需 1,184 颗。每包 500 颗，库存 200 颗时买两包，库存 100 颗时要买三包。库存和包装是演示假设。 | Eight copies need 1,184 beads. With 500 per bag, a stock of 200 needs two bags while 100 needs three. Inventory and pack size are illustrative.
换个库存数，重算采购量 | Recalculate bags from stock
`);
 add('photo',5,51,'CANVAS · JPEG','',`
尺寸不变，照片能压到多小？ | Fitting a photo into a file limit
宽高合规，文件却太大。怎样分别处理像素、背景色和文件体积？ | A photo can meet the pixel dimensions but miss the file-size limit.
小照尺 · 浏览器图像工具 | Browser photo utility
不同表单对尺寸、底色和文件大小各有要求。为了过大小限制而直接缩小照片，可能又让像素尺寸不合格。 | Forms can constrain pixels, background and file size separately. Resizing to save bytes may break the dimension rule.
我做了一个在浏览器本地处理的工具，把尺寸设置、底色精调、压缩和导出检查分开。 | I separated dimensions, background adjustment, compression and export checks in a local browser tool.
这里用程序绘制的测试图，在固定分辨率下实时编码 JPEG，显示当前浏览器给出的实际字节数。照片内容不同，结果也会不同。 | This demo encodes a generated JPEG at fixed resolution and reports actual byte counts from your browser. Other images will yield different sizes.
固定像素，改变 JPEG 质量 | Keep pixels fixed and vary JPEG quality
`);
 add('pixops',5,52,'JAVA · RUST','PixelDoodle/releases/tag/pixdol-v2.1.0-bear',`
门店看板为什么会变慢？ | Speeding up a shop dashboard
从重复请求追到利用率计算，用录制用例核对新旧版本的结果。 | Trace repeated requests and compare two implementations on replayed inputs.
门店运营系统与性能优化 | Shop software and performance
同一张看板要显示设备、订单和利用率。一次刷新反复取数和计算，设备数量增加时等待会更明显。 | A dashboard combines device state, orders and utilization. Repeated queries and calculations slow it down as the fleet grows.
我合并请求、减少查询字段，把利用率计算迁到 Rust，保留 Java 回退路径，再逐组核对结果。 | I consolidated requests, trimmed returned fields and moved utilization calculations to Rust with a Java fallback. I compared both outputs case by case.
在 200 台虚拟设备、1 万笔模拟订单的本机测试中，9 轮请求的中位耗时从 300.66 降至 18.22 毫秒。216 组录制用例的计算结果一致。 | On a local workload of 200 virtual devices and 10,000 synthetic orders, the median across nine runs fell from 300.66 to 18.22 ms. All 216 replay cases matched.
比较优化前后的请求耗时 | Compare request latency
`);
 add('pattern',5,53,'CANVAS · PATTERN','tiny-automation-lab',`
把一张图片变成拼豆图纸 | Turning a picture into a bead pattern
一张 29 × 29 的图纸有 841 个格子，真正需要的豆子取决于图案。 | A 29 × 29 pattern has 841 cells. How many actually need beads?
格格拼 · 离线制图工具 | Offline pattern design
给手工课备料时，透明背景、留白和色号都会影响实际需求。把所有格子算满，会高估用量。 | Transparency, blank cells and palette choices change demand. Counting every grid cell can overestimate supplies.
我把图片采样、颜色归类、分色用量和打印图纸放进一个离线网页，让设计结果直接变成备料输入。 | My offline page links image sampling, palette assignment, bead counts and printable patterns. Its output feeds the inventory tool.
下方用独立生成的示例图案展示留白怎样变化。每个点亮的格子计一颗，颜色分开统计。 | The demo uses a separate generated pattern. Each filled cell counts as one bead, with totals by color.
改变图案大小，统计实际用豆 | Count the filled cells
`);
}
