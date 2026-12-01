import * as THREE from '../vendor/three/build/three.module.js';
import {exteriorPlanV165,validateExteriorV165} from './architecture-exterior-v165.mjs';
/** Real instanced scene geometry, shared by film, game and Builder. */
export function mountExteriorV165(building,stage,source){
 const plan=exteriorPlanV165(source,{stage:!!stage}),errors=validateExteriorV165(plan,source);
 if(errors.length)throw Error(errors.join('; '));
 const front=new THREE.Group(),sides=new THREE.Group(),site=new THREE.Group();
 front.name='V165 rebuilt public facade';sides.name='V165 articulated service envelope';site.name='V165 parking civil works';
 const geometry=new THREE.BoxGeometry(1,1,1),textures=[],materials=[];
 function material(color,opts={}){const m=new THREE.MeshStandardMaterial({color,roughness:.85,...opts});materials.push(m);return m;}
 function masonry(color,brick=false){
  const m=material(color);
  m.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 vExt165;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     vec4 extP=vec4(transformed,1.0);
     #ifdef USE_INSTANCING
     extP=instanceMatrix*extP;
     #endif
     vExt165=(modelMatrix*extP).xyz;`);
   s.fragmentShader='varying vec3 vExt165;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
     vec3 p=vExt165;float u=p.x+p.z;
     float grain=fract(sin(dot(floor(p*83.0),vec3(12.9898,78.233,34.91)))*43758.5453);
     diffuseColor.rgb*=.86+.22*grain;
     ${brick?`
       float row=floor(p.y/.086);vec2 q=vec2(u/.225+mod(row,2.0)*.5,p.y/.086);
       vec2 edge=min(fract(q),1.0-fract(q));
       float mortar=1.0-smoothstep(.015,.038,min(edge.x,edge.y));
       float tile=fract(sin(dot(floor(q),vec2(127.1,311.7)))*43758.5453);
       diffuseColor.rgb*=.78+.35*tile;
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.145,.115),mortar*.88);
     `:`
       float line=1.0-smoothstep(.002,.010,min(abs(fract(u/3.4)-.5),abs(fract(p.y/1.8)-.5)));
       diffuseColor.rgb*=1.0-.20*line;
     `}
     float runoff=pow(.5+.5*sin(u*1.71+sin(u*.13)*2.0),14.0);
     diffuseColor.rgb*=1.0-.16*runoff*(.65+.35*sin(p.y*.4));
   `);
  };m.customProgramCacheKey=()=>brick?'v165_world_brick':'v165_world_stucco';return m;
 }
 const mats={brick:masonry(0x806050,true),stucco:masonry(0xb1a48e),stone:masonry(0x98968a),green:material(0x46564e,{metalness:.17}),trim:material(0x5b5c50,{metalness:.35}),metal:material(0x343c3e,{metalness:.44,roughness:.62}),dark:material(0x1d2322),lens:material(0xb9a37d,{emissive:0xd0a76e,emissiveIntensity:.65}),deadLens:material(0x625b4d),soil:material(0x3d3830)};
 function batch(parent,parts){
  for(const [key,mat] of Object.entries(mats)){
   const list=parts.filter(p=>p.mat===key);if(!list.length)continue;
   const mesh=new THREE.InstancedMesh(geometry,mat,list.length),matrix=new THREE.Matrix4();
   mesh.name='V165 '+parent.name+' '+key;mesh.userData.exteriorV165=true;mesh.userData.partIds=list.map(p=>p.id);
   for(const [i,b] of list.entries()){matrix.makeScale(b.w,b.h,b.d);matrix.setPosition(b.x,b.y,b.z);mesh.setMatrixAt(i,matrix);}
   mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();mesh.receiveShadow=true;parent.add(mesh);
  }
 }
 batch(front,plan.front);batch(sides,plan.sides);batch(site,plan.site);
 const retired=[],lot=stage?.world.children.find(o=>o.isMesh&&o.geometry?.parameters?.width===115&&o.geometry.parameters.depth===88);
 const oldLot=lot?.material;let wet=null,sign=null;
 if(stage){
  const cv=document.createElement('canvas');cv.width=1024;cv.height=128;const c=cv.getContext('2d');
  c.fillStyle='#34463e';c.fillRect(0,0,1024,128);c.strokeStyle='#9b8d71';c.lineWidth=6;c.strokeRect(8,8,1008,112);c.font='bold 54px Arial';c.textAlign='center';c.fillStyle='#e0d4b5';c.fillText('CONTRACTOR ENTRANCE',512,83);
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;textures.push(tx);
  sign=new THREE.Mesh(new THREE.PlaneGeometry(4.15,.43),material(0xffffff,{map:tx,roughness:.78}));sign.name='V165 contractor wayfinding';sign.position.set(12,3.705,plan.frontZ+.312);front.add(sign);
  if(oldLot){
   wet=oldLot.clone();materials.push(wet);wet.roughness=.40;wet.metalness=.10;
   wet.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 vLot165;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLot165=(modelMatrix*vec4(transformed,1.0)).xyz;');
    s.fragmentShader='varying vec3 vLot165;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
     float wetPatch165=sin(vLot165.x*.81+sin(vLot165.z*.43)*2.1)*sin(vLot165.z*.61);
     roughnessFactor=mix(roughnessFactor,max(.09,roughnessFactor*.38),smoothstep(.35,.83,wetPatch165));`);
   };wet.customProgramCacheKey=()=>'v165_wet_asphalt';
  }
  for(const [x,intensity] of [[-32,12],[28,10]]){
   const light=new THREE.PointLight(0xe0b78c,intensity,8,2);light.name='V165 surviving exterior wall pack';light.position.set(x,5.65,-20.8);front.add(light);
  }
  stage.world.add(front,site);
 }else building.group.add(front);
 building.group.add(sides);
 function setEnabled(v){front.visible=sides.visible=site.visible=!!v;if(wet)lot.material=v?wet:oldLot;for(const r of retired)r.o.visible=v?false:r.visible;}
 function retireLegacyPiers(root){for(const o of root.children)if(o.name.startsWith('v164_exterior_front_pier_'))retired.push({o,visible:o.visible});setEnabled(true);}
 setEnabled(true);
 return {setEnabled,retireLegacyPiers,manifest:{version:165,frontParts:plan.front.length,sideParts:plan.sides.length,siteParts:plan.site.length,materialBatches:[front,sides,site].reduce((n,g)=>n+g.children.filter(o=>o.isInstancedMesh).length,0),siteIslands:plan.site.length/3,sourceFaces:source.faces.length,contractorDoorPreserved:true,publicEntranceBoarded:true,parkingStalls:source.paint.stalls,wetAsphalt:!!wet,localGeometry:true},dispose(){setEnabled(false);for(const g of [front,sides,site]){g.removeFromParent();g.traverse(o=>{if(o.isInstancedMesh)o.dispose();});}geometry.dispose();sign?.geometry.dispose();materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}};
}
