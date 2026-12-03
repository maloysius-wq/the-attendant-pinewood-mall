import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const origin='http://127.0.0.1:4173',dir='artifacts/v175-analog';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const report={renderer:'SwiftShader software; not hardware FPS',errors:[],remote:[],samples:[]};
const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
page.on('pageerror',e=>report.errors.push(String(e)));
page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});
page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))report.remote.push(r.url());});
const log=(stage,data)=>{console.log('V175_CHECKPOINT '+stage+' '+JSON.stringify(data));};
const assertRetro=s=>{assert.deepEqual(s.buffer,[480,270]);assert.equal(s.profile,'deep-analog');assert.ok(s.css[0]>=1200&&s.css[1]>=650);};
try{
 const started=performance.now();
 await page.goto(origin+'/?graphics=deep-analog&architectureQA=1&vestibuleQA=1&chapter1QA=1',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>!!window.__PINEWOOD_V70_BRIDGE__,null,{timeout:230000});
 await page.locator('#newBtn').click({timeout:120000});
 await page.waitForFunction(()=>window.__PINEWOOD_OPENING_V34__?.startupStatus?.state==='ready',null,{timeout:300000,polling:500});
 report.opening=await page.evaluate(()=>({render:window.__PINEWOOD_OPENING_V34__.graphicsV175,world:window.__PINEWOOD_OPENING_V34__.cinematicWorld?.architectureVersion,css:getComputedStyle(document.querySelector('#pwm-opening canvas')).imageRendering}));
 assert.deepEqual(report.opening.render.worldBuffer,[480,270]);assert.deepEqual(report.opening.render.buffer,[960,540]);assert.equal(report.opening.render.profile,'deep-analog');assert.equal(report.opening.render.antialias,false);assert.equal(report.opening.css,'pixelated');assert.equal(report.opening.world,164);
 log('opening',report.opening);
 await page.screenshot({path:dir+'/opening.png',timeout:90000});
 await page.locator('[data-intro-skip]').click({timeout:90000});
 await page.waitForFunction(()=>window.__PINEWOOD_CH1_V137_QA__?.getState?.().chapter===1&&!!document.getElementById('chapterStartBtn')?.onclick&&!!window.__PINEWOOD_GRAPHICS_V175_QA__,null,{timeout:540000,polling:500});
 report.bootMs=performance.now()-started;const m=await page.evaluate(()=>window.__PINEWOOD_V164_RUNTIME_QA__);
 assert.equal(m.version,164);assert.equal(m.manifest.exterior.upgrade.version,165);assert.equal(m.manifest.humanScaleV174.version,174);assert.equal(m.manifest.retailDecay.version,173);
 report.scene={meshes:m.meshes,loadMs:m.loadMs};log('scene',report.scene);
 await page.evaluate(()=>document.getElementById('chapterStartBtn').click());
 const actual=await page.evaluate(()=>window.__PINEWOOD_GRAPHICS_V175_QA__.getState());
 log('gameplay-initial',actual);assertRetro(actual);assert.equal(actual.imageRendering,'pixelated');assert.ok(actual.connected);
 // Matched camera, same scene, lights, culling and geometry. Only the framebuffer changes.
 for(const profile of ['deep-analog','original','deep-analog']){
  const sample=await page.evaluate(async profile=>{
   const qa=window.__PINEWOOD_GRAPHICS_V175_QA__;qa.setProfileForTest(profile);
   const stamps=[];for(let i=0;i<6;i++)stamps.push(await new Promise(requestAnimationFrame));
   const deltas=stamps.slice(2).map((v,i)=>v-stamps[i+1]).sort((a,b)=>a-b);
   return {profile,medianFrameMs:(deltas[1]+deltas[2])/2,intervals:deltas,render:qa.getState(),css:qa.getState().imageRendering};
  },profile);
  if(profile==='deep-analog'){assertRetro(sample.render);assert.equal(sample.css,'pixelated');}
  else assert.ok(sample.render.buffer[0]*sample.render.buffer[1]>480*270);
  report.samples.push(sample);log('matched',sample);
  await page.screenshot({path:dir+'/'+profile+'-'+report.samples.length+'.png',timeout:90000});
 }
 const a=report.samples[0],b=report.samples[1];report.pixelReduction=1-(a.render.buffer[0]*a.render.buffer[1])/(b.render.buffer[0]*b.render.buffer[1]);
 assert.ok(report.pixelReduction>.7);assert.deepEqual(report.errors,[]);assert.deepEqual(report.remote,[]);
 log('passed',{pixelReduction:report.pixelReduction,frameMs:report.samples.map(s=>s.medianFrameMs)});
}finally{await writeFile(dir+'/report.json',JSON.stringify(report,null,2));await browser.close();}
