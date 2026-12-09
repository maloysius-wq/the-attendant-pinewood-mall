import assert from 'node:assert/strict';import {chromium} from 'playwright';import {mkdir,writeFile} from 'node:fs/promises';
const origin='http://127.0.0.1:4173',dir='artifacts/menu-audio-v236';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const report={errors:[],remote:[],failed:[],checks:[]};
try{
 const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
 page.on('pageerror',e=>report.errors.push(String(e)));page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))report.remote.push(r.url());});page.on('requestfailed',r=>{if(/menu-v236/.test(r.url()))report.failed.push(r.url());});
 await page.goto(origin+'/?graphics=deep-analog&openingDisabled=1',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__PINEWOOD_MENU_AUDIO_V236_QA__?.state().assets.hover.ready>=3&&window.__PINEWOOD_MENU_AUDIO_V236_QA__.state().assets.click.ready>=3&&!!window.__PINEWOOD_V70_BRIDGE__,null,{timeout:150000});
 const get=()=>page.evaluate(()=>window.__PINEWOOD_MENU_AUDIO_V236_QA__.state());
 const waitStarted=(kind,n)=>page.waitForFunction(([k,v])=>window.__PINEWOOD_MENU_AUDIO_V236_QA__.state().counts[k].started>=v,[kind,n],{timeout:10000});
 let state=await get();assert.ok(Math.abs(state.assets.hover.duration-.012494)<.001);assert.ok(Math.abs(state.assets.click.duration-.513651)<.02);assert.ok(!state.assets.hover.loop&&!state.assets.click.loop);assert.equal(state.assets.hover.error,null);assert.equal(state.assets.click.error,null);
 async function hover(sel){await page.mouse.move(1250,690);const before=await get();await page.locator(sel).hover();await waitStarted('hover',before.counts.hover.started+1);const after=await get();assert.equal(after.counts.hover.requested,before.counts.hover.requested+1);return after;}
 async function click(sel){const before=await get();await page.locator(sel).click();await waitStarted('click',before.counts.click.started+1);const after=await get();assert.equal(after.counts.click.requested,before.counts.click.requested+1);return after;}
 await hover('#settingsBtn');
 const count=(await get()).counts.hover.requested;await page.locator('#settingsBtn').hover();assert.equal((await get()).counts.hover.requested,count);
 await click('#settingsBtn');await page.waitForFunction(()=>document.getElementById('settingsScreen').classList.contains('show'));
 await hover('#graphicsProfileV175');
 await hover('#titleSoundV235');
 await click('#titleSoundV235');
 // The environmental toggle only controls ambience, not interface cues.
 await hover('#jumpsBtn');await click('#jumpsBtn');
 await page.evaluate(()=>{const e=document.getElementById('volumeRange');e.value='0';e.dispatchEvent(new Event('input',{bubbles:true}));});
 const muted=(await get()).counts.hover.muted;await page.mouse.move(1250,690);await page.locator('#muzakBtn').hover();assert.equal((await get()).counts.hover.muted,muted+1);
 const muteClick=(await get()).counts.click.muted;await page.locator('#muzakBtn').click();assert.equal((await get()).counts.click.muted,muteClick+1);
 await page.evaluate(()=>{const e=document.getElementById('volumeRange');e.value='.6';e.dispatchEvent(new Event('input',{bubbles:true}));});
 await click('#settingsScreen [data-back]');await page.waitForFunction(()=>document.getElementById('titleScreen').classList.contains('show'));
 assert.equal((await get()).assets.click.volume,.6);
 await hover('#chaptersBtn');await click('#chaptersBtn');await page.waitForFunction(()=>document.getElementById('chaptersScreen').classList.contains('show'));
 const dynamic=page.locator('#chaptersList button:not(:disabled)').first();assert.ok(await dynamic.count());await page.mouse.move(1250,690);let before=await get();await dynamic.hover();await waitStarted('hover',before.counts.hover.started+1);
 await click('#chaptersScreen [data-back]');
 await hover('#journalBtn');await click('#journalBtn');await click('#journalScreen [data-back]');
 await hover('#creditsBtn');await click('#creditsBtn');await click('#creditsScreen [data-back]');
 // Programmatic native handoff clicks must not replay the menu effect.
 before=await get();await page.evaluate(()=>document.getElementById('continueBtn').dispatchEvent(new MouseEvent('click',{bubbles:true,button:0})));assert.equal((await get()).counts.click.requested,before.counts.click.requested);
 await page.waitForTimeout(600);state=await get();assert.ok(state.counts.hover.started>=8&&state.counts.click.started>=9);assert.equal(state.counts.hover.blocked,0);assert.equal(state.counts.click.blocked,0);assert.deepEqual(report.remote,[]);assert.deepEqual(report.failed,[]);assert.deepEqual(report.errors,[]);report.checks.push(state);console.log('V236_MENU_AUDIO_PASS '+JSON.stringify(state));
}finally{await writeFile(dir+'/report.json',JSON.stringify(report,null,2));await browser.close();}
