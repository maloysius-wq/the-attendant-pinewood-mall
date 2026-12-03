import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const origin='http://127.0.0.1:4173',dir='artifacts/v176-pipeline';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const report={renderer:'SwiftShader software; not hardware FPS',errors:[],remote:[],samples:[]};
const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
page.on('pageerror',e=>{report.errors.push(String(e));console.error('V176_PAGE_ERROR '+String(e));});
page.on('console',m=>{if(m.type()==='error'){report.errors.push(m.text());console.error('V176_BROWSER_ERROR '+m.text());}});
page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))report.remote.push(r.url());});
const log=(stage,data)=>{console.log('V176_CHECKPOINT '+stage+' '+JSON.stringify(data));};
const assertRetro=s=>{assert.deepEqual(s.buffer,[480,270]);assert.equal(s.profile,'deep-analog');assert.ok(s.css[0]>=1200&&s.css[1]>=650);};
try{
 const started=performance.now();
 await page.goto(origin+'/?openingDisabled=1&architectureQA=1&vestibuleQA=1&chapter1QA=1',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>!!window.__PINEWOOD_V70_BRIDGE__,null,{timeout:230000});
 assert.equal(await page.locator('#graphicsProfileV175').inputValue(),'deep-analog','normal game URL must default to Deep Analog');
 await page.locator('#newBtn').click({timeout:120000});
 await Promise.race([page.waitForFunction(()=>window.__PINEWOOD_CH1_V137_QA__?.getState?.().chapter===1&&!!document.getElementById('chapterStartBtn')?.onclick&&!!window.__PINEWOOD_GRAPHICS_V175_QA__,null,{timeout:540000,polling:500}),new Promise((_,reject)=>page.once('pageerror',e=>reject(e)))]);
 report.bootMs=performance.now()-started;const m=await page.evaluate(()=>window.__PINEWOOD_V164_RUNTIME_QA__);
 assert.equal(m.version,164);assert.equal(m.manifest.exterior.upgrade.version,165);assert.equal(m.manifest.humanScaleV174.version,174);assert.equal(m.manifest.retailDecay.version,173);
 const rows=m.manifest.humanScaleV174.rows,tables=rows.filter(r=>/^food_table_\d+$/.test(r.id));
 assert.equal(tables.length,8);assert.ok(tables.every(t=>Math.abs(t.actual[1]-.78)<.01&&Math.abs(t.bottom-t.floor)<.035),JSON.stringify(tables));
 const shelves=rows.filter(r=>['cassette_castle','video_planet'].includes(r.room)&&r.target>=2&&['wall_bay','empty_rack'].includes(r.role));
 assert.ok(shelves.length>=6);assert.ok(shelves.every(s=>Math.max(s.actual[0],s.actual[2])>=1.35),JSON.stringify(shelves));
 report.scene={meshes:m.meshes,loadMs:m.loadMs,tables,shelves};log('scene',report.scene);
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
  assert.ok(sample.render.composer,'actual gameplay composer must be discovered');
  for(const t of sample.render.composer.targets)assert.deepEqual(t,sample.render.buffer);
  assert.deepEqual(sample.render.scene.sceneTarget,sample.render.buffer,'actual 3D scene render target must match framebuffer');
  assert.ok(sample.render.scene.drawCalls>10,'measure scene, not final fullscreen blit');
  report.samples.push(sample);log('matched',sample);
  await page.screenshot({path:dir+'/'+profile+'-'+report.samples.length+'.png',timeout:90000});
 }
 const a=report.samples[0],b=report.samples[1];report.pixelReduction=1-(a.render.buffer[0]*a.render.buffer[1])/(b.render.buffer[0]*b.render.buffer[1]);
 assert.ok(report.pixelReduction>.7);assert.deepEqual(report.errors,[]);assert.deepEqual(report.remote,[]);
 log('passed',{pixelReduction:report.pixelReduction,frameMs:report.samples.map(s=>s.medianFrameMs),sceneCalls:report.samples.map(s=>s.render.scene.drawCalls)});
 for(const [name,x,z] of [['cassette',-37,-80],['video',39,-67],['food',35,-89]]){
  await page.evaluate(([x,z])=>window.__PINEWOOD_V112_QA__.setPositionForTest(x,z),[x,z]);
  await page.screenshot({path:dir+'/'+name+'.png',timeout:90000});
 }
 // Verify the public saved choice through actual settings and navigation.
 await page.goto(origin+'/?graphics=original&openingDisabled=1',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.getElementById('graphicsProfileV175')?.value==='original');
 assert.equal(await page.evaluate(()=>localStorage.getItem('pinewood_rendering_style_v197')),'original');
 await page.goto(origin+'/?openingDisabled=1',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.getElementById('graphicsProfileV175')?.value==='original');
 await page.goto(origin+'/?graphics=deep-analog&openingDisabled=1',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.getElementById('graphicsProfileV175')?.value==='deep-analog');
 assert.equal(await page.evaluate(()=>localStorage.getItem('pinewood_rendering_style_v197')),'deep-analog');
 await page.goto(origin+'/?openingDisabled=1',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.getElementById('graphicsProfileV175')?.value==='deep-analog');
 log('saved-style-pass',{default:'deep-analog',remembered:'deep-analog',explicitOriginal:true});
}finally{await writeFile(dir+'/report.json',JSON.stringify(report,null,2));await browser.close();}
