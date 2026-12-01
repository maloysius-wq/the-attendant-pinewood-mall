import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';

const candidate=process.env.PINEWOOD_V164_CANDIDATE!=='0';
const origin='http://127.0.0.1:4173',dir=candidate?'artifacts/v164-cinematic-candidate':'cinematic-v71-artifacts';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:[
 '--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader',
 '--enable-unsafe-swiftshader','--disable-dev-shm-usage',
 '--autoplay-policy=no-user-gesture-required'
]});
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const errors=[],remote=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{
  if(/^https?:/.test(r.url())&&!r.url().startsWith(origin))remote.push(r.url());
 });
 const startup=performance.now();
 await page.goto(origin+'/review/the-call-v34/'+(candidate?'':'?architectureV164=0'),{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>!!document.querySelector('#newBtn')&&!!window.__PINEWOOD_OPENING_V34__,null,{timeout:60000});
 await page.locator('#newBtn').click();
 await page.waitForFunction(()=>window.__PINEWOOD_OPENING_V34__?.startupStatus?.state==='ready',null,{timeout:candidate?540000:150000,polling:500});
 // Use the real user-visible Pause control to freeze the last rendered
 // frame before capture. The live RAF loop otherwise saturates SwiftShader
 // while Chromium's screenshot compositor waits indefinitely. Resume the
 // same film afterward, with all existing camera and timing assertions.
 async function snap(name){
  if(!candidate)return page.screenshot({timeout:90000,animations:'disabled',path:dir+'/'+name});
  await page.evaluate(()=>{const b=document.querySelector('[data-intro-pause]');if(!b)throw Error('Missing film Pause control');if(b.getAttribute('aria-pressed')!=='true')b.click();});
  try{
   assert.equal(await page.evaluate(()=>document.querySelector('[data-intro-pause]')?.getAttribute('aria-pressed')),'true');
   return await page.screenshot({timeout:180000,animations:'disabled',path:dir+'/'+name});
  }finally{await page.evaluate(()=>{const b=document.querySelector('[data-intro-pause]');if(b?.getAttribute('aria-pressed')==='true')b.click();});}
 }
 const initial=await page.evaluate(()=>{
  const qa=window.__PINEWOOD_OPENING_V34__;
  return{startup:qa.startupStatus,world:qa.cinematicWorld,
   clock:qa.dashboardClock,facade:qa.environmentV37?.facadeV65,
   landscape:qa.environmentV37?.landscape,sky:qa.environmentV37?.sky,rain:qa.sceneStats?.rainParticles,
   css:getComputedStyle(document.querySelector('#pwm-opening')).userSelect};
 });
 assert.equal(initial.startup.firstFrameRendered,true);
 assert.equal(initial.world.interiorReady,true);
 assert.equal(initial.world.architectureVersion,candidate?164:null);
 if(candidate){
  assert.equal(initial.world.architectureStageAttached,true);
  assert.ok(initial.sky?.seam?.edgeDeltaAfter===0&&initial.sky.seam.band>0,'actual candidate storm sky wraps');
  for(const list of Object.values(initial.world.architectureCircuits))for(const s of list)assert.ok(Math.abs(s.current-s.original*(s.kind==='light'?.16/4.5:.16))<1e-5,'film starts in actual unpowered state');
 }
 const bootMs=performance.now()-startup;
 assert.ok(initial.world.uniqueLicensedModels>=10);
 assert.equal(initial.clock?.time,'12:47 AM');
 assert.equal(initial.clock.importedCarPreserved,true);
 assert.equal(initial.css,'none');
 assert.equal(initial.rain,1500);
 assert.equal(initial.facade.mainEntranceBoarded,true);
 assert.ok(initial.facade.boardingPlankCount<=20,'simplified haphazard entrance boards');
 const planters=initial.landscape.positions.map(p=>p.x);
 for(let i=0;i<4;i++)assert.ok(Math.abs((planters[i]+planters[7-i])/2+10.5)<.001);
 await writeFile(dir+'/initial-state.json',JSON.stringify({candidate,bootMs,initial},null,2));
 await snap('01-dashboard-clock.png');
 await page.evaluate(()=>{const q=window.__PINEWOOD_OPENING_V34__;q.seek(7);q.scrub(.97);});
 if(candidate)await page.waitForFunction(()=>{const x=window.__PINEWOOD_OPENING_V34__?.accessPad;return x?.pressed>=2&&x.pressed<=3;},null,{timeout:120000,polling:500});else await page.waitForTimeout(600);
 const entry=await page.evaluate(()=>window.__PINEWOOD_OPENING_V34__.accessPad);
 assert.ok(entry.pressed>=2&&entry.pressed<=3,'key presses follow the spoken directions');
 await snap('02-access-keypad.png');
 await page.evaluate(()=>{const q=window.__PINEWOOD_OPENING_V34__;q.seek(8);q.scrub(.8);});
 if(candidate)await page.waitForFunction(()=>window.__PINEWOOD_OPENING_V34__?.accessPad?.granted===true,null,{timeout:120000,polling:500});else await page.waitForTimeout(500);
 const granted=await page.evaluate(()=>window.__PINEWOOD_OPENING_V34__.accessPad);
 assert.equal(granted.granted,true,'entry confirms before Renee acknowledges it');
 await page.evaluate(()=>{const q=window.__PINEWOOD_OPENING_V34__;q.seek(9);q.scrub(.94);});
 if(candidate)await page.waitForFunction(()=>{const q=window.__PINEWOOD_OPENING_V34__,p=q?.cameraPosition;return q?.cinematicWorld?.mode==='unified-mall'&&p?.[0]>9&&p[0]<16&&p[2]<-22.5&&p[2]>-43;},null,{timeout:120000,polling:500});else await page.waitForTimeout(950);
 const vestibule=await page.evaluate(()=>{
  const q=window.__PINEWOOD_OPENING_V34__;
  return {world:q.cinematicWorld,eye:q.cameraPosition};
 });
 assert.equal(vestibule.world.mode,'unified-mall');
 assert.ok(vestibule.eye[0]>9&&vestibule.eye[0]<16&&vestibule.eye[2]<-22.5&&vestibule.eye[2]>-43,
  'camera must remain inside physical contractor vestibule');
 await snap('03-vestibule.png');
 await page.evaluate(()=>{const q=window.__PINEWOOD_OPENING_V34__;q.seek(10);q.scrub(.94);});
 if(candidate)await page.waitForFunction(()=>{const p=window.__PINEWOOD_OPENING_V34__?.cameraPosition;return p&&Math.abs(p[0]-12.5)<.005&&Math.abs(p[1]-1.7)<.005&&Math.abs(p[2]+32.75)<.005;},null,{timeout:120000,polling:500});else await page.waitForTimeout(950);
 const inside=await page.evaluate(()=>{
  const q=window.__PINEWOOD_OPENING_V34__;
  return {...q.cinematicWorld,eye:q.cameraPosition,forward:q.cameraDirection,
   fireDoor:q.vestibuleInnerDoorV112};
 });
 assert.equal(inside.mode,'unified-mall','inside must render canonical v69 mall');
 assert.ok(Math.abs(inside.eye[0]-12.5)<.005&&Math.abs(inside.eye[1]-1.7)<.005&&
  Math.abs(inside.eye[2]+32.75)<.005,
  'last cinematic shot must be the exact middle of the vestibule');
 assert.ok(Math.abs(inside.forward[0])<.005&&Math.abs(inside.forward[1])<.005&&
  Math.abs(inside.forward[2]+1)<.005,
  'player faces straight toward the closed fire door at chapter handoff');
 assert.equal(inside.fireDoor?.closed,true,'real hinged inner fire door stays shut until gameplay');
 assert.equal(inside.fireDoor?.portal?.z,-43,'door uses actual measured atrium passage');
 await writeFile(dir+'/handoff-state.json',JSON.stringify({entry,granted,vestibule,inside},null,2));
 await snap('04-closed-inner-fire-door-handoff.png');
 assert.deepEqual(errors,[],'no browser errors');
 assert.deepEqual(remote,[],'all runtime assets local');
 await writeFile(dir+'/status.json',JSON.stringify({candidate,bootMs,initial,entry,granted,inside,errors,remote},null,2));
 console.log('CINEMATIC_V71_DESKTOP_PASS '+JSON.stringify({interior:inside,clock:initial.clock,boardCount:initial.facade.boardingPlankCount,errors,remote}));
 await page.close();
}finally{await browser.close();}
