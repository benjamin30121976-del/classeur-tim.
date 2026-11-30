'use strict';
/*
 * Inspection des comptes élève et Parent, sur le site publié.
 * Lecture seule : aucune soumission, aucune note, copie, tentative ou XP modifié.
 */
const fs = require('node:fs');
const path = require('node:path');
const SITE = 'https://classeur-tim-v16.pages.dev/';
const OUTPUT = path.join(process.cwd(), 'browser-comptes-lecture-seule');
const ROLES = [
  {id:'eleve', entry:'#tim-enter', parent:false, email:process.env.TIM_STUDENT_EMAIL || '', password:process.env.TIM_STUDENT_PASSWORD || ''},
  {id:'parent', entry:'#parent-enter', parent:true, email:process.env.TIM_PARENT_EMAIL || '', password:process.env.TIM_PARENT_PASSWORD || ''}
];
const DEVICES = process.env.TIM_DIAGNOSTIC_MINIMAL==='1'?
  [{id:'telephone', viewport:{width:390,height:844}, isMobile:true, hasTouch:true}]:
  [
    {id:'ordinateur', viewport:{width:1365,height:900}, isMobile:false},
    {id:'telephone', viewport:{width:390,height:844}, isMobile:true, hasTouch:true}
  ];
const MASKS = [
  '#account-name', '#parent-content .results-list', '#parent-content .result-details',
  '#parent-content .copy-detail', '#parent-corrections .results-list',
  '#parent-corrections .result-details', '#difficulties-content'
];

