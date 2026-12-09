import assert from 'node:assert/strict';import {chromium} from 'playwright';import {mkdir,writeFile} from 'node:fs/promises';
const origin='http://127.0.0.1:4173',dir='artifacts/loading-v238';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const report={errors:[],remote:[],failed:[],states:[]};
async function checkpoint(name,data){report.states.push({name,data});console.log('V238_CHECK '+name+' '+JSON.stringify(data));await writeFile(dir+'/report.json',JSON.stringify(report,null,2));}
try{
 const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
 page.on('pageerror',e=>report.errors.push(String(e)));page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))report.remote.push(r.url());});page.on('requestfailed',r=>{if(/loading-v238/.test(r.url()))report.failed.push(r.url());});
 await page.goto(origin+'/?graphics=deep-analog&vestibuleQA=1&chapter1QA=1',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>!!window.__PINEWOOD_V70_BRIDGE__&&document.getElementById('loadingScreen').querySelector('img').naturalWidth===1160,null,{timeout:150000});
 // Monitor the real loader, including stages that may be too brief for a
 // remote driver roundtrip, without editing its native load state.
 await page.evaluate(()=>{window.__V238_LOADING_OBSERVED__=[];const record=()=>{for(const [key,root]of [['native',document.getElementById('loadingScreen')],['intro',document.querySelector('[data-intro-preload]')]]){if(!root||!root.getClientRects().length)continue;const visible=key==='native'?root.classList.contains('show'):!root.hidden&&!document.getElementById('pwm-opening').hidden;if(!visible)continue;const track=root.querySelector('.load-track-v238'),fill=root.querySelector('.load-fill-v238'),pct=root.querySelector('.load-pct-v238'),status=root.querySelector('.load-status-v238,.load-failure-v238');const image=root.querySelector('img'),logo=root.querySelector('.load-logo-v238');const r=track.getBoundingClientRect(),s=status.getBoundingClientRect(),style=getComputedStyle(track);const sample={key,percent:Number(track.getAttribute('aria-valuenow')),label:pct.textContent,width:fill.style.width,photo:image.naturalWidth,logo:logo.textContent,barHeight:r.height,barTop:r.top,barBottom:r.bottom,statusHidden:s.width<=1&&s.height<=1,background:style.backgroundColor,source:image.getAttribute('src')};const last=window.__V238_LOADING_OBSERVED__.at(-1);if(!last||last.key!==key||last.percent!==sample.percent||last.width!==sample.width||last.photo!==sample.photo)window.__V238_LOADING_OBSERVED__.push(sample);}};const o=new MutationObserver(()=>queueMicrotask(record));o.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','style','aria-valuenow']});});
 await page.locator('#newBtn').click({timeout:120000});
 await page.waitForFunction(()=>window.__PINEWOOD_OPENING_V34__?.active&&document.querySelector('[data-intro-preload]')?.getClientRects().length,null,{timeout:120000});
 const shot=await page.evaluate(()=>{const root=document.querySelector('[data-intro-preload]');return {photo:root.querySelector('img').naturalWidth,percent:root.querySelector('[role=progressbar]').getAttribute('aria-valuenow'),skip:getComputedStyle(root.querySelector('[data-intro-preload-skip]')).visibility,statusWidth:root.querySelector('.load-failure-v238').getBoundingClientRect().width,logoFont:getComputedStyle(root.querySelector('.load-logo-v238')).fontFamily,logoFilter:getComputedStyle(root.querySelector('.name')).filter};});
 assert.equal(shot.photo,1160);assert.equal(shot.statusWidth,1);assert.equal(shot.skip,'visible');assert.match(shot.logoFont,/Georgia/);assert.match(shot.logoFilter,/loading-distress-v238/);await checkpoint('opening-preload',shot);
 // Capture while real preparation is active; do not require slow natural
 // completion here (existing cinematic gates exercise it).
 await page.screenshot({path:dir+'/opening-loader.png',timeout:90000});
 await page.evaluate(()=>document.querySelector('[data-intro-preload-skip]').click());
 await page.waitForFunction(()=>document.getElementById('chapterScreen').classList.contains('show'),null,{timeout:230000,polling:500});
 const observed=await page.evaluate(()=>window.__V238_LOADING_OBSERVED__);
 const native=observed.filter(s=>s.key==='native'),intro=observed.filter(s=>s.key==='intro');assert.ok(intro.length>0);assert.ok(native.length>0);
 for(const s of [...intro,...native]){assert.ok(s.percent>=0&&s.percent<=100);assert.equal(s.photo,1160);assert.match(s.logo,/THEATTENDANTPINEWOOD MALL/);assert.equal(s.barHeight,2);assert.ok(s.statusHidden);assert.equal(s.source,'./assets/ui/loading-v238/pinewood-front.jpg');}
 assert.ok(native.some(s=>s.percent>=68),'native actual progress never reached construction milestone');assert.ok(native.some(s=>s.percent>=92),'native actual progress never reached final milestone');
 await checkpoint('actual-load-stages',{intro:intro.map(s=>s.percent),native:native.map(s=>s.percent)});
 await page.locator('#chapterQuitBtn').click();await page.waitForFunction(()=>document.getElementById('titleScreen').classList.contains('show'),null,{timeout:60000});
 // Continue re-enters the real native chapter loader, not the opening.
 await page.locator('#continueBtn').click({timeout:120000});
 await page.waitForFunction(()=>document.getElementById('loadingScreen').classList.contains('show')||document.getElementById('chapterScreen').classList.contains('show'),null,{timeout:150000});
 await page.waitForFunction(()=>document.getElementById('chapterScreen').classList.contains('show'),null,{timeout:230000,polling:500});assert.equal(await page.evaluate(()=>window.__PINEWOOD_OPENING_V34__?.active),false);
 const all=await page.evaluate(()=>window.__V238_LOADING_OBSERVED__);assert.ok(all.length>observed.length);await checkpoint('continue',{count:all.length,stages:all.filter(s=>s.key==='native').map(s=>s.percent)});
 // A deterministic visual inspection of both loading presentations at a
 // fixed value, AFTER actual transition verification. No runtime save edit.
 await page.evaluate(()=>{const chapter=document.getElementById('chapterScreen'),root=document.getElementById('loadingScreen');chapter.classList.remove('show');root.classList.add('show');document.getElementById('loadFill').style.width='68%';});
 await page.waitForFunction(()=>document.getElementById('loadPctV238').textContent==='68%');await page.screenshot({path:dir+'/native-loader-68.png',timeout:90000});
 const design=await page.evaluate(()=>{const root=document.getElementById('loadingScreen');return {status:root.querySelector('#loadText').getBoundingClientRect().width,bar:root.querySelector('#loadBar').getBoundingClientRect().height,percent:root.querySelector('#loadPctV238').textContent,logo:root.querySelector('.load-logo-v238').getBoundingClientRect().width,photo:root.querySelector('img').naturalWidth};});
 assert.equal(design.status,1);assert.equal(design.bar,2);assert.equal(design.percent,'68%');assert.equal(design.photo,1160);
 await checkpoint('native-design',design);assert.deepEqual(report.errors,[]);assert.deepEqual(report.remote,[]);assert.deepEqual(report.failed,[]);console.log('V238_LOADING_PASS');
}finally{await writeFile(dir+'/report.json',JSON.stringify(report,null,2));await browser.close();}
