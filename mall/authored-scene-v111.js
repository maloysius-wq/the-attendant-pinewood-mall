import {loadingSlicerV194} from './responsive-loading-v194.mjs';
/** V111 shared authored mall layer.
 * The Builder, opening film and playable 3D chapters use the exact same v69
 * physical property, pinned 638-item catalog, source-model fitting, finishes,
 * graffiti/photo decals and v110 faulty fluorescent. Only authored *decor*
 * is transferred; cinematic doors, scripted gates, interactables and saved
 * campaign progression remain owned by the game.
 */
import * as THREE from '../vendor/three/build/three.module.js';
import {mountSharedArchitectureV164,localArchitectureCandidateV164} from './architecture-shared-v164.js';
import {renderPinewoodV69} from './render-shell-v69.js';
import {auditFloorContactsV204} from './floor-depth-v204.mjs';
import {mountPublicDressingV203} from './public-dressing-v203.js';
import {mountRetailCheckoutsV188} from './retail-checkout-v188.js';
import {FURNISHINGS_V69} from './furnishing-plan-v69.mjs';
import {MALL} from './masterplan-v66.mjs';
import {EDITOR_EXTRA_FIXTURES_V1} from './editor-baseline-v1.mjs';
import {EDITOR_CATALOG_BY_ID} from './editor-catalog-v1.mjs';
import {loadSceneCatalogV111} from '../builder/scene-catalog-v111.js';
import {loadActiveSceneLayoutV111} from './scene-layout-v111.mjs';
import {createSceneTemplatesV111} from '../builder/scene-templates-v111.js';
import {runtimePropKindV233,finishRuntimePropV233} from './prop-finishes-v233.mjs';
import {createBuilderMaterialEnhancerV91} from '../builder/prop-materials-v91.js';
import {createDecalFactoryV97,isDecalV97} from '../builder/decals-v97.js';
import {createRoomFinishesV87} from '../builder/room-finishes-v87.js';
import {createVestibulePatinaV107} from '../builder/vestibule-patina-v107.js';
import {mountVestibuleCeilingFixtureV108} from '../builder/vestibule-fixture-v108.js';
import {mountVestibuleInnerDoorV112} from './vestibule-inner-door-v112.js';
import {createVestibuleFixtureLightV107} from '../builder/vestibule-light-v107.js';

const pose=o=>({position:{x:o.position.x,y:o.position.y,z:o.position.z},
 rotation:{x:o.rotation.x,y:o.rotation.y,z:o.rotation.z},scale:o.scale.x});
const applyPose=(o,p)=>{
 o.position.set(p.position.x,p.position.y,p.position.z);
 o.rotation.set(p.rotation.x,p.rotation.y,p.rotation.z);
 o.scale.setScalar(p.scale);o.updateMatrixWorld(true);
};
const baselineID=f=>f._extra?'cc0_'+f.id:'furnished_'+f.id;
const originals=[
 ...FURNISHINGS_V69.fixtures.map(f=>({...f,_extra:false})),
 ...EDITOR_EXTRA_FIXTURES_V1.map(f=>({...f,_extra:true}))
];

