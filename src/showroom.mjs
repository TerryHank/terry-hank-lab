import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {rigFor} from './artifacts.mjs';

// Keep the offline rendering visible until the visitor acts. Render on demand.
const host=document.getElementById('lens'),photo=document.getElementById('beauty');
const canvas=document.createElement('canvas');
canvas.setAttribute('aria-hidden','true');
let renderer,scene,camera,obj,model,frame=0,drag=null,yaw=0,tilt=0,zoom=1;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function fail(){
 host.classList.remove('show-3d');
 host.closest('#viewer').classList.add('flat');
 host.removeAttribute('tabindex');
 window.dispatchEvent(new Event('atlas-flat'));
}
function create(){
 if(renderer)return;
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
 if(!gl)throw Error('WebGL 2 unavailable');
 renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
 renderer.toneMapping=T.NeutralToneMapping;
 renderer.toneMappingExposure=1.08;
 const environment=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer);
 scene=new T.Scene();
 scene.environment=pmrem.fromScene(environment,.025).texture;
 scene.environmentIntensity=.76;
 environment.dispose();pmrem.dispose();
 scene.add(new T.HemisphereLight(0xe1edff,0x463038,.74));
 const light=(x,y,z,color,n)=>{const l=new T.DirectionalLight(color,n);l.position.set(x,y,z);scene.add(l)};
 light(-4,6,3,0xfff3eb,1.96);light(4,3,-2,0xc7deff,2.5);light(-3,1,-3,0xff8054,1.02);light(1,-2,4,0x95b4fc,.54);
 canvas.addEventListener('webglcontextlost',fail);
 host.append(canvas);
}
function release(){
 if(!obj)return;
 scene.remove(obj);
 for(const mesh of obj.children){mesh.geometry.dispose();mesh.material.dispose()}
 obj=null;
}
function draw(){
 frame=0;
 if(!obj||!host.clientWidth)return;
 const w=host.clientWidth,h=host.clientHeight;
 if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false);
 const horizontal=Math.max(3,2*w/h);
 camera.right=horizontal;camera.left=-horizontal;camera.top=horizontal*h/w;camera.bottom=-camera.top;
 camera.zoom=zoom;camera.updateProjectionMatrix();
 obj.rotation.set(tilt,yaw,0,'YXZ');
 renderer.render(scene,camera);
 host.classList.add('show-3d');
}
function request(){if(!frame)frame=requestAnimationFrame(draw)}
function activate(){
 try{
   create();
   const id=host.dataset.model;
   if(!obj||id!==model){
     release();
     model=id;({obj,camera}=rigFor(id));scene.add(obj);
   }
   request();return true;
 }catch(err){console.warn('Showing the offline model',err.message);fail();return false}
}
function reset(){
 yaw=tilt=0;zoom=1;drag=null;
 if(frame)cancelAnimationFrame(frame);
 frame=0;host.classList.remove('show-3d');
}
host.addEventListener('replace-artifact',reset);
new ResizeObserver(()=>{if(host.classList.contains('show-3d'))request()}).observe(host);
host.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 host.setPointerCapture(e.pointerId);
 drag={x:e.clientX,y:e.clientY,yaw,tilt,moved:false};
});
host.addEventListener('pointermove',e=>{
 if(!drag||!e.isPrimary||host.closest('#viewer').classList.contains('flat'))return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.moved&&Math.hypot(dx,dy)<4)return;
 drag.moved=true;
 yaw=drag.yaw+dx*.011;
 tilt=clamp(drag.tilt+dy*.009,-1.4,1.4);
 activate();
});
host.onpointerup=host.onpointercancel=host.onlostpointercapture=()=>{drag=null};
host.addEventListener('keydown',e=>{
 if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','+','-','='].includes(e.key))return;
 e.preventDefault();e.stopPropagation();
 if(e.key==='Home'){reset();return}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')yaw+=e.key==='ArrowRight'?.19:-.19;
 if(e.key==='ArrowDown'||e.key==='ArrowUp')tilt=clamp(tilt+(e.key==='ArrowUp'?-.14:.14),-1.4,1.4);
 if('+-='.includes(e.key))zoom=clamp(zoom+(e.key==='-'?-.15:.15),.65,1.65);
 activate();
});
for(const [id,amount] of [['larger',.15],['smaller',-.15]])document.getElementById(id).onclick=()=>{zoom=clamp(zoom+amount,.65,1.65);activate()};
document.getElementById('reset').onclick=reset;
host.ondblclick=reset;
photo.draggable=false;
