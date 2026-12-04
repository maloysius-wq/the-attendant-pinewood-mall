/** Recovery-only render policy. Actual scene objects and circuit values
 * are unchanged outside the draw. No Builder or private-preview use. */
import * as THREE from '../vendor/three/build/three.module.js';
import {mountVestibuleVisibilityV170} from './vestibule-visibility-v170.js';
import {mountDoorTextureWarmupV171} from './door-texture-warmup-v171.js';
export function mountGameplayBudgetV167(building,scene,{slots=8,fixtureDistance=45,vestibuleVisibility=false}={}){
 if(!scene?.isScene||!building?.group?.isGroup)throw Error('Missing gameplay scene');
 if(!Number.isInteger(slots)||slots<1||slots>32||!(fixtureDistance>0))throw Error('Invalid gameplay budget');
 const group=building.group,lights=[],fixtures=[],hidden=[],position=new THREE.Vector3(),eye=new THREE.Vector3();
 const frustum=new THREE.Frustum(),projection=new THREE.Matrix4(),sphere=new THREE.Sphere();
 group.updateWorldMatrix(true,true);
 group.traverse(o=>{if(o.isPointLight&&!o.castShadow&&Number.isFinite(o.distance)&&o.distance>0)lights.push(o);});
 // The authored maps describe stationary, measured decorative models only.
 // Do not cull doors, gates, structural walls, gameplay objects or light rigs.
 const objects=new Set([...(building.authored?.baseline?.values()||[]),...[...(building.authored?.objects?.values()||[])].map(x=>x.object),...(building.checkoutV188?.renderGroups||[]),...(building.publicDressingV203?.renderGroups||[])]);
 for(const o of objects){
  if(!o?.isObject3D||!o.visible)continue;
  let dynamic=false;o.traverse(n=>{if(n.isLight||n.isSkinnedMesh)dynamic=true;});
  if(dynamic)continue;
  const bounds=new THREE.Box3().setFromObject(o);
  if(!bounds.isEmpty())fixtures.push({o,bounds});
 }
 const vestibule=vestibuleVisibility?mountVestibuleVisibilityV170(building):null;
 const warmup=vestibule?mountDoorTextureWarmupV171(vestibule.warmCandidates):null;
 let priorFrameAt=null,lastFrameMs=0;
 const pads=Array.from({length:slots},(_,i)=>{
  const light=new THREE.PointLight(0xffffff,0,1,2);
  light.name='V167 zero-intensity shader slot '+i;light.visible=false;
  light.position.set(0,10000+i,0);scene.add(light);light.updateMatrixWorld(true);return light;
 });
 const before=scene.onBeforeRender,after=scene.onAfterRender;
 let enabled=true,disposed=false,frames=0,stats={eligible:0,kept:0,padded:0,culledFixtures:0,drawCalls:null,triangles:null,programs:null};
 function restore(){for(let i=hidden.length-1;i>=0;i--)hidden[i].visible=true;hidden.length=0;for(const p of pads)p.visible=false;}
 function visible(o){for(let n=o;n;n=n.parent){if(!n.visible)return false;if(n===scene)return true;}return false;}
 function hide(o){if(o.visible){o.visible=false;hidden.push(o);}}
 const onBefore=function(...args){
  restore();before?.apply(this,args);
  const camera=args[2];if(disposed||!enabled||!camera?.isCamera||camera.isArrayCamera||!visible(group))return;
  camera.getWorldPosition(eye);
  frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem??THREE.WebGLCoordinateSystem);
  const now=performance.now();lastFrameMs=priorFrameAt===null?0:now-priorFrameAt;priorFrameAt=now;
  const roomVisibility=vestibule?.apply(eye,visible,hide,frustum)??{active:false,culled:0,closed:false};
  let culledFixtures=0;
  for(const {o,bounds} of fixtures){
   if(visible(o)&&bounds.distanceToPoint(eye)>fixtureDistance){hide(o);culledFixtures++;}
  }
  const candidates=[];let eligible=0;
  for(const o of lights){
   if(!visible(o)||!camera.layers.test(o.layers))continue;
   eligible++;
   position.setFromMatrixPosition(o.matrixWorld);sphere.center.copy(position);sphere.radius=o.distance+2;
   if(o.intensity<=0||!frustum.intersectsSphere(sphere)){hide(o);continue;}
   const d2=position.distanceToSquared(eye);
   // Strong nearby sources win. Finite sources whose influence can reach the
   // visible frustum remain candidates even when behind the camera.
   candidates.push({o,score:o.intensity/(1+d2)});
  }
  candidates.sort((a,b)=>b.score-a.score||a.o.id-b.o.id);
  for(const {o} of candidates.slice(slots))hide(o);
  const kept=Math.min(slots,candidates.length),padded=slots-kept;
  for(let i=0;i<padded;i++){pads[i].layers.mask=camera.layers.mask;pads[i].visible=true;}
  stats={...stats,eligible,kept,padded,culledFixtures,roomVisibility}; 
 };
 const onAfter=function(...args){
  const info=args[0]?.info;
  frames++;
  const target=args[0]?.getRenderTarget?.();
  stats={...stats,drawCalls:info?.render?.calls??null,triangles:info?.render?.triangles??null,programs:info?.programs?.length??null,sceneTarget:target?[target.width,target.height]:[args[0]?.domElement?.width,args[0]?.domElement?.height]};
  restore();after?.apply(this,args);
  if(enabled&&!disposed&&args[2]?.isCamera)warmup?.update(args[0],eye,building.vestibuleDoorV112?.state,lastFrameMs);
 };
 scene.onBeforeRender=onBefore;scene.onAfterRender=onAfter;
 return {setEnabled(v){enabled=!!v;restore();if(!enabled)warmup?.stop();if(!enabled)stats={...stats,eligible:0,kept:0,padded:0,culledFixtures:0};},getState(){return {enabled,frames,slots,fixtureDistance,sourceLights:lights.length,staticFixtures:fixtures.length,roomCandidates:vestibule?.candidateCount??0,warmup:warmup?.getState()??null,...stats};},dispose(){if(disposed)return;disposed=true;warmup?.dispose();restore();for(const p of pads)p.removeFromParent();if(scene.onBeforeRender===onBefore)scene.onBeforeRender=before;if(scene.onAfterRender===onAfter)scene.onAfterRender=after;}};
}
