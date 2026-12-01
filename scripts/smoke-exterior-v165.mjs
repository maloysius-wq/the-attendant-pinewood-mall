import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const dir='artifacts/v165-exterior',origin='http://127.0.0.1:4173';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const errors=[],remote=[],failed=[];let state;
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
 page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))remote.push(r.url())});page.on('requestfailed',r=>failed.push(r.url()+' '+r.failure()?.errorText));
 await page.goto(origin+'/review/architecture-v164/',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>{const s=window.__PINEWOOD_ARCHITECTURE_V164__?.getState();return s&&(s.ready||s.errors.length)},null,{timeout:540000,polling:500});
 state=await page.evaluate(()=>window.__PINEWOOD_ARCHITECTURE_V164__.getState());assert.ok(state.ready,JSON.stringify(state.errors));
 assert.equal(state.sky?.projection,'direct-equirectangular-v165');assert.equal(state.sky?.seam?.edgeDeltaAfter,0);
 const ext=state.manifest.exterior;assert.equal(ext.upgrade.version,165);assert.equal(ext.doorWidth,1.78);assert.equal(ext.parkingStalls,196);assert.equal(ext.upgrade.siteIslands,6);assert.ok(ext.upgrade.wetAsphalt&&ext.upgrade.frontParts>75&&ext.upgrade.sideParts>100);
 for(const view of ['frontOblique','serviceApproach','annexExterior']){await page.evaluate(view=>window.__PINEWOOD_ARCHITECTURE_V164__.setComparison({view,fill:false,enabled:true}),view);await page.screenshot({path:dir+'/'+view+'.png',timeout:240000});}
 assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);assert.deepEqual(failed,[]);
 console.log('V165_EXTERIOR_PASS '+JSON.stringify(ext.upgrade));
}finally{await writeFile(dir+'/result.json',JSON.stringify({state,errors,remote,failed},null,2));await browser.close();}
