/* Références pédagogiques générales de troisième. Aucun document ENT ni
 * résultat individuel dans ce fichier. Les termes sont sélectionnés selon
 * le contenu réel de la fiche. Révision locale, jamais de note ni de XP. */
(function(){'use strict';
const BANK={"Mathématiques":[["Triangle semblable","Deux triangles dont les angles correspondants sont égaux et les longueurs correspondantes proportionnelles.","triangles? semblable|triangles? similaires"],["Agrandissement","Transformation qui multiplie toutes les longueurs par un même nombre supérieur à 1.","agrandissement|agrandir"],["Réduction","Transformation qui multiplie toutes les longueurs par un nombre strictement compris entre 0 et 1.","reduction"],["Coefficient de proportionnalité","Nombre par lequel on multiplie une valeur pour obtenir la valeur correspondante.","coefficient|proportionnal"],["Aire","Mesure d'une surface, exprimée en unités carrées, par exemple cm².","aire|aires"],["Volume","Mesure de l'espace occupé, exprimée en unités cubes, par exemple cm³.","volume"],["Théorème de Thalès","Dans une configuration de deux droites sécantes coupées par des parallèles, les côtés correspondants des triangles sont proportionnels.","thales"],["Réciproque","Énoncé obtenu en échangeant hypothèse et conclusion d'une implication ; sa vérité doit être établie.","reciproque"],["Hypoténuse","Côté opposé à l'angle droit dans un triangle rectangle ; c'est le plus long.","hypotenuse|pythagore"],["Théorème de Pythagore","Dans un triangle rectangle, le carré de l'hypoténuse est égal à la somme des carrés des deux autres côtés.","pythagore"],["Équation","Égalité contenant une ou plusieurs inconnues ; résoudre consiste à trouver les valeurs qui rendent l'égalité vraie.","equation"],["Inconnue","Nombre que l'on cherche, généralement représenté par une lettre.","inconnue|equation"],["Membre","Expression située d'un côté du signe égal.","membre|equation"],["Développer","Transformer un produit en somme ou différence à l'aide de la distributivité.","developp|distributiv"],["Factoriser","Transformer une somme ou différence en produit en mettant en évidence un facteur commun, par exemple.","factoris"],["Expression littérale","Expression mathématique contenant des lettres qui représentent des nombres.","litteral|expression"],["Identité remarquable","Égalité algébrique vraie pour toutes les valeurs des lettres concernées, par exemple (a+b)²=a²+2ab+b².","identite remarquable"],["Fraction","Quotient de deux nombres dont le dénominateur est non nul.","fraction"],["Numérateur","Nombre écrit au-dessus du trait de fraction.","numerateur|fraction"],["Dénominateur","Nombre non nul écrit au-dessous du trait de fraction.","denominateur|fraction"],["Puissance","Produit de facteurs égaux : aⁿ est le produit de n facteurs a lorsque n est un entier positif.","puissance|exposant"],["Nombre premier","Entier naturel supérieur à 1 ayant exactement deux diviseurs positifs : 1 et lui-même.","premier|diviseur"],["Multiple","Nombre obtenu en multipliant un entier par un autre entier.","multiple|diviseur"],["Diviseur","Entier non nul qui divise un autre entier sans reste.","diviseur|divisibil"],["Programme de calcul","Suite ordonnée d'opérations appliquées à un nombre de départ.","programme.*calcul"],["Fonction","Relation qui associe à chaque nombre de son ensemble de définition une unique image.","fonction|image.*antecedent"],["Probabilité","Nombre entre 0 et 1 qui mesure la chance de réalisation d'un événement dans un modèle aléatoire.","probabil"]],"Français":[["Narrateur","Voix qui raconte une histoire ; elle peut être un personnage ou être extérieure au récit.","narrateur|narration|kafka"],["Point de vue","Manière dont les événements sont perçus et les informations données au lecteur.","point de vue|focalisation|kafka"],["Personnage","Être fictif ou réel représenté dans un récit.","personnage|recit"],["Autobiographie","Récit rétrospectif qu'une personne fait de sa propre vie.","autobiograph"],["Thèse","Opinion ou position que l'auteur défend.","these|argument"],["Argument","Raison avancée pour soutenir ou réfuter une thèse.","argument"],["Exemple","Cas concret qui illustre ou appuie une idée.","exemple|argument"],["Connecteur logique","Mot ou groupe de mots exprimant le lien entre des idées : cause, conséquence, opposition, etc.","connecteur|argumentation"],["Proposition","Groupe de mots organisé autour d'un verbe, généralement conjugué.","proposition|phrase complexe"],["Subordination","Lien de dépendance grammaticale d'une proposition par rapport à une autre.","subordon|phrase complexe"],["Coordination","Lien entre éléments de même fonction, souvent à l'aide d'une conjonction.","coordin|phrase complexe"],["Juxtaposition","Lien entre propositions séparées par un signe de ponctuation, sans mot de liaison.","juxtapos|phrase complexe"],["Plus-que-parfait","Temps composé : auxiliaire à l'imparfait suivi du participe passé ; il exprime notamment une action antérieure à une autre action passée.","plus.que.parfait"],["Imparfait","Temps de l'indicatif souvent employé pour les descriptions, habitudes ou actions en cours dans le passé.","imparfait"],["Participe passé","Forme du verbe employée notamment avec un auxiliaire dans les temps composés.","participe|plus.que.parfait"],["Subjonctif","Mode verbal utilisé notamment pour exprimer le souhait, la nécessité, le doute ou un jugement.","subjonctif"],["Métaphore","Rapprochement entre deux réalités sans outil de comparaison explicite.","metaphore"],["Comparaison","Rapprochement entre deux réalités à l'aide d'un outil comme « comme » ou « tel ».","comparaison"],["Champ lexical","Ensemble de mots se rapportant à un même thème.","champ lexical"],["Image argumentative","Image construite pour défendre une idée ou influencer la réflexion du destinataire.","argument.*image|image.*argument"]],"Histoire-géographie":[["Espace productif","Espace aménagé pour produire des biens ou des services.","espace.*productif|espaces.*productifs"],["Secteur primaire","Activités d'exploitation directe des ressources naturelles, comme l'agriculture.","secteur.*primaire|agricol|productif"],["Secteur secondaire","Activités de transformation des matières premières, notamment l'industrie et la construction.","secteur.*secondaire|industri|productif"],["Secteur tertiaire","Activités de services, comme le commerce, les transports ou l'éducation.","secteur.*tertiaire|service|productif"],["Métropole","Grande ville concentrant population, activités et fonctions de commandement.","metropole|metropolisation"],["Mondialisation","Intensification des échanges et des relations entre les territoires du monde.","mondialisation"],["Mobilité","Déplacement des personnes, des biens ou des informations.","mobilite"],["Aire urbaine","Dans l'ancien zonage de l'Insee, ensemble formé par un pôle urbain et une couronne liée par les déplacements domicile-travail.","aire urbaine"],["Front populaire","Coalition des forces de gauche qui remporte les élections législatives françaises de 1936.","front populaire|matignon"],["Accords de Matignon","Accords conclus en juin 1936 entre représentants patronaux et syndicaux, sous le gouvernement du Front populaire.","matignon|front populaire"],["Régime totalitaire","Régime politique qui cherche à contrôler la société dans son ensemble et supprime les libertés politiques.","totalitaire|nazisme|stalin"],["Propagande","Ensemble de moyens utilisés pour influencer les opinions et comportements.","propagande|totalitaire"],["Antisémitisme","Hostilité, préjugés ou discrimination envers les personnes juives.","antisemit|nazisme"],["Génocide","Actes commis avec l'intention de détruire, en tout ou en partie, un groupe national, ethnique, racial ou religieux.","genocide|shoah"],["Démocratie","Régime dans lequel le pouvoir émane du peuple et s'exerce dans le respect des libertés et du droit.","democratie"],["Armistice","Accord entre belligérants pour suspendre les combats, distinct d'un traité de paix.","armistice"],["Guerre totale","Conflit mobilisant massivement les ressources économiques, humaines et matérielles des sociétés.","guerre totale|premiere guerre"]],"Physique-chimie":[["Atome","Entité constituée d'un noyau entouré d'électrons.","atome"],["Molécule","Assemblage électriquement neutre d'atomes liés entre eux.","molecule|reaction"],["Ion","Atome ou groupe d'atomes ayant gagné ou perdu des électrons et portant une charge électrique.","ion"],["Cation","Ion de charge positive, formé notamment par perte d'électrons.","cation|ion"],["Anion","Ion de charge négative, formé notamment par gain d'électrons.","anion|ion"],["Électron","Particule de charge électrique négative.","electron|atome"],["Proton","Particule de charge électrique positive située dans le noyau atomique.","proton|atome"],["Neutron","Particule électriquement neutre du noyau atomique.","neutron|atome"],["pH","Grandeur caractérisant l'acidité d'une solution ; à température ambiante, pH 7 est neutre dans l'usage scolaire courant.","ph|acidite"],["Acide","Une solution aqueuse acide a un pH inférieur à 7 à température ambiante.","acide|acidite|ph"],["Basique","Une solution aqueuse basique a un pH supérieur à 7 à température ambiante.","basique|base|ph"],["Réactif","Espèce chimique consommée au cours d'une transformation chimique.","reactif|reaction"],["Produit","Espèce chimique formée au cours d'une transformation chimique.","produit|reaction"],["Équation de réaction","Écriture symbolique d'une transformation chimique ; les coefficients assurent la conservation des atomes et de la charge.","equation.*reaction|reaction chimique"],["Coefficient stœchiométrique","Nombre placé devant une formule dans une équation de réaction pour équilibrer la transformation.","coefficient|equation.*reaction"],["Conservation de la masse","Dans un système fermé, la masse totale reste constante au cours d'une transformation chimique.","conservation|masse"],["Masse volumique","Masse par unité de volume : ρ = m/V.","masse volumique"],["Vitesse","Distance parcourue par unité de temps pour une vitesse moyenne : v=d/t.","vitesse"],["Force","Action mécanique pouvant modifier le mouvement ou déformer un objet.","force"]],"SVT":[["Micro-organisme","Organisme microscopique ; certains sont utiles, d'autres pathogènes.","micro.organisme|microbe"],["Microbiote","Ensemble des micro-organismes vivant dans un milieu donné, par exemple l'intestin.","microbiote"],["Pathogène","Qui peut provoquer une maladie.","pathogene|microbe"],["Muqueuse","Tissu qui tapisse certaines cavités de l'organisme en communication avec l'extérieur.","muqueuse|barriere"],["Contamination","Entrée de micro-organismes dans le milieu intérieur après franchissement des barrières naturelles.","contamination"],["Infection","Multiplication de micro-organismes pathogènes dans l'organisme.","infection"],["Asepsie","Ensemble des méthodes visant à empêcher une contamination par des micro-organismes.","asepsie"],["Antisepsie","Élimination ou réduction des micro-organismes sur des tissus vivants à l'aide d'un antiseptique.","antisepsie"],["Antibiotique","Substance qui inhibe ou détruit certaines bactéries ; elle n'agit pas contre les virus.","antibiotique"],["Antibiogramme","Test de laboratoire évaluant la sensibilité d'une bactérie à différents antibiotiques.","antibiogramme"],["Hématie","Globule rouge transportant principalement le dioxygène grâce à l'hémoglobine.","hematie|sang"],["Leucocyte","Globule blanc participant aux défenses immunitaires.","leucocyte|sang|immunitaire"],["Inflammation","Réponse immunitaire locale souvent caractérisée par rougeur, chaleur, gonflement et douleur.","inflammation"],["Phagocytose","Mécanisme par lequel certaines cellules englobent puis dégradent des éléments étrangers.","phagocytose|phagocyte"],["Antigène","Élément reconnu par certains récepteurs du système immunitaire.","antigene|anticorps"],["Anticorps","Protéine produite par des plasmocytes qui se lie spécifiquement à un antigène.","anticorps|lymphocyte"],["Lymphocyte B","Cellule immunitaire pouvant se différencier en plasmocyte producteur d'anticorps ou en cellule mémoire.","lymphocyte|anticorps"],["Lymphocyte T cytotoxique","Cellule immunitaire pouvant reconnaître et détruire certaines cellules infectées.","lymphocyte|cellules infectees"],["Mémoire immunitaire","Capacité du système immunitaire adaptatif à répondre plus rapidement et efficacement lors d'une nouvelle rencontre avec un antigène.","memoire|lymphocyte"]],"Anglais":[["Preterite / simple past","Prétérit simple : temps utilisé pour un événement situé dans un passé révolu. Exemple : I visited London.","preterit|pre[t]?erite|simple past|biograph"],["Did","Auxiliaire du prétérit dans les questions et négations ; le verbe principal revient à sa base.","did|preterit"],["Irregular verb","Verbe irrégulier : son passé ne se forme pas simplement avec -ed. Go → went.","irregular|irregulier|preterit"],["Past continuous","Prétérit en be + -ing : was/were + forme en -ing, notamment pour une action en cours dans le passé.","continuous|simultane|was playing|were"],["Biography","Biographie : récit de la vie d'une personne.","biograph|artist"],["Was born","Est né(e) ; forme passée de be born.","born|biograph"],["Artist","Artiste.","artist|musique"],["Lyrics","Paroles d'une chanson.","lyric|song|musique"],["Protest song","Chanson de protestation, qui exprime un désaccord ou dénonce une situation.","protest|song"],["Raise awareness","Sensibiliser, faire prendre conscience d'un problème.","awareness|protest"],["Rhyme","Rime, ressemblance des sons à la fin de mots.","rhyme|rap"],["Rhythm","Rythme.","rhythm|rap"],["Genre","Genre musical ou artistique.","genre|reggae|musique"],["Origin","Origine.","origin|origine"],["Kindness","Gentillesse : nom dérivé de kind (gentil) avec -ness.","kindness|personnalite|ness"],["Happiness","Bonheur : nom dérivé de happy (heureux) avec -ness et changement y → i.","happiness|ness"],["Neither","Ni l'un ni l'autre ; dans une réponse d'accord négative : Neither do I.","neither|similitude"],["So do I","Moi aussi, en réponse à une affirmation au présent simple avec un verbe ordinaire.","so do i|similitude"]],"Espagnol":[["Autorretrato","Autoportrait : portrait que l'artiste fait de lui-même.","autorretrato|frida|autoportrait"],["Pintora / pintor","Peintre (féminin / masculin).","pintor|frida|kahlo"],["Cuadro","Tableau, peinture.","cuadro|frida|kahlo"],["Nació","Il ou elle est né(e), passé simple du verbe nacer.","nacio|frida|biograph"],["Dolor","Douleur.","dolor|frida"],["¿Quién?","Qui ? Mot interrogatif avec accent.","quien|interrogat"],["¿Dónde?","Où ? Mot interrogatif avec accent.","donde|interrogat"],["¿Cómo?","Comment ? Mot interrogatif avec accent.","como|interrogat"],["¿Qué?","Quoi ? Que ? Quel ? Selon le contexte.","que|interrogat"],["Ser","Être, notamment pour l'identité, l'origine ou les caractéristiques.","\\bser\\b|identite"],["Estar","Être, notamment pour un état ou un lieu.","estar|etat"],["Tener","Avoir ; sert notamment à exprimer l'âge.","tener|edad"],["Gustar","Plaire : me gusta + nom singulier ou infinitif ; me gustan + nom pluriel.","gustar|gusta|gustos"],["Llamarse","S'appeler.","llamarse|llamo"],["Adjetivo","Adjectif, mot qui qualifie un nom et s'accorde généralement en genre et en nombre.","adjetiv|adjectif"],["Presente","Présent de l'indicatif.","presente|present|conjugaison"],["Pretérito indefinido","Passé simple espagnol, notamment pour une action achevée située dans le passé.","preterito|indefinido|nacio"],["Pronombre personal","Pronom personnel, par exemple yo, tú, él, nosotros.","pronombre|pronom"]],"EMC":[["Citoyenneté","Appartenance à une communauté politique et exercice de droits et de devoirs.","citoyen"],["Laïcité","Principe garantissant la liberté de conscience, la neutralité de l'État et l'égalité devant la loi.","laicite"],["Liberté","Possibilité d'agir dans le respect de la loi et des droits d'autrui.","liberte"],["Égalité","Principe selon lequel chacun dispose des mêmes droits et est soumis aux mêmes règles de droit.","egalite"],["Fraternité","Idéal de solidarité et d'entraide entre les personnes.","fraternite"],["Discrimination","Traitement défavorable fondé sur un critère interdit par la loi.","discrimination"]]};
const normalize=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const E=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=String(txt);if(cls)e.className=cls;return e;};
const button=(txt,fn)=>{const b=E('button',txt,'plain');b.type='button';b.style.minHeight='44px';b.addEventListener('click',fn);return b;};
function textOf(x){
 if(!x)return '';
 if(Array.isArray(x))return x.map(textOf).join(' ');
 if(typeof x==='string')return x;
 if(typeof x!=='object')return '';
 return ['title','chapter','topic','summary','original','originalText','originalContent','rule','blocks','h','body','items','rows','text','steps','examples','terms','vocab','help','simple','example','audioPhrases','fr'].map(k=>textOf(x[k])).join(' ');
}
// Les thèmes sont des compléments généraux rédigés séparément des sources ENT.
function context(subject,lessons=[]){
 const rows=Array.isArray(lessons)?lessons:[lessons];
 const bank=window.TIM_STUDY_TOPICS||[];
 const titles=normalize(rows.map(l=>[l?.title,l?.topic].filter(Boolean).join(' ')).join(' '));
 const chapters=normalize(rows.map(l=>l?.chapter||l?.group||'').join(' '));
 const actual=normalize(textOf(rows));
 const emc=subject==='Histoire-géographie'&&/\bemc\b|enseignement moral et civique/.test(titles+' '+chapters);
 const relevant=bank.filter(t=>t.subject===(emc?'EMC':subject));
 const hits=(value)=>relevant.filter(t=>new RegExp(t.match,'i').test(value));
 for(const [scope,value] of [['notion',titles],['chapitre',chapters],['contenu',actual]]){
  const found=hits(value);if(found.length)return {scope,topics:found};
 }
 return {scope:'matiere',topics:relevant};
}
const scopeNote=c=>c.scope==='matiere'?'Révision générale de la matière : le thème précis de cette séance n’est pas établi. Aucun contenu du professeur n’est reconstitué.':c.scope==='chapitre'?'Révision du chapitre indiqué, sans prétendre reconstituer le déroulement de la séance.':'Complément de révision portant sur les notions repérées dans la fiche ; distinct du cours du professeur.';
function entries(subject,lessons=[],all=false){
 const rows=Array.isArray(lessons)?lessons:[lessons], body=normalize(textOf(rows));
 const matches=new Map();
 const add=(a,b)=>{if(typeof a!=='string'||typeof b!=='string')return;a=a.trim();b=b.trim();if(a&&b&&a.length<=130&&b.length<=700&&!matches.has(normalize(a)))matches.set(normalize(a),{term:a,definition:b});};
 const selection=context(subject,rows);
 for(const [a,b,re] of BANK[subject]||[])if(all||new RegExp(re,'i').test(body))add(a,b);
 const bank=all?(window.TIM_STUDY_TOPICS||[]).filter(t=>t.subject===subject):selection.topics;
 for(const topic of bank)for(const [a,b] of topic.terms||[])add(a,b);
 for(const l of rows){
  for(const key of ['terms','vocab','vocabulary','dictionary','glossary','lexicon']){
   if(!Array.isArray(l?.[key]))continue;
   for(const v of l[key])if(Array.isArray(v))add(v[0],v[1]);else if(v&&typeof v==='object')add(v.term||v.es||v.en||v.word,v.definition||v.fr||v.meaning);
  }
  for(const v of l?.audioPhrases||[])if(v&&typeof v==='object')add(v.text,v.fr);
  for(const b of l?.blocks||[]){
   if(!/lexique|vocabulaire|dictionnaire|d[eé]finitions|mots.cl[eé]s/i.test(String(b.h||b.title||'')))continue;
   for(const r of b.rows||[])if(Array.isArray(r)&&r.length===2)add(r[0],r[1]);
   for(const item of b.items||[])if(typeof item==='string'){
    const m=item.match(/^([^:—=]{1,90})\s*(?: : | — | = |:\s+)\s*(.+)$/);if(m)add(m[1],m[2]);
   }
  }
 }
 if(subject==='Espagnol')for(const v of window.__TIM_DATA?.vocab||[]){if(all||body.includes(normalize(v.es)))add(v.es,v.fr);}
 return [...matches.values()];
}
function dictionary(subject,lessons=[],all=false){
 const box=E('section',undefined,'panel tim-study-dictionary');box.dataset.subject=subject;
 box.append(E('h3',all?'Dictionnaire — '+subject:'Dictionnaire de la leçon'),E('p','Définitions et traductions utiles à la compréhension. Références de révision, distinctes du cours original.','small'));
 const rows=entries(subject,lessons,all);
 if(!all)box.append(E('p',scopeNote(context(subject,lessons)),'small'));
 if(!rows.length){box.append(E('p','Aucun terme suffisamment précis n’a été identifié dans cette fiche. Consulte le dictionnaire de la matière.','small'));return box;}
 const input=E('input',undefined,'search');input.type='search';input.placeholder='Rechercher un mot';input.setAttribute('aria-label','Rechercher un mot du dictionnaire');
 const list=E('dl',undefined,'tim-study-terms');list.style.cssText='display:grid;gap:6px;overflow-wrap:anywhere;margin:12px 0';
 const draw=()=>{list.replaceChildren();const q=normalize(input.value);for(const r of rows.filter(r=>!q||normalize(r.term+' '+r.definition).includes(q))){
 const dt=E('dt',r.term);dt.style.fontWeight='800';const dd=E('dd',r.definition);dd.style.cssText='margin:0 0 9px;padding-bottom:8px;border-bottom:1px solid currentColor';list.append(dt,dd);}
 if(!list.children.length)list.append(E('p','Aucun mot correspondant.'));};
 box.append(input,list);input.addEventListener('input',draw);draw();return box;
}
function practice(subject,lessons){
 const box=E('section',undefined,'panel tim-study-practice');
 const c=context(subject,lessons);
 box.dataset.scope=c.scope;
 const unique=new Map();
 const bank=window.TIM_STUDY_TOPICS||[];
 for(const t of c.topics)for(const [index,row] of (t.questions||[]).entries()){
  const question=row[0],k=normalize(question).replace(/\s+/g,' ').trim();
  if(question&&!unique.has(k))unique.set(k,{question,topic:t.title,ref:{topic:bank.indexOf(t),index}});
 }
 const rows=[...unique.values()];
 box.append(E('h3','Entraînement libre — comprendre et appliquer'),E('p',scopeNote(c),'small'),
  E('p','Séries de dix questions inédites dans ce module, sans note ni XP. Relis le corrigé après avoir essayé ; tu peux recommencer.','small'));
 const memory=E('details',undefined,'tim-study-memory');
 memory.append(E('summary','Mémoriser durablement — 4 rappels'),E('p','Reviens sur la même notion à J+1, J+3, J+7 et J+14. Essaie de retrouver la règle sans regarder, explique-la, puis applique-la à une question différente.'));
 const day=(Array.isArray(lessons)?lessons:[lessons]).map(l=>String(l?.date||'').slice(0,10)).filter(v=>/^20\d{2}-\d{2}-\d{2}$/.test(v)).sort().at(-1);
 if(day){const d=new Date(day+'T12:00:00Z');if(Number.isFinite(d.getTime())){const list=E('ul');for(const n of [1,3,7,14]){const next=new Date(d);next.setUTCDate(next.getUTCDate()+n);list.append(E('li','J+'+n+' : '+new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'long',timeZone:'UTC'}).format(next)));}memory.append(list);}}
 memory.append(E('p','Rappels conseillés, sans note, XP ni suivi enregistré. Les évaluations et défis utilisent des énoncés distincts.','small'));box.append(memory);
 if(rows.length<10){box.append(E('p','La banque de révision spécifique est encore insuffisante.'));return box;}
 const pool=E('div');box.append(pool);let cursor=0;
 const render=()=>{
  pool.replaceChildren();const tasks=Array.from({length:10},(_,i)=>rows[(cursor+i)%rows.length]);cursor=(cursor+10)%rows.length;
  pool.append(E('p','10 questions · '+rows.length+' disponibles dans cette sélection.','small'));
  let correctionPromise=null;
  const getCorrections=()=>{
   if(!correctionPromise){
    const api=window.__TIM_BRIDGE?.studyPracticeCorrections;
    if(typeof api!=='function')return Promise.reject(Error('Service indisponible.'));
    correctionPromise=api(tasks.map(x=>x.ref)).then(result=>{
     if(!Array.isArray(result?.corrections)||result.corrections.length!==10)throw Error('Corrigés incomplets.');
     return result.corrections;
    }).catch(error=>{correctionPromise=null;throw error;});
   }
   return correctionPromise;
  };
  tasks.forEach((r,i)=>{
   const section=E('section',undefined,'tim-study-question');section.style.cssText='padding:12px 0;border-top:1px solid currentColor';
   section.append(E('p',r.topic,'small'),E('h4',(i+1)+'. '+r.question));
   if(!window.__TIM_GUEST){
    const field=E('textarea',undefined,'answer');field.rows=2;field.setAttribute('aria-label','Réponse libre '+(i+1));
    const details=E('details'),answer=E('div',undefined,'tim-study-correction');
    details.append(E('summary','Comparer avec le corrigé'),answer);
    details.addEventListener('toggle',async()=>{
     if(!details.open||answer.dataset.loaded==='1')return;
     answer.textContent='Chargement du corrigé…';
     try{
      const data=(await getCorrections()).find(x=>x.topic===r.ref.topic&&x.index===r.ref.index);
      if(!data?.answer||!data?.why)throw Error('Corrigé introuvable.');
      answer.replaceChildren(E('strong','Réponse : '+data.answer),E('p','Explication : '+data.why),E('p','Compare ton raisonnement, pas seulement la formulation.','small'));
      answer.dataset.loaded='1';
     }catch{answer.textContent='Corrigé momentanément indisponible. Ferme et rouvre ce panneau pour réessayer.';}
    });
    section.append(field,details);
   }
   pool.append(section);
  });
  if(window.__TIM_GUEST)pool.append(E('p','Consultation uniquement : aucune saisie, note ni correction.','small'));
 };
 box.insertBefore(button('Nouvelle série de 10 questions',render),pool);render();return box;
}
function complement(subject,lessons){
 const c=context(subject,lessons);
 const box=E('section',undefined,'panel tim-study-complement');
 box.dataset.scope=c.scope;
 box.append(E('h3','Complément pédagogique — méthode et exemple'),E('p',scopeNote(c),'small'));
 for(const topic of c.topics){
  const part=E('details');part.open=c.topics.length===1;
  part.append(E('summary',topic.title),E('h4','Méthode étape par étape'));
  const list=E('ol');for(const line of topic.method||[])list.append(E('li',line));part.append(list);
  part.append(E('h4','Exemple résolu'),E('p',topic.example));
  const terms=E('ul');for(const [term,definition] of topic.terms||[])terms.append(E('li',term+' : '+definition));part.append(terms);
  box.append(part);
 }
 if(!c.topics.length)box.append(E('p','Aucun complément fiable préparé pour cette matière.'));
 return box;
}
// La correction enregistrée ne change jamais. Les règles ci-dessous sont
// seulement une aide de lecture après ouverture d'une correction autorisée.
function correctionHelp(subject,prompt,explanation){
 const q=normalize(prompt),e=normalize(explanation);
 if(subject==='Anglais'){
  if(/truck driver/.test(q))return 'Truck signifie camion et driver conducteur : le groupe nominal se traduit par chauffeur de camion.';
  if(/at church/.test(q))return 'Church signifie église. Dans cette expression, at indique un lieu : à l’église.';
  if(/beginning.*career/.test(q))return 'Beginning signifie début ; career signifie carrière. His indique le possesseur masculin, donc « de sa carrière ».';
  if(/chronological connector|\bthen\b/.test(q+' '+e))return 'Pour ordonner des événements : first (d’abord), then (ensuite), later (plus tard). Choisis selon la chronologie.';
  if(/after did|negative past|did not|didn.t|correct question|\bauxiliary\b/.test(q+' '+e))return 'Did ou did not porte la marque du passé. Le verbe principal reste à sa base (sans -ed ni forme irrégulière passée).';
  if(/form of .?be|he, she and it|\bwas\b|\bwere\b/.test(q+' '+e))return 'Au prétérit de be : I/he/she/it → was ; you/we/they → were. Contrairement aux verbes ordinaires, be n’utilise pas did pour ses questions.';
  if(/irregular|past of|simple past|past form/.test(q+' '+e))return 'Le prétérit situe une action achevée dans le passé. Pour un verbe irrégulier, on apprend sa deuxième forme ; pour un verbe régulier, on ajoute généralement -ed.';
  if(/superlativ|comparativ|more.*than|\bthan\b/.test(q+' '+e))return 'Comparatif : adjectif court + -er ou more + adjectif long, suivi de than. Superlatif : the + -est ou the most + adjectif. Attention aux irréguliers.';
 }
 if(subject==='Mathématiques'){
  if(/aire|surface/.test(q)&&/coefficient|agrandi|reduction|semblable/.test(q+' '+e))return 'Étape 1 : identifier k, le rapport des longueurs. Étape 2 : calculer k². Étape 3 : multiplier l’aire initiale par k² ; garder une unité carrée.';
  if(/volume/.test(q)&&/coefficient|agrandi|reduction/.test(q+' '+e))return 'Le volume est multiplié par k³, pas k ni k². Calcule d’abord le cube du coefficient, puis multiplie le volume initial.';
  if(/coefficient|homologue|correspondant|semblable|thales/.test(q+' '+e))return 'Repère les côtés homologues. Écris les rapports dans le même ordre et avec des unités compatibles ; justifie la proportionnalité avant de conclure.';
  if(/resous|equation|deux membres/.test(q+' '+e))return 'Isole x en effectuant la même opération dans les deux membres. Remplace ensuite x par le résultat dans l’égalité de départ pour vérifier.';
  if(/exposant|puissance/.test(q+' '+e))return 'Pour des puissances de même base, additionne les exposants lors d’un produit et soustrais-les lors d’un quotient. Vérifie le signe de l’exposant final.';
  if(/fraction|numerateur|denominateur/.test(q+' '+e))return 'Vérifie le signe du résultat, puis simplifie les facteurs communs. Pour une addition, utilise d’abord un dénominateur commun.';
 }
 if(subject==='Espagnol'){
  if(/nacio|nacer|pasado|pass[eé] simple|preterito/.test(q+' '+e))return 'Repère le sujet et le temps. Au passé simple espagnol, la 3e personne des verbes réguliers en -er/-ir se termine par -ió ; les verbes irréguliers s’apprennent séparément.';
  if(/interrogat|donde|quien|como/.test(q+' '+e))return 'Les mots interrogatifs portent un accent lorsqu’ils servent à poser une question ; en espagnol, la question commence par ¿ et finit par ?.';
 }
 if(subject==='Histoire-géographie'&&/secteur|espace productif|filiere|productif/.test(q+' '+e))return 'Classe l’activité selon ce qu’elle fait : produire une ressource (primaire), transformer/fabriquer (secondaire), fournir un service (tertiaire). Puis justifie par l’activité concrète.';
 if(subject==='Physique-chimie'&&/equilibr|reaction|atome/.test(q+' '+e))return 'Fais un tableau des éléments à gauche et à droite. Multiplie les indices de chaque formule par son coefficient ; ajuste uniquement les coefficients et vérifie le bilan.';
 return '';
}
function menu(root){
 if(!root||root.querySelector('[data-tim-study-menu]'))return;
 const host=root.querySelector('.tool-placeholder');if(!host)return;
 host.replaceChildren();host.dataset.timStudyMenu='1';host.style.cssText='grid-column:1/-1;min-width:0';
 const controls=E('div',undefined,'grid two');const panel=E('div');
 for(const subject of Object.keys(BANK).filter(s=>s!=='Espagnol'))controls.append(button(subject,()=>panel.replaceChildren(dictionary(subject,[],true))));
 host.append(controls,panel);
}
window.TIM_STUDY_TOOLS={entries,context,dictionary,practice,complement,correctionHelp,menu};
})();
