/* Galerie autonome : aucun compte, aucun appel réseau de données, aucune écriture. */
(()=>{
'use strict';
const api=window.TIM_ANIMATIONS,kind=document.getElementById('kind'),note=document.getElementById('note'),denominator=document.getElementById('denominator'),previewText=document.getElementById('preview-text'),preview=document.getElementById('preview');
function mockXp(type,n){
 if(type==='sunday')return n<8?-2:n<10?0:Math.min(20,Math.max(1,Math.floor(n*2+1e-8)-20));
 if(type==='weekly')return n<8?-1:n<10?0:Math.min(10,Math.max(1,Math.floor(n+1e-8)-10));
 if(type==='daily')return n>=9?3:n>=7?2:n>=5?1:n>=2?0:-1;
 if(type==='bonus-day')return n>=7?5:n>=5?2.5:0;
 return n>=7?1:n>=5?.5:0;
}
function current(){
 const type=kind.value,total=['sunday','weekly'].includes(type)?20:10,n=note.valueAsNumber;
 if(!Number.isFinite(n)||n<0||n>total||!note.checkValidity())return null;
 return {xp:mockXp(type,n),score:type==='sunday'?n*2:n,total:type==='sunday'?40:total,type,n,denominator:total};
}
function sync(){
 const total=['sunday','weekly'].includes(kind.value)?20:10;
 denominator.textContent=String(total);note.max=String(total);note.step=kind.value==='sunday'?'.125':'.25';
 if(note.valueAsNumber>total)note.value=String(total);
 const c=current();preview.disabled=!c;previewText.textContent=c?api.resultNote(c.score,c.total).label+' · '+api.xpLabel(c.xp):'Choisis une note valide.';
}
kind.addEventListener('change',sync);note.addEventListener('input',sync);
preview.addEventListener('click',()=>{const c=current();if(c)api.previewResult(c.xp,c.score,c.total,c.type)});
const examples=[
 [-2,6,'sunday'],[-1,6,'weekly'],[0,9,'sunday'],[.5,5,'training'],[1,10,'sunday'],[2,11,'sunday'],[2.5,5,'bonus-day'],
 ...Array.from({length:18},(_,i)=>[i+3,(i+23)/2,'sunday'])
];
const descriptions={sunday:'Dimanche',weekly:'Samedi',training:'Leçon', 'bonus-day':'Bonus'};
const root=document.getElementById('gallery');
for(const [xp,n,type] of examples){
 const total=type==='sunday'?40:type==='weekly'?20:10,score=type==='sunday'?n*2:n,look=api.resultStyle(xp);
 const b=document.createElement('button');b.type='button';b.className='tile';b.style.setProperty('--tile-accent',look.accent);b.style.setProperty('--tile-shade',look.shade);
 const value=document.createElement('strong');value.textContent=api.xpLabel(xp);
 const label=document.createElement('span');label.textContent=api.resultNote(score,total).label+' · '+descriptions[type];
 const gag=document.createElement('span');gag.className='gag-name';gag.textContent=window.TIM_GAGS?.descriptor?.(xp)?.title||'';b.append(value,gag,label);b.setAttribute('aria-label','Voir '+api.xpLabel(xp)+' — '+gag.textContent+' — '+label.textContent);
 b.addEventListener('click',()=>api.previewResult(xp,score,total,type));root.append(b);
}
sync();
})();
