import {chromium} from 'playwright';import assert from 'node:assert/strict';import {mkdir,writeFile} from 'node:fs/promises';
const dir='artifacts/v178-opening',origin='http://127.0.0.1:4173';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});const report={errors:[],remote:[],checks:[]};
try{const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});page.on('pageerror',e=>report.errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))report.remote.push(r.url());});
await page.goto(origin+'/?graphics=deep-analog',{waitUntil:'domcontentloaded'});await page.locator('#newBtn').click({timeout:120000});
await page.waitForFunction(()=>window.__PINEWOOD_OPENING_V34__?.startupStatus?.state==='ready',null,{timeout:180000});
const get=()=>page.evaluate(()=>{const q=window.__PINEWOOD_OPENING_V34__;return {cue:q.cue,weather:q.atmosphereV178,graphics:q.graphicsV175,eye:q.eyeMotion};});
async function shot(index,fraction,label){await page.evaluate(([i,f])=>{const q=window.__PINEWOOD_OPENING_V34__;q.seek(i);q.scrub(f);},[index,fraction]);await page.waitForTimeout(1800);const s=await get();report.checks.push({label,...s});console.log('V178 '+label+' '+JSON.stringify(s));await page.screenshot({path:dir+'/'+label+'.png',timeout:90000});return s;}
const a=await shot(0,.1,'driver');assert.equal(a.weather.storm.count,1500);assert.ok(a.weather.surroundings.buildings>=20);assert.equal(a.weather.steps.loaded,4);assert.equal(a.weather.steps.played.length,0);
const assertFixed=s=>{assert.equal(s.weather.detail,'deep-analog');assert.deepEqual(s.graphics.worldBuffer,[480,270]);assert.deepEqual(s.graphics.buffer,[960,540]);assert.deepEqual(s.graphics.outputBuffer,[960,540]);assert.ok(s.graphics.enabled);assert.ok(s.graphics.surfaces.includes('dashboard-clock')&&s.graphics.surfaces.includes('phone-display')&&s.graphics.surfaces.includes('keypad-display')&&s.graphics.surfaces.includes('mall-sign'));};
assertFixed(a);
const p=await shot(0,.65,'phone');assertFixed(p);assert.ok(p.graphics.detailCalls.phone>0);
const c=await shot(1,.4,'clock');assertFixed(c);assert.ok(c.graphics.detailCalls.world>0);
const l=await shot(5,.75,'rainy-lot');assertFixed(l);assert.ok(l.weather.storm.visible);
const k=await shot(7,.91,'keypad');assertFixed(k);assert.ok(k.graphics.detailCalls.world>0);
const indoor=await shot(9,.6,'inside');assert.equal(indoor.weather.storm.visible,false);assert.equal(indoor.weather.fog,.012);assertFixed(indoor);
assert.deepEqual(report.errors,[]);assert.deepEqual(report.remote,[]);console.log('V178_PASS');
}finally{await writeFile(dir+'/report.json',JSON.stringify(report,null,2));await browser.close();}
