import {STUDY_CORRECTIONS} from './study-corrections.mjs';
import {buildSpanishTasks,evaluateSpanishTask} from '../functions/spanish-training-engine.mjs';
import {nov12Evaluate} from '../espagnol-12nov-correction.mjs';
/* School backend for Cloudflare Pages + Firebase Spark.
   Every action verifies a signed Firebase ID token, then enforces the Tim/Parent role.
   No answer key, credential or student grade is served to anonymous visitors. */
import {PROJECT,TIM_UID,PARENT_UID,ApiFault,verifyFirebaseToken,serviceAccountConfigValid} from './auth.mjs';
import {firestore,createWrite,upsertWrite,updateWrite,NOW} from './firestore.mjs';
import {grade} from '../functions/grading.mjs';
import {isSchoolHomework,schoolCorrectionNotBefore,schoolCorrectionIsOpen} from './school-homework-policy.mjs';
import {listGuestPdfs,readGuestPdf} from './guest-pdf.mjs';
import {authenticatedTimCourse} from './tim-course-cache.mjs';
import {retrySchoolHomework,schoolHomeworkRetakeStatus} from './school-homework-retry.mjs';
import {mathNov12ForParentImport,mathNov12Score} from '../maths-12nov-training.mjs';
import {rawPoints,cappedPoints} from '../functions/xp.mjs';
import {xpPeriodStart} from '../functions/xp-week-exception.mjs';
import {buildMission,isMissionId,isMissionOpen,isSchoolHoliday,monday} from '../functions/missions-v18.mjs';
import {SPANISH_COURSE} from '../functions/spanish-training-curriculum.mjs';
import {isMixedMissionId,mixedMission,mixedPlan,publicMixedMission,gradeMixedMission} from './mixed-challenges.mjs';
import {sunday40Id,legacySundayIds,isSupersededSunday,SUNDAY40_ROLLOUT} from './sunday-40.mjs';
import {examineSaturdayCopy,SATURDAY_COPY_ID,SATURDAY_REVISION} from './saturday-20261114-review.mjs';
import {prepareSaturdayFullCredit,SATURDAY_FULL_CREDIT_VERSION,SATURDAY_FULL_CREDIT_ARCHIVE,SATURDAY_PREVIOUS_ARCHIVE} from './saturday-20261114-full-credit.mjs';
import {mathId,mathPublicTaskPrivate,gradeMathTaskPrivate,MATH_BANK_VERSION,validateMathFragment} from './math-private-kv.mjs';
import {spanishEntTrainingId,spanishEntTask,spanishEntPublicTask,gradeSpanishEntTask,isSpanishDailyMissionId,spanishDailyMissionIds,buildSpanishDailyMission,gradeSpanishDailyMission} from './spanish-ent-training.mjs';
import {spanishLessonXp} from './spanish-lesson-xp.mjs';
import {physicsTrainingId,physicsPublicTask,gradePhysicsTask,PHYSICS_BANK_VERSION} from './physics-training.mjs';
import {englishTrainingId,englishPublicTask,gradeEnglishTask,ENGLISH_BANK_VERSION} from './english-training.mjs';
import {englishFreePublicTask,gradeEnglishFree} from './english-free-practice.mjs';
import {svtTrainingId,svtPublicTask,gradeSvtTask,SVT_BANK_VERSION} from './svt-training.mjs';
import {hgTrainingId,hgPublicTask,gradeHgTask,HG_BANK_VERSION} from './hg-training.mjs';
import {frTrainingId,frPublicTask,gradeFrTask,FR_BANK_VERSION} from './fr-training.mjs';
import {PHYSICS_ENT_VERSION,physicsEntId,physicsEntPublicTask,physicsEntGrade} from './physics-ent-training.mjs';
import {MATH_ENT_VERSION,mathEntId,mathEntPublicTask,gradeMathEnt} from './math-ent-training.mjs';
import {fixExerciseStatements,fixCatalogStatements} from './exercise-statement-fixes.mjs';

const PRIVATE_FIELDS=new Set(['right','also','why','expected','answer','answers','answerKey','answerKeys','solution','solutions','correction','corrections','explanation','rubric']);
function sanitize(value){
 if(Array.isArray(value))return value.map(sanitize);
 if(value&&typeof value==='object')
  return Object.fromEntries(Object.entries(value).filter(([key])=>!PRIVATE_FIELDS.has(key)).map(([key,v])=>[key,sanitize(v)]));
 return value;
}
const validId=id=>typeof id==='string'&&/^[A-Za-z][A-Za-z0-9_-]{1,35}$/.test(id);
function permitted(uid,required){
 if(uid!==(required==='parent'?PARENT_UID:TIM_UID))throw new ApiFault(403,'forbidden');
}
/* Pendant une limite Google 429, le Parent peut lire les questions en mode
   essai sans écrire; l'état de la copie reste INCONNU, jamais inventé.
   Pour Tim, tout échec Firestore est bloquant afin de protéger la tentative unique. */
async function exerciseCompletion(db,uid,path){
 try{
  const old=await db.get(path);
  return {completed:Boolean(old&&old.authorUid===TIM_UID)};
 }catch(e){
  if(uid===PARENT_UID&&e instanceof ApiFault&&e.code==='firestore-limit-429')
   return {completed:null,completionVerified:false};
  throw e;
 }
}

function parisDate(date){
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
 const x=t=>parts.find(p=>p.type===t)?.value;
 return x('year')+'-'+x('month')+'-'+x('day');
}
const noStore={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const respond=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:noStore});
function faultMessage(error){
 if(error instanceof ApiFault)return {status:error.status,code:error.code};
 return {status:500,code:'server-error'};
}
function checkOrigin(req){
 const origin=req.headers.get('Origin');
 if(origin&&origin!==new URL(req.url).origin)throw new ApiFault(403,'origin-denied');
 const fetchSite=req.headers.get('Sec-Fetch-Site');
 if(fetchSite==='cross-site')throw new ApiFault(403,'origin-denied');
}
/* Carnet des erreurs dans le défi du jour (Benjamin, 26/12/2026).
   Erreurs récentes de Tim, antérieures au jour du défi (questionnaire
   déterministe entre l'affichage et la validation), notion pas encore
   réussie 2 fois ensuite. Lecture seule, aucune copie modifiée.
   Invité et Parent essai : jamais d'errorSeed, rien de personnel. */
const ERROR_SUBJECTS=new Set(['Espagnol','Mathématiques','Physique-chimie','Anglais','SVT','Histoire-géographie','Français','EMC']);
async function timErrorSeeds(db,missionDay){
 try{
  const [notes,attempts]=await Promise.all([
   db.listEqual?db.listEqual('privateAttempts','authorUid',TIM_UID):db.list('privateAttempts',1000),
   db.listEqual?db.listEqual('attempts','authorUid',TIM_UID):db.list('attempts',1000)]);
  const meta=new Map(attempts.map(x=>[x.id,x.data||{}]));
  const rows=notes.filter(x=>x.data?.authorUid===TIM_UID&&Array.isArray(x.data.answers))
   .map(x=>({id:x.id,answers:x.data.answers,
    day:String(meta.get(x.id)?.submittedAt||x.data.submittedAt||'').slice(0,10),
    released:(meta.get(x.id)?.correctionStatus||'released')==='released'}))
   .filter(r=>r.released&&/^\d{4}-\d{2}-\d{2}$/.test(r.day)&&r.day<missionDay)
   .sort((a,b)=>a.day.localeCompare(b.day));
  const successAfter=new Map(),errors=[];
  for(const row of rows)for(const a of row.answers){
   if(!a||!ERROR_SUBJECTS.has(a.subject)||!a.skill)continue;
   if(a.correct===true)successAfter.set(a.skill,(successAfter.get(a.skill)||0)+1);
   else if(a.correct===false)errors.push({subject:a.subject,skill:a.skill,lessonId:a.lessonId||null,day:row.day,
    successesAtError:successAfter.get(a.skill)||0});
  }
  const seen=new Set(),seeds=[];
  for(const e of errors.slice().reverse()){
   if(seen.has(e.skill))continue;
   // Sortie du carnet : notion réussie 2 fois après l'erreur.
   if((successAfter.get(e.skill)||0)-e.successesAtError>=2)continue;
   seen.add(e.skill);seeds.push(e);
   if(seeds.length>=2)break;
  }
  return seeds;
 }catch{return [];}
}
async function resolveExercise(db,id,{parentPractice=false,uid=null}={}){
 if(isMixedMissionId(id)){
  const daily=/^DAY_(\d{4})(\d{2})(\d{2})_/.exec(id);
  const seeds=!parentPractice&&uid===TIM_UID&&daily?
   await timErrorSeeds(db,daily[1]+'-'+daily[2]+'-'+daily[3]):[];
  const mission=mixedMission(id,seeds);
  if(!mission)throw new ApiFault(404,'mission-not-found');
  if(!parentPractice&&!isMissionOpen(mission)&&!(id==='SUNDAY_BILAN_20261115'&&parisDate(new Date())==='2026-11-15'))throw new ApiFault(409,'mission-not-open');
  return {exercise:{...publicMixedMission(mission),enabled:true},key:null,mixedSource:mission};
 }
 if(isSpanishDailyMissionId(id)){
  const mission=buildSpanishDailyMission(id);
  if(!mission)throw new ApiFault(404,'mission-not-found');
  if(!parentPractice&&!isMissionOpen(mission))throw new ApiFault(409,'mission-not-open');
  return {exercise:{...sanitize(mission),enabled:true},key:null,spanishSource:mission};
 }
 if(isMissionId(id)){
  const source=await db.get('content/main'),mission=buildMission(id,source,SPANISH_COURSE);
  if(!mission)throw new ApiFault(404,'mission-not-found');
  if(!parentPractice&&!isMissionOpen(mission))throw new ApiFault(409,'mission-not-open');
  return {exercise:{...sanitize(mission),enabled:true},key:{questions:mission.questions.map(q=>({right:q.right,also:q.also,why:q.why}))}};
 }
 const extra=await db.get('exercises/'+id);
 let raw=extra;
 // Les exercices ajoutés au classeur sont stockés avec leur payloadJson privé.
 if(raw&&typeof raw.payloadJson==='string'){
  try{const parsed=JSON.parse(raw.payloadJson);if(parsed.id!==id)throw Error('ID mismatch');raw=parsed;}
  catch{throw new ApiFault(409,'exercise-invalid');}
 }
 if(!raw){
  const pub=await db.get('publicExercises/'+id);
  const key=await db.get('answerKeys/'+id);
  if(pub&&key)return {exercise:{...pub,enabled:pub.enabled!==false},key};
  const source=await db.get('content/main');
  raw=(source?.exercises||[]).find(e=>e.id===id);
 }
 if(!raw||!Array.isArray(raw.questions))throw new ApiFault(404,'exercise-not-found');
 raw=fixExerciseStatements(raw);
 const key={questions:raw.questions.map(q=>({right:q.right,also:q.also,why:q.why}))};
 return {exercise:{...sanitize(raw),enabled:raw.enabled!==false},key};
}
// Barème identique à la validation officielle. Calcul pur, sans lire xpState.
function simulatedExerciseXp(exercise,evaluated){
 const category=exercise.kind==='bonus-day'?'challenge':exercise.category||'school';
 return rawPoints({kind:exercise.kind,missionId:exercise.id,period:exercise.period,category,homeworkBonus:exercise.homeworkBonus===true,score:evaluated.score,total:evaluated.total,needsReview:evaluated.needsReview});
}
// Essai Parent : mêmes banques et même notation que Tim, sans transaction,
 // sans copie, sans XP et sans accès à ses tentatives. Les jours de défi ne
 // limitent que la validation officielle de Tim.
