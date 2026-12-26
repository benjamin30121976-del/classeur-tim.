/* Barème XP V18 des missions. Aucune modification des notes déjà enregistrées. */
/* Exercices d'entraînement liés à une leçon, distincts des devoirs ENT.
   Une seule validation : 7/10 → +1, 5/10 → +0,5, moins de 5 → 0.
   Pas de pénalité, pas de modification rétroactive des notes. */
export function lessonTrainingPoints(score,total=10){
 if(!Number.isFinite(score)||!Number.isFinite(total)||total<=0||score<0||score>total)
  throw Error('Invalid lesson exercise score');
 const p=score/total;
 return p>=0.9?2:p>=0.7?1.5:p>=0.5?1:0;
}
export function rawPoints({kind,category,score,total,needsReview,homeworkBonus=false,missionId="",period=""}) {
 if(!category||needsReview||!total)return 0;
 // Un Bonus devoirs suit toujours le barème des leçons, même si une ancienne fiche porte une autre catégorie.
 if(homeworkBonus===true)return lessonTrainingPoints(score,total);
 // Les relevés privés, les devoirs ENT et les défis sont exclus de ce barème.
 if(kind==='training'&&(category==='school'||category==='training'))
  return lessonTrainingPoints(score,total);
 if(category==='school'||category==='training')return 0;
 const p=Math.max(0,Math.min(1,score/total));
 // Défi bonus du jour : 5 XP dès 70 %. L'ancien barème Parent est conservé.
 if(kind==='bonus-day')return p>=.7?3:p>=.5?1.5:0;
  if(kind==='bonus-parent')return p>=.85?3:0;
 if(kind==='daily')return p>=.9?5:p>=.7?4:p>=.5?2:p>=.2?1:0;
 if(kind==='weekly'){
  // Nouveau barème à partir du samedi 26/12. Les copies, simulations
  // et corrections historiques (dont 14/11) conservent le barème initial.
  const key=String(missionId),date=String(period);
  const updated=(/^WEEK_20\d{2}W\d{2}$/.test(key)&&key>='WEEK_2026W52')||
    (/^20\d{2}-\d{2}-\d{2}$/.test(date)&&date>='2026-12-21')||
    (/^SAT_20\d{6}$/.test(key)&&key>='SAT_20261226');
  if(updated)return p<.5?0:Math.min(10,Math.max(1,Math.floor(p*20+1e-8)-10));
  return p>=.85?10:p>=.75?7:p>=.6?4:p>=.5?1:0;
 }
 if(kind==='sunday'){
  // Nouvelle version sur 40. Les copies et simulations des anciens formats gardent leur barème historique.
  if(total===40)return p<.5?0:Math.min(20,Math.max(1,Math.floor(score+1e-8)-20));
  return p>=.85?20:p>=.75?14:p>=.6?8:p>=.5?2:0;
 }
 if(category==='bonus')return p===1?1:p>=.6?0.5:0;
 throw Error('Unknown exercise category');
}
export function cappedPoints(raw,dayEarned=0,dayLost=0,weekEarned=0,dayBonus=0,category='bonus',bucket=''){
 if(!Number.isFinite(raw))throw Error('Invalid XP');
 if(raw<=0)return 0;
 // Plafond commun défis passés + défis bonus : +5 XP comptés par jour.
 if(bucket==='bonus-past'||category==='bonus')return Math.min(raw,Math.max(0,5-Number(dayBonus||0)));
 // Exercices des leçons : 2 exercices comptés par jour, soit +4 XP maximum.
 if(bucket==='lesson')return Math.min(raw,Math.max(0,4-Number(dayEarned||0)));
 return raw;
}
export function weeklyReward(points){
 const xp=Math.max(0,Number(points)||0);
 return xp>=80?10:xp>=40?5:xp>=20?2:0;
}
