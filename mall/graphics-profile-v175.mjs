/** V175: genuine low-resolution 3D framebuffer; DOM UI stays native.
 * URL-scoped visual preference, independent of save data and private Builder.
 * Bounds fit the viewport aspect ratio without distortion or upscaling GPU work.
 */
export const GRAPHICS_V175=Object.freeze({
 original:null,retro:Object.freeze([960,540]),analog:Object.freeze([640,360]),
 'deep-analog':Object.freeze([480,270]),'ultra-low':Object.freeze([320,180])
});
export function graphicsProfileV175(locationLike=typeof location==='undefined'?null:location){
 if(!locationLike)return 'original';
 const q=new URLSearchParams(locationLike.search||'');
 if(q.has('builderPreview')||/\/builder(?:\/|$)/.test(locationLike.pathname||''))return 'original';
 const p=q.get('graphics');
 return Object.hasOwn(GRAPHICS_V175,p)?p:'original';
}
export function analogRatioV175(width,height,requested,profile){
 const target=GRAPHICS_V175[profile];if(!target)return requested;
 return Math.min(requested,target[0]/Math.max(1,width),target[1]/Math.max(1,height));
}
export function styleAnalogCanvasV175(canvas,profile){
 if(!canvas)return;
 if(GRAPHICS_V175[profile])canvas.dataset.analogV175=profile;
 else delete canvas.dataset.analogV175;
}
export function rendererStateV175(renderer){
 const canvas=renderer.domElement,gl=renderer.getContext(),rect=canvas.getBoundingClientRect();
 return {profile:canvas.dataset.analogV175||'original',buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],css:[rect.width,rect.height],antialias:gl.getContextAttributes()?.antialias??null,imageRendering:typeof getComputedStyle==='function'?getComputedStyle(canvas).imageRendering:null,connected:canvas.isConnected,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,pixelRatio:renderer.getPixelRatio()};
}
export function bindGraphicsMenuV175(doc=typeof document==='undefined'?null:document,loc=typeof location==='undefined'?null:location){
 const select=doc?.getElementById('graphicsProfileV175'),apply=doc?.getElementById('applyGraphicsV175');
 if(!select||!apply||!loc)return;
 select.value=graphicsProfileV175(loc);
 apply.addEventListener('click',()=>{
  const next=select.value;if(!Object.hasOwn(GRAPHICS_V175,next))return;
  const url=new URL(loc.href);
  if(next==='original')url.searchParams.delete('graphics');else url.searchParams.set('graphics',next);
  if(url.href!==loc.href)loc.assign(url.href);
 });
}
