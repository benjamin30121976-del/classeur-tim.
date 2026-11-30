/* Accès public en lecture seule, sans connexion ni accès à Firestore. */
(()=>{'use strict';
const go=document.getElementById('guest-enter');
if(!go)return;
go.addEventListener('click',async()=>{
 if(window.__TIM_GUEST||document.body.classList.contains('ready'))return;
 let source,missionSource,mixed;
 try{
  const response=await fetch('/api/tim',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',signal:AbortSignal.timeout(25000),body:JSON.stringify({action:'guestCourseCatalog'})});
  const {data}=await response.json();
  if(!response.ok||!Array.isArray(data?.content?.lessons)||!Array.isArray(data?.content?.exercises))throw Error('catalogue');
  missionSource=data.content;
  mixed=data.mixedChallengePlan;
  const lessons=new Map(data.content.lessons.map(l=>[l.id,l]));
  for(const l of window.TIM_MATHS_BIS_PACK?.lessons||[])if(!lessons.has(l.id))lessons.set(l.id,l);
  const exercises=new Map(data.content.exercises.map(e=>[e.id,e]));
  const versions=data.additions.lessons.filter(l=>l?.id&&Array.isArray(l.blocks));
  for(const l of versions.filter(l=>!l.replacesId))lessons.set(l.id,l);
  for(const l of versions.filter(l=>l.replacesId).sort((a,b)=>String(a.savedAt||'').localeCompare(String(b.savedAt||'')))){if(/^[A-Za-z][A-Za-z0-9_-]{1,35}$/.test(l.replacesId))lessons.set(l.replacesId,{...l,id:l.replacesId,revisionId:l.id});}
  for(const e of data.additions.exercises)if(e?.id&&Array.isArray(e.questions))exercises.set(e.id,e);
  source={lessons:[...lessons.values()],exercises:[...exercises.values()]};
 }catch(e){document.getElementById('access-status').textContent='Catalogue complet momentanément indisponible. Réessaie dans quelques instants.';return;}

 if(!source||!Array.isArray(source.lessons)||!source.lessons.length){document.getElementById('access-status').textContent='Le catalogue public est indisponible.';return;}
 window.__TIM_GUEST=true;window.__TIM_PARENT=false;
 const {setupMissions}=await import('./missions-v18.mjs');
 const missionInput=window.TIM_SPANISH_ENT_EXACT?{...missionSource,exercises:missionSource.exercises.filter(e=>!String(e.subject||'').toLowerCase().includes('espagnol'))}:missionSource;
 const plan=setupMissions(missionInput,new Date(),window.TIM_SPANISH_EDU);window.__TIM_CHALLENGES=plan.meta;
 let base=window.TIM_APPLY_SPANISH_NOV05?.(source)||source;
 const shared=mixed?.day===plan.meta.today&&Array.isArray(mixed.exercises)?mixed.exercises:[];
 const mixedIds=new Set(shared.map(x=>x.id));
 const retained=base.exercises.filter(x=>!/^DAY_20\d{6}(?:_\d{2})?$/.test(String(x.id||''))&&!mixedIds.has(x.id));
 const ids=new Set(retained.map(x=>x.id));
 const planned=new Map(plan.exercises.filter(x=>!shared.length||x.kind!=='daily').map(x=>[x.id,x]));
 for(const x of shared)planned.set(x.id,x);
 base={...base,exercises:[...retained,...[...planned.values()].filter(x=>!ids.has(x.id))]};
 if(window.TIM_SPANISH_ENT_EXACT){
  const notSpanish=x=>!String(x?.subject||'').toLowerCase().includes('espagnol');
  base={...base,lessons:base.lessons.filter(x=>notSpanish(x)||x.id==='L14'||x.timEntBatch===true),
   exercises:base.exercises.filter(x=>notSpanish(x)||/^ESE_L14_0[1-3]$/.test(String(x?.id||''))||x.timEntBatch===true)};
 }
 const lessons=new Map(base.lessons.map(x=>[x.id,x]));
 for(const pack of [window.TIM_PHYSIQUE_PACK,window.TIM_ANGLAIS_PACK])
  for(const item of pack?.lessons||[])if(item?.id&&!lessons.has(item.id))lessons.set(item.id,item);
 window.__TIM_DATA={...base,lessons:[...lessons.values()]};window.__CLOUD_ATTEMPTS=[];
 // Defense in depth: optional exercise packs must never expose answer keys to guests.
 const hidden=new Set(['right','also','why','expected','answer','answers','answerKey','answerKeys','solution','solutions','correction','corrections','explanation','rubric']);
 const strip=value=>Array.isArray(value)?value.map(strip):value&&typeof value==='object'?Object.fromEntries(Object.entries(value).filter(([key])=>!hidden.has(key)).map(([key,item])=>[key,strip(item)])):value;
 window.__TIM_DATA={...window.__TIM_DATA,exercises:strip(window.__TIM_DATA.exercises)};
 // Conserver le catalogue espagnol public lorsque les originaux ENT privés
 // ne sont pas accessibles à un visiteur. Aucun accès aux pièces privées.
 window.TIM_GUEST_QUESTIONS=async(id,host)=>{
  host.textContent='Chargement des questions…';
  try{
   const response=await fetch('/api/tim',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'guestLessonQuestions',payload:{id}})});
   const data=await response.json();const task=data.data?.task;
   if(!response.ok||!Array.isArray(task?.questions))throw Error('Questionnaire indisponible');
   const make=(tag,value)=>{const e=document.createElement(tag);e.textContent=String(value??'');return e;};
   host.replaceChildren(make('h3',task.title||'Questionnaire'),make('p',task.questions.length+' questions · consultation sans note ni XP'));
   task.questions.forEach((q,i)=>{
    const block=make('section','');block.className='panel';
    block.append(make('h4','Question '+(i+1)),make('p',q.prompt||q.q||q.question||q.text||q.statement||q.enonce||''));
    const choices=q.choices||q.options;
    if(Array.isArray(choices)){const list=make('ol','');choices.forEach(c=>list.append(make('li',typeof c==='object'&&c!==null?(c.label??c.text??c.value??''):c)));block.append(list);}
    host.append(block);
   });
  }catch(e){host.textContent='Impossible de charger le questionnaire. Réessaie plus tard.';}
 };
 window.__TIM_BRIDGE={submit:async()=>{throw Error('Accès invité : aucune validation autorisée.');},refresh:async()=>[],notifyAlert:()=>{}};
 document.getElementById('access').hidden=true;document.body.classList.add('ready','guest-mode');
 document.getElementById('account-name').textContent=window.__TIM_GUEST_CATALOG_INCOMPLETE?'Mode invité · Lecture seule · Catalogue hors synchronisation':'Mode invité · Lecture seule';
 document.querySelectorAll('[data-nav="parent"]').forEach(b=>b.hidden=true);
 document.getElementById('logout-button').textContent='Quitter la visite';
 document.getElementById('logout-button').onclick=()=>location.reload();
 const script=document.createElement('script');script.src='./app.js?v=invite-questions-20261130-v6';script.onerror=()=>{document.body.classList.remove('ready');document.getElementById('access').hidden=false;document.getElementById('access-status').textContent='Impossible de charger la visite.';};
 script.onload=()=>window.TIM_INTRO_SHOW?.();document.body.append(script);
});
})();
