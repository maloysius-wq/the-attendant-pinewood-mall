/** Single V164 assembly for published gameplay, film, design review and editable Builder.
 * Never request private Builder data outside the existing editor. Mount only after scene readiness.
 */
import {mountArchitectureBayV164} from './render-architecture-bay-v164.js';
import {mountArchitectureAtriumV164} from './render-architecture-atrium-v164.js';
import {mountArchitectureStorefrontsV164} from './render-architecture-storefronts-v164.js';
import {mountArchitectureInteriorsV164} from './render-architecture-interiors-v164.js';
import {mountArchitectureEastWingV164} from './render-architecture-east-wing-v164.js';
import {mountArchitectureServiceV164} from './render-architecture-service-v164.js';
import {mountArchitectureSectionV164} from './render-architecture-section-v164.js';
import {mountArchitectureExteriorV164} from './render-architecture-exterior-v164.js';
import {mountArchitectureLightingV164} from './render-architecture-lighting-v164.js';
import {auditHumanScaleV174} from './human-scale-audit-v174.js';
import {mountRetailDecayV173} from './retail-decay-v173.js';
import {mountArchitectureLightBudgetV164} from './render-architecture-light-budget-v164.js';
import {localArchitectureCandidateV164,localBuilderArchitectureV164} from './architecture-candidate-v164.mjs';
export {localArchitectureCandidateV164};
export function mountSharedArchitectureV164(building,{stage=null,editorObjects=null,customCeilingRooms=[]}={}){
 if(building.architectureV164)throw Error('V164 already mounted on this scene');
 const editing=editorObjects!==null;
 if(editing){
  if(!localBuilderArchitectureV164()||building.authored||!(editorObjects instanceof Map))throw Error('V164 editable assembly requires the Builder scene');
 }else if(building.authored?.source!=='published')throw Error('V164 release candidate requires published authored scene');
 const layers=[],parts={};let lightBudget=null;
 const start=performance.now();
 function add(id,fn){const layer=fn(building);parts[id]=layer;layers.push(layer);}
 try{
  add('bay',mountArchitectureBayV164);add('atrium',mountArchitectureAtriumV164);
  add('storefronts',mountArchitectureStorefrontsV164);add('interiors',b=>mountArchitectureInteriorsV164(b,{customCeilingRooms}));
  add('eastWing',mountArchitectureEastWingV164);add('service',b=>mountArchitectureServiceV164(b,{editorObjects}));
  add('section',mountArchitectureSectionV164);add('exterior',b=>mountArchitectureExteriorV164(b,stage,{editorObjects}));
  add('lighting',b=>mountArchitectureLightingV164(b,{editorObjects}));
  if(!editing)add('retailDecay',mountRetailDecayV173);
  lightBudget=mountArchitectureLightBudgetV164(building,{stage});
 }catch(e){lightBudget?.dispose();for(const l of layers.reverse())l.dispose();throw e;}
 const measuredV174=editing?null:auditHumanScaleV174(building);
 const manifest={humanScaleV174:measuredV174,...parts.bay.manifest,...Object.fromEntries(Object.entries(parts).filter(([id])=>id!=='bay').map(([id,l])=>[id,l.manifest]))};
 // Only explicitly tagged overhead assemblies follow the canonical roof
 // cutaway. Keep all source wall, floor, stairs and editable identities.
 const overhead=[];
 building.group.traverse(o=>{if(o.userData.architectureOverheadV164)overhead.push({o,original:o.visible});});
 const originalSetRoofVisible=building.setRoofVisible;
 let enabled=true,disposed=false,renderBudgetEnabled=true,roofVisible=building.roofs.visible&&building.ceilings.visible;
 function syncOverhead(){for(const s of overhead)s.o.visible=roofVisible&&s.original;}
 function setRoofVisible(v){
  if(disposed)throw Error('V164 assembly disposed');
  roofVisible=!!v;originalSetRoofVisible.call(building,roofVisible);syncOverhead();
 }
 building.setRoofVisible=setRoofVisible;syncOverhead();
 const api={version:164,mode:editing?'local-editor':'published',manifest,mountMs:performance.now()-start,stageAttached:!!stage,
  setEnabled(value){
   if(disposed)throw Error('V164 assembly disposed');
   if(enabled===!!value)return;
   enabled=!!value;lightBudget.setEnabled(enabled&&renderBudgetEnabled);
   // Forward compose, reverse unwind: shader/material swaps are layered.
   for(const l of enabled?layers:[...layers].reverse())l.setEnabled(enabled);
   syncOverhead();
  },
  setRoofVisible,
  getPlacementSurfaces(kind){
   const result=[];
   if(!enabled||disposed)return result;
   building.group.traverse(o=>{
    if(!o.isMesh||o.userData.architecturePlacementV164!==kind)return;
    for(let n=o;n;n=n.parent)if(!n.visible)return;
    result.push(o);
   });
   return result;
  },
  getRoofState(){return {roofVisible:building.roofs.visible,ceilingsVisible:building.ceilings.visible,overheadNodes:overhead.length,overheadVisible:enabled?overhead.filter(s=>s.o.visible).length:0};},
  setPower(mode){parts.lighting.setPower(mode);},
  getPower(){return parts.lighting.getPower();},
  setRuntimeCircuits(active,chapter1){parts.lighting.setRuntimeCircuits(active,chapter1);},
  getRuntimeCircuits(){return parts.lighting.getRuntimeCircuits();},
  getRenderLightBudget(){return lightBudget.getState();},
  // The detached assembly changes the parent Scene, not any architecture.
  rebindRenderLightBudget(){if(disposed)throw Error('Disposed architecture');lightBudget.dispose();lightBudget=mountArchitectureLightBudgetV164(building,{stage});lightBudget.setEnabled(enabled&&renderBudgetEnabled);},
  setRenderLightBudgetEnabled(v){renderBudgetEnabled=!!v;lightBudget.setEnabled(enabled&&renderBudgetEnabled);},
  dispose(){if(disposed)return;disposed=true;if(building.setRoofVisible===setRoofVisible)building.setRoofVisible=originalSetRoofVisible;lightBudget.dispose();for(const l of [...layers].reverse())l.dispose();delete building.architectureV164;}
 };
 building.architectureV164=api;
 return api;
}
