/* Navigation de lecture : une seule leçon visible, aucune donnée modifiée. */
(function(){
'use strict';
const ROOT='matieres-content',CARD='details.tim-es-lesson';
let root,active=null;
function reset(){
 if(!root)return;
 root.classList.remove('tim-single-reading');
 for(const n of root.querySelectorAll('.tim-reading-path,.tim-reading-card'))n.classList.remove('tim-reading-path','tim-reading-card');
 if(active){active.querySelector(':scope > .tim-reading-return')?.remove();active=null;}
}
function select(card){
 if(!root?.contains(card)||!card.open||card.closest('[hidden],.spanish-unified-path'))return;
 if(active===card)return;
 reset();active=card;
 card.classList.add('tim-reading-card');
 for(let parent=card.parentElement;parent&&parent!==root;parent=parent.parentElement)parent.classList.add('tim-reading-path');
 root.classList.add('tim-single-reading');
 const back=document.createElement('button');back.type='button';back.className='tim-reading-return';back.textContent='← Retour aux leçons';
 back.onclick=()=>{
  card.open=false;reset();
  card.querySelector(':scope > summary')?.focus({preventScroll:true});
  card.scrollIntoView({block:'start'});
 };
 card.querySelector(':scope > summary')?.after(back);
 requestAnimationFrame(()=>{if(active===card)card.scrollIntoView({block:'start',behavior:'instant'});});
}
function install(){
 root=document.getElementById(ROOT);if(!root)return;
 root.addEventListener('toggle',event=>{
  const card=event.target;
  if(!(card instanceof HTMLElement)||!card.matches(CARD))return;
  // Une sous-fiche interne n'est pas une nouvelle leçon.
  if(card.parentElement?.closest(CARD)||card.closest('.spanish-unified-path'))return;
  if(card.open)select(card);else if(active===card)reset();
 },true);
 const observer=new MutationObserver(()=>{
  if(active&&!root.contains(active))reset();
  if(!active){
   const card=[...root.querySelectorAll(CARD+'[open]')].find(n=>!n.parentElement?.closest(CARD)&&!n.closest('[hidden],.spanish-unified-path')&&n.getClientRects().length);
   if(card)select(card);
  }
 });
 observer.observe(root,{childList:true,subtree:true});
}
window.TIM_LESSON_FOCUS={reset};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();
