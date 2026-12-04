/** The film never goes past the closed inner fire door. Keep its real
 * architectural envelope and measured entrance corridor, not the entire
 * three-floor campaign's render list. Dedicated cinematic scene ONLY. */
import * as THREE from '../vendor/three/build/three.module.js';
export function mountFilmVisibilityV166(building){
 const group=building.group;
 const vestibule=new THREE.Box3(new THREE.Vector3(8,-.5,-44.5),new THREE.Vector3(16.8,4.5,-20.8));
 const box=new THREE.Box3(),point=new THREE.Vector3(),sphere=new THREE.Sphere();
 const exterior=[],entry=[],excluded=[],concourse=[];
 const reveal=new THREE.Box3(new THREE.Vector3(-14,-.65,-78),new THREE.Vector3(29,8.8,-42));
 const roof=building.roofs;
 const isRoof=o=>{for(let n=o;n&&n!==group;n=n.parent)if(n===roof)return true;return false};
 group.updateWorldMatrix(true,true);
 group.traverseVisible(o=>{
  if(o.isLight){
   if(o.isPointLight){
    o.getWorldPosition(point);
    sphere.center.copy(point);sphere.radius=o.distance>0?o.distance:Infinity;
    if(vestibule.intersectsSphere(sphere))entry.push(o);else{excluded.push(o);if(reveal.intersectsSphere(sphere))concourse.push(o);}
   }
   return;
  }
  if(!o.isMesh&&!o.isLine&&!o.isPoints&&!o.isSprite)return;
  if(o.userData?.boundary?.role==='exterior'||isRoof(o)||o.userData?.exteriorV165||/^v164_exterior_face_/.test(o.name)){exterior.push(o);return;}
  if(o.isInstancedMesh){o.computeBoundingBox();box.copy(o.boundingBox).applyMatrix4(o.matrixWorld);}
  else if(o.geometry){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);}
  else {box.setFromObject(o);}
  if(vestibule.intersectsBox(box))entry.push(o);else{excluded.push(o);if(reveal.intersectsBox(box))concourse.push(o);}
 });
 for(const o of excluded)o.visible=false;
 let inside=null,concourseVisible=false;
 function setConcourseVisible(v){v=!!v;if(v===concourseVisible)return;concourseVisible=v;for(const o of concourse)o.visible=v;}
 function setEntryVisible(v){v=!!v;if(inside===v)return;inside=v;for(const o of entry)o.visible=v;}
 setEntryVisible(false);
 return {setEntryVisible,setConcourseVisible,getState:()=>({exterior:exterior.length,entry:entry.length,excluded:excluded.length,entryVisible:inside,concourse:concourse.length,concourseVisible}),restore(){for(const o of [...entry,...excluded])o.visible=true;inside=null;concourseVisible=false;}};
}
export function filmEntryVisibleV166({cue,z,doorOpen}){return z< -22.45||doorOpen>.001||['inside','promise','direction'].includes(cue);}
