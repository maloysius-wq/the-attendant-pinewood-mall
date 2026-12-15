import {chromium} from 'playwright';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const dir='assets/ui/loading-v241',origin='http://127.0.0.1:4173';
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
 const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
 const errors=[],remote=[];p.on('pageerror',e=>errors.push(String(e)));p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))remote.push(r.url());});
 // Capture-only override: hide the obsolete V84 tree props rooted in planters.
 // Do not change the shared exterior renderer or any playable scene.
 const review=await readFile('review/architecture-v164/main.js','utf8');
 await p.route('**/review/architecture-v164/main.js',route=>route.fulfill({contentType:'text/javascript',body:review+'\nwindow.__loadingCaptureHidePlanterTrees=()=>{const removed=[];stage.world.traverse(o=>{if(o.userData?.planterIndex!==undefined&&o.userData?.parkingPropId){o.visible=false;removed.push(o.userData.parkingPropId)}});return removed;};'}));
 await p.goto(origin+'/review/architecture-v164/',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>{const s=window.__PINEWOOD_ARCHITECTURE_V164__?.getState();return s&&(s.ready||s.errors.length)},null,{timeout:540000,polling:500});
 const state=await p.evaluate(()=>window.__PINEWOOD_ARCHITECTURE_V164__.getState());assert.ok(state.ready,JSON.stringify(state.errors));assert.equal(state.source,'published');
 const omitted=await p.evaluate(()=>window.__loadingCaptureHidePlanterTrees());assert.ok(omitted.length>0,'expected obsolete planter tree props');
 const shot=await p.evaluate(()=>{const host=document.querySelector('#view');Object.assign(host.style,{position:'fixed',inset:'0',width:'1280px',height:'720px',minHeight:'0'});window.dispatchEvent(new Event('resize'));window.__PINEWOOD_ARCHITECTURE_V164__.setComparison({view:'frontElevation',fill:false,enabled:true});const canvas=host.querySelector('canvas');return {width:canvas.width,height:canvas.height,data:canvas.toDataURL('image/jpeg',.94)};});
 assert.equal(shot.width,1280);assert.equal(shot.height,720);assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
 const bytes=Buffer.from(shot.data.split(',')[1],'base64');assert.ok(bytes.length>20000);
 await mkdir(dir,{recursive:true});await writeFile(dir+'/pinewood-front.jpg',bytes);const meta={sourceCommit:'e9178ec0ef2d46242bcd9dcdfa3c1152d8bbf69e',view:'frontElevation',source:'published shared current opening exterior; review canvas only',fill:false,omittedPlanterTreeProps:omitted,width:shot.width,height:shot.height,sha256:createHash('sha256').update(bytes).digest('hex'),run:process.env.GITHUB_RUN_ID||null};await writeFile(dir+'/capture.json',JSON.stringify(meta,null,2)+'\n');console.log('V241_CAPTURE_PASS '+JSON.stringify(meta));
}finally{await browser.close();}