async function previewParentExercise(db,uid,payload){
 permitted(uid,'parent');
 const {id,answers,translationsUsed=[]}=payload||{};
 if(!validId(id)||!Array.isArray(answers)||!answers.length||answers.length>(sunday40Id(id)?40:30)||
    answers.some(x=>!['string','number','boolean'].includes(typeof x)||String(x).length>2000))
  throw new ApiFault(400,'invalid-exercise');
 const {exercise,key,spanishSource,mixedSource}=await resolveExercise(db,id,{parentPractice:true});
 if(exercise.enabled!==true||exercise.kind==='translation-help-log')throw new ApiFault(409,'exercise-closed');
 if(answers.length!==exercise.questions?.length)throw new ApiFault(400,'invalid-answers');
 let evaluated;
 try{
  if(mixedSource){
   if(!Array.isArray(translationsUsed)||translationsUsed.length>answers.length||
      translationsUsed.some((v,i)=>typeof v!=='boolean'||(v&&mixedSource.questions[i]?.subject!=='Espagnol')))
    throw Error('invalid-translations');
   evaluated=gradeMixedMission(mixedSource,answers,translationsUsed,{allowIncomplete:true});
  }else evaluated=spanishSource?gradeSpanishDailyMission(spanishSource,answers):grade(exercise,key,answers);
 }catch{throw new ApiFault(400,'invalid-answers');}
 return {...evaluated,id,practice:true,saved:false,submitted:false,xp:0,simulatedXp:simulatedExerciseXp(exercise,evaluated)};
}
async function submitExercise(db,uid,payload){
 permitted(uid,'tim');
 const {id,answers,translationsUsed=[],reviewChanges=[]}=payload;
 if(!validId(id)||!Array.isArray(answers)||answers.length>(sunday40Id(id)?40:30)||
  answers.some(x=>!['string','number','boolean'].includes(typeof x)||String(x).length>2000))
  throw new ApiFault(400,'invalid-exercise');
 const {exercise,key,spanishSource,mixedSource}=await resolveExercise(db,id,{uid});
 if(exercise.enabled!==true)throw new ApiFault(409,'exercise-closed');
 // Un nouveau défi ENT daté ne peut être remis qu'à son jour prévu.
 // La date est revérifiée côté serveur, pas seulement cachée dans l'interface.
 // Seuls les grands défis du week-end restent verrouillés jusqu'au jour prévu.
 // Les défis quotidiens ENT importés sont des entraînements libres dès publication.
 if(exercise.timEntBatch===true&&['weekly','sunday'].includes(exercise.kind)){
  const today=parisDate(new Date()),dow=new Date(today+'T12:00:00Z').getUTCDay();
  // Vacances scolaires : le défi du samedi/dimanche de la semaine en cours
  // est validable n'importe quel jour (même identifiant, tentative unique).
  const weekEnd=new Date(new Date(monday(today)+'T12:00:00Z').getTime()+6*86400000).toISOString().slice(0,10);
  const due=exercise.period===today||(isSchoolHoliday(today)&&exercise.period>=monday(today)&&exercise.period<=weekEnd);
  const correctDay=exercise.kind==='daily'?(dow>=1&&dow<=5):
   isSchoolHoliday(today)||(exercise.kind==='weekly'?dow===6:dow===0);
  const count=exercise.kind==='daily'?10:20;
  if(!due||!correctDay||!(exercise.publishedAt&&parisDate(new Date(exercise.publishedAt))<today)||exercise.category!=='challenge'||
      exercise.questions?.length!==count)
   throw new ApiFault(409,'mission-not-open');
 }

 // Les anciennes versions restent consultables, mais aucune double récompense officielle.
 if(isSupersededSunday(exercise,parisDate(new Date())))throw new ApiFault(409,'exercise-replaced');
  // Défi bonus : pas de texte libre ni de question sans correction expliquée.
  if(exercise.kind==='bonus-day'){
   if(!Array.isArray(exercise.questions)||exercise.questions.length<10||exercise.questions.length>20||
      exercise.questions.some((q,i)=>!['mc','text'].includes(q.type)||!String(key?.questions?.[i]?.why||'').trim()))
    throw new ApiFault(409,'bonus-questionnaire-incomplet');
  }
 let evaluated;
 try{
  if(mixedSource){
   if(!Array.isArray(translationsUsed)||translationsUsed.length>mixedSource.questions.length||
       translationsUsed.some((v,i)=>typeof v!=='boolean'||(v===true&&mixedSource.questions[i]?.subject!=='Espagnol')))
    throw Error('invalid-translations');
   if(!Array.isArray(reviewChanges)||reviewChanges.length>mixedSource.questions.length||
      reviewChanges.some(c=>!c||!Number.isInteger(c.questionIndex)||
       c.questionIndex<0||c.questionIndex>=answers.length||
       typeof c.before!=='string'||c.before.length>2000||
       typeof c.after!=='string'||c.after.length>2000||
       c.after!==String(answers[c.questionIndex])||c.before===c.after))
    throw Error('invalid-review');
   evaluated=gradeMixedMission(mixedSource,answers,translationsUsed);
  }else evaluated=spanishSource?gradeSpanishDailyMission(spanishSource,answers):grade(exercise,key,answers);
 }catch{throw new ApiFault(400,'invalid-answers');}
 const transaction=await db.transaction();
 // Un lot rectificatif ENT ne doit pas créer une seconde récompense.
 // Le contrôle est ciblé sur le format stable des références de ces lots.
 const originalEntMatch=exercise.timEntBatch===true&&['training','homework-bonus','school'].includes(exercise.kind)&&/^(TRN|BDENT|EXENT)_([a-f0-9]{20})$/.exec(id);
 const revisedEntMatch=exercise.timEntBatch===true&&['training','homework-bonus','school'].includes(exercise.kind)&&/^(TRN|BDENT|EXENT)R_([a-f0-9]{20})$/.exec(id);
 const priorEntId=revisedEntMatch&&exercise.replacesId===revisedEntMatch[1]+'_'+revisedEntMatch[2]?exercise.replacesId:null;
 if(originalEntMatch){
  const revisionId=originalEntMatch[1]+'R_'+originalEntMatch[2];
  const stored=await db.get('exercises/'+revisionId,transaction);
  let replacement=stored;
  if(typeof stored?.payloadJson==='string'){try{replacement=JSON.parse(stored.payloadJson);}catch{throw new ApiFault(409,'exercise-invalid');}}
  if(replacement?.id===revisionId&&replacement.timEntBatch===true&&replacement.replacesId===id&&replacement.kind===exercise.kind&&replacement.subject===exercise.subject)
   throw new ApiFault(409,'exercise-replaced');
 }
 // Versions de variété pédagogique : une seule tentative pour la famille
 // original / variante. La transaction lit le nouveau document avant de
 // valider l'original et les anciennes copies avant de valider la variante.
 const variationKinds=new Set(['homework-bonus','bonus-day']);
 const unpackVariation=stored=>{if(typeof stored?.payloadJson==='string'){try{return JSON.parse(stored.payloadJson);}catch{throw new ApiFault(409,'exercise-invalid');}}return stored;};
 let varietyPrior=null;
 if(exercise.timEntBatch===true&&variationKinds.has(exercise.kind)){
  if(id.startsWith('VQ_')){
   varietyPrior=id.slice(3);
   if(!validId(varietyPrior)||exercise.replacesId!==varietyPrior)throw new ApiFault(409,'exercise-invalid');
   const original=unpackVariation(await db.get('exercises/'+varietyPrior,transaction));
   if(original?.id!==varietyPrior||original.timEntBatch!==true||original.kind!==exercise.kind||
      original.subject!==exercise.subject||original.lesson!==exercise.lesson||original.replacesId)
    throw new ApiFault(409,'exercise-invalid');
  }else if(validId('VQ_'+id)){
   const variant=unpackVariation(await db.get('exercises/VQ_'+id,transaction));
   if(variant?.id==='VQ_'+id&&variant.replacesId===id&&variant.timEntBatch===true&&variant.kind===exercise.kind&&variant.subject===exercise.subject&&variant.lesson===exercise.lesson)
    throw new ApiFault(409,'exercise-replaced');
  }
 }
 if(varietyPrior){
  const [attempt,copy]=await Promise.all([db.get('attempts/'+varietyPrior,transaction),db.get('privateAttempts/'+varietyPrior,transaction)]);
  if(attempt||copy)throw new ApiFault(409,'already-exists');
 }
 const alternateSundayId=id==='SUNDAY_BILAN_20261115'?'SUNDAY_20261115':id==='SUNDAY_20261115'?'SUNDAY_BILAN_20261115':null;
 const [publicRecord,privateRecord,xpRecord,alternateSundayRecord,priorEntRecord,priorEntPrivate,legacySundayRecords]=await Promise.all([
  db.get('attempts/'+id,transaction),db.get('privateAttempts/'+id,transaction),db.get('xpState/tim',transaction),
  alternateSundayId?db.get('attempts/'+alternateSundayId,transaction):Promise.resolve(null),
  priorEntId?db.get('attempts/'+priorEntId,transaction):Promise.resolve(null),
  priorEntId?db.get('privateAttempts/'+priorEntId,transaction):Promise.resolve(null),
  Promise.all(legacySundayIds(id).flatMap(old=>[db.get('attempts/'+old,transaction),db.get('privateAttempts/'+old,transaction)]))
 ]);
 if(publicRecord||privateRecord||alternateSundayRecord||priorEntRecord||priorEntPrivate||legacySundayRecords.some(Boolean))throw new ApiFault(409,'already-exists');
 const today=parisDate(new Date()),week=xpPeriodStart(today),state=xpRecord||{};
 const current=state.date===today?state:{earned:0,lost:0,bonus:0};
 const weekEarned=state.week===week?Number(state.weekEarned||0):0;
 const weekXp=state.week===week?Number(state.weekXp??state.weekEarned??0):0;
 const category=exercise.kind==='bonus-day'?'challenge':exercise.category||'school';
 const dueDate=String(exercise.homeworkDue||exercise.period||'').slice(0,10);
 const isPast=/^\d{4}-\d{2}-\d{2}$/.test(dueDate)&&dueDate<today;
 const bucket=(exercise.kind==='training'||exercise.homeworkBonus===true)?'lesson':(category==='bonus'||isPast)?'bonus-past':'official';
 let raw,points;
 try{
  raw=rawPoints({kind:exercise.kind,missionId:exercise.id,period:exercise.period,category,homeworkBonus:exercise.homeworkBonus===true,score:evaluated.score,total:evaluated.total,needsReview:evaluated.needsReview});
  points=cappedPoints(raw,Number(current.lesson||0),Number(current.lost||0),weekEarned,Number(current.bonus||0),category,bucket);
 }catch{throw new ApiFault(400,'invalid-category');}
 const stateAfter={
  date:today,week,
  earned:Number(current.earned||0)+Math.max(0,points),
  lost:Number(current.lost||0)+Math.max(0,-points),
  bonus:Number(current.bonus||0)+(bucket==='bonus-past'?Math.max(0,points):0),
  lesson:Number(current.lesson||0)+(bucket==='lesson'?Math.max(0,points):0),
  weekEarned:weekEarned+Math.max(0,points),weekXp:Math.max(0,weekXp+points),policyVersion:18
 };
 const details={
  exerciseId:id,title:String(exercise.title||id).slice(0,200),authorUid:uid,
  score:evaluated.score,total:evaluated.total,needsReview:evaluated.needsReview,
  policyVersion:18,...evaluated,
  ...(mixedSource?{reviewChanges:reviewChanges.map(c=>({
    questionIndex:c.questionIndex,before:c.before,after:c.after
   })),reviewChangeCount:reviewChanges.length}:{})
 };
 // Devoir ENT noté : montrer immédiatement la note, sans livrer la réponse
 // avant le lendemain du jour où le travail doit être rendu.
 const isSchool=isSchoolHomework(exercise);
 const correctionNotBefore=isSchool?schoolCorrectionNotBefore(exercise):null;
 const schoolGateOpen=!isSchool||schoolCorrectionIsOpen({schoolHomework:true,correctionNotBefore},today);
 const autoRelease=schoolGateOpen&&(isMissionId(id)||exercise.kind==='bonus-day'||
  (evaluated.needsReview===false&&exercise.kind!=='translation-help-log'));
 const pending={
  exerciseId:id,authorUid:uid,policyVersion:18,xp:points,correctionStatus:autoRelease?'released':'pending-parent',
  ...(isSchool?{schoolHomework:true,correctionNotBefore,
    schoolScore:evaluated.score,schoolTotal:evaluated.total}:{})
 };
 await db.commit([
  createWrite('attempts/'+id,pending,NOW),
  createWrite('privateAttempts/'+id,details,NOW),
  upsertWrite('xpState/tim',stateAfter,[{fieldPath:'updatedAt',setToServerValue:'REQUEST_TIME'}]),
  ...(autoRelease?[createWrite('releasedCorrections/'+id,{released:true},NOW)]:[])
 ],transaction);
 return autoRelease?{id,submitted:true,xp:points,correctionLocked:false,correctionStatus:'released',score:evaluated.score,total:evaluated.total,answers:evaluated.answers,translationHelpCount:evaluated.translationHelpCount??0}:
  {id,submitted:true,xp:points,correctionLocked:true,correctionStatus:'pending-parent',
   ...(isSchool?{score:evaluated.score,total:evaluated.total}: {})};
}
async function parentReport(db,uid){
 permitted(uid,'parent');
 const [notes,attempts]=await Promise.all([db.list('privateAttempts',1000),db.list('attempts',1000)]);
 const attemptById=new Map(attempts.map(x=>[x.id,x.data]));
 const records=notes.map(x=>{
  const a=attemptById.get(x.id)||{},n=x.data||{};
  return {id:x.id,title:String(n.title||x.id),score:n.score??null,total:n.total??null,
   submittedAt:a.submittedAt??n.submittedAt??null,needsReview:Boolean(n.needsReview),xp:a.xp??0,translationHelpCount:n.translationHelpCount??null,
   correctionStatus:a.correctionStatus==='released'?'released':'pending-parent',reviewChangeCount:n.reviewChangeCount??null};
 });
 return {attempts:records,pendingCorrections:records.filter(r=>r.correctionStatus!=='released').length};
}
async function releaseCorrection(db,uid,payload){
 permitted(uid,'parent');
 if(!validId(payload.id)||typeof payload.released!=='boolean')
  throw new ApiFault(400,'invalid-request');
 const tx=await db.transaction();
 const attempt=await db.get('attempts/'+payload.id,tx);
 if(!attempt)throw new ApiFault(404,'attempt-not-found');
 if(payload.released&&!schoolCorrectionIsOpen(attempt,parisDate(new Date())))
  throw new ApiFault(409,'school-correction-not-due');
 const status=payload.released?'released':'pending-parent';
 await db.commit([
  updateWrite('attempts/'+payload.id,{correctionStatus:status}),
  upsertWrite('releasedCorrections/'+payload.id,{released:payload.released},
   [{fieldPath:'updatedAt',setToServerValue:'REQUEST_TIME'}])
 ],tx);
 return {saved:true,id:payload.id,released:payload.released};
}
/* Les entraînements déjà validés avant la correction du blocage Parent
   se relisent sans toucher aux notes, XP ni documents enregistrés.
   Les devoirs nécessitant une correction humaine restent protégés. */
async function releasedCorrections(db,uid){
 permitted(uid,'tim');
 const [attempts,releases]=await Promise.all([db.listEqual?db.listEqual('attempts','authorUid',uid):db.list('attempts',1000),db.listEqual?db.listEqual('releasedCorrections','released',true):db.list('releasedCorrections',1000)]);
 const allowed=new Set(releases.filter(x=>x.data?.released===true).map(x=>x.id));
 const today=parisDate(new Date());
 // Une ancienne autorisation « released » ne contourne jamais la date du devoir.
 const owned=attempts.filter(x=>x.data?.authorUid===uid&&schoolCorrectionIsOpen(x.data,today));
 const legacy=owned.filter(x=>!allowed.has(x.id)&&x.data?.correctionStatus==='pending-parent'&&
  !x.id.startsWith('TRH_'));
 // Éviter de facturer deux lectures de la même copie : celles vérifiées
 // pour le déblocage historique sont réutilisées pour le compte Tim.
 const checkedCopies=new Map();
 const eligible=await Promise.all(legacy.map(async x=>{
  const detail=await db.get('privateAttempts/'+x.id);
  checkedCopies.set(x.id,detail);
  // Aucun corrigé de rédaction libre non corrigée ne peut être divulgué.
  return detail?.needsReview===false&&Array.isArray(detail.answers)&&detail.answers.length>0&&
   detail.answers.every(a=>typeof a.correct==='boolean')?x.id:null;
 }));
 const eligibleSet=new Set(eligible.filter(Boolean));
 for(const id of eligibleSet)allowed.add(id);
 const entries=await Promise.all(owned.filter(x=>allowed.has(x.id)&&
  (x.data.correctionStatus==='released'||eligibleSet.has(x.id)))
  .map(async x=>({id:x.id,details:checkedCopies.has(x.id)?
   checkedCopies.get(x.id):await db.get('privateAttempts/'+x.id)})));
 return {corrections:entries.filter(x=>x.details).map(x=>({
  id:x.id,answers:x.details.answers||[],score:x.details.score,total:x.details.total,translationHelpCount:x.details.translationHelpCount??null
 }))};
}
async function readCompleteCourse(db){
 // Pour le compte Tim, afficher uniquement un catalogue privé COMPLET.
 // Si une lecture Firestore échoue, remonter une indisponibilité explicite :
 // ne jamais faire passer « zéro complément » pour le contenu réel.
 const main=await db.get('content/main');
 if(!main||!Array.isArray(main.lessons)||!Array.isArray(main.exercises))
  throw new ApiFault(404,'course-not-found');
 const resilientList=async name=>{
  for(let attempt=0;attempt<3;attempt++){
   try{return {items:await db.list(name,Number.MAX_SAFE_INTEGER),available:true};}
   catch(error){
    // Un quota épuisé ne se rétablit pas après 200 ms : éviter
    // deux nouvelles requêtes identiques pour chaque collection.
    if(error?.code==='firestore-limit-429'||error?.code==='firestore-quota-exceeded'||
       attempt===2)return {items:[],available:false,error};
    await new Promise(resolve=>setTimeout(resolve,200*(attempt+1)));
   }
  }
 };
 const [lessonList,exerciseList]=await Promise.all([
  resilientList('lessons'),resilientList('exercises')
 ]);
 // Interdire de présenter une base partielle comme l'intégralité des cours.
 // Un quota épuisé ne devient jamais silencieusement « zéro exercice ».
 if(!lessonList.available||!exerciseList.available){
  const failures=[lessonList.error,exerciseList.error].filter(Boolean);
  const known=failures.find(e=>['firestore-limit-429','firestore-quota-exceeded','firestore-service-permission'].includes(e?.code));
  if(known)throw known;
  throw new ApiFault(503,'student-course-incomplete');
 }
 const lessons=lessonList.items,exercises=exerciseList.items;
 // Les ajouts du classeur sont stockés avec un payloadJson. Le convertir
 // AVANT de filtrer les corrigés, pour que Tim voie le défi publié sans fuite
 // de réponses dans la chaîne JSON brute.
 const unpack=record=>{
  const value=record.data||{};
  if(typeof value.payloadJson!=='string')return value;
  try{
   const parsed=JSON.parse(value.payloadJson);
   return parsed&&parsed.id===record.id?parsed:null;
  }catch{return null;}
 };
 return fixCatalogStatements({content:main,
  additions:{
   lessons:lessons.map(unpack).filter(Boolean),
   exercises:exercises.map(unpack).filter(Boolean)
  },
  additionsIncomplete:false});
}
async function courseContent(db,uid){
 permitted(uid,'tim');
 // Seule la projection filtrée est utilisée dans le cache Tim et par Invité.
 return sanitize(await readCompleteCourse(db));
}
async function parentCourseContent(db,uid){
 permitted(uid,'parent');
 // Catalogue complet réservé au Parent authentifié, sans cache public ni résultats.
 return readCompleteCourse(db);
}
async function oldTrainingProgress(db,uid){
 if(uid!==TIM_UID&&uid!==PARENT_UID)throw new ApiFault(403,'forbidden');
 const list=db.listIdRange?(await Promise.all([db.listIdRange('attempts','SPQ_L01_01','SPQ_L16'),db.listIdRange('attempts','SPW_L01_01','SPW_L16')])).flat():await db.list('attempts',Number.MAX_SAFE_INTEGER);
 const records=list.filter(x=>x.data?.authorUid===TIM_UID&&/^SP[QW]_L(?:0[1-9]|1[0-5])_0[1-5]$/.test(x.id));
 const attempts=await Promise.all(records.map(async x=>{
  const m=/^SP([QW])_(L\d\d)_0([1-5])$/.exec(x.id);
  const detail=uid===PARENT_UID?await db.get('privateAttempts/'+x.id):null;
  return {id:x.id,lessonId:m[2],mode:m[1],series:Number(m[3]),score:detail?.score??null,total:10,
   submittedAt:x.data.submittedAt||'',xp:Number(x.data.xp||0),cloudSaved:true,
   items:Array.isArray(detail?.answers)?detail.answers.map(q=>({prompt:q.question,response:q.response,correct:q.correct,expected:q.expected,explanation:q.explanation||''})):[]};
 }));
 return {attempts};
}
/* Évaluations mathématiques : une tentative, correction immédiate, 0 XP.
   Le serveur note et écrit avant de rendre la réponse à Tim.
   Les deux comptes autorisés peuvent consulter le résultat ; aucun invité. */
