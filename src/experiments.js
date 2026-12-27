'use strict';
(()=>{
 const root=document.documentElement;
 const $=s=>document.querySelector(s);
 const caseId=document.body.dataset.case;
 const t=(zh,en)=>root.lang==='en'?en:zh;
 const mode=fn=>{fn();new MutationObserver(fn).observe(root,{attributes:true,attributeFilter:['lang']})};
 const bound=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
 const fmt=n=>n.toLocaleString('en-US');
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 function rows(names,values,scale=Math.max(...values,1),unit='',dec=0){
   return names.map((n,i)=>'<div class="study-stat"><span>'+esc(n)+'</span><strong>'+values[i].toFixed(dec)+unit+'</strong><div><i style="width:'+bound(values[i]/scale*100,0,100)+'%"></i></div></div>').join('');
 }
 if(caseId==='radio'){
   // Geometry only. A node pair is drawn once and counted in both directions.
   const cv=$('#room'),ctx=cv.getContext('2d'),play=$('#walk'),switchNode=$('#station-test');
   const stations=[[.15,.15],[3,.15],[5.85,.15],[5.85,3.85],[3,3.85],[.15,3.85]];
   const sx=x=>60+140*x,sy=y=>600-140*y;
   let x=3,y=2,live=6,step=0,dragging=false,raf=0,last=0,selected=0;
   const past=[];
   const dot=(a,b,r,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(a,b,r,0,2*Math.PI);ctx.fill()};
   function line(a,b,c,d,col,width){
     ctx.strokeStyle=col;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();
   }
   function paint(){
     ctx.clearRect(0,0,960,640);ctx.fillStyle='#0b1a28';ctx.fillRect(0,0,960,640);
     ctx.strokeStyle='#5d8298';ctx.lineWidth=2;ctx.strokeRect(60,40,840,560);
     for(let n=1;n<12;n++)line(sx(n/2),40,sx(n/2),600,'#aacadc20',1);
     for(let n=1;n<8;n++)line(60,sy(n/2),900,sy(n/2),'#aacadc20',1);
     const px=sx(x),py=sy(y);
     let hits=0;
     for(let i=0;i<live;i++)for(let j=i+1;j<live;j++){
       const [a,b]=stations[i],[c,d]=stations[j],u=c-a,v=d-b;
       const w=bound(((x-a)*u+(y-b)*v)/(u*u+v*v),0,1);
       const pass=Math.hypot(x-a-u*w,y-b-v*w)<.185;
       if(pass)hits+=2;
       line(sx(a),sy(b),sx(c),sy(d),pass?'#ff8953':'#5bd3dc64',pass?5:2.1);
     }
     for(let i=1;i<past.length;i++)line(...past[i-1],...past[i],'rgba(255,221,169,'+(i/past.length)*.83+')',4);
     ctx.textAlign='center';ctx.font='600 22px monospace';
     stations.forEach(([a,b],i)=>{
       const c=sx(a),d=sy(b),active=i<live;
       dot(c,d,24,active?'#6cd9d737':'#5a74802b');dot(c,d,15,active?'#85eae6':'#6a7d8e');dot(c,d,7,'#0e2532');
       ctx.fillStyle=active?'#c7f7f4':'#8294a4';ctx.fillText('S'+(i+1),c,b>2?d+49:d-31);
     });
     ctx.textAlign='left';ctx.fillStyle='#8aadc5';ctx.font='19px monospace';ctx.fillText('6 m × 4 m',61,628);
     dot(px,py,46,'#ff8e4a20');dot(px,py,31,'#fcb87977');dot(px,py,25,'#ff713a');dot(px,py-5,10,'#fff7e5');
     ctx.fillStyle='#fff7e5';ctx.beginPath();ctx.ellipse(px,py+12,15,6,0,0,Math.PI*2);ctx.fill();
     $('#xy').textContent=x.toFixed(2)+' / '+y.toFixed(2);
     $('#paths').textContent=live*(live-1);$('#crossing').textContent=hits;
   }
   function move(a,b){
     x=bound(a,.2,5.8);y=bound(b,.2,3.8);past.push([sx(x),sy(y)]);if(past.length>88)past.shift();paint();
   }
   function controls(){
     play.setAttribute('aria-pressed',String(!!raf));
     switchNode.setAttribute('aria-pressed',String(live===5));
     play.querySelector('span').textContent=raf?t('暂停路线','Pause path'):t('播放示例路线','Play sample path');
     switchNode.querySelector('span').textContent=live===5?t('恢复第六个节点','Restore node six'):t('关闭一个节点','Disable a node');
   }
   function halt(){cancelAnimationFrame(raf);raf=0;last=0;controls()}
   function advance(now){
     if(last)step+=Math.min(now-last,70)/1000;last=now;
     move(3+2.33*Math.sin(.49*step),2+1.32*Math.sin(.98*step));
     if(step>=2*Math.PI/.49){step=0;halt()}else raf=requestAnimationFrame(advance);
   }
   play.onclick=()=>{if(raf)halt();else{past.length=0;raf=requestAnimationFrame(advance);controls()}};
   switchNode.onclick=()=>{live=live===6?5:6;controls();paint()};
   const pointer=e=>{const r=cv.getBoundingClientRect();move(((e.clientX-r.left)/r.width*960-60)/140,(600-(e.clientY-r.top)/r.height*640)/140)};
   cv.onpointerdown=e=>{if(e.button||!e.isPrimary)return;halt();past.length=0;dragging=true;cv.setPointerCapture(e.pointerId);pointer(e)};
   cv.onpointermove=e=>{if(dragging&&e.isPrimary)pointer(e)};
   cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=()=>{dragging=false};
   cv.onkeydown=e=>{
     const k={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];
     if(k){e.preventDefault();halt();move(x+k[0],y+k[1])}
   };
   document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()});
   function showScores(){
     document.querySelectorAll('[data-score]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
     const names=selected===2?['RadioTwin RTI','Spaxel']:[t('中位误差','Median error'),'P90'];
     const values=[[.344,.615],[.832,2.217],[1.622,2.073]][selected];
     const copy=[
       t('轻量指纹模型 · 同房间新轨迹，900 帧按 10 厘米分格覆盖 458 个位置。P90 表示九成样本的误差不超过这个值。','Lightweight fingerprints · 900 frames on a new route in the same room, covering 458 positions on a 10 cm grid. P90 bounds 90% of errors.'),
       t('相同模型 · 另一批 70 帧，覆盖 57 个位置。中位误差超过了 0.75 米的实验目标。','Same model · a separate 70 frames spanning 57 positions. Median error exceeds the 0.75 m target.'),
       t('另一轮 396 帧仿真回放，两项均为中位误差。这里的 RTI 与前两组指纹模型不同，不能跨组排名。','A separate 396-frame simulation replay. Both numbers are medians. RTI is distinct from the fingerprint model, so compare only within this panel.')
     ];
     $('#scores').innerHTML=rows(names,values,2.5,' m',3)+'<p>'+copy[selected]+'</p>';
   }
   document.querySelectorAll('[data-score]').forEach((b,i)=>b.onclick=()=>{selected=i;showScores()});
   mode(()=>{controls();showScores();paint()});
   return;
 }
 const plot=$('#readout'),control=$('#parameter'),caption=$('#explain'),opts=$('#controls .toggles'),scope=$('#scope-text');
 const statistic=(name,val,unit='')=>'<div class="metric"><small>'+esc(name)+'</small><b>'+esc(val)+' <em>'+esc(unit)+'</em></b></div>';
 const duo=(a,b)=>'<div class="data-pair">'+a+b+'</div>';
 const draw=(html,message,real=false)=>{plot.innerHTML=html;caption.textContent=message;scope.textContent=real?t('项目记录','Project records'):t('原理示意','Illustrative example')};
 const sampleSvg=body=>'<svg class="study-svg" viewBox="0 0 520 206" aria-hidden="true">'+body+'</svg>';
 const circle=(x,y,r,col='#ff8454')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>';
 const line=(x,y,u,v,color='#91b8d1',w=2)=>'<path d="M'+x+' '+y+' L'+u+' '+v+'" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round"/>';
 const card=(x,y,w,h,col)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="6" fill="'+col+'"/>';
 const dots=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 function options(z,e,update){
   control.parentElement.hidden=true;
   let selected=0;
   function refresh(){
     opts.replaceChildren(...(t(z,e)).map((name,i)=>{
       const b=document.createElement('button');b.type='button';b.textContent=name;b.className='demo-action';b.setAttribute('aria-pressed',String(selected===i));
       b.onclick=()=>{selected=i;refresh();opts.children[i].focus({preventScroll:true})};return b;
     }));
     update(selected);
   }
   mode(refresh);
 }
 function dial(zh,en,lo,hi,v,fn,step=1){
   opts.hidden=true;control.min=lo;control.max=hi;control.step=step;control.value=v;
   control.oninput=()=>{const val=+control.value;$('#unit-label').textContent=t(zh,en)+' · '+val;control.setAttribute('aria-label',t(zh,en));fn(val)};
   mode(control.oninput);
 }
 const blue='#6cd4d7',fire='#ff8353',slate='#334c63',cream='#fff1cf';
 function matrix(n,columns,highlight,tilt=0){
   const gap=Math.min(476/columns,176/Math.ceil(n/columns));
   return sampleSvg(dots(n,i=>card(260-columns*gap/2+(i%columns)*gap,14+Math.floor(i/columns)*gap,gap*.84,gap*.84,i<highlight?(i%3===tilt?blue:fire):slate)));
 }
 switch(caseId){
   case 'follow':
     options(['修正前','修正后'],['Before','After'],i=>{
       const count=i?0:9;
       draw(rows([t('误判为前进','Wrong forward'),t('其他输出','Other')],[count,31-count],31),i?t('同一段 31 帧，28 帧识别为后退，3 帧待命。这是回放，不是实车动作。','Same 31 frames. 28 reverse, 3 idle. This is a replay, not a driving test.'):t('右臂侧举，31 帧里有 9 帧被判成前进。','Nine of 31 right-arm frames were classified as forward.'),true);
     });break;
   case 'packing':
     options(['松开夹具','等待落稳','确认入箱'],['Release','Settle','Verify'],i=>{
       const boxes=dots(8,j=>card(49+j%4*108,118-Math.floor(j/4)*81-(j===7&&!i?22:0),100,74,j===7?i===2?blue:fire:slate));
       draw(sampleSvg(line(27,196,493,196)+boxes)+statistic(t('确认箱数','Confirmed cartons'),i===2?8:7,'/ 8'),[t('夹具已松开，最后一箱仍在下落。图中位移放大显示。','The last carton is still moving. Its displacement is exaggerated.'),t('仿真等待 0.43 秒，接着核对落点和角度。','The simulation waits 0.43 s before checking pose.'),t('位置与角度通过检查，才将计数改为 8。','Position and angle both pass. The count reaches eight.')][i]);
     });break;
   case 'fleet':
     dial('障碍物横向偏移（厘米）','Lateral offset (cm)',-80,80,15,n=>{
       const blocked=Math.abs(n)<42;
       draw(sampleSvg(card(12,63,496,80,'#20374c')+line(51,103,479,103,blocked?fire:blue,4)+circle(60,103,20,cream)+card(244,88-n,32,30,fire)+circle(478,103,9,blue)),blocked?t('障碍物进入示例通道，需要重新检查路线。','Obstacle intersects the example corridor. Recheck the route.'):t('障碍物不在示例通道内。此图只演示投影关系。','Outside the example corridor. This is a projection illustration only.'));
     });break;
   case 'sixaxis':
     dial('动作进度（%）','Motion (%)',0,100,31,n=>{
       const angles=Array.from({length:6},(_,i)=>Math.round(72*Math.sin(n*Math.PI/50+i*.72)));
       draw(sampleSvg(dots(6,i=>{const x=58+81*i,a=angles[i]*Math.PI/180;return circle(x,92,35,slate)+line(x,92,x+Math.sin(a)*28,92-Math.cos(a)*28,i%2?fire:blue,5)+circle(x,92,5,cream)+'<text fill="white" x="'+x+'" y="160" text-anchor="middle" font-size="18">'+angles[i]+'°</text>'})),t('每个表盘表示一个关节。示例角度不代表实机限位。','One dial per joint. The angles are not physical limits.'));
     });break;
   case 'cart':
     dial('关节数','Joint count',20,26,23,n=>draw(matrix(24,8,Math.min(n+1,24))+statistic(t('连杆数减关节数','Links minus joints'),24-n),n===23?t('满足树结构的数量条件。还要检查连通性和环路。','Count condition met. Connectivity and cycles still need checking.'):t('24 个连杆的树形结构需要 23 条连接。','A tree with 24 links requires 23 connections.')));break;
   case 'visualimu':
     dial('地图去噪示例耗时（毫秒）','Example cleanup time (ms)',0,70,21,n=>draw(rows([t('先去噪再定位','Sequential'),t('定位与去噪分开','Independent branch')],[15+n,15],85,' ms'),t('假设定位固定耗时 15 毫秒，只比较是否等待地图分支，未计入共享资源开销。','Assumes 15 ms localization and ignores shared-resource contention.')));break;
   case 'foxglove':
     dial('刷新频率（Hz）','Refresh rate (Hz)',1,30,10,n=>draw(sampleSvg(dots(n,i=>line(20+480*i/n,50,20+480*i/n,165,i%2?blue:fire,4)))+statistic(t('理想刷新间隔','Ideal interval'),(1000/n).toFixed(1),'ms'),t('一秒内的刷新时刻。不含网络传输延迟。','Refresh points in one second, excluding network delays.')));break;
   case 'vesc':
     options(['全屏重绘','圆环','聊天滚动'],['Repaint','Gauge','Chat'],i=>{
       const values=[[18.41,26.18],[45.51,58.76],[8.68,19.28]][i];
       draw(rows([t('首轮','First build'),t('优化后','Updated')],values,60,' FPS',2),t('同一开发板的固定场景测试，预热约 1 秒，采样约 5 秒。','Same board and scene. About one second of warm-up and five seconds of sampling.'),true);
     });break;
   case 'uvc':
     dial('平均每帧（KiB）','Average frame (KiB)',2,40,12,n=>draw(duo(statistic(t('每秒负载','Payload'),n*20,'KiB/s'),statistic(t('视频数据','Video rate'),(n*20*1024*8/1e6).toFixed(2),'Mb/s')),t('按每秒 20 帧估算，不含协议开销。','At 20 frames per second, excluding protocol overhead.')));break;
   case 'palm':
     dial('背景点深度（毫米）','Background depth (mm)',610,2600,1600,n=>{
       const v=[592,603,610,600,n];const med=[...v].sort((a,b)=>a-b)[2];
       draw(rows([t('平均值','Mean'),t('中位数','Median')],[v.reduce((a,b)=>a+b)/5,med],1100,' mm',1),t('五个样本中只移动一个背景点。其余四个点都在 600 毫米附近。','Only one of five samples changes. The other four are near 600 mm.'));
     });break;
   case 'teaching':
     options(['芯片','排针','接口'],['Chip','Pins','Port'],i=>{
       const c=k=>i===k?fire:slate;
       draw(sampleSvg(card(75,11,368,184,'#065c63')+card(206,49,95,96,c(0))+dots(15,j=>card(99+j*20,161,12,23,c(1)))+card(396,54,59,76,c(2))+dots(12,j=>line(199,54+j*7,185,54+j*7,cream))),[t('独立网格可单独选中微控制器。','A separate mesh lets the lesson highlight the MCU.'),t('沿一排引脚标记接口位置。','Identify connector positions along the header.'),t('让课程热点和模型部件一一对应。','Tie the lesson hotspot to its model part.')][i]);
     });break;
   case 'espclass':
     {
       const cs=[8,9,8,3,5];
       dial('已学条目','Completed entries',0,33,11,n=>draw(rows(t(['蓝牙','RFID','声音','Wi-Fi','基础与检查'],['Bluetooth','RFID','Sound','Wi-Fi','Basics']),cs,9),t('实验目录共 33 项。假设完成 ','33 lab folders. Completing ')+n+t(' 项，进度约为 ',' entries gives ')+Math.round(n/33*100)+'%'));
     }break;
   case 'prism':
     options(['Android','Linux'],['Android','Linux'],i=>drawFlow(i?['V4L2','PipeWire','GTK4']:['Camera2','Preview','JPEG'],i?t('Linux 使用测试视频源核对回读。','Linux checks file readback using a test source.'):t('Android 在模拟器上验证拍摄流程。','Capture was tested on an Android emulator.')));break;
   case 'mi8':
     options(['小米 8 屏幕指纹版','K30 至尊纪念版'],['Mi 8 Pro','K30 Ultra'],i=>drawFlow(i?['K30 Ultra','ARM64','7.3.1']:['Mi 8 Pro','SDM845','5.12.15'],t('两次移植的快照。内核版本仅对应该轮测试。','Kernel versions identify these two porting snapshots.')));break;
   case 'notch':
     dial('抬手高度（%）','Hand height (%)',0,100,66,v=>draw(sampleSvg(dots(7,j=>'<circle cx="260" cy="103" r="'+(8+j*(4+v*.112))+'" fill="none" stroke="'+(j%2?fire:blue)+'" stroke-width="2"/>'))+statistic('OSC',(v/100).toFixed(2)),t('把动作映射到 0 至 1 的参数，再改变光环。页面未连接传感器。','A normalized 0–1 signal drives the rings without a connected sensor.')));break;
   case 'leap':
     dial('对照模式数','Modes to compare',1,6,6,n=>draw(matrix(192,32,n*32)+statistic(t('模式与图像对组合','Mode and pair combinations'),n*32),t('每行 32 对图。不同模式复用同一批输入，不能当成 192 对不同图像。','Each row uses the same 32 pairs. The 192 combinations are not distinct inputs.')));break;
   case 'body':
     dial('对照帧数','Frames compared',1,24,24,n=>draw(matrix(768,48,n*32)+statistic(t('关节位置对照数','Joint position checks'),32*n),t('每帧 32 个关节。计数表示这段录像的检查覆盖量。','32 joints per frame. The count describes coverage of this recording.')));break;
   case 'colab':
     options(['仍在运行','已经完成','环境回收'],['Running','Completed','Expired'],i=>drawFlow(['JOB 07',...[[t('仍在执行','Running'),t('继续查询','Poll')],[t('已完成','Done'),t('同步结果','Sync')],[t('已回收','Expired'),t('查存档','Inspect')]][i]],t('同一个任务编号。重连时先查询状态，再决定是否重跑。','Keep the original ID. Check state before resubmitting.')));break;
   case 'graph':
     dial('节点间距','Node spacing',0,260,144,n=>{
       const a=182-n/2,b=182+n/2;
       draw(sampleSvg(line(a+78,100,b+78,100,cream,6)+card(a,56,156,88,blue)+card(b,56,156,88,n<156?fire:slate))+statistic(t('重叠宽度','Overlap'),Math.max(0,156-n),'px'),t('两个节点均宽 156 像素。只检查同一水平线上的矩形。','Both nodes are 156 pixels wide and on the same row.'));
     });break;
   case 'disk':
     options(['按用途','按格式'],['By purpose','By file type'],i=>draw(rows(i?['MP4','BIN','ZIP','MD']:t(['视频素材','编译缓存','交付包','笔记'],['Footage','Build cache','Release','Notes']),i?[32,18,9,1]:[28,14,17,1],35,' GB'),t('同一份 60 GB 模拟清单，从两个角度归类。网页没有读取本机文件。','Two views of one sample 60 GB catalog. No local files are read.')));break;
   case 'docsite':
     dial('目录深度','Link depth',0,3,2,n=>{
       const count=2**(n+1)-1;
       draw(sampleSvg(dots(4,j=>dots(2**j,i=>{
         const x=(i+.5)*520/(2**j),a=(Math.floor(i/2)+.5)*520/(2**(j-1));
         return (j?line(a,22+52*(j-1),x,22+52*j,j<=n?blue:slate):'')+circle(x,22+52*j,10,j<=n?fire:slate);
       })))+statistic(t('已遍历页面','Visited pages'),count),t('模拟站点每页有两个下级入口，深度为 0 时只取首页。','Each sample page has two children. Depth zero visits only the root.'));
     });break;
   case 'agent':
     options(['参数已有记录','目标发生变化','范围不明确'],['Known parameter','New goal','Unclear scope'],i=>drawFlow([t('待决事项','Question'),t('查项目记录','Check notes'),i?t('交用户决定','Ask user'):t('核对执行','Verify')],i?t('记录不能替用户决定新的目标或授权。','A new goal or permission needs a user decision.'):t('在现有范围内复用已确认的参数。','Use the confirmed parameter within its agreed scope.')));break;
   case 'thermal':
     options(['第一轮','第二轮'],['First run','Second run'],i=>draw(duo(statistic(t('采样时长','Duration'),120,'s'),statistic(t('对齐样本','Aligned samples'),i?107:103)),t('两轮时长相同。样本数表示时间对齐后的可用记录量。','Equal duration. Counts refer to aligned observations.'),true));break;
   case 'multiview':
     dial('机位数','Camera count',2,12,6,n=>draw(sampleSvg(circle(260,103,37,cream)+dots(n,i=>{const a=i*2*Math.PI/n,x=260+181*Math.cos(a),y=103+87*Math.sin(a);return line(x,y,260,103,blue)+circle(x,y,10,fire)}))+statistic(t('均匀角度间隔','Uniform spacing'),+(360/n).toFixed(1),'°'),t('机位均匀环绕物体。真实拍摄还要考虑遮挡、纹理和上下视角。','An even orbit cannot resolve occlusions or missing elevation views.')));break;
   case 'engineering':
     options(['提交','执行','核验','同步'],['Submit','Run','Verify','Sync'],i=>drawFlow([t('工作端','Client'),t('调度端','Scheduler'),t('执行端','Worker')],[t('创建任务并记住编号。','Create a job and retain its ID.'),t('执行端读取原片，生成预览。','The worker makes a preview from its local source.'),t('调度端核对文件，再发出交付回执。','The scheduler verifies the file and issues a receipt.'),t('工作端接收预览，保留任务编号与版本关系。','The client retains the preview and its job reference.')][i],[0,2,1,0][i]));break;
   case 'localai':
     options(['一致','旧模型响应','未响应'],['Match','Stale server','No reply'],i=>draw(duo(statistic(t('请求','Requested'),'B'),statistic(t('返回','Returned'),['B','A','—'][i])),[t('编号相同，可以进入下一项对照。','IDs agree. Continue the comparison.'),t('响应来自旧模型，该轮不能计入新模型成绩。','The old model replied. Exclude this sample.'),t('没有收到响应，保留为失败记录。','No response. Retain it as a failure.')][i]));break;
   case 'cattle':
     options(['PointNet','DeepCowNet',t('几何回归','Geometry')],['PointNet','DeepCowNet','Geometry'],i=>{
       const all=[12.49,35.84,10.59],small=[8.34,8.15,9.25];
       draw(rows([t('合并后 154 头','Merged · 154'),t('原处理集 ','Original subset · ')+(i===2?61:86)],[all[i],small[i]],40,'%',2),i===2?t('平均绝对百分比误差。几何回归使用顶视和右视，采用留一验证。','MAPE. Geometry uses top and side views with leave-one-out validation.'):t('平均绝对百分比误差。网络输入为去背景顶视点云。86 头原处理集含训练来源动物。','MAPE. The network uses top-view point clouds. The original 86 include animals from training.'),true);
     });break;
   case 'letters':{
     control.parentElement.hidden=true;
     const edit=document.createElement('input');edit.type='text';edit.maxLength=22;edit.value='Terry Hank';edit.className='letter-box';opts.append(edit);
     edit.oninput=()=>{
       const msg=edit.value||' ';const count=Array.from(msg).reduce((sum,c)=>sum+(c.codePointAt(0)>255?1:.6),0);
       draw(sampleSvg(card(16,32,488,144,'#102c42')+line(31,136,489,136,fire)+'<text x="260" y="118" font-size="'+bound(455/count,15,73)+'" fill="#fff" font-weight="600" text-anchor="middle">'+esc(msg)+'</text>'),t('文字作为 SVG 文本绘制，输入只在当前页面使用。','This SVG text stays local to the page.'));
     };
     mode(()=>{edit.setAttribute('aria-label',t('标题','Title'));edit.oninput()});break;
   }
   case 'wing':
     options(['翅膀','脚爪'],['Wing','Claw'],i=>drawFlow(i?['UpLeg','Leg','Foot']:['Arm','ForeArm','FrontFoot'],i?t('脚爪所在的层级从腿部向下延伸。','The claw belongs to the leg chain.'):t('这套模型的 FrontFoot 接在前臂骨后，控制翅膀末端。','Here FrontFoot follows the forearm and controls the tip of the wing.')));break;
   case 'fit':
     dial('打印比例（%）','Print scale (%)',90,105,96,n=>{
       const len=140*n/100;
       draw(sampleSvg(dots(29,i=>circle(29+i*15.6,67,5,blue)+circle(29+i*15.6*n/100,139,5,fire)))+duo(statistic(t('打印中心距','Printed span'),len.toFixed(1),'mm'),statistic(t('末端偏移','End drift'),Math.abs(140-len).toFixed(1),'mm')),t('上排是原图，下排是打印件。29 个点之间共 28 段，设计总长 140 毫米。','Top: original. Bottom: print. 29 pegs have 28 gaps over 140 mm.'));
     });break;
   case 'stock':
     dial('现有库存（颗）','Beads in stock',0,1300,200,n=>{
       const missing=Math.max(1184-n,0),pack=Math.ceil(missing/500);
       draw(duo(statistic(t('还缺','Shortfall'),fmt(missing)),statistic(t('采购包数','Bags needed'),pack)),t('八份图纸共需 1,184 颗，整包 500 颗。补货后剩余 ','Eight patterns need 1,184 beads. With 500 per bag, remainder: ')+fmt(n+pack*500-1184));
     });break;
   case 'photo':{
     const c=document.createElement('canvas');c.width=480;c.height=640;const g=c.getContext('2d');
     let seed=217;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
     const grad=g.createLinearGradient(0,0,150,640);grad.addColorStop(0,'#154b72');grad.addColorStop(.72,'#fb9564');grad.addColorStop(1,'#f4dba4');g.fillStyle=grad;g.fillRect(0,0,480,640);
     g.fillStyle='#ffe8b6';g.beginPath();g.arc(302,264,84,0,Math.PI*2);g.fill();
     for(let i=0;i<5;i++){
       g.beginPath();g.moveTo(0,640);
       for(let x=0;x<=480;x++)g.lineTo(x,365+45*i+Math.sin(i+x/51)*38+Math.sin(i*7+x/16)*9+random()*4);
       g.lineTo(480,640);g.fillStyle=['#9c6464','#734955','#523956','#273049','#0b1926'][i];g.fill();
     }
     for(let i=0;i<12000;i++){g.fillStyle='rgba(255,245,214,'+(random()*.21)+')';g.fillRect(480*random(),640*random(),2,2)}
     dial('JPEG 质量','JPEG quality',10,98,72,n=>{
       const data=c.toDataURL('image/jpeg',n/100),b=atob(data.split(',')[1]).length;
       draw('<div class="jpeg-pair"><img alt="" src="'+data+'">'+statistic('480 × 640',(b/1024).toFixed(2),'KiB')+'</div>',t('浏览器在本机编码示例图，没有上传照片。','The browser encodes a generated sample locally. No photo upload.'));
     });break;
   }
   case 'pixops':
     options(['请求耗时','计算一致性'],['Latency','Parity'],i=>draw(i?statistic(t('一致用例','Matching cases'),'216 / 216'):rows(['Before','After'],[300.66,18.22],310,' ms',2),i?t('Java 和 Rust 的 216 组录制输入逐组对照。','Compared Java and Rust on 216 recorded inputs.'):t('9 轮请求中位数。200 台虚拟设备，10,000 笔模拟订单。','Median of nine local runs with 200 virtual devices and 10,000 simulated orders.'),true));break;
   case 'pattern':
     dial('图案半径（格）','Pattern radius',3,14,10,n=>{
       const cv=document.createElement('canvas');cv.width=cv.height=406;const ctx=cv.getContext('2d');let filled=0,warm=0;
       for(let x=-14;x<=14;x++)for(let y=-14;y<=14;y++){
         const inside=x*x+y*y<=n*n;
         if(inside){filled++;if(y>=0)warm++}
         ctx.fillStyle=inside?y<0?blue:fire:slate;ctx.beginPath();ctx.arc(x*14+203,y*14+203,5.8,0,Math.PI*2);ctx.fill();
       }
       draw(duo(statistic(t('用豆数','Beads'),filled,'/ 841'),statistic(t('空格','Empty'),841-filled)),t('青色 ','Teal ')+(filled-warm)+t(' 颗，橙色 ',' · Orange ')+warm);
       plot.prepend(cv);
     });break;
   default:throw Error('Unregistered study: '+caseId);
 }
 function drawFlow(items,hint,active=2){
   draw('<div class="flow-cells">'+items.map((q,i)=>'<div class="'+(i===active?'highlight':'')+'"><small>0'+(i+1)+'</small><strong>'+esc(q)+'</strong></div>').join('')+'</div>',hint);
 }
})();
