import assert from 'node:assert/strict';import {chromium} from 'playwright';import {mkdir,writeFile} from 'node:fs/promises';
const origin='http://127.0.0.1:4173',dir='artifacts/title-start-v237';await mkdir(dir,{recursive:true});
const b=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const report={errors:[],remote:[],failed:[],runs:[]};
try{
 for(const scenario of ['newBtn','continueBtn']){
  const context=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1});
  if(scenario==='continueBtn')await context.addInitScript(()=>{localStorage.setItem('pinewood_attendant_reborn_v1',JSON.stringify({started:true,unlockedChapter:0,lastChapter:0,settings:{volume:.7}}));});
  const p=await context.newPage();
  p.on('pageerror',e=>report.errors.push(String(e)));p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))report.remote.push(r.url());});p.on('requestfailed',r=>{if(/menu-v23[67]/.test(r.url()))report.failed.push(r.url());});
  await p.goto(origin+'/?graphics=deep-analog&vestibuleQA=1&chapter1QA=1',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>!!window.__PINEWOOD_V70_BRIDGE__&&window.__PINEWOOD_TITLE_V235_QA__?.state().scene?.ready&&window.__PINEWOOD_MENU_AUDIO_V236_QA__?.state().assets.start.ready>=3&&(window.__PINEWOOD_MENU_AUDIO_V236_QA__.state().decodedStartDuration!==null||window.__PINEWOOD_MENU_AUDIO_V236_QA__.state().pairError!==null),null,{timeout:150000});
  const get=()=>p.evaluate(()=>window.__PINEWOOD_MENU_AUDIO_V236_QA__.state());
  const start=await get();console.log('V237_AUDIO_DURATION '+JSON.stringify({scenario,media:start.assets.start.duration,decoded:start.decodedStartDuration,error:start.pairError}));assert.equal(start.pairError,null);assert.ok(start.decodedStartDuration!==null&&Math.abs(start.decodedStartDuration-3.00154)<.05);assert.equal(start.assets.start.loop,false);assert.equal(start.assets.start.error,null);
  if(scenario==='newBtn'){
   assert.ok(await p.locator('#continueBtn').isDisabled());
   await p.locator('#settingsBtn').click();await p.locator('#settingsScreen [data-back]').click();
   assert.equal((await get()).counts.start.requested,0);
  }else assert.ok(await p.locator('#continueBtn').isEnabled());
  await p.keyboard.press('Home');await p.waitForFunction(()=>window.__PINEWOOD_TITLE_V235_QA__.state().scene?.audio.looping,null,{timeout:30000});
  const before=await get(),button=p.locator('#'+scenario),rect=await button.boundingBox();
  await p.evaluate(()=>{window.__V237_FADE_SAMPLES__=[];const sample=()=>{const s=window.__PINEWOOD_MENU_AUDIO_V236_QA__.state(),t=s.transition;if(t?.phase==='fade-out'){const ambient=window.__PINEWOOD_TITLE_V235_QA__.state().scene?.audio;window.__V237_FADE_SAMPLES__.push({opacity:t.opacity,ambience:ambient?.fadeFactor,replayed:t.replayed,elapsed:performance.now()-t.began});}if(!s.previousTransition&&!s.transition?.handedOff)requestAnimationFrame(sample);};requestAnimationFrame(sample);});
  await button.click();await p.waitForFunction(()=>window.__PINEWOOD_MENU_AUDIO_V236_QA__.state().transition?.phase==='fade-out');
  const early=await get();assert.equal(early.transition.target,scenario);assert.equal(early.counts.start.requested,before.counts.start.requested+1);assert.equal(early.counts.click.requested,before.counts.click.requested+1);assert.equal(early.transition.replayed,false);assert.ok(early.transition.opacity<1);
  assert.equal(await p.locator('#titleScreen').evaluate(e=>e.inert),true);
  await p.mouse.click(rect.x+rect.width/2,rect.y+rect.height/2);await p.keyboard.press('Enter');
  await p.waitForFunction(()=>window.__V237_FADE_SAMPLES__.some(s=>s.opacity>.2&&s.opacity<.95&&s.ambience>0&&s.ambience<.8),null,{timeout:6000,polling:50});
  const samples=await p.evaluate(()=>window.__V237_FADE_SAMPLES__);const mid=samples.find(s=>s.opacity>.2&&s.opacity<.95&&s.ambience>0&&s.ambience<.8);console.log('V237_MIDPOINT '+JSON.stringify({scenario,mid,samples:samples.length}));assert.ok(mid&&!mid.replayed);assert.equal((await get()).transitionCount,1);
  await p.waitForFunction(()=>window.__PINEWOOD_MENU_AUDIO_V236_QA__.state().previousTransition?.handedOff&&window.__PINEWOOD_MENU_AUDIO_V236_QA__.state().curtainHidden,null,{timeout:90000});
  const after=await get(),tr=after.previousTransition;assert.equal(tr.target,scenario);assert.ok(tr.handedOff&&tr.replayed&&!tr.error);assert.ok(tr.blackAt-tr.began>=2900);assert.ok(tr.dispatchedAt>=tr.blackAt);assert.ok(tr.finishedAt-tr.destinationAt>=500);
  assert.equal(after.counts.start.requested,before.counts.start.requested+1);assert.equal(after.counts.click.requested,before.counts.click.requested+1);assert.equal(after.counts.start.started,before.counts.start.started+1);assert.equal(after.counts.click.started,before.counts.click.started+1);const pair=after.events.filter(e=>e.target===scenario&&(e.kind==='click'||e.kind==='start')).slice(-2);assert.equal(pair.length,2);assert.equal(typeof pair[0].scheduledAt,'number');assert.equal(pair[0].scheduledAt,pair[1].scheduledAt);
  assert.ok(after.curtainHidden&&!after.transition);assert.equal(await p.locator('#titleScreen').evaluate(e=>e.inert),false);
  if(scenario==='newBtn'){
   await p.waitForFunction(()=>window.__PINEWOOD_OPENING_V34__?.active,null,{timeout:90000});
   await p.evaluate(()=>document.querySelector('[data-intro-preload-skip]').click());
   await p.waitForFunction(()=>document.getElementById('chapterScreen').classList.contains('show'),null,{timeout:180000});
  }else{
   assert.equal(await p.evaluate(()=>window.__PINEWOOD_OPENING_V34__?.active),false);
   await p.waitForFunction(()=>document.getElementById('chapterScreen').classList.contains('show'),null,{timeout:180000});
  }
  const cleaned=await p.evaluate(()=>window.__PINEWOOD_TITLE_V235_QA__.state());assert.equal(cleaned.canvas,0);assert.equal(cleaned.scene,null);assert.ok(cleaned.lastReleased.disposed&&cleaned.lastReleased.audio.nodes===0);
  await p.locator('#chapterQuitBtn').click();await p.waitForFunction(()=>window.__PINEWOOD_TITLE_V235_QA__.state().scene?.ready,null,{timeout:150000});
  assert.equal(await p.locator('#titleStartFadeV237').evaluate(e=>e.hidden),true);const returned=await p.evaluate(()=>window.__PINEWOOD_TITLE_V235_QA__.state());assert.equal(returned.scene.audio.fadeFactor,1);assert.equal(returned.canvas,1);
  const evidence={scenario,duration:start.decodedStartDuration,mediaDuration:start.assets.start.duration,fadeMs:tr.blackAt-tr.began,revealMs:tr.finishedAt-tr.destinationAt,midOpacity:mid.opacity,midAmbience:mid.ambience,clicks:after.counts.click.started-before.counts.click.started,bass:after.counts.start.started-before.counts.start.started};report.runs.push(evidence);console.log('V237_TRANSITION '+JSON.stringify(evidence));
  await context.close();
 }
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.remote,[]);assert.deepEqual(report.failed,[]);console.log('V237_START_PASS '+JSON.stringify(report.runs));
}finally{await writeFile(dir+'/report.json',JSON.stringify(report,null,2));await b.close();}
