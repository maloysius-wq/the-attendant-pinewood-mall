/** Public recovery profile: no saved-game mutation and no private preview changes. */
export function performanceModeV166(locationLike=typeof location==='undefined'?null:location){
 if(!locationLike)return false;
 const q=new URLSearchParams(locationLike.search||'');
 return q.get('performance')==='1'&&!q.has('builderPreview')&&!/\/builder\/(?:index\.html)?$/.test(locationLike.pathname||'');
}
export function renderPixelRatioV166(width,height,requested=1,recovery=false){
 const maxPixels=recovery?1280*720:1920*1080,cap=recovery?.85:1;
 const w=Math.max(1,Number(width)||1),h=Math.max(1,Number(height)||1);
 const ratio=Number.isFinite(requested)&&requested>0?requested:1;
 return Math.min(ratio,cap,Math.sqrt(maxPixels/(w*h)));
}
export function applyGameRenderBudgetV166(renderer,{recovery=false,viewport=typeof window==='undefined'?null:window}={}){
 if(!renderer?.setPixelRatio||!renderer?.getPixelRatio||!viewport)return false;
 if(renderer.userData?.renderBudgetV166)return true;
 const original=renderer.setPixelRatio.bind(renderer);
 renderer.userData??={};renderer.userData.renderBudgetV166=true;
 renderer.setPixelRatio=(value)=>original(renderPixelRatioV166(viewport.innerWidth,viewport.innerHeight,value,recovery));
 renderer.setPixelRatio(renderer.getPixelRatio());
 return true;
}
