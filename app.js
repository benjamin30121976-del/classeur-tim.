

'use strict';
const DATA=window.__TIM_DATA;
const EXAM=null; // Complété ultérieurement dans une publication parentale validée d'après l'ENT ; aucune saisie par Tim.
const ATTEMPT_KEY='tim_espagnol_v6_attempts';
const DRAFT_KEY='tim_espagnol_v6_drafts';
const IMPORT_KEY='tim_espagnol_v6_parent_import';
let storageOK=true;
try{let k='tim_v6_storage_test';localStorage.setItem(k,'1');storageOK=localStorage.getItem(k)==='1';localStorage.removeItem(k);}catch(e){storageOK=false;}
let volatile={},lessonSearch='',lessonTopic='all',exerciseSearch='',exerciseTopic='all',dicoCurrentVerb=null,dicoStage='hub',wordCategory='all';
function load(k,fallback){try{const x=localStorage.getItem(k);return x?JSON.parse(x):fallback;}catch(e){return volatile[k]===undefined?fallback:volatile[k];}}
function save(k,x){volatile[k]=x;try{localStorage.setItem(k,JSON.stringify(x));return true;}catch(e){storageOK=false;return false;}}
function attempts(){return window.__TIM_GUEST?[]:(window.__CLOUD_ATTEMPTS || []);}
function drafts(){if(window.__TIM_GUEST)return {};const d=load(DRAFT_KEY,{});return d&&typeof d==='object'&&!Array.isArray(d)?d:{};}
function attemptFor(id){return attempts().find(a=>a.id===id);}
function safe(x){return String(x??'');}
function E(tag,cls,txt){let el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=safe(txt);return el;}
function clear(el){el.replaceChildren();return el;}
function add(parent,...nodes){parent.append(...nodes);return parent;}
function norm(x){return safe(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[¿?¡!.,;:]/g,'').replace(/\s+/g,' ').trim();}
function short(x,n=110){x=safe(x);return x.length>n?x.slice(0,n-1)+'…':x;}
function button(label,handler,cls='plain'){let b=E('button',cls,label);b.type='button';b.addEventListener('click',handler);return b;}
function badge(text,cls=''){return E('span','pill '+cls,text);}
function notice(text,cls='note info'){return E('div',cls,text);}
function scrollTop(){window.scrollTo(0,0);requestAnimationFrame(()=>window.scrollTo(0,0));}
function page(name){if(name==='parent' && !window.__TIM_PARENT){name='home';}if(name==='dico')renderDico('hub');if(name==='cours'){document.getElementById('lesson-index').classList.remove('hide');document.getElementById('lesson-detail').classList.remove('active');}if(name==='exercices'){document.getElementById('exercise-index').classList.remove('hide');document.getElementById('exercise-detail').classList.remove('active');}for(const p of document.querySelectorAll('.page'))p.classList.toggle('active',p.id===name);for(const b of document.querySelectorAll('[data-nav]')){b.classList.toggle('selected',b.dataset.nav===name);b.setAttribute('aria-current',b.dataset.nav===name?'page':'false');}scrollTop();if(name==='matieres')renderMatieres();if(name==='cours')renderLessonIndex();if(name==='exercices')renderExerciseIndex();if(name==='prochaines')renderProchaines();if(name==='parent')renderParent();refreshXPHeader();if(name==='difficultes')renderDifficulties();if(name==='home')renderHome();if(name==='revisions')renderRevisions();if(name==='aide')document.getElementById('help-query').focus();}
document.querySelectorAll('[data-nav]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.nav==='exercices'){exerciseSubject='';exerciseGroup='';exerciseMode='';document.getElementById('exercise-search').value='';}page(b.dataset.nav);}));
function lessonBy(id){return DATA.lessons.find(l=>l.id===id);}
function exerciseBy(id){return DATA.exercises.find(e=>e.id===id);}
// Présentation uniquement : conserver les références historiques pour les copies.
function entReplacementFor(ex){return ex?.timEntBatch===true&&DATA.exercises.find(e=>e.timEntBatch===true&&e.replacesId===ex.id&&e.kind===ex.kind&&e.subject===ex.subject&&e.lesson===ex.lesson);}
function visibleEntExercise(ex){if(ex?.timEntBatch!==true)return true;const prior=ex.replacesId&&exerciseBy(ex.replacesId);if(prior&&attemptFor(prior.id))return !!attemptFor(ex.id);return !entReplacementFor(ex)||!!attemptFor(ex.id);}
/* Compteurs du catalogue : une seule source pour les écrans Matières et
   Exercices, afin que le même nombre désigne les mêmes objets partout.
   Les entraînements importés des lots ENT, affichés en tête des répertoires
   par matière, sont inclus dans le total de leur matière. */
function catalogBases(){
 const newerNazismBonus=DATA.exercises.some(e=>e.id==='BD1611_HG02'&&e.homeworkBonus===true&&e.questions?.length===10);
 return DATA.exercises.filter(e=>visibleEntExercise(e)&&!window.TIM_EXERCISE?.challenge?.(e)&&
  !(newerNazismBonus&&e.id==='BD1611_HG01'&&!attemptFor(e.id)));
}
function entBatchExerciseCount(name){
 return DATA.exercises.filter(ex=>visibleEntExercise(ex)&&ex.timEntBatch===true&&
  ex.subject===name&&ex.kind==='training'&&!ex.homeworkBonus).length;
}
function catalogExerciseCount(name){
 const bases=catalogBases(),batch=entBatchExerciseCount(name);
 if(name==='Physique-chimie')return 26+batch;
 if(name==='Anglais')return (window.TIM_ANGLAIS_PACK?.bis||[]).reduce((n,b)=>n+englishSeriesFor(b).length+1,0)+batch;
 if(name==='SVT')return (window.TIM_SVT_PACK?.bis?.length||0)*2+batch;
 if(name==='Histoire-géographie')return (window.TIM_HG_PACK?.bis?.length||0)*2+((window.TIM_HG_PACK?.bis||[]).some(b=>b.id==='HG_BIS09')?1:0)+batch;
 if(name==='EMC')return (window.TIM_HG_PACK?.bis||[]).filter(x=>/\(EMC\)/.test(x.group||'')).length*2+batch;
 if(name==='Français')return (window.TIM_FR_PACK?.bis?.length||0)*2+batch;
 if(name==='Mathématiques')return 2+bases.filter(e=>(e.subject||'Espagnol')===name).length;
 return bases.filter(e=>(e.subject||'Espagnol')===name).length;
}
/* Espagnol : les entraînements attachés aux leçons du parcours sont un
   ensemble distinct des exercices du catalogue général ; on les nomme
   séparément au lieu de les confondre dans un seul compteur. */
function spanishLessonTrainingCount(){
 return window.TIM_SPANISH_SIMPLIFIED?((window.TIM_SPANISH_SIMPLIFIED?.lessons?.length||14)*3+3):0;
}
function quizLabel(q){return q.level==='Rédaction'?'Rédaction : 7 critères vérifiés':[q.level,q.questions.length+' questions'].filter(Boolean).join(' · ');}
function exerciseDescription(ex){const description=safe(ex?.description);if(ex?.homeworkBonus===true){return description.replace(/(?:\s*(?:Barème(?: des)? Bonus devoirs|XP des Bonus devoirs|Maximum de 3 XP bonus par jour|plafond quotidien)[^.]*\.)/gi,'').replace(/10\/10\s*=\s*\+?2 XP[^.]*\./gi,'').trim()+' · Bonus devoirs : 7–10/10 = +1 XP ; 5–6/10 = +0,5 XP ; 0–4/10 = 0 XP ; aucun plafond quotidien.';}return ex?.kind==='training'?description.replace(/0 XP/g,'+1 / +0,5 / 0 XP selon la note'):ex?.kind?description:description.replace(/correction immédiate/gi,'correction après autorisation du parent');}
function topicSelect(id,arr,sel,handler){const root=clear(document.getElementById(id));root.append(new Option('Tous les thèmes','all'));for(const x of arr)root.append(new Option(x,x));root.value=sel;root.addEventListener('change',()=>handler(root.value));}
function cardAction(heading,meta,description,onClick,status){const b=E('button','tile');b.type='button';if(status)b.append(badge(status,status==='Terminé'?'green':''));b.append(E('strong','',heading),E('small','',meta));if(description)b.append(E('small','',description));b.append(E('span','end','Ouvrir →'));b.addEventListener('click',onClick);return b;}
/* Liste compacte des bonus de devoirs : présentation seule, aucun changement de tentative ou de XP. */
function homeworkBonusCard(ex){
 const original=safe(ex.title);
 const dated=original.match(/^(\d{1,2}\/\d{1,2}(?:\/\d{4})?)\s*[—–-]\s*(.+)$/);
 const date=dated?dated[1]:'';
 const title=(dated?dated[2]:original).replace(/^Évaluation\s*:/i,'').trim();
 const subject=ex.subject||'Espagnol';
 const subjects={
  'Anglais':['anglais','EN'],'Espagnol':['espagnol','ES'],
  'Français':['francais','FR'],'Histoire-géographie':['histoire','HG'],
  'Mathématiques':['maths','∑'],'Physique-chimie':['physique','PC'],
  'SVT':['svt','SVT']
 };
 const [theme,mark]=subjects[subject]||['autre','3e'];
 const done=Boolean(attemptFor(ex.id));
 const mode=window.TIM_EXERCISE.mode(ex);
 const xpLabel=ex.kind==='bonus-day'?'XP du défi':ex.kind==='training'?'Jusqu’à +1 XP':ex.homeworkBonus===true?'7–10/10 : +1 XP ; 5–6/10 : +0,5 XP':mode==='bonus'?'Jusqu’à +2 XP':mode==='school'?'0 XP':'XP selon la note';
 const total=Array.isArray(ex.questions)?ex.questions.length:0;
 const card=E('button','tile homework-bonus-card homework-subject-'+theme);card.type='button';
 const top=E('span','homework-bonus-band');
 const label=E('span','homework-bonus-subject');
 label.append(E('span','homework-bonus-mark',mark),E('span','homework-bonus-subject-name',subject));
 top.append(label,E('span','homework-bonus-date',date?'Pour le '+date:'À réviser'));
 const body=E('span','homework-bonus-body');
 const context=E('span','homework-bonus-context');
 context.append(E('span','homework-bonus-kicker','RÉVISION DU DEVOIR'),badge(window.__TIM_GUEST?'Consultation':done?'Terminé':'À faire',done?'green':''));
 body.append(context,E('strong','homework-bonus-title',title));
 const facts=E('span','homework-bonus-facts');
 if(total)facts.append(E('span','',total+' questions'));
 facts.append(E('span','','Note sur '+(total||10)),E('span','homework-bonus-xp',xpLabel));
 body.append(facts);
 const foot=E('span','homework-bonus-foot');
 foot.append(E('span','homework-bonus-rules','1 tentative · Correction expliquée'),E('span','homework-bonus-cta',window.__TIM_GUEST||done?'Consulter →':'Commencer →'));
 body.append(foot);card.append(top,body);
 card.addEventListener('click',()=>openExercise(ex.id));
 return card;
}
function makeExamples(root,rows){for(const [es,fr] of rows){const ex=E('div','example');const left=E('div');left.append(document.createTextNode(es+' '));left.append(speakButton(es));ex.append(left,E('div','',fr));root.append(ex);}}
function speakButton(txt){let b=E('button','speak','▶ Écouter');b.type='button';b.title='Écouter en espagnol';b.addEventListener('click',()=>speak(txt));return b;}
function speak(txt){if(!('speechSynthesis' in window)){alert('La voix espagnole n’est pas disponible dans ce navigateur.');return;}try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(safe(txt));u.lang='es-ES';u.rate=.82;const v=speechSynthesis.getVoices().find(x=>x.lang?.toLowerCase().startsWith('es'));if(v)u.voice=v;u.onerror=()=>{alert('La prononciation n’a pas fonctionné sur cet appareil.');};speechSynthesis.speak(u);}catch(err){alert('Impossible de lire cette phrase sur ce téléphone.');}}
function buildBlock(block){
 let box=E('div','block');if(block.h)box.append(E('h3','',block.h));
 if(block.kind==='table'){
  if(block.tableRole==='grid'){
   const holder=E('div','v16-table-scroll'),t=E('table','v16-native-table');
   if(['Reconnaître le lien entre deux propositions','Les cinq suffixes : classe et sens','Côtés homologues : un exemple construit'].includes(block.h))holder.classList.add('tim-ent-polished-table');
   for(const [i,row] of (block.rows||[]).entries()){const tr=E('tr');for(const cell of row)tr.append(E(i===0?'th':'td','',cell));t.append(tr);}holder.append(t);box.append(holder);
  }else makeExamples(box,block.rows||[]);
 }else if(block.kind==='note')box.append(E('div','v16-prewrap',block.body||''));
 else if(block.kind==='bullets'){let ul=E('ul');for(const line of (block.items||[]))ul.append(E('li','',line));box.append(ul);}
 else if(block.kind==='svg'){
  if(window.TIM_LESSON_EDITOR?.safeSvg?.(block.svg)){
   const img=E('img','v16-inline-figure');img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(block.svg);img.alt=block.h||'Schéma de cours';img.loading='lazy';box.append(img);
  }else box.append(notice('Schéma indisponible ou format non autorisé.'));
  if(block.caption)box.append(E('p','v16-caption',block.caption));
 }else if(block.kind==='figure'){
  let spot=E('div','v16-image-spot','Chargement de la figure…');spot.dataset.attachmentId=block.attachmentId||'';box.append(spot);
  if(block.caption)box.append(E('p','v16-caption',block.caption));
 }
 return box;
}
async function loadInlineLessonFigures(root,lessonId){
 const nodes=[...root.querySelectorAll('.v16-image-spot[data-attachment-id]')];if(!nodes.length)return;
 const api=window.__TIM_BRIDGE?.attachments;
 if(!api){nodes.forEach(n=>n.textContent='Figure consultable après connexion au compte Tim ou parent.');return;}
 try{const list=await api.list('lesson',lessonId);const byId=new Map(list.map(x=>[x.id,x]));
  for(const node of nodes){const meta=byId.get(node.dataset.attachmentId);
   if(!meta){node.textContent='Figure introuvable : vérifie les pièces jointes de ce cours.';continue;}
   try{const blob=await api.read(meta),url=URL.createObjectURL(blob);const img=E('img','v16-inline-figure');img.src=url;img.alt=meta.title||'Schéma du cours';img.loading='lazy';node.replaceChildren(img);
   }catch(err){node.textContent='Impossible de charger la figure : '+(err.message||err);}
  }
 }catch(err){nodes.forEach(n=>n.textContent='Figures non disponibles : '+(err.message||err));}
}


const COURSE_GROUPS=[
 {title:'Se présenter',topics:['Identité','Goûts','Lettre','École'],icon:'◎',sub:'Identité, goûts, écrire une lettre'},
 {title:'Verbes et grammaire',topics:['Conjugaison','Grammaire','Questions'],icon:'Aa',sub:'Présent, accords, questions'},
 {title:'Culture espagnole',topics:['Horoscope','Géographie'],icon:'◇',sub:'Pays hispanophones et horoscope'},
 {title:'Méthodes de contrôle',topics:['Méthode'],icon:'✓',sub:'Comprendre les consignes et réviser'}
];
let lessonGroup='', lessonSubject='', exerciseGroup='', exerciseSubject='', exerciseMode='';
// Les bonus publiés sont choisis librement : matière, puis exercice complet.
let bonusCatalogSubject='';
function bonusStatus(){return window.TIM_BONUS.state(DATA.exercises,attempts());}
function bonusMissionPanel(onHome=false,subject=''){
 const state=bonusStatus(),all=state.chosen;
 const chosen=subject||(onHome?'':bonusCatalogSubject);
 const available=chosen?all.filter(e=>(e.subject||'Espagnol')===chosen):all;
 const box=E('section',onHome?'bonus-spotlight home-bonus':'bonus-spotlight');
 box.setAttribute('aria-label','Défis bonus libres : choisir une matière puis un exercice');
 const head=E('div','bonus-spotlight-head');
 head.append(E('h2','bonus-spotlight-heading','DÉFIS BONUS LIBRES'),E('span','bonus-count',available.length+' exercice'+(available.length>1?'s':'')+(chosen?' · '+chosen:'')));
 box.append(head);
 if(onHome){
  const scene=E('div','bonus-home-scene'),wolf=E('img','bonus-home-wolf');
  wolf.src=window.TIM_ANIMATIONS?.url?.('bonus')||'./assets/animations/Tim_Defi_Bonus_5XP.gif';
  wolf.alt='Loup animé avec casque, assis devant une fenêtre';wolf.width=307;wolf.height=309;scene.append(wolf);box.append(scene);
 }
 if(!all.length){
  box.append(E('p','bonus-empty','Aucun exercice bonus publié pour le moment.'));
 }else if(!chosen){
  box.append(E('p','bonus-lead','Choisis une matière. Chaque exercice bonus est indépendant et peut rapporter 5 XP, 2,5 XP ou 0 XP, sans plafond.'));
  const subjects=[...new Set(all.map(ex=>ex.subject||'Espagnol'))].sort((a,b)=>a.localeCompare(b,'fr'));
  for(const name of subjects){
   const rows=all.filter(ex=>(ex.subject||'Espagnol')===name),done=rows.filter(ex=>attemptFor(ex.id)).length;
   const b=E('button','bonus-mission-item');b.type='button';
   b.append(E('span','bonus-mission-number','∑'));
   const copy=E('span','bonus-mission-copy');copy.append(E('strong','',name),E('small','',rows.length+' exercices · '+(window.__TIM_GUEST?'':done+' terminé(s) · ')+(rows.length*5)+' XP au maximum'));b.append(copy,E('span','bonus-mission-status','Choisir'));
   b.addEventListener('click',()=>{
    bonusCatalogSubject=name;
    if(onHome){exerciseSubject='';exerciseMode='bonus-mission';page('exercices');}
    else renderExerciseIndex();
   });box.append(b);
  }
 }else{
  if(!subject){
   box.append(button('← Toutes les matières',()=>{bonusCatalogSubject='';renderExerciseIndex();},'group-back'));
  }
  box.append(E('p','bonus-lead',chosen+' · '+available.length+' exercices de 10 questions. Une seule tentative par exercice. Note et correction immédiates.'));
  for(const [i,ex] of available.entries()){
   const done=attemptFor(ex.id),b=E('button','bonus-mission-item');b.type='button';
   b.append(E('span','bonus-mission-number',done?'✓':String(i+1)));
   const copy=E('span','bonus-mission-copy');
   copy.append(E('strong','',ex.title),E('small','',done?'Terminé · '+(Number.isFinite(done.score)?done.score+'/10 · ':'')+(Number.isFinite(done.xp)?done.xp+' XP':'Résultat consultable'):'À faire · 10 questions · jusqu’à 5 XP'));
   b.append(copy,E('span','bonus-mission-status',window.__TIM_GUEST?'Consulter':window.__TIM_PARENT?'Essai Parent':done?'Voir le résultat':'Faire le défi'));
   b.addEventListener('click',()=>openExercise(ex.id));box.append(b);
  }
  if(!available.length)box.append(E('p','bonus-empty','Aucun exercice bonus publié dans cette matière.'));
 }
 if(window.__TIM_GUEST)box.append(E('p','bonus-footnote','Mode invité : consultation uniquement, sans validation ni XP.'));
 return box;
}
// V15 : chapitres classés par matière, et non par thèmes espagnols pour tout le site.
function subjectOf(item){return item?.subject||'Espagnol';}
function chapterOf(lesson){
 const raw=safe(lesson?.chapter||lesson?.topic||'Autres notions').trim()||'Autres notions';
 // Les intitulés ENT et BIS peuvent être différents pour le même chapitre.
 // Regrouper uniquement à l'affichage, sans modifier le contenu original stocké.
 if(subjectOf(lesson)!=='Mathématiques')return raw;
 const key=norm(raw+' '+safe(lesson?.title));
 if(/thales/.test(key))return 'Thalès';
 if(/pythagore/.test(key))return 'Pythagore';
 if(/litteral|developpement|programme de calcul/.test(key))return 'Calcul littéral';
 if(/fractions|puissance|nombres relatifs|calculs? numerique|ecriture scientifique/.test(key))return 'Calculs numériques';
 if(/automatismes/.test(key))return 'Automatismes';
 if(/revisions|evaluation|controle/.test(key))return 'Révisions / évaluation';
 return raw;
}
function isBisLesson(lesson){return lesson?.kind==='bis'||lesson?.category==='bis'||/^MBIS\d{2}$/.test(lesson?.id||'');}
function isBonusLesson(lesson){return lesson?.category==='bonus'||lesson?.kind==='bonus'||/^M26B_/.test(lesson?.id||'')||/cours bonus/i.test(lesson?.source||'');}
function groupsForLessons(rows,subject){
 const topics=[...new Set(rows.map(chapterOf))];
 if(subject==='Espagnol'){
  const groups=COURSE_GROUPS.filter(g=>g.topics.some(t=>topics.includes(t)));
  const covered=new Set(groups.flatMap(g=>g.topics));
  return [...groups,...topics.filter(t=>!covered.has(t)).map(t=>({title:t,topics:[t],icon:'▤',sub:'Chapitre '+t}))];
 }
 return topics.sort((a,b)=>a.localeCompare(b,'fr')).map(t=>({title:t,topics:[t],icon:'▤',sub:'Cours, devoirs et entraînements'}));
}
function setLessonSubject(name){
 if(name==='Physique-chimie'&&window.TIM_PHYSIQUE_PATH){page('matieres');renderMatiere(name);return;}if(name==='Anglais'&&window.TIM_ENGLISH_PATH){page('matieres');renderMatiere(name);return;}if(name==='SVT'&&window.TIM_SVT_PATH){page('matieres');renderMatiere(name);return;}if(name==='Histoire-géographie'&&window.TIM_HG_PATH){page('matieres');renderMatiere(name);return;}if(name==='EMC'&&window.TIM_HG_PATH){page('matieres');renderMatiere(name);return;}if(name==='Français'&&window.TIM_FR_PATH){page('matieres');renderMatiere(name);return;}
 lessonSubject=name;lessonGroup='';
 const selector=document.getElementById('lesson-topic');
 const topics=[...new Set(DATA.lessons.filter(l=>!name||subjectOf(l)===name).map(chapterOf))].sort((a,b)=>a.localeCompare(b,'fr'));
 selector.replaceChildren(new Option('Tous les chapitres','all'),...topics.map(t=>new Option(t,t)));
 selector.value='all';document.getElementById('lesson-search').value='';renderLessonIndex();
}
function exerciseGroupDefs(exs){
 const all=exs.map(e=>lessonBy(e.lesson)).filter(Boolean);
 return groupsForLessons(all,exerciseSubject||'Espagnol');
}
function groupTile(o,count,click,unit='fiche'){const b=E('button','group-card');b.type='button';const ic=E('span','group-icon',o.icon);b.append(ic);const txt=E('div');txt.append(E('strong','',o.title),E('small','',count+' '+unit+(count>1?'s':'')+' · '+o.sub));b.append(txt);b.addEventListener('click',click);return b;}
function renderLessonIndex(){
 const root=clear(document.getElementById('lesson-list'));
 const q=norm(document.getElementById('lesson-search').value),topic=document.getElementById('lesson-topic').value;
 const subjects=[...new Set([...SCHOOL_SUBJECTS,...DATA.lessons.map(subjectOf)])];
 if(!lessonSubject&&!q){
  root.className='matter-grid';document.getElementById('lesson-count').textContent='Choisis d’abord une matière :';
  for(const name of subjects){const count=name==='EMC'?(window.TIM_HG_PACK?.lessons||[]).filter(x=>/\(EMC\)/.test(x.chapter||'')).length:DATA.lessons.filter(l=>subjectOf(l)===name).length;
   const b=E('button','matter-card');b.type='button';
   b.append(E('strong','',name),E('small','',count+' cours enregistré(s)'));
   if(count)b.addEventListener('click',()=>setLessonSubject(name));else b.disabled=true;
   root.append(b);
  }return;
 }
 const eligible=DATA.lessons.filter(l=>(!lessonSubject||subjectOf(l)===lessonSubject));
 const groups=groupsForLessons(eligible,lessonSubject||'Espagnol');
 if(lessonSubject&&!q&&!lessonGroup){
  root.className='clicklist group-picker';root.append(button('← Toutes les matières',()=>setLessonSubject(''),'group-back'));
  document.getElementById('lesson-count').textContent=lessonSubject+' · Choisis un chapitre :';
  for(const g of groups){const count=eligible.filter(l=>g.topics.includes(chapterOf(l))).length;
   root.append(groupTile(g,count,()=>{lessonGroup=g.title;renderLessonIndex();}));
  }return;
 }
 root.className='clicklist';
 if(lessonSubject)root.append(button('← Chapitres de '+lessonSubject,()=>{lessonGroup='';renderLessonIndex();},'group-back'));
 const group=groups.find(g=>g.title===lessonGroup);
 const found=eligible.filter(l=>(topic==='all'||chapterOf(l)===topic)&&(!group||q||group.topics.includes(chapterOf(l)))&&(!q||norm(l.title+' '+l.date+' '+l.topic+' '+l.summary+' '+l.source+' '+l.blocks.map(b=>JSON.stringify(b)).join(' ')).includes(q)));
 document.getElementById('lesson-count').textContent=found.length+' fiche(s) trouvée(s)';
 const batchFound=timEntGroups(found);if(batchFound.length)renderTimEntGroupCards(root,batchFound);
 const ordinaryFound=found.filter(l=>l.timEntBatch!==true||l.replacesId);
 const entCourses=ordinaryFound.filter(l=>!isBisLesson(l)),bisCourses=ordinaryFound.filter(isBisLesson);
 if(entCourses.length){root.append(E('h3','lesson-type-label ent','COURS ENT · '+entCourses.length));for(const l of entCourses)root.append(cardAction(l.title,'Cours ENT · '+(l.date||'Séance enregistrée')+' · '+chapterOf(l),l.summary,()=>openLesson(l.id)));}
 if(bisCourses.length){root.append(E('h3','lesson-type-label bis','LEÇONS BIS ILLUSTRÉES · '+bisCourses.length));for(const l of bisCourses)root.append(cardAction(l.title,'Leçon BIS · '+chapterOf(l),l.summary,()=>openLesson(l.id)));}
 if(!found.length)root.append(notice('Aucune fiche trouvée pour cette recherche.'));
}
function makeLanguageAudioPanel(lesson){
 const subject=subjectOf(lesson);
 if(!['Anglais','Espagnol'].includes(subject)||!Array.isArray(lesson.audioPhrases))return null;
 const data=lesson.audioPhrases.filter(p=>p&&String(p.text||'').trim()&&String(p.fr||'').trim());
 if(!data.length)return null;
 const language=subject==='Anglais'?'en-GB':'es-ES';
 const group=E('section','panel language-audio-vocabulary');
 group.append(E('h3','','🔊 Écouter et répéter les mots du cours'),
  E('p','small','Écoute le mot ou la phrase à vitesse normale ou lentement, puis répète à voix haute.'));
 const play=(word,slow)=>{
  if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){
   alert('La lecture vocale est indisponible sur cet appareil.');return;
  }
  const synth=window.speechSynthesis,voices=synth.getVoices()||[];
  const same=voices.find(v=>String(v.lang||'').toLowerCase().replace('_','-')===language.toLowerCase());
  const compatible=same||voices.find(v=>String(v.lang||'').toLowerCase().startsWith(language.slice(0,2).toLowerCase()));
  if(voices.length&&!compatible){
   alert('La voix '+(subject==='Anglais'?'anglaise':'espagnole')+' est absente des paramètres de synthèse vocale du téléphone.');
   return;
  }
  try{
   synth.cancel();
   const utterance=new SpeechSynthesisUtterance(String(word));
   utterance.lang=language;
   utterance.rate=slow?0.65:0.86;
   if(compatible)utterance.voice=compatible;
   synth.speak(utterance);
  }catch(_){alert('Impossible de lire cette phrase sur cet appareil.');}
 };
 for(const p of data){
  const row=E('div','language-audio-row');
  row.style.cssText='padding:10px 0;border-bottom:1px solid #53617a';
  const term=E('strong','',String(p.text));term.lang=language.slice(0,2);
  row.append(term,E('p','small','En français : '+String(p.fr)));
  const actions=E('div','btnrow');
  actions.append(button('🔊 Écouter',()=>play(p.text,false),'plain'),
                 button('🐢 Lentement',()=>play(p.text,true),'plain'));
  row.append(actions);group.append(row);
 }
 return group;
}
function openLesson(id){const l=lessonBy(id);if(!l)return;
 if(l.timEntBatch===true&&!l.replacesId){openTimEntGroupedLesson(l);return;}
 if(!l.timEntBatch&&subjectOf(l)==='SVT'&&window.TIM_SVT_PATH){page('matieres');renderMatiere('SVT',id);return;}if(!l.timEntBatch&&subjectOf(l)==='Histoire-géographie'&&window.TIM_HG_PATH){page('matieres');renderMatiere('Histoire-géographie',id==='BD16_HG_CAHIER'?'HG_BIS09':id);return;}if(!l.timEntBatch&&subjectOf(l)==='Français'&&window.TIM_FR_PATH){page('matieres');renderMatiere('Français',id);return;}if(!l.timEntBatch&&subjectOf(l)==='Anglais'&&window.TIM_ENGLISH_PATH){page('matieres');renderMatiere('Anglais',id);return;}if(!l.timEntBatch&&subjectOf(l)==='Physique-chimie'&&window.TIM_PHYSIQUE_PATH){page('matieres');renderMatiere('Physique-chimie',id);return;}lessonSubject=subjectOf(l);lessonGroup='';page('cours');document.getElementById('lesson-index').classList.add('hide');const dest=clear(document.getElementById('lesson-detail'));dest.classList.add('active');
 const bis=isBisLesson(l);
 const same=DATA.lessons.filter(x=>x.id!==l.id&&subjectOf(x)===subjectOf(l)&&chapterOf(x)===chapterOf(l)&&!isBonusLesson(x));
 const exact=same.filter(x=>l.entId&&x.entId===l.entId);
 const links=exact.length?exact:same;
 const originals=bis?links.filter(x=>!isBisLesson(x)):[l];
 const explanations=bis?[l]:links.filter(isBisLesson);
 dest.append(button(subjectOf(l)==='Mathématiques'?'← Retour aux mathématiques':'← Retour au sommaire',()=>{if(subjectOf(l)==='Mathématiques'){page('matieres');renderMatiere('Mathématiques');return;}dest.classList.remove('active');document.getElementById('lesson-index').classList.remove('hide');scrollTop();},'plain back'));
 dest.append(E('h2','',l.title),E('p','meta',subjectOf(l)+' · '+(l.date||chapterOf(l))));
 const nav=E('div','lesson-tabs tim-lesson-tabs');nav.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:12px 0';
 const panel=E('section','panel');dest.append(nav,panel);
 const tabs=[['ent','Leçon ENT'],['bis','Leçon BIS'],['help','Je n’ai pas compris'],['exercises','Entraînement / Exercices']];
 const relatedIds=new Set([l.id,...exact.map(x=>x.id)]);
 if(!exact.length&&originals.length===1&&explanations.length===1){relatedIds.add(originals[0].id);relatedIds.add(explanations[0].id);}
 const related=DATA.exercises.filter(e=>relatedIds.has(e.lesson)&&!e.id.startsWith('R')&&!window.TIM_EXERCISE.challenge(e)&&e.homeworkBonus!==true&&e.kind!=='homework-bonus'&&e.category!=='bonus'&&e.category!=='challenge');
 const showContent=(row,isEnt,host)=>{
  host.append(E('h3','',row.title),E('p','',row.summary));
  if(isEnt){
   host.append(notice('La fiche conserve les informations ENT disponibles ; un résumé ne remplace pas un original.','lesson-caution'));
   if(row.id==='L05'&&window.TIM_SPANISH_LETTER)host.append(window.TIM_SPANISH_LETTER.createPanel());
   if(subjectOf(row)==='Espagnol'&&window.TIM_SPANISH_ENT_ORIGINALS)host.append(window.TIM_SPANISH_ENT_ORIGINALS.renderPanel(row.id));
   host.append(makeAttachmentPanel('lesson',row.id,{inlineRequired:true,readOnly:true}));
  }else host.append(notice('Cette leçon BIS complète le cours ENT ; elle ne remplace pas la version du professeur.','note info'));
  for(const block of row.blocks||[])host.append(buildBlock(block));
  loadInlineLessonFigures(host,row.id);
  if(!isEnt){const audio=makeLanguageAudioPanel(row);if(audio)host.append(audio);}
  if(window.TIM_STUDY_TOOLS)host.append(window.TIM_STUDY_TOOLS.dictionary(subjectOf(row),[row]));
 };
 function show(tab,sub='menu'){
  clear(panel);
  [...nav.children].forEach((el,i)=>{const active=tabs[i][0]===tab;el.setAttribute('aria-pressed',String(active));el.classList.toggle('selected',active);el.style.border=active?'2px solid #23699e':'';});
  if(tab==='ent'||tab==='bis'){
   const rows=tab==='ent'?originals:explanations;
   if(!rows.length){panel.append(notice(tab==='ent'?'Aucune leçon ENT précisément associée.':'Aucune leçon BIS associée à ce cours.'));if(tab==='bis'&&window.TIM_STUDY_TOOLS)panel.append(window.TIM_STUDY_TOOLS.complement(subjectOf(l),[l]));return;}
   if(rows.length===1){showContent(rows[0],tab==='ent',panel);return;}
   panel.append(E('p','small','Plusieurs fiches du chapitre sont disponibles. Choisis celle que tu veux lire ; aucune association plus précise n’est imposée.'));
   const selected=E('div');for(const row of rows)panel.append(cardAction(row.title,row.date,row.summary,()=>{clear(selected);showContent(row,tab==='ent',selected);}));
   panel.append(selected);return;
  }
  if(tab==='help'){
   const row=explanations.length===1?explanations[0]:l;
   const h=row.help;
   if(!h){panel.append(notice('Aucune explication complémentaire associée à cette fiche.'));return;}
   const stage=E('div');let index=0;
   function step(){
    clear(stage);
    if(index===0)stage.append(badge('Niveau 1 · Explication simple'),E('p','',h.simple||''));
    if(index===1){stage.append(badge('Niveau 2 · Étapes guidées'));const ol=E('ol');for(const x of h.steps||[])ol.append(E('li','',x));stage.append(ol,E('p','note info',h.example||''));}
    if(index===2){stage.append(badge('Niveau 3 · Vérifier avec un exemple'));const ck=h.check;if(ck){stage.append(E('p','',ck.q));const opts=E('div','check-answers'),msg=E('p','subtle','Cette mini-question est une aide, pas un exercice noté.');for(const [j,o] of (ck.options||[]).entries()){const choice=button(o,()=>{if(window.__TIM_GUEST)return;msg.textContent=(j===ck.right?'Bonne réponse. ':'Ce n’est pas la bonne réponse. ')+(ck.why||'');},'plain');choice.disabled=!!window.__TIM_GUEST;opts.append(choice);}stage.append(opts,msg);}else stage.append(E('p','',h.example||''));}
    next.textContent=index===0?'Explication pas à pas →':index===1?'Vérifier avec un exemple →':'Recommencer l’aide';
   }
   const next=button('Explication pas à pas →',()=>{index=(index+1)%3;step();});panel.append(stage,next);step();return;
  }
  const subnav=E('div','lesson-tabs');subnav.style.cssText='display:grid;gap:8px;margin:12px 0';
  for(const [key,label] of [['school','Exercices du professeur'],['evaluation','Évaluation de la leçon'],['free','Entraînement libre']]){const b=button(label,()=>show('exercises',key),'plain');b.setAttribute('aria-pressed',String(sub===key));subnav.append(b);}
  panel.append(subnav);if(sub==='menu')return;
  if(sub==='free'){if(window.TIM_STUDY_TOOLS)panel.append(window.TIM_STUDY_TOOLS.practice(subjectOf(l),[l,...explanations]));else panel.append(notice('Module de révision indisponible.'));return;}
  const rows=related.filter(e=>sub==='school'?e.kind!=='training'&&window.TIM_EXERCISE.school(e):e.kind==='training');
  if(!rows.length)panel.append(E('p','','Aucun exercice correspondant précisément associé à cette fiche.'));
  for(const ex of rows)panel.append(cardAction(ex.title,quizLabel(ex),null,()=>openExercise(ex.id),attemptFor(ex.id)?'Terminé':'À faire'));
 }
 for(const [key,label] of tabs){const b=button(label,()=>show(key),'plain');b.style.minHeight='44px';nav.append(b);}
 show('ent');scrollTop();}

