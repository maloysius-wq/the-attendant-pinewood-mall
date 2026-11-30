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
 const s=await page.evaluate(()=>window.__PINEWOOD_ARCHITECTURE_V164__.getState());assert.ok(s.ready,JSON.stringify(s.errors));assert.equal(s.source,'published');assert.ok(s.manifest.parts>1800);assert.equal(s.manifest.area,2430);assert.equal(s.manifest.sections.length,12);assert.equal(s.manifest.columnCladding,54);assert.ok(s.manifest.wallFaces>0);assert.equal(s.manifest.atrium.trusses,5);assert.equal(s.manifest.atrium.workingLights,5);assert.ok(s.manifest.atrium.centerpiecePreserved);assert.equal(s.manifest.storefronts.fronts.length,7);assert.equal(s.manifest.storefronts.originalSigns,7);assert.equal(s.manifest.storefronts.corridorSigns,1);assert.ok(s.manifest.storefronts.parts>250);assert.equal(s.manifest.interiors.rooms.length,7);assert.equal(s.manifest.interiors.area,2461);assert.equal(s.manifest.interiors.sourceFixtures,35);assert.equal(s.manifest.interiors.fixtureCollisions,0);assert.equal(s.manifest.interiors.diningLights,2);assert.equal(s.manifest.interiors.attachedCeilingFinishes,1);assert.equal(s.manifest.interiors.coincidentCeilingArea,243);assert.equal(s.manifest.interiors.singleWorldGrid,true);const e=s.manifest.eastWing;assert.equal(e.area,747);assert.equal(e.sourceFixtures,8);assert.equal(e.workingFixtures,5);assert.equal(e.deadFixtures,3);assert.equal(e.sourceCabinets,3);assert.equal(e.sourceSigns,5);assert.equal(e.fixtureCollisions,0);assert.equal(e.ceilingSwaps,2);assert.equal(e.connectorFixtures,2);assert.equal(e.connectorWorking,1);assert.ok(e.parts>25);assert.ok(e.minimumOverhead>=3.08);const service=s.manifest.service;assert.equal(service.rooms.length,8);assert.equal(service.area,1594);assert.ok(Math.abs(service.shaftArea-69.5)<.001);assert.equal(service.sourceCells,5);assert.equal(service.sourceCabinets,5);assert.equal(service.fixtureCollisions,0);assert.ok(service.parts>50);assert.ok(service.minimumOverhead>=3.18-1e-5);const q=s.manifest.section;assert.equal(q.slabAssemblies,2);assert.equal(q.overlapArea,387);assert.ok(Math.abs(q.removedSlabVolume-66.78)<.001);assert.equal(q.wallPairs,7);assert.equal(q.stairs,2);assert.equal(q.stairTreads,54);assert.equal(q.levelCeilings,16);assert.equal(q.upperPublicFloorAdded,false);assert.equal(q.originalFloorTopsUnchanged,true);assert.equal(q.edgeClosures,7);assert.equal(q.hallFixtures,10);assert.equal(q.hallWorking,8);assert.equal(q.shaftRoofY,12.8);
 for(const view of ["adminHall","adminOffice","freightService","overlook","stairUpper","upperEast","foodSide","fountain"])for(const fill of [true,false])for(const enabled of [false,true]){
  await page.evaluate(({view,fill,enabled})=>{const a=window.__PINEWOOD_ARCHITECTURE_V164__;a.setComparison({view,fill,enabled})},{view,fill,enabled});
  await page.screenshot({path:dir+'/'+view+'-'+(fill?'inspection':'ambient')+'-'+(enabled?'rebuild':'baseline')+'.png',timeout:120000});
 }
 assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);assert.deepEqual(failed,[]);
 await writeFile(dir+'/manifest.json',JSON.stringify(s,null,2));console.log('V164_ARCHITECTURE_PASS '+JSON.stringify(s.manifest));
}finally{await browser.close();}
