/** V171: bounded, optional GPU texture preparation before the first door reveal.
 * The live renderer owns the resources; no hidden draws, no second context,
 * no network loads, no shader variants compiled with incorrect lighting.
 * A slow upload backs off, and busy frames are never forced to warm. */
import * as THREE from '../vendor/three/build/three.module.js';
import {vestibuleEyeV170} from './vestibule-visibility-v170.js';
const entrance=new THREE.Vector3(10,1.7,-44);
export function collectDoorTexturesV171(candidates,{distance=42,limit=64}={}){
 const priority=new Map();
 for(const {o,bounds} of candidates){
  const d=bounds.distanceToPoint(entrance);if(d>distance)continue;
  if(o.frustumCulled===false)continue;
  for(const mat of Array.isArray(o.material)?o.material:[o.material]){
   if(!mat)continue;
   for(const value of Object.values(mat)){
    if(!value?.isTexture||value.isRenderTargetTexture||value.isVideoTexture||value.isExternalTexture)continue;
    if(!value.image)continue;
    const old=priority.get(value);if(old===undefined||d<old)priority.set(value,d);
   }
  }
 }
 return [...priority].sort((a,b)=>a[1]-b[1]||a[0].id-b[0].id).slice(0,limit).map(([texture])=>texture);
}
export function mountDoorTextureWarmupV171(candidates,{requestIdle=globalThis.requestIdleCallback?.bind(globalThis),cancelIdle=globalThis.cancelIdleCallback?.bind(globalThis),clock=()=>performance.now()}={}){
 const queue=collectDoorTexturesV171(candidates),total=queue.length;
 let pending=null,disposed=false,active=false,uploaded=0,failed=0,slow=0,nextAt=0,lastMs=0,attempted=0;
 const cancel=()=>{if(pending!==null)cancelIdle?.(pending);pending=null;};
 function update(renderer,eye,door,frameMs){
  active=!disposed&&vestibuleEyeV170(eye)&&door?.closed&&!door.targetOpen&&eye.z<-26;
  if(!active){cancel();return;}
  // With no spare time, warming must not worsen the already slow frame.
  if(!requestIdle||!renderer?.initTexture||!queue.length||pending!==null||frameMs>40||clock()<nextAt)return;
  pending=requestIdle(deadline=>{
   pending=null;
   if(disposed||!active||!queue.length||deadline.timeRemaining()<5)return;
   const texture=queue.shift(),start=clock();attempted++;
   try{renderer.initTexture(texture);uploaded++;}catch{failed++;}
   lastMs=clock()-start;
   if(lastMs>8){slow++;nextAt=clock()+Math.min(1500,Math.max(250,lastMs*20));}
  });
 }
 return {update,stop(){active=false;cancel();},getState:()=>({total,remaining:queue.length,attempted,uploaded,failed,slow,lastMs,active,pending:pending!==null}),dispose(){disposed=true;active=false;cancel();queue.length=0;}};
}
