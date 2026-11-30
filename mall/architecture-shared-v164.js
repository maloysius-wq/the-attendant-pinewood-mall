/** Single assembly for design review and the locally tested release candidate.
 * Never request private Builder data. Mount only after the authored scene is ready.
 * The local opt-in is temporary, pending final physical integration and release.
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
import {mountArchitectureLightBudgetV164} from './render-architecture-light-budget-v164.js';
import {localArchitectureCandidateV164} from './architecture-candidate-v164.mjs';
export {localArchitectureCandidateV164};
export function mountSharedArchitectureV164(building,{stage=null}={}){
 if(building.architectureV164)throw Error('V164 already mounted on this scene');
 if(building.authored?.source!=='published')throw Error('V164 release candidate requires published authored scene');
 const layers=[],parts={};let lightBudget=null;
 const start=performance.now();
 function add(id,fn){const layer=fn(building);parts[id]=layer;layers.push(layer);}
 try{
  add('bay',mountArchitectureBayV164);add('atrium',mountArchitectureAtriumV164);
  add('storefronts',mountArchitectureStorefrontsV164);add('interiors',mountArchitectureInteriorsV164);
  add('eastWing',mountArchitectureEastWingV164);add('service',mountArchitectureServiceV164);
  add('section',mountArchitectureSectionV164);add('exterior',b=>mountArchitectureExteriorV164(b,stage));
  add('lighting',mountArchitectureLightingV164);
  lightBudget=mountArchitectureLightBudgetV164(building,{stage});
 }catch(e){lightBudget?.dispose();for(const l of layers.reverse())l.dispose();throw e;}
 const manifest={...parts.bay.manifest,...Object.fromEntries(Object.entries(parts).filter(([id])=>id!=='bay').map(([id,l])=>[id,l.manifest]))};
 let enabled=true,disposed=false;
 const api={version:164,manifest,mountMs:performance.now()-start,stageAttached:!!stage,
  setEnabled(value){
   if(disposed)throw Error('V164 assembly disposed');
   if(enabled===!!value)return;
   enabled=!!value;lightBudget.setEnabled(enabled);
   // Forward compose, reverse unwind: shader/material swaps are layered.
   for(const l of enabled?layers:[...layers].reverse())l.setEnabled(enabled);
  },
  setPower(mode){parts.lighting.setPower(mode);},
  getPower(){return parts.lighting.getPower();},
  setRuntimeCircuits(active,chapter1){parts.lighting.setRuntimeCircuits(active,chapter1);},
  getRuntimeCircuits(){return parts.lighting.getRuntimeCircuits();},
  getRenderLightBudget(){return lightBudget.getState();},
  dispose(){if(disposed)return;disposed=true;lightBudget.dispose();for(const l of [...layers].reverse())l.dispose();delete building.architectureV164;}
 };
 building.architectureV164=api;
 return api;
}
