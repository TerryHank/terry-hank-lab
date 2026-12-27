import {addStudies} from './studies.mjs';
// One entry per public case. Each line is an authored Chinese and English pair.
export const groups = [
  ['robotics','机器人','Robotics'],
  ['hardware','嵌入式','Embedded'],
  ['systems','AI 与工具','AI & tools'],
  ['studio','三维交互','3D & interaction'],
  ['films','影像','Films'],
  ['products','实用软件','Apps']
];
const entries=[];
function add(id,group,art,tech,code,copy){
  const pairs=copy.trim().split('\n').map(line=>line.trim().split(' | '));
  if(pairs.length!==7||pairs.some(row=>row.length!==2||row.some(s=>!s.trim())))throw Error('Incomplete translation: '+id);
  const [title,summary,role,challenge,method,outcome,activity]=pairs;
  entries.push({id,group,art,tech,code,title,summary,role,challenge,method,outcome,activity});
}

add('owl',0,0,'RGB-D · SLAM','owl-rgbd-semantic-slam',`
一间房，两张地图 | One room, two maps
让机器人既看清椅子的形状，也能判断从哪一侧绕过去。 | Give a robot both the shape of a chair and a way around it.
三维建图与导航 | Mapping and navigation
摄像头拍到的是一把椅子。机器人要做的是判断，椅腿和墙之间还有多少能走的空间。三维形状和地面通行范围需要不同的表达。 | A camera sees a chair. A rover needs to know how much space remains between its legs and the wall. Shape and clearance call for different views.
在 OWL 里，我从同一批彩色图像和深度关键帧生成三维点云与俯视栅格。点云保留高度，栅格把地面分成小格子，方便对照障碍物的位置。 | In OWL I built a point cloud and a floor grid from the same RGB-D keyframes. One preserves height, the other lays out the obstacles on the floor.
两种视图共用同一个采样时刻。停在一半切换视图，就能看出家具遮住了哪些区域。这里用虚拟房间演示原理，未连接相机。 | Both views share a sampling time. Pause halfway and compare the areas hidden behind furniture. This example uses a synthetic room and no live camera.
拖动时间轴，切换点云和栅格 | Scrub the scan and switch views
`);
add('linux',1,4,'ARM64 · LINUX','nethunter-pro-skills',`
让手机直接启动 Linux | Booting a phone into Linux
没有现成刷机包，我从 Redmi K30 至尊纪念版的原厂 ROM 开始。 | With no ready-made image for my Redmi K30 Ultra, I started from its stock ROM.
原厂 ROM 逆向与系统移植 | Firmware analysis and Linux porting
我想让这台手机按下电源键就进入 Linux 桌面。当时找不到适用于它的 NetHunter Pro 刷机包，先得弄清这块主板怎样启动、外设依赖哪些固件。 | I wanted the power button to take me straight to a Linux desktop. With no suitable NetHunter Pro image, I first had to understand the board and its peripherals.
我手动逆向分析原厂启动镜像，对照设备树及机型叠加层梳理驱动和固件。参考社区的机型适配代码，我独立完成 ARM64 内核编译和启动镜像制作。 | I manually analyzed the stock boot image and matched device tree entries and overlays to drivers and firmware. Building on community work, I compiled the ARM64 kernel and packaged the boot image myself.
实机正常开机进入 Phosh 中文桌面，运行 Linux 7.3.1，根文件系统为 64 GiB。触控、扬声器和蓝牙音频均通过了实机验证。下方展示的是移植过程示意。 | The phone booted into Phosh in Chinese on Linux 7.3.1 with a 64 GiB root filesystem. I verified touch, speaker output and Bluetooth audio on the device. The layered view is an illustration.
切换图层，看移植的三个阶段 | Explore three stages of the port
`);
add('gpu',2,7,'PREFECT · NVENC','',`
断线后，转码只跑一次 | One job, even after a retry
把视频交给远程 GPU，网络恢复后还能找回同一个任务。 | Keep a remote GPU job traceable through a network outage.
服务部署与任务调度 | Deployment and orchestration
从工作电脑发出转码请求后，连接突然中断。此时直接重试，服务器可能把同一段视频再处理一遍。 | Losing a connection after sending a video job leaves the client unsure whether the server accepted it. A blind retry could encode it twice.
我把调度和 GPU 执行分开，重试时沿用原请求编号。原片保留在服务器，工作端只接收预览，调度端先核对文件再同步。 | I separated scheduling from GPU execution and kept the request ID stable across retries. Originals stay on the server. The scheduler verifies previews before sending them back.
断网测试中，两次提交返回同一任务号，重连后原任务完成。两份测试视频在执行端、调度端和工作端的校验值一致。下方可用模拟编号重现这个过程。 | In my outage test, both submissions returned one job ID and the job finished on reconnection. Two test videos matched across all three machines. Try the same sequence with a sample ID below.
模拟一次回执丢失 | Simulate a lost acknowledgement
`);
add('dance',3,12,'KINECT · WEB','tangsancai-demo-v2',`
乐舞胡旋 | Dance of the figurines
观众走到展台前，衣服的颜色决定哪一位唐俑登场。 | The visitor’s clothing helps cast the next dancer in an offline exhibit.
体感交互与展项集成 | Exhibit integration
展厅里有背景、灯光和来往的人。要让角色选择自然，系统得把观众的衣服和周围的颜色分开，还要避免表演中途换角。 | A gallery is full of shifting light and passersby. The installation has to separate clothing from the background, then hold the chosen character throughout a performance.
我用 Kinect 获取骨骼位置，在浏览器里结合服装分割，只统计肩膀和髋部之间的衣物颜色。开场时锁定角色，再按角色表播放入场、舞蹈与谢幕片段。 | I used Kinect joints and a clothing mask to sample the torso. The character is locked at showtime and a cue list selects the entrance, dance and bow clips.
展项可离线运行。这里把摄像头输入替换为手动选色，用一个简化的舞台演示选角与锁定，浏览器不会访问你的摄像头。 | The installation runs offline. This miniature stage models character selection with manual colors and never accesses a camera.
选一种衣服颜色，试试开场锁定 | Cast the dancer and lock the scene
`);
add('chassis',0,1,'STM32 · ROS','omnifleet-121-ackermann/releases/tag/121-wheel-speed-test-2026-11-15',`
车速为什么上不去？ | What held the rover back?
对齐七秒实车数据，追踪速度指令和车轮反馈之间的差距。 | Line up seven seconds of commands and measured wheel speeds.
底盘联调与实车诊断 | Chassis integration and diagnostics
阿克曼小车直线行驶时，指令峰值达到 3 m/s，编码器反馈峰值为 0.296 m/s。两个数字出现在不同的时刻，直接相减会误导判断。 | The speed command peaked at 3 m/s. Encoder feedback peaked at 0.296 m/s at a different instant. Subtracting the peaks would be misleading.
我沿遥控器、ROS 驱动和 STM32 逐段核对，把指令和编码器数据对齐到同一时间轴。图表使用速度绝对值，两次指令之间保持前一个值。 | I traced the controller, ROS driver and STM32, then aligned commands with encoder samples. The chart uses absolute speed and holds the last command between updates.
两路电机的 PWM 输出都达到了上限。曲线保留了当时的响应过程，方便定位下一轮检查的范围。仅凭这段记录还不能确定唯一根因。 | Both motor PWM outputs reached their limits. The trace narrows the next checks, though it cannot identify a single root cause on its own.
拖动时间轴，对比同一时刻的速度 | Compare speeds at the same instant
`);
add('pixdol',1,5,'JAVA · BLE','PixelDoodle/releases/tag/pixdol-v2.1.0-bear',`
从手机到拼豆板 | From phone to bead board
图纸发出后，怎样确认实体拼豆板收到了正确的任务？ | How do you know a design made it to a physical board?
软硬件集成与验收 | Hardware and software integration
顾客在手机上选择图纸，后台管理订单，蓝牙网关把图案送到实体板。任何一个环节超时，都可能让顾客重复投屏。 | Customers choose a pattern on a phone. The server manages the order, and a Bluetooth gateway sends the design to the board. Any timeout can cause a retry.
我参与联调 H5、Java 后台和蓝牙网关，逐张核对设备回执。订单测试单独检查超时退款、结束锁屏和重复投屏计费。 | I integrated the H5 client, Java service and Bluetooth gateway, checking board acknowledgements for each design. Order tests covered refunds, locking and retries.
一块 104 × 104 实体板、六种画布，预期的 48 条图纸回执全部收到。计费流程使用模拟订单验证。这里可以画图、换色并导出 PNG。 | A 104 × 104 board returned all 48 expected receipts across six canvas sizes. Billing tests used simulated orders. Try drawing and exporting a PNG here.
画一幅自己的像素图 | Draw and export a pixel pattern
`);
add('blender',3,13,'BLENDER · USD','video-to-blender-blocking',`
把比赛搬进三维空间 | Rebuilding a basketball shot
从固定机位画面恢复球场、相机与运动轨迹，让镜头可以重新摆放。 | Reconstruct a court, camera and motion from a fixed broadcast shot.
三维重建与镜头设计 | Reconstruction and camera layout
单个镜头里，球在画面中移动的距离同时受透视和真实运动影响。想换一个机位观察这场球，必须先建立一致的空间参照。 | Motion and perspective both affect a ball’s screen position. Moving the virtual camera requires a consistent spatial reference first.
我以场地标线约束相机，把场地、人物动作和篮球轨迹放到同一时间轴，在 Blender 里逐项检查投影与原片是否吻合。 | I use court markings to constrain the camera, align the court, players and ball in time, then compare their projections against the original footage.
工程可在 Blender 中继续编辑，也可输出 Omniverse 的 USD 场景。下方用一条示例抛物线展示同一动作在不同视角下的变化。 | The result can be edited in Blender or exported as a USD scene for Omniverse. This example uses a synthetic arc to show how the same shot changes with perspective.
换个机位看同一条轨迹 | Move the camera around a sample shot
`);
add('mineru',2,8,'MCP · PYTHON','mineru-book-mcp',`
让 AI 读懂长文档 | Long documents for AI
把上传、校验和解析做成 AI 助手可以调用的一项工具。 | Give an assistant a reliable way to transfer and parse long documents.
文档处理工具开发 | Document tooling
处理一本长 PDF，文件传到一半失败和解析失败是两件不同的事。混在一起处理，很难知道该从哪一步重来。 | A failed upload and a failed parse are different problems. A long PDF makes it especially useful to know which stage needs attention.
我将分块传输、完整性校验和 MinerU 解析封装为 MCP 服务。远程解析不可用时，可以切换到本地解析路径。 | I packaged chunked transfer, integrity checks and MinerU parsing as an MCP service with a local parsing fallback.
解析内容还能整理成可复用的技能包。下面的模拟会故意漏掉一块，展示为什么要先确认文件完整。演示不上传文件。 | Parsed content can be packaged as a reusable skill. The demo drops one chunk to illustrate the completeness check. No files are uploaded.
补齐缺失的文档块 | Recover a missing document chunk
`);
add('nyx',1,6,'ARM · OPENCV','',`
更快的视觉跟踪 | Faster visual tracking
单帧跟踪耗时减少 25.9%，整段建图能快多少？ | Tracking time fell 25.9%. How much faster was the complete mapping run?
板端性能优化 | Embedded performance
在 NYX320 上，视觉跟踪只是建图的一部分。只记录这一段，很容易高估整套系统的提速。 | On the NYX320, visual tracking is just one part of mapping. Timing it alone can overstate the benefit.
我复用光流图像金字塔，用滑动求和计算角点响应。两版 C++ 实现都回放同一段 2,047 帧数据，分别测量单帧耗时和整段吞吐量。 | I reused optical flow pyramids and optimized corner responses with sliding sums. I replayed the same 2,047 frames through both C++ builds, measuring latency and throughput separately.
跟踪平均耗时由 22.72 降至 16.84 毫秒，建图则从 16.38 提升到 16.83 FPS。整段增幅约 2.7%，后续排查应覆盖其他环节。 | Mean tracking time fell from 22.72 to 16.84 ms. Mapping moved from 16.38 to 16.83 FPS, about 2.7%. The next investigation should include other stages.
切换局部耗时与整段帧率 | Compare latency and throughput
`);
add('curve',0,2,'BÉZIER · SVG','',`
让小车平稳过弯 | Steering through a curve
拖动两个控制点，观察路线长度和车头方向怎样一起变化。 | Move two control points and watch the path length and heading change.
可交互的数学演示 | Interactive mathematics
起点和终点相同，小车也可能沿着完全不同的路径行驶。想解释转弯，光给出一行曲线方程很难让人直观看懂。 | Two routes can share endpoints and still steer very differently. An equation alone makes that hard to see.
我用三次贝塞尔曲线表示路线，用曲线切线决定车头朝向，并按累计路径长度推进小车。 | A cubic Bézier defines the route. Its tangent sets the heading and cumulative distance determines the rover’s progress.
改变控制点后，路线和读数同步更新。这里演示几何关系，实车还需考虑转向极限、速度和避障。 | Dragging a handle updates the route and readouts together. Real driving also involves steering limits, speed and collision checks.
拖动橙色控制点，再启动小车 | Shape the route and start the rover
`);
add('everything',2,9,'MCP · WINDOWS','codex-everything-mcp',`
帮 AI 找到工程文件 | Finding project files
让助手在 Windows 本地索引里找到文件，先确认搜索服务是否正常。 | Search a local Windows index and tell an empty result from a service failure.
本地检索服务 | Local search service
文件散落在不同工程目录时，找不到结果可能有两个原因。文件名不匹配，或者检索服务本身没有准备好。 | A missing file and an unavailable search service can look the same to an assistant.
我把 Everything SDK 封装为独立 MCP 服务，分别提供文件检索和健康检查。后者检查 SDK 加载和索引数据库状态。 | I wrapped the Everything SDK in a standalone MCP service with separate search and health checks for the SDK and database.
助手能区分“没有匹配项”和“搜索暂不可用”。下方只搜索附带的示例目录，不会读取访客电脑。 | The assistant can distinguish no matches from an unavailable index. This demo searches a sample catalog only and cannot read your computer.
在示例工程中查找文件 | Search a fictional project folder
`);
add('avatar',3,14,'UNITY · SPEECH','',`
让虚拟人接得上话 | A voice for a virtual character
从听清一句话到开口回答，把语音、对话和角色接进 Unity。 | Connect listening, dialogue and speech to a character in Unity.
校级大创项目负责人 | University project lead
对观众来说，角色听完就该回答。对开发团队来说，语音识别、对话处理和语音合成的交接都可能打断这次交流。 | Visitors expect a natural reply. Each handoff between recognition, dialogue and synthesis can interrupt that experience.
我主持校级大创项目，带队把语音识别、对话管理和语音合成接入 Unity，并围绕一轮问答联调各个模块。 | I led a university project to integrate speech recognition, dialogue and synthesis with Unity, testing the handoffs through a full exchange.
项目打通了从语音输入到角色回应的流程。这里用预设文本分步演示一轮问答，不会开启麦克风。 | The project connected spoken input to the character’s response. A scripted exchange illustrates the flow here without using a microphone.
跟随一句话经过三个环节 | Follow one line through the system
`);
add('arm',0,3,'XIAOCHE2 · ROS','Smart_cars',`
小车二号 · 从识别到抓取 | Xiaoche 02 · From sight to grasp
一台四轮小车，怎样把相机看到的色块送到指定位置？ | How does a four-wheel robot move a colored block from sight to delivery?
智能搬运队队长 | Robotics team lead
相机识别了货物，夹爪仍然可能落空。小车停在哪里、相机从哪儿看、机械臂够多远，都影响最后一次抓取。 | Recognizing the object does not guarantee a grasp. The stopping position, camera viewpoint and reach all matter.
我连续三年带队参赛，负责底盘驱动、SLAM 导航、视觉识别和机械臂联调。我的 Smart_cars 仓库里还保留了红色区域中心检测、底盘 PID 控制和舵机程序。 | I led the team for three competition seasons and integrated drive control, SLAM, vision and arm motion. My Smart_cars repository includes red-region detection, chassis PID control and servo code.
团队获 2023 年中国大学生工创赛福建赛区三等奖。网页里的“小车二号”沿用 XIAOCHE2 模型的 140 毫米轴距和约 231 毫米轮距。机械臂外形、货箱和搬运轨迹为演示设计。 | We took third prize in the 2023 Fujian regional competition. Xiaoche 02 preserves the XIAOCHE2 model’s 140 mm wheelbase and roughly 231 mm track. The arm, crate and motion were designed for this demonstration.
调整停车距离，看夹爪能否够到 | Test the limits of a gripper’s reach
`);
add('lora',2,10,'VUE · FLASK · PEFT','',`
从微调到模型发布 | From fine-tuning to release
把训练、试用、审核和发布放进同一套局域网平台。 | Bring training, evaluation, review and release into one local platform.
独立开发 | Independent development
一次训练结束，团队还要知道它用的是什么配置、日志在哪里、谁确认了效果。只留下模型文件，很难复查这些决定。 | A model file alone cannot tell reviewers which settings were used, what happened in training or who approved the release.
我用 Flask 和 Vue 3 搭建管理界面，接入 Transformers 与 PEFT，把 LoRA 任务、训练日志和推理验证关联到模型版本。 | I built the interface in Flask and Vue 3, connected Transformers and PEFT, and linked LoRA jobs, logs and inference tests to model versions.
平台用 MySQL 保留审核记录，并按角色控制发布权限。示例只重现审核次序，不运行真实训练。 | MySQL keeps the review history and role permissions govern publishing. The example models the review sequence without training a model.
走一遍模拟审核流程 | Try a sample review
`);
add('knowledge',2,11,'ENGINEERING HUB','',`
跨设备工程知识库 | A cross-device project index
找到文件以后，继续追问它被哪些工程引用、交付用了哪一版。 | Trace a file to its source device, dependent projects and release version.
系统设计中 | Design in progress
同名文件分散在几台电脑上，最近修改的一份未必是交付时用的那份。设计知识库时，我最关心怎样找回当时的工程状态。 | The most recently edited file may not be the version that shipped. I want to reconstruct a project as it stood at delivery.
我的方案把设备索引、工程归属、版本和依赖分开记录。交付时固定代码提交、模型版本和环境信息，恢复后再检查能否构建。 | The design separates device indexes, ownership, versions and dependencies. A release pins code, models and environment details for a later rebuild.
文件检索和文档解析已有独立工具，知识文件也能按版本同步。跨设备工程依赖追溯仍在设计中。下方使用虚构数据演示查询。 | File search, parsing and versioned note sync are in place. Cross-device dependency tracing remains a design. The example uses fictional records.
切换交付版本，追溯同名文件 | Trace a file across releases
`);
add('optics',3,15,'WEBGL · THREE.JS','',`
一枚会拆开的镜头 | Inside the vision module
一个可拆解的相机镜头，演示如何把机械结构做成网页交互。 | An interactive camera lens study for the web.
三维交互设计 | 3D interaction
怎样让普通浏览器快速看到机械细节，又给想深究的人提供拆解和旋转视角？ | How can visitors see mechanical detail quickly and still inspect the individual parts?
我把镜头、外壳和支架分开建模，沿光轴安排镜片分离的次序。拖动滑块就能逐帧看清镜片、压圈与镜筒的相对位置。 | I modeled the lenses, housing and support separately, then sequenced the parts along the optical axis. The slider reveals the glass, retaining rings and barrel one step at a time.
这里可逐帧检查光学组件的分离顺序。装置为原创概念模型，用于交互展示，尺寸不代表真实相机。 | Scrub through the separation sequence here. This is an original concept model for interaction, not a measured camera.
拖动滑块拆开镜组 | Slide the optics apart
`);
add('portrait',4,16,'FILM 01 · 00:30','',`
三十秒，认识蒙泰瑞 | Meet Tairui Meng
用三个可以核对的工程片段介绍我的工作。 | Three engineering moments tell the story of my work.
个人短片 | Personal reel
把经历缩到三十秒，我选择从机器人看到的房间开始，让人先看到我解决的问题。 | In thirty seconds, I wanted the work to speak first. The film starts with what a robot sees.
从点云切到地面栅格，再对照速度曲线，最后让图案落到实体拼豆板上。三个镜头分别讲感知、反馈和交付。 | A point cloud becomes a floor grid, followed by speed traces and a physical bead board. Each shot focuses on perception, feedback or delivery.
房间是原理演示，车速与回执来自测试记录。短片含原创三维画面和 AI 配乐，可选英文字幕。 | The room is illustrative. Speed and receipt counts come from tests. The film includes original 3D visuals, AI music and English subtitles.
播放个人短片 | Play the reel
`);
add('receipts',4,17,'FILM 02 · 00:30','',`
两张表都是 146 元 | Two totals of ¥146
行数一样，金额也一样，究竟是哪一单出了错？ | The row count and total match. Which order went missing?
数据核对实验 | Reconciliation experiment
在模拟订单里，我故意设置了两笔同为 29 元的订单，让一个重复项恰好抵消一个缺失项。 | In a fictional ledger, I gave two orders the same amount so a duplicate could cancel out a missing payment.
短片先展示两张看似平衡的表，再按订单编号逐项检查。检查重复与遗漏后，才对照金额。 | The film starts with two balanced-looking tables, then compares IDs before amounts.
21 号出现两次，23 号消失了。总额与行数都没变。这段实验使用模拟数据和合成讲解。 | Order 21 appears twice and order 23 is missing. The count and total never change. This film uses simulated data and synthetic narration.
找出藏在合计里的差错 | Find the mismatch
`);
add('retry',4,18,'FILM 03 · 00:30','',`
一次重试，两张贴纸 | One retry, two stickers
我故意丢掉一条确认消息，观察队列里多出的那份任务。 | I dropped an acknowledgement to see how a job could run twice.
软件可靠性实验 | Reliability experiment
任务已经保存，确认消息却没到。屏幕上的超时提示，无法告诉用户后台究竟有没有收到请求。 | The job was saved but the response never arrived. A timeout cannot tell the user what the server did.
我用本地队列重现两种重试方式。第一次给每次提交生成新编号，第二次让同一个请求始终沿用原编号。 | I replayed the retry twice with a local queue, first assigning a fresh ID on each attempt, then keeping one ID across attempts.
使用新编号时队列里有两份任务，沿用原编号并检查重复后只保留一份。短片使用本地实验和合成讲解。 | Fresh IDs left two jobs in the queue. A stable key and a duplicate check kept just one. This is a local experiment with synthetic narration.
看看队列里多了什么 | Watch the queue
`);
addStudies((...args)=>{add(...args);entries.at(-1).study=true});
// Open with a cross-section. Stable URLs do not depend on the display order.
const featured=['radio','owl','linux','packing','gpu','dance','cattle','pixdol','body','vesc','engineering','pattern','wing','follow','multiview'];
const index=new Map(entries.map(c=>[c.id,c]));
export const cases=[...featured.map(key=>index.get(key)),...entries.filter(c=>!featured.includes(c.id))];
