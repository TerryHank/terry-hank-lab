// Simplified interpretation of TerryHank/Smart_cars. The chassis axle locations come
// from XIAOCHE2.urdf. The arm proportions, trim and trajectory are for this exhibit.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const pi=Math.PI,half=pi/2,turn=2*pi;
export const rest=.54, side=7.94;
const unit=60; // mm per design unit
const axle=70/unit,track=115.56/unit,radius=40/unit;
const shoulder=new T.Vector3(-.32,2.01,-.045),upper=2.28,fore=2.035,palm=1.02;
const gripHalf=.42;
function smooth(a,b,x){
 const t=T.MathUtils.clamp((x-a)/(b-a),0,1);
 return t*t*(3-2*t);
}
// A vertical two-link arm with a rotating turret and an independently leveled jaw.
export function trajectory(time){
 const t=T.MathUtils.clamp(time,0,1),u=(a,b)=>smooth(a,b,t);
 const drive=-.74+.74*u(.025,.17)+1.45*u(.55,.758);
 const pickup=new T.Vector3(-3.26,.52,1.45);
 const delivery=new T.Vector3(1.64,.52,3.95);
 const reach=u(.125,.302),rise=u(.379,.528),swing=u(.55,.751),lower=u(.752,.865),back=u(.927,1);
 const gap=gripHalf+.205*(1-u(.305,.372)+u(.874,.92));
 const jaw=new T.Vector3(
   pickup.x+.28*(1-reach)+(delivery.x-pickup.x)*swing-.26*back,
   pickup.y+1.67*(1-reach)+2.088*(rise-lower)+1.4*back,
   pickup.z+drive+1.05*swing+.58*Math.sin(swing*pi)-.16*back
 );
 const held=t>=.372&&t<=.874;
 const cargo=held?jaw.clone():t<.372?pickup:delivery;
 const dx=jaw.x-shoulder.x,dz=jaw.z-drive-shoulder.z,dy=jaw.y+palm-shoulder.y;
 const d=Math.hypot(dx,dz),len=Math.hypot(d,dy);
 const theta=Math.atan2(dy,d)+Math.acos(T.MathUtils.clamp((upper**2+len**2-fore**2)/(2*upper*len),-1,1));
 const phi=Math.atan2(dy-upper*Math.sin(theta),d-upper*Math.cos(theta));
 return {yaw:-Math.atan2(dz,dx),drive,theta,phi,roll:drive/radius,held,cargo,jaw,gap,len};
}
export function carrierCamera(aspect=1,width=side){
 const w=width/2;
 const camera=new T.OrthographicCamera(-w,w,w/aspect,-w/aspect,.015,50);
 camera.position.set(0,0,14);camera.updateMatrixWorld();
 return camera;
}
export function createCarrier(){
 const root=new T.Group(),display=new T.Group();
 display.add(root);
 const mat=(name,color,metalness=.2,roughness=.34,glow=0)=>{
   const m=new T.MeshStandardMaterial({color,metalness,roughness,emissive:glow?color:0,emissiveIntensity:glow});
   m.name=name;return m;
 };
 const pearl=mat('white ceramic',0xf9f2e5,.21,.23),snow=mat('white enamel',0xfffdf4,.26,.24);
 const alloy=mat('steel',0xb5bec9,.84,.235),graphite=mat('carbon',0x293440,.618,.35),black=mat('rubber',0x141a21,.125,.56);
 const orange=mat('orange',0xff4e0e,.26,.24),copper=mat('warm copper',0xfb8227,.71,.28);
 const red=mat('vermilion cargo',0xe51e17,.09,.284),rim=mat('red trim',0x930f12,.33,.35);
 const glass=mat('iris',0x09172a,.46,.112),blue=mat('iris',0x1b6298,.69,.23);
 const glow=mat('Indicator',0x80f7ff,.04,.24,1.6),lamp=mat('warm lamp',0xff9521,.08,.3,1.64);
 function joint(p,name,x=0,y=0,z=0){
   const g=new T.Group();g.name=name;g.position.set(x,y,z);p.add(g);return g;
 }
 const add=(p,m,g,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
 function box(p,m,x,y,z,w,h,d,r=0){
   return add(p,m,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),x,y,z);
 }
 function cyl(p,m,x,y,z,r,len,axis='z',n=36){
   const o=add(p,m,new T.CylinderGeometry(r,r,len,n),x,y,z);
   if(axis==='x')o.rotation.z=half;
   if(axis==='z')o.rotation.x=half;
   return o;
 }
 function ring(p,m,x,y,z,r,thick,axis='z'){
   const o=add(p,m,new T.TorusGeometry(r,thick,8,48),x,y,z);
   if(axis==='x')o.rotation.y=half;
   if(axis==='y')o.rotation.x=half;
   return o;
 }
 function cable(p,m,pts,r){
   const path=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)));
   add(p,m,new T.TubeGeometry(path,32,r,8,false),0,0,0);
 }
 function bolt(p,x,y,z,r=.048){
   cyl(p,black,x,y,z,r,.016,'z',14);
   cyl(p,alloy,x,y,z+.013,.825*r,.026,'z',6);
   cyl(p,graphite,x,y,z+.028,.41*r,.008,'z',6);
 }
 function lens(p,x,y,z,r){
   const s=joint(p,'pupil',x,y,z);s.scale.setScalar(r);
   for(const [i,m,d] of [[0,alloy,1],[1,black,.94],[2,blue,.81],[3,glass,.75]])cyl(s,m,0,0,i*.069,d,.083);
   ring(s,glow,0,0,.246,.657,.024);
   const pupil=add(s,glass,new T.SphereGeometry(.6,24,14),0,0,.242);pupil.scale.z=.3;
   cyl(s,glow,-.17,.186,.417,.076,.032,'z',12);
 }
 function mark(p,x,y,z,scale,m=pearl){
   const a=joint(p,'TH monogram',x,y,z);a.scale.setScalar(scale);
   for(const [u,v,w,h] of [[-.248,.173,.421,.101],[-.247,0,.105,.412],[.056,0,.102,.41],[.307,0,.102,.41],[.187,.003,.198,.095]])box(a,m,u,v,0,w,h,.014);
   cyl(a,orange,.471,-.159,0,.052,.018);
 }
 function digits(p,x,y,z){
   for(const [a,b,w,h] of [[-.178,.169,.218,.065],[-.178,-.169,.218,.065],[-.265,0,.059,.34],[-.087,0,.059,.34],[.129,.17,.243,.064],[.129,0,.242,.064],[.129,-.17,.242,.064],[.221,.089,.063,.178],[.038,-.094,.063,.173]])box(p,graphite,x+a,y+b,z,w,h,.012);
 }
 // Batch only rigid parts. The wheels, arm joints, wrist and cargo stay independent.
 function batch(g){
   g.updateWorldMatrix(true,true);
   const inv=g.matrixWorld.clone().invert(),bins=new Map();
   g.traverse(o=>{
     if(!o.isMesh)return;
     const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
     geo.deleteAttribute('uv');geo.applyMatrix4(inv.clone().multiply(o.matrixWorld));
     if(!bins.has(o.material))bins.set(o.material,[]);
     bins.get(o.material).push(geo);o.geometry.dispose();
   });
   g.clear();
   for(const [m,geos] of bins){
     const o=new T.Mesh(mergeGeometries(geos),m);
     o.castShadow=true;o.receiveShadow=true;g.add(o);
     geos.forEach(v=>v.dispose());
   }
 }
 const car=joint(root,'XIAOCHE2');
 const deck=joint(car,'chassis');
 box(deck,graphite,0,.608,0,2.958,.614,3.044,.097);
 box(deck,black,0,.88,0,3.053,.153,3.126,.047);
 box(deck,orange,0,.998,0,3.131,.136,3.117,.052);
 box(deck,pearl,0,1.11,0,3.126,.162,3.09,.071);
 box(deck,alloy,0,1.202,-.04,2.754,.041,2.743,.019);
 box(deck,graphite,0,1.241,-.044,2.581,.066,2.516,.032);
 for(const x of [-1.307,1.307])for(const z of [-1.313,1.313])cyl(deck,black,x,1.214,z,.058,.026,'y',6);
 for(const sign of [-1,1]){
   box(deck,black,0,.587,sign*1.552,2.934,.436,.183,.087);
   box(deck,pearl,0,.652,sign*1.618,1.235,.458,.126,.06);
   const front=joint(deck,'badge',0,.642,sign*1.682);if(sign<0)front.rotation.y=pi;mark(front,0,0,.008,.792,graphite);
   for(const x of [-1.024,1.024]){
     box(deck,snow,x,.624,sign*1.63,.672,.376,.117,.058);
     box(deck,black,x,.64,sign*1.685,.543,.197,.082,.039);
     box(deck,sign>0?glow:red,x,.645,sign*1.728,.431,.076,.025,.011);
     box(deck,orange,x,.393,sign*1.634,.272,.147,.094,.041);
   }
   box(deck,graphite,sign*1.554,.635,0,.193,.49,.74,.05);
   for(let k=-2;k<=2;k++)box(deck,alloy,sign*1.655,.629,k*.119,.045,.252,.046).rotation.x=-.307;
   for(const z of [-1,1]){
     box(deck,pearl,sign*track,1.422,z*axle,.946,.1,.874,.049);
     for(const k of [-1,1])box(deck,pearl,sign*track,1.322,z*axle+k*.519,.937,.093,.333,.042).rotation.x=k*.74;
     box(deck,orange,sign*(track+.45),1.43,z*axle,.033,.079,.533,.013);
     box(deck,alloy,sign*1.519,1.245,z*axle,.218,.399,.433,.065);
   }
 }
 // The small binocular module sits on the deck and faces the pickup area.
 const eyes=joint(deck,'depth camera',.478,1.607,1.239);eyes.rotation.y=-.157;
 box(eyes,alloy,0,-.284,0,.435,.215,.256,.046);
 box(eyes,pearl,0,0,0,1.292,.543,.441,.142);
 box(eyes,black,0,.016,.174,1.153,.42,.171,.074);
 lens(eyes,-.347,.015,.252,.149);lens(eyes,.347,.015,.252,.149);
 for(const x of [-.083,0,.083])cyl(eyes,x===0?lamp:alloy,x,.008,.263,.025,.042);
 for(const [y,r,h,m] of [[1.333,.422,.148,black],[1.441,.389,.076,alloy],[1.562,.377,.167,glass],[1.672,.405,.064,orange],[1.748,.4,.103,snow]])cyl(deck,m,.795,y,-.708,r,h,'y');
 ring(deck,glow,.795,1.603,-.708,.376,.012,'y');
 for(let i=0;i<6;i++)box(deck,alloy,.762,1.311,.063+i*.087,.551,.076,.036);
 for(const x of [-1.107,-.874]){
   cyl(deck,black,x,1.4,-1.058,.071,.304,'y');
   cyl(deck,graphite,x,1.92,-1.058,.026,.786,'y');
   cyl(deck,orange,x,2.312,-1.058,.034,.134,'y');
 }
 for(const [y,r,h,m] of [[1.305,.656,.103,alloy],[1.4,.582,.123,black],[1.5,.575,.089,orange],[1.584,.491,.083,graphite]])cyl(deck,m,shoulder.x,y,shoulder.z,r,h,'y');
 batch(deck);
 const wheels=[];
 for(const x of [-1,1])for(const z of [-1,1]){
   const w=joint(car,'mecanum',x*track,radius,z*axle);wheels.push(w);
   cyl(w,black,0,0,0,.459,.59,'x');
   for(const side of [-1,1]){
     cyl(w,graphite,side*.279,0,0,.471,.082,'x');
     ring(w,alloy,side*.329,0,0,.4,.023,'x');
     cyl(w,orange,side*.338,0,0,.346,.051,'x');
     cyl(w,black,side*.368,0,0,.213,.034,'x');
     cyl(w,alloy,side*.381,0,0,.129,.058,'x',6);
     cyl(w,graphite,side*.411,0,0,.056,.015,'x',6);
     for(let i=0;i<6;i++)cyl(w,alloy,side*.368,.277*Math.cos(i*turn/6),.277*Math.sin(i*turn/6),.028,.034,'x',6);
   }
   for(let n=0;n<9;n++){
     const hub=joint(w,'roller');hub.rotation.x=turn*n/9;
     const a=joint(hub,'rubber roller',0,.518,0);a.rotation.y=x*z*pi*.235;
     const form=[[-.402,.047],[-.368,.081],[-.27,.117],[0,.148],[.27,.117],[.368,.081],[.402,.047]].map(([u,r])=>new T.Vector2(r,u));
     add(a,black,new T.LatheGeometry(form,18),0,0,0).rotation.z=half;
     cyl(a,alloy,0,0,0,.041,.856,'x',12);
     for(const k of [-1,1])cyl(a,graphite,k*.389,0,0,.068,.066,'x',12);
   }
   batch(w);
 }
 const turret=joint(car,'base swivel',...shoulder.toArray());
 const stand=joint(turret,'rotary foot');
 box(stand,pearl,0,-.203,0,.814,.561,.651,.119);
 batch(stand);
 function servo(p,x,r){
   cyl(p,graphite,x,0,0,r,.703);
   for(const d of [-1,1]){
     cyl(p,orange,x,0,d*.362,r*.985,.14);
     cyl(p,black,x,0,d*.451,r*.797,.064);
     cyl(p,alloy,x,0,d*.49,r*.586,.052);
     cyl(p,graphite,x,0,d*.529,r*.433,.086);
     cyl(p,orange,x,0,d*.582,r*.21,.035,'z',8);
     for(let j=0;j<6;j++){
       const at=j*turn/6;
       cyl(p,alloy,x+.665*r*Math.cos(at),.665*r*Math.sin(at),d*.49,.018,.037,'z',6);
     }
   }
 }
 const link1=joint(turret,'shoulder'),link2=joint(turret,'elbow');
 function beam(p,L,r,first){
   box(p,first?pearl:snow,L/2,0,0,L,r*1.76,.602,.113);
   box(p,graphite,L/2,.029,0,L*.651,r*1.919,.327,.084);
   box(p,orange,L/2,-r*.827,0,L*.749,.102,.547,.041);
   for(const side of [-1,1]){
     const fascia=joint(p,'panel',L*.502,0,.3*side);
     if(side===-1)fascia.rotation.y=pi;
     if(first){
       box(fascia,orange,.153,0,0,.953,.513,.038,.018);
       for(const x of [-.064,.128,.32])box(fascia,pearl,x,.001,.026,.108,.318,.02,.008).rotation.z=-.34;
       for(let j=0;j<3;j++)box(fascia,black,-.41-j*.099,0,.019,.041,.318,.024).rotation.z=-.24;
     }else{
       digits(fascia,.139,0,.009);
       for(let j=0;j<3;j++)box(fascia,orange,-.23-j*.108,0,.019,.063,.406,.025).rotation.z=-.26;
     }
     for(const y of [-1,1])bolt(fascia,.26*L,r*.533*y,.012,.028);
   }
   for(const d of [-1,1]){
     const h=r+.237+(d+1)*.038;
     cable(p,d<0?copper:black,[[.138,r*.641,d*.107],[.304,h*.946,d*.151],[L*.575,h,d*.129],[L-.333,h-.052,d*.11],[L-.111,r*.602,d*.117]],.05);
   }
   for(const f of [.304,.706])box(p,graphite,L*f,r+.209,0,.109,.246,.47,.046);
   servo(p,0,r);
   batch(p);
 }
 beam(link1,upper,.408,true);beam(link2,fore,.348,false);
 const wrist=joint(root,'wrist');
 const hinge=joint(wrist,'leveling-axis');
 servo(hinge,0,.265);batch(hinge);
 const tool=joint(wrist,'vertical wrist');
 cyl(tool,black,0,-.278,0,.255,.188,'y');
 cyl(tool,orange,0,-.361,0,.243,.11,'y');
 box(tool,graphite,0,-.466,0,1.235,.187,.442,.063);
 box(tool,alloy,0,-.459,.21,1.151,.119,.074,.023);
 for(let i=-4;i<=4;i++)box(tool,black,i*.087,-.465,.256,.04,.066,.013);
 batch(tool);
 const jaws=[-1,1].map(k=>{
   const j=joint(wrist,'gripper');
   box(j,orange,k*.082,-.71,0,.15,.494,.361,.06);
   box(j,pearl,k*.103,-.91,0,.161,.67,.313,.046);
   box(j,black,k*.024,-1.053,0,.048,.421,.356,.015);
   bolt(j,k*.083,-.721,.185,.05);batch(j);return j;
 });
 const block=joint(root,'red parcel');
 box(block,red,0,0,0,.84,.84,.84,.06);
 for(const d of [-1,1]){
   box(block,rim,0,d*.306,0,.841,.041,.845,.017);
   const face=joint(block,'box face',0,0,d*.42);if(d<0)face.rotation.y=pi;
   mark(face,0,.011,.009,.609);
 }
 box(block,rim,0,.418,0,.16,.013,.732);
 batch(block);
 const pads=joint(root,'pickup and drop');
 for(const [x,z,m] of [[-3.26,1.45,orange],[1.64,3.95,mat('Indicator',0x51e4c6,.23,.39,.63)]]){
   box(pads,graphite,x,.045,z,1.213,.09,1.213,.043);
   box(pads,black,x,.089,z,1.144,.022,1.144,.011);
   for(const i of [-1,1])for(const k of [-1,1]){
     box(pads,m,x+.38*i,.105,z+.537*k,.362,.015,.028);
     box(pads,m,x+.537*i,.105,z+.38*k,.028,.015,.362);
   }
 }
 batch(pads);
 function pose({progress=rest,yaw=0,pitch=0,route=false}={}){
   const s=trajectory(progress);
   car.position.z=s.drive;
   wheels.forEach(w=>w.rotation.x=s.roll);
   turret.rotation.y=s.yaw;link1.rotation.z=s.theta;
   link2.position.set(upper*Math.cos(s.theta),upper*Math.sin(s.theta),0);
   link2.rotation.z=s.phi;
   wrist.position.copy(s.jaw);wrist.position.y+=palm;
   hinge.rotation.y=s.yaw;
   jaws[0].position.x=-s.gap;jaws[1].position.x=s.gap;
   block.position.copy(s.cargo);pads.visible=route;
   root.position.set(route?.159:.336,route?-1.986:-2.142,route?-1.19:-.45);
   const pan=route?smooth(.53,.78,progress):0;
   display.rotation.set(.334+pitch+.12*pan,-.634+yaw+.902*pan,0,'XYZ');
   display.updateMatrixWorld(true);
   return s;
 }
 pose();
 return {display,pose,car,wheels,link1,link2,block,jaws,wrist,pads};
}
// Freeze one articulated frame for export or a gallery turntable.
export function carrierSnapshot(progress=rest,route=false){
 const rig=createCarrier();
 rig.pose({progress,route});
 const result=new T.Group(),bins=new Map();
 rig.display.traverseVisible(o=>{
   if(!o.isMesh)return;
   if(!bins.has(o.material))bins.set(o.material,[]);
   bins.get(o.material).push(o.geometry.applyMatrix4(o.matrixWorld));
 });
 for(const [m,geos] of bins){
   result.add(new T.Mesh(mergeGeometries(geos),m));
   for(const g of geos)g.dispose();
 }
 return result;
}
