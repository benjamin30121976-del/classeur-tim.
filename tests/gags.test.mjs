import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const gagSource=fs.readFileSync(new URL('../tim-gags.js',import.meta.url),'utf8');
const animSource=fs.readFileSync(new URL('../tim-animations.js',import.meta.url),'utf8');
const halfFilm=fs.readFileSync(new URL('../tim-half-archery-film.js',import.meta.url),'utf8');
const film=fs.readFileSync(new URL('../tim-minus2-film.js',import.meta.url),'utf8');
const atlas=fs.readFileSync(new URL('../tim-gags-atlas.js',import.meta.url),'utf8');
function harness(){
 const window={matchMedia:()=>({matches:false}),TIM_SOUND:{on:false},TIM_EXERCISE:{school:()=>false}};
 let frame,frameId=0,timerId=0;const frames=new Map(),timers=new Map(),ops=[];
 const ctx=new Proxy({}, {get(target,k){if(k in target)return target[k];return (...args)=>ops.push([k,...args.map(a=>typeof a==='object'?'image':a)])},set(target,k,v){target[k]=v;return true}});
 class Image{constructor(){this.complete=true;this.naturalWidth=1448;this.naturalHeight=1086}}
 class Node{constructor(t){this.tagName=t.toUpperCase();this.children=[];this.attrs={};this.hidden=false;this.style={setProperty:()=>{}}}
  append(...nodes){for(const x of nodes){x.parent=this;this.children.push(x)}}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
  setAttribute(a,b){this.attrs[a]=b} focus(){} addEventListener(){} removeAttribute(k){delete this.attrs[k]} pause(){} load(){} play(){return Promise.resolve()}
  getContext(){return ctx}
 }
 const body=new Node('body');
 const context=vm.createContext({window,Image,document:{body,createElement:t=>new Node(t)},requestAnimationFrame:cb=>{frames.set(++frameId,cb);return frameId},cancelAnimationFrame:id=>frames.delete(id),setTimeout:(fn,ms)=>{timers.set(++timerId,{fn,ms});return timerId},clearTimeout:id=>timers.delete(id),fetch(){throw Error('Network forbidden')},localStorage:new Proxy({}, {get(){throw Error('Storage forbidden')}})});
 vm.runInContext(halfFilm,context);vm.runInContext(film,context);vm.runInContext(atlas,context);vm.runInContext(gagSource,context);vm.runInContext(animSource,context);
 const all=n=>[n,...n.children.flatMap(all)],find=cls=>all(body).find(n=>n.className===cls);
 const tick=now=>{const entries=[...frames];frames.clear();for(const [,f]of entries)f(now)};
 return {window,body,find,tick,ops,frames,timers,Node};
}
test('25 gags: 10 original clips and 15 other scenes',()=>{
 const h=harness(),api=h.window.TIM_GAGS;const values=[-2,-1,0,.5,1,2,2.5,...Array.from({length:18},(_,i)=>i+3)];
 const specs=values.map(v=>api.descriptor(v));assert.equal(specs.filter(s=>s.type==='original').length,10);assert.equal(specs.filter(s=>s.type==='scene').length,15);assert.equal(new Set(specs.map(s=>s.title)).size,25);assert.equal(api.descriptor(3).key,'plus3');
 assert.match(h.window.TIM_GAG_ATLAS_URI,/^data:image\/webp;base64,UklGR/);
});
test('all 15 mini-scenes are drawn at 31 frames each, show different wolf poses, props and exact XP at the end',()=>{
 const h=harness(),api=h.window.TIM_GAGS;
 for(const xp of Array.from({length:15},(_,i)=>i+6)){
  h.ops.length=0;let done=0;
  let label=(xp>0?'+':'')+String(xp).replace('.',',')+' XP';
  const m=api.mount(new h.Node('canvas'),xp,label,{sound:false,onDone:()=>done++});assert.ok(m,xp);
  for(let i=0;i<=30;i++)h.tick(i*180);
  assert.equal(done,1,xp);const drawn=h.ops.filter(op=>op[0]==='drawImage');
  assert.ok(drawn.length>=30,xp);assert.ok(new Set(drawn.map(op=>op.slice(2,4).join(','))).size>=3,xp);
  assert.ok(h.ops.some(op=>op[0]==='fillText'&&op[1]===label),xp);
  assert.ok(h.ops.some(op=>op[0]==='fillText'&&op[1]!==label&&op[1].length>2),xp);
  m.dispose();assert.equal(h.frames.size,0);
 }
});
test('actual +3 XP uses the original MP4 and confirmed score, not a generic picture',async()=>{
 const h=harness(),done=h.window.TIM_ANIMATIONS.previewResult(3,10,10,'daily'),media=h.find('tim-gag-media');
 assert.equal(media.tagName,'VIDEO');assert.match(media.src,/Tim_Animation_3XP_Mouche.mp4$/);assert.equal(h.find('tim-result-note').textContent,'10 / 10');media.onended();assert.equal(h.find('tim-result-reward').hidden,false);assert.equal(h.find('tim-result-xp').textContent,'+3 XP');h.find('tim-anim-skip').onclick();await done;assert.equal(h.body.children.length,0);
});
test('half-XP archer uses versioned real film, 5/10 score and no misleading 0 XP heading',async()=>{
 const h=harness();h.window.TIM_HALF_ARCHERY_URI='data:video/mp4;base64,OLD_CACHE';h.window.TIM_HALF_ARCHERY_VFX={mount(){throw Error('Old overlay must not mount')}};
 const done=h.window.TIM_ANIMATIONS.previewResult(.5,5,10,'training'),media=h.find('tim-gag-media');
 assert.equal(media.tagName,'VIDEO');assert.match(media.src,/Tim_Animation_0_5XP_Archer_v2\.mp4/);
 assert.equal(h.find('tim-result-mode').textContent,'DÉMONSTRATION · Résultat non enregistré');
 media.onended();assert.equal(h.find('tim-result-note').textContent,'5 / 10');assert.equal(h.find('tim-result-xp').textContent,'+0,5 XP');assert.equal(h.find('tim-result-reward').hidden,false);
 h.find('tim-anim-skip').onclick();await done;assert.equal(h.frames.size,0);assert.equal(h.timers.size,0);
});
test('half-XP film loads only when requested and can be skipped',async()=>{
 const h=harness();assert.equal(h.find('tim-gag-media'),undefined);
 const done=h.window.TIM_ANIMATIONS.previewResult(.5,5,10,'training');assert.match(h.find('tim-gag-media').src,/Tim_Animation_0_5XP_Archer_v2\.mp4/);
 h.find('tim-anim-skip').onclick();await done;assert.equal(h.body.children.length,0);
});
test('gag replay is visual only, blocked when correction is pending, and disposes mid-animation',async()=>{
 const h=harness();h.window.__TIM_PARENT=true;
 const report=Object.freeze({practice:true,saved:false,submitted:false,xp:0,simulatedXp:15,score:35,total:40});
 const done=h.window.TIM_ANIMATIONS.playParentResult({kind:'sunday'},report);assert.equal(h.find('tim-gag-media').tagName,'CANVAS');assert.match(h.find('tim-result-mode').textContent,/0 XP enregistrés/);
 h.tick(0);h.tick(360);h.find('tim-anim-skip').onclick();await done;assert.equal(h.frames.size,0);assert.equal(report.xp,0);
 await h.window.TIM_ANIMATIONS.playParentResult({kind:'sunday'},{...report,correctionLocked:true});assert.equal(h.body.children.length,0);
});

