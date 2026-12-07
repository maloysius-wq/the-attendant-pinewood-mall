import {FOUNTAIN_V213} from './collision-rules-v213.mjs';
import {loadingSlicerV194} from './responsive-loading-v194.mjs';
import {biasFloorMaterialV204} from './floor-depth-v204.mjs';
import {renderEntranceLobbyV180} from './render-entrance-lobby-v180.js';
import * as THREE from '../vendor/three/build/three.module.js';
import {GLTFLoader} from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {constructPhysicalShell,validatePhysicalShell} from './physical-shell-v67.mjs';
import {mountRetailRunsV174} from './render-retail-runs-v174.js';
import {renderStorefrontsV115} from './render-storefronts-v115.js';
import {renderSealedBaysV116} from './render-sealed-bays-v116.js';
import {renderVestibuleCheckpointV117} from './render-vestibule-checkpoint-v117.js';
import {renderGalleryColumnsV118} from './render-gallery-columns-v118.js';
import {renderFoodCourtV119} from './render-food-court-v119.js';
import {renderGalleryAmenitiesV120} from './render-gallery-amenities-v120.js';
import {renderAnchorRetailV121} from './render-anchor-retail-v121.js';
import {renderAnchorIdentityV122} from './render-anchor-identity-v122.js';
import {renderAnchorStockV123} from './render-anchor-stock-v123.js';
import {renderCassetteCastleV124} from './render-cassette-castle-v124.js';
import {renderVideoPlanetV125} from './render-video-planet-v125.js';
import {renderSunburstArcadeV126} from './render-sunburst-arcade-v126.js';
import {makeSunburstCarpetTextureV159} from './arcade-surface-art-v159.js';
import {renderAnnexAnchorV128} from './render-annex-anchor-v128.js';
import {renderFirebreakPlateV129} from './render-residual-firebreak-v129.js';
import {auditOriginalClosuresV129} from './residual-firebreak-plan-v129.mjs';
import {auditRearServiceClosureV131} from './rear-service-closure-v131.mjs';
import {FRONT_ORIGINAL_CLOSURE_V133} from './front-service-closure-v133.mjs';
import {WEST_REAR_SERVICE_V135} from './west-rear-service-closure-v135.mjs';
import {auditOriginalPerimeterV136} from './original-perimeter-envelope-v136.mjs';
import {renderStaffServiceV127} from './render-staff-service-v127.js';
import {renderAnnexCorridorV127B} from './render-annex-corridor-v127b.js';

