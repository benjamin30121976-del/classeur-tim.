/* Parcours Mathématiques : même navigation que l'Espagnol ; entraînements des leçons à +1/+0,5/0 XP, distincts des défis.
   Sources : cours ENT existants et 23 leçons BIS conservées intactes.
   Les évaluations associées sont validées UNE fois et corrigées par le serveur. */
(function(){
'use strict';
const GROUPS=[
 {name:'Calculs numériques',start:1,end:4,keywords:/relatif|fraction|puissanc|calcul numerique|ecriture scientifique/},
 {name:'Pythagore',start:5,end:9,keywords:/pythagore/},
 {name:'Calcul littéral',start:10,end:13,keywords:/litteral|developp|programme de calcul|expression/},
 {name:'Thalès',start:14,end:17,keywords:/thales|rapport|proportionnalit/},
 {name:'Brevet et géométrie',start:18,end:18,keywords:/brevet|geometrie/},
 {name:'Automatismes',start:19,end:21,keywords:/automatism/},
 {name:'Révisions et évaluations',start:22,end:23,keywords:/evaluation|controle|revisio|correction/},
 {name:'Archives ENT — séances et devoirs sans thème identifié',start:0,end:0,keywords:/$a/}
];

/* Compléments ENT vérifiés jusqu'au 13/11/2026 : lecture seule, sans notes ni XP. */
const TIM_ENT_NEW=[
 {id:'TIM_ENT_20261106',date:'2026-11-06',title:'6 novembre — Automatismes 5 et factorisation',chapter:'Calcul littéral',teacher:'Test 5 sur les automatismes Leçon : factoriser une expression littérale',work:'Finir de corriger son évaluation',source:'Séance ENT 10099~6402971 ; devoir ENT 10099~214457',note:'Ces informations figuraient dans l’export ENT du 10 novembre, après les premières captures prises pendant la séance.'},
 {id:'TIM_ENT_20261109',date:'2026-11-09',title:'9 novembre — Correction et factorisation',chapter:'Calcul littéral',teacher:'Correction du test 5 sur les automatismes Correction ex 35 p.77 Exercices sur la factorisation : n°36 et 37 p.77',work:'Faire exercice n°35 p.77',source:'Séance ENT 10099~6402906 ; devoir ENT 10099~214606',note:'Les énoncés et corrigés officiels de la page 77 ne sont pas disponibles.'},
 {id:'TIM_ENT_20261112',date:'2026-11-12',title:'12 novembre — La réciproque de Thalès',chapter:'Thalès',
  teacher:'Leçon : la réciproque de Thalès',
  work:'Pour vendredi 13 novembre : Finir l’exercice 25 p.253.',
  source:'Séance ENT 10099~6402938 ; contenu 10099~215177 ; devoir ENT 10099~215178',
  note:'Aucun PDF joint à cette séance. L’énoncé de l’exercice 25 p.253 n’est pas fourni dans l’export ENT ; seul le numéro est attesté.'},
 {id:'TIM_ENT_20261113',date:'2026-11-13',title:'13 novembre — Exercices sur la réciproque de Thalès',chapter:'Thalès',
  teacher:'Exercices sur la réciproque de Thalès',
  work:'Travaux après la séance : exercices pour lundi 16, jeudi 19 et lundi 23 novembre. Les énoncés ne figurent pas dans cette collecte.',
  source:'Séance ENT 10099~6402972 ; contenu 10099~215379 ; devoirs après séance 10099~215381 (16/11), 10099~215380 (19/11), 10099~215382 (23/11). Le devoir 10099~215178 (exercice 25 p.253) était à faire pour cette séance du 13/11',
  note:'Aucune nouvelle pièce jointe. Les intitulés et échéances sont confirmés par l’agenda, mais pas les énoncés détaillés du manuel.'}
];
// Conserver les identifiants originaux : les PDF et les tentatives sont liés à ces ID.
function mathEntList(){
 const rows=new Map(ent.map(row=>[String(row.id),row]));
 for(const v of TIM_ENT_NEW){
  const originalId='M26S'+v.date.slice(5,7)+v.date.slice(8,10);
  const old=rows.get(originalId)||rows.get(v.id);
  if(old){rows.set(String(old.id),{...old,mathSupplement:v});}
  else rows.set(v.id,v);
 }
 return [...rows.values()];
}
function mathDate(row){
 const date=String(row?.mathSupplement?.date||row?.date||'');
 const id=String(row?.id||'');
 const m=id.match(/^M26S(\d{2})(\d{2})$/);
 if(m)return '2026-'+m[1]+'-'+m[2];
 return date;
}
function viewTimEnt(id){
 const v=TIM_ENT_NEW.find(x=>x.id===id);
 if(!v)return;
 const row=mathEntList().find(x=>x.id===id||x.mathSupplement?.id===id);
 const study=v.chapter==='Thalès'?'TIM_RECIPROQUE_THALES_BIS':'TIM_FACTORISATION_BIS';
 openStudy(study,'ent','menu',row?.id||id);
}
function mountTimThalesSource(){
 const host=root?.querySelector('[data-tim-thales-original-pdf]');
 if(host&&window.TIM_INLINE_ENT_DOCUMENTS?.mount){
  window.TIM_INLINE_ENT_DOCUMENTS.mount(host,['M26S1009'],{
   title:'Support antérieur du professeur du 9 octobre : théorème de Thalès (non joint à la séance consultée)',
   filenamePattern:/leçon.*théorème.*thalès\.pdf/i,limit:1,auto:true
  }).catch(()=>{host.textContent='Le PDF de Thalès du 9 octobre est momentanément indisponible.';});
 }
}
function viewTimReciproqueThales(){
 selected='TIM_RECIPROQUE_THALES_BIS';group=GROUPS[3];
 draw(header('Leçon BIS · La réciproque de Thalès','Méthode du jeudi 12 novembre appliquée aux exercices du vendredi 13. Leçon BIS distincte des textes ENT originaux.')+
 back('Retour au chapitre Thalès')+
 '<article class="spx-panel math-reading-lesson">'+
 '<section class="math-reading-section"><h3>1 · Comprendre à quoi ça sert</h3><p>La réciproque de Thalès sert à <strong>prouver que deux droites sont parallèles</strong>, à partir de longueurs connues. Le théorème de Thalès fait l’inverse : si les droites sont parallèles, il permet d’écrire des rapports égaux.</p></section>'+ 
 '<section data-tim-thales-original-pdf class="math-reading-section"></section>'+
 '<section class="math-reading-section"><h3>2 · Regarder les alignements</h3><p>Dans le triangle ABC, les points A, D, B sont alignés dans cet ordre et les points A, E, C sont alignés dans cet ordre. On veut savoir si les droites (DE) et (BC) sont parallèles.</p>'+
 '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 270" role="img" aria-label="Triangle ABC avec D sur AB, E sur AC et le segment DE" style="display:block;max-width:420px;width:100%;height:auto;margin:12px auto;background:#f5f9fc;border-radius:9px"><path d="M200 25 L55 235 L345 235 Z" fill="none" stroke="#25415f" stroke-width="3"/><line x1="142.690476190476" y1="108" x2="257.309523809524" y2="108" stroke="#137a88" stroke-width="4"/><g fill="#25415f" font-size="17" font-weight="700" font-family="Arial, sans-serif"><text x="190" y="19">A</text><text x="35" y="255">B</text><text x="346" y="255">C</text><text x="119" y="101">D</text><text x="269" y="105">E</text></g></svg>'+
 '<p>Le dessin aide à se repérer, mais ce sont les calculs qui prouvent le parallélisme.</p></section>'+
 '<section class="math-reading-section"><h3>3 · Méthode en quatre étapes</h3><ol><li>Vérifier que A, D, B sont alignés et que A, E, C sont alignés <strong>dans le même ordre</strong>.</li><li>Calculer <strong>AD / AB</strong>.</li><li>Calculer <strong>AE / AC</strong>.</li><li>Si les deux rapports sont égaux, conclure : <strong>(DE) est parallèle à (BC)</strong> grâce à la réciproque du théorème de Thalès.</li></ol></section>'+
 '<section class="math-reading-section"><h3>4 · Exemple corrigé</h3><p>AD = 3 cm, AB = 5 cm, AE = 4,2 cm et AC = 7 cm.</p><ol><li>AD / AB = 3 / 5 = <strong>0,6</strong>.</li><li>AE / AC = 4,2 / 7 = <strong>0,6</strong>.</li><li>Les rapports sont égaux et les points sont alignés dans le même ordre. Donc <strong>(DE) // (BC)</strong>.</li></ol></section>'+
 '<section class="math-reading-section"><h3>5 · Je n’ai pas compris</h3><p>Imagine deux côtés d’un triangle. Tu compares la proportion parcourue sur chacun : 3 sur 5 d’un côté, 4,2 sur 7 de l’autre. Les deux représentent 60 % : la petite barre DE est alors parallèle à la base BC, si les points sont correctement alignés.</p><p><strong>Erreur à éviter :</strong> ne pas comparer AD / AC avec AE / AB. Les côtés doivent se correspondre. Ne pas conclure à partir du dessin seul.</p></section>'+
 '<section class="math-reading-section"><h3>6 · Et si les rapports sont différents ?</h3><p>Par exemple : 3 / 5 = 0,6 mais 5 / 7 ≈ 0,714. Les rapports ne sont pas égaux ; si les points sont bien alignés, <strong>(DE) n’est pas parallèle à (BC)</strong> (contraposée de Thalès).</p></section>'+
 '<section class="math-reading-section"><h3>7 · Appliquer la leçon aux exercices du 13 novembre</h3><p>Le cours du professeur indique seulement « Exercices sur la réciproque de Thalès ». Voici deux <strong>exemples BIS créés pour apprendre</strong>, et non les exercices du livre. Dans les deux cas, A, D, B sont alignés dans cet ordre et A, E, C sont alignés dans cet ordre.</p>'+
 '<p><strong>Exemple A : prouver que (DE) et (BC) sont parallèles.</strong> AD = 4 cm ; AB = 10 cm ; AE = 6 cm ; AC = 15 cm. Je calcule : AD/AB = 4/10 = 0,4 ; AE/AC = 6/15 = 0,4. Ces deux rapports sont égaux. Donc, <strong>d’après la réciproque du théorème de Thalès, (DE) est parallèle à (BC)</strong>.</p>'+
 '<p><strong>Exemple B : prouver que les droites ne sont pas parallèles.</strong> AD = 3 cm ; AB = 9 cm ; AE = 5 cm ; AC = 12 cm. Je calcule : AD/AB = 3/9 = 1/3 et AE/AC = 5/12. Comme ces rapports sont différents, <strong>d’après la contraposée du théorème de Thalès, (DE) n’est pas parallèle à (BC)</strong>.</p></section>'+
 '<section class="math-reading-section"><h3>8 · Comment rédiger une démonstration complète</h3><ol><li><strong>Situation :</strong> « Les points A, D, B et A, E, C sont alignés dans le même ordre. »</li><li><strong>Calculs :</strong> « AD/AB = 4/10 = 0,4 » et « AE/AC = 6/15 = 0,4 ».</li><li><strong>Comparaison :</strong> « Les rapports sont égaux. »</li><li><strong>Conclusion justifiée :</strong> « Donc, d’après la réciproque du théorème de Thalès, (DE) est parallèle à (BC). »</li></ol><p>Ne rédige pas seulement « oui » : écris les fractions, les calculs, la comparaison et la conclusion avec le nom du théorème.</p></section>'+
 '<section class="math-reading-section"><h3>9 · Je n’ai pas compris ?</h3><p>Repère d’abord les paires : <strong>AD va avec AB</strong>, et <strong>AE va avec AC</strong>. Pour chaque paire, calcule petit segment divisé par grand segment. Si les rapports sont égaux ET que les points sont alignés dans le même ordre, utilise la réciproque. S’ils sont différents, utilise la contraposée.</p><p>Un dessin peut aider à placer les lettres, mais il ne remplace jamais les calculs. Tu peux écrire les rapports sous forme de fractions pour éviter les erreurs d’arrondi.</p></section>'+
 '<section class="math-reading-section"><h3>Devoir donné pour vendredi 13 novembre</h3><p><strong>Finir l’exercice 25 p.253.</strong> L’énoncé du manuel n’est pas présent dans l’archive ENT ; il n’est pas reproduit ici.</p></section>'+
 '</article>'+
 '<section class="spx-panel math12-exercises"><h3>Mes trois entraînements BIS · cours des 12 et 13 novembre</h3><p>10 questions chacun, une seule validation, note sur 10, correction et +1 / +0,5 / 0 XP selon la note. Ces exercices d’entraînement ne remplacent pas le devoir 25 p.253 du manuel (énoncé absent de l’ENT).</p><div class="spx-quick-links">'+
 btn('data-math-nov12-ex','MTH12_01','Exercice 1 — Comprendre la méthode')+
 btn('data-math-nov12-ex','MTH12_02','Exercice 2 — Calculer les rapports')+
 btn('data-math-nov12-ex','MTH12_03','Exercice 3 — Rédiger et conclure')+
 '</div></section>'+
 '<div class="math-reading-actions">'+btn('data-math-open-original','TIM_ENT_20261112','Relire la leçon ENT du 12 novembre')+btn('data-math-open-original','TIM_ENT_20261113','Voir la séance ENT du 13 novembre')+'</div>',()=>category(GROUPS[3]));
 wire();
}
function viewTimMathNov12Exercise(id){
 if(!/^MTH12_0[1-3]$/.test(String(id||'')))return;
 selected=id;group=GROUPS[3];
 const name={MTH12_01:'Comprendre la méthode',MTH12_02:'Calculer et comparer',MTH12_03:'Rédiger et conclure'}[id];
 draw(header('Exercice BIS de Thalès — '+name,'Réciproque de Thalès · 10 questions · une seule tentative · +1 / +0,5 / 0 XP')+
 back('Retour à la leçon du 12 novembre')+
 '<section class="spx-panel" id="math12-exercise-slot"><p>Chargement des dix questions…</p></section>',()=>openStudy('TIM_RECIPROQUE_THALES_BIS','exercises','evaluation'));
 const slot=root?.querySelector('#math12-exercise-slot');
 if(slot&&window.TIM_MATH12_UI?.render)window.TIM_MATH12_UI.render(slot,id,()=>openStudy('TIM_RECIPROQUE_THALES_BIS','bis'));
 else if(slot)slot.textContent='Les exercices du 12 novembre sont momentanément indisponibles.';
}
function viewTimFactorisation(){
 selected='TIM_FACTORISATION_BIS';group=GROUPS[2];
 draw(header('Factoriser une expression littérale','Cours simplifié à partir des séances des 6 et 9 novembre · distinct du texte original ENT.')+
 back('Retour au chapitre Calcul littéral')+
 '<article class="spx-panel math-reading-lesson">'+
 '<section class="math-reading-section"><h3>Comprendre</h3><p>Factoriser, c’est transformer une somme ou une différence en produit, grâce à un facteur commun. C’est le contraire de développer.</p><p>Développer : 3(x + 4) = 3x + 12.<br>Factoriser : <strong>3x + 12 = 3(x + 4)</strong>.</p></section>'+
 '<section class="math-reading-section"><h3>La méthode</h3><ol><li>Dans 6x + 15, repère le facteur commun : 3.</li><li>Écris 6x = 3 × 2x et 15 = 3 × 5.</li><li>Place le facteur devant la parenthèse : <strong>6x + 15 = 3(2x + 5)</strong>.</li><li>Vérifie en développant : 3 × 2x + 3 × 5 = 6x + 15.</li></ol></section>'+
 '<section class="math-reading-section"><h3>Trois exemples corrigés</h3><p>5x² + 10x = <strong>5x(x + 2)</strong>.</p><p>8x − 12 = <strong>4(2x − 3)</strong>.</p><p>7(x + 2) + 3(x + 2) = <strong>10(x + 2)</strong>.</p></section>'+
 '<section class="math-reading-section"><h3>Attention aux signes</h3><p>4x − 8 = 4(x − 2), et non 4(x + 2). Développe pour vérifier.</p></section>'+
 '<section class="math-reading-section"><h3>Deux exemples supplémentaires corrigés</h3><p>Factorise 9x + 18 : <strong>9(x + 2)</strong>.</p><p>Factorise 12x − 8 : <strong>4(3x − 2)</strong>.</p><p>Ces exemples ne sont pas les exercices 35, 36 et 37 du manuel, dont les énoncés restent manquants.</p></section>'+
 '</article><details class="math-reading-docs"><summary>Cours originaux du professeur (ENT)</summary>'+
 TIM_ENT_NEW.map(x=>btn('data-math-open-original',x.id,x.title)).join('')+
 '</details><p class="small">Aucune nouvelle évaluation, note ou tentative créée.</p>',()=>category(GROUPS[2]));
 wire();
}

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nrm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const suffix=x=>String(x).replace(/^MBIS/,'');
const cleanTitle=s=>String(s||'').replace(/^BIS\s*[·:]\s*/i,'');
let root=null,options={},all=[],bis=[],ent=[],exercises=[],batchGroups=[],group=null,selected=null;
let grades={status:'loading',attempts:[]};
function groupOfId(id){
 const n=Number(suffix(id));return GROUPS.find(g=>n>=g.start&&n<=g.end)||GROUPS[0];
}
function groupOfEnt(lesson){
 if(lesson.mathSupplement)return GROUPS.find(g=>g.name===lesson.mathSupplement.chapter)||GROUPS[7];
 if(TIM_ENT_NEW.some(x=>x.id===lesson.id))return GROUPS.find(g=>g.name===lesson.chapter)||GROUPS[7];
 const text=nrm([lesson.chapter,lesson.topic,lesson.title].join(' '));
 // Les évaluations explicitement mixtes restent dans les révisions.
 if(/(?:calcul litteral.*geometrie|geometrie.*calcul litteral).*evaluat|preparer.*evaluation|revision.*brevet/.test(text))return GROUPS[6];
 // La notion mathématique prime sur le type de séance (correction, devoir...).
 if(/thales/.test(text))return GROUPS[3];
 if(/pythagore/.test(text))return GROUPS[1];
 if(/agrandiss|reduction|triangles? semblable|geometrie|brevet/.test(text)&&!/calcul litteral/.test(text))return GROUPS[4];
 if(/litteral|developp|programme de calcul|expression|equation|factoris/.test(text))return GROUPS[2];
 if(/fraction|puissanc|relatif|calcul numerique|ecriture scientifique/.test(text))return GROUPS[0];
 if(/automatism/.test(text))return GROUPS[5];
 if(/evaluation|controle|revisio|correction/.test(text))return GROUPS[6];
 return GROUPS[7];
}
function groupOfBatch(g){return groupOfEnt({...g.first,chapter:g.chapter,title:g.title});}
function batchFor(g){return batchGroups.filter(b=>groupOfBatch(b)===g);}
function entFor(g){return mathEntList().filter(x=>groupOfEnt(x)===g);}
function exFor(g){const ids=new Set([...entFor(g),...ent.filter(x=>groupOfEnt(x)===g)].flatMap(x=>[x.id,x.mathSupplement?.id].filter(Boolean)));return exercises.filter(x=>x.subject==='Mathématiques'&&ids.has(x.lesson)&&x.category!=='bonus');}
function header(title,sub){return '<header class="spx-hero"><span class="spx-kicker">MATHÉMATIQUES · CLASSEUR DE TIM</span><h2>'+esc(title)+'</h2><p>'+esc(sub)+'</p></header>';}
function back(label){return '<button type="button" class="spx-back" data-math-back>← '+esc(label)+'</button>';}
function draw(html,backFn){if(!root)return;const isHome=html.includes('class="math-chapter-list"');root.classList.toggle('tim-math-detail',!isHome);root.innerHTML='<div class="spx math-path">'+html+'</div>';const b=root.querySelector('[data-math-back]');if(b)b.onclick=backFn;try{root.scrollIntoView({block:'start'});}catch(e){}}
function btn(attr,value,label){return '<button type="button" class="spx-quick-link" '+attr+'="'+esc(value)+'">'+esc(label)+'</button>';}
function lesson(id){return bis.find(x=>x.id===id);}
function sectionBtns(id){
 const g=groupOfId(id),course=entFor(g).length,ex=exFor(g).length;
 return '<div class="spx-quick-links">'+
 (course?btn('data-math-ent',id,'1 · Leçon ENT ('+course+')'):'')+
 btn('data-math-bis',id,'2 · Leçon BIS')+
 btn('data-math-help',id,'3 · Je n’ai pas compris')+
 (ex?btn('data-math-ex',id,'Exercices ENT du chapitre ('+ex+')'):'')+
 (id==='MBIS13'?btn('data-math-programs',id,'Fiche originale · Programmes A et B'):'')+
 (g===GROUPS[2]||g===GROUPS[3]?btn('data-math-ent-interactive',id,'Exercices ENT interactifs · note /10 et XP'):'')+
 btn('data-math-train',id,'Évaluation BIS · 10 questions · une seule fois · jusqu’à +1 XP')+
 '</div>';
}

// Une fiche BIS peut correspondre à plusieurs séances. Les dates sont celles
// explicitement indiquées dans le catalogue BIS, jamais des associations PDF inventées.
const STUDY_DATES={
 MBIS01:['0914'],MBIS02:['0917','0928'],MBIS03:['0917','0918'],MBIS04:['0917','0918'],
 MBIS05:['0921'],MBIS06:['0921','0922','0923','0924'],MBIS07:['0925'],MBIS08:['0925'],MBIS09:['1015'],
 MBIS10:['1001'],MBIS11:['1001','1002'],MBIS12:['1005'],MBIS13:['1005','1102'],
 MBIS14:['1009'],MBIS15:['1009','1012'],MBIS16:['1102'],MBIS17:['1102'],MBIS18:['1015'],
 MBIS22:['1016'],MBIS23:['1105','1106'],
 TIM_FACTORISATION_BIS:['1106','1109'],TIM_RECIPROQUE_THALES_BIS:['1112','1113']
};
function studyTitle(id){return lesson(id)?cleanTitle(lesson(id).title):id==='TIM_FACTORISATION_BIS'?'Factoriser une expression littérale':'La réciproque de Thalès';}
function studyGroup(id){return id==='TIM_FACTORISATION_BIS'?GROUPS[2]:id==='TIM_RECIPROQUE_THALES_BIS'?GROUPS[3]:groupOfId(id);}
function studyRows(id){
 const days=STUDY_DATES[id]||[];
 return mathEntList().filter(row=>{
  const m=String(row.id||'').match(/^M26S(\d{4})$/)||String(row.id||'').match(/^TIM_ENT_2026(\d{4})$/);
  const iso=mathDate(row).match(/^2026-(\d{2})-(\d{2})$/);
  const day=m?.[1]||(iso?iso[1]+iso[2]:'');
  return days.includes(day)&&(groupOfEnt(row)===studyGroup(id)||['MBIS09','MBIS17','MBIS18','MBIS22','MBIS23','MBIS16'].includes(id));
 });
}
function studyIdsFor(g){
 return [...bis.filter(x=>groupOfId(x.id)===g).map(x=>x.id),
 ...(g===GROUPS[2]?['TIM_FACTORISATION_BIS']:g===GROUPS[3]?['TIM_RECIPROQUE_THALES_BIS']:[])];
}
function unmatchedEntFor(g){
 const mapped=new Set(studyIdsFor(g).flatMap(id=>studyRows(id).map(row=>row.id)));
 return entFor(g).filter(row=>!mapped.has(row.id));
}
function chapterCount(g){
 return studyIdsFor(g).length+unmatchedEntFor(g).length+batchFor(g).length;
}
function appendEntRow(row,article,add){
 // Afficher le texte et les PDF du même identifiant original, jamais d'un autre cours.
 if(row.summary&&!row.blocks?.length)add('p',row.summary,article);
 if(options.renderBlock)for(const b of row.blocks||[])article.append(options.renderBlock(b));
 const v=row.mathSupplement||((row.teacher&&row.work)?row:null);
 if(v){add('h5','Trace ENT complémentaire vérifiée',article);add('p',v.teacher,article);add('p',v.work,article);add('p',v.source+'. '+v.note,article);}
 if(options.mountAttachments)article.append(options.mountAttachments(row.id));
 if(options.renderFigures&&ent.some(x=>x.id===row.id))options.renderFigures(article,row.id);
}
function studyNav(id,active){
 const host=root?.querySelector('[data-math-back]');if(!host)return;
 const nav=document.createElement('nav');nav.className='lesson-tabs tim-lesson-tabs';nav.setAttribute('aria-label','Rubriques de la leçon');
 nav.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:12px 0';
 const items=[['ent','Leçon ENT'],['bis','Leçon BIS'],['help','Je n’ai pas compris'],['exercises','Entraînement / Exercices']];
 for(const [key,label] of items){const b=document.createElement('button');b.type='button';b.className='spx-button subtle';b.textContent=label;b.setAttribute('aria-pressed',String(active===key));if(active===key){b.style.background='#245ba5';b.style.color='#fff';}b.onclick=()=>openStudy(id,key);nav.append(b);}
 host.after(nav);
 if(active==='bis'&&window.TIM_STUDY_TOOLS){const target=lesson(id)||{title:studyTitle(id)};nav.after(window.TIM_STUDY_TOOLS.dictionary('Mathématiques',[target]));}
}
function openStudy(id,tab='ent',sub='menu',sourceId=null){
 if(!lesson(id)&&!['TIM_FACTORISATION_BIS','TIM_RECIPROQUE_THALES_BIS'].includes(id))return;
 selected=id;group=studyGroup(id);
 if(tab==='bis'||tab==='help'){
  if(lesson(id)){if(tab==='bis')viewBis(id);else viewHelp(id);return;}
  if(id==='TIM_FACTORISATION_BIS')viewTimFactorisation();else viewTimReciproqueThales();
  const host=root.querySelector('.math-reading-lesson');
  if(host){
   const sections=[...host.querySelectorAll('.math-reading-section')];
   for(const s of sections){const heading=s.querySelector('h3')?.textContent||'';
    const help=/Je n.ai pas compris|Attention aux signes/.test(heading);
    const homework=/Devoir donné/.test(heading);
    s.hidden=tab==='help'?!help:help||homework||s.hasAttribute('data-tim-thales-original-pdf');
   }
  }
  for(const node of root.querySelectorAll('.math12-exercises,.math-reading-actions,.math-reading-docs'))node.hidden=true;
  const hero=root.querySelector('.spx-hero h2');if(hero)hero.textContent=studyTitle(id);
  studyNav(id,tab);return;
 }
 draw(header(studyTitle(id),'Mathématiques · '+studyGroup(id).name)+back('Retour aux leçons')+'<section class="spx-panel" data-study-content></section>',()=>category(studyGroup(id)));
 studyNav(id,tab);
 const content=root.querySelector('[data-study-content]');
 const add=(tag,txt,parent=content)=>{const n=document.createElement(tag);n.textContent=String(txt||'');parent.append(n);return n;};
 const action=(label,fn,parent=content)=>{const b=document.createElement('button');b.type='button';b.className='spx-quick-link';b.textContent=label;b.onclick=fn;parent.append(b);return b;};
 const rows=studyRows(id);
 if(tab==='ent'){
  add('h3','Cours ENT du professeur');
  if(!rows.length){add('p','Aucune séance précise n’est rattachée à cette fiche BIS dans les références disponibles. Les cours du chapitre restent consultables.');action('Voir les séances ENT du chapitre',()=>viewEnt(id));return;}
  const current=rows.find(r=>r.id===sourceId)||rows[0];
  if(rows.length>1){
   const label=add('label','Séance du professeur');const picker=document.createElement('select');picker.style.cssText='display:block;width:100%;margin:7px 0 14px;padding:10px';
   for(const r of rows){const option=document.createElement('option');option.value=r.id;option.textContent=(mathDate(r)||'Date non précisée')+' — '+r.title;picker.append(option);}
   picker.value=current.id;picker.onchange=()=>openStudy(id,'ent','menu',picker.value);label.append(picker);
  }
  for(const row of [current]){
   const article=document.createElement('article');article.className='math-reading-section';content.append(article);add('h4',row.title,article);
   appendEntRow(row,article,add);
  }
  if(id==='TIM_RECIPROQUE_THALES_BIS'){
   const details=document.createElement('details');const heading=document.createElement('summary');heading.textContent='Support antérieur du professeur — 9 octobre';details.append(heading);const prior=document.createElement('section');prior.dataset.timThalesOriginalPdf='';details.append(prior);content.append(details);details.addEventListener('toggle',()=>{if(details.open&&!prior.childElementCount)mountTimThalesSource();});
  }
  return;
 }
 const menu=document.createElement('div');menu.className='spx-quick-links';content.append(menu);
 for(const [key,label] of [['school','Exercices du professeur'],['evaluation','Évaluation de la leçon'],['free','Entraînement libre']]){
  const b=action(label,()=>key==='evaluation'&&lesson(id)?viewTraining(id):openStudy(id,'exercises',key),menu);b.setAttribute('aria-pressed',String(key===sub));
 }
 if(sub==='school'){
  add('h3','Exercices ENT');
  const ids=new Set(rows.flatMap(r=>[r.id,r.mathSupplement?.id].filter(Boolean)));
  const found=exercises.filter(x=>ids.has(x.lesson)&&x.kind!=='training'&&x.homeworkBonus!==true&&x.category!=='bonus'&&x.category!=='challenge'&&x.kind!=='homework-bonus'&&window.TIM_EXERCISE?.school(x));
  let consignes=0;
  for(const row of rows){
   const work=[];
   if(typeof row.work==='string'&&row.work.trim())work.push(row.work);
   if(row.mathSupplement?.work)work.push(row.mathSupplement.work);
   for(const block of row.blocks||[]){
    if(!/devoir|travail (demandé|à faire|pour)|exercices? (demandés?|à faire|pour)|consigne/i.test(block.h||''))continue;
    if(typeof block.body==='string')work.push(block.body);
    for(const item of block.items||[])if(typeof item==='string')work.push(item);
   }
   if(!work.length)continue;
   const box=document.createElement('section');box.className='math-reading-section';content.append(box);
   add('h4',row.date||row.title,box);
   for(const line of new Set(work)){add('p',line,box);consignes++;}
  }
  for(const ex of found)action(ex.title,()=>options.exercise(ex.id));
  const originals=id==='MBIS13'?['ME_ENT_PROGRAMMES']:['MBIS14','MBIS15','MBIS16'].includes(id)?['ME_ENT_THALES3']:[];
  if(originals.length&&window.TIM_MATH_ENT?.renderDirectory){
   const box=document.createElement('section');content.append(box);
   window.TIM_MATH_ENT.renderDirectory(box,{showUnavailable:false,onlyIds:originals});
  }
  if(id==='MBIS13')action('Fiche originale · Programmes A et B',viewProgramsOriginal);
  if(id==='TIM_RECIPROQUE_THALES_BIS')action('Revoir la fiche ENT du théorème de Thalès (12 octobre)',()=>viewEntExercises('MBIS16'));
  if(!found.length&&!consignes&&!originals.length&&id!=='MBIS13')add('p','Aucune consigne originale précisément rattachée à cette fiche dans les archives actuelles.');
  if(consignes)add('p','Si seul le numéro du manuel figure dans l’ENT, l’énoncé exact n’est pas reproduit.');
 }else if(sub==='evaluation'){
  if(lesson(id)){
   const done=!window.__TIM_GUEST&&grades.attempts.some(a=>a.id==='MT'+suffix(id));
   add('p',window.__TIM_GUEST?'Consultation des questions, sans correction ni validation.':window.__TIM_PARENT?'Aperçu des dix questions ou résultat de Tim si déjà réalisé.':'10 questions · une seule validation · note et correction enregistrées.');
   action(window.__TIM_PARENT?'Faire un essai Parent':done?'Voir le résultat de Tim':window.__TIM_GUEST?'Ouvrir les 10 questions':'Commencer les 10 questions',()=>viewTraining(id));
  }
  else if(id==='TIM_RECIPROQUE_THALES_BIS')for(const [i,t] of ['Comprendre la méthode','Calculer les rapports','Rédiger et conclure'].entries())action('Exercice '+(i+1)+' — '+t,()=>viewTimMathNov12Exercise('MTH12_0'+(i+1)));
  else add('p','Aucune évaluation distincte associée à cette fiche.');
 }else if(sub==='free'){
  const host=document.createElement('section');content.append(host);
  if(window.TIM_MATH_FREE?.mount)window.TIM_MATH_FREE.mount(host,id);else add('p','Le module d’entraînement libre n’a pas chargé.',host);
 }
}

function wire(){
 root.querySelectorAll('[data-math-study]').forEach(b=>b.onclick=()=>openStudy(b.dataset.mathStudy));
 root.querySelectorAll('[data-math-group]').forEach(b=>b.onclick=()=>category(GROUPS[Number(b.dataset.mathGroup)]));
 root.querySelectorAll('[data-math-all-ent]').forEach(b=>b.onclick=()=>viewEntChronology());
 root.querySelectorAll('[data-math-ent]').forEach(b=>b.onclick=()=>viewEnt(b.dataset.mathEnt));
 root.querySelectorAll('[data-math-bis]').forEach(b=>b.onclick=()=>viewBis(b.dataset.mathBis));
 root.querySelectorAll('[data-math-help]').forEach(b=>b.onclick=()=>viewHelp(b.dataset.mathHelp));
 root.querySelectorAll('[data-math-method]').forEach(b=>b.onclick=()=>viewMathMethod(b.dataset.mathMethod));
 root.querySelectorAll('[data-math-ex]').forEach(b=>b.onclick=()=>viewEntExercises(b.dataset.mathEx));
 root.querySelectorAll('[data-math-ent-interactive]').forEach(b=>b.onclick=()=>viewEntExercises(b.dataset.mathEntInteractive));
 root.querySelectorAll('[data-math-programs]').forEach(b=>b.onclick=()=>viewProgramsOriginal());
 root.querySelectorAll('[data-math-train]').forEach(b=>b.onclick=()=>viewTraining(b.dataset.mathTrain));
 root.querySelectorAll('[data-math-open-original]').forEach(b=>b.onclick=()=>TIM_ENT_NEW.some(x=>x.id===b.dataset.mathOpenOriginal)?viewTimEnt(b.dataset.mathOpenOriginal):options.original(b.dataset.mathOpenOriginal));
 root.querySelectorAll('[data-math-batch]').forEach(b=>b.onclick=()=>options.original(b.dataset.mathBatch));
 root.querySelectorAll('[data-math-factor]').forEach(b=>b.onclick=()=>openStudy('TIM_FACTORISATION_BIS','bis'));
 root.querySelectorAll('[data-math-reciproque]').forEach(b=>b.onclick=()=>openStudy('TIM_RECIPROQUE_THALES_BIS','bis'));
 root.querySelectorAll('[data-math-nov12-ex]').forEach(b=>b.onclick=()=>viewTimMathNov12Exercise(b.dataset.mathNov12Ex));
 root.querySelectorAll('[data-math-open-exercise]').forEach(b=>b.onclick=()=>options.exercise(b.dataset.mathOpenExercise));
}
function home(){
 selected=null;group=null;
 draw(header('Mathématiques','Choisis ton chapitre, puis ta leçon.')+
 back('Toutes les matières')+
 '<div class="math-chapter-list">'+GROUPS.map((g,i)=>{
  const count=chapterCount(g);
  if(!count)return '';
  return '<button type="button" class="math-chapter-entry" data-math-group="'+i+'"><strong>'+esc(g.name)+'</strong><span>'+count+' fiche'+(count===1?'':'s')+' →</span></button>';
 }).join('')+'</div>',options.back);
 wire();
}
function viewEntChronology(){
 selected=null;group=null;
 const lessons=mathEntList().slice().sort((a,b)=>mathDate(b).localeCompare(mathDate(a),'fr'));
 draw(header('Archives des cours ENT','Séances originales conservées.')+back('Retour aux chapitres')+
 '<section class="spx-panel">'+lessons.map(x=>'<button class="spx-row" type="button" data-math-open-original="'+esc(x.id)+'"><span><strong>'+esc(x.title)+'</strong><small>'+esc(mathDate(x)||'Date non précisée')+'</small></span></button>').join('')+'</section>',home);
 wire();
}
function category(g){
 group=g;selected=null;
 const rows=studyIdsFor(g).map(id=>{
  const x=lesson(id),done=grades.attempts.some(a=>a.lessonId===id);
  return '<button type="button" class="math-lesson-entry" data-math-study="'+esc(id)+'"><strong>'+esc(studyTitle(id))+'</strong>'+
   (x?.summary?'<span class="math-lesson-description">'+esc(x.summary)+'</span>':'')+
   '<span class="math-lesson-open">'+(done?'Évaluation déjà faite · ':'')+'Ouvrir la leçon →</span></button>';
 }).join('');
 const sources=unmatchedEntFor(g).map(x=>({date:mathDate(x),title:x.title,id:x.id,batch:false}));
 const imported=batchFor(g).map(x=>({date:x.date,title:x.title,id:x.first.id,batch:true,bis:!!x.bis,homework:x.first.sourceKind==='homework'}));
 const other=[...sources,...imported].sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''),'fr')||String(a.title).localeCompare(String(b.title),'fr'));
 const otherRows=other.map(x=>'<button type="button" class="math-lesson-entry" '+(x.batch?'data-math-batch':'data-math-open-original')+'="'+esc(x.id)+'"><strong>'+esc(x.title)+'</strong><span class="math-lesson-description">'+esc(x.date||'Date non précisée')+' · '+(x.homework?'Devoir ENT':x.bis?'Cours ENT et leçon BIS':'Séance ENT')+'</span><span class="math-lesson-open">Ouvrir la fiche →</span></button>').join('');
 draw(header(g.name,'Les leçons et séances de ce chapitre.')+back('Tous les chapitres')+
 '<div class="math-lesson-list">'+rows+otherRows+'</div>',home);
 wire();
}
function listPage(id,title,rows,kind){
 selected=id;group=groupOfId(id);
 draw(header(title,'Documents rattachés à ce chapitre dans le classeur existant.')+
 back('Retour aux sous-leçons')+
 '<div class="spx-panel"><p>Les fiches restent originales. Plusieurs séances ENT peuvent porter sur la même notion ; choisis celle que tu veux consulter.</p>'+
 (rows.length?rows.map(x=>'<button class="spx-row" type="button" data-math-open-'+kind+'="'+esc(x.id)+'"><span class="spx-chip">▤</span><span><strong>'+esc(x.title)+'</strong><small>'+esc(x.date||x.summary||'Document du professeur')+'</small></span></button>').join(''):'<p>Aucune fiche ENT associée à cette rubrique pour le moment.</p>')+
 '</div>'+sectionBtns(id),()=>category(group));
 wire();
}
function viewEnt(id){
 const g=studyGroup(id);
 selected=id;group=g;
 draw(header('Séances ENT du chapitre — '+g.name,'Liste des séances disponibles, sans association précise imposée à cette fiche.')+back('Retour à la leçon')+
 '<section class="spx-panel">'+entFor(g).map(x=>'<button class="spx-row" type="button" data-math-open-original="'+esc(x.id)+'"><span class="spx-chip">▤</span><span><strong>'+esc(x.title)+'</strong><small>'+esc(x.date||x.summary||'Document du professeur')+'</small></span></button>').join('')+'</section>',()=>openStudy(id));
 wire();studyNav(id,'ent');
}

