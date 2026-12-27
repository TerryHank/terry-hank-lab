// Bake visible samples of the actual vision head for the opening scroll sequence.
import {createRequire} from 'node:module';
import {writeFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
const load=createRequire(import.meta.url),root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const T=load('three');
const code=load('esbuild').buildSync({entryPoints:[resolve(root,'src/instrument.mjs')],platform:'node',format:'cjs',write:false,bundle:true,nodePaths:[resolve(dirname(load.resolve('three')),'../..')]}).outputFiles[0].text;
const p=new Proxy({},{get(_obj,k){if(k==='createRadialGradient'||k==='createLinearGradient')return ()=>({addColorStop(){}});return ()=>{}}});
const mod={exports:{}};
runInNewContext(code,{module:mod,exports:mod.exports,AbortController,TextDecoder,TextEncoder,URL,Blob,console});
const {base}=mod.exports.createOptics((width,height)=>({width,height,getContext:()=>p}));
const camera=mod.exports.makeCamera();
let seed=74267;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const grid=new Map();
const a=new T.Vector3(),b=a.clone(),c=a.clone(),u=a.clone(),v=a.clone(),q=a.clone(),n=a.clone();
base.traverse(o=>{
 if(!o.isMesh||o.material.transparent)return;
 const pos=o.geometry.attributes.position;
 const accent=/orange|vermilion|Indicator|warm/.test(o.material.name);
 const iris=o.material.name==='iris';
 const white=/white|Ceramic|Nickel|steel|Chrome/.test(o.material.name);
 for(let i=0;i<pos.count;i+=3){
   a.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);
   b.fromBufferAttribute(pos,i+1).applyMatrix4(o.matrixWorld);
   c.fromBufferAttribute(pos,i+2).applyMatrix4(o.matrixWorld);
   u.subVectors(b,a);v.subVectors(c,a);n.crossVectors(u,v);
   const area=n.length()*.5;
   if(area<1e-9)continue;
   n.normalize();
   if(n.z<-.31)continue;
   const num=Math.floor(area*5500+rand());
   for(let j=0;j<num;j++){
     const r=Math.sqrt(rand()),s=rand();
     q.copy(a).addScaledVector(u,r*(1-s)).addScaledVector(v,r*s);
     const z=q.z;q.project(camera);
     if(Math.max(Math.abs(q.x),Math.abs(q.y))>1)continue;
     const bin=Math.floor((q.x+1)*164)+Math.floor((q.y+1)*164)*330;
     if(grid.has(bin)&&grid.get(bin).z>=z)continue;
     const intensity=white?.9:iris?.72:accent?1:Math.min(.86,.31+.38*(1-Math.abs(n.z)));
     grid.set(bin,{x:q.x,y:-q.y,z,id:accent?2:iris?3:white?1:0,i:intensity*(.7+.3*rand())});
   }
 }
});
const arr=[...grid.values()];
for(let i=arr.length-1;i>0;i--){const k=Math.floor(rand()*(i+1));[arr[k],arr[i]]=[arr[i],arr[k]]}
const length=15360;
if(arr.length<length)throw Error('too few samples');
const data=Buffer.alloc(length*7);
for(const [i,r] of arr.slice(0,length).entries()){
 data.writeInt16LE(Math.round(r.x*32767),7*i);data.writeInt16LE(Math.round(r.y*32767),7*i+2);
 data.writeInt16LE(Math.round(r.z*5000),7*i+4);data[7*i+6]=r.id*64+Math.round(r.i*63);
}
writeFileSync(resolve(root,'data/cloud.js'),"'use strict';\nwindow.OpticalSamples='"+data.toString('base64')+"';\n");
console.log(length,'visible surface samples');
