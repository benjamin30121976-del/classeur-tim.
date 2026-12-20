/* V2 cumulatif. Nouvelle famille d'identifiants : les copies V1 ne sont
   jamais renommées, recalculées ni écrasées. Référentiel privé, stable par date. */
import {COURSE_DATES,SUNDAY_ROWS} from './sunday-curriculum-20261220.mjs';
export const SUNDAY40_START='20260920';
export const SUNDAY40_ROLLOUT='2026-12-20';
export const SUNDAY40_COUNT=40;
const SUBJECTS=['Mathématiques','Français','Anglais','Espagnol','Histoire-géographie','EMC','Physique-chimie','SVT'];
const n=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
const dateFor=id=>id.slice(9,13)+'-'+id.slice(13,15)+'-'+id.slice(15,17);
const iso=s=>s.slice(0,4)+'-'+s.slice(4,6)+'-'+s.slice(6,8);
export function sunday40Id(id){
 const m=/^SUNDAY40_(20\d{6})$/.exec(String(id));
 if(!m||m[1]<SUNDAY40_START)return false;
 const d=new Date(iso(m[1])+'T12:00:00Z');
 return Number.isFinite(d.getTime())&&d.getUTCDay()===0&&d.toISOString().slice(0,10)===iso(m[1]);
}
export function legacySundayIds(id){
 if(!sunday40Id(id))return [];
 const date=id.slice(9);
 return ['SUNDAY_'+date,'SUN_'+date,...(date==='20261115'?['SUNDAY_BILAN_20261115']:[])];
}
export function isSupersededSunday(ex,now){
 return ex?.kind==='sunday'&&!sunday40Id(ex.id)&&typeof now==='string'&&now>=SUNDAY40_ROLLOUT;
}
export function sundayDatesThrough(on){
 const dates=[];const d=new Date(iso(SUNDAY40_START)+'T12:00:00Z'),end=new Date(on+'T12:00:00Z');
 for(;d<=end&&d.getUTCFullYear()<=end.getUTCFullYear();d.setUTCDate(d.getUTCDate()+7)){
  // Ne pas mélanger de rentrée scolaire différente lors du renouvellement annuel.
  if(d.getUTCFullYear()===2026&&d.getUTCMonth()>=8||d.getUTCFullYear()===2027&&d.getUTCMonth()<7)
   dates.push('SUNDAY40_'+d.toISOString().slice(0,10).replace(/-/g,''));
 }
 return dates;
}
function inferredDifficulty(q){
 if(q.format==='reason'||q.type==='reason')return 'difficile';
 if(q.type==='mc')return 'facile';
 if(/^(?:explique|justifie|pourquoi|compare|déduis|transforme|traduis|rédige|calcule|conjugue|write|translate|complete: while)/i.test(q.q))return 'difficile';
 return 'moyenne';
}
const standalone=q=>!/(?:au (?:dixième|premier|deuxième|troisième) jour|quantité de [A-Z] \?|(?:d.après|selon|sur|dans|à partir de) (?:le|la|les|ce|cette|ces) (?:doc(?:ument)?s?|graphique|tableau|schéma|figure|image|photo|extrait|texte ci)|ci[- ](?:dessus|dessous)|courbe [AB]\b|document \d|dar la búsqueda|selon le contexte|Son \/ votre livre)/i.test(q.q);
const eligible=q=>q&&standalone(q)&&['mc','text','reason'].includes(q.type)&&typeof q.q==='string'&&q.q.trim()&&typeof q.why==='string'&&q.why.trim()&&
 (q.type==='mc'?Array.isArray(q.options)&&q.options.length>=2&&new Set(q.options).size===q.options.length&&Number.isInteger(q.right)&&q.right>=0&&q.right<q.options.length:
 q.type==='reason'?Array.isArray(q.methods)&&Number.isInteger(q.right)&&q.answer!==undefined&&Array.isArray(q.parts):typeof q.right==='string'&&q.right.trim());
