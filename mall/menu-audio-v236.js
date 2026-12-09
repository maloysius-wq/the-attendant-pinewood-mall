/** Native title and submenu UI effects, using the owner's recordings.
 * Delegated capture handlers preserve the native runtime and dynamic chapter buttons.
 * Never play for synthetic opening handoff clicks or disabled/hidden controls.
 */
const ASSETS=Object.freeze({
 hover:{url:new URL('../assets/audio/menu-v236/menuhover.wav',import.meta.url),sha256:'140817c9875b8164e6c27fba90df5f1557233565442d5bdf9613da18ca9097b2'},
 click:{url:new URL('../assets/audio/menu-v236/menuclick.ogg',import.meta.url),sha256:'0db26c324af42109b9f5f1c6fff0d6c6021a3517b3da8b06aa25c702248d92de'}
});
const roots=new Set(['titleScreen','chaptersScreen','settingsScreen','journalScreen','creditsScreen']);
const selector='button,a[href],input:not([type=hidden]),select,[role=button],[role=menuitem]';
const audio=Object.fromEntries(Object.entries(ASSETS).map(([kind,asset])=>{const el=new Audio(asset.url.href);el.preload='auto';el.loop=false;el.load();return [kind,el];}));
const counts={hover:{requested:0,started:0,blocked:0,muted:0},click:{requested:0,started:0,blocked:0,muted:0}},events=[];
let inputMode='pointer';
const master=()=>{const el=document.getElementById('volumeRange');const v=el?Number(el.value):1;return Number.isFinite(v)?Math.min(1,Math.max(0,v)):1;};
function control(node,{label=false}={}){
 if(!(node instanceof Element))return null;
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
document.addEventListener('keydown',e=>{if(e.isTrusted)inputMode='keyboard';},true);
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
 const el=control(e.target);if(el)play('click',el);
},true);
document.addEventListener('change',e=>{
 // Native select dropdown rows aren't DOM elements. A keyboard selection
 // commits through change rather than click; pointer activation already clicked.
 if(!e.isTrusted||inputMode!=='keyboard')return;
 const el=control(e.target);if(el?.tagName==='SELECT')play('click',el);
},true);
function syncVolume(){for(const a of Object.values(audio)){a.volume=master();if(a.volume===0)a.pause();}}
document.getElementById('volumeRange')?.addEventListener('input',syncVolume);
document.getElementById('volumeRange')?.addEventListener('change',syncVolume);
addEventListener('pagehide',()=>{for(const a of Object.values(audio)){a.pause();a.currentTime=0;}});
if(['localhost','127.0.0.1'].includes(location.hostname))window.__PINEWOOD_MENU_AUDIO_V236_QA__={state:()=>({counts:structuredClone(counts),events:structuredClone(events),assets:Object.fromEntries(Object.entries(audio).map(([k,a])=>[k,{duration:a.duration,ready:a.readyState,paused:a.paused,volume:a.volume,src:a.currentSrc,loop:a.loop,error:a.error?.code??null}]))})};