function allowedFamily(uid){
 if(uid!==TIM_UID&&uid!==PARENT_UID)throw new ApiFault(403,'forbidden');
}
// Chargement sécurisé des corrigés via le compte Parent, sans secret Cloudflare KV.
export async function importMathPrivateQuiz(db,uid,payload){
 permitted(uid,'parent');
 const id=payload?.id,fragment=payload?.fragment;
 let raw;
 try{raw=JSON.stringify(fragment);}
 catch{throw new ApiFault(400,'invalid-math-bank');}
 if(!mathId(id)||!raw||raw.length>40000)throw new ApiFault(400,'invalid-math-bank');
 try{validateMathFragment(fragment,id);}
 catch{throw new ApiFault(400,'invalid-math-bank');}
 const path='mathPrivateQuizzes/'+id;
 const tx=await db.transaction();
 const existing=await db.get(path,tx);
 if(existing){
  // The real Firestore reader unwraps payloadJson automatically. Do not reject
  // an identical re-import of a quiz that was already saved successfully.
  const stored=typeof existing.payloadJson==='string'?existing.payloadJson:JSON.stringify(existing);
  if(existing.version===MATH_BANK_VERSION&&stored===raw)
   return {saved:true,id,unchanged:true};
  throw new ApiFault(409,'math-bank-already-installed');
 }
 await db.commit([createWrite(path,{payloadJson:raw,version:MATH_BANK_VERSION})],tx);
 return {saved:true,id,unchanged:false};
}
export async function getMathTrainingTask(db,uid,payload,env){
 allowedFamily(uid);
 const id=payload?.id;
 if(!mathId(id))throw new ApiFault(400,'invalid-exercise');
 const state=await exerciseCompletion(db,uid,'mathTrainingAttempts/'+id);
 let task;
 try{task=await mathPublicTaskPrivate(env,id,db);}
 catch{throw new ApiFault(503,'math-bank-unavailable');}
 return {task,...state};
}
async function previewMathTraining(db,uid,payload,env){
 permitted(uid,'parent');
 const id=payload?.id,answers=payload?.answers;
 if(!mathId(id)||!Array.isArray(answers)||answers.length!==10||
    answers.some(x=>!Number.isInteger(x)||x<0||x>3))throw new ApiFault(400,'invalid-answers');
 if(payload?.bankVersion!==MATH_BANK_VERSION)throw new ApiFault(409,'stale-bank');
 let result;
 try{result=await gradeMathTaskPrivate(env,id,answers,payload.bankVersion,db);}
 catch{throw new ApiFault(503,'math-bank-unavailable');}
 return {...result,id,practice:true,saved:false,submitted:false,xp:0,simulatedXp:spanishLessonXp(result.score,result.total)};
}
export async function submitMathTraining(db,uid,payload,env){
 permitted(uid,'tim');
 const id=payload?.id,answers=payload?.answers;
 if(!mathId(id)||!Array.isArray(answers)||answers.length!==10||
    answers.some(x=>!Number.isInteger(x)||x<0||x>3))
  throw new ApiFault(400,'invalid-answers');
 // Une page restée ouverte avec une autre version ne doit jamais consommer une tentative.
 if(payload?.bankVersion!==MATH_BANK_VERSION)throw new ApiFault(409,'stale-bank');
 let result,xp;
 try{
  result=await gradeMathTaskPrivate(env,id,answers,payload.bankVersion,db);
  xp=spanishLessonXp(result.score,result.total);
 }catch{
  // Le refus intervient AVANT toute écriture Firestore ; aucune tentative n'est consommée.
  throw new ApiFault(503,'math-bank-unavailable');
 }
 const tx=await db.transaction();
 const [existing,xpRecord]=await Promise.all([
  db.get('mathTrainingAttempts/'+id,tx),
  db.get('xpState/tim',tx)
 ]);
 if(existing)throw new ApiFault(409,'already-exists');
 const today=parisDate(new Date()),week=xpPeriodStart(today),state=xpRecord||{};
 const current=state.date===today?state:{earned:0,lost:0,bonus:0};
 const weekEarned=state.week===week?Number(state.weekEarned||0):0;
 const weekXp=state.week===week?Number(state.weekXp??state.weekEarned??0):0;
 const nextXP={
  date:today,week,
  earned:Number(current.earned||0)+xp,
  lost:Number(current.lost||0),
  bonus:Number(current.bonus||0),
  weekEarned:weekEarned+xp,
  weekXp:Math.max(0,weekXp+xp),
  policyVersion:18
 };
 await db.commit([
  createWrite('mathTrainingAttempts/'+id,{
   ...result,xp,authorUid:uid,subject:'Mathématiques',answers,
   title:'Évaluation de la sous-leçon · '+id.slice(2),
   bankVersion:MATH_BANK_VERSION,version:3
  },NOW),
  upsertWrite('xpState/tim',nextXP,[{fieldPath:'updatedAt',setToServerValue:'REQUEST_TIME'}])
 ],tx);
 return {...result,xp,submitted:true,submittedAt:new Date().toISOString()};
}
export async function getMathTrainingProgress(db,uid){
 allowedFamily(uid);
 const attempts=await db.list('mathTrainingAttempts',100);
 return {attempts:attempts.filter(x=>mathId(x.id)&&x.data?.authorUid===TIM_UID)
  .map(x=>({...x.data,id:x.id,xp:Number(x.data.xp||0)}))
  .sort((a,b)=>String(b.submittedAt||'').localeCompare(String(a.submittedAt||'')))};
}

/* Physique-chimie : même contrat de validation que l’espagnol.
   L’énoncé ne contient aucune clé ; seule la transaction enregistrée révèle la correction.
   Une seule tentative par exercice, 21 exercices indépendants.
   Les résultats complets sont accessibles à Tim et au Parent seulement. */
async function getPhysicsTrainingTask(db,uid,payload){
 allowedFamily(uid);
 const id=payload?.id;
 if(!physicsTrainingId(id))throw new ApiFault(400,'invalid-physics-exercise');
 const task=physicsPublicTask(id);
 return {task,...await exerciseCompletion(db,uid,'physicsTrainingAttempts/'+id)};
}
async function submitPhysicsTraining(db,uid,payload){
 permitted(uid,'tim');
 const id=payload?.id,answers=payload?.answers;
 if(!physicsTrainingId(id)||!Array.isArray(answers)||answers.length!==10)
  throw new ApiFault(400,'invalid-physics-answers');
 if(payload?.bankVersion!==PHYSICS_BANK_VERSION)
  throw new ApiFault(409,'stale-physics-bank');
 let result,xp;
 try{
  result=gradePhysicsTask(id,answers,payload.bankVersion);
  xp=spanishLessonXp(result.score,result.total);
 }catch{throw new ApiFault(400,'invalid-physics-answers');}
 // Les réponses ne sont jamais écrites hors transaction : pas de note en double.
 const tx=await db.transaction();
 const [old,xpRecord]=await Promise.all([
  db.get('physicsTrainingAttempts/'+id,tx),
  db.get('xpState/tim',tx)
 ]);
 if(old)throw new ApiFault(409,'already-exists');
 const today=parisDate(new Date()),week=xpPeriodStart(today),state=xpRecord||{};
 const current=state.date===today?state:{earned:0,lost:0,bonus:0};
 const weekEarned=state.week===week?Number(state.weekEarned||0):0;
 const weekXp=state.week===week?Number(state.weekXp??state.weekEarned??0):0;
 const nextXP={
  date:today,week,
  earned:Number(current.earned||0)+xp,
  lost:Number(current.lost||0),
  bonus:Number(current.bonus||0),
  weekEarned:weekEarned+xp,
  weekXp:Math.max(0,weekXp+xp),
  policyVersion:18
 };
 await db.commit([
  createWrite('physicsTrainingAttempts/'+id,{
   ...result,xp,authorUid:uid,subject:'Physique-chimie',
   answers,version:1
  },NOW),
  upsertWrite('xpState/tim',nextXP,[{fieldPath:'updatedAt',setToServerValue:'REQUEST_TIME'}])
 ],tx);
 return {...result,xp,submitted:true,submittedAt:new Date().toISOString()};
}
/* Aperçu/essai du Parent uniquement : correction en mémoire, sans écriture
   Firestore, sans tentative, sans XP et sans modification des résultats de Tim. */
async function previewPhysicsTraining(db,uid,payload){
 permitted(uid,'parent');
 const id=payload?.id,answers=payload?.answers;
 if(!physicsTrainingId(id)||!Array.isArray(answers)||answers.length!==10)
  throw new ApiFault(400,'invalid-physics-preview');
 if(payload?.bankVersion!==PHYSICS_BANK_VERSION)
  throw new ApiFault(409,'stale-physics-bank');
 let graded;
 try{graded=gradePhysicsTask(id,answers,payload.bankVersion);}
 catch{throw new ApiFault(400,'invalid-physics-preview');}
 return {...graded,xp:0,practice:true,submitted:false,saved:false,simulatedXp:spanishLessonXp(graded.score,graded.total),
  message:'Simulation Parent : aucune note, tentative ou XP enregistrés.'};
}
async function getPhysicsTrainingProgress(db,uid,payload){
 allowedFamily(uid);
 const id=payload?.id;
 if(id!==undefined&&id!==null){
  if(!physicsTrainingId(id))throw new ApiFault(400,'invalid-physics-exercise');
  const old=await db.get('physicsTrainingAttempts/'+id);
  return {attempt:old?.authorUid===TIM_UID?{...old,id,xp:Number(old.xp||0)}:null};
 }
 const docs=await db.list('physicsTrainingAttempts',100);
 return {attempts:docs.filter(x=>physicsTrainingId(x.id)&&x.data?.authorUid===TIM_UID)
  .map(x=>({id:x.id,lessonId:x.data.lessonId,series:x.data.series,title:x.data.title,
   score:x.data.score,total:x.data.total,xp:Number(x.data.xp||0),
   errorCounts:x.data.errorCounts||{},submittedAt:x.data.submittedAt||''}))
  .sort((a,b)=>String(b.submittedAt||'').localeCompare(String(a.submittedAt||'')))};
}

async function getEnglishTrainingTask(db,uid,payload){
 allowedFamily(uid);
 const id=payload?.id;
 if(!englishTrainingId(id))throw new ApiFault(400,'invalid-physics-exercise');
 const task=englishPublicTask(id);
 return {task,...await exerciseCompletion(db,uid,'englishTrainingAttempts/'+id)};
}
async function submitEnglishTraining(db,uid,payload){
 permitted(uid,'tim');
 const id=payload?.id,answers=payload?.answers;
 if(!englishTrainingId(id)||!Array.isArray(answers)||answers.length!==10)
  throw new ApiFault(400,'invalid-physics-answers');
 if(payload?.bankVersion!==ENGLISH_BANK_VERSION)
  throw new ApiFault(409,'stale-physics-bank');
 let result,xp;
 try{
  result=gradeEnglishTask(id,answers,payload.bankVersion);
  xp=spanishLessonXp(result.score,result.total);
 }catch{throw new ApiFault(400,'invalid-physics-answers');}
 // Les réponses ne sont jamais écrites hors transaction : pas de note en double.
 const tx=await db.transaction();
 const [old,xpRecord]=await Promise.all([
  db.get('englishTrainingAttempts/'+id,tx),
  db.get('xpState/tim',tx)
 ]);
 if(old)throw new ApiFault(409,'already-exists');
 const today=parisDate(new Date()),week=xpPeriodStart(today),state=xpRecord||{};
 const current=state.date===today?state:{earned:0,lost:0,bonus:0};
 const weekEarned=state.week===week?Number(state.weekEarned||0):0;
 const weekXp=state.week===week?Number(state.weekXp??state.weekEarned??0):0;
 const nextXP={
  date:today,week,
  earned:Number(current.earned||0)+xp,
  lost:Number(current.lost||0),
  bonus:Number(current.bonus||0),
  weekEarned:weekEarned+xp,
  weekXp:Math.max(0,weekXp+xp),
  policyVersion:18
 };
 await db.commit([
  createWrite('englishTrainingAttempts/'+id,{
   ...result,xp,authorUid:uid,subject:'Anglais',
   answers,version:1
  },NOW),
  upsertWrite('xpState/tim',nextXP,[{fieldPath:'updatedAt',setToServerValue:'REQUEST_TIME'}])
 ],tx);
 return {...result,xp,submitted:true,submittedAt:new Date().toISOString()};
}
/* Aperçu/essai du Parent uniquement : correction en mémoire, sans écriture
   Firestore, sans tentative, sans XP et sans modification des résultats de Tim. */
