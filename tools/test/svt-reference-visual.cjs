'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const {svtTask}=await import('../../worker/svt-training.mjs');
 const source=fs.readFileSync('svt-parcours.js','utf8');
 const start=source.indexOf('const diagrams='),end=source.indexOf('function showBis(');
 assert(start>=0&&end>start);
 const draw=source.slice(start,end);
 const browser=await chromium.launch({headless:true,...((['/usr/bin/google-chrome','/usr/bin/chromium'].find(x=>fs.existsSync(x)))?{executablePath:['/usr/bin/google-chrome','/usr/bin/chromium'].find(x=>fs.existsSync(x))}:{})});
 try{
  for(const width of [390,1280]){
   const page=await browser.newPage({viewport:{width,height:850}});
   await page.setContent('<main style="max-width:680px"></main>');
   await page.addScriptTag({path:'svt-exercices.js'});
   const prompts=['SVQ_L06_01','SVQ_L08_01','SVQ_L08_02'].flatMap(id=>svtTask(id).questions.map(q=>({id,prompt:q.prompt})));
   const result=await page.evaluate(({draw,prompts})=>{
    const E=(tag,txt,cls='')=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;};
    const add=(root,tag,txt,cls='')=>{const e=E(tag,txt,cls);root.append(e);return e;};
    const make=Function('E','add',draw+';return draw;')(E,add);
    const root=document.querySelector('main'),graph=make('graph'),petri=make('petri');root.append(graph,petri);
    const tables=prompts.map(p=>window.TIM_SVT_TRAINING.referenceTable(p.id,p.prompt)).filter(Boolean);
    tables.forEach(t=>root.append(t));
    return {graphPoints:graph.querySelectorAll('svg circle').length,graphText:graph.textContent,petriText:petri.textContent,
     count:tables.length,allFit:tables.every(t=>t.getBoundingClientRect().right<=innerWidth),
     data:tables.map(t=>t.textContent)};
   },{draw,prompts});
   assert.equal(result.graphPoints,2);assert.match(result.graphText,/Quantité/);assert.match(result.petriText,/Exemple fictif/);
   assert.equal(result.count,7);assert(result.allFit);assert(result.data.some(x=>x.includes('23,72')&&x.includes('10,96')));
   assert(result.data.some(x=>x.includes('100')&&x.includes('≈ 45')&&x.includes('35')&&x.includes('—')));
   console.log('OK '+width+' : relevés de SVT lisibles, données exactes et deux schémas pédagogiques explicitement fictifs.');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
