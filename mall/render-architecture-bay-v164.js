import * as THREE from '../vendor/three/build/three.module.js';
import {architectureGalleriesV164,validateArchitectureGalleriesV164} from './architecture-galleries-v164.mjs';
// Prototype uses the actual shared scene. No external resources, independent
// fake room, private Builder layout, collision edits or production opt-in.
export function mountArchitectureBayV164(building){
 const shell=building.shells.find(s=>s.level==='G');
 const plan=architectureGalleriesV164(shell),parts=plan.parts,errors=validateArchitectureGalleriesV164(plan,shell);
 if(errors.length)throw Error(errors.join('; '));
 const root=new THREE.Group();root.name='V164 review-only full original galleries';
 const ceiling=building.ceilings.children.find(o=>o.userData.roomCeiling==='west_gallery');
 if(!ceiling?.material?.map)throw Error('Missing source gallery ceiling material');
 const col=building.group.getObjectByName('v118_west_inner_01_shaft');
 if(!col?.material)throw Error('Missing source column surface');
 const make=(color,options={})=>new THREE.MeshStandardMaterial({color,roughness:.88,...options});
 const mats={
  beam:make(0xb8a78d,{map:ceiling.material.map}),cream:make(0xd1bda0,{map:ceiling.material.map}),
  stone:make(0x8f7567,{map:col.material.map}),bronze:make(0x776244,{metalness:.55,roughness:.69}),
  tile:make(0xd4cbbc,{map:ceiling.material.map}),tileStain:make(0x9f9076,{map:ceiling.material.map}),
  grid:make(0x7d7869,{metalness:.25}),lens:make(0xd9d3ba,{emissive:0xe9dcb5,emissiveIntensity:.75}),
  darkLens:make(0x777970)
 };
 const geo=new THREE.BoxGeometry(1,1,1),matrix=new THREE.Matrix4(),groups=new Map();
 for(const p of parts){const key=p.kind+'_'+p.mat;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p);}
 for(const items of groups.values()){
  const key=items[0].mat,mesh=new THREE.InstancedMesh(geo,mats[key],items.length);mesh.name='v164_'+key;
  if(items[0].kind==='overhead')mesh.userData.architectureOverheadV164=true;
  for(const [i,p] of items.entries())mesh.setMatrixAt(i,matrix.makeScale(p.w,p.h,p.d).setPosition(p.x,p.y,p.z));
  mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingBox();mesh.receiveShadow=true;root.add(mesh);
 }
 for(const p of plan.lights){
  const l=new THREE.PointLight(0xe8d8ae,42,17,2);l.position.set(p.x,p.y,p.z);l.userData.chapter1CircuitV138=p.room==='west_gallery'?'B':'C';l.userData.architectureOverheadV164=true;root.add(l);
 }
 // World-space wall material at the original masonry boundary, not
 // decorative boxes blocking walkways. Geometry is a 3mm finish face.
 const wallGeometries=[],wallMaterials=[];
 const wallTexture=col.material.map;
 const wm=new THREE.MeshStandardMaterial({color:0xc3b6a0,map:wallTexture,roughness:.88,side:THREE.FrontSide});
 wm.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 vMallWall;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMallWall=(modelMatrix*vec4(transformed,1.0)).xyz;');
  shader.fragmentShader='varying vec3 vMallWall;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float y=vMallWall.y;
   float u=abs(vMallWall.x)>28.9?vMallWall.z:vMallWall.x;
   vec3 tint=vec3(1.05,.98,.86);
   if(y<.18)tint=vec3(.44,.40,.32);
   else if(y<1.08){
    tint=vec3(.68,.57,.48);
    vec2 joint=vec2(fract(u/.48+floor(y/.24)*.5),fract(y/.24));
    if(joint.x<.018||joint.y<.027)tint*=.67;
   }else if(y<1.15)tint=vec3(.51,.43,.29);
   else if(y<1.19)tint=vec3(.81,.69,.48);
   else if(fract(u/1.2)<.008)tint*=.84;
   diffuseColor.rgb*=tint;
  `);
 };
 wm.customProgramCacheKey=()=> 'pinewood-v164-layered-wall';
 wallMaterials.push(wm);
 for(const p of plan.faces){
  const g=new THREE.PlaneGeometry(p.hi-p.lo,p.top-p.bottom);wallGeometries.push(g);
  const m=new THREE.Mesh(g,wm);m.name='v164_face_'+p.id;
  if(p.axis==='x'){m.rotation.y=p.direction*Math.PI/2;m.position.set(p.plane,(p.bottom+p.top)/2,(p.lo+p.hi)/2);}
  else{m.rotation.y=p.direction>0?0:Math.PI;m.position.set((p.lo+p.hi)/2,(p.bottom+p.top)/2,p.plane);}
  m.receiveShadow=true;root.add(m);
 }
 // Apply an original metre-based terrazzo inlay to actual floor material,
 // not a coplanar overlay. Existing texture, wear and slab geometry survive.
 const floorSwaps=[];
 const G=building.geometryGroups.G;
 G.traverse(o=>{
  if(!o.isMesh||!o.userData.walkableFloor)return;
  const original=o.material,mat=original.clone();
  mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 vBayWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBayWorld=(modelMatrix*vec4(transformed,1.0)).xyz;');
   shader.fragmentShader='varying vec3 vBayWorld;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec2 p=vBayWorld.xz;
    if(vBayWorld.y>-.012 && vBayWorld.y<.03 && abs(p.x)>11.0 && abs(p.x)<29.0 && p.y>(p.x<0.0?-111.0:-110.0) && p.y<-43.0){
     float q=abs(p.x);float border=min(min(q-11.0,29.0-q),min(p.y-(p.x<0.0?-111.0:-110.0),-43.0-p.y));
     vec3 tint=vec3(1.12,1.05,.92);
     if(border<.38)tint=vec3(.54,.43,.34);
     else if(border<.48)tint=vec3(.82,.71,.47);
     else if(abs(q-26.0)<.16||abs(q-15.0)<.16)tint=vec3(.48,.70,.63);
     else if(abs(q-26.38)<.09||abs(q-14.62)<.09)tint=vec3(.76,.53,.45);
     vec2 seam=abs(fract(p/.90)-.5);
     if(max(seam.x,seam.y)>.492)tint*=.75;
     diffuseColor.rgb*=tint;
    }
    if(vBayWorld.y>-.012 && vBayWorld.y<.03 && abs(p.x)<10.7 && p.y>-83.0 && p.y<-59.0){
     float r=length(p-vec2(0.0,-71.0));
     if(r>5.57 && r<6.03)diffuseColor.rgb*=vec3(.54,.72,.63);
     else if(r>=6.03 && r<6.14)diffuseColor.rgb*=vec3(.74,.51,.40);
     else if(r>=6.14 && r<6.44)diffuseColor.rgb*=vec3(1.26,1.13,.92);
     else if(r>=6.44 && r<6.60)diffuseColor.rgb*=vec3(.55,.43,.33);
    }
    // Contractor vestibule: a source-floor finish, no threshold height change.
    if(vBayWorld.y>-.012&&vBayWorld.y<.03&&p.x>9.0&&p.x<16.0&&p.y>-43.0&&p.y<-22.5){
     vec2 cell=abs(fract(p/.60)-.5);
     vec3 tint=vec3(.87,.92,.86);
     if(max(cell.x,cell.y)>.484)tint*=.70;
     if(p.x>11.05&&p.x<13.65&&p.y>-36.5&&p.y<-25.4&&min(p.x-11.05,13.65-p.x)<.16)tint*=.70;
     diffuseColor.rgb*=tint;
    }
    // Stage 7 modest edge finish, never a replacement floor slab.
    if(vBayWorld.y>-.012&&vBayWorld.y<.03){
     ${[[-11,11,-118,-112],[11,29,-118,-110],[29,46,-115,-101],[47,56,-115,-101],[65,85,-108,-97],[65,85,-97,-87],[65,85,-87,-75],[65,86,-48,-34]].map(([x1,x2,z1,z2],i)=>`if(p.x>${x1.toFixed(1)}&&p.x<${x2.toFixed(1)}&&p.y>${z1.toFixed(1)}&&p.y<${z2.toFixed(1)}){float edge=min(min(p.x-(${x1.toFixed(1)}),(${x2.toFixed(1)})-p.x),min(p.y-(${z1.toFixed(1)}),${z2.toFixed(1)}-p.y));if(edge<.24)diffuseColor.rgb*=vec3(.68,.73,.65);else if(edge<.31)diffuseColor.rgb*=.85;else diffuseColor.rgb*=${i<3?'vec3(1.02,.97,.89)':'vec3(.94,1.03,.99)'};}`).join('\n')}
    }
    // Stage 6 movement joint and corridor edge inlays on the SAME original slabs.
    if(vBayWorld.y>-.012&&vBayWorld.y<.03&&p.x>29.0&&p.x<56.0&&p.y>-101.0&&p.y<-97.0){
     vec3 tint=p.x<47.0?vec3(1.04,.96,.83):vec3(.85,1.05,1.01);
     if(abs(p.x-47.0)<.065)tint=vec3(.34,.40,.38);
     else if(abs(p.x-47.0)<.115)tint=vec3(.79,.83,.77);
     else if(min(p.y+101.0,-97.0-p.y)<.26)tint*=.70;
     diffuseColor.rgb*=tint;
    }
    if(vBayWorld.y>-.012&&vBayWorld.y<.03&&p.x>56.0&&p.x<65.0&&p.y>-105.0&&p.y<-34.0){
     float edge=min(p.x-56.0,65.0-p.x);
     if(edge<.33)diffuseColor.rgb*=vec3(.60,.78,.72);
     else if(edge<.43)diffuseColor.rgb*=vec3(.88,.98,.93);
     else diffuseColor.rgb*=vec3(.96,1.03,1.00);
    }
    ${shell.storefronts.map(f=>{const mid=(f.doorStart+f.doorEnd)/2;return `if(vBayWorld.y>-.012&&vBayWorld.y<.03&&abs(p.y-(${mid.toFixed(4)}))<${(f.entryWidth/2).toFixed(4)}&&((p.x-(${f.at.toFixed(4)}))*${(-f.facing).toFixed(1)})>0.0&&((p.x-(${f.at.toFixed(4)}))*${(-f.facing).toFixed(1)})<1.18){float t=(p.x-(${f.at.toFixed(4)}))*${(-f.facing).toFixed(1)};diffuseColor.rgb*=t<.075||t>1.10?vec3(.66,.59,.46):vec3(1.08,1.03,.92);}`;}).join('\n')}
    `);
  };
  mat.customProgramCacheKey=()=> 'pinewood-v164-world-terrazzo-threshold';
  floorSwaps.push({o,original,mat});
 });
 if(!floorSwaps.length)throw Error('No original structural floor surfaces found');
 building.group.add(root);
 let enabled=false;
 function setEnabled(value){enabled=!!value;root.visible=enabled;for(const s of floorSwaps)s.o.material=enabled?s.mat:s.original;}
 setEnabled(true);
 return {root,parts,manifest:{parts:parts.length,batches:groups.size,lights:plan.lights.length,sections:plan.sections,area:plan.area,wallFaces:plan.faces.length,columnCladding:parts.filter(p=>p.kind==='column').length,sourceFloorMeshes:floorSwaps.length,minimumOverhead:Math.min(...parts.filter(p=>p.kind==='overhead').map(p=>p.y-p.h/2))},
  setEnabled,get enabled(){return enabled},dispose(){setEnabled(false);root.removeFromParent();geo.dispose();wallGeometries.forEach(g=>g.dispose());wallMaterials.forEach(m=>m.dispose());Object.values(mats).forEach(m=>m.dispose());floorSwaps.forEach(s=>s.mat.dispose());}};
}
