/**
 * V250 Below Grade (Level 2) Spatial, Wall-Mount, Signage & Atmosphere Overhaul.
 * Fixes floating switches/breakers, clears walkway clutter, adds directional
 * junction signage & overhead industrial pipes, and applies damp concrete
 * basement walls/ceiling/fog without altering canonical Chapter 2 progression.
 */
export function patchBelowGradeV250(source){
  const fail=msg=>{throw new Error('Below Grade v250 patch failed: '+msg);};
  const replaceOnce=(label,needle,replacement)=>{
    const first=source.indexOf(needle);if(first<0)fail(label+': marker missing');
    if(source.indexOf(needle,first+needle.length)>=0)fail(label+': marker is not unique');
    source=source.slice(0,first)+replacement+source.slice(first+needle.length);
  };

  // 1. Remove random mid-walkway crates and mount Relay E flush on the north end wall (z=-18.38)
  replaceOnce('Level 2 Relay E wall mount and clear walkway crates',
    "for(const[id,x,z,r]of[['D',-20.43,-10,Math.PI/2],['E',11.43,-10,-Math.PI/2]]){const b=makeBreaker(new THREE.Vector3(x,.68,z),r,id);world.root.add(b);world.interactables.push(b);}",
    "for(const[id,x,y,z,r]of[['D',-20.38,.95,-11.0,Math.PI/2],['E',9.0,.95,-18.38,0]]){const b=makeBreaker(new THREE.Vector3(x,y,z),r,id);world.root.add(b);world.interactables.push(b);}"
  );

  replaceOnce('Level 2 clear mid-walkway cabinet and scattered crates',
    "const cab=makeCabinet(new THREE.Vector3(-27.55,0,-8.35),Math.PI/2);world.root.add(cab);world.addCollider(-27.55,-8.35,.46,.82,{navBlock:true,owner:cab});world.interactables.push(cab);\n    const dec=makePickup('decoy',new THREE.Vector3(-8,.18,18),'Maintenance Buzzer');",
    "for(const [cid,cx,cz,cr] of [['b1_cab_spine',-27.5,-3.86,Math.PI],['b1_cab_west',-25.5,-3.86,Math.PI],['b1_cab_east',-23.5,-3.86,Math.PI]]){const cab=makeCabinet(new THREE.Vector3(cx,0,cz),cr);cab.userData.id=cid;world.root.add(cab);world.addCollider(cx,cz,1.0,.7,{navBlock:true,owner:cab});world.interactables.push(cab);}\n    const dec2=makePickup('decoy',new THREE.Vector3(-6.0,.18,19.2),'Service Buzzer');world.root.add(dec2);world.interactables.push(dec2);\n    const dec=makePickup('decoy',new THREE.Vector3(-7.2,.18,19.2),'Maintenance Buzzer');"
  );

  replaceOnce('Level 2 replace scattered walkway crates with wall-tucked storage',
    "// Service props / pipes / crates\n    const crateMat=new THREE.MeshStandardMaterial({color:0x5b4a37,roughness:.94});for(const[x,z]of[[-27,-6],[-25,-8],[-5,22],[25,-10],[15,16]]){const c=addBox(world.root,new THREE.Vector3(x,.45,z),new THREE.Vector3(.9,.9,.9),crateMat,rand(0,TAU));world.addColliderFrom(c,{navBlock:true});}",
    "// Wall-tucked service storage (walkways kept clear)\n    const crateMat=new THREE.MeshStandardMaterial({color:0x4b3f32,roughness:.94});for(const[x,z]of[[-28.95,-4.15],[-14.95,28.95]]){const c=addBox(world.root,new THREE.Vector3(x,.42,z),new THREE.Vector3(.82,.84,.82),crateMat,0);world.addColliderFrom(c,{navBlock:true});}"
  );

  // 2. Fix Relay D wall mount, Feeder 4 & Sump 2 wall heights, clear machines from walkways,
  //    add overhead pipes, directional junction signs, floor drains, and physical flood barrier.
  replaceOnce('Level 2 Below Grade overhaul helpers and buildBelowGradeV21',
    "  // Mount Relay D's legacy breaker cabinet on the real X-wall segment at x=-20.50, z=-11.0.\n  const breakerD=world.interactables.find(o=>o.userData?.type==='breaker'&&o.userData?.id==='D');\n  if(breakerD)breakerD.position.z=-11.0;\n  const serviceFloor=new THREE.MeshStandardMaterial({color:0x14181a,roughness:.94,metalness:.015}),waterMat=new THREE.MeshStandardMaterial({color:0x243a40,emissive:0x071116,emissiveIntensity:.32,transparent:true,opacity:.48,roughness:.28,metalness:.12,side:THREE.DoubleSide});\n  const lowFloor=new THREE.Mesh(new THREE.PlaneGeometry(4.35,12.45),serviceFloor);lowFloor.rotation.x=-Math.PI/2;lowFloor.position.set(9,.009,-11.45);world.root.add(lowFloor);\n  const water=new THREE.Mesh(new THREE.PlaneGeometry(4.28,12.25),waterMat);water.rotation.x=-Math.PI/2;water.position.set(9,.035,-11.45);water.userData.chapter2Setpiece='flooded-east-corridor-v21';world.root.add(water);s.water=water;\n  s.floodBlocker=world.addCollider(9,-5.15,4.85,1.12,{navBlock:true,owner:water,pad:.02});\n\n  makeMachineBankV21(world,-26.3,-7.2,Math.PI/2,'loading-compressor-v21');\n  makeMachineBankV21(world,-11.3,24.4,0,'sump-pump-v21');\n  makeMachineBankV21(world,6.0,15.6,Math.PI/2,'service-generator-v21');\n  addPipeRunV21(world,new THREE.Vector3(-11.3,1.05,24.0),new THREE.Vector3(-4.0,1.05,24.0),.085,0x596165);\n  addPipeRunV21(world,new THREE.Vector3(-4.0,1.05,24.0),new THREE.Vector3(-4.0,1.05,18.2),.085,0x596165);\n  addPipeRunV21(world,new THREE.Vector3(9,2.38,-17.0),new THREE.Vector3(9,2.38,-5.6),.07,0x6a5950);\n\n  const feeder=makeServiceControlV21(new THREE.Vector3(-27.0,.08,-10.35),0,'feeder','FEEDER 4','ISOLATION');world.root.add(feeder);world.interactables.push(feeder);s.feederControl=feeder;\n  const pump=makeServiceControlV21(new THREE.Vector3(-8.0,.08,29.35),Math.PI,'pump','SUMP 2','MANUAL RUN');world.root.add(pump);world.interactables.push(pump);s.pumpControl=pump;",
    `  // Ensure Relay D sits flush on the west corridor wall at x=-20.38, z=-11.0
  const breakerD=world.interactables.find(o=>o.userData?.type==='breaker'&&o.userData?.id==='D');
  if(breakerD){breakerD.position.set(-20.38,.95,-11.0);breakerD.rotation.y=Math.PI/2;}
  const breakerE=world.interactables.find(o=>o.userData?.type==='breaker'&&o.userData?.id==='E');
  if(breakerE){breakerE.position.set(9.0,.95,-18.38);breakerE.rotation.y=0;}

  // Sub-basement atmosphere: damp concrete walls, dark ceiling, overhead pipes & floor drains
  applyBasementAtmosphereV250(world);

  const serviceFloor=new THREE.MeshStandardMaterial({color:0x101416,roughness:.95,metalness:.02}),waterMat=new THREE.MeshStandardMaterial({color:0x1c343b,emissive:0x061014,emissiveIntensity:.38,transparent:true,opacity:.62,roughness:.18,metalness:.22,side:THREE.DoubleSide});
  const lowFloor=new THREE.Mesh(new THREE.PlaneGeometry(4.35,12.45),serviceFloor);lowFloor.rotation.x=-Math.PI/2;lowFloor.position.set(9,.009,-11.45);world.root.add(lowFloor);
  const water=new THREE.Mesh(new THREE.PlaneGeometry(4.28,12.25),waterMat);water.rotation.x=-Math.PI/2;water.position.set(9,.085,-11.45);water.userData.chapter2Setpiece='flooded-east-corridor-v21';world.root.add(water);s.water=water;
  s.floodBlocker=world.addCollider(9,-5.15,4.85,1.12,{navBlock:true,owner:water,pad:.02});
  s.floodBarrier=addFloodBarrierV250(world,9,-5.15);

  // Wall-tucked machinery (walkways and doorways kept completely clear)
  makeMachineBankV21(world,-28.95,-7.0,Math.PI/2,'loading-compressor-v21');
  makeMachineBankV21(world,-10.5,28.98,Math.PI,'sump-pump-v21');
  makeMachineBankV21(world,6.0,17.98,Math.PI,'service-generator-v21');

  // Overhead discharge & electrical conduit runs (high above head height, never blocking rooms)
  addPipeRunV21(world,new THREE.Vector3(-27.0,1.51,-10.38),new THREE.Vector3(-27.0,2.62,-10.38),.032,0x736954);
  addPipeRunV21(world,new THREE.Vector3(-27.0,2.62,-10.38),new THREE.Vector3(-20.4,2.62,-10.38),.032,0x736954);
  addPipeRunV21(world,new THREE.Vector3(-20.4,1.45,-11.0),new THREE.Vector3(-20.4,2.62,-11.0),.03,0x736954);
  addPipeRunV21(world,new THREE.Vector3(-8.0,1.51,29.38),new THREE.Vector3(-8.0,2.62,29.38),.032,0x596165);
  addPipeRunV21(world,new THREE.Vector3(-10.5,1.36,29.02),new THREE.Vector3(-10.5,2.52,29.02),.075,0x596165);
  addPipeRunV21(world,new THREE.Vector3(-10.5,2.52,29.02),new THREE.Vector3(-7.0,2.52,16.0),.075,0x596165);
  addPipeRunV21(world,new THREE.Vector3(9,2.44,-18.2),new THREE.Vector3(9,2.44,1.8),.075,0x6a5950);
  addPipeRunV21(world,new THREE.Vector3(-23.5,2.54,-1.8),new THREE.Vector3(23.5,2.54,-1.8),.065,0x4c5457);
  addPipeRunV21(world,new THREE.Vector3(-23.5,2.64,1.8),new THREE.Vector3(20.5,2.64,1.8),.055,0x5a5047);
  addPipeRunV21(world,new THREE.Vector3(9.0,1.45,-18.38),new THREE.Vector3(9.0,2.44,-18.38),.03,0x736954);

  // Grated floor drains in Sump Maintenance and Flooded East Corridor
  addFloorDrainV250(world,-10.5,27.5);
  addFloorDrainV250(world,9.0,-16.8);

  // Wall-mounted controls at chest height (flush against concrete walls)
  const feeder=makeServiceControlV21(new THREE.Vector3(-27.0,.65,-10.36),0,'feeder','FEEDER 4','ISOLATION');world.root.add(feeder);world.interactables.push(feeder);s.feederControl=feeder;
  const pump=makeServiceControlV21(new THREE.Vector3(-8.0,.65,29.36),Math.PI,'pump','SUMP 2','MANUAL RUN');world.root.add(pump);world.interactables.push(pump);s.pumpControl=pump;

  // Directional basement signage so every wing & objective is immediately readable
  addBasementSignageV250(world);`
  );

  // 3. Lower flood barrier when Sump 2 finishes draining + keep water drain animation aligned with B1 floor
  replaceOnce('Level 2 drain water and lower flood barrier',
    "if(s.pumpRunning&&!s.drained){s.drainElapsed+=dt;const t=clamp(s.drainElapsed/9.0,0,1);if(s.water){s.water.position.y=(this.mallLevelYV70??0)+.035-t*.18;s.water.material.opacity=.48*(1-t*.82);}if(t>=1){s.drained=true;if(s.floodBlocker)s.floodBlocker.disabled=true;",
    "this.belowGradeV253?.update?.(dt);if(s.pumpRunning&&!s.drained){s.drainElapsed+=dt;const t=clamp(s.drainElapsed/9.0,0,1);if(s.water){s.water.position.y=(this.mallLevelYV70??0)+.085-t*.14;s.water.material.opacity=.62*(1-t*.85);}if(t>=1){s.drained=true;if(s.floodBlocker)s.floodBlocker.disabled=true;if(s.floodBarrier)s.floodBarrier.visible=false;"
  );
  // 3A. V265: Drive live 4-CRT surveillance monitors, shutter indicators, and pooled lighting in Chapter 3
  replaceOnce('Chapter 3 security live update hook',
    "updateSecurityV22(dt){\n    if(this.levelIndex!==2||!this.ch3V22)return;const s=this.ch3V22,p=this.controls.yaw.position;",
    "updateSecurityV22(dt){\n    if(this.levelIndex!==2||!this.ch3V22)return;this.securityV265?.update?.(dt);const s=this.ch3V22,p=this.controls.yaw.position;"
  );

  // 3A2. V267: Full Level 2 North Service Lift escape sequence:
  // animate door opening -> board lift & turn around -> Attendant charges & door slams shut just in time ->
  // wait inside the ascending cab until Renee finishes ch2_exit before transitioning to Chapter 3!
  replaceOnce('Level 2 lift and Chapter 3 exit and arrival resets on chapter reset',
    "this.hideTransition=null;this.hiddenYaw=0;",
    "this.hideTransition=null;this.b1LiftExitV267=null;this.ch3ExitV269=null;this.b1ArrivalV270=null;this.ch3ArrivalV270=null;this.hiddenYaw=0;"
  );
  replaceOnce('Chapter 2 and Chapter 3 elevator arrival cinematics in beginPlay',
    "else if(this.levelIndex===1)this.storyV17.queueDialogue('ch2_start',.7);else if(this.levelIndex===2)this.storyV17.queueDialogue('ch3_start',.7);",
    "else if(this.levelIndex===1){const vt=new URLSearchParams(location.search).has('visualTest');this.storyV17.queueDialogue('ch2_start',vt?.7:2.2);if(!vt)this.startB1ArrivalV270();}else if(this.levelIndex===2){const vt=new URLSearchParams(location.search).has('visualTest');this.storyV17.queueDialogue('ch3_start',vt?.7:2.2);if(!vt)this.startCh3ArrivalV270();}"
  );
  replaceOnce('Level 2 lift exit triggers cinematic boarding instead of 1.8s cutoff',
    "if(this.levelIndex===1&&this.exitObject===o&&o.userData.open){this.storyV17.queueDialogue('ch2_exit',.4);setTimeout(()=>{if(!this.dead)this.winChapter();},1800);}",
    "if(this.levelIndex===1&&this.exitObject===o&&o.userData.open){if(!this.b1LiftExitV267){this.storyV17.queueDialogue('ch2_exit',.4);this.startB1LiftExitV267(o);}}"
  );
  replaceOnce('Chapter 3 East Wing fire door exit waits for Renee to finish ch3_exit',
    "if(this.levelIndex===2&&this.exitObject===o&&o.userData.open){this.storyV17.queueDialogue('ch3_exit',.35);setTimeout(()=>{if(!this.dead)this.completeSecurityV22();},1800);}",
    "if(this.levelIndex===2&&this.exitObject===o&&o.userData.open){if(!this.ch3ExitV269){this.storyV17.queueDialogue('ch3_exit',.35);this.startCh3ExitV269(o);}}"
  );
  replaceOnce('Level 2 and Chapter 3 arrival and exit update intercept',
    "this.updateHide(dt);this.updateDecoys(dt);this.updateElevator(dt);",
    "this.updateHide(dt);this.updateDecoys(dt);this.updateElevator(dt);if(this.b1ArrivalV270){this.updateB1ArrivalV270(dt);return;}if(this.ch3ArrivalV270){this.updateCh3ArrivalV270(dt);return;}if(this.b1LiftExitV267){this.updateB1LiftExitV267(dt);return;}if(this.ch3ExitV269){this.updateCh3ExitV269(dt);return;}"
  );
  replaceOnce('Insert V267 Level 2 lift exit methods',
    "  updateBelowGradeV21(dt){",
`  startB1LiftExitV267(door){
    const p=this.controls.yaw.position.clone(),yaw=this.controls.yaw.rotation.y,pitch=this.controls.pitch.rotation.x;
    const baseY=(this.mallLevelYV70??-4.3)+1.70;
    const normA=a=>THREE.MathUtils.euclideanModulo(a+Math.PI,TAU)-Math.PI;
    this.b1LiftExitV267={
      door,t:0,baseY,startPos:p,startYaw:normA(yaw),startPitch:pitch,
      approachPos:new THREE.Vector3(32.0,baseY,-111.75),
      cabPos:new THREE.Vector3(32.0,baseY,-113.92),
      attendantSpawned:false,doorClosed:false,doorImpact:false,stepSoundT:0
    };
    this.attendant.stunUntil=this.time+20;
    UI.hint('North Service Lift opening…');
  }
  updateB1LiftExitV267(dt){
    const ex=this.b1LiftExitV267;if(!ex)return;
    ex.t+=dt;const t=ex.t,y0=this.mallLevelYV70??-4.3,d=ex.door;
    const smooth01=v=>{const c=clamp(v,0,1);return c*c*(3-2*c);};
    // Animate the steel lift shutter smoothly (faster slam on close!)
    if(d){
      const rate=ex.doorClosed?12:6.5;
      d.userData.anim=lerp(d.userData.anim||0,d.userData.open?1:0,smooth(dt,rate));
      if(d.userData.slab)d.userData.slab.position.y=1.32+d.userData.anim*2.7;
      if(d.userData.collider)d.userData.collider.disabled=d.userData.anim>.72;
    }
    const camPos=this.controls.yaw.position;
    if(t<1.05){
      // Phase 1: Lift gate rolls open while player lines up facing north into the lit cab
      const e=smooth01(t/1.05);
      camPos.lerpVectors(ex.startPos,ex.approachPos,e);
      this.controls.yaw.rotation.y=lerp(ex.startYaw,0,e);
      this.controls.pitch.rotation.x=lerp(ex.startPitch,0,e);
    }else if(t<2.35){
      // Phase 2: Step into the lift cab, then spin 180 deg to face south back out the open door
      const walkE=smooth01((t-1.05)/.78);
      camPos.lerpVectors(ex.approachPos,ex.cabPos,walkE);
      camPos.y=ex.baseY+Math.sin(walkE*Math.PI*3)*.032*(1-walkE);
      if(walkE<.92){ex.stepSoundT+=dt;if(ex.stepSoundT>.30){ex.stepSoundT=0;audio.step(false,false);}}
      const turnE=smooth01((t-1.52)/.78);
      this.controls.yaw.rotation.y=lerp(0,Math.PI,turnE);
      this.controls.pitch.rotation.x=lerp(0,-.04,turnE);
      if(t>1.45&&!ex.attendantSpawned){
        ex.attendantSpawned=true;
        const a=this.attendant;
        a.awake=true;a.state='hunt';a.root.visible=true;
        a.root.position.set(31.85,y0,-104.2);a.root.rotation.set(0,Math.PI,0);
        if(a.prevPos)a.prevPos.copy(a.root.position);
        UI.hint('Inside the lift — close the gate!');
      }
    }else{
      // Phase 3 & 4: Door slams shut inches before The Attendant reaches the threshold; ride & wait for Renee
      camPos.copy(ex.cabPos);
      this.controls.yaw.rotation.y=Math.PI;
      if(!ex.doorClosed&&t>=2.45){
        ex.doorClosed=true;
        if(d)d.userData.open=false;
        audio.slam();
        UI.hint('Closing lift gate!');
      }
      if(!ex.doorImpact&&t>=2.92){
        ex.doorImpact=true;
        audio.impact(.68);
        UI.static(300);
        UI.flash();
        UI.hint('North Service Lift ascending to Security…');
      }
      // Brief camera jolt on door slam + subtle ascending cab hum vibration
      const jolt=ex.doorImpact&&t<3.28?(1-(t-2.92)/.36)*.045:0;
      const hum=t>3.35?Math.sin(t*30)*.0035:0;
      camPos.x=ex.cabPos.x+(jolt?Math.sin(t*95)*jolt:0);
      camPos.y=ex.baseY+hum+(jolt?Math.cos(t*80)*jolt*.5:0);
      this.controls.pitch.rotation.x=-.04+(jolt?Math.sin(t*70)*jolt*.8:0);
    }
    // Drive The Attendant sprinting down b1_stair toward the lift door until the gate slams shut
    if(ex.attendantSpawned){
      const a=this.attendant,before=a.root.position.clone();
      const chargeE=clamp((t-1.45)/1.42,0,1);
      const targetZ=lerp(-104.2,-111.72,chargeE);
      a.root.position.set(lerp(31.85,32.0,chargeE),y0,targetZ);
      a.root.rotation.set(0,Math.PI,0);
      a.state=chargeE<1?'hunt':'stalk';
      a.visualV184?.tick?.(dt,this.time,before);
    }
    // Keep flashlight aimed & suspense audio ticking
    this.flashlight.position.copy(camPos);
    const fdir=new THREE.Vector3();this.camera.getWorldDirection(fdir);
    this.flashlight.target.position.copy(camPos).add(fdir.multiplyScalar(3));
    const near=ex.attendantSpawned?(ex.doorImpact?clamp(1-(t-2.92)*.22,.15,.95):.88):.15;
    audio.tick(dt,near,near*.85,0);
    // Wait inside the lift until Renee's ch2_exit transmission completes cleanly (with safe fallback timeout)
    const voiceDone=!audio.voiceBusyV27()&&this.time>=(this.storyVoiceUntilV27||0)-.15&&this.storyQueue.length===0;
    if((t>=4.8&&voiceDone)||t>=16.0){
      this.b1LiftExitV267=null;
      this.winChapter();
    }
  }
  startCh3ExitV269(door){
    const p=this.controls.yaw.position.clone(),yaw=this.controls.yaw.rotation.y,pitch=this.controls.pitch.rotation.x;
    const baseY=(this.mallLevelYV70??0)+1.70;
    const normA=a=>THREE.MathUtils.euclideanModulo(a+Math.PI,TAU)-Math.PI;
    this.ch3ExitV269={
      door,t:0,baseY,startPos:p,startYaw:normA(yaw),startPitch:pitch,
      approachPos:new THREE.Vector3(54.45,baseY,-99.0),
      beyondPos:new THREE.Vector3(56.35,baseY,-99.0),
      doorClosed:false,stepSoundT:0
    };
    this.attendant.stunUntil=this.time+25;
    UI.hint('East Wing fire door opening…');
  }
  updateCh3ExitV269(dt){
    const ex=this.ch3ExitV269;if(!ex)return;
    ex.t+=dt;const t=ex.t,d=ex.door;
    const smooth01=v=>{const c=clamp(v,0,1);return c*c*(3-2*c);};
    if(d){
      const rate=ex.doorClosed?11:6.5;
      d.userData.anim=lerp(d.userData.anim||0,d.userData.open?1:0,smooth(dt,rate));
      if(d.userData.slab)d.userData.slab.position.y=1.32+d.userData.anim*2.7;
      if(d.userData.collider)d.userData.collider.disabled=d.userData.anim>.72;
    }
    const camPos=this.controls.yaw.position;
    if(t<1.0){
      const e=smooth01(t/1.0);
      camPos.lerpVectors(ex.startPos,ex.approachPos,e);
      this.controls.yaw.rotation.y=lerp(ex.startYaw,-Math.PI/2,e);
      this.controls.pitch.rotation.x=lerp(ex.startPitch,0,e);
    }else if(t<2.15){
      const walkE=smooth01((t-1.0)/1.15);
      camPos.lerpVectors(ex.approachPos,ex.beyondPos,walkE);
      camPos.y=ex.baseY+Math.sin(walkE*Math.PI*3)*.03*(1-walkE);
      this.controls.yaw.rotation.y=-Math.PI/2;
      this.controls.pitch.rotation.x=0;
      if(walkE<.92){ex.stepSoundT+=dt;if(ex.stepSoundT>.32){ex.stepSoundT=0;audio.step(false,false);}}
    }else{
      camPos.copy(ex.beyondPos);
      this.controls.yaw.rotation.y=-Math.PI/2;
      this.controls.pitch.rotation.x=0;
      if(!ex.doorClosed){
        ex.doorClosed=true;
        if(d)d.userData.open=false;
        audio.slam();
        UI.hint('East Wing fire door sealed behind you — listening to Dispatch…');
      }
    }
    this.flashlight.position.copy(camPos);
    const fdir=new THREE.Vector3();this.camera.getWorldDirection(fdir);
    this.flashlight.target.position.copy(camPos).add(fdir.multiplyScalar(3));
    audio.tick(dt,.12,.08,0);
    // Keep Chapter 3 active until Renee finishes her entire ch3_exit radio line
    const voiceDone=!audio.voiceBusyV27()&&this.time>=(this.storyVoiceUntilV27||0)-.15&&this.storyQueue.length===0;
    if((t>=3.8&&voiceDone)||t>=18.0){
      this.ch3ExitV269=null;
      this.completeSecurityV22();
    }
  }
  startB1ArrivalV270(){
    const baseY=(this.mallLevelYV70??-4.3)+1.70;
    this.b1ArrivalV270={
      t:0,baseY,
      cabPos:new THREE.Vector3(19.72,baseY,-113.0),
      hallPos:new THREE.Vector3(17.20,baseY,-113.0),
      chimePlayed:false,doorOpened:false,doorClosed:false,stepSoundT:0
    };
    this.controls.yaw.position.copy(this.b1ArrivalV270.cabPos);
    this.controls.yaw.rotation.y=Math.PI/2;
    this.controls.pitch.rotation.x=0;
    this.belowGradeV253?.setFreightDoorOpen?.(0);
    this.belowGradeV253?.syncLights?.(19.72,-113.0);
    UI.hint('Freight Elevator arriving at Below Grade (B1)…');
  }
  updateB1ArrivalV270(dt){
    const ar=this.b1ArrivalV270;if(!ar)return;
    ar.t+=dt;const t=ar.t,camPos=this.controls.yaw.position;
    const smooth01=v=>{const c=clamp(v,0,1);return c*c*(3-2*c);};
    if(!ar.chimePlayed&&t>=.18){ar.chimePlayed=true;audio.impact(.35);audio.chime();}
    if(t<.55){
      const jolt=t<.42?(1-t/.42)*.022:0;
      camPos.set(ar.cabPos.x,ar.baseY+Math.sin(t*72)*jolt,ar.cabPos.z);
      this.belowGradeV253?.setFreightDoorOpen?.(0);
    }else if(t<1.45){
      if(!ar.doorOpened){ar.doorOpened=true;audio.door(true);}
      camPos.copy(ar.cabPos);
      this.belowGradeV253?.setFreightDoorOpen?.(smooth01((t-.55)/.90));
    }else if(t<2.55){
      const w=smooth01((t-1.45)/1.10);
      camPos.lerpVectors(ar.cabPos,ar.hallPos,w);
      camPos.y=ar.baseY+Math.sin(w*Math.PI*3)*.032*(1-w);
      if(w<.92){ar.stepSoundT+=dt;if(ar.stepSoundT>.32){ar.stepSoundT=0;audio.step(false,false);}}
      this.belowGradeV253?.setFreightDoorOpen?.(1);
    }else{
      camPos.copy(ar.hallPos);
      if(!ar.doorClosed){ar.doorClosed=true;audio.slam();}
      this.belowGradeV253?.setFreightDoorOpen?.(1-smooth01((t-2.55)/.55));
    }
    this.controls.yaw.rotation.y=Math.PI/2;
    this.controls.pitch.rotation.x=0;
    this.flashlight.position.copy(camPos);
    const fdir=new THREE.Vector3();this.camera.getWorldDirection(fdir);
    this.flashlight.target.position.copy(camPos).add(fdir.multiplyScalar(3));
    this.belowGradeV253?.update?.(dt);
    this.updateStory();
    audio.tick(dt,.06,.05,0);
    if(t>=3.15){
      this.belowGradeV253?.setFreightDoorOpen?.(0);
      camPos.copy(ar.hallPos);
      this.b1ArrivalV270=null;
    }
  }
  startCh3ArrivalV270(){
    const baseY=(this.mallLevelYV70??0)+1.70;
    this.ch3ArrivalV270={
      t:0,baseY,
      cabPos:new THREE.Vector3(32.0,baseY,-113.84),
      hallPos:new THREE.Vector3(32.0,baseY,-111.75),
      chimePlayed:false,doorOpened:false,doorClosed:false,stepSoundT:0
    };
    this.controls.yaw.position.copy(this.ch3ArrivalV270.cabPos);
    this.controls.yaw.rotation.y=Math.PI;
    this.controls.pitch.rotation.x=0;
    this.securityV265?.setLiftDoorOpen?.(0);
    this.securityV265?.syncLights?.(32.0,-113.84);
    UI.hint('North Service Lift arriving at Pinewood Security…');
  }
  updateCh3ArrivalV270(dt){
    const ar=this.ch3ArrivalV270;if(!ar)return;
    ar.t+=dt;const t=ar.t,camPos=this.controls.yaw.position;
    const smooth01=v=>{const c=clamp(v,0,1);return c*c*(3-2*c);};
    if(!ar.chimePlayed&&t>=.18){ar.chimePlayed=true;audio.impact(.28);audio.chime();}
    if(t<.55){
      const jolt=t<.40?(1-t/.40)*.018:0;
      camPos.set(ar.cabPos.x,ar.baseY+Math.sin(t*70)*jolt,ar.cabPos.z);
      this.securityV265?.setLiftDoorOpen?.(0);
    }else if(t<1.45){
      if(!ar.doorOpened){ar.doorOpened=true;audio.door(true);}
      camPos.copy(ar.cabPos);
      this.securityV265?.setLiftDoorOpen?.(smooth01((t-.55)/.90));
    }else if(t<2.55){
      const w=smooth01((t-1.45)/1.10);
      camPos.lerpVectors(ar.cabPos,ar.hallPos,w);
      camPos.y=ar.baseY+Math.sin(w*Math.PI*3)*.030*(1-w);
      if(w<.92){ar.stepSoundT+=dt;if(ar.stepSoundT>.32){ar.stepSoundT=0;audio.step(false,false);}}
      this.securityV265?.setLiftDoorOpen?.(1);
    }else{
      camPos.copy(ar.hallPos);
      if(!ar.doorClosed){ar.doorClosed=true;audio.slam();}
      this.securityV265?.setLiftDoorOpen?.(1-smooth01((t-2.55)/.55));
    }
    this.controls.yaw.rotation.y=Math.PI;
    this.controls.pitch.rotation.x=0;
    this.flashlight.position.copy(camPos);
    const fdir=new THREE.Vector3();this.camera.getWorldDirection(fdir);
    this.flashlight.target.position.copy(camPos).add(fdir.multiplyScalar(3));
    this.securityV265?.update?.(dt);
    this.updateStory();
    audio.tick(dt,.06,.05,0);
    if(t>=3.15){
      this.securityV265?.setLiftDoorOpen?.(0);
      camPos.copy(ar.hallPos);
      this.ch3ArrivalV270=null;
    }
  }
  updateBelowGradeV21(dt){`
  );

  // 3A3. V268: Replace makeShutter's solid filled black 'frame' wall box with a real hollow 3-piece steel frame
  // (left jamb + right jamb + top lintel) so OPEN shutters never leave a solid black wall blocking the doorway!
  replaceOnce('Hollow steel frame for makeShutter across all chapters',
    "addBox(g,new THREE.Vector3(0,1.35,0),alongZ?new THREE.Vector3(.35,2.8,5.35):new THREE.Vector3(5.35,2.8,.35),frame);",
    "if(alongZ){addBox(g,new THREE.Vector3(0,1.35,-2.62),new THREE.Vector3(.36,2.8,.16),frame);addBox(g,new THREE.Vector3(0,1.35,2.62),new THREE.Vector3(.36,2.8,.16),frame);addBox(g,new THREE.Vector3(0,2.76,0),new THREE.Vector3(.38,.22,5.40),frame);}else{addBox(g,new THREE.Vector3(-2.62,1.35,0),new THREE.Vector3(.16,2.8,.36),frame);addBox(g,new THREE.Vector3(2.62,1.35,0),new THREE.Vector3(.16,2.8,.36),frame);addBox(g,new THREE.Vector3(0,2.76,0),new THREE.Vector3(5.40,.22,.38),frame);}"
  );
  // 3A4. V268/V269/V270/V271: Interactive Live 3D CCTV Terminal + Option A surveillance loop & objectives
  replaceOnce('Chapter 3 interactive live 3D CCTV terminal on console use',
    "audio.toggle();UI.subtitle('CCTV · '+feed.id,feed.label+'\\n'+(seen?'MOTION: FIGURE IN FRAME':'NO MOVEMENT DETECTED'),'log',2600);",
    "audio.toggle();if(window.__PINEWOOD_V70_BRIDGE__?.openCctvTerminalV271){window.__PINEWOOD_V70_BRIDGE__.openCctvTerminalV271({game,audio,THREE});}else{const off=(feed.id==='CAM 02'&&!s.cam02Online)||(feed.id==='CAM 05'&&!s.cam05Online);UI.subtitle('CCTV · '+feed.id,feed.label+'\\n'+(off?'SIGNAL LOST — RESTORE RELAY IN MALL':seen?'MOTION: FIGURE IN FRAME':'NO MOVEMENT DETECTED'),'log',2900);}"
  );
  replaceOnce('Chapter 3 clear CCTV terminal hover hint',
    "UI.hint('E  View '+(feed?.id||'next camera')+' • '+(feed?.label||'Security feed'));",
    "UI.hint('E  Open Pinewood CCTV Surveillance Terminal');"
  );
  replaceOnce('Chapter 3 Option A interaction prompts',
    "else UI.hint('E  Switch interlocked Security route');}else if(t==='ch4_route_map_v23')",
    "else UI.hint('E  Switch interlocked Security route');}else if(t==='ch3_cam_relay_v270'){const s=this.ch3V22,on=o.userData.camId==='CAM 05'?s?.cam05Online:s?.cam02Online;UI.hint(on?o.userData.camId+' relay online':'E  Restore '+o.userData.label);}else if(t==='ch3_luis_key_v270'){UI.hint('E  Take '+o.userData.label);}else if(t==='ch3_sec_door_v270'){const s=this.ch3V22;if(s?.secDoorOpen)UI.hint('Secondary Security open');else{const cams=(s?.cam05Online?1:0)+(s?.cam02Online?1:0);UI.hint((cams===2&&s?.luisKeyFound)?'E  Unlock Secondary Security':'Secondary Security LOCKED • need Camera Relays ('+cams+'/2)'+(s?.luisKeyFound?'':' & Luis Key'));}}else if(t==='ch4_route_map_v23')"
  );
  replaceOnce('Chapter 3 Option A interact handlers',
    "}else if(t==='ch3_console_v22'){handleSecurityConsoleV22(this,o);\n    }else if(t==='ch4_route_map_v23'){",
    "}else if(t==='ch3_console_v22'){handleSecurityConsoleV22(this,o);\n    }else if(t==='ch3_cam_relay_v270'){const s=this.ch3V22;if(!s)return;const is05=o.userData.camId==='CAM 05';if(is05?s.cam05Online:s.cam02Online){UI.hint(o.userData.camId+' relay already online');return;}if(is05)s.cam05Online=true;else s.cam02Online=true;const cams=(s.cam05Online?1:0)+(s.cam02Online?1:0);audio.toggle();audio.beep();this.emitSound(o.position.clone(),.88,'cam-relay');this.attendant.awaken();UI.hint(o.userData.camId+' ONLINE ('+cams+'/2) — live feed restored in Security');\n    }else if(t==='ch3_luis_key_v270'){const s=this.ch3V22;if(!s||s.luisKeyFound)return;s.luisKeyFound=true;o.visible=false;o.userData.collected=true;audio.pickup();this.emitSound(o.position.clone(),.65,'luis-key');this.attendant.awaken();UI.hint('Recovered Luis Ortega’s Override Keycard — return to Security');\n    }else if(t==='ch3_sec_door_v270'){const s=this.ch3V22;if(!s||s.secDoorOpen)return;const cams=(s.cam05Online?1:0)+(s.cam02Online?1:0);if(cams<2||!s.luisKeyFound){audio.beep();UI.hint('Mag-lock active — restore Camera Relays ('+cams+'/2)'+(s.luisKeyFound?'':' & find Luis’s Keycard at SW Patrol Post'));return;}this.securityV265?.unlockSecondaryDoor?.();audio.door(true);UI.hint('Secondary Security unlocked — inspect Luis Ortega’s station');\n    }else if(t==='ch4_route_map_v23'){"
  );
  replaceOnce('Clear Chapter 3 objective guidance',
    "chapter3ObjectiveV22(){const s=this.ch3V22;if(!s)return'Locate Pinewood Security';if(!s.cctvUsed)return'Find primary Security • review the CCTV groups';if(s.routeSwaps<1)return'Use the Security shutter console • choose a route';if(!s.luisSeen)return'Follow the camera routes • find Luis Ortega’s station';if(!s.luisEvidence)return'Recover Luis Ortega’s Security VHS (LS-05)';return'Reach the East Wing fire door';}",
    "chapter3ObjectiveV22(){const s=this.ch3V22;if(!s)return'Locate Pinewood Security';if(!s.cctvUsed)return'1. Inspect the CCTV console on the north Security wall';if(!s.cam05Online||!s.cam02Online||!s.luisKeyFound){const need=[];if(!s.cam05Online)need.push('CAM 05 (Atrium North)');if(!s.cam02Online)need.push('CAM 02 (West Walk)');if(!s.luisKeyFound)need.push('Luis Key (SW Patrol Post)');return'2. Via West Mall: '+need.join(' • ');}if(!s.secDoorOpen)return'3. Return to Security & unlock Secondary Security';if(!s.luisEvidence)return'4. Inspect Luis Ortega’s station & recover VHS (LS-05)';if(s.route!=='east')return'5. Flip Shutter Interlock to seal West Mall & open South Annex';return'6. Take South Annex east to the East Wing Fire Door';}"
  );
  replaceOnce('Clear Shutter Interlock route status hint',
    "UI.hint(westOpen?'SECURITY ROUTE: west hall open • east hall sealed':'SECURITY ROUTE: east hall open • west hall sealed');",
    "UI.hint(westOpen?'INTERLOCK: West Mall OPEN • South Annex SEALED':'INTERLOCK: West Mall SEALED • South Annex OPEN (East Wing route)');"
  );

  // 3A5. V269: Full-game paused Note Reader & Reactive Sinewave Tape Player overlays
  // Replaces bottom log popup on note/journal/tape pickup across ALL 6 chapters so players can read/listen safely!
  replaceOnce('Full-game paused Note and Tape evidence overlay on pickup',
    "UI.subtitle('THE LAST SHIFT',o.userData.text,'log',5200);",
    "window.__PINEWOOD_V70_BRIDGE__?.openEvidenceOverlayV269?.({game:this,audio,type:t,label:o.userData.label,text:o.userData.text,audioId:o.userData.label==='LS-06'?'recording_jo_ls06':o.userData.label==='LS-08'?'recording_eli_ls08':null});"
  );
  replaceOnce('Prevent duplicate LS-06 audio playback outside Tape Player overlay',
    "else if(o.userData.label==='LS-06'){audio.characterV27('recording_jo_ls06');s.ls06Found=true;",
    "else if(o.userData.label==='LS-06'){s.ls06Found=true;"
  );
  replaceOnce('Prevent duplicate LS-08 audio playback outside Tape Player overlay',
    "else if(label==='LS-08'){audio.characterV27('recording_eli_ls08');s.eliRecorder=true;",
    "else if(label==='LS-08'){s.eliRecorder=true;"
  );

  // 3B. V263: Crack hiding cabinet doors ajar (0.42 => ~7.4cm physical clear gap between the 9cm-thick GLB doors,
  // ~21 deg horizontal FOV) and place hide eye centered in the upper compartment (y=1.56, z=0.20) so players have
  // genuine limited sight out into the hallway instead of staring at solid metal doors.
  replaceOnce('Hiding cabinet eye height and door crack sightline',
    "enterCabinet(cab){const saved=this.controls.yaw.position.clone(),savedYaw=this.controls.yaw.rotation.y,savedPitch=this.controls.pitch.rotation.x,target=cab.localToWorld(new THREE.Vector3(0,1.70,.04));",
    "enterCabinet(cab){const saved=this.controls.yaw.position.clone(),savedYaw=this.controls.yaw.rotation.y,savedPitch=this.controls.pitch.rotation.x,target=cab.localToWorld(new THREE.Vector3(0,1.56,.20));"
  );
  replaceOnce('Hiding cabinet keeps doors cracked ajar while peeking and exits smoothly',
    "if(h.mode==='enter'){const t=h.t;let door=0;if(t<.32)door=clamp(t/.32,0,1);else if(t<.74)door=1;else door=1-clamp((t-.74)/.46,0,1);setCabinetDoors(c,door);const mt=clamp((t-.22)/.56,0,1),e=mt*mt*(3-2*mt);this.controls.yaw.position.lerpVectors(h.saved,h.target,e);this.controls.yaw.rotation.y=lerp(h.savedYaw,h.targetYaw,e);this.controls.pitch.rotation.x=lerp(h.savedPitch,0,e);if(t>=1.22){setCabinetDoors(c,0);this.hideTransition=null;this.playerHidden=true;this.hideSaved=h.saved;this.hideSavedYaw=h.savedYaw;this.hideSavedPitch=h.savedPitch;this.hiddenYaw=h.targetYaw;this.hiddenPitch=0;$('peekMask').classList.add('show');}}\n    else{const t=h.t;let door=t<.30?clamp(t/.30,0,1):t<.72?1:1-clamp((t-.72)/.38,0,1);",
    "if(h.mode==='enter'){const t=h.t;let door=0;if(t<.32)door=clamp(t/.32,0,1);else if(t<.74)door=1;else door=1-clamp((t-.74)/.46,0,1)*.58;setCabinetDoors(c,door);const mt=clamp((t-.22)/.56,0,1),e=mt*mt*(3-2*mt);this.controls.yaw.position.lerpVectors(h.saved,h.target,e);this.controls.yaw.rotation.y=lerp(h.savedYaw,h.targetYaw,e);this.controls.pitch.rotation.x=lerp(h.savedPitch,0,e);if(t>=1.22){setCabinetDoors(c,.42);this.hideTransition=null;this.playerHidden=true;this.hideSaved=h.saved;this.hideSavedYaw=h.savedYaw;this.hideSavedPitch=h.savedPitch;this.hiddenYaw=h.targetYaw;this.hiddenPitch=0;$('peekMask').classList.add('show');}}\n    else{const t=h.t;let door=t<.30?.42+clamp(t/.30,0,1)*.58:t<.72?1:1-clamp((t-.72)/.38,0,1);"
  );

  // 4. Inject V250 helper functions right before buildBelowGradeV21
  replaceOnce('Insert V250 basement atmosphere, signage, drain and barrier helpers',
    "async function buildBelowGradeV21(world){",
`function addBasementSignV250(world,x,y,z,rotY,title,sub='',accent='#b89a48'){
  const tex=makeCanvasTexture((ctx,c)=>{
    ctx.fillStyle='#1c2120';ctx.fillRect(0,0,c.width,c.height);
    ctx.strokeStyle=accent;ctx.lineWidth=10;ctx.strokeRect(10,10,c.width-20,c.height-20);
    ctx.fillStyle='#d9d4c3';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='900 44px Arial';ctx.fillText(title,c.width/2,sub?98:128);
    if(sub){ctx.fillStyle=accent;ctx.font='700 28px Arial';ctx.fillText(sub,c.width/2,172);}
  },512,256);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.45,.72),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));
  sign.position.set(x,y,z);sign.rotation.y=rotY;sign.userData.chapter2Setpiece='basement-sign-v250';world.root.add(sign);
  return sign;
}
function addFloorDrainV250(world,x,z){
  const g=new THREE.Group();g.position.set(x,.012,z);g.userData.chapter2Setpiece='floor-drain-v250';
  const rim=new THREE.MeshStandardMaterial({color:0x1b1e20,roughness:.75,metalness:.45});
  addBox(g,new THREE.Vector3(0,0,0),new THREE.Vector3(.92,.015,.92),rim);
  const slotMat=new THREE.MeshStandardMaterial({color:0x070809,roughness:.95});
  for(let i=-3;i<=3;i++)addBox(g,new THREE.Vector3(i*.11,.009,0),new THREE.Vector3(.05,.006,.76),slotMat);
  world.root.add(g);return g;
}
function addFloodBarrierV250(world,x,z){
  const g=new THREE.Group();g.position.set(x,0,z);g.userData.chapter2Setpiece='flood-barrier-v250';
  const postMat=new THREE.MeshStandardMaterial({color:0x8c7028,roughness:.62,metalness:.25});
  for(const sx of [-1.75,1.75])addBox(g,new THREE.Vector3(sx,.52,0),new THREE.Vector3(.12,1.04,.12),postMat);
  const tex=makeCanvasTexture((ctx,c)=>{
    ctx.fillStyle='#b89432';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#191b1a';
    for(let px=-64;px<c.width+64;px+=64){ctx.beginPath();ctx.moveTo(px,0);ctx.lineTo(px+32,0);ctx.lineTo(px-10,c.height);ctx.lineTo(px-42,c.height);ctx.closePath();ctx.fill();}
  },512,128);
  const rail=new THREE.Mesh(new THREE.BoxGeometry(3.65,.22,.06),new THREE.MeshStandardMaterial({map:tex,roughness:.65}));
  rail.position.set(0,.82,0);g.add(rail);
  const bSign=addBasementSignV250(world,0,1.52,.06,0,'FLOODED CORRIDOR','START SUMP 2 IN MAINTENANCE','#d19d38');
  g.add(bSign);
  world.root.add(g);return g;
}
function applyBasementAtmosphereV250(world){
  const wallTex=productionWallTextureV26(1);wallTex.wrapS=wallTex.wrapT=THREE.RepeatWrapping;
  const wallMat=new THREE.MeshStandardMaterial({map:wallTex,color:0xcad2ce,roughness:.96,metalness:.02});
  for(const m of world.wallMeshes||[]){m.material=wallMat;}
  if(world.scene?.fog){world.scene.fog.color.setHex(0x090d0c);world.scene.fog.density=Math.max(world.scene.fog.density||.035,.044);}
}
function addBasementSignageV250(world){
  addBasementSignV250(world,-2.2,1.95,-2.42,0,'<-- LOADING (FEEDER 4)','RELAY D WEST HALL');
  addBasementSignV250(world,2.2,1.95,-2.42,0,'EAST LOW CORRIDOR -->','SECURITY & RELAY E');
  addBasementSignV250(world,-16.0,1.95,2.42,Math.PI,'MAINTENANCE (SUMP 2)','SOUTH CORRIDOR');
  addBasementSignV250(world,-15.58,1.95,-6.0,-Math.PI/2,'<-- LOADING BAY','ISOLATE FEEDER 4');
  addBasementSignV250(world,-20.42,1.88,-11.0,Math.PI/2,'RELAY D','REQUIRES FEEDER 4 OFF');
  addBasementSignV250(world,-4.5,1.95,18.42,Math.PI,'MAINTENANCE','SUMP 2 PUMP ROOM');
  addBasementSignV250(world,19.58,1.95,-4.5,Math.PI/2,'PINEWOOD SECURITY','RESTRICTED ACCESS');
  addBasementSignV250(world,21.42,1.95,15.5,-Math.PI/2,'NORTH SERVICE LIFT','REQUIRES KEYCARD & POWER');
}
window.__PINEWOOD_CH2_V250__={version:250,wallMountedControls:true,clearWalkways:true,basementAtmosphere:true,junctionSignage:true,physicalFloodBarrier:true};

async function buildBelowGradeV21(world){`
  );

  return source;
}