document.getElementById('lesson-search').addEventListener('input',renderLessonIndex);
function renderRevisions(){const root=clear(document.getElementById('revisions-content'));if(EXAM&&EXAM.date){const box=E('div','panel');box.append(badge('Contrôle confirmé'),E('h3','',EXAM.title+' — '+EXAM.date),E('p','',EXAM.topics||''));root.append(box);}else root.append(notice('Aucun prochain contrôle n’est actuellement renseigné. Dès qu’une date et un programme seront confirmés dans l’ENT, le parent pourra demander une mise à jour du classeur.','notice'));
let grid=E('div','clicklist');for(const l of DATA.lessons){const small=(Array.isArray(l.blocks)?l.blocks:[]).find(b=>b.kind==='table'&&Array.isArray(b.rows));grid.append(cardAction('Fiche '+l.id.slice(1)+' · '+l.title,l.date,small?small.rows.slice(0,2).map(r=>r[0]).join(' · '):l.summary,()=>openLesson(l.id)));}root.append(grid);}
function getRelevantRemedials(){const a=attempts(),miss=new Set();for(const t of a){if(!(t.correctionStatus==='released'&&Array.isArray(t.answers)&&t.answers.length>0))continue;t.answers.forEach((x,i)=>{if(x.correct===false){const skill=exerciseBy(t.id)?.questions[i]?.skill;if(skill&&DATA.skillToRemedy[skill])miss.add(DATA.skillToRemedy[skill]);}});}return [...miss].filter(id=>!attemptFor(id)).map(exerciseBy).filter(Boolean);}
/* Physique-chimie : les 24 exercices sécurisés utilisent leur banque serveur.
   Ils sont affichés dans le menu commun Exercices, sans fabriquer de faux DATA.exercises
   ni exposer les corrigés au navigateur. */
function openPhysicsTrainingFromExercises(id,lessonId,lessonName){
 if(!/^PCQ_L0[1-8]_0[1-3]$/.test(id)||!window.TIM_PHYSICS_TRAINING?.mount){
  alert('Le questionnaire sécurisé de physique-chimie est indisponible.');return;
 }
 page('exercices');
 const index=document.getElementById('exercise-index'),detail=document.getElementById('exercise-detail');
 index.classList.add('hide');
 const root=clear(detail);root.classList.add('active');
 root.append(button('← Retour aux exercices de physique-chimie',()=>{
  detail.classList.remove('active');index.classList.remove('hide');
  renderExerciseIndex();scrollTop();
 },'plain back'));
 root.append(E('p','lesson-type-label bis','PHYSIQUE-CHIMIE · EXERCICE BIS INTERACTIF'));
 root.append(E('h2','',lessonName));
 root.append(E('p','intro',window.__TIM_PARENT?'Mode essai Parent : répondez aux dix questions et obtenez les corrections sans enregistrer de note ni d’XP pour Tim.':'Dix questions, une seule tentative pour Tim. La note et les explications apparaissent après validation et sont visibles sur le compte Parent.'));
 root.append(button('Revoir la leçon avant de répondre',()=>{page('matieres');renderMatiere('Physique-chimie',lessonId);},'plain'));
 const slot=E('div','pc-global-training-slot');root.append(slot);
 window.TIM_PHYSICS_TRAINING.mount(id,slot).catch(e=>{
  slot.replaceChildren(notice('Questionnaire indisponible : '+String(e?.message||e)));
 });
 scrollTop();
}
function renderPhysicsExerciseDirectory(root,toolbar){
 document.getElementById('exercise-search').closest('.toolrow').classList.add('hide');
 root.className='clicklist';
 const names=['Je comprends les mots','J’applique la leçon','Je réponds seul'];
 toolbar.append(button('← Toutes les matières',()=>{
  exerciseSubject='';exerciseGroup='';exerciseMode='';
  renderExerciseIndex();scrollTop();
 },'group-back'),E('h3','','Physique-chimie'));
 document.getElementById('exercise-count').textContent='Physique-chimie · 2 exercices ENT originaux + 24 BIS interactifs'+(entBatchExerciseCount('Physique-chimie')?' + '+entBatchExerciseCount('Physique-chimie')+' entraînements ENT':'');
 root.append(E('p','exercise-type-prompt',window.__TIM_PARENT?'Compte Parent : choisissez une leçon et réalisez un essai des dix questions. Vous verrez la correction sans modifier le score, les XP ni la tentative de Tim.':'Choisis une leçon puis un exercice. Réponds directement sur le site : aucun PDF à remplir. Une seule validation, correction et note immédiates.'));
 const originals=E('section','pc-official-ent-list');
 originals.style.cssText='border:1px solid #aac6e1;background:#edf5fd;border-radius:13px;padding:14px;margin:14px 0;color:#243f61';
 originals.append(E('h3','','Exercices ENT du professeur — 2 fiches à remplir'));
 const originalList=E('div','pc-official-ent-cards');
 if(window.TIM_PHYSICS_ENT?.renderDirectory)window.TIM_PHYSICS_ENT.renderDirectory(originalList);
 else originalList.append(E('p','','Les exercices ENT ne sont pas disponibles.'));
 originals.append(originalList);root.append(originals);
 root.append(E('h3','','Exercices BIS — 24 entraînements interactifs'));

 for(let i=1;i<=8;i++){
  const num=String(i).padStart(2,'0'),lessonId='PC_BIS'+num;
  const l=lessonBy(lessonId);
  if(!l)continue;
  const section=E('section','pc-exercise-lesson');
  section.style.cssText='margin:14px 0 20px;padding:16px 13px;background:#f8faff;color:#253d60;border:1px solid #cbd8e7;border-radius:15px';
  section.append(E('h3','', 'Leçon '+i+' — '+l.title));
  section.append(button('Revoir cette leçon',()=>{page('matieres');renderMatiere('Physique-chimie',lessonId);},'plain'));
  const list=E('div','clicklist');
  list.style.cssText='display:grid;gap:10px;margin-top:12px';
  for(let series=1;series<=3;series++){
   const id='PCQ_L'+num+'_0'+series;
   list.append(cardAction('Exercice '+series+' — '+names[series-1],
    window.__TIM_PARENT?'10 questions · essai Parent sans note ni XP':'10 questions · correction immédiate · une tentative',
    series===3?'Réponses courtes à écrire directement dans le classeur.':'Questions à choix multiples, directement dans le classeur.',
    ()=>openPhysicsTrainingFromExercises(id,lessonId,l.title)));
  }
  section.append(list);root.append(section);
 }
}
/* Anglais : les mêmes cartes d'exercices que pour la physique-chimie,
   sans confondre questionnaires BIS et documents authentiques de l'ENT. */
const ENGLISH_SERIES={
 EN_BIS01:['Comprendre les mots','Appliquer la chronologie','Rédiger des réponses'],
 EN_BIS02:['Reconnaître les noms en -ness','Appliquer la règle','Écrire sans modèle']
};
const ENGLISH_CHAPTERS=['Vacances et prétérit','Personnalité','Similitudes et présentation','Musique et vocabulaire','Actions passées et simultanéité'];
function englishSeriesFor(bis){
 return ENGLISH_SERIES[bis.id]||['Comprendre et rédiger'];
}
function openEnglishTrainingFromExercises(id,lessonId,title){
 const free=/^ENF_L0[1-8]_01$/.test(id);
 if(!(free||/^ENQ_L0[1-8]_0[1-3]$/.test(id))||!window.TIM_ENGLISH_TRAINING?.[free?'mountFree':'mount']){
  alert('Le questionnaire interactif d’anglais est momentanément indisponible.');
  return;
 }
 exerciseSubject='Anglais';
 page('exercices');
 const index=document.getElementById('exercise-index'),detail=document.getElementById('exercise-detail');
 index.classList.add('hide');
 const root=clear(detail);root.classList.add('active');
 root.append(button('← Retour aux exercices d’anglais',()=>{
  detail.classList.remove('active');index.classList.remove('hide');
  renderExerciseIndex();scrollTop();
 },'plain back'));
 root.append(E('p','lesson-type-label bis',free?'ANGLAIS · ENTRAÎNEMENT LIBRE':'ANGLAIS · ÉVALUATION'));
 root.append(E('h2','',title));
 root.append(E('p','intro',window.__TIM_GUEST?'Consultation sans validation ni corrigé.':free?'Dix questions · rejouable à volonté · aucune note ni XP enregistrés.':window.__TIM_PARENT?
  'Essai Parent : dix questions et leur correction, sans enregistrer de tentative, note ou XP pour Tim.':
  'Dix questions · une seule tentative pour Tim · note et correction détaillées après validation.'));
 root.append(button('Revoir cette leçon avant l’exercice',()=>{page('matieres');renderMatiere('Anglais',lessonId);},'plain'));
 const slot=E('div','en-global-training-slot');root.append(slot);
 Promise.resolve(window.TIM_ENGLISH_TRAINING[free?'mountFree':'mount'](id,slot)).catch(error=>{
  slot.replaceChildren(notice('Questionnaire indisponible : '+String(error?.message||error)));
 });
 scrollTop();
}
function renderEnglishExerciseDirectory(root,toolbar){
 const finder=document.getElementById('exercise-search').closest('.toolrow');
 finder.classList.add('hide');root.className='clicklist';
 toolbar.append(button('← Toutes les matières',()=>{
  exerciseSubject='';exerciseGroup='';exerciseMode='';
  renderExerciseIndex();scrollTop();
 },'group-back'),E('h3','','🇬🇧 Anglais — mes exercices'));
 const pack=window.TIM_ANGLAIS_PACK;
 const bis=Array.isArray(pack?.bis)?pack.bis:[];
 if(!bis.length){
  root.append(notice('Le répertoire des leçons d’anglais est indisponible. Aucun exercice ne peut être lancé.'));
  return;
 }
 const total=bis.reduce((n,b)=>n+englishSeriesFor(b).length,0);
 document.getElementById('exercise-count').textContent='Anglais · '+total+' évaluations · '+bis.length+' entraînements libres';
 root.append(E('p','exercise-type-prompt',window.__TIM_PARENT?
  'Choisissez un exercice précis : vous pourrez répondre en mode essai Parent, sans modifier les résultats ni XP de Tim.':
  'Choisis le chapitre : évaluation à tentative unique ou entraînement libre rejouable.'));
 for(const chapter of ENGLISH_CHAPTERS){
  const lessons=bis.filter(b=>b.group===chapter);
  if(!lessons.length)continue;
  const section=E('section','pc-exercise-lesson');
  section.style.cssText='margin:14px 0 18px;padding:15px;background:#f8faff;color:#253d60;border:1px solid #cbd8e7;border-radius:15px';
  section.append(E('h3','','🇬🇧 '+chapter));
  for(const lesson of lessons){
   const title=String(lesson.title||'Leçon BIS');
   section.append(E('h4','',title));
   section.append(button('Revoir la leçon BIS',()=>{page('matieres');renderMatiere('Anglais',lesson.id);},'plain'));
   const list=E('div','clicklist');list.style.cssText='display:grid;gap:9px;margin:10px 0 16px';
   for(const [ix,caption] of englishSeriesFor(lesson).entries()){
    const id='ENQ_L'+lesson.id.slice(-2)+'_0'+(ix+1);
    list.append(cardAction('Exercice '+(ix+1)+' — '+caption,
     window.__TIM_PARENT?'10 questions · essai Parent · 0 XP':'10 questions · note et corrigé immédiats',
     'Thème : '+title+' · Exercice BIS créé pour s’entraîner, et non une fiche originale ENT.',
     ()=>openEnglishTrainingFromExercises(id,lesson.id,title)));
   }
   list.append(cardAction('Entraînement libre','10 questions · sans note ni XP','Rejouable à volonté',()=>openEnglishTrainingFromExercises('ENF_L'+lesson.id.slice(-2)+'_01',lesson.id,title)));
   section.append(list);
  }
  root.append(section);
 }
 const docs=Array.isArray(pack.attachments)?pack.attachments:[];
 const ent=E('section','pc-official-ent-list');
 ent.style.cssText='margin:18px 0;padding:15px;background:#edf5fd;color:#243f61;border:1px solid #aac6e1;border-radius:14px';
 ent.append(E('h3','','Documents et corrections du professeur (ENT) · '+docs.length));
 ent.append(E('p','','Ce sont les pièces originales récupérées dans l’ENT. Certaines sont des leçons ou des corrigés, et non des formulaires notés. Elles restent consultables dans le compte privé.'));
 const byTarget=new Map();
 for(const file of docs){if(!byTarget.has(file.target))byTarget.set(file.target,[]);byTarget.get(file.target).push(file);}
 for(const [target,items] of byTarget){
  const row=E('details','pc-doc-row');row.style.cssText='margin:9px 0;padding:10px;border:1px solid #c2d3e5;border-radius:10px;background:#fff';
  const date=target.slice(-8),day=date.slice(6,8)+'/'+date.slice(4,6);
  row.append(E('summary','',''+day+' — '+items.map(i=>i.name).join(' · ')));
  const slot=E('div');row.append(slot);
  row.addEventListener('toggle',()=>{
   if(!row.open||row.dataset.loaded==='yes')return;
   row.dataset.loaded='yes';
   if(window.TIM_ENGLISH_DOCUMENTS?.render)
    Promise.resolve(window.TIM_ENGLISH_DOCUMENTS.render(target,slot)).catch(e=>slot.append(notice('Document indisponible : '+(e.message||e))));
   else slot.append(notice('Lecteur des documents ENT momentanément indisponible.'));
  });
  ent.append(row);
 }
 root.append(ent);
 const homework=Array.isArray(pack.homework)?pack.homework:[];
 if(homework.length){
  const listing=E('details','panel');
  listing.style.cssText='padding:14px;margin:12px 0';
  listing.append(E('summary','','Consignes et devoirs de l’ENT · '+homework.length+' entrées'));
  listing.append(E('p','','L’ENT contient ces consignes. Cela ne prouve pas que les exercices ont été réalisés ni corrigés par Tim.'));
  for(const task of homework){
   const day=String(task.due||'').slice(8,10)+'/'+String(task.due||'').slice(5,7);
   listing.append(E('p','',day+' — '+task.title+(task.content?' : '+task.content:'')));
  }
  root.append(listing);
 }
}

