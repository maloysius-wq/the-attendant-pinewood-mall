/** Matched desktop comparison of untouched V163 and V164 on one runner.
 * Existing actual Chapter 1 QA only: no WASD, no private Builder state.
 */
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import os from 'node:os';
const median=xs=>{const s=[...xs].sort((a,b)=>a-b),i=Math.floor(s.length/2);return s.length%2?s[i]:(s[i-1]+s[i])/2};
const stats=xs=>({median:median(xs),min:Math.min(...xs),max:Math.max(...xs),samples:xs});
const dir='artifacts/v164-matched-performance';
const baselineRef='8bc93f980f9fd1bb48f939674c496a93eb27f877';
const candidateRef=process.env.PINEWOOD_CANDIDATE_SHA;
assert.match(candidateRef||'',/^[a-f0-9]{40}$/);
assert.notEqual(candidateRef,baselineRef);
const budget=1.35;
await mkdir(dir,{recursive:true});
const {chromium}=await import('playwright');
const opts={headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']};
const result={baselineRef,candidateRef,budget,renderer:'Chromium SwiftShader (not hardware GPU FPS)',host:{cpu:os.cpus()[0]?.model,logicalCpus:os.cpus().length,memory:os.totalmem(),platform:os.platform(),release:os.release()},runs:{}};
async function persist(){await writeFile(dir+'/matched.json',JSON.stringify(result,null,2));}
async function run(candidate){
 const label=candidate?'V164':'V163',origin='http://127.0.0.1:'+(candidate?4173:4174);
 const browser=await chromium.launch(opts);
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
 const errors=[],remote=[],failed=[];const run={label,errors,remote,failed,states:{}};
 result.runs[label]=run;await persist();
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))remote.push(r.url());});
 page.on('requestfailed',r=>failed.push(r.url()+' '+r.failure()?.errorText));
 try{
  const start=performance.now();
  await page.goto(origin+'/?openingDisabled=1&chapter1QA=1&vestibuleQA=1&architectureQA=1'+(candidate?'&architectureV164=1':''),{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>!!window.__PINEWOOD_V70_BRIDGE__,null,{timeout:230000,polling:500});
  await page.locator('#newBtn').click({timeout:120000});
  await page.waitForFunction(()=>window.__PINEWOOD_CH1_V137_QA__?.getState?.().chapter===1&&!!window.__PINEWOOD_CH1_LIGHTS_V138_QA__&&!!window.__PINEWOOD_V112_QA__&&!!document.getElementById('chapterStartBtn')?.onclick,null,{timeout:540000,polling:500});
  await page.evaluate(()=>document.getElementById('chapterStartBtn').click());
  run.bootMs=performance.now()-start;
  const getState=()=>page.evaluate(()=>({camera:window.__PINEWOOD_V112_QA__.getState(),lighting:window.__PINEWOOD_CH1_LIGHTS_V138_QA__.getState(),scene:window.__PINEWOOD_V164_RUNTIME_QA__||null}));
  async function capture(name,expected){
   await page.evaluate(()=>window.__PINEWOOD_V112_QA__.setPositionForTest(0,-96));
   const before=await getState();
   assert.deepEqual(before.lighting.active,expected);
   assert.equal(before.lighting.architectureVersion??null,candidate?164:null);
   assert.ok(Math.abs(before.camera.x)<.01&&Math.abs(before.camera.z+96)<.01);
   if(candidate)assert.equal(before.scene?.version,164);
   const samples=await page.evaluate(()=>new Promise(resolve=>{
    const xs=[];let previous=null;
    function frame(now){if(previous!==null)xs.push(now-previous);previous=now;
     if(xs.length===12)resolve(xs.slice(4));else requestAnimationFrame(frame);}
    requestAnimationFrame(frame);
   }));
   assert.equal(samples.length,8);assert.ok(samples.every(x=>Number.isFinite(x)&&x>0));
   const after=await getState();
   assert.deepEqual(after.lighting.active,expected);
   assert.ok(Math.abs(after.camera.x-before.camera.x)<.01&&Math.abs(after.camera.z-before.camera.z)<.01);
   if(candidate)assert.ok(after.scene?.renderLightBudget?.frames>0&&after.scene.renderLightBudget.kept<after.scene.renderLightBudget.total);
   run.states[name]={before,after,intervalMs:stats(samples)};
   await persist();
   await page.screenshot({path:dir+'/'+label+'-'+name+'.png',timeout:240000,animations:'disabled'});
  }
  await capture('unpowered',[]);
  run.breakers=await page.evaluate(()=>{const qa=window.__PINEWOOD_CH1_V137_QA__,lights=window.__PINEWOOD_CH1_LIGHTS_V138_QA__;return Array.from({length:3},()=>({breaker:qa.operateNextActualCircuitForTest(),lighting:lights.getState()}));});
  assert.deepEqual(run.breakers.map(x=>x.breaker.current),[1,2,3]);
  assert.deepEqual(run.breakers.at(-1).lighting.active,['A','B','C']);
  await capture('powered',['A','B','C']);
  const genuineFailures=failed.filter(s=>!(s.startsWith(origin+'/assets/vendor/runtime/')&&/\/[a-f0-9]+\/furniture_shop_loop\.ogg net::ERR_ABORTED$/.test(s)));
  assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);assert.deepEqual(genuineFailures,[]);
  run.passed=true;await persist();
 }catch(e){run.error=String(e);await persist();throw e;}finally{await browser.close();}
}
await run(false);await run(true);
result.comparison={};
for(const state of ['unpowered','powered']){
 const a=result.runs.V163.states[state],b=result.runs.V164.states[state];
 for(const key of ['x','y','z','yaw','pitch'])assert.ok(Math.abs(a.before.camera[key]-b.before.camera[key])<.01,'unmatched '+state+' camera '+key);
 const ratio=b.intervalMs.median/a.intervalMs.median;
 result.comparison[state]={baselineMedianMs:a.intervalMs.median,candidateMedianMs:b.intervalMs.median,ratio,withinTarget:ratio<=budget};
}
result.withinTarget=Object.values(result.comparison).every(x=>x.withinTarget);
await persist();
console.log('V164_MATCHED_PERFORMANCE '+JSON.stringify(result.comparison));
assert.ok(result.withinTarget,'Matched desktop relative median frame interval exceeds provisional 1.35x target; inspect artifact, not a hardware FPS claim');
