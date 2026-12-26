/* Accès public en lecture seule, sans connexion ni accès à Firestore. */
(()=>{'use strict';
const go=document.getElementById('guest-enter');
if(!go)return;
go.addEventListener('click',async()=>{
 if(window.__TIM_GUEST||document.body.classList.contains('ready'))return;
 let course,stale=false;
 try{
  const response=await fetch('/api/tim',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',signal:AbortSignal.timeout(25000),body:JSON.stringify({action:'guestCourseCatalog'})});
  const {data}=await response.json();
  if(!response.ok||![data?.content?.lessons,data?.content?.exercises,data?.additions?.lessons,data?.additions?.exercises].every(Array.isArray))throw Error('catalogue');
  stale=data.catalogueStale===true;
  const {assembleCourse,browserCourseOptions}=await import('./course-catalog.mjs?v=catalogue-commun-v3-20261214-sun40-v1');
  course=assembleCourse({archive:[],timeline:[],verbs:[],persons:[],vocab:[],skillToRemedy:{},...data.content},data.additions,{...browserCourseOptions(window),mixedPlan:data.mixedChallengePlan});
  if(!course.content.lessons.length)throw Error('catalogue vide');
 }catch(e){document.getElementById('access-status').textContent='Catalogue complet momentanément indisponible. Réessaie dans quelques instants.';return;}
 window.__TIM_GUEST=true;window.__TIM_PARENT=false;
 window.__TIM_GUEST_CATALOG_INCOMPLETE=stale;
 window.__TIM_CHALLENGES=course.challenges;
 window.__TIM_NEXT_DAILY=course.challenges.dailyIds[0]||null;
 window.__TIM_DATA=course.content;window.__CLOUD_ATTEMPTS=[];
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
 const guestPdf=async(action,payload)=>{
  const response=await fetch('/api/tim',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify({action,payload})});
  if(!response.ok){
   const data=await response.json().catch(()=>({}));
   const code=/^[a-z0-9-]{1,80}$/.test(data?.error||'')?data.error:'document-unavailable';
   throw Error('Document indisponible ('+response.status+' · '+code+').');
  }
  return response;
 };
 // Dédupliquer les requêtes simultanées sans conserver de PDF ni de droits
 // dans un cache persistant. Une lecture ultérieure revérifie l'autorisation.
 const pending=new Map();
 function once(key,loader){
  if(pending.has(key))return pending.get(key);
  const p=Promise.resolve().then(loader).finally(()=>pending.delete(key));pending.set(key,p);return p;
 }
 const attachments={
  list:(kind,id)=>once('list:'+kind+':'+id,async()=>(await (await guestPdf('guestPdfList',{kind,id})).json()).data),
  read:({id})=>once('read:'+id,async()=>(await guestPdf('guestPdfRead',{id})).blob())
 };
 window.__TIM_BRIDGE={attachments,submit:async()=>{throw Error('Accès invité : aucune validation autorisée.');},refresh:async()=>[],notifyAlert:()=>{}};
 document.getElementById('access').hidden=true;document.body.classList.add('ready','guest-mode');
 document.getElementById('account-name').textContent=window.__TIM_GUEST_CATALOG_INCOMPLETE?'Mode invité · Lecture seule · Catalogue hors synchronisation':'Mode invité · Lecture seule';
 document.querySelectorAll('[data-nav="parent"]').forEach(b=>b.hidden=true);
 document.getElementById('logout-button').textContent='Quitter la visite';
 document.getElementById('logout-button').onclick=()=>location.reload();
 const script=document.createElement('script');script.src='./app.js?v=corrections-verification-20261226&ui=lecons4-20261204&lecture=unique-20261204&exercices=maths-20261204&accueil=compact-20261204&xp=semaine-20261204&defis=grand-format-20261204&defis-fluides=20261204&invite=accueil-commun-20261204&ent-revision=20261207-v3&maths=maths-rangement-20261208&parent=parent-commun-20261208&layout=parent-pages-v2&es=espagnol-rangement-20261208&pc=physique-rangement-20261208&en=anglais-rangement-20261208&free=anglais-libre-20261208&exmenu=mobile-20261208&study=20261214-v6&sun40=20261220-v1';script.onerror=()=>{document.body.classList.remove('ready');document.getElementById('access').hidden=false;document.getElementById('access-status').textContent='Impossible de charger la visite.';};
 script.onload=()=>window.TIM_INTRO_SHOW?.();document.body.append(script);
});
})();
