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
 return title.includes('bonus devoir renforce')&&title.includes('triangles semblables')&&title.includes('methode et justification');
}

/* --- Correction du 27/12/2026 : 8 exercices maths fautifs relevés au
   contrôle Parent (35 exercices, 306 questions). Même mécanisme : remplacement
   côté serveur sous le même identifiant, copies/notes/XP intacts. --- */
const mc=(q,options,right,why)=>({type:'mc',q,options,right,why});
const cloneQuestions=qs=>qs.map(q=>({...q,options:[...q.options]}));

/* 1. « Archive ENT — Brevet exercice 3, centre de loisirs » (5 q) :
   longueurs/aire sans dimensions, points non définis, figure sans rapport.
   Réécriture autonome : toutes les données sont dans chaque énoncé. */
export const CENTRE_LOISIRS_QUESTIONS=[
 mc('Dans un centre de loisirs, les points C, D et E sont alignés dans cet ordre. On sait que CE = 30 m et ED = 10 m. Quelle est la longueur CD ?',
  ['40 m','20 m','3 m','300 m'],1,
  'D est entre C et E, donc CD = CE − ED = 30 − 10 = 20 m. Additionner 30 et 10 serait faux : ED est déjà compris dans CE.'),
 mc('Un triangle CDG est rectangle en D, avec CD = 20 m et DG = 15 m. Quelle est la longueur CG, l’hypoténuse ?',
  ['35 m','5 m','25 m','17,5 m'],2,
  'D’après le théorème de Pythagore : CG² = CD² + DG² = 20² + 15² = 400 + 225 = 625, donc CG = 25 m.'),
 mc('Un potager rectangulaire mesure 20 m de longueur et 15 m de largeur. Quelle est son aire ?',
  ['70 m²','300 m²','35 m²','600 m²'],1,
  'Aire d’un rectangle = longueur × largeur = 20 × 15 = 300 m². Le nombre 70 correspond au périmètre, pas à l’aire.'),
 mc('Un potager rectangulaire mesure 20 m de longueur et 15 m de largeur. Quel est son périmètre ?',
  ['300 m','35 m','70 m','140 m'],2,
  'Périmètre d’un rectangle = 2 × (longueur + largeur) = 2 × (20 + 15) = 70 m.'),
 mc('On entoure un potager rectangulaire de 20 m sur 15 m avec une clôture qui coûte 3 € le mètre. Combien coûte la clôture ?',
  ['105 €','210 €','900 €','180 €'],1,
  'Le périmètre vaut 2 × (20 + 15) = 70 m. La clôture coûte donc 70 × 3 = 210 €.')
];

/* 2. « Archive ENT — Exercices 2 et 3 de calcul littéral » (6 q) :
   programmes A et B jamais définis. Ils sont définis dans chaque énoncé. */
export const CALCUL_LITTERAL_QUESTIONS=[
 mc('Programme A : choisir un nombre x, lui ajouter 3, puis multiplier le résultat par 2. Quelle expression obtient-on ?',
  ['x + 3 × 2','2(x + 3)','2x + 3','x + 6'],1,
  'On ajoute d’abord 3, ce qui donne x + 3, puis on multiplie tout par 2 : 2(x + 3). Écrire 2x + 3 oublierait de multiplier le 3.'),
 mc('Programme A : choisir un nombre x, lui ajouter 3, puis multiplier le résultat par 2. Quel résultat obtient-on pour x = 4 ?',
  ['11','14','20','9'],1,
  'On remplace x par 4 : 4 + 3 = 7, puis on multiplie le résultat par 2 : 7 × 2 = 14.'),
 mc('Programme B : choisir un nombre x, le multiplier par 5, puis soustraire 7 au résultat. Quelle expression obtient-on ?',
  ['5(x − 7)','x × 5 − 7','5 − 7x','(x − 7) × 5'],1,
  'On multiplie d’abord x par 5, ce qui donne 5x, puis on soustrait 7 : 5x − 7. Les parenthèses de 5(x − 7) changeraient l’ordre des calculs.'),
 mc('Programme B : choisir un nombre x, le multiplier par 5, puis soustraire 7 au résultat. Quel résultat obtient-on pour x = 3 ?',
  ['−20','8','15','−4'],1,
  'On remplace x par 3 : 3 × 5 = 15, puis on soustrait 7 au résultat : 15 − 7 = 8.'),
 mc('Développe et réduis l’expression 3(x − 4).',
  ['3x − 4','3x − 12','x − 12','3x + 12'],1,
  'On distribue le 3 sur les deux termes : 3 × x − 3 × 4 = 3x − 12.'),
 mc('Réduis l’expression 4x + 7 − 2x + 3.',
  ['6x + 10','2x + 10','2x + 4','12x'],1,
  'On regroupe les x : 4x − 2x = 2x. On regroupe les nombres : 7 + 3 = 10. Résultat : 2x + 10.')
];

