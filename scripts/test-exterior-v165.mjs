import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three/build/three.module.js';
import {constructPhysicalShell} from '../mall/physical-shell-v67.mjs';
import {architectureExteriorV164} from '../mall/architecture-exterior-v164.mjs';
import {exteriorPlanV165,validateExteriorV165} from '../mall/architecture-exterior-v165.mjs';
import {mountExteriorV165} from '../mall/render-exterior-v165.js';
const source=architectureExteriorV164(constructPhysicalShell({level:'G',chapter:1}));
test('V165 measured facade and civil construction preserve all source apertures',()=>{
 for(const stage of [false,true]){const p=exteriorPlanV165(source,{stage});assert.deepEqual(validateExteriorV165(p,source),[]);assert.ok(p.front.length>75&&p.sides.length>100);assert.equal(p.site.length,stage?18:0);assert.ok(p.sides.some(b=>b.id.includes('vent-blade')));}
});
test('V165 actual Three.js instanced assembly mounts and reverses without touching source',()=>{
 const group=new THREE.Group(),existing=new THREE.Object3D();group.add(existing);
 const a=mountExteriorV165({group},null,source);assert.equal(a.manifest.version,165);assert.ok(a.manifest.materialBatches<24);
 const meshes=[];group.traverse(o=>{if(o.isInstancedMesh)meshes.push(o)});
 assert.equal(meshes.reduce((n,m)=>n+m.count,0),a.manifest.frontParts+a.manifest.sideParts);
 assert.ok(meshes.every(m=>m.boundingBox&&!m.boundingBox.isEmpty()));
 a.setEnabled(false);assert.ok(group.children.slice(1).every(x=>!x.visible));a.setEnabled(true);assert.ok(group.children.slice(1).every(x=>x.visible));
 a.dispose();assert.deepEqual(group.children,[existing]);
});
