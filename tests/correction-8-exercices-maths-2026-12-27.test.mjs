import test from 'node:test';
import assert from 'node:assert/strict';
import {fixExerciseStatements} from '../worker/exercise-statement-fixes.mjs';

const fake=(title,count,extra={})=>({id:'X_'+title,title,lesson:'MBIS01',...extra,
 questions:Array.from({length:count},(_,i)=>({type:'mc',q:'ancien énoncé '+(i+1),options:['a','b','c','d'],right:0,why:'x'}))});

const REWRITTEN=[
 ['Archive ENT — Brevet exercice 3, centre de loisirs',5,
  ['20 m','25 m','300 m²','70 m','210 €']],
 ['Archive ENT — Exercices 2 et 3 de calcul littéral',6,
  ['2(x + 3)','14','x × 5 − 7','8','3x − 12','2x + 10']],
 ['Archive ENT — Les six programmes de calcul',6,
  ['2(x − 9)','3x + 15','4x + 7','10x − 15','(x − 2)²','6x']],
 ['Archive ENT — Trois premières cases de Thalès',6,
  ['9 cm','6 cm','9 cm','12 cm','Elles sont parallèles','0,75']],
 ['Archive — Vérification du contrôle du 16 octobre',5,
  ['x² + x − 6','x = 5','10 cm','5/4','2⁵ = 32']]
];

test('5 archives réécrites : autonomes, sans renvoi absent, réponses recalculées',()=>{
 for(const [title,count,answers] of REWRITTEN){
  const old=fake(title,count);
  const fixed=fixExerciseStatements(old);
  assert.equal(fixed.id,old.id,title);
  assert.equal(fixed.lesson,old.lesson,title);
  assert.equal(fixed.questions.length,count,title);
  assert.deepEqual(fixed.questions.map(q=>q.options[q.right]),answers,title);
  for(const q of fixed.questions){
   assert.doesNotMatch(q.q,/dans le devoir|sujet [ab]\b|programme [ab]\b(?! :)|figure ci-contre|tableau/i,title+' : '+q.q);
   assert.equal(q.options.length,4,title);
   assert.equal(new Set(q.options).size,4,title+' : '+q.q);
   assert.ok(q.why.length>=30,title);
  }
 }
});

test('programmes définis et départ énoncé',()=>{
 const litteral=fixExerciseStatements(fake('Archive ENT — Exercices 2 et 3 de calcul littéral',6));
 assert.match(litteral.questions[0].q,/Programme A : choisir un nombre x/);
 assert.match(litteral.questions[2].q,/Programme B : choisir un nombre x/);
 const six=fixExerciseStatements(fake('Archive ENT — Les six programmes de calcul',6));
 for(const q of six.questions)assert.match(q.q,/choisir un nombre x/);
});

test('bonus 2026-11-23 : choix calculés, bonne réponse inchangée',()=>{
 const old=fake('Bonus devoirs — Mathématiques — 2026-11-23',10,{homeworkBonus:true});
 old.questions[4]={type:'mc',q:'Résous x − 1 = 12.',options:['x = 12 + 1','x = 12 − 1','x = 12','x = 1'],right:0,why:'x'};
 old.questions[5]={type:'mc',q:'Résous x − 1 = 4.',options:['x = 4 − 1','x = 4 + 1','x = 4','x = 1'],right:1,why:'x'};
 const fixed=fixExerciseStatements(old);
 assert.deepEqual(fixed.questions[4].options,['x = 13','x = 11','x = 12','x = 1']);
 assert.deepEqual(fixed.questions[5].options,['x = 3','x = 5','x = 4','x = 1']);
 assert.equal(fixed.questions[4].right,0);
 assert.equal(fixed.questions[5].right,1);
});

test('entraînement renforcé Q7 : plus deux choix de même valeur',()=>{
 const old=fake('Entraînement renforcé — agrandissement, réduction et triangles semblables',10);
 old.questions[6]={type:'mc',q:'Quel est le coefficient ?',options:['3/5','0,6','5/3','1'],right:0,why:'x'};
 const fixed=fixExerciseStatements(old);
 const values=fixed.questions[6].options.map(o=>o.includes('/')?eval(o):parseFloat(o.replace(',','.')));
 assert.equal(new Set(values).size,4);
 assert.equal(fixed.questions[6].options[0],'3/5');
 assert.equal(fixed.questions[6].right,0);
});

test('triangles semblables Q9 : sens du rapport précisé',()=>{
 const old=fake('Entraînement — Triangles semblables — démontrer et calculer une longueur',10);
 old.questions[8]={type:'mc',q:'Quel est le rapport de réduction ?',options:['0,4','2,5','4,5','0,75'],right:0,why:'x'};
 const fixed=fixExerciseStatements(old);
 assert.match(fixed.questions[8].q,/du grand triangle au petit triangle/);
 assert.equal(fixed.questions[8].right,0);
});

test('pas de remplacement abusif des autres bonus triangles semblables',()=>{
 const other=fake('Bonus devoirs — Triangles semblables et fiche du brevet à signer',10,{homeworkBonus:true});
 const fixed=fixExerciseStatements(other);
 assert.match(fixed.questions[0].q,/ancien énoncé 1/i);
 const untouched=fake('Fractions : les quatre opérations',10);
 assert.equal(fixExerciseStatements(untouched),untouched);
});
