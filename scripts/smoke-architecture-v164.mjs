import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {surveyArchitectureV164} from '../mall/architecture-survey-v164.mjs';
const dir='artifacts/v164-architecture',origin='http://127.0.0.1:4173';await mkdir(dir,{recursive:true});
await writeFile(dir+'/measured-survey.json',JSON.stringify(surveyArchitectureV164(),null,2));
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const errors=[],remote=[],failed=[];
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
 page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))remote.push(r.url())});
 page.on('requestfailed',r=>failed.push(r.url()+' '+r.failure()?.errorText));
 await page.goto(origin+'/review/architecture-v164/',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>{const s=window.__PINEWOOD_ARCHITECTURE_V164__?.getState();return s&&(s.ready||s.errors.length)},null,{timeout:540000});
 const s=await page.evaluate(()=>window.__PINEWOOD_ARCHITECTURE_V164__.getState());assert.ok(s.ready,JSON.stringify(s.errors));assert.equal(s.source,'published');assert.ok(s.manifest.parts>1800);assert.equal(s.manifest.area,2430);assert.equal(s.manifest.sections.length,12);assert.equal(s.manifest.columnCladding,54);assert.ok(s.manifest.wallFaces>0);assert.equal(s.manifest.atrium.trusses,5);assert.equal(s.manifest.atrium.workingLights,5);assert.ok(s.manifest.atrium.centerpiecePreserved);assert.equal(s.manifest.storefronts.fronts.length,7);assert.equal(s.manifest.storefronts.originalSigns,7);assert.equal(s.manifest.storefronts.corridorSigns,1);assert.ok(s.manifest.storefronts.parts>250);assert.equal(s.manifest.interiors.rooms.length,7);assert.equal(s.manifest.interiors.area,2461);assert.equal(s.manifest.interiors.sourceFixtures,35);assert.equal(s.manifest.interiors.fixtureCollisions,0);assert.equal(s.manifest.interiors.diningLights,2);assert.equal(s.manifest.interiors.attachedCeilingFinishes,1);assert.equal(s.manifest.interiors.coincidentCeilingArea,243);assert.equal(s.manifest.interiors.singleWorldGrid,true);const e=s.manifest.eastWing;assert.equal(e.area,747);assert.equal(e.sourceFixtures,8);assert.equal(e.workingFixtures,5);assert.equal(e.deadFixtures,3);assert.equal(e.sourceCabinets,3);assert.equal(e.sourceSigns,5);assert.equal(e.fixtureCollisions,0);assert.equal(e.ceilingSwaps,2);assert.equal(e.connectorFixtures,2);assert.equal(e.connectorWorking,1);assert.ok(e.parts>25);assert.ok(e.minimumOverhead>=3.08);const service=s.manifest.service;assert.equal(service.rooms.length,8);assert.equal(service.area,1594);assert.ok(Math.abs(service.shaftArea-69.5)<.001);assert.equal(service.sourceCells,5);assert.equal(service.sourceCabinets,5);assert.equal(service.fixtureCollisions,0);assert.ok(service.parts>50);assert.ok(service.minimumOverhead>=3.18-1e-5);const q=s.manifest.section;assert.equal(q.slabAssemblies,2);assert.equal(q.overlapArea,387);assert.ok(Math.abs(q.removedSlabVolume-66.78)<.001);assert.equal(q.wallPairs,7);assert.equal(q.stairs,2);assert.equal(q.stairTreads,54);assert.equal(q.levelCeilings,16);assert.equal(q.edgeMaterialSwaps,7);assert.equal(q.upperPublicFloorAdded,false);assert.equal(q.originalFloorTopsUnchanged,true);assert.equal(q.edgeClosures,7);assert.equal(q.hallFixtures,10);assert.equal(q.hallWorking,8);assert.equal(q.shaftRoofY,12.8);const ext=s.manifest.exterior;assert.equal(ext.sourceWallSegments,5);assert.equal(ext.sourceMeshesResized,7);assert.equal(ext.doorWidth,1.78);assert.equal(ext.doorHeight,2.27);assert.equal(ext.doorZ,-22.5);assert.equal(ext.handoff.z,-32.75);assert.equal(ext.parkingStalls,196);assert.equal(ext.originalKeypadPreserved,true);assert.ok(ext.frontParts>25);assert.ok(ext.sideFaces>=4);assert.equal(ext.weatherHeaders,2);assert.equal(ext.perimeterAprons,5);const lt=s.manifest.lighting;assert.equal(lt.regions,17);assert.equal(q.workingLights,26);assert.equal(lt.retiredMarkers,5);assert.equal(lt.sourceCircuitPoints.A,5);assert.equal(lt.sourceCircuitPoints.B,6);assert.ok(lt.sourceCircuitPoints.C>=9);assert.ok(lt.weatherSurfaces>50);assert.ok(lt.lensSurfaces>=5);assert.equal(lt.sourceDeadLightsUnchanged,true);
 assert.ok(s.sky?.seam?.edgeDeltaAfter===0&&s.sky.seam.band>0,'actual local sky longitude repaired');
 assert.ok(s.roof?.roofVisible&&s.roof.ceilingsVisible&&s.roof.overheadNodes>50&&s.roof.overheadVisible===s.roof.overheadNodes);
 await page.evaluate(()=>{const a=window.__PINEWOOD_ARCHITECTURE_V164__;a.setComparison({view:'roofExterior',fill:true,enabled:true});a.setRoofVisible(false);});
 const cut=await page.evaluate(()=>window.__PINEWOOD_ARCHITECTURE_V164__.getState().roof);assert.equal(cut.roofVisible,false);assert.equal(cut.ceilingsVisible,false);assert.equal(cut.overheadVisible,0);
 await page.screenshot({path:dir+'/roof-cutaway.png',timeout:120000});
 await page.evaluate(()=>{const a=window.__PINEWOOD_ARCHITECTURE_V164__;a.setEnabled(false);a.setEnabled(true);});
 assert.equal((await page.evaluate(()=>window.__PINEWOOD_ARCHITECTURE_V164__.getState().roof)).overheadVisible,0,'cutaway survives reconstruction toggle');
 await page.evaluate(()=>window.__PINEWOOD_ARCHITECTURE_V164__.setRoofVisible(true));
 const restoredRoof=await page.evaluate(()=>window.__PINEWOOD_ARCHITECTURE_V164__.getState().roof);assert.equal(restoredRoof.overheadVisible,restoredRoof.overheadNodes);assert.ok(restoredRoof.roofVisible&&restoredRoof.ceilingsVisible);
 await page.screenshot({path:dir+'/roof-restored.png',timeout:120000});
 await writeFile(dir+'/cutaway-state.json',JSON.stringify({cut,restoredRoof,sky:s.sky},null,2));
 for(const view of ['stairUpper','annexExterior','rearRoof']){
  await page.evaluate(view=>window.__PINEWOOD_ARCHITECTURE_V164__.setComparison({view,fill:true,enabled:true}),view);
  await page.screenshot({path:dir+'/'+view+'-structural-rebuild.png',timeout:120000});
 }
 for(const view of ["arcadeInside","basementSpine","basementCross","adminOffice","fountain"])for(const fill of [true,false])for(const enabled of [false,true]){
  await page.evaluate(({view,fill,enabled})=>{const a=window.__PINEWOOD_ARCHITECTURE_V164__;a.setComparison({view,fill,enabled})},{view,fill,enabled});
  await page.screenshot({path:dir+'/'+view+'-'+(fill?'inspection':'ambient')+'-'+(enabled?'rebuild':'baseline')+'.png',timeout:120000});
 }
 const states=[];
 for(const mode of ['initial','A','AB','restored']){
  await page.evaluate(mode=>{window.__PINEWOOD_ARCHITECTURE_V164__.setComparison({view:'galleryJunction',fill:false,enabled:true,power:mode});},mode);
  const a=await page.evaluate(()=>window.__PINEWOOD_ARCHITECTURE_V164__.getPower());
  assert.equal(a.mode,mode);assert.ok(a.retired.every(x=>x.current===0&&!x.markerVisible&&!x.lightVisible));
  for(const x of a.samples){const expected=x.base*.90*(a.active.includes(x.id)?1:.16/4.5);assert.ok(Math.abs(x.current-expected)<1e-5);}
  for(const [i,id] of ['A','B','C'].entries())assert.ok(Math.abs(a.lens[i]-(a.active.includes(id)?1:.16))<1e-5);
  states.push(a);
  await page.screenshot({path:dir+'/power-'+mode+'.png',timeout:120000});
 }
 for(const mode of ['A','AB']){
  await page.evaluate(mode=>{window.__PINEWOOD_ARCHITECTURE_V164__.setComparison({view:'westNorth',fill:false,enabled:true,power:mode});},mode);
  await page.screenshot({path:dir+'/west-power-'+mode+'.png',timeout:120000});
 }
 await writeFile(dir+'/power-states.json',JSON.stringify(states,null,2));
 assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);assert.deepEqual(failed,[]);
 await writeFile(dir+'/manifest.json',JSON.stringify(s,null,2));console.log('V164_ARCHITECTURE_PASS '+JSON.stringify(s.manifest));
}finally{await browser.close();}
