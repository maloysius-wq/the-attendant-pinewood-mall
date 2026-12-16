import test from 'node:test';import assert from 'node:assert/strict';
import {rainFieldV178,detailProfileV178,StepCadenceV178} from '../opening/storm-motion-v178.mjs';
test('storm has independently sampled positions, varied speeds and nonuniform displacement',()=>{const a=rainFieldV178(),b=rainFieldV178();assert.deepEqual(a.drops,b.drops);assert.equal(a.drops.length,1500);assert.ok(new Set(a.drops.map(d=>d.speed)).size>1490);const before=a.drops.map(d=>d.y);a.advance(.05);assert.ok(new Set(a.drops.map((d,i)=>+(before[i]-d.y).toFixed(3))).size>150);});
test('world resolution is invariant through authored close-ups',()=>{assert.equal(detailProfileV178('deep-analog',{cue:'arrival'}),'deep-analog');assert.equal(detailProfileV178('deep-analog',{phone:true}),'deep-analog');assert.equal(detailProfileV178('deep-analog',{cue:'clock',phase:.4}),'deep-analog');assert.equal(detailProfileV178('deep-analog',{cue:'owner'}),'deep-analog');assert.equal(detailProfileV178('original',{phone:true}),'original');});
test('steps are distance-driven, do not occur while seated, still, or scrubbing',()=>{const run=speed=>{const c=new StepCadenceV178();let n=0;for(let i=0;i<100;i++)if(c.update({walking:true,distance:speed*.05,speed}))n++;return n;};assert.ok(run(1.6)>run(.7));const c=new StepCadenceV178();for(let i=0;i<100;i++){assert.equal(c.update({distance:.4,speed:2,walking:false}),null);assert.equal(c.update({distance:.4,speed:2,walking:true,scrubbing:true}),null);}});

import {HumanCameraRig} from '../opening/camera-v65.js';
test('actual camera path plays steps after leaving the sedan and throughout the owner parking-lot walk',()=>{const rig=new HumanCameraRig(),cadence=new StepCadenceV178(),events=[];const duration=18.236;for(let i=0;i<=Math.ceil(duration*60);i++){const pose=rig.sample('owner',i/60,duration,1/60);const e=cadence.update({walking:pose.isWalking,distance:pose.stepDistance,speed:pose.walkSpeed,contacts:pose.stepContactsV200});if(e)events.push(pose.phase);if(pose.phase<.37)assert.equal(pose.isWalking,false);}assert.ok(events.some(p=>p>.5&&p<.75));assert.ok(events.some(p=>p>.85));});

test('cinematic audible contacts share the actual camera stride phase',()=>{const rig=new HumanCameraRig(),audio=new StepCadenceV178();let count=0;for(let i=0;i<900;i++){const pose=rig.sample('entrance',i/60,15,1/60);const e=audio.update({walking:pose.isWalking,distance:pose.stepDistance,speed:pose.walkSpeed,contacts:pose.stepContactsV200});assert.equal(!!e,pose.stepContactsV200>0);if(e)count++;}assert.ok(count>8);});

test('V249 doubles vertical rain velocity without changing density, drift or clock',()=>{
 const field=rainFieldV178(),before=field.drops.map(d=>({...d}));
 assert.equal(field.drops.length,1500);assert.ok(before.every(d=>d.speed>=12&&d.speed<30&&d.drift>=.15&&d.drift<1.60));
 field.advance(.04);assert.ok(Math.abs(field.time-.04)<1e-10);
 let compared=0;
 for(let i=0;i<before.length;i++){const b=before[i],a=field.drops[i];if(b.y-b.speed*.04<.06||b.x>56.9||b.z>69.9)continue;
  assert.ok(Math.abs(b.y-a.y-b.speed*.04)<1e-8);assert.ok(Math.abs(a.z-b.z-b.drift*.25*.04)<1e-8);compared++;
 }assert.ok(compared>1000);
});