/* SVT : mêmes accès directs que les exercices d'anglais et de physique. */
function openSvtTrainingFromExercises(id,lessonId,title){
 if(!/^SVQ_L0[1-7]_0[1-2]$/.test(id)||!window.TIM_SVT_TRAINING?.mount){
  alert('Questionnaire SVT indisponible.');return;
 }
 exerciseSubject='SVT';
 page('exercices');
 const index=document.getElementById('exercise-index'),detail=document.getElementById('exercise-detail');
 index.classList.add('hide');
 const root=clear(detail);root.classList.add('active');
 root.append(button('← Retour aux exercices de SVT',()=>{
  detail.classList.remove('active');index.classList.remove('hide');
  renderExerciseIndex();scrollTop();
 },'plain back'));
 root.append(E('h2','',title));
 root.append(E('p','intro',window.__TIM_PARENT?
  'Mode Parent : dix questions, correction complète, sans enregistrer de note ou XP pour Tim.':
  'Dix questions. Une seule tentative, note et correction immédiatement après validation.'));
 root.append(button('Revoir la leçon BIS',()=>{page('matieres');renderMatiere('SVT',lessonId);},'plain'));
 const slot=E('div','svt-global-training-slot');root.append(slot);
 Promise.resolve(window.TIM_SVT_TRAINING.mount(id,slot)).catch(e=>slot.append(notice('Exercice indisponible : '+String(e?.message||e))));
 scrollTop();
}
function renderSvtExerciseDirectory(root,toolbar){
 const finder=document.getElementById('exercise-search').closest('.toolrow');
 finder.classList.add('hide');root.className='clicklist';
 toolbar.append(button('← Toutes les matières',()=>{exerciseSubject='';exerciseGroup='';exerciseMode='';renderExerciseIndex();scrollTop();},'group-back'),E('h3','','🌱 SVT — Mes exercices'));
 const pack=window.TIM_SVT_PACK,chapters=pack?.chapters||[],bis=pack?.bis||[];
 if(!bis.length){root.append(notice('Les leçons SVT ne sont pas disponibles.'));return;}
 document.getElementById('exercise-count').textContent='SVT · 14 exercices de 10 questions';
 root.append(E('p','exercise-type-prompt',window.__TIM_PARENT?
  'Choisis un questionnaire : essai Parent sans enregistrer de copie ni de XP.':
  'Choisis la leçon et le type de questions. Chaque exercice ne se valide qu’une fois.'));
 for(const chapter of chapters){
  const lessons=bis.filter(b=>b.group===chapter);
  const section=E('section','svt-exercise-lesson');
  section.style.cssText='margin:12px 0;padding:14px;background:#f3f9fb;color:#244451;border:1px solid #b9d8d5;border-radius:14px';
  section.append(E('h3','','🌱 '+chapter));
  for(const b of lessons){
   section.append(E('h4','',b.title));
   section.append(button('Leçon BIS illustrée',()=>{page('matieres');renderMatiere('SVT',b.id);},'plain'));
   for(let i=1;i<=2;i++){
    const id='SVQ_L'+b.id.slice(-2)+'_0'+i;
    section.append(cardAction('Exercice '+i+' — '+(i===1?'Comprendre les notions':'Répondre par écrit'),
     '10 questions · note /10 · correction immédiate',
     'Entraînement BIS créé à partir du cours · '+b.title,
     ()=>openSvtTrainingFromExercises(id,b.id,b.title+' · exercice '+i)));
   }
  }
  root.append(section);
 }
 const ent=E('details','panel');
 ent.style.cssText='margin:15px 0;padding:12px';
 ent.append(E('summary','','Consignes et devoirs d’origine ENT · '+pack.homework.length));
 ent.append(E('p','','Ces consignes ont été récupérées du cahier de textes et ne sont pas automatiquement des exercices réalisés ou notés par Tim.'));
 for(const h of pack.homework)ent.append(E('p','',h.due.slice(8,10)+'/'+h.due.slice(5,7)+' — '+h.title+' : '+h.content));
 root.append(ent);
 if(pack.attachments?.length){
  const original=E('section','panel');
  original.style.cssText='margin:12px 0;padding:14px';
  original.append(E('h3','','Fichier original du professeur : '+pack.attachments[0].name));
  original.append(button('Ouvrir la séance du 3 novembre',()=>{page('matieres');renderMatiere('SVT','SVT_ENT_20261103');},'plain'));
  root.append(original);
 }
}
/* Histoire-géographie : mêmes accès directs que les exercices d'anglais et de physique. */
function openHgTrainingFromExercises(id,lessonId,title){
 if(!/^HGQ_L0[1-8]_0[1-2]$/.test(id)||!window.TIM_HG_TRAINING?.mount){
  alert('Questionnaire Histoire-géographie indisponible.');return;
 }
 const targetSubject=exerciseSubject==='EMC'?'EMC':'Histoire-géographie';
 exerciseSubject=targetSubject;
 page('exercices');
 const index=document.getElementById('exercise-index'),detail=document.getElementById('exercise-detail');
 index.classList.add('hide');
 const root=clear(detail);root.classList.add('active');
 root.append(button('← Retour aux exercices de '+targetSubject,()=>{
  detail.classList.remove('active');index.classList.remove('hide');
  renderExerciseIndex();scrollTop();
 },'plain back'));
 root.append(E('h2','',title));
 root.append(E('p','intro',window.__TIM_PARENT?
  'Mode Parent : dix questions, correction complète, sans enregistrer de note ou XP pour Tim.':
  'Dix questions. Une seule tentative, note et correction immédiatement après validation.'));
 root.append(button('Revoir la leçon BIS',()=>{page('matieres');renderMatiere(targetSubject,lessonId);},'plain'));
 const slot=E('div','hg-global-training-slot');root.append(slot);
 Promise.resolve(window.TIM_HG_TRAINING.mount(id,slot)).catch(e=>slot.append(notice('Exercice indisponible : '+String(e?.message||e))));
 scrollTop();
}
function renderHgExerciseDirectory(root,toolbar){
 const finder=document.getElementById('exercise-search').closest('.toolrow');
 finder.classList.add('hide');root.className='clicklist';
 const emcOnly=exerciseSubject==='EMC';
 toolbar.append(button('← Toutes les matières',()=>{exerciseSubject='';exerciseGroup='';exerciseMode='';renderExerciseIndex();scrollTop();},'group-back'),E('h3','',emcOnly?'⚖ EMC — Mes exercices':'🌍 Histoire-géographie — Mes exercices'));
 const pack=window.TIM_HG_PACK,chapters=(pack?.chapters||[]).filter(x=>!emcOnly||/\(EMC\)/.test(x)),bis=(pack?.bis||[]).filter(x=>chapters.includes(x.group));
 if(!bis.length){root.append(notice('Les leçons Histoire-géographie ne sont pas disponibles.'));return;}
 document.getElementById('exercise-count').textContent=(emcOnly?'EMC':'Histoire-géographie')+' · '+(bis.length*2)+' exercices de 10 questions';
 root.append(E('p','exercise-type-prompt',window.__TIM_PARENT?
  'Choisis un questionnaire : essai Parent sans enregistrer de copie ni de XP.':
  'Choisis la leçon et le type de questions. Chaque exercice ne se valide qu’une fois.'));
 for(const chapter of chapters){
  const lessons=bis.filter(b=>b.group===chapter);
  const section=E('section','hg-exercise-lesson');
  section.style.cssText='margin:12px 0;padding:14px;background:#f3f9fb;color:#244451;border:1px solid #b9d8d5;border-radius:14px';
  section.append(E('h3','',(emcOnly?'⚖ ':'🌍 ')+chapter));
  for(const b of lessons){
   section.append(E('h4','',b.title));
   section.append(button('Leçon BIS illustrée',()=>{page('matieres');renderMatiere(emcOnly?'EMC':'Histoire-géographie',b.id);},'plain'));
   for(let i=1;i<=2;i++){
    const id='HGQ_L'+b.id.slice(-2)+'_0'+i;
    section.append(cardAction('Exercice '+i+' — '+(i===1?'Comprendre les notions':'Répondre par écrit'),
     '10 questions · note /10 · correction immédiate',
     'Entraînement BIS créé à partir du cours · '+b.title,
     ()=>openHgTrainingFromExercises(id,b.id,b.title+' · exercice '+i)));
   }
  }
  root.append(section);
 }
 const ent=E('details','panel');
 ent.style.cssText='margin:15px 0;padding:12px';
 // Cette liste vient des identifiants réels de l'ENT, pas d'une recherche de mots approximative.
 const emcHomeworkIds=new Set(['10099~213498','10099~213669','10099~214592','10099~214770','10099~215099']);
 const displayedHomework=emcOnly?pack.homework.filter(h=>emcHomeworkIds.has(h.id)):pack.homework;
  ent.append(E('summary','','Consignes et devoirs d’origine ENT · '+displayedHomework.length));
 ent.append(E('p','','Ces consignes ont été récupérées du cahier de textes et ne sont pas automatiquement des exercices réalisés ou notés par Tim.'));
 for(const h of displayedHomework)ent.append(E('p','',h.due.slice(8,10)+'/'+h.due.slice(5,7)+' — '+h.title+' : '+h.content));
 root.append(ent);
 if(!emcOnly&&pack.attachments?.length){
  const original=E('section','panel');
  original.style.cssText='margin:12px 0;padding:14px';
  original.append(E('h3','','Fichier original du professeur : '+pack.attachments[0].name));
  original.append(button('Ouvrir la séance du 23 septembre',()=>{page('matieres');renderMatiere('Histoire-géographie','HG_ENT_20260923');},'plain'));
  root.append(original);
 }
}
/* Français : mêmes accès directs que les exercices d'anglais et de physique. */
function openFrTrainingFromExercises(id,lessonId,title){
 if(!/^FRQ_L(?:0[1-9]|1[0-3])_0[1-2]$/.test(id)||!window.TIM_FR_TRAINING?.mount){
  alert('Questionnaire de français indisponible.');return;
 }
 exerciseSubject='Français';
 page('exercices');
 const index=document.getElementById('exercise-index'),detail=document.getElementById('exercise-detail');
 index.classList.add('hide');
 const root=clear(detail);root.classList.add('active');
 root.append(button('← Retour aux exercices de français',()=>{
  detail.classList.remove('active');index.classList.remove('hide');
  renderExerciseIndex();scrollTop();
 },'plain back'));
 root.append(E('h2','',title));
 root.append(E('p','intro',window.__TIM_PARENT?
  'Mode Parent : dix questions, correction complète, sans enregistrer de note ou XP pour Tim.':
  'Dix questions. Une seule tentative, note et correction immédiatement après validation.'));
 root.append(button('Revoir la leçon BIS',()=>{page('matieres');renderMatiere('Français',lessonId);},'plain'));
 const slot=E('div','fr-global-training-slot');root.append(slot);
 Promise.resolve(window.TIM_FR_TRAINING.mount(id,slot)).catch(e=>slot.append(notice('Exercice indisponible : '+String(e?.message||e))));
 scrollTop();
}
function renderFrExerciseDirectory(root,toolbar){
 const finder=document.getElementById('exercise-search').closest('.toolrow');
 finder.classList.add('hide');root.className='clicklist';
 toolbar.append(button('← Toutes les matières',()=>{exerciseSubject='';exerciseGroup='';exerciseMode='';renderExerciseIndex();scrollTop();},'group-back'),E('h3','','📖 Français — Mes exercices'));
 const pack=window.TIM_FR_PACK,chapters=pack?.chapters||[],bis=pack?.bis||[];
 if(!bis.length){root.append(notice('Les leçons Français ne sont pas disponibles.'));return;}
 document.getElementById('exercise-count').textContent='Français · '+(bis.length*2)+' exercices BIS de 10 questions'+(entBatchExerciseCount('Français')?' · '+entBatchExerciseCount('Français')+' entraînements ENT':'');
 root.append(E('p','exercise-type-prompt',window.__TIM_PARENT?
  'Choisis un questionnaire : essai Parent sans enregistrer de copie ni de XP.':
  'Choisis la leçon et le type de questions. Chaque exercice ne se valide qu’une fois.'));
 for(const chapter of chapters){
  const lessons=bis.filter(b=>b.group===chapter);
  const section=E('section','fr-exercise-lesson');
  section.style.cssText='margin:12px 0;padding:14px;background:#f3f9fb;color:#244451;border:1px solid #b9d8d5;border-radius:14px';
  section.append(E('h3','','📖 '+chapter));
  for(const b of lessons){
   section.append(E('h4','',b.title));
   section.append(button('Leçon BIS illustrée',()=>{page('matieres');renderMatiere('Français',b.id);},'plain'));
   for(let i=1;i<=2;i++){
    const id='FRQ_L'+b.id.slice(-2)+'_0'+i;
    section.append(cardAction('Exercice '+i+' — '+(i===1?'Comprendre les notions':'Répondre par écrit'),
     '10 questions · note /10 · correction immédiate',
     'Entraînement BIS créé à partir du cours · '+b.title,
     ()=>openFrTrainingFromExercises(id,b.id,b.title+' · exercice '+i)));
   }
  }
  root.append(section);
 }
 const ent=E('details','panel');
 ent.style.cssText='margin:15px 0;padding:12px';
 ent.append(E('summary','','Consignes et devoirs d’origine ENT · '+pack.homework.length));
 ent.append(E('p','','Ces consignes ont été récupérées du cahier de textes et ne sont pas automatiquement des exercices réalisés ou notés par Tim.'));
 for(const h of pack.homework)ent.append(E('p','',h.due.slice(8,10)+'/'+h.due.slice(5,7)+' — '+h.title+' : '+h.content));
 root.append(ent);
 if(pack.attachments?.length){
  const originals=E('details','panel');
  originals.style.cssText='margin:14px 0;padding:14px';
  originals.append(E('summary','','PDF originaux de M. Simiez · '+pack.attachments.length+' références ENT'));
  originals.append(E('p','','Ces documents sont des fiches de travail du professeur et non des exercices créés. Certains fichiers sont des exemplaires identiques rattachés à des séances différentes.'));
  const groups=new Map();
  for(const doc of pack.attachments){
   if(!groups.has(doc.target))groups.set(doc.target,[]);
   groups.get(doc.target).push(doc);
  }
  for(const [target,docs] of groups){
   const row=E('details','fr-document-row');
   row.style.cssText='margin:9px 0;padding:10px;background:#f5faff;color:#284052;border-radius:10px';
   row.append(E('summary','',docs[0].date.slice(8,10)+'/'+docs[0].date.slice(5,7)+' — '+docs.map(d=>d.name).join(' · ')));
   const slot=E('div');row.append(slot);
   row.addEventListener('toggle',()=>{
    if(!row.open||row.dataset.loaded==='yes')return;
    row.dataset.loaded='yes';
    Promise.resolve(window.TIM_FR_DOCUMENTS?.render(target,slot)).catch(e=>slot.append(notice('Document indisponible : '+String(e.message||e))));
   });
   originals.append(row);
  }
  root.append(originals);
 }
}
function renderMathOfficialExercises(root,toolbar){
 const finder=document.getElementById('exercise-search').closest('.toolrow');
 finder.classList.add('hide');root.className='clicklist';
 toolbar.append(button('← Toutes les matières',()=>{
  exerciseSubject='';exerciseMode='';exerciseGroup='';
  renderExerciseIndex();scrollTop();
 },'group-back'),E('h3','','Mathématiques — exercices ENT du professeur'));
 document.getElementById('exercise-count').textContent='Mathématiques · 2 fiches ENT interactives · note sur 10 et XP';
 const intro=E('p','exercise-type-prompt',window.__TIM_PARENT
  ?'Compte Parent : remplissez les exercices originaux en mode essai, avec correction sans toucher aux notes ni aux XP de Tim.'
  :'Compte Tim : deux vraies fiches de Mme Pialet à remplir ici, avec une seule validation, note, correction et XP.');
 root.append(intro);
 const directory=E('section','math-ent-main-directory');directory.style.cssText='margin:12px 0';
 if(window.TIM_MATH_ENT?.renderDirectory)window.TIM_MATH_ENT.renderDirectory(directory);
 else directory.append(E('p','','Les formulaires originaux de maths sont momentanément indisponibles.'));
 root.append(directory);
 root.append(button('Voir les leçons et évaluations BIS de mathématiques',()=>{
  page('matieres');renderMatiere('Mathématiques');
 },'plain'));
}
// Raccorder les entraînements créés depuis les ZIP ENT aux répertoires
// propres à chaque matière, sans remplacer les parcours historiques.
function renderEntBatchExerciseIndex(root){
 const extra=DATA.exercises.filter(ex=>visibleEntExercise(ex)&&ex.timEntBatch===true&&
   ex.subject===exerciseSubject&&ex.kind==='training'&&!ex.homeworkBonus);
 if(!extra.length)return;
 const box=E('section','panel ent-exercise-imports');
 box.append(E('h3','','Nouveaux entraînements des cours ENT'));
 box.append(E('p','small','Dix questions, correction détaillée et une seule tentative.'));
 for(const ex of extra)box.append(cardAction(ex.title,'Entraînement de leçon · 10 questions',
   ex.description||'',()=>openExercise(ex.id),attemptFor(ex.id)?'Terminé':'À faire'));
 root.prepend(box);
}
function renderExerciseIndex(){
 const root=clear(document.getElementById('exercise-list')),q=norm(document.getElementById('exercise-search').value),topic=document.getElementById('exercise-topic').value;
 const toolbar=clear(document.getElementById('exercise-subject-toolbar'));
 const finder=document.getElementById('exercise-search').closest('.toolrow');
 const extras=clear(document.getElementById('recommended-extra'));
 // Le bonus du cahier est un NOUVEL exercice stocké côté serveur.
 // Ne cacher l'ancienne carte non terminée que si la nouvelle version existe réellement.
 // Les copies terminées restent accessibles ; aucune note ni réponse n'est modifiée.
 const newerNazismBonus=DATA.exercises.some(e=>e.id==='BD1611_HG02'&&e.homeworkBonus===true&&e.questions?.length===10);
 const bases=DATA.exercises.filter(e=>visibleEntExercise(e)&&!window.TIM_EXERCISE.challenge(e)&&
  !(newerNazismBonus&&e.id==='BD1611_HG01'&&!attemptFor(e.id)));
  const isHomeworkBonus=exerciseMode==='homework-bonus'&&!exerciseSubject;
  const pageTitle=document.querySelector('#exercices .pagehead h2');
  const pageIntro=document.querySelector('#exercices .pagehead .intro');
  if(pageTitle)pageTitle.textContent=isHomeworkBonus?'Bonus devoirs':'Mes exercices';
  if(pageIntro)pageIntro.textContent=isHomeworkBonus?'Matière d’abord, puis sujet. Ces révisions sont créées dans le classeur, elles ne remplacent pas les fiches du professeur.':'Choisis une matière, un devoir ou un défi. Les entraînements libres sont rejouables ; les évaluations et défis gardent leurs règles.';
 if(exerciseSubject==='Physique-chimie'){renderPhysicsExerciseDirectory(root,toolbar);renderEntBatchExerciseIndex(root);return;}
 if(exerciseSubject==='Anglais'){renderEnglishExerciseDirectory(root,toolbar);renderEntBatchExerciseIndex(root);return;}
  if(exerciseSubject==='SVT'){renderSvtExerciseDirectory(root,toolbar);renderEntBatchExerciseIndex(root);return;}
  if(exerciseSubject==='Histoire-géographie'||exerciseSubject==='EMC'){renderHgExerciseDirectory(root,toolbar);renderEntBatchExerciseIndex(root);return;}
 if(exerciseSubject==='Français'){renderFrExerciseDirectory(root,toolbar);renderEntBatchExerciseIndex(root);return;}
 if(exerciseSubject==='Mathématiques'){renderMathOfficialExercises(root,toolbar);renderEntBatchExerciseIndex(root);return;}
 if(!exerciseSubject){
  finder.classList.add('hide');root.className='matter-grid';
  if(exerciseMode==='parent-all'&&window.__TIM_PARENT&&!window.__TIM_GUEST){
   root.className='clicklist';
   if(pageTitle)pageTitle.textContent='Essais Parent — questionnaires';
   if(pageIntro)pageIntro.textContent='Choisissez un questionnaire : correction sans enregistrement, même si Tim l’a déjà terminé.';
   toolbar.append(button('← Tous les exercices',()=>{exerciseMode='';renderExerciseIndex();scrollTop();},'group-back'));
   const all=DATA.exercises.filter(ex=>ex.enabled!==false&&ex.kind!=='translation-help-log'&&ex.questions?.length&&!entReplacementFor(ex));
   const filter=E('input','answer');filter.type='search';filter.placeholder='Rechercher par matière ou titre';filter.setAttribute('aria-label','Rechercher un questionnaire Parent');
   const list=E('div','clicklist');root.append(filter,list);
   const draw=()=>{clear(list);const term=norm(filter.value);const rows=all.filter(ex=>!term||norm((ex.subject||'')+' '+ex.title+' '+ex.kind).includes(term));list.append(E('p','small',rows.length+' questionnaires'));for(const ex of rows)list.append(cardAction(ex.title,[ex.subject||'Matières mélangées',ex.questions.length+' questions'].join(' · '),'Essai sans enregistrement',()=>openExercise(ex.id,{skipOpening:true}),'Essai Parent'));};
   filter.addEventListener('input',draw);draw();return;
  }
  if(exerciseMode==='daily-free'){
   root.className='clicklist tim-daily-directory';
   if(pageTitle)pageTitle.textContent='Mes défis quotidiens';
   if(pageIntro)pageIntro.textContent=window.__TIM_GUEST?'Choisis une série à consulter, sans validation.':'Choisis une série. Une seule validation par défi.';
   document.getElementById('exercise-count').textContent='';
   toolbar.append(button('← Tous les exercices',()=>{exerciseMode='';renderExerciseIndex();scrollTop();},'group-back'));
   const panel=freeEntDailyPanel(false);
   root.append(panel||notice('Aucune série disponible actuellement.'));
   return;
  }
  if(exerciseMode==='homework-bonus'){
   root.className='clicklist homework-bonus-list';
   const homework=bases.filter(e=>e.homeworkBonus===true).sort((a,b)=>{const order=['Anglais','Espagnol','Français','Histoire-géographie','Mathématiques','Physique-chimie','SVT'];const key=x=>{const i=order.indexOf(x.subject||'Espagnol');return i<0?order.length:i;};return key(a)-key(b);});
   document.getElementById('exercise-count').textContent=homework.length+' révision(s)'+(window.__TIM_GUEST?'':' · '+homework.filter(e=>attemptFor(e.id)).length+' terminée(s)');
   const back=button('← Tous les exercices',()=>{exerciseMode='';renderExerciseIndex();},'group-back');
   back.style.setProperty('color','#e6efff','important');toolbar.append(back);
   if(!homework.length){
    const empty=notice('Aucun exercice bonus de devoirs n’est encore publié. Les exercices préparés ensemble apparaîtront ici, sans modifier tes devoirs de l’ENT.');
    empty.style.color='#243c5b';root.append(empty);
   }
   else for(const ex of homework)root.append(homeworkBonusCard(ex));
   return;
  }
  if(exerciseMode==='school-all'){
   root.className='clicklist';const schoolwork=bases.filter(e=>window.TIM_EXERCISE.mode(e)==='school');
   document.getElementById('exercise-count').textContent='Devoirs de l’école · XP selon l’exercice';toolbar.append(button('← Toutes les matières',()=>{exerciseMode='';renderExerciseIndex();},'group-back'));
   if(!schoolwork.length)root.append(notice('Aucun devoir de l’ENT n’a encore été publié dans le classeur.'));
   else for(const ex of schoolwork)root.append(cardAction(ex.title,(ex.subject||'Espagnol')+' · '+(ex.kind==='training'?'jusqu’à +1 XP':'0 XP'),exerciseDescription(ex),()=>openExercise(ex.id),attemptFor(ex.id)?'Terminé':'À faire'));return;
  }
  if(exerciseMode==='bonus-mission'){
   root.className='clicklist';document.getElementById('exercise-count').textContent='Défis bonus libres · sans calendrier';
   toolbar.append(button('← Tous les exercices',()=>{exerciseMode='';bonusCatalogSubject='';renderExerciseIndex();scrollTop();},'group-back'));
   root.append(bonusMissionPanel(false));return;
  }
  document.getElementById('exercise-count').textContent='';
  root.className='exercise-home-menu';
  const overview=E('section','exercise-menu-section');
  overview.append(E('h3','','Devoirs et défis'));
  const actions=E('div','exercise-menu-actions');
  const dailyCount=DATA.exercises.filter(ex=>ex.timEntBatch===true&&ex.kind==='daily'&&ex.category==='challenge'&&ex.questions?.length===10).length;
  const entries=[
   ['school-all','📚','Devoirs de l’école','Consulter les devoirs et exercices ENT'],
   ['homework-bonus','📝','Bonus devoirs','Réviser les devoirs du collège'],
   ['daily-free','⚡','Défis quotidiens',dailyCount+' séries · 10 questions · jusqu’à +5 XP'],
   ['bonus-mission','⭐','Défis bonus','Choisir une matière puis un défi']
  ];
  if(window.__TIM_PARENT&&!window.__TIM_GUEST)entries.unshift(['parent-all','✓','Essais Parent — questionnaires','Tous les questionnaires généraux et défis, sans note ni XP de Tim']);
  for(const [mode,icon,title,desc] of entries){
   const b=E('button','exercise-menu-action');b.type='button';
   b.append(E('span','exercise-menu-icon',icon));
   const copy=E('span','exercise-menu-copy');copy.append(E('strong','',title),E('small','',desc));
   b.append(copy,E('span','exercise-menu-arrow','›'));
   b.onclick=()=>{exerciseSubject='';exerciseGroup='';exerciseMode=mode;bonusCatalogSubject='';renderExerciseIndex();scrollTop();};
   actions.append(b);
  }
  overview.append(actions);root.append(overview);
  const subjects=E('section','exercise-menu-section');
  subjects.append(E('h3','','Exercices par matière'));
  const subjectList=E('div','exercise-subject-grid');
  subjects.append(subjectList);root.append(subjects);
  const icons=['🇪🇸','∑','⚗','EN','📖','🌍','⚖','🌱','⚙'];
  SCHOOL_SUBJECTS.forEach((name,i)=>{const count=catalogExerciseCount(name);
    const b=E('button','matter-card'+(name==='Espagnol'?' matter-espanol':''));b.type='button';
    b.append(E('span','ico',name==='Anglais'?'🇬🇧':name==='SVT'?'🌱':name==='Histoire-géographie'?'🌍':name==='Français'?'📖':icons[i]||'▤'),E('strong','',name),E('small','',count?count+' exercice(s) disponible(s)':'À compléter avec les cours de Tim'));
    if(count)b.addEventListener('click',()=>{exerciseSubject=name;exerciseGroup='';exerciseMode='';document.getElementById('exercise-search').value='';renderExerciseIndex();scrollTop();});
    else {b.disabled=true;b.classList.add('pending-subject');}subjectList.append(b);
  });return;
 }
 finder.classList.remove('hide');root.className='clicklist';
 toolbar.append(button('← Toutes les matières',()=>{exerciseSubject='';exerciseGroup='';exerciseMode='';document.getElementById('exercise-search').value='';renderExerciseIndex();scrollTop();},'group-back'),E('h3','',exerciseSubject));
 const bySubject=bases.filter(e=>(e.subject||'Espagnol')===exerciseSubject);
 if(!exerciseMode&&!q){
  finder.classList.add('hide');document.getElementById('exercise-count').textContent='Choisis ta mission :';
  const choices=E('div','exercise-type-choice');
  for(const [mode,label,icon,desc] of [
   ['school','DEVOIRS DE L’ÉCOLE','📚','Devoirs ENT et entraînements liés · XP selon le barème de chaque exercice.'],
   ['bonus','EXERCICES BONUS','⭐','Exercices créés pour s’entraîner · XP selon le barème de chaque exercice.']
  ]){
   const found=bySubject.filter(e=>window.TIM_EXERCISE.mode(e)===mode);
   const tile=E('button','exercise-type-tile '+mode);tile.type='button';
   tile.append(E('span','type-icon',icon),E('strong','',label),E('small','',desc),E('span','type-counter',found.length+' exercice(s)'));
   tile.addEventListener('click',()=>{exerciseMode=mode;exerciseGroup='';renderExerciseIndex();});choices.append(tile);
  }
  root.append(E('p','exercise-type-prompt','Le nombre d’XP dépend de l’exercice et de ta note. Le barème est indiqué sur chaque fiche.'),choices);
  return;
 }
 // Exercices bonus de la matière : afficher exactement les exercices comptés
 // par la tuile « EXERCICES BONUS ». Les défis bonus libres (bonus-day) ont
 // leur propre entrée « Défis bonus » et ne doivent pas masquer cette liste.
 if(exerciseMode==='bonus'&&!q){
  finder.classList.add('hide');
  const bonusList=bySubject.filter(e=>window.TIM_EXERCISE.mode(e)==='bonus');
  document.getElementById('exercise-count').textContent='Tes exercices bonus en '+exerciseSubject+' · '+bonusList.length+' exercice(s)';
  toolbar.append(button('← Devoirs / bonus',()=>{exerciseMode='';exerciseGroup='';renderExerciseIndex();},'group-back'));
  if(!bonusList.length)root.append(notice('Aucun exercice bonus pour le moment dans cette matière.'));
  for(const ex of bonusList)root.append(cardAction(ex.title,(lessonBy(ex.lesson)?.title||exerciseSubject)+' · '+quizLabel(ex),exerciseDescription(ex),()=>openExercise(ex.id),attemptFor(ex.id)?'Terminé':'À faire'));
  return;
 }
 finder.classList.remove('hide');
 if(exerciseMode)toolbar.append(button('← Devoirs / bonus',()=>{exerciseMode='';exerciseGroup='';document.getElementById('exercise-search').value='';renderExerciseIndex();},'group-back'));
 const categoryExercises=bySubject.filter(e=>!exerciseMode||window.TIM_EXERCISE.mode(e)===(exerciseMode==='bonus-all'?'bonus':exerciseMode));
 const groups=exerciseGroupDefs(categoryExercises);
 if(!q&&!exerciseGroup){
  root.classList.add('group-picker');document.getElementById('exercise-count').textContent=exerciseMode==='bonus-all'?'Tous les exercices bonus · Choisis un thème :':exerciseMode==='school'?'Devoirs de l’école · Choisis un thème :':'Exercices bonus · Choisis un thème :';
  if(!categoryExercises.length){root.append(notice(exerciseMode==='school'?'Aucun devoir de l’ENT publié pour cette matière.':'Aucun exercice bonus pour le moment.')); return;}
  for(const g of groups){const count=categoryExercises.filter(e=>g.topics.includes(chapterOf(lessonBy(e.lesson)))).length;root.append(groupTile({...g,sub:g.sub.replace('Identité, goûts, écrire une lettre','Questions sur toi et tes goûts')},count,()=>{exerciseGroup=g.title;renderExerciseIndex();},'exercice'));}return;
 }
 root.classList.remove('group-picker');
 if(exerciseGroup&&!q)root.append(button('← Tous les thèmes',()=>{exerciseGroup='';renderExerciseIndex();},'group-back'));
 const group=groups.find(g=>g.title===exerciseGroup);
 const found=categoryExercises.filter(e=>{const l=lessonBy(e.lesson);return l&&(topic==='all'||chapterOf(l)===topic)&&(!group||q||group.topics.includes(chapterOf(l)))&&(!q||norm(e.title+' '+l.title+' '+quizLabel(e)).includes(q));});
 document.getElementById('exercise-count').textContent=found.length+' exercice(s) · '+found.filter(e=>attemptFor(e.id)).length+' terminé(s)';
 for(const ex of found)root.append(cardAction(ex.title,lessonBy(ex.lesson).title+' · '+quizLabel(ex),exerciseDescription(ex),()=>openExercise(ex.id),attemptFor(ex.id)?'Terminé':'À faire'));
 if(!found.length)root.append(notice('Aucun exercice dans cette sélection.'));
 const available=getRelevantRemedials().filter(e=>(e.subject||'Espagnol')===exerciseSubject&&(!exerciseMode||window.TIM_EXERCISE.mode(e)===exerciseMode));
 if(available.length&&!exerciseMode){extras.append(E('h3','separated','Nouveaux exercices conseillés après une erreur'));const c=E('div','clicklist');for(const ex of available)c.append(cardAction(ex.title,lessonBy(ex.lesson).title,'Questions différentes de l’exercice déjà validé',()=>openExercise(ex.id)));extras.append(c);}
}
function answerValue(input){if(input.type==='radio'){const chosen=document.querySelector('input[name="'+input.name+'"]:checked');return chosen?chosen.value:'';}return input.value;}
function freeOrTextAnswer(question,answer){if(question.type==='free')return null;const correct=question.type==='mc'?String(question.right)===String(answer):[question.right,...(question.also||[])].some(x=>norm(x)===norm(answer));return correct;}
// Les nouveaux énoncés espagnols conservent l'original : traduction FR
// visible uniquement après clic et lecture audio espagnole à la demande.
function renderEntSpanishQuestionAids(row,ex,q,shown=q.q){
 // Consigne originale intacte : seule la TRADUCTION de la consigne est affichée
 // sur demande. Même fonctionnement pour les nouveaux exercices EN et ES.
 if(ex.timEntBatch!==true)return;
 const language=q.subject||ex.subject;
 if(language!=='Espagnol'&&language!=='Anglais')return;
 const translated=String(q.fr||q.translationFr||'').trim();
 if(!translated)return;
 const tools=E('div','ent-spanish-question-aids');
 const french=E('p','ent-question-translation','Traduction : '+translated);
 french.hidden=true;
 tools.append(button('Traduire en français',()=>{
   french.hidden=!french.hidden;
 },'plain'));
 if(typeof window.speechSynthesis!=='undefined'&&typeof window.SpeechSynthesisUtterance!=='undefined'){
   if(language==='Anglais'){
     tools.append(button('Écouter en anglais',()=>{
       const voice=new SpeechSynthesisUtterance(String(shown||q.q||''));
       voice.lang='en-GB';voice.rate=0.9;
       window.speechSynthesis.speak(voice);
     },'plain'));
   }else{
     tools.append(button('Écouter en espagnol',()=>{
       const voice=new SpeechSynthesisUtterance(String(shown||q.q||''));
       voice.lang='es-ES';voice.rate=0.9;
       window.speechSynthesis.speak(voice);
     },'plain'));
   }
 }
 row.append(tools,french);
}

// Clarifications de présentation uniquement : mêmes choix, mêmes indices,
// même banque et aucun changement aux notes ou aux copies déjà enregistrées.
function timEntClarifiedPrompt(ex,q){
 if(ex.timEntBatch!==true)return q.q;
 const p=String(q.q||'');
 const fixes={
  'Completa: ¿___ vives?':'Completa: ¿___ vives? — Vivo en Nîmes.',
  'Completa: ¿___ eres?':'Completa: ¿___ eres? — Soy Ana, tu nueva compañera.',
  'Completa: ¿___ te llamas?':'Completa: ¿___ te llamas? — Me llamo Ana.',
  'Completa: ¿___ haces?':'Completa: ¿___ haces? — Leo un libro.',
  'Completa: español ___ inglés.':'Completa con una conjunción copulativa (une los dos idiomas): español ___ inglés.',
  'Completa: español ___ francés.':'Completa con una conjunción copulativa (une los dos idiomas): español ___ francés.',
  'Complete: We looked ___ the meaning of a word.':'Complete with the phrasal verb meaning ‘find information in a dictionary’: We looked ___ the meaning of a word.',
  'Avec AM=3, AB=6, AN=4 et AC=8, que vaut AN/AC ?':'Dans le triangle ABC, M est sur [AB] et N sur [AC]. AM = 3 cm, AB = 6 cm, AN = 4 cm et AC = 8 cm. Calcule AN/AC.',
  'Dans ce même type de configuration, AM=2, AB=6, AN=3, AC=9. Quels rapports obtient-on ?':'Dans le triangle ABC, M est sur [AB] et N sur [AC]. AM = 2 cm, AB = 6 cm, AN = 3 cm, AC = 9 cm. Calcule AM/AB et AN/AC.',
  'AM=3, AB=9, AN=4, AC=8. Quel constat faut-il faire ?':'Dans le triangle ABC, M est sur [AB] et N sur [AC]. AM = 3 cm, AB = 9 cm, AN = 4 cm et AC = 8 cm. Compare AM/AB et AN/AC.',
  'Deux triangles ont des côtés correspondants 3,4,5 et 6,8,10 cm. Quel rapport du premier au second ?':'Les côtés du premier triangle mesurent 3, 4 et 5 cm ; les côtés correspondants du second mesurent 6, 8 et 10 cm. Quel est le coefficient qui transforme le premier triangle en second ?',
  'De combien d’heures passe-t-on, selon le cours, de 48 à 40 heures de travail ?':'La durée hebdomadaire du travail passe de 48 à 40 heures. De combien d’heures diminue-t-elle ?'
 };
 if(q.type!=='mc')return p;
 return Object.hasOwn(fixes,p)?fixes[p]:p;
}
function timEntQuestionFigure(ex,q){
 if(ex.timEntBatch!==true||!q||q.diagramSvg||(q.subject||ex.subject)!=='Mathématiques')return null;
 const p=timEntClarifiedPrompt(ex,q);
 // Une figure n'est ajoutée que si les alignements et les longueurs sont connus.
 // Pas de triangle ABC inventé pour une question de définition ou d'agrandissement.
 if(!/M est sur \[AB\].*N sur \[AC\]/i.test(p)||!/\bAM\s*=\s*\d/.test(p)||!/\bAB\s*=\s*\d/.test(p)||!/\bAN\s*=\s*\d/.test(p)||!/\bAC\s*=\s*\d/.test(p))return null;
 const f=window.TIM_GEOMETRY_DIAGRAMS?.renderPrompt?.(p,'Thalès');
 if(f){const c=f.querySelector('figcaption');if(c)c.textContent='Schéma de repérage non à l’échelle. Calcule les rapports : le dessin ne constitue jamais une preuve de parallélisme.';}
 return f;
}

