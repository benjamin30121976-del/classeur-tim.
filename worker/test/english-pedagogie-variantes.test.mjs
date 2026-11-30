import test from 'node:test';
import assert from 'node:assert/strict';
import {englishTask,gradeEnglishTask,ENGLISH_BANK_VERSION,ENGLISH_BANK_TEST} from '../english-training.mjs';
test('120 questions, corrigés disponibles et notation exacte',()=>{
let total=0;for(const id of ENGLISH_BANK_TEST.allIds()){const t=englishTask(id);assert.equal(t.questions.length,10);total+=10;const a=t.questions.map(q=>q.kind==='qcm'?q.right:q.expected);assert.equal(gradeEnglishTask(id,a,ENGLISH_BANK_VERSION).score,10); }assert.equal(total,120);
});
test('Variantes grammaticales correctes et erreurs refusées',()=>{
function verify(id,prompt,good,bad){const t=englishTask(id),i=t.questions.findIndex(q=>q.prompt.includes(prompt));assert(i>=0);const a=t.questions.map(q=>q.kind==='qcm'?q.right:q.expected);for(const v of good){a[i]=v;assert.equal(gradeEnglishTask(id,a,ENGLISH_BANK_VERSION).items[i].correct,true,v);}for(const v of bad){a[i]=v;assert.equal(gradeEnglishTask(id,a,ENGLISH_BANK_VERSION).items[i].correct,false,v);}}
verify('ENQ_L03_01','prétérit négatif',["I didn't go","did not go"],["I didn't went","I don't go"]);
verify('ENQ_L04_01','I like ___',['drawing','to draw'],['draw','draws']);
verify('ENQ_L06_01',"J'aime dessiner",['I like drawing','I like to draw'],['I like draw','I likes drawing']);
verify('ENQ_L06_01','Je suis élève',['I am a pupil',"I'm a student"],['I am pupil','I have a pupil']);
});
