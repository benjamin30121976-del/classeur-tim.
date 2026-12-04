'use strict';
/* Controle production Maths/Espagnol : versions reellement referees dans HTML.
   Aucune connexion aux comptes, aucun resultat modifie. */
const base='https://classeur-tim-v16.pages.dev/';
const expected={
 'maths-bis-data.js':['246.336898395722','450.24064171123'],
 'maths-geometry-general.js':['Sans rapports connus ni parallélisme donné','r1=r2=t'],
 'maths-bonus-figures.js':['pt.M=pt.A.map','pt[l]=pt.A.map'],
 'maths-free-practice.js':['TIM_MATH_FREE','Nouvelle série de 10 questions','sans note ni XP'],
 'lesson-focus.js':['tim-single-reading','tim-reading-return','MutationObserver'],
 'maths-ent-exercices.js':['ME_ENT_PROGRAMMES','ME_ENT_THALES3',"parent()?'Essayer cette fiche"],
 'maths-parcours.js':['TIM_MATH_ENT.renderDirectory','TIM_INLINE_ENT_DOCUMENTS','function openStudy','Entraînement / Exercices','TIM_MATH_FREE.mount','ME_ENT_THALES3'],
 'boot.js':['mathEntPreviewSubmit','spanishEntTrainingPreview'],
 'app.js':['renderMathOfficialExercises','tim-lesson-tabs','Entraînement / Exercices','tim-home-dashboard','tim-home-daily','bonus-spotlight home-bonus',"exerciseMode==='daily-free'"],
 'parent-unified-results.js':['mathEntProgress'],
 'espagnol-simplifie.js':['spanishEntTrainingPreview','tim-lesson-tabs','Entraînement / Exercices'],
 'espagnol-ent-exact.js':['TIM_PHYSICS_INLINE_PDF','tim-lesson-tabs','Entraînement / Exercices'],
 'anglais-parcours.js':['tim-lesson-tabs','Entraînement / Exercices'],
 'francais-parcours.js':['tim-lesson-tabs','Entraînement / Exercices'],
 'svt-parcours.js':['tim-lesson-tabs','Entraînement / Exercices'],
 'histoire-geographie-parcours.js':['tim-lesson-tabs','Entraînement / Exercices'],
 'physique-chimie-parcours.js':['tim-lesson-tabs','Entraînement / Exercices'],
 'tim-inline-ent-documents.js':['TIM_INLINE_ENT_DOCUMENTS']
};
async function fetchWithTimeout(path,init={}){
 const control=new AbortController(),timer=setTimeout(()=>control.abort(),18000);
 try{
  const response=await fetch(new URL(path,base),{...init,signal:control.signal,redirect:'follow',cache:'no-store'});
  if(!response.ok)throw Error(path+' : HTTP '+response.status);
  return await response.text();
 }finally{clearTimeout(timer);}
}
function pathFromHtml(html,name){
 const literal=name.replaceAll('.','\\.');
 const regex=new RegExp('(?:\\./)?'+literal+'(?:\\?v=[^"\\x27<>\\s]+)?','g');
 const hits=html.match(regex)||[];
 if(!hits.length){
  if(name==='app.js')return './app.js';
  throw Error('Module absent de index.html : '+name);
 }
 const candidate=(hits.find(x=>x.includes('?v='))||hits[0]).replaceAll('&amp;','&');
 return candidate.startsWith('./')?candidate:'./'+candidate;
}
async function audit(){
 const html=await fetchWithTimeout('./');
 if(!html.includes('invite=accueil-commun-20261204'))throw Error('Accueil Invité commun non publié');
 if(!html.includes('defis-fluides=20261204')||!html.includes('tim-home-large-mission'))throw Error('Grandes missions fluides non publiées');
 if(!html.includes('defis=grand-format-20261204')||html.includes('#home-content.tim-home-dashboard .game-challenge'))throw Error('Grand format des défis non publié');
 if(!html.includes('xp=semaine-20261204')||html.includes('<small>Niveau 1</small>'))throw Error('XP hebdomadaires non publiés');
 if(!html.includes('accueil=compact-20261204')||!html.includes('#home-content.tim-home-dashboard'))throw Error('Nouvel accueil non encore publié');
 if(!html.includes('figures=geometrie-20261204'))throw Error('Figures géométriques corrigées non encore publiées');
 if(!html.includes('exercices=maths-20261204')||!html.includes('lecture=unique-20261204')||!html.includes('#matieres-content.tim-single-reading'))throw Error('Écran de lecture unique non encore publié');
 const results={};
 for(const [name,signals] of Object.entries(expected)){
  const path=name==='app.js'?'./app.js?v=pdf-invites-v1&ui=lecons4-20261204&lecture=unique-20261204&exercices=maths-20261204&accueil=compact-20261204&xp=semaine-20261204&defis=grand-format-20261204&defis-fluides=20261204&invite=accueil-commun-20261204':pathFromHtml(html,name),body=await fetchWithTimeout(path);
  for(const signature of signals)if(!body.includes(signature))
   throw Error(name+' : fonction attendue absente : '+signature.slice(0,45));
  if(name==='app.js'&&(!body.includes("s.week.toLocaleString('fr-FR')")||body.includes('XP cumulés')||body.includes('<small>Niveau')||!body.includes('Aucun XP n’est reporté')))throw Error('Affichage XP hebdomadaire incomplet');
  if(name==='app.js'&&(!body.includes('Tim_Defi_Bonus_5XP_Fluide.gif')||!body.includes('tim-home-large-mission tim-home-homework')||!body.includes('Tim_Defi_Du_Jour_Valide.gif')))throw Error('Missions animées incomplètes');
  if(name==='app.js'&&(!body.includes('const student=!window.__TIM_PARENT;')||!body.includes('OBJECTIF : 75 XP')||!body.includes('window.__TIM_GUEST?[]:(window.__CLOUD_ATTEMPTS || [])')||!body.includes('Consulter les questions')))throw Error('Accueil commun ou protection Invité incomplets');
  if(name==='maths-free-practice.js'){
   const sandbox={window:{}};require('node:vm').runInNewContext(body,sandbox,{timeout:1000});
   const free=sandbox.window.TIM_MATH_FREE;
   if(free.ids.length!==25||free.ids.some(id=>free.build(id,34).length!==10||new Set(free.build(id,34).map(q=>q.prompt)).size!==10||JSON.stringify(free.build(id,34))===JSON.stringify(free.build(id,35))))throw Error('Entraînements libres incomplets');
  }
  results[name]={version:path.split('?v=')[1]||'sans-version',checked:signals.length};
 }
 // Lecture publique de deux évaluations existantes, sans tentative ni écriture.
 for(const id of ['MT01','MT15']){
  const json=JSON.parse(await fetchWithTimeout('./api/tim',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'guestLessonQuestions',payload:{id}})}));
  const task=json.data?.task;
  if(task?.questions?.length!==10||task.questions.some(q=>!q.prompt||q.choices?.length!==4||Object.keys(q).some(k=>/^(right|correctIndex|expected|answer|solution|explanation|correction)$/i.test(k))))throw Error('Évaluation publique indisponible ou incomplète : '+id);
  console.log('EVALUATION LECTURE SEULE '+id+' : dix questions sans corrigé');
 }
 const state=JSON.parse(await fetchWithTimeout('./api/status'));
 for(const [key,val] of [['mathEntInteractive',true],['mathEntOriginalTasks',2],['spanishParentPreview',true]]){
  if(state.features?.[key]!==val)throw Error('API status : '+key+' incorrect');
 }
 for(const path of ['./worker/math-ent-training.mjs','./worker/physics-ent-training.mjs']){
  const resp=await fetch(new URL(path,base),{redirect:'manual'});
  if(resp.status!==404)throw Error('Fichier de correction prive publiquement expose : '+path+' HTTP '+resp.status);
 }
 return results;
}
(async()=>{
 let last;
 for(let i=1;i<=8;i++){
  try{
   const result=await audit();
   for(const [name,v] of Object.entries(result))
    console.log('MODULE '+name+' version='+v.version+' fonctions='+v.checked);
   console.log('PASS PRODUCTION ACCUEIL COMMUN INVITE : scripts et styles publiés, API et protection des corrigés confirmées.');
   return;
  }catch(e){last=e;console.error('Essai '+i+'/8 : '+String(e.message||e).slice(0,170));if(i!==8)await new Promise(r=>setTimeout(r,7000));}
 }
 throw last;
})().catch(e=>{console.error('ECHEC CONTROLE PRODUCTION : '+String(e.message||e));process.exitCode=1;});