function viewEntExercises(id){
 const g=groupOfId(id);
 listPage(id,'Exercices ENT du chapitre — '+g.name,exFor(g),'exercise');
 const ids=g===GROUPS[2]?['ME_ENT_PROGRAMMES']:g===GROUPS[3]?['ME_ENT_THALES3']:[];
 if(ids.length&&window.TIM_MATH_ENT?.renderDirectory){
  const panel=document.createElement('section');
  panel.className='math-ent-embedded';
  panel.style.cssText='background:#edf5fd;border:1px solid #bad0e7;border-radius:13px;padding:13px;margin:15px 0';
  root.querySelector('.spx.math-path')?.insertBefore(panel,root.querySelector('.spx.math-path')?.children[2]||null);
  window.TIM_MATH_ENT.renderDirectory(panel,{showUnavailable:false,onlyIds:ids});
 }
}
function blocks(lesson,mode){
 const content=(lesson?.blocks||[]).filter(b=>!/^Question d[’']entraînement\s*[12]$/iu.test(b.h||'')&&(mode==='bis'||['Comprendre','Méthode étape par étape','Exemples corrigés','Erreur fréquente','Objectif'].includes(b.h)));
 return content.map(b=>{
  if(b.kind==='svg'&&typeof b.svg==='string'){
   // Les anciennes copies Firebase peuvent conserver le dessin antérieur.
   // Remplacer uniquement le dessin connu, pas le texte, ni une révision du professeur.
   const known=window.TIM_MATHS_BIS_PACK?.lessons?.find(x=>x.id===lesson.id)?.blocks?.find(x=>x.kind==='svg'&&x.h===b.h);
   const legacy=/points="130,238 130,56 430,238"|x1="247" y1="130" x2="449" y2="130"|points="190,57 190,252 470,252"/.test(b.svg);
   const source=known&&legacy?known.svg:b.svg;
   const svg=source.replace(/<script[\s\S]*?<\/script>/gi,'').replace(/\son[a-z]+\s*=\s*(["']).*?\1/gi,'');
   return '<section class="math-reading-section"><h3>'+esc(b.h||'Schéma')+'</h3><div class="math-diagram">'+svg+'</div></section>';
  }
  if(b.kind==='bullets')return '<section class="math-reading-section"><h3>'+esc(b.h||'Méthode')+'</h3><ol>'+((b.items||[]).map(x=>'<li>'+esc(x)+'</li>').join(''))+'</ol></section>';
  if(b.kind==='note')return '<section class="math-reading-section"><h3>'+esc(b.h||'Explication')+'</h3><p>'+esc(b.body||'').replace(/\n/g,'</p><p>')+'</p></section>';
  return '';
 }).join('');
}
function viewProgramsOriginal(){
 const id='MBIS13',g=groupOfId(id);
 const progA=['Choisir un nombre.','Soustraire 2.','Multiplier par 5.','Ajouter le triple du nombre de départ.'];
 const progB=['Choisir un nombre.','Multiplier par 4.','Soustraire 5.','Multiplier le résultat par 2.'];
 const qs=[
  'Vérifie qu’en prenant 1 comme nombre de départ, on obtient −2 avec le programme A.',
  'On appelle x le nombre de départ. Donne l’expression littérale associée au programme A, puis développe et réduis cette expression.',
  'Quel nombre de départ faut-il choisir pour obtenir 0 avec le programme A ?',
  'Quel résultat obtient-on avec le programme B si on choisit 1 comme nombre de départ ?',
  'Montre que les programmes A et B donnent toujours le même résultat.'
 ];
 const block=(label,steps)=>'<section class="spx-panel"><h3>'+label+'</h3><ol>'+steps.map(step=>'<li>'+esc(step)+'</li>').join('')+'</ol></section>';
 draw(header('Fiche ENT · Deux programmes de calcul','Devoir du 8 octobre 2026 · Énoncé complet du professeur, sans réponses.')+
  back('Retour au chapitre Calcul littéral')+
  '<section class="spx-panel"><h3>Lis l’énoncé avant les questions</h3><p>Cette fiche reproduit l’exercice 3 demandé par Mme Pialet. Les cinq questions se rapportent aux programmes présentés ci-dessous. Il s’agit du travail ENT, pas de l’évaluation BIS de dix questions.</p></section>'+
  block('Programme A',progA)+block('Programme B',progB)+
  '<section class="spx-panel"><h3>Les cinq questions du professeur</h3><ol>'+qs.map(q=>'<li style="margin:14px 0">'+esc(q)+'</li>').join('')+'</ol><p>Pour répondre, utilise une feuille de brouillon. Les résultats ne sont pas enregistrés ni notés ici.</p></section>'+
  '<section class="spx-panel"><h3>Exercice complémentaire noté · 10 questions</h3><p>Les cinq questions du professeur restent inchangées et ne sont pas notées ici. Pour un contrôle interactif de dix questions sur la même notion, fais l’évaluation BIS : correction immédiate après validation.</p>'+btn('data-math-train',id,'Faire les 10 questions notées')+'</section>'+ '<section class="spx-panel"><h3>Besoin de revoir la méthode ?</h3>'+btn('data-math-bis',id,'Lire la leçon BIS · Programmes de calcul')+'</section>',
  ()=>category(g));
 wire();
}
function viewMathMethod(id){
 viewBis(id);
 const method=[...(root?.querySelectorAll('.math-reading-section h3')||[])].find(h=>h.textContent==='Méthode étape par étape');
 (method||root?.querySelector('.math-reading-lesson'))?.scrollIntoView?.({block:'start',behavior:'auto'});
}
function viewBis(id){
 selected=id;group=groupOfId(id);const x=lesson(id);if(!x)return;
 draw(header(cleanTitle(x.title),'Explication, méthode et exemples de cette leçon.')+
 back('Retour aux leçons')+
 '<article class="spx-panel math-reading-lesson">'+blocks(x,'bis')+'</article>',()=>category(groupOfId(id)));
 wire();studyNav(id,'bis');
}

/* Aides courtes et différentes de la leçon, écrites pour chaque notion. */
const MATH_RESCUE={
 MBIS01:['Imagine un thermomètre : partir de −3 et monter de 7 degrés amène à +4. Le signe fait partie du nombre.','−3 + 7 = 4, car 7 est plus grand que 3.'],
 MBIS02:['Deux fractions ne peuvent s’additionner que si leurs parts ont la même taille. Transforme-les d’abord au même dénominateur.','1/3 + 1/6 = 2/6 + 1/6 = 3/6 = 1/2.'],
 MBIS03:['Une puissance est une multiplication répétée. Le petit chiffre ne veut pas dire « multiplier par ce chiffre ».','3⁴ = 3 × 3 × 3 × 3 = 81, et non 12.'],
 MBIS04:['En écriture scientifique, le premier nombre est toujours entre 1 et 10. Puis une puissance de dix indique la taille du nombre.','4 520 = 4,52 × 10³ ; on a déplacé la virgule de trois rangs.'],
 MBIS05:['Cherche d’abord l’angle droit indiqué dans l’énoncé ; sur une figure, un petit carré peut le signaler. Le côté opposé est l’hypoténuse.','Si ABC est rectangle en A, le côté BC est l’hypoténuse.'],
 MBIS06:['Pour trouver la diagonale (hypoténuse), additionne les carrés. Pour trouver un autre côté, soustrais les carrés.','13² − 5² = 169 − 25 = 144 ; la longueur cherchée vaut 12.'],
 MBIS07:['Tu connais déjà les trois côtés : tu vérifies si les deux petits carrés additionnés donnent le carré du plus long.','Avec 3, 4 et 5 : 3² + 4² = 9 + 16 = 25 = 5² ; le triangle est rectangle.'],
 MBIS08:['Même vérification, autre résultat : si les carrés ne sont pas égaux, le triangle n’est pas rectangle.','4² + 5² = 41, mais 6² = 36. Ce triangle n’est pas rectangle.'],
 MBIS09:['Dans un problème concret, commence par dessiner le triangle et écrire les longueurs. Cherche l’angle droit avant la formule.','Dans un rectangle de 3 m sur 4 m, la diagonale vaut √(3² + 4²) = 5 m.'],
 MBIS10:['La lettre x est simplement une place réservée à un nombre. Remplace-la par la valeur donnée pour comprendre le calcul.','Si x = 4, alors 3x + 2 = 3 × 4 + 2 = 14.'],
 MBIS11:['Le nombre devant la parenthèse multiplie TOUS les termes à l’intérieur, même le deuxième.','3(x + 2) = 3 × x + 3 × 2 = 3x + 6.'],
 MBIS12:['Avec deux parenthèses, compte quatre multiplications : chacun des deux termes de gauche avec chacun des deux termes de droite.','(x + 2)(x + 5) = x² + 5x + 2x + 10 = x² + 7x + 10.'],
 MBIS13:['Écris le nombre de départ avec x. À chaque nouvelle consigne, transforme le résultat précédent, pas toujours x tout seul.','Choisir x, ajouter 3, puis multiplier par 7 donne 7(x + 3).'],
 MBIS14:['Thalès parle de triangles construits avec des droites parallèles. Vérifie les parallèles avant d’écrire les fractions.','Si MN est parallèle à BC, alors AM/AB = AN/AC = MN/BC.'],
 MBIS15:['Une fois les bonnes fractions écrites, cherche le nombre manquant par produit en croix.','3/9 = 4/x donne 3x = 36, donc x = 12.'],
 MBIS16:['Garde toujours la même direction : petit côté sur grand côté pour toutes les fractions, ou l’inverse pour toutes.','AM/AB = AN/AC = MN/BC : ne retourne pas seulement la fraction du milieu.'],
 MBIS17:['Une figure avec des parallèles appelle Thalès. Une série de consignes « choisir un nombre » appelle le calcul littéral. Ce sont deux questions différentes.','Choisir x, soustraire 9, multiplier par 2, ajouter 3x donne 2(x − 9) + 3x.'],
 MBIS18:['Un problème long n’est pas un seul gros calcul : résous chaque petite question et réutilise la longueur trouvée pour la suivante.','Si CE = 30 m et ED = 10 m, alors CD = 40 m avant de calculer une diagonale.'],
 MBIS19:['Avant de calculer, identifie la famille : nombres négatifs, fraction ou puissance. Applique ensuite sa règle propre.','(−2)² + 1/2 = 4 + 0,5 = 4,5.'],
 MBIS20:['« Réduire » signifie regrouper ce qui se ressemble ; « développer » signifie multiplier dans les parenthèses.','3x + 4x = 7x, mais 2(x + 3) = 2x + 6.'],
 MBIS21:['Pose une seule question avant de choisir : vois-tu un angle droit ou des droites parallèles ?','Angle droit → Pythagore. Droites parallèles avec côtés correspondants → Thalès.'],
 MBIS22:['Ne révise pas cinq méthodes en même temps. Commence par un exercice de fractions, puis un de lettres, puis un de géométrie.','(x − 4)(x − 3) : fais les quatre produits, puis regroupe pour obtenir x² − 7x + 12.'],
 MBIS23:['Une correction sert à trouver la PREMIÈRE ligne où ton calcul est devenu faux, pas seulement à recopier le résultat.','Si MN² = 20,25 m², alors MN = √20,25 = 4,5 m. Vérifie le sujet A ou B.']
};
function viewHelp(id){
 selected=id;group=groupOfId(id);const x=lesson(id);if(!x)return;
 const help=MATH_RESCUE[id];
 const notion=x.blocks.find(b=>b.h==='Comprendre');
 const tip=x.blocks.find(b=>b.h==='Erreur fréquente');
 draw(header('Je n’ai pas compris : '+cleanTitle(x.title),'On reprend une seule idée, sans exercice noté.')+
  back('Retour à la leçon')+
  '<article class="spx-panel math-help-page">'+
  '<h3>Une autre façon de comprendre</h3><p>'+esc(help?.[0]||notion?.body||'Relis la règle puis l’exemple.')+'</p>'+
  '<h3>Un exemple expliqué</h3><p class="math-help-example">'+esc(help?.[1]||'Regarde l’exemple corrigé du cours.')+'</p>'+
  '<details><summary>L’erreur à éviter</summary><p>'+esc(tip?.body||'Vérifie les signes et les étapes du calcul.')+'</p></details>'+
  '</article>'+
  '<div class="math-reading-actions">'+btn('data-math-bis',id,'Revenir à la leçon complète')+'</div>',
  ()=>category(groupOfId(id)));
 wire();studyNav(id,'help');
}

async function refreshProgress(){
 if(!options.progress)return grades;
 try{
  const p=await options.progress();
  grades={status:'ok',attempts:Array.isArray(p.attempts)?p.attempts:[]};
 }catch(e){grades={status:'error',attempts:grades.attempts||[],message:e.message||'Erreur de lecture des notes'};}
 return grades;
}
function mark20(record){const n=Number(record?.total),score=Number(record?.score);return Number.isInteger(score)&&n>0?String(Math.round(20*score/n))+' / 20 ('+score+' / '+n+' bonnes réponses'+(n===2?' · ancien format':'')+')':'Note indisponible';}
function resultPage(record){
 if(!record)return;
 const practice=record.practice===true;
 const id=record.lessonId, x=lesson(id);selected=id;group=groupOfId(id);
 const hasCorrection=Array.isArray(record.items)&&record.items.length===record.total&&record.items.every(a=>a&&typeof a.explanation==='string'&&a.explanation.trim());
 const failures=hasCorrection?record.items.filter(a=>!a.correct):[];
 const perfect=hasCorrection&&Number(record.score)===Number(record.total)&&Number(record.total)>0&&failures.length===0;
 draw(header('Résultat : '+cleanTitle(x?.title||id),practice?'Simulation Parent — aucun résultat de Tim modifié.':'Exercice terminé définitivement. La note reste consultable dans le compte Parent.')+
 back('Retour à la leçon')+
 '<section class="spx-panel"><h3>Ma note : '+esc(mark20(record))+'</h3><p>'+esc(practice?window.TIM_ANIMATIONS.parentXpLabel(record)+' · 0 XP enregistrés':(record.submittedAt?'Résultat enregistré':'Résultat validé')+' · '+Number(record.xp||0)+' XP · une seule tentative')+'</p>'+ 
 (!hasCorrection?'<p>Les explications détaillées sont momentanément indisponibles. Reviens consulter cette note ; tu ne dois pas refaire l’exercice.</p>':'')+
 (hasCorrection?(failures.length?'<p><strong>À revoir :</strong> '+failures.length+' question(s). Retourne à la leçon BIS de cette sous-leçon.</p>':'<p>Toutes les réponses sont correctes. Aucune correction nécessaire.</p>'):'')+'</section>'+ 
 (hasCorrection?'<details class="spx-panel math-exercise-review"><summary>Revoir mon exercice — questions et réponses</summary>'+
  record.items.map((a,i)=>'<p><strong>Question '+(i+1)+' : '+esc(a.prompt)+'</strong></p><p>Ma réponse : '+esc(a.response)+'</p>').join('')+'</details>':'')+
 (hasCorrection&&!perfect?record.items.map((a,i)=>({a,i})).filter(x=>!x.a.correct):[]).map(({a,i})=>'<section class="spx-panel math-correction incorrect"><h3>Question '+(i+1)+' : À revoir</h3><p><strong>'+esc(a.prompt)+'</strong></p><p>'+(practice?'Ma réponse : ':'Réponse de Tim : ')+esc(a.response)+'</p>'+ 
 (!a.correct?'<p>Réponse attendue : <strong>'+esc(a.expected)+'</strong></p>':'')+
 '<p>'+esc(a.explanation)+'</p>'+(a.entReference?.title?'<p>Document ENT à revoir : '+esc(a.entReference.title)+' · page(s) '+esc((a.entReference.pages||[]).join(', '))+'</p>':'')+'</section>').join('')+
 '<section class="spx-panel"><h3>Revoir la sous-leçon</h3>'+btn('data-math-method',id,'Revoir la méthode étape par étape')+btn('data-math-bis',id,'Lire la leçon BIS complète')+btn('data-math-help',id,'Je n’ai pas compris')+'</section>',()=>openStudy(id,'exercises'));
 wire();
 if(practice){
  const panel=root.querySelector('.spx-panel');
  const replay=document.createElement('button');replay.className='spx-button';replay.textContent='Revoir l’animation de ma note';replay.onclick=()=>window.TIM_ANIMATIONS?.playParentResult?.({kind:'training'},record);
  const retry=document.createElement('button');retry.className='spx-button';retry.textContent='Recommencer un essai Parent';retry.onclick=()=>viewTraining(id);
  panel?.append(replay,retry);
 }
}
/* Pour les programmes de calcul, présenter l'énoncé en étapes plutôt qu'en une phrase de 160 caractères. */
function readableMathPrompt(value){
 const prompt=String(value||'');
 const m=/^Programme de calcul : (.+?)\. (Quelle .+)$/u.exec(prompt);
 if(!m){
  const part=/^(.+?\.) ((?:Pour appliquer |L'égalité ).+)$/u.exec(prompt);
  return part
   ?'<p class="math-quiz-context">'+esc(part[1])+'</p><p class="math-quiz-question-text">'+esc(part[2])+'</p>'
   :'<p class="math-quiz-question-text">'+esc(prompt)+'</p>';
 }
 const steps=m[1].split(/,\s*(?:puis\s+)?/);
 if(steps.length<3)return '<p class="math-quiz-question-text">'+esc(prompt)+'</p>';
 return '<div class="math-quiz-program"><strong>Programme de calcul</strong><ol>'+
  steps.map(step=>'<li>'+esc(step.replace(/^puis\s+/i,''))+'</li>').join('')+
  '</ol></div><p class="math-quiz-question-text">'+esc(m[2])+'</p>';
}
function insertTrainingFigures(panels,questions,context){
  panels.forEach((panel,i)=>{
   const fig=window.TIM_GEOMETRY_DIAGRAMS?.renderPrompt?.(questions[i]?.prompt||'',context||'');
   if(!fig||!panel)return;
   const prompt=panel.querySelector('.math-quiz-question-text, .math-quiz-context');
   if(prompt)prompt.after(fig);
   else (panel.querySelector('legend,h4')||panel).after(fig);
  });
 }
 async function viewTraining(id){
 const x=lesson(id);if(!x)return;selected=id;group=groupOfId(id);
 const testId='MT'+suffix(id);
 const completed=grades.attempts.find(a=>a.id===testId);
 if(completed&&!window.__TIM_PARENT){resultPage(completed);return;}
 draw(header('Évaluation : '+cleanTitle(x.title),window.__TIM_GUEST?'10 questions · consultation seule':window.__TIM_PARENT?'10 questions · essai Parent, correction sans enregistrement':'10 questions · une seule validation définitive')+
 back('Retour à la leçon')+
 '<p class="math-quiz-brief">Lis la question, choisis ta réponse et avance. La note et les explications arrivent à la fin.</p>'+
 '<section class="spx-panel" id="math-quiz"><p>Chargement de l’exercice…</p></section>',()=>openStudy(id,'exercises'));
 wire();
 if(window.__TIM_GUEST){return window.TIM_GUEST_QUESTIONS(testId,root.querySelector('#math-quiz'));}
 const holder=root.querySelector('#math-quiz');
 try{
  const data=await options.task(testId);
  if(!holder?.isConnected)return;
  if(data.completed&&!window.__TIM_PARENT){await refreshProgress();const done=grades.attempts.find(a=>a.id===testId);if(done)resultPage(done);else holder.textContent='Exercice déjà validé : la note est en cours de récupération.';return;}
  const task=data.task;
  if(!task||task.lessonId!==id||!Array.isArray(task.questions)||task.questions.length!==10)throw Error('Exercice incomplet : dix questions sont nécessaires.');
  // Une seule tentative : vérifier que chaque question contient des choix valides.
  const context=['statement','context','instructions','enonce'].map(k=>task[k]).find(v=>typeof v==='string'&&v.trim())||'';
  const normalizeChoice=v=>String(v).normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
  const validQuestions=task.questions.every(q=>typeof q.prompt==='string'&&q.prompt.trim().length>=10&&Array.isArray(q.choices)&&q.choices.length===4&&q.choices.every(v=>typeof v==='string'&&v.trim())&&new Set(q.choices.map(normalizeChoice)).size===4);
  if(!validQuestions)throw Error('Énoncé ou choix de réponses incomplets. Aucune tentative n’a été utilisée.');
  const dependsOnMissingData=/(programme\s+[AB]|ce programme|la figure|le graphique|le tableau|le schéma|le document|ci-dessus|ci-contre)/i;
  const embeddedData=/(choisir|choisis|soustraire|soustrais|multiplier|multiplie|ajouter|ajoute|on considère|mesure|longueur|coordonnées|données)/i;
  if(!context&&task.questions.some(q=>dependsOnMissingData.test(q.prompt)&&!embeddedData.test(q.prompt)))
   throw Error('Une question renvoie à un programme ou à une figure dont l’énoncé manque. Exercice suspendu, aucune tentative utilisée.');
  // Nouvelle tentative seulement, après vérification du serveur et hors aperçu Parent.
  try{if(!window.__TIM_PARENT)await window.TIM_ANIMATIONS?.playOpening?.();}
  catch(error){console.warn('Animation maths ignorée',error);}
  if(!holder?.isConnected)return;
  holder.innerHTML=(window.__TIM_PARENT?'<h3>Essai Parent</h3>':'<h3>À toi de jouer</h3>')+
   (context?'<section class="spx-panel"><h3>Énoncé à consulter pour les dix questions</h3><p style="white-space:pre-wrap">'+esc(context)+'</p></section>':'')+
   '<p class="math-one-try">'+(window.__TIM_PARENT?'Essai rejouable, sans note ni XP de Tim.':'Une seule validation. Tu peux changer tes réponses jusqu’à l’envoi.')+'</p>'+
   '<form id="math-quiz-form">'+task.questions.map((q,i)=>'<fieldset class="spx-training-question"><legend>Question '+(i+1)+' / '+task.questions.length+'</legend>'+readableMathPrompt(q.prompt)+
    q.choices.map((v,j)=>'<label class="math-choice"><input type="radio" name="mq'+i+'" value="'+j+'"> '+esc(v)+'</label>').join('')+'</fieldset>').join('')+
   '<div class="spx-quiz-navigation"><p id="math-quiz-progress" role="status" aria-live="polite"></p><button type="button" id="math-quiz-prev" class="spx-back">← Question précédente</button> <button type="button" id="math-quiz-next" class="spx-button">Question suivante →</button></div><button type="submit" id="math-quiz-submit" class="spx-button">'+(window.__TIM_PARENT?'Corriger mon essai Parent (0 XP)':'Valider définitivement les 10 réponses')+'</button><p id="math-quiz-status" role="status" aria-live="polite"></p></form>';
  const form=holder.querySelector('#math-quiz-form');
   insertTrainingFigures([...form.querySelectorAll('fieldset.spx-training-question')],task.questions,x?.title);
  const questions=[...form.querySelectorAll('fieldset.spx-training-question')];
  const prev=form.querySelector('#math-quiz-prev'),next=form.querySelector('#math-quiz-next'),submit=form.querySelector('#math-quiz-submit'),progress=form.querySelector('#math-quiz-progress');
  let step=0;
  const showStep=()=>{
   questions.forEach((q,i)=>q.hidden=i!==step);
   prev.hidden=step===0;next.hidden=step===questions.length-1;
   submit.hidden=step!==questions.length-1;
   const answered=questions.filter((q,i)=>form.querySelector('input[name="mq'+i+'"]:checked')).length;
   progress.textContent='Question '+(step+1)+' / '+questions.length+' · '+answered+' réponse(s) renseignée(s) sur '+questions.length;
  };
  prev.onclick=()=>{if(step>0){step--;showStep();}};
  next.onclick=()=>{if(step<questions.length-1){step++;showStep();}};
  form.addEventListener('change',showStep);
  showStep();
  form.onsubmit=async ev=>{
   ev.preventDefault();
   const answers=task.questions.map((q,i)=>{const checked=form.querySelector('input[name="mq'+i+'"]:checked');return checked?Number(checked.value):null;});
   const status=holder.querySelector('#math-quiz-status');
   if(answers.some(a=>a===null)){step=answers.indexOf(null);showStep();status.textContent='Il reste des questions sans réponse. Complète la question '+(step+1)+' avant de valider.';return;}
   if(!window.__TIM_PARENT&&!window.confirm('Valider cet exercice une seule fois ? La note et la correction seront définitives.'))return;
   const buttons=holder.querySelectorAll('button,input');buttons.forEach(b=>b.disabled=true);
   status.textContent=window.__TIM_PARENT?'Calcul de la correction…':'Enregistrement de la note…';
   try{
    if(!task.bankVersion)throw Error('Version du questionnaire manquante : recharge la page avant de valider.');
    if(window.__TIM_PARENT){
     const report=await options.preview(testId,answers,task.bankVersion);
     if(!holder.isConnected)return;
     resultPage(report);
     try{await window.TIM_ANIMATIONS?.playParentResult?.({kind:'training'},report);}catch(error){console.warn('Animation Parent indisponible',error);}
     return;
    }
    const record=await options.submit(testId,answers,task.bankVersion);
    if(!record?.submitted||record.id!==testId||record.bankVersion!==task.bankVersion||!Number.isFinite(record.xp))throw Error('Confirmation serveur incomplète.');
    grades.attempts=[record,...grades.attempts.filter(a=>a.id!==testId)];
    resultPage(record);
    // Montrer les XP confirmés par le serveur, sans recalcul ni écriture.
    try{await window.TIM_ANIMATIONS?.playResult?.({kind:'training'},record);}
    catch(error){console.warn('Animation XP maths ignorée',error);}
   }catch(e){
    if(window.__TIM_PARENT){status.textContent='Essai non enregistré : '+(e.message||'connexion indisponible');buttons.forEach(b=>b.disabled=false);return;}
    await refreshProgress();
    const done=grades.attempts.find(a=>a.id===testId);
    if(done){resultPage(done);return;}
    status.textContent='La validation n’est pas confirmée : '+(e.message||'connexion indisponible')+'. Les réponses sont conservées à l’écran.';
    buttons.forEach(b=>b.disabled=false);
   }
  };
 }catch(e){if(holder?.isConnected){holder.innerHTML='<p>Impossible de charger cette évaluation : '+esc(e.message||'service indisponible')+'. Aucune tentative utilisée.</p>';const retry=document.createElement('button');retry.type='button';retry.className='spx-button';retry.textContent='Réessayer l’évaluation';retry.onclick=()=>viewTraining(id);holder.append(retry);}}
}
function render(element,opts){
 root=element;options=opts||{};all=options.lessons||[];
 bis=all.filter(x=>/^MBIS(?:0[1-9]|1[0-9]|2[0-3])$/.test(x.id||''));
 ent=all.filter(x=>x.subject==='Mathématiques'&&!/^MBIS/.test(x.id||'')&&x.category!=='bis'&&x.category!=='bonus'&&x.kind!=='bonus');
 exercises=options.exercises||[];
 batchGroups=Array.isArray(options.batchGroups)?options.batchGroups:[];
 grades=window.__TIM_MATH_PROGRESS||{status:'loading',attempts:[]};
 home();
 // Accès direct depuis le bonus devoir : afficher la VRAIE séance ENT existante.
 // Aucun nouveau cours ni PDF fabriqué ; le document absent reste signalé.
 if(options.openEntId&&TIM_ENT_NEW.some(x=>x.id===options.openEntId))
  viewTimEnt(options.openEntId);
 // Lien direct vers la sous-leçon BIS depuis une correction.
 else if(options.openLessonId&&lesson(options.openLessonId))openStudy(options.openLessonId,'bis');
 else if(options.openLessonId&&batchGroups.some(g=>g.rows.some(row=>row.id===options.openLessonId)))options.original(options.openLessonId);
 if(options.progress)refreshProgress().then(()=>{if(root&&group&&!selected)category(group);});
}
function renderParentProgress(container){
 if(!window.__TIM_PARENT||!window.__TIM_BRIDGE?.mathTrainingProgress)return;
 const panel=document.createElement('section');panel.className='panel math-parent-progress';
 panel.innerHTML='<h3>Mathématiques — notes et bilans des sous-leçons</h3><div data-math-parent><p>Chargement des résultats…</p></div>';
 container.append(panel);
 const dest=panel.querySelector('[data-math-parent]');
 const renderRecords=()=>{
  const list=grades.attempts||[];
  if(grades.status!=='ok'){dest.textContent='Le suivi des mathématiques est indisponible : '+(grades.message||'réessaie après reconnexion')+'.';return;}
  const misses=list.flatMap(a=>(a.items||[]).filter(q=>!q.correct).map(q=>({id:a.lessonId,prompt:q.prompt,explanation:q.explanation})));
  dest.innerHTML='<p><strong>'+list.length+' / 23</strong> évaluations réalisées. Une validation par sous-leçon ; XP affichés sur chaque copie.</p>'+
   (misses.length?'<p><strong>À retravailler :</strong> '+misses.length+' erreur(s) dans les évaluations réalisées.</p>':'<p>Aucune difficulté relevée dans les évaluations terminées.</p>')+
   list.map(a=>{
    const course=(window.__TIM_DATA?.lessons||[]).find(l=>l.id===a.lessonId);
    const faults=(a.items||[]).filter(it=>!it.correct);
    return '<details class="spx-parent-result"><summary>'+esc(cleanTitle(course?.title||a.lessonId))+' — '+esc(mark20(a))+' · '+esc(Number(a.xp||0))+' XP</summary>'+ 
     (Array.isArray(a.items)&&a.items.length===a.total?(faults.length?'<p><strong>À revoir :</strong> '+esc(faults.map(v=>v.prompt).join(' ; '))+'</p><p>Leçon conseillée : '+esc(cleanTitle(course?.title||a.lessonId))+' (BIS et ENT du même chapitre).</p>':'<p>Toutes les réponses sont correctes.</p>'):'<p>Le détail de cette correction est momentanément indisponible.</p>')+
     (a.items||[]).map(it=>'<p>'+esc(it.prompt)+' — '+(it.correct?'correct':'incorrect')+'<br>Tim : '+esc(it.response)+' ; attendu : '+esc(it.expected)+'<br>'+esc(it.explanation)+'</p>').join('')+
    '</details>';
   }).join('')+
   '<button type="button" class="spx-button" data-math-refresh>Actualiser les notes</button>';
  const b=dest.querySelector('[data-math-refresh]');b.onclick=async()=>{b.disabled=true;await loadParent(true);};
 };
 let loadingParent=false,lastFingerprint='';
 const loadParent=async(force=false)=>{
  if(loadingParent)return;
  loadingParent=true;
  try{
   const response=await window.__TIM_BRIDGE.mathTrainingProgress();
   grades={status:'ok',attempts:response.attempts||[]};
  }catch(e){grades={status:'error',attempts:[],message:e.message};}
  const fingerprint=JSON.stringify(grades);
  if(force||fingerprint!==lastFingerprint){lastFingerprint=fingerprint;renderRecords();}
  loadingParent=false;
 };
 loadParent(true);
 // Espace Parent actualisé automatiquement, sans toucher à une tentative.
 const parentRefreshTimer=setInterval(()=>{
  if(!panel.isConnected){clearInterval(parentRefreshTimer);return;}
  if(!document.hidden)loadParent(false);
 },60000);
}
window.TIM_MATH_PATH={render,renderParentProgress};
})();