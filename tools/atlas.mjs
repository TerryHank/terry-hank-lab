import {keywords} from './keywords.mjs';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {groups,cases} from './catalog.mjs';
const root=new URL('../',import.meta.url);
const home=await readFile(new URL('index.html',root),'utf8');
const directory=new URL('atlas/',root);
await mkdir(directory,{recursive:true});
const pages=render(home);
for (const [name,html] of pages)await writeFile(new URL(name,directory),html);
const site='https://terryhank.github.io/terry-hank-lab/';
const paths=['','v1/',...[...pages.keys()].map(k=>'atlas/'+k)];
await writeFile(new URL('sitemap.xml',root),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+paths.map(k=>'  <url><loc>'+site+k+'</loc></url>').join('\n')+'\n</urlset>\n');
console.log('Generated atlas and',cases.length,'case pages');

function render(home){
  const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const tr=([cn,en],tag='span',attrs='')=>`<${tag} ${attrs} data-en="${safe(en)}">${safe(cn)}</${tag}>`;
  const label=(cn,en)=>tr([cn,en]);
  const num=i=>String(i).padStart(2,'0');
  const domain='https://terryhank.github.io/terry-hank-lab/';
  const groupName=i=>groups[i].slice(1);
  const symbols=home.match(/<svg class="defs"[\s\S]*?<\/svg>/)[0];
  const icon=id=>`<svg aria-hidden="true"><use href="#${id}"/></svg>`;
  const brand=`<a class="identity" href="../index.html" data-home aria-label="Terry Hank">${icon('logo')}<span>Terry Hank</span></a>`;
  const back=(url,zh,en,attrs='')=>`<a class="back" href="${url}" ${attrs}><span aria-hidden="true">←</span>${label(zh,en)}</a>`;
  const header=(isIndex)=>`<header class="a-nav"><div class="bound">
    ${brand}
    ${isIndex?`<div class="a-wordmark">${label('作品地图','Project atlas')}<i>Atlas</i></div>`:back('index.html','作品地图','Project atlas','data-index')}
    <div class="utilities"><a class="contact-short" data-home href="../index.html#contact">${label('联系我','Contact')} ↗</a>
      <button class="lang" id="language" aria-label="Switch to English"><span>中</span><em>/</em><span>EN</span></button>
      ${back('../index.html','主页','Home','data-home')}
    </div>
  </div></header>`;
  const footer=`<footer class="a-end bound">${brand}<small>${label('三维模型为作品示意，实测与模拟在各案例中标明。','3D models illustrate the projects. Each case identifies measured and simulated results.')}</small><a href="../index.html#contact" data-home>${label('联系我','Get in touch')} ↗</a></footer>`;
  function page(item,content,extra=''){
    const title=item?.title??['作品地图','Project atlas'];
    const summary=item?.summary?.[0]??'蒙泰瑞的机器人、无线感知、系统移植、AI、三维交互、实用软件与影像作品。选择感兴趣的领域，查看作品和演示。';
    const path=item?item.id+'.html':'index.html';
    return `<!doctype html>
<html lang="zh-CN" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${safe(title[0])} · 蒙泰瑞 Terry Hank</title>
<meta name="description" content="${safe(summary)}">
<meta name="theme-color" content="#071422">
<meta name="referrer" content="no-referrer">
<meta property="og:title" content="${safe(title[0])} · Terry Hank">
<meta property="og:description" content="${safe(summary)}">
<meta property="og:image" content="${domain}assets/atlas/${item?.id||'owl'}.webp">
<link rel="canonical" href="${domain}atlas/${path}">
<link rel="icon" href="../assets/art/th.svg" type="image/svg+xml">
<link rel="stylesheet" href="../style.css">
<link rel="stylesheet" href="../atlas.css">
<script>document.documentElement.className='js'</script>
<script defer src="../src/find.js"></script>
<script defer src="../src/atlas.js"></script>
${extra}
</head>
<body class="atlas-site ${item?'detail':'collection'}"${item?` data-case="${item.id}"`:''}>
<a class="skip" href="${item?'#demo':'#projects'}">${label(item?'跳到演示':'跳到作品',item?'Skip to demo':'Skip to projects')}</a>
${symbols}
${header(!item)}
<main>
${content}
</main>
${footer}
</body>
</html>\n`
  }
  const cover=(c,eager=false)=>`<div class="cover"><img alt="" loading="${eager?'eager':'lazy'}" width="1920" height="1280" src="../assets/atlas/${c.id}.webp">${c.group===4?'<span>▶ 00:30</span>':''}</div>`;
  const card=(c,i)=>`<a id="p-${c.id}" class="work-card" href="${c.id}.html" data-project="${c.id}" data-keywords="${safe([c.id,keywords[c.id],c.tech,...groupName(c.group),...c.title,...c.summary,...c.role,...c.method].join(' '))}" data-group="${groups[c.group][0]}">
    ${cover(c,i<5)}
    <div class="meta-line"><span>${num(i+1)} <em>/</em> ${tr(groupName(c.group))}</span><small>${safe(c.tech)}</small></div>
    <div class="card-name">${tr(c.title,'h3')}<span aria-hidden="true">↗</span></div>
    ${tr(c.summary,'p')}
  </a>`;
  function viewer(c,detail){
    return `<div id="viewer" class="${detail?'cover':''}">
          <div class="orbit-bed" aria-hidden="true"><i></i><i></i><i></i></div>
          <div id="lens" data-model="${detail?c.id:''}" tabindex="0" role="group" aria-label="三维概念模型，拖动或方向键旋转" data-aria="Concept model. Drag or use arrow keys to orbit.">
            <img src="../assets/atlas/${c.id}.webp" alt="" fetchpriority="high" width="1920" height="1280" id="beauty">
          </div>
          <div class="toolrack"><button id="larger" class="circle" aria-label="放大" data-aria="Zoom in">+</button><button id="smaller" class="circle" aria-label="缩小" data-aria="Zoom out">−</button><button id="reset" class="circle" aria-label="恢复初始视角" data-aria="Reset view">⟲</button></div>
          <div class="orbit-hint">${icon('rotate')}<span id="cue"></span></div>
        </div>`;
  }
  function stage(c){
    return `<section class="exhibit" aria-label="三维展台" data-aria="3D showcase">
      <div class="stage-inner bound">
        <div class="stage-intro">
          <div class="kicker"><i></i><span id="case-index">01</span><em>/</em><span id="case-count">${cases.length}</span><span id="case-type">${safe(c.tech)}</span></div>
          <h1 id="case-title" aria-live="polite">${safe(c.title[0])}</h1>
          <p id="case-pitch">${safe(c.summary[0])}</p>
          <div class="links"><a class="try-it" id="case-link" href="${c.id}.html">${label('进入案例','Open case')} <b>↗</b></a>
            <button id="prev" class="circle" aria-label="上一件作品" data-aria="Previous project">←</button>
            <button id="next" class="circle" aria-label="下一件作品" data-aria="Next project">→</button>
          </div>
        </div>
        ${viewer(c,false)}
      </div>
    </section>`;
}
  const strips=[['all','全部','All'],...groups].map(([id,zh,en])=>`<button type="button" data-filter="${id}" aria-pressed="${id==='all'}">${label(zh,en)}<sup>${cases.filter(c=>id==='all'||id===groups[c.group][0]).length}</sup></button>`).join('\n');
  const index=page(null,`<div class="bar-frame"><div class="bound browser-bar">
    <div class="filters" role="group" aria-label="作品分类" data-aria="Categories">${strips}</div>
    <button type="button" class="view" id="layout" aria-pressed="false"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 2h6v6H2zM12 2h6v6h-6zM2 12h6v6H2zM12 12h6v6h-6z"/></svg>${label('总览','Grid')}</button>
  </div></div>
  ${stage(cases[0])}
  <section id="projects" class="bound"><div class="shelf-caption"><h2>${label('作品索引','Project index')}<small id="count" aria-live="polite">${cases.length}</small></h2>
    <div class="scrub-line"><div id="ticks" aria-hidden="true"></div><input type="range" id="browse" min="1" step="1" value="1" max="${cases.length}" aria-label="拖动浏览作品" data-aria="Scrub through projects"><output id="scrub-text" for="browse"></output></div>
    <div class="rail-controls"><button class="circle" id="slide-left" aria-label="向左浏览" data-aria="Scroll left">←</button><button class="circle" id="slide-right" aria-label="向右浏览" data-aria="Scroll right">→</button></div>
  </div>
  <div class="find-project"><label><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg><input id="find" type="search" maxlength="80" autocomplete="off" aria-label="搜索作品或技能" data-aria="Find a project or skill" placeholder="按项目、技术或能力搜索"></label><span>${label('试试','Try')}</span>
  <button data-term="ESP32">ESP32</button><button data-term="ROS">ROS</button><button data-term="MCP">MCP</button><button data-term="Linux">Linux</button><button id="erase" hidden>${label('重置','Reset')}</button></div>
  <p id="no-hits" hidden role="status">${label('没有匹配的作品。试试更短的关键字，或重置搜索。','No match. Try a shorter term or reset the search.')}</p>
  <div class="shelves">${cases.map(card).join('\n')}</div></section>`,'<script defer src="../assets/lib/showroom.js"></script>');
  function snippet(start,end){
    const x=home.indexOf(start),y=home.indexOf(end,x);
    if(x<0||y<x)throw Error('Missing exhibit '+start);
    return home.slice(x,y).trimEnd();
  }
  const sample=(title,body)=>`<div class="demo-box"><div class="demo-tag">${title}</div>${body}</div>`;
  const button=(zh,en,data='')=>`<button type="button" class="demo-action" ${data}>${label(zh,en)}</button>`;
  function experiment(id,label){
    if(id==='radio')return `<section class="bench radio-bench">
      <div class="lab-top"><b>RADIOTWIN</b><span>${label('几何示意 · 无实时采集','Geometry only · no live data')}</span></div>
      <div class="room-wrap"><canvas id="room" width="960" height="640" tabindex="0" role="group" aria-label="拖动人物或使用方向键移动" data-aria="Drag the person or use arrow keys"></canvas></div>
      <div class="room-metrics"><span>${label('位置（米）','Position (m)')}<b id="xy"></b></span><span>${label('有向链路','Directed links')}<b id="paths"></b></span><span>${label('穿过人物','Intersecting')}<b id="crossing"></b></span></div>
      <div class="room-tools"><button class="demo-action" id="walk" aria-pressed="false">${label('播放示例路线','Play sample path')}</button><button class="demo-action" id="station-test" aria-pressed="false">${label('关闭一个节点','Disable a node')}</button></div>
      <p class="bench-hint">${label('青线连接节点，橙线表示直线穿过人物。轨迹是几何示意，不计算真实射频传播。','Cyan links connect nodes. Orange links cross the person. The path illustrates geometry, not radio propagation.')}</p>
      <div class="report"><h3>${label('换一组数据，误差有多大？','How does the test set change the error?')}</h3>
      <div class="toggles"><button class="demo-action" data-score="0">${label('900 帧','900 frames')}</button><button class="demo-action" data-score="1">${label('70 帧','70 frames')}</button><button class="demo-action" data-score="2">${label('同帧对照','Same frames')}</button></div>
      <div id="scores" aria-live="polite"></div></div>
    </section>`;
    return `<section class="bench study-bench">
       <div class="lab-top"><b>${label('交互实验','Experiment')}</b><span id="scope-text"></span></div>
       <div id="readout"></div>
       <div id="controls"><label><span id="unit-label"></span><input id="parameter" type="range" step="1"></label><div class="toggles"></div></div>
       <p class="bench-hint" id="explain" aria-live="polite"></p></section>`;
  }
  function exhibit(c){
    const id=c.id;
    if(c.study)return experiment(id,label);
    if(['owl','chassis','pixdol','linux'].includes(id)){
      const kind={owl:'station',chassis:'trace',pixdol:'pixels',linux:'port-demo'}[id];
      let result=snippet(`<div class="work-media ${kind}"`,id==='linux'?'\n    </article>\n    </div>':'\n    </article>');
      if(id==='pixdol')result+='\n'+snippet('<dialog id="download-pixels"','</dialog>')+'</dialog>';
      return result;
    }
    if(id==='curve')return snippet('<div class="curve-bench"','\n  </div>\n  <div class="more"')+snippet('<div class="readouts">','\n   </div>\n   <div class="curve-bench"');
    if(c.group===4){
      const file='../assets/media/film-0'+(c.art-15);
      return `<div class="case-video"><video controls preload="metadata" playsinline poster="../assets/media/poster-0${c.art-15}.webp" src="${file}.mp4"><track kind="subtitles" src="${file}.vtt" srclang="en" label="English"></video></div>`;
    }
    if(id==='optics')return sample('TH / VISION',`<img class="glass" alt="" src="../assets/art/vision-cover.webp"><label class="scrubber">${label('组装','Closed')}<input type="range" min="0" max="17" value="0" aria-label="镜头拆解" data-aria="Separate lenses">${label('拆解','Open')}</label>`);
    if(id==='nyx')return sample('NYX320 / 2,047 FRAMES',`<div class="bar-pair"><div>${label('优化前','Before')}<b></b><i></i></div><div>${label('优化后','After')}<b></b><i></i></div></div>
     <div class="options">${button('跟踪耗时','Tracking')}${button('建图帧率','Mapping')}</div>`);
    if(id==='everything')return sample(label('示例索引 · 仅限本页','Sample index · on this page'),`<label class="searchbox">${label('文件名或路径','Name or path')}<input type="search" maxlength="60" value="rover" autocomplete="off"></label><div id="found" aria-live="polite"></div>${button('显示全部','Show all')}`);
    if(id==='blender'||id==='arm'){
      const control=id==='arm'?['停车距离','Stopping distance']:['观察角度','Viewing angle'];
      return sample(label('几何示意 · 模拟数据','Geometric example · simulated'),`<canvas width="900" height="460" id="geometry"></canvas><label class="scrubber">${tr(control)}<input type="range" min="0" max="100" value="35"></label><output></output>`);
    }
    if(id==='dance')return sample('KINECT / '+label('选角示意','Casting demo'),`<div class="theater"><div></div></div><div class="options">${button('红','Red')}${button('蓝','Blue')}${button('白','White')}</div><output></output>${button('锁定角色','Lock cast','id="lock"')}`);
    if(id==='knowledge')return sample(label('项目索引 · 示例','Project index · sample'),`<h3>camera_mount.step</h3><div id="version"></div><div class="options">${button('首次交付','Release 1')}${button('设计修订','Revision 2')}</div>`);
    return sample(label('交互示意 · 模拟数据','Interactive model · simulated'),`<ol class="steps" id="steps"></ol><p id="event-text" aria-live="polite"></p><div class="options">${button('开始','Start','id="advance"')}${button('重置','Reset','id="clear"')}</div>`);
  }
  function casePage(c,i){
    const related=cases.filter(other=>other.group===c.group);
    const next=related[(related.indexOf(c)+1)%related.length];
    const scripts=['assets/lib/showroom.js'];
    if(c.study)scripts.push('src/experiments.js');
    if(c.id==='chassis')scripts.push('data/observations.js');
    if(c.id==='owl')scripts.push('src/scan.js');
    if(['chassis','curve','pixdol'].includes(c.id))scripts.push('src/site.js');
    const comment=(n,heading,content)=>`<div class="field-note"><span>${num(n)}</span><div>${tr(heading,'h3')}${tr(content,'p')}</div></div>`;
    const source=c.code?`<a class="source" target="_blank" rel="noopener noreferrer" href="https://github.com/TerryHank/${c.code}">${icon('git')}${label(c.id==='arm'?'原始工程':c.id==='linux'?'移植工具集':'项目资料',c.id==='arm'?'Source project':c.id==='linux'?'Porting toolkit':'Project files')} ↗</a>`:'';
    return page(c,`<article class="bound project" data-kind="${groups[c.group][0]}">
      <header class="case-top">
        <div class="case-heading">
          <div class="kicker"><i></i>${num(i+1)} / ${tr(groupName(c.group))} <em>·</em> ${safe(c.tech)}</div>
          ${tr(c.title,'h1')}${tr(c.summary,'p')}
          <div class="links"><a class="try-it" href="#demo">${label(c.group===4?'播放短片':'体验演示',c.group===4?'Watch film':'Try the demo')} ↓</a>${source}</div>${c.id==='arm'?`\n          <a href="../index.html#about" class="arm-story">${label('回到首页观看搬运演示','Watch the carrying demo on the homepage')} →</a>`:''}
        </div>
        ${viewer(c,true)}
      </header>
      <div id="demo" class="experience">
        <div class="interactive"><div class="kicker"><i></i>${label(c.group===4?'短片放映':'互动演示',c.group===4?'Screening':'Interactive')}</div>${tr(c.activity,'h2')}${exhibit(c)}</div>
        <div class="notes"><div class="note-role">${tr(c.role,'h2')}</div>
        ${comment(1,['问题','The challenge'],c.challenge)}
        ${comment(2,['我的做法','My approach'],c.method)}
        ${comment(3,['结果与验证','Results'],c.outcome)}
        </div>
      </div>
      <nav class="more-cases">${back('index.html#p-'+c.id,'返回作品地图','Back to the atlas','data-index')}<a href="${next.id}.html" data-next>${label('同类下一件','Next in category')}<b>${tr(next.title)} ↗</b></a></nav>
    </article>`,scripts.map(p=>`<script defer src="../${p}"></script>`).join('\n'));
  }
  return new Map([['index.html',index],...cases.map((c,i)=>[c.id+'.html',casePage(c,i)])]);
}
