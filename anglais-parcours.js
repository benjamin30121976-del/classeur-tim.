/* Anglais : 22 séances ENT datées, 7 fiches BIS, 5 onglets par leçon.
   Les textes officiels restent séparés des explications et questions créées. */
(function(){'use strict';
const E=(tag,text,cls='')=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);if(cls)n.className=cls;return n;};
const add=(root,tag,text,cls='')=>{const n=E(tag,text,cls);root.append(n);return n;};
const button=(text,cb,cls='plain')=>{const n=E('button',text,cls);n.type='button';n.onclick=cb;n.style.cssText='min-height:44px;white-space:normal;margin:4px';return n;};
const short=d=>d?String(d).slice(8,10)+'/'+String(d).slice(5,7)+'/'+String(d).slice(0,4):'';
const ORDER=['Vacances et prétérit','Personnalité','Similitudes et présentation','Musique et vocabulaire','Actions passées et simultanéité','Devoirs et évaluations','Archives ENT — séances à classer'];
const TRAINING={EN_BIS01:3,EN_BIS02:3,EN_BIS03:1,EN_BIS04:1,EN_BIS05:1,EN_BIS06:1,EN_BIS07:1,EN_BIS08:1};
const ENT_MUSIC_QUIZ=[
'1. Classer les genres musicaux dans l’ordre chronologique.',
'2. Lire les affirmations sur le chant des esclaves et l’usage des tambours.',
'3. Identifier les chants fondés sur la Bible.',
'4. Identifier le sentiment exprimé par le blues.',
'5. Situer les débuts du blues par rapport à l’esclavage.',
'6. Situer les premiers groupes de jazz aux États-Unis.',
'7. Associer des musiciens aux instruments.',
'8. Situer la naissance du rock’n’roll dans le temps.',
'9. Identifier le surnom « the King of rock’n’roll ».'
];
function englishSpeech(text,slow=false){
 const value=String(text||'').trim();
 if(!value)return;
 if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){
  alert('Lecture audio indisponible dans ce navigateur.');return;
 }
 const synth=window.speechSynthesis,voices=synth.getVoices()||[];
 const british=voices.find(v=>String(v.lang||'').toLowerCase().replace('_','-')==='en-gb');
 const compatible=british||voices.find(v=>String(v.lang||'').toLowerCase().startsWith('en'));
 if(voices.length&&!compatible){
  alert('Aucune voix anglaise installée. Active une voix anglaise dans les paramètres de synthèse vocale du téléphone.');
  return;
 }
 try{
  synth.cancel();
  const utterance=new SpeechSynthesisUtterance(value);
  utterance.lang='en-GB';
  utterance.rate=slow?0.65:0.86;
  if(compatible)utterance.voice=compatible;
  synth.speak(utterance);
 }catch(_){alert('Impossible de prononcer cette expression sur cet appareil.');}
}
function englishListenButtons(text){
 const group=E('span',undefined,'tim-english-audio');
 group.style.cssText='display:inline-flex;gap:6px;flex-wrap:wrap;margin:4px 6px 4px 0';
 const normal=button('🔊 Écouter',()=>englishSpeech(text),'tim-english-listen');
 normal.title='Écouter en anglais : '+text;
 normal.setAttribute('aria-label','Écouter en anglais : '+text);
 const slow=button('🐢 Lentement',()=>englishSpeech(text,true),'tim-english-listen-slow');
 slow.title='Écouter lentement en anglais : '+text;
 slow.setAttribute('aria-label','Écouter lentement en anglais : '+text);
 group.append(normal,slow);
 return group;
}
function bisContent(slot,bis){
 add(slot,'h4',bis.title);
 add(slot,'p',bis.rule);
 for(const [a,b] of bis.examples){
  const p=E('p');
  const phrase=E('strong',a+' : ');
  phrase.lang='en';
  p.append(phrase,englishListenButtons(a),document.createTextNode(' '+b));
  slot.append(p);
 }
 add(slot,'h4','Exemple guidé : comment rédiger');
 if(bis.id==='EN_BIS03')add(slot,'p','Question : Where did you go last summer? Réponse : I went to the beach last summer. Je reprends le sujet I, le verbe au prétérit went et le complément.');
 else if(bis.id==='EN_BIS04')add(slot,'p','Question : What are you like? Réponse : I am rather shy, but I am very caring. Je formule deux phrases complètes avec des adjectifs.');
 else if(bis.id==='EN_BIS05')add(slot,'p','Phrase : I can swim. Réponse : So can I. Je repère can, le conserve et construis So + can + I.');
 else if(bis.id==='EN_BIS06')add(slot,'p','Question : Introduce yourself. Réponse : I am a student. I like playing football. Je donne une information par phrase.');
 else if(bis.id==='EN_BIS07')add(slot,'p','Phrase : The band was playing when the lights went out. Je distingue was playing (action en cours) et went out (événement court).');
 else if(bis.id==='EN_BIS08')add(slot,'p','Question : What is the text about? Réponse modèle seulement si le document le justifie : This text is about a music movement linked to a rebellion. Il faut citer les mots ou phrases du vrai texte ; son contenu exact n’est pas fourni dans l’ENT.');
 else if(bis.id==='EN_BIS02')add(slot,'p','Question : Turn happy into a noun. Réponse : Happiness. Je remplace y par i puis j’ajoute -ness.');
 else add(slot,'p','Question : Where did the first jazz bands appear? Réponse : The first jazz bands appeared in New Orleans. Je reformule en phrase complète.');
}
function tabbedCourse(course,allBis,pack,preferredBis=null){
 const details=E('section',undefined,'english-study');
 const tabs=E('div',undefined,'lesson-tabs');tabs.classList.add('tim-lesson-tabs');tabs.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:12px 0';
 const body=E('section',undefined,'panel');body.style.cssText='margin-top:8px';
 details.append(tabs,body);
 let selected='';
 let bisId=allBis.find(b=>b.id===preferredBis)?.id||(allBis.length===1?allBis[0].id:(allBis.filter(b=>b.date===course.date).length===1?allBis.find(b=>b.date===course.date).id:''));
 function openTab(tab){
  const bis=tab==='train'?allBis:allBis.filter(b=>b.id===bisId);
  selected=tab;body.replaceChildren();
  for(const b of tabs.children){const on=b.dataset.tab===(['exercises','entex','train','free'].includes(tab)?'exercises':tab);b.setAttribute('aria-pressed',String(on));b.style.background=on?'#d8fc67':'#34415e';b.style.color=on?'#152039':'#fff';}
  if(['exercises','entex','train','free'].includes(tab)){
   const sub=E('div');sub.style.cssText='display:grid;gap:8px;margin:0 0 16px';
   for(const [key,label] of [['entex','Exercices du professeur'],['train','Évaluation de la leçon'],['free','Entraînement libre']]){
    const b=button(label,()=>openTab(key));b.setAttribute('aria-pressed',String(tab===key));sub.append(b);
   }
   body.append(sub);
   if(tab==='exercises')return;
   if(tab==='free'){
    add(body,'h3','Entraînements libres — 10 questions par notion');
    add(body,'p','À refaire autant de fois que souhaité, sans note enregistrée ni XP.');
    if(!allBis.length){if(window.TIM_STUDY_TOOLS)body.append(window.TIM_STUDY_TOOLS.practice('Anglais',[course]));else add(body,'p','Aucune notion BIS n’est associée à cette séance.');return;}
    const slot=E('div');for(const item of allBis){body.append(button(item.title+' · Entraînement libre',()=>window.TIM_ENGLISH_TRAINING?.mountFree('ENF_L'+item.id.slice(-2)+'_01',slot)));}body.append(slot);return;
   }
  }
  if(['bis','help','train'].includes(tab)&&!allBis.length){add(body,'p','Aucune leçon BIS distincte n’est associée à cette séance.');if(tab!=='train'&&window.TIM_STUDY_TOOLS){body.append(window.TIM_STUDY_TOOLS.complement('Anglais',[course]),window.TIM_STUDY_TOOLS.dictionary('Anglais',[course]));}return;}
  if(['bis','help'].includes(tab)&&allBis.length>1){
   const label=E('label','Notion à travailler');const select=E('select');select.style.cssText='display:block;width:100%;margin:7px 0 14px;padding:10px';
   const empty=E('option','Choisir une notion');empty.value='';select.append(empty);
   for(const b of allBis){const opt=E('option',b.title.replace(/^Leçon BIS\s*[—·:]\s*/,''));opt.value=b.id;select.append(opt);}
   select.value=bisId;select.onchange=()=>{bisId=select.value;openTab(tab);};label.append(select);body.append(label);
   if(!bis.length){add(body,'p','Choisis une notion pour afficher uniquement sa fiche.');return;}
  }
  if(tab==='ent'){
   add(body,'h3','1 · Leçon ENT du professeur');
   add(body,'p',(course.homeworkOnly?'Devoir pour le ':'Séance ')+short(course.date)+' · Référence ENT '+(course.entId||course.id),'subtle');
   if(course.homeworkOnly){add(body,'p','Consigne du professeur :');}
   else if(course.originalContent.length){
    add(body,'p','Texte authentique de l’enseignant, conservé sans correction ni réécriture :');
    course.originalContent.forEach(line=>add(body,'p',line));
   }else add(body,'p','Cette séance figure dans le calendrier ENT, mais l’archive ne contient pas de texte détaillé. Aucun cours n’a été inventé.');
   const due=(pack.homework||[]).filter(h=>h.due===course.date);
   if(due.length){
    add(body,'h4','Devoirs ENT pour cette date');
    for(const hw of due){
     add(body,'p',hw.title+' — '+(hw.content||'Aucune précision supplémentaire publiée dans l’agenda.'));
    }
    add(body,'p','Le statut fait/non fait de ces anciens devoirs n’a pas été vérifié par le Parent.','subtle');
   }
   const target=E('div');body.append(target);
   if(window.TIM_ENGLISH_DOCUMENTS?.render)window.TIM_ENGLISH_DOCUMENTS.render(course.id,target);
  }else if(tab==='bis'){
   add(body,'h3','2 · Leçons BIS expliquées');
   bis.forEach(b=>bisContent(body,b));
   if(window.TIM_STUDY_TOOLS)body.append(window.TIM_STUDY_TOOLS.dictionary('Anglais',[course,...bis]));
  }else if(tab==='help'){
   add(body,'h3','3 · Je n’ai pas compris');
   for(const b of bis){
    add(body,'h4',b.title);
    b.help.forEach((step,i)=>add(body,'p',(i+1)+'. '+step));
   }
   add(body,'p','Reprends un exemple, explique la démarche avec tes mots, puis essaie seul. La correction montrera précisément ce qu’il faut revoir.');
  }else if(tab==='entex'){
   add(body,'h3','4 · Exercices et fiches ENT du professeur');
   const documents=pack.attachments.filter(x=>x.target===course.id);
   const due=(pack.homework||[]).filter(h=>h.due===course.date);
   for(const hw of due){
    add(body,'p','Consigne ENT du '+short(hw.due)+' — '+hw.title+' : '+(hw.content||'Pas de détail supplémentaire publié.'));
   }
   if(!documents.length)add(body,'p','Aucune fiche originale jointe à cette séance dans la collecte.');
   else{
    add(body,'p',documents.length+' document(s) originaux rattaché(s) à cette séance : '+documents.map(x=>x.name).join(' ; ')+'.');
    const target=E('div');body.append(target);
    if(window.TIM_ENGLISH_DOCUMENTS?.render)window.TIM_ENGLISH_DOCUMENTS.render(course.id,target);
    if(course.chapter==='Musique et vocabulaire'&&documents.some(x=>/THE SOUNDS OF MUSIC/i.test(x.name))){
     add(body,'h4','Neuf activités repérées dans le PDF original');
     ENT_MUSIC_QUIZ.forEach(x=>add(body,'p',x));
     add(body,'p','Ce questionnaire contient neuf activités de types différents. Il n’est pas transformé arbitrairement en dix questions notées.');
    }
   }
  }else if(tab==='train'){
   add(body,'h3','5 · Entraînement interactif — exercices BIS');
   add(body,'p',window.__TIM_GUEST?'Les questions sont consultables sans validation, note ni XP.':'Questionnaires de dix questions. Tim valide une seule fois ; le compte Parent peut tester sans enregistrer.');
   const actions=E('div'),slot=E('div');body.append(actions,slot);
   for(const item of bis){
    if(item.trainingReady===false){add(actions,'p','Nouvelle leçon en cours de préparation : aucun exercice noté n’est encore activé et aucune tentative n’est consommée.');continue;}
    for(let i=1;i<=TRAINING[item.id];i++){
     const id='ENQ_L'+item.id.slice(-2)+'_0'+i;
     actions.append(button(item.title+' · exercice '+i,()=>{
      slot.replaceChildren();
      if(!window.TIM_ENGLISH_TRAINING?.mount){add(slot,'p','Service de validation indisponible.');return;}
      window.TIM_ENGLISH_TRAINING.mount(id,slot);
     }));
    }
   }
  }
  if(tab==='train'&&!window.__TIM_GUEST){const progress=E('details',undefined,'panel');progress.append(E('summary','Notes, copies et corrections d’anglais'));const slot=E('div');progress.append(slot);let loaded=false;progress.addEventListener('toggle',()=>{if(progress.open&&!loaded){loaded=true;window.TIM_ENGLISH_TRAINING?.renderProgress?.(slot);}});body.append(progress);}
 }
 for(const [tag,label] of [['ent','Leçon ENT'],['bis','Leçon BIS'],['help','Je n’ai pas compris'],['exercises','Entraînement / Exercices']]){
  const b=button(label,()=>openTab(tag));b.dataset.tab=tag;tabs.append(b);
 }

 return {details,openTab};
}

