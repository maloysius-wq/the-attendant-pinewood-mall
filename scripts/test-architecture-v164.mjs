import test from 'node:test';
import assert from 'node:assert/strict';
import {surveyArchitectureV164} from '../mall/architecture-survey-v164.mjs';
import {architectureBayV164,validateArchitectureBayV164} from '../mall/architecture-bay-v164.mjs';
import {buildGameplayLayoutV70} from '../mall/gameplay-layout-v70.mjs';
test('actual source survey retains all rooms and identifies vertical intersections',()=>{
 const s=surveyArchitectureV164();assert.equal(s.roomCount,41);assert.equal(s.evidenceIds.length,9);
 assert.equal(s.levels.length,3);assert.ok(s.verticalConflicts.length>0);assert.ok(s.groundCeilingSections.some(c=>c.room==='west_gallery'&&Math.abs(c.underside-5.19)<.001));
});
test('prototype overhead stays clear and column cladding stays inside existing bases',()=>{
 const p=architectureBayV164();assert.deepEqual(validateArchitectureBayV164(p),[]);assert.ok(p.length>150);
 assert.equal(p.filter(x=>x.mat==='lens').length,3);const nav=buildGameplayLayoutV70({chapter:1});
 for(const [x,z] of [[-20,-53],[-20,-59],[-20,-66],[-25,-60]])assert.ok(nav.canStand(x,z));
});

import {architectureAtriumV164,validateArchitectureAtriumV164,ATRIUM_V164} from '../mall/architecture-atrium-v164.mjs';
test('raised roof carries glazing on five existing paired column rows, all services remain overhead',()=>{
 const p=architectureAtriumV164();assert.deepEqual(validateArchitectureAtriumV164(p),[]);
 assert.equal(p.section.trusses,5);assert.ok(p.panels.length>=192);assert.equal(p.lights.length,5);
 assert.deepEqual(p.section.opening,[-8,8,-106,-45]);
 assert.equal(ATRIUM_V164.fountain.outer,5.57);assert.ok(ATRIUM_V164.fountain.copingTop<=.83);
});

import {constructPhysicalShell,mezzStairFloorOpeningV164,northAnnexRoofProjectionV164,employeeExitApronV164,validatePhysicalShell,isSegmentBlocked} from '../mall/physical-shell-v67.mjs';
import {architectureGalleriesV164,validateArchitectureGalleriesV164} from '../mall/architecture-galleries-v164.mjs';
test('both full-length galleries are measured against actual ceiling and column geometry',()=>{
 const shell=constructPhysicalShell({level:'G',chapter:1}),p=architectureGalleriesV164(shell);
 assert.deepEqual(validateArchitectureGalleriesV164(p,shell),[]);
 assert.equal(p.area,2430);assert.equal(p.sections.length,12);assert.equal(p.parts.filter(q=>q.kind==='column').length,54);
 assert.ok(p.parts.length>1800);assert.ok(p.faces.length>0);assert.equal(p.lights.length,p.parts.filter(q=>q.mat==='lens').length);assert.ok(p.lights.length<=12);
 const nav=buildGameplayLayoutV70({chapter:1});for(const x of [-20,20])for(const z of [-53,-66,-79,-92,-105])assert.ok(nav.canStand(x,z));
});

import {architectureStorefrontsV164,validateArchitectureStorefrontsV164} from '../mall/architecture-storefronts-v164.mjs';
test('seven individual storefronts retain full apertures, glazing and sign aspect',()=>{
 const shell=constructPhysicalShell({level:'G',chapter:1}),p=architectureStorefrontsV164(shell);
 assert.deepEqual(validateArchitectureStorefrontsV164(p,shell),[]);
 assert.equal(p.fronts.length,7);assert.ok(p.parts.length>250);assert.equal(p.signs.length,1);
 for(const f of p.fronts){assert.ok(Math.abs(f.entryWidth-4.2)<.0001);assert.equal(f.entryHeight,3.6);assert.ok(f.signRetained&&f.glazingRetained);}
 assert.ok(p.fronts.find(f=>f.room==='annex_anchor').visibleHeadroom===3.36);
});

