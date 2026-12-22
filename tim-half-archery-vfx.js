/* Le tir, les feuilles, l'impact et le score sont désormais rendus dans le film.
   Aucun calque de cible sur la vitre. Aucun accès aux notes ni aux comptes. */
(()=>{'use strict';
let pending;
function loadFilm(){
 if(window.TIM_HALF_ARCHERY_URI)return Promise.resolve(window.TIM_HALF_ARCHERY_URI);
 if(!pending)pending=new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.src='./tim-half-archery-film.js?v=vol-20261222-v2';s.async=true;
  s.onload=()=>window.TIM_HALF_ARCHERY_URI?resolve(window.TIM_HALF_ARCHERY_URI):reject(new Error('Film indisponible'));
  s.onerror=()=>reject(new Error('Film indisponible'));document.head.append(s);
 }).catch(e=>{pending=null;throw e;});
 return pending;
}
window.TIM_HALF_ARCHERY_VFX={loadFilm,mount(){return ()=>{}}};
})();
