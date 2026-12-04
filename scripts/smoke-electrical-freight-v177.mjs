import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const origin='http://127.0.0.1:4173',dir='artifacts/v177-electrical';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const report={errors:[],warnings:[],remote:[],failed:[]};
async function checkpoint(stage,data){report[stage]=data;console.log('V177_CHECKPOINT '+stage+' '+JSON.stringify(data));await writeFile(dir+'/report.json',JSON.stringify(report,null,2));}
try{
 const page=await browser.newPage({viewport:{width:1024,height:640},deviceScaleFactor:1});
 page.on('pageerror',e=>report.errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());if(m.text().includes('CC0 elevator piece'))report.warnings.push(m.text());});
 page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))report.remote.push(r.url());});
 page.on('requestfailed',r=>report.failed.push(r.url()+' '+r.failure()?.errorText));
 await page.goto(origin+'/?graphics=deep-analog&openingDisabled=1&chapter1QA=1&vestibuleQA=1&architectureQA=1',{waitUntil:'domcontentloaded'});
 try{await page.waitForFunction(()=>!!window.__PINEWOOD_V70_BRIDGE__,null,{timeout:230000,polling:500});}catch(error){await checkpoint('bridge-failed',{errors:report.errors,warnings:report.warnings,failed:report.failed});throw error;}
 await page.locator('#newBtn').click({timeout:120000});
 try{
  await page.waitForFunction(()=>window.__PINEWOOD_CH1_V137_QA__?.getState?.().chapter===1&&!!document.getElementById('chapterStartBtn')?.onclick&&!!window.__PINEWOOD_PERFORMANCE_V167_QA__,null,{timeout:150000,polling:500});
 }catch(error){
  const diagnostic=await page.evaluate(()=>({assetStatus:document.getElementById('assetStatus')?.textContent,loadText:document.getElementById('loadText')?.textContent,loadFill:document.getElementById('loadFill')?.style.width,chapter:window.__PINEWOOD_CH1_V137_QA__?.getState?.(),freight:window.__PINEWOOD_V112_QA__?.getFreightForTest?.(),load:!!window.__PINEWOOD_V164_RUNTIME_QA__})).catch(e=>({error:String(e)}));
  await checkpoint('startup-failed',{diagnostic,errors:report.errors,warnings:report.warnings,failed:report.failed});throw error;
 }
 const ready=await page.evaluate(()=>window.__PINEWOOD_V112_QA__?.getFreightForTest?.());
 await checkpoint('scene-ready',{freight:ready});assert.ok(ready,'actual freight installation missing after scene ready');
 const checkout=await page.evaluate(()=>window.__PINEWOOD_CHECKOUT_V188_QA__);await checkpoint('checkout-stations',checkout);assert.equal(new Set(checkout.stations.map(s=>s.room)).size,7);assert.equal(checkout.stations.length,9);assert.ok(checkout.stations.every(s=>s.registerSupported&&s.width>=.8));assert.equal(checkout.extra.length,6);assert.ok(checkout.stations.filter(s=>s.room!=='food_court').every(s=>s.oldVisible===false&&s.facing>.05));
 const dressing=await page.evaluate(()=>window.__PINEWOOD_PUBLIC_DRESSING_V203_QA__);await checkpoint('public-dressing',dressing);assert.equal(dressing.solids.filter(f=>f.kind==='massage').length,4);assert.equal(dressing.cluster.chairs.length,4);assert.ok(dressing.solids.filter(f=>f.kind==='massage').every(f=>f.cluster==='v204_massage_station'));assert.equal(dressing.solids.filter(f=>f.kind==='massage'&&f.condition==='broken').length,2);assert.ok(dressing.solids.every(f=>f.baseY>=.005&&f.baseY<=.009));assert.ok(dressing.solids.some(f=>f.kind==='massage'&&f.condition==='broken'));assert.ok(dressing.solids.filter(f=>f.kind==='retail-island').length>=2);assert.ok(dressing.posters.filter(p=>p.room==='service_vestibule').length>=3);assert.ok(dressing.solids.some(f=>f.room==='boarded_lobby'));assert.ok(dressing.solids.some(f=>f.room==='service_vestibule'));assert.ok(dressing.solids.every(f=>f.grounded&&f.collision));
 const load=await page.evaluate(()=>window.__PINEWOOD_V164_RUNTIME_QA__);assert.equal(load.version,164);assert.equal(load.manifest.exterior.upgrade.version,165);
 await page.evaluate(()=>document.getElementById('chapterStartBtn').click());
 await page.waitForFunction(()=>window.__PINEWOOD_V112_QA__.getFreightForTest().platformReady,null,{timeout:90000,polling:500});
 for(const [label,x,z,yaw]of [['entrance-dressing',-2,-39,2.55],['vestibule-dressing',12.5,-32.75,0],['south-concourse-dressing',0,-48,0],['west-gallery-dressing',-20,-80,0]]){await page.evaluate(([x,z])=>window.__PINEWOOD_V112_QA__.setPositionForTest(x,z),[x,z]);await page.screenshot({path:dir+'/'+label+'.png',timeout:90000});}
 const floors=await page.evaluate(()=>window.__PINEWOOD_FLOOR_V204_QA__);await checkpoint('floor-depth-v204',floors);assert.ok(floors.floorCount>10&&floors.allBiased&&floors.unbiased.length===0);
 for(const side of [1,-1]){const check=await page.evaluate(s=>window.__PINEWOOD_V112_QA__.viewMassageClusterV204(s),side);assert.ok(check.approachOpen&&check.blocked.every(Boolean));await checkpoint('massage-view-'+side,check);await page.screenshot({path:dir+'/massage-'+side+'.png',timeout:90000});}
 const initial=await page.evaluate(()=>{const q=window.__PINEWOOD_V112_QA__;q.setFreightViewForTest();return q.getFreightForTest();});
 await checkpoint('closed',initial);assert.deepEqual(initial.origin,[18.43,0,-113]);assert.ok(initial.platformReady&&!initial.shaftBlocked&&initial.doorBlocked&&initial.approachStandable);assert.equal(initial.portal.blockedRays,9);assert.ok(initial.portal.sideWalls.every(p=>p.standable===false));
 const panels=await page.evaluate(()=>window.__PINEWOOD_CH1_WALL_PANELS_V141_QA__.getState());await checkpoint('panels-off',panels);assert.equal(panels.panels.length,3);assert.ok(panels.panels.every(p=>p.mounted&&!p.on&&p.indicator==='e83b28'));assert.equal(panels.panels[0].room,'boarded_lobby');assert.ok(Math.abs(panels.panels[0].z-panels.panels[2].z)>20,'breaker route should span mall');
 const circuits=[];for(const id of ['A','B','C']){const v=await page.evaluate(id=>window.__PINEWOOD_CH1_WALL_PANELS_V141_QA__.viewRealPanel(id),id);assert.ok(v.realPanel&&v.hasLOS,JSON.stringify(v));await page.screenshot({path:dir+'/breaker-'+id+'-off.png',timeout:90000});const used=await page.evaluate(id=>window.__PINEWOOD_CH1_WALL_PANELS_V141_QA__.useVisibleRealPanel(id),id);circuits.push(used.breakers);assert.equal(used.scene.panels.find(p=>p.id===id).indicator,'39db65');await page.screenshot({path:dir+'/breaker-'+id+'-on.png',timeout:90000});}
 const power=await page.evaluate(circuits=>{const q=window.__PINEWOOD_CH1_V137_QA__;const denied=q.attemptActualFreightForTest();q.collectActualServiceKeyForTest();return {circuits,denied,accepted:q.attemptActualFreightForTest()};},circuits);
 await checkpoint('power-and-key',power);assert.deepEqual(power.circuits,[1,2,3]);assert.equal(power.denied.result,false);assert.equal(power.accepted.result,true);
 // Advance the actual original elevator state machine using fixed simulation
 // steps on localhost; software rendering can otherwise take minutes for
 // one second of capped game time. No direct door state or collision edits.
 const stepped=await page.evaluate(()=>window.__PINEWOOD_V112_QA__.advanceFreightOpeningForTest());
 await checkpoint('opening-stepped',stepped);assert.equal(stepped.doorState,'waiting');assert.ok(!stepped.doorBlocked&&stepped.openFraction>=.985);
 const open=await page.evaluate(()=>window.__PINEWOOD_V112_QA__.getFreightForTest());await checkpoint('open',open);assert.ok(open.platformReady&&open.boardingStandable&&!open.shaftBlocked&&!open.doorBlocked);assert.equal(open.portal.blockedRays,0,JSON.stringify(open.portal));assert.equal(open.finish.pieces.length,5);assert.equal(open.finish.pieces.filter(p=>p.role==='wall').length,3);assert.ok(open.finish.pieces.every(p=>p.meshes>0&&p.finished===p.meshes));assert.ok(open.portal.sideWalls.every(p=>p.standable===false));
 await page.screenshot({path:dir+'/open-freight.png',timeout:90000,animations:'disabled'});
 const boarded=await page.evaluate(()=>window.__PINEWOOD_V112_QA__.boardFreightForTest());await checkpoint('boarded',boarded);assert.ok(boarded.x>19.08&&['closing','ride'].includes(boarded.state));await page.screenshot({path:dir+'/inside-freight.png',timeout:90000,animations:'disabled'});
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.warnings,[]);assert.deepEqual(report.remote,[]);assert.deepEqual(report.failed.filter(s=>!(/\/assets\/vendor\/runtime\/[a-f0-9]+\/furniture_shop_loop\.ogg net::ERR_ABORTED$/.test(s)&&s.startsWith(origin+'/'))),[]);
 await checkpoint('passed',true);
}finally{await writeFile(dir+'/report.json',JSON.stringify(report,null,2));await browser.close();}
