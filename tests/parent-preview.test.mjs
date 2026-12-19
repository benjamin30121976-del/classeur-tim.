import test from 'node:test';
import assert from 'node:assert/strict';
import {TESTABLE} from '../worker/server.mjs';
import {PARENT_UID,TIM_UID} from '../worker/auth.mjs';
import {MATH_BANK_VERSION} from '../worker/math-private-kv.mjs';
import {mixedMission} from '../worker/mixed-challenges.mjs';
const {previewParentExercise,previewMathTraining,submitExercise,previewMixedChallenge,resolveExercise}=TESTABLE;
const readOnly=docs=>new Proxy({async get(path){if(path.startsWith('attempts/')||path.startsWith('privateAttempts/')||path.startsWith('xpState/'))throw Error('Unexpected student data read');return docs[path]??null;}},{get(obj,prop){if(prop==='get')return obj.get;throw Error('Unexpected database method '+String(prop));}});
const exercise={id:'TRN_TEST_PARENT',title:'Test',subject:'Mathématiques',kind:'training',category:'training',timEntBatch:true,questions:[
 {type:'mc',q:'Combien vaut 2 + 2 ?',options:['3','4','5','6'],right:1,why:'Deux plus deux font quatre.'},
 {type:'text',q:'Calcule la moitié de 10.',right:'5',why:'10 divisé par 2 vaut 5.'}
]};
const db=readOnly({['exercises/'+exercise.id]:{id:exercise.id,payloadJson:JSON.stringify(exercise)}});
test('generic parent preview grades correctly twice and never reads or writes attempts or XP',async()=>{
 for(const [answers,expected] of [[['1','5'],2],[['0','8'],0],[['1','5'],2]]){
  const r=await previewParentExercise(db,PARENT_UID,{id:exercise.id,answers});
  assert.equal(r.score,expected);assert.equal(r.total,2);assert.equal(r.xp,0);assert.equal(r.practice,true);assert.equal(r.saved,false);assert.equal(r.submitted,false);
  assert.equal(r.answers.length,2);assert.ok(r.answers.every(a=>a.explanation));
 }
});
test('only Parent may grade a simulation; Parent cannot use Tim submission route',async()=>{
 for(const uid of [TIM_UID,'not-a-family-account',null]){
  await assert.rejects(previewParentExercise(db,uid,{id:exercise.id,answers:['1','5']}),e=>e.status===403);
  await assert.rejects(previewMathTraining(db,uid,{id:'MT01',answers:Array(10).fill(1),bankVersion:MATH_BANK_VERSION}),e=>e.status===403);
 }
 await assert.rejects(submitExercise(db,PARENT_UID,{id:exercise.id,answers:['1','5']}),e=>e.status===403);
});
test('imported Sunday can be previewed even though future, but Tim still cannot submit it',async()=>{
 const future={...exercise,id:'SUN_20991220',kind:'sunday',category:'challenge',period:'2099-12-20',publishedAt:'2099-12-19T10:00:00Z',questions:Array(20).fill(exercise.questions[0])};
 const futureDb=readOnly({['exercises/'+future.id]:future});
 const r=await previewParentExercise(futureDb,PARENT_UID,{id:future.id,answers:Array(20).fill('1')});
 assert.equal(r.score,20);assert.equal(r.xp,0);
 await assert.rejects(submitExercise(futureDb,TIM_UID,{id:future.id,answers:Array(20).fill('1')}),e=>e.code==='mission-not-open');
});
test('parent can use generated future Sunday without opening Tim validation',async()=>{
 const id='SUNDAY_20991220';
 const mission=mixedMission(id);assert.ok(mission);
 await assert.rejects(resolveExercise(readOnly({}),id),e=>e.code==='mission-not-open');
 const r=await previewMixedChallenge(readOnly({}),PARENT_UID,{id,answers:Array(20).fill('')});
 assert.equal(r.total,20);assert.equal(r.score,0);assert.equal(r.saved,false);
 const generic=await previewParentExercise(readOnly({}),PARENT_UID,{id,answers:Array(20).fill('')});
 assert.equal(generic.score,0);assert.equal(generic.saved,false);
});
test('disabled and malformed exercises fail safely; free writing is not falsely marked automatically',async()=>{
 const free={...exercise,id:'FREE_TEST_PARENT',questions:[{type:'free',q:'Rédige un texte argumentatif.',right:'Une thèse, un argument, un exemple.',why:'Structure attendue.'}]};
 const r=await previewParentExercise(readOnly({['exercises/'+free.id]:free}),PARENT_UID,{id:free.id,answers:['Un texte.']});
 assert.equal(r.needsReview,true);assert.equal(r.total,0);assert.equal(r.answers[0].correct,null);
 await assert.rejects(previewParentExercise(readOnly({['exercises/'+exercise.id]:{...exercise,enabled:false}}),PARENT_UID,{id:exercise.id,answers:['1','5']}),e=>e.code==='exercise-closed');
 await assert.rejects(previewParentExercise(db,PARENT_UID,{id:exercise.id,answers:['1']}),e=>e.code==='invalid-answers');
});
test('math private bank uses real grader and rejects stale versions, with zero database writes',async()=>{
 const questions=Array.from({length:10},(_,i)=>({prompt:'Donne le résultat de 2 + 2.',choices:['3','4','5','6']}));
 const fragment={id:'MT01',version:MATH_BANK_VERSION,public:{id:'MT01',lessonId:'MBIS01',bankVersion:MATH_BANK_VERSION,questions},private:{lessonId:'MBIS01',questions:questions.map((q,i)=>({questionId:'q'+i,correctIndex:1,expected:'4',explanation:'Deux plus deux donne exactement quatre.',feedbackByIndex:['Réponse trop petite.',null,'Réponse trop grande.','Valeur trop grande.']}))}};
 const mdb=readOnly({'mathPrivateQuizzes/MT01':fragment});
 const right=await previewMathTraining(mdb,PARENT_UID,{id:'MT01',answers:Array(10).fill(1),bankVersion:MATH_BANK_VERSION},{});
 const wrong=await previewMathTraining(mdb,PARENT_UID,{id:'MT01',answers:Array(10).fill(0),bankVersion:MATH_BANK_VERSION},{});
 assert.equal(right.score,10);assert.equal(wrong.score,0);assert.equal(right.items.length,10);
 assert.equal(right.xp,0);assert.equal(right.saved,false);assert.equal(right.submitted,false);
 await assert.rejects(previewMathTraining(mdb,PARENT_UID,{id:'MT01',answers:Array(10).fill(1),bankVersion:'old'},{ }),e=>e.code==='stale-bank');
});
