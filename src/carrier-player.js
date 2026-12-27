'use strict';
(()=>{
 const $=s=>document.querySelector(s),root=document.documentElement;
 const dome=$('#dome'),hero=$('#portrait'),dialog=$('#scope'),stage=$('#stage3d');
 const cover=$('#hero-poster'),fallback=$('#fallback3d'),burst=$('#burst'),cycle=$('#cycle');
 const wire=$('#wire'),level=$('#level'),stateLabel=$('#rendererState'),badge=$('#azimuth');
 const base=new URL('../',document.currentScript.src);
 const home=cover.src;
 const t=(cn,en)=>root.lang==='en'?en:cn;
 const frames=[0,11,18,26,32,38,44,50,55,60,64,68,72,76,82,87,93,100];
 const cache=new Map(),duration=7900;
 const pose={progress:.54,route:false,yaw:0,pitch:0,wire:false};
 const steps=[...document.querySelectorAll('[data-move]')];
 const limit=(n,a,b)=>Math.max(a,Math.min(b,n));
 let renderer=null,loading=null,simple=false,active=false,frame=0,stamp=0,grip=null,visible=false;
 let displayed='',drawnAt='',labelKey='';
 function phase(){
   if(!pose.route)return -1;
   return pose.progress<.17?0:pose.progress<.375?1:pose.progress<.55?2:pose.progress<.865?3:4;
 }
 function caption(){
   const i=phase(),end=pose.progress>=1;
   const title=[t('对准红色货箱','Align with the red crate'),t('夹紧货箱','Grip the crate'),t('抬起货箱','Lift clear'),t('移到交付点','Carry to the target'),t('放下并松开','Set down and release')];
   const msg=i<0?t('四轮底盘 · 视觉识别 · 机械臂','Drive · Vision · Arm'):end?t('搬运完成','Delivery complete'):title[i];
   const key=[root.lang,i,active,end,pose.wire,simple,!!renderer,!!loading].join('/');
   level.value=String(Math.round(pose.progress*1000));
   level.style.setProperty('--val',(pose.progress*100)+'%');
   if(key===labelKey)return;
   labelKey=key;
   const action=active?t('暂停搬运','Pause'):end?t('再搬一次','Replay'):pose.route&&pose.progress>0?t('继续搬运','Resume'):t('演示搬运','Run demo');
   badge.textContent=msg;
   level.setAttribute('aria-valuetext',msg);
   stateLabel.textContent=msg;
   burst.querySelector('span').textContent=action;
   burst.querySelector('use').setAttribute('href',active?'#pause':'#play');
   burst.setAttribute('aria-pressed',String(active));
   cycle.textContent=action;
   wire.disabled=simple;
   wire.setAttribute('aria-pressed',String(pose.wire));
   $('#mode-note').textContent=simple?t('分步演示 · 概念模型','Frame sequence · concept model'):!renderer&&loading?t('载入三维模型…','Loading model…'):t('拖动旋转 · 概念模型','Drag to orbit · concept model');
   $('#rotate-note').textContent=simple?t('分步演示','Frame sequence'):t('拖动旋转','Drag to rotate');
   steps.forEach((button,j)=>{
     if(i===j)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
   });
 }
 function useFallback(){
   if(simple)return;
   simple=true;pose.wire=false;
   renderer?.dispose();renderer=null;
   for(const n of frames){
     const image=new Image();image.src=new URL('assets/carrier/step-'+n+'.webp',base).href;cache.set(n,image);
   }
   draw();
 }
 function init(){
   if(loading)return loading;
   loading=new Promise(resolve=>{
     const script=document.createElement('script');
     script.src=new URL('assets/lib/carrier.js',base).href;
     script.onload=()=>{
       try{renderer=window.mountCarrier(useFallback)}catch{useFallback()}
       draw();resolve();
     };
     script.onerror=()=>{useFallback();resolve()};
     document.head.append(script);
   });
   caption();return loading;
 }
 function draw(){
   const focus=dialog.open?stage:dome,img=dialog.open?fallback:cover;
   const original=!dialog.open&&(!pose.route&&!pose.yaw&&!pose.pitch||hero.inert);
   caption();
   if(!simple&&renderer&&!original){
     try{
       renderer.render(focus,pose);
       renderer.canvas.style.opacity='1';
       img.style.opacity='0';
       if(dialog.open)cover.style.opacity='1';
       return;
     }catch{useFallback();return}
   }
   if(renderer)renderer.canvas.style.opacity='0';
   img.style.opacity='1';
   const next=original||!simple||!pose.route?home:cache.get(frames.reduce((a,n)=>Math.abs(n-pose.progress*100)<Math.abs(a-pose.progress*100)?n:a)).src;
   if(displayed!==next||drawnAt!==img.id){img.src=next;displayed=next;drawnAt=img.id}
 }
 function halt(){
   active=false;stamp=0;cancelAnimationFrame(frame);frame=0;caption();
 }
 function tick(now){
   frame=0;
   if(!active)return;
   if(document.hidden||(!dialog.open&&(!visible||hero.inert||$('dialog[open]')))){halt();return}
   if(stamp)pose.progress=Math.min(1,pose.progress+Math.min(125,now-stamp)/duration);
   stamp=now;
   if(pose.progress>=1)halt();
   draw();
   if(active)frame=requestAnimationFrame(tick);
 }
 function play(){
   if(active){halt();return}
   if(!pose.route||pose.progress>=1)Object.assign(pose,{progress:0,route:true,yaw:0,pitch:0});
   active=true;stamp=0;caption();
   init().then(()=>{if(active&&!frame)frame=requestAnimationFrame(tick)});
 }
 function seek(n){
   halt();pose.route=true;pose.progress=limit(n,0,1);
   init();draw();
 }
 function reset(){
   halt();Object.assign(pose,{progress:.54,yaw:0,pitch:0,wire:false,route:false});draw();
 }
 burst.onclick=cycle.onclick=play;
 $('#view3d').onclick=()=>{
   dialog.showModal();init();draw();
 };
 level.oninput=()=>seek(Number(level.value)/1000);
 wire.onclick=()=>{pose.wire=!pose.wire;draw()};
 $('#recenter').onclick=reset;
 steps.forEach(button=>button.onclick=()=>seek(Number(button.dataset.move)));
 dialog.addEventListener('close',()=>{halt();grip=null;pose.wire=false;draw()});
 for(const el of [stage,dome]){
   el.onpointerdown=e=>{
     if(!e.isPrimary||e.button!==0)return;
     grip={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:pose.yaw,pitch:pose.pitch,dragged:false};
     el.setPointerCapture(e.pointerId);el.classList.add('drag');
   };
   el.onpointermove=e=>{
     if(!grip||grip.id!==e.pointerId)return;
     const dx=e.clientX-grip.x,dy=e.clientY-grip.y;
     if(!grip.dragged&&Math.hypot(dx,dy)<4)return;
     grip.dragged=true;
     init();
     pose.yaw=grip.yaw+dx*4.8/el.clientWidth;
     pose.pitch=limit(grip.pitch+dy*2/el.clientHeight,-.68,.86);
     draw();
   };
   el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
     if(!grip||e.pointerId!==grip.id)return;
     const tap=e.type==='pointerup'&&!grip.dragged&&el===dome;
     el.classList.remove('drag');grip=null;
     if(tap)play();
   };
   el.onkeydown=e=>{
     if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home',' ','Enter'].includes(e.key))return;
     e.preventDefault();
     if(e.key==='Home'){reset();return}
     if(e.key===' '||e.key==='Enter'){if(!e.repeat)play();return}
     if(e.key==='ArrowLeft'||e.key==='ArrowRight')pose.yaw+=e.key==='ArrowLeft'?-.15:.15;
     else pose.pitch=limit(pose.pitch+(e.key==='ArrowUp'?-.115:.115),-.68,.86);
     init();draw();
   };
   new ResizeObserver(()=>{if(el.clientWidth>0)draw()}).observe(el);
 }
 new IntersectionObserver(records=>{visible=records[0].isIntersecting;if(!visible&&!dialog.open)halt()}).observe(dome);
 new MutationObserver(()=>{if(hero.inert&&!dialog.open)halt();draw()}).observe(hero,{attributes:true,attributeFilter:['inert']});
 new MutationObserver(records=>{if(records.some(r=>r.attributeName==='class')&&root.classList.contains('still'))halt();draw()}).observe(root,{attributes:true,attributeFilter:['class','lang']});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()});
 caption();
})();
