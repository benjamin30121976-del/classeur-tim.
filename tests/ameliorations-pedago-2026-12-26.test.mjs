import test from 'node:test';
import assert from 'node:assert/strict';
import {mixedMission,publicMixedMission,gradeMixedMission} from '../worker/mixed-challenges.mjs';
import {EXTRA_BANKS,EXTRA_BANK_COUNTS} from '../worker/mixed-extra-banks.mjs';
import {SCHOOL_HOLIDAYS,isSchoolHoliday,isMissionOpen} from '../functions/missions-v18.mjs';

const seeds=[
 {subject:'Espagnol',skill:'Espagnol: fill',lessonId:'L14'},
 {subject:'Mathématiques',skill:'Mathématiques: short',lessonId:'MBIS10'}
];

test('carnet : 2 questions ciblées par mission quotidienne dès le 04/01/2027',()=>{
 for(const n of [1,2,3]){
  const mission=mixedMission('DAY_20270104_0'+n,seeds);
  assert.equal(mission.questions.length,10);
  const review=mission.questions.filter(q=>q.review);
  assert.equal(review.length,2);
  assert.deepEqual(review.map(q=>q.subject).sort(),['Espagnol','Mathématiques']);
  const formats=mission.questions.map(q=>q.format).sort();
  assert.deepEqual(formats,['fill','fill','fill','mc','mc','reason','reason','short','short','short']);
 }
});

test('carnet : sans erreur exploitable, questions normales ; avant le 04/01, inchangé',()=>{
 assert.equal(mixedMission('DAY_20270104_01').questions.filter(q=>q.review).length,0);
 assert.equal(mixedMission('DAY_20261218_01',seeds).questions.filter(q=>q.review).length,0);
});

test('carnet : réussite signalée simplement à la correction',()=>{
 const mission=mixedMission('DAY_20270104_01',seeds);
 const answers=mission.questions.map(q=>q.type==='mc'?String(q.right):
  q.type==='reason'?JSON.stringify({m:q.right,c:(q.parts||[]).join(' '),s:'La réponse est '+q.answer+' '+(q.unit||'')+'.'}):q.right);
 const graded=gradeMixedMission(mission,answers);
 const review=graded.answers.filter(a=>a.review);
 assert.equal(review.length,2);
 for(const a of review){
  assert.equal(a.reviewSuccess,true);
  assert.match(a.explanation,/carnet des erreurs réussie/);
 }
});

test('invité : aucune donnée personnelle dans les questions publiques ciblées',()=>{
 const pub=publicMixedMission(mixedMission('DAY_20270104_01',seeds));
 const text=JSON.stringify(pub);
 assert.doesNotMatch(text,/"right"|"why"|"expected"|"answer"/);
});

test('banques élargies : espagnol doublé, maths et physique augmentées',()=>{
 assert.ok(EXTRA_BANK_COUNTS.es>=17,'espagnol +'+EXTRA_BANK_COUNTS.es);
 assert.ok(EXTRA_BANK_COUNTS.ma>=14,'maths +'+EXTRA_BANK_COUNTS.ma);
 assert.ok(EXTRA_BANK_COUNTS.pc>=14,'physique +'+EXTRA_BANK_COUNTS.pc);
 for(const [subject,formats] of Object.entries(EXTRA_BANKS))
  for(const list of Object.values(formats))for(const make of list){
   const q=make(7);
   assert.ok(q.q&&q.why,subject+' question complète');
   if(q.type==='mc')assert.ok(q.options[q.right],subject+' QCM valide');
   else if(q.type==='text')assert.ok(String(q.right).length,subject+' réponse présente');
   else assert.ok(q.answer!==undefined&&q.methods[q.right],subject+' raisonnement valide');
  }
});

test('EMC : une question par mission quotidienne dès le 04/01/2027',()=>{
 for(const day of ['20270104','20270105','20270106','20270107','20270108'])
  for(const n of [1,2,3]){
   const q=mixedMission('DAY_'+day+'_0'+n).questions;
   assert.equal(q.length,10);
   assert.equal(q.filter(x=>x.subject==='EMC').length,1,day+' mission '+n);
   assert.equal(q.filter(x=>x.subject==='Histoire-géographie').length,1);
   assert.ok(q.find(x=>x.subject==='EMC').lessonId.startsWith('HG_BIS0'));
  }
 const before=mixedMission('DAY_20261218_01').questions;
 assert.equal(before.filter(x=>x.subject==='EMC').length,0);
});

test('vacances zone C hiver et printemps 2027 officielles',()=>{
 assert.ok(SCHOOL_HOLIDAYS.some(h=>h.from==='2027-02-06'&&h.to==='2027-02-21'));
 assert.ok(SCHOOL_HOLIDAYS.some(h=>h.from==='2027-04-03'&&h.to==='2027-04-18'));
 assert.equal(isSchoolHoliday('2027-02-10'),true);
 assert.equal(isSchoolHoliday('2027-02-22'),false);
 assert.equal(isSchoolHoliday('2027-04-14'),true);
 assert.equal(isSchoolHoliday('2027-04-19'),false);
 // Défis du week-end ouverts en semaine pendant ces vacances.
 const saturday={id:'WEEK_2027W06',kind:'weekly'};
 assert.equal(isMissionOpen(saturday,'2027-02-10'),true);
 const sunday={id:'SUNDAY40_20270411',kind:'sunday'};
 assert.equal(isMissionOpen(sunday,'2027-04-07'),true);
});