function renderImportedQuestionDiagram(row,ex,q){
 // Figure de la même question, avant et après correction ; jamais d'indice ajouté.
 if(ex.timEntBatch!==true||!['Mathématiques','Physique-chimie','SVT'].includes(q.subject||ex.subject))return;
 const svg=q.diagramSvg,alt=String(q.diagramAlt||'').trim();
 if(!svg)return;
 const safe=typeof svg==='string'&&svg.length<=25000&&alt.length>=8&&
   window.TIM_LESSON_EDITOR?.safeSvg?.(svg)&&
   !/<\s*(?:style|a|script|foreignObject|iframe|object|embed|video|audio|image|use|animate|set|feImage)\b/i.test(svg)&&
   !/\b(?:href|xlink:href)\s*=|url\s*\(|@import|javascript:/i.test(svg);
 if(!safe){row.append(notice('Figure de l’exercice indisponible : schéma non validé.'));return;}
 if((q.subject||ex.subject)==='Mathématiques'){
  const rebuilt=window.TIM_GEOMETRY_DIAGRAMS?.renderImportedPair?.(q);
  if(rebuilt){rebuilt.classList.add('ent-question-figure');row.append(rebuilt);return;}
 }
 const img=E('img','v16-inline-figure ent-question-figure');
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
 img.alt=alt;img.loading='lazy';
 row.append(img);
}
function openExercise(id,options={}){const ex=exerciseBy(id);if(!ex)return;
 const parentPractice=!!window.__TIM_PARENT&&!window.__TIM_GUEST;
 if(parentPractice&&ex.timEntBatch===true){const rev=entReplacementFor(ex);if(rev)return openExercise(rev.id,options);}
 if(!parentPractice&&ex.timEntBatch===true&&!attemptFor(id)){
  const prior=ex.replacesId&&exerciseBy(ex.replacesId);
  if(prior&&attemptFor(prior.id))return openExercise(prior.id,options);
  const revision=entReplacementFor(ex);if(revision)return openExercise(revision.id,options);
 }
 // Figures ajoutées en lecture seule : les énoncés/scores Firestore restent intacts.
 const bonusPrompt=(q,i)=>ex.timEntBatch===true?(existing?q.q:timEntClarifiedPrompt(ex,q)):(window.TIM_BONUS_FIGURES?.displayPrompt?.(ex,i,q.q)||q.q);
 const bonusFigure=(place,i)=>{const fig=ex.timEntBatch===true?timEntQuestionFigure(ex,ex.questions[i]):window.TIM_BONUS_FIGURES?.render?.(ex,i);if(fig)place.append(fig);};
 const bonusTaskGuide=()=>window.TIM_BONUS_FIGURES?.taskGuide?.(ex)||null;
 const showTaskGuide=place=>{const guide=bonusTaskGuide();if(guide)place.append(E('p','small','Consigne en clair — '+guide));};
 // Seulement à l'entrée d'un exercice neuf du compte élève.
 // Pas de nouvelle lecture lors des corrections, consultations ou actualisations.
 if(!options.skipOpening&&!window.__TIM_PARENT&&!window.__TIM_GUEST&&!attemptFor(id)&&window.TIM_ANIMATIONS?.playOpening){
  // Démarrer la vidéo pendant le clic pour que le son fonctionne sur Android.
  try{
   Promise.resolve(window.TIM_ANIMATIONS.playOpening())
    .catch(error=>console.warn('Animation d’ouverture ignorée',error))
    .then(()=>openExercise(id,{skipOpening:true}));
  }catch(error){console.warn('Animation indisponible',error);openExercise(id,{skipOpening:true});}
  return;
 }
 if(ex.questionBank==='mixed-202611-v1'&&window.TIM_MIXED_UI?.open){
  page('exercices');window.__TIM_OPEN_EXERCISE_ID=id;
  // Un essai Parent ne doit jamais afficher ni consommer la copie de Tim.
  const existing=window.__TIM_PARENT?null:attemptFor(id);
  const legacy=ex.sundayVersion&&(ex.legacySundayIds||[]).map(attemptFor).find(Boolean);
  const archiveReadOnly=ex.sundayVersion&&!parentPractice&&!existing&&(ex.period!==window.TIM_EXERCISE.day(new Date())||Boolean(legacy));
  window.TIM_MIXED_UI.open(ex,{
   old:existing,readOnly:archiveReadOnly,
   onReturn:()=>{renderExerciseIndex();scrollTop();},
   onReload:()=>openExercise(id,{skipOpening:true}),
   onSaved:async(saved)=>{
    if(!saved||!Array.isArray(saved.answers)||saved.answers.length!==ex.questions.length)
     throw Error('Le serveur n’a pas confirmé le corrigé. Actualiser sans recommencer.');
    window.__CLOUD_ATTEMPTS.push(saved);
    const note=window.__TIM_BRIDGE.notifyAlert?.(id,saved);if(note?.catch)note.catch(()=>{});
    v7NewAttempt(saved);openExercise(id,{skipOpening:true});
     try{await window.TIM_ANIMATIONS?.playResult?.(ex,saved);}catch(error){console.warn('Récompense non affichée',error);}
   }
  });return;
 }
 const schoolTask=ex.kind==='school';
 // L'historique demeure intouchable ; la reprise ne s'ouvre que sur un
 // devoir scolaire déjà rendu. Le serveur revérifie la date à la validation.
 const retryMode=options.retrySchool===true&&schoolTask&&
  !window.__TIM_PARENT&&!window.__TIM_GUEST&&Boolean(attemptFor(id));
 const existing=retryMode||parentPractice?null:attemptFor(id);
 const completedChallenge=Boolean(existing&&['daily','weekly','sunday','bonus-parent','bonus-day'].includes(ex.kind));
 const isHomeworkDetail=ex.homeworkBonus===true;
 window.__TIM_OPEN_EXERCISE_ID=id;page('exercices');
 document.getElementById('exercise-index').classList.add('hide');
 const root=clear(document.getElementById('exercise-detail'));
 root.classList.add('active');
 root.classList.toggle('math-bonus-detail',ex.kind==='bonus-day'&&ex.subject==='Mathématiques'||isHomeworkDetail&&ex.subject==='Mathématiques');
 root.classList.toggle('homework-bonus-detail',isHomeworkDetail);
 root.append(button('← Retour aux exercices',()=>{
  root.classList.remove('active');
  document.getElementById('exercise-index').classList.remove('hide');
  renderExerciseIndex();scrollTop();
 },'plain back'));
 // L'écran d'exercice ne propose pas de cours ENT/BIS : la matière a son espace dédié.
 if(isHomeworkDetail){
  // La liste « Bonus devoirs » était déjà modernisée. Réutiliser cette
  // hiérarchie dans le détail au lieu de l'ancien écran générique.
  const subjectTheme={
   'Mathématiques':'maths','Espagnol':'espagnol','Anglais':'anglais',
   'Français':'francais','Histoire-géographie':'histoire',
   'Physique-chimie':'physique','SVT':'svt'
  }[ex.subject]||'maths';
  const title=String(ex.title||'Révision du devoir');
  const dated=/^(\d{1,2}\/\d{1,2}(?:\/\d{4})?)\s*[—–-]\s*(.+)$/.exec(title);
  const cleanTitle=dated?dated[2]:title;
  const topic=E('section','homework-detail-hero homework-subject-'+subjectTheme);
  const band=E('div','homework-detail-band');
  band.append(E('strong','homework-detail-subject',ex.subject||'Révisions'),
   E('span','homework-detail-date',dated?'Pour le '+dated[1]:'Bonus devoir'));
  const body=E('div','homework-detail-body');
  body.append(E('div','homework-detail-kicker','RÉVISION DU DEVOIR'),
   E('h2','',cleanTitle),
   E('p','homework-detail-facts',ex.questions.length+(parentPractice?' questions · Essai Parent · Correction sans enregistrement':' questions · Une seule tentative · Correction expliquée après validation')),
   E('p','homework-detail-disclaimer','Exercice créé dans le classeur pour réviser. Ce n’est pas la fiche originale du professeur.'));
  topic.append(band,body);
  root.append(topic);
  // Conseils de méthode affichés après le titre, sans cours ni réponse suggérée.
 }else{
  root.append(badge(ex.level),E('h2','',ex.title));
  root.append(E('p','intro',parentPractice?'Essai Parent · correction expliquée, sans note, tentative ni XP de Tim.':exerciseDescription(ex)));
  if(retryMode)root.append(notice(
   'Nouvelle tentative du devoir scolaire · 0 XP. Ta copie précédente est conservée. '+
   'Tu recevras ta nouvelle note, sans voir les corrections avant l’échéance.',
   'school-homework-retry-notice'));
  // La description et l'énoncé suffisent : aucun lien ni suggestion de cours.
  if(ex.instructions&&!completedChallenge){
   const instructions=E('div','note info',ex.instructions);
   instructions.style.cssText='white-space:pre-line;font-size:16px;line-height:1.65;margin:12px 0;padding:16px;border:2px solid #e9b84a;border-radius:14px';
   root.append(instructions);
  }
 }
 // Aide purement méthodologique : jamais de cours ni de réponse avant validation.
 // Ne pas modifier les défis (dont les règles interdisent tout indice).
 if(!existing&&!['bonus-day','daily','weekly','sunday'].includes(ex.kind)){
  const advice=E('details','exercise-method-advice'+(isHomeworkDetail?' homework-detail-advice':''));
  advice.append(E('summary','','Conseils pour répondre'));
  const content=E('div','exercise-method-content'),steps=E('ul','exercise-method-list');
  for(const tip of [
   'Lis tout l’énoncé et repère ce qui est demandé.',
   'Si besoin, fais un brouillon : note les données utiles, les calculs ou les mots-clés.',
   'Quand tu dois écrire une réponse, reprends les mots importants de la question pour commencer ta phrase. Ne recopie pas la question telle quelle.',
   'Explique ensuite ton raisonnement avec une phrase complète si la question le demande.',
   'Relis chaque réponse avant de valider définitivement.'
  ])steps.append(E('li','',tip));
  content.append(steps);
  // Conserver les consignes propres au devoir sans les transformer en renvois de cours.
  if(isHomeworkDetail&&ex.instructions){
   content.append(E('p','homework-detail-source-note',ex.instructions));
  }
  advice.append(content);root.append(advice);
 }
 if(!completedChallenge)root.append(makeAttachmentPanel('exercise',ex.id,{hideIfEmpty:isHomeworkDetail}));
if(!window.__TIM_GUEST&&!parentPractice&&!ex.kind&&!attemptFor(ex.id)){
 const mode=window.TIM_EXERCISE.mode(ex);
 const modeInfo=notice(mode==='school'?'Devoir scolaire · 0 XP · Note après validation · Corrigé à partir du lendemain de l’échéance (si correction automatique).':mode==='bonus'?(isHomeworkDetail?'Bonus devoirs · 7–10/10 : +1 XP · 5–6/10 : +0,5 XP · 0–4/10 : 0 XP · Aucun plafond quotidien.':'Bonus · 10/10 : +2 XP · Dès 6/10 : +1 XP · Aucun plafond quotidien.'):'Cet exercice n’est pas encore disponible.');modeInfo.id='tim-exercise-mode-info';if(isHomeworkDetail)modeInfo.classList.add('homework-detail-mode-info');root.append(modeInfo);
}
showTaskGuide(root); // Un seul rappel court au début du bonus, pas dix répétitions.
if(window.__TIM_GUEST){root.append(notice('Visite en lecture seule : tu peux voir les questions, mais tu ne peux ni répondre ni valider.','guest-preview'));
 for(const [i,q] of ex.questions.entries()){const row=E('div','q');row.append(E('strong','',(i+1)+'. '+bonusPrompt(q,i)));if(typeof renderEntSpanishQuestionAids==='function')renderEntSpanishQuestionAids(row,ex,q,bonusPrompt(q,i));bonusFigure(row,i);if(typeof renderImportedQuestionDiagram==='function')renderImportedQuestionDiagram(row,ex,q);const choices=q.options||q.choices;if(Array.isArray(choices)){const ul=E('ul');for(const option of choices)ul.append(E('li','',typeof option==='object'?(option?.label??option?.text??option?.value??''):option));row.append(ul);}root.append(row);}return;}
const old=existing,draft=parentPractice?[]:(drafts()[ex.id]||[]);let form=E('div','panel');let controls=[];
ex.questions.forEach((question,i)=>{const row=E('div','q');row.append(E('div','qtitle',(i+1)+'. '+bonusPrompt(question,i)));if(typeof renderEntSpanishQuestionAids==='function')renderEntSpanishQuestionAids(row,ex,question,bonusPrompt(question,i));bonusFigure(row,i);if(typeof renderImportedQuestionDiagram==='function')renderImportedQuestionDiagram(row,ex,question);const rawPrevious=old?old.answers[i]?.response:draft[i];const previous=typeof rawPrevious==='string'?rawPrevious.split(' ||| ')[0]:rawPrevious;if(question.type==='mc'){let options=E('div','check-answers');question.options.forEach((option,j)=>{const label=E('label','choose');const input=E('input');input.type='radio';input.name='question-'+ex.id+'-'+i;input.value=String(j);input.checked=previous!==undefined&&String(previous)===String(j);input.disabled=!!old;input.addEventListener('change',saveDraft);label.append(input,E('span','',option));options.append(label);});row.append(options);controls.push({kind:'mc',name:'question-'+ex.id+'-'+i});}else{const input=question.type==='free'?E('textarea','answer wide'):E('input','answer');if(question.type==='text'){input.type='text';input.autocomplete='off';input.spellcheck=false;input.placeholder=ex.subject==='Mathématiques'?'Écris le résultat, par exemple 5/8 ou 12 cm':ex.subject==='Espagnol'?'Écris la réponse en espagnol':ex.subject==='Anglais'?'Écris la réponse en anglais':'Écris ta réponse';}else{input.rows=6;input.placeholder='Écris ta lettre ici…';}input.value=previous===undefined?'':safe(previous);input.disabled=!!old;input.addEventListener('input',saveDraft);row.append(input);if(ex.kind==='bonus-day'&&ex.subject==='Mathématiques'&&question.reasoningRequired){
 const detailed=question.reasoningCheck?.kind==='rectangle-perimeter-v1';
 const initial=old?String(old.answers?.[i]?.reasoning||''):String(draft[i]||'').split(' ||| ')[1]||'';
 let previousReasoning={};if(detailed){try{previousReasoning=JSON.parse(initial)||{};}catch{previousReasoning={};}}
 const lbl=E('label','small',detailed?'Mon calcul et mes étapes :':'Explique comment tu as obtenu ton résultat (opérations, théorème ou phrase de conclusion).');
 const work=E('textarea','answer wide');work.rows=3;
 work.placeholder=detailed?'Écris les opérations et les étapes de ton calcul.':'Écris les étapes de ton raisonnement ici.';
 work.value=detailed?String(previousReasoning.calculation||''):initial;work.disabled=!!old;
 work.addEventListener('input',saveDraft);row.append(lbl,work);
 if(detailed){
  const clbl=E('label','small','Ma phrase-réponse :'),conclusion=E('textarea','answer wide');
  conclusion.rows=2;conclusion.placeholder='Rédige une phrase complète avec le résultat et son unité.';
  conclusion.value=String(previousReasoning.conclusion||'');conclusion.disabled=!!old;
  conclusion.addEventListener('input',saveDraft);row.append(clbl,conclusion);
  controls.push({kind:'reasoning-v2',node:input,work,conclusion});
 }else controls.push({kind:'reasoning',node:input,work});
}else controls.push({kind:'text',node:input});}form.append(row);});if(!completedChallenge)root.append(form);
function values(){return controls.map(c=>c.kind==='mc'?(document.querySelector('input[name="'+c.name+'"]:checked')?.value??''):
 c.kind==='reasoning'?c.node.value.trim()+' ||| '+c.work.value.trim():
 c.kind==='reasoning-v2'?c.node.value.trim()+' ||| '+JSON.stringify({calculation:c.work.value.trim(),conclusion:c.conclusion.value.trim()}):c.node.value.trim());}
function reasoningReady(c){return c.kind==='reasoning'?(!!c.node.value.trim()&&!!c.work.value.trim()):
 c.kind==='reasoning-v2'?(!!c.node.value.trim()&&!!c.work.value.trim()&&!!c.conclusion.value.trim()):true;}
function saveDraft(){if(old||parentPractice)return;const d=drafts();d[id]=values();save(DRAFT_KEY,d);}
if(old){
 const schoolHomework=ex.kind==='school'||(ex.category==='school'&&ex.kind!=='training'&&
  Boolean(ex.homeworkDue||ex.due||ex.entHomeworkOriginal));
 if(schoolHomework&&Number.isFinite(old.score)&&Number.isFinite(old.total)){
  const result=E('section','panel school-homework-grade');
  result.append(E('h3','','Ta note : '+old.score.toLocaleString('fr-FR')+'/'+old.total.toLocaleString('fr-FR')),
   E('p','','Ton travail est enregistré. Tu peux voir ton résultat, mais pas encore les bonnes réponses.'));
  root.append(result);
  if(!window.__TIM_GUEST&&window.__TIM_BRIDGE?.schoolHomeworkRetryStatus&&ex.kind==='school'){
   const history=E('div','panel school-homework-retries');
   history.append(E('p','small','Historique des tentatives en cours de vérification…'));
   root.append(history);
   window.__TIM_BRIDGE.schoolHomeworkRetryStatus(id).then(report=>{
    if(!history.isConnected||!report?.submitted)return;
    history.replaceChildren();
    if(Number.isFinite(report.score)&&Number.isFinite(report.total)){
     result.querySelector('h3').textContent='Ta dernière note : '+
      report.score.toLocaleString('fr-FR')+'/'+report.total.toLocaleString('fr-FR');
     history.append(E('p','small','Meilleure note : '+
      report.bestScore.toLocaleString('fr-FR')+'/'+report.total.toLocaleString('fr-FR')));
    }
    const attempts=Array.isArray(report.scores)?report.scores:[];
    if(attempts.length>1){
     history.append(E('strong','','Tes tentatives précédentes sont conservées :'));
     const list=E('ul');
     for(const entry of attempts)list.append(E('li','',
      'Tentative '+entry.attempt+' : '+entry.score+'/'+report.total));
     history.append(list);
    }
    if(report.canRetry&&!window.__TIM_PARENT){
     const b=button('Refaire ce devoir pour améliorer ma note',()=>{
      openExercise(id,{retrySchool:true,skipOpening:true,attemptCount:report.attemptCount});
     },'btn');
     history.append(E('p','small','Les bonnes réponses restent cachées. Tu peux recommencer avant la date limite du devoir.'),b);
    }else if(!window.__TIM_PARENT){
     history.append(E('p','small','Aucune nouvelle tentative disponible : la note est maximale ou la date limite du devoir est passée.'));
    }
   }).catch(error=>{
    if(history.isConnected)history.textContent=
     'Vérification des reprises indisponible : aucun nouveau devoir ne doit être envoyé avant confirmation.';
   });
  }
 }
 const challenge=['daily','weekly','sunday','bonus-parent','bonus-day'].includes(ex.kind);
 if(challenge){
  const summary=E('section','panel challenge-result-summary');summary.id='challenge-result-summary';
  summary.style.cssText='margin:12px 0;padding:18px;border:2px solid #dfbc61;border-radius:16px;line-height:1.6';
  const grade=Number.isFinite(old.score)&&Number.isFinite(old.total)?old.score.toLocaleString('fr-FR')+'/'+old.total.toLocaleString('fr-FR'):'note en cours de chargement';
  const xp=Number.isFinite(old.xp)?(old.xp>=0?'+':'')+old.xp.toLocaleString('fr-FR')+' XP':'XP indisponibles';
  summary.append(E('h3','','Ta note : '+grade),E('p','challenge-result-xp','XP attribués : '+xp));
  summary.append(E('p','small','Défi terminé. Tes réponses sont enregistrées ; tu peux relire ton exercice, mais pas recommencer.'));
  root.append(summary);
 }
 const locked=old.correctionStatus==='pending-parent'||old.correctionLocked===true;
 const disclosed=old.correctionStatus==='released'&&Array.isArray(old.answers)&&old.answers.length===ex.questions.length;
 // Relecture volontaire du résultat : jamais de nouvelle validation ni de nouveaux XP.
 if(disclosed&&!window.__TIM_PARENT&&!window.__TIM_GUEST&&Number.isFinite(old.xp)&&
    ex.kind!=='translation-help-log'&&!window.TIM_EXERCISE?.school?.(ex)){
  root.append(button('Revoir l’animation de ma note et de mes XP',
    ()=>window.TIM_ANIMATIONS?.playResult?.(ex,old),'mission-launch replay-result-animation'));
 }
 const retry=()=>button('Actualiser ma note et mon corrigé',async()=>{
  try{await window.__TIM_BRIDGE.refresh();openExercise(id);}
  catch(err){alert('Résultat enregistré, mais correction temporairement inaccessible : '+String(err?.message||err));}
 },'mission-launch');
 if(challenge){
  if(disclosed){
   renderFeedback(ex,old,root);
  }else{
   root.append(notice('Le défi a bien été enregistré, mais le corrigé complet ne s’affiche pas encore. Tu peux le recharger sans refaire le défi.'));
   root.append(retry());
  }
 }else if(locked){
  const panel=E('div','correction-pending');
  if(schoolHomework)
   panel.append(E('strong','','Devoir scolaire enregistré — corrigé non disponible'),
    E('p','','La note est accessible. Les bonnes réponses restent cachées jusqu’après l’échéance du devoir. Aucun XP pour un devoir de l’école.'));
  else
   panel.append(E('strong','','Devoir envoyé — correction en attente du parent'),
    E('p','','Tes XP sont calculés immédiatement. Ton parent décidera quand afficher le corrigé.'));
  root.append(panel);
 }else if(disclosed){
  root.append(E('div','banner-good','Exercice terminé · correction disponible.'));
  renderFeedback(ex,old,root);
 }else root.append(notice('Correction en attente du parent ou en cours de chargement.'));
 if(!challenge&&typeof old.xp==='number')root.append(E('div','xp-award',(old.xp>=0?'+':'')+old.xp+' XP'));
} else if(parentPractice){
 root.append(notice('ESSAI PARENT — vous pouvez recommencer autant de fois que vous le souhaitez. Rien ne sera enregistré dans le compte Tim.'));
 const submit=button('Corriger mon essai Parent (0 XP)',async()=>{
  const vals=values();
  if(vals.some(v=>!safe(v).trim())||controls.some(c=>!reasoningReady(c))){
   alert('Complétez toutes les réponses et les démarches demandées.');return;
  }
  submit.disabled=true;submit.textContent='Calcul de la correction…';
  try{
   const report=await window.__TIM_BRIDGE.parentExercisePreview(id,vals);
   // Une navigation avant le retour serveur ne doit pas écraser un autre écran.
   if(!submit.isConnected||window.__TIM_OPEN_EXERCISE_ID!==id)return;
   // Le résultat reste uniquement en mémoire. Réutiliser le corrigé et
   // l'animation de Tim, sans appeler les chemins de sauvegarde.
   root.replaceChildren(button('← Retour aux exercices',()=>{root.classList.remove('active');document.getElementById('exercise-index').classList.remove('hide');renderExerciseIndex();scrollTop();},'plain back'),
    E('h2','',ex.title));
   const summary=E('section','panel challenge-result-summary');
   summary.style.cssText='margin:12px 0;padding:18px;border:2px solid #dfbc61;border-radius:16px;line-height:1.6';
   summary.append(E('h3','',report.total>0?'Ta note : '+report.score.toLocaleString('fr-FR')+'/'+report.total.toLocaleString('fr-FR'):'Rédaction : à comparer au modèle'),
    E('p','challenge-result-xp',window.TIM_ANIMATIONS.parentXpLabel(report)),
    E('p','small','Simulation Parent · 0 XP enregistrés. Aucun résultat de Tim modifié.'));
   if(report.needsReview)summary.append(E('p','small','Les rédactions ne sont pas notées automatiquement.'));
   root.append(summary,button('Revoir l’animation de ma note et de mes XP simulés',()=>window.TIM_ANIMATIONS?.playParentResult?.(ex,report),'mission-launch replay-result-animation'));
   renderFeedback(ex,report,root,{parentPractice:true});
   root.append(button('Recommencer un essai Parent',()=>openExercise(id,{skipOpening:true}),'btn'));
   scrollTop();
   try{await window.TIM_ANIMATIONS?.playParentResult?.(ex,report);}catch(error){console.warn('Animation Parent indisponible',error);}
  }catch(err){
   if(!submit.isConnected)return;
   submit.disabled=false;submit.textContent='Corriger mon essai Parent (0 XP)';
   alert('Essai non enregistré : '+String(err?.message||err));
  }
 },'btn parent-practice-submit');
 root.append(submit);
}else{
 const submit=button('Valider définitivement cet exercice',async()=>{
  const vals=values();
  if(vals.some(v=>!safe(v).trim())||controls.some(c=>!reasoningReady(c))){alert('Réponds à toutes les questions et écris ta démarche lorsque cela est demandé.');return;}
  if(attemptFor(id)&&!retryMode){openExercise(id);return;}
  if(!confirm(retryMode
   ?'Confirmer cette nouvelle tentative du devoir ? Ta première copie restera conservée. Aucun corrigé ne sera dévoilé.'
   :'Confirmer ? Cet exercice sera définitivement terminé, sur tous les appareils.'))return;
  submit.disabled=true;submit.textContent='Enregistrement sécurisé…';
  let saved;
  try{
   saved=retryMode?await window.__TIM_BRIDGE.retrySchoolHomework(id,vals):
    await window.__TIM_BRIDGE.submit(id,vals);
  }catch(err){
   submit.disabled=false;submit.textContent=retryMode?
    'Faire corriger ma nouvelle tentative (0 XP)':'Valider définitivement cet exercice';
   if(retryMode){
    // Une réponse réseau perdue NE doit jamais créer une deuxième reprise.
    try{
     const status=await window.__TIM_BRIDGE.schoolHomeworkRetryStatus(id);
     if(Number(status?.attemptCount)>Number(options.attemptCount||1)){
      const d=drafts();delete d[id];save(DRAFT_KEY,d);
      await window.__TIM_BRIDGE.refresh();
      openExercise(id,{skipOpening:true});
      return;
     }
    }catch(_){}
    alert('Nouvelle tentative non confirmée. Tes réponses restent en brouillon. '+
     'Actualise le suivi avant toute nouvelle validation. '+String(err?.message||err));
    return;
   }
   // Un enregistrement peut avoir abouti côté serveur avant une coupure réseau.
   try{await window.__TIM_BRIDGE.refresh();}catch{}
   if(attemptFor(id)){
    alert('L’exercice a bien été enregistré. Son résultat va être affiché.');
    openExercise(id);
   }else alert('Validation non confirmée. Tes réponses restent sauvegardées ; vérifie ta connexion avant de réessayer. '+String(err?.message||err));
   return;
  }
  if(retryMode){
   const d=drafts();delete d[id];save(DRAFT_KEY,d);
   try{await window.__TIM_BRIDGE.refresh();}catch(_){}
   openExercise(id,{skipOpening:true});
   return; // La note de reprise est lue séparément ; aucune animation XP.
  }
  window.__CLOUD_ATTEMPTS.push(saved);
  const notification=window.__TIM_BRIDGE.notifyAlert?.(id,saved);
  if(notification?.catch)notification.catch(()=>{});
  const d=drafts();delete d[id];save(DRAFT_KEY,d);v7NewAttempt(saved);
  // Afficher le bilan déjà sauvegardé avant de révéler les XP du serveur.
  // Aucune nouvelle validation : note, copie et XP restent inchangés.
  try{
   openExercise(id,{skipOpening:true});
   try{await window.TIM_ANIMATIONS?.playResult?.(ex,saved);}
   catch(error){console.warn('Récompense non affichée',error);}
  }catch(renderError){
   console.error('Affichage du résultat indisponible :',renderError);
   root.replaceChildren();
   root.append(notice('Ton exercice est enregistré, mais le résultat n’a pas pu s’afficher. Tu ne dois pas le recommencer.'));
   root.append(button('Ouvrir ma note et mon corrigé',()=>openExercise(id),'mission-launch'));
  }
},'btn');if(retryMode)submit.textContent='Faire corriger ma nouvelle tentative (0 XP)';
 if(!isHomeworkDetail)root.append(E('p','small',retryMode?
  'Les tentatives de ce devoir sont conservées. La correction demeure cachée jusqu’après la date limite.':
  'Une seule validation pour les entraînements et défis. Les devoirs scolaires sont à 0 XP ; leurs reprises restent possibles avant échéance.'));
 root.append(submit);}
if(!old && controls.length>1){
  const questionNodes=[...form.querySelectorAll('.q')];
  const submit=root.querySelector('button.btn');
  if(submit){submit.classList.add('quiz-final');}
  form.classList.add('quiz-one');
  const progress=E('div','quiz-progress');const heading=E('div','quiz-row');const stateLabel=E('span','','Question 1 / '+questionNodes.length);const progressCount=n=>isHomeworkDetail?n+' / '+questionNodes.length+' réponses':n+' réponse'+(n>1?'s':'');const nAnswered=E('span','',progressCount(0));heading.append(stateLabel,nAnswered);const bar=E('div','quiz-track');const barFill=E('span');bar.append(barFill);progress.append(heading,bar);root.insertBefore(progress,form);
  const actions=E('div','quiz-controls');let step=0;
  const before=button('← Précédent',()=>{showStep(step-1);progress.scrollIntoView({behavior:'smooth',block:'start'});},'plain');
  const after=button('Suivant →',()=>{const answers=values();if(!safe(answers[step]).trim()||!reasoningReady(controls[step])){alert('Écris ta réponse et ton raisonnement avant de continuer.');return;}showStep(step+1);progress.scrollIntoView({behavior:'smooth',block:'start'});},'btn');
  actions.append(before,after);root.insertBefore(actions,submit);
  function showStep(n){step=Math.min(questionNodes.length-1,Math.max(0,n));for(let i=0;i<questionNodes.length;i++)questionNodes[i].classList.toggle('quiz-current',i===step);stateLabel.textContent='Question '+(step+1)+' / '+questionNodes.length;barFill.style.width=(((step+1)/questionNodes.length)*100)+'%';let filled=values().filter(v=>safe(v).trim()).length;nAnswered.textContent=progressCount(filled);before.disabled=step===0;after.classList.toggle('hide',step===questionNodes.length-1);submit.classList.toggle('ready',step===questionNodes.length-1);}
  form.addEventListener('change',()=>{nAnswered.textContent=progressCount(values().filter(v=>safe(v).trim()).length);});form.addEventListener('input',()=>{nAnswered.textContent=progressCount(values().filter(v=>safe(v).trim()).length);});
  showStep(0);
 }
scrollTop();}
function renderFeedback(ex,t,root,{parentPractice=false}={}){
 // La même figure reste consultable après correction et dans l’aperçu Parent.
 const correctedPrompt=(i,text)=>window.TIM_BONUS_FIGURES?.displayPrompt?.(ex,i,text)||text;
 const correctedFigure=(place,i)=>{const fig=ex.timEntBatch===true?timEntQuestionFigure(ex,ex.questions[i]):window.TIM_BONUS_FIGURES?.render?.(ex,i);if(fig)place.append(fig);};
 function showWrittenMethod(container,answer){
  const d=answer.reasoningDetails;
  if(d){
   container.append(E('p','','Calcul écrit : '+safe(d.calculation||'')));
   container.append(E('p','','Phrase-réponse écrite : '+safe(d.conclusion||'')));
  }else if(answer.reasoning){
   container.append(E('p','','Raisonnement écrit : '+safe(answer.reasoning)));
  }
  if(answer.reasoningAssessment==='not-automatically-graded')
   container.append(E('p','subtle','Le résultat a été noté automatiquement. La démarche écrite est conservée, mais son exactitude n’a pas été évaluée par le correcteur.'));
 }
 const isChallenge=['daily','weekly','sunday','bonus-parent','bonus-day'].includes(ex.kind);
 const isBonusDay=ex.kind==='bonus-day';
 const box=E('section','result'+(t.needsReview?' waiting':''));
 const annulled=Array.isArray(t.answers)?t.answers.filter(a=>a.neutralized===true).length:0;
 const perfect=!annulled&&!t.needsReview&&Number(t.score)===Number(t.total)&&Number(t.total)>0&&
  Array.isArray(t.answers)&&t.answers.length===Number(t.total)&&t.answers.every(a=>a.correct===true);
 if(isChallenge)box.id='challenge-detailed-correction';
 box.append(E('h3','',annulled?'Note rectifiée : '+Number(t.score).toLocaleString('fr-FR')+'/'+Number(t.total).toLocaleString('fr-FR')+' — question 9 annulée':isBonusDay?(perfect?'Aucune erreur à corriger.':'Voir mes erreurs corrigées'):
  perfect?'Toutes les réponses sont correctes — aucune correction nécessaire.':
  t.needsReview?(parentPractice?'Rédaction — à comparer au modèle':'Rédaction enregistrée — à revoir'):'Correction détaillée : '+Number(t.score).toLocaleString('fr-FR')+'/'+Number(t.total).toLocaleString('fr-FR')));
 box.append(E('p','subtle',parentPractice?'Essai Parent — aucune copie enregistrée.':'Validé le '+new Date(t.date).toLocaleString('fr-FR')+'. Les réponses sont verrouillées sur tous les appareils.'));
 // Les corrections autorisées restent consultables, y compris pour les réponses justes.
 const review=E('details','summary-details');
 review.append(E('summary','','Revoir mon exercice — questions et réponses'));
 for(const [i,a] of t.answers.entries()){
  const q=ex.questions[i]||{},given=q.type==='mc'?(q.options?.[Number(a.response)]??a.response):a.response;
  const row=E('div','separated');
  row.append(E('strong','',(i+1)+'. '+safe(correctedPrompt(i,a.question||q.q||'Question'))));correctedFigure(row,i);if(typeof renderImportedQuestionDiagram==='function')renderImportedQuestionDiagram(row,ex,q);row.append(E('p','','Ma réponse : '+safe(given)));
  showWrittenMethod(row,a);
  if(!window.__TIM_GUEST&&a.correct!==null&&!a.neutralized&&a.expected!==undefined&&a.expected!==null){
   row.append(E('p',a.correct?'correct':'wrong',a.correct?'Bonne réponse.':'Réponse à revoir.'));
   row.append(E('p','correct','Réponse attendue : '+safe(a.expected)));
   if(safe(a.explanation).trim())row.append(E('p','subtle','Explication enregistrée : '+safe(a.explanation)));
   const method=window.TIM_STUDY_TOOLS?.correctionHelp(q.subject||ex.subject,a.question||q.q,a.explanation);
   if(method)row.append(E('p','note info','Méthode en français : '+method));
  }
  review.append(row);
 }
 if(!isBonusDay)box.append(review);
 for(const [i,a] of (perfect?[]:t.answers).entries()){
  if(!a.neutralized&&(a.correct===true||(isBonusDay&&a.correct!==false)))continue;
  const q=ex.questions[i]||{},p=E('div','feedback');
  const given=q.type==='mc'?(q.options?.[Number(a.response)]??a.response):a.response;
  p.append(E('strong','',(i+1)+'. '+safe(correctedPrompt(i,a.question||q.q||'Question'))));correctedFigure(p,i);if(typeof renderImportedQuestionDiagram==='function')renderImportedQuestionDiagram(p,ex,q);p.append(E('p','','Ta réponse : '+safe(given)));
  showWrittenMethod(p,a);
  if(a.neutralized===true){
   p.classList.add('neutralized-correction');
   p.style.cssText='border-left:4px solid #24628d;background:#edf5ff;color:#173754;padding:13px;border-radius:8px;line-height:1.6';
   p.append(E('p','correct','Question annulée — 1 point rétabli. Le dessin publié était incohérent.'));
   p.append(E('p','','La réponse originale de Tim est conservée. Le point est accordé à cause de l’erreur du classeur, pas parce que les rapports étaient différents.'));
   p.append(E('p','','Rappel : 2/5 = 4/10 = 0,4. Dans cet énoncé, la réciproque de Thalès donne (MN) parallèle à (BC).'));
   box.append(p);continue;
  }
  const partial=Number.isFinite(Number(a.points))&&Number(a.points)>0&&Number(a.points)<1;
  if(a.correct!==null)p.append(E('p',a.correct?'correct':partial?'subtle':'wrong',
   a.correct?'Bonne réponse.':partial?
    'Réponse partiellement correcte : '+Number(a.points).toLocaleString('fr-FR')+'/1 (voir l’explication).':
    'Réponse à revoir.'));
  if(a.correct===false){
   p.append(E('p','correct','Réponse attendue : '+safe(a.expected)));
   const explanation=safe(a.explanation).trim()||'Compare les mots, leur ordre et les terminaisons avec la réponse attendue. Relis la leçon pour comprendre la règle.';
   const explanationNode=E('p',ex.subject==='Mathématiques'?'math-feedback-explanation':'subtle','Explication : '+explanation);
   if(ex.subject==='Mathématiques'){
    explanationNode.style.setProperty('color','#203754','important');
    explanationNode.style.fontSize='16px';
    explanationNode.style.lineHeight='1.6';
    explanationNode.style.fontWeight='650';
   }
   p.append(explanationNode);
   const extraMethod=window.TIM_STUDY_TOOLS?.correctionHelp(q.subject||ex.subject,a.question||q.q,explanation);
   if(extraMethod&&!window.__TIM_GUEST)p.append(E('p','note info','Méthode en français : '+extraMethod));
   // Complément pédagogique d'affichage uniquement : aucune modification du corrigé,
   // de la réponse enregistrée, du score, de la tentative ou des XP.
   const currentQuestion=String(a.question||q.q||'');
   if(ex.subject==='Mathématiques'&&/AM\s*\/\s*AB\s*=\s*2\s*\/\s*5/i.test(currentQuestion)&&
      /AN\s*\/\s*AC\s*=\s*4\s*\/\s*10/i.test(currentQuestion)){
    const guide=E('section','math-thales-correction-steps');
    guide.style.cssText='margin:12px 0;padding:13px 14px;border-left:4px solid #24628d;border-radius:10px;background:#edf5ff;color:#1d354d;line-height:1.6';
    guide.append(E('strong','','Comment rédiger le raisonnement'));
    for(const line of [
     '1. Je vérifie les alignements : A, M, B et A, N, C sont dans le même ordre.',
     '2. Je calcule : AM/AB = 2 ÷ 5 = 0,4 et AN/AC = 4 ÷ 10 = 0,4.',
     '3. Les deux rapports sont égaux : AM/AB = AN/AC.',
     '4. Donc, d’après la réciproque du théorème de Thalès, (MN) est parallèle à (BC).',
     'Phrase à écrire : « Les points sont alignés dans le même ordre et les rapports sont égaux ; par la réciproque de Thalès, (MN) // (BC). »'
    ])guide.append(E('p','',line));
    p.append(guide);
   }
   const spanishSource=ex.questionBank==='spanish-ent-v1'?
    /^ESE_L(0[1-9]|1[0-3])_0[1-3]:\d+$/.exec(String(q.sourceId||'')):null;
   if(spanishSource){
    const num=Number(spanishSource[1]),lesson=window.TIM_SPANISH_SIMPLIFIED?.lessons?.[num-1];
    if(lesson)p.append(button('Revoir la leçon '+num+' : '+lesson.name,
      ()=>{page('matieres');renderMatiere('Espagnol',lesson.id);},'plain'));
   }else{
    const source=safe(q.sourceId).split(':')[0];
    const lessonId=DATA.exercises.find(item=>item.id===source)?.lesson||ex.lesson;
    const lesson=lessonBy(lessonId);
    if(lesson)p.append(button('Revoir la leçon : '+lesson.title,()=>openLesson(lesson.id),'plain'));
   }
  }else if(a.explanation)p.append(E('p','subtle','Explication : '+a.explanation));
  box.append(p);
 }
 if(isChallenge){
  root.append(box);
  if(isBonusDay){
   review.querySelector('summary').textContent='Relire mon exercice — toutes mes réponses';
   root.append(review);
  }
  root.append(v7Feedback(ex,t,parentPractice));
 }else root.append(v7Feedback(ex,t,parentPractice),box);
 if(!parentPractice&&t.answers.some(a=>a.correct===false))root.append(button('Voir mon carnet des difficultés',()=>page('difficultes'),'plain'));
}
document.getElementById('exercise-search').addEventListener('input',renderExerciseIndex);
/* Carnet des erreurs : affichage seul. Les copies déjà validées ne sont
   jamais réécrites ; on traduit ici leurs formats historiques en texte
   lisible, sans jamais retomber sur du JSON brut. */
function parseStoredAnswer(value){
 if(value&&typeof value==='object')return value;
 if(typeof value!=='string')return value;
 const txt=value.trim();
 if((txt.startsWith('{')&&txt.endsWith('}'))||(txt.startsWith('[')&&txt.endsWith(']'))){
  try{return JSON.parse(txt);}catch(e){return value;}
 }
 return value;
}
function storedAnswerText(value){
 const v=parseStoredAnswer(value);
 if(v===null||v===undefined||v==='')return '—';
 if(Array.isArray(v))return v.map(storedAnswerText).filter(x=>x&&x!=='—').join(' · ')||'—';
 if(typeof v==='object'){
  const parts=[];
  if(v.m)parts.push('Méthode : '+storedAnswerText(v.m));
  if(v.c!==undefined&&v.c!=='')parts.push((v.m||v.s?'Conclusion : ':'')+storedAnswerText(v.c));
  if(v.s)parts.push('Calcul : '+storedAnswerText(v.s));
  if(!parts.length&&v.answer!==undefined)parts.push(storedAnswerText(v.answer));
  if(!parts.length&&v.expected!==undefined)parts.push(storedAnswerText(v.expected));
  if(!parts.length&&v.why)parts.push(storedAnswerText(v.why));
  return parts.join(' · ')||'Réponse enregistrée (ancien format)';
 }
 return String(v);
}
function difficultyAnswerLines(x,t,i){
 const lines=[];
 if(Array.isArray(x.fieldResults)&&x.fieldResults.length){
  for(const f of x.fieldResults)lines.push((f.label?f.label+' — ':'')+'réponse donnée : '+storedAnswerText(f.response)+' · attendue : '+storedAnswerText(f.expected));
  return lines;
 }
 if(x.methodResponse!==undefined||x.calculationResponse!==undefined||x.conclusionResponse!==undefined){
  if(x.methodResponse)lines.push('Méthode donnée : '+storedAnswerText(x.methodResponse));
  if(x.calculationResponse)lines.push('Calcul donné : '+storedAnswerText(x.calculationResponse));
  if(x.conclusionResponse)lines.push('Conclusion donnée : '+storedAnswerText(x.conclusionResponse));
 }else{
  let given=x.response;
  const question=exerciseBy(t.id)?.questions?.[i];
  if(question&&Array.isArray(question.options)&&/^\d+$/.test(String(given??''))&&question.options[Number(given)]!==undefined)given=question.options[Number(given)];
  else if(/^\d+$/.test(String(given??''))&&x.expected!==undefined&&!/^\d+$/.test(String(x.expected)))given='Choix n°'+(Number(given)+1)+' (libellé non conservé dans la copie)';
  lines.push('Réponse donnée : '+storedAnswerText(given));
 }
 if(x.expected!==undefined&&x.expected!=='')lines.push('Réponse attendue : '+storedAnswerText(x.expected));
 return lines;
}
const DIFFICULTY_FORMAT_LABELS={mc:'QCM',fill:'Texte à compléter',short:'Réponse courte',reason:'Raisonnement'};
function difficultyGroupLabel(skill,items){
 if(skill&&skill!=='autre'){
  const m=String(skill).match(/^(.*?)\s*:\s*(mc|fill|short|reason)$/);
  if(m)return m[1]+' · '+DIFFICULTY_FORMAT_LABELS[m[2]];
  if(DIFFICULTY_FORMAT_LABELS[skill])return DIFFICULTY_FORMAT_LABELS[skill];
  return String(skill);
 }
 const first=items[0];
 return first?.x.subject||exerciseBy(first?.t.id)?.subject||'Autres notions';
}
const DIFFICULTY_STOPWORDS=new Set(['avec','dans','pour','sans','sous','chez','vers','exercice','exercices','question','questions','reponse','reponses','lecon','cours','methode','controle','entrainement','evaluation','bonus','devoir','devoirs','tim','quel','quelle','quels','quelles','comment','pourquoi','donner','calculer','ecrire','choisir','defi','jour','mission','grand','samedi','matieres','complete','completa','traduce','choose']);
const DIFFICULTY_SYNONYMS={
 nucleons:['atome','noyau'],nucleon:['atome','noyau'],protons:['atome','ions'],electrons:['atome','ions'],
 cation:['ions'],anion:['ions'],ion:['ions'],charge:['ions'],
 reactifs:['reaction'],produits:['reaction'],bulles:['reaction','acide'],solide:['ions','test'],solution:['ions','test'],
 perimetre:['aires','aire'],bord:['perimetre','aires','aire'],cadre:['perimetre','aires','aire'],rectangle:['aires','aire'],rectangulaire:['aires','aire'],
 hablar:['conjugaison','present'],presente:['conjugaison','present'],present:['conjugaison'],
 lunes:['negations','saisons'],martes:['negations','saisons'],estudio:['negations'],
 espanol:['conjugaison'],comprends:['present'],vais:['present'],college:['present']
};
function difficultyTokens(text,expandSynonyms=true){
 const tokens=new Set(norm(text).split(/[^a-z0-9]+/).filter(w=>w.length>=4&&!DIFFICULTY_STOPWORDS.has(w)));
 if(expandSynonyms)for(const w of [...tokens])for(const syn of DIFFICULTY_SYNONYMS[w]||[])tokens.add(syn);
 return tokens;
}
function difficultyLessonScore(lesson,tokens){
 let score=0;
 for(const w of difficultyTokens(lesson.title||lesson.name,false))if(tokens.has(w))score+=3;
 for(const w of difficultyTokens((lesson.chapter||'')+' '+(lesson.topic||'')+' '+(lesson.group||''),false))if(tokens.has(w))score+=1;
 return score;
}
function canonicalDifficultySubject(subject){
 const key=norm(subject||'');
 if(key.startsWith('math'))return 'Mathématiques';
 if(key.startsWith('physique'))return 'Physique-chimie';
 if(key.startsWith('histoire'))return 'Histoire-géographie';
 if(key.startsWith('francais'))return 'Français';
 if(key.startsWith('anglais'))return 'Anglais';
 if(key.startsWith('espagnol'))return 'Espagnol';
 if(key==='svt')return 'SVT';
 return subject;
}
function difficultyLessonCatalog(subject){
 subject=canonicalDifficultySubject(subject);
 const rows=[...(DATA.lessons||[])];
 const packs=[
  ['Mathématiques',window.TIM_MATHS_BIS_PACK?.lessons],
  ['Physique-chimie',window.TIM_PHYSIQUE_PACK?.lessons],
  ['Physique-chimie',window.TIM_PHYSIQUE_PACK?.bis],
  ['Français',window.TIM_FR_PACK?.bis],['Français',window.TIM_FR_PACK?.lessons],
  ['SVT',window.TIM_SVT_PACK?.bis],['SVT',window.TIM_SVT_PACK?.lessons],
  ['Histoire-géographie',window.TIM_HG_PACK?.bis],['Histoire-géographie',window.TIM_HG_PACK?.lessons],
  ['Anglais',window.TIM_ANGLAIS_PACK?.bis],['Anglais',window.TIM_ANGLAIS_PACK?.lessons]
 ];
 for(const [packSubject,list] of packs)if(packSubject===subject&&Array.isArray(list))rows.push(...list);
 if(subject==='Espagnol'&&Array.isArray(window.TIM_SPANISH_SIMPLIFIED?.lessons))
  rows.push(...window.TIM_SPANISH_SIMPLIFIED.lessons.map(l=>({id:l.id,subject:'Espagnol',title:l.name})));
 const seen=new Set();
 return rows.filter(l=>l&&l.id&&canonicalDifficultySubject(subjectOf(l))===subject&&!/trace ent|seance ent sans contenu/i.test(norm(l.title||l.name||''))&&!seen.has(l.id)&&seen.add(l.id));
}
/* Anciennes copies : le rattachement de leçon stocké est parfois générique
   ou décalé. Si une leçon de la même matière correspond nettement mieux au
   titre de l'exercice et à la question, on vise celle-là, en affichage
   seul, sans réécrire la copie. */
function bestDifficultyLesson(t,x,subject,storedLesson){
 subject=canonicalDifficultySubject(subject);
 if(!subject)return null;
 const tokens=difficultyTokens([t.title,x.question||x.prompt,x.skill,x.expected].filter(Boolean).join(' '));
 for(const w of difficultyTokens(subject))tokens.delete(w);
 if(tokens.has('perimetre')||tokens.has('bord')){tokens.delete('rectangle');tokens.delete('rectangulaire');tokens.delete('longueur');tokens.delete('totale');}
 if(!tokens.size)return null;
 let best=null,bestScore=0;
 for(const lesson of difficultyLessonCatalog(subject)){
  const score=difficultyLessonScore(lesson,tokens);
  if(score>bestScore){best=lesson;bestScore=score;}
 }
 if(!best)return null;
 const storedScore=storedLesson?difficultyLessonScore(storedLesson,tokens):0;
 const genericReview=/methode de controle|methode generale|revision generale|trace ent/i.test(norm(x.lessonReview||''));
 if(genericReview||!storedLesson)return bestScore>=3?best:null;
 return bestScore>=3&&bestScore>storedScore?best:null;
}
function difficultyLessonButton(t,x,i){
 let lessonId=x.lessonId||exerciseBy(t.id)?.questions?.[i]?.lessonId||t.lesson;
 const subject=x.subject||exerciseBy(t.id)?.subject||(lessonId?subjectOf(lessonBy(lessonId)):null);
 const better=bestDifficultyLesson(t,x,subject,lessonId?lessonBy(lessonId):null);
 if(better)lessonId=better.id;
 const lessonTitle=better?(better.title||better.name):(x.lessonReview||(lessonId&&lessonBy(lessonId)?lessonBy(lessonId).title:''));
 const label='Revoir la leçon'+(lessonTitle?' — '+lessonTitle:'');
 if(subject&&typeof lessonId==='string'&&lessonId&&window.TIM_PEDAGOGY_NAVIGATE)
  return button(label,()=>window.TIM_PEDAGOGY_NAVIGATE(subject,lessonId),'plain');
 if(lessonId&&lessonBy(lessonId))return button(label,()=>openLesson(lessonId),'plain');
 return null;
}
function renderDifficulties(){
 const root=clear(document.getElementById('difficulties-content'));
 if(window.__TIM_GUEST){root.append(notice('Les erreurs et les résultats personnels sont réservés au compte Tim et au Parent.'));return;}
 const done=attempts().filter(t=>(t.correctionStatus==='released'&&Array.isArray(t.answers)&&t.answers.length>0))
  .slice().sort((a,b)=>String(a.submittedAt||a.date||a.id).localeCompare(String(b.submittedAt||b.date||b.id)));
 /* Sortie du carnet (Benjamin, 26/12/2026) : une erreur disparaît du carnet
    quand la même notion a été réussie 2 fois dans des exercices postérieurs.
    Affichage seul : copies, notes et XP ne sont jamais effacés. */
 const successes=new Map(),errs=[];let resolved=0;
 for(const t of done)for(const [i,x] of t.answers.entries()){
  if(x.correct===true&&x.skill)successes.set(x.skill,(successes.get(x.skill)||0)+1);
  else if(x.correct===false)errs.push({t,x,i,successesAtError:x.skill?(successes.get(x.skill)||0):0});
 }
 const openErrs=errs.filter(e=>{
  const later=e.x.skill?(successes.get(e.x.skill)||0)-e.successesAtError:0;
  if(later>=2){resolved++;return false;}
  return true;
 });
 errs.length=0;errs.push(...openErrs);
 const stats=E('div','mini-grid');
 stats.append(E('div','info-stat',done.length+' exercices'),E('div','info-stat',errs.length+' erreurs'),E('div','info-stat',getRelevantRemedials().length+' aides'));
 root.append(stats);
 if(!done.length){root.append(notice('Aucun exercice validé. Les difficultés apparaîtront après la première correction.'));return;}
 if(resolved)root.append(notice(resolved+' erreur(s) corrigée(s) : notion réussie 2 fois ensuite, sortie(s) du carnet. Les copies restent conservées.','banner-good'));
 if(!errs.length){root.append(notice('Aucune erreur dans les exercices validés. Cela ne signifie pas que toutes les notions sont maîtrisées.','banner-good'));return;}
 const groups={};
 for(const e of errs){const s=e.x.skill||'autre';(groups[s]??=[]).push(e);}
 for(const [skill,items] of Object.entries(groups)){
  const b=E('div','panel');
  b.append(badge('Notion à retravailler'),E('h3','',difficultyGroupLabel(skill,items)+' · '+items.length+' erreur(s)'));
  for(const {t,x,i} of items){
   const line=E('div','separated');
   line.append(E('strong','',t.title));
   const question=x.question||x.prompt;
   if(question)line.append(E('p','',storedAnswerText(question)));
   for(const txt of difficultyAnswerLines(x,t,i))
    line.append(E('p',txt.startsWith('Réponse attendue')?'correct':'wrong',txt));
   if(x.explanation)line.append(E('p','subtle',storedAnswerText(x.explanation)));
   const review=difficultyLessonButton(t,x,i);
   if(review)line.append(review);
   b.append(line);
  }
  const r=DATA.skillToRemedy[skill];
  if(r&&!attemptFor(r))b.append(button('Faire un nouvel exercice différent',()=>openExercise(r),'btn'));
  else if(r)b.append(E('p','small','L’exercice complémentaire correspondant est déjà terminé.'));
  root.append(b);
 }
}
function renderDico(stage='hub'){dicoStage=stage;if(stage==='subjects')window.TIM_STUDY_TOOLS?.menu(document.getElementById('dico-subjects'));for(const suffix of ['hub','subjects','spanish','verbs','verbtime','verbdetail','words']){let elem=document.getElementById('dico-'+suffix);elem.classList.toggle('active',suffix===stage);elem.classList.toggle('hide',suffix!==stage);}if(stage==='verbs')renderVerbIndex();if(stage==='words')renderWordIndex();}
function renderVerbIndex(){const root=clear(document.getElementById('dico-verbs'));root.append(button('← Dictionnaire espagnol',()=>renderDico('spanish'),'plain back'),E('h3','','Choisis un verbe'));let inp=E('input','search');inp.type='search';inp.placeholder='Chercher un verbe (ex. ser, llamarse)';root.append(inp);let list=E('div','clicklist');root.append(list);function update(){clear(list);const q=norm(inp.value);const f=DATA.verbs.filter(v=>norm(v.verb+' '+v.fr).includes(q)).sort((a,b)=>a.verb.localeCompare(b.verb,'es'));if(!f.length)list.append(notice('Ce verbe ne figure pas dans les cours enregistrés.'));for(const v of f)list.append(cardAction(v.verb,v.fr,short(v.source,65),()=>{dicoCurrentVerb=v;renderDico('verbtime');renderVerbTime();}));}inp.addEventListener('input',update);update();}
function renderVerbTime(){const root=clear(document.getElementById('dico-verbtime'));const v=dicoCurrentVerb;if(!v)return;root.append(button('← Liste des verbes',()=>renderDico('verbs'),'plain back'),E('h3','',v.verb+' — '+v.fr),E('p','subtle','Choisis le temps de conjugaison'));root.append(cardAction('Présent de l’indicatif','Temps étudié dans les documents ENT','Les six personnes, les traductions et la prononciation',()=>{renderDico('verbdetail');renderVerbDetail();}));root.append(notice('Les autres temps ne sont pas proposés, car ils ne sont pas confirmés dans les cours étudiés. Ils pourront être ajoutés plus tard.'));}
function renderVerbDetail(){const root=clear(document.getElementById('dico-verbdetail'));const v=dicoCurrentVerb;if(!v)return;root.append(button('← Temps de conjugaison',()=>renderDico('verbtime'),'plain back'),badge('Présent de l’indicatif'),E('h3','',v.verb+' — '+v.fr),E('p','subtle','Source : '+v.source));const translations={'llamarse':['je m’appelle','tu t’appelles','il/elle s’appelle','nous nous appelons','vous vous appelez','ils/elles s’appellent']};for(let i=0;i<v.forms.length;i++){let r=E('div','gloss-row');r.append(E('div','',DATA.persons[i]));let col=E('div');col.append(document.createTextNode(v.forms[i]+' '),speakButton(v.forms[i]));r.append(col);root.append(r);}if(v.verb==='ser'||v.verb==='estar')root.append(notice('Ser sert surtout à décrire l’identité et une caractéristique ; estar sert souvent à décrire un état ou un lieu.'));}
function renderWordIndex(){const root=clear(document.getElementById('dico-words'));root.append(button('← Dictionnaire espagnol',()=>renderDico('spanish'),'plain back'),E('h3','','Mots et expressions'));let input=E('input','search');input.type='search';input.placeholder='Écris un mot en français ou en espagnol';root.append(input);let filter=E('select');let cats=['Tous les thèmes',...new Set(DATA.vocab.map(x=>x.cat))];for(const c of cats)filter.append(new Option(c,c));filter.value=wordCategory==='all'?cats[0]:wordCategory;root.append(E('p','small','Recherche dans les deux langues.'));root.append(filter);let list=E('div');root.append(list);function update(){clear(list);const q=norm(input.value),cat=filter.value;const rows=DATA.vocab.filter(w=>(!q||norm(w.fr+' '+w.es).includes(q))&&(cat===cats[0]||w.cat===cat));list.append(E('p','subtle',rows.length+' mot(s) ou expression(s)'));if(!rows.length){list.append(notice('Ce mot ne figure pas dans les cours enregistrés dans ce classeur.'));return;}for(const w of rows){let r=E('div','gloss-row');r.append(E('div','',w.fr));let x=E('div');x.append(document.createTextNode(w.es+' '),speakButton(w.es));r.append(x);list.append(r);}}input.addEventListener('input',update);filter.addEventListener('change',update);update();}
document.querySelectorAll('[data-dico]').forEach(b=>b.addEventListener('click',()=>renderDico(b.dataset.dico)));document.getElementById('tool-help').addEventListener('click',()=>page('aide'));
function renderTimeline(){const root=clear(document.getElementById('timeline-content'));root.append(E('h3','','Journal des séances disponibles'));let stack=E('div','timeline');for(const [iso,date,topic,source,ids] of DATA.timeline){const row=E('div','timeline-row');row.append(E('div','date',date));let cell=E('div');cell.append(E('strong','',topic),E('small','',source));let links=E('div','btnrow');for(const id of ids.split(',').filter(Boolean))links.append(button('Fiche '+id.slice(1),()=>openLesson(id),'plain'));cell.append(links);row.append(cell);stack.append(row);}root.append(stack);root.append(notice('Les dates sans fiche retrouvée (29 septembre, 13 octobre) et la fiche vide du 7 octobre ne prouvent pas que les cours ont été annulés.'));}
function renderArchives(){renderTimeline();const root=clear(document.getElementById('archive-content'));const categories=[...new Set(DATA.archive.map(x=>x.day))];categories.sort((a,b)=>{const extract=(x)=>{const [day,month]=x.split(' ');const m={'septembre':9,'octobre':10,'novembre':11};return (m[month]||0)*100+Number(day||0);};return extract(a)-extract(b)});for(const group of categories){const arr=DATA.archive.filter(x=>x.day===group);const details=E('details','archive-group');details.append(E('summary','',group+' · '+arr.length+' capture(s)'));const wrap=E('div','archive-grid');for(const img of arr){const b=E('button','archive-shot');b.type='button';const picture=E('img');picture.src=img.src;picture.loading='lazy';picture.alt='Capture ENT du '+group+', '+img.name;b.append(picture,E('small','',img.name));b.addEventListener('click',()=>openImage(img));wrap.append(b);}details.append(wrap);root.append(details);}}
function openImage(img){const dial=document.getElementById('image-dialog');document.getElementById('dialog-caption').textContent=img.day+' · '+img.name;document.getElementById('dialog-image').src=img.src;if(typeof dial.showModal==='function')dial.showModal();else window.open(img.src,'_blank');}
document.getElementById('dialog-close').addEventListener('click',()=>document.getElementById('image-dialog').close());
function searchHelp(){const root=clear(document.getElementById('help-results')),q=norm(document.getElementById('help-query').value);if(!q){root.textContent='Écris un mot, une notion ou une date.';return;}let arr=[];const v=DATA.verbs.filter(x=>norm(x.verb+' '+x.fr).includes(q));for(const x of v.slice(0,3))arr.push({type:'verbe',title:(x.verb||'Verbe')+' — '+(x.fr||''),description:'Présent : '+((x.forms||[]).join(' · ')),go:()=>{page('dico');dicoCurrentVerb=x;renderDico('verbdetail');renderVerbDetail();}});
const words=DATA.vocab.filter(x=>norm(x.fr+' '+x.es).includes(q));for(const x of words.slice(0,5))arr.push({type:'mot',title:(x.fr||'')+' → '+(x.es||''),description:'Vocabulaire'+(x.cat?' : '+x.cat:''),go:()=>{page('dico');renderDico('words');}});
const course=DATA.lessons.filter(l=>norm([l.title,l.date,l.topic,l.summary,l.source].filter(Boolean).join(' ')+' '+(l.blocks||[]).map(b=>JSON.stringify(b)).join(' ')).includes(q));for(const l of course.slice(0,6))arr.push({type:'cours',title:l.title||l.topic||'Leçon',description:[l.date,l.summary].filter(Boolean).join(' · '),go:()=>openLesson(l.id)});
if(!arr.length){root.textContent='Je n’ai pas trouvé cette information dans les cours enregistrés. Essaie un autre mot ou consulte les fiches par date.';return;}root.className='';let list=E('div','clicklist');for(const item of arr)list.append(cardAction(item.title,item.type,item.description,item.go));root.append(list);}
document.getElementById('help-search').addEventListener('click',searchHelp);document.getElementById('help-query').addEventListener('keydown',ev=>{if(ev.key==='Enter')searchHelp();});
function reportText(a){if(!a.length)return 'Aucun exercice enregistré.';return 'Classeur espagnol Tim — '+a.length+' exercices\n\n'+a.map(t=>`${new Date(t.date).toLocaleString('fr-FR')} · ${t.title} · ${t.needsReview?'Rédaction à revoir':t.score+'/'+t.total}\n`+t.answers.map((x,i)=>`${i+1}. ${x.question}\nRéponse : ${x.response}\nAttendu : ${x.expected}\n${x.correct===null?'Relecture humaine':x.correct?'Correct':'Incorrect'}`).join('\n')).join('\n\n');}
function exported(){return {app:'classeur_espagnol_tim',version:7,exportedAt:new Date().toISOString(),attempts:attempts()};}
function exportJSON(){const blob=new Blob([JSON.stringify(exported(),null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);let a=document.createElement('a');a.download='resultats_espagnol_Tim_V7.json';a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),8000);}
function renderAttempts(list,arr){clear(list);if(!arr.length){list.append(notice('Aucun exercice validé.'));return;}for(const a of arr.slice().reverse()){let box=E('div','panel');box.append(E('h3','',a.title+(a.needsReview?' · à corriger':a.score===null?' · note non disponible':' · '+a.score+'/'+a.total)),E('p','meta',new Date(a.date).toLocaleString('fr-FR')));const detail=E('details','summary-details');detail.append(E('summary','','Voir toutes les réponses'));for(const [i,x] of a.answers.entries()){const row=E('div','separated');row.append(E('strong','',(i+1)+'. '+x.question),E('p','',`Réponse : ${x.response}`),E('p','subtle',`Attendu : ${x.expected}`),E('p',x.correct===false?'wrong':x.correct===true?'correct':'subtle',x.correct===null?'À relire':x.correct?'Correct':'À revoir'));detail.append(row);}box.append(detail);list.append(box);}}
// V15 — Lecture privée des pièces jointes (PDF, figures, photos, documents).
function makeAttachmentPanel(targetKind,targetId,options={}){
 const hideIfEmpty=options.hideIfEmpty===true;
 const panel=E('section','panel attachment-panel');if(hideIfEmpty)panel.hidden=true;panel.append(E('h3','',targetKind==='lesson'?(isBisLesson(lessonBy(targetId))?'Documents complémentaires de la leçon BIS':'Documents originaux ENT · PDF et figures'):'Documents et figures'));
 if(!window.__TIM_BRIDGE?.attachments){panel.append(E('p','small','Les pièces jointes privées sont visibles après connexion.'));return panel;}
 const info=E('p','small','Chargement des documents…'),list=E('div','attachment-list');panel.append(info,list);
 const api=window.__TIM_BRIDGE.attachments;
 async function refresh(){
  clear(list);info.textContent='Chargement des pièces jointes…';
  try{
   let files=await api.list(targetKind,targetId);
   if(options.fileFilter)files=files.filter(options.fileFilter);
   if(options.seenHashes)files=files.filter(item=>{if(!item.sha256)return true;if(options.seenHashes.has(item.sha256))return false;options.seenHashes.add(item.sha256);return true;});
   if(hideIfEmpty)panel.hidden=files.length===0;info.textContent=files.length?files.length+' document(s) disponible(s).':'Aucune pièce jointe pour le moment.';
   for(const item of files){
    const row=E('div','attachment-row');
    row.append(E('div','attachment-name',(item.title||item.fileName)+' · '+(item.size/1024/1024).toFixed(2)+' Mo'));
    const controls=E('div','btnrow'),preview=E('div','attachment-preview');
    const open=button('Voir / télécharger',async()=>{
     open.disabled=true;preview.replaceChildren(E('p','small','Ouverture du document…'));
     let disposePdf=()=>{};
     try{
      const blob=await api.read(item),url=URL.createObjectURL(blob);
      clear(preview);const dl=E('a','btn','Télécharger '+item.fileName);dl.href=url;dl.download=item.fileName;preview.append(dl);
      if(item.mime.startsWith('image/')){const img=E('img','attachment-image');img.src=url;img.alt=item.title||item.fileName;preview.append(img);}
      else if(item.mime==='application/pdf'){
       // Les PDF intégrés en iframe ne s'affichent pas de manière fiable sur Chrome Android.
       // La V15.1 dessine les pages dans le classeur avec PDF.js (zoom et navigation).
       const host=E('div','attachment-pdf-reader');preview.append(host);
       const module=await import('./pdf-preview.js');
       const release=await module.mountPdfPreview(host,blob);
       if(typeof release==='function')disposePdf=release;
      }else preview.append(E('p','small','Ce format est à ouvrir après téléchargement.'));
      const close=button('Fermer l’aperçu',()=>{disposePdf();URL.revokeObjectURL(url);clear(preview);},'plain');preview.append(close);
     }catch(e){preview.textContent='Ouverture impossible : '+(e.message||e);}finally{open.disabled=false;}
    },'plain');controls.append(open);
    if(options.admin===true&&window.__TIM_PARENT&&api.setGuestVisibility&&item.mime==='application/pdf'&&!(targetKind==='lesson'&&targetId==='L05')){
     const visible=item.guestVisible!==false;
     const share=button(visible?'Retirer de la visite':'Partager avec les invités',async()=>{
      if(!visible&&!confirm('Rendre ce PDF accessible à toute personne qui visite le site ? Vérifie qu’il ne contient ni données personnelles ni corrigés.'))return;
      share.disabled=true;
      try{await api.setGuestVisibility(item,!visible);await refresh();}
      catch(e){info.textContent='Modification impossible : '+(e.message||e);share.disabled=false;}
     },'plain');
     controls.append(share);
    }
    if(options.admin===true&&window.__TIM_PARENT&&api.remove){controls.append(button('Supprimer',async()=>{
     if(!confirm('Supprimer définitivement « '+item.fileName+' » ?'))return;
     try{await api.remove(item);await refresh();}catch(e){alert('Suppression impossible : '+(e.message||e));}
    },'plain'));}

    // Une pièce ENT importée dans une leçon doit être VISIBLE DANS la leçon.
    // Le lecteur conserve les octets dans Firestore privé et charge les pages
    // à l'approche du défilement, sans nouveau clic de Tim.
    if(targetKind==='lesson'&&options.admin!==true){
     const embedded=E('div','attachment-inline-embed');
     const fileName=String(item.fileName||'');
     if(item.mime==='application/pdf'){
      if(window.TIM_PHYSICS_INLINE_PDF?.createFullInline){
       embedded.append(window.TIM_PHYSICS_INLINE_PDF.createFullInline(
        {target:targetId,fileName},'Document ENT original complet — '+fileName,
        (options.readOnly||subjectOf(lessonBy(targetId))==='Mathématiques')?item:null));
      }else{
       // Ne JAMAIS transformer silencieusement le PDF en un simple bouton.
       embedded.append(E('p','lesson-caution',
        'PDF intégré indisponible : lecteur non chargé. Ce document doit s’afficher directement dans la leçon, sans clic.'));
      }
     }else if(item.mime?.startsWith('image/')){
      const imageSlot=E('div','attachment-inline-image');
      imageSlot.textContent='Chargement du schéma ENT…';
      const show=async()=>{
       try{
        const blob=await api.read(item),url=URL.createObjectURL(blob);
        const img=E('img','attachment-image');
        img.alt='Schéma original ENT : '+fileName;img.src=url;img.loading='lazy';
        img.style.maxWidth='100%';img.onload=()=>URL.revokeObjectURL(url);
        imageSlot.replaceChildren(img);
       }catch(err){imageSlot.textContent='Schéma indisponible : '+String(err.message||err);}
      };
      embedded.append(imageSlot);
      if('IntersectionObserver' in window){
       const observer=new IntersectionObserver(entries=>{
        if(entries.some(e=>e.isIntersecting)){observer.disconnect();show();}
       },{rootMargin:'700px'});
       observer.observe(imageSlot);
      }else show();
     }else if(/\.(?:docx|odt)$/i.test(fileName)&&window.TIM_INLINE_ENT_DOCUMENTS?.renderOfficeDocument){
      const documentSlot=E('div','attachment-inline-office');embedded.append(documentSlot);
      window.TIM_INLINE_ENT_DOCUMENTS.renderOfficeDocument(documentSlot,item,
       /\.docx$/i.test(fileName)?'docx':'odt');
     }else{
      embedded.append(E('p','small','Document original lié à cette leçon : ouverture ou téléchargement disponible ci-dessus.'));
     }
     row.append(embedded);
    }
    row.append(controls,preview);list.append(row);
   }
   return true;
  }catch(e){info.textContent='Pièces jointes indisponibles : '+(e.message||e);return false;}
 }
 // Ne pas interroger Firestore pour chaque ouverture d'un questionnaire.
 // Les documents des leçons restent intégrés automatiquement ; les documents
 // d'exercice sont chargés à la demande, y compris les documents du professeur.
 if(targetKind==='exercise'&&options.admin!==true){
  panel.hidden=false;info.textContent='Les documents associés sont chargés à la demande.';
  const load=button('Afficher les documents de cet exercice',async()=>{load.disabled=true;if(await refresh())load.remove();else load.disabled=false;},'plain');
  panel.append(load);
 }else refresh();
 return panel;
}
function makeAttachmentAdminPanel(){
 const box=E('div','panel');box.append(E('h3','','Ajouter un PDF, une figure ou une pièce jointe'),E('p','small','Sélectionne la matière puis le cours ou l’exercice. Les PDF sont visibles en mode Invité. Vérifie leur contenu avant de les ajouter. Taille maximale : 4 Mo. PDF, images et documents Office/OpenDocument. Aucun abonnement de stockage supplémentaire nécessaire dans les limites gratuites de Firestore.'));
 const api=window.__TIM_BRIDGE.attachments;
 const subjects=[...new Set([...DATA.lessons.map(subjectOf),...DATA.exercises.map(subjectOf)])].sort((a,b)=>a.localeCompare(b,'fr'));
 const subject=E('select','attachment-select');subject.setAttribute('aria-label','Matière');subjects.forEach(s=>subject.append(new Option(s,s)));if(subjects.includes('Mathématiques'))subject.value='Mathématiques';
 const target=E('select','attachment-select');target.setAttribute('aria-label','Cours ou exercice associé');
 const label=E('input','answer');label.type='text';label.maxLength=120;label.placeholder='Titre facultatif du document';label.setAttribute('aria-label','Titre du document');
 const file=E('input','attachment-file');file.type='file';file.multiple=true;file.accept='.pdf,.png,.jpg,.jpeg,.webp,.gif,.txt,.docx,.pptx,.xlsx,.odp,.odt';file.setAttribute('aria-label','Choisir un fichier');
 const state=E('p','small','Les fichiers ne sont pas ajoutés automatiquement : tu confirmes la publication.');
 const management=E('div','attachment-management-list');
 const showFiles=()=>{clear(management);if(!target.value)return;const [kind,id]=target.value.split('|');management.append(makeAttachmentPanel(kind,id,{admin:true}));};
 const manage=button('Gérer les documents de ce cours ou exercice',showFiles,'plain');
 target.addEventListener('change',()=>clear(management));
 function fill(){clear(management);const rows=[...DATA.lessons.filter(l=>subjectOf(l)===subject.value).map(l=>({value:'lesson|'+l.id,name:'Cours · '+chapterOf(l)+' · '+l.title})),...DATA.exercises.filter(e=>subjectOf(e)===subject.value&&!window.TIM_EXERCISE.challenge(e)).map(e=>({value:'exercise|'+e.id,name:'Exercice · '+e.title}))];target.replaceChildren(...rows.map(v=>new Option(v.name,v.value)));}
 subject.addEventListener('change',fill);fill();
 const send=button('Ajouter la pièce jointe',async()=>{
  const selected=[...(file.files||[])],value=target.value;if(!selected.length||!value){state.textContent='Choisis un document et un cours ou exercice.';return;}
  const [kind,id]=value.split('|');send.disabled=true;
  try{let count=0;for(const fileItem of selected){state.textContent='Envoi '+(count+1)+'/'+selected.length+' : '+fileItem.name;await api.upload(kind,id,fileItem,selected.length===1?label.value:fileItem.name,n=>state.textContent='Envoi '+(count+1)+'/'+selected.length+' : '+n+' %');count++;}state.textContent=count+' fichier(s) ajoutés. Tim peut les consulter depuis le cours.';file.value='';label.value='';}
  catch(e){state.textContent='Échec : '+(e.message||e);}
  finally{send.disabled=false;}
 },'btn');
 box.append(E('p','small','Matière'),subject,E('p','small','Rattacher à'),target,E('p','small','Titre visible dans le classeur'),label,E('p','small','Fichier'),file,send,state,manage,management);
 return box;
}
// L'ancien panneau d'envoi manuel par le Parent est retiré de l'interface.
function parentAdminPanels(root){
 if(window.TIM_ENT_PRIVATE_IMPORT?.render&&window.__TIM_BRIDGE?.attachments)root.prepend(window.TIM_ENT_PRIVATE_IMPORT.render({lessons:DATA.lessons,api:window.__TIM_BRIDGE.attachments}));
 if(window.__TIM_BRIDGE?.attachments)root.prepend(makeAttachmentAdminPanel());
 const test=E('div','panel');test.append(E('h3','','Contrôle technique de Firebase'),E('p','small','Ce test crée un résultat fictif dans la collection séparée test_attempts, le lit, vérifie le verrouillage, puis le supprime. Il ne touche à aucun résultat de Tim.'));
 const status=E('p','subtle','Aucun test effectué.');
 const run=button('Tester Firebase sans toucher aux notes',async()=>{
  run.disabled=true;status.textContent='Test de la base en cours…';
  try{const out=await window.__TIM_BRIDGE.diagnose();status.textContent=out.parentContentRead&&out.attemptsRead&&out.unauthorizedAttemptWriteBlocked&&out.backendReport?'TEST RÉUSSI : cours parent, résultats, protection contre les écritures directes et rapport serveur vérifiés.':'TEST INCOMPLET : '+JSON.stringify(out);}
  catch(e){status.textContent='ÉCHEC DU TEST : '+(e.message||e);}
  finally{run.disabled=false;}
 },'btn');test.append(run,status);root.prepend(test);
 const addPanel=E('div','panel');addPanel.append(E('h3','','Ajouter de nouveaux cours et exercices'),E('p','small','Les nouveaux exercices doivent préciser leur catégorie : category: "school" pour les devoirs de l’ENT (XP selon les réponses), ou category: "bonus" pour les exercices d’entraînement créés à partir des leçons (+0 à +2 XP). Date de publication enregistrée automatiquement dans Firebase. Les anciens cours et résultats ne sont jamais écrasés.')); 
 const input=E('textarea','answer wide');input.rows=5;input.placeholder='JSON : {"lessons":[...],"exercises":[{"id":"...","category":"school" ou "bonus",...}]}' ;input.setAttribute('aria-label','Contenu JSON du nouveau cours');
 const packFile=E('input','attachment-file');packFile.type='file';/* Android peut déclarer un fichier .json comme application/octet-stream et le griser avec accept=.json. La validation réelle du contenu reste assurée par JSON.parse. */packFile.setAttribute('aria-label','Charger un lot JSON de cours depuis le téléphone');
 packFile.addEventListener('change',async()=>{const f=packFile.files?.[0];if(!f)return;try{if(f.size>850000)throw Error('Lot trop volumineux.');if(/\.zip$/i.test(f.name))throw Error('Tu as choisi le ZIP. Ouvre cette archive dans Téléchargements et sélectionne le fichier .json à l’intérieur.');const text=await f.text();const parsed=JSON.parse(text);if(!Array.isArray(parsed.lessons)&&!Array.isArray(parsed.exercises))throw Error('Lot JSON de cours invalide.');input.value=JSON.stringify(parsed);info.textContent='Lot chargé : vérifie le contenu, puis appuie sur Publier. Aucun envoi automatique.';}catch(e){info.textContent='Fichier invalide : '+(e.message||e);}});
 const info=E('p','small','Aucun ancien cours n’est remplacé. Seul le compte parent peut publier.');
 const buttonAdd=button('Publier les nouveaux cours',async()=>{
  buttonAdd.disabled=true;info.textContent='Vérification du contenu…';
  try{const payload=JSON.parse(input.value);const n=await window.__TIM_BRIDGE.publish(payload);info.textContent=n+' contenu(s) ajouté(s) dans Firebase. Rechargement…';window.location.reload();}
  catch(e){info.textContent='Publication refusée : '+(e.message||e);buttonAdd.disabled=false;}
 },'btn');addPanel.append(E('p','small','Choisir un lot JSON sur le téléphone (ou coller le texte ci-dessous) :'),packFile,input,buttonAdd,info);{const advanced=E('details','v16-import');advanced.append(E('summary','','Import de fichiers JSON (option avancée)'),addPanel);root.prepend(advanced);}
 const mail=E('div','panel');mail.append(E('h3','','Alerte e-mail après validation'),E('p','small','L’alerte utilise un scénario Make : réception du webhook, vérification de l’exercice, puis envoi Gmail au parent. Le site ne peut pas envoyer un e-mail directement sans ce scénario.'));
 const hook=E('input','answer');hook.type='url';hook.placeholder='https://hook.eu1.make.com/…';hook.autocomplete='off';hook.setAttribute('aria-label','Adresse du webhook Make');
 const mailStatus=E('p','small','Configuration Make non vérifiée.');
 window.__TIM_BRIDGE.readAlertWebhook?.().then(v=>{if(v){hook.value=v;mailStatus.textContent='Webhook enregistré. Il reste à vérifier le scénario Make et l’arrivée réelle d’un e-mail.';}else mailStatus.textContent='Alerte désactivée : aucun webhook Make enregistré.';}).catch(()=>{});
 const saveMail=button('Enregistrer le webhook',async()=>{
  saveMail.disabled=true;try{const enabled=await window.__TIM_BRIDGE.saveAlertWebhook(hook.value);mailStatus.textContent=enabled?'Webhook enregistré dans Firebase. Attention : ce n’est pas une preuve de réception d’e-mail.':'Webhook supprimé, alerte désactivée.';}
  catch(e){mailStatus.textContent='Échec : '+(e.message||e);}finally{saveMail.disabled=false;}
 },'plain');mail.append(hook,saveMail,mailStatus);root.prepend(mail);
 if(window.TIM_LESSON_EDITOR?.render)root.prepend(window.TIM_LESSON_EDITOR.render({lessons:DATA.lessons,bridge:window.__TIM_BRIDGE,onSaved:()=>window.location.reload()}));
}
function renderParent(){
 const root=clear(document.getElementById('parent-content'));
 if(!window.__TIM_PARENT){root.append(notice('Connexion Parent requise.'));return;}
 // Le suivi pédagogique s'affiche d'abord. Les outils de gestion sont séparés.
 if(window.TIM_PARENT_UNIFIED?.render)window.TIM_PARENT_UNIFIED.render(root);
 else root.append(notice('Le tableau de bord centralisé est momentanément indisponible.'));
 root.append(makeXPPanel(),makeRewardsTile());
 const admin=E('details','panel parent-admin-section');
 admin.append(E('summary','','Administration du classeur'),E('p','small','Imports, édition, documents et contrôles techniques. Ces outils sont séparés des leçons.'));
 const tools=E('div','parent-admin-tools');admin.append(tools);
 let initialized=false;
 admin.addEventListener('toggle',()=>{
  if(!admin.open||initialized)return;
  initialized=true;
  if(window.__TIM_BRIDGE?.diagnose)parentAdminPanels(tools);
  if(window.TIM_MATH_PRIVATE_IMPORT?.render)tools.prepend(window.TIM_MATH_PRIVATE_IMPORT.render());
  if(window.TIM_ENT_BATCH?.render)tools.prepend(window.TIM_ENT_BATCH.render());
  if(window.TIM_SPANISH_ENT_EXACT?.renderAdmin){const spanish=E('details','panel');spanish.append(E('summary','','Administration de l’espagnol'));spanish.addEventListener('toggle',()=>{if(spanish.open&&spanish.children.length===1)window.TIM_SPANISH_ENT_EXACT.renderAdmin(spanish);});tools.append(spanish);}
  if(window.TIM_PHYSIQUE_PATH?.renderAdmin){const physics=E('details','panel');physics.append(E('summary','','Administration de la physique-chimie'));physics.addEventListener('toggle',()=>{if(physics.open&&physics.children.length===1)window.TIM_PHYSIQUE_PATH.renderAdmin(physics,DATA.lessons);});tools.append(physics);}
  if(window.TIM_ENGLISH_PATH?.renderAdmin){const english=E('details','panel');english.append(E('summary','','Administration de l’anglais'));english.addEventListener('toggle',()=>{if(english.open&&english.children.length===1)window.TIM_ENGLISH_PATH.renderAdmin(english);});tools.append(english);}
  const mathImports=E('details','panel');
  mathImports.append(E('summary','','Administration des PDF de mathématiques'));
  if(window.TIM_MATH_PDF_BULK_IMPORT?.render)mathImports.append(window.TIM_MATH_PDF_BULK_IMPORT.render());
  if(window.TIM_MATH_ENT_PDF_IMPORT?.render)mathImports.append(window.TIM_MATH_ENT_PDF_IMPORT.render());
  if(mathImports.children.length>1)tools.append(mathImports);
 });
 root.append(admin,notice('Les devoirs officiels restent ceux de l’ENT ; le classeur permet de consulter le suivi des exercices de Tim.','note info'));
}

const WOLF_ICON='<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 10 23 18 32 14 41 18 56 10 53 37 46 47 32 56 18 47 11 37Z" fill="#e6eaff" stroke="#5868cd" stroke-width="2.6" stroke-linejoin="round"/><path d="m23 35 9 5 9-5-3 12-6 5-6-5Z" fill="#6472d0"/><path d="m18 29 8 3m20-3-8 3" stroke="#28376c" stroke-width="3" stroke-linecap="round"/><path d="M27 41 32 44 37 41" stroke="#263a73" stroke-width="2.5" stroke-linejoin="round"/></svg>';

const SCHOOL_SUBJECTS=['Espagnol',...(window.__TIM_MORE_PACK?.subjects||[])];
// Conserver les acquis historiques ; nouveau barème à compter de la préparation V6.
const XP_V5_START='2026-11-06';
const XP_START='2026-11-06T04:27:16Z';
const XP_V10_START='2026-11-06T05:42:54Z'; // Maintient les barèmes des validations antérieures à la V10.
const parisDay=window.TIM_XP.day;
const weekMonday=window.TIM_XP.xpPeriodStart;
function xpBarExceptionNotice(){
 const today=parisDay(new Date());
 if(today==='2026-11-15')return 'Cette semaine, la barre XP sera exceptionnellement conservée le lundi 16 novembre. Prochaine remise à zéro le lundi 23 novembre.';
 if(window.TIM_XP.xpCarryActive(today))return 'Exception cette semaine : les XP du 9 au 15 novembre restent sur la barre jusqu’au dimanche 22. Remise à zéro le lundi 23 novembre.';
 return '';
}
function xpBar(a){const ex=exerciseBy(a.id);return window.TIM_XP.contribution(a,ex);}
function xpBarV9(a){return window.TIM_XP.contributionV9(a,exerciseBy(a.id));}
function xpBarV10(a){return window.TIM_XP.contributionV10(a,exerciseBy(a.id));}
function xpBarV5(a){if(a.needsReview||!a.total)return 0;const p=Math.max(0,Math.min(1,a.score/a.total));let v=p===1?10:p>=.8?6:p>=.6?2:p>=.4?-2:-5;if((a.id.startsWith('DAY_')||a.id.startsWith('WEEK_')||a.id.startsWith('SUNDAY_'))&&p>=.8)v+=5;return v;}
function coreXpInfo(done=attempts()){
 if(done.every(a=>typeof a.xp==='number')){
  const ordered=[...done].sort((a,b)=>String(a.date||'').localeCompare(String(b.date||'')));
  const week=window.TIM_XP.xpPeriodStart(parisDay(new Date()));let weekly=0;
  for(const a of ordered){if(parisDay(a.date)&&window.TIM_XP.xpPeriodStart(parisDay(a.date))===week)weekly=Math.max(0,weekly+Number(a.xp||0));}
  return {week:weekly,rawWeek:weekly,reward:window.TIM_XP.reward(weekly)};
 }
 const daily=new Map();
 for(const a of done){
  if(!a.date||a.date<XP_V5_START)continue;
  const day=parisDay(a.date);if(!day)continue;
  const value=a.date<XP_START?xpBarV5(a):a.date<XP_V10_START?xpBarV9(a):a.policyVersion>=12?xpBar(a):xpBarV10(a),old=daily.get(day)||{plus:0,bonus:0,minus:0};
  const isNewBonus=a.date>=XP_V10_START&&!window.TIM_EXERCISE.challenge(exerciseBy(a.id))&&(a.policyVersion>=12?window.TIM_XP.isBonus(exerciseBy(a.id),a.date):!exerciseBy(a.id)?.publishedAt||parisDay(exerciseBy(a.id)?.publishedAt)!==day);
  if(value>=0){if(isNewBonus)old.bonus+=value;else old.plus+=value;}else old.minus+=value;daily.set(day,old);
 }
 const current=weekMonday(parisDay(new Date()));
 let rawWeek=0;
 for(const [day,v] of daily)if(weekMonday(day)===current)rawWeek+=Math.min(10,v.plus+Math.min(3,v.bonus))+Math.max(-5,v.minus);
 const week=Math.max(0,rawWeek);
 return {week,rawWeek,reward:window.TIM_XP.reward(week)};
}
/* Les XP d'entraînement Espagnol sont enregistrés dans une collection dédiée.
   Leur ajout à l'affichage ne recalcule pas ni ne remplace les XP historiques. */
function xpInfo(done=attempts()){
 const base=coreXpInfo(done);
 const spanish=Array.isArray(window.__TIM_SPANISH_ENT_XP)?window.__TIM_SPANISH_ENT_XP:[];
 const unique=new Map();
 for(const a of spanish){
  if(!/^ESE_L(?:0[1-9]|1[0-3])_0[1-3]$/.test(String(a.id||'')))continue;
  if(![0,0.5,1].includes(a.xp))continue;
  unique.set(a.id,a);
 }
 let spanishWeek=0;
 const current=window.TIM_XP.xpPeriodStart(parisDay(new Date()));
 for(const a of unique.values()){
  const date=parisDay(a.submittedAt);
  // Seules les tentatives effectivement datées et enregistrées sont
  // incluses dans la semaine de leur validation.
  if(!date)continue;
  if(window.TIM_XP.xpPeriodStart(date)===current)spanishWeek+=a.xp;
 }
 const week=base.week+spanishWeek;
 return {week,rawWeek:base.rawWeek+spanishWeek,reward:window.TIM_XP.reward(week)};
}
function makeXPPanel(){
 if(window.__TIM_PARENT&&window.__TIM_PARENT_HISTORY&&window.__TIM_PARENT_HISTORY!=='ready'){
  const placeholder=notice('XP non chargés. Aucun total affiché.');
  document.addEventListener('tim-parent-history',()=>{
   if(placeholder.isConnected&&window.__TIM_PARENT_HISTORY==='ready')placeholder.replaceWith(makeXPPanel());
  },{once:true});
  return placeholder;
 }
 const guest=Boolean(window.__TIM_GUEST),st=guest?null:xpInfo(),week=Math.max(0,Number(st?.week)||0);
 const cap=Math.min(80,week),value=week.toLocaleString('fr-FR');
 const carry=window.TIM_XP.xpCarryActive(parisDay(new Date()));
 const xpNotice=xpBarExceptionNotice();
 const wrapper=E('section','xp-showcase');
 const top=E('div','xp-showcase-top');
 top.append(E('div','xp-showcase-title',carry?'MES XP CONSERVÉS':'MES XP DE LA SEMAINE'),E('strong','xp-current-count',guest?'OBJECTIF : 80 XP':value+' / 80 XP'));
 wrapper.append(top);
 if(xpNotice)wrapper.append(E('p','xp-explainer',xpNotice));
 const art=E('div','xp-illustration');
 const picture=E('img','xp-illustration-img');
 picture.src='./assets/barre-xp-original.png';
 picture.alt='Illustration du loup allongé devant une jauge de 0 à 80 XP, dans une bibliothèque bleue et dorée.';
 picture.width=2172;picture.height=724;picture.loading='eager';picture.decoding='async';
 art.append(picture);
 const track=E('div','xp-art-track');
 if(guest)track.setAttribute('aria-hidden','true');else {track.setAttribute('role','progressbar');track.setAttribute('aria-label','XP de la semaine');
 track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','80');
 track.setAttribute('aria-valuenow',String(cap));}
 const fill=E('div','xp-art-fill');fill.style.transform='scaleX('+cap/80+')';
 track.append(fill);art.append(track);
 const meter=E('div','xp-art-meter',guest?'Aperçu des XP':value+(carry?' XP conservés':' XP cette semaine'));
 art.append(meter);wrapper.append(art);
 const tierRow=E('div','xp-reward-tiers');
 for(const [threshold,euros] of [[20,2],[40,5],[80,10]]){
  const reached=!guest&&week>=threshold;
  const tile=E('div','xp-reward-tier'+(reached?' achieved':''));
  tile.append(E('strong','',threshold+' XP'),E('span','',euros+' €'));
  tile.setAttribute('aria-label',threshold+' XP : '+euros+' euros'+(reached?', palier atteint':''));
  tierRow.append(tile);
 }
 wrapper.append(tierRow);
 const next=week<20?20:week<40?40:week<80?80:null;
 wrapper.append(E('p','xp-explainer',guest?'Mode invité : les paliers sont présentés à titre informatif. Aucun solde ni récompense personnelle affiché.':next===null?
  'Objectif de 80 XP atteint. Récompense de 10 € à valider par le parent.':
  'Encore '+(next-week).toLocaleString('fr-FR')+' XP pour atteindre le palier de '+(next===20?'2 €':next===40?'5 €':'10 €')+'.'));
 wrapper.append(E('p','xp-level-caption','Remise à zéro chaque lundi à 0 h, heure de Paris. Aucun report des XP sur la semaine suivante.'));
 return wrapper;
}
function refreshXPHeader(){const el=document.getElementById('xp-header');if(!el||window.__TIM_GUEST)return;if(window.__TIM_PARENT&&window.__TIM_PARENT_HISTORY&&window.__TIM_PARENT_HISTORY!=='ready'){el.textContent='XP non chargés';return;}const s=xpInfo();el.innerHTML='<span>⭐ '+s.week.toLocaleString('fr-FR')+' XP</span><small>Cette semaine</small>';}
let displayedXPPeriod=weekMonday(parisDay(new Date()));
function refreshWeeklyXPDisplay(){
 if(window.__TIM_GUEST)return;
 refreshXPHeader();
 for(const panel of document.querySelectorAll('.xp-showcase'))panel.replaceWith(makeXPPanel());
}
function checkXPWeekChange(){
 const current=weekMonday(parisDay(new Date()));
 if(current===displayedXPPeriod)return;
 displayedXPPeriod=current;
 refreshWeeklyXPDisplay();
 const dialog=document.getElementById('rewards-dialog');
 if(dialog?.open){if(dialog.close)dialog.close();else dialog.removeAttribute('open');}
}
document.addEventListener('tim-spanish-ent-xp-progress',refreshWeeklyXPDisplay);
document.addEventListener('tim-parent-history',refreshWeeklyXPDisplay);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkXPWeekChange();});
window.addEventListener('focus',checkXPWeekChange);
setInterval(checkXPWeekChange,15000);
function makeRewardsTile(){
 const b=E('button','reward-open');b.type='button';
 const label=E('span');
 label.append(E('strong','','MES RÉCOMPENSES'),E('small','','Mes XP, les paliers et les règles'));
 b.append(label,E('span','','›'));
 b.addEventListener('click',()=>{
  const dialog=document.getElementById('rewards-dialog');
  const body=clear(document.getElementById('rewards-explanation'));
  const guest=!!window.__TIM_GUEST;
  const st=guest?null:xpInfo();
  const week=Math.max(0,Number(st?.week)||0);
  const reward=Number(st?.reward)||0;
  const next=week<20?20:week<40?40:week<80?80:null;
  if(!guest){
   const status=E('section','rewards-status');
   const main=E('div','rewards-status-main');
   const xp=E('div');
   xp.append(E('small','','XP de la semaine'),E('strong','',week.toLocaleString('fr-FR')+' XP'));
   const cash=E('div','rewards-status-cash');
   cash.append(E('small','','Récompense à valider'),E('strong','',reward+' €'));
   main.append(xp,cash);status.append(main);
   status.append(E('p','rewards-next',next===null?'Objectif de 80 XP atteint.':'Encore '+(next-week).toLocaleString('fr-FR')+' XP pour le prochain palier.'));
   body.append(status);
  }
  const tiers=E('div','rewards-tier-list');
  tiers.setAttribute('aria-label','Paliers des récompenses');
  for(const [threshold,amount] of [[20,2],[40,5],[80,10]]){
   const tier=E('div','rewards-tier'+(!guest&&week>=threshold?' reached':''));
   tier.append(E('strong','',threshold+' XP'),E('span','',amount+' €'));
   tiers.append(tier);
  }
  body.append(tiers);
  body.append(E('p','rewards-footnote','Les montants ne se cumulent pas. Le parent valide la récompense.'));
  const notice=xpBarExceptionNotice();
  if(notice)body.append(E('p','rewards-exception',notice));
  const addDetails=(title,rows,extra)=>{
   const details=E('details','rewards-details');
   details.append(E('summary','',title));
   if(rows&&rows.length){
    const table=E('table'),tbody=E('tbody');
    for(const [score,points] of rows){
     const tr=E('tr');tr.append(E('td','',score),E('td','',points));tbody.append(tr);
    }
    table.append(tbody);details.append(table);
   }
   if(extra)details.append(E('p','',extra));
   body.append(details);
  };
  addDetails('Défi du jour · 10 questions',[
   ['9–10 bonnes réponses','+5 XP'],['7–8 bonnes réponses','+4 XP'],
   ['5–6 bonnes réponses','+2 XP'],['2–4 bonnes réponses','+1 XP'],
   ['0–1 bonne réponse','0 XP']
  ],'Une mission officielle par jour. Les défis passés restent accessibles avec des XP, plafond commun avec les défis bonus : +5 XP comptés par jour.');
  addDetails('Grand défi du samedi · 20 questions',[
   ['0 à moins de 10/20','0 XP'],['10 à moins de 12/20','+1 XP'],
   ...Array.from({length:9},(_,i)=>[String(i+12)+'/20','+'+(i+2)+' XP'])
  ],'Les points partiels sont conservés dans la note ; le seuil entier inférieur détermine les XP.');
  addDetails('Grand défi du dimanche · 40 questions',[
   ['0 à moins de 10/20','0 XP'],['10 à moins de 11/20','+1 XP'],
   ...Array.from({length:19},(_,i)=>[Number((i+22)/2).toLocaleString('fr-FR')+'/20','+'+(i+2)+' XP'])
  ],'40 points possibles, note ramenée sur 20. Chaque seuil suivant (0,5 point de note) donne 1 XP supplémentaire. Les anciennes copies ne sont pas recalculées.');
  addDetails('Devoirs, entraînements et bonus',[
   ['Devoirs scolaires ENT','0 XP'],
   ['Bonus devoirs : 9–10/10','+2 XP'],
   ['Bonus devoirs : 7–8/10','+1,5 XP'],
   ['Bonus devoirs : 5–6/10','+1 XP'],
   ['Bonus devoirs : 0–4/10','0 XP'],
   ['Exercice de leçon : 9–10/10','+2 XP'],
   ['Exercice de leçon : 7–8/10','+1,5 XP'],
   ['Exercice de leçon : 5–6/10','+1 XP'],
   ['Exercice de leçon : 0–4/10','0 XP']
  ],'Bonus devoirs : même barème que les exercices des leçons. Deux exercices de leçons comptés par jour. Défis passés et défis bonus : plafond commun de +5 XP comptés par jour, toujours accessibles.');
  addDetails('Validation et conservation des résultats',null,
   'Une seule validation par défi. Les notes, les copies et les trophées restent consultables. Seuls les XP de la semaine en cours comptent pour la récompense. Chaque lundi à 0 h, heure de Paris, le compteur repart à zéro. Aucun XP n’est reporté.');
  dialog.setAttribute('tabindex','-1');
  if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
  dialog.scrollTop=0;dialog.focus({preventScroll:true});
 });
 return b;
}
document.getElementById('rewards-close')?.addEventListener('click',()=>{const d=document.getElementById('rewards-dialog');if(d.close)d.close();else d.removeAttribute('open');});
// Les défis quotidiens issus de l'ENT sont des séries d'entraînement LIBRES.
// Aucun calendrier d'ouverture : les 18 séries déjà publiées restent accessibles
// ensemble, y compris les séries nommées d'après une ancienne échéance.
// Leur identifiant, leur correction, leur tentative unique et leur barème XP
// restent inchangés. Samedi et dimanche sont gérés séparément.
function freeEntDailyPanel(compact=false){
 const all=DATA.exercises.filter(ex=>ex.timEntBatch===true&&ex.kind==='daily'&&
  ex.category==='challenge'&&Array.isArray(ex.questions)&&ex.questions.length===10)
  .sort((a,b)=>String(a.period||'').localeCompare(String(b.period||''))||String(a.id).localeCompare(String(b.id)));
 if(!all.length)return null;
 const done=all.filter(ex=>attemptFor(ex.id)).length;
 if(compact&&!window.__TIM_PARENT){
  const section=E('section','tim-home-daily tim-home-large-mission');
  section.append(E('h2','tim-home-large-title','MES DÉFIS QUOTIDIENS'));
  const scene=E('div','tim-home-large-scene');
  const wolf=E('img','tim-home-large-art');
  const fallback='./assets/loup-defi-original.webp';
  wolf.src=fallback;
  if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
   wolf.onerror=()=>{wolf.onerror=null;wolf.src=fallback;};
   wolf.src='./assets/animations/Tim_Defi_Du_Jour_Valide.gif';
  }
  wolf.alt='Le loup du défi quotidien';wolf.loading='lazy';wolf.width=358;wolf.height=356;
  scene.append(wolf);section.append(scene);
  const copy=E('div','tim-home-mission-copy');
  copy.append(E('p','',all.length+' séries'+(window.__TIM_GUEST?'':' · '+done+' terminée(s)')),E('p','tim-home-award','10 questions · jusqu’à +5 XP'));
  copy.append(button('Choisir un défi →',()=>{exerciseSubject='';exerciseGroup='';exerciseMode='daily-free';page('exercices');},'lobo-go'));
  section.append(copy);return section;
 }
 const section=E('section','panel ent-free-daily-panel');
 section.append(E('h2','','DÉFIS QUOTIDIENS LIBRES'));
 section.append(E('p','intro',all.length+' séries de 10 questions disponibles dès maintenant · '+(window.__TIM_GUEST?'jusqu’à +5 XP par série. Consultation seule, sans validation ni corrigé.':done+' terminée(s) · jusqu’à +5 XP par série. Une seule tentative, puis copie et correction consultables.')));
 section.append(E('p','small','Les anciennes dates des séries sont uniquement des repères. Aucun déblocage quotidien et aucune expiration. Les grands défis du samedi et du dimanche restent verrouillés jusqu’à leur jour, sauf pendant les vacances scolaires où ils sont ouverts tous les jours.'));
 const pending=all.filter(ex=>!attemptFor(ex.id));
 const shown=compact?(pending.length?pending:all).slice(0,3):all;
 const list=E('div','clicklist');
 for(const ex of shown){
  const index=all.findIndex(item=>item.id===ex.id)+1;
  const subjects=[...new Set(ex.questions.map(q=>String(q.subject||'').trim()).filter(Boolean))];
  list.append(cardAction('Défi quotidien libre — Série '+index,
   '10 questions · jusqu’à +5 XP · '+(subjects.join(' / ')||'Matières mélangées'),
   'Révision libre · aucune date à attendre',()=>openExercise(ex.id),window.__TIM_GUEST?'Consulter':window.__TIM_PARENT?'Essai Parent':attemptFor(ex.id)?'Voir la copie':'Faire le défi'));
 }
 section.append(list);
 if(compact)section.append(button('Voir les '+all.length+' défis quotidiens disponibles',()=>{
  exerciseSubject='';exerciseMode='daily-free';exerciseGroup='';page('exercices');
 },'lobo-go'));
 return section;
}
function dailyMissionPanel(){
 const free=freeEntDailyPanel(true);
 if(free)return free;
 const meta=window.__TIM_CHALLENGES||{};
 const ids=Array.isArray(meta.dailyIds)?meta.dailyIds:[];
 const section=E('section','daily-loup-panel');
 section.setAttribute('aria-label','Défi du jour et barème des XP');
 const imageBox=E('div','daily-loup-image');
 const wolf=E('img','daily-loup-gif');
 const dailyFallback='./assets/loup-defi-original.webp';
 wolf.src=dailyFallback;
 if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)window.TIM_ANIMATIONS?.setCardImage?.(wolf,'daily',dailyFallback);
 wolf.width=358;wolf.height=267;wolf.alt='Loup au casque assis dans sa bibliothèque, présentant le défi du jour.';
 wolf.loading='eager';wolf.decoding='async';
 imageBox.append(wolf);section.append(imageBox);
 const content=E('div','daily-loup-content');
 content.append(E('p','daily-loup-eyebrow','MISSION · DU LUNDI AU VENDREDI'));
 content.append(E('h2','','DÉFI DU JOUR'));
 const mixed=['ent-course','mixed','three-subjects','four-subjects','five-subjects','six-subjects','seven-subjects'].includes(meta.dailyBankStatus);
 content.append(E('p','daily-loup-summary',meta.dailyBankStatus==='ent-course'?'3 missions de 10 questions sur les cours ENT récents, préparées et corrigées avant leur date.':meta.dailyBankStatus==='seven-subjects'?
  '3 missions de 10 questions · Français, histoire-géographie, SVT, anglais, espagnol, maths et physique-chimie mélangés · 7 matières par jour.':
  meta.dailyBankStatus==='six-subjects'?
  '3 missions de 10 questions · Histoire-géographie, SVT, anglais, espagnol, maths et physique-chimie mélangés · 6 matières chaque jour.':
  meta.dailyBankStatus==='five-subjects'?
  '3 missions de 10 questions · SVT, anglais, espagnol, maths et physique-chimie mélangés · 2 questions par matière.':
  meta.dailyBankStatus==='four-subjects'?
  '3 missions de 10 questions · Anglais, espagnol, maths et physique-chimie mélangés · Réponses écrites et corrections.':
  meta.dailyBankStatus==='three-subjects'?
  '3 missions de 10 questions · Espagnol, maths et physique-chimie mélangés · Rédaction, raisonnement et relecture.':
  mixed?'3 défis par jour · 10 questions chacun · 2 QCM et 8 réponses écrites · une seule validation par défi.':
  '3 défis possibles par jour · 10 questions chacun · une seule validation par défi.'));
 if(meta.today<'2026-11-16'&&meta.dailyBankStatus==='three-subjects')
  content.append(E('p','daily-loup-future','L’anglais et la SVT rejoignent les trois autres matières dès le lundi 16 novembre. Les défis déjà proposés restent inchangés.'));
 if(!mixed&&meta.today>='2026-11-11'&&ids.length)content.append(
  E('p','daily-loup-unavailable','Les nouveaux défis à réponses écrites sont momentanément indisponibles ; les défis classiques restent accessibles.'));
 const scores=E('div','daily-xp-scale');
 for(const [grade,award] of [['9–10/10','+5 XP'],['7–8/10','+4 XP'],['5–6/10','+2 XP'],['2–4/10','+1 XP'],['0–1/10','0 XP']]){
  const row=E('div','daily-xp-rule'+(award.startsWith('−')?' daily-xp-loss':''));
  row.append(E('span','',grade),E('strong','',award));scores.append(row);
 }
 content.append(scores);
 const buttons=E('div','daily-loup-buttons');
 if(ids.length===0){
  buttons.append(E('p','daily-loup-unavailable','Les défis du jour sont accessibles du lundi au vendredi. Les grands défis restent disponibles le week-end.'));
 }else for(const [i,id] of ids.entries()){
  const ex=DATA.exercises.find(x=>x.id===id),done=ex?attemptFor(id):null;
  if(!ex){
   buttons.append(E('p','daily-loup-unavailable','Mission '+(i+1)+' : pas assez de questions disponibles.'));
   continue;
  }
  const label=window.__TIM_PARENT&&ex.questionBank==='mixed-202611-v1'?
    'Mission '+(i+1)+' · Essai Parent (sans XP)':
    done?'Mission '+(i+1)+' · Terminée'+(done.score!==null?' · '+done.score+'/10':'')+' · '+Number(done.xp||0).toLocaleString('fr-FR')+' XP':'Mission '+(i+1)+' · Commencer';
  const b=button(label,()=>openExercise(id),'daily-loup-launch'+(done?' done':''));
  if(window.__TIM_GUEST&&!done){b.title='Consulter les questions sans validation';}
  buttons.append(b);
 }
 content.append(buttons);
 section.append(content);
 return section;
}
function missionCard(kind){
 if(kind==='daily')return null;
 const meta=window.__TIM_CHALLENGES||{},id=kind==='weekly'?meta.weekly:meta.sunday;
 const ex=DATA.exercises.find(x=>x.id===id),sunday=kind==='sunday';
 const legacyIds=sunday?(ex?.legacySundayIds|| (id==='SUNDAY_BILAN_20261115'?['SUNDAY_20261115']:[])):[];
 const legacySundayDone=legacyIds.map(attemptFor).find(Boolean),done=ex&&(attemptFor(ex.id)||legacySundayDone);
 const upgraded=sunday&&(ex?.sundayVersion==='40-20261220-v1'||ex?.questions?.length===40);
 const c=E('section',sunday?'sunday-card game-challenge':'weekly-card game-challenge');
 const head=E('div','challenge-top');
 head.append(E('strong','',sunday?'👑 GRAND DÉFI DU DIMANCHE':'🏆 DÉFI DU SAMEDI'),E('span','challenge-xp-tag',sunday?'JUSQU’À +20 XP':'JUSQU’À +10 XP'));
 c.append(head);
 const body=E('div','challenge-main'),copy=E('div','challenge-main-copy');
 if(!ex||sunday&&!upgraded&&meta.today>='2026-12-20'){copy.append(E('p','challenge-detail',sunday?'Le questionnaire de 40 questions doit être confirmé par le serveur. Actualise le classeur.':'Le grand contrôle nécessite au moins 20 questions issues des cours disponibles.'));}
 else{
  copy.append(E('p','challenge-detail',id==='SUNDAY_BILAN_20261115'?'20 questions : 10 sur les cours de la semaine et 10 révisions depuis septembre. Réponses écrites en plusieurs cadres.':sunday?(upgraded?'40 questions sur les leçons depuis le début de l’année : 10 faciles, 20 intermédiaires, 10 difficiles.':(ex.questions?.length||20)+' questions de révision sur les leçons depuis le début de l’année.'):'20 questions sur les leçons de la semaine et les révisions.'));
  copy.append(E('p','challenge-meta',ex.realLessons.length+' leçon'+(ex.realLessons.length>1?'s':'')+' · '+(sunday?'Depuis septembre':'Contrôle hebdomadaire')));
  copy.append(E('p','challenge-success',upgraded?'🎯 40/40 · note 20/20 : +20 XP':'🎯 20/20 : +'+(sunday?'20':'10')+' XP'));
 }
 body.append(copy);
 const wolfWrap=E('div','challenge-wolf-scene'),artKind=sunday?'sunday':'weekly';
 const img=E('img','challenge-wolf challenge-wolf-'+artKind);
 img.src='./assets/loup-'+artKind+(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'-statique.webp':'-anime.webp');
 const previousArt=img.src;
 if(!sunday)window.TIM_ANIMATIONS?.setCardImage?.(img,'saturday',previousArt);
 else window.TIM_ANIMATIONS?.setCardImage?.(img,'sundayCard',previousArt);
 img.alt=sunday?'Loup animé au casque dans son bureau pour le défi du dimanche':'Loup victorieux avec une coupe';img.loading='lazy';img.width=sunday?356:126;img.height=sunday?358:100;
 wolfWrap.append(img);body.append(wolfWrap);c.append(body);
 const dow=new Date((meta.today||'2026-11-08')+'T12:00:00Z').getUTCDay();
 // Vacances scolaires zone C : défis du samedi et du dimanche ouverts tous les
 // jours (même règle que le serveur, functions/missions-v18.mjs).
 const holiday=(meta.today>='2026-12-19'&&meta.today<='2027-01-03');
 const open=holiday||(sunday?dow===0:dow===6);
 const actions=E('div','challenge-card-actions');
 if(holiday&&ex)actions.append(badge('Vacances : défi ouvert tous les jours'));
 if(!ex)actions.append(badge('À venir'));
 else if(sunday&&!upgraded&&meta.today>='2026-12-20'&&!done)actions.append(badge('Nouveau défi en attente de confirmation'));
 else if(window.__TIM_PARENT&&!window.__TIM_GUEST)actions.append(button('Essai Parent (sans XP)',()=>openExercise(ex.id,{skipOpening:true}),'mission-launch'));
 else if(done&&legacySundayDone){actions.append(badge('✓ Défi du dimanche déjà validé · copie conservée','green'));if(exerciseBy(legacySundayDone.id))actions.append(button('Voir ma copie d’origine',()=>openExercise(legacySundayDone.id,{skipOpening:true}),'small-cta'));}
 else if(done)actions.append(badge('✓ Déjà validé · '+(done.score===null?'correction en attente':(done.total===40?Number(done.score/2).toLocaleString('fr-FR')+'/20':done.score+'/'+done.total)),'green'),button('Voir ma validation',()=>openExercise(ex.id),'small-cta'));
 else if(sunday&&!upgraded&&meta.today>='2026-12-20')actions.append(badge('Nouveau défi en attente de confirmation'));
 else if(window.__TIM_GUEST){if(!open)actions.append(badge(sunday?'Validation le dimanche':'Validation le samedi'));actions.append(button('Consulter les questions',()=>openExercise(ex.id),'mission-launch'));}
 else if(!open)actions.append(badge(sunday?'Disponible dimanche':'Disponible samedi'));
 else{actions.append(button(window.__TIM_PARENT?(ex?.questionBank==='mixed-202611-v1'?'Essai Parent (sans XP)':'Prévisualiser le défi'):'LANCER LE DÉFI',async()=>{if(!sunday)await window.TIM_ANIMATIONS?.play?.('saturday');openExercise(ex.id);},'mission-launch'));}
 c.append(actions);
 if(upgraded&&Array.isArray(meta.sundayArchive)&&meta.sundayArchive.length){
  const archive=E('details','panel'),summary=E('summary','','Tous les défis du dimanche · '+meta.sundayArchive.length+' dates');
  archive.append(summary,E('p','small',window.__TIM_PARENT?'Essais Parent sur les questionnaires de 40 questions, sans modifier les copies de Tim.':'Les dimanches passés sont consultables ; la validation officielle reste réservée au dimanche concerné.'));
  for(const aid of [...meta.sundayArchive].sort().reverse()){
   const stamp=aid.slice(9),period=stamp.slice(0,4)+'-'+stamp.slice(4,6)+'-'+stamp.slice(6,8),historical=period!==meta.today;
   const b=button(period.split('-').reverse().join('/')+' · 40 questions'+(window.__TIM_PARENT?' · Essai Parent':historical?' · Consultation':''),async()=>{
    b.disabled=true;
    try{
     if(!exerciseBy(aid)){
      const mission=window.__TIM_GUEST?
       (await (await fetch('/api/tim',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify({action:'guestSunday40Mission',payload:{id:aid}})})).json()).data?.exercise:
       await window.__TIM_BRIDGE?.getSunday40Mission(aid);
      if(!mission||mission.id!==aid||mission.sundayVersion!=='40-20261220-v1'||mission.questions?.length!==40||
         mission.questions.some(q=>['right','why','also','answer','parts'].some(k=>Object.hasOwn(q,k))))throw Error('Questionnaire non confirmé.');
      DATA.exercises.push(mission);
     }
     openExercise(aid,{skipOpening:historical});
    }catch(error){archive.append(E('p','small','Chargement du défi impossible. Réessaie.'));}
    finally{b.disabled=false;}
   },'small-cta');archive.append(b);
  }
  c.append(archive);
 }
 return c;
}

