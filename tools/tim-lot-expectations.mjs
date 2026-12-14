/* Empreintes du lot : jamais de texte, PDF, corrigé ni donnée de compte dans GitHub.
   Usage local : node tools/tim-lot-expectations.mjs PACK.json MANIFESTE.json > audit.json
   Les JSON d'origine doivent rester dans le dossier privé. */
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
export const hash=v=>createHash('sha256').update(String(v)).digest('hex');
const stable=v=>JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
const str=x=>String(x??'');
const fields=(x,keys)=>Object.fromEntries(keys.map(k=>[k,x?.[k]??null]));
// Comparer uniquement les champs pédagogiques communs, jamais les clés de correction.
const hidden=/^(right|also|why|expected|answer|answers|answerkeys?|solution|solutions|correction|corrections|explanation|rubric|email|uid|userid|studentid|token|attachment|attachments|downloadurl|correct|iscorrect|correctanswer|correctindex|feedback|accepted|parts|answerparts)$/i;
const scrub=v=>Array.isArray(v)?v.map(scrub):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k])=>!hidden.test(k)).map(([k,x])=>[k,scrub(x)])):v;
export const lessonFingerprint=l=>hash(stable(scrub(fields(l,['title','subject','chapter','date','kind','entId','blocks','help']))));
export const exerciseFingerprint=e=>hash(stable({
 ...fields(e,['title','subject','kind','category','period','homeworkDue']),
 questions:(e.questions||[]).map(q=>scrub(fields(q,['q','type','options','subject','fr','translationFr','diagramSvg','diagramAlt'])))
}));
export const homeworkFingerprint=h=>hash(stable([str(h.entId||h.id),str(h.subject),str(h.due),str(h.title),str(h.content).slice(0,2500)]));
export function makeExpected(pack,manifest){
 if(manifest?.schema!=='tim-ent-batch-v1'||![pack?.lessons,pack?.exercises,manifest?.homework,manifest?.documents].every(Array.isArray))throw Error('Lot ENT invalide');
 const lessons=pack.lessons.map(l=>({id:hash(l.replacesId||l.id),revision:l.replacesId?hash(l.id):null,content:lessonFingerprint(l)}));
 const exercises=pack.exercises.map(e=>({id:hash(e.id),content:exerciseFingerprint(e),count:e.questions.length}));
 const homework=manifest.homework.map(h=>({id:hash(h.entId),content:homeworkFingerprint(h)}));
 const documents=manifest.documents.map(d=>({target:hash(d.targetId),sha256:d.sha256.toLowerCase(),size:d.size,mime:d.mime,guest:d.mime==='application/pdf'&&d.guestVisible!==false&&d.targetId!=='L05'}));
 return {schema:'tim-lot-audit-v1',lessons,exercises,homework,documents};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [pack,manifest]=process.argv.slice(2);
 if(!pack||!manifest)throw Error('Indiquer PACK_PEDAGOGIQUE.json et MANIFESTE_LOT_TIM.json privés');
 process.stdout.write(JSON.stringify(makeExpected(JSON.parse(readFileSync(pack,'utf8')),JSON.parse(readFileSync(manifest,'utf8'))),null,2)+'\n');
}