function mappedBox(w,h,d,tileMetres=3){
 const g=new THREE.BoxGeometry(w,h,d),uv=g.getAttribute('uv');
 const sizes=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
 for(let side=0;side<6;side++){
  for(let j=0;j<4;j++){
   const i=side*4+j;
   uv.setXY(i,uv.getX(i)*Math.max(.12,sizes[side][0]/tileMetres),uv.getY(i)*Math.max(.12,sizes[side][1]/tileMetres));
  }
 }
 uv.needsUpdate=true;return g;
}
function addBox(group,name,x,y,z,w,h,d,material,tileMetres=3){
 const mesh=new THREE.Mesh(mappedBox(w,h,d,tileMetres),material);
 mesh.name=name;mesh.position.set(x,y,z);mesh.castShadow=false;mesh.receiveShadow=true;
 group.add(mesh);return mesh;
}
const material=(color,map,rough=null,opt={})=>new THREE.MeshStandardMaterial({
 color,roughness:opt.roughness??.93,metalness:opt.metalness??0,
 map,roughnessMap:rough||null,side:THREE.DoubleSide,transparent:!!opt.transparent,
 opacity:opt.opacity??1,depthWrite:!opt.transparent
});
function wallMesh(group,w,mats){
 const h=w.top-w.bottom,len=w.end-w.start;
 const x=w.axis==='x'?w.at:(w.start+w.end)/2,z=w.axis==='z'?w.at:(w.start+w.end)/2;
 const sx=w.axis==='x'?w.thickness:len,sz=w.axis==='z'?w.thickness:len;
 const m=w.role==='food-court-counter'?mats.shopKick:
    w.role==='food-court-shutter'?mats.shutter:
    w.role==='food-court-kick'?mats.shopKick:
    w.role==='food-court-pier'||w.role==='food-court-header'||w.role==='food-court-return'?mats.shopMasonry:
    w.role==='v180-entry-boarded'?mats.gate:
    w.role==='v180-entry-glass'?mats.checkpointGlass:
    w.role==='checkpoint-glass'?mats.checkpointGlass:
    w.role==='checkpoint-partition'||w.role==='checkpoint-header'?mats.checkpointMasonry:
    w.role==='staff-shutter'?mats.shutter:
    w.role==='staff-partition'?mats.closedMasonry:
    w.role==='staff-header'?mats.shutterHeader:
    w.role==='closed-bay-shutter'?mats.shutter:
    w.role==='closed-bay-header'?mats.shutterHeader:
    w.role==='closed-bay-partition'?mats.closedMasonry:
    w.role==='storefront-glass'?mats.shopGlass:
    w.role==='storefront-kick'?mats.shopKick:
    w.role==='storefront-pier'||w.role==='storefront-spandrel'?mats.shopMasonry:
    w.role==='gate'?mats.gate:w.role==='exterior'?mats.outer:w.role==='railing'?mats.rail:
    (w.at>=47&&w.bottom>=-.01)?mats.annexWall:mats.wall;
 const mesh=addBox(group,w.id,x,w.bottom+h/2,z,sx,h,sz,m);
 mesh.userData.architecturalCollider=true;mesh.userData.boundary=w;
 return mesh;
}
async function preloadTextures(paths){
 const loader=new THREE.TextureLoader(),entries=Object.entries(paths);
 const loaded=await Promise.all(entries.map(async([name,path])=>{
  if(!/^(assets|opening)\//.test(path))throw Error('nonlocal texture path '+path);
  const url=new URL('../'+path,import.meta.url);
  const texture=await loader.loadAsync(url.href);
  texture.colorSpace=name.toLowerCase().includes('rough')?THREE.NoColorSpace:THREE.SRGBColorSpace;
  texture.wrapS=THREE.RepeatWrapping;texture.wrapT=THREE.RepeatWrapping;
  texture.anisotropy=4;
  return [name,texture];
 }));
 return Object.fromEntries(loaded);
}
function renderFloor(group,p,mats,floorMaterials){
 const w=p.x2-p.x1,d=p.z2-p.z1;
 const material=p.id==='v126_original_sunburst_arcade_carpet'?mats.sunburstCarpet:p.material==='terrazzo'?mats.terrazzo:p.material==='carpet'?mats.carpet:p.material==='concrete'?mats.outer:mats.tiles;
 // Separate floor-only material: prevent coplanar contact faces winning or
 // losing unpredictably, without biasing walls or raising the structural floor.
 let floor=floorMaterials.get(material);if(!floor){floor=biasFloorMaterialV204(material.clone());floorMaterials.set(material,floor);}
 const mesh=addBox(group,'floor_'+p.id,(p.x1+p.x2)/2,p.y-.095,(p.z1+p.z2)/2,w,.19,d,floor);
 mesh.userData.walkableFloor=true;return mesh;
}
function buildStairs(group,s,mats){
 const g=new THREE.Group();g.name='physical_stair_'+s.id;group.add(g);
 for(let i=0;i<s.steps.length;i++){
  const t=s.steps[i];
  const bottom=s.bottomY,top=t.y;
  // Each tread's volume descends to basement/ground, forming a
  // true continuous climb. No overlapping fantasy ramp or teleporter.
  addBox(g,'stair_tread_'+i,t.x,(bottom+top)/2,t.z,t.w,top-bottom,t.depth,mats.stair);
 }
 // Railings follow the real 4.3 m or 5.4 m rise, not unrelated
 // full-height boxes obstructing the stair.
 const first=s.steps[0],last=s.steps.at(-1);
 for(const offset of[-s.width/2-.12,s.width/2+.12]){
  const length=last.z-first.z;
  const line=new THREE.Vector3(0,s.rise,length).normalize();
  const rail=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,Math.hypot(s.rise,length),8),mats.rail);
  rail.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),line);
  rail.position.set(s.at.x+offset,(s.bottomY+s.topY)/2+.86,(first.z+last.z)/2);
  rail.name='stair_hand_rail';g.add(rail);
 }
 return g;
}
function placeModel(group,loaded,f,ownedMaterials=[]){
 const source=loaded.get(f.model);
 if(!source)throw Error('CC0 model was not preloaded: '+f.model);
 const model=source.scene.clone(true);
 if(Number.isFinite(f.yaw))model.rotation.y=f.yaw;
 const b=new THREE.Box3().setFromObject(model),size=b.getSize(new THREE.Vector3());
 const largest=Math.max(size.x,size.y,size.z);
 if(!Number.isFinite(largest)||largest<.001)throw Error('Model has invalid dimensions: '+f.model);
 const maxWidth=f.id==='dry_fountain_art'?4.2:f.id.startsWith('arcade')?1.5:2.4;
 // Some genuine floor fixtures are single-plane GLBs with zero vertical
 // extent; ground them by footprint instead of dividing by height zero.
 const flat=size.y<.001;
 const s=flat?maxWidth/Math.max(size.x,size.z,.01):
  Math.min(f.targetHeight/size.y,maxWidth/Math.max(size.x,size.z,.01));
 model.scale.setScalar(s);
 const scaled=new THREE.Box3().setFromObject(model),middle=scaled.getCenter(new THREE.Vector3());
 model.position.set(f.x-middle.x,f.y-scaled.min.y,f.z-middle.z);
 model.name='cc0_'+f.id;model.userData.cc0ProvenancePath=f.model;
 model.traverse(o=>{
  if(!o.isMesh)return;
  o.castShadow=false;o.receiveShadow=true;
  if(f.id.startsWith('v127b_')){
   // Aged painted-metal source cupboard finish, retaining original GLB
   // structure and textures; clone materials so no other CC0 prop changes.
   const initial=Array.isArray(o.material)?o.material:[o.material];
   const local=initial.map(m=>{
    const copy=m.clone();ownedMaterials.push(copy);
    if(copy.color)copy.color.multiplyScalar(.48);
    if('roughness' in copy)copy.roughness=.94;
    if('metalness' in copy)copy.metalness=Math.min(copy.metalness||0,.18);
    return copy;
   });
   o.material=Array.isArray(o.material)?local:local[0];
  }
 });
 group.add(model);
 return {id:f.id,room:f.room,model:f.model,scale:s,requestedHeight:f.targetHeight,measuredHeight:size.y*s,width:scaled.max.x-scaled.min.x,depth:scaled.max.z-scaled.min.z,groundY:f.y};
}
function installLights(group){
 const hemi=new THREE.HemisphereLight(0x9fbbb8,0x283033,.98);group.add(hemi);
 const moon=new THREE.DirectionalLight(0xc7ced0,.8);moon.position.set(-35,35,20);group.add(moon);
 const warm=(x,y,z,color=0xe9d9b5,strength=18,range=23,circuit=null)=>{
  const light=new THREE.PointLight(color,strength,range,2);light.position.set(x,y,z);
  if(circuit)light.userData.chapter1CircuitV138=circuit;
  group.add(light);
  const s=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),new THREE.MeshBasicMaterial({color}));
  s.position.copy(light.position);if(circuit)s.userData.chapter1CircuitV138=circuit;
  group.add(s);
 };
 // These are the real source G-floor fixture lights: tagging changes no
 // construction or film appearance. Only gameplay Chapter 1 dims/energizes them.
 for(const z of[-46,-66,-86,-106])warm(0,7.6,z,0x9cc6bc,25,29,'A');
 warm(12,2.9,-30,0xd5e7d9,10,14);
 warm(-28,3.4,-80,0xc89a72,10,19,'B');
 warm(32,3.1,-105,0xd9d3b5,13,20,'C');
 // V127b retired the two unsourced, floating Annex orb stand-ins.
 // The source-fitted 2m CC0 ceiling fluorescents now provide real corridor
 // luminance, and no disconnected spheres remain in the staff passage.
 warm(-12,-1.1,-95,0x7dada8,24,33);
 warm(7,7.8,-98,0xd3caab,12,25);
 warm(74,7.9,-102,0xd6ccb6,14,24);
}
function addFountainArchitecture(group,mats){
 // Masonry basin is part of the physical building footprint; only the
 // nozzle/sculpture is the imported CC0 model (see fixture manifest).
 const stone=new THREE.Mesh(new THREE.TorusGeometry(FOUNTAIN_V213.rimRadius,FOUNTAIN_V213.rimTube,10,72),mats.fountain);
 stone.rotation.x=-Math.PI/2;stone.position.set(FOUNTAIN_V213.x,.36,FOUNTAIN_V213.z);
 stone.name='dry_fountain_stone_rim';group.add(stone);
 const bed=new THREE.Mesh(new THREE.CylinderGeometry(FOUNTAIN_V213.baseRadius,FOUNTAIN_V213.baseRadius,.09,72),mats.tiles);
 bed.position.set(FOUNTAIN_V213.x,.03,FOUNTAIN_V213.z);bed.name='dry_fountain_basin_floor';group.add(bed);
}
function makeMaterials(t){
 const terrazzo=material(0x9c9581,t.terrazzo,t.terrazzoRough);
 const carpet=material(0x6b6a65,t.carpet,t.carpetRough);
 const concrete=material(0x8d9490,t.concrete,t.concreteRough);
 return {
  terrazzo,carpet,sunburstCarpet:material(0xd5c8c4,makeSunburstCarpetTextureV159(t.carpet),t.carpetRough),tiles:material(0x777d7a,t.tile,t.tileRough),
  outer:material(0x666f6e,t.concrete,t.concreteRough),
  wall:material(0xa49b89,t.concrete,t.concreteRough),
  annexWall:material(0x657a7e,t.concrete,t.concreteRough),
  gate:material(0x4f5d5d,t.concrete,t.concreteRough,{metalness:.35}),
  rail:material(0x545c5d,null,null,{metalness:.62,roughness:.55}),
  stair:material(0x878b86,t.tile,t.tileRough),
  fountain:material(0x8e8574,t.terrazzo,t.terrazzoRough),
  glass:material(0x1b4342,null,null,{transparent:true,opacity:.3,metalness:.1,roughness:.12}),
  shutter:material(0x414744,null,null,{metalness:.55,roughness:.77}),
  shutterHeader:material(0x242b2c,null,null,{metalness:.32,roughness:.88}),
  closedMasonry:material(0x77776d,t.concrete,t.concreteRough),
  checkpointMasonry:material(0x797a73,t.concrete,t.concreteRough),
  checkpointGlass:material(0x9fb9ae,null,null,{transparent:true,opacity:.29,roughness:.32,metalness:.06}),
  shopGlass:material(0x879c97,null,null,{transparent:true,opacity:.31,roughness:.27,metalness:.16}),
  shopKick:material(0x585d57,null,null,{roughness:.68,metalness:.23}),
  shopMasonry:material(0x827d6f,t.concrete,t.concreteRough),
  header:material(0x475859,t.concrete,t.concreteRough),
  shopCeiling:material(0xded7c6,t.shopCeiling,null,{roughness:.97}),
  plasterCeiling:material(0xd3cfc6,t.plasterCeiling,null,{roughness:.96})
 };
}
function renderCeiling(group,p,mats){
  const mat=p.material==='shop-ceiling'?mats.shopCeiling:mats.plasterCeiling;
  const mesh=addBox(group,'ceiling_'+p.id,(p.x1+p.x2)/2,p.y,
   (p.z1+p.z2)/2,p.x2-p.x1,p.thickness,p.z2-p.z1,mat,
   p.material==='shop-ceiling'?2.44:3);
  mesh.userData.roomCeiling=p.room;
  mesh.userData.ceilingFinish=p.material;
  return mesh;
 }
 function buildRoof(group,r,mats){
 const m=r.material==='glass'?mats.glass:mats.outer;
 addBox(group,r.type,(r.x1+r.x2)/2,r.y+.09,(r.z1+r.z2)/2,r.x2-r.x1,.18,r.z2-r.z1,m);
}
export async function renderConstructionScene({scene,chapter=1}={}){
 if(!scene)throw TypeError('Three.js scene required');
 // All loads finish before a single visible geometry frame is attached.
 const checkpoint=loadingSlicerV194(),shells=[];for(const level of ['B1','G','M1']){shells.push(constructPhysicalShell({level,chapter}));await checkpoint();}
 const defects=shells.flatMap(s=>validatePhysicalShell(s).map(e=>s.level+': '+e));
 if(defects.length)throw Error('Physical geometry invalid: '+defects.join(' | '));
 const t=await preloadTextures(shells[0].texturePaths);
 const mats=makeMaterials(t);
 const fixtureList=shells.flatMap(s=>s.fixtures);
 const paths=[...new Set(fixtureList.map(f=>f.model))];
 const modelLoader=new GLTFLoader(),loaded=new Map();
 await Promise.all(paths.map(async path=>{
  if(!path.startsWith('assets/vendor/runtime/'))throw Error('Non-vendored model: '+path);
  const gltf=await modelLoader.loadAsync(new URL('../'+path,import.meta.url).href);
  loaded.set(path,gltf);
 }));
 const group=new THREE.Group();group.name='Pinewood Mall v67 physical property';
 const roofs=new THREE.Group();roofs.name='optional roof cutaway';group.add(roofs);
  const ceilings=new THREE.Group();ceilings.name='ground-floor room ceilings';group.add(ceilings);
 const gates=new THREE.Group();gates.name='chapter-controlled gates';group.add(gates);
 const geometryGroups={},floorMaterials=new Map();
 for(const shell of shells){
  const layer=new THREE.Group();layer.name='floor_'+shell.level;group.add(layer);geometryGroups[shell.level]=layer;
  for(const p of shell.floorPlates){renderFloor(layer,p,mats,floorMaterials);await checkpoint();}
   for(const c of shell.ceilings){renderCeiling(ceilings,c,mats);await checkpoint();}
  for(const w of shell.walls){wallMesh(layer,w,mats);await checkpoint();}
  for(const rail of shell.railings){wallMesh(layer,rail,mats);await checkpoint();}
  for(const stair of shell.stairs)if(stair.bottomLevel===shell.level)buildStairs(layer,stair,mats);
  for(const roof of shell.roofs)buildRoof(roofs,roof,mats);
 }
 // Use the complete Chapter 1 gate set once; the chapter selector toggles
 // their door leaves. Topology is immutable, preventing runtime popping.
 for(const shell of shells){
  const origin=constructPhysicalShell({level:shell.level,chapter:1});
  for(const w of origin.gates){
   const gate=wallMesh(gates,w,mats);
   gate.userData.minChapter=origin.portals.find(p=>'gate_'+p.id===w.id)?.minChapter||
     (w.id==='gate_east_exit'?6:2);
  }
 }
 const landing=wallMesh(gates,shells.find(s=>s.level==='G').freightLandingClosureV172,mats);
 landing.userData.closedOutsideChapterOne=true;landing.visible=chapter!==1;
 await checkpoint();
 const storefrontVisuals=renderStorefrontsV115(geometryGroups.G,shells.find(s=>s.level==='G').storefronts);
 await checkpoint();
 const closedBayVisuals=renderSealedBaysV116(geometryGroups.G,shells.find(s=>s.level==='G').closedBays);
 await checkpoint();
 const checkpointVisuals=renderVestibuleCheckpointV117(geometryGroups.G,shells.find(s=>s.level==='G').checkpoint);
 await checkpoint();
 const staffServiceVisuals=renderStaffServiceV127(geometryGroups.G,shells.find(s=>s.level==='G').staffService);
 const annexCorridorVisuals=await renderAnnexCorridorV127B(geometryGroups.G,
  shells.find(s=>s.level==='G').ceilings,shells.find(s=>s.level==='G').annexCorridor);
 await checkpoint();
 const galleryColumnsVisuals=renderGalleryColumnsV118(geometryGroups.G,shells.find(s=>s.level==='G').galleryColumns,mats);
 await checkpoint();
 const foodCourtVisuals=renderFoodCourtV119(geometryGroups.G,shells.find(s=>s.level==='G').foodCourt);
 const publicAmenitiesVisuals=await renderGalleryAmenitiesV120(geometryGroups.G,shells.find(s=>s.level==='G').galleryAmenities,shells.find(s=>s.level==='G').lobbyV180.amenities);
 await checkpoint();
 const lobbyVisuals=renderEntranceLobbyV180(geometryGroups.G,shells.find(s=>s.level==='G').lobbyV180);
 const anchorRetailVisuals=await renderAnchorRetailV121(geometryGroups.G,shells.find(s=>s.level==='G').anchorRetail);
 const anchorIdentityVisuals=await renderAnchorIdentityV122(group,
  shells.find(s=>s.level==='G').anchorIdentity,shells.find(s=>s.level==='G').ceilings);
 const anchorStockVisuals=await renderAnchorStockV123(geometryGroups.G,
  shells.find(s=>s.level==='G').anchorStock);
 const cassetteCastleVisuals=await renderCassetteCastleV124(geometryGroups.G,
  shells.find(s=>s.level==='G').ceilings,shells.find(s=>s.level==='G').cassetteCastle);
 const videoPlanetVisuals=await renderVideoPlanetV125(geometryGroups.G,
  shells.find(s=>s.level==='G').ceilings,shells.find(s=>s.level==='G').videoPlanet);
 const sunburstArcadeVisuals=await renderSunburstArcadeV126(geometryGroups.G,
  shells.find(s=>s.level==='G').ceilings,shells.find(s=>s.level==='G').sunburstArcade);
 const annexAnchorVisuals=await renderAnnexAnchorV128(geometryGroups.G,
  shells.find(s=>s.level==='G').ceilings,shells.find(s=>s.level==='G').annexAnchor);
 await checkpoint();
 const northFirebreakVisuals=renderFirebreakPlateV129(geometryGroups.G,
  shells.find(s=>s.level==='G').nwFirebreak.plate,shells.find(s=>s.level==='G').walls);
 const retailRuns=await mountRetailRunsV174(geometryGroups.G,shells.find(s=>s.level==='G').retailRunsV174);
 addFountainArchitecture(geometryGroups.G,mats);
 const ownedAnnexMaterials=[];
 const measured=[];for(const f of fixtureList){measured.push(placeModel(geometryGroups[roomLevel(f.room)],loaded,f,ownedAnnexMaterials));await checkpoint();}await checkpoint(true);
 installLights(group);
 scene.add(group);
 return {
  group,roofs,ceilings,gates,geometryGroups,shells,
  texturesLoaded:Object.keys(t).length,modelsLoaded:measured.length,modelManifest:measured,
  retailRunsV174:retailRuns.manifest,
  storefrontsV115:storefrontVisuals.manifest,closedBaysV116:closedBayVisuals.manifest,
  checkpointV117:{cells:checkpointVisuals.cells,clearWidth:checkpointVisuals.clearWidth,window:checkpointVisuals.window},
  staffServiceV127:staffServiceVisuals.manifest,staffFixtureCountV127:shells.find(s=>s.level==='G').staffFixtures.length,
  annexCorridorV127B:{panels:annexCorridorVisuals.panels,signs:annexCorridorVisuals.plates,
   cabinets:shells.find(s=>s.level==='G').annexCorridor.cabinets,
   tiledArea:annexCorridorVisuals.groundTileSquareMetres},
  galleryColumnsV118:galleryColumnsVisuals.manifest,
  foodCourtV119:foodCourtVisuals.manifest,
  galleryAmenitiesV120:publicAmenitiesVisuals.manifest,
  lobbyV180:{...lobbyVisuals.manifest,amenities:publicAmenitiesVisuals.lobbyManifest},
  anchorRetailV121:anchorRetailVisuals.manifest,
  anchorIdentityV122:anchorIdentityVisuals.manifest,
  anchorStockV123:anchorStockVisuals.manifest,
  cassetteCastleV124:cassetteCastleVisuals.manifest,
   videoPlanetV125:videoPlanetVisuals.manifest,
   sunburstArcadeV126:sunburstArcadeVisuals.manifest,
   annexAnchorV128:annexAnchorVisuals.manifest,
   firebreakV129:{sign:northFirebreakVisuals.manifest,
    newlyConstructedWalls:shells.find(s=>s.level==='G').walls.filter(w=>w.role==='v129-firebreak-partition').map(w=>({id:w.id,axis:w.axis,at:w.at,start:w.start,end:w.end,top:w.top})),
    ceiling:shells.find(s=>s.level==='G').nwFirebreak.ceiling,
    upperSpandrel:shells.find(s=>s.level==='G').walls.find(w=>w.role==='v129-firebreak-spandrel'),
    survey:auditOriginalClosuresV129()},
   perimeterV136:{...auditOriginalPerimeterV136(shells.find(s=>s.level==='G'))},
   westRearV135:{closedSqm:WEST_REAR_SERVICE_V135.area,unresolvedAfter:286,
    walls:shells.find(s=>s.level==='G').walls.filter(w=>w.role==='v135-west-rear-partition'),
    ceiling:shells.find(s=>s.level==='G').ceilings.find(c=>c.id==='v135_original_rear_west_plaster')},
   originalFrontV133:{enclosure:FRONT_ORIGINAL_CLOSURE_V133,
    walls:shells.find(s=>s.level==='G').walls.filter(w=>w.role==='v133-front-service-partition'),
    ceiling:shells.find(s=>s.level==='G').ceilings.find(c=>c.id==='v133_front_service_plaster'),
    unresolvedAfter:331},
   rearServiceV131:{survey:auditRearServiceClosureV131(),
    walls:shells.find(s=>s.level==='G').walls.filter(w=>w.role==='v131-rear-service-partition'),
    ceilings:shells.find(s=>s.level==='G').ceilings.filter(c=>c.id.startsWith('v131_'))},
  geometryErrors:[],firstFrameFullyLoaded:true,
  setChapter(next){
   for(const g of gates.children)g.visible=g.userData.closedOutsideChapterOne?next!==1:next<g.userData.minChapter;
  },
  setRoofVisible(value){roofs.visible=!!value;ceilings.visible=!!value;lobbyVisuals.overhead.visible=!!value;annexCorridorVisuals.ceilingRoot.visible=!!value;anchorIdentityVisuals.root.visible=!!value;cassetteCastleVisuals.ceilingRoot.visible=!!value;videoPlanetVisuals.ceilingRoot.visible=!!value;sunburstArcadeVisuals.ceilingRoot.visible=!!value;annexAnchorVisuals.ceilingRoot.visible=!!value},
  dispose(){
   scene.remove(group);
   lobbyVisuals.dispose();retailRuns.dispose();storefrontVisuals.dispose();closedBayVisuals.dispose();checkpointVisuals.dispose();staffServiceVisuals.dispose();annexCorridorVisuals.dispose();foodCourtVisuals.dispose();publicAmenitiesVisuals.dispose();anchorRetailVisuals.dispose();anchorIdentityVisuals.dispose();anchorStockVisuals.dispose();cassetteCastleVisuals.dispose();videoPlanetVisuals.dispose();sunburstArcadeVisuals.dispose();annexAnchorVisuals.dispose();northFirebreakVisuals.dispose();
   group.traverse(o=>{if(o.geometry)o.geometry.dispose()});
   for(const texture of Object.values(t))texture.dispose();
   mats.sunburstCarpet.map.dispose();
   for(const material of floorMaterials.values())material.dispose();
   for(const material of Object.values(mats))material.dispose();
   for(const material of ownedAnnexMaterials)material.dispose();
  }
 };
}
function roomLevel(id){
 const r=MALL_ROOM_INDEX.get(id);if(!r)throw Error('Unknown fixture room '+id);return r.level;
}
import {MALL} from './masterplan-v66.mjs';
const MALL_ROOM_INDEX=new Map(MALL.rooms.map(r=>[r.id,r]));
