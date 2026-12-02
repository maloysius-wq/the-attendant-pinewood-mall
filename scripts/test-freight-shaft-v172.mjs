import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three/build/three.module.js';
import {architectureServiceV164,validateServiceV164} from '../mall/architecture-service-v164.mjs';
import {architectureSectionV164,validateSectionV164} from '../mall/architecture-section-v164.mjs';
import {FREIGHT_V172} from '../mall/freight-shaft-v172.mjs';
import {constructPhysicalShell,validatePhysicalShell} from '../mall/physical-shell-v67.mjs';
import {buildGameplayLayoutV70} from '../mall/gameplay-layout-v70.mjs';
import {fitFreightLandingV172} from '../mall/fit-freight-landing-v172.js';
test('restored former void, enclosed actual shaft and closed empty landings',()=>{
 const ground=constructPhysicalShell({level:'G',chapter:1}),later=constructPhysicalShell({level:'G',chapter:3}),below=constructPhysicalShell({level:'B1',chapter:2});
 for(const s of [ground,later,below])assert.deepEqual(validatePhysicalShell(s),[]);
 const at=(x,z)=>ground.floorPlates.some(p=>x>=p.x1&&x<=p.x2&&z>=p.z1&&z<=p.z2);
 assert.equal(at(20,-113),false);for(const [x,z] of [[21.5,-113],[19.5,-115],[19.5,-111]])assert.ok(at(x,z));
 assert.equal(ground.gates.some(w=>w.id==='v172_G_closed_landing'),false);
 assert.ok(later.gates.some(w=>w.id==='v172_G_closed_landing'));assert.ok(below.walls.some(w=>w.id==='v172_B1_closed_landing'));
 const layout=buildGameplayLayoutV70({chapter:1});assert.ok(layout.canStand(17,-113));assert.equal(layout.canStand(20,-113),false);
});
test('measured source platform alone releases shaft, missing or undersized source cannot unblock',()=>{
 const e=new THREE.Group();e.position.set(FREIGHT_V172.x,0,FREIGHT_V172.z);
 const cab=new THREE.Group();e.add(cab);const blocker={disabled:false},shaft={id:'freight-shaft',disabled:false};let open=false;
 e.userData={cab,doorBlocker:blocker,syncDoorCollision(){blocker.disabled=open;}};
 const game={levelIndex:0,exitObject:e,world:{colliders:[shaft,blocker],navCache:new Map()}};
 const api=fitFreightLandingV172(game,THREE);open=true;e.userData.syncDoorCollision();assert.ok(!shaft.disabled&&!blocker.disabled);
 const floor=new THREE.Group();floor.position.set(1.12,.045,0);floor.userData.elevatorPieceV170='elevatorFloor';
 floor.add(new THREE.Mesh(new THREE.PlaneGeometry(2.1,1.88).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial()));cab.add(floor);
 e.userData.syncDoorCollision();assert.ok(shaft.disabled&&blocker.disabled);assert.ok(api.state().platformReady);
 open=false;e.userData.syncDoorCollision();assert.ok(shaft.disabled&&!blocker.disabled);
});

test('shared retail-era section and service ceilings agree with actual smaller hoistway',()=>{
 const shells=['G','B1','M1'].map(level=>constructPhysicalShell({level,chapter:1}));
 const ground=shells[0],service=architectureServiceV164(ground);
 assert.deepEqual(validateServiceV164(service,ground),[]);
 const section=architectureSectionV164(shells);
 assert.deepEqual(validateSectionV164(section,shells),[]);
 assert.ok(section.parts.filter(b=>b.id.startsWith('freight_')).every(b=>b.bottom>=3.55));
});
