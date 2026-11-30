import * as THREE from '../vendor/three/build/three.module.js';
import {architectureServiceV164,validateServiceV164,SERVICE_PROFILES_V164} from './architecture-service-v164.mjs';
export function mountArchitectureServiceV164(building,{editorObjects=null}={}){
 const shell=building.shells.find(s=>s.level==='G'),keepouts=[];
 building.group.updateMatrixWorld(true);
 // Actual published fitted object bounds, including author overrides.
 // Keep source high fixtures and wall signs clear; no private draft data.
 const sources=new Set(editorObjects?[...editorObjects.values()]:[...building.authored.baseline.values(),...[...building.authored.objects.values()].map(v=>v.object)]);
 building.group.traverse(o=>{if(/^(cc0_|furnished_|v127_staff_sign_|v127_band_)/.test(o.name))sources.add(o);});
 for(const o of sources){if(!o.visible)continue;const b=new THREE.Box3().setFromObject(o);if(!b.isEmpty()&&b.max.y>3.0&&b.min.y<3.40)keepouts.push({x1:b.min.x-.12,x2:b.max.x+.12,z1:b.min.z-.12,z2:b.max.z+.12,y1:b.min.y,y2:b.max.y});}
 const plan=architectureServiceV164(shell,keepouts),errors=validateServiceV164(plan,shell,keepouts);
 if(errors.length)throw Error(errors.join('; '));
 const root=new THREE.Group();root.name='V164 review-only eight staff/service interiors';
 const geo=new THREE.BoxGeometry(1,1,1),geometries=[geo],materials=[],swaps=[];
 const src=building.ceilings.getObjectByName('ceiling_annex_threshold_ceiling_0'),wall=building.group.getObjectByName('v118_west_inner_01_shaft');
 if(!src?.material?.map||!wall?.material?.map)throw Error('Original local finishes missing');
 const make=(color,opts={})=>{const m=new THREE.MeshStandardMaterial({color,roughness:.88,...opts});materials.push(m);return m;};
 const common={housing:make(0x777d75,{metalness:.34}),vent:make(0x929a8e,{metalness:.25}),slot:make(0x3d433e),lens:make(0xdfdac7,{emissive:0xe4d8ba,emissiveIntensity:.52}),deadLens:make(0x737970)};
 let batches=0;
 for(const [room,p] of Object.entries(SERVICE_PROFILES_V164)){
  const mats={...common,beam:make(p.beam,{map:src.material.map})};
  for(const [key,mat] of Object.entries(mats)){
   const items=plan.parts.filter(q=>q.room===room&&q.mat===key);if(!items.length)continue;
   const m=new THREE.InstancedMesh(geo,mat,items.length);m.name='v164_service_'+room+'_'+key;
   for(const [i,q] of items.entries())m.setMatrixAt(i,new THREE.Matrix4().makeScale(q.w,q.h,q.d).setPosition(q.x,q.y,q.z));
   m.instanceMatrix.needsUpdate=true;m.computeBoundingBox();m.receiveShadow=true;m.userData.architectureOverheadV164=true;root.add(m);batches++;
  }
 }
 const glsl=n=>Number(n).toFixed(5);
 function shader(mat,key,code){
  mat.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 vServiceWorld;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvServiceWorld=(modelMatrix*vec4(transformed,1.0)).xyz;');
   s.fragmentShader='varying vec3 vServiceWorld;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+code);
  };mat.customProgramCacheKey=()=>key;
 }
 for(const c of plan.ceilings){
  const o=building.ceilings.getObjectByName('ceiling_'+c.id),p=SERVICE_PROFILES_V164[c.room];
  if(!o?.material)throw Error('Missing source slab '+c.id);
  const m=o.material.clone();materials.push(m);m.color.setHex(p.ceiling);m.map=src.material.map;
  shader(m,'v164_service_ceiling_'+c.room,`
   if(abs(vServiceWorld.y-3.36)<.008){
    vec2 cell=vServiceWorld.xz/vec2(${p.grid.map(glsl).join(',')});
    vec2 seam=abs(fract(cell)-.5);
    float n=.92+.13*fract(sin(dot(floor(cell),vec2(127.1,311.7)))*43758.5453);
    diffuseColor.rgb*=n;
    if(max(seam.x,seam.y)>.486)diffuseColor.rgb*=.56;
   }`);
  swaps.push({o,old:o.material,mat:m});
 }
 const wallMats=new Map();
 for(const f of plan.faces){
  const p=SERVICE_PROFILES_V164[f.room],key=f.room+'_'+f.axis;
  let m=wallMats.get(key);
  if(!m){
   m=make(p.wall,{map:wall.material.map,side:THREE.FrontSide});wallMats.set(key,m);
   shader(m,'v164_service_wall_'+key,`
    float y=vServiceWorld.y;float u=${f.axis==='x'?'vServiceWorld.z':'vServiceWorld.x'};
    vec3 tint=vec3(1.0);
    if(y<.15)tint*=.44;
    else if(y<${p.kind==='washable'?'1.65':'1.10'}){
     tint*=vec3(${p.base.map(glsl).join(',')});
     vec2 j=vec2(fract(u/${p.kind==='washable'?'.30':'.60'}),fract(y/.30));
     if(j.x<.020||j.y<.025)tint*=.76;
    }else if(y<${p.kind==='washable'?'1.71':'1.16'})tint*=.58;
    else if(y>3.20)tint*=.86;
    diffuseColor.rgb*=tint;`);
  }
  const g=new THREE.PlaneGeometry(f.b-f.a,f.top-f.bottom);geometries.push(g);
  const uv=g.getAttribute('uv');for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(f.b-f.a)/2.4,uv.getY(i)*(f.top-f.bottom)/2.4);uv.needsUpdate=true;
  const mesh=new THREE.Mesh(g,m);mesh.name='v164_service_face_'+f.id;
  if(f.axis==='x'){mesh.rotation.y=f.dir*Math.PI/2;mesh.position.set(f.plane,(f.bottom+f.top)/2,(f.a+f.b)/2);}
  else{mesh.rotation.y=f.dir>0?0:Math.PI;mesh.position.set((f.a+f.b)/2,(f.bottom+f.top)/2,f.plane);}
  mesh.receiveShadow=true;root.add(mesh);
 }
 // Limited review-only output; actual production circuits are later work.
 for(const l of plan.lights){const o=new THREE.PointLight(0xdfd8bc,14,9,2);o.name='v164_service_attached_'+l.id;if(l.room==='security')o.userData.chapter1CircuitV138='C';o.position.set(l.x,l.y,l.z);o.userData.architectureOverheadV164=true;root.add(o);}
 building.group.add(root);
 function setEnabled(v){root.visible=!!v;for(const s of swaps)s.o.material=v?s.mat:s.old;}
 setEnabled(true);
 return {root,manifest:{rooms:plan.rooms,area:plan.area,ceilingArea:plan.ceilingArea,shaftArea:plan.shaftArea,parts:plan.parts.length,wallFaces:plan.faces.length,ceilingSwaps:swaps.length,batches,sourceCells:plan.sourceCells,sourceCabinets:plan.sourceCabinets,measuredKeepouts:keepouts.length,workingLights:plan.lights.length,fixtureCollisions:0,minimumOverhead:Math.min(...plan.parts.map(p=>p.y-p.h/2))},setEnabled,dispose(){setEnabled(false);root.removeFromParent();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}};
}
