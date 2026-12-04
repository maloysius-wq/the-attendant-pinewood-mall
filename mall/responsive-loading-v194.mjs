/** Cooperative loading only. Keep exact scene, asset and story semantics.
 * Use a real task boundary (not a resolved promise/microtask) for input/paint.
 */
export function yieldToBrowserV194(){return new Promise(resolve=>setTimeout(resolve,0));}
export function loadingSlicerV194(budgetMs=12){
 let last=performance.now();
 return async function checkpoint(force=false){
  if(force||performance.now()-last>=budgetMs){await yieldToBrowserV194();last=performance.now();}
 };
}
export function installLoadingRenderGateV194(game,composer,doc=globalThis.document){
 if(game.loadingRenderV194)return game.loadingRenderV194;
 const stats={skipped:0,rendered:0,maxRenderMs:0,lastRenderMs:0};
 const isLoading=()=>!!doc?.getElementById('loadingScreen')?.classList.contains('show');
 const target=composer||game.renderer;
 if(!target||typeof target.render!=='function')return null;
 const original=target.render;
 target.render=function(...args){
  // Do not submit a half-built game scene behind the opaque loading UI.
  // Direct-renderer fallback only suppresses the gameplay scene.
  if(isLoading()&&(composer||args[0]===game.scene)){stats.skipped++;return;}
  const start=performance.now();
  try{return original.apply(this,args);}
  finally{stats.rendered++;stats.lastRenderMs=performance.now()-start;stats.maxRenderMs=Math.max(stats.maxRenderMs,stats.lastRenderMs);}
 };
 game.loadingRenderV194={renderForWarmup(){if(!isLoading())throw Error('V202 warmup must be covered by loading screen');return original.apply(target,composer?[0]:[game.scene,game.camera]);},getState:()=>({...stats,loading:isLoading(),mode:composer?'composer':'renderer'})};
 return game.loadingRenderV194;
}
