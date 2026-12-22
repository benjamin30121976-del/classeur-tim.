import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../tim-animations.js',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('../tim-animations.css',import.meta.url),'utf8');
function harness({parent=false,guest=false,reduced=false}={}){
 class Node{
  constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.hidden=false;this.textContent='';this.attrs={};this.style={setProperty:(k,v)=>this.attrs[k]=v};}
  append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node);}}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);}
  setAttribute(a,b){this.attrs[a]=b}
  focus(){}
  removeAttribute(k){delete this.attrs[k]}
  play(){return Promise.resolve()}
  pause(){}
  load(){}
  addEventListener(){}
 }
 const body=new Node('body'),window={__TIM_PARENT:parent,__TIM_GUEST:guest,matchMedia:()=>({matches:reduced}),TIM_EXERCISE:{school:ex=>ex.kind==='school'}};
 let id=0;const tasks=new Map(),storage=new Proxy({}, {get(){throw Error('Storage forbidden');}});
 vm.runInNewContext(src,{window,document:{body,createElement:t=>new Node(t)},localStorage:storage,sessionStorage:storage,fetch(){throw Error('Network forbidden')},setTimeout:(fn,ms)=>{tasks.set(++id,{fn,ms});return id},clearTimeout:id=>tasks.delete(id)});
 const flat=n=>[n,...n.children.flatMap(flat)],find=c=>flat(body).find(n=>n.className===c),run=()=>{const [key,x]=[...tasks.entries()][0];tasks.delete(key);x.fn();return x.ms};
 return {body,find,run,tasks,api:window.TIM_ANIMATIONS,window};
}
const p={practice:true,saved:false,submitted:false,xp:0,simulatedXp:.5,score:5,total:10};
test('25 unique gain or loss animations; a corresponding CSS effect exists for each',async()=>{
 const h=harness(),effects=new Set();
 const values=[-2,-1,0,.5,1,2,2.5,...Array.from({length:18},(_,i)=>i+3)];
 for(const xp of values){
  const done=h.api.previewResult(xp,30,40);
  const c=h.find('tim-result-card'),effect=c.attrs['data-effect'];effects.add(effect);
  assert.match(css,new RegExp('data-effect="'+effect+'"'));assert.match(css,new RegExp('@keyframes result-'+effect+'\\b'));
  assert.equal(h.find('tim-result-note').textContent,'15 / 20');
  assert.equal(h.find('tim-result-raw').textContent,'30 / 40 points');
  assert.equal(h.find('tim-result-xp').textContent,h.api.xpLabel(xp));
  assert.equal(h.find('tim-result-reward').hidden,true);
  assert.equal(h.run(),1550);
  assert.equal(h.find('tim-result-reward').hidden,false);
  assert.equal(c.attrs['data-stage'],'xp');
  assert.equal(h.run(),4200);await done;assert.equal(h.body.children.length,0);
 }
 assert.equal(effects.size,25);
});
test('all Sunday marks including quarter-credit; displayed mark and stored XP are exact',async()=>{
 const h=harness();
 for(let i=0;i<=160;i++){
  const score=i/4,n=score/2,xp=n<8?-2:n<10?0:Math.min(20,Math.max(1,Math.floor(score)-20));
  const saved=Object.freeze({score,total:40,xp});
  const done=h.api.playResult({kind:'sunday'},saved);
  assert.equal(h.find('tim-result-note').textContent,n.toLocaleString('fr-FR',{maximumFractionDigits:4})+' / 20');
  assert.equal(h.find('tim-result-xp').textContent,h.api.xpLabel(xp));
  h.find('tim-anim-skip').onclick();await done;assert.equal(saved.xp,xp);
 }
});
test('Parent and Tim see same effects; simulation cannot write data',async()=>{
 for(const xp of [-2,-1,0,.5,1,2,2.5,3,4,5,7,10,14,20]){
  const h=harness({parent:true}),t=harness();
  const report=Object.freeze({...p,simulatedXp:xp});
  const a=h.api.playParentResult({kind:'training'},report);
  const b=t.api.playResult({kind:'training'},{score:5,total:10,xp});
  assert.equal(h.find('tim-result-card').attrs['data-effect'],t.find('tim-result-card').attrs['data-effect']);
  assert.match(h.find('tim-result-mode').textContent,(xp===.5||xp===2.5||xp===4||xp===5)?/Résultat non enregistré/:/0 XP enregistrés/);
  assert.equal(h.find('tim-result-xp').textContent,h.api.xpLabel(xp));
  assert.equal(report.xp,0);assert.equal(report.saved,false);
  h.find('tim-anim-skip').onclick();t.find('tim-anim-skip').onclick();await Promise.all([a,b]);
 }
});
test('no official result for guest, locked correction or homework; no dubious parent simulation',async()=>{
 for(const h of [harness(),harness({guest:true,parent:true})]){await h.api.playParentResult({kind:'training'},p);assert.equal(h.body.children.length,0)}
 const h=harness({parent:true});await h.api.playParentResult({kind:'sunday'},{...p,saved:true});assert.equal(h.body.children.length,0);
 const t=harness();await t.api.playResult({kind:'school'},{score:0,total:10,xp:0});await t.api.playResult({kind:'sunday'},{score:40,total:40,xp:20,correctionLocked:true});assert.equal(t.body.children.length,0);
});
test('reduced motion, missing wolf and skip do not hide the correct result',async()=>{
 const h=harness({reduced:true});const done=h.api.previewResult(.5,5,10,'training');
 assert.equal(h.find('tim-result-card').attrs['data-motion'],'reduced');assert.equal(h.find('tim-result-reward').hidden,false);
 assert.equal(h.find('tim-result-xp').textContent,'+0,5 XP');h.find('tim-result-wolf').onerror();
 assert.equal(h.find('tim-result-wolf').hidden,true);h.find('tim-anim-skip').onclick();await done;assert.equal(h.tasks.size,0);
 const a=harness();const d=a.api.previewResult(-2,3,40);
 a.find('tim-result-wolf').onerror();a.run();assert.equal(a.find('tim-result-xp').textContent,'-2 XP');a.find('tim-anim-skip').onclick();await d;
});
test('illustration for every tier is neutral: no invitation media or fixed-XP art',async()=>{
 const h=harness();
 for(const xp of [-2,0,.5,10,20]){
  const d=h.api.previewResult(xp,10,20);assert.match(h.find('tim-result-wolf').src,/loup-daily-anime\.webp$/);
  h.find('tim-anim-skip').onclick();await d;
 }
});