test('minus-2 film uses actual media, full screen glass, exact Sunday note, and disposes the effect',async()=>{
 const h=harness();let mount=0,dispose=0;h.window.TIM_MINUS2_VFX={mount(layer,media){mount++;assert.equal(layer.attrs['data-minus2'],'true');assert.equal(media.tagName,'VIDEO');return ()=>dispose++;}};
 const done=h.window.TIM_ANIMATIONS.previewResult(-2,12,40,'sunday'),media=h.find('tim-gag-media');
 assert.match(media.src,/^data:video\/mp4;base64,/);assert.equal(h.find('tim-result-note').textContent,'6 / 20');assert.equal(mount,1);
 media.onended();assert.equal(dispose,1);assert.equal(h.find('tim-result-xp').textContent,'-2 XP');assert.equal(h.find('tim-result-reward').hidden,false);
 h.find('tim-anim-skip').onclick();await done;assert.equal(dispose,1);assert.equal(h.body.children.length,0);
});

test('2.5 XP plays the original drift film, consistent score, no misleading balance, no persistence',async()=>{
 const h=harness();const done=h.window.TIM_ANIMATIONS.previewResult(2.5,5,10,'bonus-day'),media=h.find('tim-gag-media');
 assert.equal(media.tagName,'VIDEO');assert.match(media.src,/Tim_Animation_2_5XP_Derapage_v2\.mp4$/);
 assert.equal(h.body.children[0].attrs['data-drift'],'true');assert.equal(h.find('tim-result-mode').textContent,'DÉMONSTRATION · Résultat non enregistré');
 assert.equal(h.find('tim-result-note').textContent,'5 / 10');media.onended();assert.equal(h.find('tim-result-xp').textContent,'+2,5 XP');
 h.find('tim-anim-skip').onclick();await done;assert.equal(h.body.children.length,0);assert.equal(h.timers.size,0);
});

test('4 XP uses the original paint video, correct Sunday score and zero persistence',async()=>{
 const h=harness();const done=h.window.TIM_ANIMATIONS.previewResult(4,24,40,'sunday'),media=h.find('tim-gag-media');
 assert.equal(media.tagName,'VIDEO');assert.match(media.src,/Tim_Animation_4XP_Peinture_v1\.mp4$/);
 assert.equal(h.body.children[0].attrs['data-drift'],'true');assert.equal(h.find('tim-result-mode').textContent,'DÉMONSTRATION · Résultat non enregistré');
 assert.equal(h.find('tim-result-note').textContent,'12 / 20');media.onended();assert.equal(h.find('tim-result-xp').textContent,'+4 XP');
 h.find('tim-anim-skip').onclick();await done;assert.equal(h.body.children.length,0);assert.equal(h.timers.size,0);
});

test('plus-5 cinema is the revised paint film and exact Sunday score, without writing XP',async()=>{
 const h=harness(),done=h.window.TIM_ANIMATIONS.previewResult(5,25,40,'sunday'),media=h.find('tim-gag-media');
 assert.equal(media.tagName,'VIDEO');assert.match(media.src,/Tim_Animation_5XP_PeintureCinema_v2\.mp4/);
 assert.equal(h.find('tim-result-mode').textContent,'DÉMONSTRATION · Résultat non enregistré');
 assert.equal(h.find('tim-result-note').textContent,'12,5 / 20');
 media.onended();assert.equal(h.find('tim-result-xp').textContent,'+5 XP');assert.equal(h.find('tim-result-reward').hidden,false);
 h.find('tim-anim-skip').onclick();await done;assert.equal(h.body.children.length,0);
});
