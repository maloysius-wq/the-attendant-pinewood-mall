/** V176: sync the actual gameplay post-processing targets to the canvas.
 * No change to original pass order, shader, lighting, or game state.
 */
export function findComposerV176(game){
 const candidates=[game?.composer,...Object.values(game||{})];
 return candidates.find(c=>c&&c.renderer===game.renderer&&Array.isArray(c.passes)&&c.renderTarget1&&c.renderTarget2&&typeof c.setPixelRatio==='function'&&typeof c.setSize==='function')??null;
}
export function syncComposerV176(renderer,composer){
 if(!composer)return null;
 const ratio=renderer.getPixelRatio(),size=renderer.getSize({x:0,y:0,set(x,y){this.x=x;this.y=y;return this;}});
 const width=Math.max(1,Math.floor(size.x*ratio)),height=Math.max(1,Math.floor(size.y*ratio));
 if(composer._pixelRatio!==ratio)composer.setPixelRatio(ratio);
 if(composer._width!==size.x||composer._height!==size.y||Math.abs(composer.renderTarget1.width-width)>=1||Math.abs(composer.renderTarget1.height-height)>=1)composer.setSize(size.x,size.y);
 return {targets:[composer.renderTarget1,composer.renderTarget2].map(t=>[t.width,t.height]),passes:composer.passes.map(p=>({type:p.constructor.name,enabled:p.enabled!==false})),ratio};
}
export function installComposerSyncV176(renderer,composer){
 if(!composer)return null;
 // Resize and quality controls may independently resize the composer after
 // the renderer. Synchronize before the actual render, including profile switches.
 if(!composer.userData?.syncV176){
  const render=composer.render.bind(composer);
  composer.userData??={};composer.userData.syncV176=true;
  composer.render=(...args)=>{syncComposerV176(renderer,composer);return render(...args);};
 }
 return syncComposerV176(renderer,composer);
}
