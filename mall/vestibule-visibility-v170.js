/** V170: render-only visibility for the source-measured enclosed vestibule.
 * Preserve all actual architecture, materials, checkpoint windows, doors,
 * collision and story state. Only skip opaque-wall-occluded draw submissions.
 * Bounds span the entire 7m room including both observation cells. */
import * as THREE from '../vendor/three/build/three.module.js';
import {MALL} from './masterplan-v66.mjs';
import {vestibuleInnerPortalV112} from './vestibule-handoff-v112.mjs';
const room=MALL.rooms.find(r=>r.id==='service_vestibule');
const portal=vestibuleInnerPortalV112();
const envelope=new THREE.Box3(new THREE.Vector3(room.x1-.65,-.65,room.z1-.65),new THREE.Vector3(room.x2+.65,4.4,room.z2+.65));
export function vestibuleEyeV170(p){
 return p.x>room.x1+.05&&p.x<room.x2-.05&&p.y>.2&&p.y<3.15&&p.z>room.z1+.12&&p.z<room.z2-.05;
}
// Conservative AABB vs four portal cone half-spaces. A box must lie
// wholly outside at least one plane to be rejected. Guard band covers
// the full moving door and physical reveal; never clip the aperture.
export function rearPortalMaySeeV170(bounds,eye){
 const dz=eye.z-portal.z;if(dz<=.35)return true;
 const left=(portal.start-.45-eye.x)/dz,right=(portal.end+.45-eye.x)/dz;
 const low=(-.35-eye.y)/dz,high=(portal.height+.65-eye.y)/dz;
 const d0=eye.z-bounds.max.z,d1=eye.z-bounds.min.z;
 const maxTerm=(s)=>Math.max(s*d0,s*d1),minTerm=s=>Math.min(s*d0,s*d1);
 return !(bounds.max.x-eye.x<minTerm(left)||bounds.min.x-eye.x>maxTerm(right)||
          bounds.max.y-eye.y<minTerm(low)||bounds.min.y-eye.y>maxTerm(high));
}
export function mountVestibuleVisibilityV170(building){
 const group=building.group,door=building.vestibuleDoorV112;
 if(!door?.state||!group?.isGroup)return null;
 group.updateWorldMatrix(true,true);
 const candidates=[],box=new THREE.Box3();
 group.traverse(o=>{
  // Animated actors and the source door are not managed by this policy.
  if(!o.isMesh&&!o.isLine&&!o.isPoints)return;
  if(o.isSkinnedMesh||!o.geometry)return;
  if(o.isInstancedMesh){o.computeBoundingBox();if(!o.boundingBox)return;box.copy(o.boundingBox);}
  else{if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();if(!o.geometry.boundingBox)return;box.copy(o.geometry.boundingBox);}
  box.applyMatrix4(o.matrixWorld);
  if(box.isEmpty()||![box.min.x,box.min.y,box.min.z,box.max.x,box.max.y,box.max.z].every(Number.isFinite))return;
  // Retain full room incl. the glass observation cell, spanning wall/
  // ceiling batches, and anything reaching the exterior entrance plane.
  if(envelope.intersectsBox(box)||box.max.z>=room.z2-.65)return;
  candidates.push({o,bounds:box.clone(),rear:box.min.z<room.z1-.65});
 });
 return {candidateCount:candidates.length,warmCandidates:candidates.filter(c=>c.rear),apply(eye,visible,hide,frustum=null){
  const inside=vestibuleEyeV170(eye);
  const transition=!inside&&eye.z<=portal.z+.12&&eye.z>=portal.z-12&&eye.x>=-11&&eye.x<=11.1&&eye.y>.2&&eye.y<3.15;
  if(!inside&&!transition)return {active:false,culled:0,closed:false,transition:false,frustumCulled:0};
  const s=door.state,closed=!!s.closed&&!s.opening&&!s.targetOpen&&s.openFraction<=.001;
  let culled=0,frustumCulled=0;
  for(const {o,bounds,rear} of candidates){
   const portalVisible=transition||(!closed&&rear&&rearPortalMaySeeV170(bounds,eye));
   if(portalVisible){
    // A world-space box is a tighter conservative test than the renderer's
    // bounding sphere for long instanced facade/ceiling batches. Never
    // restrict an object which opts out of frustum culling.
    if(!frustum||o.frustumCulled===false||frustum.intersectsBox(bounds))continue;
    if(visible(o)){hide(o);culled++;frustumCulled++;}continue;
   }
   if(visible(o)){hide(o);culled++;}
  }
  return {active:inside,culled,closed:inside&&closed,transition,frustumCulled};
 }};
}
