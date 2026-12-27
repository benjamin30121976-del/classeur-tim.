/* Animation d'entrée — vidéo voiture GTA 6 (15 s), encodée en base64 texte
   (le connecteur GitHub ne pousse que du texte), décodée en blob.
   Aucun repli silencieux vers l'ancien GIF : si la vidéo ne charge pas,
   un message visible propose Réessayer ou Passer l'animation.
   Lancée après l'entrée dans le classeur (Tim, Parent ou Invité),
   seulement après un geste utilisateur (choix du son). */
(()=>{
 'use strict';
 const overlay=document.getElementById('intro-screen');
 const img=document.getElementById('intro-animation');
 const video=document.getElementById('intro-video');
 const play=document.getElementById('intro-play');
 const silent=document.getElementById('intro-silent');
 const skip=document.getElementById('intro-skip');
 const gate=document.getElementById('intro-gate');
 const VERSION='correction-animation-entree-20261227';
 const VIDEO_B64='./assets/loup-gta6-entree.b64.txt?v='+VERSION;
 const reducedMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let timer=null,lastFocus=null,started=false,withMusic=false;
 let runToken=0,videoUrl=null,videoPromise=null,status=null,retry=null;

 function ensureStatus(){
  if(status)return status;
  status=document.createElement('div');
  status.id='intro-status';
  status.setAttribute('role','status');
  status.setAttribute('aria-live','polite');
  status.style.cssText='position:absolute;left:50%;top:52%;transform:translate(-50%,-50%);z-index:6;width:min(90%,420px);display:flex;flex-direction:column;align-items:center;gap:12px;background:#081b32f2;border:1px solid #65bdda99;border-radius:18px;padding:20px 16px;color:#f2f7ff;font:700 17px/1.4 system-ui,-apple-system,sans-serif;text-align:center;box-shadow:0 18px 60px #000b';
  retry=document.createElement('button');
  retry.type='button';
  retry.textContent='Réessayer';
  retry.style.cssText='border:0;border-radius:12px;min-height:50px;padding:12px 22px;background:#d1f96b;color:#152c34;font:900 16px system-ui;cursor:pointer';
  retry.addEventListener('click',()=>start(withMusic));
  status.append(document.createElement('span'),retry);
  overlay.append(status);
  return status;
 }
 function showStatus(message,canRetry){
  const box=ensureStatus();
  box.querySelector('span').textContent=message;
  retry.hidden=!canRetry;
  box.hidden=false;
 }
 function hideStatus(){if(status)status.hidden=true;}
 function stopVideo(){
  if(!video)return;
  video.pause();
  video.hidden=true;
  overlay&&overlay.classList.remove('intro-video-playing');
 }
 function close(skipped=false){
  if(!overlay||overlay.hidden)return;
  runToken++;
  overlay.hidden=true;
  document.body.classList.remove('intro-open');
  if(timer!==null){clearTimeout(timer);timer=null;}
  hideStatus();
  stopVideo();
  if(lastFocus?.isConnected)try{lastFocus.focus({preventScroll:true});}catch(e){}
 }
 function skipAnimation(){
  if(!overlay||overlay.hidden)return;
  close(true);
  const home=document.querySelector('[data-nav="home"]');
  if(home)home.click();
  window.TIM_SOUND?.stopAll?.();
 }
 function setProgress(seconds){
  const bar=overlay.querySelector('.intro-progress span');
  if(!bar)return;
  bar.style.animation='none';void bar.offsetWidth;
  bar.style.animation='intro-count '+seconds+'s linear forwards';
 }
 function loadVideoUrl(){
  if(videoUrl)return Promise.resolve(videoUrl);
  if(!videoPromise){
   videoPromise=fetch(VIDEO_B64,{cache:'force-cache'})
    .then(r=>{if(!r.ok)throw new Error('video '+r.status);return r.text();})
    .then(text=>{
     const bin=atob(text.replace(/\s+/g,''));
     const bytes=new Uint8Array(bin.length);
     for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
     videoUrl=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));
     return videoUrl;
    })
    .catch(err=>{videoPromise=null;throw err;});
  }
  return videoPromise;
 }
 function failVisibly(token){
  if(token!==runToken||!overlay||overlay.hidden)return;
  started=false;
  stopVideo();
  if(gate)gate.hidden=true;
  showStatus("L'animation de la voiture n'a pas pu se charger. Réessaie, ou passe l'animation.",true);
 }
 function start(withSound){
  if(!overlay||overlay.hidden)return;
  if(reducedMotion){skipAnimation();return;}
  started=true;withMusic=!!withSound;
  const token=++runToken;
  if(withSound){
   window.TIM_SOUND?.setOn(true);
   if(window.TIM_SOUND?.mode==='muet')window.TIM_SOUND.setMode('bulle');
   window.TIM_SOUND?.unlock();
  }else{
   window.TIM_SOUND?.setOn(false);
  }
  if(gate)gate.hidden=true;
  if(!video){failVisibly(token);return;}
  showStatus("Chargement de l'animation de la voiture…",false);
  // 30 s : sur mobile, les 4,1 Mo peuvent dépasser l'ancien délai de 8 s,
  // qui basculait silencieusement vers l'ancien GIF.
  const timeout=new Promise((_,reject)=>setTimeout(()=>reject(new Error('video timeout')),30000));
  Promise.race([loadVideoUrl(),timeout]).then(url=>{
   if(token!==runToken||overlay.hidden)return;
   video.src=url;
   video.muted=!withSound;
   video.loop=false;
   video.playsInline=true;
   video.hidden=false;
   if(img)img.hidden=true;
   hideStatus();
   overlay.classList.add('intro-video-playing');
   setProgress(15);
   if(timer!==null)clearTimeout(timer);
   timer=setTimeout(()=>close(false),16500);
   const result=video.play();
   if(result&&typeof result.catch==='function')result.catch(()=>failVisibly(token));
  }).catch(()=>failVisibly(token));
 }
 function show(){
  if(!overlay||!gate||reducedMotion)return;
  if(!overlay.hidden)return; // déjà affichée : ne pas la relancer
  if(timer!==null){clearTimeout(timer);timer=null;}
  stopVideo();
  lastFocus=document.activeElement;
  started=false;withMusic=false;
  hideStatus();
  gate.hidden=false;overlay.hidden=false;
  document.body.classList.add('intro-open');
  if(img){img.hidden=false;img.src='./assets/loup-accueil.webp?v='+VERSION;}
  const bar=overlay.querySelector('.intro-progress span');
  if(bar)bar.style.animation='none';
  // Précharge la vidéo pendant le choix du son ; l'échec sera dit à l'écran
  // au moment de lancer, jamais remplacé par l'ancienne animation.
  loadVideoUrl().catch(()=>{});
  play?.focus({preventScroll:true});
 }
 if(video){
  video.addEventListener('ended',()=>close(false));
  video.addEventListener('error',()=>{if(started)failVisibly(runToken);});
 }
 play?.addEventListener('click',()=>start(true));
 silent?.addEventListener('click',()=>start(false));
 skip?.addEventListener('click',skipAnimation);
 window.TIM_INTRO_SHOW=show;
})();
