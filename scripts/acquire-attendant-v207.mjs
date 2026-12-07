import {chromium} from 'playwright';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {unzipSync} from '../vendor/three/examples/jsm/libs/fflate.module.js';
const dir='review/attendant-v207/assets',sources=JSON.parse(await readFile('review/attendant-v207/sources.json','utf8'));
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true}),accepted=[],failures=[];
const hash=b=>createHash('sha256').update(b).digest('hex');
async function itch(page,s){
 await page.goto(s.page+'/purchase',{waitUntil:'domcontentloaded',timeout:60000});
 await page.getByText('No thanks, just take me to the downloads',{exact:false}).click({timeout:30000});
 const file=page.getByText(s.download,{exact:false}).first();
 await file.waitFor({timeout:30000});
 // Scope the download to its own row; never accept a different source file.
 const row=file.locator('xpath=ancestor::*[contains(@class,"upload")][1]');
 let link=row.getByRole('link',{name:'Download',exact:true}).or(row.getByRole('button',{name:'Download',exact:true})).first();
 if(!await link.count()){
  const all=page.getByRole('link',{name:'Download',exact:true}).or(page.getByRole('button',{name:'Download',exact:true}));
  link=all.nth(s.id==='zombie'?1:0);
 }
 const [d]=await Promise.all([page.waitForEvent('download',{timeout:60000}),link.click()]);
 assert.equal(d.suggestedFilename().toLowerCase(),s.download.toLowerCase());return readFile(await d.path());
}
try{
 for(const s of sources){
  const page=await browser.newPage({acceptDownloads:true});
  try{
   await page.goto(s.page,{waitUntil:'domcontentloaded',timeout:60000});
   const body=await page.locator('body').innerText();assert.match(body,/CC0|Creative Commons Zero/i,'creator license absent');
   let bytes;if(s.direct){const r=await fetch(s.direct,{signal:AbortSignal.timeout(60000)});assert.ok(r.ok,'HTTP '+r.status);bytes=Buffer.from(await r.arrayBuffer());}else bytes=await itch(page,s);
   assert.ok(bytes.length>10000&&bytes.length<30000000,'unexpected file size');
   const file=s.id+'.'+s.format;
   let members=[];
   if(s.format==='zip'){
    assert.equal(bytes.subarray(0,2).toString(),'PK');const entries=unzipSync(new Uint8Array(bytes));
    const valid=Object.keys(entries).filter(k=>!k.startsWith('__MACOSX/')&&!k.split('/').includes('..')&&!k.startsWith('/'));
    const glb=valid.filter(k=>/\.glb$/i.test(k));members=glb.length?glb:valid.filter(k=>/\.fbx$/i.test(k));assert.ok(members.length>0,'no browser-compatible model');
    if(s.id==='scissorman')members=members.slice(0,1);
    if(s.id==='nightmare')members=members.slice(0,12);
   }else assert.equal(bytes.subarray(0,4).toString(),'glTF');
   await writeFile(dir+'/'+file,bytes);
   accepted.push({...s,file,sha256:hash(bytes),bytes:bytes.length,members});
   console.log('V207_ACQUIRED '+JSON.stringify(accepted.at(-1)));
  }catch(e){failures.push({id:s.id,error:String(e)});console.log('V207_ACQUISITION_BLOCKED '+s.id+' '+e);}
  finally{await page.close();}
 }
}finally{await browser.close();}
await writeFile(dir+'/manifest.json',JSON.stringify({sources:accepted,failures},null,2)+'\n');
assert.ok(accepted.length>=2,'need at least two independently sourced archives');
