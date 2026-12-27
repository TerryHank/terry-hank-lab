/* Original scale studies for a WebGL collection. All coordinates Y-up, front at +Z. */
import {buildStudy} from './studies.mjs';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const pi=Math.PI,half=pi/2,turn=2*pi;
export function artifact(id){
 const root=new T.Group();
 const material=(color,metalness=.22,roughness=.34,glow=0)=>new T.MeshStandardMaterial({color,metalness,roughness,emissive:glow?color:0,emissiveIntensity:glow,side:T.DoubleSide});
 const ivory=material(0xf3f1e7,.27,.26),silver=material(0xb4c4cd,.84,.27),dark=material(0x263240,.67,.32),black=material(0x10141c,.14,.54),ink=material(0x071224,.48,.14),rubber=material(0x202125,.05,.66);
 const orange=material(0xff4b0b,.28,.27),gold=material(0xffb245,.73,.28),mint=material(0x4cc7be,.34,.23),teal=material(0x066a70,.52,.23),blue=material(0x2856b6,.48,.26),red=material(0xc23329,.23,.32);
 const amber=material(0xff6825,.1,.28,1.25),led=material(0x74f8ff,.08,.21,1.65),white=material(0xe2edff,.2,.19,1.2);
 const node=(parent,x=0,y=0,z=0)=>{const m=new T.Group();m.position.set(x,y,z);parent.add(m);return m};
 function part(p,g,m,x,y,z){
   const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;
 }
 const box=(p,m,x,y,z,w,h,d,r=0)=>part(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z);
 function disc(p,m,x,y,z,r,len,axis='z',n=40){
   const a=part(p,new T.CylinderGeometry(r,r,len,n),m,x,y,z);
   if(axis==='x')a.rotation.z=half;
   if(axis==='z')a.rotation.x=half;
   return a;
 }
 function hoop(p,m,x,y,z,r,d,axis='z',len=turn){
   const a=part(p,new T.TorusGeometry(r,d,8,64,len),m,x,y,z);
   if(axis==='y')a.rotation.x=half;
   if(axis==='x')a.rotation.y=half;
   return a;
 }
 const sphere=(p,m,x,y,z,r)=>part(p,new T.SphereGeometry(r,28,14),m,x,y,z);
 function bar(p,m,a,b,r){
   const A=new T.Vector3(...a),B=new T.Vector3(...b),mid=A.clone().lerp(B,.5);
   const obj=disc(p,m,...mid.toArray(),r,A.distanceTo(B),'y',12);
   obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());
 }
 function cable(p,m,points,r){
   const c=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
   part(p,new T.TubeGeometry(c,44,r,9,false),m,0,0,0);
 }
 function lens(p,x,y,z,s=1){
   const o=node(p,x,y,z);o.scale.setScalar(s);
   for(const [i,m,r] of [[0,black,1],[1,silver,.98],[2,dark,.94],[3,orange,.929],[4,black,.918],[5,dark,.81],[6,ink,.74]]){
     disc(o,m,0,0,i*.102,r,.117);
   }
   for(let i=0;i<46;i++){
     const a=i*turn/46;
     box(o,black,.946*Math.cos(a),.946*Math.sin(a),.197,.066,.052,.128).rotation.z=a;
   }
   hoop(o,silver,0,0,.57,.755,.017);
   hoop(o,teal,0,0,.67,.58,.021);
   disc(o,ink,0,0,.689,.58,.074);
   const bead=sphere(o,ink,0,0,.72,.48);bead.scale.z=.28;
   hoop(o,blue,0,0,.76,.451,.026);
   sphere(o,led,-.18,.21,.835,.044);
 }
 function fastener(p,x,y,z,r=.045){
    disc(p,black,x,y,z,r,.027,'z',16);disc(p,silver,x,y,z+.013,r*.76,.015,'z',6);disc(p,black,x,y,z+.021,r*.32,.008,'z',6);
 }
 function wheel(p,x,y,z){
   const w=node(p,x,y,z);if(x<0)w.rotation.y=pi;
   disc(w,rubber,0,0,0,.545,.462,'x',56);
   for(let i=0;i<28;i++){
     const a=i*turn/28;
     const block=node(w);block.rotation.x=a;
     for(const side of [-1,1])box(block,black,.108*side,.548,0,.25,.091,.092,.015).rotation.y=side*.31;
   }
   for(const [x0,m,r,d] of [[.223,black,.49,.04],[.248,dark,.397,.032],[.272,silver,.365,.023],[.29,orange,.322,.034],[.313,black,.251,.034],[.337,silver,.146,.04],[.36,dark,.107,.015]]){
     disc(w,m,x0,0,0,r,d,'x');
   }
   hoop(w,rubber,.245,0,0,.458,.022,'x');
   for(let i=0;i<6;i++){
     const a=i*turn/6;
     disc(w,silver,.337,.20*Math.cos(a),.20*Math.sin(a),.029,.048,'x',6);
   }
 }
 function car(sensor){
   const p=node(root);
   box(p,dark,0,.15,0,1.94,.46,3.24,.14);
   box(p,black,0,.43,0,2.05,.17,3.29,.055);
   box(p,sensor?ivory:orange,0,.624,-.012,2.04,.33,3.19,.112);
   box(p,silver,0,.82,-.1,1.81,.08,2.62,.029);
   for(const i of [-1,1]){
     bar(p,silver,[-1.25,0,i*1.11],[1.25,0,i*1.11],.084);
     for(const j of [-1,1]){
       wheel(p,j*1.253,0,i*1.118);
       bar(p,orange,[j*1.02,.43,i*.61],[j*1.29,-.06,i*1.11],.054);
       box(p,ivory,j*1.233,.74,i*1.118,.593,.092,1.02,.04);
       for(const f of [-1,1])box(p,dark,j*1.245,.638,i*1.118+f*.57,.575,.10,.309,.033).rotation.x=f*.73;
     }
     box(p,black,0,.26,i*1.675,1.79,.295,.14,.065);
     for(let j=-3;j<=3;j++)box(p,silver,j*.15,.255,i*1.75,.047,.18,.021);
     for(const j of [-1,1]){
       box(p,orange,j*.84,.34,i*1.72,.21,.34,.175,.048);
       box(p,dark,j*.69,.617,i*1.588,.45,.18,.048,.023);
       box(p,i>0?white:red,j*.69,.62,i*1.619,.331,.078,.026,.01);
       fastener(p,j*.34,.626,i*1.601);
     }
     box(p,dark,i*1.031,.583,0,.026,.197,.765);
     for(let n=0;n<6;n++)box(p,orange,i*1.05,.59,-.274+n*.11,.026,.111,.036).rotation.x=-.29;
     bar(p,silver,[.66*i,.89,-1.24],[.66*i,.89,1.16],.041);
   }
   box(p,dark,0,.92,-.05,1.22,.12,1.61,.05);
   if(sensor){
     for(const x of [-.25,.25]){box(p,dark,x,1.325,.051,.127,.969,.20,.025);box(p,orange,x,1.49,.16,.139,.39,.039)}
     cable(p,black,[[.26,1.65,.12],[.54,1.59,-.38],[.37,1.15,-.71],[.21,.964,-.63]],.044);
     const head=node(p,0,1.96,.05);head.rotation.y=.22;
     box(head,ivory,0,0,0,1.71,.622,.59,.142);box(head,black,0,0,.27,1.57,.53,.158,.076);
     for(const x of [-.54,.54])lens(head,x,0,.34,.202);
     lens(head,0,0,.34,.142);disc(head,led,.263,.087,.364,.034,.025);
     for(const x of [-.86,.86])disc(head,orange,x,0,0,.168,.041,'x');
     box(head,silver,0,.329,0,.854,.065,.379,.024);
   }
   const top=node(p,0,sensor?1.02:1.04,sensor?.78:.21);
   if(sensor)top.scale.setScalar(.68);
   for(const [dy,r,h,m] of [[0,.478,.099,black],[.12,.423,.18,orange],[.249,.417,.078,silver],[.389,.402,.216,ink],[.522,.42,.057,amber],[.616,.423,.135,dark],[.703,.36,.038,ivory]])disc(top,m,0,dy,0,r,h,'y',56);
   for(const x of [-.477,.477]){disc(p,black,x,1.05,-1,.087,.368,'y');bar(p,dark,[x,1.17,-1],[x*1.15,1.83,-1.17],.028);sphere(p,amber,x*1.15,1.83,-1.17,.041)}
 }
 function chip(p,x,y,z,s=1){
   const o=node(p,x,y,z);o.scale.setScalar(s);
   box(o,teal,0,0,0,1.64,1.64,.125,.052);box(o,black,0,0,.11,1.25,1.25,.17,.057);
   box(o,silver,0,0,.206,1.086,1.086,.035,.017);box(o,ink,0,0,.249,.874,.874,.07,.017);
   for(let i=-5;i<=5;i++)for(const k of [-1,1]){
     box(o,gold,.72*k,i*.114,.071,.167,.054,.024);
     box(o,gold,i*.114,.72*k,.071,.054,.167,.024);
   }
   for(let i=0;i<5;i++)box(o,orange,-.28+i*.14,0,.302,.081,.39,.027).rotation.z=-.29;
 }
 function board(p){
   box(p,teal,0,0,0,1.87,3.75,.077,.035);
   chip(p,0,.44,.066,.89);
   for(const y of [-1.68,1.68])for(const x of [-.803,.803])hoop(p,gold,x,y,.062,.072,.022);
   for(let i=-6;i<=6;i++){
     const x=i*.11;
     box(p,gold,x,-.91,.043,.013,1.28,.012);
     box(p,gold,x,1.43,.043,.013,.42,.012);
     for(const y of [-1.58,1.644])disc(p,silver,x,y,.069,.031,.049);
   }
   for(let i=0;i<4;i++){
     const y=-.53-i*.232;
     box(p,black,-.293,y,.118,.913,.176,.114,.022);
     box(p,dark,.529,y,.118,.454,.172,.134,.022);
   }
   for(const x of [-.384,.384])box(p,silver,x,1.435,.119,.593,.343,.135,.021);
 }
 function phone(){
   const p=node(root);p.rotation.z=.18;p.rotation.y=.035;
   box(p,dark,0,0,-.81,2.082,4.21,.19,.092);
   box(p,silver,0,0,-.75,2,4.14,.228,.096);
   disc(p,black,0,1.34,-.945,.502,.193);
   for(const x of [-.157,.157])for(const y of [-.157,.157])disc(p,ink,x,1.34+y,-1.065,.139,.09);
   box(p,black,0,-.644,-.552,1.696,2.155,.123,.06);
   for(let i=0;i<14;i++)box(p,orange,0,-1.36+.105*i,-.468,1.35,.042,.018);
   board(p);box(p,silver,0,0,.916,2.08,4.21,.133,.065);
   box(p,ink,0,0,.985,2.017,4.137,.111,.053);
   box(p,black,.014,0,1.04,1.94,4.018,.038,.018);
   for(let i=0;i<3;i++)box(p,silver,.686+i*.073,1.85,1.069,.038,.037+.038*i,.021);
   box(p,silver,0,-1.821,1.064,.65,.045,.019);
   const mark=node(p,0,.267,1.087);
   hoop(mark,orange,0,0,0,.608,.022);hoop(mark,orange,0,0,0,.548,.009);
   bar(mark,ivory,[-.291,.18,0],[-.08,.031,0],.032);
   bar(mark,ivory,[-.08,.031,0],[-.291,-.143,0],.032);
   bar(mark,mint,[.016,-.139,0],[.254,-.139,0],.03);
   for(let i=0;i<5;i++)box(p,i===4?mint:silver,-.203,-.74-i*.132,1.063,1.032-.147*(i%3),.026,.009);
 }
 function fan(p,x,r){
   const o=node(p,x,0,.338);o.scale.setScalar(r);
   disc(o,black,0,0,0,1,.082);hoop(o,silver,0,0,.069,1,.038);
   for(let i=0;i<13;i++){
     const blade=node(o);blade.rotation.z=i*turn/13;
     const shape=new T.Shape();shape.moveTo(.14,0);shape.quadraticCurveTo(.68,-.23,.92,-.21);
     shape.lineTo(.914,.037);shape.quadraticCurveTo(.48,.054,.15,.247);shape.closePath();
     part(blade,new T.ExtrudeGeometry(shape,{depth:.035,bevelEnabled:false,curveSegments:4}),dark,0,0,.071).rotation.x=.18;
   }
   disc(o,silver,0,0,.098,.299,.181);disc(o,black,0,0,.189,.254,.05);hoop(o,orange,0,0,.22,.231,.027);
   disc(o,orange,0,0,.223,.085,.018,'z',6);
 }
 function gpu(){
   const p=node(root);p.rotation.z=.19;
   box(p,dark,0,0,0,4.91,2.12,.58,.094);
   for(let i=0;i<55;i++)box(p,silver,-2.395+.088*i,0,.018,.025,2.17,.451);
   box(p,silver,0,0,.25,4.965,2.217,.165,.08);
   for(const x of [-1.24,1.24]){box(p,black,x,0,.342,2.31,2.069,.037);fan(p,x,.938)}
   for(const k of [-1,1]){
     box(p,orange,k*.31,0,.402,.08,2.283,.122,.025).rotation.z=-.35;
     box(p,dark,k*.106,0,.425,.124,2.322,.171,.039).rotation.z=.35;
     for(const y of [-.98,.98])fastener(p,k*2.32,y,.343);
   }
   for(let i=0;i<43;i++)box(p,gold,-2.249+.06*i,-1.16,-.172,.049,.201,.048);
   box(p,orange,-1,.067,.02,3.13,2.212,.115);
   box(p,dark,2.52,0,.013,.12,2.39,.782,.049);
 }
 function pivot(p,x,y,r){
   for(const side of [-1,1]){
     disc(p,orange,x,y,side*.266,r,.229);
     disc(p,dark,x,y,side*.397,r*.845,.105);
     disc(p,silver,x,y,side*.461,r*.546,.08);
     disc(p,ink,x,y,side*.508,r*.265,.036);
     if(side>0)for(let a=0;a<6;a++)fastener(p,x+Math.cos(a*pi/3)*r*.694,y+Math.sin(a*pi/3)*r*.694,.456,.029);
   }
 }
 function arm(){
   const p=node(root);
   for(const [h,m,r] of [[0,black,.951],[.19,silver,.91],[.373,orange,.78],[.54,dark,.74],[.743,ivory,.63]])disc(p,m,-.866,h,0,r,.22,'y');
   const segment=(x,y,u,v,w)=>{
     const l=Math.hypot(u-x,v-y),a=node(p,(x+u)/2,(y+v)/2);a.rotation.z=Math.atan2(y-v,x-u);
     box(a,ivory,0,0,0,l+.044,w,.6,.114);box(a,silver,0,0,.306,l*.59,w*.366,.039,.017);
     box(a,dark,0,0,.337,l*.478,w*.193,.031);
     for(let i=-2;i<=2;i++)box(a,orange,.105*i,0,.364,.052,w*.169,.024).rotation.z=.18;
   };
   segment(-.866,1.145,-1.57,3.11,.68);segment(-1.57,3.11,1.053,2.59,.56);
   pivot(p,-.866,1.145,.519);pivot(p,-1.57,3.11,.44);pivot(p,1.053,2.59,.356);
   cable(p,dark,[[-1.34,.68,-.18],[-2.16,2.37,-.183],[-2.05,3.52,-.057],[-1.57,3.656,0],[-.65,3.21,-.061],[.681,2.90,-.08]],.057);
   for(let i=0;i<3;i++)disc(p,i===1?orange:dark,1.053,2.27-i*.125,0,.219,.132,'y');
   for(const k of [-1,1]){
     box(p,silver,1.053+.286*k,1.754,0,.115,.54,.246,.04).rotation.z=k*.221;
     box(p,black,1.053+.333*k,1.46,0,.121,.275,.359,.034);
   }
   box(p,mint,1.053,1.326,0,.554,.554,.554,.031);
 }
 function dance(){
   for(const [y,m,r] of [[0,dark,1.34],[.105,gold,1.26],[.202,red,1.21]])disc(root,m,0,y,0,r,.121,'y',64);
   const profile=[[1.01,.25],[1.13,.37],[.719,.5],[.48,.83],[.34,1.18],[.21,1.68],[.41,1.94],[.32,2.16],[.17,2.27]].map(a=>new T.Vector2(...a));
   part(root,new T.LatheGeometry(profile,64),teal,0,0,0);
   for(let j=0;j<12;j++){
     const p=node(root);p.rotation.y=j*turn/12;
     cable(p,j%2?gold:mint,[[1.095,.34,0],[.64,.61,.19],[.36,1.07,.19],[.179,1.73,.203]],.024);
   }
   hoop(root,gold,0,1.637,0,.264,.081,'y');
   sphere(root,ivory,0,2.485,0,.341);sphere(root,black,0,2.67,-.046,.342);sphere(root,black,0,2.993,-.06,.21);
   hoop(root,gold,0,2.824,0,.284,.034,'y');
   for(const k of [-1,1]){
     const y=k>0?2.924:1.786;
     cable(root,ivory,[[.26*k,2.03,0],[.778*k,y-.24,.165],[1.39*k,y,.236]],.131);
     cable(root,gold,[[.23*k,1.956,.131],[.868*k,y-.347,.266],[1.394*k,y-.097,.351]],.044);
     sphere(root,gold,1.438*k,y,.255,.1);
     cable(root,red,[[1.417*k,y,.28],[1.611*k,y-.44,.27],[1.015*k,y-.91,.41],[.809*k,.808,.721],[1.21*k,.774,.922]],.064);
   }
   hoop(root,gold,0,1.912,-.723,1.821,.032);hoop(root,gold,0,1.912,-.723,1.737,.011);
 }
 function pixel(){
   root.rotation.x=-.37;root.rotation.z=.106;
   box(root,ivory,0,0,-.046,3.954,3.066,.241,.116);
   box(root,black,0,0,.049,3.799,2.914,.145,.063);
   for(let i=-12;i<=12;i++)for(let j=-9;j<=9;j++){
     let m=j>5?dark:j>2?blue:j>0?red:orange;
     if(Math.hypot(i-3,j-2)<4.25)m=gold;
     if(j<=Math.max(1-Math.abs(i+7)*.67,-1-Math.abs(i-7)*.62))m=teal;
     if(j<=-4+.9*Math.sin(i*.44))m=dark;
     if(j<-6&&Math.abs(i-3)<2+.7*Math.sin(j*8))m=mint;
     if((i*43-j*19)%13===0&&j>4)m=ivory;
     disc(root,m,i*.144,j*.144,.173,.066,.083,'z',16);disc(root,black,i*.144,j*.144,.218,.018,.008,'z',12);
   }
 }
 function mic(){
   root.rotation.y=.138;
   disc(root,dark,0,-1.8,0,1.015,.151,'y');disc(root,silver,0,-1.69,0,.865,.084,'y');
   disc(root,orange,0,-1.33,0,.128,.66,'y');
   cable(root,silver,[[-1.04,.46,0],[-1.04,-.84,0],[-.669,-1.018,0],[.681,-1.018,0],[1.04,-.84,0],[1.04,.46,0]],.071);
   for(const k of [-1,1])disc(root,orange,k*.957,.466,0,.191,.346,'x');
   const m=node(root,0,.46,0);m.rotation.x=-.19;
   box(m,ivory,0,0,0,1.74,2.478,1.3,.479);
   for(let i=-5;i<6;i++)box(m,dark,0,i*.159,.628,1.264,.087,.063,.026);
   box(m,orange,0,0,.67,.151,2,.085,.042);disc(m,silver,0,0,.76,.18,.132);disc(m,black,0,0,.834,.111,.024);
   for(let i=-3;i<=3;i++)box(m,dark,i*.16,1.232,0,.08,.038,.48,.018);
 }
 function paper(file){
   const p=node(root);p.rotation.z=.119;p.rotation.y=-.24;
   for(let i=0;i<6;i++){
     const s=node(p,.016*i,-.047*i,.204*i-.74);
     s.rotation.z=-.031*i;
     box(s,i?ivory:orange,0,0,0,3.168,2.53,.093,.044);
     for(let j=0;j<7;j++)box(s,j===0?orange:silver,-.202+(j%3)*.11,.862-j*.268,.061,1.95+j%3*.23,j?.056:.143,.029);
   }
   if(file){
     box(p,orange,0,-.471,.782,3.46,1.843,.155,.073);
     box(p,orange,-1.02,.564,.783,1.364,.316,.153,.069);
     hoop(p,dark,.52,.441,1.026,.781,.098);
     hoop(p,silver,.52,.441,1.026,.677,.029);
     bar(p,dark,[1.062,-.118,1.021],[1.934,-1.043,1.021],.107);
     bar(p,ivory,[1.22,-.284,1.021],[1.896,-.989,1.021],.116);
   }else{
     for(const i of [-1,1])box(p,teal,1.48*i,0,.334,.15,2.574,.151,.067);
     for(let j=0;j<7;j++)hoop(p,dark,-1.53,-1+j*.33,-.1,.663,.037,'y');
     box(p,mint,.795,.681,.341,.261,1.561,.055);
   }
 }
 function computer(mode){
   if(mode==='knowledge'){
     for(let i=0;i<3;i++){
       const a=turn/3*i+.49,p=node(root,Math.cos(a)*1.575,-.46,Math.sin(a)*1.575);
       for(let j=0;j<4;j++){
         disc(p,dark,0,j*.367,0,.706,.325,'y');
         disc(p,j===3?ivory:silver,0,j*.367+.075,0,.724,.174,'y');
         disc(p,j===3?orange:mint,0,j*.367-.119,0,.722,.064,'y');
       }
       bar(p,gold,[0,.37,0],[Math.cos(a+pi*.1667)*-2.73,.37,Math.sin(a+pi*.1667)*-2.73],.043);
     }
   }else if(mode==='nyx'){
     board(root);
     for(let k=0;k<2;k++)lens(root,k?.402:-.402,-.973,.316,.393);
     root.rotation.z=-.9;
   }else{
     const p=node(root);p.rotation.x=-1.14;p.rotation.z=.38;chip(p,0,0,0,2.131);
     for(let i=0;i<3;i++){
       box(p,[silver,teal,ink][i],0,0,.968+i*.535,2.19-i*.253,2.19-i*.253,.136,.057);
       for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){
         disc(p,i===2?gold:silver,k*.273,j*.273,1.061+i*.535,.067,.062);
       }
     }
   }
 }
 function court(race){
   const p=node(root);p.rotation.x=.348;
   box(p,dark,0,0,0,4.47,.19,2.893,.079);
   box(p,race?teal:orange,0,.123,0,4.311,.078,2.736,.028);
   if(race){
     const route=[[-1.719,.17,1.01],[-1.476,.17,-.84],[-.531,.17,-.608],[.521,.17,.61],[1.699,.17,.539],[1.635,.17,-.97]];
     cable(p,black,route,.258);cable(p,ivory,route.map(([x,y,z])=>[x,y+.252,z]),.029);
     const t=node(p,0,.515,0);t.rotation.y=.75;t.scale.setScalar(.286);
     box(t,orange,0,.18,0,1.239,.726,2.133,.206);
     for(let i=0;i<4;i++)disc(t,black,i%2?.667:-.667,0,i<2?.7:-.7,.364,.368,'x');
     for(const i of [0,5]){const [x,,z]=route[i];bar(p,silver,[x,.162,z],[x,1.19,z],.032);sphere(p,amber,x,1.19,z,.126)}
   }else{
     for(let k=0;k<2;k++){
       const v=k?1:-1;
       box(p,ivory,2.04*v,.176,0,.038,.013,2.462);
       box(p,ivory,0,.176,v*1.215,4.097,.013,.038);
       bar(p,black,[v*2.168,.156,0],[v*2.168,1.489,0],.058);
       box(p,silver,v*2,1.384,0,.072,.646,1.163);
       hoop(p,red,v*1.684,1.217,0,.25,.048,'y');
       for(let i=0;i<9;i++)bar(p,ivory,[v*1.684+Math.cos(i*.698)*.25,1.21,Math.sin(i*.698)*.25],[v*1.684+Math.cos(i*.698+.42)*.139,.957,Math.sin(i*.698+.42)*.139],.009);
     }
     hoop(p,ivory,0,.173,0,.393,.022,'y');box(p,ivory,0,.18,0,.038,.012,2.468);
     for(let i=1;i<24;i++){const u=i/24;sphere(p,i===13?orange:ivory,-1.634+3.29*u,1.27+3.81*u*(1-u),0,i===13?.207:.028)}
   }
 }
 function cinema(id){
   if(id==='portrait'){
     box(root,dark,0,0,0,3.47,2.06,.268,.105);
     const beam=node(root,-1.668,1.186,0);
     for(let j=0;j<2;j++){
       const k=node(beam);if(j)k.rotation.z=.231;
       box(k,black,1.66,j*.364,0,3.493,.34,.302,.042);
       for(let i=0;i<7;i++)box(k,i===0?orange:ivory,.145+.475*i,j*.365,.152,.26,.327,.025).rotation.z=-.5;
     }
     for(let j=0;j<3;j++)box(root,silver,0,.54-.546*j,.136,2.956,.034,.018);
     for(const x of [-.653,.653])box(root,silver,x,-.247,.136,.034,1.536,.018);
   }else{
     box(root,ivory,0,0,0,3.281,1.78,2.081,.191);
     box(root,dark,0,.784,0,3.152,.363,1.92,.13);
     box(root,black,0,.971,-.06,2.487,.09,.217,.043);
     box(root,ink,0,.18,1.045,2.67,.553,.091,.041);disc(root,amber,1.14,.18,1.117,.097,.055);
     const q=node(root,0,1.887,-.37);q.rotation.x=-.291;
     box(q,ivory,0,0,0,2.185,2.018,.03);
     if(id==='retry'){
       box(q,orange,0,0,.031,1.812,1.426,.031,.015);
       for(const x of [-.39,.39])disc(q,black,x,.184,.066,.12,.039);
       hoop(q,black,0,0,.066,.47,.051,'z',pi).rotation.z=pi;
     }else for(let i=0;i<7;i++){
       box(q,i===3?orange:black,-.343,.786-.222*i,.023,1.126,.057,.015);
       box(q,black,.681,.786-.222*i,.023,.409,.057,.015);
     }
   }
 }
 switch(id){
   case 'owl':case 'chassis':car(id==='owl');break;
   case 'linux':phone();break;
   case 'gpu':gpu();break;
   case 'arm':arm();break;
   case 'dance':dance();break;
   case 'pixdol':pixel();break;
   case 'avatar':mic();break;
   case 'mineru':case 'everything':paper(id==='everything');break;
   case 'curve':case 'blender':court(id==='curve');break;
   case 'nyx':case 'lora':case 'knowledge':computer(id);break;
   case 'optics':{box(root,ivory,0,0,-.3,3.27,2.308,1.455,.338);box(root,dark,0,0,.354,3.144,2.087,.54,.20);lens(root,0,0,.625,1.112);disc(root,orange,1.302,.682,.677,.126,.108);break}
   case 'portrait':case 'receipts':case 'retry':cinema(id);break;
   default:buildStudy(id,{T,root,node,box,bar,part,disc,hoop,sphere,cable,lens,chip,board,fastener,ivory,silver,dark,black,ink,orange,gold,mint,teal,blue,red,amber,led,white});
 }
 // Bake part transforms and batch by material for mobile renderers.
 const groups=new Map(),result=new T.Group();
 root.updateMatrixWorld(true);
 root.traverse(obj=>{
   if(!obj.isMesh)return;
   const mat=obj.material;
   if(!groups.has(mat))groups.set(mat,[]);
   const g=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry.clone();
   g.deleteAttribute('uv');g.applyMatrix4(obj.matrixWorld);groups.get(mat).push(g);
   obj.geometry.dispose();
 });
 for(const [mat,list] of groups){
   const g=mergeGeometries(list);
   if(!g)throw Error('Model batching failed');
   result.add(new T.Mesh(g,mat));list.forEach(part=>part.dispose());
 }
 const center=new T.Box3().setFromObject(result).getCenter(new T.Vector3());
 for(const obj of result.children)obj.geometry.translate(-center.x,-center.y,-center.z);
 return result;
}
export function rigFor(id){
 const obj=artifact(id),camera=new T.OrthographicCamera(-3,3,2,-2,.01,100);
 const direction=new T.Vector3(...({radio:[3.9,7.7,9],packing:[3.25,3.79,8],fleet:[4,3.62,7],follow:[3,3,8],sixaxis:[2,2.4,8],notch:[2,1.5,8],graph:[2.2,1.6,8],body:[1,1,8],linux:[-8.3,2.15,5.44],pixdol:[2.1,2.5,8],owl:[5.4,3.13,6],chassis:[6.15,3.06,5],gpu:[3,2.1,7.4],arm:[3.1,2.7,8],dance:[1.1,1.8,8],blender:[4.8,5,8],knowledge:[-.8,5.3,8]}[id]||[3.3,2.9,8]));
 camera.position.copy(direction);camera.lookAt(0,0,0);camera.updateMatrixWorld();
 const bounds=new T.Box3(),v=new T.Vector3();
 for(const child of obj.children){
   const pos=child.geometry.attributes.position;
   for(let i=0;i<pos.count;i++)bounds.expandByPoint(v.fromBufferAttribute(pos,i).applyMatrix4(camera.matrixWorldInverse));
 }
 const size=bounds.getSize(new T.Vector3()),factor=Math.min(5.12/size.x,3.56/size.y);
 obj.scale.setScalar(factor);
 const offset=bounds.getCenter(new T.Vector3());offset.z=0;
 const pivot=offset.applyQuaternion(camera.quaternion).multiplyScalar(factor);
 camera.position.add(pivot);camera.updateMatrixWorld();
 return {obj,camera};
}