function englishHomeExercises(){
 const area=E('section','panel english-home-quick');
 area.style.cssText='margin:15px 0;padding:15px;border:1px solid #5a97af;border-radius:15px;background:#182d46';
 area.append(E('h3','','🇬🇧 Anglais — exercices de révision'));
 area.append(E('p','','11 exercices interactifs, dont des entraînements sur le prétérit, la musique et le suffixe -ness.'));
 const openAll=()=>{exerciseSubject='Anglais';exerciseGroup='';exerciseMode='';page('exercices');};
 area.append(button('Ouvrir les 11 exercices d’anglais',openAll,'plain'));
 area.append(button('Prétérit simple et BE-ING · 10 questions',()=>openEnglishTrainingFromExercises('ENQ_L07_01','EN_BIS07','Prétérit simple et prétérit BE-ING'),'plain'));
 return area;
}

function svtHomeExercises(){
 const area=E('section','panel svt-home-quick');
 area.style.cssText='margin:14px 0;padding:14px;border:1px solid #529f91;border-radius:14px;background:#183f48';
 area.append(E('h3','','🌱 SVT — Leçons et exercices'));
 area.append(E('p','','7 leçons illustrées · 14 exercices de dix questions · cours ENT de Mme Vidon.'));
 area.append(button('Ouvrir les 14 exercices SVT',()=>{exerciseSubject='SVT';exerciseGroup='';exerciseMode='';page('exercices');},'plain'));
 area.append(button('Phagocytose · questionnaire de 10 questions',()=>openSvtTrainingFromExercises('SVQ_L07_01','SVT_BIS07','Phagocytose'),'plain'));
 return area;
}
function hgHomeExercises(){
 const area=E('section','panel hg-home-quick');
 area.style.cssText='margin:14px 0;padding:14px;border:1px solid #529f91;border-radius:14px;background:#183f48';
 area.append(E('h3','','🌍 Histoire-géographie — Leçons et exercices'));
 area.append(E('p','','8 leçons illustrées · 16 exercices de dix questions · cours ENT de Mme Baudoux.'));
 area.append(button('Ouvrir les '+((window.TIM_HG_PACK?.bis?.length||0)*2)+' exercices Histoire-géographie',()=>{exerciseSubject='Histoire-géographie';exerciseGroup='';exerciseMode='';page('exercices');},'plain'));
 area.append(button('Institutions européennes · questionnaire de 10 questions',()=>openHgTrainingFromExercises('HGQ_L08_01','HG_BIS08','Institutions européennes'),'plain'));
 return area;
}
function frHomeExercises(){
 const area=E('section','panel fr-home-quick');
 area.style.cssText='margin:14px 0;padding:14px;border:1px solid #529f91;border-radius:14px;background:#183f48';
 area.append(E('h3','','📖 Français — Leçons et exercices'));
 area.append(E('p','',(window.TIM_FR_PACK?.bis?.length||0)+' leçons illustrées · '+catalogExerciseCount('Français')+' exercices de dix questions · cours ENT de M. Lunel et M. Simiez.'));
 area.append(button('Ouvrir les '+catalogExerciseCount('Français')+' exercices de français',()=>{exerciseSubject='Français';exerciseGroup='';exerciseMode='';page('exercices');},'plain'));
 area.append(button('Accord du participe passé · questionnaire de 10 questions',()=>openFrTrainingFromExercises('FRQ_L07_01','FR_BIS07','Accord du participe passé'),'plain'));
 return area;
}
function makeSoundSettings(){const zone=E('div','sound-settings');zone.append(E('span','','🔊 Bruit des touches : '));
 const selector=E('select');selector.setAttribute('aria-label','Son des boutons');for(const [value,name] of [['bulle','Bulle · pop'],['arcade','Tir arcade · pew'],['muet','Sans bruit']])selector.add(new Option(name,value));selector.value=window.TIM_SOUND?.mode||'bulle';selector.addEventListener('change',()=>window.TIM_SOUND?.setMode(selector.value));zone.append(selector);return zone;
}
function renderProchaines(){
 const root=document.getElementById('prochaines-content');
 if(!root)return;
 window.TIM_NEXT_MISSIONS?.render(root,{
  data:DATA,attempts:attempts(),
  openBonus:id=>{page('exercices');openExercise(id);},
  openSubject:subject=>{page('matieres');renderMatiere(subject);}
 });
}
function renderHome(){
 const root=clear(document.getElementById('home-content'));refreshXPHeader();
 const student=!window.__TIM_PARENT;
 root.classList.toggle('tim-home-dashboard',student);
 if(student)root.append(makeXPPanel());
 const hero=E('section','mission-hero');
 const copy=E('div','mission-copy');copy.append(E('div','shout','RÉVISIONS DES DEVOIRS'),E('h1','','MES DEVOIRS EN BONUS'),E('p','','Des exercices préparés ensemble pour réviser les devoirs. Note, correction et XP selon le barème de chaque exercice.'));
 copy.append(button('Ouvrir mes exercices bonus →',()=>{exerciseSubject='';exerciseGroup='';exerciseMode='homework-bonus';page('exercices');},'lobo-go'));hero.append(copy);const wolf=E('img','mission-wolf');wolf.src='./assets/loup-accueil.webp';wolf.alt='Le loup jongleur du classeur';hero.append(wolf);// Défis quotidiens rétablis avec les images originales du parent.
 // Tim voit d'abord les devoirs à venir, puis les Bonus devoirs.
 // Ne modifie ni les défis, ni les règles de correction, ni les XP.
 window.TIM_NEXT_MISSIONS?.renderTomorrow(root,{data:DATA,attempts:attempts(),openBonus:id=>{page('exercices');openExercise(id);},openSubject:subject=>{page('matieres');renderMatiere(subject);},openAll:()=>page('prochaines')});
 if(student){
  const card=E('section','tim-home-large-mission tim-home-homework');
  card.append(E('h2','tim-home-large-title','MES DEVOIRS EN BONUS'));
  const scene=E('div','tim-home-large-scene'),art=E('img','tim-home-large-art');
  art.src='./assets/loup-accueil.webp';
  if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
   art.onerror=()=>{art.onerror=null;art.src='./assets/loup-accueil.webp';};
   art.src='./assets/loup-intro.gif';
  }
  art.alt='Le loup jongleur avec les livres du classeur';art.width=425;art.height=437;art.loading='lazy';
  scene.append(art);
  const content=E('div','tim-home-mission-copy');
  content.append(E('p','','Révise tes devoirs · jusqu’à +1 XP par exercice'),button('Ouvrir mes exercices bonus →',()=>{exerciseSubject='';exerciseGroup='';exerciseMode='homework-bonus';page('exercices');},'lobo-go'));
  card.append(scene,content);root.append(card);
 }else root.append(hero);
 if(window.__TIM_READONLY_FALLBACK)
  root.append(notice('Accès provisoire : le serveur des cours est indisponible. Les leçons et les défis sont consultables, mais la validation des réponses et les XP sont suspendus sur cet appareil. Actualise la page pour rétablir le compte complet.'));
 else if(window.__TIM_ADDONS_INCOMPLETE)
  root.append(notice('Certaines fiches complémentaires n’ont pas pu être chargées. Les cours principaux et les défis restent accessibles. Actualise le classeur pour retrouver toutes les fiches.'));
 if(student){
  root.append(dailyMissionPanel(),missionCard('weekly'),missionCard('sunday'));
  const bonus=bonusStatus();
  const freeBonus=E('section','bonus-spotlight home-bonus');
  freeBonus.setAttribute('aria-label','Défis bonus libres');
  const head=E('div','bonus-spotlight-head');
  head.append(E('h2','bonus-spotlight-heading','DÉFIS BONUS LIBRES'),E('span','bonus-count',bonus.chosen.length+' exercices'));
  const scene=E('div','bonus-home-scene'),wolf=E('img','bonus-home-wolf');
  wolf.src='./assets/animations/Tim_Defi_Bonus_5XP_Fluide.gif';
  wolf.onerror=()=>{wolf.onerror=null;wolf.src='./assets/animations/Tim_Defi_Bonus_5XP.gif';};
  wolf.alt='Loup animé avec casque, assis devant une fenêtre';wolf.loading='lazy';wolf.width=307;wolf.height=309;
  scene.append(wolf);
  freeBonus.append(head,scene,E('p','bonus-lead','Jusqu’à +1 XP par exercice · plafond bonus et défis passés +5 XP par jour'),button('Choisir un bonus →',()=>{bonusCatalogSubject='';exerciseSubject='';exerciseGroup='';exerciseMode='bonus-mission';page('exercices');},'lobo-go'));
  root.append(freeBonus,makeRewardsTile(),makeSoundSettings());
 }else root.append(dailyMissionPanel(),...(window.__TIM_GUEST?[]:[makeXPPanel()]),makeRewardsTile(),makeSoundSettings(),missionCard('weekly'),missionCard('sunday'));
 root.append(E('h2','home-section-title','Que veux-tu travailler ?'));
 const cards=E('div','home-grid');
 for(const o of [{name:'Matières',sub:'Cours classés par matière',icon:'▦',cls:'cours',dest:'matieres'},
  {name:'Exercices',sub:'Matière, thème, puis quiz',icon:'✓',cls:'exos',dest:'exercices'},
  {name:'Outils',sub:'Dictionnaires et recherche',icon:'⌕',cls:'words',dest:'dico'},
  {name:'Mes erreurs',sub:window.__TIM_GUEST?'Espace personnel non accessible':'Corrections et progrès',icon:'◎',cls:'errors',dest:'difficultes'}]){
  const b=E('button','home-card '+o.cls);b.type='button';b.append(E('span','icon-bubble',o.icon),E('span','corner','›'));const t=E('div');t.append(E('strong','',o.name),E('small','',o.sub));b.append(t);b.addEventListener('click',()=>{if(o.dest==='exercices'){exerciseSubject='';exerciseGroup='';exerciseMode='';}page(o.dest);});cards.append(b);
 }root.append(cards);
 root.append(E('p','home-mini-note',window.__TIM_GUEST?'Visite publique : cours et questions consultables, aucune réponse enregistrée.':'Débloque tes missions et suis ta progression. Consulte « Mes récompenses » pour connaître les règles.'));
 if(window.__TIM_PARENT)root.append(button('Voir les résultats et les réglages parent',()=>page('parent'),'plain'));
}
function setMatieresSelectionHeader(show){
 // Le titre « Mes matières » et sa consigne sont utiles au choix des matières,
 // mais redondants après l'ouverture d'une matière (dont Espagnol).
 const heading=document.querySelector('#matieres > .pagehead');
 if(heading)heading.style.display=show?'':'none';
}
function renderMatieres(){
 window.TIM_LESSON_FOCUS?.reset();document.getElementById('matieres-content')?.classList.remove('tim-math-detail');
 setMatieresSelectionHeader(true);
 const root=clear(document.getElementById('matieres-content'));refreshXPHeader();
 root.append(E('p','intro',window.__TIM_GUEST?'Aperçu public. Les contenus privés nécessitent une connexion.':'Retrouve les cours, les chapitres et les exercices de chaque matière.')); 
 const wrap=E('div','matter-grid');
 const icons=['🇪🇸','∑','⚗','EN','📖','🌍','⚖','🌱','⚙'];
 for(let i=0;i<SCHOOL_SUBJECTS.length;i++){
  const name=SCHOOL_SUBJECTS[i],n=name==='Espagnol'&&window.TIM_SPANISH_ENT_EXACT?.lessonCount?window.TIM_SPANISH_ENT_EXACT.lessonCount():name==='Espagnol'?(DATA.metadata?.spanishEnt?.lessons?.length||0):name==='SVT'?(window.TIM_SVT_PACK?.lessons?.length||0):name==='Histoire-géographie'?(window.TIM_HG_PACK?.lessons?.length||0):name==='EMC'?(window.TIM_HG_PACK?.lessons||[]).filter(x=>/\(EMC\)/.test(x.chapter||'')).length:name==='Français'?(window.TIM_FR_PACK?.lessons?.length||0):name==='Anglais'?((window.TIM_ANGLAIS_PACK?.lessons||[]).filter(x=>String(x.id||'').startsWith('EN_ENT_')).length||DATA.lessons.filter(x=>(x.subject||'Espagnol')===name).length):DATA.lessons.filter(x=>(x.subject||'Espagnol')===name).length,ex=catalogExerciseCount(name);
  const b=E('button','matter-card'+(name==='Espagnol'?' matter-espanol':''));b.type='button';b.append(E('span','ico',name==='Anglais'?'🇬🇧':name==='SVT'?'🌱':name==='Histoire-géographie'?'🌍':name==='Français'?'📖':icons[i]||'▤'),E('strong','',name),E('small','',(name==='Mathématiques'?n+' séances et fiches':name==='Physique-chimie'?n+' cours et leçons (séances ENT + BIS)':n+' leçon(s)')+' · '+ex+' exercice(s)'+(name==='Espagnol'&&spanishLessonTrainingCount()?' du catalogue · '+spanishLessonTrainingCount()+' entraînements de leçons':'')+(!n?' · Cours ENT à ajouter':'') ));
  if(n||(name==='Espagnol'&&window.__TIM_PARENT&&window.TIM_SPANISH_ENT_EXACT))b.addEventListener('click',()=>renderMatiere(name));else{b.title='Les vrais cours de Tim ne sont pas encore ajoutés';b.disabled=true;b.style.opacity='.55';}
  wrap.append(b);
 }root.append(wrap);
 if(SCHOOL_SUBJECTS.some(s=>!DATA.lessons.some(l=>(l.subject||'Espagnol')===s)))root.append(E('div','note','Les autres matières ne seront remplies qu’à partir des documents réels de Tim (ENT, cahiers et devoirs). Aucun cours ne sera inventé.'));
}
// Contenus fraîchement importés depuis les lots ENT : visibles dans chacune
// des sept matières, sans écraser les parcours pédagogiques déjà validés.
/* Unité pédagogique importée : mêmes matière et ID ENT, jamais simple proximité de titre.
 * Aucun changement de contenu stocké, d'identifiant d'exercice ou d'historique. */
