import {
  WebGLRenderer, Scene, HemisphereLight, DirectionalLight, Color, MeshBasicMaterial, PCFSoftShadowMap,
  NeutralToneMapping, EdgesGeometry, LineSegments, LineBasicMaterial, Mesh, CylinderGeometry
} from 'three';
import {createOptics,makeCamera} from './instrument.mjs';

import {studio} from './lighting.mjs';

window.TerryOptics=function mount(el,loseContext){
  const cv=document.createElement('canvas');
  cv.setAttribute('aria-hidden','true');
  const opts={antialias:true,alpha:true,powerPreference:'low-power',premultipliedAlpha:true};
  const context=cv.getContext('webgl2',opts);
  if(!context)throw new Error('No WebGL2 context');
  const renderer=new WebGLRenderer({canvas:cv,context,...opts});
  renderer.setClearColor(0,0);
  renderer.setPixelRatio(Math.min(1.7,devicePixelRatio));
  renderer.toneMapping=NeutralToneMapping;renderer.toneMappingExposure=.94;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=PCFSoftShadowMap;
  const environment=studio(renderer);
  const scene=new Scene(), camera=makeCamera();
  scene.environment=environment.texture;scene.environmentIntensity=.65;
  scene.add(new HemisphereLight(0xd7ebff,0x5a4c51,.66));
  const area=(x,y,z,col,power)=>{
    const l=new DirectionalLight(new Color(col),power);l.position.set(x,y,z);scene.add(l);return l;
  };
  const key=area(-3.3,5.7,4.4,0xfff4e6,2.3);
  key.castShadow=true;key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{top:4.8,left:-4.5,right:4.5,bottom:-4.8,near:.1,far:16});
  key.shadow.normalBias=.008;key.shadow.bias=-.00024;key.shadow.radius=3;
  area(4,3.1,-1.99,0xb8d9ff,2.0);
  area(2,-1.3,1,0xff6828,.54);
  area(-1.5,.68,-2.3,0xff5718,1.56);
  area(.5,1.4,6,0xbecbe6,.40);
  const object=createOptics((w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c});
  // Extend the column below the cropped studio portrait for taller inspectors.
  const column=(x,y,z,top,bottom,len,surface,roll=0)=>{
    const part=new Mesh(new CylinderGeometry(top,bottom,len,48),surface);
    part.position.set(x,y,z);part.rotation.z=roll;
    part.castShadow=true;part.receiveShadow=true;object.rig.add(part);
  };
  column(.70,-3.71,-.36,.50,.84,2.23,object.M.oxide,-.076);
  column(.65,-4.32,-.32,1.19,1.23,.66,object.M.gray);
  column(.65,-4.46,-.32,1.24,1.24,.081,object.M.orange);
  column(.65,-4.79,-.32,1.45,1.47,.45,object.M.carbon);
  column(-.47,-3.84,-.39,.235,.344,.97,object.M.mill,.16);
  column(-.52,-3.45,-.40,.25,.25,.11,object.M.pewter);
  column(.59,-5.92,-.27,1.2,1.3,2.18,object.M.oxide);
  scene.add(object.base);
  const materials=new Set();
  const maps=new Set();
  const wired=new MeshBasicMaterial({color:0x111b24,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2});
  const edges=new LineBasicMaterial({color:0xbde6ef,transparent:true,opacity:.66});
  const hotEdges=new LineBasicMaterial({color:0xff6927});
  const parts=[];
  object.base.traverse(mesh=>{
    if(!mesh.isMesh)return;
    mesh.userData.original=mesh.material;
    parts.push(mesh);
    materials.add(mesh.material);
    if(mesh.material.map)maps.add(mesh.material.map);
  });
  let lastWire=false,latest=null,disposed=false,width=0,height=0;
  function render(pose){
    if(disposed)return;
    const w=Math.round(el.clientWidth),h=Math.round(el.clientHeight);
    if(w<1||h<1)return;
    latest=pose;
    if(width!==w||height!==h){
      height=h;width=w;renderer.setSize(w,h,false);
      camera.aspect=w/h;
      const scale=Math.max(1,Math.min(2.48,h/w)*.992);
      camera.fov=Math.atan(Math.tan(32.5*Math.PI/360)*scale)*360/Math.PI;
      camera.updateProjectionMatrix();
    }
    const {yaw,pitch,split,wire}=pose;
    if(lastWire!==wire){
      lastWire=wire;
      for (const m of parts) {
        const initial=m.userData.original;
        if (!m.userData.stroke) {
          const hot=/orange|vermilion|Emitter|Indicator/.test(initial.name);
          const stroke=new LineSegments(new EdgesGeometry(m.geometry,25),hot?hotEdges:edges);
          m.userData.stroke=stroke;m.add(stroke);
        }
        if(initial.map||initial.transparent){m.visible=!wire;continue}
        m.material=wire?wired:initial;
        m.userData.stroke.visible=wire;
      }
      renderer.shadowMap.enabled=!wire;
    }
    object.pose({yaw,pitch,split,focal:yaw*2,roll:-.36*yaw,phase:0});
    renderer.render(scene,camera);
  }
  function lost(e){e.preventDefault();loseContext()}
  function dispose(){
    if(disposed)return;
    disposed=true;
    cv.removeEventListener('webglcontextlost',lost);
    ro.disconnect();
    object.base.traverse(obj=>{if(obj.geometry)obj.geometry.dispose()});
    for(const m of materials)m.dispose();
    for(const map of maps)map.dispose();
    wired.dispose();edges.dispose();hotEdges.dispose();environment.dispose();key.shadow.dispose();
    renderer.dispose();cv.remove();
  }
  cv.addEventListener('webglcontextlost',lost);
  const ro=new ResizeObserver(()=>{if(latest)render(latest)});
  ro.observe(el);el.append(cv);
  return {render,dispose};
};
