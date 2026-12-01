import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const target=process.env.PINEWOOD_GAMEPLAY_TARGET||'vestibule';
assert.ok(['vestibule','central','powered'].includes(target));
const origin='http://127.0.0.1:4173',dir='artifacts/v171-transition-'+target;await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const report={renderer:'SwiftShader software; not hardware FPS',target,viewport:{width:1024,height:640},errors:[],elevatorWarnings:[],remote:[],failed:[],locations:[]};
async function checkpoint(stage,data){report.lastStage=stage;console.log('V171_CHECKPOINT '+target+' '+stage+' '+JSON.stringify(data));await writeFile(dir+'/report.json',JSON.stringify(report,null,2));}
const median=xs=>{const s=[...xs].sort((a,b)=>a-b);return (s[Math.floor((s.length-1)/2)]+s[Math.floor(s.length/2)])/2;};
try{
 const page=await browser.newPage({viewport:report.viewport,deviceScaleFactor:1});
 page.on('pageerror',e=>report.errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());if(m.text().includes('CC0 elevator piece elevatorFloor'))report.elevatorWarnings.push(m.text());if(m.text().startsWith('V171_FRAME '))console.log(m.text());});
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
 const spawn=await page.evaluate(()=>window.__PINEWOOD_V112_QA__.getState());
 assert.ok(Math.abs(spawn.x-12.5)<.01&&Math.abs(spawn.z+32.75)<.01,'natural shift spawn changed');
 await page.locator('#chapterStartBtn').click({timeout:90000});
 await checkpoint('begin-shift',{spawn});
 await page.waitForFunction(()=>window.__PINEWOOD_V112_QA__.getElevatorPiecesForTest().length===2,null,{timeout:90000,polling:500});
 report.elevatorPieces=await page.evaluate(()=>window.__PINEWOOD_V112_QA__.getElevatorPiecesForTest());
 assert.ok(report.elevatorPieces.every(p=>p.meshes>0&&p.scale.every(v=>Number.isFinite(v)&&v>0)));
 assert.ok(Math.abs(report.elevatorPieces[0].center[1]-report.elevatorPieces[1].center[1])>2);
 await checkpoint('elevator-source-floor-and-ceiling',report.elevatorPieces);
 async function sample(){
  const enabled=true;
  await checkpoint('sampling-start',{enabled});
  return page.evaluate(async ({enabled,count})=>{
   const q=window.__PINEWOOD_PERFORMANCE_V167_QA__;q.setEnabledForTest(enabled);
   const xs=[];let prev=null;
   await new Promise(resolve=>{function f(now){if(prev!==null){xs.push(now-prev);console.log('V171_FRAME '+JSON.stringify({enabled,interval:xs.length,ms:now-prev}));}prev=now;if(xs.length===count+1)resolve();else requestAnimationFrame(f);}requestAnimationFrame(f);});
   return {samples:xs.slice(1),state:q.getState(),camera:window.__PINEWOOD_V112_QA__.getState(),lights:window.__PINEWOOD_CH1_LIGHTS_V138_QA__.getState()};
  },{enabled,count:4});
 }
 const [x,z]=target==='vestibule'?[12.5,-32.75]:[0,-96];
 if(target!=='vestibule')await page.evaluate(([x,z])=>window.__PINEWOOD_V112_QA__.setPositionForTest(x,z),[x,z]);
 if(target==='powered'){
  const power=await page.evaluate(()=>{const q=window.__PINEWOOD_CH1_V137_QA__;return Array.from({length:3},()=>q.operateNextActualCircuitForTest().current);});
  assert.deepEqual(power,[1,2,3]);await checkpoint('breakers-operated',power);
 }
 const optimized=await sample();
 report.optimized=optimized;
 await checkpoint('optimized',{medianMs:median(optimized.samples),state:optimized.state,active:optimized.lights.active,camera:optimized.camera});
 assert.ok(optimized.state.frames>0&&optimized.state.kept+optimized.state.padded===16);
 assert.ok(optimized.state.culledFixtures>0||optimized.state.roomVisibility?.culled>0);
 assert.equal(optimized.lights.architectureVersion,164);
 assert.deepEqual(optimized.lights.active,target==='powered'?['A','B','C']:[]);
 // Verify the actual shipped configuration; do not switch to a known
 // unusable software-renderer baseline as a publication prerequisite.
 assert.ok(optimized.state.enabled);
 assert.ok(optimized.samples.length>=2&&optimized.samples.every(x=>Number.isFinite(x)&&x>0));
 assert.ok(Math.abs(optimized.camera.x-x)<.01&&Math.abs(optimized.camera.z-z)<.01);
 assert.ok(optimized.state.drawCalls>0&&optimized.state.triangles>0);
 if(target==='vestibule'){
  assert.ok(optimized.camera.door.closed&&optimized.camera.blocker.physicalBlock&&!optimized.camera.blocker.disabled);
  assert.ok(optimized.camera.door.sourceDoorMeshes>0);
  assert.ok(optimized.state.roomVisibility.active&&optimized.state.roomVisibility.closed);
  assert.ok(optimized.state.roomVisibility.culled>1000,'enclosure must actually reduce hidden draw submissions');
  assert.ok(optimized.state.drawCalls<1000,'natural spawn is still submitting excessive draw calls');
  const probe=await page.evaluate(()=>new Promise(resolve=>{const start=performance.now();setTimeout(()=>resolve(performance.now()-start),0);}));
  await checkpoint('event-loop',{ms:probe});assert.ok(probe<5000,'game main thread remains blocked');
 }
 // Move only via the established local deterministic QA placement; exercise
 // the real E handler, source leaf, collision and frame pipeline.
 await page.evaluate(()=>window.__PINEWOOD_V112_QA__.setPositionForTest(10,-40.8));
 const approach=await sample();await checkpoint('approach',{state:approach.state,medianMs:median(approach.samples)});
 await page.keyboard.press('KeyE');
 const opening=await sample();await checkpoint('opening',{state:opening.state,door:opening.camera.door,medianMs:median(opening.samples)});
 await page.waitForFunction(()=>{const s=window.__PINEWOOD_V112_QA__.getState();return s.door.openFraction>.97&&s.blocker.disabled;},null,{timeout:90000,polling:500});
 const open=await sample();assert.ok(open.camera.door.targetOpen&&open.camera.blocker.disabled);assert.ok(open.state.roomVisibility.active);
 await checkpoint('door-open',{state:open.state,medianMs:median(open.samples)});
 await page.evaluate(()=>window.__PINEWOOD_V112_QA__.setPositionForTest(10,-45.1));
 const entered=await sample();assert.ok(entered.state.roomVisibility.transition);assert.ok(entered.state.drawCalls>0);assert.ok(entered.camera.blocker.disabled);
 await checkpoint('crossed',{state:entered.state,medianMs:median(entered.samples)});
 await page.screenshot({path:dir+'/entered.png',timeout:90000,animations:'disabled'});
 await checkpoint('optimized-capture',{ok:true});
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.elevatorWarnings,[]);assert.deepEqual(report.remote,[]);assert.deepEqual(report.failed.filter(s=>!(/\/assets\/vendor\/runtime\/[a-f0-9]+\/furniture_shop_loop\.ogg net::ERR_ABORTED$/.test(s)&&s.startsWith(origin+'/'))),[]);
 await checkpoint('passed',{target,optimizedMedianMs:median(optimized.samples),draws:optimized.state.drawCalls});
}finally{await writeFile(dir+'/report.json',JSON.stringify(report,null,2));await browser.close();}
