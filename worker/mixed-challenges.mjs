/* Défis pédagogiques mélangés de Tim — nouveau référentiel privé.
   Entrée en vigueur : samedi 14/11 (week-end) et lundi 16/11 (quotidien).
   Les anciennes missions et leurs copies ne sont jamais remplacées.
   Les réponses et barèmes ne sont importés que côté serveur. */
import {weekId,monday,parisDay} from '../functions/missions-v18.mjs';
import {ENGLISH_QUESTIONS} from './english-questions.mjs';
import {EXTRA_ENGLISH_QUESTIONS} from './english-extra.mjs';
import {SVT_QCM,SVT_WRITTEN} from './svt-questions.mjs';
import {HG_QCM,HG_WRITTEN} from './hg-questions.mjs';
import {FR_QCM,FR_WRITTEN} from './fr-questions.mjs';
import {sameShortAnswer,numericEquivalent} from './short-answer-equivalence.mjs';
import {numericMathAnswerMatches} from './math-answer-equivalence.mjs';
import {SUNDAY_BILAN_20261115} from './sunday-bilan-20261115.mjs';
import {sunday40Id,buildSunday40,sundayDatesThrough,SUNDAY40_ROLLOUT} from './sunday-40.mjs';
import {frozenSunday40} from './sunday40-frozen-20261220.mjs';
import {EXTRA_BANKS} from './mixed-extra-banks.mjs';

const n=(s)=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 .replace(/[¿?¡!.,;:]/g,'').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
const dayString=s=>s.slice(0,4)+'-'+s.slice(4,6)+'-'+s.slice(6,8);
const validDay=s=>/^20\d{6}$/.test(s)&&!Number.isNaN(new Date(dayString(s)+'T12:00:00Z').getTime())&&
 new Date(dayString(s)+'T12:00:00Z').toISOString().slice(0,10)===dayString(s);