import {architectureInteriorsV164,validateArchitectureInteriorsV164,retailCeilingFinishesV164} from '../mall/architecture-interiors-v164.mjs';
test('seven distinct interior profiles preserve the original ceiling and fitted lamp positions',()=>{
 const shell=constructPhysicalShell({level:'G',chapter:1}),p=architectureInteriorsV164(shell);
 assert.deepEqual(validateArchitectureInteriorsV164(p,shell),[]);
 assert.equal(p.rooms.length,7);assert.equal(p.area,2461);assert.equal(p.sourceFixtures,35);
 assert.equal(p.lights.length,2);assert.ok(p.parts.length>80);assert.ok(p.faces.length>20);
 assert.ok(p.rooms.find(r=>r.id==='annex_anchor').underside>7.5);
});

test('coincident retail undersides receive one thin finish, not another slab',()=>{
 const G=constructPhysicalShell({level:'G',chapter:1}),M=constructPhysicalShell({level:'M1',chapter:1});
 const finishes=retailCeilingFinishesV164(G,M);
 assert.equal(finishes.length,1);
 const f=finishes[0];assert.equal(f.room,'food_court');assert.equal(f.coincidentArea,243);
 assert.deepEqual([f.x1,f.x2,f.z1,f.z2],[29,46,-97,-80]);
 assert.ok(Math.abs(f.underside-f.y-.012)<1e-6);
 assert.ok(Math.abs(f.y-5.198)<1e-6);
});

import {architectureEastWingV164,validateEastWingV164} from '../mall/architecture-east-wing-v164.mjs';
test('actual East Wing seam and spine retain source apertures, fixtures and full staff lane',()=>{
 const G=constructPhysicalShell({level:'G',chapter:4}),p=architectureEastWingV164(G);
 assert.deepEqual(validateEastWingV164(p,G),[]);
 assert.equal(p.area,747);assert.deepEqual(p.rooms.map(r=>r.area),[108,639]);
 assert.equal(p.sourceFixtures,8);assert.equal(p.workingFixtures,5);assert.equal(p.deadFixtures,3);
 assert.equal(p.sourceCabinets,3);assert.equal(p.sourceSigns,5);assert.equal(p.connectors.length,2);
 assert.ok(p.parts.length>25);assert.ok(p.faces.length>3);
 assert.ok(p.parts.every(q=>q.y-q.h/2>=3.08));
 assert.equal(p.rooms[0].portalCount,4);assert.equal(p.rooms[1].portalCount,7);
 const nav=buildGameplayLayoutV70({chapter:4});for(const z of [-103,-99,-91,-83,-75,-67,-59,-51,-43,-37])assert.ok(nav.canStand(60.5,z),'original lane '+z);
});

import {architectureServiceV164,validateServiceV164} from '../mall/architecture-service-v164.mjs';
test('eight service rooms preserve all three real shaft apertures and five source service cells',()=>{
 const G=constructPhysicalShell({level:'G',chapter:6}),p=architectureServiceV164(G);
 assert.deepEqual(validateServiceV164(p,G),[]);
 assert.equal(p.area,1594);assert.equal(p.rooms.length,8);assert.ok(Math.abs(p.ceilingArea-(1594-52.248))<.001);
 assert.equal(p.sourceCells,5);assert.equal(p.sourceCabinets,5);
 assert.ok(p.parts.length>50);assert.ok(p.faces.length>15);
 const forced=[{x1:65,x2:85,z1:-108,z2:-97,y1:3.1,y2:3.4}];
 const blocked=architectureServiceV164(G,forced);assert.deepEqual(validateServiceV164(blocked,G,forced),[]);
 assert.equal(blocked.parts.filter(q=>q.room==='training_t04').length,0);
});

