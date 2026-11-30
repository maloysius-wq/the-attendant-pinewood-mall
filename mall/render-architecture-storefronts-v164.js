import * as THREE from '../vendor/three/build/three.module.js';
import {architectureStorefrontsV164,validateArchitectureStorefrontsV164,STOREFRONT_ARCHITECTURE_V164} from './architecture-storefronts-v164.mjs';
export function mountArchitectureStorefrontsV164(building){
 const shell=building.shells.find(s=>s.level==='G'),plan=architectureStorefrontsV164(shell),errors=validateArchitectureStorefrontsV164(plan,shell);
 if(errors.length)throw Error(errors.join('; '));
 const root=new THREE.Group();root.name='V164 individual tenant architecture';
 const old=[],swaps=[],materials=[],geometries=[],unit=new THREE.BoxGeometry(1,1,1);geometries.push(unit);
 const sourceSigns=new Map();
 for(const front of plan.fronts){
  const name=front.room,original=building.group.getObjectByName('v115_shopfront_'+name);
  const sign=building.group.getObjectByName('v115_shop_sign_'+name);
  if(!original||!sign?.material?.map)throw Error('Missing actual tenant facade/sign '+name);
  sourceSigns.set(name,sign);
  for(const o of original.children)if(o!==sign)old.push({o,visible:o.visible});
  // Retain source wall solids and transparent panes. Only material swaps
  // of real kick, pier and spandrel surfaces, never a new collider.
  const spec=STOREFRONT_ARCHITECTURE_V164[name],mats={};
  for(const key of ['body','base','frame','accent','band']){
   const m=new THREE.MeshStandardMaterial({color:spec[key],roughness:key==='frame'||key==='accent'?.58:.86,metalness:key==='frame'||key==='accent'?.42:.03});materials.push(m);mats[key]=m;
  }
  for(const wall of shell.walls.filter(w=>w.id.includes('_'+name+'_')&&['storefront-pier','storefront-kick','storefront-spandrel'].includes(w.role))){
   const o=building.group.getObjectByName(wall.id);
   if(!o?.material)throw Error('Source wall missing '+wall.id);
   swaps.push({o,original:o.material,mat:mats[wall.role==='storefront-kick'?'base':wall.role==='storefront-pier'?'body':'band']});
  }
  const items=plan.parts.filter(p=>p.room===name);
  for(const [key,mat] of Object.entries(mats)){
   const pieces=items.filter(p=>p.mat===key);if(!pieces.length)continue;
   const mesh=new THREE.InstancedMesh(unit,mat,pieces.length);mesh.name='v164_'+name+'_'+key;
   for(const [i,p] of pieces.entries())mesh.setMatrixAt(i,new THREE.Matrix4().makeScale(p.w,p.h,p.d).setPosition(p.x,p.y,p.z));
   mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingBox();mesh.receiveShadow=true;root.add(mesh);
  }
 }
 for(const s of plan.signs){
  const oldSign=sourceSigns.get(s.room),g=new THREE.PlaneGeometry(s.w,s.h);
  geometries.push(g);
  const mesh=new THREE.Mesh(g,oldSign.material);mesh.name='v164_corridor_identity_'+s.room;
  mesh.rotation.y=s.facing>0?Math.PI/2:-Math.PI/2;mesh.position.set(s.x,s.y,s.z);root.add(mesh);
 }
 building.group.add(root);
 function setEnabled(v){
  root.visible=!!v;
  for(const s of old)s.o.visible=v?false:s.visible;
  for(const s of swaps)s.o.material=v?s.mat:s.original;
 }
 setEnabled(true);
 return {root,manifest:{fronts:plan.fronts,parts:plan.parts.length,originalSigns:sourceSigns.size,materialSwaps:swaps.length,replacedTrim:old.length,corridorSigns:plan.signs.length},setEnabled,dispose(){setEnabled(false);root.removeFromParent();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}};
}
