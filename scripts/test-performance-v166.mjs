import test from 'node:test';
import assert from 'node:assert/strict';
import {performanceModeV166,renderPixelRatioV166,applyGameRenderBudgetV166} from '../mall/performance-profile-v166.mjs';
import {localArchitectureCandidateV164,localBuilderArchitectureV164} from '../mall/architecture-candidate-v164.mjs';
test('recovery mode is public, reversible, does not change Builder or private previews',()=>{
 for(const hostname of ['localhost','maloysius-wq.github.io']){
  const loc=(pathname,search)=>({hostname,pathname,search,protocol:'https:'});
  assert.equal(performanceModeV166(loc('/','?performance=1')),true);
  assert.equal(localArchitectureCandidateV164(loc('/','?performance=1')),false);
  assert.equal(localArchitectureCandidateV164(loc('/','')),true);
  assert.equal(localBuilderArchitectureV164(loc('/builder/','?performance=1')),true);
  assert.equal(localArchitectureCandidateV164(loc('/','?performance=1&builderPreview=1')),false);
 }
});
test('full and recovery pixel budgets bound actual framebuffer area and resize',()=>{
 for(const recovery of [false,true])for(const [w,h] of [[1440,900],[3840,2160],[5120,2880]]){
  const ratio=renderPixelRatioV166(w,h,2,recovery);
  assert.ok(w*h*ratio*ratio<=(recovery?1280*720:1920*1080)+1e-6);
  assert.ok(ratio<=(recovery?.85:1));
 }
 const viewport={innerWidth:3840,innerHeight:2160};
 let ratio=2;const renderer={setPixelRatio(v){ratio=v;},getPixelRatio(){return ratio;}};
 assert.equal(applyGameRenderBudgetV166(renderer,{recovery:true,viewport}),true);
 assert.ok(ratio<=1/3+1e-6);
 viewport.innerWidth=1440;viewport.innerHeight=900;renderer.setPixelRatio(2);
 assert.ok(1440*900*ratio*ratio<=1280*720+1e-6);
 assert.equal(applyGameRenderBudgetV166(renderer,{recovery:true,viewport}),true);
});

import * as THREE from '../vendor/three/build/three.module.js';
import {mountFilmVisibilityV166,filmEntryVisibleV166} from '../opening/film-visibility-v166.js';
test('film retains real exterior and vestibule, never submits hidden fixtures',()=>{
 const group=new THREE.Group(),roofs=new THREE.Group();group.add(roofs);
 const material=new THREE.MeshBasicMaterial();
 function part(parent,x,y,z,w=1,h=1,d=1){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);o.position.set(x,y,z);parent.add(o);return o;}
 const shell=part(group,-40,4,-60);shell.userData.boundary={role:'exterior'};
 const roof=part(roofs,0,8,-60),entry=part(group,12,2,-33),far=part(group,-25,1,-65),off=part(group,12,1,-33);off.visible=false;
 const fixture=new THREE.PointLight(0xffffff,1,10);fixture.position.set(12,2,-30);group.add(fixture);
 const distant=new THREE.PointLight(0xffffff,1,8);distant.position.set(50,2,-80);group.add(distant);
 const v=mountFilmVisibilityV166({group,roofs});
 assert.ok(shell.visible&&roof.visible&&!entry.visible&&!fixture.visible&&!far.visible&&!off.visible&&!distant.visible);
 assert.ok(!filmEntryVisibleV166({cue:'lights',z:-20.73,doorOpen:0}));
 assert.ok(filmEntryVisibleV166({cue:'inside',z:-20.73,doorOpen:0}));
 v.setEntryVisible(true);assert.ok(entry.visible&&fixture.visible&&!far.visible&&!off.visible);
 v.setEntryVisible(false);assert.ok(!entry.visible&&!fixture.visible&&shell.visible);
 v.restore();assert.ok(entry.visible&&far.visible&&fixture.visible&&distant.visible&&!off.visible);
});
