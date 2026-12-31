import {reconcileFixturesV213} from './collision-audit-v213.js';
import {FREIGHT_V172} from './freight-shaft-v172.mjs';
import {fitFreightLandingV172} from './fit-freight-landing-v172.js';
import {storyTargetV70} from './story-placement-v70.mjs';
import {buildGameplayLayoutV70} from './gameplay-layout-v70.mjs';
import {applyAuthoredCollidersV111} from './authored-colliders-v111.mjs';

const STATE_KEYS=['','ch2V21','ch3V22','ch4V23','ch5V24','ch6V25'];
const SPECIAL={
  2:{gavinRoot:[31.2,-73.6],water:[20.0,-92.0],floodBlocker:[16.05,-92.0]},
  3:{luisRoot:[42.55,-101.42]},
  5:{eliRoot:[60,-110]}
};
const RITUAL_CONTROLS_V70={
 ch6_roster_station_v25:[70.7,-105.8],
 ch6_eli_station_v25:[77.4,-105.8],
 ch6_key_station_v25:[69.9,-110.4],
 ch6_service_station_v25:[77.5,-110.7],
 ch6_clockout_station_v25:[70.4,-114.0],
 ch6_employee_exit_v25:[77.3,-113.9]
};
const SETPIECES={
  2:{
    'flooded-east-low-corridor-v21':[20.0,-92.0],
    'flooded-east-corridor-v21':[20.0,-92.0],
    'gavin-remains-v21':[31.2,-73.6],
    'gavin-inspection-kit-v21':[30.6,-72.2],
    'gavin-phone-v21':[30.7,-73.9]
  },
  3:{'primary-security-cctv-v22':[38,-110],'disconnected-pa-chain-v22':[42,-106],'luis-vhs-station-v22':[43,-108]},
  4:{'tessa-personal-effects-bench-v32':[73,-82]}
};
const LEGACY_DROP_CH2_V253=new Set([
  'loading-compressor-v21','sump-pump-v21','service-generator-v21',
  'basement-sign-v250','floor-drain-v250','flood-barrier-v250'
]);
const LEGACY_DROP_CH3_V265=new Set([
  'primary-security-cctv-v22','disconnected-pa-chain-v22','luis-vhs-station-v22','east-wing-sign-v22c'
]);
const isObject=x=>!!x?.isObject3D;

function topChild(root,obj){
 let node=obj;
 while(node?.parent&&node.parent!==root)node=node.parent;
 return node?.parent===root?node:null;
}
function nearestSafe(layout,at){
 if(layout.canStand(at.x,at.z))return at;
 for(let radius=.5;radius<=4;radius+=.5){
  for(let a=0;a<16;a++){
   const ang=a*Math.PI/8,x=at.x+Math.cos(ang)*radius,z=at.z+Math.sin(ang)*radius;
   if(layout.canStand(x,z))return {...at,x,z};
  }
 }
 return at;
}