async function previewEnglishTraining(db,uid,payload){
 permitted(uid,'parent');
 const id=payload?.id,answers=payload?.answers;
 if(!englishTrainingId(id)||!Array.isArray(answers)||answers.length!==10)
  throw new ApiFault(400,'invalid-physics-preview');
 if(payload?.bankVersion!==ENGLISH_BANK_VERSION)
  throw new ApiFault(409,'stale-physics-bank');
 let graded;
 try{graded=gradeEnglishTask(id,answers,payload.bankVersion);}
 catch{throw new ApiFault(400,'invalid-physics-preview');}
 return {...graded,xp:0,practice:true,submitted:false,saved:false,simulatedXp:spanishLessonXp(graded.score,graded.total),
  message:'Simulation Parent : aucune note, tentative ou XP enregistrés.'};
}
async function getEnglishTrainingProgress(db,uid,payload){
 allowedFamily(uid);
 const id=payload?.id;
 if(id!==undefined&&id!==null){
  if(!englishTrainingId(id))throw new ApiFault(400,'invalid-physics-exercise');
  const old=await db.get('englishTrainingAttempts/'+id);
  return {attempt:old?.authorUid===TIM_UID?{...old,id,xp:Number(old.xp||0)}:null};
 }
 const docs=await db.list('englishTrainingAttempts',100);
 return {attempts:docs.filter(x=>englishTrainingId(x.id)&&x.data?.authorUid===TIM_UID)
  .map(x=>({id:x.id,lessonId:x.data.lessonId,series:x.data.series,title:x.data.title,
   score:x.data.score,total:x.data.total,xp:Number(x.data.xp||0),
   errorCounts:x.data.errorCounts||{},submittedAt:x.data.submittedAt||''}))
  .sort((a,b)=>String(b.submittedAt||'').localeCompare(String(a.submittedAt||'')))};
}

/* SVT : même sécurité, validation unique et suivi privé Parent-Tim que les autres matières. */
async function getSvtTrainingTask(db,uid,payload){
 allowedFamily(uid);
 const id=payload?.id;
 if(!svtTrainingId(id))throw new ApiFault(400,'invalid-svt-exercise');
 const task=svtPublicTask(id);
 return {task,...await exerciseCompletion(db,uid,'svtTrainingAttempts/'+id)};
}
async function submitSvtTraining(db,uid,payload){
 permitted(uid,'tim');
 const id=payload?.id,answers=payload?.answers;
 if(!svtTrainingId(id)||!Array.isArray(answers)||answers.length!==10)
  throw new ApiFault(400,'invalid-svt-answers');
 if(payload?.bankVersion!==SVT_BANK_VERSION)
  throw new ApiFault(409,'stale-svt-bank');
 let result,xp;
 try{
  result=gradeSvtTask(id,answers,payload.bankVersion);
  xp=spanishLessonXp(result.score,result.total);
 }catch{throw new ApiFault(400,'invalid-svt-answers');}
 // Les réponses ne sont jamais écrites hors transaction : pas de note en double.
 const tx=await db.transaction();
 const [old,xpRecord]=await Promise.all([
  db.get('svtTrainingAttempts/'+id,tx),
  db.get('xpState/tim',tx)
 ]);
 if(old)throw new ApiFault(409,'already-exists');
 const today=parisDate(new Date()),week=xpPeriodStart(today),state=xpRecord||{};
 const current=state.date===today?state:{earned:0,lost:0,bonus:0};
 const weekEarned=state.week===week?Number(state.weekEarned||0):0;
 const weekXp=state.week===week?Number(state.weekXp??state.weekEarned??0):0;
 const nextXP={
  date:today,week,
  earned:Number(current.earned||0)+xp,
  lost:Number(current.lost||0),
  bonus:Number(current.bonus||0),
  weekEarned:weekEarned+xp,
  weekXp:Math.max(0,weekXp+xp),
  policyVersion:18
 };
 await db.commit([
  createWrite('svtTrainingAttempts/'+id,{
   ...result,xp,authorUid:uid,subject:'SVT',
   answers,version:1
  },NOW),
  upsertWrite('xpState/tim',nextXP,[{fieldPath:'updatedAt',setToServerValue:'REQUEST_TIME'}])
 ],tx);
 return {...result,xp,submitted:true,submittedAt:new Date().toISOString()};
}
/* Aperçu/essai du Parent uniquement : correction en mémoire, sans écriture
   Firestore, sans tentative, sans XP et sans modification des résultats de Tim. */
async function previewSvtTraining(db,uid,payload){
 permitted(uid,'parent');
 const id=payload?.id,answers=payload?.answers;
 if(!svtTrainingId(id)||!Array.isArray(answers)||answers.length!==10)
  throw new ApiFault(400,'invalid-svt-preview');
 if(payload?.bankVersion!==SVT_BANK_VERSION)
  throw new ApiFault(409,'stale-svt-bank');
 let graded;
 try{graded=gradeSvtTask(id,answers,payload.bankVersion);}
 catch{throw new ApiFault(400,'invalid-svt-preview');}
 return {...graded,xp:0,practice:true,submitted:false,saved:false,simulatedXp:spanishLessonXp(graded.score,graded.total),
  message:'Simulation Parent : aucune note, tentative ou XP enregistrés.'};
}
async function getSvtTrainingProgress(db,uid,payload){
 allowedFamily(uid);
 const id=payload?.id;
 if(id!==undefined&&id!==null){
  if(!svtTrainingId(id))throw new ApiFault(400,'invalid-svt-exercise');
  const old=await db.get('svtTrainingAttempts/'+id);
  return {attempt:old?.authorUid===TIM_UID?{...old,id,xp:Number(old.xp||0)}:null};
 }
 const docs=await db.list('svtTrainingAttempts',100);
 return {attempts:docs.filter(x=>svtTrainingId(x.id)&&x.data?.authorUid===TIM_UID)
  .map(x=>({id:x.id,lessonId:x.data.lessonId,series:x.data.series,title:x.data.title,
   score:x.data.score,total:x.data.total,xp:Number(x.data.xp||0),
   errorCounts:x.data.errorCounts||{},submittedAt:x.data.submittedAt||''}))
  .sort((a,b)=>String(b.submittedAt||'').localeCompare(String(a.submittedAt||'')))};
}

/* Histoire-géographie : correction serveur, validation unique, suivi privé Parent. */
async function getHgTrainingTask(db,uid,payload){
 allowedFamily(uid);
 const id=payload?.id;
 if(!hgTrainingId(id))throw new ApiFault(400,'invalid-hg-exercise');
 const task=hgPublicTask(id);
 return {task,...await exerciseCompletion(db,uid,'hgTrainingAttempts/'+id)};
}
async function submitHgTraining(db,uid,payload){
 permitted(uid,'tim');
 const id=payload?.id,answers=payload?.answers;
 if(!hgTrainingId(id)||!Array.isArray(answers)||answers.length!==10)
  throw new ApiFault(400,'invalid-hg-answers');
 if(payload?.bankVersion!==HG_BANK_VERSION)
  throw new ApiFault(409,'stale-hg-bank');
 let result,xp;
 try{
  result=gradeHgTask(id,answers,payload.bankVersion);
  xp=spanishLessonXp(result.score,result.total);
 }catch{throw new ApiFault(400,'invalid-hg-answers');}
 // Les réponses ne sont jamais écrites hors transaction : pas de note en double.
 const tx=await db.transaction();
 const [old,xpRecord]=await Promise.all([
  db.get('hgTrainingAttempts/'+id,tx),
  db.get('xpState/tim',tx)
 ]);
 if(old)throw new ApiFault(409,'already-exists');
 const today=parisDate(new Date()),week=xpPeriodStart(today),state=xpRecord||{};
 const current=state.date===today?state:{earned:0,lost:0,bonus:0};
 const weekEarned=state.week===week?Number(state.weekEarned||0):0;
 const weekXp=state.week===week?Number(state.weekXp??state.weekEarned??0):0;
 const nextXP={
  date:today,week,
  earned:Number(current.earned||0)+xp,
  lost:Number(current.lost||0),
  bonus:Number(current.bonus||0),
  weekEarned:weekEarned+xp,
  weekXp:Math.max(0,weekXp+xp),
  policyVersion:18
 };
 await db.commit([
  createWrite('hgTrainingAttempts/'+id,{
   ...result,xp,authorUid:uid,subject:'Histoire-géographie',
   answers,version:1
  },NOW),
  upsertWrite('xpState/tim',nextXP,[{fieldPath:'updatedAt',setToServerValue:'REQUEST_TIME'}])
 ],tx);
 return {...result,xp,submitted:true,submittedAt:new Date().toISOString()};
}
/* Aperçu/essai du Parent uniquement : correction en mémoire, sans écriture
   Firestore, sans tentative, sans XP et sans modification des résultats de Tim. */
async function previewHgTraining(db,uid,payload){
 permitted(uid,'parent');
 const id=payload?.id,answers=payload?.answers;
 if(!hgTrainingId(id)||!Array.isArray(answers)||answers.length!==10)
  throw new ApiFault(400,'invalid-hg-preview');
 if(payload?.bankVersion!==HG_BANK_VERSION)
  throw new ApiFault(409,'stale-hg-bank');
 let graded;
 try{graded=gradeHgTask(id,answers,payload.bankVersion);}
 catch{throw new ApiFault(400,'invalid-hg-preview');}
 return {...graded,xp:0,practice:true,submitted:false,saved:false,simulatedXp:spanishLessonXp(graded.score,graded.total),
  message:'Simulation Parent : aucune note, tentative ou XP enregistrés.'};
}
async function getHgTrainingProgress(db,uid,payload){
 allowedFamily(uid);
 const id=payload?.id;
 if(id!==undefined&&id!==null){
  if(!hgTrainingId(id))throw new ApiFault(400,'invalid-hg-exercise');
  const old=await db.get('hgTrainingAttempts/'+id);
  return {attempt:old?.authorUid===TIM_UID?{...old,id,xp:Number(old.xp||0)}:null};
 }
 const docs=await db.list('hgTrainingAttempts',100);
 return {attempts:docs.filter(x=>hgTrainingId(x.id)&&x.data?.authorUid===TIM_UID)
  .map(x=>({id:x.id,lessonId:x.data.lessonId,series:x.data.series,title:x.data.title,
   score:x.data.score,total:x.data.total,xp:Number(x.data.xp||0),
   errorCounts:x.data.errorCounts||{},submittedAt:x.data.submittedAt||''}))
  .sort((a,b)=>String(b.submittedAt||'').localeCompare(String(a.submittedAt||'')))};
}

/* Français : validation unique et copies privées Tim/Parent. */
async function getFrTrainingTask(db,uid,payload){
 allowedFamily(uid);
 const id=payload?.id;
 if(!frTrainingId(id))throw new ApiFault(400,'invalid-fr-exercise');
 const task=frPublicTask(id);
 return {task,...await exerciseCompletion(db,uid,'frTrainingAttempts/'+id)};
}
async function submitFrTraining(db,uid,payload){
 permitted(uid,'tim');
 const id=payload?.id,answers=payload?.answers;
 if(!frTrainingId(id)||!Array.isArray(answers)||answers.length!==10)
  throw new ApiFault(400,'invalid-fr-answers');
 if(payload?.bankVersion!==FR_BANK_VERSION)
  throw new ApiFault(409,'stale-fr-bank');
 let result,xp;
 try{
  result=gradeFrTask(id,answers,payload.bankVersion);
  xp=spanishLessonXp(result.score,result.total);
 }catch{throw new ApiFault(400,'invalid-fr-answers');}
 // Les réponses ne sont jamais écrites hors transaction : pas de note en double.
 const tx=await db.transaction();
 const [old,xpRecord]=await Promise.all([
  db.get('frTrainingAttempts/'+id,tx),
  db.get('xpState/tim',tx)
 ]);
 if(old)throw new ApiFault(409,'already-exists');
 const today=parisDate(new Date()),week=xpPeriodStart(today),state=xpRecord||{};
 const current=state.date===today?state:{earned:0,lost:0,bonus:0};
 const weekEarned=state.week===week?Number(state.weekEarned||0):0;
 const weekXp=state.week===week?Number(state.weekXp??state.weekEarned??0):0;
 const nextXP={
  date:today,week,
  earned:Number(current.earned||0)+xp,
  lost:Number(current.lost||0),
  bonus:Number(current.bonus||0),
  weekEarned:weekEarned+xp,
  weekXp:Math.max(0,weekXp+xp),
  policyVersion:18
 };
 await db.commit([
  createWrite('frTrainingAttempts/'+id,{
   ...result,xp,authorUid:uid,subject:'Français',
   answers,version:1
  },NOW),
  upsertWrite('xpState/tim',nextXP,[{fieldPath:'updatedAt',setToServerValue:'REQUEST_TIME'}])
 ],tx);
 return {...result,xp,submitted:true,submittedAt:new Date().toISOString()};
}
/* Aperçu/essai du Parent uniquement : correction en mémoire, sans écriture
   Firestore, sans tentative, sans XP et sans modification des résultats de Tim. */
async function previewFrTraining(db,uid,payload){
 permitted(uid,'parent');
 const id=payload?.id,answers=payload?.answers;
 if(!frTrainingId(id)||!Array.isArray(answers)||answers.length!==10)
  throw new ApiFault(400,'invalid-fr-preview');
 if(payload?.bankVersion!==FR_BANK_VERSION)
  throw new ApiFault(409,'stale-fr-bank');
 let graded;
 try{graded=gradeFrTask(id,answers,payload.bankVersion);}
 catch{throw new ApiFault(400,'invalid-fr-preview');}
 return {...graded,xp:0,practice:true,submitted:false,saved:false,simulatedXp:spanishLessonXp(graded.score,graded.total),
  message:'Simulation Parent : aucune note, tentative ou XP enregistrés.'};
}
async function getFrTrainingProgress(db,uid,payload){
 allowedFamily(uid);
 const id=payload?.id;
 if(id!==undefined&&id!==null){
  if(!frTrainingId(id))throw new ApiFault(400,'invalid-fr-exercise');
  const old=await db.get('frTrainingAttempts/'+id);
  return {attempt:old?.authorUid===TIM_UID?{...old,id,xp:Number(old.xp||0)}:null};
 }
 const docs=await db.list('frTrainingAttempts',100);
 return {attempts:docs.filter(x=>frTrainingId(x.id)&&x.data?.authorUid===TIM_UID)
  .map(x=>({id:x.id,lessonId:x.data.lessonId,series:x.data.series,title:x.data.title,
   score:x.data.score,total:x.data.total,xp:Number(x.data.xp||0),
   errorCounts:x.data.errorCounts||{},submittedAt:x.data.submittedAt||''}))
  .sort((a,b)=>String(b.submittedAt||'').localeCompare(String(a.submittedAt||'')))};
}

