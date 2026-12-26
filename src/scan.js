'use strict';
/* A didactic RGB-D scan of a synthetic room, not a recording or an implementation
   of a full SLAM back end. World coordinates use metres and an upward Z axis. */
(() => {
 const pi=Math.PI,tau=2*pi,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const minX=-3.6,minY=-2.65;
 const step=.05,nCols=144,nRows=106;
 const colours=['#63c8da','#bce3e9','#91aabb','#ff6128','#f6a970','#bad876','#c5c9fb','#778595'];
 function rayScene(){
   // Axis-aligned pieces: left, near, right, far, height, point colour.
   const solids=[
     [-3.55,-2.6,-3.49,2.6,1.19,1],[-3.49,-2.6,3.49,-2.54,.82,0],
     [3.49,-2.6,3.55,2.6,1.32,1],[-3.49,2.54,3.49,2.6,2.32,0],
     [-3.48,.69,-2.75,2.49,1.72,2],[-2.64,1.84,-1.95,2.5,.48,5],
     [-3.48,-2.32,-2.26,-1.62,.95,4],[-3.42,-1.57,-2.88,-1.11,1.3,4],
     [-2.1,-.1,-1.72,.23,.7,6],[-1.67,-.13,-.98,.25,.38,6],
     [.29,1.22,1.76,1.92,.81,3],[.56,1.35,1.39,1.82,1.24,4],
     [1.96,2.03,3.46,2.5,2.02,2],[2.49,1.17,3.45,1.98,.64,2],
     [2.42,-.60,3.26,-.12,1.28,5],[1.4,-1.36,1.97,-.82,.73,6],
     [-.36,-2.5,.87,-1.8,.62,4],[-.18,-2.45,.49,-2.12,1.14,3],
     [1.92,-2.53,3.48,-2.13,.58,0]
   ];
   const rgb=[],grid=[],path=[];
   const known=new Map(),seen=new Map();
   function cell(x,y,solid,frame){
     const px=Math.floor((x-minX)/step),py=Math.floor((y-minY)/step);
     if(px<0||py<0||px>=nCols||py>=nRows)return;
     const id=px+nCols*py;
     if(!known.has(id)||solid&&known.get(id)===0){
       known.set(id,solid);
       grid.push([frame,px,py,solid]);
     }
   }
   function point(x,y,z,colour,frame){
     const id=(Math.floor((x+4)*20)*117+Math.floor((y+2.8)*20))*60+Math.floor(z*20);
     if(seen.has(id))return;
     seen.set(id,true);rgb.push([frame,x,y,z,colour]);
   }
   // Each pose contributes depth rays from a 92 degree field of view.
   for(let i=0;i<=84;i++){
     const q=i/84,a0=q*tau*1.45-.85;
     const x=-.18-1.27*Math.sin(q*tau+.65);
     const y=-.45-.53*Math.cos(q*tau+.28);
     path.push({x,y,a:a0});
     for(let j=-38;j<=38;j++){
       const a=a0+j*.0211,co=Math.cos(a)||1e-8,si=Math.sin(a)||1e-8;
       let nearest=11,ob;
       for(const obj of solids){
         const x1=(obj[0]-x)/co,x2=(obj[2]-x)/co,y1=(obj[1]-y)/si,y2=(obj[3]-y)/si;
         const near=Math.max(Math.min(x1,x2),Math.min(y1,y2));
         const far=Math.min(Math.max(x1,x2),Math.max(y1,y2));
         if(near<0||near>far||near>=nearest)continue;
         nearest=near;ob=obj;
       }
       if(!ob)continue;
       const hx=x+co*nearest,hy=y+si*nearest;
       cell(hx,hy,1,i);
       for(let d=0;d<nearest;d+=.075)cell(x+d*co,y+d*si,0,i);
       if(j%2===0){
         for(let z=.022;z<=Math.min(ob[4],.69+nearest*.72);z+=.069)
           point(hx,hy,z,ob[5],i);
         point(hx,hy,0,ob[5],i);
       }
       for(let d=.35;d<nearest;d+=.153){
         const gx=Math.round((x+co*d)/.155)*.155,gy=Math.round((y+si*d)/.155)*.155;
         point(gx,gy,0,7,i);
       }
     }
   }
   return {rgb,grid,path};
 }
 const world=rayScene();
 const playTime=12;
 function paint(ctx,w,h,amount,overhead=false,tilt=0){
   const t=clamp(amount,0,1)*84,ix=Math.min(Math.floor(t),83),mix=t-ix;
   const src=world.path[ix],next=world.path[ix+1];
   const x=src.x+(next.x-src.x)*mix,y=src.y+(next.y-src.y)*mix,a=src.a+(next.a-src.a)*mix;
   const active=Math.floor(t);
   const u=.501*w,v=h*(overhead?.5:.613);
   const k=Math.min(w/(overhead?7.95:8.98),h/(overhead?5.98:5.87));
   const spin=-.606+tilt,cos=Math.cos(spin),sin=Math.sin(spin);
   function project(u1,v1,z=0){
     if(overhead)return [u+u1*k,v-v1*k];
     return [u+(u1*cos-v1*sin)*k,v+(-v1*cos-u1*sin)*k*.485-z*k*.89];
   }
   const line=(pts,col,wd,fill='')=>{
     ctx.beginPath();
     pts.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));
     if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
     if(wd){ctx.lineWidth=wd;ctx.strokeStyle=col;ctx.stroke()}
   };
   ctx.clearRect(0,0,w,h);
   const rad=ctx.createRadialGradient(w*.5,h*.52,0,w*.5,h*.52,w*.73);
   rad.addColorStop(0,'#24323d');rad.addColorStop(1,'#101519');ctx.fillStyle=rad;ctx.fillRect(0,0,w,h);
   for(let j=-4;j<=4;j++)line([project(j,-3,0),project(j,3,0)],'#a1c4db23',1);
   for(let j=-3;j<=3;j++)line([project(-4,j,0),project(4,j,0)],'#a1c4db23',1);
   let count=0;
   if(overhead){
     for(let i=0;i<world.grid.length;i++){
       const [frame,sx,sy,solid]=world.grid[i];
       if(frame>active)break;
       ctx.fillStyle=solid?'#ff8655':'#476370';
       ctx.fillRect(u+(sx*step+minX)*k,v-((sy+1)*step+minY)*k,step*k+.22,step*k+.22);
       count++;
     }
   }else{
     ctx.globalCompositeOperation='lighter';
     const sz=k*.025;
     for(const [frame,px,py,z,col] of world.rgb){
       if(frame>active)break;
       const [qx,qy]=project(px,py,z);
       const d=col===7?sz*.6:sz;
       ctx.globalAlpha=col===7?.39:clamp(.42+z*.13+(active-frame<2?.29:0),0,1);
       ctx.fillStyle=colours[col];ctx.fillRect(qx,qy,d,d);count++;
     }
     ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
   }
   const ray=(theta,r)=>project(x+Math.cos(a+theta)*r,y+Math.sin(a+theta)*r,.06);
   line(world.path.slice(0,active+1).map(pt=>project(pt.x,pt.y,.025)),'#ff9863',Math.max(1.8,k*.029));
   const fov=[project(x,y,.055)];
   for(let j=-12;j<=12;j++)fov.push(ray(j*.067,1.02));
   line(fov,'#f99762a6',Math.max(1,k*.011),'#ff6a2733');
   const [cx,cy]=project(x,y,.078);
   ctx.beginPath();ctx.arc(cx,cy,.16*k,0,tau);ctx.fillStyle='#111518';ctx.fill();
   line([ray(0,.27),ray(2.32,.178),ray(-2.32,.178)],'#ffdbb2',Math.max(k*.018,1.85),'#ff5c22');
   return count;
 }
 const canvas=document.getElementById('cloud');
 const btns=[...document.querySelectorAll('[data-cam]')],stepper=document.getElementById('scrubber');
 const play=document.getElementById('simPlay'),restart=document.getElementById('slow');
 const parent=document.getElementById('station'),counter=document.getElementById('number');
 const ctx=canvas.getContext('2d',{alpha:false});
 let above=false,phase=.83,running=false,request=0,previous=0,ever=false,inside=false;
 function en(){return document.documentElement.lang==='en'}
 function update(){
   const count=paint(ctx,canvas.width,canvas.height,phase,above,Math.sin(phase*Math.PI*1.22)*.251);
   counter.textContent=String(1+Math.floor(phase*84)).padStart(2,'0');
   const time=phase*playTime;
   document.getElementById('time').textContent=time.toFixed(2)+' s';
   document.getElementById('event').textContent=above?(en()?'Grid · 5 cm':'栅格 · 5 cm'):(en()?'Points · ':'点云 · ')+count.toLocaleString('en-US');
   stepper.value=String(Math.round(phase*1000));stepper.style.setProperty('--val',phase*100+'%');
   stepper.setAttribute('aria-valuetext',time.toFixed(2)+' s');
   play.setAttribute('aria-label',running?(en()?'Pause scan':'暂停扫描'):(en()?'Play scan':'播放扫描'));
   play.querySelector('use').setAttribute('href',running?'#pause':'#play');
   for(const button of btns)button.setAttribute('aria-pressed',String(button.dataset.cam===(above?'grid':'cloud')));
 }
 function animate(t){
   if(!running)return;
   if(previous&&t-previous<40){request=requestAnimationFrame(animate);return}
   if(previous)phase=Math.min(1,phase+Math.min(t-previous,105)/12000);
   previous=t;if(phase>=1)running=false;
   update();if(running)request=requestAnimationFrame(animate);
 }
 function go(on){
   cancelAnimationFrame(request);running=on;previous=0;
   if(on){if(phase>=1)phase=0;request=requestAnimationFrame(animate)}
   update();
 }
 for(const b of btns)b.onclick=()=>{above=b.dataset.cam==='grid';update()};
 play.onclick=()=>{ever=true;go(!running)};
 stepper.oninput=()=>{ever=true;phase=Number(stepper.value)/1000;go(false)};
 restart.onclick=()=>{ever=true;phase=0;go(true)};
 new IntersectionObserver(items=>{
   inside=items[0].isIntersecting;
   if(!inside){if(running)go(false);return}
   if(!ever&&!document.documentElement.classList.contains('still')){ever=true;phase=.09;go(true)}
 },{threshold:.12}).observe(parent);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)go(false)});
 new MutationObserver(()=>{
   if(document.documentElement.classList.contains('still')&&running)go(false);else update();
 }).observe(document.documentElement,{attributes:true,attributeFilter:['class','lang']});
 update();
})();