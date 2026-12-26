/* Banques élargies des défis (Benjamin, 26/12/2026) : espagnol, maths et
   physique-chimie avaient trop peu de questions-modèles, donc trop de
   répétitions. Questions nouvelles, niveau 3e, notions déjà au classeur,
   réponses vérifiées, correction expliquée simplement, lien leçon.
   Entrée en vigueur : défis quotidiens et samedi à partir du 04/01/2027,
   dimanche à partir du 10/01/2027 — les défis déjà attribués ne changent pas. */
const mc=(q,options,right,why,extra={})=>({type:'mc',format:'mc',q,options,right,why,...extra});
const txt=(q,right,why,format='short',also=[],extra={})=>({type:'text',format,q,right,also,why,...extra});
const reason=(q,methods,right,parts,answer,unit,why,extra={})=>({
 type:'reason',format:'reason',q,methods,right,parts,answer:String(answer),unit,
 why,calcLabel:'Écris ton calcul et ses étapes.',conclusionLabel:'Rédige une phrase de conclusion.',...extra
});

export const EXTRA_BANKS={
 es:{
  mc:[
   ()=>mc('Elige la forma correcta: « Ellos ... en el patio » (estar).',['está','están','estamos','estoy'],1,'Estar avec ellos donne están.',{fr:'Choisis la forme correcte de estar (être, lieu) pour « ils ».'}),
   ()=>mc('Elige la forma correcta: « Mi hermana ... simpática » (ser).',['es','está','son','soy'],0,'Pour décrire le caractère, on utilise ser : es simpática.',{fr:'Choisis entre ser et estar pour décrire un caractère.'}),
   ()=>mc('¿Qué significa « me gusta el fútbol » ?',['Je joue au football','J’aime le football','Je regarde le football','Je déteste le football'],1,'Me gusta signifie « j’aime » pour une chose au singulier.',{fr:'Que signifie « me gusta el fútbol » ?'}),
   ()=>mc('Elige el artículo correcto: « ___ cuaderno es azul ».',['La','El','Las','Una'],1,'Cuaderno est masculin singulier : el cuaderno.',{fr:'Choisis l’article défini correct devant cuaderno (cahier).'}),
   ()=>mc('Elige la frase en futuro próximo correcta.',['Voy a estudiar mañana.','Voy estudiar mañana.','Estudio a voy mañana.','A voy estudiar mañana.'],0,'Le futur proche se forme avec ir a + infinitif : voy a estudiar.',{fr:'Choisis la phrase au futur proche (aller + infinitif) correcte.'}),
   ()=>mc('¿Qué significa « a la derecha de la farmacia » ?',['À gauche de la pharmacie','Devant la pharmacie','À droite de la pharmacie','Loin de la pharmacie'],2,'Derecha signifie droite : a la derecha de = à droite de.',{fr:'Que signifie « a la derecha de la farmacia » ?',lesson:'L15'})
  ],
  fill:[
   ()=>txt('Completa: « Yo ___ francés » (ser, presente).','soy','Ser avec yo donne soy, pour la nationalité et l’identité.','fill',[],{fr:'Complète avec ser au présent : « Je suis français ».'}),
   ()=>txt('Completa: « ¿Dónde ___ tú ? » (estar, presente).','estás','Estar avec tú donne estás, pour le lieu.','fill',[],{fr:'Complète avec estar au présent : « Où es-tu ? ».'}),
   ()=>txt('Completa: « A mí me ___ los deportes » (gustar).','gustan','Avec un pluriel (los deportes), gustar devient gustan.','fill',[],{fr:'Complète avec gustar : « J’aime les sports ».'}),
   ()=>txt('Completa: « Ellas ___ a estudiar esta tarde » (ir, presente).','van','Ir avec ellas donne van ; van a estudiar = elles vont étudier.','fill',[],{fr:'Complète avec ir au présent, futur proche.'}),
   ()=>txt('Completa: « La casa es ___ » (grande, féminin).','grande','Grande ne change pas au féminin : la casa es grande.','fill',[],{fr:'Complète avec l’adjectif « grand » accordé au féminin.'}),
   ()=>txt('Completa: « Nosotros ___ en clase » (estar, presente).','estamos','Estar avec nosotros donne estamos.','fill',[],{fr:'Complète avec estar au présent : « Nous sommes en classe ».'})
  ],
  short:[
   ()=>txt('Traduce al español: « Elle est fatiguée ».','Ella está cansada','Pour un état passager, on utilise estar : está cansada.','short',['Está cansada'],{fr:'Traduis en espagnol avec estar pour un état.'}),
   ()=>txt('Traduce al español: « J’aime la musique ».','Me gusta la música','Me gusta + nom singulier exprime le goût.','short',['A mí me gusta la música'],{fr:'Traduis en espagnol avec gustar.'}),
   ()=>txt('Traduce al español: « Nous allons jouer demain ».','Vamos a jugar mañana','Futur proche : vamos a + infinitif jugar.','short',['Nosotros vamos a jugar mañana'],{fr:'Traduis au futur proche espagnol.'}),
   ()=>txt('Traduce al español: « Le cahier est sur la table ».','El cuaderno está en la mesa','Pour situer un objet, on utilise estar : está en la mesa.','short',[],{fr:'Traduis en espagnol en situant l’objet.'}),
   ()=>txt('Traduce al español: « Ils sont élèves ».','Ellos son alumnos','Ser avec ellos donne son, pour dire ce qu’ils sont.','short',['Son alumnos'],{fr:'Traduis en espagnol avec ser.'}),
   ()=>txt('Traduce al español: « Tourne à droite, puis va tout droit ».','Gira a la derecha, luego sigue todo recto','Derecha = droite, todo recto = tout droit, luego = ensuite.','short',['Gira a la derecha y sigue todo recto'],{fr:'Traduis l’itinéraire en espagnol.',lesson:'L15'})
  ]
 },
 ma:{
  fill:[
   s=>{const a=3+s%4;return txt('Calcule : (−'+a+') × (−4) = ?',String(a*4),'Le produit de deux nombres négatifs est positif.','fill',[],{lesson:'MBIS01'});},
   s=>{const a=2+s%3,b=5+s%4;return txt('Calcule : '+a+'² + '+b+' = ?',String(a*a+b),'On calcule d’abord le carré, puis l’addition.','fill',[],{lesson:'MBIS03'});},
   s=>{const a=4+s%5;return txt('Résous : x + '+a+' = '+(a+7)+'. x = ?','7','On soustrait '+a+' des deux côtés : x = '+(a+7)+' − '+a+' = 7.','fill',[],{lesson:'MBIS12'});},
   s=>{const a=3+s%4;return txt('Calcule : '+a+'/6 + 1/6 = ? (fraction simplifiée)',(a+1)%6===0?'1':((a+1)/gcd(a+1,6))+'/'+(6/gcd(a+1,6)),'Même dénominateur : on additionne les numérateurs, puis on simplifie.','fill',[],{lesson:'MBIS02'});},
   s=>{const a=10+5*(s%4);return txt('Calcule 10 % de '+a+'.',String(a/10),'10 % signifie diviser par 10.','fill',[],{lesson:'MBIS19'});}
  ],
  short:[
   s=>{const a=2+s%4,b=3+s%3;return txt('Développe : '+a+'(x − '+b+').',a+'x − '+(a*b),'La distributivité multiplie x et −'+b+' par '+a+'.','short',[a+'x-'+(a*b),a+'x - '+(a*b)],{lesson:'MBIS11'});},
   s=>{const a=3+s%4;return txt('Un carré a un côté de '+a+' cm. Donne son périmètre en cm.',String(4*a),'Le périmètre du carré vaut 4 fois le côté.','short',[4*a+' cm'],{lesson:null});},
   s=>{const a=2+s%3,b=6+s%4;return txt('Pour x = '+a+', calcule x² + '+b+'.',String(a*a+b),'Remplace x par '+a+' : '+a+'² + '+b+' = '+(a*a+b)+'.','short',[],{lesson:'MBIS10'});},
   s=>{const a=4+s%4;return txt('Écris sous forme de fraction irréductible : '+(2*a)+'/'+(4*a)+'.','1/2','On divise numérateur et dénominateur par '+(2*a)+'.','short',['0,5','0.5'],{lesson:'MBIS02'});},
   s=>{const a=3+s%5;return txt('Résous : '+a+'x = '+(a*6)+'. x = ?','6','On divise les deux côtés par '+a+' : x = 6.','short',[],{lesson:'MBIS12'});}
  ],
  reason:[
   s=>{const a=3+s%3,b=a+2,v=a*b;return reason(
    'Un triangle rectangle a pour côtés de l’angle droit '+a+' cm et '+b+' cm. Calcule son aire.',
    ['Aire = (base × hauteur) ÷ 2','Aire = base × hauteur','Utiliser Pythagore'],0,[a,b,'×',2,'÷',v/2],String(v/2).replace('.',','),'cm²',
    'L’aire d’un triangle rectangle vaut la moitié du produit des côtés de l’angle droit : ('+a+' × '+b+') ÷ 2 = '+String(v/2).replace('.',',')+' cm².',
    {lesson:'MBIS06'});},
   s=>{const p=20+10*(s%3),v=p*2;return reason(
    'Un article coûte '+p+' € et son prix augmente de 100 %. Quel est le nouveau prix ?',
    ['Doubler le prix','Ajouter 100 €','Diviser par 2'],0,[p,2,'×',v],v,'€',
    'Augmenter de 100 %, c’est ajouter le prix entier : le prix double, '+p+' × 2 = '+v+' €.',
    {lesson:'MBIS19'});},
   s=>{const a=4+s%3,b=3+s%4,v=a*(a+b);return reason(
    'On calcule '+a+' × ('+a+' + '+b+'). Quel résultat obtient-on ?',
    ['Calculer d’abord la parenthèse','Multiplier d’abord '+a+' × '+a,'Additionner tout dans l’ordre'],0,[a,b,'+',a,'×',v],v,'',
    'Priorité à la parenthèse : '+a+' + '+b+' = '+(a+b)+', puis '+a+' × '+(a+b)+' = '+v+'.',
    {lesson:'MBIS19'});},
   s=>{const k=2+s%2,a=6*k,b=8*k,c=10*k;return reason(
    'ABC est rectangle en A, AB = '+a+' cm et BC = '+c+' cm (hypoténuse). Calcule AC.',
    ['Théorème de Pythagore','Théorème de Thalès','Aire du triangle'],0,[c*c,a*a,'−',b*b],b,'cm',
    'Pythagore : AC² = BC² − AB² = '+(c*c)+' − '+(a*a)+' = '+(b*b)+'. Donc AC = '+b+' cm.',
    {diagram:'triangle',dimensions:[a,b],lesson:'MBIS06'});},
   s=>{const a=5+s%4,v=3*a+2;return reason(
    'Un programme de calcul : prendre '+a+', multiplier par 3, puis ajouter 2. Quel nombre obtient-on ?',
    ['Calculer 3 × '+a+' + 2','Calculer 3 × ('+a+' + 2)','Calculer '+a+' + 3 + 2'],0,[a,3,'×',2,'+',v],v,'',
    'On suit les étapes dans l’ordre : 3 × '+a+' = '+(3*a)+', puis + 2 = '+v+'.',
    {lesson:'MBIS13'});}
  ]
 },
 pc:{
  mc:[
   ()=>mc('Quelle est la formule de l’ion sodium ?',['Na','Na⁺','Na⁻','Na²⁺'],1,'L’atome de sodium perd un électron : il devient Na⁺.',{lesson:'PC_BIS02'}),
   ()=>mc('Dans CO₂, combien y a-t-il d’atomes au total ?',['2','3','4','1'],1,'CO₂ contient 1 carbone et 2 oxygènes : 3 atomes.',{lesson:'PC_BIS03'}),
   ()=>mc('Un test qui donne un précipité blanc avec le nitrate d’argent révèle…',['Les ions chlorure','Le dioxygène','Le pH','La température'],0,'Le nitrate d’argent forme un précipité blanc avec les ions chlorure.',{lesson:'PC_BIS05'}),
   ()=>mc('Le pH d’une solution acide est…',['Supérieur à 7','Égal à 7','Inférieur à 7','Toujours égal à 0'],2,'Acide : pH < 7 ; neutre : pH = 7 ; basique : pH > 7.',{lesson:'PC_BIS04'}),
   ()=>mc('Dans une équation chimique équilibrée, on conserve…',['Les molécules','Chaque type d’atome','La couleur','Le volume'],1,'La conservation concerne chaque type d’atome, pas les molécules.',{lesson:'PC_BIS07'})
  ],
  fill:[
   s=>{const z=11+s%6;return txt('Un atome neutre a '+z+' électrons. Combien a-t-il de protons ?',String(z),'Atome neutre : autant de protons que d’électrons.','fill',[],{lesson:'PC_BIS01'});},
   ()=>txt('Complète : l’ion chlorure s’écrit Cl… (charge).','⁻','Le chlore gagne un électron : l’ion chlorure est Cl⁻.','fill',['-','−'],{lesson:'PC_BIS02'}),
   ()=>txt('Dans 3 CO₂, combien d’atomes d’oxygène au total ?','6','3 molécules × 2 oxygènes = 6 atomes d’oxygène.','fill',[],{lesson:'PC_BIS03'}),
   ()=>txt('Complète : une solution de pH = 7 est …','neutre','pH 7 = solution neutre, comme l’eau pure.','fill',['neutres'],{lesson:'PC_BIS04'}),
   ()=>txt('Complète : les substances de départ d’une réaction sont les …','réactifs','Réactifs → produits : les réactifs sont consommés.','fill',['reactifs'],{lesson:'PC_BIS06'})
  ],
  short:[
   ()=>txt('Écris la formule du dioxygène.','O₂','Le dioxygène est formé de 2 atomes d’oxygène : O₂.','short',['O2'],{lesson:'PC_BIS03'}),
   ()=>txt('Quel ion forme un précipité bleu avec la soude ?','ion cuivre','Les ions cuivre II donnent un précipité bleu avec la soude.','short',['cuivre','ion cuivre II','Cu²⁺'],{lesson:'PC_BIS05'}),
   ()=>txt('Une solution a un pH de 3. Est-elle acide, neutre ou basique ?','acide','pH inférieur à 7 : solution acide.','short',['elle est acide'],{lesson:'PC_BIS04'}),
   ()=>txt('Comment appelle-t-on les substances formées pendant une réaction ?','les produits','Les produits sont à droite de la flèche.','short',['produits'],{lesson:'PC_BIS06'}),
   ()=>txt('Pourquoi l’eau froide et salée plonge-t-elle ?','elle est plus dense','Froid et sel augmentent la densité : l’eau plonge.','short',['parce qu’elle est plus dense','sa densité augmente'],{lesson:'PC_BIS08'})
  ],
  reason:[
   s=>{const z=12+s%5,nn=z+2,a=z+nn;return reason(
    'Un noyau contient A = '+a+' nucléons et Z = '+z+' protons. Combien de neutrons ?',
    ['Faire A − Z','Faire A + Z','Faire A × Z'],0,[a,z,'−',nn],nn,'neutrons',
    'Neutrons = A − Z = '+a+' − '+z+' = '+nn+'.',
    {diagram:'atom',dimensions:[a,z],lesson:'PC_BIS01'});},
   s=>{const m=3+s%3,v=m*3;return reason(
    'On représente '+m+' molécules de CO₂. Combien d’atomes au total ?',
    ['Multiplier par 3 atomes par molécule','Multiplier par 2','Ajouter 3'],0,[m,3,'×',v],v,'atomes',
    'Chaque CO₂ contient 3 atomes : '+m+' × 3 = '+v+' atomes.',
    {lesson:'PC_BIS03'});},
   s=>{const low=4+s%5,high=low+9;return reason(
    'Un liquide passe de '+low+' °C à '+high+' °C. Quelle est l’augmentation de température ?',
    ['Faire finale − initiale','Additionner','Multiplier'],0,[high,low,'−',9],9,'°C',
    'Augmentation = '+high+' − '+low+' = 9 °C.',
    {lesson:'PC_BIS04'});},
   s=>{const warm=18+s%4,cold=3;return reason(
    'L’eau d’un courant passe de '+warm+' °C à '+cold+' °C. De combien se refroidit-elle ?',
    ['Faire départ − arrivée','Additionner','Multiplier'],0,[warm,cold,'−',warm-cold],warm-cold,'°C',
    'Refroidissement = '+warm+' − '+cold+' = '+(warm-cold)+' °C ; plus dense, l’eau finit par plonger.',
    {lesson:'PC_BIS08'});},
   s=>{const z=9+s%4,e=z+1;return reason(
    'Un atome de '+z+' protons gagne 1 électron. Quelle est la charge de l’ion ?',
    ['Gagner un électron rend l’ion négatif','Gagner un électron rend l’ion positif','La charge reste nulle'],0,[e,z,'−',1],'−1','',
    'Un électron est négatif : en gagner un donne un ion de charge −1.',
    {lesson:'PC_BIS02'});}
  ]
 }
};
function gcd(a,b){return b?gcd(b,a%b):a;}
export const EXTRA_BANK_COUNTS=Object.fromEntries(Object.entries(EXTRA_BANKS)
 .map(([k,v])=>[k,Object.values(v).reduce((n,l)=>n+l.length,0)]));
