import * as THREE from '../vendor/three/build/three.module.js';
import {architectureExteriorV164,validateExteriorV164} from './architecture-exterior-v164.mjs';
import {getCinematicFrontWallV90} from '../builder/room-wall-layout-v90.mjs';
import {mountExteriorV165} from './render-exterior-v165.js';
export function mountArchitectureExteriorV164(building,stage,{editorObjects=null}={}){
 const G=building.shells.find(s=>s.level==='G'),p=architectureExteriorV164(G),errors=validateExteriorV164(p,G);
 if(errors.length)throw Error(errors.join('; '));
 const source=stage?getCinematicFrontWallV90(stage):null,entry=stage?.serviceEntry;
 if(stage&&(source.segments.length!==5||entry.doorSpecs.width!==1.78||entry.doorSpecs.height!==2.27||entry.opening.wallZ!==-22.5))throw Error('Actual cinematic doorway changed');
 const front=new THREE.Group(),root=new THREE.Group();
 front.name='V164 actual opening elevation additions';root.name='V164 coordinated exterior and vestibule';
 const wall=building.group.getObjectByName('v118_west_inner_01_shaft')?.material?.map,plaster=building.ceilings.getObjectByName('ceiling_annex_threshold_ceiling_0')?.material?.map;
 if(!wall||!plaster)throw Error('Original local finishes missing');
 const materials=[],geometries=[],swaps=[],sized=[];
 const make=(color,opts={})=>{const m=new THREE.MeshStandardMaterial({color,roughness:.88,...opts});materials.push(m);return m;};
 const mats={original:make(0xa5a38f,{map:wall}),base:make(0x64665b,{map:wall}),coping:make(0x6c7771,{metalness:.38}),interior:make(0x838a7b,{map:plaster}),annex:make(0x8caaa0,{map:wall})};
 function add(parent,b){
  const w=b.x2-b.x1,h=b.top-b.bottom,d=b.z2-b.z1,g=new THREE.BoxGeometry(w,h,d),uv=g.getAttribute('uv');
  for(let i=0;i<uv.count;i++){const f=Math.floor(i/4);uv.setXY(i,uv.getX(i)*(f<2?d:w)/2.4,uv.getY(i)*(f===2||f===3?d:h)/2.4);}uv.needsUpdate=true;geometries.push(g);
  const o=new THREE.Mesh(g,mats[b.mat]);o.name='v164_exterior_'+b.id;o.position.set((b.x1+b.x2)/2,(b.bottom+b.top)/2,(b.z1+b.z2)/2);o.receiveShadow=true;parent.add(o);return o;
 }
 if(stage)for(const b of p.front)add(front,b);
 for(const b of p.envelope)add(root,b).userData.architectureOverheadV164=true;
 for(const b of p.headers){
  const o=building.geometryGroups.G.getObjectByName(b.sourceWallId);
  if(!o?.isMesh)throw Error('Missing physical exterior header '+b.sourceWallId);
  swaps.push({o,old:o.material,mat:mats[b.mat]});
 }
 // Reuse the actual local asphalt material, scaled to its original
 // world-metre UV density. Keep the original front lot geometry intact.
 if(stage){
 const lot=stage.world.children.find(o=>o.isMesh&&Math.abs(o.geometry?.parameters?.width-115)<.001&&Math.abs(o.geometry?.parameters?.depth-88)<.001);
 if(!lot?.material?.map)throw Error('Missing actual local parking asphalt');
 const apronMat=lot.material.clone();materials.push(apronMat);apronMat.roughness=.72;
 for(const a of p.aprons){
  const g=new THREE.PlaneGeometry(a.x2-a.x1,a.z2-a.z1),uv=g.getAttribute('uv');
  for(let i=0;i<uv.count;i++)uv.setXY(i,(a.x1+uv.getX(i)*(a.x2-a.x1))/115,(-a.z2+uv.getY(i)*(a.z2-a.z1))/88);
  uv.needsUpdate=true;geometries.push(g);const m=new THREE.Mesh(g,apronMat);
  m.name='v164_perimeter_'+a.id;m.rotation.x=-Math.PI/2;m.position.set((a.x1+a.x2)/2,a.y,(a.z1+a.z2)/2);m.receiveShadow=true;root.add(m);
 }
 // Exact cinematic named geometry and five original source wall meshes.
 // Resize only two non-entry outer blocks and existing wing/coping pieces.
 const actual=stage.world.children.filter(o=>o.isMesh&&o.material===entry.leftInfill.material&&Math.abs(o.position.z+22.5)<.001&&Math.abs(o.geometry?.parameters?.depth-.9)<.001&&o.geometry.parameters.height>7);
 const left=actual.find(o=>Math.abs(o.position.x+17)<.001),right=actual.find(o=>Math.abs(o.position.x-31)<.001);
 const facade=stage.world.getObjectByName('V65 shuttered Pinewood Mall exterior');
 if(!left||!right||!facade)throw Error('Missing exact cinematic source wall or facade');
 function resizeX(o,x1,x2){
  if(!o?.geometry?.parameters?.width)throw Error('Original frontage mesh missing');
  const w=o.geometry.parameters.width;
  sized.push({o,x:o.position.x,scale:o.scale.x,nextX:(x1+x2)/2,nextScale:o.scale.x*(x2-x1)/w});
 }
 resizeX(left,-47,10.5);resizeX(right,14,47);
 resizeX(facade.getObjectByName('west raised wing'),-47,-26);
 resizeX(facade.getObjectByName('east raised wing'),5,47);
 resizeX(facade.getObjectByName('west parapet coping'),-47.23,-26);
 resizeX(facade.getObjectByName('east parapet coping'),5,47.23);
 const cornice=stage.world.children.find(o=>o.isMesh&&Math.abs(o.position.y-8.55)<.001&&Math.abs(o.position.z+22.7)<.001&&Math.abs(o.geometry?.parameters?.width-93.5)<.001);
 resizeX(cornice,-47,47);
 // Metre-based render-only masonry relief: applies to original solid mesh
 // material without placing extra coplanar geometry over the door/keypad.
 const facadeMat=entry.leftInfill.material.clone();materials.push(facadeMat);
 facadeMat.normalScale.multiplyScalar(.4);
 facadeMat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 vExtWorld;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vExtWorld=(modelMatrix*vec4(transformed,1.0)).xyz;
   vec3 extNormal165=abs(normal);
   vec2 extUV165=(extNormal165.y>.5?vExtWorld.xz:(extNormal165.x>.5?vExtWorld.zy:vExtWorld.xy))/2.4;
   #ifdef USE_MAP
   vMapUv=extUV165;
   #endif
   #ifdef USE_NORMALMAP
   vNormalMapUv=extUV165;
   #endif
   #ifdef USE_ROUGHNESSMAP
   vRoughnessMapUv=extUV165;
   #endif
  `);
  s.fragmentShader='varying vec3 vExtWorld;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec3 extBase165=diffuseColor.rgb;
   #include <map_fragment>
   diffuseColor.rgb=mix(extBase165,diffuseColor.rgb,.48);
   if(vExtWorld.z>-22.25){float y=vExtWorld.y;float x=vExtWorld.x;vec3 t=vec3(1.13,1.07,.91);
    if(y<.45)t*=.64;else if(y<1.05)t*=.84;
    else if(y>7.55)t*=.85;
    if(abs(x-12.0)>4.8&&abs(x+10.5)>5.6){if(abs(fract(x/3.6)-.5)>.489)t*=.68;if(abs(fract(y/1.8)-.5)>.489)t*=.77;}
    diffuseColor.rgb*=t;}
  `);
 };facadeMat.customProgramCacheKey=()=> 'v165_cinematic_front_world_masonry';
 for(const o of stage.world.children.filter(o=>o.isMesh&&o.material===entry.leftInfill.material&&Math.abs(o.position.z+22.5)<.001&&Math.abs(o.geometry?.parameters?.depth-.9)<.001))swaps.push({o,old:o.material,mat:facadeMat});
 // Refinish only the three measured upper masonry masses; preserve signage,
 // glazing, coping and the original material when comparison is disabled.
 for(const name of ['west raised wing','east raised wing','central raised entry tower']){
  const o=facade.getObjectByName(name);if(!o?.isMesh)throw Error('Missing upper exterior masonry '+name);
  swaps.push({o,old:o.material,mat:facadeMat});
 }
 }
 // Actual exterior faces only. Keep source employee door/gate apertures.
 const extMats=new Map();
 for(const f of p.faces){
  const key=(f.annex?'annex':'original')+'_'+f.axis;
  let m=extMats.get(key);
  if(!m){m=make(f.annex?0x8caaa0:0xaaa38e,{map:wall,side:THREE.FrontSide});extMats.set(key,m);
   m.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 vOuter;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOuter=(modelMatrix*vec4(transformed,1.0)).xyz;');
    s.fragmentShader='varying vec3 vOuter;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      float u=${f.axis==='x'?'vOuter.z':'vOuter.x'};float y=vOuter.y;
      if(y<.55)diffuseColor.rgb*=.62;
      else if(y<1.25)diffuseColor.rgb*=.79;
      if(abs(fract(u/${f.annex?'4.2':'3.6'})-.5)>.489)diffuseColor.rgb*=.67;
      if(abs(fract(y/1.8)-.5)>.489)diffuseColor.rgb*=.77;
    `);
   };m.customProgramCacheKey=()=> 'v164_outer_'+key;
  }
  const w=f.end-f.start,h=f.top-f.bottom,g=new THREE.PlaneGeometry(w,h),uv=g.getAttribute('uv');
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/2.4,uv.getY(i)*h/2.4);uv.needsUpdate=true;geometries.push(g);
  const o=new THREE.Mesh(g,m);o.name='v164_exterior_face_'+f.id;
  if(f.axis==='x'){o.rotation.y=f.dir*Math.PI/2;o.position.set(f.at,(f.top+f.bottom)/2,(f.start+f.end)/2);}
  else{o.rotation.y=f.dir>0?0:Math.PI;o.position.set((f.start+f.end)/2,(f.top+f.bottom)/2,f.at);}
  o.receiveShadow=true;root.add(o);
 }
 // Preserve the original approved vestibule lamp, published wall finish
 // and V117 signs; reject any shallow trim overlapping measured objects.
 building.group.updateMatrixWorld(true);const keepouts=[],editable=new Set(editorObjects?[...editorObjects.values()]:[]);
 building.group.traverse(o=>{if(!o.visible||(!editable.has(o)&&!/(fixture|lamp|v117_|published_builder_)/i.test(o.name))||o.isLight)return;const b=new THREE.Box3().setFromObject(o);if(!b.isEmpty()&&b.max.y>3.23&&b.min.y<3.40&&b.max.x>9&&b.min.x<16&&b.max.z>-43&&b.min.z<-22.5)keepouts.push(b);});
 let trims=0;
 for(const b of p.vestibule){
  const bounds=new THREE.Box3(new THREE.Vector3(b.x1,b.bottom,b.z1),new THREE.Vector3(b.x2,b.top,b.z2));
  if(keepouts.some(k=>k.intersectsBox(bounds)))continue;add(root,b).userData.architectureOverheadV164=true;trims++;
 }
 const ceiling=building.ceilings.getObjectByName('ceiling_'+p.ceiling.id);
 if(!ceiling?.material)throw Error('Original vestibule ceiling missing');
 const cm=ceiling.material.clone();materials.push(cm);cm.map=plaster;
 cm.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 vVest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvVest=(modelMatrix*vec4(transformed,1.0)).xyz;');
  s.fragmentShader='varying vec3 vVest;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   if(abs(vVest.y-3.36)<.008){vec2 q=abs(fract(vVest.xz/vec2(.60,1.2))-.5);if(max(q.x,q.y)>.485)diffuseColor.rgb*=.67;}
  `);
 };cm.customProgramCacheKey=()=> 'v164_vestibule_source_ceiling';
 swaps.push({o:ceiling,old:ceiling.material,mat:cm});
 building.group.add(root);if(stage)stage.world.add(front);
 let upgrade=null;
 function setEnabled(v){upgrade?.setEnabled(v);root.visible=front.visible=!!v;for(const s of swaps)s.o.material=v?s.mat:s.old;for(const s of sized){s.o.position.x=v?s.nextX:s.x;s.o.scale.x=v?s.nextScale:s.scale;}}
 setEnabled(true);
 try{upgrade=mountExteriorV165(building,stage,p);upgrade.retireLegacyPiers(front);}catch(e){upgrade?.dispose();setEnabled(false);root.removeFromParent();front.removeFromParent();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());throw e;}
 return {root,front,manifest:{upgrade:upgrade.manifest,frontParts:stage?p.front.length:0,envelopeParts:p.envelope.length,weatherHeaders:p.headers.length,perimeterAprons:stage?p.aprons.length:0,sideFaces:p.faces.length,vestibuleTrims:trims,measuredKeepouts:keepouts.length,sourceWallSegments:stage?5:0,sourceMeshesResized:sized.length,doorWidth:p.opening.width,doorHeight:p.opening.height,doorZ:-22.5,roofY:p.roofY,towerTop:p.towerTop,parkingStalls:p.paint.stalls,handoff:p.handoff,originalKeypadPreserved:true,originalCarPreserved:true,originalOpeningRoutePreserved:true},setEnabled,dispose(){setEnabled(false);upgrade.dispose();root.removeFromParent();front.removeFromParent();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}};
}
