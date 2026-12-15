/** Native title and submenu UI effects, using the owner's recordings.
 * Delegated capture handlers preserve the native runtime and dynamic chapter buttons.
 * Never play for synthetic opening handoff clicks or disabled/hidden controls.
 */
const ASSETS=Object.freeze({
 hover:{url:new URL('../assets/audio/menu-v236/menuhover.wav',import.meta.url),sha256:'140817c9875b8164e6c27fba90df5f1557233565442d5bdf9613da18ca9097b2'},
 click:{url:new URL('../assets/audio/menu-v236/menuclick.ogg',import.meta.url),sha256:'0db26c324af42109b9f5f1c6fff0d6c6021a3517b3da8b06aa25c702248d92de'},
 start:{url:new URL('../assets/audio/menu-v237/menustart.ogg',import.meta.url),sha256:'0866e94c66e07e8138294f6a648b33bef92e16fc3980add862d4a67cf12c354f'}
});
const roots=new Set(['titleScreen','chaptersScreen','settingsScreen','journalScreen','creditsScreen','pauseScreen']);
const selector='button,a[href],input:not([type=hidden]),select,[role=button],[role=menuitem]';
const audio=Object.fromEntries(Object.entries(ASSETS).map(([kind,asset])=>{const el=new Audio(asset.url.href);el.preload='auto';el.loop=false;el.load();return [kind,el];}));
const counts={hover:{requested:0,started:0,blocked:0,muted:0},click:{requested:0,started:0,blocked:0,muted:0},start:{requested:0,started:0,blocked:0,muted:0}},events=[];
let inputMode='pointer';
const startFade=document.getElementById('titleStartFadeV237'),title=document.getElementById('titleScreen');
const START_DURATION_MS=3001.5416667,REVEAL_MS=600;
// Chromium may estimate HTMLMediaElement Ogg duration from bitrate/headers.
// Decode the locally pinned recordings to actual sample frames for the start pair.
let startPair=null,pairError=null,pairContext=null,pairSources=[];
const pairReady=(async()=>{try{const decoder=new OfflineAudioContext(2,1,48000);const buffers=await Promise.all(['click','start'].map(async kind=>{const response=await fetch(ASSETS[kind].url);if(!response.ok)throw Error('Missing start pair '+kind);return decoder.decodeAudioData(await response.arrayBuffer());}));if(Math.abs(buffers[1].duration*1000-START_DURATION_MS)>50)throw Error('Unexpected decoded start duration '+buffers[1].duration);startPair={click:buffers[0],start:buffers[1]};}catch(error){pairError=String(error);}})();
function playStartPair(el){
 const volume=master();if(!startPair||volume===0){play('click',el);play('start',el);return;}
 try{pairContext??=new AudioContext();const resumed=pairContext.resume();const at=pairContext.currentTime+.015;audio.click.pause();audio.start.pause();
 for(const kind of ['click','start']){const count=counts[kind];count.requested++;const event={kind,target:el.id,volume,status:'requested',scheduledAt:at};events.push(event);if(events.length>80)events.shift();const source=pairContext.createBufferSource(),gain=pairContext.createGain();source.buffer=startPair[kind];gain.gain.value=volume;source.connect(gain).connect(pairContext.destination);const item={source,gain};pairSources.push(item);source.onended=()=>{source.disconnect();gain.disconnect();pairSources=pairSources.filter(x=>x!==item);};source.start(at);Promise.resolve(resumed).then(()=>{count.started++;event.status='started';},error=>{count.blocked++;event.status=error?.name||'blocked';});}
 }catch(error){console.warn('Start pair could not be scheduled',error);}
}
let transition=null,previousTransition=null,transitionCount=0,fadeAnimation=null;
const clock=()=>performance.now();
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const shown=id=>document.getElementById(id)?.classList.contains('show')===true;
const destinationReady=()=>!shown('titleScreen')||shown('loadingScreen')||shown('chapterScreen')||document.getElementById('pwm-opening')?.hidden===false;
async function until(predicate,deadline){while(!predicate()&&clock()<deadline)await sleep(40);return predicate();}
async function animateFade(from,to,ms){
 fadeAnimation?.cancel();startFade.style.opacity=String(from);
 const animation=startFade.animate([{opacity:from},{opacity:to}],{duration:ms,easing:'linear',fill:'forwards'});fadeAnimation=animation;
 await Promise.race([animation.finished.catch(()=>{}),sleep(ms+120)]);
 if(fadeAnimation===animation){startFade.style.opacity=String(to);animation.cancel();fadeAnimation=null;}
}
async function startTransition(el){
 const duration=startPair?startPair.start.duration*1000:START_DURATION_MS;
 const run={id:++transitionCount,target:el.id,phase:'fade-out',began:clock(),duration,replayed:false,handedOff:false};transition=run;
 // Both play() calls happen in the same trusted activation task, before any await.
 playStartPair(el);audio.hover.pause();
 startFade.style.opacity='0';startFade.hidden=false;title.inert=true;
 document.dispatchEvent(new CustomEvent('pinewood-title-exit-fade',{detail:{duration}}));
 try{
  await animateFade(0,1,duration);if(transition!==run)return;
  run.blackAt=clock();run.phase='black';
  // New Game uses the original cinematic interception. Continue (or the
  // openingDisabled test/recovery path) waits for the native runtime handler.
  const native=el.id==='continueBtn'||new URLSearchParams(location.search).has('openingDisabled');
  if(native&&!await until(()=>!!window.__PINEWOOD_V70_BRIDGE__,clock()+30000))throw Error('Game not ready');
  if(!shown('titleScreen')||el.disabled)throw Error('Title action unavailable');
  title.inert=false;run.replayed=true;run.dispatchedAt=clock();el.click();
  // Keep the black curtain up through asynchronous cinematic resource loading.
  if(!await until(destinationReady,clock()+30000))throw Error('Title action did not transition');
  run.handedOff=true;run.destinationAt=clock();run.phase='fade-in';await animateFade(1,0,REVEAL_MS);
 }catch(error){run.error=String(error);run.phase='recover';document.dispatchEvent(new Event('pinewood-title-exit-cancel'));await animateFade(1,0,REVEAL_MS);}
 finally{if(transition===run){run.finishedAt=clock();run.phase='done';previousTransition={...run};transition=null;title.inert=false;startFade.hidden=true;startFade.style.opacity='0';if(!run.handedOff&&shown('titleScreen'))el.focus();}}
}

