'use strict';
(()=>{
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
 const root=document.documentElement;
 const url=new URL(location.href),params=url.searchParams;
 const read=k=>{try{return localStorage.getItem('th-profile-'+k)}catch{return null}};
 const save=(k,v)=>{try{localStorage.setItem('th-profile-'+k,v)}catch{}};
 let en=(params.get('lang')||read('lang'))==='en';
 const classic=params.get('from')==='v1';
 const current=document.body.dataset.case;
 const still=read('motion')==='off'||(read('motion')===null&&matchMedia('(prefers-reduced-motion:reduce)').matches);
 root.classList.toggle('still',still);
 const words=all('[data-en],[data-aria],[data-alt]').map(el=>{
   const attr=el.hasAttribute('data-aria')?'aria-label':el.hasAttribute('data-alt')?'alt':'';
   return {el,attr,zh:attr?el.getAttribute(attr):el.textContent,eng:el.dataset.en||el.dataset.aria||el.dataset.alt};
 });
 const say=(a,b)=>en?b:a;
 const listeners=[];
 const path=(base,options={})=>{
   const q=new URLSearchParams();
   if(classic)q.set('from','v1');
   if(params.has('lang'))q.set('lang',en?'en':'zh');
   for(const [k,v] of Object.entries(options))if(v&&v!=='all')q.set(k,v);
   return base+(q.size?'?'+q:'');
 };
 function sync(){
   root.lang=en?'en':'zh-CN';
   for(const {el,attr,zh,eng} of words){
     const v=en?eng:zh;
     if(attr)el.setAttribute(attr,v);else el.textContent=v;
   }
   $('#language').setAttribute('aria-label',say('Switch to English','切换为中文'));
   for(const a of all('[data-home]'))a.href=(classic?'../v1/index.html':'../index.html')+(params.has('lang')?'?lang='+root.lang.slice(0,2):'')+a.hash;
   const view=params.get('view')==='grid'?'grid':'';
   for(const a of all('[data-index]'))a.href=path('index.html',{set:params.get('set'),focus:current,view,search:params.get('search')==='1'?'1':''})+(view?'#p-'+current:'');
   for(const a of all('[data-next]'))a.href=path(a.href.split('/').pop().split('?')[0],{set:params.get('set'),view});
   document.title=(current?$('h1').textContent:say('作品地图','Project Atlas'))+say(' · 蒙泰瑞 Terry Hank',' · Terry Hank');
   for(const fn of listeners)fn();
 }
 $('#language').onclick=()=>{
   en=!en;save('lang',en?'en':'zh');
   if(params.has('lang')){params.set('lang',en?'en':'zh');history.replaceState(null,'',url)}
   sync();
 };
 const hint=()=>{$('#cue').textContent=$('#viewer').classList.contains('flat')?say('概念模型 · 渲染图','Concept render'):say('拖动旋转 · 双击复位','Drag to orbit · Double-click to reset')};
 window.addEventListener('atlas-flat',hint);
 if(!current){
   const items=all('[data-project]'),filters=all('[data-filter]');
   const find=$('#find'),clear=$('#erase');
   const lastQuery=()=>{
     try{return sessionStorage.getItem('atlas-find')||''}catch{return ''}
   };
   if(params.has('focus')&&params.get('search')==='1')find.value=lastQuery();
   let set=filters.some(b=>b.dataset.filter===params.get('set'))?params.get('set'):'all';
   let active=items.find(a=>a.dataset.project===params.get('focus'));
   let list=items,grid=params.get('view')==='grid';
   const lens=$('#lens'),rail=$('.shelves'),photo=$('#beauty');
   const fmt=n=>String(n).padStart(2,'0');

   function scrollToActive(instant){
     if(grid||!active||!list.length)return;
     const left=active.offsetLeft-rail.offsetLeft-(rail.clientWidth-active.offsetWidth)/2;
     rail.scrollTo({left,behavior:instant||still?'instant':'smooth'});
   }
   function book(){
     for(const [key,value] of [['focus',active?.dataset.project||''],['search',find.value.trim()?'1':''],['set',set==='all'?'':set],['view',grid?'grid':'']]){
       if(value)params.set(key,value);else params.delete(key);
     }
     if(!grid)url.hash='';
     history.replaceState(null,'',url);
   }
   const browse=$('#browse'),ticks=$('#ticks');
   const cueAt=index=>{
     if(!list.length)return;
     const value=Math.max(0,Math.min(list.length-1,Math.round(index*(list.length-1))));
     const hint=$('#scrub-text');
     const inset=Math.min(50,100*(Math.min(innerWidth*.56,288)/2+4)/Math.max(browse.clientWidth,1));
     hint.style.left=Math.min(100-inset,Math.max(inset,100*value/Math.max(1,list.length-1)))+'%';
     hint.textContent=fmt(value+1)+'   '+list[value].querySelector('h3').textContent;
   };
   browse.addEventListener('pointermove',e=>{
     const rect=browse.getBoundingClientRect();
     cueAt((e.clientX-rect.left)/rect.width);
   });
   browse.oninput=()=>{
     choose(list[Number(browse.value)-1],true);
     cueAt((Number(browse.value)-1)/Math.max(1,list.length-1));
   };
   function choose(item,instant=false,update=true){
     const id=item.dataset.project,changed=id!==lens.dataset.model;
     active=item;
     lens.dataset.model=id;
     for(const a of items){
       a.href=path(a.dataset.project+'.html',{set,view:grid?'grid':'',search:find.value.trim()?'1':''});
       if(a===item)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
     }
     $('#case-index').textContent=fmt(list.indexOf(active)+1);
     $('#case-count').textContent=fmt(list.length);
     $('#case-title').textContent=item.querySelector('h3').textContent;
     $('#case-type').textContent=item.querySelector('.meta-line small').textContent;
     $('#case-pitch').textContent=item.querySelector('p').textContent;
     $('#case-link').href=item.href;
     const point=list.indexOf(item);
     browse.max=String(list.length);browse.value=String(point+1);
     browse.setAttribute('aria-valuetext',fmt(point+1)+' '+$('#case-title').textContent);
     ticks.replaceChildren(...list.map((itemAtTick,i)=>{
       const tick=document.createElement('i');
       tick.className=itemAtTick===active?'present':i<point?'visited':'';
       return tick;
     }));
     ticks.style.setProperty('--pos',point/Math.max(1,list.length-1)*100+'%');
     cueAt(point/Math.max(1,list.length-1));
     if(changed){
       lens.dispatchEvent(new Event('replace-artifact'));
       photo.src=item.querySelector('img').src;
       if(!still&&!instant&&photo.animate){
         photo.animate([{opacity:.12,transform:'translateY(12px) scale(.93)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.22,.67,.15,1)'});
         $('.stage-intro').animate([{opacity:.25,transform:'translateX(10px)'},{opacity:1,transform:'none'}],{duration:280});
       }
     }
     if(update)book();
     scrollToActive(instant);
     hint();
   }
   function paint(instant=false,update=true){
     find.placeholder=say('搜索技术、作品或能力','Find a project or skill');
     const terms=find.value.trim();
     list=items.filter(a=>(set==='all'||set===a.dataset.group)&&window.ProjectFinder.match(a.dataset.keywords,find.value));
     clear.hidden=!terms.length;
     $('#no-hits').hidden=!!list.length;
     document.body.classList.toggle('empty',!list.length);
     document.body.classList.toggle('one',list.length===1);
     for(const b of all('[data-term]'))b.setAttribute('aria-pressed',String(b.dataset.term.toLowerCase()===find.value.trim().toLowerCase()));
     for(const b of all('#prev,#next,#slide-left,#slide-right,#browse'))b.disabled=list.length<2;
     for(const a of items)a.hidden=!list.includes(a);
     for(const b of filters)b.setAttribute('aria-pressed',String(b.dataset.filter===set));
     $('#count').textContent=fmt(list.length);
     document.body.classList.toggle('grid',grid);
     $('#layout').setAttribute('aria-pressed',String(grid));
     $('#layout span').textContent=grid?say('三维展台','3D stage'):say('总览','Grid');
     if(!list.length){active=null;if(update)book();return}
     choose(list.includes(active)?active:list[0],instant,update);
   }
   function search(){
     try{sessionStorage.setItem('atlas-find',find.value.slice(0,80))}catch{}
     url.hash='';paint(true);
   }
   find.addEventListener('input',search);
   for(const term of all('[data-term]'))term.onclick=()=>{
     set='all';find.value=find.value===term.dataset.term?'':term.dataset.term;search();
   };
   clear.onclick=()=>{find.value='';set='all';search();find.focus({preventScroll:true})};
   function step(n){if(list.length<2)return;choose(list[(list.indexOf(active)+n+list.length)%list.length])}
   for(const b of filters)b.onclick=()=>{set=b.dataset.filter;active=null;find.value='';url.hash='';paint();window.scrollTo({top:0,behavior:'instant'})};
   $('#layout').onclick=()=>{grid=!grid;url.hash='';paint(true);window.scrollTo({top:0,behavior:'instant'})};
   for(const id of ['#prev','#slide-left'])$(id).onclick=()=>step(-1);
   for(const id of ['#next','#slide-right'])$(id).onclick=()=>step(1);
   document.addEventListener('keydown',e=>{
     if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||grid||(e.target===lens||e.target===browse||e.target===find))return;
     if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
   });
   for(const item of items){
     item.addEventListener('click',e=>{
       if(!e.ctrlKey&&!e.shiftKey&&!e.metaKey&&!e.altKey){active=item;book()}
     });
     item.addEventListener('focus',()=>{if(!grid&&item.matches(':focus-visible'))choose(item,true)});
   }
   window.addEventListener('resize',()=>scrollToActive(true));
   window.addEventListener('pageshow',e=>{if(e.persisted)paint(true,false)});
   listeners.push(()=>paint(true,false));
 }else{
   const note=$('#event-text'),actions=all('.options button'),slide=$('.scrubber input'),output=$('output');
   const pick=(i)=>actions.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
   const options=fn=>{
     let value=0;
     const refresh=()=>{pick(value);fn(value)};
     actions.forEach((button,i)=>button.onclick=()=>{value=i;refresh()});
     listeners.push(refresh);
   };
   if(current==='optics'){
     slide.oninput=()=>{$('.glass').src='../assets/art/'+(slide.value==='0'?'vision-cover':'frames/x'+Number(slide.value))+'.webp'};
   }else if(current==='nyx'){
     options(i=>{
       const [a,b,unit]=i?[16.38,16.83,' FPS']:[22.72,16.84,' ms'];
       all('.bar-pair div').forEach((el,k)=>{
         const val=k?b:a;
         el.querySelector('b').textContent=val+unit;
         el.querySelector('i').style.width=val/Math.max(a,b)*100+'%';
       });
     });
   }else if(current==='knowledge'){
     options(i=>{
       const fields=[say('来源','Source'),say('版本','Version'),say('引用','Used by')];
       const data=i?['CAD / station B','rev. 04','rover-next / beta']:['CAD / station A','rev. 02','rover / 1.0'];
       $('#version').innerHTML=fields.map((k,j)=>'<p>'+k+' <b>'+data[j]+'</b></p>').join('');
     });
   }else if(current==='everything'){
     const input=$('input[type=search]');
     const files=['rover/maps/hall.pcd','rover/chassis/driver.cpp','camera/lens.step','studio/rover.blend','docs/manual.pdf'];
     const update=()=>{
       const hits=files.filter(f=>f.toLowerCase().includes(input.value.trim().toLowerCase()));
       $('#found').textContent=hits.join('\n')||say('没有匹配的示例文件','No matching sample files');
     };
     input.oninput=update;$('.demo-action').onclick=()=>{input.value='';update();input.focus()};listeners.push(update);
   }else if(current==='dance'){
     let locked=false,color=0;
     const show=()=>{
       $('.theater').style.setProperty('--cloth',['#ff704e','#57bded','#fff1d5'][color]);
       for(const b of actions)b.disabled=locked;
       $('#lock').textContent=locked?say('重新选角','Recast'):say('锁定角色','Lock cast');
       output.textContent=(locked?say('演出中','Performing'):say('等待开场','Ready'))+' · '+actions[color].textContent;
     };
     $('#lock').onclick=()=>{locked=!locked;show()};
     options(i=>{color=i;show()});
   }else if(current==='arm'||current==='blender'){
     const ctx=$('#geometry').getContext('2d');
     const stroke=(pts,c,w=3)=>{
       ctx.beginPath();ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';
       pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
     };
     const ball=(x,y,r,fill)=>{ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()};
     slide.oninput=()=>{
       const u=Number(slide.value)/100;
       ctx.clearRect(0,0,900,460);
       if(current==='arm'){
         const d=116+513*u,x=124+d,y=237;
         ctx.fillStyle='#56c7be22';ctx.beginPath();ctx.arc(124,y,440,-.49,.49);ctx.fill();
         const ok=d<=440;
         const angle=Math.acos(Math.min(1,d/440)),joint=[124+220*Math.cos(angle),y-220*Math.sin(angle)];
         stroke([[124,y],joint,[124+Math.min(d,440),y]],'#f1ece2',31);
         for(const [a,b] of [[124,y],joint]){ball(a,b,30,'#fc6937');ball(a,b,16,'#152535')}
         ctx.fillStyle=ok?'#76edc3':'#fd7049';ctx.fillRect(x-20,y-20,40,40);
         output.textContent=Math.round(d)+' mm / 440 mm · '+(ok?say('可达','Within reach'):say('超出范围','Out of reach'));
       }else{
         const angle=u*2.8-1.4;
         const project=(x,y,z)=>[450+(x*Math.cos(angle)+z*Math.sin(angle))*1.05,302+(z*Math.cos(angle)-x*Math.sin(angle))*.34-y*.87];
         stroke([[-300,-156],[300,-156],[300,156],[-300,156],[-300,-156]].map(([x,z])=>project(x,0,z)),'#77d4dd',4);
         stroke([project(0,0,156),project(0,0,-156)],'#76b7cc');
         for(let n=0;n<=46;n++){const t=n/46;ball(...project(t*460-230,60+685*t*(1-t),t*110-55),n===24?18:3.5,n===24?'#ff6935':'#f7edd3')}
         output.textContent=say('机位角度','View angle')+' · '+Math.round(angle*180/Math.PI)+'°';
       }
     };
     listeners.push(slide.oninput);
   }else if(note){
     const examples={
       gpu:[['收到请求','转码任务 #042 已入队。','Accepted','Job #042 is queued.'],['连接中断','服务器继续执行，客户端没有收到确认。','Offline','The worker is running without an acknowledgement.'],['重试','相同请求编号，找回任务 #042。队列仍只有一份。','Retry','The same ID finds job #042. One job remains.'],['回传','转码完成，工作端收到预览。','Delivered','Transcoding finished and the preview arrived.']],
       mineru:[['分块','手册分成 4 块。当前收到 1、2、4。','Transfer','Four chunks expected. Chunks 1, 2 and 4 arrived.'],['核对','缺少第 3 块，暂停解析。','Check','Chunk 3 is missing. Parsing waits.'],['补传','第 3 块到达，已收齐 4 块。','Recover','Chunk 3 arrived. All four are present.'],['解析','完整性检查通过，交给解析服务。','Parse','Checks passed. Send to parser.']],
       lora:[['训练结束','模型 v2 已生成，等待审核。','Trained','Model v2 is ready for review.'],['试用','同一条测试问题，对照 v1 和 v2 的回答。','Evaluate','Compare answers from v1 and v2 on one test prompt.'],['审核通过','保存审核记录，开放发布操作。','Approve','Record approval and enable publishing.'],['发布','当前版本 v2。保留上一版的记录。','Publish','v2 is active. The previous review is preserved.']],
       avatar:[['语音识别','识别文本「你叫什么名字？」','Recognize','Recognized text: What is your name?'],['对话管理','准备回复「你好，我是展厅向导。」','Compose','Prepared reply: Hello, I’m your gallery guide.'],['语音合成','输出回复交给角色播放。此处为无声演示。','Speak','Send the reply to the character. This illustration is silent.']]
     }[current];
     let i=0;
     const render=()=>{
       $('#steps').innerHTML=examples.map((q,j)=>'<li class="'+(j===i?'selected':j<i?'done':'')+'">'+q[en?2:0]+'</li>').join('');
       note.textContent=examples[i][en?3:1];
       $('#advance').textContent=i===examples.length-1?say('再看一次','Replay'):examples[i+1][en?2:0]+' →';
     };
     $('#advance').onclick=()=>{i=(i+1)%examples.length;render()};
     $('#clear').onclick=()=>{i=0;render()};
     listeners.push(render);
   }
   listeners.push(hint);
   const video=$('video');
   if(video)$('.try-it').addEventListener('click',()=>{video.play().catch(()=>video.focus())});
   if(video)listeners.push(()=>{if(video.textTracks[0])video.textTracks[0].mode=en?'showing':'disabled'});
 }
 sync();
})();