/* 3. « Archive ENT — Les six programmes de calcul » (6 q) :
   énoncés tronqués au début. Le départ x est énoncé pour chaque programme. */
export const SIX_PROGRAMMES_QUESTIONS=[
 mc('Programme 1 : choisir un nombre x, lui soustraire 9, puis multiplier le résultat par 2. Quelle expression obtient-on ?',
  ['2x − 9','2(x − 9)','x − 18','2x + 18'],1,
  'On soustrait d’abord 9, ce qui donne x − 9, puis on multiplie tout par 2 : 2(x − 9), soit 2x − 18 une fois développé.'),
 mc('Programme 2 : choisir un nombre x, lui ajouter 5, puis multiplier le résultat par 3. Quelle expression obtient-on ?',
  ['3x + 5','3(x + 5)','x + 15','3x + 15'],3,
  '3(x + 5) se développe en 3 × x + 3 × 5 = 3x + 15. Écrire 3x + 5 oublierait de multiplier le 5.'),
 mc('Programme 3 : choisir un nombre x, le multiplier par 4, puis ajouter 7 au résultat. Quelle expression obtient-on ?',
  ['4(x + 7)','4x + 7','11x','4x + 28'],1,
  'On multiplie d’abord x par 4, ce qui donne 4x, puis on ajoute 7 : 4x + 7.'),
 mc('Programme 4 : choisir un nombre x, le multiplier par 2, soustraire 3 au résultat, puis multiplier le tout par 5. Quelle expression obtient-on ?',
  ['10x − 3','5(2x − 3)','10x − 15','7x − 15'],2,
  'Après les deux premières étapes on a 2x − 3. En multipliant tout par 5 : 5(2x − 3) = 10x − 15.'),
 mc('Programme 5 : choisir un nombre x, lui soustraire 2, puis élever le résultat au carré. Quelle expression obtient-on ?',
  ['x² − 4','(x − 2)²','x − 4','2(x − 2)'],1,
  'On soustrait d’abord 2, ce qui donne x − 2, puis on élève tout au carré : (x − 2)².'),
 mc('Programme 6 : choisir un nombre x, lui ajouter 1, multiplier le résultat par 6, puis soustraire 6. Quelle expression obtient-on ?',
  ['6x + 6','6x','6x − 6','x + 1'],1,
  '6(x + 1) − 6 = 6x + 6 − 6 = 6x. Le +6 et le −6 s’annulent.')
];

/* 4. « Archive ENT — Trois premières cases de Thalès » (6 q) :
   renvois à un tableau absent. Les données de chaque case sont dans l’énoncé. */
