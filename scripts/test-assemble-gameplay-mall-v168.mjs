import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three/build/three.module.js';
import {assembleGameplayMallV168} from '../mall/assemble-gameplay-mall-v168.js';
test('recovery assembly never renders a partially constructed group in the live scene',async()=>{
 const scene=new THREE.Scene(),group=new THREE.Group(),original=new THREE.Group();
 scene.add(original);let release,stagedScene,prepared=0;
 const pending=new Promise(resolve=>{release=resolve;});
 const result=assembleGameplayMallV168({scene,chapter:1},{enabled:true,build:async args=>{
  assert.equal(args.chapter,1);stagedScene=args.scene;args.scene.add(group);await pending;
  return {group,firstFrameFullyLoaded:true,dispose(){group.removeFromParent();}};
 },prepare:building=>{assert.equal(building.group.parent,scene);prepared++;}});
 assert.notEqual(stagedScene,scene);assert.equal(group.parent,stagedScene);assert.deepEqual(scene.children,[original]);
 release();const building=await result;assert.equal(prepared,1);assert.equal(group.parent,scene);assert.equal(stagedScene.children.length,0);assert.equal(building.loadStagesV167.detachedAssembly,true);
 building.dispose();assert.deepEqual(scene.children,[original]);
});
test('full detail retains original scene; failed detached build never publishes',async()=>{
 const scene=new THREE.Scene(),group=new THREE.Group();let disposed=0;
 await assert.rejects(assembleGameplayMallV168({scene},{enabled:true,build:async({scene})=>{scene.add(group);return {group,firstFrameFullyLoaded:false,dispose(){disposed++;}};}}),/complete mall/);
 assert.equal(scene.children.length,0);assert.equal(group.parent,null);assert.equal(disposed,1);
 const original=await assembleGameplayMallV168({scene},{build:async args=>{assert.equal(args.scene,scene);return {group};}});
 assert.equal(original.group,group);
});
test('prepare failure removes newly published group',async()=>{
 const scene=new THREE.Scene(),group=new THREE.Group();let disposed=0;
 await assert.rejects(assembleGameplayMallV168({scene},{enabled:true,build:async({scene})=>{scene.add(group);return {group,firstFrameFullyLoaded:true,dispose(){disposed++;}};},prepare(){throw Error('budget init');}}),/budget init/);
 assert.equal(disposed,1);assert.equal(group.parent,null);assert.equal(scene.children.length,0);
});
