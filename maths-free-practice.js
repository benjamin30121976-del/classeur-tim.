/* Entraînement original, autonome, sans note, XP ni appel réseau.
   Les questions ne proviennent pas de la banque d'évaluation. */
(function(){
'use strict';
const ids=[...Array.from({length:23},(_,i)=>'MBIS'+String(i+1).padStart(2,'0')),'TIM_FACTORISATION_BIS','TIM_RECIPROQUE_THALES_BIS'];
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const frac=(a,b)=>{if(!b)throw Error('dénominateur nul');if(b<0){a=-a;b=-b;}const g=gcd(a,b);return b/g===1?String(a/g):a/g+'/'+b/g;};
const signed=n=>n<0?' − '+Math.abs(n):' + '+n;
const poly=(a,b,c)=>a+'x²'+signed(b)+'x'+signed(c);
const q=(prompt,answer,method)=>({prompt,answer:String(answer),method});
const triples=[[3,4,5],[5,12,13],[8,15,17],[7,24,25],[20,21,29],[9,40,41],[12,35,37],[11,60,61],[28,45,53],[33,56,65]];
function build(id,seed=0){
 if(!ids.includes(id))return [];
 const s=(Number.isSafeInteger(seed)?Math.abs(seed):0)%997;
 const make=(key,i)=>{
  const n=2+((s+7*i)%17),a=n+2,b=n+5,k=2+((s+i)%4),z=2+((s+3*i)%7),j=i%4;
  const [u,v,w]=triples[(s+i)%triples.length].map(t=>t*k);
  const equal=i%2===0;
  switch(key){
  case 'MBIS01': return [()=>q('Calcule ('+(-a)+') + '+b+'.',b-a,'Soustrais les distances à zéro ; le signe est celui de la plus grande.'),()=>q('Calcule '+a+' − ('+(-b)+').',a+b,'Soustraire un négatif revient à ajouter son opposé.'),()=>q('Calcule ('+(-a)+') × '+k+'.',-a*k,'Signes différents : produit négatif.'),()=>q('Calcule ('+(-a*k)+') ÷ ('+(-k)+').',a,'Même signe : quotient positif.')][j]();
  case 'MBIS02':return [()=>q('Calcule '+a+'/'+(b*2)+' + '+k+'/'+b+'.',frac(a+2*k,b*2),'Mets au dénominateur '+(b*2)+' : ('+a+' + '+(2*k)+')/'+(b*2)+', puis simplifie.'),()=>q('Calcule '+b+'/'+a+' − '+k+'/'+a+'.',frac(b-k,a),'Même dénominateur : soustrais les numérateurs.'),()=>q('Calcule '+a+'/'+b+' × '+k+'/'+z+'.',frac(a*k,b*z),'Multiplie numérateurs et dénominateurs, puis simplifie.'),()=>q('Calcule '+a+'/'+b+' ÷ '+k+'/'+z+'.',frac(a*z,b*k),'Multiplie la première fraction par '+z+'/'+k+'.')][j]();
  case 'MBIS03':return [()=>q('Calcule (−'+z+')².',z*z,'Deux facteurs négatifs donnent un produit positif.'),()=>q('Calcule (−'+z+')³.',-(z**3),'Trois facteurs négatifs donnent un produit négatif.'),()=>q('Calcule '+a+'⁰.',1,'Toute base non nulle à la puissance zéro vaut 1.'),()=>q('Écris '+z+'⁻² sous forme de fraction.',frac(1,z*z),'Un exposant négatif donne l’inverse de la puissance positive.')][j]();
  case 'MBIS04':{const e=i%2?k:-k;const m=(10+n)/10;const num=(m*10**e).toFixed(e<0?1-e:0).replace('.',',');return q('Écris '+num+' en notation scientifique.',String(m).replace('.',',')+' × 10^'+e,'Déplace la virgule pour obtenir un nombre entre 1 et 10 ; l’exposant est '+e+'.');}
  case 'MBIS05':{const letters=Array.from({length:3},(_,j)=>String.fromCharCode(65+(s+i*3+j)%26)).join('');const [A,B,C]=letters;return q('Le triangle '+letters+' est rectangle en '+B+'. '+(i%2?'Écris l’égalité de Pythagore.':'Quel est le nom de l’hypoténuse ?'),i%2?A+C+'² = '+A+B+'² + '+B+C+'²':A+C,'L’hypoténuse est le côté opposé à l’angle droit en '+B+'.');}
  case 'MBIS06':return i%2?q('ABC rectangle en A : BC = '+w+' cm et AB = '+u+' cm. Calcule AC.',v+' cm','AC² = '+w+'² − '+u+'² = '+v*v+' ; AC = '+v+' cm.'):q('ABC rectangle en A : AB = '+u+' cm et AC = '+v+' cm. Calcule BC.',w+' cm','BC² = '+u+'² + '+v+'² = '+w*w+' ; BC = '+w+' cm.');
  case 'MBIS07':case 'MBIS08':{const h=key==='MBIS08'?w+1:equal?w:w+1;return q('Un triangle a pour côtés '+u+', '+v+' et '+h+' cm. Est-il rectangle ? Justifie.',h===w?'Oui, rectangle.':'Non, pas rectangle.',h+'² = '+h*h+' ; '+u+'² + '+v+'² = '+w*w+'. '+(h===w?'Égalité : réciproque de Pythagore.':'Inégalité : contraposée de Pythagore.'));}
  case 'MBIS09':return q('Une échelle de '+w+' m est appuyée contre un mur vertical. Son pied est à '+u+' m du mur, sur un sol horizontal. À quelle hauteur arrive-t-elle ?',v+' m','Le triangle est rectangle au pied du mur. Hauteur² = '+w+'² − '+u+'² = '+v*v+'.');
  case 'MBIS10':return i%2?q('Réduis '+a+'x + '+b+'x − '+k+'x.',(a+b-k)+'x','Additionne les coefficients : '+a+' + '+b+' − '+k+'.'):q('Calcule '+a+'x − '+b+' pour x = −'+z+'.',-a*z-b,'Remplace x par (−'+z+'), puis multiplie avant de soustraire.');
  case 'MBIS11':return i%2?q('Développe −'+k+'('+a+'x − '+b+').',(-k*a)+'x + '+(k*b),'Distribue −'+k+' à chacun des deux termes.'):q('Développe '+k+'('+a+'x + '+b+').',(k*a)+'x + '+(k*b),'Multiplie chaque terme par '+k+'.');
  case 'MBIS12':return q('Développe et réduis (x + '+a+')(x − '+b+').',poly(1,a-b,-a*b),'Les quatre produits sont x², −'+b+'x, '+a+'x et −'+a*b+'. Regroupe les termes en x.');
  case 'MBIS13':return q('Choisis x, ajoute '+a+', multiplie le résultat par '+k+', puis retire '+b+'. Écris et réduis l’expression.',(k)+'x'+signed(k*a-b),'Écris '+k+'(x + '+a+') − '+b+', puis distribue et réduis.');
  case 'MBIS14':case 'MBIS16':{const letters=Array.from({length:5},(_,j)=>String.fromCharCode(65+(s+i*5+j)%26)).join('');const [A,M,N,B,C]=letters;return q('Les points '+A+', '+M+', '+B+' sont alignés dans cet ordre ; '+A+', '+N+', '+C+' aussi. ('+M+N+') est parallèle à ('+B+C+'). '+(key==='MBIS14'?'Écris les rapports de Thalès.':'Donne les trois rapports grand/petit.'),key==='MBIS14'?A+M+'/'+A+B+' = '+A+N+'/'+A+C+' = '+M+N+'/'+B+C:A+B+'/'+A+M+' = '+A+C+'/'+A+N+' = '+B+C+'/'+M+N,'Associe les côtés correspondants issus du sommet '+A+' et les deux segments parallèles.');}
  case 'MBIS15':return q('Dans ABC, M appartient à [AB], N à [AC] et (MN) // (BC). AM = '+a+' cm, AB = '+a*k+' cm, AC = '+b*k+' cm. Calcule AN.',b+' cm','AM/AB = AN/AC = 1/'+k+' ; AN = '+b*k+' ÷ '+k+'.');
  case 'MBIS17':return make(i%2?'MBIS13':'MBIS15',i);
  case 'MBIS18':return i%3===0?make('MBIS06',i):i%3===1?make('MBIS15',i):q('Calcule l’aire d’un triangle rectangle dont les côtés de l’angle droit mesurent '+u+' et '+v+' cm.',(u*v/2)+' cm²','Aire = base × hauteur ÷ 2 = '+u+' × '+v+' ÷ 2.');
  case 'MBIS19':return make(['MBIS01','MBIS02','MBIS03'][i%3],i);
  case 'MBIS20':return make(['MBIS10','MBIS11','MBIS12'][i%3],i);
  case 'MBIS21':return make(['MBIS06','MBIS07','MBIS15'][i%3],i);
  case 'MBIS22':case 'MBIS23':return make(['MBIS02','MBIS12','MBIS13','MBIS15','MBIS18'][i%5],i);
  case 'TIM_FACTORISATION_BIS':return q('Factorise '+(k*a)+'x'+signed((i%2?-1:1)*k*b)+'.',(k)+'('+a+'x'+signed((i%2?-1:1)*b)+')','Un facteur commun est '+k+'. Divise les deux termes par ce facteur et écris le produit. D’autres factorisations équivalentes sont possibles.');
  case 'TIM_RECIPROQUE_THALES_BIS':{const small=a,large=a*k,other=b,otherLarge=b*k+(equal?0:1);return q('A, D, B sont alignés dans cet ordre ; A, E, C aussi. AD = '+small+', AB = '+large+', AE = '+other+', AC = '+otherLarge+' cm. (DE) et (BC) sont-elles parallèles ? Justifie.',equal?'Oui, parallèles.':'Non, non parallèles.','AD/AB = '+frac(small,large)+' ; AE/AC = '+frac(other,otherLarge)+'. '+(equal?'Rapports égaux : réciproque de Thalès.':'Rapports différents : contraposée de Thalès.'));}
  default:throw Error('Notion inconnue');
  }
 };
 return Array.from({length:10},(_,i)=>make(id,i));
}
function mount(host,id){
 let seed= Math.floor(Math.random()*997),index=0,questions=build(id,seed);
 const guest=!!window.__TIM_GUEST;
 let drafts=Array(10).fill(''),revealed=new Set();
 const el=(tag,txt)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n;};
 function button(label,fn){const b=el('button',label);b.type='button';b.className='spx-quick-link';b.onclick=fn;return b;}
 function render(){
  host.replaceChildren();
  host.append(el('h3','Entraînement libre'),el('p',guest?'10 questions · consultation seule':'10 questions · sans note ni XP · réponses non enregistrées'));
  const current=questions[index];if(!current)return;
  host.append(el('h4','Question '+(index+1)+' / 10'),el('p',current.prompt));
  if(!guest){
   const label=el('label','Ta réponse et ta démarche');const input=el('textarea');input.rows=4;input.className='answer wide';input.placeholder='Écris tes calculs et ta conclusion…';input.value=drafts[index];input.oninput=()=>{drafts[index]=input.value;};label.append(input);host.append(label);
   const answer=el('section');answer.hidden=!revealed.has(index);answer.className='spx-panel';
   answer.append(el('h4','Correction expliquée'),el('p','Réponse : '+current.answer),el('p',current.method),el('p','Compare avec ta démarche. Une écriture équivalente peut aussi être correcte.'));
   host.append(button('Voir la correction',()=>{revealed.add(index);answer.hidden=false;}),answer);
  }
  if(index>0)host.append(button('← Question précédente',()=>{index--;render();}));
  if(index<9)host.append(button('Question suivante →',()=>{index++;render();}));
  host.append(button('Nouvelle série de 10 questions',()=>{seed=(seed+1)%997;index=0;questions=build(id,seed);drafts=Array(10).fill('');revealed.clear();render();}));
 }
 render();
}
window.TIM_MATH_FREE={build,mount,ids};
})();
