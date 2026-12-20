import {setupMissions} from './missions-v18.mjs?v=defi-du-jour-20261110-sun40-v1';
const syntheticId=id=>/^(TLM|TQM)(0[1-9]|1[0-7])$/.test(String(id));
const validRevision=id=>/^[A-Za-z][A-Za-z0-9_-]{1,35}$/.test(String(id||''));
const order=(a,b)=>String(a.savedAt||a.publishedAt||'').localeCompare(String(b.savedAt||b.publishedAt||''))||String(a.id).localeCompare(String(b.id));
export function mergeCourseContent(main, additions, options={}){
 const byId=items=>new Map(items.filter(x=>x?.id&&!syntheticId(x.id)).map(x=>[x.id,x]));
 const lessons=byId(main.lessons),exercises=byId(main.exercises);
 for(const l of options.bis||[])if(l?.id&&!lessons.has(l.id))lessons.set(l.id,l);
 const revisions=(additions?.lessons||[]).filter(l=>l?.id&&!syntheticId(l.id)&&typeof l.title==='string'&&Array.isArray(l.blocks));
 for(const l of revisions.filter(l=>!l.replacesId))lessons.set(l.id,l);
 // Les révisions gardent la référence canonique de la leçon. Les exercices
 // importés avec une révision peuvent pointer vers son identifiant physique.
 const aliases=new Map();
 for(const l of revisions.filter(l=>validRevision(l.replacesId)).sort(order)){
  const target=aliases.get(l.replacesId)||l.replacesId;
  aliases.set(l.id,target);
  const old=lessons.get(target);
  const resolved={...old,...l,id:target,revisionId:l.id};
  if(resolved.timEntBatch===true)delete resolved.replacesId;
  lessons.set(target,resolved);
 }
 for(const e of additions?.exercises||[])
  if(e?.id&&!syntheticId(e.id)&&typeof e.title==='string'&&Array.isArray(e.questions))exercises.set(e.id,e);
 for(const [id,e] of exercises){
  const canonical=aliases.get(e.lesson);
  if(canonical)exercises.set(id,{...e,lesson:canonical});
 }
 // Compatibilité avec les anciens catalogues visiteurs qui omettaient
 // replacesId : le couple de références doit exister et être cohérent.
 for(const [id,e] of exercises){
  const revision=/^(TRN|BDENT|EXENT)R_([a-f0-9]{20})$/.exec(id);
  if(!revision||e.timEntBatch!==true||e.replacesId)continue;
  const prior=exercises.get(revision[1]+'_'+revision[2]);
  if(prior?.timEntBatch===true&&prior.lesson===e.lesson&&prior.subject===e.subject&&prior.kind===e.kind)
   exercises.set(id,{...e,replacesId:prior.id});
 }
 const merged={...main,lessons:[...lessons.values()],exercises:[...exercises.values()]};
 return options.applySpanish?.(merged)||merged;
}
export function assembleCourse(main,additions,options={}){
 let content=mergeCourseContent(main,additions,options);
 const missionSource=main;
 const missionInput=options.spanishExact?{...missionSource,exercises:missionSource.exercises.filter(e=>!String(e.subject||'').toLowerCase().includes('espagnol'))}:missionSource;
 const missionPlan=setupMissions(missionInput,options.now||new Date(),options.spanishEdu);
 const mixedDaily=options.mixedDaily;
 const candidate=options.mixedPlan;
 const mixedChallengePlan=candidate?.day===missionPlan.meta.today&&Array.isArray(candidate.exercises)&&Array.isArray(candidate.dailyIds)&&
  (!missionPlan.meta.dailyIds.length||candidate.dailyIds.length===3)&&
  candidate.dailyIds.every((id,i)=>id==='DAY_'+missionPlan.meta.today.replace(/-/g,'')+'_0'+(missionPlan.meta.today==='2026-11-13'?i+4:i+1))&&
  candidate.exercises.every(ex=>ex.questionBank==='mixed-202611-v1'&&ex.questions?.length===(ex.kind==='daily'?10:ex.sundayVersion==='40-20261220-v1'?40:20)&&
   !ex.questions.some(q=>['right','also','why','answer','parts'].some(k=>Object.hasOwn(q,k))))
  ?candidate.exercises:null;
 // Défis rédigés à partir des nouveaux cours ENT, sans toucher aux anciens IDs.
 // La substitution ne se fait qu'avec un lot COMPLET et daté, jamais partiel.
 const publishedBeforeParisDay=(value,period)=>{
   const when=new Date(value||'');
   if(!Number.isFinite(when.getTime()))return false;
   const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',
      year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(when);
   const take=x=>parts.find(p=>p.type===x)?.value;
   return (take('year')+'-'+take('month')+'-'+take('day'))<period;
 };
 const batchFor=(kind,period)=>content.exercises.filter(e=>e.timEntBatch===true&&
    e.kind===kind&&e.category==='challenge'&&e.period===period&&
    e.questions?.length===(kind==='daily'?10:20)&&
    publishedBeforeParisDay(e.publishedAt,period));
 const todayBatch=batchFor('daily',missionPlan.meta.today);
 const completeDaily=todayBatch.length===3&&new Set(todayBatch.map(e=>e.id)).size===3&&
    missionPlan.meta.today>='2026-11-23';
 const saturdayDate=(()=>{const d=new Date(missionPlan.meta.today+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+(6-d.getUTCDay()+7)%7);return d.toISOString().slice(0,10);})();
 // Dimanche doit désigner AUJOURD'HUI lorsque nous sommes dimanche,
 // et non le dimanche suivant (ancien calcul : samedi suivant + 1).
 const sundayDate=(()=>{const d=new Date(missionPlan.meta.today+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+(7-d.getUTCDay())%7);return d.toISOString().slice(0,10);})();
 const freshWeekly=batchFor('weekly',saturdayDate)[0];
 const freshSunday=batchFor('sunday',sundayDate)[0];
 const effectiveDailyIds=mixedChallengePlan?
   mixedChallengePlan.filter(ex=>ex.kind==='daily').map(ex=>ex.id):
   missionPlan.meta.dailyIds;
 // Utiliser la carte du dimanche déjà prévue, avec son questionnaire réel côté serveur.
 const upgradedSunday=mixedChallengePlan?.find(ex=>ex.id===candidate.sunday&&ex.sundayVersion==='40-20261220-v1'&&ex.questions.length===40);
 const effectiveSunday=upgradedSunday?.id||freshSunday?.id||mixedChallengePlan?.find(ex=>ex.id===candidate?.sunday&&ex.kind==='sunday')?.id||missionPlan.meta.sunday;
 const challenges={...missionPlan.meta,
  sunday:effectiveSunday,sundayArchive:upgradedSunday?(candidate.sundayArchive||[]).filter(id=>/^SUNDAY40_20\d{6}$/.test(id)):[],weekly:freshWeekly?.id||missionPlan.meta.weekly,
  dailyIds:completeDaily?todayBatch.map(e=>e.id).sort():effectiveDailyIds,daily:completeDaily?todayBatch.map(e=>e.id).sort()[0]:(effectiveDailyIds[0]||null),
  dailyBankStatus:completeDaily?'ent-course':mixedChallengePlan?(mixedChallengePlan.some(x=>x.questions?.some(q=>q.subject==='Français'))?'seven-subjects':mixedChallengePlan.some(x=>x.questions?.some(q=>q.subject==='Histoire-géographie'))?'six-subjects':mixedChallengePlan.some(x=>x.questions?.some(q=>q.subject==='SVT'))?'five-subjects':mixedChallengePlan.some(x=>x.questions?.some(q=>q.subject==='Anglais'))?'four-subjects':'three-subjects'):mixedDaily?'mixed':'classic'};
 const mixedIds=new Set((mixedChallengePlan||[]).map(ex=>ex.id));
 const retainedExercises=content.exercises.filter(x=>
  !/^DAY_20\d{6}(?:_\d{2})?$/.test(String(x.id||''))&&!mixedIds.has(x.id));
 const plannedById=new Map(missionPlan.exercises.filter(ex=>!mixedChallengePlan||ex.kind!=='daily').map(ex=>[ex.id,ex]));
 for(const ex of mixedDaily||[])plannedById.set(ex.id,ex);
 for(const ex of mixedChallengePlan||[])plannedById.set(ex.id,ex);
 const existingMissionIds=new Set(retainedExercises.map(x=>x.id));
 content={...content,exercises:[...retainedExercises,
  ...[...plannedById.values()].filter(x=>!existingMissionIds.has(x.id))]};
 // Dans la matière espagnole, seuls les documents ENT exacts sont désormais visibles.
 // Les anciennes notes restent archivées dans Firestore pour le parent.
 if(options.spanishExact){
   const notSpanish=x=>!String(x?.subject||'').toLowerCase().includes('espagnol');
   // Conserver les trois exercices de la séance du 12 novembre, importés
   // via le compte Parent. Le reste de l'espagnol garde son parcours ENT V16.
   const nov12=x=>/^ESE_L14_0[1-3]$/.test(String(x?.id||''));
   content={...content,
     lessons:content.lessons.filter(x=>notSpanish(x)||x.id==='L14'||x.timEntBatch===true),
     exercises:content.exercises.filter(x=>notSpanish(x)||nov12(x)||x.timEntBatch===true)};
 }
 const lessons=new Map(content.lessons.map(l=>[l.id,l]));
 for(const pack of options.packs||[])for(const l of pack?.lessons||[])
  if(l?.id&&!lessons.has(l.id))lessons.set(l.id,l);
 return {content:{...content,lessons:[...lessons.values()]},challenges};
}
// Le parcours SVT possède son propre format historique : adapter ses fiches
// au catalogue de recherche, sans recopier les évaluations ni leur notation.
function svtCatalogue(pack){
 if(!pack)return {lessons:[]};
 const lessons=(pack.lessons||[]).map(l=>({...l,subject:'SVT',kind:'ent',summary:l.original||'',
  blocks:[{kind:'note',h:'Synthèse ENT disponible',body:l.original||'Aucun texte détaillé retrouvé dans cette séance.'}]}));
 for(const b of pack.bis||[])lessons.push({id:b.id,title:b.title,subject:'SVT',kind:'bis',chapter:b.group,date:b.date,summary:b.rule,
  blocks:[{kind:'note',h:'À retenir',body:b.rule},{kind:'bullets',h:'Comprendre pas à pas',items:b.steps||[]},{kind:'bullets',h:'Exemples guidés',items:(b.examples||[]).map(x=>Array.isArray(x)?x.join(' — '):String(x))}],
  help:{simple:b.rule,steps:b.help||[],example:(b.examples||[]).map(x=>Array.isArray(x)?x.join(' — '):String(x)).join(' ; ')}});
 return {lessons};
}
export function browserCourseOptions(target){
 return {bis:target.TIM_MATHS_BIS_PACK?.lessons,applySpanish:target.TIM_APPLY_SPANISH_NOV05,
  spanishExact:target.TIM_SPANISH_ENT_EXACT,spanishEdu:target.TIM_SPANISH_EDU,
  packs:[target.TIM_PHYSIQUE_PACK,target.TIM_ANGLAIS_PACK,svtCatalogue(target.TIM_SVT_PACK)]};
}
