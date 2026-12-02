import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const origin='http://127.0.0.1:4173',dir='artifacts/v180-entrance';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const report={errors:[],failed:[],remote:[]};
const log=(stage,data)=>{report[stage]=data;console.log('V180_CHECKPOINT '+stage+' '+JSON.stringify(data));};
try{
 const page=await browser.newPage({viewport:{width:1024,height:640},deviceScaleFactor:1});
 page.on('pageerror',e=>report.errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())});
 page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))report.remote.push(r.url())});page.on('requestfailed',r=>report.failed.push(r.url()+' '+r.failure()?.errorText));
 await page.goto(origin+'/?graphics=deep-analog&openingDisabled=1&chapter1QA=1&vestibuleQA=1&architectureQA=1',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>!!window.__PINEWOOD_V70_BRIDGE__,null,{timeout:230000,polling:500});
 await page.locator('#newBtn').click({timeout:120000});
 await page.waitForFunction(()=>!!window.__PINEWOOD_V112_QA__?.getLobbyForTest?.()&&!!document.getElementById('chapterStartBtn')?.onclick,null,{timeout:180000,polling:500});
 await page.evaluate(()=>document.getElementById('chapterStartBtn').click());
 const state=await page.evaluate(()=>window.__PINEWOOD_V112_QA__.getLobbyForTest());log('actual-lobby',state);
 assert.equal(state.version,182);assert.equal(state.entrance.height,5.7);assert.equal(state.entrance.mirroredPanels,3);assert.equal(state.entrance.mirroredBraces,6);assert.equal(state.entrance.clearWidth,24);assert.ok(state.openMallSamples.every(s=>s.open),JSON.stringify(state.openMallSamples));assert.ok(state.openInnerSamples.every(s=>s.open),JSON.stringify(state.openInnerSamples));const boards=state.boardMeshes.filter(m=>m.name.startsWith('v182_inside_plywood_'));assert.equal(boards.length,3);assert.ok(boards.every(m=>Math.abs(m.h-5.62)<.001&&m.z<-22.73));assert.equal(state.boardMeshes.filter(m=>m.name.startsWith('v182_inside_brace_')).length,6);assert.equal(state.machines.length,4);assert.ok(state.machines.every(m=>m.meshes>=5&&m.collision));assert.ok(state.outerBlocked&&state.innerOpen);assert.ok(state.batches<100);assert.equal(state.extraLights,0);
 const crossed=await page.evaluate(()=>window.__PINEWOOD_V112_QA__.traverseLobbyForTest());log('actual-traversal',crossed);assert.ok(crossed.inner>-28&&crossed.outer<-22.65&&crossed.outer>-24);
 for(const view of ['entry','vestibule','vending','seating','lobby']){await page.evaluate(view=>window.__PINEWOOD_V112_QA__.setLobbyViewForTest(view),view);await page.screenshot({path:dir+'/'+view+'.png',timeout:90000});log('view-'+view,true);}
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.remote,[]);assert.deepEqual(report.failed.filter(s=>!s.includes('furniture_shop_loop.ogg net::ERR_ABORTED')),[]);
 log('passed',true);
}catch(error){console.error('V180_FAILURE '+JSON.stringify(report));throw error;}finally{await writeFile(dir+'/report.json',JSON.stringify(report,null,2));await browser.close();}
