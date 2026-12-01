/** One paired cold-load comparison on the same hosted runner. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const origin='http://127.0.0.1:4173',dir='artifacts/v168-loading';
await mkdir(dir,{recursive:true});
const options={headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']};
const report={renderer:'SwiftShader software; not hardware FPS',runs:{}};
async function persist(){await writeFile(dir+'/report.json',JSON.stringify(report,null,2));}
async function run(detached){
 const name=detached?'detached':'attached',run=report.runs[name]={errors:[],remote:[],failed:[]};
 const browser=await chromium.launch(options);
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
  page.on('pageerror',e=>run.errors.push(String(e)));
  page.on('console',m=>{if(m.type()==='error')run.errors.push(m.text());});
  page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))run.remote.push(r.url());});
  page.on('requestfailed',r=>run.failed.push(r.url()+' '+r.failure()?.errorText));
  const start=performance.now();
  await page.goto(origin+'/?performance=1&architectureV164=0&openingDisabled=1&chapter1QA=1&vestibuleQA=1&architectureQA=1'+(detached?'':'&assemblyAttached=1'),{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>!!window.__PINEWOOD_V70_BRIDGE__,null,{timeout:120000,polling:250});
  run.menuMs=performance.now()-start;
  const clickAt=performance.now();await page.locator('#newBtn').click({timeout:60000});
  await page.waitForFunction(()=>window.__PINEWOOD_CH1_V137_QA__?.getState?.().chapter===1&&!!document.getElementById('chapterStartBtn')?.onclick&&!!window.__PINEWOOD_PERFORMANCE_V167_QA__,null,{timeout:540000,polling:250});
  run.chapterReadyMs=performance.now()-clickAt;
  run.scene=await page.evaluate(()=>window.__PINEWOOD_V164_RUNTIME_QA__);
  assert.equal(run.scene.version,163);
  assert.equal(!!run.scene.loadStages.detachedAssembly,detached);
  const phases=run.scene.loadStages.authoredPhases;
  for(const name of ['baselineLookupMs','baselineMaterialMs','fountainAndTransformsMs','publishedPlacementsMs','roomFinishesMs','vestibulePatinaMs','doorAndFixtureMs'])assert.ok(Number.isFinite(phases[name])&&phases[name]>=0,'missing authored phase '+name);
  assert.ok(phases.baselineCount>0&&phases.materialStats.modelsInspected>0);
  console.log('V168_PHASES '+name+' '+JSON.stringify(run.scene.loadStages));
  await persist();
  await page.evaluate(()=>document.getElementById('chapterStartBtn').click());
  run.firstFrames=await page.evaluate(()=>new Promise(resolve=>{
   const xs=[];let last=null;
   function f(now){if(last!==null)xs.push(now-last);last=now;if(xs.length>=4)resolve(xs);else requestAnimationFrame(f);}
   requestAnimationFrame(f);
  }));
  run.state=await page.evaluate(()=>({budget:window.__PINEWOOD_PERFORMANCE_V167_QA__.getState(),camera:window.__PINEWOOD_V112_QA__.getState(),lights:window.__PINEWOOD_CH1_LIGHTS_V138_QA__.getState()}));
  assert.ok(run.state.budget.frames>0&&run.state.budget.kept+run.state.budget.padded===8);
  assert.deepEqual(run.state.lights.active,[]);
  assert.deepEqual(run.errors,[]);assert.deepEqual(run.remote,[]);
  assert.deepEqual(run.failed.filter(s=>!(s.startsWith(origin+'/')&&/\/assets\/vendor\/runtime\/[a-f0-9]+\/furniture_shop_loop\.ogg net::ERR_ABORTED$/.test(s))),[]);
  run.passed=true;
 }catch(e){run.error=String(e);throw e;}finally{await persist();await browser.close();}
}
await run(false);await run(true);
const a=report.runs.attached,b=report.runs.detached;
for(const key of ['meshes','lights','instances'])assert.equal(a.scene[key],b.scene[key],'scene count changed: '+key);
for(const key of ['x','y','z','yaw','pitch'])assert.equal(a.state.camera[key],b.state.camera[key],'camera changed: '+key);
assert.deepEqual(a.state.lights,b.state.lights);
report.comparison={attachedMs:a.scene.loadMs,detachedMs:b.scene.loadMs,ratio:b.scene.loadMs/a.scene.loadMs,attachedChapterMs:a.chapterReadyMs,detachedChapterMs:b.chapterReadyMs,attachedStages:a.scene.loadStages,detachedStages:b.scene.loadStages,absoluteTargetMet:b.chapterReadyMs<=30000};
await persist();console.log('V168_COLD_LOAD '+JSON.stringify(report.comparison));
assert.ok(report.comparison.ratio<=.90,'detached assembly did not improve scene loading by at least 10%; inspect stage report before publishing');