function timEntGroups(rows){
 const map=new Map();
 for(const l of rows){
  if(l.timEntBatch!==true||l.replacesId)continue;
  const key=JSON.stringify([subjectOf(l),String(l.entId||l.id)]);
  if(!map.has(key))map.set(key,{key,subject:subjectOf(l),rows:[]});
  map.get(key).rows.push(l);
 }
 return [...map.values()].map(g=>{
  const ent=g.rows.find(l=>l.kind==='ent'),bis=g.rows.find(isBisLesson);
  const first=ent||bis||g.rows[0];
  return {...g,ent,bis,first,chapter:first.chapter||chapterOf(first),
   title:String(first.title||'Séance ENT').replace(/^(?:Cours ENT|Leçon BIS|Trace ENT|Devoir ENT)\s*[—–:-]\s*/i,''),
   date:first.date||bis?.date||''};
 }).sort((a,b)=>b.date.localeCompare(a.date)||a.key.localeCompare(b.key));
}
function timEntDocumentLinks(group,all,legacy=[]){
 const result=new Map();
 const own=group.rows;
 const needed=new Set(own.flatMap(l=>l.relatedSourceAttachmentEntIds||[]).map(String));
 // Une révision conserve l'identifiant canonique dans le catalogue, mais
 // l'import stocke ses originaux sous l'identifiant physique de la révision.
 // Lire les deux références dans les seuls espaces privés, sans déplacer
 // ni réécrire les documents ou les résultats. Les SHA éliminent les doublons.
 const targetsFor=l=>{
  const revision=String(l.revisionId||'');
  return !window.__TIM_GUEST&&revision!==l.id&&/^[A-Za-z][A-Za-z0-9_-]{1,35}$/.test(revision)
   ?[revision,l.id]:[l.id];
 };
 for(const l of own){
  if(l.kind==='ent'||(l.attachmentsEntIds||[]).length)
   for(const target of targetsFor(l))result.set(target,{target,all:true,ids:new Set(),legacy:[]});
 }
 for(const l of all){
  if(subjectOf(l)!==group.subject||own.some(x=>x.id===l.id)||l.kind!=='ent')continue;
  const ids=(l.attachmentsEntIds||[]).map(String).filter(id=>needed.has(id));
  if(ids.length)for(const target of targetsFor(l)){
   if(!result.has(target))result.set(target,{target,all:false,ids:new Set(ids),legacy:[]});
  }
 }
 for(const spec of legacy){
  if(!needed.has(String(spec.id)))continue;
  // Les références historiques proviennent du registre d'import déjà présent.
  // N'autoriser que la correspondance exacte de matière et de pièce.
  if(group.subject!=='Espagnol'&&spec.target==='ENTESP_2026')continue;
  const target=String(spec.target);
  if(!result.has(target))result.set(target,{target,all:false,ids:new Set(),legacy:[]});
  const entry=result.get(target);entry.ids.add(String(spec.id));entry.legacy.push(spec);
 }
 return [...result.values()];
}
function timEntMatchesFile(entry,file){
 if(entry.all)return true;
 const name=String(file.fileName||'');
 return [...entry.ids].some(id=>{
  const token=id.replace('~','_');
  return name.startsWith(token+'_')||name.startsWith(id+'_');
 })||entry.legacy.some(spec=>Boolean(spec.sha&&file.sha256===spec.sha));
}
function renderTimEntGroupCards(root,groups){
 const chapters=new Map();
 for(const g of groups){if(!chapters.has(g.chapter))chapters.set(g.chapter,[]);chapters.get(g.chapter).push(g);}
 for(const [chapter,items] of chapters){
  const section=E('details','chapter-section');section.append(E('summary','',chapter+' · '+items.length+' entrée(s)'));
  const content=E('div','chapter-body');
  for(const g of items)content.append(cardAction(g.title,(g.first.sourceKind==='homework'?'Devoir ENT':'Séance ENT')+' · '+(g.date||'Date non précisée'),g.bis?'Cours, BIS, aide et entraînement réunis':'Trace ou consigne originale',()=>openLesson(g.first.id)));
  section.append(content);root.append(section);
 }
}

