/** Real CC0 Wrapped actor. One authoritative original AI root, local assets only. */
import * as THREE from '../vendor/three/build/three.module.js';
import {FBXLoader} from '../vendor/three/examples/jsm/loaders/FBXLoader.js';
import {clone as cloneSkeleton} from '../vendor/three/examples/jsm/utils/SkeletonUtils.js';
import {unzipSync} from '../vendor/three/examples/jsm/libs/fflate.module.js';
import {ATTENDANT_V184 as cfg,CLIPS_V184,chooseClipV184} from './attendant-rules-v184.mjs';
import {isPhysicalContactV140} from './chapter1-recovery-rules-v140.mjs';
import {installAttendantAudioV210} from './attendant-audio-v210.js';
import {guardAttendantTravelV213} from './collision-rules-v213.mjs';
import {frameV214} from '../review/death-v214/timeline.mjs';
const archiveURL=new URL('../review/attendant-v181/wrapped-source.zip',import.meta.url);
let sourcePromise,asset;
export function preloadWrappedV184(){return sourcePromise??=load();}
async function load(){
 const response=await fetch(archiveURL);if(!response.ok)throw Error('V184 authentic local Wrapped archive missing');
 const entries=unzipSync(new Uint8Array(await response.arrayBuffer())),fbx=entries['MonsterPSX.fbx'],png=entries['MonsterPSX_Diffuse.png'];
 if(!fbx||!png)throw Error('V184 source archive does not match pinned creator files');
 const textureURL=URL.createObjectURL(new Blob([png],{type:'image/png'}));
 const manager=new THREE.LoadingManager();manager.setURLModifier(url=>{if(url.startsWith('blob:')||url.startsWith('data:'))return url;if(/MonsterPSX_Diffuse\.png$/i.test(url.replace(/\\/g,'/')))return textureURL;throw Error('V184 unvendored model dependency '+url);});
 const original=new FBXLoader(manager).parse(fbx.buffer.slice(fbx.byteOffset,fbx.byteOffset+fbx.byteLength),'');
 const texture=await new THREE.TextureLoader().loadAsync(textureURL);texture.colorSpace=THREE.SRGBColorSpace;texture.magFilter=THREE.NearestFilter;texture.minFilter=THREE.NearestMipmapNearestFilter;
 let triangles=0,skinned=0;original.traverse(o=>{if(!o.isMesh)return;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;if(o.isSkinnedMesh)skinned++;const material=m=>{const c=m.clone();c.map=texture;c.color.copy(m.color||new THREE.Color(0xffffff)).multiplyScalar(cfg.darkness);if(c.specular)c.specular.setScalar(.008+cfg.darkness*.025);if(c.emissive)c.emissive.setScalar(0);if('shininess'in c)c.shininess=5;c.flatShading=true;c.needsUpdate=true;return c;};o.material=Array.isArray(o.material)?o.material.map(material):material(o.material);});
 const clips={};for(const [key,name]of Object.entries(CLIPS_V184)){const c=original.animations.find(c=>c.name.split('|').at(-1)===name);if(!c||!c.tracks.length)throw Error('V184 missing genuine animation '+name);clips[key]=c;}
 if(triangles!==1200||skinned!==1)throw Error('V184 unexpected actual asset topology');
 original.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(original),size=bounds.getSize(new THREE.Vector3()),centre=bounds.getCenter(new THREE.Vector3());
 if(!Number.isFinite(size.y)||size.y<=0)throw Error('V184 invalid source bounds');
 const template=new THREE.Group();template.scale.setScalar(cfg.height/size.y);original.position.sub(new THREE.Vector3(centre.x,bounds.min.y,centre.z));template.add(original);template.updateMatrixWorld(true);
 return asset={template,clips,triangles,skinned,bodySize:size.multiplyScalar(cfg.height/size.y).toArray()};
}
function makeEyes(model,holder){
 const head=model.getObjectByName('head');if(!head?.isBone)throw Error('V184 original head bone missing');
 // SkinnedMesh.updateMatrixWorld refreshes attached bindMatrixInverse;
 // updateWorldMatrix alone leaves the clone's source-space inverse stale.
 holder.updateMatrixWorld(true);const bounds=new THREE.Box3(),meshes=[];
 model.traverse(o=>{if(!o.isSkinnedMesh)return;meshes.push(o);o.skeleton.update();const i=o.skeleton.bones.indexOf(head),si=o.geometry.getAttribute('skinIndex'),sw=o.geometry.getAttribute('skinWeight');if(i<0)return;for(let v=0;v<si.count;v++){let w=0;for(let j=0;j<4;j++)if(si.getComponent(v,j)===i)w+=sw.getComponent(v,j);if(w>=.45)bounds.expandByPoint(o.getVertexPosition(v,new THREE.Vector3()).applyMatrix4(o.matrixWorld));}});
 if(bounds.isEmpty())throw Error('V184 source head bounds empty');
 const headPoint=head.getWorldPosition(new THREE.Vector3());if(bounds.getCenter(new THREE.Vector3()).distanceTo(headPoint)>.45||bounds.getSize(new THREE.Vector3()).x<.05)throw Error('V185 source head fit not in normalized actor space: '+JSON.stringify({head:headPoint.toArray(),min:bounds.min.toArray(),max:bounds.max.toArray()}));
 const c=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3()),inv=head.matrixWorld.clone().invert(),eyes=[];
 const coreMat=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),haloMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 uvV;void main(){uvV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 uvV;void main(){float a=length(uvV-.5);gl_FragColor=vec4(vec3(.82,.94,1.),.48*exp(-13.*a)*(1.-smoothstep(.1,.5,a)));}'});
 for(const s of [-1,1]){const p=c.clone();p.x+=s*Math.min(.035,size.x*.34);p.y=bounds.min.y+.64*size.y;const ray=new THREE.Raycaster(p.clone().add(new THREE.Vector3(0,0,.65)),new THREE.Vector3(0,0,-1),0,1.3),hit=ray.intersectObjects(meshes,false).find(h=>h.point.distanceTo(c)<Math.max(.19,size.length()*.8));if(!hit)throw Error('V184 eye did not fit actual skin');const local=hit.point.clone().add(new THREE.Vector3(0,0,cfg.eyeClearance)).applyMatrix4(inv);const g=new THREE.Group(),core=new THREE.Mesh(new THREE.SphereGeometry(cfg.eyeRadius,12,10),coreMat),halo=new THREE.Mesh(new THREE.PlaneGeometry(cfg.eyeHaloSize,cfg.eyeHaloSize),haloMat);core.name='V185 depth-tested eye core';halo.name='V185 depth-tested eye halo';core.frustumCulled=false;halo.frustumCulled=false;g.add(core,halo);holder.add(g);eyes.push({g,core,halo,local});}
 return {head,eyes};
}
function makeCorruption(holder){
 const mesh=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0x020303,toneMapped:false,fog:true}),cfg.particles);mesh.name='V184 black corruption motes';mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.frustumCulled=false;holder.add(mesh);
 const dummy=new THREE.Object3D(),seeds=Array.from({length:cfg.particles},(_,i)=>({phase:(i*.61803398875)%1,angle:i*2.39996323,r:.13+(i*73%97)/97*.68,s:.009+(i*37%97)/97*.035,speed:.22+(i*19%83)/83*.31}));
 return {mesh,tick(t){for(const [i,p]of seeds.entries()){const life=(p.phase+t*p.speed)%1,a=p.angle+t*(i%2?-.38:.29)+life*1.2,spread=p.r*(.70+.55*life),s=p.s*Math.max(.05,Math.min(1,life*8,(1-life)*8));dummy.position.set(Math.cos(a)*spread,.06+life*(i%3===0?2.5:1.8),Math.sin(a)*spread+.075*Math.sin(t*2+i));dummy.rotation.set(a,t*.6+i,life*4);dummy.scale.set(s,s*(i%4===0?2.5:1.1),s*.72);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);}mesh.instanceMatrix.needsUpdate=true;}};
}
export function installWrappedAttendantV184(game,audio){
 const a=game.attendant;if(a.visualV184)return a.visualV184;if(!asset)throw Error('V184 must preload genuine actor before chapter ready');
 const sound=installAttendantAudioV210(game,a,audio);
 const holder=new THREE.Group();holder.name='V184 genuine Wrapped visual only';const moving=new THREE.Group();holder.add(moving);const model=cloneSkeleton(asset.template);moving.add(model);const {head,eyes}=makeEyes(model,holder),corruption=makeCorruption(holder);
 // The FBX bind-pose sphere is not authoritative for animated skin.
 // A single genuine 1200-triangle actor is cheap to submit even offscreen.
 let bodyDraws=0,bodyMeshes=0,nearBodyOffset=0;model.traverse(o=>{if(o.isMesh){o.frustumCulled=false;bodyMeshes++;const before=o.onBeforeRender;o.onBeforeRender=function(...args){bodyDraws++;return before?.apply(this,args);};}});
 const echoRoots=[],mixers=[new THREE.AnimationMixer(model)],actions=[];for(let i=0;i<2;i++){const e=cloneSkeleton(asset.template);e.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.material=new THREE.MeshBasicMaterial({color:i?0x26312e:0x1b2421,transparent:true,opacity:i?.035:.07,depthWrite:false});}});holder.add(e);echoRoots.push(e);mixers.push(new THREE.AnimationMixer(e));}
 for(const child of a.root.children)child.visible=false;a.root.add(holder);a.visual.update=()=>{}; // retire original stand-in geometry and original visual deformation, not AI
 const bones=[];model.traverse(o=>{if(o.isBone&&/head|neck|spine|chest|shoulder|clavicle|upperarm/i.test(o.name)&&!/end|tip|ctrl|ik/i.test(o.name))bones.push(o);});
 const nearBox=new THREE.Box3(),nearCenter=new THREE.Vector3(),nearSize=new THREE.Vector3(),nearDir=new THREE.Vector3(),nearRoot=new THREE.Vector3(),nearLocal=new THREE.Vector3(),nearRotation=new THREE.Quaternion();
 const saved=new Map(),axis=new THREE.Vector3(),q=new THREE.Quaternion(),cameraQ=new THREE.Quaternion(),holderQ=new THREE.Quaternion(),inv=new THREE.Matrix4();
 let apertureScale=1;let phase=null,phaseTime=0,seenEpisode=false,walkTime=0,active=null,elapsed=0,oldVisible=false,events=[],jitterAngle=0;
 const note=(name)=>{events.push({name,time:game.time,phase,state:a.state});if(events.length>60)events.shift();};
 const face=p=>{const dx=p.x-a.root.position.x,dz=p.z-a.root.position.z;if(Math.hypot(dx,dz)>.001)a.root.rotation.set(0,Math.atan2(dx,dz),0);};
 const restore=()=>{for(const [b,v]of saved)b.quaternion.copy(v);saved.clear();};
 function select(key){if(active===key)return;restore();active=key;const clip=asset.clips[key];for(let i=0;i<mixers.length;i++){const m=mixers[i],old=actions[i],next=m.clipAction(clip);next.reset().setEffectiveWeight(1).setEffectiveTimeScale(1);const loop=key==='scream'||key==='attack'?THREE.LoopOnce:THREE.LoopRepeat;next.setLoop(loop,loop===THREE.LoopOnce?1:Infinity);next.clampWhenFinished=loop===THREE.LoopOnce;next.play();if(old&&old!==next)old.crossFadeTo(next,(key==='scream'||key==='attack')?.06:.12,false);actions[i]=next;}note('clip:'+key);}
 function reset(){sound.reset();restore();phase=null;phaseTime=0;seenEpisode=false;walkTime=0;oldVisible=false;events=[];active=null;elapsed=0;for(const m of mixers)m.stopAllAction();actions.length=0;moving.position.set(0,0,0);moving.rotation.set(0,0,0);holder.scale.set(1,1,1);apertureScale=1;holder.visible=false;}
 const validContact=p=>isPhysicalContactV140({player:p,attendant:a.root.position,levelY:a.root.position.y,hidden:!!game.playerHidden,enteringTime:game.hideTransition?.mode==='enter'?game.hideTransition.t:null,sight:(from,to)=>Math.abs(p.y-a.root.position.y-1.7)<.85&&game.world.hasLOS(from,to)});
 function beforeDecision(dt,p,elevatorSafe=false){
  const seen=!elevatorSafe&&!game.playerHidden&&a.canSee(p);
  if(elevatorSafe&&phase==='attack'){phase=null;phaseTime=0;}
  if(phase==='attack'){phaseTime+=dt;if(phaseTime>=cfg.attackImpact&&!elevatorSafe&&validContact(p))return false;if(phaseTime<asset.clips.attack.duration)return true;phase=null;phaseTime=0;}
  // Legitimate close contact outranks a theatrical scream, never a hidden or elevator-safe player.
  if(phase!=='attack'&&!elevatorSafe&&validContact(p))return false;
  if(phase==='scream'){phaseTime+=dt;if(seen){face(p);a.lastHeard.copy(p);a.timer=8;}if(phaseTime<asset.clips.scream.duration)return true;phase=null;phaseTime=0;a.repath=0;}
  if(a.state!=='hunt'&&!seen)seenEpisode=false;
  if(seen&&!seenEpisode){seenEpisode=true;phase='scream';phaseTime=0;walkTime=0;a.state='hunt';a.timer=8;a.lastHeard.copy(p);a.repath=0;face(p);note('sight-scream');return true;}
  if(phase==='watch'){if(seen||a.state==='hunt'||a.decoyUntil>game.time){phase=null;phaseTime=0;}else{phaseTime+=dt;a.timer-=dt;if(phaseTime<cfg.watchLength&&a.timer>0)return true;phase=null;phaseTime=0;walkTime=0;}}
  if(!seen&&(a.state==='investigate'||a.state==='search')&&a.decoyUntil<=game.time&&walkTime>=cfg.watchAfter&&a.timer>cfg.watchLength+.2){phase='watch';phaseTime=0;walkTime=0;note('patrol-watch');return true;}
  return false;
 }
 function contact(p){if(!validContact(p))return false;if(phase==='attack'){if(phaseTime>=cfg.attackImpact){note('attack-impact');return true;}return false;}phase='attack';phaseTime=0;face(p);note('attack-start');game.deathV218?.startTurn();return false;}
 function tick(dt,t,before){
  if(game.dead){sound.stop();return;}if(!a.root.visible||!a.awake){game.deathV218?.cancelTurn();if(oldVisible)reset();sound.stop();holder.visible=false;return;}holder.visible=true;oldVisible=true;
  if(a.state==='stunned'||a.state==='stalk'){phase=null;phaseTime=0;if(a.state==='stalk')seenEpisode=false;}
  const moved=Math.hypot(a.root.position.x-before.x,a.root.position.z-before.z)>.0005;if(moved&&(a.state==='search'||a.state==='investigate'))walkTime+=dt;
  select(chooseClipV184({phase,state:a.state,moved}));sound.tick(dt,before,active);restore();elapsed+=Math.max(0,dt);
  for(let i=0;i<mixers.length;i++)mixers[i].update(dt);
  for(let i=1;i<actions.length;i++)if(actions[i]&&actions[0]){const dur=asset.clips[active].duration;actions[i].time=Math.max(0,actions[0].time-i*.07)%dur;mixers[i].update(0);}
  const k=Math.floor(elapsed*19),h=x=>{const v=Math.sin(x*127.1+311.7)*43758.5453;return 2*(v-Math.floor(v))-1;},pulse=Math.abs(h(Math.floor(elapsed*4.5)+21))>.72?1:.32;
  moving.position.set(h(k+1)*.032*pulse,h(k+5)*.006*pulse,h(k+9)*.019*pulse);moving.rotation.set(h(k+13)*.011*pulse,h(k+3)*.027*pulse,h(k+7)*.013*pulse);jitterAngle=0;
  for(const [i,b]of bones.entries()){const original=b.quaternion.clone();saved.set(b,original);axis.set(h(i+3),h(i+7),h(i+13)).normalize();b.quaternion.multiply(q.setFromAxisAngle(axis,h(k+i*17+43)*(b===head ? .13 : /head|neck/i.test(b.name) ? .105 : .048)*pulse));jitterAngle=Math.max(jitterAngle,original.angleTo(b.quaternion));}
  for(const [i,e]of echoRoots.entries()){e.visible=Math.sin(elapsed*(5+i*2))>.35;e.position.set((i?-.027:.035)*Math.sin(elapsed*19+i),0,-.022*i);}
  // Near the player, the creator's animated root motion can push the skin
  // through the camera although the AI origin is still at legal contact range.
  // Keep the physical skin just outside the eye plane; never move the AI root.
  holder.updateMatrixWorld(true);nearBodyOffset=0;
  a.root.getWorldPosition(nearRoot);game.camera.getWorldPosition(nearCenter);nearDir.copy(nearCenter).sub(nearRoot);nearDir.y=0;const distance=nearDir.length();
  if(distance>.01&&distance<1.9){nearDir.divideScalar(distance);model.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update();});nearBox.setFromObject(model,true);
   if(!nearBox.isEmpty()){nearBox.getCenter(nearCenter);nearBox.getSize(nearSize);const leading=nearCenter.sub(nearRoot).dot(nearDir)+(Math.abs(nearDir.x)*nearSize.x+Math.abs(nearDir.z)*nearSize.z)/2;
    nearBodyOffset=Math.min(1.4,Math.max(0,leading-distance+.20));if(nearBodyOffset>0){a.root.getWorldQuaternion(nearRotation).invert();nearLocal.copy(nearDir).applyQuaternion(nearRotation);moving.position.addScaledVector(nearLocal,-nearBodyOffset);holder.updateMatrixWorld(true);}for(const e of echoRoots)e.visible=false;
   }
  }
  // Preserve AI routes and physical contact; fit the presentation to the
  // actual traversable aperture near narrow/low doors, never the collision root.
  let fit=1;const pos=a.root.position;
  for(const p of game.mallLayoutV70?.shell?.portals||[]){if(p.type!=='doorway'||!Number.isFinite(p.height)||!Number.isFinite(p.width))continue;const cross=p.axis==='x'?pos.x:pos.z,along=p.axis==='x'?pos.z:pos.x;if(along<p.start-.25||along>p.end+.25)continue;const dist=Math.abs(cross-p.at);if(dist>=1.2)continue;const cap=Math.min(1,(p.height-.10)/cfg.height,(p.width-.10)/Math.max(asset.bodySize[0],asset.bodySize[2]));fit=Math.min(fit,cap+(1-cap)*Math.min(1,Math.max(0,(dist-.35)/.85)));}
  apertureScale=Math.max(.65,fit);holder.scale.setScalar(apertureScale);
  corruption.tick(elapsed);holder.updateMatrixWorld(true);head.updateWorldMatrix(true,false);inv.copy(holder.matrixWorld).invert();game.camera.getWorldQuaternion(cameraQ);holder.getWorldQuaternion(holderQ).invert();
  for(const e of eyes){e.g.position.copy(e.local).applyMatrix4(head.matrixWorld).applyMatrix4(inv);e.halo.quaternion.copy(holderQ).multiply(cameraQ);}
  if(phase==='attack'&&validContact(game.controls.yaw.position))game.deathV218?.turnFrame(phaseTime);else game.deathV218?.cancelTurn();
 }
 const deathEye=new THREE.Vector3(),deathVertex=new THREE.Vector3(),deathDir=new THREE.Vector3(),deathRoot=new THREE.Vector3(),deathInv=new THREE.Quaternion();
 function deathEyes(){holder.updateMatrixWorld(true);deathEye.set(0,0,0);for(const e of eyes)deathEye.add(deathVertex.copy(e.local).applyMatrix4(head.matrixWorld));return deathEye.multiplyScalar(1/eyes.length).clone();}
 function deathHalos(){holder.updateMatrixWorld(true);head.updateWorldMatrix(true,false);inv.copy(holder.matrixWorld).invert();game.camera.getWorldQuaternion(cameraQ);holder.getWorldQuaternion(holderQ).invert();for(const e of eyes){e.g.position.copy(e.local).applyMatrix4(head.matrixWorld).applyMatrix4(inv);e.halo.quaternion.copy(holderQ).multiply(cameraQ);}}
 function deathPose(t,player){restore();holder.visible=true;for(const e of echoRoots)e.visible=false;moving.position.set(0,0,0);moving.rotation.set(0,0,0);const f=frameV214('hybrid',t,1,1,false),m=mixers[0],lunge=m.clipAction(asset.clips.attack),idle=m.clipAction(asset.clips.idle);for(const a of [lunge,idle]){a.enabled=true;a.paused=true;a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true;a.play();}const blend=THREE.MathUtils.smoothstep(t,.58,.92);lunge.setEffectiveWeight(1-blend);idle.setEffectiveWeight(blend);lunge.time=Math.min(asset.clips.attack.duration-.001,f.attackTime);idle.time=f.still?.1:Math.min(asset.clips.idle.duration-.001,Math.max(0,t-.82)*.45);for(const a of actions)if(a!==lunge&&a!==idle)a.setEffectiveWeight(0);m.update(0);corruption.tick(f.still?2.3:t);holder.updateMatrixWorld(true);
 a.root.getWorldPosition(deathRoot);deathDir.copy(player).sub(deathRoot);deathDir.y=0;const distance=deathDir.length();if(distance>.001){deathDir.divideScalar(distance);let leading=-Infinity;model.traverse(o=>{if(!o.isSkinnedMesh)return;o.skeleton.update();for(let i=0;i<o.geometry.attributes.position.count;i++){o.getVertexPosition(i,deathVertex).applyMatrix4(o.matrixWorld).sub(deathRoot);leading=Math.max(leading,deathVertex.dot(deathDir));}});const eye=deathEyes(),eyeLead=eye.sub(deathRoot).dot(deathDir);const offset=Math.max(0,leading-distance+.25,eyeLead-distance+.86);a.root.getWorldQuaternion(deathInv).invert();moving.position.addScaledVector(deathDir.applyQuaternion(deathInv),-offset);holder.updateMatrixWorld(true);}deathHalos();return deathEyes();}
 const api={beforeDecision,validContact,contact,reset,deathEyes,deathHalos,deathPose,getState:()=>({version:184,darkness:cfg.darkness,triangles:asset.triangles,clips:Object.values(CLIPS_V184),active,phase,phaseTime,walkTime,visible:holder.visible,eyeCount:eyes.length,bodyDraws,bodyMeshes,nearBodyOffset,attackImpact:cfg.attackImpact,modelHeight:cfg.height,bodySize:asset.bodySize,apertureScale,eyeRadius:cfg.eyeRadius,eyeClearance:cfg.eyeClearance,eyeWorld:eyes.map(e=>e.g.getWorldPosition(new THREE.Vector3()).toArray()),eyesDepthTested:eyes.every(e=>e.core.material.depthTest&&e.halo.material.depthTest),jitterBones:bones.map(b=>b.name),jitterAngle,particles:corruption.mesh.count,originalVisible:a.root.visible,originalState:a.state,position:a.root.position.toArray(),events:events.slice(),legacyVisible:a.root.children.filter(c=>c!==holder&&c.visible).length,dead:!!game.dead})};
 a.visualV184=api;const originalUpdate=a.update;a.update=function(dt,t,p,fear){const before=this.root.position.clone(),wasVisible=this.root.visible,wasAwake=this.awake,wasState=this.state;const result=originalUpdate.call(this,dt,t,p,fear);guardAttendantTravelV213(game,this,before,wasVisible,wasAwake,wasState,dt);tick(dt,t,before);return result;};const originalReset=a.reset;a.reset=function(...args){const v=originalReset.apply(this,args);reset();return v;};reset();
 if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('attendantQA'))window.__PINEWOOD_ATTENDANT_V184_QA__={
 getState:api.getState,
 audioReady:()=>sound.prepare().then(()=>sound.getState()),
 audioState:sound.getState,
 prepare(){const st=game.__chapter1StealthV139.getState();if(!st.revealed||!st.secondLook)throw Error('Both actual protected sightings required');game.time=Math.max(game.time,st.graceUntil+3);game.running=false;const p=game.controls.yaw.position;a.awake=true;a.root.visible=true;a.stunUntil=0;a.decoyUntil=0;a.state='investigate';a.timer=25;a.repath=0;reset();a.root.visible=true;return api.getState();},
 arrange(mode){const p=game.controls.yaw.position,y=game.mallLevelYV70??0;const points=mode==='walk'?[6,-106,6,-45]:mode==='sight'?[6,-97,6,-91]:mode==='near'?[6,-97,6,-95.85]:[6,-97,6,-96.45];if(!game.world.canStand(points[0],points[1])||!game.world.canStand(points[2],points[3]))throw Error('V184 QA chosen points blocked '+points);a.root.position.set(points[0],y,points[1]);a.prevPos.copy(a.root.position);p.set(points[2],y+1.7,points[3]);a.root.rotation.set(0,0,0);a.repath=0;a.path=[];a.pathIndex=0;a.timer=25;if(mode==='walk'){a.state='investigate';a.lastHeard.set(6,y,-84);}game.controls.yaw.rotation.y=0;game.controls.pitch.rotation.x=0;game.camera.updateWorldMatrix(true,false);return {...api.getState(),seen:a.canSee(p),valid:validContact(p)};},
 step(n,dt=.05){for(let i=0;i<n&&!game.dead;i++){game.time+=dt;a.update(dt,game.time,game.controls.yaw.position,0);}return api.getState();}
 };
 return api;
}
