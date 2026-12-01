import * as THREE from '../vendor/three/build/three.module.js';
import {architectureSectionV164,validateSectionV164} from './architecture-section-v164.mjs';
export function mountArchitectureSectionV164(building){
 const p=architectureSectionV164(building.shells),errors=validateSectionV164(p,building.shells);
 if(errors.length)throw Error(errors.join('; '));
 const root=new THREE.Group();root.name='V164 review-only coordinated three-level section';
 const geometries=[],materials=[],replacements=[],swaps=[],stairSwaps=[];
 const plaster=building.ceilings.getObjectByName('ceiling_annex_threshold_ceiling_0')?.material?.map,stone=building.group.getObjectByName('v118_west_inner_01_shaft')?.material?.map;
 if(!plaster||!stone)throw Error('Missing local source materials');
 const make=(color,opts={})=>{const m=new THREE.MeshStandardMaterial({color,roughness:.87,...opts});materials.push(m);return m;};
 const mats={upper:make(0xb2a898,{map:plaster}),trim:make(0x6e766e,{metalness:.28}),pier:make(0xa49982,{map:stone}),hallCeiling:make(0xc6c6b4,{map:plaster}),adminWall:make(0xb7b5a4,{map:plaster}),shaft:make(0x7d847c,{map:stone}),housing:make(0x747b73,{metalness:.30}),lens:make(0xdcdcc5,{emissive:0xc6d4c4,emissiveIntensity:.52}),deadLens:make(0x6c756c)};
 function mesh(b,mat,name){
  const w=b.x2-b.x1,h=b.top-b.bottom,d=b.z2-b.z1,g=new THREE.BoxGeometry(w,h,d),uv=g.getAttribute('uv');
  for(let i=0;i<uv.count;i++){const f=Math.floor(i/4),u=f<2?d:w,v=f===2||f===3?d:h;uv.setXY(i,uv.getX(i)*u/3,uv.getY(i)*v/3);}uv.needsUpdate=true;geometries.push(g);
  const o=new THREE.Mesh(g,mat);o.name=name;o.position.set((b.x1+b.x2)/2,(b.bottom+b.top)/2,(b.z1+b.z2)/2);o.receiveShadow=true;root.add(o);return o;
 }
 for(const [kind,items] of [['ceiling',p.slabs],['wall',p.walls]])for(const s of items){
  const old=kind==='ceiling'?building.ceilings.getObjectByName('ceiling_'+s.id):building.geometryGroups[s.level].getObjectByName(s.id);
  if(!old?.isMesh)throw Error('Missing original '+kind+' '+s.id);
  const created=s.pieces.map((b,i)=>{const o=mesh(b,old.material,'v164_section_'+s.id+'_'+i);if(kind==='ceiling'){o.userData.architectureOverheadV164=true;o.userData.roomCeiling=s.room;}o.userData.architecturePlacementV164=kind;return o;});
  replacements.push({old,created,visible:old.visible});
 }
 for(const b of p.parts){const o=mesh(b,mats[b.mat],'v164_section_'+b.id);if(/^(hall_|hanger_|level_case_|level_lens_)/.test(b.id))o.userData.architectureOverheadV164=true;}
 for(const b of p.edgeClosures){
  const o=building.geometryGroups.M1.getObjectByName(b.sourceWallId);
  if(!o?.isMesh)throw Error('Missing canonical edge '+b.sourceWallId);
  swaps.push({o,old:o.material,mat:mats.adminWall});
 }
 // Source stair tread geometry is unchanged. Box face groups preserve
 // original top tile, use concrete risers/sides, never checkerboard mass.
 const riser=make(0x969b8f,{map:stone}),side=make(0x777e73,{map:stone});
 for(const s of p.stairs){
  const g=building.geometryGroups[s.bottomLevel].getObjectByName('physical_stair_'+s.id);if(!g)throw Error('Missing actual stair '+s.id);
  for(const o of g.children.filter(o=>o.name.startsWith('stair_tread_')))stairSwaps.push({o,old:o.material,mat:[side,side,o.material,side,riser,riser]});
 }
 // Source below-grade concrete / administrative plaster, no false slab.
 for(const c of p.finishes){
  const o=building.ceilings.getObjectByName('ceiling_'+c.id);if(!o?.material)throw Error('Missing source level ceiling '+c.id);
  const mat=o.material.clone();materials.push(mat);mat.color.setHex(c.level==='B1'?0xa6b0a5:0xc6c2b0);mat.map=plaster;
  const step=c.level==='B1'?1.2:.6;
  mat.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 vSectionWorld;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSectionWorld=(modelMatrix*vec4(transformed,1.0)).xyz;');
   s.fragmentShader='varying vec3 vSectionWorld;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    if(abs(vSectionWorld.y-(${c.underside.toFixed(4)}))<.008){vec2 q=abs(fract(vSectionWorld.xz/vec2(${step.toFixed(2)},1.2))-.5);if(max(q.x,q.y)>.485)diffuseColor.rgb*=.64;}
   `);
  };mat.customProgramCacheKey=()=> 'v164_section_ceiling_'+c.level;
  swaps.push({o,old:o.material,mat});
 }
 for(const l of p.lights){const o=new THREE.PointLight(0xcdd9c9,l.power??12,l.range??9,2);o.position.set(l.x,l.y,l.z);o.name='v164_section_attached_'+l.id;o.userData.architectureOverheadV164=true;root.add(o);}
 building.group.add(root);
 function setEnabled(v){
  root.visible=!!v;
  for(const s of replacements){s.old.visible=v?false:s.visible;for(const o of s.created)o.material=s.old.material;}
  for(const s of [...swaps,...stairSwaps])s.o.material=v?s.mat:s.old;
 }
 setEnabled(true);
 return {root,manifest:{slabAssemblies:p.slabs.length,overlapArea:p.overlapArea,removedSlabVolume:p.removedSlabVolume,wallPairs:p.pairs.length,removedWallVolume:p.removedWallVolume,wallAssemblies:p.walls.length,replacementMeshes:replacements.reduce((n,s)=>n+s.created.length,0),parts:p.parts.length,stairs:p.stairs.length,stairTreads:stairSwaps.length,levelCeilings:p.finishes.length,edgeMaterialSwaps:p.edgeClosures.length,workingLights:p.lights.length,shaft:p.shaft,shaftRoofY:p.shaftRoofY,edgeClosures:p.edgeClosures.length,hallFixtures:p.hallFixtures.length,hallWorking:p.hallFixtures.filter(f=>f.on).length,upperPublicFloorAdded:false,originalFloorTopsUnchanged:true},setEnabled,dispose(){setEnabled(false);root.removeFromParent();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}};
}