export async function attachAuthoredSceneV111(building,{draft,source='published',frontWall=null,
 automaticLighting=true,random=Math.random}={}){
 if(!draft||!['browser-preview','published'].includes(source))throw Error('Unvalidated authored scene');
 const decalFactory=createDecalFactoryV97(),materialEnhancer=createBuilderMaterialEnhancerV91();
 const templates=createSceneTemplatesV111({decalFactory,materialEnhancer,runtimeFinishes:true});
 const created=new THREE.Group();created.name='V111 published / private preview Builder placements';
 building.group.add(created);
 const baseline=new Map(),basePoses=new Map(),authored=new Map(),checkpoint=loadingSlicerV194();
 const phaseTimesV168={};let phaseStartV168=performance.now();
 const markPhaseV168=name=>{const now=performance.now();phaseTimesV168[name]=now-phaseStartV168;phaseStartV168=now;};
 let sculpture=null,oldSculptureVisible=false;
 let roomFinishes=null,patina=null,light=null,vestibuleDoor=null,last=0,raf=0,disposed=false;
 try{
  for(const f of originals){
   const object=building.group.getObjectByName(baselineID(f),true);
   if(!object)throw Error('Authored scene baseline model not found: '+f.id);
   baseline.set(f.id,object);basePoses.set(f.id,pose(object));
  }
  markPhaseV168('baselineLookupMs');
  // Keep original licensed fixtures visually identical to the Builder.
  // Its v91 physical-material enhancement runs on ALL baseline objects,
  // not just newly dragged catalog props.
  // Keep concurrency bounded while allowing input and paint between batches.
  const sources=new Map(originals.map(f=>[f.id,f]));
  const entries=[...baseline];for(let i=0;i<entries.length;i+=8){await Promise.all(entries.slice(i,i+8).map(([id,object])=>{const f=sources.get(id);const kind=runtimePropKindV233(f?.model);return kind&&!object.userData.mediaShelfV158&&!(['empty_rack','low_empty_rack'].includes(f?.role)&&['cassette_castle','video_planet'].includes(f?.room))?finishRuntimePropV233(object,f.model,materialEnhancer):materialEnhancer.enhance(object,id);}));await checkpoint();}
  markPhaseV168('baselineMaterialMs');
  // The Builder has one fitted source-pinned dry fountain. It hides ONLY
  // the old centre art, never the canonical basin, drain or floor opening.
  sculpture=building.group.getObjectByName('cc0_dry_fountain_art',true);
  oldSculptureVisible=sculpture?.visible;
  if(sculpture)sculpture.visible=false;
  const fountain=await templates.template('silted-octagonal-atrium-fountain');
  fountain.name='builder_atrium_dry_fountain';
  fountain.position.set(0,.07,-71);fountain.scale.setScalar(2);
  created.add(fountain);baseline.set('atrium_dry_fountain',fountain);
  basePoses.set('atrium_dry_fountain',pose(fountain));
  for(const [id,object] of baseline){
   await checkpoint();const initial=basePoses.get(id),override=draft.overrides[id]||{};
   applyPose(object,{
    position:override.position||initial.position,
    rotation:override.rotation||initial.rotation,
    scale:override.scale??initial.scale
   });
   object.visible=!draft.deleted.includes(id);
  }
  markPhaseV168('fountainAndTransformsMs');
  for(const inst of draft.added){
   const item=EDITOR_CATALOG_BY_ID.get(inst.catalogId);
   if(!item)throw Error('Unlicensed authored object '+inst.catalogId);
   const object=await templates.template(inst.catalogId);
   object.name='published_builder_'+inst.id;
   object.userData.publishedBuilderId=inst.id;
   applyPose(object,inst);
   if(isDecalV97(item))decalFactory.opacity(object,inst.opacity??item.opacity);
   created.add(object);authored.set(inst.id,{object,item});
  }
  markPhaseV168('publishedPlacementsMs');
  roomFinishes=createRoomFinishesV87(building);
  if(frontWall)roomFinishes.setCinematicFrontWall(frontWall);
  await roomFinishes.apply(draft.surfaces||{},draft.mallWallFinish||'original');
  markPhaseV168('roomFinishesMs');
  patina=await createVestibulePatinaV107({
   building,wallFaces:roomFinishes.getWallPlans('service_vestibule')
  });
  markPhaseV168('vestibulePatinaMs');
  // This fixed physical fire door is canonical mall infrastructure, never a
  // mutable Builder draft or a cinematic-only piece of set dressing.
  vestibuleDoor=await mountVestibuleInnerDoorV112(building);
  building.vestibuleDoorV112=vestibuleDoor;
  const fixture=await mountVestibuleCeilingFixtureV108(building);
  light=createVestibuleFixtureLightV107(building,{
   fixture,random,
   enabled:!(typeof window!=='undefined'&&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  });
  markPhaseV168('doorAndFixtureMs');
  function update(dt){
   if(!disposed){const step=Math.max(0,Math.min(.05,Number(dt)||0));
    light.update(step);vestibuleDoor?.update(step);}
  }
  function tick(now){
   if(disposed)return;
   if(last)update((now-last)/1000);
   last=now;
   raf=requestAnimationFrame(tick);
  }
  if(automaticLighting&&typeof requestAnimationFrame==='function')
   raf=requestAnimationFrame(tick);
  const baselineColliderBounds=id=>{
   const object=baseline.get(id);
   if(!object?.visible)return null;
   const box=new THREE.Box3().setFromObject(object);
   if(box.isEmpty())return null;
   return {minX:box.min.x,maxX:box.max.x,minZ:box.min.z,maxZ:box.max.z};
  };
  const state=()=>({
   source,added:authored.size,
   placements:[...authored].map(([id,{object,item}])=>({
    id,catalogId:item.id,position:{...pose(object).position},
    rotation:{...pose(object).rotation},scale:object.scale.x
   })),
   overrides:Object.keys(draft.overrides).length,
   hiddenBaseline:draft.deleted.length,roomFinishCount:Object.keys(draft.surfaces||{}).length,
   sharedWallFinish:draft.mallWallFinish||'original',
   fixedPatina:patina.getState().count,fixture:light.getState().fixture.asset,
   nominalLightIntensity:light.getState().onIntensity,
   cameraOrStoryChanged:false,scriptedDoorOverridesApplied:false
  });
  function collidersForLevel(level){
   const boxes=[];
   for(const [id,{object,item}] of authored){
    if(isDecalV97(item)||item.mountSurface==='wall')continue;
    const b=new THREE.Box3().setFromObject(object);
    // Actual measured physical model extents, not a decorative proxy.
    if(b.isEmpty()||b.max.y-b.min.y<.15||b.max.x-b.min.x<.12||b.max.z-b.min.z<.12)continue;
    const ground=MALL.levels.find(p=>p.id===level)?.y;
    if(!Number.isFinite(ground))throw Error('Invalid authored mall collision floor '+level);
    if(b.max.y<ground+.12||b.min.y>ground+1.5)continue;
    boxes.push({id:'authored_'+id,kind:'authored-furnishing',
     minX:b.min.x,maxX:b.max.x,minZ:b.min.z,maxZ:b.max.z,
     navBlock:true,physicalBlock:true,disabled:false,owner:null});
   }
   return boxes;
  }
  const dispose=()=>{
   if(disposed)return;disposed=true;
   if(raf)cancelAnimationFrame(raf);
   light?.dispose();vestibuleDoor?.dispose();patina?.dispose();roomFinishes?.dispose();
   created.removeFromParent();
   // Pinned GLB model geometries can be shared between instances; the
   // upstream v69 scene owns the loaded source resources on final teardown.
   // Our separately created decal geometries/materials are local.
   for(const {object,item} of authored.values()){
    if(!isDecalV97(item))continue;
    object.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});
   }
   decalFactory.dispose();
   for(const [id,object] of baseline){
    if(id==='atrium_dry_fountain')continue;
    applyPose(object,basePoses.get(id));object.visible=true;
   }
   if(sculpture)sculpture.visible=oldSculptureVisible;
   materialEnhancer.dispose();
  };
  return {source,draft,root:created,objects:authored,baseline,baselineColliderBounds,getState:state,
   collidersForLevel,update,dispose,phaseTimesV168:{...phaseTimesV168,baselineCount:baseline.size,placementCount:authored.size,materialStats:materialEnhancer.getStats()}};
 }catch(e){
  if(raf)cancelAnimationFrame(raf);
  light?.dispose();vestibuleDoor?.dispose();patina?.dispose();roomFinishes?.dispose();
  created.removeFromParent();decalFactory.dispose();materialEnhancer.dispose();
  if(sculpture)sculpture.visible=oldSculptureVisible;
  for(const [id,object] of baseline){
   if(id==='atrium_dry_fountain')continue;
   applyPose(object,basePoses.get(id));object.visible=true;
  }
  throw e;
 }
}

