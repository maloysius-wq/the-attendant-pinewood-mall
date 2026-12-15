/** Native title lifecycle. Never owns save, chapter, cinematic or gameplay actions. */
import {graphicsProfileV175} from './graphics-profile-v175.mjs';
const $=id=>document.getElementById(id),title=$('titleScreen'),room=$('titleRoomV235'),status=$('titleLoadingV235');
const menu=$('menu');
const buttons=[...title.querySelectorAll('nav button')],submenus=['chaptersScreen','settingsScreen','journalScreen','creditsScreen'];
const prefKey='pinewood_title_atmosphere_v235';
const defaults={brightness:1,volume:.40,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,sound:true};
const clamp=(v,min,max,fallback)=>Number.isFinite(Number(v))?Math.max(min,Math.min(max,Number(v))):fallback;
let saved={};try{saved=JSON.parse(localStorage.getItem(prefKey)||'{}')||{};}catch{}
let prefs={brightness:clamp(saved.brightness??1,.65,1.6,1),volume:clamp(saved.volume??.40,0,1,.40),motion:typeof saved.motion==='boolean'?saved.motion:defaults.motion,sound:typeof saved.sound==='boolean'?saved.sound:true,master:1};
let controller=null,scene=null,introPending=false,session=false,gestureSeen=false,failed=null,attempts=0,releases=0,finalState=null,fadeUntil=0;
const shown=id=>$(id)?.classList.contains('show')===true;
const titleVisible=()=>shown('titleScreen')&&$('pwm-opening')?.hidden!==false&&!introPending;
const submenuVisible=()=>submenus.some(shown);
const gameplayVisible=()=>['pauseScreen','chapterScreen','deathScreen','loadingScreen'].some(shown);
function applyPrefs(){scene?.configure({...prefs});}
function persist(){try{const {master,...stored}=prefs;localStorage.setItem(prefKey,JSON.stringify(stored));}catch{}applyPrefs();}
for(const [id,key] of [['titleBrightnessV235','brightness'],['titleVolumeV235','volume'],['titleMotionV235','motion'],['titleSoundV235','sound']]){
 const el=$(id);if(!el)continue;if(el.type==='checkbox')el.checked=prefs[key];else el.value=prefs[key];
 el.addEventListener('input',()=>{prefs[key]=el.type==='checkbox'?el.checked:Number(el.value);persist();});
}
const master=$('volumeRange');
function syncMaster(){if(!master)return;const v=Number(master.value);if(Number.isFinite(v)){prefs.master=Math.max(0,Math.min(1,v));applyPrefs();}}
master?.addEventListener('input',syncMaster);master?.addEventListener('change',syncMaster);
// A single paint gate owns the room, logo and navigation together.
function setTitleStage(stage){
 if(title.dataset.titleStageV243!==stage)title.dataset.titleStageV243=stage;
 const loading=stage==='loading';
 menu.inert=loading;
 title.setAttribute('aria-busy',String(loading));
}
function stop(){
 setTitleStage('loading');
 if(!controller&&!scene&&!room.firstChild)return;
 fadeUntil=0;
 if(controller){controller.abort();controller=null;releases++;}
 if(scene){finalState=scene.state();scene.dispose();finalState=scene.state();scene=null;}
 room.replaceChildren();status.hidden=true;
}
async function start(){
 if(controller||failed)return;
 const token=new AbortController();controller=token;attempts++;setTitleStage('loading');status.hidden=true;
 try{
  const [{mountTitleSceneV235},faces]=await Promise.all([
   import('./title-scene-v235.js?v=243'),
   document.fonts.load('400 30px "Pinewood VCR OSD"','New Game Continue Chapters Options Journal Credits')
  ]);
  if(!faces.length||faces.some(face=>face.status!=='loaded'))throw Error('Local menu font unavailable');
  if(token.signal.aborted)return;
  const mounted=await mountTitleSceneV235({room,signal:token.signal,prefs:{...prefs},profile:graphicsProfileV175(),visible:titleVisible()});
  if(controller!==token||token.signal.aborted){mounted.dispose();return;}
  scene=mounted;applyPrefs();if(fadeUntil)scene.fadeOut(Math.max(0,fadeUntil-performance.now()));scene.setVisible(titleVisible());if(gestureSeen)scene.gesture();status.hidden=true;
  // mountTitleScene resolves only after all visual assets and the first
  // render. The font promise above also completed; reveal in one paint.
  if(!scene.state().ready||!scene.state().frameCount)throw Error('Title first frame unavailable');
  setTitleStage('ready');
 }catch(error){if(token.signal.aborted)return;failed=String(error);controller=null;if(scene){scene.dispose();scene=null;}room.replaceChildren();status.textContent='Title scene unavailable';status.hidden=false;setTitleStage('failed');console.warn('Pinewood title scene unavailable; native menu remains usable',error);}
}
function sync(){
 if(introPending&&!shown('titleScreen')&&$('pwm-opening')?.hidden!==false)introPending=false;
 if(introPending||$('pwm-opening')?.hidden===false||gameplayVisible()){session=false;gestureSeen=false;stop();return;}
 if(titleVisible()){
  if(!session){session=true;failed=null;}
  if(!controller)void start();
  if(scene&&!scene.state().visible)scene.setVisible(true);return;
 }
 if(session&&submenuVisible()){if(scene?.state().visible)scene.setVisible(false);return;}
 if(session){session=false;gestureSeen=false;stop();}
}
new MutationObserver(sync).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']});
document.addEventListener('pinewood-title-exit-fade',e=>{fadeUntil=performance.now()+e.detail.duration;scene?.fadeOut(e.detail.duration);});
document.addEventListener('pinewood-title-exit-cancel',()=>{fadeUntil=0;scene?.cancelFade();});
document.addEventListener('pinewood-intro-starting',()=>{introPending=true;session=false;gestureSeen=false;stop();});
function gesture(e){if(!e.isTrusted||!session||introPending||title.dataset.titleStageV243==='loading'||!titleVisible()&&!submenuVisible())return;gestureSeen=true;scene?.gesture();}
document.addEventListener('pointerdown',gesture,{passive:true});document.addEventListener('keydown',gesture);
const choose=b=>{if(!b||b.disabled)return;buttons.forEach(x=>x.classList.toggle('selected',x===b));};
for(const b of buttons){b.addEventListener('pointerenter',()=>choose(b));b.addEventListener('focus',()=>choose(b));}
document.addEventListener('keydown',e=>{
 if(!titleVisible()||title.dataset.titleStageV243==='loading'||gameplayVisible()||submenuVisible()||e.altKey||e.ctrlKey||e.metaKey||!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
 const enabled=buttons.filter(b=>!b.disabled);if(!enabled.length)return;
 e.preventDefault();const i=enabled.findIndex(b=>b.classList.contains('selected'));const j=e.key==='Home'?0:e.key==='End'?enabled.length-1:(i+(e.key==='ArrowDown'?1:-1)+enabled.length)%enabled.length;enabled[j].focus();choose(enabled[j]);
});
addEventListener('pagehide',()=>{session=false;gestureSeen=false;stop();});addEventListener('pageshow',sync);
if(['localhost','127.0.0.1'].includes(location.hostname))window.__PINEWOOD_TITLE_V235_QA__={state:()=>({session,introPending,attempts,releases,failed,stage:title.dataset.titleStageV243,menuInert:menu.inert,canvas:room.querySelectorAll('canvas').length,scene:scene?.state()??null,lastReleased:finalState}),seek:t=>scene?.seek(t)};
sync();