import {architectureSectionV164,validateSectionV164} from '../mall/architecture-section-v164.mjs';
test('measured section removes actual redundant slab and masonry volumes without changing walkable floors',()=>{
 const shells=['G','B1','M1'].map(level=>constructPhysicalShell({level,chapter:6}));
 const before=JSON.stringify(shells),q=architectureSectionV164(shells);
 assert.deepEqual(validateSectionV164(q,shells),[]);assert.equal(JSON.stringify(shells),before);
 assert.equal(q.overlapArea,387);assert.ok(Math.abs(q.removedSlabVolume-66.78)<.001);
 assert.equal(q.pairs.length,7);assert.equal(q.stairs.length,1);assert.equal(q.finishes.length,shells.filter(s=>s.level!=='G').reduce((n,s)=>n+s.ceilings.length,0));
 assert.ok(q.parts.filter(b=>b.id.startsWith('freight_')).every(b=>b.x1>=18.5&&b.x2<=22.5&&b.z1>=-115.8&&b.z2<=-110.5));
 assert.ok(q.slabs.find(s=>s.room==='east_gallery').pieces.some(b=>Math.abs(b.top-b.bottom-.02)<.001));
});

test('Stage 8 correction supports freight at original roof and bounds administrative edge closures outside all original floors',()=>{
 const shells=['G','B1','M1'].map(level=>constructPhysicalShell({level,chapter:6}));
 const q=architectureSectionV164(shells);
 assert.deepEqual(validateSectionV164(q,shells),[]);
 assert.equal(q.edgeClosures.length,7);assert.equal(q.shaftRoofY,12.8);
 assert.equal(q.hallFixtures.length,10);assert.equal(q.hallFixtures.filter(f=>f.on).length,8);
 assert.equal(q.parts.find(p=>p.id==='freight_north').top,12.8);
});

import {architectureExteriorV164,validateExteriorV164} from '../mall/architecture-exterior-v164.mjs';
test('exterior source reconciliation preserves the original entry, parking, handoff and roof section',()=>{
 const G=constructPhysicalShell({level:'G',chapter:6}),p=architectureExteriorV164(G);
 assert.deepEqual(validateExteriorV164(p,G),[]);
 assert.equal(p.paint.stalls,196);assert.equal(p.opening.width,1.78);
 assert.equal(p.handoff.z,-32.75);assert.equal(p.envelope.length,20);
 assert.equal(p.front.filter(b=>b.id.startsWith('front_pier_')).length,30);
 assert.ok(p.faces.every(f=>G.walls.some(w=>w.id===f.id)));
});

test('exterior weather headers close only above the actual openings; paving is outside the original and annex footprint',()=>{
 const G=constructPhysicalShell({level:'G',chapter:6}),q=architectureExteriorV164(G);
 assert.deepEqual(validateExteriorV164(q,G),[]);
 assert.equal(q.headers.length,2);assert.equal(q.aprons.length,5);
 const exit=q.headers.find(b=>b.id==='employee_exit_header');
 assert.equal(exit.bottom,2.5);assert.equal(exit.top,8.5);
 assert.equal(q.headers.find(b=>b.id==='expansion_weather_header').bottom,8.5);
});

import {reviewPowerV164,weatherRegionsV164,validateWeatherV164,RETIRED_MARKERS_V164,independentTuningV164} from '../mall/architecture-lighting-v164.mjs';
test('localized wear is bounded by measured rooms and review power reuses the exact V138 circuit ratios',()=>{
 const w=weatherRegionsV164();assert.equal(w.length,17);assert.deepEqual(validateWeatherV164(w),[]);
 assert.equal(RETIRED_MARKERS_V164.length,5);
 assert.equal(reviewPowerV164('initial').A.light,.16/4.5);
 assert.equal(reviewPowerV164('AB').C.light,.16/4.5);
 assert.equal(reviewPowerV164('AB').B.lens,1);
 assert.equal(reviewPowerV164('restored').C.light,1);
 assert.throws(()=>reviewPowerV164('D'));
 assert.equal(independentTuningV164('unidentified',0),null);
 const G=constructPhysicalShell({level:'G',chapter:6}),s=architectureServiceV164(G);
 assert.equal(s.lights.filter(l=>l.room==='security').length,1);
 assert.deepEqual(validateServiceV164(s,G),[]);
});