/* Mathématiques : deux fiches ENT dont les énoncés sont réellement disponibles.
   La note est calculée au serveur, aucune bonne réponse n’est envoyée avant
   la validation unique ; le compte Parent ne peut faire que des essais sans note. */
async function getMathEntTask(db,uid,payload){
 allowedFamily(uid);
 const id=payload?.id;
 if(!mathEntId(id))throw new ApiFault(400,'invalid-math-ent-id');
 const old=await db.get('mathEntAttempts/'+id);
 return {task:mathEntPublicTask(id),completed:Boolean(old?.authorUid===TIM_UID)};
}
async function submitMathEntTask(db,uid,payload){
 permitted(uid,'tim');
 const id=payload?.id,answers=payload?.answers;
 if(!mathEntId(id)||!Array.isArray(answers)||answers.length>20)throw new ApiFault(400,'invalid-math-ent-answers');
 if(payload?.bankVersion!==MATH_ENT_VERSION)throw new ApiFault(409,'stale-math-ent-bank');
 let result,xp;
 try{result=gradeMathEnt(id,answers,payload.bankVersion);xp=spanishLessonXp(result.score,result.total);}
 catch{throw new ApiFault(400,'invalid-math-ent-answers');}
 const tx=await db.transaction();
 const [old,xpState]=await Promise.all([db.get('mathEntAttempts/'+id,tx),db.get('xpState/tim',tx)]);
 if(old)throw new ApiFault(409,'already-exists');
 const today=parisDate(new Date()),week=xpPeriodStart(today),state=xpState||{};
 const current=state.date===today?state:{earned:0,lost:0,bonus:0};
 const weekEarned=state.week===week?Number(state.weekEarned||0):0;
 const weekXp=state.week===week?Number(state.weekXp??state.weekEarned??0):0;
 const nextXP={
  date:today,week,earned:Number(current.earned||0)+xp,
  lost:Number(current.lost||0),bonus:Number(current.bonus||0),
  weekEarned:weekEarned+xp,weekXp:Math.max(0,weekXp+xp),policyVersion:18
 };
 await db.commit([
  createWrite('mathEntAttempts/'+id,{...result,xp,authorUid:uid,answers,version:1},NOW),
  upsertWrite('xpState/tim',nextXP,[{fieldPath:'updatedAt',setToServerValue:'REQUEST_TIME'}])
 ],tx);
 return {...result,xp,submitted:true,submittedAt:new Date().toISOString()};
}
async function previewMathEntTask(db,uid,payload){
 permitted(uid,'parent');
 const id=payload?.id,answers=payload?.answers;
 if(!mathEntId(id)||!Array.isArray(answers)||answers.length>20)throw new ApiFault(400,'invalid-math-ent-answers');
 if(payload?.bankVersion!==MATH_ENT_VERSION)throw new ApiFault(409,'stale-math-ent-bank');
 let result;
 try{result=gradeMathEnt(id,answers,payload.bankVersion);}
 catch{throw new ApiFault(400,'invalid-math-ent-answers');}
 return {...result,xp:0,practice:true,submitted:false,saved:false,simulatedXp:spanishLessonXp(result.score,result.total),
  message:'Essai Parent non enregistré, aucun résultat de Tim modifié.'};
}
async function getMathEntProgress(db,uid,payload){
 allowedFamily(uid);
 const id=payload?.id;
 if(id!==undefined&&id!==null){
  if(!mathEntId(id))throw new ApiFault(400,'invalid-math-ent-id');
  const doc=await db.get('mathEntAttempts/'+id);
  return {attempt:doc?.authorUid===TIM_UID?{...doc,id,xp:Number(doc.xp||0)}:null};
 }
 const records=await db.list('mathEntAttempts',50);
 return {attempts:records.filter(x=>mathEntId(x.id)&&x.data?.authorUid===TIM_UID).map(x=>({
  id:x.id,lessonId:x.data.lessonId,title:x.data.title,subject:'Mathématiques',
  score:x.data.score,total:10,source:x.data.source,
  correctFields:x.data.correctFields,fieldCount:x.data.fieldCount,
  xp:Number(x.data.xp||0),submittedAt:x.data.submittedAt||'',errorCounts:x.data.errorCounts||{}
 }))};
}
/* Exercice ENT original : même discipline de sécurité que l’Espagnol / Maths.
   Tim valide une fois ; son Parent peut faire des essais non enregistrés.
   Les bonnes réponses restent dans worker/physics-ent-training.mjs uniquement. */
async function getPhysicsEntTask(db,uid,payload){
 allowedFamily(uid);
 const id=payload?.id;
 if(!physicsEntId(id))throw new ApiFault(400,'invalid-physics-ent-id');
 const task=physicsEntPublicTask(id);
 const old=await db.get('physicsEntAttempts/'+id);
 return {task,completed:Boolean(old?.authorUid===TIM_UID)};
}
async function submitPhysicsEntTask(db,uid,payload){
 permitted(uid,'tim');
 const id=payload?.id,answers=payload?.answers;
 if(!physicsEntId(id)||!Array.isArray(answers)||answers.length>20)
  throw new ApiFault(400,'invalid-physics-ent-answers');
 if(payload?.bankVersion!==PHYSICS_ENT_VERSION)
  throw new ApiFault(409,'stale-physics-ent-bank');
 let result,xp;
 try{
  result=physicsEntGrade(id,answers,payload.bankVersion);
  xp=spanishLessonXp(result.score,result.total);
 }catch{throw new ApiFault(400,'invalid-physics-ent-answers');}
 const tx=await db.transaction();
 const [old,weekRecord]=await Promise.all([
  db.get('physicsEntAttempts/'+id,tx),db.get('xpState/tim',tx)
 ]);
 if(old)throw new ApiFault(409,'already-exists');
 const today=parisDate(new Date()),week=xpPeriodStart(today),state=weekRecord||{};
 const current=state.date===today?state:{earned:0,lost:0,bonus:0};
 const weekEarned=state.week===week?Number(state.weekEarned||0):0;
 const weekXp=state.week===week?Number(state.weekXp??state.weekEarned??0):0;
 const nextXP={
  date:today,week,
  earned:Number(current.earned||0)+xp,
  lost:Number(current.lost||0),
  bonus:Number(current.bonus||0),
  weekEarned:weekEarned+xp,
  weekXp:Math.max(0,weekXp+xp),
  policyVersion:18
 };
 await db.commit([
  createWrite('physicsEntAttempts/'+id,{
   ...result,xp,authorUid:uid,answers,version:1
  },NOW),
  upsertWrite('xpState/tim',nextXP,[{fieldPath:'updatedAt',setToServerValue:'REQUEST_TIME'}])
 ],tx);
 return {...result,xp,submitted:true,submittedAt:new Date().toISOString()};
}
async function previewPhysicsEntTask(db,uid,payload){
 permitted(uid,'parent');
 const id=payload?.id,answers=payload?.answers;
 if(!physicsEntId(id)||!Array.isArray(answers)||answers.length>20)
  throw new ApiFault(400,'invalid-physics-ent-answers');
 if(payload?.bankVersion!==PHYSICS_ENT_VERSION)
  throw new ApiFault(409,'stale-physics-ent-bank');
 let graded;
 try{graded=physicsEntGrade(id,answers,payload.bankVersion);}
 catch{throw new ApiFault(400,'invalid-physics-ent-answers');}
 return {...graded,practice:true,saved:false,submitted:false,xp:0,simulatedXp:spanishLessonXp(graded.score,graded.total),
  message:'Essai Parent, sans note ni XP et sans écriture en base de données.'};
}
async function getPhysicsEntProgress(db,uid,payload){
 allowedFamily(uid);
 const id=payload?.id;
 if(id!==undefined&&id!==null){
  if(!physicsEntId(id))throw new ApiFault(400,'invalid-physics-ent-id');
  const x=await db.get('physicsEntAttempts/'+id);
  return {attempt:x?.authorUid===TIM_UID?{...x,id,xp:Number(x.xp||0)}:null};
 }
 const records=await db.list('physicsEntAttempts',100);
 return {attempts:records.filter(x=>physicsEntId(x.id)&&x.data?.authorUid===TIM_UID)
  .map(x=>({id:x.id,type:'ent',subject:'Physique-chimie',
   title:x.data.title,source:x.data.source,score:x.data.score,total:10,
   correctFields:x.data.correctFields,fieldCount:x.data.fieldCount,
   xp:Number(x.data.xp||0),submittedAt:x.data.submittedAt||'',
   errorCounts:x.data.errorCounts||{}}))};
}

/* Parcours Espagnol : résultats immédiats, zéro XP et tentative unique.
   Les questions sont publiques seulement après authentification, les clés
   de correction restent dans le serveur et ne sont renvoyées qu'après
   la validation enregistrée dans Firestore. */
async function getSpanishEntTrainingTask(db,uid,payload){
 allowedFamily(uid);
 const id=payload?.id;
 if(!spanishEntTrainingId(id))throw new ApiFault(400,'invalid-exercise');
 const task=spanishEntPublicTask(id);
 const saved=await db.get('spanishEntTrainingAttempts/'+id);
 return {task,completed:Boolean(saved&&saved.authorUid===TIM_UID)};
}
/* Aperçu pédagogique du Parent : même correcteur que Tim, sans écriture ni XP.
   Toutes les bonnes réponses restent dans le module privé du Worker. */
async function previewSpanishEntTraining(db,uid,payload){
 permitted(uid,'parent');
 const id=payload?.id,answers=payload?.answers,translationsUsed=payload?.translationsUsed;
 if(!spanishEntTrainingId(id)||!Array.isArray(answers)||answers.length!==10||
    !Array.isArray(translationsUsed)||translationsUsed.length!==10||
    translationsUsed.some(v=>typeof v!=='boolean')||
    answers.some(v=>!((typeof v==='string'&&v.trim().length>0&&v.length<=200)||
      (Number.isInteger(v)&&v>=0&&v<=3))))
  throw new ApiFault(400,'invalid-spanish-preview');
 let report;
 try{report=gradeSpanishEntTask(id,answers,translationsUsed);}
 catch{throw new ApiFault(400,'invalid-spanish-preview');}
 return {...report,practice:true,submitted:false,saved:false,xp:0,simulatedXp:spanishLessonXp(report.score,report.total),
  message:'Essai Parent : aucun résultat ou XP enregistré pour Tim.'};
}
async function submitSpanishEntTraining(db,uid,payload){
 permitted(uid,'tim');
 const id=payload?.id,answers=payload?.answers,translationsUsed=payload?.translationsUsed;
 if(!spanishEntTrainingId(id)||!Array.isArray(answers)||answers.length!==10||
    !Array.isArray(translationsUsed)||translationsUsed.length!==10||
    translationsUsed.some(v=>typeof v!=='boolean')||
    answers.some(v=>!((typeof v==='string'&&v.trim().length>0&&v.length<=200)||(Number.isInteger(v)&&v>=0&&v<=3))))
   throw new ApiFault(400,'invalid-answers');
 let result,xp;
 try{
  result=gradeSpanishEntTask(id,answers,translationsUsed);
  xp=spanishLessonXp(result.score,result.total);
 }catch{throw new ApiFault(400,'invalid-answers');}
 // L'enregistrement du résultat et des XP se fait dans la même transaction.
 // Une tentative déjà enregistrée n'accorde jamais d'XP une seconde fois.
 const transaction=await db.transaction();
 const [old,xpRecord]=await Promise.all([
  db.get('spanishEntTrainingAttempts/'+id,transaction),
  db.get('xpState/tim',transaction)
 ]);
 if(old)throw new ApiFault(409,'already-exists');
 const today=parisDate(new Date()),week=xpPeriodStart(today),state=xpRecord||{};
 const current=state.date===today?state:{earned:0,lost:0,bonus:0};
 const weekEarned=state.week===week?Number(state.weekEarned||0):0;
 const weekXp=state.week===week?Number(state.weekXp??state.weekEarned??0):0;
 const nextXP={
  date:today,week,
  earned:Number(current.earned||0)+xp,
  lost:Number(current.lost||0),
  bonus:Number(current.bonus||0),
  weekEarned:weekEarned+xp,
  weekXp:Math.max(0,weekXp+xp),policyVersion:18
 };
 await db.commit([
  createWrite('spanishEntTrainingAttempts/'+id,{
   ...result,xp,authorUid:uid,subject:'Espagnol',answers,translationsUsed,version:4
  },NOW),
  upsertWrite('xpState/tim',nextXP,[{fieldPath:'updatedAt',setToServerValue:'REQUEST_TIME'}])
 ],transaction);
 return {...result,xp,submitted:true,submittedAt:new Date().toISOString()};
}
async function getSpanishEntTrainingProgress(db,uid,payload){
 allowedFamily(uid);
 const id=payload?.id;
 if(id!==undefined && id!==null){
  if(!spanishEntTrainingId(id))throw new ApiFault(400,'invalid-exercise');
  const saved=await db.get('spanishEntTrainingAttempts/'+id);
  return {attempt:saved?.authorUid===TIM_UID?{...saved,id,xp:Number(saved.xp||0)}:null};
 }
 const docs=await db.list('spanishEntTrainingAttempts',100);
 return {attempts:docs.filter(r=>spanishEntTrainingId(r.id)&&r.data?.authorUid===TIM_UID)
   .map(r=>({id:r.id,lessonId:r.data.lessonId,series:r.data.series,
    score:r.data.score,total:r.data.total,translationHelpCount:r.data.translationHelpCount||0,errorCounts:r.data.errorCounts||{},submittedAt:r.data.submittedAt||'',xp:Number(r.data.xp||0)}))
   .sort((a,b)=>String(b.submittedAt).localeCompare(String(a.submittedAt)))};
}

/* Simulation pédagogique : Parent seulement, sans accès ni écriture Firestore.
   L'exercice et le corrigé sont reconstitués exclusivement sur le Worker.
   Toutes les questions peuvent être testées, même avec une copie incomplète. */
