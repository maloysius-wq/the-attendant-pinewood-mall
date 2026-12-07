/** V152: original 1440x900 first-person E freight to authentic B1 Renee radio.
 * Reuses the established real V142 source-facing QA to avoid synthetic worlds.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const origin='http://127.0.0.1:4173',dir='artifacts/v152-real-chapter-handoff';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:[
 '--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader',
 '--enable-unsafe-swiftshader','--disable-dev-shm-usage',
 '--autoplay-policy=no-user-gesture-required'
]});
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
 page.setDefaultTimeout(90000);
 const errors=[],failed=[],remote=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('requestfailed',r=>failed.push(r.url()+' '+r.failure()?.errorText));
 page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin))remote.push(r.url())});
 await page.goto(origin+'/?graphics=deep-analog&openingDisabled=1&chapter1QA=1&vestibuleQA=1&architectureQA=1',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>!!window.__PINEWOOD_V70_BRIDGE__,null,{timeout:230000});
 await page.locator('#newBtn').click();
 await page.waitForFunction(()=>window.__PINEWOOD_CH1_PROGRESSION_V142_QA__?.getState?.().chapter===1&&
  !!window.__PINEWOOD_HANDOFF_V152__&&!!document.getElementById('chapterStartBtn')?.onclick,null,{timeout:540000,polling:500});
 await page.evaluate(()=>document.getElementById('chapterStartBtn').click());
 const q=fn=>page.evaluate(fn);
 const initial=await q(()=>({
  state:window.__PINEWOOD_CH1_PROGRESSION_V142_QA__.getState(),
  handoff:{...window.__PINEWOOD_HANDOFF_V152__}
 }));
 assert.equal(initial.state.chapter,1);
 assert.equal(initial.state.running,true);
 assert.ok(initial.handoff.chapterResets>=1);
 assert.equal(initial.handoff.epoch,initial.handoff.chapterResets);

 const key=await q(()=>window.__PINEWOOD_CH1_PROGRESSION_V142_QA__.collect('key','Master Service Key'));
 assert.equal(key.sourceCollected,true);
 const panels=[];
 for(const id of ['A','B','C']){
  const result=await page.evaluate(id=>window.__PINEWOOD_CH1_PROGRESSION_V142_QA__.activate(id),id);
  panels.push({id,breakers:result.operated.breakers,wall:result.aimed.wall});
 }
 assert.deepEqual(panels.map(x=>x.breakers),[1,2,3]);
 const call=await q(()=>window.__PINEWOOD_CH1_PROGRESSION_V142_QA__.callFreight());
 assert.equal(call.aimed.targetReal,true);
 assert.equal(call.after.elevator.state,'opening');
 const opened=await q(()=>window.__PINEWOOD_CH1_PROGRESSION_V142_QA__.advanceElevator(31,.04));
 assert.equal(opened.elevator.state,'waiting');
 const entered=await q(()=>window.__PINEWOOD_CH1_PROGRESSION_V142_QA__.enterRealCab());
 assert.ok(entered.path.length>12);
 assert.equal(entered.after.elevator.state,'closing');
 const completed=await q(()=>window.__PINEWOOD_CH1_PROGRESSION_V142_QA__.advanceElevator(105,.04));
 assert.equal(completed.won,true);
 assert.equal(completed.ui.screen,'chapterScreen');
 const before=await q(()=>({...window.__PINEWOOD_HANDOFF_V152__}));
 await page.screenshot({path:dir+'/original-freight-end.png',animations:'disabled',timeout:120000});
 await page.evaluate(()=>document.getElementById('chapterStartBtn').click());
 try{
  await page.waitForFunction(()=>{const state=window.__PINEWOOD_V112_QA__?.getState?.();return state?.chapter===2&&state.y<0&&window.__PINEWOOD_HANDOFF_V152__?.chapterResets>=2&&document.getElementById('chapterScreen')?.classList.contains('show')&&!document.getElementById('loadingScreen')?.classList.contains('show')&&typeof document.getElementById('chapterStartBtn')?.onclick==='function';},null,{timeout:540000,polling:500});
 }catch(error){
  const transition=await q(()=>({state:window.__PINEWOOD_V112_QA__?.getState?.(),handoff:window.__PINEWOOD_HANDOFF_V152__,screen:document.querySelector('.screen.show')?.id,loading:document.getElementById('loadText')?.textContent,gate:window.__PINEWOOD_LOADING_V194_QA__?.getState?.()}));
  await writeFile(dir+'/b1-transition-diagnostic.json',JSON.stringify({transition,errors,failed},null,2));console.error('V195_B1_TRANSITION '+JSON.stringify(transition));throw error;
 }
 const b1=await q(()=>({
  scene:window.__PINEWOOD_V112_QA__.getState(),
  handoff:{...window.__PINEWOOD_HANDOFF_V152__},
  title:document.getElementById('chapterTitle')?.textContent,
  screen:document.querySelector('.screen.show')?.id||null
 }));
 assert.equal(b1.scene.chapter,2);
 assert.ok(b1.scene.y<0,'authored Chapter 2 must be below ground');
 assert.equal(b1.handoff.chapterResets,initial.handoff.chapterResets+1);
 assert.equal(b1.handoff.epoch,b1.handoff.chapterResets);
 assert.ok(b1.handoff.epoch>before.epoch);
 await page.waitForFunction(()=>document.getElementById('chapterScreen')?.classList.contains('show'),
  null,{timeout:30000});
 const b1Button=await q(()=>({
  text:document.getElementById('chapterStartBtn')?.textContent,
  bound:typeof document.getElementById('chapterStartBtn')?.onclick,
  visible:document.getElementById('chapterScreen')?.classList.contains('show')
 }));
 assert.equal(b1Button.bound,'function','original Chapter 2 begin handler must exist');
 await page.evaluate(()=>document.getElementById('chapterStartBtn').click());
 const voiceProbe=()=>q(()=>({
  chapter:window.__PINEWOOD_V112_QA__?.getState?.(),
  gameplay:window.__PINEWOOD_CH1_PROGRESSION_V142_QA__?.getState?.(),
  handoff:{...window.__PINEWOOD_HANDOFF_V152__},
  audio:{...window.__PINEWOOD_AUDIO_V27__},
  scheduler:window.__PINEWOOD_HANDOFF_V152_QA__?.inspect(),
  subtitles:[...document.querySelectorAll('[id*="subtitle"],[class*="subtitle"]')].slice(0,8)
    .map(x=>({id:x.id,text:x.textContent?.slice(0,280),class:x.className})),
  visibleScreen:document.querySelector('.screen.show')?.id||null,
  button:{onclick:typeof document.getElementById('chapterStartBtn')?.onclick},
  assetStatus:document.getElementById('assetStatus')?.textContent
 }));
 const afterBegin=await voiceProbe();
 assert.ok(afterBegin.scheduler,'original scheduler diagnostics must be present');
 assert.equal(afterBegin.scheduler.chapter,2);
 assert.equal(afterBegin.scheduler.running,true);
 // On software-rendered CI a real game frame can be much longer than the
 // capped simulation delta. Exercise only the genuine source story scheduler
 // for 1.2 simulated seconds; do not call the audio playback hook directly.
 const stepped=await q(()=>window.__PINEWOOD_HANDOFF_V152_QA__.stepStory(30,.04));
 console.log('V152_ORIGINAL_SCHEDULER_STEP '+JSON.stringify({before:afterBegin.scheduler,after:stepped}));
 assert.ok(stepped.time>=afterBegin.scheduler.time+1.19);
 for(const id of ['GAVIN-TICKET','LS-04']){
  const pickup=stepped.pickups.find(o=>o.id===id);
  assert.ok(pickup,'missing original basement pickup '+id);
  assert.ok(pickup.floor<0&&pickup.base>=pickup.floor&&pickup.base<pickup.floor+2,'incorrect original bobbing baseline '+JSON.stringify(pickup));
  assert.ok(Math.abs(pickup.y-pickup.base)<.4,'original pickup has left its basement floor '+JSON.stringify(pickup));
 }
 console.log('V152_B1_AFTER_NATIVE_BEGIN '+JSON.stringify({b1Button,afterBegin}).slice(0,5000));
 try{
  await page.waitForFunction(()=>window.__PINEWOOD_AUDIO_V27__?.lastCharacter?.id==='ch2_start',
   null,{timeout:240000,polling:350});
 }catch(error){
  const diagnostic={error:String(error),b1Button,afterBegin,stepped,afterWait:await voiceProbe(),
   errors,failed,remote};
  await writeFile(dir+'/b1-voice-diagnostic.json',JSON.stringify(diagnostic,null,2));
  console.error('V152_B1_VOICE_DIAGNOSTIC '+JSON.stringify(diagnostic).slice(0,12500));
  throw error;
 }
 const voice=await q(()=>({
  line:window.__PINEWOOD_AUDIO_V27__.lastCharacter,
  handoff:{...window.__PINEWOOD_HANDOFF_V152__},
  chapter:window.__PINEWOOD_V112_QA__.getState(),
  subtitle:document.getElementById('subtitle')?.textContent||''
 }));
 assert.equal(voice.line.id,'ch2_start');
 assert.ok(voice.line.expectedDuration>5,'the real recorded dialogue must be decoded');
 await page.waitForFunction(()=>{const v=window.__PINEWOOD_AUDIO_V27__?.lastCharacter;return v?.id==='ch2_start'&&v.ended===true;},null,{timeout:240000,polling:500});
 const ended=await q(()=>({...window.__PINEWOOD_AUDIO_V27__.lastCharacter}));
 assert.equal(ended.endedNaturally,true,'Chapter 2 recorded opening must finish naturally');
 assert.equal(voice.chapter.chapter,2);
 assert.equal(voice.handoff.epoch,b1.handoff.epoch,'speech must not trigger another reset');
 await page.screenshot({path:dir+'/original-below-grade-radio.png',animations:'disabled',timeout:120000});
 // Native original E on each real B1 target. Deterministic camera placement
 // requires a route through the current original navigation graph; it does
 // not certify every intervening movement step (a separate traversal check).
 const b1State=()=>q(()=>window.__PINEWOOD_HANDOFF_V152_QA__.basementState());
 const use=async(type,id)=>{
  const aimed=await page.evaluate(({type,id})=>window.__PINEWOOD_HANDOFF_V152_QA__.aimB1(type,id),{type,id});
  assert.ok(aimed.distance>0&&aimed.distance<=2.45,'source interaction ray must hit '+id);
  await page.keyboard.press('e');
  const state=await b1State();
  console.log('V152_NATIVE_B1_E '+JSON.stringify({id,aimed,state}).slice(0,2600));
  return {aimed,state};
 };
 const basementInitial=await b1State();
 assert.equal(basementInitial.keyVisible,false);
 assert.ok(basementInitial.waterY< -4,'water is on the original basement floor');
 const earlyLift=await use('door','north-service-lift');assert.equal(earlyLift.state.lift.open,false);assert.equal(earlyLift.state.won,false);
 await page.screenshot({path:dir+'/north-service-lift-locked.png',animations:'disabled',timeout:120000});
 const denied=await use('breaker','D');
 assert.equal(denied.state.breakers,0,'cannot reset D before isolating feeder');
 const feeder=await use('ch2_control_v21','feeder');
 assert.equal(feeder.state.feeder,true);
 const d=await use('breaker','D');
 assert.equal(d.state.breakers,1);
 const pump=await use('ch2_control_v21','pump');
 assert.equal(pump.state.pump,true);
 const drained=await q(()=>window.__PINEWOOD_HANDOFF_V152_QA__.stepDrain(230,.04));
 assert.equal(drained.drained,true);
 assert.equal(drained.floodDisabled,true);
 assert.ok(drained.waterY< -4.3&&drained.waterY> -4.6,'drain surface stays at B1 elevation');
 const e=await use('breaker','E');
 assert.equal(e.state.breakers,2);
 const noCardLift=await use('door','north-service-lift');assert.equal(noCardLift.state.lift.open,false);assert.equal(noCardLift.state.won,false);
 const gavin=await use('journal','GAVIN-TICKET');
 assert.equal(gavin.state.gavinFound,true);
 assert.equal(gavin.state.evidence['GAVIN-TICKET'],true);
 assert.equal(gavin.state.people.gavin,'body_found');
 assert.equal(gavin.state.keyVisible,true);
 const ls04=await use('journal','LS-04');
 assert.equal(ls04.state.evidence['LS-04'],true);
 const card=await use('key','Security Keycard');
 assert.equal(card.state.keys,1);
 assert.equal(card.state.pickups.find(x=>x.id==='Security Keycard')?.collected,true);
 const persisted=await q(()=>JSON.parse(localStorage.getItem('pinewood_attendant_reborn_v1')||'{}'));
 for(const id of ['GAVIN-TICKET','LS-04']){
  assert.equal(persisted.story?.evidence?.[id],true);
  assert.ok(persisted.journal?.[id]);
 }
 const acceptedLift=await use('door','north-service-lift');assert.equal(acceptedLift.state.lift.open,true);assert.equal(acceptedLift.state.dead,false);
 await page.waitForFunction(()=>document.getElementById('chapterScreen')?.classList.contains('show'),null,{timeout:90000});
 await page.evaluate(()=>document.getElementById('chapterStartBtn').click());
 await page.waitForFunction(()=>{const s=window.__PINEWOOD_V112_QA__?.getState?.();return s?.chapter===3&&s.y>0&&s.x>=29&&s.x<=46&&s.z>=-115&&s.z<=-101&&document.getElementById('chapterScreen')?.classList.contains('show')&&!document.getElementById('loadingScreen')?.classList.contains('show');},null,{timeout:240000,polling:500});
 const security=await q(()=>window.__PINEWOOD_V112_QA__.getState());assert.equal(security.chapter,3);assert.ok(security.y>0&&security.x>=29&&security.x<=46&&security.z>=-115&&security.z<=-101,'Chapter 3 spawns in original Security on G');
 await page.screenshot({path:dir+'/north-service-lift-security-arrival.png',animations:'disabled',timeout:120000});
 const basement={basementInitial,earlyLift,denied,feeder,d,pump,drained,e,noCardLift,gavin,ls04,card,acceptedLift,security};
 await writeFile(dir+'/basement-native-e.json',JSON.stringify(basement,null,2));
 await page.screenshot({path:dir+'/original-basement-keycard.png',animations:'disabled',timeout:120000});
 console.log('V152_NATIVE_B1_E_PASS '+JSON.stringify({relays:card.state.breakers,drained,keys:card.state.keys,gavin:card.state.gavinFound,evidence:card.state.evidence}));
 const genuineFailed=failed.filter(x=>!/furniture_shop_loop\.ogg net::ERR_ABORTED$/.test(x));
 const result={initial:{chapter:initial.state.chapter,handoff:initial.handoff},
  panels,call:{state:call.after.elevator.state},entered:entered.path.length,
  completed:{won:completed.won,screen:completed.ui.screen},
  before,b1,voice,ended,stepped,basement,errors,remote,failed:genuineFailed};
 await writeFile(dir+'/report.json',JSON.stringify(result,null,2));
 assert.deepEqual(errors,[]);
 assert.deepEqual(remote,[]);
 assert.deepEqual(genuineFailed,[]);
 console.log('V152_ORIGINAL_CH1_TO_CH2_VOICE_PASS '+JSON.stringify({
  genuineFreightE:true,genuineB1:voice.chapter.chapter,
  b1Y:voice.chapter.y,oldChapterVoiceInvalidated:b1.handoff.epoch>before.epoch,
  openingReneeVoice:voice.line.id,endedNaturally:ended.endedNaturally,basementPickups:stepped.pickups,errors,remote,failed:genuineFailed
 }));
}finally{await browser.close();}
