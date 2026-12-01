import * as THREE from '../vendor/three/build/three.module.js';
import {architectureEastWingV164,validateEastWingV164} from './architecture-east-wing-v164.mjs';
export function mountArchitectureEastWingV164(building){
 const shell=building.shells.find(s=>s.level==='G'),lamps=building.annexCorridorV127B.panels;
 if(lamps.some(l=>!Number.isFinite(l.actualWidth)||!Number.isFinite(l.actualDepth)||Math.abs(l.underside-3.36)>.001))throw Error('Missing measured Annex lamp envelope');
 const plan=architectureEastWingV164(shell,lamps),errors=validateEastWingV164(plan,shell,lamps);
 if(errors.length)throw Error(errors.join('; '));
 const root=new THREE.Group();root.name='V164 reversible 1992 East Wing architecture';
 const unit=new THREE.BoxGeometry(1,1,1),geometries=[unit],materials=[],swaps=[];
 const src=building.ceilings.getObjectByName('ceiling_annex_threshold_ceiling_0'),stone=building.group.getObjectByName('v118_west_inner_01_shaft');
 if(!src?.material?.map||!stone?.material?.map)throw Error('Missing original local source finishes');
 const make=(color,opts={})=>{const m=new THREE.MeshStandardMaterial({color,roughness:.86,...opts});materials.push(m);return m;};
 const mats={joint:make(0x4d5451,{metalness:.42}),oldMetal:make(0x817761,{metalness:.40}),newMetal:make(0x617f7e,{metalness:.37}),oldBeam:make(0xb1a591,{map:src.material.map}),newBeam:make(0xa1b4ac,{map:src.material.map}),grille:make(0x8a928b,{metalness:.30}),slot:make(0x363d38),lens:make(0xddd7bc,{emissive:0xdacda0,emissiveIntensity:.45}),deadLens:make(0x777c70)};
 let batches=0;
 for(const [key,mat] of Object.entries(mats)){
  const items=plan.parts.filter(p=>p.mat===key);if(!items.length)continue;
  const mesh=new THREE.InstancedMesh(unit,mat,items.length);mesh.name='v164_east_wing_'+key;
  for(const [i,p] of items.entries())mesh.setMatrixAt(i,new THREE.Matrix4().makeScale(p.w,p.h,p.d).setPosition(p.x,p.y,p.z));
  mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingBox();mesh.receiveShadow=true;mesh.userData.architectureOverheadV164=true;root.add(mesh);batches++;
 }
 function shader(mat,key,code){
  mat.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 vEastWorld;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvEastWorld=(modelMatrix*vec4(transformed,1.0)).xyz;');
   s.fragmentShader='varying vec3 vEastWorld;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+code);
  };mat.customProgramCacheKey=()=>key;
 }
 for(const p of plan.ceilings){
  const o=building.ceilings.getObjectByName('ceiling_'+p.id);if(!o?.material)throw Error('Missing source ceiling '+p.id);
  const mat=o.material.clone();materials.push(mat);
  shader(mat,'v164_east_ceiling_'+p.room,`
   if(abs(vEastWorld.y-3.36)<.007){
    bool old=vEastWorld.x<47.0;
    vec2 cell=(vEastWorld.xz-vec2(old?29.0:47.0,-101.0))/vec2(old?1.2:.6,1.2);
    vec2 seam=abs(fract(cell)-.5);
    float n=.94+.10*fract(sin(dot(floor(cell),vec2(127.1,311.7)))*43758.5453);
    diffuseColor.rgb*=n*(old?vec3(1.12,1.02,.86):vec3(.94,1.07,1.04));
    if(max(seam.x,seam.y)>.484)diffuseColor.rgb*=.55;
   }`);
  swaps.push({o,old:o.material,mat});
 }
 for(const f of plan.faces){
  const g=new THREE.PlaneGeometry(f.b-f.a,f.top-f.bottom);geometries.push(g);
  const uv=g.getAttribute('uv');for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(f.b-f.a)/2.4,uv.getY(i)*(f.top-f.bottom)/2.4);uv.needsUpdate=true;
  const mat=make(0xc7c9bc,{map:stone.material.map,side:THREE.FrontSide});
  shader(mat,'v164_east_wall_'+f.axis,`
   float y=vEastWorld.y;float u=${f.axis==='x'?'vEastWorld.z':'vEastWorld.x'};
   bool old=vEastWorld.x<47.0;
   vec3 tint=old?vec3(1.12,1.02,.83):vec3(.89,1.04,1.02);
   if(y<.16)tint*=vec3(.40,.45,.42);
   else if(y<1.12){
    tint*=old?vec3(.75,.66,.52):vec3(.60,.75,.72);
    vec2 j=vec2(fract(u/.6),fract(y/.3));if(j.x<.015||j.y<.022)tint*=.73;
   }else if(y<1.19)tint*=old?vec3(.48,.43,.31):vec3(.44,.63,.61);
   else if(y>3.15)tint*=.82;
   diffuseColor.rgb*=tint;`);
  const m=new THREE.Mesh(g,mat);m.name='v164_east_face_'+f.id;
  if(f.axis==='x'){m.rotation.y=f.dir*Math.PI/2;m.position.set(f.plane,(f.bottom+f.top)/2,(f.a+f.b)/2);}
  else{m.rotation.y=f.dir>0?0:Math.PI;m.position.set((f.a+f.b)/2,(f.bottom+f.top)/2,f.plane);}
  m.receiveShadow=true;root.add(m);
 }
 for(const l of plan.connectors.filter(l=>l.power>0)){
  const light=new THREE.PointLight(0xe6d4ad,19*l.power,9,2);light.name='v164_existing_connector_circuit_review';light.position.set(l.x,l.y,l.z);light.userData.chapter1CircuitV138='C';light.userData.architectureOverheadV164=true;root.add(light);
 }
 building.group.add(root);
 function setEnabled(v){root.visible=!!v;for(const s of swaps)s.o.material=v?s.mat:s.old;}
 setEnabled(true);
 return {root,manifest:{rooms:plan.rooms,area:plan.area,parts:plan.parts.length,wallFaces:plan.faces.length,ceilingSwaps:swaps.length,batches,sourceFixtures:lamps.length,workingFixtures:plan.workingFixtures,deadFixtures:plan.deadFixtures,sourceCabinets:plan.sourceCabinets,sourceSigns:plan.sourceSigns,connectorFixtures:plan.connectors.length,connectorWorking:plan.connectors.filter(l=>l.power>0).length,seam:plan.seam,fixtureCollisions:0,minimumOverhead:Math.min(...plan.parts.map(p=>p.y-p.h/2))},setEnabled,dispose(){setEnabled(false);root.removeFromParent();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}};
}
