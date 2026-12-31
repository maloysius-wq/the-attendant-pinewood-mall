import {yieldToBrowserV194,installLoadingRenderGateV194} from './mall/responsive-loading-v194.mjs';
import {preloadWrappedV184,installWrappedAttendantV184} from './mall/attendant-runtime-v184.js';
import {installDeathV218} from './mall/death-runtime-v218.js';
import {patchDeathSourceV218} from './mall/death-rules-v218.mjs';
import {mountRetailHidingV186} from './mall/retail-hiding-v186.js';
import {prepareConcourseV202} from './mall/concourse-prewarm-v202.js?v=269';
import {patchStrideSourceV200,updatePlayerStrideV200,resetPlayerStrideV200} from './mall/stride-v200.mjs';
import {patchAttendantSourceV184} from './mall/attendant-rules-v184.mjs';
import {patchAttendantAudioV210} from './mall/attendant-audio-rules-v210.mjs';
import {installPlayerSweepV213,FOUNTAIN_V213} from './mall/collision-rules-v213.mjs';
import {reconcileFixturesV213} from './mall/collision-audit-v213.js';
import {findComposerV176,installComposerSyncV176,syncComposerV176} from './mall/analog-pipeline-v176.mjs';
import {bindGraphicsMenuV175} from './mall/graphics-profile-v175.mjs';
import {performanceModeV166,applyGameRenderBudgetV166} from './mall/performance-profile-v166.mjs';
import {mountGameplayBudgetV167} from './mall/gameplay-budget-v167.js';
import {assembleGameplayMallV168} from './mall/assemble-gameplay-mall-v168.js';
import {renderAuthoredPinewoodV111} from './mall/authored-scene-v111.js';
import {applyAuthoredCollidersV111} from './mall/authored-colliders-v111.mjs';
import {buildGameplayLayoutV70,eyeHeightOnMezzStairV70} from './mall/gameplay-layout-v70.mjs';
import {VISUAL_VIEWPOINTS_V70} from './mall/visual-anchors-v70.mjs';
import {CCTV_FEEDS_V70} from './mall/story-placement-v70.mjs';
import {installNorthstarTraversalV162} from './mall/northstar-traversal-v162.js';
import {relocateStoryV70,descendToExitV70} from './mall/story-runtime-v70.js?v=268';
import {installVestibuleDoorGameplayV112} from './mall/vestibule-door-gameplay-v112.js';
import {installChapter1WorkOrderV137,restoreChapter1PickupV137} from './mall/chapter1-workorder-v137.js';
import {installChapter1CircuitLightsV138} from './mall/chapter1-circuit-lights-v138.js';
import {installChapter1StealthV139,restoreChapter1StealthPickupsV139} from './mall/chapter1-stealth-v139.js';
import {installChapter1RecoveryV140} from './mall/chapter1-recovery-v140.js';
import {installChapter1WallPanelsV141} from './mall/chapter1-wall-panels-v141.js';
import {installChapter1ProgressionV142} from './mall/chapter1-progression-v142.js';
import {installChapter1TraversalV143} from './mall/chapter1-traversal-v143.js';
import {installChapter1AtmosphereV144} from './mall/chapter1-atmosphere-v144.js';
import {installChapter1DecoyTagsV145} from './mall/chapter1-decoy-tags-v145.js';
import {installChapter1DecoyResponseV146} from './mall/chapter1-decoy-response-v146.js';
import {installChapter1FirstPeekDecoyV147} from './mall/chapter1-first-peek-decoy-v147.js';
import {installChapter1RestartWitnessV148} from './mall/chapter1-restart-v148.js';
import {installChapter1HuntPacingV149} from './mall/chapter1-hunt-pacing-v149.js';
import {installChapter1StaffBelongingsV150} from './mall/chapter1-staff-belongings-v150.js';
import {installChapter1StaffInspectionV151} from './mall/chapter1-staff-inspection-v151.js';
import {patchStoryStaffRecognitionV151} from './mall/staff-recognition-source-v151.mjs';
import {patchChapterHandoffVoiceV152} from './mall/chapter-handoff-voice-v152.mjs';
import {patchDialogueV247,installDialogueAudioV247,prepareDialogueV247} from './mall/dialogue-runtime-v247.mjs?v=269';
import {patchBelowGradeV250} from './mall/below-grade-overhaul-v250.mjs?v=271';
import {installBelowGradeSceneV260} from './mall/below-grade-v260.js?v=270';
import {installSecurityChapter3V265,installGroundWallGapSealerV268} from './mall/security-chapter3-v265.js?v=271';
import {openEvidenceOverlayV269} from './mall/evidence-overlay-v269.js?v=269';
import {openCctvTerminalV271} from './mall/cctv-terminal-v271.js?v=271';
import {paceOriginalDecoyBeepV146} from './mall/chapter1-decoy-response-v146.mjs';
// Deployment loader for The Attendant: Pinewood Mall.
// Runtime bundle stays immutable; authored room and world-prop overrides live in /patches.
bindGraphicsMenuV175();
const PARTS=[
  './bundle2/part-01.txt','./bundle2/part-02.txt','./bundle2/part-03.txt',
  './bundle2/p4-1.txt','./bundle2/p4-2.txt','./bundle2/p4-3.txt','./bundle2/p4-4.txt','./bundle2/p4-5.txt',
  './bundle2/p5-1.txt','./bundle2/p5-2.txt','./bundle2/p5-3.txt','./bundle2/p5-4.txt','./bundle2/p5-5.txt'
];
const UNIFIED_MALL_V70_PATCH='./patches/unified-mall-v70.js.txt';
const WORLD_PATCH='./patches/worldprops-v1.js.txt';
const INDUSTRIAL_PATCH='./patches/industrial-cc0-v1.js.txt';
const VISUAL_FIX_PATCH='./patches/visual-fixes-v1.js.txt';
const STORE_PATCH='./patches/store-polish-v2.js.txt';
const SYSTEMS_PATCH='./patches/systems-polish-v3.js.txt';
const RELIABILITY_PATCH='./patches/reliability-v4.js.txt';
const STATUS_PATCH='./patches/status-lights-v5.js.txt';
const AUDIO_PATCH='./patches/audio-immersion-v6.js.txt';
const ELEVATOR_PATCH='./patches/elevator-rebuild-v7.js.txt';
const FOUNTAIN_PATCH='./patches/fountain-rebuild-v8.js.txt';
const CASSETTE_PATCH='./patches/cassette-castle-rebuild-v9.js.txt';
const FOOD_PATCH='./patches/foodcourt-v3.js.txt';
const POSTER_PATCH='./patches/poster-polish-v10.js.txt';
const FOOTSTEP_PATCH='./patches/footstep-mix-v11.js.txt';
const POSTER_DIVERSITY_PATCH='./patches/poster-diversity-v12.js.txt';
const CASSETTE_V13_PATCH='./patches/cassette-castle-rebuild-v13.js.txt';
const CASSETTE_V14_PATCH='./patches/cassette-castle-rebuild-v14.js.txt';
const LOCAL_ASSETS_PATCH='./patches/local-assets-v15.js.txt';
const RETAIL_V16_PATCH='./patches/retail-geometry-v16.js.txt';
const STORY_V17_PATCH='./patches/story-foundation-v17.js.txt';
const CHAPTER1_V18_PATCH='./patches/chapter1-story-v18.js.txt';
const PCAS_V19_PATCH='./patches/pcas-voice-v19.js.txt';
const CHAPTER1_V20_PATCH='./patches/chapter1-pcas-escalation-v20.js.txt';
const CHAPTER2_V21_PATCH='./patches/chapter2-below-grade-v21.js.txt';
const CHAPTER3_V22_PATCH='./patches/chapter3-eyes-security-v22.js.txt';
const CHAPTER3_V22B_PATCH='./patches/chapter3-east-wing-handoff-v22b.js.txt';
const CHAPTER3_V22C_PATCH='./patches/chapter3-security-readability-v22c.js.txt';
const CHAPTER3_V22D_PATCH='./patches/chapter3-security-readability-v22d.js.txt';
const CHAPTER4_V23_PATCH='./patches/chapter4-east-wing-v23.js.txt';
const CHAPTER4_V23B_PATCH='./patches/chapter4-east-wing-readability-v23b.js.txt';
const CHAPTER5_V24_PATCH='./patches/chapter5-accountability-v24.js.txt';
const CHAPTER6_V25_PATCH='./patches/chapter6-last-shift-v25.js.txt';
const PRODUCTION_READABILITY_V26_PATCH='./patches/production-readability-v26.js.txt';
const AUDIO_DIRECTION_V27_PATCH='./patches/audio-direction-v27.js.txt';
const FREIGHT_ELEVATOR_V28_PATCH='./patches/freight-elevator-reliability-v28.js.txt';
const ARCADE_V30_PATCH='./patches/arcade-rebuild-v30.js.txt';
const PCAS_VOICE_MANIFEST='./assets/audio/pa/manifest.json';
const CHARACTER_VOICE_MANIFEST='./assets/audio/characters/manifest.json';
const LOCAL_ASSETS_MANIFEST='./assets/vendor/runtime/manifest.json';

