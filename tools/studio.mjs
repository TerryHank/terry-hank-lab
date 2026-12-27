// Serialize the same batched mesh, camera and material values as the online viewer.
import {createRequire} from 'node:module';
import {writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
import {cases} from './catalog.mjs';
const load=createRequire(import.meta.url),root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const {buildSync}=load('esbuild');
const path=process.argv[2];
if(!path)throw Error('Specify a scratch directory');
mkdirSync(path,{recursive:true});
const result=buildSync({entryPoints:[resolve(root,'src/artifacts.mjs')],bundle:true,platform:'node',format:'esm',write:false,nodePaths:[resolve(dirname(load.resolve('three')),'../..')]});
const {rigFor}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
const moduleCode=buildSync({entryPoints:[resolve(root,'src/carrier.mjs')],bundle:true,platform:'node',format:'esm',write:false,nodePaths:[resolve(dirname(load.resolve('three')),'../..')]});
const {carrierSnapshot,carrierCamera,side}=await import('data:text/javascript;base64,'+Buffer.from(moduleCode.outputFiles[0].text).toString('base64'));
const names=process.argv.slice(3);
for(const id of (names.length?names:cases.map(c=>c.id))){
 if(!/^[a-z][a-z0-9-]+$/.test(id))throw Error('Invalid exhibit name');
 const detail=/^carrier(?:-(\d+))?$/.exec(id);
 const action=Boolean(detail?.[1]);
 const width=detail?(action?8.88:side):6;
 const {obj,camera}=detail?{obj:carrierSnapshot(action?Number(detail[1])/100:undefined,action),camera:carrierCamera(1,width)}:rigFor(id);
 const buffers=[];
 const parts=obj.children.map(({geometry,material:m})=>{
   const pos=geometry.attributes.position,norm=geometry.attributes.normal;
   if(!pos.count||pos.count%3||!pos.array.every(Number.isFinite)||!norm.array.every(Number.isFinite))throw Error(id);
   buffers.push(Buffer.from(pos.array.buffer),Buffer.from(norm.array.buffer));
   return [pos.count,m.color.toArray(),m.roughness,m.metalness,m.emissiveIntensity];
 });
 writeFileSync(resolve(path,id+'.bin'),Buffer.concat(buffers));
 writeFileSync(resolve(path,id+'.json'),JSON.stringify({parts,camera:camera.matrixWorld.elements,scale:obj.scale.x,width,square:!!detail}));
 console.log(id,parts.length,buffers.reduce((n,a)=>n+a.length,0)/72,'faces');
}
