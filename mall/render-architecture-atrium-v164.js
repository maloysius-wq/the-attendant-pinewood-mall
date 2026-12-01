import * as THREE from '../vendor/three/build/three.module.js';
import {ATRIUM_V164,architectureAtriumV164,validateArchitectureAtriumV164,slopeY} from './architecture-atrium-v164.mjs';
export function mountArchitectureAtriumV164(building){
 const plan=architectureAtriumV164(),errors=validateArchitectureAtriumV164(plan);
 if(errors.length)throw Error(errors.join('; '));
 const oldRoof=building.roofs.getObjectByName('atrium-skylight');
 const oldRim=building.group.getObjectByName('dry_fountain_stone_rim');
 const oldBasin=building.group.getObjectByName('dry_fountain_basin_floor');
 if(!oldRoof||!oldRim||!oldBasin)throw Error('Original atrium roof/fountain source mesh missing');
 const retired=[oldRoof,oldRim,oldBasin];
 building.group.traverse(o=>{
  if(o.userData.chapter1CircuitV138==='A'&&Math.abs(o.position.y-7.6)<.001&&Math.abs(o.position.x)<.001&&[-46,-66,-86,-106].includes(o.position.z))retired.push(o);
 });
 if(retired.length!==11)throw Error('Unexpected original atrium light inventory '+retired.length);
 const originalVisibility=retired.map(o=>o.visible);
 const root=new THREE.Group();root.name='V164 review-only reconstructed atrium';
 const roof=new THREE.Group();roof.name='pitched glazing and truss structure';roof.userData.architectureOverheadV164=true;root.add(roof);
 const fountain=new THREE.Group();fountain.name='original footprint rebuilt dry fountain';fountain.position.set(0,0,-71);root.add(fountain);
 const make=(color,options={})=>new THREE.MeshStandardMaterial({color,roughness:.8,...options});
 const mats={
  concrete:make(0xb3aa94,{map:oldRim.material.map}),steel:make(0x6d746e,{metalness:.35}),web:make(0x707c74,{metalness:.35}),
  frame:make(0x7c8277,{metalness:.42}),bronze:make(0x66533a,{metalness:.45}),
  lens:make(0xe4dbc0,{emissive:0xe6d3a6,emissiveIntensity:1.0}),darkLens:make(0x626862),
  glass:make(0x7298a0,{transparent:true,opacity:.42,depthWrite:false,side:THREE.DoubleSide,roughness:.22,emissive:0x283e45,emissiveIntensity:.40}),
  glassWeather:make(0x7b8a7b,{transparent:true,opacity:.65,depthWrite:false,side:THREE.DoubleSide,roughness:.67,emissive:0x293b38,emissiveIntensity:.22}),
  coping:make(0xb0a18a,{map:oldRim.material.map,roughness:.64}),
  masonry:make(0x8c7868,{map:oldRim.material.map}),
  lining:make(0x65847e,{map:oldBasin.material.map,roughness:.78}),
  waterline:make(0x777a62,{map:oldBasin.material.map}),
  basin:make(0x9b9e83,{map:oldBasin.material.map}),grate:make(0x4e534b,{metalness:.46})
 };
 const resources=[],unit=new THREE.BoxGeometry(1,1,1);resources.push(unit);
 const batch=(parent,parts)=>{
  const groups=new Map();
  for(const p of parts){if(!groups.has(p.mat))groups.set(p.mat,[]);groups.get(p.mat).push(p);}
  for(const [key,items] of groups){
   const m=new THREE.InstancedMesh(unit,mats[key],items.length);m.name='v164_atrium_'+key;
   for(const [i,p] of items.entries())m.setMatrixAt(i,new THREE.Matrix4().makeRotationZ(p.rz||0).scale(new THREE.Vector3(p.w,p.h,p.d)).setPosition(p.x,p.y,p.z));
   m.instanceMatrix.needsUpdate=true;m.computeBoundingBox();m.receiveShadow=true;parent.add(m);
  }
  return groups.size;
 };
 const batches=batch(roof,[...plan.parts,...plan.panels.map(p=>({...p,mat:p.weather?'glassWeather':'glass'}))]);
 // Glazed end walls close the two actual raised gables. Each shape is
 // divided by the source-grid mullions; no open triangular weather gap.
 const xs=[-8,-6,-4,-2,0,2,4,6,8];
 for(const z of [-106,-45])for(let i=0;i<xs.length-1;i++){
  const a=xs[i]+.035,b=xs[i+1]-.035,shape=new THREE.Shape();
  shape.moveTo(a,13.10);shape.lineTo(b,13.10);shape.lineTo(b,slopeY(b)+.095);shape.lineTo(a,slopeY(a)+.095);shape.closePath();
  const g=new THREE.ShapeGeometry(shape);resources.push(g);const m=new THREE.Mesh(g,mats.glass);m.position.z=z;roof.add(m);
 }
 for(const p of plan.lights){
  const l=new THREE.PointLight(0xe4d7b6,86,28,2);l.position.set(p.x,p.y,p.z);l.userData.chapter1CircuitV138='A';roof.add(l);
 }
 // The visible masonry envelope remains within the old torus radius and
 // height. Ring construction is a closed lathe profile with real thickness,
 // separate finish bands and inward-facing tiled waterline.
 const lathe=(name,profile,mat)=>{
  const g=new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),96);resources.push(g);
  const m=new THREE.Mesh(g,mats[mat]);m.name=name;m.receiveShadow=true;fountain.add(m);
 };
 lathe('stone plinth',[[4.66,.075],[5.48,.075],[5.48,.18],[4.66,.18],[4.66,.075]],'coping');
 lathe('masonry basin wall',[[4.70,.18],[5.40,.18],[5.40,.66],[4.70,.66],[4.70,.18]],'masonry');
 lathe('tiled inner wall',[[4.66,.17],[4.70,.17],[4.70,.65],[4.66,.65],[4.66,.17]],'lining');
 lathe('old waterline',[[4.654,.49],[4.666,.49],[4.666,.56],[4.654,.56],[4.654,.49]],'waterline');
 lathe('rounded stone coping',[[4.60,.65],[5.40,.65],[5.54,.69],[5.57,.75],[5.54,.80],[4.66,.80],[4.60,.75],[4.60,.65]],'coping');
 // Replacement basin surface, not a second coplanar disk. The existing
 // published octagonal centerpiece remains in its original position.
 const disk=new THREE.CircleGeometry(4.66,96);resources.push(disk);
 const bed=new THREE.Mesh(disk,mats.basin);bed.rotation.x=-Math.PI/2;bed.position.y=.075;bed.receiveShadow=true;fountain.add(bed);
 // Material inlays and physically recessed drain fittings inside the rim.
 const ring=new THREE.RingGeometry(4.32,4.61,96);resources.push(ring);
 const band=new THREE.Mesh(ring,mats.lining);band.rotation.x=-Math.PI/2;band.position.y=.076;fountain.add(band);
 const drainParts=[];
 for(const angle of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
  const x=3.8*Math.cos(angle),z=3.8*Math.sin(angle);
  drainParts.push({mat:'grate',x,y:.084,z,w:.32,h:.018,d:.32});
  for(let i=0;i<5;i++)drainParts.push({mat:'bronze',x:x-.12+i*.06,y:.10,z,w:.022,h:.016,d:.27});
 }
 batch(fountain,drainParts);
 building.group.add(root);
 function setEnabled(value){root.visible=!!value;retired.forEach((o,i)=>o.visible=value?false:originalVisibility[i]);}
 setEnabled(true);
 return {root,manifest:{...plan.section,glazingPanels:plan.panels.length,overheadParts:plan.parts.length,batches,pendants:6,workingLights:plan.lights.length,replacedMeshes:retired.length,fountain:ATRIUM_V164.fountain,centerpiecePreserved:!!building.group.getObjectByName('builder_atrium_dry_fountain')},
  setEnabled,dispose(){setEnabled(false);root.removeFromParent();resources.forEach(g=>g.dispose());Object.values(mats).forEach(m=>m.dispose());}};
}
