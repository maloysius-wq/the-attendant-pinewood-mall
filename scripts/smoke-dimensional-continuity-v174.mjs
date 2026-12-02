import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const target=process.env.PINEWOOD_GAMEPLAY_TARGET||'vestibule';
assert.ok(['vestibule','central','powered'].includes(target));
const origin='http://127.0.0.1:4173',dir='artifacts/v174-scale-'+target;await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const report={renderer:'SwiftShader software; not hardware FPS',target,viewport:{width:1024,height:640},errors:[],remote:[],failed:[],locations:[]};
async function checkpoint(stage,data){report.lastStage=stage;console.log('V174_CHECKPOINT '+target+' '+stage+' '+JSON.stringify(data));await writeFile(dir+'/report.json',JSON.stringify(report,null,2));}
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

 const audit=report.load.manifest.humanScaleV174;assert.equal(audit.version,174);assert.ok(audit.measured>=100);assert.ok(audit.stairs.every(s=>s.landing&&s.continuousTreads));assert.ok(audit.retailRuns.length>=2);report.scaleAudit=audit;await checkpoint('dimensional-audit',{measured:audit.measured,undersized:audit.undersized,stairs:audit.stairs,retailRuns:audit.retailRuns.length,galleryJoins:audit.galleryJoins});
 const decay=report.load.manifest.retailDecay;assert.equal(decay.version,173);assert.equal(decay.notices,7);assert.ok(decay.materialSwaps>100&&decay.paperFragments>50);assert.ok(Object.values(decay.rooms).every(n=>n>0));assert.equal(decay.additionalLights,0);await checkpoint('retail-decay',decay);
 await page.evaluate(()=>document.getElementById('chapterStartBtn').click());
 // Actual licensed shops, deterministic viewpoints, no manual play.
 for(const [name,x,z] of [['cassette',-37,-80],['video',39,-67],['fallows',-37,-60],['food',35,-89],['fire-stair',35,-110],['freight',15.5,-113]]){
  await page.evaluate(([x,z])=>window.__PINEWOOD_V112_QA__.setPositionForTest(x,z),[x,z]);
  await page.screenshot({path:dir+'/'+name+'.png',timeout:90000,animations:'disabled'});
  await checkpoint('capture-'+name,{x,z});
 }
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.remote,[]);
 await checkpoint('passed',true);
}finally{await writeFile(dir+'/report.json',JSON.stringify(report,null,2));await browser.close();}
