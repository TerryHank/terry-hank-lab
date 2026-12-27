import * as T from 'three';
import {createCarrier,carrierCamera,side} from './carrier.mjs';
import {studio} from './lighting.mjs';

window.mountCarrier=function mount(lost){
 const canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');
 const opts={alpha:true,antialias:true,powerPreference:'low-power'};
 const gl=canvas.getContext('webgl2',opts);
 if(!gl)throw Error('No WebGL2 context');
 const renderer=new T.WebGLRenderer({...opts,canvas,context:gl});
 renderer.setPixelRatio(Math.min(1.75,devicePixelRatio||1));
 renderer.toneMapping=T.NeutralToneMapping;
 renderer.toneMappingExposure=.98;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const camera=carrierCamera(),scene=new T.Scene();
 const env=studio(renderer);
 scene.environment=env.texture;
 scene.environmentIntensity=.63;
 scene.add(new T.HemisphereLight(0xe5f0ff,0x5b5248,.68));
 function light(x,y,z,col,power){
   const l=new T.DirectionalLight(col,power);
   l.position.set(x,y,z);scene.add(l);return l;
 }
 const key=light(-3.5,6.8,4.6,0xfff7eb,2.07);
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);
 Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.1,far:20});
 key.shadow.normalBias=.011;key.shadow.bias=-.00019;
 light(4,3.4,-1.5,0xbaddff,1.65);
 light(-2.2,.8,-3,0xff6828,1.12);
 light(.15,-1.2,5.6,0xc2ddff,.49);
 const rig=createCarrier();
 scene.add(rig.display);
 const floor=new T.Mesh(new T.PlaneGeometry(20,20),new T.ShadowMaterial({opacity:.31}));
 floor.rotation.x=-Math.PI/2;floor.position.y=-.015;floor.receiveShadow=true;
 rig.car.parent.add(floor);
 // A floating screen-space finder identifies the same crate before and after the lift.
 const corners=[];
 for(const i of [-1,1])for(const j of [-1,1]){
   corners.push(i*.51,j*.76,0, i*.76,j*.76,0, i*.76,j*.76,0, i*.76,j*.51,0);
 }
 const locatorShape=new T.BufferGeometry();
 locatorShape.setAttribute('position',new T.Float32BufferAttribute(corners,3));
 const signal=new T.LineBasicMaterial({color:0xffb26e,transparent:true,depthTest:false});
 const locator=new T.LineSegments(locatorShape,signal);
 locator.renderOrder=3;scene.add(locator);
 const parts=[],lines=[];
 rig.display.traverse(m=>{if(m.isMesh&&m!==floor)parts.push([m,m.material])});
 const wireBody=new T.MeshBasicMaterial({color:0x091724,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
 const rail=new T.LineBasicMaterial({color:0x88dce8,transparent:true,opacity:.68});
 const accent=new T.LineBasicMaterial({color:0xff8b56});
 let w=0,h=0,outlined=false;
 function showWire(on){
   if(on===outlined)return;
   outlined=on;
   if(on&&!lines.length){
     for(const [o,mat] of parts){
       const geom=new T.EdgesGeometry(o.geometry,14);
       const stroke=new T.LineSegments(geom,/red|orange|copper|cargo/.test(mat.name)?accent:rail);
       lines.push(stroke);o.add(stroke);
     }
   }
   lines.forEach(item=>item.visible=on);
   for(const [o,mat] of parts)o.material=on?wireBody:mat;
   renderer.shadowMap.enabled=!on;floor.visible=!on;
 }
 function render(el,state){
   const width=el.clientWidth,height=el.clientHeight;
   if(!width||!height)return;
   if(canvas.parentElement!==el)el.append(canvas);
   if(width!==w||height!==h){
     w=width;h=height;renderer.setSize(w,h,false);
   }
   rig.pose(state);showWire(state.wire);
   locator.visible=state.route&&(state.progress<.27||state.progress>.92);
   if(locator.visible){
     rig.block.getWorldPosition(locator.position);
     signal.color.setHex(state.progress>.92?0x64ffd1:0xffb26e);
     signal.opacity=state.progress>.92?Math.min(1,(state.progress-.92)*17):Math.min(1,(.27-state.progress)*11);
     locator.scale.setScalar(1+Math.max(0,.17-state.progress)*1.9);
   }
   const aspect=w/h;
   const half=(state.route?8.88:side)*.5;
   const padding=Math.min(.97,Math.abs(Math.sin(state.yaw))*.85+Math.abs(state.pitch)*.52);
   const wide=Math.max(half,aspect*(half-.58))+padding;
   camera.left=-wide;camera.right=wide;camera.top=wide/aspect;camera.bottom=-camera.top;
   camera.updateProjectionMatrix();renderer.render(scene,camera);
 }
 const onLost=e=>{e.preventDefault();lost()};
 canvas.addEventListener('webglcontextlost',onLost);
 function dispose(){
   canvas.removeEventListener('webglcontextlost',onLost);
   for(const [mesh,m] of parts){mesh.geometry.dispose();m.dispose()}
   lines.forEach(l=>l.geometry.dispose());
   for(const m of [rail,accent,wireBody,floor.material])m.dispose();
   locatorShape.dispose();signal.dispose();floor.geometry.dispose();env.dispose();key.shadow.dispose();renderer.dispose();canvas.remove();
 }
 return {render,dispose,canvas};
};
