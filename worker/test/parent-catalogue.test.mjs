import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {TESTABLE} from '../server.mjs';
import {TIM_UID,PARENT_UID} from '../auth.mjs';
const main={lessons:[{id:'ENT',title:'Cours',blocks:[]}],exercises:[{id:'E',questions:[{q:'Question',right:'reponse',why:'correction'}]}]};
function database(fail=false){
 const operations=[];
 return {operations,get:async path=>{operations.push(['get',path]);return main;},
 list:async name=>{operations.push(['list',name]);if(fail)throw Object.assign(Error('quota'),{code:'firestore-limit-429'});
 return name==='lessons'?[{id:'BIS',data:{payloadJson:JSON.stringify({id:'BIS',title:'BIS',blocks:[]})}}]:
 [{id:'EX',data:{payloadJson:JSON.stringify({id:'EX',questions:[{q:'Question',right:1}],title:'Exercice'})}}];}};
}
test('mêmes références ENT et BIS, réponses Parent uniquement',async()=>{
 const db=database();
 const parent=await TESTABLE.parentCourseContent(db,PARENT_UID);
 const tim=await TESTABLE.courseContent(db,TIM_UID);
 assert.deepEqual(parent.content.lessons,tim.content.lessons);
 assert.deepEqual(parent.additions.lessons,tim.additions.lessons);
 assert.equal(parent.content.exercises[0].questions[0].right,'reponse');
 assert.equal(parent.additions.exercises[0].questions[0].right,1);
 assert.equal(tim.content.exercises[0].questions[0].right,undefined);
 assert.equal(tim.additions.exercises[0].questions[0].right,undefined);
 assert.equal(tim.content.exercises[0].questions[0].why,undefined);
 assert.equal(parent.additionsIncomplete,false);
 assert.equal(db.operations.length,6);
});
test('le catalogue intégral exige le rôle Parent avant toute lecture',async()=>{
 const db=database();
 for(const role of [TIM_UID,'unknown',null])await assert.rejects(()=>TESTABLE.parentCourseContent(db,role),e=>e.status===403);
 assert.equal(db.operations.length,0);
});
test('quota : aucune réponse incomplète présentée comme un catalogue entier',async()=>{
 const db=database(true);
 await assert.rejects(()=>TESTABLE.parentCourseContent(db,PARENT_UID),e=>e.status===503);
 assert.equal(db.operations.length,3);
});
test('pas de commandes de gestion dans les leçons, accès maintenu dans administration',()=>{
 const app=fs.readFileSync(new URL('../../app.js',import.meta.url),'utf8');
 const boot=fs.readFileSync(new URL('../../boot.js',import.meta.url),'utf8');
 assert.match(app,/options\.admin===true&&window\.__TIM_PARENT&&api\.setGuestVisibility/);
 assert.match(app,/options\.admin===true&&window\.__TIM_PARENT&&api\.remove/);
 assert.match(app,/makeAttachmentPanel\(kind,id,\{admin:true\}\)/);
 assert.match(app,/Gérer les documents de ce cours ou exercice/);
 assert.match(app,/Administration du classeur/);
 assert.match(app,/admin\.addEventListener\('toggle'/);
 assert.match(app,/batchGroups:timEntGroups\(DATA\.lessons\.filter/);
 assert.match(boot,/cloudCallable\('getParentCourseContent'\)/);
 assert.match(boot,/payload\?\.additionsIncomplete===true/);
});
test('le suivi Parent est contenu dans sa page et ne déborde pas sur les matières',()=>{
 const app=fs.readFileSync(new URL('../../app.js',import.meta.url),'utf8');
 const boot=fs.readFileSync(new URL('../../boot.js',import.meta.url),'utf8');
 assert.match(boot,/getElementById\('parent'\)\.append\(panel\)/);
 assert.match(boot,/getElementById\('parent'\)\.prepend\(banner\)/);
 assert.doesNotMatch(boot,/getElementById\('account-strip'\)\.after\((panel|banner)\)/);
 const xp=app.slice(app.indexOf('function makeXPPanel(){'),app.indexOf('function refreshXPHeader'));
 assert.match(xp,/const placeholder=notice\(/);
 assert.doesNotMatch(xp,/const notice=/);
});


test('physique : catalogue commun, sept BIS conservées et nouvelles séances intégrées',()=>{
 const W={};
 const pack=fs.readFileSync(new URL('../../physique-chimie-pack.js',import.meta.url),'utf8');
 const src=fs.readFileSync(new URL('../../physique-chimie-parcours.js',import.meta.url),'utf8');
 Function('window',pack)(W);Function('window',src)(W);
 const rows=W.TIM_PHYSIQUE_PATH.directory(W.TIM_PHYSIQUE_PACK.lessons,[{first:{id:'TEST_ACIDITE'},title:'Acidité et pH',chapter:'Acidité et pH'}]);
 assert.equal(rows.filter(r=>r.kind==='bis').length,7);
 assert.equal(rows.length,11);
 assert.equal(rows.find(r=>r.id==='TEST_ACIDITE').group,5);
 assert.equal(rows.find(r=>r.id==='PCENT6390168').group,6);
 assert.equal(rows.filter(r=>r.group===7).length,2);
 const app=fs.readFileSync(new URL('../../app.js',import.meta.url),'utf8');
 assert.match(app,/TIM_PHYSIQUE_PATH\.render\(root,\{lessons:DATA\.lessons,back:renderMatieres,openLessonId,batchGroups:/);
 assert.match(app,/TIM_PHYSIQUE_PATH\.renderAdmin\(physics,DATA\.lessons\)/);
});
test('physique : PDF dans la leçon et énoncés ENT sans correction pour le visiteur',()=>{
 const docs=fs.readFileSync(new URL('../../physique-chimie-documents.js',import.meta.url),'utf8');
 const exercises=fs.readFileSync(new URL('../../physique-chimie-ent-exercices.js',import.meta.url),'utf8');
 const server=fs.readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
 assert.match(docs,/createFullInline\(\{target:file\.documentTarget,fileName:file\.fileName\}/);
 assert.match(exercises,/return window\.TIM_GUEST_QUESTIONS\(id,host\)/);
 assert.match(server,/task\.fields\.map\(f=>\(\{prompt:f\.label,type:'text'\}\)\)/);
});


test('anglais : 23 séances historiques, huit BIS et devoir hors séance conservés',()=>{
 const W={};
 const pack=fs.readFileSync(new URL('../../anglais-pack.js',import.meta.url),'utf8');
 const src=fs.readFileSync(new URL('../../anglais-parcours.js',import.meta.url),'utf8');
 Function('window',pack)(W);Function('window',src)(W);
 const rows=W.TIM_ENGLISH_PATH.directory(W.TIM_ANGLAIS_PACK,[{first:{id:'EN_TEST',entId:'10099~6401373'},title:'Complément',chapter:'Autre',date:'2026-11-17',rows:[]}]);
 assert.equal(rows.filter(r=>r.kind==='course').length,23);
 assert.equal(rows.flatMap(r=>r.exactIds).length,8);
 assert.equal(rows.find(r=>r.id==='10099~215028').kind,'homework');
 assert.equal(rows.find(r=>r.id==='EN_TEST').group,'Musique et vocabulaire');
 assert.match(src,/const requested=opts\.openLessonId\?rows\.find/);
 const app=fs.readFileSync(new URL('../../app.js',import.meta.url),'utf8');
 assert.match(app,/TIM_ENGLISH_PATH\.render\(root,\{lessons:DATA\.lessons,back:renderMatieres,openLessonId,batchGroups:/);
 assert.match(app,/TIM_ENGLISH_PATH\.renderAdmin\(english\)/);
});
test('anglais : lecteur des PDF autorisés à la visite dans la séance',()=>{
 const docs=fs.readFileSync(new URL('../../anglais-documents.js',import.meta.url),'utf8');
 assert.doesNotMatch(docs,/if\(window\.__TIM_GUEST\|\|!bridge\(\)\)/);
 assert.match(docs,/createFullInline\(\{target,fileName:row\.name\},'Document original complet — '\+row\.name,file\)/);
});


test('anglais libre : huit questionnaires indépendants, 80 questions, corrigés non transmis publiquement',async()=>{
 const {FREE_EN_IDS,FREE_EN_VERSION,englishFreeTask,englishFreePublicTask,gradeEnglishFree}=await import('../english-free-practice.mjs');
 const {handleRequest}=await import('../server.mjs');
 assert.equal(FREE_EN_IDS.length,8);
 for(const id of FREE_EN_IDS){
  const task=englishFreeTask(id),pub=englishFreePublicTask(id);
  assert.equal(task.questions.length,10);
  assert.equal(new Set(task.questions.map(q=>q.prompt)).size,10);
  assert.ok(task.questions.every(q=>new Set(q.choices).size===4));
  assert.ok(pub.questions.every(q=>Object.keys(q).sort().join()==='choices,prompt'));
  const correct=gradeEnglishFree(id,task.questions.map(q=>q.right),FREE_EN_VERSION);
  const incorrect=gradeEnglishFree(id,task.questions.map(q=>(q.right+1)%4),FREE_EN_VERSION);
  assert.equal(correct.score,10);assert.equal(incorrect.score,0);
  assert.equal(correct.saved,false);assert.equal(correct.xp,0);
  const response=await handleRequest(new Request('https://example.test/api/tim',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'guestEnglishFreePractice',payload:{id}})}),{});
  assert.equal(response.status,200);assert.deepEqual((await response.json()).data.task,pub);
 }
 const denied=await handleRequest(new Request('https://example.test/api/tim',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'gradeEnglishFreePractice',payload:{id:FREE_EN_IDS[0],answers:Array(10).fill(0),bankVersion:FREE_EN_VERSION}})}),{});
 assert.equal(denied.status,403);
 assert.throws(()=>gradeEnglishFree(FREE_EN_IDS[0],Array(10).fill(4),FREE_EN_VERSION));
});
test('anglais libre : navigation séparée, aucune validation ni écriture de résultats',()=>{
 const path=fs.readFileSync(new URL('../../anglais-parcours.js',import.meta.url),'utf8');
 const client=fs.readFileSync(new URL('../../anglais-exercices.js',import.meta.url),'utf8');
 const server=fs.readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
 assert.match(path,/window\.TIM_ENGLISH_TRAINING\?\.mountFree\('ENF_L'/);
 assert.match(path,/const bis=tab==='train'\?allBis:/);
 assert.match(client,/if\(page===9&&!guest\)/);
 assert.match(client,/bridge\(\)\.englishFreeGrade/);
 assert.match(server,/if\(data\.action==='gradeEnglishFreePractice'\)return respond\(\{data:await gradeEnglishFreePractice\(null,uid/);
});


test('menu Exercices compact : quatre accès distincts, mêmes matières pour les trois profils',()=>{
 const app=fs.readFileSync(new URL('../../app.js',import.meta.url),'utf8');
 const html=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
 const pack=fs.readFileSync(new URL('../../anglais-pack.js',import.meta.url),'utf8');
 const start=app.indexOf("  document.getElementById('exercise-count').textContent='';\n  root.className='exercise-home-menu';");
 const end=app.indexOf("  });return;\n }\n finder.classList.remove('hide')",start)+5;
 assert.ok(start>=0&&end>start);
 const section=app.slice(start,end);
 assert.doesNotMatch(section,/freeEntDailyPanel|bonusMissionPanel/);
 class N{
  constructor(t,c='',v=''){this.tag=t;this.className=c;this.textContent=v;this.children=[];this.classList={add(){}};}
  append(...ns){this.children.push(...ns);}
  addEventListener(_e,fn){this.onclick=fn;}
 }
 const E=(t,c,v)=>new N(t,c,v),root=new N('root'),count=new N('p'),document={getElementById:()=>count};
 const W={};Function('window',pack)(W);
 const run=Function('root','document','E','DATA','SCHOOL_SUBJECTS','window','bases','englishSeriesFor','renderExerciseIndex','scrollTop',
  "let exerciseSubject='',exerciseMode='',exerciseGroup='',bonusCatalogSubject='';"+section+";return {getMode:()=>exerciseMode,getSubject:()=>exerciseSubject};");
 for(const role of ['Parent','Tim','Visiteur']){
  root.children=[];W.__TIM_PARENT=role==='Parent';W.__TIM_GUEST=role==='Visiteur';
  const h=run(root,document,E,{exercises:Array.from({length:21},()=>({timEntBatch:true,kind:'daily',category:'challenge',questions:Array(10).fill({})}))},['Espagnol','Mathématiques','Physique-chimie','Anglais','SVT'],W,[],b=>Array(['EN_BIS01','EN_BIS02'].includes(b.id)?3:1).fill('test'),()=>{},()=>{});
  const menu=root.children[0].children[1].children;
  assert.equal(menu.length,4);
  assert.equal(root.children[1].children[1].children.length,5);
  for(const [i,mode] of ['school-all','homework-bonus','daily-free','bonus-mission'].entries()){
   menu[i].onclick();assert.equal(h.getMode(),mode);
  }
  const english=root.children[1].children[1].children[3];
  assert.equal(english.children[2].textContent,'20 exercice(s) disponible(s)');
  english.onclick();assert.equal(h.getSubject(),'Anglais');
 }
 assert.ok(html.includes('#exercise-list.tim-daily-directory{grid-template-columns:minmax(0,1fr)!important}'));
 assert.ok(html.includes('#exercise-list .ent-free-daily-panel .tile strong{color:#fff!important'));
 assert.match(app,/const free=\/\^ENF_L0\[1-8\]_01\$\/\.test\(id\)/);
 assert.ok(app.includes("openEnglishTrainingFromExercises('ENF_L'+lesson.id.slice(-2)+'_01'"));
});