const master=()=>{const el=document.getElementById('volumeRange');const v=el?Number(el.value):1;return Number.isFinite(v)?Math.min(1,Math.max(0,v)):1;};
function control(node,{label=false}={}){
 if(transition||!(node instanceof Element))return null;
 let el=node.closest(selector);
 if(!el&&label)el=node.closest('label')?.control;
 if(!el||el.matches(':disabled,[aria-disabled="true"]')||el.closest('[hidden],[inert]'))return null;
 const screen=el.closest('.screen.show');
 if(!screen||!roots.has(screen.id)||document.getElementById('pwm-opening')?.hidden===false)return null;
 if(!el.getClientRects().length)return null;
 return el;
}
function play(kind,el){
 if(document.hidden)return;
 const count=counts[kind],a=audio[kind],volume=master();
 count.requested++;
 const event={kind,target:el.id||el.textContent?.trim().slice(0,80)||el.type||el.tagName,volume,status:'requested'};
 events.push(event);if(events.length>80)events.shift();
 if(volume===0){count.muted++;event.status='muted';return;}
 // Same cue restarts for repeated deliberate entries, no stacking of voices.
 a.volume=volume;a.currentTime=0;
 try{const result=a.play();Promise.resolve(result).then(()=>{count.started++;event.status='started';},error=>{count.blocked++;event.status=error?.name||'blocked';});}
 catch(error){count.blocked++;event.status=error?.name||'blocked';}
}
document.addEventListener('pointerdown',e=>{if(e.isTrusted)inputMode='pointer';},true);
document.addEventListener('keydown',e=>{if(transition&&e.isTrusted&&transition.phase!=='fade-in'){e.preventDefault();e.stopImmediatePropagation();return;}if(e.isTrusted)inputMode='keyboard';},true);
document.addEventListener('pointerover',e=>{
 if(!e.isTrusted||e.pointerType==='touch')return;
 inputMode='pointer';const el=control(e.target,{label:true});if(el&&el!==control(e.relatedTarget,{label:true}))play('hover',el);
},true);
document.addEventListener('focusin',e=>{
 if(!e.isTrusted||inputMode!=='keyboard')return;
 const el=control(e.target);if(el&&el!==control(e.relatedTarget))play('hover',el);
},true);
document.addEventListener('click',e=>{
 if(!e.isTrusted||e.button!==0)return;
 // Labels forward a native click to their input. Do not also play for the label.
 if(transition){e.preventDefault();e.stopImmediatePropagation();return;}
 const el=control(e.target);if(!el)return;
 if(el.id==='newBtn'||el.id==='continueBtn'){e.preventDefault();e.stopImmediatePropagation();void startTransition(el);return;}
 play('click',el);
},true);
document.addEventListener('change',e=>{
 // Native select dropdown rows aren't DOM elements. A keyboard selection
 // commits through change rather than click; pointer activation already clicked.
 if(!e.isTrusted||inputMode!=='keyboard')return;
 const el=control(e.target);if(el?.tagName==='SELECT')play('click',el);
},true);
function syncVolume(){for(const a of Object.values(audio)){a.volume=master();if(a.volume===0)a.pause();}for(const item of pairSources)item.gain.gain.value=master();}
document.getElementById('volumeRange')?.addEventListener('input',syncVolume);
document.getElementById('volumeRange')?.addEventListener('change',syncVolume);
addEventListener('pagehide',()=>{transition=null;fadeAnimation?.cancel();fadeAnimation=null;title.inert=false;startFade.hidden=true;for(const item of pairSources){try{item.source.stop();}catch{}}pairSources=[];if(pairContext&&pairContext.state!=='closed')void pairContext.close().catch(()=>{});pairContext=null;for(const a of Object.values(audio)){a.pause();a.currentTime=0;}});
if(['localhost','127.0.0.1'].includes(location.hostname))window.__PINEWOOD_MENU_AUDIO_V236_QA__={state:()=>({transition:transition?{...transition,opacity:Number(getComputedStyle(startFade).opacity)}:null,previousTransition,transitionCount,curtainHidden:startFade.hidden,decodedStartDuration:startPair?.start.duration??null,pairError,pairSources:pairSources.length,counts:structuredClone(counts),events:structuredClone(events),assets:Object.fromEntries(Object.entries(audio).map(([k,a])=>[k,{duration:a.duration,ready:a.readyState,paused:a.paused,volume:a.volume,src:a.currentSrc,loop:a.loop,error:a.error?.code??null}]))})};
