/* Figures de repérage pour les énoncés de géométrie, tous exercices.
 * Aucune réponse, correction, tentative, XP ni appel réseau.
 * Ne jamais marquer un parallélisme ou un angle droit à démontrer.
 */
(function(){'use strict';
 const NS='http://www.w3.org/2000/svg';
 const clean=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const svgNode=(name,attrs,text)=>{
  const n=document.createElementNS(NS,name);
  for(const [key,value] of Object.entries(attrs||{}))n.setAttribute(key,String(value));
  if(text!==undefined)n.textContent=String(text);
  return n;
 };
 function paint(svg,name,attrs,text){const x=svgNode(name,attrs,text);svg.append(x);return x;}
 function segment(svg,p,q,color='#265d8c',w=3){
  paint(svg,'line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:color,'stroke-width':w,'stroke-linecap':'round'});
 }
 function label(svg,letter,point,dx=0,dy=-13){
  paint(svg,'circle',{cx:point[0],cy:point[1],r:3.8,fill:'#234e70'});
  paint(svg,'text',{x:point[0]+dx,y:point[1]+dy,fill:'#173b5b','text-anchor':'middle','font-size':18,'font-weight':750},letter);
 }
 function measure(svg,x,y,value){
  if(!value)return;
  const w=Math.max(44,String(value).length*7.4+12);
  paint(svg,'rect',{x:x-w/2,y:y-17,width:w,height:25,rx:6,fill:'#fff',stroke:'#aac4d9'});
  paint(svg,'text',{x,y:y+1,fill:'#183a58','font-size':13,'font-weight':650,'text-anchor':'middle'},value);
 }
 function base(kind,description){
  const fig=document.createElement('figure');
  fig.className='tim-math-bonus-figure tim-math-geometry-figure';
  fig.style.cssText='box-sizing:border-box;width:100%;max-width:560px;margin:14px 0 18px;padding:7px;border:1px solid #9bb8ce;border-radius:15px;background:#f8fbff;color:#1d3650';
  const svg=svgNode('svg',{viewBox:'0 0 400 320',role:'img','aria-label':description,style:'display:block;width:100%;max-width:100%;height:auto;margin:auto'});
  paint(svg,'title',{},description);
  paint(svg,'rect',{x:1,y:1,width:398,height:318,rx:12,fill:'#f8fbff',stroke:'#cfdfec'});
  fig.append(svg);
  const caption=document.createElement('figcaption');
  caption.textContent='Schéma de repérage, non à l’échelle. Les conditions de l’énoncé doivent être vérifiées par le calcul.';
  caption.style.cssText='font-size:13px;line-height:1.45;color:#334e68;text-align:center;padding:7px 4px';
  fig.append(caption);
  fig.dataset.diagramKind=kind;
  return {fig,svg,caption};
 }
 function lengths(prompt){
  const found={},source=String(prompt||'');
  const re=/\b([A-Z]{2})\s*=\s*([0-9]+(?:[,.][0-9]+)?)(?:\s*(cm|m)\b)?/g;
  for(const m of source.matchAll(re)){
   // AM/AB=2/5 exprime un rapport, jamais une longueur AB=2.
   if(/^\s*\/\s*\d/.test(source.slice(m.index+m[0].length)))continue;
   // La lettre « M » d'un point ne doit jamais devenir l'unité « mètre ».
   found[m[1].toUpperCase()]={value:m[2],number:Number(m[2].replace(',','.')),unit:m[3]||''};
  }
  return found;
 }
 function givenFraction(prompt,num,den){
  const re=new RegExp('\\b'+num+'\\s*\\/\\s*'+den+
   '\\s*=\\s*([0-9]+(?:[,.][0-9]+)?)\\s*\\/\\s*([0-9]+(?:[,.][0-9]+)?)','i');
  const m=re.exec(String(prompt||''));
  if(!m)return null;
  const numerator=Number(m[1].replace(',','.')),denominator=Number(m[2].replace(',','.'));
  if(!Number.isFinite(numerator)||!Number.isFinite(denominator)||denominator<=0)return null;
  return {ratio:numerator/denominator,label:num+'/'+den+' = '+m[1]+'/'+m[2]};
 }
 const interpolate=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const span=(data,key)=>data[key]?key+' : '+data[key].value+(data[key].unit?' '+data[key].unit:''):null;
 const nums=(data,a,b)=>data[a]&&data[b]?data[a].number/data[b].number:null;
 function thales(prompt,context){
  const normalized=clean(prompt);
  let crossed=/croisee|papillon/.test(normalized);
  let A='A',B='B',C='C',M='M',N='N';
  const named=/\btriangle\s+([A-Z]{3})\b/.exec(prompt);
  const paired=/\b([A-Z]),\s*([A-Z]),\s*([A-Z])\s+(?:sont align[eé]s dans cet ordre\s*;\s*|et\s+)([A-Z]),\s*([A-Z]),\s*([A-Z])/.exec(prompt);
  const align=paired?[[null,...paired.slice(1,4)],[null,...paired.slice(4,7)]]:[...prompt.matchAll(/\b([A-Z]),\s*([A-Z]),\s*([A-Z])\s+sont align[eé]s/g)];
  const members=[...prompt.matchAll(/\b([A-Z])\s+(?:est sur|appartient à|sur)\s*\[([A-Z])([A-Z])\]/g)];
  if(named)[A,B,C]=named[1];
  if(members.length>=2&&members[0][2]===members[1][2]){
   A=members[0][2];B=members[0][3];C=members[1][3];M=members[0][1];N=members[1][1];
  }else if(align.length>=2&&align[0][2]===align[1][2]&&align[0][1]!==align[1][1]){
   // Ordre M, A, B et N, A, C : le sommet A est entre les deux autres
   // points, configuration papillon, même sans le mot « papillon ».
   A=align[0][2];M=align[0][1];B=align[0][3];N=align[1][1];C=align[1][3];crossed=true;
  }else if(align.length>=2&&align[0][1]===align[1][1]){
   A=align[0][1];M=align[0][2];B=align[0][3];N=align[1][2];C=align[1][3];
  }else if(/\b(?:AD|AE|DE)\b/.test(prompt)||/\bA,\s*D,\s*B\b/.test(prompt)){M='D';N='E';}
  else if(named?.[1]==='CDG'){M='E';N='F';}
  else if(named&&named[1]!=='ABC')return null;
  // Formulation sémantique : « A entre M et B » (et entre N et C).
  if(new RegExp('\\b'+A.toLowerCase()+' entre '+M.toLowerCase()+' et '+B.toLowerCase()+'\\b').test(normalized))crossed=true;
  const left=A+M,right=A+N,baseL=A+B,baseR=A+C,inner=M+N,outer=B+C;
  const hasNames=new RegExp('\\b(?:'+[left,right,baseL,baseR,inner,outer].join('|')+')\\b').test(prompt)||members.length>=2||align.length>=2;
  if(!hasNames)return null;
  const data=lengths(prompt);
  for(const [k,v] of Object.entries(data))if(!data[k[1]+k[0]])data[k[1]+k[0]]=v;
  const ratioLeft=givenFraction(prompt,left,baseL),ratioRight=givenFraction(prompt,right,baseR),ratioBase=givenFraction(prompt,inner,outer);
  let r1=nums(data,left,baseL)??ratioLeft?.ratio,r2=nums(data,right,baseR)??ratioRight?.ratio;
  const rb=nums(data,inner,outer)??ratioBase?.ratio;
  // Le parallélisme n'est « donné » que dans une affirmation déclarative :
  // jamais quand l'énoncé le nie, l'interroge ou demande de le démontrer.
  const parallelDenied=/aucun parallelisme|parallelisme n'est (?:pas )?(?:indique|donne|precise)|pas (?:indique|donne|precise)[^.]{0,40}parallel|on ne sait pas si|peut-on (?:dire|affirmer|conclure)|a demontrer|a prouver|demontre(?:r|z)? (?:que )?.{0,30}parallel|justifie(?:r|z)? (?:que )?.{0,30}parallel/.test(normalized);
  const givenParallel=!parallelDenied&&new RegExp('\\('+inner+'\\)\\s+(?:est\\s+)?parall[eè]le\\s+[àa]\\s+\\('+outer+'\\)|\\('+inner+'\\)\\s*(?://|∥)\\s*\\('+outer+'\\)|\\('+inner+'\\)\\s*parall[eè]le\\s+[àa]\\s+\\('+outer+'\\)','i').test(prompt)
    && !new RegExp('\\('+inner+'\\)\\s*(?:est\\s+)?parall[eè]le\\s+[àa]\\s+\\('+outer+'\\)\\s*\\?','i').test(prompt)
    && !new RegExp('\\('+inner+'\\)\\s*(?://|∥)\\s*\\('+outer+'\\)\\s*\\?').test(prompt);
  const givenEqual=new RegExp(left+'\\s*/\\s*'+baseL+'\\s*=\\s*'+right+'\\s*/\\s*'+baseR).test(prompt);
  const valid=r=>Number.isFinite(r)&&r>0&&(crossed||r<1);
  // Sans rapports connus ni parallélisme donné, ne pas inventer une configuration.
  if(!givenParallel&&!givenEqual&&!(valid(r1)&&valid(r2)))return null;
  if(givenParallel||givenEqual){
   const t=[r1,r2,rb].find(valid)??0.48;
   if([r1,r2,rb].filter(valid).some(r=>Math.abs(r-t)>1e-8))return null;
   r1=r2=t;
  }
  if(!valid(r1)||!valid(r2))return null;
  const scale=crossed?Math.min(1,.9/Math.max(r1,r2)):1;
  const {fig,svg,caption}=base('thales','Configuration '+(crossed?'croisée':'emboîtée')+' : '+[A,M,B].join(', ')+' et '+[A,N,C].join(', ')+' alignés');
  const P=crossed?{[A]:[200,152],[B]:[340,52],[C]:[340,252]}:{[A]:[199,43],[B]:[60,249],[C]:[342,249]};
  if(crossed){P[B]=interpolate(P[A],P[B],scale);P[C]=interpolate(P[A],P[C],scale);}
  P[M]=interpolate(P[A],P[B],crossed?-r1:r1);P[N]=interpolate(P[A],P[C],crossed?-r2:r2);
  segment(svg,crossed?P[M]:P[A],P[B]);segment(svg,crossed?P[N]:P[A],P[C]);
  segment(svg,P[B],P[C],'#376c91',3);segment(svg,P[M],P[N],'#c0772b',4);
  label(svg,A,P[A]);label(svg,B,P[B],-10,crossed?-13:22);label(svg,C,P[C],10,22);label(svg,M,P[M],-18,0);label(svg,N,P[N],18,0);
  const loc=crossed?{[baseL]:[300,76],[baseR]:[300,229],[outer]:[350,152],[left]:[105,233],[right]:[105,73],[inner]:[65,152]}:{[baseL]:[58,142],[baseR]:[342,142],[outer]:[198,277],[left]:[111,91],[right]:[285,91],[inner]:[200,164]};
  for(const [key,point] of Object.entries(loc))if(data[key])measure(svg,...point,span(data,key));
  if(ratioLeft&&!data[baseL])measure(svg,93,296,ratioLeft.label);
  if(ratioRight&&!data[baseR])measure(svg,307,296,ratioRight.label);
  if(ratioBase&&!data[inner]&&!ratioLeft&&!ratioRight)measure(svg,200,296,ratioBase.label);
  caption.textContent=givenParallel?'Le parallélisme est donné. Schéma de repérage, longueurs non nécessairement à l’échelle.':'Schéma de repérage : le parallélisme doit être justifié par le calcul, pas par l’apparence.';
  return fig;
 }
 function triangle(prompt,context){
  const normalized=clean(prompt);
  const named=(/\btriangle\s+([A-Z]{3})\b/.exec(prompt)||/\b([A-Z]{3})\s+(?:est\s+(?:un\s+)?triangle|rectangle\s+en)\b/.exec(prompt)||[])[1];
  const letters=named||'ABC';
  const [a,b,c]=letters.split('');
  const explicit=(/rectangle\s+en\s+([A-Z])\b/i.exec(prompt)||[])[1]||'';
  const right=[a,b,c].includes(explicit)?explicit:(!named&&/\btriangle\s+rectangle\b/i.test(prompt)?b:'');
  const data=lengths(prompt);
  // Les segments AB et BA désignent la même longueur.
  const reversed={};
  for(const [k,v] of Object.entries(data))reversed[k[1]+k[0]]=v;
  for(const [k,v] of Object.entries(reversed))if(!data[k])data[k]=v;
  // Pour un triangle sans noms de sommets, les lettres sont des repères
  // de dessin, et les nombres restent ceux de l'énoncé.
  const number='([0-9]+(?:[,.][0-9]+)?)',unit='(cm|m)';
  const pair=new RegExp('deux côtés (?:de l[’\\x27]angle droit|perpendiculaires)(?: de| mesurent)? '+number+'\\s*'+unit+'\\s+et\\s+'+number+'\\s*'+unit,'i').exec(prompt);
  const hyp=new RegExp('hypoténuse (?:vaut|mesure) '+number+'\\s*'+unit+'\\s+et un côté de l[’\\x27]angle droit(?: mesure)? '+number+'\\s*'+unit,'i').exec(prompt);
  const triple=new RegExp('(?:a pour côtés|de côtés|côtés (?:d[’\\x27]un triangle )?mesurent) '+number+'\\s*(?:cm|m)?\\s*,\\s*'+number+'\\s*(?:cm|m)?\\s+et\\s+'+number+'\\s*(cm|m)?','i').exec(prompt);
  const set=(k,value,unit)=>{if(!data[k])data[k]={value,unit:unit||'',number:Number(value.replace(',','.'))};};
  if(!named&&right===b&&pair){set(a+b,pair[1],pair[2]);set(b+c,pair[3],pair[4]);}
  if(!named&&right===b&&hyp){set(a+c,hyp[1],hyp[2]);set(a+b,hyp[3],hyp[4]);}
  if(!named&&triple){set(a+b,triple[1],triple[4]);set(b+c,triple[2],triple[4]);set(a+c,triple[3],triple[4]);}

  let p;
  if(right===a)p={ [a]:[74,250],[b]:[74,55],[c]:[334,250] };
  else if(right===b)p={ [a]:[74,55],[b]:[74,250],[c]:[334,250] };
  else if(right===c)p={ [a]:[74,250],[b]:[334,55],[c]:[334,250] };
  else {
   p={ [a]:[192,44],[b]:[60,245],[c]:[342,245] };
   // Si les trois longueurs sont données, construire le triangle par
   // intersection de deux cercles plutôt que supposer une forme quelconque.
   const ab=data[a+b]?.number,bc=data[b+c]?.number,ac=data[a+c]?.number;
   if([ab,bc,ac].every(v=>Number.isFinite(v)&&v>0)){
    if(ab+bc<=ac||ab+ac<=bc||bc+ac<=ab)return null;
    const x=(ab*ab+bc*bc-ac*ac)/(2*bc),y=Math.sqrt(Math.max(0,ab*ab-x*x));
    const lo=Math.min(0,x),hi=Math.max(bc,x),scale=Math.min(260/(hi-lo),180/y);
    const origin=70-lo*scale;
    p={ [b]:[origin,245],[c]:[origin+bc*scale,245],[a]:[origin+x*scale,245-y*scale] };
   }
  }
  const {fig,svg,caption}=base('triangle','Triangle '+letters+(right?' rectangle en '+right:' sans angle droit présumé'));
  segment(svg,p[a],p[b]);segment(svg,p[b],p[c]);segment(svg,p[c],p[a]);
  for(const letter of [a,b,c])label(svg,letter,p[letter],letter===a?0:letter===b?-14:14,letter===a?-13:20);
  if(right){
   const q=p[right],h=right===a?13:13;
   const other=[a,b,c].filter(k=>k!==right);
   const v1=other.map(k=>p[k]).filter(t=>Math.abs(t[0]-q[0])<1)[0];
   const v2=other.map(k=>p[k]).filter(t=>Math.abs(t[1]-q[1])<1)[0];
   if(v1&&v2){
    const dx=v2[0]>q[0]?1:-1,dy=v1[1]>q[1]?1:-1;
    paint(svg,'path',{d:'M'+q[0]+','+(q[1]+dy*h)+' L'+(q[0]+dx*h)+','+(q[1]+dy*h)+' L'+(q[0]+dx*h)+','+q[1],
     fill:'none',stroke:'#bd6427','stroke-width':2.8});
   }
   caption.textContent=explicit?'L’angle droit en '+right+' est donné dans l’énoncé. Schéma non à l’échelle.':'Le triangle est rectangle d’après l’énoncé. Les lettres sont des repères ajoutés au dessin. Schéma non à l’échelle.';
  }else{
   caption.textContent='Aucun angle droit marqué : il faut vérifier les longueurs avant de conclure. Schéma non à l’échelle.';
  }
  const sides=[a+b,b+c,a+c];
  const places=right===a?[[62,143],[291,137],[210,273]]:right===c?[[210,137],[343,145],[210,273]]:[[62,143],[210,273],[291,137]];
  sides.forEach((name,i)=>{if(data[name])measure(svg,...places[i],span(data,name));});
  return fig;
 }
 function rectangle(prompt){
  const values=[...String(prompt||'').matchAll(/([0-9]+(?:[,.][0-9]+)?)\s*(cm|m)\b/gi)].slice(0,2);
  const {fig,svg,caption}=base('rectangle','Rectangle, longueur et largeur indiquées lorsqu’elles sont fournies');
  paint(svg,'rect',{x:67,y:67,width:256,height:174,rx:1,fill:'#e4f2fd',stroke:'#225c8e','stroke-width':4});
  const diagonal=/\bdiagonale\b/i.test(prompt);
  if(diagonal){segment(svg,[67,241],[323,67],'#b96427',3);}
  if(values.length===2){
   measure(svg,195,49,values[0][1]+' '+values[0][2]);
   measure(svg,351,149,values[1][1]+' '+values[1][2]);
   caption.textContent=diagonal?'La diagonale relie deux sommets opposés. Les côtés perpendiculaires sont donnés. Schéma non à l’échelle.':'Les deux mesures reprises sont données dans l’énoncé. Ne confonds pas aire et périmètre.';
  }else caption.textContent='Repère les quatre côtés du rectangle : deux longueurs et deux largeurs. Schéma non à l’échelle.';
  return fig;
 }
 function choose(prompt,hint){
  const s=String(prompt||''),c=clean(s),h=clean(hint);
  if(!s.trim())return null;
  if(/enonce (?:du|de|n.est pas)|le professeur a demande|page \d+.*manu|reproduire le devoir/.test(c))return null;
  if(/thales|thal[eè]s|parallele|align[eé]|droites? \(|\b(?:AM|AN|AD|AE)\s*\/\s*(?:AB|AC)\b/i.test(c)||
    (/thales|thal[eè]s/.test(h)&&/triangle|rapport|reciproque|segment|angles?|droites?|align|parallele|position|configuration|egalit|conclu|redaction|\babc\b|\bad\s*=|\bae\s*=|\bam\s*=|\ban\s*=/i.test(c))){
   return 'thales';
  }
  if(/\brectangle\b/.test(c)&&/\bdiagonale\b/.test(c)&&!(/triangle rectangle/.test(c)))return 'rectangle';
  if(/pythagore|hypotenuse|triangle (?:[A-Z]{3} )?rectangle|nature du triangle|triangle .*cotes|triangle .*angles|diagonale/i.test(c)||
    (/pythagore|triangle rectangle|contraposee/.test(h)&&/triangle|longueur|perimetre|aire|rectangle|cotes?|hypotenuse|calcul|nature|carre du cote/i.test(c))){
   return 'triangle';
  }
  if(/rectangle|potager rectangulaire|contour d.un cadre|perimetre de l.affiche|affiche rectangulaire/i.test(c)||
    (/rectangle|perimetre/.test(h)&&/perimetre|aire|contour|cadre|longueur/i.test(c))){
   return 'rectangle';
  }
  return null;
 }
 function renderPrompt(prompt,hint='',contextPrompt=''){
  const kind=choose(prompt,hint);
  if(!kind)return null;
  const full=contextPrompt&&contextPrompt!==prompt?String(contextPrompt)+' '+String(prompt):String(prompt);
  if(kind==='thales')return thales(full,hint);
  if(kind==='triangle')return triangle(full,hint);
  return rectangle(full);
 }
 const BD1611_PROMPTS=[
  'Dans le triangle ABC, M est sur [AB] et N sur [AC], dans le même ordre. On sait que AM/AB = AN/AC. Quelle conclusion permet la réciproque de Thalès ?',
  'A, M, B et A, N, C sont alignés dans cet ordre. AM = 2, AB = 6, AN = 3, AC = 9. (MN) et (BC) sont-elles parallèles ?',
  'A, M, B et A, N, C sont alignés dans cet ordre. AM = 2, AB = 7, AN = 3, AC = 9. Quelle conclusion peut-on justifier ?',
  'Même configuration : AM = 4, AB = 12, AN = 5, AC = 15. Quelle égalité de rapports est correcte ?',
  'M est sur [AB] et N sur [AC], dans le même ordre. AM = 3, AB = 9, AN = 6, AC = 12. (MN) et (BC) sont-elles parallèles ?',
  'Pourquoi faut-il vérifier que A, M, B et A, N, C sont alignés dans le même ordre ?',
  'AM/AB = AN/AC. AM = 3 cm, AB = 9 cm et AC = 15 cm. Calcule AN en cm. Écris seulement le nombre.',
  'On sait déjà que (MN) est parallèle à (BC). Quel résultat mathématique peut-on utiliser en premier ?',
  'A, M, B et A, N, C sont alignés dans le même ordre. AM/AB = 2/5 et AN/AC = 4/10. Quelle conclusion ?',
  'Comment rédiger correctement une conclusion avec la réciproque de Thalès ?'
 ];
 function displayPrompt(ex,index,fallback){
  return ex?.id==='BD1611_MA01'&&BD1611_PROMPTS[index]?BD1611_PROMPTS[index]:fallback;
 }
 function render(ex,index){
  if(!ex||ex.subject!=='Mathématiques')return null;
  const q=ex.questions?.[index];if(!q)return null;
  // Utiliser le même énoncé que celui effectivement présenté dans l'exercice.
  const prompt=displayPrompt(ex,index,String(q.q||q.prompt||''));
  const hint=String(ex.title||'')+' '+String(ex.topic||'')+' '+String(ex.chapter||'');
  let shared='';
  if((/quel(?:le)? est (?:son|sa)|quel est le (?:perimetre|périmètre)/i.test(prompt))&&ex.questions?.length){
   shared=String(ex.questions.find(x=>/AB\s*=\s*[0-9]|triangle\s+[A-Z]{3}/i.test(x.q||x.prompt||''))?.q||'');
  }
  return renderPrompt(prompt,hint,shared);
 }

 // Reconstitue les figures importées dont les mesures sont explicitement
 // inscrites. Ne dessine jamais une longueur inconnue comme donnée chiffrée.
 function renderImportedPair(q){
  if(typeof q?.diagramSvg!=='string'||q.diagramSvg.length>25000)return null;
  let texts;
  try{
   const doc=new DOMParser().parseFromString(q.diagramSvg,'image/svg+xml');
   if(doc.querySelector('parsererror'))return null;
   texts=[...doc.querySelectorAll('text')].map(t=>t.textContent.trim());
  }catch{return null;}
  const val=s=>Number(s.replace(',','.'));
  const fmt=n=>String(Math.round(n*1e8)/1e8).replace('.',',');
  const positive=x=>Number.isFinite(x)&&x>0;
  let shapes=[],mode='';
  const names=texts.map(t=>/^Triangle équilatéral ([A-Z]{3})$/i.exec(t)).filter(Boolean);
  const equi=texts.map(t=>/^([0-9]+(?:[,.][0-9]+)?)\s*(cm|m)$/.exec(t)).filter(Boolean);
  if(names.length===2&&equi.length===2&&equi[0][2]===equi[1][2]){
   mode='equilateral';
   shapes=names.map((m,i)=>({name:m[1],letters:m[1].split(''),base:val(equi[i][1]),left:val(equi[i][1]),right:val(equi[i][1]),unit:equi[i][2],equi:true}));
  }else{
   const sides=texts.map(t=>/^([A-Z]{2})\s*=\s*([0-9]+(?:[,.][0-9]+)?)$/.exec(t)).filter(Boolean);
   if(sides.length===6&&/triangles?/i.test(q.q||'')){
    const build=rows=>{
     const letters=[...new Set(rows.flatMap(r=>r[1].split('')))];
     if(letters.length!==3)return null;
     const byKey=new Map(rows.map(r=>[r[1].split('').sort().join(''),val(r[2])]));
     const longest=[...rows].sort((a,b)=>val(b[2])-val(a[2]))[0];
     const [a,c]=longest[1].split(''),b=letters.find(x=>x!==a&&x!==c);
     const get=(x,y)=>byKey.get([x,y].sort().join(''));
     return {name:letters.join(''),letters:[a,b,c],base:get(a,c),left:get(a,b),right:get(b,c),unit:''};
    };
    shapes=[build(sides.slice(0,3)),build(sides.slice(3))];mode='sss';
   }else{
    const bases=texts.map(t=>/^base\s+([0-9]+(?:[,.][0-9]+)?)\s*(cm|m)$/i.exec(t)).filter(Boolean);
    const heights=texts.map(t=>/^hauteur\s+([0-9]+(?:[,.][0-9]+)?)\s*(cm|m)$/i.exec(t)).filter(Boolean);
    if(bases.length===2&&heights.length===1&&bases.every(x=>x[2]===heights[0][2])&&texts.some(t=>/grande voile/i.test(t))&&texts.some(t=>/petite voile/i.test(t))){
     const w=val(bases[0][1]),h=val(heights[0][1]),w2=val(bases[1][1]);
     shapes=[{name:'Grande voile',base:w,height:h,unit:bases[0][2],heightKnown:true},{name:'Petite voile',base:w2,height:h*w2/w,unit:bases[0][2],heightKnown:false}];mode='sails';
    }
   }
  }
  if(shapes.length!==2||shapes.some(x=>!x||!positive(x.base)))return null;
  const geometry=shapes.map(s=>{
   if(mode==='sails')return positive(s.height)?{...s,x:s.base*0.25,y:s.height}:null;
   if(!positive(s.left)||!positive(s.right)||s.left+s.right<=s.base||s.left+s.base<=s.right||s.right+s.base<=s.left)return null;
   const x=(s.left*s.left+s.base*s.base-s.right*s.right)/(2*s.base);
   const y=Math.sqrt(Math.max(0,s.left*s.left-x*x));
   return positive(y)?{...s,x,y}:null;
  });
  if(geometry.some(x=>!x))return null;
  const extent=Math.max(...geometry.map(s=>Math.max(s.base,s.x)-Math.min(0,s.x)));
  const high=Math.max(...geometry.map(s=>s.y));
  // Une seule échelle pour les deux figures, deux zones séparées.
  const scale=Math.min(210/extent,126/high);
  const {fig,svg,caption}=base('imported-pair','Deux triangles, construits à la même échelle avec les mesures de l’énoncé');
  svg.setAttribute('viewBox','0 0 400 440');
  svg.firstElementChild.nextElementSibling?.setAttribute('height','438');
  const labelSide=(p,r,text,out)=>{
   const dx=r[0]-p[0],dy=r[1]-p[1],len=Math.hypot(dx,dy);
   const x=(p[0]+r[0])/2+out*(-dy/len)*20,y=(p[1]+r[1])/2+out*(dx/len)*20;
   paint(svg,'text',{x,y:y+4,'text-anchor':'middle','font-size':15,'font-weight':650,fill:'#183a58'},text);
  };
  geometry.forEach((s,i)=>{
   const baseline=166+i*238,offset=200-(Math.min(0,s.x)+Math.max(s.base,s.x))*scale/2;
   const a=[offset,baseline],b=[offset+s.x*scale,baseline-s.y*scale],c=[offset+s.base*scale,baseline];
   const color=i?'#247b69':'#265d8c';
   paint(svg,'path',{d:'M'+a.join(',')+' L'+b.join(',')+' L'+c.join(',')+' Z',fill:i?'#e1f3ed':'#e5f1fc',stroke:color,'stroke-width':2.8,'stroke-linejoin':'round'});
   paint(svg,'text',{x:200,y:20+i*224,'text-anchor':'middle','font-size':15,'font-weight':700,fill:'#183a58'},s.name);
   const units=s.unit?' '+s.unit:'';
   labelSide(a,c,(mode==='sails'?'Base : ':'')+fmt(s.base)+units,1);
   if(mode==='sails'){
    // Le trait vertical est la hauteur du triangle ; la mesure cherchée
    // n'est pas inscrite sur la deuxième figure.
    const n=Math.min(12,s.base*scale*.18),foot=[b[0],a[1]];
    paint(svg,'line',{x1:b[0],y1:b[1],x2:foot[0],y2:foot[1],stroke:'#c0772b','stroke-width':2,'stroke-dasharray':'5 3'});
    paint(svg,'path',{d:'M'+foot[0]+','+(foot[1]-n)+' h'+n+' v'+n,fill:'none',stroke:'#c0772b','stroke-width':2});
    if(s.heightKnown)paint(svg,'text',{x:a[0]-12,y:(b[1]+foot[1])/2+4,'text-anchor':'end','font-size':15,'font-weight':650,fill:'#183a58'},'H : '+fmt(s.height)+units);
   }else{
    label(svg,s.letters[0],a,-13,15);label(svg,s.letters[1],b,0,-12);label(svg,s.letters[2],c,13,15);
    if(mode==='sss'){labelSide(a,b,fmt(s.left)+units,-1);labelSide(b,c,fmt(s.right)+units,-1);}
    if(mode==='equilateral'){
     // Trois longueurs égales, donc mêmes marques (donnée, pas résultat).
     for(const [p,r] of [[a,b],[b,c],[c,a]]){
      const dx=r[0]-p[0],dy=r[1]-p[1],d=Math.hypot(dx,dy),mx=(p[0]+r[0])/2,my=(p[1]+r[1])/2;
      for(const shift of (i?[-3,3]:[0]))segment(svg,[mx+dx/d*shift+dy/d*5,my+dy/d*shift-dx/d*5],[mx+dx/d*shift-dy/d*5,my+dy/d*shift+dx/d*5],color,2);
     }
    }
   }
  });
  caption.textContent='Figures construites à la même échelle. Justifie les réponses par les propriétés et les calculs.';
  return fig;
 }

 window.TIM_GEOMETRY_DIAGRAMS=Object.freeze({render,renderPrompt,displayPrompt,choose,renderImportedPair});
})();
