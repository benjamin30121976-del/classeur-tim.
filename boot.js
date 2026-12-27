import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,signOut} from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js';
import {getFirestore,doc,getDoc,setDoc,deleteDoc,collection,getDocs,query,where,serverTimestamp,runTransaction} from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js';
import {getFunctions,httpsCallable} from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-functions.js';
import {initializeAppCheck,ReCaptchaV3Provider} from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-app-check.js';
import {makeAttachmentBridge} from './attachments.js';
import {assembleCourse,browserCourseOptions} from './course-catalog.mjs?v=catalogue-commun-v3-20261214-sun40-v1';
import {setupMissions,isMissionId} from './missions-v18.mjs?v=defis-vacances-20261226';

// Only the two existing Firebase Authentication users are authorized.
// Security does NOT rely on these frontend constants: Firestore Rules enforce them.
const TIM_UID='uqZI3Up97YWzKvWhssWQidn4TJO2';
const PARENT_UID='BPEuNAhHVyX8ewQ2I54s56m11vj1';
const access=document.getElementById('access');
const status=document.getElementById('access-status');
const form=document.getElementById('login-form');
const button=document.getElementById('login-button');
let auth,db,functionsApi,activeUser,appLoaded=false,unsubscribe=null;
let sessionOpening=null;
// Le suivi espagnol peut réutiliser UNE FOIS les lectures faites à l'ouverture.
// Jamais de cache persistant des notes, des tentatives ou des corrections.
let nextSpanishProgressSnapshot=null;
/* Firebase Spark alternative: signed Firebase Auth token over a same-origin
   Cloudflare Pages route. The old callable remains a fallback until configured.
   Never retry an uncertain submission through another provider. */
let workerReady=null;
async function cloudflareReady(){
 if(workerReady!==null)return workerReady;
 try{
  const response=await fetch('/api/status',{cache:'no-store'});
  if(!response.ok)return false;
  const json=await response.json();
  if(json.platform==='cloudflare-pages'&&json.available===true){workerReady=true;return true;}
  return false;
 }catch{return false;}
}
async function protectedCall(name,data={}){
 if(window.__TIM_READONLY_FALLBACK&&activeUser?.uid===TIM_UID&&!/^(get|familySpanishLegacyTask$)/.test(name))throw Error('Lecture seule : validation indisponible.');
 // Les catalogues sont toujours servis par la route Cloudflare actuelle.
 const catalogueCall=name==='getTimCourseContent'||name==='getParentCourseContent'||name==='gradeEnglishFreePractice'||name==='auditPublishedImport'||name==='getStudyPracticeCorrections'||name==='getFirestoreReadDiagnostics';
 if(!catalogueCall&&!await cloudflareReady())return httpsCallable(functionsApi,name)(data);
 if(!activeUser)throw Error('Compte Firebase non connecté.');
 const token=await activeUser.getIdToken();
 const response=await fetch('/api/tim',{
  method:'POST',
  headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},
  cache:'no-store',body:JSON.stringify({action:name,payload:data})
 });
 let result;
 try{result=await response.json();}catch{throw Error('Réponse sécurisée Cloudflare invalide.');}
 if(!response.ok){
  const code=typeof result.error==='string'?result.error:'server-error';
  const error=new Error('Service de validation : '+code+'.');
  error.code='functions/'+code;
  throw error;
 }
 if(!result||typeof result!=='object'||!('data'in result))throw Error('Réponse Cloudflare incomplète.');
 return result;
}
const cloudCallable=name=>data=>protectedCall(name,data);

// Toujours proposer les trois espaces à chaque ouverture et reconnexion.
let selectedRole=null;
const roleChoices=document.querySelector('.role-choices');
const roleLabel=document.getElementById('selected-role-label');
roleChoices.hidden=false;
form.hidden=true;
try{localStorage.removeItem('tim-classeur-role-v1');}catch(_){}
function chooseRole(role){
 selectedRole=role;
 roleChoices.hidden=true;form.hidden=false;
 roleLabel.textContent=role==='tim'?'Connexion de Tim':'Connexion du parent';
 document.getElementById('login-email').focus();
 if(auth?.currentUser){
  const expected=role==='tim'?TIM_UID:PARENT_UID;
  if(auth.currentUser.uid===expected){startSession(auth.currentUser);}
  else {signOut(auth).catch(()=>message('Impossible de changer de compte.'));}
 }
}
document.getElementById('tim-enter').addEventListener('click',()=>chooseRole('tim'));
document.getElementById('parent-enter').addEventListener('click',()=>chooseRole('parent'));
document.getElementById('role-back').addEventListener('click',()=>{selectedRole=null;form.hidden=true;roleChoices.hidden=false;});

const message=(msg,good=false)=>{status.textContent=msg;status.classList.toggle('good',good);};
// Ne jamais ouvrir un faux compte Tim à partir du catalogue Invité quand
// les cours privés ne sont pas entièrement chargés. Aucun contenu ni XP
// n'est perdu : on reste sur la connexion, avec un nouvel essai explicite.
const TIM_CATALOGUE_KEY='tim-complete-catalogue-v2';
function isCompleteTimCatalogue(payload){
 return !!payload&&payload.additionsIncomplete!==true&&Array.isArray(payload.content?.lessons)&&
 Array.isArray(payload.content?.exercises)&&Array.isArray(payload.additions?.lessons)&&Array.isArray(payload.additions?.exercises);
}
function saveTimCatalogue(payload){
 if(activeUser?.uid!==TIM_UID||!isCompleteTimCatalogue(payload)||payload.catalogueStale===true)return;
 // Copie limitée à l'onglet authentifié. Aucun historique, note, XP ni jeton ajouté.
 try{sessionStorage.setItem(TIM_CATALOGUE_KEY,JSON.stringify({content:payload.content,additions:payload.additions,additionsIncomplete:false}));}catch{}
}
function readTimCatalogue(){
 if(activeUser?.uid!==TIM_UID)return null;
 try{const saved=JSON.parse(sessionStorage.getItem(TIM_CATALOGUE_KEY)||'null');return isCompleteTimCatalogue(saved)?saved:null;}catch{return null;}
}
function showTimCourseUnavailable(error){
 window.__TIM_READONLY_FALLBACK=false;
 window.__TIM_ADDONS_INCOMPLETE=true;
 window.__TIM_DATA=null;
 const id='tim-course-unavailable';
 let box=document.getElementById(id);
 if(!box){box=document.createElement('section');box.id=id;box.setAttribute('role','alert');
   box.style.cssText='max-width:480px;margin:16px auto;padding:20px;border:2px solid #f0ba59;border-radius:16px;background:#27334b;color:#fff;line-height:1.6;text-align:left';
   const title=document.createElement('h2');title.textContent='Cours momentanément indisponibles';
   const detail=document.createElement('p');
   detail.textContent='La connexion de Tim fonctionne, mais le serveur scolaire ne livre pas encore tous les cours et exercices. Rien ne sera remplacé par un contenu incomplet. Aucune tentative ni note n’est modifiée.';
   detail.style.color='#f0f6ff';detail.style.fontSize='15px';
   const retry=document.createElement('button');retry.type='button';
   retry.textContent='Réessayer de charger mes cours';
   retry.style.cssText='background:#ffe08e;color:#172638;border:0;border-radius:12px;padding:14px 18px;font-size:16px;font-weight:800;width:100%;cursor:pointer';
   retry.addEventListener('click',async()=>{
    if(retry.disabled)return;
    retry.disabled=true;retry.textContent='Vérification des cours complets…';
    try{if(activeUser?.uid===TIM_UID)await startSession(activeUser);}
    finally{retry.disabled=false;retry.textContent='Réessayer de charger mes cours';}
   });
   const back=document.createElement('button');back.type='button';back.textContent='Retour au choix des comptes';
   back.style.cssText='display:block;width:100%;margin-top:12px;padding:12px;border:1px solid #aebfe0;border-radius:10px;background:transparent;color:#fff';
   back.onclick=async()=>{selectedRole=null;box.remove();form.hidden=true;roleChoices.hidden=false;await signOut(auth).catch(()=>{});message('Choisis Invité, Tim ou Parent.',true);};
   box.append(title,detail,retry,back);access.append(box);
 }
 form.hidden=true;
 access.hidden=false;
 const code=String(error?.code||'').replace(/^functions\//,'');
 message(code&&/^[a-z0-9-]{1,60}$/.test(code)?'Catalogue indisponible ('+code+').':'Catalogue momentanément indisponible.');
}
// Firestore Standard does not accept an array directly inside another array.
// Wrap only those inner arrays as a map; restore them after reading the document.
// This preserves the original lessons, bilingual tables, timeline and exercises.
const NESTED_ARRAY_TAG='__tim_nested_array_v1';
function encodeForFirestore(value,insideArray=false){
 if(Array.isArray(value)){
  const entries=value.map(item=>encodeForFirestore(item,true));
  return insideArray?{[NESTED_ARRAY_TAG]:entries}:entries;
 }
 if(value && typeof value==='object'){
  return Object.fromEntries(Object.entries(value).map(([key,v])=>[key,encodeForFirestore(v,false)]));
 }
 return value;
}
function decodeFromFirestore(value){
 if(Array.isArray(value))return value.map(decodeFromFirestore);
 if(value && typeof value==='object'){
  if(Object.keys(value).length===1 && Array.isArray(value[NESTED_ARRAY_TAG])){
   return value[NESTED_ARRAY_TAG].map(decodeFromFirestore);
  }
  return Object.fromEntries(Object.entries(value).map(([key,v])=>[key,decodeFromFirestore(v)]));
 }
 return value;
}
function norm(s){return String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[¿?¡!.,;:]/g,'').replace(/\s+/g,' ').trim();}
function analyseLettre(value){
 const s=norm(value);
 const checks=[
  ['une salutation', /\b(hola|querido|querida|buenos dias|buenas tardes)\b/.test(s)],
  ['une présentation', /\b(me llamo|soy|mi nombre es)\b/.test(s)],
  ['un âge avec « tengo … años »', /\btengo\s+([a-z0-9 ]{1,20})\s+anos\b/.test(s)],
  ['une ville', /\b(vivo en|soy de|mi ciudad es)\b/.test(s)],
  ['un goût', /\b(me gusta|me gustan|me encanta|me encantan)\b/.test(s)],
  ['une question', /[?¿]/.test(value)],
  ['une formule de fin', /\b(adios|hasta pronto|hasta luego|un beso|un abrazo|saludos|nos vemos)\b/.test(s)]
 ];
 const missing=checks.filter(x=>!x[1]).map(x=>x[0]);
 return {correct:missing.length===0, points:checks.length-missing.length,maxPoints:checks.length, expected:'Hola, me llamo Ana. Tengo quince años. Vivo en Nimes. Me gusta el deporte. ¿Y a ti? Hasta pronto.',
  explanation:'Contrôle automatique de structure : '+(missing.length?'éléments manquants : '+missing.join(', ')+'.':'les sept éléments demandés sont présents.')+' La qualité grammaticale d’une lettre libre ne peut pas être garantie par cette vérification.'};
}
function result(ex,values,submittedAt,policyVersion){
 const answers=ex.questions.map((q,i)=>{
  const response=String(values[i]??'');
  const letter=q.type==='free'&&(ex.id==='E08'||q.rubric==='letter')?analyseLettre(response):null;
  const correct=letter?letter.correct:q.type==='free'?null:q.type==='mc'?String(q.right)===response:[q.right,...(q.also||[])].some(x=>norm(x)===norm(response));
  return {question:q.q,response,correct,expected:letter?letter.expected:q.type==='mc'?q.options[q.right]:q.right,skill:q.skill,points:letter?.points,maxPoints:letter?.maxPoints,explanation:letter?letter.explanation:q.why};
 });
 const graded=answers.filter(x=>x.correct!==null);
 return {id:ex.id,date:submittedAt?.toDate?.().toISOString()||new Date().toISOString(),title:ex.title,lesson:ex.lesson,
   score:graded.reduce((n,x)=>n+(typeof x.points==='number'?x.points:(x.correct?1:0)),0),total:graded.reduce((n,x)=>n+(typeof x.maxPoints==='number'?x.maxPoints:1),0),needsReview:graded.length===0,answers,policyVersion:policyVersion||0};
}
async function parentOpenStep(name, read, limit=12000){
 let timer;
 try{
  return await Promise.race([Promise.resolve().then(read),new Promise((_,reject)=>{
   timer=setTimeout(()=>reject(new Error(name+' : le serveur ne répond pas.')),limit);
  })]);
 }finally{clearTimeout(timer);}
}
async function loadCourseAdditions(){
 const [lessons,exercises]=await Promise.all([getDocs(collection(db,'lessons')),getDocs(collection(db,'exercises'))]);
 const read=snapshot=>snapshot.docs.flatMap(d=>{
  const raw=d.data();
  try{
   const item=raw.payloadJson?JSON.parse(raw.payloadJson):decodeFromFirestore(raw);
   return item?.id===d.id?[item]:[];
  }catch{return [];}
 });
 return {lessons:read(lessons),exercises:read(exercises)};
}
async function publishCoursePack(pack){
 if(activeUser?.uid!==PARENT_UID)throw Error('Réservé au parent.');
 const entries=[...(pack.lessons||[]).map(v=>['lessons',v]),...(pack.exercises||[]).map(v=>['exercises',v])];
 if(!entries.length || entries.length>120)throw Error('Ajouter entre 1 et 120 contenus par lot.');
 const seen=new Set();
 const ids=new Set(window.__TIM_DATA.lessons.concat(window.__TIM_DATA.exercises).map(x=>x.id));
 for(const [type,v] of entries){
  if(!v||typeof v.id!=='string'||!/^[A-Za-z][A-Za-z0-9_-]{1,35}$/.test(v.id)||typeof v.title!=='string'||!v.title.trim()||v.title.length>200)throw Error('Identifiant ou titre incorrect.');
  if(ids.has(v.id)||seen.has(v.id))throw Error('Le contenu '+v.id+' existe déjà. Aucun écrasement autorisé.');
  if(type==='lessons'&&(!Array.isArray(v.blocks)||!v.help))throw Error('Structure de leçon invalide : '+v.id);
  if(type==='exercises'&&(!Array.isArray(v.questions)||v.questions.length<1||v.questions.length>(['bonus-day','weekly','sunday','school'].includes(v.kind)?20:15)||v.questions.some(q=>!['mc','text','free'].includes(q.type)||!q.q||q.right===undefined||(q.type==='free'&&q.rubric!=='letter'))))throw Error('Questions invalides : '+v.id);
  if(type==='exercises'&&!['school','bonus','training','challenge'].includes(v.category))throw Error('Catégorie exercice invalide : '+v.id+'.');
  // Autoriser le barème déjà validé des entraînements de leçon, sans le confondre avec les bonus historiques.
  if(type==='exercises'&&v.category==='training'&&(v.kind!=='training'||v.questions.length!==10||v.homeworkBonus===true))throw Error('Entraînement de leçon : 10 questions, type training et aucun marqueur bonus requis : '+v.id);
  // Devoir exact de l'ENT : réponses cachées jusqu'après le jour d'échéance.
  // Un questionnaire de révision ne peut jamais être présenté comme l'original du professeur.
  if(type==='exercises'&&v.category==='school'&&v.timEntBatch===true&&
     (v.kind!=='school'||v.entHomeworkOriginal!==true||v.homeworkBonus===true||
      !Array.isArray(v.linkedHomework)||!v.linkedHomework.length||
      !/^(?:20\d{2})-\d{2}-\d{2}$/.test(String(v.homeworkDue||''))||
      !v.questions.every(q=>['mc','text'].includes(q.type)&&
       String(q.why||'').trim().length>=30)))
    throw Error('Devoir scolaire original : corrigé, provenance et échéance obligatoires : '+v.id);
  // Bonus devoirs : éligibles au barème training uniquement avec le marqueur explicite et le lien ENT.
  if(type==='exercises'&&v.homeworkBonus===true&&(v.category!=='bonus'||v.questions.length!==10||!Array.isArray(v.linkedHomework)||!v.linkedHomework.length||!/^(?:20\d{2})-\d{2}-\d{2}$/.test(String(v.homeworkDue||''))))throw Error('Bonus devoirs : catégorie bonus, dix questions et devoir ENT daté obligatoires : '+v.id);
  if(type==='exercises'&&v.kind==='bonus-day'&&(
   v.category!=='bonus'||v.questions.length<10||
   v.questions.some(q=>!['mc','text'].includes(q.type)||typeof q.why!=='string'||!q.why.trim()||
    (q.type==='mc'&&(!Array.isArray(q.options)||q.options.length!==4||!Number.isInteger(Number(q.right))||Number(q.right)<0||Number(q.right)>3)))
  ))throw Error('Défi bonus : 10 à 20 questions avec bonne réponse et explication pour chacune.');
  if(type==='exercises'&&['daily','weekly','sunday'].includes(v.kind)&&v.timEntBatch===true){
    const expected=v.kind==='daily'?10:20;
    if(v.category!=='challenge'||v.questions.length!==expected||
       !/^(?:20\d{2})-\d{2}-\d{2}$/.test(String(v.period||''))||
       !Array.isArray(v.realLessons)||!v.realLessons.length||
       new Set(v.questions.map(q=>String(q.subject||''))).size<2)
      throw Error('Défi ENT incomplet ou sans calendrier : '+v.id);
    for(const [index,q] of v.questions.entries()){
      if(!['text','mc'].includes(q.type)||!String(q.why||'').trim()||
         String(q.why).trim().length<30||!String(q.q||'').trim()||
         (q.type==='mc'&&(!Array.isArray(q.options)||q.options.length!==4||
           !Number.isInteger(q.right)||q.right<0||q.right>3))||
         (q.type==='text'&&!String(q.right||'').trim()))
        throw Error('Correction absente dans le défi '+v.id+' Q'+(index+1));
    }
  }
  if(type==='exercises'&&(v.kind==='training'||v.homeworkBonus===true)){
    if(v.questions.length!==10)throw Error('Dix questions obligatoires : '+v.id);
    for(const [index,q] of v.questions.entries()){
      if(!String(q.why||'').trim()||String(q.why).trim().length<30)
        throw Error('Correction pédagogique insuffisante : '+v.id+' Q'+(index+1));
      if(q.type==='mc'&&(!Array.isArray(q.options)||q.options.length!==4||
          new Set(q.options.map(x=>String(x).trim().toLowerCase())).size!==4||
          !Number.isInteger(q.right)||q.right<0||q.right>3))
        throw Error('QCM invalide ou sans bonne réponse : '+v.id+' Q'+(index+1));
      if(q.type==='text'&&!String(q.right||'').trim())
        throw Error('Réponse écrite manquante : '+v.id+' Q'+(index+1));
    }
  }
  seen.add(v.id);
 }
 const supportedLessons=new Set([...window.__TIM_DATA.lessons.map(x=>x.id),...(pack.lessons||[]).map(x=>x.id)]);
 for(const ex of pack.exercises||[]){
  // Un défi bonus de remédiation peut n'avoir aucune leçon correspondante.
  // Aucun identifiant fictif n'est créé pour pouvoir le publier.
  const bonusWithoutLesson=ex.kind==='bonus-day'&&!ex.lesson;
  if(!bonusWithoutLesson&&!supportedLessons.has(ex.lesson)&&!(ex.kind==='bonus-day'&&['ENT-EQUATIONS','ENT-FACTORISATION'].includes(ex.lesson)))
   throw Error('Leçon associée introuvable : '+ex.lesson);
 }
 // Le cache de l'écran peut dater d'avant un import partiel.
 // Comparer dans la transaction avant toute écriture, sans écraser un contenu modifié.
 const ordered=(_,value)=>value&&typeof value==='object'&&!Array.isArray(value)
  ?Object.fromEntries(Object.keys(value).sort().map(k=>[k,value[k]])):value;
 const comparable=({publishedAt,...rest})=>JSON.stringify(rest,ordered);
 return runTransaction(db,async tx=>{
  const refs=entries.map(([type,v])=>doc(db,type,v.id));
  const pending=[];
  for(const [i,[type,v]] of entries.entries()){
   const snap=await tx.get(refs[i]);
   if(!snap.exists()){pending.push(i);continue;}
   const raw=snap.data();
   let stored;
   try{stored=raw.payloadJson?JSON.parse(raw.payloadJson):decodeFromFirestore(raw);}catch{}
   if(v.timEntBatch!==true||stored?.id!==v.id||comparable(stored)!==comparable(v))
    throw Error('Contenu déjà enregistré différent ou illisible ('+type+' / '+v.id+'). Aucun écrasement.');
  }
  const publishedAt=new Date().toISOString();
  for(const i of pending){
   const v=entries[i][1];
   tx.set(refs[i],{id:v.id,title:v.title,payloadJson:JSON.stringify({...v,publishedAt})});
  }
  return pending.length;
 });
}


