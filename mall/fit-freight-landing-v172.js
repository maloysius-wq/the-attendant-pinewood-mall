/** Keep shaft physically blocked unless the original source floor spans it. */
import {FREIGHT_V172,freightShaftOpeningV172} from './freight-shaft-v172.mjs';
/** Retain licensed meshes, UVs and surface detail; recolor only cab interior.
 * Original source materials may be shared with other industrial props. */
export function mountFreightFinishV187(cab,THREE){
 const processed=new WeakSet(),cache=new Map();
 const palette={floor:{color:0x817b70,roughness:.94,metalness:.12},ceiling:{color:0x88867b,roughness:.83,metalness:.20},wall:{color:0x777b73,roughness:.81,metalness:.32}};
 function material(src,role){
  if(!src?.isMaterial)return src;
  const id=src.uuid+':'+role;if(cache.has(id))return cache.get(id);
  const mat=src.clone(),p=palette[role];mat.color?.setHex(p.color);mat.vertexColors=false;
  if('roughness'in mat)mat.roughness=p.roughness;if('metalness'in mat)mat.metalness=p.metalness;
  if(mat.emissive)mat.emissive.setHex(0);if('emissiveIntensity'in mat)mat.emissiveIntensity=0;
  const prior=src.onBeforeCompile,oldKey=src.customProgramCacheKey.call(src);
  mat.onBeforeCompile=function(shader,renderer){
   prior.call(this,shader,renderer);
   shader.vertexShader='varying vec3 vCabWeather187;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vCabWeather187=(modelMatrix*vec4(transformed,1.)).xyz;`);
   shader.fragmentShader='varying vec3 vCabWeather187;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 q187=vCabWeather187;
   float y187=max(0.,q187.y);
   float coarse187=sin(q187.x*9.7+sin(q187.z*6.3)*2.1)*sin(q187.z*7.9+q187.y*4.1);
   float grain187=fract(sin(dot(floor(q187*110.),vec3(12.9898,78.233,37.719)))*43758.5453);
   float drip187=pow(.5+.5*sin((q187.x+q187.z)*23.0+sin(q187.y*1.9)),12.);
   float stain187=clamp(.15+.29*smoothstep(.1,.85,coarse187)+.15*drip187+.25*exp(-y187*2.2)+.10*grain187,0.,.8);
   float lum187=dot(diffuseColor.rgb,vec3(.299,.587,.114));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(lum187)*vec3(1.02,1.,.94),.87);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.42,.36,.28),stain187);
   `);
  };
  mat.customProgramCacheKey=()=>oldKey+'|v187_freight_'+role;mat.userData={...mat.userData,freightFinishV187:role};mat.needsUpdate=true;cache.set(id,mat);return mat;
 }
 function refresh(){
  const pieces=[];
  for(const wrapper of cab.children){
   const key=wrapper.userData.elevatorPieceV170,role=key==='elevatorWall'?'wall':key==='elevatorFloor'?(wrapper.position.y<.2?'floor':'ceiling'):null;if(!role)continue;
   let meshes=0,finished=0;
   wrapper.traverse(o=>{if(!o.isMesh||!o.material)return;meshes++;if(!processed.has(o)){const old=o.material;o.material=Array.isArray(old)?old.map(m=>material(m,role)):material(old,role);processed.add(o);}if((Array.isArray(o.material)?o.material:[o.material]).every(m=>m.userData?.freightFinishV187===role))finished++;});
   pieces.push({role,meshes,finished});
  }
  return {pieces,materials:cache.size};
 }
 return {refresh};
}
export function fitFreightLandingV172(game,THREE,chapter=game.levelIndex+1){
 if(chapter!==1)return null;
 const e=game.world.interactables?.find(o=>o.userData?.type==='exit'&&o.userData?.cab)||game.exitObject,u=e?.userData;
 if(!e)return null; // pure migration fixtures may omit all exit machinery
 if(!u?.cab||!u.doorBlocker||typeof u.syncDoorCollision!=='function')throw Error('V172 actual freight cab or collision missing during chapter-one assembly');
 const shaft=game.world.colliders.find(c=>c.id==='freight-shaft');
 if(!shaft)throw Error('V172 missing real freight shaft collider');
 const hole=freightShaftOpeningV172(),original=u.syncDoorCollision;
 let verified=null,platform=null;
 const finish=mountFreightFinishV187(u.cab,THREE);if(u.cabLight?.color)u.cabLight.color.setHex(0xd7cbb0);
 const support=()=>{
  const floor=u.cab.children.find(o=>o.userData.elevatorPieceV170==='elevatorFloor'&&o.position.y<.2);
  if(floor&&floor!==verified){
   floor.updateWorldMatrix(true,true);
   const box=new THREE.Box3().setFromObject(floor),epsilon=.025;
   if(!box.isEmpty()&&[...box.min.toArray(),...box.max.toArray()].every(Number.isFinite)&&
    Math.abs(box.min.x-hole.x1)<=epsilon&&Math.abs(box.max.x-hole.x2)<=epsilon&&
    Math.abs(box.min.z-hole.z1)<=epsilon&&Math.abs(box.max.z-hole.z2)<=epsilon&&box.min.y>=-.05&&box.max.y<=.15){
    verified=floor;platform={min:box.min.toArray(),max:box.max.toArray()};
   }
  }
  return !!floor&&floor===verified;
 };
 u.syncDoorCollision=function(){
  const previous=!!u.doorBlocker.disabled,was=!!shaft.disabled;
  original.call(this);finish.refresh();const safe=support();shaft.disabled=safe;
  if(!safe)u.doorBlocker.disabled=false;
  if(was!==shaft.disabled||previous!==!!u.doorBlocker.disabled)game.world.navCache.clear();
 };
 u.syncDoorCollision();
 const portalState=()=>{
  e.updateWorldMatrix(true,true);const ray=new THREE.Raycaster(),hits=[];
  for(const y of [.45,1.35,2.1])for(const z of [-.65,0,.65]){
   ray.set(new THREE.Vector3(e.position.x-2,y,e.position.z+z),new THREE.Vector3(1,0,0));ray.near=0;ray.far=2.48;
   hits.push({y,z,hit:ray.intersectObject(e,true).filter(h=>{for(let o=h.object;o;o=o.parent){if(!o.visible)return false;if(o===e)break;}return true;}).map(h=>h.object.name||h.object.uuid)});
  }
  return {rays:hits,blockedRays:hits.filter(h=>h.hit.length).length,left:u.left?.position.z??null,right:u.right?.position.z??null,sideWalls:[-116,-110.8].map(z=>({z,standable:game.world.canStand?.(18.5,z)??null}))};
 };
 return {state:()=>({finish:finish.refresh(),portal:portalState(),origin:e.position.toArray(),opening:hole,platform,platformReady:support(),shaftBlocked:!shaft.disabled,doorBlocked:!u.doorBlocker.disabled,doorState:u.state,openFraction:u.doorOpenFraction??0,
  approachStandable:game.world.canStand?.(17,-113)??null,boardingStandable:game.world.canStand?.(FREIGHT_V172.x+1.3,FREIGHT_V172.z)??null})};
}