const addDays=(s,days)=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);};
const mc=(q,options,right,why,extra={})=>({type:'mc',format:'mc',q,options,right,why,...extra});
const txt=(q,right,why,format='short',also=[],extra={})=>({type:'text',format,q,right,also,why,...extra});
const reason=(q,methods,right,parts,answer,unit,why,extra={})=>({
 type:'reason',format:'reason',q,methods,right,parts,answer:String(answer),unit,
 why,calcLabel:'Écris ton calcul et ses étapes.',conclusionLabel:'Rédige une phrase de conclusion.',...extra
});
const B={
 es:{
  mc:[
   ()=>mc('Elige la forma correcta: « Nosotros ... quince años ».',['tengo','tenemos','tienen','tenéis'],1,'Avec nosotros, tener se conjugue tenemos.',{fr:'Choisis la forme correcte de tener (avoir) pour « nous ». Phrase : « Nous ... quinze ans ».'}),
   ()=>mc('Elige la forma correcta: « Yo ... al colegio ».',['va','voy','vas','vamos'],1,'Ir au présent avec yo donne voy.',{fr:'Choisis la bonne forme de ir (aller). Phrase : « Je ... au collège ».'}),
   ()=>mc('Elige la frase negativa correcta.',['Yo no nunca estudio.','Nunca estudio los domingos.','Yo nada estudio nunca.','No nada estudio.'],1,'Nunca peut se placer avant le verbe : Nunca estudio los domingos.',{fr:'Choisis la phrase négative espagnole correctement construite.'}),
   ()=>mc('Elige la conjugación de HACER con « él ».',['haces','hacen','hace','hago'],2,'Le verbe hacer avec él donne hace.',{fr:'Choisis la conjugaison de hacer (faire) avec « il ».'}),
   ()=>mc('¿Qué frase expresa una oposición « non… mais » ?',['No voy hoy, sino mañana.','No voy hoy y mañana.','Voy hoy también.','Voy hoy siempre.'],0,'Sino oppose deux éléments après une négation.',{fr:'Quelle phrase exprime l’opposition « non… mais » ?'})
  ],
  fill:[
   ()=>txt('Completa: « Yo ___ quince años » (tener, presente).','tengo','Avec yo, le présent de tener est tengo.','fill',[],{fr:'Complète avec tener (avoir) au présent. Phrase : « J’... quinze ans ».'}),
   ()=>txt('Completa: « Nosotros ___ al colegio » (ir, presente).','vamos','Avec nosotros, ir devient vamos.','fill',[],{fr:'Complète avec ir (aller) au présent. Phrase : « Nous ... au collège ».'}),
   ()=>txt('Completa: « No estudio el lunes, ___ el martes ».','sino','Après no, sino marque une opposition : non lundi, mais mardi.','fill',[],{fr:'Complète : « Je n’étudie pas le lundi, mais le mardi ». Trouve en espagnol le mot de liaison.'}),
   ()=>txt('Completa: « Ella nunca ___ tarde » (llegar, presente).','llega','Le sujet ella impose la terminaison -a de llegar.','fill',[],{fr:'Complète avec llegar (arriver) au présent. Phrase : « Elle n’arrive jamais en retard ».'}),
   ()=>txt('Completa: « Vosotros ___ español » (hablar, presente).','habláis','Hablar avec vosotros prend -áis.','fill',[],{fr:'Complète avec hablar (parler) au présent. Phrase : « Vous parlez espagnol ».'}),
   ()=>txt('Completa: « Yo ___ mi mochila » (traer, presente).','traigo','Traer est irrégulier avec yo : traigo.','fill',[],{fr:'Complète avec traer (apporter) au présent. Phrase : « J’apporte mon sac ».'})
  ],
  short:[
   ()=>txt('Traduce al español: « Je vais au collège ».','Voy al colegio','Voy est la forme de ir avec yo.','short',['Yo voy al colegio'],{fr:'Traduis la phrase française en espagnol.'}),
   ()=>txt('Traduce al español: « Je ne vais jamais en cours le samedi ».','Nunca voy a clase el sábado','Nunca exprime jamais ; voy est la conjugaison de ir.','short',['No voy nunca a clase el sábado','No voy a clase nunca el sábado'],{fr:'Traduis en espagnol en utilisant une négation correcte.'}),
   ()=>txt('Traduce al español: « Nous avons quinze ans ».','Tenemos quince años','En espagnol, l’âge se formule avec tener.','short',['Nosotros tenemos quince años'],{fr:'Traduis en espagnol en conjuguant avoir pour « nous ».'}),
   ()=>txt('Traduce al español: « Je ne comprends rien ».','No entiendo nada','No ... nada signifie ne ... rien.','short',[],{fr:'Traduis en espagnol avec la négation « ne… rien ».'}),
   ()=>txt('Traduce al español: « Elle fait ses devoirs ».','Ella hace sus deberes','Hacer prend hace avec ella ; sus signifie ses.','short',['Hace sus deberes'],{fr:'Traduis en espagnol avec faire au présent.'}),
   ()=>txt('Escribe una frase en español para decir: « Je m’appelle Lucía ».','Me llamo Lucía','Le verbe pronominal llamarse s’emploie avec me pour je.','short',['Yo me llamo Lucía'],{fr:'Écris une phrase espagnole signifiant « Je m’appelle Lucía ».'})
  ]
 },
 ma:{
  fill:[
   s=>{const a=7+s%5,b=3+s%4;return txt('Calcule : (−'+a+') + '+b+' = ?',String(b-a),'Dans une somme de signes opposés, on soustrait les valeurs absolues.','fill');},
   s=>{const a=2+s%4,b=3+(s>>2)%3;return txt('Calcule : '+a+'³ = ?',String(a*a*a),'Une puissance 3 signifie multiplier le nombre par lui-même trois fois.','fill');},
   s=>{const a=3+s%4,b=2+(s>>1)%3;return txt('Calcule : '+a+' × ('+b+' + 2) = ?',String(a*(b+2)),'On commence par effectuer le calcul entre parenthèses.','fill');},
   s=>{const a=2+s%3,b=4+s%5;return txt('Réduis : '+a+'x + '+b+'x = ?',(a+b)+'x','On additionne les coefficients des termes de même nature.','fill',[''+(a+b)+' x']);},
   s=>{const a=3+s%4,b=2+s%3;return txt('Calcule : '+a+'/'+(a*b)+' × '+b+' = ?','1','On simplifie la fraction '+a+'/'+(a*b)+' en 1/'+b+', puis on multiplie par '+b+'.','fill',[],{difficulty:'medium'});}
  ],
  short:[
   s=>{const a=2+s%4,b=3+s%5;return txt('Développe puis réduis : '+a+'(x + '+b+').',a+'x + '+(a*b),'La distributivité multiplie chaque terme entre parenthèses par '+a+'.','short',[a+'x+'+(a*b),a+'*x+'+(a*b)]);},
   s=>{const a=3+s%4,b=4+s%3;return txt('Un rectangle mesure '+a+' cm de long et '+b+' cm de large. Donne son périmètre en cm.',String(2*(a+b)),'Le périmètre d’un rectangle est deux fois la somme de sa longueur et de sa largeur.','short',[2*(a+b)+' cm']);},
   s=>{const a=4+s%3,b=5+s%4;return txt('Calcule l’aire d’un rectangle de '+a+' cm sur '+b+' cm, en cm².',String(a*b),'L’aire du rectangle vaut longueur × largeur.','short',[a*b+' cm²',a*b+' cm2']);},
   s=>{const a=2+s%4,b=3+s%4;return txt('Pour x = '+a+', calcule '+b+'x + 1.',String(b*a+1),'Remplace x par la valeur donnée puis multiplie et additionne.','short');},
   s=>{const a=2+s%4;return txt('Écris sous forme de fraction irréductible : '+a+'/'+(2*a)+'.','1/2','Le numérateur et le dénominateur sont divisibles par '+a+'.','short',['0,5','0.5']);}
  ],
  reason:[
   s=>{const a=6+s%5,b=4+(s>>2)%5,v=a*b;return reason(
     'Un rectangle mesure '+a+' cm de long et '+b+' cm de large. Calcule son aire et explique ta méthode.',
     ['Aire = longueur × largeur','Périmètre = 2 × (longueur + largeur)','Utiliser Pythagore'],0,[a,b,'×',v],v,'cm²',
     'L’aire d’un rectangle est le produit de la longueur par la largeur. Ici : '+a+' × '+b+' = '+v+' cm².',
     {diagram:'rectangle',dimensions:[a,b],lesson:null});},
   s=>{const k=1+s%3,a=3*k,b=4*k,c=5*k;return reason(
     'ABC est un triangle rectangle en A. AB = '+a+' cm et AC = '+b+' cm. Calcule BC, l’hypoténuse.',
     ['Théorème de Pythagore','Théorème de Thalès','Aire du triangle'],0,[a*a,b*b,'+',c*c],c,'cm',
     'Pythagore : BC² = AB² + AC² = '+(a*a)+' + '+(b*b)+' = '+(c*c)+'. Donc BC = '+c+' cm.',
     {diagram:'triangle',dimensions:[a,b],lesson:'MBIS06'});},
   s=>{const k=1+s%3,ad=4*k,ab=8*k,ae=3*k,ac=6*k;return reason(
     'Dans le triangle ABC, D est sur [AB] et E sur [AC], dans le même ordre. AD = '+ad+
     ' cm, AB = '+ab+' cm, AE = '+ae+' cm et AC = '+ac+
     ' cm. Les droites (DE) et (BC) sont-elles parallèles ? Justifie.',
     ['Utiliser la réciproque de Thalès','Utiliser Pythagore','Calculer uniquement le périmètre'],0,
     [ad,ab,'÷',ae,ac],'parallèles','',
     'Les points sont alignés dans le même ordre et AD/AB = '+ad+'/'+ab+
     ' = 1/2, tandis que AE/AC = '+ae+'/'+ac+
     ' = 1/2. Les rapports sont égaux : par la réciproque de Thalès, (DE) et (BC) sont parallèles.',
     {lesson:'MBIS16'});},
   s=>{const a=2+s%3,b=3+s%4,v=a*(b+2);return reason(
     'Un programme de calcul demande de prendre '+b+', d’ajouter 2, puis de multiplier le résultat par '+a+'. Quel nombre obtient-on ?',
     ['Calculer ('+b+' + 2) × '+a,'Calculer '+b+' + (2 × '+a+')','Calculer ('+b+' × 2) + '+a],0,[b,2,'+',a,'×',v],v,'',
     'On respecte l’ordre des opérations : ('+b+' + 2) × '+a+' = '+v+'.',{lesson:'MBIS13'});},
   s=>{const a=3+s%4,b=2+s%4,v=2*(a+b);return reason(
     'Le cadre d’une affiche rectangulaire mesure '+a+' cm sur '+b+' cm. Quelle longueur totale de bord faut-il prévoir ?',
     ['Calculer le périmètre : 2 × (L + l)','Calculer l’aire : L × l','Additionner seulement L et l'],0,[a,b,'+',2,'×',v],v,'cm',
     'Le bord correspond au périmètre du rectangle : 2 × ('+a+' + '+b+') = '+v+' cm.',
     {diagram:'rectangle',dimensions:[a,b],lesson:null});}
  ]
 },
 en:{
 mc:[()=>mc("What does happiness mean?",["Le bonheur","La tristesse","La faiblesse","La colère"],0,"Happiness signifie bonheur : happy + -ness.",{lesson:"EN_BIS02"}),
()=>mc("Which sentence uses the past BE-ING?",["I listen to music.","I was listening to music.","I will listen to music.","I have music."],1,"Was listening décrit une action en cours dans le passé.",{lesson:"EN_BIS07"}),
()=>mc("How do you say Moi non plus after I do not like rock?",["So do I","Neither do I","So can I","But I do"],1,"Après une négation au présent : Neither do I.",{lesson:"EN_BIS05"}),
()=>mc("What is the past form of go?",["goed","went","going","gone"],1,"Go devient went au prétérit.",{lesson:"EN_BIS03"})],
 fill:[()=>txt("Complete: Yesterday, I ___ to school. (go)","went","Yesterday désigne le passé : go devient went.",'fill',[],{lesson:"EN_BIS03"}),
()=>txt("Complete: While she ___, the phone rang. (sing)","was singing","She was singing décrit une action en cours.",'fill',[],{lesson:"EN_BIS07"}),
()=>txt("Complete: happy → ___ (a noun)","happiness","Happy devient happiness avec le suffixe -ness.",'fill',[],{lesson:"EN_BIS02"}),
()=>txt("Complete: I like ___ to music. (listen)","listening","Like peut être suivi d’un verbe en -ing.",'fill',[],{lesson:"EN_BIS04"})],
 short:[()=>txt("Write Moi aussi after I like jazz.","So do I","On dit So do I après une affirmation au présent.",'short',[],{lesson:"EN_BIS05"}),
()=>txt("Translate: J’écoutais de la musique.","I was listening to music","Was listening est un prétérit BE-ING.",'short',[],{lesson:"EN_BIS07"}),
()=>txt("Translate: Je suis allé à la plage.","I went to the beach","Went est le prétérit de go.",'short',[],{lesson:"EN_BIS03"}),
()=>txt("Make a noun from kind.","kindness","Kindness est le nom dérivé de kind.",'short',[],{lesson:"EN_BIS02"})]
 },
 pc:{
  mc:[
   ()=>mc('Dans l’atome, quelles particules se trouvent dans le noyau ?',['Électrons et protons','Protons et neutrons','Électrons seuls','Molécules et ions'],1,'Le noyau contient des protons et des neutrons.',{lesson:'PC_BIS01'}),
   ()=>mc('Un atome qui perd un électron devient…',['Un ion négatif','Un atome sans noyau','Un ion positif','Un neutron'],2,'La perte d’une charge négative rend l’ensemble positif.',{lesson:'PC_BIS02'}),
   ()=>mc('Dans une réaction chimique, les réactifs sont…',['À gauche de la flèche','À droite de la flèche','Toujours des gaz','Les résultats obtenus'],0,'Les réactifs sont les substances de départ.',{lesson:'PC_BIS06'}),
   ()=>mc('Dans une molécule de H₂O, combien y a-t-il d’atomes d’oxygène ?',['0','1','2','3'],1,'Sans indice après O, il y a un seul atome d’oxygène.',{lesson:'PC_BIS03'}),
   ()=>mc('Que faut-il conserver quand on équilibre une équation chimique ?',['Le nombre de chaque type d’atome','Le nombre de molécules uniquement','La couleur du liquide','La forme du récipient'],0,'Chaque type d’atome doit être présent en même nombre avant et après.',{lesson:'PC_BIS07'})
  ],
  fill:[
   s=>{const z=6+s%8;return txt('Un atome neutre possède '+z+' protons. Combien possède-t-il d’électrons ?',String(z),'Dans un atome neutre, le nombre d’électrons est égal au nombre de protons.','fill',[],{lesson:'PC_BIS01'});},
   s=>{const z=5+s%6,nn=6+(s>>2)%7;return txt('Un noyau a A = '+(z+nn)+' nucléons et Z = '+z+' protons. Combien de neutrons ?',String(nn),'Neutrons = A − Z = '+(z+nn)+' − '+z+' = '+nn+'.','fill',[],{lesson:'PC_BIS01'});},
   ()=>txt('Complète : un ion de charge positive est un …','cation','Un cation est un ion positif ; un anion est négatif.','fill',['un cation'],{lesson:'PC_BIS02'}),
   ()=>txt('Dans 2 H₂O, combien d’atomes d’hydrogène y a-t-il au total ?','4','Il y a 2 molécules et chacune contient 2 hydrogènes, donc 2 × 2 = 4.','fill',[],{lesson:'PC_BIS03'}),
   ()=>txt('Complète : les produits d’une réaction chimique sont placés à … de la flèche.','droite','Une équation s’écrit réactifs → produits.','fill',['à droite'],{lesson:'PC_BIS06'})
  ],
  short:[
   ()=>txt('Explique en quelques mots ce qu’est un nucléon.','un proton ou un neutron','Le noyau contient des nucléons : protons et neutrons.','short',['proton ou neutron','proton et neutron','les protons et les neutrons'],{lesson:'PC_BIS01'}),
   ()=>txt('Quel est le nom d’un ion négatif ?','anion','Un ion qui gagne des électrons peut devenir négatif : c’est un anion.','short',['un anion'],{lesson:'PC_BIS02'}),
   ()=>txt('Écris la formule chimique du dioxyde de carbone.','CO₂','Le dioxyde de carbone contient 1 carbone C et 2 oxygènes O.','short',['CO2'],{lesson:'PC_BIS03'}),
   ()=>txt('Que peut indiquer l’apparition de bulles pendant une réaction ?','un dégagement de gaz','Des bulles peuvent indiquer qu’un gaz se forme.','short',['formation d’un gaz','un gaz se forme','du gaz'],{lesson:'PC_BIS06'}),
   ()=>txt('Comment appelle-t-on un solide qui apparaît dans une solution pendant un test ?','un précipité','Un précipité est un solide qui se forme dans un liquide lors d’un test.','short',['précipité'],{lesson:'PC_BIS05'})
  ],
  reason:[
   s=>{const z=7+s%6,nn=9+(s>>2)%7,a=z+nn;return reason(
     'Le noyau d’un atome contient A = '+a+' nucléons, dont Z = '+z+' protons. Combien contient-il de neutrons ?',
     ['Soustraire Z du nombre total A','Additionner A et Z','Multiplier A par Z'],0,[a,z,'−',nn],nn,'neutrons',
     'Les nucléons rassemblent protons et neutrons. Neutrons = A − Z = '+a+' − '+z+' = '+nn+'.',
     {diagram:'atom',dimensions:[a,z],lesson:'PC_BIS01'});},
   s=>{const m=2+s%3,v=m*2;return reason(
     'On représente '+m+' molécules d’eau, H₂O. Combien d’atomes d’hydrogène y a-t-il au total ?',
     ['Multiplier le nombre de molécules par 2','Ajouter 1 au nombre de molécules','Compter uniquement les atomes d’oxygène'],0,[m,2,'×',v],v,'atomes',
     'Dans H₂O il y a 2 hydrogènes par molécule : '+m+' × 2 = '+v+' atomes d’hydrogène.',
     {diagram:'water',dimensions:[m],lesson:'PC_BIS03'});},
   s=>{const z=8+s%5,e=z-1;return reason(
     'Un atome possède '+z+' protons et perd 1 électron. Quelle est la charge de l’ion obtenu ?',
     ['La perte d’un électron rend l’ion positif','La perte d’un électron rend l’ion négatif','La charge reste toujours nulle'],0,[z,e,'−',1],'+1','',
     'Un électron porte une charge négative : en perdre un crée un ion de charge +1.',
     {lesson:'PC_BIS02'});},
   s=>{const low=5+s%6,high=low+7+s%5;return reason(
     'Un liquide passe de '+low+' °C à '+high+' °C. De combien de degrés sa température a-t-elle augmenté ?',
     ['Faire température finale − température initiale','Additionner les deux températures','Multiplier les deux températures'],0,[high,low,'−',high-low],high-low,'°C',
     'Variation de température = '+high+' − '+low+' = '+(high-low)+' °C.',
     {lesson:'PC_BIS04'});}
  ]
 }
};
/* Méthode permanente (Benjamin, 26/12/2026) : chaque nouvelle leçon ENT
   remplit aussi défi du jour, défi du samedi et défi du dimanche.
   Leçons de décembre 2026 : physique-chimie courants marins / circulation
   thermohaline (PC_BIS08, cours des 15 et 17/12) et espagnol cámara oculta
   izquierda/derecha (L15, séances des 9 au 17/12). Ces questions entrent
   dans les défis à partir du lundi 28/12/2026 (quotidien), de la semaine
   du 28/12 (samedi) et du dimanche 03/01/2027 (ancien format) : les défis
   déjà attribués, dont le samedi 26/12, ne changent pas. */