test('long B1 source ceiling plates have four additional attached lights while dead story rooms stay dead',()=>{
 const shells=['G','B1','M1'].map(level=>constructPhysicalShell({level,chapter:6}));
 const p=architectureSectionV164(shells);
 assert.deepEqual(validateSectionV164(p,shells),[]);
 const extra=p.lights.filter(l=>l.id.startsWith('circulation_'));
 assert.equal(extra.length,4);
 for(const l of extra){
  const c=shells.find(s=>s.level==='B1').ceilings.find(c=>l.id.endsWith(c.id));
  assert.ok(c&&['b1_spine','b1_cross'].includes(c.room));
  assert.ok(l.x-.66>=c.x1&&l.x+.66<=c.x2&&l.z-.28>=c.z1&&l.z+.28<=c.z2);
  assert.ok(Math.abs(l.y-(c.y-c.thickness/2-.21))<1e-5);
 }
 assert.ok(p.lights.every(l=>!l.id.includes('flooded_walk')&&!l.id.includes('eli_chase')));
 assert.equal(independentTuningV164('v126_real_mounted_dim_fluorescent_emission_original',4).gain,1.65);
});

test('Stage 11B M1 landing physically meets the real final tread and shares its opening with navigation',()=>{
 const M=constructPhysicalShell({level:'M1',chapter:6}),G=constructPhysicalShell({level:'G',chapter:6});
 const stair=G.stairs.find(s=>s.id==='receiving_r12__m1_stair'),last=stair.steps.at(-1);
 const hole=mezzStairFloorOpeningV164(),edge=last.z+last.depth/2;
 assert.ok(Math.abs(hole.z2-edge)<1e-6);
 assert.equal(hole.z2,-104.7);assert.equal(last.y,M.y);
 assert.deepEqual(validatePhysicalShell(M),[]);
 const landing=M.floorPlates.find(f=>f.x1<=last.x-last.w/2&&f.x2>=last.x+last.w/2&&Math.abs(f.z1-edge)<1e-6);
 assert.ok(landing,'physical floor joins tread with no gap');
 assert.equal(landing.y,last.y);assert.ok(landing.z2>=-104);
 for(const f of M.floorPlates)assert.ok(Math.min(f.x2,hole.x2)-Math.max(f.x1,hole.x1)<=1e-6||Math.min(f.z2,hole.z2)-Math.max(f.z1,hole.z1)<=1e-6,'shaft not capped');
 for(const chapter of [5,6]){
  const nav=buildGameplayLayoutV70({chapter});
  const collision=nav.colliders.find(c=>c.id==='mezz-stair-void');
  assert.deepEqual([collision.minX,collision.maxX,collision.minZ,collision.maxZ],[hole.x1,hole.x2,hole.z1,hole.z2]);
  assert.ok(nav.canStand(last.x,-104.3),'walkable landing with player clearance');
  assert.ok(!nav.canStand(last.x,-105),'unreleased shaft remains blocked');
  assert.ok(nav.canStand(last.x,-103),'canonical arrival remains usable');
 }
});

