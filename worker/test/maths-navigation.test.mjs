import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=name=>fs.readFileSync(new URL('../../'+name,import.meta.url),'utf8');
const sandbox={window:{},document:{}};
vm.createContext(sandbox);
vm.runInContext(read('maths-bis-data.js'),sandbox);
vm.runInContext(read('maths-parcours.js').replace(
 'window.TIM_MATH_PATH={render,renderParentProgress};',
 'window.TIM_MATH_PATH={render,renderParentProgress};window.__test={mathEntList,groupOfBatch,studyIdsFor,studyRows,unmatchedEntFor,chapterCount,GROUPS,appendEntRow};'),sandbox);
const W=sandbox.window,T=W.__test;
function root(){
 let html='',buttons={};
 return {classList:{toggle(){}},scrollIntoView(){},querySelector(){return null},
  querySelectorAll(sel){
   const key=sel.slice(1,-1);
   if(!buttons[key]){
    const dataKey=key.slice(5).replace(/-([a-z])/g,(_,s)=>s.toUpperCase());
    buttons[key]=[...html.matchAll(new RegExp(key+'="([^"]*)"','g'))].map(m=>({dataset:{[dataKey]:m[1]}}));
   }
   return buttons[key];
  },set innerHTML(x){html=x;buttons={}},get innerHTML(){return html}};
}
const original=[{id:'M26S1106',subject:'Mathématiques',chapter:'Automatismes',title:'Cours original',date:'2026-11-06',blocks:[{body:'Texte original'}]},
 {id:'M26S1009',subject:'Mathématiques',chapter:'Thalès',title:'Théorème de Thalès',date:'2026-10-09'},
 {id:'source-inconnue',subject:'Mathématiques',chapter:'Séances sans texte',title:'Séance sans texte',date:'2026-11-19'}];
const groups=[
 ['thales','Géométrie – théorème de Thalès','Réciproque de Thalès',3],
 ['geo','Géométrie – agrandissement et triangles semblables','Triangles semblables',4],
 ['eq','Calcul littéral – équations','Mise en équation',2],
 ['eval','Préparer l’évaluation de mathématiques','Préparer l’évaluation de mathématiques',6],
 ['archive','Séances sans texte','Séance sans texte',7]
].map(([id,chapter,title,index])=>{const first={id,chapter,title,date:'2026-12-07',subject:'Mathématiques',timEntBatch:true};return {first,rows:[first],chapter,title,date:first.date,index}});
function render(dest,extra={}){
 W.TIM_MATH_PATH.render(dest,{lessons:[...W.TIM_MATHS_BIS_PACK.lessons,...original],batchGroups:groups,original(){},...extra});
}
test('23 BIS et sommaire unique sans date statique ni répertoire indépendant',()=>{
 const dest=root();render(dest);
 assert.equal(T.GROUPS.flatMap(g=>T.studyIdsFor(g)).filter(x=>/^MBIS/.test(x)).length,23);
 assert.match(dest.innerHTML,/math-chapter-list/);
 assert.doesNotMatch(dest.innerHTML,/Dernier cours ENT|Nouveaux cours ENT|math-ent-home-directory|math-ent-import-mount/);
});
test('les cours ajoutés apparaissent et ouvrent leur fiche dans le bon chapitre',()=>{
 for(const g of groups){
  const dest=root();let opened;
  render(dest,{original:id=>opened=id});
  assert.equal(T.groupOfBatch(g),T.GROUPS[g.index]);
  dest.querySelectorAll('[data-math-group]').find(b=>+b.dataset.mathGroup===g.index).onclick();
  const link=dest.querySelectorAll('[data-math-batch]').find(b=>b.dataset.mathBatch===g.first.id);
  assert.ok(link);link.onclick();assert.equal(opened,g.first.id);
 }
});
test('les identifiants historiques, les textes et les cibles des PDF sont conservés',()=>{
 const dest=root();render(dest,{mountAttachments:id=>({pdfTarget:id}),renderBlock:b=>({block:b})});
 const row=T.studyRows('TIM_FACTORISATION_BIS').find(x=>x.id==='M26S1106');
 assert.equal(row.mathSupplement.id,'TIM_ENT_20261106');
 const host={children:[],append(x){this.children.push(x)}};
 T.appendEntRow(row,host,(tag,txt,parent)=>parent.append({tag,txt}));
 assert.ok(host.children.some(x=>x.pdfTarget==='M26S1106'));
 assert.ok(host.children.some(x=>x.block?.body==='Texte original'));
 assert.ok(T.unmatchedEntFor(T.GROUPS[7]).some(x=>x.id==='source-inconnue'));
});
test('les modules sont reliés sans modifier les règles de notation',()=>{
 const app=read('app.js');
 assert.match(app,/batchGroups:timEntGroups\(DATA\.lessons\.filter/);
 assert.match(app,/Administration des PDF de mathématiques/);
 assert.match(read('physique-chimie-inline-pdf.js'),/window\.__TIM_GUEST&&listedFile\?\.id&&window\.__TIM_BRIDGE\?\.attachments\?\.read/);
 const html=read('index.html');
 assert.match(html,/maths-parcours\.js\?[^"]*maths-rangement-20261208/);
});