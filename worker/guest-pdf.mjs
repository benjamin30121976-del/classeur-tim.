import {ApiFault} from './auth.mjs';

const mime='application/pdf';
const maxBytes=4*1024*1024;
const maxChunks=Math.ceil(maxBytes/(300*1024));
const targetId=/^[A-Za-z][A-Za-z0-9_-]{1,35}$/;
const attachmentId=/^[A-Za-z0-9]{20}$/;

// La leçon L05 conserve la copie manuscrite de l’élève et ses corrections.
function available(item){
 return item?.guestVisible!==false&&item?.ready===true&&item.mime===mime&&
  ['lesson','exercise'].includes(item.targetKind)&&typeof item.targetId==='string'&&targetId.test(item.targetId)&&
  !(item.targetKind==='lesson'&&item.targetId==='L05')&&
  Number.isInteger(item.size)&&item.size>0&&item.size<=maxBytes&&
  Number.isInteger(item.chunkCount)&&item.chunkCount>0&&item.chunkCount<=maxChunks&&
  typeof item.sha256==='string'&&/^[a-f0-9]{64}$/.test(item.sha256);
}
export async function listGuestPdfs(db,{kind,id}={}){
 if(!['lesson','exercise'].includes(kind)||typeof id!=='string'||!targetId.test(id))throw new ApiFault(400,'invalid-target');
 const files=await db.listEqual('attachments','targetId',id);
 return files.filter(file=>attachmentId.test(file.id)&&file.data.targetKind===kind&&available(file.data))
  .map(({id,data:{title,fileName,size,sha256}})=>({id,title,fileName,size,sha256,mime}));
}
export async function readGuestPdf(db,{id}={}){
 if(typeof id!=='string'||!attachmentId.test(id))throw new ApiFault(400,'invalid-document');
 const meta=await db.get('attachments/'+id);
 if(!available(meta))throw new ApiFault(404,'document-not-found');
 const bytes=new Uint8Array(meta.size);
 let offset=0;
 for(let index=0;index<meta.chunkCount;index++){
  const chunk=await db.get('attachment_chunks/'+id+'_'+index);
  if(chunk?.attachmentId!==id||chunk.index!==index||typeof chunk.bytes!=='string')throw new ApiFault(502,'incomplete-document');
  const part=Uint8Array.from(atob(chunk.bytes),byte=>byte.charCodeAt(0));
  if(offset+part.length>bytes.length)throw new ApiFault(502,'invalid-document');
  bytes.set(part,offset);
  offset+=part.length;
 }
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
 const hash=Array.from(digest,x=>x.toString(16).padStart(2,'0')).join('');
 if(offset!==bytes.length||hash!==meta.sha256||new TextDecoder().decode(bytes.subarray(0,5))!=='%PDF-')
  throw new ApiFault(502,'invalid-document');
 return new Response(bytes,{headers:{'Content-Type':mime,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}