/** Full physical mall + trusted committed (or explicit local preview) layout.
 * No unapproved Builder edit can silently enter public cinematic/game play.
 */
export async function renderAuthoredPinewoodV111({scene,chapter=1,frontWallReady=null,
 automaticLighting=true,architectureCandidate=localArchitectureCandidateV164(),openingStageReady=null}={}){
 const loadStart=performance.now();
 const [building,catalog,frontWall]=await Promise.all([
  renderPinewoodV69({scene,chapter}),loadSceneCatalogV111(),
  Promise.resolve(frontWallReady)
 ]);
 let authored=null,architecture=null,checkout=null,dressing=null;
 const baseReadyMs=performance.now()-loadStart;
 try{
  const authoredStart=performance.now();
  const layout=await loadActiveSceneLayoutV111({catalog});
  const layoutMs=performance.now()-authoredStart;
  authored=await attachAuthoredSceneV111(building,{
   ...layout,frontWall,automaticLighting
  });
  if(typeof window!=='undefined')
   window.__PINEWOOD_AUTHORED_SCENE_V111__=authored.getState();
  const composed={...building,authored,loadStagesV167:{...building.loadStagesV167,baseReadyMs,authoredMs:performance.now()-authoredStart,layoutMs,authoredPhases:authored.phaseTimesV168}};
  const architectureStart=performance.now();
  if(architectureCandidate&&authored.source==='published'){
   architecture=mountSharedArchitectureV164(composed,{stage:await Promise.resolve(openingStageReady)});
   // Film and game start from exactly the same pre-breaker state.
   architecture.setRuntimeCircuits([],chapter===1);
  }
  const checkoutStart=performance.now();checkout=mountRetailCheckoutsV188(composed);composed.checkoutV188=checkout;composed.loadStagesV167.checkoutMs=performance.now()-checkoutStart;composed.loadStagesV167.checkoutResources=checkout?.resourceStats??null;
  if(checkout&&typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('architectureQA'))window.__PINEWOOD_CHECKOUT_V188_QA__={stations:checkout.stations,extra:checkout.extra,resources:checkout.resourceStats};
  if(authored.source==='published'){
   const started=performance.now();dressing=await mountPublicDressingV203(composed);composed.publicDressingV203=dressing;composed.loadStagesV167.publicDressingMs=performance.now()-started;
   if(typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('architectureQA'))window.__PINEWOOD_PUBLIC_DRESSING_V203_QA__=dressing.manifest;
  }
  if(authored.source==='published'){
   composed.floorDepthV204=auditFloorContactsV204(composed);
   if(typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('architectureQA'))window.__PINEWOOD_FLOOR_V204_QA__=composed.floorDepthV204;
  }
  composed.loadStagesV167.architectureMs=performance.now()-architectureStart;
  composed.loadStagesV167.totalMs=performance.now()-loadStart;
  let disposed=false;
  composed.dispose=()=>{if(disposed)return;disposed=true;dressing?.dispose();checkout?.dispose();architecture?.dispose();authored.dispose();building.group.removeFromParent();building.dispose();};
  return composed;
 }catch(e){dressing?.dispose();checkout?.dispose();architecture?.dispose();authored?.dispose();building.dispose();throw e;}
}

