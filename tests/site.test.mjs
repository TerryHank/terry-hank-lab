import {cases,groups} from '../tools/catalog.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync,statSync} from 'node:fs';
import {dirname,resolve,relative,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {runInNewContext} from 'node:vm';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=f=>readFileSync(resolve(root,f),'utf8');
const readBytes=f=>readFileSync(resolve(root,f));
const page=read('index.html'), css=read('style.css')+'\n'+read('voyage.css')+'\n'+read('atlas.css');
const require=createRequire(import.meta.url);
const {buildSync}=require('esbuild');
const links=[...page.matchAll(/\s(?:href|src|srcset|poster)="([^"]+)"/g)].map(m=>m[1]);
const tags=[...page.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
function local(ref){
  if(!ref||ref.includes('..')||ref.startsWith('/')||ref.includes('\\')||/^[a-z]+:/i.test(ref))return false;
  const file=resolve(root,ref);
  return file.startsWith(root+sep)&&existsSync(file)&&statSync(file).isFile();
}
function relativeFiles(dir){
  return readdirSync(dir,{withFileTypes:true}).flatMap(entry=>{
    if(['node_modules','.git','.cache'].includes(entry.name))return [];
    const p=resolve(dir,entry.name);
    return entry.isDirectory()?relativeFiles(p):[relative(root,p).split(sep).join('/')];
  });
}
test('Navigation, images, symbol IDs and local assets resolve',()=>{
  assert.equal(tags.length,new Set(tags).size);
  assert.ok(tags.length>50);
  for(const href of links){
    if(href.startsWith('#'))assert.ok(tags.includes(href.slice(1)),href);
    else if(/^https:/.test(href))assert.ok(['terryhank.github.io','github.com','gitee.com'].includes(new URL(href).hostname),href);
    else assert.ok(local(href.split('?')[0]),href);
  }
  for(const m of css.matchAll(/url\(["']?([^)"']+)/g))assert.ok(local(m[1]),m[1]);
  for(const bad of ['../outside.txt','/private','.env','https://invalid.invalid','assets/no-such-file.js'])assert.equal(local(bad),false);
  assert.ok(!links.some(s=>s.includes('127.0.0.1')));
});
test('All 45 poses and all scene images have their expected file signatures',()=>{
  const check=p=>{assert.ok(local(p));const b=readBytes(p);assert.equal(b.subarray(0,4).toString(),'RIFF');assert.equal(b.subarray(8,12).toString(),'WEBP');assert.ok(b.length>12000)};
  for(let j=-14;j<=14;j++){if(j!==0)check('assets/art/frames/y'+j+'.webp')}
  for(let j=1;j<=17;j++)check('assets/art/frames/x'+j+'.webp');
  for(const file of ['vision-cover','terrain','terrain-small','workshop'])check('assets/art/'+file+'.webp');
  assert.equal(readBytes('assets/art/social.jpg').readUInt16BE(0),0xffd8);
});
test('WebGL source compiles to the included local bundle',()=>{
  const rebuilt=buildSync({
    entryPoints:[resolve(root,'src/viewer.mjs')],write:false,bundle:true,platform:'browser',target:['es2020'],
    format:'iife',sourcemap:false,legalComments:'inline',minify:true,
    nodePaths:[resolve(dirname(require.resolve('three')),'../..')]
  });
  assert.equal(Buffer.compare(Buffer.from(rebuilt.outputFiles[0].text.replace(/[ \t]+$/gm,'')),readBytes('assets/lib/optics.js')),0);
});
test('Original 3D rig yields finite geometry across its full control range',()=>{
  const result=buildSync({
    entryPoints:[resolve(root,'src/instrument.mjs')],write:false,bundle:true,platform:'node',format:'cjs',
    nodePaths:[resolve(dirname(require.resolve('three')),'../..')]
  });
  const fakePen=new Proxy({},{
    get(_t,key){if(key==='createRadialGradient'||key==='createLinearGradient')return ()=>({addColorStop(){}});
      return ()=>{}}
  });
  const container={exports:{}};
  runInNewContext(result.outputFiles[0].text,{module:container,exports:container.exports,console,AbortController,TextDecoder,TextEncoder,URL,Blob},{timeout:10000});
  const obj=container.exports.createOptics((width,height)=>({width,height,getContext:()=>fakePen}));
  let surfaces=0,triangles=0;
  obj.base.traverse(m=>{
    if(!m.isMesh)return;
    surfaces++;
    const a=m.geometry.attributes.position;
    assert.ok(a.array.every(Number.isFinite));
    triangles+=a.count/3;
  });
  assert.ok(surfaces>35&&triangles>40000);
  const z=obj.glass.position.z;
  obj.pose({split:1,yaw:.5,pitch:.3});
  assert.ok(obj.glass.position.z>z+1);
  assert.ok(obj.focus.position.z<obj.glass.position.z);
  for(const split of [0,.2,.6,1])for(const yaw of [-1.15,.4,1.28])for(const pitch of [-.545,.52]){
    obj.pose({split,yaw,pitch});
    obj.base.traverse(m=>assert.ok(m.matrixWorld.elements.every(Number.isFinite)));
  }
  obj.pose({split:0,yaw:-.5});
  assert.equal(obj.glass.position.z,z);
});
test('Real speed observations keep commands and feedback distinct and chronological',()=>{
  const source=read('data/observations.js');
  const d=JSON.parse(source.slice(source.indexOf('{'),source.lastIndexOf('}')+1));
  assert.deepEqual(Object.keys(d),['machine']);
  for(const series of [d.machine.feedback,d.machine.cmd]){
    assert.ok(series.length>50);
    series.forEach(([t,v],i)=>{
      assert.ok(Number.isFinite(t)&&Number.isFinite(v)&&v>=0);
      if(i>0)assert.ok(t>=series[i-1][0]);
    });
  }
  assert.equal(Math.max(...d.machine.cmd.map(q=>q[1])),3);
  assert.equal(Math.max(...d.machine.feedback.map(q=>q[1])).toFixed(3),'0.296');
});
test('English subtitle timings, posters and playable media are paired',()=>{
  const seconds=s=>s.split(':').reduce((a,b)=>a*60+Number(b),0);
  for(let i=1;i<=3;i++){
    const film='assets/media/film-0'+i;
    const raw=readBytes(film+'.mp4');
    assert.equal(raw.toString('ascii',4,8),'ftyp');
    assert.ok(raw.indexOf('moov')<raw.indexOf('mdat'));
    assert.ok(raw.length>100000);
    assert.ok(local('assets/media/poster-0'+i+'.webp'));
    const subtitles=read(film+'.vtt').trim().split(/\n\n+/);
    assert.equal(subtitles.shift(),'WEBVTT');
    assert.ok(subtitles.length>=6);
    let last=0;
    for(const block of subtitles){
      const [span,...body]=block.split('\n');
      const [start,end]=span.split(' --> ').map(seconds);
      assert.ok(start>=last&&end>start&&end<=30,span);last=end;
      assert.ok(body.join('').trim().length>0);
    }
    assert.ok(last>29);
  }
});

test('RadioTwin claims and navigation stay connected to the simulation',()=>{
  const landing=read('atlas/radio.html'),experiment=read('src/experiments.js');
  for(const file of ['index.html','v1/index.html']){
    const html=read(file);
    assert.ok(html.includes('id="radiotwin"')&&html.includes('atlas/radio.html'));
    for(const [group] of groups)assert.ok(html.includes('set='+group+'&amp;view=grid'));
  }
  assert.match(landing,/没有验证实体基站/);
  assert.match(landing,/仿真/);
  assert.match(landing,/0\.344/);
  assert.match(experiment,/\[\.344,\.615\],\[\.832,2\.217\],\[1\.622,2\.073\]/);
  assert.match(experiment,/live\*\(live-1\)/);
  assert.doesNotMatch(experiment,/getUserMedia|navigator\.bluetooth|WebSocket|fetch\s*\(/);
});

test('Search covers Chinese aliases and avoids accidental substring matches',()=>{
  const env={window:{}};
  runInNewContext(read('src/find.js'),env);
  const {match}=env.window.ProjectFinder;
  const items=[...read('atlas/index.html').matchAll(/data-project="([^"]+)" data-keywords="([^"]+)"/g)];
  assert.equal(items.length,cases.length);
  const query=q=>items.filter(m=>match(m[2],q)).map(m=>m[1]);
  for(const term of ['人体定位','室内定位','WiFi','Wi-Fi CSI','wifi定位','ESP32 S3','RadioTwin','indoor localization'])assert.ok(query(term).includes('radio'),term);
  assert.ok(query('ROS 2').includes('fleet'));
  assert.deepEqual(query('ROS'),query('ros'));
  assert.equal(match('across projects','ros'),false);
  assert.equal(match('project','ect'),false);
  assert.deepEqual(query('___totallyUnknownTag___'),[]);
  assert.equal(query('').length,cases.length);
});
test('Public package contains no private runtime state or camera/microphone hooks',()=>{
  const ids=relativeFiles(root);
  const safe=n=>!/(^|\/)(?:\.env(?:\.|$)|cookies?|credentials?|secret|private|identity|node_modules)(?:\/|\.|$)|\.(?:key|pem|dat|csv|zip|wav|db|blend|log|map)$/i.test(n);
  for(const n of ids)assert.ok(safe(n),n);
  assert.ok(['.env','files/secret.txt','data/cookies.json','source.pem','test.dat'].every(k=>!safe(k)));
  const all=ids.filter(n=>/^(src|data)\//.test(n)||['index.html','style.css','voyage.css','atlas.css'].includes(n)||n.startsWith('atlas/')).map(read).join('\n');
  assert.doesNotMatch(all,/getUserMedia|mediaDevices|document\.cookie|sendBeacon\(|\b(?:[c-f]:[\\/]|localhost|127\.0\.0\.1|192\.168\.)|gh[pousr]_[A-Za-z0-9]{32}|github_pat_|GITEE_TOKEN|BEGIN (?:RSA )?PRIVATE KEY/i);
  assert.ok(page.includes('aria-pressed="false"'));
  assert.ok(page.includes('data-en='));
  assert.ok(css.includes('prefers-reduced-motion'));
});

test('Atlas links, story anchors and the reduced-motion reading path are present',()=>{
  assert.ok(links.includes('atlas/index.html'));
  assert.ok(read('v1/index.html').includes('../atlas/index.html?from=v1'));
  assert.doesNotMatch(page,/id="star-net"|id="atlas"/);
  assert.doesNotMatch(read('src/voyage.js'),/drawNet|star-net/);
  assert.ok(page.indexOf('class="greeting"')<page.indexOf('id="work"'));
  assert.ok(links.indexOf('data/cloud.js')>=0&&links.indexOf('data/cloud.js')<links.indexOf('src/voyage.js'));
  assert.match(css,/html\.still \.pin-scene[^{]*\{position:relative/);
  assert.match(css,/html\.still #flight[^{]*\{display:none/);
});

test('Carrier cloud has a valid 160 x 96 surface with four materials and depth',()=>{
  const scope={window:{}};
  runInNewContext(read('data/cloud.js'),scope);
  const samples=Buffer.from(scope.window.CarrierSamples,'base64');
  function inspect(buffer){
    assert.equal(buffer.length,160*96*7);
    const tones=new Set(),depths=new Set();
    for(let i=0;i<buffer.length;i+=7){
      assert.ok(Math.abs(buffer.readInt16LE(i))<=32767);
      assert.ok(Math.abs(buffer.readInt16LE(i+2))<=32767);
      depths.add(buffer.readInt16LE(i+4));
      tones.add(buffer[i+6]>>6);
    }
    assert.equal(tones.size,4);
    assert.ok(depths.size>100);
  }
  inspect(samples);
  assert.throws(()=>inspect(samples.subarray(1)),assert.AssertionError);
  assert.throws(()=>inspect(Buffer.alloc(samples.length)),assert.AssertionError);
});

test('The classic homepage resolves locally and keeps its own script and preview',()=>{
  const historic=read('v1/index.html');
  const doc=new URL('https://terryhank.github.io/terry-hank-lab/v1/');
  const route=new URL('../',doc);
  const refs=[...historic.matchAll(/\s(?:href|src|poster)="([^"]+)"/g)].map(m=>m[1]);
  const classicTags=new Set([...historic.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]));
  assert.ok(refs.includes('src/site.js')&&refs.includes('../style.css')&&refs.includes(doc.href));
  assert.ok(!refs.includes('../src/site.js')&&!refs.some(url=>url.includes('voyage.')));
  assert.ok(historic.includes(doc.href+'social.jpg')&&local('v1/social.jpg'));
  for(const ref of refs){
    if(ref.startsWith('#'))assert.ok(classicTags.has(ref.slice(1)),ref);
    else if(!ref.startsWith('https://')){
      const resolved=new URL(ref,doc);
      assert.ok(resolved.href.startsWith(route.href)&&local(resolved.pathname.slice(route.pathname.length)),ref);
    }
  }
  assert.ok(refs.includes('../src/carrier-player.js'));
  assert.ok(refs.includes('../assets/carrier/xiaoche2.webp'));
  const js=read('v1/src/site.js');
  for(const prefix of ['media/film-','media/poster-']){
    assert.ok(js.includes('../assets/'+prefix),prefix);
  }
});

test('Both editions include an accessible three-stage phone port with a public toolkit',()=>{
  const stages=source=>{
    const demo=source.match(/<article class="story flip" id="linux">([\s\S]*?)<\/article>/)?.[1]||'';
    assert.match(demo,/TerryHank\/nethunter-pro-skills"/);
    assert.match(demo,/Redmi K30 Ultra/);
    assert.match(demo,/手动逆向分析启动镜像/);
    const radios=[...demo.matchAll(/<input type="radio" name="port" value="(\w+)"( checked)?>/g)];
    assert.deepEqual(radios.map(m=>m[1]),['rom','kernel','boot']);
    assert.deepEqual(radios.filter(m=>m[2]).map(m=>m[1]),['boot']);
    const captions=demo.split('<div class="port-notes"')[1].split('</div>')[0];
    assert.equal((captions.match(/<p data-en="/g)||[]).length,radios.length);
    radios.forEach((m,i)=>assert.ok(css.includes('[value='+m[1]+']:checked) .port-notes p:nth-child('+(i+1)+')')));
    return demo;
  };
  assert.equal(stages(page),stages(read('v1/index.html')));
  assert.throws(()=>stages(page.replace('value="kernel"','value="boot"')),assert.AssertionError);
  const cards=[...page.matchAll(/<article class="story(?: flip)?"/g)].length;
  assert.equal(cards,4);
  assert.ok(css.includes('grid-row:1/'+(cards+1)+';'));
});

test('Every exhibit has a direct, bilingual page with working local links and a demo',()=>{
  const atlas=read('atlas/index.html'), sitemap=read('sitemap.xml');
  assert.equal(cases.length,54);
  assert.equal(new Set(cases.map(c=>c.id)).size,cases.length);
  assert.equal(groups.length,6);
  assert.ok(atlas.includes('<h1 id="case-title" aria-live="polite">'+cases[0].title[0]+'</h1>'));
  assert.ok(atlas.includes('id="browse"'));
  assert.deepEqual([...atlas.matchAll(/data-project="([^"]+)"/g)].map(a=>a[1]),cases.map(c=>c.id));
  const site=new URL('https://terryhank.github.io/terry-hank-lab/');
  const validate=(html,name)=>{
    const doc=new URL('atlas/'+name,site);
    assert.ok(sitemap.includes(doc.href));
    const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(ids.length,new Set(ids).size,name+' duplicate id');
    assert.doesNotMatch(html,/undefined|\\n<|islands\.webp/);
    for(const m of html.matchAll(/\s(?:src|href|poster)="([^"]+)"/g)){
      const ref=m[1];
      if(ref.startsWith('#'))assert.ok(ids.includes(ref.slice(1)),ref);
      else {
        const url=new URL(ref,doc);
        if(url.href.startsWith(site.href)){
          const file=url.pathname.slice(site.pathname.length);
          assert.ok(local(file),file);
          if(url.hash)assert.ok(read(file).includes('id="'+url.hash.slice(1)+'"'),ref);
        }else assert.ok(['github.com','gitee.com'].includes(url.host),ref);
      }
    }
  };
  validate(atlas,'index.html');
  assert.throws(()=>validate(atlas.replace('owl.html','missing.html'),'index.html'),assert.AssertionError);
  for(const c of cases){
    const name=c.id+'.html',s=read('atlas/'+name);
    validate(s,name);
    assert.ok(s.includes('data-case="'+c.id+'"'));
    assert.ok(s.includes('id="demo"'));
    assert.ok(s.includes('data-model="'+c.id+'"'));
    assert.ok(s.includes('../assets/lib/showroom.js'));
    assert.equal((s.match(/class="field-note"/g)||[]).length,3);
    for(const label of [c.title,c.summary,c.role,c.challenge,c.method,c.outcome,c.activity]){
      assert.ok(label.every(v=>s.includes(v.replaceAll('&','&amp;'))),name+' '+label[0]);
    }
    const demo=s.split('<div id="demo"')[1].split('<div class="notes">')[0];
    assert.match(demo,/<(?:button|input|video|canvas)\b/);
    if(c.study){
      assert.ok(s.includes('../src/experiments.js'));
      const code=read('src/experiments.js');
      assert.ok(code.includes("case '"+c.id+"':")||c.id==='radio',name);
    }
    const cover=readBytes('assets/atlas/'+c.id+'.webp');
    assert.equal(cover.subarray(8,12).toString(),'WEBP');
    assert.equal(cover.subarray(12,16).toString(),'VP8X');
    assert.equal(cover.readUIntLE(24,3)+1,1920);
    assert.equal(cover.readUIntLE(27,3)+1,1280);
  }
});

test('The portrait, point cloud and mobile viewer share the carrying robot',()=>{
  for(const f of ['index.html','v1/index.html']){
    const doc=read(f);
    assert.match(doc,/小车二号/);
    assert.match(doc,/assets\/carrier\/xiaoche2\.webp/);
    assert.match(doc,/src\/carrier-player\.js/);
    assert.doesNotMatch(doc,/vision-cover|TH \/ VISION|拆解镜头|Explode lens|视觉装置拆解/);
    assert.equal((doc.match(/data-move=/g)||[]).length,5);
  }
  const catalog=read('atlas/arm.html');
  assert.match(catalog,/github\.com\/TerryHank\/Smart_cars/);
  assert.match(catalog,/XIAOCHE2/);
  assert.doesNotMatch(read('atlas/optics.html'),/首页的视觉装置/);
  const script=read('src/carrier-player.js');
  const steps=JSON.parse(script.match(/const frames=(\[[^\]]+\])/)[1]);
  assert.equal(steps[0],0);
  assert.equal(steps.at(-1),100);
  for(const name of ['xiaoche2',...steps.map(n=>'step-'+n)]){
    const raw=readBytes('assets/carrier/'+name+'.webp');
    assert.equal(raw.subarray(8,12).toString(),'WEBP');
    assert.equal(raw.readUIntLE(24,3)+1,name==='xiaoche2'?1920:900);
    assert.equal(raw.readUIntLE(27,3)+1,name==='xiaoche2'?1920:900);
  }
  const bundle=buildSync({
    entryPoints:[resolve(root,'src/carrier-view.mjs')],write:false,bundle:true,platform:'browser',target:['es2020'],
    format:'iife',sourcemap:false,legalComments:'inline',minify:true,
    nodePaths:[resolve(dirname(require.resolve('three')),'../..')]
  });
  assert.ok(Buffer.from(bundle.outputFiles[0].text.replace(/[ \t]+$/gm,'')).equals(readBytes('assets/lib/carrier.js')));
});

test('XIAOCHE2 keeps chassis proportions and carries the red box without slipping',async()=>{
  const {outputFiles}=buildSync({entryPoints:[resolve(root,'src/carrier.mjs')],write:false,bundle:true,platform:'node',format:'esm',
    nodePaths:[resolve(dirname(require.resolve('three')),'../..')]});
  const api=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'));
  const rig=api.createCarrier();
  const mm=key=>rig.wheels.map(w=>w.position[key]*60);
  const span=a=>Math.max(...a)-Math.min(...a);
  assert.equal(rig.wheels.length,4);
  assert.ok(Math.abs(span(mm('z'))-140)<1e-8);
  assert.ok(Math.abs(span(mm('x'))-231.12)<1e-8);
  const p=rig.block.position.clone();
  let prev,highest=0;
  for(let i=0;i<=500;i++){
    const s=rig.pose({progress:i/500,route:true});
    assert.ok(s.len>Math.abs(2.28-2.035)&&s.len<2.28+2.035);
    const tip=rig.link2.localToWorld(p.set(2.035,0,0)).clone();
    const wrist=rig.wrist.getWorldPosition(p);
    assert.ok(tip.distanceTo(wrist)<1e-7,'Arm tip lost the wrist at '+i);
    assert.ok(Math.abs(rig.wheels[0].rotation.x*40/60-s.drive)<1e-9);
    assert.ok(s.gap>=.42&&s.cargo.y>=.51999);
    if(s.held){
      assert.ok(s.cargo.distanceTo(s.jaw)<1e-8);
      assert.ok(Math.abs(s.gap-.42)<1e-8);
    }else{
      const endpoint=api.trajectory(i<250?0:1);
      assert.ok(s.cargo.distanceTo(endpoint.cargo)<1e-8);
    }
    if(prev)assert.ok(s.cargo.distanceTo(prev)<.105,'Discontinuous cargo motion');
    highest=Math.max(highest,s.cargo.y);prev=s.cargo;
  }
  assert.ok(highest>2.5);
  assert.ok(api.trajectory(0).cargo.distanceTo(api.trajectory(1).cargo)>4);
  assert.equal(api.trajectory(-1).drive,api.trajectory(0).drive);
  assert.equal(api.trajectory(2).drive,api.trajectory(1).drive);
});

test('A missing WebGL context still allows the 18 rendered handling poses',async()=>{
  // Exercise the controller as a unit with the optional renderer unavailable.
  const noop=()=>{};
  const controls=new Map();
  function get(key){
    if(!controls.has(key))controls.set(key,{
      id:key,style:{setProperty:noop},classList:{add:noop,remove:noop,contains:()=>false},
      querySelector:q=>get(key+q),setAttribute:noop,removeAttribute:noop,
      addEventListener:noop,showModal(){this.open=true}
    });
    return controls.get(key);
  }
  class Observer{observe(){}}
  get('#hero-poster').src='https://example.test/assets/carrier/xiaoche2.webp';
  const document={
    documentElement:{lang:'zh-CN'},currentScript:{src:'https://example.test/src/carrier-player.js'},
    head:{append:el=>el.onerror()},querySelector:get,querySelectorAll:()=>[],
    createElement:()=>({}),addEventListener:noop
  };
  runInNewContext(read('src/carrier-player.js'),{
    document,window:{},URL,Image:class {},IntersectionObserver:Observer,
    MutationObserver:Observer,ResizeObserver:Observer,cancelAnimationFrame:noop
  });
  get('#view3d').onclick();
  await Promise.resolve();
  assert.equal(get('#wire').disabled,true);
  for(const i of [0,11,18,26,32,38,44,50,55,60,64,68,72,76,82,87,93,100]){
    get('#level').value=String(i*10);
    get('#level').oninput();
    assert.ok(get('#fallback3d').src.endsWith('/step-'+i+'.webp'));
  }
  assert.equal(get('#cycle').textContent,'再搬一次');
  get('#recenter').onclick();
  assert.ok(get('#fallback3d').src.endsWith('/xiaoche2.webp'));
});
test('Each 3D artifact has finite geometry and fits its initial camera',async()=>{
  const {outputFiles}=buildSync({entryPoints:[resolve(root,'src/artifacts.mjs')],write:false,bundle:true,platform:'node',format:'esm',
    nodePaths:[resolve(dirname(require.resolve('three')),'../..')]});
  const api=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'));
  assert.throws(()=>api.rigFor('missing'),/Unknown artifact/);
  for(const item of cases){
    const {obj,camera}=api.rigFor(item.id);
    obj.updateMatrixWorld(true);
    assert.ok(obj.children.length>2&&obj.children.length<25);
    const v=camera.position.clone();
    for(const mesh of obj.children){
      const points=mesh.geometry.attributes.position;
      assert.ok(points.count>0&&points.array.every(Number.isFinite));
      for(let i=0;i<points.count;i+=103){
        v.fromBufferAttribute(points,i).applyMatrix4(mesh.matrixWorld).project(camera);
        assert.ok(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))<=1,item.id);
      }
    }
  }
});
