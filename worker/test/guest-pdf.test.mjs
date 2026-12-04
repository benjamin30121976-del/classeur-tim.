import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {listGuestPdfs,readGuestPdf} from '../guest-pdf.mjs';
import {fromValue} from '../firestore.mjs';

const id='abcdefghijklmnopqrst';
const privateId='bcdefghijklmnopqrstu';
const bytes=Buffer.from('%PDF-1.4\n%%EOF');
const meta={
 title:'Document pédagogique',fileName:'document.pdf',size:bytes.length,mime:'application/pdf',
 targetKind:'lesson',targetId:'L01',chunkCount:1,
 sha256:createHash('sha256').update(bytes).digest('hex'),
 ready:true,ownerUid:'private'
};
const records={
 ['attachments/'+id]:meta,
 ['attachments/'+privateId]:{...meta,guestVisible:false},
 ['attachment_chunks/'+id+'_0']:{attachmentId:id,index:0,bytes:fromValue({bytesValue:bytes.toString('base64')})}
};
const db={
 async get(path){return records[path];},
 async listEqual(collection,field,value){
  assert.deepEqual([collection,field,value],['attachments','targetId','L01']);
  return [{id,data:meta},{id:privateId,data:records['attachments/'+privateId]}];
 }
};
test('Guest can read a legacy PDF without a visibility flag and sees only public metadata',async()=>{
 const [file,...rest]=await listGuestPdfs(db,{kind:'lesson',id:'L01'});
 assert.deepEqual(rest,[]);
 assert.deepEqual(file,{id,title:meta.title,fileName:meta.fileName,size:meta.size,sha256:meta.sha256,mime:meta.mime});
 const response=await readGuestPdf(db,{id});
 assert.equal(response.headers.get('Content-Type'),'application/pdf');
 assert.deepEqual(Buffer.from(await response.arrayBuffer()),bytes);
});
test('Guest cannot download excluded PDFs even with the identifier',async()=>{
 await assert.rejects(readGuestPdf(db,{id:privateId}),{status:404});
});
test('Guest cannot download corrupted PDF chunks',async()=>{
 const corrupted={get:async path=>path.startsWith('attachment_chunks/')
  ?{attachmentId:id,index:0,bytes:Buffer.from('%PDF-1.7\n%%EOF').toString('base64')}:meta};
 await assert.rejects(readGuestPdf(corrupted,{id}),{status:502});
});

test('Guest cannot download a PDF from the personal-copy lesson',async()=>{
 const personal={get:async()=>({...meta,targetId:'L05'})};
 await assert.rejects(readGuestPdf(personal,{id}),{status:404});
});
