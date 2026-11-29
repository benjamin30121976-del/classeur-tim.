'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {actionIsReadOnly,isTimWriteRequest}=require('../inspecter-comptes-lecture-seule.cjs');
test('seules les lectures get... sont autorisees',()=>{
  for(const action of ['getTimCourseContent','getParentReport','getMixedChallengePlan','getParentBonus'])
    assert.equal(actionIsReadOnly(action),true);
  for(const action of ['submitTimExercise','setParentCorrectionRelease','assignParentBonus','importMathPrivateQuiz','correctThalesNov16Question9','previewPhysicsTraining',''])
    assert.equal(actionIsReadOnly(action),false);
});
test('lectures API autorisees',()=>{
  assert.equal(isTimWriteRequest('POST','https://classeur-tim-v16.pages.dev/api/tim',JSON.stringify({action:'getTimCourseContent'})),false);
});
test('mutations API bloquees',()=>{
  for(const action of ['submitTimExercise','setParentCorrectionRelease','assignParentBonus','importMathPrivateQuiz'])
    assert.equal(isTimWriteRequest('POST','https://classeur-tim-v16.pages.dev/api/tim',JSON.stringify({action})),true);
  assert.equal(isTimWriteRequest('POST','https://classeur-tim-v16.pages.dev/api/tim','invalid'),true);
});
test('ecritures Firestore bloquees sans bloquer lecture',()=>{
  assert.equal(isTimWriteRequest('POST','https://firestore.googleapis.com/google.firestore.v1.Firestore/Write/channel',null),true);
  assert.equal(isTimWriteRequest('POST','https://firestore.googleapis.com/v1/projects/x/databases/(default)/documents:commit','{}'),true);
  assert.equal(isTimWriteRequest('POST','https://firestore.googleapis.com/google.firestore.v1.Firestore/Listen/channel',null),false);
});

test('Regroupement des leçons récentes, sans confondre ENT et BIS ni matières',()=>{
 const {recentGroups}=require('../inspecter-comptes-lecture-seule.cjs');
 const base={timEntBatch:true,entId:'fictif',subject:'Mathématiques',date:'2026-11-29'};
 const groups=recentGroups([{...base,id:'ent',kind:'ent',attachmentsEntIds:['fictif']},
  {...base,id:'bis',kind:'bis'},{...base,id:'other',subject:'Anglais',kind:'ent'},
  {...base,id:'old',date:'2026-10-01'},{...base,id:'duplicate',replacesId:'old'}]);
 assert.equal(groups.length,2);assert.equal(groups[0].rows,2);
 assert.equal(groups[0].docs,true);assert.equal(groups[0].hasBis,true);
});