test('Stage 11B preserves actual V116 staff enclosure and builds only missing B1 cross edges',()=>{
 const G=constructPhysicalShell({level:'G',chapter:4}),B=constructPhysicalShell({level:'B1',chapter:2});
 assert.deepEqual(validatePhysicalShell(G),[]);assert.deepEqual(validatePhysicalShell(B),[]);
 for(const [shell,chapter,id,axis,at,start,end] of [[B,2,'v164_b1_cross_north','z',-108,-37,6],[B,2,'v164_b1_cross_west','x',-37,-108,-102]]){
  const w=shell.walls.find(w=>w.id===id),nav=buildGameplayLayoutV70({chapter});
  assert.ok(w);assert.deepEqual([w.axis,w.at,w.start,w.end],[axis,at,start,end]);
  assert.ok(nav.colliders.some(c=>c.id===id));
  const m=(start+end)/2,a=axis==='x'?{x:at-.5,z:m}:{x:m,z:at-.5},b=axis==='x'?{x:at+.5,z:m}:{x:m,z:at+.5};
  assert.ok(isSegmentBlocked(shell,a,b));assert.ok(nav.blocked(axis==='x'?at:m,axis==='x'?m:at));
 }
 const nav=buildGameplayLayoutV70({chapter:4});
 assert.equal(G.walls.filter(w=>w.id.startsWith('v164_spine_')).length,0);
 for(let z=-96.75;z<-34;z+=.5){
  assert.ok(G.walls.some(w=>w.axis==='x'&&w.at===56&&w.bottom<=0&&w.top>=2.5&&w.start<=z&&w.end>=z),'real V116 west enclosure '+z);
  assert.ok(nav.blocked(56,z),'existing shutter or wall collision '+z);
 }
 for(let x=56.25;x<65;x+=.5)
  assert.ok(G.walls.some(w=>w.axis==='z'&&w.at===-105&&w.bottom<=0&&w.top>=2.5&&w.start<=x&&w.end>=x),'real boiler plant enclosure '+x);
 for(const z of [-103,-99,-91,-83,-75,-67,-59,-51,-43,-37])assert.ok(nav.canStand(60.5,z));
});
test('Stage 11B measured M1 north projection is roofed and enclosed with no additional walkable room',()=>{
 const G=constructPhysicalShell({level:'G',chapter:6}),M=constructPhysicalShell({level:'M1',chapter:6});
 const r=northAnnexRoofProjectionV164();
 assert.deepEqual([r.x1,r.x2,r.z1,r.z2,r.y],[56,80,-116,-115,8.5]);
 assert.ok(G.roofs.some(q=>q.type===r.type&&q.x1===r.x1&&q.z1===r.z1));
 assert.ok(G.roofs.filter(q=>q.type!==r.type).every(q=>Math.min(q.x2,r.x2)-Math.max(q.x1,r.x1)<=0||Math.min(q.z2,r.z2)-Math.max(q.z1,r.z1)<=0));
 const wall=M.walls.find(w=>w.id==='v164_m1_north_exterior');
 assert.deepEqual([wall.at,wall.start,wall.end,wall.bottom,wall.top],[-116,56,80,5.4,8.5]);
 assert.ok(buildGameplayLayoutV70({chapter:6}).colliders.some(c=>c.id===wall.id));
 const e=architectureExteriorV164(G);
 assert.deepEqual(validateExteriorV164(e,G),[]);
 assert.ok(e.envelope.some(p=>p.id==='annex_projection_north'&&p.x1===56&&p.x2===80&&p.z1<-116&&p.z2>-116));
 assert.ok(!e.envelope.some(p=>p.id==='annex_rear_roof'));
 assert.deepEqual(validatePhysicalShell(M),[]);
});

test('Stage 11B all seven accepted M1 edge closures have one canonical physical mesh source and correct collision role',()=>{
 const shells=['G','B1','M1'].map(level=>constructPhysicalShell({level,chapter:6}));
 const M=shells.find(s=>s.level==='M1'),nav=buildGameplayLayoutV70({chapter:6}),q=architectureSectionV164(shells);
 assert.deepEqual(validatePhysicalShell(M),[]);assert.deepEqual(validateSectionV164(q,shells),[]);
 assert.equal(q.edgeClosures.length,7);
 for(const b of q.edgeClosures){
  const w=M.walls.find(w=>w.id===b.sourceWallId);
  assert.ok(w);assert.equal(M.walls.filter(o=>o.id===w.id).length,1);
  assert.ok(!q.parts.some(p=>p.id===b.id),'no duplicate review mesh');
  const x=(b.x1+b.x2)/2,z=(b.z1+b.z2)/2;
  if(b.bottom===M.y){
   assert.ok(nav.colliders.some(c=>c.id===w.id),'walk-height wall must collide');
   assert.ok(nav.blocked(x,z));
   assert.ok(isSegmentBlocked(M,{x,z:z-.5},{x,z:z+.5}));
  }else{
   assert.equal(w.role,'lintel');
   assert.ok(!nav.colliders.some(c=>c.id===w.id),'overhead infill must not be a new walk blocker');
  }
 }
 assert.ok(nav.canStand(51,-103));assert.ok(nav.canStand(20,-98));
});

