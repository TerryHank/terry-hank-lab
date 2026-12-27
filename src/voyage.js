'use strict';
(() => {
 const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
 const root=document.documentElement,home=$('#home'),stage=$('.pin-scene'),canvas=$('#flight');
 const ctx=canvas.getContext('2d',{alpha:true}),header=$('#masthead'),dome=$('#dome');
 const stop=()=>root.classList.contains('still');
 const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
 const lerp=(a,b,k)=>a+(b-a)*k;
 const s=(t,a,b)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k)};
 const tau=Math.PI*2;
 let seed=226;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const data=atob(window.OpticalSamples);
 const bytes=Uint8Array.from(data,x=>x.charCodeAt(0)),points=new DataView(bytes.buffer);
 const cols=160,rows=96,N=rows*cols;
 const qx=new Float32Array(N),qy=new Float32Array(N),depth=new Float32Array(N),light=new Float32Array(N);
 const color=new Uint8Array(N),relief=new Float32Array(N),entropy=new Float32Array(N);
 const blues=['#afeaff','#fff4dc','#ff6a28','#56dceb'];
 for(let i=0;i<N;i++){
   const k=i*7;
   qx[i]=points.getInt16(k,true)/32767;
   qy[i]=points.getInt16(k+2,true)/32767;
   depth[i]=points.getInt16(k+4,true)/5000;
   color[i]=bytes[k+6]>>6;light[i]=(bytes[k+6]&63)/63;
   const x=i%cols/cols-.5,z=Math.floor(i/cols)/rows;
   const valley=Math.sin(z*7.7+.2)*.092;
   const ridge=Math.sin(x*29+z*6.6)*.16+Math.sin(z*19-x*12)*.084+Math.cos(z*9+x*11)*.17+Math.sin(x*41-z*24)*.054;
   relief[i]=Math.pow(Math.abs(x-valley)*2.1,1.22)*(.74+ridge)+.032*Math.sin(27*x+11*z);
   entropy[i]=random();
 }
 const sparks=Array.from({length:185},()=>[random(),random(),random(),random()*tau]);
 let w,h,ratio,linkBox,zoom=0,desired=0,travel=0,redraw=0,tickTime=0,previous=0;
 let rx=0,ry=0,px=0,py=0,lastScene='',heroEnd=1;
 const greeting=$('.first-meeting'),dawn=$('.dawn'),foot=$('.wayfinder'),middle=$('.flight-copy'),chapter=$('#origin');
 const intro=$('.beginning'),module=$('.hero-visual'),landscape=$('.dawn picture');
 function measure(){
   const b=stage.getBoundingClientRect();
   w=Math.max(b.width,1);h=Math.max(b.height,1);
   ratio=Math.min(window.devicePixelRatio||1,1.75,Math.max(1,1970/w));
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
   ctx.setTransform(ratio,0,0,ratio,0,0);
   // Fit the optics into the space below the text on portrait and compact screens.
   const room=chapter.offsetHeight-intro.offsetTop-intro.offsetHeight-10;
   module.style.setProperty('--room',Math.max(240,room)+'px');
   const el=dome.getBoundingClientRect();
   linkBox=[el.left-b.left+el.width/2,el.top-b.top+el.height/2,el.width/2];
   heroEnd=Math.max(home.offsetHeight-h,1);
   updateView();travel=desired;invalidate();
 }
 function sky(t,k){
   const c=ctx;
   c.globalCompositeOperation='lighter';
   for(let i=0;i<sparks.length;i++){
     const [a,b,size,phase]=sparks[i];
     const z=.25+size*size;
     let x=(a*w+t*(4+z*14)+k*w*.3)%w;
     let y=(b*h+Math.sin(t*.47+phase)*11-t*(1+size*6)+h*30)%h;
     x+=rx*14*z;y+=ry*10*z;
     const op=(1-s(k,.51,.79))*(.23+Math.pow(.5+.5*Math.sin(phase+t*1.52),4)*.54);
     c.globalAlpha=op*(i%3?.73:.4);
     const radius=(.28+size*size*1.36)*(1+k*1.8);
     c.fillStyle=y/h>.52?'#ff9152':i%3?'#ffcc91':'#cbf4ff';
     c.beginPath();c.arc(x,y,radius,0,tau);c.fill();
     if(size>.82){
       c.globalAlpha=op*.079;c.beginPath();c.arc(x,y,radius*3.67,0,tau);c.fill();
     }
   }
   // A sparse flock with individual wing beats, drawn from moving joints.
   c.globalCompositeOperation='source-over';
   const mobile=w/h<=1,sz=mobile?.61:1;
   const bx=(mobile?.245:.564)*w+Math.sin(t*.063)*w*.058+rx*14;
   const by=(mobile?.615:.30)*h+Math.cos(t*.13)*h*.02;
   c.strokeStyle='#122430';c.lineCap='round';
   for(let i=0;i<8;i++){
     const x=bx+(i-4)*21*sz+Math.sin(t*.26+i*.96)*19*sz;
     const y=by+Math.abs(3-i)*8*sz+Math.sin(i*1.9+t*.63)*12*sz;
     const r=(3.7+1.75*Math.sin(7*i))*sz;
     const wing=Math.sin(5*t+i*1.1)*.52-.24;
     c.globalAlpha=.55*(1-s(k,.05,.27));c.lineWidth=r*.26;
     c.beginPath();c.moveTo(x-r,y+wing*r);c.quadraticCurveTo(x-r*.34,y-r*.49,x,y);
     c.quadraticCurveTo(x+r*.44,y-r*.52,x+r,y+wing*r);c.stroke();
   }
   c.globalAlpha=1;
 }
 const xy=new Float32Array(N*2);
 function terrain(p,t){
   const opacity=s(p,.055,.31)*(1-s(p,.821,.949));
   if(opacity<.001)return;
   const blend=s(p,.38,.74),spin=(1-blend)*-2.3,co=Math.cos(spin),si=Math.sin(spin);
   const scatter=Math.sin(blend*Math.PI);
   const dip=s(p,.11,.62);
   const [mx,my,d]=linkBox;
   const stride=w<580?2:1;
   const twist=.15*Math.sin(t*.25)+rx*.14+dip*.51;
   const ct=Math.cos(twist),st=Math.sin(twist);
   const ground=w<750?h*.68:h*.71;
   const unit=Math.min(w,1.6*h);
   const tw=Math.max(1,w/1280);
   const pulse=.71-.34*Math.cos(p*12+t*.27);
   const sweep=lerp(-.9,.93,s(p,.65,.91));
   const power=s(p,.61,.74)*(1-s(p,.846,.94));
   const crossing=s(p,.716,.947);
   const terrainTone=['#ffcf9b','#88dfff','#ff9563','#d5e8e1'];
   const mapCloud=blend>.45;
   const palette=mapCloud?blues:terrainTone;
   const c=ctx;
   c.globalCompositeOperation='lighter';
   for(let i=0;i<N;i+=stride){
     const row=Math.floor(i/cols),col=i%cols;
     const j=entropy[i];
     const z=row/rows;
     const x=(col/cols-.5)*3.6;
     const zz=z-.49;
     const a=x*ct+zz*st,b=zz*ct-x*st*.2;
     const perspective=1.52/(1.9-b*1.46);
     const height=relief[i]*.82+.044*Math.sin(x*5+t*.8+z*7);
     const sx=w*.5+unit*.59*(a+rx*.08)*perspective;
     const sy=ground+unit*(.568*b-height*.41+ry*.04-.053*dip)*perspective;
     const slide=1+(1-blend)*.12*(depth[i]-1);
     const ax=mx+(qx[i]*co+depth[i]*si*.35)*d*slide;
     const ay=my+qy[i]*d*slide;
     const delta=clamp(blend+(j-.5)*.27*scatter);
     const screenX=lerp(sx,ax,delta)+Math.sin(t*.31+j*27)*unit*.129*scatter;
     const screenY=lerp(sy,ay,delta)+Math.cos(j*32+t*.52)*h*.34*scatter;
     xy[i*2]=screenX;xy[i*2+1]=screenY;
     if(screenX<-3||screenX>w+3||screenY<-3||screenY>h+3)continue;
     const front=clamp(.56+depth[i]*.22,.16,1);
     const glow=clamp(1-Math.abs(z-pulse)/.056);
     const line=power*clamp(1-Math.abs(qy[i]-.12*qx[i]-sweep)/.084);
     const fade=lerp((.27+glow*.49+j*.4)*clamp(1.05-Math.abs(a)*.35),light[i]*front+.16,blend);
     const rad=tw*lerp((.55+j*.78+glow*.68)*perspective,1.06+front*.62+line*1.56,blend)*(stride===2?1.15:1);
     c.fillStyle=line>.36?'#ffdeb6':palette[mapCloud?color[i]:glow>.64?2:height>.69?0:z<.48?3:1];
     c.globalAlpha=clamp(opacity*(fade+.8*line)*(1-s(crossing-.5*qy[i],.51,.81)));
     c.fillRect(screenX,screenY,rad,rad);
   }
   if(blend<.46){
     c.globalAlpha=.225*opacity*(1-blend/.46);c.strokeStyle='#78c4f0';c.lineWidth=.7;
     for(let row=0;row<rows;row+=4){
       c.beginPath();
       for(let x=0;x<cols;x+=stride){
         const j=2*(row*cols+x);
         if(x)c.lineTo(xy[j],xy[j+1]);else c.moveTo(xy[j],xy[j+1]);
       }
       c.stroke();
     }
   }
   c.globalAlpha=1;c.globalCompositeOperation='source-over';
 }
 function showScene(p){
   const expose=1-s(p,.012,.223),blackout=1-s(p,.07,.353);
   const transition=s(p,.202,.323)*(1-s(p,.432,.565));
   const words=s(p,.521,.675),solid=s(p,.708,.836);
   const clampText=stop();
   greeting.style.opacity=clampText?1:expose;
   greeting.style.transform=clampText?'none':'translate3d(0,'+(-104*s(p,0,.25))+'px,0)';
   foot.style.opacity=clampText?1:expose;
   dawn.style.opacity=clampText?1:blackout;
   if(blackout>0)landscape.style.transform=clampText?'none':
      'translate3d('+(-rx*4)+'px,'+(-ry*3)+'px,0) scale('+(1.019+s(p,0,.4)*.29)+')';
   middle.style.opacity=clampText?0:transition;
   middle.style.transform='translate(-50%,'+(-50+(p-.38)*-138)+'%)';
   intro.style.opacity=clampText?1:words;
   intro.style.transform=clampText?'none':'translate3d(0,'+(1-words)*48+'px,0)';
   module.style.opacity=clampText?1:solid;
   // The optical assembly materialises from top to bottom along the scan.
   const show=clampText?1:s(p,.69,.92);
   module.style.maskImage=show===1||solid===0?'none':
     'linear-gradient(#000 '+(show*142-42)+'%,transparent '+(show*142)+'%)';
   const scene=clampText?'still':p<.185?'home':p>.58?'about':'through';
   if(scene!==lastScene){
     lastScene=scene;stage.dataset.scene=scene;
     greeting.inert=foot.inert=!clampText&&scene!=='home';
     chapter.inert=!clampText&&scene!=='about';
   }
   const locked=!clampText&&p<.925;
   if(module.inert!==locked)module.inert=locked;
   module.style.pointerEvents=locked?'none':'auto';
   stage.style.setProperty('--glow',String(transition*.4));
   stage.style.setProperty('--entry',String(s(p,.56,.85)));
 }
 function fly(now){
   redraw=0;
   const dt=Math.min(.064,Math.max(.001,(now-(previous||now-16))*.001));previous=now;
   const reduced=stop();
   const follow=1-Math.exp(-dt*16);
   travel=reduced?0:lerp(travel,desired,follow);
   if(Math.abs(desired-travel)<.0007)travel=desired;
   if(!reduced)tickTime+=dt;
   rx=lerp(rx,px,follow*.44);ry=lerp(ry,py,follow*.44);
   showScene(travel);
   if(!reduced&&zoom<1&&travel<.98){
     ctx.clearRect(0,0,w,h);
     if(travel<.79){
       ctx.save();
       sky(tickTime,travel);
       ctx.restore();
     }
     terrain(travel,tickTime);
     if(!document.hidden&&!$('dialog[open]'))invalidate();
   }else{
     ctx.clearRect(0,0,w,h);
     if(!reduced&&Math.abs(travel-desired)>.001)invalidate();
   }
 }
 function invalidate(){if(!redraw)redraw=requestAnimationFrame(fly)}
 function updateView(){
   desired=stop()?0:clamp(scrollY/heroEnd);
   zoom=scrollY>home.offsetHeight?1:0;
   const progress=clamp(scrollY/Math.max(1,root.scrollHeight-innerHeight));
   header.style.setProperty('--route',String(progress));
   header.classList.toggle('at-depth',scrollY>50);
   for(const a of all('#navigation a')){
     const part=$(a.hash);
     const rect=part.getBoundingClientRect();
     const h=innerHeight*.42;
     let active=rect.top<=h&&rect.bottom>=h;
     if(a.hash==='#about')active=scrollY>=part.offsetTop-innerHeight*.42&&home.getBoundingClientRect().bottom>=h;
     if(a.hash==='#contact')active=rect.top<h||progress>.99;
     if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
   }
   invalidate();
 }
 window.addEventListener('scroll',updateView,{passive:true});
 window.addEventListener('resize',measure);
 window.addEventListener('pageshow',measure);
 document.fonts?.ready.then(measure);
 if('ResizeObserver' in window)new ResizeObserver(measure).observe(intro);
 stage.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse')return;
   px=clamp(e.clientX/w*2-1,-1,1);py=clamp(e.clientY/h*2-1,-1,1);
   if(!stop())invalidate();
 },{passive:true});
 stage.addEventListener('pointerleave',()=>{px=py=0});
 document.addEventListener('visibilitychange',invalidate);
 for(const d of all('dialog'))d.addEventListener('close',invalidate);
 new MutationObserver(measure).observe(root,{attributes:true,attributeFilter:['class','lang']});
 measure();

 // Each story owns its controls. On wide screens a single sticky area
 // carries the instruments from one chapter to the next.
 const reel=$('#exhibits'),stories=all('#exhibits>.story');
 const screens=stories.map(node=>node.querySelector('.work-media'));
 const dock=document.createElement('div');
 dock.className='dock';
 const reelShape=window.matchMedia('(min-width: 981px) and (min-height: 620px)');
 let pinned=false,frame=0;
 const jump=all('.map-open');
 function relocate(){
   const enabled=reelShape.matches&&!stop();
   if(enabled!==pinned){
     pinned=enabled;
     reel.classList.toggle('pinned',enabled);
     if(pinned){
       reel.append(dock);
       screens.forEach((node,i)=>{dock.append(node);node.setAttribute('aria-label',stories[i].querySelector('h3').innerText)});
     }else{
       screens.forEach((node,i)=>{
         stories[i].append(node);node.inert=false;node.style.removeProperty('--card');node.style.removeProperty('--alpha');
         node.removeAttribute('aria-label');
       });dock.remove();
     }
   }
   setReel();
 }
 function setReel(){
   frame=0;
   const h=innerHeight;
   if(pinned){
     const delta=stories.map(el=>{const r=el.getBoundingClientRect();return (r.top+r.height*.5-h*.51)/r.height});
     const nearest=delta.reduce((b,v,i)=>Math.abs(v)<Math.abs(delta[b])?i:b,0);
     for(const [i,node] of screens.entries()){
       const d=clamp(delta[i],i===screens.length-1?0:-1,i===0?0:1),active=nearest===i;
       node.style.setProperty('--card',String(d));
       node.style.setProperty('--alpha',String(1-s(Math.abs(d),.32,.69)));
       if(node.inert===active)node.inert=!active;
       node.classList.toggle('active',active);node.classList.toggle('in-frame',Math.abs(d)<.69);
       stories[i].classList.toggle('in-focus',active);
     }
   }
   const banner=$('.nightfall'),last=$('#contact').getBoundingClientRect();
   if(last.top<h+80)banner.style.setProperty('--arrival',stop()?'1':String(s(1-last.top/h,.025,.78)));
   const f=$('.film-list').getBoundingClientRect();
   if(f.top<=h+80&&f.bottom>=0)for(const [i,card] of all('.film-list article').entries()){
     const v=stop()?1:s(1-f.top/h,.035*i,.35+.035*i);
     card.style.setProperty('--rise',String((1-v)*54));
   }
 }
 const queueReel=()=>{if(!frame)frame=requestAnimationFrame(setReel)};
 window.addEventListener('scroll',queueReel,{passive:true});
 window.addEventListener('resize',relocate);
 new MutationObserver(relocate).observe(root,{attributes:true,attributeFilter:['class','lang']});
 relocate();

 // Draw a star atlas over semantic links. Every visible destination is keyboard accessible.
 const atlas=$('#atlas'),net=$('#star-net'),skyCtx=net.getContext('2d');
 const nodes=all('.destinations a'),edges=[[0,1],[0,3],[1,2],[1,4],[2,4],[2,7],[3,4],[3,5],[3,6],[4,6],[4,7],[5,6],[6,8],[6,7],[7,8],[2,9],[4,9],[7,9]];
 const dots=Array.from({length:57},()=>[random()*tau,random(),random(),random()*1.5+.4]);
 const stars=Array.from({length:213},()=>[random(),random(),random()+.25]);
 let network=0,chosen=-1,centres=[],width=1,height=1,stamp=0;
 function mapWidth(){
   if(!atlas.open)return;
   const box=net.getBoundingClientRect();width=box.width;height=box.height;
   net.width=width*ratio;net.height=height*ratio;
   skyCtx.setTransform(ratio,0,0,ratio,0,0);
   centres=nodes.map((a)=>{
     const r=a.getBoundingClientRect();
     return [r.x-box.left+r.width/2,r.y-box.top+9];
   });
   drawNet(performance.now());
 }
 function drawNet(t){
   cancelAnimationFrame(network);network=0;
   if(!atlas.open||document.hidden)return;
   if(!stop()&&t-stamp<32){network=requestAnimationFrame(drawNet);return}
   stamp=t;
   const time=stop()?0:t*.0004;
   skyCtx.clearRect(0,0,width,height);
   for(const [x,y,r] of stars){
     skyCtx.fillStyle='#8bc0ff99';skyCtx.fillRect(x*width,y*height,r,r);
   }
   for(const [i,j] of edges){
     const high=chosen===i||chosen===j;
     skyCtx.strokeStyle=high?'#ffa271':'#638ee47f';skyCtx.lineWidth=high?1.5:.95;
     skyCtx.beginPath();skyCtx.moveTo(...centres[i]);skyCtx.lineTo(...centres[j]);skyCtx.stroke();
     const tt=(time*.65+i*.29+j*.518)%1;
     skyCtx.fillStyle=high?'#ffd4ab':'#aacdff';
     skyCtx.fillRect(lerp(centres[i][0],centres[j][0],tt)-1.5,lerp(centres[i][1],centres[j][1],tt)-1.5,3,3);
   }
   for(const [i,[cx,cy]] of centres.entries()){
     for(let k=0;k<dots.length;k++){
       const [a,range,vel,size]=dots[(k*7+i*3)%dots.length];
       const rad=range*Math.min(width*.144,height*.233)*(chosen===i?1.19:.86);
       const theta=a+time*vel*.36+i*6.21,x=cx+Math.cos(theta)*rad,y=cy+Math.sin(theta)*rad*.82;
       skyCtx.beginPath();skyCtx.moveTo(cx,cy);skyCtx.lineTo(x,y);skyCtx.strokeStyle=chosen===i?'#ff814967':'#5580ce54';skyCtx.lineWidth=.7;skyCtx.stroke();
       skyCtx.fillStyle=chosen===i?'#ffcdad':k%3===0?'#9de3ff':'#739efa';
       skyCtx.fillRect(x-size/2,y-size/2,size,size);
     }
   }
   if(!stop())network=requestAnimationFrame(drawNet);
 }
 jump.forEach(b=>b.onclick=()=>{chosen=-1;atlas.showModal();mapWidth()});
 for(const [i,node] of nodes.entries()){
   const focus=()=>{chosen=i;drawNet(performance.now())};
   node.addEventListener('pointerenter',focus);node.addEventListener('focus',focus);
   node.addEventListener('pointerleave',()=>{chosen=-1;drawNet(performance.now())});
   node.addEventListener('click',()=>{atlas.close()});
 }
 for(const el of all('.nav a,.destinations a,a[href="#about"],a[href="#work"],a[href="#home"]')){
   el.addEventListener('click',e=>{
     const node=$(el.hash);if(!node||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
     e.preventDefault();
     const dest=node.getBoundingClientRect().top+scrollY;
     const y=dest-(node.classList.contains('story')?Math.max(72,(innerHeight-node.offsetHeight)/2):el.hash==='#about'||el.hash==='#home'?0:Math.min(90,innerHeight*.1));
     if(location.hash!==el.hash)history.pushState(null,'',el.hash);
     window.scrollTo({top:Math.max(0,y),behavior:stop()?'instant':'smooth'});
   });
 }
 atlas.addEventListener('close',()=>{cancelAnimationFrame(network);network=0});
 window.addEventListener('resize',mapWidth);
 document.addEventListener('visibilitychange',mapWidth);
})();