// V16 : le parent peut corriger un cours existant sans republier Netlify.
// Les blocs, identifiants et références d'exercices ne sont pas réinitialisés.
// Publication des échéances ENT dans le calendrier déjà lu par « À venir ».
// Jamais d'écriture dans les tentatives, XP ou copies de Tim.
async function publishEntHomeworks(homework){
 if(activeUser?.uid!==PARENT_UID)throw Error('Compte Parent requis.');
 if(!Array.isArray(homework)||homework.length>150)throw Error('Lot de devoirs ENT invalide.');
 const subjects=new Set(['Espagnol','Mathématiques','Physique-chimie',
  'Anglais','SVT','Histoire-géographie','Français']);
 // A rescheduled assignment must identify the exact date it supersedes.
 const shifts=new Map();
 for(const h of homework){
  if(!h?.previousDue)continue;
  const from=String(h.previousDue),to=String(h.due);
  for(const date of [from,to]){
   if(!/^20\d\d-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date))||
      new Date(date).toISOString().slice(0,10)!==date)throw Error('Date de report ENT invalide.');
  }
  if(homework.filter(x=>String(x?.entId)===String(h.entId)).length!==1)
   throw Error('Report ENT ambigu.');
  shifts.set(String(h.entId),from);
 }
 const normalized=homework.map(h=>{
  if(!h||!String(h.entId||'').trim()||!subjects.has(h.subject)||
     !/^(?:20\d\d)-\d\d-\d\d$/.test(String(h.due||''))||
     !String(h.title||'').trim()||String(h.title).length>200)
    throw Error('Devoir ENT invalide ou sans échéance.');
  return {entId:String(h.entId),id:String(h.entId),subject:h.subject,
   due:h.due,title:String(h.title),content:String(h.content||'').slice(0,2500),
   attachments:(h.attachments||[]).map(x=>String(x)).slice(0,30)};
 });
 if(!normalized.length)return 0;
 for(const h of normalized){
  if(shifts.has(h.entId)&&!window.confirm('Confirmer la date du devoir de '+h.subject+' « '+h.title+' » ?\n'+shifts.get(h.entId).split('-').reverse().join('/')+' → '+h.due.split('-').reverse().join('/')+'\nSeule la date du devoir existant sera modifiée.'))
   throw Error('Report annulé par le parent.');
 }
 const ref=doc(db,'content','main');
 const changed=await runTransaction(db,async tx=>{
  const snap=await tx.get(ref);
  if(!snap.exists())throw Error('Classeur principal introuvable.');
  const old=decodeFromFirestore(snap.data());
  const metadata={...(old.metadata||{})};
  const previous=Array.isArray(metadata.timEntHomework)?metadata.timEntHomework:[];
  const known=new Map(previous.map(x=>[String(x.entId||x.id),x]));
  let count=0;
  for(const h of normalized){
   const prior=known.get(h.entId);
   if(prior){
    if(shifts.has(h.entId)&&prior.subject===h.subject){
     if(prior.due===h.due)continue;
     if(prior.due===shifts.get(h.entId)){
      known.set(h.entId,{...prior,due:h.due});count++;continue;
     }
    }
    if(prior.due!==h.due||prior.title!==h.title||prior.subject!==h.subject)
     throw Error('Devoir ENT modifié : contrôler avant mise à jour '+h.entId);
    continue;
   }
   known.set(h.entId,h);count++;
  }
  if(!count)return 0;
  metadata.timEntHomework=[...known.values()].sort((a,b)=>a.due.localeCompare(b.due));
  const updated={...old,metadata};
  const bytes=new TextEncoder().encode(JSON.stringify(updated)).length;
  if(bytes>850000)throw Error('Calendrier ENT trop volumineux : lot non publié.');
  tx.set(ref,encodeForFirestore(updated));
  return count;
 });
 return changed;
}

async function saveEditableLesson(lesson){
 if(activeUser?.uid!==PARENT_UID)throw Error('Réservé au parent.');
 if(!lesson||typeof lesson.id!=='string'||!/^[A-Za-z][A-Za-z0-9_-]{1,35}$/.test(lesson.id))throw Error('Référence de cours invalide.');
 if(typeof lesson.title!=='string'||!lesson.title.trim()||lesson.title.length>200||!Array.isArray(lesson.blocks)||lesson.blocks.length>120)throw Error('Titre ou contenu de cours invalide.');
 if(typeof lesson.subject!=='string'||!lesson.subject.trim()||typeof lesson.chapter!=='string'||!lesson.chapter.trim())throw Error('Matière ou chapitre manquant.');
 const original=window.__TIM_DATA.lessons.find(l=>l.id===lesson.id);
 if(lesson.blocks.some(b=>!['note','bullets','table','svg','figure'].includes(b.kind)))throw Error('Bloc de cours non reconnu.');
 if(lesson.blocks.some(b=>b.kind==='svg'&&!window.TIM_LESSON_EDITOR?.safeSvg?.(b.svg)))throw Error('Schéma SVG invalide.');
 if(lesson.blocks.some(b=>b.kind==='figure'&&!/^[A-Za-z0-9]{12,35}$/.test(b.attachmentId||'')))throw Error('Une figure attend encore son fichier image.');
 const publishedAt=original?(original.publishedAt||original.date||'cours-historique'):(lesson.publishedAt||new Date().toISOString());
 const newLesson=!original;
 // Une édition de cours crée une RÉVISION. Cela ne requiert jamais de modifier
 // une leçon ou un résultat existant dans Firebase et ne demande aucune règle UPDATE.
 const savedId=newLesson?lesson.id:'R'+Date.now().toString(36)+Math.random().toString(36).slice(2,9);
 const value={...lesson,id:savedId,publishedAt,savedAt:new Date().toISOString()};
 delete value.revisionId;
 if(!newLesson)value.replacesId=lesson.id;
 else delete value.replacesId;
 const json=JSON.stringify(value);
 if(json.length>650000)throw Error('Cours trop volumineux pour Firestore ; utilise des figures en pièces jointes.');
 const ref=doc(db,'lessons',savedId);
 try{await setDoc(ref,{id:savedId,title:value.title,payloadJson:json});}
 catch(e){if(e.code==='permission-denied'||/permission/i.test(e.message||''))throw Error('Création de cours bloquée par les règles Firestore. Il faut vérifier les autorisations existantes de la collection « lessons ».');throw e;}
 return lesson.id;
}

// Import ENT ESPAGNOL : source conservée dans content/main (Firebase privé).
// Ne modifie aucune autre matière ni les résultats de Tim.
async function saveSpanishEnt(pack,binaries,progress=()=>{}){
 if(activeUser?.uid!==PARENT_UID)throw Error('Import réservé au compte Parent.');
 const ent=window.TIM_SPANISH_ENT_EXACT;
 if(!ent||!Array.isArray(binaries))throw Error('Lecteur ENT indisponible.');
 const counts=ent.validate(pack);
 if(!pack.report||pack.report.matiere!=='ESPAGNOL LV2')throw Error('Origine ESPAGNOL LV2 non confirmée.');
 if(binaries.length!==counts.pdfs||binaries.some(b=>!pack.index.some(i=>String(i.id)===b.id)))throw Error('PDF originaux incomplets.');
 const attach=makeAttachmentBridge(db,()=>activeUser,PARENT_UID,TIM_UID);
 // Tester les permissions AVANT toute modification.
 let old=await attach.list('lesson',ent.TAG);
 const added=[];
 let stage='contrôle des droits Firebase';
 try{
  for(let i=0;i<binaries.length;i++){
   const b=binaries[i];
   const digest=await crypto.subtle.digest('SHA-256',await b.blob.arrayBuffer());
   const hash=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
   const oldMatch=old.find(x=>x.fileName===b.filename&&x.sha256===hash);
   if(oldMatch){progress('PDF déjà présent et identique : '+(i+1)+'/'+binaries.length);continue;}
   stage='enregistrement PDF '+(i+1)+'/'+binaries.length+' dans attachment_chunks / attachments';
   progress('Stockage sécurisé du PDF '+(i+1)+'/'+binaries.length+'…');
   const id=await attach.upload('lesson',ent.TAG,b.blob,b.filename);
   old=await attach.list('lesson',ent.TAG);
   const meta=old.find(x=>x.id===id);
   if(!meta||meta.sha256!==hash)throw Error('Contrôle du PDF échoué : '+b.filename);
   added.push(meta);
  }
  // Vérifier tous les fichiers AVANT de remplacer le cours dans Firebase.
  for(const b of binaries){
   const digest=await crypto.subtle.digest('SHA-256',await b.blob.arrayBuffer());
   const hash=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
   if(!old.some(x=>x.fileName===b.filename&&x.sha256===hash))throw Error('PDF manquant après copie : '+b.filename);
  }
  stage='sauvegarde puis mise à jour des cours dans content/main';
  progress('9 fichiers vérifiés : mise à jour privée du classeur espagnol…');
  const mainRef=doc(db,'content','main'),snap=await getDoc(mainRef);
  if(!snap.exists())throw Error('Classeur Firebase principal introuvable.');
  const previous=decodeFromFirestore(snap.data());
  if(!Array.isArray(previous.lessons)||!Array.isArray(previous.exercises))throw Error('Structure Firebase inattendue.');
  // Les règles Firestore publiées n'autorisent que les champs existants de content/main.
  // On conserve intégralement les anciennes données (dont les notes et exercices)
  // et on stocke l'ENT sous le champ deja autorise « metadata ».
  // Le filtre d'affichage isole uniquement l'espagnol original sans destruction.
  // Si le nouvel export correspond encore aux memes cours/devoirs,
  // ne pas perdre les traductions francaises deja sauvegardees.
  let keptTranslations=null;
  const oldTranslations=previous.metadata?.spanishEnt?.translations;
  if(oldTranslations&&ent.validateTranslations){
   try{
    await ent.validateTranslations(pack,{
     schema:oldTranslations.schema,language:oldTranslations.language,
     courses:oldTranslations.courses,homework:oldTranslations.homework
    });
    keptTranslations=oldTranslations;
   }catch{keptTranslations=null;}
  }
  const next={
   ...previous,
   metadata:{
    ...(previous.metadata && typeof previous.metadata==='object' && !Array.isArray(previous.metadata) ? previous.metadata : {}),
    spanishEnt:{
     lessons:pack.lessons,homework:pack.homework,dates:pack.dates,index:pack.index,
     collectedAt:pack.report.date_collecte||new Date().toISOString(),
     source:'ENT Skolengo — données originales Termux',version:2,
     ...(keptTranslations?{translations:keptTranslations}:{})
    }
   }
  };
  const bytes=new TextEncoder().encode(JSON.stringify(next)).length;
  if(bytes>850000)throw Error('Classeur trop volumineux pour Firebase ('+bytes+' octets). Aucune leçon modifiée.');
  await setDoc(mainRef,encodeForFirestore(next));
  const confirmed=decodeFromFirestore((await getDoc(mainRef)).data());
  if(!confirmed?.metadata?.spanishEnt||confirmed.metadata.spanishEnt.lessons.length!==counts.lessons||confirmed.metadata.spanishEnt.homework.length!==counts.homework||confirmed.metadata.spanishEnt.index.length!==counts.pdfs)
   throw Error('Vérification après enregistrement impossible. Vérifier le contenu Parent.');
  progress('Import ENT terminé : '+counts.lessons+' cours, '+counts.homework+' devoirs, '+counts.pdfs+' PDF.');
  return true;
 }catch(error){
  // Ne jamais retirer des fichiers antérieurs : uniquement les nouveaux fichiers
  // de CET essai, si la publication principale n'a pas été confirmée.
  // Aucune suppression automatique : les éventuels fichiers sans rattachement
  // seront conservés dans l'espace privé pour éviter toute perte.
  if(/permission|autorisation|access denied/i.test(String(error?.message||''))){
   throw new Error('Accès refusé pendant '+stage+'. Les règles actuelles ne permettent pas cette écriture ; aucune règle n’a été modifiée.');
  }
  throw new Error(stage+' : '+String(error?.message||error));
 }
}

// Traductions francaises : enregistrement prive dans le meme document Firebase.
// Les textes ENT et les anciennes notes ne sont jamais modifies.
async function saveSpanishTranslations(translations){
 if(activeUser?.uid!==PARENT_UID)throw Error('La traduction doit être installée depuis le compte Parent.');
 const ent=window.TIM_SPANISH_ENT_EXACT;
 if(!ent?.validateTranslations)throw Error('Le module de traduction n’est pas chargé.');
 const ref=doc(db,'content','main');
 const snap=await getDoc(ref);
 if(!snap.exists())throw Error('Le classeur principal est introuvable.');
 const old=decodeFromFirestore(snap.data());
 const original=old.metadata?.spanishEnt;
 if(!original)throw Error('Il faut d’abord installer les cours ENT dans la matière espagnole.');
 const counts=await ent.validateTranslations(original,translations);
 // Vérifier que les traductions de fiches correspondent à des PDF effectivement présents,
 // en comparant les empreintes enregistrées ; sans lecture ni publication de leurs octets.
 if(translations.attachments){
   const files=await makeAttachmentBridge(db,()=>activeUser,PARENT_UID,TIM_UID).list('lesson',ent.TAG);
   for(const item of original.index){
    const translated=translations.attachments[String(item.id)];
    const filename=String(item.nom_dans_archive||'').split('/').pop();
    const matching=files.find(m=>m.fileName===filename);
    if(matching&&matching.sha256!==translated.sha256)
     throw Error('La fiche '+item.nom_ENT+' ne correspond pas au PDF original attendu.');
   }
 }
 const compact={
  schema:translations.schema,language:'fr',
  notice:'Traduction pédagogique non officielle ; les textes et PDF ENT restent inchangés.',
  courses:translations.courses,homework:translations.homework,
  ...(translations.attachments?{attachments:translations.attachments}:
    (original.translations?.attachments?{attachments:original.translations.attachments}:{})),
  validatedAt:new Date().toISOString()
 };
 const next={...old,metadata:{...old.metadata,spanishEnt:{...original,translations:compact}}};
 const bytes=new TextEncoder().encode(JSON.stringify(next)).length;
 if(bytes>850000)throw Error('Le document Firebase deviendrait trop volumineux. Les anciens cours restent inchangés.');
 try{await setDoc(ref,encodeForFirestore(next));}
 catch(e){throw Error('Firebase a refusé la sauvegarde des traductions : '+String(e.code||e.message||e));}
 const check=await getDoc(ref);
 if(!check.exists())throw Error('Vérification de la sauvegarde impossible.');
 const saved=decodeFromFirestore(check.data()).metadata?.spanishEnt?.translations;
 if(saved?.language!=='fr'||Object.keys(saved.courses||{}).length!==counts.lessons||
    Object.keys(saved.homework||{}).length!==counts.homework||
    (counts.pdfs>0&&Object.keys(saved.attachments||{}).length!==counts.pdfs))
  throw Error('La sauvegarde n’a pas pu être confirmée.');
 return counts;
}

// Aucune installation automatique de cours hors ENT.