test('Stage 11B actual exit apron supports all released walk cells and weather headers remain overhead',()=>{
 const G=constructPhysicalShell({level:'G',chapter:6}),p=employeeExitApronV164();
 const a=G.floorPlates.find(f=>f.id===p.id);
 assert.deepEqual(a,p);
 assert.ok(G.floorPlates.filter(f=>f.id!==p.id).every(f=>Math.min(f.x2,p.x2)-Math.max(f.x1,p.x1)<=1e-6||Math.min(f.z2,p.z2)-Math.max(f.z1,p.z1)<=1e-6));
 const unlocked=buildGameplayLayoutV70({chapter:6,level:'G'}),locked=buildGameplayLayoutV70({chapter:4});
 for(let x=86;x<=89;x++)for(let z=-43;z<=-41;z++){
  const key=x+','+z;
  assert.equal(unlocked.tags.get(key),'east_employee_exit_apron');
  assert.ok(x>=p.x1&&x<=p.x2&&z>=p.z1&&z<=p.z2);
  assert.ok(locked.tags.get(key)!=='east_employee_exit_apron');
 }
 assert.ok(unlocked.canStand(89,-42));
 const ext=architectureExteriorV164(G);
 for(const h of ext.headers){
  const w=G.walls.find(w=>w.id===h.sourceWallId);
  assert.ok(w&&w.role==='lintel'&&w.bottom>=2.5);
  assert.ok(!unlocked.colliders.some(c=>c.id===w.id));
 }
 assert.ok(!isSegmentBlocked(G,{x:85.5,z:-42},{x:86.5,z:-42}));
 assert.ok(!isSegmentBlocked(G,{x:46.5,z:-99},{x:47.5,z:-99}));
 assert.deepEqual(validatePhysicalShell(G),[]);
});

import * as THREE from '../vendor/three/build/three.module.js';
import {mountArchitectureLightBudgetV164} from '../mall/render-architecture-light-budget-v164.js';
test('V164 light budget culls only zero or finite off-frustum point lights and restores exact visibility',()=>{
 const scene=new THREE.Scene(),other=new THREE.Scene(),group=new THREE.Group();scene.add(group);
 const camera=new THREE.PerspectiveCamera(60,1,.1,100);camera.updateMatrixWorld(true);
 let before=0,after=0;const b=()=>before++,a=()=>after++;scene.onBeforeRender=b;scene.onAfterRender=a;
 function lamp(x,z,distance,intensity=1){const o=new THREE.PointLight(0xffffff,intensity,distance);o.position.set(x,0,z);group.add(o);return o;}
 const near=lamp(0,-10,3),edge=lamp(7,-10,3),off=lamp(100,-10,3),infinite=lamp(100,-10,0),shadow=lamp(100,-10,3),zero=lamp(0,-10,3,0),retired=lamp(0,-10,3);
 shadow.castShadow=true;retired.visible=false;
 const budget=mountArchitectureLightBudgetV164({group},{stage:{scene:other}});
 scene.updateMatrixWorld(true);scene.onBeforeRender(null,scene,camera,null);
 assert.equal(before,1);assert.ok(near.visible&&edge.visible&&infinite.visible&&shadow.visible);
 assert.equal(off.visible,false);assert.equal(zero.visible,false);assert.equal(retired.visible,false);
 assert.deepEqual(budget.getState(),{total:7,frames:1,eligible:6,kept:4,culled:1,zero:1});
 scene.onAfterRender(null,scene,camera,null);assert.equal(after,1);assert.ok(off.visible&&zero.visible);assert.equal(retired.visible,false);
 assert.equal(off.intensity,1);assert.equal(off.distance,3);assert.equal(zero.intensity,0);
 other.add(group);other.updateMatrixWorld(true);other.onBeforeRender(null,other,camera,null);assert.equal(off.visible,false);
 other.onAfterRender(null,other,camera,null);assert.equal(off.visible,true);
 budget.setEnabled(false);other.onBeforeRender(null,other,camera,null);assert.equal(off.visible,true);other.onAfterRender(null,other,camera,null);
 budget.dispose();assert.equal(scene.onBeforeRender,b);assert.equal(scene.onAfterRender,a);assert.ok(off.visible&&zero.visible);assert.equal(retired.visible,false);
});