function englishGroup(chapter,title=''){
 if(ORDER.includes(chapter))return chapter;
 const t=String(chapter+' '+title).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 if(/be.ing|while|simultane|past continuous|actions passees/.test(t))return ORDER[4];
 if(/music|musique|rebellion|song|jazz|blues/.test(t))return ORDER[3];
 if(/similarit|difference|neither|introduce|se presenter/.test(t))return ORDER[2];
 if(/personnalite|personality|adjectiv/.test(t))return ORDER[1];
 if(/holiday|vacance|preterit|irregular verbs/.test(t))return ORDER[0];
 if(/devoir|homework|evaluat|controle|test/.test(t))return ORDER[5];
 return ORDER[6];
}
function directory(pack,batch=[]){
 const all=pack.lessons.filter(x=>x.id.startsWith('EN_ENT_'));
 const bis=pack.bis||[],rows=[];
 for(const course of all){
  const exact=bis.filter(b=>b.group===course.chapter&&b.date===course.date);
  const related=bis.filter(b=>b.group===course.chapter);
  rows.push({id:course.id,entId:course.entId,group:englishGroup(course.chapter,course.title),title:course.originalTitle||course.title,date:course.date,kind:'course',course,bis:exact.length?exact:related,preferred:exact.length===1?exact[0].id:null,exactIds:exact.map(b=>b.id)});
 }
 for(const b of bis){
  if(rows.some(r=>r.exactIds.includes(b.id)))continue;
  const source=rows.find(r=>r.group===b.group);
  if(source){source.exactIds.push(b.id);if(!source.bis.some(x=>x.id===b.id))source.bis.push(b);}
 }
 const dates=new Set(all.map(c=>c.date));
 for(const hw of pack.homework||[]){
  if(dates.has(hw.due))continue;
  rows.push({id:hw.id,entId:hw.id,group:ORDER[5],title:hw.title,date:hw.due,kind:'homework',
    course:{id:hw.id,entId:hw.id,date:hw.due,originalTitle:hw.title,originalContent:[],homeworkOnly:true,chapter:ORDER[5]},bis:[],exactIds:[]});
 }
 for(const g of batch){
  if(!g.first?.id||rows.some(r=>r.id===g.first.id))continue;
  const original=rows.find(r=>r.entId&&String(r.entId)===String(g.first.entId||''));
  rows.push({id:g.first.id,entId:g.first.entId,group:original?.group||englishGroup(g.chapter,g.title),title:g.title+(original?' — complément ENT':''),date:g.date||'',kind:'batch',batch:g,exactIds:[]});
 }
 return rows.sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title,'fr'));
}
function render(root,opts={}){
 const pack=window.TIM_ANGLAIS_PACK;
 if(!pack||!Array.isArray(pack.lessons)){root.replaceChildren(E('p','Les cours d’anglais ne sont pas chargés.'));return;}
 const rows=directory(pack,opts.batchGroups||[]);
 function frame(title,description,backText,backAction){
  window.TIM_LESSON_FOCUS?.reset();
  root.replaceChildren();
  const host=E('div',undefined,'spx math-path english-unified-path');
  const hero=E('section',undefined,'spx-hero');
  hero.append(E('h2',title),E('p',description));
  host.append(hero,button(backText,backAction,'spx-back'));root.append(host);
  return host;
 }
 function home(){
  const host=frame('Anglais','Choisis ton chapitre, puis ta leçon.','← Toutes les matières',()=>opts.back?.());
  const list=E('div',undefined,'math-chapter-list');
  for(const [i,name] of ORDER.entries()){
   const count=rows.filter(r=>r.group===name).length;if(!count)continue;
   const b=button('',()=>category(name),'math-chapter-entry');b.dataset.enGroup=String(i);
   b.append(E('strong',name),E('span',count+' fiche'+(count>1?'s':'')+' →'));list.append(b);
  }
  host.append(list);
 }
 function category(name){
  const host=frame(name,'Les leçons et séances de ce chapitre.','← Tous les chapitres',home);
  const list=E('div',undefined,'math-lesson-list');
  for(const row of rows.filter(r=>r.group===name)){
   const b=button('',()=>openRow(row),'math-lesson-entry');b.dataset.enStudy=row.id;
   b.append(E('strong',row.title),E('span',short(row.date)+' · '+(row.kind==='homework'?'Devoir ENT':row.preferred?'Cours ENT et leçon BIS':'Séance ENT'),'math-lesson-description'),E('span','Ouvrir la fiche →','math-lesson-open'));list.append(b);
  }
  host.append(list);
 }
 function openRow(row,preferred=null){
  if(row.kind==='batch'){opts.original?.(row.id);return;}
  const host=frame(row.title,short(row.date),'← Retour aux leçons',()=>category(row.group));
  const card=tabbedCourse(row.course,row.bis,pack,preferred||row.preferred);
  host.append(card.details);card.openTab(preferred?'bis':'ent');
 }
 const requested=opts.openLessonId?rows.find(r=>r.id===opts.openLessonId||r.entId===opts.openLessonId||r.exactIds.includes(opts.openLessonId)||r.batch?.rows.some(l=>l.id===opts.openLessonId)):null;
 if(requested)openRow(requested,requested.exactIds.includes(opts.openLessonId)?opts.openLessonId:null);else home();
}
function renderAdmin(root){
 if(window.__TIM_PARENT&&!window.__TIM_GUEST&&window.TIM_ENGLISH_DOCUMENTS?.parentImport)root.append(window.TIM_ENGLISH_DOCUMENTS.parentImport());
}
window.TIM_ENGLISH_PATH={render,renderAdmin,directory};
})();
