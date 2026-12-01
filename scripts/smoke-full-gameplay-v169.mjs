import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const target=process.env.PINEWOOD_GAMEPLAY_TARGET||'vestibule';
assert.ok(['vestibule','central','powered'].includes(target));
const origin='http://127.0.0.1:4173',dir='artifacts/v169-full-'+target;await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const report={renderer:'SwiftShader software; not hardware FPS',target,viewport:target==='vestibule'?{width:640,height:400}:{width:1024,height:640},errors:[],remote:[],failed:[],locations:[]};
async function checkpoint(stage,data){report.lastStage=stage;console.log('V169_CHECKPOINT '+target+' '+stage+' '+JSON.stringify(data));await writeFile(dir+'/report.json',JSON.stringify(report,null,2));}
const median=xs=>{const s=[...xs].sort((a,b)=>a-b);return (s[Math.floor((s.length-1)/2)]+s[Math.floor(s.length/2)])/2;};
try{
 const page=await browser.newPage({viewport:report.viewport,deviceScaleFactor:1});
 page.on('pageerror',e=>report.errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());if(m.text().startsWith('V169_FRAME '))console.log(m.text());});
 page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))report.remote.push(r.url());});
 page.on('requestfailed',r=>report.failed.push(r.url()+' '+r.failure()?.errorText));
 const started=performance.now();
 await page.goto(origin+'/?performance=1&openingDisabled=1&chapter1QA=1&vestibuleQA=1&architectureQA=1',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>!!window.__PINEWOOD_V70_BRIDGE__,null,{timeout:230000,polling:500});
 await page.locator('#newBtn').click({timeout:120000});
 await page.waitForFunction(()=>window.__PINEWOOD_CH1_V137_QA__?.getState?.().chapter===1&&!!document.getElementById('chapterStartBtn')?.onclick&&!!window.__PINEWOOD_PERFORMANCE_V167_QA__,null,{timeout:540000,polling:500});
 report.bootMs=performance.now()-started;report.load=await page.evaluate(()=>window.__PINEWOOD_V164_RUNTIME_QA__);
 assert.equal(report.load.version,164);assert.equal(report.load.manifest.exterior.upgrade.version,165);assert.ok(report.load.manifest.interiors.parts>0&&report.load.manifest.atrium.overheadParts>0);assert.ok(report.load.loadStages.detachedAssembly);
 await checkpoint('scene-ready',{bootMs:report.bootMs,loadMs:report.load.loadMs,architecture:report.load.version,exterior:report.load.manifest.exterior.upgrade.version,meshes:report.load.meshes,loadStages:report.load.loadStages});
 await page.evaluate(()=>document.getElementById('chapterStartBtn').click());
 async function sample(enabled){
  await checkpoint('sampling-start',{enabled});
  return page.evaluate(async ({enabled,count})=>{
   const q=window.__PINEWOOD_PERFORMANCE_V167_QA__;q.setEnabledForTest(enabled);
   const xs=[];let prev=null;
   await new Promise(resolve=>{function f(now){if(prev!==null){xs.push(now-prev);console.log('V169_FRAME '+JSON.stringify({enabled,interval:xs.length,ms:now-prev}));}prev=now;if(xs.length===count+1)resolve();else requestAnimationFrame(f);}requestAnimationFrame(f);});
   return {samples:xs.slice(1),state:q.getState(),camera:window.__PINEWOOD_V112_QA__.getState(),lights:window.__PINEWOOD_CH1_LIGHTS_V138_QA__.getState()};
  },{enabled,count:target==='vestibule'?2:3});
 }
 const [x,z]=target==='vestibule'?[12.5,-32.75]:[0,-96];
 await page.evaluate(([x,z])=>window.__PINEWOOD_V112_QA__.setPositionForTest(x,z),[x,z]);
 if(target==='powered'){
  const power=await page.evaluate(()=>{const q=window.__PINEWOOD_CH1_V137_QA__;return Array.from({length:3},()=>q.operateNextActualCircuitForTest().current);});
  assert.deepEqual(power,[1,2,3]);await checkpoint('breakers-operated',power);
 }
 const optimized=await sample(true);
 report.optimized=optimized;
 await checkpoint('optimized',{medianMs:median(optimized.samples),state:optimized.state,active:optimized.lights.active,camera:optimized.camera});
 assert.ok(optimized.state.frames>0&&optimized.state.kept+optimized.state.padded===16);
 assert.ok(optimized.state.culledFixtures>0);
 assert.equal(optimized.lights.architectureVersion,164);
 assert.deepEqual(optimized.lights.active,target==='powered'?['A','B','C']:[]);
 if(target!=='vestibule'){
  await page.screenshot({path:dir+'/'+target+'.png',timeout:90000,animations:'disabled'});
  await checkpoint('optimized-capture',{ok:true});
 }
 if(target!=='powered'){
  const baseline=await sample(false);report.baseline=baseline;
  const record={name:target,baseline,optimized,baselineMedianMs:median(baseline.samples),optimizedMedianMs:median(optimized.samples)};
  report.locations.push(record);
  await checkpoint('matched',{baselineMedianMs:record.baselineMedianMs,optimizedMedianMs:record.optimizedMedianMs,baselineDraws:baseline.state.drawCalls,optimizedDraws:optimized.state.drawCalls,baselineTriangles:baseline.state.triangles,optimizedTriangles:optimized.state.triangles});
  assert.deepEqual(optimized.lights,baseline.lights,'actual source circuit state changed');
  assert.equal(optimized.camera.x,baseline.camera.x);assert.equal(optimized.camera.z,baseline.camera.z);
  assert.ok(optimized.state.drawCalls<=baseline.state.drawCalls,'draw workload increased');
  assert.ok(optimized.state.triangles<=baseline.state.triangles,'triangle workload increased');
  assert.ok(record.optimizedMedianMs<=.8*record.baselineMedianMs,'matched frame interval did not improve by at least 20%');
  if(target==='vestibule')assert.ok(optimized.state.drawCalls<baseline.state.drawCalls,'vestibule draw workload did not fall');
  await page.evaluate(()=>window.__PINEWOOD_PERFORMANCE_V167_QA__.setEnabledForTest(true));
  if(target==='vestibule'){
   await page.screenshot({path:dir+'/'+target+'.png',timeout:90000,animations:'disabled'});
   await checkpoint('optimized-capture',{ok:true});
  }
 }
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.remote,[]);assert.deepEqual(report.failed.filter(s=>!(/\/assets\/vendor\/runtime\/[a-f0-9]+\/furniture_shop_loop\.ogg net::ERR_ABORTED$/.test(s)&&s.startsWith(origin+'/'))),[]);
 await checkpoint('passed',{target,optimizedMedianMs:median(optimized.samples),baselineMedianMs:report.baseline?median(report.baseline.samples):null,draws:optimized.state.drawCalls});
}finally{await writeFile(dir+'/report.json',JSON.stringify(report,null,2));await browser.close();}
