import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as THREE from '../vendor/three/build/three.module.js';
const patch=await readFile(new URL('../patches/systems-polish-v3.js.txt',import.meta.url),'utf8');
const a=patch.indexOf('async function attachElevatorPiece('),b=patch.indexOf('\nfunction makeExitElevator(',a);
assert.ok(a>=0&&b>a);
function helper(model){
 return new Function('THREE','assets',patch.slice(a,b)+'\nreturn attachElevatorPiece;')(THREE,{model:async()=>model});
}
const size=new THREE.Vector3(2.1,.085,1.88);
test('horizontal source floor can serve both cab floor and ceiling without infinite scaling or mutating source material',async()=>{
 const shared=new THREE.MeshStandardMaterial();
 const parent=new THREE.Group();
 for(const y of [.045,2.49]){
  const g=new THREE.Group(),m=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),shared);g.add(m);
  const wrapper=await helper(g)(parent,'elevatorFloor',size,new THREE.Vector3(1.12,y,0));
  assert.ok(wrapper&&wrapper.userData.planarSourceV170);
  assert.ok(wrapper.scale.toArray().every(v=>Number.isFinite(v)&&v>0));
  assert.equal(wrapper.scale.y,1);assert.equal(m.material.side,THREE.DoubleSide);
  const dims=new THREE.Box3().setFromObject(wrapper).getSize(new THREE.Vector3());
  assert.ok(Math.abs(dims.x-size.x)<1e-5&&Math.abs(dims.z-size.z)<1e-5);
 }
 assert.equal(shared.side,THREE.FrontSide);assert.equal(parent.children.length,2);
});
test('solid source remains fully fitted; empty or wrong-axis surface rejected',async()=>{
 const parent=new THREE.Group(),center=new THREE.Vector3();
 const solid=new THREE.Mesh(new THREE.BoxGeometry(1,.2,1),new THREE.MeshStandardMaterial());
 const fitted=await helper(solid)(parent,'elevatorFloor',size,center);
 assert.ok(fitted&&!fitted.userData.planarSourceV170);assert.ok(Math.abs(fitted.scale.y-.425)<1e-5);
 assert.equal(await helper(new THREE.Group())(parent,'elevatorFloor',size,center),null);
 const vertical=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial());
 assert.equal(await helper(vertical)(parent,'elevatorFloor',size,center),null);
});
