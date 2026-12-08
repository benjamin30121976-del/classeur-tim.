import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {TESTABLE} from '../server.mjs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const sandbox={window:{},Intl,Date};
vm.createContext(sandbox);
vm.runInContext(read('espagnol-simplifie.js'),sandbox);
vm.runInContext(read('espagnol-ent-exact.js'),sandbox);
const W=sandbox.window;
const legacy=W.TIM_SPANISH_SIMPLIFIED.lessons;
const batch=[{first:{id:'new1',entId:legacy[0].id},title:'Complément ENT',rows:[{id:'new1'}]},
 {first:{id:'new2',entId:'10099~9999'},title:'Conjugaison au présent',chapter:'Verbes',date:'2026-12-07',rows:[{id:'new2'}]}];
const sessions=[{id:legacy[0].id,date:'2026-09-16'},{id:'10099~9999',date:'2026-12-07'},{id:'10099~9998',date:'2026-12-03'}];
test('14 fiches historiques, séances du 17/18 novembre, ajouts et compléments sans doublons',()=>{
 const rows=W.TIM_SPANISH_ENT_EXACT.spanishDirectory(legacy,batch,sessions);
 assert.equal(legacy.length,14);
 assert.equal(rows.length,18);
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
 assert.equal(rows[0].extras[0].first.id,'new1');
 assert.equal(rows.find(r=>r.id==='10099~9999').group,4);
 assert.equal(rows.find(r=>r.id==='10099~9998').group,7);
 assert.ok(rows.some(r=>r.kind==='nov17'));
 assert.ok(rows.some(r=>r.kind==='nov18'));
 for(const l of legacy)assert.ok(rows.some(r=>r.id===l.id));
});
test('les références de séance publiques excluent les données personnelles et le texte privé',()=>{
 const main={metadata:{spanishEnt:{dates:{'10099~9999':'2026-12-07','private-user':'2026-12-07'},lessons:[{data:{id:'10099~9999',attributes:{private:'secret'}}},{data:{id:'private-user'}}],translations:{private:'secret'}}}};
 assert.deepEqual(TESTABLE.spanishPublicSessions(main),[{id:'10099~9999',date:'2026-12-07'}]);
});
test('les PDF espagnols publics sont limités aux pièces autorisées et liées à la séance',async()=>{
 const good={targetKind:'lesson',targetId:'ENTESP_2026',mime:'application/pdf',size:10,ready:true,chunkCount:1,sha256:'a'.repeat(64),fileName:'cours.pdf',title:'Cours'};
 const privateDoc={...good,fileName:'prive.pdf',guestVisible:false};
 const other={...good,fileName:'autre.pdf'};
 const db={listEqual:async()=>[{id:'a'.repeat(20),data:good},{id:'b'.repeat(20),data:privateDoc},{id:'c'.repeat(20),data:other}]};
 const content={metadata:{spanishEnt:{lessons:[{data:{id:'10099~9999',relationships:{toDoAfterTheLesson:{data:[{id:'10099~3'}]}}}}],index:[
 {nom_dans_archive:'dossier/cours.pdf',rattache_a:[{type:'cours',id:'10099~9999'}]},
 {nom_dans_archive:'prive.pdf',rattache_a:[{type:'travail_associe',id:'10099~3'}]}]}}};
 const out=await TESTABLE.guestSpanishLessonPdfs(db,content,{id:'10099~9999',section:'course'});
 assert.deepEqual(out.map(x=>x.fileName),['cours.pdf']);
 assert.deepEqual(await TESTABLE.guestSpanishLessonPdfs(db,content,{id:'10099~1234'}),[]);
});
test('le rendu partagé conserve les identifiants des exercices et sépare administration et leçons',()=>{
 const app=read('app.js'),es=read('espagnol-ent-exact.js'),sim=read('espagnol-simplifie.js'),nov18=read('tim-ent-18nov-lessons.js');
 assert.match(app,/TIM_SPANISH_ENT_EXACT\.render\(root,\{back:renderMatieres,openLessonId,batchGroups:/);
 assert.match(app,/TIM_SPANISH_ENT_EXACT\.renderAdmin\(spanish\)/);
 assert.match(es,/onlyLessonId:row.id,openLessonId:row.id,embedded:true/);
 assert.match(sim,/if\(opts.onlyLessonId&&opts.onlyLessonId!==entId\)return/);
 assert.match(sim,/const id=taskId\(index,i\)/);
 assert.match(nov18,/ESE_L17_01/);
 assert.doesNotMatch(nov18,/route\.render=async/);
 assert.match(read('espagnol-cours-12nov.js'),/createFullInline\(\{target:PDF_TARGET,fileName:found.fileName\}/);
});
test('la navigation par chapitres ne déclenche pas l’ancien mode qui masque le bouton Retour',()=>{
 const focus=read('lesson-focus.js'),es=read('espagnol-ent-exact.js');
 assert.match(focus,/card\.closest\('\[hidden\],\.spanish-unified-path'\)/);
 assert.match(focus,/n\.closest\('\[hidden\],\.spanish-unified-path'\)/);
 assert.match(es,/window\.TIM_LESSON_FOCUS\?\.reset\(\);\s*root\.replaceChildren/);
});