// Aides génériques créées pour réviser : aucune transcription de document privé.
// Les contenus existants restent inchangés ; les méthodes spécialisées ne remplacent
// que les trois étapes passe-partout du lot ENT.
function timEntStudyGuide(lesson){
 const title=String(lesson.title||'').toLowerCase(),subject=lesson.subject;
 const rules=[
 ['Espagnol',/interrogat|chica popular|plickers/,[
  'Repère ce que la question demande : un lieu (dónde), une personne (quién), une manière (cómo) ou une chose (qué).',
  'Écris le mot interrogatif avec son accent et encadre la question par ¿ et ?.',
  'Distingue tú, pronom sujet, de tu, déterminant possessif placé devant un nom.',
  'Pour « et », utilise y, sauf devant le son i où l’on emploie e.'],[['¿Dónde vives?','Où habites-tu ?'],['¿Cómo te llamas?','Comment t’appelles-tu ?'],['Tú tienes tu libro.','Tu as ton livre.']]],
 ['Espagnol',/verbes irréguliers/,[
  'Repère le sujet : yo, tú, él/ella, nosotros, vosotros, ellos/ellas.',
  'Classe les verbes par irrégularité : par exemple conozco, salgo et pongo à la première personne ; juego, pido et vengo avec changement de radical selon la personne.',
  'Vérifie les six formes dans le tableau, notamment oímos, oís et les terminaisons de vosotros.',
  'Cache le tableau, écris les formes demandées puis corrige-les.'],[['Yo conozco.','Je connais.'],['Yo salgo.','Je sors.'],['Yo pido.','Je demande.'],['Nosotros pedimos.','Nous demandons.']]],
 ['Mathématiques',/réciproque.*thalès/,[
  'Repère le sommet commun et les alignements ; vérifie que les points sont dans le même ordre.',
  'Écris les rapports de côtés correspondants : AM/AB et AN/AC.',
  'Calcule les deux rapports séparément, puis compare-les. Par exemple 3/6 = 4/8 = 1/2.',
  'Si les conditions sont vérifiées, cite la réciproque du théorème de Thalès et conclus que les droites sont parallèles.']],
 ['Mathématiques',/équation/,[
  'Choisis une inconnue et indique ce qu’elle représente, avec son unité.',
  'Traduis les données par une égalité puis effectue la même opération dans les deux membres.',
  'Exemple : 2x + 5 = 17, donc 2x = 12, puis x = 6. Vérifie par substitution.',
  'Termine par une phrase qui répond au problème.']],
 ['Mathématiques',/agrandissement|triangles semblables/,[
  'Repère la figure de départ, la figure image et les côtés correspondants.',
  'Calcule le coefficient k = longueur image / longueur initiale. Exemple : 15/5 = 3.',
  'Les longueurs sont multipliées par k, les aires par k² et les volumes par k³ ; les angles sont conservés.',
  'Vérifie les rapports des côtés correspondants avant de conclure.']],
 ['Physique-chimie',/acidité|équations de réaction/,[
  'Sur l’échelle usuelle du pH à température ambiante : moins de 7 est acide, 7 est neutre, plus de 7 est basique.',
  'Compte les atomes de chaque élément à gauche et à droite de l’équation.',
  'Pour H₂ + O₂ → H₂O, place 2 devant H₂O puis 2 devant H₂.',
  'Vérifie les 4 H et 2 O de chaque côté ; ne change jamais les indices des formules.']],
 ['Anglais',/protest songs/,[
  'Identifie title (titre), artist (artiste) et issue (problème).',
  'Repère le message de la chanson dans le support disponible ; ne reconstitue pas un exposé absent.',
  'Entraîne-toi à former une phrase : This song is about… puis The artist wants to…',
  'Relis : sujet, verbe, complément, puis vérifie le sens.'],[['This song is about peace.','Cette chanson parle de paix.'],['The artist wants to raise awareness.','L’artiste veut sensibiliser.']]],
 ['Anglais',/reggae|rastafar/,[
  'Distingue un genre musical et un mouvement culturel ou religieux.',
  'Lis les mots dans une phrase avant de choisir leur traduction.',
  'Note le mot, son sens et un exemple court ; écoute la prononciation.',
  'Appuie les informations historiques sur le support réellement disponible.'],[['Where did it originate?','D’où vient-il ?'],['What does this word mean?','Que signifie ce mot ?'],['The group talks about reggae.','Le groupe parle du reggae.']]],
 ['Anglais',/rap.*(?:lexique|phonétique|origine)/,[
  'Repère le vocabulaire : rhyme (rime), rhythm (rythme), origins (origines).',
  'Écoute chaque mot puis répète-le à voix haute.',
  'Compare night et light : leur fin se prononce de la même façon.',
  'Écris une phrase en anglais et vérifie son sens en français.'],[['rhyme','rime'],['rhythm','rythme'],['night','nuit'],['light','lumière'],['Rap is a genre of music.','Le rap est un genre musical.']]],
 ['Histoire-géographie',/front populaire.*matignon/,[
  'Situe la victoire électorale de 1936 dans le contexte de crise.',
  'Explique pourquoi les ouvriers font grève et occupent des usines.',
  'Distingue les accords de Matignon des lois sociales de 1936 (congés payés et semaine de 40 heures).',
  'Rédige une réponse qui relie contexte, événement et conséquence.']],
 ['Français',/kafka/,[
  'Distingue le narrateur, celui qui raconte, du personnage.',
  'Repère les pronoms et noms dans le texte.',
  'Demande qui perçoit ou pense : un narrateur extérieur peut suivre le point de vue d’un personnage.',
  'Justifie ton interprétation par un indice du texte disponible, sans inventer de citation.']],
 ['Français',/plus-que-parfait/,[
  'Repère deux actions passées et détermine laquelle se déroule en premier.',
  'Forme le plus-que-parfait avec avoir ou être à l’imparfait suivi du participe passé.',
  'Exemple : Elle était partie avant son arrivée. Avec être, le participe s’accorde avec le sujet.',
  'Souligne auxiliaire et participe puis explique l’antériorité.']],
 ['Français',/phrase complexe/,[
  'Souligne les verbes conjugués et délimite les propositions.',
  'Repère leur lien : ponctuation, coordination ou subordination.',
  'Exemple : Je rentre parce qu’il pleut. Je rentre est la principale ; parce qu’il pleut est la subordonnée.',
  'Pour analyser le récit, distingue aussi celui qui raconte de celui qui perçoit.']]
 ];
 const rule=rules.find(r=>r[0]===subject&&r[1].test(title));
 const original=lesson.help||{};
 const generic=(original.steps||[]).some(s=>/repérer la notion indiquée dans l.objectif/i.test(s));
 return {steps:generic&&rule?rule[2]:(original.steps||[]),
  phrases:(lesson.audioPhrases||[]).length?lesson.audioPhrases:(rule?.[3]||[]).map(([text,fr])=>({text,fr}))};
}
function timLessonAudio(text,lang='fr-FR',rate=.9,status){
 const say=message=>{if(status)status.textContent=message;};
 if(!String(text||'').trim())return say('Aucun texte à lire.');
 const synth=window.speechSynthesis,Utterance=window.SpeechSynthesisUtterance;
 if(!synth||!Utterance)return say('La lecture vocale est indisponible sur cet appareil.');
 // Ne jamais transmettre le texte privé à un service vocal distant.
 const voices=(synth.getVoices()||[]).filter(v=>v.localService===true);
 const compatible=voices.find(v=>String(v.lang).replace('_','-').toLowerCase()===lang.toLowerCase())||
  voices.find(v=>String(v.lang).toLowerCase().startsWith(lang.slice(0,2).toLowerCase()));
 if(!compatible)return say('Voix locale indisponible. Active ou télécharge la voix '+lang+' dans les paramètres de synthèse vocale du téléphone, puis réessaie.');
 try{
  synth.cancel();const u=new Utterance(String(text));u.lang=lang;u.voice=compatible;u.rate=rate;
  u.onend=()=>say('Lecture terminée.');u.onerror=()=>say('Lecture interrompue ou voix indisponible.');
  say('Lecture en cours…');synth.speak(u);
 }catch{say('La lecture vocale n’a pas pu démarrer.');}
}
function timLessonAudioPanel(text,language='fr-FR',phrases=[]){
 const group=E('section','panel tim-lesson-audio');
 group.append(E('h3','','🔊 Écouter la leçon'),E('p','small','Lecture à la demande, à vitesse normale ou lente. En mathématiques et sciences, garde les formules et schémas sous les yeux.'));
 const status=E('p','small','');status.setAttribute('role','status');
 const actions=E('div','btnrow');
 actions.append(button('Écouter',()=>timLessonAudio(text,language,.9,status),'plain'),
 button('Écouter lentement',()=>timLessonAudio(text,language,.68,status),'plain'),
 button('Arrêter',()=>{window.speechSynthesis?.cancel();status.textContent='Lecture arrêtée.';},'plain'));
 group.append(actions,status);
 for(const p of phrases){
  if(!p.text||!p.fr)continue;
  const row=E('div','language-audio-row');
  row.append(E('strong','',p.text),E('p','small','Traduction : '+p.fr));
  const b=E('div','btnrow');
  b.append(button('Prononcer',()=>timLessonAudio(p.text,p.lang||'fr-FR',.86,status),'plain'),
   button('Prononcer lentement',()=>timLessonAudio(p.text,p.lang||'fr-FR',.65,status),'plain'));
  row.append(b);group.append(row);
 }
 return group;
}
function timLessonText(blocks){
 return (blocks||[]).filter(b=>b.kind==='note'||b.kind==='bullets').filter(b=>!/^limite des sources/i.test(b.h||''))
  .map(b=>[b.h,b.body,...(b.items||[])].filter(Boolean).join('. ')).join('. ').slice(0,12000);
}