async function getText(url){
  const r=await fetch(url,{cache:'no-store'});
  if(!r.ok)throw new Error(`Failed to load ${url}: HTTP ${r.status}`);
  return await r.text();
}

async function decodeSource(){
  const payload=(await Promise.all(PARTS.map(getText))).map(s=>s.trim()).join('');
  const bytes=Uint8Array.from(atob(payload),c=>c.charCodeAt(0));
  if('DecompressionStream' in window){
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return await new Response(stream).text();
  }
  const {ungzip}=await import('./vendor/pako/pako.esm.mjs');
  return new TextDecoder().decode(ungzip(bytes));
}

function normalizeImports(source){
  return source
    .replace(/import \{ GLTFLoader \} from ['"][^'"]*\/GLTFLoader\.js['"];?/,"import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';")
    .replace(/import \{ EffectComposer \} from ['"][^'"]*\/EffectComposer\.js['"];?/,"import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';")
    .replace(/import \{ RenderPass \} from ['"][^'"]*\/RenderPass\.js['"];?/,"import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';")
    .replace(/import \{ UnrealBloomPass \} from ['"][^'"]*\/UnrealBloomPass\.js['"];?/,"import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';");

}

async function applyWorldProps(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyWorldPropsV1 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyWorldPropsV1!=='function')throw new Error('World Props v1 patch did not export its patch function.');return mod.applyWorldPropsV1(source);}finally{URL.revokeObjectURL(patchUrl);}
}
async function applyIndustrialCc0(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyIndustrialCc0V1 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyIndustrialCc0V1!=='function')throw new Error('Industrial CC0 v1 patch did not export its patch function.');return mod.applyIndustrialCc0V1(source);}finally{URL.revokeObjectURL(patchUrl);}
}
async function applyVisualFixes(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyVisualFixesV1 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyVisualFixesV1!=='function')throw new Error('Visual Fixes v1 patch did not export its patch function.');return mod.applyVisualFixesV1(source);}finally{URL.revokeObjectURL(patchUrl);}
}
async function applyStorePolish(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyStorePolishV2 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyStorePolishV2!=='function')throw new Error('Store Polish v2 patch did not export its patch function.');return mod.applyStorePolishV2(source);}finally{URL.revokeObjectURL(patchUrl);}
}
async function applySystemsPolish(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applySystemsPolishV3 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applySystemsPolishV3!=='function')throw new Error('Systems Polish v3 patch did not export its patch function.');return mod.applySystemsPolishV3(source);}finally{URL.revokeObjectURL(patchUrl);}
}
async function applyReliability(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyReliabilityV4 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyReliabilityV4!=='function')throw new Error('Reliability v4 patch did not export its patch function.');return mod.applyReliabilityV4(source);}finally{URL.revokeObjectURL(patchUrl);}
}
async function applyStatusLights(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyStatusLightsV5 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyStatusLightsV5!=='function')throw new Error('Status Lights v5 patch did not export its patch function.');return mod.applyStatusLightsV5(source);}finally{URL.revokeObjectURL(patchUrl);}
}
async function applyAudioImmersion(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyAudioImmersionV6 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyAudioImmersionV6!=='function')throw new Error('Audio Immersion v6 patch did not export its patch function.');return mod.applyAudioImmersionV6(source);}finally{URL.revokeObjectURL(patchUrl);}
}
async function applyElevatorRebuild(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyElevatorRebuildV7 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyElevatorRebuildV7!=='function')throw new Error('Elevator Rebuild v7 patch did not export its patch function.');return mod.applyElevatorRebuildV7(source);}finally{URL.revokeObjectURL(patchUrl);}
}
async function applyFountainRebuild(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyFountainRebuildV8 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyFountainRebuildV8!=='function')throw new Error('Fountain Rebuild v8 patch did not export its patch function.');return mod.applyFountainRebuildV8(source);}finally{URL.revokeObjectURL(patchUrl);}
}
async function applyCassetteCastleRebuild(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyCassetteCastleRebuildV9 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyCassetteCastleRebuildV9!=='function')throw new Error('Cassette Castle Rebuild v9 patch did not export its patch function.');return mod.applyCassetteCastleRebuildV9(source);}finally{URL.revokeObjectURL(patchUrl);}
}
async function applyPosterPolish(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyPosterPolishV10 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyPosterPolishV10!=='function')throw new Error('Poster Polish v10 patch did not export its patch function.');return mod.applyPosterPolishV10(source);}finally{URL.revokeObjectURL(patchUrl);}
}
async function applyFootstepMix(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyFootstepMixV11 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyFootstepMixV11!=='function')throw new Error('Footstep Mix v11 patch did not export its patch function.');return mod.applyFootstepMixV11(source);}finally{URL.revokeObjectURL(patchUrl);}
}
async function applyPosterDiversity(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyPosterDiversityV12 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyPosterDiversityV12!=='function')throw new Error('Poster Diversity v12 patch did not export its patch function.');return mod.applyPosterDiversityV12(source);}finally{URL.revokeObjectURL(patchUrl);}
}
async function applyCassetteCastleV13(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyCassetteCastleRebuildV13 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyCassetteCastleRebuildV13!=='function')throw new Error('Cassette Castle Rebuild v13 patch did not export its patch function.');return mod.applyCassetteCastleRebuildV13(source);}finally{URL.revokeObjectURL(patchUrl);}
}
async function applyCassetteCastleV14(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyCassetteCastleRebuildV14 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyCassetteCastleRebuildV14!=='function')throw new Error('Cassette Castle Rebuild v14 patch did not export its patch function.');return mod.applyCassetteCastleRebuildV14(source);}finally{URL.revokeObjectURL(patchUrl);}
}
async function applyLocalAssetsV15Runtime(source,patchText,manifest){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyLocalAssetsV15 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyLocalAssetsV15!=='function')throw new Error('Local Assets v15 patch did not export its patch function.');return mod.applyLocalAssetsV15(source,manifest);}finally{URL.revokeObjectURL(patchUrl);}
}
async function applyRetailGeometryV16Runtime(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyRetailGeometryV16 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyRetailGeometryV16!=='function')throw new Error('Retail Geometry v16 patch did not export its patch function.');return mod.applyRetailGeometryV16(source);}finally{URL.revokeObjectURL(patchUrl);}
}
async function applyStoryFoundationV17Runtime(source,patchText,storyData){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyStoryFoundationV17 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyStoryFoundationV17!=='function')throw new Error('Story Foundation v17 patch did not export its patch function.');return mod.applyStoryFoundationV17(source,storyData);}finally{URL.revokeObjectURL(patchUrl);}
}
async function applyChapter1StoryV18Runtime(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyChapter1StoryV18 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyChapter1StoryV18!=='function')throw new Error('Chapter 1 Story v18 patch did not export its patch function.');return mod.applyChapter1StoryV18(source);}finally{URL.revokeObjectURL(patchUrl);}
}
async function applyPcasVoiceV19Runtime(source,patchText,manifest){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyPcasVoiceV19 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyPcasVoiceV19!=='function')throw new Error('PCAS Voice v19 patch did not export its patch function.');return mod.applyPcasVoiceV19(source,manifest);}finally{URL.revokeObjectURL(patchUrl);}
}
async function applyChapter1PcasEscalationV20Runtime(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyChapter1PcasEscalationV20 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyChapter1PcasEscalationV20!=='function')throw new Error('Chapter 1 PCAS Escalation v20 patch did not export its patch function.');return mod.applyChapter1PcasEscalationV20(source);}finally{URL.revokeObjectURL(patchUrl);}
}