export function buildSunday40(id,baseQuestions){
 if(!sunday40Id(id))return null;
 const period=dateFor(id);
 const yearStart=(Number(period.slice(5,7))>=9?period.slice(0,4):String(Number(period.slice(0,4))-1))+'-09-01';
 const items=[...baseQuestions.map(q=>({...q,date:COURSE_DATES[q.lessonId],difficulty:inferredDifficulty(q)})),...SUNDAY_ROWS];
 const pool=[],seen=new Set();
 for(const [index,raw] of items.entries()){
  if(!eligible(raw)||!raw.date||raw.date<yearStart||raw.date>period||!SUBJECTS.includes(raw.subject))continue;
  const subject=/^HG_BIS0[6-8]$/.test(raw.lessonId)?'EMC':raw.subject;
  const key=subject+'|'+n(raw.q);
  if(seen.has(key))continue;seen.add(key);
  pool.push({...raw,subject,difficulty:raw.difficulty||inferredDifficulty(raw),sourceId:'sun40-'+index});
 }
 const available=SUBJECTS.filter(s=>pool.some(q=>q.subject===s));
 if(pool.length<40||!available.length)return null;
 const ranks=new Map(pool.map(q=>[q.sourceId,hash(q.sourceId+'|'+id)]));
 const serial=Math.floor((new Date(period+'T12:00:00Z')-new Date(iso(SUNDAY40_START)+'T12:00:00Z'))/604800000);
 // Places supplémentaires tournantes ; choisir des leçons distinctes avant de répéter.
 const selected=[],subjectsUsed={},lessonsUsed={},subjectRecentUsed={},chosen=new Set(),facts=new Set();
 const recentDate=new Date(new Date(period+'T12:00:00Z').getTime()-14*86400000).toISOString().slice(0,10);
 const recentCost=q=>!subjectRecentUsed[q.subject]&&q.date>=recentDate?0:1;
 const fact=q=>q.subject+'|'+q.lessonId+'|'+n(q.type==='mc'?q.options[q.right]:q.type==='text'?q.right:q.q);
 for(const row of pool)row.fact=fact(row);
 const subjectRank=Object.fromEntries(available.map((s,i)=>[s,(i+serial)%available.length]));
 const target={facile:10,moyenne:20,difficile:10};
 // En premier, les catégories rares. Tirage stable par semaine, diversité par leçon.
 for(const diff of ['difficile','facile','moyenne']){
  for(let i=0;i<target[diff];i++){
   let best=null,bestRank=null;
   for(const candidate of pool){
    if(candidate.difficulty!==diff||chosen.has(candidate.sourceId)||facts.has(candidate.fact))continue;
    const rank=[subjectsUsed[candidate.subject]||0,recentCost(candidate),lessonsUsed[candidate.lessonId]||0,subjectRank[candidate.subject],ranks.get(candidate.sourceId)];
    if(!best||rank.some((v,j)=>v<bestRank[j]&&rank.slice(0,j).every((x,k)=>x===bestRank[k]))){best=candidate;bestRank=rank;}
   }
   if(!best)return null;
   const q=best;chosen.add(q.sourceId);facts.add(q.fact);selected.push(q);
   subjectsUsed[q.subject]=(subjectsUsed[q.subject]||0)+1;lessonsUsed[q.lessonId]=(lessonsUsed[q.lessonId]||0)+1;
   if(q.date>=recentDate)subjectRecentUsed[q.subject]=true;
  }
 }
 // Mélanger l’ordre des énoncés et des propositions sans modifier la réponse.
 const questions=selected.sort((a,b)=>hash(id+'|order|'+a.sourceId)-hash(id+'|order|'+b.sourceId)).map((raw,i)=>{
  const {date,fact,...q}=raw;
  if(q.type==='reason'&&q.subject==='Physique-chimie'&&q.lessonId==='PC_BIS02'&&q.answer==='+1'){
   const [protons,electrons]=q.parts;q.why='Après la perte de 1 électron, il reste '+electrons+' électrons pour '+protons+' protons. Charge : '+protons+' − '+electrons+' = +1. L’ion est positif.';
  }
  if(q.type==='mc'){
   const correct=q.options[q.right];
   q.options=q.options.map((v,j)=>({v,j,order:hash(id+'|'+raw.sourceId+'|'+j)})).sort((a,b)=>a.order-b.order).map(x=>x.v);
   q.right=q.options.indexOf(correct);
  }
  return {...q,number:i+1,sourceDate:date,skill:q.skill||q.subject+' — révision cumulative'};
 });
 if(questions.length!==40||new Set(questions.map(q=>n(q.q))).size!==40)return null;
 return {id,kind:'sunday',category:'challenge',questionBank:'mixed-202611-v1',sundayVersion:'40-20261220-v1',period,
  title:'Grand défi du dimanche — '+period.split('-').reverse().join('/'),
  description:'40 questions cumulatives sur les cours étudiés depuis la rentrée : '+[...new Set(questions.map(q=>q.subject))].join(', ')+'. 10 faciles, 20 intermédiaires, 10 difficiles.',
  level:'Grand contrôle du dimanche',subject:'Défis',lesson:questions[0].lessonId,
  realLessons:[...new Set(questions.map(q=>q.lessonId))],legacySundayIds:legacySundayIds(id),questions};
}
