'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const s=fs.readFileSync('francais-parcours.js','utf8');
 const start=s.indexOf('const DIAGRAMS='),end=s.indexOf('function showBis(');
 assert(start>=0&&end>start);
 const code=s.slice(start,end);
 const browser=await chromium.launch({headless:true,...((['/usr/bin/google-chrome','/usr/bin/chromium'].find(x=>fs.existsSync(x)))?{executablePath:['/usr/bin/google-chrome','/usr/bin/chromium'].find(x=>fs.existsSync(x))}:{})});
 try{for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:850}});await page.setContent('<main style="max-width:680px"></main>');
  const res=await page.evaluate(code=>{
   const E=(tag,txt,cls='')=>{const x=document.createElement(tag);if(txt!==undefined)x.textContent=txt;if(cls)x.className=cls;return x;};
   const add=(root,tag,txt,cls='')=>{const x=E(tag,txt,cls);root.append(x);return x;};
   const draw=Function('E','add',code+';return draw;')(E,add);
   const figures=['participle','times'].map(draw);
   document.querySelector('main').append(...figures);
   return figures.map(f=>({text:f.textContent,fit:f.getBoundingClientRect().right<=innerWidth,svg:!!f.querySelector('svg[role="img"]')}));
  },code);
  assert(res.every(x=>x.fit&&x.svg));assert.match(res[0].text,/COD avant/);assert.match(res[0].text,/COD après ou absent/);assert.match(res[0].text,/Pas d’accord/);
  assert.match(res[0].text,/pronominaux/);assert.match(res[1].text,/J’avais terminéPlus-que-parfaitIl est arrivéPassé composé/);
  assert.match(res[1].text,/Tu auras finiFutur antérieurTu pourras t’amuserFutur simple/);
  console.log('OK '+width+' : accord du participe passé et chronologies du passé et du futur, sans débordement.');
  await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
