import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const origin='http://127.0.0.1:4173',dir='artifacts/security-optics-v239';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const report={errors:[],remote:[],checks:[]};
async function check(name,details){report.checks.push({name,details});console.log('V239_CHECK '+name+' '+JSON.stringify(details));await writeFile(dir+'/report.json',JSON.stringify(report,null,2));}
try{
 const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
 p.on('pageerror',e=>report.errors.push(String(e)));
 p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))report.remote.push(r.url());});
 await p.goto(origin+'/?graphics=deep-analog&vestibuleQA=1&chapter1QA=1',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>!!window.__PINEWOOD_V70_BRIDGE__,null,{timeout:150000});
 const initial=await p.evaluate(async()=>{await document.fonts.load('400 20px "Pinewood VCR OSD"');return {font:document.fonts.check('400 20px "Pinewood VCR OSD"'),hud:getComputedStyle(document.getElementById('hud')).fontFamily,menu:getComputedStyle(document.querySelector('#titleScreen nav button')).fontFamily,visibility:getComputedStyle(document.getElementById('hud')).visibility,ids:['hud','chapterName','objective','inventory','staminaFill','breathFill','sanityFill','hint','crosshair'].map(id=>document.querySelectorAll('#'+id).length)}});
 assert.ok(initial.font);assert.match(initial.hud,/Pinewood VCR OSD/);assert.match(initial.menu,/Pinewood VCR OSD/);assert.equal(initial.visibility,'hidden');assert.ok(initial.ids.every(v=>v===1));await check('native-contract',initial);
 await p.locator('#newBtn').click({timeout:120000});
 await p.waitForFunction(()=>window.__PINEWOOD_OPENING_V34__?.active&&document.querySelector('[data-intro-preload]')?.getClientRects().length,null,{timeout:120000});
 await p.evaluate(()=>document.querySelector('[data-intro-preload-skip]').click());
 await p.waitForFunction(()=>document.getElementById('chapterScreen').classList.contains('show')&&typeof document.getElementById('chapterStartBtn').onclick==='function',null,{timeout:230000,polling:500});
 assert.equal(await p.locator('#hud').evaluate(e=>getComputedStyle(e).visibility),'hidden');
 assert.equal(await p.locator('#loadingScreen').evaluate(e=>getComputedStyle(e).display),'block');
 assert.equal(await p.locator('#loadPctV238').textContent(),'100%');
 assert.equal(await p.locator('#chapterScreen .panel').count(),0);
 await p.evaluate(()=>{window.__hudEntryV240=[];const h=document.getElementById('hud');for(const type of ['animationstart','animationend'])h.addEventListener(type,e=>{if(e.target===h&&e.animationName==='hud-entry-v240')window.__hudEntryV240.push({type,elapsed:e.elapsedTime,opacity:getComputedStyle(h).opacity,duration:getComputedStyle(h).animationDuration});});});
 await p.locator('#chapterStartBtn').click({timeout:120000});
 await p.waitForFunction(()=>!document.querySelector('.screen.show')&&document.getElementById('objective').textContent.includes('WORK ORDER')&&document.getElementById('opticsInventoryV239').textContent.includes('KEYS'),null,{timeout:120000});
 const live=await p.evaluate(()=>({objective:document.getElementById('objective').textContent,inventory:document.getElementById('inventory').textContent,displayed:document.getElementById('opticsInventoryV239').textContent,visibility:getComputedStyle(document.getElementById('hud')).visibility,meters:[...document.querySelectorAll('.optics-meter')].map(e=>({stat:e.dataset.stat,value:e.getAttribute('aria-valuenow'),ring:getComputedStyle(e.querySelector('.optics-ring')).backgroundImage,rect:e.getBoundingClientRect().toJSON()}))}));
 assert.equal(live.visibility,'visible');assert.equal(live.meters.length,3);for(const m of live.meters){assert.ok(Number(m.value)>=0&&Number(m.value)<=100);assert.match(m.ring,/conic-gradient/);assert.ok(m.rect.width>=58&&m.rect.width<=70&&m.rect.bottom<=720);}
 await p.waitForFunction(()=>window.__hudEntryV240.some(e=>e.type==='animationend'),null,{timeout:20000});
 const entry=await p.evaluate(()=>({events:window.__hudEntryV240,opacity:getComputedStyle(document.getElementById('hud')).opacity,decorations:document.querySelectorAll('#hud .optics-lens,#hud .optics-corner,#hud .optics-tagline,#hud .optics-label').length,objectiveSize:parseFloat(getComputedStyle(document.getElementById('objective')).fontSize),inventorySize:parseFloat(getComputedStyle(document.querySelector('.optics-inventory')).fontSize)}));
 assert.equal(entry.decorations,0);assert.equal(entry.events.length,2);assert.equal(entry.events[1].elapsed,1);assert.equal(entry.opacity,'1');assert.ok(entry.objectiveSize<=14&&entry.inventorySize<=13);await check('compact-entry-v240',entry);
 await check('actual-gameplay',live);await p.screenshot({path:dir+'/actual-gameplay.png',timeout:90000});
 // Real game objective transition through the existing local-only QA interface.
 const state=await p.evaluate(()=>window.__PINEWOOD_CH1_V137_QA__.operateNextActualCircuitForTest());
 assert.equal(state.current,1);assert.match(await p.locator('#objective').textContent(),/1\/3/);await check('real-breaker',state);
 // Isolate presentation from the gameplay loop on the native pause screen.
 await p.keyboard.press('Escape');await p.waitForFunction(()=>!!document.querySelector('.screen.show'),null,{timeout:60000});
 assert.equal(await p.locator('#hud').evaluate(e=>getComputedStyle(e).visibility),'hidden');

 // V244: actual native pause, local font, four controls and no explanatory copy.
 await p.waitForFunction(()=>document.getElementById('pauseScreen').classList.contains('show'));
 const pause=await p.evaluate(async()=>{
  const root=document.getElementById('pauseScreen');
  const faces=await document.fonts.load('400 30px "Pinewood VCR OSD"');
  return {text:root.innerText.trim(),heading:root.querySelector('h1').innerText,
   buttons:[...root.querySelectorAll('button')].map(b=>({id:b.id,font:getComputedStyle(b).fontFamily,rect:b.getBoundingClientRect().toJSON()})),
   loaded:faces.length>0&&faces.every(f=>f.status==='loaded'),
   animation:getComputedStyle(root).animationDuration,
   panel:getComputedStyle(root.querySelector('.panel')).backgroundColor};
 });
 assert.equal(pause.heading,'PAUSED');assert.ok(pause.loaded);assert.equal(pause.animation,'0.18s');assert.equal(pause.panel,'rgba(0, 0, 0, 0)');
 assert.deepEqual(pause.buttons.map(b=>b.id),['resumeBtn','pauseJournalBtn','restartBtn','quitBtn']);
 assert.equal(pause.text.replace(/\s+/g,' ').toUpperCase(),'PAUSED RESUME JOURNAL RESTART CHAPTER QUIT TO TITLE');
 assert.ok(pause.buttons.every(b=>b.font.includes('Pinewood VCR OSD')&&b.rect.bottom<=720&&b.rect.top>=0&&b.rect.width>0));
 await p.locator('#pauseJournalBtn').hover();
 await p.waitForFunction(()=>window.__PINEWOOD_MENU_AUDIO_V236_QA__?.state().events.some(e=>e.kind==='hover'&&e.target==='pauseJournalBtn'));
 await p.waitForFunction(()=>getComputedStyle(document.getElementById('pauseJournalBtn'),'::before').opacity==='1');
 await p.mouse.move(5,5);
 await p.screenshot({path:dir+'/v244-crimson-dread.png',timeout:90000,animations:'disabled'});
 await p.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await p.locator('#pauseScreen').evaluate(e=>getComputedStyle(e).animationName),'none');
 await p.emulateMedia({reducedMotion:'no-preference'});
 await check('V244-pause-presentation',pause);
 await p.locator('#resumeBtn').click();
 assert.ok(await p.evaluate(()=>window.__PINEWOOD_MENU_AUDIO_V236_QA__.state().events.some(e=>e.kind==='click'&&e.target==='resumeBtn')));
 await p.waitForFunction(()=>!document.querySelector('.screen.show'),null,{timeout:60000});
 assert.equal(await p.locator('#hud').evaluate(e=>getComputedStyle(e).opacity),'1');
 assert.equal(await p.evaluate(()=>window.__hudEntryV240.length),2);
 await p.keyboard.press('Escape');await p.waitForFunction(()=>!!document.querySelector('.screen.show'),null,{timeout:60000});
 const synthetic=await p.evaluate(async()=>{for(const [id,n]of [['staminaFill',42],['breathFill',17],['sanityFill',12]])document.getElementById(id).style.width=n+'%';document.getElementById('inventory').textContent='Keys 2   •   Decoys 1   •   Flashlight OFF   •   SERVICE KEY VERIFIED';await new Promise(requestAnimationFrame);return {values:[...document.querySelectorAll('.optics-meter')].map(e=>[e.getAttribute('aria-valuenow'),e.dataset.danger,e.querySelector('.optics-value').textContent]),warning:!document.querySelector('.optics-warning').hidden,inventory:document.getElementById('opticsInventoryV239').textContent}});
 assert.deepEqual(synthetic.values,[['42','false','42%'],['17','true','17%'],['12','true','12%']]);assert.ok(synthetic.warning);assert.match(synthetic.inventory,/SERVICE KEY VERIFIED/);await check('presentation-fixture',synthetic);
 // Compare shared opening CSS against gameplay captions in a paused fixture.
 const captionStyles=await p.evaluate(async()=>{
  const root=document.getElementById('subtitle'),speaker=document.getElementById('speaker'),text=document.getElementById('subtitleText'),opening=document.getElementById('pwm-caption');
  await document.fonts.load('400 23px "Pinewood VCR OSD"');
  const read=e=>{const s=getComputedStyle(e);return {font:s.font,color:s.color,background:s.backgroundColor,shadow:s.boxShadow,padding:s.padding,transform:s.textTransform,spacing:s.letterSpacing};};
  const results=[];const original={cls:root.className,speaker:speaker.textContent,text:text.textContent};
  for(const name of ['RENEE WARD','DISPATCH','PCAS','INTERCOM','RENEE?','RENEE / UNKNOWN','LOG','PA SYSTEM']){
   root.className='show '+(name==='PCAS'||name==='INTERCOM'||name==='PA SYSTEM'?'intercom':'radio');speaker.textContent=name;text.textContent='Contractor Fourteen. Keep moving.';await new Promise(requestAnimationFrame);
   results.push({name,style:root.dataset.captionStyleV242||null,prefix:document.getElementById('captionPrefixV242').textContent,appearance:read(root.querySelector('.gameplay-caption-v242')),textFont:getComputedStyle(text).fontFamily});
  }
  root.className=original.cls;speaker.textContent=original.speaker;text.textContent=original.text;return {opening:read(opening),results};
 });
 const variants=captionStyles.results;assert.deepEqual(variants.map(v=>v.style),['renee','renee','pcas','pcas','renee','renee',null,'pcas']);
 assert.deepEqual(variants[0].appearance,captionStyles.opening);assert.deepEqual(variants[1].appearance,captionStyles.opening);
 assert.equal(variants[2].appearance.color,'rgb(229, 112, 131)');assert.equal(variants[3].appearance.color,variants[2].appearance.color);
 assert.equal(variants[2].appearance.font,captionStyles.opening.font);assert.equal(variants[4].prefix,'RENEE?: ');assert.equal(variants[5].prefix,'RENEE / UNKNOWN: ');assert.equal(variants[6].prefix,'');assert.equal(variants[7].prefix,'PA SYSTEM: ');
 await check('V242-caption-parity',captionStyles);
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.remote,[]);console.log('V239_OPTICS_PASS');
}finally{await writeFile(dir+'/report.json',JSON.stringify(report,null,2));await browser.close();}
