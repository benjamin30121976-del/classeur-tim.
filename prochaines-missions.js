/* Mes prochaines missions — lecture seule des devoirs ENT déjà présents.
 * Aucun accès ENT direct, aucune écriture Firestore, aucun impact sur les XP,
 * les copies et les tentatives. Les bonus réutilisent le moteur existant.
 */
(function(){
'use strict';
let selected='all';
const E=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=String(text);return el;};
const iso=/^\d{4}-\d{2}-\d{2}$/;
const text=x=>String(x==null?'':x).replace(/<[^>]*>/g,' ').replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&').replace(/\s+/g,' ').trim();
function parisToday(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const p=Object.fromEntries(parts.filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
 return p.year+'-'+p.month+'-'+p.day;
}
function dayNumber(d){if(!iso.test(d))return NaN;const [y,m,day]=d.split('-').map(Number);const ms=Date.UTC(y,m-1,day);return new Date(ms).toISOString().slice(0,10)===d?ms/86400000:NaN;}
function daysUntil(date,today){return dayNumber(date)-dayNumber(today);}
function formatDate(value){
 if(!iso.test(value))return String(value||'');
 const [y,m,d]=value.split('-').map(Number);
 return new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(y,m-1,d)));
}
const cap=x=>x.charAt(0).toLocaleUpperCase('fr')+x.slice(1);
/* Une consigne qui n'ajoute rien à l'intitulé (remplissage technique du type
 * « Aucun texte de consigne publié en plus de l'intitulé : … » ou simple
 * répétition du titre) ne doit pas être affichée à Tim. */
