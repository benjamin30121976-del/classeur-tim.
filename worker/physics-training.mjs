/* Physique-chimie — 24 exercices, 240 questions pédagogiques.
   Ne jamais importer ce module dans le navigateur : les clés de réponse restent au serveur.
   Les 8 leçons fournissent chacune 2 QCM et 1 exercice de réponses écrites. */
import {QUESTIONS as Q1} from './physics-quiz-01.mjs';
import {QUESTIONS as Q2} from './physics-quiz-02.mjs';
import {QUESTIONS as Q3} from './physics-quiz-03.mjs';
import {QUESTIONS as Q4} from './physics-quiz-04.mjs';
import {QUESTIONS as Q5} from './physics-quiz-05.mjs';
import {QUESTIONS as Q6} from './physics-quiz-06.mjs';
import {QUESTIONS as Q7} from './physics-quiz-07.mjs';
import {QUESTIONS as Q8} from './physics-quiz-08.mjs';
import {sameShortAnswer} from './short-answer-equivalence.mjs';

export const PHYSICS_BANK_VERSION='pc-20261226-v2';
const LESSONS=[Q1,Q2,Q3,Q4,Q5,Q6,Q7,Q8];
const NAMES=['Je comprends les mots','J’applique la leçon','Je réponds seul'];
const RE=/^PCQ_L(0[1-8])_0([1-3])$/;
export function physicsTrainingId(id){return typeof id==='string'&&RE.test(id);}
function context(id){
 const m=RE.exec(String(id||''));if(!m)return null;
 return {lesson:Number(m[1]),series:Number(m[2]),lessonId:'PC_BIS'+m[1],id};
}
function validQuestions(){
 for(let j=0;j<LESSONS.length;j++){
  const rows=LESSONS[j];
  if(rows.length!==30)throw Error('Banque physique incomplète : L'+(j+1));
  const seen=new Set();
  for(let i=0;i<rows.length;i++){
   const row=rows[i];
   if(seen.has(row[1]))throw Error('Question dupliquée');
   seen.add(row[1]);
   if(i<20){
    if(row.length!==5||row[0]!=='q'||row[3].length!==3||new Set([row[2],...row[3]]).size!==4||
       !row[1].trim()||!row[2].trim()||!row[4].trim())throw Error('QCM mal formé : '+j+'/'+i);
   }else if(row[0]!=='t'||row.length!==5||!row[1].trim()||!row[2].trim()||!row[3].trim()||!Array.isArray(row[4]))
    throw Error('Réponse écrite mal formée : '+j+'/'+i);
  }
 }
 return true;
}
validQuestions();
export function physicsTask(id){
 const c=context(id);if(!c)return null;
 const rows=LESSONS[c.lesson-1].slice((c.series-1)*10,c.series*10);
 return {id,lessonId:c.lessonId,series:c.series,
  title:'Exercice '+c.series+' — '+NAMES[c.series-1],
  bankVersion:PHYSICS_BANK_VERSION,
  questions:rows.map((row,i)=>{
   const fullIndex=(c.series-1)*10+i;
   if(row[0]==='t')return {kind:'text',prompt:row[1],expected:row[2],explanation:row[3],accepted:[row[2],...row[4]]};
   const pos=(c.lesson*3+fullIndex*7)%4;
   const options=row[3].slice();options.splice(pos,0,row[2]);
   return {kind:'qcm',prompt:row[1],choices:options,right:pos,expected:row[2],explanation:row[4]};
  })
 };
}
export function physicsPublicTask(id){
 const task=physicsTask(id);if(!task)return null;
 return {id:task.id,lessonId:task.lessonId,series:task.series,title:task.title,bankVersion:task.bankVersion,
  questions:task.questions.map(q=>q.kind==='qcm'
   ?{kind:'qcm',prompt:q.prompt,choices:q.choices}
   :{kind:'text',prompt:q.prompt})};
}
export function gradePhysicsTask(id,answers,bankVersion){
 if(bankVersion!==PHYSICS_BANK_VERSION)throw Error('stale-bank');
 const task=physicsTask(id);
 if(!task||!Array.isArray(answers)||answers.length!==10)throw Error('invalid-answers');
 const items=task.questions.map((q,i)=>{
  const answer=answers[i];
  if(q.kind==='qcm' && (!Number.isInteger(answer)||answer<0||answer>3))throw Error('invalid-qcm-answer');
  if(q.kind==='text' && (typeof answer!=='string'||!answer.trim()||answer.length>80))throw Error('invalid-text-answer');
  const correct=q.kind==='qcm'?answer===q.right:sameShortAnswer(answer,q.expected,q.accepted.slice(1),{english:false});
  const response=q.kind==='qcm'?q.choices[answer]:answer;
  const explanation=correct?q.explanation:
   q.kind==='qcm'?'Tu as choisi « '+response+' ». La bonne réponse est « '+q.expected+' ». '+q.explanation:
   'La forme écrite « '+response+' » n’est pas une réponse attendue pour cette consigne. Modèle : « '+q.expected+' ». '+q.explanation;
  return {questionIndex:i,kind:q.kind,prompt:q.prompt,
   response,expected:q.expected,correct,points:correct?1:0,
   feedback:correct?'Réponse correcte. '+q.explanation:'À revoir : '+explanation,
   explanation,category:task.lessonId};
 });
 const wrong=items.filter(x=>!x.correct);
 return {id,lessonId:task.lessonId,series:task.series,title:task.title,score:10-wrong.length,total:10,
  xp:0,items,errorCounts:wrong.length?{[task.lessonId]:wrong.length}:{},
  lessonToReview:wrong.length?task.lessonId:null,bankVersion:PHYSICS_BANK_VERSION};
}
export const PHYSICS_BANK_TEST={validate:validQuestions,allIds:()=>Array.from({length:8},(_,i)=>
 Array.from({length:3},(_,s)=>'PCQ_L0'+(i+1)+'_0'+(s+1))).flat()};
