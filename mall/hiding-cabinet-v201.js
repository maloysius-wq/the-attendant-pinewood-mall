import * as THREE from '../vendor/three/build/three.module.js';
// Reuse licensed cabinet geometry; only the genuine hinged panels and finish change.
const finish=new THREE.MeshStandardMaterial({color:0x202326,metalness:.67,roughness:.56,side:THREE.DoubleSide});
const center=o=>new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());
export function configureCabinetV201(model,left,right){
 left.rotation.y=right.rotation.y=0;model.updateWorldMatrix(true,true);
 const c=center(model),front=center(left).add(center(right)).multiplyScalar(.5).sub(c);front.y=0;
 if(front.lengthSq()<1e-6)throw Error('V201 ambiguous actual cabinet front');
 front.normalize();
 function hinge(door){
  const rest=center(door),score=angle=>{door.rotation.y=angle;door.updateWorldMatrix(true,true);return center(door).sub(rest).dot(front);};
  const positive=score(.65),negative=score(-.65);
  door.rotation.y=0;door.updateWorldMatrix(true,true);
  const sign=positive>negative?1:-1;
  if(Math.max(positive,negative)<.015)throw Error('V201 no outward swing for '+model.name+' '+door.name);
  // Native hide state writes signed hinge rotations for its original generated
  // cabinet. Translate magnitude to measured GLB outward direction.
  const rotation={get y(){return door.rotation.y/sign;},set y(v){door.rotation.y=sign*Math.abs(v);}};
  return {rotation,sign,outward:Math.max(positive,negative)};
 }
 model.traverse(o=>{if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(()=>finish):finish;});
 const l=hinge(left),r=hinge(right);
 return {left:l,right:r,front:front.toArray(),outward:[l.outward,r.outward],material:{color:finish.color.getHex(),metalness:finish.metalness}};
}
