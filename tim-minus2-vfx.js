/* La vitre de trop — écran fissuré fictif, synchronisé au film -2 XP.
   Aucun accès aux données, aucun changement de barème. */
(()=>{'use strict';
const clamp=n=>Math.max(0,Math.min(1,n));
function mount(layer,video){
 const glass=document.createElement('canvas');glass.className='tim-minus2-glass';
 glass.setAttribute('aria-hidden','true');layer.append(glass);
 const ctx=glass.getContext?.('2d');if(!ctx){glass.remove();return ()=>{};}
 const IMPACT=2.43;
 let id,dead=false,geometry=null;
 function random(seed){let n=seed>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
 function build(w,h,x,y){
  const rand=random(6272026),radius=Math.hypot(w,h),rays=[],branches=[],shards=[];
  const base=Array.from({length:11},(_,i)=>(i+rand()*.65)*Math.PI*2/11);
  for(let i=0;i<base.length;i++){
   const angle=base[i],points=[[x,y]],dist=radius*(.54+rand()*.34),count=5+Math.floor(rand()*4);
   for(let j=1;j<=count;j++){const f=j/count,a=angle+(rand()-.5)*.24;
    points.push([x+Math.cos(a)*dist*f,y+Math.sin(a)*dist*f]);}
   rays.push(points);
   for(let j=1;j<points.length-1;j++){
    if(rand()<.38)continue;const [px,py]=points[j],a=angle+(rand()>.5?1:-1)*(.35+rand()*.85),len=radius*(.045+rand()*.17);
    branches.push([[px,py],[px+Math.cos(a)*len*.43,py+Math.sin(a)*len*.43],[px+Math.cos(a-.22)*len,py+Math.sin(a-.22)*len]]);
   }
  }
  // Polygonal stress rings connect radial fractures. Irregular branching, not a decorative star.
  for(let k=1;k<=4;k++){
   const ring=base.map((a,i)=>{const r=(.032+k*k*.013)*radius*(.8+rand()*.45);return [x+Math.cos(a)*r,y+Math.sin(a)*r];});
   for(let i=0;i<ring.length;i++){if(rand()<.16)continue;
    const a=ring[i],b=ring[(i+1)%ring.length];branches.push([a,[(a[0]+b[0])/2+(rand()-.5)*14,(a[1]+b[1])/2+(rand()-.5)*14],b]);
   }
  }
  for(let i=0;i<19;i++){const a=rand()*Math.PI*2,dist=25+rand()*110;
   shards.push({x:x+Math.cos(a)*dist,y:y+Math.sin(a)*dist,a,dist,size:2+rand()*10,vel:25+rand()*160,rot:rand()*8});
  }
  return {rays,branches,shards,w,h,x,y};
 }
 function line(points,p,opacity){
  if(p<=0)return;const n=(points.length-1)*Math.min(1,p),i=Math.floor(n);ctx.beginPath();
  points.slice(0,i+1).forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));
  if(i<points.length-1){const f=n-i;ctx.lineTo(points[i][0]+(points[i+1][0]-points[i][0])*f,points[i][1]+(points[i+1][1]-points[i][1])*f);}
  // Tiny blue-white edge and a refractive dark edge.
  ctx.lineWidth=2.3;ctx.strokeStyle='rgba(2,9,25,'+(.76*opacity)+')';ctx.stroke();
  ctx.lineWidth=.85;ctx.strokeStyle='rgba(220,244,255,'+(.92*opacity)+')';ctx.stroke();
 }
 function tick(){
  if(dead)return;const t=video.currentTime||0,dt=t-IMPACT;
  if(dt>=0&&t<5.16){
   const b=layer.getBoundingClientRect(),v=video.getBoundingClientRect(),w=b.width,h=b.height,ratio=Math.min(2,window.devicePixelRatio||1);
   if(w>0&&h>0&&(!geometry||geometry.w!==w||geometry.h!==h)){
    glass.width=Math.round(w*ratio);glass.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
    geometry=build(w,h,v.left-b.left+v.width*.53,v.top-b.top+v.height*.61);
   }
   if(geometry){
    const {x,y,rays,branches,shards}=geometry;ctx.clearRect(0,0,w,h);
    const fade=t<4.2?1:clamp((5.16-t)/.96);
    const surge=clamp(dt/.26);
    // Specular fracture bloom at the instant of contact; single flash, no strobing.
    const bloom=Math.max(0,1-dt/.16);
    if(bloom>0){const grd=ctx.createRadialGradient(x,y,0,x,y,100+90*dt);grd.addColorStop(0,'rgba(239,249,255,'+(.48*bloom)+')');grd.addColorStop(.4,'rgba(180,218,250,'+(.16*bloom)+')');grd.addColorStop(1,'rgba(180,218,250,0)');ctx.fillStyle=grd;ctx.fillRect(0,0,w,h);}
    for(let i=0;i<rays.length;i++)line(rays[i],clamp(surge*1.23-i*.013),fade);
    for(let i=0;i<branches.length;i++)line(branches[i],clamp((dt-.075-(i%8)*.008)/.22),fade*.66);
    // Thin glass chips catch the light as they fall; all remain virtual.
    if(dt<.72){const p=clamp(dt/.72);for(const s of shards){const sx=s.x+Math.cos(s.a)*s.vel*p,sy=s.y+Math.sin(s.a)*s.vel*p+90*p*p;ctx.save();ctx.translate(sx,sy);ctx.rotate(s.rot+p*4);ctx.globalAlpha=(1-p)*.67;ctx.beginPath();ctx.moveTo(-s.size,0);ctx.lineTo(s.size*.6,-s.size*.65);ctx.lineTo(s.size*.45,s.size*.85);ctx.closePath();ctx.fillStyle='#badcf1';ctx.fill();ctx.strokeStyle='#e7f8ff';ctx.lineWidth=.4;ctx.stroke();ctx.restore();}}
   }
  }else if(geometry){ctx.clearRect(0,0,geometry.w,geometry.h);}
  id=requestAnimationFrame(tick);
 }
 id=requestAnimationFrame(tick);
 return ()=>{dead=true;cancelAnimationFrame(id);glass.remove();};
}
window.TIM_MINUS2_VFX={mount};
})();