/** Keep the authored chapter machinery and evidence, transplanting it into the approved physical shell. */
export function relocateStoryV70({game,layout,THREE}={}){
 if(!game?.world?.root||!layout||!THREE)throw TypeError('Game, mapped floor and Three.js are required');
 reconcileFixturesV213(layout,game.mallV70);
 const world=game.world,root=world.root,chapter=layout.chapter;
 const legacyColliders=world.colliders.slice(),oldOwners=new Map();
 for(const c of legacyColliders){
  if(c.owner&&isObject(c.owner)&&!oldOwners.has(c.owner)){
   c.owner.updateWorldMatrix(true,false);
   oldOwners.set(c.owner,c.owner.getWorldPosition(new THREE.Vector3()));
  }
 }
 const keep=new Set(),moved=new Set();
 const retain=obj=>{if(!isObject(obj))return;const top=topChild(root,obj);if(top)keep.add(top);};
 for(const o of world.interactables)retain(o);
 for(const o of world.dynamicDoors)retain(o);
 const state=game[STATE_KEYS[chapter-1]]||null;
 if(state){
  for(const [name,value] of Object.entries(state)){
   if(isObject(value))retain(value);
   else if(Array.isArray(value)){
    for(const v of value){
     if(isObject(v))retain(v);
     else if(v&&typeof v==='object')for(const inner of Object.values(v))retain(inner);
    }
   }
  }
 }
 for(const c of root.children){
  const tag=c.userData?.chapter2Setpiece||c.userData?.chapter3Setpiece||c.userData?.chapter4Setpiece||c.userData?.chapter5Setpiece||c.userData?.chapter6StateV25;
  if(tag)keep.add(c);
 }
 for(const c of [...root.children])if(!keep.has(c))root.remove(c);
 function reposition(obj,target){
  if(!isObject(obj)||!obj.parent)return;
  const top=topChild(root,obj);
  if(!top)return;
  if(obj.parent!==root)root.attach(obj);
  const exactFreight=chapter===1&&obj.userData?.type==='exit'&&obj.userData?.cab;
  const at=exactFreight?FREIGHT_V172:nearestSafe(layout,target);
  obj.position.set(at.x,obj.position.y+layout.y,at.z);
  // The original pickup animator rewrites position.y from floatBase every
  // frame. Rebase its absolute floor-local origin together with the mesh.
  // Otherwise B1 evidence rises to G and M1 evidence falls below its floor.
  if(Number.isFinite(obj.userData?.floatBase))obj.userData.floatBase+=layout.y;
  obj.updateWorldMatrix(true,true);
  moved.add(obj);moved.add(top);
 }
 if(chapter===6&&state?.presentGroup){
  // The 1997 replay is a scaled staging vignette, but its physical ritual
  // consoles are separate root objects: each needs its own M1 coordinate.
  for(const group of [state.presentGroup,state.memoryGroup]){
   if(!group?.parent)continue;
   group.position.set(74.5,layout.y,-109);
   group.scale.set(.205,1,.205);
   group.updateWorldMatrix(true,true);
   moved.add(group);
  }
  if(state.echoRoot?.parent&&state.memoryGroup?.parent){
   state.memoryGroup.add(state.echoRoot);
   state.echoRoot.position.set(7.7,.02,13);
   moved.add(state.echoRoot);
  }
  for(const obj of world.interactables){
   if(!obj?.parent||obj===state.presentGroup||obj===state.memoryGroup)continue;
   if(topChild(root,obj)===state.presentGroup||topChild(root,obj)===state.memoryGroup)continue;
   const point=RITUAL_CONTROLS_V70[obj.userData?.type];
   if(point)reposition(obj,{x:point[0],z:point[1]});
  }
  for(const light of [state.presentTaskLight,state.memoryLight]){
   if(!light?.parent)continue;
   light.position.set(74.5,layout.y+2.2,-106.4);
   moved.add(light);
  }
 }else{
  world.interactables.forEach((o,index)=>{
   if(!o?.parent)return;
   const u=o.userData||{};
   const target=storyTargetV70({chapter,type:u.type||'',id:u.id||'',label:u.label||'',
    controlId:u.controlId||'',index});
   reposition(o,target);
   if(chapter===2){
    if(u.type==='breaker'&&u.id==='D'){o.position.set(-36.81,layout.y+1.05,-95);o.rotation.y=Math.PI/2;}
    else if(u.type==='breaker'&&u.id==='E'){o.position.set(21.0,layout.y+1.05,-68.30);o.rotation.y=Math.PI;}
    else if(u.type==='ch2_control_v21'&&u.controlId==='feeder'){o.position.set(-1.0,layout.y+.85,-101.79);o.rotation.y=0;}
    else if(u.type==='ch2_control_v21'&&u.controlId==='pump'){o.position.set(-29.0,layout.y+.85,-68.32);o.rotation.y=Math.PI;}
    else if(u.type==='cabinet'){
     if(u.id==='b1_cab_spine'){o.position.set(6.56,layout.y,-86.0);o.rotation.y=Math.PI/2;u.baseRot=Math.PI/2;}
     else if(u.id==='b1_cab_west'){o.position.set(-15.44,layout.y,-85.5);o.rotation.y=Math.PI/2;u.baseRot=Math.PI/2;}
     else if(u.id==='b1_cab_east'){o.position.set(16.56,layout.y,-72.5);o.rotation.y=Math.PI/2;u.baseRot=Math.PI/2;}
    }
    else if(u.type==='decoy'){
     o.position.y=layout.y+.88;
     if(Number.isFinite(u.floatBase))u.floatBase=layout.y+.88;
    }
    else if(o===game.exitObject){
     o.position.set(32.0,layout.y,-112.90);
     o.rotation.y=Math.PI/2;
     o.scale.set(1,.90,.34);
     o.updateWorldMatrix(true,true);
     const lamp=new THREE.Mesh(new THREE.BoxGeometry(.12,.22,.05),new THREE.MeshStandardMaterial({color:0x1b1e20,emissive:0xffb24a,emissiveIntensity:1.2,roughness:.4}));
     lamp.position.set(33.02,layout.y+1.25,-112.82);
     root.add(lamp);
    }
   }else if(chapter===3){
    if(u.type==='ch3_console_v22'&&u.controlId==='cctv'){o.position.set(36.2,layout.y,-114.22);o.rotation.y=0;}
    else if(u.type==='ch3_console_v22'&&u.controlId==='route'){o.position.set(39.2,layout.y,-114.22);o.rotation.y=0;}
    else if(u.type==='cabinet'){o.position.set(29.65,layout.y,-110.0);o.rotation.y=Math.PI/2;u.baseRot=Math.PI/2;}
    else if(u.type==='decoy'){o.position.set(33.2,layout.y+.86,-102.7);if(Number.isFinite(u.floatBase))u.floatBase=layout.y+.86;}
    else if(o===game.exitObject){o.position.set(55.65,layout.y,-99.0);o.rotation.y=0;o.scale.set(1,.90,.78);o.updateWorldMatrix(true,true);}
   }
  });
 }
 for(const [name,point] of Object.entries(SPECIAL[chapter]||{})){
  if(name==='floodBlocker')continue;
  const obj=state?.[name];
  if(obj?.parent&&!moved.has(obj))reposition(obj,{x:point[0],z:point[1]});
 }
 for(const c of [...root.children]){
  if(moved.has(c))continue;
  const tag=c.userData?.chapter2Setpiece||c.userData?.chapter3Setpiece||c.userData?.chapter4Setpiece||c.userData?.chapter5Setpiece;
  if(chapter===2&&LEGACY_DROP_CH2_V253.has(tag)){root.remove(c);continue;}
  if(chapter===3&&LEGACY_DROP_CH3_V265.has(tag)){root.remove(c);continue;}
  const named=SETPIECES[chapter]?.[tag];
  if(named)reposition(c,{x:named[0],z:named[1]});
  else if(chapter!==6){
   const at=storyTargetV70({chapter,type:c.userData?.type||'',id:c.userData?.id||'',
    label:c.userData?.label||'',controlId:c.userData?.controlId||'',index:root.children.indexOf(c)});
   reposition(c,at);
  }
 }
 // The old floor, walls, storefronts, and their collision boxes are gone.
 // Preserve only authored dynamic blockers whose physical owner remains in the new scene.
 const owned=[];
 for(const c of legacyColliders){
  const owner=c.owner;
  if(!isObject(owner)||!topChild(root,owner))continue;
  const old=oldOwners.get(owner),now=owner.getWorldPosition(new THREE.Vector3());
  if(!old)continue;
  c.minX+=now.x-old.x;c.maxX+=now.x-old.x;
  c.minZ+=now.z-old.z;c.maxZ+=now.z-old.z;
  if(chapter===3&&owner===state?.westShutter){
   owner.scale.set(1,.90,.72);owner.updateWorldMatrix(true,true);
   const x=owner.position.x,z=owner.position.z;
   Object.assign(c,{minX:x-.20,maxX:x+.20,minZ:z-1.85,maxZ:z+1.85});
  }else if(chapter===3&&owner===state?.eastShutter){
   owner.scale.set(.50,.90,1);owner.updateWorldMatrix(true,true);
   const x=owner.position.x,z=owner.position.z;
   Object.assign(c,{minX:x-1.28,maxX:x+1.28,minZ:z-.20,maxZ:z+.20});
  }else if(chapter===3&&owner===game.exitObject){
   const x=owner.position.x,z=owner.position.z;
   Object.assign(c,{minX:x-.20,maxX:x+.20,minZ:z-2.0,maxZ:z+2.0});
  }else if(chapter===3&&owner?.userData?.type==='ch3_console_v22'){
   const x=owner.position.x,z=owner.position.z;
   Object.assign(c,{minX:x-.88,maxX:x+.88,minZ:z-.42,maxZ:z+.42});
  }else if(chapter===3&&owner?.userData?.type==='cabinet'){
   const x=owner.position.x,z=owner.position.z;
   Object.assign(c,{minX:x-.34,maxX:x+.34,minZ:z-.50,maxZ:z+.50});
  }else if(chapter===2&&owner===game.exitObject){
   Object.assign(c,{minX:31.12,maxX:32.88,minZ:-113.08,maxZ:-112.72});
  }else if(chapter===2&&owner?.userData?.type==='cabinet'){
   const x=owner.position.x,z=owner.position.z;
   Object.assign(c,{minX:x-.34,maxX:x+.34,minZ:z-.50,maxZ:z+.50});
  }
  owned.push(c);
 }
 const shellCollision=layout.colliders.map(c=>({...c,navBlock:true,physicalBlock:true,disabled:false,owner:null}));
 if(chapter===2&&state?.floodBlocker){
  const c=state.floodBlocker;
  Object.assign(c,{minX:15.75,maxX:16.35,minZ:-93.6,maxZ:-90.4});
  owned.push(c);
 }
 if(chapter===2&&state?.water){
  state.water.visible=false;
 }
 world.walk=new Set(layout.walk);world.tags=new Map(layout.tags);
 world.colliders=[...shellCollision,...owned];world.navCache.clear();
 world.wallMeshes=[];world.floorMeshes=[];
 world.hasLOS=(a,b)=>{
  const dx=b.x-a.x,dz=b.z-a.z,dist=Math.hypot(dx,dz);
  if(dist<1e-8)return true;
  // Continuous slab intersection, not .32m point samples that can skip
  // thin storefront glazing when adjacent furnishing changes.
  for(const c of world.colliders){
   if(c.disabled||c.physicalBlock===false)continue;
   let enter=1e-7,leave=1-1e-7;
   for(const [p,d,min,max] of [[a.x,dx,c.minX,c.maxX],[a.z,dz,c.minZ,c.maxZ]]){
    if(Math.abs(d)<1e-9){if(p<=min||p>=max){enter=1;leave=0;break;}continue;}
    const t1=(min-p)/d,t2=(max-p)/d;
    enter=Math.max(enter,Math.min(t1,t2));leave=Math.min(leave,Math.max(t1,t2));
    if(enter>=leave)break;
   }
   if(enter<leave)return false;
  }
  const steps=Math.max(1,Math.ceil(dist/.32));
  for(let i=1;i<steps;i++){
   const t=i/steps,x=a.x+dx*t,z=a.z+dz*t;
   if(!world.walk.has(Math.round(x)+','+Math.round(z)))return false;
  }
  return true;
 };
 world.bounds={minX:-47,maxX:86,minZ:-119,maxZ:-22};
 game.mallLevelYV70=layout.y;game.mallLayoutV70=layout;
 game.freightLandingV172=fitFreightLandingV172(game,THREE,chapter);
 return {chapter,level:layout.level,kept:root.children.length,interactables:world.interactables.length,
  obstacles:world.colliders.length};
}

/** One-way, physically situated descent out of M1 for the final employee exit. */
export function descendToExitV70(game){
 if(game.levelIndex!==5||!game.ch6V25?.exitOpen||game.mallGroundExitV70)return false;
 const lower=applyAuthoredCollidersV111(
  buildGameplayLayoutV70({chapter:6,level:'G'}),game.mallV70?.authored
 );
 reconcileFixturesV213(lower,game.mallV70);
 game.world.walk=new Set(lower.walk);
 game.world.tags=new Map(lower.tags);
 game.world.colliders=lower.colliders.map(c=>({...c,navBlock:true,physicalBlock:true,disabled:false,owner:null}));
 game.world.navCache.clear();
 game.mallLayoutV70=lower;
 game.mallLevelYV70=0;
 game.mallGroundExitV70=true;
 if(game.attendant?.root)game.attendant.root.position.y=0;
 if(game.attendant){game.attendant.path=[];game.attendant.pathIndex=0;}
 return true;
}
