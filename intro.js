/* Animation d'entrée GTA6 (15 s) — vidéo encodée en base64 texte
   (le connecteur GitHub ne pousse que du texte), décodée en blob.
   Repli : ancien GIF + musique si la vidéo ne charge pas.
   Lancée seulement après un geste utilisateur (choix du son). */
(()=>{
 'use strict';
 const overlay=document.getElementById('intro-screen');
 const img=document.getElementById('intro-animation');
 const video=document.getElementById('intro-video');
 const play=document.getElementById('intro-play');
 const silent=document.getElementById('intro-silent');
 const skip=document.getElementById('intro-skip');
 const gate=document.getElementById('intro-gate');
 const music=document.getElementById('intro-music');
 const VIDEO_B64='./assets/loup-gta6-entree.b64.txt?v=animation-entree-gta6-20261226';
 const reducedMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let timer=null,lastFocus=null,started=false,withMusic=false,fallback=false;
 let runToken=0,videoUrl=null,videoPromise=null;

 function stopMusic(){
  if(!music)return;
  music.pause();
  try{music.currentTime=0;}catch(e){}
 }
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
  if(!skipped&&started&&withMusic&&fallback)window.TIM_SOUND?.play('welcome');
  stopMusic();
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
   videoPromise=fetch(VIDEO_B64)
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
 function startFallbackGif(withSound,token){
  if(token!==runToken||!overlay||overlay.hidden)return;
  fallback=true;
  stopVideo();
  if(img){img.hidden=false;img.removeAttribute('src');img.src='./assets/loup-intro.gif?t='+Date.now();}
  if(withSound){
   if(music){
    stopMusic();music.volume=.86;
    try{
     const result=music.play();
     if(result&&typeof result.catch==='function')result.catch(()=>{
      if(!overlay.hidden)window.TIM_SOUND?.play('intro');
     });
    }catch(e){window.TIM_SOUND?.play('intro');}
   }else window.TIM_SOUND?.play('intro');
  }
  setProgress(6.7);
  if(timer!==null)clearTimeout(timer);
  timer=setTimeout(()=>close(false),6700);
 }
 function start(withSound){
  if(!overlay||overlay.hidden||!gate||gate.hidden)return;
  if(reducedMotion){skipAnimation();return;}
  started=true;withMusic=!!withSound;fallback=false;
  const token=++runToken;
  if(withSound){
   window.TIM_SOUND?.setOn(true);
   if(window.TIM_SOUND?.mode==='muet')window.TIM_SOUND.setMode('bulle');
   window.TIM_SOUND?.unlock();
  }else{
   window.TIM_SOUND?.setOn(false);
   stopMusic();
  }
  gate.hidden=true;
  if(!video){startFallbackGif(withSound,token);return;}
  const timeout=new Promise((_,reject)=>setTimeout(()=>reject(new Error('video timeout')),8000));
  Promise.race([loadVideoUrl(),timeout]).then(url=>{
   if(token!==runToken||overlay.hidden)return;
   video.src=url;
   video.muted=!withSound;
   video.loop=false;
   video.playsInline=true;
   video.hidden=false;
   if(img)img.hidden=true;
   overlay.classList.add('intro-video-playing');
   setProgress(15);
   if(timer!==null)clearTimeout(timer);
   timer=setTimeout(()=>close(false),16500);
   const result=video.play();
   if(result&&typeof result.catch==='function')result.catch(()=>startFallbackGif(withSound,token));
  }).catch(()=>startFallbackGif(withSound,token));
 }
 function show(){
  if(!overlay||!img||!gate)return;
  if(timer!==null){clearTimeout(timer);timer=null;}
  stopMusic();stopVideo();
  lastFocus=document.activeElement;
  started=false;withMusic=false;fallback=false;
  gate.hidden=false;overlay.hidden=false;
  document.body.classList.add('intro-open');
  img.hidden=false;
  img.src='./assets/loup-accueil.webp';
  const bar=overlay.querySelector('.intro-progress span');
  if(bar)bar.style.animation='none';
  // Précharge la vidéo pendant le choix du son (silencieux si échec : repli GIF).
  if(!reducedMotion)loadVideoUrl().catch(()=>{});
  play?.focus({preventScroll:true});
 }
 if(video){
  video.addEventListener('ended',()=>close(false));
  video.addEventListener('error',()=>{if(started&&!fallback)startFallbackGif(withMusic,runToken);});
 }
 play?.addEventListener('click',()=>start(true));
 silent?.addEventListener('click',()=>start(false));
 skip?.addEventListener('click',skipAnimation);
 window.TIM_INTRO_SHOW=show;
})();
