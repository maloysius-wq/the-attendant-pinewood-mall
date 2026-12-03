/** Compare exact released revisions on one desktop CI host. No gameplay flag
 * manipulation, no manual WASD, no external runtime assets. */
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import {performance} from 'node:perf_hooks';
const label=process.argv[2],sha=process.argv[3],profile=process.argv[4]||'deep-analog',film=process.argv[5]==='film',origin='http://127.0.0.1:4173',dir='artifacts/v189-startup';
await mkdir(dir,{recursive:true});
const report={label,sha,profile,film,renderer:'Chromium SwiftShader, not owner GPU',checkpoints:{},errors:[],failed:[],remote:[],contextLoss:[]};
const out=dir+'/'+label+'-'+profile+(film?'-film':'')+'.json',started=performance.now();
async function checkpoint(name,data={}){report.checkpoints[name]={elapsedMs:Math.round(performance.now()-started),...data};await writeFile(out,JSON.stringify(report,null,2));console.log('V189 '+label+' '+profile+' '+name+' '+JSON.stringify(report.checkpoints[name]));}
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
try{
 const page=await browser.newPage({viewport:{width:1024,height:640},deviceScaleFactor:1});
 page.setDefaultTimeout(120000);
 await page.addInitScript(()=>{window.__v189Long=[];window.__v189Loss=[];window.__v194Gaps=[];let last=performance.now();setInterval(()=>{const now=performance.now(),gap=now-last;last=now;const stage=document.getElementById('loadingScreen')?.classList.contains('show')?'loading':document.getElementById('chapterScreen')?.classList.contains('show')?'chapter-screen':document.getElementById('titleScreen')?.classList.contains('show')?'title':'other';if(gap>250)window.__v194Gaps.push({now,gap,stage});},100);try{new PerformanceObserver(list=>{for(const e of list.getEntries()){if(window.__v189Long.length<2000)window.__v189Long.push({start:e.startTime,duration:e.duration});}}).observe({type:'longtask',buffered:true});}catch{}document.addEventListener('webglcontextlost',()=>window.__v189Loss.push(performance.now()),true);});
 page.on('pageerror',e=>{report.errors.push(String(e));console.error('V189_PAGE_ERROR '+label+' '+e);});
 page.on('console',m=>{if(m.type()==='error'){report.errors.push(m.text());console.error('V189_CONSOLE_ERROR '+label+' '+m.text());}});
 page.on('requestfailed',r=>report.failed.push(r.url()+' '+r.failure()?.errorText));
 page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))report.remote.push(r.url());});
 const cdp=await page.context().newCDPSession(page);await cdp.send('Performance.enable');await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:2000});await cdp.send('Profiler.start');
 const snapshot=()=>page.evaluate(()=>{const m=window.__PINEWOOD_V164_RUNTIME_QA__,g=window.__PINEWOOD_GRAPHICS_V175_QA__?.getState?.(),s=window.__PINEWOOD_CH1_PROGRESSION_V142_QA__?.getState?.();return {loading:{asset:document.getElementById('assetStatus')?.textContent,copy:document.getElementById('loadText')?.textContent,progress:document.getElementById('loadFill')?.style.width},scene:m?{meshes:m.meshes,lights:m.lights,instances:m.instances,loadMs:m.loadMs,mountMs:m.mountMs,loadStages:m.loadStages,budget:m.gameplayBudget}:null,graphics:g??null,state:s?{chapter:s.chapter,running:s.running,dead:s.dead,won:s.won,modal:s.modal,position:s.position}:null,longTasks:window.__v189Long.slice(),heartbeat:window.__v194Gaps.slice(),renderGate:window.__PINEWOOD_LOADING_V194_QA__?.getState?.()??null,checkout:window.__PINEWOOD_CHECKOUT_V188_QA__??null,contextLoss:window.__v189Loss.slice(),heap:performance.memory?{used:performance.memory.usedJSHeapSize,total:performance.memory.totalJSHeapSize,limit:performance.memory.jsHeapSizeLimit}:null};});
 const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x=>[x.name,x.value]));
 await checkpoint('browser-start');
 await page.goto(origin+'/?graphics='+profile+(film?'':'&openingDisabled=1')+'&chapter1QA=1&vestibuleQA=1&architectureQA=1',{waitUntil:'domcontentloaded',timeout:180000});
 await checkpoint('dom-ready');
 await page.waitForFunction(()=>!!window.__PINEWOOD_V70_BRIDGE__,null,{timeout:240000,polling:500});
 await checkpoint('menu-ready',{metrics:await metrics()});
 await page.locator('#newBtn').click();
 await checkpoint('new-shift-clicked');
 if(film){
  await page.waitForFunction(()=>window.__PINEWOOD_OPENING_V34__?.startupStatus?.state==='ready',null,{timeout:300000,polling:500});
  await checkpoint('cinematic-ready',{metrics:await metrics()});
  await page.evaluate(()=>{const q=window.__PINEWOOD_OPENING_V34__;q.seek(9);q.scrub(.6);});
  await page.evaluate(async()=>{for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);});
  await checkpoint('cinematic-interior',{metrics:await metrics()});
  await page.locator('[data-intro-skip]').click({timeout:120000});
  await checkpoint('cinematic-handoff',{metrics:await metrics()});
 }
 await Promise.race([page.waitForFunction(()=>window.__PINEWOOD_CH1_V137_QA__?.getState?.().chapter===1&&!!document.getElementById('chapterStartBtn')?.onclick&&!!window.__PINEWOOD_GRAPHICS_V175_QA__,null,{timeout:540000,polling:500}),new Promise((_,reject)=>page.once('pageerror',reject))]);
 await checkpoint('chapter-ready',{snapshot:await snapshot(),metrics:await metrics()});
 await page.evaluate(()=>document.getElementById('chapterStartBtn').click());
 await checkpoint('begin-clicked');
 await page.waitForFunction(()=>window.__PINEWOOD_CH1_PROGRESSION_V142_QA__?.getState?.().running===true,null,{timeout:180000,polling:500});
 await checkpoint('running',{snapshot:await snapshot(),metrics:await metrics()});
 async function frames(stage){
  const sample=await page.evaluate(async()=>{const stamps=[];for(let i=0;i<10;i++)stamps.push(await new Promise(requestAnimationFrame));const intervals=stamps.slice(3).map((x,i)=>x-stamps[i+2]);const sorted=[...intervals].sort((a,b)=>a-b);return {intervals,medianMs:sorted[Math.floor(sorted.length/2)],maxMs:Math.max(...intervals)};});
  await checkpoint(stage,{sample,snapshot:await snapshot(),metrics:await metrics()});
 }
 await frames('first-level-frames');
 await page.evaluate(()=>window.__PINEWOOD_V112_QA__.setPositionForTest(0,-96));
 await frames('gallery-frames');
 report.passed=report.errors.length===0&&report.remote.length===0&&(!film?report.checkpoints['gallery-frames'].snapshot.contextLoss.length===0:true);
 const end=report.checkpoints['gallery-frames'].snapshot;
 const start=report.checkpoints['chapter-ready'].snapshot;
 const gaps=end.heartbeat||[],loadGaps=start.heartbeat||[];
 const summary={maxLoadGapMs:Math.max(0,...loadGaps.map(g=>g.gap)),maxGapMs:Math.max(0,...gaps.map(g=>g.gap)),over5s:gaps.filter(g=>g.gap>=5000),maxLongTaskMs:Math.max(0,...end.longTasks.map(g=>g.duration)),gate:end.renderGate,stations:end.checkout?.stations?.length??0,supported:end.checkout?.stations?.every(s=>s.registerSupported)??null};
 if(label.startsWith('V195')||label.startsWith('V194'))report.passed=report.passed&&summary.stations===9&&summary.supported===true&&summary.gate?.skipped>0&&summary.gate?.rendered>0;
 const {profile:cpu}=await cdp.send('Profiler.stop');
 const nodes=new Map(cpu.nodes.map(n=>[n.id,n])),times=new Map();
 for(let i=0;i<cpu.samples.length;i++){const n=nodes.get(cpu.samples[i]);if(!n)continue;const f=n.callFrame,k=f.functionName+' @ '+f.url+':'+(f.lineNumber+1);times.set(k,(times.get(k)||0)+(cpu.timeDeltas[i]||0)/1000);}
 summary.cpuTop=[...times].sort((a,b)=>b[1]-a[1]).slice(0,25);
 await writeFile(dir+'/'+label+'-'+profile+(film?'-film':'')+'.cpuprofile',JSON.stringify(cpu));
 await checkpoint('responsiveness',summary);
 await checkpoint('complete',{passed:report.passed});
 if(!report.passed)process.exitCode=1;
}catch(e){report.error=String(e);await checkpoint('failure',{error:report.error});process.exitCode=1;}
finally{await writeFile(out,JSON.stringify(report,null,2));await browser.close();}