const NEW_LESSON_QUESTIONS={
 es:{
  mc:[
   ()=>mc('¿Qué significa « a la izquierda » ?',['À gauche','À droite','Tout droit','Derrière'],0,'Izquierda signifie gauche ; derecha signifie droite.',{fr:'Que signifie « a la izquierda » ?',lesson:'L15'}),
   ()=>mc('Elige la frase correcta para decir « Tourne à droite ».',['Gira a la izquierda.','Sigue todo recto.','Gira a la derecha.','Cruza la calle.'],2,'Girar signifie tourner et derecha signifie droite.',{fr:'Choisis la phrase qui signifie « Tourne à droite ».',lesson:'L15'}),
   ()=>mc('¿Qué significa « todo recto » ?',['À gauche','Tout droit','Au coin de la rue','Près d’ici'],1,'Todo recto signifie tout droit, sans tourner.',{fr:'Que signifie « todo recto » ?',lesson:'L15'})
  ],
  fill:[
   ()=>txt('Completa: « La farmacia está a la ___ » (à gauche).','izquierda','Izquierda signifie gauche ; on dit a la izquierda.','fill',[],{fr:'Complète : « La pharmacie est à gauche ».',lesson:'L15'}),
   ()=>txt('Completa: « Sigue ___ ___ » (tout droit).','todo recto','Seguir todo recto signifie continuer tout droit.','fill',[],{fr:'Complète : « Continue tout droit ».',lesson:'L15'}),
   ()=>txt('Completa: « Gira a la ___ » (à droite).','derecha','Derecha signifie droite ; on dit a la derecha.','fill',[],{fr:'Complète : « Tourne à droite ».',lesson:'L15'})
  ],
  short:[
   ()=>txt('Traduce al español: « Tourne à gauche ».','Gira a la izquierda','Girar signifie tourner et izquierda signifie gauche.','short',[],{fr:'Traduis la phrase française en espagnol.',lesson:'L15'}),
   ()=>txt('Traduce al español: « Va tout droit ».','Sigue todo recto','Seguir todo recto signifie continuer tout droit.','short',['Ve todo recto','Sigue recto'],{fr:'Traduis la phrase française en espagnol.',lesson:'L15'}),
   ()=>txt('Traduce al español: « La boulangerie est à droite ».','La panadería está a la derecha','Panadería signifie boulangerie et derecha signifie droite.','short',[],{fr:'Traduis la phrase française en espagnol.',lesson:'L15'})
  ]
 },
 pc:{
  mc:[
   ()=>mc('Quelle est la cause principale des courants océaniques de surface ?',['La Lune','Le vent','Les marées seules','La pluie'],1,'Les courants de surface sont produits par le vent et déviés par la rotation de la Terre.',{lesson:'PC_BIS08'}),
   ()=>mc('Le Gulf Stream est…',['Un courant de surface chaud','Un courant profond froid','Un vent polaire','Une marée'],0,'Le Gulf Stream transporte de l’eau chaude vers le nord avant de se refroidir et de plonger.',{lesson:'PC_BIS08'}),
   ()=>mc('Dans « thermohaline », que désigne « halin » ?',['La chaleur','Le sel','La profondeur','La vitesse'],1,'Thermo renvoie à la température et halin au sel : la circulation dépend des deux.',{lesson:'PC_BIS08'})
  ],
  fill:[
   ()=>txt('Complète : le grand courant chaud de l’Atlantique Nord s’appelle le …','Gulf Stream','Le Gulf Stream remonte vers le nord, se refroidit puis plonge en profondeur.','fill',['le Gulf Stream'],{lesson:'PC_BIS08'}),
   ()=>txt('Complète : les courants de surface sont déviés par la … de la Terre.','rotation','La rotation de la Terre dévie les courants produits par le vent.','fill',['la rotation'],{lesson:'PC_BIS08'}),
   ()=>txt('Complète : une eau froide et salée est plus … et plonge vers le fond.','dense','Le froid et le sel augmentent la densité : l’eau plonge et alimente la circulation thermohaline.','fill',['denses'],{lesson:'PC_BIS08'})
  ],
  short:[
   ()=>txt('Pourquoi l’eau froide et salée plonge-t-elle vers le fond des océans ?','elle est plus dense','Le froid et le sel rendent l’eau plus dense : elle plonge et renouvelle les eaux profondes.','short',['parce qu’elle est plus dense','sa densité est plus grande','elle est plus lourde'],{lesson:'PC_BIS08'}),
   ()=>txt('Que peut provoquer un excès d’eau douce sur la plongée du Gulf Stream ?','la ralentir ou la bloquer','Un apport d’eau douce diminue la densité et peut ralentir, voire bloquer, la plongée des eaux.','short',['ralentir la plongée','bloquer la plongée','la ralentir','la bloquer'],{lesson:'PC_BIS08'}),
   ()=>txt('Quel rôle jouent les courants marins pour l’énergie solaire reçue par la Terre ?','ils la redistribuent','Les courants transportent l’eau chaude des tropiques vers les pôles et inversement : ils redistribuent l’énergie solaire.','short',['redistribuer l’énergie','ils redistribuent l’énergie solaire','la redistribution de l’énergie'],{lesson:'PC_BIS08'})
  ],
  reason:[
   s=>{const warm=16+s%5,cold=2+s%3;return reason(
     'En remontant vers le nord, l’eau du Gulf Stream passe de '+warm+' °C à '+cold+' °C. De combien de degrés se refroidit-elle ?',
     ['Faire température de départ − température d’arrivée','Additionner les deux températures','Multiplier les deux températures'],0,[warm,cold,'−',warm-cold],warm-cold,'°C',
     'Refroidissement = '+warm+' − '+cold+' = '+(warm-cold)+' °C. En se refroidissant, l’eau devient plus dense et finit par plonger.',
     {lesson:'PC_BIS08'});}
  ]
 }
};
/* Les défis réutilisent les 110 questions BIS d'anglais (côté serveur).
   Les 12 exemples d'origine sont conservés : les nouveaux tirages offrent une
   progression plus variée sans divulguer les réponses avant la validation. */
