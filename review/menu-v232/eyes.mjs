import * as THREE from 'three';
import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';
import {preloadWrappedV184} from '../../mall/attendant-runtime-v184.js';
import {makeEyes} from '../death-v214/actor-visual.js';
import {ATTENDANT_V184 as cfg} from '../../mall/attendant-rules-v184.mjs';

// Preserve the actual normalized actor eye fitting and white cores / soft
// blue-white halos. Sample genuine Idle Watchful animation outside scene.
export async function prepareMenuEyes(target){
 const asset=await preloadWrappedV184(),rig=new THREE.Group(),model=cloneSkeleton(asset.template);rig.add(model);
 const {head,eyes}=makeEyes(model,rig),clip=asset.clips.idle,mixer=new THREE.AnimationMixer(model),action=mixer.clipAction(clip);
 action.setLoop(THREE.LoopOnce,1);action.clampWhenFinished=true;action.play();
 let best=null;
 for(let i=0;i<=80;i++){
  const t=Math.min(clip.duration-.001,clip.duration*i/80);mixer.setTime(t);rig.updateMatrixWorld(true);
  const points=eyes.map(e=>e.local.clone().applyMatrix4(head.matrixWorld));const d=points[1].clone().sub(points[0]);
  const angle=Math.atan2(d.y,d.x),abs=Math.abs(angle);
  if(d.x<=.025||abs>Math.PI*.34)continue;
  // Prefer a clear cock-eyed pose near 23 degrees rather than a sideways head.
  const score=Math.abs(abs-23*Math.PI/180);
  if(!best||score<best.score)best={points,t,angle,score};
 }
 if(!best)throw Error('No forward-facing genuine Attendant idle eye pose');
 const centre=best.points[0].clone().add(best.points[1]).multiplyScalar(.5);
 const offsets=best.points.map(p=>p.clone().sub(centre));
 // If the animation's actual fitted eyes are near-level, add just enough
 // head roll to reach the requested characteristic slant. Retain spacing,
 // genuine depth difference, material and the sign of the selected pose.
 const minSlant=16*Math.PI/180;
 const extra=Math.abs(best.angle)<minSlant?(Math.sign(best.angle)||1)*minSlant-best.angle:0;
 if(extra)for(const p of offsets)p.applyAxisAngle(new THREE.Vector3(0,0,1),extra);
 const originalSeparation=offsets[0].distanceTo(offsets[1]);
 // At 480x270 the original near-touching fitted cores merge into one dot.
 // Widen in the face plane equally in X and Y, preserving the exact slant.
 const separationScale=3.0,coreScale=1.30,haloScale=1.08;
 for(const p of offsets){p.x*=separationScale;p.y*=separationScale;}
 const info={originalSeparation,separationScale,coreScale,haloScale,clip:clip.name,sourceTriangles:asset.triangles,sampleTime:best.t,sourceSlantDegrees:best.angle*180/Math.PI,extraRollDegrees:extra*180/Math.PI,slantDegrees:(best.angle+extra)*180/Math.PI,eyeRadius:cfg.eyeRadius*coreScale,haloSize:cfg.eyeHaloSize*haloScale,separation:offsets[0].distanceTo(offsets[1]),bodyInScene:false};
 mixer.stopAllAction();mixer.uncacheRoot(model);
 const coreMat=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false,transparent:true,opacity:0,depthWrite:false});
 const haloMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{visibility:{value:0}},vertexShader:'varying vec2 uvV;void main(){uvV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float visibility;varying vec2 uvV;void main(){float a=length(uvV-.5);gl_FragColor=vec4(vec3(.82,.94,1.),visibility*.38*exp(-15.*a)*(1.-smoothstep(.1,.5,a)));}'});
 for(let i=0;i<eyes.length;i++){const {g,core,halo}=eyes[i];g.removeFromParent();core.material=coreMat;halo.material=haloMat;core.scale.setScalar(coreScale);halo.scale.setScalar(haloScale);g.position.copy(offsets[i]);target.add(g);}
 const q=new THREE.Quaternion(),inv=new THREE.Quaternion(),camPos=new THREE.Vector3();let alpha=0;
 return {info,get alpha(){return alpha;},apply(a,camera){alpha=a;coreMat.opacity=a;haloMat.uniforms.visibility.value=a;camera.getWorldPosition(camPos);const dx=camPos.x-target.position.x,dz=camPos.z-target.position.z;target.rotation.y=Math.atan2(dx,dz);target.updateMatrixWorld(true);target.getWorldQuaternion(inv).invert();camera.getWorldQuaternion(q);for(const e of eyes)e.halo.quaternion.copy(inv).multiply(q);}};
}
