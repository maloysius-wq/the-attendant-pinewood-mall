import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const origin='http://127.0.0.1:4173',dir='artifacts/v172-freight';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const report={errors:[],warnings:[],remote:[],failed:[]};
async function checkpoint(stage,data){report[stage]=data;console.log('V172_CHECKPOINT '+stage+' '+JSON.stringify(data));await writeFile(dir+'/report.json',JSON.stringify(report,null,2));}
try{
 const page=await browser.newPage({viewport:{width:1024,height:640},deviceScaleFactor:1});
 page.on('pageerror',e=>report.errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());if(m.text().includes('CC0 elevator piece'))report.warnings.push(m.text());});
 page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))report.remote.push(r.url());});
 page.on('requestfailed',r=>report.failed.push(r.url()+' '+r.failure()?.errorText));
 await page.goto(origin+'/?performance=1&openingDisabled=1&chapter1QA=1&vestibuleQA=1&architectureQA=1',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>!!window.__PINEWOOD_V70_BRIDGE__,null,{timeout:230000,polling:500});
 await page.locator('#newBtn').click({timeout:120000});
 try{
  await page.waitForFunction(()=>window.__PINEWOOD_CH1_V137_QA__?.getState?.().chapter===1&&!!document.getElementById('chapterStartBtn')?.onclick&&!!window.__PINEWOOD_PERFORMANCE_V167_QA__,null,{timeout:150000,polling:500});
 }catch(error){
  const diagnostic=await page.evaluate(()=>({assetStatus:document.getElementById('assetStatus')?.textContent,loadText:document.getElementById('loadText')?.textContent,loadFill:document.getElementById('loadFill')?.style.width,chapter:window.__PINEWOOD_CH1_V137_QA__?.getState?.(),freight:window.__PINEWOOD_V112_QA__?.getFreightForTest?.(),load:!!window.__PINEWOOD_V164_RUNTIME_QA__})).catch(e=>({error:String(e)}));
  await checkpoint('startup-failed',{diagnostic,errors:report.errors,warnings:report.warnings,failed:report.failed});throw error;
 }
 const ready=await page.evaluate(()=>window.__PINEWOOD_V112_QA__?.getFreightForTest?.());
 await checkpoint('scene-ready',{freight:ready});assert.ok(ready,'actual freight installation missing after scene ready');
 const load=await page.evaluate(()=>window.__PINEWOOD_V164_RUNTIME_QA__);assert.equal(load.version,164);assert.equal(load.manifest.exterior.upgrade.version,165);
 await page.evaluate(()=>document.getElementById('chapterStartBtn').click());
 await page.waitForFunction(()=>window.__PINEWOOD_V112_QA__.getFreightForTest().platformReady,null,{timeout:90000,polling:500});
 const initial=await page.evaluate(()=>{const q=window.__PINEWOOD_V112_QA__;q.setFreightViewForTest();return q.getFreightForTest();});
 await checkpoint('closed',initial);assert.deepEqual(initial.origin,[18.43,0,-113]);assert.ok(initial.platformReady&&!initial.shaftBlocked&&initial.doorBlocked&&initial.approachStandable);
 const power=await page.evaluate(()=>{const q=window.__PINEWOOD_CH1_V137_QA__;const circuits=Array.from({length:3},()=>q.operateNextActualCircuitForTest().current);const denied=q.attemptActualFreightForTest();q.collectActualServiceKeyForTest();return {circuits,denied,accepted:q.attemptActualFreightForTest()};});
 await checkpoint('power-and-key',power);assert.deepEqual(power.circuits,[1,2,3]);assert.equal(power.denied.result,false);assert.equal(power.accepted.result,true);
 // Advance the actual original elevator state machine using fixed simulation
 // steps on localhost; software rendering can otherwise take minutes for
 // one second of capped game time. No direct door state or collision edits.
 const stepped=await page.evaluate(()=>window.__PINEWOOD_V112_QA__.advanceFreightOpeningForTest());
 await checkpoint('opening-stepped',stepped);assert.equal(stepped.doorState,'waiting');assert.ok(!stepped.doorBlocked&&stepped.openFraction>=.985);
 const open=await page.evaluate(()=>window.__PINEWOOD_V112_QA__.getFreightForTest());await checkpoint('open',open);assert.ok(open.platformReady&&open.boardingStandable&&!open.shaftBlocked&&!open.doorBlocked);
 await page.screenshot({path:dir+'/open-freight.png',timeout:90000,animations:'disabled'});
 const boarded=await page.evaluate(()=>window.__PINEWOOD_V112_QA__.boardFreightForTest());await checkpoint('boarded',boarded);assert.ok(boarded.x>19.08&&['closing','ride'].includes(boarded.state));
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.warnings,[]);assert.deepEqual(report.remote,[]);assert.deepEqual(report.failed.filter(s=>!(/\/assets\/vendor\/runtime\/[a-f0-9]+\/furniture_shop_loop\.ogg net::ERR_ABORTED$/.test(s)&&s.startsWith(origin+'/'))),[]);
 await checkpoint('passed',true);
}finally{await writeFile(dir+'/report.json',JSON.stringify(report,null,2));await browser.close();}