const normWords=s=>text(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function meaningfulDescription(title,description){
 const desc=text(description);
 if(!desc)return '';
 if(/^(aucun texte|aucune consigne|pas de consigne|consigne non|sans consigne)/i.test(desc))return '';
 const d=normWords(desc),t=normWords(title);
 if(!d||d===t)return '';
 if(t&&d.includes(t)&&d.replace(t,'').trim().split(' ').filter(Boolean).length<=4)return '';
 if(t&&t.includes(d))return '';
 return desc;
}
function packAssignments(data){
 const sources=[
  ['Anglais',window.TIM_ANGLAIS_PACK?.homework],
  ['Espagnol',data?.metadata?.spanishEnt?.homework],
  ['Mathématiques',data?.metadata?.mathEnt?.homework],
  ['Mathématiques',window.TIM_MATHS_ENT_PACK?.homework],
  ['Physique-chimie',window.TIM_PHYSIQUE_PACK?.homework],
  ['SVT',window.TIM_SVT_PACK?.homework],
  ['Histoire-géographie',window.TIM_HG_PACK?.homework],
  ['Français',window.TIM_FR_PACK?.homework],
  // Compléments éventuels de l'import ENT ; les devoirs officiels restent des annonces, jamais de faux questionnaires.
  ['',data?.metadata?.timEntHomework],
  ['',data?.metadata?.entHomework],
  ['',(data?.exercises||[]).filter(ex=>ex?.category==='school' && ex?.homeworkDue)]
 ];
 const found=new Map();
 for(const [subject,list] of sources){
  if(!Array.isArray(list))continue;
  for(const h of list){
   if(!h||typeof h!=='object')continue;
   const subjectName=subject||text(h.subject||'');
   if(!subjectName)continue;
   const due=String(h.due||h.dueDate||h.dueDateTime||h.homeworkDue||'').slice(0,10);
   if(!iso.test(due)||!Number.isFinite(dayNumber(due)))continue;
   const id=String(h.entId||h.id||'');
   const title=text(h.title||h.label||'Travail à préparer');
   const description=text(h.content||h.description||h.instructions||'');
   const keys=new Set([id,String(h.id||''),String(h.entId||'')].filter(Boolean));
   const isExam=/(?:^|[^A-Za-zÀ-ÿ])(contr[oô]le|[eé]valuation|interro(?:gation)?|dict[eé]e|test)(?=$|[^A-Za-zÀ-ÿ])/i.test(title+' '+description);
   const key=(id||title.toLowerCase())+'|'+due+'|'+subjectName;
   if(!found.has(key))found.set(key,{id,keys,subject:subjectName,due,title,description,isExam,origin:'ENT'});
   else for(const identity of keys)found.get(key).keys.add(identity);
  }
 }
 return [...found.values()].sort((a,b)=>a.due.localeCompare(b.due)||a.subject.localeCompare(b.subject,'fr'));
}
function bonuses(data){
 return (Array.isArray(data?.exercises)?data.exercises:[])
  .filter(ex=>ex?.homeworkBonus===true&&Array.isArray(ex.questions)&&ex.questions.length>=10)
  .filter(ex=>typeof window.visibleEntExercise!=='function'||window.visibleEntExercise(ex))
  .filter(ex=>iso.test(String(ex.homeworkDue||'')))
  .sort((a,b)=>String(a.homeworkDue).localeCompare(String(b.homeworkDue)));
}
function linked(ex,task){
 const ids=Array.isArray(ex.linkedHomework)?ex.linkedHomework.map(String):[];
 return ids.length>0&&ids.some(id=>task.keys.has(id));
}
function makeButton(label,action,cls=''){
 const b=E('button','future-action '+cls,label);b.type='button';b.addEventListener('click',action);return b;
}
function subjectClass(name){
 const n=String(name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 return n.startsWith('anglais')?'anglais':n.startsWith('espagnol')?'espagnol':n.startsWith('mathem')?'maths':n.startsWith('physique')?'physique':n.startsWith('svt')?'svt':n.startsWith('histoire')?'histoire':'francais';
}
function pill(value,cls=''){return E('span','future-pill '+cls,value);}
function card(task,opts,done,today,unlinked=false){
 const diff=daysUntil(task.due,today);
 const node=E('article','future-card future-'+subjectClass(task.subject));
 const head=E('div','future-card-head');
 head.append(E('span','future-subject',task.subject),pill(diff<0?'PASSÉ · toujours accessible':diff===0?'AUJOURD’HUI':diff===1?'DEMAIN':'J-'+diff,diff<0?'past':diff<=1?'urgent':'countdown'));
 node.append(head);
 const title=E('h3','future-task-title',task.title);node.append(title);
 node.append(E('p','future-task-date',cap(formatDate(task.due))));
 node.append(pill(unlinked?'Entraînement créé dans le classeur':task.isExam?'Évaluation annoncée dans l’ENT':'Devoir indiqué dans l’ENT','type'));
 const meaningful=meaningfulDescription(task.title,task.description);
 if(meaningful)node.append(E('p','future-description',meaningful));
 if(!unlinked){
  node.append(E('p','future-source','Consigne issue de l’ENT · Travail officiel'));
 }
 const matched=opts.bonuses.filter(ex=>linked(ex,task));
 const available=unlinked?(task.ex?[task.ex]:[]):matched;
 if(available.length&&!window.__TIM_GUEST){
  const count=available.filter(ex=>done.has(String(ex.id))).length;
  const progress=E('div','future-progress');
  progress.append(E('span','',count+' / '+available.length+' entraînement'+(available.length>1?'s':'')+' bonus terminé'+(count>1?'s':'')));
  const track=E('div','future-track'),bar=E('span','future-bar');
  bar.style.width=(100*count/available.length)+'%';track.append(bar);progress.append(track);node.append(progress);
 }else if(!available.length&&!unlinked){
  node.append(E('p','future-no-bonus','Aucun exercice bonus associé précisément à cette consigne pour le moment.'));
 }
 const actions=E('div','future-actions');
 for(const ex of available){
  const completed=done.has(String(ex.id));
  actions.append(makeButton((window.__TIM_GUEST?'Consulter le bonus':completed?'Voir la correction':'Faire le bonus')+' · '+text(ex.title||'Révision'),()=>opts.openBonus?.(ex.id),completed?'secondary':'primary'));
 }
 if(!unlinked && opts.openSubject)actions.append(makeButton('Voir la matière',()=>opts.openSubject(task.subject),'secondary'));
 if(actions.children.length)node.append(actions);
 if(task.isExam){
  const plan=E('details','future-plan');
  plan.append(E('summary','','Comment me préparer sur plusieurs jours ?'));
  const ul=E('ol');
  ['Relire le cours ENT et la leçon BIS correspondante.','Faire un exercice de compréhension, en expliquant le raisonnement.','Relire les corrections des erreurs et refaire un exemple sur brouillon.','La veille : vérifier les points encore difficiles.'].forEach(s=>ul.append(E('li','',s)));
  plan.append(ul);node.append(plan);
 }
 return node;
}
function collect(data,now=new Date()){
 // Un devoir n'apparaît ici qu'à J-2 ou plus tôt.
 // À J-1, Tim le prépare dans les bonus déjà existants : pas de doublon.
 const today=parisToday(now);
 const assignments=packAssignments(data);
 const all=assignments.filter(x=>daysUntil(x.due,today)>=2);
 const pastAssignments=assignments.filter(x=>daysUntil(x.due,today)<0)
  .sort((a,b)=>b.due.localeCompare(a.due)||a.subject.localeCompare(b.subject,'fr'));
 const allBonuses=bonuses(data);
 const later=all.map(task=>({...task,bonusCount:allBonuses.filter(ex=>linked(ex,task)).length}));
 const past=pastAssignments.map(task=>({...task,bonusCount:allBonuses.filter(ex=>linked(ex,task)).length}));
 return {today,all:later,later,past,examCount:later.filter(x=>x.isExam).length,
   withBonus:later.filter(x=>x.bonusCount>0).length,withoutBonus:later.filter(x=>x.bonusCount===0).length};
}
function render(root,opts={}){
 if(!root)return;
 root.replaceChildren();
 const data=opts.data||window.__TIM_DATA||{},state=collect(data,opts.now||new Date()),allBonuses=bonuses(data);
 const done=new Set((opts.attempts||[]).map(a=>String(a.id)));
 const hero=E('div','future-hero');
 const copy=E('div','future-hero-copy');
 copy.append(E('span','future-overline','OBJECTIF : PRENDRE DE L’AVANCE'),E('h2','','Mes prochaines missions'),E('p','','Devoirs, interrogations et révisions : prépare-toi plusieurs jours avant la date !'));
 const figures=E('div','future-numbers');
 for(const [n,label] of [[state.later.length,'missions à venir'],[state.withBonus,'avec exercices'],[state.examCount,'contrôles annoncés']]){
  const stat=E('div','future-number');stat.append(E('strong','',n),E('small','',label));figures.append(stat);
 }
 copy.append(figures);hero.append(copy,E('span','future-hero-symbol','✦'));root.append(hero);
 const warning=E('p','future-sync-note','Calendrier établi à partir des données ENT déjà importées ; il ne se met pas à jour sans nouvelle collecte. Une coche ENT ne prouve pas que Tim a terminé le devoir.');
 root.append(warning);
 const filters=E('div','future-filters');
 for(const [mode,label] of [['all','Tout voir'],['exam','Contrôles'],['homework','Devoirs']]){
  const b=makeButton(label,()=>{selected=mode;render(root,opts);},selected===mode?'selected':'');
  b.setAttribute('aria-pressed',String(selected===mode));filters.append(b);
 }
 root.append(filters);
 const include=t=>selected==='all'||(selected==='exam'&&t.isExam)||(selected==='homework'&&!t.isExam);
 const sections=[['Les jours suivants','À partir d’après-demain : prépare tes devoirs et contrôles plusieurs jours à l’avance.',state.later],['Défis passés','Échéance dépassée, mais toujours accessibles : Tim peut encore les faire, rien n’est supprimé.',state.past||[]]];
 for(const [label,description,list] of sections){
  const section=E('section','future-section');
  section.append(E('h3','future-section-title',label),E('p','future-section-intro',description));
  const rows=list.filter(include);
  if(rows.length){
   const grid=E('div','future-list');
   for(const task of rows)grid.append(card(task,{...opts,bonuses:allBonuses},done,state.today));
   section.append(grid);
  }else section.append(E('div','future-empty','Aucun '+(selected==='exam'?'contrôle':selected==='homework'?'devoir':'travail')+' annoncé dans cette rubrique avec les données actuellement disponibles.'));
  root.append(section);
 }

}
function renderTeaser(root,data,open){
 if(!root)return;
 const state=collect(data||window.__TIM_DATA);
 const b=E('button','future-home-teaser');b.type='button';
 const textBox=E('span','future-home-copy');
 textBox.append(E('span','future-home-kicker','CALENDRIER DES MISSIONS'),E('strong','','Prends de l’avance !'),E('small','',state.later.length+' mission'+(state.later.length>1?'s':'')+' à anticiper'));
 b.append(E('span','future-home-icon','▣'),textBox,E('span','future-home-arrow','→'));
 b.addEventListener('click',open);root.append(b);
}

/* Carte « Tes devoirs pour demain » (Benjamin, 26/12/2026).
 * Même source que les défis à venir. Les exercices ouverts sont les bonus
 * devoirs comparables déjà rattachés à la consigne ENT, jamais l'exercice
 * du professeur lui-même. Correction immédiate et lien leçon : moteur
 * d'exercice existant, barème XP inchangé. */
const SCHOOL_HOLIDAYS=[['2026-12-19','2027-01-03']]; // Noël zone C, même règle que défis/XP
const isSchoolHoliday=d=>SCHOOL_HOLIDAYS.some(([a,b])=>d>=a&&d<=b);
function addDays(date,n){const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
function tomorrowPlan(data,now=new Date()){
 const today=parisToday(now),assignments=packAssignments(data),allBonuses=bonuses(data);
 const holiday=isSchoolHoliday(today);
 let target=addDays(today,1);
 if(holiday){
  const next=assignments.find(x=>x.due>today);
  if(next)target=next.due;
 }
 const tasks=assignments.filter(x=>x.due===target)
  .map(task=>({...task,exercises:allBonuses.filter(ex=>linked(ex,task))}));
 const used=new Set(tasks.flatMap(t=>t.exercises.map(ex=>String(ex.id))));
 const extra=allBonuses.filter(ex=>String(ex.homeworkDue)===target&&!used.has(String(ex.id)));
 return {today,target,holiday,tasks,extra,
  title:holiday?'Tes devoirs des vacances — rentrée '+formatDate(target):'Tes devoirs pour demain',
  exerciseCount:tasks.reduce((n,t)=>n+t.exercises.length,0)+extra.length};
}
function renderTomorrow(root,opts={}){
 if(!root)return;
 const data=opts.data||window.__TIM_DATA||{},plan=tomorrowPlan(data,opts.now||new Date());
 const done=new Set((opts.attempts||[]).map(a=>String(a.id)));
 const section=E('section','tomorrow-homework');
 section.setAttribute('aria-label',plan.title);
 const head=E('div','tomorrow-head');
 head.append(E('span','future-home-kicker',plan.holiday?'VACANCES · À PRÉPARER':'À FAIRE CE SOIR'),
  E('h2','tomorrow-title',cap(plan.title)),
  E('p','tomorrow-intro','Exercices comparables, pas les mêmes. Correction immédiate après validation.'));
 section.append(head);
 const exerciseButton=(ex,taskTitle)=>{
  const completed=done.has(String(ex.id));
  const action=window.__TIM_GUEST?'Consulter l’exercice':completed?'Voir la correction':'Faire l’exercice';
  // Libellé court : le titre du devoir est déjà juste au-dessus du bouton,
  // le répéter (même tronqué) n'apporte rien.
  const label=action;
  return makeButton(label,()=>opts.openBonus?.(ex.id),completed?'secondary':'primary');
 };
 if(!plan.tasks.length&&!plan.extra.length){
  section.append(E('p','tomorrow-empty',plan.holiday?'Aucun devoir de rentrée annoncé dans les données ENT importées.':'Aucun devoir annoncé pour demain dans les données ENT importées.'));
 }
 const list=E('div','tomorrow-list');
 for(const task of plan.tasks){
  const row=E('article','tomorrow-task future-'+subjectClass(task.subject));
  const top=E('div','future-card-head');
  top.append(E('span','future-subject',task.subject),pill(cap(formatDate(task.due)),'urgent'));
  row.append(top,E('h3','tomorrow-task-title',task.title));
  // Présentation courte sur la carte : le détail complet reste dans À venir.
  // Rien du tout si la consigne n'ajoute rien à l'intitulé.
  const meaningful=meaningfulDescription(task.title,task.description);
  if(meaningful){
   let short=meaningful.replace(/\s+/g,' ').trim();
   if(short.length>140)short=short.slice(0,139).trimEnd()+'…';
   row.append(E('p','future-description',short));
  }
  row.append(E('p','future-source','Consigne ENT · jusqu’à +2 XP'));
  const actions=E('div','future-actions');
  for(const ex of task.exercises)actions.append(exerciseButton(ex,task.title));
  if(!task.exercises.length){
   row.append(E('p','future-no-bonus','Exercice comparable à préparer pour ce devoir.'));
   if(opts.openSubject)actions.append(makeButton('Voir la matière',()=>opts.openSubject(task.subject),'secondary'));
  }
  if(actions.children.length)row.append(actions);
  list.append(row);
 }
 for(const ex of plan.extra){
  const row=E('article','tomorrow-task future-'+subjectClass(ex.subject||''));
  row.append(E('span','future-subject',text(ex.subject||'Révision')),E('h3','tomorrow-task-title',text(ex.title||'Exercice comparable')));
  row.append(E('p','future-source','Exercice comparable du classeur · correction immédiate · jusqu’à +2 XP'));
  const actions=E('div','future-actions');actions.append(exerciseButton(ex,ex.title));row.append(actions);list.append(row);
 }
 if(list.children.length)section.append(list);
 if(opts.openAll)section.append(makeButton('Voir tous les devoirs et contrôles',opts.openAll,'secondary tomorrow-all'));
 root.append(section);
 return plan;
}
window.TIM_NEXT_MISSIONS={collect,render,renderTeaser,renderTomorrow,tomorrowPlan,isSchoolHoliday,parisToday,daysUntil,meaningfulDescription};

})();
