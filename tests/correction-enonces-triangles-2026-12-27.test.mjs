import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fixExerciseStatements,fixCatalogStatements,cleanStatement,TRIANGLES_SEMBLABLES_QUESTIONS} from '../worker/exercise-statement-fixes.mjs';

const old={id:'BDENT_x',title:'Bonus devoir renforcé — triangles semblables (méthode et justification)',homeworkBonus:true,lesson:'MBIS14',
 questions:Array.from({length:10},(_,i)=>({type:'mc',q:'Dans le devoir, question '+(i+1),options:['a','b','c','d'],right:0,why:'x'}))};

test('triangles semblables : 10 questions autonomes, sans renvoi ni doublon',()=>{
 const fixed=fixExerciseStatements(old);
 assert.equal(fixed.id,old.id);
 assert.equal(fixed.lesson,old.lesson);
 assert.equal(fixed.questions.length,10);
 const texts=fixed.questions.map(q=>q.q);
 assert.equal(new Set(texts).size,10);
 for(const q of fixed.questions){
  assert.doesNotMatch(q.q,/dans le devoir|question \d+ du devoir|autre exercice|figure image/i);
  assert.equal(q.options.length,4);
  assert.equal(new Set(q.options).size,4);
  assert.ok(Number.isInteger(q.right)&&q.right>=0&&q.right<=3);
  assert.ok(q.why.length>=30);
 }
 assert.deepEqual(fixed.questions.map(q=>q.options[q.right]),[
  'Ils sont semblables, car leurs angles sont égaux','3/2','7 cm','18 cm','5 cm²',
  '12 ÷ 9','Parce que leurs angles sont égaux : 90°, 45° et 45°','6 cm','0,4','9']);
});

test('autres bonus : renvois au devoir retirés, sens conservé',()=>{
 assert.equal(cleanStatement('Dans le devoir, le triangle ABC est équilatéral.'),'Le triangle ABC est équilatéral.');
 assert.equal(cleanStatement('Dans la question 2 du devoir, quel coefficient ?'),'Quel coefficient ?');
 const other=fixExerciseStatements({id:'X',title:'Bonus devoir renforcé — fractions',homeworkBonus:true,
  questions:[{type:'text',q:'Dans le devoir, calcule 1/2 + 1/4.',right:'3/4',why:'x'}]});
 assert.equal(other.questions[0].q,'Calcule 1/2 + 1/4.');
 const untouched={id:'Y',title:'Exercice libre',questions:[{type:'text',q:'Dans le devoir, calcule.',right:'1'}]};
 assert.equal(fixExerciseStatements(untouched),untouched);
});

test('catalogue : correction appliquée au contenu et aux ajouts',()=>{
 const catalog=fixCatalogStatements({content:{exercises:[old]},additions:{exercises:[old]}});
 assert.equal(catalog.content.exercises[0].questions[0].q,TRIANGLES_SEMBLABLES_QUESTIONS[0].q);
 assert.equal(catalog.additions.exercises[0].questions.length,10);
});

test('affichage Parent : plus de numéros bruts',()=>{
 const unified=readFileSync(new URL('../parent-unified-results.js',import.meta.url),'utf8');
 const boot=readFileSync(new URL('../boot.js',import.meta.url),'utf8');
 assert.match(unified,/libellé non conservé dans la copie/);
 assert.match(unified,/choices\[Number\(response\)\]/);
 assert.match(boot,/libellé non conservé dans la copie/);
 const server=readFileSync(new URL('../worker/server.mjs',import.meta.url),'utf8');
 assert.match(server,/fixExerciseStatements\(raw\)/);
 assert.match(server,/fixCatalogStatements/);
});
