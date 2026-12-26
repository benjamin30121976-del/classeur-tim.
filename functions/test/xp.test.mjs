import test from 'node:test';
import assert from 'node:assert/strict';
import {rawPoints,cappedPoints,lessonTrainingPoints,weeklyReward} from '../xp.mjs';
test('Devoirs ENT : toujours 0 XP, quelle que soit la note',()=>{for(const score of [0,4,6,10])assert.equal(rawPoints({category:'school',score,total:10}),0);});
test('Un relevé training sans kind training ne crée pas de XP',()=>assert.equal(rawPoints({category:'training',score:10,total:10}),0));
test('Défis bonus : 0 à 1 XP',()=>{
 for(let score=0;score<=10;score++){const n=rawPoints({category:'bonus',score,total:10});assert.ok(n>=0&&n<=1)}
});
test('Manual review blocks automatic XP',()=>assert.equal(rawPoints({category:'bonus',score:2,total:2,needsReview:true}),0));
test('Notation 2026-12-26 : plafonds bonus/passés et leçons, aucun XP négatif',()=>{
 assert.equal(cappedPoints(8,9,0,49,0,'challenge', 'official'),8);
 assert.equal(cappedPoints(2,0,0,0,3,'bonus'),2);
 assert.equal(cappedPoints(2,0,0,0,4,'bonus'),1);
 assert.equal(cappedPoints(5,0,0,0,5,'challenge','bonus-past'),0);
 assert.equal(cappedPoints(2,3,0,0,0,'school','lesson'),1);
 assert.equal(cappedPoints(-1,0,4,0,0,'daily'),0);
});

test('Un devoir sans catégorie explicite ne rapporte aucun XP',()=>assert.equal(rawPoints({score:10,total:10}),0));
test('Un devoir ENT ne retire jamais de XP même avec zéro bonne réponse',()=>assert.equal(rawPoints({category:'school',kind:'daily',score:0,total:10}),0));

test('Exercices des leçons : 2 / 1,5 / 1 / 0 XP et aucune pénalité',()=>{
 for(const [score,expected] of [[0,0],[1,0],[4,0],[4.99,0],[5,1],[6,1],[6.99,1],[7,1.5],[8,1.5],[9,2],[10,2]]){
  assert.equal(lessonTrainingPoints(score,10),expected);
  for(const category of ['school','training']){
   assert.equal(rawPoints({kind:'training',category,score,total:10}),expected);
  }
 }
 assert.equal(lessonTrainingPoints(7,10),1.5);
 assert.equal(lessonTrainingPoints(5,10),1);
 assert.equal(lessonTrainingPoints(4,10),0);
});
test('Les devoirs ENT, défis et relevés privés conservent leur barème initial',()=>{
 for(const score of [0,4,5,7,10]){
  assert.equal(rawPoints({category:'school',kind:'translation-help-log',score,total:10}),0);
  assert.equal(rawPoints({category:'school',kind:'ent',score,total:10}),0);
  assert.equal(rawPoints({category:'school',score,total:10}),0);
 }
 assert.equal(rawPoints({kind:'training',category:'school',score:10,total:10,needsReview:true}),0);
 assert.equal(rawPoints({kind:'daily',category:'challenge',score:10,total:10}),5);
 assert.equal(rawPoints({kind:'daily',category:'challenge',score:0,total:10}),0);
 assert.equal(cappedPoints(0.5,0,0,0,0,'school'),0.5);
});

test('Bonus devoirs = entraînements de leçon : 0 à 10 /10 et zéro pénalité',()=>{
 for(let score=0;score<=10;score++){
  const expected=score>=9?2:score>=7?1.5:score>=5?1:0;
  assert.equal(rawPoints({category:'bonus',homeworkBonus:true,score,total:10}),expected,score+'/10');
  assert.equal(rawPoints({kind:'training',category:'school',score,total:10}),expected,score+'/10 leçon');
 }
 assert.equal(rawPoints({category:'school',homeworkBonus:true,score:7,total:10}),1.5);
 assert.equal(rawPoints({category:'school',homeworkBonus:true,score:5,total:10}),1);
 assert.equal(rawPoints({category:'bonus',homeworkBonus:true,score:10,total:10,needsReview:true}),0);
});
test('Défis passés et bonus : plafond commun +5 XP comptés par jour',()=>{
 assert.equal(cappedPoints(1,20,0,100,4,'bonus'),1);
 assert.equal(cappedPoints(1,20,0,100,5,'bonus'),0);
});
test('Défis bonus libres : 1 / 0,5 / 0 XP',()=>{
 assert.equal(rawPoints({category:'bonus',score:10,total:10}),1);
 assert.equal(rawPoints({category:'bonus',score:8,total:10}),0.5);
 assert.equal(rawPoints({kind:'bonus-day',category:'challenge',score:7,total:10}),3);
 assert.equal(rawPoints({kind:'weekly',category:'challenge',score:4,total:20}),0);
 assert.equal(rawPoints({kind:'sunday',category:'challenge',score:8,total:40}),0);
});

test('Paliers de récompense 20 / 40 / 80 XP',()=>{assert.equal(weeklyReward(19),0);assert.equal(weeklyReward(20),2);assert.equal(weeklyReward(40),5);assert.equal(weeklyReward(80),10);});
