import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const origin='http://127.0.0.1:4173',dir='artifacts/v169-full-film';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const report={renderer:'SwiftShader; not hardware FPS',errors:[],remote:[],failed:[],samples:[]};
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
 page.on('pageerror',e=>report.errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())});
 page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))report.remote.push(r.url())});
 page.on('requestfailed',r=>report.failed.push(r.url()+' '+r.failure()?.errorText));
 const started=performance.now();
 await page.goto(origin+'/?performance=1&chapter1QA=1&vestibuleQA=1&architectureQA=1',{waitUntil:'domcontentloaded'});
 await page.locator('#newBtn').click({timeout:120000});
 await page.waitForFunction(()=>window.__PINEWOOD_OPENING_V34__?.startupStatus?.state==='ready',null,{timeout:540000,polling:500});
 report.filmBootMs=performance.now()-started;
 const state=await page.evaluate(()=>({world:window.__PINEWOOD_OPENING_V34__.cinematicWorld,perf:window.__PINEWOOD_OPENING_V34__.performanceV166}));
 assert.equal(state.world.architectureVersion,164);assert.ok(state.world.architectureStageAttached);assert.equal(state.world.architectureManifest.exterior.upgrade.version,165);assert.ok(state.world.architectureManifest.interiors.parts>0);assert.ok(state.world.interiorReady);assert.equal(state.perf.recovery,true);assert.ok(state.perf.pixelRatio<=.85);
 report.initial=state;
 assert.ok(state.perf.visibility.excluded>1000,'unseen interior excluded');
 assert.equal(state.perf.visibility.entryVisible,false);
 // Real uninterrupted media-driven opening, no seek, scrub, pause or skip.
 const filmStart=performance.now(),seen=new Set();
 while(performance.now()-filmStart<420000){
  const p=await page.evaluate(()=>{const q=window.__PINEWOOD_OPENING_V34__;return {active:q.active,index:q.index,total:q.total,cue:q.cue,perf:q.performanceV166};});
  if(p.active&&p.perf?.drawCalls!=null&&p.index>=0&&p.index<=7){
   report.maxExteriorCalls=Math.max(report.maxExteriorCalls||0,p.perf.drawCalls);
   assert.ok(p.perf.drawCalls<1500,'exterior still submits too many hidden draws: '+p.perf.drawCalls);
  }
  if(p.active&&(p.index===3||p.index===10)&&!seen.has(p.index)){
   await page.screenshot({path:dir+'/cue-'+p.index+'.png',timeout:90000,animations:'disabled'});
  }
  if(!seen.has(p.index)){seen.add(p.index);report.samples.push({elapsedMs:performance.now()-filmStart,...p});await writeFile(dir+'/report.json',JSON.stringify(report,null,2));}
  if(!p.active&&p.index>=p.total){report.filmFinished=true;break;}
  await page.waitForTimeout(750);
 }
 assert.ok(report.filmFinished,'real uninterrupted opening did not finish');
 await page.waitForFunction(()=>window.__PINEWOOD_CH1_V137_QA__?.getState?.().chapter===1&&!!document.getElementById('chapterStartBtn')?.onclick,null,{timeout:540000,polling:500});
 report.game=await page.evaluate(()=>({scene:window.__PINEWOOD_V164_RUNTIME_QA__,chapter:window.__PINEWOOD_CH1_V137_QA__.getState().chapter}));
 assert.equal(report.game.scene.version,164);assert.equal(report.game.scene.manifest.exterior.upgrade.version,165);assert.ok(report.game.scene.manifest.interiors.parts>0);assert.ok(report.game.scene.loadStages.detachedAssembly);assert.equal(report.game.chapter,1);
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.remote,[]);
 console.log('V169_FULL_FILM_PASS '+JSON.stringify({filmBootMs:report.filmBootMs,cues:report.samples.length,gameLoadMs:report.game.scene.loadMs}));
}finally{await writeFile(dir+'/report.json',JSON.stringify(report,null,2));await browser.close();}
