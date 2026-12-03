/** Keep shaft physically blocked unless the original source floor spans it. */
import {FREIGHT_V172,freightShaftOpeningV172} from './freight-shaft-v172.mjs';
export function fitFreightLandingV172(game,THREE,chapter=game.levelIndex+1){
 if(chapter!==1)return null;
 const e=game.world.interactables?.find(o=>o.userData?.type==='exit'&&o.userData?.cab)||game.exitObject,u=e?.userData;
 if(!e)return null; // pure migration fixtures may omit all exit machinery
 if(!u?.cab||!u.doorBlocker||typeof u.syncDoorCollision!=='function')throw Error('V172 actual freight cab or collision missing during chapter-one assembly');
 const shaft=game.world.colliders.find(c=>c.id==='freight-shaft');
 if(!shaft)throw Error('V172 missing real freight shaft collider');
 const hole=freightShaftOpeningV172(),original=u.syncDoorCollision;
 let verified=null,platform=null;
 const support=()=>{
  const floor=u.cab.children.find(o=>o.userData.elevatorPieceV170==='elevatorFloor'&&o.position.y<.2);
  if(floor&&floor!==verified){
   floor.updateWorldMatrix(true,true);
   const box=new THREE.Box3().setFromObject(floor),epsilon=.025;
   if(!box.isEmpty()&&[...box.min.toArray(),...box.max.toArray()].every(Number.isFinite)&&
    Math.abs(box.min.x-hole.x1)<=epsilon&&Math.abs(box.max.x-hole.x2)<=epsilon&&
    Math.abs(box.min.z-hole.z1)<=epsilon&&Math.abs(box.max.z-hole.z2)<=epsilon&&box.min.y>=-.05&&box.max.y<=.15){
    verified=floor;platform={min:box.min.toArray(),max:box.max.toArray()};
   }
  }
  return !!floor&&floor===verified;
 };
 u.syncDoorCollision=function(){
  const previous=!!u.doorBlocker.disabled,was=!!shaft.disabled;
  original.call(this);const safe=support();shaft.disabled=safe;
  if(!safe)u.doorBlocker.disabled=false;
  if(was!==shaft.disabled||previous!==!!u.doorBlocker.disabled)game.world.navCache.clear();
 };
 u.syncDoorCollision();
 const portalState=()=>{
  e.updateWorldMatrix(true,true);const ray=new THREE.Raycaster(),hits=[];
  for(const y of [.45,1.35,2.1])for(const z of [-.65,0,.65]){
   ray.set(new THREE.Vector3(e.position.x-2,y,e.position.z+z),new THREE.Vector3(1,0,0));ray.near=0;ray.far=2.48;
   hits.push({y,z,hit:ray.intersectObject(e,true).filter(h=>{for(let o=h.object;o;o=o.parent){if(!o.visible)return false;if(o===e)break;}return true;}).map(h=>h.object.name||h.object.uuid)});
  }
  return {rays:hits,blockedRays:hits.filter(h=>h.hit.length).length,left:u.left?.position.z??null,right:u.right?.position.z??null,sideWalls:[-116,-110.8].map(z=>({z,standable:game.world.canStand?.(18.5,z)??null}))};
 };
 return {state:()=>({portal:portalState(),origin:e.position.toArray(),opening:hole,platform,platformReady:support(),shaftBlocked:!shaft.disabled,doorBlocked:!u.doorBlocker.disabled,doorState:u.state,openFraction:u.doorOpenFraction??0,
  approachStandable:game.world.canStand?.(17,-113)??null,boardingStandable:game.world.canStand?.(FREIGHT_V172.x+1.3,FREIGHT_V172.z)??null})};
}
