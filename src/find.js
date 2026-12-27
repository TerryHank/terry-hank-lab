'use strict';
window.ProjectFinder=(()=>{
 const normalize=s=>s.normalize('NFKC').toLowerCase()
   .replace(/wi[\s‑–-]*fi/g,'wifi').replace(/ros[\s-]*2/g,'ros2')
   .replace(/rgb[\s-]*d/g,'rgbd').replace(/[\s.·:/_-]+/g,' ').trim();
 function match(source,query){
   const doc=normalize(source);
   return normalize(query).split(/\s+/).every(word=>{
     if(!word)return true;
     if(/^[a-z0-9]+$/.test(word)){
       const tokens=doc.match(/[a-z0-9]+/g)||[];
       return tokens.some(s=>s===word||s.startsWith(word)&&/\d/.test(s.slice(word.length,word.length+1)));
     }
     return doc.includes(word)||doc.replaceAll(' ','').includes(word);
   });
 }
 return {match};
})();
