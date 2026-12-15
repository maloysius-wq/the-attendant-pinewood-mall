/** V139: real Chapter 1 hiding and Noise Maker restoration.
 * Source GLB is already in the shared authored mall, not a new prop or proxy.
 * The game's original cabinet/decoy/Attendant mechanics remain authoritative.
 */
import * as THREE from '../vendor/three/build/three.module.js';
import {configureCabinetV201} from './hiding-cabinet-v201.js';
import {secondLookReadyV247,huntProtectedV247} from './chapter1-pacing-v247.mjs';
import {FURNISHINGS_V69} from './furnishing-plan-v69.mjs';
import {CHAPTER1_STEALTH_V139,chooseDistantRevealV139} from './chapter1-stealth-plan-v139.mjs';
const SOURCE=FURNISHINGS_V69.fixtures.find(f=>f.id===CHAPTER1_STEALTH_V139.cabinet.id);
if(!SOURCE||SOURCE.role!=='cabinet')throw Error('V139 canonical Fallow cabinet source missing');
const LOCAL_HOST=()=>typeof location!=='undefined'&&
 ['127.0.0.1','localhost'].includes(location.hostname)&&
 new URLSearchParams(location.search).has('chapter1QA');
export function restoreChapter1StealthPickupsV139(source){
 if(typeof source!=='string')throw TypeError('V139 requires the exact V137 original runtime');
 const marker='world.root.add(masterServiceKeyV137);world.interactables.push(masterServiceKeyV137);';
 if(source.split(marker).length!==2||
    source.includes('const noiseMakerV139=makePickup('))
  throw Error('V139 original key/pickup anchor missing or repeated');
 const addition=String.raw`
    // Two actual original prototype pickups lost with the old stores.
    // V70 moves them into genuine measured Chapter 1 walkable locations.
    const noiseMakerV139=makePickup('decoy',new THREE.Vector3(-19.7,.16,-28.1),'Noise Maker');
    world.root.add(noiseMakerV139);world.interactables.push(noiseMakerV139);
    const pagerDecoyV139=makePickup('decoy',new THREE.Vector3(-2.7,.16,28.3),'Pager Decoy');
    world.root.add(pagerDecoyV139);world.interactables.push(pagerDecoyV139);`;
 return source.replace(marker,marker+addition);
}
export function installChapter1StealthV139(game){
 if(!game?.mallV70?.group?.getObjectByName||!Array.isArray(game.world?.interactables)||
    typeof game.enterCabinet!=='function'||typeof game.interact!=='function'||
    typeof game.resetState!=='function'||typeof game.updateInteraction!=='function'||
    typeof game.attendant?.update!=='function'||typeof game.attendant?.hear!=='function'||
    typeof game.attendant?.awaken!=='function')
  throw Error('V139 requires original Game, Attendant and authored mall');
 if(game.__chapter1StealthV139){game.__chapter1StealthV139.bind();return game.__chapter1StealthV139;}
 let sourceModel=null,logical=null,doorLeft=null,doorRight=null;
 const cabinetBindings=new Map();
 const phase={firstCircuitAt:null,revealAt:null,revealed:false,graceUntil:0,tutorialUntil:0,secondLook:false,secondAt:null};
 const resetPhase=()=>{
  Object.assign(phase,{firstCircuitAt:null,revealAt:null,revealed:false,graceUntil:0,tutorialUntil:0,secondLook:false,secondAt:null});
  for(const {left,right,logical:proxy} of cabinetBindings.values()){left.rotation.y=0;right.rotation.y=0;proxy.userData.open=0;}
 };
 const bind=()=>{
  if(game.levelIndex!==0)return;
  const model=game.mallV70.group.getObjectByName('furnished_'+SOURCE.id,true);
  if(!model||model.userData?.modelSource!==SOURCE.model||
     model.userData?.fixtureId!==SOURCE.id||model.userData?.role!=='cabinet'||!model.visible)
   throw Error('V139 original licensed Fallow hide cabinet missing from the true authored mall');
  const left=model.getObjectByName('doorLeft',true),right=model.getObjectByName('doorRight',true);
  if(!left?.isObject3D||!right?.isObject3D||left===right)
   throw Error('V139 genuine licensed hinged door meshes unavailable');
  if(model!==sourceModel){
   sourceModel=model;doorLeft=left;doorRight=right;
   logical=new THREE.Group();logical.name='v139_logical_cabinet_no_geometry';
   logical.position.set(SOURCE.x,0,SOURCE.z);
   logical.rotation.y=SOURCE.yaw||0;
   logical.userData={type:'cabinet',hingeL:left,hingeR:right,open:0,sourceId:SOURCE.id};
  }
  // Real GLB mesh is the raycast target. There is no added visual mesh or
  // duplicated floor collider; original licensed furniture already blocks.
  model.userData.type='cabinet';
  if(!game.world.interactables.includes(model))game.world.interactables.push(model);
  left.rotation.y=0;right.rotation.y=0;logical.userData.open=0;
  // Bind the original measured closed-door cabinets, not every storage prop.
  // Current scene visibility and genuine door nodes are required; never revive
  // retired geometry or manufacture a second collider.
  cabinetBindings.clear();
  const finish=configureCabinetV201(model,left,right);logical.userData.hingeL=finish.left;logical.userData.hingeR=finish.right;
  cabinetBindings.set(model,{left,right,logical,finish});
  for(const fixture of FURNISHINGS_V69.fixtures){
   if(fixture.id===SOURCE.id||fixture.role!=='cabinet'||fixture.model!==SOURCE.model)continue;
   const candidate=game.mallV70.group.getObjectByName('furnished_'+fixture.id,true);
   if(!candidate||candidate.userData?.fixtureId!==fixture.id||candidate.userData?.modelSource!==fixture.model||candidate.userData?.role!=='cabinet')continue;
   let visible=true;for(let parent=candidate;parent;parent=parent.parent)if(!parent.visible){visible=false;break;}
   if(!visible)continue;
   const l=candidate.getObjectByName('doorLeft',true),r=candidate.getObjectByName('doorRight',true);
   if(!l?.isObject3D||!r?.isObject3D||l===r)continue;
   candidate.updateWorldMatrix(true,true);
   const p=candidate.getWorldPosition(new THREE.Vector3());
   if(![p.x,p.y,p.z].every(Number.isFinite))continue;
   const proxy=new THREE.Group();proxy.name='v185_logical_cabinet_'+fixture.id;
   proxy.position.set(p.x,game.mallLevelYV70??0,p.z);
   proxy.rotation.y=fixture.yaw||0;
   proxy.userData={type:'cabinet',hingeL:l,hingeR:r,open:0,sourceId:fixture.id};
   candidate.userData.type='cabinet';
   if(!game.world.interactables.includes(candidate))game.world.interactables.push(candidate);
   l.rotation.y=0;r.rotation.y=0;
   const finish=configureCabinetV201(candidate,l,r);proxy.userData.hingeL=finish.left;proxy.userData.hingeR=finish.right;
   cabinetBindings.set(candidate,{left:l,right:r,logical:proxy,finish});
  }
  for(const entry of game.mallV70.authored?.retailHidingV186||[]){
   const candidate=entry.model,l=candidate.getObjectByName('doorLeft',true),r=candidate.getObjectByName('doorRight',true);
   if(!l||!r)throw Error('V186 measured cabinet door missing '+entry.id);
   const proxy=new THREE.Group();proxy.name='v186_logical_cabinet_'+entry.id;proxy.position.set(entry.center.x,0,entry.center.z);proxy.rotation.y=entry.yaw;
   proxy.userData={type:'cabinet',hingeL:l,hingeR:r,open:0,sourceId:entry.id};
   if(!game.world.interactables.includes(candidate))game.world.interactables.push(candidate);
   const finish=configureCabinetV201(candidate,l,r);proxy.userData.hingeL=finish.left;proxy.userData.hingeR=finish.right;
   cabinetBindings.set(candidate,{left:l,right:r,logical:proxy,entry,finish});
  }
 };
 const origEnter=game.enterCabinet;
 game.enterCabinet=function(cab){
  // Its GLB root has a source-scale transform; the original hide camera
  // expects metre-space localToWorld at y=1.7. Supply a separate invisible
  // logical transform, while animating the ACTUAL doorLeft/doorRight meshes.
  return origEnter.call(this,cabinetBindings.get(cab)?.logical??cab);
 };
 const origAwaken=game.attendant.awaken;
 game.attendant.awaken=function(...args){
  if(game.levelIndex===0&&(!phase.revealed||!phase.secondLook||game.time<phase.graceUntil))return;
  return origAwaken.apply(this,args);
 };
 const origHear=game.attendant.hear;
 game.attendant.hear=function(...args){
  if(game.levelIndex===0&&(!phase.revealed||!phase.secondLook||game.time<phase.graceUntil))return;
  return origHear.apply(this,args);
 };
 const origUpdate=game.attendant.update;
 game.attendant.update=function(...args){
  if(game.levelIndex!==0)return origUpdate.apply(this,args);
  if(phase.firstCircuitAt===null&&game.breakers>0){
   phase.firstCircuitAt=game.time;phase.revealAt=game.time+CHAPTER1_STEALTH_V139.revealDelay;
  }
  if(!phase.revealed){
   if(phase.revealAt===null||game.time<phase.revealAt)return;
   const p=game.controls?.yaw?.position;
   const forward=new THREE.Vector3();
   if(!p||!game.camera?.getWorldDirection)return;
   game.camera.getWorldDirection(forward);forward.y=0;
   if(forward.lengthSq()<.01)return;forward.normalize();
   const at=chooseDistantRevealV139({
    player:p,forward,walk:game.world.walk,
    passable:(x,z)=>game.world.navPassable(x,z),
    sight:(pt)=>game.world.hasLOS(p,pt),
    allowSide:game.time-phase.revealAt>CHAPTER1_STEALTH_V139.sideFallbackSeconds
   });
   if(!at)return;
   this.awake=true;
   this.root.position.set(at.x,game.mallLevelYV70??0,at.z);
   this.prevPos.copy(this.root.position);
   this.root.visible=true;this.root.lookAt(p.x,game.mallLevelYV70??0,p.z);
   this.state='stalk';this.path=[];this.pathIndex=0;
   this.peekUntil=game.time+CHAPTER1_STEALTH_V139.peekSeconds;
   this.nextStalk=CHAPTER1_STEALTH_V139.graceSeconds+8;
   phase.revealed=true;phase.graceUntil=game.time+CHAPTER1_STEALTH_V139.graceSeconds;
   phase.tutorialUntil=game.time+6.5;
  }
  // Prevent any real hunt before the sighting is over and the player has
  // received a recoverable breathing/hiding/decoy tutorial window.
  if(secondLookReadyV247({secondLook:phase.secondLook,breakers:game.breakers,named:game.pcasNamedV247,now:game.time,graceUntil:phase.graceUntil,state:this.state})){
   const p=game.controls.yaw.position,forward=game.camera.getWorldDirection(new THREE.Vector3());forward.y=0;forward.normalize();
   const at=chooseDistantRevealV139({player:p,forward,walk:game.world.walk,passable:(x,z)=>game.world.navPassable(x,z),sight:pt=>game.world.hasLOS(p,pt),allowSide:true});
   if(at){this.awake=true;this.root.position.set(at.x,game.mallLevelYV70??0,at.z);this.prevPos.copy(this.root.position);this.root.visible=true;this.root.lookAt(p.x,game.mallLevelYV70??0,p.z);this.state='stalk';this.path=[];this.pathIndex=0;this.peekUntil=game.time+3;this.nextStalk=20;phase.secondLook=true;phase.secondAt=game.time;phase.graceUntil=game.time+12;}
  }
  if(huntProtectedV247(phase,game.time)&&this.state!=='stalk')return;
  return origUpdate.apply(this,args);
 };
 const origInteract=game.interact;
 game.interact=function(...args){
  const before=this.breakers;
  const out=origInteract.apply(this,args);
  if(this.levelIndex===0&&before===0&&this.breakers>0&&phase.firstCircuitAt===null){
   phase.firstCircuitAt=this.time;phase.revealAt=this.time+CHAPTER1_STEALTH_V139.revealDelay;
  }
  return out;
 };
 const origUpdateInteraction=game.updateInteraction;
 game.updateInteraction=function(...args){
  const result=origUpdateInteraction.apply(this,args);
  if(this.levelIndex===0&&this.running&&!this.modal&&!this.playerHidden&&
     !this.interactTarget&&this.time<phase.tutorialUntil){
   const hint=typeof document!=='undefined'?document.getElementById('hint'):null;
   if(hint){
    hint.textContent='Stay quiet: E hide in a cabinet  •  C hold breath  •  Q throw Noise Maker';
    hint.classList.add('show');
   }
  }
  return result;
 };
 const origReset=game.resetState;
 game.resetState=function(...args){const result=origReset.apply(this,args);resetPhase();return result;};
 const snapshot=()=>({
  version:139,chapter:game.levelIndex+1,attached:!!sourceModel,
  cabinets:[...cabinetBindings].map(([model,binding])=>({id:binding.logical.userData.sourceId,interactive:game.world.interactables.includes(model),position:binding.logical.position.toArray(),room:binding.entry?.room??model.userData.roomId,approach:binding.entry?.approach??null,finish:{outward:binding.finish?.outward,material:binding.finish?.material}})),
  cabinet:{id:SOURCE.id,source:SOURCE.model,
   interactive:!!sourceModel&&game.world.interactables.includes(sourceModel),
   leftDoorY:doorLeft?.rotation.y??null,rightDoorY:doorRight?.rotation.y??null},
  pickups:game.world.interactables.filter(x=>x.userData?.type==='decoy').map(x=>({
   label:x.userData.label,x:x.position.x,z:x.position.z,collected:!!x.userData.collected})),
  firstCircuitAt:phase.firstCircuitAt,revealAt:phase.revealAt,
  revealed:phase.revealed,graceUntil:phase.graceUntil,secondLook:phase.secondLook,secondAt:phase.secondAt,
  attendantState:game.attendant.state,attendantVisible:!!game.attendant.root.visible,
  attendantPosition:{x:game.attendant.root.position.x,z:game.attendant.root.position.z},
  playerHidden:!!game.playerHidden,decoys:game.decoys
 });
 const api=Object.freeze({version:139,bind,getState:snapshot});
 game.__chapter1StealthV139=api;
 bind();
 if(LOCAL_HOST()&&typeof window!=='undefined'){
  window.__PINEWOOD_CH1_STEALTH_V139_QA__={
   getState:snapshot,
   testRetailCabinetsV186(){
    if(game.levelIndex!==0||!game.running||game.modal)throw Error('Chapter 1 must be playing');
    const p=game.controls.yaw.position,old=p.clone(),oldYaw=game.controls.yaw.rotation.y,oldPitch=game.controls.pitch.rotation.x,out=[];
    const colliders=game.mallLayoutV70?.colliders;
    if(!Array.isArray(colliders)||!colliders.length)throw Error('V205 actual gameplay colliders unavailable');
    // QA only: use the real source doors, real camera and native updateHide at
    // 60 Hz. AABB contacts are conservative candidates, not mesh intersections.
    const dt=1/60,steps=90,box=new THREE.Box3(),overlap=(a,b)=>a.min.x<b.maxX-.01&&a.max.x>b.minX+.01&&a.min.z<b.maxZ-.01&&a.max.z>b.minZ+.01;
    try{for(const [model,binding] of cabinetBindings){
      const e=binding.entry;if(!e)continue;
      const {x,z}=e.approach;p.set(x,1.7,z);game.controls.yaw.rotation.y=Math.atan2(x-e.center.x,z-e.center.z);game.controls.pitch.rotation.x=-.12;game.camera.updateWorldMatrix(true,false);game.updateInteraction();
      const aimed=game.interactTarget===model,standable=game.world.canStand(x,z);
      let hidden=false,exited=false,exitStandable=false,opening=null,frames=0,maxAngles=[0,0],finite=true,minCameraDistance=Infinity;
      const restingContacts=new Set(),sweptContacts=new Set(),sweepByPhase={enter:new Set(),exit:new Set()};
      const obstacles=colliders.filter(c=>c.id!==e.id);
      function sample(phase){
       model.updateWorldMatrix(true,true);
       const doors=[binding.left,binding.right];
       for(let i=0;i<2;i++){
        const door=doors[i],angle=door.rotation.y;
        box.setFromObject(door);
        if(![angle,box.min.x,box.min.y,box.min.z,box.max.x,box.max.y,box.max.z,p.x,p.y,p.z].every(Number.isFinite)){finite=false;continue;}
        if(Math.abs(angle)>Math.abs(maxAngles[i]))maxAngles[i]=angle;
        const hits=obstacles.filter(c=>overlap(box,c));
        for(const c of hits){const id=String(c.id??c.kind??'unknown');if(phase==='rest')restingContacts.add(id);else{sweptContacts.add(id);sweepByPhase[phase].add(id);}}
        if(phase!=='rest')minCameraDistance=Math.min(minCameraDistance,Math.hypot(Math.max(box.min.x-p.x,0,p.x-box.max.x),Math.max(box.min.z-p.z,0,p.z-box.max.z)));
       }
       if(phase!=='rest')frames++;
      }
      sample('rest');
      if(aimed&&standable){
       game.interact();
       for(let n=0;n<steps;n++){game.updateHide(dt);sample('enter');if(n===14)opening=[binding.left.rotation.y,binding.right.rotation.y];}
       hidden=!!game.playerHidden;
       if(hidden){
        game.interact();
        for(let n=0;n<steps;n++){game.updateHide(dt);sample('exit');}
        exited=!game.playerHidden;exitStandable=game.world.canStand(p.x,p.z);
       }
      }
      const finalAngles=[binding.left.rotation.y,binding.right.rotation.y],outwardSigns=[binding.finish.left.sign,binding.finish.right.sign];
      if(hidden&&exited&&(!finite||frames!==2*steps||maxAngles.some((v,i)=>Math.abs(v)<.05||Math.sign(v)!==outwardSigns[i])||finalAngles.some(v=>Math.abs(v)>.02)))throw Error('V205 native cabinet animation failed '+e.id+' '+JSON.stringify({frames,finite,maxAngles,finalAngles}));
      out.push({id:e.id,room:e.room,aimed,standable,hidden,exited,exitStandable,opening,outwardSigns,finish:binding.finish.material,sweep:{frames,dt,finite,maxAngles,finalAngles,minCameraDistance:Number.isFinite(minCameraDistance)?minCameraDistance:null,restingContacts:[...restingContacts],sweptContacts:[...sweptContacts],newContacts:[...sweptContacts].filter(id=>!restingContacts.has(id)),enterContacts:[...sweepByPhase.enter],exitContacts:[...sweepByPhase.exit]}});
    }}finally{p.copy(old);game.controls.yaw.rotation.y=oldYaw;game.controls.pitch.rotation.x=oldPitch;game.camera.updateWorldMatrix(true,false);}return out;
   },
   viewRealCabinetForTest(){
    if(game.levelIndex!==0||!game.running||game.modal)throw Error('Chapter 1 must be playing');
    // The V69 original bookcaseClosedDoors GLB faces toward negative Z.
    // Stand at its physical SOUTH front door, not the side of its collider.
    // Update inherited camera matrices before calling the real E raycast:
    // the local QA placement otherwise uses a stale prior animation frame.
    game.controls.yaw.position.set(SOURCE.x,1.7,SOURCE.z-1.9);
    game.controls.yaw.rotation.y=Math.PI;
    game.controls.pitch.rotation.x=0;
    game.camera.updateWorldMatrix(true,false);
    sourceModel.updateWorldMatrix(true,true);
    game.updateInteraction();
    const hits=game.raycaster.intersectObjects(game.world.interactables,true).slice(0,4);
    return {state:snapshot(),target:game.interactTarget?.name??null,
     camera:game.controls.yaw.position.toArray(),
     expected:sourceModel.name,
     rayHits:hits.map(h=>({name:h.object.name,distance:Number(h.distance.toFixed(3)),
      parent:h.object.parent?.name||null})),
     sourceVisible:sourceModel.visible,
     sourceWorld:sourceModel.getWorldPosition(new THREE.Vector3()).toArray()};
   },
   viewNorthGalleryForTest(){
    if(game.levelIndex!==0||!game.running||game.modal)throw Error('Chapter 1 must be playing');
    game.controls.yaw.position.set(0,1.7,-96);
    game.controls.yaw.rotation.y=0;
    game.controls.pitch.rotation.x=0;
    return snapshot();
   },
   collectRealNoiseMakerForTest(){
    if(game.levelIndex!==0||!game.running||game.modal)throw Error('Chapter 1 must be playing');
    const dec=game.world.interactables.find(o=>o.userData?.type==='decoy'&&
      o.userData.label==='Noise Maker'&&!o.userData.collected);
    if(!dec)throw Error('Genuine original Noise Maker pickup missing');
    const old=game.interactTarget;try{game.interactTarget=dec;game.interact();}
    finally{game.interactTarget=old;}
    return snapshot();
   },
   enterRealCabinetForTest(){
    if(game.levelIndex!==0||!game.running||game.modal)throw Error('Chapter 1 must be playing');
    const old=game.interactTarget;
    try{game.interactTarget=sourceModel;game.interact();game.updateHide(1.25);}
    finally{game.interactTarget=old;}
    return snapshot();
   },
   exitRealCabinetForTest(){
    if(!game.playerHidden)throw Error('Player not genuinely hidden');
    game.interact();game.updateHide(1.17);return snapshot();
   },
   throwRealDecoyForTest(){
    if(game.decoys<1)throw Error('No real decoy collected');
    game.throwDecoy();return {state:snapshot(),liveThrown:game.decoyObjs.length};
   },
   stepPacingV247(n=24,dt=.04){
    if(game.levelIndex!==0||!game.running||game.modal||game.dead||game.won||
       !Number.isInteger(n)||n<1||n>60||dt<=0||dt>.05)
     throw Error('V247 requires live original Chapter 1 for bounded desktop stepping');
    // Same bounded native game-time updates as V142/V152. Actual audio
    // channel and async callbacks retain real WebAudio time; no fake flags,
    // named page, sightings, breaker state or voice-lock injection.
    for(let i=0;i<n&&!phase.secondLook;i++){
     game.time+=dt;game.updateStory();
     game.attendant.update(dt,game.time,game.controls.yaw.position,0);
    }
    return {time:game.time,breakers:game.breakers,named:!!game.pcasNamedV247,
     revealed:phase.revealed,secondLook:phase.secondLook,
     state:game.attendant.state,visible:!!game.attendant.root.visible,
     graceUntil:phase.graceUntil,secondAt:phase.secondAt,
     scheduler:window.__PINEWOOD_HANDOFF_V152_QA__?.inspect()};
   },
   revealFromActualSceneForTest(){
    if(game.levelIndex!==0||game.breakers<1||phase.revealAt===null)
     throw Error('Actual breaker not activated');
    game.time=Math.max(game.time,phase.revealAt+.01);
    game.attendant.update(.016,game.time,game.controls.yaw.position,0);
    return snapshot();
   }
  };
 }
 return api;
}