for(const [chapter,rows] of [...ENGLISH_QUESTIONS,...EXTRA_ENGLISH_QUESTIONS].entries()){
 const lessonId='EN_BIS'+String(chapter+1).padStart(2,'0');
 for(const row of rows){
  if(row[0]==='q'){
   const [_,prompt,correct,wrong,reason]=row;
   B.en.mc.push(()=>mc(prompt,[correct,...wrong],0,reason,{lesson:lessonId}));
  }else if(row[0]==='t'){
   const [_,prompt,correct,reason,alternatives]=row;
   const bank=/_{2,}/.test(prompt)?'fill':'short';
   B.en[bank].push(()=>txt(prompt,correct,reason,bank,alternatives||[],{lesson:lessonId}));
  }
 }
}

/* SVT : banque de défis dérivée des mêmes 140 questions BIS dont les
   réponses sont exclusivement au serveur. Les QCM varient l'ordre des choix. */
B.sv={mc:[],fill:[],short:[]};
for(const [i,rows] of SVT_QCM.entries()){
 for(const [prompt,expected,wrong,why] of rows)B.sv.mc.push(seed=>{
  const pos=seed%4,choices=wrong.slice();choices.splice(pos,0,expected);
  return mc(prompt,choices,pos,why,{lesson:'SVT_BIS'+String(i+1).padStart(2,'0')});
 });
}
for(const [i,rows] of SVT_WRITTEN.entries()){
 for(const [j,[prompt,expected,why,alternatives]] of rows.entries()){
  const format=j%3===0?'fill':'short';
  B.sv[format].push(()=>txt(prompt,expected,why,format,alternatives,{lesson:'SVT_BIS'+String(i+1).padStart(2,'0')}));
 }
}
/* Histoire-géographie : mêmes 160 questions BIS que dans les entraînements,
   corrigées exclusivement sur le serveur. */
B.hg={mc:[],fill:[],short:[]};
for(const [i,rows] of HG_QCM.entries()){
 for(const [prompt,expected,wrong,why] of rows)B.hg.mc.push(seed=>{
  const pos=seed%4,choices=wrong.slice();choices.splice(pos,0,expected);
  return mc(prompt,choices,pos,why,{lesson:'HG_BIS'+String(i+1).padStart(2,'0')});
 });
}
for(const [i,rows] of HG_WRITTEN.entries()){
 for(const [j,[prompt,expected,why,alternatives]] of rows.entries()){
  const format=j%3===0?'fill':'short';
  B.hg[format].push(()=>txt(prompt,expected,why,format,alternatives,{lesson:'HG_BIS'+String(i+1).padStart(2,'0')}));
 }
}
/* Les défis de français reprennent les 220 questions BIS privées. */
B.fr={mc:[],fill:[],short:[]};
for(const [i,rows] of FR_QCM.entries()){
 for(const [prompt,expected,wrong,why] of rows)B.fr.mc.push(seed=>{
  const pos=seed%4,choices=wrong.slice();choices.splice(pos,0,expected);
  return mc(prompt,choices,pos,why,{lesson:'FR_BIS'+String(i+1).padStart(2,'0')});
 });
}
for(const [i,rows] of FR_WRITTEN.entries()){
 for(const [j,[prompt,expected,why,alternatives]] of rows.entries()){
  const format=j%3===0?'fill':'short';
  B.fr[format].push(()=>txt(prompt,expected,why,format,alternatives,{lesson:'FR_BIS'+String(i+1).padStart(2,'0')}));
 }
}
/* EMC (Benjamin, 26/12/2026) : l'EMC entre dans la rotation du défi du
   jour à partir du 04/01/2027. Questions issues des leçons BIS EMC déjà au
   classeur (HG_BIS06 Constitution/valeurs, HG_BIS07 Simone Veil/IVG,
   HG_BIS08 Union européenne), mêmes questions serveur que l'histoire-géo. */