async function previewMixedChallenge(db,uid,payload){
 permitted(uid,'parent');
 const id=payload?.id,answers=payload?.answers,translationsUsed=payload?.translationsUsed||[];
 if(!isMixedMissionId(id))throw new ApiFault(400,'invalid-mixed-preview');
 const mission=mixedMission(id);
 if(!mission||!Array.isArray(answers)||answers.length!==mission.questions.length||
    answers.some(x=>typeof x!=='string'||x.length>2000)||
    !Array.isArray(translationsUsed)||translationsUsed.length>mission.questions.length||
    translationsUsed.some((v,i)=>typeof v!=='boolean'||
      (v===true&&mission.questions[i]?.subject!=='Espagnol')))
  throw new ApiFault(400,'invalid-mixed-preview');
 let graded;
 try{graded=gradeMixedMission(mission,answers,translationsUsed,{allowIncomplete:true});}
 catch{throw new ApiFault(400,'invalid-mixed-preview');}
 return {...graded,id,practice:true,saved:false,submitted:false,xp:0,simulatedXp:simulatedExerciseXp(mission,graded),
  message:'Simulation Parent non enregistrée : aucun résultat, aucune tentative, aucun XP de Tim modifié.'};
}
function getPublicSunday40(id){
 if(!sunday40Id(id))throw new ApiFault(400,'invalid-sunday');
 const m=mixedMission(id);
 if(!m)throw new ApiFault(404,'mission-not-found');
 return {exercise:publicMixedMission(m)};
}
async function getSunday40Mission(db,uid,payload){
 allowedFamily(uid);
 return getPublicSunday40(payload?.id);
}
async function getMixedChallengePlan(db,uid){
 allowedFamily(uid);
 const seeds=uid===TIM_UID?await timErrorSeeds(db,parisDate(new Date())):[];
 const plan=mixedPlan(new Date(),seeds);
 return {...plan,exercises:plan.exercises.map(publicMixedMission)};
}
async function getSpanishDailyMissions(db,uid){
 allowedFamily(uid);
 const day=parisDate(new Date()),dailyIds=spanishDailyMissionIds(day);
 const exercises=dailyIds.map(id=>buildSpanishDailyMission(id)).filter(Boolean).map(sanitize);
 if(exercises.length!==dailyIds.length)throw new ApiFault(503,'mission-bank-incomplete');
 return {day,dailyIds,exercises};
}

/* Diagnostique les statuts HTTP Google sans exposer les documents de Tim.
   Accessible uniquement au Parent authentifié; aucune écriture. */
async function getFirestoreReadDiagnostics(db,uid,payload={}){
 permitted(uid,'parent');
 // Variante existante du diagnostic, ciblée sur le seul exercice MTH12_03.
 // Aucun énoncé, réponse, copie, note ou donnée personnelle ne sort du serveur.
 if(payload?.mathNov12Bank===true){
  const paths=['exercises/MTH12_03','publicExercises/MTH12_03',
   'answerKeys/MTH12_03','releasedCorrections/MTH12_03',
   'attempts/MTH12_03','privateAttempts/MTH12_03'];
  const found=await Promise.all(paths.map(p=>db.get(p)));
  return {readOnly:true,bank:'MTH12_03',
   exercise:Boolean(found[0]),publicExercise:Boolean(found[1]),answerKey:Boolean(found[2]),
   releasedCorrection:Boolean(found[3]),attempt:Boolean(found[4]),privateAttempt:Boolean(found[5])};
 }
 if(typeof db.probe!=='function')throw new ApiFault(503,'firestore-diagnostic-unavailable');
 const result=await db.probe();
 if(!Number.isInteger(result.documentHttpStatus)||!Number.isInteger(result.collectionHttpStatus))
  throw new ApiFault(503,'firestore-diagnostic-invalid');
 const extra={};
 for(const key of ['documentGoogleStatus','collectionGoogleStatus','documentGoogleReason','collectionGoogleReason']){
  if(typeof result[key]==='string'&&/^[A-Z][A-Z0-9_]{2,79}$/.test(result[key]))
   extra[key]=result[key];
 }
 for(const key of ['documentRetryAfterSeconds','collectionRetryAfterSeconds']){
  const n=result[key];
  if(Number.isInteger(n)&&n>=1&&n<=86400)extra[key]=n;
 }
 return {readOnly:true,documentHttpStatus:result.documentHttpStatus,
  collectionHttpStatus:result.collectionHttpStatus,...extra};
}

/* Correction unique approuvée par le Parent : aucune modification possible
   d'une copie, d'une note, des XP, ou de l'une des neuf autres questions. */
const LEGACY_MTH12_Q10={
 type:'mc',
 q:'Le professeur a demandé l’exercice 25 p.253, mais son énoncé n’est pas dans l’ENT. Comment le classeur doit-il le présenter ?',
 options:['Inventer les mesures de la page','Indiquer que l’énoncé manque et proposer des exercices distincts','Prétendre que ces questions sont l’exercice officiel','Marquer le devoir comme réalisé'],
 right:'1',
 why:'Les trois séries sont des exercices pédagogiques originaux, pas une reproduction du devoir 25 p.253.',
 skill:'Réciproque de Thalès'
};
async function correctMathNov12Question10(db,uid,payload={}){
 permitted(uid,'parent');
 if(payload?.approval!=='MTH12_03_Q10_PARENT_APPROVED_20261114')
  throw new ApiFault(403,'question10-approval-required');
 const ex=mathNov12ForParentImport().exercises.find(x=>x.id==='MTH12_03');
 if(!ex||ex.questions.length!==10)throw new ApiFault(503,'question10-bank-incomplete');
 const tx=await db.transaction();
 const paths=['exercises/MTH12_03','attempts/MTH12_03',
  'privateAttempts/MTH12_03','publicExercises/MTH12_03',
  'answerKeys/MTH12_03','releasedCorrections/MTH12_03'];
 const [stored,attempt,privateAttempt,pub,key,released]=await Promise.all(paths.map(path=>db.get(path,tx)));
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 if(!stored||stored.id!=='MTH12_03'||!Array.isArray(stored.questions)||stored.questions.length!==10||
    !equal(stored.questions.slice(0,9),ex.questions.slice(0,9)))
  throw new ApiFault(409,'question10-bank-mismatch');
 if(!equal(stored.questions[9],ex.questions[9])){
  if(attempt||privateAttempt||released)
   throw new ApiFault(409,'question10-copy-already-exists');
  if(pub||key)
   throw new ApiFault(409,'question10-secondary-bank-exists');
  if(!equal(stored.questions[9],LEGACY_MTH12_Q10))
   throw new ApiFault(409,'question10-unknown-source');
  const next={...stored,questions:stored.questions.slice()};
  next.questions[9]={...ex.questions[9]};
  // Un seul champ, dans un seul document existant. Toutes les lectures
  // font partie de la transaction Firestore avant le commit.
  await db.commit([updateWrite('exercises/MTH12_03',{payloadJson:JSON.stringify(next)})],tx);
  const after=await db.get('exercises/MTH12_03');
  if(!after||!equal(after.questions[9],ex.questions[9])||
     !equal(after.questions.slice(0,9),stored.questions.slice(0,9)))
   throw new ApiFault(502,'question10-postcheck-failed');
  return {status:'updated',id:'MTH12_03',question:10,otherQuestionsUnchanged:true};
 }
 return {status:'already-corrected',id:'MTH12_03',question:10,otherQuestionsUnchanged:true};
}

/* Révision ciblée d'une copie réellement remise.
   Deux documents seulement sont écrits atomiquement : une archive IMMUTABLE
   de l'original et la note/correction de la copie privée. Aucune écriture des
   tentatives, de l'XP, des ressources pédagogiques ou de la branche de cours. */
async function reviseSaturday20261114(db,uid,payload={}){
 permitted(uid,'parent');
 const mode=payload?.mode;
 if(mode!=='preview'&&mode!=='apply')throw new ApiFault(400,'saturday-review-mode-invalid');
 if(mode==='apply'&&payload.approval!=='WEEK_2026W46_PARENT_REQUEST_20261115')
  throw new ApiFault(403,'saturday-review-approval-required');
 const archivePath='gradingReviewHistory/'+SATURDAY_COPY_ID;
 const privatePath='privateAttempts/'+SATURDAY_COPY_ID;
 const attemptPath='attempts/'+SATURDAY_COPY_ID;
 const tx=mode==='apply'?await db.transaction():null;
 const [original,publicRecord,archive]=await Promise.all([
  db.get(privatePath,tx),db.get(attemptPath,tx),db.get(archivePath,tx)
 ]);
 if(original?.gradeRevision?.version===SATURDAY_REVISION){
  if(!archive||archive.version!==SATURDAY_REVISION)
   throw new ApiFault(409,'saturday-review-history-inconsistent');
  if(original.score!==archive.correctedScore)throw new ApiFault(409,'saturday-review-score-inconsistent');
  return {status:'already-corrected',xpUnchanged:true,questions:[3,12,15],
   score:original.score,total:20};
 }
 if(archive)throw new ApiFault(409,'saturday-review-existing-archive');
 if(!original||!publicRecord||
   original.authorUid!==TIM_UID||publicRecord.authorUid!==TIM_UID||
   publicRecord.correctionStatus!=='released')
  throw new ApiFault(409,'saturday-review-record-mismatch');
 let review;
 try{review=examineSaturdayCopy(original,publicRecord);}
 catch{throw new ApiFault(409,'saturday-review-precondition-failed');}
 if(review.changes.length!==3||review.changes.map(x=>x.question).join(',')!=='3,12,15')
  throw new ApiFault(409,'saturday-review-unexpected-changes');
 if(mode==='preview')
  return {status:'eligible',total:20,questions:[3,12,15],
   oldScore:review.oldScore,newScore:review.newScore,xpUnchanged:true,
   noWrite:true};
 const storedRevision={version:SATURDAY_REVISION,approvedBy:'parent',
  originalScore:review.oldScore,correctedScore:review.newScore,
  changedQuestions:[3,12,15],originalXp:review.oldXp,
  reason:'Révision pédagogique : traduction acceptée et demi-points aux résultats mathématiques justes'};
 await db.commit([
  createWrite(archivePath,{
   version:SATURDAY_REVISION,originalPrivateAttempt:original,
   originalPublicAttempt:publicRecord,originalScore:review.oldScore,
   correctedScore:review.newScore,changes:review.changes,
   privatePath,attemptPath
  }),
  updateWrite(privatePath,{score:review.newScore,answers:review.answers,gradeRevision:storedRevision})
 ],tx);
 const [after,history,afterPublic]=await Promise.all([
  db.get(privatePath),db.get(archivePath),db.get(attemptPath)
 ]);
 const sameSavedAnswers=Array.isArray(after?.answers)&&after.answers.length===20&&
  review.answers.every((a,i)=>after.answers[i]?.question===a.question&&
   after.answers[i]?.response===a.response&&after.answers[i]?.points===a.points&&
   after.answers[i]?.correct===a.correct);
 const samePublicAttempt=afterPublic?.exerciseId===publicRecord.exerciseId&&
  afterPublic?.authorUid===publicRecord.authorUid&&
  afterPublic?.xp===publicRecord.xp&&
  afterPublic?.correctionStatus===publicRecord.correctionStatus&&
  afterPublic?.submittedAt===publicRecord.submittedAt;
 if(!after||!history||after.gradeRevision?.version!==SATURDAY_REVISION||
    after.score!==review.newScore||!sameSavedAnswers||!samePublicAttempt)
  throw new ApiFault(502,'saturday-review-postcheck-failed');
 return {status:'corrected',questions:[3,12,15],total:20,
  oldScore:review.oldScore,newScore:review.newScore,xpUnchanged:true,
  originalArchived:true,attemptUntouched:true};
}

/* Demande du Parent : redonner les points entiers à deux calculs corrects.
   Toutes les lectures et les quatre écritures sont atomiques. L'historique
   de la première révision est conservé, et l'état précédent est archivé
   dans un deuxième document NON REMPLAÇABLE, sans exposer la copie. */
async function correctSaturdayFullCredit(db,uid,payload={}){
 permitted(uid,'parent');
 if(!['preview','apply'].includes(payload.mode))
  throw new ApiFault(400,'saturday-full-credit-invalid-mode');
 if(payload.mode==='apply'&&payload.approval!=='WEEK_2026W46_FULL_CREDIT_PARENT_20261115')
  throw new ApiFault(403,'saturday-full-credit-approval-required');
 const privatePath='privateAttempts/'+SATURDAY_COPY_ID;
 const attemptPath='attempts/'+SATURDAY_COPY_ID;
 const xpPath='xpState/tim';
 const tx=payload.mode==='apply'?await db.transaction():null;
 const [copy,pub,xp,previousHistory,existingHistory]=await Promise.all([
  db.get(privatePath,tx),db.get(attemptPath,tx),
  db.get(xpPath,tx),db.get(SATURDAY_PREVIOUS_ARCHIVE,tx),
  db.get(SATURDAY_FULL_CREDIT_ARCHIVE,tx)
 ]);
 if(copy?.gradeRevision?.version===SATURDAY_FULL_CREDIT_VERSION){
  if(!existingHistory||existingHistory.version!==SATURDAY_FULL_CREDIT_VERSION||
     !copy||copy.score!==15||pub?.xp!==7||
     copy.answers?.[11]?.points!==1||copy.answers?.[14]?.points!==1)
   throw new ApiFault(409,'saturday-full-credit-history-inconsistent');
  return {status:'already-corrected',score:15,total:20,xp:7,historySaved:true,
   questions:[12,15],noWrite:true};
 }
 if(existingHistory)throw new ApiFault(409,'saturday-full-credit-history-present');
 if(!copy||!pub||!xp||!previousHistory||
    copy.authorUid!==TIM_UID||pub.authorUid!==TIM_UID)
  throw new ApiFault(409,'saturday-full-credit-records-not-matching');
 let plan;
 try{plan=prepareSaturdayFullCredit(copy,pub,xp,previousHistory);}
 catch{throw new ApiFault(409,'saturday-full-credit-preconditions-failed');}
 if(payload.mode==='preview')
  return {status:'eligible',fromScore:plan.scoreBefore,toScore:plan.scoreAfter,
   fromXp:plan.xpBefore,toXp:plan.xpAfter,xpDelta:plan.deltaXp,
   questions:[12,15],noWrite:true};
 const revision={version:SATURDAY_FULL_CREDIT_VERSION,
  approvedBy:'parent',oldScore:14,newScore:15,oldXp:4,newXp:7,
  changedQuestions:[12,15],previousVersion:SATURDAY_REVISION,
  reason:'Deux raisonnements justes en deux étapes : 6+6=12 puis 12x2=24 ; 6/24=0,25 puis 0,25x4=1'};
 await db.commit([
  createWrite(SATURDAY_FULL_CREDIT_ARCHIVE,{
   version:SATURDAY_FULL_CREDIT_VERSION,
   originalPrivateAttempt:copy,originalPublicAttempt:pub,
   originalXpState:xp,previousArchiveVersion:previousHistory.version,
   scoreBefore:14,scoreAfter:15,xpBefore:4,xpAfter:7,
   changes:plan.changes
  }),
  updateWrite(privatePath,{score:15,answers:plan.answers,gradeRevision:revision}),
  updateWrite(attemptPath,{xp:7}),
  updateWrite(xpPath,plan.xpPatch)
 ],tx);
 const [after,afterAttempt,afterXP,archive]=await Promise.all([
  db.get(privatePath),db.get(attemptPath),db.get(xpPath),
  db.get(SATURDAY_FULL_CREDIT_ARCHIVE)
 ]);
 const sameResponses=Array.isArray(after?.answers)&&after.answers.length===20&&
  plan.answers.every((a,i)=>after.answers[i]?.question===a.question&&
   after.answers[i]?.response===a.response&&
   after.answers[i]?.points===a.points&&
   after.answers[i]?.correct===a.correct);
 if(!archive||archive.version!==SATURDAY_FULL_CREDIT_VERSION||
    !after||after.gradeRevision?.version!==SATURDAY_FULL_CREDIT_VERSION||
    after.score!==15||!sameResponses||
    !afterAttempt||afterAttempt.xp!==7||
    afterAttempt.exerciseId!==pub.exerciseId||
    afterAttempt.authorUid!==pub.authorUid||
    !afterXP||afterXP.week!==xp.week||
    afterXP.weekXp<plan.xpPatch.weekXp||
    afterXP.weekEarned<plan.xpPatch.weekEarned)
  throw new ApiFault(502,'saturday-full-credit-postcheck-failed');
 return {status:'corrected',score:15,total:20,xp:7,xpDelta:3,
  questions:[12,15],historySaved:true,attemptStillUnique:true};
}


