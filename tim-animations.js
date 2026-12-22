/* Animations validées : ouverture des exercices et révélation des XP.
   Visuel uniquement : aucune modification des notes, corrections ou tentatives. */
(()=>{'use strict';
 // Original conservé séparément : assets/animations/Tim_Defi_Du_Jour_Valide.gif
 // La carte quotidienne continue d'utiliser son WebP actuel sans changement.
 const root='./assets/animations/';
 const files={
  daily:'../loup-defi-original.webp',
  reward:'../loup-defi-original.webp',
  weeklyPartial:'../loup-weekly-anime.webp',
  sundayPartial:'../loup-sunday-anime.webp',
  opening:'Tim_Ouverture_Exercice_Splash_Tan_Tan_V6_Moins_Aigue.mp4',
  minus2Film:'Tim_Animation_Minus2XP_Vitre.mp4',
  halfArcherFilm:'Tim_Animation_0_5XP_Archer.mp4',
  plus3:'Tim_Animation_3XP_Mouche.mp4',
  plus4:'Tim_Animation_4XP_Peinture_v1.mp4',
  plus5:'Tim_Animation_5XP_AssautPeinture_v1.mp4',
  plus2:'Tim_Animation_2XP_Grattage.mp4',
  plus2half:'Tim_Animation_2_5XP_Derapage_v2.mp4',
  plus1:'Tim_Animation_1XP_Vitre_Embuee.mp4',
  plusHalf:'../loup-daily-anime.webp',
  rewardExact:'../loup-daily-anime.webp',
  zero:'Tim_Animation_0XP_Toc_Toc_Paume.mp4',
  minus1:'Tim_Animation_Minus1XP_Tete_Penaude.gif',
  saturday:'Tim_Defi_Du_Samedi_10XP.gif',
  sunday:'Tim_Defi_Du_Dimanche_20XP_Original.mp4',
  sundayCard:'Tim_Defi_Du_Dimanche_20XP_Original.gif',
  bonus:'Tim_Defi_Bonus_5XP.gif'
 };
 const dur={minus1:5000,saturday:6500,sunday:6500,bonus:6500,
  weeklyPartial:3500,sundayPartial:3500,reward:3200,plusHalf:4600,rewardExact:4600};
 const url=key=>key==='minus2Film'?(window.TIM_MINUS2_FILM_URI||''):key==='halfArcherFilm'?'./assets/animations/Tim_Animation_0_5XP_Archer_v2.mp4?v=vol-20261222-v2':files[key]?root+files[key]:'';
 const motionOK=()=>!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let active=null;
 function close(){
  if(!active)return;
  const {layer,media,resolve,timer,cleanup}=active;active=null;
  try{cleanup?.();}catch{}
  if(timer!==null)clearTimeout(timer);
  if(media?.tagName==='VIDEO'){
   media.pause();media.removeAttribute('src');media.load();
  }
  layer.remove();resolve();
 }
 function xpLabel(xp){
  const numeric=Number(xp);
  if(!Number.isFinite(numeric))return '';
  return (numeric>0?'+':'')+numeric.toLocaleString('fr-FR',{maximumFractionDigits:2})+' XP';
 }
 // Bouton Passer toujours disponible ; si le média ne charge pas,
 // on affiche quand même le résultat confirmé par le serveur.
 function play(key,options={}){
  const xp=typeof options.xp==='number'&&Number.isFinite(options.xp)?options.xp:null;
  // En mode mouvement réduit, la récompense reste consultable sans animation.
  const hasMedia=motionOK()&&Boolean(files[key]);
  if((!hasMedia&&xp===null)||!document.body)return Promise.resolve();
  close();
  return new Promise(resolve=>{
   const layer=document.createElement('div');layer.className='tim-anim-overlay';
   layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');
   layer.setAttribute('aria-label',options.parentPractice?'Simulation Parent — animation de la note':xp!==null?'Révélation des XP':key==='opening'?'Ouverture de l’exercice':'Animation du loup');
   const card=document.createElement('div');card.className='tim-anim-card';
   if(options.parentPractice){
    const simulation=document.createElement('div');simulation.className='tim-anim-simulation';
    simulation.textContent='SIMULATION PARENT · 0 XP enregistrés';
    card.append(simulation);
   }
   const media=hasMedia?(files[key].endsWith('.mp4')?document.createElement('video'):document.createElement('img')):null;
   // Récompense de 0,5 XP : le loup neutre ne contient aucun montant imprimé.
   // Le montant exact est animé séparément, sans masquer le personnage.
   const halfBadge=media&&(key==='plusHalf'&&xp===0.5||key==='rewardExact'&&xp!==null)?document.createElement('div'):null;
   if(halfBadge){
    halfBadge.className='tim-anim-half-xp';
    halfBadge.textContent=xpLabel(xp);
    halfBadge.hidden=true;
   }
   const award=xp===null?null:document.createElement('div');
   if(award){
    award.className='tim-anim-award';award.hidden=!!media;
    const caption=document.createElement('span');
    caption.className='tim-anim-award-caption';
    caption.textContent='RÉSULTAT DU DÉFI';
    if(options.kind==='training'||options.kind==='bonus')caption.textContent='RÉSULTAT DE L’EXERCICE';
    award.append(caption);
    const value=document.createElement('strong');value.className='tim-anim-award-value';
    value.textContent=xpLabel(xp);award.append(value);
    if(options.parentPractice){
     const label=document.createElement('span');label.className='tim-anim-award-grade';
     label.textContent='XP simulés — aucun résultat de Tim modifié';award.append(label);
    }
    if(Number.isFinite(options.score)&&Number.isFinite(options.total)){
     const grade=document.createElement('span');grade.className='tim-anim-award-grade';
     grade.textContent=options.total>0?'Note : '+options.score.toLocaleString('fr-FR')+' / '+options.total.toLocaleString('fr-FR'):'Rédaction à comparer au corrigé (non notée automatiquement)';
     award.append(grade);
    }
   }
   const skip=document.createElement('button');skip.type='button';skip.className='tim-anim-skip';
   skip.textContent=key==='opening'?'Passer l’animation':'Voir ma correction';
   skip.onclick=close;
   const sound=document.createElement('button');sound.type='button';sound.className='tim-anim-skip';
   sound.textContent='Activer le son';sound.hidden=true;
   card.append(...[media,halfBadge,award,sound,skip].filter(Boolean));layer.append(card);document.body.append(layer);
   active={layer,media,resolve,timer:null,stage:'media'};
   const next=()=>{
    if(active?.layer!==layer||active.stage!=='media')return;
    if(!award){close();return;}
    active.stage='award';
    if(active.timer!==null)clearTimeout(active.timer);
    if(media)media.hidden=true;
    if(halfBadge)halfBadge.hidden=true;
    award.hidden=false;sound.hidden=true;
    active.timer=setTimeout(close,1750);
   };
   if(!media){
    active.stage='award';active.timer=setTimeout(close,2200);
    return;
   }
   media.className='tim-anim-media';media.setAttribute('aria-label',(key==='plusHalf'||key==='rewardExact')?'Animation '+xpLabel(xp):'Animation '+key);
   media.onerror=next;
   if(media.tagName==='VIDEO'){
    media.playsInline=true;media.preload='auto';media.autoplay=true;
    media.muted=window.TIM_SOUND?.on===false;
    media.volume=.75;media.onended=next;
    sound.onclick=()=>{media.muted=false;media.play()?.then(()=>sound.hidden=true).catch(()=>{});};
   }else{
    media.alt='Animation du loup';media.onload=()=>{
     if(active?.media!==media||active.stage!=='media')return;
     if(active.timer!==null)clearTimeout(active.timer);
     if(halfBadge)halfBadge.hidden=false;
     active.timer=setTimeout(next,dur[key]||6000);
    };
   }
   if(halfBadge)active.timer=setTimeout(next,9000); // Ne jamais bloquer la correction si le média tarde.
   media.src=url(key);
   if(media.tagName==='VIDEO'){
    const attempt=media.play();
    attempt?.catch?.(()=>{
     if(active?.media!==media)return;
     media.muted=true;sound.hidden=false;
     media.play()?.catch?.(next);
    });
    active.timer=setTimeout(next,key==='opening'?6500:16000);
   }
  });
 }
 // Les scènes de résultat n'affichent JAMAIS les vidéos d'invitation.
 // Chaque palier a sa propre mise en scène (couleur, symbole, mouvement, message).
 const STAGES={
  '-2':['repair','✦','On reprend les bases','#f4a8a0','#472b49',2],
  '-1':['reset','↻','Tu peux rebondir','#ffba99','#503645',3],
  '0':['steady','○','Continue à t’entraîner','#c5dcf4','#263c64',4],
  '0.5':['spark','✧','Un premier pas !','#fce39b','#184d64',5],
  '1':['rise','★','Bien joué !','#f3e7ae','#245b73',6],
  '2':['twin','✦','Deux étoiles !','#7ef2dc','#155b60',7],
  '2.5':['ripple','✦','Beau progrès !','#acfff0','#225777',8],
  '3':['comet','★','Mission accomplie !','#8ddcff','#25469c',9],
  '4':['orbit','✧','Tu prends de la vitesse !','#92e8ff','#23457e',10],
  '5':['fan','✦','Belle réussite !','#8bffcc','#1f5a66',11],
  '6':['wave','★','Tu avances bien !','#b4ffdb','#264e6b',12],
  '7':['burst','✦','Très bon travail !','#a5d6ff','#363780',13],
  '8':['shower','✧','Super progression !','#d8bcff','#4c3887',14],
  '9':['spiral','★','Presque au sommet !','#f2d2ff','#593b8b',15],
  '10':['medal','✦','Cap des 10 XP !','#ffdc78','#78521f',16],
  '11':['ribbon','✧','Une très belle performance !','#ffd9a8','#63426c',17],
  '12':['fountain','★','Excellent !','#9defff','#215b87',18],
  '13':['constellation','✦','Tu maîtrises de mieux en mieux !','#cebfff','#463b83',19],
  '14':['aurora','✧','Excellent contrôle !','#99ffe0','#255477',20],
  '15':['firework','★','Bravo pour cette réussite !','#ffd578','#7b3b64',21],
  '16':['crown','✦','Quel beau résultat !','#ffe9b7','#735725',22],
  '17':['meteor','✧','Tu es tout près du maximum !','#a6dcff','#3644a0',23],
  '18':['galaxy','★','Performance exceptionnelle !','#f6beff','#573d99',24],
  '19':['victory','✦','À un pas du maximum !','#ffebb2','#77551c',25],
  '20':['champion','★','Défi parfait !','#fff4ba','#94601f',28]
 };
 function resultStyle(xp){
  const key=String(xp),entry=STAGES[key]||(xp<0?STAGES['-1']:xp===0?STAGES['0']:xp<1?STAGES['0.5']:STAGES[String(Math.min(20,Math.floor(xp)))]);
  const [effect,symbol,message,accent,shade,count]=entry;
  return {effect,symbol,message,accent,shade,count};
 }
 function resultNote(score,total){
  if(typeof score!=='number'||typeof total!=='number'||!Number.isFinite(score)||!Number.isFinite(total)||total<=0||score<0||score>total)return null;
  const denominator=total===40?20:total, numerator=total===40?score/2:score;
  return {numerator,denominator,ratio:score/total,label:numerator.toLocaleString('fr-FR',{maximumFractionDigits:4})+' / '+denominator.toLocaleString('fr-FR',{maximumFractionDigits:4}),raw:total===40?score.toLocaleString('fr-FR',{maximumFractionDigits:4})+' / 40 points':null};
 }
 function create(tag,cls,content){
  const n=document.createElement(tag);if(cls)n.className=cls;if(content!==undefined)n.textContent=content;return n;
 }
 function style(n,key,val){n.style?.setProperty(key,String(val));}
 function playResultScene({xp,score,total,kind,parentPractice=false,demo=false}){
  if(!document.body||!Number.isFinite(xp))return Promise.resolve();
  close();
  const note=resultNote(score,total),look=resultStyle(xp),reduced=!motionOK();
  const gag=!reduced?window.TIM_GAGS?.descriptor?.(xp):null;
  return new Promise(resolve=>{
   const layer=create('div','tim-anim-overlay tim-result-overlay');
   layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');
   layer.setAttribute('aria-label',(parentPractice?'Simulation Parent — ':demo?'Démonstration — ':'')+'Résultat : '+(note?note.label+' · ':'')+xpLabel(xp));
   const previousFocus=document.activeElement,card=create('div','tim-result-card');
   card.setAttribute('data-effect',look.effect);card.setAttribute('data-stage',reduced?'xp':'note');
   card.setAttribute('data-motion',reduced?'reduced':'full');
   style(card,'--result-accent',look.accent);style(card,'--result-shade',look.shade);
   style(card,'--result-progress',(note?note.ratio*100:0)+'%');
   const label=create('div','tim-result-mode',demo?((xp===.5||xp===2.5||xp===4||xp===5)?'DÉMONSTRATION · Résultat non enregistré':'DÉMONSTRATION · 0 XP enregistrés'):parentPractice?((xp===.5||xp===2.5||xp===4||xp===5)?'SIMULATION PARENT · Résultat non enregistré':'SIMULATION PARENT · 0 XP enregistrés'):kind==='sunday'?'GRAND DÉFI DU DIMANCHE':kind==='weekly'?'DÉFI DU SAMEDI':kind==='daily'?'DÉFI QUOTIDIEN':'RÉSULTAT DE L’EXERCICE');
   const scene=create('div','tim-result-scene'+(gag?' tim-gag-scene':''));
   const field=create('div','tim-result-particles');field.setAttribute('aria-hidden','true');
   // Un motif réellement différent à chaque palier, déterministe et sans faux montant.
   for(let i=0;i<look.count;i++){
    const p=create('span','tim-result-particle',look.symbol);
    style(p,'--i',i);style(p,'--angle',(i*360/look.count)+'deg');
    style(p,'--x',Math.round(Math.cos(i*2.399963)*100)+'px');
    style(p,'--y',Math.round(Math.sin(i*2.399963)*80)+'px');
    style(p,'--dx',((i*37)%95+2)+'%');style(p,'--dy',((i*29)%65+8)+'%');
    style(p,'--delay',(i%9)*0.065+'s');field.append(p);
   }
   const halo=create('div','tim-result-halo');halo.setAttribute('aria-hidden','true');
   const wolf=create('img','tim-result-wolf');wolf.alt='Le loup du classeur';
   wolf.src=reduced?'./assets/loup-daily-statique.webp':url('rewardExact');
   wolf.onerror=()=>{wolf.hidden=true;};
   let gagMedia=null;
   if(gag){
    if(gag.type==='original'&&files[gag.key]){
     gagMedia=create(files[gag.key].endsWith('.mp4')?'video':'img','tim-gag-media');
     gagMedia.setAttribute('aria-label',gag.title);
     if(gagMedia.tagName==='IMG')gagMedia.alt=gag.title;
    }else if(gag.type==='scene'){
     gagMedia=create('canvas','tim-gag-media');
     gagMedia.setAttribute('role','img');gagMedia.setAttribute('aria-label',gag.title);
    }
   }
   if(gagMedia){scene.append(gagMedia);card.setAttribute('data-gag',gag.type);}
   else scene.append(halo,wolf,field);
   const result=create('div','tim-result-values');
   result.setAttribute('aria-live','polite');result.setAttribute('aria-atomic','true');
   const caption=create('div','tim-result-caption',note?'TA NOTE':'RÉSULTAT');
   const grade=create('strong','tim-result-note',note?note.label:'Non notée');
   const raw=create('span','tim-result-raw',note?.raw||'');if(!note?.raw)raw.hidden=true;
   const track=create('div','tim-result-track');track.setAttribute('aria-hidden','true');track.append(create('span','tim-result-fill'));if(!note)track.hidden=true;
   const reward=create('div','tim-result-reward');
   reward.append(create('span','tim-result-reward-caption',parentPractice||demo?'XP SIMULÉS':'XP DU RÉSULTAT'),
    create('strong','tim-result-xp',xpLabel(xp)),create('span','tim-result-message',xp===20&&note?.ratio!==1?'20 XP remportés !':look.message));
   reward.hidden=!reduced;
   result.append(caption,grade,raw,track,reward);
   const skip=create('button','tim-anim-skip',demo?'Fermer la démonstration':'Voir ma correction');skip.type='button';skip.onclick=close;
   const gagTitle=gagMedia?create('div','tim-gag-title',gag.title):null;
   const minus2Film=xp===-2&&gagMedia?.tagName==='VIDEO'&&gag?.key==='minus2Film';
   if(minus2Film)layer.setAttribute('data-minus2','true');
   const halfArcher=xp===.5&&gagMedia?.tagName==='VIDEO'&&gag?.key==='halfArcherFilm';
   if(halfArcher)layer.setAttribute('data-half-archery','true');
   const driftFilm=xp===2.5&&gagMedia?.tagName==='VIDEO'&&gag?.key==='plus2half';
   if(driftFilm)layer.setAttribute('data-drift','true');
   const paintFilm=xp===4&&gagMedia?.tagName==='VIDEO'&&gag?.key==='plus4';
   const assaultFilm=xp===5&&gagMedia?.tagName==='VIDEO'&&gag?.key==='plus5';
   if(paintFilm||assaultFilm)layer.setAttribute('data-drift','true');
   card.append(...[label,scene,gagTitle,result,skip].filter(Boolean));layer.append(card);document.body.append(layer);
   const escape=e=>{if(e.key==='Escape'){e.preventDefault();close();}else if(e.key==='Tab'){e.preventDefault();skip.focus?.();}};
   layer.addEventListener?.('keydown',escape);skip.focus?.();
   active={layer,media:gagMedia,resolve:()=>{previousFocus?.focus?.();resolve();},timer:null,stage:'note',cleanup:null};
   const reveal=()=>{
    if(active?.layer!==layer||active.stage==='award')return;
    if(active.timer!==null)clearTimeout(active.timer);
    card.setAttribute('data-stage','xp');
    reward.hidden=false;active.stage='award';
    if(gagMedia?.tagName==='VIDEO')gagMedia.pause?.();
    if(minus2Film){active.cleanup?.();active.cleanup=null;}
    // L'écran de résultat reste lisible après la chute.
    active.timer=setTimeout(close,gagMedia?3600:4200);
   };
   if(gagMedia&&gag.type==='scene'){
    const mounted=window.TIM_GAGS.mount(gagMedia,xp,xpLabel(xp),{sound:window.TIM_SOUND?.on!==false,onDone:reveal});
    if(mounted){active.cleanup=mounted.dispose;active.timer=setTimeout(reveal,mounted.duration+1000);}
    else{gagMedia.hidden=true;scene.append(halo,wolf,field);active.timer=setTimeout(reveal,1550);}
   }else if(gagMedia&&gag.type==='original'){
    gagMedia.onerror=()=>{if(active?.layer!==layer)return;if(halfArcher){active.cleanup?.();active.cleanup=null;}gagMedia.hidden=true;scene.append(halo,wolf,field);reveal();};
    if(gagMedia.tagName==='VIDEO'){
     if(minus2Film&&window.TIM_MINUS2_VFX?.mount)active.cleanup=window.TIM_MINUS2_VFX.mount(layer,gagMedia);
     gagMedia.playsInline=true;gagMedia.autoplay=true;gagMedia.preload='auto';gagMedia.muted=window.TIM_SOUND?.on===false;gagMedia.volume=.8;
     gagMedia.onended=reveal;
     const beginFilm=src=>{
      if(active?.layer!==layer||active.stage==='award')return;
      if(!src){gagMedia.onerror();return;}
      gagMedia.src=src;
      gagMedia.play()?.catch?.(()=>{if(active?.layer===layer&&active.stage!=='award'){gagMedia.muted=true;gagMedia.play()?.catch?.(reveal);}});
     };
     active.timer=setTimeout(reveal,16000);
     // Le nouveau film est chargé uniquement lorsqu'il est réellement nécessaire.
     beginFilm(url(gag.key));
    }else{
     gagMedia.onload=()=>{if(active?.layer!==layer||active.stage==='award')return;if(active.timer!==null)clearTimeout(active.timer);active.timer=setTimeout(reveal,gag.duration||5200);};
     active.timer=setTimeout(reveal,8500);gagMedia.src=url(gag.key);
    }
   }else active.timer=setTimeout(reduced?close:reveal,reduced?4800:1550);
  });
 }
 function playOpening(){return play('opening');}
 function playResult(ex,saved,options={}){
  const parentPractice=options.parentPractice===true;
  // La simulation est purement visuelle ; aucun accès au stockage.
  if(parentPractice&&(!window.__TIM_PARENT||window.__TIM_GUEST||saved?.practice!==true||saved?.saved!==false||saved?.submitted!==false||saved?.xp!==0||!Number.isFinite(saved?.simulatedXp)))return Promise.resolve();
  if(!parentPractice&&window.__TIM_GUEST)return Promise.resolve();
  const xp=parentPractice?saved.simulatedXp:saved?.xp;
  if(typeof xp!=='number'||!Number.isFinite(xp))return Promise.resolve();
  if(saved?.correctionStatus==='pending-parent'||saved?.correctionLocked===true)return Promise.resolve();
  if(!parentPractice&&window.TIM_EXERCISE?.school?.(ex))return Promise.resolve();
  return playResultScene({xp,score:saved.score,total:saved.total,kind:ex?.kind,parentPractice});
 }
 // Démo publique isolée : valeurs illustratives, aucune authentification, aucune écriture.
 const previewResult=(xp,score,total,kind='sunday')=>playResultScene({xp,score,total,kind,demo:true});
 // Garde les visuels d'accueil originaux en cas de média absent.
 function setCardImage(img,key,fallback){
  if(!img||!files[key])return;
  img.onerror=()=>{img.onerror=null;img.src=fallback;};
  img.src=url(key);
 }
 const playParentResult=(ex,report)=>playResult(ex,report,{parentPractice:true});
 const parentXpLabel=report=>Number.isFinite(report?.simulatedXp)?xpLabel(report.simulatedXp)+' simulés':'XP simulés indisponibles';
 window.TIM_ANIMATIONS={play,playOpening,playResult,playParentResult,parentXpLabel,setCardImage,url,xpLabel,previewResult,resultNote,resultStyle};
})();

