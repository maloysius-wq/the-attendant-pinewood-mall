import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three/build/three.module.js';
import {collectDoorTexturesV171,mountDoorTextureWarmupV171} from '../mall/door-texture-warmup-v171.js';
import {mountVestibuleVisibilityV170} from '../mall/vestibule-visibility-v170.js';
const tex=()=>new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);
const item=(texture,z)=>({o:{material:{map:texture},frustumCulled:true},bounds:new THREE.Box3(new THREE.Vector3(9,0,z),new THREE.Vector3(11,3,z+1))});
test('warm nearest distinct textures only, skip remote distance and video',()=>{
 const a=tex(),b=tex(),c=tex();c.isVideoTexture=true;
 assert.deepEqual(collectDoorTexturesV171([item(b,-65),item(a,-48),item(a,-50),item(c,-47),item(tex(),-120)]),[a,b]);
});
test('idle warmup is bounded, backs off on slow upload, stops during reveal',()=>{
 let task=null,canceled=0,now=0,uploads=0;
 const w=mountDoorTextureWarmupV171([item(tex(),-48),item(tex(),-50)],{requestIdle:f=>(task=f,1),cancelIdle:()=>{task=null;canceled++;},clock:()=>now});
 const renderer={initTexture(){uploads++;now+=12;}},eye=new THREE.Vector3(12.5,1.7,-32.75),closed={closed:true,targetOpen:false};
 w.update(renderer,eye,closed,50);assert.equal(task,null);
 w.update(renderer,eye,closed,16);assert.ok(task);task({timeRemaining:()=>2});assert.equal(uploads,0);
 w.update(renderer,eye,closed,16);task({timeRemaining:()=>10});assert.equal(uploads,1);assert.equal(w.getState().slow,1);
 task=null;w.update(renderer,eye,closed,16);assert.equal(task,null);
 now=1000;w.update(renderer,eye,closed,16);assert.ok(task);w.update(renderer,eye,{closed:false,targetOpen:true},16);assert.equal(task,null);assert.equal(canceled,1);
 w.dispose();assert.equal(w.getState().remaining,0);
});
test('doorway frustum rejects only nonintersecting candidate boxes and preserves opt-outs',()=>{
 const scene=new THREE.Scene(),group=new THREE.Group();scene.add(group);
 const door={state:{closed:false,opening:true,targetOpen:true,openFraction:.5}};
 const mesh=(x,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial());o.position.set(x,1,z);group.add(o);return o;};
 const near=mesh(10,-50),off=mesh(-20,-50),opt=mesh(-21,-50);opt.frustumCulled=false;
 const v=mountVestibuleVisibilityV170({group,vestibuleDoorV112:door});
 const cam=new THREE.PerspectiveCamera(65,1,.1,150);cam.position.set(10,1.7,-44);cam.updateMatrixWorld(true);
 const f=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 const hidden=[];const state=v.apply(cam.position,o=>o.visible,o=>hidden.push(o),f);
 assert.ok(state.transition&&!state.active);assert.ok(hidden.includes(off));assert.ok(!hidden.includes(near)&&!hidden.includes(opt));
 cam.position.z=-60;assert.equal(v.apply(cam.position,()=>true,()=>{},f).culled,0);
});
