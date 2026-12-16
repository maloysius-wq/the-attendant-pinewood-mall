import {chromium} from 'playwright';import assert from 'node:assert/strict';import {mkdir,writeFile,readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
const origin='http://127.0.0.1:4173',dir='artifacts/title-v235';await mkdir(dir,{recursive:true});
const manifest=JSON.parse(await readFile('review/menu-v234/assets.json','utf8'));
for(const [key,path] of Object.entries(manifest)){assert.ok(!path.includes('://')&&!path.startsWith('/')&&!path.includes('..'));assert.ok((await readFile(path)).length>0,key);}
assert.equal(createHash('sha256').update(await readFile(manifest.creepyAmbience)).digest('hex'),'c1f5338da76f3348074419ad8237f97e420af52ec875f9ddc748eadad9ec9871');
const b=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});const report={errors:[],remote:[],checks:[]};
try{
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
 p.on('pageerror',e=>report.errors.push(String(e)));p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))report.remote.push(r.url());});
 await p.goto(origin+'/review/menu-v234/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__MENU_V234__?.state().ready,null,{timeout:120000});
 const baseline=await p.evaluate(()=>{window.__MENU_V234__.seek(0);return window.__MENU_V234__.luma().map(r=>r.mean);});await p.screenshot({path:dir+'/approved.png'});
 // Hold an actual title texture request to exercise the partially mounted
 // renderer case, not merely a synthetic loading class.
 let releaseTexture;const textureGate=new Promise(resolve=>{releaseTexture=resolve;});
 let textureHeld=false;
 const textureURL=origin+'/'+manifest.floor;
 await p.route(textureURL,async route=>{textureHeld=true;await textureGate;await route.continue();});
 let pending;
 try{
  await p.goto(origin+'/?graphics=deep-analog&vestibuleQA=1&chapter1QA=1',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.querySelector('#titleRoomV235 canvas'),null,{timeout:120000});
  for(let i=0;i<100&&!textureHeld;i++)await p.waitForTimeout(20);
  assert.ok(textureHeld,'actual first texture request held');
  pending=await p.evaluate(()=>{const title=document.getElementById('titleScreen'),menu=document.getElementById('menu');return {stage:title.dataset.titleStageV243,inert:menu.inert,busy:title.getAttribute('aria-busy'),background:getComputedStyle(title).backgroundColor,parts:['menu','titleRoomV235','assetStatus','titleLoadingV235'].map(id=>getComputedStyle(document.getElementById(id)).visibility)};});
  assert.equal(pending.stage,'loading');assert.ok(pending.inert);assert.equal(pending.busy,'true');assert.equal(pending.background,'rgb(0, 0, 0)');assert.ok(pending.parts.every(v=>v==='hidden'));
  const spinner=await p.evaluate(()=>{const n=document.getElementById('titleBootV249'),ring=n.querySelector('.boot-ring-v249'),r=ring.getBoundingClientRect(),s=getComputedStyle(ring);return {display:getComputedStyle(n).display,label:n.textContent.trim(),animation:s.animationName,center:[r.x+r.width/2,r.y+r.height/2],viewport:[innerWidth,innerHeight],chapterLoader:getComputedStyle(document.getElementById('loadingScreen')).display};});
  assert.equal(spinner.display,'grid');assert.equal(spinner.label,'Loading');assert.equal(spinner.animation,'boot-spin-v249');assert.ok(Math.abs(spinner.center[0]-spinner.viewport[0]/2)<1&&Math.abs(spinner.center[1]-spinner.viewport[1]/2)<25);assert.equal(spinner.chapterLoader,'none');
  await p.screenshot({path:dir+'/v249-title-waiting.png'});
  await p.emulateMedia({reducedMotion:'reduce'});assert.equal(await p.locator('#titleBootV249 .boot-ring-v249').evaluate(e=>getComputedStyle(e).animationName),'none');await p.emulateMedia({reducedMotion:'no-preference'});pending.spinner=spinner;
 }finally{releaseTexture();}
 const q=()=>p.evaluate(()=>window.__PINEWOOD_TITLE_V235_QA__.state());
 const titleReady=()=>p.waitForFunction(()=>{const s=window.__PINEWOOD_TITLE_V235_QA__?.state();return s?.stage==='ready'&&s.scene?.ready&&s.scene.frameCount>0&&!s.menuInert;},null,{timeout:150000});
 await titleReady();await p.waitForFunction(()=>!!window.__PINEWOOD_V70_BRIDGE__,null,{timeout:180000});
 const revealed=await p.evaluate(()=>({stage:document.getElementById('titleScreen').dataset.titleStageV243,busy:document.getElementById('titleScreen').getAttribute('aria-busy'),menu:getComputedStyle(document.getElementById('menu')).visibility,room:getComputedStyle(document.getElementById('titleRoomV235')).visibility,font:[...document.fonts].filter(f=>f.family.includes('Pinewood VCR OSD')).map(f=>f.status)}));
 assert.equal(await p.locator('#titleBootV249').evaluate(e=>getComputedStyle(e).display),'none');assert.equal(revealed.stage,'ready');assert.equal(revealed.busy,'false');assert.equal(revealed.menu,'visible');assert.equal(revealed.room,'visible');assert.ok(revealed.font.includes('loaded'));
 console.log('V243_TITLE_ATOMIC_REVEAL '+JSON.stringify({pending,revealed}));
 const a=await q();assert.deepEqual(a.scene.render,[480,270]);assert.equal(a.canvas,1);assert.equal(a.scene.eyes,2);assert.equal(a.scene.locations.length,4);assert.equal(a.scene.indirectFloor,.38);assert.ok(a.scene.models.filter(m=>m.id==='shelf').every(m=>m.finish.every(f=>f.role==='metal-shelf')));
 const luma=await p.evaluate(()=>window.__PINEWOOD_TITLE_V235_QA__.seek(0));console.log('V235_FRAMEBUFFER '+JSON.stringify({baseline,luma}));assert.ok(luma.every((x,i)=>Math.abs(x-baseline[i])<.25));
 const fonts=await p.evaluate(async()=>{await document.fonts.load('400 30px "Pinewood VCR OSD"');return [...document.querySelectorAll('#titleScreen nav button')].map(b=>({id:b.id,font:getComputedStyle(b).fontFamily,fit:b.scrollWidth<=b.clientWidth+1}));});assert.equal(fonts.length,6);assert.ok(fonts.every(f=>f.fit&&f.font.includes('Pinewood VCR OSD')));await p.screenshot({path:dir+'/live-title.png'});
 await p.keyboard.press('End');assert.equal(await p.locator('#titleScreen nav button.selected').getAttribute('id'),'creditsBtn');await p.keyboard.press('Home');assert.equal(await p.locator('#titleScreen nav button.selected').getAttribute('id'),'newBtn');
 await p.waitForFunction(()=>window.__PINEWOOD_TITLE_V235_QA__.state().scene?.audio.looping,null,{timeout:30000});assert.ok(Math.abs((await q()).scene.audio.duration-13.587)<.1);
 for(const [button,screen] of [['settingsBtn','settingsScreen'],['chaptersBtn','chaptersScreen'],['journalBtn','journalScreen'],['creditsBtn','creditsScreen']]){
  await p.locator('#'+button).click();await p.waitForFunction(id=>document.getElementById(id).classList.contains('show'),screen,{timeout:30000});
  const state=await q();assert.equal(state.scene.visible,false);assert.equal(state.canvas,1);const count=state.scene.frameCount;
  if(screen==='settingsScreen'){await p.locator('#titleMotionV235').uncheck();await p.locator('#titleSoundV235').uncheck();assert.equal((await q()).scene.motion,false);assert.equal((await q()).scene.audio.nodes,0);await p.locator('#titleMotionV235').check();await p.locator('#titleSoundV235').check();}
  await p.waitForTimeout(120);assert.equal((await q()).scene.frameCount,count);
  if(screen==='chaptersScreen')assert.ok((await p.locator('#chaptersList').textContent()).trim().length>0);
  await p.locator('#'+screen+' [data-back]').click();await p.waitForFunction(()=>window.__PINEWOOD_TITLE_V235_QA__.state().scene?.visible);
  assert.equal((await q()).attempts,1);
 }
 await p.locator('#newBtn').click();await p.waitForFunction(()=>window.__PINEWOOD_OPENING_V34__?.active===true,null,{timeout:90000});
 const during=await q();assert.equal(during.canvas,0);assert.equal(during.scene,null);assert.ok(during.lastReleased.disposed&&during.lastReleased.audio.nodes===0);
 await p.evaluate(()=>{const e=document.querySelector('[data-intro-preload-skip]');e.click();});
 await p.waitForFunction(()=>document.getElementById('chapterScreen').classList.contains('show'),null,{timeout:180000});assert.equal((await q()).canvas,0);assert.equal((await q()).scene,null);
 await p.locator('#chapterQuitBtn').click();await titleReady();const returned=await q();assert.equal(returned.canvas,1);assert.equal(returned.attempts,2);assert.equal(returned.scene.audio.nodes,0);await p.screenshot({path:dir+'/returned-title.png'});
 report.checks.push({fonts,baseline,luma,during,returned,pending,revealed});assert.deepEqual(report.errors,[]);assert.deepEqual(report.remote,[]);console.log('V235_TITLE_PASS '+JSON.stringify({baseline,luma,releases:returned.releases,attempts:returned.attempts,fonts}));
}finally{await writeFile(dir+'/report.json',JSON.stringify(report,null,2));await b.close();}
