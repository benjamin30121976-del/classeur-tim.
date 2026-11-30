'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const source=fs.readFileSync('app.js','utf8');
const pdfSource=fs.readFileSync('physique-chimie-inline-pdf.js','utf8');
function part(start,end){const a=source.indexOf(start),b=source.indexOf(end,a);assert.ok(a>=0&&b>a,start);return source.slice(a,b);}
const grouped=part('function timEntGroups(','function renderMatiere(');
const attachment=part('function makeAttachmentPanel(','function makeAttachmentAdminPanel(');
(async()=>{
 const exe=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(x=>fs.existsSync(x));
 const browser=await chromium.launch({headless:true,...(exe?{executablePath:exe}:{})});
 try{
  for(const role of [true,false]){
   const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
   await page.route('**/*',r=>r.abort());
   await page.setContent('<main id="lesson-index"></main><main id="lesson-detail"></main><main id="directory"></main>');
   await page.evaluate(parent=>{
    window.__TIM_PARENT=parent;window.__TIM_GUEST=false;
    window.__audioCalls=[];Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{lang:'fr-FR',localService:true},{lang:'es-ES',localService:true}],cancel:()=>{},speak:u=>window.__audioCalls.push({text:u.text,lang:u.lang,rate:u.rate})}});window.SpeechSynthesisUtterance=function(text){this.text=text;};
    window.DATA={lessons:[
     {id:'ENT_A',entId:'10099~11',subject:'Mathématiques',chapter:'Thalès',kind:'ent',title:'Cours ENT — Thalès',date:'2026-11-29',timEntBatch:true,blocks:[{h:'Texte original',body:'Original de démonstration'}],attachmentsEntIds:['10099~77'],teacherOriginal:true},
     {id:'BIS_A',entId:'10099~11',subject:'Mathématiques',chapter:'Thalès',kind:'bis',title:'Leçon BIS — Thalès',date:'2026-11-29',timEntBatch:true,blocks:[{kind:'note',body:'Explication de démonstration'}],help:{simple:'Méthode de démonstration',steps:['Première étape'],example:'Exemple fictif'}},
     {id:'ENT_B',entId:'10099~12',subject:'Mathématiques',chapter:'Thalès',kind:'ent',title:'Autre séance',date:'2026-11-28',timEntBatch:true,blocks:[{body:'Autre texte'}]}
    ],exercises:[{id:'TRAIN_A',lesson:'BIS_A',title:'Entraînement de démonstration',kind:'training',questions:Array(10).fill({})}]};
    window.lessonSubject='';window.lessonGroup='';
    window.subjectOf=l=>l.subject;window.chapterOf=l=>l.chapter;window.isBisLesson=l=>l?.kind==='bis';
    window.lessonBy=id=>DATA.lessons.find(l=>l.id===id);
    window.E=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
    window.clear=e=>{e.replaceChildren();return e;};
    window.button=(txt,fn,cls)=>{const e=E('button',cls,txt);e.type='button';e.onclick=fn;return e;};
    window.cardAction=(title,meta,desc,fn)=>button(title,fn,'tile');
    window.notice=t=>E('p','note',t);window.page=()=>{};window.renderMatiere=()=>{};
    window.openLesson=id=>openTimEntGroupedLesson(lessonBy(id));
    window.buildBlock=b=>E('div','block',b.body);window.loadInlineLessonFigures=()=>{};
    window.makeLanguageAudioPanel=()=>null;window.quizLabel=()=> '10 questions';window.attemptFor=()=>null;
    window.openExercise=()=>{throw Error('Aucune tentative autorisée');};
    window.__TIM_BRIDGE={attachments:{
     list:async(_,target)=>target==='ENT_A'?[{fileName:'10099_77_exemple.pdf',title:'PDF fictif',mime:'application/pdf',size:128,sha256:'a'.repeat(64)}]:[],
     read:async()=>new Blob(['%PDF-1.4 '+ 'x'.repeat(120)],{type:'application/pdf'}),
     remove:()=>{throw Error('Écriture interdite');},upload:()=>{throw Error('Écriture interdite');}
    }};
    // Moteur PDF simulé : le vrai lecteur de la page doit appeler automatiquement
    // getDocument, créer les deux pages, puis dessiner chacune au défilement.
    window.pdfjsLib={GlobalWorkerOptions:{},getDocument:()=>({promise:Promise.resolve({numPages:2,getPage:async n=>({
      getViewport:({scale})=>({width:300*scale,height:240*scale}),
      render:({canvasContext})=>{canvasContext.fillText('Page fictive '+n,5,20);return {promise:Promise.resolve()};}
    })})})};
   },role);
   await page.addScriptTag({content:pdfSource});
   await page.addScriptTag({content:attachment+'\n'+grouped});
   await page.evaluate(()=>renderTimEntGroupCards(document.querySelector('#directory'),timEntGroups(DATA.lessons)));
   assert.equal(await page.locator('#directory .tile').count(),2);
   await page.locator('#directory summary').click();
   await page.locator('#directory .tile').first().click();
   const detail=page.locator('#lesson-detail');
   assert.equal(await detail.locator('.lesson-tabs button').count(),5);
   assert.equal(await detail.getByText('Original de démonstration',{exact:true}).count(),1);
   const pdf=detail.locator('.pc-inline-full-document');
   await pdf.first().scrollIntoViewIfNeeded();
   await pdf.locator('.pc-pdf-page[data-rendered="1"]').first().waitFor({timeout:10000});
   assert.equal(await pdf.locator('.pc-pdf-page').count(),2);
   await pdf.locator('.pc-pdf-page').last().scrollIntoViewIfNeeded();
   await pdf.locator('.pc-pdf-page[data-rendered="1"]').last().waitFor({timeout:10000});
   await detail.getByRole('button',{name:'Leçon BIS',exact:true}).click();
   assert.equal(await detail.getByText('Explication de démonstration',{exact:true}).count(),1);
   await detail.getByRole('button',{name:'Écouter',exact:true}).click();
   assert.deepEqual(await page.evaluate(()=>window.__audioCalls),[{text:'Explication de démonstration',lang:'fr-FR',rate:.9}]);
   await detail.getByRole('button',{name:'Écouter lentement',exact:true}).click();
   assert.equal(await page.evaluate(()=>window.__audioCalls.at(-1).rate),.68);
   await detail.getByRole('button',{name:'Arrêter',exact:true}).click();
   await detail.locator('.pc-inline-full-document').first().scrollIntoViewIfNeeded();
   await detail.locator('.pc-pdf-page[data-rendered="1"]').first().waitFor({timeout:10000});
   await detail.getByRole('button',{name:'Je n’ai pas compris',exact:true}).click();
   assert.equal(await detail.getByText('Méthode de démonstration',{exact:true}).count(),1);
   await detail.getByRole('button',{name:'Exercices ENT',exact:true}).click();
   assert.equal(await detail.getByText('Original de démonstration',{exact:true}).count(),1);
   await detail.getByRole('button',{name:'Entraînement',exact:true}).click();
   assert.equal(await detail.getByRole('button',{name:'Entraînement de démonstration',exact:true}).count(),1);
   const guide=await page.evaluate(()=>timEntStudyGuide({subject:'Espagnol',title:'Verbes irréguliers',help:{steps:['Repérer la notion indiquée dans l’objectif.']}}));
   assert.equal(guide.steps.length,4);assert.ok(guide.phrases.length>=4);
   const activity=await page.evaluate(()=>timEntWritingActivity({title:'Mise en équation et correction de Thalès'}));
   assert.match(activity.solution,/2x \+ 3 = 11/);
   const diagrams=await page.evaluate(()=>{const fig=timEntReactionDiagram();const atoms=[...fig.querySelectorAll('svg circle')];return [atoms.filter(a=>+a.getAttribute('cx')<150).length,atoms.filter(a=>+a.getAttribute('cx')>190).length];});
   assert.deepEqual(diagrams,[6,6]);
   const audit=await page.evaluate(()=>{
    const titles=['Correction de Chica Popular avec Plickers','Les neuf verbes irréguliers et le soin du cahier','Réciproque de Thalès et automatismes série 6','Mise en équation et correction de Thalès','Agrandissement, réduction et triangles semblables','Contrôle n°2 : acidité et équations de réaction','Protest songs – exposés des groupes 1 et 2','Reggae, mouvement rastafarien et vocabulaire','Rap : origines, lexique et phonétique','Le Front populaire et les accords de Matignon','La Métamorphose de Franz Kafka','Rhinocéros d’Ionesco et plus-que-parfait','Les Métamorphoses de Camille Brunel et phrase complexe','Argumenter par l’image et par le texte','Les mesures antisémites dans l’Allemagne nazie'];
    const tasks=titles.map(title=>timEntWritingPanel({title}));
    const fig=timEntReactionDiagram();
    const atoms=[...fig.querySelectorAll('svg text')].filter(x=>['H','O'].includes(x.textContent));
    return {workshops:tasks.filter(t=>t&&t.querySelector('textarea')&&!t.querySelector('details').open).length,
      atoms:[['H',false],['O',false],['H',true],['O',true]].map(([letter,right])=>atoms.filter(a=>a.textContent===letter&&(+a.getAttribute('x')>190)===right).length)};
   });
   assert.deepEqual(audit,{workshops:15,atoms:[4,2,4,2]});
   console.log('OK : 15 ateliers avec modèle fermé ; conservation vérifiée, 4 H et 2 O des deux côtés.');
   await page.close();
  }
  console.log('CHROMIUM_OK : 2 profils simulés, 5 rubriques, pas de doublon ENT/BIS, 2 pages PDF automatiques via moteur simulé, aucune écriture.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
