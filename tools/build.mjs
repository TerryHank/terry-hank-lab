import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdir,writeFile } from 'node:fs/promises';
const load=createRequire(import.meta.url);
const project=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const {build}=load('esbuild');
await mkdir(resolve(project,'assets/lib'),{recursive:true});
for(const [entry,file] of [['viewer','optics'],['carrier-view','carrier'],['showroom','showroom']]){
  const result=await build({
    entryPoints:[resolve(project,'src/'+entry+'.mjs')],
    nodePaths:[resolve(dirname(load.resolve('three')),'../..')],
    bundle:true,minify:true,target:['es2020'],platform:'browser',
    format:'iife',sourcemap:false,legalComments:'inline',write:false,
    outfile:resolve(project,'assets/lib/'+file+'.js'),
    logLevel:'info',
  });
  // Shader text is embedded as template strings. Keep the generated file LF-clean.
  const output=result.outputFiles[0];
  await writeFile(output.path,output.text.replace(/[ \t]+$/gm,''),'utf8');
}
await import('./sample.mjs');
await import('./atlas.mjs');