async function applyChapter2BelowGradeV21Runtime(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyChapter2BelowGradeV21 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyChapter2BelowGradeV21!=='function')throw new Error('Chapter 2 Below Grade v21 patch did not export its patch function.');return mod.applyChapter2BelowGradeV21(source);}finally{URL.revokeObjectURL(patchUrl);}
}

async function applyChapter3EyesSecurityV22Runtime(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyChapter3EyesSecurityV22 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyChapter3EyesSecurityV22!=='function')throw new Error('Chapter 3 Eyes in Security v22 patch did not export its patch function.');return mod.applyChapter3EyesSecurityV22(source);}finally{URL.revokeObjectURL(patchUrl);}
}

async function applyChapter3EastWingHandoffV22BRuntime(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyChapter3EastWingHandoffV22B };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyChapter3EastWingHandoffV22B!=='function')throw new Error('Chapter 3 East Wing handoff v22b patch did not export its patch function.');return mod.applyChapter3EastWingHandoffV22B(source);}finally{URL.revokeObjectURL(patchUrl);}
}

async function applyChapter3SecurityReadabilityV22CRuntime(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyChapter3SecurityReadabilityV22C };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyChapter3SecurityReadabilityV22C!=='function')throw new Error('Chapter 3 Security readability v22c patch did not export its patch function.');return mod.applyChapter3SecurityReadabilityV22C(source);}finally{URL.revokeObjectURL(patchUrl);}
}

