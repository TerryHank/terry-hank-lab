// Original concept studies for the second collection. Geometry is shared by the
// browser viewer and the offline still renderer. No measured CAD parts are used.
export function buildStudy(id,kit){
 const {T,root,node,box,bar,part,disc,hoop,sphere,cable,lens,chip,board,fastener,
   ivory,silver,dark,black,ink,orange,gold,mint,teal,blue,red,amber,led,white}=kit;
 const pi=Math.PI,half=pi/2,tau=pi*2;
 const at=(x,y,z)=>node(root,x,y,z);
 const base=(w,d,m=dark)=>{box(root,m,0,0,0,w,.23,d,.074);box(root,black,0,-.14,0,w-.12,.095,d-.12,.045)};
 function human(p,scale=1,bones=false){
   p.scale.setScalar(scale);
   const arm=bones?.045:.083;
   const skin=bones?mint:ivory;
   const a=[[0,1.76,0],[0,1.48,0],[0,.92,0],[-.26,1.43,0],[-.51,1.22,.042],[-.68,1.48,.078],[.26,1.43,0],[.44,1.19,-.085],[.66,.993,.04],[-.12,.89,0],[-.22,.54,.157],[-.31,.132,.32],[.12,.89,0],[.22,.46,-.06],[.23,.111,-.27]];
   sphere(p,skin,...a[0],.165);
   if(!bones)box(p,orange,0,1.208,0,.486,.6,.307,.12);
   for(const [j,k] of [[0,1],[1,2],[1,3],[3,4],[4,5],[1,6],[6,7],[7,8],[2,9],[9,10],[10,11],[2,12],[12,13],[13,14]]){
     bar(p,skin,a[j],a[k],j===1&&k===2?.073:arm);
     sphere(p,bones?orange:skin,...a[k],arm*1.25);
   }
   for(const j of [11,14])box(p,black,a[j][0],.079,a[j][2]+.054,.183,.144,.292,.047);
 }
 function station(x,z){
   const p=at(x,.116,z);
   disc(p,black,0,.064,0,.212,.125,'y');
   disc(p,orange,0,.16,0,.18,.086,'y');
   disc(p,silver,0,.606,0,.042,.97,'y');
   box(p,ivory,0,1.067,0,.263,.369,.192,.064);
   box(p,dark,0,1.067,.097,.208,.271,.027);
   disc(p,led,0,1.122,.121,.047,.029);
   bar(p,black,[0,1.223,0],[0,1.42,0],.021);
   for(let i=0;i<2;i++)hoop(p,mint,0,1.33,0,.216+.089*i,.012,'y');
 }
 function radarRoom(){
   base(6,4);
   box(root,teal,0,.125,0,5.93,.044,3.93,.022);
   for(let x=-2.5;x<=2.5;x+=.5)bar(root,silver,[x,.151,-1.94],[x,.151,1.94],.006);
   for(let z=-1.5;z<=1.5;z+=.5)bar(root,silver,[-2.94,.151,z],[2.94,.151,z],.006);
   for(const z of [-1.82,1.82])for(const x of [-2.81,0,2.81])station(x,z);
   for(const a of [-2.81,0,2.81])for(const b of [-2.81,0,2.81])bar(root,a===-b?amber:led,[a,1.19,-1.82],[b,1.19,1.82],a===-b?.014:.006);
   human(at(.35,.176,-.09),1.08);
   for(let i=0;i<3;i++)hoop(root,i?mint:orange,.35,.174,-.09,.562+i*.15,.022,'y');
   for(const x of [-2.86,2.86])box(root,ivory,x,.344,0,.163,.43,3.21,.044);
 }
 function monitor(p,w=3.8,h=2.43){
   box(p,silver,0,0,0,w,h,.31,.12);box(p,ink,0,0,.132,w-.092,h-.093,.1,.041);
   box(p,dark,0,-h*.54,-.09,.39,.88,.21,.044);
   box(p,silver,0,-h*.71,0,1.44,.125,.85,.06);
   for(let j=0;j<3;j++)disc(p,[red,gold,mint][j],-w/2+.208+.158*j,h/2-.194,.195,.045,.02);
 }
 function graphic(mode){
   monitor(at(0,0,0));
   if(mode==='body'){human(at(0,-.92,.428),.946,true);for(const k of [-1,1])for(let i=0;i<6;i++)box(root,k>0?led:silver,k*1.33,.72-.28*i,.197,.46-.055*(i%3),.057,.021);return}
   if(mode==='notch'||mode==='graph'){
     const pts=[[-1.4,.34,.28],[-.48,.69,.28],[-.48,.045,.28],[-.48,-.671,.28],[.6,.47,.28],[.6,-.492,.28],[1.36,0,.28]];
     for(const [a,b] of [[0,1],[0,2],[0,3],[2,4],[1,4],[2,5],[3,5],[5,6],[4,6]])bar(root,silver,pts[a],pts[b],.023);
     for(const [i,v] of pts.entries()){
       if(mode==='graph')sphere(root,[mint,orange,ivory][i%3],...v,.188);
       else box(root,[orange,teal,ivory][i%3],...v,.49,.313,.179,.052);
     }
     if(mode==='notch'){
       box(root,black,0,1.331,0,2.149,.359,.403,.078);
       for(const x of [-.82,.82])lens(root,x,1.324,.201,.119);
     }
     return;
   }
   if(mode==='letters'){
     for(const x of [-1.11,1.11])for(const y of [-.874,.894])box(root,led,x,y,.235,.098,.098,.074);
     for(const x of [-1.11,1.11])bar(root,silver,[x,-.872,.226],[x,.895,.226],.018);
     for(const y of [-.874,.894])bar(root,silver,[-1.11,y,.226],[1.11,y,.226],.018);
     box(root,orange,0,.55,.269,1.283,.202,.112);box(root,orange,0,-.031,.269,.21,1.191,.112);
     box(root,ivory,0,-.606,.269,.67,.129,.112);return;
   }
   if(mode==='foxglove'||mode==='localai'){
     for(let j=0;j<2;j++)for(let k=0;k<18;k++){
       const h=.2+Math.abs(Math.sin(.625*k+2*j))*.49;
       box(root,j===1?orange:mint,-1.51+.178*k,.076-.93*j+h*.5,.212,.1,h,.054,.018);
     }
     if(mode==='foxglove'){
       box(root,dark,-.968,-1.47,1.035,1.191,.223,.868,.077);
       bar(root,silver,[-.964,-1.356,1.013],[-.89,-.755,1.258],.064);
       sphere(root,orange,-.89,-.755,1.258,.186);
     }else chip(root,.985,-.811,.673,.683);
     return;
   }
   if(mode==='pixops'){
     for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
       const c=[teal,orange,teal,blue,dark][(i*5+j*3+50)%5];
       box(root,c,i*.457,j*.386-.054,.222,.38,.288,.087,.035);
       box(root,ivory,i*.457,j*.386-.054,.277,.16,.044,.03);
     }
     return;
   }
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){
     box(root,[mint,ivory,orange][(i+j)%3],(i-1)*1.097,.562-j*.616,.228,.94,.487,.096,.044);
     for(let a=0;a<2;a++)box(root,dark,(i-1)*1.097,.639-j*.616-a*.151,.292,.665-.18*a,.048,.03);
   }
 }
 function pack(){
   base(5,2.52);
   for(let i=0;i<12;i++)disc(root,silver,-2.266+i*.246,.29,.29,.109,1.42,'z');
   for(let i=0;i<3;i++)box(root,ivory,-2+i*.817,.558,.292,.689,.305,.836,.056);
   for(const k of [-1,1]){
     box(root,gold,1.511+k*.846,.64,0,.055,1.03,1.898);
     box(root,gold,1.511,.64,k*.922,1.65,1.03,.051);
     bar(root,orange,[k*2.22,.157,-.984],[k*2.22,2.722,-.984],.117);
   }
   for(const x of [1.12,1.91])for(const z of [-.46,.46])box(root,ivory,x,1.085,z,.72,.324,.802,.058);
   box(root,dark,0,2.687,-.93,4.866,.26,.326,.073);
   box(root,orange,-.486,2.545,-.48,.44,.492,1.61,.066);
   bar(root,dark,[-.485,2.33,.219],[-.485,1.854,.219],.093);
   box(root,orange,-.486,1.794,.226,1.045,.151,.56,.037);
   box(root,ivory,-.486,1.499,.226,.7,.336,.827,.039);
   for(const x of [-.901,-.071])box(root,dark,x,1.53,.226,.124,.479,.342,.018);
 }
 function jointArm(){
   disc(root,dark,-1.12,.216,0,.79,.432,'y');
   const pts=[[-1.12,.556,0],[-1.22,1.19,0],[-1.99,2.829,0],[.16,3.344,0],[1.325,2.817,0],[1.341,2.138,0]];
   for(const [i,p] of pts.entries()){
     const [x,y]=p,r=.36-i*.027;
     if(i)bar(root,ivory,p,pts[i-1],r*.86);
     disc(root,i%2?dark:orange,x,y,0,r,r*2);
     disc(root,silver,x,y,r,r*.754,.055);disc(root,black,x,y,r+.04,r*.451,.05);
   }
   for(const x of [1.205,1.481])box(root,dark,x,1.746,0,.092,.457,.207,.029);
   cable(root,dark,[[-1.44,.719,0],[-2.437,2.943,0],[-.145,3.689,0],[1.284,3.059,0]],.045);
 }
 function cart(mode){
   base(3.31,2.19,ivory);
   for(const x of [-1.11,1.11])for(const z of [-1.08,1.08]){
     disc(root,black,x,-.191,z,.457,.328);disc(root,silver,x,-.191,z+Math.sign(z)*.174,.326,.037);disc(root,orange,x,-.191,z+Math.sign(z)*.204,.189,.044);
   }
   if(mode==='cart'){
     for(const k of [-1,1])for(const z of [-.828,.828])bar(root,silver,[k*1.266,.121,z],[k*1.266,2.342,z],.065);
     for(let n=0;n<2;n++){
       box(root,n?teal:dark,0,1.052+n*1.21,0,3.04,.132,2.044,.058);
       box(root,ivory,0,1.143+n*1.21,0,2.738,.061,1.74,.028);
     }
     disc(root,silver,.64,2.47,0,.543,.142,'y');disc(root,orange,-.65,2.626,0,.25,.52,'y');return;
   }
   box(root,dark,0,.43,0,2.741,.608,1.837,.122);
   box(root,orange,0,.681,0,2.66,.127,1.962,.039);
   if(mode==='follow'){human(at(2.761,-.626,-.093),1.282);for(const i of [1,2,3])hoop(root,led,1.347+i*.211,1.05,0,.129+.123*i,.018,'x')}
   for(let i=0;i<3;i++)disc(root,[silver,ink,mint][i],0,.861+.18*i,0,.444,.182,'y');
   for(const i of [-1,1]){lens(root,i*.666,.415,.961,.138);disc(root,white,i*1.078,.38,.948,.066,.077)}
   if(mode==='fleet')for(let i=1;i<4;i++)hoop(root,mint,0,1.394,0,.582+i*.51,.017,'y');
 }
 function signals(mode){
   if(mode==='prism'){
     box(root,ivory,0,0,0,3.66,2.28,1.139,.22);box(root,dark,0,0,.484,3.59,2.19,.379,.168);
     lens(root,.415,.028,.655,1.029);box(root,black,-1.261,0,.643,.729,2.194,.721,.218);
     disc(root,orange,-1.19,1.189,.384,.21,.182,'y');
     box(root,silver,.29,1.193,-.059,1.118,.311,.669,.075);return;
   }
   box(root,dark,0,0,0,4.091,1.21,1.075,.214);
   box(root,ink,0,0,.517,3.914,1.087,.244,.107);
   box(root,silver,0,-.712,0,1.5,.396,.786,.094);
   box(root,black,0,-.971,0,2.54,.194,1.442,.081);
   if(mode==='uvc'){
     lens(root,0,0,.625,.502);
     for(const x of [-1.44,1.44])for(let k=0;k<5;k++)box(root,orange,x-.318+.159*k,.061,.655,.041,.48,.049);
     cable(root,black,[[1.98,0,0],[2.63,0,-.193],[2.892,-.633,.463],[2.01,-1.017,1.064]],.072);
     box(root,teal,1.82,-.979,1.086,.65,.313,.357,.054);return;
   }
   for(const x of [-1.21,1.21])lens(root,x,0,.617,mode==='leap'?.335:.429);
   for(let n=-2;n<=2;n++)disc(root,mode==='leap'?red:led,n*.208,0,.67,.055,.063);
   if(mode==='visualimu')chip(root,.19,1.054,0,.744);
   if(mode==='palm'){
     const p=at(1.373,.827,1.447);
     box(p,ivory,0,0,0,1.171,1.142,.352,.162);
     for(let k=0;k<4;k++){bar(p,orange,[k*.276-.409,.502,0],[k*.364-.583,1.41+.25*Math.sin(k),0],.102);sphere(p,silver,k*.276-.409,.502,0,.123)}
     bar(p,orange,[-.461,-.037,0],[-1.07,.614,0],.146);
   }
 }
 function gauge(){
   box(root,silver,0,0,0,4.26,2.69,.382,.18);
   box(root,dark,0,0,.171,4.149,2.57,.205,.097);
   box(root,ink,0,0,.267,3.872,2.326,.12,.059);
   hoop(root,silver,-.455,0,.338,.948,.027,'z',tau);
   for(let i=0;i<=30;i++){
     const a=pi*(1.27-i*1.54/30),r=i%5?.818:.743;
     bar(root,i>22?amber:ivory,[-.455+r*Math.cos(a),r*Math.sin(a),.35],[-.455+.898*Math.cos(a),.898*Math.sin(a),.35],.019);
   }
   bar(root,orange,[-.455,0,.36],[.061,.459,.36],.043);disc(root,dark,-.455,0,.402,.115,.046);
   for(let k=0;k<4;k++){box(root,k===3?orange:mint,1.03,.625-k*.412,.361,.862,.158,.05,.022);box(root,ivory,1.58,.627-k*.412,.361,.11,.157,.046)}
   for(const x of [-1.958,1.958])for(const y of [-1.157,1.157])fastener(root,x,y,.273);
   for(let j=-2;j<=2;j++)bar(root,dark,[1.48+j*.117,-1.201,-.06],[1.48+j*.117,-1.67,-.06],.05);
 }
 function boardKit(mode){
   const q=at(0,0,0);q.rotation.z=mode==='teaching'?-1.28:.095;
   board(q);
   for(const k of [-1,1]){
     box(q,black,.867*k,0,.111,.139,3.226,.093,.02);
     for(let n=-9;n<=9;n++)box(q,gold,.863*k,n*.162,.161,.056,.062,.382);
   }
   if(mode==='teaching'){
     box(q,silver,0,1.699,.284,.72,.492,.401,.065);box(q,black,0,1.94,.285,.626,.026,.296);
     for(let j=0;j<3;j++)disc(q,[amber,led,red][j],-.434+.412*j,-1.349,.232,.095,.118);
     chip(q,0,-.006,1.09,.89);
   }else{
     const m=at(1.867,.1,-.566);m.rotation.z=-.12;
     box(m,blue,0,0,0,1.457,2.461,.133,.064);
     for(let k=0;k<4;k++)box(m,silver,0,0,.081,1.216-.131*k,1.882-.131*k,.04).scale.z=1+k*.39;
     for(let i=0;i<3;i++)hoop(m,i===1?amber:gold,0,0,.143,.453-i*.096,.025);
     for(let i=0;i<4;i++)cable(root,[red,black,gold,teal][i],[[.84,-1.228+.167*i,.316],[1.16,-1.93+.113*i,.55],[1.73+i*.113,-1.5,.163],[1.849+i*.114,-.848,-.34]],.035);
   }
 }
 function handset(){
   const p=at(0,0,0);p.rotation.z=-.22;
   box(p,silver,0,0,0,2.153,4.12,.292,.143);box(p,black,0,0,.121,2.088,4.052,.154,.077);
   box(p,ink,0,0,.199,1.937,3.746,.039,.018);
   box(p,silver,0,1.79,.221,.401,.053,.043,.018);
   for(let i=0;i<4;i++)box(p,[teal,blue,mint,orange][i],-.615+i*.41,-1.395,.242,.315,.316,.057,.028);
   for(let j=0;j<3;j++)hoop(p,j===1?orange:led,0,.239,.259,.659-.141*j,.029,'z',pi*1.6).rotation.z=j*1.5;
   box(p,orange,1.081,.57,0,.049,.612,.091);
   disc(p,black,-.686,1.385,-.141,.229,.098);disc(p,black,-.686,.861,-.141,.229,.098);
 }
 function racks(mode){
   const count=mode==='engineering'?4:mode==='colab'?2:3;
   for(let i=0;i<count;i++){
     const p=at((i-(count-1)/2)*1.388,0,0);
     const height=(mode==='engineering'?.56*i:i%2*.467)+1.7;
     box(p,[dark,ivory,teal,silver][i],0,height/2,0,1.219,height,1.33,.127);
     box(p,ink,0,height/2,.661,1.068,height-.204,.041,.019);
     for(let j=0;j<Math.floor((height-.17)/.312);j++){
       box(p,dark,0,.237+j*.311,.711,.94,.254,.081,.034);
       disc(p,j%3?led:amber,.34,.237+j*.311,.764,.043,.044);
       for(let k=0;k<6;k++)box(p,silver,-.387+k*.099,.239+j*.311,.759,.038,.102,.017);
     }
     if(mode==='disk')for(let j=0;j<3;j++)disc(p,[silver,ink,mint][j],0,height+.053+.082*j,0,.469,.075,'y');
     if(i<count-1)cable(root,i%2?mint:orange,[[p.position.x,.239,.763],[p.position.x+.42,.094,1.409],[p.position.x+1,.115,1.349],[p.position.x+1.388,.239,.763]],.046);
   }
   if(mode==='colab'){
     for(const [x,y,r] of [[-1,3.12,.508],[-.491,3.492,.551],[.167,3.54,.74],[.88,3.181,.532]])sphere(root,ivory,x,y,0,r);
     box(root,ivory,-.018,3.041,0,2.218,.841,.897,.342);
     for(let k=0;k<4;k++)bar(root,orange,[0,2.356+k*.235,1],[0,2.502+k*.235,1],.064);
   }
 }
 function folios(){
   for(let n=0;n<3;n++){
     const p=at((n-1)*.761,(n-1)*.197,(n-1)*.481);p.rotation.z=.15*(n-1);
     box(p,[teal,orange,ivory][n],0,0,0,2.42,3.104,.136,.065);
     for(let k=0;k<8;k++)box(p,k===0?orange:dark,-.17+k%2*.122,1.123-k*.306,.084,1.527+k%2*.238,k===0?.158:.048,.021);
     if(n===2)for(let i=0;i<4;i++)box(p,teal,-.411+i*.203,-.823,.117,.166,.253+.154*i,.094);
   }
 }
 function fan(){
   box(root,black,0,0,0,3.464,3.464,.582,.211);
   for(const j of [-1,1])for(const k of [-1,1])fastener(root,j*1.501,k*1.501,.295,.106);
   hoop(root,silver,0,0,.338,1.501,.083);hoop(root,amber,0,0,.357,1.414,.034);
   for(let i=0;i<9;i++){
     const q=at(0,0,.344);q.rotation.z=i*tau/9;
     const blade=new T.Shape();blade.moveTo(.21,.068);blade.quadraticCurveTo(.739,-.511,1.341,-.325);blade.lineTo(1.256,.184);blade.quadraticCurveTo(.746,.113,.238,.42);blade.closePath();
     part(q,new T.ExtrudeGeometry(blade,{depth:.063,bevelEnabled:false,curveSegments:10}),dark,0,0,0).rotation.x=.221;
   }
   disc(root,silver,0,0,.441,.46,.193);disc(root,orange,0,0,.549,.386,.049);disc(root,black,0,0,.596,.25,.078);
   for(let k=0;k<4;k++)cable(root,k%2?orange:teal,[[1.726,.8+k*.168,.03],[2.03,.59+k*.15,.217],[2.14,-.883+k*.131,.248],[1.82,-1.335+k*.14,.047]],.044);
 }
 function capture(){
   disc(root,dark,0,0,0,1.759,.291,'y',64);
   disc(root,ivory,0,.186,0,1.679,.155,'y',64);
   part(root,new T.IcosahedronGeometry(.87,1),teal,0,1.185,0);
   for(let j=0;j<3;j++)hoop(root,j?gold:orange,0,1.211,0,1.095,.023).rotation.y=j*pi/3;
   for(let j=0;j<5;j++){
     const p=at(0,0,0);p.rotation.y=(j+.5)*tau/5;
     bar(p,dark,[0,.139,1.51],[0,.942,2.149],.056);
     box(p,dark,0,1.012,2.11,.648,.516,.426,.064);lens(p,0,1.031,2.28,.161);
   }
 }
 function bird(){
   const p=at(0,0,0);p.rotation.y=-.3;
   sphere(p,teal,0,.352,0,.93).scale.set(1,.912,1.184);
   sphere(p,mint,0,1.113,.429,.746);
   sphere(p,ivory,0,.449,.632,.686).scale.z=.84;
   part(p,new T.ConeGeometry(.235,.591,18),gold,0,1.034,1.305).rotation.x=half;
   for(const k of [-1,1]){
     sphere(p,ink,.354*k,1.297,1.076,.124);sphere(p,white,.383*k,1.337,1.171,.043);
     bar(p,orange,[.352*k,-.699,.013],[.352*k,-.302,.015],.055);
     sphere(p,orange,.352*k,-.718,.109,.144).scale.set(1.36,.61,1.72);
     for(let i=0;i<4;i++){
       const feather=sphere(p,[blue,teal,mint,ivory][i],(1.224-.074*i)*k,.782-i*.173,-.322,.403);
       feather.scale.set(2.49-.147*i,.442,.853);feather.rotation.z=k*(.73-.169*i);feather.rotation.y=k*.313;
     }
   }
 }
 function beads(mode){
   if(mode==='stock'){
     for(let i=0;i<3;i++){
       const x=(i-1)*1.289,h=1.329+i*.471;
       box(root,[orange,teal,blue][i],x,h/2,0,1.169,h,.687,.066);
       box(root,ivory,x,.847, .351,.992,.74,.043);
       hoop(root,[orange,teal,blue][i],x,.89,.435,.205,.081);
       box(root,dark,x,h-.118,.354,1.053,.056,.041);
     }
     return;
   }
   const p=at(0,0,0);p.rotation.x=-.677;p.rotation.z=.146;
   box(p,ivory,0,0,0,3.65,3.114,.166,.077);
   if(mode==='fit'){
     box(p,gold,-.075,-.833,.249,4.225,.55,.137,.066);
     for(let i=0;i<29;i++)box(p,ink,-2.044+.141*i,-.653,.341,.032,i%4?.169:.329,.05);
     for(let i=0;i<11;i++)for(let j=0;j<3;j++)disc(p,j%2?teal:orange,-1.473+i*.286,.013+j*.429,.154,.091,.17);
   }else for(let i=-7;i<=7;i++)for(let j=-6;j<=6;j++){
     const inside=i*i+(.9*j)**2<24;
     const mat=(inside&&j>0&&Math.abs(i)===2&&j===1)?black:inside?(j<=-1?gold:teal):silver;
     hoop(p,mat,i*.231,j*.224,.154,.081,.032);
   }
 }
 function printPhoto(){
   for(const i of [-1,0,1]){
     const p=at(i*.622,.291*i,-.32*Math.abs(i));p.rotation.z=-i*.283;
     box(p,ivory,0,0,0,2.292,2.872,.107,.05);box(p,i===0?blue:teal,0,.219,.067,2.024,2.133,.037);
     disc(p,ivory,0,.578,.101,.478,.063);
     box(p,ivory,0,-.457,.134,1.457,.724,.148,.061);box(p,orange,-.383,-1.118,.081,.974,.077,.029);
   }
 }
 function cattle(){
   const p=at(0,.08,0);p.rotation.y=-.568;
   box(p,ivory,0,1.39,0,2.453,1.19,1.077,.29);
   for(const k of [-1,1]){
     for(const i of [-1,1]){
       box(p,k===i?dark:ivory,i*.897,.556,k*.332,.269,1.125,.286,.108);
       box(p,dark,i*.897,.127,k*.332,.295,.252,.302,.071);
     }
     sphere(p,black,-.54,1.456,k*.472,.398).scale.set(1,.884,.32);
     sphere(p,black,.512,1.744,k*.415,.353).scale.set(1.27,.75,.451);
   }
   box(p,dark,1.368,1.787,0,.844,.768,.833,.197);
   box(p,gold,1.758,1.588,0,.468,.43,.771,.119);
   for(const k of [-1,1]){
     sphere(p,ivory,1.644,1.936,k*.342,.088);
     bar(p,gold,[1.312,2.027,k*.289],[1.253,2.326,k*.577],.074);
   }
   disc(root,black,0,-.111,0,2.014,.216,'y',64);
   hoop(root,led,0,.041,0,1.93,.034,'y');
 }
 switch(id){
   case 'radio':radarRoom();break;
   case 'packing':pack();break;
   case 'fleet':case 'follow':case 'cart':cart(id);break;
   case 'sixaxis':jointArm();break;
   case 'body':case 'notch':case 'graph':case 'foxglove':case 'localai':case 'letters':case 'agent':case 'pixops':graphic(id);break;
   case 'prism':case 'leap':case 'uvc':case 'visualimu':case 'palm':signals(id);break;
   case 'vesc':gauge();break;
   case 'teaching':case 'espclass':boardKit(id);break;
   case 'mi8':handset();break;
   case 'engineering':case 'disk':case 'colab':racks(id);break;
   case 'docsite':folios();break;
   case 'thermal':fan();break;
   case 'multiview':capture();break;
   case 'wing':bird();break;
   case 'pattern':case 'fit':case 'stock':beads(id);break;
   case 'photo':printPhoto();break;
   case 'cattle':cattle();break;
   default:throw Error('Unknown artifact '+id);
 }
}
