/** Fresh synthetic desktop Builder context only; never use saved owner data. */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const origin='http://127.0.0.1:4173',dir='artifacts/v164-builder-editable';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const result={errors:[],remote:[],failed:[],steps:[]};
try{
 const context=await browser.newContext({viewport:{width:1600,height:900},deviceScaleFactor:1});
 const page=await context.newPage();
 page.on('pageerror',e=>result.errors.push(e.message));
 page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))result.remote.push(r.url())});
 page.on('requestfailed',r=>result.failed.push(r.url()+' '+r.failure()?.errorText));
 const state=()=>page.evaluate(()=>window.__PINEWOOD_BUILDER__.getArchitectureState());
 const draft=()=>page.evaluate(()=>window.__PINEWOOD_BUILDER__.exportJSON());
 const ready=async()=>{
  await page.waitForFunction(()=>window.__PINEWOOD_BUILDER__?.ready||window.__PINEWOOD_BUILDER__?.getState().errors.length,null,{timeout:540000,polling:500});
  const s=await page.evaluate(()=>window.__PINEWOOD_BUILDER__.getState());assert.ok(s.ready,JSON.stringify(s.errors));assert.equal(s.roomCount,41);
 };
 async function check(name,{ceiling=1,roof=true}={}){
  const s=await state();assert.ok(s.allowed&&s.enabled,JSON.stringify(s));
  assert.equal(s.error,null);assert.equal(s.manifest.section.edgeMaterialSwaps,7);
  assert.equal(s.manifest.interiors.attachedCeilingFinishes,ceiling);
  assert.equal(s.roof.roofVisible,roof);assert.equal(s.roof.ceilingsVisible,roof);
  assert.equal(s.roof.overheadVisible,roof?s.roof.overheadNodes:0);
  assert.ok(s.placement.wall>0);
  if(roof)assert.ok(s.placement.ceiling>0);else assert.equal(s.placement.ceiling,0);
  result.steps.push({name,roof:s.roof,placement:s.placement,attachedCeilingFinishes:ceiling});
 }
 await page.goto(origin+'/builder/',{waitUntil:'domcontentloaded'});await ready();
 await check('fresh default editable reconstruction');
 assert.equal(await page.locator('#architecture-candidate-row').isVisible(),true);
 const original=await draft();assert.equal(JSON.parse(original).added.length,0);
 await page.evaluate(()=>window.__PINEWOOD_BUILDER__.jumpRoom('food_court'));
 await page.screenshot({path:dir+'/editable-original.png',timeout:240000});
 await page.locator('#roof').uncheck({timeout:120000});await check('cutaway',{roof:false});
 await page.evaluate(()=>window.__PINEWOOD_BUILDER__.setArchitectureEnabled(false));
 assert.equal((await state()).enabled,false);assert.equal(await draft(),original);
 assert.equal(await page.evaluate(()=>window.__PINEWOOD_BUILDER__.getRoofState().roofVisible),false);
 assert.equal(await page.evaluate(()=>window.__PINEWOOD_BUILDER__.setArchitectureEnabled(true)),true);
 await check('remount preserves cutaway',{roof:false});
 await page.locator('#roof').check({timeout:120000});await check('roof restored');
 assert.equal(await draft(),original);
 // Existing room finish workflow remains authoritative. Food Court has the
 // measured 243sqm coincident ceiling: do not render two offset finish faces.
 await page.evaluate(()=>window.__PINEWOOD_BUILDER__.applyRoomFinishes('food_court',{wall:'worn-plaster',floor:'dirty-carpet',ceiling:'acoustic'}));
 await check('explicit finish precedence',{ceiling:0});
 const edited=JSON.parse(await draft());assert.deepEqual(edited.surfaces.food_court,{wall:'worn-plaster',floor:'dirty-carpet',ceiling:'acoustic'});
 const counts=await page.evaluate(()=>window.__PINEWOOD_BUILDER__.getRoomFinishCounts());assert.ok(counts.wall>0&&counts.floor>0&&counts.ceiling>0);
 await page.screenshot({path:dir+'/editable-custom-finishes.png',timeout:240000});
 await page.evaluate(()=>window.__PINEWOOD_BUILDER__.place('kenney-food-kit-can',{x:35,y:1,z:-87},'v164-ci-synthetic'));
 await check('actual synthetic prop placement',{ceiling:0});
 assert.ok(JSON.parse(await draft()).added.some(a=>a.id==='v164-ci-synthetic'));
 await page.evaluate(()=>window.__PINEWOOD_BUILDER__.undo());await check('undo placement',{ceiling:0});
 assert.equal(JSON.parse(await draft()).added.length,0);
 await page.evaluate(()=>window.__PINEWOOD_BUILDER__.undo());await check('undo finishes');
 assert.equal(await draft(),original);
 await page.evaluate(()=>window.__PINEWOOD_BUILDER__.redo());await check('redo finishes',{ceiling:0});
 const saved=await draft();await page.evaluate(()=>window.__PINEWOOD_BUILDER__.save());
 await page.reload({waitUntil:'domcontentloaded'});await ready();await check('reload synthetic local draft',{ceiling:0});assert.equal(await draft(),saved);
 await page.goto(origin+'/builder/?architectureV164=0',{waitUntil:'domcontentloaded'});await ready();
 const normal=await state();assert.equal(normal.allowed,false);assert.equal(normal.enabled,false);
 assert.equal(await draft(),saved);assert.equal(await page.locator('#architecture-candidate-row').isVisible(),false);
 assert.deepEqual(result.errors,[]);assert.deepEqual(result.remote,[]);assert.deepEqual(result.failed,[]);
 result.passed=true;
}finally{await writeFile(dir+'/verification.json',JSON.stringify(result,null,2));await browser.close();}