// Petits ateliers de rédaction distincts des exercices notés : pas de tentative,
// pas d'XP, pas de stockage. La solution reste fermée avant la demande de Tim.
function timEntWritingActivity(lesson){
 const title=String(lesson.title||'').toLowerCase();
 const rows=[
 [/chica popular/, 'Complète puis traduis : ¿___ vives? — Vivo en Lyon. Écris ensuite une question pour demander le prénom.', '¿Dónde vives? — J’habite à Lyon. ¿Cómo te llamas? Les interrogatifs prennent un accent.'],
 [/verbes irréguliers/, 'Conjugue venir et pedir au présent à yo, tú et nosotros.', 'Vengo, vienes, venimos ; pido, pides, pedimos. Le radical change selon la personne.'],
 [/réciproque.*thalès/, 'A, M, B et A, N, C sont alignés dans cet ordre. AM = 2 cm, AB = 5 cm, AN = 6 cm, AC = 15 cm. Les droites (MN) et (BC) sont-elles parallèles ? Justifie.', 'AM/AB = 2/5 ; AN/AC = 6/15 = 2/5. Les points sont alignés dans le même ordre. D’après la réciproque du théorème de Thalès, (MN) et (BC) sont parallèles.'],
 [/mise en équation/, 'Deux cahiers identiques et un stylo à 3 € coûtent ensemble 11 €. Détermine le prix d’un cahier en rédigeant les étapes.', 'Soit x le prix d’un cahier en euros. 2x + 3 = 11, donc 2x = 8 et x = 4. Vérification : 2 × 4 + 3 = 11. Un cahier coûte 4 €.'],
 [/agrandissement|triangles semblables/, 'Une figure d’aire 12 cm² est agrandie avec k = 3. Un côté mesure initialement 4 cm. Calcule sa nouvelle longueur et la nouvelle aire.', 'Longueur : 4 × 3 = 12 cm. Aire : 12 × 3² = 108 cm². Les longueurs sont multipliées par k et les aires par k².'],
 [/acidité|équations de réaction/, 'Une solution a un pH de 4. Classe-la. Équilibre ensuite H₂ + O₂ → H₂O et explique comment vérifier ton équation.', 'pH 4 : acide. 2 H₂ + O₂ → 2 H₂O. Il y a 4 atomes H et 2 atomes O de chaque côté. Les indices restent inchangés.'],
 [/protest songs/, 'Écris en anglais deux phrases sur une chanson fictive qui défend la paix : indique le sujet et le message.', 'Exemple : This song is about peace. The artist wants to raise awareness of violence. Sujet + verbe + complément.'],
 [/reggae|rastafar/, 'Traduis : « Que signifie ce mot ? » puis écris une question sur l’origine d’un mouvement.', 'What does this word mean? Where did the movement originate? Après did, le verbe est à sa base.'],
 [/rap.*(?:lexique|phonétique|origine)/, 'Traduis rhyme et rhythm. Trouve deux mots anglais qui riment et écris une phrase avec music.', 'Rhyme = rime ; rhythm = rythme. Exemple : night/light. I listen to music.'],
 [/front populaire.*matignon/, 'Explique en trois phrases le lien entre les élections de 1936, les grèves et les réformes sociales.', 'Le Front populaire gagne les élections de 1936 dans un contexte de crise. Les grèves et occupations d’usines entraînent des négociations entre syndicats et patronat. Les accords de Matignon et les lois sociales de 1936 améliorent les conditions de travail.'],
 [/kafka/, 'Dans cet exemple fictif : « Gregor ouvrit les yeux. Il se demanda ce qui lui arrivait. » Le narrateur participe-t-il à l’histoire ? Quel personnage perçoit la situation ?', 'Le narrateur raconte à la troisième personne et ne participe pas à l’histoire. On connaît la pensée de Gregor : la scène est présentée selon son point de vue.'],
 [/plus-que-parfait/, 'Réunis ces deux actions en une phrase au plus-que-parfait : elle termine son travail ; il arrive ensuite.', 'Elle avait terminé son travail avant son arrivée. Avait = auxiliaire avoir à l’imparfait ; terminé = participe passé.'],
 [/phrase complexe/, 'Dans « Je reste parce qu’il pleut », relève les verbes conjugués et les propositions. Indique leur lien.', 'Verbes : reste, pleut. Principale : Je reste. Subordonnée : parce qu’il pleut. Le lien est la subordination.'],
 [/argumenter par/, 'Dans « Il faut réduire les déchets car ils polluent les rivières », indique le thème, la thèse et l’argument en trois phrases.', 'Thème : la réduction des déchets. Thèse : il faut réduire les déchets. Argument : ils polluent les rivières.'],
 [/mesures antisémites/, 'Classe chronologiquement les lois de Nuremberg, la Nuit de cristal et le boycott antisémite de 1933. Explique ce que montre cette progression.', '1933 : boycott antisémite ; 1935 : lois de Nuremberg ; 1938 : Nuit de cristal. La mise à l’écart et les persécutions s’aggravent dans l’Allemagne nazie.']
 ];
 const entry=rows.find(r=>r[0].test(title));
 return entry?{question:entry[1],solution:entry[2]}:null;
}
function timEntWritingPanel(lesson){
 const task=timEntWritingActivity(lesson);if(!task)return null;
 const panel=E('section','panel tim-writing-workshop');
 panel.append(E('h3','','À toi de rédiger'),E('p','small','Atelier libre, sans note ni XP. Écris d’abord ta réponse, puis compare-la au modèle. Rien n’est enregistré.'));
 panel.append(E('p','',task.question));
 if(window.__TIM_GUEST){panel.append(E('p','small','Consultation sans validation ni corrigé.'));return panel;}
 const input=E('textarea','answer wide');input.rows=4;input.placeholder='Écris ta démarche ou ta phrase-réponse…';input.setAttribute('aria-label','Réponse libre non notée');panel.append(input);
 const details=E('details','');details.append(E('summary','','Comparer avec le corrigé expliqué'),E('p','v16-prewrap',task.solution));panel.append(details);
 return panel;
}
function timEntReactionDiagram(){
 const box=E('section','panel tim-reaction-diagram');
 box.append(E('h3','','Schéma — conservation des atomes'));
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 const add=(tag,attrs,value)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(value!==undefined)el.textContent=value;svg.append(el);return el;};
 svg.setAttribute('viewBox','0 0 340 176');svg.setAttribute('role','img');svg.setAttribute('aria-label','Deux molécules H₂ et une O₂ donnent deux molécules H₂O : 4 H et 2 O de chaque côté.');svg.style.cssText='display:block;width:100%;max-width:540px;height:auto;margin:auto;background:white;border-radius:8px';
 const line=(x1,y1,x2,y2)=>add('line',{x1,y1,x2,y2,stroke:'#8293a2','stroke-width':4});
 const text=(x,y,t,size=12)=>add('text',{x,y,'font-size':size,'text-anchor':'middle',fill:'#213c54'},t);
 const atom=(x,y,a)=>{add('circle',{cx:x,cy:y,r:a==='O'?12:10,fill:a==='O'?'#cc453b':'#dce5ec',stroke:'#586b7d'});add('text',{x,y:y+4,'font-size':11,'text-anchor':'middle',fill:a==='O'?'white':'#233447'},a);};
 text(82,19,'Réactifs');text(258,19,'Produits');
 for(const y of [50,100]){line(24,y,48,y);atom(24,y,'H');atom(48,y,'H');}
 text(72,79,'+',18);line(100,76,127,76);atom(100,76,'O');atom(127,76,'O');
 add('path',{d:'M151 78 H187 M179 71 L187 78 L179 85',stroke:'#425c74','stroke-width':2.5,fill:'none'});
 for(const y of [47,100]){line(258,y,238,y+17);line(258,y,278,y+17);atom(238,y+17,'H');atom(278,y+17,'H');atom(258,y,'O');}
 text(82,144,'4 H + 2 O');text(258,144,'4 H + 2 O');text(170,165,'2 H₂ + O₂ → 2 H₂O',14);
 box.append(svg,E('p','small','Les couleurs et les lettres représentent les mêmes atomes avant et après la réaction. Les liaisons sont schématiques.'));return box;
}

function openTimEntGroupedLesson(l){
 const group=timEntGroups(DATA.lessons).find(g=>g.rows.some(x=>x.id===l.id));
 if(!group)return;
 lessonSubject=group.subject;lessonGroup='';page('cours');
 document.getElementById('lesson-index').classList.add('hide');
 const dest=clear(document.getElementById('lesson-detail'));dest.classList.add('active');
 dest.append(button('← Retour à '+group.subject,()=>{page('matieres');renderMatiere(group.subject);},'plain back'),
  E('h2','',group.title),E('p','meta',group.chapter+' · '+(group.date||'Date non précisée')));
 const nav=E('div','lesson-tabs tim-lesson-tabs');nav.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(132px,1fr));gap:8px;margin:14px 0';
 const panel=E('section','tim-ent-unified-panel');dest.append(nav,panel);
 const labels=['Leçon ENT','Leçon BIS','Je n’ai pas compris','Entraînement / Exercices'];
 const buttons=[];
 const related=DATA.exercises.filter(e=>visibleEntExercise(e)&&group.rows.some(x=>x.id===e.lesson));
 function appendDocuments(){
  const seenHashes=new Set();
  const links=timEntDocumentLinks(group,DATA.lessons,window.TIM_ENT_18NOV_IMPORT?.spec||[]);
  for(const entry of links){
   panel.append(makeAttachmentPanel('lesson',entry.target,{hideIfEmpty:entry.all,inlineRequired:true,readOnly:true,
    fileFilter:file=>timEntMatchesFile(entry,file),seenHashes}));
  }
 }
 function show(i,sub='menu'){
  window.speechSynthesis?.cancel();clear(panel);buttons.forEach((b,j)=>{b.setAttribute('aria-pressed',String(i===j));b.classList.toggle('selected',i===j);b.style.border=j===i?'2px solid #23699e':'';});
  panel.append(E('h3','',labels[i]));
  const ent=group.ent,bis=group.bis;
  if(i===0){
   if(ent){panel.append(E('p','small','Source : trace et documents ENT disponibles, sans réécriture du professeur.'));for(const b of ent.blocks||[])panel.append(buildBlock(b));loadInlineLessonFigures(panel,ent.id);}
   else panel.append(notice('Texte ENT non disponible pour cette fiche.'));
   appendDocuments();
   if(window.TIM_STUDY_TOOLS)panel.append(window.TIM_STUDY_TOOLS.dictionary(group.subject,group.rows));
  }else if(i===1){
   if(bis){
    const guide=timEntStudyGuide(bis),lang=group.subject==='Anglais'?'en-GB':group.subject==='Espagnol'?'es-ES':'fr-FR';
    panel.append(E('p','small','Explication et exemples de révision, distincts du cours original.'));
    const prose=timLessonText(bis.blocks);
    if(prose)panel.append(timLessonAudioPanel(prose,'fr-FR',guide.phrases.map(p=>({...p,lang}))));
    for(const b of bis.blocks||[])panel.append(buildBlock(b));loadInlineLessonFigures(panel,bis.id);
    const method=E('section','panel');method.append(E('h3','','Méthode étape par étape'));
    const steps=E('ol');for(const step of guide.steps)steps.append(E('li','',step));method.append(steps);
    if(guide.steps.length)panel.append(method);
    if(group.subject==='Physique-chimie'&&/équations de réaction/i.test(bis.title))panel.append(timEntReactionDiagram());
    const examples=[...new Set([...(bis.examples||[]),...(bis.help?.example?[bis.help.example]:[])])];
    if(examples.length){const section=E('section','panel');section.append(E('h3','','Exemples guidés'));for(const e of examples)section.append(E('p','v16-prewrap',e));panel.append(section);}
   }else panel.append(notice('Pas de BIS spécifique publiée pour cette séance. Le complément de révision ci-dessous est distinct de l’original ENT.'));
   if(window.TIM_STUDY_TOOLS){panel.append(window.TIM_STUDY_TOOLS.complement(group.subject,group.rows));panel.append(window.TIM_STUDY_TOOLS.dictionary(group.subject,group.rows));}
  }else if(i===2){
   if(!bis){panel.append(notice('Aucune aide propre à cette séance n’a été publiée. Voici une révision complémentaire, clairement distinguée de la source ENT.'));if(window.TIM_STUDY_TOOLS)panel.append(window.TIM_STUDY_TOOLS.complement(group.subject,group.rows));return;}
   const help=bis.help||{};
   const guide=timEntStudyGuide(bis);
   panel.append(E('p','',help.simple||''));
   const narration=[help.simple,...guide.steps].filter(Boolean).join('. ');
   if(narration)panel.append(timLessonAudioPanel(narration));
   const steps=E('ol');for(const step of guide.steps)steps.append(E('li','',step));panel.append(steps);
   const examples=[...new Set([...(bis.examples||[]),...(typeof help.example==='string'?[help.example]:[])])];
   for(const example of examples)panel.append(E('p','v16-prewrap',example));
  }else{
   const subnav=E('div','lesson-tabs');subnav.style.cssText='display:grid;gap:8px;margin:12px 0';
   for(const [key,label] of [['school','Exercices du professeur'],['evaluation','Évaluation de la leçon'],['free','Entraînement libre']]){
    const b=button(label,()=>show(3,key),'plain');b.setAttribute('aria-pressed',String(sub===key));subnav.append(b);
   }
   panel.append(subnav);
   if(sub==='menu')return;
   if(sub==='school'){
   const school=related.filter(e=>e.kind==='school'&&e.category==='school'&&e.entHomeworkOriginal===true);
   if(!school.length)panel.append(E('p','','Les consignes et fiches originales disponibles sont ci-dessous. Aucun questionnaire officiel supplémentaire n’a été inventé.'));
   if(ent&&ent.teacherOriginal!==false)for(const b of ent.blocks||[])panel.append(buildBlock(b));
   for(const e of school)panel.append(cardAction(e.title,'Devoir ENT · 0 XP',null,()=>openExercise(e.id),attemptFor(e.id)?'Terminé':'À faire'));
   appendDocuments();
   }else if(sub==='free'){
   const workshop=bis&&timEntWritingPanel(bis);if(workshop)panel.append(workshop);
   if(window.TIM_STUDY_TOOLS)panel.append(window.TIM_STUDY_TOOLS.practice(group.subject,group.rows));
   else if(!workshop)panel.append(notice('Module de révision indisponible.'));
   }else if(sub==='evaluation'){
   const exs=related.filter(e=>e.kind==='training'&&e.homeworkBonus!==true&&e.category!=='bonus'&&e.category!=='challenge');
   if(!exs.length)panel.append(E('p','','Aucun entraînement associé à cette entrée.'));
   for(const e of exs)panel.append(cardAction(e.title,'Entraînement · '+quizLabel(e),null,()=>openExercise(e.id),attemptFor(e.id)?'Terminé':'À faire'));
   }
  }
 }
 labels.forEach((label,i)=>{const b=button(label,()=>show(i),'plain');b.style.minHeight='44px';b.style.whiteSpace='normal';buttons.push(b);nav.append(b);});
 show(0);
}

function renderTimEntBatchLessons(root,subject){
 const groups=timEntGroups(DATA.lessons.filter(l=>subjectOf(l)===subject));
 if(!groups.length||root.querySelector('#tim-ent-batch-lessons'))return;
 const panel=E('section','panel tim-ent-new-lessons');panel.id='tim-ent-batch-lessons';
 panel.append(E('h3','','Nouveaux cours ENT et entraînements'));
 renderTimEntGroupCards(panel,groups);root.append(panel);
}
function renderMatiere(name,openLessonId=null,openEntId=null){
 window.TIM_LESSON_FOCUS?.reset();document.getElementById('matieres-content')?.classList.remove('tim-math-detail');
 setMatieresSelectionHeader(false);
 const root=clear(document.getElementById('matieres-content'));
 if(name==='Espagnol'&&window.TIM_SPANISH_ENT_EXACT){
  Promise.resolve(window.TIM_SPANISH_ENT_EXACT.render(root,{back:renderMatieres,openLessonId,batchGroups:timEntGroups(DATA.lessons.filter(l=>subjectOf(l)==='Espagnol')),original:openLesson}))
   .catch(e=>root.append(E('p','notice','Espagnol indisponible : '+e.message)));
  return;
 }
 if(name==='Espagnol'&&window.TIM_SPANISH_PATH&&window.TIM_SPANISH_EDU){
  window.TIM_SPANISH_PATH.render(root,{lessons:DATA.lessons,back:renderMatieres,original:openLesson});
  renderTimEntBatchLessons(root,name);
  return;
 }
 if(name==='Physique-chimie'&&window.TIM_PHYSIQUE_PATH){
  window.TIM_PHYSIQUE_PATH.render(root,{lessons:DATA.lessons,back:renderMatieres,openLessonId,batchGroups:timEntGroups(DATA.lessons.filter(l=>subjectOf(l)==='Physique-chimie')),original:openLesson});
  return;
 }
 if(name==='Anglais'&&window.TIM_ENGLISH_PATH){window.TIM_ENGLISH_PATH.render(root,{lessons:DATA.lessons,back:renderMatieres,openLessonId,batchGroups:timEntGroups(DATA.lessons.filter(l=>subjectOf(l)==='Anglais')),original:openLesson});return;}
  if(name==='SVT'&&window.TIM_SVT_PATH){window.TIM_SVT_PATH.render(root,{back:renderMatieres,openLessonId});renderTimEntBatchLessons(root,name);return;}
  if(name==='Histoire-géographie'&&window.TIM_HG_PATH){window.TIM_HG_PATH.render(root,{back:renderMatieres,openLessonId});renderTimEntBatchLessons(root,name);return;}
   if(name==='EMC'&&window.TIM_HG_PATH){window.TIM_HG_PATH.render(root,{back:renderMatieres,openLessonId,emcOnly:true});return;}
 if(name==='Français'&&window.TIM_FR_PATH){window.TIM_FR_PATH.render(root,{back:renderMatieres,openLessonId});renderTimEntBatchLessons(root,name);return;}
  if(name==='Mathématiques'&&window.TIM_MATH_PATH){
  window.TIM_MATH_PATH.render(root,{
   lessons:DATA.lessons.filter(l=>l.timEntBatch!==true),exercises:DATA.exercises.filter(e=>e.timEntBatch!==true),batchGroups:timEntGroups(DATA.lessons.filter(l=>subjectOf(l)==='Mathématiques')),openLessonId,openEntId,
   back:renderMatieres,original:openLesson,exercise:openExercise,
   renderBlock:buildBlock,mountAttachments:id=>makeAttachmentPanel('lesson',id,{inlineRequired:true,readOnly:true}),renderFigures:loadInlineLessonFigures,
   task:id=>window.__TIM_BRIDGE.mathTrainingTask(id),
   preview:(id,answers,bankVersion)=>window.__TIM_BRIDGE.mathTrainingPreview(id,answers,bankVersion),
   submit:(id,answers,bankVersion)=>window.__TIM_BRIDGE.mathTrainingSubmit(id,answers,bankVersion),
   progress:()=>window.__TIM_BRIDGE.mathTrainingProgress()
  });
  return;
 }
 root.append(button('← Toutes les matières',renderMatieres,'matter-back'),E('h2','',name));
 const lessons=DATA.lessons.filter(x=>subjectOf(x)===name);
 const exs=DATA.exercises.filter(x=>subjectOf(x)===name&&!window.TIM_EXERCISE.challenge(x));
 root.append(E('p','intro',lessons.length+' cours · '+exs.length+' exercices. Les vrais devoirs de l’ENT sont séparés des bonus.'));
 const groups=groupsForLessons(lessons,name);
 for(const group of groups){
  const chapterLessons=lessons.filter(l=>group.topics.includes(chapterOf(l)));
  const chapterExercises=exs.filter(e=>chapterLessons.some(l=>l.id===e.lesson));
  const section=E('details','chapter-section');const sum=E('summary','',group.title+' · '+chapterLessons.length+' cours · '+chapterExercises.length+' exercices');section.append(sum);
  const body=E('div','chapter-body');
  const ordinary=chapterLessons.filter(l=>!isBonusLesson(l));
  const bonus=chapterLessons.filter(l=>!ordinary.includes(l));
  function addLessons(title,rows){if(!rows.length)return;body.append(E('h3','',title));const list=E('div','clicklist');for(const l of rows)list.append(cardAction(l.title,l.date||'Révision',l.summary||'',()=>openLesson(l.id)));body.append(list);}
  addLessons('Cours de la classe / ENT',ordinary);addLessons('Cours bonus : explications supplémentaires',bonus);
  function addEx(title,rows){if(!rows.length)return;body.append(E('h3','',title));const list=E('div','clicklist');for(const e of rows)list.append(cardAction(e.title,(e.kind==='training'?'Jusqu’à +1 XP':window.TIM_EXERCISE.school(e)?'0 XP':'Bonus XP'),exerciseDescription(e),()=>openExercise(e.id),attemptFor(e.id)?'Terminé':'À faire'));body.append(list);}
  addEx('Devoirs ENT et entraînements liés',chapterExercises.filter(e=>window.TIM_EXERCISE.mode(e)==='school'));
  addEx('Entraînements bonus',chapterExercises.filter(e=>window.TIM_EXERCISE.mode(e)!=='school'));
  section.append(body);root.append(section);
 }
}
const V7_IMAGES={};
let v7AudioEnabled=window.TIM_SOUND?.on??true,v7Ctx=null,v7Rain=null,v7LastReaction=null;
function v7UpdateSoundButton(){v7AudioEnabled=window.TIM_SOUND?.on??v7AudioEnabled;const b=document.getElementById('sound-toggle');if(!b)return;b.textContent=v7AudioEnabled?'🔊':'🔇';b.title=v7AudioEnabled?'Couper les sons':'Activer les sons';b.classList.toggle('on',v7AudioEnabled);b.setAttribute('aria-label',b.title);}
function v7Audio(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;if(!v7Ctx)v7Ctx=new C();if(v7Ctx.state==='suspended')v7Ctx.resume();return v7Ctx;}catch(e){return null;}}
function v7Toast(msg){const el=document.getElementById('v7-toast');if(!el)return;el.textContent=msg;el.hidden=false;clearTimeout(v7Toast.t);v7Toast.t=setTimeout(()=>el.hidden=true,3500);}
function v7Sfx(kind){const c=v7Audio();if(!c)return;let now=c.currentTime+.02;const settings={welcome:[200,385,260,.66],win:[250,520,350,1.02],try:[260,325,210,.46],review:[185,295,230,.55]};const [a,b,z,d]=settings[kind]||settings.welcome;
 // Stylised cartoon wolf howl generated locally (not a recorded animal call).
 for(let i=0;i<2;i++){const o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type=i?'sine':'sawtooth';f.type='lowpass';f.frequency.value=i?900:650;o.frequency.setValueAtTime(a*(i?1.98:1),now);o.frequency.exponentialRampToValueAtTime(b*(i?1.98:1),now+d*.4);o.frequency.exponentialRampToValueAtTime(z*(i?1.98:1),now+d);g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(i?.036:.1,now+d*.16);g.gain.setValueAtTime(i?.036:.1,now+d*.55);g.gain.exponentialRampToValueAtTime(.0001,now+d);o.connect(f).connect(g).connect(c.destination);o.start(now);o.stop(now+d+.04);}
}
function v7SpeakWolf(s){if(!('speechSynthesis' in window)){v7Toast('La voix de synthèse n’est pas disponible sur ce téléphone.');return;}try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s);u.lang='fr-FR';u.rate=.94;u.pitch=.77;u.volume=.84;const voice=speechSynthesis.getVoices().find(x=>x.lang?.toLowerCase().startsWith('fr'));if(voice)u.voice=voice;speechSynthesis.speak(u);}catch(e){v7Toast('La voix n’a pas fonctionné.');}}
function v7WolfHello(){if(!v7AudioEnabled){v7AudioEnabled=true;v7UpdateSoundButton();}v7Sfx('welcome');v7SpeakWolf('Bienvenue dans ton classeur, Tim ! Allez, campeón, on s’y met. Vamos !');const im=document.querySelector('.wolf-hero');if(im){im.classList.remove('wolf-howling');void im.offsetWidth;im.classList.add('wolf-howling');}}
function v7Reaction(t,subject){if(t.needsReview)return {key:'review',heading:'Texte enregistré !',phrase:'El Lobo attend la relecture de ta rédaction. Aucun point perdu pour le moment.',sound:'review',voice:'Texte enregistré. Bien joué pour l’effort. On le relira ensemble.'};
 if(t.score===t.total)return {key:'correct',heading:subject==='Espagnol'?'¡Perfecto !':'Parfait !',phrase:'Tout est juste. El Lobo pousse son hurlement de victoire !',sound:'win',voice:'Ouh ! Bravo Tim ! Toutes les réponses sont justes. Tu assures !'};
 if(t.score===0)return {key:'error',heading:'On reprend autrement',phrase:'Pas de panique. El Lobo a repéré ce qui bloque : regarde les explications et le carnet des difficultés.',sound:'try',voice:'Aïe, ce n’est pas encore ça. On regarde ensemble. Tu vas y arriver.'};
 return {key:'progress',heading:'Bien joué, on progresse !',phrase:'Il reste quelques erreurs. El Lobo t’aide à comprendre, sans recommencer cet exercice.',sound:'try',voice:'Bien joué pour les réponses correctes ! On va comprendre les autres. Vamos !'};}
function v7NewAttempt(t){v7LastReaction=t.id;window.TIM_SOUND?.play('tap');}
function v7Feedback(ex,t,parentPractice=false){
 const r=v7Reaction(t,ex?.subject||'Espagnol'),card=E('div','result-reaction');
 card.append(E('span','avatar','🐺'));
 const words=E('div');words.append(E('strong','',parentPractice&&t.needsReview?'Rédaction à revoir':r.heading),E('p','',t.needsReview?(parentPractice?'Compare ton texte au modèle. Aucune copie enregistrée.':'Ton texte est enregistré pour une relecture.'):(t.score===t.total?'Tout est juste, bien joué !':'Regarde les explications pour comprendre les réponses.')));
 card.append(words);return card;
}
function v7RainToggle(){const b=document.getElementById('rain-toggle');if(v7Rain){try{v7Rain.source.stop();}catch(e){}v7Rain=null;b.classList.remove('on');b.textContent='☔';b.title='Activer la pluie douce';v7Toast('Ambiance pluie coupée.');return;}const c=v7Audio();if(!c){v7Toast('Ce navigateur ne permet pas les sons.');return;}const length=Math.floor(c.sampleRate*2);const buff=c.createBuffer(1,length,c.sampleRate);let arr=buff.getChannelData(0);let x=0;for(let i=0;i<length;i++){x=(x*.98)+(Math.random()*2-1)*.02;arr[i]=x*.6;}let source=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain();source.buffer=buff;source.loop=true;filter.type='lowpass';filter.frequency.value=1350;gain.gain.value=.045;source.connect(filter).connect(gain).connect(c.destination);source.start();v7Rain={source,filter,gain};b.classList.add('on');b.textContent='🌧️';b.title='Arrêter la pluie douce';v7Toast('Ambiance pluie activée.');}
function v7InitUI(){document.addEventListener('tim-sound-change',v7UpdateSoundButton);v7UpdateSoundButton();document.getElementById('sound-toggle').addEventListener('click',()=>{v7AudioEnabled=!v7AudioEnabled;window.TIM_SOUND?.setOn(v7AudioEnabled);v7UpdateSoundButton();if(!v7AudioEnabled&&'speechSynthesis' in window)speechSynthesis.cancel();v7Toast(v7AudioEnabled?'Sons activés.':'Sons coupés.');});document.getElementById('rain-toggle').addEventListener('click',v7RainToggle);
 const cour=document.getElementById('cours').querySelector('.pagehead');if(cour){const a=E('div','utility-row');a.append(button('★ Fiches de révision',()=>page('revisions'),'small-cta'));cour.append(a);}
 const parent=document.getElementById('parent-content');let parentH=document.getElementById('parent').querySelector('.pagehead');parentH.append(E('div','parent-note','Les résultats sont enregistrés en ligne dans Firestore et visibles par les comptes autorisés. Les notifications automatiques ne sont pas encore disponibles.'));let links=E('div','utility-row');links.append(button('🗂 Archives ENT',()=>page('archives'),'small-cta'),button('★ Fiches de révision',()=>page('revisions'),'small-cta'));parentH.append(links);
 const rev=document.getElementById('revisions').querySelector('.pagehead');rev.append(button('← Accueil',()=>page('home'),'small-cta'));
 const help=document.getElementById('aide').querySelector('.pagehead');help.append(button('← Accueil',()=>page('home'),'small-cta'));
 const arch=document.getElementById('archives').querySelector('.pagehead');arch.append(button('← Coin parent',()=>page('parent'),'small-cta'));
}

// Init
const categories=[...new Set(DATA.lessons.map(l=>l.topic))].sort((a,b)=>a.localeCompare(b,'fr'));
topicSelect('lesson-topic',categories,'all',v=>{lessonTopic=v;renderLessonIndex()});
topicSelect('exercise-topic',categories,'all',v=>{exerciseTopic=v;renderExerciseIndex()});
renderHome();renderLessonIndex();renderExerciseIndex();renderRevisions();renderArchives();renderDico('hub');
/* Retour pédagogique depuis une correction vers la sous-leçon concernée.
   Sans soumettre de questionnaire ni modifier les copies déjà validées. */
window.TIM_PEDAGOGY_NAVIGATE=(subject,lessonId)=>{
 if(!['Espagnol','Mathématiques','Physique-chimie','Anglais','SVT','Histoire-géographie','EMC','Français'].includes(subject))return;
 if(typeof lessonId!=='string'||lessonId.length>40)return;
 page('matieres');
 renderMatiere(subject,lessonId);
};
const hash=location.hash.replace('#','');if(document.getElementById(hash)?.classList.contains('page'))page(hash);else page('home');

 v7InitUI();


// Rafraîchir les exercices et les corrections après une autorisation parentale.
// Aucun déblocage automatique à une heure programmée.
let __timLastDay=window.TIM_EXERCISE.day(new Date());
let __timLastCorrectionAccess='';
function __timRefreshCalendar(){
 const today=window.TIM_EXERCISE.day(new Date());const dateChanged=today!==__timLastDay;__timLastDay=today;
 const detail=document.getElementById('exercise-detail');
 if(detail?.classList.contains('active')&&window.__TIM_OPEN_EXERCISE_ID){
  const a=attemptFor(window.__TIM_OPEN_EXERCISE_ID);
  if(a){const access=String((a.correctionStatus==='released'&&Array.isArray(a.answers)&&a.answers.length>0));
   if(__timLastCorrectionAccess!==access){__timLastCorrectionAccess=access;openExercise(a.id);return;}}
 }
 if(dateChanged){
  // Le cours et les missions sont reconstruits pour la nouvelle journée.
  window.location.reload();return;
  const el=document.getElementById('exercices');if(el?.classList.contains('active')){
   renderExerciseIndex();
   const tip=document.getElementById('tim-exercise-mode-info');const ex=exerciseBy(window.__TIM_OPEN_EXERCISE_ID);
   if(tip&&ex){const mode=window.TIM_EXERCISE.mode(ex);tip.textContent=mode==='bonus'?'⭐ DÉFI BONUS · 100 % = +1 XP ; dès 60 % = +0,5 XP ; sinon 0. Plafond commun défis passés et bonus : +5 XP comptés par jour.':mode==='school'?'📚 DEVOIR DE L’ÉCOLE · 0 XP.':'Pas encore disponible.';}
  }
  if(document.getElementById('home')?.classList.contains('active'))renderHome();
 }
}
setInterval(__timRefreshCalendar,60000);
document.addEventListener('visibilitychange',async()=>{
 if(document.hidden)return;
 if(window.__TIM_BRIDGE?.refresh&&!window.__TIM_PARENT&&!window.__TIM_GUEST){
  try{await window.__TIM_BRIDGE.refresh();}catch(e){console.warn('Actualisation des corrections indisponible',e);}
 }
 __timRefreshCalendar();
});
