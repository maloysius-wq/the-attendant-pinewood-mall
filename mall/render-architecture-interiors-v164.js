import * as THREE from '../vendor/three/build/three.module.js';
import {architectureInteriorsV164,validateArchitectureInteriorsV164,INTERIOR_PROFILES_V164,retailCeilingFinishesV164} from './architecture-interiors-v164.mjs';
export function mountArchitectureInteriorsV164(building,{customCeilingRooms=[]}={}){
 const shell=building.shells.find(s=>s.level==='G');
 const tagged=(room,items)=>items.map(l=>({...l,room}));
 const measured=[...building.anchorIdentityV122.panels,
 ...tagged('cassette_castle',building.cassetteCastleV124.fluorescents),
 ...tagged('video_planet',building.videoPlanetV125.fluorescents),
 ...tagged('sunburst_arcade',building.sunburstArcadeV126.fluorescents),
 ...tagged('annex_anchor',building.annexAnchorV128.lights)];
 if(measured.some(l=>!Number.isFinite(l.actualWidth)||!Number.isFinite(l.actualDepth)))throw Error('Unmeasured actual lamp');
 const plan=architectureInteriorsV164(shell,measured),errors=validateArchitectureInteriorsV164(plan,shell,measured);
 if(errors.length)throw Error(errors.join('; '));
 const root=new THREE.Group();root.name='V164 reversible retail interior architecture';
 const materials=[],geometries=[],swaps=[],unit=new THREE.BoxGeometry(1,1,1);geometries.push(unit);
 const sourceWall=building.group.getObjectByName('v118_west_inner_01_shaft');
 const plasterMap=building.ceilings.children.find(o=>o.userData.roomCeiling==='annex_threshold')?.material?.map;
 if(!plasterMap)throw Error('Original locally loaded ungridded plaster texture missing');
 const finishPlans=retailCeilingFinishesV164(shell,building.shells.find(s=>s.level==='M1'));
 let attachedFinishes=0;
 const make=(color,options={})=>{const m=new THREE.MeshStandardMaterial({color,roughness:.88,...options});materials.push(m);return m;};
 function worldShader(mat,key,code){
  mat.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 vInteriorWorld;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvInteriorWorld=(modelMatrix*vec4(transformed,1.0)).xyz;');
   s.fragmentShader='varying vec3 vInteriorWorld;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+code);
  };mat.customProgramCacheKey=()=>key;
 }
 let batchCount=0;
 for(const r of plan.rooms){
  const p=INTERIOR_PROFILES_V164[r.id],source=building.ceilings.children.find(o=>o.userData.roomCeiling===r.id);
  if(!source?.material?.map)throw Error('Actual ceiling material missing '+r.id);
  const ceilingMat=source.material.clone();materials.push(ceilingMat);ceilingMat.color.setHex(p.ceiling);
  // Use existing ungridded aged plaster as the substrate: the measured
  // world-coordinate joints below are the sole acoustic panel grid.
  ceilingMat.map=plasterMap;
  // Tile joints applied to the actual slab underside at world scale,
  // keeping fluorescent mount and structural top surface exactly intact.
  worldShader(ceilingMat,'v164_ceiling_'+r.id,`
   if(abs(vInteriorWorld.y-${r.underside.toFixed(4)})<.020){
    vec2 cell=vInteriorWorld.xz/vec2(${p.tile[0].toFixed(2)},${p.tile[1].toFixed(2)});
    vec2 seam=abs(fract(cell)-.5);
    float joint=max(seam.x,seam.y);
    float shade=.96+.08*fract(sin(dot(floor(cell),vec2(127.1,311.7)))*43758.5453);
    diffuseColor.rgb*=shade;
    if(joint>.485)diffuseColor.rgb*=.53;
    else if(joint>.468)diffuseColor.rgb*=.81;
   }`);
  for(const c of plan.ceilings.filter(c=>c.room===r.id)){
   const o=building.ceilings.getObjectByName('ceiling_'+c.id);
   if(!o)throw Error('Missing source ceiling plate '+c.id);
   swaps.push({o,old:o.material,mat:ceilingMat});
   const f=finishPlans.find(f=>f.id===c.id);
   if(f&&!customCeilingRooms.includes(r.id)){
    // Twelve-millimetre finish face below both coincident original
    // undersides; one continuous surface across the actual slab.
    const w=f.x2-f.x1,d=f.z2-f.z1,g=new THREE.PlaneGeometry(w,d);
    const uv=g.getAttribute('uv');
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/3,uv.getY(i)*d/3);
    uv.needsUpdate=true;geometries.push(g);
    const m=new THREE.Mesh(g,ceilingMat);m.name='v164_attached_ceiling_finish_'+f.id;
    m.rotation.x=Math.PI/2;m.position.set((f.x1+f.x2)/2,f.y,(f.z1+f.z2)/2);
    m.receiveShadow=true;m.userData.architectureOverheadV164=true;root.add(m);attachedFinishes++;
   }
  }
  const mats={beam:make(p.beam,{map:plasterMap}),trim:make(p.trim,{metalness:.24}),slot:make(0x3a3936),lens:make(0xded2b8,{emissive:0xe3cfa0,emissiveIntensity:.50})};
  for(const [key,mat] of Object.entries(mats)){
   const items=plan.parts.filter(q=>q.room===r.id&&q.mat===key);if(!items.length)continue;
   const mesh=new THREE.InstancedMesh(unit,mat,items.length);mesh.name='v164_interior_'+r.id+'_'+key;
   for(const [i,q] of items.entries())mesh.setMatrixAt(i,new THREE.Matrix4().makeScale(q.w,q.h,q.d).setPosition(q.x,q.y,q.z));
   mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingBox();mesh.receiveShadow=true;mesh.userData.architectureOverheadV164=true;root.add(mesh);batchCount++;
  }
  const wm=make(p.wall,{map:sourceWall.material.map,side:THREE.FrontSide});
  worldShader(wm,'v164_retail_wall_'+r.id,`
   float y=vInteriorWorld.y;float u=abs(dFdx(vInteriorWorld.x))+abs(dFdy(vInteriorWorld.x))>.00001?vInteriorWorld.x:vInteriorWorld.z;
   if(y<.14)diffuseColor.rgb*=vec3(.46,.43,.40);
   else if(y<${p.band.toFixed(2)}){
    diffuseColor.rgb*=vec3(.69,.66,.61);
    vec2 joint=vec2(fract(u/.60),fract(y/.30));
    if(joint.x<.018||joint.y<.024)diffuseColor.rgb*=.73;
   }else if(y<${(p.band+.055).toFixed(3)})diffuseColor.rgb*=vec3(.59,.52,.43);
   else if(y>${(r.underside-.47).toFixed(3)})diffuseColor.rgb*=.82;
   ${r.id==='sunburst_arcade'?'else if(y>2.2&&y<2.30)diffuseColor.rgb*=vec3(1.30,.98,.68);':''}
   ${r.id==='video_planet'?'else if(y>2.38&&y<2.48)diffuseColor.rgb*=vec3(.60,.78,.98);':''}
  `);
  for(const q of plan.faces.filter(q=>q.room===r.id)){
   const g=new THREE.PlaneGeometry(q.b-q.a,q.top-q.bottom);geometries.push(g);
   const m=new THREE.Mesh(g,wm);m.name='v164_interior_face_'+q.id;m.receiveShadow=true;
   if(q.axis==='x'){m.rotation.y=q.dir*Math.PI/2;m.position.set(q.plane,(q.bottom+q.top)/2,(q.a+q.b)/2);}
   else{m.rotation.y=q.dir>0?0:Math.PI;m.position.set((q.a+q.b)/2,(q.bottom+q.top)/2,q.plane);}
   root.add(m);
  }
 }
 for(const p of plan.lights){const l=new THREE.PointLight(0xe8d3ad,28,15,2);l.position.set(p.x,p.y,p.z);l.userData.chapter1CircuitV138='C';l.userData.architectureOverheadV164=true;root.add(l);}
 building.group.add(root);
 function setEnabled(v){root.visible=!!v;for(const s of swaps)s.o.material=v?s.mat:s.old;}
 setEnabled(true);
 return {root,manifest:{rooms:plan.rooms,area:plan.area,parts:plan.parts.length,wallFaces:plan.faces.length,ceilingSwaps:swaps.length,batches:batchCount,sourceFixtures:measured.length,diningLights:plan.lights.length,fixtureCollisions:0,attachedCeilingFinishes:attachedFinishes,coincidentCeilingArea:finishPlans.reduce((a,f)=>a+f.coincidentArea,0),singleWorldGrid:true},setEnabled,dispose(){setEnabled(false);root.removeFromParent();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}};
}