import {featherStormSkyPixelsV164} from '../opening/storm-sky-seam-v164.mjs';
test('V164 storm longitude seam matches exactly and never changes central image or alpha',()=>{
 const w=400,h=6,rgba=new Uint8ClampedArray(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;rgba.set([x<200?20+y:180+y,x%256,75+y,200+y],i);}
 const old=rgba.slice(),q=featherStormSkyPixelsV164(rgba,w,h);
 assert.equal(q.band,14);assert.ok(q.edgeDeltaBefore>0);assert.equal(q.edgeDeltaAfter,0);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;assert.equal(rgba[i+3],old[i+3]);
  if(x>=q.band-1&&x<=w-q.band)assert.deepEqual(rgba.slice(i,i+4),old.slice(i,i+4));
 }
 for(let y=0;y<h;y++)assert.deepEqual(rgba.slice(y*w*4,y*w*4+3),rgba.slice((y*w+w-1)*4,(y*w+w-1)*4+3));
 assert.throws(()=>featherStormSkyPixelsV164(rgba,1,1));
});

import {localArchitectureCandidateV164,localBuilderArchitectureV164} from '../mall/architecture-candidate-v164.mjs';
test('V164 defaults to published gameplay and editable Builder, preserving local comparison and private preview isolation',()=>{
 const loc=(hostname,pathname,search='',protocol='https:')=>({hostname,pathname,search,protocol});
 for(const host of ['localhost','127.0.0.1','maloysius-wq.github.io']){
  assert.equal(localArchitectureCandidateV164(loc(host,'/')),true);
  assert.equal(localArchitectureCandidateV164(loc(host,'/review/the-call-v34/')),true);
  assert.equal(localBuilderArchitectureV164(loc(host,'/builder/')),true);
  assert.equal(localArchitectureCandidateV164(loc(host,'/','?performance=1')),true);
  assert.equal(localBuilderArchitectureV164(loc(host,'/builder/','?performance=1')),true);
  assert.equal(localBuilderArchitectureV164(loc(host,'/the-attendant-pinewood-mall/builder/index.html')),true);
  for(const p of ['/','/review/architecture-v164/','/builder-extra/'])assert.equal(localBuilderArchitectureV164(loc(host,p)),false);
  for(const q of ['?builderPreview=1','?builderPreview=0','?architectureV164=1&builderPreview=1']){
   assert.equal(localArchitectureCandidateV164(loc(host,'/',q)),false);
   assert.equal(localBuilderArchitectureV164(loc(host,'/builder/',q)),false);
  }
  const local=host==='localhost'||host==='127.0.0.1';
  assert.equal(localArchitectureCandidateV164(loc(host,'/','?architectureV164=0')),!local);
  assert.equal(localBuilderArchitectureV164(loc(host,'/builder/','?architectureV164=0')),!local);
 }
 assert.equal(localArchitectureCandidateV164(null),false);
 assert.equal(localBuilderArchitectureV164(null),false);
 assert.equal(localArchitectureCandidateV164(loc('','/','','file:')),false);
});
