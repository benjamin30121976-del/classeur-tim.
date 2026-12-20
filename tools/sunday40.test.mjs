import test from 'node:test';
import assert from 'node:assert/strict';
import {mixedMission,mixedPlan,gradeMixedMission,publicMixedMission} from '../worker/mixed-challenges.mjs';
import {sundayDatesThrough,legacySundayIds} from '../worker/sunday-40.mjs';
import {rawPoints} from '../functions/xp.mjs';
import {isMissionOpen} from '../functions/missions-v18.mjs';
import {assembleCourse} from '../course-catalog.mjs';
import {TESTABLE} from '../worker/server.mjs';
import {PARENT_UID,TIM_UID} from '../worker/auth.mjs';
const m=mixedMission('SUNDAY40_20261220');
const right=q=>q.type==='mc'?String(q.right):q.type==='reason'?JSON.stringify({m:String(q.right),c:q.why,s:'Le résultat est '+q.answer+' '+q.unit+'.'}):q.right;
const wrong=q=>q.type==='mc'?String((q.right+1)%q.options.length):q.type==='reason'?JSON.stringify({m:String((q.right+1)%q.methods.length),c:'JSP',s:'Je ne sais pas.'}):'JSP';
const p=(kind,score,total,missionId='')=>rawPoints({kind,category:'challenge',score,total,missionId});
test('all 42 dated questionnaires: 40 distinct items, model answers get full credit, standalone explanations, date ceiling and difficulty',()=>{
 const ids=sundayDatesThrough('2027-07-04');assert.equal(ids.length,42);
 for(const id of ids){
  const q=mixedMission(id);assert.ok(q,id);assert.equal(q.questions.length,40);
  assert.deepEqual(q,mixedMission(id));assert.equal(new Set(q.questions.map(x=>x.q)).size,40);
  assert.ok(q.questions.every(x=>x.sourceDate<=q.period&&x.why.trim()&&x.lessonId));
  assert.deepEqual(['facile','moyenne','difficile'].map(d=>q.questions.filter(x=>x.difficulty===d).length),[10,20,10]);
  assert.equal(gradeMixedMission(q,q.questions.map(right)).score,40,id);
  const blanks=gradeMixedMission(q,Array(40).fill(''),[],{allowIncomplete:true});assert.equal(blanks.score,0,id);assert.equal(blanks.answers.length,40);
  const publicQ=publicMixedMission(q);assert.ok(publicQ.questions.every(x=>['right','why','also','answer','parts'].every(k=>!Object.hasOwn(x,k))));
 }
 assert.equal(new Set(m.questions.map(q=>q.subject)).size,8);
 for(const subject of new Set(m.questions.map(q=>q.subject)))assert.equal(m.questions.filter(q=>q.subject===subject).length,5);
});
test('all XP levels -2, 0, and 1 through 20 can be reached with 40 answers; weekly loss and every positive tier',()=>{
 const earned=new Set();
 for(let i=0;i<=40;i++){
  const result=gradeMixedMission(m,m.questions.map((q,j)=>j<i?right(q):wrong(q)));assert.equal(result.score,i);
  earned.add(p('sunday',result.score,result.total));
 }
 assert.deepEqual([...earned],[-2,0,...Array.from({length:20},(_,i)=>i+1)]);
 assert.equal(p('sunday',15.75,40),-2);assert.equal(p('sunday',16,40),0);assert.equal(p('sunday',19.75,40),0);
 assert.equal(p('sunday',20,40),1);assert.equal(p('sunday',21.75,40),1);assert.equal(p('sunday',22,40),2);assert.equal(p('sunday',39.75,40),19);
 assert.deepEqual([...new Set(Array.from({length:21},(_,i)=>p('weekly',i,20,'WEEK_2026W52')))],[-1,0,...Array.from({length:10},(_,i)=>i+1)]);
 // Old Sunday's original barème is kept for historical comparisons.
 assert.equal(p('weekly',17,20,'WEEK_2026W46'),10);assert.equal(p('weekly',17,20,'WEEK_2026W52'),7);assert.equal(p('weekly',15,20),7);assert.equal(p('sunday',17,20),20);assert.equal(p('daily',9,10),3);
});
test('catalogue: current 40-question Sunday supersedes imported 20-question presentation; archive lazily listed, old copy retained',()=>{
 const date=new Date('2026-12-20T12:00:00Z'),plan=mixedPlan(date);
 assert.equal(plan.sunday,m.id);assert.equal(plan.sundayArchive.length,14);
 const old={id:'SUN_20261220',title:'Ancien dimanche',kind:'sunday',category:'challenge',period:'2026-12-20',publishedAt:'2026-12-19T10:00:00Z',timEntBatch:true,questions:Array(20).fill({type:'text',q:'Question'})};
 const c=assembleCourse({lessons:[],exercises:[]},{lessons:[],exercises:[old]},{now:date,mixedPlan:{...plan,exercises:plan.exercises.map(publicMixedMission)}});
 assert.equal(c.challenges.sunday,m.id);assert.equal(c.challenges.sundayArchive.length,14);
 assert.equal(c.content.exercises.find(e=>e.id===old.id).questions.length,20);
 assert.equal(c.content.exercises.find(e=>e.id===m.id).questions.length,40);
 assert.ok(isMissionOpen(m,'2026-12-20'));assert.equal(isMissionOpen(m,'2026-12-21'),false);
});
test('Parent tests any archived questionnaire; neither preview route reads or writes Firestore',async()=>{
 const forbidden=new Proxy({}, {get(){throw Error('Database access not permitted');}});
 for(const id of ['SUNDAY40_20260920','SUNDAY40_20261115','SUNDAY40_20261220','SUNDAY40_20270103']){
  const mission=mixedMission(id),answers=mission.questions.map(right);
  const loaded=await TESTABLE.getSunday40Mission(forbidden,PARENT_UID,{id});assert.equal(loaded.exercise.questions.length,40);
  for(const fn of [TESTABLE.previewMixedChallenge,TESTABLE.previewParentExercise]){
   const r=await fn(forbidden,PARENT_UID,{id,answers,translationsUsed:Array(40).fill(false)});
   assert.equal(r.score,40);assert.equal(r.total,40);assert.equal(r.simulatedXp,20);
   assert.equal(r.saved,false);assert.equal(r.submitted,false);assert.equal(r.xp,0);assert.equal(r.answers.length,40);
  }
  await assert.rejects(TESTABLE.previewMixedChallenge(forbidden,TIM_UID,{id,answers}),e=>e.status===403);
 }
});
test('official submission 40 answers: single transaction, prior legacy copies and current attempts refuse duplicate reward',async()=>{
 const RealDate=Date;globalThis.Date=class extends RealDate{constructor(...a){super(...(a.length?a:['2026-12-20T12:00:00Z']));}static now(){return new RealDate('2026-12-20T12:00:00Z').valueOf();}};
 try{
  const payload={id:m.id,answers:m.questions.map(right),translationsUsed:Array(40).fill(false),reviewChanges:[{questionIndex:39,before:'',after:right(m.questions[39])}]};
  const make=(existing={})=>{const out={reads:[],writes:[]};return {...out,async transaction(){return 't'},async get(path){out.reads.push(path);return existing[path]??null},async commit(w,t){assert.equal(t,'t');out.writes.push(...w)}}};
  const db=make(),r=await TESTABLE.submitExercise(db,TIM_UID,payload);
  assert.equal(r.total,40);assert.equal(r.score,40);assert.equal(r.xp,20);assert.equal(r.submitted,true);assert.equal(r.answers.length,40);assert.equal(db.writes.length,4);
  for(const id of [m.id,...legacySundayIds(m.id)])for(const kind of ['attempts','privateAttempts']){
   const dup=make({[kind+'/'+id]:{authorUid:TIM_UID}});await assert.rejects(TESTABLE.submitExercise(dup,TIM_UID,payload),e=>e.code==='already-exists');assert.equal(dup.writes.length,0);
  }
  const old=make({'exercises/SUN_20261220':{id:'SUN_20261220',kind:'sunday',category:'challenge',period:'2026-12-20',publishedAt:'2026-12-19T10:00:00Z',timEntBatch:true,questions:Array(20).fill({type:'text',q:'Question',right:'x',why:'x'})}});
  await assert.rejects(TESTABLE.submitExercise(old,TIM_UID,{id:'SUN_20261220',answers:Array(20).fill('x')}),e=>e.code==='exercise-replaced');assert.equal(old.writes.length,0);
 }finally{globalThis.Date=RealDate;}
});
