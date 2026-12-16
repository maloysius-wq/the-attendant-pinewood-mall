import {chromium} from 'playwright';import assert from 'node:assert/strict';import {mkdir,writeFile} from 'node:fs/promises';
const dir='artifacts/v178-opening',origin='http://127.0.0.1:4173';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});const report={errors:[],remote:[],checks:[]};
try{const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});page.on('pageerror',e=>report.errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))report.remote.push(r.url());});
await page.goto(origin+'/?openingDisabled=1',{waitUntil:'domcontentloaded'});
const parity=await page.evaluate(async()=>{
 const T=await import('/vendor/three/build/three.module.js'),{createSelectiveDetailV198}=await import('/opening/selective-detail-v198.js');
 const renderer=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
 const scene=new T.Scene();scene.background=new T.Color(0x18242a);scene.fog=new T.FogExp2(0x18242a,.08);
 const camera=new T.PerspectiveCamera(55,16/9,.1,100);camera.position.set(0,0,0);camera.lookAt(0,0,-1);
 scene.add(new T.AmbientLight(0xffffff,.7));const light=new T.DirectionalLight(0xffddbb,1.4);light.position.set(0,3,2);scene.add(light);
 const m=new T.MeshStandardMaterial({color:0xcfc9a7,roughness:.9});
 const geom=new T.PlaneGeometry(3,3);
 const left=new T.Mesh(geom,m),right=new T.Mesh(geom,m);left.position.set(-2,0,-10);right.position.set(2,0,-10);right.userData.detailSurfaceV198='test';scene.add(left,right);
 const glass=new T.Mesh(new T.PlaneGeometry(10,5),new T.MeshBasicMaterial({color:0x335566,transparent:true,opacity:.35,depthWrite:false}));glass.position.z=-5;scene.add(glass);
 const detail=createSelectiveDetailV198(renderer,'deep-analog',true);detail.resize(1280,720,1);detail.register(scene);
 function sample(o){const p=o.position.clone().project(camera),gl=renderer.getContext(),rgba=new Uint8Array(4);gl.readPixels(Math.round((p.x+1)*gl.drawingBufferWidth/2),Math.round((p.y+1)*gl.drawingBufferHeight/2),1,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba);return Array.from(rgba);}
 const samples=[];for(const fog of [.01,.12])for(const intensity of [.25,1.4])for(const visible of [false,true]){scene.fog.density=fog;light.intensity=intensity;glass.visible=visible;detail.draw(scene,camera);samples.push({fog,intensity,glass:visible,base:sample(left),sharp:sample(right)});}
 const state=detail.getState();detail.dispose();renderer.dispose();renderer.forceContextLoss();return {samples,state};
});
for(const s of parity.samples)assert.ok(s.base.slice(0,3).every((v,i)=>Math.abs(v-s.sharp[i])<=5),'sharp surface atmosphere mismatch '+JSON.stringify(s));
assert.ok(parity.samples[0].base.some((v,i)=>Math.abs(v-parity.samples[1].base[i])>5),'glass actually changes pixels');
assert.ok(parity.samples[0].base.some((v,i)=>Math.abs(v-parity.samples[4].base[i])>5),'fog actually changes pixels');
console.log('V199_COLOR_PARITY '+JSON.stringify(parity));report.parity=parity;
await page.goto(origin+'/?graphics=deep-analog&architectureQA=1&chapter1QA=1&vestibuleQA=1',{waitUntil:'domcontentloaded'});await page.locator('#newBtn').click({timeout:120000});
await page.waitForFunction(()=>window.__PINEWOOD_OPENING_V34__?.startupStatus?.state==='ready',null,{timeout:180000});
await page.waitForFunction(()=>{const a=window.__PINEWOOD_OPENING_V34__?.audioStatus;return a?.available&&a.source?.startsWith('blob:')&&a.time>0;},null,{timeout:30000});
const actualRadio=await page.evaluate(()=>({audio:window.__PINEWOOD_OPENING_V34__.audioStatus,timing:window.__PINEWOOD_OPENING_V34__.captionTiming}));
assert.equal(actualRadio.timing.source,'media');assert.equal(actualRadio.audio.volume,.2625);report.radioV245=actualRadio;
const get=()=>page.evaluate(()=>{const q=window.__PINEWOOD_OPENING_V34__;return {cue:q.cue,weather:q.atmosphereV178,graphics:q.graphicsV175,eye:q.eyeMotion};});
async function shot(index,fraction,label){await page.evaluate(([i,f])=>{const q=window.__PINEWOOD_OPENING_V34__;q.seek(i);q.scrub(f);},[index,fraction]);await page.waitForTimeout(1800);const s=await get();report.checks.push({label,...s});console.log('V178 '+label+' '+JSON.stringify(s));await page.screenshot({path:dir+'/'+label+'.png',timeout:90000});return s;}
const a=await shot(0,.1,'driver');assert.equal(a.weather.storm.count,1500);assert.ok(a.weather.storm.speeds.every(v=>v>=12&&v<30),'actual opening rain uses doubled fall speed');assert.ok(a.weather.surroundings.buildings>=20);assert.equal(a.weather.steps.loaded,4);assert.equal(a.weather.steps.played.length,0);
const assertFixed=s=>{assert.equal(s.weather.detail,'deep-analog');assert.deepEqual(s.graphics.worldBuffer,[480,270]);assert.deepEqual(s.graphics.buffer,[960,540]);assert.deepEqual(s.graphics.outputBuffer,[960,540]);assert.ok(s.graphics.enabled);assert.ok(s.graphics.surfaces.includes('dashboard-clock')&&s.graphics.surfaces.includes('phone-display')&&s.graphics.surfaces.includes('keypad-display')&&s.graphics.surfaces.includes('mall-sign'));};
assertFixed(a);assert.ok(a.graphics.sharedLinearComposite);assert.ok(a.graphics.atmosphereSurfaces>0);assert.ok(a.graphics.detailCalls.worldAtmosphere>0);
const p=await shot(0,.65,'phone');assertFixed(p);assert.ok(p.graphics.detailCalls.phone>0);
const c=await shot(1,.4,'clock');assertFixed(c);assert.ok(c.graphics.detailCalls.world>0);
const l=await shot(4,.75,'rainy-lot');assertFixed(l);assert.ok(l.weather.storm.visible);assert.ok(l.graphics.detailCalls.worldAtmosphere>0);
const k=await shot(6,.91,'keypad');assertFixed(k);assert.ok(k.graphics.detailCalls.world>0);
const indoor=await shot(8,.6,'inside');assert.equal(indoor.weather.storm.visible,false);assert.equal(indoor.weather.fog,.012);assertFixed(indoor);assert.equal(indoor.weather.filmLighting.exteriorGain,0);assert.equal(indoor.weather.filmLighting.exteriorActive,0);assert.ok(a.weather.filmLighting.exteriorActive>0);
const end=await shot(8,.97,'concourse-reveal');assertFixed(end);assert.ok(end.eye.innerDoorOpen>.9);
const final=await page.evaluate(()=>{const q=window.__PINEWOOD_OPENING_V34__;return {total:q.total,position:q.cameraPosition,door:q.vestibuleInnerDoorV112,visibility:q.performanceV166.visibility,font:getComputedStyle(document.getElementById('pwm-caption')).fontFamily,caption:document.getElementById('pwm-caption').textContent};});
assert.equal(final.total,9);assert.deepEqual(final.position,[10,1.7,-41.4]);assert.ok(final.door.openFraction>.9&&final.visibility.concourseVisible);assert.equal(end.weather.filmLighting.exteriorGain,0);assert.equal(end.weather.filmLighting.exteriorActive,0);assert.match(final.font,/Pinewood VCR OSD/);console.log('V202_FINAL_FILM '+JSON.stringify(final));
// Play the entire final cue on its original media clock, not a fake finish.
await page.evaluate(()=>window.__PINEWOOD_OPENING_V34__.seek(8));
await page.waitForFunction(()=>{const q=window.__PINEWOOD_V112_QA__?.getState?.();return !window.__PINEWOOD_OPENING_V34__?.active&&q?.concoursePrewarm?.complete&&q.concoursePrewarm.completedFilm&&q.x===10&&q.z===-41.4&&document.getElementById('chapterScreen')?.classList.contains('show');},null,{timeout:540000,polling:500});
const handoff=await page.evaluate(()=>window.__PINEWOOD_V112_QA__.getState());report.handoff=handoff;console.log('V202_GAME_HANDOFF '+JSON.stringify(handoff));assert.ok(handoff.door.opened&&handoff.blocker.disabled&&handoff.concoursePrewarm.frames.length===4);assert.ok(handoff.concoursePrewarm.frames.every(f=>f.drawCalls>0));
await page.evaluate(()=>document.getElementById('chapterStartBtn').click());
const playable=await page.evaluate(()=>window.__PINEWOOD_V112_QA__.getState());assert.deepEqual([playable.x,playable.y,playable.z],[10,1.7,-41.4]);assert.ok(playable.door.opened&&playable.blocker.disabled);
await page.screenshot({path:dir+'/game-handoff.png',timeout:90000});
assert.deepEqual(report.errors,[]);assert.deepEqual(report.remote,[]);console.log('V178_PASS');
}finally{await writeFile(dir+'/report.json',JSON.stringify(report,null,2));await browser.close();}