export const CASES_THALES_QUESTIONS=[
 mc('ABC est un triangle. M est un point de [AB], N est un point de [AC] et les droites (MN) et (BC) sont parallèles. On sait que AM = 2 cm, AB = 6 cm et AN = 3 cm. Quelle est la longueur AC ?',
  ['4 cm','9 cm','7 cm','12 cm'],1,
  'D’après le théorème de Thalès, AM/AB = AN/AC, donc 2/6 = 3/AC, ce qui donne AC = 3 × 6 ÷ 2 = 9 cm.'),
 mc('ABC est un triangle. M est un point de [AB], N est un point de [AC] et les droites (MN) et (BC) sont parallèles. On sait que AM = 4 cm, AB = 10 cm et BC = 15 cm. Quelle est la longueur MN ?',
  ['6 cm','9 cm','25 cm','11 cm'],0,
  'D’après le théorème de Thalès, MN/BC = AM/AB = 4/10 = 0,4, donc MN = 15 × 0,4 = 6 cm.'),
 mc('ABC est un triangle. M est un point de [AB], N est un point de [AC] et les droites (MN) et (BC) sont parallèles. On sait que AB = 8 cm, AM = 6 cm et AC = 12 cm. Quelle est la longueur AN ?',
  ['16 cm','9 cm','10 cm','6 cm'],1,
  'D’après le théorème de Thalès, AN/AC = AM/AB = 6/8 = 0,75, donc AN = 12 × 0,75 = 9 cm.'),
 mc('ABC est un triangle. M est un point de [AB], N est un point de [AC] et les droites (MN) et (BC) sont parallèles. On sait que MN = 5 cm, BC = 20 cm et AM = 3 cm. Quelle est la longueur AB ?',
  ['8 cm','12 cm','15 cm','7,5 cm'],1,
  'Le coefficient de réduction vaut MN/BC = 5/20 = 0,25. Donc AM = 0,25 × AB, ce qui donne AB = 3 ÷ 0,25 = 12 cm.'),
 mc('ABC est un triangle. M est un point de [AB] avec AM = 2 cm et AB = 6 cm. N est un point de [AC] avec AN = 3 cm et AC = 9 cm. Que peut-on dire des droites (MN) et (BC) ?',
  ['Elles sont perpendiculaires','Elles sont parallèles','Elles sont confondues','On ne peut rien dire'],1,
  'AM/AB = 2/6 = 1/3 et AN/AC = 3/9 = 1/3 : les rapports sont égaux, donc d’après la réciproque du théorème de Thalès, (MN) et (BC) sont parallèles.'),
 mc('ABC est un triangle. M est un point de [AB], N est un point de [AC] et les droites (MN) et (BC) sont parallèles. On sait que AM = 9 cm et AB = 12 cm. Quel est le coefficient de réduction qui permet de passer du triangle ABC au triangle AMN ?',
  ['4/3','0,75','3','1,33'],1,
  'Coefficient de réduction = AM/AB = 9/12 = 0,75. Le nombre 4/3 serait le coefficient d’agrandissement inverse.')
];

/* 5. « Archive — Vérification du contrôle du 16 octobre » (5 q) :
   renvois à un sujet A/B absent. Réécriture sans renvoi. */
export const VERIFICATION_CONTROLE_QUESTIONS=[
 mc('Développe et réduis l’expression (x + 3)(x − 2).',
  ['x² + x − 6','x² − 6','x² + 5x − 6','x² + x + 6'],0,
  '(x + 3)(x − 2) = x² − 2x + 3x − 6 = x² + x − 6.'),
 mc('Résous l’équation 3x − 5 = 10.',
  ['x = 5','x = 15','x = 5/3','x = 3'],0,
  '3x = 10 + 5 = 15, donc x = 15 ÷ 3 = 5.'),
 mc('Un triangle rectangle a des côtés de l’angle droit de 6 cm et 8 cm. Quelle est la longueur de l’hypoténuse ?',
  ['14 cm','10 cm','12 cm','48 cm'],1,
  'D’après le théorème de Pythagore : hypoténuse² = 6² + 8² = 36 + 64 = 100, donc l’hypoténuse mesure 10 cm.'),
 mc('Calcule 3/4 + 1/2 et donne le résultat sous forme de fraction simplifiée.',
  ['4/6','5/4','4/4','3/8'],1,
  'On met au même dénominateur : 3/4 + 2/4 = 5/4. Additionner les dénominateurs donnerait 4/6, ce qui est faux.'),
 mc('Calcule 2³ × 2².',
  ['2⁵ = 32','2⁶ = 64','4⁵ = 1024','2¹ = 2'],0,
  'Quand on multiplie deux puissances de même base, on additionne les exposants : 2³ × 2² = 2⁵ = 32.')
];

