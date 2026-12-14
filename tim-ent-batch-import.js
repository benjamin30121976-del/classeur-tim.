/* Import de LOT ENT unifié, sans inventer d'accès ENT.
 * ZIP préparé à partir des collectes Termux, leçons rédigées et vérifiées.
 * Tous les PDF restent PRIVÉS, importés uniquement après confirmation Parent.
 */
(function(){'use strict';
const $=(tag,txt,cls)=>{const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;if(cls)el.className=cls;return el;};
const ID=/^[A-Za-z][A-Za-z0-9_-]{1,35}$/;
const SHA=/^[0-9a-f]{64}$/i;
const DATE=/^20\d\d-\d\d-\d\d$/;
const validDate=value=>DATE.test(String(value||''))&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
const subjects=new Set(['Espagnol','Mathématiques','Physique-chimie','Anglais','SVT','Histoire-géographie','Français']);
const TYPES={'pdf':'application/pdf','png':'image/png','jpg':'image/jpeg','jpeg':'image/jpeg',
 'webp':'image/webp','gif':'image/gif','docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
 'odt':'application/vnd.oasis.opendocument.text','txt':'text/plain'};
const limit=4*1024*1024;
function fail(message){throw Error(message);}
const unique=x=>new Set(x).size===x.length;
const str=x=>String(x??'').trim();
function validQuestions(ex){
 const count=['weekly','sunday'].includes(ex.kind)?20:10;
 if(!Array.isArray(ex.questions)||
    (ex.kind==='school'?(ex.questions.length<1||ex.questions.length>20):ex.questions.length!==count))
  return false;
 return ex.questions.every(q=>{
  if(!str(q.q)||str(q.why).length<30)return false;
  if(q.diagramSvg!==undefined){
   const svg=q.diagramSvg,alt=str(q.diagramAlt),subject=q.subject||ex.subject;
   if(!['Mathématiques','Physique-chimie','SVT'].includes(subject)||
      typeof svg!=='string'||svg.length>25000||alt.length<8||
      !/^\s*(?:<\?xml[^>]*>\s*)?<svg[\s>]/i.test(svg)||
      /<\s*(?:style|a|script|foreignObject|iframe|object|embed|video|audio|image|use|animate|set|feImage)\b/i.test(svg)||
      /\bon\w+\s*=|\b(?:href|xlink:href)\s*=|url\s*\(|@import|javascript:/i.test(svg))
    return false;
  }
  if(q.type==='text')return Boolean(str(q.right));
  if(q.type==='mc')return Array.isArray(q.options)&&q.options.length===4&&
   unique(q.options.map(x=>str(x).toLowerCase()))&&Number.isInteger(q.right)&&q.right>=0&&q.right<4;
  return false;
 });
}
function checkPack(pack,manifest,existing={lessons:[],exercises:[]}){
 if(manifest?.schema!=='tim-ent-batch-v1')fail('Format de manifeste inconnu.');
 const lessons=pack?.lessons,exercises=pack?.exercises,docs=manifest.documents,homework=manifest.homework;
 if(!Array.isArray(lessons)||!Array.isArray(exercises)||!Array.isArray(docs)||!Array.isArray(homework)||
    !Array.isArray(manifest.sources))fail('Lot incomplet : cours, exercices, devoirs, sources ou documents absents.');
 if(lessons.length+exercises.length>120)fail('Lot supérieur à 120 fiches, fractionnement nécessaire.');
 if(docs.length>150)fail('Lot supérieur à 150 pièces jointes.');
 const all=[...lessons,...exercises],ids=all.map(x=>x.id);
 if(!unique(ids)||ids.some(x=>!ID.test(str(x))))fail('Identifiants de leçons/exercices invalides ou doublés.');
 const existingLessons=new Map((existing.lessons||[]).map(x=>[x.id,x]));
 const existingEx=new Map((existing.exercises||[]).map(x=>[x.id,x]));
 const already=[];
 function same(a,b){
  const clean=x=>JSON.stringify(Object.fromEntries(Object.entries(x)
   .filter(([k])=>!['publishedAt','savedAt','revisionId'].includes(k))),(_,value)=>value&&typeof value==='object'&&!Array.isArray(value)?Object.fromEntries(Object.keys(value).sort().map(k=>[k,value[k]])):value);
  return clean(a)===clean(b);
 }
 for(const lesson of lessons){
  if(lesson.timEntBatch!==true||!['ent','bis'].includes(lesson.kind)||!str(lesson.entId)||
     !str(lesson.chapter)||!str(lesson.title)||!str(lesson.subject)||!Array.isArray(lesson.blocks)||!lesson.blocks.length||
     !lesson.help||!str(lesson.help.simple)||!Array.isArray(lesson.help.steps)||!lesson.help.steps.some(str))
   fail('Leçon ENT/BIS incomplète : '+lesson.id);
  const current=existingLessons.get(lesson.id);
  // Les révisions sont affichées sous leur ID canonique. Comparer leur
  // contenu physique avant d'ignorer un lot déjà publié.
  const revised=lesson.replacesId&&existingLessons.get(lesson.replacesId);
  if(current){
   if(!same(current,lesson))fail('Leçon déjà publiée mais différente : '+lesson.id);
   already.push(lesson.id);
  }else if(revised?.revisionId===lesson.id){
   if(!same({...revised,id:lesson.id,replacesId:lesson.replacesId},lesson))
    fail('Révision déjà publiée mais différente : '+lesson.id);
   already.push(lesson.id);
  }
 }
 for(const ex of exercises){
  if(ex.timEntBatch!==true||!str(ex.title)||!validQuestions(ex))fail('Exercice sans dix corrections pédagogiques : '+ex.id);
  if(ex.questions.some(q=>['Espagnol','Anglais'].includes(q.subject||ex.subject)&&!str(q.fr||q.translationFr)))
   fail('Traduction française manquante pour un énoncé anglais/espagnol : '+ex.id);
  if(!['training','homework-bonus','school','daily','weekly','sunday','bonus-day'].includes(ex.kind))fail('Catégorie d’exercice non prise en charge dans ce lot : '+ex.id);
  if(ex.kind==='school'&&
     (ex.category!=='school'||ex.entHomeworkOriginal!==true||ex.homeworkBonus===true||
      !validDate(ex.homeworkDue)||!Array.isArray(ex.linkedHomework)||!ex.linkedHomework.length||
      !manifest.homework.some(h=>h.due===ex.homeworkDue&&h.subject===ex.subject&&
       ex.linkedHomework.map(String).includes(String(h.entId)))))
   fail('Devoir scolaire : énoncé original et échéance ENT vérifiables obligatoires : '+ex.id);
  if(ex.kind==='training'&&(ex.category!=='training'||ex.homeworkBonus===true))
   fail('Catégorie entraînement invalide : '+ex.id);
  if(['daily','weekly','sunday'].includes(ex.kind)&&
     (ex.category!=='challenge'||!validDate(ex.period)||
      !Array.isArray(ex.realLessons)||!ex.realLessons.length||
      new Set(ex.questions.map(q=>str(q.subject))).size<2))
   fail('Défi ENT sans date, barème ou leçons sources : '+ex.id);
  // Défis bonus libres : tous visibles dès publication et sans date d'ouverture.
  // Un champ period éventuel est informatif et ne limite pas l'accès.
  if(ex.kind==='bonus-day'&&
     (ex.category!=='bonus'||ex.homeworkBonus===true||ex.questions.length!==10||
      !Array.isArray(ex.realLessons)||!ex.realLessons.length||
      new Set(ex.questions.map(q=>str(q.subject))).size<2))
   fail('Défi bonus : barème, mélange ou corrigé invalide : '+ex.id);
  if(ex.kind==='homework-bonus'&&
     (ex.homeworkBonus!==true||ex.category!=='bonus'||!validDate(ex.homeworkDue)||!ex.linkedHomework?.length))
   fail('Lien ENT ou échéance du bonus absent : '+ex.id);
  if(!lessons.some(l=>l.id===ex.lesson)&&!existingLessons.has(ex.lesson))
   fail('Leçon de rattachement absente : '+ex.id);
  if(existingEx.has(ex.id)){
   if(!same(existingEx.get(ex.id),ex))fail('Exercice déjà publié mais différent : '+ex.id);
   already.push(ex.id);
  }
 }
 const dailyTarget=Number(manifest.dailyTrainingRequired||0);
 if(!Number.isInteger(dailyTarget)||dailyTarget<0||dailyTarget>5)
   fail('Nombre d’entraînements quotidiens invalide.');
 const dailyCount=exercises.filter(e=>e.kind==='training'&&e.practiceRole==='daily-review').length;
 if(dailyCount<dailyTarget)fail('Entraînements quotidiens manquants : '+dailyCount+'/'+dailyTarget);
 const hIds=homework.map(h=>String(h.entId));
 if(!unique(hIds))fail('Devoir ENT dupliqué.');
 for(const h of homework){
  if(!str(h.entId)||!validDate(h.due)||!subjects.has(h.subject)||!str(h.title)||str(h.title).length>200||
     (h.previousDue!==undefined&&!validDate(h.previousDue))||
     (h.attachments!==undefined&&!Array.isArray(h.attachments)))
   fail('Devoir ENT sans matière/date/intitulé : '+h.entId);
  if(!exercises.some(e=>e.homeworkBonus===true&&e.homeworkDue===h.due&&
      e.subject===h.subject&&e.linkedHomework.map(String).includes(String(h.entId))) &&
      !(existing.exercises||[]).some(e=>e.homeworkBonus===true&&e.homeworkDue===h.due&&
       e.subject===h.subject&&e.linkedHomework?.map(String).includes(String(h.entId))))
   fail('Devoir sans exercice corrigé associé : '+h.entId);
 }
 const sourceIds=new Set(manifest.sources.map(s=>String(s.entId)));
 for(const source of manifest.sources){
  if(!str(source.entId)||!['lesson','homework'].includes(source.kind)||
     !Array.isArray(source.targets)||!source.targets.every(t=>ID.test(str(t))))
   fail('Provenance ou correspondance ENT manquante.');
  if(source.kind==='lesson'&&source.needsBis===true){
   const own=lessons.filter(l=>l.entId===source.entId);
   if(!own.some(l=>l.kind==='ent')||!own.some(l=>l.kind==='bis'))
    fail('Cours ENT ou BIS manquant pour '+source.entId);
   if(!own.some(l=>exercises.some(e=>e.kind==='training'&&e.lesson===l.id)))
    fail('Exercice de leçon manquant pour '+source.entId);
  }
 }
 const docIds=docs.map(d=>String(d.entId)+'|'+String(d.path));
 if(!unique(docIds))fail('Pièce jointe dupliquée.');
 for(const d of docs){
  const path=str(d.path),ext=str(d.fileName).split('.').pop().toLowerCase();
  if(!sourceIds.has(String(d.entId))||!ID.test(str(d.targetId))||
     !manifest.sources.some(s=>String(s.entId)===String(d.entId)&&s.targets.includes(d.targetId)))
   fail('Document ENT non relié au cours/devoir d’origine : '+d.entId);
  if(!all.some(x=>x.id===d.targetId)&&!existingLessons.has(d.targetId))
   fail('Pièce sans fiche cible : '+d.targetId);
  if(!path.startsWith('pieces_ENT/')||path.includes('..')||path.includes('\\')||
     !TYPES[ext]||d.mime!==TYPES[ext]||!SHA.test(str(d.sha256))||
     !Number.isInteger(d.size)||d.size<1||d.size>limit)
   fail('Document ENT invalide ou dépasse 4 Mo : '+path);
 }
 const questions=exercises.flatMap(e=>e.questions.map(q=>String(q.q||'').trim().toLowerCase().replace(/\s+/g,' ')));
 const repetitions=questions.length-new Set(questions).size;
 // Les rappels entre entraînements restent possibles. Pour une nouvelle
 // évaluation créée dans le classeur, une formulation identique est refusée.
 // Les devoirs originaux du professeur et les reprises identiques d'un ZIP
 // déjà publié ne sont jamais modifiés.
 const normal=q=>str(q.q).toLowerCase().replace(/\s+/g,' ');
 const scored=e=>['homework-bonus','daily','weekly','sunday','bonus-day'].includes(e.kind);
 const active=(existing.exercises||[]).filter(e=>!(existing.exercises||[]).some(v=>v.replacesId===e.id&&v.kind===e.kind&&v.subject===e.subject&&v.lesson===e.lesson));
 const known=new Map();
 for(const e of [...active,...exercises.filter(e=>!already.includes(e.id))]){
  if(e.kind==='school')continue;
  for(const q of e.questions||[]){
   const k=normal(q);if(!k)continue;
   if(!known.has(k))known.set(k,[]);
   known.get(k).push(e.id);
  }
 }
 for(const ex of exercises.filter(e=>scored(e)&&!already.includes(e.id))){
  for(const q of ex.questions){
   if((known.get(normal(q))||[]).length>1)
    fail('Nouvelle évaluation avec un énoncé déjà utilisé : '+ex.id+'. Varier la situation, les données et le corrigé, sans changer la notion.');
  }
 }
 return {lessons:lessons.length,exercises:exercises.length,homework:homework.length,
  documents:docs.length,already,repetitions,remaining:all.filter(x=>!already.includes(x.id)).length};
}
async function sha(bytes){
 const digest=await crypto.subtle.digest('SHA-256',bytes);
 return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
}
async function prepare(file,data){
 if(!window.JSZip)fail('Lecteur ZIP indisponible.');
 if(!file||!file.size||file.size>90*1024*1024)fail('ZIP absent ou trop volumineux (90 Mo maximum).');
 const zip=await window.JSZip.loadAsync(file,{checkCRC32:true});
 const manifestEntry=zip.file('MANIFESTE_LOT_TIM.json'),packEntry=zip.file('PACK_PEDAGOGIQUE.json');
 if(!manifestEntry||!packEntry)fail('Archive incomplète : manifeste ou lot pédagogique absent.');
 const manifest=JSON.parse(await manifestEntry.async('string'));
 const pack=JSON.parse(await packEntry.async('string'));
 const report=checkPack(pack,manifest,data);
 const docs=[];
 for(const d of manifest.documents){
  const entry=zip.file(d.path);
  if(!entry)fail('Document original absent du ZIP : '+d.path);
  const bytes=await entry.async('uint8array');
  if(bytes.length!==d.size||await sha(bytes)!==d.sha256.toLowerCase())
   fail('Document original altéré : '+d.path);
  if(d.mime==='application/pdf'&&String.fromCharCode(...bytes.slice(0,5))!=='%PDF-')
   fail('Faux PDF : '+d.path);
  docs.push({...d,bytes});
 }
 return {pack,manifest,docs,report};
}
function render(){
 const panel=$('section',undefined,'panel tim-ent-batch-import');
 panel.id='tim-ent-batch-import';
 if(!window.__TIM_PARENT||window.__TIM_GUEST)return panel;
 if(window.__TIM_BRIDGE?.entResumeVersion!==3){
  panel.append($('p','Mise à jour de l’import ENT en cours. Recharge le classeur avant de reprendre.'));
  return panel;
 }
 panel.append($('h3','ENT — Import et reprise V3'),
  $('p','Sélectionne le lot validé à partir de Termux. Les PDF restent privés et sont placés dans leurs leçons. Aucune note, copie ou XP de Tim ne sera modifié.'));
 const input=$('input');input.type='file';input.accept='.zip,application/zip';
 input.setAttribute('aria-label','Lot ENT vérifié pour le classeur');
 const status=$('p','Sélectionne le ZIP : aucun import n’a été effectué.');
 status.setAttribute('role','status');
 const submit=$('button','Vérifier puis importer les éléments manquants','plain');
 submit.disabled=true;submit.type='button';
 panel.append(input,submit,status);
 let prepared=null,busy=false,selection=0;
 input.onchange=async()=>{
  const selected=++selection;
  submit.disabled=true;prepared=null;status.textContent='Contrôle des cours, questions, échéances et fichiers…';
  try{
   const data=window.__TIM_DATA||{lessons:[],exercises:[]};
   const next=await prepare(input.files?.[0],data);
   if(selected!==selection)return;
   prepared=next;
   const r=prepared.report;
   status.textContent=r.lessons+' leçons · '+r.exercises+' exercices corrigés · '+
     r.homework+' devoirs · '+r.documents+' originaux vérifiés (SHA-256). '+
     r.already.length+' contenu(s) déjà présent(s). Aucun import effectué.'+(r.repetitions?' Attention : '+r.repetitions+' répétition(s) d’énoncés dans ce lot ; à contrôler.':'');
   submit.disabled=false;
  }catch(e){if(selected===selection)status.textContent='Lot refusé : '+String(e?.message||e);}
 };
 submit.onclick=async()=>{
  if(busy||!prepared||!window.__TIM_PARENT||window.__TIM_GUEST)return;
  const api=window.__TIM_BRIDGE;
  if(!api?.publish||!api.publishEntHomeworks||!api.attachments?.upload||!api.attachments?.read){
   status.textContent='Import impossible : services Parent indisponibles.';return;
  }
  if(!window.confirm('Confirmer l’import du lot ENT validé dans le classeur privé ? Aucun résultat de Tim ne sera modifié.'))return;
  busy=true;input.disabled=true;submit.disabled=true;
  let added=0,hw=0,docsDone=0,skipped=0,writeStarted=false;
  delete panel.dataset.importComplete;
  delete panel.dataset.browserAuditComplete;
  try{
   status.textContent='Contrôle de disponibilité avant écriture…';
   if(!api.preflightEntImport)fail('Contrôle préalable indisponible : recharge le classeur.');
   await api.preflightEntImport();
   // Relire le précontrôle pour éviter une reprise à partir d'un rapport obsolète.
   prepared.report=checkPack(prepared.pack,prepared.manifest,window.__TIM_DATA);
   writeStarted=true;
   const ignore=new Set(prepared.report.already);
   const pack={
    lessons:prepared.pack.lessons.filter(x=>!ignore.has(x.id)),
    exercises:prepared.pack.exercises.filter(x=>!ignore.has(x.id))
   };
   if(pack.lessons.length+pack.exercises.length){
    status.textContent='Publication des nouvelles leçons et exercices vérifiés…';
    added=await api.publish(pack);
   }
   status.textContent='Rattachement des devoirs futurs à leur échéance…';
   hw=await api.publishEntHomeworks(prepared.manifest.homework);
   for(const [i,d] of prepared.docs.entries()){
    status.textContent='Placement des originaux dans les leçons : '+(i+1)+'/'+prepared.docs.length;
    const records=await api.attachments.list('lesson',d.targetId);
    const old=records.find(x=>x.sha256===d.sha256);
    if(old){
     const existingBlob=await api.attachments.read(old);
     if(existingBlob.size!==d.size||await sha(await existingBlob.arrayBuffer())!==d.sha256.toLowerCase())
      fail('Pièce déjà présente mais contrôle d’intégrité échoué : '+d.fileName);
     skipped++;continue;
    }
    if(records.some(x=>x.fileName===d.fileName))fail('Conflit : fichier différent sous le même nom pour '+d.targetId);
    const file=new File([d.bytes],d.fileName,{type:d.mime});
    await api.attachments.upload('lesson',d.targetId,file,d.title||d.fileName,()=>{});
    const saved=(await api.attachments.list('lesson',d.targetId)).find(x=>x.sha256===d.sha256);
    if(!saved)fail('Original non retrouvé après import : '+d.fileName);
    const blob=await api.attachments.read(saved);
    if(blob.size!==d.size||await sha(await blob.arrayBuffer())!==d.sha256.toLowerCase())
      fail('Contrôle d’intégrité après publication impossible : '+d.fileName);
    docsDone++;
   }
   status.textContent='Vérification en lecture seule des projections Parent, Tim et Invité…';
   if(!api.auditEntImport)fail('Contrôle automatique non disponible ; les contenus déjà publiés ne sont pas annulés.');
   const audit=await api.auditEntImport({lessons:prepared.pack.lessons.map(x=>x.id),exercises:prepared.pack.exercises.map(x=>x.id),homework:prepared.manifest.homework.map(x=>String(x.entId))});
   if(audit.complete!==true)fail('Écart entre les projections du catalogue : '+JSON.stringify(audit.roles));
   status.textContent='Publication vérifiée (trois projections du serveur) : '+added+' cours/exercices ajoutés, '+(prepared.report.lessons+prepared.report.exercises-added)+' déjà présents, '+hw+' devoirs ajoutés ou actualisés, '+
    docsDone+' documents ajoutés, '+skipped+' documents déjà présents. Audit navigateur des trois comptes encore nécessaire.';
   panel.dataset.importComplete='1';
   panel.dataset.browserAuditComplete='0';
  }catch(e){
   status.textContent=(writeStarted?'Import PARTIEL ou audit incomplet : ':'Import NON LANCÉ : ')+added+' cours/exercices, '+hw+' devoirs, '+
    docsDone+' documents. '+String(e?.message||e)+'. Reprendre après vérification.';
  }finally{busy=false;input.disabled=false;submit.disabled=false;}
 };
 return panel;
}
window.TIM_ENT_BATCH={render,checkPack,prepare};
})();