function actionIsReadOnly(action) {
  return typeof action === 'string' && /^get[A-Z][a-zA-Z0-9]*$/.test(action);
}
function isFirestoreWriteEndpoint(url) {
  return /firestore\.googleapis\.com/i.test(url) &&
    (/\/Write\/channel/i.test(url) || /(?:documents:commit|documents:batchWrite|\/documents\/[^?]+$)/i.test(url));
}
function isTimWriteRequest(method,url,body) {
  if (method==='GET'||method==='HEAD') return false;
  if (isFirestoreWriteEndpoint(url)) return true;
  if (!/\/api\/tim(?:\?|$)/.test(url)) return false;
  try { return !actionIsReadOnly(JSON.parse(body||'{}').action); }
  catch { return true; }
}
function check(report,label,ok,detail='') {
  report.checks.push({label,ok:Boolean(ok),detail});
  console.log((ok?'OK':'ECHEC')+' '+label+(detail?' : '+detail:''));
}
async function capture(page,name) {
  await page.addStyleTag({content:MASKS.join(', ')+' { visibility:hidden !important; }'});
  await page.screenshot({path:path.join(OUTPUT,name+'.jpg'),type:'jpeg',quality:65,
    fullPage:false,animations:'disabled',timeout:15000});
}
async function inspect(browser,role,device,report) {
  const prefix=role.id+'/'+device.id;
  const context=await browser.newContext({
    viewport:device.viewport,locale:'fr-FR',isMobile:device.isMobile,
    hasTouch:Boolean(device.hasTouch)
  });
  const blocked=[];
  await context.route('**/*',async route=>{
    const req=route.request(),url=req.url();
    if (isTimWriteRequest(req.method(),url,req.postData())) {
      blocked.push(/\/api\/tim/.test(url)?'api/tim':'Firestore');
      await route.abort('blockedbyclient');
      return;
    }
    await route.continue();
  });
  const page=await context.newPage();
  const jsErrors=[],privateReadErrors=[];
  page.on('pageerror',error=>{
    const name=String(error?.name||'Erreur JS');
    const stack=String(error?.stack||'');
    const hit=stack.match(/\/([A-Za-z0-9_-]+\.m?js):(\d{1,6}):(\d{1,5})/);
    const location=hit?hit[1]+':'+hit[2]+':'+hit[3]:'emplacement inconnu';
    const cause=String(error?.message||'');
    const onlyProperty=cause.match(/Cannot read properties of (?:undefined|null) \(reading ['"]([A-Za-z0-9_]{1,60})['"]\)/);
    const safeCause=onlyProperty?' propriété '+onlyProperty[1]:'';
    jsErrors.push((/^(TypeError|ReferenceError|SyntaxError|Error)$/.test(name)?name:'Erreur JS')+' '+location+safeCause);
  });
  page.on('response',async response=>{
    if(!response.url().includes('/api/tim')||response.status()<400)return;
    const payload=response.request().postData()||'';
    if(!payload.includes('"getTimCourseContent"'))return;
    try{
      const data=await response.json();
      const code=/^[a-z0-9-]{1,70}$/.test(String(data?.error||''))?data.error:'unknown';
      privateReadErrors.push({http:response.status(),code});
    }catch{privateReadErrors.push({http:response.status(),code:'invalid-response'});}
  });
  try {
    const res=await page.goto(SITE,{waitUntil:'domcontentloaded',timeout:45000});
    // Diagnostic public d'accès au backend ; aucun jeton ou document privé.
    const backend=await page.evaluate(async()=>{
      try{
        const response=await fetch('/api/status',{cache:'no-store'});
        const publicStatus=await response.json();
        return {http:response.status,available:publicStatus.available===true,
          platform:publicStatus.platform||''};
      }catch{return {http:0,available:false,platform:'unavailable'};}
    });
    report.devices.push({role:role.id,device:device.id,backend});
    check(report,prefix+' : backend Cloudflare disponible',backend.http===200&&backend.available,
      'HTTP '+backend.http+', active '+backend.available);
    check(report,prefix+' : site disponible',Boolean(res?.ok()));
    await page.locator(role.entry).click({timeout:15000});
    await page.locator('#login-email').fill(role.email);
    await page.locator('#login-password').fill(role.password);
    await page.locator('#login-button').click();
    // Ne plus confondre une connexion Firebase réussie avec le chargement
    // des cours : l'erreur Firestore est maintenant visible et traçable.
    try{
      await page.waitForFunction(()=>{
        const bodyReady=document.body.classList.contains('ready');
        const failed=Boolean(document.querySelector('#tim-course-unavailable'));
        const status=document.querySelector('#access-status')?.textContent||'';
        return bodyReady||failed||status.includes('Connexion refusée')||
          status.includes('Impossible de charger');
      },null,{timeout:42000});
    }catch{
      check(report,prefix+' : chargement authentifie expire',false,
        privateReadErrors.map(e=>'HTTP '+e.http+' '+e.code).join(', ')||
        'délai de 42s sans écran complet ni message exploitable');
      return;
    }
    if(!await page.locator('body.ready').count()||
       !await page.locator('body.ready').isVisible().catch(()=>false)){
      const failed=await page.locator('#tim-course-unavailable').count()>0;
      const errors=privateReadErrors.map(e=>'HTTP '+e.http+' '+e.code).join(', ');
      check(report,prefix+' : compte connecte et cours prives disponibles',false,
        failed?'Identifiants acceptés ; cours privés indisponibles'+(errors?' : '+errors:''):
        (errors||'écran non disponible ; vérifier Auth et Firestore'));
      report.devices.push({role:role.id,device:device.id,
        privateCourseStatus:failed?'unavailable':'unknown',
        privateHttpErrors:privateReadErrors});
      return;
    }
    const authenticated=await page.evaluate(expected=>{
      const label=document.querySelector('#account-name')?.textContent||'';
      return window.__TIM_GUEST!==true && window.__TIM_PARENT===expected &&
        label.includes(expected?'Espace parent':'Espace Tim') &&
        Boolean(window.__TIM_DATA?.lessons?.length) &&
        Boolean(window.__TIM_DATA?.exercises?.length);
    },role.parent);
    check(report,prefix+' : authentification reelle (non invite)',authenticated);
    if(!authenticated)return;
    await page.waitForFunction(()=>typeof window.openLesson==='function',null,{timeout:20000});
    const intro=page.locator('#intro-screen');
    if(await intro.isVisible().catch(()=>false)){
      if(await page.locator('#intro-skip').isVisible().catch(()=>false))
        await page.locator('#intro-skip').click({timeout:10000});
      else if(await page.locator('#intro-silent').isVisible().catch(()=>false))
        await page.locator('#intro-silent').click({timeout:10000});
    }
    const stats=await page.evaluate(()=>({
      lessons:window.__TIM_DATA?.lessons?.length||0,
      exercises:window.__TIM_DATA?.exercises?.length||0,
      dataSubjectCount:new Set((window.__TIM_DATA?.lessons||[]).map(x=>x.subject||'Espagnol')).size,
      guestFallback:window.__TIM_READONLY_FALLBACK===true,
      parentMenu:[...document.querySelectorAll('[data-nav="parent"]')].some(el=>!el.hidden),
      xp:!!document.querySelector('#xp-header'),
      challengePanel:!!document.querySelector('#home-content .daily-loup-panel, #home-content .ent-free-daily-panel'),
      freeDailyCount:(window.__TIM_DATA?.exercises||[]).filter(e=>e.timEntBatch===true&&e.kind==='daily'&&e.category==='challenge'&&e.questions?.length===10).length,
      freeDailyVisible:[...document.querySelectorAll('#home-content .ent-free-daily-panel')].some(e=>e.getClientRects().length>0),
      freeDailyButtons:[...document.querySelectorAll('#home-content .ent-free-daily-panel button')].filter(b=>!b.disabled&&b.getClientRects().length>0).length,
      weekendPanels:(document.querySelector('#home-content')?.innerText||'').toLowerCase().includes('samedi')&&
        (document.querySelector('#home-content')?.innerText||'').toLowerCase().includes('dimanche')
    }));
    report.devices.push({role:role.id,device:device.id,authenticated,...stats});
    check(report,prefix+' : cours et exercices',stats.lessons>0&&stats.exercises>0,
      stats.lessons+' lecons, '+stats.exercises+' exercices');
    check(report,prefix+' : menu du bon compte',stats.parentMenu===role.parent);
    check(report,prefix+' : jauge XP visible',stats.xp);
    check(report,prefix+' : espace defi quotidien',stats.challengePanel);
    if(stats.freeDailyCount>0)check(report,prefix+' : defis libres et commandes accessibles',stats.freeDailyVisible&&stats.freeDailyButtons>0,
      stats.freeDailyCount+' series de dix questions ; '+stats.freeDailyButtons+' commandes visibles');
    // Le moteur d'exercices et les parcours de matieres sont separés.
    // Le nombre de matieres dans __TIM_DATA n'est donc PAS un compteur UI.
    if(!role.parent) check(report,prefix+' : donnees privees, pas secours Invite',!stats.guestFallback,
      stats.guestFallback?(privateReadErrors.map(x=>'HTTP '+x.http+' '+x.code).join(', ')||'service du cours indisponible'):'lecture privee disponible');
    const pages=[
      {id:'home',file:'accueil'}, {id:'matieres',file:'matieres'},
      {id:'prochaines',file:'missions-a-venir'}, {id:'exercices',file:'exercices'}
    ];
    for(const dest of pages){
      if(dest.id!=='home'){
        const nav=page.locator('[data-nav="'+dest.id+'"]:visible').first();
        if(!(await nav.count())){
          check(report,prefix+' : lien '+dest.id,false,'non visible');
          continue;
        }
        await nav.click({timeout:12000});
      }
      const visible=await page.locator('#'+dest.id+'.page.active').isVisible().catch(()=>false);
      check(report,prefix+' : page '+dest.id+' affichee',visible);
      if(visible) {
        try{await capture(page,role.id+'-'+device.id+'-'+dest.file);}
        catch{check(report,prefix+' : capture '+dest.id,false,'capture indisponible');}
      }
    }
    // Les cours se trouvent dans les tuiles Matières : aucun bouton
    // de navigation global "cours" n'existe dans la version actuelle.
    await page.locator('[data-nav="matieres"]:visible').first().click({timeout:12000});
    const required=['Espagnol','Mathématiques','Physique-chimie','Anglais',
      'Français','Histoire-géographie','SVT'];
    const matterCards=await page.locator('#matieres-content .matter-card').evaluateAll(buttons=>
      buttons.map(b=>({name:b.querySelector('strong')?.textContent?.trim()||'',enabled:!b.disabled})));
    const core=required.map(name=>({name,card:matterCards.find(c=>c.name===name)}));
    const available=core.filter(x=>x.card&&x.card.enabled);
    report.devices.at(-1).matterCards=matterCards.length;
    report.devices.at(-1).coreSubjectsAvailable=available.length;
    check(report,prefix+' : sept matieres visibles et accessibles',available.length===7,
      available.length+'/7 matieres principales');
    for(const {name} of available){
      await page.locator('#matieres-content .matter-card').filter({has:page.locator('strong', {hasText:name})}).first().click({timeout:12000});
      await page.waitForTimeout(name==='Espagnol'?850:220);
      const display=await page.locator('#matieres-content').evaluate(node=>({
        textLength:(node.innerText||'').trim().length,
        controls:node.querySelectorAll('button,details,summary,a').length,
        hasError:/\bindisponible\s*:/i.test((node.innerText||'').slice(0,500))
      }));
      check(report,prefix+' : presentation '+name,
        display.textLength>=45 && display.controls>=1 && !display.hasError,
        'contenu et navigation visibles');
      // Retour uniquement par navigation : aucune réponse ou correction soumise.
      await page.locator('[data-nav="matieres"]:visible').first().click({timeout:12000});
    }
    if(process.env.TIM_DIAGNOSTIC_MINIMAL==='1'){
      await auditRecentLessons(page,role,device,report);
    }
    if(role.parent){
      // L'écran Parent est vérifié en dernier : sur téléphone, son panneau
      // peut recouvrir la barre de navigation lors d'un retour aux matières.
      // Sur mobile, revenir d'abord à l'accueil comme le ferait le Parent.
      // Ne pas forcer un clic sur une commande masquée : l'échec doit être signalé.
      await page.locator('[data-nav="home"]:visible').first().click({timeout:12000});
      const parentNav=page.locator('[data-nav="parent"]').first();
      const navVisible=await parentNav.isVisible().catch(()=>false);
      check(report,prefix+' : acces au bouton Parent depuis accueil',navVisible);
      if(navVisible)await parentNav.click({timeout:12000});
      const parentVisible=navVisible&&await page.locator('#parent.page.active').isVisible().catch(()=>false);
      check(report,prefix+' : page parent affichee',parentVisible);
      if(parentVisible){
        try{await capture(page,role.id+'-'+device.id+'-espace-parent');}
        catch{check(report,prefix+' : capture parent',false,'capture indisponible');}
      }
    }
    // Ne jamais cliquer sur un bouton Commencer, Valider, Corriger ou Publier.
    check(report,prefix+' : aucune ecriture',blocked.length===0,
      blocked.length?blocked.length+' appel(s) bloques':'aucun appel d ecriture');
    check(report,prefix+' : erreurs JavaScript',jsErrors.length===0,
      jsErrors.length?jsErrors.join(', ').slice(0,110):'aucune');
  }catch(error){
    const errors=privateReadErrors.map(e=>'HTTP '+e.http+' '+e.code).join(', ');
    const safeType=/^(TimeoutError|Error|TypeError)$/.test(String(error?.name))?
      String(error.name):'navigation';
    check(report,prefix+' : inspection complete',false,
      safeType+(errors?' ; cours privés : '+errors:' ; étape de navigation incomplète'));
  }finally{await context.close();}
}

const RECENT_LABELS=['Leçon ENT','Leçon BIS','Je n’ai pas compris','Exercices ENT','Entraînement'];
function recentGroups(lessons){
 const groups=new Map();
 for(const l of lessons){
  if(l.timEntBatch!==true||l.replacesId||!(l.date>='2026-11-18'&&l.date<='2026-12-10'))continue;
  const key=JSON.stringify([l.subject,String(l.entId||l.id)]);
  if(!groups.has(key))groups.set(key,{subject:l.subject,rows:[]});
  groups.get(key).rows.push(l);
 }
 return [...groups.values()].map(g=>{
  const ent=g.rows.find(l=>l.kind==='ent'),bis=g.rows.find(l=>l.kind==='bis');
  return {subject:g.subject,id:(ent||bis||g.rows[0]).id,hasBis:!!bis,
   docs:g.rows.some(l=>(l.attachmentsEntIds||[]).length||(l.relatedSourceAttachmentEntIds||[]).length),
   rows:g.rows.length};
 });
}
async function auditRecentLessons(page,role,device,report){
 const prefix=role.id+'/'+device.id;
 // Les données de cours restent dans Chromium ; seuls les compteurs sortent.
 const rows=await page.evaluate(()=>(window.__TIM_DATA?.lessons||[]).map(l=>({id:l.id,subject:l.subject,entId:l.entId,date:l.date,kind:l.kind,timEntBatch:l.timEntBatch,replacesId:l.replacesId,attachmentsEntIds:(l.attachmentsEntIds||[]).map(()=>true),relatedSourceAttachmentEntIds:(l.relatedSourceAttachmentEntIds||[]).map(()=>true)})));
 const groups=recentGroups(rows);
 const subjects=[...new Set(groups.map(g=>g.subject))];
 check(report,prefix+' : lot recent de cours',groups.length>=31&&subjects.length>=6,
  groups.length+' entrees groupees ; '+subjects.length+' matieres');
 let lessonsOK=0,pdfDocs=0,pdfPages=0,pdfFailures=0,pdfGroups=0;
 // Un exemple par matière côté Parent. Côté Élève, toutes les entrées
 // porteuses de PDF récents, plus une leçon BIS par matière.
 const chosen=new Map();
 for(const subject of subjects){
  const candidates=groups.filter(g=>g.subject===subject);
  const example=candidates.find(g=>g.hasBis&&g.docs)||candidates.find(g=>g.hasBis)||candidates[0];
  if(example)chosen.set(example.id,example);
 }
 if(!role.parent)for(const g of groups.filter(g=>g.hasBis||g.docs))chosen.set(g.id,g);
 let bisCount=0,audioCount=0,methodCount=0,exampleCount=0,layoutCount=0,languageCount=0,languageExpected=0,workshopCount=0;
 const expectedBis=[...chosen.values()].filter(g=>g.hasBis).length;
 // Vérifie le JavaScript réellement chargé depuis Cloudflare, sans injection de code de travail.
 const release=await page.evaluate(()=>typeof window.timLessonAudioPanel==='function'&&typeof window.timEntStudyGuide==='function'&&typeof window.timEntWritingPanel==='function'&&typeof window.timEntClarifiedPrompt==='function'&&typeof window.TIM_PHYSICS_TRAINING?.coordinateGraph==='function');
 check(report,prefix+' : nouvelle version pedagogique chargee',release);

 for(const g of chosen.values()){
  // Fonction publique du classeur, utilisée aussi par les tuiles Matières.
  // Aucune validation ni commande d'exercice.
  try{
   await page.evaluate(id=>window.openLesson(id),g.id);
   const detail=page.locator('#lesson-detail.active');
   await detail.waitFor({state:'visible',timeout:8000});
   const tabs=detail.locator('.lesson-tabs button');
   const labels=await tabs.allTextContents();
   if(JSON.stringify(labels)!==JSON.stringify(RECENT_LABELS)){
    check(report,prefix+' : cinq rubriques '+g.subject,false,'rubriques absentes ou différentes');
    continue;
   }
   for(const label of RECENT_LABELS){
    await detail.getByRole('button',{name:label,exact:true}).click({timeout:8000});
    const panel=detail.locator('.tim-ent-unified-panel');
    if(!(await panel.isVisible())||!(await panel.innerText()).trim())throw Error('panel');
   }
   lessonsOK++;
   check(report,prefix+' : cinq rubriques '+g.subject,true);
   if(g.hasBis){
    // Dernier onglet déjà affiché : lire uniquement la présence et la structure de l’atelier, sans saisir ni soumettre de réponse.
    const workshop=await detail.locator('.tim-ent-unified-panel').evaluate(p=>{const w=p.querySelector('.tim-writing-workshop');return !!w&&!!w.querySelector('textarea')&&!!w.querySelector('details:not([open]) summary')&&w.getClientRects().length>0;});
    if(workshop)workshopCount++;
    check(report,prefix+' : atelier de redaction '+g.subject,workshop);
    bisCount++;
    await detail.getByRole('button',{name:'Leçon BIS',exact:true}).click({timeout:8000});
    const actual=await detail.evaluate(root=>{
     const panel=root.querySelector('.tim-ent-unified-panel');
     const audio=panel?.querySelector('.tim-lesson-audio');
     const headings=[...panel.querySelectorAll('h3')].map(x=>x.textContent.trim());
     const controls=[...root.querySelectorAll('.lesson-tabs button')];
     return {audio:!!audio&&['Écouter','Écouter lentement','Arrêter'].every(t=>[...audio.querySelectorAll('button')].some(b=>b.textContent===t&&b.getClientRects().length>0)),
      method:headings.includes('Méthode étape par étape')&&panel.querySelectorAll('ol li').length>=3,
      examples:headings.includes('Exemples guidés'),
      language:!!audio?.querySelector('.language-audio-row'),
      layout:controls.length===5&&controls.every(b=>{const r=b.getBoundingClientRect();return r.width>0&&r.height>=43&&r.left>=-1&&r.right<=innerWidth+1;})};
    });
    if(g.subject==='Physique-chimie'){
     const reaction=await detail.locator('.tim-ent-unified-panel').evaluate(p=>{const d=p.querySelector('.tim-reaction-diagram');if(!d)return null;const a=[...d.querySelectorAll('svg text')].filter(n=>['H','O'].includes(n.textContent));return [['H',false],['O',false],['H',true],['O',true]].map(([letter,right])=>a.filter(n=>n.textContent===letter&&(+n.getAttribute('x')>190)===right).length);});
     check(report,prefix+' : schema reaction BIS',JSON.stringify(reaction)==='[4,2,4,2]','Comptage : '+JSON.stringify(reaction));
    }
    if(actual.audio)audioCount++;if(actual.method)methodCount++;if(actual.examples)exampleCount++;if(actual.layout)layoutCount++;
    if(['Anglais','Espagnol'].includes(g.subject)){languageExpected++;if(actual.language)languageCount++;}
    check(report,prefix+' : audio et structure BIS '+g.subject,actual.audio&&actual.method&&actual.examples&&actual.layout&&(!['Anglais','Espagnol'].includes(g.subject)||actual.language),
     'audio '+actual.audio+', methode '+actual.method+', exemples '+actual.examples+', onglets '+actual.layout+', prononciation '+actual.language);
    await detail.getByRole('button',{name:'Je n’ai pas compris',exact:true}).click({timeout:8000});
    const help=await detail.locator('.tim-ent-unified-panel').evaluate(p=>({steps:p.querySelectorAll('ol li').length,voice:!!p.querySelector('.tim-lesson-audio')}));
    check(report,prefix+' : aide BIS '+g.subject,help.steps>=3&&help.voice,'etapes '+help.steps+', audio '+help.voice);
   }
   if(!g.docs||role.parent)continue;
   pdfGroups++;
   // Vérification sur la page réelle : ouvrir chaque rubrique par son
   // onglet, puis défiler, sans bouton d'ouverture du document.
   for(const tab of (g.hasBis?['Leçon ENT','Leçon BIS']:['Leçon ENT'])){
    await detail.getByRole('button',{name:tab,exact:true}).click({timeout:8000});
    const panel=detail.locator('.tim-ent-unified-panel');
    await page.waitForFunction(()=>![...document.querySelectorAll('#lesson-detail .attachment-panel .small')].some(e=>/Chargement des (documents|pièces jointes)/.test(e.textContent||'')),null,{timeout:16000});
    const viewers=panel.locator('.pc-inline-full-document');
    const count=await viewers.count();
    if(count===0){pdfFailures++;check(report,prefix+' : PDF '+g.subject+' '+tab,false,'aucun lecteur integral trouve');continue;}
    let pages=0,fail=0;
    for(let i=0;i<count;i++){
     const viewer=viewers.nth(i);
     try{
      await viewer.scrollIntoViewIfNeeded({timeout:8000});
      const blocks=viewer.locator('.pc-pdf-page');
      await blocks.first().waitFor({state:'attached',timeout:22000});
      const n=await blocks.count();
      if(!n||await viewer.getByRole('button',{name:'Afficher ici le document du professeur'}).count())throw Error('reader');
      for(let j=0;j<n;j++){
       const block=blocks.nth(j);
       await block.scrollIntoViewIfNeeded({timeout:8000});
       await block.locator('canvas').waitFor({state:'visible',timeout:10000});
       await block.locator('..').locator('.pc-pdf-page[data-page="'+(j+1)+'"][data-rendered="1"]').waitFor({state:'attached',timeout:22000});
       if(!await block.locator('canvas').evaluate(c=>c.width>0&&c.height>0))throw Error('canvas');
       pages++;
      }
     }catch{fail++;}
    }
    pdfDocs+=count;pdfPages+=pages;pdfFailures+=fail;
    check(report,prefix+' : PDF '+g.subject+' '+tab,fail===0,count+' lecteurs ; '+pages+' pages rendues ; '+fail+' echec(s)');
   }
  }catch{check(report,prefix+' : lecture lecon '+g.subject,false,'navigation ou chargement incomplet');}
 }
 check(report,prefix+' : verification des lecons recentes',lessonsOK===chosen.size,lessonsOK+'/'+chosen.size+' lecons controlees');
 check(report,prefix+' : bilan ateliers publies',workshopCount===expectedBis,workshopCount+'/'+expectedBis+' ateliers presents');
 check(report,prefix+' : bilan BIS publiees',bisCount===expectedBis&&audioCount===expectedBis&&methodCount===expectedBis&&exampleCount===expectedBis&&layoutCount===expectedBis&&languageCount===languageExpected,
  'BIS '+bisCount+'/'+expectedBis+', audio '+audioCount+', methode '+methodCount+', exemples '+exampleCount+', onglets '+layoutCount+', prononciation '+languageCount+'/'+languageExpected);
 if(!role.parent)check(report,prefix+' : bilan pages PDF',pdfGroups>0&&pdfDocs>0&&pdfFailures===0,
  pdfGroups+' entrees avec documents ; '+pdfDocs+' affichages de documents (ENT/BIS inclus) ; '+pdfPages+' pages rendues ; '+pdfFailures+' echec(s)');
}

async function main(){
  fs.mkdirSync(OUTPUT,{recursive:true});
  const report={site:SITE,timestamp:new Date().toISOString(),
    mode:'deux comptes separes, production, lecture seule',checks:[],devices:[]};
  for(const r of ROLES)if(!r.email||!r.password)
    check(report,r.id+' : secrets presents',false,
      'secrets TIM_'+(r.id==='eleve'?'STUDENT':'PARENT')+'_EMAIL/PASSWORD absents');
  if(report.checks.some(c=>!c.ok)){
    fs.writeFileSync(path.join(OUTPUT,'rapport.json'),JSON.stringify(report,null,2));
    process.exitCode=1;return;
  }
  const {chromium}=require('playwright');
  const browser=await chromium.launch({headless:true});
  try{
    for(const role of ROLES){
      for(const device of DEVICES){
        const previous=report.devices.some(d=>d.role===role.id&&
          d.privateCourseStatus==='unavailable');
        if(previous){
          check(report,role.id+'/'+device.id+' : controle suspendu',false,
            'Firestore refuse déjà les cours privés : aucune deuxième connexion inutile');
          break;
        }
        await inspect(browser,role,device,report);
      }
    }
  }finally{await browser.close();}
  const failed=report.checks.filter(c=>!c.ok);
  const lines=['# Inspection Tim et Parent (lecture seule)', '',
    'Date : '+report.timestamp,'Anomalies : '+failed.length,'',
    ...report.checks.map(c=>'- '+(c.ok?'OK':'ECHEC')+' — '+c.label+
      (c.detail?' : '+c.detail:'')),'',
    'Aucune soumission, note, copie, tentative ou XP modifie.',
    'Captures anonymisees. Aucun secret ou cookie archive.',
    'Site de production inspecte ; la correspondance a un commit non publie n est pas attestee.'
  ];
  fs.writeFileSync(path.join(OUTPUT,'rapport.md'),lines.join('\n'));
  fs.writeFileSync(path.join(OUTPUT,'rapport.json'),JSON.stringify(report,null,2));
  console.log('Inspection terminee : '+failed.length+' anomalie(s).');
  if(failed.length)process.exitCode=1;
}
if(require.main===module)main().catch(()=>{
  console.error('Inspection interrompue. Aucun secret publie.');
  process.exitCode=1;
});
module.exports={actionIsReadOnly,isFirestoreWriteEndpoint,isTimWriteRequest,recentGroups};
