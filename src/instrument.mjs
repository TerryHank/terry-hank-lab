/* An original articulated vision module. Coordinates are local design units,
   right-handed, +Y up. All meshes, surface marks and lens graphics are generated. */
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const tau = Math.PI * 2;
const half = Math.PI / 2;
const PI = Math.PI;
const v3 = (...v) => new T.Vector3(...v);
function group(parent, name, x=0, y=0, z=0) {
  const g = new T.Group();
  g.name = name;
  g.position.set(x,y,z);
  parent.add(g);
  return g;
}
function mesh(parent, geometry, material, x=0, y=0, z=0) {
  const m = new T.Mesh(geometry, material);
  m.position.set(x,y,z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
function box(p,m,x,y,z,w,h,d,r=0,segments=3) {
  return mesh(p, r ? new RoundedBoxGeometry(w,h,d,segments,r) : new T.BoxGeometry(w,h,d), m, x,y,z);
}
function disk(p,m,x,y,z,r,d,b=0,n=64) {
  if(b>0) {
    b = Math.min(d*.48,b,r*.5);
    return profile(p,m,x,y,z,[[0,-d/2],[r-b,-d/2],[r-b*.26,-d/2+.28*b],[r,-d/2+b],[r,d/2-b],[r-b*.26,d/2-.28*b],[r-b,d/2],[0,d/2]],n);
  }
  const part = mesh(p,new T.CylinderGeometry(r,r,d,n),m,x,y,z);
  part.rotation.x = half;
  return part;
}
function ring(p,m,x,y,z,r,inner,d,b=.005,n=80){
  const h=d/2;
  b=Math.min(b,h*.89,(r-inner)*.48);
  return profile(p,m,x,y,z,[[inner,-h+b],[inner+b,-h],[r-b,-h],[r,-h+b],[r,h-b],[r-b,h],[inner+b,h],[inner,h-b],[inner,-h+b]],n);
}
function profile(p,m,x,y,z,arr,n=76){
  const geom=new T.LatheGeometry(arr.map(a=>new T.Vector2(a[0],a[1])),n);
  geom.rotateX(half);
  return mesh(p,geom,m,x,y,z);
}
function plate(p,m,x,y,z,w,h){
  const mm=mesh(p,new T.PlaneGeometry(w,h),m,x,y,z);
  mm.castShadow=false;
  return mm;
}
function circle(p,m,x,y,z,r) {
  const a=mesh(p,new T.CircleGeometry(r,96),m,x,y,z);
  a.castShadow=false;
  return a;
}
function pipe(p,m,pts,r,n=24,k=10){
  const path=new T.CatmullRomCurve3(pts.map(a=>v3(...a)));
  return mesh(p,new T.TubeGeometry(path,n,r,k,false),m);
}
function between(p,m,a,b,r,bevel){
  const start=v3(...a),end=v3(...b);
  const d=end.clone().sub(start),center=start.add(end).multiplyScalar(.5);
  const obj=disk(p,m,...center.toArray(),r,d.length(),bevel,32);
  obj.rotation.set(0,0,0);
  obj.quaternion.setFromUnitVectors(v3(0,0,1),d.normalize());
  return obj;
}
function slot(p,m,x,y,z,w,h,d,r){
  const shape=new T.Shape();
  const x0=-w/2,x1=w/2,y0=-h/2,y1=h/2;
  shape.moveTo(x0+r,y0);shape.lineTo(x1-r,y0);shape.quadraticCurveTo(x1,y0,x1,y0+r);
  shape.lineTo(x1,y1-r);shape.quadraticCurveTo(x1,y1,x1-r,y1);
  shape.lineTo(x0+r,y1);shape.quadraticCurveTo(x0,y1,x0,y1-r);
  shape.lineTo(x0,y0+r);shape.quadraticCurveTo(x0,y0,x0+r,y0);
  const geom=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,curveSegments:6});
  return mesh(p,geom,m,x,y,z-d*.5);
}
function colorMaterial(name,color,metalness,roughness,props={}) {
  const m=new T.MeshStandardMaterial({color,metalness,roughness,...props});
  m.name=name;
  return m;
}
function generateMaterials(makeCanvas) {
  const p={
    porcelain:colorMaterial('Ceramic • outer','#e6e7e2',.19,.28),
    snow:colorMaterial('Coated white','#faf9f6',.16,.32),
    oyster:colorMaterial('Ceramic • shade','#c1c5c6',.34,.35),
    fine:colorMaterial('Machine grey','#969fa3',.44,.32),
    pewter:colorMaterial('Nickel','#a2abaf',.83,.23),
    steel:colorMaterial('Polished steel','#dee1dd',.94,.19),
    chrome:colorMaterial('Chrome lip','#e0ecf2',.98,.112),
    oxide:colorMaterial('Anodised alloy','#454b51',.78,.32),
    gray:colorMaterial('Anodised black','#262b30',.68,.27),
    carbon:colorMaterial('Carbon black','#13171c',.31,.35),
    mill:colorMaterial('Milled alloy','#34393c',.70,.26),
    band:colorMaterial('Rubber','#111619',.05,.53),
    abyss:colorMaterial('Internal baffle','#04060a',.08,.68),
    cable:colorMaterial('Silicone','#1a1d22',.28,.29),
    orange:colorMaterial('Anodised vermilion','#ff5111',.33,.27),
    bright:colorMaterial('International orange','#ff4c0a',.15,.25),
    cool:colorMaterial('Glass rim','#1b3544',.86,.18),
    halo:colorMaterial('Indicator • orange','#ff5d0c',.11,.22,{emissive:'#ff3300',emissiveIntensity:2.45}),
    green:colorMaterial('Emitter • mint','#a9fef5',.01,.24,{emissive:'#a9ffff',emissiveIntensity:3.8}),
    led:colorMaterial('Emitter • warm','#ffc89c',.14,.25,{emissive:'#ff7126',emissiveIntensity:3.8}),
    glass:colorMaterial('Optical glass','#111923',.52,.087)
  };
  function draw(name,w,h,fn,glow=false) {
    const canvas=makeCanvas(w,h),ctx=canvas.getContext('2d');
    fn(ctx,w,h);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
    const mat=glow?new T.MeshBasicMaterial({map,toneMapped:false}):colorMaterial(name,'#ffffff',.21,.44,{map});
    mat.name=name;
    mat.transparent=false;
    mat.alphaTest=.3;
    mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-1;
    p[name]=mat;
    return mat;
  }
  const letter=(c,txt,x,y,size,color='#111519',weight=800)=>{
    c.fillStyle=color;c.font=weight+' '+size+'px Arial, sans-serif';c.fillText(txt,x,y);
  };
  draw('serial',1024,256,(c,w,h)=>{
    c.fillStyle='#14191c';c.fillRect(0,0,w,h);
    c.fillStyle='#ff5422';c.fillRect(28,28,27,200);
    letter(c,'TERRY HANK',83,126,102,'#f8f7ee',900);
    letter(c,'ROBOTICS   /   MACHINE VISION',88,204,35,'#eaecea',700);
    for(let i=0;i<58;i++){c.fillStyle='#ffffff';c.fillRect(772+i*3.77,38,(i*17%5)*.7+1,112)}
    letter(c,'M.  T.  R.',778,212,32,'#edeeeb',700);
  });
  draw('mark',512,212,c=>{
    c.fillStyle='#101316';
    c.beginPath();c.moveTo(21,18);c.lineTo(245,18);c.lineTo(215,67);c.lineTo(151,67);
    c.lineTo(151,196);c.lineTo(88,196);c.lineTo(88,67);c.lineTo(21,67);c.fill();
    c.fillRect(242,18,63,178);c.fillRect(364,18,63,178);c.fillRect(290,82,90,51);
    c.fillStyle='#fc4a15';c.beginPath();c.arc(471,168,28,0,tau);c.fill();
  });
  draw('warnings',768,176,(c,w,h)=>{
    c.fillStyle='#f45717';c.fillRect(0,0,w,h);
    c.fillStyle='#191815';for(let i=-2;i<8;i++){c.save();c.translate(i*33,0);c.transform(1,0,-.4,1,0,0);c.fillRect(0,0,16,h);c.restore()}
    letter(c,'CAUTION',267,88,80);letter(c,'MOVING PARTS',268,144,38);
  });
  draw('opticalDial',1536,1536,c=>{
    c.translate(768,768);
    c.strokeStyle='#f2f2e6';c.fillStyle='#f9f6e8';
    for(let i=0;i<180;i++){
      c.save();c.rotate(i*tau/180);c.lineWidth=i%5===0?5:2.3;
      c.beginPath();c.moveTo(0,-751);c.lineTo(0,i%5?-732:-717);c.stroke();c.restore();
    }
    c.textAlign='center';c.textBaseline='middle';
    function labelOnRing(str,a,step,r,sz){
      c.font='bold '+sz+'px Arial, sans-serif';
      [...str].forEach((letter,i)=>{c.save();c.rotate(a+(i-(str.length-1)/2)*step);c.fillText(letter,0,-r);c.restore()});
    }
    labelOnRing('M A C H I N E   V I S I O N',0,.045,685,33);
    labelOnRing('T E R R Y    H A N K',Math.PI,.05,685,34);
    labelOnRing('FOCUS',Math.PI*.5,.052,685,38);
    labelOnRing('RGB–D',-Math.PI*.5,.052,685,38);
    for(let i=0;i<4;i++){
      c.save();c.rotate(i*PI/2+PI/4);
      c.fillStyle=i===3?'#ff641a':'#c2cbd0';c.fillRect(-26,-694,52,10);c.restore();
    }
  });
  draw('iris',1024,1024,(c,w,h)=>{
    c.translate(w/2,h/2);
    const gradient=c.createRadialGradient(0,0,0,0,0,512);
    const colors=[[0,'#06080c'],[.24,'#09141d'],[.35,'#091321'],[.37,'#5b3228'],[.405,'#0e1d26'],[.52,'#132739'],[.58,'#405463'],[.615,'#0d1621'],[.685,'#193044'],[.75,'#1b2035'],[.80,'#101524'],[.886,'#090f16'],[.90,'#4a6371'],[.91,'#102334'],[1,'#030911']];
    colors.forEach(([offset,col])=>gradient.addColorStop(offset,col));c.fillStyle=gradient;c.fillRect(-512,-512,1024,1024);
    for(let i=0;i<9;i++){
      c.rotate(tau/9);
      c.beginPath();c.moveTo(0,-166);c.bezierCurveTo(149,-153,257,-110,296,-40);
      c.lineWidth=5;c.strokeStyle='rgba(6,10,21,.82)';c.stroke();
    }
    c.globalCompositeOperation='screen';
    function crescent(x,y,r,color,angle,width,span){
      c.save();c.rotate(angle);c.beginPath();c.arc(x,y,r,-span,span);
      c.lineWidth=width;c.strokeStyle=color;c.stroke();c.restore();
    }
    crescent(0,0,352,'rgba(55,214,229,.36)',-2.03,14,.58);
    crescent(0,0,370,'rgba(108,180,255,.56)',-2.07,4,.42);
    crescent(0,0,315,'rgba(255,112,37,.49)',.7,7,.54);
    crescent(0,0,229,'rgba(98,132,224,.32)',1.9,13,.85);
    crescent(0,0,177,'rgba(236,104,50,.52)',-2.04,3,.76);
    const sparkle=(x,y,r,s)=>{
      const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,s);g.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
    };
    sparkle(-120,-177,186,'rgba(70,156,218,.48)');sparkle(42,121,86,'rgba(32,126,198,.39)');
    sparkle(246,213,162,'rgba(253,102,32,.2)');sparkle(0,0,115,'rgba(40,75,122,.18)');
    sparkle(-58,-128,38,'rgba(111,239,238,.72)');
    c.fillStyle='rgba(225,246,255,.88)';c.beginPath();c.ellipse(-77,-131,25,13,-.61,0,tau);c.fill();
    c.fillStyle='rgba(112,162,241,.55)';c.beginPath();c.ellipse(40,91,14,10,-.51,0,tau);c.fill();
    c.save();c.rotate(-.53);c.fillStyle='rgba(186,219,231,.46)';c.fillRect(-168,-288,187,36);c.fillRect(30,-288,65,36);c.restore();
    c.globalCompositeOperation='source-over';
  },true);
  draw('sleeve',768,192,(c)=>{
    c.fillStyle='#eaebe9';
    letter(c,'MOTION   /   CONTROL',12,65,49,'#ffffff');
    for(let i=0;i<96;i++)c.fillRect(12+i*7,99,3+i%4,53);
  });
  draw('rotor',512,512,(c)=>{
    c.translate(256,256);
    for(let i=0;i<60;i++){c.fillStyle=i===0?'#ff4f16':'#d4d7d7';c.fillRect(-2.5,212,5,i%5===0?34:16);c.rotate(tau/60)}
  });
  draw('sensorGrid',512,512,(c,w,h)=>{
    c.fillStyle='#192328';c.fillRect(0,0,w,h);
    const grd=c.createLinearGradient(56,200,481,350);
    grd.addColorStop(0,'#aa7063');grd.addColorStop(.22,'#1ba1a2');grd.addColorStop(.64,'#4c44a5');grd.addColorStop(1,'#e5108c');
    c.fillStyle=grd;c.fillRect(85,143,342,225);
    for(let j=0;j<512;j+=5){
      c.fillStyle='rgba(6,13,10,.54)';c.fillRect(0,j,512,1);c.fillRect(j,0,1,512);
    }
    c.strokeStyle='#768584';c.lineWidth=4;c.strokeRect(80,138,352,235);
    for(let s=-1;s<=1;s+=2)for(let n=0;n<25;n++){
      c.fillStyle='#dfab56';c.fillRect(84+14*n,s===1?388:115,5,12);
    }
  },true);
  return p;
}
function fasten(p,M,x,y,z,r=.041,dark=false) {
  disk(p,M.abyss,x,y,z,r*1.22,.009,0,18);
  disk(p,dark?M.oxide:M.steel,x,y,z+.007,r,.015,.004,18);
  disk(p,M.abyss,x,y,z+.015,r*.44,.003,0,6);
}
function bolts(p,M,R,z,num,rad=.028,offset=0,dark=false) {
  for(let i=0;i<num;i++){
    const a=i*tau/num+offset;
    fasten(p,M,R*Math.cos(a),R*Math.sin(a),z,rad,dark);
  }
}
function ribs(p,m,r,z,n,w,d,depth=.018) {
  for(let i=0;i<n;i++) {
    const a=i*tau/n;
    box(p,m,Math.cos(a)*r,Math.sin(a)*r,z,depth,w,d).rotation.z=a;
  }
}
function profilePanel(parent,m,points,depth,bevel=0.03) {
  const outline=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  const g=new T.ExtrudeGeometry(outline,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:6});
  g.translate(0,0,-depth/2);
  return mesh(parent,g,m);
}
function frontPlate(p,M){
  box(p,M.carbon,0,0,.659,2.41,2.19,.325,.162,5);
  slot(p,M.gray,0,0,.838,2.30,2.066,.046,.326);
  slot(p,M.abyss,0,0,.865,2.213,1.98,.023,.317);
  slot(p,M.carbon,0,0,.878,2.186,1.954,.026,.314);
  for(const sign of [-1,1]){
    for(const v of [-1,1]){
      fasten(p,M,sign*.96,v*.831,.902,.044,true);
    }
  }
  for(let j=0;j<3;j++){
    disk(p,M.abyss,.919,.353-.115*j,.903,.052,.018,.005,28);
    disk(p,j===0?M.led:j===1?M.halo:M.oxide,.919,.353-.115*j,.918,.027,.018,.004,20);
  }
  slot(p,M.abyss,.918,-.295,.898,.144,.323,.027,.07);
  for(const y of [-.225,-.364]){
    disk(p,M.cool,.918,y,.915,.058,.025,.005,28);
    disk(p,M.glass,.918,y,.93,.043,.013,.004,22);
    disk(p,M.green,.907,y+.012,.939,.009,.002,0,10);
  }
  for(let j=0;j<8;j++)slot(p,M.abyss,-.989,-.29+j*.084,.912,.08,.031,.011,.012);
}
function optics(head,M,pivots){
  const outer=group(head,'Aperture housing',-.067,.006,.9);
  disk(outer,M.abyss,0,0,.011,.96,.105,.018);
  ring(outer,M.steel,0,0,.071,.938,.842,.048,.006);
  ring(outer,M.gray,0,0,.132,.919,.805,.108,.016);
  ribs(outer,M.oxide,.915,.137,100,.022,.068,.018);
  ring(outer,M.abyss,0,0,.187,.891,.736,.042);
  ring(outer,M.orange,0,0,.224,.911,.789,.074,.012);
  ring(outer,M.bright,0,0,.214,.916,.901,.019,.003);
  ring(outer,M.chrome,0,0,.264,.887,.817,.018,.003);
  const lens=group(outer,'Focus ring',0,0,.266);
  pivots.focus=lens;
  ring(lens,M.band,0,0,.084,.872,.653,.184,.022);
  ribs(lens,M.gray,.864,.098,128,.018,.133,.024);
  ring(lens,M.steel,0,0,.186,.849,.794,.024,.004);
  ring(lens,M.gray,0,0,.219,.843,.645,.064,.012);
  ring(lens,M.oxide,0,0,.254,.826,.677,.026,.004);
  ring(lens,M.carbon,0,0,.274,.826,.644,.028,.006);
  circle(lens,M.opticalDial,0,0,.291,.827);
  ring(lens,M.steel,0,0,.289,.712,.703,.01,.003);
  ring(lens,M.abyss,0,0,.283,.706,.641,.021,.005);
  for(let j=0;j<3;j++)ring(lens,M.mill,0,0,.298-j*.009,.704-j*.017,.692-j*.017,.008,.003);
  const sensor=group(outer,'Imaging element',0,0,.23);
  pivots.sensor=sensor;
  disk(sensor,M.abyss,0,0,-.028,.774,.049,.006);
  ring(sensor,M.orange,0,0,.005,.677,.601,.037,.004);
  circle(sensor,M.sensorGrid,0,0,.031,.625);
  for(let i=0;i<4;i++) {
    const a=i*.024;
    ring(sensor,i%2?M.gray:M.abyss,0,0,.092+a,.664-a*.6,.565-a*.6,.025,.003);
  }
  ring(sensor,M.cool,0,0,.168,.643,.511,.046,.005);
  const glass=group(outer,'Front element',0,0,.478);
  pivots.glass=glass;
  disk(glass,M.abyss,0,0,-.042,.646,.063,.006);
  ring(glass,M.chrome,0,0,.003,.651,.626,.021,.003);
  ring(glass,M.gray,0,0,.013,.628,.544,.024,.004);
  ring(glass,M.orange,0,0,.03,.614,.582,.036,.003);
  ring(glass,M.halo,0,0,.046,.608,.593,.011,.003);
  ring(glass,M.abyss,0,0,.024,.589,.513,.022);
  ring(glass,M.cool,0,0,.029,.565,.543,.016,.003);
  circle(glass,M.iris,0,0,.041,.553);
  const lensCoating=new T.MeshStandardMaterial({color:'#202e46',metalness:.8,roughness:.135,transparent:true,opacity:.22,depthWrite:false});
  lensCoating.name='Optical coating';
  const sphere=mesh(glass,new T.SphereGeometry(.545,56,22),lensCoating,0,0,.042);
  sphere.scale.z=.157;
  sphere.castShadow=false;
  const marker=group(outer,'Alignment dot',0,0,.09);
  disk(marker,M.orange,0,.953,.068,.023,.036,.003);
}
function joints(parent,M,accent=true){
  disk(parent,M.abyss,0,0,0,.548,.182,.024);
  ring(parent,M.oxide,0,0,.074,.525,.408,.132,.022);
  disk(parent,M.pewter,0,0,.145,.471,.046,.017);
  ring(parent,M.gray,0,0,.176,.477,.393,.063,.009);
  disk(parent,M.carbon,0,0,.208,.402,.088,.016);
  ring(parent,accent?M.bright:M.pewter,0,0,.213,.394,.307,.071,.01);
  disk(parent,M.mill,0,0,.236,.309,.068,.009);
  disk(parent,M.band,0,0,.276,.251,.024,.008);
  disk(parent,M.oxide,0,0,.286,.207,.016,.005);
  disk(parent,M.carbon,0,0,.291,.158,.032,.008);
  circle(parent,M.rotor,0,0,.273,.314);
  bolts(parent,M,.437,.21,8,.024,.39,true);
  fasten(parent,M,0,0,.308,.079,false);
}
function headShell(head,M,pivots) {
  const shell=group(head,'Vision enclosure');
  pivots.shell=shell;
  box(shell,M.carbon,0,0,-.08,2.403,2.217,1.861,.361,5);
  box(shell,M.porcelain,0,0,-.345,2.538,2.305,1.583,.365,6);
  // The casing is built from independent clamshells, separated by a gasket.
  const bezel=group(head,'Front clamshell');
  pivots.bezel=bezel;
  box(bezel,M.abyss,0,0,.323,2.514,2.291,.267,.131,5);
  box(bezel,M.snow,0,0,.522,2.546,2.312,.379,.164,6);
  frontPlate(bezel,M);
  const back=group(shell,'Rear cooling');
  box(back,M.oxide,0,0,-1.016,2.103,1.912,.461,.208,5);
  box(back,M.band,0,0,-1.199,1.861,1.649,.162,.079,4);
  for(let i=0;i<11;i++)box(back,M.oxide,0,-.632+i*.123,-1.301,1.54,.066,.155,.027,2);
  const cap=group(shell,'Service panel',0,1.143,-.291);
  cap.rotation.x=-half;
  slot(cap,M.fine,0,0,.002,1.694,.817,.02,.15);
  slot(cap,M.porcelain,0,0,.019,1.65,.77,.029,.123);
  for(let j=-5;j<=5;j++){
    slot(cap,M.oxide,.12*j,0,.041,.052,.406,.015,.025);
  }
  for(const i of [-1,1])fasten(cap,M,.741*i,0,.04,.035);
  for(const sign of [-1,1]){
    const side=group(shell,'Side cover',sign*1.269,.013,-.273);
    side.rotation.y=half*sign;
    slot(side,M.fine,0,.314,.002,.867,.899,.022,.137);
    slot(side,M.snow,0,.315,.018,.829,.859,.037,.115);
    plate(side,M.mark,0,.515,.045,.574,.237);
    for(let j=-3;j<=3;j++){
      slot(side,M.carbon,j*.094,.184,.041,.044,.275,.014,.019);
    }
    for(const sx of [-1,1]){
      for(const sy of [-1,1])fasten(side,M,.53*sx,.715*sy,.005,.033);
    }
    const pivot=group(side,'Tilt servo',.02,-.478,.082);
    pivot.scale.setScalar(.84);
    joints(pivot,M,true);
    const band=group(bezel,'Trim and ID',sign*1.271,.1,.53);
    band.rotation.y=half*sign;
    slot(band,M.bright,0,-.012,.002,.123,1.399,.015,.047);
    for(let j=0;j<3;j++)box(band,M.carbon,0,.526-j*.059,.014,.114,.025,.014).rotation.z=-.26;
  }
  for(const i of [-1,1]){
    const lensBevel=group(bezel,'Corner notch',i*1.145,.886,.658);
    lensBevel.rotation.z=-.8*i;
    box(lensBevel,M.oxide,0,0,0,.084,.206,.059,.018);
  }
  const antenna=group(shell,'Range marks',-.613,1.097,.06);
  box(antenna,M.oxide,0,.085,0,.366,.125,.197,.046);
  box(antenna,M.halo,0,.143,0,.235,.033,.093,.014);
}
function support(root,M){
  const bracket=group(root,'Neck bracket',.088,-.149,-.302);
  box(bracket,M.band,0,-.24,0,1.572,.55,1.284,.178);
  box(bracket,M.mill,0,-.42,0,1.752,.36,1.18,.14);
  for(let i=-2;i<=2;i++) {
    const shell=group(bracket,'Lower bellows',0,-.718+i*.100,.03);
    shell.rotation.x=-half;
    disk(shell,M.carbon,0,0,0,.605+(i+2)*.026,.17,.025);
    ring(shell,M.gray,0,0,-.039,.661+(i+2)*.024,.529,.058,.01);
  }
  const turn=group(bracket,'Collar',0,-1.011,.03);
  turn.rotation.x=-half;
  disk(turn,M.oxide,0,0,0,.73,.217,.034);
  disk(turn,M.orange,0,0,-.087,.736,.101,.014);
  disk(turn,M.carbon,0,0,-.194,.75,.142,.025);
  const axle=group(root,'Rotary neck',.52,-1.64,-.31);
  axle.rotation.y=.34;
  axle.rotation.z=-.29;
  const housing=group(axle,'Load bearing arm');
  profilePanel(housing,M.oxide,[[-.482,.284],[-.514,.035],[-.397,-.31],[.675,-1.784],[1.381,-1.363],[.428,.27],[.241,.378]],.756,.104);
  const cover=group(housing,'Arm protection',0,0,.49);
  const shield=[[-.361,-.243],[.256,-.083],[1.324,-1.252],[1.105,-1.673],[.709,-1.799],[.028,-1.11]];
  profilePanel(cover,M.oyster,shield,.18,.093);
  const edge=group(cover,'Arm trim',0,0,.118);
  profilePanel(edge,M.snow,[[-.276,-.237],[.138,-.303],[1.184,-1.325],[1.041,-1.551],[.794,-1.687],[.223,-1.122]],.048,.056);
  for(let i=0;i<8;i++){
    const f=i*.086;
    box(cover,M.carbon,.491+f*.697,-.937-f,.205,.255,.039,.038,.016,2).rotation.z=.585;
  }
  const hub=group(axle,'Bearing',0,0,.461);
  hub.scale.setScalar(1.178);
  joints(hub,M,true);
  const axis=group(axle,'Lower bearing',.983,-1.464,.48);
  axis.scale.setScalar(1.24);joints(axis,M,false);
  box(axle,M.carbon,-.364,-1.532,-.08,.441,2.678,.44,.09).rotation.z=.08;
  const link=group(root,'Industrial link',.314,-2.338,-.30);
  link.rotation.y=-.44;link.rotation.z=-.52;
  box(link,M.porcelain,0,0,0,.834,2.17,.883,.18);
  box(link,M.gray,0,-.1,.443,.689,1.364,.135,.065);
  const serial=group(link,'Information plate',0,.297,.522);
  plate(serial,M.serial,0,0,0,.619,.156);
  for(let i=0;i<6;i++)slot(link,M.abyss,0,.038-i*.081,.523,.562,.039,.024,.019);
  for(const d of [-1,1])fasten(link,M,.257*d,.511,.513,.024);
  const orangeCover=group(root,'Upper arm',1.40,-3.107,-.28);
  orangeCover.rotation.z=.296;
  box(orangeCover,M.gray,0,0,0,1.36,2.64,1.379,.32);
  box(orangeCover,M.bright,.061,-.07,.092,1.396,2.286,1.401,.298,4);
  box(orangeCover,M.band,.061,.36,.79,1.1,.14,.075,.033);
  plate(orangeCover,M.warnings,.043,-.08,.804,.8,.183);
  for(const j of [-1,1])fasten(orangeCover,M,.486*j,.576,.754,.034);
  const hydraulic=group(root,'Piston',-.295,-1.673,-.411);
  hydraulic.rotation.z=-.277;hydraulic.rotation.x=.07;
  between(hydraulic,M.chrome,[0,-.632,0],[0,.59,0],.114,.008);
  between(hydraulic,M.gray,[0,-1.92,0],[0,-.38,0],.178,.035);
  between(hydraulic,M.orange,[0,-.586,0],[0,-.501,0],.189,.013);
  between(hydraulic,M.gray,[0,.316,0],[0,.696,0],.154,.024);
  // The backs of the cables terminate behind the optical housing.
  pipe(root,M.abyss,[[.1,.42,-1.07],[.65,.3,-1.39],[1.61,.17,-1.17],[2.047,-.214,-.63],[2.103,-.795,.014],[1.964,-1.223,.30],[1.565,-1.893,.216],[1.434,-2.104,.086],[1.31,-2.419,-.04]],.118,49,18);
  pipe(root,M.cable,[[.38,.40,-1.38],[1.55,.03,-1.54],[1.962,-.428,-.939],[1.932,-1.076,-.18],[1.659,-1.524,.168],[1.441,-1.86,.201]],.060,42,12);
  pipe(root,M.orange,[[.368,.218,-1.474],[1.408,-.169,-1.637],[1.71,-.64,-1.163],[1.78,-1.163,-.36],[1.44,-1.617,.062],[1.33,-1.779,.151]],.048,36,10);
  pipe(root,M.cable,[[-.98,.124,-.326],[-1.254,-.49,-.403],[-1.13,-1.33,-.291],[-.643,-2.218,-.205],[-.44,-3.67,-.458]],.077,38,12);
  pipe(root,M.bright,[[-.919,-.057,-.551],[-1.065,-.507,-.552],[-.9,-1.39,-.492],[-.541,-2.49,-.412],[-.52,-3.54,-.41]],.034,30,9);
  for(let j=0;j<11;j++){
    const c=group(root,'Cable strain relief',1.50+.039*j,-1.974+.065*j,.145+.0154*j);
    c.rotation.z=-.53;c.rotation.x=.21;
    between(c,M.gray,[0,-.026,0],[0,.026,0],.161,.005);
  }
  const power=group(root,'Rear pivot',1.19,-1.812,-.641);
  power.rotation.y=half;disk(power,M.fine,0,0,0,.468,.703,.068);
}
function batch(parent){
  // Merge only rigid pieces of a single assembly, preserving moving groups.
  const pieces=new Map();
  for(const leaf of parent.children.slice()){
    if(!leaf.isMesh)continue;
    leaf.updateMatrix();
    let list=pieces.get(leaf.material);
    if(!list){list=[];pieces.set(leaf.material,list)}
    const original=leaf.geometry,geom=original.index?original.toNonIndexed():original;
    geom.applyMatrix4(leaf.matrix);list.push(geom);
    parent.remove(leaf);
    if(geom!==original)original.dispose();
  }
  for(const [mat,geoms] of pieces){
    const g=geoms.length===1?geoms[0]:mergeGeometries(geoms,false);
    const obj=mesh(parent,g,mat);
    obj.name=mat.name;
    obj.castShadow=!(mat.map||mat.transparent);
    if(geoms.length>1)for(const old of geoms)old.dispose();
  }
}
export function createOptics(makeCanvas){
  const M=generateMaterials(makeCanvas);
  const base=new T.Group(),rig=group(base,'Kinetic rig');
  const neck=group(rig,'Pan axis',.056,-.264,-.245);
  const head=group(neck,'Vision module',0,.94,.15);
  const pivots={base,rig,neck,head,M};
  support(rig,M);
  headShell(head,M,pivots);
  optics(head,M,pivots);
  const fixed=new Set([base,rig,neck,head,pivots.bezel,pivots.shell,pivots.focus,pivots.sensor,pivots.glass,pivots.focus.parent]);
  function unite(parent){
    for(const n of parent.children.slice()){
      if(n.isMesh)continue;
      unite(n);
      if(fixed.has(n))continue;
      n.updateMatrix();
      for(const child of n.children.slice()){
        child.applyMatrix4(n.matrix);parent.add(child);
      }
      parent.remove(n);
    }
    if(fixed.has(parent))batch(parent);
  }
  unite(base);
  const defaults={};
  for(const [k,o] of Object.entries(pivots)){
    if(o.isObject3D)defaults[k]=o.position.clone();
  }
  function pose({yaw=0,pitch=0,roll=0,split=0,focal=0,phase=0}={}){
    rig.rotation.set(.022,-.141+yaw*.39,.067+roll*.055,'YXZ');
    neck.rotation.set(.083+pitch*.48,-.425+yaw*.61-.415*split,-.328+roll*.087,'YXZ');
    head.rotation.x=.065+pitch*.36;
    head.rotation.z=.067-Math.sin(phase)*.014;
    const offsets={shell:-.398,bezel:.124,focus:1.175,glass:2.107,sensor:.48};
    for(const key of Object.keys(offsets))pivots[key].position.z=defaults[key].z+offsets[key]*split;
    pivots.focus.rotation.z=focal*.38+split*-.575;
    pivots.glass.rotation.z=-focal*.13;
    rig.position.x=-.081+split*.718;
    rig.position.y=-.16+split*.137;
    rig.scale.setScalar(1-.244*split);
    base.updateMatrixWorld(true);
  }
  pose();
  return {...pivots,pose};
}
export function makeCamera() {
  const camera=new T.PerspectiveCamera(32.5,1,.06,64);
  camera.position.set(0,.61,9.38);
  camera.lookAt(0,-.15,0);
  camera.updateMatrixWorld();
  return camera;
}
