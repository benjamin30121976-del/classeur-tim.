/* Le tir de justesse : mise en scène du seul palier +0,5 XP.
   Les effets sont visuels ; ils ne changent jamais la note ou les XP. */
(()=>{'use strict';
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const RELEASE=1.43, HIT=1.83;
let pending;
function loadFilm(){
 if(window.TIM_HALF_ARCHERY_URI)return Promise.resolve(window.TIM_HALF_ARCHERY_URI);
 if(!pending)pending=new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.src='./tim-half-archery-film.js?v=archer-20261222-v1';s.async=true;
  s.onload=()=>window.TIM_HALF_ARCHERY_URI?resolve(window.TIM_HALF_ARCHERY_URI):reject(new Error('Film indisponible'));
  s.onerror=()=>reject(new Error('Film indisponible'));document.head.append(s);
 }).catch(e=>{pending=null;throw e;});
 return pending;
}
function mount(layer,video){
 const glass=document.createElement('canvas');glass.className='tim-half-archery-glass';glass.setAttribute('aria-hidden','true');layer.append(glass);
 const c=glass.getContext?.('2d');if(!c){glass.remove();return ()=>{};}
 let raf,dead=false,W=0,H=0,dpr=1;
 const ring=(x,y,r,w,color)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=w;c.stroke();};
 function leaf(x,y,s,a,col){
  c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
  const pts=[[0,-18],[4,-9],[11,-13],[9,-4],[17,-2],[9,4],[12,10],[3,7],[0,17],[-3,7],[-12,10],[-9,4],[-17,-2],[-9,-4],[-11,-13],[-4,-9]];
  c.beginPath();pts.forEach(([px,py],i)=>i?c.lineTo(px,py):c.moveTo(px,py));c.closePath();
  const g=c.createLinearGradient(-14,-10,14,12);g.addColorStop(0,'#eabb74');g.addColorStop(.38,col);g.addColorStop(1,'#612d17');c.fillStyle=g;c.fill();
  c.strokeStyle='#5e381b99';c.lineWidth=.8;c.beginPath();c.moveTo(0,-12);c.lineTo(0,18);c.stroke();c.restore();
 }
 function trail(s,x,y,t){
  c.save();c.globalAlpha=.78;
  for(let i=0;i<12;i++){
   const k=i*.137,px=((t*(.09+.025*(i%4))+k)%1.3)-.14,py=((k*.93+t*(.034+.012*(i%3)))%1.14)-.07;
   const ss=(.16+(i%5)*.11)*s/600;
   leaf(x+px*s,y+py*s,ss,t*(.8+i%3*.25)+i*2.7,['#bc5b22','#9a4c26','#d17f2b'][i%3]);
  }c.restore();
 }
 function arrow(tx,ty,angle,length,thickness,opacity=1){
  c.save();c.translate(tx,ty);c.rotate(angle);c.globalAlpha=opacity;
  // Arrow pointing right: tapering wood, a small steel head and genuine feathered fletching.
  const g=c.createLinearGradient(0,-thickness,0,thickness);g.addColorStop(0,'#4e3020');g.addColorStop(.36,'#d7ad71');g.addColorStop(.67,'#8e5c34');g.addColorStop(1,'#24190f');
  c.beginPath();c.moveTo(-length,-thickness*.64);c.lineTo(-thickness*2.6,-thickness);c.lineTo(-thickness*2.6,thickness);c.lineTo(-length,thickness*.64);c.closePath();c.fillStyle=g;c.fill();
  c.beginPath();c.moveTo(-thickness*4,-thickness*2.5);c.lineTo(0,0);c.lineTo(-thickness*4,thickness*2.5);c.lineTo(-thickness*2.4,0);c.closePath();
  const steel=c.createLinearGradient(-4*thickness,-3*thickness,0,3*thickness);steel.addColorStop(0,'#a1a5a1');steel.addColorStop(.44,'#e7e4dc');steel.addColorStop(1,'#424d53');c.fillStyle=steel;c.fill();
  const tail=-length*.93,feather=length*.22;
  for(const sign of [-1,1]){
   c.beginPath();c.moveTo(tail,sign*thickness*.35);c.lineTo(tail+feather*.22,sign*thickness*3.1);c.lineTo(tail+feather,sign*thickness*.5);c.closePath();
   const fg=c.createLinearGradient(tail,0,tail+feather,sign*thickness*3);fg.addColorStop(0,'#67523b');fg.addColorStop(.5,'#cbb997');fg.addColorStop(1,'#92846b');c.fillStyle=fg;c.fill();
   c.strokeStyle='#342e29aa';c.lineWidth=.55;
   for(let j=1;j<=6;j++){const pos=tail+j*feather/7;c.beginPath();c.moveTo(pos,sign*thickness*.5);c.lineTo(pos-feather*.13,sign*thickness*(2.5-j*.25));c.stroke();}
  }c.restore();
 }
 function target(x,y,r,t){
  const reveal=ease((t-HIT-.14)/.74);
  c.save();
  // A circular target on the near side of the screen, with engraved concentric rings.
  const a=c.createRadialGradient(x-.32*r,y-.38*r,r*.08,x,y,r);a.addColorStop(0,'rgba(37,34,32,.20)');a.addColorStop(.8,'rgba(20,29,33,.52)');a.addColorStop(1,'rgba(12,21,26,.80)');
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=a;c.fill();
  ring(x,y,r,Math.max(1.3,r*.025),'#b6a480eb');
  ring(x,y,r*.94,Math.max(.7,r*.009),'#211d16b8');
  ring(x,y,r*.68,Math.max(.8,r*.012),'#ddd5bfcc');
  ring(x,y,r*.37,Math.max(.8,r*.013),'#ddd5bfa6');
  ring(x,y,r*.11,Math.max(.7,r*.012),'#e6c678dc');
  c.strokeStyle='#dfcfaf9a';c.lineWidth=Math.max(.6,r*.009);
  for(let i=0;i<36;i++){const a=i*Math.PI/18;const d=i%3===0?.085:.045;c.beginPath();c.moveTo(x+Math.cos(a)*r*(.94-d),y+Math.sin(a)*r*(.94-d));c.lineTo(x+Math.cos(a)*r*.94,y+Math.sin(a)*r*.94);c.stroke();}
  if(reveal>0){
   // The successful half of the target illuminates; the centre remains missed.
   c.beginPath();c.arc(x,y,r*.82,-Math.PI/2,-Math.PI/2+Math.PI*reveal);c.strokeStyle='#f8cb7a';c.lineWidth=r*.11;c.lineCap='round';c.shadowColor='#f09b31';c.shadowBlur=r*.13;c.stroke();c.shadowBlur=0;
   const k=ease((t-HIT-.72)/.6);if(k>0){
    c.globalAlpha=k;const font=Math.max(15,r*.34);c.font='800 '+font+'px system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';
    const cy=y+r*1.25,txt='+0,5 XP',tw=c.measureText(txt).width;
    c.fillStyle='#101820e6';c.beginPath();c.roundRect(x-tw/2-r*.17,cy-font*.8,tw+r*.34,font*1.6,r*.13);c.fill();
    c.strokeStyle='#d5bc8a';c.lineWidth=1;c.stroke();c.fillStyle='#ffdd9e';c.fillText(txt,x,cy);
   }
  }c.restore();
 }
 function tick(){
  if(dead)return;const b=layer.getBoundingClientRect(),v=video.getBoundingClientRect();
  if(b.width&&b.height&&v.width&&v.height){
   const ratio=Math.min(2,window.devicePixelRatio||1);if(W!==b.width||H!==b.height||dpr!==ratio){W=b.width;H=b.height;dpr=ratio;glass.width=Math.round(W*dpr);glass.height=Math.round(H*dpr);c.setTransform(dpr,0,0,dpr,0,0);}
   c.clearRect(0,0,W,H);const s=Math.min(v.width,v.height),x=v.left-b.left+(v.width-s)/2,y=v.top-b.top+(v.height-s)/2,t=video.currentTime||0;
   if(s>30){
    c.save();c.beginPath();c.rect(x,y,s,s);c.clip();trail(s,x,y,t);c.restore();
    // Target location stays fixed on the viewing glass as the archer moves behind it.
    const tx=x+s*.78,ty=y+s*.565,r=s*.168;
    target(tx,ty,r,t);
    const hx=tx+r*.65,hy=ty-r*.34;
    if(t>=RELEASE&&t<HIT){const p=clamp((t-RELEASE)/(HIT-RELEASE)),f=p*p;const tipX=x+s*(.856+.0332*f),tipY=y+s*(.383+.125*f);const angle=-.02+.32*f;
     c.save();c.globalAlpha=.22*(1-p);c.strokeStyle='#e2bc84';c.lineWidth=s*.013;c.beginPath();c.moveTo(tipX-s*.44,tipY-s*.10);c.lineTo(tipX,tipY);c.stroke();c.restore();
     arrow(tipX,tipY,angle,s*(.42+.07*f),Math.max(1.3,s*.0065),ease(p*7));
    }
    if(t>=HIT){
     const dt=t-HIT,vibration=Math.exp(-dt*12)*Math.sin(dt*52)*.095;
     arrow(hx,hy,.19+vibration,s*.30,Math.max(1.1,s*.0062));
     const p=clamp(dt/.52);if(p<1){ring(hx,hy,r*(.07+p*.75),Math.max(1,s*.004),'rgba(255,215,145,'+(.82*(1-p))+')');
      c.save();c.globalAlpha=(1-p)*.85;c.fillStyle='#ffd28c';for(let i=0;i<11;i++){const a=i*2.399963,dist=r*(.05+p*.65),px=hx+Math.cos(a)*dist,py=hy+Math.sin(a)*dist+12*p*p;c.beginPath();c.arc(px,py,Math.max(.7,1.7*(1-p)),0,Math.PI*2);c.fill();}c.restore();
     }
    }
   }
  }raf=requestAnimationFrame(tick);
 }
 raf=requestAnimationFrame(tick);
 return ()=>{dead=true;cancelAnimationFrame(raf);glass.remove()};
}
window.TIM_HALF_ARCHERY_VFX={loadFilm,mount};
})();