async function applyChapter3SecurityReadabilityV22DRuntime(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyChapter3SecurityReadabilityV22D };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyChapter3SecurityReadabilityV22D!=='function')throw new Error('Chapter 3 Security readability v22d patch did not export its patch function.');return mod.applyChapter3SecurityReadabilityV22D(source);}finally{URL.revokeObjectURL(patchUrl);}
}

async function applyChapter4EastWingV23Runtime(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyChapter4EastWingV23 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyChapter4EastWingV23!=='function')throw new Error('Chapter 4 The East Wing v23 patch did not export its patch function.');return mod.applyChapter4EastWingV23(source);}finally{URL.revokeObjectURL(patchUrl);}
}

async function applyChapter4EastWingReadabilityV23BRuntime(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyChapter4EastWingReadabilityV23B };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyChapter4EastWingReadabilityV23B!=='function')throw new Error('Chapter 4 East Wing readability v23b patch did not export its patch function.');return mod.applyChapter4EastWingReadabilityV23B(source);}finally{URL.revokeObjectURL(patchUrl);}
}

async function applyChapter5AccountabilityV24Runtime(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyChapter5AccountabilityV24 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyChapter5AccountabilityV24!=='function')throw new Error('Chapter 5 Accountability v24 patch did not export its patch function.');return mod.applyChapter5AccountabilityV24(source);}finally{URL.revokeObjectURL(patchUrl);}
}

async function applyChapter6LastShiftV25Runtime(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyChapter6LastShiftV25 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyChapter6LastShiftV25!=='function')throw new Error('Chapter 6 Last Shift v25 patch did not export its patch function.');return mod.applyChapter6LastShiftV25(source);}finally{URL.revokeObjectURL(patchUrl);}
}

async function applyProductionReadabilityV26Runtime(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyProductionReadabilityV26 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyProductionReadabilityV26!=='function')throw new Error('Production readability v26 patch did not export its patch function.');return mod.applyProductionReadabilityV26(source);}finally{URL.revokeObjectURL(patchUrl);}
}

async function applyAudioDirectionV27Runtime(source,patchText,manifest){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyAudioDirectionV27 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyAudioDirectionV27!=='function')throw new Error('Audio Direction v27 patch did not export its patch function.');return mod.applyAudioDirectionV27(source,manifest);}finally{URL.revokeObjectURL(patchUrl);}
}
async function applyFreightElevatorReliabilityV28Runtime(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyFreightElevatorReliabilityV28 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyFreightElevatorReliabilityV28!=='function')throw new Error('Freight Elevator Reliability v28 patch did not export its patch function.');return mod.applyFreightElevatorReliabilityV28(source);}finally{URL.revokeObjectURL(patchUrl);}
}

async function applyArcadeRebuildV30Runtime(source,patchText){
  const patchUrl=URL.createObjectURL(new Blob([patchText+'\nexport { applyArcadeRebuildV30 };\n'],{type:'text/javascript'}));
  try{const mod=await import(patchUrl);if(typeof mod.applyArcadeRebuildV30!=='function')throw new Error('Sunburst Arcade v30 patch did not export its patch function.');return mod.applyArcadeRebuildV30(source);}finally{URL.revokeObjectURL(patchUrl);}
}


function replaceFoodCourt(source,replacement){
  const start=source.indexOf('async function buildFoodCourt(world){');
  const end=source.indexOf('async function buildMusic(world){',start);
  if(start<0||end<0)throw new Error('Food Court runtime markers missing. Refusing to boot a stale layout.');
  const patched=source.slice(0,start)+replacement.trim()+'\n\n'+source.slice(end);
  const section=patched.slice(start,start+replacement.length+32);
  if(!section.includes("'qTableRound'")||!section.includes("'qChair'"))throw new Error('Food Court new furniture is missing.');
  if(section.includes("placeModel(world.root,'table'")||section.includes("placeModel(world.root,'chair'"))throw new Error('Retired Food Court table/chair models detected.');
  if(!section.includes('frontL=')||!section.includes('frontR=')||!section.includes('doorway jambs'))throw new Error('Food Court wall coverage verification failed.');
  if(section.includes('THREE.RepeatWrapping'))throw new Error('Repeating Food Court wallpaper detected. Refusing to boot.');
  if(!section.includes('THREE.ClampToEdgeWrapping'))throw new Error('Food Court wall texture is not clamped edge-to-edge.');
  return patched;
}

async function preflightThree(){
  for(const [name,specifier] of [
    ['three','three'],['GLTFLoader','three/addons/loaders/GLTFLoader.js'],
    ['EffectComposer','three/addons/postprocessing/EffectComposer.js'],
    ['RenderPass','three/addons/postprocessing/RenderPass.js'],
    ['UnrealBloomPass','three/addons/postprocessing/UnrealBloomPass.js']
  ]){
    try{await import(specifier);}catch(cause){const err=new Error(`Three.js dependency failed at ${name}: ${cause?.message||cause}`);err.cause=cause;throw err;}
  }
}

