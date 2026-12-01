import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const origin='http://127.0.0.1:4173',dir='artifacts/v169-full-gameplay';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const report={renderer:'SwiftShader software; not hardware FPS',errors:[],remote:[],failed:[],locations:[]};
const median=xs=>{const s=[...xs].sort((a,b)=>a-b);return (s[Math.floor((s.length-1)/2)]+s[Math.floor(s.length/2)])/2;};
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
 page.on('pageerror',e=>report.errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});
 page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))report.remote.push(r.url());});
 page.on('requestfailed',r=>report.failed.push(r.url()+' '+r.failure()?.errorText));
 const started=performance.now();
 await page.goto(origin+'/?performance=1&openingDisabled=1&chapter1QA=1&vestibuleQA=1&architectureQA=1',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>!!window.__PINEWOOD_V70_BRIDGE__,null,{timeout:230000,polling:500});
 await page.locator('#newBtn').click({timeout:120000});
 await page.waitForFunction(()=>window.__PINEWOOD_CH1_V137_QA__?.getState?.().chapter===1&&!!document.getElementById('chapterStartBtn')?.onclick&&!!window.__PINEWOOD_PERFORMANCE_V167_QA__,null,{timeout:540000,polling:500});
 report.bootMs=performance.now()-started;report.load=await page.evaluate(()=>window.__PINEWOOD_V164_RUNTIME_QA__);
 assert.equal(report.load.version,164);assert.equal(report.load.manifest.exterior.upgrade.version,165);assert.ok(report.load.manifest.interiors.parts>0&&report.load.manifest.atrium.overheadParts>0);assert.ok(report.load.loadStages.detachedAssembly);
 await page.evaluate(()=>document.getElementById('chapterStartBtn').click());
 async function sample(enabled){
  return page.evaluate(async enabled=>{
   const q=window.__PINEWOOD_PERFORMANCE_V167_QA__;q.setEnabledForTest(enabled);
   const xs=[];let prev=null;
   await new Promise(resolve=>{function f(now){if(prev!==null)xs.push(now-prev);prev=now;if(xs.length===7)resolve();else requestAnimationFrame(f);}requestAnimationFrame(f);});
   return {samples:xs.slice(2),state:q.getState(),camera:window.__PINEWOOD_V112_QA__.getState(),lights:window.__PINEWOOD_CH1_LIGHTS_V138_QA__.getState()};
  },enabled);
 }
 for(const [name,x,z] of [['vestibule',12.5,-32.75],['central',0,-96]]){
  await page.evaluate(([x,z])=>window.__PINEWOOD_V112_QA__.setPositionForTest(x,z),[x,z]);
  const baseline=await sample(false),optimized=await sample(true);
  const record={name,baseline,optimized,baselineMedianMs:median(baseline.samples),optimizedMedianMs:median(optimized.samples)};
  report.locations.push(record);await writeFile(dir+'/report.json',JSON.stringify(report,null,2));
  assert.ok(optimized.state.frames>0&&optimized.state.kept+optimized.state.padded===16);
  assert.ok(optimized.state.culledFixtures>0);
  assert.deepEqual(optimized.lights,baseline.lights,'actual source circuit state changed');
  assert.equal(optimized.camera.x,baseline.camera.x);assert.equal(optimized.camera.z,baseline.camera.z);
  // Geometry can already be outside the camera frustum. The lighting budget
  // can improve shader cost without reducing submitted draw count there.
  assert.ok(optimized.state.drawCalls<=baseline.state.drawCalls,'draw workload increased');
  assert.ok(optimized.state.triangles<=baseline.state.triangles,'triangle workload increased');
  assert.ok(record.optimizedMedianMs<=.8*record.baselineMedianMs,'matched frame interval did not improve by at least 20%');
  await page.screenshot({path:dir+'/'+name+'.png',timeout:180000,animations:'disabled'});
 }
 assert.ok(report.locations.some(r=>r.optimized.state.drawCalls<r.baseline.state.drawCalls),'no matched location reduced draw workload');
 const power=await page.evaluate(()=>{const q=window.__PINEWOOD_CH1_V137_QA__;return Array.from({length:3},()=>q.operateNextActualCircuitForTest().current);});
 assert.deepEqual(power,[1,2,3]);report.powered=await sample(true);assert.deepEqual(report.powered.lights.active,['A','B','C']);
 assert.equal(report.powered.state.kept+report.powered.state.padded,16);
 await page.screenshot({path:dir+'/central-powered.png',timeout:180000,animations:'disabled'});
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.remote,[]);assert.deepEqual(report.failed.filter(s=>!(/\/assets\/vendor\/runtime\/[a-f0-9]+\/furniture_shop_loop\.ogg net::ERR_ABORTED$/.test(s)&&s.startsWith(origin+'/'))),[]);
 console.log('V169_FULL_MATCHED '+JSON.stringify({load:report.load.loadStages,locations:report.locations.map(r=>({name:r.name,baselineMs:r.baselineMedianMs,optimizedMs:r.optimizedMedianMs,baselineDraws:r.baseline.state.drawCalls,optimizedDraws:r.optimized.state.drawCalls}))}));
}finally{await writeFile(dir+'/report.json',JSON.stringify(report,null,2));await browser.close();}
