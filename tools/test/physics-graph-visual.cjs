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
   const molecules=await page.evaluate(()=>{
    const cases=[
     ['Dans 3 H₂O, combien d’atomes H y a-t-il au total ?',3,{H:6,O:3}],
     ['Dans 2 CO₂, combien d’atomes O ?',2,{C:2,O:4}],
     ['Dans CH₄, combien d’atomes ?',1,{C:1,H:4}],
     ['Dans NH₃, combien d’atomes ?',1,{N:1,H:3}],
     ['Dans 4 O₂, combien d’atomes O ?',4,{O:8}]
    ];
    const results=cases.map(([prompt,count,expected])=>{
     const f=window.TIM_PHYSICS_TRAINING.moleculeFigure(prompt);
     if(!f)return false;
     document.querySelector('main').append(f);
     const atoms=[...f.querySelectorAll('circle[data-atom]')],actual={};
     for(const a of atoms)actual[a.dataset.atom]=(actual[a.dataset.atom]||0)+1;
     return Object.keys(expected).every(k=>actual[k]===expected[k])&&Object.keys(actual).length===Object.keys(expected).length&&
      new Set(atoms.map(a=>a.dataset.molecule)).size===count&&f.getBoundingClientRect().right<=innerWidth;
    });
    const skip=['Complète H₂ + O₂ → … H₂O. Quel coefficient manque ?','Dans C₂H₆O, combien d’atomes ?','Dans H₂O₂, combien d’atomes ?','Quelle équation de formation de l’eau est équilibrée ?'];
    return {results,excluded:skip.every(p=>window.TIM_PHYSICS_TRAINING.moleculeFigure(p)===null)};
   });
   assert(molecules.results.every(Boolean));assert(molecules.excluded);
   console.log('OK '+width+' px : cinq compositions moléculaires, nombres d’atomes exacts, coefficients à trouver non dévoilés.');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
