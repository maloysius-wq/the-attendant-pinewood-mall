import * as THREE from '../../vendor/three/build/three.module.js';
import {renderAuthoredPinewoodV111} from '../../mall/authored-scene-v111.js';
import {mountArchitectureBayV164} from '../../mall/render-architecture-bay-v164.js';
import {mountArchitectureAtriumV164} from '../../mall/render-architecture-atrium-v164.js';
import {mountArchitectureStorefrontsV164} from '../../mall/render-architecture-storefronts-v164.js';
import {mountArchitectureInteriorsV164} from '../../mall/render-architecture-interiors-v164.js';
import {mountArchitectureEastWingV164} from '../../mall/render-architecture-east-wing-v164.js';
import {mountArchitectureServiceV164} from '../../mall/render-architecture-service-v164.js';
import {mountArchitectureSectionV164} from '../../mall/render-architecture-section-v164.js';
import {mountArchitectureExteriorV164} from '../../mall/render-architecture-exterior-v164.js';
import {makeOpeningScene} from '../../opening/scene.js';
import {installAbandonedFacadeV65} from '../../opening/facade-v65.js';
import {enlargeImportedLandscapeV64} from '../../opening/landscape-scale-v64.js';
import {getCinematicFrontWallV90} from '../../builder/room-wall-layout-v90.mjs';
import {mountArchitectureLightingV164} from '../../mall/render-architecture-lighting-v164.js';
const cinematicViews=new Set(["arrivalSeat","arrivalWalk","frontElevation","frontOblique","serviceApproach","keypadActual","entryActual","handoffActual","frontRoof","annexExterior","rearRoof"]);
const views={arrivalSeat:[[-10.33,1.22,17.42],[2,2.9,-22]],arrivalWalk:[[1.4,1.73,-1.5],[-10.5,13.13,-22]],frontElevation:[[0,3,22],[0,7,-22.5]],frontOblique:[[-43,4,7],[-10.5,7,-22.5]],serviceApproach:[[8.05,1.73,-13],[12,2,-22]],keypadActual:[[13.25,1.63,-20.73],[13.65,1.37,-21.72]],entryActual:[[12.07,1.71,-23.4],[12,2.4,-40]],handoffActual:[[12.5,1.7,-32.75],[12.5,1.7,-50.75]],frontRoof:[[35,24,0],[-10.5,12.8,-29]],annexExterior:[[101,10,-25],[86,4,-42]],rearRoof:[[67,25,-142],[39,8.5,-105]],upperWest:[[0,1.72,-61],[-11,9.2,-69]],upperEast:[[0,1.72,-83],[11,9,-86]],overlook:[[0,7.12,-98],[0,5,-70]],adminHall:[[17,7.12,-98],[47,7.8,-98]],adminOffice:[[31.5,7.12,-91],[39,7.7,-85]],basementSpine:[[11,-2.58,-111],[11,-1.5,-83]],basementRelay:[[-34,-2.58,-100],[-24,-1.6,-88]],basementCross:[[-12,-2.58,-105],[25,-1.6,-105]],stairBelow:[[32,-2.58,-114],[32,0.5,-108]],stairUpper:[[51,7.12,-103],[51,3.4,-109]],northService:[[-5,1.72,-114],[7,2.6,-115]],freightService:[[15.3,1.72,-111.8],[20,2.5,-113]],securityService:[[40,1.72,-103.5],[37,2.6,-109]],securityStair:[[35.5,1.72,-106],[32,2.4,-111]],receivingService:[[54,1.72,-102.5],[51,2.6,-109]],trainingService:[[67,1.72,-102.5],[77,2.5,-103]],breakService:[[67,1.72,-92],[80.5,2.5,-92]],lockerService:[[67,1.72,-81],[82,2.5,-81]],exitService:[[68,1.72,-42],[86,2.5,-42]],eastConnector:[[24,1.72,-99],[45,2.6,-99]],seamOld:[[39,1.72,-99],[51,2.6,-99]],seamNew:[[53,1.72,-99],[43,2.65,-99]],spineNorth:[[60.5,1.72,-96],[60.5,2.6,-105]],spineSouth:[[60.5,1.72,-96],[60.5,2.65,-65]],trainingApproach:[[59.5,1.72,-103],[65,2.85,-101]],northstarJunction:[[60.5,1.72,-69],[65,2.8,-61.5]],exitJunction:[[60.5,1.72,-49],[65,2.6,-41]],spineReverse:[[60.5,1.72,-39],[60.5,2.65,-76]],walk:[[-20,1.72,-50],[-20,2.9,-65]],front:[[-21,1.72,-59.5],[-29,3.35,-59.5]],atrium:[[0,1.72,-56],[-13.5,4.6,-60]],ceiling:[[-19,1.72,-58],[-13.4,5.1,-62]],reverse:[[-20,1.72,-70],[-20,2.8,-55]],roof:[[0,1.72,-55],[0,13.9,-78]],fountain:[[0,1.72,-62],[0,2.9,-71]],north:[[0,1.72,-106],[0,5.0,-75]],roofExterior:[[30,25,-39],[0,12.8,-79]],westNorth:[[-20,1.72,-101],[-20,3.3,-76]],westSouth:[[-20,1.72,-47],[-20,3.2,-76]],eastSouth:[[20,1.72,-46],[20,3.2,-72]],eastNorth:[[20,1.72,-104],[20,3.2,-76]],eastFront:[[20,1.72,-70.5],[29,3.4,-70.5]],galleryJunction:[[3,1.72,-87],[20,4.7,-88]],cassetteFront:[[-19,1.72,-81.5],[-29,2.8,-81.5]],arcadeFront:[[-19,1.72,-98.5],[-29,2.8,-98.5]],eastDepartmentFront:[[19,1.72,-52],[29,2.8,-52]],foodCourtFront:[[19,1.72,-88.5],[29,2.8,-88.5]],northstarFront:[[57.3,1.72,-61.5],[65,2.35,-61.5]],northstarSign:[[59,1.72,-54.8],[65,2.85,-54.8]],fallowOblique:[[-20,1.72,-53],[-29,2.8,-61]],fallowInside:[[-30.4,1.72,-60.5],[-43,3.0,-60.5]],fallowRear:[[-44,1.72,-60.5],[-29,3.2,-60.5]],cassetteInside:[[-30.4,1.72,-81.5],[-43,3.1,-81.5]],arcadeInside:[[-30.4,1.72,-98.5],[-43,2.8,-98.5]],eastInside:[[30.4,1.72,-52],[44,3.1,-52]],videoInside:[[30.4,1.72,-70.5],[44,3.1,-70.5]],foodInside:[[30.4,1.72,-88.5],[42,3.2,-88.5]],foodSide:[[35.5,1.72,-88.5],[35.5,3.4,-95]],northstarInside:[[66.4,1.72,-61.5],[83,4.7,-61.5]],northstarHigh:[[75,1.72,-61.5],[79,6.9,-70]]};
const state={ready:false,errors:[],view:'walk',enabled:true,fill:true,power:'restored'};
const api={getState:()=>({...state}),setView,setEnabled,setFill,setComparison,setPower,getPower:()=>lighting?.getPower()};window.__PINEWOOD_ARCHITECTURE_V164__=api;
const host=document.querySelector('#view'),status=document.querySelector('#status'),scene=new THREE.Scene();
scene.background=new THREE.Color(0x111b1b);scene.fog=new THREE.FogExp2(0x111b1b,.005);
const camera=new THREE.PerspectiveCamera(69,1,.06,650),fill=new THREE.PointLight(0xe5e8d6,95,35,2);
camera.add(fill);scene.add(camera);
const surveyAmbient=new THREE.AmbientLight(0xdce4df,.38);scene.add(surveyAmbient);
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16;host.prepend(renderer.domElement);
let bay=null,atrium=null,storefronts=null,interiors=null,eastWing=null,service=null,section=null,exterior=null,lighting=null,stage=null,building=null,frontWalls=[];
function draw(){
 const useOpening=stage&&cinematicViews.has(state.view);
 const active=useOpening?stage.scene:scene;
 if(building){
  if(building.group.parent!==active)active.add(building.group);
  building.facade.group.visible=!useOpening;
  for(const o of frontWalls)o.visible=!useOpening;
 }
 if(camera.parent!==active)active.add(camera);
 if(surveyAmbient.parent!==active)active.add(surveyAmbient);
 if(useOpening){const opened=state.view==='entryActual';stage.pivot.rotation.y=opened?-Math.PI*.48:0;stage.accessPad.update(opened?1:0);}
 fill.intensity=state.fill?(['arrivalSeat','keypadActual'].includes(state.view)?3:95):0;
 surveyAmbient.intensity=state.fill?(['arrivalSeat','keypadActual'].includes(state.view)?.12:.38):0;
 renderer.render(active,camera);
}
function resize(){camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,host.clientHeight);draw()}
function setView(id){if(!views[id])throw Error('Unknown architecture view');state.view=id;camera.position.set(...views[id][0]);camera.lookAt(...views[id][1]);document.querySelector('#shot').value=id;draw()}
function setEnabled(v){state.enabled=!!v;bay?.setEnabled(v);atrium?.setEnabled(v);storefronts?.setEnabled(v);interiors?.setEnabled(v);eastWing?.setEnabled(v);service?.setEnabled(v);section?.setEnabled(v);exterior?.setEnabled(v);lighting?.setEnabled(v);const b=document.querySelector('#toggle');b.textContent='Reconstruction '+(v?'ON':'OFF');b.setAttribute('aria-pressed',String(!!v));draw()}
function setComparison({view,fill,enabled,power=state.power}){state.view=view;state.fill=fill;state.enabled=enabled;bay?.setEnabled(enabled);atrium?.setEnabled(enabled);storefronts?.setEnabled(enabled);interiors?.setEnabled(enabled);eastWing?.setEnabled(enabled);service?.setEnabled(enabled);section?.setEnabled(enabled);exterior?.setEnabled(enabled);lighting?.setEnabled(enabled);state.power=power;lighting?.setPower(power);document.querySelector('#power').value=power;const coords=views[view];if(!coords)throw Error('Unknown view');camera.position.set(...coords[0]);camera.lookAt(...coords[1]);fillLight(fill);document.querySelector('#shot').value=view;const t=document.querySelector('#toggle');t.textContent='Reconstruction '+(enabled?'ON':'OFF');t.setAttribute('aria-pressed',String(enabled));draw();}
function fillLight(v){fill.intensity=v?95:0;surveyAmbient.intensity=v?.38:0;const b=document.querySelector('#light');b.textContent='Inspection fill '+(v?'ON':'OFF');b.setAttribute('aria-pressed',String(!!v));}
function setFill(v){state.fill=!!v;fill.intensity=v?95:0;surveyAmbient.intensity=v?.38:0;const b=document.querySelector('#light');b.textContent='Inspection fill '+(v?'ON':'OFF');b.setAttribute('aria-pressed',String(!!v));draw()}
function setPower(mode){state.power=mode;lighting?.setPower(mode);document.querySelector('#power').value=mode;draw();}
document.querySelector('#power').onchange=e=>setPower(e.target.value);
document.querySelector('#shot').onchange=e=>setView(e.target.value);
document.querySelector('#toggle').onclick=()=>setEnabled(!state.enabled);
document.querySelector('#light').onclick=()=>setFill(!state.fill);
window.addEventListener('resize',resize);resize();setView('walk');
try{
 if(new URLSearchParams(location.search).has('builderPreview'))throw Error('Private Builder preview prohibited');
 stage=makeOpeningScene({useImportedLandscape:true,useAbandonedFacade:true});
 const [environment,facade]=await Promise.all([stage.assetReady,installAbandonedFacadeV65(stage)]);
 if(environment.state!=='ready'||facade.state!=='ready')throw Error('Actual opening exterior incomplete');
 enlargeImportedLandscapeV64(stage,environment);
 building=await renderAuthoredPinewoodV111({scene,chapter:1,automaticLighting:false,frontWallReady:getCinematicFrontWallV90(stage)});
 building.group.traverse(o=>{if(o.userData?.boundary?.id?.startsWith('front_original_'))frontWalls.push(o);});
 if(frontWalls.length<2)throw Error('Actual duplicate front walls missing');
 state.source=building.authored.getState().source;
 if(state.source!=='published')throw Error('Architecture review requires published baseline');
 bay=mountArchitectureBayV164(building);atrium=mountArchitectureAtriumV164(building);storefronts=mountArchitectureStorefrontsV164(building);interiors=mountArchitectureInteriorsV164(building);eastWing=mountArchitectureEastWingV164(building);service=mountArchitectureServiceV164(building);section=mountArchitectureSectionV164(building);exterior=mountArchitectureExteriorV164(building,stage);lighting=mountArchitectureLightingV164(building);state.manifest={...bay.manifest,atrium:atrium.manifest,storefronts:storefronts.manifest,interiors:interiors.manifest,eastWing:eastWing.manifest,service:service.manifest,section:section.manifest,exterior:exterior.manifest,lighting:lighting.manifest};
 state.ready=true;status.textContent='';setEnabled(state.enabled);setFill(state.fill);setView(state.view);
}catch(e){state.errors.push(String(e.stack||e));status.textContent=String(e.message||e);console.error(e);}