B.em={mc:[],fill:[],short:[]};
for(const i of [5,6,7]){
 for(const [prompt,expected,wrong,why] of HG_QCM[i])B.em.mc.push(seed=>{
  const pos=seed%4,choices=wrong.slice();choices.splice(pos,0,expected);
  return mc(prompt,choices,pos,why,{lesson:'HG_BIS'+String(i+1).padStart(2,'0')});
 });
 for(const [j,[prompt,expected,why,alternatives]] of HG_WRITTEN[i].entries()){
  const format=j%3===0?'fill':'short';
  B.em[format].push(()=>txt(prompt,expected,why,format,alternatives,{lesson:'HG_BIS'+String(i+1).padStart(2,'0')}));
 }
}
const TITLES={es:'Espagnol',ma:'Mathématiques',pc:'Physique-chimie',en:'Anglais',sv:'SVT',hg:'Histoire-géographie',fr:'Français',em:'EMC'};
const BLUEPRINT=[
 [['es','mc'],['ma','reason'],['pc','short'],['es','fill'],['pc','mc'],['ma','fill'],['es','short'],['pc','reason'],['ma','short'],['es','fill']],
 [['ma','reason'],['pc','fill'],['es','short'],['pc','mc'],['ma','fill'],['es','mc'],['ma','reason'],['pc','short'],['es','fill'],['ma','short']],
 [['pc','reason'],['es','fill'],['ma','short'],['pc','mc'],['es','short'],['ma','reason'],['pc','fill'],['es','mc'],['pc','short'],['ma','fill']]
];
function lessonFor(q,subject){
 // La référence doit correspondre à la notion réellement demandée.
 // Aucun cours du professeur n'est inventé pour le périmètre.
 if(q.lesson!==undefined)return q.lesson;
 if(subject==='ma'){
  const prompt=n(q.q);
  if(/rectangle|affiche|perimetre|aire d.un rectangle/.test(prompt))return null;
  if(/fraction|\d+\/\d+/.test(prompt))return 'MBIS02';
  if(/\bpuissance\b|[²³⁴]/.test(q.q))return 'MBIS03';
  if(/developpe|distributivite/.test(prompt))return 'MBIS11';
  if(/reduis|\bx\b|\d+x/.test(prompt))return 'MBIS10';
  if(/programme de calcul/.test(prompt))return 'MBIS13';
  if(/calcule : \(−|calcule : \(-/.test(prompt))return 'MBIS01';
  return 'MBIS19'; // Automatismes numériques uniquement.
 }
 return subject==='es'?'L14':subject==='en'?'EN_BIS07':
  subject==='sv'?'SVT_BIS07':subject==='hg'?'HG_BIS08':
  subject==='fr'?'FR_BIS07':subject==='em'?'HG_BIS06':'PC_BIS01';
}
/* Deux questions d'anglais par défi quotidien à partir du 16 novembre.
   Préserver les questions et copies jusqu'au 15 novembre.
   Anglais ne paraît que dans les missions à partir du 16 novembre. */
const FOUR_BLUEPRINT=BLUEPRINT.map((day,index)=>day.map(([subject,format],position)=>{

 if(index===0&&position===0)return ['en','mc'];
 if(index===0&&position===6)return ['en','short'];
 if(index===1&&position===2)return ['en','short'];
 if(index===1&&position===7)return ['en','short'];
 if(index===2&&position===1)return ['en','fill'];
 if(index===2&&position===8)return ['en','short'];
 return [subject,format];
}));
/* Pour les nouvelles missions à partir du 16/11 : deux questions par
   matière, cinq matières, toujours 2 QCM + 3 remplissages + 3 courtes +
   2 questions de raisonnement par série de dix. */
const FIVE_BLUEPRINT=FOUR_BLUEPRINT.map((day,index)=>day.map(([subject,format],position)=>{
 if(index===0&&position===4)return ['sv','mc'];
 if(index===0&&position===8)return ['sv','short'];
 if(index===1&&position===3)return ['sv','mc'];
 if(index===1&&position===6)return ['pc','reason'];
 if(index===1&&position===9)return ['sv','short'];
 if(index===2&&position===3)return ['sv','mc'];
 if(index===2&&position===9)return ['sv','fill'];
 return [subject,format];
}));
/* Ne jamais changer les défis déjà attribués du 13 au 22 novembre.
   Dès le 23, dix questions pour six matières : deux par quatre
   matières, une pour les deux autres (rotation quotidienne). */
const SIX_BLUEPRINT=FIVE_BLUEPRINT.map((day,i)=>day.map(([subject,format],pos)=>{
 if(i===0&&pos===4)return ['hg','mc'];
 if(i===0&&pos===9)return ['hg','fill'];
 if(i===1&&pos===5)return ['hg','mc'];
 if(i===1&&pos===7)return ['hg','short'];
 if(i===2&&pos===7)return ['hg','mc'];
 if(i===2&&pos===9)return ['hg','fill'];
 return [subject,format];
}));
/* Dès le 30 novembre : sept matières en dix questions. Les journées
   déjà publiées avant cette date sont préservées intégralement. */
const SEVEN_BLUEPRINT=SIX_BLUEPRINT.map((day,index)=>day.map(([subject,format],pos)=>{
 if(index===0&&pos===2)return ['fr','short'];
 if(index===0&&pos===5)return ['fr','fill'];
 if(index===1&&pos===1)return ['fr','fill'];
 if(index===1&&pos===4)return ['fr','fill'];
 if(index===2&&pos===2)return ['fr','short'];
 if(index===2&&pos===6)return ['fr','fill'];
 return [subject,format];
}));
function withFr(id,kind){
 return kind==='daily'?id.slice(4,12)>='20261130':
  kind==='weekly'?id>=weekId('2026-11-30'):
  id>='SUNDAY_20261206';
}
function withHg(id,kind){
 return kind==='daily'?id.slice(4,12)>='20261123':
  kind==='weekly'?id>=weekId('2026-11-23'):
  id>='SUNDAY_20261129';
}
function withSvt(id,kind){
 return kind==='daily'?id.slice(4,12)>='20261116':
  kind==='weekly'?id>=weekId('2026-11-16'):
  id>='SUNDAY_20261122';
}
function withEnglish(id,kind){
 return kind==='daily'?id.slice(4,12)>='20261116':
  kind==='weekly'?id>=weekId('2026-11-16'):
  id>='SUNDAY_20261122';
}
/* Nouvelles leçons de décembre : présentes dans chaque défi du jour et
   chaque défi du samedi à partir du 28/12/2026, en rotation. Avant cette
   date, les questionnaires déjà attribués restent inchangés. */
function withNewLessons(id,kind){
 return kind==='daily'?id.slice(4,12)>='20261228':
  kind==='weekly'?id>=weekId('2026-12-28'):
  id>='SUNDAY_20270103';
}
/* Améliorations pédagogiques du 26/12/2026, entrée en vigueur le
   04/01/2027 (rentrée) : banques élargies espagnol/maths/physique, EMC dans
   le défi du jour, 2 questions ciblées carnet des erreurs. Les défis déjà
   attribués (dont samedi 02/01 et dimanche 03/01 en vacances) ne changent pas. */
const PEDAGO_ROLLOUT='20270104';
function withPedago(id,kind){
 return kind==='daily'?id.slice(4,12)>=PEDAGO_ROLLOUT:
  kind==='weekly'?id>=weekId('2027-01-04'):
  id>='SUNDAY_20270110';
}
const SUBJECT_CODES={Espagnol:'es','Mathématiques':'ma','Physique-chimie':'pc',Anglais:'en',SVT:'sv','Histoire-géographie':'hg','Français':'fr',EMC:'em'};
function selectQuestions(id,kind,errorSeeds=[]){
 const missionNumber=kind==='daily'?Number(id.slice(-2))-(id.startsWith('DAY_20261113_')?3:0):0;
 const newLessons=withNewLessons(id,kind),newUsed={};
 const blueprint=withFr(id,kind)?SEVEN_BLUEPRINT:withHg(id,kind)?SIX_BLUEPRINT:withSvt(id,kind)?FIVE_BLUEPRINT:withEnglish(id,kind)?FOUR_BLUEPRINT:BLUEPRINT;
 let items=kind==='daily'?blueprint[missionNumber-1]:
  kind==='weekly'?[...blueprint[0],...blueprint[1]]:[...blueprint[1],...blueprint[2]];
 const pedago=withPedago(id,kind);
 if(pedago&&kind==='daily'){
  // EMC : une question par mission, à la place d'une histoire-géographie
  // (2 -> 1), format conservé. EMC 3/jour, histoire-géo 3/jour.
  items=items.slice();
  const hgAt=items.findIndex(([subject])=>subject==='hg');
  if(hgAt>=0)items[hgAt]=['em',items[hgAt][1]];
 }
 const dailyIndex=kind==='daily'?missionNumber-1:0;
 const rotationSeed=kind==='daily'?id.slice(0,12):id;
 const used={},selected=[];
 if(kind==='daily')for(const earlier of blueprint.slice(0,dailyIndex))
  for(const [subject,format] of earlier)used[subject+'-'+format]=(used[subject+'-'+format]||0)+1;
 for(let i=0;i<items.length;i++){
  const [subject,format]=items[i],k=subject+'-'+format;
  const options=pedago&&EXTRA_BANKS[subject]?.[format]?[...B[subject][format],...EXTRA_BANKS[subject][format]]:B[subject][format];
  // En anglais, déplacer le point de départ chaque jour : 4 réponses
  // courtes, 1 QCM et 1 texte à trous. Les trois défis d'une journée
  // ne reprennent ainsi pas les mêmes questions, ni ceux de la veille.
  const serial=['en','sv','hg','fr','em'].includes(subject)&&kind==='daily'?Math.floor(Date.parse(dayString(id.slice(4,12))+'T12:00:00Z')/86400000):0;
  const index=subject==='en'&&kind==='daily'?
   serial*(format==='short'?4:1)+(used[k]||0):
   subject==='sv'&&kind==='daily'?serial*(format==='mc'?3:format==='short'?2:1)+(used[k]||0):
   subject==='hg'&&kind==='daily'?serial*(format==='mc'?3:format==='fill'?2:1)+(used[k]||0):
   subject==='em'&&kind==='daily'?serial*3+missionNumber+(used[k]||0):
   subject==='fr'&&kind==='daily'?((serial-20787)*3+(Number(id.slice(-2))-1))*2+(used[k]||0):
   hash(rotationSeed+'|'+k)%options.length+(used[k]||0);
  used[k]=(used[k]||0)+1;
  const seed=hash(rotationSeed+'|'+k+'|'+index);
  // Première question d'espagnol et de physique-chimie du défi : elle porte
  // sur la nouvelle leçon de décembre, en rotation selon la date.
  // Dès le 04/01/2027, la nouvelle leçon de décembre ne force plus chaque
  // jour la seule question d'espagnol/physique : lundi, mercredi, vendredi
  // seulement, pour laisser tourner les banques élargies les autres jours.
  const freshDays=!pedago||kind!=='daily'||[1,3,5].includes(new Date(dayString(id.slice(4,12))+'T12:00:00Z').getUTCDay());
  const fresh=freshDays&&newLessons&&NEW_LESSON_QUESTIONS[subject]?.[format]&&!newUsed[subject]?
   NEW_LESSON_QUESTIONS[subject][format]:null;
  if(fresh)newUsed[subject]=true;
  const question=fresh?fresh[hash(rotationSeed+'|nouvelle-lecon|'+subject)%fresh.length](seed):
   options[index%options.length](seed);
  selected.push({...question,subject:TITLES[subject],lessonId:lessonFor(question,subject),
   sourceId:'mix-'+subject+'-'+format+'-'+index,skill:TITLES[subject]+': '+format,
   difficulty:['facile','moyenne','difficile'][hash(id+'|diff|'+i)%3]});
 }
 /* Carnet des erreurs : 2 questions ciblées sur les notions récemment
    ratées (errorSeeds fournis par le serveur pour Tim uniquement, erreurs
    antérieures au jour du défi pour un questionnaire déterministe).
    On remplace 2 questions de même format par une question de la matière
    de l'erreur ; total et formats inchangés. Sans erreur exploitable,
    questions normales. Invité/Parent : aucun errorSeed, rien de personnel. */
 if(pedago&&kind==='daily'&&Array.isArray(errorSeeds)&&errorSeeds.length){
  const seeds=errorSeeds.filter(e=>e&&SUBJECT_CODES[e.subject]).slice(0,2);
  const replaced=new Set();
  for(const seedError of seeds){
   const code=SUBJECT_CODES[seedError.subject];
   const usable=q=>q.format!=='reason'&&(B[code][q.format]?.length||EXTRA_BANKS[code]?.[q.format]?.length);
   let at=selected.findIndex((q,i)=>!replaced.has(i)&&usable(q)&&TITLES[code]===q.subject);
   if(at<0)at=selected.findIndex((q,i)=>!replaced.has(i)&&usable(q));
   if(at<0)continue;
   replaced.add(at);
   const format=selected[at].format;
   const bank=(EXTRA_BANKS[code]?.[format]?[...B[code][format],...EXTRA_BANKS[code][format]]:B[code][format])||[];
   if(!bank.length)continue;
   const pick=bank[hash(id+'|carnet|'+(seedError.skill||code))%bank.length](hash(id+'|carnet-seed|'+(seedError.skill||code)));
   selected[at]={...pick,subject:TITLES[code],lessonId:seedError.lessonId||lessonFor(pick,code),
    sourceId:'carnet-'+code+'-'+format,skill:seedError.skill||TITLES[code]+': '+format,
    review:true,reviewSkill:seedError.skill||null,difficulty:selected[at].difficulty};
  }
 }
 // Deux QCM, trois textes à compléter, trois réponses courtes,
 // deux raisonnements pour dix questions. Chaque série contient exactement
 // 3 questions faciles, 4 intermédiaires et 3 exigeantes, mélangées.
 const ordered=selected.map((q,i)=>({q,order:hash(id+'|ordre|'+i)}))
  .sort((a,b)=>a.order-b.order).map(x=>x.q);
 const seen={mc:0,fill:0,short:0,reason:0};
 return ordered.map(q=>{
  const ordinal=seen[q.format]++,difficulty=q.format==='mc'?'facile':
    q.format==='fill'?(ordinal%(kind==='daily'?3:3)===0?'facile':'moyenne'):
    q.format==='short'?(ordinal%3===2?'difficile':'moyenne'):'difficile';
  return {...q,difficulty};
 });
}
// Banque de base du dimanche : les questions existantes associées à des leçons BIS datées.
function sundayBaseQuestions(id){
 const questions=[];
 for(const [subject,formats] of Object.entries(B)){
  if(subject==='es'||subject==='ma')continue; // banques plus complètes et datées dans sunday-curriculum.
  for(const [format,list] of Object.entries(formats))for(const [i,make] of list.entries()){
   const q=make(hash(id+'|base|'+subject+'|'+format+'|'+i)>>>1);
   const lessonId=lessonFor(q,subject);
   if(lessonId)questions.push({...q,subject:TITLES[subject],lessonId});
  }
 }
 // Nouvelle leçon de physique-chimie de décembre dans le vivier du dimanche.
 for(const [format,list] of Object.entries(NEW_LESSON_QUESTIONS.pc))
  for(const [i,make] of list.entries()){
   const q=make(hash(id+'|nouvelle-lecon-pc|'+format+'|'+i)>>>1);
   questions.push({...q,subject:'Physique-chimie',lessonId:'PC_BIS08'});
  }
 // Raisonnements géométriques explicitement ancrés dans les leçons (pas de rectangles sans cours identifié).
 for(const [i,make] of B.ma.reason.entries()){
  const q=make(hash(id+'|math-reason|'+i)>>>1);
  if(q.lesson)questions.push({...q,subject:'Mathématiques',lessonId:q.lesson});
 }
 return questions;
}
export function isMixedMissionId(id){
 if(sunday40Id(id))return true;
 if(id==='SUNDAY_BILAN_20261115')return true;
 const daily=/^DAY_(20\d{6})_(0[1-6])$/.exec(String(id||''));
 if(daily){
  const newFriday=daily[1]==='20261113'&&['04','05','06'].includes(daily[2]);
  const ordinary=daily[1]>='20261116'&&['01','02','03'].includes(daily[2]);
  return (newFriday||ordinary)&&validDay(daily[1])&&![0,6].includes(new Date(dayString(daily[1])+'T12:00:00Z').getUTCDay());
 }
 const saturday=/^WEEK_(20\d{2})W(\d{2})$/.exec(String(id||''));
 if(saturday)return id>=weekId('2026-11-14')&&Number(saturday[2])<=53;
 const sunday=/^SUNDAY_(20\d{6})$/.exec(String(id||''));
 return Boolean(sunday&&sunday[1]>='20261115'&&validDay(sunday[1])&&
  new Date(dayString(sunday[1])+'T12:00:00Z').getUTCDay()===0);
}
export function mixedMission(id,errorSeeds=[]){
 if(sunday40Id(id))return frozenSunday40(id)||buildSunday40(id,sundayBaseQuestions(id));
 if(id==='SUNDAY_BILAN_20261115')return SUNDAY_BILAN_20261115;
 if(!isMixedMissionId(id))return null;
 const daily=/^DAY_(20\d{6})_(0[1-6])$/.exec(id),sunday=/^SUNDAY_(20\d{6})$/.exec(id);
 const kind=daily?'daily':sunday?'sunday':'weekly';
 const period=daily?dayString(daily[1]):sunday?dayString(sunday[1]):id;
 const questions=selectQuestions(id,kind,errorSeeds);
 const four=withEnglish(id,kind);
 const five=withSvt(id,kind);
 const six=withHg(id,kind);
 const seven=withFr(id,kind);
 const count=kind==='daily'?10:20;
 if(questions.length!==count)throw Error('Défi incomplet');
 return {id,title:kind==='daily'?'Défi du jour · Mission '+(Number(daily[2])-(daily[1]==='20261113'?3:0))+' / 3':
   kind==='weekly'?'Grand défi du samedi · '+(seven?'Sept':six?'Six':five?'Cinq':four?'Quatre':'Trois')+' matières':'Grand défi du dimanche · Révisions depuis la rentrée',
  description:count+' questions mélangées : espagnol, mathématiques, physique-chimie'+(four?', anglais':'')+(five?', SVT':'')+(six?', histoire-géographie':'')+(seven?', français':'')+(withPedago(id,kind)&&kind==='daily'?', EMC':'')+'. Rédaction et raisonnement.',
  level:kind==='daily'?'Mission quotidienne':kind==='weekly'?'Contrôle du samedi':'Grand contrôle du dimanche',
  subject:'Défis',lesson:questions[0].lessonId,kind,category:'challenge',period,
  questionBank:'mixed-202611-v1',
  realLessons:[...new Set(questions.map(q=>q.lessonId).filter(Boolean))],
  questions};
}
export function mixedPlan(now=new Date(),errorSeeds=[]){
 const today=parisDay(now),compact=today.replace(/-/g,''),dow=new Date(today+'T12:00:00Z').getUTCDay();
 // Les missions espagnoles _01 à _03 du 13 novembre ne doivent jamais
 // être remplacées par un questionnaire différent après validation.
 // Les nouvelles missions du vendredi utilisent donc _04, _05 et _06.
 const dailyNumbers=compact==='20261113'?[4,5,6]:compact>='20261116'?[1,2,3]:[];
 const dailyIds=dow>=1&&dow<=5?dailyNumbers.map(i=>'DAY_'+compact+'_0'+i):[];
 const weekly=weekId(today),sundayDate=addDays(monday(today),6),legacy=today==='2026-11-15'?'SUNDAY_BILAN_20261115':'SUNDAY_'+sundayDate.replace(/-/g,'');
 const proposed='SUNDAY40_'+sundayDate.replace(/-/g,'');
 const sunday=today>=SUNDAY40_ROLLOUT&&mixedMission(proposed)?proposed:legacy;
 const archive=today>=SUNDAY40_ROLLOUT?sundayDatesThrough(sundayDate).filter(id=>id!==sunday):[];
 const oldCurrent=sunday===proposed?legacy:null;
 const ids=[...dailyIds,weekly,sunday,...(oldCurrent?[oldCurrent]:[])];
 return {day:today,dailyIds,weekly,sunday,sundayArchive:[sunday,...archive].filter(sunday40Id),exercises:ids.map(id=>mixedMission(id,id.startsWith('DAY_')?errorSeeds:[])).filter(Boolean)};
}
export function publicMixedMission(mission){
 if(!mission)return null;
 return {...mission,questions:mission.questions.map(q=>{
  const {right,also,why,parts,answer,unit,...publicFields}=q;
  if(q.type==='structured'){
    publicFields.fields=(q.fields||[]).map(({accepted,...field})=>field);
    delete publicFields.lessonReview;
    delete publicFields.sourceEnt;
   }
  return publicFields;
 })};
}
function acceptedSpanishSchoolPhrase(actual,expected){
 const expectedSimple=n(expected),spoken=n(actual)
  .replace(/[¿?¡!.,;:]/g,'').replace(/\s+/g,' ').trim();
 // Traduction « Je ne vais jamais en cours le samedi » : plusieurs
 // ordres naturels, mais une négation et les éléments de sens obligatoires.
 if(expectedSimple==='nunca voy a clase el sabado'){
  if(/\b(?:siempre|tambien|pero|hoy|manana)\b/.test(spoken))return false;
  if(!/^(?:(?:nunca|jamas) voy|no voy)\b/.test(spoken))return false;
  if(!/\b(?:nunca|jamas)\b/.test(spoken)||!/\b(?:clase|colegio|instituto)\b/.test(spoken)||
     !/\bsabados?\b/.test(spoken))return false;
  return /\b(?:a clase|al colegio|al instituto)\b/.test(spoken);
 }
 if(expectedSimple==='voy al colegio'){
  return /^voy (?:al colegio|al instituto|a clase)$/.test(spoken);
 }
 return false;
}
function valueMatches(actual,expected,alternatives=[],subject=''){
 if(subject==='Mathématiques'){
  const num=/^[+−-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/;
  if(num.test(String(actual).trim())&&num.test(String(expected).trim()))
   return numericEquivalent(actual,expected);
 }
 if(subject==='Espagnol'){
  if(acceptedSpanishSchoolPhrase(actual,expected))return true;
  const a=n(actual).replace(/\s*([+\-=×÷*/²])\s*/g,'$1');
  return [expected,...alternatives].some(x=>a===n(x).replace(/\s*([+\-=×÷*/²])\s*/g,'$1'));
 }
 return sameShortAnswer(actual,expected,alternatives,{english:subject==='Anglais'});
}
function calcCorrect(input,q){
 // Un calcul juste ne doit pas être refusé parce qu'il utilise une autre
 // décomposition : 6+6+6+6=24 et 2×(6+6)=24 prouvent le même périmètre.
 if(q.subject==='Mathématiques'&&/[×*÷/+]/.test(String(input))&&
    numericMathAnswerMatches(input,q.answer,q.q))return true;
 const s=n(input).replace(/[−–—]/g,'−').replace(/,/g,'.').replace(/\^2/g,'²');
 if(s.length<5||!q.parts)return false;
 const present=v=>new RegExp('(^|[^\\d])'+String(v)+'([^\\d]|$)').test(s);
 const operations=q.parts.filter(p=>typeof p==='string');
 const opOk=op=>{
  if(op==='×'){
   if(/[×*x]/.test(s))return true;
   // Ecriture classique du programme de calcul : 2(3+4).
   return /\d\s*\(/.test(s);
  }
  return (op==='−'?/[-−]/:op==='+'?/\+/:op==='÷'?/[÷/]/:/./).test(s);
 };
 if(!operations.every(opOk))return false;
 const operands=q.parts.filter(p=>typeof p==='number');
 if(operands.every(present))return true;
 if(q.diagram==='triangle'){
  const [asq,bsq,,csq]=q.parts,[a,b,c]=[asq,bsq,csq].map(Math.sqrt);
  // Accepter AB² + AC² = BC² aussi bien que 9 + 16 = 25.
  if([a,b,c].every(present)&&/[²]/.test(s)&&/\+/.test(s))return true;
 }
 return false;
}
function conclusionCorrect(input,q){
 const s=n(input).replace(/,/g,'.');
 if(s.length<12||!/[a-zàâéèêëîïôùûüç]/i.test(s))return false;
 const expected=n(q.answer).replace(/,/g,'.');
 // Avoir seulement le bon nombre comme sous-chaîne (5 dans 15) ne suffit pas.
 if(/^[+-]?\d+$/.test(expected)){
  const numbers=s.match(/[+-]?\d+/g)||[];
  if(!numbers.includes(expected))return false;
 }else if(!s.includes(expected))return false;
 // Refuser la négation d'une conclusion affirmant des droites parallèles.
 if(expected==='paralleles'&&/\b(?:ne|non|pas|jamais)\b.{0,40}\bparalleles\b/.test(s))return false;
 if(q.unit==='cm²'&&!/(cm2|cm²|centimetr)/.test(s))return false;
 if(q.unit==='cm'&&!/(cm|centimetr)/.test(s))return false;
 if(q.unit==='°C'&&!/(°c|degres|degre)/.test(s))return false;
 if(q.unit==='neutrons'&&!/neutron/.test(s))return false;
 if(q.unit==='atomes'&&!/atome/.test(s))return false;
 if(q.unit==='livres'&&!/livre/.test(s))return false;
 return true;
}
export function gradeMixedMission(mission,responses,translationsUsed=[],{allowIncomplete=false}={}){
 if(!mission||mission.questionBank!=='mixed-202611-v1'||
  !Array.isArray(responses)||responses.length!==mission.questions.length)throw Error('Réponses invalides');
 let score=0;
 const answers=mission.questions.map((q,i)=>{
  const raw=String(responses[i]??'');
  if(raw.length>2000)throw Error('Réponse trop longue');
  if(q.type==='structured'){
   // Cadres guidés : comparaison de réponses ciblées, sans notation arbitraire d'un texte libre.
   let values;if(allowIncomplete&&!raw.trim())values=q.fields.map(()=>'');
   else try{values=JSON.parse(raw);}catch{throw Error('Cadres invalides');}
   if(!Array.isArray(values)||values.length!==q.fields.length||
      values.some(v=>typeof v!=='string'||v.length>500))throw Error('Cadres invalides');
   if(!allowIncomplete&&values.some(v=>!v.trim()))throw Error('Cadres incomplets');
   const clean=(value,lang)=>{let v=String(value??'').trim().toLowerCase();
     if(lang!=='Espagnol')v=v.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
     return v.replace(/[’‘]/g,"'").replace(/[.,;:!?¡¿]/g,'')
       .replace(/\s*([×*+=()\/−-])\s*/g,'$1').replace(/\s+/g,' ').trim();
   };
   const compact=(value,lang)=>clean(value,lang).replace(/\s+/g,'').replace(/[×*]/g,'').replace(/\^2/g,'²').replace(/\^7/g,'⁷');
   const used=new Set();
   const fieldResults=q.fields.map((f,j)=>{
     const response=values[j],actual=clean(response,q.subject),cactual=compact(response,q.subject);
     const accepted=f.accepted||[];
     const matched=accepted.find(a=>{
       const expected=clean(a,q.subject),cexpected=compact(a,q.subject);
       if(actual===expected||cactual===cexpected)return true;
       if(q.number===2&&j===3)return /6\(x\+2\)/.test(cactual);
       if(q.number===12&&j===3)return /\bbc\b/.test(actual)&&/10\s*cm/.test(actual);
       if(q.number===19&&j===0)return /additionn/.test(actual)&&/exposant/.test(actual);
       return false;
     });
     let correct=Boolean(matched);
     if(q.number===4&&correct){
       const canonical=clean(matched,q.subject);
       if(used.has(canonical))correct=false;else used.add(canonical);
     }
     const points=correct?f.points:0;
     return {label:f.name,response,correct,points,expected:accepted[0]||'',instruction:f.instruction};
   });
   const points=Math.round(fieldResults.reduce((n,f)=>n+f.points,0)*100)/100;
   score+=points;
   const correct=points>=0.999;
   return {question:q.q,response:raw,correct,points,fieldResults,
     expected:q.why,subject:q.subject,skill:q.skill,lessonId:q.lessonId,
     lessonReview:q.lessonReview,explanation:correct?'Réponse complète et correcte.':q.why};
  }
  if(q.type==='reason'){
   if(allowIncomplete&&!raw.trim())return {question:q.q,response:'',correct:false,points:0,
    expected:q.why,methodResponse:'Sans réponse',calculationResponse:'',conclusionResponse:'',
    methodCorrect:false,calculationCorrect:false,conclusionCorrect:false,skill:q.skill,
    subject:q.subject,lessonId:q.lessonId,explanation:'Question sans réponse. '+q.why};
   let object;try{object=JSON.parse(raw);}catch{throw Error('Raisonnement incomplet');}
   if(!object||typeof object!=='object'||Array.isArray(object))throw Error('Raisonnement incomplet');
   const hasMethod=object.m!==undefined&&object.m!==null&&String(object.m).trim()!=='';
   const method=hasMethod?Number(object.m):NaN,calc=String(object.c||''),conclusion=String(object.s||'');
   if(!allowIncomplete&&(!Number.isInteger(method)||method<0||method>=q.methods.length||!calc.trim()||!conclusion.trim()))
    throw Error('Raisonnement incomplet');
   if(allowIncomplete&&hasMethod&&(!Number.isInteger(method)||method<0||method>=q.methods.length))
    throw Error('Méthode invalide');
   const methodOk=hasMethod&&method===q.right,calcOk=calc.trim()?calcCorrect(calc,q):false,
    conclusionOk=conclusion.trim()?conclusionCorrect(conclusion,q):false;
   const points=(methodOk?0.5:0)+(calcOk?0.25:0)+(conclusionOk?0.25:0);
   score+=points;
   return {question:q.q,response:raw,correct:points===1,points,expected:q.why,
    methodResponse:hasMethod?q.methods[method]:'Sans réponse',calculationResponse:calc,conclusionResponse:conclusion,
    methodCorrect:methodOk,calculationCorrect:calcOk,conclusionCorrect:conclusionOk,
    skill:q.skill,subject:q.subject,lessonId:q.lessonId,explanation:q.why};
  }
  const correct=q.type==='mc'?raw===String(q.right):
   q.subject==='Mathématiques'&&numericMathAnswerMatches(raw,q.right,q.q)||
   valueMatches(raw,q.right,q.also||[],q.subject);
  const plain=value=>String(value??'').toLowerCase().replace(/[¿?¡!.,;:]/g,'').replace(/\s+/g,' ').trim();
  const exact=q.type==='text'?(
    [q.right,...(q.also||[])].some(x=>plain(raw)===plain(x))||
    q.subject==='Espagnol'&&acceptedSpanishSchoolPhrase(raw,q.right)&&
     (!/sabado/i.test(n(q.right))||/sábados?/.test(raw))
   ):correct;
  // En espagnol : accent ou ñ oubliés = demi-point, et non mauvaise
  // compréhension ; les autres matières acceptent les accents français.
  const points=!correct?0:q.subject==='Espagnol'&&!exact?0.5:1;
  score+=points;
  return {question:q.q,response:raw,correct:points===1,points,
   expected:q.type==='mc'?q.options[q.right]:q.right,subject:q.subject,
   skill:q.skill,lessonId:q.lessonId,
   review:q.review===true,reviewSuccess:q.review===true&&points===1,
   explanation:(q.review===true&&points===1?'Bravo : notion du carnet des erreurs réussie. ':'')+(points===0.5?'Réponse proche : vérifie les accents et la lettre ñ. '+q.why:correct?q.why:
     'La réponse « '+(!raw.trim()?'Sans réponse':q.type==='mc'?q.options[Number(raw)]??raw:raw)+' » ne correspond pas aux formes reconnues pour cette consigne. Réponse modèle : « '+(q.type==='mc'?q.options[q.right]:q.right)+' ». '+q.why)};
 });
 const count=translationsUsed.filter((v,i)=>v===true&&mission.questions[i]?.subject==='Espagnol').length;
 return {score,total:mission.questions.length,needsReview:false,answers,
  translationHelpCount:count,translationsUsed:translationsUsed.map((v,i)=>v===true&&mission.questions[i]?.subject==='Espagnol')};
}