const REWRITTEN_EXERCISES=[
 {match:t=>t.includes('centre de loisirs'),count:5,questions:CENTRE_LOISIRS_QUESTIONS},
 {match:t=>t.includes('exercices 2 et 3 de calcul litteral'),count:6,questions:CALCUL_LITTERAL_QUESTIONS},
 {match:t=>t.includes('six programmes de calcul'),count:6,questions:SIX_PROGRAMMES_QUESTIONS},
 {match:t=>t.includes('trois premieres cases de thales'),count:6,questions:CASES_THALES_QUESTIONS},
 {match:t=>t.includes('verification du controle du 16 octobre'),count:5,questions:VERIFICATION_CONTROLE_QUESTIONS}
];

/* 6. « Bonus devoirs — Mathématiques — 2026-11-23 » : choix non calculés
   du type « x = 12 + 1 ». On calcule le choix, la bonne réponse ne change pas. */
function computeChoice(option){
 const m=String(option||'').trim().replace(/−/g,'-').match(/^x\s*=\s*(-?\d+(?:[.,]\d+)?)\s*([+\-])\s*(-?\d+(?:[.,]\d+)?)$/i);
 if(!m)return option;
 const a=parseFloat(m[1].replace(',','.')),b=parseFloat(m[3].replace(',','.'));
 const value=m[2]==='+'?a+b:a-b;
 return 'x = '+String(Math.round(value*100)/100).replace('.',',');
}

/* 7. Choix de même valeur (3/5 et 0,6) : on remplace le choix fautif,
   jamais la bonne réponse, par une valeur distincte et plausible. */
function numericValue(option){
 const text=String(option||'').trim().replace(',','.');
 const frac=text.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)$/);
 if(frac)return parseFloat(frac[1])/parseFloat(frac[2]);
 return /^-?\d+(?:\.\d+)?$/.test(text)?parseFloat(text):NaN;
}
function dedupeChoiceValues(question){
 if(!Array.isArray(question?.options))return question;
 const values=question.options.map(numericValue);
 const seen=new Map();let changed=false;
 const options=question.options.map((option,i)=>{
  const v=values[i];
  if(!Number.isFinite(v))return option;
  if(!seen.has(v)){seen.set(v,i);return option;}
  if(i===question.right)return option;
  const candidate=['5/3','1,6','2/5','0,35','2,5'].find(c=>![...seen.keys()].some(k=>Math.abs(k-numericValue(c))<1e-9));
  if(!candidate)return option;
  seen.set(numericValue(candidate),i);changed=true;return candidate;
 });
 return changed?{...question,options}:question;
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
  return {...exercise,questions:cloneQuestions(TRIANGLES_SEMBLABLES_QUESTIONS)};
 }
 const title=norm(exercise.title);
 const rewritten=REWRITTEN_EXERCISES.find(r=>r.match(title)&&exercise.questions.length===r.count);
 if(rewritten)return {...exercise,questions:cloneQuestions(rewritten.questions)};
 /* Corrections ciblées, question par question, sans toucher au reste. */
 if(title.includes('bonus devoirs')&&title.includes('2026-11-23')&&exercise.questions.length===10){
  const questions=exercise.questions.map(q=>Array.isArray(q?.options)?{...q,options:q.options.map(computeChoice)}:q);
  if(questions.some((q,i)=>q.options?.some((o,j)=>o!==exercise.questions[i].options?.[j])))return {...exercise,questions};
 }
 if(title.includes('entrainement renforce')&&title.includes('agrandissement')&&exercise.questions.length===10){
  const questions=exercise.questions.map((q,i)=>i===6?dedupeChoiceValues(q):q);
  if(questions[6]!==exercise.questions[6])return {...exercise,questions};
 }
 if(title.includes('demontrer et calculer une longueur')&&exercise.questions.length===10){
  const q9=exercise.questions[8];
  if(q9&&/rapport/i.test(q9.q)&&/reduction/i.test(norm(q9.q))&&!/grand triangle au petit|petit triangle au grand/i.test(q9.q)){
   const questions=exercise.questions.map((q,i)=>i===8?{...q,q:q.q.trim()+' Précision : on passe du grand triangle au petit triangle.'}:q);
   return {...exercise,questions};
  }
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
