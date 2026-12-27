/* Corrections d'énoncés appliquées côté serveur, sans toucher aux copies,
   notes ni XP déjà enregistrés. L'exercice source vit dans Firestore
   (catalogue privé) : on remplace ses questions à la lecture et à la
   validation, sous le même identifiant, pour que l'historique reste lié. */

const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

/* « Bonus devoir renforcé — triangles semblables (méthode et justification) »
   fait par Tim le 27/12/2026 : renvois à un devoir absent, doublons,
   question maladroite. Réécriture autonome, niveau 3e, comparable au
   devoir du professeur mais pas identique. Réponses recalculées. */
export const TRIANGLES_SEMBLABLES_QUESTIONS=[
 {type:'mc',q:'ABC est un triangle équilatéral de côté 4 cm. EFG est un triangle équilatéral de côté 6 cm. Que peut-on dire de ces deux triangles ?',
  options:['Ils sont semblables, car leurs angles sont égaux','Ils ne sont pas semblables, car leurs côtés sont différents','Ils sont égaux, car ce sont deux triangles équilatéraux','On ne peut pas savoir sans connaître leurs angles'],right:0,
  why:'Deux triangles équilatéraux ont des angles de 60° : leurs angles sont égaux, donc ils sont semblables. Ils ne sont pas égaux pour autant, car leurs côtés mesurent 4 cm et 6 cm.'},
 {type:'mc',q:'ABC est un triangle équilatéral de côté 4 cm et EFG un triangle équilatéral de côté 6 cm. Quel est le coefficient qui permet de passer de ABC à EFG ?',
  options:['2/3','3/2','10','24'],right:1,
  why:'On divise la longueur d’arrivée par la longueur de départ : 6 ÷ 4 = 3/2 = 1,5. C’est un agrandissement, le coefficient est plus grand que 1.'},
 {type:'mc',q:'Un triangle a un côté de 5 cm. On l’agrandit avec un coefficient de 1,4. Quelle est la longueur du côté correspondant dans le triangle agrandi ?',
  options:['3,6 cm','6,4 cm','7 cm','9,8 cm'],right:2,
  why:'Dans un agrandissement, chaque longueur est multipliée par le coefficient : 5 × 1,4 = 7 cm.'},
 {type:'mc',q:'Le périmètre d’un grand triangle est 24 cm. Le petit triangle semblable s’obtient avec un coefficient de réduction de 0,75. Quel est le périmètre du petit triangle ?',
  options:['18 cm','16 cm','32 cm','23,25 cm'],right:0,
  why:'Le périmètre est une longueur : il est multiplié par le coefficient, comme les côtés. 24 × 0,75 = 18 cm.'},
 {type:'mc',q:'Un triangle a une aire de 20 cm². On le réduit avec un coefficient de 0,5. Quelle est l’aire du triangle réduit ?',
  options:['10 cm²','5 cm²','40 cm²','2,5 cm²'],right:1,
  why:'L’aire est multipliée par le carré du coefficient : 0,5² = 0,25, donc 20 × 0,25 = 5 cm². Diviser l’aire par 2 serait faux.'},
 {type:'mc',q:'Deux triangles semblables ont des côtés correspondants de 9 cm et 12 cm. Lequel de ces calculs donne le coefficient d’agrandissement du petit vers le grand ?',
  options:['9 ÷ 12','12 − 9','12 ÷ 9','9 × 12'],right:2,
  why:'Le coefficient d’agrandissement est le quotient longueur d’arrivée ÷ longueur de départ : 12 ÷ 9 = 4/3. Le calcul 9 ÷ 12 donnerait le coefficient de réduction.'},
 {type:'mc',q:'ABC est un triangle rectangle isocèle en A. EFG est aussi un triangle rectangle isocèle. Pourquoi ces deux triangles sont-ils semblables ?',
  options:['Parce qu’ils ont la même aire','Parce que leurs angles sont égaux : 90°, 45° et 45°','Parce que leurs côtés ont la même longueur','Parce qu’ils ont le même périmètre'],right:1,
  why:'Un triangle rectangle isocèle a des angles de 90°, 45° et 45°. Les deux triangles ont donc les mêmes angles : ils sont semblables, même si leurs tailles diffèrent.'},
 {type:'mc',q:'On réduit un triangle avec un coefficient de 0,6. Un côté du triangle de départ mesure 10 cm. Quelle est la longueur du côté correspondant après la réduction ?',
  options:['16 cm','4 cm','10,6 cm','6 cm'],right:3,
  why:'Chaque longueur est multipliée par 0,6 : 10 × 0,6 = 6 cm. Le côté réduit est plus court que le côté de départ.'},
 {type:'mc',q:'Un petit triangle a un côté de 3 cm et le grand triangle semblable a le côté correspondant de 7,5 cm. Quel est le coefficient de réduction du grand vers le petit ?',
  options:['0,4','2,5','4,5','0,75'],right:0,
  why:'Coefficient de réduction = longueur d’arrivée ÷ longueur de départ = 3 ÷ 7,5 = 0,4. Le nombre 2,5 serait le coefficient d’agrandissement inverse.'},
 {type:'mc',q:'Une figure est agrandie avec un coefficient de 3. Par quel nombre son aire est-elle multipliée ?',
  options:['3','6','9','27'],right:2,
  why:'Quand les longueurs sont multipliées par 3, l’aire est multipliée par 3² = 9. Le nombre 27 correspondrait au volume.'}
];

function isTrianglesSemblablesBonus(exercise){
 const title=norm(exercise?.title);
 return title.includes('triangles semblables')&&title.includes('bonus');
}

/* Nettoyage générique prudent pour les autres bonus : retirer les renvois
   à un devoir absent en début d'énoncé, sans changer le sens ni la réponse. */
export function cleanStatement(q){
 let text=String(q||'').trim();
 text=text.replace(/^dans la question \d+ du devoir,\s*/i,'');
 text=text.replace(/^dans le devoir,\s*/i,'');
 text=text.replace(/^dans un autre exercice,\s*/i,'');
 if(text)text=text.charAt(0).toUpperCase()+text.slice(1);
 return text;
}

export function fixExerciseStatements(exercise){
 if(!exercise||!Array.isArray(exercise.questions))return exercise;
 if(isTrianglesSemblablesBonus(exercise)&&exercise.questions.length===10){
  return {...exercise,questions:TRIANGLES_SEMBLABLES_QUESTIONS.map(q=>({...q,options:[...q.options]}))};
 }
 if(exercise.homeworkBonus===true||norm(exercise.title).includes('bonus')){
  const questions=exercise.questions.map(q=>{
   const cleaned=cleanStatement(q?.q);
   return cleaned&&cleaned!==q.q?{...q,q:cleaned}:q;
  });
  if(questions.some((q,i)=>q!==exercise.questions[i]))return {...exercise,questions};
 }
 return exercise;
}

export function fixCatalogStatements(catalog){
 if(!catalog)return catalog;
 const fixList=list=>Array.isArray(list)?list.map(fixExerciseStatements):list;
 return {
  ...catalog,
  content:catalog.content?{...catalog.content,exercises:fixList(catalog.content.exercises)}:catalog.content,
  additions:catalog.additions?{...catalog.additions,exercises:fixList(catalog.additions.exercises)}:catalog.additions
 };
}
