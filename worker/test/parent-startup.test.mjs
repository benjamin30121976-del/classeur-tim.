import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const boot=readFileSync(new URL('../../boot.js',import.meta.url),'utf8');
test('un catalogue sans réponse expire explicitement',async()=>{
 const code=boot.slice(boot.indexOf('async function parentOpenStep('),boot.indexOf('async function loadCourseAdditions'));
 const bound=runInNewContext(code+'\nparentOpenStep',{setTimeout,clearTimeout});
 assert.equal(await bound('Catalogue',()=>123,10),123);
 await assert.rejects(bound('Catalogue',()=>new Promise(()=>{}),10),/Catalogue : le serveur ne répond pas/);
});
test('les cours Parent ne sont pas bloqués par des résultats en attente',async()=>{
 const start=boot.indexOf(' if(isParent){\n  // Le catalogue authentifié est prêt.');
 const end=boot.indexOf(" window.__TIM_SPANISH_PROGRESS={status:'loading',attempts:[]};",start);
 assert.ok(start>=0&&end>start);
 let finish;
 const history=new Promise(r=>{finish=r;});
 const window={};
 const user={uid:'parent'};
 const document={getElementById:()=>null,dispatchEvent(){}};
 const flow=runInNewContext(`(async()=>{${boot.slice(start,end)};return 'catalogue affichable';})()`,{user,activeUser:user,window,isParent:true,content:{},document,Event:class{},parentOpenStep:(name,fn)=>fn(),fetchAttempts:(data,options)=>{assert.equal(options.requirePrivate,true);return history;}});
 assert.equal(await flow,'catalogue affichable');
 assert.equal(window.__TIM_PARENT_HISTORY,'loading');
 finish();
 await history;
 assert.equal(window.__TIM_PARENT_HISTORY,'ready');
});
