import {chromium} from 'playwright';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const dir='review/attendant-v208/assets',sources=JSON.parse(await readFile('review/attendant-v208/sources.json','utf8'));
await mkdir(dir,{recursive:true});const browser=await chromium.launch({headless:true}),out=[],failures=[];
const sha=b=>createHash('sha256').update(b).digest('hex');
try{
 for(const s of sources){
  const page=await browser.newPage();const requests=[];
  page.on('request',r=>requests.push(r.url()));
  try{
   const resp=await page.goto(s.page,{waitUntil:'domcontentloaded',timeout:60000});assert.ok(resp?.ok(),'source page HTTP '+resp?.status());
   const html=(await page.content()).replaceAll('&amp;','&').replaceAll('\\/','/').replaceAll('\\u002F','/');
   assert.ok(/creativecommons\.org\/publicdomain\/zero\/1\.0/i.test(html)||/Creative Commons\s*(?:0|Zero)|CC0/i.test(await page.locator('body').innerText()),'CC0 source license not verified');
   const matches=html.match(/(?:https?:)?\/\/(?:cdn|www)\.freesound\.org\/previews\/[0-9]+\/[0-9]+_[a-zA-Z0-9_-]+\.(?:mp3|ogg)/g)||[];
   const exact=u=>new RegExp('/previews/\\d+/'+s.id+'_\\d+-(?:hq|lq)\\.(?:mp3|ogg)(?:$|\\?)').test(u);
   let candidates=matches.filter(exact);
   if(!candidates.length){
    const play=page.locator('button[aria-label*="Play" i],button[title*="Play" i],.play-button,.play-sound').first();
    if(await play.count())await play.click({timeout:5000}).catch(()=>{});
    await page.waitForTimeout(1500);
    candidates=requests.filter(exact);
   }
   const url=(candidates.find(u=>/-hq\./.test(u))||candidates[0])?.replace(/^\/\//,'https://');assert.ok(url,'public preview URL not exposed');
   const media=await page.request.get(url,{timeout:60000});assert.ok(media.ok(),'preview HTTP '+media.status());
   const bytes=await media.body();assert.ok(bytes.length>1000&&bytes.length<25000000,'preview size');
   const ext=url.includes('.ogg')?'ogg':'mp3',raw=s.id+'.'+ext;await writeFile(dir+'/'+raw,bytes);
   const processed=s.id+'-processed.ogg';
   const filter=s.kind==='step'?'highpass=f=28,lowpass=f=220:p=2,bass=g=3:f=95:w=1,alimiter=limit=0.79:level=false':'highpass=f=65,lowpass=f=1250:p=2,acrusher=bits=6:mode=lin:aa=1:samples=5:mix=0.72,lowpass=f=2100:p=2,alimiter=limit=0.79:level=false';
   execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',dir+'/'+raw,'-vn','-ac','1','-ar','48000','-af',filter+',loudnorm=I=-22:TP=-2:LRA=9','-ar','48000','-c:a','libvorbis','-q:a','5',dir+'/'+processed]);
   const p=await readFile(dir+'/'+processed);assert.ok(p.length>1000);
   const duration=Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',dir+'/'+processed],{encoding:'utf8'}));assert.ok(duration>.04&&Number.isFinite(duration));
   out.push({...s,license:'CC0 1.0',sourceQuality:'public preview, not full-resolution download',url,raw,sha256:sha(bytes),processed,processedSha256:sha(p),duration,filter});console.log('V208_ACQUIRED '+JSON.stringify(out.at(-1)));
  }catch(e){failures.push({id:s.id,error:String(e)});console.log('V208_BLOCKED '+s.id+' '+e);}
  finally{await page.close();}
 }
}finally{await browser.close();}
assert.ok(out.some(x=>x.kind==='step'),'selected footsteps unavailable');
assert.ok(out.some(x=>x.kind==='scream')&&out.some(x=>x.kind==='grunt'),'insufficient vocal source assets');
const step=out.find(x=>x.kind==='step');
execFileSync('python3',['scripts/split-attendant-thuds-v208.py',dir+'/'+step.processed,dir]);
const steps=[];for(const file of ['step-a.ogg','step-b.ogg']){const b=await readFile(dir+'/'+file);steps.push({file,sha256:sha(b),bytes:b.length});}
await writeFile(dir+'/manifest.json',JSON.stringify({sources:out,steps,failures},null,2)+'\n');
console.log('V208_MANIFEST '+JSON.stringify({sources:out.length,failures,steps}));