/* Rectification ciblée du dessin erroné de Thalès, question 9 du bonus 16/11.
   La réponse de Tim et l'unique tentative sont conservées. L'original complet
   est archivé avant toute correction ; aucun autre devoir ne peut être modifié. */
async function correctThalesNov16Question9(db,uid,payload={}){
 permitted(uid,'parent');
 const mode=payload.mode;
 if(mode!=='preview'&&mode!=='apply')throw new ApiFault(400,'thales-q9-invalid-mode');
 if(mode==='apply'&&payload.approval!=='BD1611_MA01_Q9_PARENT_APPROVED_20261118')
  throw new ApiFault(403,'thales-q9-parent-approval-required');
 const id='BD1611_MA01',privatePath='privateAttempts/'+id,attemptPath='attempts/'+id;
 const archivePath='gradingReviewHistory/BD1611_MA01_Q9_20261118';
 const tx=mode==='apply'?await db.transaction():null;
 const [copy,pub,archive,stored,contents,published]=await Promise.all([
  db.get(privatePath,tx),db.get(attemptPath,tx),db.get(archivePath,tx),
  db.get('exercises/'+id,tx),db.get('content/main',tx),db.get('publicExercises/'+id,tx)
 ]);
 let source=stored;
 if(typeof source?.payloadJson==='string'){
  try{source=JSON.parse(source.payloadJson)}catch{throw new ApiFault(409,'thales-q9-source-invalid')}
 }
 if(!source)source=contents?.exercises?.find(x=>x.id===id)||published;
 if(archive){
  if(copy?.gradeRevision?.version==='BD1611_MA01_Q9_20261118'&&
     copy?.score===10&&copy.answers?.[8]?.neutralized===true)
   return {status:'already-corrected',score:10,total:10,xpUnchanged:true,noWrite:true};
  throw new ApiFault(409,'thales-q9-archive-conflict');
 }
 if(!copy||!pub||copy.authorUid!==TIM_UID||pub.authorUid!==TIM_UID||
    copy.exerciseId!==id||pub.exerciseId!==id||pub.correctionStatus!=='released'||
    !Array.isArray(copy.answers)||copy.answers.length!==10||
    copy.total!==10||copy.score!==9||copy.needsReview===true||
    pub.xp!==1)
  throw new ApiFault(409,'thales-q9-not-eligible');
 const q=copy.answers[8],question=source?.questions?.[8];
 const correctSource=source?.id===id&&Array.isArray(source.questions)&&source.questions.length===10&&
  question?.type==='mc'&&Array.isArray(question.options)&&question.options.length===4;
 const selected=correctSource?String(question.options[Number(q.response)]||''):'';
 const expected=String(q?.expected||'');
 const badAnswer=/rapports?\s+sont\s+diff[eé]rents?/i.test(selected);
 const expectedParallels=/\(MN\).*?\(BC\).*?parall[eè]les?/i.test(expected)||
  /droites.*?parall[eè]les?/i.test(expected);
 if(!correctSource||String(q.question||'')!==String(question.q||'')||!badAnswer||!expectedParallels||
    !/^\d$/.test(String(q.response))||q.correct!==false||Number(q.points)!==0||
    copy.answers.some((a,i)=>i!==8&&(a.correct!==true||Number(a.points)!==1)))
  throw new ApiFault(409,'thales-q9-copy-mismatch');
 if(mode==='preview')return {status:'eligible',question:9,oldScore:9,newScore:10,
   total:10,xpBefore:1,xpAfter:1,noWrite:true};
 const nextAnswers=copy.answers.map((item,i)=>i!==8?item:{
  ...item,correct:true,points:1,neutralized:true,
  explanation:'Question 9 neutralisée : un schéma incohérent a été affiché. Le point est accordé pour une erreur du classeur, et non parce que la réponse écrite serait mathématiquement exacte. L’original reste archivé.'
 });
 const revision={version:'BD1611_MA01_Q9_20261118',oldScore:9,newScore:10,
  question:9,approvedBy:'parent',xpUnchanged:true,
  reason:'Question annulée : figure de Thalès incorrecte malgré rapports 2/5 et 4/10 égaux'};
 await db.commit([
  createWrite(archivePath,{version:revision.version,
   originalPrivateAttempt:copy,originalPublicAttempt:pub,
   oldScore:9,newScore:10,question:9,reason:revision.reason
  }),
  updateWrite(privatePath,{score:10,answers:nextAnswers,gradeRevision:revision})
 ],tx);
 const [after,afterPub,storedHistory]=await Promise.all([
  db.get(privatePath),db.get(attemptPath),db.get(archivePath)
 ]);
 const preserved=after?.answers?.length===10&&copy.answers.every((a,i)=>
  after.answers[i]?.question===a.question&&after.answers[i]?.response===a.response&&
  (i===8||JSON.stringify(after.answers[i])===JSON.stringify(a)));
 if(!storedHistory||!after||!afterPub||!preserved||after.score!==10||
    after.answers[8].neutralized!==true||after.answers[8].points!==1||
    afterPub.xp!==pub.xp||afterPub.correctionStatus!==pub.correctionStatus||
    afterPub.authorUid!==pub.authorUid||afterPub.exerciseId!==pub.exerciseId)
  throw new ApiFault(502,'thales-q9-postcheck-failed');
 return {status:'corrected',question:9,oldScore:9,newScore:10,total:10,
  xpBefore:1,xpAfter:1,historySaved:true,otherAnswersPreserved:true};
}

