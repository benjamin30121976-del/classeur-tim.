import test from 'node:test';
import assert from 'node:assert/strict';
import {assembleCourse} from '../../course-catalog.mjs';
import {mixedPlan,publicMixedMission} from '../mixed-challenges.mjs';
const lesson=(id,p={})=>({id,title:id,subject:'Mathématiques',blocks:[],...p});
const exercise=(id,p={})=>({id,title:id,subject:'Mathématiques',questions:[{q:'Énoncé',right:'Ne pas afficher'}],...p});
const project=x=>JSON.parse(JSON.stringify(x,(key,v)=>key==='right'?undefined:v));
const ids=content=>[content.lessons.map(l=>l.id),content.exercises.map(e=>e.id)];
test('Parent, Tim et Invité utilisent les mêmes cours, révisions et exercices',()=>{
 const now=new Date('2026-12-02T10:00:00Z');
 const current=mixedPlan(now);
 const options={now,mixedPlan:{...current,exercises:current.exercises.map(publicMixedMission)},bis:[lesson('BIS01')],packs:[{lessons:[lesson('PHY01')]}],spanishExact:true};
 const base={lessons:[lesson('M01'),lesson('TLM01'),lesson('ES01',{subject:'Espagnol'})],exercises:[exercise('TQM01'),exercise('EX01')]};
 const additions={lessons:[lesson('REV02',{replacesId:'M01',savedAt:'2026-11-29'}),lesson('REV01',{replacesId:'M01',savedAt:'2026-11-28'}),lesson('ADD01')],exercises:[exercise('EX02'),exercise('TQM02')]};
 const parent=assembleCourse(base,additions,options);
 const tim=assembleCourse(project(base),project(additions),options);
 const invite=assembleCourse(project(base),project(additions),{...options,mixedPlan:project(options.mixedPlan)});
 assert.deepEqual(ids(parent.content),ids(tim.content));
 assert.deepEqual(ids(parent.content),ids(invite.content));
 assert.deepEqual(invite.challenges,tim.challenges);
 assert.deepEqual(ids(invite.content)[0],['M01','BIS01','ADD01','PHY01']);
 assert.equal(invite.content.lessons[0].revisionId,'REV02');
 assert.ok(ids(invite.content)[1].includes('EX02'));
 assert.ok(!ids(invite.content)[1].includes('TQM02'));
 assert.ok(ids(invite.content)[1].includes('DAY_20261202_01'));
 assert.equal(invite.content.exercises.find(e=>e.id==='EX01').questions[0].right,undefined);
 assert.equal(parent.content.exercises.find(e=>e.id==='EX01').questions[0].right,'Ne pas afficher');
});

test('Révisions ENT : référence canonique, rattachement des nouveaux exercices, copies intactes',()=>{
 const old='BIS_original',rev='BISR_revision';
 const base={lessons:[lesson(old,{timEntBatch:true,kind:'bis',entId:'ENT1'})],exercises:[exercise('TRN_original',{lesson:old,timEntBatch:true,kind:'training'})]};
 const additions={lessons:[lesson(rev,{timEntBatch:true,kind:'bis',entId:'ENT1',replacesId:old,savedAt:'2026-12-07'})],exercises:[exercise('TRNR_revision',{lesson:rev,replacesId:'TRN_original',timEntBatch:true,kind:'training'})]};
 for(const [main,add] of [[base,additions],[project(base),project(additions)]]){
  const c=assembleCourse(main,add,{now:new Date('2026-12-07T10:00:00Z')}).content;
  const b=c.lessons.find(x=>x.id===old);
  assert.equal(b.title,rev);
  assert.equal(b.revisionId,rev);
  assert.equal(b.replacesId,undefined);
  assert.equal(c.lessons.filter(x=>x.entId==='ENT1').length,1);
  assert.equal(c.exercises.find(x=>x.id==='TRNR_revision').lesson,old);
  assert.equal(c.exercises.find(x=>x.id==='TRN_original').id,'TRN_original');
 }
});
