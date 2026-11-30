/** Conservative per-render point-light visibility.
 * Three's forward renderer includes visible point lights in each material's
 * shader, even when their intensity is zero or their finite influence
 * sphere cannot touch this camera's frustum. No circuit level is changed.
 * Restore all transient visibility before external gameplay/QA reads.
 */
import * as THREE from '../vendor/three/build/three.module.js';
export function mountArchitectureLightBudgetV164(building,{stage=null}={}){
 const group=building.group,lights=[];
 group.traverse(o=>{if(o.isPointLight)lights.push(o)});
 const scenes=new Set();for(let o=group;o;o=o.parent)if(o.isScene)scenes.add(o);
 if(stage?.scene?.isScene)scenes.add(stage.scene);
 const hooks=[],hidden=[],frustum=new THREE.Frustum(),projection=new THREE.Matrix4(),sphere=new THREE.Sphere();
 let enabled=true,disposed=false,last={eligible:0,kept:0,culled:0,zero:0},frames=0;
 function restore(){for(const o of hidden)o.visible=true;hidden.length=0;}
 function belongs(o,scene){for(let n=o;n;n=n.parent){if(!n.visible)return false;if(n===scene)return true;}return false;}
 function before(scene,camera){
  restore();
  if(!enabled||!camera?.isCamera||camera.isArrayCamera||!belongs(group,scene))return;
  // Rendering updates both scene and camera world matrices before this hook.
  // A two-metre conservative guard band avoids clipping attenuation at the
  // frustum edge and reduces count changes during small camera movements.
  frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem??THREE.WebGLCoordinateSystem);
  let eligible=0,kept=0,culled=0,zero=0;
  for(const o of lights){
   if(!belongs(o,scene)||!camera.layers.test(o.layers))continue;
   eligible++;
   if(o.intensity===0){zero++;o.visible=false;hidden.push(o);continue;}
   if(!o.castShadow&&Number.isFinite(o.distance)&&o.distance>0){
    sphere.center.setFromMatrixPosition(o.matrixWorld);
    sphere.radius=o.distance+2;
    if(!frustum.intersectsSphere(sphere)){culled++;o.visible=false;hidden.push(o);continue;}
   }
   kept++;
  }
  last={eligible,kept,culled,zero};frames++;
 }
 for(const scene of scenes){
  const originalBefore=scene.onBeforeRender,originalAfter=scene.onAfterRender;
  const wrappedBefore=function(...args){restore();originalBefore?.apply(this,args);before(scene,args[2]);};
  const wrappedAfter=function(...args){restore();originalAfter?.apply(this,args);};
  scene.onBeforeRender=wrappedBefore;scene.onAfterRender=wrappedAfter;
  hooks.push({scene,originalBefore,originalAfter,wrappedBefore,wrappedAfter});
 }
 return {setEnabled(v){enabled=!!v;restore();},getState(){return {total:lights.length,frames,...last};},
  dispose(){if(disposed)return;disposed=true;enabled=false;restore();
   for(const h of hooks){if(h.scene.onBeforeRender===h.wrappedBefore)h.scene.onBeforeRender=h.originalBefore;if(h.scene.onAfterRender===h.wrappedAfter)h.scene.onAfterRender=h.originalAfter;}
  }};
}
