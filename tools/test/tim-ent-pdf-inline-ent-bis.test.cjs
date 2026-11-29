/**
 * Contrat des cours ENT et BIS : le PDF original complet est visible dans
 * la fiche elle-même sans déclenchement de bouton (données fictives).
 * Test statique : ne remplace PAS un contrôle réel Android authentifié.
 */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../..');
const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
const pdf=fs.readFileSync(path.join(root,'physique-chimie-inline-pdf.js'),'utf8');

test('le cours ENT et la leçon BIS partagent le document original via son identifiant ENT',()=>{
 assert.match(app,/const originalForPdf=bis&&l\.timEntBatch/);
 assert.match(app,/x\.kind==='ent'&&x\.entId===l\.entId&&subjectOf\(x\)===subjectOf\(l\)/);
 assert.match(app,/if\(originalForPdf\)dest\.append\(makeAttachmentPanel\('lesson',originalForPdf\.id,\{inlineRequired:true\}\)\)/);
 assert.match(app,/if\(bis&&\(!originalForPdf\|\|originalForPdf\.id!==l\.id\)\)/);
});
test('un PDF original utilise directement le lecteur intégral dans chaque fiche, pas un clic obligatoire',()=>{
 assert.match(app,/if\(item\.mime==='application\/pdf'\)\{/);
 assert.match(app,/embedded\.append\(window\.TIM_PHYSICS_INLINE_PDF\.createFullInline\(/);
 assert.match(app,/row\.append\(embedded\)/);
 assert.match(app,/PDF intégré indisponible : lecteur non chargé/);
});
test('le lecteur complet précrée toutes les pages puis les charge automatiquement au défilement',()=>{
 const start=pdf.indexOf('function createFullInline(');
 const end=pdf.indexOf('window.TIM_PHYSICS_INLINE_PDF=',start);
 assert.ok(start>=0&&end>start);
 const code=pdf.slice(start,end);
 assert.match(code,/for\(let n=1;n<=pdf\.numPages;n\+\+\)/);
 assert.match(code,/const observer=new IntersectionObserver/);
 assert.match(code,/observer\.observe\(card\)/);
 assert.match(code,/else Promise\.resolve\(\)\.then\(begin\)/);
 assert.doesNotMatch(code,/createInline\(|manual\s*:\s*true/);
});


test('Les nouveaux cours utilisent un groupe par matière et identifiant ENT, cinq rubriques et références exactes',()=>{
 const vm=require('node:vm');
 const start=app.indexOf('function timEntGroups('),end=app.indexOf('function renderTimEntGroupCards(',start);
 assert.ok(start>=0&&end>start);
 const ctx={subjectOf:l=>l.subject,isBisLesson:l=>l.kind==='bis',chapterOf:l=>l.chapter};
 vm.runInNewContext(app.slice(start,end)+'\nthis.api={timEntGroups,timEntDocumentLinks,timEntMatchesFile};',ctx);
 const lesson=(id,entId,kind,subject='Mathématiques',extra={})=>({id,entId,kind,subject,timEntBatch:true,chapter:'Chapitre',date:'2026-11-29',title:id,...extra});
 const rows=[lesson('ENT1','101','ent'),lesson('BIS1','101','bis','Mathématiques',{relatedSourceAttachmentEntIds:['10099~123']}),
 lesson('ENT2','102','ent','Mathématiques',{attachmentsEntIds:['10099~123']}),
 lesson('ENT3','101','ent','Français',{attachmentsEntIds:['10099~123']})];
 const groups=ctx.api.timEntGroups(rows);
 assert.equal(groups.length,3);
 const group=groups.find(g=>g.first.id==='ENT1');assert.equal(group.bis.id,'BIS1');
 const links=ctx.api.timEntDocumentLinks(group,rows);assert.ok(!links.some(x=>x.target==='ENT3'));
 const linked=links.find(x=>x.target==='ENT2');assert.ok(linked);
 assert.ok(ctx.api.timEntMatchesFile(linked,{fileName:'10099_123_document.pdf'}));
 assert.ok(!ctx.api.timEntMatchesFile(linked,{fileName:'10099_1234_document.pdf'}));
 assert.match(app,/const labels=\['Leçon ENT','Leçon BIS','Je n’ai pas compris','Exercices ENT','Entraînement'\]/);
 assert.match(app,/if\(l\.timEntBatch===true&&!l\.replacesId\)\{openTimEntGroupedLesson\(l\);return;\}/);
});