async function saveAlertWebhook(url){
 if(activeUser?.uid!==PARENT_UID)throw Error('Réservé au parent.');
 const value=String(url||'').trim();
 if(value && !/^https:\/\/hook\.[a-z0-9-]+\.make\.com\/[a-zA-Z0-9_-]+$/.test(value))throw Error('Adresse Make incorrecte : elle doit commencer par https://hook.…make.com/');
 await setDoc(doc(db,'settings','alerts'),{makeWebhook:value,enabled:!!value,updatedAt:serverTimestamp()});
 return !!value;
}
async function readAlertWebhook(){
 try{const v=await getDoc(doc(db,'settings','alerts'));return v.exists()&&v.data().enabled?v.data().makeWebhook:'';}catch(e){return '';}
}
async function notifyAlert(id,saved){
 if(activeUser?.uid!==TIM_UID)return;
 const url=await readAlertWebhook();
 if(!url)return;
 // Le webhook ne contient que des identifiants de résultat, pas les réponses privées.
 const payload=JSON.stringify({event:'exercise_validated',exerciseId:id,title:saved.title,xp:saved.xp,correctionStatus:'pending-parent',submittedAt:saved.date});
 try {if(navigator.sendBeacon && navigator.sendBeacon(url,new Blob([payload],{type:'text/plain'})))return;}
 catch(e){}
 try{await fetch(url,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain'},body:payload,keepalive:true});}catch(e){console.warn('Notification Make non envoyée',e);}
}
async function runFirebaseDiagnostic(){
 if(activeUser?.uid!==PARENT_UID)throw Error('Réservé au parent.');
 // Diagnostic non destructif, aligné sur les règles réelles de Firestore.
 const report={parentContentRead:false,attemptsRead:false,writePermissionNotTested:true,backendReport:false};
 const source=await getDoc(doc(db,'content','main'));
 report.parentContentRead=source.exists();
 await getDocs(query(collection(db,'attempts'),where('authorUid','==',TIM_UID)));
 report.attemptsRead=true;
 // Protection absolue : même un test supposé refusé ne tente jamais une
 // écriture dans « attempts ». Les permissions s'analysent hors ligne.
 const response=await cloudCallable('getParentReport')({});
 report.backendReport=Array.isArray(response.data?.attempts);
 if(!report.parentContentRead||!report.attemptsRead||!report.backendReport)
  throw Error('Diagnostic de lecture incomplet : '+JSON.stringify(report));
 return report;
}

function timParisDay(){
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',
  year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const x=t=>parts.find(p=>p.type===t)?.value;
 return x('year')+'-'+x('month')+'-'+x('day');
}
function timDayAfter(date){
 if(!/^20\d{2}-\d{2}-\d{2}$/.test(String(date||'')))return null;
 const d=new Date(date+'T12:00:00Z');
 if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==date)return null;
 d.setUTCDate(d.getUTCDate()+1);
 return d.toISOString().slice(0,10);
}
async function fetchAttempts(content,{requirePrivate=false}={}){
 const docs=await getDocs(activeUser?.uid===TIM_UID?
   query(collection(db,'attempts'),where('authorUid','==',TIM_UID)):
   collection(db,'attempts'));
 const map=new Map(content.exercises.map(x=>[x.id,x])),list=[];
 const isParent=activeUser?.uid===PARENT_UID;
 // Les originaux des notes sont déjà conservés dans privateAttempts.
 // Les règles existantes en autorisent la lecture au seul parent.
 let grades=new Map(),privateSnapshot=null;
 if(isParent){
  try{
   const privateDocs=await getDocs(collection(db,'privateAttempts'));
   privateSnapshot=privateDocs.docs;
   grades=new Map(privateDocs.docs.map(doc=>[doc.id,doc.data()]));
  }catch(error){if(requirePrivate)throw error;console.warn('Notes détaillées Parent indisponibles :',error.code||error.message);}
 }
 docs.forEach(d=>{
  const record=d.data(),ex=map.get(d.id);if(!ex&&!isMissionId(d.id))return;
  const secret=isParent?grades.get(d.id):null;
  // Les anciens entraînements de leçon sont corrigés automatiquement.
  // Cette règle ne modifie ni les copies ni les XP enregistrés.
  const automaticallyCorrectable=Boolean(ex?.questions?.length&&ex.questions.every(q=>['mc','text'].includes(q.type))&&ex.kind!=='translation-help-log');
  const school=record.schoolHomework===true||ex?.kind==='school'||
   (ex?.category==='school'&&ex?.kind!=='training'&&
    Boolean(ex?.homeworkDue||ex?.due||ex?.entHomeworkOriginal));
  const correctionFrom=String(record.correctionNotBefore||'')||
   (school?timDayAfter(ex?.homeworkDue||ex?.due):null);
  const schoolReady=!school||Boolean(correctionFrom&&timParisDay()>=correctionFrom);
  const released=schoolReady&&(record.correctionStatus==='released'||
   (automaticallyCorrectable&&record.authorUid===TIM_UID)||
   (school&&Boolean(record.schoolHomework)&&record.authorUid===TIM_UID));
  list.push({
   id:d.id,date:record.submittedAt?.toDate?.().toISOString()||new Date().toISOString(),
   title:ex?.title||secret?.title||(d.id.startsWith('DAY_')?'Petit défi du '+d.id.slice(4,12):/^SUNDAY(?:40)?_|^SUN_/.test(d.id)?'Grand défi du dimanche':'Grand défi du samedi'),lesson:ex?.lesson||'',xp:Number(record.xp||0),policyVersion:Number(record.policyVersion||0),
   correctionStatus:released?'released':'pending-parent',
   correctionLocked:isParent?false:!released,
   answers:isParent&&Array.isArray(secret?.answers)?secret.answers:[],
   score:isParent&&Number.isFinite(secret?.score)?secret.score:
     (!isParent&&school&&Number.isFinite(record.schoolScore)?record.schoolScore:null),
   total:isParent&&Number.isFinite(secret?.total)?secret.total:
     (!isParent&&school&&Number.isFinite(record.schoolTotal)?record.schoolTotal:null),
   ...(isParent&&Number.isInteger(secret?.translationHelpCount)?{translationHelpCount:secret.translationHelpCount}:{}),
   needsReview:isParent?Boolean(secret?.needsReview):false
  });
 });
 if(activeUser?.uid===TIM_UID&&list.some(x=>x.correctionStatus==='released')){
  try{
   const response=await cloudCallable('getTimReleasedCorrections')({});
   const released=new Map((response.data?.corrections||[]).map(x=>[x.id,x]));
   for(const attempt of list){
    if(attempt.correctionStatus!=='released')continue;
    const correction=released.get(attempt.id);
    if(!correction){attempt.correctionLocked=true;attempt.correctionStatus='pending-parent';continue;}
    attempt.answers=Array.isArray(correction.answers)?correction.answers:[];
    attempt.score=correction.score;attempt.total=correction.total;
     if(Number.isInteger(correction.translationHelpCount))attempt.translationHelpCount=correction.translationHelpCount;
    attempt.correctionLocked=false;
   }
  }catch(error){console.warn('Corrections Tim en attente :',error.code||error.message);}
 }
 // Ce snapshot ne servira qu'à la première lecture du suivi Espagnol (15 s max).
 // Il ne remplace jamais un rechargement demandé et ne modifie aucune donnée.
 nextSpanishProgressSnapshot={uid:activeUser?.uid,when:Date.now(),attempts:docs.docs,privateAttempts:privateSnapshot};
 list.sort((a,b)=>a.date.localeCompare(b.date));window.__CLOUD_ATTEMPTS=list;return list;
}

function stopApp(){if(window.__TIM_GUEST)return;nextSpanishProgressSnapshot=null;document.body.classList.remove('ready');access.hidden=false;appLoaded=false;window.__CLOUD_ATTEMPTS=[];window.__TIM_SPANISH_ENT_XP=[];window.__TIM_SPANISH_PROGRESS={status:'loading',attempts:[]};
  for(const id of ['content-import','content-import-button','import-logout'])document.getElementById(id)?.remove();
  access.querySelector('h1').textContent="Accède à tes missions";
  access.querySelector('p').textContent='Connexion réservée à Tim et à son parent.';
  document.querySelectorAll('[data-nav="parent"]').forEach(el=>el.hidden=true);}
function showImport(){
 stopApp();document.getElementById('login-form').hidden=true;
 access.querySelector('h1').textContent='Installer les cours';
 access.querySelector('p').textContent='Compte parent connecté. Les cours n’ont pas encore été importés dans Firestore. Choisis le fichier JSON privé livré avec le classeur.';
 let field=document.getElementById('content-import');
 if(!field){field=document.createElement('input');field.id='content-import';field.type='file';field.accept='.json,application/json';access.append(field);
  const upload=document.createElement('button');upload.id='content-import-button';upload.textContent='Importer les cours dans la base privée';access.append(upload);
  upload.onclick=async()=>{
   const f=field.files?.[0];if(!f){message('Choisis d’abord le fichier JSON privé.');return;}
   upload.disabled=true;
   try{const payload=JSON.parse(await f.text());
    if(!Array.isArray(payload.lessons)||!Array.isArray(payload.exercises)||payload.lessons.length<2||payload.exercises.length<2||payload.archive?.length)
      throw Error('Fichier de cours invalide ou contenant des captures à ne pas publier.');
    if(new TextEncoder().encode(JSON.stringify(payload)).length>800000)throw Error('Fichier trop volumineux.');
    await setDoc(doc(db,'content','main'),encodeForFirestore(payload));await startSession(activeUser);
   }catch(e){message('Import impossible : '+(e.message||'Erreur'));upload.disabled=false;}
  };
 }
 if(!document.getElementById('import-logout')){const out=document.createElement('button');out.id='import-logout';out.textContent='Se déconnecter';out.onclick=()=>signOut(auth);access.append(out);}
 message('Aucun cours n’est encore publié. Import réservé au compte parent.',true);
}
function startSession(user){
 // Le clic et la notification Firebase ne doivent pas ouvrir deux catalogues à la fois.
 if(sessionOpening)return sessionOpening;
 const work=Promise.resolve().then(()=>openSession(user));
 sessionOpening=work;
 return work.finally(()=>{if(sessionOpening===work)sessionOpening=null;});
}
async function openSession(user){
 activeUser=user;const isParent=user.uid===PARENT_UID;
 if(!(isParent||user.uid===TIM_UID)){await signOut(auth);message('Cet utilisateur n’est pas autorisé à accéder au classeur.');return;}
 if(appLoaded){window.location.reload();return;}
 message('Ouverture des cours privés…',true);
 let content,serverAdditions=null;
 if(isParent){
  message('Chargement du catalogue Parent…',true);
  try{
   // Même transport serveur que Tim, réponse intégrale protégée par le rôle Parent.
   const response=await parentOpenStep('Catalogue complet Parent',()=>cloudCallable('getParentCourseContent')({}),22000);
   const payload=response.data;
   if(payload?.additionsIncomplete===true||
      !Array.isArray(payload?.content?.lessons)||!Array.isArray(payload?.content?.exercises)||
      !Array.isArray(payload?.additions?.lessons)||!Array.isArray(payload?.additions?.exercises))
    throw Error('Catalogue Parent incomplet.');
   content=decodeFromFirestore(payload.content);
   serverAdditions=decodeFromFirestore(payload.additions);
  }catch(error){
   // En cas de quota, ne pas multiplier les lectures ni présenter un catalogue partiel.
   if(/quota|firestore-limit-429|student-course-incomplete/i.test(error?.code||error?.message||'')){
    message('Le catalogue complet Parent est temporairement indisponible. '+(error.message||''));return;
   }
   message('Lecture de secours du catalogue Parent…',true);
   try{
    const snapshot=await parentOpenStep('Catalogue Parent',()=>getDoc(doc(db,'content','main')));
    if(!snapshot.exists()){showImport();return;}
    content=decodeFromFirestore(snapshot.data());
    serverAdditions=await parentOpenStep('Leçons et exercices ajoutés',loadCourseAdditions);
   }catch(e){message('Impossible de charger le catalogue Parent complet. '+(e.message||''));return;}
  }
 }else{
  try{
   const response=await parentOpenStep('Catalogue Tim',()=>cloudCallable('getTimCourseContent')({}),25000);
   const payload=response.data;
   if(!isCompleteTimCatalogue(payload))throw Error('Réponse serveur avec catalogue incomplet');
   content=decodeFromFirestore(payload.content);
   serverAdditions=decodeFromFirestore(payload.additions);
   // Une ancienne réponse complète reste consultable, mais pas de validation sur un catalogue périmé.
   window.__TIM_READONLY_FALLBACK=payload.catalogueStale===true;
   window.__TIM_ADDONS_INCOMPLETE=window.__TIM_READONLY_FALLBACK;
   if(!window.__TIM_READONLY_FALLBACK)saveTimCatalogue(payload);
   document.getElementById('tim-course-unavailable')?.remove();
  }catch(error){
   // Aucun catalogue Invité ni catalogue incomplet utilisé pour Tim.
   console.warn('Catalogue Tim indisponible :',error?.code||error?.message);
   const saved=readTimCatalogue();
   if(!saved){showTimCourseUnavailable(error);return;}
   content=decodeFromFirestore(saved.content);
   serverAdditions=decodeFromFirestore(saved.additions);
   window.__TIM_READONLY_FALLBACK=true;window.__TIM_ADDONS_INCOMPLETE=true;
   document.getElementById('tim-course-unavailable')?.remove();
  }
 }
 if(!Array.isArray(content.lessons)||!Array.isArray(content.exercises)){message('Le contenu du cours est incomplet.');return;}
 if(isParent&&(!Array.isArray(serverAdditions?.lessons)||!Array.isArray(serverAdditions?.exercises))){
  message('Le catalogue complet Parent est indisponible.');return;
 }
 const missionSource=content;
 const missionInput=window.TIM_SPANISH_ENT_EXACT?{...missionSource,exercises:missionSource.exercises.filter(e=>!String(e.subject||'').toLowerCase().includes('espagnol'))}:missionSource;
 const missionPlan=setupMissions(missionInput,new Date(),window.TIM_SPANISH_EDU);
 // Défis : cinq matières dès le 16 novembre, six avec histoire-géographie dès le 23, sept avec français dès le 30 sans modifier les défis précédents.
 // sans remplacer ni re-noter les anciens défis d'espagnol.
 let mixedDaily=null,mixedChallengePlan=null;
 if(!window.__TIM_READONLY_FALLBACK&&missionPlan.meta.today>='2026-11-13'){
  try{
   const read=()=>cloudCallable('getMixedChallengePlan')({});
   const response=await (isParent?parentOpenStep('Défis mixtes',read,5000):read());
   const data=response?.data||{};
   if(data.day!==missionPlan.meta.today||!Array.isArray(data.exercises)||
      !Array.isArray(data.dailyIds)||
      (missionPlan.meta.dailyIds.length&&data.dailyIds.length!==3)||
      data.dailyIds.some((id,i)=>id!=='DAY_'+missionPlan.meta.today.replace(/-/g,'')+'_0'+
        (missionPlan.meta.today==='2026-11-13'?i+4:i+1))||
      data.exercises.some(ex=>ex.questionBank!=='mixed-202611-v1'||
        ex.questions?.length!==(ex.kind==='daily'?10:ex.sundayVersion==='40-20261220-v1'?40:20)||
        ex.questions.some(q=>['right','also','why','answer','parts'].some(k=>Object.prototype.hasOwnProperty.call(q,k)))))
    throw Error('Défis mélangés incomplets.');
   mixedChallengePlan=data;
  }catch(error){console.warn('Défis mélangés indisponibles ; anciennes missions conservées :',error.message||error);}
 }
 // Conserver les défis espagnols en secours tant que la nouvelle banque n'est pas disponible.
 if(!window.__TIM_READONLY_FALLBACK&&!mixedChallengePlan&&missionPlan.meta.dailyIds.length&&
    missionPlan.meta.today>='2026-11-11'&&missionPlan.meta.today<'2026-11-16'){
  try{
   const result=await cloudCallable('getSpanishDailyMissions')({});
   const data=result?.data||{};
   if(data.day!==missionPlan.meta.today||
      !Array.isArray(data.dailyIds)||data.dailyIds.length!==3||
      !Array.isArray(data.exercises)||data.exercises.length!==3||
      data.dailyIds.some((id,i)=>id!==missionPlan.meta.dailyIds[i])||
      data.exercises.some((ex,i)=>ex.id!==data.dailyIds[i]||ex.kind!=='daily'||
       ex.questionBank!=='spanish-ent-v1'||ex.questions?.length!==10||
       ex.questions.filter(q=>q.type==='mc').length!==2||
       ex.questions.filter(q=>q.type==='text').length!==8||
       ex.questions.some(q=>Object.prototype.hasOwnProperty.call(q,'right'))))
    throw Error('Les nouveaux défis ne sont pas complets.');
   mixedDaily=data.exercises;
  }catch(error){console.warn('Défis espagnols indisponibles ; anciens défis conservés :',error.message||error);}
 }
 const assembled=assembleCourse(content,serverAdditions,{...browserCourseOptions(window),mixedPlan:mixedChallengePlan,mixedDaily});
 content=assembled.content;
 window.__TIM_CHALLENGES=assembled.challenges;
 window.__TIM_NEXT_DAILY=assembled.challenges.dailyIds[0]||null;
 // Défi bonus personnalisé : indépendant des trois anciens bonus automatiques.
 window.__TIM_BONUS_PARENT=null;
 try{
  if(window.__TIM_READONLY_FALLBACK)throw Error('Lecture seule');
  const read=()=>cloudCallable('getParentBonus')({});
  const response=await (isParent?parentOpenStep('Bonus Parent',read,4000):read());
  const assigned=response.data?.exercise;
  if(assigned?.kind==='bonus-parent'&&Array.isArray(assigned.questions)){
   window.__TIM_BONUS_PARENT=assigned;
   if(!content.exercises.some(x=>x.id===assigned.id))
    content={...content,exercises:[...content.exercises,assigned]};
  }
 }catch(error){console.warn('Défi bonus parent indisponible :',error?.message||error);}
 // Tim never receives answer fields through the application state.
 // Server-side storage/rules must also be migrated before production release.
 if(!isParent){
  const hiddenFields=new Set(['right','also','why','expected','answer','answers','answerKey','answerKeys','solution','solutions','correction','corrections','explanation','rubric']);
  content={...content,exercises:content.exercises.map(ex=>({...ex,questions:(ex.questions||[]).map(q=>Object.fromEntries(Object.entries(q).filter(([key])=>!hiddenFields.has(key))))}))};
 }
 window.__TIM_DATA=content;window.__TIM_PARENT=isParent;
 window.__CLOUD_ATTEMPTS=[];window.__TIM_SPANISH_PROGRESS={status:'loading',attempts:[]};
 if(isParent){
  // Le catalogue authentifié est prêt. L’historique ne bloque pas son affichage.
  window.__TIM_PARENT_HISTORY='loading';
  const updateHistory=value=>{
   if(activeUser?.uid!==user.uid)return;
   window.__TIM_PARENT_HISTORY=value;
   const banner=document.getElementById('parent-history-state');
   if(banner){banner.hidden=value==='ready';banner.textContent=value==='ready'?'':'Résultats de Tim indisponibles pour le moment. Les cours et exercices restent consultables.';}
   document.dispatchEvent(new Event('tim-parent-history'));
  };
  parentOpenStep('Résultats de Tim',()=>fetchAttempts(content,{requirePrivate:true})).then(()=>updateHistory('ready'),()=>updateHistory('unavailable'));
 }else if(!window.__TIM_READONLY_FALLBACK){
  try{await parentOpenStep('Historique Tim',()=>fetchAttempts(content),12000);}catch(e){
   console.warn('Historique des tentatives indisponible, aucune tentative ne sera ouverte.',e?.code||e?.message);
   window.__TIM_READONLY_FALLBACK=true;
  }
 }
 window.__TIM_SPANISH_PROGRESS={status:'loading',attempts:[]};
 const trainingId=/^SP[QW]_L(?:0[1-9]|1[0-5])_0[1-5]$/;
 const loadSpanishProgress=async()=>{
  try{
   const previous=nextSpanishProgressSnapshot;
   nextSpanishProgressSnapshot=null; // usage unique, jamais de cache de résultats durable
   const shared=previous?.uid===activeUser?.uid&&Date.now()-previous.when<=15000?previous:null;
   const docs=shared?{docs:shared.attempts}:await getDocs(activeUser?.uid===TIM_UID?
    query(collection(db,'attempts'),where('authorUid','==',TIM_UID)):
    collection(db,'attempts'));
   const ids=docs.docs.filter(d=>trainingId.test(d.id));
   let grades=new Map();
   if(activeUser?.uid===PARENT_UID&&ids.length){
    const priv=shared?.privateAttempts?{docs:shared.privateAttempts}:await getDocs(collection(db,'privateAttempts'));
    grades=new Map(priv.docs.filter(d=>trainingId.test(d.id)).map(d=>[d.id,d.data()]));
   }
   const attempts=ids.map(d=>{
    const m=/^SP([QW])_(L\d\d)_0([1-5])$/.exec(d.id),privateRecord=grades.get(d.id);
    return {
     id:d.id,lessonId:m[2],mode:m[1],series:Number(m[3]),
     score:Number.isFinite(privateRecord?.score)?privateRecord.score:null,total:10,
     submittedAt:d.data().submittedAt?.toDate?.().toISOString()||'',
     xp:Number(d.data().xp||0),cloudSaved:true,
     items:Array.isArray(privateRecord?.answers)?privateRecord.answers.map(q=>({
      prompt:q.question,response:q.response,correct:q.correct,
      expected:q.expected,explanation:q.explanation||''
     })):[]
    };
   });
   // Sans les exercices publiés dans Firebase, on garde le mode local
   // pour ne jamais annoncer une synchronisation qui n'existe pas.
   const catalogue=window.__TIM_DATA?.exercises||[];
   const available=catalogue.some(ex=>trainingId.test(ex.id));
   window.__TIM_SPANISH_PROGRESS={
    status:available?'ok':'local',attempts,
    message:available?'':'Les entraînements sont préparés. La publication dans Firebase est en attente.'
   };
  }catch(error){
   console.warn('Suivi Espagnol indisponible :',error.code||error.message);
   window.__TIM_SPANISH_PROGRESS={
    status:'unavailable',attempts:[],
    message:'La lecture des notes Firebase est momentanément indisponible.'
   };
  }
  document.dispatchEvent(new Event('tim-spanish-training-progress'));
  return window.__TIM_SPANISH_PROGRESS;
 };
 /* Reprise du compteur existant : une question traduite = un point de suivi.
    Ce relevé est privé, sans note ni XP et réutilise submitTimExercise. */
 async function persistNov12TranslationHelp(id,count){
  if(activeUser?.uid!==TIM_UID||!/^ESE_L14_0[1-3]$/.test(String(id||''))||
     !Number.isInteger(count)||count<0||count>10)return false;
  const helpId='TRH_'+id;
  try{
   const saved=await cloudCallable('submitTimExercise')({id:helpId,answers:[String(count)]});
   return saved.data?.submitted===true&&Number(saved.data?.xp)===0;
  }catch(error){
   // En cas de réponse perdue, regarder si cette tentative existe désormais.
   // Une tentative absente peut renvoyer permission-denied pour le compte Tim.
   try{
    const stored=await getDoc(doc(db,'attempts',helpId));
    if(stored.exists())return true;
   }catch(_){}
   console.warn('Compteur privé du 12 novembre non confirmé',error?.code||error?.message);
   return false;
  }
 }
 window.__TIM_BRIDGE={
  // Rectification d'une seule question mal dessinée, réservée au Parent.
  thalesQ9Correction:async(mode='preview',approval='')=>{
   if(activeUser?.uid!==PARENT_UID)throw Error('Compte Parent requis.');
   if(!['preview','apply'].includes(mode))throw Error('Mode non autorisé.');
   const result=await cloudCallable('correctThalesNov16Question9')({mode,approval});
   return result.data;
  },
  /* Physique-chimie : deux véritables fiches ENT avec correction privée. */
  physicsEntTask:async(id)=>{
   if(!['PC_ENT_CTRL1','PC_ENT_MOLECULES'].includes(id))throw Error('Fiche ENT inconnue.');
   const r=await cloudCallable('getPhysicsEntTask')({id});
   const t=r.data?.task;
   if(!t||!Array.isArray(t.fields)||![10,12].includes(t.fields.length)||
      t.fields.some(q=>!['text','formula','model'].includes(q.kind)||!q.id))
    throw Error('Fiche ENT incomplète. Aucune tentative consommée.');
   return r.data;
  },
  physicsEntSubmit:async(id,answers,bankVersion)=>{
   if(activeUser?.uid!==TIM_UID)throw Error('Seul Tim peut enregistrer cette fiche.');
   if(!['PC_ENT_CTRL1','PC_ENT_MOLECULES'].includes(id)||
      !Array.isArray(answers)||answers.length!==(id==='PC_ENT_CTRL1'?10:12)||
      answers.some(a=>typeof a!=='string'||!a.trim()||a.length>160))
    throw Error('Toutes les réponses de la fiche sont obligatoires.');
   const r=await cloudCallable('submitPhysicsEntTask')({id,answers,bankVersion});
   if(!r.data?.submitted||!Number.isInteger(r.data?.score)||r.data.score<0||r.data.score>10||
      ![0,.5,1].includes(r.data.xp)||r.data.items?.length!==answers.length||
      r.data.bankVersion!==bankVersion)
    throw Error('La copie ENT corrigée n’a pas été confirmée par le serveur.');
   return r.data;
  },
  physicsEntPreviewSubmit:async(id,answers,bankVersion)=>{
   if(activeUser?.uid!==PARENT_UID)throw Error('Essai ENT réservé au compte Parent.');
   if(!['PC_ENT_CTRL1','PC_ENT_MOLECULES'].includes(id)||
      !Array.isArray(answers)||answers.length!==(id==='PC_ENT_CTRL1'?10:12)||
      answers.some(a=>typeof a!=='string'||!a.trim()||a.length>160))
    throw Error('Toutes les réponses de la fiche sont obligatoires.');
   const r=await cloudCallable('previewPhysicsEntTask')({id,answers,bankVersion});
   if(r.data?.practice!==true||r.data.saved!==false||r.data.xp!==0||
      !Number.isInteger(r.data.score)||r.data.items?.length!==answers.length)
    throw Error('Correction ENT de simulation Parent indisponible.');
   return r.data;
  },
  physicsEntProgress:async(id)=>{
   if(activeUser?.uid!==TIM_UID&&activeUser?.uid!==PARENT_UID)
    throw Error('Résultats ENT réservés à Tim et au Parent.');
   const r=await cloudCallable('getPhysicsEntProgress')(id?{id}:{});
   if(id){if(!('attempt' in (r.data||{})))throw Error('Copie ENT indisponible.');}
   else if(!Array.isArray(r.data?.attempts))throw Error('Historique ENT indisponible.');
   return r.data;
  },
  physicsTrainingTask:async(id)=>{
   if(!/^PCQ_L0[1-8]_0[1-3]$/.test(String(id||'')))throw Error('Exercice de physique inconnu.');
   const r=await cloudCallable('getPhysicsTrainingTask')({id});
   if(!r.data?.task||r.data.task.questions?.length!==10||
      r.data.task.questions.some(q=>!['qcm','text'].includes(q.kind)))
    throw Error('Les dix questions de physique ne sont pas disponibles.');
   return r.data;
  },
  physicsTrainingSubmit:async(id,answers,bankVersion)=>{
   if(activeUser?.uid!==TIM_UID)throw Error('Seul Tim peut valider un exercice.');
   if(!/^PCQ_L0[1-8]_0[1-3]$/.test(String(id||''))||
      !Array.isArray(answers)||answers.length!==10||
      answers.some(x=>!((Number.isInteger(x)&&x>=0&&x<=3)||
        (typeof x==='string'&&x.trim()&&x.length<=80))))
    throw Error('Les dix réponses sont obligatoires.');
   if(typeof bankVersion!=='string'||!bankVersion.startsWith('pc-'))
    throw Error('Questionnaire périmé, recharge la page.');
   const r=await cloudCallable('submitPhysicsTraining')({id,answers,bankVersion});
   if(!r.data?.submitted||!Number.isInteger(r.data?.score)||r.data.score<0||r.data.score>10||
      !Array.isArray(r.data.items)||r.data.items.length!==10||
      ![0,0.5,1].includes(r.data.xp)||r.data.bankVersion!==bankVersion)
    throw Error('La note et la correction n’ont pas été confirmées.');
   return r.data;
  },
  /* Un essai sur le compte Parent ne crée aucun résultat dans le dossier de Tim. */
  physicsTrainingPreviewSubmit:async(id,answers,bankVersion)=>{
   if(activeUser?.uid!==PARENT_UID)throw Error('Mode essai réservé au compte Parent.');
   if(!/^PCQ_L0[1-8]_0[1-3]$/.test(String(id||''))||
      !Array.isArray(answers)||answers.length!==10||
      answers.some(x=>!((Number.isInteger(x)&&x>=0&&x<=3)||
        (typeof x==='string'&&x.trim()&&x.length<=80))))
    throw Error('Les dix réponses sont obligatoires.');
   if(typeof bankVersion!=='string'||!bankVersion.startsWith('pc-'))
    throw Error('Questionnaire périmé, recharge la page.');
   const r=await cloudCallable('previewPhysicsTraining')({id,answers,bankVersion});
   if(r.data?.practice!==true||r.data.saved!==false||r.data?.xp!==0||
      !Number.isInteger(r.data.score)||r.data.score<0||r.data.score>10||
      !Array.isArray(r.data.items)||r.data.items.length!==10)
    throw Error('La correction de simulation Parent est indisponible.');
   return r.data;
  },
  physicsTrainingProgress:async(id)=>{
   if(activeUser?.uid!==TIM_UID&&activeUser?.uid!==PARENT_UID)
    throw Error('Accès aux notes réservé à Tim et au Parent.');
   const r=await cloudCallable('getPhysicsTrainingProgress')(id?{id}:{});
   if(id){if(!('attempt' in (r.data||{})))throw Error('Copie indisponible.');}
   else if(!Array.isArray(r.data?.attempts))throw Error('Résultats de physique indisponibles.');
   return r.data;
  },
  englishFreeGrade:async(id,answers,bankVersion)=>{
   if(activeUser?.uid!==TIM_UID&&activeUser?.uid!==PARENT_UID)throw Error('Correction réservée à Tim et Parent.');
   if(!/^ENF_L0[1-8]_01$/.test(String(id||''))||!Array.isArray(answers)||answers.length!==10||answers.some(x=>!Number.isInteger(x)||x<0||x>3))throw Error('Réponses incomplètes.');
   const r=await cloudCallable('gradeEnglishFreePractice')({id,answers,bankVersion});
   if(r.data?.saved!==false||r.data?.xp!==0||r.data?.items?.length!==10)throw Error('Correction indisponible.');
   return r.data;
  },
  englishTrainingTask:async(id)=>{
   if(!/^ENQ_L(?:0[1-2]_0[1-3]|0[3-8]_01)$/.test(String(id||'')))throw Error('Exercice de anglais inconnu.');
   const r=await cloudCallable('getEnglishTrainingTask')({id});
   if(!r.data?.task||r.data.task.questions?.length!==10||
      r.data.task.questions.some(q=>!['qcm','text'].includes(q.kind)))
    throw Error('Les dix questions de anglais ne sont pas disponibles.');
   return r.data;
  },
  englishTrainingSubmit:async(id,answers,bankVersion)=>{
   if(activeUser?.uid!==TIM_UID)throw Error('Seul Tim peut valider un exercice.');
   if(!/^ENQ_L(?:0[1-2]_0[1-3]|0[3-8]_01)$/.test(String(id||''))||
      !Array.isArray(answers)||answers.length!==10||
      answers.some(x=>!((Number.isInteger(x)&&x>=0&&x<=3)||
        (typeof x==='string'&&x.trim()&&x.length<=80))))
    throw Error('Les dix réponses sont obligatoires.');
   if(typeof bankVersion!=='string'||!bankVersion.startsWith('en-'))
    throw Error('Questionnaire périmé, recharge la page.');
   const r=await cloudCallable('submitEnglishTraining')({id,answers,bankVersion});
   if(!r.data?.submitted||!Number.isInteger(r.data?.score)||r.data.score<0||r.data.score>10||
      !Array.isArray(r.data.items)||r.data.items.length!==10||
      ![0,0.5,1].includes(r.data.xp)||r.data.bankVersion!==bankVersion)
    throw Error('La note et la correction n’ont pas été confirmées.');
   return r.data;
  },
  /* Un essai sur le compte Parent ne crée aucun résultat dans le dossier de Tim. */
  englishTrainingPreviewSubmit:async(id,answers,bankVersion)=>{
   if(activeUser?.uid!==PARENT_UID)throw Error('Mode essai réservé au compte Parent.');
   if(!/^ENQ_L(?:0[1-2]_0[1-3]|0[3-8]_01)$/.test(String(id||''))||
      !Array.isArray(answers)||answers.length!==10||
      answers.some(x=>!((Number.isInteger(x)&&x>=0&&x<=3)||
        (typeof x==='string'&&x.trim()&&x.length<=80))))
    throw Error('Les dix réponses sont obligatoires.');
   if(typeof bankVersion!=='string'||!bankVersion.startsWith('en-'))
    throw Error('Questionnaire périmé, recharge la page.');
   const r=await cloudCallable('previewEnglishTraining')({id,answers,bankVersion});
   if(r.data?.practice!==true||r.data.saved!==false||r.data?.xp!==0||
      !Number.isInteger(r.data.score)||r.data.score<0||r.data.score>10||
      !Array.isArray(r.data.items)||r.data.items.length!==10)
    throw Error('La correction de simulation Parent est indisponible.');
   return r.data;
  },
  englishTrainingProgress:async(id)=>{
   if(activeUser?.uid!==TIM_UID&&activeUser?.uid!==PARENT_UID)
    throw Error('Accès aux notes réservé à Tim et au Parent.');
   const r=await cloudCallable('getEnglishTrainingProgress')(id?{id}:{});
   if(id){if(!('attempt' in (r.data||{})))throw Error('Copie indisponible.');}
   else if(!Array.isArray(r.data?.attempts))throw Error('Résultats de anglais indisponibles.');
   return r.data;
  },
  /* SVT — correction côté serveur, copies et essais privés. */
  svtTrainingTask:async(id)=>{
   if(!/^SVQ_L0[1-8]_0[1-2]$/.test(String(id||'')))throw Error('Exercice de SVT inconnu.');
   const r=await cloudCallable('getSvtTrainingTask')({id});
   if(!r.data?.task||r.data.task.questions?.length!==10||
      r.data.task.questions.some(q=>!['qcm','text'].includes(q.kind)))
    throw Error('Les dix questions de SVT ne sont pas disponibles.');
   return r.data;
  },
  svtTrainingSubmit:async(id,answers,bankVersion)=>{
   if(activeUser?.uid!==TIM_UID)throw Error('Seul Tim peut valider un exercice.');
   if(!/^SVQ_L0[1-8]_0[1-2]$/.test(String(id||''))||
      !Array.isArray(answers)||answers.length!==10||
      answers.some(x=>!((Number.isInteger(x)&&x>=0&&x<=3)||
        (typeof x==='string'&&x.trim()&&x.length<=120))))
    throw Error('Les dix réponses sont obligatoires.');
   if(typeof bankVersion!=='string'||!bankVersion.startsWith('svt-'))
    throw Error('Questionnaire périmé, recharge la page.');
   const r=await cloudCallable('submitSvtTraining')({id,answers,bankVersion});
   if(!r.data?.submitted||!Number.isInteger(r.data?.score)||r.data.score<0||r.data.score>10||
      !Array.isArray(r.data.items)||r.data.items.length!==10||
      ![0,0.5,1].includes(r.data.xp)||r.data.bankVersion!==bankVersion)
    throw Error('La note et la correction n’ont pas été confirmées.');
   return r.data;
  },
  /* Un essai sur le compte Parent ne crée aucun résultat dans le dossier de Tim. */
  svtTrainingPreviewSubmit:async(id,answers,bankVersion)=>{
   if(activeUser?.uid!==PARENT_UID)throw Error('Mode essai réservé au compte Parent.');
   if(!/^SVQ_L0[1-8]_0[1-2]$/.test(String(id||''))||
      !Array.isArray(answers)||answers.length!==10||
      answers.some(x=>!((Number.isInteger(x)&&x>=0&&x<=3)||
        (typeof x==='string'&&x.trim()&&x.length<=120))))
    throw Error('Les dix réponses sont obligatoires.');
   if(typeof bankVersion!=='string'||!bankVersion.startsWith('svt-'))
    throw Error('Questionnaire périmé, recharge la page.');
   const r=await cloudCallable('previewSvtTraining')({id,answers,bankVersion});
   if(r.data?.practice!==true||r.data.saved!==false||r.data?.xp!==0||
      !Number.isInteger(r.data.score)||r.data.score<0||r.data.score>10||
      !Array.isArray(r.data.items)||r.data.items.length!==10)
    throw Error('La correction de simulation Parent est indisponible.');
   return r.data;
  },
  svtTrainingProgress:async(id)=>{
   if(activeUser?.uid!==TIM_UID&&activeUser?.uid!==PARENT_UID)
    throw Error('Accès aux notes réservé à Tim et au Parent.');
   const r=await cloudCallable('getSvtTrainingProgress')(id?{id}:{});
   if(id){if(!('attempt' in (r.data||{})))throw Error('Copie indisponible.');}
   else if(!Array.isArray(r.data?.attempts))throw Error('Résultats de SVT indisponibles.');
   return r.data;
  },
  /* Histoire-géographie : copies et essais sans XP pour Parent. */
  hgTrainingTask:async(id)=>{
   if(!/^(?:HGQ_L0[1-9]_0[1-2]|HGQ_L09_03)$/.test(String(id||'')))throw Error('Exercice de histoire-géographie inconnu.');
   const r=await cloudCallable('getHgTrainingTask')({id});
   if(!r.data?.task||r.data.task.questions?.length!==10||
      r.data.task.questions.some(q=>!['qcm','text'].includes(q.kind)))
    throw Error('Les dix questions de histoire-géographie ne sont pas disponibles.');
   return r.data;
  },
  hgTrainingSubmit:async(id,answers,bankVersion)=>{
   if(activeUser?.uid!==TIM_UID)throw Error('Seul Tim peut valider un exercice.');
   if(!/^(?:HGQ_L0[1-9]_0[1-2]|HGQ_L09_03)$/.test(String(id||''))||
      !Array.isArray(answers)||answers.length!==10||
      answers.some(x=>!((Number.isInteger(x)&&x>=0&&x<=3)||
        (typeof x==='string'&&x.trim()&&x.length<=120))))
    throw Error('Les dix réponses sont obligatoires.');
   if(typeof bankVersion!=='string'||!bankVersion.startsWith('hg-'))
    throw Error('Questionnaire périmé, recharge la page.');
   const r=await cloudCallable('submitHgTraining')({id,answers,bankVersion});
   if(!r.data?.submitted||!Number.isInteger(r.data?.score)||r.data.score<0||r.data.score>10||
      !Array.isArray(r.data.items)||r.data.items.length!==10||
      ![0,0.5,1].includes(r.data.xp)||r.data.bankVersion!==bankVersion)
    throw Error('La note et la correction n’ont pas été confirmées.');
   return r.data;
  },
  /* Un essai sur le compte Parent ne crée aucun résultat dans le dossier de Tim. */
  hgTrainingPreviewSubmit:async(id,answers,bankVersion)=>{
   if(activeUser?.uid!==PARENT_UID)throw Error('Mode essai réservé au compte Parent.');
   if(!/^(?:HGQ_L0[1-9]_0[1-2]|HGQ_L09_03)$/.test(String(id||''))||
      !Array.isArray(answers)||answers.length!==10||
      answers.some(x=>!((Number.isInteger(x)&&x>=0&&x<=3)||
        (typeof x==='string'&&x.trim()&&x.length<=120))))
    throw Error('Les dix réponses sont obligatoires.');
   if(typeof bankVersion!=='string'||!bankVersion.startsWith('hg-'))
    throw Error('Questionnaire périmé, recharge la page.');
   const r=await cloudCallable('previewHgTraining')({id,answers,bankVersion});
   if(r.data?.practice!==true||r.data.saved!==false||r.data?.xp!==0||
      !Number.isInteger(r.data.score)||r.data.score<0||r.data.score>10||
      !Array.isArray(r.data.items)||r.data.items.length!==10)
    throw Error('La correction de simulation Parent est indisponible.');
   return r.data;
  },
  hgTrainingProgress:async(id)=>{
   if(activeUser?.uid!==TIM_UID&&activeUser?.uid!==PARENT_UID)
    throw Error('Accès aux notes réservé à Tim et au Parent.');
   const r=await cloudCallable('getHgTrainingProgress')(id?{id}:{});
   if(id){if(!('attempt' in (r.data||{})))throw Error('Copie indisponible.');}
   else if(!Array.isArray(r.data?.attempts))throw Error('Résultats de histoire-géographie indisponibles.');
   return r.data;
  },
  /* Français : même validation protégée que les autres matières. */
  frTrainingTask:async(id)=>{
   if(!/^FRQ_L(?:0[1-9]|1[0-3])_0[1-2]$/.test(String(id||'')))throw Error('Exercice de histoire-géographie inconnu.');
   const r=await cloudCallable('getFrTrainingTask')({id});
   if(!r.data?.task||r.data.task.questions?.length!==10||
      r.data.task.questions.some(q=>!['qcm','text'].includes(q.kind)))
    throw Error('Les dix questions de histoire-géographie ne sont pas disponibles.');
   return r.data;
  },
  frTrainingSubmit:async(id,answers,bankVersion)=>{
   if(activeUser?.uid!==TIM_UID)throw Error('Seul Tim peut valider un exercice.');
   if(!/^FRQ_L(?:0[1-9]|1[0-3])_0[1-2]$/.test(String(id||''))||
      !Array.isArray(answers)||answers.length!==10||
      answers.some(x=>!((Number.isInteger(x)&&x>=0&&x<=3)||
        (typeof x==='string'&&x.trim()&&x.length<=120))))
    throw Error('Les dix réponses sont obligatoires.');
   if(typeof bankVersion!=='string'||!bankVersion.startsWith('fr-'))
    throw Error('Questionnaire périmé, recharge la page.');
   const r=await cloudCallable('submitFrTraining')({id,answers,bankVersion});
   if(!r.data?.submitted||!Number.isInteger(r.data?.score)||r.data.score<0||r.data.score>10||
      !Array.isArray(r.data.items)||r.data.items.length!==10||
      ![0,0.5,1].includes(r.data.xp)||r.data.bankVersion!==bankVersion)
    throw Error('La note et la correction n’ont pas été confirmées.');
   return r.data;
  },
  /* Un essai sur le compte Parent ne crée aucun résultat dans le dossier de Tim. */
  frTrainingPreviewSubmit:async(id,answers,bankVersion)=>{
   if(activeUser?.uid!==PARENT_UID)throw Error('Mode essai réservé au compte Parent.');
   if(!/^FRQ_L(?:0[1-9]|1[0-3])_0[1-2]$/.test(String(id||''))||
      !Array.isArray(answers)||answers.length!==10||
      answers.some(x=>!((Number.isInteger(x)&&x>=0&&x<=3)||
        (typeof x==='string'&&x.trim()&&x.length<=120))))
    throw Error('Les dix réponses sont obligatoires.');
   if(typeof bankVersion!=='string'||!bankVersion.startsWith('fr-'))
    throw Error('Questionnaire périmé, recharge la page.');
   const r=await cloudCallable('previewFrTraining')({id,answers,bankVersion});
   if(r.data?.practice!==true||r.data.saved!==false||r.data?.xp!==0||
      !Number.isInteger(r.data.score)||r.data.score<0||r.data.score>10||
      !Array.isArray(r.data.items)||r.data.items.length!==10)
    throw Error('La correction de simulation Parent est indisponible.');
   return r.data;
  },
  frTrainingProgress:async(id)=>{
   if(activeUser?.uid!==TIM_UID&&activeUser?.uid!==PARENT_UID)
    throw Error('Accès aux notes réservé à Tim et au Parent.');
   const r=await cloudCallable('getFrTrainingProgress')(id?{id}:{});
   if(id){if(!('attempt' in (r.data||{})))throw Error('Copie indisponible.');}
   else if(!Array.isArray(r.data?.attempts))throw Error('Résultats de histoire-géographie indisponibles.');
   return r.data;
  },
  /* 12 novembre, Thalès : même service submitTimExercise et mêmes collections
     attempts / privateAttempts que les exercices déjà publiés.
     Les réponses ne sont corrigées localement qu'après la validation serveur. */
  familySpanishLegacyReview:async(id,answers)=>(await cloudCallable('familySpanishLegacyReview')({id,answers})).data,
  familySpanishLegacyTask:async(id)=>(await cloudCallable('familySpanishLegacyTask')({id})).data,
  mathNov12Task:async(id)=>{
   if(!/^MTH12_0[1-3]$/.test(String(id||'')))throw Error('Exercice de maths inconnu.');
   const ex=window.__TIM_DATA?.exercises?.find(x=>x.id===id);
   if(!ex||ex.questions?.length!==10)throw Error('Questions mathématiques non publiées dans le classeur.');
   const task={id,lessonId:'MTH12',title:ex.title,
    questions:ex.questions.map((q,i)=>({number:i+1,prompt:q.q,choices:q.options}))};
   return {task,completed:(window.__CLOUD_ATTEMPTS||[]).some(a=>a.id===id)};
  },
  mathNov12Preview:async(id,answers)=>{
   if(activeUser?.uid!==PARENT_UID)throw Error('Essai réservé au Parent.');
   const ex=window.__TIM_DATA?.exercises?.find(x=>x.id===id);
   const r=(await cloudCallable('familyLegacyGrade')({id,answers})).data;
   if(!r)throw Error('Dix réponses sont nécessaires.');
   return {...r,practice:true,saved:false,submitted:false,simulatedXp:r.xp,xp:0};
  },
  mathNov12Submit:async(id,answers)=>{
   if(activeUser?.uid!==TIM_UID)throw Error('Seul Tim peut valider cet exercice.');
   if(!/^MTH12_0[1-3]$/.test(String(id||''))||
      !Array.isArray(answers)||answers.length!==10||answers.some(a=>!Number.isInteger(a)||a<0||a>3))
    throw Error('Les dix réponses sont nécessaires.');
   const ex=window.__TIM_DATA?.exercises?.find(x=>x.id===id);
   if(!ex||ex.questions?.length!==10)throw Error('Exercice mathématique manquant dans Firebase.');
   // Charger le corrigé avant l'écriture définitive ; ne jamais envoyer la
   // même tentative une deuxième fois si l'accusé de réception est incertain.
   const response=await cloudCallable('submitTimExercise')({id,answers});
   if(response.data?.submitted!==true||![0,0.5,1].includes(response.data?.xp))
    throw Error('Validation non confirmée : consulter les résultats avant toute nouvelle tentative.');
    const grade=(await cloudCallable('familyLegacyGrade')({id,answers})).data;
   const assignedXP=response.data.xp;
    const report={...grade,xp:assignedXP,submitted:true,submittedAt:new Date().toISOString(),xpPolicyPending:assignedXP!==grade.xp};
   try{localStorage.setItem('tim-math12-result-'+id,JSON.stringify(report));}catch(error){
    console.warn('Résultat local à conserver :',error?.message||error);
   }
   try{await fetchAttempts(window.__TIM_DATA);}catch(error){
    console.warn('Résultat Firebase à actualiser',error?.message||error);
   }
   return report;
  },
  mathNov12Progress:async(id)=>{
   if(activeUser?.uid!==TIM_UID&&activeUser?.uid!==PARENT_UID)throw Error('Accès réservé à la famille.');
   if(!/^MTH12_0[1-3]$/.test(String(id||'')))throw Error('Exercice inconnu.');
   if(activeUser.uid===PARENT_UID){
    const [snap,attemptDoc]=await Promise.all([getDoc(doc(db,'privateAttempts',id)),getDoc(doc(db,'attempts',id))]);
    if(!snap.exists())return {attempt:null};
    const data=snap.data(),raw=Array.isArray(data.answers)?data.answers:[];
    const items=raw.map(x=>({prompt:x.question||'',response:x.response||'',correct:x.correct===true,
     expected:x.expected||'',explanation:x.explanation||'',points:x.correct?1:0}));
    return {attempt:{id,lessonId:'MTH12',score:Number(data.score||0),total:10,
     items,submitted:true,submittedAt:data.submittedAt?.toDate?.()?.toISOString?.()||'',xp:Number(attemptDoc.exists()?attemptDoc.data()?.xp||0:0)}};
   }
   const official=(window.__CLOUD_ATTEMPTS||[]).find(x=>x.id===id);
   let local=null;
   try{local=JSON.parse(localStorage.getItem('tim-math12-result-'+id)||'null');}catch(_){}
   if(local?.submitted&&local?.id===id){
    if(official&&Number.isFinite(official.xp)){
     local.xp=official.xp;
     local.xpPolicyPending=false;
    }
    return {attempt:local};
   }
   if(official?.correctionStatus==='released'&&official.answers?.length===10){
    return {attempt:{id,lessonId:'MTH12',score:official.score,total:10,
     items:official.answers.map(x=>({prompt:x.question,response:x.response,correct:x.correct,
      expected:x.expected,explanation:x.explanation})),submitted:true,xp:Number(official.xp||0)}};
   }
   return {attempt:null,completed:Boolean(official)};
  },
  spanishEntTrainingTask:async(id)=>{
   if(!/^ESE_L(?:0[1-9]|1[0-5]|16)_0[1-3]$/.test(String(id||'')))throw Error('Exercice espagnol inconnu.');
   if(window.TIM_ES12_STUDY?.isId(id)){
    const exercise=window.__TIM_DATA?.exercises?.find(x=>x.id===id);
    const task=window.TIM_ES12_STUDY.task(id,exercise);
    if(!task)throw Error('Les dix questions du 12 novembre ne sont pas encore disponibles dans le classeur.');
    return {task,completed:(window.__CLOUD_ATTEMPTS||[]).some(x=>x.id===id)};
   }
   const r=await cloudCallable('getSpanishEntTrainingTask')({id});
   if(!r.data?.task||r.data.task.questions?.length!==10)throw Error('Les dix questions sont indisponibles.');
   return r.data;
  },
  spanishEntTrainingPreview:async(id,answers,translationsUsed)=>{
   if(activeUser?.uid!==PARENT_UID)throw Error('Essai espagnol réservé au compte Parent.');
   if(!/^ESE_L(?:0[1-9]|1[0-5]|16)_0[1-3]$/.test(String(id||''))||
      !Array.isArray(answers)||answers.length!==10||
      !Array.isArray(translationsUsed)||translationsUsed.length!==10||
      translationsUsed.some(v=>typeof v!=='boolean')||
      answers.some(v=>!((Number.isInteger(v)&&v>=0&&v<=3)||
        (typeof v==='string'&&v.trim().length>0&&v.length<=200))))
    throw Error('Les dix réponses espagnoles sont nécessaires.');
   if(window.TIM_ES12_STUDY?.isId(id)){
    const report=(await cloudCallable('familyLegacyGrade')({id,answers,translationsUsed})).data;
    if(!report)throw Error('Les dix réponses sont nécessaires pour vérifier l’essai Parent.');
    return {...report,practice:true,saved:false,submitted:false,simulatedXp:report.xp,xp:0};
   }
   const r=await cloudCallable('previewSpanishEntTraining')({id,answers,translationsUsed});
   if(r.data?.practice!==true||r.data?.saved!==false||r.data?.xp!==0||
      !Number.isFinite(r.data.score)||r.data.score<0||r.data.score>10||
      !Array.isArray(r.data.items)||r.data.items.length!==10)
    throw Error('La correction de l’essai Parent espagnol est indisponible.');
   return r.data;
  },
  spanishEntTrainingSubmit:async(id,answers,translationsUsed)=>{
   if(activeUser?.uid!==TIM_UID)throw Error('Seul Tim peut valider.');
   if(!/^ESE_L(?:0[1-9]|1[0-5]|16)_0[1-3]$/.test(String(id||''))||
      !Array.isArray(answers)||answers.length!==10||
      !Array.isArray(translationsUsed)||translationsUsed.length!==10||
      translationsUsed.some(v=>typeof v!=='boolean')||
      answers.some(v=>!((Number.isInteger(v)&&v>=0&&v<=3)||(typeof v==='string'&&v.trim().length>0&&v.length<=200))))
      throw Error('Réponses incomplètes.');
   if(window.TIM_ES12_STUDY?.isId(id)){
    const exercise=window.__TIM_DATA?.exercises?.find(x=>x.id===id);
    if(exercise?.questions?.length!==10)throw Error('L’exercice du 12 novembre est absent de Firestore.');
    // Précharger la correction avant la soumission pour éviter un échec d'affichage
    // après une validation serveur déjà irréversible.
    const receipt=await cloudCallable('submitTimExercise')({id,answers,translationsUsed});
    if(receipt.data?.submitted!==true||![0,0.5,1].includes(receipt.data?.xp))
     throw Error('La validation Firebase n’a pas été confirmée. Ne recommence pas avant de vérifier la copie.');
    const localReport=(await cloudCallable('familyLegacyGrade')({id,answers,translationsUsed})).data;
    // Utiliser d'abord l'enregistrement direct si le serveur l'a confirmé.
    // Sinon : enregistrer le même compte via une fiche PRIVÉE de suivi 0 XP,
    // avec la fonction submitTimExercise déjà active. Ce n'est pas un devoir :
    // les trois fiches sont exclues des listes de résultats et des XP.
    let trackingSaved=receipt.data.translationTrackingSaved===true&&
      receipt.data.translationHelpCount===localReport.translationHelpCount;
    if(!trackingSaved)trackingSaved=await persistNov12TranslationHelp(id,localReport.translationHelpCount);
    const actualXP=receipt.data.xp;
    const report={...localReport,submitted:true,xp:actualXP,xpPolicyPending:actualXP!==localReport.xp,translationHelpSyncPending:!trackingSaved};
    window.TIM_ES12_STUDY.remember(id,report);
    try{await fetchAttempts(window.__TIM_DATA);}catch(error){
     console.warn('Résultats du 12 novembre à actualiser.',error?.message||error);
    }
    return report;
   }
   const r=await cloudCallable('submitSpanishEntTraining')({id,answers,translationsUsed});
   if(!r.data?.submitted||!Number.isFinite(r.data.score)||r.data.score<0||r.data.score>10||
      ![0,0.5,1].includes(r.data.xp)||
      !Array.isArray(r.data.items)||r.data.items.length!==10||
      !Number.isInteger(r.data.translationHelpCount))
      throw Error('La validation n’a pas été confirmée.');
   return r.data;
  },
  spanishEntTrainingProgress:async(id)=>{
   if(activeUser?.uid!==TIM_UID&&activeUser?.uid!==PARENT_UID)throw Error('Accès réservé à la famille.');
   if(id&&window.TIM_ES12_STUDY?.isId(id)){
    const known=(window.__CLOUD_ATTEMPTS||[]).find(a=>a.id===id);
    if(activeUser.uid===PARENT_UID){
     const [snapshot,helpDoc,attemptDoc]=await Promise.all([
      getDoc(doc(db,'privateAttempts',id)),
      getDoc(doc(db,'privateAttempts','TRH_'+id)),
      getDoc(doc(db,'attempts',id))
     ]);
     const result=snapshot.exists()?window.TIM_ES12_STUDY.officialReport(id,snapshot.data()):null;
     if(result)result.xp=Number(attemptDoc.exists()?attemptDoc.data()?.xp||0:0);
     // Le suivi est une donnée pédagogique, jamais une note :
     // son premier champ "response" contient le total de 0 à 10.
     const raw=helpDoc.exists()?helpDoc.data()?.answers?.[0]?.response:null;
     if(result&&/^(?:10|[0-9])$/.test(String(raw??'')))
      result.translationHelpCount=Number(raw);
     return {attempt:result};
    }
    const local=window.TIM_ES12_STUDY.saved(id);
    if(local){
     // Une fois la copie validée, réessayer uniquement le relevé privé manquant,
     // sans refaire ni re-noter l'exercice de Tim.
     if(local.translationHelpSyncPending===true&&Number.isInteger(local.translationHelpCount)){
      const saved=await persistNov12TranslationHelp(id,local.translationHelpCount);
      if(saved){
       local.translationHelpSyncPending=false;
       window.TIM_ES12_STUDY.remember(id,local);
      }
     }
     return {attempt:local};
    }
    const released=known?.correctionStatus==='released'&&known.answers?.length===10;
    return {attempt:released?window.TIM_ES12_STUDY.officialReport(id,known):null};
   }
   const response=await cloudCallable('getSpanishEntTrainingProgress')(id?{id}:{});
   if(id){
    if(!('attempt'in (response.data||{})))throw Error('Copie indisponible.');
   }else{
    if(!Array.isArray(response.data?.attempts))throw Error('Suivi des exercices indisponible.');
    // Les notes du 12 novembre sont déjà dans attempts et privateAttempts,
    // collections Firebase utilisées par les autres matières.
    const known=new Set(response.data.attempts.map(a=>a.id));
    for(const a of window.__CLOUD_ATTEMPTS||[]){
     if(!window.TIM_ES12_STUDY?.isId(a.id)||known.has(a.id))continue;
     const local=activeUser.uid===TIM_UID?window.TIM_ES12_STUDY.saved(a.id):null;
     response.data.attempts.push({id:a.id,lessonId:'10099~6400554',
      score:Number.isFinite(a.score)?a.score:(local?.score??null),total:10,xp:Number.isFinite(a.xp)?a.xp:(local?.xp??0),
      submittedAt:a.date,items:a.answers||[],category:'Entraînement du 12 novembre',
      ...(Number.isInteger(a.translationHelpCount)?{translationHelpCount:a.translationHelpCount}:{})});
    }
    // Ajouter les trois compteurs privés du 12/11, s'ils sont enregistrés.
    // Le suivi reste optionnel : son absence ne bloque jamais les notes.
    if(activeUser.uid===PARENT_UID){
     try{
      const ids=['ESE_L14_01','ESE_L14_02','ESE_L14_03'];
      const stats=await Promise.all(ids.map(x=>getDoc(doc(db,'privateAttempts','TRH_'+x))));
      for(const [i,snap] of stats.entries()){
       if(!snap.exists())continue;
       const raw=snap.data()?.answers?.[0]?.response;
       if(!/^(?:10|[0-9])$/.test(String(raw??'')))continue;
       const entry=response.data.attempts.find(a=>a.id===ids[i]);
       if(entry)entry.translationHelpCount=Number(raw);
      }
     }catch(error){console.warn('Compteurs espagnols indisponibles',error?.code||error?.message);}
    }
    window.__TIM_SPANISH_ENT_XP=response.data.attempts.map(item=>({
     id:item.id,xp:Number(item.xp||0),submittedAt:item.submittedAt||''
    }));
    document.dispatchEvent(new Event('tim-spanish-ent-xp-progress'));
   }
   return response.data;
  },
  trainingProgress:loadSpanishProgress,
  parentReport:async()=>{
   if(activeUser?.uid!==PARENT_UID)throw Error('Réservé au compte Parent.');
   const r=await cloudCallable('getParentReport')({});
   if(!Array.isArray(r.data?.attempts))throw Error('Archives Parent indisponibles.');
   return r.data;
  },
  mathBankImport:async(id,fragment)=>{
   if(activeUser?.uid!==PARENT_UID||window.__TIM_GUEST)throw Error('Import réservé au Parent.');
   if(!/^MT(?:0[1-9]|1[0-9]|2[0-3])$/.test(id)||!fragment||fragment.id!==id)
    throw Error('Banque de mathématiques invalide.');
   const r=await cloudCallable('importMathPrivateQuiz')({id,fragment});
   if(!r.data?.saved||r.data.id!==id)throw Error('Stockage privé non confirmé.');
   return r.data;
  },
  /* Devoirs ENT de mathématiques de Mme Pialet : correction côté serveur. */
  mathEntTask:async(id)=>{
   if(!['ME_ENT_PROGRAMMES','ME_ENT_THALES3'].includes(id))throw Error('Fiche de maths ENT inconnue.');
   const r=await cloudCallable('getMathEntTask')({id});
   if(!r.data?.task||!Array.isArray(r.data.task.fields)||
     r.data.task.fields.length!==(id==='ME_ENT_PROGRAMMES'?6:15))
    throw Error('Fiche ENT incomplète : aucune tentative utilisée.');
   return r.data;
  },
  mathEntSubmit:async(id,answers,bankVersion)=>{
   if(activeUser?.uid!==TIM_UID)throw Error('Seul Tim peut valider une fiche ENT.');
   if(!['ME_ENT_PROGRAMMES','ME_ENT_THALES3'].includes(id)||
      !Array.isArray(answers)||answers.length!==(id==='ME_ENT_PROGRAMMES'?6:15)||
      answers.some(x=>typeof x!=='string'||!x.trim()||x.length>160))
    throw Error('Toutes les réponses doivent être complétées.');
   if(typeof bankVersion!=='string'||!bankVersion.startsWith('math-ent-'))
    throw Error('Fiche périmée : recharge le classeur.');
   const r=await cloudCallable('submitMathEntTask')({id,answers,bankVersion});
   if(!r.data?.submitted||r.data.bankVersion!==bankVersion||
      !Number.isInteger(r.data.score)||r.data.score<0||r.data.score>10||
      ![0,.5,1].includes(r.data.xp)||r.data.items?.length!==answers.length)
    throw Error('La correction ENT n’a pas été confirmée.');
   return r.data;
  },
  mathEntPreviewSubmit:async(id,answers,bankVersion)=>{
   if(activeUser?.uid!==PARENT_UID)throw Error('Essai réservé au Parent.');
   if(!['ME_ENT_PROGRAMMES','ME_ENT_THALES3'].includes(id)||
      !Array.isArray(answers)||answers.length!==(id==='ME_ENT_PROGRAMMES'?6:15)||
      answers.some(x=>typeof x!=='string'||!x.trim()||x.length>160))
    throw Error('Toutes les réponses doivent être complétées.');
   const r=await cloudCallable('previewMathEntTask')({id,answers,bankVersion});
   if(r.data?.practice!==true||r.data.saved!==false||r.data.xp!==0||
      !Number.isInteger(r.data.score)||r.data.items?.length!==answers.length)
    throw Error('La correction de l’essai Parent est indisponible.');
   return r.data;
  },
  mathEntProgress:async(id)=>{
   if(activeUser?.uid!==TIM_UID&&activeUser?.uid!==PARENT_UID)throw Error('Accès réservé à Tim et au Parent.');
   const r=await cloudCallable('getMathEntProgress')(id?{id}:{});
   if(id){if(!('attempt' in (r.data||{})))throw Error('Copie non disponible.');}
   else if(!Array.isArray(r.data?.attempts))throw Error('Résultats ENT indisponibles.');
   return r.data;
  },
  mathTrainingTask:async(id)=>{
   if(!/^MT(?:0[1-9]|1[0-9]|2[0-3])$/.test(id))throw Error('Exercice de mathématiques invalide.');
   const r=await cloudCallable('getMathTrainingTask')({id});
   return r.data;
  },
  mathTrainingSubmit:async(id,answers,bankVersion)=>{
   if(activeUser?.uid!==TIM_UID)throw Error('Seul Tim peut valider une évaluation.');
   if(!/^MT(?:0[1-9]|1[0-9]|2[0-3])$/.test(id)||
      !Array.isArray(answers)||answers.length!==10)throw Error('Réponses invalides.');
   if(typeof bankVersion!=='string'||!bankVersion.startsWith('TIM-MATH-'))throw Error('Questionnaire périmé : recharge la page.');
   const r=await cloudCallable('submitMathTraining')({id,answers,bankVersion});
   if(!r.data?.submitted||r.data?.bankVersion!==bankVersion||!Number.isFinite(r.data?.xp)||!Number.isInteger(r.data?.score))
    throw Error('La note ne peut pas être confirmée.');
   return r.data;
  },
  mathTrainingProgress:async()=>{
   if(activeUser?.uid!==TIM_UID&&activeUser?.uid!==PARENT_UID)throw Error('Accès réservé à Tim et au Parent.');
   const r=await cloudCallable('getMathTrainingProgress')({});
   if(!Array.isArray(r.data?.attempts))throw Error('Historique des maths indisponible.');
   window.__TIM_MATH_PROGRESS={status:'ok',attempts:r.data.attempts};
   return window.__TIM_MATH_PROGRESS;
  },
  trainingSubmit:async(id,answers)=>{
   if(window.__TIM_GUEST||activeUser?.uid!==TIM_UID)throw Error('Seul Tim peut valider un entraînement.');
   if(!trainingId.test(id)||!Array.isArray(answers)||answers.length!==10)throw Error('Exercice invalide.');
   const ex=window.__TIM_DATA.exercises.find(q=>q.id===id);
   if(!ex)throw Error('Exercice pas encore publié dans Firebase.');
   // Reprise du service existant pour les devoirs : validation unique
   // et notation sur le serveur, aucune nouvelle fonction à déployer.
   const response=await cloudCallable('submitTimExercise')({id,answers});
   if(!response.data?.submitted||![0,0.5,1].includes(response.data?.xp))
    throw Error('Confirmation de validation et des XP non reçue.');
   await loadSpanishProgress();
   return {submitted:true,xp:response.data.xp,cloudSaved:true};
  },
  parentExercisePreview:async(id,answers)=>{
   if(activeUser?.uid!==PARENT_UID||window.__TIM_GUEST)throw Error('Essai réservé au Parent.');
   const ex=window.__TIM_DATA?.exercises?.find(x=>x.id===id);
   if(!ex||!Array.isArray(answers)||answers.length!==ex.questions?.length)
    throw Error('Questionnaire invalide.');
   const report=(await cloudCallable('previewParentExercise')({id,answers})).data;
   if(report?.id!==id||report.practice!==true||report.saved!==false||report.submitted!==false||
      report.xp!==0||!Number.isFinite(report.simulatedXp)||!Number.isFinite(report.score)||!Number.isFinite(report.total)||
      report.answers?.length!==answers.length)
    throw Error('Correction de l’essai non confirmée. Aucune copie de Tim n’a été modifiée.');
   return report;
  },
  mathTrainingPreview:async(id,answers,bankVersion)=>{
   if(activeUser?.uid!==PARENT_UID||window.__TIM_GUEST)throw Error('Essai réservé au Parent.');
   const report=(await cloudCallable('previewMathTraining')({id,answers,bankVersion})).data;
   if(report?.id!==id||report.practice!==true||report.saved!==false||report.submitted!==false||
      report.xp!==0||!Number.isFinite(report.simulatedXp)||report.bankVersion!==bankVersion||!Number.isFinite(report.score)||report.items?.length!==10)
    throw Error('Correction de l’essai mathématique non confirmée.');
   return report;
  },
  getSunday40Mission:async id=>{
   const response=await cloudCallable('getSunday40Mission')({id});return response?.data?.exercise;
  },
  mixedMissionPreview:async(id,answers,translationsUsed=[])=>{
   if(activeUser?.uid!==PARENT_UID)throw Error('Simulation réservée au Parent.');
   const ex=window.__TIM_DATA?.exercises?.find(x=>x.id===id);
   if(!ex||ex.questionBank!=='mixed-202611-v1'||
      !Array.isArray(answers)||answers.length!==ex.questions?.length||
      answers.some(a=>typeof a!=='string'||a.length>2000)||
      !Array.isArray(translationsUsed)||translationsUsed.length>answers.length)
    throw Error('Simulation Parent invalide.');
   const response=await cloudCallable('previewMixedChallenge')({id,answers,translationsUsed});
   const graded=response?.data;
   if(graded?.practice!==true||graded?.saved!==false||graded?.submitted!==false||
      graded?.xp!==0||!Number.isFinite(graded?.simulatedXp)||!Number.isFinite(graded?.score)||
      graded?.total!==answers.length||graded?.answers?.length!==answers.length)
    throw Error('Correction non confirmée : aucune note de Tim n’a été modifiée.');
   return graded;
  },
  // Devoir original ENT uniquement : réessai daté, note sans solution.
  // Le serveur conserve les copies/notes précédentes et attribue 0 XP.
  schoolHomeworkRetryStatus:async id=>{
   if(activeUser?.uid!==TIM_UID&&activeUser?.uid!==PARENT_UID)
    throw Error('Accès réservé à la famille.');
   const response=await cloudCallable('getTimSchoolHomeworkRetakes')({id});
   return response.data;
  },
  retrySchoolHomework:async(id,answers)=>{
   if(window.__TIM_READONLY_FALLBACK)throw Error('Service indisponible : aucune tentative ne doit être envoyée.');
   if(window.__TIM_GUEST||activeUser?.uid!==TIM_UID)
    throw Error('Seul Tim peut refaire un devoir scolaire.');
   const ex=window.__TIM_DATA.exercises.find(x=>x.id===id);
   if(!ex||ex.kind!=='school'||!Array.isArray(answers)||answers.length!==ex.questions.length)
    throw Error('Devoir scolaire ou réponses invalides.');
   const response=await cloudCallable('retryTimSchoolHomework')({id,answers});
   const data=response.data||{};
   if(data.submitted!==true||data.xp!==0||!Number.isFinite(data.score)||
      !Number.isFinite(data.total)||data.answers)
    throw Error('Nouvelle note non confirmée. Ne pas refaire une tentative sans actualiser le résultat.');
   return data;
  },
  submit:async(id,values,options={})=>{
   if(window.__TIM_READONLY_FALLBACK)throw Error('Service des résultats indisponible : aucune tentative ne peut être validée en lecture seule.');
   if(window.__TIM_GUEST||activeUser.uid!==TIM_UID)throw Error('Seul Tim peut valider les exercices.');
   const ex=window.__TIM_DATA.exercises.find(q=>q.id===id);
   if(!ex||!Array.isArray(values)||values.length!==ex.questions.length)throw Error('Exercice ou réponses invalides.');
   const translationsUsed=ex.questionBank==='mixed-202611-v1'?
     (Array.isArray(options.translationsUsed)?options.translationsUsed:[]):[];
    const reviewChanges=ex.questionBank==='mixed-202611-v1'?
     (Array.isArray(options.reviewChanges)?options.reviewChanges:[]):[];
    const response=await cloudCallable('submitTimExercise')({id,answers:values,translationsUsed,reviewChanges});
   const xp=Number(response.data?.xp||0);
   const released=response.data?.correctionStatus==='released'&&Array.isArray(response.data.answers)&&response.data.answers.length===ex.questions.length;
   return {id,date:new Date().toISOString(),title:ex.title,lesson:ex.lesson,xp,correctionLocked:!released,correctionStatus:released?'released':'pending-parent',answers:released?response.data.answers:[],score:released||ex.kind==='school'?Number(response.data.score):null,total:released||ex.kind==='school'?Number(response.data.total):null,needsReview:false,policyVersion:18,translationHelpCount:response.data?.translationHelpCount??null};
  },
  assignParentBonus:async sourceId=>{
   if(activeUser?.uid!==PARENT_UID)throw Error('Réservé au compte Parent.');
   const response=await cloudCallable('assignParentBonus')({sourceId});
   if(!response.data?.assigned)throw Error('Attribution non confirmée.');
   const fresh=await cloudCallable('getParentBonus')({});
   const assigned=fresh.data?.exercise;
   if(assigned?.id){
    window.__TIM_BONUS_PARENT=assigned;
    const old=window.__TIM_DATA.exercises.filter(x=>x.kind!=='bonus-parent');
    window.__TIM_DATA.exercises=[...old,assigned];
   }
   return response.data;
  },
  refresh:async()=>fetchAttempts(window.__TIM_DATA),
  entResumeVersion:3,
  publish:publishCoursePack,
  publishEntHomeworks,
  studyPracticeCorrections:async refs=>(await cloudCallable('getStudyPracticeCorrections')({refs})).data,
  preflightEntImport:async()=>{
   if(activeUser?.uid!==PARENT_UID||window.__TIM_GUEST)throw Error('Import réservé au Parent.');
   const result=(await cloudCallable('getFirestoreReadDiagnostics')({})).data;
   if(result?.readOnly!==true||![200,404].includes(result.documentHttpStatus)||result.collectionHttpStatus!==200)
    throw Error('Base indisponible : aucune publication lancée (document '+(result?.documentHttpStatus??'?')+', collection '+(result?.collectionHttpStatus??'?')+').');
   return result;
  },
  auditEntImport:async expected=>{
   if(activeUser?.uid!==PARENT_UID||window.__TIM_GUEST)throw Error('Audit réservé au Parent.');
   const result=(await cloudCallable('auditPublishedImport')(expected)).data;
   if(result?.mode!=='fresh-server-projections-read-only'||!result.roles)throw Error('Rapport de publication indisponible.');
   return result;
  },
  saveLesson:saveEditableLesson,
  attachments:makeAttachmentBridge(db,()=>activeUser,PARENT_UID,TIM_UID),
  saveSpanishEnt,
  saveSpanishTranslations,
  diagnose:runFirebaseDiagnostic,
  saveAlertWebhook,
  readAlertWebhook,
  notifyAlert,
  logout:async()=>signOut(auth)
 };
 // Les XP des exercices ENT doivent apparaître dès la connexion, même
 // si Tim n'a pas encore ouvert la matière Espagnol.
 window.__TIM_SPANISH_ENT_XP=[];
 window.__TIM_BRIDGE.spanishEntTrainingProgress().catch(error=>{
  console.warn('XP des exercices espagnols indisponibles :',error.code||error.message);
 });
 // Le suivi espagnol charge sans bloquer l'ouverture de la session.
 loadSpanishProgress().catch(()=>{});
 if(isParent){
  const panel=document.createElement('section');panel.id='parent-corrections';panel.style.cssText='margin:16px auto;padding:16px;max-width:850px;border:1px solid #6788b2;border-radius:16px;background:#14253e;color:white';
  panel.innerHTML='<h2>Résultats et copies de Tim</h2><p id="pending-corrections-status">Chargement…</p><div id="pending-corrections-list"></div>';
  document.getElementById('parent').append(panel);
  const refreshCorrections=async()=>{
   // Fonction locale également exercée par le test existant du suivi Parent.
   const formatCompletedAt=value=>{
    if(!value)return null;
    const date=typeof value?.toDate==='function'?value.toDate():
     Number.isFinite(value?.seconds)?new Date(value.seconds*1000):new Date(value);
    return date instanceof Date&&Number.isFinite(date.getTime())
     ?date.toLocaleString('fr-FR',{timeZone:'Europe/Paris',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})
     :null;
   };
   const status=panel.querySelector('#pending-corrections-status');
   const list=panel.querySelector('#pending-corrections-list');
   status.textContent='Actualisation du suivi des devoirs…';list.replaceChildren();
   let attempts=[],releaseServiceAvailable=true;
   try{
    // Conserver le circuit serveur et ses boutons quand il est opérationnel.
    const response=await cloudCallable('getParentReport')({});
    if(!Array.isArray(response.data?.attempts))throw Error('Réponse de suivi incomplète');
    attempts=response.data.attempts;
   }catch(serviceError){
    // Les notes sont déjà lisibles en Firestore par le parent authentifié.
    // Ne pas présenter une panne de fonctions comme une panne de la base.
    releaseServiceAvailable=false;
    try{
     const [submissions,privateNotes]=await Promise.all([
      getDocs(collection(db,'attempts')),
      getDocs(collection(db,'privateAttempts'))
     ]);
     const titles=new Map((window.__TIM_DATA?.exercises||[]).map(ex=>[ex.id,ex.title]));
     const grades=new Map(privateNotes.docs.map(d=>[d.id,d.data()]));
     attempts=submissions.docs.map(d=>{
      const data=d.data(),detail=grades.get(d.id)||{};
      return {
       id:d.id,
       title:String(detail.title||titles.get(d.id)||data.title||d.id),
       score:Number.isFinite(detail.score)?detail.score:null,
       total:Number.isFinite(detail.total)?detail.total:null,
       correctionStatus:data.correctionStatus==='released'?'released':'pending-parent',xp:Number(data.xp||0),submittedAt:data.submittedAt||detail.submittedAt||null
      };
     });
     // Les copies privées dont la tentative publique manquerait ne sont
     // jamais masquées : l'anomalie sera visible au compte Parent.
     for(const [id,data] of grades){
      if(attempts.some(a=>a.id===id))continue;
      attempts.push({
       id,title:String(data.title||titles.get(id)||id),
       score:Number.isFinite(data.score)?data.score:null,
       total:Number.isFinite(data.total)?data.total:null,
       correctionStatus:'pending-parent',orphan:true,submittedAt:data.submittedAt||null
      });
     }
    }catch(readError){
     status.textContent='Lecture des résultats Firebase indisponible. Réessaie après reconnexion.';
     const note=document.createElement('p');
     note.textContent='Les résultats ne sont pas effacés. Ce message signale seulement un échec de lecture de la base.';
     list.append(note);
     console.warn('Lecture directe du suivi Parent refusée :',readError.code||readError.message);
     return;
    }
   }
   // Le rapport du service ne renvoie pas la date de soumission : lire les
   // horodatages originaux, sans toucher aux tentatives ni aux notes.
   if(releaseServiceAvailable&&attempts.some(item=>!item.submittedAt)){
    try{
     const savedAttempts=await getDocs(collection(db,'attempts'));
     const savedDates=new Map(savedAttempts.docs.map(d=>[d.id,d.data().submittedAt||null]));
     attempts=attempts.map(item=>({...item,submittedAt:item.submittedAt||savedDates.get(item.id)||null}));
    }catch(dateError){
     console.warn('Dates de validation momentanément indisponibles :',dateError?.code||dateError?.message);
    }
   }
   // Les documents TRH_ sont de simples relevés de traduction. Ils ne sont
   // pas des exercices notés et ne doivent pas fausser les statistiques Parent.
   attempts=attempts.filter(a=>!/^TRH_ESE_L14_0[1-3]$/.test(String(a.id||'')));
   try{
    const relevant=attempts.filter(a=>/^ESE_L14_0[1-3]$/.test(String(a.id||'')));
    for(const item of relevant){
     if(Number.isInteger(item.translationHelpCount))continue;
     const snap=await getDoc(doc(db,'privateAttempts','TRH_'+item.id));
     const raw=snap.exists()?snap.data()?.answers?.[0]?.response:null;
     if(/^(?:10|[0-9])$/.test(String(raw??'')))item.translationHelpCount=Number(raw);
    }
   }catch(error){console.warn('Relevé de traduction temporairement inaccessible',error?.code||error?.message);}
   // Les évaluations mathématiques, comme les entraînements espagnols,
   // sont corrigées automatiquement : ne pas les mettre en "attente parent".
   // Elles disposent d'un enregistrement privé dédié dans Firestore.
   let mathRecords=[],mathUnavailable=false;
   try{
    const response=await cloudCallable('getMathTrainingProgress')({});
    if(!Array.isArray(response.data?.attempts))throw Error('Historique de mathématiques incomplet');
    mathRecords=response.data.attempts.filter(a=>
     /^MT(?:0[1-9]|1[0-9]|2[0-3])$/.test(String(a.id||'')));
   }catch(mathError){
    mathUnavailable=true;
    console.warn('Lecture du suivi mathématique indisponible :',mathError.code||mathError.message);
   }
   // Les 150 entraînements espagnols et les 23 évaluations de mathématiques
   // sont corrigés immédiatement ; le compteur "en attente" reste réservé
   // aux devoirs dont la correction doit être débloquée.
   const spanishTraining=id=>/^SP[QW]_L(?:0[1-9]|1[0-5])_0[1-5]$/.test(String(id||''));
   const gradedMission=id=>/^DAY_20\d{6}_\d{2}$|^WEEK_20\d{2}W\d{2}$|^SUNDAY(?:40)?_20\d{6}$|^SUNDAY_BILAN_20261115$/.test(String(id||''))||window.__TIM_DATA?.exercises?.some(e=>e.id===id&&e.kind==='bonus-day');
   attempts=attempts.filter(a=>a.id!=='DAY_20261108_01');
   const automatic=[...attempts.filter(a=>spanishTraining(a.id)||gradedMission(a.id)),...mathRecords];
   const schoolAttempts=attempts.filter(a=>!spanishTraining(a.id)&&!gradedMission(a.id));
   const pending=schoolAttempts.filter(a=>a.correctionStatus!=='released');
   const released=schoolAttempts.filter(a=>a.correctionStatus==='released');
   const validatedCount=attempts.length+mathRecords.length;
   status.textContent=pending.length+' devoir'+(pending.length>1?'s':'')+' en attente de correction\n'+validatedCount+' exercice'+(validatedCount>1?'s':'')+' validé'+(validatedCount>1?'s':'')+' en ligne'+(mathUnavailable?' (hors mathématiques momentanément indisponibles)':'');
   status.style.whiteSpace='pre-line';
   if(mathUnavailable){
    const info=document.createElement('p');
    info.textContent='Les résultats de mathématiques ne sont pas accessibles actuellement ; ils ne sont pas inclus dans le total ci-dessus. Réessaie après reconnexion.';
    info.style.cssText='font-size:14px;line-height:1.5;color:#ffd7a6';
    list.append(info);
   }
   if(!releaseServiceAvailable){
    const info=document.createElement('p');
    info.textContent='Consultation des résultats : disponible via Firebase. Autoriser ou reverrouiller les corrections nécessite toujours le service serveur, actuellement inaccessible. Les notes restent enregistrées.';
    info.style.cssText='font-size:14px;line-height:1.5;color:#d8e7ff';
    list.append(info);
   }
   if(!pending.length){
    const empty=document.createElement('p');empty.textContent='Aucun devoir en attente de correction.';list.append(empty);
   }
   const addLine=(item,isReleased,isAutomatic=false)=>{
    // Toutes les données de copies restent privées et sont lues uniquement
    // par le compte Parent : jamais de réponses ou de notes dans l'URL.
    const line=document.createElement('article');
    line.style.cssText='padding:14px;margin:12px 0;border:1px solid #526b8b;border-radius:13px;background:#1a304d;overflow-wrap:anywhere';
    const match=/^SP([QW])_(L(?:0[1-9]|1[0-5]))_0([1-5])$/.exec(String(item.id||''));
    const mathMatch=/^MT(0[1-9]|1[0-9]|2[0-3])$/.exec(String(item.id||''));
    const ex=window.__TIM_DATA?.exercises?.find(e=>e.id===item.id);
    const lesson=mathMatch?window.__TIM_DATA?.lessons?.find(l=>l.id==='MBIS'+mathMatch[1]):
      match?window.TIM_SPANISH_EDU?.[match[2]]:
      window.__TIM_DATA?.lessons?.find(l=>l.id===ex?.lesson);
    const isMission=gradedMission(item.id);
    const subject=mathMatch?'Mathématiques':match?'Espagnol':isMission?(ex?.questionBank==='mixed-202611-v1'?'Défi · '+(ex?.questions?.some(q=>q.subject==='EMC')?'8':ex?.questions?.some(q=>q.subject==='Français')?'7':ex?.questions?.some(q=>q.subject==='Histoire-géographie')?'6':ex?.questions?.some(q=>q.subject==='SVT')?'5':ex?.questions?.some(q=>q.subject==='Anglais')?'4':'3')+' matières':'Défi · Espagnol'):(ex?.subject||'Exercice');
    const lessonTitle=lesson?.name||lesson?.title||'';
    const exerciseTitle=match?(match[1]==='Q'?'QCM ':'Écriture ')+Number(match[3]):mathMatch?'Évaluation de la sous-leçon · '+mathMatch[1]:(item.title||'Exercice');
    const heading=document.createElement('strong');heading.textContent=subject+(lessonTitle?' · '+lessonTitle:'');
    heading.style.cssText='display:block;font-size:17px;color:#eef5ff';
    const summary=document.createElement('p');
    const score=Number.isFinite(item.score)&&Number.isFinite(item.total)?(item.total===40?(item.score/2).toLocaleString('fr-FR')+'/20':item.score+'/'+item.total):'Note indisponible';
    summary.textContent=exerciseTitle+' · '+score+' · '+(isAutomatic?'Corrigé immédiatement':isReleased?'Correction autorisée':'Correction en attente')+(isMission&&Number.isFinite(item.xp)?' · '+(item.xp>=0?'+':'')+item.xp+' XP':'');
    summary.style.cssText='margin:5px 0 10px;color:#cbd9ee';
    const completedAt=formatCompletedAt(item.submittedAt||item.date);
    const dateLine=document.createElement('p');
    dateLine.textContent=completedAt?'Réalisé le '+completedAt:'Date de réalisation non disponible';
    dateLine.style.cssText='margin:4px 0 10px;color:#cbd9ee;font-size:14px';
    line.append(heading,summary,dateLine);
    if((/^ESE_L14_0[1-3]$/.test(String(item.id||''))||ex?.questionBank==='mixed-202611-v1')&&Number.isInteger(item.translationHelpCount)){
     const help=document.createElement('p');
     help.textContent='Aide de traduction : '+item.translationHelpCount+' question(s) sur 10, sans pénalité.';
     help.style.cssText='margin:5px 0 10px;color:#cbd9ee';
     line.append(help);
    }
    if(item.orphan){
     const warning=document.createElement('small');
     warning.textContent='Détail enregistré, tentative associée introuvable.';
     line.append(warning);
    }
    if(releaseServiceAvailable&&!isAutomatic){
     const action=document.createElement('button');action.type='button';
     action.textContent=isReleased?'Reverrouiller':'Débloquer la correction';
     action.onclick=async()=>{
      action.disabled=true;
      try{
       await cloudCallable('setParentCorrectionRelease')({id:item.id,released:!isReleased});
       await refreshCorrections();
      }catch(error){
       action.disabled=false;
       alert('Modification non confirmée : fonction Firebase de contrôle indisponible. La note n’a pas été changée.');
      }
     };
     line.append(action);
    }
    const view=document.createElement('button');view.type='button';
    view.textContent='Voir la copie et les réponses';
    view.style.cssText='display:block;padding:10px 13px;margin:7px 0;border-radius:9px;border:1px solid #adcaed;background:#f0f5ff;color:#21385b;font-weight:750;max-width:100%;white-space:normal;text-align:left';
    const copy=document.createElement('div');copy.hidden=true;
    copy.style.cssText='padding:13px 0 3px;border-top:1px solid #58718e;margin-top:12px';
    let loaded=false;
    const note=(value,style='')=>{
     const p=document.createElement('p');p.textContent=String(value??'');
     p.style.cssText='margin:5px 0 10px;white-space:pre-wrap;'+style;copy.append(p);
    };
    view.onclick=async()=>{
     if(!copy.hidden){copy.hidden=true;view.textContent='Voir la copie et les réponses';return;}
     copy.hidden=false;view.textContent='Masquer la copie';
     if(loaded)return;
     note('Chargement de la copie enregistrée…');
     try{
      if(mathMatch){
       // Le même bouton "Voir la copie" fonctionne pour les mathématiques.
       // Le relevé provient de l'API sécurisée, sans contacter de service public.
       const record=item;
       copy.replaceChildren();
       if(!Array.isArray(record.items)||!record.items.length){
        note('La copie détaillée est momentanément indisponible. Actualise les résultats.');
        return;
       }
       const when=new Date(record.submittedAt||'');
       if(Number.isFinite(when.getTime()))
        note('Validé le '+when.toLocaleString('fr-FR',{timeZone:'Europe/Paris'}),'font-size:13px;color:#c3d8f2');
       const mathXp=Number(record.xp??0),mathXpLabel=(mathXp>0?'+':'')+mathXp.toLocaleString('fr-FR');
       note('Note : '+(record.total===40?(record.score/2).toLocaleString('fr-FR')+'/20':record.score+'/'+record.total)+' · '+mathXpLabel+' XP','font-weight:800;font-size:17px');
       const errors=record.items.filter(q=>q.correct===false);
       note(errors.length?
         'Bilan : '+errors.length+' erreur'+(errors.length>1?'s':'')+'. Relire la leçon BIS « '+(lesson?.title||'Mathématiques')+' » et le cours ENT du même chapitre.':
         'Bilan : toutes les réponses sont correctes.','font-weight:600');
       for(const [index,answer] of record.items.entries()){
        const section=document.createElement('section');
        section.style.cssText='margin:12px 0;padding:10px 12px;background:#203954;border:1px solid #506781;border-radius:10px';
        const question=document.createElement('strong');
        question.textContent=(index+1)+'. '+String(answer.prompt||'Question');
        question.style.cssText='display:block;margin-bottom:7px';
        const given=document.createElement('p');
        given.textContent='Réponse de Tim : '+String(answer.response??'');
        given.style.cssText='margin:0 0 5px';
        const result=document.createElement('p');
        result.textContent=answer.correct?'Bonne réponse':'Réponse à revoir';
        result.style.cssText='font-weight:700;margin:0;color:'+(answer.correct?'#a4e9c8':'#ffb6a7');
        section.append(question,given,result);
        if(!answer.correct&&answer.expected!==undefined){
         const expected=document.createElement('p');
         expected.textContent='Réponse attendue : '+String(answer.expected);
         section.append(expected);
        }
        const explain=document.createElement('p');
        explain.textContent=String(answer.explanation||'Revoir la sous-leçon.');
        section.append(explain);copy.append(section);
       }
       loaded=true;
       return;
      }
      // Le service de résumé peut être indisponible : les copies sont déjà
      // lisibles dans privateAttempts via les règles Firestore Parent.
      const [privateDoc,attemptDoc]=await Promise.all([
       getDoc(doc(db,'privateAttempts',item.id)),
       getDoc(doc(db,'attempts',item.id))
      ]);
      copy.replaceChildren();
      if(!privateDoc.exists()){
       note('La copie détaillée n’est pas disponible dans Firebase pour cet exercice.');
       return;
      }
      const record=privateDoc.data();
      const dateValue=attemptDoc.exists()?attemptDoc.data()?.submittedAt:record?.submittedAt;
      const date=dateValue?.toDate?.();
      if(date instanceof Date&&!Number.isNaN(date.getTime()))
       note('Validé le '+date.toLocaleString('fr-FR',{timeZone:'Europe/Paris'}),'font-size:13px;color:#c3d8f2');
      if(Number.isFinite(record.score)&&Number.isFinite(record.total)){
       const gained=attemptDoc.exists()?Number(attemptDoc.data()?.xp):Number(item.xp);
       note('Note : '+(record.total===40?(record.score/2).toLocaleString('fr-FR')+'/20':record.score+'/'+record.total)+(isMission&&Number.isFinite(gained)?' · '+(gained>=0?'+':'')+gained+' XP':''),'font-weight:800;font-size:17px');
      }
      if(/^ESE_L14_0[1-3]$/.test(String(item.id||''))){
       note(Number.isInteger(record.translationHelpCount)?
        'Traduction française affichée pour '+record.translationHelpCount+' question(s) sur 10, sans pénalité.':
        'Nombre de traductions non enregistré pour cette copie ; aucune valeur estimée.',
        'font-size:14px;color:#cbd9ee');
      }
      if(ex?.questionBank==='mixed-202611-v1'){
        note(Number.isInteger(record.translationHelpCount)?
         'Traduction des énoncés : '+record.translationHelpCount+' question(s), sans pénalité.':
         'Compteur de traduction indisponible.',
         'font-size:14px;color:#cbd9ee');
        note('Relecture : '+Number(record.reviewChangeCount||0)+' réponse(s) modifiée(s) avant la validation.',
         'font-size:14px;color:#cbd9ee');
      }
      const answers=Array.isArray(record.answers)?record.answers:[];
      if(!answers.length){
       note('Les questions et les réponses de cette tentative ne sont pas conservées dans ce dossier.');
       loaded=true;return;
      }
      const training=match?(await cloudCallable('familySpanishLegacyTask')({id:item.id})).data:null;
      for(const [index,answer] of answers.entries()){
       const exerciseQuestion=ex?.questions?.[index];
       const taskQuestion=training?.questions?.[index];
       let response=String(answer.response??'');
       if(ex?.questionBank==='mixed-202611-v1'&&exerciseQuestion?.type==='reason'){
        response='Méthode : '+String(answer.methodResponse||'')+
         '\nCalcul : '+String(answer.calculationResponse||'')+
         '\nConclusion : '+String(answer.conclusionResponse||'');
       }
       // Un QCM sauvegarde l'index du choix : afficher sa vraie réponse,
       // pas le numéro de case coché (0, 1, 2 ou 3).
       const choices=taskQuestion?.type==='mc'?taskQuestion.choices:
        exerciseQuestion?.type==='mc'?exerciseQuestion.options:null;
       if(Array.isArray(choices)&&/^\d+$/.test(response)&&choices[Number(response)]!==undefined)
        response=String(choices[Number(response)]);
       else if(/^\d+$/.test(response)&&answer.expected!==undefined&&!/^\d+$/.test(String(answer.expected)))
        response='Choix n°'+(Number(response)+1)+' (libellé non conservé dans la copie)';
       const section=document.createElement('section');
       section.style.cssText='margin:12px 0;padding:10px 12px;background:#203954;border:1px solid #506781;border-radius:10px';
       const question=document.createElement('strong');
       question.textContent=(index+1)+'. '+String(answer.question||answer.prompt||taskQuestion?.prompt||exerciseQuestion?.q||'Question');
       question.style.cssText='display:block;margin-bottom:7px';
       const responseLine=document.createElement('p');responseLine.textContent='Réponse de Tim : '+response;
       responseLine.style.cssText='margin:0 0 5px;white-space:pre-wrap';
       section.append(question,responseLine);
       const result=document.createElement('p');
       result.textContent=ex?.questionBank==='mixed-202611-v1'?
        'Points : '+Number(answer.points||0).toLocaleString('fr-FR')+'/1 · '+(answer.correct?'Réussi':'À revoir'):
        answer.correct===true?'Bonne réponse':answer.correct===false?'Réponse à revoir':'Réponse enregistrée';
       result.style.cssText='font-weight:700;margin:0;color:'+(answer.correct===false?'#ffb6a7':'#a4e9c8');
       section.append(result);
       if(answer.correct===false&&answer.expected!==undefined){
        const expected=document.createElement('p');
        expected.textContent='Réponse attendue : '+String(answer.expected);
        expected.style.cssText='margin:6px 0 0';section.append(expected);
       }
       if(ex?.questionBank==='mixed-202611-v1'){
        const explanation=document.createElement('p');
        explanation.textContent='Explication : '+String(answer.explanation||'Relire la leçon.');
        section.append(explanation);
        if(exerciseQuestion?.type==='reason'){
         const steps=document.createElement('p');
         steps.textContent='Méthode : '+(answer.methodCorrect?'correcte':'à revoir')+
          ' · Calcul : '+(answer.calculationCorrect?'correct':'à revoir')+
          ' · Conclusion : '+(answer.conclusionCorrect?'correcte':'à revoir');
         section.append(steps);
        }
        const lesson=document.createElement('p');
        lesson.textContent='Leçon à revoir : '+String(answer.lessonId||exerciseQuestion?.lessonId||'');
        section.append(lesson);
       }
       copy.append(section);
      }
      if(ex?.questionBank==='mixed-202611-v1'&&Array.isArray(record.reviewChanges)&&record.reviewChanges.length){
       note('Réponses modifiées pendant la relecture :','font-weight:800');
       const format=v=>{try{
        const x=JSON.parse(String(v));
        if(x&&typeof x==='object'&&('c'in x||'s'in x))
         return 'Méthode n° '+(Number(x.m)+1)+' ; calcul : '+String(x.c||'')+' ; conclusion : '+String(x.s||'');
       }catch{}return String(v||'Non répondue');};
       for(const change of record.reviewChanges){
        note('Question '+(change.questionIndex+1)+'\nAvant : '+format(change.before)+'\nAprès : '+format(change.after));
       }
      }
      loaded=true;
     }catch(error){
      copy.replaceChildren();
      note('Impossible de charger la copie pour le moment. Réessaie après reconnexion.');
      console.warn('Copie Parent indisponible :',error.code||error.message);
     }
    };
    line.append(view,copy);
    list.append(line);
   };
   automatic.forEach(x=>addLine(x,true,true));
   released.forEach(x=>addLine(x,true));
   pending.forEach(x=>addLine(x,false));
   const reload=document.createElement('button');reload.type='button';
   reload.textContent='Actualiser les résultats';
   reload.style.cssText='padding:10px 15px;margin-top:12px;border-radius:8px;border:1px solid #93b1e1;background:#f0f5ff;color:#1c3157;font-weight:700;cursor:pointer';
   reload.onclick=async()=>{reload.disabled=true;await refreshCorrections();};
   list.append(reload);
  };
  refreshCorrections();
 }
 document.getElementById('login-form').hidden=false;
 access.hidden=true;document.body.classList.add('ready');
 document.getElementById('account-name').textContent=isParent?'Espace parent — compte connecté':window.__TIM_READONLY_FALLBACK?'Espace Tim — lecture seule, résultats indisponibles':'Espace Tim — compte connecté';
 if(window.__TIM_READONLY_FALLBACK){const notice=document.createElement('div');notice.setAttribute('role','alert');notice.textContent='Service temporairement indisponible : consultation des cours uniquement. Résultats non actualisés ; aucune validation possible.';notice.style.cssText='padding:12px;background:#ffe08e;color:#172638;text-align:center';document.body.prepend(notice);}
 if(isParent&&window.__TIM_PARENT_HISTORY!=='ready'){
  const banner=document.createElement('p');banner.id='parent-history-state';banner.setAttribute('role','status');
  banner.textContent=window.__TIM_PARENT_HISTORY==='loading'?'Chargement des résultats de Tim. Les cours et exercices sont déjà ouverts.':'Résultats de Tim indisponibles pour le moment. Les cours et exercices restent consultables.';
  banner.style.cssText='padding:10px;text-align:center;background:#ffe08e;color:#172638';
  document.getElementById('parent').prepend(banner);
 }
 document.querySelectorAll('[data-nav="parent"]').forEach(el=>el.hidden=!isParent);
 document.getElementById('logout-button').onclick=()=>{try{sessionStorage.removeItem(TIM_CATALOGUE_KEY);}catch{}return signOut(auth);};
 const sc=document.createElement('script');sc.src='./app.js?v=ameliorations-pedago-20261226&ui=lecons4-20261204&lecture=unique-20261204&exercices=maths-20261204&accueil=compact-20261204&xp=semaine-20261204&defis=grand-format-20261204&defis-fluides=20261204&invite=accueil-commun-20261204&ent-revision=20261207-v3&maths=maths-rangement-20261208&parent=parent-commun-20261208&layout=parent-pages-v2&es=espagnol-rangement-20261208&access=stable-20261208&pc=physique-rangement-20261208&en=anglais-rangement-20261208&free=anglais-libre-20261208&exmenu=mobile-20261208&study=20261214-v6&parentPractice=20261219-v2&sun40=20261220-v1';sc.onerror=()=>{stopApp();message('Le module pédagogique du classeur n’a pas chargé.');};
 sc.addEventListener('load',()=>{try{window.TIM_INTRO_SHOW?.();}catch(e){console.warn('Animation d’ouverture indisponible :',e);}}); // Inconditionnel : l'accueil Tim n'affiche pas .mission-hero (réservé Parent/Invité), l'ancien test privait Tim d'animation.
 document.body.append(sc);appLoaded=true;
}

// Netlify Drop: Firebase Web config (public client identifiers, never passwords).
const CONFIG_STORAGE_KEY='mi-espanol-firebase-web-config';
function parseFirebaseConfig(s){
  let c;if(s&&typeof s==='object'){c=s;}else try{c=JSON.parse(s);}catch(_){c={};for(const m of s.matchAll(/(apiKey|authDomain|projectId|appId|messagingSenderId|storageBucket|measurementId|appCheckSiteKey)\s*:\s*["']([^"']+)["']/g))c[m[1]]=m[2];}
  if(!c || c.projectId!=='classeur-ba3e7' || !c.apiKey || !c.authDomain || !c.appId) throw Error('Configuration incomplète ou projet différent de classeur-ba3e7.');
  // L'authentification Firebase peut être initialisée sans App Check ; les fonctions protégées restent indisponibles sans sa clé.
  return c;
}
function shareAddress(c){return location.origin+location.pathname+'#fb='+encodeURIComponent(JSON.stringify(c));}
function configureHelp(){
  const p=document.createElement('details');p.id='firebase-setup';const summary=document.createElement('summary');summary.textContent='Configuration de la connexion privée (parent)';p.append(summary);document.getElementById('login-form').hidden=true;p.style.cssText='margin-top:14px;border-top:1px solid #dde4ee;padding-top:12px';
  const tip=document.createElement('p');tip.textContent='Pour utiliser ton projet Classeur, copie le bloc firebaseConfig depuis Firebase > Paramètres du projet > Tes applications > Espanol Tim. Les valeurs de configuration sont des identifiants publics du site, jamais un mot de passe.';
  const t=document.createElement('textarea');t.id='firebase-config-text';t.rows=9;t.placeholder='Colle ici le bloc const firebaseConfig = { apiKey: "...", authDomain: "...", projectId: "classeur-ba3e7", appId: "..." };';t.style.cssText='width:100%;border:1px solid #bbc6d6;border-radius:12px;padding:12px;background:#fff;color:#12223d;font-size:12px';
  const b=document.createElement('button');b.textContent='Enregistrer la configuration';b.onclick=()=>{try{const c=parseFirebaseConfig(t.value);localStorage.setItem(CONFIG_STORAGE_KEY,JSON.stringify(c));location.href=shareAddress(c);}catch(e){message(e.message);}};
  p.append(tip,t,b);access.append(p);message('Visite en invité disponible. La connexion privée nécessite la configuration Firebase sur ce téléphone.',true);
}
function installShareLink(c){
  if(document.getElementById('share-setup-link'))return;
  const b=document.createElement('button');b.id='share-setup-link';b.type='button';b.style.cssText='margin-top:12px;background:#e9edff;color:#3b49ae;';b.textContent='Copier le lien pour l’iPhone de Tim';
  b.onclick=async()=>{try{await navigator.clipboard.writeText(location.origin+location.pathname);b.textContent='Lien copié';}catch(e){message('Impossible de copier automatiquement : ouvre la page dans Chrome.');}};
  access.append(b);
}
// Firebase Web identifiers are public; no user credentials are stored in source.
const DEFAULT_FIREBASE_CONFIG={
  apiKey:'AIzaSyBjKcuPZ5AcaHiZ44-3W1yIQzAun9mZH9c',
  authDomain:'classeur-ba3e7.firebaseapp.com',
  projectId:'classeur-ba3e7',
  storageBucket:'classeur-ba3e7.firebasestorage.app',
  messagingSenderId:'418090384222',
  appId:'1:418090384222:web:4e2c1e264fdd7352e02dcf'
};
function loadConfiguredFirebase(){
  // A previously saved App Check site key is retained if present.
  let saved={};
  try{
    const stored=localStorage.getItem(CONFIG_STORAGE_KEY);
    if(stored){const candidate=JSON.parse(stored);if(candidate?.projectId===DEFAULT_FIREBASE_CONFIG.projectId)saved=candidate;}
    if(location.hash.startsWith('#fb=')){
      const candidate=parseFirebaseConfig(decodeURIComponent(location.hash.slice(4)));
      saved=candidate;
      localStorage.setItem(CONFIG_STORAGE_KEY,JSON.stringify(candidate));
      history.replaceState(null,'',location.pathname+location.search);
    }
  }catch(e){console.warn('Configuration personnalisée ignorée :',e);}
  return parseFirebaseConfig({...DEFAULT_FIREBASE_CONFIG,...saved});
}
try{
 const cfg=loadConfiguredFirebase();
 if(!cfg){
  document.getElementById('tim-enter').addEventListener('click',()=>message('Configuration Firebase nécessaire pour la connexion de Tim.'));
  document.getElementById('parent-enter').addEventListener('click',()=>message('Configuration Firebase nécessaire pour la connexion Parent.'));
  throw {setupWaiting:true};
 }
 installShareLink(cfg);
 const app=initializeApp(cfg);auth=getAuth(app);db=getFirestore(app);
 const appCheckSiteKey=String(cfg.appCheckSiteKey||'').trim();
 if(appCheckSiteKey){initializeAppCheck(app,{provider:new ReCaptchaV3Provider(appCheckSiteKey),isTokenAutoRefreshEnabled:true});}
 else {console.info('App Check absent : les fonctions Firebase directes nécessitent sa clé. Le serveur Cloudflare utilise les jetons Firebase signés si ce service est configuré.');}
 functionsApi=getFunctions(app,'europe-west1');
 form.addEventListener('submit',async(e)=>{
  e.preventDefault();button.disabled=true;message('Connexion en cours…');
  try{if(!selectedRole)throw new Error('Choisir un espace');const credential=await signInWithEmailAndPassword(auth,document.getElementById('login-email').value.trim(),document.getElementById('login-password').value);if(credential.user.uid!==(selectedRole==='tim'?TIM_UID:PARENT_UID)){await signOut(auth);throw new Error('Mauvais espace');}document.getElementById('login-password').value='';}
  catch(e){message('Connexion refusée : vérifie ton adresse et ton mot de passe.');}finally{button.disabled=false;}
 });
 document.getElementById('logout-button').onclick=()=>signOut(auth);
 onAuthStateChanged(auth,async(user)=>{
  if(window.__TIM_GUEST)return;
  if(!user){try{sessionStorage.removeItem(TIM_CATALOGUE_KEY);}catch{}document.getElementById('tim-course-unavailable')?.remove();if(appLoaded){window.location.reload();return;}stopApp();document.getElementById('login-form').hidden=!selectedRole;roleChoices.hidden=Boolean(selectedRole);message('Choisis Invité, Tim ou Parent.',true);return;}
  if(!selectedRole){
   // Ne pas ouvrir automatiquement un espace privé sans choix explicite.
   roleChoices.hidden=false;form.hidden=true;message('Choisis Invité, Tim ou Parent.',true);return;
  }
  const expected=selectedRole==='tim'?TIM_UID:PARENT_UID;
  if(user.uid!==expected){await signOut(auth);message('Ce compte ne correspond pas à l’espace choisi.');return;}
  await startSession(user);
 });
}catch(err){if(!err.setupWaiting){stopApp();message('Impossible d’ouvrir Firebase : '+(err.message||'Erreur de configuration'));}}