// Gestion des extensions pédagogiques : Parent authentifié uniquement.
async function parentCourseDocument(db,uid,payload){
 permitted(uid,'parent');
 const {collection,id,operation,expected,value}=payload||{};
 if(!['lessons','exercises'].includes(collection)||typeof id!=='string'||!/^[A-Za-z][A-Za-z0-9_-]{1,35}$/.test(id)||!['read','create','update','delete'].includes(operation))throw new ApiFault(400,'invalid-course-operation');
 const path=collection+'/'+id;
 if(operation==='read')return {value:await db.get(path)};
 const tx=await db.transaction(),old=await db.get(path,tx);
 if(operation==='create'&&old)throw new ApiFault(409,'already-exists');
 if(operation!=='create'&&(!old||typeof expected!=='string'||JSON.stringify(old)!==expected))throw new ApiFault(409,'course-version-conflict');
 if(operation==='delete'){
  if(payload.confirm!==id)throw new ApiFault(400,'confirmation-required');
  await db.commit([{delete:db.docName(path),currentDocument:{exists:true}}],tx);
  if(await db.get(path))throw new ApiFault(409,'course-delete-failed');
  return {absent:true};
 }
 if(!value||value.id!==id||typeof value.title!=='string'||!value.title.trim()||value.title.length>200)throw new ApiFault(400,'invalid-course-document');
 if(collection==='lessons'&&(!Array.isArray(value.blocks)||!value.help))throw new ApiFault(400,'invalid-lesson');
 if(collection==='exercises'&&(!Array.isArray(value.questions)||!value.questions.length||value.questions.length>20||!['school','bonus','training','challenge'].includes(value.category)||value.questions.some(q=>!q||!['mc','text','free'].includes(q.type)||!q.q||q.right===undefined)))throw new ApiFault(400,'invalid-exercise');
 const raw=JSON.stringify(value);
 if(raw.length>500000)throw new ApiFault(400,'course-too-large');
 const fields={id,title:value.title,payloadJson:raw};
 await db.commit([operation==='create'?createWrite(path,fields):{...updateWrite(path,fields),currentDocument:{exists:true}}],tx);
 const saved=await db.get(path);
 if(JSON.stringify(saved)!==raw)throw new ApiFault(409,'course-verification-failed');
 return {value:saved};
}
async function familyLegacyGrade(db,uid,payload){
 if(uid!==PARENT_UID&&uid!==TIM_UID)throw new ApiFault(403,'forbidden');
 const {id,answers,translationsUsed}=payload||{};
 if(!validId(id))throw new ApiFault(400,'invalid-exercise');
 if(uid===TIM_UID){const attempt=await db.get('attempts/'+id);if(!attempt||attempt.authorUid!==uid||!schoolCorrectionIsOpen(attempt,parisDate(new Date())))throw new ApiFault(403,'correction-locked');}
 if(!Array.isArray(answers)||answers.length!==10)throw new ApiFault(400,'invalid-answers');
 let report;
 if(/^MTH12_0[1-3]$/.test(id)){let ex=await db.get('exercises/'+id);if(!ex){const main=await db.get('content/main');ex=main?.exercises?.find(x=>x.id===id);}report=mathNov12Score(id,answers,ex);}
 else if(/^ESE_L14_0[1-3]$/.test(id)&&Array.isArray(translationsUsed)&&translationsUsed.length===10)report=nov12Evaluate(id,answers,translationsUsed);
 if(!report)throw new ApiFault(400,'invalid-answers');return report;
}
async function familySpanishLegacyTask(db,uid,payload){
 if(uid!==TIM_UID&&uid!==PARENT_UID)throw new ApiFault(403,'forbidden');
 const task=buildSpanishTasks(payload.id,SPANISH_COURSE);if(!task)throw new ApiFault(404,'exercise-not-found');return uid===PARENT_UID?task:{...task,questions:task.questions.map(({type,prompt,choices})=>({type,prompt,choices}))};
}
async function familySpanishLegacyReview(db,uid,payload){
 if(uid!==TIM_UID&&uid!==PARENT_UID)throw new ApiFault(403,'forbidden');
 const task=buildSpanishTasks(payload.id,SPANISH_COURSE);if(!task)throw new ApiFault(404,'exercise-not-found');
 if(uid===TIM_UID){const a=await db.get('attempts/'+payload.id);if(!a||a.authorUid!==uid||!schoolCorrectionIsOpen(a,parisDate(new Date())))throw new ApiFault(403,'correction-locked');}
 const report=evaluateSpanishTask(task,payload.answers);
 return uid===PARENT_UID?{...report,practice:true,saved:false,submitted:false,xp:0,simulatedXp:spanishLessonXp(report.score,report.total)}:report;
}
async function gradeEnglishFreePractice(_db,uid,payload){
 allowedFamily(uid);
 try{return gradeEnglishFree(payload.id,payload.answers,payload.bankVersion);}catch{throw new ApiFault(400,'invalid-free-practice');}
}
async function getStudyPracticeCorrections(_db,uid,payload){
 allowedFamily(uid);
 const refs=payload?.refs;
 if(!Array.isArray(refs)||!refs.length||refs.length>10||
    refs.some(r=>!Number.isInteger(r?.topic)||!Number.isInteger(r?.index)||!STUDY_CORRECTIONS[r.topic]?.[r.index]))
  throw new ApiFault(400,'invalid-study-references');
 return {corrections:refs.map(r=>({...r,...STUDY_CORRECTIONS[r.topic][r.index]}))};
}
const ACTIONS={
 previewParentExercise,
 previewMathTraining,
 getStudyPracticeCorrections,
 gradeEnglishFreePractice,
 familySpanishLegacyTask,
 familySpanishLegacyReview,
 familyLegacyGrade,
 parentCourseDocument,
  getFirestoreReadDiagnostics:getFirestoreReadDiagnostics,
  correctMathNov12Question10:correctMathNov12Question10,
  reviseSaturday20261114:reviseSaturday20261114,
  correctSaturdayFullCredit:correctSaturdayFullCredit,
  correctThalesNov16Question9:correctThalesNov16Question9,
 previewSpanishEntTraining:previewSpanishEntTraining,
 getMathEntTask:getMathEntTask,
 submitMathEntTask:submitMathEntTask,
 previewMathEntTask:previewMathEntTask,
 getMathEntProgress:getMathEntProgress,
 getPhysicsEntTask:getPhysicsEntTask,
 submitPhysicsEntTask:submitPhysicsEntTask,
 previewPhysicsEntTask:previewPhysicsEntTask,
 getPhysicsEntProgress:getPhysicsEntProgress,
 getEnglishTrainingTask:getEnglishTrainingTask,
 submitEnglishTraining:submitEnglishTraining,
 getEnglishTrainingProgress:getEnglishTrainingProgress,
 previewEnglishTraining:previewEnglishTraining,
 getSvtTrainingTask:getSvtTrainingTask,
 submitSvtTraining:submitSvtTraining,
 getSvtTrainingProgress:getSvtTrainingProgress,
 previewSvtTraining:previewSvtTraining,
 getHgTrainingTask:getHgTrainingTask,
 submitHgTraining:submitHgTraining,
 getHgTrainingProgress:getHgTrainingProgress,
 previewHgTraining:previewHgTraining,
 getFrTrainingTask:getFrTrainingTask,
 submitFrTraining:submitFrTraining,
 getFrTrainingProgress:getFrTrainingProgress,
 previewFrTraining:previewFrTraining,
 getPhysicsTrainingTask:getPhysicsTrainingTask,
 submitPhysicsTraining:submitPhysicsTraining,
 getPhysicsTrainingProgress:getPhysicsTrainingProgress,
 previewPhysicsTraining:previewPhysicsTraining,
 getSpanishDailyMissions:getSpanishDailyMissions,
 getMixedChallengePlan:getMixedChallengePlan,
 getSunday40Mission:getSunday40Mission,
 previewMixedChallenge:previewMixedChallenge,
 getSpanishEntTrainingTask:getSpanishEntTrainingTask,
 submitSpanishEntTraining:submitSpanishEntTraining,
 getSpanishEntTrainingProgress:getSpanishEntTrainingProgress,
 getMathTrainingTask:getMathTrainingTask,
 importMathPrivateQuiz:importMathPrivateQuiz,
 submitMathTraining:submitMathTraining,
 getMathTrainingProgress:getMathTrainingProgress,
 getParentReport:parentReport,
 submitTimExercise:submitExercise,
 retryTimSchoolHomework:(db,uid,payload)=>retrySchoolHomework(db,uid,payload,{resolveExercise,grade}),
 getTimSchoolHomeworkRetakes:(db,uid,payload)=>schoolHomeworkRetakeStatus(db,uid,payload,{resolveExercise}),
 setParentCorrectionRelease:releaseCorrection,
 getTimReleasedCorrections:releasedCorrections,
 getTimCourseContent:courseContent,
 getParentCourseContent:parentCourseContent,
 auditPublishedImport,
 getSpanishTrainingProgress:oldTrainingProgress
};
function spanishPublicSessions(content){
 const pack=content?.metadata?.spanishEnt;
 return (pack?.lessons||[]).map(doc=>({id:String(doc?.data?.id||''),date:String(pack.dates?.[doc?.data?.id]||'').slice(0,10)}))
 .filter(x=>/^10099~\d+$/.test(x.id)&&/^2026-\d{2}-\d{2}$/.test(x.date));
}
async function guestSpanishLessonPdfs(db,content,{id,section}={}){
 if(typeof id!=='string'||!/^10099~\d+$/.test(id))throw new ApiFault(400,'invalid-lesson');
 const pack=content?.metadata?.spanishEnt;
 const doc=pack?.lessons?.find(x=>String(x?.data?.id)===id);
 if(!doc)return [];
 const home=new Set();
 for(const key of ['toDoForTheLesson','toDoAfterTheLesson']){
  const raw=doc.data?.relationships?.[key]?.data||[];
  for(const link of Array.isArray(raw)?raw:[raw])if(link?.id)home.add(String(link.id));
 }
 const names=new Set((pack.index||[]).filter(info=>(info.rattache_a||[]).some(link=>
  (link.type==='cours'&&String(link.id)===id)||(link.type==='travail_associe'&&home.has(String(link.id)))))
  .map(info=>String(info.nom_dans_archive||'').split('/').pop()).filter(Boolean));
 if(!names.size)return [];
 const permittedFiles=await listGuestPdfs(db,{kind:'lesson',id:'ENTESP_2026'});
 return permittedFiles.filter(meta=>names.has(meta.fileName));
}
function guestCatalogueProjection(catalog){
  // Projection pédagogique uniquement : aucune métadonnée privée ni pièce jointe.
  const pick=(item,keys)=>Object.fromEntries(keys.filter(k=>Object.hasOwn(item,k)).map(k=>[k,item[k]]));
  const cleanLesson=l=>pick(l,['id','title','subject','chapter','date','blocks','help','replacesId','savedAt','topic','summary','objectif','kind','timEntBatch','audioPhrases','entId','sourceKind','examples','category','teacherOriginal']);
  const cleanExercise=e=>({...pick(e,['id','title','subject','lesson','category','kind','period','enabled','description','instructions','level','due','homeworkDue','homeworkBonus','realLessons','timEntBatch','publishedAt','questionBank','entHomeworkOriginal','replacesId','linkedHomework']),questions:(e.questions||[]).map(q=>pick(q,['q','prompt','question','text','statement','enonce','type','options','choices','figure','svg','diagramSvg','diagramAlt','subject','fr','translationFr']))});
  const hidden=new Set(['right','also','why','expected','answer','answers','answerkey','answerkeys','solution','solutions','correction','corrections','explanation','rubric','email','uid','userid','studentid','token','attachment','attachments','downloadurl','correct','iscorrect','correctanswer','correctindex','feedback','accepted','parts','answerparts']);
  const scrub=v=>Array.isArray(v)?v.map(scrub):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k])=>!hidden.has(k.toLowerCase())).map(([k,x])=>[k,scrub(x)])):v;
  const project=c=>scrub({lessons:c.lessons.map(cleanLesson),exercises:c.exercises.map(cleanExercise)});
  // Même calendrier pédagogique que Parent et Tim, sans exposer les autres
  // métadonnées, les documents privés, les résultats ni les corrigés d'exercices.
  const homeworkFields=['entId','id','subject','due','dueDate','dueDateTime','homeworkDue','title','label','content','description','instructions'];
  const publicHomeworks=list=>Array.isArray(list)?list.filter(h=>h&&typeof h==='object').map(h=>scrub(pick(h,homeworkFields))):[];
  const m=catalog.content.metadata||{};
  const calendar={
    timEntHomework:publicHomeworks(m.timEntHomework),
    entHomework:publicHomeworks(m.entHomework),
    spanishEnt:{homework:publicHomeworks(m.spanishEnt?.homework)},
    mathEnt:{homework:publicHomeworks(m.mathEnt?.homework)}
  };
  // Le lexique et les conjugaisons sont des références de cours, non des corrigés.
  const stringFields=(item,fields)=>Object.fromEntries(fields.filter(k=>typeof item?.[k]==='string').map(k=>[k,item[k]]));
  const vocab=(Array.isArray(catalog.content.vocab)?catalog.content.vocab:[]).filter(v=>typeof v?.es==='string'&&typeof v?.fr==='string').map(v=>stringFields(v,['es','fr','cat']));
  const verbs=(Array.isArray(catalog.content.verbs)?catalog.content.verbs:[]).filter(v=>typeof v?.verb==='string'&&typeof v?.fr==='string'&&Array.isArray(v.forms)&&v.forms.every(f=>typeof f==='string')).map(v=>({...stringFields(v,['verb','fr']),forms:v.forms.slice(),source:'Cours espagnol'}));
  const persons=(Array.isArray(catalog.content.persons)?catalog.content.persons:[]).filter(x=>typeof x==='string');
  const plan=mixedPlan(new Date());
  return {catalogueStale:catalog.catalogueStale===true,content:{...project(catalog.content),metadata:calendar,vocab,verbs,persons,spanishSessions:spanishPublicSessions(catalog.content)},additions:project(catalog.additions),mixedChallengePlan:scrub({...plan,exercises:plan.exercises.map(publicMixedMission)})};
}
async function auditPublishedImport(db,uid,payload){
 permitted(uid,'parent');
 const expected={lessons:payload?.lessons,exercises:payload?.exercises,homework:payload?.homework};
 for(const [kind,ids] of Object.entries(expected)){
  if(!Array.isArray(ids)||ids.length>150||new Set(ids).size!==ids.length||
     ids.some(id=>typeof id!=='string'||(kind==='homework'?id.length<1||id.length>100:!validId(id))))
    throw new ApiFault(400,'invalid-import-audit');
 }
 // Pour un lot quotidien, relire seulement les documents attendus.
 // Un audit historique volumineux conserve le parcours par collections.
 const total=expected.lessons.length+expected.exercises.length;
 let parent;
 if(total<=24){
  const main=await db.get('content/main');
  if(!main||!Array.isArray(main.lessons)||!Array.isArray(main.exercises))throw new ApiFault(503,'student-course-incomplete');
  const getExpected=async(kind)=> (await Promise.all(expected[kind].map(async id=>{
   const value=await db.get(kind+'/'+id);
   if(value){let row=value;if(typeof value.payloadJson==='string'){try{row=JSON.parse(value.payloadJson);}catch{throw new ApiFault(502,'corrupt-course-document');}}if(row?.id!==id)throw new ApiFault(502,'corrupt-course-document');return row;}
   return null;
  }))).filter(Boolean);
  const [lessons,exercises]=await Promise.all([getExpected('lessons'),getExpected('exercises')]);
  parent={content:main,additions:{lessons,exercises},additionsIncomplete:false};
 }else parent=await readCompleteCourse(db);
 const tim=sanitize(parent),invite=guestCatalogueProjection(tim);
 const inspect=c=>{
  const keys={
   lessons:new Set([...c.content.lessons,...c.additions.lessons].map(x=>x.id)),
   exercises:new Set([...c.content.exercises,...c.additions.exercises].map(x=>x.id)),
   homework:new Set((c.content.metadata?.timEntHomework||[]).map(x=>String(x.entId||x.id)))
  };
  return Object.fromEntries(Object.entries(expected).map(([k,ids])=>[k,{expected:ids.length,found:ids.filter(id=>keys[k].has(id)).length}]));
 };
 const roles={parent:inspect(parent),tim:inspect(tim),invite:inspect(invite)};
 const complete=Object.values(roles).every(role=>Object.values(role).every(x=>x.expected===x.found));
 return {complete,roles,mode:'fresh-server-projections-read-only'};
}
export async function handleRequest(request,env){
 const url=new URL(request.url);
 if(url.pathname==='/api/status'&&request.method==='GET')
  return respond({available:Boolean(env.FIREBASE_SERVICE_ACCOUNT),credentialFormatValid:serviceAccountConfigValid(env),credentialFormatVersion:'normalized-json-v1',platform:'cloudflare-pages',lessonTrainingXpPolicy:'7-5-0-v1',mixedChallengesVersion:'mixed-202611-v1',sunday40Version:'40-20261220-v1',sunday40Rollout:SUNDAY40_ROLLOUT,mixedDailyRollout:'2026-11-13-separate-ids',features:{parentResultAnimation:true,parentExercisePreview:true,mathParentPreview:true,frTraining:true,frParentPreview:true,frLessons:11,frExercises:22,hgTraining:true,hgParentPreview:true,hgLessons:9,hgExercises:18,svtTraining:true,svtParentPreview:true,svtLessons:7,svtExercises:14,physicsParentPreview:true,physicsEntInteractive:true,physicsEntOriginalTasks:2,mathEntInteractive:true,mathEntOriginalTasks:2,spanishParentPreview:true,mixedParentPreview:true}});
 if(url.pathname!=='/api/tim')return respond({error:'not-found'},404);
 try{
  if(request.method!=='POST')throw new ApiFault(405,'method-not-allowed');
  checkOrigin(request);
  if(Number(request.headers.get('Content-Length')||0)>105000)throw new ApiFault(413,'too-large');
  // Lecture publique strictement limitée aux énoncés des banques pédagogiques.
  if(!request.headers.get('Authorization')){
   const input=await request.json().catch(()=>null);
   if(input?.action==='guestSunday40Mission')return respond({data:getPublicSunday40(input.payload?.id)});
   if(input?.action==='guestEnglishFreePractice'){
    const task=englishFreePublicTask(input.payload?.id);
    if(!task)throw new ApiFault(404,'exercise-not-found');
    return respond({data:{task}});
   }
   if(input?.action==='guestPdfList')return respond({data:await listGuestPdfs(await firestore(env),input.payload??{})});
   if(input?.action==='guestPdfRead')return await readGuestPdf(await firestore(env),input.payload??{});
   if(input?.action==='guestSpanishLessonPdfs'){
    const db=await firestore(env);
    const catalog=await authenticatedTimCourse(TIM_UID,request,()=>courseContent(db,TIM_UID));
    return respond({data:await guestSpanishLessonPdfs(db,catalog.content,input.payload||{})});
   }
   if(input?.action==='guestCourseCatalog'){
    const catalog=await authenticatedTimCourse(TIM_UID,request,async()=>courseContent(await firestore(env),TIM_UID));
    const response=respond({data:guestCatalogueProjection(catalog)});
    response.headers.set('Cache-Control','no-store');
    return response;
   }
   if(input?.action!=='guestLessonQuestions')throw new ApiFault(403,'forbidden');
   const id=input.payload?.id;
   if(!validId(id))throw new ApiFault(400,'invalid-exercise');
   let task=buildSpanishTasks(id,SPANISH_COURSE);
   for(const [valid,read] of [[physicsTrainingId,physicsPublicTask],[englishTrainingId,englishPublicTask],[svtTrainingId,svtPublicTask],[hgTrainingId,hgPublicTask],[frTrainingId,frPublicTask],[spanishEntTrainingId,spanishEntPublicTask],[mathEntId,mathEntPublicTask],[physicsEntId,physicsEntPublicTask]]){
    if(valid(id)){task=read(id);break;}
   }
   if(!task&&mathId(id))task=await mathPublicTaskPrivate(env,id,await firestore(env));
   // Les deux fiches ENT de physique utilisent des champs, pas la banque QCM.
   if(physicsEntId(id)&&Array.isArray(task?.fields))task={id:task.id,title:task.title,questions:task.fields.map(f=>({prompt:f.label,type:'text'}))};
   if(!task||!Array.isArray(task.questions))throw new ApiFault(404,'exercise-not-found');
   const allowed=['q','prompt','question','text','statement','enonce','type','options','choices','figure','svg','diagramSvg','diagramAlt','subject'];
   const hidden=/^(right|also|why|expected|answer|answers|answerkeys?|solution|solutions|correction|corrections|explanation|rubric|correct|iscorrect|correctanswer|correctindex|feedback|accepted|parts|answerparts)$/i;
   const strip=v=>Array.isArray(v)?v.map(strip):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k])=>!hidden.test(k)).map(([k,x])=>[k,strip(x)])):v;
   return respond({data:{task:strip({id:task.id,title:task.title,questions:task.questions.map(q=>Object.fromEntries(allowed.filter(k=>Object.hasOwn(q,k)).map(k=>[k,q[k]])))})}});
  }
  const uid=await verifyFirebaseToken(request.headers.get('Authorization'));
  let data;
  try{data=await request.json();}catch{throw new ApiFault(400,'invalid-json');}
  if(!data||typeof data.action!=='string'||!ACTIONS[data.action])
   throw new ApiFault(400,'unknown-action');
  if(JSON.stringify(data).length>70000)throw new ApiFault(413,'too-large');
  // Le cache est accessible uniquement APRÈS vérification du jeton signé.
  // La lecture complète du catalogue Tim ne consomme pas Firestore à chaque ouverture.
  if(data.action==='getTimCourseContent'){
   const result=await authenticatedTimCourse(uid,request,async()=>{
    const db=await firestore(env);
    return courseContent(db,uid);
   });
   return respond({data:result});
  }
  if(data.action==='gradeEnglishFreePractice')return respond({data:await gradeEnglishFreePractice(null,uid,data.payload||{})});
  if(data.action==='getStudyPracticeCorrections')return respond({data:await getStudyPracticeCorrections(null,uid,data.payload||{})});
  const db=await firestore(env);
  const result=await ACTIONS[data.action](db,uid,data.payload||{},env);
  return respond({data:result});
 }catch(error){
  const {status,code}=faultMessage(error);
  // Never return upstream Google errors, secrets or student data.
  return respond({error:code},status);
 }
}
export const TESTABLE={previewParentExercise,previewMathTraining,retrySchoolHomework,schoolHomeworkRetakeStatus,correctThalesNov16Question9,correctSaturdayFullCredit,reviseSaturday20261114,correctMathNov12Question10,getFirestoreReadDiagnostics,getEnglishTrainingTask,submitEnglishTraining,getEnglishTrainingProgress,previewEnglishTraining,getSvtTrainingTask,submitSvtTraining,getSvtTrainingProgress,previewSvtTraining,getHgTrainingTask,submitHgTraining,getHgTrainingProgress,previewHgTraining,getFrTrainingTask,submitFrTraining,getFrTrainingProgress,previewFrTraining,previewSpanishEntTraining,getMathEntTask,submitMathEntTask,previewMathEntTask,getMathEntProgress,getPhysicsEntTask,submitPhysicsEntTask,previewPhysicsEntTask,getPhysicsEntProgress,previewPhysicsTraining,getPhysicsTrainingTask,submitPhysicsTraining,getPhysicsTrainingProgress,sanitize,resolveExercise,submitExercise,getSpanishDailyMissions,getMixedChallengePlan,getSunday40Mission,previewMixedChallenge,courseContent,parentCourseContent,spanishPublicSessions,guestSpanishLessonPdfs,parentReport,releaseCorrection,releasedCorrections,oldTrainingProgress,getMathTrainingTask,submitMathTraining,getMathTrainingProgress,importMathPrivateQuiz,getSpanishEntTrainingTask,submitSpanishEntTraining,getSpanishEntTrainingProgress};
