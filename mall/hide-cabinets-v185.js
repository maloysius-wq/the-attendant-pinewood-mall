/** Reconnect actual closed-door models to the original E hide/exit mechanic.
 * No second visual, no additional collider beyond the shared measured plan. */
import * as THREE from '../vendor/three/build/three.module.js';
import {plannedHideCabinetsV185} from './gameplay-layout-v70.mjs';
export function installHideCabinetsV185(game){
 if(game.__hideCabinetsV185){game.__hideCabinetsV185.bind();return game.__hideCabinetsV185;}
 const entries=new Map();
 function bind(){
  entries.clear();if(game.mallLayoutV70?.level!=='G')return;
  for(const f of plannedHideCabinetsV185()){
   const model=game.mallV70.group.getObjectByName('furnished_'+f.id);if(!model||model.userData.modelSource!==f.model)throw Error('V185 actual store hiding cabinet missing '+f.id);
   const left=model.getObjectByName('doorLeft'),right=model.getObjectByName('doorRight');if(!left||!right||left===right)throw Error('V185 real cabinet hinges missing '+f.id);
   model.updateWorldMatrix(true,true);const b=new THREE.Box3().setFromObject(model),c=b.getCenter(new THREE.Vector3()),logical=new THREE.Group();logical.position.set(c.x,b.min.y,c.z);logical.rotation.y=f.yaw;logical.userData={type:'cabinet',hingeL:left,hingeR:right,open:0,sourceId:f.id};
   const baseL=left.rotation.y,baseR=right.rotation.y;
   model.userData.type='cabinet';if(!game.world.interactables.includes(model))game.world.interactables.push(model);
   entries.set(model,{f,model,left,right,logical,baseL,baseR,box:b});
  }
 }
 const enter=game.enterCabinet;game.enterCabinet=function(cab,...args){return enter.call(this,entries.get(cab)?.logical||cab,...args);};
 const reset=game.resetState;game.resetState=function(...args){const out=reset.apply(this,args);for(const e of entries.values()){e.left.rotation.y=e.baseL;e.right.rotation.y=e.baseR;e.logical.userData.open=0;}return out;};
 const getState=()=>[...entries.values()].map(e=>({id:e.f.id,room:e.f.room,visible:e.model.visible,interactive:game.world.interactables.includes(e.model),height:e.box.max.y-e.box.min.y,approach:e.f.approach,standable:game.world.canStand(e.f.approach.x,e.f.approach.z),blocked:!game.world.canStand(e.f.x,e.f.z),hinges:[e.left.rotation.y,e.right.rotation.y]}));
 const api={bind,getState};game.__hideCabinetsV185=api;bind();
 if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('attendantQA'))window.__PINEWOOD_HIDE_V185_QA__={getState,
 view(id){const e=[...entries.values()].find(e=>e.f.id===id);if(!e)throw Error('Missing '+id);const p=game.controls.yaw.position;p.set(e.f.approach.x,1.7,e.f.approach.z);game.controls.yaw.rotation.y=Math.atan2(e.f.front.x,e.f.front.z);game.controls.pitch.rotation.x=0;game.camera.updateWorldMatrix(true,false);e.model.updateWorldMatrix(true,true);game.updateInteraction();return {id,target:game.interactTarget?.name,expected:e.model.name,standable:game.world.canStand(p.x,p.z),visible:e.model.visible};},
 use(){game.interact();game.updateHide(1.25);return {hidden:game.playerHidden,position:game.controls.yaw.position.toArray()};},
 leave(){game.interact();game.updateHide(1.25);return {hidden:game.playerHidden,position:game.controls.yaw.position.toArray()};}
 };
 return api;
}
