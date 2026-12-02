import {graphicsProfileV175,analogRatioV175,styleAnalogCanvasV175,rendererStateV175} from './graphics-profile-v175.mjs';
/** Public recovery profile: no saved-game mutation and no private preview changes. */
export function performanceModeV166(locationLike=typeof location==='undefined'?null:location){
 if(!locationLike)return false;
 const q=new URLSearchParams(locationLike.search||'');
 return (q.get('performance')==='1'||graphicsProfileV175(locationLike)!=='original')&&!q.has('builderPreview')&&!/\/builder\/(?:index\.html)?$/.test(locationLike.pathname||'');
}
export function renderPixelRatioV166(width,height,requested=1,recovery=false,profile='original'){
 const maxPixels=recovery?1280*720:1920*1080,cap=recovery?.85:1;
 const w=Math.max(1,Number(width)||1),h=Math.max(1,Number(height)||1);
 const ratio=Number.isFinite(requested)&&requested>0?requested:1;
 return analogRatioV175(w,h,Math.min(ratio,cap,Math.sqrt(maxPixels/(w*h))),profile);
}
export function applyGameRenderBudgetV166(renderer,{recovery=false,viewport=typeof window==='undefined'?null:window,profile=graphicsProfileV175()}={}){
 if(!renderer?.setPixelRatio||!renderer?.getPixelRatio||!viewport)return false;
 if(renderer.userData?.renderBudgetV166)return true;
 const original=renderer.setPixelRatio.bind(renderer);
 renderer.userData??={};renderer.userData.renderBudgetV166=true;
 let activeProfile=profile,requested=renderer.getPixelRatio();
 const apply=()=>{styleAnalogCanvasV175(renderer.domElement,activeProfile);original(renderPixelRatioV166(viewport.innerWidth,viewport.innerHeight,requested,recovery,activeProfile));};
 renderer.setPixelRatio=(value)=>{requested=value;apply();};
 const resize=()=>apply();viewport.addEventListener?.('resize',resize);
 // Only the existing local QA bridge exposes switching; public selection reloads from title.
 renderer.userData.analogV175={getState:()=>rendererStateV175(renderer),setProfileForTest:p=>{activeProfile=p;apply();}};
 apply();
 return true;
}
