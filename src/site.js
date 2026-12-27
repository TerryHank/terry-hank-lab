'use strict';
(() => {
 const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
 const byId=id=>document.getElementById(id);
 const root=document.documentElement;
 const observation=window.TerryMeasurements;
 const clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x));
 const lerp=(a,b,v)=>a+(b-a)*v;
 const ease=u=>u*u*(3-2*u);
 const languages=new Set(),animationState=[];
 const canHover=matchMedia('(hover:hover) and (pointer:fine)');
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const keep=(key,s)=>{try{localStorage.setItem('th-profile-'+key,s)}catch{}};
 const get=key=>{try{return localStorage.getItem('th-profile-'+key)}catch{return null}};
 let en=location.search.includes('lang=en')||(!location.search.includes('lang=zh')&&get('lang')==='en');
 let still=(get('motion')||'')==='off'||(get('motion')===null&&reduced.matches);
 const tr=(zh,eng)=>en?eng:zh;
 const setLabel=(el,zh,eng)=>el.setAttribute('aria-label',tr(zh,eng));
 const icon=(el,id)=>el.querySelector('use')?.setAttribute('href','#'+id);
 function visible(el,callback,margin='0px'){
   if(!('IntersectionObserver' in window)){callback(true);return}
   const ob=new IntersectionObserver(entries=>callback(entries[0].isIntersecting),{rootMargin:margin});
   ob.observe(el);
 }
 // Standalone exhibits reuse the same chart, drawing board and path editor.
 if(document.body.hasAttribute('data-case')){
   if(byId('chartSlider'))trial();
   if(byId('pixel'))beadBoard();
   if(byId('track'))bezier();
   const sync=()=>{
     en=root.lang==='en';
     still=root.classList.contains('still');
     languages.forEach(f=>f());
     if(still)animationState.forEach(f=>f());
   };
   new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['lang','class']});
   const popup=byId('download-pixels');
   if(popup)popup.querySelector('.close-btn').onclick=()=>popup.close();
   sync();
   return;
 }
 function motionLabel(){
   root.classList.toggle('still',still);
   const el=$('#motion');
   const msg=still?tr('开启动效','Enable motion'):tr('暂停动效','Pause motion');
   el.setAttribute('aria-pressed',String(still));
   el.setAttribute('aria-label',msg);
   el.querySelector('span').textContent=msg;
   icon(el,still?'play':'pause');
 }
 function changeMotion(value) {
   still=value;motionLabel();animationState.forEach(f=>f());
 }
 const localize=$$('[data-en],[data-aria],[data-alt]').map(el=>{
   const attr=el.dataset.aria?'aria-label':el.dataset.alt?'alt':null;
   return {el,attr,chinese:attr?el.getAttribute(attr):el.textContent,english:el.dataset.en||el.dataset.alt||el.dataset.aria};
 });
 function translate(){
   root.lang=en?'en':'zh-CN';
   document.title=tr('蒙泰瑞 Terry Hank — 机器人视觉与 AI 工具','Terry Hank · Tairui Meng — Robotics, Vision & AI');
   for(const {el,attr,chinese,english} of localize){
     const value=en?english:chinese;
     if(attr)el.setAttribute(attr,value);else el.textContent=value;
   }
   $('#language').setAttribute('aria-label',en?'切换为中文':'Switch to English');
   motionLabel();
   languages.forEach(f=>f());
 }
 $('#language').onclick=()=>{en=!en;keep('lang',en?'en':'zh');translate()};
 $('#motion').onclick=()=>{
   changeMotion(!still);
   keep('motion',still?'off':'on');
   window.scrollTo({top:0,behavior:'instant'});
 };
 reduced.addEventListener?.('change',e=>{if(get('motion')===null)changeMotion(e.matches)});
 const nav=$('.nav'),menu=$('.menutoggle');
 function toggleMenu(active){
   menu.setAttribute('aria-expanded',String(active));
   nav.classList.toggle('open',active);
   setLabel(menu,active?'关闭菜单':'打开菜单',active?'Close menu':'Open menu');
 }
 menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
 document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggleMenu(false);menu.focus()}});
 const imageCache=new Map();
 function getPose(name){
   if(!imageCache.has(name)){
     const img=new Image();
     img.decoding='async';
     img.src='assets/art/frames/'+name+'.webp';
     imageCache.set(name,img);
   }
   return imageCache.get(name);
 }
 const leadPoster=$('#hero-poster');
 const toFrame=n=>n===0?leadPoster:getPose('y'+n);
 function painter(canvas){
   const ctx=canvas.getContext('2d',{alpha:true});
   let current;
   return (image)=>{
     if(!image?.complete||!image.naturalWidth||image===current)return false;
     const dim=image.naturalWidth;
     if(canvas.width!==dim){canvas.width=canvas.height=dim}
     ctx.clearRect(0,0,dim,dim);ctx.drawImage(image,0,0);
     current=image;
     return true;
   };
 }
 function attachHero(){
   const area=$('#dome'),canvas=$('#turntable'),paint=painter(canvas);
   const button=$('#burst'),out=$('#azimuth'),orbit=$('.orbit');
   let visibleHero=false,raf=0,over=false,down=null,frame=0,manual=false,split=0,splitTo=0,aim=0;
   let last=0,t0=performance.now(),ready=false,preparing=false,targetFrame=0;
   let lastSplit=0,lastDrawn=0;
   const lazy=()=>!navigator.connection?.saveData&&Number(navigator.deviceMemory||8)>1;
   function start(){
     if(!raf&&visibleHero&&!document.hidden&&!$('dialog[open]'))raf=requestAnimationFrame(loop);
   }
   function warm(firstOnly=false){
     if(preparing||!lazy())return;
     if(!firstOnly)preparing=true;
     const names=firstOnly?['y-1','y1','y2','y-2']:Array.from({length:14},(_,i)=>['y'+(i+1),'y-'+(i+1)]).flat();
     let i=0;
     function add(){
       if(i>=names.length)return;
       if(visibleHero){getPose(names[i++]);setTimeout(add,74)}
       else preparing=false;
     }
     add();
   }
   function showSplit(){
     button.setAttribute('aria-pressed',String(!!splitTo));
     button.querySelector('span').textContent=splitTo?tr('合上镜头','Assemble'):tr('拆解镜头','Explode lens');
   }
   function rendered(isPose){
     canvas.style.opacity=isPose?'1':'0';
     leadPoster.style.opacity=isPose?'0':'1';
   }
   function draw(n,x){
     if(n===0&&x===0){
       if(ready)rendered(false);ready=false;
     }else{
       const file=x?getPose('x'+x):toFrame(n);
       if(!file.complete)return false;
       if(!file.naturalWidth)return true;
       paint(file);if(!ready)rendered(true);ready=true;
     }
     lastDrawn=n;lastSplit=x;
     out.textContent=x?'OPEN '+Math.round(x*100/17)+'%':'YAW '+(n>0?'+':'')+(n*.64*180/14/Math.PI).toFixed(1)+'°';
     return true;
   }
   function loop(now){
     raf=0;
     if(!visibleHero||document.hidden||$('dialog[open]'))return;
     const dt=Math.min(.065,Math.max(.001,(now-(last||now-16))/1000));last=now;
     const idle=!down&&!over&&!manual&&!still&&!splitTo&&lazy();
     if(idle)aim=Math.sin((now-t0)*.00062)*2.9-Math.sin((now-t0)*.00123)*.65;
     if(splitTo||split>.04)aim=0;
     frame=still&&!down?aim:lerp(frame,aim,1-Math.exp(-12*dt));
     if(Math.abs(frame-aim)<.01)frame=aim;
     const wants=splitTo&&Math.abs(frame)>.42?0:splitTo;
     split=still?wants:clamp(split+Math.sign(wants-split)*Math.min(Math.abs(wants-split),dt*1.05));
     targetFrame=clamp(Math.round(frame),-14,14);
     const sx=Math.round(ease(split)*17);
     let waiting=false;
     if(sx!==lastSplit||targetFrame!==lastDrawn){
       const resolved=draw(targetFrame,sx);
       if(!resolved){
         waiting=true;
         if(sx<17&&splitTo)getPose('x'+(sx+1));
       }
     }
     orbit.style.setProperty('--turn',(frame*1.3+split*14)+'deg');
     orbit.style.setProperty('--offX',frame*.56+'px');
     if(idle||down||waiting||Math.abs(aim-frame)>.01||Math.abs(split-splitTo)>.001)start();
   }
   function explode(){
     splitTo=1-splitTo;
     if(splitTo){
       for(let i=1;i<=17;i++)getPose('x'+i);
       aim=0;
     }
     manual=true;showSplit();start();
   }
   function reset(){manual=false;aim=0;splitTo=0;t0=performance.now();showSplit();start()}
   function adjust(n){manual=true;splitTo=0;aim=clamp(n,-14,14);showSplit();toFrame(Math.round(aim));start()}
   area.addEventListener('pointerdown',e=>{
     if(e.button!==0||!e.isPrimary)return;
     manual=true;
     down={x:e.clientX,origin:frame,id:e.pointerId,adjusted:false};area.classList.add('drag');
     area.setPointerCapture(e.pointerId);warm();start();
   });
   area.addEventListener('pointermove',e=>{
     if(down&&down.id===e.pointerId){
       const d=e.clientX-down.x;
       if(Math.abs(d)>3)down.adjusted=true;
       if(down.adjusted)adjust(down.origin+36*d/Math.max(170,area.clientWidth));
     }else if(canHover.matches&&!still&&!manual&&!splitTo){
       over=true;
       const r=area.getBoundingClientRect();
       aim=clamp(((e.clientX-r.x)/r.width-.48)*25,-11,11);start();
     }
   });
   const release=e=>{
     if(!down||e.pointerId!==down.id)return;
     const moved=down.adjusted;
     down=null;area.classList.remove('drag');
     if(!moved&&e.type==='pointerup')explode();
     start();
   };
   area.addEventListener('pointercancel',release);
   area.addEventListener('pointerup',release);
   area.addEventListener('lostpointercapture',release);
   area.addEventListener('pointerenter',()=>{over=true;warm();start()});
   area.addEventListener('pointerleave',()=>{over=false;start()});
   area.addEventListener('dblclick',reset);
   area.addEventListener('keydown',e=>{
     if(e.key==='ArrowLeft'||e.key==='ArrowRight')adjust(aim+(e.key==='ArrowLeft'?-2:2));
     else if(['Enter',' '].includes(e.key))explode();
     else if(e.key==='Home')reset();else return;
     e.preventDefault();
   });
   button.onclick=explode;
   languages.add(showSplit);
   const instrument=$('#portrait');
   let inView=false;
   function showHero(){
     visibleHero=inView&&!instrument.inert;
     // During the scroll scan, the dots and the poster share the central pose.
     // Keep the visitor's last angle for when the controls return.
     if(instrument.inert){rendered(false);return}
     if(visibleHero){
       rendered(ready);
       if(!still&&!manual)warm(true);
       start();
     }
   }
   new MutationObserver(showHero).observe(instrument,{attributes:true,attributeFilter:['inert']});
   visible(area,on=>{inView=on;showHero()});
   document.addEventListener('visibilitychange',start);
   for(const d of $$('dialog'))d.addEventListener('close',start);
   animationState.push(()=>{if(still)aim=frame;start()});
   return ()=>({yaw:frame*.64/14,split:splitTo});
 }
 const heroPose=attachHero();

 function trial(){
   const {cmd,feedback,base}=observation.machine;
   const control=byId('chartSlider');
   const max=feedback.reduce((best,q,i)=>q[1]>feedback[best][1]?i:best,0);
   const at=tt=>cmd.reduce((v,row)=>row[0]<=tt?row[1]:v,0);
   const X=t=>8+634*t/feedback.at(-1)[0],Y=v=>245-v*73;
   const grid=Array.from({length:7},(_,i)=>'<path d="M8 '+Y(i*.5)+' H642" stroke="#52606b" stroke-opacity=".42" stroke-dasharray="4 7"/>').join('');
   const lines=Array.from({length:9},(_,i)=>'<path d="M'+(8+i*79.25)+' 26 V245" stroke="#52606b" stroke-opacity=".24"/>').join('');
   const coords=data=>data.map(([t,v])=>X(t).toFixed(2)+','+Y(v).toFixed(2)).join(' ');
   const driven=[[feedback[0][0],at(feedback[0][0])]];
   for(const row of cmd){
     if(row[0]>feedback.at(-1)[0])break;
     driven.push([row[0],driven.at(-1)[1]],row);
   }
   driven.push([feedback.at(-1)[0],at(feedback.at(-1)[0])]);
   byId('drive').innerHTML=grid+lines+'<path d="M8,245 L'+coords(feedback)+' L642,245Z" fill="#66eee1" fill-opacity=".13"/><polyline points="'+coords(driven)+'" fill="none" stroke="#ff7347" stroke-width="3.3" stroke-linejoin="round"/><polyline points="'+coords(feedback)+'" fill="none" stroke="#79e5dc" stroke-width="3.5" stroke-linejoin="round"/><g id="pin"><path d="M0 9V255" stroke="#fff" stroke-opacity=".78" stroke-width="1.5"/><circle id="p1" r="7" fill="#ff6435" stroke="#fff" stroke-width="2"/><circle id="p2" r="7" fill="#7df0dd" stroke="#fff" stroke-width="2"/></g>';
   const read=()=>{
     const [t,v]=feedback[Number(control.value)],command=at(t);
     byId('chartTime').textContent='T + '+(base+t).toFixed(3)+' s';
     byId('cmdVal').textContent=command.toFixed(3);byId('actualVal').textContent=v.toFixed(3);
     byId('pin').setAttribute('transform','translate('+X(t)+' 0)');
     byId('p1').setAttribute('cy',Y(command));byId('p2').setAttribute('cy',Y(v));
     control.setAttribute('aria-valuetext',tr('指令 ','Request ')+command.toFixed(3)+' m/s · '+tr('反馈 ','Feedback ')+v.toFixed(3)+' m/s');
   };
   control.max=String(feedback.length-1);
   control.oninput=read;
   byId('peak').onclick=()=>{control.value=String(max);read()};
   languages.add(read);
   byId('peak').onclick();
 }

 function beadBoard(){
   const cv=byId('pixel'),ctx=cv.getContext('2d');
   const tones=['#282e35','#ff602b','#fff1ce','#64d8ef','#ffe259','#8acf9d','#a18bef'];
   const names=[['擦除','Erase'],['橙','Orange'],['白','White'],['蓝','Blue'],['黄','Yellow'],['绿','Green'],['紫','Violet']];
   const W=32,H=20,step=24;
   const art=[
     ['0000001111111000000','0000112222222110000','0001222222222221000','0012200000000022100','0012003333333002100','0012033300033302100','0112033066603302110','1212033026603302121','1212033000003302121','0112003333333002110','0012200000000022100','0001222222222221000','0000112222222110000','0000001111111000000','0000022000002200000','0000222000002220000'],
     ['011111001111100','122222112222210','122222112222210','122222222222210','122222222222210','012222222222100','012222222222100','001222222221000','000122222210000','000012222100000','000001221000000','000000110000000'],
     ['222222222222002200000022','222222222220002200000022','222222222200002200000022','000022200000002200000022','000022200000002200000022','000022200000002222222222','000022200000002222222222','000022200000002200000022','000022200000002200000022','000022200000002200000022','000022200000002200000022','000022200000002200000022']
   ];
   const cells=new Uint8Array(W*H);
   let which=0,ink=1,cursor=9*W+15,held=false,prev=-1;
   const dot=(c,x,y,r,fill)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()};
   function bead(col){
     const c=document.createElement('canvas');c.width=34;c.height=34;
     const pen=c.getContext('2d');
     const grad=pen.createLinearGradient(4,3,23,29);
     const color=tones[col];
     grad.addColorStop(0,color);grad.addColorStop(.7,color);grad.addColorStop(1,'#101820');
     dot(pen,17,18,10.6,grad);dot(pen,17,16.3,10.4,color);
     dot(pen,17,16,4.8,col?'#ffffff88':'#3e454b');
     dot(pen,17,15,4.42,col?'#0f1119c4':'#11181e');
     pen.beginPath();pen.arc(17,16.1,8.86,3.5,5.34);
     pen.strokeStyle=col?'#ffffffa3':'#fff2';pen.lineWidth=1.25;pen.stroke();
     return c;
   }
   const beads=tones.map((_,i)=>bead(i));
   function paintCell(i){
     const x=i%W*step,y=Math.floor(i/W)*step;
     ctx.fillStyle='#101419';ctx.fillRect(x,y,step,step);
     ctx.drawImage(beads[cells[i]],x-5,y-5);
   }
   function show(focus=false){
     for(let i=0;i<cells.length;i++)paintCell(i);
     if(focus){
       ctx.strokeStyle='#ffffff';ctx.lineWidth=2;
       ctx.strokeRect(cursor%W*step+1,Math.floor(cursor/W)*step+1,step-2,step-2);
     }
   }
   function load(){
     cells.fill(0);
     const rows=art[which];
     rows.forEach((line,j)=>[...line].forEach((digit,i)=>{
       const x=i+Math.floor((W-line.length)/2),y=j+Math.floor((H-rows.length)/2);
       cells[y*W+x]=Number(digit);
     }));show();
   }
   const buttons=tones.map((tone,i)=>{
     const el=document.createElement('button');
     el.style.setProperty('--tone',tone);
     el.setAttribute('aria-pressed',String(ink===i));
     el.onclick=()=>{ink=i;buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)))};
     return el;
   });
   for(const ix of [1,2,3,4,5,6,0])byId('palette').append(buttons[ix]);
   languages.add(()=>buttons.forEach((el,i)=>{el.title=tr(...names[i]);el.setAttribute('aria-label',el.title)}));
   function plot(e){
     const b=cv.getBoundingClientRect(),x=clamp(Math.floor((e.clientX-b.left)*W/b.width),0,W-1),y=clamp(Math.floor((e.clientY-b.top)*H/b.height),0,H-1);
     const start=prev<0?x:prev%W,top=prev<0?y:Math.floor(prev/W);
     const count=Math.max(Math.abs(x-start),Math.abs(y-top),1);
     for(let j=0;j<=count;j++){
       const index=Math.round(lerp(top,y,j/count))*W+Math.round(lerp(start,x,j/count));
       cells[index]=ink;paintCell(index);
     }
     prev=cursor=y*W+x;
   }
   cv.onpointerdown=e=>{if(e.button!==0||!e.isPrimary)return;cv.setPointerCapture(e.pointerId);held=true;prev=-1;show();plot(e)};
   cv.onpointermove=e=>{if(held&&e.isPrimary)plot(e)};
   cv.onlostpointercapture=cv.onpointerup=cv.onpointercancel=()=>{held=false;prev=-1};
   cv.onkeydown=e=>{
     const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-W,ArrowDown:W}[e.key];
     if(delta)cursor=clamp(cursor+delta,0,W*H-1);
     else if(e.key===' '||e.key==='Enter')cells[cursor]=ink;
     else if(e.key==='Delete')cells[cursor]=0;
     else return;
     e.preventDefault();show(true);
   };
   cv.onblur=()=>show();cv.onfocus=()=>show(true);
   byId('pattern').onclick=()=>{which=(which+1)%art.length;load()};
   byId('clearPixels').onclick=()=>{cells.fill(0);show()};
   byId('savePixels').onclick=()=>{
     show();
     const img=byId('picture-file'),a=byId('downloadPNG');
     cv.toBlob(blob=>{
       if(!blob)return;
       if(a.href.startsWith('blob:'))URL.revokeObjectURL(a.href);
       img.src=a.href=URL.createObjectURL(blob);
       byId('download-pixels').showModal();
     },'image/png');
   };
   load();
 }
 function bezier(){
   const track=byId('track'),play=byId('curvePlay'),vehicle=byId('vehicle');
   const original=[[71,348],[218,57],[522,394],[689,107]];
   let points=original.map(p=>[...p]);
   const grips=$$('.grip');
   let running=false,ratio=.33,frame=0,last=0,totalLength=1,table=[];
   function position(t){
     const v=1-t;
     return [0,1].map(k=>v**3*points[0][k]+3*v*v*t*points[1][k]+3*v*t*t*points[2][k]+t**3*points[3][k]);
   }
   function heading(t){
     const v=1-t;
     const [dx,dy]=[0,1].map(k=>3*v*v*(points[1][k]-points[0][k])+6*v*t*(points[2][k]-points[1][k])+3*t*t*(points[3][k]-points[2][k]));
     return Math.atan2(dy,dx);
   }
   function step(){
     const target=ratio*totalLength;
     let idx=1;
     while(idx<table.length-1&&table[idx]<target)idx++;
     const t=((idx-1)+(target-table[idx-1])/(table[idx]-table[idx-1]||1))/(table.length-1);
     const [x,y]=position(t),angle=heading(t);
     const tangent=angle*180/Math.PI;
     const a=Math.max(0,t-.008),b=Math.min(1,t+.008);
     const k=(heading(b)-heading(a))/Math.max(.1,Math.hypot(...position(b).map((q,i)=>q-position(a)[i])));
     const steering=clamp(Math.atan(28*k)*180/Math.PI,-55,55);
     vehicle.setAttribute('transform','translate('+x+' '+y+') rotate('+tangent+')');
     $$('.turn-wheel').forEach(n=>n.setAttribute('transform','rotate('+steering+' 15 '+(Number(n.getAttribute('y'))+5)+')'));
     byId('headDeg').textContent=(-tangent).toFixed(1)+'°';
     byId('routeTrail').setAttribute('stroke-dasharray',target+' '+(totalLength+30));
   }
   function route(){
     for(let j=0;j<2;j++){
       const el=grips[j],p=points[j+1];
       el.style.left=p[0]/760*100+'%';el.style.top=p[1]/460*100+'%';
     }
     const d='M '+points[0]+' C '+points[1]+' '+points[2]+' '+points[3];
     byId('controlPoly').setAttribute('d','M'+points[0]+'L'+points[1]+'M'+points[2]+'L'+points[3]);
     for(const el of ['road','routeLine','routeTrail'])byId(el).setAttribute('d',d);
     table=[0];let prev=points[0];
     for(let i=1;i<=240;i++){
       const v=position(i/240);
       table[i]=table[i-1]+Math.hypot(v[0]-prev[0],v[1]-prev[1]);prev=v;
     }
     totalLength=table[table.length-1];
     byId('pathLen').textContent=(totalLength/76).toFixed(2)+' m';step();
   }
   function edit(index,x,y){
     points[index]=[clamp(x,index===1?67:395,index===1?365:693),clamp(y,44,416)];route();
   }
   for(const [j,el] of grips.entries()){
     const index=j+1;
     el.onpointerdown=e=>{if(e.isPrimary)el.setPointerCapture(e.pointerId)};
     el.onpointermove=e=>{
       if(!el.hasPointerCapture(e.pointerId))return;
       const r=track.getBoundingClientRect();edit(index,760*(e.clientX-r.x)/r.width,460*(e.clientY-r.y)/r.height);
     };
     el.onkeydown=e=>{
       const xy={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
       if(!xy)return;
       e.preventDefault();edit(index,points[index][0]+xy[0],points[index][1]+xy[1]);
     };
   }
   function label(){
     play.querySelector('span').textContent=running?tr('暂停小车','Pause'):ratio>=1?tr('再跑一次','Run again'):tr('启动小车','Start car');
     icon(play,running?'pause':'play');
   }
   function tick(t){
     if(!running)return;
     if(last)ratio=Math.min(1,ratio+Math.min(t-last,90)*.126/totalLength);
     last=t;step();
     if(ratio>=1){running=false;label();return}
     frame=requestAnimationFrame(tick);
   }
   function go(on){
     running=on;cancelAnimationFrame(frame);last=0;
     if(on){if(ratio>=1)ratio=0;frame=requestAnimationFrame(tick)}
     label();
   }
   play.onclick=()=>go(!running);
   byId('curveReset').onclick=()=>{ratio=0;go(false);points=original.map(p=>[...p]);route()};
   visible(track,on=>{if(!on)go(false)});
   animationState.push(()=>{if(still)go(false)});
   languages.add(label);route();
 }
 function cinema(){
   const modal=byId('film-modal'),video=byId('screen');
   const entries=$$('.film-list h3');
   let which=0;
   function show(i){
     which=i;
     byId('film-title').textContent=entries[i].textContent;
     video.pause();
     video.replaceChildren();
     video.poster='assets/media/poster-0'+(i+1)+'.webp';
     video.src='assets/media/film-0'+(i+1)+'.mp4';
     const track=document.createElement('track');
     track.kind='subtitles';track.srclang='en';track.label='English';
     track.src='assets/media/film-0'+(i+1)+'.vtt';track.default=en;
     video.append(track);
     if(!modal.open)modal.showModal();
     video.play().catch(()=>{});
   }
   for(const el of $$('[data-film]'))el.onclick=()=>show(Number(el.dataset.film));
   byId('nextFilm').onclick=()=>show((which+1)%entries.length);
   modal.addEventListener('close',()=>{video.pause();video.removeAttribute('src');video.load()});
 }
 function scope(){
   const dialog=byId('scope'),stage=byId('stage3d'),slider=byId('level'),wire=byId('wire'),cycle=byId('cycle');
   const poster=byId('fallback3d'),status=byId('rendererState');
   let live=null,opening=false,fallback=false,request=null;
   let split=0,yaw=0,pitch=0,from=null,drag=null,lines=false;
   let rotation=0,waitFor=0;
   function updateText(){
     cycle.textContent=split>=.5?tr('一键组装','Assemble'):tr('一键拆解','Explode');
     status.textContent=live?tr('拖动旋转 · 滑动拆解','Drag to orbit · slide to explode'):fallback?tr('分帧模式 · 可拖动镜头','Rendered frames · drag to turn'):tr('正在载入三维模型…','Loading 3D model…');
     wire.disabled=!live;
   }
   function draw(){
     if(!dialog.open)return;
     updateText();
     slider.value=String(Math.round(split*100));slider.style.setProperty('--val',split*100+'%');
     if(live)live.render({yaw,pitch,split,wire:lines});
     else{
       const pos=split>.008?getPose('x'+clamp(Math.round(split*17),1,17)):toFrame(clamp(Math.round(yaw/.64*14),-14,14));
       const id=++waitFor;
       const use=()=>{if(id===waitFor&&!live)poster.src=pos.src};
       if(pos.complete&&pos.naturalWidth)use();else pos.addEventListener('load',use,{once:true});
     }
   }
   function seek(to,reset=false){
     cancelAnimationFrame(rotation);
     if(still){split=to;if(reset){yaw=0;pitch=0}draw();return}
     let start=0;
     from={s:split,y:yaw,p:pitch};
     const tick=now=>{
       if(!dialog.open)return;
       if(!start)start=now;
       const t=ease(clamp((now-start)/910));
       split=lerp(from.s,to,t);if(reset){yaw=lerp(from.y,0,t);pitch=lerp(from.p,0,t)}
       draw();if(t<1)rotation=requestAnimationFrame(tick);
     };
     rotation=requestAnimationFrame(tick);
   }
   function unsupported(){
     live?.dispose();live=null;fallback=true;poster.hidden=false;lines=false;wire.setAttribute('aria-pressed','false');draw();
   }
   function init(){
     if(request)return request;
     request=new Promise((resolve,reject)=>{
       const script=document.createElement('script');script.src='assets/lib/optics.js';script.onload=resolve;script.onerror=reject;
       document.head.append(script);
     });
     return request;
   }
   byId('view3d').onclick=async()=>{
     const state=heroPose();yaw=state.yaw;split=state.split;pitch=0;
     dialog.showModal();draw();
     if(live||opening||fallback)return;
     opening=true;
     try{
       await init();if(!dialog.open)return;
       live=window.TerryOptics(stage,unsupported);
       poster.hidden=true;draw();
     }catch{unsupported()}finally{opening=false}
   };
   stage.onpointerdown=e=>{
     if(!e.isPrimary||e.button!==0)return;
     cancelAnimationFrame(rotation);
     stage.setPointerCapture(e.pointerId);stage.classList.add('drag');
     drag={x:e.clientX,y:e.clientY,base:yaw,tilt:pitch,id:e.pointerId};
   };
   stage.onpointermove=e=>{
     if(!drag||drag.id!==e.pointerId)return;
     yaw=clamp(drag.base+(e.clientX-drag.x)*3/stage.clientWidth,-1.15,1.28);
     pitch=clamp(drag.tilt+(e.clientY-drag.y)*1.6/stage.clientHeight,-.545,.52);
     if(!live&&Math.abs(e.clientX-drag.x)>10)split=0;
     draw();
   };
   stage.onlostpointercapture=stage.onpointerup=stage.onpointercancel=()=>{drag=null;stage.classList.remove('drag')};
   stage.onkeydown=e=>{
     if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home'].includes(e.key))return;
     e.preventDefault();cancelAnimationFrame(rotation);
     if(e.key==='Home'){pitch=0;yaw=0}
     if(e.key==='ArrowRight')yaw=clamp(yaw+.12,-1.15,1.28);
     if(e.key==='ArrowLeft')yaw=clamp(yaw-.12,-1.15,1.28);
     if(e.key==='ArrowUp')pitch=clamp(pitch-.1,-.54,.52);
     if(e.key==='ArrowDown')pitch=clamp(pitch+.1,-.54,.52);
     if(!live)split=0;draw();
   };
   slider.oninput=()=>{cancelAnimationFrame(rotation);split=Number(slider.value)/100;draw()};
   wire.onclick=()=>{lines=!lines;wire.setAttribute('aria-pressed',String(lines));draw()};
   byId('recenter').onclick=()=>{lines=false;wire.setAttribute('aria-pressed','false');seek(0,true)};
   cycle.onclick=()=>seek(split>=.5?0:1,true);
   window.addEventListener('resize',()=>{if(dialog.open)draw()});
   dialog.addEventListener('close',()=>{cancelAnimationFrame(rotation);drag=null;stage.classList.remove('drag')});
   languages.add(updateText);
 }
 for(const modal of $$('dialog')){
   modal.querySelector('.close-btn').onclick=()=>modal.close();
   modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
 }
 trial();beadBoard();bezier();cinema();scope();translate();
 if('IntersectionObserver'in window){
   const reveal=new IntersectionObserver(entries=>{
     for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('show');reveal.unobserve(entry.target)}
   },{rootMargin:'0px 0px 46px 0px'});
   for(const el of $$('.lab-grid,.shelf,.film-list,.bio-main,.bio-rail')){el.classList.add('reveal');reveal.observe(el)}
 }
})();
