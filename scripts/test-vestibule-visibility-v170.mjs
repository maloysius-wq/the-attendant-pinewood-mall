import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three/build/three.module.js';
import {mountVestibuleVisibilityV170,vestibuleEyeV170,rearPortalMaySeeV170} from '../mall/vestibule-visibility-v170.js';
import {mountGameplayBudgetV167} from '../mall/gameplay-budget-v167.js';
test('closed physical enclosure keeps glass cell, spanning walls, front and source door; restores at portal/outside',()=>{
 const scene=new THREE.Scene(),group=new THREE.Group();scene.add(group);
 const door={state:{closed:true,opening:false,targetOpen:false,openFraction:0}};
 function mesh(x,y,z,w=1,h=1,d=1){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial());m.position.set(x,y,z);group.add(m);return m;}
 const cell=mesh(15,1,-30),wall=mesh(9,1,-43,2,3,2),front=mesh(12,1,-21),leaf=mesh(10,1,-43),side=mesh(25,1,-33),rear=mesh(7.6,1,-53),blocked=mesh(40,1,-53),upper=mesh(12,7,-34);
 const camera=new THREE.PerspectiveCamera(75,1,.1,160);camera.position.set(12.5,1.7,-32.75);camera.updateMatrixWorld(true);
 const b={group,vestibuleDoorV112:door};const api=mountGameplayBudgetV167(b,scene,{slots:16,vestibuleVisibility:true});
 const render=()=>scene.onBeforeRender({},scene,camera);
 render();assert.equal(api.getState().roomVisibility.active,true);assert.equal(api.getState().roomVisibility.closed,true);
 for(const m of [cell,wall,front,leaf])assert.ok(m.visible);
 for(const m of [side,rear,blocked,upper])assert.equal(m.visible,false);
 scene.onAfterRender({info:{render:{calls:4,triangles:48}}});for(const m of [side,rear,blocked,upper])assert.ok(m.visible);
 door.state={closed:false,opening:true,targetOpen:true,openFraction:.01};
 render();assert.ok(rear.visible);assert.equal(blocked.visible,false);scene.onAfterRender({});
 camera.position.set(0,1.7,-96);camera.updateMatrixWorld(true);render();assert.equal(api.getState().roomVisibility.active,false);assert.ok(side.visible&&blocked.visible);scene.onAfterRender({});api.dispose();
});
test('portal cone errs on the side of retaining intersecting geometry',()=>{
 const eye=new THREE.Vector3(12.5,1.7,-32.75);
 assert.ok(vestibuleEyeV170(eye));assert.equal(vestibuleEyeV170(new THREE.Vector3(10,1.7,-43.5)),false);
 const box=(x,z)=>new THREE.Box3(new THREE.Vector3(x-.5,0,z-.5),new THREE.Vector3(x+.5,3,z+.5));
 assert.ok(rearPortalMaySeeV170(box(7.6,-53),eye));assert.equal(rearPortalMaySeeV170(box(40,-53),eye),false);
});
