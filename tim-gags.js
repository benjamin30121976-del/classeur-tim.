/* Gags originaux du loup : mini-scènes animées, sans accès aux comptes ni aux XP.
   L'atlas réunit 12 poses illustrées ; chaque scénario a sa chorégraphie et sa chute. */
(()=>{'use strict';
const W=600,H=600,PI=Math.PI,TAU=PI*2;
const ATLAS=window.TIM_GAG_ATLAS_URI||'./assets/animations/loup-gags-atlas.webp';
const original={
 '-1':{key:'minus1',title:'Le loup penaud',duration:5000},'0':{key:'zero',title:'Toc toc sur la paume'},
 '1':{key:'plus1',title:'La vitre embuée'},'2':{key:'plus2',title:'Le ticket à gratter'},
 '2.5':{key:'plus2half',title:'Le loup et ses 2,5 XP',duration:5000},'3':{key:'plus3',title:'La mouche écrasée'}
};
const titles={'-2':'La machine à catastrophes','0.5':'La demi-pièce rebelle',4:'Le crayon boomerang',5:'Le grille-pain farceur',6:'Le chewing-gum géant',7:'Le canard qui bondit',8:'Le distributeur fou',9:'Le tour de magie raté',10:'Le jackpot du loup',11:'Le réveil en fuite',12:'La pizza volante',13:'L’OVNI voleur de crayon',14:'L’avion en papier incontrôlable',15:'La piñata surprise',16:'L’avalanche de pop-corn',17:'La fusée de poche',18:'Le tampon géant',19:'La couronne trop grande',20:'Le trophée démesuré'};
const ready=typeof Image!=='undefined'?new Image():null;if(ready)ready.src=ATLAS;
const clamp=v=>Math.max(0,Math.min(1,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t);
function K(t,frames){let a=frames[0],b=frames[frames.length-1];if(t<=a[0])return a.slice(1);for(let i=1;i<frames.length;i++){b=frames[i];if(t<=b[0]){a=frames[i-1];const p=ease(clamp((t-a[0])/(b[0]-a[0])));return a.slice(1).map((v,j)=>lerp(v,b[j+1],p));}}return b.slice(1);}
function pose(t,beats){let p=beats[0][1];for(const [at,n] of beats)if(t>=at)p=n;return p;}
function shape(c,fill,stroke='#192335',line=5){c.fillStyle=fill;c.strokeStyle=stroke;c.lineWidth=line;c.lineJoin='round';c.lineCap='round';}
function path(c,points,fill,stroke='#192335',lw=5){shape(c,fill,stroke,lw);c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();if(lw)c.stroke();}
function oval(c,x,y,rx,ry,fill,stroke='#192335',lw=5){shape(c,fill,stroke,lw);c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);c.fill();if(lw)c.stroke();}
function rect(c,x,y,w,h,r,fill,stroke='#192335',lw=5){shape(c,fill,stroke,lw);c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else{c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();}c.fill();if(lw)c.stroke();}
function line(c,points,color='#192335',w=6){c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
function text(c,s,x,y,n=26,color='#fff9df'){c.font='900 '+n+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle='#182038';c.lineWidth=Math.max(2,n*.12);c.strokeText(s,x,y);c.fillStyle=color;c.fillText(s,x,y);}
function at(c,fn,x,y,s=1,r=0){if(s<=0)return;c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn(c);c.restore();}
function shadow(c,x,y,rx=54){oval(c,x,y,rx,11,'#08101b66','#0000',0);}
function ticket(c,label){rect(c,-75,-35,150,70,12,'#fff1c8','#70431e',5);rect(c,-66,-27,132,54,8,'#ffe39a','#bd8933',2);text(c,label,0,1,29,'#fff');}
function coin(c,half=false){oval(c,0,0,35,35,'#9b5b13','#713d0a',5);oval(c,-3,-4,30,30,'#ffd768','#a86e1d',3);if(half){path(c,[[0,-35],[0,35],[35,35],[35,-35]],'#172435','#0000',0);line(c,[[0,-35],[0,35]],'#fff0ba',5);}else{oval(c,-3,-4,22,22,'#ffb844','#f6e18f',3);text(c,'★',-3,-4,24,'#fff1ae');}}
function pencil(c){rect(c,-85,-13,143,26,4,'#ffce52','#5b381d',4);path(c,[[58,-13],[92,0],[58,13]],'#f6d5aa','#5b381d',4);path(c,[[80,-5],[92,0],[80,5]],'#222d35','#222d35',2);rect(c,-98,-13,23,26,4,'#f28a92','#753844',4);line(c,[[-70,-7],[47,-7]],'#fff0a0',3);}
function toast(c){path(c,[[-55,42],[-55,-9],[-64,-22],[-54,-44],[-30,-53],[30,-53],[56,-43],[65,-22],[54,-7],[54,42]],'#9f4f28','#472a20',5);path(c,[[-45,32],[-45,-13],[-50,-24],[-41,-35],[40,-35],[50,-24],[44,-11],[44,32]],'#ffca74','#c67b3a',3);for(let i=0;i<5;i++)oval(c,-30+i*15,(-13+i*11)%25,3,3,'#ba6e3a','#0000',0);}
function toaster(c){rect(c,-72,-23,144,76,15,'#5b87ac','#17283f',6);rect(c,-65,-18,130,12,5,'#18263a','#2e4c67',3);rect(c,-68,37,136,18,8,'#24435d','#13243b',4);rect(c,60,-4,25,11,4,'#f8b44e','#372b32',3);oval(c,-48,20,7,7,'#67f2ac','#173d39',2);}
function bubble(c){oval(c,0,0,53,53,'#ef79b7d9','#782f70',5);oval(c,-18,-20,17,10,'#ffe1f6','#0000',0);oval(c,18,14,9,7,'#f5a2ce','#0000',0);}
function duck(c){oval(c,-9,16,48,29,'#ffd23e','#9b6b22',5);oval(c,25,-20,28,30,'#ffe45f','#9b6b22',5);path(c,[[49,-24],[75,-12],[49,0]],'#f59136','#8d4a20',4);oval(c,35,-27,7,7,'#fff','#353b44',2);oval(c,38,-27,3,4,'#182338','#0000',0);oval(c,-19,16,20,13,'#ffb92c','#db891d',3);}
function vending(c){rect(c,-64,-99,128,194,12,'#3c87a6','#13263b',6);rect(c,-50,-85,83,104,8,'#203349','#152037',4);for(let i=0;i<3;i++){rect(c,-42+i*23,-72,16,27,3,['#e56b6b','#ffcf4c','#5ddfbc'][i],'#13263b',2);rect(c,-42+i*23,-25,16,27,3,['#a5e8ff','#e56b6b','#ffcf4c'][i],'#13263b',2);}rect(c,39,-58,15,34,4,'#f5c35a','#172335',3);rect(c,-38,42,76,32,5,'#182335','#142033',3);}
function can(c){rect(c,-28,-56,56,112,12,'#4eadd5','#233c58',5);rect(c,-25,-51,50,12,5,'#b3d4e5','#31536d',3);rect(c,-23,33,46,16,4,'#18698f','#233c58',2);text(c,'!',0,-3,31,'#fff');}
function hat(c){oval(c,0,25,82,17,'#243047','#101a2e',5);rect(c,-53,-52,106,76,10,'#263047','#0d192a',6);rect(c,-53,6,106,20,4,'#9e4ed0','#53248f',3);oval(c,0,-49,48,14,'#1c2438','#0a1525',4);}
function scarf(c){const colors=['#f7b94b','#df668f','#55b8e4','#92d279'];for(let i=0;i<8;i++){const x=i*27-105,y=Math.sin(i*1.1)*12;rect(c,x,y-14,35,29,5,colors[i%4],'#29374d',2);}}
function slot(c,t){rect(c,-91,-80,182,155,15,'#9e3655','#61203b',6);rect(c,-78,-66,156,76,11,'#ffcc6e','#794224',4);for(let i=0;i<3;i++){rect(c,-68+i*46,-56,42,54,6,'#fff5cd','#9b6331',3);text(c,t<.65?['★','7','◆','●'][Math.floor(t*28+i)%4]:'7',-47+i*46,-28,27,'#f3a43a');}rect(c,-46,35,92,25,8,'#1c2a43','#58233a',4);line(c,[[92,15],[113,-26]],'#eec082',9);oval(c,114,-28,13,13,'#e95f60','#752a34',3);}
function clock(c){oval(c,0,0,53,53,'#f3c04b','#6c441d',6);oval(c,0,0,45,45,'#fff2d6','#a26a2c',3);oval(c,-37,-43,16,10,'#fa875e','#743324',3);oval(c,37,-43,16,10,'#fa875e','#743324',3);line(c,[[0,0],[0,-26],[18,8]],'#2a3448',7);oval(c,0,0,5,5,'#e35e5b','#0000',0);line(c,[[-35,44],[-45,61]],'#8b5630',7);line(c,[[35,44],[45,61]],'#8b5630',7);}
function pizza(c){oval(c,0,0,65,58,'#b9652d','#663920',6);oval(c,0,0,55,48,'#ffc460','#c57c33',4);for(const [x,y] of [[-25,-18],[12,-25],[28,9],[-18,23],[6,10]])oval(c,x,y,10,9,'#d64841','#9e302d',3);line(c,[[0,0],[51,-30]],'#bd6f3a',2);}
function ufo(c){oval(c,0,5,69,23,'#688999','#172e43',5);oval(c,0,-8,39,34,'#a2e8ff','#325d83',5);oval(c,-12,-20,11,7,'#f3ffff','#0000',0);for(let i=0;i<5;i++)oval(c,-53+i*26,12,6,5,'#fff1a1','#9e7a24',2);}
function plane(c){path(c,[[-79,-34],[86,0],[-60,43],[-16,4]],'#edf8ff','#2f648a',5);path(c,[[-16,4],[86,0],[-36,22]],'#7eb3d6','#2f648a',3);}
function pinata(c){path(c,[[-50,-35],[-6,-75],[49,-32],[60,26],[14,58],[-53,29]],'#e995c0','#742e65',5);['#ffcd56','#68cfb0','#ee81ad','#789cef'].forEach((col,i)=>{rect(c,-46,-26+i*17,92,13,4,col,'#0000',0);});line(c,[[0,-72],[0,-115]],'#e7c68b',4);oval(c,13,-17,6,6,'#1c253a','#0000',0);}
function mallet(c){rect(c,-11,-4,22,92,7,'#b27a42','#4f331c',4);rect(c,-61,-41,122,50,13,'#ed795c','#6c3e36',5);rect(c,-52,-32,102,12,5,'#ffb492','#0000',0);}
function popcorn(c){path(c,[[-56,-35],[56,-35],[39,65],[-39,65]],'#fef2d4','#793c34',5);for(let i=0;i<3;i++)path(c,[[-48+i*35,-33],[-31+i*35,-33],[-24+i*24,62],[-37+i*24,62]],'#de5362','#0000',0);for(let i=0;i<7;i++)kernel(c,-46+i*15,-42+Math.sin(i*3)*7);}
function kernel(c,x=0,y=0){oval(c,x,y,12,10,'#ffedb3','#9e683d',2);oval(c,x-4,y-4,9,8,'#fff7d4','#a47747',2);}
function rocket(c){path(c,[[-23,24],[-22,-47],[0,-77],[22,-47],[23,24]],'#f5f3da','#22374c',5);path(c,[[-22,-47],[0,-77],[22,-47]],'#ef6867','#973c44',4);oval(c,0,-20,12,12,'#8ee1ff','#22374c',4);path(c,[[-24,4],[-44,33],[-18,28]],'#ef6867','#973c44',4);path(c,[[24,4],[44,33],[18,28]],'#ef6867','#973c44',4);path(c,[[-12,25],[0,65],[12,25]],'#ffba46','#9d512d',3);}
function stamp(c){rect(c,-48,0,96,39,6,'#b85251','#502d38',5);rect(c,-39,31,78,11,3,'#2c3149','#182337',3);rect(c,-12,-45,24,51,8,'#bd7442','#603c23',5);oval(c,0,-52,29,19,'#cf8c50','#603c23',5);}
function crown(c){path(c,[[-66,20],[-75,-40],[-24,-8],[0,-62],[24,-8],[75,-40],[66,20]],'#ffc744','#8f5422',6);rect(c,-65,11,130,20,5,'#ffe17b','#a66c24',4);for(const x of [-43,0,43])oval(c,x,4,8,7,'#d85a8d','#8e3d6d',3);}
function cup(c){path(c,[[-51,-64],[51,-64],[44,-12],[21,11],[10,14],[10,43],[34,49],[34,61],[-34,61],[-34,49],[-10,43],[-10,14],[-21,11],[-44,-12]],'#ffcf58','#8c541e',6);c.strokeStyle='#f8c963';c.lineWidth=13;c.beginPath();c.ellipse(-54,-33,22,28,0,0,TAU);c.stroke();c.beginPath();c.ellipse(54,-33,22,28,0,0,TAU);c.stroke();text(c,'★',0,-30,37,'#fff6b8');}
function machine(c){rect(c,-75,-50,150,106,10,'#5d6e91','#24314a',6);rect(c,-56,-34,112,45,7,'#271d32','#11192a',4);text(c,'?!',0,-12,28,'#ff8b89');rect(c,-32,25,64,18,8,'#de6265','#762d3d',3);oval(c,0,-59,17,15,'#f66365','#782a3a',4);}
function poof(c,t,x,y,scale=1,color='#f7e9bc'){if(t<0||t>1)return; c.save();c.globalAlpha=(1-t)*.9;for(let i=0;i<9;i++){let a=i*TAU/9;oval(c,x+Math.cos(a)*t*100*scale,y+Math.sin(a)*t*75*scale,(12+t*18)*scale,(10+t*12)*scale,color,'#6d607b',2);}c.restore();}
function stars(c,t,x,y,n=8){if(t<0||t>1)return;c.save();c.globalAlpha=Math.min(1,(1-t)*2);for(let i=0;i<n;i++){let a=i*TAU/n;const r=25+115*t;at(c,z=>text(z,'✦',0,0,23,'#ffe797'),x+Math.cos(a)*r,y+Math.sin(a)*r*.75,.7+(i%3)*.2,a+t*3);}c.restore();}
function scatter(c,t,fn,x,y,n=8){if(t<0||t>1)return;for(let i=0;i<n;i++){let a=PI+(i+.5)*PI/n,dx=Math.cos(a)*190*t,dy=Math.sin(a)*210*t+190*t*t;at(c,fn,x+dx,y+dy,.25+.1*(i%3),i+t*7);}}
function speech(c,s,x=490,y=75){c.save();let w=Math.max(96,s.length*17+24);rect(c,x-w/2,y-24,w,48,15,'#fff7d9','#27334b',4);path(c,[[x-15,y+22],[x-33,y+42],[x+10,y+22]],'#fff7d9','#27334b',3);text(c,s,x,y,20,'#fff');c.restore();}
function action(c,t,s){if(t<s.at||t>s.at+.18)return;const p=(t-s.at)/.18;stars(c,p,s.x,s.y);if(p<.56)text(c,s.word,s.x,s.y-70,42,'#fff0a3');}
function sprite(c,idx,zoom=1,shift=0){if(!ready||!ready.complete||!ready.naturalWidth)return false;const sw=ready.naturalWidth/4,sh=ready.naturalHeight/3; const sz=600*zoom;c.drawImage(ready,idx%4*sw+1,Math.floor(idx/4)*sh+1,sw-2,sh-2,(600-sz)/2+shift,(600-sz)/2,sz,sz);return true;}
const defs={
 '-2':{poses:[[0,0],[.18,9],[.34,2],[.54,6],[.61,5],[.82,4]],hit:.54,word:'PFFFT !',sound:'fail',draw(c,t){shadow(c,300,545,70);at(c,machine,...K(t,[[0,300,525,.65,0],[.23,300,470,1,0],[.46,325,460,1.04,.08],[.55,315,470,.85,-.13],[.68,310,525,.65,0]]));if(t>.28&&t<.54)speech(c,'Euh…',458,82);poof(c,(t-.54)/.38,315,445,1.5,'#aeb1b9');action(c,t,{at:.54,x:318,y:450,word:'PFFFT !'});}},
 '0.5':{poses:[[0,9],[.18,1],[.36,2],[.53,7],[.64,3],[.75,8]],hit:.53,word:'TING !',sound:'coin',draw(c,t){at(c,z=>coin(z,true),...K(t,[[0,65,515,.7,-.5],[.22,180,375,1.05,2],[.35,400,225,.8,4],[.44,440,280,.95,6],[.54,310,420,1.15,7],[.65,310,430,.9,TAU],[.78,300,478,1,TAU]]));if(t>.26&&t<.44)speech(c,'Hé !',478,73);action(c,t,{at:.53,x:310,y:420,word:'TING !'});}},
 4:{poses:[[0,0],[.16,3],[.33,1],[.49,2],[.6,6],[.72,7],[.84,8]],hit:.6,sound:'bonk',draw(c,t){at(c,pencil,...K(t,[[0,245,485,.85,-.25],[.18,410,340,.9,-1.7],[.32,570,135,.75,3.8],[.45,465,70,.7,6.6],[.58,255,177,1,9.5],[.66,390,410,.85,11.5],[.8,310,468,.85,TAU*2]]));action(c,t,{at:.6,x:285,y:200,word:'BONK !'});}},
 5:{poses:[[0,0],[.17,9],[.35,1],[.54,2],[.67,7],[.83,10]],hit:.54,sound:'pop',draw(c,t){at(c,toaster,325,488,1,0);at(c,toast,...K(t,[[0,325,455,.15,0],[.39,325,455,.2,0],[.54,330,170,.95,2.4],[.65,420,230,.9,4.6],[.73,375,406,.9,TAU],[.85,325,425,.85,TAU]]));action(c,t,{at:.54,x:330,y:260,word:'POP !'});}},
 6:{poses:[[0,0],[.22,9],[.37,1],[.5,2],[.62,5],[.82,8]],hit:.61,sound:'pop',draw(c,t){if(t<.61)at(c,bubble,365,254,.15+Math.pow(clamp((t-.05)/.55),2)*3.25,0);poof(c,(t-.61)/.25,365,254,1.3,'#ffd2e8');action(c,t,{at:.61,x:365,y:254,word:'PLOC !'});}},
 7:{poses:[[0,9],[.21,1],[.37,6],[.55,2],[.69,7],[.85,10]],hit:.54,sound:'quack',draw(c,t){at(c,duck,...K(t,[[0,575,532,.6,0],[.25,403,507,.8,-.25],[.36,345,300,1.1,-.5],[.46,255,500,.7,0],[.55,310,170,1.3,.5],[.66,380,406,.92,.1],[.82,340,480,.85,0]]));if(t>.49&&t<.64)speech(c,'COIN !',450,90);action(c,t,{at:.54,x:310,y:220,word:'COIN !'});}},
 8:{poses:[[0,0],[.18,9],[.31,3],[.5,2],[.63,6],[.76,7],[.88,8]],hit:.56,sound:'pop',draw(c,t){at(c,vending,480,418,.87+Math.sin(t*90)*.025,Math.sin(t*75)*.035);at(c,can,...K(t,[[0,480,467,.02,0],[.4,480,467,.12,0],[.55,395,195,.95,-2],[.68,220,340,.8,2.5],[.78,330,460,.8,TAU]]));poof(c,(t-.55)/.3,440,385,.7,'#b2f3ff');action(c,t,{at:.56,x:395,y:195,word:'PSCHITT !'});}},
 9:{poses:[[0,0],[.23,3],[.39,1],[.52,2],[.65,6],[.8,4],[.88,8]],hit:.63,sound:'boing',draw(c,t){at(c,hat,300,478,1,0);at(c,scarf,...K(t,[[0,300,442,.01,0],[.21,300,442,.12,0],[.42,300,350,1.0,1.57],[.57,350,232,1.45,1.2],[.69,360,450,.95,-.35],[.87,300,460,.8,0]]));if(t>.25&&t<.4)speech(c,'Abraca…',465,77);action(c,t,{at:.63,x:360,y:360,word:'OUPS !'});}},
 10:{poses:[[0,0],[.17,3],[.36,9],[.55,1],[.65,2],[.78,10]],hit:.64,sound:'jackpot',draw(c,t){at(c,z=>slot(z,t),310,420,1.13,0);scatter(c,(t-.64)/.36,coin,310,395,14);action(c,t,{at:.64,x:310,y:360,word:'JACKPOT !'});}},
 11:{poses:[[0,0],[.17,1],[.32,9],[.49,3],[.62,2],[.78,8]],hit:.62,sound:'ring',draw(c,t){at(c,clock,...K(t,[[0,530,490,.9,.03],[.18,460,445,.9,-.35],[.32,310,505,.84,.35],[.46,170,425,.9,-.55],[.61,300,220,1,1.2],[.72,360,450,.95,TAU],[.87,300,500,.8,TAU]]));if(t>.15&&t<.5)speech(c,'DRIIIING !',462,82);action(c,t,{at:.62,x:300,y:245,word:'BIP !'});}},
 12:{poses:[[0,0],[.18,7],[.42,1],[.57,2],[.69,5],[.84,8]],hit:.62,sound:'bonk',draw(c,t){at(c,pizza,...K(t,[[0,340,490,.85,0],[.20,340,380,.85,.7],[.42,380,70,.9,TAU*1.2],[.57,395,215,1,TAU*1.7],[.65,397,257,1.1,TAU*2],[.77,310,435,.85,TAU*2]]));action(c,t,{at:.62,x:400,y:260,word:'SPLAT !'});}},
 13:{poses:[[0,9],[.16,1],[.34,2],[.49,6],[.63,3],[.78,8]],hit:.63,sound:'space',draw(c,t){const p=K(t,[[0,540,80,.75,0],[.23,405,155,.9,-.07],[.42,400,175,.95,.05],[.6,400,110,.75,0],[.78,630,-25,.7,0]]);if(t>.22&&t<.62){c.save();c.globalAlpha=.35;path(c,[[p[0]-22,p[1]+13],[p[0]+22,p[1]+13],[p[0]+90,500],[p[0]-90,500]],'#9eedf7','#0000',0);c.restore();}at(c,ufo,...p);at(c,pencil,...K(t,[[0,392,504,.75,0],[.25,392,504,.75,0],[.5,400,300,.7,1.4],[.61,400,143,.4,3.2],[.68,625,-25,0,5]]));action(c,t,{at:.63,x:400,y:180,word:'ZIOUP !'});}},
 14:{poses:[[0,3],[.22,0],[.39,1],[.55,6],[.66,2],[.79,4],[.9,8]],hit:.65,sound:'whoosh',draw(c,t){at(c,plane,...K(t,[[0,330,460,.9,-.25],[.17,568,275,.8,-.35],[.32,435,85,.8,-2.6],[.47,90,120,.8,-3.3],[.61,320,272,1.05,.05],[.68,395,255,.9,.45],[.8,350,480,.8,.2]]));action(c,t,{at:.65,x:370,y:255,word:'PIF !'});}},
 15:{poses:[[0,0],[.21,3],[.36,9],[.48,3],[.6,2],[.76,10]],hit:.59,sound:'jackpot',draw(c,t){if(t<.6)at(c,pinata,430,210,1.1,Math.sin(t*10)*.24);at(c,mallet,...K(t,[[0,155,465,.65,-.45],[.22,180,355,.85,-.7],[.49,225,199,.88,-1.3],[.6,406,223,1.03,1.1],[.74,215,465,.6,.4]]));scatter(c,(t-.59)/.41,coin,430,215,12);poof(c,(t-.59)/.28,430,215,1,'#ffd8ed');action(c,t,{at:.59,x:427,y:220,word:'PAM !'});}},
 16:{poses:[[0,0],[.21,9],[.4,1],[.56,2],[.7,11],[.87,10]],hit:.56,sound:'popcorn',draw(c,t){at(c,popcorn,330,480,1+Math.sin(t*45)*.045,Math.sin(t*28)*.03);if(t>.38){for(let i=0;i<22;i++){let v=clamp((t-.38-i*.006)/.49),a=i*2.39;let x=330+Math.cos(a)*180*v,y=450-320*Math.sin(v*PI)+115*v;at(c,kernel,x,y,.75+(i%4)*.16,i+v*5);}}action(c,t,{at:.56,x:330,y:280,word:'POP POP !'});}},
 17:{poses:[[0,9],[.19,3],[.36,1],[.49,2],[.62,6],[.73,5],[.86,8]],hit:.61,sound:'rocket',draw(c,t){const p=K(t,[[0,310,490,.75,0],[.24,310,465,.9,0],[.39,310,210,.85,.15],[.5,495,54,.7,1.2],[.62,452,80,.8,2.9],[.73,385,360,.65,5.4],[.84,330,492,.6,6.6]]);at(c,rocket,...p);poof(c,(t-.61)/.32,452,80,1.2,'#e6cc98');action(c,t,{at:.61,x:430,y:132,word:'POUF !'});}},
 18:{poses:[[0,0],[.19,9],[.4,1],[.54,2],[.61,6],[.72,11],[.86,8]],hit:.62,sound:'thud',draw(c,t){at(c,z=>ticket(z,t<.62?'?':'18 XP'),300,485,.88,0);at(c,stamp,...K(t,[[0,500,40,.35,-.3],[.25,348,72,.65,-.1],[.47,300,180,1.3,.05],[.62,300,430,1.55,0],[.72,320,340,1.1,.1],[.86,540,100,.3,.2]]));action(c,t,{at:.62,x:300,y:420,word:'CLAC !'});}},
 19:{poses:[[0,0],[.23,7],[.39,10],[.55,2],[.64,6],[.74,4],[.87,8]],hit:.63,sound:'bonk',draw(c,t){at(c,crown,...K(t,[[0,580,80,.5,.5],[.25,390,105,.75,-.3],[.44,300,90,.98,0],[.56,300,195,1.6,0],[.64,300,300,1.9,.12],[.75,350,415,1.2,.7],[.86,320,480,.8,0]]));action(c,t,{at:.63,x:310,y:286,word:'TROP GRAND !'});}},
 20:{poses:[[0,0],[.18,7],[.36,2],[.52,6],[.65,11],[.78,10],[.89,8]],hit:.60,sound:'finale',draw(c,t){at(c,cup,...K(t,[[0,520,120,.35,.15],[.21,420,240,.85,-.18],[.39,300,260,1.6,.12],[.56,310,365,2.35,-.15],[.64,300,375,2.6,.07],[.74,325,475,1.45,0],[.86,325,455,1.15,0]]));scatter(c,(t-.60)/.4,coin,325,370,15);action(c,t,{at:.6,x:325,y:330,word:'BAM !'});}}
};
// Chaque bande sonore est synthétisée en direct, sans réseau ni morceau emprunté.
function soundPlayer(enabled){
 let ac;try{const A=window.AudioContext||window.webkitAudioContext;if(enabled&&A){ac=new A();ac.resume?.().catch(()=>{});}}catch{}
 function tone(freq,d=.13,start=0,type='sine',end=freq){if(!ac||ac.state==='closed')return;try{const o=ac.createOscillator(),gain=ac.createGain(),now=ac.currentTime+start;o.type=type;o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),now+d);gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.075,now+.017);gain.gain.exponentialRampToValueAtTime(.0001,now+d);o.connect(gain);gain.connect(ac.destination);o.start(now);o.stop(now+d+.02);}catch{}}
 const hit=type=>{if(type==='fail'){tone(130,.4,0,'triangle',43);tone(78,.35,.12,'square',45);}else if(type==='coin'){[660,880,1320].forEach((n,i)=>tone(n,.14,i*.09,'sine',n*1.1));}else if(type==='jackpot'||type==='finale'){[440,554,660,880,1100].forEach((n,i)=>tone(n,.2,i*.095,'triangle',n));}else if(type==='quack'){tone(250,.13,0,'sawtooth',120);tone(290,.14,.12,'sawtooth',100);}else if(type==='rocket'||type==='space'||type==='whoosh'){tone(850,.36,0,'sine',60);tone(100,.22,.28,'triangle',70);}else if(type==='ring'){for(let i=0;i<4;i++)tone(1180,.09,i*.1,'square',920);}else if(type==='popcorn'){for(let i=0;i<6;i++)tone(450+i*60,.075,i*.085,'triangle',100);}else if(type==='pop'){tone(280,.13,0,'triangle',60);tone(620,.12,.10,'sine',1300);}else{tone(190,.16,0,'triangle',50);tone(420,.18,.05,'sine',780);}};
 return {hit,setup:()=>tone(500,.14,0,'sine',720),close:()=>{try{ac?.close()?.catch(()=>{});}catch{}}};
}
function descriptor(xp){return original[String(xp)]?{type:'original',...original[String(xp)]}:defs[String(xp)]?{type:'scene',title:titles[String(xp)],duration:5400}:null;}
// L'image est préchargée, mais une panne d'illustration n'empêche jamais le résultat.
function mount(canvas,xp,label,{sound=true,onDone}={}){
 const def=defs[String(xp)],c=canvas?.getContext?.('2d');if(!def||!c||typeof requestAnimationFrame!=='function')return null;
 canvas.width=W;canvas.height=H;
 let raf=null,start=null,stopped=false,punched=false,fx=soundPlayer(sound),completed=false;
 const duration=5400,step=now=>{
  if(stopped)return;if(start===null){start=now;fx.setup();}
  const t=clamp((now-start)/duration),impact=t-def.hit;
  if(!punched&&impact>=0){punched=true;fx.hit(def.sound);}
  c.clearRect(0,0,W,H);c.fillStyle='#13233b';c.fillRect(0,0,W,H);
  if(!sprite(c,pose(t,def.poses),1.01+Math.sin(t*PI)*.035,impact>=0&&impact<.065?Math.sin(impact*300)*5*(1-impact/.065):0)){
   // Un secours visuel autonome même si l'atlas n'est pas encore arrivé.
   c.fillStyle='#21395a';c.fillRect(0,0,W,H);text(c,'🐺',300,225,150,'#cad9f1');
  }
  def.draw(c,t);
  if(t>.79){let q=ease(clamp((t-.79)/.12));at(c,z=>ticket(z,label),300,555-35*q,.35+.72*q,-.08*(1-q));}
  if(t<1)raf=requestAnimationFrame(step);
  else if(!completed){completed=true;onDone?.();}
 };
 raf=requestAnimationFrame(step);
 return {dispose(){stopped=true;if(raf!==null)cancelAnimationFrame(raf);fx.close();},duration};
}
window.TIM_GAGS={descriptor,mount,titles,original,hasScene:xp=>!!defs[String(xp)]};
})();