try{
  await preflightThree();
  const [base,worldPatch,industrialPatch,visualFixPatch,storePatch,systemsPatch,reliabilityPatch,statusPatch,audioPatch,elevatorPatch,fountainPatch,cassettePatch,foodPatch,posterPatch,footstepPatch,posterDiversityPatch,cassetteV13Patch,cassetteV14Patch,localAssetsPatch,retailV16Patch,storyV17Patch,chapter1V18Patch,pcasV19Patch,chapter1V20Patch,chapter2V21Patch,chapter3V22Patch,chapter3V22BPatch,chapter3V22CPatch,chapter3V22DPatch,chapter4V23Patch,chapter4V23BPatch,chapter5V24Patch,chapter6V25Patch,productionReadabilityV26Patch,audioDirectionV27Patch,freightElevatorV28Patch,arcadeV30Patch,pcasVoiceManifestText,characterVoiceManifestText,localAssetsManifestText,storyModule]=await Promise.all([
    decodeSource(),getText(WORLD_PATCH),getText(INDUSTRIAL_PATCH),getText(VISUAL_FIX_PATCH),getText(STORE_PATCH),getText(SYSTEMS_PATCH),getText(RELIABILITY_PATCH),getText(STATUS_PATCH),getText(AUDIO_PATCH),getText(ELEVATOR_PATCH),getText(FOUNTAIN_PATCH),getText(CASSETTE_PATCH),getText(FOOD_PATCH),getText(POSTER_PATCH),getText(FOOTSTEP_PATCH),getText(POSTER_DIVERSITY_PATCH),getText(CASSETTE_V13_PATCH),getText(CASSETTE_V14_PATCH),getText(LOCAL_ASSETS_PATCH),getText(RETAIL_V16_PATCH),getText(STORY_V17_PATCH),getText(CHAPTER1_V18_PATCH),getText(PCAS_V19_PATCH),getText(CHAPTER1_V20_PATCH),getText(CHAPTER2_V21_PATCH),getText(CHAPTER3_V22_PATCH),getText(CHAPTER3_V22B_PATCH),getText(CHAPTER3_V22C_PATCH),getText(CHAPTER3_V22D_PATCH),getText(CHAPTER4_V23_PATCH),getText(CHAPTER4_V23B_PATCH),getText(CHAPTER5_V24_PATCH),getText(CHAPTER6_V25_PATCH),getText(PRODUCTION_READABILITY_V26_PATCH),getText(AUDIO_DIRECTION_V27_PATCH),getText(FREIGHT_ELEVATOR_V28_PATCH),getText(ARCADE_V30_PATCH),getText(PCAS_VOICE_MANIFEST),getText(CHARACTER_VOICE_MANIFEST),getText(LOCAL_ASSETS_MANIFEST),import('./story/story-data.js')
  ]);
  const worldSource=await applyWorldProps(normalizeImports(base),worldPatch);
  const industrialSource=await applyIndustrialCc0(worldSource,industrialPatch);
  const visualSource=await applyVisualFixes(industrialSource,visualFixPatch);
  const storeSource=await applyStorePolish(visualSource,storePatch);
  const systemsSource=await applySystemsPolish(storeSource,systemsPatch);
  const reliabilitySource=await applyReliability(systemsSource,reliabilityPatch);
  const statusSource=await applyStatusLights(reliabilitySource,statusPatch);
  const audioSource=await applyAudioImmersion(statusSource,audioPatch);
  const elevatorSource=await applyElevatorRebuild(audioSource,elevatorPatch);
  const fountainSource=await applyFountainRebuild(elevatorSource,fountainPatch);
  const cassetteSource=await applyCassetteCastleRebuild(fountainSource,cassettePatch);
  const foodSource=replaceFoodCourt(cassetteSource,foodPatch);
  const posterSource=await applyPosterPolish(foodSource,posterPatch);
  const footstepSource=await applyFootstepMix(posterSource,footstepPatch);
  const posterDiversitySource=await applyPosterDiversity(footstepSource,posterDiversityPatch);
  const cassetteV13Source=await applyCassetteCastleV13(posterDiversitySource,cassetteV13Patch);
  const cassetteV14Source=await applyCassetteCastleV14(cassetteV13Source,cassetteV14Patch);
  const localAssetsManifest=JSON.parse(localAssetsManifestText);
  const localAssetsV15Source=await applyLocalAssetsV15Runtime(cassetteV14Source,localAssetsPatch,localAssetsManifest);
  const retailV16Source=await applyRetailGeometryV16Runtime(localAssetsV15Source,retailV16Patch);
  const storyV17Source=await applyStoryFoundationV17Runtime(retailV16Source,storyV17Patch,storyModule.STORY_DATA_V17);
  const chapter1V18Source=await applyChapter1StoryV18Runtime(storyV17Source,chapter1V18Patch);
  const pcasVoiceManifest=JSON.parse(pcasVoiceManifestText);
  const characterVoiceManifest=JSON.parse(characterVoiceManifestText);
  const pcasV19Source=await applyPcasVoiceV19Runtime(chapter1V18Source,pcasV19Patch,pcasVoiceManifest);
  const chapter1V20Source=await applyChapter1PcasEscalationV20Runtime(pcasV19Source,chapter1V20Patch);
  const chapter2V21Source=await applyChapter2BelowGradeV21Runtime(chapter1V20Source,chapter2V21Patch);
  const chapter3V22Source=await applyChapter3EyesSecurityV22Runtime(chapter2V21Source,chapter3V22Patch);
  const chapter3V22BSource=await applyChapter3EastWingHandoffV22BRuntime(chapter3V22Source,chapter3V22BPatch);
  const chapter3V22CSource=await applyChapter3SecurityReadabilityV22CRuntime(chapter3V22BSource,chapter3V22CPatch);
  const chapter3V22DSource=await applyChapter3SecurityReadabilityV22DRuntime(chapter3V22CSource,chapter3V22DPatch);
  const chapter4V23Source=await applyChapter4EastWingV23Runtime(chapter3V22DSource,chapter4V23Patch);
  const chapter4V23BSource=await applyChapter4EastWingReadabilityV23BRuntime(chapter4V23Source,chapter4V23BPatch);
  const chapter5V24Source=await applyChapter5AccountabilityV24Runtime(chapter4V23BSource,chapter5V24Patch);
  const chapter6V25Source=await applyChapter6LastShiftV25Runtime(chapter5V24Source,chapter6V25Patch);
  const productionReadabilityV26Source=await applyProductionReadabilityV26Runtime(chapter6V25Source,productionReadabilityV26Patch);
  const freightElevatorV28Source=await applyFreightElevatorReliabilityV28Runtime(productionReadabilityV26Source,freightElevatorV28Patch);
  const arcadeV30Source=await applyArcadeRebuildV30Runtime(freightElevatorV28Source,arcadeV30Patch);
  const audioDirectionV27Source=await applyAudioDirectionV27Runtime(arcadeV30Source,audioDirectionV27Patch,characterVoiceManifest);
  const v70PatchText=await getText(UNIFIED_MALL_V70_PATCH);
  const v70PatchUrl=URL.createObjectURL(new Blob([v70PatchText+'\nexport {applyUnifiedMallV70};\n'],{type:'text/javascript'}));
  let unifiedSource;
  try{
    const v70=await import(v70PatchUrl);
    unifiedSource=v70.applyUnifiedMallV70(audioDirectionV27Source);
  }finally{URL.revokeObjectURL(v70PatchUrl);}
  // V137: restore the exact original physical service-key pickup before the
  // terminal source emitter. Keep the established sourceURL loader signature
  // unchanged for all downstream audio and six-chapter source safeguards.
  unifiedSource=restoreChapter1PickupV137(unifiedSource);
  unifiedSource=restoreChapter1StealthPickupsV139(unifiedSource);
  unifiedSource=paceOriginalDecoyBeepV146(unifiedSource);
  // V151: scoped existing V17 PEOPLE save-state method, no new save format.
  unifiedSource=patchStoryStaffRecognitionV151(unifiedSource);
  // V152: do not let old Renee/PCAS speech leak into a new original chapter.
  unifiedSource=patchChapterHandoffVoiceV152(unifiedSource);
  unifiedSource=patchAttendantSourceV184(unifiedSource);
  unifiedSource=patchAttendantAudioV210(unifiedSource);
  unifiedSource=patchStrideSourceV200(unifiedSource);
  unifiedSource=patchDeathSourceV218(unifiedSource);
  unifiedSource=patchDialogueV247(unifiedSource);
  unifiedSource=patchBelowGradeV250(unifiedSource);
  // V111 is the renderer both the film and the game use. Its selected
  // publication or explicit same-browser Builder preview persists across
  // chapters without touching chapter events or the immutable game bundle.
  window.__PINEWOOD_V70_BRIDGE__={
   installDialogueAudioV247,prepareDialogueV247,openEvidenceOverlayV269,openCctvTerminalV271,
   prepareConcourseV202,
   updatePlayerStrideV200:(game,distance,dt,sprint,holding,moving)=>updatePlayerStrideV200(game,distance,dt,sprint,holding,moving,window.matchMedia('(prefers-reduced-motion: reduce)').matches),
   resetPlayerStrideV200,
   yieldLoadingV194:yieldToBrowserV194,
   prepareLoadingV194:game=>{const gate=installLoadingRenderGateV194(game,findComposerV176(game));if(gate&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('architectureQA'))window.__PINEWOOD_LOADING_V194_QA__=gate;},
   renderPinewoodV69:async args=>{
    const started=performance.now();
    const recovery=performanceModeV166();
    const localQA=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('architectureQA');
    const query=new URLSearchParams(location.search);
    const compareAttached=localQA&&query.has('assemblyAttached');
    const detached=!query.has('builderPreview')&&!compareAttached;
    await preloadWrappedV184();
    const building=await assembleGameplayMallV168(args,{enabled:detached,build:renderAuthoredPinewoodV111,prepare:building=>{
     const architecture=building.architectureV164;
     if(detached&&architecture)architecture.rebindRenderLightBudget();
     if(recovery&&building.authored.source==='published'){
      // Full architecture remains mounted; only rendering cost is reduced.
      // Keep a larger light/visibility envelope for the detailed property.
      architecture?.setRenderLightBudgetEnabled(false);
      const budget=mountGameplayBudgetV167(building,args.scene,architecture?{slots:16,fixtureDistance:60,vestibuleVisibility:true}:{});
      const dispose=building.dispose.bind(building);
      building.gameplayBudgetV167=budget;
      building.setGameplayBudgetV169=v=>{budget.setEnabled(v);architecture?.setRenderLightBudgetEnabled(!v);};
      building.dispose=()=>{budget.dispose();dispose();};
     }
    }});
    mountRetailHidingV186(building,args.chapter??1);
    window.__PINEWOOD_V70_BRIDGE__.activeAuthored=building.authored;
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('architectureQA')){
     let meshes=0,lights=0,instances=0;building.group.traverse(o=>{if(o.isMesh){meshes++;if(o.isInstancedMesh)instances+=o.count;}if(o.isPointLight)lights++;});
     window.__PINEWOOD_V164_RUNTIME_QA__={version:building.architectureV164?.version??163,loadMs:performance.now()-started,mountMs:building.architectureV164?.mountMs??0,meshes,lights,instances,manifest:building.architectureV164?.manifest??null,loadStages:building.loadStagesV167??null,get gameplayBudget(){return building.gameplayBudgetV167?.getState()??null;},get renderLightBudget(){return building.architectureV164?.getRenderLightBudget()??null;}};
     if(building.gameplayBudgetV167)window.__PINEWOOD_PERFORMANCE_V167_QA__={setEnabledForTest:v=>building.setGameplayBudgetV169(v),getState:()=>building.gameplayBudgetV167.getState()};
    }
    return building;
   },
   buildGameplayLayoutV70:args=>applyAuthoredCollidersV111(
    buildGameplayLayoutV70(args),window.__PINEWOOD_V70_BRIDGE__.activeAuthored
   ),
   eyeHeightOnMezzStairV70,
   relocateStoryV70:async args=>{
    const result=relocateStoryV70(args);
    args.game.belowGradeV253?.dispose?.();
    args.game.belowGradeV253=args.game.levelIndex===1?installBelowGradeSceneV260(args.game,args.layout,args.THREE):null;
    args.game.groundGapSealerV268?.dispose?.();
    args.game.groundGapSealerV268=args.layout.level==='G'?installGroundWallGapSealerV268(args.game,args.layout,args.THREE):null;
    args.game.securityV265?.dispose?.();
    args.game.securityV265=args.game.levelIndex===2?installSecurityChapter3V265(args.game,args.layout,args.THREE):null;
    if(args.game.belowGradeV253?.ready){
     const loadText=document.getElementById('loadText');
     if(loadText)loadText.textContent='Loading Below Grade machinery & concrete…';
     await args.game.belowGradeV253.ready;
    }
    if(args.game.securityV265?.ready){
     const loadText=document.getElementById('loadText');
     if(loadText)loadText.textContent='Loading Pinewood Security & CCTV feeds…';
     await args.game.securityV265.ready;
    }
    // V269: Decode ALL CC0 SFX and synthesize ALL chapter dialogue lines inside #loadingScreen
    // so Frame 1 after "Begin Shift" has zero audio-decode or voice-synth stutter.
    try{
     const loadText=document.getElementById('loadText');
     if(loadText)loadText.textContent='Preloading chapter audio & dispatch channels…';
     args.audio?.ensure?.();
     if(args.audio?.preloadPromise){
      await Promise.race([args.audio.preloadPromise,new Promise(r=>setTimeout(r,6000))]);
     }
     await args.audio?.prewarmChapterDialogueV263?.(args.game.levelIndex);
    }catch(_){}
    applyGameRenderBudgetV166(args.game.renderer,{recovery:performanceModeV166()});
    const composerV176=findComposerV176(args.game);
    if(performanceModeV166())installComposerSyncV176(args.game.renderer,composerV176);
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('architectureQA')){
     const profile=args.game.renderer.userData.analogV175;
     window.__PINEWOOD_GRAPHICS_V175_QA__={getState:()=>({...profile.getState(),composer:composerV176?{targets:[composerV176.renderTarget1,composerV176.renderTarget2].map(t=>[t.width,t.height]),ratio:composerV176._pixelRatio}:null,scene:window.__PINEWOOD_PERFORMANCE_V167_QA__?.getState()}),setProfileForTest:p=>{profile.setProfileForTest(p);syncComposerV176(args.game.renderer,composerV176);}};
    }
    installNorthstarTraversalV162(args.game,descendToExitV70);
    installVestibuleDoorGameplayV112(args.game);
    // This wraps only Chapter 1 objective/exit gameplay; chapter 2-6 remain unchanged.
    installChapter1WorkOrderV137(args.game);
    installChapter1CircuitLightsV138(args.game);
    if(args.game.levelIndex===0){
     installChapter1StealthV139(args.game);
     installChapter1RecoveryV140(args.game);
     installChapter1WallPanelsV141(args.game);
     installChapter1ProgressionV142(args.game);
     installChapter1TraversalV143(args.game);
     installChapter1AtmosphereV144(args.game);
     installChapter1DecoyTagsV145(args.game);
     installChapter1DecoyResponseV146(args.game);
     installChapter1FirstPeekDecoyV147(args.game);
     installChapter1RestartWitnessV148(args.game);
     installChapter1HuntPacingV149(args.game);
     installChapter1StaffBelongingsV150(args.game);
     installChapter1StaffInspectionV151(args.game);
    }
    installWrappedAttendantV184(args.game,args.audio);
    installDeathV218(args.game,args.audio);
    installPlayerSweepV213(args.game);
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('collisionQA')){
     const game=args.game;
     window.__PINEWOOD_COLLISION_V213_QA__={
      auditAll(){return [1,2,3,4,5,6].map(ch=>{const l=applyAuthoredCollidersV111(buildGameplayLayoutV70({chapter:ch}),game.mallV70.authored);reconcileFixturesV213(l,game.mallV70);return {chapter:ch,level:l.level,count:l.colliders.length,spawn:l.canStand(l.spawn.x,l.spawn.z),report:l.collisionAuditV213};});},
      fountain(){if(game.mallLayoutV70.level!=='G')throw Error('Ground floor required');
       const p=game.controls.yaw.position,old=p.clone(),f=FOUNTAIN_V213,r=f.rimRadius+f.rimTube;
       const result={centerStandable:game.world.canStand(f.x,f.z),centerNav:game.world.navPassable(f.x,f.z),approaches:[]};
       try{for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){
        const x=f.x+dx*(r+1.15),z=f.z+dz*(r+1.15);
        if(!game.world.canStand(x,z))continue;p.set(x,old.y,z);
        game.tryMove(-dx*3,-dz*3);result.approaches.push({start:[x,z],end:[p.x,p.z],distance:Math.hypot(p.x-f.x,p.z-f.z)});
       }}finally{p.copy(old);}
       return result;
      }
     };
    }
    // Read-only, opt-in automated desktop handoff probe. Not a game API.
    if(new URLSearchParams(location.search).has('vestibuleQA')){
     const game=args.game;
     window.__PINEWOOD_V112_QA__={
      // Interactive source-door regression uses deterministic placement ONLY
      // in local desktop CI. Public Pages exposes the original read-only QA.
      ...(location.hostname==='127.0.0.1'||location.hostname==='localhost'?{
       setPositionForTest(x,z){
        if(![x,z].every(Number.isFinite)||Math.abs(x)>100||Math.abs(z)>150)
         throw Error('Invalid local-only door QA position');
        game.controls.yaw.position.x=x;game.controls.yaw.position.z=z;
       }
      }:{}),
      ...(['127.0.0.1','localhost'].includes(location.hostname)?{
       getLobbyForTest(){
        const layer=window.__PINEWOOD_LOBBY_V180__,root=layer?.root;
        if(!root||game.levelIndex!==0)return null;
        root.updateWorldMatrix(true,true);
        const machines=layer.manifest.machines.map(f=>{const o=root.getObjectByName(f.id);let meshes=0;o?.traverse(v=>{if(v.isMesh)meshes++});return {...f,meshes,collision:!game.world.canStand(o.position.x,o.position.z)};});
        return {...layer.manifest,machines,outerBlocked:!game.world.canStand(-10.5,-22.5),innerOpen:game.world.canStand(-10.5,-28.2),openMallSamples:[-15,-12,-9,-6,-3,0,3,6].map(x=>({x,open:game.world.canStand(x,-43)})),openInnerSamples:[-15,-13,-10,-8,-6].map(x=>({x,open:game.world.canStand(x,-28.2)})),boardMeshes:root.getObjectByName('v182_interior_boarded_face')?.children.map(o=>({name:o.name,x:o.position.x,y:o.position.y,z:o.position.z,w:o.geometry?.parameters?.width,h:o.geometry?.parameters?.height,rotation:o.rotation.z}))||[]};
       },
       setLobbyViewForTest(view){
        const views={entry:[-10.5,-33,Math.PI],vestibule:[-10.5,-24,0],vending:[-13,-32,Math.PI/2],seating:[.8,-34.8,-Math.PI/2],lobby:[-2,-40,2.55]};
        const v=views[view];if(!v||!game.world.canStand(v[0],v[1]))throw Error('Invalid actual lobby view '+view);
        game.controls.yaw.position.set(v[0],1.7,v[1]);game.controls.yaw.rotation.y=v[2];game.controls.pitch.rotation.x=-.025;return this.getLobbyForTest();
       },
       traverseLobbyForTest(){
        game.controls.yaw.position.set(-10.5,1.7,-30);
        for(let i=0;i<20;i++)game.tryMove(0,.15);
        const inner=game.controls.yaw.position.z;
        for(let i=0;i<40;i++)game.tryMove(0,.15);
        return {inner,outer:game.controls.yaw.position.z};
       },
       viewMassageClusterV204(side=1){
        const cluster=game.mallV70.publicDressingV203?.manifest.cluster;
        if(!cluster||game.levelIndex!==0)throw Error('Missing actual chair station');
        const {x,z}=cluster.center,dx=Math.sin(cluster.yaw),dz=Math.cos(cluster.yaw);
        const px=x+dx*side*cluster.viewDistance,pz=z+dz*side*cluster.viewDistance;
        if(!game.world.canStand(px,pz))throw Error('V204 approach obstructed');
        game.controls.yaw.position.set(px,1.7,pz);game.controls.yaw.rotation.y=Math.atan2(px-x,pz-z);game.controls.pitch.rotation.x=-.08;
        return {cluster,blocked:cluster.chairs.map(c=>!game.world.canStand(c.x,c.z)),approachOpen:true};
       },
       getFreightForTest(){return game.freightLandingV172?.state()??null;},
       setFreightViewForTest(){game.controls.yaw.position.set(15.5,1.7,-113);game.controls.yaw.rotation.y=-Math.PI/2;game.controls.pitch.rotation.x=0;},
       advanceFreightOpeningForTest(){
        if(game.levelIndex!==0||game.exitObject?.userData?.state!=='opening')return game.freightLandingV172?.state();
        for(let i=0;i<80&&game.exitObject.userData.state==='opening';i++)game.updateElevator(1/60);
        return game.freightLandingV172?.state();
       },
       boardFreightForTest(){
        const s=game.freightLandingV172?.state();if(!s?.platformReady||s.doorBlocked)throw Error('Actual freight platform not open');
        game.controls.yaw.position.set(17,1.7,-113);
        for(let i=0;i<19;i++)game.tryMove(.15,0);
        const x=game.controls.yaw.position.x;game.updateElevator(.016);
        return {x,state:game.exitObject.userData.state};
       },
       getElevatorPiecesForTest(){
        const cab=game.exitObject?.userData?.cab;
        return (cab?.children||[]).filter(o=>o.userData?.elevatorPieceV170==='elevatorFloor').map(o=>({
         center:o.position.toArray(),scale:o.scale.toArray(),planar:o.userData.planarSourceV170,
         meshes:(()=>{let n=0;o.traverse(v=>{if(v.isMesh)n++;});return n;})()
        }));
       }
      }:{}),
      getState:()=>{
      const p=game.controls?.yaw?.position;
      return {chapter:game.levelIndex+1,x:p?.x,y:p?.y,z:p?.z,concoursePrewarm:game.concoursePrewarmV202??null,
       yaw:game.controls?.yaw?.rotation?.y,pitch:game.controls?.pitch?.rotation?.x??0,
       door:game.mallV70?.vestibuleDoorV112?.state,
       blocker:game.world?.colliders?.find(c=>c.id==='vestibule-inner-fire-door-v112')||null};
     }};
    }
    return result;
   },
   descendToExitV70,
   VISUAL_VIEWPOINTS_V70,CCTV_FEEDS_V70
  };
  const source=unifiedSource+'\n//# sourceURL=pinewood-runtime.js\n';
  const moduleUrl=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
  try{await import(moduleUrl);}finally{URL.revokeObjectURL(moduleUrl);}
}catch(err){
  console.error('Pinewood game bundle failed to start',err);if(err?.cause)console.error('Underlying module error',err.cause);if(err?.stack)console.error(err.stack);
  const status=document.getElementById('assetStatus');if(status)status.textContent=`Game failed to start: ${err?.message||err}`;
}