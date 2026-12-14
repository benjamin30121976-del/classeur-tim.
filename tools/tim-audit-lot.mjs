/* Audit ciblé après import : aucune tentative ni écriture de résultats.
 * Le fichier cible contient seulement des empreintes, jamais le ZIP privé.
 * Les données en mémoire ne sont pas journalisées. */
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {hash,lessonFingerprint,exerciseFingerprint,homeworkFingerprint} from './tim-lot-expectations.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const target=JSON.parse(readFileSync(process.argv[2]||'tools/tim-audit-target.json','utf8'));
const validHash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
if(target.schema!=='tim-lot-audit-v1'||!['lessons','exercises','homework','documents'].every(k=>Array.isArray(target[k])&&target[k].length<=150)||
 !['lessons','exercises','homework'].every(k=>target[k].every(x=>validHash(x.id)&&validHash(x.content)))||
 !target.documents.every(d=>validHash(d.target)&&validHash(d.sha256)&&Number.isInteger(d.size)&&d.size>0&&d.size<=4194304))
 throw Error('Manifeste de contrôle invalide');
const origin='https://classeur-tim-v16.pages.dev';
const reads=new Set(['guestCourseCatalog','guestLessonQuestions','guestPdfList','guestPdfRead','getTimCourseContent','getParentCourseContent','getTimReleasedCorrections','getStudyPracticeCorrections','getSvtTrainingTask','getSvtTrainingProgress','getMixedChallengePlan','getSpanishDailyMissions','getParentBonus']);
const safeCode=x=>/^[a-z0-9-]{1,80}$/.test(x||'')?x:'unknown';
const roles=[['parent','#parent-enter',process.env.P_EMAIL,process.env.P_PASS],['tim','#tim-enter',process.env.T_EMAIL,process.env.T_PASS],['invite','#guest-enter']];
const browser=await chromium.launch();
const reports={};
let failed=false;
try{
 for(const [role,button,email,pass] of roles){
  if(role!=='invite'&&!(email&&pass)){console.log('AUDIT',role,'identifiants de test absents');failed=true;break;}
  const ctx=await browser.newContext({viewport:{width:393,height:873},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  let auth=0,catalogue=0,errorCode=null,stage='connexion',blocked=0,failCatalogue;
  const unavailable=new Promise(resolve=>{failCatalogue=resolve;});
  try{
   await ctx.route('**/*',async route=>{
    const req=route.request(),u=new URL(req.url()),m=req.method();
    if(['GET','HEAD','OPTIONS'].includes(m))return route.continue();
    if(u.origin===origin&&u.pathname==='/api/tim'){
     let a;try{a=req.postDataJSON().action;}catch{}
     if(reads.has(a))return route.continue();
    }
    if(u.hostname==='identitytoolkit.googleapis.com'&&/accounts:(signInWithPassword|lookup)$/.test(u.pathname))return route.continue();
    if(u.hostname==='securetoken.googleapis.com'&&u.pathname==='/v1/token')return route.continue();
    if(u.hostname==='firestore.googleapis.com'&&(/Listen\/channel$|documents:(batchGet|runQuery)$/.test(u.pathname)))return route.continue();
    blocked++;return route.abort();
   });
   const page=await ctx.newPage();
   page.on('response',async r=>{
    try{
     const u=new URL(r.url());
     if(u.hostname==='identitytoolkit.googleapis.com'&&u.pathname.endsWith(':signInWithPassword'))auth=r.status();
     if(u.origin===origin&&u.pathname==='/api/tim'&&['getParentCourseContent','getTimCourseContent','guestCourseCatalog'].includes(r.request().postDataJSON().action)){
      catalogue=r.status();
      if(!r.ok()){const body=await r.json().catch(()=>({}));errorCode=safeCode(body.error);if([429,503].includes(catalogue))failCatalogue();}
     }
    }catch{}
   });
   await page.goto(origin+'/',{waitUntil:'domcontentloaded',timeout:30000});
   await page.locator(button).click({timeout:15000});
   if(role!=='invite'){await page.locator('#login-email').fill(email);await page.locator('#login-password').fill(pass);await page.locator('#login-button').click();}
   stage='catalogue';
   await Promise.race([page.waitForFunction(()=>document.body.classList.contains('ready')&&typeof window.openLesson==='function'&&window.__TIM_DATA?.lessons?.length,null,{timeout:65000}),unavailable.then(()=>{throw Error('catalogue indisponible');})]);
   const snapshot=await page.evaluate(()=>{
    const c=window.__TIM_DATA;
    const bad=/^(right|also|why|expected|answer|answers|answerkeys?|solution|solutions|correction|corrections|explanation|rubric|correct|iscorrect|correctanswer|correctindex|feedback|accepted|parts|answerparts|email|uid|studentid|token)$/i;
    const safe=x=>!x||typeof x!=='object'||Object.entries(x).every(([k,v])=>!bad.test(k)&&safe(v));
    return {
     lessons:c.lessons.map(l=>Object.fromEntries(['id','revisionId','title','subject','chapter','date','kind','entId','blocks','help','sourceKind'].map(k=>[k,l[k]??null]))),
     exercises:c.exercises.map(e=>({id:e.id,title:e.title,subject:e.subject,kind:e.kind,category:e.category,period:e.period,homeworkDue:e.homeworkDue,enabled:e.enabled,
      active:typeof window.visibleEntExercise!=='function'||window.visibleEntExercise(e),
      completed:!window.__TIM_PARENT&&!window.__TIM_GUEST&&(window.__CLOUD_ATTEMPTS||[]).some(a=>a.id===e.id),
      corrections:(e.questions||[]).filter(q=>Object.hasOwn(q,'right')&&typeof q.why==='string'&&q.why.trim().length>=30).length,
      safe:(e.questions||[]).every(safe),
      questions:(e.questions||[]).map(q=>Object.fromEntries(['q','type','options','subject','fr','translationFr','diagramSvg','diagramAlt'].map(k=>[k,q[k]??null])))})),
     homework:(c.metadata?.timEntHomework||[]).map(h=>({entId:h.entId||h.id,subject:h.subject,due:h.due,title:h.title,content:h.content})),
     vocab:(c.vocab||[]).map(v=>[v.es,v.fr,v.cat||'']),
     verbs:(c.verbs||[]).map(v=>[v.verb,v.fr,v.forms]),
     guest:!!window.__TIM_GUEST,parent:!!window.__TIM_PARENT,
     fallback:!!(window.__TIM_GUEST_CATALOG_INCOMPLETE||window.__TIM_READONLY_FALLBACK)
    };
   });
   if(catalogue!==200||snapshot.fallback||snapshot.guest!==(role==='invite')||snapshot.parent!==(role==='parent')||(role!=='invite'&&auth!==200))throw Error('profil non confirmé');
   stage='comparaison';
   const lessons=new Map(snapshot.lessons.map(x=>[hash(x.id),x]));
   const exercises=new Map(snapshot.exercises.map(x=>[hash(x.id),x]));
   const homework=new Map(snapshot.homework.map(x=>[hash(x.entId),x]));
   const checks={
    lessons:target.lessons.filter(t=>{const x=lessons.get(t.id);return x&&(!t.revision||hash(x.revisionId)===t.revision)&&lessonFingerprint(x)===t.content;}).length,
    exercises:target.exercises.filter(t=>{const x=exercises.get(t.id);return x&&x.active&&exerciseFingerprint(x)===t.content&&x.questions.length===t.count&&(role!=='parent'||x.corrections===t.count);}).length,
    homework:target.homework.filter(t=>{const x=homework.get(t.id);return x&&homeworkFingerprint(x)===t.content;}).length
   };
   const full={lessons:[...lessons.keys()].sort(),exercises:[...exercises.keys()].sort(),homework:[...homework.keys()].sort(),
    vocab:snapshot.vocab.map(v=>hash(JSON.stringify(v))).sort(),verbs:snapshot.verbs.map(v=>hash(JSON.stringify(v))).sort()};
   stage='documents';
   const docs=target.documents.filter(d=>role!=='invite'||d.guest);
   let docsOK=0;
   for(const d of docs){
    const row=snapshot.lessons.find(l=>hash(l.id)===d.target||(l.revisionId&&hash(l.revisionId)===d.target));
    if(!row)continue;
    const id=hash(row.id)===d.target?row.id:row.revisionId;
    const ok=await page.evaluate(async ({id,d})=>{
     const api=window.__TIM_BRIDGE?.attachments;
     if(!api)return false;
     const file=(await api.list('lesson',id)).find(f=>f.sha256===d.sha256);
     if(!file)return false;
     const blob=await api.read(file),bytes=await blob.arrayBuffer();
     const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
     return bytes.byteLength===d.size&&sha===d.sha256&&(d.mime!=='application/pdf'||new TextDecoder().decode(bytes.slice(0,5))==='%PDF-');
    },{id,d});
    if(ok)docsOK++;
   }
   stage='navigation';
   const lessonIds=target.lessons.map(t=>lessons.get(t.id)?.id).filter(Boolean);
   const exs=target.exercises.map(t=>exercises.get(t.id)).filter(Boolean).map(e=>({id:e.id,count:e.questions.length,kind:e.kind,period:e.period,enabled:e.enabled,completed:e.completed}));
   const ui=await page.evaluate(async ({lessonIds,exs,role})=>{
    const bridge=window.__TIM_BRIDGE,original=bridge?.attachments;
    if(original)bridge.attachments={...original,list:async()=>[],read:async()=>{throw Error('audit DOM uniquement');}};
    const stats={lessons:0,opened:0,inputs:0,completed:0,scheduled:0,guestInput:0,guestValidate:0};
    const pause=()=>new Promise(r=>setTimeout(r,40));
    const paris=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    try{
     for(const id of lessonIds){
      window.openLesson(id);await pause();
      const root=document.querySelector('#lesson-detail');
      if(root?.classList.contains('active')&&root.querySelectorAll('.tim-lesson-tabs button').length>=4)stats.lessons++;
     }
     for(const e of exs){
      if(['daily','weekly','sunday'].includes(e.kind)&&e.period&&e.period>paris){stats.scheduled++;continue;}
      if(e.completed&&role==='tim'){stats.completed++;continue;}
      window.openExercise(e.id,{skipOpening:true});await pause();
      const root=document.querySelector('#exercise-detail');
      if(window.__TIM_OPEN_EXERCISE_ID!==e.id||root?.querySelectorAll('.q').length!==e.count)continue;
      stats.opened++;
      const inputs=[...root.querySelectorAll('input,textarea,select')].filter(n=>!n.disabled&&n.getClientRects().length).length;
      const validate=[...root.querySelectorAll('button')].filter(n=>!n.disabled&&n.getClientRects().length&&/^(valider|soumettre|envoyer|terminer)\b/i.test(n.textContent.trim())).length;
      if(inputs)stats.inputs++;
      if(role==='invite'){stats.guestInput+=inputs;stats.guestValidate+=validate;}
     }
     return stats;
    }finally{if(original)bridge.attachments=original;}
   },{lessonIds,exs,role});
   const guestSafe=role!=='invite'||snapshot.exercises.every(e=>e.safe);
   const complete=checks.lessons===target.lessons.length&&checks.exercises===target.exercises.length&&checks.homework===target.homework.length&&docsOK===docs.length&&
    ui.lessons===target.lessons.length&&ui.opened+ui.completed+ui.scheduled===target.exercises.length&&
    (role!=='tim'||ui.inputs===ui.opened)&&guestSafe&&!ui.guestInput&&!ui.guestValidate;
   reports[role]={full,complete};
   console.log('AUDIT_LOT',role,JSON.stringify({auth,catalogue,checks,expected:{lessons:target.lessons.length,exercises:target.exercises.length,homework:target.homework.length,documents:docs.length},docsOK,ui,guestSafe,complete,blocked}));
   if(!complete)failed=true;
  }catch{
   failed=true;console.log('AUDIT_LOT',role,JSON.stringify({auth,catalogue,errorCode,stage,blocked,complete:false}));
   if([429,503].includes(catalogue)){console.log('AUDIT_ARRET','Service indisponible, profils suivants non testés.');break;}
  }finally{await ctx.close();}
 }
 const parity=Object.keys(reports).length===3&&['tim','invite'].every(r=>['lessons','exercises','homework','vocab','verbs'].every(k=>JSON.stringify(reports[r].full[k])===JSON.stringify(reports.parent.full[k])));
 console.log('PARITE_LOT',JSON.stringify({roles:Object.keys(reports),parity,complete:!failed&&parity&&Object.values(reports).every(r=>r.complete)}));
 if(failed||!parity)process.exitCode=1;
}finally{await browser.close();}
