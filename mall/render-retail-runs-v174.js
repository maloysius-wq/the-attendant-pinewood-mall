/** Real additional licensed bays; no procedural replacement model.
 * Source mesh is uniformly scaled to the pinned measured dimensions. */
import * as THREE from '../vendor/three/build/three.module.js';
import {GLTFLoader} from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {RUN_SOURCE_V174} from './retail-runs-v174.mjs';
export async function mountRetailRunsV174(group,plans){
 const root=new THREE.Group();root.name='V174 paired full-size empty retail shelf runs';
 if(!plans.length)return {root,manifest:[],dispose(){}};
 const loaded=await new GLTFLoader().loadAsync(new URL('../'+RUN_SOURCE_V174.path,import.meta.url).href);
 const reports=[];
 for(const f of plans){
  const model=loaded.scene.clone(true);model.updateMatrixWorld(true);
  let bounds=new THREE.Box3().setFromObject(model),d=bounds.getSize(new THREE.Vector3());
  if(d.y<.05)throw Error('Invalid V174 source gondola dimensions');
  model.scale.multiplyScalar(f.targetHeight/d.y);model.updateMatrixWorld(true);
  bounds=new THREE.Box3().setFromObject(model);d=bounds.getSize(new THREE.Vector3());
  if(Math.abs(d.x-f.width)>.015||Math.abs(d.y-f.targetHeight)>.015||Math.abs(d.z-f.depth)>.015)throw Error('V174 measured shelf footprint differs '+f.id+' '+d.toArray());
  const c=bounds.getCenter(new THREE.Vector3());model.position.set(f.x-c.x,-bounds.min.y,f.z-c.z);model.name=f.id;
  model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});
  root.add(model);reports.push({id:f.id,room:f.room,run:f.run,dimensions:d.toArray(),x:f.x,z:f.z,ground:0});
 }
 group.add(root);
 return {root,manifest:reports,dispose(){root.removeFromParent();}};
}
