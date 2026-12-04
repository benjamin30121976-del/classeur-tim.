/* Anglais : 22 séances ENT datées, 7 fiches BIS, 5 onglets par leçon.
   Les textes officiels restent séparés des explications et questions créées. */
(function(){'use strict';
const E=(tag,text,cls='')=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);if(cls)n.className=cls;return n;};
const add=(root,tag,text,cls='')=>{const n=E(tag,text,cls);root.append(n);return n;};
const button=(text,cb,cls='plain')=>{const n=E('button',text,cls);n.type='button';n.onclick=cb;n.style.cssText='min-height:44px;white-space:normal;margin:4px';return n;};
const short=d=>d?String(d).slice(8,10)+'/'+String(d).slice(5,7)+'/'+String(d).slice(0,4):'';
const ORDER=['Vacances et prétérit','Personnalité','Similitudes et présentation','Musique et vocabulaire','Actions passées et simultanéité'];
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
 const details=E('details',undefined,'tim-es-lesson');details.style.cssText='background:#18243c;border:1px solid #5b6983;border-radius:13px;margin:11px 0;padding:12px';
 const summary=E('summary',short(course.date)+' — '+course.originalTitle);summary.style.cssText='cursor:pointer;font-size:17px;font-weight:800';details.append(summary);
 const tabs=E('div',undefined,'lesson-tabs');tabs.classList.add('tim-lesson-tabs');tabs.style.cssText='display:flex;flex-wrap:wrap;gap:4px;margin:10px 0';
 const body=E('section',undefined,'panel');body.style.cssText='margin-top:8px';
 details.append(tabs,body);
 let selected='';
 let bisId=allBis.find(b=>b.id===preferredBis)?.id||(allBis.length===1?allBis[0].id:(allBis.filter(b=>b.date===course.date).length===1?allBis.find(b=>b.date===course.date).id:''));
 function openTab(tab){
  const bis=allBis.filter(b=>b.id===bisId);
  selected=tab;body.replaceChildren();
  for(const b of tabs.children){const on=b.dataset.tab===(['exercises','entex','train','free'].includes(tab)?'exercises':tab);b.setAttribute('aria-pressed',String(on));b.style.background=on?'#d8fc67':'#34415e';b.style.color=on?'#152039':'#fff';}
  if(['exercises','entex','train','free'].includes(tab)){
   const sub=E('div');sub.style.cssText='display:grid;gap:8px;margin:0 0 16px';
   for(const [key,label] of [['entex','Exercices du professeur'],['train','Évaluation de la leçon'],['free','Entraînement libre']]){
    const b=button(label,()=>openTab(key));b.setAttribute('aria-pressed',String(tab===key));sub.append(b);
   }
   body.append(sub);
   if(tab==='exercises')return;
   if(tab==='free'){add(body,'p','Aucun module d’entraînement libre distinct n’est actuellement proposé dans cette fiche. Les évaluations conservent leurs règles.');return;}
  }
  if(['bis','help','train'].includes(tab)&&allBis.length>1){
   const label=E('label','Notion à travailler');const select=E('select');select.style.cssText='display:block;width:100%;margin:7px 0 14px;padding:10px';
   const empty=E('option','Choisir une notion');empty.value='';select.append(empty);
   for(const b of allBis){const opt=E('option',b.title.replace(/^Leçon BIS\s*[—·:]\s*/,''));opt.value=b.id;select.append(opt);}
   select.value=bisId;select.onchange=()=>{bisId=select.value;openTab(tab);};label.append(select);body.append(label);
   if(!bis.length){add(body,'p','Choisis une notion pour afficher uniquement sa fiche.');return;}
  }
  if(tab==='ent'){
   add(body,'h3','1 · Leçon ENT du professeur');
   add(body,'p','Séance '+short(course.date)+' · Référence ENT '+course.entId,'subtle');
   if(course.originalContent.length){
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
   add(body,'p','Tous les questionnaires comportent dix questions. Tim valide une seule fois, reçoit sa note, ses corrections détaillées et les leçons à revoir. Le compte Parent peut tester sans enregistrer.');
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
 }
 for(const [tag,label] of [['ent','Leçon ENT'],['bis','Leçon BIS'],['help','Je n’ai pas compris'],['exercises','Entraînement / Exercices']]){
  const b=button(label,()=>openTab(tag));b.dataset.tab=tag;tabs.append(b);
 }
 details.addEventListener('toggle',()=>{if(details.open&&!selected)openTab('ent');});
 return {details,openTab};
}
function render(root,opts={}){
 const pack=window.TIM_ANGLAIS_PACK;
 root.replaceChildren(button('← Toutes les matières',()=>opts.back?.()),E('h2','Anglais — Mes leçons'));
 if(!pack||!Array.isArray(pack.lessons)){add(root,'p','Les cours d’anglais ne sont pas chargés.');return;}
 const all=pack.lessons.filter(x=>x.id.startsWith('EN_ENT_')),bis=pack.bis||[];
 add(root,'p',all.length+' séances ENT classées chronologiquement · '+bis.length+' leçons BIS · '+pack.attachments.length+' pièces originales · '+Object.values(TRAINING).reduce((a,b)=>a+b,0)+' entraînements de dix questions.');
 add(root,'p','Collecte ENT des 12, 16 et 17 novembre 2026. Les textes du professeur restent distincts des leçons BIS.','lesson-caution');
 const nextEval=(pack.homework||[]).find(x=>x.due==='2026-11-16'&&/evaluation/i.test(x.title));
 if(nextEval){
  const call=E('section',undefined,'panel');
  add(call,'h3','Évaluation d’anglais — lundi 16 novembre 2026');
  add(call,'p',nextEval.content);
  add(call,'p','Ouvre les deux chapitres « Musique et vocabulaire » et « Actions passées et simultanéité » pour réviser les leçons ENT, les BIS et les exercices.');
  root.append(call);
 }
 if(window.__TIM_PARENT&&window.TIM_ENGLISH_DOCUMENTS?.parentImport)root.append(window.TIM_ENGLISH_DOCUMENTS.parentImport());
 for(const chapter of ORDER){
  const rows=all.filter(x=>x.chapter===chapter),chapterBis=bis.filter(x=>x.group===chapter);
  const chosenBis=chapterBis.find(b=>b.id===opts.openLessonId);
  const chosenEnt=chosenBis?(rows.find(c=>c.date===chosenBis.date)||rows[rows.length-1]):null;
  const container=E('details',undefined,'chapter-section');container.style.cssText='border:1px solid #51617c;padding:13px;margin:14px 0;border-radius:14px';
  const heading=E('summary',chapter+' · '+rows.length+' séances ENT · '+chapterBis.length+' leçon(s) BIS');heading.style.cssText='cursor:pointer;font-size:20px;font-weight:800';container.append(heading);
  const list=E('div',undefined,'chapter-body');
  container.append(list);
  for(const course of rows){
   const c=tabbedCourse(course,chapterBis,pack,chosenEnt?.id===course.id?chosenBis?.id:null);
   list.append(c.details);
   if(opts.openLessonId===course.id||opts.openLessonId===course.entId||Boolean(chosenBis&&chosenEnt?.id===course.id)){
    container.open=true;c.details.open=true;c.openTab(opts.openLessonId?.startsWith('EN_BIS')?'bis':'ent');
   }
  }
  if(!opts.openLessonId&&chapter==='Actions passées et simultanéité'){
   container.open=true;
   // Le chapitre s'ouvre, jamais une leçon sans choix de l'utilisateur.
  }
  root.append(container);
 }
 const future=E('section',undefined,'panel');
 add(future,'h3','Dernier cours ENT ajouté — mardi 17 novembre');
 add(future,'p','Songs rooted in rebellion : compréhension écrite et recherche lexicale en groupe. Le texte du document étudié en classe n’est pas joint à l’ENT.');
 root.append(future);
 const progress=E('details',undefined,'panel');progress.append(E('summary','Notes, copies et corrections d’anglais'));
 const slot=E('div');progress.append(slot);progress.addEventListener('toggle',()=>{if(progress.open)window.TIM_ENGLISH_TRAINING?.renderProgress?.(slot)});root.append(progress);
}
window.TIM_ENGLISH_PATH={render};
})();