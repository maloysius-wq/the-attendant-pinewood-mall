/** Shared targeted runtime finishes for the existing source meshes. No new geometry or assets. */
import {isCardboardBoxV93} from '../builder/cardboard-materials-v93.mjs';
export function runtimePropKindV233(model=''){
 const name=String(model).split('/').pop().replace(/\.glb$/i,'');
 if(isCardboardBoxV93(name))return 'cardboard';
 if(/^(?:kenney-furniture-kit-)?bookcase[ _-]?open(?:[ _-]?low)?$/i.test(name))return 'metal-shelf';
 return null;
}
export function inspectRuntimePropV233(root){
 const rows=[];root.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){
  const role=m?.userData?.builderEnhancedV91||m?.userData?.runtimeFinishV233;
  if(role?.startsWith('cardboard')||role==='metal-shelf')rows.push({role,name:m.name,map:!!m.map,uv:!!o.geometry?.getAttribute('uv'),color:m.color?.getHexString(),metalness:m.metalness,roughness:m.roughness,emissive:m.emissiveIntensity});
 }});return rows;
}
export async function finishRuntimePropV233(root,model,enhancer){
 const kind=runtimePropKindV233(model);
 if(kind==='cardboard'){await enhancer.enhance(root,model);return inspectRuntimePropV233(root);}
 if(kind!=='metal-shelf')return [];
 // Only the vetted open bookcase source, not custom media racks or closed cabinets.
 root.traverse(o=>{if(!o.isMesh)return;const finish=m=>{
  if(!m?.isMeshStandardMaterial||m.transparent||m.opacity<.98||m.emissiveMap||m.userData?.runtimeFinishV233)return m;
  const a=m.clone();a.color.setHex(/dark/i.test(m.name)?0x484c50:0x60666b);
  a.map=null;a.metalness=.38;a.roughness=.89;if(a.emissive){a.emissive.setHex(0);a.emissiveIntensity=0;}
  a.userData={...a.userData,runtimeFinishV233:'metal-shelf'};return a;
 };o.material=Array.isArray(o.material)?o.material.map(finish):finish(o.material);});
 return inspectRuntimePropV233(root);
}
