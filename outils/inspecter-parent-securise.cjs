'use strict';
// Isolated read-only diagnostic. No production changes, no plaintext results.
const {chromium}=require('playwright');
const crypto=require('node:crypto');
const fs=require('node:fs');
const publicKey="-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAsc9Uom2yO4nTgYQXpxbq\nGiJu93Xx49OBEGe6fjfXwnnkm5caBDBg+lJWF370v7oQfW4IycMLiU6pk/IZIti4\nWDz5bHFS2bxhorigIc+vg+g/mzfdLjPfa319URDo/8WiNyquhVIyXdghoyg5YDu9\nBQVA5VD02pOYnU3c0JndSyGIBr3xRw5tllrqywlR8radHdPx0zf+IqlQmjOuuhWS\nyiDlHJYjiqnhiPkTKCdANnjKH03mUO+qx2GGD811d/wRVp4fyJDwisTzpD6nZ3T9\nonXBrncRLBsJfxQkYmt7AwVisFo07E4yqxqpX+Um2Pscpm4UKiyI7Cbd8SBrN11D\nGQIDAQAB\n-----END PUBLIC KEY-----";
function seal(value){
 const key=crypto.randomBytes(32),iv=crypto.randomBytes(12);
 const cipher=crypto.createCipheriv('aes-256-gcm',key,iv);
 const encrypted=Buffer.concat([cipher.update(JSON.stringify(value),'utf8'),cipher.final()]);
 return JSON.stringify({key:crypto.publicEncrypt({key:publicKey,oaepHash:'sha256',padding:crypto.constants.RSA_PKCS1_OAEP_PADDING},key).toString('base64'),iv:iv.toString('base64'),tag:cipher.getAuthTag().toString('base64'),data:encrypted.toString('base64')});
}
(async()=>{
 let browser;let result={checkedAt:new Date().toISOString(),ok:false,stage:'start'};
 try{
  if(!process.env.TIM_PARENT_EMAIL||!process.env.TIM_PARENT_PASSWORD)throw Error('missing-config');
  browser=await chromium.launch({headless:true});
  const page=await browser.newPage({locale:'fr-FR'});
  result.stage='open';
  await page.goto(process.env.TIM_SITE_URL||'https://classeur-tim-v16.pages.dev/',{waitUntil:'domcontentloaded',timeout:45000});
  result.stage='authenticate';
  await page.locator('#parent-enter').click({timeout:15000});
  await page.locator('#login-email').fill(process.env.TIM_PARENT_EMAIL);
  await page.locator('#login-password').fill(process.env.TIM_PARENT_PASSWORD);
  await page.locator('#login-button').click();
  await page.locator('body.ready').waitFor({timeout:50000});
  if(!(await page.evaluate(()=>window.__TIM_PARENT===true)))throw Error('not-parent');
  result.stage='read';
  await page.waitForFunction(()=>typeof window.__TIM_BRIDGE?.parentReport==='function',null,{timeout:25000});
  const report=await page.evaluate(async()=>{
    const r=await window.__TIM_BRIDGE.parentReport();
    if(!Array.isArray(r?.attempts))return {valid:false};
    const parse=v=>{if(typeof v==='number')return v<1e12?v*1000:v;if(v&&typeof v==='object'&&typeof v.seconds==='number')return v.seconds*1000;return Date.parse(v)||0;};
    const attempts=r.attempts.map(a=>({id:a.id,title:a.title,score:a.score,total:a.total,submittedAt:a.submittedAt,xp:a.xp,needsReview:a.needsReview,ts:parse(a.submittedAt)})).sort((a,b)=>b.ts-a.ts);
    return {valid:true,attemptCount:attempts.length,pendingCorrections:r.pendingCorrections,latest:attempts.slice(0,20)};
  });
  result={...result,ok:report.valid,report,stage:'complete'};
 }catch(e){result.error=String(e?.message||e).slice(0,250);}
 finally{if(browser)await browser.close();}
 const encrypted=seal(result);
 fs.mkdirSync('browser-parent-results',{recursive:true});
 fs.writeFileSync('browser-parent-results/readonly.encrypted.json',encrypted);
 console.log('READONLY_ENCRYPTED '+Buffer.from(encrypted).toString('base64'));
 if(!result.ok)process.exitCode=1;
})().catch(()=>{console.error('READONLY_DIAGNOSTIC_FAILED');process.exitCode=1;});
