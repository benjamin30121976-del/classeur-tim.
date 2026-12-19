/* Entraînements espagnols, une seule validation, synchronisés par Firebase.
   Mode invité : lecture seule. Parent : consultation des notes/corrections.
   Pas de remise à zéro, XP +1/+0,5/0 selon la note si la copie est enregistrée, pas de correction inventée si serveur indisponible. */
(()=>{'use strict';
const ENGINE=window.TIM_SPANISH_TRAINING_ENGINE;
const familyTask=async id=>window.__TIM_BRIDGE.familySpanishLegacyTask(id);
const taskCache=new Map();
const loadTask=async id=>{if(!taskCache.has(id))taskCache.set(id,await familyTask(id));return taskCache.get(id);};
const COURSE=()=>window.TIM_SPANISH_EDU||{};
const GUIDE=()=>window.TIM_SPANISH_REINFORCEMENT;
const esc=x=>String(x??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const draftKey=id=>"tim_spanish_unique_training_draft_v1_"+id;
const draft=id=>{try{const d=JSON.parse(localStorage.getItem(draftKey(id))||"null");return Array.isArray(d)&&d.length===10?d.map(v=>String(v??"")):null;}catch(e){return null;}};
const saveDraft=(id,answers)=>{try{localStorage.setItem(draftKey(id),JSON.stringify(answers));}catch(e){}};
const clearDraft=id=>{try{localStorage.removeItem(draftKey(id));}catch(e){}};
const progress=()=>window.__TIM_GUEST?{status:'guest',message:'Mode invité : consultation des questions sans note ni XP.',attempts:[]}:window.__TIM_SPANISH_PROGRESS||{status:'loading',attempts:[]};
const found=id=>{if(window.__TIM_GUEST)return null;const cloud=(progress().attempts||[]).find(a=>a.id===id),cached=localAttempt(id);if(!cloud)return cached;if(cached&&Array.isArray(cached.items)&&cached.items.length===10)return {...cloud,score:cached.score,items:cached.items,localOnly:false};return cloud;};
const isTim=()=>!window.__TIM_GUEST&&!window.__TIM_PARENT;

/* Mode transitoire, à distinguer du compte Firebase. Aucune réponse n'est perdue
   à cause d'une erreur de publication du serveur ; les copies restent sur cet appareil. */
const COMPLETED_KEY="tim_spanish_training_completed_local_v1";
function readLocal(){
 try{const x=JSON.parse(localStorage.getItem(COMPLETED_KEY)||"{}");
  return x&&typeof x==="object"&&!Array.isArray(x)?x:{};}catch(e){return {};}
}
function storeLocal(report,answers){
 try{
  const saved=readLocal();
  if(saved[report.id])return saved[report.id];
  const item={...report,answers,submitted:true,localOnly:!report.cloudSaved,xp:report.cloudSaved?Number(report.xp||0):0,submittedAt:new Date().toISOString()};
  saved[report.id]=item;localStorage.setItem(COMPLETED_KEY,JSON.stringify(saved));
  return item;
 }catch(error){throw Error("Stockage local indisponible. Les réponses restent en brouillon, mais aucun exercice n’a été validé.");}
}
function markCloudSaved(id,serverXp){
 try{
  const x=readLocal();
  if(!x[id]||x[id].cloudSaved)return;
  x[id]={...x[id],localOnly:false,cloudSaved:true,xp:Number.isFinite(serverXp)?serverXp:Number(x[id].xp||0)};
  localStorage.setItem(COMPLETED_KEY,JSON.stringify(x));
 }catch(e){}
}
function localAttempt(id){return isTim()?readLocal()[id]||null:null;}
let syncing=false;
async function syncPending(){
 if(syncing||!isTim()||progress().status!=='ok'||!window.__TIM_BRIDGE?.trainingSubmit)return;
 const entries=Object.entries(readLocal()).filter(([id,item])=>item.localOnly&&!item.cloudSaved);
 if(!entries.length)return;
 syncing=true;
 try{
  for(const [id,item] of entries){
   const known=(progress().attempts||[]).find(a=>a.id===id);
    if(known){markCloudSaved(id,known.xp);continue;}
   if(!Array.isArray(item.answers)||item.answers.length!==10)continue;
   try{
    const report=await window.__TIM_BRIDGE.trainingSubmit(id,item.answers);
    if(report?.submitted)markCloudSaved(id,report.xp);
   }catch(error){
    if(String(error.code||"").includes("already-exists")){
     await window.__TIM_BRIDGE.trainingProgress();
     const restored=(progress().attempts||[]).find(a=>a.id===id);
      if(restored)markCloudSaved(id,restored.xp);
    }
   }
  }
 }finally{syncing=false;}
}

function listIds(lesson){return ["Q","W"].flatMap(mode=>[1,2,3,4,5].map(n=>"SP"+mode+"_"+lesson+"_0"+n));}
function count(lesson){return listIds(lesson).filter(id=>found(id)).length;}
function progressLabel(lesson){const n=count(lesson);return n+" / 10 exercices terminés";}
function mount(root,{lesson,onBack,onHelp,onLesson}){
 const slot=root.querySelector("#spx-training-list");if(!slot)return;
 let currentId=null;
 function drawList(){
  currentId=null;
  const p=progress(),ready=window.__TIM_PARENT||window.__TIM_GUEST||p.status==='ok'||(['unavailable','local'].includes(p.status)&&isTim());
  const header=(ready?'<p class="spx-training-status">'+progressLabel(lesson)+'</p>'+
   '<div class="spx-training-track" role="progressbar" aria-label="Exercices terminés" aria-valuenow="'+count(lesson)+'" aria-valuemin="0" aria-valuemax="10"><span style="width:'+(count(lesson)*10)+'%"></span></div>':'')+
   (['unavailable','local'].includes(p.status)&&isTim()?'<p class="spx-training-warning"><strong>Mode provisoire :</strong> les réponses, les notes et les corrections sont enregistrées uniquement sur cet appareil. Ton parent ne les voit pas encore sur son compte. Ne supprime pas les données du navigateur. Le transfert vers Firebase sera tenté quand il sera disponible.</p>':
    p.status!=='ok'?'<p class="spx-training-warning">'+esc(p.message||'Chargement du suivi des exercices…')+'</p>':'');
  const section=mode=>'<h4 class="spx-training-group-title">'+(mode==='Q'?'5 exercices QCM':'5 exercices à écrire')+'</h4>'+
   Array.from({length:5},(_,j)=>{
    const id='SP'+mode+'_'+lesson+'_0'+(j+1),done=found(id),saved=window.__TIM_GUEST||window.__TIM_PARENT?null:draft(id),name=mode==='Q'?'QCM '+(j+1):'Écriture '+(j+1);
    const detail=window.__TIM_PARENT?'Essai Parent · 10 questions':done?'Terminé · '+(done.score===null?'Note à consulter depuis le compte Parent':done.score+'/10')+' · '+(done.localOnly?'Sur cet appareil · ':'')+'Voir le bilan':
     saved&&saved.some(v=>v.trim())?'En cours sur cet appareil · Reprendre':
     'À faire · 10 questions';
    return '<button type="button" class="spx-training-item'+(done?' is-done':'')+'" data-training-id="'+id+'"'+
     (!ready?' disabled title="Sauvegarde indisponible"':'')+'>'+
     '<span class="spx-training-state" aria-hidden="true">'+(done?'✓':String(j+1))+'</span>'+
     '<span><strong>'+name+'</strong><small>'+esc(detail)+'</small></span>'+
     '<span aria-hidden="true">›</span></button>';
   }).join('');
  slot.innerHTML=header+section('Q')+section('W')+
   '<p class="spx-note">'+(window.__TIM_PARENT?'Essais Parent rejouables, sans note, copie ni XP de Tim.':'Une seule tentative par exercice. Après validation, tu peux relire les réponses et les corrections, mais pas recommencer. Chaque exercice peut rapporter +1, +0,5 ou 0 XP selon la note ; les défis ont un barème distinct.')+'</p>';
  slot.querySelectorAll('[data-training-id]').forEach(b=>b.onclick=()=>openExercise(b.dataset.trainingId));
 }
 async function openExercise(id){
  if(window.__TIM_GUEST){currentId=id;slot.replaceChildren();const back=document.createElement('button');back.textContent='Retour aux exercices';back.onclick=drawList;const host=document.createElement('div');slot.append(back,host);const response=await fetch('/api/tim',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'guestLessonQuestions',payload:{id}})});const task=(await response.json()).data?.task;if(!task||!Array.isArray(task.questions)){host.textContent='Questionnaire indisponible';return;}task.questions.forEach((q,i)=>{const block=document.createElement('section');const title=document.createElement('h4');title.textContent='Question '+(i+1);const prompt=document.createElement('p');prompt.textContent=q.prompt;block.append(title,prompt);if(Array.isArray(q.choices)){const list=document.createElement('ol');q.choices.forEach(c=>{const li=document.createElement('li');li.textContent=c;list.append(li);});block.append(list);}host.append(block);});return;}
  const task=await loadTask(id);if(!task)return;
  currentId=id;
  const done=found(id);
  if(done&&!window.__TIM_PARENT){drawReview(done);return;}
  // L'exercice déjà terminé s'ouvre directement, sans animation.
  try{if(isTim())await window.TIM_ANIMATIONS?.playOpening?.();}
  catch(error){console.warn('Animation espagnol ignorée',error);}
  const parent=!!window.__TIM_PARENT&&!window.__TIM_GUEST;
  const canAnswer=parent||isTim()&&['ok','local','unavailable'].includes(progress().status);
  const prev=parent?Array(10).fill(''):(draft(id)||Array(10).fill(''));
  const title=task.mode==='Q'?'QCM '+task.series:'Écriture '+task.series;
  const blocks=task.questions.map((q,i)=>{
   const canListen=/^(Que signifie en français|Écris en français)/.test(q.prompt);
   const audio=canListen?'<span class="spx-training-audio"><button type="button" class="spx-listen" data-say-es="'+esc(q.source)+'">Écouter</button><button type="button" class="spx-listen" data-say-speed="slow" data-say-es="'+esc(q.source)+'">Lentement</button></span>':'';
   const control=q.type==='mc'?'<div class="spx-training-options">'+q.choices.map((x,k)=>'<label><input type="radio" name="q'+i+'" value="'+k+'"'+(prev[i]===String(k)?' checked':'')+(canAnswer?'':' disabled')+'><span>'+esc(x)+'</span></label>').join('')+'</div>':
    '<input class="spx-training-text" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" data-response="'+i+'" value="'+esc(prev[i])+'" placeholder="Écris ta réponse" maxlength="300"'+(canAnswer?'':' disabled')+'>';
   return '<fieldset class="spx-training-question"><legend>Question '+(i+1)+' / 10</legend><p>'+esc(q.prompt)+'</p>'+audio+control+'</fieldset>';
  }).join('');
  slot.innerHTML='<button class="spx-training-back" type="button" id="spx-training-return">← Liste des exercices</button>'+
   '<h3>'+title+' — '+esc(COURSE()[lesson].name)+'</h3>'+
   '<p class="spx-training-reminder">'+(parent?'Essai Parent : rejouable, sans enregistrement, note ni XP de Tim.':'Une seule validation définitive. Tu pourras ensuite consulter la correction et la note, sans rejouer. +1 XP dès 7/10, +0,5 dès 5/10, sinon 0 XP.')+'</p>'+
   '<p class="spx-training-method"><strong>Méthode :</strong> '+esc(GUIDE()?.DATA?.[lesson]?.steps?.[0]||'Lis bien la consigne avant de répondre.')+' Les mises en situation libres restent accessibles depuis la page précédente.</p>'+
   (['unavailable','local'].includes(progress().status)&&isTim()?'<p class="spx-training-warning">Sauvegarde provisoire sur ce téléphone seulement : synchronisation avec le compte Tim en attente.</p>':'')+
   (!canAnswer?'<p class="spx-training-warning">Seul le compte Tim peut répondre et enregistrer une note.</p>':'')+
   '<form id="spx-training-form">'+blocks+
   (canAnswer?'<div id="spx-training-check" aria-live="polite"></div><button class="spx-button" type="submit" id="spx-training-submit">Vérifier mes 10 réponses</button>':'')+
   '</form>';
  slot.querySelector('#spx-training-return').onclick=drawList;
  if(!canAnswer)return;
  const form=slot.querySelector('#spx-training-form'),check=slot.querySelector('#spx-training-check');
  const read=()=>task.questions.map((q,i)=>q.type==='mc'?
   (form.querySelector('input[name="q'+i+'"]:checked')?.value||'') :
   (form.querySelector('[data-response="'+i+'"]')?.value||'').trim());
  form.addEventListener('input',()=>{if(!parent)saveDraft(id,read());check.replaceChildren();});
  form.addEventListener('change',()=>{if(!parent)saveDraft(id,read());check.replaceChildren();});
  form.onsubmit=e=>{
   e.preventDefault();
   const values=read(),missing=task.questions.findIndex((q,i)=>!String(values[i]).trim());
   if(missing>=0){check.innerHTML='<p class="spx-training-warning">Réponds d’abord à la question '+(missing+1)+'.</p>';return;}
   if(parent){
    const submit=slot.querySelector('#spx-training-submit');submit.disabled=true;
    check.textContent='Calcul de la correction…';
    window.__TIM_BRIDGE.familySpanishLegacyReview(id,values).then(async report=>{
     if(currentId!==id||!submit.isConnected)return;
     if(!Number.isFinite(report?.score)||report.items?.length!==10)throw Error('Correction incomplète.');
     await drawReview(report);
     try{await window.TIM_ANIMATIONS?.playParentResult?.({kind:'training'},report);}catch(error){console.warn('Animation Parent indisponible',error);}
    }).catch(error=>{if(submit.isConnected){submit.disabled=false;check.textContent='Essai non enregistré : '+String(error.message||error);}});
    return;
   }
   check.innerHTML='<p class="spx-training-warning">Attention : après validation, cet exercice sera terminé définitivement. Tu pourras consulter la correction, mais pas le refaire.</p><button type="button" class="spx-button" id="spx-training-confirm">Confirmer la validation définitive</button>';
   const button=check.querySelector('#spx-training-confirm');
   button.onclick=async()=>{
    button.disabled=true;button.textContent='Enregistrement en cours…';
    try{
     if(['unavailable','local'].includes(progress().status)){saveDraft(id,values);throw Error('Connexion nécessaire pour valider et obtenir le corrigé.');}
     if(!window.__TIM_BRIDGE?.trainingSubmit)throw Error('Service non disponible.');
     const report=await window.__TIM_BRIDGE.trainingSubmit(id,values);
     if(!report?.submitted||!report.cloudSaved)throw Error('Confirmation serveur incomplète.');
     const scored=await window.__TIM_BRIDGE.familySpanishLegacyReview(id,values);
     const local=storeLocal({...scored,mode:task.mode,series:task.series,lessonId:task.lesson,cloudSaved:true,xp:report.xp},values);
     clearDraft(id);drawReview(local);
     // La correction vient d'être rendue ; seules les valeurs du serveur donnent les XP.
     try{await window.TIM_ANIMATIONS?.playResult?.({kind:'training'},
      {xp:Number(report.xp),score:Number(scored.score),total:10,correctionStatus:'released'});}
     catch(error){console.warn('Animation XP espagnol ignorée',error);}
    }catch(error){
     // Vérifier d'abord si le serveur a bien enregistré la tentative malgré
     // une réponse réseau perdue ; ne jamais permettre une deuxième tentative.
     try{await window.__TIM_BRIDGE?.trainingProgress?.();}catch(e){}
     const cloud=(progress().attempts||[]).find(a=>a.id===id);
     if(cloud){clearDraft(id);drawReview(cloud);return;}
     // Sans confirmation Firebase, garder une unique copie locale explicite
     // plutôt que de laisser le travail effectué par Tim disparaître.
     try{
      const evaluated=await window.__TIM_BRIDGE.familySpanishLegacyReview(id,values);
      const local=storeLocal({...evaluated,mode:task.mode,series:task.series,lessonId:task.lesson},values);
      clearDraft(id);drawReview(local);
     }catch(err){
      check.innerHTML='<p class="spx-training-warning">Enregistrement indisponible. Les réponses restent en brouillon sur cet appareil : '+esc(err.message||error.message||'Erreur')+'.</p>';
     }
    }
   };
  };
 }
 async function drawReview(record){
  currentId=record.id;
  const task=await loadTask(record.id);
  if(!task){drawList();return;}
  if(!Array.isArray(record.items)||record.items.length!==10){
   slot.innerHTML='<button class="spx-training-back" type="button" id="spx-training-return">← Liste des exercices</button>'+
    '<h3>Exercice terminé · '+(task.mode==='Q'?'QCM ':'Écriture ')+task.series+'</h3>'+
    '<p class="spx-training-score">Exercice enregistré dans le compte · '+esc(Number(record.xp||0).toLocaleString('fr-FR'))+' XP</p>'+ 
    '<p class="spx-note">Cet exercice ne peut pas être rejoué. Ses réponses ne sont pas disponibles sur cet appareil. Le Parent peut consulter son bilan.</p>';
   slot.querySelector('#spx-training-return').onclick=drawList;
   return;
  }
  const practice=record.practice===true;
  const perfect=Number(record.score)===10&&record.items.length===10&&record.items.every(item=>item.correct===true);
  const answerText=(item,i)=>task.questions[i].type==='mc'?(task.questions[i].choices[Number(item.response)]||item.response):item.response;
  const review='<details class="spx-panel spx-exercise-review"><summary>Revoir mon exercice — questions et réponses</summary>'+
   record.items.map((item,i)=>'<p><strong>Question '+(i+1)+' : '+esc(item.prompt||task.questions[i].prompt)+'</strong></p>'+
    '<p>Ma réponse : '+esc(answerText(item,i))+'</p>').join('')+'</details>';
  slot.innerHTML='<button class="spx-training-back" type="button" id="spx-training-return">← Liste des exercices</button>'+
   '<h3>Exercice terminé · '+(task.mode==='Q'?'QCM ':'Écriture ')+task.series+'</h3>'+
   '<p class="spx-training-score">'+(practice?'Simulation Parent : ':record.localOnly?'Résultat conservé sur cet appareil : ':'Résultat enregistré dans le compte : ')+record.score+' / 10 · '+(practice?esc(window.TIM_ANIMATIONS.parentXpLabel(record))+' · 0 XP enregistrés':record.localOnly?'XP à confirmer':esc(Number(record.xp||0).toLocaleString('fr-FR'))+' XP')+'</p>'+
   (record.localOnly?'<p class="spx-training-warning">Résultat conservé localement. Il sera synchronisé avec le compte Tim dès que Firebase sera disponible.</p>':'')+
   '<p class="spx-note">'+(perfect?'10/10 : toutes les réponses sont correctes. Aucune correction nécessaire.':practice?'Les erreurs sont expliquées ci-dessous. Tu peux refaire cet essai.':'Une seule tentative. Les erreurs sont expliquées ci-dessous.')+'</p>'+
   review+
   (perfect?'':record.items.map((item,i)=>({item,i})).filter(x=>!x.item.correct).map(({item,i})=>'<section class="spx-training-correction bad">'+
    '<h4>Question '+(i+1)+' · À revoir</h4>'+
    '<p>'+esc(item.prompt||task.questions[i].prompt)+'</p>'+
    '<p><strong>Ta réponse :</strong> '+esc(answerText(item,i))+'</p>'+
    '<p><strong>Réponse attendue :</strong> '+esc(item.expected)+'</p>'+
    '<p>'+esc(item.explanation||'')+'</p>'+
    '<p class="spx-error-tip"><strong>Pour comprendre :</strong> '+esc(GUIDE()?.errorHint(lesson,task.questions[i])||'Reviens à la leçon et observe l’exemple.')+'</p></section>').join(''))+
   (perfect?'':'<div class="spx-correction-next"><h4>Pour comprendre les erreurs</h4><p>'+esc(GUIDE()?.difficulty(lesson)||'Reprends la leçon et vérifie les exemples.')+'</p>'+
   '<button type="button" class="spx-button subtle" id="spx-review-lesson">Revoir la leçon expliquée</button>'+
   '<button type="button" class="spx-button subtle" id="spx-review-help">Je n’ai pas compris</button></div>')+
   '<p class="spx-note">Pour continuer sans changer ta note, utilise les mises en situation libres ou les bonus XP de l’accueil.</p>';
  slot.querySelector('#spx-training-return').onclick=drawList;
  if(practice){
   const replay=document.createElement('button');replay.type='button';replay.className='spx-button';replay.textContent='Revoir l’animation de ma note';replay.onclick=()=>window.TIM_ANIMATIONS?.playParentResult?.({kind:'training'},record);
   const retry=document.createElement('button');retry.type='button';retry.className='spx-button';retry.textContent='Recommencer un essai Parent';retry.onclick=()=>openExercise(record.id);
   slot.append(replay,retry);
  }
  if(!perfect){
   slot.querySelector('#spx-review-lesson').onclick=()=>onLesson?.();
   slot.querySelector('#spx-review-help').onclick=()=>onHelp?.();
  }
 }
 drawList();
 const update=()=>{if(!currentId){drawList();syncPending().then(()=>{if(!currentId)drawList();}).catch(()=>{});}};
 document.addEventListener('tim-spanish-training-progress',update,{once:true});
 if(progress().status==='ok')syncPending().then(()=>{if(!currentId)drawList();}).catch(()=>{});
 if(window.__TIM_BRIDGE?.trainingProgress&&progress().status!=='ok'){
  window.__TIM_BRIDGE.trainingProgress().catch(()=>{});
 }
 return {refresh:drawList};
}
function renderParentProgress(root){
 const box=document.createElement('section');box.className='panel spx-parent-progress';
 box.innerHTML='<h3>Espagnol — suivi des 150 entraînements</h3><div id="spx-parent-progress-list"></div>';
 root.append(box);
 const slot=box.querySelector('#spx-parent-progress-list');
 const render=()=>{
  const p=progress();if(p.status!=='ok'){slot.innerHTML='<p class="spx-training-warning">'+esc(p.message||'Chargement du suivi…')+'</p>';return;}
  const ids=Object.keys(COURSE()),total=(p.attempts||[]).length;
  const complete=(p.attempts||[]).filter(a=>a.score!==null&&Array.isArray(a.items)&&a.items.length===10);
  const wrong=complete.flatMap(a=>a.items.filter(it=>it.correct===false).map(it=>({lesson:a.lessonId,item:it})));
  const difficulties=ids.map(ref=>({
    ref,name:COURSE()[ref].name,
    wrong:wrong.filter(x=>x.lesson===ref).length,
    count:complete.filter(a=>a.lessonId===ref).length
  })).filter(x=>x.wrong>0).sort((a,b)=>b.wrong-a.wrong);
  const diagnosis=complete.length?
   '<section class="spx-parent-diagnostic"><h4>Notions à revoir en priorité</h4>'+
   '<p>'+wrong.length+' réponse(s) incorrecte(s) sur '+(complete.length*10)+' questions corrigées dans les entraînements réalisés. Ce bilan n’est pas une note de l’ENT.</p>'+
   (difficulties.length?'<ol>'+difficulties.slice(0,5).map(x=>'<li><strong>'+esc(x.name)+'</strong> : '+x.wrong+' erreur(s) sur '+x.count+' exercice(s). <span>'+esc(GUIDE()?.DATA?.[x.ref]?.pitfall||'Revoir la leçon.')+'</span></li>').join('')+'</ol>':'<p>Aucune erreur dans les exercices corrigés.</p>')+'</section>':
   '<p class="spx-note">Le diagnostic apparaîtra après le premier exercice terminé par Tim.</p>';
  slot.innerHTML='<p><strong>'+total+' / 150</strong> exercices terminés par Tim. Une seule note par exercice, sans meilleure note ni seconde tentative.</p>'+diagnosis+
   ids.map(id=>{
    const attempts=listIds(id).map(key=>found(key)).filter(Boolean);
    return '<details class="spx-parent-chapter"><summary>'+esc(COURSE()[id].name)+' — '+attempts.length+'/10 fait(s)</summary>'+
     (attempts.length?attempts.map(a=>'<details class="spx-parent-result"><summary>'+(a.mode==='Q'?'QCM ':'Écriture ')+a.series+' — '+(a.score===null?'note indisponible':a.score+'/10')+'</summary>'+
      (a.items||[]).map((it,i)=>'<p><strong>Question '+(i+1)+'</strong> : '+esc(it.prompt)+'<br>Tim : '+esc(it.response)+' · attendu : '+esc(it.expected)+' · '+(it.correct?'correct':'à revoir')+(!it.correct?' · <strong>Conseil :</strong> '+esc(GUIDE()?.errorHint(id,taskCache.get(a.id)?.questions?.[i])||'Revoir le cours.'):'')+'</p>').join('')+'</details>').join(''):'<p>Aucun exercice terminé.</p>')+'</details>';
   }).join('')+
   '<button type="button" class="spx-button subtle" id="spx-parent-refresh">Actualiser le suivi</button>';
  slot.querySelector('#spx-parent-refresh').onclick=async()=>{
   const b=slot.querySelector('#spx-parent-refresh');b.disabled=true;b.textContent='Actualisation…';
   try{await window.__TIM_BRIDGE.trainingProgress();}catch(e){}render();
  };
 };
 render();
 document.addEventListener('tim-spanish-training-progress',render,{once:true});
}
window.TIM_SPANISH_TRAINING_UI={mount,progressLabel,renderParentProgress,listIds};
})();
