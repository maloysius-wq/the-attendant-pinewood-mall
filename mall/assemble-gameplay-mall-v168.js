/** Assemble a recovery-mode game scene off the active render tree.
 * Keep all normal asset/geometry validation and publish the exact same
 * completed group in one synchronous operation. No Builder behavior change. */
import * as THREE from '../vendor/three/build/three.module.js';
export async function assembleGameplayMallV168(args,{enabled=false,build,prepare}={}){
 if(typeof build!=='function')throw Error('Missing mall builder');
 if(!enabled){const building=await build(args);prepare?.(building);return building;}
 const live=args.scene;
 if(!live?.isScene)throw Error('Missing live gameplay scene');
 const staging=new THREE.Scene();
 staging.name='V168 detached mall assembly';
 const start=performance.now();
 let building;
 try{
  building=await build({...args,scene:staging});
  if(!building?.firstFrameFullyLoaded||building.group?.parent!==staging)
   throw Error('Detached assembly did not produce the complete mall group');
  if(staging.children.some(o=>o!==building.group))
   throw Error('Unexpected independent objects in detached mall scene');
  const assembleMs=performance.now()-start,publishStart=performance.now();
  // No await between transfer and installing the real scene's budget.
  live.add(building.group);
  prepare?.(building);
  building.loadStagesV167={...building.loadStagesV167,detachedAssembly:true,assembleMs,publishMs:performance.now()-publishStart};
  return building;
 }catch(error){
  if(building){try{building.dispose?.();}finally{building.group?.removeFromParent();}}
  staging.clear();
  throw error;
 }
}
