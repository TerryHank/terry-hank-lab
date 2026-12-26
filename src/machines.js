'use strict';
/* Three conceptual objects, built as point samples in 3D. No scans or proprietary CAD data. */
(() => {
 const canvas=document.getElementById('machine'),context=canvas.getContext('2d',{alpha:true});
 const wrap=canvas.closest('.machine-figure');
 const choices=[...document.querySelectorAll('[data-system]')];
 const about=[...document.querySelectorAll('[data-system-copy]')];
 const names={desk:'RTX 4090',laptop:'INTEL ARC',board:'NYX320'};
 const TAU=Math.PI*2, clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 const schemes=['#accbd9','#fffdf4','#6c889a','#fc571c','#ff9068','#5bdad8'];
 function object(name){
   const pts=[];
   let seed=457;
   function random(){seed=seed*16807%2147483647;return seed/2147483647}
   const add=(x,y,z,c=0,v=.75,s=1)=>{pts.push([x,y,z,c,v,s])};
   function lin(a,b,col,mode=1,gap=.031,sz=1){
     const steps=Math.max(1,Math.ceil(Math.hypot(...b.map((v,j)=>a[j]-v))/gap));
     for(let k=0;k<=steps;k++){
       const p=k/steps;add(a[0]*(1-p)+b[0]*p,a[1]*(1-p)+b[1]*p,a[2]*(1-p)+b[2]*p,col,mode,sz);
     }
   }
   function cyl(x,y,z,r,c,n=95,v=1,s=1,flat=false){
     for(let j=0;j<n;j++){
       const co=Math.cos(j/n*TAU),si=Math.sin(j/n*TAU);
       add(x+r*co,y+(flat?0:r*si),z+(flat?r*si:0),c,v,s);
     }
   }
   function box(x,y,z,w,h,d,c=0,fill=0,density=1){
     const v=[x,y,z],a=[w/2,h/2,d/2];
     for(let axis=0;axis<3;axis++){
       const b=(axis+1)%3,l=(axis+2)%3;
       for(const sx of [-1,1])for(const sy of [-1,1]){
         const start=v.slice();start[b]+=a[b]*sx;start[l]+=a[l]*sy;
         const end=start.slice();start[axis]-=a[axis];end[axis]+=a[axis];
         lin(start,end,c,sy===1?.87:.66,.027/density,.93);
       }
     }
     for(let i=0;i<fill;i++){
       const p=random(),q=random(),r=random();
       if(r<.48)add(x+(p-.5)*w,y+(q-.5)*h,z+d*.5,c,.29,.82);
       else if(r<.77)add(x+w*.5,y+(p-.5)*h,z+d*(q-.5),c,.42,.87);
       else add(x+(p-.5)*w,y+h*.5,z+d*(q-.5),c,.37,.76);
     }
   }
   if(name==='desk'){
     box(0,.07,0,1.99,3.68,2.86,0,1850);
     box(0,.08,1.504,1.995,3.65,.12,1,380);
     box(0,.04,1.613,1.80,3.47,.07,2,1250);
     for(const y of [1.00,-.025,-1.046]){
       const z=1.686;
       cyl(0,y,z,.485,1,120,.8);
       cyl(0,y,z,.433,3,108,1,1.1);
       cyl(0,y,z,.39,4,110,.65);
       cyl(0,y,z,.118,1,31);
       for(let i=0;i<9;i++){
         for(let m=0;m<15;m++){
           const r=.141+.0161*m,a=i*TAU/9+r*1.5;
           for(let l=0;l<3;l++)add(Math.cos(a+l*.058)*r,y+Math.sin(a+l*.058)*r,z,3+l%2,.75,1);
         }
       }
     }
     box(1.009,.03,-.06,.043,3.44,2.61,2,1350);
     box(1.064,-.419,.016,.145,.386,2.19,0,215);
     box(1.153,-.425,.066,.056,.244,1.83,3,112);
     box(1.07,-1.355,-.02,.098,.521,2.41,2,280);
     box(1.056,.796,-.64,.088,.852,.762,0,170);
     for(let j=0;j<8;j++)box(1.107,.815,-.942+j*.087,.063,.67,.032,2,0,.54);
     for(let j=0;j<4;j++)box(1.074,.807,.005+j*.129,.042,1.212,.055,j===0?3:0,0,.52);
     for(let i=0;i<6;i++){
       const row=[];
       for(let j=0;j<50;j++){const t=j/49;row.push([1.137+.025*Math.sin(t*3),1.36-t*.93+.17*Math.sin(t*TAU),-.73+t*1.58+i*.044])}
       row.forEach((q,j)=>{if(j)lin(row[j-1],q,i===0?3:2,.54,.051,.68)});
     }
     for(let k=-8;k<=8;k++)lin([k*.102,1.93,-1.30],[k*.102,1.93,.79],2,.53,.058,.88);
     for(const x of [-.781,.781])for(const z of [-1.12,1.18])box(x,-1.836,z,.271,.191,.271,2,0,.62);
     cyl(.79,1.937,1.154,.061,3,24,.94,1.2,true);
     for(let j=0;j<5;j++)add(-.617+j*.105,1.795,1.58,4,1,1.6);
   }else if(name==='laptop'){
     const hinge=[0,-.663,-1.057],theta=.235;
     const panel=(x,y,z=.053)=>[x,hinge[1]+Math.cos(theta)*y+Math.sin(theta)*z,hinge[2]-Math.sin(theta)*y+Math.cos(theta)*z];
     box(0,-.752,.274,4.32,.165,2.714,0,1602);
     box(0,-.65,.256,4.239,.021,2.596,2,350);
     for(const x of [-1.46,1.46])box(x,-.599,-1.04,.76,.16,.15,1,30);
     for(const z of [-.04,.066]){
       for(const y of [.04,2.795])lin(panel(-2.154,y,z),panel(2.154,y,z),1,.98,.024);
       for(const x of [-2.154,2.154])lin(panel(x,.04,z),panel(x,2.795,z),0,.97,.024);
     }
     for(const y of [.19,2.634])lin(panel(-2.023,y),panel(2.023,y),2);
     for(const x of [-2.023,2.023])lin(panel(x,.19),panel(x,2.634),2);
     for(let j=0;j<1800;j++){
       const pt=panel(random()*4.05-2.02,.19+random()*2.44);
       add(...pt,2,.29,.83);
     }
     for(let k=0;k<28;k++)for(let j=0;j<100;j++){
       const x=j*.038-1.876,amp=(.2+Math.cos(x*1.1)*.55);
       const y=1.44+.55*amp*Math.sin(x*4.95+k*.144)+Math.sin(x*3.32-k*.19)*amp*.18+.014*(k-14);
       add(...panel(x,y,.092),k<18?3:4,.76,1.08);
     }
     for(let j=0;j<17;j++)for(let k=0;k<5;k++)add(...panel(-1.88+k*.047,2.47-j*.041,.088),j===0?1:2,.86,.73);
     for(let j=0;j<5;j++)for(let k=0;k<14;k++){
       const x=-1.795+.276*k;
       const z=-.722+j*.257;
       if(j===4&&k>2&&k<10)continue;
       for(let m=0;m<4;m++)for(let s=0;s<2;s++){
         add(x-.103+m*.068,-.600,z-.104+s*.2,j===0?1:0,.86,.84);
         add(x-.103+s*.205,-.600,z-.104+m*.068,2,.71,.84);
       }
     }
     box(-.137,-.608,.317,1.811,.035,.202,0,0,.68);
     box(0,-.609,.977,1.483,.011,.83,0,146,.85);
     for(let k=0;k<3;k++)lin([2.169,-.733,-.69+k*.37],[2.169,-.733,-.453+k*.37],3,1,.016);
   }else{
     box(0,-.16,0,4.076,.17,3.252,5,2654);
     box(-.12,.005,.02,1.54,.23,1.447,0,535);
     for(let i=0;i<13;i++)box(-.832+i*.121,.347,.02,.046,.404,1.39,i===0||i===12?1:0,76,.76);
     for(let i=0;i<28;i++)for(let j=0;j<2;j++){
       let x=-1.664+i*.124,z=-1.345+j*.131;
       lin([x,-.014,z],[x,.316,z],3,.96,.037);add(x,.317,z,4,1,1.54);
     }
     for(let i=0;i<3;i++){
       box(1.27-i*1.284,.111,1.302,.85,.435,.667,1,194);
       box(1.27-i*1.284,.113,1.649,.710,.295,.045,2,41,.78);
       for(let j=0;j<8;j++)add(.966-i*1.284+j*.085,.116,1.688,4,1,1.1);
     }
     for(const x of [-1.791,1.791])for(const z of [-1.373,1.384])cyl(x,-.04,z,.099,1,23,.98,1,true);
     for(let k=0;k<12;k++)box(1.025+Math.floor(k/4)*.331,.072,(k%4)*.417-.702,.201,.247,.318,k%4?2:3,23,.57);
     for(let i=0;i<6;i++)box(-1.445,.064,.754-i*.274,.547,.216,.135,0,22,.59);
     for(let i=0;i<13;i++){
       const x=-.81+.127*i;
       lin([x,.154,.798],[x,.154,1.09],i%3?0:4,.79,.022,.67);
       lin([x,.120,-.796],[x,.120,-1.08],i%3?0:4,.79,.022,.67);
     }
   }
   return pts;
 }

 const forms=new Map();
 const get=name=>{if(!forms.has(name))forms.set(name,object(name));return forms.get(name)};
 let selected='desk',last='desk';
 let shape=get(selected),past=shape,phase=1;
 let w=0,h=0,yaw=-.62,tilt=.274,vertical=.04,offsetX=0,isDown=null;
 let lastYaw=yaw,lastTilt=tilt,lastVert=vertical,lastX=0;
 let visible=false,raf=0,frameStamp=0,nowT=0,moved=false;
 const still=()=>document.documentElement.classList.contains('still');
 const settings={desk:[-.67,.252,.065,-.055],laptop:[-.413,.376,.362,0],board:[-.592,.842,.086,0]};
 const next=()=>{if(raf===0&&visible&&!document.hidden&&!document.querySelector('dialog[open]'))raf=requestAnimationFrame(animate)};
 function size(){
   const r=canvas.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);
   w=Math.round(r.width*dpr);h=Math.round(r.height*dpr);
   if(w>0&&h>0){canvas.width=w;canvas.height=h;next()}
 }
 function draw(){
   if(!w||!h)return;
   const v=phase*phase*(3-2*phase),spray=Math.sin(Math.PI*phase);
   const idle=moved||still()?0:Math.sin(nowT*.48)*.117;
   const co=Math.cos(yaw+idle),si=Math.sin(yaw+idle),cp=Math.cos(tilt),sp=Math.sin(tilt);
   const s=Math.min(w/5.74,h/5.35),dot=clamp(s*.017,1.14,3.22);
   const len=phase<1?Math.max(shape.length,past.length):shape.length;
   const ctx=context;
   ctx.clearRect(0,0,w,h);
   ctx.globalCompositeOperation='lighter';
   const dots=Array.from({length:schemes.length},()=>[]);
   const stride=canvas.clientWidth<346?2:1;
   for(let i=0;i<len;i+=stride){
     const q=shape[i%shape.length],p=phase<1?past[i%past.length]:q;
     const xx=p[0]+(q[0]-p[0])*v+spray*Math.sin(i*7.194)*.23;
     const yy=p[1]+(q[1]-p[1])*v+spray*Math.cos(i*14.24)*.49;
     const zz=p[2]+(q[2]-p[2])*v;
     const x=xx*co+zz*si,z=zz*co-xx*si;
     const y=yy*cp-z*sp,depth=zz*co*cp-xx*si*cp+yy*sp;
     const f=8.9/(9.9-depth);
     const px=w*.5+(x-offsetX)*s*f,py=h*.5-(y-vertical)*s*f;
     const bright=clamp(.65+depth*.24,.125,1);
     const k=v>.5?q:p;
     const alpha=bright*k[4]*(i>=shape.length?1-v:i>=past.length?v:1);
     const d=dot*f*k[5]*(.82+bright*.28);
     dots[k[3]].push(px,py,alpha,d);
   }
   for(let group=0;group<dots.length;group++){
     ctx.fillStyle=schemes[group];
     const list=dots[group];
     for(let j=0;j<list.length;j+=4){
       ctx.globalAlpha=Math.min(1,list[j+2]);
       ctx.fillRect(list[j],list[j+1],list[j+3],list[j+3]);
     }
   }
   ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 }
 function animate(t){
   raf=0;if(!visible||document.hidden||document.querySelector('dialog[open]'))return;
   const dt=clamp((t-frameStamp)/1000,0,.08);
   if(dt<.039&&frameStamp&&!isDown&&phase>=1&&!still()&&!moved){next();return}
   nowT+=dt;frameStamp=t;
   if(phase<1){
     phase=still()?1:Math.min(1,phase+dt*1.1);
     const ease=phase*phase*(3-2*phase);
     const [a,b,c,d]=settings[selected];
     yaw=lastYaw+(a-lastYaw)*ease;tilt=lastTilt+(b-lastTilt)*ease;
     vertical=lastVert+(c-lastVert)*ease;offsetX=lastX+(d-lastX)*ease;
     if(phase===1){past=shape;last=selected}
   }
   draw();if((!still()&&!moved)||phase<1)next();
 }
 function pick(k){
   if(!(k in settings))return;
   if(k===selected&&phase>=1&&!moved)return;
   last=selected;
   selected=k;past=get(last);shape=get(k);phase=0;moved=false;
   lastYaw=yaw;lastTilt=tilt;lastVert=vertical;lastX=offsetX;
   for(const el of choices)el.setAttribute('aria-pressed',String(el.dataset.system===k));
   for(const entry of about)entry.hidden=entry.dataset.systemCopy!==k;
   document.getElementById('machineKind').textContent=names[k];
   next();
 }
 for(const b of choices)b.addEventListener('click',()=>pick(b.dataset.system));
 function turn(v,a){
   phase=1;past=shape;moved=true;
   yaw=v;tilt=clamp(a,-1.48,1.48);
   next();
 }
 canvas.onpointerdown=e=>{
   if(e.button||!e.isPrimary)return;
   canvas.setPointerCapture(e.pointerId);isDown={x:e.clientX,y:e.clientY,yaw,tilt};
 };
 canvas.onpointermove=e=>{
   if(!isDown||!e.isPrimary)return;
   const dx=e.clientX-isDown.x,dy=e.clientY-isDown.y;
   turn(isDown.yaw+dx*.009,isDown.tilt+dy*.007);
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{isDown=null};
 canvas.ondblclick=()=>{moved=true;pick(selected)};
 canvas.onkeydown=e=>{
   const key=e.key;
   if(key==='Home'){moved=true;pick(selected)}
   else if(key==='ArrowLeft'||key==='ArrowRight')turn(yaw+(key==='ArrowLeft'?-.12:.12),tilt);
   else if(key==='ArrowUp'||key==='ArrowDown')turn(yaw,tilt+(key==='ArrowUp'?-.092:.092));
   else return;
   e.preventDefault();
 };
 new ResizeObserver(size).observe(wrap);
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){size();next()}},{rootMargin:'100px'}).observe(wrap);
 document.addEventListener('visibilitychange',next);
 new MutationObserver(next).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',next));
})();