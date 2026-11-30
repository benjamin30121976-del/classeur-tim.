'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,...((['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(x=>fs.existsSync(x)))?{executablePath:['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(x=>fs.existsSync(x))}:{})});
 try{
  const {physicsTask}=await import('../../worker/physics-training.mjs');
  const tasks=[1,2,3].flatMap(n=>physicsTask('PCQ_L04_0'+n).questions.map(q=>q.prompt));
  for(const width of [390,1280]){
   const page=await browser.newPage({viewport:{width,height:844}});await page.setContent('<main></main>');
   await page.addScriptTag({path:'physique-chimie-exercices.js'});
   const audit=await page.evaluate(prompts=>{
    const graphs=prompts.map(p=>window.TIM_PHYSICS_TRAINING.coordinateGraph(p));
    const figures=graphs.filter(Boolean);
    for(const fig of figures)document.querySelector('main').append(fig);
    return {count:figures.length,points:figures.every(f=>f.querySelectorAll('circle').length===1),
      noPlacement:graphs[prompts.findIndex(p=>p.includes('Pour placer'))]===null,
      fit:figures.every(f=>f.getBoundingClientRect().right<=innerWidth),
      temp:figures.filter(f=>f.textContent.includes('Température (°C)')).length};
   },tasks);
   assert.equal(audit.count,10);assert.equal(audit.points,true);assert.equal(audit.noPlacement,true);assert.equal(audit.fit,true);assert.equal(audit.temp,8);
   console.log('OK '+width+' px : 10 graphiques, point unique conforme, aucun graphique donnant le placement demandé.');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
